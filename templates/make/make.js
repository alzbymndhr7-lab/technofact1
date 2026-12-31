/* Fill-and-download builders: CV, invoice, quotation. Form -> live A4 preview -> Word (.docx) or print to PDF. */
(function () {
  var TYPE = window.MK_TYPE, $ = function (i) { return document.getElementById(i); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var AR = /[\u0600-\u06FF]/;
  var ACC = { navy: ['#1F2A44', '1F2A44'], blue: ['#1F4E9C', '1F4E9C'], teal: ['#0F766E', '0F766E'], plum: ['#6D3DF0', '6D3DF0'], brick: ['#B4441E', 'B4441E'] };

  // ---------------- schemas ----------------
  var S = {
    cv: { title: 'السيرة الذاتية', file: 'سيرة-ذاتية', fields: [
      ['h', 'بياناتك'], ['name', 'الاسم الكامل', 'أحمد محمد العلي'], ['job', 'المسمى الوظيفي', 'محاسب'], ['phone', 'الهاتف', '+962 7X XXX XXXX'], ['email', 'البريد الإلكتروني', 'name@email.com'], ['city', 'المدينة', 'عمّان، الأردن'], ['link', 'رابط (لينكدإن أو موقع) اختياري', ''],
      ['summary', 'نبذة مختصرة (3 أسطر)', 'محاسب بخبرة 5 سنوات في الشركات التجارية، أتقن إعداد القوائم المالية والتسويات البنكية، وأبحث عن فرصة في شركة متوسطة الحجم.', 'area'],
      ['h', 'الخبرات'], ['exp', 'خبرة', [['role', 'المسمى'], ['org', 'الجهة'], ['when', 'الفترة'], ['pts', 'الإنجازات (كل سطر نقطة)', 'area']], [{ role: 'محاسب أول', org: 'شركة النور للتجارة', when: '2023 - الآن', pts: 'إعداد القوائم المالية الشهرية لـ 3 فروع\nخفّضت وقت إقفال الشهر من 10 أيام إلى 5' }], 'rep'],
      ['h', 'التعليم'], ['edu', 'مؤهل', [['deg', 'الشهادة'], ['school', 'الجامعة أو المعهد'], ['when', 'السنة والتقدير']], [{ deg: 'بكالوريوس محاسبة', school: 'الجامعة الأردنية', when: '2020 · جيد جداً' }], 'rep'],
      ['h', 'المهارات واللغات'], ['skills', 'المهارات (كل سطر مهارة)', 'الإكسل المتقدم\nبرامج المحاسبة\nإعداد التقارير', 'area'], ['langs', 'اللغات', 'العربية: اللغة الأم\nالإنجليزية: جيد جداً', 'area'], ['courses', 'الدورات والشهادات (اختياري)', '', 'area']
    ] },
    invoice: { title: 'فاتورة', file: 'فاتورة', money: true, fields: [
      ['h', 'بيانات منشأتك'], ['seller', 'اسم المنشأة', 'اسم شركتك'], ['sinfo', 'العنوان والهاتف', 'عمّان · 07X XXX XXXX'], ['tax', 'الرقم الضريبي (اختياري)', ''],
      ['h', 'العميل والفاتورة'], ['client', 'اسم العميل', ''], ['cinfo', 'عنوان العميل أو هاتفه', ''], ['no', 'رقم الفاتورة', 'INV-0001'], ['date', 'التاريخ', '', 'date'], ['due', 'تاريخ الاستحقاق (اختياري)', '', 'date'],
      ['cur', 'العملة', 'د.أ', 'sel', ['د.أ', 'ر.س', 'د.إ', 'د.ك', 'ر.ق', 'د.ب', 'ر.ع', 'ج.م', 'د.ع', '$', '€']], ['vat', 'الضريبة %', '16', 'num'], ['disc', 'الخصم (مبلغ)', '0', 'num'],
      ['h', 'الأصناف'], ['items', 'صنف', [['d', 'الوصف'], ['q', 'الكمية', 'num'], ['p', 'سعر الوحدة', 'num']], [{ d: 'تصميم موقع إلكتروني', q: '1', p: '350' }], 'rep'],
      ['h', 'ملاحظات'], ['notes', 'طريقة الدفع أو ملاحظة', 'الدفع تحويل بنكي أو كليك. شكراً لتعاملكم معنا.', 'area']
    ] },
    quote: { title: 'عرض سعر', file: 'عرض-سعر', money: true, fields: [
      ['h', 'بيانات منشأتك'], ['seller', 'اسم المنشأة', 'اسم شركتك'], ['sinfo', 'العنوان والهاتف', 'عمّان · 07X XXX XXXX'],
      ['h', 'العميل والعرض'], ['client', 'مقدّم إلى', ''], ['cinfo', 'عنوان العميل أو هاتفه', ''], ['no', 'رقم العرض', 'Q-2027-001'], ['date', 'التاريخ', '', 'date'], ['valid', 'صالح لمدة (يوماً)', '30', 'num'],
      ['cur', 'العملة', 'د.أ', 'sel', ['د.أ', 'ر.س', 'د.إ', 'د.ك', 'ر.ق', 'د.ب', 'ر.ع', 'ج.م', 'د.ع', '$', '€']], ['vat', 'الضريبة %', '16', 'num'], ['disc', 'الخصم (مبلغ)', '0', 'num'],
      ['h', 'البنود'], ['items', 'بند', [['d', 'الوصف'], ['q', 'الكمية', 'num'], ['p', 'السعر', 'num']], [{ d: 'تصميم موقع تعريفي (5 صفحات)', q: '1', p: '350' }, { d: 'استضافة ودومين لسنة', q: '1', p: '60' }], 'rep'],
      ['h', 'الشروط'], ['terms', 'الشروط (كل سطر شرط)', 'دفعة أولى 50% عند الموافقة، والباقي عند التسليم\nمدة التنفيذ 14 يوم عمل من استلام المحتوى\nيشمل العرض تعديلين مجانيين بعد التسليم', 'area']
    ] }
  }[TYPE];

  // ---------------- form ----------------
  var KEY = 'tf-make-' + TYPE, data = {};
  try { data = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}
  var today = new Date().toISOString().slice(0, 10);
  S.fields.forEach(function (f) { if (f[0] === 'h') return; if (!(f[0] in data)) data[f[0]] = f[3] === 'date' ? (f[0] === 'date' ? today : '') : (f[4] === 'rep' ? JSON.parse(JSON.stringify(f[3])) : f[2]); });
  if (!data.acc) data.acc = TYPE === 'cv' ? 'blue' : TYPE === 'invoice' ? 'navy' : 'brick';
  function inp(k, label, val, kind, opts, attrs) {
    attrs = attrs || '';
    if (kind === 'area') return '<label class="w">' + label + '<textarea data-k="' + k + '"' + attrs + '>' + esc(val) + '</textarea></label>';
    if (kind === 'sel') return '<label>' + label + '<select data-k="' + k + '"' + attrs + '>' + opts.map(function (o) { return '<option' + (o === val ? ' selected' : '') + '>' + o + '</option>'; }).join('') + '</select></label>';
    return '<label>' + label + '<input data-k="' + k + '"' + attrs + ' value="' + esc(val) + '"' + (kind === 'num' ? ' inputmode="decimal" dir="ltr"' : kind === 'date' ? ' type="date"' : '') + '></label>';
  }
  function form() {
    var h = '<div class="acc" role="radiogroup" aria-label="لون التصميم">' + Object.keys(ACC).map(function (k) { return '<button type="button" data-acc="' + k + '" aria-pressed="' + (data.acc === k) + '" style="background:' + ACC[k][0] + '" aria-label="لون ' + k + '"></button>'; }).join('') + '</div>';
    S.fields.forEach(function (f) {
      if (f[0] === 'h') { h += '<h3>' + f[1] + '</h3>'; return; }
      if (f[4] === 'rep') {
        h += '<div class="rep" data-rep="' + f[0] + '">' + data[f[0]].map(function (row, i) {
          return '<fieldset><legend>' + f[1] + ' ' + (i + 1) + '<button type="button" class="rm" data-rm="' + f[0] + ':' + i + '" aria-label="حذف ' + f[1] + ' ' + (i + 1) + '">✕</button></legend>' +
            f[2].map(function (c) { return inp(f[0] + ':' + i + ':' + c[0], c[1], row[c[0]] || '', c[2]); }).join('') + '</fieldset>';
        }).join('') + '<button type="button" class="ln add" data-add="' + f[0] + '">+ أضف ' + f[1] + '</button></div>';
        return;
      }
      h += inp(f[0], f[1], data[f[0]], f[3], f[4]);
    });
    $('mkF').innerHTML = h;
  }
  function setVal(k, v) { var p = k.split(':'); if (p.length === 3) data[p[0]][+p[1]][p[2]] = v; else data[k] = v; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {} }
  $('mkF').addEventListener('input', function (e) { var k = e.target.dataset.k; if (!k) return; setVal(k, e.target.value); save(); preview(); });
  $('mkF').addEventListener('click', function (e) {
    var a = e.target.closest('[data-add]'), r = e.target.closest('[data-rm]'), c = e.target.closest('[data-acc]');
    if (a) { var f = S.fields.find(function (x) { return x[0] === a.dataset.add; }); var o = {}; f[2].forEach(function (c2) { o[c2[0]] = ''; }); data[f[0]].push(o); save(); form(); preview(); var fs = $('mkF').querySelectorAll('[data-rep="' + f[0] + '"] fieldset'); var last = fs[fs.length - 1]; if (last) last.querySelector('input,textarea').focus(); }
    if (r) { var p = r.dataset.rm.split(':'); data[p[0]].splice(+p[1], 1); save(); form(); preview(); }
    if (c) { data.acc = c.dataset.acc; save(); form(); preview(); }
  });
  $('mkReset').onclick = function () { if (!confirm('مسح كل البيانات والبدء من جديد؟')) return; try { localStorage.removeItem(KEY); } catch (e) {} location.reload(); };

  // ---------------- money ----------------
  var nf = function (v) { var n = parseFloat(String(v).replace(/[^\d.\-٠-٩]/g, '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })); return isFinite(n) ? n : 0; };
  var money = function (v) { return (Math.round(v * 100) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); };
  function totals() {
    var rows = (data.items || []).filter(function (r) { return r.d || nf(r.q) || nf(r.p); }).map(function (r) { return { d: r.d, q: nf(r.q), p: nf(r.p), t: nf(r.q) * nf(r.p) }; });
    var sub = rows.reduce(function (a, r) { return a + r.t; }, 0), disc = nf(data.disc), vat = (sub - disc) * nf(data.vat) / 100;
    return { rows: rows, sub: sub, disc: disc, vat: vat, total: sub - disc + vat };
  }
  var lines = function (s) { return String(s || '').split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean); };
  var fmtDate = function (s) { return s ? s.replace(/-/g, '/') : ''; };
  var addDays = function (s, n) { if (!s) return ''; var d = new Date(s); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };

  // ---------------- HTML preview ----------------
  function preview() {
    var a = ACC[data.acc][0], h = '';
    if (TYPE === 'cv') {
      h += '<div class="cv-h" style="border-color:' + a + '"><h1>' + esc(data.name) + '</h1><p class="sub" style="color:' + a + '">' + esc(data.job) + '</p><p class="mut">' + [data.city, data.phone, data.email, data.link].filter(Boolean).map(function (x) { return '<bdi>' + esc(x) + '</bdi>'; }).join('  ·  ') + '</p></div>';
      var sec = function (t, body) { return body ? '<h2 style="color:' + a + '">' + t + '</h2>' + body : ''; };
      h += sec('نبذة مختصرة', data.summary ? '<p>' + esc(data.summary) + '</p>' : '');
      h += sec('الخبرات العملية', data.exp.filter(function (x) { return x.role || x.org; }).map(function (x) { return '<div class="it"><p><b>' + esc(x.role) + '</b>' + (x.org ? '  ·  ' + esc(x.org) : '') + '</p><p class="mut sm">' + esc(x.when) + '</p><ul>' + lines(x.pts).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul></div>'; }).join(''));
      h += sec('التعليم', data.edu.filter(function (x) { return x.deg || x.school; }).map(function (x) { return '<div class="it"><p><b>' + esc(x.deg) + '</b>' + (x.school ? '  ·  ' + esc(x.school) : '') + '</p><p class="mut sm">' + esc(x.when) + '</p></div>'; }).join(''));
      var sk = lines(data.skills); h += sec('المهارات', sk.length ? '<ul class="two">' + sk.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '');
      var lg = lines(data.langs); h += sec('اللغات', lg.length ? '<ul class="two">' + lg.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '');
      var cs = lines(data.courses); h += sec('الدورات والشهادات', cs.length ? '<ul>' + cs.map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>' : '');
    } else {
      var T = totals(), cur = data.cur, inv = TYPE === 'invoice';
      h += '<div class="iv-h"><div><h1>' + esc(data.seller) + '</h1><p class="mut sm">' + esc(data.sinfo) + (data.tax ? '<br>الرقم الضريبي: <bdi>' + esc(data.tax) + '</bdi>' : '') + '</p></div><div class="iv-t"><b style="color:' + a + '">' + S.title + '</b><p class="mut sm">' + (inv ? 'رقم الفاتورة' : 'رقم العرض') + ': <bdi>' + esc(data.no) + '</bdi><br>التاريخ: <bdi>' + fmtDate(data.date) + '</bdi>' + (inv && data.due ? '<br>الاستحقاق: <bdi>' + fmtDate(data.due) + '</bdi>' : '') + (!inv && data.valid ? '<br>صالح حتى: <bdi>' + fmtDate(addDays(data.date, nf(data.valid))) + '</bdi>' : '') + '</p></div></div>';
      h += '<div class="bar" style="background:' + a + '"></div>';
      h += '<p class="mut sm" style="margin:14px 0 0">' + (inv ? 'فاتورة إلى' : 'مقدّم إلى') + '</p><p style="margin:0"><b>' + (esc(data.client) || '........................') + '</b></p><p class="mut sm" style="margin:0 0 14px">' + esc(data.cinfo) + '</p>';
      h += '<table class="tb"><thead><tr style="background:' + a + '"><th>#</th><th>الوصف</th><th>الكمية</th><th>السعر</th><th>المجموع</th></tr></thead><tbody>' + T.rows.map(function (r, i) { return '<tr><td>' + (i + 1) + '</td><td class="d">' + esc(r.d) + '</td><td>' + r.q + '</td><td>' + money(r.p) + '</td><td>' + money(r.t) + '</td></tr>'; }).join('') + (T.rows.length ? '' : '<tr><td colspan="5" class="mut">أضف صنفاً من النموذج</td></tr>') + '</tbody></table>';
      h += '<table class="tot"><tr><td>المجموع الفرعي</td><td>' + money(T.sub) + ' ' + cur + '</td></tr>' + (T.disc ? '<tr><td>الخصم</td><td>-' + money(T.disc) + ' ' + cur + '</td></tr>' : '') + (nf(data.vat) ? '<tr><td>الضريبة ' + nf(data.vat) + '%</td><td>' + money(T.vat) + ' ' + cur + '</td></tr>' : '') + '<tr class="g" style="background:' + a + '"><td>الإجمالي' + (inv ? ' المستحق' : '') + '</td><td>' + money(T.total) + ' ' + cur + '</td></tr></table>';
      if (inv && data.notes) h += '<p class="mut sm" style="margin-top:26px">' + esc(data.notes) + '</p>';
      if (!inv && lines(data.terms).length) h += '<h2 style="color:' + a + '">الشروط</h2><ul>' + lines(data.terms).map(function (l) { return '<li>' + esc(l) + '</li>'; }).join('') + '</ul>';
    }
    $('page').innerHTML = h;
    fit();
  }
  function fit() { var w = $('stage').clientWidth, s = Math.min(1, w / 794); $('page').style.transform = 'scale(' + s + ')'; $('stage').style.height = ($('page').offsetHeight * s) + 'px'; }
  addEventListener('resize', fit);

  // ---------------- DOCX ----------------
  var X = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, ''); };
  function R(t, o) { o = o || {}; var ar = AR.test(t); return '<w:r><w:rPr>' + (o.b ? '<w:b/><w:bCs/>' : '') + (o.c ? '<w:color w:val="' + o.c + '"/>' : '') + '<w:sz w:val="' + Math.round((o.sz || 11) * 2) + '"/><w:szCs w:val="' + Math.round((o.sz || 11) * 2) + '"/>' + (ar ? '<w:rtl/>' : '') + '</w:rPr><w:t xml:space="preserve">' + X(t) + '</w:t></w:r>'; }
  function P(runs, o) { o = o || {}; if (typeof runs === 'string') runs = [[runs, o]]; return '<w:p><w:pPr>' + (o.bd ? '<w:pBdr><w:bottom w:val="single" w:sz="' + (o.bdsz || 12) + '" w:space="4" w:color="' + o.bd + '"/></w:pBdr>' : '') + '<w:bidi/><w:spacing w:before="' + Math.round((o.before || 0) * 20) + '" w:after="' + Math.round((o.after == null ? 4 : o.after) * 20) + '"/>' + (o.al === 'c' ? '<w:jc w:val="center"/>' : '') + '</w:pPr>' + runs.map(function (r) { return R(r[0], r[1] || o); }).join('') + '</w:p>'; }
  function cell(content, w, o) { o = o || {}; return '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (o.span ? '<w:gridSpan w:val="' + o.span + '"/>' : '') + (o.fill ? '<w:shd w:val="clear" w:color="auto" w:fill="' + o.fill + '"/>' : '') + '<w:vAlign w:val="center"/></w:tcPr>' + (content || P('')) + '</w:tc>'; }
  function table(rows, widths, o) {
    o = o || {}; var bd = o.border === false ? 'nil' : 'single', col = o.bc || 'D5D9E3';
    return '<w:tbl><w:tblPr><w:bidiVisual/><w:tblW w:w="' + widths.reduce(function (a, b) { return a + b; }, 0) + '" w:type="dxa"/>' + (o.jc ? '<w:jc w:val="' + o.jc + '"/>' : '') + '<w:tblBorders>' + ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (s) { return '<w:' + s + ' w:val="' + bd + '" w:sz="4" w:space="0" w:color="' + col + '"/>'; }).join('') + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>' + rows.map(function (r) { return '<w:tr>' + r + '</w:tr>'; }).join('') + '</w:tbl>';
  }
  function docxBody() {
    var a = ACC[data.acc][1], M = '6B7280', b = '';
    if (TYPE === 'cv') {
      b += P([[data.name || '', { sz: 26, b: true, c: '1F2A44' }]], { after: 0 }) + P([[data.job || '', { sz: 13, c: a }]], { after: 2 }) + P([[[data.city, data.phone, data.email, data.link].filter(Boolean).join('  ·  '), { sz: 9.5, c: M }]], { after: 10, bd: a });
      var sec = function (t) { return P([[t, { sz: 13, b: true, c: a }]], { before: 10, after: 4, bd: 'D5D9E3', bdsz: 6 }); };
      if (data.summary) b += sec('نبذة مختصرة') + P(data.summary, { sz: 10.5 });
      var ex = data.exp.filter(function (x) { return x.role || x.org; }); if (ex.length) { b += sec('الخبرات العملية'); ex.forEach(function (x) { b += P([[x.role || '', { sz: 11.5, b: true, c: '1F2A44' }], [x.org ? '  ·  ' + x.org : '', { sz: 11 }]], { before: 4, after: 0 }) + P([[x.when || '', { sz: 9.5, c: M }]], { after: 2 }); lines(x.pts).forEach(function (l) { b += P('•  ' + l, { sz: 10.5, after: 1 }); }); }); }
      var ed = data.edu.filter(function (x) { return x.deg || x.school; }); if (ed.length) { b += sec('التعليم'); ed.forEach(function (x) { b += P([[x.deg || '', { sz: 11.5, b: true, c: '1F2A44' }], [x.school ? '  ·  ' + x.school : '', { sz: 11 }]], { after: 0 }) + P([[x.when || '', { sz: 9.5, c: M }]], { after: 4 }); }); }
      [['المهارات', data.skills], ['اللغات', data.langs], ['الدورات والشهادات', data.courses]].forEach(function (s) { var l = lines(s[1]); if (!l.length) return; b += sec(s[0]); var rows = []; for (var i = 0; i < l.length; i += 2) rows.push(cell(P('•  ' + l[i], { sz: 10.5, after: 0 }), 4800) + cell(l[i + 1] ? P('•  ' + l[i + 1], { sz: 10.5, after: 0 }) : P(''), 4800)); b += table(rows, [4800, 4800], { border: false }); });
    } else {
      var T = totals(), cur = data.cur, inv = TYPE === 'invoice';
      var meta = [[(inv ? 'رقم الفاتورة: ' : 'رقم العرض: ') + (data.no || '')], ['التاريخ: ' + fmtDate(data.date)]];
      if (inv && data.due) meta.push(['الاستحقاق: ' + fmtDate(data.due)]); if (!inv && data.valid) meta.push(['صالح حتى: ' + fmtDate(addDays(data.date, nf(data.valid)))]);
      b += table([cell(P([[data.seller || '', { sz: 18, b: true, c: '1F2A44' }]], { after: 2 }) + P([[data.sinfo || '', { sz: 9.5, c: M }]], { after: 0 }) + (data.tax ? P([['الرقم الضريبي: ' + data.tax, { sz: 9.5, c: M }]], { after: 0 }) : ''), 6000) + cell(P([[S.title, { sz: 22, b: true, c: a }]], { after: 2 }) + meta.map(function (m) { return P([[m[0], { sz: 9.5, c: M }]], { after: 0 }); }).join(''), 3600)], [6000, 3600], { border: false });
      b += P('', { bd: a, bdsz: 18, after: 8 });
      b += P([[inv ? 'فاتورة إلى' : 'مقدّم إلى', { sz: 10, b: true, c: M }]], { after: 0 }) + P([[data.client || '........................', { sz: 13, b: true }]], { after: 0 }) + P([[data.cinfo || '', { sz: 10, c: M }]], { after: 10 });
      var W = [600, 4800, 1100, 1500, 1600], rows = [['#', 'الوصف', 'الكمية', 'السعر', 'المجموع'].map(function (h, i) { return cell(P([[h, { sz: 10.5, b: true, c: 'FFFFFF' }]], { al: 'c', after: 0 }), W[i], { fill: a }); }).join('')];
      T.rows.forEach(function (r, i) { var z = i % 2 ? 'F7F7F9' : null; rows.push(cell(P(String(i + 1), { al: 'c', after: 0, sz: 10.5 }), W[0], { fill: z }) + cell(P([[r.d || '', { sz: 10.5, b: true }]], { after: 0 }), W[1], { fill: z }) + cell(P(String(r.q), { al: 'c', after: 0, sz: 10.5 }), W[2], { fill: z }) + cell(P(money(r.p), { al: 'c', after: 0, sz: 10.5 }), W[3], { fill: z }) + cell(P(money(r.t), { al: 'c', after: 0, sz: 10.5 }), W[4], { fill: z })); });
      b += table(rows, W) + P('', { after: 4 });
      var tr = [['المجموع الفرعي', money(T.sub) + ' ' + cur]]; if (T.disc) tr.push(['الخصم', '-' + money(T.disc) + ' ' + cur]); if (nf(data.vat)) tr.push(['الضريبة ' + nf(data.vat) + '%', money(T.vat) + ' ' + cur]); tr.push([inv ? 'الإجمالي المستحق' : 'الإجمالي', money(T.total) + ' ' + cur]);
      b += table(tr.map(function (t, i) { var last = i === tr.length - 1, o = { sz: last ? 12 : 11, b: true, c: last ? 'FFFFFF' : '1F2A44' }; return cell(P([[t[0], o]], { after: 0 }), 2600, { fill: last ? a : null }) + cell(P([[t[1], o]], { al: 'c', after: 0 }), 2200, { fill: last ? a : null }); }), [2600, 2200], { border: false, jc: 'left' });
      if (inv && data.notes) b += P([[data.notes, { sz: 10, c: M }]], { before: 16 });
      var tm = lines(data.terms); if (!inv && tm.length) { b += P([['الشروط', { sz: 12, b: true, c: a }]], { before: 14, after: 4 }); tm.forEach(function (l) { b += P('•  ' + l, { sz: 10.5, after: 2 }); }); }
    }
    return b;
  }
  function docx() {
    var enc = function (s) { return new TextEncoder().encode(s); };
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>' + docxBody() + '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1020" w:header="567" w:footer="567" w:gutter="0"/><w:bidi/></w:sectPr></w:body></w:document>';
    return tinyZip([
      { name: '[Content_Types].xml', data: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>') },
      { name: '_rels/.rels', data: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>') },
      { name: 'word/_rels/document.xml.rels', data: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>') },
      { name: 'word/styles.xml', data: enc('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial" w:eastAsia="Arial"/><w:color w:val="26262E"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US" w:bidi="ar-SA"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="80" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>') },
      { name: 'word/document.xml', data: enc(doc) }
    ]);
  }
  function fname() { var base = (TYPE === 'cv' ? data.name : data.client || data.no) || ''; base = base.replace(/[\\/:*?"<>|]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40); return S.file + (base ? '-' + base : ''); }
  var API = 'https://abacus.jasoncameron.dev/hit/tf-alzbymndhr7-templates/';
  $('mkWord').onclick = function () { var u = URL.createObjectURL(docx()), a = document.createElement('a'); a.href = u; a.download = fname() + '.docx'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); fetch(API + 'make-' + TYPE + '-docx').catch(function () {}); };
  $('mkPdf').onclick = function () { var t = document.title; document.title = fname(); window.print(); document.title = t; fetch(API + 'make-' + TYPE + '-pdf').catch(function () {}); };
  window.MK = { docx: docx, data: data };
  form(); preview();
})();
