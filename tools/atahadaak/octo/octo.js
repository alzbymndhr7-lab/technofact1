/* أخطبوط التحدي: SVG مرسوم بالكود، أذرعه بتتحرك وعيونه بتلحق الإصبع.
   Octo.put(el) ينقله، Octo.mood('idle|think|panic|happy|sad') يغيّر مزاجه، Octo.poke() ينقزه. */
const Octo = (() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 400 400'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', 'أخطبوط التحدي');
  s.innerHTML = `<g id="o-all"><g id="o-back"></g><g id="o-body">
    <path d="M200 26c78 0 122 54 120 118-1 44-22 62-26 98-2 26-40 40-94 40s-92-14-94-40c-4-36-25-54-26-98C78 80 122 26 200 26z" fill="#fff"/>
    <path d="M262 40c38 20 60 58 58 104-1 44-22 62-26 98-2 24-34 38-80 40 46-22 66-60 72-112 5-48-2-92-24-130z" fill="#ffd3da"/>
    <circle cx="140" cy="76" r="11" fill="#ffd3da"/><circle cx="168" cy="56" r="6" fill="#ffd3da"/><circle cx="118" cy="104" r="6" fill="#ffd3da"/>
    <g id="o-eyes"><circle cx="154" cy="166" r="33" fill="#0f0f0f"/><circle cx="246" cy="166" r="33" fill="#0f0f0f"/><g id="o-look"><circle cx="154" cy="166" r="13" fill="#fff"/><circle cx="246" cy="166" r="13" fill="#fff"/><circle cx="143" cy="178" r="5" fill="#fff"/><circle cx="235" cy="178" r="5" fill="#fff"/></g></g>
    <g id="o-brow" fill="none" stroke="#0f0f0f" stroke-width="9" stroke-linecap="round"><path id="o-b1"/><path id="o-b2"/></g>
    <ellipse cx="112" cy="206" rx="15" ry="9" fill="#ff8fa3"/><ellipse cx="288" cy="206" rx="15" ry="9" fill="#ff8fa3"/>
    <path id="o-mouth" stroke="#0f0f0f" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
    <path id="o-sweat" d="M322 84c12 18 16 26 8 34s-20 2-20-8c0-8 6-14 12-26z" fill="#0f0f0f" opacity="0"/></g><g id="o-front"></g>
    <g id="o-cup"><path d="M-20-58h40v20a20 20 0 0 1-40 0z" fill="#ffc53d"/><path d="M-20-52h-12c0 14 6 20 15 22M20-52h12c0 14-6 20-15 22" fill="none" stroke="#ffc53d" stroke-width="6"/><path d="M-5-20h10v11H-5zM-16-10h32V0h-32z" fill="#e09f00"/></g>
    <g id="o-card"><rect x="-27" y="-72" width="54" height="72" rx="9" fill="#0f0f0f"/><path d="M-11-50c2-12 24-11 22 2-2 9-11 8-11 18" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round"/><circle cy="-17" r="4.5" fill="#fff"/></g></g>`;
  const $ = i => s.querySelector('#o-' + i), arms = [];
  // base x, reach, side, held up?
  [[118, 1.0, -1, 1], [142, .92, -1, 0], [164, .7, -1, 0], [188, .52, -1, 0], [212, .52, 1, 0], [236, .7, 1, 0], [258, .92, 1, 0], [282, 1.0, 1, 1]].forEach(([x, r, d, up], i) => {
    const g = document.createElementNS(NS, 'g'); g.innerHTML = `<path fill="${i % 2 ? '#fff' : '#ffe6ea'}"/><g fill="#ff8fa3">${'<circle/>'.repeat(5)}</g>`; $(i % 2 || up ? 'front' : 'back').append(g); arms.push({ x, r, d, up, i, p: g.firstChild, c: [...g.lastChild.children] });
  });
  const MOUTH = { idle: ['M176 218q24 22 48 0', 'none'], think: ['M184 224q18-8 34 2', 'none'], panic: ['M184 232q16-30 32 0q-16 14-32 0z', '#0f0f0f'], happy: ['M166 208h68q-4 34-34 34t-34-34z', '#0f0f0f'], sad: ['M176 232q24-22 48 0', 'none'] };
  const BROW = { idle: ['M130 120q22-12 44-4', 'M226 116q22-8 44 4'], think: ['M130 124q22-6 44 0', 'M226 108q22-14 44-4'], panic: ['M128 122q22-18 46-18', 'M226 104q24 0 46 18'], happy: ['M128 118q24-20 46-6', 'M226 112q22-14 46 6'], sad: ['M130 128q18-16 42-18', 'M228 110q24 2 42 18'] };
  let m = 'idle', lx = 0, ly = 0, tx = 0, ty = 0, kick = 0, blink = 2, cup = true;
  function mood(x) { m = x; const a = MOUTH[x]; $('mouth').setAttribute('d', a[0]); $('mouth').setAttribute('fill', a[1]); $('b1').setAttribute('d', BROW[x][0]); $('b2').setAttribute('d', BROW[x][1]); $('sweat').setAttribute('opacity', x === 'panic' ? 1 : 0); if (calm) draw(0) }
  function draw(t) {
    const sp = { idle: 1.5, think: 1.1, panic: 7, happy: 5, sad: .7 }[m], amp = { idle: 1, think: .7, panic: .9, happy: 1.7, sad: .35 }[m];
    const jump = m === 'happy' ? Math.abs(Math.sin(t * 4.5)) * 24 : Math.sin(t * 1.5) * 6, jit = m === 'panic' ? Math.sin(t * 45) * 3 : 0, k = kick * Math.sin(kick * 14) * .16;
    $('all').setAttribute('transform', `translate(${200 + jit} ${300 - jump}) scale(${1 + k} ${1 - k}) translate(-200 -300)`);
    for (const a of arms) {
      const n = 14, L = [], R = [], held = a.up && m !== 'sad'; let x = a.x, y = 256, ang = held ? (a.d > 0 ? .35 : Math.PI - .35) : Math.PI / 2 - a.d * a.r * .95, cups = [];
      const step = held ? 12.5 : 7 + a.r * 5.2;
      for (let i = 0; i <= n; i++) {
        const u = i / n, w = 21 * (1 - u) + 6 * u, w2 = Math.sin(t * sp + a.i * .9 - u * 3.2) * amp;
        ang += held ? -a.d * (u < .75 ? .2 : .02) + w2 * .035 : a.d * (-.02 - u * .24) * (m === 'sad' ? .2 : 1) + w2 * .07;
        x += Math.cos(ang) * step; y += Math.sin(ang) * step; const nx = -Math.sin(ang) * w, ny = Math.cos(ang) * w; L.push([x + nx, y + ny]); R.unshift([x - nx, y - ny]);
        if (i % 3 === 1) cups.push([x + nx * .35 * a.d, y + ny * .35 * a.d, w * .3]);
      }
      const f = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
      a.p.setAttribute('d', `M${a.x - 22} 246L${L.map(f).join('L')}A6 6 0 0 0 ${f(R[0])}L${R.map(f).join('L')}L${a.x + 22} 246z`);
      a.c.forEach((c, i) => { c.setAttribute('cx', cups[i][0]); c.setAttribute('cy', cups[i][1]); c.setAttribute('r', cups[i][2]) });
      if (a.up) { const g = $(a.d > 0 ? 'cup' : 'card'); g.setAttribute('transform', `translate(${x} ${y + 6}) rotate(${Math.sin(t * sp) * 9 * amp + a.d * 8}) scale(1.15)`); g.setAttribute('opacity', held && (a.d < 0 || cup) ? 1 : 0) }
    }
    lx += (tx - lx) * .16; ly += (ty - ly) * .16; const ex = m === 'think' ? -9 : lx, ey = m === 'think' ? -11 : ly;
    $('look').setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)})`);
    const b = Math.abs(t - blink) < .09 ? .08 : m === 'panic' ? 1.14 : 1; if (t > blink + .1) blink = t + 1.5 + Math.random() * 3.5; $('eyes').setAttribute('transform', `translate(0 166) scale(1 ${b}) translate(0 -166)`); kick *= .94;
  }
  addEventListener('pointermove', e => { const r = s.getBoundingClientRect(); if (!r.width) return; const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height * .42, d = Math.hypot(dx, dy) || 1, q = Math.min(1, d / 120) * 14; tx = dx / d * q; ty = dy / d * q }, { passive: true });
  mood('idle');
  if (calm) draw(0); else (function loop(n) { if (s.isConnected && s.getBoundingClientRect().bottom > 0) draw(n / 1000); requestAnimationFrame(loop) })(0);
  return { el: s, put: e => e.append(s), mood, poke: () => { kick = 1 }, draw };
})();
