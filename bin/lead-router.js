#!/usr/bin/env node
// npx github:dieginmachin/lead-router            starts it
// npx github:dieginmachin/lead-router add x.csv  adds leads to the one that's running
import { mkdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
if (+process.versions.node.split(".")[0] < 24) { console.error(`Lead Router needs Node 24 or newer, and this is ${process.versions.node}. Get it at https://nodejs.org`); process.exit(1); }
const home = process.env.LEAD_ROUTER_HOME || join(homedir(), ".lead-router");
mkdirSync(home, { recursive: true, mode: 0o700 });
process.env.CONFIG_FILE ||= join(home, "config.json");
process.env.DB_FILE ||= join(home, "leads.db");
if (process.argv[2] === "add") await import("../add-cli.js"); else await import("../server.js");
