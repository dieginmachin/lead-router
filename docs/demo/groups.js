// The group editor, shared by custom sheets and by the teams in Setup: type them, click them from a ready-made set, or edit the cards.
globalThis.Groups = (() => {
  // Plain names for the industry codes (NAICS 2022), so nobody has to look a code up.
  const INDUSTRIES = [
    ["Healthcare", "62", "Delivers care: hospitals, clinics, physician and dental groups, home health, labs, senior care."],
    ["Financial services", "52", "Sells financial products or moves money: banks, lenders, insurers, asset managers, brokers, payment processors."],
    ["Manufacturing", "31, 32, 33", "Makes physical goods in its own plants or under its own brand."],
    ["Software and IT", "5132, 518, 5415", "Sells software, hosting or IT services."],
    ["Retail", "44, 45", "Sells goods to the public, in stores or online."],
    ["Wholesale", "42", "Resells goods in bulk to other businesses."],
    ["Construction", "23", "Builds, installs or renovates: builders, contractors, installers."],
    ["Real estate", "53", "Sells, rents or manages property, or rents out equipment."],
    ["Transport and storage", "48, 49", "Moves or stores goods and people: carriers, freight, warehouses, couriers."],
    ["Staffing", "5613", "Places or lends workers to other companies, whatever industry they work in."],
    ["Marketing agencies", "5418", "Sells advertising, PR or marketing services."],
    ["Law firms", "5411", "Sells legal services."],
    ["Professional services", "54", "Sells expertise: consulting, accounting, engineering, design, research."],
    ["Education", "61", "Teaches or trains: schools, universities, course providers."],
    ["Hotels and restaurants", "72", "Serves food or offers places to stay."],
    ["Energy and utilities", "21, 22", "Extracts oil, gas or minerals, or supplies power, water or gas."],
    ["Media and telecoms", "51", "Publishes, broadcasts or connects: media, film, phone and internet companies."],
    ["Farming", "11", "Grows crops, raises animals, fishes or logs."],
    ["Arts and leisure", "71", "Runs entertainment, sports, gyms or attractions."],
    ["Government", "92", "A public body."]
  ].map(([name, naics, what]) => ({ name, naics, what }));
  const REST = { name: "Everything else", naics: "", what: "Any company that fits none of the others." };
  const SETS = {
    "Industries": [...INDUSTRIES, REST],
    "What they do": [["Manufacturer", "Makes the product under its own brand."], ["Distributor", "Resells other companies' products to businesses."], ["Retailer", "Sells to the public."], ["Installer or contractor", "Installs, builds or maintains at the customer's site."], ["Consultant or designer", "Sells advice, plans or designs."], ["Software", "Sells software."], ["Other", "Fits none of the others."]],
    "Good fit or not": [["Good fit", "Sells to businesses and looks like a company you'd want as a customer."], ["Maybe", "Some signs fit and some don't."], ["Not a fit", "Clearly outside what you're looking for."]],
    "Company size": [["Small", "One location or a small team."], ["Mid-size", "Several locations or a few hundred people."], ["Large", "National or international, or over a thousand people."]],
    "Who they sell to": [["Businesses", "Its customers are companies."], ["Consumers", "Its customers are people."], ["Government", "Its main customers are public bodies."], ["A mix", "No single kind of customer leads."]]
  };
  const items = k => SETS[k].map(x => Array.isArray(x) ? { name: x[0], what: x[1] } : x);
  const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase(), codes = v => String(v || "").split(/[\s,]+/).filter(Boolean);

  // "Hotels, Clinics" or one per line. "Hotels: places to stay" also says what belongs there.
  function parse(text) {
    const out = [], add = (name, what = "") => { name = name.replace(/^\s*(?:[-*•·]|\d+[.)])\s+/, "").replace(/\s+/g, " ").trim().slice(0, 40); if (name && !out.some(g => same(g.name, name))) out.push({ name, what: what.trim().slice(0, 400) }); };
    for (const line of String(text).split(/\r?\n/)) { const m = line.match(/^([^:]{1,60}?)(?::\s+|\s+[-–—]\s+)(.+)$/); if (m && m[1].trim() && !/^\s*[-*•]\s*$/.test(m[1])) add(m[1], m[2]); else line.split(/[,;\t]/).forEach(x => add(x)); }
    return out;
  }
  // Codes in plain words: "Retail, Wholesale" instead of "44, 45, 42".
  function covers(naics) {
    let left = codes(naics); const names = [];
    for (const i of INDUSTRIES) if (codes(i.naics).every(c => left.includes(c))) { names.push(i.name); left = left.filter(c => !codes(i.naics).includes(c)); }
    return [...names, ...left.map(c => "NAICS " + c)];
  }

  function create({ groups = [], industries = false, noun = "group", counts = {}, max = 12, min = 2, changed = () => {} }) {
    const { el } = UI, note = el("p", { className: "found", attrs: { role: "status" } }), cards = el("div", { className: "gcards" });
    const all = () => [...cards.children], names = () => all().map(c => c.querySelector(".gname").value);
    const quick = el("textarea", { rows: 1, spellcheck: false, ariaLabel: `Add ${noun}s`, placeholder: `Type your ${noun}s, separated by commas, or paste one per line`, onkeydown: e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); take(); } }, onpaste: e => { const t = e.clipboardData.getData("text"); if (/\n/.test(t.trim())) { e.preventDefault(); quick.value += (quick.value ? "\n" : "") + t; take(); } } });
    function take() {
      const typed = parse(quick.value); if (!typed.length) return quick.focus();
      const known = names(), fresh = typed.filter(g => !known.some(n => same(n, g.name))), room = Math.max(0, max - known.filter(n => n.trim()).length), added = fresh.slice(0, room);
      all().forEach(c => { if (!c.querySelector(".gname").value.trim() && !c.querySelector(".gwhat").value.trim()) c.remove(); });
      added.forEach(g => { const k = industries && INDUSTRIES.find(i => same(i.name, g.name)); card(k ? { ...k, what: g.what || k.what } : { ...g, naics: "" }); });
      quick.value = ""; quick.focus(); say(`${added.length ? `Added ${added.length}.` : ""}${typed.length > fresh.length ? ` ${typed.length - fresh.length} already here.` : ""}${fresh.length > room ? ` ${max} is the most you can have.` : ""}`); sync();
    }
    const say = t => { note.textContent = t.trim(); };
    function card(g) {
      const name = el("input", { className: "gname", value: g.name || "", maxLength: 40, ariaLabel: `${noun === "team" ? "Team" : "Group"} name`, placeholder: "Name", oninput: () => sync() });
      const what = el("textarea", { className: "gwhat", rows: 2, value: g.what || "", maxLength: 400, ariaLabel: "What belongs here", placeholder: "What belongs here, in a few words", oninput: () => changed() });
      const n = counts[g.id], c = el("fieldset", { className: "gcard" }, el("legend", { className: "sr", textContent: g.name || `New ${noun}` }), name, what);
      if (industries) {
        const exact = el("input", { value: g.naics || "", className: "gcodes", spellcheck: false, placeholder: "For example 62, 5413", oninput: () => paint() }), sum = el("summary"), boxes = INDUSTRIES.map(i => { const b = el("input", { type: "checkbox", onchange: () => { const own = codes(i.naics), now = codes(exact.value).filter(x => !own.includes(x)); exact.value = [...now, ...(b.checked ? own : [])].join(", "); paint(); } }); return el("label", {}, b, i.name); });
        const paint = () => { const list = covers(exact.value); sum.replaceChildren(el("small", { textContent: "Industries" }), el("span", { textContent: list.length ? list.join(", ") : "Whatever the other teams don't cover" })); boxes.forEach((l, i) => { l.firstChild.checked = codes(INDUSTRIES[i].naics).every(x => codes(exact.value).includes(x)); }); changed(); };
        c.append(el("details", { className: "gind" }, sum, el("div", { className: "glist" }, ...boxes), el("label", {}, "Exact NAICS codes", exact))); paint();
      }
      c.append(el("div", { className: "gfoot" }, el("small", { textContent: n == null ? "" : `${n} compan${n === 1 ? "y" : "ies"}` }), el("button", { type: "button", className: "plain", textContent: "Remove", ariaLabel: `Remove ${g.name || "this " + noun}`, onclick: () => { if (all().length <= min) return say(`Keep at least ${min} ${noun}s.`); const at = all().indexOf(c); c.remove(); say(n ? `${n} compan${n === 1 ? "y" : "ies"} will move to Needs review when you save.` : ""); sync(); (all()[Math.min(at, all().length - 1)]?.querySelector("button") || quick).focus(); } })));
      c.base = g;
      // A catch-all stays last, where people expect it.
      const last = cards.lastElementChild; if (last && /^(other|everything else|otro|otros)$/i.test(last.querySelector(".gname").value.trim())) cards.insertBefore(c, last); else cards.append(c);
      return c;
    }
    // Ready-made sets: choose a set, then click the ones you want.
    let set = industries ? "Industries" : null;
    const picks = el("div", { className: "gpicks" }), setRow = el("div", { className: "gsets" }, el("span", { textContent: industries ? "Or click the industries you want" : "Or start from" }), ...(industries ? [] : Object.keys(SETS).map(k => el("button", { type: "button", textContent: k, onclick: () => { set = set === k ? null : k; sync(); } }))));
    function sync() {
      setRow.querySelectorAll("button").forEach(b => b.setAttribute("aria-expanded", b.textContent === set));
      const have = names(); picks.hidden = !set;
      picks.replaceChildren(...(set ? items(set).map(g => {
        const on = have.some(n => same(n, g.name)), b = el("button", { type: "button", className: "gpick", textContent: g.name, title: g.what, onclick: () => {
          if (on) { if (all().length <= min) return say(`Keep at least ${min} ${noun}s.`); all().find(c => same(c.querySelector(".gname").value, g.name)).remove(); say(""); }
          else { if (have.length >= max) return say(`${max} is the most you can have.`); card({ ...g }); say(""); }
          sync(); [...picks.children].find(x => x.textContent === g.name)?.focus();
        } }); b.setAttribute("aria-pressed", on); return b;
      }) : []));
      changed();
    }
    groups.forEach(g => card(g)); 
    const node = el("div", { className: "gedit" }, el("div", { className: "gadd" }, quick, el("button", { type: "button", textContent: "Add", onclick: take })), setRow, picks, note, cards); sync();
    return {
      node, focus: () => quick.focus(),
      read() { take2(); return all().map(c => { const { naics, ...base } = c.base; return { ...(base.id && { id: base.id }), ...(base.crm && { crm: base.crm }), name: c.querySelector(".gname").value.trim(), what: c.querySelector(".gwhat").value.trim(), ...(industries && { naics: codes(c.querySelector(".gcodes").value).join(", ") }) }; }).filter(g => g.name || g.what || g.id); }
    };
    function take2() { if (quick.value.trim()) take(); } // names typed but not added yet still count
  }
  // The starting rules send staffing and software to Everything else. Once someone adds their own teams, that would fight with them.
  function fitRules({ teams, rules }, start) {
    if (teams.every(t => start.teams.some(s => s.id === t.id))) return { teams, rules };
    const other = start.teams.at(-1);
    return { teams: teams.map(t => t.what === other.what ? { ...t, what: REST.what } : t), rules: rules.trim() === start.rules.trim() ? "Judge a company by what it sells, not by who it sells to. Staffing, software, billing or marketing sold to hospitals is not Healthcare.\nA bank's technology subsidiary is not Financial services, unless it sells financial products itself." : rules };
  }
  return { create, parse, covers, fitRules, INDUSTRIES };
})();
