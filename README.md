<h1 align="center">Lead Router</h1>
<p align="center"><b>Know what a lead does before you route it.</b><br>Your AI picks up signals about each company, scores every industry it could be, and sends the lead to the right sales team.</p>
<p align="center"><a href="https://dieginmachin.github.io/lead-router/">Website</a> · <a href="https://dieginmachin.github.io/lead-router/demo/">Live demo</a> · <a href="https://dieginmachin.github.io/lead-router/guide.html">Guide</a></p>
<p align="center"><img src="docs/media/lead-router.jpg" width="900" alt="Lead Router scoring Aya Healthcare 84 for Everything else, with the signals behind it"></p>

---

## Start

You need [Node 24](https://nodejs.org) or newer.

```sh
npx github:dieginmachin/lead-router
```

Your browser opens, and four short screens set up your AI, teams, CRM and first leads.

## How it works

1. **Paste.** Websites, work emails or spreadsheet rows.
2. **Score.** Your AI looks for up to nine kinds of signal, such as what the company sells and how it earns. Each one adds points to a possible [NAICS](https://www.census.gov/naics/) industry.
3. **Route.** At 55 points or more, the lead goes to your CRM. Below that, or if the AI and the score disagree, it waits for you.

What a company sells counts six times as much as who it sells to, so a company that staffs hospitals isn't sent to the healthcare team. Click any lead to see the signals behind its score.

## What it connects to

| | |
|---|---|
| **Leads in** | Paste, CSV, Excel, JSON, contact cards, Google Sheets, web forms, Zapier, Make, n8n, a browser button, the terminal, or your AI assistant |
| **AI** | Claude, OpenAI, Gemini, OpenRouter, Ollama, any service that works like OpenAI's, or Claude Code and Cursor over MCP with no key |
| **CRM** | HubSpot, Salesforce, Zoho, Odoo, Twenty, EspoCRM, any webhook, any MCP server with a fixed token, or a CSV download |

**What's been tested for real:** Claude, Ollama and Claude Code for lookups, and HubSpot as the CRM. Since scoring was added, only Claude has been rerun. The rest are tested against stand-ins, so start with one lead and [tell us](https://github.com/dieginmachin/lead-router/issues) if something is off.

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

The code is [MIT](LICENSE). The website's photo and the GoodMeetsGreat logo belong to GoodMeetsGreat, and the AI logos belong to their owners. None of them are covered by it. Open source by [GoodMeetsGreat](https://goodmeetsgreat.com).

## Want help?

Lead Router is made by [GoodMeetsGreat](https://goodmeetsgreat.com), a B2B lead generation agency. Try our [free outbound skills](https://dieginmachin.github.io/gmg-skills/), or [book a call](https://calendio.ai/diego-garza/intro-call?utm_source=lead-router&utm_content=readme) if you want more leads to route.
