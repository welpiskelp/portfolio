// Slide viewer
import { gsap } from 'gsap';
import { $, reduced } from '../lib/dom.js';
import { onEnter, whileVisible } from '../lib/scroll.js';

/* Every image in src/slides is a slide. Its file name is its title; a leading "01-" only sets the order. */
const SLIDES = Object.entries(import.meta.glob('../slides/*.{jpg,jpeg,jfif,png,apng,webp,avif,gif,bmp,svg,JPG,JPEG,JFIF,PNG,APNG,WEBP,AVIF,GIF,BMP,SVG}', { query: '?url', import: 'default', eager: true })).sort(([a], [b]) => a.localeCompare(b, undefined, { numeric: true })).map(([p, url]) => ({ url, title: p.replace(/^.*\/(\d{1,2}-)?|\.\w+$/g, '') }));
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
/* Static between slides */
const snow = $('.scr canvas'), sx = snow.getContext('2d'); snow.width = 200; snow.height = 130; let snowy = false;
function drawSnow() {
  if (st.noise < .01) { if (snowy) { sx.clearRect(0, 0, 200, 130); snowy = false; } return; }
  const d = sx.createImageData(200, 130); for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 230; d.data[i] = v; d.data[i + 1] = v * .97; d.data[i + 2] = v * .78; d.data[i + 3] = 255 * st.noise; } sx.putImageData(d, 0, 0); snowy = true;
}
whileVisible($('#lab'), drawSnow);
onEnter('.scope', () => { if (!reduced) gsap.fromTo(st, { noise: 1 }, { noise: 0, duration: 1.2, ease: 'power2.in', overwrite: true }); });
