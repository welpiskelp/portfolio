export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
/* Set in the page head: the system asks for reduced motion, and the visitor hasn't turned animations on */
export const reduced = document.documentElement.classList.contains('still');
export const css = (e, k, v) => e.style.setProperty(k, v), clamp = (lo, hi, v) => Math.min(hi, Math.max(lo, v));
