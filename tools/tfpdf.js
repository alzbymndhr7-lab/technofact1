/* Techno Fact PDF helpers shared by the PDF tools. Everything runs in the browser. */
(function(){
  var T = window.TFPDF = {};
  if (window.pdfjsLib) pdfjsLib.GlobalWorkerOptions.workerSrc = '../vendor/pdfjs.worker.min.js';
  T.size = function(b){ return b < 1024 ? b + ' بايت' : b < 1048576 ? Math.round(b / 1024) + ' ك.ب' : (b / 1048576).toFixed(1) + ' م.ب'; };
  T.esc = function(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
  T.base = function(name){ return (name || 'document').replace(/\.pdf$/i, '').replace(/[^\w\u0600-\u06FF-]+/g, '_').slice(0, 40) || 'document'; };
  T.save = function(data, name, type){
    var blob = data instanceof Blob ? data : new Blob([data], { type: type || 'application/pdf' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 4000);
  };
  T.isPdf = function(f){ return f && (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)); };
  T.drop = function(input, zone, cb){
    input.addEventListener('change', function(){ if (input.files.length) cb(Array.from(input.files)); input.value = ''; });
    ['dragenter','dragover'].forEach(function(e){ zone.addEventListener(e, function(ev){ ev.preventDefault(); zone.classList.add('over'); }); });
    ['dragleave','drop'].forEach(function(e){ zone.addEventListener(e, function(ev){ ev.preventDefault(); zone.classList.remove('over'); }); });
    zone.addEventListener('drop', function(ev){ if (ev.dataTransfer.files.length) cb(Array.from(ev.dataTransfer.files)); });
  };
  // Open a PDF for preview (pdf.js) and editing (pdf-lib). Throws {code:'password'} for protected files.
  T.open = async function(file, opts){
    opts = opts || {};
    var bytes = new Uint8Array(await file.arrayBuffer()), out = { file: file, name: file.name, base: T.base(file.name), bytes: bytes };
    if (window.pdfjsLib && opts.preview !== false) {
      try { out.view = await pdfjsLib.getDocument({ data: bytes.slice(), password: opts.password || '' }).promise; }
      catch (e) { if (e && e.name === 'PasswordException') { var err = new Error('password'); err.code = 'password'; throw err; } throw e; }
      out.count = out.view.numPages;
    }
    if (window.PDFLib && opts.edit !== false) {
      out.doc = await PDFLib.PDFDocument.load(bytes, { ignoreEncryption: !!opts.ignoreEncryption });
      out.count = out.count || out.doc.getPageCount();
    }
    return out;
  };
  T.openError = function(e){ return e && e.code === 'password' ? 'هذا الملف محمي بكلمة سر. افتح حمايته أولاً بأداة «فك حماية PDF».' : 'تعذّر فتح الملف. تأكد أنه ملف PDF سليم، أو جرّب أداة «إصلاح PDF».'; };
  // Render a page into a canvas of the given CSS width.
  T.render = async function(view, n, width, rotate){
    var page = await view.getPage(n), vp0 = page.getViewport({ scale: 1, rotation: ((page.rotate || 0) + (rotate || 0)) % 360 });
    var dpr = Math.min(window.devicePixelRatio || 1, 2), s = width / vp0.width * dpr, vp = page.getViewport({ scale: s, rotation: ((page.rotate || 0) + (rotate || 0)) % 360 });
    var c = document.createElement('canvas'); c.width = Math.round(vp.width); c.height = Math.round(vp.height);
    c.style.width = '100%'; c.style.height = 'auto';
    var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
    await page.render({ canvasContext: x, viewport: vp }).promise;
    return c;
  };
  // Lazy-load qpdf (WebAssembly) and run one command on one input file.
  var qp = null;
  T.qpdf = function(args, input){
    if (!qp) qp = new Promise(function(res, rej){
      if (window.Module && window.Module.callMain) return res(window.Module);
      var s = document.createElement('script'); s.src = '../vendor/qpdf.js';
      s.onload = function(){ Module({ locateFile: function(){ return '../vendor/qpdf.wasm'; }, noInitialRun: true, print: function(){}, printErr: function(t){ T._qerr = t; } }).then(res, rej); };
      s.onerror = rej; document.head.appendChild(s);
    });
    return qp.then(function(q){
      T._qerr = '';
      q.FS.writeFile('/in.pdf', input);
      try { q.FS.unlink('/out.pdf'); } catch (e) {}
      var code;
      try { code = q.callMain(args.map(function(a){ return a === 'IN' ? '/in.pdf' : a === 'OUT' ? '/out.pdf' : a; })); } catch (e) { code = 99; }
      var out = null; try { out = q.FS.readFile('/out.pdf'); } catch (e) {}
      return { code: code, out: out, err: T._qerr || '' };
    });
  };

  // Draw text (Arabic shaped by the browser) into a PNG to embed in a PDF. size = font size in PDF points.
  T.textPng = async function(text, size, color, weight){
    var k = 4, c = document.createElement('canvas'), x = c.getContext('2d');
    var font = (weight || 600) + ' ' + (size * k) + 'px "IBM Plex Sans Arabic", "Segoe UI", Tahoma, Arial, sans-serif';
    try { if (document.fonts && document.fonts.load) await document.fonts.load(font, text); } catch (e) {}
    x.font = font; var w = Math.ceil(x.measureText(text).width) + 4 * k, h = Math.ceil(size * k * 1.5);
    c.width = w; c.height = h; x.font = font; x.fillStyle = color || '#14284b'; x.textBaseline = 'middle'; x.direction = /[\u0600-\u06FF]/.test(text) ? 'rtl' : 'ltr';
    x.textAlign = 'center'; x.fillText(text, w / 2, h / 2);
    var blob = await new Promise(function(r){ c.toBlob(r, 'image/png'); });
    return { bytes: new Uint8Array(await blob.arrayBuffer()), w: w / k, h: h / k };
  };

  // ---- shared page stage: render one page and convert clicks/drags to page fractions ----
  T.stage = async function(box, view, n, width){
    var c = await T.render(view, n, width || 560); box.innerHTML = ''; box.style.position = 'relative'; box.style.touchAction = 'none'; box.appendChild(c);
    var layer = document.createElement('div'); layer.style.cssText = 'position:absolute;inset:0'; box.appendChild(layer);
    return { canvas: c, layer: layer };
  };
  T.frac = function(box, e){ var r = box.getBoundingClientRect(); return { x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) }; };
  // drag a rectangle on box; cb({x,y,w,h}) in fractions of the box
  T.rectDraw = function(box, style, cb){
    var start = null, el = null;
    box.addEventListener('pointerdown', function(e){ if (e.target.closest('[data-keep]')) return; start = T.frac(box, e); el = document.createElement('div'); el.style.cssText = 'position:absolute;' + style; box.appendChild(el); box.setPointerCapture(e.pointerId); e.preventDefault(); });
    box.addEventListener('pointermove', function(e){ if (!start) return; var p = T.frac(box, e); el.style.left = Math.min(p.x, start.x) * 100 + '%'; el.style.top = Math.min(p.y, start.y) * 100 + '%'; el.style.width = Math.abs(p.x - start.x) * 100 + '%'; el.style.height = Math.abs(p.y - start.y) * 100 + '%'; });
    function end(e){ if (!start) return; var p = T.frac(box, e), r = { x: Math.min(p.x, start.x), y: Math.min(p.y, start.y), w: Math.abs(p.x - start.x), h: Math.abs(p.y - start.y) }; el.remove(); start = null; if (r.w > 0.01 && r.h > 0.01) cb(r); }
    box.addEventListener('pointerup', end); box.addEventListener('pointercancel', function(){ if (el) el.remove(); start = null; });
  };
  // convert a fraction rectangle (top-left origin, of the displayed page) to PDF user space of an unrotated page
  T.toPdfRect = function(page, r){
    var s = page.getSize(), rot = (page.getRotation().angle || 0) % 360, W = rot % 180 ? s.height : s.width, H = rot % 180 ? s.width : s.height;
    var x = r.x * W, y = H - (r.y + r.h) * H, w = r.w * W, h = r.h * H;
    if (rot === 90) return { x: s.width - (y + h), y: x, w: h, h: w };
    if (rot === 180) return { x: s.width - x - w, y: s.height - y - h, w: w, h: h };
    if (rot === 270) return { x: y, y: s.height - x - w, w: h, h: w };
    return { x: x, y: y, w: w, h: h };
  };
  // ---- render an element (or its .page children) to a PDF with html2canvas ----
  T.elementToPdf = async function(el, opts){
    opts = opts || {};
    var pages = opts.pages || [el], doc = await PDFLib.PDFDocument.create(), A4 = [595.28, 841.89];
    for (var i = 0; i < pages.length; i++) {
      if (opts.progress) opts.progress(i / pages.length);
      var c = await html2canvas(pages[i], { scale: opts.scale || 2, backgroundColor: '#ffffff', useCORS: true, logging: false });
      if (opts.slice) {
        var pw = A4[0], ph = A4[1], pxPerPt = c.width / pw, sliceH = Math.floor(ph * pxPerPt);
        for (var y = 0; y < c.height; y += sliceH) {
          if (y > 0 && c.height - y < sliceH * 0.03) break;
          var part = document.createElement('canvas'), h = Math.min(sliceH, c.height - y); part.width = c.width; part.height = h;
          var px = part.getContext('2d'); px.fillStyle = '#fff'; px.fillRect(0, 0, part.width, part.height); px.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h);
          var b = await new Promise(function(r){ part.toBlob(r, 'image/jpeg', 0.9); }), im = await doc.embedJpg(await b.arrayBuffer()), pg = doc.addPage(A4);
          pg.drawImage(im, { x: 0, y: ph - h / pxPerPt, width: pw, height: h / pxPerPt });
        }
      } else {
        var b2 = await new Promise(function(r){ c.toBlob(r, 'image/jpeg', 0.9); }), im2 = await doc.embedJpg(await b2.arrayBuffer()), w = c.width / (opts.scale || 2) * 0.75, hh = c.height / (opts.scale || 2) * 0.75;
        doc.addPage([w, hh]).drawImage(im2, { x: 0, y: 0, width: w, height: hh });
      }
      c.width = c.height = 0;
    }
    return doc.save();
  };
  // print an element in a clean window (best quality: the browser makes a real text PDF)
  T.printEl = function(el, title, css){
    var f = document.createElement('iframe'); f.style.cssText = 'position:fixed;width:0;height:0;border:0;right:0;bottom:0'; document.body.appendChild(f);
    var d = f.contentDocument, styles = Array.from(document.querySelectorAll('style')).filter(function(s){ return s.dataset.print; }).map(function(s){ return s.outerHTML; }).join('');
    d.open(); d.write('<!doctype html><html dir="rtl"><head><meta charset="utf-8"><title>' + T.esc(title || 'document') + '</title>' + styles + '<style>@page{margin:12mm}body{margin:0}' + (css || '') + '</style></head><body>' + el.innerHTML + '</body></html>'); d.close();
    setTimeout(function(){ f.contentWindow.focus(); f.contentWindow.print(); setTimeout(function(){ f.remove(); }, 2000); }, 500);
  };

  // text lines of one page (pdf.js), top to bottom. Rebuilds Arabic reading order from glyph positions
  // (many PDFs store Arabic as visually ordered presentation forms) and normalizes letters with NFKC.
  var AR = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/g, LT = /[A-Za-z\u00C0-\u024F]/g, LTRISH = /^[^\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]*[A-Za-z0-9\u0660-\u0669\u06F0-\u06F9][^\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]*$/;
  T.lineText = function(items){
    var txt = items.map(function(i){ return i.s; }).join(''), rtl = (txt.match(AR) || []).length > (txt.match(LT) || []).length;
    items.sort(function(a, b){ return rtl ? b.x - a.x : a.x - b.x; });
    if (rtl) { // keep runs of numbers/latin left-to-right
      var out = [], run = [];
      items.forEach(function(it){ if (it.s.trim() && LTRISH.test(it.s)) run.push(it); else if (!it.s.trim() && run.length) run.push(it); else { flush(); out.push(it); } });
      flush(); items = out;
      function flush(){ var sp = []; while (run.length && !run[run.length - 1].s.trim()) sp.unshift(run.pop()); out.push.apply(out, run.reverse()); out.push.apply(out, sp); run = []; }
    }
    var s = '', prev = null;
    items.forEach(function(it){
      if (prev) { var gap = rtl ? prev.x - (it.x + it.w) : it.x - (prev.x + prev.w); if (gap > it.f * 0.22 && !/\s$/.test(s) && !/^\s/.test(it.s)) s += ' '; }
      s += it.s; prev = it;
    });
    return s.normalize('NFKC').replace(/\s+/g, ' ').trim();
  };
  T.pageLines = async function(view, n){
    var page = await view.getPage(n), tc = await page.getTextContent(), items = [];
    tc.items.forEach(function(it){ if (!('str' in it) || !it.str) return; var t = it.transform; items.push({ s: it.str, x: t[4], y: t[5], w: it.width, f: Math.hypot(t[2], t[3]) || Math.abs(t[3]) || 10 }); });
    items.sort(function(a, b){ return b.y - a.y; });
    var lines = [], cur = null;
    items.forEach(function(it){ if (cur && Math.abs(cur.y - it.y) <= Math.max(2, Math.min(cur.f, it.f) * 0.35)) cur.items.push(it); else { cur = { y: it.y, f: it.f, items: [it] }; lines.push(cur); } });
    return lines.map(function(l){ return T.lineText(l.items); }).filter(Boolean);
  };
  // drawing options that place an upright box (fractions of the displayed page) on a pdf-lib page, honoring /Rotate and MediaBox origin
  T.place = function(page, fr){
    var r = T.toPdfRect(page, fr), rot = (page.getRotation().angle || 0) % 360, mb = page.getMediaBox(), s = page.getSize();
    var W = rot % 180 ? s.height : s.width, H = rot % 180 ? s.width : s.height, w = fr.w * W, h = fr.h * H, x = r.x, y = r.y;
    if (rot === 90) { x = r.x + r.w; }
    else if (rot === 180) { x = r.x + r.w; y = r.y + r.h; }
    else if (rot === 270) { y = r.y + r.h; }
    return { x: x + mb.x, y: y + mb.y, width: w, height: h, rotate: PDFLib.degrees(rot) };
  };
  // simple page navigator bound to prev/next buttons and a label
  T.nav = function(prev, next, label, count, cb){
    var n = 1; function go(k){ n = Math.min(count(), Math.max(1, k)); label.textContent = 'صفحة ' + n + ' من ' + count(); prev.disabled = n <= 1; next.disabled = n >= count(); cb(n); }
    prev.onclick = function(){ go(n - 1); }; next.onclick = function(){ go(n + 1); };
    return { go: go, get n(){ return n; } };
  };
  T.bar = function(el, p){ el.hidden = p == null; if (p != null) el.firstElementChild.style.width = Math.round(p * 100) + '%'; };
})();
