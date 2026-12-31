/* Templates gallery: shared by templates/ and templates/c/<collection>/ */
(function () {
  var B = window.TF_BASE || '', VIEW = window.TF_VIEW || {};
  var D = window.TF_TEMPLATES || [], FIELDS = window.TF_FIELDS || {}, COLLS = window.TF_COLLS || [];
  var $ = function (i) { return document.getElementById(i); };
  var TY = { pptx: ['بوربوينت', 'PowerPoint'], docx: ['وورد', 'Word'], xlsx: ['إكسل', 'Excel'], pdf: ['للطباعة', 'PDF'], form: ['نماذج ورقية', 'PDF'] };
  var API = 'https://abacus.jasoncameron.dev', NS = 'tf-alzbymndhr7-templates';
  var STATS = 'https://raw.githubusercontent.com/alzbymndhr7-lab/technofact1/stats-data/templates.json';
  var EYE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var DL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>';
  var HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5c-2.2 4.6-9.2 9-9.2 9z"/></svg>';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var num = function (n) { return n == null ? '–' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'K' : String(n); };
  var kb = function (b) { return b > 1048576 ? (b / 1048576).toFixed(1) + ' م.ب' : Math.max(1, Math.round(b / 1024)) + ' ك.ب'; };
  var norm = function (s) { return String(s).toLowerCase().replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[\u064B-\u0652]/g, ''); };
  D.forEach(function (t, i) { t._i = i; });
  var C = {}; // id -> {v,d}

  // ---------- favourites ----------
  var FAV = {}; try { FAV = JSON.parse(localStorage.getItem('tf-tpl-fav') || '{}') || {}; } catch (e) {}
  function saveFav() { try { localStorage.setItem('tf-tpl-fav', JSON.stringify(FAV)); } catch (e) {} var n = Object.keys(FAV).length; var b = $('favT'); if (b) b.querySelector('b').textContent = n; }

  // ---------- counters ----------
  function call(kind, key) { return fetch(API + '/' + kind + '/' + NS + '/' + key).then(function (r) { return r.ok ? r.json() : { value: 0 }; }).then(function (j) { return +j.value || 0; }).catch(function () { return null; }); }
  function stat(id) { var c = C[id] || {}; return '<span title="مشاهدات">' + EYE + '<b>' + num(c.v) + '</b> مشاهدة</span><span title="تنزيلات">' + DL + '<b>' + num(c.d) + '</b> تنزيل</span>'; }
  function paint(id) { document.querySelectorAll('[data-st="' + id + '"]').forEach(function (el) { el.innerHTML = stat(id); }); }
  var seen = {}; try { seen = JSON.parse(sessionStorage.getItem('tf-tpl-seen') || '{}'); } catch (e) {}
  function bump(kind, id) { call('hit', kind + '-' + id).then(function (v) { if (v == null) return; C[id] = C[id] || { v: 0, d: 0 }; C[id][kind] = v; paint(id); }); }
  window.TFT = { bump: bump, seen: seen };

  // ---------- controls ----------
  var cur = VIEW.type || 'all', coll = VIEW.coll || '', field = '', sort = 'pick', favOnly = false;
  var pool = coll ? D.filter(function (t) { return (t.colls || []).indexOf(coll) >= 0; }) : D;
  var counts = {}; pool.forEach(function (t) { counts[t.type] = (counts[t.type] || 0) + 1; });
  if ($('fl')) {
    $('fl').innerHTML = [['all', 'الكل']].concat(Object.keys(TY).filter(function (k) { return counts[k]; }).map(function (k) { return [k, TY[k][0]]; })).map(function (f) {
      var n = f[0] === 'all' ? pool.length : counts[f[0]];
      return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (f[0] === cur) + '">' + f[1] + '<small>' + n + '</small></button>'; }).join('');
    $('fl').onclick = function (e) { var b = e.target.closest('button'); if (!b) return; cur = b.dataset.f; this.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); mode(); draw(); };
  }
  var SECS = []; pool.forEach(function (t) { if (t.type === 'form' && SECS.indexOf(t.cat) < 0) SECS.push(t.cat); });
  if ($('sec')) { $('sec').innerHTML = '<option value="">كل الأقسام (' + SECS.length + ')</option>' + SECS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join(''); $('sec').onchange = draw; }
  if ($('field')) {
    var fc = {}; pool.forEach(function (t) { fc[t.field] = (fc[t.field] || 0) + 1; });
    $('field').innerHTML = '<option value="">كل المجالات</option>' + Object.keys(FIELDS).filter(function (k) { return fc[k]; }).map(function (k) { return '<option value="' + k + '">' + FIELDS[k] + ' (' + fc[k] + ')</option>'; }).join('');
    $('field').onchange = function () { field = this.value; draw(); };
  }
  if ($('sort')) $('sort').onchange = function () { sort = this.value; draw(); };
  if ($('favT')) $('favT').onclick = function () { favOnly = !favOnly; this.setAttribute('aria-pressed', favOnly); draw(); };
  if ($('q')) $('q').oninput = draw;
  function mode() { if ($('sec')) { $('sec').hidden = cur !== 'form'; if (cur !== 'form') $('sec').value = ''; } if ($('fb')) $('fb').hidden = cur !== 'form'; }
  saveFav();

  // ---------- grid ----------
  function card(t) {
    return '<article class="tp"><div class="st" data-st="' + t.id + '">' + stat(t.id) + '</div>' +
      '<button class="hrt" type="button" data-fav="' + t.id + '" aria-pressed="' + !!FAV[t.id] + '" aria-label="أضف إلى قوالبي: ' + esc(t.title) + '">' + HEART + '</button>' +
      '<button class="pic' + (t.type === 'form' ? ' f' : '') + '" type="button" data-open="' + t.id + '" aria-label="معاينة ' + esc(t.title) + '"><img src="' + B + 'img/' + t.id + '-1.webp" alt="" loading="lazy">' + (t.type === 'pptx' ? '<em>' + t.slides + ' شرائح</em>' : '') + '</button>' +
      '<h3><a href="' + B + 't/' + t.id + '/">' + esc(t.title) + '</a></h3><p>' + esc(t.type === 'form' ? t.cat : t.desc) + '</p>' +
      '<div class="ft"><span class="ty ' + t.type + '">' + (t.type === 'form' ? '<bdi>' + t.code + '</bdi> · PDF' : TY[t.type][0] + ' · <bdi>.' + t.type + '</bdi>') + '</span>' +
      (t.type === 'form' ? '<a class="ln" href="' + B + 'paper/#' + t.code + '">عدّل واطبع</a>' : '<small>' + kb(t.size) + '</small>') +
      '<a class="dl" href="' + B + t.file + '" download="' + esc(t.name || '') + '" data-dl="' + t.id + '">' + DL + 'تنزيل</a></div></article>';
  }
  var sortFn = {
    pick: function (a, b) { return a._i - b._i; },
    new: function (a, b) { return b._i - a._i; },
    dl: function (a, b) { return ((C[b.id] || {}).d || 0) - ((C[a.id] || {}).d || 0) || a._i - b._i; },
    v: function (a, b) { return ((C[b.id] || {}).v || 0) - ((C[a.id] || {}).v || 0) || a._i - b._i; },
    az: function (a, b) { return a.title.localeCompare(b.title, 'ar'); }
  };
  var LIMIT = 120, shown = LIMIT;
  function list() {
    var w = $('q') ? norm($('q').value.trim()).split(/\s+/).filter(Boolean) : [], sec = $('sec') ? $('sec').value : '';
    return pool.filter(function (t) {
      if (cur !== 'all' && t.type !== cur) return false;
      if (sec && t.cat !== sec) return false;
      if (field && t.field !== field) return false;
      if (favOnly && !FAV[t.id]) return false;
      var h = norm(t.title + ' ' + t.desc + ' ' + t.cat + ' ' + (t.code || '') + ' ' + (FIELDS[t.field] || '') + ' ' + TY[t.type].join(' '));
      return w.every(function (x) { return h.indexOf(x) >= 0; });
    }).sort(sortFn[sort]);
  }
  function draw(more) {
    if (!$('grid')) return;
    if (!more) shown = LIMIT;
    var L = list(), part = L.slice(0, shown);
    $('grid').innerHTML = part.map(card).join('') || '<p class="none">' + (favOnly ? 'لم تحفظ قوالب بعد. اضغط القلب على أي قالب ليظهر هنا.' : 'لا توجد قوالب بهذا الاسم. جرّب كلمة أخرى، أو اطلب القالب من الأسفل.') + '</p>';
    if ($('more')) { $('more').hidden = L.length <= shown; $('more').textContent = 'اعرض المزيد (' + (L.length - shown) + ')'; }
    if ($('found')) $('found').textContent = L.length + ' نتيجة';
  }
  if ($('more')) $('more').onclick = function () { shown += LIMIT; draw(true); };

  // ---------- top downloads ----------
  function top() {
    var el = $('topRow'); if (!el) return;
    var withD = pool.filter(function (t) { return (C[t.id] || {}).d > 0; }).sort(sortFn.dl).slice(0, 10);
    var label = 'تنزيل';
    if (withD.length < 4) { withD = pool.filter(function (t) { return (C[t.id] || {}).v > 0; }).sort(sortFn.v).slice(0, 10); label = 'مشاهدة'; }
    if (withD.length < 4) { $('topSec').hidden = true; return; }
    $('topSec').hidden = false; $('topT').textContent = label === 'تنزيل' ? 'الأكثر تنزيلاً' : 'الأكثر مشاهدة';
    el.innerHTML = withD.map(function (t, i) {
      var c = C[t.id] || {};
      return '<a href="' + B + 't/' + t.id + '/"><span class="pic' + (t.type === 'form' ? ' f' : '') + '" style="display:block"><span class="rk">' + (i + 1) + '</span><img src="' + B + 'img/' + t.id + '-1.webp" alt="" loading="lazy"></span><b>' + esc(t.title) + '</b><small>' + num(label === 'تنزيل' ? c.d : c.v) + ' ' + label + ' · ' + TY[t.type][0] + '</small></a>';
    }).join('');
  }

  // ---------- collections strip ----------
  if ($('colls')) {
    $('colls').innerHTML = COLLS.map(function (c) {
      var n = D.filter(function (t) { return (t.colls || []).indexOf(c.id) >= 0; }).length;
      return '<a class="coll' + (c.id === coll ? ' on' : '') + '" href="' + B + 'c/' + c.id + '/"><b>' + esc(c.name) + '</b><span>' + esc(c.desc) + '</span><em>' + n + ' قالباً ←</em></a>';
    }).join('');
  }

  // ---------- dialog ----------
  function open(id) {
    var t = D.find(function (x) { return x.id === id; }); if (!t || !$('dlg')) return;
    $('dT').textContent = t.title;
    var imgs = []; for (var i = 1; i <= (t.type === 'pptx' ? t.slides : 1); i++) imgs.push('<img src="' + B + 'img/' + t.id + '-' + i + '.webp" alt="' + (t.type === 'pptx' ? 'الشريحة ' + i : 'الصفحة الأولى') + '" loading="lazy">');
    $('dB').innerHTML = imgs.join('');
    $('dP').innerHTML = esc(TY[t.type][1] + ' · ' + (t.type === 'pptx' ? t.slides + ' شرائح' : t.type === 'form' ? t.code + ' · ' + t.cat : t.pages + (t.pages === 1 ? ' صفحة' : ' صفحات')) + ' · ' + kb(t.size) + ' · ') + '<a href="' + B + 't/' + t.id + '/">صفحة القالب</a>';
    $('dE').hidden = t.type !== 'form'; if (t.type === 'form') $('dE').href = B + 'paper/#' + t.code;
    $('dD').href = B + t.file; $('dD').setAttribute('download', t.name || ''); $('dD').dataset.dl = t.id;
    $('dlg').showModal(); $('dB').scrollTop = 0;
    if (!seen[id]) { seen[id] = 1; try { sessionStorage.setItem('tf-tpl-seen', JSON.stringify(seen)); } catch (e) {} bump('v', id); }
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var f = e.target.closest('[data-fav]');
    if (f) { var id = f.dataset.fav; if (FAV[id]) delete FAV[id]; else FAV[id] = Date.now(); saveFav(); document.querySelectorAll('[data-fav="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', !!FAV[id]); }); if (favOnly) draw(); return; }
    var o = e.target.closest('[data-open]'); if (o) { open(o.dataset.open); return; }
    var d = e.target.closest('[data-dl]'); if (d) bump('d', d.dataset.dl);
  });
  if ($('dlg')) {
    $('dX').onclick = function () { $('dlg').close(); };
    $('dlg').onclick = function (e) { if (e.target === this) this.close(); };
    $('dlg').onclose = function () { try { history.replaceState(null, '', location.pathname); } catch (e) {} };
  }

  // ---------- request a template ----------
  if ($('reqF')) {
    var NUM = '962791587603', MAIL = 'Ahmedzouib065@gmail.com';
    var build = function () { var f = $('reqF'); return 'طلب قالب من صفحة القوالب في تكنو فاكت\n\nالقالب: ' + f.rq.value.trim() + '\nالنوع: ' + f.rt.value + '\nالتفاصيل: ' + (f.rd.value.trim() || '-') + '\nالاسم: ' + (f.rn.value.trim() || '-'); };
    $('reqF').addEventListener('input', function () { $('reqM').href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('طلب قالب: ' + this.rq.value.trim()) + '&body=' + encodeURIComponent(build()); });
    $('reqF').addEventListener('submit', function (e) {
      e.preventDefault(); if (!this.rq.value.trim()) { this.rq.focus(); return; }
      var url = 'https://wa.me/' + NUM + '?text=' + encodeURIComponent(build()); window.open(url, '_blank', 'noopener');
      $('reqOk').hidden = false; $('reqOk').querySelector('a').href = url; call('hit', 'req');
    });
  }

  // ---------- start ----------
  if ($('lead') && !coll) $('lead').textContent = D.length + ' قالباً ونموذجاً عربياً مجانياً: ' + (counts.pptx || 0) + ' عرض بوربوينت، و' + (counts.docx || 0) + ' ملف وورد، و' + (counts.xlsx || 0) + ' جدول إكسل تحسب لوحدها، و' + (counts.pdf || 0) + ' صفحة للطباعة، و' + (counts.form || 0) + ' نموذجاً ورقياً تكتب عليه وتطبعه.';
  mode(); draw();
  fetch(STATS + '?t=' + Math.floor(Date.now() / 6e5)).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.s) return;
    Object.keys(j.s).forEach(function (id) { var o = C[id] || {}; C[id] = { v: Math.max(o.v || 0, j.s[id][0]), d: Math.max(o.d || 0, j.s[id][1]) }; });
    D.forEach(function (t) { if (!C[t.id]) C[t.id] = { v: 0, d: 0 }; });
    Object.keys(C).forEach(paint); top(); if (sort === 'dl' || sort === 'v') draw();
    if ($('upd') && j.updated) $('upd').textContent = 'الأرقام محدّثة ' + new Date(j.updated).toLocaleString('ar', { day: 'numeric', month: 'long', hour: 'numeric', minute: '2-digit' });
  }).catch(function () {});
  var hh = decodeURIComponent(location.hash.slice(1));
  if (hh === 'forms') { var fbn = $('fl') && $('fl').querySelector('[data-f=form]'); if (fbn) fbn.click(); } else if (hh) open(hh);
})();
