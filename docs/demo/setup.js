// Four short setup screens: AI, teams, CRM, first leads. The same screens are the settings later.
globalThis.createSetup = ({ root, info, saved, finish }) => {
  const { el, arrow, api } = UI;
  const STEPS = ["Your AI", "Your teams", "Your CRM", "Your leads"];
  const AI = {
    claude: ["Claude", "Searches the web itself, so it handles hard-to-read sites best.", "https://platform.claude.com/settings/keys"], openai: ["OpenAI", "Uses your OpenAI key.", "https://platform.openai.com/api-keys"], gemini: ["Gemini", "Uses your Google AI Studio key.", "https://aistudio.google.com/apikey"],
    openrouter: ["OpenRouter", "One key for many models.", "https://openrouter.ai/keys"], ollama: ["Ollama", "Runs on your own computer. Free and private, but small models make more mistakes."], assistant: ["My AI assistant", "Claude Code, Cursor or Codex does the lookups on the plan you already have. No key."], custom: ["Another AI", "Any server that works like OpenAI's, such as Groq, Mistral or LM Studio."]
  };
  let step = 0, add = null;
  const status = () => el("p", { className: "result", attrs: { role: "status" } });
  const field = (label, input, note) => { const id = "f" + Math.random().toString(36).slice(2); input.id = id; return el("div", { className: "field" }, el("label", { htmlFor: id, textContent: label }), input, note && el("p", { className: "soft" }, note)); };
  const link = (text, href) => el("a", { textContent: text, href, target: "_blank", rel: "noopener noreferrer" });
  const secret = key => { const i = info(), has = i.set.includes(key); return el("input", { type: "password", autocomplete: "off", spellcheck: false, disabled: i.locked.includes(key), placeholder: i.locked.includes(key) ? "Set in .env" : has ? "Saved. Paste a new one to replace it" : "Paste it here" }); };
  async function work(button, out, job) { button.disabled = true; out.className = "result"; out.textContent = "Checking."; try { out.textContent = await job(); out.classList.add("good"); return true; } catch (e) { out.textContent = e.message; out.classList.add("bad"); return false; } finally { button.disabled = false; } }
  const next = (label, job) => { const out = status(), b = el("button", { className: "go", type: "button", onclick: async () => { if (await work(b, out, job)) go(step + 1); } }, el("span", { textContent: label }), arrow()); return { out, b }; };
  const back = () => step ? el("button", { type: "button", className: "plain", textContent: "Back", onclick: () => go(step - 1) }) : null;

  function screenAi() {
    const i = info(); let pick = i.ai.provider || "claude";
    const body = el("div"), cards = el("div", { className: "cards", attrs: { role: "radiogroup", "aria-label": "AI" } });
    const draw = () => {
      cards.replaceChildren(...Object.entries(AI).map(([k, [name, about]]) => el("label", { className: "card" + (k === pick ? " on" : "") }, el("input", { type: "radio", name: "ai", value: k, checked: k === pick, disabled: i.locked.includes("AI_PROVIDER"), onchange: () => { pick = k; draw(); cards.querySelector("input:checked").focus(); } }), el("b", { textContent: name }), el("span", { textContent: about }))));
      const p = i.providers[pick], same = pick === i.ai.provider, key = p.key && secret(p.key), base = el("input", { type: "url", value: same && i.ai.base || p.base, placeholder: "https://api.example.com/v1", disabled: i.locked.includes("AI_BASE_URL") });
      if (key && !same && pick !== "claude") key.placeholder = "Paste it here";
      const model = el("select", {}, ...(same && i.ai.model ? [i.ai.model] : pick === "claude" ? ["claude-opus-5-6", "claude-sonnet-5-6", "claude-haiku-5-5"] : []).map(m => el("option", { value: m, textContent: m }))); if (!model.options.length) model.append(el("option", { value: "", textContent: "Load your models first" })); model.disabled = i.locked.includes("MODEL");
      const limit = el("input", { type: "number", min: 0, value: i.dailyLimit, disabled: i.locked.includes("DAILY_LOOKUP_LIMIT") });
      const env = withModel => ({ ...(pick !== "assistant" && { DAILY_LOOKUP_LIMIT: limit.value || "200" }), AI_PROVIDER: pick, ...(key?.value && { [p.key]: key.value }), ...(["ollama", "custom"].includes(pick) ? { AI_BASE_URL: base.value === p.base ? "" : base.value } : { AI_BASE_URL: "" }), MODEL: withModel ? model.value : "" });
      const clean = e => Object.fromEntries(Object.entries(e).filter(([k]) => !i.locked.includes(k)));
      const { out, b } = next(pick === "assistant" ? "Continue" : "Connect", async () => { const { message } = await api("api/setup/test-ai", { env: clean(env(true)) }); await save({ env: clean(env(true)) }); return message; });
      const load = el("button", { type: "button", textContent: "Load my models", disabled: model.disabled, onclick: () => work(load, out, async () => { const { models } = await api("api/setup/models", { env: clean(env(false)) }); if (!models.length) throw new Error("No models came back."); const was = model.value; model.replaceChildren(...models.map(m => el("option", { value: m, textContent: m }))); model.value = models.includes(was) ? was : models[0]; return `Found ${models.length} model${models.length === 1 ? "" : "s"}. Pick one.`; }) });
      if (key) key.onchange = () => pick !== "claude" && key.value && load.click();
      body.replaceChildren(...(pick === "assistant" ? [el("p", { textContent: "Leads wait until your assistant asks for them. After setup, open Add leads > Your AI assistant to connect it, then tell it: “Check the waiting leads in Lead Router.”" })]
        : [key && field(pick === "custom" ? "API key, if it needs one" : `${AI[pick][0]} API key`, key, AI[pick][2] && link("Get a key", AI[pick][2])), ["ollama", "custom"].includes(pick) && field("Address", base), field("Model", el("div", { className: "line" }, model, load)), field("Most lookups per day", limit), pick === "claude" ? el("p", { className: "soft", textContent: "In our tests, Haiku cost about $0.01 a company and Sonnet about $0.09. Haiku picked the right team for all 17 companies we checked it on. Opus costs the most. Your costs will vary." }) : pick === "ollama" ? el("p", { className: "soft", textContent: "Try it on leads you already know first. In our test, a small local model (qwen2.5:7b) sent a healthcare staffing company to Healthcare and marked it high confidence." }) : null].filter(Boolean)), el("div", { className: "next" }, b, out));
    };
    draw(); return ["Which AI should check your leads?", "It looks up what each company sells. Only the company's website goes to it, never names or emails.", cards, body];
  }

  function screenTeams() {
    const list = el("div", { className: "teams" }), rules = el("textarea", { rows: 3, value: info().teams.rules });
    const row = t => { const r = el("fieldset", { data: { id: t.id || "", crm: t.crm || "" } }, el("legend", { className: "sr", textContent: t.name || "New team" }), field("Team", el("input", { value: t.name, maxLength: 60 })), field("What belongs here", el("textarea", { rows: 3, value: t.what, maxLength: 1000 })), field("Industry codes", el("input", { value: t.naics, placeholder: "All other codes" })), el("button", { type: "button", className: "plain", textContent: "Remove", onclick: () => { if (list.children.length > 2) r.remove(); } })); return r; };
    list.append(...info().teams.teams.map(row));
    const { out, b } = next("Save teams", async () => {
      const used = new Set(), teams = [...list.children].map((r, n) => {
        const [name, what, naics] = [...r.querySelectorAll("input,textarea")].map(x => x.value.trim()); if (!name || !what) throw new Error("Give every team a name and a description.");
        let id = r.dataset.id || name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^[^a-z]+|-+$/g, "") || `team-${n + 1}`; if (id === "unsure") id = "team-unsure"; while (used.has(id)) id += "-2"; used.add(id);
        return { id, name, naics, what, ...(r.dataset.crm && { crm: r.dataset.crm }) };
      });
      if (!teams.some(t => !t.naics)) throw new Error("Leave the industry codes empty for one team. It gets every company that fits nowhere else.");
      teams.sort((a, b) => !a.naics - !b.naics); await save({ teams: { teams, rules: rules.value } }); return "Saved.";
    });
    return ["Who gets which leads?", "Start with these four, or change them. The descriptions are what the AI reads.", list, el("button", { type: "button", textContent: "Add a team", onclick: () => { const r = row({ name: "", what: "", naics: "" }); list.append(r); r.querySelector("input").focus(); } }), field("House rules", rules, "Industry codes are NAICS codes. A lead is routed by itself only when its team scores 55 or more and the AI agrees."), el("div", { className: "next" }, b, back(), out)];
  }

  function screenCrm() {
    const i = info(); let pick = i.crm; const body = el("div"), cards = el("div", { className: "cards small", attrs: { role: "radiogroup", "aria-label": "CRM" } });
    const draw = () => {
      cards.replaceChildren(...[["", { name: "Not now" }], ...Object.entries(i.crms)].map(([k, c]) => el("label", { className: "card" + (k === pick ? " on" : "") }, el("input", { type: "radio", name: "crm", checked: k === pick, disabled: i.locked.includes("CRM"), onchange: () => { pick = k; draw(); cards.querySelector("input:checked").focus(); } }), el("b", { textContent: c.name }))));
      const c = i.crms[pick], inputs = {};
      const env = () => Object.fromEntries(Object.entries({ CRM: pick, ...(pick !== "webhook" && { CRM_WEBHOOK_URL: "" }), ...Object.fromEntries(Object.entries(inputs).map(([k, x]) => [k, x.value])) }).filter(([k]) => !i.locked.includes(k)));
      if (!c) { const { out, b } = next("Continue", async () => { await save({ env: env() }); return "Saved."; }); return body.replaceChildren(el("p", { textContent: "Teams show in Lead Router, and you can download them as a CSV. Connect a CRM any time." }), el("div", { className: "next" }, b, back(), out)); }
      const fields = c.fields.map(f => { const isSecret = /KEY|TOKEN|SECRET/.test(f.key), x = inputs[f.key] = f.key === "MCP_PLAN" ? el("textarea", { rows: 9, className: "code", value: i.values[f.key] || i.mcpExample }) : isSecret ? secret(f.key) : el("input", { value: i.values[f.key] || "", placeholder: f.hint, disabled: i.locked.includes(f.key) }); return field(f.label + (f.optional ? " (optional)" : ""), x); });
      const { out, b } = next("Connect", async () => { const r = await api("api/setup/test-crm", { env: env() }); if (r.needsField) { create.hidden = false; throw new Error(r.message + " Choose “Create the field” to add it."); } await save({ env: env() }); return r.message; });
      const create = el("button", { type: "button", hidden: true, textContent: "Create the field", onclick: async () => { if (await work(create, out, async () => { const r = await api("api/setup/test-crm", { env: env(), create: true }); await save({ env: env() }); return r.message; })) go(step + 1); } });
      body.replaceChildren(el("p", { className: "soft", textContent: c.once }), ...fields, el("div", { className: "next" }, b, create, back(), out));
    };
    draw(); return ["Where should leads go?", "Lead Router finds the person by email and sets their team. New people are added.", cards, body];
  }

  function screenLeads() {
    const box = el("div"); add = createAdd({ root: box, info, added: async (out, text) => { await save({ done: true }).catch(() => {}); finish(text); } });
    return ["Now add your leads.", info().ai.provider === "assistant" ? "They wait here until your assistant checks them." : "Paste them in and watch each one find its team.", box, el("div", { className: "next" }, el("button", { type: "button", className: "plain", textContent: "Skip for now", onclick: async () => { await save({ done: true }).catch(() => {}); finish(""); } }), back())];
  }

  async function save(patch) { saved(await api("api/setup", patch)); }
  function go(n) {
    step = Math.max(0, Math.min(3, n)); add = null; const [title, lede, ...rest] = [screenAi, screenTeams, screenCrm, screenLeads][step]();
    const done = info().ready, h = el("h1", { textContent: title, tabIndex: -1 });
    root.replaceChildren(el("ol", { className: "steps" }, ...STEPS.map((s, i) => el("li", {}, el("button", { type: "button", textContent: s, disabled: i > step && !done, attrs: i === step ? { "aria-current": "step" } : {}, className: i < step ? "past" : "", onclick: () => go(i) })))), h, el("p", { className: "lede", textContent: lede }), ...rest.filter(Boolean));
    h.focus({ preventScroll: true }); scrollTo(0, 0);
  }
  return { go, add: () => add };
};
