// New sheet: say what you want in plain words, let the AI propose groups and columns, change anything, then run it on your list.
globalThis.createDesign = ({ root, info, close, saved, example }) => {
  const { el, arrow, api } = UI, count = n => `${n.toLocaleString("en")} compan${n === 1 ? "y" : "ies"}`;
  const TYPES = { text: "Text", choice: "One of a list", yesno: "Yes or no", number: "Number" };
  const IDEAS = { "Split one industry": "They're all in the same industry. Group them by what they do in it: makes the product, distributes it, installs it or designs it. Show their city and main products.", "Find who to pitch": "I sell [what you sell]. Group them into good fit, maybe and not a fit. Show who they sell to, roughly how big they are and a reason to contact them.", "Size up competitors": "These are my competitors. Group them by who they sell to. Show their pricing, main feature and whether they offer a free trial." };
  let leads = [], sheet = null, step = 0;
  const say = (p, text, bad) => { p.textContent = text; p.className = "result" + (bad ? " bad" : ""); };
  const field = (label, input, note) => { input.id = "d" + Math.random().toString(36).slice(2); return el("div", { className: "field" }, el("label", { htmlFor: input.id, textContent: label }), input, note && el("p", { className: "soft", textContent: note })); };
  const go = (label, run) => { const b = el("button", { type: "button", className: "go", onclick: run }, el("span", { textContent: label }), arrow()); return b; };

  // The list: anything the Add leads box can read. An existing sheet already has one.
  function listBox() {
    const box = el("textarea", { rows: 4, spellcheck: false, placeholder: "Paste websites, work emails or rows from a spreadsheet", oninput: look }), found = el("p", { className: "found", attrs: { role: "status" } });
    const pick = el("input", { type: "file", accept: ".csv,.tsv,.txt,.xlsx,.json,.vcf,text/*", hidden: true, onchange: () => { files(pick.files); pick.value = ""; } });
    function look() { let r; try { r = Import.read(box.value); } catch { r = { leads: [], skipped: [] }; } leads = r.leads; found.textContent = !box.value.trim() ? "" : !leads.length ? "No websites or emails found yet." : `${count(leads.length)} found.${r.skipped.length ? ` ${r.skipped.length} without a website or email will be left out.` : ""}`; }
    async function files(list) { try { box.value = (await Import.file(list[0])).trim(); look(); } catch (e) { found.textContent = e.message; } }
    if (leads.length) { box.value = JSON.stringify(leads, null, 1); look(); }
    return { node: el("div", { className: "field" }, field("Your list", box), el("div", { className: "line" }, el("button", { type: "button", textContent: "Choose a file", onclick: () => pick.click() }), found), pick), set: t => { box.value = t; look(); }, files };
  }
  const sites = () => leads.slice(0, 15).map(l => Object.values(l).find(v => typeof v === "string" && Router.domain(v))).filter(Boolean).map(v => Router.domain(v));
  const headings = () => [...new Set(leads.slice(0, 20).flatMap(Object.keys))].slice(0, 20);

  let list = null, typed = [];
  function askScreen(was = sheet?.plan.ask || "") {
    step = 0; const out = el("p", { className: "result", attrs: { role: "status" } }), ask = el("textarea", { rows: 4, maxLength: 4000, value: was, placeholder: "For example: group these by what they do, and show me their city, who they sell to and a reason to contact them." });
    list = sheet ? null : listBox();
    const own = sheet ? null : Groups.create({ groups: typed, min: 0 });
    const b = go(sheet ? "Update the design" : "Design my sheet", async () => {
      if (!sheet && !leads.length) return say(out, "Add your list first, so the design fits it.", true);
      typed = own ? own.read() : []; b.disabled = true; say(out, "Designing. This takes a few seconds.");
      try { const r = await api("api/design", { ask: ask.value, sites: sites(), headings: headings(), groups: typed, sheet: sheet?.id }); planScreen(r.plan, r.missing); } catch (e) { say(out, e.message, true); b.disabled = false; }
    });
    const plain = own && el("button", { type: "button", textContent: "Skip the AI, use my groups", onclick: () => {
      typed = own.read(); if (!leads.length) return say(out, "Add your list first.", true); if (typed.length < 2) return say(out, "Add at least two groups first.", true);
      planScreen(Router.simplePlan(typed, ask.value.trim()));
    } });
    root.replaceChildren(el("h1", { textContent: sheet ? "What should change?" : "What do you want to know?", tabIndex: -1 }), el("p", { className: "lede", textContent: sheet ? "Edit your request. You'll see the new design before anything runs." : "Say it in your own words. The AI designs the groups and columns, and you can change them before it runs." }),
      ...[!sheet && example && el("p", { className: "seeone" }, "Want to see one first? ", el("button", { type: "button", className: "plain", textContent: "Open a finished example", onclick: example })), list?.node, field("Your request", ask), !sheet && el("div", { className: "line ideas" }, ...Object.entries(IDEAS).map(([k, v]) => el("button", { type: "button", textContent: k, onclick: () => { ask.value = v; ask.focus(); } }))),
      own && el("div", { className: "field owngroups" }, el("b", { textContent: "Your groups, if you already have them" }), el("p", { className: "soft", textContent: "Industries, teams, types, anything. Leave this empty and the AI suggests them." }), own.node),
      el("p", { className: "soft", textContent: "Your request, column headings and up to 15 websites go to your AI. Names and emails don't." }), el("div", { className: "next" }, b, plain, el("button", { type: "button", className: "plain", textContent: "Cancel", onclick: close }), out)].filter(Boolean));
    (sheet ? ask : root.firstChild).focus({ preventScroll: true }); scrollTo(0, 0);
  }

  function planScreen(plan, missing = []) {
    step = 1; const out = el("p", { className: "result", attrs: { role: "status" } }), n = sheet ? sheet.n : leads.length;
    const name = el("input", { value: plan.name, maxLength: 60 }), label = el("input", { value: plan.label, maxLength: 30 }), rules = el("textarea", { rows: 3, value: plan.rules, maxLength: 1500 });
    const cut = (row, min) => el("button", { type: "button", className: "plain", textContent: "Remove", onclick: () => { if (row().parentNode.children.length <= min) return; row().remove(); } });
    const column = f => {
      const type = el("select", { ariaLabel: "Kind of answer", onchange: () => { opts.hidden = type.value !== "choice"; } }, ...Object.entries(TYPES).map(([k, v]) => el("option", { value: k, textContent: v }))); type.value = f.type;
      const opts = el("input", { value: f.options.join(", "), ariaLabel: "Choices, separated by commas", placeholder: "Choices, separated by commas", hidden: f.type !== "choice" });
      const r = el("fieldset", { data: { id: f.id || "" } }, el("legend", { className: "sr", textContent: f.name || "New column" }), el("input", { value: f.name, maxLength: 40, ariaLabel: "Column name", placeholder: "Name" }), el("textarea", { rows: 2, value: f.what, maxLength: 300, ariaLabel: "What to find", placeholder: "What to find" }), type, cut(() => r, 0), opts); return r;
    };
    const groups = Groups.create({ groups: plan.teams, counts: sheet?.counts }), columns = el("div", { className: "parts cols" }, ...plan.fields.map(column));
    const add = (text, box, make, max) => el("button", { type: "button", textContent: text, onclick: () => { if (box.children.length >= max) return say(out, `That's the most a sheet can hold: ${max}.`, true); const r = make(); box.append(r); r.querySelector("input").focus(); } });
    const read = () => ({ ...plan, name: name.value, label: label.value, rules: rules.value, teams: groups.read(),
      fields: [...columns.children].map(r => { const [a, o] = r.querySelectorAll("input"); return { id: r.dataset.id, name: a.value, what: r.querySelector("textarea").value, type: r.querySelector("select").value, options: o.value.split(",") }; }) });
    const limit = info()?.dailyLimit, claude = info()?.ai.provider === "claude" && /haiku/.test(info().ai.model);
    const b = go(`${sheet ? "Check again" : "Check"} ${count(n)}`, async () => {
      b.disabled = true; say(out, "Starting.");
      try { const next = read(), { id } = await api("api/sheets", { id: sheet?.id, plan: next }); if (!sheet) await api("api/add", { sheet: id, leads }); leads = []; saved(id); } catch (e) { say(out, e.message, true); b.disabled = false; }
    });
    root.replaceChildren(el("h1", { textContent: "Here's your sheet.", tabIndex: -1 }), el("p", { className: "lede", textContent: "Change anything that doesn't fit. Nothing has been looked up yet." }),
      ...[missing.length ? el("p", { className: "alert", textContent: `Websites rarely show this, so it was left out: ${missing.join("; ")}.` }) : null,
      el("div", { className: "two" }, field("Sheet name", name), field("Heading for the groups", label)),
      el("h2", { textContent: "Groups" }), el("p", { className: "soft", textContent: "Each company goes in one. The descriptions are what the AI reads." }), groups.node,
      el("h2", { textContent: "Columns" }), el("p", { className: "soft", textContent: "What to find on each website. Company, website, what it sells and the score are always there." }), columns, add("Add a column", columns, () => column({ name: "", what: "", type: "text", options: [] }), 8),
      el("details", { className: "how" }, el("summary", { textContent: "How it decides" }), el("ul", {}, ...plan.signals.map(s => el("li", {}, el("b", { textContent: s.name }), ` ${s.look} `, el("small", { textContent: { most: "Counts most", some: "Counts some", little: "Counts little" }[s.weight] })))), field("Rules for close calls", rules)),
      el("div", { className: "next" }, b, el("button", { type: "button", className: "plain", textContent: "Change my request", onclick: () => askScreen(plan.ask) }), out),
      el("p", { className: "soft", textContent: `${claude ? `About $${Math.max(0.01, n * 0.015).toFixed(2)} with Haiku, at 1 to 2 cents a company.` : "Each company is one lookup with your AI."}${limit && n > limit ? ` Your limit is ${limit} a day, so the rest follow on the next days.` : ""} Custom sheets are never sent to your CRM.` })].filter(Boolean));
    root.firstChild.focus({ preventScroll: true }); scrollTo(0, 0);
  }
  // Only the groups, without the AI. Saving keeps every answer.
  function groupsScreen() {
    step = 2; list = null; const { plan, n } = sheet, out = el("p", { className: "result", attrs: { role: "status" } }), label = el("input", { value: plan.label, maxLength: 30 }), groups = Groups.create({ groups: plan.teams, counts: sheet.counts });
    const save = async (keep, b) => { b.disabled = true; say(out, "Saving."); try { await api("api/sheets", { id: sheet.id, keep, plan: { ...plan, label: label.value, teams: groups.read() } }); saved(sheet.id); } catch (e) { say(out, e.message, true); b.disabled = false; } };
    const b = go("Save groups", () => save(true, b)), again = el("button", { type: "button", textContent: `Save and check all ${n} again`, onclick: () => save(false, again) });
    root.replaceChildren(el("h1", { textContent: "Your groups.", tabIndex: -1 }), el("p", { className: "lede", textContent: "Type new ones, click a ready-made set, or edit the cards. A short description helps the AI choose." }), field("Heading for the groups", label), groups.node,
      el("div", { className: "next" }, b, n && !plan.sample ? again : null, el("button", { type: "button", className: "plain", textContent: "Cancel", onclick: close }), out),
      el("p", { className: "soft", textContent: "Saving is free and keeps every answer. New groups start empty: drag companies in" + (plan.sample ? "." : ", or check again to let the AI re-sort everything. Checking again uses one lookup per company, except the ones you placed yourself.") }));
    root.firstChild.focus({ preventScroll: true }); scrollTo(0, 0);
  }
  return { open(s = null) { sheet = s; leads = []; typed = []; askScreen(); }, groups(s) { sheet = s; leads = []; groupsScreen(); }, target: () => step === 0 ? list : null };
};
