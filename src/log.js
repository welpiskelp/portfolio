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
  /* The rocket eases after the scroll position. TOP is its top speed: the whole descent takes at least 1 / TOP seconds. */
  const TOP = .2, EASE = 1.8; let vel = 0, lit = null;
  const flameTo = v => { if (v !== lit) burn(lit = v); };
  function fly() {
    if (!on) return; const p = goal(), off = p - at.p, dt = Math.min(.05, gsap.ticker.deltaRatio(60) / 60);
    if (Math.abs(off) < .0005 && Math.abs(vel) < .002) { if (at.p !== p) { at.p = p; draw(); } vel = 0; return flameTo(p > .995 ? 0 : .55); }
    vel = clamp(-TOP, TOP, vel + (off * EASE * EASE - 2 * EASE * vel) * dt); at.p = clamp(0, 1, at.p + vel * dt); draw(); flameTo(vel > 0 ? 1 : 1.25);
  }
  const remeasure = () => { measure(); draw(); };
  measure(); at.p = end > 4 ? goal() : 0; draw(); gsap.ticker.add(fly);
  new ResizeObserver(remeasure).observe(document.body); addEventListener('resize', remeasure);
}

window.labReady = true;
