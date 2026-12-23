// Adds leads from files, words or a pipe to the Lead Router that's running. Shows nothing secret.
import { existsSync, openAsBlob } from "node:fs";
import { basename } from "node:path";
import { openConfig } from "./config.js";
import "./import.js";
const args = process.argv.slice(process.argv.indexOf("add") + 1 || 2), env = openConfig().env();
const base = process.env.LEAD_ROUTER_URL || `http://localhost:${env.PORT || 8080}`;
let text = "";
for (const a of args) text += (existsSync(a) ? await Import.file(new File([await openAsBlob(a)], basename(a))) : a) + "\n";
if (!args.length && !process.stdin.isTTY) for await (const c of process.stdin) text += c;
const { leads, skipped } = Import.read(text);
if (!leads.length) { console.error("No websites or emails found. Try: lead-router add leads.csv   or   lead-router add acme.com jo@example.org"); process.exit(1); }
try {
  const res = await fetch(base + "/api/add", { method: "POST", headers: { "content-type": "application/json", origin: base, authorization: "Basic " + Buffer.from("cli:" + env.ADMIN_PASSWORD).toString("base64") }, body: JSON.stringify({ leads }) }), out = await res.json();
  if (!res.ok) throw new Error(out.error);
  console.log(`Added ${out.added}.${out.already_added ? ` ${out.already_added} were already added today.` : ""}${skipped.length ? ` ${skipped.length} had no website or email.` : ""}`);
} catch (e) { console.error(e.cause ? `Lead Router isn't running at ${base}. Start it first.` : e.message); process.exit(1); }
