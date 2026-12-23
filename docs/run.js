// The process, told with 90 real results: one square per company. Positions come from its real group and score.
{
  const $ = id => document.getElementById(id), { el } = UI, still = matchMedia("(prefers-reduced-motion: reduce)").matches, P = SAMPLE.plan, box = $("tiles"), root = $("run"), say = $("runsay");
  const all = SAMPLE.rows.map((r, i) => { const full = Router.fromSample(r, P), k = full.signals.length ? Router.rank(full, P) : null; return { i, team: r.team, score: k?.score || 0, full, k, r1: Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, r2: Math.abs(Math.sin(i * 78.233) * 12543.123) % 1 }; });
  const groups = [...P.teams.map((t, i) => ({ id: t.id, name: t.name, c: "c" + i % 8 })), { id: null, name: "Needs review", c: "ch" }];
  for (const g of groups) { g.list = all.filter(x => x.team === g.id).sort((a, b) => b.score - a.score); g.list.forEach((x, n) => { x.n = n; x.g = g; }); }
  const bins = new Map(); for (const x of [...all].sort((a, b) => a.score - b.score)) { const b = Math.min(24, Math.floor(x.score / 4)); x.bin = b; x.up = bins.get(b) || 0; bins.set(b, x.up + 1); }
  const tall = Math.max(...bins.values()), tiles = all.map(x => x.node = el("i", { className: "tl " + x.g.c }));
  const rows = groups.map(g => g.node = el("div", { className: "tg " + g.c }, el("b", { textContent: g.name }), el("span", { className: "digits", textContent: g.list.length })));
  const mark = el("div", { className: "tmark" }, el("small", { textContent: "55 sorts itself" })), axis = el("div", { className: "taxis" }, ...["0", "Score", "100"].map(t => el("span", { textContent: t })));
  box.append(axis, mark, ...rows, ...tiles);
  const pick = all.find(x => x.full.company === "Company 2"), kinds = Router.kinds(P), sorted = all.filter(x => x.team).length;
  const facts = pick.k.signals.slice(0, 3).map(s => el("li", {}, el("small", { textContent: kinds[s.kind].name }), s.fact, el("b", { textContent: "+" + s.points })));
  const SAY = [
    () => [el("p", {}, el("b", { textContent: "90 companies in. " }), "Websites, work emails or spreadsheet rows. Lead Router finds the companies in whatever you paste.")],
    () => [el("p", {}, el("b", { textContent: "Six groups. " }), "Industries, roles, good fit or not: a name and a few words each is enough.")],
    () => [el("ul", {}, ...facts)],
    () => [el("p", {}, el("b", { textContent: "Every company gets a score. " }), "It shows how much of the evidence points to one group. Yellow ones wait for you: too little evidence, or the AI and the score disagree.")],
    () => [el("p", {}, el("b", { textContent: `${sorted} sorted, ${90 - sorted} held for a person. ` }), "Drag a card or accept the best guess, then download the list. Inbound leads go straight to your CRM.")]
  ];
  let step = 4, auto = !still, timer = 0, seen = false;
  function place() {
    const W = box.clientWidth, H = box.clientHeight, small = W < 560; if (!W) return;
    const L = small ? 0 : 214, right = small ? 0 : 62, rh = H / groups.length, most = Math.max(...groups.map(g => g.list.length)), s = Math.min(small ? 13 : 26, (W - L - right) / most - 3, small ? 14 : rh - 14), gap = Math.min(5, (W - L - right) / most - s);
    groups.forEach((g, i) => { g.node.style.cssText = `top:${i * rh}px;height:${rh}px`; });
    const cols = small ? 15 : 10, bw = (small ? Math.min(20, W / cols) : Math.min(38, (W - L) / cols)), nr = Math.ceil(90 / cols), hs = Math.min((W - 8) / 25, (H - 62) / tall);
    mark.style.left = 4 + (W - 8) * .55 + "px";
    all.forEach((x, i) => {
      let X, Y, z = 1;
      if (step === 0) { X = 6 + x.r1 * (W - s - 12); Y = 6 + x.r2 * (H - s - 12); }
      else if (step < 3) { const l = small ? (W - bw * cols) / 2 : L + (W - L - bw * cols) / 2; X = l + (i % cols) * bw; Y = (small ? H - nr * bw : (H - nr * bw) / 2) + Math.floor(i / cols) * bw; }
      else if (step === 3) { X = 4 + x.bin * (W - 8) / 25 + ((W - 8) / 25 - s) / 2; Y = H - 34 - (x.up + 1) * hs + (hs - s) / 2; z = Math.min(1, (hs - 2) / s); }
      else { X = L + x.n * (s + gap); Y = x.g.node.offsetTop + (small ? rh - s - 5 : (rh - s) / 2); }
      x.node.style.width = x.node.style.height = s + "px"; x.node.style.transform = `translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${step === 0 ? Math.round(x.r1 * 50 - 25) : 0}deg) scale(${z.toFixed(2)})`;
      x.node.style.transitionDelay = still ? "0s" : `${(step === 4 ? x.n * 16 + groups.indexOf(x.g) * 45 : step === 2 ? i * 14 : i * 5)}ms`;
    });
  }
  function go(n) {
    step = n; root.dataset.step = n; place(); $("runat").textContent = `Step ${n + 1} of 5`;
    root.querySelectorAll("[data-step]").forEach((b, i) => { b.className = i < n || n === 4 ? "past" : ""; i === n ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current"); });
    root.classList.toggle("ok", n === 4); say.replaceChildren(...SAY[n]());
  }
  const play = on => { auto = on; $("runplay").textContent = on ? "Pause" : "Play"; clearTimeout(timer); if (on) timer = setTimeout(next, 900); };
  function next() { clearTimeout(timer); if (!auto) return; if (seen && !document.hidden) go((step + 1) % 5); timer = setTimeout(next, seen ? [3000, 3200, 4600, 4200, 6500][step] : 500); }
  root.querySelectorAll("[data-step]").forEach(b => b.onclick = () => { play(false); go(+b.dataset.step); }); $("runplay").onclick = () => play(!auto);
  if (still) $("runplay").hidden = true;
  go(4); new ResizeObserver(place).observe(box);
  new IntersectionObserver(([e]) => { const first = !seen && e.isIntersecting; seen = e.isIntersecting; if (first && auto) { clearTimeout(timer); timer = setTimeout(next, 500); } }, { threshold: .3 }).observe(root);

  // The repo window: real files, one at a time.
  const list = $("files"), code = $("filecode"), paint = t => t.split(/("(?:[^"\\]|\\.)*"(?=\s*:)|"(?:[^"\\]|\\.)*"|#.*|\b\d+\b|\b(?:FROM|WORKDIR|COPY|RUN|ENV|EXPOSE|CMD|USER|VOLUME|HEALTHCHECK)\b)/).map((x, i) => i % 2 ? el("span", { className: x[0] === "#" ? "cm" : x[0] === '"' ? "st" : /\d/.test(x[0]) ? "nu" : "kw", textContent: x }) : x);
  const open = (f, focus) => { [...list.children].forEach((b, i) => { const on = FILES[i] === f; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; if (on && focus) b.focus(); }); $("filename").textContent = f.name; $("fileopen").href = "https://github.com/dieginmachin/lead-router/blob/main/" + f.name; code.replaceChildren(...(f.name === "LICENSE" ? [f.code] : paint(f.code))); code.scrollTop = 0; code.setAttribute("aria-label", f.name); };
  list.append(...FILES.map(f => el("button", { type: "button", attrs: { role: "tab" }, onclick: () => open(f) }, el("b", { textContent: f.name }), el("small", { textContent: f.about }))));
  list.onkeydown = e => { const d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key]; if (!d) return; e.preventDefault(); const i = [...list.children].findIndex(b => b.getAttribute("aria-selected") === "true"); open(FILES[(i + d + FILES.length) % FILES.length], true); };
  open(FILES[0]);
}
