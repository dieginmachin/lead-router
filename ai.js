// Every AI that can look companies up. Claude searches the web itself. The others get the company's own pages from us.
import Anthropic from "@anthropic-ai/sdk";
import { LookupError, createClassifier } from "./classify.js";
import { readCompany } from "./web.js";
import "./logic.js";
const R = globalThis.Router;

export const AI_KEYS = ["AI_PROVIDER", "AI_API_KEY", "AI_BASE_URL", "ANTHROPIC_API_KEY", "MODEL"];
export const PROVIDERS = {
  claude: { name: "Claude", key: "ANTHROPIC_API_KEY" },
  openai: { name: "OpenAI", base: "https://api.openai.com/v1", key: "AI_API_KEY" },
  gemini: { name: "Gemini", base: "https://generativelanguage.googleapis.com/v1beta/openai", key: "AI_API_KEY" },
  openrouter: { name: "OpenRouter", base: "https://openrouter.ai/api/v1", key: "AI_API_KEY" },
  ollama: { name: "Ollama", base: "http://localhost:11434/v1" },
  custom: { name: "Your AI server", key: "AI_API_KEY" },
  assistant: { name: "Your AI assistant" }
};

export function aiSettings(env) {
  const provider = env.AI_PROVIDER || (env.ANTHROPIC_API_KEY ? "claude" : "");
  if (!provider) return { provider: "", name: "", model: "" };
  const p = PROVIDERS[provider]; if (!p) throw new Error(`AI_PROVIDER must be one of: ${Object.keys(PROVIDERS).join(", ")}.`);
  const base = (provider === "claude" || provider === "assistant" ? "" : env.AI_BASE_URL || p.base || "").replace(/\/+$/, "");
  if (base && !/^https?:\/\//.test(base)) throw new Error("The AI address must start with http:// or https://");
  if (provider === "custom" && !base) throw new Error("Add your AI server's address.");
  return { provider, name: p.name, base, key: p.key ? env[p.key] || "" : "", model: env.MODEL || (provider === "claude" ? "claude-opus-5-6" : "") };
}

async function call(ai, path, body) {
  let res, text;
  try {
    res = await fetch(ai.base + path, { method: body ? "POST" : "GET", redirect: "error", signal: AbortSignal.timeout(body ? 240_000 : 20_000), headers: { ...(body && { "content-type": "application/json" }), ...(ai.key && { authorization: `Bearer ${ai.key}` }) }, body: body && JSON.stringify(body) });
    text = await res.text();
  } catch (e) { throw new LookupError("retry", e.name === "TimeoutError" ? `${ai.name} took too long.` : `Couldn't connect to ${ai.name}${ai.provider === "ollama" ? ". Is Ollama running?" : "."}`); }
  let data = null; try { data = JSON.parse(text); } catch {}
  if (res.ok && data) return data;
  const err = (Array.isArray(data) ? data[0] : data)?.error, why = String(err?.message || (typeof err === "string" ? err : "") || "").slice(0, 200);
  if (res.status === 429 && /quota|billing|credit/i.test(why + err?.code)) throw new LookupError("setup", `${ai.name} is out of credit: ${why}`);
  throw new LookupError([400, 401, 402, 403, 404].includes(res.status) ? "setup" : "retry", `${ai.name} answered ${res.status}${why ? `: ${why}` : "."}`);
}
const answer = d => String(d.choices?.[0]?.message?.content ?? "").replace(/<think>[\s\S]*?<\/think>/g, "");

export function createLookup(settings, { client, read = readCompany } = {}) {
  const { ai } = settings;
  if (ai.provider === "claude") return createClassifier(settings, client || new Anthropic({ ...(ai.key && { apiKey: ai.key }), timeout: 240_000, maxRetries: 2 }));
  if (!ai.provider || ai.provider === "assistant") return async () => { throw new LookupError("setup", "Connect your AI to start checking leads."); };
  if (!ai.model) return async () => { throw new LookupError("setup", "Choose a model in Setup."); };
  return async domain => {
    const pages = await read(domain);
    if (!pages.length) throw new LookupError("final", "This company's website couldn't be read.");
    const d = await call(ai, "/chat/completions", { model: ai.model, messages: [{ role: "user", content: R.prompt(domain, settings.teams, pages) }] });
    const text = answer(d); let result;
    try { result = R.clean(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)), settings.teams); } catch { throw new LookupError("retry", `${ai.name}'s answer couldn't be read.`); }
    return { result: { ...result, sources: pages.map(p => p.url).filter(u => u.startsWith("https://")) }, web: true, cost: typeof d.usage?.cost === "number" ? d.usage.cost : null };
  };
}

export async function listModels(ai) {
  if (ai.provider === "claude") { try { const out = []; for await (const m of anthropic(ai).models.list()) out.push(m.id); return out; } catch (e) { throw friendly(e); } }
  return ((await call(ai, "/models")).data || []).map(m => String(m.id).replace(/^models\//, "")).filter(id => !/embed|tts|whisper|audio|image|dall-e|moderation|realtime|transcribe|sora|veo|imagen/i.test(id)).sort();
}
const anthropic = ai => new Anthropic({ ...(ai.key && { apiKey: ai.key }), timeout: 20_000, maxRetries: 1 });
const friendly = e => new LookupError("setup", e.status === 401 ? "Claude didn't accept that key." : e.status === 404 ? "That key can't use this model." : e.status ? `Claude answered ${e.status}.` : /api.?key|auth/i.test(e.message) ? "Add your Claude API key." : "Couldn't connect to Claude.");
export async function testAi(ai) {
  if (ai.provider === "assistant") return "Your assistant will do the lookups.";
  if (!ai.provider) throw new Error("Choose an AI first.");
  if (!ai.model) throw new Error("Choose a model first.");
  if (ai.provider === "claude") { try { await anthropic(ai).models.retrieve(ai.model); } catch (e) { throw friendly(e); } return `Claude is connected with ${ai.model}.`; }
  if (!answer(await call(ai, "/chat/completions", { model: ai.model, messages: [{ role: "user", content: "Reply with the word ready." }] })).trim()) throw new Error("The model answered with nothing. Try another model.");
  return `${ai.name} is connected with ${ai.model}.`;
}
