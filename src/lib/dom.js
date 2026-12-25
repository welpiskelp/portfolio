export const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const css = (e, k, v) => e.style.setProperty(k, v), clamp = (lo, hi, v) => Math.min(hi, Math.max(lo, v));
