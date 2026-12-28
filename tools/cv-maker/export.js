/* CV maker output: image, PDF and print, all inside the browser.
   ATS templates become a true vector PDF (real text, embedded fonts). The designed ones become a sharp page image with a hidden text layer. */
(function () {
  'use strict';
  var files = {}, css = null, V = '../vendor/';
  function buf(u) { return files[u] || (files[u] = fetch(u).then(function (r) { if (!r.ok) throw new Error('fetch ' + u); return r.arrayBuffer(); }).catch(function (e) { delete files[u]; throw e; })); }
  function b64(ab) { return new Promise(function (ok) { var f = new FileReader(); f.onload = function () { ok(f.result.split(',')[1]); }; f.readAsDataURL(new Blob([ab])); }); }
  function script(src, test) { return test() ? Promise.resolve() : new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = function () { no(new Error('script ' + src)); }; document.head.appendChild(s); }); }
  var pics = {};
  function pic(src) { return pics[src] || (pics = {}, pics[src] = new Promise(function (ok, no) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = no; i.src = src; })); }

  async function raster(page, fams, scale, hideText) {
    if (!css) css = await fetch('templates.css?v=1').then(function (r) { if (!r.ok) throw new Error('css'); return r.text(); });
    var ff = '';
    for (var i = 0; i < fams.length; i++) for (var w = 400; w <= 700; w += 300) ff += '@font-face{font-family:"tf-' + fams[i] + '";font-weight:' + w + ';src:url(data:font/woff2;base64,' + await b64(await buf('fonts/' + fams[i] + '-' + w + '.woff2')) + ')}';
    var W = page.offsetWidth, H = page.offsetHeight, xml = new XMLSerializer().serializeToString(page);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W * scale + '" height="' + H * scale + '" viewBox="0 0 ' + W + ' ' + H + '"><foreignObject width="' + W + '" height="' + H + '"><div xmlns="http://www.w3.org/1999/xhtml"><style>' + (ff + css).replace(/&/g, '&amp;').replace(/</g, '&lt;') + '</style>' + xml + '</div></foreignObject></svg>';
    var img = new Image(); await new Promise(function (ok, no) { img.onload = ok; img.onerror = no; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    if (img.decode) await img.decode().catch(function () {});
    var c = document.createElement('canvas'); c.width = Math.round(W * scale); c.height = Math.round(H * scale); var x = c.getContext('2d');
    // Safari paints embedded fonts and photos only from the second or third draw
    var again = /^((?!chrome|android|crios|fxios).)*safari|iphone|ipad/i.test(navigator.userAgent) ? 4 : 1;
    for (var n = 0; n < again; n++) { if (n) await new Promise(function (r) { setTimeout(r, 220); }); x.clearRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height); }
    return c;
  }
  function blob(c, type, q) { return new Promise(function (ok, no) { c.toBlob(function (b) { b ? ok(b) : no(new Error('blob')); }, type, q); }); }

  var FEAT = { liga: false, clig: false, dlig: false };
  var AR = /[\u0600-\u06FF\u200c-\u200f]/, MIR = { '(': ')', ')': '(', '[': ']', ']': '[', '<': '>', '>': '<', '«': '»', '»': '«' };
  var RUN = /[\u0600-\u06FF\u200c-\u200f]+|[A-Za-z0-9\u00c0-\u024f](?:[^\s\u0600-\u06FF]*[A-Za-z0-9\u00c0-\u024f%])?|[^\s]/gu;
  function rgb(s) { var m = s.match(/[\d.]+/g) || [0, 0, 0]; if (/^color\(srgb/.test(s)) return [+m[0], +m[1], +m[2], m[3] === undefined ? 1 : +m[3]]; return [m[0] / 255, m[1] / 255, m[2] / 255, m[3] === undefined ? 1 : +m[3]]; }

  async function pdf(pages, t, fams, info) {
    await Promise.all([script(V + 'pdf-lib.min.js', function () { return window.PDFLib; }), script(V + 'fontkit.umd.min.js', function () { return window.fontkit; })]);
    var L = PDFLib, doc = await L.PDFDocument.create(), fonts = {}, vector = t.type === 'ats', op = L.PDFOperator.of, N = function (v) { return L.PDFNumber.of(Math.round(v * 1000) / 1000); };
    doc.registerFontkit(fontkit); doc.setTitle(info.title, { showInWindowTitleBar: true }); doc.setAuthor(info.author); doc.setLanguage(info.lang); doc.setCreator('Techno Fact'); doc.setProducer('Techno Fact CV');
    for (var i = 0; i < fams.length; i++) for (var w = 400; w <= 700; w += 300) { var f = await doc.embedFont(await buf('fonts/' + fams[i] + '-' + w + '.ttf'), { subset: true, features: FEAT }); fonts[fams[i] + w] = { f: f, k: f.embedder.font }; }
    for (var p = 0; p < pages.length; p++) {
      var el = pages[p], b0 = el.getBoundingClientRect(), z = b0.width / el.offsetWidth, S = .75 / z, H = el.offsetHeight * .75, pg = doc.addPage([el.offsetWidth * .75, H]);
      var X = function (v) { return (v - b0.left) * S; }, Y = function (v) { return H - (v - b0.top) * S; };
      if (vector) {
        var all = el.querySelectorAll('*');
        for (var a = 0; a < all.length; a++) {
          var e = all[a], cs = getComputedStyle(e), r = e.getBoundingClientRect(), bg = rgb(cs.backgroundColor);
          if (e.classList.contains('ph')) { if (e.classList.contains('mono')) continue; var im = e.querySelector('img'), o = await pic(im.src), q = 4, cv = document.createElement('canvas'); cv.width = e.offsetWidth * q; cv.height = e.offsetHeight * q; var ps = info.ps, sc = Math.max(cv.width / o.naturalWidth, cv.height / o.naturalHeight) * ps.z, dw = o.naturalWidth * sc, dh = o.naturalHeight * sc; cv.getContext('2d').drawImage(o, (cv.width - dw) * ps.x / 100, (cv.height - dh) * ps.y / 100, dw, dh); var ji = await doc.embedJpg(await (await blob(cv, 'image/jpeg', .92)).arrayBuffer()); pg.drawImage(ji, { x: X(r.left), y: Y(r.bottom), width: r.width * S, height: r.height * S }); continue; }
          if (e.closest('.ph')) continue;
          var box = function (x, y, w2, h2, c) { if (w2 > 0 && h2 > 0) pg.drawRectangle({ x: X(x), y: Y(y + h2), width: w2 * S, height: h2 * S, color: L.rgb(c[0], c[1], c[2]) }); };
          if (bg[3] > .01) box(r.left, r.top, r.width, r.height, bg);
          [['Top', r.left, r.top, 0], ['Bottom', r.left, r.bottom, 1], ['Left', r.left, r.top, 2], ['Right', r.right, r.top, 3]].forEach(function (s) {
            var bw = parseFloat(cs['border' + s[0] + 'Width']) * z; if (!bw) return; var c = rgb(cs['border' + s[0] + 'Color']), st = cs['border' + s[0] + 'Style'];
            if (s[3] > 1) return box(s[3] === 2 ? s[1] : s[1] - bw, s[2], bw, r.height, c);
            var y = s[3] ? s[2] - bw : s[2]; if (st === 'double') { box(s[1], y, r.width, bw / 3, c); box(s[1], y + bw * 2 / 3, r.width, bw / 3, c); } else box(s[1], y, r.width, bw, c);
          });
        }
      } else {
        var im2 = await raster(el, fams, t.type === 'social' ? 2 : 3); var jp = await doc.embedJpg(await (await blob(im2, 'image/jpeg', .93)).arrayBuffer());
        pg.drawImage(jp, { x: 0, y: 0, width: pg.getWidth(), height: H }); im2.width = 1;
      }
      text(el, pg, doc, fonts, vector, X, Y, S, z, op, N, L);
    }
    return new Blob([await doc.save()], { type: 'application/pdf' });
  }

  function text(el, pg, doc, fonts, vector, X, Y, S, z, op, N, L) {
    var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), n, rg = document.createRange(), names = {}, out = [];
    while ((n = tw.nextNode())) {
      var pe = n.parentElement; if (!n.data || pe.closest('[data-notext],svg')) continue;
      if (!vector) { var own = pe.closest('.slot,[data-box],.cvp').getBoundingClientRect(), pr = pe.getBoundingClientRect(); if (pr.top > own.bottom) continue; }
      var cs = getComputedStyle(pe); if (cs.display === 'none' || !pe.getClientRects().length) continue;
      var fam = cs.fontFamily.match(/tf-([a-z]+)/g).map(function (x) { return x.slice(3); }), wt = +cs.fontWeight >= 600 ? 700 : 400, fs = parseFloat(cs.fontSize), up = cs.textTransform === 'uppercase', rtl = cs.direction === 'rtl', col = rgb(cs.color), A = fonts[fam[0] + wt].k, asc = Math.round(A.ascent / A.unitsPerEm * fs) * z;
      var words = [], wr = /\S+/g, m; while ((m = wr.exec(n.data))) words.push([m.index, m[0]]);
      // real spaces, so parsers that ignore positions still see separate words
      var F0 = fonts[fam[0] + wt], K0 = names[fam[0] + wt] || (names[fam[0] + wt] = pg.node.newFontDictionary(F0.f.name, F0.f.ref));
      var gap = function (g) { rg.setStart(n, g); rg.setEnd(n, g + 1); var r = rg.getBoundingClientRect(); if (r.width) out.push(op('BT'), op('Tf', [K0, N(fs * z * S)]), op('Tr', [N(3)]), op('Tm', [N(1), N(0), N(0), N(1), N(X(r.left)), N(Y(r.top + asc))]), op('Tj', [F0.f.encodeText(' ')]), op('ET')); };
      if (n.data[0] === ' ') gap(0);
      words.forEach(function (wd) {
        var parts = [], q; RUN.lastIndex = 0; while ((q = RUN.exec(wd[1]))) parts.push([wd[0] + q.index, q[0]]);
        // a word that wraps in the middle (long links) is drawn letter by letter
        rg.setStart(n, wd[0]); rg.setEnd(n, wd[0] + wd[1].length); var tops = {}; [].forEach.call(rg.getClientRects(), function (x) { if (x.width) tops[Math.round(x.top / 4)] = 1; });
        if (Object.keys(tops).length > 1 && !AR.test(wd[1])) { parts = []; for (var ci = 0; ci < wd[1].length; ci++) parts.push([wd[0] + ci, wd[1][ci]]); }
        parts.forEach(function (pt, pi) {
          rg.setStart(n, pt[0]); rg.setEnd(n, pt[0] + pt[1].length); var r = rg.getBoundingClientRect(); if (!r.width) return;
          var ar = AR.test(pt[1]), s = up ? pt[1].toUpperCase() : pt[1];
          if (!ar && rtl && s.length === 1 && MIR[s]) s = MIR[s];
          var has = function (k) { return fonts[k + wt] && Array.from(s).every(function (c) { return fonts[k + wt].k.hasGlyphForCodePoint(c.codePointAt(0)); }); };
          var id = ar ? fam[1] : has(fam[0]) ? fam[0] : has(fam[1]) ? fam[1] : null; if (!id || (ar && !has(id) && !(s = Array.from(s).filter(function (c) { return fonts[id + wt].k.hasGlyphForCodePoint(c.codePointAt(0)); }).join('')))) return;
          var F = fonts[id + wt], key = names[id + wt] || (names[id + wt] = pg.node.newFontDictionary(F.f.name, F.f.ref)), size = fs * z * S, x0 = X(r.left), y0 = Y(r.top + asc), lay = F.k.layout(s, FEAT), u = F.k.unitsPerEm, adv = lay.positions.reduce(function (v, o) { return v + o.xAdvance; }, 0) / u * size, H = r.width * S / (adv || 1); if (!isFinite(H) || H < .5 || H > 2) H = 1;
          out.push(op('BT'), op('Tf', [key, N(size)]), op('rg', [N(col[0]), N(col[1]), N(col[2])]), op('Tr', [N(vector ? 0 : 3)]));
          if (ar) { var hx = F.f.encodeText(s).asString(), cx = 0; lay.positions.forEach(function (o, gi) { var g = hx.substr(gi * 4, 4), mk = !o.xAdvance && s.length > 1; if (g.length === 4) out.push.apply(out, (mk ? [op('BDC', [L.PDFName.of('Span'), doc.context.obj({ ActualText: L.PDFString.of('') })])] : []).concat([op('Tm', [N(H), N(0), N(0), N(1), N(x0 + (cx + o.xOffset) / u * size * H), N(y0 + o.yOffset / u * size)]), op('Tj', [L.PDFHexString.of(g)])], mk ? [op('EMC')] : [])); cx += o.xAdvance; }); }
          else out.push(op('Tm', [N(H), N(0), N(0), N(1), N(x0), N(y0)]), op('Tj', [F.f.encodeText(s)]));
          out.push(op('ET'));
        });
        var en = wd[0] + wd[1].length; if (n.data[en] === ' ') gap(en);
      });
    }
    pg.pushOperators.apply(pg, [op('q')].concat(out, [op('Q')]));
  }

  function save(b, name) { var a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 20000); }
  async function images(pages, t, fams) { var out = []; for (var i = 0; i < pages.length; i++) out.push(await blob(await raster(pages[i], fams, t.type === 'social' ? 2 : 3), 'image/png')); return out; }
  function print(pages, t) {
    var old = document.getElementById('cv-print'); if (old) old.remove();
    var d = document.createElement('div'); d.id = 'cv-print'; var social = t.type === 'social', st = document.createElement('style');
    st.textContent = '@page{size:' + (social ? t.w + 'px ' + t.h + 'px' : t.fmt === 'Letter' ? 'letter' : 'A4') + ';margin:0}'; d.appendChild(st);
    pages.forEach(function (p) { var w = document.createElement('div'); w.className = 'pp'; w.style.cssText = 'width:' + (t.w - 1) + 'px;height:' + (t.h - 1) + 'px'; w.appendChild(p.cloneNode(true)); d.appendChild(w); });
    document.body.appendChild(d);
    var ims = [].map.call(d.querySelectorAll('img'), function (i) { return i.decode ? i.decode().catch(function () {}) : 0; });
    // some phones build the preview after print() returns, so the copy stays for a minute
    setTimeout(function () { d.remove(); if (!document.getElementById('cv-print')) document.body.classList.remove('cvprint'); }, 60000);
    return Promise.all(ims).then(function () { window.print(); });
  }
  window.CVOut = { pdf: pdf, images: images, print: print, save: save };
})();
