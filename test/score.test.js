// How signals become scores, and when a score is good enough to route.
import assert from "node:assert/strict";
import { test } from "node:test";
import "../logic.js";
const R = globalThis.Router, cfg = R.DEFAULTS;
const sig = (kind, naics, strength = "strong") => ({ kind, naics, strength, fact: "A fact", source: "https://a.com/x" });
const reply = (industries, signals, team, o = {}) => R.clean({ found: true, company: "A", sells: "x", industries: industries.map(naics => ({ naics, title: "T" + naics })), signals, team, confidence: "high", reason: "r", sources: ["https://a.com"], ...o }, cfg);
const decide = result => R.decide({ domain: "a.com", web: true, result }, cfg);

test("who a company sells to and who owns it can't outweigh what it sells", () => {
  const r = reply(["621111", "561320"], [sig("sells", "561320"), sig("self", "561320"), sig("jobs", "561320"), sig("customers", "621111"), sig("customers", "621111"), sig("owner", "621111")], "other");
  const k = R.rank(r, cfg);
  assert.equal(k.industries[0].naics, "561320"); assert.equal(k.teams[0].id, "other"); assert.equal(r.naics, "561320");
  assert.ok(k.industries[1].score > 0 && k.industries[1].score < 20); assert.equal(decide(r).team, "other");
});
test("one lone clue never routes, and two industries neck and neck go to a person", () => {
  assert.match(decide(reply(["332710"], [sig("sells", "332710")], "mfg")).why, /Too few signals/);
  assert.match(decide(reply(["332710"], [sig("jobs", "332710", "weak"), sig("listed", "332710", "weak")], "mfg")).why, /scored 33. A team needs 55/);
  const near = reply(["332710", "423830"], [sig("sells", "332710"), sig("money", "332710"), sig("self", "332710"), sig("sells", "423830"), sig("license", "423830")], "mfg");
  near.signals.push(sig("listed", "423830"));
  assert.match(decide(near).why, /^Manufacturing scored \d\d and Everything else \d\d\. A team needs 55/);
  assert.match(decide(reply(["332710", "621111"], [sig("sells", "332710"), sig("self", "332710"), sig("jobs", "621111")], "health")).why, /signals add up to Manufacturing/);
});
test("industries on the same team add up, and scores never pass 100", () => {
  const k = R.rank(reply(["513210", "541512"], [sig("sells", "513210"), sig("money", "513210"), sig("sells", "541512"), sig("self", "541512"), sig("sites", "513210")], "other"), cfg);
  assert.equal(k.teams.length, 1); assert.ok(k.score >= 75 && k.score < 100); assert.equal(k.level, "high");
});
test("made-up kinds, codes, links and floods of signals are dropped", () => {
  const r = reply(["332710", "nope"], [...Array(9).fill(sig("sells", "332710")), sig("vibes", "332710"), sig("self", "999999"), sig("__proto__", "332710"), { ...sig("jobs", "332710", "huge"), source: "javascript:alert(1)" }, null], "mfg");
  assert.equal(r.industries.length, 1); assert.deepEqual(r.signals.map(s => s.kind), ["sells", "sells", "jobs"]); assert.equal(r.signals[2].source, ""); assert.equal(r.signals[2].strength, "weak");
});
test("checks saved before scoring existed still decide the same way", () => {
  assert.equal(decide({ found: true, naics: "332710", team: "mfg", confidence: "high" }).team, "mfg");
});
