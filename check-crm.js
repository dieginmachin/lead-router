// npm run check-crm : tests the CRM sign-in and field without changing anything. With CRM=mcp it also lists the server's tools.
import { openConfig } from "./config.js";
import { loadSettings } from "./settings.js";
const config = openConfig();
try {
  const { crm, teams } = loadSettings(config.env(), config.teams());
  if (!crm) { console.log("CRM isn't set, or it's a webhook, which can only be tested by sending."); process.exit(0); }
  if (crm.list) for (const t of await crm.list()) console.log(`${t.name}: ${(t.description || "").split("\n")[0].slice(0, 120)}\n  needs: ${(t.inputSchema?.required || []).join(", ") || "nothing"}; takes: ${Object.keys(t.inputSchema?.properties || {}).join(", ") || "nothing"}`);
  console.log(`${crm.name} is connected, and ${await crm.check(teams.teams)}.`);
} catch (e) { console.error(e.message); process.exit(1); }
