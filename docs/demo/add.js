// The Add leads box: paste anything, drop a file, or pick another way in. Used in Leads and as the last setup step.
globalThis.createAdd = ({ root, info, added, sheet = () => "" }) => {
  const { el, arrow, api, copyBox } = UI, plural = n => `${n.toLocaleString("en")} lead${n === 1 ? "" : "s"}`;
  const SAMPLE = "amnhealthcare.com\nepic.com\nregions.com\nlincolnelectric.com\ntravelbank.com";
  let ready = { leads: [], skipped: [] }, timer;
  const box = el("textarea", { rows: 4, spellcheck: false, autocapitalize: "off", placeholder: "Paste websites, work emails or rows from a spreadsheet", ariaLabel: "Leads", oninput: () => { clearTimeout(timer); timer = setTimeout(look, 120); } });
  const found = el("p", { className: "found", attrs: { role: "status" } }), go = el("button", { className: "go", type: "button", onclick: run }, el("span", { textContent: "Add leads" }), arrow());
  const pickFile = el("input", { type: "file", accept: ".csv,.tsv,.txt,.xlsx,.json,.vcf,text/*", multiple: true, hidden: true, onchange: () => { files(pickFile.files); pickFile.value = ""; } });
  const more = el("div", { className: "way", hidden: true });
  const file = el("button", { className: "pill", type: "button", textContent: "Choose a file", onclick: () => pickFile.click() });
  const sample = el("button", { className: "pill", type: "button", textContent: "Try five companies", onclick: () => set(SAMPLE) });

  function look() {
    try { ready = Import.read(box.value); } catch { ready = { leads: [], skipped: [] }; }
    const n = ready.leads.length, k = ready.skipped.length, i = info();
    go.disabled = !n; go.firstChild.textContent = n ? `Add ${plural(n)}` : "Add leads";
    const over = i && i.ai.provider && i.ai.provider !== "assistant" && n > i.dailyLimit;
    found.textContent = !box.value.trim() ? "" : !n ? "No websites or emails found yet." : `${plural(n)} found.${k ? ` ${k} without a website or email will be left out.` : ""}${over ? ` Up to ${i.dailyLimit} are checked each day, so the rest follow on the next days.` : ""}`;
  }
  function set(text) { box.value = text; look(); box.focus(); }
  async function files(list) {
    const texts = [];
    for (const f of list) try { texts.push((await Import.file(f)).trim()); } catch (e) { found.textContent = `${f.name}: ${e.message}`; return; }
    // Files can have different columns, so each is read on its own.
    if (texts.length === 1) return set(texts[0]);
    const all = texts.map(t => Import.read(t).leads).flat(); set(JSON.stringify(all, null, 1));
  }
  async function run() {
    clearTimeout(timer); look(); if (!ready.leads.length) return;
    go.disabled = true; found.textContent = "Adding.";
    try {
      const out = await api("api/add", { leads: ready.leads, sheet: sheet() }); box.value = ""; look();
      const text = `${out.added ? `Added ${plural(out.added)}.` : "Nothing new."}${out.already_added ? ` ${plural(out.already_added)} already added today.` : ""}`; found.textContent = text; added(out, text);
    } catch (e) { found.textContent = e.message; go.disabled = false; }
  }

  const WAYS = {
    "Google Sheet": () => {
      const link = el("input", { type: "url", placeholder: "https://docs.google.com/spreadsheets/d/...", ariaLabel: "Google Sheet link" }), msg = el("p", { className: "found", attrs: { role: "status" } });
      const load = el("button", { textContent: "Load rows", type: "button", onclick: async () => { load.disabled = true; msg.textContent = "Loading."; try { set((await api("api/sheet", { url: link.value.trim() })).text); msg.textContent = "Loaded. Check the count above, then add them."; } catch (e) { msg.textContent = e.message; } load.disabled = false; } });
      link.onkeydown = e => { if (e.key === "Enter") load.click(); };
      return [el("p", { textContent: "In the sheet, choose Share and set General access to “Anyone with the link”. Then paste its link." }), el("div", { className: "line" }, link, load), msg];
    },
    "Website form": () => { const t = info().tokens.intake, u = `${location.origin}/leads?key=${t}`; return [
      el("p", { textContent: "Typeform, Tally, Jotform, Webflow and most form tools have a Webhook setting. Paste this address there, and every submission is routed by itself." }), copyBox("Webhook address", u, t),
      el("p", { textContent: "No form yet? Put this on any page. Visitors can see the key in the page's code, and the daily limit caps what it can cost." }), copyBox("Form", `<form action="${u}" method="post">\n  <input name="name" placeholder="Your name" required>\n  <input name="email" type="email" placeholder="Work email" required>\n  <input name="website" placeholder="Company website">\n  <button>Send</button>\n</form>`, t), local()]; },
    "Zapier, Make or n8n": () => { const t = info().tokens.intake; return [el("p", { textContent: "Add a step that sends a POST request (Zapier calls it Webhooks by Zapier). Send the lead's website or email as JSON." }), copyBox("Address", location.origin + "/leads"), copyBox("Header", `Authorization: Bearer ${t}`, t), copyBox("Data", '{"name": "Jo Lee", "email": "jo@acme.com", "website": "acme.com"}'), local()]; },
    "Your AI assistant": () => { const t = info().tokens.agent, u = location.origin + "/mcp"; return [el("p", { textContent: "Connect it once, then say “add these leads” or “which leads need review?”" }), copyBox("Claude Code", `claude mcp add --transport http lead-router ${u} --header "Authorization: Bearer ${t}"`, t), copyBox("Cursor and others", JSON.stringify({ mcpServers: { "lead-router": { url: u, headers: { Authorization: `Bearer ${t}` } } } }, null, 2), t)]; },
    "Browser button": () => { const a = el("a", { className: "drag", textContent: "Send to Lead Router", href: `javascript:void(window.open('${location.origin}/?add='+encodeURIComponent(location.hostname)))`, onclick: e => e.preventDefault() }); return [el("p", { textContent: "Drag this to your bookmarks bar. On any company's website, click it to add that company." }), a]; },
    "Terminal or code": () => { const t = info().tokens.intake; return [copyBox("From a file", "npx github:dieginmachin/lead-router add leads.csv"), copyBox("From code", `curl ${location.origin}/leads -H "Authorization: Bearer ${t}" -H "Content-Type: application/json" -d '{"website":"acme.com"}'`, t)]; }
  };
  const local = () => /^(localhost|127\.)/.test(location.hostname) ? el("p", { className: "soft", textContent: "This address works only on this computer. Put Lead Router online first, so other services can reach it. The guide shows how." }) : null;
  const ways = el("div", { className: "ways", attrs: { role: "group", "aria-label": "Other ways to add leads" } }, ...Object.entries(WAYS).map(([name, make]) => { const b = el("button", { type: "button", textContent: name, ariaExpanded: "false", onclick: () => { const on = b.ariaExpanded === "true"; [...ways.children].forEach(x => x.ariaExpanded = "false"); more.hidden = on; if (!on) { b.ariaExpanded = "true"; more.replaceChildren(...make().filter(Boolean)); } } }); return b; }));
  root.append(el("div", { className: "paste" }, box, el("div", { className: "tray" }, file, sample, go)), found, el("p", { className: "or", textContent: "Or bring them in from" }), ways, more, pickFile);
  look();
  return { set, files, focus: () => box.focus() };
};
