/* تحدي اتحداك. الأسئلة بتتصحح بالخادم (functions atd_*), وجهاز اللاعب بيحفظ رمز عشوائي يعرّف عليه. */
(() => {
const $ = i => document.getElementById(i), C = window.TFA_CONFIG, PUBLIC = 'https://alzbymndhr7-lab.github.io/technofact1/atahadaak/';
const YT = 'https://www.youtube.com/@atahadaak?sub_confirmation=1', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), pick = a => a[Math.random() * a.length | 0];
const store = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} } };
const sec = ms => (ms / 1000).toFixed(1) + ' ثانية';
const CUP = '<svg viewBox="0 0 48 48" role="img" aria-label="كأس"><path d="M12 6h24v12a12 12 0 0 1-24 0z" fill="#ffc53d"/><path d="M12 10H5c0 8 3 12 9 13M36 10h7c0 8-3 12-9 13" fill="none" stroke="#ffc53d" stroke-width="3.5"/><path d="M21 29h6v7h-6zM14 36h20v6H14z" fill="#e09f00"/></svg>';
const av = p => p.avatar ? `<img class="av" src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer">` : `<span class="av">${esc([...(p.name || '؟')][0])}</span>`;
const NET = 'ما قدرنا نوصل للخادم. تأكد من الإنترنت وجرّب كمان مرة.';
const ERR = { already_played: 'لعبت هالتحدي قبل. استنّى التحدي الجاي.', time_over: 'خلص الوقت قبل ما توصل إجاباتك.', no_round: 'ما في تحدي شغّال هلأ.', bad_name: 'اكتب اسمك من حرفين لـ40 حرف، بدون روابط.', bad_photo: 'هالصورة ما زبطت، جرّب صورة ثانية.', busy: 'في ضغط كبير هلأ، جرّب بعد دقايق.' };
const PRACTICE = [['أي حيوان هو الأطول بالعالم؟', ['الفيل', 'الزرافة', 'الجمل', 'الدب'], 1], ['كم رجل للعنكبوت؟', ['ثماني', 'ست', 'عشر', 'أربع'], 0], ['مين الثديي الوحيد اللي بيطير طيران حقيقي؟', ['السنجاب الطائر', 'البومة', 'الخفاش', 'النعامة'], 2]];
let st = {}, vs = null, photo = null, mem = null, tick = 0, keys = null;
const vsId = new URLSearchParams(location.search).get('vs') || '', token = () => store.get('atd-token') || mem;
async function rpc(fn, a) {
  const r = await fetch(C.SUPABASE_URL + '/rest/v1/rpc/' + fn, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: C.SUPABASE_ANON_KEY, Authorization: 'Bearer ' + C.SUPABASE_ANON_KEY }, body: JSON.stringify(a || {}) });
  const t = await r.text(); let d = null; try { d = t ? JSON.parse(t) : null } catch (e) {} if (!r.ok) throw new Error((d && d.message) || 'http'); return d;
}
/* ---------- sound ---------- */
let ac = null, on = store.get('atd-mute') !== '1';
function tone(f, d = .12, type = 'triangle', at = 0, to = f, v = .16) { if (!on) return; try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d) } catch (e) {} }
const S = { splat: () => { tone(240, .2, 'sine', 0, 60, .3); tone(700, .07, 'square', 0, 180, .05) }, tick: () => tone(1100, .04, 'square', 0, 1100, .05), boop: () => tone(330, .16, 'sine', 0, 760, .2), win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, .3, 'triangle', i * .11)), meh: () => [392, 370, 330].forEach((f, i) => tone(f, .3, 'triangle', i * .18)) };
const label = () => { $('snd').textContent = on ? 'الصوت شغّال' : 'الصوت مطفي'; $('snd').setAttribute('aria-pressed', on) }; label();
$('snd').onclick = () => { on = !on; store.set('atd-mute', on ? null : '1'); label(); S.boop() };
/* ---------- ink + confetti on one canvas ---------- */
const cv = $('fx'), g = cv.getContext('2d'); let inkA = null, bits = [], run = false;
function blob(x, y, r, p) { g.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * 6.2832, q = r * (1 + .1 * Math.sin(a * 5 + p) + .06 * Math.sin(a * 11 - p * 2)); g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } g.fill() }
function ink(x, y, color, mid) {
  if (calm) return mid();
  if (inkA && !inkA.done) { inkA.done = 1; inkA.mid() }
  inkA = { x, y, color, mid, t: performance.now(), done: 0, p: Math.random() * 6, d: Array.from({ length: 12 }, () => [Math.random() * 6.28, .3 + Math.random() * .6, 8 + Math.random() * 26]) }; go();
}
function confetti(n) { if (calm) return; for (let i = 0; i < n; i++) bits.push({ x: innerWidth / 2 + (Math.random() - .5) * innerWidth * .5, y: innerHeight * .4, vx: (Math.random() - .5) * 17, vy: -8 - Math.random() * 15, r: Math.random() * 6, w: 8 + Math.random() * 11, c: pick(['#fff', '#0f0f0f', '#ffc53d', '#fff']) }); go() }
function go() { if (run) return; run = true; requestAnimationFrame(frame) }
function frame(now) {
  const W = innerWidth, H = innerHeight; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H } g.clearRect(0, 0, W, H);
  if (inkA) {
    const a = inkA, e = now - a.t, max = Math.hypot(Math.max(a.x, W - a.x), Math.max(a.y, H - a.y)) * 1.2, IN = 260, OUT = 340; g.fillStyle = a.color;
    if (e < IN) { const u = Math.max(0, e / IN); blob(a.x, a.y, max * u * u, a.p); a.d.forEach(([q, s, r]) => { g.beginPath(); g.arc(a.x + Math.cos(q) * s * max * Math.sqrt(u), a.y + Math.sin(q) * s * max * Math.sqrt(u), r * (.4 + u), 0, 7); g.fill() }) }
    else { if (!a.done) { a.done = 1; a.mid() } const u = Math.min(1, (now - a.t - IN) / OUT); g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'destination-out'; blob(a.x, a.y, max * u, a.p + 2); g.globalCompositeOperation = 'source-over'; if (u >= 1 && inkA === a) inkA = null }
  }
  bits = bits.filter(b => b.y < H + 30); for (const b of bits) { b.vy += .42; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += .18; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.scale(1, Math.cos(b.r * 2)); g.fillStyle = b.c; g.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * .66); g.restore() }
  if (inkA || bits.length) requestAnimationFrame(frame); else { run = false; g.clearRect(0, 0, W, H) }
}
const mid = el => { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2] };
/* ---------- page ---------- */
$('bub').innerHTML = Array.from({ length: 14 }, (_, i) => { const s = 12 + (i * 37) % 70; return `<i style="left:${(i * 71) % 100}%;width:${s}px;height:${s}px;animation-duration:${9 + (i * 5) % 12}s;animation-delay:-${(i * 3.7) % 14}s"></i>` }).join('');
Octo.put($('home-octo'));
Octo.el.onclick = e => { Octo.poke(); S.boop(); if (!document.body.classList.contains('play')) { const [x, y] = [e.clientX, e.clientY]; for (let i = 0; i < 14; i++) bits.push({ x, y, vx: (Math.random() - .5) * 13, vy: -4 - Math.random() * 9, r: 1, w: 6 + Math.random() * 12, c: '#0f0f0f' }); if (!calm) go(); else bits = [] } };
function first() {
  const w = (st.board || [])[0], t = w || st.last, e = $('first'); e.hidden = !st.round && !t;
  e.innerHTML = `<div class="in">${t ? `<span class="num">1</span>${CUP}${av(t)}<h2>${esc(t.name)}</h2><small>${w ? '' : 'بطل التحدي الماضي، '}<bdi dir="ltr">${t.score}/10</bdi> خلال ${sec(t.ms)}</small>` : `<span class="num">1</span>${CUP}<h2 style="font-size:clamp(26px,5vw,44px)">المركز الأول فاضي. مين بياخذه؟</h2>`}</div>`;
}
function board() {
  const b = st.board || []; $('board').hidden = !b.length; if (!b.length) return;
  $('cnt').textContent = `${st.round.title}، لعب ${st.round.players}. عند التعادل بيفوز الأسرع.`;
  $('pod').innerHTML = [1, 0, 2].map(i => b[i] ? `<div class="p${i + 1}">${av(b[i])}<b>${esc(b[i].name)}</b><small><bdi dir="ltr">${b[i].score}/10</bdi>، ${sec(b[i].ms)}</small><span class="st">${i + 1}</span></div>` : '').join('');
  $('rows').innerHTML = b.slice(3).map(p => `<li><span class="n">${p.rank}</span>${av(p)}<span class="nm">${esc(p.name)}</span><bdi dir="ltr"><b>${p.score}/10</b></bdi><small>${sec(p.ms)}</small></li>`).join('');
}
function mode(play) { document.body.classList.toggle('play', play); $('hero').hidden = play; $('site').hidden = play; document.querySelector('footer').hidden = play; $('game').hidden = !play; if (play) { $('first').hidden = $('board').hidden = true; Octo.put($('game-octo')) } else { Octo.put($('home-octo')); first(); board() } scrollTo({ top: 0, behavior: 'instant' }) }
const TITLE = document.querySelector('#hero .say').innerHTML;
const say = (h, acts) => { document.querySelector('#hero .say').innerHTML = h + `<div class="acts" id="cta">${acts}</div>` };
function home() {
  clearInterval(tick); keys = null; document.body.classList.remove('hurry'); mode(false); Octo.mood('idle'); $('del').hidden = !st.me;
  if (!st.round) { say('<h1>التحدي الجاي قريباً</h1><p id="sub">اشترك بالقناة عشان تعرف أول واحد.</p>', `<a class="go" href="${YT}">روح على القناة</a>`); return }
  const pl = st.me && st.me.play; if (pl && pl.done) return result(pl, false);
  document.querySelector('#hero .say').innerHTML = TITLE;
  if (vs) $('sub').insertAdjacentHTML('beforebegin', `<p class="msg"><b>${esc(vs.name)}</b> جاب ${vs.score} من 10. بتقدر تغلبه؟</p>`);
  if (st.round.video) $('sub').insertAdjacentHTML('beforeend', ` <a href="${esc(st.round.video)}" target="_blank" rel="noopener">احضر فيديو التحدي أول</a>، في سؤال جوابه هناك.`);
  $('cta').innerHTML = `<button class="go" id="play">${pl ? 'كمّل التحدي' : 'يلا، اتحداني'}</button><button class="alt" id="try">جرّب 3 أسئلة</button>`;
  $('play').onclick = () => { S.boop(); $('join').showModal() }; $('try').onclick = e => ink(...mid(e.currentTarget), '#0f0f0f', practice);
  if (st.me) { $('nm').value = st.me.name; $('show').checked = st.me.show; if (st.me.avatar) preview(st.me.avatar) }
}
const preview = u => { const i = new Image(); i.alt = ''; i.src = u; $('pv').replaceChildren(i) };
/* square 160px JPEG made on the device: the original file never leaves it */
$('ph').onchange = async e => {
  const f = e.target.files[0]; if (!f) return; const url = URL.createObjectURL(f); $('er').textContent = '';
  try {
    const i = new Image(); i.src = url; await i.decode(); const m = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement('canvas'), k = c.getContext('2d'); c.width = c.height = 160;
    k.fillStyle = '#fff'; k.fillRect(0, 0, 160, 160); k.drawImage(i, (i.naturalWidth - m) / 2, (i.naturalHeight - m) / 2, m, m, 0, 0, 160, 160); photo = c.toDataURL('image/jpeg', .8); preview(photo); S.boop();
  } catch (x) { photo = null; $('er').textContent = ERR.bad_photo }
  URL.revokeObjectURL(url);
};
$('cl').onclick = () => $('join').close();
$('gf').onsubmit = async e => {
  e.preventDefault(); const b = $('go'); b.disabled = true; $('er').textContent = ''; const at = mid(b);
  let t = token(); if (!t) { t = crypto.randomUUID() + crypto.randomUUID(); store.set('atd-token', t) } mem = t;
  try { await rpc('atd_guest', { p_token: t, p_name: $('nm').value, p_photo: photo, p_show: $('show').checked }); const d = await rpc('atd_start', { p_token: t }), end = performance.now() + d.left * 1000; $('join').close(); S.splat(); ink(...at, '#0f0f0f', () => quiz(d, end)) }
  catch (x) { $('er').textContent = ERR[x.message] || NET }
  b.disabled = false;
};
const LET = ['أ', 'ب', 'ج', 'د'], CHAT = ['أكيد؟', 'هممم…', 'سريع إنت!', 'واثق من حالك!', 'قلبي الثالث دق', 'يا ساتر', 'كمّل كمّل', 'شو هالتركيز!'];
function bubble(t) { const b = $('bubble'); b.textContent = t; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(bubble.t); bubble.t = setTimeout(() => b.classList.remove('on'), 1500) }
function card(i, n, q, options, choose) {
  $('seg').innerHTML = $('seg').childElementCount === n ? $('seg').innerHTML : '<i></i>'.repeat(n); $('seg').style.gridTemplateColumns = `repeat(${n},1fr)`; [...$('seg').children].forEach((e, k) => e.className = k < i ? 'f' : k === i ? 'now' : '');
  $('no').textContent = `سؤال ${i + 1} من ${n}`; const h = $('q').cloneNode(); h.textContent = q; $('q').replaceWith(h);
  $('op').innerHTML = options.map((o, k) => `<button data-k="${k}" data-l="${LET[k]}">${esc(o)}</button>`).join(''); let used = false;
  const hit = b => { if (!b || used) return; used = true; keys = null; if (navigator.vibrate) navigator.vibrate(25); Octo.poke(); S.splat(); choose(+b.dataset.k, b) };
  $('op').onclick = e => hit(e.target.closest('button')); keys = k => hit($('op').children[k]);
}
addEventListener('keydown', e => { const k = '1234'.indexOf(e.key); if (keys && k >= 0 && e.key) keys(k) });
function quiz(d, end) {
  const key = 'atd-' + d.play, N = d.questions.length; let ans = [], sent = false, last = 99; try { ans = JSON.parse(store.get(key)) || [] } catch (e) {}
  mode(true); Octo.mood('think'); bubble('يلا نبلّش!');
  const send = async () => {
    if (sent) return; sent = true; clearInterval(tick); keys = null; document.body.classList.remove('hurry'); $('no').textContent = ''; $('q').textContent = 'الأخطبوط بيصحّح…'; $('op').innerHTML = '';
    for (let n = 0; ; n++) try { st = await rpc('atd_submit', { p_play: d.play, p_answers: ans, p_token: token() }); break }
      catch (e) { if (ERR[e.message] || n > 2) { try { st = await rpc('atd_state', { p_token: token() }) } catch (x) { $('q').textContent = NET; $('op').innerHTML = '<button data-l="↻">حدّث الصفحة</button>'; $('op').onclick = () => location.reload(); return } break } await new Promise(r => setTimeout(r, 800)) }
    store.set(key, null); const pl = st.me && st.me.play;
    ink(innerWidth / 2, innerHeight / 2, '#ff0033', () => { mode(false); $('del').hidden = !st.me; pl && pl.done ? result(pl, true) : home() });
  };
  const draw = () => { const i = ans.length; if (i >= N) return send(); const q = d.questions[i]; card(i, N, q.q + (q.video ? ' (الجواب بالفيديو)' : ''), q.options, (k, b) => { ans.push(k); store.set(key, JSON.stringify(ans)); ink(...mid(b), '#ff0033', () => { if (!sent) { draw(); if (ans.length < N && Math.random() < .6) bubble(pick(CHAT)) } }) }) };
  const clock = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); if (s === last) return; last = s; $('clock').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); if (s <= 30 && !document.body.classList.contains('hurry') && !sent) { document.body.classList.add('hurry'); Octo.mood('panic'); bubble('الوقت الوقت!') } if (s <= 10 && s) S.tick(); if (!s) send() };
  clearInterval(tick); tick = setInterval(clock, 200); draw(); clock();
}
function practice() {
  let i = 0, ok = 0; mode(true); Octo.mood('think'); $('clock').textContent = 'تجربة';
  const draw = () => {
    if (i === 3) { mode(false); Octo.mood(ok === 3 ? 'happy' : 'idle'); if (ok === 3) confetti(90); say(`<h1 class="score" dir="ltr">${ok}<small>/3</small></h1><p class="verdict">هاي كانت تسخين. التحدي أصعب.</p>`, '<button class="go" id="bk">ارجع للتحدي</button>'); $('cta').style.marginTop = '20px'; $('bk').onclick = home; return }
    const [q, o, c] = PRACTICE[i]; card(i, 3, q, o, (k, b) => { const good = k === c; if (good) ok++; else b.className = 'no'; $('op').children[c].className = 'ok'; Octo.mood(good ? 'happy' : 'sad'); good ? S.win() : S.meh(); bubble(good ? 'صح عليك!' : 'راحت عليك'); i++; setTimeout(() => ink(...mid($('op').children[c]), '#ff0033', () => { Octo.mood('think'); draw() }), 1200) });
  };
  draw();
}
function result(p, fresh) {
  document.body.classList.toggle('after', fresh);
  if (p.ms == null) { Octo.mood('sad'); say('<h1>خلص وقتك</h1><p id="sub">المحاولة انحسبت قبل ما تكمّل. جهّز حالك للتحدي الجاي.</p>', `<a class="go" href="${YT}">اشترك بالقناة</a>`); return }
  const n = p.score, me = st.me, text = `جبت ${n} من 10 بتحدي «اتحداك». بتقدر تغلبني؟`, url = PUBLIC + '?vs=' + p.id;
  const v = n === 10 ? (me.show ? 'أسطورة! استنّى اسمك بالفيديو الجاي' : 'أسطورة! علامة كاملة') : n >= 8 ? 'قريب كثير من الكاملة!' : n >= 5 ? 'مش بطّال، بس الأخطبوط أذكى' : 'الأخطبوط غلبك هالمرة';
  say(`<h1 class="score" dir="ltr"><span id="num">${fresh && !calm ? 0 : n}</span><small>/10</small></h1><p class="verdict">${v}</p><p id="sub">ترتيبك ${p.rank} من ${st.round.players}، ووقتك ${sec(p.ms)}. الأجوبة الصحيحة بتنكشف بالفيديو الجاي.${me.photo_wait && me.show ? ' صورتك وصلت، وبتظهر بعد موافقة إدارة القناة.' : ''}</p>`,
    `<a class="go" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}">تحدّى صاحبك</a><button class="alt" id="st">بطاقة للستوري</button><button class="alt" id="cp">انسخ الرابط</button><a class="alt" href="${YT}" target="_blank" rel="noopener">اشترك بالقناة</a>`);
  const end = () => { Octo.mood(n >= 8 ? 'happy' : n >= 5 ? 'idle' : 'sad'); if (fresh) { n >= 5 ? S.win() : S.meh(); if (n >= 5) confetti(n * 18) } };
  if (fresh && !calm) { let k = 0; Octo.mood('think'); const up = () => { if (!$('num')) return; $('num').textContent = k; if (k) tone(300 + k * 70, .1); if (k++ < n) setTimeout(up, 130 + k * 12); else end() }; setTimeout(up, 350) } else end();
  $('cp').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(text + '\n' + url); b.textContent = 'انتسخ' } catch (x) { b.textContent = url } };
  $('st').onclick = async e => { const b = e.target; b.disabled = true; try { await story(p, me) } catch (x) { if (x.name !== 'AbortError') b.textContent = 'ما زبطت البطاقة' } b.disabled = false };
}
/* 1080x1920 card for stories, drawn on the device */
async function story(p, me) {
  const c = document.createElement('canvas'), k = c.getContext('2d'); c.width = 1080; c.height = 1920; k.fillStyle = '#ff0033'; k.fillRect(0, 0, 1080, 1920); k.fillStyle = '#d1002a';[[120, 300, 90], [930, 520, 130], [90, 1000, 60], [980, 1150, 70], [820, 180, 40]].forEach(([x, y, r]) => { k.beginPath(); k.arc(x, y, r, 0, 7); k.fill() });
  const s = Octo.el.cloneNode(true); s.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); s.setAttribute('viewBox', '-40 -20 480 440'); s.setAttribute('width', 980); s.setAttribute('height', 898); const i = new Image(); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(s)); await i.decode();
  await document.fonts.load('100px Lalezar', 'اتحداك 10'); k.textAlign = 'center'; k.direction = 'rtl'; const tx = (t, y, z, col) => { k.fillStyle = col; do k.font = z + 'px Lalezar'; while (k.measureText(t).width > 960 && (z -= 4)); k.fillText(t, 540, y) };
  tx(me.name, 250, 120, '#fff'); k.direction = 'ltr'; tx(p.score + '/10', 600, 390, '#0f0f0f'); k.direction = 'rtl'; k.drawImage(i, 50, 665, 980, 898); k.fillStyle = '#0f0f0f'; k.fillRect(0, 1580, 1080, 340); tx('اتحداك تغلبني', 1745, 150, '#fff'); tx('الرابط بقناة اتحداك على يوتيوب', 1850, 60, '#fff');
  const f = new File([await new Promise(r => c.toBlob(r, 'image/png'))], 'atahadaak.png', { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [f] }) && matchMedia('(pointer:coarse)').matches) return navigator.share({ files: [f] });
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
$('del').onclick = async e => { const b = e.target; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'أكيد؟ اضغط مرة ثانية للحذف النهائي'; return } try { await rpc('atd_forget', { p_token: token() }); store.set('atd-token', null); location.reload() } catch (x) { b.textContent = 'ما زبط الحذف، جرّب بعد شوي' } };
fetch('../data/posts.json').then(r => r.json()).then(a => { a = a.filter(p => p.status === 'published' && p.ar && p.ar.title && p.cover).slice(0, 3); if (!a.length) return; $('arts').innerHTML = a.map(p => `<a href="../p/${encodeURIComponent(p.slug)}/"><img src="../${esc(p.cover)}" alt="" loading="lazy"><span>${esc(p.ar.title)}</span></a>`).join(''); $('news').hidden = false }).catch(() => {});
(async () => {
  try { const [s, v] = await Promise.all([rpc('atd_state', { p_token: token() }), /^[0-9a-f-]{36}$/.test(vsId) ? rpc('atd_vs', { p_play: vsId }).catch(() => null) : null]); st = s; vs = v; home() }
  catch (e) { say(`<h1>انقطع الخط</h1><p id="sub">${NET}</p>`, '<button class="go" id="re">حدّث الصفحة</button>'); $('re').onclick = () => location.reload() }
})();
})();
