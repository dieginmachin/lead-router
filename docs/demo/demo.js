// Stands in for the server: everything stays in this tab, and only the companies in data.js can be looked up.
{
  const teams = () => SETUP.teams.teams.map(t => ({ id: t.id, name: t.name })), leads = [], wait = ms => new Promise(r => setTimeout(r, ms)), HOST = /(?:[a-z0-9-]+\.)+[a-z]{2,}/i;
  const add = (domain, form, at, now) => {
    const l = { id: String(leads.length + 1), domain, at, team: null, manual: false, why: null, busy: true, idle: false, delivery: null, form, email: form.email || form.Email || "", person: form.name || form.Name || "" }; leads.push(l);
    const done = () => { const c = COMPANIES[domain]; Object.assign(l, c ? { ...c, ...(c.signals && (m => ({ match: m, confidence: m.level }))(Router.rank(c, SETUP.teams))) } : { why: "This demo only knows its example companies. Install Lead Router to check yours.", confidence: "low" }, { busy: false }); if (l.why || !teams().some(t => t.id === l.team)) l.team = null; };
    now ? done() : setTimeout(done, 900 + leads.filter(x => x.busy).length * 500);
  };
  ["ayahealthcare.com", "wepay.com", "davita.com", "medtronic.com", "basecamp.com", "regions.com"].forEach((d, i) => add(d, { website: d }, Date.now() - (i + 1) * 34e5, true));
  add("brightwheel.com", { website: "brightwheel.com" }, Date.now() - 12e5, true);
  add("zzqv-not-a-company.com", { website: "zzqv-not-a-company.com" }, Date.now() - 2e6, true); leads.at(-1).why = "Couldn't tell which company owns this domain.";
  // The finished example, and any sheet someone makes here.
  const sheets = new Map([["example", { plan: SAMPLE.plan, rows: SAMPLE.rows.map((r, i) => ({ id: "s" + i, domain: null, at: Date.now() - i * 6e4, team: r.team, manual: false, why: r.why, busy: false, idle: false, delivery: null, form: {}, email: "", person: "", ...(({ found, team, ...x }) => x)(Router.fromSample(r, SAMPLE.plan)) })) }]]);
  const tabs = () => [...sheets].map(([id, s]) => ({ id, name: s.plan.name, n: s.rows.length }));
  const sheetData = id => { const { plan, rows } = sheets.get(id), pick = w => plan.signals.filter(s => s.weight === w).map(s => s.name); return { sheet: id, sheets: tabs(), plan, teams: plan.teams.map(({ id, name }) => ({ id, name })), scoring: { route: Router.ROUTE, kinds: Object.fromEntries(Object.entries(Router.kinds(plan)).map(([k, v]) => [k, v.name])), label: plan.label, direct: true, most: pick("most"), little: pick("little") }, leads: rows.map(r => { const m = r.signals ? Router.rank(r, plan) : null; return { ...r, match: m, ...(m && { confidence: m.level }) }; }), summary: "", alerts: [] }; };
  const API = {
    "api/sample": () => ({ id: "example" }),
    "api/design": () => { throw new Error("Designing with AI works in the installed app. Here, type your groups and choose “Skip the AI”."); },
    "api/sheets": d => { const old = sheets.get(d.id), plan = Router.cleanPlan(d.plan, undefined, old?.plan), id = d.id || "sheet" + sheets.size; plan.sample = old?.plan.sample; const rows = (old?.rows || []).map(r => plan.teams.some(t => t.id === r.team) || !r.team ? r : { ...r, team: null, manual: false, why: "Its group was removed. Pick a new one." }); sheets.set(id, { plan, rows }); return { id }; },
    "api/sheets/delete": d => { sheets.delete(d.id); return { ok: true }; },
    "api/leads": () => { const n = leads.filter(l => !l.busy), a = n.filter(l => l.team && !l.manual).length; return { sheet: "", sheets: tabs(), plan: null, teams: teams(), scoring: { route: Router.ROUTE, kinds: Object.fromEntries(Object.entries(Router.SIGNALS).map(([k, v]) => [k, v.name])) }, leads, summary: `${a} of ${n.length} leads were routed automatically. This is a demo, so nothing leaves this tab.`, alerts: [] }; },
    "api/setup": d => { if (d?.teams) SETUP.teams = d.teams; if (d?.env) { if (d.env.AI_PROVIDER) SETUP.ai = { provider: d.env.AI_PROVIDER, model: d.env.MODEL, base: "" }; if ("CRM" in d.env) SETUP.crm = d.env.CRM; } return SETUP; },
    "api/setup/models": () => ({ models: ["example-model"] }),
    "api/setup/test-ai": () => ({ message: "This is a demo, so nothing was connected." }), "api/setup/test-crm": () => ({ message: "This is a demo, so nothing was connected." }),
    "api/sheet": () => { throw new Error("Google Sheets work in the installed app."); },
    "api/add": d => { if (d.sheet) { const s = sheets.get(d.sheet); d.leads.forEach((f, i) => s.rows.push({ id: d.sheet + s.rows.length + i, domain: Object.values(f).map(v => Router.domain(String(v))).find(Boolean) || null, at: Date.now(), team: null, manual: false, why: "This demo can't look companies up. Install Lead Router to check yours.", busy: false, delivery: null, form: f, email: "", person: "" })); return { added: d.leads.length, already_added: 0, needs_review: 0 }; } let added = 0, already_added = 0; for (const f of d.leads) { const t = Object.values(f).map(v => String(v).trim()).find(v => HOST.test(v) && !/\s/.test(v)) || "", h = t.replace(/^.*@/, "").replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0].toLowerCase(); if (leads.some(l => l.domain === h)) already_added++; else { added++; add(h, f, Date.now()); } } return { added, already_added, needs_review: 0 }; },
    "api/assign": d => { [leads, ...[...sheets.values()].map(s => s.rows)].flat().forEach(l => { if (d.ids.includes(l.id)) Object.assign(l, { team: d.team, manual: true, why: null }); }); return { changed: d.ids.length }; }, "api/resend": () => ({ changed: 0 })
  };
  const real = window.fetch;
  window.fetch = async (path, o) => { const [name, q] = path.split("?"), at = new URLSearchParams(q).get("sheet"); if (!API[name]) return real(path, o); await wait(120); if (sheets.has(at)) return new Response(JSON.stringify(sheetData(at)), { headers: { "content-type": "application/json" } }); try { return new Response(JSON.stringify(API[name](o?.body && JSON.parse(o.body))), { headers: { "content-type": "application/json" } }); } catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 400 }); } };
}
