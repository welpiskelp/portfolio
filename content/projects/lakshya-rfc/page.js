// Steps through the eight flight states. The path is a sketch; the states and charges follow the design.
import { $, $$, reduced } from '/src/lib/dom.js';
import { gsap } from 'gsap';

const CHARGES = ['Payload 1', 'Payload 2', 'Main', 'Main backup', 'Reefing line'];
/* Position across the sketch, and the charges fired so far. Touchdown turns every channel off. */
const STATES = [[60, 0], [60, 0], [126, 0], [260, 3], [290, 3], [440, 5], [565, 5], [690, 0]];
const svg = $('.lk-sim svg'), rows = $$('.lk-bench tbody tr'), back = $('.lk-back'), next = $('.lk-next');
svg.innerHTML = `<path d="M0 340H760" stroke="#cfc19a" stroke-width="3"/><path d="M0 232H760" stroke="#6d6350" stroke-width="2" stroke-dasharray="7 7"/><text x="752" y="222" text-anchor="end">350 m</text>
<path class="lk-path" d="M60 330Q130 50 260 50L440 232L690 330" fill="none" stroke="#8d8160" stroke-width="3"/>
${STATES.slice(2).map(([x]) => `<circle data-x="${x}" r="5" fill="#cfc19a"/>`).join('')}
<g class="lk-craft"><path class="lk-chute" d="M-24 -40A24 22 0 0 1 24 -40ZM-24 -40L0 -14L24 -40" fill="#c8703a" stroke="#e4d8b6" stroke-width="2"/><path class="lk-rocket" d="M0 -20C7 -12 7 -4 7 2V12L13 20H-13L-7 12V2C-7 -4 -7 -12 0 -20Z" fill="#e4d8b6" stroke="#17130f" stroke-width="2"/></g>`;
const path = $('.lk-path', svg), craft = $('.lk-craft', svg), size = path.getTotalLength();
/* The path always runs left to right, so each position across it is one distance along it */
const along = x => { let a = 0, b = size; for (let i = 0; i < 24; i++) { const m = (a + b) / 2; path.getPointAtLength(m).x < x ? a = m : b = m; } return a; };
$$('circle', svg).forEach(c => { const p = path.getPointAtLength(along(+c.dataset.x)); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); });
$('.lk-lamps').innerHTML = CHARGES.map(c => `<li>${c}<span class="sr"></span></li>`).join('');

const pos = { d: 0 }, stops = STATES.map(([x]) => along(x)); let now = 0;
function place() {
  const p = path.getPointAtLength(pos.d), q = path.getPointAtLength(Math.min(size, pos.d + 2)), up = pos.d < stops[3] - 1;
  craft.setAttribute('transform', `translate(${p.x} ${p.y})`);
  $('.lk-rocket', svg).setAttribute('transform', `rotate(${up ? Math.atan2(q.x - p.x, p.y - q.y) * 180 / Math.PI * (pos.d > 1 ? 1 : 0) : 0})`);
}
function show(i) {
  now = i; const [, lit] = STATES[i], cell = rows[i].children;
  rows.forEach((r, k) => r.classList.toggle('on', k === i)); back.disabled = i === 0; next.textContent = i === 7 ? 'Start again' : 'Next';
  $('.lk-say').textContent = `${i + 1} of 8: ${cell[0].textContent}. ${cell[1].textContent}.`;
  $$('.lk-lamps li').forEach((l, k) => { l.classList.toggle('on', k < lit); $('span', l).textContent = k < lit ? ': on' : ': off'; });
  $('.lk-chute', svg).style.display = i >= 4 && i < 7 ? '' : 'none';
  gsap.killTweensOf(pos); if (reduced || i === 0) { pos.d = stops[i]; place(); } else gsap.to(pos, { d: stops[i], duration: 1.1, ease: 'power1.inOut', onUpdate: place });
}
back.onclick = () => { show(Math.max(0, now - 1)); if (back.disabled) next.focus(); }; next.onclick = () => show((now + 1) % 8);
show(0);
