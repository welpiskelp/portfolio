// Project galleries: choose a picture to see it large. Arrow keys move between pictures, Escape closes.
import { $, $$ } from './lib/dom.js';

const figs = $$('.gallery figure');
if (figs.length && window.HTMLDialogElement) {
  const box = document.createElement('dialog'); box.className = 'viewer'; box.setAttribute('aria-label', 'Picture viewer');
  box.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><div><button type="button" class="v-prev">Previous</button><span aria-live="polite"></span><button type="button" class="v-next">Next</button><button type="button" class="v-shut">Close</button></div>'; document.body.append(box);
  let at = 0; const show = i => { at = (i + figs.length) % figs.length; const im = $('img', figs[at]), big = $('img', box); big.src = im.currentSrc || im.src; big.alt = im.alt; $('figcaption', box).innerHTML = $('figcaption', figs[at])?.innerHTML ?? ''; $('span', box).textContent = `${at + 1} of ${figs.length}`; };
  figs.forEach((f, i) => { const im = $('img', f), b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Enlarge: ${im.alt || `picture ${i + 1}`}`); im.replaceWith(b); b.append(im); b.onclick = () => { show(i); box.showModal(); }; });
  $('.v-prev', box).onclick = () => show(at - 1); $('.v-next', box).onclick = () => show(at + 1); $('.v-shut', box).onclick = () => box.close(); $('.v-prev', box).hidden = $('.v-next', box).hidden = figs.length < 2;
  box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(at + d); } });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
}
