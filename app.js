import { createServer } from "node:http";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { ASSETS, PAGE, leadsData } from "./page.js";
import { designSheet } from "./ai.js";
import { setupRoutes } from "./setup-api.js";
import { readSheet } from "./web.js";

const same = (a, b) => timingSafeEqual(createHash("sha256").update(String(a)).digest(), createHash("sha256").update(String(b)).digest());
const LIMIT = 256 * 1024, BIG = 6 * 1024 * 1024;
const THANKS = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Thank you</title><body style="font:20px/1.5 system-ui;max-width:30em;margin:20vh auto;padding:0 24px"><h1>Thank you.</h1><p>We got your message and will be in touch.</p>`;

async function body(req, max = LIMIT) {
  const parts = []; let size = 0;
  for await (const c of req) { size += c.length; if (size > max) throw Object.assign(new Error("too large"), { status: 413 }); parts.push(c); }
  return Buffer.concat(parts);
}
function read(raw, type = "") {
  const text = raw.toString("utf8");
  if (/x-www-form-urlencoded/i.test(type)) return Object.fromEntries(new URLSearchParams(text));
  let v; try { v = JSON.parse(text); } catch { throw Object.assign(new Error("Send JSON or a standard web form."), { status: 400 }); }
  if (!v || typeof v !== "object") throw Object.assign(new Error("Send a JSON object."), { status: 400 });
  return v;
}

export function createApp({ settings, store, router, config = null, agent = null, log = console.log }) {
  // The link printed at startup signs this browser in, so nobody has to copy a password on day one.
  const code = randomBytes(16).toString("hex"), session = () => createHmac("sha256", settings.adminPassword).update("lead-router session").digest("hex");
  const setup = config && setupRoutes({ settings, config, router });
  const server = createServer(async (req, res) => {
    const reply = (status, data, headers = {}) => { res.writeHead(status, { "content-type": "application/json", "cache-control": "no-store", ...headers }); res.end(data === null ? "" : JSON.stringify(data)); };
    try {
      const url = new URL(req.url, "http://x"), at = `${req.method} ${url.pathname}`;
      if (at === "GET /health") return reply(200, { ok: true });

      if (at === "POST /leads") {
        const token = req.headers.authorization?.replace(/^Bearer /i, "") || req.headers["x-api-key"] || url.searchParams.get("key") || "";
        if (!same(token, settings.intakeToken)) { req.resume(); return reply(401, { error: "Wrong or missing intake token." }); }
        const raw = await body(req);
        const out = router.accept(read(raw, req.headers["content-type"]), raw);
        // A plain web form shows its visitor whatever comes back.
        if (/text\/html/.test(req.headers.accept || "") && /x-www-form-urlencoded/i.test(req.headers["content-type"] || "")) { res.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return res.end(THANKS); }
        return reply(202, out);
      }

      if (url.pathname === "/mcp" && agent) {
        const token = req.headers.authorization?.replace(/^Bearer /i, "") || "";
        let from = null; try { from = req.headers.origin && new URL(req.headers.origin).host; } catch { from = "?"; }
        if (from && from !== req.headers.host) { req.resume(); return reply(403, { error: "Not allowed from another website." }); }
        if (!settings.agentToken || !same(token, settings.agentToken)) { req.resume(); return reply(401, { error: "Wrong or missing assistant token." }); }
        return await agent(req, res);
      }

      if (at === "GET /start") {
        if (!same(url.searchParams.get("code") || "", code)) return reply(403, { error: "This link has expired. Use the newest one printed when Lead Router started." });
        res.writeHead(302, { location: "/", "set-cookie": `lead_router=${session()}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000${/https/.test(req.headers["x-forwarded-proto"] || "") ? "; Secure" : ""}`, "cache-control": "no-store", "referrer-policy": "no-referrer" });
        return res.end();
      }

      const asset = req.method === "GET" && Object.hasOwn(ASSETS, url.pathname) && ASSETS[url.pathname];
      if (!asset && !["GET /", "GET /api/leads", "POST /api/assign", "POST /api/resend", "POST /api/add", "POST /api/sheet", "POST /api/design", "POST /api/sheets", "POST /api/sheets/delete", "POST /api/sample"].includes(at) && !setup?.has(at)) { req.resume(); return reply(404, { error: "Not found." }); }
      const password = Buffer.from((req.headers.authorization || "").replace(/^Basic /i, ""), "base64").toString().split(":").slice(1).join(":");
      const cookie = (req.headers.cookie || "").match(/(?:^|;\s*)lead_router=([\da-f]{64})/)?.[1] || "";
      if (!same(cookie, session()) && !same(password, settings.adminPassword)) { req.resume(); return reply(401, { error: "Password needed." }, { "www-authenticate": 'Basic realm="Lead router"' }); }
      if (asset || at === "GET /") {
        res.writeHead(200, { "content-type": (asset ? asset[0] : "text/html") + "; charset=utf-8", "cache-control": "no-cache", "x-content-type-options": "nosniff", "referrer-policy": "same-origin", "content-security-policy": "default-src 'none'; script-src 'self'; connect-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; form-action 'none'; frame-ancestors 'none'; base-uri 'none'" });
        return res.end(asset ? asset[1] : PAGE);
      }
      if (at === "GET /api/setup" && setup) return reply(200, setup.get());
      if (at === "GET /api/leads") return reply(200, leadsData({ store, settings, router, sheet: url.searchParams.get("sheet") || "", status: router.status() }));
      // Browsers attach the password to any site's request, so accept only changes made from this page.
      let from = ""; try { from = new URL(req.headers.origin).host; } catch {}
      if (from !== req.headers.host) { req.resume(); return reply(403, { error: "Open the review page and try again." }); }
      const data = read(await body(req, ["POST /api/add", "POST /api/sheets"].includes(at) ? BIG : LIMIT), "application/json");
      if (at === "POST /api/sheet") { try { return reply(200, { text: await readSheet(data.url) }); } catch (e) { return reply(400, { error: e.message }); } }
      if (at === "POST /api/design") { try { return reply(200, await designSheet(settings, { ...data, now: data.sheet ? router.plan(String(data.sheet)) : null })); } catch (e) { return reply(400, { error: e.message }); } }
      if (at === "POST /api/sample") return reply(200, { id: router.addSample() });
      if (at === "POST /api/sheets") {
        let cfg; try { cfg = globalThis.Router.cleanPlan(data.plan, undefined, data.id ? router.plan(String(data.id)) : null); } catch (e) { return reply(400, { error: e.message }); }
        if (!data.id) return reply(200, { id: router.addSheet(cfg) });
        if (router.plan(String(data.id))?.sample) { cfg.sample = true; data.keep = true; } // the example has nothing to look up
        return (data.keep ? router.editSheet : router.changeSheet)(String(data.id), cfg) ? reply(200, { id: data.id }) : reply(404, { error: "That sheet no longer exists." });
      }
      if (at === "POST /api/sheets/delete") return router.dropSheet(String(data.id || "")) ? reply(200, { ok: true }) : reply(404, { error: "That sheet no longer exists." });
      if (at === "POST /api/add") {
        const sheet = String(data.sheet || ""); if (!router.plan(sheet)) return reply(404, { error: "That sheet no longer exists." });
        if (router.plan(sheet).sample) return reply(400, { error: "This is the example sheet. Choose New sheet to check your own list." });
        const list = Array.isArray(data.leads) ? data.leads.filter(l => l && typeof l === "object" && !Array.isArray(l)) : [];
        if (!list.length) return reply(400, { error: "No leads were sent." });
        if (list.length > 5000) return reply(400, { error: "Add up to 5,000 leads at a time." });
        return reply(200, router.addMany(list, "paste", sheet));
      }
      if (setup?.has(at)) { try { return reply(200, await setup.post(at, data)); } catch (e) { return reply(400, { error: e.message }); } }
      const ids = Array.isArray(data.ids) ? data.ids.slice(0, 2000).map(String) : [];
      const changed = ids.filter(id => at === "POST /api/assign" ? router.assign(id, String(data.team)) : router.resend(id)).length;
      return changed ? reply(200, { changed }) : reply(404, { error: "Those leads or that team no longer exist." });
    } catch (e) {
      if (!e.status) log(`Request error: ${e.stack}`);
      if (!res.headersSent) reply(e.status || 500, { error: e.status ? e.message : "Something went wrong." }, { connection: "close" });
    }
  });
  server.startPath = `/start?code=${code}`;
  return server;
}
