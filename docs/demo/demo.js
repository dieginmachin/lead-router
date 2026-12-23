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
  const API = {
    "api/leads": () => { const n = leads.filter(l => !l.busy), a = n.filter(l => l.team && !l.manual).length; return { teams: teams(), scoring: { route: Router.ROUTE, kinds: Object.fromEntries(Object.entries(Router.SIGNALS).map(([k, v]) => [k, v.name])) }, leads, summary: `${a} of ${n.length} leads were routed automatically. This is a demo, so nothing leaves this tab.`, alerts: [] }; },
    "api/setup": d => { if (d?.teams) SETUP.teams = d.teams; if (d?.env) { if (d.env.AI_PROVIDER) SETUP.ai = { provider: d.env.AI_PROVIDER, model: d.env.MODEL, base: "" }; if ("CRM" in d.env) SETUP.crm = d.env.CRM; } return SETUP; },
    "api/setup/models": () => ({ models: ["example-model"] }),
    "api/setup/test-ai": () => ({ message: "This is a demo, so nothing was connected." }), "api/setup/test-crm": () => ({ message: "This is a demo, so nothing was connected." }),
    "api/sheet": () => { throw new Error("Google Sheets work in the installed app."); },
    "api/add": d => { let added = 0, already_added = 0; for (const f of d.leads) { const t = Object.values(f).map(v => String(v).trim()).find(v => HOST.test(v) && !/\s/.test(v)) || "", h = t.replace(/^.*@/, "").replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/?#]/)[0].toLowerCase(); if (leads.some(l => l.domain === h)) already_added++; else { added++; add(h, f, Date.now()); } } return { added, already_added, needs_review: 0 }; },
    "api/assign": d => { leads.forEach(l => { if (d.ids.includes(l.id)) Object.assign(l, { team: d.team, manual: true, why: null }); }); return { changed: d.ids.length }; }, "api/resend": () => ({ changed: 0 })
  };
  const real = window.fetch;
  window.fetch = async (path, o) => { if (!API[path]) return real(path, o); await wait(120); try { return new Response(JSON.stringify(API[path](o?.body && JSON.parse(o.body))), { headers: { "content-type": "application/json" } }); } catch (e) { return new Response(JSON.stringify({ error: e.message }), { status: 400 }); } };
}
