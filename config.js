// Settings saved from the setup screens. Anything set in the environment or .env wins and can't be changed from the page.
import { randomBytes } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { AI_KEYS } from "./ai.js";
import { CRM_FORMS } from "./crm.js";

export const SECRET = /KEY|TOKEN|SECRET|PASSWORD/;
export const EDITABLE = new Set([...AI_KEYS, "CRM", "CRM_TEAM_FIELD", "DAILY_LOOKUP_LIMIT", ...Object.values(CRM_FORMS).flatMap(c => c.fields.map(f => f.key))]);

export function openConfig(env = process.env) {
  const file = resolve(env.CONFIG_FILE || "config.json");
  let saved = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
  saved.env ||= {};
  const given = Object.fromEntries(Object.entries(env).filter(([, v]) => v)); // an empty line in .env means "not set"
  const write = next => {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file + ".tmp", JSON.stringify(next, null, 2), { mode: 0o600 }); renameSync(file + ".tmp", file); saved = next;
  };
  const fresh = ["ADMIN_PASSWORD", "INTAKE_TOKEN", "AGENT_TOKEN"].filter(k => !given[k] && !saved.env[k]);
  if (fresh.length) write({ ...saved, env: { ...saved.env, ...Object.fromEntries(fresh.map(k => [k, randomBytes(24).toString("hex")])) } });

  // Applies changes to a copy, so they can be tested before they are saved.
  function change(patch = {}) {
    const next = { ...saved, env: { ...saved.env } };
    const was = k => given[k] ?? saved.env[k] ?? "";
    for (const [k, v] of Object.entries(patch.env || {})) {
      if (!EDITABLE.has(k) || typeof v !== "string" || v.length > 20_000) throw new Error(`${k} can't be changed here.`);
      if (given[k] && v !== given[k] && !(SECRET.test(k) && !v)) throw new Error(`${k} is set in .env, so change it there.`);
      if (SECRET.test(k) && !v) continue; // a blank secret keeps the saved one
      next.env[k] = v.trim();
    }
    // A key belongs to one service. Never send it to another one because the choice changed.
    const p = patch.env || {};
    if (!p.AI_API_KEY && ["AI_PROVIDER", "AI_BASE_URL"].some(k => k in p && p[k].trim() !== was(k))) delete next.env.AI_API_KEY;
    if (patch.teams) next.teams = patch.teams;
    if (patch.done) next.done = true;
    return next;
  }
  const merged = s => ({ ...s.env, ...given });
  return {
    file, change, write, merged,
    env: () => merged(saved), teams: () => saved.teams, done: () => !!saved.done, locked: () => [...EDITABLE].filter(k => given[k])
  };
}
