// The microfilm reader, for one log entry. The text is already in the page; this adds the instruments.
import './shared.js';
import './notes.css';
import { gsap } from 'gsap';
import { figures } from './figures.js';
import { $, reduced } from './lib/dom.js';

const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
const page = $('#page'), here = $('.fiche [aria-current]');

/* Bring this entry's frame into view inside the sheet, without moving the page */
if (here) { const f = here.parentElement; f.scrollTop = here.offsetTop - f.clientHeight / 2 + here.offsetHeight / 2; f.scrollLeft = here.offsetLeft - f.clientWidth / 2 + here.offsetWidth / 2; }

page.querySelectorAll('[data-fig]').forEach(f => figures[f.dataset.fig](f));

/* Reading progress, drawn on the frame in the film sheet */
function progress() { if (!here) return; const r = page.getBoundingClientRect(), v = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); here.style.setProperty('--read', v); }
addEventListener('scroll', progress, { passive: true }); addEventListener('resize', progress); progress();

/* The film slides into the gate, then the lens finds focus */
if (here && !reduced) { gsap.fromTo(page, { filter: 'blur(9px)', opacity: .3 }, { opacity: 1, duration: .45, ease: 'power3.out' }); gsap.to(page, { filter: 'blur(0px)', duration: .55, delay: .2, ease: 'back.out(2)', clearProps: 'filter,transform' }); }

/* Lens and lamp */
const Z = [['Normal', 1], ['Large', 1.18], ['Largest', 1.38]]; let z = Math.min(2, +store.get('lab-lens') || 0), neg = store.get('lab-negative') === '1';
const lens = $('#lens'), lamp = $('#lamp');
const setLens = () => { page.style.setProperty('--zoom', Z[z][1]); lens.style.setProperty('--turn', `${-50 + z * 50}deg`); $('#lens small').textContent = Z[z][0]; lens.setAttribute('aria-label', `Text size: ${Z[z][0]}`); };
const setLamp = () => { document.body.classList.toggle('neg', neg); lamp.setAttribute('aria-pressed', neg); $('#lamp small').textContent = neg ? 'On' : 'Off'; lamp.setAttribute('aria-label', 'Negative: light text on dark'); };
lens.onclick = () => { z = (z + 1) % 3; store.set('lab-lens', z); setLens(); progress(); }; lamp.onclick = () => { neg = !neg; store.set('lab-negative', neg ? 1 : 0); setLamp(); };
setLens(); setLamp();

window.labReady = true;
