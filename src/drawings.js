// Drafting-table schematics for the archive cards. Every [data-d] path is drawn by scroll.
const p = (d, c = '') => `<path data-d class="${c}" pathLength="1" d="${d}"/>`;
const t = (x, y, s, a = 'start') => `<text x="${x}" y="${y}" text-anchor="${a}">${s}</text>`;
const circ = (x, y, r) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 ${-r * 2} 0`;
const wrap = (l, s) => `<svg viewBox="0 0 400 320" role="img" aria-label="${l}">${s}</svg>`;

export const skillsync = wrap('Mentees matched to mentors, with the best match weighed on four criteria', (() => {
  const A = [[84, 58], [84, 116], [84, 174]], B = [[316, 40], [316, 92], [316, 144], [316, 196]], best = '1-2'; let s = '';
  A.forEach(([x, y], i) => B.forEach(([u, v], j) => { if (i + '-' + j !== best) s += p(`M${x + 17} ${y}L${u - 17} ${v}`); }));
  const who = ([x, y], c) => p(circ(x, y, 16), c) + p(circ(x, y - 4, 4.5), c) + p(`M${x - 9} ${y + 10}Q${x} ${y - 2} ${x + 9} ${y + 10}`, c);
  A.forEach((n, i) => { s += who(n, i === 1 ? 'o' : ''); }); B.forEach((n, j) => { s += who(n, j === 2 ? 'o' : ''); });
  s += p('M101 116L299 144', 'o') + t(84, 24, 'mentees', 'middle') + t(316, 15, 'mentors', 'middle');
  [['similarity', 40], ['complement', 128], ['experience', 216], ['diversity', 304]].forEach(([n, x], i) => { s += '<g class="sm">' + p(`M${x} 246H${x + 62}M${x} 240V252M${x + 62} 240V252`) + p(`M${x + [48, 34, 42, 26][i]} 238V254`, 'o') + t(x + 31, 276, n, 'middle') + '</g>'; });
  return s;
})());

export const tracktion = wrap('Three railway tracks joined by crossovers, above a grid of learned values', (() => {
  let s = ''; const Y = [52, 92, 132];
  Y.forEach(y => { s += p(`M20 ${y}H380`) + p(`M20 ${y + 7}H380`); });
  let k = ''; Y.forEach(y => { for (let x = 28; x < 380; x += 16) k += `M${x} ${y - 4}V${y + 11}`; }); s += p(k);
  s += p('M92 59C116 59 124 92 148 92M236 99C260 99 268 132 292 132M148 132C172 132 180 99 204 99');
  const train = (x, y, dir, c) => p(dir > 0 ? `M${x} ${y - 12}H${x + 38}L${x + 48} ${y + 2}V${y + 8}H${x}Z` : `M${x + 48} ${y - 12}H${x + 10}L${x} ${y + 2}V${y + 8}H${x + 48}Z`, c);
  s += train(36, 52, 1, 'o') + train(300, 92, -1) + train(62, 132, 1) + t(30, 28, 'priority') + t(372, 28, 'both directions', 'end');
  for (let r = 0; r <= 4; r++) s += p(`M112 ${186 + r * 25}H292`); for (let c = 0; c <= 6; c++) s += p(`M${112 + c * 30} 186V286`);
  [[0, 2], [1, 4], [2, 1], [3, 3]].forEach(([r, c]) => { const x = 112 + c * 30, y = 186 + r * 25; s += p(`M${x + 7} ${y + 13}l5 6l11 -13`, 'o'); });
  return s + t(202, 176, 'actions', 'middle') + t(102, 240, 'states', 'end') + t(202, 308, 'Q-table', 'middle');
})());

export const retina = wrap('Retinal image with vessels spreading from the optic disc and a ridge at their edge', (() => {
  let s = p(circ(200, 156, 134)) + p(circ(262, 158, 17)) + p(circ(262, 158, 8)) + p(circ(168, 160, 11));
  ['M256 143C240 92 190 66 138 78', 'M250 146C222 116 176 104 122 118', 'M256 174C240 224 190 246 138 234', 'M250 170C222 198 176 210 122 196', 'M268 142C276 104 268 70 240 42', 'M268 174C276 212 268 244 240 272', 'M279 154C298 148 312 134 322 114', 'M279 163C298 168 312 182 322 202',
   'M208 82C196 64 180 54 164 50', 'M206 119C192 128 174 132 152 134', 'M208 233C196 250 180 260 164 264', 'M206 197C192 188 174 186 152 184', 'M272 92C284 80 292 70 294 58', 'M272 224C284 234 292 246 294 256'].forEach(v => { s += p(v); });
  s += p('M126 52C92 92 88 216 122 262', 'o') + p('M118 58C84 96 80 214 114 258', 'o');
  return s + p('M90 156H44') + t(8, 148, 'ridge') + p('M279 158H350') + t(392, 148, 'disc', 'end');
})());
