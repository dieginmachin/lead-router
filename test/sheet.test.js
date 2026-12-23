import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import "../logic.js"; import "../import.js";
import { findCompany } from "../intake.js";
import { openStore } from "../store.js";
import { createRouter } from "../router.js";
import { leadsData } from "../page.js";
const R = globalThis.Router;
const raw = { name: "Fire companies", label: "Role", groups: [{ name: "Makers", what: "Make it" }, { name: "Installers", what: "Install it" }, { name: "Other", what: "The rest" }], columns: [{ name: "City", what: "Head office", type: "text", options: [] }, { name: "Nationwide", what: "All states", type: "yesno", options: [] }, { name: "Size", what: "Rough size", type: "choice", options: ["Small", "Large"] }], signals: [{ name: "Own plant", look: "A factory", weight: "most" }, { name: "Projects", look: "Jobs done", weight: "some" }, { name: "Clients", look: "Who buys", weight: "little" }], rules: "" };
const plan = () => R.cleanPlan(raw, "Group these by role");
const sig = (kind, group, strength = "strong") => ({ kind, group, strength, fact: "A fact", source: "https://a.com/x" });
const reply = (o = {}) => ({ found: true, company: "Acme", sells: "Valves", signals: [sig("s1", "g1"), sig("s2", "g1"), sig("s3", "g2")], team: "g1", confidence: "high", reason: "Makes them", fields: { f1: "Monterrey", f2: "Sí", f3: "large", f9: "extra" }, sources: ["https://a.com"], ...o });

test("a design gets safe ids, and a broken one is refused", () => {
  const p = plan();
  assert.deepEqual(p.teams.map(t => t.id), ["g1", "g2", "g3"]); assert.deepEqual(p.fields.map(f => f.id), ["f1", "f2", "f3"]);
  assert.deepEqual(R.cleanPlan({ ...p, teams: [p.teams[1], { name: "New", what: "x" }, p.teams[0]] }).teams.map(t => t.id), ["g2", "g3", "g1"]); // kept groups keep their ids
  assert.equal(R.cleanPlan({ ...raw, columns: [{ name: "A", what: "", type: "choice", options: ["one"] }] }).fields[0].type, "text");
  assert.throws(() => R.cleanPlan({ ...raw, groups: raw.groups.slice(0, 1) }), /two groups/); assert.throws(() => R.cleanPlan(null));
});
test("groups are scored from their own evidence, and answers keep to their column", () => {
  const p = plan(), r = R.clean(reply(), p), d = R.decide({ domain: "a.com", web: true, result: r }, p);
  assert.equal(d.team, "g1"); assert.deepEqual(r.fields, { f1: "Monterrey", f2: "yes", f3: "Large" }); assert.equal(r.naics, "");
  assert.equal(R.decide({ domain: "a.com", web: true, result: R.clean(reply({ team: "g2" }), p) }, p).team, null);
  const odd = R.clean(reply({ fields: { f1: "N/A", f2: "maybe", f3: "Huge" }, signals: [sig("sells", "g1"), sig("s1", "nope")] }), p);
  assert.deepEqual(odd.fields, { f1: "", f2: "", f3: "" }); assert.equal(odd.signals.length, 0);
});
test("a cell with two sites uses the one that fits the company", () => {
  const two = "http://www.first-one.com http://www.acmepumps.com";
  assert.equal(findCompany({ member: "100-ACME PUMPS", website: two }).domain, "acmepumps.com");
  assert.equal(findCompany({ website: "http://a-one.com http://b-two.com", email: "jo@b-two.com" }).domain, "b-two.com");
  assert.equal(findCompany({ website: two }).domain, "first-one.com");
  assert.equal(findCompany({ emails: "a@gmail.com; b@acme.com" }).domain, "acme.com");
  assert.equal(Import.read(`member,website,emails\nA,${two},\nB,,x@acme.com; y@acme.com\nC,,`).leads.length, 2);
});
test("a sheet keeps to itself: own groups, no CRM, checked again when its design changes", { timeout: 15000 }, async t => {
  const store = openStore(join(mkdtempSync(join(tmpdir(), "sheet-")), "a.db")), seen = [];
  const settings = { teams: R.DEFAULTS, dailyLimit: 50, baseDelay: 5, tick: 10, parallel: 2, ai: { provider: "claude" }, crm: { name: "x", send: async () => { throw new Error("must not send"); } }, target: "x" };
  const router = createRouter({ settings, store, classify: async (d, cfg) => { seen.push([d, cfg.name]); return { result: R.clean(reply(), cfg), web: true, cost: 0.01 }; }, log() {} });
  t.after(() => router.stop());
  const settled = async (id, n) => { for (let i = 0; i < 200; i++) { const d = leadsData({ store, settings, router, sheet: id, status: router.status() }); if (d.leads.length === n && d.leads.every(l => !l.busy)) return d; await new Promise(r => setTimeout(r, 10)); } throw new Error("not settled"); };
  const id = router.addSheet(plan()); router.addMany([{ website: "a.com" }, { website: "b.com" }], "paste", id); router.start();
  let d = await settled(id, 2);
  assert.deepEqual(d.leads.map(l => l.team), ["g1", "g1"]); assert.equal(d.leads[0].fields.f1, "Monterrey"); assert.equal(d.plan.label, "Role");
  assert.equal(store.get("SELECT count(*) n FROM sends").n, 0); assert.equal(leadsData({ store, settings, router, status: router.status() }).leads.length, 0);
  assert.equal(router.assign(d.leads[0].id, "mfg"), false); assert.equal(router.assign(d.leads[0].id, "g2"), true);
  const n = seen.length; assert.equal(router.changeSheet(id, R.cleanPlan({ ...plan(), name: "Renamed" })), true); d = await settled(id, 2);
  assert.equal(seen.length, n + 1); assert.equal(d.leads.filter(l => l.team === "g2").length, 1); // a person's choice stays
  router.changeSheet(id, R.cleanPlan({ ...plan(), name: "Other" })); router.changeSheet(id, R.cleanPlan({ ...plan(), name: "Renamed" })); d = await settled(id, 2); assert.ok(d.leads.every(l => l.manual || l.company === "Acme")); // changing back never reuses an emptied answer
  assert.equal(router.dropSheet(""), false); assert.equal(router.dropSheet(id), true); assert.equal(store.get("SELECT count(*) n FROM leads").n, 0);
});
test("groups can be typed, named in plain words, and kept over the AI's own", async () => {
  await import("../groups.js"); const G = globalThis.Groups;
  assert.deepEqual(G.parse("Hotels, Clinics; hotels\n- Banks: move money\n2. Law firms – give legal advice\n\n"), [{ name: "Hotels", what: "" }, { name: "Clinics", what: "" }, { name: "Banks", what: "move money" }, { name: "Law firms", what: "give legal advice" }]);
  assert.deepEqual(G.covers("44, 45, 8111"), ["Retail", "NAICS 8111"]); assert.deepEqual(G.covers(""), []);
  assert.deepEqual(G.fitRules(R.DEFAULTS, R.DEFAULTS), { teams: R.DEFAULTS.teams, rules: R.DEFAULTS.rules });
  const more = G.fitRules({ teams: [{ id: "staffing", name: "Staffing", naics: "5613", what: "x" }, ...R.DEFAULTS.teams], rules: R.DEFAULTS.rules }, R.DEFAULTS);
  assert.doesNotMatch(more.rules + more.teams.at(-1).what, /is Everything else|including staffing/); assert.equal(G.fitRules({ ...more, rules: "Mine" }, R.DEFAULTS).rules, "Mine");
  const typed = [{ name: "Makers", what: "Mine" }, { name: "Shops", what: "" }];
  assert.deepEqual(R.cleanPlan(R.withGroups({ ...raw, groups: [{ name: "shops", what: "Sell it" }, { name: "Extra", what: "x" }] }, typed)).teams.map(t => [t.name, t.what]), [["Makers", "Mine"], ["Shops", "Sell it"]]);
  const p = R.simplePlan(typed, ""); assert.equal(p.teams.length, 2); assert.ok(p.signals.length >= 5); assert.ok(p.ask);
  assert.match(R.designPrompt("x", { groups: typed }), /already decided[\s\S]*- Makers: Mine\n- Shops/);
});
test("saving only the groups is free and keeps the answers", { timeout: 15000 }, async t => {
  const store = openStore(join(mkdtempSync(join(tmpdir(), "sheet-")), "a.db")); let calls = 0;
  const settings = { teams: R.DEFAULTS, dailyLimit: 50, baseDelay: 5, tick: 10, parallel: 2, ai: { provider: "claude" } };
  const router = createRouter({ settings, store, classify: async (d, cfg) => { calls++; return { result: R.clean(reply(), cfg), web: true, cost: 0.01 }; }, log() {} }); t.after(() => router.stop());
  const id = router.addSheet(plan()), data = () => leadsData({ store, settings, router, sheet: id, status: router.status() }); router.addMany([{ website: "a.com" }, { website: "b.com" }], "paste", id); router.start();
  for (let i = 0; i < 200 && data().leads.some(l => l.busy); i++) await new Promise(r => setTimeout(r, 10));
  router.assign(data().leads[0].id, "g2"); const p = plan();
  assert.equal(router.editSheet(id, R.cleanPlan({ ...p, teams: [{ ...p.teams[0], name: "Factories" }, p.teams[2], { name: "Brand new", what: "" }] }, undefined, p)), true);
  await new Promise(r => setTimeout(r, 80)); const d = data();
  assert.equal(calls, 2); assert.deepEqual(d.leads.map(l => l.team).sort(), ["g1", null]); assert.ok(d.leads.every(l => l.company === "Acme" && !l.busy)); assert.match(d.leads.find(l => !l.team).why, /removed/);
  assert.equal(d.leads.find(l => l.team).match.industries[0].title, "Factories"); assert.equal(new Set(d.teams.map(t => t.id)).size, 3); assert.equal(router.editSheet("nope", p), false);
});

test("the example opens finished, costs nothing and hides every company", async () => {
  const store = openStore(join(mkdtempSync(join(tmpdir(), "sample-")), "a.db")), settings = { teams: R.DEFAULTS, ai: { provider: "claude" }, baseDelay: 5, tick: 5, parallel: 2, dailyLimit: 9 };
  const router = createRouter({ settings, store, classify: () => assert.fail("it looked something up"), log() {} }), id = router.addSample(); assert.equal(router.addSample(), id);
  const d = leadsData({ store, settings, router, sheet: id, status: router.status() }); assert.equal(d.leads.length, 90); assert.equal(d.plan.sample, true);
  for (const l of d.leads) { assert.match(l.company, /^Company \d+$/); assert.ok(l.mask); assert.equal(l.domain, null); assert.equal(l.email, ""); if (l.team) assert.equal(l.match.teams[0].id, l.team); }
  assert.doesNotMatch(JSON.stringify(d), /@|https?:|www\.|\.mx|\.com/);
  router.editSheet(id, { ...d.plan, teams: d.plan.teams.slice(1) }); router.start(); await new Promise(r => setTimeout(r, 60)); await router.stop(); assert.equal(router.status().queued, 0); assert.equal(router.status().usedToday, 0);
});
