<h1 align="center">Lead Router</h1>
<p align="center"><b>Paste your leads. Each one finds its team.</b><br>Your AI looks up what every company sells, then sends the lead to the right sales team in your CRM.</p>
<p align="center"><a href="https://dieginmachin.github.io/lead-router/">Website</a> · <a href="https://dieginmachin.github.io/lead-router/demo/">Live demo</a> · <a href="https://dieginmachin.github.io/lead-router/guide.html">Guide</a></p>
<p align="center"><img src="docs/media/lead-router.jpg" width="900" alt="Lead Router showing leads sorted by team"></p>

---

## Start

You need [Node 24](https://nodejs.org) or newer.

```sh
npx github:dieginmachin/lead-router
```

Your browser opens, and four short screens set up your AI, teams, CRM and first leads.

## How it works

1. **Paste.** Websites, work emails or spreadsheet rows.
2. **Check.** Your AI looks up each company and gives it a [NAICS](https://www.census.gov/naics/) industry code and a team.
3. **Route.** If the code and the team agree, the lead goes to your CRM. If not, it waits for you.

It asks what a company sells, not who it sells to. A company that staffs hospitals isn't sent to the healthcare team.

## What it connects to

| | |
|---|---|
| **Leads in** | Paste, CSV, Excel, JSON, contact cards, Google Sheets, web forms, Zapier, Make, n8n, a browser button, the terminal, or your AI assistant |
| **AI** | Claude, OpenAI, Gemini, OpenRouter, Ollama, any service that works like OpenAI's, or Claude Code and Cursor over MCP with no key |
| **CRM** | HubSpot, Salesforce, Zoho, Odoo, Twenty, EspoCRM, any webhook, any MCP server with a fixed token, or a CSV download |

**What's been tested for real:** Claude, Ollama and Claude Code for lookups, and HubSpot as the CRM. The rest are tested against stand-ins, so start with one lead and [tell us](https://github.com/dieginmachin/lead-router/issues) if something is off.

## Your data

Leads and settings stay on your computer. Your AI provider gets a company's website address and public pages, never names or full email addresses. There's no account and no tracking.

## Run from source

```sh
git clone https://github.com/dieginmachin/lead-router.git
cd lead-router
npm install
npm start
```

- `npm test` runs everything against stand-ins, so it costs nothing.
- `npm run try -- acme.com` prints one decision and sends nothing.
- `npm run site` rebuilds the demo in `docs/demo` after you change the interface.

To put it online, use the `Dockerfile` with a disk at `/data`. The [guide](https://dieginmachin.github.io/lead-router/guide.html#online) has the steps.

## License

[MIT](LICENSE). Open source by [GoodMeetsGreat](https://goodmeetsgreat.com).
