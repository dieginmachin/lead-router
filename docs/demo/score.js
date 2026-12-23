// The match score: a ticked bar for the sheet, and the full picture (possible industries and the signals behind them) for one lead.
globalThis.Score = (() => {
  const { el } = UI, TICKS = "ticks";
  const pct = n => `${Math.max(0, Math.min(100, n))}%`;
  // parts: [{ score, tone }] drawn left to right. What's left over is what we don't know yet.
  function bar(parts, { route, label } = {}) {
    const b = el("span", { className: "meter", attrs: label ? { role: "img", "aria-label": label } : { "aria-hidden": "true" } }, el("span", { className: TICKS }, ...parts.map(p => el("i", { className: p.tone || "", style: `width:${pct(p.score)}` }))));
    if (route) b.append(el("em", { style: `left:${pct(route)}` }));
    return b;
  }
  const tone = (m, held) => held ? "held" : "win";

  function cell(r, teams, meta) {
    const m = r.match, name = id => teams.find(t => t.id === id)?.name || "", next = m.teams[1], held = !r.team;
    if (!m.teams.length) return el("span", { className: "match nil", textContent: "No score" });
    return el("span", { className: "match", title: m.teams.map(t => `${name(t.id)} ${t.score}`).join(", ") },
      el("b", { className: "points " + tone(m, held), textContent: m.score }),
      el("span", {}, bar(m.teams.map((t, i) => ({ score: t.score, tone: i ? "rest" : tone(m, held) })), { route: meta.route, label: `${name(m.teams[0].id)} scored ${m.score} of 100` }),
        el("small", { textContent: next ? `Then ${name(next.id)} ${next.score}` : `Only ${name(m.teams[0].id)}` })));
  }

  // The dark card and signal list in a lead's details. Choosing an industry shows only the signals behind it.
  function detail(r, teams, meta) {
    const m = r.match, team = id => teams.find(t => t.id === id), held = !r.team, lead = m.teams[0], left = Math.max(0, 100 - m.teams.reduce((n, t) => n + t.score, 0));
    if (!lead) return el("div");
    let only = null; const list = el("ol", { className: "signals" }), title = el("h4"), all = el("button", { type: "button", className: "plain", textContent: "Show all", onclick: () => pick(null) });
    const rows = m.industries.map((i, n) => el("button", { type: "button", className: "ind", attrs: { "aria-pressed": "false" }, style: `--i:${n}`, onclick: () => pick(only === i.naics ? null : i.naics) },
      el("span", { className: "nm" }, i.title || `NAICS ${i.naics}`, meta.direct ? null : el("small", { className: "dot c" + teams.findIndex(t => t.id === i.team) % 8 }, `${team(i.team)?.name || ""} · ${i.naics}`)), el("b", { textContent: i.score }), bar([{ score: i.score, tone: i.team === lead.id ? tone(m, held) : "rest" }])));
    function pick(code) {
      only = code; rows.forEach((b, n) => b.setAttribute("aria-pressed", m.industries[n].naics === code));
      const shown = m.signals.filter(s => !code || s.naics === code).sort((a, b) => b.points - a.points), most = Math.max(...m.signals.map(s => s.points));
      title.textContent = code ? `${shown.length} signal${shown.length === 1 ? "" : "s"} for ${m.industries.find(i => i.naics === code).title}` : `${m.signals.length} signals found`; all.hidden = !code;
      list.replaceChildren(...shown.map((s, n) => { let host = ""; try { host = new URL(s.source).host.replace(/^www\./, ""); } catch {}
        return el("li", { style: `--i:${n}` }, el("span", { className: "kind", textContent: meta.kinds[s.kind] || s.kind }), el("p", { textContent: s.fact }),
          el("span", { className: "src" }, `Points to ${m.industries.find(i => i.naics === s.naics)?.title || s.naics}`, host && el("a", { href: s.source, target: "_blank", rel: "noopener noreferrer", textContent: host })),
          el("span", { className: "pts", title: `${s.points} points` }, el("i", { style: `width:${pct(s.points / most * 100)}` }), el("b", { textContent: "+" + s.points }))); }));
    }
    pick(null);
    return el("div", { className: "scored" },
      el("section", { className: "scorecard" + (held ? " held" : ""), attrs: { "aria-label": "Match score" } },
        el("div", { className: "big" }, el("span", {}, el("small", { textContent: held ? "Best match so far" : r.manual ? "Best match before you chose" : "Best match" }), el("h4", { textContent: team(lead.id)?.name || "" })), el("b", { className: "digits", textContent: m.score })),
        el("div", { className: "scale" }, bar(m.teams.map((t, i) => ({ score: t.score, tone: i ? "rest" : tone(m, held) })), { route: meta.route }), el("small", { style: `left:${pct(meta.route)}`, textContent: `${meta.route} to ${meta.direct ? "sort" : "route"} by itself` })),
        el("h4", { className: "sub", textContent: meta.direct ? "How the groups compare" : "Possible industries" }), el("div", { className: "inds" }, ...rows, left ? el("div", { className: "ind left", style: `--i:${rows.length}` }, el("span", { className: "nm", textContent: "Not proven either way" }), el("b", { textContent: left }), bar([{ score: left, tone: "gap" }])) : null)),
      el("section", { className: "why" }, el("div", { className: "whyhead" }, title, all), list,
        el("p", { className: "soft", textContent: meta.direct ? [meta.most.length && `Counts most: ${meta.most.join(", ")}.`, meta.little.length && `Counts least: ${meta.little.join(", ")}.`].filter(Boolean).join(" ") : "What a company sells and how it earns count most. Who it sells to and who owns it count least." })));
  }
  return { bar, cell, detail };
})();
