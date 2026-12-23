/* Techno Fact — saved tool and article pages, local to this browser. */
(function () {
  'use strict';
  var KEY = 'tf-favorites-v1', root = new URL(Neo.ROOT), H = document.documentElement;
  var L = function (ar, en) { return H.lang === 'en' ? en : ar; };
  // Never keep arbitrary query strings, fragments, external URLs or submitted data.
  function typeOf(path) {
    if (typeof path !== 'string') return null;
    var m = /^(tools|p)\/[a-z0-9-]+\/$/.exec(path);
    return m ? (m[1] === 'tools' ? 'tool' : 'article') : null;
  }
  function current() {
    if (location.origin !== root.origin || location.pathname.indexOf(root.pathname) !== 0) return null;
    var path = location.pathname.slice(root.pathname.length).replace(/\/index\.html$/, '/');
    var type = typeOf(path);
    if (!type) return null;
    // The document title is supplied by the published page, not an input field.
    var title = document.title.replace(/\s*\|\s*(تكنو فاكت|Techno\s*Fact)\s*$/i, '').trim();
    return { path: path, title: title.slice(0, 300) || path, type: type };
  }
  function read() {
    try {
      var raw = localStorage.getItem(KEY), arr = raw === null ? [] : JSON.parse(raw);
      if (!Array.isArray(arr)) throw new Error('Invalid favorites');
      var seen = new Set();
      return { items: arr.filter(function (x) {
        if (!x || !typeOf(x.path) || x.type !== typeOf(x.path) || typeof x.title !== 'string' || !x.title.trim() || seen.has(x.path)) return false;
        seen.add(x.path); return true;
      }).map(function (x) { return { path: x.path, title: x.title.slice(0, 300), type: x.type }; }), error: false };
    } catch (e) { return { items: [], error: true }; }
  }
  function write(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); return true; }
    catch (e) { return false; }
  }
  function el(tag, cls, label) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (label !== undefined) n.textContent = label;
    return n;
  }
  function button(cls, label) {
    var b = el('button', cls, label); b.type = 'button'; return b;
  }
  function mount() {
    var side = document.getElementById('n-side'), box = document.getElementById('neo-top');
    if (!side || !box || box.querySelector('.tf-favs-dialog')) return;
    var page = current(), save = null;
    var menu = button('tf-favs-menu', L('المحفوظات', 'Saved items'));
    menu.setAttribute('aria-haspopup', 'dialog');
    menu.setAttribute('aria-controls', 'tf-favs-dialog');
    var sideAnchor = side.querySelector('a');
    side.insertBefore(menu, sideAnchor || null);

    var dialog = el('dialog', 'tf-favs-dialog');
    dialog.id = 'tf-favs-dialog';
    dialog.setAttribute('aria-labelledby', 'tf-favs-heading');
    var head = el('div', 'tf-favs-head');
    var heading = el('h2', '', L('المحفوظات', 'Saved items'));
    heading.id = 'tf-favs-heading';
    var close = button('tf-favs-action', L('إغلاق', 'Close'));
    head.append(heading, close);
    var note = el('p', 'tf-favs-note', L('تُحفظ الأدوات والمقالات في هذا المتصفح على هذا الجهاز فقط، وقد تختفي عند مسح بيانات المتصفح.', 'Tools and articles are saved only in this browser on this device. Clearing browser data may remove them.'));
    var list = el('ul', 'tf-favs-list');
    var empty = el('p', 'tf-favs-note', L('لا توجد محفوظات بعد. افتح أداة أو مقالاً واضغط حفظ.', 'Nothing saved yet. Open a tool or article and select Save.'));
    var clear = button('tf-favs-action', L('مسح كل المحفوظات', 'Clear all saved items'));
    var status = el('p', 'tf-favs-status');
    status.setAttribute('role', 'status');
    dialog.append(head, note, list, empty, clear, status);
    box.appendChild(dialog);

    var message = el('p', 'tf-favs-status');
    message.setAttribute('role', 'status');
    function fail(target) {
      target.textContent = L('تعذّر الوصول إلى التخزين المحلي. لم يُحفظ التغيير.', 'Local storage is unavailable. The change was not saved.');
    }
    function updateSave(state) {
      if (!save) return;
      var active = state.items.some(function (x) { return x.path === page.path; });
      save.setAttribute('aria-pressed', String(active));
      save.innerHTML = Neo.ic('star') + '<span>' + (active ? L('محفوظ', 'Saved') : L('حفظ', 'Save')) + '</span>';
      save.title = active ? L('اضغط للإزالة من المحفوظات', 'Select to remove from saved items') : L('أضف إلى المحفوظات', 'Add to saved items');
      if (state.error) fail(message);
    }
    function render() {
      var state = read();
      list.replaceChildren();
      empty.hidden = state.error || state.items.length > 0;
      clear.disabled = !state.error && state.items.length === 0;
      state.items.forEach(function (x) {
        var item = el('li', 'tf-favs-item'), link = el('a', 'tf-favs-link', x.title);
        link.href = new URL(x.path, root).href;
        var kind = el('small', 'tf-favs-kind', x.type === 'tool' ? L('أداة', 'Tool') : L('مقال', 'Article'));
        var text = el('div', 'tf-favs-text'); text.append(kind, link);
        var remove = button('tf-favs-action', L('إزالة', 'Remove'));
        remove.setAttribute('aria-label', L('إزالة: ', 'Remove: ') + x.title);
        remove.addEventListener('click', function () {
          var latest = read();
          if (latest.error || !write(latest.items.filter(function (y) { return y.path !== x.path; }))) return fail(status);
          render(); status.textContent = L('تمت الإزالة.', 'Removed.');
          var next = list.querySelector('button'); (next || close).focus();
        });
        item.append(text, remove); list.appendChild(item);
      });
      if (state.error) fail(status);
      updateSave(state);
    }
    if (page) {
      var bar = el('div', 'tf-favs-bar n-w');
      save = button('tf-favs-save', '');
      save.addEventListener('click', function () {
        var state = read();
        if (state.error) return fail(message);
        var active = state.items.some(function (x) { return x.path === page.path; });
        var items = active ? state.items.filter(function (x) { return x.path !== page.path; }) : [page].concat(state.items);
        if (!write(items)) return fail(message);
        render();
        message.textContent = active ? L('تمت الإزالة.', 'Removed.') : L('تم الحفظ على هذا الجهاز.', 'Saved on this device.');
      });
      bar.append(save, message);
      box.insertBefore(bar, side);
    }
    menu.addEventListener('click', function () {
      side.close();
      status.textContent = '';
      render();
      dialog.showModal();
      close.focus();
    });
    close.addEventListener('click', function () { dialog.close(); });
    dialog.addEventListener('close', function () {
      var burger = document.getElementById('n-burger');
      if (burger) burger.focus();
    });
    clear.addEventListener('click', function () {
      try { localStorage.removeItem(KEY); }
      catch (e) { return fail(status); }
      render(); status.textContent = L('مُسحت المحفوظات.', 'Saved items cleared.');
      message.textContent = '';
      close.focus();
    });
    dialog.addEventListener('tf-favorites-refresh', function () { status.textContent = ''; message.textContent = ''; render(); });
    render();
  }
  // Neo.top() can rebuild the header on navigation or a language change.
  window.TFFavorites = { mount: mount };
  mount();
  window.addEventListener('storage', function (e) {
    if (e.key !== KEY && e.key !== null) return;
    // Refresh the existing controls without replacing an open dialog.
    var box = document.getElementById('tf-favs-dialog');
    if (box) box.dispatchEvent(new Event('tf-favorites-refresh'));
  });
})();
