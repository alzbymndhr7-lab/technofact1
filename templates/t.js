/* Single template page: live counters, view/download counting, favourite */
(function () {
  var el = document.querySelector('[data-tid]'); if (!el) return;
  var id = el.dataset.tid, API = 'https://abacus.jasoncameron.dev', NS = 'tf-alzbymndhr7-templates';
  var num = function (n) { return n == null ? '–' : n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1) + 'K' : String(n); };
  function call(kind, key) { return fetch(API + '/' + kind + '/' + NS + '/' + key).then(function (r) { return r.ok ? r.json() : { value: 0 }; }).then(function (j) { return +j.value || 0; }).catch(function () { return null; }); }
  function set(k, v) { if (v == null) return; document.querySelectorAll('[data-c="' + k + '"]').forEach(function (b) { b.textContent = num(v); }); }
  var seen = {}; try { seen = JSON.parse(sessionStorage.getItem('tf-tpl-seen') || '{}'); } catch (e) {}
  if (!seen[id]) { seen[id] = 1; try { sessionStorage.setItem('tf-tpl-seen', JSON.stringify(seen)); } catch (e) {} call('hit', 'v-' + id).then(function (v) { set('v', v); }); }
  else call('get', 'v-' + id).then(function (v) { set('v', v); });
  call('get', 'd-' + id).then(function (v) { set('d', v); });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-dl]')) call('hit', 'd-' + id).then(function (v) { set('d', v); }); });
  var FAV = {}; try { FAV = JSON.parse(localStorage.getItem('tf-tpl-fav') || '{}') || {}; } catch (e) {}
  var hb = document.querySelector('[data-fav]');
  if (hb) { hb.setAttribute('aria-pressed', !!FAV[id]); hb.onclick = function () { if (FAV[id]) delete FAV[id]; else FAV[id] = Date.now(); try { localStorage.setItem('tf-tpl-fav', JSON.stringify(FAV)); } catch (e) {} hb.setAttribute('aria-pressed', !!FAV[id]); hb.lastChild.textContent = FAV[id] ? ' محفوظ في قوالبي' : ' احفظ في قوالبي'; }; hb.lastChild.textContent = FAV[id] ? ' محفوظ في قوالبي' : ' احفظ في قوالبي'; }
})();
