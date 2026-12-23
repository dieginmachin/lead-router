// Pasting and importing, any AI, assistants over MCP, and the setup screens' API.
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deflateRawSync } from "node:zlib";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import "../import.js";
import { createAgent } from "../agent.js";
import { createLookup } from "../ai.js";
import { createApp } from "../app.js";
import { openConfig } from "../config.js";
import { createRouter } from "../router.js";
import { loadSettings } from "../settings.js";
import { openStore } from "../store.js";
import { isPrivate, pageText, readCompany, readSheet, readUrl } from "../web.js";

const dir = mkdtempSync(join(tmpdir(), "lead-router-")), cleanup = [];
after(async () => { for (const f of cleanup.reverse()) await f(); rmSync(dir, { recursive: true, force: true }); });
const until = async (f, ms = 5000) => { const end = Date.now() + ms; for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) throw new Error("timed out: " + f); await new Promise(r => setTimeout(r, 15)); } };
const evidence = naics => naics ? { industries: [{ naics, title: "Machine Shops" }], signals: [["sells", "strong"], ["self", "strong"], ["sites", "some"], ["jobs", "some"]].map(([kind, strength]) => ({ kind, strength, naics, fact: "Runs its own shop", source: "https://acme.com" })) } : { industries: [], signals: [] };
const good = ({ naics = "332710", ...o } = {}) => ({ found: true, company: "Acme", sells: "Widgets", ...evidence(naics), team: "mfg", confidence: "high", reason: "Makes parts.", sources: ["https://acme.com"], ...o });
const pages = async d => d === "dead.com" ? [] : [{ url: `https://${d}/`, text: `${d} makes widgets in its own plant.` }];

async function fakeAi(reply) {
  const seen = [], s = createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; seen.push({ url: req.url, auth: req.headers.authorization, body: b && JSON.parse(b) }); const [status, out] = req.url.endsWith("/models") ? [200, { data: [{ id: "models/big" }, { id: "text-embedding-1" }] }] : reply(seen.at(-1)); res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(out)); });
  await new Promise(r => s.listen(0, "127.0.0.1", r)); cleanup.push(() => new Promise(r => { s.closeAllConnections(); s.close(r); })); return { url: `http://127.0.0.1:${s.address().port}/v1`, seen };
}
const says = t => () => [200, { choices: [{ message: { content: typeof t === "string" ? t : JSON.stringify(t) } }], usage: {} }];

async function start(env = {}) {
  const at = join(dir, Math.random().toString(36).slice(2)), config = openConfig({ CONFIG_FILE: at + "/config.json", DB_FILE: at + ".db", ...env });
  const settings = { ...loadSettings(config.env(), config.teams()), tick: 20, baseDelay: 20 }, store = openStore(settings.db);
  const router = createRouter({ settings, store, classify: d => createLookup(settings, { read: pages })(d), log() {} });
  const app = createApp({ settings, store, router, config, agent: createAgent({ settings, store, router }), log() {} });
  await new Promise(r => app.listen(0, "127.0.0.1", r)); router.start();
  cleanup.push(async () => { app.closeAllConnections(); app.close(); await router.stop(); store.close(); });
  const url = `http://127.0.0.1:${app.address().port}`, cookie = (await fetch(url + app.startPath, { redirect: "manual" })).headers.get("set-cookie").split(";")[0];
  const api = async (path, body) => { const r = await fetch(url + path, { ...(body && { method: "POST", body: JSON.stringify(body) }), headers: { cookie, origin: url } }); return { status: r.status, data: await r.json() }; };
  return { url, api, config, settings, store, at };
}

test("reads leads from whatever is pasted", () => {
  const n = t => Import.read(t), sites = t => n(t).leads.map(l => l.website || l.email);
  assert.deepEqual(sites("acme.com\nhttps://www.foo.io/about?x=1\njo@bar.org"), ["acme.com", "https://www.foo.io/about?x=1", "jo@bar.org"]);
  assert.deepEqual(sites("a.com, b.com; c.com"), ["a.com", "b.com", "c.com"]);
  assert.deepEqual(n("Company\tWebsite\nAcme\tacme.com\nNo site\t").skipped, [{ Company: "No site" }]);
  assert.deepEqual(n('Name,Email,Notes\n"Lee, Jo",jo@acme.com,"said ""hi""\nthere"').leads, [{ Name: "Lee, Jo", Email: "jo@acme.com", Notes: 'said "hi"\nthere' }]);
  assert.deepEqual(n("Jo Lee <jo@acme.com>,\nAnn <ann@foo.io>").leads[0], { name: "Jo Lee", email: "jo@acme.com" });
  assert.deepEqual(sites("Hi, talk to jo@acme.com or see https://foo.io. Report.pdf attached"), ["jo@acme.com", "https://foo.io"]);
  assert.equal(n('{"contacts":[{"url":"acme.com"},{"url":"foo.io"}]}').leads.length, 2);
  assert.equal(n("BEGIN:VCARD\nFN:Jo\nEMAIL;TYPE=work:jo@acme.com\nEND:VCARD").leads[0].email, "jo@acme.com");
  assert.equal(n("Name,LinkedIn\nJo,https://www.linkedin.com/in/jo").leads.length, 0);
  assert.deepEqual(n("just some words").leads, []); assert.deepEqual(n("").leads, []);
});

test("reads an Excel file", async () => {
  const files = { "xl/sharedStrings.xml": "<sst><si><t>Website</t></si><si><t>Team &amp; notes</t></si><si><r><t>acme</t></r><r><t>.com</t></r></si></sst>", "xl/worksheets/sheet1.xml": '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="2"><c r="A2" t="s"><v>2</v></c><c r="C2" t="inlineStr"><is><t>hot</t></is></c></row></sheetData></worksheet>' };
  const parts = [], dirs = []; let at = 0;
  for (const [name, text] of Object.entries(files)) {
    const raw = Buffer.from(text), z = deflateRawSync(raw), h = Buffer.alloc(30), d = Buffer.alloc(46); h.writeUInt32LE(0x04034b50); h.writeUInt16LE(name.length, 26);
    d.writeUInt32LE(0x02014b50); d.writeUInt16LE(8, 10); d.writeUInt32LE(z.length, 20); d.writeUInt32LE(raw.length, 24); d.writeUInt16LE(name.length, 28); d.writeUInt32LE(at, 42);
    parts.push(h, Buffer.from(name), z); dirs.push(d, Buffer.from(name)); at += 30 + name.length + z.length;
  }
  const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50); end.writeUInt16LE(2, 10); end.writeUInt32LE(at, 16);
  const text = await Import.file(new File([Buffer.concat([...parts, ...dirs, end])], "leads.xlsx"));
  assert.deepEqual(Import.read(text).leads, [{ Website: "acme.com", "Team & notes": "hot" }]);
  await assert.rejects(Import.file(new File(["x"], "a.pdf")), /CSV/);
});

test("won't read private addresses, and reads pages as plain text", async () => {
  for (const ip of ["127.0.0.1", "10.1.2.3", "169.254.169.254", "192.168.1.1", "::1", "fd00::1", "::ffff:127.0.0.1"]) assert.ok(isPrivate(ip), ip);
  for (const ip of ["93.184.216.34", "2606:2800:220:1::1"]) assert.ok(!isPrivate(ip), ip);
  for (const u of ["http://localhost/", "http://127.0.0.1/", "http://[::1]/", "file:///etc/passwd", "http://example.com:8080/"]) await assert.rejects(readUrl(u), u);
  assert.equal(pageText('<head><title>Acme &amp; Co</title><style>x{}</style></head><body><script>bad()</script><p>We make <b>widgets</b></p></body>'), "Acme & Co\nWe make widgets");
  const web = { "https://acme.com/": '<title>Acme</title><p>' + "We make widgets. ".repeat(9) + '</p><a href="/about-us">About</a>', "https://acme.com/about-us": "<p>" + "Our own plant. ".repeat(9) + "</p>" };
  assert.equal((await readCompany("acme.com", async u => { if (!web[u]) throw 0; return { url: u, text: web[u] }; })).length, 2);
  await assert.rejects(readSheet("https://evil.example/spreadsheets/d/aaaaaaaaaaaaaaaaaaaaaaa"), /full Google Sheets link/);
  await assert.rejects(readSheet("https://docs.google.com/spreadsheets/d/aaaaaaaaaaaaaaaaaaaaaaa/edit", async () => ({ type: "text/html", text: "" })), /Anyone with the link/);
});

test("setup connects any AI, then pasted leads are routed", async () => {
  const ai = await fakeAi(c => c.body.messages[0].content.includes("word ready") ? says("ready")() : says("<think>hm {</think>Sure: " + JSON.stringify(good()))());
  const s = await start(); let r = await s.api("/api/setup"); assert.equal(r.data.ready, false);
  await s.api("/api/add", { leads: [{ website: "acme.com" }, { email: "me@gmail.com" }] });
  assert.match((await s.api("/api/leads")).data.alerts[0], /No AI is connected/);
  const env = { AI_PROVIDER: "custom", AI_BASE_URL: ai.url, AI_API_KEY: "secret-key" };
  assert.deepEqual((await s.api("/api/setup/models", { env })).data.models, ["big"]);
  assert.match((await s.api("/api/setup/test-ai", { env: { ...env, MODEL: "big" } })).data.message, /connected/); assert.equal((await s.api("/api/setup")).data.ready, false, "testing saves nothing");
  r = await s.api("/api/setup", { env: { ...env, MODEL: "big" } }); assert.ok(r.data.ready); assert.ok(r.data.set.includes("AI_API_KEY")); assert.ok(!JSON.stringify(r.data).includes("secret-key"));
  const lead = await until(async () => (await s.api("/api/leads")).data.leads.find(l => l.team === "mfg")); assert.equal(lead.domain, "acme.com");
  const asked = ai.seen.at(-1); assert.equal(asked.auth, "Bearer secret-key"); assert.match(asked.body.messages[0].content, /makes widgets in its own plant/);
  assert.equal(statSync(s.config.file).mode & 0o777, 0o600);
  await s.api("/api/setup", { env: { AI_PROVIDER: "openai", MODEL: "x" } }); assert.ok(!readFileSync(s.config.file, "utf8").includes("secret-key"), "a key never follows you to another service");
  assert.equal((await s.api("/api/setup", { teams: { teams: [], rules: "" } })).status, 400); assert.equal((await s.api("/api/setup", { env: { ADMIN_PASSWORD: "x" } })).status, 400);
});

test("unreadable sites go to a person, a refused key pauses, and .env wins over setup", async () => {
  const ok = await fakeAi(says(good())), bad = await fakeAi(() => [401, { error: { message: "bad key" } }]);
  const s = await start({ AI_PROVIDER: "custom", AI_BASE_URL: ok.url, MODEL: "m" });
  await s.api("/api/add", { leads: [{ website: "dead.com" }] }); assert.match((await until(async () => (await s.api("/api/leads")).data.leads.find(l => l.why))).why, /couldn't be read/); assert.equal(ok.seen.length, 0);
  assert.match((await s.api("/api/setup", { env: { MODEL: "other" } })).data.error, /\.env/);
  const p = await start({ AI_PROVIDER: "custom", AI_BASE_URL: bad.url, MODEL: "m" }); await p.api("/api/add", { leads: [{ website: "acme.com" }] });
  await until(async () => /paused.*bad key/.test((await p.api("/api/leads")).data.alerts.join()));
});

test("over the daily limit, pasted leads wait and form leads go to a person", async () => {
  const ai = await fakeAi(says(good())), s = await start({ AI_PROVIDER: "custom", AI_BASE_URL: ai.url, MODEL: "m", DAILY_LOOKUP_LIMIT: "1" });
  await s.api("/api/add", { leads: [{ website: "one.com" }] }); await until(async () => (await s.api("/api/leads")).data.leads[0].team);
  const out = await s.api("/api/add", { leads: [{ website: "two.com" }, { website: "one.com" }] }); assert.deepEqual(out.data, { added: 1, already_added: 1, needs_review: 0 });
  const form = await fetch(s.url + "/leads?key=" + s.settings.intakeToken, { method: "POST", headers: { accept: "text/html", "content-type": "application/x-www-form-urlencoded" }, body: "website=three.com" }); assert.match(await form.text(), /Thank you/);
  const d = await until(async () => { const x = (await s.api("/api/leads")).data; return x.leads.find(l => l.domain === "three.com")?.why && x; });
  assert.ok(d.leads.find(l => l.domain === "two.com").idle); assert.match(d.alerts.join(), /after midnight UTC/); assert.equal(ai.seen.length, 1);
});

test("an assistant adds, checks and lists leads over MCP", async () => {
  const s = await start({ AI_PROVIDER: "assistant" });
  const open = async token => { const c = new Client({ name: "t", version: "1" }); await c.connect(new StreamableHTTPClientTransport(new URL(s.url + "/mcp"), { authProvider: { token: async () => token } })); return c; };
  await assert.rejects(open("wrong")); await assert.rejects(open(s.settings.intakeToken), "the form key can't read leads");
  assert.equal((await fetch(s.url + "/mcp", { method: "POST", headers: { origin: "https://evil.example", authorization: "Bearer " + s.settings.agentToken } })).status, 403);
  const c = await open(s.settings.agentToken), use = async (name, args = {}) => (await c.callTool({ name, arguments: args })).content[0].text;
  assert.match(await use("add_leads", { leads: [{ website: "acme.com" }, { email: "jo@weak.com" }] }), /"added": 2/);
  const todo = await use("next_to_check"); assert.match(todo, /Waiting: acme\.com, weak\.com/); assert.match(todo, /Teams:/);
  assert.match(await use("save_check", { domain: "acme.com", ...good() }), /Routed to Manufacturing/);
  assert.match(await use("save_check", { domain: "weak.com", ...good({ sources: [] }) }), /Held for a person/);
  assert.match(await use("save_check", { domain: "never.com", ...good() }), /No waiting lead/); assert.match(await use("next_to_check"), /Nothing is waiting/);
  assert.match(await use("list_leads", { show: "needs_review" }), /weak\.com/); await c.close();
});

test("only the startup link or password opens the page", async () => {
  const s = await start(); assert.equal((await fetch(s.url + "/")).status, 401); assert.equal((await fetch(s.url + "/start?code=wrong", { redirect: "manual" })).status, 403);
  assert.equal((await fetch(s.url + "/api/setup")).status, 401); assert.equal((await fetch(s.url + "/", { headers: { cookie: "lead_router=" + "0".repeat(64) } })).status, 401);
  assert.equal((await fetch(s.url + "/", { headers: { authorization: "Basic " + Buffer.from("x:" + s.settings.adminPassword).toString("base64") } })).status, 200);
});
