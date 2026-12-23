import { test, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "node:http";
import { createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { findCompany } from "../intake.js";
import { loadSettings } from "../settings.js";
import { openStore } from "../store.js";
import { createClassifier } from "../classify.js";
import { createRouter } from "../router.js";
import { createApp } from "../app.js";

const dir = mkdtempSync(join(tmpdir(), "lead-router-")), cleanup = [];
after(async () => { for (const f of cleanup.reverse()) await f(); rmSync(dir, { recursive: true, force: true }); });
const TOKEN = "t".repeat(24), PASS = "p".repeat(24), BASIC = "Basic " + Buffer.from("me:" + PASS).toString("base64");
const until = async (f, ms = 5000) => { const end = Date.now() + ms; for (;;) { const v = await f(); if (v) return v; if (Date.now() > end) throw new Error("timed out: " + f); await new Promise(r => setTimeout(r, 15)); } };
const listen = async h => { const s = createServer(h); await new Promise(r => s.listen(0, "127.0.0.1", r)); cleanup.push(() => new Promise(r => { s.closeAllConnections(); s.close(r); })); return `http://127.0.0.1:${s.address().port}`; };
const read = async req => { let s = ""; for await (const c of req) s += c; return s; };

const evidence = naics => naics ? { industries: [{ naics, title: "Machine Shops" }], signals: [["sells", "strong"], ["self", "strong"], ["sites", "some"], ["jobs", "some"]].map(([kind, strength]) => ({ kind, strength, naics, fact: "Runs its own shop", source: "https://acme.com" })) } : { industries: [], signals: [] };
const answer = ({ naics = "332710", ...o } = {}) => ({ found: true, company: "Acme", sells: "Widgets", ...evidence(naics), team: "mfg", confidence: "high", reason: "Makes parts.", sources: ["https://acme.com"], ...o });
const FETCHED = { type: "web_fetch_tool_result", tool_use_id: "srv1", content: { type: "web_fetch_result", url: "https://acme.com", content: { type: "document", source: { type: "text", media_type: "text/plain", data: "x" } } } };
const message = (o, stop = "end_turn", extra = [FETCHED]) => ({ id: "msg", type: "message", role: "assistant", model: "claude-opus-5-6", stop_reason: stop, content: [{ type: "text", text: "Looking." }, ...extra, ...(o ? [{ type: "text", text: typeof o === "string" ? o : JSON.stringify(o) }] : [])], usage: { input_tokens: 10000, output_tokens: 1000, server_tool_use: { web_search_requests: 1 } } });

async function rig({ claude, crm = () => 200, env = {}, file = join(dir, Math.random() + ".db"), useCrm = true }) {
  const calls = [], sent = [];
  const ai = await listen(async (req, res) => { const b = JSON.parse(await read(req)); calls.push(b); const r = await claude(b, calls.length); const [status, body] = Array.isArray(r) ? r : [200, r]; res.writeHead(status, { "content-type": "application/json" }); res.end(JSON.stringify(body)); });
  const hook = await listen(async (req, res) => { const raw = await read(req); sent.push({ body: JSON.parse(raw), raw, headers: req.headers }); const c = crm(sent.length); res.writeHead(c, c === 302 ? { location: "/x" } : {}); res.end(); });
  const settings = { ...loadSettings({ INTAKE_TOKEN: TOKEN, ADMIN_PASSWORD: PASS, SIGNING_SECRET: "sign", AI_PROVIDER: "claude", ...(useCrm ? { CRM_WEBHOOK_URL: hook } : {}), ...env }), tick: 20, baseDelay: 20 };
  const store = openStore(file), log = () => {};
  const classify = createClassifier(settings, new Anthropic({ apiKey: "test", baseURL: ai, maxRetries: 0 }));
  const router = createRouter({ settings, store, classify, log });
  const app = createApp({ settings, store, router, log });
  await new Promise(r => app.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${app.address().port}`;
  let open = true;
  const stop = async () => { if (!open) return; open = false; app.closeAllConnections(); app.close(); await router.stop(); store.close(); };
  cleanup.push(stop); router.start();
  const post = (body, headers = {}) => fetch(url + "/leads", { method: "POST", headers: { authorization: "Bearer " + TOKEN, "content-type": "application/json", ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  const lead = async body => { const { id } = await (await post(body)).json(); return id; };
  const row = id => store.get("SELECT * FROM leads WHERE id=?", id);
  const done = id => until(() => row(id).state !== "queued" && row(id));
  return { calls, sent, store, router, url, post, lead, row, done, stop, file };
}

test("finds the company in common form shapes", () => {
  const f = (p, w) => findCompany(p, w).domain;
  assert.equal(f({ website: "https://www.acme.com/about", email: "a@gmail.com" }), "acme.com");
  assert.equal(f({ page_url: "https://mysite.com/contact", email: "jo@acme.com" }), "acme.com");
  assert.equal(f({ data: { fields: [{ label: "Company website", type: "INPUT_LINK", value: "acme.com" }, { label: "Email", value: "x@other.com" }] } }), "acme.com");
  assert.equal(f({ form_response: { form_id: "x", answers: [{ type: "email", email: "jo@acme.com", field: { ref: "abc", type: "email" } }] } }), "acme.com");
  assert.equal(f({ form_response: { answers: [{ type: "url", url: "https://acme.com", field: { ref: "website" } }] } }), "acme.com");
  assert.equal(f({ properties: { website: { value: "acme.com" } } }), "acme.com");
  assert.equal(f({ q7: "acme.com", email: "a@other.com" }, "q7"), "acme.com");
  assert.match(findCompany({ email: "a@gmail.com" }).why, /Personal email/);
  assert.match(findCompany({ name: "Ann" }).why, /No website/);
});

test("refuses weak setup", () => {
  assert.throws(() => loadSettings({ INTAKE_TOKEN: "short", ADMIN_PASSWORD: PASS }), /INTAKE_TOKEN/);
  assert.throws(() => loadSettings({ INTAKE_TOKEN: TOKEN, ADMIN_PASSWORD: PASS, CRM_WEBHOOK_URL: "http://crm.example.com" }), /https/);
});

test("routes a lead, signs the message and sends only the domain to Claude", async () => {
  const r = await rig({ claude: () => message(answer()) });
  const res = await r.post({ name: "Ann Secret", email: "ann.secret@acme.com" });
  assert.equal(res.status, 202);
  await until(() => r.sent.length);
  const { body, raw, headers } = r.sent[0];
  assert.equal(body.event, "lead.routed"); assert.deepEqual(body.team, { id: "mfg", name: "Manufacturing", crm: "Manufacturing" });
  assert.equal(body.routed_by, "automatic"); assert.equal(body.form.name, "Ann Secret"); assert.equal(headers["idempotency-key"], body.delivery_id);
  assert.equal(headers["x-lead-router-signature"], "sha256=" + createHmac("sha256", "sign").update(`${headers["x-lead-router-timestamp"]}.${raw}`).digest("hex"));
  assert.doesNotMatch(JSON.stringify(r.calls), /secret/i);
  assert.equal(r.calls[0].model, "claude-opus-5-6"); assert.equal(r.calls[0].fallbacks, "default");
  assert.ok(Math.abs(r.row(body.lead_id).cost - 0.07) < 1e-9);
});

test("disagreement, low confidence, no web result and an unknown company go to a person", async () => {
  const by = { "a.com": answer({ naics: "621111" }), "b.com": answer({ confidence: "low" }), "d.com": answer({ found: false, team: "unsure", naics: "" }) };
  const r = await rig({ claude: b => { const d = JSON.stringify(b).match(/https:\/\/([a-z]\.com)/)[1]; return d === "c.com" ? message(answer(), "end_turn", [{ type: "web_fetch_tool_result", tool_use_id: "s", content: { type: "web_fetch_tool_result_error", error_code: "url_not_accessible" } }]) : message(by[d]); } });
  for (const d of ["a.com", "b.com", "c.com", "d.com"]) { const l = await r.done(await r.lead({ website: d })); assert.equal(l.state, "review", d); assert.ok(l.why, d); }
  assert.equal(r.sent.length, 0);
});

test("resends and repeat companies don't cost twice", async () => {
  const r = await rig({ claude: () => message(answer()) });
  const a = await r.lead({ website: "acme.com" });
  const again = await (await r.post({ website: "acme.com" })).json();
  assert.deepEqual(again, { id: a, duplicate: true });
  const b = await r.lead({ website: "acme.com", name: "Someone else" });
  await r.done(a); await r.done(b);
  assert.equal(r.calls.length, 1); await until(() => r.sent.length === 2);
});

test("continues paused turns", async () => {
  const r = await rig({ claude: (b, n) => n === 1 ? message(null, "pause_turn") : message(answer(), "end_turn", []) });
  assert.equal((await r.done(await r.lead({ website: "acme.com" }))).state, "routed");
  assert.equal(r.calls[1].messages.length, 2); assert.equal(r.calls[1].messages[1].role, "assistant");
});

test("temporary Claude problems are retried, then handed to a person", async () => {
  const ok = await rig({ claude: (b, n) => n === 1 ? [529, { type: "error", error: { type: "overloaded_error", message: "busy" } }] : n === 2 ? message("not json") : n === 3 ? message(null, "schema_enforcement_failed") : message(answer()) });
  assert.equal((await ok.done(await ok.lead({ website: "acme.com" }))).state, "routed");
  const bad = await rig({ claude: () => [500, { type: "error", error: { type: "api_error", message: "x" } }] });
  const l = await bad.done(await bad.lead({ website: "acme.com" }));
  assert.equal(l.state, "review"); assert.equal(bad.calls.length, 4);
});

test("a refusal goes to a person without retrying", async () => {
  const r = await rig({ claude: () => message(null, "refusal") });
  assert.match((await r.done(await r.lead({ website: "acme.com" }))).why, /declined/); assert.equal(r.calls.length, 1);
});

test("a bad API key pauses the queue and loses nothing", async () => {
  let fixed = false;
  const r = await rig({ claude: () => fixed ? message(answer()) : [401, { type: "error", error: { type: "authentication_error", message: "invalid x-api-key" } }] });
  const id = await r.lead({ website: "acme.com" });
  await until(() => r.calls.length >= 6);
  assert.equal(r.row(id).state, "queued"); assert.match(r.router.status().blocked, /401/);
  fixed = true; assert.equal((await r.done(id)).state, "routed"); assert.equal(r.router.status().blocked, null);
});

test("no credit pauses with a plain message, and waiting doesn't use up the daily limit", async () => {
  const r = await rig({ claude: () => [400, { type: "error", error: { type: "invalid_request_error", message: "Your credit balance is too low" } }] });
  await r.lead({ website: "acme.com" }); await until(() => r.calls.length >= 3);
  assert.match(r.router.status().blocked, /credit has run out/); assert.ok(r.router.status().usedToday <= 1);
});

test("CRM failures are retried with the same id, then can be sent again", async () => {
  let up = false; const r = await rig({ claude: () => message(answer()), crm: n => up ? 200 : n % 2 ? 500 : 302 });
  await r.lead({ website: "acme.com" });
  // skip the growing waits
  const failed = await until(() => { r.store.run("UPDATE sends SET next=0"); return r.store.get("SELECT * FROM sends WHERE state='failed'"); });
  assert.equal(r.sent.length, 10); assert.equal(new Set(r.sent.map(s => s.headers["idempotency-key"])).size, 1);
  up = true;
  const res = await fetch(r.url + "/api/resend", { method: "POST", headers: { authorization: BASIC, origin: r.url }, body: JSON.stringify({ ids: [failed.lead] }) });
  assert.equal(res.status, 200); await until(() => r.store.get("SELECT * FROM sends WHERE state='sent'"));
});

test("a restart picks up waiting leads", async () => {
  let hang = true; const claude = () => hang ? new Promise(r => setTimeout(() => r([500, { type: "error", error: { type: "api_error", message: "x" } }]), 150)) : message(answer());
  const a = await rig({ claude }); const id = await a.lead({ website: "acme.com" }); await until(() => a.calls.length); await a.stop();
  hang = false; const b = await rig({ claude, file: a.file });
  assert.equal((await b.done(id)).state, "routed"); await until(() => b.sent.length === 1);
});

test("the daily limit holds", async () => {
  const r = await rig({ claude: () => message(answer()), env: { DAILY_LOOKUP_LIMIT: "2", PARALLEL: "1" } });
  const ids = []; for (const d of ["a.com", "b.com", "c.com"]) ids.push(await r.lead({ website: d }));
  const rows = []; for (const id of ids) rows.push(await r.done(id));
  assert.deepEqual(rows.map(x => x.state), ["routed", "routed", "review"]); assert.equal(r.calls.length, 2);
});

test("a person can route a lead, and trial mode sends nothing", async () => {
  const r = await rig({ claude: () => message(answer({ confidence: "low" })) });
  const id = await r.lead({ website: "acme.com" }); await r.done(id);
  const go = (origin, team = "health") => fetch(r.url + "/api/assign", { method: "POST", headers: { authorization: BASIC, ...(origin && { origin }) }, body: JSON.stringify({ ids: [id], team }) });
  assert.equal((await go("https://evil.example")).status, 403); assert.equal((await go("")).status, 403); assert.equal(r.row(id).state, "review");
  assert.equal((await go(r.url, "nope")).status, 404);
  assert.equal((await go(r.url)).status, 200);
  await until(() => r.sent.length); assert.equal(r.sent[0].body.routed_by, "person"); assert.equal(r.sent[0].body.team.id, "health");
  const trial = await rig({ claude: () => message(answer()), useCrm: false });
  await trial.done(await trial.lead({ website: "acme.com" }));
  assert.equal(trial.store.get("SELECT count(*) n FROM sends").n, 0);
  assert.match(await (await fetch(trial.url + "/api/leads", { headers: { authorization: BASIC } })).text(), /No CRM is connected/);
});

test("locks the doors", async () => {
  const r = await rig({ claude: () => message(answer({ company: "<script>alert(1)</script>", confidence: "low" })) });
  assert.equal((await r.post({ website: "a.com" }, { authorization: "Bearer wrong" })).status, 401);
  assert.equal((await fetch(r.url)).status, 401);
  assert.equal((await fetch(r.url, { headers: { authorization: "Bearer " + TOKEN } })).status, 401);
  assert.equal((await r.post("{bad")).status, 400);
  assert.equal((await r.post({ x: "y".repeat(300_000) })).status, 413);
  const form = await fetch(`${r.url}/leads?key=${TOKEN}`, { method: "POST", body: new URLSearchParams({ website: "acme.com", note: "<img src=x onerror=1>" }) });
  assert.equal(form.status, 202); await r.done((await form.json()).id);
  const page = await fetch(r.url, { headers: { authorization: BASIC } });
  assert.match(page.headers.get("content-security-policy"), /script-src 'self';/);
  assert.equal((await fetch(r.url + "/api/leads")).status, 401); assert.equal((await fetch(r.url + "/sheet.js")).status, 401);
  const res = await fetch(r.url + "/api/leads", { headers: { authorization: BASIC } });
  assert.match(res.headers.get("content-type"), /json/); assert.equal((await res.json()).leads[0].company, "<script>alert(1)</script>");
});
