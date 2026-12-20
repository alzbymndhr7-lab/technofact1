/* تحدي اتحداك: login through Google, questions graded on the server (functions atd_*). */
(() => {
const $ = i => document.getElementById(i), C = window.TFA_CONFIG, HERE = location.origin + location.pathname;
const PUBLIC = 'https://alzbymndhr7-lab.github.io/technofact1/atahadaak/';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} } };
const sec = ms => (ms / 1000).toFixed(1) + ' ثانية';
const CUP = '<svg viewBox="0 0 48 48" role="img" aria-label="كأس"><path d="M12 6h24v12a12 12 0 0 1-24 0z" fill="#e2a91b"/><path d="M12 10H5c0 8 3 12 9 13M36 10h7c0 8-3 12-9 13" fill="none" stroke="#e2a91b" stroke-width="3.5"/><path d="M21 29h6v7h-6zM14 36h20v6H14z" fill="#e2a91b"/></svg>';
const av = p => p.avatar ? `<img class="av" src="${esc(p.avatar)}" alt="" referrerpolicy="no-referrer">` : `<span class="av">${esc([...(p.name || '؟')][0])}</span>`;
const ERR = { login_required: 'سجّل دخولك أول.', already_played: 'لعبت هالتحدي قبل. استنّى التحدي الجاي.', time_over: 'خلص الوقت قبل ما توصل إجاباتك.', no_round: 'ما في تحدي شغّال هلأ.' };
const PRACTICE = [['أي حيوان هو الأطول بالعالم؟', ['الفيل', 'الزرافة', 'الجمل'], 1], ['كم رجل للعنكبوت؟', ['ثماني', 'ست', 'عشر'], 0], ['مين الثديي الوحيد اللي بيطير طيران حقيقي؟', ['السنجاب الطائر', 'البومة', 'الخفاش'], 2]];
let sb, st = {}, user = null, google = false, tick = 0, vs = null;
const vsId = new URLSearchParams(location.search).get('vs') || '';

async function rpc(fn, a) { const { data, error } = await sb.rpc(fn, a); if (error) throw new Error(error.message); return data }
const fail = e => { $('main').innerHTML = `<p class="msg">${esc(ERR[e.message] || 'ما قدرنا نوصل للخادم. تأكد من الإنترنت وجرّب كمان مرة.')}</p><button id="re">حدّث الصفحة</button>`; $('re').onclick = () => location.reload() };

function hero() {
  const w = (st.board || [])[0], l = st.last, t = w || l;
  if (!t) return;
  $('top').innerHTML = `<div class="w"><div class="who"><span class="one">1${CUP}</span>${av(t)}<h1>${esc(t.name)}</h1></div><p>${w ? 'المتصدّر،' : 'بطل التحدي الماضي،'} ${t.score} من 10 خلال ${sec(t.ms)}</p></div>`;
}
function board() {
  const b = st.board || []; $('list').hidden = !b.length; if (!b.length) return;
  $('cnt').textContent = `${st.round.title}، لعب ${st.round.players}. عند التعادل بيفوز الأسرع.`;
  $('board').innerHTML = b.map(p => `<li><span class="n">${p.rank}</span>${av(p)}<span class="nm">${esc(p.name)}</span><span class="s"><bdi dir="ltr">${p.score}/10</bdi> <small><bdi>${sec(p.ms)}</bdi></small></span></li>`).join('');
}
function home() {
  clearInterval(tick); hero(); board(); $('out').hidden = $('del').hidden = !user;
  if (!st.round) { $('main').innerHTML = '<h2>التحدي الجاي قريباً</h2><p>تابع القناة عشان تعرف أول واحد.</p><a class="b p" href="https://www.youtube.com/@atahadaak">روح على القناة</a>'; return }
  const pl = st.me && st.me.play;
  if (pl && pl.done) return result(pl);
  const hi = vs ? `<p class="msg"><b>${esc(vs.name)}</b> جاب ${vs.score} من 10. بتقدر تغلبه؟</p>` : '';
  const head = `${hi}<h2>${esc(st.round.title)}</h2><p>10 أسئلة بثلاث دقائق، ومحاولة وحدة. أصحاب العلامة الكاملة بيطلع اسمهم وصورتهم بالفيديو الجاي.</p>${st.round.video ? `<p><a href="${esc(st.round.video)}" target="_blank" rel="noopener">احضر فيديو التحدي أول</a>، في سؤال جوابه هناك.</p>` : ''}`;
  if (!user) {
    $('main').innerHTML = head + `<div class="row act"><button class="p" id="in" ${google ? '' : 'disabled'}>${google ? 'ادخل بحساب يوتيوب (Google)' : 'التسجيل بيفتح قريباً'}</button><button id="try">جرّب 3 أسئلة</button></div><p class="small">حساب يوتيوب هو نفسه حساب Google. بناخذ منه الاسم والصورة والإيميل بس، وما بنقدر ندخل على قناتك.</p>`;
    $('in').onclick = login; $('try').onclick = practice; return;
  }
  $('main').innerHTML = head + `<label class="check"><input type="checkbox" id="age"><span>عمري 13 سنة أو أكثر، وإذا كنت تحت 18 فأهلي موافقين.</span></label>
  <label class="check"><input type="checkbox" id="show"><span>موافق يظهر اسمي وصورتي بالموقع وبفيديو القناة. بدونها بتظهر باسم «لاعب».</span></label>
  <label class="check"><input type="checkbox" id="mail"><span>ابعثولي إيميل مع كل تحدي جديد.</span></label>
  <p class="act"><button class="p" id="go" disabled>${pl ? 'كمّل التحدي' : 'ابدأ، والوقت بيمشي'}</button></p>`;
  if (st.me) { $('show').checked = st.me.show; $('mail').checked = st.me.notify }
  $('age').onchange = e => $('go').disabled = !e.target.checked;
  $('go').onclick = start;
}
async function login() {
  store.set('atd-vs', vsId || null);
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HERE, queryParams: { prompt: 'select_account' } } });
  if (error) fail(error);
}
async function start() {
  const b = $('go'); b.disabled = true;
  try { const d = await rpc('atd_start', { p_show: $('show').checked, p_notify: $('mail').checked }); quiz(d) } catch (e) { fail(e) }
}
function quiz(d) {
  const key = 'atd-' + d.play, end = performance.now() + d.left * 1000; let ans = [], sent = false;
  try { ans = JSON.parse(store.get(key)) || [] } catch (e) {}
  $('list').hidden = true;
  $('main').innerHTML = '<div id="play"><div class="row"><span id="no"></span><span class="clock" id="ck" role="timer"></span></div><div class="bar"><i id="pb"></i></div><h2 id="q" aria-live="polite"></h2><div class="opts" id="op"></div></div>';
  const send = async () => {
    if (sent) return; sent = true; clearInterval(tick); $('main').innerHTML = '<p>بنصحّح إجاباتك…</p>';
    for (let n = 0; ; n++) try { st = await rpc('atd_submit', { p_play: d.play, p_answers: ans }); break }
      catch (e) { if (ERR[e.message] || n > 2) { try { st = await rpc('atd_state') } catch (x) { return fail(e) } break } await new Promise(r => setTimeout(r, 800)) }
    store.set(key, null); home(); scrollTo(0, 0);
  };
  const draw = () => {
    const i = ans.length; if (i >= d.questions.length) return send();
    const q = d.questions[i]; $('no').textContent = `سؤال ${i + 1} من ${d.questions.length}`; $('pb').style.width = i * 100 / d.questions.length + '%';
    $('q').textContent = q.q + (q.video ? ' (الجواب بالفيديو)' : '');
    $('op').innerHTML = q.options.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('');
    $('op').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('op').onclick = null; ans.push(+b.dataset.k); store.set(key, JSON.stringify(ans)); draw() };
  };
  const clock = () => { const s = Math.max(0, Math.ceil((end - performance.now()) / 1000)); if ($('ck')) $('ck').textContent = (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); if (!s) send() };
  clearInterval(tick); tick = setInterval(clock, 250); draw(); if (!sent) clock();
}
function result(p) {
  if (p.ms == null) { $('main').innerHTML = '<h2>خلص وقتك قبل ما تكمّل</h2><p>المحاولة انحسبت. جهّز حالك للتحدي الجاي.</p>'; return }
  const full = p.score === 10, text = `جبت ${p.score} من 10 بتحدي «اتحداك». بتقدر تغلبني؟`, url = PUBLIC + '?vs=' + p.id;
  $('main').innerHTML = `<div class="score">${p.score}/10</div><h2>${full ? (st.me.show ? 'علامة كاملة! استنّى اسمك بالفيديو الجاي.' : 'علامة كاملة!') : 'ترتيبك ' + p.rank + ' من ' + st.round.players}</h2><p class="small">${full ? 'ترتيبك ' + p.rank + '، ' : ''}وقتك ${sec(p.ms)}</p>
  <ul class="marks" aria-label="نتيجة كل سؤال">${(p.marks || []).map((m, i) => `<li class="${m ? 'y' : ''}" aria-label="سؤال ${i + 1} ${m ? 'صح' : 'غلط'}">${m ? '✓' : '✕'}</li>`).join('')}</ul>
  <div class="row act"><a class="b p" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(text + '\n' + url)}">تحدّى صاحبك على واتساب</a><button id="cp">انسخ رابط التحدي</button></div>
  <p class="small">الأجوبة الصحيحة بتنكشف بالفيديو الجاي. <a href="https://www.youtube.com/@atahadaak" target="_blank" rel="noopener">القناة</a></p>`;
  $('cp').onclick = async e => { const b = e.target; try { await navigator.clipboard.writeText(text + '\n' + url); b.textContent = 'انتسخ' } catch (x) { b.textContent = url } };
}
function practice() {
  let i = 0, ok = 0; $('list').hidden = true;
  const draw = () => {
    if (i === PRACTICE.length) { $('main').innerHTML = `<div class="score">${ok}/3</div><h2>هاي كانت تجربة. التحدي الحقيقي أصعب.</h2><p><button class="p" id="bk">ارجع للتحدي</button></p>`; $('bk').onclick = home; return }
    const [q, o, c] = PRACTICE[i];
    $('main').innerHTML = `<div id="play"><span>تجربة، سؤال ${i + 1} من 3</span><h2>${q}</h2><div class="opts" id="op">${o.map((x, k) => `<button data-k="${k}">${x}</button>`).join('')}</div></div>`;
    $('op').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('op').onclick = null; const k = +b.dataset.k; if (k === c) ok++; else b.className = 'no'; $('op').children[c].className = 'ok'; i++; setTimeout(draw, 1100) };
  };
  draw();
}
$('out').onclick = async () => { await sb.auth.signOut(); location.reload() };
$('del').onclick = async e => { const b = e.target; if (!b.dataset.s) { b.dataset.s = 1; b.textContent = 'أكيد؟ اضغط مرة ثانية للحذف النهائي'; return } try { await rpc('atd_forget'); await sb.auth.signOut({ scope: 'local' }); location.reload() } catch (x) { b.textContent = 'ما زبط الحذف، جرّب بعد شوي' } };
(async () => {
  try {
    sb = window.supabase.createClient(C.SUPABASE_URL, C.SUPABASE_ANON_KEY);
    const { data } = await sb.auth.getSession(); user = data.session && data.session.user;
    const id = vsId || (user && store.get('atd-vs')) || '';
    const [s, set, v] = await Promise.all([rpc('atd_state'), fetch(C.SUPABASE_URL + '/auth/v1/settings', { headers: { apikey: C.SUPABASE_ANON_KEY } }).then(r => r.json()).catch(() => ({})), /^[0-9a-f-]{36}$/.test(id) ? rpc('atd_vs', { p_play: id }).catch(() => null) : null]);
    st = s; google = !!(set.external && set.external.google); vs = v; home();
  } catch (e) { fail(e) }
})();
})();
