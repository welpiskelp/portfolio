// A small copy of Kelpfinance's entry box. It follows the same rules for the common cases; the week of spending is invented.
import { $, reduced } from '/src/lib/dom.js';
import { gsap } from 'gsap';

const CATS = { f: 'Eating out & delivery', g: 'Groceries', t: 'Transport & fuel', p: 'Shopping', e: 'Entertainment', v: 'Travel', x: 'Misc' };
const EG = ['450 f swiggy', '900 f pizza /rahul /priya', '2500 v hotel #goa', '+2000 from mum'];
const ALLOWANCE = 35500, WEEK = [['Sun', 21000], ['Mon', 47500], ['Tue', 0], ['Wed', 34500], ['Thu', 92500], ['Fri', 12500]];   // paise, as in the app
const input = $('#kf-in'), svg = $('.kf-sea'), notes = {}; let saved = 0;
const rs = p => `₹${(p / 100).toLocaleString('en-IN', { minimumFractionDigits: p % 100 ? 2 : 0 })}`, esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);

const NUM = String.raw`(?:\d{1,3}(?:,\d{2,3})*,\d{3}|\d+)(?:\.\d{1,2})?`, AMOUNT = new RegExp(`^(?:₹|rs\\.?)?\\s*(${NUM})(?![\\d.])`, 'i');
const LINE = new RegExp(`\\s*\\+?\\s*(?:[a-z]{1,3}\\s+)?(?:₹|rs\\.?)?\\s*${NUM}[^,]*|[^,]+`, 'gi');   // a comma inside 1,200 doesn't end an entry
function read(raw) {
  const income = raw.startsWith('+'), pick = c => [...raw.matchAll(new RegExp(`(?:^|\\s)${c}(\\S+)`, 'g'))].map(m => m[1]);
  const friends = pick('/'), trips = pick('#'); let rest = raw.replace(/^\+\s*/, '').replace(/(^|\s)[/#]\S+/g, ' ').trim(), key = null;
  const first = rest.match(/^([a-z])\s+(?=[\d₹]|rs)/i)?.[1].toLowerCase(); if (!income && Object.hasOwn(CATS, first ?? '')) { key = first; rest = rest.slice(1).trim(); }
  const m = AMOUNT.exec(rest); if (!m) return { error: `Start with an amount, like ${income ? '+2000' : '450 or 99.50'}` };
  const [r, p = ''] = m[1].replace(/,/g, '').split('.'), total = r * 100 + +p.padEnd(2, '0'); if (!total || total > 1e9) return { error: 'Amount must be between ₹0.01 and ₹1 crore' };
  let note = rest.slice(m[0].length).trim().replace(/\s+/g, ' ');
  if (income) return friends.length ? { error: 'Splits don’t work on money received' } : { income, total, note };
  if (trips.length > 1) return { error: 'Use one #event per expense' };
  if (friends.some(f => !/^(?=.*\p{L})[\p{L}\d_-]{1,30}$/u.test(f))) return { error: 'This copy only splits by name, like /rahul' };
  if (new Set(friends.map(f => f.toLowerCase())).size < friends.length) return { error: 'A friend is in the split twice' };
  const [word, ...tail] = note.split(' '); if (!key && Object.hasOwn(CATS, word.toLowerCase())) { key = word.toLowerCase(); note = tail.join(' '); }
  const known = !key && Object.hasOwn(notes, note.toLowerCase()), each = Math.floor(total / (friends.length + 1)); if (known) key = notes[note.toLowerCase()];
  if (!key) return { error: note ? `Which category is “${esc(note)}”? Add its key after the amount` : 'Add a category key after the amount' };
  return { total, note, key, known, friends, each, mine: total - each * friends.length, trip: trips[0] };
}
const lines = () => (input.value.match(LINE) ?? []).map(s => s.trim()).filter(Boolean).map(read);
const everyday = all => all.reduce((t, e) => t + (e.error || e.income || e.trip ? 0 : e.mine), 0);

/* The kelp. The part of a stalk above the water is drawn again in red. */
const BASE = 262, TALL = 235, now = { v: 0 };
function stalk(x, h, seed) {
  if (h < 4) return ''; const at = y => x + Math.sin(y / 34 + seed) * 6 * Math.min(1, y / 30); let stem = `M${at(0)} ${BASE}`, leaves = '';
  for (let y = 6; y < h; y += 6) stem += `L${at(y).toFixed(1)} ${BASE - y}`; stem += `L${at(h).toFixed(1)} ${(BASE - h).toFixed(1)}`;
  for (let y = 16, i = 0; y <= h - 17; y += 19, i++) { const s = (i + seed) % 2 ? 1 : -1, a = at(y), b = BASE - y; leaves += `M${a.toFixed(1)} ${b}q${s * 8} -17 ${s * 27} -14q${s * -5} 17 ${s * -27} 14Z`; }
  return `<path d="${stem}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="${leaves}" fill="currentColor"/>`;
}
function draw() {
  const days = [...WEEK, ['Today', now.v]], most = Math.max(ALLOWANCE * 4, ...days.map(d => d[1])), y = p => TALL * Math.sqrt(p / most), top = BASE - y(ALLOWANCE);
  const kelp = days.map(([, p], i) => stalk(165 + i * 110, y(p), i)).join(''); let wave = `M100 ${top}`; for (let i = 0; i < 20; i++) wave += 'q10 -5 20 0t20 0';
  svg.innerHTML = `<clipPath id="kf-under"><path d="M0 ${top}H900V300H0Z"/></clipPath><clipPath id="kf-over"><path d="M0 -40H900V${top}H0Z"/></clipPath><rect x="${825 - 50}" y="6" width="100" height="${BASE - 6}" fill="#e4d8b6" opacity=".1"/><path d="${wave}V${BASE}H100Z" fill="#3d5a66"/><g clip-path="url(#kf-under)" color="#cbd68f">${kelp}</g><g clip-path="url(#kf-over)" color="#ee7a4a">${kelp}</g><text x="88" y="${top + 6}" text-anchor="end">${rs(ALLOWANCE)}</text>${days.map(([n], i) => `<text x="${165 + i * 110}" y="292" text-anchor="middle"${n === 'Today' ? ' font-weight="700"' : ''}>${n}</text>`).join('')}`;
}
function show() {
  const all = lines(), today = saved + everyday(all), trips = all.some(e => e.trip), over = today - ALLOWANCE;
  $('.kf-out ul').innerHTML = all.map(e => e.error ? `<li class="bad">${e.error}</li>` : e.income ? `<li><b>${rs(e.total)}</b> received${e.note ? `, ${esc(e.note)}` : ''}</li>` : `<li><b>${rs(e.mine)}</b> ${CATS[e.key]}${e.note ? `, ${esc(e.note)}` : ''}${e.friends.length ? `<small>Your share of ${rs(e.total)}. ${e.friends.map(f => `${esc(f)} owes ${rs(e.each)}`).join(', ')}</small>` : ''}${e.trip ? `<small>Added to the trip #${esc(e.trip)}</small>` : ''}${e.known ? '<small>Category remembered from last time</small>' : ''}</li>`).join('') || '<li>Nothing typed yet.</li>';
  const say = `Today: ${rs(today)}, ${over > 0 ? `${rs(over)} over` : over < 0 ? `${rs(-over)} under` : 'exactly on'} the allowance.`; $('.kf-out>p').textContent = say + (trips ? ' Trips are kept out of the kelp.' : '');
  svg.setAttribute('aria-label', `A week of kelp stalks in water. The surface is a daily allowance of ${rs(ALLOWANCE)}. ${say}`);
  if (reduced) { now.v = today; draw(); } else gsap.to(now, { v: today, duration: .6, ease: 'power2.out', overwrite: true, onUpdate: draw });
}
$('.kf-keys').textContent = `Categories: ${Object.entries(CATS).map(([k, n]) => `${k} ${n.toLowerCase()}`).join(', ')}.`;
EG.forEach(t => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => { input.value = t; show(); }; $('.kf-eg').append(b); });
input.addEventListener('input', show);
$('.kf-form').addEventListener('submit', e => { e.preventDefault(); const all = lines(); if (!all.length || all.some(x => x.error)) return show(); saved += everyday(all); all.forEach(x => { if (x.key && x.note) notes[x.note.toLowerCase()] = x.key; }); input.value = ''; show(); });
$('.kf-clear').onclick = () => { saved = 0; input.value = ''; show(); input.focus(); };
draw(); show();
