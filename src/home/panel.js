// Lights the panel as each system comes on, and scrolls to it
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { reduced } from '../lib/dom.js';
import { heroT } from './power.js';
import { arcT } from './archive.js';
import { sec, tile } from './sections.js';

sec.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 50%', end: 'bottom 50%', onToggle: t => { if (t.isActive) tile.forEach((a, j) => { a.toggleAttribute('aria-current', i === j && (i > 0)); if (i) a.classList.toggle('lit', j <= i); else if (j) a.classList.remove('lit'); }); } }));
tile.forEach((a, i) => a.addEventListener('click', e => { e.preventDefault(); goTo(i); }));
function goTo(i, instant) { const st = i === 0 ? heroT?.scrollTrigger : i === 1 ? arcT?.scrollTrigger : null; scrollTo({ top: st ? st.start + (i ? (st.end - st.start) * .14 : 0) : sec[i].getBoundingClientRect().top + scrollY, behavior: reduced || instant ? 'instant' : 'smooth' }); }
document.fonts.ready.then(() => { ScrollTrigger.refresh(); const i = sec.findIndex(s => '#' + s.id === location.hash); if (i > 0) goTo(i, true); });
