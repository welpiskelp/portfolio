// The project listing and every project page
import './shared.js';
import './projects.css';

if (document.querySelector('.cards')) await import('./archive.js');

if (document.querySelector('.gallery')) await import('./gallery.js');

window.labReady = true;
