// The publishing system, as a Vite plugin: content/ in, one real HTML page per project and entry out.
import path from 'node:path';
import { normalizePath } from 'vite';
import { loadContent } from './content.js';
import { createRenderer, shortTitle } from './render.js';

export function publishing() {
  const VIRTUAL = 'virtual:content', RESOLVED = '\0' + VIRTUAL;
  let root, base, drafts, content, pages;
  const load = () => { content = loadContent(root, { drafts }); pages = createRenderer({ root, base, content }); };
  const pageOf = id => { const f = normalizePath(path.relative(root, id)); return pages?.has(f) ? f : null; };

  return {
    name: 'lab-publishing',
    config(config, { command, isPreview }) {
      root = path.resolve(config.root ?? process.cwd()); base = config.base ?? '/';
      drafts = command === 'serve' && !isPreview;                // drafts show while writing, never on the published site
      if (command !== 'build') return { appType: 'mpa' };
      load();
      content.projects.filter(p => p.datePlaceholder).forEach(p => console.warn(`Note: ${normalizePath(path.relative(root, p.file))} still has a placeholder date.`));
      content.projects.forEach(p => { const n = p.gallery.filter(g => g.placeholder).length; if (n) console.warn(`Note: ${normalizePath(path.relative(root, p.file))} still has ${n} placeholder picture${n === 1 ? '' : 's'}.`); });
      content.entries.filter(e => e.placeholder).forEach(e => console.warn(`Note: ${normalizePath(path.relative(root, e.file))} is a placeholder entry.`));
      const input = Object.fromEntries([...pages.keys()].map(f => [f === 'index.html' ? 'home' : f.replace(/\/index\.html$/, '').replaceAll('/', '-'), normalizePath(path.join(root, f))]));
      return { appType: 'mpa', build: { rolldownOptions: { input } } };
    },
    resolveId(id) { if (id === VIRTUAL) return RESOLVED; if (id.endsWith('.html') && pageOf(id)) return id; },
    load(id) {
      if (id === RESOLVED) {
        const { projects, entries, tools } = content;
        return `export const projects = ${JSON.stringify(projects.map(p => ({ title: shortTitle(p), url: `${base}projects/${p.slug}/`, tools: p.tools })))};\nexport const entries = ${JSON.stringify(entries.map(e => ({ slug: e.slug, title: e.title, url: `${base}blog/${e.slug}/` })))};\nexport const tools = ${JSON.stringify(tools)};`;
      }
      if (id.endsWith('.html')) { const f = pageOf(id); if (f) return pages.get(f)(); }
    },
    configureServer(server) {
      const watched = [path.join(root, 'content'), path.join(root, 'src/pages'), path.join(root, 'src/data')];
      server.watcher.on('all', (_, f) => {
        if (!watched.some(d => path.resolve(f).startsWith(d + path.sep))) return;
        const m = server.moduleGraph.getModuleById(RESOLVED); if (m) server.moduleGraph.invalidateModule(m);
        content = null; server.ws.send({ type: 'full-reload' });
      });
      server.middlewares.use((req, res, next) => { if (!content) { try { load(); } catch (e) { return next(e); } } next(); });
      return () => server.middlewares.use(async (req, res, next) => {
        const at = decodeURIComponent(req.url.split('?')[0]).replace(/^\//, ''), f = at.endsWith('index.html') ? at : at === '' || at.endsWith('/') ? `${at}index.html` : null;
        if (!f && pages.has(`${at}/index.html`)) { res.writeHead(301, { Location: `${base}${at}/` }); return res.end(); }
        if (!f || !pages.has(f)) return next();
        try { const html = await server.transformIndexHtml(`/${f}`, pages.get(f)(), req.originalUrl); res.setHeader('Content-Type', 'text/html'); res.end(html); } catch (e) { next(e); }
      });
    },
  };
}
