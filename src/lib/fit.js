// Cards in a drawer have a fixed height, so long text gets smaller until it fits. Below 12.5px it scrolls instead.
import { $, reduced } from './dom.js';

export function fitCards(cards) {
  if (reduced) return;                             // finished-state cards grow with their text
  const fit = () => cards.forEach(c => {
    const body = $('.body', c), txt = $('.txt', c); body.style.fontSize = '';
    for (let px = parseFloat(getComputedStyle(body).fontSize); txt.scrollHeight > txt.clientHeight + 1 && px > 12.5;) { px = Math.max(12.5, px - .5); body.style.fontSize = `${px}px`; }
  });
  fit(); addEventListener('resize', fit); document.fonts.ready.then(fit);
}
