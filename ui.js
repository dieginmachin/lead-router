// Small helpers shared by the add and setup screens.
globalThis.UI = (() => {
  const el = (tag, props = {}, ...kids) => { const { data, attrs, ...rest } = props, e = Object.assign(document.createElement(tag), rest); Object.assign(e.dataset, data); for (const k in attrs) e.setAttribute(k, attrs[k]); e.append(...kids.flat().filter(k => k != null && k !== false)); return e; };
  const arrow = () => { const s = el("span", { className: "ar", ariaHidden: "true" }); s.innerHTML = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1 9h15M11 4.5 16 9l-5 4.5"/></svg>'; return s.firstChild; };
  async function api(path, data) {
    let res; try { res = await fetch(path, data ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) } : {}); } catch { throw new Error("Can't reach Lead Router. Is it still running?"); }
    const out = await res.json().catch(() => ({})); if (!res.ok) throw new Error(out.error || "Something went wrong."); return out;
  }
  // A value with a Copy button. Secrets show as dots, but the real text is copied.
  function copyBox(label, value, secret) {
    const b = el("button", { textContent: "Copy", type: "button", ariaLabel: `Copy ${label.toLowerCase()}`, onclick: async () => { try { await navigator.clipboard.writeText(value); } catch { const t = el("textarea", { value }); document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); } b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy", 1600); } });
    return el("div", { className: "copy" }, el("b", { textContent: label }), el("pre", { textContent: secret ? value.replaceAll(secret, "••••••••") : value }), b);
  }
  // A company's name and website. In the example, a made-up name shows blurred, and "Company 12" stands in for screen readers.
  const who = r => r.mask ? [el("b", {}, el("span", { className: "sr", textContent: r.company }), el("span", { className: "blur", ariaHidden: "true", textContent: r.mask })), el("small", { className: "blur", ariaHidden: "true", textContent: r.mask.toLowerCase().replace(" ", "") + ".example" })] : null;
  const initial = r => r.mask ? r.company.replace(/\D/g, "") : (r.company || r.domain || "?")[0].toUpperCase();
  return { el, arrow, api, copyBox, who, initial };
})();
