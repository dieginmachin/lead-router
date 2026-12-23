// CRM connections. Each finds the person by email and sets one team field, or creates the record if it's new.
// On an existing record only the team changes, so nothing your sales team typed is overwritten.
import { readFileSync } from "node:fs";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

export class CrmError extends Error {
  // fatal: trying again won't help until someone changes a setting or the record
  constructor(message, fatal = false, status = 0) { super(message); this.fatal = fatal; this.status = status; }
}
const drop = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== "" && v != null));
const short = v => String(v ?? "").replace(/\s+/g, " ").slice(0, 200);

async function call(url, { method = "GET", headers = {}, body, form } = {}, label = "The CRM") {
  let res, text;
  try {
    res = await fetch(url, { method, redirect: "manual", signal: AbortSignal.timeout(20_000), headers: { accept: "application/json", ...(body !== undefined && { "content-type": "application/json" }), ...headers }, body: form ? new URLSearchParams(form) : body === undefined ? undefined : JSON.stringify(body) });
    text = await res.text();
  } catch (e) { throw new CrmError(e.name === "TimeoutError" ? `${label} took too long.` : `Couldn't connect to ${label}.`); }
  let data = null; try { data = text ? JSON.parse(text) : null; } catch {}
  if (res.ok) return { status: res.status, data };
  const d = Array.isArray(data) ? data[0] : data;
  const why = short(d?.message || d?.messages?.[0] || d?.error_description || (typeof d?.error === "string" ? d.error : d?.error?.message) || "");
  const code = d?.errorCode || d?.code || d?.error || "";
  // Sign-in problems, limits and outages can clear up on their own or with a new key, so those are tried again.
  const e = new CrmError(`${label} answered ${res.status}${why ? `: ${why}` : "."}`, res.status >= 300 && res.status < 500 && ![401, 403, 408, 409, 423, 425, 429].includes(res.status), res.status);
  e.code = code; throw e;
}

// Keeps one access token and gets a new one when it runs out or is refused.
function tokens(get) {
  let token = null, until = 0, pending = null;
  const fresh = () => pending ||= get().then(t => { token = t.token; until = Date.now() + (t.seconds - 120) * 1000; return token; }).finally(() => pending = null);
  return async use => {
    const t = token && Date.now() < until ? token : await fresh();
    try { return await use(t); } catch (e) { if (e.status !== 401) throw e; if (token === t) token = null; return use(token || await fresh()); }
  };
}
const need = (env, ...keys) => keys.map(k => { if (!env[k]) throw new Error(`Add the ${k} for this CRM.`); return env[k].trim(); });
const site = (env, key) => { const u = new URL(need(env, key)[0]); if (u.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(u.hostname)) throw new Error(`${key} must start with https://`); return u.origin + u.pathname.replace(/\/$/, ""); };
const lastName = m => m.person.last || m.person.first || m.person.email.split("@")[0] || m.company.name || m.company.domain || "Unknown";
const company = m => m.company.name || m.company.domain || "Unknown";
const website = m => m.company.domain ? "https://" + m.company.domain : "";
const note = m => [m.company.sells, m.company.naics && `NAICS ${m.company.naics} ${m.company.naics_title || ""}`, m.company.reason].filter(Boolean).join("\n");

const parsePlan = s => { try { return JSON.parse(s); } catch { throw new Error("The MCP tool settings aren't valid JSON."); } };
// What the setup screen asks for. "once" is what has to exist in the CRM first.
const F = (key, label, hint = "", optional = false) => ({ key, label, hint, optional });
export const CRM_FORMS = {
  hubspot: { name: "HubSpot", fields: [F("HUBSPOT_TOKEN", "Service key")], once: "In HubSpot: Development > Keys > Service keys > Create service key. Add the scopes crm.objects.contacts.read, crm.objects.contacts.write, crm.schemas.contacts.read and crm.schemas.contacts.write.", canCreate: true },
  salesforce: { name: "Salesforce", fields: [F("SALESFORCE_URL", "Your Salesforce address", "https://yourcompany.my.salesforce.com"), F("SALESFORCE_CLIENT_ID", "Client ID"), F("SALESFORCE_CLIENT_SECRET", "Client secret")], once: "Create an External Client App with the Client Credentials Flow on and a Run As user who can edit Leads. Add a Lead text field called Lead_Team__c." },
  zoho: { name: "Zoho CRM", fields: [F("ZOHO_CLIENT_ID", "Client ID"), F("ZOHO_CLIENT_SECRET", "Client secret"), F("ZOHO_REFRESH_TOKEN", "Refresh token"), F("ZOHO_ACCOUNTS_URL", "Accounts address, outside the US", "https://accounts.zoho.eu", true)], once: "Create a Self Client with the scopes ZohoCRM.modules.leads.ALL, ZohoCRM.settings.fields.READ and ZohoSearch.securesearch.READ. Add a Leads text field with the API name Lead_Team." },
  odoo: { name: "Odoo", fields: [F("ODOO_URL", "Your Odoo address", "https://yourcompany.odoo.com"), F("ODOO_DB", "Database name"), F("ODOO_API_KEY", "API key"), F("ODOO_USER", "Login email, for Odoo 18 or older", "", true)], once: "Create one sales team for each of your teams, with the same names. Odoo's API needs a Custom plan." },
  twenty: { name: "Twenty", fields: [F("TWENTY_API_KEY", "API key"), F("TWENTY_URL", "Your address, if you host it", "", true)], once: "Add a text field called leadTeam to People." },
  espocrm: { name: "EspoCRM", fields: [F("ESPOCRM_URL", "Your EspoCRM address"), F("ESPOCRM_API_KEY", "API key")], once: "Create an API user who can read, create and edit Leads. Add a varchar field called leadTeam to Lead." },
  webhook: { name: "Zapier, Make, n8n or your code", fields: [F("CRM_WEBHOOK_URL", "Webhook address", "https://hooks.zapier.com/..."), F("SIGNING_SECRET", "Signing secret", "", true)], once: "Create a webhook trigger there and paste its address here. Each routed lead is sent to it as JSON." },
  mcp: { name: "Any MCP server", fields: [F("MCP_URL", "Server address", "https://example.com/mcp"), F("MCP_TOKEN", "Token", "", true), F("MCP_PLAN", "Tool to call, as JSON")], once: "The server must accept a fixed token. Pick a tool that updates existing records, so retries don't add copies." }
};
export const MCP_EXAMPLE = readFileSync(new URL("./mcp.json", import.meta.url), "utf8").trim();

const CRMS = {
  hubspot(env) {
    const [key] = need(env, "HUBSPOT_TOKEN"), field = env.CRM_TEAM_FIELD || "lead_team", base = env.HUBSPOT_URL || "https://api.hubapi.com";
    const api = (path, o) => call(base + path, { ...o, headers: { authorization: `Bearer ${key}` } }, "HubSpot");
    return {
      name: "HubSpot",
      check: async () => { await api(`/crm/v3/properties/contacts/${field}`); return `the contact property "${field}" exists`; },
      async setup() {
        try { await api(`/crm/v3/properties/contacts/${field}`); return `The contact property "${field}" already exists.`; } catch (e) { if (e.status !== 404) throw e; }
        await api("/crm/v3/properties/contacts", { method: "POST", body: { groupName: "contactinformation", name: field, label: "Lead team", type: "string", fieldType: "text" } });
        return `Created the contact property "Lead team" (${field}).`;
      },
      read: async email => (await api(`/crm/v3/objects/contacts/${encodeURIComponent(email)}?idProperty=email&properties=${field}`)).data.properties[field],
      async send(m) {
        const team = { [field]: m.team.crm };
        if (m.person.email) try { return await api(`/crm/v3/objects/contacts/${encodeURIComponent(m.person.email)}?idProperty=email`, { method: "PATCH", body: { properties: team } }); }
        catch (e) { if (e.status !== 404) throw e; }
        // A form with only a website: use the company as the name, and find the same record again by its website.
        else if (m.company.domain) {
          const { data } = await api("/crm/v3/objects/contacts/search", { method: "POST", body: { filterGroups: [{ filters: [{ propertyName: "website", operator: "EQ", value: website(m) }, { propertyName: "email", operator: "NOT_HAS_PROPERTY" }] }], properties: [field], limit: 1 } });
          if (data?.results?.[0]) return await api(`/crm/v3/objects/contacts/${data.results[0].id}`, { method: "PATCH", body: { properties: team } });
        }
        const last = m.person.last || (m.person.email || m.person.first ? "" : lastName(m));
        await api("/crm/v3/objects/contacts", { method: "POST", body: { properties: drop({ email: m.person.email, firstname: m.person.first, lastname: last, phone: m.person.phone, company: company(m), website: website(m), ...team }) } });
      }
    };
  },

  salesforce(env) {
    const base = site(env, "SALESFORCE_URL"), [id, secret] = need(env, "SALESFORCE_CLIENT_ID", "SALESFORCE_CLIENT_SECRET");
    const field = env.CRM_TEAM_FIELD || "Lead_Team__c", v = env.SALESFORCE_API_VERSION || "62.0";
    const auth = tokens(async () => { const { data } = await call(base + "/services/oauth2/token", { method: "POST", form: { grant_type: "client_credentials", client_id: id, client_secret: secret } }, "Salesforce"); return { token: data.access_token, seconds: 1800 }; });
    const api = (path, o) => auth(t => call(`${base}/services/data/v${v}${path}`, { ...o, headers: { authorization: `Bearer ${t}` } }, "Salesforce"));
    return {
      name: "Salesforce",
      check: async () => { const { data } = await api("/sobjects/Lead/describe"); if (!data.fields.some(f => f.name === field)) throw new CrmError(`Lead has no field called ${field}, or this user can't see it.`, true); return `the Lead field "${field}" exists`; },
      async send(m) {
        const email = m.person.email.replace(/[\\']/g, "\\$&");
        const found = email && (await api("/query?q=" + encodeURIComponent(`SELECT Id FROM Lead WHERE Email = '${email}' AND IsConverted = false ORDER BY CreatedDate DESC LIMIT 1`))).data.records[0];
        if (found) return api(`/sobjects/Lead/${found.Id}`, { method: "PATCH", body: { [field]: m.team.crm } });
        await api("/sobjects/Lead", { method: "POST", body: drop({ FirstName: m.person.first, LastName: lastName(m), Email: m.person.email, Phone: m.person.phone, Company: company(m), Website: website(m), Description: note(m), [field]: m.team.crm }) });
      }
    };
  },

  zoho(env) {
    const [id, secret, refresh] = need(env, "ZOHO_CLIENT_ID", "ZOHO_CLIENT_SECRET", "ZOHO_REFRESH_TOKEN");
    const accounts = env.ZOHO_ACCOUNTS_URL ? site(env, "ZOHO_ACCOUNTS_URL") : "https://accounts.zoho.com", field = env.CRM_TEAM_FIELD || "Lead_Team";
    let base = "https://www.zohoapis.com";
    const auth = tokens(async () => {
      const { data } = await call(accounts + "/oauth/v2/token", { method: "POST", form: { grant_type: "refresh_token", client_id: id, client_secret: secret, refresh_token: refresh } }, "Zoho");
      if (!data?.access_token) throw new CrmError(`Zoho refused the sign-in: ${short(data?.error || "no token")}.`); // Zoho answers 200 here even when it says no
      if (data.api_domain) base = data.api_domain; return { token: data.access_token, seconds: data.expires_in || 3600 };
    });
    const api = (path, o) => auth(t => call(`${base}/crm/v8${path}`, { ...o, headers: { authorization: `Zoho-oauthtoken ${t}` } }, "Zoho"));
    const each = ({ data }) => { const r = data?.data?.[0]; if (r?.status !== "success") throw new CrmError(`Zoho: ${short(r?.message || "the record wasn't saved")}${r?.details?.api_name ? ` (${short(r.details.api_name)})` : ""}.`, true); };
    return {
      name: "Zoho CRM",
      check: async () => { const { data } = await api("/settings/fields?module=Leads"); if (!data.fields.some(f => f.api_name === field)) throw new CrmError(`Leads has no field with the API name ${field}.`, true); return `the Leads field "${field}" exists`; },
      async send(m) {
        const found = m.person.email && (await api("/Leads/search?email=" + encodeURIComponent(m.person.email))).data?.data?.[0];
        if (found) return each(await api("/Leads/" + found.id, { method: "PUT", body: { data: [{ [field]: m.team.crm }] } }));
        const record = drop({ First_Name: m.person.first, Last_Name: lastName(m), Email: m.person.email, Phone: m.person.phone, Company: company(m), Website: website(m), Description: note(m), [field]: m.team.crm });
        each(await api("/Leads/upsert", { method: "POST", body: { data: [record], duplicate_check_fields: ["Email"] } }));
      }
    };
  },

  odoo(env) {
    const base = site(env, "ODOO_URL"), [db, key] = need(env, "ODOO_DB", "ODOO_API_KEY"), user = env.ODOO_USER;
    // Odoo 19 has the JSON-2 API. Older versions sign in with a user name, so ODOO_USER picks the older one.
    let uid;
    const rpc = async (service, method, args) => { const { data } = await call(base + "/jsonrpc", { method: "POST", body: { jsonrpc: "2.0", method: "call", id: 1, params: { service, method, args } } }, "Odoo"); if (data?.error) throw new CrmError(`Odoo: ${short(data.error.data?.message || data.error.message)}`, true); return data?.result; };
    const run = async (model, method, args) => {
      if (!user) return (await call(`${base}/json/2/${model}/${method}`, { method: "POST", headers: { authorization: `bearer ${key}`, "x-odoo-database": db }, body: args }, "Odoo")).data;
      uid ||= await rpc("common", "authenticate", [db, user, key, {}]); if (!uid) throw new CrmError("Odoo refused the user name or API key.");
      const { ids, vals, vals_list, ...named } = args;
      return rpc("object", "execute_kw", [db, uid, key, model, method, vals_list ? [vals_list] : ids ? [ids, vals] : [], named]);
    };
    const team = async name => { const t = (await run("crm.team", "search_read", { domain: [["name", "=", name]], fields: ["id"], limit: 1 }))[0]; if (!t) throw new CrmError(`Odoo has no sales team called "${name}".`, true); return t.id; };
    return {
      name: "Odoo",
      check: async teams => { for (const t of teams) await team(t.crm || t.name); return "every team exists as an Odoo sales team"; },
      async send(m) {
        const team_id = await team(m.team.crm);
        const found = m.person.email && (await run("crm.lead", "search_read", { domain: [["email_normalized", "=", m.person.email]], fields: ["id"], order: "create_date desc", limit: 1 }))[0];
        if (found) return run("crm.lead", "write", { ids: [found.id], vals: { team_id } });
        await run("crm.lead", "create", { vals_list: [drop({ name: `${company(m)}, website form`, contact_name: [m.person.first, m.person.last].filter(Boolean).join(" "), partner_name: m.company.name, email_from: m.person.email, phone: m.person.phone, website: website(m), description: note(m).replace(/[&<>]/g, c => `&#${c.charCodeAt(0)};`).replace(/\n/g, "<br>"), team_id })] });
      }
    };
  },

  twenty(env) {
    const base = env.TWENTY_URL ? site(env, "TWENTY_URL") : "https://api.twenty.com", [key] = need(env, "TWENTY_API_KEY"), field = env.CRM_TEAM_FIELD || "leadTeam";
    const api = (path, o) => call(base + "/rest" + path, { ...o, headers: { authorization: `Bearer ${key}` } }, "Twenty");
    return {
      name: "Twenty",
      check: async () => { await api("/people?limit=1"); return "people can be read (the team field itself isn't checked)"; },
      async send(m) {
        const found = m.person.email && (await api("/people?limit=1&filter=" + encodeURIComponent(`emails.primaryEmail[eq]:${JSON.stringify(m.person.email)}`))).data?.data?.people?.[0];
        if (found) return api("/people/" + found.id, { method: "PATCH", body: { [field]: m.team.crm } });
        await api("/people", { method: "POST", body: { name: { firstName: m.person.first, lastName: lastName(m) }, ...(m.person.email && { emails: { primaryEmail: m.person.email } }), [field]: m.team.crm } });
      }
    };
  },

  espocrm(env) {
    const base = site(env, "ESPOCRM_URL"), [key] = need(env, "ESPOCRM_API_KEY"), field = env.CRM_TEAM_FIELD || "leadTeam";
    const api = (path, o) => call(base + "/api/v1" + path, { ...o, headers: { "x-api-key": key, ...o?.headers } }, "EspoCRM");
    const search = p => api("/Lead?searchParams=" + encodeURIComponent(JSON.stringify(p)));
    return {
      name: "EspoCRM",
      check: async () => { await search({ maxSize: 1 }); return "leads can be read (the team field itself isn't checked)"; },
      async send(m) {
        const found = m.person.email && (await search({ maxSize: 1, orderBy: "createdAt", order: "desc", where: [{ type: "equals", attribute: "emailAddress", value: m.person.email }] })).data.list[0];
        if (found) return api("/Lead/" + found.id, { method: "PUT", body: { [field]: m.team.crm } });
        // We just looked, so skip Espo's looser duplicate check, which would block a new person at a known company.
        await api("/Lead", { method: "POST", headers: { "x-skip-duplicate-check": "true" }, body: drop({ firstName: m.person.first, lastName: lastName(m), emailAddress: m.person.email, accountName: company(m), website: website(m), description: note(m), [field]: m.team.crm }) });
      }
    };
  },

  // Any CRM or automation tool with an MCP server. mcp.json says which tool to call and how to fill it in.
  mcp(env) {
    const url = site(env, "MCP_URL") + new URL(env.MCP_URL).search, plan = typeof env.MCP_PLAN === "string" ? parsePlan(env.MCP_PLAN) : env.MCP_PLAN || JSON.parse(readFileSync(env.MCP_FILE || new URL("./mcp.json", import.meta.url), "utf8"));
    if (!plan.tool || typeof plan.arguments !== "object") throw new Error('mcp.json needs "tool" and "arguments".');
    const session = async use => {
      const client = new Client({ name: "lead-router", version: "1.0.0" });
      const transport = new StreamableHTTPClientTransport(new URL(url), env.MCP_TOKEN ? { authProvider: { token: async () => env.MCP_TOKEN } } : {});
      try { await client.connect(transport, { timeout: 20_000 }); return await use(client); }
      catch (e) {
        if (e instanceof CrmError) throw e;
        throw new CrmError(e.name === "UnauthorizedError" || e.status === 401 || /401|unauthorized/i.test(e.message) ? "The MCP server refused the sign-in. It may only allow browser sign-in, which this service can't do." : `MCP server problem: ${short(e.message)}`);
      } finally { await client.close().catch(() => {}); }
    };
    const list = () => session(async c => (await c.listTools()).tools);
    return {
      name: "MCP server", list,
      check: async () => { const t = (await list()).find(t => t.name === plan.tool); if (!t) throw new CrmError(`The server has no tool called ${plan.tool}.`, true); const missing = (t.inputSchema?.required || []).filter(k => !(k in plan.arguments)); if (missing.length) throw new CrmError(`mcp.json is missing required arguments: ${missing.join(", ")}.`, true); return `the tool "${plan.tool}" exists`; },
      send: m => session(async c => {
        const r = await c.callTool({ name: plan.tool, arguments: fill(plan.arguments, m) }, { timeout: 60_000 });
        if (r.isError) throw new CrmError(`The MCP tool said: ${short(r.content?.find(x => x.type === "text")?.text || "it failed")}`, true);
      })
    };
  }
};

// Replaces {{person.email}} and the like. Empty values are left out, so optional arguments stay optional.
export function fill(node, m) {
  const get = path => path.trim().split(".").reduce((o, k) => o != null && Object.hasOwn(Object(o), k) ? o[k] : undefined, m);
  if (typeof node === "string") {
    const whole = node.match(/^\{\{([^{}]+)\}\}$/);
    return whole ? get(whole[1]) : node.replace(/\{\{([^{}]+)\}\}/g, (_, p) => { const v = get(p); return v == null ? "" : typeof v === "object" ? JSON.stringify(v) : v; });
  }
  if (Array.isArray(node)) return node.map(x => fill(x, m));
  if (node && typeof node === "object") return drop(Object.fromEntries(Object.entries(node).map(([k, v]) => [k, fill(v, m)])));
  return node;
}

export const CRM_NAMES = [...Object.keys(CRMS), "webhook"];
export function createCrm(kind, env = process.env) {
  if (!kind || kind === "webhook") return null;
  if (!Object.hasOwn(CRMS, kind)) throw new Error(`CRM must be one of: ${CRM_NAMES.join(", ")}.`);
  return CRMS[kind](env);
}
