// Publishes one post to the site exactly the way the dashboard (admin.html) does.
// Usage: node automation/publish.mjs <post.json>
// post.json: {
//   "slug": "secure-facebook-account",          // lowercase latin, digits, dashes
//   "title": "عنوان المقال", "excerpt": "مقتطف قصير (حتى 170 حرفاً)",
//   "tags": ["facebook","security"],
//   "category": "security" | "news" | "pick",
//   "topic": "facebook",                         // platform/app key (security) or short topic key
//   "body_file": "automation/tmp/body.md",       // Markdown article body (no H1 title line)
//   "cover": { "kicker": "...", "icon": "shield", "label": "فيسبوك", "subtitle": "..." }
// }
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeCover } from './cover.mjs';
import { articlePageHTML } from './article-page.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (p) => path.join(root, p);
const BASE = 'https://alzbymndhr7-lab.github.io/technofact1/';
const J = (v) => JSON.stringify(v, null, 2) + '\n';
const xesc = (v) => String(v ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&#39;', '"': '&quot;' }[c]));
const slugify = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9\s-]/g, '').trim().replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '').slice(0, 70);
const words = (md) => (String(md).replace(/[#>*_`\[\]()!-]/g, ' ').match(/\S+/g) || []).length;
const today = () => new Date().toISOString().slice(0, 10);

const specFile = process.argv[2];
if (!specFile) { console.error('usage: node automation/publish.mjs post.json'); process.exit(2); }
const spec = JSON.parse(readFileSync(specFile, 'utf8'));
const body = (spec.body ?? readFileSync(path.resolve(root, spec.body_file), 'utf8')).trim();
if (!spec.title || body.length < 1500) { console.error('title missing or article body too short'); process.exit(1); }

const posts = JSON.parse(readFileSync(R('data/posts.json'), 'utf8'));
const settings = JSON.parse(readFileSync(R('data/settings.json'), 'utf8'));
let slug = slugify(spec.slug) || `post-${Date.now().toString(36)}`;
while (posts.some((p) => p.slug === slug) || existsSync(R(`content/${slug}.ar.md`))) slug = `${slug.slice(0, 64)}-${Date.now().toString(36).slice(-4)}`;

const date = today();
const year = date.slice(0, 4);
mkdirSync(R(`images/${year}`), { recursive: true });
const cover = `images/${year}/cover-${slug}.webp`;
await makeCover({ title: spec.title, category: spec.category, ...(spec.cover || {}) }, R(cover));

let excerpt = String(spec.excerpt || '').trim();
if (!excerpt) { const t = body.replace(/[#>*_`]/g, '').replace(/\s+/g, ' ').trim(); excerpt = t.length > 170 ? t.slice(0, 170).replace(/\s+\S*$/, '') + '…' : t; }

const post = {
  slug, date, tags: (spec.tags || []).map((t) => String(t).trim().replace(/^#/, '').toLowerCase().replace(/\s+/g, '-')).filter(Boolean),
  cover, status: 'published', featured: false,
  ar: { title: spec.title, excerpt }, en: { title: '', excerpt: '' },
  readMin: Math.max(1, Math.round(words(body) / 200)), updated: date,
};
const list = [post, ...posts];

mkdirSync(R('content'), { recursive: true });
writeFileSync(R(`content/${slug}.ar.md`), body + '\n');
writeFileSync(R('data/posts.json'), J(list));

// full article page (real HTML with the whole article, so search engines can index it)
mkdirSync(R(`p/${slug}`), { recursive: true });
writeFileSync(R(`p/${slug}/index.html`), articlePageHTML(post, body, settings, list.filter((p) => p.status !== 'draft' && p.date <= date)));

// static pages always listed in the sitemap (keep in sync with admin.html)
const EXTRA_PAGES = ['p/','order/','order/pricing.html','order/demos/restaurant.html','order/demos/clinic.html','order/demos/salon.html','tools/','tools/ai-pdf/','tools/color-contrast/','tools/compare-pdf/','tools/compress-pdf/','tools/crop-pdf/','tools/cv-maker/','tools/edit-pdf/','tools/encoder/','tools/excel-to-pdf/','tools/html-to-pdf/','tools/image-converter/','tools/image-to-pdf/','tools/json-formatter/','tools/link-checker/','tools/ocr/','tools/organize-pdf/','tools/page-numbers/','tools/password-checker/','tools/password-generator/','tools/password-leak-checker/','tools/pdf-flow/','tools/pdf-merge-split/','tools/pdf-to-image/','tools/pdf-to-text/','tools/pdf-to-word/','tools/privacy-check/','tools/prompt-generator/','tools/prompt-library/','tools/protect-pdf/','tools/qr-generator/','tools/redact-pdf/','tools/repair-pdf/','tools/rotate-pdf/','tools/scam-message-checker/','tools/scan-to-pdf/','tools/security-answers/','tools/security-checklist/','tools/sign-pdf/','tools/temp-mail/','tools/unlock-pdf/','tools/watermark-pdf/','tools/word-to-pdf/','academy/','atahadaak/'];
// feeds (same as admin.html siteFeeds)
const pubs = list.filter((p) => p.status !== 'draft' && p.date <= date).sort((a, b) => b.date.localeCompare(a.date));
const items = pubs.slice(0, 30).map((p) => `  <item><title>${xesc(p.ar?.title || p.en?.title)}</title><link>${BASE}p/${p.slug}/</link><guid>${BASE}p/${p.slug}/</guid><pubDate>${new Date(p.date + 'T09:00:00Z').toUTCString()}</pubDate><description>${xesc(p.ar?.excerpt || p.en?.excerpt)}</description></item>`).join('\n');
writeFileSync(R('rss.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel>\n  <title>${xesc(settings.name_ar || settings.name_en)}</title><link>${BASE}</link><description>${xesc(settings.tagline_ar)}</description><language>ar</language>\n${items}\n</channel></rss>\n`);
writeFileSync(R('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${BASE}</loc></url>\n${EXTRA_PAGES.map((u) => `  <url><loc>${BASE}${u}</loc></url>`).join('\n')}\n${pubs.map((p) => `  <url><loc>${BASE}p/${p.slug}/</loc><lastmod>${p.updated || p.date}</lastmod></url>`).join('\n')}\n</urlset>\n`);

// history log used to avoid repeating topics
const hFile = R('automation/history.json');
const history = existsSync(hFile) ? JSON.parse(readFileSync(hFile, 'utf8')) : [];
history.unshift({ date, at: new Date().toISOString(), slug, category: spec.category, topic: spec.topic || '', title: spec.title, ...(spec.query ? { query: spec.query } : {}) });
writeFileSync(hFile, J(history));

console.log(JSON.stringify({ ok: true, slug, url: `${BASE}p/${slug}/`, cover }, null, 2));
