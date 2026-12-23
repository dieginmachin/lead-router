// Built by site.js. Company answers come from our own test runs.
const COMPANIES = {
 "davita.com": {
  "company": "DaVita",
  "sells": "Outpatient dialysis treatment and kidney care services for patients with chronic and end-stage kidney disease",
  "naics": "621492",
  "naics_title": "Kidney Dialysis Centers",
  "industries": [
   {
    "naics": "621492",
    "title": "Kidney Dialysis Centers"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Homepage says DaVita delivers dialysis services and kidney health education",
    "naics": "621492",
    "strength": "strong",
    "source": "https://davita.com/"
   },
   {
    "kind": "sells",
    "fact": "Offers dialysis at home, dialysis at a center, transplant, or comfort-focused care",
    "naics": "621492",
    "strength": "some",
    "source": "https://davita.com/"
   },
   {
    "kind": "self",
    "fact": "Self-description: supports people managing chronic and end-stage kidney disease",
    "naics": "621492",
    "strength": "strong",
    "source": "https://davita.com/"
   },
   {
    "kind": "listed",
    "fact": "LinkedIn lists industry as Hospitals and Health Care, specialty kidney care and dialysis",
    "naics": "621492",
    "strength": "some",
    "source": "https://www.linkedin.com/company/davita"
   },
   {
    "kind": "customers",
    "fact": "Offers outsourced dialysis and discharge planning services to hospitals",
    "naics": "622110",
    "strength": "some",
    "source": "https://davita.com/about/contact-us/"
   }
  ],
  "confidence": "high",
  "reason": "The company runs dialysis treatment for kidney patients, which is patient care delivered through its own centers, so it belongs to Healthcare.",
  "sources": [
   "https://davita.com/",
   "https://davita.com/about/contact-us/",
   "https://www.linkedin.com/company/davita",
   "https://network.davita.com/main/about/"
  ],
  "team": "health"
 },
 "lincolnelectric.com": {
  "company": "Lincoln Electric",
  "sells": "Arc welding equipment, consumables, automation and fume control to manufacturers and fabricators.",
  "naics": "333992",
  "naics_title": "Welding and Soldering Equipment Manufacturing",
  "industries": [
   {
    "naics": "333992",
    "title": "Welding and Soldering Equipment Manufacturing"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Sells welders, welding wire, cutting equipment, robotic systems and fume control products",
    "naics": "333992",
    "strength": "strong",
    "source": "https://www.lincolnelectric.com/en-CA/Products"
   },
   {
    "kind": "self",
    "fact": "Describes itself as world leader in designing and manufacturing arc welding products",
    "naics": "333992",
    "strength": "strong",
    "source": "https://www.lincolnelectric.com/en/?locale=1033Work"
   },
   {
    "kind": "money",
    "fact": "Equipment rebates advertised, up to $1200 off select machines",
    "naics": "333992",
    "strength": "some",
    "source": "https://lincolnelectric.com"
   },
   {
    "kind": "listed",
    "fact": "LinkedIn lists it as a public company with welding consumables and equipment specialties",
    "naics": "333992",
    "strength": "some",
    "source": "https://www.linkedin.com/company/lincoln-electric"
   },
   {
    "kind": "sites",
    "fact": "Operates ARC facilities with spaces to demonstrate and test welding and cutting",
    "naics": "333992",
    "strength": "weak",
    "source": "https://www.lincolnelectric.com/en-gb/"
   }
  ],
  "confidence": "high",
  "reason": "The company makes and sells its own branded welding equipment and consumables, which is manufacturing.",
  "sources": [
   "https://lincolnelectric.com",
   "https://www.lincolnelectric.com/en/?locale=1033Work",
   "https://www.lincolnelectric.com/en-CA/Products",
   "https://www.lincolnelectric.com/en-gb/",
   "https://www.linkedin.com/company/lincoln-electric",
   "https://en.wikipedia.org/wiki/Lincoln_Electric"
  ],
  "team": "mfg"
 },
 "basecamp.com": {
  "company": "37signals",
  "sells": "Basecamp project management software for teams and businesses in any industry.",
  "naics": "511210",
  "naics_title": "Software Publishers",
  "industries": [
   {
    "naics": "511210",
    "title": "Software Publishers"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Sells Basecamp, a project management and team collaboration software platform",
    "naics": "511210",
    "strength": "strong",
    "source": "https://basecamp.com"
   },
   {
    "kind": "self",
    "fact": "Homepage describes Basecamp as one place to manage projects and work with clients",
    "naics": "511210",
    "strength": "strong",
    "source": "https://basecamp.com"
   },
   {
    "kind": "money",
    "fact": "Offers free trial and pricing plans, described as affordable for small and medium businesses",
    "naics": "511210",
    "strength": "some",
    "source": "https://basecamp.com"
   },
   {
    "kind": "customers",
    "fact": "Says Basecamp is used across every industry, by nearly a million teams and organizations",
    "naics": "511210",
    "strength": "some",
    "source": "https://basecamp.com"
   },
   {
    "kind": "listed",
    "fact": "Wikipedia describes 37signals as an American web software company behind Basecamp",
    "naics": "511210",
    "strength": "strong",
    "source": "https://en.wikipedia.org/wiki/37signals"
   },
   {
    "kind": "listed",
    "fact": "Software review sites list Basecamp as a cloud SaaS project-management platform",
    "naics": "511210",
    "strength": "strong",
    "source": "https://techshark.io/tools/basecamp/"
   }
  ],
  "confidence": "high",
  "reason": "The domain belongs to 37signals, which sells project management software, and software publishers fall under Everything else.",
  "sources": [
   "https://basecamp.com",
   "https://en.wikipedia.org/wiki/37signals",
   "https://techshark.io/tools/basecamp/",
   "https://www.linkedin.com/products/37signals-basecamp/"
  ],
  "team": "other"
 },
 "regions.com": {
  "company": "Regions Financial",
  "sells": "Checking, savings, credit cards, mortgages, loans and wealth services for consumers and businesses.",
  "naics": "522110",
  "naics_title": "Commercial Banking",
  "industries": [
   {
    "naics": "522110",
    "title": "Commercial Banking"
   },
   {
    "naics": "523920",
    "title": "Portfolio Management"
   },
   {
    "naics": "522292",
    "title": "Real Estate Credit"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers checking, savings, credit cards, mortgages and home equity products",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.regions.com/personal-banking"
   },
   {
    "kind": "money",
    "fact": "Monthly checking fees avoidable with qualifying direct deposit",
    "naics": "522110",
    "strength": "some",
    "source": "https://www.regions.com/personal-banking"
   },
   {
    "kind": "self",
    "fact": "Full-service provider of consumer and commercial banking services",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.regions.com/about-regions"
   },
   {
    "kind": "license",
    "fact": "Deposits are FDIC-insured; member FDIC",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.regions.com/personal-banking"
   },
   {
    "kind": "sites",
    "fact": "Operates about 1,200 branches where customers can bank in person",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.regions.com/personal-banking"
   },
   {
    "kind": "sells",
    "fact": "Offers wealth management products and services",
    "naics": "523920",
    "strength": "some",
    "source": "https://www.regions.com/about-regions"
   },
   {
    "kind": "license",
    "fact": "Footer shows NMLS 174490 identifier, a mortgage licensing registry number",
    "naics": "522292",
    "strength": "weak",
    "source": "https://www.regions.com/about-regions"
   }
  ],
  "confidence": "high",
  "reason": "The domain belongs to a bank that sells deposit accounts, loans and wealth products, which is financial services.",
  "sources": [
   "https://regions.com",
   "https://www.regions.com/personal-banking",
   "https://www.regions.com/about-regions"
  ],
  "team": "finance"
 },
 "travelbank.com": {
  "company": "TravelBank",
  "sells": "Corporate travel booking and expense management software for businesses, sold to companies.",
  "naics": "511210",
  "naics_title": "Software Publishers",
  "industries": [
   {
    "naics": "511210",
    "title": "Software Publishers"
   },
   {
    "naics": "561510",
    "title": "Travel Agencies"
   },
   {
    "naics": "551111",
    "title": "Offices of Bank Holding Companies"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "All-in-one travel and expense management software platform",
    "naics": "511210",
    "strength": "strong",
    "source": "https://travelbank.com/products/travel-and-expense-management-software"
   },
   {
    "kind": "sells",
    "fact": "Books corporate flights, hotels and cars for business travelers",
    "naics": "561510",
    "strength": "some",
    "source": "https://travelbank.com/products/corporate-travel-platform"
   },
   {
    "kind": "self",
    "fact": "Describes itself as a business travel and expense app",
    "naics": "511210",
    "strength": "strong",
    "source": "https://travelbank.com/employees"
   },
   {
    "kind": "money",
    "fact": "Offers affordable and transparent pricing for companies and agent support",
    "naics": "511210",
    "strength": "some",
    "source": "https://travelbank.com/employees"
   },
   {
    "kind": "license",
    "fact": "Fully ARC/IATA-accredited travel management company acting as agent of record",
    "naics": "561510",
    "strength": "strong",
    "source": "https://travelbank.com/employees"
   },
   {
    "kind": "owner",
    "fact": "Acquired by U.S. Bancorp, which joins the U.S. Bank family",
    "naics": "551111",
    "strength": "strong",
    "source": "https://travelbank.com/whats-new"
   }
  ],
  "confidence": "medium",
  "reason": "It sells travel and expense software and agency booking to businesses, not healthcare, financial products, or manufactured goods, so it falls under Everything else.",
  "sources": [
   "https://travelbank.com",
   "https://travelbank.com/about/",
   "https://travelbank.com/products/travel-and-expense-management-software",
   "https://travelbank.com/products/corporate-travel-platform",
   "https://travelbank.com/employees",
   "https://travelbank.com/whats-new"
  ],
  "team": "other"
 },
 "crd.com": {
  "company": "Charles River Development",
  "sells": "Cloud-based investment management software and data services to investment managers, asset owners and insurers",
  "naics": "511210",
  "naics_title": "Software Publishers",
  "industries": [
   {
    "naics": "511210",
    "title": "Software Publishers"
   },
   {
    "naics": "523920",
    "title": "Portfolio Management and Investment Advice Services"
   },
   {
    "naics": "522110",
    "title": "Commercial Banking"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Charles River IMS cloud-based front office investment management technology",
    "naics": "511210",
    "strength": "strong",
    "source": "https://www.crd.com/"
   },
   {
    "kind": "self",
    "fact": "Cloud-based front office technology for investment and wealth managers",
    "naics": "511210",
    "strength": "strong",
    "source": "https://www.crd.com/"
   },
   {
    "kind": "customers",
    "fact": "Serves investment managers, asset owners and insurers in about 30 countries",
    "naics": "523920",
    "strength": "strong",
    "source": "https://www.crd.com/"
   },
   {
    "kind": "license",
    "fact": "Displays an ISO 27001 information security certification mark",
    "naics": "511210",
    "strength": "some",
    "source": "https://www.crd.com/company/about-us/"
   },
   {
    "kind": "owner",
    "fact": "Platform backed by parent State Street Corporation, a G-SIFI",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.crd.com/company/about-us/"
   },
   {
    "kind": "sells",
    "fact": "Offers data platform, compliance services and implementation consulting",
    "naics": "511210",
    "strength": "some",
    "source": "https://www.crd.com/"
   }
  ],
  "confidence": "high",
  "reason": "It sells software to financial firms, and under the house rules software and technology sold to finance is Everything else, not Financial services.",
  "sources": [
   "https://www.crd.com/",
   "https://www.crd.com/company/about-us/"
  ],
  "team": "other"
 },
 "crosscountryhealthcare.com": {
  "company": "Cross Country Healthcare",
  "sells": "Healthcare staffing, locum tenens and permanent placement for hospitals and healthcare clients.",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "industries": [
   {
    "naics": "561311",
    "title": "Employment Placement Agencies"
   },
   {
    "naics": "561320",
    "title": "Temporary Help Services"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers contingent staffing, permanent placement and strategic workforce solutions for healthcare clients",
    "naics": "561311",
    "strength": "strong",
    "source": "https://www.businesswire.com/news/home/20211015005397/en/"
   },
   {
    "kind": "self",
    "fact": "Describes itself as a leading tech-enabled workforce solutions and advisory firm",
    "naics": "561320",
    "strength": "some",
    "source": "https://www.businesswire.com/news/home/20221208005725/en/Cross-Country-Healthcare-Completes-Acquisition-of-Hireup-Leadership-Inc."
   },
   {
    "kind": "license",
    "fact": "Holds Joint Commission certification for health care staffing services, with Letter of Distinction",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.businesswire.com/news/home/20221013005752/en"
   },
   {
    "kind": "license",
    "fact": "Locum tenens line certified by NCQA since 2001",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.businesswire.com/news/home/20221013005752/en"
   },
   {
    "kind": "sites",
    "fact": "Network of 65 office locations placing clinicians on travel and per diem assignments",
    "naics": "561320",
    "strength": "some",
    "source": "https://www.sec.gov/Archives/edgar/data/1141103/000115752319002054/a52112158ex99_1.htm"
   },
   {
    "kind": "customers",
    "fact": "Acquired Hireup recruits healthcare leaders for hospitals, academic medical centers and clinics",
    "naics": "622110",
    "strength": "some",
    "source": "https://www.businesswire.com/news/home/20221208005725/en/Cross-Country-Healthcare-Completes-Acquisition-of-Hireup-Leadership-Inc."
   }
  ],
  "confidence": "medium",
  "reason": "The company is a staffing and workforce solutions firm, which the house rules place in Everything else, not Healthcare, even though it serves healthcare clients.",
  "sources": [
   "https://crosscountryhealthcare.com",
   "https://www.businesswire.com/news/home/20211015005397/en/",
   "https://www.businesswire.com/news/home/20221013005752/en",
   "https://www.businesswire.com/news/home/20221208005725/en/Cross-Country-Healthcare-Completes-Acquisition-of-Hireup-Leadership-Inc.",
   "https://www.sec.gov/Archives/edgar/data/1141103/000115752319002054/a52112158ex99_1.htm"
  ],
  "team": "other"
 },
 "ayahealthcare.com": {
  "company": "Aya Healthcare",
  "sells": "Healthcare staffing: travel nurses, allied health and locums to hospitals; plus VMS software.",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "industries": [
   {
    "naics": "561320",
    "title": "Temporary Help Services"
   },
   {
    "naics": "511210",
    "title": "Software Publishers"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers travel, per diem, permanent and international nurse and allied staffing",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.ayahealthcare.com/nursing-allied-health/"
   },
   {
    "kind": "sells",
    "fact": "Sells LotusOne vendor management system and other workforce software products",
    "naics": "511210",
    "strength": "some",
    "source": "https://www.ayahealthcare.com/healthcare-software-solutions/"
   },
   {
    "kind": "self",
    "fact": "Describes itself as largest healthcare talent software and staffing company in the US",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.linkedin.com/company/ayahealthcare"
   },
   {
    "kind": "listed",
    "fact": "Staffing Industry Analysts named it largest US healthcare staffing firm, 16.3% share",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.staffingindustry.com/lists/fastest-growing-staffing-firms/2023-fastest-growing-us-staffing-firms/entrants/aya-healthcare-2023"
   },
   {
    "kind": "customers",
    "fact": "Its nurse staffing services are aimed at hospitals and health systems",
    "naics": "622110",
    "strength": "some",
    "source": "https://www.ayahealthcare.com/nursing-allied-health/"
   },
   {
    "kind": "sites",
    "fact": "Headquartered in San Diego, California, per its LinkedIn and directory profiles",
    "naics": "561320",
    "strength": "weak",
    "source": "https://www.dhrmap.com/companies/aya-healthcare"
   }
  ],
  "confidence": "medium",
  "reason": "Aya sells healthcare staffing and workforce software, which are not care delivery, so it falls under Everything else per the staffing rule.",
  "sources": [
   "https://ayahealthcare.com",
   "https://www.ayahealthcare.com/",
   "https://www.ayahealthcare.com/about/",
   "https://www.ayahealthcare.com/nursing-allied-health/",
   "https://www.ayahealthcare.com/healthcare-software-solutions/",
   "https://www.linkedin.com/company/ayahealthcare"
  ],
  "team": "other"
 },
 "medtronic.com": {
  "company": "Medtronic",
  "sells": "Medical devices, surgical robotics and therapies sold to hospitals and healthcare professionals",
  "naics": "339112",
  "naics_title": "Surgical and Medical Instrument Manufacturing",
  "industries": [
   {
    "naics": "339112",
    "title": "Surgical and Medical Instrument Manufacturing"
   },
   {
    "naics": "334510",
    "title": "Electromedical and Electrotherapeutic Apparatus Manufacturing"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Product lines include cardiac rhythm, surgical robotics, spinal and patient monitoring",
    "naics": "334510",
    "strength": "strong",
    "source": "https://medtronic.com"
   },
   {
    "kind": "sells",
    "fact": "Affera mapping and ablation system, plus closed-loop diabetes management",
    "naics": "339112",
    "strength": "some",
    "source": "https://www.medtronic.com/en-ca/index.html"
   },
   {
    "kind": "self",
    "fact": "Mission covers research, design, manufacture, and sale of instruments or appliances",
    "naics": "339112",
    "strength": "strong",
    "source": "https://www.medtronic.com/en-us/our-company/mission.html"
   },
   {
    "kind": "sites",
    "fact": "Operational headquarters in Minneapolis; presence in over 150 countries",
    "naics": "339112",
    "strength": "some",
    "source": "https://www.medtronic.com/en-us/contact-us.html"
   },
   {
    "kind": "customers",
    "fact": "Works closely with hospitals on customized solutions for their needs and budgets",
    "naics": "622110",
    "strength": "some",
    "source": "https://www.medtronic.com/me-en/index.html"
   }
  ],
  "confidence": "high",
  "reason": "Medtronic designs and makes its own medical devices and sells them under its own brand, so it is manufacturing rather than healthcare delivery.",
  "sources": [
   "https://medtronic.com",
   "https://www.medtronic.com/en-us/our-company/mission.html",
   "https://www.medtronic.com/en-us/contact-us.html",
   "https://www.medtronic.com/en-ca/index.html",
   "https://www.medtronic.com/me-en/index.html",
   "https://www.medtronic.com/en-us/our-company/key-facts.html"
  ],
  "team": "mfg"
 },
 "capitalone.com": {
  "company": "Capital One",
  "sells": "Credit cards, bank accounts and auto loans for consumers and small businesses.",
  "naics": "522110",
  "naics_title": "Commercial Banking",
  "industries": [
   {
    "naics": "522110",
    "title": "Commercial Banking"
   },
   {
    "naics": "522210",
    "title": "Credit Card Issuing"
   },
   {
    "naics": "541511",
    "title": "Custom Computer Programming Services"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers credit cards, checking, savings accounts and auto loans under its own name",
    "naics": "522210",
    "strength": "strong",
    "source": "https://www.capitalone.com/"
   },
   {
    "kind": "money",
    "fact": "Checking and savings accounts advertised with no fees or minimums",
    "naics": "522110",
    "strength": "some",
    "source": "https://www.capitalone.com/"
   },
   {
    "kind": "license",
    "fact": "Copyright line names Capital One, N.A., with Member FDIC notice",
    "naics": "522110",
    "strength": "strong",
    "source": "https://apps.apple.com/us/app/capital-one-mobile/id407558537"
   },
   {
    "kind": "listed",
    "fact": "LinkedIn lists the company industry as Financial Services",
    "naics": "522110",
    "strength": "strong",
    "source": "https://www.linkedin.com/company/capital-one"
   },
   {
    "kind": "sites",
    "fact": "Headquarters at 1680 Capital One Drive, McLean, Virginia",
    "naics": "522110",
    "strength": "some",
    "source": "https://play.google.com/store/apps/details?id=com.konylabs.capitalone&hl=en_US"
   },
   {
    "kind": "jobs",
    "fact": "Careers site lists 513 engineering and 242 data job openings",
    "naics": "541511",
    "strength": "weak",
    "source": "https://www.capitalonecareers.com/"
   }
  ],
  "confidence": "high",
  "reason": "Sources agree it is a bank issuing credit cards, deposit accounts and auto loans, so it belongs with financial services.",
  "sources": [
   "https://www.capitalone.com/",
   "https://www.linkedin.com/company/capital-one",
   "https://www.capitalonecareers.com/",
   "https://play.google.com/store/apps/details?id=com.konylabs.capitalone&hl=en_US",
   "https://apps.apple.com/us/app/capital-one-mobile/id407558537",
   "https://www.supermoney.com/reviews/capital-one"
  ],
  "team": "finance"
 },
 "wepay.com": {
  "company": "WePay",
  "sells": "Payments infrastructure for software platforms and ISVs so small businesses get paid",
  "naics": "522320",
  "naics_title": "Financial Transactions Processing, Reconciliation, and Clearinghouse Activities",
  "industries": [
   {
    "naics": "522320",
    "title": "Financial Transactions Processing, Reconciliation, and Clearinghouse Activities"
   },
   {
    "naics": "522110",
    "title": "Commercial Banking"
   },
   {
    "naics": "511210",
    "title": "Software Publishers"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Payments infrastructure for independent software vendors and software platforms",
    "naics": "522320",
    "strength": "strong",
    "source": "https://support.wepay.com/hc/en-us/articles/203609633-What-is-WePay"
   },
   {
    "kind": "self",
    "fact": "Online payment service company providing APIs for ISVs and SaaS providers",
    "naics": "522320",
    "strength": "strong",
    "source": "https://www.crunchbase.com/organization/wepay"
   },
   {
    "kind": "money",
    "fact": "2012 pricing: 2.9% plus 30 cents per card, 1% plus 30 cents per bank payment",
    "naics": "522320",
    "strength": "some",
    "source": "https://techcrunch.com/2012/08/29/wepay-payment-buttons/amp/"
   },
   {
    "kind": "owner",
    "fact": "Described as the integrated payments business of JPMorgan Chase",
    "naics": "522110",
    "strength": "strong",
    "source": "https://support.wepay.com/hc/en-us/articles/203609633-What-is-WePay"
   },
   {
    "kind": "customers",
    "fact": "Serves software platforms, marketplaces and small business software companies",
    "naics": "511210",
    "strength": "strong",
    "source": "https://levels.fyi/company/WePay"
   },
   {
    "kind": "listed",
    "fact": "PitchBook lists its primary industry as Financial Software",
    "naics": "511210",
    "strength": "some",
    "source": "https://pitchbook.com/profiles/company/50844-52"
   }
  ],
  "confidence": "medium",
  "reason": "WePay sells payment processing that moves money for platforms and merchants, which is a payment processor under the finance team, even though it is owned by a bank.",
  "sources": [
   "https://support.wepay.com/hc/en-us/articles/203609633-What-is-WePay",
   "https://www.crunchbase.com/organization/wepay",
   "https://www.positioniseverything.net/tools/wepay/",
   "https://techcrunch.com/2012/08/29/wepay-payment-buttons/amp/",
   "https://pitchbook.com/profiles/company/50844-52",
   "https://levels.fyi/company/WePay"
  ],
  "team": "finance"
 },
 "amnhealthcare.com": {
  "company": "AMN Healthcare",
  "sells": "Healthcare staffing and workforce solutions sold to hospitals and healthcare facilities",
  "naics": "561320",
  "naics_title": "Temporary Help Services",
  "industries": [
   {
    "naics": "561320",
    "title": "Temporary Help Services"
   },
   {
    "naics": "561311",
    "title": "Employment Placement Agencies"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers travel, temporary-to-hire, per diem, contract and permanent healthcare staffing placements",
    "naics": "561320",
    "strength": "strong",
    "source": "https://www.amnhealthcare.com/staffing/"
   },
   {
    "kind": "self",
    "fact": "LinkedIn profile lists its industry as Staffing and Recruiting",
    "naics": "561311",
    "strength": "strong",
    "source": "https://www.linkedin.com/company/amn-healthcare"
   },
   {
    "kind": "sites",
    "fact": "Corporate headquarters in Dallas, with other offices in several states",
    "naics": "561320",
    "strength": "some",
    "source": "https://www.amnhealthcare.com/about/locations/"
   },
   {
    "kind": "customers",
    "fact": "Clients include acute-care hospitals, community health centers and physician practice groups",
    "naics": "622110",
    "strength": "some",
    "source": "https://www.linkedin.com/company/amn-healthcare"
   },
   {
    "kind": "listed",
    "fact": "Crunchbase lists it under Health Care, Outsourcing and Recruiting",
    "naics": "561311",
    "strength": "some",
    "source": "https://www.crunchbase.com/organization/amn-healthcare"
   }
  ],
  "confidence": "high",
  "reason": "It sells staffing and workforce solutions, which the house rules place in Everything else rather than Healthcare even though its clients are hospitals.",
  "sources": [
   "https://www.amnhealthcare.com/",
   "https://www.amnhealthcare.com/staffing/",
   "https://www.amnhealthcare.com/solutions/",
   "https://www.amnhealthcare.com/about/locations/",
   "https://www.linkedin.com/company/amn-healthcare",
   "https://www.crunchbase.com/organization/amn-healthcare"
  ],
  "team": "other"
 },
 "mayoclinic.org": {
  "company": "Mayo Clinic",
  "sells": "Hospital medical care, diagnosis and treatment for patients worldwide, plus appointments and health information",
  "naics": "622110",
  "naics_title": "General Medical and Surgical Hospitals",
  "industries": [
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers patient care and appointments; visitors can request an appointment or find a doctor",
    "naics": "622110",
    "strength": "strong",
    "source": "https://www.mayoclinic.org/"
   },
   {
    "kind": "self",
    "fact": "LinkedIn profile lists its industry as Hospitals and Health Care",
    "naics": "622110",
    "strength": "strong",
    "source": "https://www.linkedin.com/company/mayo-clinic"
   },
   {
    "kind": "sites",
    "fact": "Campuses in Arizona, Florida and Minnesota, plus Mayo Clinic Health System facilities in several states",
    "naics": "622110",
    "strength": "strong",
    "source": "https://www.mayoclinic.org/"
   },
   {
    "kind": "listed",
    "fact": "Wikipedia describes it as an academic medical center focused on integrated healthcare",
    "naics": "622110",
    "strength": "some",
    "source": "https://en.wikipedia.org/wiki/Mayo_Clinic"
   },
   {
    "kind": "customers",
    "fact": "Serves patients around the world who get care from Mayo Clinic",
    "naics": "622110",
    "strength": "some",
    "source": "https://www.mayoclinic.org/"
   }
  ],
  "confidence": "high",
  "reason": "The domain belongs to a nonprofit hospital and medical group that delivers patient care, which is Healthcare.",
  "sources": [
   "https://www.mayoclinic.org/",
   "https://www.mayoclinic.org/diseases-conditions",
   "https://www.linkedin.com/company/mayo-clinic",
   "https://en.wikipedia.org/wiki/Mayo_Clinic",
   "https://www.mayo.edu/"
  ],
  "team": "health"
 },
 "epic.com": {
  "company": "Epic Systems",
  "sells": "Electronic health record software sold to hospitals, clinics and other healthcare providers.",
  "naics": "513210",
  "naics_title": "Software Publishers",
  "industries": [
   {
    "naics": "513210",
    "title": "Software Publishers"
   },
   {
    "naics": "622110",
    "title": "General Medical and Surgical Hospitals"
   }
  ],
  "signals": [
   {
    "kind": "self",
    "fact": "Founded 1979; develops software to help people get well and stay well",
    "naics": "513210",
    "strength": "strong",
    "source": "https://www.epic.com/about/"
   },
   {
    "kind": "sells",
    "fact": "Sells a single comprehensive health record software suite",
    "naics": "513210",
    "strength": "strong",
    "source": "https://www.epic.com/software/"
   },
   {
    "kind": "listed",
    "fact": "Ranked number one overall software suite in KLAS for 16 years",
    "naics": "513210",
    "strength": "some",
    "source": "https://www.epic.com/about/"
   },
   {
    "kind": "customers",
    "fact": "Software used by academic medical centers, community hospitals, and dental clinics",
    "naics": "622110",
    "strength": "strong",
    "source": "https://www.epic.com/about/"
   }
  ],
  "confidence": "high",
  "reason": "Epic sells software, not patient care, so under the house rules it falls under Everything else even though its buyers are hospitals.",
  "sources": [
   "https://epic.com",
   "https://www.epic.com/software/",
   "https://www.epic.com/about/"
  ],
  "team": "other"
 },
 "grainger.com": {
  "company": "Grainger",
  "sells": "MRO supplies and industrial products to businesses, online and through branches.",
  "naics": "423840",
  "naics_title": "Industrial Supplies Merchant Wholesalers",
  "industries": [
   {
    "naics": "423840",
    "title": "Industrial Supplies Merchant Wholesalers"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers over one million industrial supplies and equipment products on Grainger.com",
    "naics": "423840",
    "strength": "strong",
    "source": "https://www.grainger.com/"
   },
   {
    "kind": "sells",
    "fact": "Sells products in safety, material handling and metalworking categories",
    "naics": "423840",
    "strength": "some",
    "source": "https://www.linkedin.com/company/w.w.-grainger"
   },
   {
    "kind": "self",
    "fact": "Describes itself as America's trusted source for MRO supplies and industrial products",
    "naics": "423840",
    "strength": "strong",
    "source": "https://www.grainger.com/"
   },
   {
    "kind": "sites",
    "fact": "Serves customers through about 331 branches and 34 distribution facilities",
    "naics": "423840",
    "strength": "some",
    "source": "https://en.wikipedia.org/wiki/W._W._Grainger"
   },
   {
    "kind": "listed",
    "fact": "Apple Maps lists the Grainger location as an industrial equipment supplier",
    "naics": "423840",
    "strength": "weak",
    "source": "https://maps.apple.com/place?place-id=I243038BD2A139B77"
   }
  ],
  "confidence": "high",
  "reason": "Grainger is a business-to-business distributor of MRO supplies, which is distribution and so falls under Everything else rather than any listed team.",
  "sources": [
   "https://www.grainger.com/",
   "https://www.linkedin.com/company/w.w.-grainger",
   "https://en.wikipedia.org/wiki/W._W._Grainger",
   "https://maps.apple.com/place?place-id=I243038BD2A139B77"
  ],
  "team": "other"
 },
 "zocdoc.com": {
  "company": "Zocdoc",
  "sells": "Online doctor booking marketplace for patients; AI phone and check-in software for providers.",
  "naics": "519130",
  "naics_title": "Internet Publishing and Broadcasting and Web Search Portals",
  "industries": [
   {
    "naics": "519130",
    "title": "Internet Publishing and Broadcasting and Web Search Portals"
   },
   {
    "naics": "621111",
    "title": "Offices of Physicians (except Mental Health Specialists)"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers Zo, an AI phone assistant, sold to practices and health services",
    "naics": "519130",
    "strength": "some",
    "source": "https://www.zocdoc.com/"
   },
   {
    "kind": "money",
    "fact": "Two-sided platform that charges physicians while patients use it free",
    "naics": "519130",
    "strength": "some",
    "source": "https://d3.harvard.edu/platform-digit/category/uncategorized/zocdoc"
   },
   {
    "kind": "self",
    "fact": "Described as a digital healthcare marketplace for booking medical appointments online",
    "naics": "519130",
    "strength": "strong",
    "source": "https://www.g2.com/sellers/zocdoc"
   },
   {
    "kind": "customers",
    "fact": "Serves patients who book appointments, and doctors and dentists who list practices",
    "naics": "621111",
    "strength": "some",
    "source": "https://www.zocdoc.com/"
   },
   {
    "kind": "listed",
    "fact": "Levels.fyi directory calls it an online medical appointment booking service",
    "naics": "519130",
    "strength": "some",
    "source": "https://www.levels.fyi/companies/zocdoc"
   },
   {
    "kind": "listed",
    "fact": "Columbia startup directory says it lets users schedule doctor appointments online",
    "naics": "519130",
    "strength": "some",
    "source": "https://entrepreneurship.columbia.edu/?p=204"
   }
  ],
  "confidence": "medium",
  "reason": "Zocdoc sells a software booking marketplace and provider tools rather than delivering patient care, so it falls under Everything else.",
  "sources": [
   "https://www.zocdoc.com/",
   "https://www.g2.com/sellers/zocdoc",
   "https://www.levels.fyi/companies/zocdoc",
   "https://entrepreneurship.columbia.edu/?p=204",
   "https://d3.harvard.edu/platform-digit/category/uncategorized/zocdoc",
   "https://apps.apple.com/app/apple-store/id391062219"
  ],
  "team": "other"
 },
 "haascnc.com": {
  "company": "Haas Automation",
  "sells": "CNC machine tools (machining centers, lathes, rotary products) sold to machine shops and schools.",
  "naics": "333517",
  "naics_title": "Machine Tool Manufacturing",
  "industries": [
   {
    "naics": "333517",
    "title": "Machine Tool Manufacturing"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Sells CNC vertical and horizontal machining centers, lathes, rotary products, and automation systems",
    "naics": "333517",
    "strength": "strong",
    "source": "https://haascnc.com/"
   },
   {
    "kind": "self",
    "fact": "Describes itself as the largest machine tool builder in the United States",
    "naics": "333517",
    "strength": "strong",
    "source": "https://haascnc.com/"
   },
   {
    "kind": "sites",
    "fact": "Corporate headquarters and manufacturing facility in Oxnard, California",
    "naics": "333517",
    "strength": "strong",
    "source": "https://en.wikipedia.org/wiki/Haas_Automation"
   },
   {
    "kind": "sells",
    "fact": "Sells pre-owned, demo, and in-stock new machines through its shop",
    "naics": "333517",
    "strength": "some",
    "source": "https://haascnc.com/shop/category/inventory"
   },
   {
    "kind": "money",
    "fact": "Wikipedia lists revenue above $1 billion (2018)",
    "naics": "333517",
    "strength": "weak",
    "source": "https://en.wikipedia.org/wiki/Haas_Automation"
   },
   {
    "kind": "listed",
    "fact": "LinkedIn lists its industry as Machinery Manufacturing",
    "naics": "333517",
    "strength": "weak",
    "source": "https://www.linkedin.com/company/haas-automation"
   }
  ],
  "confidence": "high",
  "reason": "The company builds its own CNC machine tools in its Oxnard plant under its own brand, which is manufacturing.",
  "sources": [
   "https://haascnc.com/",
   "https://haascnc.com/shop/category/inventory",
   "https://en.wikipedia.org/wiki/Haas_Automation",
   "https://www.linkedin.com/company/haas-automation"
  ],
  "team": "mfg"
 },
 "brightwheel.com": {
  "company": "Brightwheel",
  "sells": "Software consulting, custom software and web design, and online marketing to small, medium and government businesses",
  "naics": "541511",
  "naics_title": "Custom Computer Programming Services",
  "industries": [
   {
    "naics": "541511",
    "title": "Custom Computer Programming Services"
   },
   {
    "naics": "541512",
    "title": "Computer Systems Design Services"
   },
   {
    "naics": "541613",
    "title": "Marketing Consulting Services"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Offers software strategic consulting, custom software development and web page design",
    "naics": "541511",
    "strength": "strong",
    "source": "https://brightwheel.com"
   },
   {
    "kind": "sells",
    "fact": "Offers enterprise software, mobile apps, online marketing and display advertising services",
    "naics": "541613",
    "strength": "strong",
    "source": "https://brightwheel.com"
   },
   {
    "kind": "self",
    "fact": "Describes itself as founded in 2010, providing software consulting and marketing services",
    "naics": "541512",
    "strength": "some",
    "source": "https://brightwheel.com"
   },
   {
    "kind": "customers",
    "fact": "Serves small and medium and government businesses",
    "naics": "541512",
    "strength": "some",
    "source": "https://brightwheel.com"
   }
  ],
  "confidence": "low",
  "reason": "The brightwheel.com page sells software consulting, development and marketing services, which is Everything else; the well-known Brightwheel childcare software company operates at mybrightwheel.com, so this domain's owner is unclear and the evidence is thin.",
  "sources": [
   "https://brightwheel.com"
  ],
  "team": "other",
  "why": "The AI had doubts about its sources. Best guess: Everything else."
 },
 "hopkinsmfg.com": {
  "company": "Hopkins Manufacturing",
  "sells": "Towing accessories, winter tools and auto cleaning products for auto and RV aftermarket retailers.",
  "naics": "336390",
  "naics_title": "Other Motor Vehicle Parts Manufacturing",
  "industries": [
   {
    "naics": "336390",
    "title": "Other Motor Vehicle Parts Manufacturing"
   },
   {
    "naics": "441310",
    "title": "Automotive Parts and Accessories Stores"
   }
  ],
  "signals": [
   {
    "kind": "self",
    "fact": "Leading global manufacturer, marketer and distributor of towing products for auto and RV aftermarkets",
    "naics": "336390",
    "strength": "strong",
    "source": "https://www.hopkinsmfg.com/hopkins-towing-solutions.html"
   },
   {
    "kind": "sells",
    "fact": "Hopkins Towing Solutions vehicle-to-trailer connectors, adapters and trailer brake controls",
    "naics": "336390",
    "strength": "strong",
    "source": "https://www.hopkinscanada.com/brands.html"
   },
   {
    "kind": "sells",
    "fact": "SubZero and Mallory snow and ice tools, squeegees and winter care products",
    "naics": "336390",
    "strength": "some",
    "source": "https://hopkinsmfg.com/products/winter-tools/"
   },
   {
    "kind": "listed",
    "fact": "Described as manufacturer of specialized towing products for automotive and RV aftermarkets",
    "naics": "336390",
    "strength": "strong",
    "source": "https://ca.linkedin.com/company/hopkins-manufacturing-corp"
   },
   {
    "kind": "sites",
    "fact": "Headquartered in Emporia, Kansas, with facilities in Mexico, Canada and China",
    "naics": "336390",
    "strength": "some",
    "source": "https://media-index.kochava.com/buyers/hopkins-manufacturing-corporation"
   },
   {
    "kind": "customers",
    "fact": "Sells primarily through mass merchants and auto specialty retailers",
    "naics": "441310",
    "strength": "some",
    "source": "https://www.ampliz.com/company/hopkins-manufacturing-corporation/81777086"
   }
  ],
  "confidence": "high",
  "reason": "The company designs and markets its own branded towing, winter and cleaning products, which makes it a manufacturer rather than a retailer or service provider.",
  "sources": [
   "https://hopkinsmfg.com",
   "https://hopkinsmfg.com/",
   "https://www.hopkinsmfg.com/hopkins-towing-solutions.html",
   "https://hopkinsmfg.com/products/winter-tools/",
   "https://www.hopkinscanada.com/brands.html",
   "https://ca.linkedin.com/company/hopkins-manufacturing-corp"
  ],
  "team": "mfg"
 },
 "reliasmedia.com": {
  "company": "Relias Media",
  "sells": "Online continuing education and medical publications for physicians, nurses, healthcare professionals.",
  "naics": "511120",
  "naics_title": "Periodical Publishers",
  "industries": [
   {
    "naics": "511120",
    "title": "Periodical Publishers"
   },
   {
    "naics": "611430",
    "title": "Professional and Management Development Training"
   },
   {
    "naics": "621111",
    "title": "Offices of Physicians"
   }
  ],
  "signals": [
   {
    "kind": "sells",
    "fact": "Unlimited access subscription to its full publication and article library",
    "naics": "511120",
    "strength": "strong",
    "source": "https://reliasmedia.com"
   },
   {
    "kind": "sells",
    "fact": "Offers CME/CE continuing education content for clinicians",
    "naics": "611430",
    "strength": "strong",
    "source": "https://reliasmedia.com"
   },
   {
    "kind": "license",
    "fact": "Relias LLC jointly accredited by ACCME, ACPE and ANCC for continuing education",
    "naics": "611430",
    "strength": "strong",
    "source": "https://www.acep.org/siteassets/sites/geda/media/documnets/edm-0522-1.pdf"
   },
   {
    "kind": "money",
    "fact": "Group pricing handled by Group Account Managers, not published on the site",
    "naics": "511120",
    "strength": "some",
    "source": "https://www.acep.org/siteassets/sites/geda/media/documnets/edm-0522-1.pdf"
   },
   {
    "kind": "self",
    "fact": "Publisher of healthcare information products providing continuing education for physicians and nurses",
    "naics": "511120",
    "strength": "some",
    "source": "https://pitchbook.com/profiles/company/10550-71"
   },
   {
    "kind": "customers",
    "fact": "Content aimed at physicians, nurses and allied healthcare professionals",
    "naics": "621111",
    "strength": "some",
    "source": "https://www.clinician.com/articles/relias-media-is-now-clinician"
   }
  ],
  "confidence": "medium",
  "reason": "It sells publications and continuing education to healthcare professionals rather than delivering care, financing, or making goods, so it fits Everything else, though it is also rebranding to Clinician.com.",
  "sources": [
   "https://reliasmedia.com",
   "https://www.acep.org/siteassets/sites/geda/media/documnets/edm-0522-1.pdf",
   "https://pitchbook.com/profiles/company/10550-71",
   "https://www.clinician.com/articles/relias-media-is-now-clinician",
   "https://www.aftership.com/brands/reliasmedia.com",
   "https://www.zoominfo.com/c/relias-media/565363959"
  ],
  "team": "other"
 }
};
const SETUP = {"done":true,"ready":true,"locked":[],"set":[],"values":{},"ai":{"provider":"claude","model":"claude-opus-5-6","base":""},"providers":{"claude":{"name":"Claude","key":"ANTHROPIC_API_KEY","base":""},"openai":{"name":"OpenAI","key":"AI_API_KEY","base":"https://api.openai.com/v1"},"gemini":{"name":"Gemini","key":"AI_API_KEY","base":"https://generativelanguage.googleapis.com/v1beta/openai"},"openrouter":{"name":"OpenRouter","key":"AI_API_KEY","base":"https://openrouter.ai/api/v1"},"ollama":{"name":"Ollama","key":"","base":"http://localhost:11434/v1"},"custom":{"name":"Your AI server","key":"AI_API_KEY","base":""},"assistant":{"name":"Your AI assistant","key":"","base":""}},"crm":"","crms":{"hubspot":{"name":"HubSpot","fields":[{"key":"HUBSPOT_TOKEN","label":"Service key","hint":"","optional":false}],"once":"In HubSpot: Development > Keys > Service keys > Create service key. Add the scopes crm.objects.contacts.read, crm.objects.contacts.write, crm.schemas.contacts.read and crm.schemas.contacts.write.","canCreate":true},"salesforce":{"name":"Salesforce","fields":[{"key":"SALESFORCE_URL","label":"Your Salesforce address","hint":"https://yourcompany.my.salesforce.com","optional":false},{"key":"SALESFORCE_CLIENT_ID","label":"Client ID","hint":"","optional":false},{"key":"SALESFORCE_CLIENT_SECRET","label":"Client secret","hint":"","optional":false}],"once":"Create an External Client App with the Client Credentials Flow on and a Run As user who can edit Leads. Add a Lead text field called Lead_Team__c."},"zoho":{"name":"Zoho CRM","fields":[{"key":"ZOHO_CLIENT_ID","label":"Client ID","hint":"","optional":false},{"key":"ZOHO_CLIENT_SECRET","label":"Client secret","hint":"","optional":false},{"key":"ZOHO_REFRESH_TOKEN","label":"Refresh token","hint":"","optional":false},{"key":"ZOHO_ACCOUNTS_URL","label":"Accounts address, outside the US","hint":"https://accounts.zoho.eu","optional":true}],"once":"Create a Self Client with the scopes ZohoCRM.modules.leads.ALL, ZohoCRM.settings.fields.READ and ZohoSearch.securesearch.READ. Add a Leads text field with the API name Lead_Team."},"odoo":{"name":"Odoo","fields":[{"key":"ODOO_URL","label":"Your Odoo address","hint":"https://yourcompany.odoo.com","optional":false},{"key":"ODOO_DB","label":"Database name","hint":"","optional":false},{"key":"ODOO_API_KEY","label":"API key","hint":"","optional":false},{"key":"ODOO_USER","label":"Login email, for Odoo 18 or older","hint":"","optional":true}],"once":"Create one sales team for each of your teams, with the same names. Odoo's API needs a Custom plan."},"twenty":{"name":"Twenty","fields":[{"key":"TWENTY_API_KEY","label":"API key","hint":"","optional":false},{"key":"TWENTY_URL","label":"Your address, if you host it","hint":"","optional":true}],"once":"Add a text field called leadTeam to People."},"espocrm":{"name":"EspoCRM","fields":[{"key":"ESPOCRM_URL","label":"Your EspoCRM address","hint":"","optional":false},{"key":"ESPOCRM_API_KEY","label":"API key","hint":"","optional":false}],"once":"Create an API user who can read, create and edit Leads. Add a varchar field called leadTeam to Lead."},"webhook":{"name":"Zapier, Make, n8n or your code","fields":[{"key":"CRM_WEBHOOK_URL","label":"Webhook address","hint":"https://hooks.zapier.com/...","optional":false},{"key":"SIGNING_SECRET","label":"Signing secret","hint":"","optional":true}],"once":"Create a webhook trigger there and paste its address here. Each routed lead is sent to it as JSON."},"mcp":{"name":"Any MCP server","fields":[{"key":"MCP_URL","label":"Server address","hint":"https://example.com/mcp","optional":false},{"key":"MCP_TOKEN","label":"Token","hint":"","optional":true},{"key":"MCP_PLAN","label":"Tool to call, as JSON","hint":"","optional":false}],"once":"The server must accept a fixed token. Pick a tool that updates existing records, so retries don't add copies."}},"mcpExample":"{\n  \"tool\": \"create_lead\",\n  \"arguments\": {\n    \"email\": \"{{person.email}}\",\n    \"name\": \"{{person.first}} {{person.last}}\",\n    \"company\": \"{{company.name}}\",\n    \"website\": \"{{company.domain}}\",\n    \"team\": \"{{team.name}}\",\n    \"notes\": \"{{company.reason}}\"\n  }\n}","teams":{"teams":[{"id":"health","name":"Healthcare","naics":"62","what":"Delivers care to patients: hospitals, clinics, physician and dental groups, home health, labs, senior care."},{"id":"finance","name":"Financial services","naics":"52","what":"Sells financial products or moves money: banks, lenders, insurers, asset managers, brokers, payment processors."},{"id":"mfg","name":"Manufacturing","naics":"31, 32, 33","what":"Makes physical goods in its own plants or under its own brand, including medical devices and drugs."},{"id":"other","name":"Everything else","naics":"","what":"Any company that fits none of the others, including staffing, software, consulting, retail and distribution."}],"rules":"Staffing, software, billing or marketing sold to hospitals is Everything else, not Healthcare.\nA bank's technology subsidiary is Everything else, unless it sells financial products itself."},"dailyLimit":200,"tokens":{"intake":"demo-key","agent":"demo-token"}};
