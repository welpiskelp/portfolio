// The comparison bench: BCMT on the right of the divider, the noisy or clean image on the left.
import { $, $$, css, clamp } from '/src/lib/dom.js';

const view = $('.bc-view'), range = $('.bc-ctl input'), seen = { what: 'Close-up', with: 'Noisy' };
const FOUND = { Noisy: 0, BCMT: 30, Clean: 34 };      // of 68 ships, from the headings in images/detection.png
function move(v) { range.value = v; css(view, '--x', `${range.value}%`); range.setAttribute('aria-valuetext', `${seen.with} on the left ${range.value}%, BCMT on the rest`); }
function set() {
  const found = seen.what === 'Ships found', other = seen.with.toLowerCase();
  view.classList.toggle('found', found); view.classList.toggle('clean', seen.with === 'Clean'); $('.bc-key').classList.toggle('on', found); $('.bc-l').textContent = seen.with;
  $$('.bc-ctl button').forEach(b => b.setAttribute('aria-pressed', seen[b.dataset.k] === b.textContent));
  view.setAttribute('aria-label', `${found ? 'Ship detections at Brest harbour' : 'Close-up of moored ships at Brest'}: ${other} image on the left, restored by BCMT on the right`);
  $('.bc-say').textContent = found ? `In this example the detector finds ${FOUND[seen.with]} of 68 ships in the ${other} image, and ${FOUND.BCMT} of 68 after BCMT.` : seen.with === 'Noisy' ? 'Moored ships, before and after BCMT.' : 'Moored ships in the clean original, next to what BCMT recovered from the noisy image.';
  move(range.value);
}
const keys = (box, k, names) => names.forEach(n => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.dataset.k = k; b.onclick = () => { seen[k] = n; set(); }; $(box).append(b); });
keys('.bc-what', 'what', ['Close-up', 'Ships found']); keys('.bc-with', 'with', ['Noisy', 'Clean']);
range.addEventListener('input', () => move(range.value));
const drag = e => { const r = view.getBoundingClientRect(); move(clamp(0, 100, (e.clientX - r.left) / r.width * 100)); };
view.addEventListener('pointerdown', e => { view.setPointerCapture(e.pointerId); drag(e); }); view.addEventListener('pointermove', e => { if (view.hasPointerCapture(e.pointerId)) drag(e); });
set();
