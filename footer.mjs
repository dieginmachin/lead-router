// The footer shared by the GoodMeetsGreat open source pages. footer.js brings it to life.
const SKILLS = "https://dieginmachin.github.io/gmg-skills/", APP = "https://dieginmachin.github.io/lead-router/";
export const LIST = [
  ["outbound-estimate", "Outbound estimate", "How many calls could you book?", "grow"],
  ["50-company-test", "50-company test", "Can your buyers be reached?", "target"],
  ["campaign-diagnosis", "Campaign diagnosis", "Why is nobody replying?", "search"],
  ["reply-desk", "Reply desk", "What do you say back?", "chat"],
  ["lead-router", "Lead Router", "Whose lead is this?", "swap"]
];
const ARROW = '<svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 9h15M11 4.5 16 9l-5 4.5"/></svg>';
export const footer = ({ from, repo }) => `<footer class="gf" id="gf">
<div class="gf-stage" id="gfStage"><canvas aria-hidden="true"></canvas><i class="gf-ground" aria-hidden="true"></i>
<div class="gf-c gf-dish" aria-hidden="true"><svg viewBox="0 0 30 30"></svg><span class="gf-waves"><i></i><i></i><i></i></span></div><div class="gf-c gf-desk" aria-hidden="true"><svg viewBox="0 0 30 30"></svg></div><div class="gf-c gf-bird" aria-hidden="true"><svg viewBox="0 0 30 24"></svg><b class="gf-card"></b></div>
<div class="gf-say" data-who="dish" aria-hidden="true"></div><div class="gf-say" data-who="desk" aria-hidden="true"></div></div>
<div class="gf-w"><div class="gf-send"><p>Pick a skill and watch it get delivered.</p><p class="gf-n" aria-live="polite"></p></div>
<ul class="gf-skills">${LIST.map(([id, name, ask, icon]) => `<li><button type="button" data-skill="${id}" data-icon="${icon}" aria-label="Send ${name} to the desk"><svg viewBox="0 0 24 24" aria-hidden="true"></svg><b>${name}</b><span>${ask}</span></button><a href="${SKILLS}skills/${id}/">Get it free ${ARROW}</a></li>`).join("")}</ul></div>
<a class="gf-word" href="https://www.goodmeetsgreat.com" aria-label="goodmeetsgreat"></a>
<p class="gf-line">Good skills, free. Great calls, when you want them done for you.</p>
<div class="gf-w gf-end"><a class="gf-book" href="https://calendio.ai/diego-garza/intro-call?utm_source=${from}&amp;utm_content=footer"><span>Book a call</span>${ARROW}</a><nav aria-label="Footer"><a href="${SKILLS}">Skills</a><a href="${APP}">Lead Router</a><a href="${APP}guide.html">Guide</a><a href="https://github.com/dieginmachin/${repo}">GitHub</a><a href="https://github.com/dieginmachin/${repo}/blob/main/LICENSE">MIT license</a></nav></div></footer>`;
