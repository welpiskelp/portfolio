// Home. Order matters: the console pins the page, so it is measured first.
import '@fontsource-variable/workbench/full.css';
import './shared.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import './home/power.js';
import './home/latest.js';
import './home/slides.js';
import './home/orrery.js';
import './home/tools.js';
import './home/flight.js';
import './transmitter.js';

window.labReady = true;
document.fonts.ready.then(() => { ScrollTrigger.refresh(); if (/^#[\w-]+$/.test(location.hash)) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' }); });
