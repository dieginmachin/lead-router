// Everything that moves on the landing page. The scores come from the app's own scoring code, run on real saved lookups.
{
  const $ = s => document.querySelector(s), still = matchMedia("(prefers-reduced-motion: reduce)").matches, { el } = UI, wait = ms => new Promise(r => setTimeout(r, ms)), cfg = Router.DEFAULTS, name = id => cfg.teams.find(t => t.id === id).name;
  const seen = (node, run) => { let on = false; new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) run(); }, { rootMargin: "80px" }).observe(node); return () => on && !document.hidden; };
  addEventListener("scroll", () => $(".nav").classList.toggle("solid", scrollY > $(".hero").offsetHeight - 260), { passive: true });

  // Hero: the photo's outlines, written in 0s and 1s
  {
    const img = $(".ph"), cv = $(".hero canvas"), C = 160, R = 90, pts = [], hash = (a, b) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };
    const read = () => {
      const c = Object.assign(document.createElement("canvas"), { width: C, height: R }), g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(img, 0, 0, C, R);
      const d = g.getImageData(0, 0, C, R).data, l = (x, y) => (d[(y * C + x) * 4] + d[(y * C + x) * 4 + 1] + d[(y * C + x) * 4 + 2]) / 765;
      for (let y = 1; y < R - 1; y++) for (let x = 1; x < C - 1; x++) { const e = Math.hypot(l(x + 1, y) - l(x - 1, y), l(x, y + 1) - l(x, y - 1)) * 3.2; if (e > .2 && hash(x >> 2, y >> 1) > .12) pts.push([x, y, Math.min(1, e), hash(x, y)]); }
    };
    const draw = t => {
      const q = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * q), H = Math.round(cv.clientHeight * q); if (!W) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const g = cv.getContext("2d"), k = Math.max(W / 1536, H / 864), cs = k * 1536 / C, [px, py] = getComputedStyle(img).objectPosition.split(" ").map(v => parseFloat(v) / 100), ox = (W - 1536 * k) * px, oy = (H - 864 * k) * py;
      g.clearRect(0, 0, W, H); g.fillStyle = "#fff"; g.font = `500 ${Math.round(cs * .86)}px "Geist Mono",monospace`; g.textAlign = "center";
      for (const [x, y, e, h] of pts) { g.globalAlpha = e * (.5 + .45 * Math.sin(t * .0011 + h * 40)); g.fillText((Math.floor(t / (700 + h * 2600) + h * 9) + (x ^ y)) & 1, ox + (x + .5) * cs, oy + (y + .8) * cs); }
    };
    const go = () => { read(); if (still) return draw(2000); let last = 0; const live = seen(cv, () => {}), tick = t => { if (t - last > 50 && live()) { last = t; draw(t); } requestAnimationFrame(tick); }; requestAnimationFrame(tick); };
    img.complete && img.naturalWidth ? go() : img.onload = go;
  }

  // The stage: signals arrive one at a time and the ranking changes with them
  {
    const root = $(".stage"), ORDER = ["customers", "owner", "sites", "jobs", "listed", "license", "self", "sells", "money"], HOW = ["weak", "some", "strong"], MARK = 55, set = (s, v) => { $(s).textContent = v; };
    const cast = ["ayahealthcare.com", "wepay.com"].map(d => { const c = COMPANIES[d], list = [...c.signals].sort((a, b) => ORDER.indexOf(a.kind) - ORDER.indexOf(b.kind) || HOW.indexOf(a.strength) - HOW.indexOf(b.strength)); return { d, c, list }; });
    let sigs = [], ranks = new Map(), shown = 0, moving = false;
    const count = to => { const from = shown, t0 = performance.now(); shown = to; if (!moving) return set("#pts", to); const f = t => { const p = Math.min(1, (t - t0) / 700), e = 1 - (1 - p) ** 3; if (shown === to) { set("#pts", Math.round(from + (to - from) * e)); if (p < 1) requestAnimationFrame(f); } }; requestAnimationFrame(f); };
    function load({ d, c, list }) {
      set("#ini", c.company[0]); set("#co", c.company); set("#dom", d); shown = 0; set("#pts", 0);
      const max = Math.max(...Router.rank(c, cfg).signals.map(s => s.points));
      sigs = list.map(s => { const p = Router.SIGNALS[s.kind].weight * { strong: 3, some: 2, weak: 1 }[s.strength], x = el("div", { className: "sig", data: { off: "" } }, el("span", { className: "kind", textContent: Router.SIGNALS[s.kind].name }), el("p", { textContent: s.fact }), el("span", { className: "pts" }, el("i", { style: `width:${p / max * 100}%` }), el("b", { textContent: "+" + p }))); return x; });
      $(".found").replaceChildren(...sigs);
      ranks = new Map(c.industries.map(i => { const b = Score.bar([{ score: 0, tone: "rest" }]), x = el("div", { className: "rk", data: { off: "" } }, el("span", { className: "nm" }, i.title, el("small", { textContent: name(Router.naicsTeam(i.naics, cfg)) })), el("b", { textContent: 0 }), b); return [i.naics, x]; }));
      $(".rank").replaceChildren(...ranks.values());
      $("#main").replaceChildren(Score.bar([{ score: 0, tone: "win" }, { score: 0, tone: "rest" }, { score: 0, tone: "rest" }], { route: MARK }));
    }
    function step({ c, list }, n) {
      const k = Router.rank({ industries: c.industries, signals: list.slice(0, n) }, cfg), top = k.teams[0], sure = k.score >= MARK && k.kinds >= 2;
      sigs.forEach((x, i) => { if (i < n) { delete x.dataset.off; x.style.transform = `translateY(${(n - 1 - i) * 100}%)`; } });
      for (const [code, x] of ranks) { const at = k.industries.findIndex(i => i.naics === code), i = k.industries[at]; if (!i) continue; delete x.dataset.off; x.style.transform = `translateY(${at * 100}%)`; x.children[1].textContent = i.score; const f = x.querySelector(".ticks i"); f.style.width = i.score + "%"; f.className = i.team === top.id ? "win" : "rest"; }
      [...$("#main .ticks").children].forEach((f, i) => { f.style.width = (k.teams[i]?.score || 0) + "%"; });
      count(k.score); set("#team", name(top.id)); set("#state", sure ? "Best match" : "Leading so far"); $("#main").parentNode.classList.toggle("pass", sure);
    }
    const end = on => { $(".done").classList.toggle("on", on); set("#doneText", on ? `Routed to ${$("#team").textContent}` : "Reading signals"); };
    async function play() {
      moving = true;
      for (let n = 0; ; n = (n + 1) % cast.length) {
        const it = cast[n]; load(it); end(false); void root.offsetWidth; root.classList.remove("out"); await wait(350);
        for (let i = 1; i <= it.list.length; i++) { while (!live()) await wait(400); step(it, i); await wait(i < 3 ? 1500 : 1250); }
        end(true); await wait(4200); while (!live()) await wait(400);
        root.classList.add("out"); await wait(320);
      }
    }
    let live = () => true;
    load(cast[0]); step(cast[0], cast[0].list.length); end(true); // a finished picture first, for slow pages and reduced motion
    if (!still) { let begun = false; live = seen(root, () => { if (!begun) { begun = true; setTimeout(async () => { root.classList.add("out"); await wait(320); play(); }, 2200); } }); }
  }

  // Tiles
  {
    const S = Object.values(Router.SIGNALS); $(".weights").replaceChildren(...S.map(s => el("div", {}, el("span", { textContent: s.name }), Score.bar([{ score: s.weight / 3 * 100, tone: "win" }]), el("b", { textContent: "×" + s.weight }))));
    $("#held").replaceChildren(Score.bar([{ score: 48, tone: "held" }, { score: 39, tone: "rest" }], { route: 55 }));
    const text = "Hi, can you call these three?\njo@davita.com, medtronic.com\nand regions.com", box = $(".type"), got = [...document.querySelectorAll(".got span")];
    box.textContent = text;
    if (!still) {
      let i = 0; const on = seen($(".weights"), () => {}); setInterval(() => { if (on()) { const rows = [...$(".weights").children]; rows.forEach((r, n) => r.classList.toggle("lit", n === i % rows.length)); i++; } }, 1100);
      let run = false; const live = seen(box, async () => { if (run) return; run = true; do { box.textContent = ""; got.forEach(g => g.dataset.off = ""); for (const ch of text) { box.textContent += ch; await wait(32); } for (const g of got) { delete g.dataset.off; await wait(160); } await wait(6000); } while (live()); run = false; });
    }
  }

  $("#texture").innerHTML = texture();
  document.querySelectorAll(".cmd").forEach(box => { const b = el("button", { type: "button", textContent: "Copy", onclick: async () => { try { await navigator.clipboard.writeText(box.querySelector("pre").textContent); b.textContent = "Copied"; } catch { getSelection().selectAllChildren(box.querySelector("pre")); b.textContent = "Selected"; } setTimeout(() => b.textContent = "Copy", 1600); } }); box.append(b); });
}
