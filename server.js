import { spawn } from "node:child_process";
import { createAgent } from "./agent.js";
import { createLookup } from "./ai.js";
import { createApp } from "./app.js";
import { openConfig } from "./config.js";
import { createRouter } from "./router.js";
import { loadSettings } from "./settings.js";
import { openStore } from "./store.js";

let settings, config;
try { config = openConfig(); settings = loadSettings(config.env(), config.teams()); } catch (e) { console.error(e.message); process.exit(1); }
const store = openStore(settings.db);
let made = null, lookup;
// Setup can change the AI while we run, so build the lookup again when its settings change.
const classify = (domain, cfg) => { if (made !== settings.ai) { lookup = createLookup(settings); made = settings.ai; } return lookup(domain, cfg); };
const router = createRouter({ settings, store, classify });
const app = createApp({ settings, store, router, config, agent: createAgent({ settings, store, router }) });
app.requestTimeout = 30_000;
// On your own computer only you can reach it. A host needs HOST=0.0.0.0, which the Dockerfile sets.
const host = process.env.HOST || (process.env.ADMIN_PASSWORD ? undefined : "127.0.0.1");
app.on("error", e => { console.error(e.code === "EADDRINUSE" ? `Port ${settings.port} is in use. Lead Router may already be running. To use another port, start it with PORT=8090.` : e.message); process.exit(1); });
app.listen(settings.port, host, () => {
  const link = `http://localhost:${settings.port}${app.startPath}`;
  console.log(`\nLead Router is running${settings.crm ? `, sending to ${settings.crm.name}` : settings.crmUrl ? ", sending to your webhook" : ""}.\n\nOpen it here:  ${link}\n\nPassword for other browsers: ${process.env.ADMIN_PASSWORD ? "your ADMIN_PASSWORD" : `ADMIN_PASSWORD in ${config.file}`}. Press Ctrl+C to stop.\n`);
  if (process.stdout.isTTY && !process.env.CI && !process.env.NO_OPEN) {
    const [cmd, args] = process.platform === "darwin" ? ["open", [link]] : process.platform === "win32" ? ["cmd", ["/c", "start", "", link]] : ["xdg-open", [link]];
    spawn(cmd, args, { stdio: "ignore", detached: true }).on("error", () => {}).unref();
  }
  router.start();
});
for (const s of ["SIGINT", "SIGTERM"]) process.once(s, async () => { app.close(); app.closeAllConnections(); await router.stop(); store.close(); process.exit(0); });
