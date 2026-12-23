// The queue: look leads up, decide, and send results out. Everything lives in the database, so a restart loses nothing.
import { createHash, createHmac, randomUUID } from "node:crypto";
import { findCompany, findPerson } from "./intake.js";
import "./logic.js";
const R = globalThis.Router, DAY = 86_400_000;
const LOOKUP_TRIES = 4, SEND_TRIES = 10;

export function createRouter({ settings, store, classify, now = Date.now, log = console.log }) {
  const busy = new Set(), sending = new Set();
  const wait = tries => Math.min(settings.baseDelay * 2 ** (tries - 1), 6 * 3_600_000);
  const rules = () => createHash("sha256").update("signals-1" + JSON.stringify(settings.teams)).digest("hex"); // answers are reused only under the same teams, rules and way of scoring
  let blocked = null, blockedUntil = 0, timer, swept = 0;

  function accept(payload, raw, source = "form") {
    const t = now(), hash = createHash("sha256").update(raw).digest("hex");
    return store.tx(() => {
      // Form tools resend when they miss our reply. The same body within a day is the same lead.
      const same = store.get("SELECT id FROM leads WHERE hash=? AND created>?", hash, t - DAY);
      if (same) return { id: same.id, duplicate: true };
      const id = randomUUID(), c = findCompany(payload, settings.websiteField);
      store.run("INSERT INTO leads(id,created,hash,domain,payload,state,source) VALUES(?,?,?,?,?,'queued',?)", id, t, hash, c.domain ?? null, JSON.stringify(payload), source);
      if (!c.domain) finish(id, { why: c.why });
      return { id, duplicate: false };
    });
  }

  // Saves the decision and its outgoing message together, so neither can exist without the other.
  function finish(id, { team = null, why = null, manual = false }) {
    store.run("UPDATE leads SET state=?, team=?, why=?, manual=? WHERE id=?", team ? "routed" : "review", team, why, manual ? 1 : 0, id);
    const target = team ? "crm" : "review";
    if (!(team ? settings.crm || settings.crmUrl : settings.reviewUrl)) return;
    const l = store.get("SELECT * FROM leads WHERE id=?", id), r = l.result ? JSON.parse(l.result) : {}, sendId = randomUUID();
    const body = {
      event: team ? "lead.routed" : "lead.needs_review", delivery_id: sendId, lead_id: id, received_at: new Date(l.created).toISOString(),
      team: team && (({ name, crm }) => ({ id: team, name, crm: crm || name }))(settings.teams.teams.find(x => x.id === team)), routed_by: team ? (manual ? "person" : "automatic") : null, review_reason: why,
      company: { domain: l.domain, name: r.company || null, sells: r.sells || null, naics: r.naics || null, naics_title: r.naics_title || null, confidence: r.confidence || null, reason: r.reason || null,
        ...(r.signals && (k => ({ confidence: k.level, score: k.score, industries: k.industries.map(({ naics, title, score }) => ({ naics, title, score })) }))(R.rank(r, settings.teams))) },
      person: findPerson(JSON.parse(l.payload)),
      form: JSON.parse(l.payload)
    };
    store.run("INSERT INTO sends(id,lead,target,body,created) VALUES(?,?,?,?,?)", sendId, id, target, JSON.stringify(body), now());
  }

  function settle(l, { result, web, cost }, lookedUp) {
    let out = null;
    store.tx(() => {
      if (store.get("SELECT state FROM leads WHERE id=?", l.id)?.state !== "queued") return; // a person got there first
      store.run("UPDATE leads SET result=?, web=?, cost=?, looked_up=?, rules=? WHERE id=?", JSON.stringify(result), web ? 1 : 0, cost, lookedUp, rules(), l.id);
      const d = R.decide({ domain: l.domain, web, result }, settings.teams);
      finish(l.id, d); out = d;
    });
    return out;
  }

  const recent = d => store.get("SELECT result FROM leads WHERE domain=? AND web=1 AND rules=? AND looked_up>? ORDER BY looked_up DESC LIMIT 1", d, rules(), now() - 30 * DAY);

  async function lookup(l) {
    const t = now(), known = recent(l.domain);
    if (known) return settle(l, { result: JSON.parse(known.result), web: true, cost: 0 }, null);
    store.run("UPDATE leads SET tries=tries+1 WHERE id=?", l.id);
    store.run("INSERT INTO usage(day,n) VALUES(?,1) ON CONFLICT(day) DO UPDATE SET n=n+1", Math.floor(t / DAY));
    try {
      settle(l, await classify(l.domain), now());
      blocked = null;
    } catch (e) {
      log(`Lookup failed for lead ${l.id}: ${e.message}`);
      if (e.kind === "setup") {
        blocked = e.message; blockedUntil = now() + settings.baseDelay * 4;
        return store.run("UPDATE leads SET tries=tries-1 WHERE id=?", l.id); // not this lead's fault
      }
      const tries = l.tries + 1;
      if (e.kind === "final" || tries >= LOOKUP_TRIES) store.tx(() => { if (store.get("SELECT state FROM leads WHERE id=?", l.id)?.state === "queued") finish(l.id, { why: `Lookup failed. ${e.message}` }); });
      else store.run("UPDATE leads SET next=? WHERE id=?", now() + wait(tries), l.id);
    }
  }

  async function send(s) {
    if (s.target === "crm" && settings.crm) {
      let error = null, fatal = false;
      try { await settings.crm.send(JSON.parse(s.body)); } catch (e) { error = e.message; fatal = !!e.fatal; }
      return sent(s, error, fatal);
    }
    const url = s.target === "crm" ? settings.crmUrl : settings.reviewUrl;
    let error = url ? null : "No address is set for this message.";
    if (url) try {
      const at = String(Math.floor(now() / 1000)), headers = { "content-type": "application/json", "idempotency-key": s.id };
      if (settings.signingSecret) { headers["x-lead-router-timestamp"] = at; headers["x-lead-router-signature"] = "sha256=" + createHmac("sha256", settings.signingSecret).update(`${at}.${s.body}`).digest("hex"); }
      const res = await fetch(url, { method: "POST", headers, body: s.body, redirect: "manual", signal: AbortSignal.timeout(15_000) });
      await res.body?.cancel();
      if (!res.ok) error = `The receiver answered ${res.status}.`;
    } catch (e) { error = e.name === "TimeoutError" ? "The receiver took too long." : "Couldn't connect to the receiver."; }
    sent(s, error);
  }

  function sent(s, error, fatal = false) {
    const tries = s.tries + 1;
    if (store.get("SELECT state FROM sends WHERE id=?", s.id)?.state !== "waiting") return; // a newer team choice replaced it
    if (!error) return store.run("UPDATE sends SET state='sent', tries=?, error=NULL WHERE id=?", tries, s.id);
    log(`Send failed for lead ${s.lead}`); // the reason can name a person, so it stays on the review page
    store.run("UPDATE sends SET state=?, tries=?, next=?, error=? WHERE id=?", fatal || tries >= SEND_TRIES ? "failed" : "waiting", tries, now() + wait(tries), error, s.id);
  }

  const usedToday = () => store.get("SELECT n FROM usage WHERE day=?", Math.floor(now() / DAY))?.n || 0;

  function step() {
    const t = now();
    if (t - swept > 3_600_000) {
      swept = t;
      if (settings.keepDays) store.run("DELETE FROM leads WHERE created<? AND state<>'queued' AND id NOT IN (SELECT lead FROM sends WHERE state='waiting')", t - settings.keepDays * DAY);
    }
    // With an assistant connected, leads wait for it to ask for them. Without any AI, they wait for setup.
    if (settings.ai.provider === "assistant") for (const l of store.all("SELECT * FROM leads WHERE state='queued' ORDER BY created LIMIT 200")) { const known = recent(l.domain); if (known) settle(l, { result: JSON.parse(known.result), web: true, cost: 0 }, null); }
    else if (settings.ai.provider && t >= blockedUntil) {
      const slots = blocked ? Math.min(1, settings.parallel - busy.size) : settings.parallel - busy.size; // one test lookup after a setup problem
      const active = new Set([...busy].map(x => x.domain));
      if (slots > 0) {
        let started = 0;
        for (const l of store.all("SELECT * FROM leads WHERE state='queued' AND next<=? AND (? OR source='form') ORDER BY source<>'form', created LIMIT 50", t, usedToday() < settings.dailyLimit ? 1 : 0)) {
          if (started >= slots) break;
          if (active.has(l.domain)) continue; // wait for the same company's answer instead of paying twice
          if (usedToday() >= settings.dailyLimit && !recent(l.domain)) { if (l.source !== "form") continue; store.tx(() => finish(l.id, { why: "Today's lookup limit was reached, so this wasn't checked." })); continue; }
          busy.add(l); active.add(l.domain); started++;
          lookup(l).catch(e => log(`Unexpected error: ${e.stack}`)).finally(() => busy.delete(l));
        }
      }
    }
    for (const s of store.all("SELECT * FROM sends WHERE state='waiting' AND next<=? ORDER BY created LIMIT 20", t)) {
      if ([...sending].some(x => x.lead === s.lead) || sending.size >= 5) continue;
      sending.add(s);
      send(s).catch(e => log(`Unexpected error: ${e.stack}`)).finally(() => sending.delete(s));
    }
  }

  store.run("CREATE TABLE IF NOT EXISTS usage(day INTEGER PRIMARY KEY, n INTEGER NOT NULL)");
  return {
    accept,
    // Pasted or imported lists. Over the daily limit they wait for tomorrow instead of filling the review list.
    addMany(list, source) {
      const out = { added: 0, already_added: 0, needs_review: 0 };
      for (const p of list) { const r = accept(p, JSON.stringify(p), source); if (r.duplicate) out.already_added++; else { out.added++; if (store.get("SELECT state FROM leads WHERE id=?", r.id).state === "review") out.needs_review++; } }
      return out;
    },
    claim: limit => store.all("SELECT DISTINCT domain FROM leads WHERE state='queued' ORDER BY source<>'form', created LIMIT ?", limit).map(r => r.domain),
    saveCheck(domain, raw) {
      const result = R.clean(raw, settings.teams), web = result.sources.length > 0;
      return store.all("SELECT * FROM leads WHERE state='queued' AND domain=?", domain || "").map(l => settle(l, { result, web, cost: 0 }, now())).filter(Boolean);
    },
    settingsChanged() { blocked = null; blockedUntil = 0; },
    assign(id, team) {
      if (!settings.teams.teams.some(t => t.id === team)) return false;
      return store.tx(() => {
        const l = store.get("SELECT team, state FROM leads WHERE id=?", id);
        if (!l) return false;
        if (l.state === "routed" && l.team === team) return true;
        store.run("UPDATE sends SET state='replaced' WHERE lead=? AND state IN ('waiting','failed')", id);
        finish(id, { team, manual: true });
        return true;
      });
    },
    resend: lead => store.run("UPDATE sends SET state='waiting', tries=0, next=0 WHERE lead=? AND state='failed'", lead).changes > 0,
    status: () => ({ blocked, limited: usedToday() >= settings.dailyLimit && !["", "assistant"].includes(settings.ai.provider), usedToday: usedToday(), queued: store.get("SELECT count(*) n FROM leads WHERE state='queued'").n, failedSends: store.get("SELECT count(*) n FROM sends WHERE state='failed'").n }),
    start() { timer = setInterval(() => { try { step(); } catch (e) { log(`Queue error: ${e.stack}`); } }, settings.tick); step(); },
    async stop() { clearInterval(timer); for (let i = 0; i < 100 && (busy.size || sending.size); i++) await new Promise(r => setTimeout(r, 100)); }
  };
}
