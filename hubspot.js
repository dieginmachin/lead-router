// npm run hubspot : creates the "Lead team" contact property if it's missing, sends one made-up lead, and reads it back.
import { openConfig } from "./config.js";
import { loadSettings } from "./settings.js";
import { createCrm } from "./crm.js";
const EMAIL = "lead-router-test@example.com";
const config = openConfig();
try {
  const { teams } = loadSettings(config.env(), config.teams()), crm = createCrm("hubspot", config.env()), team = teams.teams[0];
  console.log(await crm.setup());
  await crm.send({ team: { id: team.id, name: team.name, crm: team.crm || team.name }, person: { email: EMAIL, first: "Lead router", last: "Test", phone: "" }, company: { domain: "example.com", name: "Example" }, form: {} });
  const saved = await crm.read(EMAIL);
  if (saved !== (team.crm || team.name)) throw new Error(`The test contact's team came back as "${saved || "empty"}" instead of "${team.crm || team.name}".`);
  console.log(`It works: HubSpot has the test contact ${EMAIL} with the team "${saved}". Delete that contact in HubSpot when you're done.`);
} catch (e) { console.error(e.message + (e.status === 401 ? " Check HUBSPOT_TOKEN in .env." : e.status === 403 ? " Check the service key's scopes." : "")); process.exitCode = 1; }
