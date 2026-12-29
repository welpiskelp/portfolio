// Turns checked content into complete HTML pages. Everything here is readable without JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { Marked } from 'marked';
import { ContentError } from './content.js';
import { INTERESTS } from '../src/data/interests.js';
import { PHASES } from '../src/data/flight.js';
import { figures } from '../src/figures.js';

export const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
/* Tabs and buttons are narrow, so they show only the part of a title before a colon */
export const shortTitle = p => p.title.split(': ')[0];
const MONTHS = 'January February March April May June July August September October November December'.split(' ');
export const day = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
/* Shown in the entry's own time zone, never the reader's or the build computer's */
export const moment = s => { const z = s.match(/(Z|[+-]\d\d:\d\d)$/)[0]; return `${day(s)}, ${s.slice(11, 16)} UTC${z === 'Z' ? '' : z}`; };

export function createRenderer({ root, base, content }) {
  const { projects, entries, tools, site } = content, url = p => base + p;
  const rel = f => path.relative(root, f).split(path.sep).join('/');
  const template = name => fs.readFileSync(path.join(root, 'src/pages', name), 'utf8');
  const fill = (html, file, values) => html.replace(/\{\{([\w-]+)\}\}/g, (all, k) => { if (!(k in values)) throw new ContentError([`${rel(file)}: unknown placeholder ${all}. Use one of ${Object.keys(values).map(v => `{{${v}}}`).join(', ')}`]); return values[k]; });

  /* Content is written with addresses relative to its own folder. Point them at the real files so Vite can bundle them. */
  function localise(html, dir, file) {
    const problems = [], find = (src, what) => {
      const [name] = src.split(/[?#]/); let f; try { f = path.resolve(dir, decodeURI(name)); } catch { f = path.resolve(dir, name); }
      if (!fs.existsSync(f)) { problems.push(`${rel(file)}: ${what} not found: ${name}`); return src; }
      return '/' + encodeURI(rel(f)) + src.slice(name.length);
    };
    const outside = s => /^([a-z][a-z\d+.-]*:|\/|#|%BASE_URL%)/i.test(s) || !s;
    const out = html.replace(/<!--[\s\S]*?-->/g, '').replace(/<([a-z][\w-]*)\b(?:"[^"]*"|'[^']*'|[^'">])*>/gi, (tag, name) => {
      const n = name.toLowerCase();
      if (n === 'img' && !/\salt\s*=/i.test(tag)) problems.push(`${rel(file)}: an image has no alternative text: ${tag.match(/\ssrc\s*=\s*["']?([^"'\s>]*)/i)?.[1] ?? tag}`);
      return tag.replace(/(\s(src|href|poster)\s*=\s*)(["'])(.*?)\3/gi, (all, pre, attr, q, v) => {
        if (n === 'a') {
          if (v.startsWith('/') && !v.startsWith('//')) return pre + q + base + v.slice(1) + q;
          if (!outside(v)) problems.push(`${rel(file)}: write links to other pages from the top of the site, like /blog/name/, not "${v}"`);
          return all;
        }
        return outside(v) ? all : pre + q + find(v, n === 'img' ? 'image' : 'file') + q;
      });
    }).replace(/url\((["']?)([^"')]+)\1\)/g, (all, q, v) => outside(v) ? all : `url(${q}${find(v, 'image')}${q})`);
    if (problems.length) throw new ContentError(problems);
    return out;
  }
  const asset = (item, src) => '/' + encodeURI(rel(path.join(item.dir, src)));
  /* SVGs go into the page itself, so their lines can be drawn */
  const picture = (item, src, alt) => {
    if (!/\.svg$/i.test(src)) return `<img src="${esc(asset(item, src))}" alt="${esc(alt)}">`;
    const svg = fs.readFileSync(path.join(item.dir, src), 'utf8').replace(/^\uFEFF?\s*(<\?xml[\s\S]*?\?>)?\s*(<!DOCTYPE[^>]*>)?/i, '');
    return svg.replace(/<svg\b/, `<svg ${alt ? `role="img" aria-label="${esc(alt)}"` : 'aria-hidden="true"'}`).trim();
  };

  /* ---------- Shared frame ---------- */
  function shell({ title, description, script, body, main, here, skip }) {
    const nav = [['Home', '', 'home'], ['Projects', 'projects/', 'projects'], ['Blog', 'blog/', 'blog'], ['Reach Out', 'reach-out/', 'reach-out']];
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="theme-color" content="#1a1511" />
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' fill='%23e4d8b6'/%3E%3Crect x='4' y='5' width='24' height='20' rx='5' fill='%231d2116'/%3E%3Cpath d='M7 16h5l2-6 4 11 2-5h5' stroke='%23cbd68f' stroke-width='2' fill='none'/%3E%3C/svg%3E" />
  <script>/* Without this class the page shows its plain, finished state. It is taken away again if the scripts don't start. */
  document.documentElement.classList.add('js');
  (function () { var on; try { on = localStorage.getItem('lab-motion') === 'on'; } catch (e) {} if (!on && matchMedia('(prefers-reduced-motion: reduce)').matches) document.documentElement.classList.add('still'); })();
  setTimeout(function () { if (!window.labReady) document.documentElement.classList.remove('js'); }, 5000);</script>
  <script type="module" src="/src/${script}.js"></script>
</head>
<body${body ? ` class="${body}"` : ''}>
  <a class="skip" href="#${skip[0]}">${skip[1]}</a>
  <nav class="annun" aria-label="Main">${nav.map(([t, h, k]) => `<a href="${url(h)}"${k === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>

${main}
  <div class="grain" aria-hidden="true"></div>
</body>
</html>
`;
  }

  /* ---------- Projects ---------- */
  const card = (p, i, n) => `<article class="card" style="--i:${i % 3};--s:${(i * 2 / Math.max(2, n - 1)).toFixed(3)};--c:${i % 2 ? '#dccb9f' : '#e8dcb9'}"><div class="tab" aria-hidden="true">${esc(shortTitle(p))}</div><div class="body"><div class="txt"><h3${p.title.length > 24 ? ' class="long"' : ''}><a href="${url(`projects/${p.slug}/`)}">${esc(p.title)}</a></h3><p>${esc(p.description)}</p><dl>${p.fact ? `<div><dt>${esc(p.fact.label)}</dt><dd>${esc(p.fact.text)}</dd></div>` : ''}<div><dt>Built with</dt><dd>${esc(p.builtWith ?? p.tools.join(', '))}</dd></div></dl></div>${picture(p, p.image, p.imageAlt)}${p.stamp ? `<span class="stamp">${esc(p.stamp)}</span>` : ''}</div></article>`;
  const cards = () => projects.map((p, i) => card(p, i, projects.length)).join('\n');

  /* The drawer, with every card in it */
  function projectList() {
    const n = projects.length;
    return shell({ title: 'Projects. Ground Station', description: 'Every experiment in Aarush’s research archive.', script: 'projects', body: 'archive-room', here: 'projects', skip: ['archive', 'Skip to the projects'],
      main: `  <main id="archive">
    <div class="arc-pin">
      <div class="arc-head"><h1>Research archive</h1><p>${n ? 'Experiments, pulled from the drawer. Open one to read the full file.' : 'No experiments on file yet.'}</p><div class="tabs js-only" role="group" aria-label="Go to an experiment"></div></div>
      <div class="drawer"><div class="cards">${cards()}</div><div class="front" aria-hidden="true"><span class="label">Experiments${n > 1 ? ` <br>001 to ${String(n).padStart(3, '0')}` : ''}</span><span class="pull"></span></div></div>
    </div>
  </main>` });
  }
  function project(p) {
    const file = p.page, html = localise(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''), p.dir, file);
    const body = fill(html, file, {
      title: esc(p.title), description: esc(p.description),
      date: p.datePlaceholder ? 'To be confirmed' : `<time datetime="${p.date}">${day(p.date)}</time>`,
      tools: `<ul class="tools">${p.tools.map(t => `<li>${esc(t)}</li>`).join('')}</ul>`,
      image: `<div class="main-image">${picture(p, p.image, p.imageAlt)}</div>`,
      gallery: p.gallery.length ? `<div class="gallery">${p.gallery.map(g => `<figure><img src="${esc(asset(p, g.src))}" alt="${esc(g.alt)}" loading="lazy">${g.caption || g.placeholder ? `<figcaption>${g.placeholder ? '<b>Placeholder.</b> ' : ''}${esc(g.caption ?? '')}</figcaption>` : ''}</figure>`).join('')}</div>` : '',
    });
    const next = projects[(projects.indexOf(p) + 1) % projects.length];
    const more = `<nav class="more" aria-label="More projects"><a href="${url('projects/')}">All projects</a>${next !== p ? `<a href="${url(`projects/${next.slug}/`)}">Next: ${esc(shortTitle(next))}</a>` : ''}</nav>`;
    return shell({ title: `${p.title}. Ground Station`, description: p.description, script: 'projects', body: 'archive-room', here: 'projects', skip: ['project', 'Skip to the project'], main: `  <main class="project p-${p.slug}" id="project">\n${body.trim()}\n${more}\n  </main>` });
  }

  /* ---------- Blog ---------- */
  const info = e => [e.topic, e.draft ? 'Draft' : '', e.placeholder && e.topic !== 'Placeholder' ? 'Placeholder' : '', `${e.mins} min read`].filter(Boolean).join(', ');
  const logLine = e => `Log entry: ${e.mars?.sol ? `Sol ${e.mars.sol.toLocaleString('en-GB')}` : 'no sol yet'}`;
  /* Earth and Mars, side by side */
  const dates = e => e.date ? `<dl class="dates"><div><dt>Earth</dt><dd><time datetime="${e.date}">${moment(e.date)}</time></dd></div><div><dt>Mars</dt><dd>${e.mars.sol ? `Sol ${e.mars.sol.toLocaleString('en-GB')}, ` : ''}<abbr title="Martian year">MY</abbr> ${e.mars.my}, <abbr title="Solar longitude">Ls</abbr> ${e.mars.ls}°</dd></div></dl>` : '';
  const link = e => url(`blog/${e.slug}/`);
  const desk = (current, article) => `  <main class="desk">
    <aside class="holder">
      <p class="holder-t"><a href="${url('blog/')}">Lab log</a></p>
      <p>Kept on film. Pick a frame to put it under the lamp.</p>
      <nav class="fiche" aria-label="Log entries">${entries.map(e => `<a href="${link(e)}"${e === current ? ' aria-current="page"' : ''}>${logLine(e)}<b>${esc(e.title)}</b>${esc(info(e))}</a>`).join('')}</nav>
      <div class="knobs js-only">
        <button type="button" id="lens"><i class="lens-d" aria-hidden="true"></i><span>Lens<small></small></span></button>
        <button type="button" id="lamp" aria-pressed="false"><i class="lamp-d" aria-hidden="true"></i><span>Negative<small></small></span></button>
      </div>
    </aside>
    <div class="reader"><div class="screen"><article id="page" tabindex="-1">${article}</article></div></div>
  </main>`;

  /* The listing, with a rocket in its own column. Without scripts, or with reduced motion, it has already landed. */
  const ROCKET = `<svg class="rocket" viewBox="0 0 120 300"><g class="flame"><path d="M44 236Q38 268 60 298Q82 268 76 236Z" fill="#c8703a"/><path d="M52 236Q49 256 60 276Q71 256 68 236Z" fill="#f6dba2"/></g><g stroke="#1a1511" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><g class="leg l"><path d="M42 206L12 262M42 226L16 254M4 263H22" fill="none" stroke="#a99b76" stroke-width="6"/></g><g class="leg r"><path d="M78 206L108 262M78 226L104 254M98 263H116" fill="none" stroke="#a99b76" stroke-width="6"/></g><path d="M40 160L22 214L40 204ZM80 160L98 214L80 204Z" fill="#74765a"/><path d="M40 78Q42 28 60 6Q78 28 80 78Z" fill="#c8703a"/><path d="M40 78H80V222H40Z" fill="#e4d8b6"/><path d="M40 138H80V152H40Z" fill="#c8703a"/><circle cx="60" cy="108" r="11" fill="#1d2116"/><path d="M46 222H74L79 238H41Z" fill="#55583f"/></g></svg>`;
  function blogList() {
    const list = entries.map(e => `<li>${e.thumbnail ? `<img src="${esc(asset(e, e.thumbnail))}" alt="${esc(e.thumbnailAlt)}" loading="lazy">` : ''}<div><p class="sol">${logLine(e)}</p><h2><a href="${link(e)}">${esc(e.title)}</a></h2><p>${esc(e.description)}</p>${dates(e)}<p class="by">${esc(info(e))}</p></div></li>`).join('\n');
    return shell({ title: 'Blog. Ground Station', description: 'Aarush’s lab log: models, trains, rockets and what went wrong along the way.', script: 'log', body: 'room', here: 'blog', skip: ['log', 'Skip to the log'], main: `  <main class="logbook">
    <div class="log-main">
      <header><h1>Lab log</h1><p>What I tried and what went wrong, newest first. Each entry has two dates: one for Earth and one for Mars.</p></header>
      ${entries.length ? `<ol class="log" id="log">${list}</ol>` : '<p class="log-none" id="log">Listings OTW.</p>'}
      ${entries.length ? '<p class="log-end">End of the log</p>' : ''}
    </div>
    <div class="descent" aria-hidden="true"><div class="shaft">${ROCKET}<div class="dust"></div><div class="pad"></div></div></div>
  </main>` });
  }

  /* Images: ![description](images/file.jpg "Caption") on its own line. Add #right or #left after the file name to wrap text around it. */
  function markdown(e) {
    const problems = [], md = new Marked({ renderer: {
      image({ href, title, text }) {
        if (!text.trim()) problems.push(`${rel(e.file)}: an image has no alternative text: ${href}`);
        const [src, side] = href.split('#');
        return `<img src="${esc(src)}" alt="${esc(text)}" decoding="async"${side ? ` data-side="${esc(side)}"` : ''}${title ? ` data-caption="${esc(title)}"` : ''}>`;
      } } });
    let html = md.parse(e.body);
    html = html.replace(/<p>(<img [^>]*>)<\/p>/g, (_, t) => {
      const side = t.match(/ data-side="(left|right)"/)?.[1], cap = t.match(/ data-caption="([^"]*)"/)?.[1];
      return `<figure class="photo${side ? ` ${side}` : ''}">${t}${cap ? `<figcaption>${cap}</figcaption>` : ''}</figure>`;
    }).replace(/ data-(side|caption)="[^"]*"/g, '').replace(/<p>\[figure:([\w-]+)\]<\/p>/g, (_, n) => {
      if (!Object.hasOwn(figures, n)) problems.push(`${rel(e.file)}: there is no figure called "${n}" in src/figures.js`);
      return `<figure class="fig" data-fig="${n}"><p>This figure is interactive and needs JavaScript.</p></figure>`;
    });
    if (problems.length) throw new ContentError(problems);
    return localise(html, e.dir, e.file);
  }
  function entry(e) {
    const next = entries[(entries.indexOf(e) + 1) % entries.length];
    return shell({ title: `${e.title}. ${logLine(e)}`, description: e.description, script: 'blog', body: 'room', here: 'blog', skip: ['page', 'Skip to the note'],
      main: desk(e, `<h1><span class="sol">${logLine(e)}</span> ${esc(e.title)}</h1>${dates(e)}<p class="by">${esc(info(e))}</p>\n${markdown(e)}${next !== e ? `<p class="next">Next frame: <a href="${link(next)}">${esc(next.title)}</a></p>` : ''}`) });
  }

  /* ---------- Home ---------- */
  /* Both lists are newest first, so the latest is always the first one */
  const latestProject = () => projects.length ? `  <section id="latest-project">
    <div class="arc-pin">
      <div class="arc-head"><h2>Latest project</h2><p>The newest file in the drawer. <a href="${url('projects/')}">See all projects</a></p></div>
      <div class="drawer one"><div class="cards">${card(projects[0], 0, 1)}</div><div class="front" aria-hidden="true"><span class="label">Research <br>archive</span><span class="pull"></span></div></div>
    </div>
  </section>` : '';
  function latestBlog() {
    const e = entries[0];
    const frame = e ? `${e.thumbnail ? `<img src="${esc(asset(e, e.thumbnail))}" alt="${esc(e.thumbnailAlt)}">` : ''}<div><p class="film-by">${logLine(e)}</p><h3><a href="${link(e)}">${esc(e.title)}</a></h3><p>${esc(e.description)}</p><p>${esc(info(e))}</p></div>` : '<div><h3>Listings OTW</h3><p>No blog entries yet.</p></div>';
    return `  <section id="latest-blog">
    <header class="lab-head"><h2>Latest blog</h2><p>The newest frame on the roll. <a href="${url('blog/')}">${e ? 'See all entries' : 'Go to the blog'}</a></p></header>
    <div class="film"><i aria-hidden="true"></i><article class="frame${e ? '' : ' blank'}">${frame}</article><i aria-hidden="true"></i></div>
  </section>`;
  }
  const transmitter = heading => fill(template('transmitter.html'), path.join(root, 'src/pages/transmitter.html'), {
    heading, email: esc(site.email),
    links: [[`mailto:${site.email}`, site.email], [site.github, 'GitHub'], [site.linkedin, 'LinkedIn']].filter(([h]) => h).map(([h, t]) => `<a href="${esc(h)}">${esc(t)}</a>`).join(''),
  }).trimEnd();
  const reachOut = () => shell({ title: 'Reach Out. Ground Station', description: 'Send Aarush a message.', script: 'reach-out', body: 'reach', here: 'reach-out', skip: ['transmission', 'Skip to the message form'], main: `  <main>\n${transmitter('h1')}\n  </main>` });

  function home() {
    const main = fill(template('home.html'), path.join(root, 'src/pages/home.html'), {
      'latest-project': latestProject(), 'latest-blog': latestBlog(), transmitter: transmitter('h2'),
      interests: `<ul class="no-js">${INTERESTS.map(i => `<li>${esc(i[1])}</li>`).join('')}</ul>`,
      phases: `<dl class="no-js">${PHASES.map(([name, who, text]) => `<div><dt>${name}, ${esc(who)}</dt><dd>${text}</dd></div>`).join('')}</dl>`,
      tools: `<dl class="no-js">${tools.map(g => `<div><dt>${esc(g.name)}</dt><dd>${esc(g.tools.join(', '))}</dd></div>`).join('')}</dl>`,
    });
    return shell({ title: 'Ground Station. Aarush', description: 'Aarush’s portfolio as a dormant ground station. Scroll to bring it back online.', script: 'home', here: 'home', skip: ['transmission', 'Skip to contact'], main });
  }

  /* Page file -> function that writes it */
  return new Map([
    ['index.html', home], ['projects/index.html', projectList], ['blog/index.html', blogList], ['reach-out/index.html', reachOut],
    ...projects.map(p => [`projects/${p.slug}/index.html`, () => project(p)]),
    ...entries.map(e => [`blog/${e.slug}/index.html`, () => entry(e)]),
  ]);
}
