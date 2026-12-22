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
  function norm(s) { return String(s).toLowerCase().replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي'); }

  function top() {
    var box = document.getElementById('neo-top'), here = location.href.split('#')[0].replace(/index\.html$/, '');
    function a(path, ar, eng, cls) {
      var full = ROOT + path, on = path.charAt(0) === '#' ? here === ROOT && location.hash === path : full === ROOT ? here === ROOT && !/^#(blog|projects|office|about|tag)/.test(location.hash) : here.indexOf(full) === 0 && !(path === 'tools/' && here.indexOf('tools/temp-mail/') > 0);
      return '<a href="' + (path === '' && here === ROOT ? '#home' : full) + '" class="' + (cls || '') + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '>' + L(ar, eng) + '</a>';
    }
    box.innerHTML = SPRITE + '<header class="n-w n-top"><a class="n-logo" href="' + (here === ROOT ? '#home' : ROOT) + '" aria-label="Techno Fact"><svg width="50" height="46" viewBox="0 0 50 46" aria-hidden="true"><path fill="url(#n-lg)" d="M9 2h40l-3.500 9H29l-8 26c-1.500 5-5 7-11 7l10.500-33H5.500C5.500 6 6.500 3.500 9 2zM31 18h13l-3 8H28.500z"/></svg><span><b>Techno<i>Fact</i></b><small>' + L('أخبار وشروحات تقنية بالعربي', 'Tech news & guides in Arabic') + '</small></span></a>' +
      '<nav class="n-nav" aria-label="' + L('الصفحات الرئيسية', 'Main pages') + '">' + a('', 'الرئيسية', 'Home') + a('tools/temp-mail/', 'بريد مؤقت', 'Temp mail') + a('academy/', 'الأكاديمية', 'Academy') + a('p/', 'المقالات', 'Articles') + a('tools/', 'الأدوات', 'Tools', 'o') + a('order/', 'اطلب موقعك', 'Get a website', 'o') + '</nav>' +
      '<div class="n-sb"><label><input id="n-q" type="search" autocomplete="off" placeholder="' + L('ابحث في المدونة...', 'Search the blog...') + '" aria-label="' + L('ابحث في المدونة', 'Search the blog') + '">' + ic('find') + '</label><div class="n-pop" id="n-res" hidden></div></div>' +
      '<div class="n-bell" style="position:relative"><button class="n-ic" id="n-bell" aria-label="' + L('آخر المقالات', 'Latest articles') + '" aria-expanded="false">' + ic('bell') + '<em></em></button><div class="n-pop" id="n-bellP" hidden></div></div>' +
      (Neo.i18n ? '<button class="n-ic n-lang" id="n-lang" aria-label="Language">' + L('EN', 'ع') + '</button>' : '') +
      '<button class="n-sw" id="n-mode" aria-label="' + L('الوضع الليلي أو النهاري', 'Dark or light mode') + '"><span><svg viewBox="0 0 24 24"><path d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z"/></svg></span></button>' +
      '<button class="n-ic" id="n-burger" aria-label="' + L('كل الصفحات', 'All pages') + '">' + ic('menu', 'width:30px;height:30px') + '</button></header>' +
      '<dialog class="n-side" id="n-side"><div><b>' + L('كل الصفحات', 'All pages') + '</b><button class="n-ic" id="n-sideX" aria-label="' + L('إغلاق', 'Close') + '">' + ic('x') + '</button></div>' +
      a('', 'الرئيسية', 'Home') + a('tools/temp-mail/', 'بريد مؤقت', 'Temp mail') + a('tools/', 'الأدوات', 'Tools') + a('academy/', 'الأكاديمية', 'Academy') + a('atahadaak/', 'اتحداك', 'Atahadaak quiz') + a('p/', 'المقالات', 'Articles') + a('#projects', 'المشاريع', 'Projects') + a('#office', 'غرفة العمليات', 'Ops room') + a('#about', 'عنّي', 'About') +
      '<a class="n-g" href="' + ROOT + 'order/">' + L('اطلب موقعك', 'Get a website') + '</a>' + a('order/pricing.html', 'الباقات والأسعار', 'Pricing') + a('academy/verify.html', 'تحقق من شهادة', 'Verify a certificate') + a('contact/', 'اتصل بنا', 'Contact') + a('about/', 'من نحن', 'About us') + a('privacy/', 'سياسة الخصوصية', 'Privacy') +
      (Neo.i18n ? '<button class="n-side-lang" id="n-lang2">' + L('English', 'العربية') + '</button>' : '') + '</dialog>';
    var $ = function (i) { return document.getElementById(i); };
    var bell = function (on) { $('n-bellP').hidden = !on; $('n-bell').setAttribute('aria-expanded', on); };
    $('n-bell').onclick = function () { var o = $('n-bellP').hidden, e = $('n-bell').querySelector('em'); if (e) e.remove(); if (!o) return bell(false); load().then(function (ps) { $('n-bellP').innerHTML = list(ps.slice(0, 4)) || '<p>' + L('تعذّر تحميل المقالات.', 'Could not load articles.') + '</p>'; bell(true); }); };
    var seek = function () { var v = norm($('n-q').value.trim()); if (!v) { $('n-res').hidden = true; return; } load().then(function (ps) { if (norm($('n-q').value.trim()) !== v) return; var w = v.split(/\s+/), r = ps.filter(function (p) { var h = norm([title(p), excerpt(p), p.slug, (p.tags || []).join(' ')].join(' ')); return w.every(function (k) { return h.indexOf(k) > -1; }); }).slice(0, 6); $('n-res').innerHTML = r.length ? list(r) : '<p>' + L('لا توجد نتائج. جرّب كلمة أقصر.', 'No results. Try a shorter word.') + '</p>'; $('n-res').hidden = false; }); };
    $('n-q').oninput = seek; $('n-q').onfocus = seek;
    $('n-mode').onclick = function () { setMode(mode === 'light' ? 'dark' : 'light'); };
    $('n-burger').onclick = function () { $('n-side').showModal(); };
    $('n-sideX').onclick = function () { $('n-side').close(); };
    $('n-side').onclick = function (e) { if (e.target === this || e.target.closest('a')) this.close(); };
    if (Neo.i18n) $('n-lang').onclick = $('n-lang2').onclick = function () { $('n-side').close(); Neo.i18n(); };
  }
  document.addEventListener('click', function (e) { var r = document.getElementById('n-res'), b = document.getElementById('n-bellP'); if (r && !e.target.closest('.n-sb')) r.hidden = true; if (b && !b.hidden && !e.target.closest('.n-bell')) { b.hidden = true; document.getElementById('n-bell').setAttribute('aria-expanded', false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var r = document.getElementById('n-res'), b = document.getElementById('n-bellP'); if (r) r.hidden = true; if (b) b.hidden = true; } });
  window.Neo = { top: top, ROOT: ROOT, mode: function () { return mode; }, setMode: setMode, ic: ic, card: card, meta: meta, title: title, excerpt: excerpt, url: url, catName: catName, esc: esc, i18n: null };
})();
