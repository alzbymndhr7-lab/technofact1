// Facebook text posts for articles: a few lines from the article + its link.
// Runs in .github/workflows/fb-posts.yml with the page token from repo secrets.
//   node automation/fb-posts.mjs <record.json> [--dry] [--limit N]
// Backlog (articles dated before CUTOFF) is spread over fixed daily slots, 10 per day,
// as native Facebook scheduled posts, so they go out on time.
// Newer articles are posted right away. <record.json> remembers what was sent, so nothing is posted twice.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const R = (p) => path.join(root, p);
const BASE = 'https://alzbymndhr7-lab.github.io/technofact1/';
const G = 'https://graph.facebook.com/v26.0';
export const CUTOFF = '2026-12-11';
// Amman time (UTC+3, no DST) — 10 slots a day
export const SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00', '20:30', '22:00', '23:00'];
const AMMAN_OFFSET_MIN = 180;
const SKIP_H2 = /^(الخلاصة|خلاصة|خلاصة سريعة|المصادر|أدوات مجانية تساعدك|الخاتمة)/;

const clean = (s) => String(s).replace(/!\[[^\]]*\]\([^)]*\)/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`>#]/g, '').replace(/\s+/g, ' ').trim();

export function buildMessage(p, md) {
  const title = p.ar?.title || p.en?.title || p.slug;
  const paras = String(md).split(/\n\s*\n/).map((x) => x.trim()).filter((x) => x && !x.startsWith('#') && !/^[-*\d]/.test(x));
  let intro = clean(paras[0] || p.ar?.excerpt || '');
  if (intro.startsWith(title)) intro = intro.slice(title.length).trim();
  intro = intro.replace(/^\d{1,2} \S+ \d{4} · @\S+\s*(مقدمة\s*)?/, '');
  if (intro.length > 520) { // keep whole sentences
    const cut = intro.slice(0, 520), end = cut.lastIndexOf('. ') > 150 ? cut.lastIndexOf('. ') : Math.max(cut.lastIndexOf('؟ '), cut.lastIndexOf('! '));
    intro = end > 150 ? cut.slice(0, end + 1) : clean(p.ar?.excerpt || cut + '…');
  }
  const heads = [...String(md).matchAll(/^##\s+(.+)$/gm)].map((m) => clean(m[1])).filter((h) => !SKIP_H2.test(h)).slice(0, 4);
  const url = BASE + `p/${p.slug}/`;
  return [
    title, '',
    intro,
    ...(heads.length ? ['', 'في المقال:', ...heads.map((h) => '• ' + h)] : []),
    '', '👇 اقرأ المقال كامل:', url,
    '', '#تكنو_فاكت #تقنية #الأردن',
  ].join('\n');
}

// slot k (0-based) counted from the first slot that is at least `minLead` ms after `now`
export function slotTimes(count, now, minLead = 20 * 60 * 1000) {
  const out = [];
  const amman = new Date(now.getTime() + AMMAN_OFFSET_MIN * 60000);
  let day = Date.UTC(amman.getUTCFullYear(), amman.getUTCMonth(), amman.getUTCDate());
  while (out.length < count) {
    for (const s of SLOTS) {
      const [h, m] = s.split(':').map(Number);
      const t = day + (h * 60 + m - AMMAN_OFFSET_MIN) * 60000;
      if (t - now.getTime() >= minLead && out.length < count) out.push(new Date(t));
    }
    day += 86400000;
  }
  return out;
}

async function graph(url, params) {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(params).toString() });
  let j = {}; try { j = await res.json(); } catch {}
  if (j.error) throw new Error(`Graph ${j.error.code}: ${j.error.message}`);
  if (!res.ok) throw new Error('HTTP ' + res.status);
  return j;
}

async function main() {
  const args = process.argv.slice(2);
  const recPath = args.find((a) => !a.startsWith('--'));
  const dry = args.includes('--dry');
  const li = args.indexOf('--limit'); const limit = li >= 0 ? Number(args[li + 1]) : Infinity;
  if (!recPath) { console.error('usage: node automation/fb-posts.mjs record.json [--dry] [--limit N]'); process.exit(2); }
  const rec = existsSync(recPath) ? JSON.parse(readFileSync(recPath, 'utf8')) : { v: 1, posts: {} };
  rec.posts = rec.posts || {};
  const token = process.env.META_PAGE_TOKEN, page = process.env.FB_PAGE_ID;
  if (!dry && (!token || !page)) { console.error('META_PAGE_TOKEN / FB_PAGE_ID missing'); process.exit(1); }

  const now = new Date(), today = now.toISOString().slice(0, 10);
  const posts = JSON.parse(readFileSync(R('data/posts.json'), 'utf8')).filter((p) => p.status !== 'draft' && p.date <= today);
  const todo = posts.filter((p) => {
    const r = rec.posts[p.slug];
    return existsSync(R(`content/${p.slug}.ar.md`)) && (!r || (r.state === 'failed' && (r.attempts || 0) < 3));
  });
  const backlog = todo.filter((p) => p.date < CUTOFF).sort((a, b) => b.date.localeCompare(a.date));
  const fresh = todo.filter((p) => p.date >= CUTOFF);

  // backlog continues after the latest slot already used by a scheduled backlog post
  const used = Object.values(rec.posts).filter((r) => r.kind === 'backlog' && r.at).map((r) => Date.parse(r.at));
  const after = used.length ? new Date(Math.max(...used, now.getTime())) : now;
  const times = slotTimes(backlog.length, after, used.length ? 1 : 20 * 60 * 1000);
  // a lone post spilling into a new day goes out at 23:30 the day before instead
  if (times.length > 1) {
    const day = (d) => new Date(d.getTime() + AMMAN_OFFSET_MIN * 60000).toISOString().slice(0, 10);
    const last = times[times.length - 1], prev = times[times.length - 2];
    if (day(last) !== day(prev) && times.filter((t) => day(t) === day(last)).length === 1) times[times.length - 1] = new Date(prev.getTime() + 30 * 60000);
  }

  const jobs = [...fresh.map((p) => ({ p, kind: 'new', at: null })), ...backlog.map((p, i) => ({ p, kind: 'backlog', at: times[i] }))].slice(0, limit);
  let sent = 0, failed = 0;
  for (const { p, kind, at } of jobs) {
    const message = buildMessage(p, readFileSync(R(`content/${p.slug}.ar.md`), 'utf8'));
    const params = { message, link: BASE + `p/${p.slug}/`, access_token: token };
    if (at) Object.assign(params, { published: 'false', scheduled_publish_time: String(Math.floor(at.getTime() / 1000)) });
    const prev = rec.posts[p.slug] || {};
    if (dry) { console.log(`--- ${p.slug} [${kind}] ${at ? at.toISOString() : 'now'}\n${message}\n`); continue; }
    try {
      const j = await graph(`${G}/${page}/feed`, params);
      rec.posts[p.slug] = { state: at ? 'scheduled' : 'posted', kind, id: j.id, at: (at || now).toISOString(), attempts: (prev.attempts || 0) + 1 };
      sent++; console.log(`${p.slug}: ${rec.posts[p.slug].state} ${rec.posts[p.slug].at}`);
    } catch (e) {
      rec.posts[p.slug] = { state: 'failed', kind, error: String(e.message || e), attempts: (prev.attempts || 0) + 1 };
      failed++; console.log(`${p.slug}: FAILED ${e.message}`);
    }
    writeFileSync(recPath, JSON.stringify(rec, null, 2) + '\n');
    await new Promise((r) => setTimeout(r, 1500));
  }
  console.log(`done: ${sent} sent, ${failed} failed, ${dry ? jobs.length + ' (dry)' : ''}`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
