// The review page and the data behind it. All lead text reaches the browser as JSON and is shown as plain text.
import { readFileSync } from "node:fs";
import { findPerson } from "./intake.js";
import "./logic.js";
const file = n => readFileSync(new URL("./" + n, import.meta.url));
const arrow = '<svg width="22" height="22" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 9h15M11 4.5 16 9l-5 4.5"/></svg>';
export const ASSETS = { "/style.css": ["text/css", file("style.css")], ...Object.fromEntries(["ui.js", "logic.js", "import.js", "add.js", "groups.js", "board.js", "design.js", "setup.js", "score.js", "sheet.js", "texture.js", "client.js"].map(n => ["/" + n, ["text/javascript", file(n)]])) };
export const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Lead router</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,300..500&amp;family=Geist:wght@400;500;600&amp;family=Geist+Mono:wght@500;700&amp;display=swap"><link rel="stylesheet" href="style.css"></head><body>
<div class="texture" id="texture"></div><div class="app"><aside class="rail"><nav aria-label="Views"><span class="tile">${arrow}</span><button id="nav-all" aria-label="All leads" title="All leads"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h11"/></svg></button><button id="nav-review" aria-label="Needs review" title="Needs review"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 14V2.5h8l-1.5 3 1.5 3h-8"/></svg><span class="badge" id="badge"></span></button><button id="nav-add" aria-label="Add leads" title="Add leads"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg></button><hr><button id="nav-setup" aria-label="Setup" title="Setup"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 5h7M12 5h2M2 11h2M7 11h7"/><circle cx="10.5" cy="5" r="1.5"/><circle cx="5.5" cy="11" r="1.5"/></svg></button><a id="nav-help" href="https://dieginmachin.github.io/lead-router/guide.html" target="_blank" rel="noopener" aria-label="Guide" title="Guide"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M6.2 6.2a1.9 1.9 0 1 1 2.6 1.8c-.6.2-.8.6-.8 1.2M8 11.4v.1"/></svg></a></nav></aside>
<main class="main"><nav class="sheets" id="sheets" aria-label="Sheets" hidden></nav><section id="view-setup" class="setup" hidden></section><section id="view-design" class="design" hidden></section><div id="view-leads"><div class="head"><h1 id="title">Loading leads</h1><button class="go" id="add" aria-expanded="false" aria-controls="addbox"><span>Add leads</span>${arrow}</button><div class="right"><button id="csv" hidden>Download CSV</button></div></div><p class="lede" id="summary"></p><details class="asked" id="asked" hidden></details><section class="add" id="addbox" hidden></section><div id="alerts"></div><p class="note" id="status" role="status"></p>
<section id="leads"><div class="counts" id="tabs" role="group" aria-label="Filter by team"></div><div id="list"></div></section></div></main></div><div class="drop" id="drop" hidden><p>Drop it to add your leads</p></div>
${["texture", "ui", "logic", "import", "add", "groups", "board", "design", "setup", "score", "sheet", "client"].map(n => `<script src="${n}.js"></script>`).join("")}</body></html>`;

export function leadsData({ store, settings, router, sheet = "", status, now = Date.now() }) {
  const cfg = router?.plan(sheet) || settings.teams; if (cfg === settings.teams) sheet = "";
  const sends = new Map(store.all("SELECT lead, state, error, target FROM sends WHERE state<>'replaced' ORDER BY created").filter(s => s.target === "crm").map(s => [s.lead, { state: s.state, error: s.error }]));
  const still = !settings.ai.provider || settings.ai.provider === "assistant" || !!status.blocked || status.limited;
  // Everything that needs a person comes first, so a busy week can't push it off the list.
  const leads = store.all("SELECT * FROM leads WHERE sheet=? ORDER BY state='routed', created DESC LIMIT 5000", sheet).map(l => {
    const { found, team, ...r } = l.result ? JSON.parse(l.result) : {}, match = r.signals ? Router.rank(r, cfg) : null, person = JSON.parse(l.payload), who = findPerson(person);
    return { ...r, match, ...(match && { confidence: match.level }), id: l.id, domain: l.domain, at: l.created, team: l.team, manual: !!l.manual, why: l.why, busy: l.state === "queued", idle: l.state === "queued" && still, delivery: sends.get(l.id) || null, form: person, email: who.email, person: `${who.first} ${who.last}`.trim() };
  });
  const m = store.get("SELECT count(*) n, sum(state='routed' AND manual=0) auto, sum(cost) cost, sum(cost>0) paid FROM leads WHERE created>? AND state<>'queued' AND sheet=?", now - 30 * 86400000, sheet);
  const to = settings.crm?.name || (settings.crmUrl ? "your webhook" : "");
  return {
    sheet, sheets: router?.sheets() || [], plan: cfg.direct ? cfg : null,
    teams: cfg.teams.map(t => ({ id: t.id, name: t.name })), scoring: { route: Router.ROUTE, kinds: Object.fromEntries(Object.entries(Router.kinds(cfg)).map(([k, v]) => [k, v.name])), ...(cfg.direct && { label: cfg.label, direct: true, most: cfg.signals.filter(s => s.weight === "most").map(s => s.name), little: cfg.signals.filter(s => s.weight === "little").map(s => s.name) }) }, leads,
    summary: cfg.direct ? (m.paid ? `Lookups cost about $${m.cost.toFixed(2)}, or $${(m.cost / m.paid).toFixed(3)} each. ${status.usedToday} of ${settings.dailyLimit} used today.` : "") : !m.n ? "" : `${m.auto || 0} of ${m.n} leads were routed automatically in the last 30 days.${m.paid ? ` Lookups cost about $${m.cost.toFixed(2)}, or $${(m.cost / m.paid).toFixed(3)} each.` : ""}${settings.ai.provider === "assistant" ? "" : ` ${status.usedToday} of ${settings.dailyLimit} lookups used today.`} ${to ? `Sending to ${to}.` : "No CRM is connected, so teams show only here."}`,
    alerts: [
      !settings.ai.provider && "No AI is connected yet, so leads are waiting. Open Setup to connect one.",
      settings.ai.provider === "assistant" && status.queued && `${status.queued} lead${status.queued === 1 ? " is" : "s are"} waiting for your assistant. Tell it: “Check the waiting leads in Lead Router.”`,
      status.blocked && `Lookups are paused. ${status.blocked}`,
      status.limited && status.queued && `Today's ${settings.dailyLimit} lookups are used up. ${status.queued} lead${status.queued === 1 ? "" : "s"} will be checked after midnight UTC, or raise the limit in Setup.`,
      status.failedSends && `${status.failedSends} lead${status.failedSends === 1 ? " wasn't" : "s weren't"} delivered. Filter by “Not sent to CRM”, select them and choose Send again.`
    ].filter(Boolean)
  };
}
