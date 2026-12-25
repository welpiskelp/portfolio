// Flight recorder
import { gsap } from 'gsap';
import { $, $$, reduced, clamp } from '../lib/dom.js';
import { surface } from '../lib/surface.js';
import { onEnter, whileVisible } from '../lib/scroll.js';
import { PHASES as NOTES } from '../data/flight.js';
import { entries } from 'virtual:content';

const PEAK = 997.77, PAD = 4, FLY = (() => {        // a small simulated flight, scaled so its peak is the real one
  const dt = .05, z = []; let v = 0, y = 0, t = 0, burn = 0, top = 0, land = 0; for (; t < PAD; t += dt) z.push([0, 0]);
  for (; ; t += dt) { const f = t - PAD, up = !top; if (up) { v += ((f < 2.6 ? 62 : 0) - 9.8 - .00115 * v * Math.abs(v)) * dt; if (f >= 2.6 && !burn) burn = t; if (v <= 0) top = t; } else v += ((y > 260 ? -40 : -15) - v) * dt * 1.6; y += v * dt; if (y <= 0 && top) { land = t; break; } z.push([y, Math.abs(v)]); }
  for (let i = 0; i < 80; i++) z.push([0, 0]); const k = PEAK / Math.max(...z.map(p => p[0])); return { z: z.map(([y, v]) => [y * k, v * k]), dt, burn, top, land, end: (z.length - 1) * dt };
})();
/* When each phase starts, and where its button jumps to */
const TIMES = { Pad: [0, 1.5], Boost: [PAD, PAD + 1.6], Coast: [FLY.burn, (FLY.burn + FLY.top) / 2], Apogee: [FLY.top - .6, FLY.top], Descent: [FLY.top + 1.5, FLY.top + 9], Landed: [FLY.land, FLY.end] };
const PHASES = NOTES.map(([n, who, text, link]) => { const e = link && entries.find(e => e.slug === link[0]); return [n, ...TIMES[n], who, text + (e ? ` <a href="${e.url}">${link[1]}</a>` : '')]; });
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
whileVisible($('#lab'), drawFlight);
onEnter('.flight', () => { if (!reduced && fl.t === 0) launch(); });
document.fonts.ready.then(() => { fl.dirty = true; });
