// Finds and checks everything in content/. Any problem stops the build and names the file.
import fs from 'node:fs';
import path from 'node:path';
import { parse as parseYaml } from 'yaml';
import { msd, season, sol } from './mars.js';

const DAY = /^\d{4}-\d\d-\d\d$/, MOMENT = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(Z|[+-]\d\d:\d\d)$/, SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const realDate = s => { const d = new Date(`${s.slice(0, 10)}T00:00:00Z`); return !isNaN(d) && d.toISOString().startsWith(s.slice(0, 10)) && !isNaN(new Date(s)); };
const isText = v => typeof v === 'string' && v.trim() !== '';
const isFile = f => fs.existsSync(f) && fs.statSync(f).isFile();

export class ContentError extends Error {
  constructor(problems) { super(`Problems in the content folder:\n${problems.map(p => `  - ${p}`).join('\n')}`); this.name = 'ContentError'; this.problems = problems; }
}

export function loadContent(root, { drafts = false } = {}) {
  const problems = [], rel = f => path.relative(root, f).split(path.sep).join('/');
  const fail = (file, text) => { problems.push(`${rel(file)}: ${text}`); };

  const folders = kind => {
    const dir = path.join(root, 'content', kind);
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { withFileTypes: true }).filter(d => d.isDirectory()).map(d => {
      if (!SLUG.test(d.name)) fail(path.join(dir, d.name), 'the folder name becomes the address, so use lowercase letters, numbers and hyphens only');
      return { slug: d.name, dir: path.join(dir, d.name) };
    });
  };
  const text = (file, meta, keys) => keys.forEach(k => { if (!isText(meta[k])) fail(file, `"${k}" is missing`); });
  const flag = (file, meta, keys) => keys.forEach(k => { if (meta[k] !== undefined && typeof meta[k] !== 'boolean') fail(file, `"${k}" must be true or false, without quotation marks`); });
  /* Alternative text may be "" for a decorative image, but it must be there */
  const image = (file, dir, src, alt, name, altName) => {
    if (!isText(src)) return fail(file, `"${name}" is missing`);
    if (!isFile(path.join(dir, src))) fail(file, `image not found: ${src}`);
    if (typeof alt !== 'string') fail(file, `"${altName}" is missing. Describe ${src}, or use "" if it is decorative`);
  };

  const projects = folders('projects').flatMap(({ slug, dir }) => {
    const file = path.join(dir, 'project.json'), page = path.join(dir, 'index.html');
    if (!isFile(page)) fail(page, 'file not found. Every project needs its own page');
    if (!isFile(file)) return fail(file, 'file not found'), [];
    let meta; try { meta = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { return fail(file, `not valid JSON. ${e.message}`), []; }
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return fail(file, 'must hold one JSON object'), [];
    text(file, meta, ['title', 'description']); flag(file, meta, ['draft', 'datePlaceholder']);
    if (!isText(meta.date)) fail(file, '"date" is missing'); else if (!DAY.test(meta.date) || !realDate(meta.date)) fail(file, `"date" must be a real date like 2026-01-31, not "${meta.date}"`);
    if (!Array.isArray(meta.tools) || !meta.tools.length || !meta.tools.every(isText)) fail(file, '"tools" must list at least one tool');
    image(file, dir, meta.image, meta.imageAlt, 'image', 'imageAlt');
    if (meta.gallery !== undefined && !Array.isArray(meta.gallery)) { fail(file, '"gallery" must be a list'); meta.gallery = []; }
    (meta.gallery ?? []).forEach((g, i) => { image(file, dir, g?.src, g?.alt, `gallery[${i}].src`, `gallery[${i}].alt`); if (g?.placeholder !== undefined && typeof g.placeholder !== 'boolean') fail(file, `"gallery[${i}].placeholder" must be true or false, without quotation marks`); });
    if (meta.fact !== undefined && !(isText(meta.fact?.label) && isText(meta.fact?.text))) fail(file, '"fact" needs a "label" and a "text"');
    return [{ gallery: [], ...meta, slug, dir, file, page }];
  });

  const entries = folders('blog').flatMap(({ slug, dir }) => {
    const file = path.join(dir, 'index.md');
    if (!isFile(file)) return fail(file, 'file not found'), [];
    const parts = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r/g, '').match(/^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/);
    if (!parts) return fail(file, 'must start with metadata between two --- lines'), [];
    let meta; try { meta = parseYaml(parts[1]); } catch (e) { return fail(file, `the metadata is not valid YAML. ${e.message.split('\n')[0]}`), []; }
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) return fail(file, 'the metadata is empty'), [];
    text(file, meta, ['title', 'description']); flag(file, meta, ['draft', 'placeholder']);
    if (meta.date == null) { if (meta.draft !== true) fail(file, '"date" is missing'); }
    else if (!MOMENT.test(meta.date) || !realDate(meta.date)) fail(file, `"date" must be a real date and time with its UTC offset, like 2026-01-31T18:30:00+05:30, not "${meta.date}"`);
    if (meta.thumbnail != null) image(file, dir, meta.thumbnail, meta.thumbnailAlt, 'thumbnail', 'thumbnailAlt');
    const body = parts[2] ?? ''; if (!body.trim()) fail(file, 'the entry has no text');
    return [{ ...meta, slug, dir, file, body, mins: Math.max(1, Math.round(body.trim().split(/\s+/).length / 200)) }];
  });

  let tools = []; const toolFile = path.join(root, 'content', 'tools.json');
  if (isFile(toolFile)) { try { tools = Object.entries(JSON.parse(fs.readFileSync(toolFile, 'utf8'))).map(([name, list]) => ({ name, tools: [...list] })); } catch (e) { fail(toolFile, `not valid. ${e.message}`); } }
  let site = {}; const siteFile = path.join(root, 'content', 'site.json');
  if (!isFile(siteFile)) fail(siteFile, 'file not found'); else { try { site = JSON.parse(fs.readFileSync(siteFile, 'utf8').replace(/^\uFEFF/, '')); } catch (e) { fail(siteFile, `not valid JSON. ${e.message}`); } if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(site?.email ?? '')) fail(siteFile, '"email" is missing or is not an email address'); for (const k of ['github', 'linkedin']) if (site?.[k] && !/^https:\/\//.test(site[k])) fail(siteFile, `"${k}" must start with https://`); }
  /* Sol 1 is stored once, so adding or removing entries never renumbers the others */
  const first = site?.firstEntry, live1 = entries.filter(e => !e.draft && MOMENT.test(e.date ?? ''));
  if (first !== undefined && (!MOMENT.test(first) || !realDate(first))) fail(siteFile, `"firstEntry" must be a real date and time with its UTC offset, not "${first}"`);
  else if (live1.length && first === undefined) fail(siteFile, '"firstEntry" is missing. Set it to the date of the first published entry, which is Sol 1');
  else for (const e of entries) if (MOMENT.test(e.date ?? '') && realDate(e.date)) {
    const n = first === undefined ? 0 : sol(e.date, first), { ls, my } = season(e.date);
    if (n < 1 && !e.draft) fail(e.file, `"date" is before Sol 1. "firstEntry" in content/site.json is ${first}`);
    e.mars = { sol: n < 1 ? null : n, my, ls: (Math.floor(ls * 10) / 10).toFixed(1), msd: msd(e.date) };
  }
  if (problems.length) throw new ContentError(problems);

  const shown = list => list.filter(x => drafts || !x.draft), time = x => x.date ? +new Date(x.date) : Infinity;
  const newest = (a, b) => (time(a) === time(b) ? 0 : time(b) - time(a)) || a.slug.localeCompare(b.slug);
  const live = shown(projects).sort(newest);
  /* A tool that is not in tools.json still gets a card */
  const filed = new Set(tools.flatMap(g => g.tools)), extra = [...new Set(live.flatMap(p => p.tools))].filter(t => !filed.has(t));
  if (extra.length) tools.push({ name: 'Other tools', tools: extra });
  return { projects: live, entries: shown(entries).sort(newest), tools, site };
}
