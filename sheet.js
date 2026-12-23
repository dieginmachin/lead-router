// The lead sheet: one card per lead. Sort, filter, search, page, choose columns, change teams in the cell, and act on many leads at once.
// Used by the paste-in page and by the service's review page.
globalThis.createSheet = ({ root, tabs, actions, delivery = false, empty, onfilter, plan = null }) => {
  const gone = new AbortController(), on = { signal: gone.signal }, word = plan ? plan.label : "Team";
  if (plan) delivery = false;
  const el = (tag, props = {}, ...kids) => { const { data, attrs, ...rest } = props, e = Object.assign(document.createElement(tag), rest); Object.assign(e.dataset, data); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids.filter(k => k != null)); return e; };
  const RANK = { high: 3, medium: 2, low: 1 }, plural = n => `${n} lead${n === 1 ? "" : "s"}`;
  const icon = d => { const i = document.createElement("span"); i.className = "ic"; i.innerHTML = `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`; return i; };
  const IC = {
    search: '<circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/>', filter: '<path d="M2 3h12L9.5 8.5V13l-3-1.5v-3z"/>', cols: '<rect x="2" y="2.5" width="5" height="11" rx="1"/><rect x="9" y="2.5" width="5" height="11" rx="1"/>',
    globe: '<circle cx="8" cy="8" r="5.5"/><path d="M2.5 8h11M8 2.5c4 4 4 7 0 11-4-4-4-7 0-11"/>', edit: '<path d="M3 13h2.5L13 5.5 10.5 3 3 10.5zM8 13h5"/>', prev: '<path d="M10 3 5 8l5 5"/>', next: '<path d="m6 3 5 5-5 5"/>', x: '<path d="m4 4 8 8M12 4l-8 8"/>',
    roomy: '<rect x="2" y="2.5" width="12" height="4.5" rx="1"/><rect x="2" y="9" width="12" height="4.5" rx="1"/>', tight: '<path d="M2 3.5h12M2 6.5h12M2 9.5h12M2 12.5h12"/>'
  };
  const COLS = [
    { id: "company", name: "Company", w: delivery ? 224 : 236, sort: r => (r.company || r.domain || "~").toLowerCase() },
    { id: "team", name: word, w: plan ? 236 : 206, sort: r => r.team ? 1 + teams.findIndex(t => t.id === r.team) : 0 },
    ...(plan ? plan.fields.map(f => ({ id: f.id, field: f, name: f.name, w: f.type === "text" ? 220 : f.type === "choice" ? 164 : 128, sort: r => { const v = r.fields?.[f.id]; return !v ? "~" : f.type === "number" ? String(1e12 - v).padStart(16, "0") : f.type === "yesno" ? (v === "yes" ? "a" : "b") : v.toLowerCase(); } })) : []),
    { id: "confidence", name: "Match score", w: 214, sort: r => -(r.match?.score ?? (RANK[r.confidence] || 0) * 25) },
    ...(delivery ? [{ id: "delivery", name: "CRM", w: 118, sort: r => ({ failed: 0, waiting: 1, sent: 2 })[r.delivery?.state] ?? 3 }] : []),
    { id: "sells", name: "What it sells", w: delivery ? 200 : 260, sort: r => (r.sells || "~").toLowerCase() },
    ...(plan ? [] : [{ id: "naics", name: "NAICS code", w: delivery ? 150 : 170, sort: r => r.naics || "~" }]),
    { id: "at", name: "Added", w: 102, sort: r => -(r.at || 0) },
    { id: "act", name: "Details", w: 76 }
  ];
  let rows = [], teams = [], meta = { route: 55, kinds: {} }, view = [], filter = "all", sort = { id: null, dir: 1 }, page = 0, per = 10, anchor = null, open = null;
  const picked = new Set(), nodes = new Map(), off = new Set(), only = new Set();
  const color = id => { const i = teams.findIndex(t => t.id === id); return i < 0 ? "ch" : "c" + i % 8; };
  const teamName = id => teams.find(t => t.id === id)?.name;
  const ago = t => { const m = Math.round((Date.now() - t) / 60000); return !t ? "" : m < 1 ? "Just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} d ago`; };

  const again = () => { page = 0; draw(); };
  const find = el("input", { type: "search", placeholder: "Search", ariaLabel: "Search leads", oninput: again });
  const mac = /Mac|iP/.test(navigator.platform), searchBox = el("label", { className: "search" }, icon(IC.search), find, el("kbd", { textContent: mac ? "⌘K" : "Ctrl K", ariaHidden: "true" }));
  document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === "k") { e.preventDefault(); find.focus(); find.select(); } }, on);

  const FILTERS = [["high", "High confidence"], ["medium", "Medium confidence"], ["low", "Low confidence"], ...(delivery ? [["failed", "Not sent to CRM"]] : [])];
  const pop = (d, name, ...kids) => { const p = el("details", { className: "pop" }, el("summary", { className: "btn" }, icon(d), name), el("div", { className: "menu" }, ...kids)); pops.push(p); return p; }, pops = [];
  const tick = (label, checked, onchange) => el("label", {}, el("input", { type: "checkbox", checked, onchange }), label);
  const ticks = FILTERS.map(([k, label]) => tick(label, false, e => { e.target.checked ? only.add(k) : only.delete(k); again(); }));
  // A custom sheet's own answers can be filtered too: yes or no, and lists of choices.
  const wants = new Map(), asks = (plan?.fields || []).filter(f => f.type === "choice" || f.type === "yesno"), cap = v => v === "yes" ? "Yes" : v === "no" ? "No" : v;
  const more = asks.flatMap(f => [el("b", { textContent: f.name }), ...(f.type === "yesno" ? ["yes", "no"] : f.options).map(v => tick(cap(v), false, e => { const s = wants.get(f.id) || new Set(); e.target.checked ? s.add(v) : s.delete(v); s.size ? wants.set(f.id, s) : wants.delete(f.id); again(); }))]);
  const chips = el("div", { className: "chips" });
  const sortBy = el("select", { ariaLabel: "Sort by", onchange: () => { sort = { id: sortBy.value || null, dir: 1 }; again(); } }, el("option", { value: "", textContent: "Needs review first" }), ...COLS.filter(c => c.sort).map(c => el("option", { value: c.id, textContent: c.name })));
  const flip = el("button", { onclick: () => { sort.dir *= -1; again(); } });
  const dense = [["roomy", "Roomy rows"], ["tight", "Compact rows"]].map(([k, label]) => { const b = el("button", { ariaLabel: label, title: label, onclick: () => { root.classList.toggle("tight", k === "tight"); dense.forEach(x => x.setAttribute("aria-pressed", x === b)); } }, icon(IC[k])); b.setAttribute("aria-pressed", k === "roomy"); return b; });
  const extra = el("div", { className: "extra" });
  // Board or table, remembered for next time. Custom sheets start on the board.
  const KEY = "lead-router-view" + (plan ? "-sheet" : ""); let boardOn = !!plan; try { boardOn = (localStorage.getItem(KEY) || (plan ? "board" : "table")) === "board"; } catch {}
  const board = globalThis.createBoard?.({ word, show: id => show(id), assign: (ids, t) => actions.assign(ids, t), edit: actions.groups }), mix = el("div", { className: "mix", attrs: { role: "group", "aria-label": `Share of each ${word.toLowerCase()}` } });
  const looks = el("div", { className: "looks", attrs: { role: "group", "aria-label": "View" } }, ...(board ? [["Board", true], ["Table", false]].map(([t, on]) => el("button", { type: "button", textContent: t, onclick: () => { boardOn = on; try { localStorage.setItem(KEY, on ? "board" : "table"); } catch {} picked.clear(); draw(); } })) : []));
  if (actions.groups) extra.append(el("button", { type: "button", textContent: plan ? "Edit groups" : "Edit teams", onclick: () => actions.groups() }));
  const tools = el("div", { className: "tools" }, looks, searchBox, chips, el("div", { className: "sort" }, el("span", { textContent: "Sort by:" }), sortBy, flip), pop(IC.filter, "Filters", ...ticks, ...more),
    pop(IC.cols, "Columns", ...COLS.filter(c => c.sort && c.id !== "company" && c.id !== "team").map(c => tick(c.name, true, e => { e.target.checked ? off.delete(c.id) : off.add(c.id); size(); }))), el("div", { className: "seg", attrs: { role: "group", "aria-label": "Row height" } }, ...dense), extra);
  document.addEventListener("click", e => pops.forEach(p => p.contains(e.target) || (p.open = false)), on);
  tools.addEventListener("keydown", e => { const p = e.key === "Escape" && pops.find(p => p.open); if (p) { p.open = false; p.firstChild.focus(); e.stopPropagation(); } });
  const shown = () => view.slice(page * per, (page + 1) * per);
  const all = el("input", { type: "checkbox", ariaLabel: "Select all leads on this page", onchange: () => { shown().forEach(r => all.checked ? picked.add(r.id) : picked.delete(r.id)); draw(); } });
  const colgroup = el("colgroup", {}, el("col", { style: "width:44px" }), ...COLS.map(c => el("col", { style: `width:${c.w}px` })));
  const heads = COLS.map((c, i) => {
    const grip = el("span", { className: "grip", ariaHidden: "true" });
    grip.onpointerdown = e => {
      e.preventDefault(); e.stopPropagation(); grip.setPointerCapture(e.pointerId);
      const x = e.clientX, w = c.w; grip.onpointermove = m => { c.w = Math.max(90, w + m.clientX - x); size(); }; grip.onpointerup = grip.onpointercancel = () => { grip.onpointermove = null; };
    };
    if (!c.sort) return el("th", { scope: "col" }, el("span", { textContent: c.name }));
    return el("th", { scope: "col" }, el("button", { onclick: () => { sort = sort.id !== c.id ? { id: c.id, dir: 1 } : sort.dir === 1 ? { id: c.id, dir: -1 } : { id: null, dir: 1 }; again(); } }, c.name, el("i", { ariaHidden: "true" })), grip);
  });
  const body = el("tbody");
  const table = el("table", {}, colgroup, el("thead", {}, el("tr", {}, el("th", { className: "pick" }, all), ...heads)), body);
  const none = el("p", { className: "none" }), pager = el("nav", { className: "pager", ariaLabel: "Pages of leads" });
  const perPage = el("select", { ariaLabel: "Leads per page", onchange: () => { per = +perPage.value; again(); } }, ...[10, 25, 50, 100].map(n => el("option", { value: n, textContent: `${n} per page` })));
  const wrap = el("div", { className: "grid", tabIndex: 0, attrs: { role: "region", "aria-label": "Leads" } }, table, none);
  const count = el("span"), route = el("select", { ariaLabel: plan ? "Move selected companies to" : "Route selected leads to", onchange: () => { const t = route.value; route.value = ""; if (t) { const ids = [...picked]; picked.clear(); actions.assign(ids, t); draw(); } } });
  const bulk = el("div", { className: "bulk", hidden: true, attrs: { role: "group", "aria-label": "Selected leads" } }, count, route);
  for (const [key, label] of [["resend", "Send again"], ["recheck", "Check again"], ["remove", "Remove"]]) if (actions[key]) bulk.append(el("button", { textContent: label, data: { act: key }, onclick: () => { const ids = key === "resend" ? rows.filter(r => picked.has(r.id) && r.delivery?.state === "failed").map(r => r.id) : [...picked]; picked.clear(); actions[key](ids); draw(); } }));
  bulk.append(el("button", { className: "plain", textContent: "Clear", onclick: () => { picked.clear(); draw(); } }));
  const panel = el("aside", { className: "panel", hidden: true, tabIndex: -1, attrs: { "aria-label": "Lead details" } });
  root.append(mix, tools, ...(board ? [board.root] : []), wrap, pager, bulk, panel);
  function size() {
    COLS.forEach((c, i) => { const hide = off.has(c.id), col = colgroup.children[i + 1]; col.style.width = c.w + "px"; col.hidden = heads[i].hidden = hide; for (const tr of body.children) tr.children[i + 1].hidden = hide; });
    table.style.width = 44 + COLS.reduce((n, c) => n + (off.has(c.id) ? 0 : c.w), 0) + "px";
  }
  size();

  // Arrow keys move between cells, like any spreadsheet. Space selects, Enter opens the details.
  body.addEventListener("keydown", e => {
    const td = e.target.closest("td"), tr = e.target.closest("tr"); if (!td) return;
    const go = (row, i, step = 0) => { let c = row?.children[i]; while (step && c?.hidden) c = row.children[i += step]; if (c) { e.preventDefault(); (c.querySelector("button,input,select") || c).focus(); } };
    const i = [...tr.children].indexOf(td), inMenu = e.target.tagName === "SELECT";
    if (e.key === "ArrowDown" && !(inMenu && e.altKey)) go(tr.nextElementSibling, i);
    else if (e.key === "ArrowUp" && !(inMenu && e.altKey)) go(tr.previousElementSibling, i);
    else if (e.key === "ArrowRight") go(tr, i + 1, 1);
    else if (e.key === "ArrowLeft") go(tr, i - 1, -1);
    else if (e.key === "Enter" && e.target === td) { e.preventDefault(); show(tr.dataset.id); }
    else if (e.key === " " && e.target === td) { e.preventDefault(); tr.querySelector("input").click(); }
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !panel.hidden) close(); }, on);

  function select(id, on, shift) {
    const at = view.findIndex(r => r.id === id), from = view.findIndex(r => r.id === anchor);
    const span = shift && from >= 0 ? view.slice(Math.min(at, from), Math.max(at, from) + 1) : [view[at]];
    span.forEach(r => on ? picked.add(r.id) : picked.delete(r.id)); anchor = id; draw();
  }
  function teamMenu(r) {
    const s = el("select", { ariaLabel: `${word} for ${r.company || r.domain || "this lead"}`, disabled: !!r.busy });
    if (!r.team) s.append(el("option", { value: "", textContent: r.idle ? "Waiting" : r.busy ? "Checking" : "Needs review" }));
    teams.forEach(t => s.append(el("option", { value: t.id, textContent: t.name }))); s.value = r.team || "";
    s.onchange = () => actions.assign([r.id], s.value); return el("span", { className: "team dot " + color(r.team) }, s);
  }
  const DELIVERY = { sent: "Sent", waiting: "Sending", failed: "Not sent" };
  function make(r) {
    const td = (cls, ...k) => el("td", { className: cls, tabIndex: -1 }, ...k), text = v => el("span", { textContent: v || "", title: v || "" });
    const box = el("input", { type: "checkbox", ariaLabel: `Select ${r.company || r.domain || "this lead"}`, checked: picked.has(r.id), onclick: e => select(r.id, box.checked, e.shiftKey) });
    const cells = {
      company: () => td("company", el("button", { onclick: () => show(r.id), title: "Open details" }, el("i", { className: "mono", ariaHidden: "true", textContent: UI.initial(r) }), el("span", {}, UI.who(r) || [el("b", { textContent: r.company || r.domain || "Unknown company" }), r.company && r.domain ? el("small", {}, icon(IC.globe), r.domain) : null]))),
      team: () => td("teamcell", teamMenu(r)),
      sells: () => td("sells", text(r.busy ? "" : r.team ? r.sells : [r.why, r.sells].filter(Boolean).join(" "))),
      field: f => { const v = r.fields?.[f.id]; return td("ans", r.busy ? null : v ? el("span", { className: f.type === "yesno" || f.type === "choice" ? "tag " + v : "", textContent: cap(v), title: v }) : r.fields ? el("span", { className: "nil", textContent: "Not found" }) : null); },
      naics: () => td("naics", r.naics && !r.busy ? el("span", { title: r.naics_title || "" }, el("b", { textContent: r.naics }), el("small", { textContent: r.naics_title || "" })) : text(r.busy ? "" : "NA")),
      confidence: () => td("confcell", r.busy ? (r.idle ? null : el("span", { className: "scan" }, el("span", { className: "ticks" }), el("small", { textContent: "Reading signals" }))) : r.match ? Score.cell(r, teams, meta) : r.confidence ? el("span", { className: "match nil", textContent: r.confidence === "low" ? "No score" : `${r.confidence[0].toUpperCase() + r.confidence.slice(1)} confidence` }) : null),
      delivery: () => td("send", r.delivery ? el("span", { className: "tag dot " + r.delivery.state, textContent: DELIVERY[r.delivery.state] }) : null),
      at: () => td("at", text(ago(r.at))),
      act: () => td("act", el("button", { className: "round", ariaLabel: `Details for ${r.company || r.domain || "this lead"}`, title: "Details", onclick: () => show(r.id) }, icon(IC.edit)))
    };
    return el("tr", { data: { id: r.id }, className: (r.busy && !r.idle ? "busy " : "") + (picked.has(r.id) ? "on " : "") + (open === r.id ? "open" : "") }, el("td", { className: "pick" }, box), ...COLS.map(c => { const x = c.field ? cells.field(c.field) : cells[c.id](); x.hidden = off.has(c.id); return x; }));
  }

  function close() { const id = open; open = null; panel.hidden = true; draw(); (body.querySelector(`tr[data-id="${CSS.escape(id || "")}"] .company button`)?.offsetParent ? body.querySelector(`tr[data-id="${CSS.escape(id || "")}"] .company button`) : root.querySelector(`.bcard[data-id="${CSS.escape(id || "")}"] .bopen`))?.focus(); }
  function show(id) { open = id; drawPanel(true); draw(); }
  function drawPanel(focus) {
    const r = rows.find(x => x.id === open); if (!r) { open = null; panel.hidden = true; return; }
    const sig = JSON.stringify([r, teams]); if (!focus && panel.sig === sig) return; panel.sig = sig;
    const item = (label, ...v) => v.some(x => x) ? el("div", {}, el("dt", { textContent: label }), el("dd", {}, ...v.filter(Boolean))) : null;
    const step = d => { const i = view.findIndex(x => x.id === open) + d; if (view[i]) { page = Math.floor(i / per); show(view[i].id); } };
    const seen = new Set(), links = (r.sources || []).flatMap(u => { try { const h = new URL(u); const host = h.host.replace(/^www\./, ""); if (h.protocol !== "https:" || seen.has(host)) return []; seen.add(host); return [el("a", { href: u, target: "_blank", rel: "noopener noreferrer", textContent: host })]; } catch { return []; } });
    panel.replaceChildren(
      el("div", { className: "bar" }, el("button", { textContent: "Previous", onclick: () => step(-1) }), el("button", { textContent: "Next", onclick: () => step(1) }), el("button", { className: "plain", textContent: "Close", onclick: close })),
      el("h3", { textContent: r.company || r.domain || "Unknown company" }), r.domain ? el("a", { href: "https://" + r.domain, target: "_blank", rel: "noopener noreferrer", textContent: r.domain }) : "",
      teamMenu(r), r.why ? el("p", { className: "hold", textContent: r.why }) : "",
      r.match && !r.busy ? Score.detail(r, teams, meta) : "",
      el("dl", {}, ...[item("Why", r.reason), ...(plan?.fields || []).map(f => item(f.name, cap(r.fields?.[f.id]) || (r.fields && "Not found"))), item("Sells", r.sells), item("NAICS code", r.naics && `${r.naics} ${r.naics_title || ""}`), item("Confidence", !r.match && r.confidence), item(plan ? "Sorted by" : "Team chosen by", r.team && (r.manual ? "A person" : "The AI, and the score agreed")), item("Your tag", r.expected && teamName(r.expected)), item("CRM", r.delivery && (DELIVERY[r.delivery.state] + (r.delivery.error ? `. ${r.delivery.error}` : ""))), item("Sources", ...links), r.form && !r.mask && item(plan ? "From your list" : "Form answers", el("pre", { textContent: JSON.stringify(r.form, null, 2) }))].filter(Boolean)),
      el("div", { className: "bar" }, ...[r.delivery?.state === "failed" && ["resend", "Send again"], ["recheck", "Check again"], ["remove", "Remove"]].filter(a => a && actions[a[0]]).map(([k, t]) => el("button", { textContent: t, disabled: !!r.busy, onclick: () => actions[k]([r.id]) }))));
    panel.classList.toggle("grow", !!focus); panel.hidden = false; if (focus) panel.scrollTop = 0, panel.focus({ preventScroll: true });
  }

  function setFilter(id) { filter = id; again(); }
  function drawPager() {
    const last = Math.ceil(view.length / per) - 1, sig = [view.length, page, per].join(); pager.hidden = !view.length; if (pager.sig === sig) return; pager.sig = sig;
    const to = (p, label, kid) => el("button", { ariaLabel: label, disabled: p < 0 || p > last, onclick: () => { page = p; draw(); (pager.querySelector("[aria-current]") || pager).focus(); wrap.scrollTop = 0; } }, kid);
    const nums = [...new Set([0, page - 1, page, page + 1, last])].filter(p => p >= 0 && p <= last).sort((a, b) => a - b);
    const kids = nums.flatMap((p, i) => { const b = to(p, `Page ${p + 1}`, String(p + 1)); if (p === page) b.setAttribute("aria-current", "page"); return i && p - nums[i - 1] > 1 ? [el("span", { textContent: "…" }), b] : [b]; });
    pager.replaceChildren(el("span", { className: "total", textContent: `Total ${plural(view.length)}` }), to(page - 1, "Previous page", icon(IC.prev)), ...kids, to(page + 1, "Next page", icon(IC.next)), perPage);
  }

  let bare = null; // the CRM column appears once something has been sent to one
  function drawMix(n) {
    const wait = rows.filter(r => r.busy).length, parts = [...teams.map(t => [t.id, t.name, n(t.id)]), ["review", "Needs review", n("review")], ["", "Waiting", wait]].filter(p => p[2]), sig = JSON.stringify([parts, filter]); mix.hidden = !rows.length; if (mix.sig === sig) return; mix.sig = sig;
    mix.replaceChildren(...parts.map(([id, name, c]) => { const pct = Math.round(c / rows.length * 100), b = el(id ? "button" : "span", { className: id ? color(id === "review" ? null : id) : "wait", style: `flex-grow:${c}`, title: `${name}: ${c} of ${rows.length}` }, el("span", { textContent: name }), el("b", { textContent: pct + "%" })); if (id) { b.setAttribute("aria-pressed", filter === id); b.ariaLabel = `${name}, ${c} of ${rows.length}`; b.onclick = () => setFilter(filter === id ? "all" : id); } return b; }));
  }
  function draw() {
    if (delivery && bare !== !rows.some(r => r.delivery)) { if (bare = !rows.some(r => r.delivery)) off.add("delivery"); else off.delete("delivery"); size(); }
    const n = id => rows.filter(r => !r.busy && (r.team || "review") === id).length;
    [["all", "All", rows.length], ["review", "Needs review", n("review")], ...teams.map(t => [t.id, t.name, n(t.id)])].forEach(([id, name, c], i) => {
      const b = tabs.children[i] || tabs.appendChild(el("button", {}, el("span"), el("span", { className: "n" })));
      b.children[1].textContent = c; b.children[0].textContent = name; b.setAttribute("aria-pressed", filter === id);
      b.className = id === "review" && c ? "hot" : ""; b.children[0].className = id === "all" ? "" : "dot " + color(id); b.onclick = () => setFilter(id);
    });
    onfilter?.(filter, n("review")); drawMix(n);
    const q = find.value.trim().toLowerCase(), col = COLS.find(c => c.id === sort.id);
    view = rows.filter(r => (filter === "all" || !r.busy && (r.team || "review") === filter) && (!["high", "medium", "low"].some(k => only.has(k)) || only.has(r.confidence)) && (!only.has("failed") || r.delivery?.state === "failed") && [...wants].every(([k, s]) => s.has(r.fields?.[k])) && (!q || [r.domain, r.company, r.sells, r.naics, r.naics_title, r.person, ...Object.values(r.fields || {})].join(" ").toLowerCase().includes(q)));
    const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;
    // Unsorted means what needs you first, then newest.
    view.sort(col ? (a, b) => cmp(col.sort(a), col.sort(b)) * sort.dir || cmp(a.id, b.id) : (a, b) => !!b.busy - !!a.busy || !!a.team - !!b.team || (b.at || 0) - (a.at || 0) || cmp(a.id, b.id));
    heads.forEach((h, i) => { if (!COLS[i].sort) return; const on = COLS[i].id === sort.id; h.setAttribute("aria-sort", on ? (sort.dir === 1 ? "ascending" : "descending") : "none"); h.querySelector("i").textContent = on ? (sort.dir === 1 ? "↑" : "↓") : ""; });
    for (const id of picked) if (!rows.some(r => r.id === id)) picked.delete(id);
    page = Math.max(0, Math.min(page, Math.ceil(view.length / per) - 1)); const part = shown(), keep = new Set();
    // Rows are rebuilt only when their own data changes, so an open menu or a focused cell survives updates.
    part.forEach((r, i) => {
      const sig = JSON.stringify([r, teams, picked.has(r.id), open === r.id, ago(r.at)]); let x = nodes.get(r.id);
      if (!x || x.sig !== sig) {
        const f = make(r); f.sig = sig;
        if (x?.isConnected) { const cell = x.contains(document.activeElement) ? [...x.children].indexOf(document.activeElement.closest("td")) : -1; x.replaceWith(f); if (cell >= 0) (f.children[cell].querySelector("button,input,select:enabled") || f.children[cell]).focus({ preventScroll: true }); }
        nodes.set(r.id, x = f);
      }
      keep.add(x); if (body.children[i] !== x) body.insertBefore(x, body.children[i] || null);
    });
    [...body.children].forEach(x => keep.has(x) || x.remove()); for (const [id, x] of nodes) if (!keep.has(x)) nodes.delete(id);
    none.hidden = !!view.length; none.textContent = !rows.length ? empty : q || only.size || wants.size ? "No leads match these filters." : filter === "review" ? "Nothing needs review." : "No leads here yet.";
    all.checked = !!part.length && part.every(r => picked.has(r.id)); all.indeterminate = !all.checked && part.some(r => picked.has(r.id));
    chips.replaceChildren(...FILTERS.filter(([k]) => only.has(k)).map(([k, label]) => el("button", { className: "chip", ariaLabel: `Remove filter: ${label}`, onclick: () => { only.delete(k); ticks[FILTERS.findIndex(f => f[0] === k)].firstChild.checked = false; again(); find.focus(); } }, label, icon(IC.x))));
    sortBy.value = sort.id || ""; flip.hidden = !sort.id; flip.textContent = sort.dir === 1 ? "Ascending" : "Descending"; table.parentNode.classList.toggle("empty", !view.length);
    drawPager();
    const on = !!board && boardOn && !!rows.length; root.classList.toggle("boarding", on); [...looks.children].forEach((b, i) => b.setAttribute("aria-pressed", on === !i)); looks.hidden = !rows.length; tabs.hidden = on; // the board and its share bar already show every count
    if (board) { board.root.hidden = !on; if (on) { board.draw(view, teams, color, filter, rows.length); pager.hidden = wrap.hidden = true; } else { wrap.hidden = false; pager.hidden = !view.length; } }
    bulk.hidden = on || !picked.size; count.textContent = `${plural(picked.size)} selected`;
    route.replaceChildren(el("option", { value: "", textContent: plan ? "Move to" : "Route to" }), ...teams.map(t => el("option", { value: t.id, textContent: t.name })));
    const send = bulk.querySelector("[data-act=resend]"); if (send) send.hidden = !rows.some(r => picked.has(r.id) && r.delivery?.state === "failed");
    if (open) drawPanel();
  }
  if (plan) tabs.classList.add("many"); else tabs.classList.remove("many");
  return { extra, filter: setFilter, destroy() { gone.abort(); onfilter = null; open = null; root.replaceChildren(); tabs.replaceChildren(); tabs.hidden = false; }, update(next, t, m) { rows = next; teams = t; if (m) meta = m; draw(); } };
};
