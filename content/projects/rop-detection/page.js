// The trade-off behind one reported result. The curve is an estimate: a two-normal ROC curve
// chosen to pass through the measured point (77.2%, 87.5%) with the reported area, 0.874.
import { $ } from '/src/lib/dom.js';

const A = 1.2515, B = .4401, SPEC = 87.5;
const phi = z => { const t = 1 / (1 + .2316419 * Math.abs(z)), p = .3989422804 * Math.exp(-z * z / 2) * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; };
const inverse = p => { let lo = -6, hi = 6; for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; phi(m) < p ? lo = m : hi = m; } return (lo + hi) / 2; };
const caught = spec => phi(A - B * inverse(spec / 100)) * 100;
const X = flagged => 60 + flagged * 3.4, Y = c => 350 - c * 3.2, svg = $('.rp-roc svg'), range = $('.rp-roc input'), out = $('.rp-roc output');
let d = ''; for (let f = .1; f < 100; f += f < 5 ? .3 : 1) d += `${d ? 'L' : 'M'}${X(f).toFixed(1)} ${Y(caught(100 - f)).toFixed(1)}`;
svg.innerHTML = `<path d="M60 30V350H400" fill="none" stroke="#2b2219" stroke-width="2"/><path d="M60 350L400 30" stroke="#8a7654" stroke-dasharray="4 6"/><path d="${d}" fill="none" stroke="#2b2219" stroke-width="3" stroke-dasharray="9 5"/><circle cx="${X(100 - SPEC)}" cy="${Y(77.2)}" r="13" fill="none" stroke="#a34a19" stroke-width="3"/><text x="${X(100 - SPEC) + 20}" y="${Y(77.2) + 22}">measured</text><circle class="rp-dot" r="7" fill="#a34a19"/><text x="230" y="384" text-anchor="middle">healthy babies flagged</text><text transform="translate(34 190) rotate(-90)" text-anchor="middle">affected babies caught</text>`;
function set() {
  const spec = +range.value, c = spec === SPEC ? 77.2 : caught(spec), n = Math.round(c), f = Math.round(100 - spec);
  out.textContent = `${spec}%`; range.setAttribute('aria-valuetext', `${spec}%`); const dot = $('.rp-dot'); dot.setAttribute('cx', X(100 - spec)); dot.setAttribute('cy', Y(c));
  $('.rp-say').textContent = `${spec === SPEC ? 'As tested' : 'Estimated'}: out of 100 affected babies, about ${n} are caught and ${100 - n} missed. Out of 100 healthy babies, about ${f} are flagged by mistake.`;
}
range.addEventListener('input', set); $('.rp-roc button').onclick = () => { range.value = SPEC; set(); }; set();
