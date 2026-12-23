// npm run save-key : saves the HubSpot or Claude key you just copied into .env, without showing it. Mac only.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const key = execFileSync("pbpaste", { encoding: "utf8" }).trim();
const [name, label] = /^pat-[\w-]{20,}$/.test(key) ? ["HUBSPOT_TOKEN", "HubSpot"] : /^sk-ant-[\w-]{20,}$/.test(key) ? ["ANTHROPIC_API_KEY", "Claude"] : [];
if (!name) { console.error("The last thing you copied isn't a HubSpot or Claude key. Click Copy next to the key, then run this again."); process.exit(1); }
const file = new URL(".env", import.meta.url), text = readFileSync(file, "utf8"), line = new RegExp(`^${name}=.*$`, "m");
writeFileSync(file, line.test(text) ? text.replace(line, () => `${name}=${key}`) : `${text.trimEnd()}\n${name}=${key}\n`);
execFileSync("pbcopy", { input: "" });
console.log(`Saved your ${label} key and cleared it from the clipboard.`);
