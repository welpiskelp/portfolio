import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { loadContent } from '../build/content.js';
import { createRenderer } from '../build/render.js';

const repo = path.resolve(import.meta.dirname, '..');
const PROJECT = { title: 'Test rig', description: 'A test.', date: '2026-02-01', tools: ['Python', 'Forth'], image: 'images/main.png', imageAlt: 'A rig' };
const ENTRY = '---\ntitle: "Day one: it works"\ndescription: A first entry.\ndate: 2026-01-31T18:30:00+05:30\n---\nHello.\n';

/* A throwaway site with one good project and one good entry, then whatever the test changes */
function site(t, files = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'lab-')); t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const all = { ...Object.fromEntries(['home', 'transmitter'].map(n => [`src/pages/${n}.html`, fs.readFileSync(path.join(repo, `src/pages/${n}.html`), 'utf8')])), 'content/site.json': '{"email":"me@example.org","github":"https://github.com/me","firstEntry":"2025-01-01T00:00:00Z"}',
    'content/tools.json': '{"Programming":["Python"]}',
    'content/projects/test-rig/project.json': JSON.stringify(PROJECT), 'content/projects/test-rig/index.html': '<h1>{{title}}</h1>{{image}}{{tools}}', 'content/projects/test-rig/images/main.png': 'x',
    'content/blog/day-one/index.md': ENTRY, ...files };
  for (const [f, s] of Object.entries(all)) { if (s === null) continue; fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.writeFileSync(path.join(root, f), s); }
  return root;
}
const pages = (root, o) => { const content = loadContent(root, o); return createRenderer({ root, base: '/portfolio/', content }); };
const project = change => ({ 'content/projects/test-rig/project.json': JSON.stringify({ ...PROJECT, ...change }) });
const entry = (from, to) => ({ 'content/blog/day-one/index.md': ENTRY.replace(from, to) });
const stops = (t, files, ...say) => { const root = site(t, files); assert.throws(() => { for (const make of pages(root).values()) make(); }, e => { for (const s of say) assert.match(e.message, s); return true; }); };

test('the real content folder is valid', () => { for (const drafts of [true, false]) for (const make of pages(repo, { drafts }).values()) assert.match(make(), /<\/html>/); });

test('a new folder creates its page and its listing', t => {
  const p = pages(site(t));
  assert.deepEqual([...p.keys()], ['index.html', 'projects/index.html', 'blog/index.html', 'reach-out/index.html', 'projects/test-rig/index.html', 'blog/day-one/index.html']);
  assert.match(p.get('projects/index.html')(), /href="\/portfolio\/projects\/test-rig\/"/);
  assert.match(p.get('blog/index.html')(), /href="\/portfolio\/blog\/day-one\/"/);
  assert.match(p.get('projects/test-rig/index.html')(), /<li>Forth<\/li>/);
  assert.match(p.get('blog/day-one/index.html')(), /Day one: it works[\s\S]*31 January 2026, 18:30 UTC\+05:30/);
});

test('missing project metadata names the file', t => { for (const k of ['title', 'description', 'date', 'tools', 'image', 'imageAlt']) stops(t, project({ [k]: undefined }), /content\/projects\/test-rig\/project\.json/, new RegExp(`"${k}"`)); });
test('missing entry metadata names the file', t => { for (const k of ['title', 'description', 'date']) stops(t, entry(new RegExp(`${k}: .*\n`), ''), /content\/blog\/day-one\/index\.md/, new RegExp(`"${k}"`)); });
test('every problem is reported at once', t => stops(t, { ...project({ title: '' }), ...entry(/title: .*\n/, '') }, /project\.json/, /index\.md/));
test('bad dates stop the build', t => { stops(t, project({ date: '2026-02-30' }), /real date/); stops(t, entry('+05:30', ''), /UTC offset/); });
test('a missing project page stops the build', t => stops(t, { 'content/projects/test-rig/index.html': null }, /test-rig\/index\.html: file not found/));

test('missing images stop the build', t => {
  stops(t, project({ image: 'images/gone.png' }), /project\.json: image not found: images\/gone\.png/);
  stops(t, project({ gallery: [{ src: 'images/gone.png', alt: 'x' }] }), /project\.json: image not found/);
  stops(t, entry('Hello.', '![A cat](images/cat.jpg)'), /day-one\/index\.md: image not found: images\/cat\.jpg/);
  stops(t, { 'content/projects/test-rig/index.html': '<img src="images/gone.png" alt="x">' }, /test-rig\/index\.html: image not found/);
});
test('missing alternative text stops the build', t => {
  stops(t, project({ gallery: [{ src: 'images/main.png' }] }), /gallery\[0\]\.alt/);
  stops(t, { ...entry('Hello.', '![](images/cat.jpg)'), 'content/blog/day-one/images/cat.jpg': 'x' }, /day-one\/index\.md: an image has no alternative text: images\/cat\.jpg/);
  stops(t, { 'content/projects/test-rig/index.html': '<img src="images/main.png">' }, /no alternative text/);
  stops(t, { ...entry('date:', 'thumbnail: images/cat.jpg\ndate:'), 'content/blog/day-one/images/cat.jpg': 'x' }, /"thumbnailAlt"/);
});
test('unknown figures and placeholders stop the build', t => { stops(t, entry('Hello.', '[figure:nope]'), /no figure called "nope"/); stops(t, { 'content/projects/test-rig/index.html': '{{nope}}' }, /unknown placeholder/); });

test('drafts are listed only when asked for, and need no date', t => {
  const root = site(t, { 'content/blog/secret/index.md': '---\ntitle: Secret\ndescription: Hidden.\ndraft: true\n---\nShh.\n' });
  assert.equal(loadContent(root).entries.length, 1); assert.equal(loadContent(root, { drafts: true }).entries.length, 2);
  for (const make of pages(root).values()) assert.doesNotMatch(make(), /Secret/);
  stops(t, entry('---\nHello', 'draft: "true"\n---\nHello'), /"draft" must be true or false/);
});
test('entries are newest first, across time zones', t => {
  const at = d => `---\ntitle: T\ndescription: D\ndate: ${d}\n---\nx\n`;
  const root = site(t, { 'content/blog/late/index.md': at('2026-01-31T14:00:00Z'), 'content/blog/early/index.md': at('2026-01-31T18:00:00+05:30') });
  assert.deepEqual(loadContent(root).entries.map(e => e.slug), ['late', 'day-one', 'early']);
});
test('images and links in an entry point at real addresses', t => {
  const html = pages(site(t, { ...entry('Hello.', '![A cat](images/my%20cat.jpg#right "Say \\"hi\\"")\n\n[Rig](/projects/test-rig/)'), 'content/blog/day-one/images/my cat.jpg': 'x' })).get('blog/day-one/index.html')();
  assert.match(html, /<figure class="photo right"><img src="\/content\/blog\/day-one\/images\/my%20cat\.jpg" alt="A cat"/); assert.match(html, /href="\/portfolio\/projects\/test-rig\/"/);
});

const part = (html, id) => html.match(new RegExp(`<section id="${id}">[\\s\\S]*?</section>`))?.[0] ?? '';
test('every page has the same four labels, with the current one marked', t => {
  for (const [f, make] of pages(site(t))) {
    const nav = make().match(/<nav class="annun"[\s\S]*?<\/nav>/)[0], at = { index: 'Home', projects: 'Projects', blog: 'Blog', 'reach-out': 'Reach Out' }[f.split(/[/.]/)[0]];
    assert.deepEqual([...nav.matchAll(/>([^<]+)<\/a>/g)].map(m => m[1]), ['Home', 'Projects', 'Blog', 'Reach Out']);
    assert.deepEqual([...nav.matchAll(/aria-current="page">([^<]+)/g)].map(m => m[1]), [at], f);
  }
});
test('Home shows the newest project and entry, and follows a changed date', t => {
  const more = d => ({ 'content/projects/newer/project.json': JSON.stringify({ ...PROJECT, title: 'Newer rig', date: d }), 'content/projects/newer/index.html': 'x', 'content/projects/newer/images/main.png': 'x', 'content/blog/newer/index.md': ENTRY.replace('Day one: it works', 'Newer entry').replace('2026-01-31', d) });
  const at = d => { const h = pages(site(t, more(d))).get('index.html')(); return [part(h, 'latest-project'), part(h, 'latest-blog')]; };
  const [p, b] = at('2026-03-01'); assert.match(p, /Newer rig/); assert.doesNotMatch(p, /Test rig/); assert.match(b, /Newer entry/);
  const [q, c] = at('2025-03-01'); assert.match(q, /Test rig/); assert.doesNotMatch(q, /Newer rig/); assert.match(c, /Day one/);
});
test('Home works with nothing published', t => {
  const root = site(t, { ...entry('---\nHello', 'draft: true\n---\nHello'), ...project({ draft: true }) }), h = pages(root).get('index.html')();
  assert.match(part(h, 'latest-blog'), /isn’t published yet/); assert.equal(part(h, 'latest-project'), ''); assert.match(pages(root).get('projects/index.html')(), /No experiments on file yet/);
});
test('the contact address comes from site.json, and a bad one stops the build', t => {
  const p = pages(site(t)); for (const f of ['index.html', 'reach-out/index.html']) { assert.match(p.get(f)(), /data-to="me@example\.org"/); assert.match(p.get(f)(), /href="mailto:me@example\.org"/); assert.doesNotMatch(p.get(f)(), /LinkedIn/); }
  stops(t, { 'content/site.json': '{}' }, /content\/site\.json: "email"/);
});

test('placeholder pictures are labelled, and projects link to each other', t => {
  const root = site(t, { ...project({ gallery: [{ src: 'images/main.png', alt: 'A sketch', caption: 'Soon.', placeholder: true }] }), 'content/projects/test-rig/index.html': '{{gallery}}', 'content/projects/other/project.json': JSON.stringify({ ...PROJECT, title: 'Other', date: '2026-01-01' }), 'content/projects/other/index.html': 'x', 'content/projects/other/images/main.png': 'x' });
  const html = pages(root).get('projects/test-rig/index.html')(); assert.match(html, /<b>Placeholder\.<\/b> Soon\./); assert.match(html, /href="\/portfolio\/projects\/other\/">Next: Other/);
});

const SITE = o => ({ 'content/site.json': JSON.stringify({ email: 'me@example.org', firstEntry: '2026-01-31T18:30:00+05:30', ...o }) });
test('entries carry a sol heading and both dates', t => {
  const p = pages(site(t, SITE())); for (const f of ['blog/index.html', 'blog/day-one/index.html']) { const h = p.get(f)(); assert.match(h, /Log entry: Sol 1</); assert.match(h, /31 January 2026, 18:30 UTC\+05:30/); assert.match(h, /MY<\/abbr> 38, <abbr title="Solar longitude">Ls<\/abbr> \d+\.\d°/); }
});
test('later entries and drafts never renumber earlier ones', t => {
  const at = (d, x = '') => `---\ntitle: T\ndescription: D\ndate: ${d}\n${x}---\nx\n`, sols = files => Object.fromEntries(loadContent(site(t, { ...SITE(), ...files }), { drafts: true }).entries.map(e => [e.slug, e.mars?.sol]));
  const before = sols({ 'content/blog/b/index.md': at('2026-02-10T12:00:00Z') }), after = sols({ 'content/blog/b/index.md': at('2026-02-10T12:00:00Z'), 'content/blog/c/index.md': at('2026-05-10T12:00:00Z'), 'content/blog/early-draft/index.md': at('2025-06-01T12:00:00Z', 'draft: true\n') });
  assert.equal(after['day-one'], 1); assert.equal(after.b, before.b); assert.ok(after.c > after.b); assert.equal(after['early-draft'], null);
});
test('an entry before Sol 1, or a missing first date, stops the build', t => {
  stops(t, SITE({ firstEntry: '2026-03-01T00:00:00Z' }), /day-one\/index\.md: "date" is before Sol 1/); stops(t, SITE({ firstEntry: undefined }), /site\.json: "firstEntry" is missing/); stops(t, SITE({ firstEntry: 'soon' }), /site\.json: "firstEntry" must be/);
});
