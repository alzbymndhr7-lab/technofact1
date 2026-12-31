/* Techno Fact: colour mode + the header every page shares (logo, pages, search, latest, mode, all-pages drawer).
   In <head>:  <script src="ROOT/assets/neo-art.js"></script><script src="ROOT/assets/neo.js"></script>
   After <body>: <div class="nx" id="neo-top"></div><script>Neo.top()</script> */
(function () {
  var SRC = document.currentScript.src, ROOT = SRC.replace(/assets\/neo\.js.*$/, ''), H = document.documentElement, KEY = 'tf-neo-mode';
  var mode = 'dark'; try { if (localStorage.getItem(KEY) === 'light') mode = 'light'; } catch (e) {}
  function setMode(m) { mode = m; H.dataset.neo = m; H.dataset.theme = m; try { localStorage.setItem(KEY, m); } catch (e) {} document.dispatchEvent(new CustomEvent('neo-mode', { detail: m })); }
  H.dataset.neo = mode; H.dataset.theme = mode;
  var SPRITE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="n-lg" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#22c1ff"/><stop offset=".5" stop-color="#5b6bff"/><stop offset="1" stop-color="#b65cff"/></linearGradient><symbol id="ni-menu" viewBox="0 0 24 24"><path d="M3 6h18M3 12h18M3 18h18"/></symbol><symbol id="ni-bell" viewBox="0 0 24 24"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9M10 20.5h4"/></symbol><symbol id="ni-find" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m16.5 16.5 5 5"/></symbol><symbol id="ni-clock" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></symbol><symbol id="ni-cal" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 2.5V6M16 2.5V6"/></symbol><symbol id="ni-mail" viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14.5" rx="2.5"/><path d="m3.5 7 8.500 6.500L20.500 7"/></symbol><symbol id="ni-cap" viewBox="0 0 24 24"><path d="m12 4 10 5-10 5L2 9zM6 11.500V17c3 2.500 9 2.500 12 0v-5.500M22 9v6"/></symbol><symbol id="ni-code" viewBox="0 0 24 24"><path d="m8 6-6 6 6 6M16 6l6 6-6 6M14 4l-4 16"/></symbol><symbol id="ni-tool" viewBox="0 0 24 24"><path d="M14.700 6.300a4 4 0 0 0-5.400 5.400L3 18l3 3 6.300-6.300a4 4 0 0 0 5.400-5.400l-2.500 2.500-2.400-.6-.6-2.400z"/></symbol><symbol id="ni-fire" viewBox="0 0 24 24"><path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-2 1-4 2-5 .3 1.500 1 2.300 2 3 .5-4 .5-7 2-10z"/></symbol><symbol id="ni-lay" viewBox="0 0 24 24"><path d="m12 3 9.500 5-9.500 5-9.500-5zM2.500 12.500l9.500 5 9.500-5M2.500 16.500l9.500 5 9.500-5"/></symbol><symbol id="ni-send" viewBox="0 0 24 24"><path d="M21.500 2.500 2 10l7 3.500 3.500 7.500zM9 13.500l12.500-11"/></symbol><symbol id="ni-ppl" viewBox="0 0 24 24"><circle cx="9" cy="8" r="4"/><path d="M2 21c0-9 14-9 14 0M16 4.500a4 4 0 0 1 0 7M18.500 14.500c2.500 1 3.500 3.500 3.500 6.500"/></symbol><symbol id="ni-bolt" viewBox="0 0 24 24"><path d="M13 2 4 14h7l-1 8 9-12h-7z"/></symbol><symbol id="ni-lf" viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></symbol><symbol id="ni-rt" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></symbol><symbol id="ni-arr" viewBox="0 0 24 24"><path d="M21 12H4M10 5.500 3.500 12l6.500 6.500"/></symbol><symbol id="ni-x" viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19"/></symbol><symbol id="ni-star" viewBox="0 0 24 24"><path d="m12 2 3 6.500 7 .9-5.200 4.800L18.200 21 12 17.500 5.800 21l1.400-6.800L2 9.400l7-.9z"/></symbol><symbol id="ni-ig" viewBox="0 0 24 24"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.300 6.700h.01"/></symbol><symbol id="ni-fb" viewBox="0 0 24 24"><path d="M14 22v-8h3l.6-3.700H14V8c0-1.200.5-2 2.100-2h1.700V2.700C17.300 2.600 16.200 2.500 15.200 2.500 12.100 2.500 10 4.300 10 7.500v2.800H6.800V14H10v8z"/></symbol><symbol id="ni-tt" viewBox="0 0 24 24"><path d="M13 2h3.500c.3 2.500 2 4.200 4.500 4.500V10c-1.700 0-3.200-.5-4.500-1.400V15.500a6.500 6.500 0 1 1-6.500-6.500l1 .1v3.600a3 3 0 1 0 2 2.800z"/></symbol><symbol id="ni-wa" viewBox="0 0 24 24"><path d="M3 21l1.500-4.700A9 9 0 1 1 8 19.700zM8.500 8.500c0 4 3 7 7 7l1-2-2.500-1-1 1c-1.200-.5-2-1.300-2.500-2.500l1-1-1-2.500z"/></symbol></defs></svg>';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function ic(n, st) { return '<svg class="n-i" aria-hidden="true"' + (st ? ' style="' + st + '"' : '') + '><use href="#ni-' + n + '"/></svg>'; }
  function en() { return Neo.i18n && H.lang === 'en'; }
  function L(a, b) { return en() ? b : a; }
  function num(n, one, two, few, many) { return n === 1 ? one : n === 2 ? two : n < 11 ? n + ' ' + few : n + ' ' + many; }
  function ago(d) {
    var a = String(d).split('-'), n = Math.max(0, Math.round((new Date().setHours(0, 0, 0, 0) - new Date(a[0], a[1] - 1, a[2])) / 864e5));
    if (en()) return n === 0 ? 'Today' : n === 1 ? 'Yesterday' : n + ' days ago';
    return n === 0 ? 'اليوم' : n === 1 ? 'أمس' : 'منذ ' + num(n, '', 'يومين', 'أيام', 'يومًا');
  }
  function title(p) { var x = en() ? [p.en, p.ar] : [p.ar, p.en]; return (x[0] && x[0].title) || (x[1] && x[1].title) || p.slug; }
  function excerpt(p) { var x = en() ? [p.en, p.ar] : [p.ar, p.en]; return (x[0] && x[0].excerpt) || (x[1] && x[1].excerpt) || ''; }
  function url(p) { return ROOT + 'p/' + encodeURIComponent(p.slug) + '/'; }
  function catName(c) { return NeoArt.names[c][en() ? 1 : 0]; }
  function meta(p) {
    var m = p.readMin || 5;
    return '<div class="n-mt"><span>' + ic('clock') + (en() ? m + ' min read' : num(m, 'دقيقة', 'دقيقتان', 'دقائق', 'دقيقة') + ' قراءة') + '</span><span>' + ic('cal') + ago(p.date) + '</span></div>';
  }
  function card(p, map) { return '<a class="n-cd" href="' + url(p) + '"><div class="n-cv"><img src="' + ROOT + 'assets/neo/' + map[p.slug] + '.webp" alt="" loading="lazy"><span>' + catName(NeoArt.cat(p)) + '</span></div><div class="n-cb"><h3>' + esc(title(p)) + '</h3>' + meta(p) + '</div></a>'; }
  function list(l) { return l.map(function (p) { return '<a href="' + url(p) + '">' + esc(title(p)) + '<br><small>' + catName(NeoArt.cat(p)) + (en() ? ', ' : '، ') + ago(p.date) + '</small></a>'; }).join(''); }
  function live(ps) { var t = new Date().toISOString().slice(0, 10); return ps.filter(function (p) { return p.status !== 'draft' && (!p.date || p.date <= t); }).sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }); }
  var posts = null;
  function load() { return posts || (posts = fetch(ROOT + 'data/posts.json').then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(live).catch(function () { posts = null; return []; })); }
  function norm(s) { return String(s).toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[\s،؛؟.,;:!?"'«»“”()\[\]\/\\_-]+/g, ' '); }

  /* One search for articles, tools and pages. Tools come from tools/tools.js (the only list), loaded on first use. */
  var toolsP = null;
  function loadTools() {
    if (window.TF_TOOLS) return Promise.resolve(window.TF_TOOLS);
    return toolsP || (toolsP = new Promise(function (ok) {
      var s = document.createElement('script'); s.src = ROOT + 'tools/tools.js';
      s.onload = function () { ok(window.TF_TOOLS || null); };
      s.onerror = function () { toolsP = null; s.remove(); ok(null); };
      document.head.appendChild(s);
    }));
  }
  var PAGES = [ // path, Arabic, English, extra words
    ['tools/', 'كل الأدوات', 'All tools', 'ادوات مجانية tools'],
    ['p/', 'كل المقالات', 'All articles', 'مدونة شروحات blog'],
    ['academy/', 'الأكاديمية', 'Academy', 'امتحان شهادة اختبار exam certificate'],
    ['academy/verify.html', 'تحقق من شهادة', 'Verify a certificate', 'رقم الشهادة اكاديمية'],
    ['watch/', 'شاهد', 'Watch', 'فيديو فيديوهات يوتيوب شورتس اتحداك قناة تيك توك ريلز'],
    ['advertise/', 'أعلن معنا', 'Advertise', 'اعلان اعلانات رعاية اعلن اعلن معنا'],
    ['me/', 'عنّي: أحمد الزعبي', 'About me', 'احمد الزعبي مؤسس عني من انا'],
    ['templates/make/cv/', 'اعمل سيرتك الذاتية', 'CV builder', 'سيره ذاتيه cv صانع سيرة اعمل سيرتي'],
    ['templates/make/invoice/', 'اعمل فاتورة', 'Invoice maker', 'فاتوره صانع فواتير ضريبه'],
    ['templates/make/quote/', 'اعمل عرض سعر', 'Quote maker', 'عرض سعر عروض اسعار'],
    ['templates/', 'قوالب', 'Templates', 'قالب قوالب نموذج نماذج بوربوينت عرض شرائح وورد سيره ذاتيه cv اكسل جدول فاتوره ميزانيه رواتب حضور تخرج powerpoint word excel'],
    ['showcase/', 'المعرض', 'Showcase', 'برامج شركات محاسبة مالية فواتير موارد بشرية رواتب مكتب مدير مشاريع مواقع نماذج'],
    ['atahadaak/', 'اتحداك', 'Atahadaak quiz', 'تحدي اسئلة مسابقة'],
    ['order/', 'اطلب موقعك', 'Get a website', 'تصميم موقع مواقع ويب متجر'],
    ['order/pricing.html', 'الباقات والأسعار', 'Pricing', 'سعر تكلفة كم دينار باقة تصميم موقع'],
    ['contact/', 'اتصل بنا', 'Contact', 'تواصل رقم واتساب ايميل بريد'],
    ['about/', 'من نحن', 'About us', 'تكنو فاكت'],
    ['privacy/', 'سياسة الخصوصية', 'Privacy', '']
  ];
  // words people type -> the word our titles use
  var SAME = { 'باسورد': 'كلمه سر', 'الباسورد': 'كلمه سر', 'باسوورد': 'كلمه سر', password: 'كلمه سر', 'اكسل': 'excel', 'الاكسل': 'excel', 'وورد': 'word', 'الوورد': 'word', 'ايميل': 'بريد', 'الايميل': 'بريد', email: 'بريد', 'صوره': 'صور', 'الصوره': 'صور', 'باركود': 'qr', 'الباركود': 'qr', 'جيسون': 'json', 'انستا': 'انستغرام', 'الانستا': 'انستغرام', 'انستقرام': 'انستغرام', 'انستجرام': 'انستغرام', 'الفيس': 'فيسبوك', 'فيس': 'فيسبوك', 'استرجع': 'استرجاع', 'ارجع': 'استرجاع' };
  var SKIP = /^(كيف|في|من|على|عن|الى|ما|هو|هي|هل|طريقه|شو|ليش|the|to|how|a|in|of|for)$/;
  function words(q) {
    q = norm(q).replace(/بي دي (اف|ف)/g, 'pdf').trim();
    return q ? q.split(/\s+/).map(function (w) { return SAME.hasOwnProperty(w) ? SAME[w] : (w.length > 4 && w.indexOf('ال') === 0 ? w.slice(2) : w).replace(/^(.{4,})[يك]$/, '$1'); }).join(' ').split(' ') : [];
  }
  // 0 = no match; every word must appear (half of them when loose), and words in the title count more
  function score(w, ttl, rest, loose) {
    var t = norm(ttl), h = t + ' ' + norm(rest), n = 0, miss = 0, last = -1, row = 0;
    for (var i = 0; i < w.length; i++) { if (h.indexOf(w[i]) < 0) { if (!loose || ++miss * 2 > w.length) return 0; continue; } var at = t.indexOf(w[i]); n += at === 0 ? 4 : at > 0 ? 3 : 1; if (at > -1) { row = at > last ? row + 1 : -99; last = at; } }
    return n / w.length + (row > 1 ? 1 : 0); // same word order as typed: "PDF to Word" is not "Word to PDF"
  }
  function pick(l, max) { return l.filter(function (x) { return x.s; }).sort(function (a, b) { return b.s - a.s; }).slice(0, max); }
  function find(w, ps, T, loose) {
    var s = w.filter(function (x) { return !SKIP.test(x); }); if (s.length) w = s;
    var cat = {}; if (T) T.cats.forEach(function (c) { cat[c[0]] = c[1]; });
    var g = [
      { h: L('أدوات', 'Tools'), r: pick((T ? T.tools : []).map(function (t) { return { s: score(w, t[2], [t[3], t[0], cat[t[1]]].join(' '), loose), t: t[2], d: t[3], u: ROOT + 'tools/' + T.href(t) }; }), 4) },
      { h: L('مقالات', 'Articles'), r: pick(ps.map(function (p) { return { s: score(w, title(p), [excerpt(p), p.slug, (p.tags || []).join(' ')].join(' '), loose), t: title(p), d: catName(NeoArt.cat(p)) + (en() ? ', ' : '، ') + ago(p.date), u: url(p) }; }), 5) },
      { h: L('صفحات الموقع', 'Pages'), r: pick(PAGES.map(function (g) { return { s: score(w, L(g[1], g[2]), g[1] + ' ' + g[2] + ' ' + g[3], loose), t: L(g[1], g[2]), d: '', u: ROOT + g[0] }; }), 3) }
    ].filter(function (g) { return g.r.length; }).sort(function (a, b) { return b.r[0].s - a.r[0].s; });
    return g.length || loose || w.length < 2 ? g : find(w, ps, T, true);
  }
  var asked = 0; // a slow answer must not reopen results that were closed
  function shut() { asked++; var r = document.getElementById('n-res'); if (r) r.hidden = true; }
  function results(gs) {
    return gs.map(function (g) { return '<div class="n-gr" role="group" aria-label="' + g.h + '"><b>' + g.h + '</b>' + g.r.map(function (x) { return '<a href="' + esc(x.u) + '">' + esc(x.t) + (x.d ? '<br><small>' + esc(x.d) + '</small>' : '') + '</a>'; }).join('') + '</div>'; }).join('');
  }

  function top() {
    var box = document.getElementById('neo-top'), here = location.href.split('#')[0].replace(/index\.html$/, '');
    function a(path, ar, eng, cls) {
      var full = ROOT + path, on = path.charAt(0) === '#' ? here === ROOT && location.hash === path : full === ROOT ? here === ROOT && !/^#(blog|projects|office|about|tag)/.test(location.hash) : here.indexOf(full) === 0 && !(path === 'tools/' && /tools\/(temp-mail|cv-maker)\//.test(here));
      return '<a href="' + (path === '' && here === ROOT ? '#home' : full) + '" class="' + (cls || '') + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + L(ar, eng) + '</a>';
    }
    // header dropdowns: [path, Arabic, English, Arabic note, English note]
    function dd(id, ar, eng, cls, items) {
      var mine = items.filter(function (x) { return here.indexOf(ROOT + x[0]) === 0; }).sort(function (x, y) { return y[0].length - x[0].length; })[0], on = mine && here.indexOf('tools/temp-mail/') < 0;
      function it(x) { var cur = on && x === mine; return '<a href="' + ROOT + x[0] + '"' + (cur ? ' aria-current="page"' : '') + '><b>' + L(x[1], x[2]) + '</b><small>' + L(x[3], x[4]) + '</small></a>'; }
      return '<div class="n-dd ' + cls + '"><button type="button" class="n-ddb' + (on ? ' on' : '') + '" id="n-ddb-' + id + '" aria-expanded="false" aria-controls="n-ddm-' + id + '">' + L(ar, eng) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>' +
        '<div class="n-ddm" id="n-ddm-' + id + '" hidden>' + items.map(it).join('') + '</div></div>';
    }
    var SHOW = [['showcase/', 'معرض البرامج والمواقع', 'Apps & websites', 'برامج شركات ومواقع، جرّبها من متصفحك', 'Business apps and sites to try'], ['templates/', 'قوالب', 'Templates', 'بوربوينت ووورد وإكسل ونماذج ورقية للطباعة', 'PowerPoint, Word and Excel, free'], ['watch/', 'شاهد', 'Watch', 'فيديوهات وتحديات قناة اتحداك وتكنو فاكت', 'Atahadaak and Techno Fact videos']];
    var TOOLM = [['tools/', 'صفحة الأدوات', 'All tools', 'أدوات PDF والصور والأمان، كلها مجانية', 'PDF, image and security tools, free'], ['tools/cv-maker/', 'تصميم سيرة ذاتية', 'CV maker', '540 نموذجاً، نزّلها PDF أو صورة أو اطبعها', '540 designs, as PDF, image or print']];
    box.innerHTML = SPRITE + '<header class="n-w n-top"><a class="n-logo" href="' + (here === ROOT ? '#home' : ROOT) + '" aria-label="Techno Fact"><svg width="50" height="46" viewBox="0 0 50 46" aria-hidden="true"><path fill="url(#n-lg)" d="M9 2h40l-3.500 9H29l-8 26c-1.500 5-5 7-11 7l10.500-33H5.500C5.500 6 6.500 3.500 9 2zM31 18h13l-3 8H28.500z"/></svg><span><b>Techno<i>Fact</i></b><small>' + L('أخبار وشروحات تقنية بالعربي', 'Tech news & guides in Arabic') + '</small></span></a>' +
      '<nav class="n-nav" aria-label="' + L('الصفحات الرئيسية', 'Main pages') + '">' + a('', 'الرئيسية', 'Home') + a('tools/temp-mail/', 'بريد مؤقت', 'Temp mail') + a('academy/', 'الأكاديمية', 'Academy') + dd('show', 'المعرض', 'Showcase', '', SHOW) + a('p/', 'المقالات', 'Articles') + dd('tools', 'الأدوات', 'Tools', 'o', TOOLM) + a('order/', 'اطلب موقعك', 'Get a website', 'o') + '</nav>' +
      '<div class="n-sb"><label><input id="n-q" type="search" autocomplete="off" placeholder="' + L('ابحث عن أداة أو مقال...', 'Search tools and articles...') + '" aria-label="' + L('ابحث في الموقع', 'Search the site') + '">' + ic('find') + '</label><div class="n-pop" id="n-res" hidden></div></div>' +
      '<div class="n-bell" style="position:relative"><button class="n-ic" id="n-bell" aria-label="' + L('آخر المقالات', 'Latest articles') + '" aria-expanded="false">' + ic('bell') + '<em></em></button><div class="n-pop" id="n-bellP" hidden></div></div>' +
      (Neo.i18n ? '<button class="n-ic n-lang" id="n-lang" aria-label="Language">' + L('EN', 'ع') + '</button>' : '') +
      '<button class="n-sw" id="n-mode" aria-label="' + L('الوضع الليلي أو النهاري', 'Dark or light mode') + '"><span><svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg></span></button>' +
      '<button class="n-ic" id="n-burger" aria-label="' + L('كل الصفحات', 'All pages') + '">' + ic('menu', 'width:30px;height:30px') + '</button></header>' +
      '<dialog class="n-side" id="n-side"><div><b>' + L('كل الصفحات', 'All pages') + '</b><button class="n-ic" id="n-sideX" aria-label="' + L('إغلاق', 'Close') + '">' + ic('x') + '</button></div>' +
      a('', 'الرئيسية', 'Home') + a('tools/temp-mail/', 'بريد مؤقت', 'Temp mail') + a('tools/', 'الأدوات', 'Tools') + a('tools/cv-maker/', 'تصميم سيرة ذاتية', 'CV maker') + a('academy/', 'الأكاديمية', 'Academy') + a('showcase/', 'المعرض', 'Showcase') + a('templates/', 'قوالب', 'Templates') + a('atahadaak/', 'اتحداك', 'Atahadaak quiz') + a('watch/', 'شاهد', 'Watch') + a('p/', 'المقالات', 'Articles') + a('#projects', 'المشاريع', 'Projects') + a('#office', 'غرفة العمليات', 'Ops room') + a('me/', 'عنّي', 'About me') +
      '<a class="n-g" href="' + ROOT + 'order/">' + L('اطلب موقعك', 'Get a website') + '</a>' + a('order/pricing.html', 'الباقات والأسعار', 'Pricing') + a('academy/verify.html', 'تحقق من شهادة', 'Verify a certificate') + a('advertise/', 'أعلن معنا', 'Advertise') + a('contact/', 'اتصل بنا', 'Contact') + a('about/', 'من نحن', 'About us') + a('privacy/', 'سياسة الخصوصية', 'Privacy') +
      '<button class="n-side-lang" id="n-inst" hidden>' + L('ثبّت تكنو فاكت على جهازك', 'Install Techno Fact') + '</button>' + (Neo.i18n ? '<button class="n-side-lang" id="n-lang2">' + L('English', 'العربية') + '</button>' : '') + '</dialog>';
    var $ = function (i) { return document.getElementById(i); };
    var bell = function (on) { $('n-bellP').hidden = !on; $('n-bell').setAttribute('aria-expanded', on); };
    $('n-bell').onclick = function () { var o = $('n-bellP').hidden, e = $('n-bell').querySelector('em'); if (e) e.remove(); if (!o) return bell(false); load().then(function (ps) { $('n-bellP').innerHTML = list(ps.slice(0, 4)) || '<p>' + L('تعذّر تحميل المقالات.', 'Could not load articles.') + '</p>'; bell(true); }); };
    var seek = function () {
      var v = $('n-q').value.trim(), w = words(v), me = ++asked; if (!w.length) return shut();
      Promise.all([load(), loadTools()]).then(function (d) {
        if (me !== asked) return;
        $('n-res').innerHTML = results(find(w, d[0], d[1])) || '<p>' + L('لا توجد نتائج. جرّب كلمة أقصر، أو تصفّح:', 'No results. Try a shorter word, or browse:') + '</p><a href="' + ROOT + 'tools/">' + L('كل الأدوات', 'All tools') + '</a><a href="' + ROOT + 'p/">' + L('كل المقالات', 'All articles') + '</a>';
        $('n-res').scrollTop = 0; $('n-res').hidden = false;
      });
    };
    // arrows move through the results, Enter in the box opens the first one
    box.querySelector('.n-sb').onkeydown = function (e) {
      if ($('n-res').hidden || e.isComposing) return;
      var l = [].slice.call($('n-res').querySelectorAll('a')), i = l.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') { e.preventDefault(); l[Math.min(i + 1, l.length - 1)].focus(); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (i > 0) l[i - 1].focus(); else $('n-q').focus(); }
      else if (e.key === 'Enter' && i < 0 && $('n-res').querySelector('.n-gr')) { e.preventDefault(); l[0].click(); }
    };
    $('n-q').oninput = seek; $('n-q').onfocus = seek;
    [].forEach.call(box.querySelectorAll('.n-dd'), function (w) {
      var b = w.firstElementChild, m = w.lastElementChild, t = 0;
      var at = 0, set = function (o) { if (o && m.hidden) at = Date.now(); m.hidden = !o; b.setAttribute('aria-expanded', o); };
      b.onclick = function () { if (!m.hidden && Date.now() - at < 600) return; set(m.hidden); };
      if (matchMedia('(hover:hover)').matches) { w.onmouseenter = function () { clearTimeout(t); set(true); }; w.onmouseleave = function () { t = setTimeout(function () { set(false); }, 180); }; }
      w.onkeydown = function (e) { if (e.key === 'Escape' && !m.hidden) { set(false); b.focus(); } };
      document.addEventListener('click', function (e) { if (!w.contains(e.target)) set(false); });
      w.addEventListener('focusout', function (e) { if (!w.contains(e.relatedTarget)) set(false); });
    });
    (function () { // app install + offline
      try { if (!document.querySelector('link[rel=manifest]')) { var ml = document.createElement('link'); ml.rel = 'manifest'; ml.href = ROOT + 'manifest.webmanifest'; document.head.appendChild(ml); } } catch (e) {}
      if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(ROOT + 'sw.js', { scope: ROOT }).catch(function () {});
      var ib = $('n-inst'), ev = null, ios = /iphone|ipad|ipod/i.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
      if (!ib || standalone) return;
      addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; ib.hidden = false; });
      if (ios) ib.hidden = false;
      ib.onclick = function () {
        if (ev) { ev.prompt(); ev.userChoice.then(function () { ev = null; ib.hidden = true; }); return; }
        if (ios) alert(L('على الآيفون: اضغط زر المشاركة أسفل سفاري، ثم «إضافة إلى الشاشة الرئيسية».', 'On iPhone: tap Share in Safari, then "Add to Home Screen".'));
      };
      addEventListener('appinstalled', function () { ib.hidden = true; });
    })();
    $('n-mode').onclick = function () { setMode(mode === 'light' ? 'dark' : 'light'); };
    $('n-burger').onclick = function () { $('n-side').showModal(); };
    $('n-sideX').onclick = function () { $('n-side').close(); };
    $('n-side').onclick = function (e) { if (e.target === this || e.target.closest('a')) this.close(); };
    if (Neo.i18n) $('n-lang').onclick = $('n-lang2').onclick = function () { $('n-side').close(); Neo.i18n(); };
    if (window.TFFavorites) window.TFFavorites.mount();
  }
  document.addEventListener('click', function (e) { var r = document.getElementById('n-res'), b = document.getElementById('n-bellP'); if (r && !e.target.closest('.n-sb')) shut(); if (b && !b.hidden && !e.target.closest('.n-bell')) { b.hidden = true; document.getElementById('n-bell').setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var r = document.getElementById('n-res'), b = document.getElementById('n-bellP'); shut(); if (b) b.hidden = true; } });
  window.Neo = { top: top, ROOT: ROOT, mode: function () { return mode; }, setMode: setMode, ic: ic, card: card, meta: meta, title: title, excerpt: excerpt, url: url, catName: catName, esc: esc, i18n: null };
  var favs = document.createElement('script'); favs.src = ROOT + 'assets/favs.js'; document.head.appendChild(favs);
})();
