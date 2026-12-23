import { DatabaseSync } from "node:sqlite";

export function openStore(file) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000; PRAGMA foreign_keys=ON;
    CREATE TABLE IF NOT EXISTS leads(
      id TEXT PRIMARY KEY, created INTEGER NOT NULL, hash TEXT NOT NULL, domain TEXT, payload TEXT NOT NULL,
      state TEXT NOT NULL, team TEXT, manual INTEGER NOT NULL DEFAULT 0, why TEXT, result TEXT, web INTEGER, cost REAL,
      looked_up INTEGER, rules TEXT, tries INTEGER NOT NULL DEFAULT 0, next INTEGER NOT NULL DEFAULT 0);
    CREATE INDEX IF NOT EXISTS leads_state ON leads(state, next);
    CREATE INDEX IF NOT EXISTS leads_hash ON leads(hash, created);
    CREATE INDEX IF NOT EXISTS leads_domain ON leads(domain, looked_up);
    CREATE TABLE IF NOT EXISTS sends(
      id TEXT PRIMARY KEY, lead TEXT NOT NULL REFERENCES leads(id) ON DELETE CASCADE, target TEXT NOT NULL, body TEXT NOT NULL,
      state TEXT NOT NULL DEFAULT 'waiting', tries INTEGER NOT NULL DEFAULT 0, next INTEGER NOT NULL DEFAULT 0, error TEXT, created INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS sends_state ON sends(state, next);`);
  try { db.exec("ALTER TABLE leads ADD COLUMN source TEXT NOT NULL DEFAULT 'form'"); } catch {} // already there
  try { db.exec("ALTER TABLE leads ADD COLUMN sheet TEXT NOT NULL DEFAULT ''"); } catch {}
  db.exec("CREATE TABLE IF NOT EXISTS sheets(id TEXT PRIMARY KEY, plan TEXT NOT NULL, created INTEGER NOT NULL); CREATE INDEX IF NOT EXISTS leads_sheet ON leads(sheet, created);");
  const cache = new Map();
  const q = sql => cache.get(sql) || cache.set(sql, db.prepare(sql)).get(sql);
  return {
    run: (sql, ...a) => q(sql).run(...a), get: (sql, ...a) => q(sql).get(...a), all: (sql, ...a) => q(sql).all(...a),
    tx(fn) { db.exec("BEGIN IMMEDIATE"); try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; } },
    close: () => db.close()
  };
}
