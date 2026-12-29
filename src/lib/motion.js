// The system can ask for reduced motion, and the site then starts in its finished state. This button lets the visitor play the animations anyway.
import { reduced } from './dom.js';

if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'motion'; b.textContent = 'Animations'; b.setAttribute('aria-pressed', !reduced);
  const state = document.createElement('span'); state.setAttribute('aria-hidden', 'true'); state.textContent = reduced ? ': off' : ': on'; b.append(state);
  b.onclick = () => { try { localStorage.setItem('lab-motion', reduced ? 'on' : 'off'); } catch { return; } location.reload(); };
  document.body.append(b);
}
