// Replays the schedule near the crossing. Each stop is [minute, km from the crossing], read from the two schedule charts in images.
import { $, $$, clamp } from '/src/lib/dom.js';
import { gsap } from 'gsap';

const END = 200, NEAR = 10;
const TRAINS = [
  { n: 1, dir: 'down', stops: [[0, -10], [15, -5], [30, 0], [45, 5], [60, 10], [70, 10], [90, 20]] },
  { n: 4, dir: 'down', stops: [[15, -10], [30, -5], [45, 0], [60, 5], [75, 10]] },
  { n: 2, dir: 'right', stops: [[30, -20], [45, -5], [50, -5], [65, 0], [80, 5], [95, 10]] },
  { n: 3, dir: 'right', stops: [[50, -20], [65, -5], [70, -5], [85, 0], [91, 0], [106, 5], [121, 10]] },
  { n: 5, dir: 'up', stops: [[70, -20], [90, -10], [105, -5], [120, 0], [135, 5], [150, 10]] },
  { n: 6, dir: 'left', stops: [[115, -20], [135, -10], [150, -5], [165, 0], [180, 5], [195, 20]] },
];
const X = 350, Y = 210, WAY = { right: [31, 0], left: [-31, 0], down: [0, 17], up: [0, -17] };
/* Null before the first stop and after the last */
function where(stops, t) {
  const i = stops.findIndex(s => s[0] >= t); if (i < 0 || t < stops[0][0]) return null;
  if (!i) return stops[0][1]; const [a, p] = stops[i - 1], [b, q] = stops[i]; return p + (q - p) * (t - a) / (b - a);
}
/* A train holds the crossing from when it reaches it until it reaches the next section */
const holds = ({ stops }) => { const i = stops.findIndex(s => s[1] === 0); return [stops[i][0], stops.find(s => s[1] > 0)[0]]; };

const svg = $('.tk-line svg'), range = $('.tk-desk input'), play = $('.tk-play'), say = $('.tk-say');
const ties = Array.from({ length: 34 }, (_, i) => `M${20 + i * 20} ${Y - 9}v18`).join('') + Array.from({ length: 21 }, (_, i) => `M${X - 9} ${10 + i * 20}h18`).join('');
svg.innerHTML = `<path d="${ties}" stroke="#55583f" stroke-width="4"/><path d="M0 ${Y}H700M${X} 0V420" stroke="#cfc19a" stroke-width="4"/><path class="tk-x" d="M${X - 52} ${Y}L${X} ${Y - 40}L${X + 52} ${Y}L${X} ${Y + 40}Z" stroke-width="4"/>
${TRAINS.map(({ n, dir }) => { const h = dir === 'left' || dir === 'right', w = h ? 62 : 40, k = h ? 34 : 56; return `<g class="tk-train" data-train="${n}"><rect x="${-w / 2}" y="${-k / 2}" width="${w}" height="${k}" rx="5"/><text text-anchor="middle" dominant-baseline="central">${n}</text></g>`; }).join('')}
<text x="${X + 24}" y="26">North-south</text><text x="8" y="${Y - 24}">East-west</text>`;
const cars = $$('.tk-train', svg), rows = $$('.tk-panel tbody tr'), spans = TRAINS.map(holds);

function show(t) {
  range.value = t; const on = TRAINS.findIndex((_, i) => t >= spans[i][0] && t < spans[i][1]);
  TRAINS.forEach(({ dir, stops }, i) => {
    const km = where(stops, t), near = km !== null && Math.abs(km) <= NEAR, [dx, dy] = WAY[dir];
    cars[i].style.display = near ? '' : 'none'; cars[i].classList.toggle('on', i === on);
    if (near) cars[i].setAttribute('transform', `translate(${X + dx * km} ${Y + dy * km})`);
  });
  $('.tk-x', svg).classList.toggle('on', on >= 0); rows.forEach(r => r.classList.toggle('on', on >= 0 && +r.dataset.train === TRAINS[on].n));
  const text = on < 0 ? 'The crossing is free.' : `Train ${TRAINS[on].n} has the crossing.`, m = Math.round(t);
  say.textContent = `${m} min. ${text}`; range.setAttribute('aria-valuetext', `${m} minutes. ${text}`);
}
const clock = { t: 30 }; let run;
function stop() { run?.kill(); run = null; play.textContent = 'Play'; }
play.onclick = () => {
  if (run) return stop();
  if (clock.t >= END) clock.t = 0;
  play.textContent = 'Pause'; run = gsap.to(clock, { t: END, duration: (END - clock.t) / 9, ease: 'none', onUpdate: () => show(clock.t), onComplete: stop });
};
range.addEventListener('input', () => { const t = clamp(0, END, +range.value); stop(); clock.t = t; show(t); });
show(clock.t);
