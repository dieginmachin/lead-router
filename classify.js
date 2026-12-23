import Anthropic from "@anthropic-ai/sdk";
import "./logic.js";
const R = globalThis.Router;

// USD per million tokens (input, output, cached input), for the cost shown on the review page. Web search is $10 per 1,000.
const PRICES = { "claude-opus-5-6": [4, 20, 0.2], "claude-sonnet-5-6": [2, 10, 0.1], "claude-haiku-5-5": [0.1, 0.5, 0.01] };

export class LookupError extends Error {
  // kind: "setup" (nothing works until a person fixes it), "retry" (may work later), "final" (this lead won't work)
  constructor(kind, message) { super(message); this.kind = kind; }
}

const schema = cfg => {
  const s = { type: "string" }, obj = properties => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false });
  const properties = {
    found: { type: "boolean" }, company: s, sells: s,
    industries: { type: "array", items: obj({ naics: s, title: s }) },
    signals: { type: "array", items: obj({ kind: { type: "string", enum: Object.keys(R.SIGNALS) }, fact: s, naics: s, strength: { type: "string", enum: ["strong", "some", "weak"] }, source: s }) },
    team: { type: "string", enum: [...cfg.teams.map(t => t.id), "unsure"] },
    confidence: { type: "string", enum: ["high", "medium", "low"] },
    reason: s, sources: { type: "array", items: s }
  };
  return obj(properties);
};

export function createClassifier(settings, client = new Anthropic({ timeout: 240_000, maxRetries: 2 })) {
  const cfg = settings.teams;
  return async function classify(domain) {
    const messages = [{ role: "user", content: R.prompt(domain, cfg) }];
    const usage = { input: 0, written: 0, cached: 0, output: 0, searches: 0 };
    let web = false, response;
    try {
      for (let turn = 0; turn < 5; turn++) {
        response = await client.beta.messages.create({
          model: settings.model,
          max_tokens: 16000,
          cache_control: { type: "ephemeral" }, // each web step rereads the ones before it, so reread them at the lower price
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
          output_config: { effort: settings.effort, format: { type: "json_schema", schema: schema(cfg) } },
          tools: [
            { type: "web_fetch_20260318", name: "web_fetch", max_uses: 3, max_content_tokens: 4000, allowed_callers: ["direct"] },
            { type: "web_search_20260318", name: "web_search", max_uses: 2, allowed_callers: ["direct"] }
          ],
          messages
        });
        const u = response.usage || {};
        usage.input += u.input_tokens || 0; usage.written += u.cache_creation_input_tokens || 0; usage.cached += u.cache_read_input_tokens || 0;
        usage.output += u.output_tokens || 0;
        usage.searches += u.server_tool_use?.web_search_requests || 0;
        web ||= response.content.some(b =>
          (b.type === "web_search_tool_result" && Array.isArray(b.content) && b.content.length > 0) ||
          (b.type === "web_fetch_tool_result" && b.content?.type === "web_fetch_result"));
        if (response.stop_reason !== "pause_turn") break;
        messages.push({ role: "assistant", content: response.content });
      }
    } catch (e) {
      if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError || e instanceof Anthropic.NotFoundError || e instanceof Anthropic.BadRequestError)
        throw new LookupError("setup", `Claude API refused the request (${e.status}): ${e.message}`);
      if (e instanceof Anthropic.APIError) throw new LookupError("retry", `Claude API problem (${e.status || "no connection"}).`);
      // The SDK throws a plain error when it finds no key or sign-in.
      throw new LookupError("setup", e.message);
    }
    if (response.stop_reason === "refusal") throw new LookupError("final", "Claude declined to look this company up.");
    if (response.stop_reason !== "end_turn") throw new LookupError("retry", `Claude's answer was incomplete (${response.stop_reason}).`);
    let result;
    // With web tools the answer is the last text block; earlier ones can be notes.
    try { result = R.clean(JSON.parse(response.content.filter(b => b.type === "text").at(-1).text), cfg); }
    catch { throw new LookupError("retry", "Claude's answer couldn't be read."); }
    if (process.env.SHOW_USAGE) console.error(usage);
    const p = PRICES[settings.model];
    const cost = p ? ((usage.input + usage.written * 1.25) * p[0] + usage.cached * p[2] + usage.output * p[1]) / 1e6 + usage.searches * 0.01 : null;
    return { result, web, cost };
  };
}
