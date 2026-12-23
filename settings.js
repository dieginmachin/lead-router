import { existsSync, readFileSync } from "node:fs";
import { aiSettings } from "./ai.js";
import { createCrm } from "./crm.js";
import "./logic.js";

const number = (env, key, fallback) => {
  if (!env[key]) return fallback;
  const n = Number(env[key]);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${key} must be a number, 0 or higher.`);
  return n;
};
const link = (env, key) => {
  if (!env[key]) return "";
  const u = new URL(env[key]);
  if (u.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(u.hostname)) throw new Error(`${key} must start with https://`);
  return u.href;
};

export function loadSettings(env = process.env, savedTeams = null) {
  for (const key of ["INTAKE_TOKEN", "ADMIN_PASSWORD"])
    if ((env[key] || "").length < 20) throw new Error(`Set ${key} to a random value of at least 20 characters. "openssl rand -hex 24" makes one.`);
  const file = env.TEAMS_FILE || "teams.json";
  const teams = savedTeams || (existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : globalThis.Router.DEFAULTS);
  const ids = (teams.teams || []).map(t => t.id);
  if (!Array.isArray(teams.teams) || ids.length < 2 || ids.length > 20 || new Set(ids).size !== ids.length || teams.teams.some(t => !/^[a-z][a-z0-9_-]*$/.test(t.id) || !t.name || !t.what || typeof t.naics !== "string") || ids.includes("unsure") || typeof teams.rules !== "string")
    throw new Error(`${file} needs "rules" and at least two teams, each with a unique lowercase id, a name, "what" and "naics".`);
  const kind = (env.CRM || "").toLowerCase(), crm = createCrm(kind, env);
  if (kind === "webhook" && !env.CRM_WEBHOOK_URL) throw new Error("Set CRM_WEBHOOK_URL to use a webhook.");
  const ai = aiSettings(env);
  return {
    teams, crm, ai,
    port: number(env, "PORT", 8080),
    db: env.DB_FILE || "leads.db",
    intakeToken: env.INTAKE_TOKEN,
    adminPassword: env.ADMIN_PASSWORD,
    agentToken: env.AGENT_TOKEN || "",
    websiteField: (env.WEBSITE_FIELD || "").toLowerCase(),
    crmUrl: link(env, "CRM_WEBHOOK_URL"),
    reviewUrl: link(env, "REVIEW_WEBHOOK_URL"),
    signingSecret: env.SIGNING_SECRET || "",
    model: ai.model,
    effort: env.EFFORT || "medium",
    dailyLimit: number(env, "DAILY_LOOKUP_LIMIT", 200),
    keepDays: number(env, "KEEP_DAYS", 90),
    parallel: Math.max(1, number(env, "PARALLEL", 3)),
    tick: 1000, baseDelay: 30_000
  };
}
