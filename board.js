// The board: one column per group, one card per company. Drag a card to move it, or use its menu.
globalThis.createBoard = ({ show, assign, edit, word }) => {
  const { el } = UI, root = el("div", { className: "board", tabIndex: 0, attrs: { role: "region", "aria-label": `Companies by ${word.toLowerCase()}` } }), more = {};
  let held = null, sig = "", late = null;
  const PER = 25;
  function card(r, teams, color) {
    const name = r.company || r.domain || "Unknown company", m = r.match, best = !r.team && m?.teams[0] && teams.find(t => t.id === m.teams[0].id);
    const move = el("select", { ariaLabel: `Move ${name}`, onchange: () => { if (move.value) assign([r.id], move.value); } }, el("option", { value: "", textContent: "Move" }), ...teams.filter(t => t.id !== r.team).map(t => el("option", { value: t.id, textContent: t.name })));
    const c = el("article", { className: "bcard", draggable: true, data: { id: r.id } },
      el("button", { type: "button", className: "bopen", title: "Open details", onclick: () => show(r.id) }, el("i", { className: "mono", ariaHidden: "true", textContent: UI.initial(r) }), el("span", {}, UI.who(r) || [el("b", { textContent: name }), r.company && r.domain ? el("small", { textContent: r.domain }) : null])),
      r.sells ? el("p", { textContent: r.sells }) : r.why ? el("p", { textContent: r.why }) : null,
      best ? el("button", { type: "button", className: "bbest", onclick: () => assign([r.id], best.id) }, el("span", { className: "dot " + color(best.id), textContent: `Yes, ${best.name}` })) : null,
      el("div", { className: "bfoot" }, m?.teams.length ? el("span", { className: "bscore", title: `Match score ${m.score} of 100` }, el("b", { textContent: m.score }), Score.bar([{ score: m.score, tone: r.team ? "win" : "held" }])) : el("span", { className: "bscore noscore", textContent: r.manual ? "Placed by you" : "No score" }), move));
    c.ondragstart = e => { held = r; e.dataTransfer.effectAllowed = "move"; e.dataTransfer.setData("text/plain", name); requestAnimationFrame(() => { c.classList.add("held"); root.classList.add("moving"); }); };
    c.ondragend = () => { held = null; c.classList.remove("held"); root.classList.remove("moving"); root.querySelectorAll(".over").forEach(x => x.classList.remove("over")); if (late) { const a = late; late = null; draw(...a); } };
    return c;
  }
  function column(id, name, list, total, teams, color) {
    const drop = teams.some(t => t.id === id), cap = more[id] || PER, stack = el("div", { className: "bstack" }, ...(id === "waiting" ? [] : list.slice(0, cap).map(r => card(r, teams, color))));
    if (id === "waiting") stack.append(el("p", { className: "bnone", textContent: `${list.length} still to check. ${list.slice(0, 6).map(r => r.domain).filter(Boolean).join(", ")}${list.length > 6 ? " and more" : ""}` }));
    else if (list.length > cap) stack.append(el("button", { type: "button", textContent: `Show ${Math.min(PER, list.length - cap)} more`, onclick: () => { more[id] = cap + PER; sig = ""; draw(...last); } }));
    else if (!list.length) stack.append(el("p", { className: "bnone", textContent: id === "review" ? "Nothing needs review." : "Drag a company here." }));
    const c = el("section", { className: `bcol ${id === "waiting" ? "wait" : color(drop ? id : null)}`, data: { id }, attrs: { "aria-label": `${name}, ${list.length}` } },
      el("header", {}, el("h3", { textContent: name }), el("span", { className: "n", textContent: list.length }), el("small", { textContent: total ? `${Math.round(list.length / total * 100)}%` : "" })), stack);
    if (drop) {
      c.ondragover = e => { if (held && held.team !== id) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; c.classList.add("over"); } };
      c.ondragleave = e => { if (!c.contains(e.relatedTarget)) c.classList.remove("over"); };
      c.ondrop = e => { if (!held) return; e.preventDefault(); e.stopPropagation(); const r = held; late = null; held = null; root.classList.remove("moving"); assign([r.id], id); };
    }
    return c;
  }
  let last = [];
  function draw(rows, teams, color, filter = "all", total = rows.length) {
    last = [rows, teams, color, filter, total]; if (held) { late = last; return; } // never pull a card out from under the pointer
    const now = JSON.stringify([rows, teams, filter, total]); if (now === sig) return; sig = now;
    const wait = rows.filter(r => r.busy), done = rows.filter(r => !r.busy), cols = [["review", "Needs review", done.filter(r => !r.team)], ...teams.map(t => [t.id, t.name, done.filter(r => r.team === t.id)]), ["waiting", "Waiting", wait]].filter(([id, , l]) => filter !== "all" ? id === filter : l.length || !["review", "waiting"].includes(id));
    const x = root.scrollLeft, tops = Object.fromEntries([...root.querySelectorAll(".bcol")].map(c => [c.dataset.id, c.lastElementChild.scrollTop])), at = document.activeElement?.closest?.(".bcard")?.dataset.id;
    root.classList.toggle("solo", filter !== "all");
    root.replaceChildren(...cols.map(([id, name, l]) => column(id, name, l, total, teams, color)), ...(edit && filter === "all" ? [el("button", { type: "button", className: "bnew", onclick: edit }, el("span", { textContent: "+", ariaHidden: "true" }), `Add a ${word === "Team" ? "team" : "group"}`)] : []));
    root.scrollLeft = x; root.querySelectorAll(".bcol").forEach(c => { c.lastElementChild.scrollTop = tops[c.dataset.id] || 0; });
    if (at) root.querySelector(`.bcard[data-id="${CSS.escape(at)}"] .bopen`)?.focus({ preventScroll: true });
  }
  return { root, draw };
};
