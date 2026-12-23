// Runs the page: loads leads every few seconds, sends your changes back, and switches between leads and setup.
{
  const $ = id => document.getElementById(id), plural = n => `${n} lead${n === 1 ? "" : "s"}`, { api } = UI;
  let teams = [], rows = [], busy = 0, info = null, inSetup = false, shown = "all";
  const say = t => { $("status").textContent = t; };
  $("texture").innerHTML = texture();
  async function post(path, data, done) {
    busy++;
    try { say(done((await api(path, data)).changed)); } catch (e) { say(`That didn't save. ${e.message}`); }
    busy--; await load();
  }
  const NAV = ["all", "review", "add", "setup"], mark = key => NAV.forEach(k => k === key ? $("nav-" + k).setAttribute("aria-current", "page") : $("nav-" + k).removeAttribute("aria-current"));
  const sheet = createSheet({
    root: $("list"), tabs: $("tabs"), delivery: true, onfilter: (id, n) => { shown = id; $("badge").textContent = n || ""; if (!inSetup) mark(id); }, empty: "No leads yet. Paste some anywhere on this page, or drop a file.",
    actions: {
      assign(ids, team) { rows = rows.map(r => ids.includes(r.id) ? { ...r, team, manual: true, why: null } : r); sheet.update(rows, teams); return post("api/assign", { ids, team }, n => `Routed ${plural(n)} to ${teams.find(t => t.id === team).name}.`); },
      resend: ids => post("api/resend", { ids }, n => `Sending ${plural(n)} again.`)
    }
  });
  const adder = createAdd({ root: $("addbox"), info: () => info, added: async (out, text) => { adding(false); say(text); sheet.filter("all"); await load(); } });
  const setup = createSetup({ root: $("view-setup"), info: () => info, saved: i => { info = i; }, finish: text => { view(false); say(text); load(); } });
  const adding = on => { $("addbox").hidden = !on; $("add").setAttribute("aria-expanded", on); if (on) adder.focus(); };
  function view(on) { inSetup = on; $("view-setup").hidden = !on; $("view-leads").hidden = on; mark(on ? "setup" : shown); if (!on) $("view-setup").replaceChildren(); }
  // Whatever arrives, by paste or by file, goes to the box that's on screen.
  const target = () => { if (inSetup) return setup.add(); adding(true); return adder; };

  for (const k of ["all", "review"]) $("nav-" + k).onclick = () => { view(false); sheet.filter(k); };
  $("nav-add").onclick = () => { view(false); adding(true); };
  $("add").onclick = () => adding($("addbox").hidden);
  $("nav-setup").onclick = () => { if (info) { view(true); setup.go(0); } };
  document.addEventListener("paste", e => { if (e.target.closest?.("input,textarea,select") || inSetup && !setup.add()) return; const t = e.clipboardData, f = [...t.files]; if (f.length) target().files(f); else if (t.getData("text").trim()) target().set(t.getData("text")); else return; e.preventDefault(); });
  let depth = 0; const carries = e => e.dataTransfer?.types.includes("Files") && (!inSetup || setup.add());
  document.addEventListener("dragenter", e => { if (carries(e)) { depth++; $("drop").hidden = false; } });
  document.addEventListener("dragleave", e => { if (carries(e) && --depth <= 0) { depth = 0; $("drop").hidden = true; } });
  document.addEventListener("dragover", e => { if (e.dataTransfer?.types.includes("Files")) e.preventDefault(); });
  document.addEventListener("drop", e => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); depth = 0; $("drop").hidden = true; const t = !inSetup || setup.add() ? target() : null; t?.files([...e.dataTransfer.files]); });

  $("csv").onclick = () => {
    const q = v => { v = String(v ?? ""); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return `"${v.replace(/"/g, '""')}"`; };
    const table = [["Website", "Company", "Email", "Name", "Team", "Chosen by", "Confidence", "Match score", "Possible industries", "NAICS code", "What it sells", "Reason"], ...rows.map(r => [r.domain, r.company, r.email, r.person, r.team ? teams.find(t => t.id === r.team)?.name : r.busy ? "Waiting" : "Needs review", r.team ? (r.manual ? "Person" : "Automatic") : "", r.confidence, r.match?.score, r.match?.industries.map(i => `${i.title} ${i.score}`).join("; "), r.naics, r.sells, r.why || r.reason])];
    const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\uFEFF" + table.map(r => r.map(q).join(",")).join("\r\n")], { type: "text/csv" })), download: "leads.csv" }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  };

  async function load() {
    if (busy) return;
    try {
      const d = await api("api/leads"); if (busy) return;
      teams = d.teams; rows = d.leads; sheet.update(rows, teams, d.scoring);
      const n = rows.filter(r => r.team === null && !r.busy).length, w = rows.filter(r => r.busy).length;
      $("title").textContent = !rows.length ? "Add your first leads." : n ? `${plural(n)} need${n === 1 ? "s" : ""} your call.` : w ? `${plural(w)} on the way.` : "Every lead has a team.";
      $("csv").hidden = !rows.length; $("add").hidden = !rows.length; $("leads").hidden = !rows.length; $("summary").hidden = !d.summary;
      $("summary").textContent = d.summary; $("alerts").replaceChildren(...d.alerts.map(t => Object.assign(document.createElement("p"), { className: "alert", textContent: t })));
      if ($("status").dataset.lost) { say(""); delete $("status").dataset.lost; }
    } catch { say("Can't reach Lead Router. Trying again."); $("status").dataset.lost = "1"; }
  }
  (async () => {
    try { info = await api("api/setup"); } catch (e) { say(e.message); }
    await load(); setInterval(() => document.hidden || load(), 3000);
    const add = new URLSearchParams(location.search).get("add"); if (add) history.replaceState(null, "", "/");
    if (info && !info.done && !info.ready) { view(true); setup.go(0); }
    else if (add) { adding(true); adder.set(add.slice(0, 300)); }
    else if (!rows.length) adding(true);
  })();
}
