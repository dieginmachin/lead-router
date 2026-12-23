// npm run site : rebuilds docs/demo from the app's own files, so the demo is the real interface with made-up storage.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { PROVIDERS } from "./ai.js";
import { CRM_FORMS, MCP_EXAMPLE } from "./crm.js";
import { PAGE } from "./page.js";
import "./logic.js";
const out = f => new URL("./docs/demo/" + f, import.meta.url);
for (const f of ["style.css", "ui.js", "import.js", "add.js", "setup.js", "score.js", "sheet.js", "texture.js", "client.js", "logic.js"]) copyFileSync(new URL("./" + f, import.meta.url), out(f));
const setup = { done: true, ready: true, locked: [], set: [], values: {}, ai: { provider: "claude", model: "claude-opus-5-6", base: "" }, providers: Object.fromEntries(Object.entries(PROVIDERS).map(([k, p]) => [k, { name: p.name, key: p.key || "", base: p.base || "" }])), crm: "", crms: CRM_FORMS, mcpExample: MCP_EXAMPLE, teams: Router.DEFAULTS, dailyLimit: 200, tokens: { intake: "demo-key", agent: "demo-token" } };
writeFileSync(out("data.js"), `// Built by site.js. Company answers come from our own test runs.\nconst COMPANIES = ${readFileSync(out("companies.json"), "utf8").trim()};\nconst SETUP = ${JSON.stringify(setup)};\n`);
writeFileSync(out("index.html"), PAGE.replace("<title>Lead router</title>", '<title>Lead Router demo</title><meta name="description" content="Try Lead Router in your browser with example companies."><link rel="canonical" href="https://dieginmachin.github.io/lead-router/demo/">').replace('<script src="texture.js">', '<script src="logic.js"></script><script src="data.js"></script><script src="demo.js"></script><script src="texture.js">'));
console.log("Rebuilt docs/demo.");
