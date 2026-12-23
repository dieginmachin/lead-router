// The 0/1 strip at the top of the page: solid blue that breaks up into digits. Same drawing every time.
globalThis.texture = () => {
  let seed = 7, out = "";
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  for (let y = 0; y < 11; y++) for (let x = 0; x < 134; x++) {
    const solid = rnd() < [1, .8, .5, .3, .14, .05][y], digit = rnd() < [.5, .5, .55, .5, .42, .3, .2, .13, .08, .05, .03][y];
    if (solid) out += `<rect x="${x * 12}" y="${y * 12}" width="12" height="12"/>`;
    if (digit) out += `<text x="${x * 12 + 3}" y="${y * 12 + 9}"${solid ? ' class="on"' : ` opacity="${(1 - y / 13).toFixed(2)}"`}>${rnd() < .5 ? 0 : 1}</text>`;
  }
  return `<svg viewBox="0 0 1608 132" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${out}</svg>`;
};
