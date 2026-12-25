// Analog meters with a sprung needle
import { gsap } from 'gsap';
import { $, reduced, clamp } from './dom.js';

const meters = [];
gsap.ticker.add(() => { if (!document.hidden) meters.forEach(f => f()); });

export function meter(host, label, lo, hi) {
  let k = ''; for (let i = 0; i <= 20; i++) { const a = (-52 + i * 5.2) * Math.PI / 180, l = i % 5 ? 6 : 12; k += `<path d="M${100 + Math.sin(a) * 84} ${112 - Math.cos(a) * 84}L${100 + Math.sin(a) * (84 + l)} ${112 - Math.cos(a) * (84 + l)}" stroke="${i > 15 ? '#b2531f' : '#2b2219'}" stroke-width="${i % 5 ? 1.4 : 2.4}"/>`; }
  host.innerHTML = `<svg viewBox="0 0 200 150" aria-hidden="true"><path d="M33.8 60.3A84 84 0 0 1 166.2 60.3" fill="none" stroke="#2b2219" stroke-width="1.6"/>${k}<g class="nd"><path d="M100 112V31" stroke="#b2531f" stroke-width="2.6"/></g><circle cx="100" cy="112" r="9" fill="#2b2219"/><text class="sv-t" x="100" y="143" text-anchor="middle">${label}</text><text class="sv-t" x="8" y="122" style="font-size:10px">${lo}</text><text class="sv-t" x="192" y="122" text-anchor="end" style="font-size:10px">${hi}</text></svg>`;
  const nd = $('.nd', host), set = v => gsap.set(nd, { rotation: -52 + v * 104, svgOrigin: '100 112' }); set(0);
  const s = { v: 0, vel: 0, to: 0 }; meters.push(() => { if (reduced) { if (s.v !== s.to) { s.v = s.to; set(s.v); } return; } s.vel += (s.to - s.v) * .035; s.vel *= .88; if (Math.abs(s.vel) + Math.abs(s.to - s.v) > .0004) { s.v += s.vel; set(clamp(-.04, 1.06, s.v)); } });
  return { set: v => s.to = v, kick: () => { s.vel += .09; } };
}
