// Turns whatever someone pastes or drops into leads: a list, spreadsheet rows, CSV, JSON, Excel, contact cards or plain text.
// Runs in the browser and in Node.
globalThis.Import = (() => {
  const HOST = "(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,24}";
  const MAIL = new RegExp(`[a-z0-9._%+'-]+@${HOST}`, "i"), SITE = new RegExp(`^(?:https?://)?(?:www\\.)?${HOST}(?:[/?#]\\S*)?$`, "i");
  const FILES = /\.(pdf|docx?|xlsx?|csv|png|jpe?g|gif|txt|zip|html?|js|css|json)$/i;
  const SOCIAL = /^(https?:\/\/)?([a-z-]+\.)?(linkedin|facebook|instagram|twitter|x|youtube|tiktok|crunchbase)\.com\/./i; // a profile page, not the company's own site
  const isMail = s => new RegExp(`^${MAIL.source}$`, "i").test(s), isSite = s => SITE.test(s) && !s.includes("@") && !FILES.test(s) && !SOCIAL.test(s);
  const trim = s => String(s ?? "").trim().replace(/^[<("'[]+|[>)"'\],;.]+$/g, "");
  // A cell can hold more than one address, such as "http://a.com http://b.com". The first one counts.
  const useful = v => { const t = trim(v), first = trim(t.split(/[\s,;]+/)[0]); return isMail(t) || isSite(t) || isMail(first) || /^https?:/i.test(first) && isSite(first); };

  function table(text, sep) {
    const rows = [[""]]; let quoted = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i], row = rows.at(-1);
      if (quoted) { if (c === '"') { if (text[i + 1] === '"') { row[row.length - 1] += '"'; i++; } else quoted = false; } else row[row.length - 1] += c; }
      else if (c === '"' && !row.at(-1)) quoted = true;
      else if (c === sep) row.push("");
      else if (c === "\n") rows.push([""]);
      else if (c !== "\r") row[row.length - 1] += c;
    }
    return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
  }
  const LABEL = /web|domain|url|site|e-?mail|correo|company|empresa|name|nombre|phone|tel|title|industry|notes?|message|city|country|team/i;

  function fromTable(rows) {
    if (!rows.length) return [];
    const head = rows[0], named = head.length > 1 ? head.filter(c => LABEL.test(c)).length >= 1 && !head.some(useful) : !useful(head[0]) && LABEL.test(head[0]) && head[0].length < 40;
    if (named) return rows.slice(1).map(r => Object.fromEntries(head.map((h, i) => [h || `column ${i + 1}`, r[i] || ""]).filter(([, v]) => v))).map(o => {
      const site = !Object.keys(o).some(k => /web ?_?-?site|domain|homepage|^url$/i.test(k)) && Object.values(o).find(v => isSite(trim(v)));
      return site ? { ...o, website: trim(site) } : o;
    });
    return rows.map(r => {
      const o = {}; let n = 0;
      for (const c of r) { const v = trim(c); if (!v) continue; if (isMail(v) && !o.email) o.email = v; else if (isSite(v) && !o.website) o.website = v; else o[`column ${++n}`] = c; }
      return o;
    });
  }

  // Commas also appear in sentences, so look for a header or for rows with an address in a cell of its own.
  const isTable = rows => rows.length > 1 && !rows[0].some(useful) && rows[0].some(c => LABEL.test(c) && c.length < 40) && rows.slice(1).some(r => r.some(useful)) || rows.filter(r => r.some(useful)).length >= rows.length / 2;

  function fromLine(line) {
    const named = line.match(new RegExp(`^\\s*"?([^"<>@]{2,80}?)"?\\s*<(${MAIL.source})>\\s*[,;]?\\s*$`, "i"));
    if (named) return [{ name: named[1].trim(), email: named[2] }];
    const words = line.split(/[\s,;|]+/).map(trim).filter(Boolean);
    if (words.length && words.every(useful)) return words.map(w => isMail(w) ? { email: w } : { website: w });
    // A sentence: take only what is clearly an address.
    const mails = [...line.matchAll(new RegExp(MAIL.source, "gi"))].map(m => ({ email: m[0].replace(/^['.]+/, "") }));
    const sites = words.filter(w => /^(https?:\/\/|www\.)/i.test(w) && isSite(w)).map(w => ({ website: w }));
    return mails.length || sites.length ? [...mails, ...sites] : [{ text: line.trim() }];
  }

  const hasCompany = o => { let ok = false; (function walk(v, d) { if (ok || d > 6 || v == null) return; if (typeof v === "object") Object.values(v).forEach(x => walk(x, d + 1)); else ok = useful(v); })(o, 0); return ok; };

  // Returns {leads, skipped}. Skipped rows have no website or email to look up.
  function read(text) {
    text = String(text || "").replace(/^\uFEFF/, "").trim(); if (!text) return { leads: [], skipped: [] };
    let list = null;
    if (/^[[{]/.test(text)) {
      try { const j = JSON.parse(text), inner = Array.isArray(j) ? j : Object.values(j).find(v => Array.isArray(v) && typeof v[0] === "object") || [j]; list = inner.map(v => typeof v === "string" ? fromLine(v)[0] : v); }
      catch { try { list = text.split(/\r?\n/).filter(l => l.trim()).map(l => JSON.parse(l)); } catch {} }
    }
    if (!list && /^BEGIN:VCARD/i.test(text)) list = text.split(/END:VCARD/i).map(c => ({ name: c.match(/^FN[^:]*:(.*)$/im)?.[1]?.trim(), email: c.match(/^[\w.-]*?EMAIL[^:]*:(.*)$/im)?.[1]?.trim(), website: c.match(/^[\w.-]*?URL[^:]*:(.*)$/im)?.[1]?.trim() })).filter(o => o.name || o.email || o.website).map(o => JSON.parse(JSON.stringify(o)));
    if (!list) {
      const lines = text.split(/\r?\n/).filter(l => l.trim()), count = c => lines.filter(l => l.includes(c)).length;
      const sep = count("\t") >= lines.length / 2 ? "\t" : [",", ";"].find(c => count(c) >= lines.length / 2 && isTable(table(text, c)) && !lines.some(l => /<[^<>\s]+@[^<>\s]+>/.test(l)));
      // "a.com, b.com, c.com" is a list, not one row of a table.
      const words = l => l.split(/[\s,;]+/).map(trim).filter(Boolean), pair = l => words(l).some(isMail) && words(l).some(isSite);
      const flat = sep && sep !== "\t" && lines.every(l => words(l).every(useful) && !pair(l));
      list = sep && !flat ? fromTable(table(text, sep)) : !useful(lines[0]) && LABEL.test(lines[0]) && lines[0].length < 40 && lines.length > 1 && useful(lines[1]) ? fromTable(lines.map(l => [l.trim()])) : lines.flatMap(fromLine);
    }
    const leads = [], skipped = [], seen = new Set();
    for (const o of list) {
      if (!o || typeof o !== "object" || !Object.keys(o).length) continue;
      const key = JSON.stringify(o); if (seen.has(key)) continue; seen.add(key);
      (hasCompany(o) ? leads : skipped).push(o);
    }
    return { leads, skipped };
  }

  // The first sheet of an .xlsx file, as tab-separated text. An .xlsx is a zip of XML files.
  async function excel(buffer) {
    const b = new Uint8Array(buffer), v = new DataView(b.buffer, b.byteOffset, b.byteLength), utf = new TextDecoder();
    let end = b.length - 22; while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Error("That isn't an Excel file this page can read. Save it as CSV and try again.");
    const files = {}; let total = 0;
    for (let i = 0, p = v.getUint32(end + 16, true); i < v.getUint16(end + 10, true); i++) {
      const n = v.getUint16(p + 28, true); files[utf.decode(b.subarray(p + 46, p + 46 + n))] = { method: v.getUint16(p + 10, true), size: v.getUint32(p + 20, true), full: v.getUint32(p + 24, true), at: v.getUint32(p + 42, true) };
      p += 46 + n + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
    }
    const open = async name => {
      const f = files[name]; if (!f) return ""; if ((total += f.full) > 100e6) throw new Error("That file is too large. Save it as CSV and try again.");
      const from = f.at + 30 + v.getUint16(f.at + 26, true) + v.getUint16(f.at + 28, true), data = b.subarray(from, from + f.size);
      return f.method ? new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text() : utf.decode(data);
    };
    const plain = s => s.replace(/<rPh[\s\S]*?<\/rPh>/g, "").match(/<t[ >][\s\S]*?<\/t>|<t>[\s\S]*?<\/t>/g)?.map(t => t.replace(/<[^>]+>/g, "")).join("") || "";
    const decode = s => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(+n)).replace(/&amp;/g, "&");
    const shared = ((await open("xl/sharedStrings.xml")).match(/<si>[\s\S]*?<\/si>|<si\/>/g) || []).map(plain);
    const first = Object.keys(files).filter(n => /^xl\/worksheets\/sheet\d+\.xml$/.test(n)).sort((a, c) => a.match(/\d+/)[0] - c.match(/\d+/)[0])[0], sheet = await open(first);
    return (sheet.match(/<row\b[\s\S]*?<\/row>/g) || []).map(r => {
      const cells = [];
      for (const [, attrs, inner = ""] of r.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const col = [...(attrs.match(/\br="([A-Z]+)/)?.[1] || "")].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1, type = attrs.match(/\bt="(\w+)"/)?.[1], val = inner.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? "";
        cells[col < 0 ? cells.length : col] = decode(type === "s" ? shared[+val] ?? "" : type === "inlineStr" ? plain(inner) : val).replace(/[\t\r\n]+/g, " ");
      }
      return Array.from(cells, c => c ?? "").join("\t");
    }).join("\n");
  }
  async function file(f) {
    if (/\.xlsx$/i.test(f.name)) return excel(await f.arrayBuffer());
    if (/\.(xls|numbers|pdf|docx?|png|jpe?g)$/i.test(f.name)) throw new Error("That file type can't be read here. Save it as CSV or Excel (.xlsx) and try again.");
    if (f.size > 10e6) throw new Error("That file is over 10 MB. Split it and try again.");
    return f.text();
  }
  return { read, file, excel };
})();
