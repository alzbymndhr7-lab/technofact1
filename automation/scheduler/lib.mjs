// Pure scheduling logic for the Techno Fact social scheduler. No I/O here.
// admin.html carries a verbatim copy of validateItem (the page has no module imports):
// keep the two in step.

export const MAX_ATTEMPTS = 3;
export const LATE_LIMIT_MS = 24 * 3600 * 1000;
export const IG_CAPTION_MAX = 2200;
export const IG_HASHTAG_MAX = 30;
export const PLATFORMS = ['facebook', 'instagram'];
export const TYPES = ['reel', 'image', 'text'];

const hashtagCount = s => (String(s || '').match(/#[^\s#]+/g) || []).length;

export function validateItem(item) {
  const e = [];
  const p = Array.isArray(item?.platforms) ? item.platforms : [];
  const cap = String(item?.caption || '');
  if (!p.length) e.push('اختر منصة واحدة على الأقل.');
  if (p.some(x => !PLATFORMS.includes(x))) e.push('منصة غير معروفة.');
  if (!TYPES.includes(item?.type)) e.push('نوع المنشور غير معروف.');
  if (item?.type === 'text' && p.includes('instagram')) e.push('إنستغرام لا يقبل منشوراً نصياً بدون صورة أو فيديو.');
  if (item?.type === 'text' && !cap.trim()) e.push('اكتب نص المنشور.');
  if ((item?.type === 'reel' || item?.type === 'image') && !item?.media) e.push(item.type === 'reel' ? 'اختر ملف الفيديو.' : 'اختر الصورة.');
  if (isNaN(Date.parse(item?.at))) e.push('حدد موعد النشر.');
  if (p.includes('instagram')) {
    if ([...cap].length > IG_CAPTION_MAX) e.push(`نص إنستغرام أطول من ${IG_CAPTION_MAX} حرف.`);
    if (hashtagCount(cap) > IG_HASHTAG_MAX) e.push(`إنستغرام يسمح بـ ${IG_HASHTAG_MAX} هاشتاق كحد أقصى.`);
  }
  return e;
}

export function dueItems(queue, log, now) {
  const out = [];
  const t = now.getTime();
  const results = log?.results || {};
  for (const item of queue?.items || []) {
    if (!item || item.cancelled) continue;
    const at = Date.parse(item.at);
    if (isNaN(at) || at > t) continue;
    for (const platform of PLATFORMS) {
      if (!item.platforms?.includes(platform)) continue;
      const r = results[item.id]?.[platform];
      if (!r) {
        if (t - at > LATE_LIMIT_MS) out.push({ item, platform, missed: true });
        else out.push({ item, platform, attempt: 1 });
      } else if (r.state === 'failed' && (r.attempts || 0) < MAX_ATTEMPTS) {
        out.push({ item, platform, attempt: (r.attempts || 0) + 1 });
      }
    }
  }
  return out;
}

export function mergeResult(log, id, platform, result, now) {
  const next = structuredClone(log && typeof log === 'object' ? log : {});
  next.v = 1;
  next.results = next.results || {};
  const prev = next.results[id]?.[platform];
  const entry = { state: result.state, attempts: (prev?.attempts || 0) + 1, at: now.toISOString() };
  if (result.postId) entry.postId = String(result.postId);
  if (result.error) entry.error = String(result.error);
  next.results[id] = { ...(next.results[id] || {}), [platform]: entry };
  return next;
}
