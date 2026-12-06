// Facebook Page + Instagram publishing through the Meta Graph API.
// publish() never throws: every outcome is {state:'done',postId} or {state:'failed',error}.

export const GRAPH_VERSION = 'v26.0';
const G = `https://graph.facebook.com/${GRAPH_VERSION}`;
const POLL_EVERY_MS = 10_000;
const POLL_MAX = 30;

export function explainError(err) {
  const code = Number(err?.code);
  const msg = String(err?.message || err?.error_user_msg || 'خطأ غير معروف');
  if (code === 190 || code === 102) return 'انتهت صلاحية مفتاح Meta أو أُلغي — أنشئ مفتاحاً جديداً وحدّث META_PAGE_TOKEN. (' + msg + ')';
  if (code === 10 || code === 200 || (code >= 200 && code < 300)) return 'المفتاح لا يملك صلاحية النشر المطلوبة — راجع صلاحيات التطبيق. (' + msg + ')';
  if (code === 4 || code === 17 || code === 32 || code === 613) return 'تجاوزت حد الطلبات عند Meta — ستعاد المحاولة لاحقاً. (' + msg + ')';
  if (code === 9004 || code === 2207026 || code === 2207052 || code === 352) return 'تعذّر على Meta قراءة الملف أو صيغته غير مقبولة (تأكد أنه MP4 أو JPG وأن الرابط يعمل). (' + msg + ')';
  return `Graph ${err?.code ?? '?'}: ${msg}`;
}

class GraphError extends Error {}

async function call(deps, url, params, { method = 'POST', headers } = {}) {
  const opt = { method, headers: { ...(headers || {}) } };
  if (params) {
    opt.body = new URLSearchParams(params).toString();
    opt.headers['Content-Type'] = 'application/x-www-form-urlencoded';
  }
  const res = await deps.fetch(url, opt);
  let json = {};
  try { json = await res.json(); } catch { json = {}; }
  if (json?.error) throw new GraphError(explainError(json.error));
  if (!res.ok) throw new GraphError(`HTTP ${res.status}`);
  return json;
}

async function facebook(item, mediaUrl, env, deps) {
  const token = env.token, page = env.pageId, cap = item.caption || '';
  if (item.type === 'text') {
    const j = await call(deps, `${G}/${page}/feed`, { message: cap, access_token: token });
    return j.id;
  }
  if (item.type === 'image') {
    const j = await call(deps, `${G}/${page}/photos`, { url: mediaUrl, caption: cap, access_token: token });
    return j.post_id || j.id;
  }
  // reel
  const start = await call(deps, `${G}/${page}/video_reels`, { upload_phase: 'start', access_token: token });
  const vid = start.video_id;
  if (!vid) throw new GraphError('لم تُرجع Meta رقم الفيديو عند بدء الرفع.');
  await call(deps, `https://rupload.facebook.com/video-upload/${GRAPH_VERSION}/${vid}`, null,
    { headers: { Authorization: `OAuth ${token}`, file_url: mediaUrl } });
  const fin = await call(deps, `${G}/${page}/video_reels`, {
    upload_phase: 'finish', video_id: vid, video_state: 'PUBLISHED', description: cap, access_token: token,
  });
  if (fin.success === false) throw new GraphError('رفضت Meta نشر الريل.');
  return fin.post_id || vid;
}

async function instagram(item, mediaUrl, env, deps) {
  const token = env.token, ig = env.igUserId;
  const params = { caption: item.caption || '', access_token: token };
  if (item.type === 'reel') Object.assign(params, { media_type: 'REELS', video_url: mediaUrl });
  else if (item.type === 'image') params.image_url = mediaUrl;
  else throw new GraphError('إنستغرام لا يقبل منشوراً نصياً بدون صورة أو فيديو.');
  const c = await call(deps, `${G}/${ig}/media`, params);
  if (!c.id) throw new GraphError('لم تُرجع إنستغرام رقم الحاوية.');
  let ready = false;
  for (let i = 0; i < POLL_MAX; i++) {
    const s = await call(deps, `${G}/${c.id}?fields=status_code,status&access_token=${encodeURIComponent(token)}`, null, { method: 'GET' });
    if (s.status_code === 'FINISHED') { ready = true; break; }
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new GraphError('فشلت معالجة الملف عند إنستغرام: ' + (s.status || s.status_code));
    await deps.sleep(POLL_EVERY_MS);
  }
  if (!ready) throw new GraphError('إنستغرام لم ينتهِ من معالجة الملف خلال 5 دقائق.');
  const p = await call(deps, `${G}/${ig}/media_publish`, { creation_id: c.id, access_token: token });
  return p.id;
}

export async function publish(platform, item, mediaUrl, env, deps = {}) {
  const d = { fetch: deps.fetch || globalThis.fetch, sleep: deps.sleep || (ms => new Promise(r => setTimeout(r, ms))) };
  try {
    if (!env?.token) return { state: 'failed', error: 'مفتاح META_PAGE_TOKEN غير موجود في أسرار GitHub.' };
    if (platform === 'facebook') {
      if (!env.pageId) return { state: 'failed', error: 'FB_PAGE_ID غير موجود في أسرار GitHub.' };
      return { state: 'done', postId: String(await facebook(item, mediaUrl, env, d)) };
    }
    if (platform === 'instagram') {
      if (!env.igUserId) return { state: 'failed', error: 'IG_USER_ID غير موجود في أسرار GitHub.' };
      return { state: 'done', postId: String(await instagram(item, mediaUrl, env, d)) };
    }
    return { state: 'failed', error: 'منصة غير مدعومة: ' + platform };
  } catch (e) {
    return { state: 'failed', error: e instanceof GraphError ? e.message : 'خطأ في الاتصال: ' + (e?.message || e) };
  }
}

// Read-only access check (no posting): confirms the token reaches the Page and the Instagram account.
export async function checkAccess(env, deps = {}) {
  const d = { fetch: deps.fetch || globalThis.fetch };
  const one = async (id, fields) => {
    if (!env?.token) return { ok: false, error: 'مفتاح META_PAGE_TOKEN غير موجود في أسرار GitHub.' };
    if (!id) return { ok: false, error: 'رقم الحساب غير موجود في أسرار GitHub.' };
    try {
      const j = await call(d, `${G}/${id}?fields=${fields}&access_token=${encodeURIComponent(env.token)}`, null, { method: 'GET' });
      return { ok: true, name: j.name || j.username || id };
    } catch (e) { return { ok: false, error: e instanceof GraphError ? e.message : 'خطأ في الاتصال: ' + (e?.message || e) }; }
  };
  return { facebook: await one(env.pageId, 'name'), instagram: await one(env.igUserId, 'username') };
}
