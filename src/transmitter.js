// The transmitter: a typed message is punched onto tape, then opens in the visitor's email app
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, reduced } from './lib/dom.js';
import { surface } from './lib/surface.js';
import { whileVisible } from './lib/scroll.js';

const OUTMSG = 'OUTGOING MESSAGE\nTo: anyone listening\n\nThe facility is online. Looking for collaborators, hard questions and interesting data.', out = $('.out'), msg = $('#msg'), TO = $('.tele').dataset.to;
let typed = reduced ? OUTMSG.length : 0, tapeX = 0;
const showOut = () => out.textContent = OUTMSG.slice(0, typed) + (typed < OUTMSG.length ? '\u2588' : ''); showOut();
/* On its own page there is nothing to scroll, so the message types itself */
if (!reduced && document.body.classList.contains('reach')) { const o = { n: 0 }; gsap.to(o, { n: OUTMSG.length, duration: 3.2, delay: .4, ease: 'none', onUpdate: () => { typed = Math.round(o.n); showOut(); } }); }
else if (!reduced) {
  ScrollTrigger.create({ trigger: '#transmission', start: 'top 55%', end: 'top -2%', scrub: true, onUpdate: s => { typed = Math.round(s.progress * OUTMSG.length); showOut(); } });
  gsap.fromTo('.tx-bg', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '#transmission', start: 'top bottom', end: 'bottom bottom', scrub: true } });
}
msg.addEventListener('input', () => { $('.note').textContent = `Opens in your email app, addressed to ${TO}`; });
const tape = surface($('.tapebox canvas')); let run = 0;
function drawTape() {                            // each column is one character, punched in 8-bit ASCII
  const s = msg.value || OUTMSG.slice(0, typed); tapeX += ((s.length) - tapeX) * (reduced ? 1 : .14);
  tape((x, w, h) => { const c = 13, end = w * .8 - run; x.fillStyle = '#e4cf98'; x.fillRect(0, 0, Math.max(0, end + 26), h); x.fillStyle = '#1f1812'; const n = Math.ceil(w / c) + 2;
    for (let k = 0; k < n; k++) { const i = Math.ceil(tapeX) - 1 - k, px = end - (tapeX - i - 1) * c - c / 2; if (px < -8) break; x.beginPath(); x.arc(px, h * .58, 1.6, 0, 7); x.fill(); if (i < 0) continue; const v = s.charCodeAt(i) & 255; for (let b = 0; b < 8; b++) if (v >> b & 1) { const row = b < 3 ? b : b + 1; x.beginPath(); x.arc(px, h * (.9 - row * .1), h * .042, 0, 7); x.fill(); } }
  });
}
$('.tele').addEventListener('submit', e => {
  e.preventDefault(); const body = msg.value.trim(), note = $('.note'); if (!body) { note.textContent = 'The tape is blank. Type a message first.'; msg.focus(); return; }
  note.textContent = 'Sending the tape to your email app.'; const go = () => { location.href = `mailto:${TO}?subject=${encodeURIComponent('Message for Research Facility 001')}&body=${encodeURIComponent(body)}`; };
  const o = { v: 0 }; if (reduced) go(); else gsap.to(o, { v: innerWidth, duration: 1.1, ease: 'power2.in', onUpdate: () => run = o.v, onComplete: () => { go(); gsap.to(o, { v: 0, duration: .5, delay: .8, onUpdate: () => run = o.v }); } });
});
whileVisible($('.tapebox'), drawTape);
