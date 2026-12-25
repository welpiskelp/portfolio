// The panel at the top, and helpers the instruments share
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { $, $$, reduced } from '../lib/dom.js';

gsap.registerPlugin(ScrollTrigger);

export const tile = $$('.annun a[href^="#"]'), sec = tile.map(a => $(a.getAttribute('href')));

/* Run once, when the unit comes into view */
export const onEnter = (el, fn) => reduced ? fn() : ScrollTrigger.create({ trigger: el, start: 'top 72%', once: true, onEnter: fn });

/* Run every frame, but only while the element is on screen */
const vis = new Map(), io = new IntersectionObserver(es => es.forEach(e => vis.set(e.target, e.isIntersecting)));
export const whileVisible = (el, fn) => { io.observe(el); gsap.ticker.add(() => { if (!document.hidden && vis.get(el)) fn(); }); };
