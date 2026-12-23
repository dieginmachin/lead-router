import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { toNodeHandler } from "@modelcontextprotocol/node";
import * as z from "zod/v4";
import { createCrm, fill } from "../crm.js";
import { findPerson } from "../intake.js";

const open = []; after(() => open.forEach(s => { s.closeAllConnections(); s.close(); }));
const listen = async h => { const s = createServer(h); await new Promise(r => s.listen(0, "127.0.0.1", r)); open.push(s); return `http://127.0.0.1:${s.address().port}`; };
// A stand-in CRM: records each request and answers with whatever `reply` returns ([status, body]).
async function fake(reply) {
  const log = [];
  const url = await listen(async (req, res) => {
    let s = ""; for await (const c of req) s += c;
    const u = new URL(req.url, "http://x"), form = /urlencoded/.test(req.headers["content-type"]);
    const r = { at: `${req.method} ${decodeURIComponent(u.pathname)}`, q: Object.fromEntries(u.searchParams), body: form ? Object.fromEntries(new URLSearchParams(s)) : s ? JSON.parse(s) : null, headers: req.headers };
    log.push(r); const [status, body] = reply(r, log); res.writeHead(status, { "content-type": "application/json" }); res.end(body === undefined ? "" : JSON.stringify(body));
  });
  return { url, log, seen: at => log.filter(r => r.at.startsWith(at)) };
}
const lead = (o = {}) => ({ team: { id: "mfg", name: "Manufacturing", crm: "Manufacturing" }, person: { email: "jo.o'neil@acme.com", first: "Jo", last: "O'Neil", phone: "" }, company: { domain: "acme.com", name: "Acme <b>", sells: "Parts", naics: "332710", naics_title: "Machine Shops", reason: "Makes parts." }, form: {}, ...o });

test("reads the person from common form shapes", () => {
  assert.deepEqual(findPerson({ name: "Ann Lee", email: "Ann@Acme.com", phone: "123" }), { email: "ann@acme.com", first: "Ann", last: "Lee", phone: "123" });
  assert.deepEqual(findPerson({ fields: [{ name: "firstname", value: "Ann" }, { name: "lastname", value: "Lee" }, { name: "email", value: "a@b.co" }] }), { email: "a@b.co", first: "Ann", last: "Lee", phone: "" });
  assert.equal(findPerson({ website: "acme.com" }).email, "");
});

test("HubSpot updates by email, then creates when missing", async () => {
  let exists = true; const f = await fake(r => r.at.startsWith("PATCH") ? exists ? [200, {}] : [404, { message: "not found" }] : [201, { id: "1" }]);
  const crm = createCrm("hubspot", { HUBSPOT_TOKEN: "k", HUBSPOT_URL: f.url });
  await crm.send(lead()); assert.equal(f.log.length, 1); assert.deepEqual(f.log[0].body, { properties: { lead_team: "Manufacturing" } });
  assert.equal(f.log[0].at, "PATCH /crm/v3/objects/contacts/jo.o'neil@acme.com"); assert.equal(f.log[0].q.idProperty, "email"); assert.equal(f.log[0].headers.authorization, "Bearer k");
  exists = false; await crm.send(lead()); assert.equal(f.log.at(-1).body.properties.lastname, "O'Neil"); assert.ok(!("phone" in f.log.at(-1).body.properties));
});

test("HubSpot setup creates the property once and the lead reads back", async () => {
  let prop = false, team = null;
  const f = await fake(r => {
    if (r.at.includes("/properties/")) { if (r.at.startsWith("POST")) { prop = true; return [201, {}]; } return prop ? [200, {}] : [404, { message: "no" }]; }
    if (r.at.startsWith("GET")) return [200, { properties: { lead_team: team } }];
    if (r.at.startsWith("PATCH") && team === null) return [404, {}];
    team = r.body.properties.lead_team; return [200, {}];
  });
  const crm = createCrm("hubspot", { HUBSPOT_TOKEN: "k", HUBSPOT_URL: f.url });
  assert.match(await crm.setup(), /Created/); assert.match(await crm.setup(), /already/); assert.equal(f.seen("POST /crm/v3/properties/contacts").length, 1);
  await crm.send(lead()); assert.equal(await crm.read("jo@acme.com"), "Manufacturing");
});

test("HubSpot names a website-only lead after the company and finds it again", async () => {
  let made = null;
  const f = await fake(r => {
    if (r.at.endsWith("/search")) return [200, { results: made ? [{ id: "77" }] : [] }];
    made = { ...made, ...r.body.properties }; return [200, {}];
  });
  const crm = createCrm("hubspot", { HUBSPOT_TOKEN: "k", HUBSPOT_URL: f.url }), m = lead(); m.person = { email: "", first: "", last: "", phone: "" };
  await crm.send(m); assert.equal(made.lastname, m.company.name); assert.ok(!("email" in made));
  await crm.send(m); assert.equal(f.seen("POST /crm/v3/objects/contacts").filter(x => !x.at.includes("search")).length, 1); assert.equal(f.seen("PATCH /crm/v3/objects/contacts/77").length, 1);
});

test("Salesforce signs in once, escapes the search, and renews an expired session", async () => {
  let tokens = 0, found = false, expire = false;
  const f = await fake(r => {
    if (r.at.endsWith("/token")) return [200, { access_token: "t" + ++tokens }];
    if (expire && r.headers.authorization === "Bearer t1") return [401, [{ errorCode: "INVALID_SESSION_ID", message: "expired" }]];
    if (r.at.includes("/query")) return [200, { records: found ? [{ Id: "00Q1" }] : [] }];
    return r.at.startsWith("PATCH") ? [204] : [201, { id: "00Q1" }];
  });
  const crm = createCrm("salesforce", { SALESFORCE_URL: f.url, SALESFORCE_CLIENT_ID: "i", SALESFORCE_CLIENT_SECRET: "s" });
  await crm.send(lead()); assert.match(f.seen("GET")[0].q.q, /Email = 'jo\.o\\'neil@acme\.com'/); assert.equal(f.seen("POST /services/data/v62.0/sobjects/Lead")[0].body.Lead_Team__c, "Manufacturing");
  found = true; expire = true; await crm.send(lead()); assert.equal(tokens, 2); assert.deepEqual(f.seen("PATCH")[0].body, { Lead_Team__c: "Manufacturing" });
});

test("Zoho updates, upserts, and notices errors sent with a success status", async () => {
  let found = null, bad = false, denied = false;
  const f = await fake(r => r.at.endsWith("/token") ? denied ? [200, { error: "invalid_code" }] : [200, { access_token: "z", expires_in: 3600, api_domain: f.url }]
    : r.at.includes("/search") ? found ? [200, { data: [{ id: "9" }] }] : [204] : [bad ? 207 : 200, { data: [bad ? { status: "error", code: "INVALID_DATA", message: "invalid data", details: { api_name: "Lead_Team" } } : { status: "success" }] }]);
  const env = { ZOHO_CLIENT_ID: "i", ZOHO_CLIENT_SECRET: "s", ZOHO_REFRESH_TOKEN: "r", ZOHO_ACCOUNTS_URL: f.url }, crm = createCrm("zoho", env);
  await crm.send(lead()); assert.deepEqual(f.seen("POST /crm/v8/Leads/upsert")[0].body.duplicate_check_fields, ["Email"]);
  found = true; await crm.send(lead()); assert.deepEqual(f.seen("PUT /crm/v8/Leads/9")[0].body, { data: [{ Lead_Team: "Manufacturing" }] }); assert.equal(f.seen("POST /oauth").length, 1);
  bad = true; await assert.rejects(crm.send(lead()), e => e.fatal && /Lead_Team/.test(e.message));
  denied = true; await assert.rejects(createCrm("zoho", env).send(lead()), /refused the sign-in/);
});

test("Odoo assigns the sales team, on new and older versions", async () => {
  let found = false, teams = [{ id: 7 }];
  const model = (m, method) => m === "crm.team" ? teams : method === "search_read" ? found ? [{ id: 3 }] : [] : method === "create" ? [4] : true;
  const f = await fake(r => { const [, , , m, method] = r.at.split("/"); return r.body.jsonrpc ? [200, { result: r.body.params.method === "authenticate" ? 2 : model(r.body.params.args[3], r.body.params.args[4]) }] : [200, model(m, method)]; });
  const env = { ODOO_URL: f.url, ODOO_DB: "db", ODOO_API_KEY: "k" }, crm = createCrm("odoo", env);
  await crm.send(lead()); const made = f.seen("POST /json/2/crm.lead/create")[0]; assert.equal(made.body.vals_list[0].team_id, 7); assert.doesNotMatch(made.body.vals_list[0].description, /<b>/); assert.equal(made.headers["x-odoo-database"], "db");
  found = true; await crm.send(lead()); assert.deepEqual(f.seen("POST /json/2/crm.lead/write")[0].body, { ids: [3], vals: { team_id: 7 } });
  await createCrm("odoo", { ...env, ODOO_USER: "me" }).send(lead()); assert.deepEqual(f.log.at(-1).body.params.args.slice(1), [2, "k", "crm.lead", "write", [[3], { team_id: 7 }], {}]);
  teams = []; await assert.rejects(crm.send(lead()), e => e.fatal && /no sales team called "Manufacturing"/.test(e.message));
});

test("Twenty and EspoCRM update or create", async () => {
  let found = false; const f = await fake(r => r.at === "GET /rest/people" ? [200, { data: { people: found ? [{ id: "p" }] : [] } }] : r.at === "GET /api/v1/Lead" ? [200, { list: found ? [{ id: "e" }] : [] }] : [200, {}]);
  const t = createCrm("twenty", { TWENTY_URL: f.url, TWENTY_API_KEY: "k" }), e = createCrm("espocrm", { ESPOCRM_URL: f.url, ESPOCRM_API_KEY: "k" });
  await t.send(lead()); await e.send(lead()); assert.equal(f.seen("POST /rest/people")[0].body.emails.primaryEmail, "jo.o'neil@acme.com"); assert.equal(f.seen("POST /api/v1/Lead")[0].headers["x-skip-duplicate-check"], "true");
  found = true; await t.send(lead()); await e.send(lead()); assert.equal(f.seen("PATCH /rest/people/p").length, 1); assert.equal(f.seen("PUT /api/v1/Lead/e").length, 1);
});

test("MCP calls the chosen tool on a real MCP server", async () => {
  const got = [];
  const handler = toNodeHandler(createMcpHandler(() => {
    const s = new McpServer({ name: "crm", version: "1.0.0" });
    s.registerTool("create_lead", { description: "Add a lead", inputSchema: z.object({ email: z.string(), team: z.string(), phone: z.string().optional(), size: z.number().optional() }) }, async a => { got.push(a); return a.team === "Bad" ? { isError: true, content: [{ type: "text", text: "no such team" }] } : { content: [{ type: "text", text: "ok" }] }; });
    return s;
  }));
  const url = await listen((req, res) => { if (req.headers.authorization !== "Bearer good") { res.writeHead(401); return res.end(); } void handler(req, res); }) + "/mcp";
  const plan = { tool: "create_lead", arguments: { email: "{{person.email}}", team: "{{team.crm}}", phone: "{{person.phone}}" } };
  const crm = createCrm("mcp", { MCP_URL: url, MCP_TOKEN: "good", MCP_PLAN: plan });
  assert.match(await crm.check(), /exists/); await crm.send(lead()); assert.deepEqual(got, [{ email: "jo.o'neil@acme.com", team: "Manufacturing" }]);
  await assert.rejects(crm.send(lead({ team: { crm: "Bad" } })), e => e.fatal && /no such team/.test(e.message));
  await assert.rejects(createCrm("mcp", { MCP_URL: url, MCP_TOKEN: "old", MCP_PLAN: plan }).send(lead()), /refused the sign-in/);
  await assert.rejects(createCrm("mcp", { MCP_URL: url, MCP_TOKEN: "good", MCP_PLAN: { tool: "nope", arguments: {} } }).check(), /no tool called nope/);
});

test("knows which failures are worth retrying", async () => {
  for (const [status, fatal] of [[400, true], [401, false], [429, false], [500, false], [302, true]]) {
    const f = await fake(() => [status, { message: "x" }]);
    await assert.rejects(createCrm("hubspot", { HUBSPOT_TOKEN: "k", HUBSPOT_URL: f.url }).send(lead()), e => e.fatal === fatal && !e.message.includes("Bearer"), String(status));
  }
  await assert.rejects(createCrm("hubspot", { HUBSPOT_TOKEN: "k", HUBSPOT_URL: "http://127.0.0.1:1" }).send(lead()), e => !e.fatal);
  assert.throws(() => createCrm("nope", {}), /must be one of/); assert.throws(() => createCrm("odoo", { ODOO_URL: "http://x.example" }), /https/);
  assert.deepEqual(fill({ a: "{{person.first}} x", b: "{{person.constructor}}", c: 5 }, lead()), { a: "Jo x", c: 5 });
});
