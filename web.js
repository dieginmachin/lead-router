// Reads public web pages. Lead domains come from strangers, so private and local addresses are refused, on redirects too.
import { lookup } from "node:dns";
import http from "node:http";
import https from "node:https";
import { BlockList, isIP } from "node:net";
import { brotliDecompressSync, gunzipSync, inflateSync } from "node:zlib";

const blocked = new BlockList();
for (const [a, n] of [["0.0.0.0", 8], ["10.0.0.0", 8], ["100.64.0.0", 10], ["127.0.0.0", 8], ["169.254.0.0", 16], ["172.16.0.0", 12], ["192.0.0.0", 24], ["192.168.0.0", 16], ["198.18.0.0", 15], ["224.0.0.0", 4], ["240.0.0.0", 4]]) blocked.addSubnet(a, n, "ipv4");
for (const [a, n] of [["::", 128], ["::1", 128], ["64:ff9b::", 96], ["2002::", 16], ["fc00::", 7], ["fe80::", 10], ["ff00::", 8]]) blocked.addSubnet(a, n, "ipv6");
export const isPrivate = ip => blocked.check(ip, isIP(ip) === 6 ? "ipv6" : "ipv4");

const publicOnly = (host, options, done) => lookup(host, { ...options, all: true }, (e, list) => {
  if (!e && (!list.length || list.some(a => isPrivate(a.address)))) e = new Error("That address isn't public.");
  if (e) return done(e);
  options.all ? done(null, list) : done(null, list[0].address, list[0].family);
});

export async function readUrl(address, { max = 1_500_000, hosts, timeout = 12_000 } = {}) {
  const end = AbortSignal.timeout(timeout);
  for (let hop = 0, url = new URL(address); hop < 5; hop++) {
    if (!/^https?:$/.test(url.protocol) || url.port || isIP(url.hostname.replace(/^\[|\]$/g, "")) || (hosts && !hosts.test(url.hostname))) throw new Error("That address isn't allowed.");
    const res = await new Promise((ok, no) => (url.protocol === "https:" ? https : http).get(url, {
      lookup: publicOnly, signal: end, headers: { "user-agent": "Mozilla/5.0 (compatible; LeadRouter/1.0)", accept: "text/html,text/csv,text/plain;q=0.9,*/*;q=0.5", "accept-language": "en", "accept-encoding": "gzip, deflate, br" }
    }, ok).on("error", no));
    if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) { res.destroy(); url = new URL(res.headers.location, url); continue; }
    if (res.statusCode !== 200) { res.destroy(); throw new Error(`The page answered ${res.statusCode}.`); }
    const parts = []; let size = 0;
    for await (const c of res) { size += c.length; if (size > max) { res.destroy(); throw new Error("The page is too large."); } parts.push(c); }
    const raw = Buffer.concat(parts), open = { gzip: gunzipSync, br: brotliDecompressSync, deflate: inflateSync }[res.headers["content-encoding"]];
    return { url: url.href, type: res.headers["content-type"] || "", text: (open ? open(raw, { maxOutputLength: max * 4 }) : raw).toString("utf8") };
  }
  throw new Error("The page redirects too many times.");
}

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = s => s.replace(/&(#x?[\da-f]+|\w+);/gi, (m, e) => { try { return e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITIES[e.toLowerCase()] ?? " "; } catch { return " "; } });
export function pageText(html, max = 6000) {
  const meta = n => html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${n}["'][^>]*>`, "i"))?.[0].match(/content=(["'])([\s\S]*?)\1/i)?.[2] || "";
  const title = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "";
  const body = html.replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|svg|template|head)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ");
  return decode([title, meta("og:site_name"), meta("description"), body].join("\n")).replace(/[^\S\n]+/g, " ").replace(/\s*\n\s*/g, "\n").trim().slice(0, max);
}

// The home page, plus up to three more that carry different signals: what it sells, who it is, and who it hires.
const WORTH = [/product|service|solution|what-we-do|pricing/i, /about|company|who-we-are|our-story/i, /career|jobs|join-us/i];
export async function readCompany(domain, read = readUrl) {
  let home;
  for (const u of [`https://${domain}/`, `https://www.${domain}/`, `http://${domain}/`]) try { home = await read(u); break; } catch {}
  if (!home) return [];
  const site = new URL(home.url), links = [...home.text.matchAll(/<a\b[^>]*href=["']([^"'#]+)["']/gi)].map(m => { try { return new URL(m[1], site); } catch { return null; } }).filter(u => u && u.hostname === site.hostname && u.pathname !== site.pathname);
  const picks = [...new Set(WORTH.map(w => links.filter(u => w.test(u.pathname)).sort((a, b) => a.pathname.length - b.pathname.length)[0]?.href).filter(Boolean))];
  const more = await Promise.all(picks.map(u => read(u).then(p => ({ url: p.url, text: pageText(p.text, 3000) }), () => null)));
  return [{ url: home.url, text: pageText(home.text) }, ...more].filter(p => p && p.text.length > 80);
}

// A Google Sheet shared as "Anyone with the link", as CSV text.
export async function readSheet(link, read = readUrl) {
  const id = String(link).match(/^https:\/\/docs\.google\.com\/spreadsheets\/d\/([\w-]{20,})/)?.[1], gid = String(link).match(/[#?&]gid=(\d+)/)?.[1] || "0";
  if (!id) throw new Error("Paste the full Google Sheets link, starting with https://docs.google.com/spreadsheets/");
  const no = new Error("Google won't open that sheet. In the sheet, choose Share, then set General access to “Anyone with the link”.");
  try { const p = await read(`https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=${gid}`, { hosts: /^docs\.google\.com$|\.googleusercontent\.com$/, max: 5_000_000, timeout: 20_000 }); if (!/csv|plain/.test(p.type)) throw no; return p.text; } catch { throw no; }
}
