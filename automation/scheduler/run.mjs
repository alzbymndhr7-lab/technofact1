// Runner: one pass over the queue. Used by .github/workflows/scheduler.yml
//   node automation/scheduler/run.mjs <queue.json> <log.json>
// Rewrites <log.json> in place, and only when something changed or the heartbeat is due,
// so the branch does not get a commit every 10 minutes. Always exits 0: failures live in the log.

import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { dueItems, mergeResult } from './lib.mjs';
import { publish as metaPublish, checkAccess } from './meta.mjs';

export const HEARTBEAT_MS = 50 * 60 * 1000;

export async function runOnce({ queue, log, now, env, publish = metaPublish, mediaBase }) {
  let next = structuredClone(log && typeof log === 'object' ? log : {});
  next.v = 1;
  next.results = next.results || {};
  let lastError = null;
  for (const d of dueItems(queue, next, now)) {
    if (d.missed) {
      next = mergeResult(next, d.item.id, d.platform, { state: 'missed', error: 'فات الموعد بأكثر من 24 ساعة فلم يُنشر.' }, now);
      continue;
    }
    const url = d.item.media ? mediaBase + d.item.media : null;
    const r = await publish(d.platform, d.item, url, env);
    next = mergeResult(next, d.item.id, d.platform, r, now);
    if (r.state === 'failed') lastError = r.error;
    console.log(`${d.item.id} ${d.platform} attempt ${d.attempt}: ${r.state}${r.error ? ' — ' + r.error : ''}`);
  }
  next.lastRun = now.toISOString();
  next.lastError = lastError;
  return next;
}

async function readJson(path, def) {
  try { return JSON.parse(await readFile(path, 'utf8')); } catch { return def; }
}

async function main() {
  const [queuePath, logPath] = process.argv.slice(2);
  const queue = await readJson(queuePath, { v: 1, items: [] });
  const log = await readJson(logPath, { v: 1, results: {} });
  const repo = process.env.GITHUB_REPOSITORY || 'alzbymndhr7-lab/technofact1';
  const now = new Date();
  const next = await runOnce({
    queue, log, now,
    env: { token: process.env.META_PAGE_TOKEN, pageId: process.env.FB_PAGE_ID, igUserId: process.env.IG_USER_ID },
    mediaBase: `https://raw.githubusercontent.com/${repo}/scheduler-data/`,
  });
  if (process.env.SCHED_CHECK === '1') {
    next.check = { at: now.toISOString(), ...(await checkAccess({ token: process.env.META_PAGE_TOKEN, pageId: process.env.FB_PAGE_ID, igUserId: process.env.IG_USER_ID })) };
    console.log('check:', JSON.stringify(next.check));
  }
  const changed = !!next.check && JSON.stringify(next.check) !== JSON.stringify(log.check)
    || JSON.stringify(next.results) !== JSON.stringify(log.results || {})
    || (next.lastError || null) !== (log.lastError || null)
    || !log.lastRun || now - Date.parse(log.lastRun) >= HEARTBEAT_MS;
  if (changed) {
    await writeFile(logPath, JSON.stringify(next, null, 2) + '\n');
    console.log('log updated');
  } else console.log('nothing to record');
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  main().catch(e => { console.error(e); process.exit(0); });
}
