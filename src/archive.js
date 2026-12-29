// The archive drawer. The cards are already in the page; this pulls them out as you scroll.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './lib/scroll.js';
import { $, $$, reduced, clamp } from './lib/dom.js';
import { fitCards } from './lib/fit.js';

const tabs = $('.tabs'), cards = $$('.card'); fitCards(cards);
cards.forEach((c, i) => {
  const b = document.createElement('button'); b.type = 'button'; b.innerHTML = `<span>00${i + 1}</span>`; b.append($('.tab', c).textContent); tabs.append(b);
  b.onclick = () => { if (reduced) return setTab(i), c.scrollIntoView({ block: 'center' }); const st = arcT.scrollTrigger; scrollTo({ top: st.start + (st.end - st.start) * ((i + .74) / arcT.duration()), behavior: 'smooth' }); };
});
const tb = $$('button', tabs), setTab = i => tb.forEach((b, j) => b.toggleAttribute('aria-current', i === j)); setTab(0);
let arcT = null;
if (!reduced && cards.length) {
  arcT = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#archive', start: 'top top', end: `+=${cards.length * 107}%`, pin: '.arc-pin', scrub: .5, onUpdate: s => arcT && setTab(clamp(0, cards.length - 1, Math.floor(s.progress * arcT.duration() + .1))) } });
  cards.forEach((c, i) => {
    const ln = $$('[data-d]', c), lines = ln.length > 0; if (lines) gsap.set(ln, { strokeDasharray: '1 1', strokeDashoffset: 1 });
    if (i) arcT.fromTo(c, { yPercent: 112, rotationX: -38 }, { yPercent: 0, rotationX: 0, duration: .42, ease: 'power2.out' }, i - .22);
    if (lines && i) arcT.to(ln, { strokeDashoffset: 0, duration: .3, stagger: { amount: .28 } }, i + .06); else if (lines) gsap.to(ln, { strokeDashoffset: 0, stagger: { amount: .7 }, ease: 'none', scrollTrigger: { trigger: '#archive', start: 'top 45%', end: 'top -45%', scrub: .5 } });
    arcT.fromTo($('.stamp', c), { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .07, ease: 'power3.in' }, i + .62);
    if (i < cards.length - 1) arcT.fromTo($('.body', c), { filter: 'brightness(1)' }, { filter: 'brightness(.72)', duration: .3, immediateRender: false }, i + .82).to($$('.body > *', c), { opacity: 0, duration: .12 }, i + 1.02);
  });
  arcT.to({}, { duration: .12 });
  gsap.from('.drawer', { yPercent: 45, ease: 'none', scrollTrigger: { trigger: '#archive', start: 'top bottom', end: 'top top', scrub: true } });
}

/* Tabbing to a card that is still in the drawer, or covered, brings it to the front */
cards.forEach((c, i) => c.addEventListener('focusin', e => { if (!arcT || !e.target.matches(':focus-visible')) return; const st = arcT.scrollTrigger; scrollTo({ top: st.start + (st.end - st.start) * ((i + .74) / arcT.duration()), behavior: 'instant' }); }));
document.fonts.ready.then(() => ScrollTrigger.refresh());
