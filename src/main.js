import '@fontsource-variable/workbench/full.css';
import '@fontsource-variable/martian-mono/wdth.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import * as draw from './drawings.js';

gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = gsap.utils.clamp;
const css = (e, k, v) => e.style.setProperty(k, v);

/* ---------- Film grain ---------- */
{ const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'), d = x.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $('.grain').style.backgroundImage = `url(${c.toDataURL()})`; }

/* ---------- Analog meters ---------- */
function meter(host, label, lo, hi) {
  let k = ''; for (let i = 0; i <= 20; i++) { const a = (-52 + i * 5.2) * Math.PI / 180, l = i % 5 ? 6 : 12; k += `<path d="M${100 + Math.sin(a) * 84} ${112 - Math.cos(a) * 84}L${100 + Math.sin(a) * (84 + l)} ${112 - Math.cos(a) * (84 + l)}" stroke="${i > 15 ? '#b2531f' : '#2b2219'}" stroke-width="${i % 5 ? 1.4 : 2.4}"/>`; }
  host.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M33.8 60.3A84 84 0 0 1 166.2 60.3" fill="none" stroke="#2b2219" stroke-width="1.6"/>${k}<g class="nd"><path d="M100 112V31" stroke="#b2531f" stroke-width="2.6"/></g><circle cx="100" cy="112" r="9" fill="#2b2219"/><text class="sv-t" x="100" y="143" text-anchor="middle">${label}</text><text class="sv-t" x="8" y="122" style="font-size:10px">${lo}</text><text class="sv-t" x="192" y="122" text-anchor="end" style="font-size:10px">${hi}</text></svg>`;
  const nd = $('.nd', host), set = v => gsap.set(nd, { rotation: -52 + v * 104, svgOrigin: '100 112' }); set(0);
  const s = { v: 0, vel: 0, to: 0 }; meters.push(() => { if (reduced) { if (s.v !== s.to) { s.v = s.to; set(s.v); } return; } s.vel += (s.to - s.v) * .035; s.vel *= .88; if (Math.abs(s.vel) + Math.abs(s.to - s.v) > .0004) { s.v += s.vel; set(clamp(-.04, 1.06, s.v)); } });
  return { set: v => s.to = v, kick: () => { s.vel += .09; } };
}
const meters = [], mains = meter($('[data-meter=mains]'), 'Volts', '0', '240');

/* ---------- Initialization ---------- */
const BOOT = ['Main power ............ on', 'Tube heaters .......... warm', 'Core memory ........... 64K, no faults', 'Tape reader ........... 3 experiments found', 'Laboratory ............ instruments responding', 'Transmitter ........... standing by', 'Operator .............. Aarush', '', 'Facility ready.'].join('\n').replace(/ \.{2,} /g, m => innerWidth < 700 ? ': ' : m);
const boot = $('.boot'), h1 = $('.tube h1'), sw = $('.mains'), tile = $$('.annun a[href^="#"]'), sec = tile.map(a => $(a.getAttribute('href')));
const TXT = h1.textContent; h1.setAttribute('aria-label', TXT); h1.textContent = TXT.replace(/0/g, 'O'); // this face dots its zeros, which reads as @ at display size
let heroT = null;
function power(p) {                              // 0 dormant, 1 fully running
  css(sw, '--p', clamp(0, 1, p / .06)); sw.setAttribute('aria-pressed', p > .05); mains.set(clamp(0, .8, (p - .04) * 4) * (p > .12 && p < .16 ? .8 : 1));
  const n = Math.round(BOOT.length * clamp(0, 1, (p - .22) / .36)); boot.textContent = p >= .22 ? BOOT.slice(0, n) + (n < BOOT.length ? '\u2588' : '') : '';
  boot.style.opacity = p > .66 ? 0 : 1;
  tile[0].classList.toggle('lit', p > .1);
}
if (reduced) { power(1); css(h1, '--h', 1); gsap.set('.intro', { opacity: 1 }); }
else {
  gsap.set('.pic', { transformOrigin: '50% 50%' });
  const s = { p: 0 };
  heroT = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#init', start: 'top top', end: '+=230%', pin: true, scrub: .5 } })
    .to(s, { p: 1, duration: 1, onUpdate: () => power(s.p) }, 0)
    .to('.beam', { opacity: 1, scaleX: 1, duration: .05, ease: 'power2.in' }, .1).to('.beam', { scaleY: 260, opacity: 0, duration: .07, ease: 'power2.out' }, .15)
    .fromTo('.glass', { backgroundColor: 'rgba(203,214,143,0)' }, { backgroundColor: 'rgba(203,214,143,.09)', duration: .07 }, .15)
    .fromTo('.pic', { scaleY: .96 }, { scaleY: 1, duration: .07 }, .15)
    .fromTo(h1, { '--h': 0 }, { '--h': 1, duration: .1 }, .64)
    .to('.intro', { opacity: 1, duration: .08 }, .74);
  power(0);
}
sw.addEventListener('click', () => { if (!heroT) return; const st = heroT.scrollTrigger, on = st.progress < .6; gsap.to(window, { duration: on ? 3.4 : 1.6, ease: 'none', onUpdate() { scrollTo(0, gsap.utils.interpolate(from, to, this.ratio)); } }); const from = scrollY, to = on ? st.start + (st.end - st.start) * .9 : st.start; });

/* ---------- Archive ---------- */
// name, card colour, drawing, summary, [label, detail], built with, stamp
const CARDS = [
  ['SkillSync', '#e8dcb9', 'skillsync', 'A full-stack platform that matches people with mentors, and can explain every match.', ['Method', 'Ranks each pair on skill similarity, complementary skills, experience fit and diversity of skills.'], 'Django, PostgreSQL', 'Full stack'],
  ['Tracktion', '#dccb9f', 'tracktion', 'Schedules trains running both ways on multi-track railways, keeping priority-weighted delay low.', ['Method', 'Learns from local congestion and train priority, so the same policy can be reused on other networks.'], 'Python, discrete-event simulation', 'Q-learning'],
  ['ROP Detection', '#e8dcb9', 'retina', 'Screens retinal images for retinopathy of prematurity, a major cause of preventable childhood blindness.', ['Result', '86.9% accuracy, 77.2% sensitivity and 87.5% specificity on the test set.'], 'ResNet-18, transfer learning', 'AUC 0.874'],
];
const box = $('.cards'), tabs = $('.tabs');
CARDS.forEach(([n, c, d, a, f, k, s], i) => {
  box.insertAdjacentHTML('beforeend', `<article class="card" style="--i:${i};--c:${c}"><div class="tab" aria-hidden="true">${n}</div><div class="body"><div class="txt"><h3>${n}</h3><p>${a}</p><dl><div><dt>${f[0]}</dt><dd>${f[1]}</dd></div><div><dt>Built with</dt><dd>${k}</dd></div></dl></div>${draw[d]}<span class="stamp">${s}</span></div></article>`);
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>00${i + 1}</span>${n}`; tabs.append(b);
  b.onclick = () => { if (reduced) return setTab(i), $$('.card')[i].scrollIntoView({ block: 'center' }); const st = arcT.scrollTrigger; scrollTo({ top: st.start + (st.end - st.start) * ((i + .74) / arcT.duration()), behavior: 'smooth' }); };
});
const cards = $$('.card'), tb = $$('button', tabs), setTab = i => tb.forEach((b, j) => b.toggleAttribute('aria-current', i === j)); setTab(0);
let arcT = null;
if (!reduced) {
  arcT = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#archive', start: 'top top', end: '+=320%', pin: '.arc-pin', scrub: .5, onUpdate: s => arcT && setTab(clamp(0, CARDS.length - 1, Math.floor(s.progress * arcT.duration() + .1))) } });
  cards.forEach((c, i) => {
    const ln = $$('[data-d]', c); gsap.set(ln, { strokeDasharray: '1 1', strokeDashoffset: 1 });
    if (i) arcT.fromTo(c, { yPercent: 112, rotationX: -38 }, { yPercent: 0, rotationX: 0, duration: .42, ease: 'power2.out' }, i - .22);
    if (i) arcT.to(ln, { strokeDashoffset: 0, duration: .3, stagger: { amount: .28 } }, i + .06); else gsap.to(ln, { strokeDashoffset: 0, stagger: { amount: .7 }, ease: 'none', scrollTrigger: { trigger: '#archive', start: 'top 45%', end: 'top -45%', scrub: .5 } });
    arcT.fromTo($('.stamp', c), { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .07, ease: 'power3.in' }, i + .62);
    if (i < CARDS.length - 1) arcT.fromTo($('.body', c), { filter: 'brightness(1)' }, { filter: 'brightness(.72)', duration: .3, immediateRender: false }, i + .82).to($$('.body > *', c), { opacity: 0, duration: .12 }, i + 1.02);
  });
  arcT.to({}, { duration: .12 });
  gsap.from('.drawer', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '#archive', start: 'top bottom', end: 'top top', scrub: true } });
}

/* ---------- Slide viewer ---------- */
/* Every image in src/slides is a slide. Its file name is its title; a leading "01-" only sets the order. */
const SLIDES = Object.entries(import.meta.glob('./slides/*.{jpg,jpeg,png,webp,avif,gif,svg,JPG,JPEG,PNG}', { query: '?url', import: 'default', eager: true })).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([p, url]) => ({ url, title: p.replace(/^.*\/(\d{1,2}-)?|\.\w+$/g, '') }));
const dial = $('.dial'), pic = $('.scr img'), st = { i: 0, noise: 0, turn: 0 };
function slide(i, instant) {
  const n = SLIDES.length; if (!n) { $('.slide-t').textContent = 'No slides loaded'; pic.hidden = dial.disabled = true; return; }
  st.turn += i - st.i; st.i = (i % n + n) % n; const s = SLIDES[st.i];
  pic.src = s.url; pic.alt = s.title; $('.slide-t').textContent = s.title; $('.slide-n').textContent = `${st.i + 1} of ${n}`;
  dial.setAttribute('aria-label', `Next slide. Showing ${s.title}, ${st.i + 1} of ${n}`);
  new Image().src = SLIDES[(st.i + 1) % n].url;
  gsap.to(dial, { rotation: -60 + st.turn * 40, duration: reduced || instant ? 0 : .3, ease: 'back.out(2)', overwrite: true });
  if (!reduced && !instant) { gsap.fromTo(st, { noise: 1 }, { noise: 0, duration: .5, ease: 'power2.in', overwrite: true }); gsap.fromTo(pic, { yPercent: 14 }, { yPercent: 0, duration: .45, ease: 'power3.out', overwrite: true }); }
}
slide(0, true);
{ let from = null, last = 0, moved = false;
  dial.addEventListener('pointerdown', e => { from = e.clientX - e.clientY; last = 0; moved = false; dial.setPointerCapture(e.pointerId); });
  dial.addEventListener('pointermove', e => { if (from === null) return; const n = Math.round((e.clientX - e.clientY - from) / 36); if (n !== last) { slide(st.i + n - last); last = n; moved = true; } });
  dial.addEventListener('pointerup', () => from = null); dial.addEventListener('pointercancel', () => from = null);
  dial.addEventListener('click', () => { if (!moved) slide(st.i + 1); moved = false; });
  dial.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); slide(st.i + d); } }); }
const surface = cv => { const x = cv.getContext('2d'); return f => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio, 2); if (!w) return; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; } x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); f(x, w, h); }; };
/* Static between slides */
const snow = $('.scr canvas'), sx = snow.getContext('2d'); snow.width = 200; snow.height = 130; let snowy = false;
function drawSnow() {
  if (st.noise < .01) { if (snowy) { sx.clearRect(0, 0, 200, 130); snowy = false; } return; }
  const d = sx.createImageData(200, 130); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 230; d.data[i] = v; d.data[i + 1] = v * .97; d.data[i + 2] = v * .78; d.data[i + 3] = 255 * st.noise; } sx.putImageData(d, 0, 0); snowy = true;
}

/* ---------- Orrery ---------- */
const ORB = [['Vision', 'Computer vision. How little does a machine need to see to know where it is?', 50, 46, 2.9, 6], ['Learning', 'Learning from small data. Most of the world never gets a million examples.', 90, 82, 1.7, 8], ['Emergence', 'Emergence. Simple parts, surprising wholes. Birds, traffic, markets.', 132, 120, 1, 10], ['Astronomy', 'Astronomy. The oldest open dataset there is, and it’s overhead every night.', 174, 158, .6, 8]];
const osv = $('.orrery svg'), otx = $('.orr-t'), clock = $('.orrery input'), od = { t: 120, push: 0 };
osv.innerHTML = `<g transform="rotate(-12)">${Array.from({ length: 36 }, (_, i) => { const a = i / 18 * Math.PI; return `<path d="M${Math.cos(a) * 186} ${Math.sin(a) * 169}L${Math.cos(a) * 192} ${Math.sin(a) * 174.5}" stroke="#8d8160"/>`; }).join('')}<path d="M-196 0H196M0-176V176" stroke="#8d8160" stroke-width=".7" stroke-dasharray="2 5"/>${ORB.map(o => `<g class="orb"><ellipse rx="${o[2]}" ry="${o[3]}"/><ellipse class="hit" rx="${o[2]}" ry="${o[3]}"/></g>`).join('')}<circle r="15" fill="#c8703a"/><circle r="21" fill="none" stroke="#c8703a"/></g>${ORB.map((o, i) => `<g class="bd" tabindex="0" role="button" aria-label="${o[0]}" data-i="${i}"><circle r="20" fill="transparent"/><circle r="${o[5]}" fill="${i % 2 ? '#cbd68f' : '#e4d8b6'}"/><text y="${-o[5] - 6}" text-anchor="middle">${o[0]}</text></g>`).join('')}`;
const orbs = $$('.orb', osv), bds = $$('.bd', osv), pick = i => { orbs.forEach((g, j) => g.classList.toggle('sel', i === j)); otx.textContent = ORB[i][1]; };
orbs.forEach((g, i) => { g.onclick = () => pick(i); g.onpointerenter = e => e.pointerType === 'mouse' && pick(i); }); bds.forEach((g, i) => { g.onclick = g.onfocus = () => pick(i); g.onpointerenter = () => pick(i); g.onkeydown = e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i)); });
clock.setAttribute('aria-label', 'Turn the clock'); clock.addEventListener('input', () => od.t = +clock.value);
let osc = 120; function drawOrr(scroll) { osc += (od.t + scroll * 160 - osc) * (reduced ? 1 : .1); const c = Math.cos(-.2094), s = Math.sin(-.2094); ORB.forEach((o, i) => { const a = (osc - 280) * .0126 * o[4] + i * 2.2 - .5, x = Math.cos(a) * o[2], y = Math.sin(a) * o[3]; bds[i].setAttribute('transform', `translate(${x * c - y * s} ${x * s + y * c})`); }); }

/* ---------- Working level ---------- */

/* ---------- Tool index ---------- */
/* Drawer, then its tools. After a tool, list the projects that used it. */
const TOOLS = {
  'Programming': { Python: ['SkillSync', 'Tracktion', 'ROP Detection'], C: [], 'C++': [], SQL: ['SkillSync'], MATLAB: [] },
  'Frameworks and libraries': { PyTorch: ['ROP Detection'], OpenCV: [], NumPy: [], Pandas: [] },
  'Distributed systems': { 'Apache Spark': [], Hadoop: [], Hive: [], HPCC: [], ECL: [] },
  'Developer tools': { Git: [], Linux: [], 'VS Code': [], Docker: [] },
};
const ixf = $('.ix-files'), ixp = $('.ix-pr'), used = {}, and = a => a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a.at(-1)}`, key = (n, box) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.setAttribute('aria-pressed', false); box.append(b); return b; };
const pull = (b, text, code, hits) => { const off = b.getAttribute('aria-pressed') === 'true'; $$('.index button').forEach(e => { e.setAttribute('aria-pressed', !off && e === b); e.classList.toggle('hit', !off && hits.includes(e.textContent)); }); $('.index').classList.toggle('sorted', !off); $('.ix-t').textContent = off ? IDLE[0] : text; punch(off ? IDLE[1] : code); };
CARDS.forEach(([n]) => { const b = key(n, ixp), t = used[n] = Object.values(TOOLS).flatMap(g => Object.keys(g).filter(k => g[k].includes(n))); b.onclick = () => pull(b, `${n} used ${and(t)}.`, `${n}: ${t.join(', ')}`, t); });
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

/* ---------- Flight recorder ---------- */
/* Phase, where its button jumps to (seconds, filled in below), who it was with, what I did */
const PEAK = 997.77, PAD = 4, FLY = (() => {        // a small simulated flight, scaled so its peak is the real one
  const dt = .05, z = []; let v = 0, y = 0, t = 0, burn = 0, top = 0, land = 0; for (; t < PAD; t += dt) z.push([0, 0]);
  for (; ; t += dt) { const f = t - PAD, up = !top; if (up) { v += ((f < 2.6 ? 62 : 0) - 9.8 - .00115 * v * Math.abs(v)) * dt; if (f >= 2.6 && !burn) burn = t; if (v <= 0) top = t; } else v += ((y > 260 ? -40 : -15) - v) * dt * 1.6; y += v * dt; if (y <= 0 && top) { land = t; break; } z.push([y, Math.abs(v)]); }
  for (let i = 0; i < 80; i++) z.push([0, 0]); const k = PEAK / Math.max(...z.map(p => p[0])); return { z: z.map(([y, v]) => [y * k, v * k]), dt, burn, top, land, end: (z.length - 1) * dt };
})();
const PHASES = [
  ['Pad', 0, 1.5, 'Othsis Systems', 'A state machine steps the flight through its phases. It saves its place as it goes, so the computer can pick up again after losing power.'],
  ['Boost', PAD, PAD + 1.6, 'Othsis Systems', 'Before anything burned for real, I built simulation tools to study propulsion and flight performance.'],
  ['Coast', FLY.burn, (FLY.burn + FLY.top) / 2, 'Othsis Systems', 'The motor is out and the rocket is still climbing. I wrote the filtering that finds the top, by comparing windows of altitude readings. <a href="./blog.html#apogee">Read how it works</a>'],
  ['Apogee', FLY.top - .6, FLY.top, 'Team Antariksh', '997.77 m, aiming for 1 km. I lead avionics for the team, which placed first nationally at the ISRO Rocketry Competition.'],
  ['Descent', FLY.top + 1.5, FLY.top + 9, 'Team Antariksh', 'On the same flight, the rocket deployed its payload in midair.'],
  ['Landed', FLY.land, FLY.end, 'Othsis Systems', 'Next problem: landing the rocket itself. I supported early work on a reusable one that takes off and lands upright.'],
];
const fl = { t: 0, ph: -1, dirty: true }, flc = $('.fl-paper canvas'), flp = surface(flc), flr = $('.fl-ctl input'), fln = $('.fl-note'); let flying = null;
PHASES.forEach(([n, , to]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.onclick = () => { flying?.kill(); fln.setAttribute('aria-live', 'polite'); gsap.to(fl, { t: to, duration: reduced ? 0 : .8, ease: 'power2.inOut', overwrite: true, onUpdate: flight }); }; $('.fl-ph').append(b); });
const flAt = t => FLY.z[clamp(0, FLY.z.length - 1, Math.round(t / FLY.dt))];
function flight() {
  fl.t = clamp(0, FLY.end, fl.t); fl.dirty = true; flr.value = fl.t / FLY.end * 1000; const s = fl.t - PAD, i = PHASES.findLastIndex(p => fl.t >= p[1] - .001);
  $('.fl-alt').textContent = `${Math.round(flAt(fl.t)[0]).toLocaleString('en-GB')} m`; $('.fl-time').textContent = s < 0 ? `${Math.ceil(-s)} s to launch` : `${Math.floor(s)} s after launch`; flr.setAttribute('aria-valuetext', `${PHASES[i][0]}, ${$('.fl-time').textContent}`);
  if (i !== fl.ph) { fl.ph = i; fln.innerHTML = `<h4>${PHASES[i][3]}</h4><p>${PHASES[i][4]}</p>`; $$('.fl-ph button').forEach((b, j) => b.setAttribute('aria-pressed', i === j)); }
}
function launch() { fln.removeAttribute('aria-live'); gsap.killTweensOf(fl); fl.t = 0; flying = gsap.to(fl, { t: FLY.end, duration: 16, ease: 'none', onUpdate: flight }); }
const grab = () => { gsap.killTweensOf(fl); };
flr.addEventListener('input', () => { grab(); fl.t = flr.value / 1000 * FLY.end; flight(); });
$('.fl-go').onclick = () => { if (reduced) { fl.t = FLY.end; flight(); } else launch(); };
{ let x0 = null, t0 = 0; flc.addEventListener('pointerdown', e => { grab(); x0 = e.clientX; t0 = fl.t; flc.setPointerCapture(e.pointerId); });
  flc.addEventListener('pointermove', e => { if (x0 !== null) { fl.t = t0 - (e.clientX - x0) / (flc.clientWidth * .8) * FLY.end; flight(); } });
  for (const n of ['pointerup', 'pointercancel']) flc.addEventListener(n, () => x0 = null); }
function drawFlight() {
  if (!fl.dirty) return; fl.dirty = false;
  flp((x, w, h) => {
    const pen = w * .86, k = w * .8 / FLY.end, X = t => pen - (fl.t - t) * k, top = 44, base = h * .66, sb = h - 62, Y = v => base - v / 1080 * (base - top), S = v => sb - v / 170 * (sb - base - 22);
    x.fillStyle = '#ece0bd'; x.fillRect(0, 0, w, h);
    const off = -(fl.t * k); x.lineWidth = 1;
    for (let i = Math.floor(-off / (k * 2)) - Math.ceil(pen / (k * 2)) - 1, e = i + Math.ceil(w / (k * 2)) + 3; i < e; i++) { const g = pen + off + i * k * 2; x.strokeStyle = i % 5 ? 'rgba(163,74,25,.16)' : 'rgba(163,74,25,.42)'; x.beginPath(); x.moveTo(g, 24); x.lineTo(g, h - 24); x.stroke(); }
    for (let v = 0; v <= 1000; v += 125) { x.strokeStyle = v % 500 ? 'rgba(163,74,25,.16)' : 'rgba(163,74,25,.42)'; x.beginPath(); x.moveTo(0, Y(v)); x.lineTo(w, Y(v)); x.stroke(); }
    x.strokeStyle = 'rgba(163,74,25,.42)'; x.beginPath(); x.moveTo(0, sb); x.lineTo(w, sb); x.stroke();
    x.fillStyle = '#1a1511'; for (let p = ((pen + off) % 24 + 24) % 24 - 24; p < w + 24; p += 24) for (const q of [12, h - 12]) { x.beginPath(); x.arc(p, q, 4.5, 0, 7); x.fill(); }
    x.font = '700 15px "Courier Prime",monospace'; x.textAlign = 'center';
    for (const [n, t] of [['Launch', PAD], ['Apogee', FLY.top], ['Landed', FLY.land]]) if (fl.t >= t - .01) { x.strokeStyle = '#1a1511'; x.setLineDash([4, 5]); x.beginPath(); x.moveTo(X(t), top - 8); x.lineTo(X(t), sb); x.stroke(); x.setLineDash([]); x.fillText(n, Math.max(32, X(t)), h - 36); }
    x.lineJoin = 'round'; const n = Math.round(fl.t / FLY.dt);
    for (const [j, F, col, lw] of [[1, S, '#a34a19', 2], [0, Y, '#1a1511', 3]]) { x.strokeStyle = col; x.lineWidth = lw; x.beginPath(); x.moveTo(0, F(0)); for (let i = 0; i <= n; i += 2) x.lineTo(X(i * FLY.dt), F(FLY.z[i][j])); x.lineTo(pen, F(flAt(fl.t)[j])); x.stroke();
      const py = F(flAt(fl.t)[j]); x.strokeStyle = '#2a2219'; x.lineWidth = 6; x.beginPath(); x.moveTo(w, j ? sb - 20 : (top + base) / 2); x.lineTo(pen + 14, py); x.stroke(); x.fillStyle = col; x.beginPath(); x.moveTo(pen, py); x.lineTo(pen + 18, py - 6); x.lineTo(pen + 18, py + 6); x.fill(); }
    x.textAlign = 'left'; x.font = '400 14px "Courier Prime",monospace'; for (const [s, y, c] of [['1,000 m', Y(1000) - 6, '#1a1511'], ['altitude', base - 7, '#1a1511'], ['speed', sb - 7, '#a34a19']]) { const tw = x.measureText(s).width; x.fillStyle = '#ece0bd'; x.fillRect(6, y - 12, tw + 8, 16); x.fillStyle = c; x.fillText(s, 10, y); }
  });
}
new ResizeObserver(() => fl.dirty = true).observe(flc); fl.t = reduced ? FLY.top : 0; flight();

/* ---------- Units power up as they come into view ---------- */
const start = (el, fn) => reduced ? fn() : ScrollTrigger.create({ trigger: el, start: 'top 72%', once: true, onEnter: fn });
start('.scope', () => { if (!reduced) gsap.fromTo(st, { noise: 1 }, { noise: 0, duration: 1.2, ease: 'power2.in', overwrite: true }); });
start('.flight', () => { if (!reduced && fl.t === 0) launch(); });
if (!reduced) gsap.fromTo('.orrery', { filter: 'brightness(.25)' }, { filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: '.orrery', start: 'top 85%', end: 'top 35%', scrub: true } });

/* ---------- Transmission ---------- */
const OUTMSG = 'OUTGOING MESSAGE\nTo: anyone listening\n\nThe facility is online. Looking for collaborators, hard questions and interesting data.', out = $('.out'), msg = $('#msg');
let typed = reduced ? OUTMSG.length : 0, tapeX = 0;
const showOut = () => out.textContent = OUTMSG.slice(0, typed) + (typed < OUTMSG.length ? '\u2588' : ''); showOut();
if (!reduced) {
  ScrollTrigger.create({ trigger: '#transmission', start: 'top 55%', end: 'top -2%', scrub: true, onUpdate: s => { typed = Math.round(s.progress * OUTMSG.length); showOut(); } });
  gsap.fromTo('.tx-bg', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '#transmission', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
msg.addEventListener('input', () => { $('.note').textContent = 'Opens in your email app, addressed to hello@example.com'; });
const tape = surface($('.tapebox canvas')); let run = 0;
function drawTape() {                            // each column is one character, punched in 8-bit ASCII
  const s = msg.value || OUTMSG.slice(0, typed); tapeX += ((s.length) - tapeX) * (reduced ? 1 : .14);
  tape((x, w, h) => { const c = 13, end = w * .8 - run; x.fillStyle = '#e4cf98'; x.fillRect(0, 0, Math.max(0, end + 26), h); x.fillStyle = '#1f1812'; const n = Math.ceil(w / c) + 2;
    for (let k = 0; k < n; k++) { const i = Math.ceil(tapeX) - 1 - k, px = end - (tapeX - i - 1) * c - c / 2; if (px < -8) break; x.beginPath(); x.arc(px, h * .58, 1.6, 0, 7); x.fill(); if (i < 0) continue; const v = s.charCodeAt(i) & 255; for (let b = 0; b < 8; b++) if (v >> b & 1) { const row = b < 3 ? b : b + 1; x.beginPath(); x.arc(px, h * (.9 - row * .1), h * .042, 0, 7); x.fill(); } }
  });
}
$('.tele').addEventListener('submit', e => {
  e.preventDefault(); const body = msg.value.trim(), note = $('.note'); if (!body) { note.textContent = 'The tape is blank. Type a message first.'; msg.focus(); return; }
  note.textContent = 'Sending the tape to your email app.'; const go = () => { location.href = `mailto:hello@example.com?subject=${encodeURIComponent('Message for Research Facility 001')}&body=${encodeURIComponent(body)}`; };
  const o = { v: 0 }; if (reduced) go(); else gsap.to(o, { v: innerWidth, duration: 1.1, ease: 'power2.in', onUpdate: () => run = o.v, onComplete: () => { go(); gsap.to(o, { v: 0, duration: .5, delay: .8, onUpdate: () => run = o.v }); } });
});

/* ---------- Annunciator ---------- */
sec.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: t => { if (t.isActive) tile.forEach((a, j) => { a.toggleAttribute('aria-current', i === j && (i > 0)); if (i) a.classList.toggle('lit', j <= i); else if (j) a.classList.remove('lit'); }); } }));
tile.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); goTo(i); }));
function goTo(i, instant) { const st = i === 0 ? heroT?.scrollTrigger : i === 1 ? arcT?.scrollTrigger : null; scrollTo({ top: st ? st.start + (i ? (st.end - st.start) * .14 : 0) : sec[i].getBoundingClientRect().top + scrollY, behavior: reduced || instant ? 'instant' : 'smooth' }); }

/* ---------- Frame ---------- */
const vis = new Map(); const io = new IntersectionObserver(es => es.forEach(e => vis.set(e.target, e.isIntersecting))); const L = $('#lab'), T = $('.tapebox'); io.observe(L); io.observe(T);
gsap.ticker.add(t => { if (document.hidden) return; meters.forEach(f => f()); if (vis.get(L)) { drawSnow(); drawFlight(); drawOrr(reduced ? 0 : clamp(0, 3, 1 - L.getBoundingClientRect().top / innerHeight)); } if (vis.get(T)) drawTape(); });
document.fonts.ready.then(() => { ScrollTrigger.refresh(); fl.dirty = true; const i = sec.findIndex(s => '#' + s.id === location.hash); if (i > 0) goTo(i, true); });
