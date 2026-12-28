/* CV maker: gallery, form, live preview. Data lives in this browser only (localStorage). */
(function () {
  'use strict';
  var $ = function (i) { return document.getElementById(i); }, esc = CV.esc, KEY = 'tf-cv-1', LIST = CV.list, byId = {}; LIST.forEach(function (t) { byId[t.id] = t; });
  var UP = '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>', DN = '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>', XX = '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>', EYE = '<svg viewBox="0 0 24 24"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>', OK = '<svg viewBox="0 0 24 24"><path d="M5 12.500l5 5 9-11"/></svg>', NO = '<svg viewBox="0 0 24 24"><path d="M12 6v7M12 17.500v.1"/><circle cx="12" cy="12" r="10"/></svg>';
  function blank(l) { return { lang: l, name: '', title: '', phone: '', email: '', city: '', linkedin: '', web: '', extra: [], summary: '', exp: [], edu: [], skills: [], langs: [], certs: [], projects: [], awards: [], vol: [], refs: [], hobbies: [], custom: [], order: [], hide: {}, titles: {} }; }
  var st = { ar: blank('ar'), en: blank('en'), lang: 'ar', photo: '', ps: { x: 50, y: 30, z: 1 }, opt: {} };
  try { var sv = JSON.parse(localStorage.getItem(KEY)); if (sv && sv.ar) { for (var k in sv) st[k] = sv[k]; } } catch (e) {}
  var saveT, warned = false, openS = { me: 1, summary: 1, exp: 1 };
  function persist() { clearTimeout(saveT); saveT = setTimeout(function () { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { if (!warned) { warned = true; toast('المتصفح لا يسمح بالحفظ، فنزّل سيرتك قبل إغلاق الصفحة.'); } } }, 300); }
  /* coming from the academy after passing an exam: fill what is still empty and add the certificate */
  var arrived = false;
  try {
    var inn = JSON.parse(localStorage.getItem('tf-cv-in')); localStorage.removeItem('tf-cv-in');
    if (inn) ['ar', 'en'].forEach(function (l) {
      var d = st[l], nm = String((l === 'ar' ? inn.na : inn.ne) || ''), ct = String(inn[l] || '');
      if (!d.name) d.name = nm; if (!d.email) d.email = String(inn.em || '');
      if (ct && !d.certs.some(function (c) { return c.a === ct; })) d.certs.unshift({ a: ct, b: l === 'ar' ? 'أكاديمية تكنو فاكت' : 'Techno Fact Academy', c: '', from: String(inn.y || ''), to: '', text: '' });
      arrived = true;
    });
  } catch (e) {}
  if (arrived) { openS.certs = 1; persist(); }
  var D = function () { return st[st.lang]; };
  function rowUsed(x) { return Object.keys(x).some(function (k) { return k !== 'id' && k !== 'l' && x[k]; }); }
  function empty(d) { return !['name', 'title', 'phone', 'email', 'city', 'linkedin', 'web', 'summary'].some(function (k) { return d[k]; }) && !['exp', 'edu', 'skills', 'langs', 'certs', 'projects', 'awards', 'vol', 'refs', 'hobbies', 'custom', 'extra'].some(function (k) { return d[k].some(rowUsed); }); }
  function data() { var d = D(); if (empty(d)) { var s = Object.assign({}, CVSample[st.lang]); if (st.photo) { s.photo = st.photo; s.ps = st.ps; } return s; } return Object.assign({}, d, { photo: st.photo, ps: st.ps }); }

  // gallery cards are samples: the visitor's own details, with example text where a section is still empty
  function cardData() { var d = data(), s = Object.assign({}, CVSample[st.lang]); if (d.exp.some(rowUsed) && d.edu.some(rowUsed)) return d; for (var k in d) { var v = d[k]; if (Array.isArray(v) ? v.some(function (x) { return typeof x === 'object' && rowUsed(x); }) : v && k !== 'ps') s[k] = v; } if (st.photo) s.ps = st.ps; return s; }

  /* fonts load on demand */
  var FL = {};
  function font(id) { return FL[id] || (FL[id] = Promise.all([400, 700].map(function (w) { var f = new FontFace('tf-' + id, 'url(fonts/' + id + '-' + w + '.woff2)', { weight: String(w) }); document.fonts.add(f); return f.load(); })).catch(function () { delete FL[id]; })); }
  function fonts(t, o) { return Promise.all(CV.fontsOf(t, o).map(font)); }

  /* ── gallery ── */
  var KN = { ats: ['للشركات العالمية', 'عمود واحد ونص حقيقي تقرؤه أنظمة الفرز ATS، بمقاييس كل دولة'], show: ['فاخرة للعرض', 'تصاميم قوية بصورتك وألوانك، للمقابلة والإرسال المباشر'], social: ['للسوشال ميديا', 'بمقاسات المنشور والستوري وغلاف لينكدإن'] };
  var F = { type: 'ats', chip: '', ph: '' }, shown = [];
  // neighbours in the grid should look different: walk the layouts, one skin at a time
  function mix(l) { var g = {}, o = []; l.forEach(function (t) { (g[t.lay] = g[t.lay] || []).push(t); }); var ks = Object.keys(g); for (var j = 0; j < 12; j++) ks.forEach(function (k, i) { var a = g[k], t = a[(j + i) % Math.max(a.length, 1)]; if (j < a.length && t) o.push(t); }); return o; }
  function chips() {
    var c = [['', 'الكل']]; if (F.type === 'ats') Object.keys(CV.regions).forEach(function (r) { c.push([r, CV.regions[r][0]]); });
    else if (F.type === 'social') ['sq', 'pt', 'st', 'bn'].forEach(function (f) { c.push([f, CV.fmt[f][2]]); });
    else LIST.filter(function (t) { return t.type === 'show'; }).forEach(function (t) { if (c[c.length - 1][0] !== t.lay) c.push([t.lay, t.name]); });
    $('chips').innerHTML = c.map(function (x) { return '<button type="button" data-c="' + x[0] + '" aria-pressed="' + (F.chip === x[0]) + '">' + x[1] + '</button>'; }).join('');
  }
  function kinds() { $('kinds').innerHTML = Object.keys(KN).map(function (k) { return '<button type="button" data-kind="' + k + '" aria-pressed="' + (F.type === k) + '"><b>' + KN[k][0] + '<i>' + LIST.filter(function (t) { return t.type === k; }).length + '</i></b><small>' + KN[k][1] + '</small></button>'; }).join(''); }
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); queue.push(e.target); pump(); } }); }, { rootMargin: '500px' }) : null, queue = [], busy = false;
  async function pump() {
    if (busy) return; busy = true;
    while (queue.length) { var c = queue.shift(); if (!c.isConnected) continue; var t = byId[c.dataset.t]; try { await fonts(t); if (c.isConnected) thumb(c, t); } catch (e) { console.error(e); } await new Promise(function (r) { requestAnimationFrame(r); }); }
    busy = false;
  }
  function thumb(c, t) { var fm = c.querySelector('.fm'), h = fm.firstChild, W = fm.clientWidth, H = fm.clientHeight, pad = t.type === 'social' ? 12 : 0, s = Math.min((W - pad * 2) / t.w, (H - pad * 2) / t.h); h.style.cssText = 'width:' + t.w + 'px;left:' + (W - t.w * s) / 2 + 'px;top:' + (t.type === 'social' ? (H - t.h * s) / 2 : 0) + 'px;transform:scale(' + s + ')'; CV.render(h, cardData(), t, { fit: true, max: 2 }); while (h.children.length > 1) h.lastChild.remove(); }
  function grid() {
    shown = mix(LIST.filter(function (t) { return t.type === F.type && (!F.chip || (t.type === 'ats' ? t.region : t.type === 'social' ? t.fmt : t.lay) === F.chip) && (F.ph === '' || t.photo === (F.ph === '1')); }));
    var r = CV.regions[F.chip]; queue = [];
    $('count').textContent = shown.length ? shown.length + ' نموذجاً' + (r ? '. ' + r[0] + ': ' + r[2] + '.' : F.type === 'show' ? '. فيها أعمدة وصور، فلا تستخدمها مع أنظمة التقديم الآلي.' : '') : 'لا توجد نماذج بهذا الاختيار. غيّر فلتر الصورة أو اختر «الكل».';
    $('grid').className = 'grid' + ({ social: ' soc4', ats: ' ats4' }[F.type] || '');
    $('grid').innerHTML = shown.map(function (t) { return '<button type="button" class="tc" data-t="' + t.id + '"><span class="fm" aria-hidden="true"><span></span></span><b>' + t.name + (t.regionN && t.regionN !== 'دولي' ? '، ' + t.regionN : '') + '</b><small>' + t.sub + ' · ' + t.code + '</small></button>'; }).join('');
    [].forEach.call($('grid').children, function (c) { if (io) io.observe(c); else queue.push(c); }); if (!io) pump();
    langs();
  }
  function langs() { [].forEach.call(document.querySelectorAll('[data-lang]'), function (b) { b.setAttribute('aria-pressed', b.dataset.lang === st.lang); }); }
  function gal() { kinds(); chips(); grid(); }
  $('kinds').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; F.type = b.dataset.kind; F.chip = ''; gal(); };
  $('chips').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; F.chip = b.dataset.c; [].forEach.call($('chips').children, function (x) { x.setAttribute('aria-pressed', x === b); }); grid(); };
  $('fPh').onchange = function () { F.ph = this.value; grid(); };
  $('grid').onclick = function (e) { var b = e.target.closest('.tc'); if (b) { gy = scrollY; location.hash = b.dataset.t; } };
  document.addEventListener('click', function (e) { var b = e.target.closest('main [data-lang]'); if (!b || b.dataset.lang === st.lang) return; st.lang = b.dataset.lang; persist(); langs(); if (T) { form(); draw(); } else grid(); });

  /* ── routing: #template-id opens the editor, so Back returns to the gallery ── */
  var T = null, gy = 0, gLang = st.lang, dirty = false;
  function route() {
    var t = byId[location.hash.slice(1)], was = T; T = t || null; $('vGal').hidden = !!t; $('vEd').hidden = !t;
    if (!t) { document.title = 'تصميم سيرة ذاتية مجاناً | تكنو فاكت'; if (was || !shown.length) { if (dirty || gLang !== st.lang || !shown.length) { gal(); dirty = false; gLang = st.lang; } scrollTo(0, gy); } return; }
    document.title = t.name + '، تصميم سيرة ذاتية | تكنو فاكت'; gLang = st.lang;
    $('eN').textContent = t.name + (t.regionN ? '، ' + t.regionN : ''); $('eS').textContent = t.sub + ' · ' + { A4: 'A4', Letter: 'مقاس Letter الأمريكي' }[t.fmt] || ''; if (t.type === 'social') $('eS').textContent = t.sub + ' · ' + CV.fmt[t.fmt][2] + ' ' + t.w + '×' + t.h;
    $('fitL').hidden = $('oK').hidden = t.type === 'social';
    if (!was) { form(); scrollTo(0, 0); } else if (was.photo !== t.photo || was.type !== t.type || was.k !== t.k) form();
    opts(); langs(); draw();
  }
  addEventListener('hashchange', route);
  $('back').onclick = function () { location.hash = ''; };
  function step(d) { if (!shown.length || shown.indexOf(T) < 0) { F.type = T.type; F.chip = ''; F.ph = ''; $('fPh').value = ''; gal(); } var i = shown.indexOf(T), n = shown[(i + d + shown.length) % shown.length]; history.replaceState(null, '', '#' + n.id); route(); }
  $('prev').onclick = function () { step(-1); }; $('next').onclick = function () { step(1); };

  /* ── look options ── */
  var AC = ['#1f3c73', '#0f5c4c', '#7a1f30', '#8a5a12', '#4b2a68', '#22262b'];
  function opt() { var o = st.opt, r = { fit: !!o.fit, k: 1 + (o.k || 0) * .05 }; if (o.acc) r.acc = o.acc; var f = o.font && o.font[T.type === 'ats' ? 'ats' : 'all']; if (f) r.font = f; if (o.k && T.type === 'social') r.k = 1; return r; }
  function opts() {
    var a = st.opt.acc, pal = CV.pals[T.pal], own = T.type === 'ats' ? pal[4] : pal[5];
    $('sw').innerHTML = '<button type="button" data-a="" aria-pressed="' + !a + '" aria-label="لون النموذج الأصلي" title="اللون الأصلي"><i style="--c:' + own + '"></i></button>' + AC.map(function (c, i) { return '<button type="button" data-a="' + c + '" aria-pressed="' + (a === c) + '" aria-label="لون ' + (i + 1) + '"><i style="--c:' + c + '"></i></button>'; }).join('') + '<label title="لون آخر" aria-pressed="' + (!!a && AC.indexOf(a) < 0) + '"><i style="--c:' + (a && AC.indexOf(a) < 0 ? a : 'conic-gradient(red,#ff0,#0f0,#0ff,#00f,#f0f,red)') + '"></i><input type="color" aria-label="لون آخر" value="' + (a || own) + '"></label>';
    var g = T.type === 'ats' ? 'ats' : 'all', cur = (st.opt.font || {})[g] || '', ks = g === 'ats' ? ['a1', 'a2', 'a3', 'a4', 'modern', 'geo'] : Object.keys(CV.fonts);
    $('oF').innerHTML = '<option value="">خط النموذج</option>' + ks.map(function (k) { return '<option value="' + k + '"' + (cur === k ? ' selected' : '') + '>خط ' + CV.fonts[k].n + '</option>'; }).join('');
    $('oFit').checked = !!st.opt.fit;
  }
  $('sw').onclick = function (e) { var b = e.target.closest('button'); if (b) { st.opt.acc = b.dataset.a; opts(); later(); } };
  $('sw').addEventListener('input', function (e) { st.opt.acc = e.target.value; later(); }); $('sw').addEventListener('change', function () { opts(); });
  $('oF').onchange = function () { st.opt.font = st.opt.font || {}; st.opt.font[T.type === 'ats' ? 'ats' : 'all'] = this.value; later(); };
  $('oK').onclick = function (e) { var b = e.target.closest('button'); if (b) { st.opt.k = Math.max(-4, Math.min(4, (st.opt.k || 0) + +b.dataset.k)); later(); } };
  $('oFit').onchange = function () { st.opt.fit = this.checked; later(); };

  /* ── preview ── */
  var dt, ticket = 0, pagesN = 1;
  function later() { dirty = true; persist(); clearTimeout(dt); dt = setTimeout(draw, 90); }
  async function draw() {
    if (!T) return; var me = ++ticket, t = T, o = opt(); await fonts(t, o); if (me !== ticket || T !== t) return;
    var box = $('pages'), h = box.firstChild || box.appendChild(document.createElement('div')); h.style.width = t.w + 'px';
    pagesN = CV.render(h, data(), t, o); scale();
    var isE = empty(D()); $('demo').hidden = !isE;
    $('pgs').textContent = t.type === 'social' ? '' : pagesN === 1 ? 'صفحة واحدة' : pagesN === 2 ? 'صفحتان' : pagesN + ' صفحات'; if (st.opt.fit && pagesN > 1) $('pgs').textContent += '. المحتوى أطول من أن يتسع لصفحة واحدة بخط مقروء، فاختصر بعض الأسطر.';
    check();
  }
  function scale() { if (!T) return; var W = $('stage').clientWidth - (innerWidth < 861 ? 16 : 36); if (W < 50) return; var s = Math.min(W / T.w, T.type === 'social' ? Math.max(.2, (innerHeight - 260) / T.h) : 1); var h = $('pages').firstChild; if (!h) return; h.style.transform = 'scale(' + s + ')'; $('pages').style.width = T.w * s + 'px'; $('pages').style.height = h.offsetHeight * s + 'px'; }
  addEventListener('resize', scale);
  document.querySelector('.mtabs').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; $('ed').dataset.tab = b.dataset.tab; [].forEach.call(this.children, function (x) { x.setAttribute('aria-pressed', x === b); }); scale(); };
  $('useDemo').onclick = function () { var s = JSON.parse(JSON.stringify(CVSample[st.lang])); delete s.photo; delete s.ps; st[st.lang] = s; form(); later(); };

  /* ── form ── */
  var LB = { exp: ['الخبرة العملية', 'خبرة', { a: 'المسمى الوظيفي', b: 'الشركة', c: 'المدينة' }, 'كل سطر نقطة. ابدأ بفعل واذكر رقماً، مثل: خفّضت التكاليف 14%'], edu: ['التعليم', 'مؤهل', { a: 'الشهادة والتخصص', b: 'الجامعة أو المدرسة', c: 'المدينة' }, 'المعدل أو مشروع التخرج (اختياري)'], certs: ['الشهادات والدورات', 'شهادة', { a: 'اسم الشهادة', b: 'الجهة المانحة' }, ''], projects: ['المشاريع', 'مشروع', { a: 'اسم المشروع', b: 'دورك أو الرابط' }, 'ماذا أنجزت؟ كل سطر نقطة'], awards: ['الجوائز', 'جائزة', { a: 'اسم الجائزة', b: 'الجهة' }, ''], vol: ['العمل التطوعي', 'عمل تطوعي', { a: 'الدور', b: 'الجهة', c: 'المدينة' }, 'كل سطر نقطة'], refs: ['المعرّفون', 'معرّف', { a: 'الاسم', b: 'الوظيفة والشركة' }, 'الهاتف أو البريد'],
    skills: ['المهارات', 'مهارة'], langs: ['اللغات', 'لغة'], hobbies: ['الاهتمامات', 'اهتمام'], summary: ['نبذة مهنية', ''] };
  function inp(l, path, v, o) { o = o || {}; return '<label class="f"><span>' + l + '</span><input data-p="' + path + '" value="' + esc(v) + '" type="' + (o.t || 'text') + '"' + (o.ac ? ' autocomplete="' + o.ac + '"' : '') + (o.im ? ' inputmode="' + o.im + '"' : '') + (o.list ? ' list="' + o.list + '"' : '') + ' dir="' + (o.d || 'auto') + '" placeholder="' + esc(o.ph || '') + '"></label>'; }
  function keys() { var d = D(), all = CV.order.concat(d.custom.map(function (c) { return c.id; })), o = d.order.filter(function (k) { return all.indexOf(k) > -1; }); all.forEach(function (k) { if (o.indexOf(k) < 0) o.push(k); }); return o; }
  function mi(act, ic, lab, dis) { return '<button type="button" class="mi" data-act="' + act + '" aria-label="' + lab + '" title="' + lab + '"' + (dis ? ' disabled' : '') + '>' + ic + '</button>'; }
  function form() {
    var d = D(), en = st.lang === 'en', ks = keys(), H = '';
    H += '<details data-s="me"' + (openS.me ? ' open' : '') + '><summary><span>المعلومات الشخصية</span></summary><div class="bd">';
    if (T.photo) H += '<div class="pho"><div class="cr" id="cr">' + (st.photo ? '<img alt="صورتك" src="' + st.photo + '">' : 'بلا صورة') + '</div><div class="c2"><label class="b">' + (st.photo ? 'تغيير الصورة' : 'أضف صورتك') + '<input type="file" id="ph" accept="image/*"></label>' + (st.photo ? '<label class="f" style="width:100%"><span>التقريب (واسحب الصورة لضبطها)</span><input type="range" id="pz" min="1" max="2.500" step=".05" value="' + st.ps.z + '"></label><button type="button" class="lnk" id="px">حذف الصورة</button>' : '<p class="hint">خلفية سادة ووجه واضح. بدونها يظهر أول حرف من اسمك.</p>') + '</div></div>';
    else H += '<p class="hint">هذا النموذج بدون صورة' + (T.type === 'ats' && /us|ca|uk|au/.test(T.region) ? '، كما هو المعتاد في ' + T.regionN : '') + '.</p>';
    H += inp('الاسم الكامل', 'name', d.name, { ac: 'name', ph: en ? 'Samer Haddad' : 'سامر الحدّاد' }) + inp('المسمى الوظيفي', 'title', d.title, { ph: en ? 'Project Manager' : 'مدير مشاريع' }) + '<div class="g2">' + inp('الهاتف', 'phone', d.phone, { t: 'tel', ac: 'tel', d: 'ltr', ph: '+962 7X XXX XXXX' }) + inp('البريد الإلكتروني', 'email', d.email, { t: 'email', ac: 'email', d: 'ltr', ph: 'name@example.com' }) + inp('المدينة والدولة', 'city', d.city, { ph: en ? 'Amman, Jordan' : 'عمّان، الأردن' }) + inp('لينكدإن', 'linkedin', d.linkedin, { d: 'ltr', ph: 'linkedin.com/in/…' }) + '</div>' + inp('موقعك أو معرض أعمالك', 'web', d.web, { d: 'ltr' });
    d.extra.forEach(function (x, i) { H += '<div class="sl" data-l="extra" data-i="' + i + '">' + inp('العنوان', 'extra.' + i + '.k', x.k, { ph: 'مثل: الجنسية' }) + inp('القيمة', 'extra.' + i + '.v', x.v) + mi('del', XX, 'حذف السطر') + '</div>'; });
    H += '<button type="button" class="b add" data-act="add" data-l="extra">+ سطر إضافي (جنسية، رخصة قيادة…)</button></div></details>';
    ks.forEach(function (k, n) {
      var cu = d.custom.filter(function (c) { return c.id === k; })[0], ci = d.custom.indexOf(cu), L = LB[k], cnt = cu ? '' : k === 'summary' ? '' : d[k].filter(rowUsed).length || '', off = d.hide[k];
      H += '<details data-s="' + k + '"' + (openS[k] ? ' open' : '') + (off ? ' class="off"' : '') + '><summary><span>' + (cu ? esc(cu.t) || 'قسم جديد' : L[0]) + '</span><em>' + (off ? 'مخفي' : cnt) + '</em><span class="so">' + mi('eye', EYE, off ? 'إظهار القسم' : 'إخفاء القسم') + mi('sup', UP, 'رفع القسم', n === 0) + mi('sdn', DN, 'إنزال القسم', n === ks.length - 1) + '</span></summary><div class="bd">';
      if (cu) H += inp('عنوان القسم', 'custom.' + ci + '.t', cu.t) + '<label class="f"><span>كل سطر نقطة</span><textarea dir="auto" data-p="custom.' + ci + '.text">' + esc(cu.text) + '</textarea></label><button type="button" class="lnk add" data-act="cdel">حذف القسم</button>';
      else if (k === 'summary') H += '<label class="f"><span>سطران إلى أربعة: خبرتك، أبرز إنجاز، وماذا تقدّم</span><textarea dir="auto" data-p="summary" placeholder="' + esc(CVSample[st.lang].summary) + '">' + esc(d.summary) + '</textarea></label>';
      else if (!L[2]) {
        d[k].forEach(function (x, i) { var P = k + '.' + i; H += '<div class="sl" data-l="' + k + '" data-i="' + i + '"' + (k === 'hobbies' ? ' style="grid-template-columns:minmax(0,1fr) 40px"' : '') + '>' + inp(L[1], P + '.a', x.a) + (k === 'langs' ? inp('المستوى', P + '.b', x.b, { list: 'lv' + st.lang }) : k === 'skills' ? '<label class="f"><span>المستوى</span><select data-p="' + P + '.l">' + ['بلا مستوى', 'مبتدئ', 'مقبول', 'جيد', 'متقدم', 'خبير'].map(function (s, q) { return '<option value="' + (q || '') + '"' + (+x.l === q || (!x.l && !q) ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label>' : '') + mi('del', XX, 'حذف') + '</div>'; });
        if (k === 'skills' && T.k !== 'bar' && T.k !== 'dot') H += '<p class="hint">هذا النموذج يعرض أسماء المهارات بدون مستوياتها.</p>';
        H += '<button type="button" class="b add" data-act="add" data-l="' + k + '">+ أضف ' + L[1] + '</button>';
      } else {
        d[k].forEach(function (x, i) { var P = k + '.' + i, f = L[2], one = k === 'certs' || k === 'awards'; H += '<div class="rw" data-l="' + k + '" data-i="' + i + '"><div class="rh"><b>' + (esc(x.a) || L[1] + ' ' + (i + 1)) + '</b>' + mi('up', UP, 'رفع', i === 0) + mi('dn', DN, 'إنزال', i === d[k].length - 1) + mi('del', XX, 'حذف') + '</div>' + inp(f.a, P + '.a', x.a) + (f.c ? '<div class="g2">' + inp(f.b, P + '.b', x.b) + inp(f.c, P + '.c', x.c) + '</div>' : inp(f.b, P + '.b', x.b)) + (k === 'refs' ? '' : one ? inp('السنة', P + '.from', x.from) : '<div class="g2">' + inp('من', P + '.from', x.from, { ph: en ? 'Mar 2020' : '03/2020' }) + inp('إلى', P + '.to', x.to, { ph: en ? 'Present' : 'حتى الآن' }) + '</div>') + (one ? '' : '<label class="f"><span>' + (L[3] || 'تفاصيل') + '</span><textarea dir="auto" data-p="' + P + '.text">' + esc(x.text) + '</textarea></label>') + '</div>'; });
        H += '<button type="button" class="b add" data-act="add" data-l="' + k + '">+ أضف ' + L[1] + '</button>';
      }
      H += '</div></details>';
    });
    if (T.type === 'ats') H += '<details data-s="chk"' + (openS.chk !== 0 ? ' open' : '') + '><summary><span>فحص الجاهزية</span><em id="chN"></em></summary><div class="bd"><ul class="chk" id="chk"></ul></div></details>';
    H += '<div class="tail"><button type="button" class="b" data-act="cadd">+ قسم باسم من عندك</button><button type="button" class="lnk" data-act="wipe">مسح معلوماتي</button></div><datalist id="lvar"><option>اللغة الأم</option><option>متقدم</option><option>جيد جداً</option><option>متوسط</option><option>مبتدئ</option></datalist><datalist id="lven"><option>Native</option><option>Fluent</option><option>Advanced</option><option>Intermediate</option><option>Basic</option></datalist>';
    $('form').innerHTML = H; crop();
  }
  function set(path, v) { var p = path.split('.'), o = D(); while (p.length > 1) o = o[p.shift()]; o[p[0]] = v; }
  $('form').addEventListener('input', function (e) { var p = e.target.dataset.p; if (!p) return; set(p, e.target.value); var r = e.target.closest('.rw'); if (r && /\.a$/.test(p)) r.querySelector('.rh b').textContent = e.target.value || LB[r.dataset.l][1] + ' ' + (+r.dataset.i + 1); if (/^custom\.\d+\.t$/.test(p)) e.target.closest('details').querySelector('summary span').textContent = e.target.value || 'قسم جديد'; later(); });
  $('form').addEventListener('toggle', function (e) { if (e.target.dataset && e.target.dataset.s) openS[e.target.dataset.s] = e.target.open ? 1 : 0; }, true);
  $('form').addEventListener('click', function (e) {
    var b = e.target.closest('[data-act]'); if (!b) return; e.preventDefault(); var a = b.dataset.act, d = D(), ho = b.closest('[data-l]'), l = ho && ho.dataset.l, i = ho && +ho.dataset.i, sec = b.closest('details') && b.closest('details').dataset.s, snap = JSON.stringify(st), foc;
    if (a === 'add') { d[l].push(l === 'extra' ? { k: '', v: '' } : l === 'skills' ? { a: '', l: '' } : l === 'langs' || l === 'hobbies' ? { a: '', b: '' } : { a: '', b: '', c: '', from: '', to: '', text: '' }); foc = l + '.' + (d[l].length - 1) + (l === 'extra' ? '.k' : '.a'); }
    else if (a === 'del') { var gone = rowUsed(d[l][i]); d[l].splice(i, 1); if (gone) toast('حُذف السطر.', snap); }
    else if (a === 'up' || a === 'dn') { var j = i + (a === 'up' ? -1 : 1), x = d[l][i]; d[l][i] = d[l][j]; d[l][j] = x; }
    else if (a === 'eye') d.hide[sec] = !d.hide[sec];
    else if (a === 'sup' || a === 'sdn') { var o = keys(), n = o.indexOf(sec), m = n + (a === 'sup' ? -1 : 1); o[n] = o[m]; o[m] = sec; d.order = o; d.reordered = true; }
    else if (a === 'cadd') { var id = 'x' + Date.now(); d.custom.push({ id: id, t: '', text: '' }); openS[id] = 1; foc = 'custom.' + (d.custom.length - 1) + '.t'; }
    else if (a === 'cdel') { d.custom = d.custom.filter(function (c) { return c.id !== sec; }); toast('حُذف القسم.', snap); }
    else if (a === 'wipe') { st.ar = blank('ar'); st.en = blank('en'); st.photo = ''; st.ps = { x: 50, y: 30, z: 1 }; st.opt = {}; opts(); toast('مُسحت كل معلوماتك من هذا الجهاز.', snap); }
    form(); later(); if (foc) { var fi = $('form').querySelector('[data-p="' + foc + '"]'); if (fi) fi.focus(); }
  });
  var tt;
  function toast(m, snap) { var t = $('toast'), b = t.lastElementChild; t.firstElementChild.textContent = m; b.hidden = !snap; b.onclick = function () { var s = JSON.parse(snap); for (var k in s) st[k] = s[k]; t.hidden = true; opts(); form(); later(); }; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, snap ? 8000 : 4500); }

  /* photo: shrink on the device, then drag and zoom */
  function crop() {
    var f = $('ph'); if (!f) return;
    f.onchange = function () { var file = f.files[0]; if (!file) return; var u = URL.createObjectURL(file), im = new Image(); im.onload = function () { var s = Math.min(1, 1100 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height); st.photo = c.toDataURL('image/jpeg', .88); st.ps = { x: 50, y: 30, z: 1 }; URL.revokeObjectURL(u); form(); later(); }; im.onerror = function () { toast('تعذّر فتح هذه الصورة. جرّب JPG أو PNG.'); }; im.src = u; };
    if (!st.photo) return;
    var cr = $('cr'), im = cr.firstChild, put = function () { im.style.objectPosition = st.ps.x + '% ' + st.ps.y + '%'; im.style.transformOrigin = st.ps.x + '% ' + st.ps.y + '%'; im.style.transform = 'scale(' + st.ps.z + ')'; }, s = null; put();
    $('pz').oninput = function () { st.ps.z = +this.value; put(); later(); }; $('px').onclick = function () { var sn = JSON.stringify(st); st.photo = ''; form(); later(); toast('حُذفت الصورة.', sn); };
    cr.onpointerdown = function (e) { s = [e.clientX, e.clientY, st.ps.x, st.ps.y]; cr.setPointerCapture(e.pointerId); };
    cr.onpointermove = function (e) { if (!s) return; var c = function (v) { return Math.max(0, Math.min(100, Math.round(v))); }; st.ps.x = c(s[2] - (e.clientX - s[0]) * .9); st.ps.y = c(s[3] - (e.clientY - s[1]) * .9); put(); later(); }; cr.onpointerup = cr.onpointercancel = function () { s = null; };
  }

  /* readiness check for the ATS set */
  function check() {
    var u = $('chk'); if (!u || T.type !== 'ats') return; var d = D(), en = st.lang === 'en', jobs = d.exp.filter(rowUsed), txt = jobs.map(function (x) { return x.text; }).join('\n'), lines = txt.split('\n').filter(function (x) { return x.trim(); }), num = lines.filter(function (x) { return /\d|[٠-٩]/.test(x); }).length, w = d.summary.trim().split(/\s+/).filter(Boolean).length, lim = T.region === 'us' ? 1 : T.region === 'au' ? 3 : 2, e = empty(d);
    var all = JSON.stringify([d.name, d.title, d.summary, d.exp, d.edu, d.skills]), ar = /[\u0600-\u06FF]/.test(all);
    var C = [[d.name && d.title, 'الاسم والمسمى الوظيفي موجودان', 'اكتب اسمك والمسمى الوظيفي المطلوب في الإعلان'], [d.phone && /.+@.+\..+/.test(d.email), 'الهاتف والبريد موجودان', 'أضف رقم هاتف وبريداً صحيحاً'], [w >= 20 && w <= 90, 'النبذة بطول مناسب', w > 90 ? 'النبذة طويلة (' + w + ' كلمة). اجعلها أقل من 90' : 'اكتب نبذة من 20 كلمة على الأقل'], [jobs.length && jobs.every(function (x) { return x.from && x.to; }), 'كل خبرة لها تاريخ بداية ونهاية', 'أضف تاريخ البداية والنهاية لكل خبرة'], [num >= 2, 'إنجازاتك فيها أرقام', 'اذكر أرقاماً في نقطتين على الأقل (نسبة، مبلغ، عدد)'], [d.edu.some(rowUsed), 'التعليم موجود', 'أضف مؤهلك الدراسي'], [d.skills.filter(rowUsed).length >= 5, 'المهارات كافية', 'أضف 5 مهارات أو أكثر، بنفس كلمات إعلان الوظيفة'], [!e && pagesN <= lim, 'الطول مناسب', e ? 'الطول يُحسب بعد التعبئة' : 'السيرة ' + pagesN + ' صفحات، والمعتاد في ' + T.regionN + ' ' + (lim === 1 ? 'صفحة واحدة لأغلب المتقدمين' : lim + ' كحد أعلى') + '. جرّب «صفحة واحدة» أو اختصر']];
    if (en) C.push([!ar && !e, 'النص كله بالإنجليزية', e ? 'اكتب النص بالإنجليزية' : 'في النص كلمات عربية داخل سيرة إنجليزية']);
    var ok = C.filter(function (c) { return c[0]; }).length; $('chN').textContent = ok + ' من ' + C.length;
    u.innerHTML = C.map(function (c) { return '<li class="' + (c[0] ? 'ok' : '') + '">' + (c[0] ? OK : NO) + '<span>' + (c[0] ? c[1] : c[2]) + '</span></li>'; }).join('');
  }

  /* ── output ── */
  document.querySelector('.out').onclick = async function (e) {
    var b = e.target.closest('[data-out]'); if (!b || b.disabled) return; var d = D();
    if (empty(d) || !d.name) { toast('اكتب اسمك ومعلوماتك أولاً، ثم نزّل السيرة.'); document.querySelector('.mtabs button').click(); var n = $('form').querySelector('[data-p=name]'); n.closest('details').open = true; n.focus(); return; }
    var t = T, o = opt(), bs = [].slice.call(this.children), lab = b.textContent, box = document.createElement('div'); bs.forEach(function (x) { x.disabled = true; }); b.textContent = 'جارٍ التجهيز…';
    try {
      // a clean, unscaled copy: what is measured is what is exported
      await fonts(t, o); box.style.cssText = 'position:absolute;left:0;top:0;width:' + t.w + 'px;height:0;overflow:hidden;direction:ltr'; box.setAttribute('aria-hidden', 'true'); document.body.appendChild(box); CV.render(box, data(), t, o);
      var pages = [].slice.call(box.children), fams = CV.fontsOf(t, o), nm = (d.name + (st.lang === 'en' ? ' CV' : ' سيرة ذاتية')).replace(/[^\w\u0600-\u06FF -]+/g, '').trim();
      if (b.dataset.out === 'print') { document.body.classList.add('cvprint'); await CVOut.print(pages, t); }
      else if (b.dataset.out === 'pdf') { CVOut.save(await CVOut.pdf(pages, t, fams, { title: nm, author: d.name, lang: st.lang, ps: st.ps }), nm + '.pdf'); toast('نُزّل ملف PDF.'); }
      else { var im = await CVOut.images(pages, t, fams); for (var i = 0; i < im.length; i++) { CVOut.save(im[i], nm + (im.length > 1 ? ' ' + (i + 1) : '') + '.png'); if (i < im.length - 1) await new Promise(function (r) { setTimeout(r, 500); }); } toast(im.length > 1 ? 'نُزّلت ' + im.length + ' صور، صورة لكل صفحة.' : 'نُزّلت الصورة.'); }
    } catch (x) { console.error(x); toast('تعذّر تجهيز الملف. تأكد من الاتصال وحاول مرة أخرى، أو استخدم «طباعة» ثم «حفظ كـ PDF».'); }
    box.remove(); b.textContent = lab; bs.forEach(function (x) { x.disabled = false; });
  };

  $('nAll').textContent = LIST.length;
  route();
  if (arrived) toast('أضفنا اسمك وإيميلك وشهادتك الجديدة. اختر نموذجاً وكمّل الباقي.');
})();
