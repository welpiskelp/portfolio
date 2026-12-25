// Research interests, as an orrery
import { gsap } from 'gsap';
import { $, $$, reduced, clamp } from '../lib/dom.js';
import { whileVisible } from '../lib/scroll.js';
import { INTERESTS as ORB } from '../data/interests.js';

const osv = $('.orrery svg'), otx = $('.orr-t'), clock = $('.orrery input'), od = { t: 120, push: 0 };
osv.innerHTML = `<g transform="rotate(-12)">${Array.from({ length: 36 }, (_, i) => { const a = i / 18 * Math.PI; return `<path d="M${Math.cos(a) * 186} ${Math.sin(a) * 169}L${Math.cos(a) * 192} ${Math.sin(a) * 174.5}" stroke="#8d8160"/>`; }).join('')}<path d="M-196 0H196M0-176V176" stroke="#8d8160" stroke-width=".7" stroke-dasharray="2 5"/>${ORB.map(o => `<g class="orb"><ellipse rx="${o[2]}" ry="${o[3]}"/><ellipse class="hit" rx="${o[2]}" ry="${o[3]}"/></g>`).join('')}<circle r="15" fill="#c8703a"/><circle r="21" fill="none" stroke="#c8703a"/></g>${ORB.map((o, i) => `<g class="bd" tabindex="0" role="button" aria-label="${o[0]}" data-i="${i}"><circle r="20" fill="transparent"/><circle r="${o[5]}" fill="${i % 2 ? '#cbd68f' : '#e4d8b6'}"/><text y="${-o[5] - 6}" text-anchor="middle">${o[0]}</text></g>`).join('')}`;
const orbs = $$('.orb', osv), bds = $$('.bd', osv), pick = i => { orbs.forEach((g, j) => g.classList.toggle('sel', i === j)); otx.textContent = ORB[i][1]; };
orbs.forEach((g, i) => { g.onclick = () => pick(i); g.onpointerenter = e => e.pointerType === 'mouse' && pick(i); }); bds.forEach((g, i) => { g.onclick = g.onfocus = () => pick(i); g.onpointerenter = () => pick(i); g.onkeydown = e => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), pick(i)); });
clock.setAttribute('aria-label', 'Turn the clock'); clock.addEventListener('input', () => od.t = +clock.value);
let osc = 120; function drawOrr(scroll) { osc += (od.t + scroll * 160 - osc) * (reduced ? 1 : .1); const c = Math.cos(-.2094), s = Math.sin(-.2094); ORB.forEach((o, i) => { const a = (osc - 280) * .0126 * o[4] + i * 2.2 - .5, x = Math.cos(a) * o[2], y = Math.sin(a) * o[3]; bds[i].setAttribute('transform', `translate(${x * c - y * s} ${x * s + y * c})`); }); }
const L = $('#lab');
whileVisible(L, () => drawOrr(reduced ? 0 : clamp(0, 3, 1 - L.getBoundingClientRect().top / innerHeight)));
if (!reduced) gsap.fromTo('.orrery', { filter: 'brightness(.25)' }, { filter: 'brightness(1)', ease: 'none', scrollTrigger: { trigger: '.orrery', start: 'top 85%', end: 'top 35%', scrub: true } });
