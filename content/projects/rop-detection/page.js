// The measured trade-off on the 76 test images, read from images/results.png. Its area is 0.825, as reported.
import { $ } from '/src/lib/dom.js';

const ROP = 15, CLEAR = 61, APP = 2;
/* [images with ROP caught, images without ROP flagged], strict to lenient. APP is the setting the app uses. */
const POINTS = [[7, 0], [8, 2], [8, 7], [10, 7], [11, 12], [12, 15], [13, 20], [14, 38], [15, 59]];
const X = f => 60 + f / CLEAR * 340, Y = c => 350 - c / ROP * 320, svg = $('.rp-roc svg'), range = $('.rp-roc input');
const line = POINTS.reduce((d, [c, f]) => `${d}H${X(f).toFixed(1)}V${Y(c).toFixed(1)}`, `M${X(0)} ${Y(0)}`) + `H${X(CLEAR)}`, [ac, af] = POINTS[APP];
svg.innerHTML = `<path d="M60 30V350H400" fill="none" stroke="#2b2219" stroke-width="2"/><path d="M60 350L400 30" stroke="#8a7654" stroke-dasharray="4 6"/><path d="${line}" fill="none" stroke="#2b2219" stroke-width="3"/><circle cx="${X(af)}" cy="${Y(ac)}" r="13" fill="none" stroke="#a34a19" stroke-width="3"/><text x="${X(af) + 20}" y="${Y(ac) + 18}">the app’s setting</text><circle class="rp-dot" r="7" fill="#a34a19"/><text x="230" y="384" text-anchor="middle">healthy images flagged</text><text transform="translate(34 190) rotate(-90)" text-anchor="middle">images with ROP caught</text>`;
function set() {
  const i = +range.value, [c, f] = POINTS[i], dot = $('.rp-dot'); dot.setAttribute('cx', X(f)); dot.setAttribute('cy', Y(c));
  $('.rp-say').textContent = `${i === APP ? 'The app’s setting: catches' : 'Catches'} ${c} of ${ROP} images with ROP and misses ${ROP - c}. Flags ${f} of ${CLEAR} healthy images by mistake.`;
  range.setAttribute('aria-valuetext', `Setting ${i + 1} of ${POINTS.length}`);
}
range.addEventListener('input', set); $('.rp-roc button').onclick = () => { range.value = APP; set(); }; set();
