// The signal box: pick what a train can see, and the table decides. All values are made up.
import { $, $$, reduced } from '/src/lib/dom.js';
import { gsap } from 'gsap';

const CONG = ['Clear', 'Light', 'Busy', 'Jammed'], PRIO = ['Low', 'Medium', 'High'], ACT = ['Go', 'Change track', 'Wait'];
const value = (c, p) => [.9 - .35 * c + .1 * p, .35 + .12 * c + .08 * p, .15 + .25 * c - .15 * p], best = v => v.indexOf(Math.max(...v));
const seen = { c: 0, p: 1 }, svg = $('.tk-line svg'), table = $('.tk-scroll table');
const ties = y => Array.from({ length: 44 }, (_, i) => `M${20 + i * 20} ${y - 7}v14`).join('');
const train = (c, x = 0) => `<path d="M${x} -30H${x + 92}L${x + 112} -12V0H${x}Z" fill="${c}" stroke="#0f120c" stroke-width="2"/><path d="M${x + 12} -23h16v9h-16zM${x + 40} -23h16v9h-16zM${x + 68} -23h16v9h-16z" fill="#0f120c"/>`;
svg.innerHTML = `<path d="${ties(100)}${ties(190)}" stroke="#55583f" stroke-width="4"/><path d="M10 100H890M10 190H890M250 100C310 100 330 190 390 190" stroke="#cfc19a" stroke-width="4" fill="none"/>
<g class="tk-jam">${[0, 1, 2].map(i => `<g transform="translate(${740 - i * 130} 96)">${train('#8d8160')}</g>`).join('')}</g><path d="M232 100V46" stroke="#cfc19a" stroke-width="4"/><circle class="tk-lamp" cx="232" cy="36" r="13" stroke="#cfc19a" stroke-width="3"/><g class="tk-train">${train('#c8703a')}</g><text x="14" y="28">This train</text><text x="886" y="28" text-anchor="end">Traffic ahead</text><text x="886" y="236" text-anchor="end">Second track</text>`;
table.innerHTML = `<thead><tr><th scope="col">Traffic, priority</th>${ACT.map(a => `<th scope="col">${a}</th>`).join('')}</tr></thead><tbody>${CONG.flatMap((c, i) => PRIO.map((p, j) => { const v = value(i, j); return `<tr data-row="${i}${j}"><th scope="row">${c}, ${p.toLowerCase()}</th>${v.map((x, k) => `<td${k === best(v) ? ' class="best"' : ''}>${x.toFixed(2).replace('-', '\u2212')}</td>`).join('')}</tr>`; })).join('')}</tbody>`;
const keys = (box, names, k) => { $(box).innerHTML = names.map(n => `<button type="button">${n}</button>`).join(''); $$('button', $(box)).forEach((b, i) => b.onclick = () => { seen[k] = i; decide(); }); };
const car = $('.tk-train'), lamp = $('.tk-lamp'), pos = { x: 20, y: 96 }, place = () => car.setAttribute('transform', `translate(${pos.x} ${pos.y})`);
/* Where the train ends up. It never runs into the traffic ahead. */
function move(a) {
  const free = [770, 600, 470, 340][seen.c] - 20; gsap.killTweensOf(pos);
  const end = a === 0 ? { x: free, y: 96 } : a === 1 ? { x: 620, y: 186 } : { x: 104, y: 96 };
  if (reduced) { Object.assign(pos, end); return place(); }
  Object.assign(pos, { x: 20, y: 96 }); place(); const t = gsap.timeline({ onUpdate: place, defaults: { ease: 'none' } });
  if (a === 1) t.to(pos, { x: 240, duration: .7, ease: 'power1.in' }).to(pos, { x: 380, duration: .45 }).to(pos, { y: 186, duration: .45, ease: 'sine.inOut' }, '<').to(pos, { x: 620, duration: .8, ease: 'power1.out' }); else t.to(pos, { x: end.x, duration: a ? .8 : 1.5, ease: 'power2.inOut' });
}
function decide() {
  const { c, p } = seen, v = value(c, p), a = best(v);
  $$('.tk-cong button').forEach((b, i) => b.setAttribute('aria-pressed', i === c)); $$('.tk-prio button').forEach((b, i) => b.setAttribute('aria-pressed', i === p));
  $$('.tk-jam > g').forEach((g, i) => g.style.opacity = i < c ? 1 : 0); lamp.setAttribute('fill', a === 2 ? '#d2502a' : '#cbd68f');
  $$('tbody tr', table).forEach(r => r.classList.toggle('on', r.dataset.row === `${c}${p}`));
  $('.tk-say').textContent = `${['The train goes', 'The train changes track', 'The train waits at the signal'][a]}. That action has the highest number in its row, ${v[a].toFixed(2)}.`; move(a);
}
keys('.tk-cong', CONG, 'c'); keys('.tk-prio', PRIO, 'p'); decide();
