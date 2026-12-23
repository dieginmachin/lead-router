// Built by site.js. Company answers come from our own test runs.
const COMPANIES = {
 "davita.com": {
  "company": "DaVita Inc. (DaVita Kidney Care)",
  "sells": "Kidney dialysis treatment and related kidney care to patients with kidney disease.",
  "naics": "621492",
  "naics_title": "Kidney Dialysis Centers",
  "confidence": "high",
  "reason": "DaVita delivers dialysis and kidney care directly to patients, which is healthcare delivery.",
  "sources": [
   "https://davita.com"
  ],
  "team": "health"
 },
 "lincolnelectric.com": {
  "company": "Lincoln Electric",
  "sells": "Welding and cutting equipment, filler metals and automation for industrial and individual users",
  "naics": "333992",
  "naics_title": "Welding and Soldering Equipment Manufacturing",
  "confidence": "high",
  "reason": "Lincoln Electric sells physical welding, cutting and automation products under its own brand, which makes it a manufacturer.",
  "sources": [
   "https://lincolnelectric.com"
  ],
  "team": "mfg"
 },
 "basecamp.com": {
  "company": "37signals LLC (Basecamp)",
  "sells": "Project management and team collaboration software to businesses and non-profits",
  "naics": "513210",
  "naics_title": "Software Publishers",
  "confidence": "high",
  "reason": "It sells its own subscription software, and software companies belong to Everything else.",
  "sources": [
   "https://basecamp.com"
  ],
  "team": "other"
 },
 "regions.com": {
  "company": "Regions Bank (Regions Financial Corporation)",
  "sells": "Banking, loans, mortgages and wealth services to consumers and businesses",
  "naics": "522110",
  "naics_title": "Commercial Banking",
  "confidence": "high",
  "reason": "Regions is an FDIC-insured bank that sells its own deposit, lending and card products, which is financial services.",
  "sources": [
   "https://regions.com"
  ],
  "team": "finance"
 },
 "travelbank.com": {
  "company": "TravelBank (Travelator, Inc., a U.S. Bank company)",
  "sells": "Corporate travel and expense management software to businesses",
  "naics": "513210",
  "naics_title": "Software Publishers",
  "confidence": "high",
  "reason": "It mainly sells software, and although U.S. Bank owns it, the site shows no financial products of its own.",
  "sources": [
   "https://travelbank.com"
  ],
  "team": "other"
 },
 "crd.com": {
  "company": "Charles River Development (a State Street company)",
  "sells": "Cloud-based investment management software and services to asset managers, wealth managers, insurers",
  "naics": "513210",
  "naics_title": "Software Publishers",
  "confidence": "high",
  "reason": "Its main product is investment management software, and a bank-owned technology business selling software counts as Everything else.",
  "sources": [
   "https://www.crd.com/"
  ],
  "team": "other"
 },
 "crosscountryhealthcare.com": {
  "company": "Cross Country Healthcare, Inc.",
  "sells": "Temporary and permanent healthcare staffing and workforce solutions to hospitals and health systems.",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "confidence": "high",
  "reason": "It is a staffing firm serving healthcare providers, and the house rules put staffing sold to hospitals under Everything else.",
  "sources": [
   "https://crosscountryhealthcare.com",
   "https://www.choicepartners.org/vendors/cross-country-healthcare-staffing-services-2",
   "https://tracxn.com/d/companies/cross-country-healthcare/__9ZVyWkcBOxRM0yhAsXZeH_GgaULFhZ4AGotHSaH-OLU"
  ],
  "team": "other"
 },
 "ayahealthcare.com": {
  "company": "Aya Healthcare",
  "sells": "Healthcare staffing and workforce software to hospitals and health systems",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "confidence": "high",
  "reason": "It mainly supplies temporary clinicians to healthcare organizations, and staffing sold to hospitals counts as Everything else.",
  "sources": [
   "https://ayahealthcare.com"
  ],
  "team": "other"
 },
 "medtronic.com": {
  "company": "Medtronic plc",
  "sells": "Medical devices (cardiac, neuro, spine, diabetes, surgical) sold to hospitals and clinicians",
  "naics": "339112",
  "naics_title": "Surgical and Medical Instrument Manufacturing",
  "confidence": "high",
  "reason": "Medtronic designs and manufactures medical devices under its own brand, which counts as manufacturing and not healthcare delivery.",
  "sources": [
   "https://www.medtronic.com/en-us/our-company/key-facts.html",
   "https://www.medtronic.com/in-en/healthcare-professionals/products.html"
  ],
  "team": "mfg"
 },
 "capitalone.com": {
  "company": "Capital One Financial Corporation",
  "sells": "Credit cards, checking and savings accounts, auto loans, and commercial banking to consumers and businesses",
  "naics": "522110",
  "naics_title": "Commercial Banking",
  "confidence": "high",
  "reason": "Capital One is a bank holding company whose main revenue is lending and deposit-taking, with credit cards as its largest product, so it sells financial products.",
  "sources": [
   "https://www.capitalone.com/credit-cards/benefits-guide",
   "https://capitalone.com/about/corporate-citizenship/",
   "https://ebsco.com/research-starters/business-and-management/capital-one-financial-corporation"
  ],
  "team": "finance"
 },
 "wepay.com": {
  "company": "WePay (a JPMorgan Chase company)",
  "sells": "Payment processing and payment facilitation APIs sold to software platforms and their merchants",
  "naics": "522320",
  "naics_title": "Financial Transactions Processing, Reserve, and Clearinghouse Activities",
  "confidence": "high",
  "reason": "WePay processes card payments and moves money for platforms as a Chase subsidiary, which makes it a payment processor.",
  "sources": [
   "https://media.chase.com/news/wepay-officially-becomes-a-chase-company",
   "https://techcrunch.com/2017/12/04/chase-closes-wepay-acquisition-a-deal-valued-up-to-400m",
   "https://integratedpayments.chase.com/terms-of-service-us"
  ],
  "team": "finance"
 },
 "amnhealthcare.com": {
  "company": "AMN Healthcare Services, Inc.",
  "sells": "Temporary clinician staffing, workforce solutions and technology sold to hospitals and healthcare organizations",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "confidence": "high",
  "reason": "AMN's main revenue is temporary healthcare staffing and workforce services sold to providers, and under the house rules staffing sold to hospitals is Everything else, not Healthcare.",
  "sources": [
   "https://www.amnhealthcare.com/about-amn-healthcare/",
   "https://ir.amnhealthcare.com/node/18266/html",
   "https://amnhealthcare.com/jobs/"
  ],
  "team": "other"
 },
 "mayoclinic.org": {
  "company": "Mayo Clinic",
  "sells": "Hospital-based specialty medical care and diagnosis to patients, including in-person, virtual and urgent care.",
  "naics": "622110",
  "naics_title": "General Medical and Surgical Hospitals",
  "confidence": "high",
  "reason": "Mayo Clinic delivers patient care through its clinics and hospitals, which is healthcare delivery.",
  "sources": [
   "https://www.mayoclinic.org/patient-centered-care",
   "https://www.mayoclinic.org/patient-centered-care/what-makes-mayo-clinic-different",
   "https://www.mayoclinic.org/appointments/faq"
  ],
  "team": "health"
 },
 "epic.com": {
  "company": "Epic Systems Corporation",
  "sells": "Electronic health record and related software to hospitals, clinics, and other care providers",
  "naics": "513210",
  "naics_title": "Software Publishers",
  "confidence": "high",
  "reason": "Epic's revenue comes from licensing healthcare software, and the house rules put software sold to hospitals under Everything else, not Healthcare.",
  "sources": [
   "https://www.epic.com/about/",
   "https://www.epic.com/software/",
   "https://www.epic.com/"
  ],
  "team": "other"
 },
 "grainger.com": {
  "company": "W.W. Grainger, Inc.",
  "sells": "Maintenance, repair and operating (MRO) industrial supplies distributed to businesses and institutions",
  "naics": "423840",
  "naics_title": "Industrial Supplies Merchant Wholesalers",
  "confidence": "high",
  "reason": "Grainger is a distributor that resells other makers' industrial supplies rather than manufacturing them, so it falls under Everything else.",
  "sources": [
   "https://en.wikipedia.com/wiki/W.W._Grainger",
   "https://www.wikiwand.com/en/articles/W.W._Grainger",
   "https://umbrex.com/?p=280830"
  ],
  "team": "other"
 },
 "zocdoc.com": {
  "company": "Zocdoc",
  "sells": "Online appointment-booking marketplace; providers pay fees to list and get patient bookings.",
  "naics": "519290",
  "naics_title": "Web Search Portals, Libraries, Archives, and Other Information Services",
  "confidence": "medium",
  "reason": "Zocdoc sells a software and marketplace platform to healthcare providers and does not deliver care, so it falls under Everything else.",
  "sources": [
   "https://www.zocdoc.com/about/ai-llm-info/",
   "https://www.zocdoc.com/about/?p=411",
   "https://www.zocdoc.com/provider-help/en/articles/8712673-what-is-zocdoc"
  ],
  "team": "other"
 },
 "haascnc.com": {
  "company": "Haas Automation, Inc.",
  "sells": "CNC machining centers, turning centers and rotary products, sold to machine shops through distributors",
  "naics": "333517",
  "naics_title": "Machine Tool Manufacturing",
  "confidence": "high",
  "reason": "Haas builds its own CNC machine tools and controls in its own plants and sells them under its own brand.",
  "sources": [
   "https://haascnc.com/",
   "https://wikipedia.com/wiki/Haas_Automation",
   "https://www.haascnc.com/machines/vertical-mills/pocket-mill.html"
  ],
  "team": "mfg"
 }
};
const SETUP = {"done":true,"ready":true,"locked":[],"set":[],"values":{},"ai":{"provider":"claude","model":"claude-opus-5-6","base":""},"providers":{"claude":{"name":"Claude","key":"ANTHROPIC_API_KEY","base":""},"openai":{"name":"OpenAI","key":"AI_API_KEY","base":"https://api.openai.com/v1"},"gemini":{"name":"Gemini","key":"AI_API_KEY","base":"https://generativelanguage.googleapis.com/v1beta/openai"},"openrouter":{"name":"OpenRouter","key":"AI_API_KEY","base":"https://openrouter.ai/api/v1"},"ollama":{"name":"Ollama","key":"","base":"http://localhost:11434/v1"},"custom":{"name":"Your AI server","key":"AI_API_KEY","base":""},"assistant":{"name":"Your AI assistant","key":"","base":""}},"crm":"","crms":{"hubspot":{"name":"HubSpot","fields":[{"key":"HUBSPOT_TOKEN","label":"Service key","hint":"","optional":false}],"once":"In HubSpot: Development > Keys > Service keys > Create service key. Add the scopes crm.objects.contacts.read, crm.objects.contacts.write, crm.schemas.contacts.read and crm.schemas.contacts.write.","canCreate":true},"salesforce":{"name":"Salesforce","fields":[{"key":"SALESFORCE_URL","label":"Your Salesforce address","hint":"https://yourcompany.my.salesforce.com","optional":false},{"key":"SALESFORCE_CLIENT_ID","label":"Client ID","hint":"","optional":false},{"key":"SALESFORCE_CLIENT_SECRET","label":"Client secret","hint":"","optional":false}],"once":"Create an External Client App with the Client Credentials Flow on and a Run As user who can edit Leads. Add a Lead text field called Lead_Team__c."},"zoho":{"name":"Zoho CRM","fields":[{"key":"ZOHO_CLIENT_ID","label":"Client ID","hint":"","optional":false},{"key":"ZOHO_CLIENT_SECRET","label":"Client secret","hint":"","optional":false},{"key":"ZOHO_REFRESH_TOKEN","label":"Refresh token","hint":"","optional":false},{"key":"ZOHO_ACCOUNTS_URL","label":"Accounts address, outside the US","hint":"https://accounts.zoho.eu","optional":true}],"once":"Create a Self Client with the scopes ZohoCRM.modules.leads.ALL, ZohoCRM.settings.fields.READ and ZohoSearch.securesearch.READ. Add a Leads text field with the API name Lead_Team."},"odoo":{"name":"Odoo","fields":[{"key":"ODOO_URL","label":"Your Odoo address","hint":"https://yourcompany.odoo.com","optional":false},{"key":"ODOO_DB","label":"Database name","hint":"","optional":false},{"key":"ODOO_API_KEY","label":"API key","hint":"","optional":false},{"key":"ODOO_USER","label":"Login email, for Odoo 18 or older","hint":"","optional":true}],"once":"Create one sales team for each of your teams, with the same names. Odoo's API needs a Custom plan."},"twenty":{"name":"Twenty","fields":[{"key":"TWENTY_API_KEY","label":"API key","hint":"","optional":false},{"key":"TWENTY_URL","label":"Your address, if you host it","hint":"","optional":true}],"once":"Add a text field called leadTeam to People."},"espocrm":{"name":"EspoCRM","fields":[{"key":"ESPOCRM_URL","label":"Your EspoCRM address","hint":"","optional":false},{"key":"ESPOCRM_API_KEY","label":"API key","hint":"","optional":false}],"once":"Create an API user who can read, create and edit Leads. Add a varchar field called leadTeam to Lead."},"webhook":{"name":"Zapier, Make, n8n or your code","fields":[{"key":"CRM_WEBHOOK_URL","label":"Webhook address","hint":"https://hooks.zapier.com/...","optional":false},{"key":"SIGNING_SECRET","label":"Signing secret","hint":"","optional":true}],"once":"Create a webhook trigger there and paste its address here. Each routed lead is sent to it as JSON."},"mcp":{"name":"Any MCP server","fields":[{"key":"MCP_URL","label":"Server address","hint":"https://example.com/mcp","optional":false},{"key":"MCP_TOKEN","label":"Token","hint":"","optional":true},{"key":"MCP_PLAN","label":"Tool to call, as JSON","hint":"","optional":false}],"once":"The server must accept a fixed token. Pick a tool that updates existing records, so retries don't add copies."}},"mcpExample":"{\n  \"tool\": \"create_lead\",\n  \"arguments\": {\n    \"email\": \"{{person.email}}\",\n    \"name\": \"{{person.first}} {{person.last}}\",\n    \"company\": \"{{company.name}}\",\n    \"website\": \"{{company.domain}}\",\n    \"team\": \"{{team.name}}\",\n    \"notes\": \"{{company.reason}}\"\n  }\n}","teams":{"teams":[{"id":"health","name":"Healthcare","naics":"62","what":"Delivers care to patients: hospitals, clinics, physician and dental groups, home health, labs, senior care."},{"id":"finance","name":"Financial services","naics":"52","what":"Sells financial products or moves money: banks, lenders, insurers, asset managers, brokers, payment processors."},{"id":"mfg","name":"Manufacturing","naics":"31, 32, 33","what":"Makes physical goods in its own plants or under its own brand, including medical devices and drugs."},{"id":"other","name":"Everything else","naics":"","what":"Any company that fits none of the others, including staffing, software, consulting, retail and distribution."}],"rules":"Staffing, software, billing or marketing sold to hospitals is Everything else, not Healthcare.\nA bank's technology subsidiary is Everything else, unless it sells financial products itself."},"dailyLimit":200,"tokens":{"intake":"demo-key","agent":"demo-token"}};
