// Finds the company's domain in whatever shape the form tool sends.
import "./logic.js";
const { domain, parse } = globalThis.Router;
const isPersonal = d => parse(d, []).personal.length > 0;

// Turns nested payloads into [label, value] pairs, including lists like {label: "Website", value: "acme.com"}.
function pairs(node, name = "", out = [], depth = 0) {
  if (depth > 8 || out.length > 500 || node == null) return out;
  if (typeof node !== "object") { out.push([name.toLowerCase(), String(node)]); return out; }
  if (Array.isArray(node)) { node.forEach(v => pairs(v, name, out, depth + 1)); return out; }
  const label = [node.label, node.name, node.key, node.title, node.field?.ref, node.ref].find(v => typeof v === "string");
  if (label && ("value" in node || "values" in node)) return pairs(node.value ?? node.values, label, out, depth + 1);
  for (const [k, v] of Object.entries(node)) {
    // Typeform-style answers: {type: "url", url: "...", field: {ref: "website"}}
    const typed = label && node.type === k && typeof v === "string";
    pairs(v, typed ? `${label} ${k}` : k === "value" && name ? name : k, out, depth + 1); // HubSpot-style {website: {value}} keeps the outer name
  }
  return out;
}

export function findCompany(payload, websiteField = "") {
  // One cell can list several addresses: "http://a.com http://b.com".
  const several = v => { const p = v.trim().split(/[\s,;]+/).filter(Boolean); return p.length > 1 && p.length <= 20 && p.every(x => /@|^https?:|^www\./i.test(x) && domain(x)) ? p : [v]; };
  const all = pairs(payload).flatMap(([k, v]) => several(v).map(x => [k, x, domain(x)]));
  const pick = test => all.find(([k, , d]) => d && test(k))?.[2];
  if (websiteField) {
    const set = pick(k => k === websiteField || k.startsWith(websiteField + " "));
    if (set && !isPersonal(set)) return { domain: set };
  }
  const page = /linkedin|facebook|instagram|twitter|page|referr|source|utm|form|submission|callback|redirect|avatar|image/;
  const isSite = k => !page.test(k) && /web ?_?-?site|domain|company.?url|homepage/.test(k);
  // When two different sites are listed, take the one that matches the company's name or work email.
  const names = all.filter(([k]) => /member|company|name|empresa|organi[sz]|account|business/.test(k) && !isSite(k)).map(([, v]) => v.toLowerCase().replace(/[^a-z0-9]/g, "")), mails = all.filter(([, v]) => /^[^\s@]+@/.test(v)).map(([, , d]) => d);
  const sites = all.filter(([k, , d]) => d && isSite(k)).map(([, , d]) => d), label = d => d.split(".")[0].replace(/[^a-z0-9]/g, "");
  const site = sites.length > 1 && (sites.find(d => label(d).length > 2 && names.some(n => n.includes(label(d)))) || sites.find(d => mails.includes(d))) || sites[0];
  if (site && !isPersonal(site)) return { domain: site };
  const emails = all.filter(([, v, d]) => d && /^[^\s@]+@[^\s@]+$/.test(v.trim())).map(([, , d]) => d);
  const work = emails.find(d => !isPersonal(d));
  if (work) return { domain: work };
  const url = pick(k => !page.test(k) && /(^|\s)url$/.test(k));
  if (url && !isPersonal(url)) return { domain: url };
  return { why: emails.length ? "Personal email address and no company website." : "No website or work email in the form." };
}

// Who filled in the form, for the CRM record.
export function findPerson(payload) {
  const all = pairs(payload).map(([k, v]) => [k.trim(), v.trim()]).filter(([, v]) => v && v.length < 200);
  const get = re => all.find(([k]) => re.test(k))?.[1] || "";
  const email = (all.find(([k, v]) => /mail/.test(k) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) || all.find(([, v]) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)))?.[1].toLowerCase() || "";
  let first = get(/^(your )?(first|given)[ _-]?name$/), last = get(/^(your )?(last|family)[ _-]?name$|^surname$/);
  const full = get(/^(your |full |contact )?[ _-]?(full_?)?name$/);
  if (!first && !last && full) [first, last] = full.includes(" ") ? [full.slice(0, full.lastIndexOf(" ")), full.slice(full.lastIndexOf(" ") + 1)] : [full, ""];
  return { email, first, last, phone: get(/phone|mobile/) };
}
