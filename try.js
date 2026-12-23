// npm run try -- acme.com example.org : looks companies up and prints the decision. Sends nothing.
import { createLookup } from "./ai.js";
import { openConfig } from "./config.js";
import { loadSettings } from "./settings.js";
const R = globalThis.Router;
const filler = "not-used-by-this-command", config = openConfig();
const settings = loadSettings({ ...config.env(), INTAKE_TOKEN: filler, ADMIN_PASSWORD: filler, CRM: "", CRM_WEBHOOK_URL: "" }, config.teams());
if (!settings.ai.provider || settings.ai.provider === "assistant") { console.log("Connect an AI in Setup first, or set AI_PROVIDER in .env."); process.exit(1); }
const classify = createLookup(settings);
const json = process.argv.includes("--json"), names = process.argv.slice(2).filter(a => a !== "--json"); // --json prints the raw answers
if (!names.length) { console.log("Usage: npm run try -- acme.com example.org"); process.exit(1); }
let total = 0;
for (const input of names) {
  const domain = R.domain(input);
  if (!domain) { console.log(`${input}: not a website`); continue; }
  try {
    const out = await classify(domain), d = R.decide({ domain, ...out }, settings.teams);
    total += out.cost || 0;
    if (json) { console.log(JSON.stringify({ domain, team: d.team, why: d.why, cost: out.cost, ...out.result })); continue; }
    const k = R.rank(out.result, settings.teams);
    console.log(`${domain}: ${d.team ? settings.teams.teams.find(t => t.id === d.team).name : "NEEDS REVIEW. " + d.why}\n  ${out.result.company} | ${out.result.sells} | NAICS ${out.result.naics || "none"} | ${k.score} (${k.level}) | $${(out.cost || 0).toFixed(3)}`);
    for (const i of k.industries) console.log(`  ${String(i.score).padStart(3)}  ${i.title} (${i.naics})`);
    for (const g of k.signals) console.log(`       ${R.SIGNALS[g.kind].name}: ${g.fact} [${g.strength}, ${g.naics}]`);
  } catch (e) { console.log(`${domain}: ${e.message}`); if (e.kind === "setup") process.exit(1); }
}
if (!json) console.log(`Total: about $${total.toFixed(3)}`);
