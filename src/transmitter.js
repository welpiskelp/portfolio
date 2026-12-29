// The transmitter: a typed message is punched onto tape, then opens in the visitor's email app
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, clamp, reduced } from './lib/dom.js';
import { surface } from './lib/surface.js';
import { whileVisible } from './lib/scroll.js';

const OUTMSG = 'OUTGOING MESSAGE\nTo: anyone listening\n\nThe ground station is online. Looking for collaborators, hard questions and interesting data.', out = $('.out'), msg = $('#msg'), TO = $('.tele').dataset.to;
let typed = reduced ? OUTMSG.length : 0, tapeX = 0, fed = typed, own = false;   // fed is typed before rounding, so the tape moves evenly
const showOut = () => out.textContent = OUTMSG.slice(0, typed) + (typed < OUTMSG.length ? '\u2588' : ''); showOut();
/* On its own page there is nothing to scroll, so the message types itself */
if (!reduced && document.body.classList.contains('reach')) { const o = { n: 0 }; gsap.to(o, { n: OUTMSG.length, duration: 13, delay: .4, ease: 'none', onUpdate: () => { fed = o.n; typed = Math.round(fed); showOut(); } }); }
else if (!reduced) {
  ScrollTrigger.create({ trigger: '#transmission', start: 'top 55%', end: 'top -2%', scrub: true, onUpdate: s => { fed = s.progress * OUTMSG.length; typed = Math.round(fed); showOut(); } });
  gsap.fromTo('.tx-bg', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '#transmission', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
msg.addEventListener('input', () => { $('.note').textContent = `Opens in your email app, addressed to ${TO}`; });
const tape = surface($('.tapebox canvas')); let run = 0;
function drawTape() {                            // each column is one character, punched in 8-bit ASCII
  const s = msg.value || OUTMSG, to = msg.value ? s.length : fed, dt = gsap.ticker.deltaRatio(60) / 60;
  if (own !== !!msg.value) { own = !own; tapeX = own ? 0 : to; }                // a different message starts on fresh tape
  tapeX += reduced ? to - tapeX : clamp(-24 * dt, 24 * dt, (to - tapeX) * (1 - Math.exp(-dt / .4)));   // at most 24 characters a second
  tape((x, w, h) => { const c = 13, end = w * .8 - run; x.fillStyle = '#e4cf98'; x.fillRect(0, 0, Math.max(0, end + 26), h); x.fillStyle = '#1f1812'; const n = Math.ceil(w / c) + 2;
    for (let k = 0; k < n; k++) { const i = Math.ceil(tapeX) - 1 - k, px = end - (tapeX - i - 1) * c - c / 2; if (px < -8) break; x.beginPath(); x.arc(px, h * .58, 1.6, 0, 7); x.fill(); if (i < 0) continue; const v = s.charCodeAt(i) & 255; for (let b = 0; b < 8; b++) if (v >> b & 1) { const row = b < 3 ? b : b + 1; x.beginPath(); x.arc(px, h * (.9 - row * .1), h * .042, 0, 7); x.fill(); } }
  });
}
$('.tele').addEventListener('submit', e => {
  e.preventDefault(); const body = msg.value.trim(), note = $('.note'); if (!body) { note.textContent = 'The tape is blank. Type a message first.'; msg.focus(); return; }
  note.textContent = 'Sending the tape to your email app.'; const go = () => { location.href = `mailto:${TO}?subject=${encodeURIComponent('Message for Ground Station')}&body=${encodeURIComponent(body)}`; };
  const o = { v: 0 }; if (reduced) go(); else gsap.to(o, { v: innerWidth, duration: 2.4, ease: 'sine.in', onUpdate: () => run = o.v, onComplete: () => { go(); gsap.to(o, { v: 0, duration: 1.4, delay: .8, ease: 'sine.inOut', onUpdate: () => run = o.v }); } });
});
whileVisible($('.tapebox'), drawTape);
