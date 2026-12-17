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
  T.bar = function(el, p){ el.hidden = p == null; if (p != null) el.firstElementChild.style.width = Math.round(p * 100) + '%'; };
})();
