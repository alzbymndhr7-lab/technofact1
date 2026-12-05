import { test } from 'node:test';
import assert from 'node:assert/strict';
import { runOnce } from './run.mjs';

const now = new Date('2026-12-06T17:05:00Z');
const env = { token: 'T', pageId: 'P', igUserId: 'I' };
const mediaBase = 'https://raw.example/scheduler-data/';
const q = (o = {}) => ({ v: 1, items: [{ id: 's1', at: '2026-12-06T17:00:00.000Z', platforms: ['facebook', 'instagram'], type: 'reel', caption: 'x', media: 'media/a.mp4', cancelled: false, ...o }] });
const stub = (fn = () => ({ state: 'done', postId: '1' })) => {
  const calls = [];
  const publish = async (platform, item, url) => { calls.push([platform, url]); return fn(platform); };
  return { publish, calls };
};

test('publishes due item to both platforms and stamps lastRun', async () => {
  const s = stub();
  const log = await runOnce({ queue: q(), log: null, now, env, publish: s.publish, mediaBase });
  assert.equal(log.results.s1.facebook.state, 'done');
  assert.equal(log.results.s1.instagram.state, 'done');
  assert.equal(log.lastRun, now.toISOString());
  assert.equal(log.lastError, null);
  assert.deepEqual(s.calls[0], ['facebook', 'https://raw.example/scheduler-data/media/a.mp4']);
});

test('failed instagram is retried alone on the next run', async () => {
  const s1 = stub(p => p === 'instagram' ? { state: 'failed', error: 'oops' } : { state: 'done', postId: '1' });
  const log1 = await runOnce({ queue: q(), log: null, now, env, publish: s1.publish, mediaBase });
  assert.equal(log1.results.s1.instagram.attempts, 1);
  const s2 = stub();
  const log2 = await runOnce({ queue: q(), log: log1, now, env, publish: s2.publish, mediaBase });
  assert.deepEqual(s2.calls.map(c => c[0]), ['instagram']);
  assert.equal(log2.results.s1.instagram.state, 'done');
  assert.equal(log2.results.s1.facebook.attempts, 1);
});

test('missed item is logged and never published', async () => {
  const s = stub();
  const log = await runOnce({ queue: q({ at: '2026-12-04T10:00:00Z' }), log: null, now, env, publish: s.publish, mediaBase });
  assert.equal(s.calls.length, 0);
  assert.equal(log.results.s1.facebook.state, 'missed');
  assert.equal(log.results.s1.instagram.state, 'missed');
});

test('token expiry surfaces as lastError', async () => {
  const s = stub(() => ({ state: 'failed', error: 'انتهت صلاحية مفتاح Meta' }));
  const log = await runOnce({ queue: q(), log: null, now, env, publish: s.publish, mediaBase });
  assert.match(log.lastError, /انتهت صلاحية/);
});

test('a later clean run clears lastError', async () => {
  const s = stub();
  const log = await runOnce({ queue: { v: 1, items: [] }, log: { v: 1, results: {}, lastError: 'old' }, now, env, publish: s.publish, mediaBase });
  assert.equal(log.lastError, null);
});

test('text item is published with no media url', async () => {
  const s = stub();
  await runOnce({ queue: q({ type: 'text', media: null, platforms: ['facebook'] }), log: null, now, env, publish: s.publish, mediaBase });
  assert.deepEqual(s.calls, [['facebook', null]]);
});
