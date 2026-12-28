/* Techno Fact CV maker: the design library. 56 hand-built layouts x curated skins = 540 templates.
   Every template is HTML built from the user's data, so gallery, editor, print, image and PDF all show the same thing. */
(function () {
  'use strict';
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ── fonts: [latin, arabic] for headings and body ── */
  var FONTS = {
    a1: { n: 'رسمي حديث', h: ['arimo', 'plexar'], b: ['arimo', 'plexar'] },
    a2: { n: 'رسمي كلاسيكي', h: ['tinos', 'amiri'], b: ['tinos', 'amiri'] },
    a3: { n: 'رسمي ناعم', h: ['carlito', 'cairo'], b: ['carlito', 'cairo'] },
    a4: { n: 'أكاديمي', h: ['garamond', 'amiri'], b: ['garamond', 'amiri'] },
    modern: { n: 'عصري', h: ['montserrat', 'tajawal'], b: ['montserrat', 'tajawal'] },
    lux: { n: 'فاخر', h: ['playfair', 'messiri'], b: ['lato', 'cairo'] },
    classic: { n: 'تراثي', h: ['cormorant', 'amiri'], b: ['garamond', 'amiri'] },
    edit: { n: 'مجلة', h: ['dmserif', 'kufi'], b: ['lato', 'plexar'] },
    geo: { n: 'هندسي', h: ['jost', 'almarai'], b: ['jost', 'almarai'] },
    tech: { n: 'تقني', h: ['space', 'alexandria'], b: ['space', 'plexar'] },
    news: { n: 'صحفي', h: ['tinos', 'markazi'], b: ['tinos', 'amiri'] },
    bold: { n: 'عريض', h: ['montserrat', 'changa'], b: ['lato', 'tajawal'] }
  };
  var stack = function (a) { return "'tf-" + a[0] + "','tf-" + a[1] + "'"; };

  /* ── palettes: bg paper, ink, mut, acc (on paper), pan (panel), pin (ink on panel), pac (accent on panel), line ── */
  var P = {
    emerald: ['زمرّد وذهب', '#fbf9f3', '#1b2a25', '#5b6a63', '#8a6420', '#0f3d31', '#f6f1e1', '#d9b566', '#dcd6c4'],
    navy: ['كحلي ونحاس', '#ffffff', '#16233a', '#586479', '#a3562a', '#14264a', '#f3f1ec', '#e2a37c', '#d9dde5'],
    wine: ['عنّابي وعاج', '#fcf8f2', '#33191f', '#76595f', '#7d1f35', '#5a1427', '#fbeee2', '#e6b98f', '#e6d9cd'],
    onyx: ['أسود وذهب', '#121212', '#f2ead8', '#b3a98f', '#d8b25a', '#1c1b18', '#f2ead8', '#d8b25a', '#3b3626'],
    graph: ['جرافيت', '#ffffff', '#22262b', '#636a73', '#2f3a46', '#262c33', '#f1f3f5', '#aebccb', '#dcdfe3'],
    teal: ['فيروز ليلي', '#f8fbfa', '#0e2c33', '#54696e', '#0b6b70', '#0b3b45', '#e8f5f3', '#6fd3c7', '#cfe0df'],
    olive: ['زيتوني', '#faf9f1', '#2b2f1b', '#686b52', '#5e6a1f', '#3b4320', '#f5f4e2', '#cfd48a', '#dcdcc4'],
    plum: ['باذنجاني', '#fdfafc', '#2d1a30', '#6f5a72', '#7a2f74', '#3b1c40', '#f8ecf6', '#dfa6d8', '#e6d8e6'],
    sand: ['رملي', '#f6efe4', '#3a2d1f', '#76664f', '#8a4f20', '#e6d6bd', '#3a2d1f', '#7c4417', '#d8c8ae'],
    cobalt: ['كوبالت', '#ffffff', '#101a3c', '#5a6285', '#1d43c8', '#1a3bb0', '#ffffff', '#ffd166', '#d5dbf0'],
    brick: ['قرميدي', '#fffaf6', '#36201a', '#7a5f56', '#b03a1c', '#a4371b', '#fff3ea', '#ffd2b0', '#ecd9cd'],
    mono: ['أبيض وأسود', '#ffffff', '#0c0c0c', '#5c5c5c', '#0c0c0c', '#0c0c0c', '#ffffff', '#ffffff', '#d2d2d2'],
    rose: ['وردي ترابي', '#fdf7f5', '#3d2529', '#7f6468', '#9c4353', '#eccfca', '#3d2529', '#8a3344', '#e8d3cf'],
    forest: ['غابة ليلية', '#0d211b', '#e8f0e6', '#a3b8aa', '#cfe08a', '#14332a', '#e8f0e6', '#cfe08a', '#2b4a3f'],
    night: ['ليل أزرق', '#0c1426', '#e9eefb', '#9dabc9', '#7fb2ff', '#142040', '#e9eefb', '#7fb2ff', '#2a3a60'],
    slate: ['حجر أزرق', '#f6f8fa', '#1f2d3a', '#5e6c79', '#2b6488', '#dbe5ec', '#1f2d3a', '#1f5577', '#d2dce4'],
    mint: ['نعناعي', '#ffffff', '#12332c', '#59716b', '#0d7a5f', '#d3ebe1', '#12332c', '#0a6650', '#d3e3dc'],
    mustard: ['خردلي وفحم', '#fffdf6', '#26241d', '#6b675a', '#8f6400', '#2b2a26', '#fbf6e6', '#f0b929', '#e6e0cb'],
    copper: ['نحاس داكن', '#1b1614', '#f5e9e0', '#b9a396', '#e39a6b', '#28201c', '#f5e9e0', '#e39a6b', '#4a3a32'],
    sky: ['سماوي', '#fbfdff', '#12293b', '#566c7d', '#0f6c9e', '#0f4c75', '#eef8ff', '#8fd3ff', '#d2e2ec'],
    black: ['أسود', '#ffffff', '#111111', '#4a4a4a', '#111111', '#f0f0f0', '#111111', '#111111', '#9a9a9a'],
    inkblue: ['أزرق رسمي', '#ffffff', '#16181d', '#4b5059', '#1f3c73', '#eaeef6', '#16181d', '#1f3c73', '#a9b4c9'],
    green: ['أخضر رسمي', '#ffffff', '#161a18', '#4b524e', '#1d5a41', '#e8f1ec', '#161a18', '#1d5a41', '#a6bbb0'],
    maroon: ['خمري رسمي', '#ffffff', '#1a1617', '#524b4d', '#7a1f30', '#f5eaec', '#1a1617', '#7a1f30', '#c4acb1'],
    steel: ['رمادي رسمي', '#ffffff', '#1a1d21', '#50565e', '#3d4a58', '#edf0f3', '#1a1d21', '#3d4a58', '#b0b8c1']
  };

  /* ── labels ── */
  var L = {
    ar: { contact: 'التواصل', summary: 'نبذة مهنية', exp: 'الخبرة العملية', edu: 'التعليم', skills: 'المهارات', langs: 'اللغات', certs: 'الشهادات والدورات', projects: 'المشاريع', awards: 'الجوائز', vol: 'العمل التطوعي', refs: 'المعرّفون', hobbies: 'الاهتمامات', phone: 'هاتف', email: 'بريد', city: 'العنوان', web: 'الموقع', linkedin: 'لينكدإن', sep: '، ' },
    en: { contact: 'Contact', summary: 'Summary', exp: 'Work Experience', edu: 'Education', skills: 'Skills', langs: 'Languages', certs: 'Certifications', projects: 'Projects', awards: 'Awards', vol: 'Volunteer Experience', refs: 'References', hobbies: 'Interests', phone: 'Phone', email: 'Email', city: 'Address', web: 'Website', linkedin: 'LinkedIn', sep: ', ' }
  };
  var ORDER = ['summary', 'exp', 'edu', 'skills', 'langs', 'certs', 'projects', 'awards', 'vol', 'refs', 'hobbies'];
  var SIDE = { skills: 1, langs: 1, hobbies: 1, certs: 1 };

  var IC = {
    phone: '<path d="M6 3h4l1.500 5-2.500 1.500a12 12 0 0 0 5.500 5.500L16 12.500l5 1.500v4a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3z"/>',
    email: '<path d="M3 6h18v12H3zM3 7l9 7 9-7"/>', city: '<path d="M12 21s7-6.500 7-12a7 7 0 0 0-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>',
    web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    linkedin: '<path d="M4 9v11M4 4.500v.1M10 20V9M10 13c0-5 9-5 9 0v7"/>', x: '<path d="M5 12h14"/>'
  };

  /* ── context: everything a layout can ask for ── */
  var uid = 0;
  function Ctx(D, t) {
    var lb = L[D.lang] || L.ar, c = this;
    c.D = D; c.t = t; c.lb = lb; c.uid = 'u' + (++uid);
    c.N = '<div class="nm">' + esc(D.name) + '</div>';
    c.T = D.title ? '<div class="ti">' + esc(D.title) + '</div>' : '';
    c.contacts = [];
    ['phone', 'email', 'city', 'linkedin', 'web'].forEach(function (k) { if (D[k]) c.contacts.push([k, lb[k], D[k]]); });
    (D.extra || []).forEach(function (e) { if (e.v) c.contacts.push(['x', e.k, e.v]); });
  }
  Ctx.prototype = {
    label: function (k) { var D = this.D; if (D.titles && D.titles[k]) return D.titles[k]; var cs = (D.custom || []).filter(function (x) { return x.id === k; })[0]; return cs ? cs.t : (this.t.lab && this.D.lang === 'en' && this.t.lab[k]) || this.lb[k]; },
    val: function (c) { return /^(phone|email|web|linkedin)$/.test(c[0]) || /^[+\d(]/.test(c[2]) ? '<bdi dir="ltr">' + esc(c[2]) + '</bdi>' : '<bdi>' + esc(c[2]) + '</bdi>'; },
    row: function (max) { var s = this; return '<div class="crow">' + s.contacts.slice(0, max || 99).map(function (c) { return '<span>' + (c[0] === 'x' && c[1] ? esc(c[1]) + ': ' : '') + s.val(c) + '</span>'; }).join('<i class="sp"> | </i>') + '</div>'; },
    icons: function (max, cls) { var s = this; return '<div class="cic ' + (cls || '') + '">' + s.contacts.slice(0, max || 99).map(function (c) { return '<div><svg viewBox="0 0 24 24">' + IC[c[0]] + '</svg><span>' + (c[0] === 'x' && c[1] ? '<em>' + esc(c[1]) + '</em> ' : '') + s.val(c) + '</span></div>'; }).join('') + '</div>'; },
    ph: function (cls) {
      var D = this.D, z = D.ps || { x: 50, y: 50, z: 1 };
      if (D.photo) return '<div class="ph ' + (cls || '') + '"><img alt="" src="' + D.photo + '" style="object-position:' + z.x + '% ' + z.y + '%;transform:scale(' + z.z + ');transform-origin:' + z.x + '% ' + z.y + '%"/></div>';
      return '<div class="ph mono ' + (cls || '') + '" data-notext="1"><b>' + esc(this.ini()) + '</b></div>';
    },
    ini: function () { var w = String(this.D.name || '').replace(/^(ال|د\.|م\.|أ\.)\s*/, '').trim().split(/\s+/).filter(Boolean); return !w.length ? 'CV' : this.D.lang === 'en' ? (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase() : w[0][0]; },
    slot: function (n, cls) { return '<div class="slot ' + (cls || '') + '" data-slot="' + n + '"></div>'; },
    keys: function () {
      var D = this.D, cu = (D.custom || []).map(function (c) { return c.id; }), o = (D.order || []).filter(function (k) { return ORDER.indexOf(k) > -1 || cu.indexOf(k) > -1; });
      ORDER.concat(cu).forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); });
      if (this.t.first && !D.reordered) { var f = this.t.first; o = f.concat(o.filter(function (k) { return f.indexOf(k) < 0; })); }
      return o.filter(function (k) { return !(D.hide || {})[k]; });
    },
    num: 0,
    st: function (k) { this.num++; return { k: 1, h: '<div class="st"><span class="no" data-notext="1">' + (this.num < 10 ? '0' : '') + this.num + '</span><b>' + esc(this.label(k)) + '</b></div>' }; },
    lines: function (txt) { return String(txt || '').split('\n').map(function (s) { return s.replace(/^\s*[•\-–*]\s*/, '').trim(); }).filter(Boolean); },
    /* section -> small blocks the paginator can split between pages */
    sec: function (k) {
      var D = this.D, s = this, out = [], v = D[k], cu = (D.custom || []).filter(function (x) { return x.id === k; })[0], t = s.t;
      if (cu) { var ls = s.lines(cu.text); if (!ls.length) return []; out.push(s.st(k)); ls.forEach(function (x) { out.push({ h: s.li(x) }); }); return out; }
      if (k === 'summary') { if (!v) return []; return [s.st(k), { h: '<div class="tx">' + esc(v).replace(/\n/g, '<br/>') + '</div>' }]; }
      if (!v || !v.length) return [];
      if (k === 'skills' || k === 'langs' || k === 'hobbies') {
        v = v.filter(function (x) { return x.a; }); if (!v.length) return [];
        out.push(s.st(k));
        var lv = function (x) { return k === 'langs' && x.b ? x.b : ''; };
        if (t.k === 'txt') { out.push({ h: '<div class="tx">' + v.map(function (x) { return esc(x.a) + (lv(x) ? ' (' + esc(lv(x)) + ')' : ''); }).join(s.lb.sep) + '</div>' }); return out; }
        if (k === 'langs') { v.forEach(function (x) { out.push({ h: '<div class="lg"><b>' + esc(x.a) + '</b> <span>' + esc(x.b) + '</span></div>' }); }); return out; }
        if (t.k === 'tag' || k === 'hobbies' || !v.some(function (x) { return +x.l; })) { for (var i = 0; i < v.length; i += 60) out.push({ h: '<div class="tags">' + v.slice(i, i + 60).map(function (x) { return '<span>' + esc(x.a) + '</span>'; }).join(' ') + '</div>' }); return out; }
        v.forEach(function (x) { var l = +x.l || 3, m = ''; if (t.k === 'dot') for (var j = 1; j <= 5; j++) m += '<i class="' + (j <= l ? 'on' : '') + '"></i>'; else m = '<u style="width:' + l * 20 + '%"></u>'; out.push({ h: '<div class="sk ' + t.k + '"><span>' + esc(x.a) + '</span><div>' + m + '</div></div>' }); });
        return out;
      }
      v = v.filter(function (x) { return x.a || x.b || x.text; }); if (!v.length) return [];
      out.push(s.st(k));
      v.forEach(function (x) {
        var d = [x.from, x.to].filter(Boolean).join(' – '), org = [x.b, x.c].filter(Boolean).join(s.lb.sep), ls = s.lines(x.text);
        var A = x.a ? '<b class="r">' + esc(x.a) + '</b>' : '', B = org ? '<span class="o">' + esc(org) + '</span>' : '', C = d ? '<span class="d"><bdi>' + esc(d) + '</bdi></span>' : '';
        out.push({ k: ls.length ? 1 : 0, h: '<div class="ih">' + (t.i === 'B' && B ? B + ' ' + C + ' ' + A : t.i === 'D' ? C + ' ' + A + ' ' + B : A + ' ' + (t.i === 'E' || t.i === 'C' ? B + ' ' + C : C + ' ' + B)) + '</div>' });
        ls.forEach(function (l) { out.push({ h: ls.length === 1 && !(k === 'exp') ? '<div class="li no"><span>' + esc(l) + '</span></div>' : s.li(l) }); });
        out[out.length - 1].e = 1;
      });
      return out;
    },
    li: function (x) { return '<div class="li"><i class="bu">•</i> <span>' + esc(x) + '</span></div>'; },
    contactBlock: function () { return this.contacts.length ? [this.st('contact'), { h: this.icons() }] : []; },
    star: function () { var id = this.uid + 'p'; return '<svg class="star" aria-hidden="true"><defs><pattern id="' + id + '" width="56" height="56" patternUnits="userSpaceOnUse"><g fill="none" stroke="currentColor" stroke-width="1.100"><path d="M28 6l6.400 6.600h9v9L50 28l-6.600 6.400v9h-9L28 50l-6.400-6.600h-9v-9L6 28l6.600-6.400v-9h9z"/><path d="M28 0v6M28 50v6M0 28h6M50 28h6M0 0l12.600 12.600M56 0L43.400 12.600M0 56l12.600-12.600M56 56L43.400 43.400"/><path d="M28 17l3.200 7.800L39 28l-7.800 3.200L28 39l-3.200-7.800L17 28l7.800-3.200z"/></g></pattern></defs><rect width="100%" height="100%" fill="url(#' + id + ')"/></svg>'; }
  };

  /* ═══ 1. ATS / international: single text column, standard headings, no graphics ═══ */
  var R = {
    us: ['أمريكا', 'Letter', 'صفحة واحدة غالباً، بلا صورة ولا عمر ولا جنسية'], ca: ['كندا', 'Letter', 'صفحة إلى صفحتين، بلا صورة'],
    uk: ['بريطانيا', 'A4', 'حتى صفحتين، بلا صورة ولا بيانات شخصية'], eu: ['أوروبا', 'A4', 'صفحة إلى صفحتين، مختصرة ومباشرة'],
    de: ['ألمانيا', 'A4', 'تسلسل زمني كامل بلا فجوات، والصورة معتادة'], gulf: ['الخليج', 'A4', 'صورة رسمية، والجنسية ورخصة القيادة ضمن الأسطر الإضافية'],
    au: ['أستراليا', 'A4', 'صفحتان إلى ثلاث، بلا صورة'], intl: ['دولي', 'A4', 'صيغة محايدة تصلح لأغلب الدول']
  };
  var uk = { summary: 'Personal Profile', exp: 'Employment History', edu: 'Education and Qualifications', hobbies: 'Interests' };
  // id, name, region, header, section style, item style, extras
  var ATS = [
    ['newyork', 'نيويورك', 'us', 'C', 'U', 'B'], ['boston', 'بوسطن', 'us', 'C', 'T', 'A', { first: ['edu', 'exp'] }], ['chicago', 'شيكاغو', 'us', 'L', 'U', 'A'],
    ['seattle', 'سياتل', 'us', 'L', 'P', 'C', { first: ['summary', 'skills'] }], ['austin', 'أوستن', 'us', 'N', 'P', 'E', { first: ['skills', 'exp', 'projects'] }], ['washington', 'واشنطن', 'us', 'D', 'C', 'B'],
    ['toronto', 'تورنتو', 'ca', 'S', 'U', 'A'], ['vancouver', 'فانكوفر', 'ca', 'L', 'F', 'E'],
    ['london', 'لندن', 'uk', 'L', 'T', 'A', { lab: uk }], ['manchester', 'مانشستر', 'uk', 'S', 'P', 'C', { lab: uk }], ['oxford', 'أكسفورد', 'uk', 'C', 'C', 'D', { lab: uk, first: ['summary', 'edu'] }],
    ['brussels', 'بروكسل', 'eu', 'N', 'U', 'D'], ['amsterdam', 'أمستردام', 'eu', 'L', 'K', 'A'],
    ['berlin', 'برلين', 'de', 'P', 'U', 'D', { photo: 1 }], ['munich', 'ميونخ', 'de', 'Q', 'P', 'D', { photo: 1 }],
    ['dubai', 'دبي', 'gulf', 'P', 'F', 'A', { photo: 1 }], ['riyadh', 'الرياض', 'gulf', 'Q', 'K', 'A', { photo: 1 }], ['doha', 'الدوحة', 'gulf', 'N', 'F', 'B'],
    ['sydney', 'سيدني', 'au', 'S', 'T', 'E'], ['geneva', 'جنيف', 'intl', 'D', 'U', 'C']
  ];
  var ATSK = [['a1', 'black'], ['a2', 'black'], ['a3', 'inkblue'], ['a4', 'maroon'], ['a1', 'inkblue'], ['a3', 'green'], ['a2', 'steel'], ['a1', 'maroon'], ['a4', 'green']];
  function atsFrame(c, first) {
    var h = c.t.hd, H = '';
    if (first) {
      if (h === 'S') H = '<div class="hd hS"><div>' + c.N + c.T + '</div><div class="cst">' + c.contacts.map(function (x) { return '<div>' + (x[0] === 'x' && x[1] ? esc(x[1]) + ': ' : '') + c.val(x) + '</div>'; }).join('') + '</div></div>';
      else if (h === 'P' || h === 'Q') H = '<div class="hd h' + h + '"><div class="tb">' + c.N + c.T + c.row() + '</div>' + (c.D.photo ? c.ph('sq') : '') + '</div>';
      else H = '<div class="hd h' + h + '">' + c.N + c.T + c.row() + '</div>';
    } else H = '<div class="run">' + esc(c.D.name) + '</div>';
    return H + c.slot('main');
  }

  /* ═══ 2. showcase ═══ layout functions return one page; "first" is false on continuation pages */
  var S = {
    diwan: ['ديوان', { p: 1, k: 'bar', tt: 'line' }, function (c, f) { return '<div class="side">' + (f ? c.ph('circ') : '') + c.slot('side') + '</div><div class="mn">' + (f ? '<div class="hd">' + c.N + c.T + '</div>' : '') + c.slot('main') + '</div>'; }],
    qasr: ['قصر', { p: 1, k: 'tag', tt: 'center' }, function (c, f) { return '<div class="fr1"></div><div class="fr2"></div>' + (f ? '<div class="hd">' + c.ph('oct') + c.N + '<div class="orn"><i></i></div>' + c.T + c.row(4) + '</div>' : '') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    mihrab: ['محراب', { p: 1, k: 'dot', tt: 'under' }, function (c, f) { return (f ? '<div class="top">' + c.star() + '<div class="tw"><div>' + c.N + c.T + c.icons(5) + '</div>' + c.ph('arch') + '</div></div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    wajiha: ['واجهة', { p: 1, k: 'bar', tt: 'under' }, function (c, f) { return (f ? '<div class="band"></div>' + c.ph('big') + '<div class="hd">' + c.N + c.T + '</div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('side') + c.slot('main') + '</div>'; }, 'contact'],
    majalla: ['مجلة', { p: 1, k: 'tag', tt: 'plain' }, function (c, f) { return (f ? '<div class="mast"><span>' + esc(c.D.lang === 'en' ? 'Curriculum Vitae' : 'سيرة ذاتية') + '</span><span>' + esc(c.D.city || '') + '</span></div>' + c.N + '<div class="lead">' + c.ph('tall') + '<div class="lt">' + c.T + '<div class="tx">' + esc(c.D.summary || '') + '</div>' + c.icons(5) + '</div></div>' : '<div class="mast"><span>' + esc(c.D.name) + '</span></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }, 'nosum'],
    bitaqa: ['بطاقة', { p: 1, k: 'dot', tt: 'box' }, function (c, f) { return (f ? '<div class="top">' + c.ph('half') + '<div class="tb">' + c.N + c.T + '<div class="bar"></div>' + c.icons(5) + '</div></div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    shareet: ['شريط', { p: 1, k: 'bar', tt: 'line' }, function (c, f) { return '<div class="rail"><span data-notext="1">' + esc(c.D.title || c.D.name) + '</span></div><div class="mn">' + (f ? '<div class="hd"><div>' + c.N + c.T + '</div>' + c.ph('sq') + '</div>' + c.icons(6, 'g3') : '') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div></div>'; }],
    zaman: ['خط الزمن', { p: 1, k: 'tag', tt: 'pill', i: 'D' }, function (c, f) { return (f ? '<div class="hd">' + c.ph('circ') + '<div>' + c.N + c.T + c.row() + '</div></div>' : '') + c.slot('main', 'tl'); }, 'one'],
    bento: ['مربعات', { p: 1, k: 'tag', tt: 'plain' }, function (c, f) { return (f ? '<div class="g"><div class="bx a">' + c.N + c.T + '</div><div class="bx b">' + c.ph('fill') + '</div><div class="bx c">' + c.icons(5) + '</div></div>' : '') + '<div class="cols"><div class="bx w">' + c.slot('main') + '</div><div class="bx s">' + c.slot('side') + '</div></div>'; }],
    ufuq: ['أفق', { p: 1, k: 'bar', tt: 'under' }, function (c, f) { return (f ? '<div class="sl2"></div><div class="sl"></div><div class="hd"><div>' + c.N + c.T + '</div>' + c.ph('circ') + '</div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }, 'contact'],
    khatm: ['ختم', { k: 'tag', tt: 'line' }, function (c, f) { return '<div class="wm" data-notext="1">' + esc(c.ini()) + '</div>' + (f ? '<div class="hd"><div class="seal" data-notext="1">' + esc(c.ini()) + '</div><div>' + c.N + c.T + '</div></div>' + c.icons(6, 'g3') : '') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    nafitha: ['نافذة', { p: 1, k: 'dot', tt: 'center' }, function (c, f) { return '<div class="in">' + (f ? '<div class="hd">' + c.ph('circ') + c.N + c.T + '</div>' : '') + '<div class="cols">' + c.slot('side') + c.slot('main') + '</div></div>'; }, 'contact'],
    hilal: ['هلال', { p: 1, k: 'bar', tt: 'plain' }, function (c, f) { return (f ? '<div class="moon2"></div><div class="moon">' + c.ph('fill') + '</div><div class="hd">' + c.N + c.T + '<div class="bar"></div>' + c.icons(5) + '</div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    cinema: ['سينما', { p: 1, k: 'tag', tt: 'under' }, function (c, f) { return (f ? '<div class="hero">' + c.ph('fill') + '<div class="shade"></div><div class="tb">' + c.N + c.T + '</div></div><div class="strip">' + c.row(4) + '</div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    rukham: ['رخام', { k: 'txt', tt: 'center', i: 'E' }, function (c, f) { return (f ? '<div class="hd">' + c.N + '<div class="orn"><i></i></div>' + c.T + c.row() + '</div>' : '<div class="run">' + esc(c.D.name) + '</div>') + c.slot('main'); }, 'one'],
    shatr: ['شطرين', { p: 1, k: 'bar', tt: 'under' }, function (c, f) { return '<div class="hf">' + (f ? c.ph('wide') + '<div class="hd">' + c.N + c.T + '</div>' : '') + c.slot('side') + '</div><div class="ot">' + c.slot('main') + '</div>'; }, 'contact'],
    raqami: ['رقمي', { k: 'bar', tt: 'num' }, function (c, f) { return '<div class="gridbg"></div>' + (f ? '<div class="hd"><div class="tagl" data-notext="1">&lt;cv&gt;</div>' + c.N + c.T + c.icons(6, 'g3') + '</div>' : '') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    wisam: ['وسام', { p: 1, k: 'dot', tt: 'line' }, function (c, f) { return (f ? '<div class="top"><div class="l">' + c.icons(3) + '</div><div class="r">' + c.icons(6).replace(/<div class="cic "><div>/, '<div class="cic "><div>') + '</div></div><div class="ring">' + c.ph('circ') + '</div><div class="hd">' + c.N + c.T + '</div>' : '<div class="tpb"></div>') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div>'; }],
    zakhrafa: ['زخرفة', { p: 1, k: 'dot', tt: 'pill' }, function (c, f) { return '<div class="ptn">' + c.star() + '</div><div class="mn">' + (f ? '<div class="hd">' + c.ph('dia') + '<div>' + c.N + c.T + '</div></div>' + c.icons(6, 'g3') : '') + '<div class="cols">' + c.slot('main') + c.slot('side') + '</div></div>'; }],
    lawha: ['لوحة', { p: 1, k: 'tag', tt: 'tab' }, function (c, f) { return '<div class="mn">' + (f ? '<div class="hd">' + c.N + c.T + '</div>' : '') + c.slot('main') + '</div><div class="side">' + (f ? c.ph('fill') : '') + c.slot('side') + '</div>'; }, 'contact']
  };
  /* ═══ 3. social ═══ */
  function top3(c, n) { return (c.D.skills || []).filter(function (x) { return x.a; }).slice(0, n).map(function (x) { return '<span>' + esc(x.a) + '</span>'; }).join(' '); }
  function jobs(c, n) { return (c.D.exp || []).filter(function (x) { return x.a; }).slice(0, n).map(function (x) { return '<div class="jb"><b>' + esc(x.a) + '</b> <span>' + esc(x.b) + '</span> <em><bdi>' + esc([x.from, x.to].filter(Boolean).join(' – ')) + '</bdi></em></div>'; }).join(''); }
  function sum(c, n) { return c.D.summary ? '<div class="sm" style="-webkit-line-clamp:' + n + '">' + esc(c.D.summary) + '</div>' : ''; }
  var Q = {
    q1: ['نصفين', 'sq', 1, function (c) { return c.ph('fill') + '<div class="tb" data-box="1">' + c.N + c.T + '<div class="bar"></div>' + sum(c, 4) + c.icons(3) + '</div>'; }],
    q2: ['ميدالية', 'sq', 1, function (c) { return '<div class="fr1"></div>' + c.star() + '<div class="tb" data-box="1">' + c.ph('circ') + c.N + c.T + '<div class="tg">' + top3(c, 4) + '</div>' + c.row(2) + '</div>'; }],
    q3: ['عنوان ضخم', 'sq', 0, function (c) { return '<div class="tb" data-box="1">' + c.T + c.N + '<div class="bar"></div>' + sum(c, 4) + '<div class="ft">' + c.row(3) + '</div></div>'; }],
    q4: ['ملف سريع', 'sq', 1, function (c) { return '<div class="tp">' + c.ph('sq') + '<div>' + c.N + c.T + '</div></div><div class="tb" data-box="1">' + jobs(c, 3) + '</div><div class="ft"><div class="tg">' + top3(c, 4) + '</div></div>'; }],
    p1: ['غلاف', 'pt', 1, function (c) { return c.ph('fill') + '<div class="shade"></div><div class="tb" data-box="1">' + c.N + c.T + sum(c, 3) + c.icons(3) + '</div>'; }],
    p2: ['قوس', 'pt', 1, function (c) { return '<div class="bgp">' + c.star() + '</div>' + c.ph('arch') + '<div class="tb" data-box="1">' + c.N + c.T + '<div class="tg">' + top3(c, 4) + '</div>' + c.row(2) + '</div>'; }],
    p3: ['سيرة مصغّرة', 'pt', 1, function (c) { return '<div class="tp">' + c.ph('circ') + '<div>' + c.N + c.T + '</div></div><div class="tb" data-box="1"><div class="h">' + esc(c.lb.exp) + '</div>' + jobs(c, 3) + '<div class="h">' + esc(c.lb.skills) + '</div><div class="tg">' + top3(c, 6) + '</div></div><div class="ft">' + c.icons(3) + '</div>'; }],
    p4: ['مانشيت', 'pt', 0, function (c) { return '<div class="big" data-notext="1">' + esc(c.ini()) + '</div><div class="tb" data-box="1">' + c.N + c.T + sum(c, 5) + '</div><div class="ft">' + c.icons(4) + '</div>'; }],
    t1: ['ستوري بطل', 'st', 1, function (c) { return c.ph('fill') + '<div class="tb" data-box="1">' + c.N + c.T + '<div class="bar"></div>' + sum(c, 4) + '<div class="tg">' + top3(c, 5) + '</div>' + c.icons(3) + '</div>'; }],
    t2: ['ستوري مسيرة', 'st', 1, function (c) { return '<div class="tp">' + c.ph('circ') + c.N + c.T + '</div><div class="tb" data-box="1"><div class="h">' + esc(c.lb.exp) + '</div><div class="tline">' + jobs(c, 4) + '</div></div><div class="ft">' + c.icons(3) + '</div>'; }],
    t3: ['ستوري مهارات', 'st', 0, function (c) { return '<div class="tb" data-box="1">' + c.N + c.T + '<div class="blk">' + top3(c, 6) + '</div>' + sum(c, 4) + '</div><div class="ft">' + c.row(3) + '</div>'; }],
    t4: ['ستوري ملكي', 'st', 1, function (c) { return '<div class="fr1"></div><div class="fr2"></div><div class="tb" data-box="1">' + c.ph('oct') + c.N + '<div class="orn"><i></i></div>' + c.T + sum(c, 4) + c.row(2) + '</div>'; }],
    b1: ['غلاف لينكدإن بسيط', 'bn', 0, function (c) { return '<div class="stp"></div><div class="tb" data-box="1">' + c.N + c.T + '<div class="tg">' + top3(c, 4) + '</div></div>'; }],
    b2: ['غلاف لينكدإن بصورة', 'bn', 1, function (c) { return '<div class="tb" data-box="1">' + c.N + c.T + c.row(3) + '</div>' + c.ph('fill'); }],
    b3: ['غلاف لينكدإن زخرفي', 'bn', 0, function (c) { return c.star() + '<div class="tb" data-box="1">' + c.N + '<div class="orn"><i></i></div>' + c.T + c.row(3) + '</div>'; }],
    b4: ['غلاف لينكدإن مائل', 'bn', 0, function (c) { return '<div class="sl"></div><div class="tb" data-box="1">' + c.N + c.T + '</div><div class="rt">' + c.icons(3) + '</div>'; }]
  };
  var FMT = { A4: [794, 1123, 'A4'], Letter: [816, 1056, 'Letter'], sq: [1080, 1080, 'منشور مربع'], pt: [1080, 1350, 'منشور طولي'], st: [1080, 1920, 'ستوري'], bn: [1584, 396, 'غلاف لينكدإن'] };

  /* ── build the list ── */
  var LIST = [];
  function add(o) { o.code = { ats: 'A', show: 'B', social: 'C' }[o.type] + String(LIST.filter(function (x) { return x.type === o.type; }).length + 1).padStart(3, '0'); o.w = FMT[o.fmt][0]; o.h = FMT[o.fmt][1]; LIST.push(o); }
  ATS.forEach(function (a) {
    ATSK.forEach(function (s, j) {
      var x = a[6] || {}, r = R[a[2]];
      add({ id: 'a-' + a[0] + '-' + (j + 1), type: 'ats', lay: a[0], name: a[1], sub: P[s[1]][0] + '، خط ' + FONTS[s[0]].n, region: a[2], regionN: r[0], tip: r[2], fmt: r[1], hd: a[3], ss: a[4], i: a[5], k: 'txt', photo: !!x.photo, first: x.first, lab: x.lab, font: s[0], pal: s[1] });
    });
  });
  var SP = ['emerald', 'navy', 'onyx', 'wine', 'teal', 'sand', 'cobalt', 'mono', 'plum', 'forest', 'brick', 'slate', 'mustard', 'night', 'rose', 'olive', 'copper', 'graph', 'mint', 'sky'];
  var SF = ['lux', 'modern', 'classic', 'edit', 'geo', 'tech', 'news', 'bold'];
  var pickP = function (i, j) { return SP[(i * 3 + j * 7 + (j >= 10 ? 1 : 0)) % SP.length]; };
  Object.keys(S).forEach(function (id, i) {
    var s = S[id], o = s[1];
    for (var j = 0; j < 10; j++) { var p = pickP(i, j), f = id === 'raqami' ? ['tech', 'geo', 'modern'][j % 3] : /rukham|qasr/.test(id) ? ['lux', 'classic', 'news', 'edit'][j % 4] : SF[(i + j * 3) % SF.length];
      add({ id: 's-' + id + '-' + (j + 1), type: 'show', lay: id, name: s[0], sub: P[p][0] + '، خط ' + FONTS[f].n, fmt: 'A4', photo: !!o.p, k: o.k, tt: o.tt, i: o.i || 'A', mode: s[3], font: f, pal: p }); }
  });
  Object.keys(Q).forEach(function (id, i) {
    var q = Q[id];
    for (var j = 0; j < 10; j++) { var p = pickP(i + 5, j), f = SF[(i + j * 5) % SF.length]; add({ id: 'c-' + id + '-' + (j + 1), type: 'social', lay: id, name: q[0], sub: P[p][0] + '، خط ' + FONTS[f].n, fmt: q[1], photo: !!q[2], k: 'tag', tt: 'plain', i: 'A', font: f, pal: p }); }
  });

  /* ── render ── */
  function pageOpen(D, t, o, extra) {
    var p = P[o.pal || t.pal].slice(1), f = FONTS[o.font || t.font], ltr = D.lang === 'en';
    if (o.acc) { p[3] = o.acc; if (t.type !== 'ats') p[4] = o.acc; if (t.type !== 'ats') { p[5] = lum(o.acc) > .45 ? '#161616' : '#ffffff'; p[6] = p[5]; if (lum(p[0]) < .2) p[3] = mix(o.acc, '#ffffff', .45); else if (lum(o.acc) > .35) p[3] = mix(o.acc, '#000000', .5); } }
    var v = ['bg', 'ink', 'mut', 'acc', 'pan', 'pin', 'pac', 'line'].map(function (n, i) { return '--' + n + ':' + p[i]; }).join(';');
    return '<div class="cvp ' + { ats: 'ats s' + t.ss + ' i' + t.i, show: 'show L-' + t.lay + ' tt-' + t.tt + ' i' + t.i, social: 'soc L-' + t.lay + ' f-' + t.fmt }[t.type] + (extra || '') + '" dir="' + (ltr ? 'ltr' : 'rtl') + '" lang="' + (ltr ? 'en' : 'ar') + '" style="width:' + t.w + 'px;height:' + t.h + 'px;' + v + ';--fh:' + stack(f.h) + ';--fb:' + stack(f.b) + ';--k:' + (o.k || 1) + ';--sp:' + (o.sp || 1) + '">';
  }
  function hex(h) { return [1, 3, 5].map(function (i) { return parseInt(h.substr(i, 2), 16); }); }
  function lum(h) { var a = hex(h).map(function (v) { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return a[0] * .2126 + a[1] * .7152 + a[2] * .0722; }
  function mix(a, b, t) { a = hex(a); b = hex(b); return '#' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0'); }).join(''); }
  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  /* host must be in the document (it is measured). opt: {k size, sp spacing, acc, font, pal, max pages, fit} */
  function render(host, D, t, opt) {
    opt = opt || {};
    var o = {}; for (var x in opt) o[x] = opt[x];
    var pages = build(host, D, t, o);
    if (t.type === 'social') { for (o.k = 1; o.k > .5 && over(host); o.k = Math.round((o.k - .05) * 100) / 100) { var c1 = host.querySelector('.cvp'); c1.querySelector('.nm').style.fontSize = ''; c1.style.setProperty('--k', o.k - .05); fitName(c1, true); } }
    else if (opt.fit) { var k = o.k || 1; while (pages > 1 && k > .72) { k = Math.round((k - .03) * 100) / 100; o.k = k; if (k < .9) o.sp = .8; pages = build(host, D, t, o); } }
    host.dataset.k = o.k || 1;
    return pages;
  }
  /* long names: one line if it fits at 60% of the size or more, otherwise two lines */
  function fitName(pg, two) {
    var n = pg.querySelector('.nm'); if (!n || !n.textContent) return; var f0 = parseFloat(getComputedStyle(n).fontSize), lines = function () { return n.offsetHeight / parseFloat(getComputedStyle(n).lineHeight); };
    for (var i = 0, f = 1; i < 2; i++) { for (f = 1; f >= (i || !two ? .5 : .75); f -= .05) { n.style.fontSize = f0 * f + 'px'; if (lines() < (i ? 2.4 : 1.4)) return; } }
  }
  function over(host) { return [].some.call(host.querySelectorAll('[data-box]'), function (b) { return b.scrollHeight > b.clientHeight + 2 || b.scrollWidth > b.clientWidth + 2; }); }
  function build(host, D, t, o) {
    var c = new Ctx(D, t); host.innerHTML = '';
    if (t.type === 'social') { host.appendChild(el(pageOpen(D, t, o) + Q[t.lay][3](c) + '</div>')); fitName(host.firstChild, true); return 1; }
    var fr = t.type === 'ats' ? atsFrame : S[t.lay][2], one = t.type === 'ats' || t.mode === 'one', B = { main: [], side: [] };
    if (t.mode === 'contact') B.side = c.contactBlock();
    c.keys().forEach(function (k) { if (t.mode === 'nosum' && k === 'summary') return; var a = !one && SIDE[k] ? 'side' : 'main'; B[a] = B[a].concat(c.sec(k)); });
    var n = 0, max = o.max || 12;
    while (n < max && (n === 0 || B.main.length || B.side.length)) {
      var pg = el(pageOpen(D, t, o, n ? ' nx2' : '') + fr(c, n === 0) + '</div>'), before = B.main.length + B.side.length; host.appendChild(pg); if (!n && t.type === 'show') fitName(pg, false);
      ['main', 'side'].forEach(function (s) {
        var sl = pg.querySelector('[data-slot=' + s + ']'); if (!sl || !B[s].length) return;
        sl.innerHTML = B[s].map(function (b) { return '<div class="bk' + (b.e ? ' e' : '') + '">' + b.h + '</div>'; }).join('');
        var H = sl.clientHeight, ks = sl.children, cut = ks.length;
        for (var i = 0; i < ks.length; i++) if (ks[i].offsetTop + ks[i].offsetHeight > H + 1) { cut = i; break; }
        if (cut < ks.length) { while (cut > 0 && B[s][cut - 1].k) cut--; if (cut === 0 && n > 0) cut = 1; }
        while (ks.length > cut) sl.removeChild(sl.lastChild);
        B[s] = B[s].slice(cut);
      });
      n++;
      if (n > 1 && B.main.length + B.side.length === before) break;
    }
    return n;
  }
  function fontsOf(t, o) { var f = FONTS[(o && o.font) || t.font], s = {}; f.h.concat(f.b).forEach(function (x) { s[x] = 1; }); return Object.keys(s); }

  window.CV = { list: LIST, fonts: FONTS, pals: P, regions: R, fmt: FMT, labels: L, order: ORDER, render: render, fontsOf: fontsOf, esc: esc, layouts: ATS.length + Object.keys(S).length + Object.keys(Q).length };
})();
