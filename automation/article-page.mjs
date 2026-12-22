// Builds the real, crawlable page for one article at p/<slug>/index.html.
// Full article text is in the HTML itself (no redirect), so Google can index every article.
// Used by automation/publish.mjs and automation/build-articles.mjs.
import { marked } from './vendor/marked.esm.js';
import '../assets/neo-art.js'; // sets globalThis.NeoArt (category + card picture)

export const BASE = 'https://alzbymndhr7-lab.github.io/technofact1/';
const xesc = (v) => String(v ?? '').replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&#39;', '"': '&quot;' }[c]));
const words = (md) => (String(md).replace(/[#>*_`\[\]()!-]/g, ' ').match(/\S+/g) || []).length;
const fmtDate = (d) => { try { return new Intl.DateTimeFormat('ar-JO-u-nu-latn', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z')); } catch { return d; } };

marked.setOptions({ gfm: true, breaks: false });

function renderBody(md) {
  let html = marked.parse(String(md || ''));
  // site-relative links/images written as "images/.." or "tools/.." work from /p/<slug>/
  html = html.replace(/(src|href)="(?!https?:|mailto:|tel:|#|\/|\.\.\/|data:)([^"]+)"/g, '$1="../../$2"');
  // external links open in a new tab
  html = html.replace(/<a href="(https?:[^"]+)"/g, (m, u) => u.startsWith(BASE) ? m : `<a href="${u}" target="_blank" rel="noopener"`);
  return html;
}

const CSS = `
:root{color-scheme:light;--bg:#fff;--card:#f5f7fa;--line:#e2e6ed;--ink:#14284b;--mut:#5c6a84;--a:#14284b;--aink:#fff;
  --ff:'IBM Plex Sans Arabic',system-ui,sans-serif;--ffd:var(--ff);--ffm:'JetBrains Mono',ui-monospace,monospace}
html[data-theme=dark]{color-scheme:dark;--bg:#0f1d37;--card:#14284b;--line:#263b61;--ink:#fff;--mut:#aab6cc;--a:#fff;--aink:#14284b}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font-family:var(--ff);font-size:17px;line-height:1.85}
a{color:inherit}
.wrap{max-width:760px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:var(--bg);position:sticky;top:0;z-index:5}
.nav{display:flex;align-items:center;justify-content:space-between;gap:14px;height:62px}
.logo{display:flex;align-items:center;gap:10px;text-decoration:none;font-family:var(--ffd);font-weight:700;font-size:19px}
.logo .mk{direction:ltr;unicode-bidi:isolate;font-family:var(--ffm);font-size:13px;color:var(--a);border:1px solid var(--line);border-radius:8px;padding:3px 7px}
.nav nav{display:flex;gap:18px;font-size:15px}
.nav nav a{text-decoration:none;color:var(--mut)}
.nav nav a:hover{color:var(--ink)}
.nav nav a.cta{color:var(--a)}
@media (max-width:560px){.nav nav a.hide-s{display:none}}
article{padding:34px 0 10px}
.crumbs{font-size:14px;color:var(--mut);margin-bottom:14px}
.crumbs a{text-decoration:none;color:var(--mut)}
.crumbs a:hover{color:var(--a)}
h1{font-family:var(--ffd);font-size:clamp(28px,5.4vw,40px);line-height:1.35;margin:0 0 14px;font-weight:700}
.meta{display:flex;flex-wrap:wrap;gap:6px 18px;color:var(--mut);font-size:14.5px;margin-bottom:24px}
.meta .tags a{direction:ltr;unicode-bidi:isolate;display:inline-block;color:var(--a);text-decoration:none;margin-inline-end:8px;font-family:var(--ffm);font-size:13px}
.cover{margin:0 0 30px;border-radius:6px;overflow:hidden;aspect-ratio:16/9;background:#14284b;isolation:isolate}
.cover img{width:100%;height:100%;object-fit:cover;display:block;mix-blend-mode:screen;filter:grayscale(1) contrast(1.25) brightness(.92)}
.prose{font-size:18px;line-height:1.95}
.prose h2{font-family:var(--ffd);font-size:26px;line-height:1.4;margin:42px 0 12px}
.prose h3{font-size:21px;margin:30px 0 10px}
.prose p{margin:0 0 18px}
.prose a{color:var(--a);text-underline-offset:4px;text-decoration-thickness:1px}
.prose ul,.prose ol{padding-inline-start:24px;margin:0 0 18px}
.prose li{margin:6px 0}
.prose li::marker{color:var(--a)}
.prose blockquote{margin:24px 0;padding:12px 18px;border-inline-start:3px solid var(--a);background:var(--card);border-radius:6px}
.prose blockquote p:last-child{margin:0}
.prose img{max-width:100%;border-radius:6px;border:1px solid var(--line)}
.prose code{font-family:var(--ffm);font-size:.86em;background:var(--card);border:1px solid var(--line);padding:2px 6px;border-radius:6px;direction:ltr;unicode-bidi:embed}
.prose pre{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:16px;overflow-x:auto;direction:ltr;text-align:left}
.prose pre code{border:0;padding:0;background:none}
.prose table{width:100%;border-collapse:collapse;margin:22px 0;font-size:16px;display:block;overflow-x:auto}
.prose th,.prose td{border:1px solid var(--line);padding:9px 13px;text-align:start}
.prose th{background:var(--card)}
.prose hr{border:none;border-top:1px solid var(--line);margin:34px 0}
.share{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:34px 0 0;padding-top:22px;border-top:1px solid var(--line);font-size:14.5px}
.share span{color:var(--mut);margin-inline-end:4px}
.share a{text-decoration:none;border:1px solid var(--line);border-radius:6px;padding:5px 14px}
.share a:hover{border-color:var(--a);color:var(--a)}
.more{margin:26px 0 0;padding:18px 20px;border:1px solid var(--line);border-radius:6px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between}
.more p{margin:0;color:var(--mut);font-size:15.5px}
.btn{display:inline-block;background:var(--a);color:var(--aink);text-decoration:none;font-weight:700;border-radius:6px;padding:9px 18px;font-size:15px}
.rel{margin:44px 0 0}
.rel h2{font-family:var(--ffd);font-size:22px;margin:0 0 14px}
.rel ul{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.rel li{border-bottom:1px solid var(--line)}
.rel a{display:flex;justify-content:space-between;gap:16px;padding:14px 2px;text-decoration:none}
.rel a:hover b{color:var(--a)}
.rel b{font-weight:500}
.rel small{color:var(--mut);white-space:nowrap;font-size:13.5px}
footer{margin-top:56px;border-top:1px solid var(--line);padding:22px 0 34px;color:var(--mut);font-size:14px}
footer .wrap{display:flex;flex-wrap:wrap;gap:10px 20px;justify-content:space-between}
footer a{text-decoration:none}
footer a:hover{color:var(--a)}
`;

/**
 * @param {object} p      post entry from data/posts.json
 * @param {string} md     Arabic (or English) Markdown body
 * @param {object} settings data/settings.json
 * @param {object[]} all  all published posts (for "related")
 */
export function articlePageHTML(p, md, settings = {}, all = []) {
  const site = settings.name_ar || 'تكنو فاكت';
  const title = p.ar?.title || p.en?.title || p.slug;
  const desc = p.ar?.excerpt || p.en?.excerpt || settings.tagline_ar || '';
  const lang = p.ar?.title ? 'ar' : 'en';
  const url = BASE + `p/${p.slug}/`;
  const img = p.cover ? BASE + p.cover : BASE + `images/og/${p.slug}.jpg`;
  const mins = p.readMin || Math.max(1, Math.round(words(md) / 200));
  const tags = p.tags || [];
  const rel = all.filter((x) => x.slug !== p.slug && x.status !== 'draft')
    .map((x) => [x, (x.tags || []).filter((t) => tags.includes(t)).length]).filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1] || String(b[0].date).localeCompare(a[0].date)).slice(0, 4).map(([x]) => x);
  const ld = {
    '@context': 'https://schema.org', '@type': 'BlogPosting', headline: title, description: desc,
    image: [img], datePublished: p.date, dateModified: p.updated || p.date, inLanguage: lang,
    mainEntityOfPage: url, keywords: tags.join(', '),
    author: { '@type': 'Organization', name: site, url: BASE },
    publisher: { '@type': 'Organization', name: site, url: BASE, logo: { '@type': 'ImageObject', url: BASE + 'favicon.png' } },
  };
  const enc = encodeURIComponent;
  return `<!DOCTYPE html>
<html data-pg="art" lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${xesc(title)} | ${xesc(site)}</title>
<meta name="description" content="${xesc(desc)}">
<link rel="canonical" href="${xesc(url)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="article">
<meta property="og:site_name" content="${xesc(site)}">
<meta property="og:locale" content="ar_AR">
<meta property="og:title" content="${xesc(title)}">
<meta property="og:description" content="${xesc(desc)}">
<meta property="og:url" content="${xesc(url)}">
<meta property="og:image" content="${xesc(img)}">
<meta property="article:published_time" content="${xesc(p.date)}">
<meta property="article:modified_time" content="${xesc(p.updated || p.date)}">
${tags.map((t) => `<meta property="article:tag" content="${xesc(t)}">`).join('\n')}
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${xesc(title)}">
<meta name="twitter:description" content="${xesc(desc)}">
<meta name="twitter:image" content="${xesc(img)}">
<link rel="icon" href="../../favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${xesc(site)}" href="../../rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}</style>
<script src="../../assets/neo-art.js?v=1"></script><script src="../../assets/neo.js?v=1"></script>
<link rel="stylesheet" href="../../assets/neo.css?v=1">
</head><body>
<div class="nx" id="neo-top"></div><script>Neo.top()</script>
<header><div class="wrap nav">
  <a class="logo" href="../../"><span class="mk">&lt;TF/&gt;</span>${xesc(site)}</a>
  <nav><a href="../">المقالات</a><a class="hide-s" href="../../academy/">الأكاديمية</a><a class="cta" href="../../order/">اطلب موقعك</a></nav>
</div></header>
<main class="wrap"><article>
  <div class="crumbs"><a href="../../">الرئيسية</a> / <a href="../">المقالات</a></div>
  <h1>${xesc(title)}</h1>
  <div class="meta"><time datetime="${xesc(p.date)}">${xesc(fmtDate(p.date))}</time><span>${mins} دقائق قراءة</span>${tags.length ? `<span class="tags">${tags.map((t) => `<a href="../../#tag-${xesc(enc(t))}">#${xesc(t)}</a>`).join('')}</span>` : ''}</div>
  ${p.cover ? `<figure class="cover" style="margin:0 0 30px"><img src="../../${xesc(p.cover)}" alt="${xesc(title)}" width="1200" height="675"></figure>` : ''}
  <div class="prose">
${renderBody(md)}
  </div>
  <div class="share"><span>شارك المقال:</span>
    <a target="_blank" rel="noopener" href="https://www.facebook.com/sharer/sharer.php?u=${enc(url)}">فيسبوك</a>
    <a target="_blank" rel="noopener" href="https://wa.me/?text=${enc(title + ' ' + url)}">واتساب</a>
    <a target="_blank" rel="noopener" href="https://t.me/share/url?url=${enc(url)}&amp;text=${enc(title)}">تيليغرام</a>
    <a target="_blank" rel="noopener" href="https://x.com/intent/tweet?text=${enc(title)}&amp;url=${enc(url)}">X</a>
  </div>
</article>
${rel.length ? `<section class="rel"><h2>مقالات ذات صلة</h2><ul>${rel.map((x) => `<li><a href="../${xesc(x.slug)}/"><b>${xesc(x.ar?.title || x.en?.title || x.slug)}</b> <small> — ${xesc(fmtDate(x.date))}</small></a></li>`).join('')}</ul></section>` : ''}
</main>
<footer><div class="wrap"><span>© ${String(p.date).slice(0, 4)} ${xesc(site)}</span><span><a href="../../">الرئيسية</a> · <a href="../../order/">اطلب موقعك</a> · <a href="../../about/">من نحن</a> · <a href="../../contact/">اتصل بنا</a> · <a href="../../privacy/">الخصوصية</a></span></div></footer>
</body></html>
`;
}

/** "All articles" page at p/index.html: one crawlable list linking every article. */
export function articlesIndexHTML(posts, settings = {}) {
  const site = settings.name_ar || 'تكنو فاكت';
  const url = BASE + 'p/';
  const title = `كل المقالات | ${site}`;
  const desc = `جميع مقالات ${site}: شروحات تقنية، حماية الحسابات، وأخبار التقنية بالعربي.`;
  const list = [...posts].sort((a, b) => String(b.date).localeCompare(a.date));
  const { NeoArt } = globalThis;
  const art = NeoArt.assign(list);
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: title, url, inLanguage: 'ar',
    hasPart: list.map((p) => ({ '@type': 'BlogPosting', headline: p.ar?.title || p.en?.title || p.slug, url: BASE + `p/${p.slug}/`, datePublished: p.date })) };
  return `<!DOCTYPE html>
<html data-pg="idx" lang="ar" dir="rtl"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${xesc(title)}</title>
<meta name="description" content="${xesc(desc)}">
<link rel="canonical" href="${xesc(url)}">
<meta name="robots" content="index, follow">
<meta property="og:type" content="website"><meta property="og:site_name" content="${xesc(site)}">
<meta property="og:title" content="${xesc(title)}"><meta property="og:description" content="${xesc(desc)}"><meta property="og:url" content="${xesc(url)}">
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${xesc(site)}" href="../rss.xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=JetBrains+Mono:wght@400&display=swap" rel="stylesheet">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<style>${CSS}
.idx-h{padding:34px 0 6px}.idx-h p{color:var(--mut);margin:0}
</style>
<script src="../assets/neo-art.js?v=1"></script><script src="../assets/neo.js?v=1"></script>
<link rel="stylesheet" href="../assets/neo.css?v=1">
</head><body>
<div class="nx" id="neo-top"></div><script>Neo.top()</script>
<header><div class="wrap nav">
  <a class="logo" href="../"><span class="mk">&lt;TF/&gt;</span>${xesc(site)}</a>
  <nav><a href="./">المقالات</a><a class="hide-s" href="../academy/">الأكاديمية</a><a class="cta" href="../order/">اطلب موقعك</a></nav>
</div></header>
<main class="wrap">
  <div class="idx-h"><div class="crumbs"><a href="../">الرئيسية</a> / المقالات</div><h1>كل المقالات</h1><p>${list.length} مقالة، من الأحدث إلى الأقدم.</p></div>
  <div class="n-cards">
${list.map((p) => `    <a class="n-cd" href="${xesc(p.slug)}/"><div class="n-cv"><img src="../assets/neo/${art[p.slug]}.webp" alt="" loading="lazy" width="548" height="248"><span>${NeoArt.names[NeoArt.cat(p)][0]}</span></div><div class="n-cb"><h3>${xesc(p.ar?.title || p.en?.title || p.slug)}</h3>${(p.ar?.excerpt || p.en?.excerpt) ? `<p>${xesc(p.ar?.excerpt || p.en?.excerpt)}</p>` : ''}<div class="n-mt"><span>${xesc(fmtDate(p.date))}</span></div></div></a>`).join('\n')}
  </div>
</main>
<footer><div class="wrap"><span>© ${new Date().getUTCFullYear()} ${xesc(site)}</span><span><a href="../">الرئيسية</a> · <a href="../order/">اطلب موقعك</a> · <a href="../about/">من نحن</a> · <a href="../contact/">اتصل بنا</a> · <a href="../privacy/">الخصوصية</a></span></div></footer>
</body></html>
`;
}
