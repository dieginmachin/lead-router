// Runs the page: loads leads every few seconds, sends your changes back, and switches between leads and setup.
{
  const $ = id => document.getElementById(id), plural = n => `${n} lead${n === 1 ? "" : "s"}`, { api } = UI;
  let teams = [], rows = [], busy = 0, info = null, inSetup = false, inDesign = false, key = "", shown = "all", at = "", plan = null, sheet = null, sheets = [];
  try { at = new URLSearchParams(location.hash.slice(1)).get("sheet") || ""; } catch {}
  const things = n => at ? `${n} compan${n === 1 ? "y" : "ies"}` : plural(n);
  const say = t => { $("status").textContent = t; };
  $("texture").innerHTML = texture();
  async function post(path, data, done) {
    busy++;
    try { say(done((await api(path, data)).changed)); } catch (e) { say(`That didn't save. ${e.message}`); }
    busy--; await load();
  }
  const NAV = ["all", "review", "add", "setup"], mark = key => NAV.forEach(k => k === key ? $("nav-" + k).setAttribute("aria-current", "page") : $("nav-" + k).removeAttribute("aria-current"));
  // The sheet is rebuilt when its columns change: another sheet, or a new design.
  const build = () => { sheet?.destroy(); shown = "all"; sheet = createSheet({
    plan, root: $("list"), tabs: $("tabs"), delivery: true, onfilter: (id, n) => { shown = id; $("badge").textContent = n || ""; if (!inSetup) mark(id); }, empty: "No leads yet. Paste some anywhere on this page, or drop a file.",
    actions: {
      assign(ids, team) { rows = rows.map(r => ids.includes(r.id) ? { ...r, team, manual: true, why: null } : r); sheet.update(rows, teams); return post("api/assign", { ids, team }, n => `${at ? "Moved" : "Routed"} ${things(n)} to ${teams.find(t => t.id === team).name}.`); },
      groups: () => at ? design({ id: at, plan, n: rows.length, counts: counts() }, true) : info && (view(true), setup.go(1)),
      resend: ids => post("api/resend", { ids }, n => `Sending ${plural(n)} again.`)
    }
  });
  };
  build();
  const adder = createAdd({ root: $("addbox"), info: () => info, sheet: () => at, added: async (out, text) => { adding(false); say(text); sheet.filter("all"); await load(); } });
  const setup = createSetup({ root: $("view-setup"), info: () => info, example, saved: i => { info = i; }, finish: text => { view(false); say(text); load(); } });
  const adding = on => { $("addbox").hidden = !on; $("add").setAttribute("aria-expanded", on); if (on) adder.focus(); };
  const designer = createDesign({ root: $("view-design"), info: () => info, example, close: () => view(false), saved: async id => { view(false); await show(id); } });
  async function example() { try { const { id } = await api("api/sample", {}); await show(id); } catch (e) { say(e.message); } }
  const counts = () => Object.fromEntries(teams.map(t => [t.id, rows.filter(r => r.team === t.id && !r.busy).length]));
  const design = (s = null, only = false) => { view(false); inDesign = s ? "edit" : "new"; $("view-design").hidden = false; $("view-leads").hidden = true; drawSheets(); only ? designer.groups(s) : designer.open(s); };
  async function show(id) { at = id; plan = null; key = null; rows = []; adding(false); view(false); say(""); history.replaceState(null, "", id ? "#sheet=" + id : location.pathname); await load(true); }
  function drawSheets() {
    $("sheets").hidden = inSetup;
    const now = JSON.stringify([sheets, at, inDesign]); if ($("sheets").dataset.now === now) return; $("sheets").dataset.now = now; // redrawing on every check would lose clicks and focus
    const b = (text, on, onclick, n) => { const x = UI.el("button", { type: "button", textContent: text, onclick }, n != null && UI.el("small", { textContent: n })); if (on) x.setAttribute("aria-current", "page"); return x; }, open = inDesign !== "new";
    $("sheets").replaceChildren(b("Inbound leads", open && !at, () => show("")), ...sheets.map(s => b(s.name, open && at === s.id, () => show(s.id), s.n)), Object.assign(b("New sheet", inDesign === "new", () => design()), { className: "new" }));
    const c = $("sheets").querySelector("[aria-current]"); if (c) $("sheets").scrollLeft = c.offsetLeft - $("sheets").offsetLeft - 60; // keep the open sheet in view on phones
  }
  function drawAsked() {
    const d = $("asked"); d.hidden = !plan; if (!plan) return d.replaceChildren();
    const me = { id: at, plan, n: rows.length };
    d.open = !!plan.sample && innerWidth > 820; d.replaceChildren(...[UI.el("summary", { textContent: "What you asked for" }), UI.el("p", { textContent: plan.ask }), plan.sample && UI.el("p", { className: "soft", textContent: "Example: 90 real companies we checked. Their names and websites are replaced and blurred, and the evidence is reworded so nobody can be identified. The groups and scores are what Lead Router gave them." }), UI.el("div", { className: "line" }, plan.sample ? UI.el("button", { type: "button", textContent: "Try it with your list", onclick: () => design() }) : UI.el("button", { type: "button", textContent: "Change the design", onclick: () => design({ ...me, n: rows.length, counts: counts() }) }),
      UI.el("button", { type: "button", className: "plain", textContent: "Delete this sheet", onclick: async () => { if (!confirm(`Delete “${plan.name}” and its ${things(rows.length)}? This can't be undone.`)) return; try { await api("api/sheets/delete", { id: at }); await show(""); } catch (e) { say(e.message); } } }))].filter(Boolean));
  }
  function view(on) { inSetup = on; inDesign = false; $("view-design").hidden = true; $("view-design").replaceChildren(); drawSheets(); $("view-setup").hidden = !on; $("view-leads").hidden = on; mark(on ? "setup" : shown); if (!on) $("view-setup").replaceChildren(); }
  // Whatever arrives, by paste or by file, goes to the box that's on screen.
  const target = () => { if (inDesign) return designer.target(); if (inSetup) return setup.add(); adding(true); return adder; };

  for (const k of ["all", "review"]) $("nav-" + k).onclick = () => { view(false); sheet.filter(k); };
  $("nav-add").onclick = () => { view(false); adding(true); };
  $("add").onclick = () => adding($("addbox").hidden);
  $("nav-setup").onclick = () => { if (info) { view(true); setup.go(0); } };
  document.addEventListener("paste", e => { if (e.target.closest?.("input,textarea,select") || inSetup && !setup.add() || inDesign && !designer.target()) return; const t = e.clipboardData, f = [...t.files]; if (f.length) target().files(f); else if (t.getData("text").trim()) target().set(t.getData("text")); else return; e.preventDefault(); });
  let depth = 0; const carries = e => e.dataTransfer?.types.includes("Files") && (!inSetup || setup.add()) && (!inDesign || designer.target());
  document.addEventListener("dragenter", e => { if (carries(e)) { depth++; $("drop").hidden = false; } });
  document.addEventListener("dragleave", e => { if (carries(e) && --depth <= 0) { depth = 0; $("drop").hidden = true; } });
  document.addEventListener("dragover", e => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); });
  document.addEventListener("drop", e => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); depth = 0; $("drop").hidden = true; const t = !inSetup || setup.add() ? target() : null; t?.files([...e.dataTransfer.files]); });

  $("csv").onclick = () => {
    const q = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const table = [["Website", "Company", "Email", "Name", "Team", "Chosen by", "Confidence", "Match score", "Possible industries", "NAICS code", "What it sells", "Reason"], ...rows.map(r => [r.domain, r.company, r.email, r.person, r.team ? teams.find(t => t.id === r.team)?.name : r.busy ? "Waiting" : "Needs review", r.team ? (r.manual ? "Person" : "Automatic") : "", r.confidence, r.match?.score, r.match?.industries.map(i => `${i.title} ${i.score}`).join("; "), r.naics, r.sells, r.why || r.reason])];
    if (plan) {
      const own = [...new Set(rows.flatMap(r => Object.entries(r.form || {}).filter(([, v]) => typeof v !== "object").map(([k]) => k)))].slice(0, 30), name = id => teams.find(t => t.id === id)?.name;
      table.splice(0, table.length, ["Website", "Company", plan.label, ...plan.fields.map(f => f.name), "What it sells", "Match score", "Reason", "Sources", ...own], ...rows.map(r => [r.domain, r.company, r.team ? name(r.team) : r.busy ? "Waiting" : "Needs review", ...plan.fields.map(f => r.fields?.[f.id]), r.sells, r.match?.score, r.why || r.reason, (r.sources || []).join(" "), ...own.map(k => r.form?.[k])]));
    }
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\uFEFF" + table.map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" })), download: plan ? `${plan.name.replace(/[^\p{L}\d]+/gu, "-").toLowerCase()}.csv` : "leads.csv" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  async function load(force) {
    if (busy && !force) return;
    try {
      const asked = at, d = await api("api/leads" + (at ? "?sheet=" + encodeURIComponent(at) : "")); if (busy && !force || asked !== at) return;
      if (d.sheet !== at) { at = ""; history.replaceState(null, "", location.pathname); say("That sheet no longer exists."); }
      sheets = d.sheets; const k = at + JSON.stringify(d.plan); if (k !== key) { key = k; plan = d.plan; rows = d.leads; build(); drawAsked(); }
      teams = d.teams; rows = d.leads; sheet.update(rows, teams, d.scoring);
      const n = rows.filter(r => r.team === null && !r.busy).length, w = rows.filter(r => r.busy).length;
      drawTitle(d, n, w); drawSheets(); if (!at) $("title").textContent = !rows.length ? "Add your first leads." : n ? `${plural(n)} need${n === 1 ? "s" : ""} your call.` : w ? `${plural(w)} on the way.` : "Every lead has a team.";
      $("csv").hidden = !rows.length; $("add").hidden = !rows.length; $("leads").hidden = !rows.length; $("summary").hidden = !d.summary;
      if (at) $("leads").hidden = false, $("add").hidden = !!plan?.sample; $("add").firstElementChild.textContent = at ? "Add companies" : "Add leads"; $("summary").textContent = d.summary; $("alerts").replaceChildren(...(plan?.sample ? [] : d.alerts).map(t => Object.assign(document.createElement("p"), { className: "alert", textContent: t })));
      if ($("status").dataset.lost) { say(""); delete $("status").dataset.lost; }
    } catch { say("Can't reach Lead Router. Trying again."); $("status").dataset.lost = "1"; }
  }
  function drawTitle(d, n, w) { if (at) $("title").textContent = plan.name + "."; if (at && w) d.summary = `${rows.length - w} of ${rows.length} checked. ${d.summary}`; else if (at) d.summary = `${rows.length - n} of ${things(rows.length)} sorted.${n ? ` ${n} need${n === 1 ? "s" : ""} your call.` : ""} ${d.summary}`; }
  (async () => {
    try { info = await api("api/setup"); } catch (e) { say(e.message); }
    await load(); setInterval(() => document.hidden || load(), 3000);
    const add = new URLSearchParams(location.search).get("add"); if (add) history.replaceState(null, "", "/");
    if (info && !info.done && !info.ready) { view(true); setup.go(0); }
    else if (add) { adding(true); adder.set(add.slice(0, 300)); }
    else if (!rows.length) adding(true);
  })();
}
