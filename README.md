<h1 align="center">Lead Router</h1>
<p align="center"><b>Sort any list by what companies really do.</b><br>Paste your leads and name your groups. Your AI reads each website, scores the evidence and sorts them.</p>
<p align="center"><a href="https://dieginmachin.github.io/lead-router/">Website</a> · <a href="https://dieginmachin.github.io/lead-router/demo/#sheet=example">See a sorted list</a> · <a href="https://dieginmachin.github.io/lead-router/guide.html">Guide</a></p>
<p align="center"><img src="docs/media/lead-router.jpg" width="900" alt="Lead Router scoring Aya Healthcare 84 for Everything else, with the signals behind it"></p>

---

## Start

You need [Node 24](https://nodejs.org) or newer.

```sh
npx github:dieginmachin/lead-router
```

Your browser opens, and four short screens set up your AI, teams, CRM and first leads. Just looking? Choose **Open a finished example** on the first screen. It needs no AI and no key.

## How it works

1. **Paste.** Websites, work emails or spreadsheet rows.
2. **Score.** Your AI looks for up to nine kinds of signal, such as what the company sells and how it earns. Each one adds points to a possible [NAICS](https://www.census.gov/naics/) industry.
3. **Route.** At 55 points or more, the lead goes to your CRM. Below that, or if the AI and the score disagree, it waits for you.

What a company sells counts six times as much as who it sells to, so a company that staffs hospitals isn't sent to the healthcare team. Click any lead to see the signals behind its score.

## Custom sheets

Inbound leads go to your teams. For any other list, choose **New sheet**, paste the list and say what you want to know, such as "group these fire protection companies by what they do, and show their city and a reason to contact them."

Your AI designs the groups, the columns and the evidence to look for. You can change all of it before anything runs, and change it again later. Each company gets one group with a score, plus an answer in every column. When a website doesn't say, the cell stays empty.

**Your own groups.** Type them, separated by commas or one per line, or click them from a ready-made set such as industries or company size. "Hotels: places to stay" adds a description too. You can skip the AI's design and go straight to checking. **Edit groups** changes them later for free and keeps every answer. Teams for inbound leads work the same way, with plain industry names instead of codes.

**Board or table.** The board has one column per group. Drag a company to move it, or accept the AI's best guess with one click. The bar on top shows each group's share.

**The example.** `sample.json` holds 90 real companies we sorted. Their names and websites are replaced and blurred, and the evidence is reworded. The groups and scores are what Lead Router gave them.

Custom sheets are never sent to your CRM. They need an AI connected in Setup, and don't work through an assistant yet.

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
