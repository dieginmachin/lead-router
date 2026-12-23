// npm run try -- acme.com example.org : looks companies up and prints the decision. Sends nothing.
import { createLookup } from "./ai.js";
import { openConfig } from "./config.js";
import { loadSettings } from "./settings.js";
const R = globalThis.Router;
const filler = "not-used-by-this-command", config = openConfig();
const settings = loadSettings({ ...config.env(), INTAKE_TOKEN: filler, ADMIN_PASSWORD: filler, CRM: "", CRM_WEBHOOK_URL: "" }, config.teams());
if (!settings.ai.provider || settings.ai.provider === "assistant") { console.log("Connect an AI in Setup first, or set AI_PROVIDER in .env."); process.exit(1); }
const classify = createLookup(settings);
const names = process.argv.slice(2);
if (!names.length) { console.log("Usage: npm run try -- acme.com example.org"); process.exit(1); }
let total = 0;
for (const input of names) {
  const domain = R.domain(input);
  if (!domain) { console.log(`${input}: not a website`); continue; }
  try {
    const out = await classify(domain), d = R.decide({ domain, ...out }, settings.teams);
    total += out.cost || 0;
    console.log(`${domain}: ${d.team ? settings.teams.teams.find(t => t.id === d.team).name : "NEEDS REVIEW. " + d.why}\n  ${out.result.company} | ${out.result.sells} | NAICS ${out.result.naics || "none"} | ${out.result.confidence} | $${(out.cost || 0).toFixed(3)}`);
  } catch (e) { console.log(`${domain}: ${e.message}`); if (e.kind === "setup") process.exit(1); }
}
console.log(`Total: about $${total.toFixed(3)}`);
