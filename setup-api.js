// What the setup screens can read, test and save. Saved keys never go back to the browser.
import { PROVIDERS, aiSettings, listModels, testAi } from "./ai.js";
import { SECRET } from "./config.js";
import { CRM_FORMS, MCP_EXAMPLE, createCrm } from "./crm.js";
import { loadSettings } from "./settings.js";

export function setupRoutes({ settings, config, router }) {
  const posts = {
    // Lists models with a key that may not be saved yet.
    "POST /api/setup/models": async d => { const ai = aiSettings(config.merged(config.change(d))); return { models: await listModels(ai) }; },
    "POST /api/setup/test-ai": async d => ({ message: await testAi(aiSettings(config.merged(config.change(d)))) }),
    "POST /api/setup/test-crm": async d => {
      const next = config.change(d), env = config.merged(next), kind = env.CRM;
      if (!kind) throw new Error("Choose a CRM first.");
      if (kind === "webhook") { loadSettings(env, next.teams); return { message: "The address looks right. The first routed lead will be the real test." }; }
      const crm = createCrm(kind, env), note = d.create && crm.setup ? (await crm.setup()) + " " : "";
      try { return { message: `${note}${crm.name} is connected, and ${await crm.check((next.teams || settings.teams).teams)}.` }; }
      catch (e) { if (kind === "hubspot" && e.status === 404) return { message: "HubSpot is connected. It still needs the “Lead team” field.", needsField: true }; throw e; }
    },
    "POST /api/setup": async d => {
      const next = config.change(d), fresh = loadSettings(config.merged(next), next.teams); // throws before anything is saved
      config.write(next); Object.assign(settings, fresh); router.settingsChanged();
      return get();
    }
  };
  function get() {
    const env = config.env(), values = {}, set = [];
    for (const c of Object.values(CRM_FORMS)) for (const f of c.fields) if (env[f.key]) SECRET.test(f.key) ? set.push(f.key) : values[f.key] = env[f.key];
    for (const k of ["AI_API_KEY", "ANTHROPIC_API_KEY"]) if (env[k]) set.push(k);
    return {
      done: config.done(), ready: !!settings.ai.provider, locked: config.locked(), set, values,
      ai: { provider: settings.ai.provider, model: settings.ai.model, base: env.AI_BASE_URL || "" },
      providers: Object.fromEntries(Object.entries(PROVIDERS).map(([k, p]) => [k, { name: p.name, key: p.key || "", base: p.base || "" }])),
      crm: env.CRM || (env.CRM_WEBHOOK_URL ? "webhook" : ""), crms: CRM_FORMS, mcpExample: MCP_EXAMPLE, teams: settings.teams, dailyLimit: settings.dailyLimit,
      tokens: { intake: settings.intakeToken, agent: settings.agentToken }
    };
  }
  return { get, has: at => at === "GET /api/setup" || Object.hasOwn(posts, at), post: (at, d) => posts[at](d) };
}
