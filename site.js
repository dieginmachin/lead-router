// npm run site : rebuilds docs from the app's own files, so the demo is the real interface with made-up storage.
import { copyFileSync, readFileSync, writeFileSync } from "node:fs";
import { PROVIDERS } from "./ai.js";
import { CRM_FORMS, MCP_EXAMPLE } from "./crm.js";
import { footer } from "./footer.mjs";
import { PAGE } from "./page.js";
import "./logic.js";
const here = f => new URL("./" + f, import.meta.url), out = f => here("docs/demo/" + f), read = u => readFileSync(u, "utf8");
for (const f of ["style.css", "ui.js", "import.js", "add.js", "groups.js", "board.js", "design.js", "setup.js", "score.js", "sheet.js", "texture.js", "client.js", "logic.js"]) copyFileSync(here(f), out(f));
const setup = { done: true, ready: true, locked: [], set: [], values: {}, ai: { provider: "claude", model: "claude-haiku-5-5", base: "" }, providers: Object.fromEntries(Object.entries(PROVIDERS).map(([k, p]) => [k, { name: p.name, key: p.key || "", base: p.base || "" }])), crm: "", crms: CRM_FORMS, mcpExample: MCP_EXAMPLE, teams: Router.DEFAULTS, dailyLimit: 200, tokens: { intake: "demo-key", agent: "demo-token" } };
writeFileSync(out("data.js"), `// Built by site.js. Company answers come from our own test runs.\nconst COMPANIES = ${read(out("companies.json")).trim()};\nconst SAMPLE = ${read(here("sample.json")).trim()};\nconst SETUP = ${JSON.stringify(setup)};\n`);
writeFileSync(out("index.html"), PAGE.replace("<title>Lead router</title>", '<title>Lead Router demo</title><meta name="description" content="Try Lead Router in your browser with example companies."><link rel="canonical" href="https://dieginmachin.github.io/lead-router/demo/">').replace('<script src="texture.js">', '<script src="logic.js"></script><script src="data.js"></script><script src="demo.js"></script><script src="texture.js">'));

// The landing page shows parts of the real files.
const row = JSON.parse(read(here("sample.json"))).rows.find(r => r.team && r.result.signals.length > 4), { mask, ...shown } = row.result;
const lines = (s, from, n) => { const all = s.split("\n"), i = all.findIndex(l => l.includes(from)); if (i < 0) throw new Error("Not found: " + from); return all.slice(i, i + n).join("\n"); };
const FILES = [
  ["logic.js", "What each clue is worth, and when a lead sorts itself", (lines(read(here("logic.js")), "const SIGNALS = {", 11) + "\n\n" + lines(read(here("logic.js")), "const ROUTE = ", 1)).replace(/^  /gm, "")],
  ["teams.json", "Your teams, in plain words", JSON.stringify(JSON.parse(read(here("teams.json"))).teams.slice(0, 2), null, 2)],
  ["sample.json", "The 90 sorted companies, with names replaced", JSON.stringify({ team: row.team, result: { ...shown, signals: shown.signals.slice(0, 3) } }, null, 2)],
  ["Dockerfile", "Put it on your own server", read(here("Dockerfile")).trim()],
  ["LICENSE", "MIT: use it, change it, sell with it", read(here("LICENSE")).trim().split("\n").slice(0, 13).join("\n")]
].map(([name, about, code]) => ({ name, about, code }));
writeFileSync(here("docs/files.js"), `// Built by site.js from the files themselves.\nconst FILES = ${JSON.stringify(FILES)};\n`);
for (const f of ["index.html", "guide.html"]) { const u = here("docs/" + f), s = read(u); writeFileSync(u, s.replace(/<footer[\s\S]*<\/footer>/, () => footer({ from: "lead-router", repo: "lead-router" }))); }
console.log("Rebuilt docs.");
