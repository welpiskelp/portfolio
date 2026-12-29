// Latest project and latest blog: the card comes out of the drawer, and the film frame lights up
import { gsap } from 'gsap';
import { $, $$, reduced } from '../lib/dom.js';
import { onEnter } from '../lib/scroll.js';
import { fitCards } from '../lib/fit.js';

const card = $('#latest-project .card'); if (card) fitCards([card]);
if (card && !reduced) {
  const ln = $$('[data-d]', card), stamp = $('.stamp', card), tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#latest-project', start: 'top 70%', end: 'top top', scrub: .5 } });
  tl.fromTo(card, { yPercent: 70, rotationX: -30 }, { yPercent: 0, rotationX: 0, duration: .5, ease: 'power2.out' }, 0);
  if (ln.length) { gsap.set(ln, { strokeDasharray: '1 1', strokeDashoffset: 1 }); tl.to(ln, { strokeDashoffset: 0, duration: .3, stagger: { amount: .3 } }, .28); }
  if (stamp) tl.fromTo(stamp, { scale: 2.6, opacity: 0 }, { scale: 1, opacity: 1, duration: .1, ease: 'power3.in' }, .88);
}
/* The lamp behind the film stutters, then catches */
if (!reduced) { gsap.set('.frame', { filter: 'brightness(.3)' }); onEnter('.film', () => gsap.to('.frame', { keyframes: { filter: ['brightness(.3)', 'brightness(.9)', 'brightness(.4)', 'brightness(1.12)', 'brightness(1)'] }, duration: .7, ease: 'none', clearProps: 'filter' })); }
