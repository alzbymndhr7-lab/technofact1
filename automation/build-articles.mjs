// Rebuilds the full article page for every published post: p/<slug>/index.html
// Usage: node automation/build-articles.mjs
// Runs automatically from .github/workflows/article-pages.yml whenever posts or content change.
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { articlePageHTML, articlesIndexHTML } from './article-page.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (p) => path.join(root, p);
const posts = JSON.parse(readFileSync(R('data/posts.json'), 'utf8'));
const settings = JSON.parse(readFileSync(R('data/settings.json'), 'utf8'));
const today = new Date().toISOString().slice(0, 10);
const live = posts.filter((p) => p.status !== 'draft' && (!p.date || p.date <= today));

let built = 0, changed = 0, missing = [];
for (const p of live) {
  const file = ['ar', 'en'].map((l) => R(`content/${p.slug}.${l}.md`)).find(existsSync);
  if (!file) { missing.push(p.slug); continue; }
  const html = articlePageHTML(p, readFileSync(file, 'utf8'), settings, live);
  const out = R(`p/${p.slug}/index.html`);
  mkdirSync(path.dirname(out), { recursive: true });
  const old = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (old !== html) { writeFileSync(out, html); changed++; }
  built++;
}
// remove pages of posts that were deleted or turned back into drafts
const keep = new Set(live.map((p) => p.slug));
if (existsSync(R('p'))) for (const d of readdirSync(R('p'))) if (d !== 'index.html' && !keep.has(d)) rmSync(R(`p/${d}`), { recursive: true, force: true });

writeFileSync(R('p/index.html'), articlesIndexHTML(live.filter((p) => !missing.includes(p.slug)), settings));
console.log(`article pages: ${built} built, ${changed} changed${missing.length ? `, no content for: ${missing.join(', ')}` : ''}`);
