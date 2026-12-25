// The console: main power, the boot log and the introduction
import { gsap } from 'gsap';
import { $, css, reduced, clamp } from '../lib/dom.js';
import { meter } from '../lib/meter.js';
import { tile } from './sections.js';
import { projects } from 'virtual:content';

const mains = meter($('[data-meter=mains]'), 'Volts', '0', '240');
const BOOT = ['Main power ............ on', 'Tube heaters .......... warm', 'Core memory ........... 64K, no faults', `Tape reader ........... ${projects.length} experiment${projects.length === 1 ? '' : 's'} found`, 'Laboratory ............ instruments responding', 'Transmitter ........... standing by', 'Operator .............. Aarush', '', 'Facility ready.'].join('\n').replace(/ \.{2,} /g, m => innerWidth < 700 ? ': ' : m);
const boot = $('.boot'), h1 = $('.tube h1'), sw = $('.mains');
const TXT = h1.textContent; h1.setAttribute('aria-label', TXT); h1.textContent = TXT.replace(/0/g, 'O'); // this face dots its zeros, which reads as @ at display size
export let heroT = null;
function power(p) {                              // 0 dormant, 1 fully running
  css(sw, '--p', clamp(0, 1, p / .06)); sw.setAttribute('aria-pressed', p > .05); mains.set(clamp(0, .8, (p - .04) * 4) * (p > .12 && p < .16 ? .8 : 1));
  const n = Math.round(BOOT.length * clamp(0, 1, (p - .22) / .36)); boot.textContent = p >= .22 ? BOOT.slice(0, n) + (n < BOOT.length ? '\u2588' : '') : '';
  boot.style.opacity = p > .66 ? 0 : 1;
  tile[0].classList.toggle('lit', p > .1);
}
if (reduced) { power(1); css(h1, '--h', 1); gsap.set('.intro', { opacity: 1 }); }
else {
  gsap.set('.pic', { transformOrigin: '50% 50%' });
  const s = { p: 0 };
  heroT = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '#init', start: 'top top', end: '+=230%', pin: true, scrub: .5 } })
    .to(s, { p: 1, duration: 1, onUpdate: () => power(s.p) }, 0)
    .to('.beam', { opacity: 1, scaleX: 1, duration: .05, ease: 'power2.in' }, .1).to('.beam', { scaleY: 260, opacity: 0, duration: .07, ease: 'power2.out' }, .15)
    .fromTo('.glass', { backgroundColor: 'rgba(203,214,143,0)' }, { backgroundColor: 'rgba(203,214,143,.09)', duration: .07 }, .15)
    .fromTo('.pic', { scaleY: .96 }, { scaleY: 1, duration: .07 }, .15)
    .fromTo(h1, { '--h': 0 }, { '--h': 1, duration: .1 }, .64)
    .to('.intro', { opacity: 1, duration: .08 }, .74);
  power(0);
}
sw.addEventListener('click', () => { if (!heroT) return; const st = heroT.scrollTrigger, on = st.progress < .6; gsap.to(window, { duration: on ? 3.4 : 1.6, ease: 'none', onUpdate() { scrollTo(0, gsap.utils.interpolate(from, to, this.ratio)); } }); const from = scrollY, to = on ? st.start + (st.end - st.start) * .9 : st.start; });
