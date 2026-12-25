// Tool index. The links between tools and projects come from each project.json.
import { gsap } from 'gsap';
import { $, $$, reduced } from '../lib/dom.js';
import { projects, tools } from 'virtual:content';

/* Drawer, then its tools. After a tool, the projects that used it. */
const TOOLS = Object.fromEntries(tools.map(g => [g.name, Object.fromEntries(g.tools.map(t => [t, projects.filter(p => p.tools.includes(t)).map(p => p.title)]))]));
const ixf = $('.ix-files'), ixp = $('.ix-pr'), and = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`, key = (n, box) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', false); box.append(b); return b; };
const pull = (b, text, code, hits) => { const off = b.getAttribute('aria-pressed') === 'true'; $$('.index button').forEach(e => { e.setAttribute('aria-pressed', !off && e === b); e.classList.toggle('hit', !off && hits.includes(e.textContent)); }); $('.index').classList.toggle('sorted', !off); $('.ix-t').textContent = off ? IDLE[0] : text; punch(off ? IDLE[1] : code); };
projects.forEach(({ title: n, tools: t }) => { const b = key(n, ixp); b.onclick = () => pull(b, `${n} used ${and(t)}.`, `${n}: ${t.join(', ')}`, t); });
for (const [g, set] of Object.entries(TOOLS)) { const f = document.createElement('div'); f.className = 'ix-f'; f.setAttribute('role', 'group'); f.setAttribute('aria-label', g); f.innerHTML = `<h4>${g}</h4><div></div>`; ixf.append(f); for (const [n, p] of Object.entries(set)) { const b = key(n, f.lastChild); b.onclick = () => pull(b, p.length ? `${n}: used in ${and(p)}.` : `${n}, filed under ${g.toLowerCase()}.`, `${n}: ${p.length ? p.join(', ') : g}`, p); } }
/* The card is punched in the real IBM 029 code, one character per column */
const ROWS = [12, 11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9], SPECIAL = { '+': [12, 8, 6], ',': [0, 8, 3], ':': [8, 2], '.': [12, 8, 3], '-': [11] };
const holes = c => { const i = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.indexOf(c); return i >= 0 ? i < 9 ? [12, i + 1] : i < 18 ? [11, i - 8] : [0, i - 16] : /\d/.test(c) ? [+c] : SPECIAL[c] || []; };
const IDLE = ['Every tool is on file. Nothing pulled yet.', `${Object.values(TOOLS).flatMap(Object.keys).length} tools on file`];
function punch(s) {
  const X = i => 26 + i * 13.6; let o = '<path d="M20 1H699V213H1V20Z" fill="#d9c696" stroke="#1a1511" stroke-width="2"/><g fill="#a34a19" opacity=".5" font-size="9" text-anchor="middle">';
  ROWS.slice(2).forEach((r, y) => { for (let i = 0; i < 48; i++) o += `<text x="${X(i)}" y="${69 + y * 14.6}">${r}</text>`; }); o += '</g>';
  [...s.toUpperCase().slice(0, 48)].forEach((c, i) => { o += `<g class="col"><text x="${X(i)}" y="20" text-anchor="middle" font-size="15" font-weight="700" fill="#1a1511">${c}</text>${holes(c).map(r => `<rect x="${X(i) - 4}" y="${30.5 + ROWS.indexOf(r) * 14.6}" width="8" height="11.5" fill="#1a1511"/>`).join('')}</g>`; });
  const v = $('.ix-card'); v.innerHTML = o; if (!reduced) gsap.from($$('.col', v), { opacity: 0, duration: .01, stagger: .016 });
}
$('.ix-t').textContent = IDLE[0]; punch(IDLE[1]);
