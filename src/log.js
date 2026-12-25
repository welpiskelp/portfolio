// The blog listing: a rocket that comes down as you read, and lands at the end of the list
import './shared.js';
import './log.css';
import { gsap } from 'gsap';
import { $, clamp, reduced } from './lib/dom.js';

const shaft = $('.shaft'), rocket = $('.rocket'), flame = $('.flame'), dust = $('.dust');
if (!reduced) {
  let high = 0, end = 0, on = false; const at = { p: 0 };                  // p runs from 0, at the top, to 1, landed
  const measure = () => { on = shaft.clientHeight > 0; high = Math.max(0, shaft.clientHeight - rocket.getBoundingClientRect().height - 40); end = document.documentElement.scrollHeight - innerHeight; };
  const draw = () => { const p = at.p, legs = clamp(0, 1, (p - .7) / .22); gsap.set(rocket, { y: -high * (1 - p) }); gsap.set('.leg.l', { rotation: 38 * (1 - legs), svgOrigin: '42 206' }); gsap.set('.leg.r', { rotation: -38 * (1 - legs), svgOrigin: '78 206' }); dust.style.opacity = clamp(0, 1, (p - .86) / .1) * clamp(0, 1, (1 - p) / .03); };
  const goal = () => end > 4 ? clamp(0, 1, scrollY / end) : 1;              // nothing to scroll: come straight in to land
  const burn = v => gsap.to(flame, { scaleY: v, opacity: v ? 1 : 0, duration: .25, svgOrigin: '60 236', overwrite: true });
  function follow() { if (!on) return; const p = goal(); gsap.to(at, { p, duration: end > 4 ? .55 : 2.4, ease: 'power2.out', overwrite: true, onUpdate: draw, onComplete: () => burn(at.p > .995 ? 0 : .55) }); if (Math.abs(p - at.p) > .001) burn(p > at.p ? 1 : 1.25); }
  measure(); at.p = end > 4 ? goal() : 0; draw(); burn(at.p > .995 ? 0 : .55); follow();
  addEventListener('scroll', follow, { passive: true }); new ResizeObserver(() => { measure(); draw(); follow(); }).observe(document.body); addEventListener('resize', () => { measure(); draw(); follow(); });
}

window.labReady = true;
