// The matching desk. Every person and score here is made up.
import { $, $$, reduced } from '/src/lib/dom.js';
import { gsap } from 'gsap';

const WHAT = [['Skill similarity', '#a34a19'], ['Complementary skills', '#55583f'], ['Experience fit', '#c79a3c'], ['Diversity of skills', '#3d5a66']];
const MENTORS = ['Mentor 1', 'Mentor 2', 'Mentor 3', 'Mentor 4'];
const SCORES = { 'Mentee A': [[92, 30, 55, 25], [48, 88, 62, 50], [60, 52, 95, 40], [35, 64, 45, 94]], 'Mentee B': [[40, 78, 50, 66], [90, 35, 58, 30], [52, 60, 48, 92], [66, 45, 91, 38]], 'Mentee C': [[55, 50, 93, 44], [38, 70, 40, 90], [94, 28, 60, 32], [50, 91, 57, 48]] };
const weight = [6, 5, 5, 4]; let who = 'Mentee A';
const rank = $('.ss-rank'), rows = MENTORS.map(n => { const li = document.createElement('li'); li.innerHTML = `<b><span>${n}</span><span class="ss-score"></span></b><div class="ss-bar" aria-hidden="true">${WHAT.map(w => `<i style="--k:${w[1]}"></i>`).join('')}</div>`; rank.append(li); return li; });
$('.ss-who').innerHTML = Object.keys(SCORES).map(n => `<button type="button">${n}</button>`).join('');
$('.ss-faders').innerHTML = WHAT.map(([n, k], i) => `<label><i style="--k:${k}"></i>${n}<output></output><input type="range" min="0" max="10" step="1" value="${weight[i]}"></label>`).join('');

function sort() {
  const all = weight.reduce((a, b) => a + b, 0), say = $('.ss-why');
  $$('.ss-who button').forEach(b => b.setAttribute('aria-pressed', b.textContent === who)); $$('.ss-faders output').forEach((o, i) => o.textContent = weight[i]);
  const parts = SCORES[who].map(s => s.map((v, i) => all ? v * weight[i] / all : 0)), total = parts.map(p => p.reduce((a, b) => a + b, 0)), order = MENTORS.map((_, i) => i).sort((a, b) => total[b] - total[a] || a - b);
  const was = rows.map(r => r.offsetTop);
  order.forEach((m, at) => { const r = rows[m]; if (rank.children[at] !== r) rank.insertBefore(r, rank.children[at] ?? null); });
  rows.forEach((r, m) => { $('.ss-score', r).textContent = `${Math.round(total[m])} of 100`; $$('.ss-bar i', r).forEach((b, i) => b.style.setProperty('--w', `${parts[m][i]}%`)); const d = was[m] - r.offsetTop; if (d && !reduced) gsap.fromTo(r, { y: d }, { y: 0, duration: .35, ease: 'power2.out', overwrite: true }); });
  if (!all) { say.textContent = 'Nothing counts, so everyone ties. Raise a slider to rank them.'; return; }
  const [a, b] = order, lead = parts[a].map((v, i) => v - parts[b][i]), top = lead.indexOf(Math.max(...lead));
  say.textContent = Math.round(total[a]) === Math.round(total[b]) ? `${MENTORS[a]} and ${MENTORS[b]} are almost level for ${who}.` : `${MENTORS[a]} comes first for ${who}. The biggest advantage over ${MENTORS[b]} is ${WHAT[top][0].toLowerCase()}.`;
}
$$('.ss-who button').forEach(b => b.onclick = () => { who = b.textContent; sort(); });
$$('.ss-faders input').forEach((r, i) => r.addEventListener('input', () => { weight[i] = +r.value; sort(); }));
sort();
