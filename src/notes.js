import '@fontsource-variable/martian-mono/wdth.css';
import '@fontsource/courier-prime/latin-400.css';
import '@fontsource/courier-prime/latin-700.css';
import './style.css';
import './notes.css';
import { gsap } from 'gsap';
import { marked } from 'marked';
import { figures } from './figures.js';

const $ = s => document.querySelector(s), reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

{ const c = document.createElement('canvas'); c.width = c.height = 180; const x = c.getContext('2d'), d = x.createImageData(180, 180); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = Math.random() * 255; d.data[i + 3] = 255; } x.putImageData(d, 0, 0); $('.grain').style.backgroundImage = `url(${c.toDataURL()})`; }

/* Every Markdown file in src/posts is a post. The file name sets the order and the address. */
const POSTS = Object.entries(import.meta.glob('./posts/*.md', { query: '?raw', import: 'default', eager: true })).sort(([a], [b]) => a.localeCompare(b)).map(([path, raw]) => {
  const [, head, body] = raw.replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  const meta = Object.fromEntries(head.split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i).trim(), l.slice(i + 1).trim()]; }));
  return { ...meta, body, slug: path.replace(/^.*\/(\d+-)?|\.md$/g, ''), mins: Math.max(1, Math.round(body.split(/\s+/).length / 200)) };
});
/* Images: ![description](images/file.jpg "Caption") on its own line. Add #right or #left after the file name to wrap text around it. */
const IMAGES = import.meta.glob('./posts/images/*', { query: '?url', import: 'default', eager: true });
function picture(tag) {
  const d = document.createElement('template'); d.innerHTML = tag; const im = d.content.firstChild, raw = im.getAttribute('src'), [file, side] = raw.split('#');
  const remote = /^(https?:|data:|\/)/.test(raw), url = remote ? raw : IMAGES['./posts/' + decodeURIComponent(file).replace(/^\.\//, '')], cap = im.title;
  if (!url) return `<p class="missing">Image not found: src/posts/${esc(file)}</p>`;
  im.src = url; im.removeAttribute('title'); im.decoding = 'async';
  return `<figure class="photo${!remote && /^(left|right)$/.test(side) ? ' ' + side : ''}">${im.outerHTML}${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`;
}
const esc = s => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), info = p => [p.date || p.status, `${p.mins} min read`].filter(Boolean).join(', ');
const fiche = $('.fiche'), page = $('#page'); let cur = -1;
fiche.innerHTML = POSTS.map(p => `<a href="#${p.slug}"><b>${esc(p.title)}</b>${esc(p.topic)}<br>${esc(info(p))}</a>`).join('');

function render(i) {
  const p = POSTS[i], n = POSTS[(i + 1) % POSTS.length];
  const html = marked.parse(p.body).replace(/<(\/?)h([2-4])/g, (_, s, l) => `<${s}h${+l + 1}`).replace(/<p>(<img [^>]*>)<\/p>/g, (_, t) => picture(t)).replace(/<p>\[figure:([\w-]+)\]<\/p>/g, '<figure class="fig" data-fig="$1"></figure>');
  page.innerHTML = `<h2>${esc(p.title)}</h2><p class="by">${esc(p.topic)}. ${esc(info(p))}</p>${html}<p class="next">Next frame: <a href="#${n.slug}">${esc(n.title)}</a></p>`;
  page.querySelectorAll('[data-fig]').forEach(f => figures[f.dataset.fig]?.(f));
  document.title = `${p.title}. Lab notes`;
  [...fiche.children].forEach((a, j) => { a.toggleAttribute('aria-current', i === j); a.style.setProperty('--read', 0); }); progress();
}
function show(first) {
  const f = POSTS.findIndex(p => '#' + p.slug === location.hash); if (f < 0 && !first && location.hash) return; const i = Math.max(0, f); if (i === cur) return;
  const dir = i > cur ? 1 : -1; cur = i; gsap.killTweensOf(page);
  const settle = () => { render(i); if (!first) { const top = $('.reader').getBoundingClientRect().top + scrollY - 70; if (scrollY > top || innerWidth < 901) scrollTo(0, top); page.focus({ preventScroll: true }); } };
  if (reduced) return settle();
  // Film slides through the gate, then the lens finds focus
  const arrive = () => { settle(); gsap.fromTo(page, { xPercent: first ? 0 : 70 * dir, filter: 'blur(9px)', opacity: .3 }, { xPercent: 0, opacity: 1, duration: .45, ease: 'power3.out' }); gsap.to(page, { filter: 'blur(0px)', duration: .55, delay: .2, ease: 'back.out(2)', clearProps: 'filter,transform' }); };
  first ? arrive() : gsap.to(page, { xPercent: -70 * dir, filter: 'blur(9px)', opacity: .3, duration: .22, ease: 'power2.in', onComplete: arrive });
}
function progress() { const r = page.getBoundingClientRect(), v = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); fiche.children[cur]?.style.setProperty('--read', v); }
addEventListener('scroll', progress, { passive: true }); addEventListener('hashchange', () => show());

/* Lens and lamp */
const Z = [['Normal', 1], ['Large', 1.18], ['Largest', 1.38]]; let z = Math.min(2, +store.get('lab-lens') || 0), neg = store.get('lab-negative') === '1';
const lens = $('#lens'), lamp = $('#lamp');
const setLens = () => { page.style.setProperty('--zoom', Z[z][1]); lens.style.setProperty('--turn', `${-50 + z * 50}deg`); $('#lens small').textContent = Z[z][0]; lens.setAttribute('aria-label', `Text size: ${Z[z][0]}`); };
const setLamp = () => { document.body.classList.toggle('neg', neg); lamp.setAttribute('aria-pressed', neg); $('#lamp small').textContent = neg ? 'On' : 'Off'; lamp.setAttribute('aria-label', 'Negative: light text on dark'); };
lens.onclick = () => { z = (z + 1) % 3; store.set('lab-lens', z); setLens(); progress(); }; lamp.onclick = () => { neg = !neg; store.set('lab-negative', neg ? 1 : 0); setLamp(); };
setLens(); setLamp(); show(true);
