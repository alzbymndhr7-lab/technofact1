import { test } from 'node:test';
import assert from 'node:assert/strict';
import { publish, explainError, GRAPH_VERSION } from './meta.mjs';

const env = { token: 'TKN', pageId: 'PAGE', igUserId: 'IGU' };
const G = `https://graph.facebook.com/${GRAPH_VERSION}`;

// Fake fetch: `script` is a list of [match(url, opt) => bool, jsonBody, status?]
function fake(script) {
  const calls = [];
  const fetch = async (url, opt = {}) => {
    calls.push({ url, opt, body: opt.body ? new URLSearchParams(opt.body) : null });
    const i = script.findIndex(([m]) => m(url, opt));
    if (i < 0) throw new Error('unexpected call ' + url);
    const [, json, status = 200] = script[i];
    if (!script[i].keep) script.splice(i, 1);
    return { ok: status >= 200 && status < 300, status, json: async () => json };
  };
  return { fetch, calls, sleep: async () => {} };
}
const keep = a => (a.keep = true, a);
const item = (o = {}) => ({ id: 's1', type: 'reel', caption: 'مرحبا بكم 👋 #تقنية', ...o });

test('ig reel polls until FINISHED then publishes', async () => {
  const f = fake([
    [u => u === `${G}/IGU/media`, { id: 'C1' }],
    [u => u.startsWith(`${G}/C1?`), { status_code: 'IN_PROGRESS' }],
    [u => u.startsWith(`${G}/C1?`), { status_code: 'IN_PROGRESS' }],
    [u => u.startsWith(`${G}/C1?`), { status_code: 'FINISHED' }],
    [u => u === `${G}/IGU/media_publish`, { id: 'M9' }],
  ]);
  const r = await publish('instagram', item(), 'https://x/v.mp4', env, f);
  assert.deepEqual(r, { state: 'done', postId: 'M9' });
  assert.equal(f.calls.filter(c => c.url.startsWith(`${G}/C1?`)).length, 3);
  const create = f.calls[0].body;
  assert.equal(create.get('media_type'), 'REELS');
  assert.equal(create.get('video_url'), 'https://x/v.mp4');
  assert.equal(f.calls.at(-1).body.get('creation_id'), 'C1');
});

test('ig reel container ERROR is a failure', async () => {
  const f = fake([
    [u => u === `${G}/IGU/media`, { id: 'C1' }],
    [u => u.startsWith(`${G}/C1?`), { status_code: 'ERROR', status: 'bad video' }],
  ]);
  const r = await publish('instagram', item(), 'https://x/v.mp4', env, f);
  assert.equal(r.state, 'failed');
  assert.ok(!f.calls.some(c => c.url.endsWith('/media_publish')));
});

test('ig reel timeout after 30 polls is a failure', async () => {
  const f = fake([
    [u => u === `${G}/IGU/media`, { id: 'C1' }],
    keep([u => u.startsWith(`${G}/C1?`), { status_code: 'IN_PROGRESS' }]),
  ]);
  const r = await publish('instagram', item(), 'https://x/v.mp4', env, f);
  assert.equal(r.state, 'failed');
  assert.equal(f.calls.filter(c => c.url.startsWith(`${G}/C1?`)).length, 30);
});

test('ig image creates container with image_url and publishes', async () => {
  const f = fake([
    [u => u === `${G}/IGU/media`, { id: 'C2' }],
    [u => u.startsWith(`${G}/C2?`), { status_code: 'FINISHED' }],
    [u => u === `${G}/IGU/media_publish`, { id: 'M2' }],
  ]);
  const r = await publish('instagram', item({ type: 'image' }), 'https://x/p.jpg', env, f);
  assert.equal(r.state, 'done');
  assert.equal(f.calls[0].body.get('image_url'), 'https://x/p.jpg');
  assert.equal(f.calls[0].body.get('media_type'), null);
});

test('fb reel runs start, upload with file_url header, finish', async () => {
  const f = fake([
    [(u, o) => u === `${G}/PAGE/video_reels` && new URLSearchParams(o.body).get('upload_phase') === 'start', { video_id: 'V1' }],
    [u => u === `https://rupload.facebook.com/video-upload/${GRAPH_VERSION}/V1`, { success: true }],
    [(u, o) => u === `${G}/PAGE/video_reels` && new URLSearchParams(o.body).get('upload_phase') === 'finish', { success: true, post_id: 'P1' }],
  ]);
  const r = await publish('facebook', item(), 'https://x/v.mp4', env, f);
  assert.deepEqual(r, { state: 'done', postId: 'P1' });
  const up = f.calls[1];
  assert.equal(up.opt.headers.file_url, 'https://x/v.mp4');
  assert.equal(up.opt.headers.Authorization, 'OAuth TKN');
  const fin = f.calls[2].body;
  assert.equal(fin.get('video_id'), 'V1');
  assert.equal(fin.get('video_state'), 'PUBLISHED');
  assert.equal(fin.get('description'), item().caption);
});

test('fb text posts message to feed', async () => {
  const f = fake([[u => u === `${G}/PAGE/feed`, { id: 'PAGE_1' }]]);
  const r = await publish('facebook', item({ type: 'text', caption: 'نص فقط' }), null, env, f);
  assert.deepEqual(r, { state: 'done', postId: 'PAGE_1' });
  assert.equal(f.calls[0].body.get('message'), 'نص فقط');
  assert.equal(f.calls[0].body.get('access_token'), 'TKN');
});

test('fb image posts url + caption to photos', async () => {
  const f = fake([[u => u === `${G}/PAGE/photos`, { id: 'PH', post_id: 'PAGE_2' }]]);
  const r = await publish('facebook', item({ type: 'image' }), 'https://x/p.jpg', env, f);
  assert.deepEqual(r, { state: 'done', postId: 'PAGE_2' });
  assert.equal(f.calls[0].body.get('url'), 'https://x/p.jpg');
});

test('token error 190 maps to Arabic expiry message', async () => {
  const f = fake([[u => u === `${G}/PAGE/feed`, { error: { code: 190, message: 'Session has expired' } }, 400]]);
  const r = await publish('facebook', item({ type: 'text' }), null, env, f);
  assert.equal(r.state, 'failed');
  assert.match(r.error, /انتهت صلاحية/);
});

test('network exception becomes a failure, never a throw', async () => {
  const r = await publish('facebook', item({ type: 'text' }), null, env, { fetch: async () => { throw new Error('ECONNRESET'); }, sleep: async () => {} });
  assert.equal(r.state, 'failed');
  assert.match(r.error, /ECONNRESET/);
});

test('missing secrets fail clearly without calling the API', async () => {
  const f = fake([]);
  const r = await publish('instagram', item(), 'https://x/v.mp4', { token: 'T', pageId: 'P' }, f);
  assert.equal(r.state, 'failed');
  assert.equal(f.calls.length, 0);
});

test('caption with Arabic and emoji is sent byte-identical', async () => {
  const cap = 'تكنو فاكت 🚀 — أهلاً!\nسطر ثاني #ويب';
  const f = fake([[u => u === `${G}/PAGE/feed`, { id: 'X' }]]);
  await publish('facebook', item({ type: 'text', caption: cap }), null, env, f);
  assert.equal(f.calls[0].body.get('message'), cap);
});

test('explainError covers permissions and media errors', () => {
  assert.match(explainError({ code: 200, message: 'x' }), /صلاحية/);
  assert.match(explainError({ code: 9004, message: 'x' }), /الملف/);
  assert.match(explainError({ code: 1, message: 'boom' }), /Graph 1: boom/);
});

test('checkAccess reports names and errors without posting', async () => {
  const { checkAccess } = await import('./meta.mjs');
  const f = fake([
    [u => u.startsWith(`${G}/PAGE?fields=name`), { name: 'تكنو فاكت', id: 'PAGE' }],
    [u => u.startsWith(`${G}/IGU?fields=username`), { error: { code: 190, message: 'expired' } }, 400],
  ]);
  const r = await checkAccess(env, f);
  assert.deepEqual(r.facebook, { ok: true, name: 'تكنو فاكت' });
  assert.equal(r.instagram.ok, false);
  assert.match(r.instagram.error, /انتهت صلاحية/);
  assert.ok(f.calls.every(c => c.opt.method === 'GET'));
});
