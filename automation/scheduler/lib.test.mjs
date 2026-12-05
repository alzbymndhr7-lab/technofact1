import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validateItem, dueItems, mergeResult } from './lib.mjs';

const now = new Date('2026-12-06T17:05:00Z');
const it = (o = {}) => ({ id: 's1', at: '2026-12-06T17:00:00.000Z', platforms: ['facebook', 'instagram'], type: 'reel', caption: 'مرحبا 👋', media: 'media/a.mp4', cancelled: false, ...o });
const empty = { v: 1, results: {} };

test('due item yields one entry per platform', () => {
  assert.deepEqual(dueItems({ items: [it()] }, empty, now).map(d => [d.platform, d.attempt]), [['facebook', 1], ['instagram', 1]]);
});

test('future and cancelled items are skipped', () => {
  assert.equal(dueItems({ items: [it({ at: '2026-12-06T18:00:00Z' }), it({ id: 's2', cancelled: true })] }, empty, now).length, 0);
});

test('over 24h late is missed, not published', () => {
  const d = dueItems({ items: [it({ at: '2026-12-05T16:00:00Z' })] }, empty, now);
  assert.equal(d.length, 2);
  assert.ok(d.every(x => x.missed === true));
});

test('a late platform that already failed is retried, not marked missed', () => {
  const log = { v: 1, results: { s1: { facebook: { state: 'done', attempts: 1 }, instagram: { state: 'failed', attempts: 1 } } } };
  const d = dueItems({ items: [it({ at: '2026-12-05T16:00:00Z' })] }, log, now);
  assert.deepEqual(d.map(x => [x.platform, x.attempt, !!x.missed]), [['instagram', 2, false]]);
});

test('partial success retries only the failed platform', () => {
  const log = { v: 1, results: { s1: { facebook: { state: 'done', attempts: 1 }, instagram: { state: 'failed', attempts: 1 } } } };
  assert.deepEqual(dueItems({ items: [it()] }, log, now).map(d => [d.platform, d.attempt]), [['instagram', 2]]);
});

test('gives up after 3 failed attempts', () => {
  const log = { v: 1, results: { s1: { facebook: { state: 'done', attempts: 1 }, instagram: { state: 'failed', attempts: 3 } } } };
  assert.equal(dueItems({ items: [it()] }, log, now).length, 0);
});

test('tolerates missing queue/log shapes', () => {
  assert.deepEqual(dueItems(null, null, now), []);
  assert.deepEqual(dueItems({ items: [it({ at: 'not a date' })] }, {}, now), []);
});

test('validateItem rejects long IG caption, too many hashtags, reel without media, text to instagram', () => {
  assert.ok(validateItem(it({ caption: 'x'.repeat(2201) })).length);
  assert.ok(validateItem(it({ caption: Array.from({ length: 31 }, (_, i) => '#t' + i).join(' ') })).length);
  assert.ok(validateItem(it({ media: null })).length);
  assert.ok(validateItem(it({ type: 'text', media: null })).length);
  assert.ok(validateItem(it({ platforms: [] })).length);
  assert.deepEqual(validateItem(it()), []);
  assert.deepEqual(validateItem(it({ type: 'text', media: null, platforms: ['facebook'] })), []);
  assert.deepEqual(validateItem(it({ platforms: ['facebook'], caption: 'x'.repeat(5000) })), []);
});

test('mergeResult counts attempts and keeps Arabic text intact', () => {
  const l = mergeResult(empty, 's1', 'instagram', { state: 'failed', error: 'انتهت صلاحية المفتاح' }, now);
  assert.equal(l.results.s1.instagram.attempts, 1);
  assert.equal(l.results.s1.instagram.error, 'انتهت صلاحية المفتاح');
  assert.equal(l.results.s1.instagram.at, now.toISOString());
  const l2 = mergeResult(l, 's1', 'instagram', { state: 'done', postId: '9' }, now);
  assert.equal(l2.results.s1.instagram.attempts, 2);
  assert.equal(l2.results.s1.instagram.error, undefined);
  assert.equal(empty.results.s1, undefined);
  assert.equal(l.results.s1.instagram.state, 'failed');
});
