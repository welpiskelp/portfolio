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
  const all = { 'src/pages/home.html': '<main>{{cards}}</main>', 'content/tools.json': '{"Programming":["Python"]}',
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
  assert.deepEqual([...p.keys()], ['index.html', 'projects/index.html', 'blog/index.html', 'projects/test-rig/index.html', 'blog/day-one/index.html']);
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
