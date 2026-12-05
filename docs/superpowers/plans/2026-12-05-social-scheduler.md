# Social Scheduler (Facebook + Instagram) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A private "الجدولة" page inside `admin.html` where the owner queues posts (reel / image / text) for his Facebook Page and Instagram account, and a GitHub Actions job publishes each one at its time, replacing the paid scheduler.

**Architecture:** The dashboard writes the queue (`queue.json`) and uploaded media to a dedicated branch `scheduler-data` through the GitHub contents API. A workflow runs every 10 minutes, reads the queue, publishes due items through the Meta Graph API with secrets held in GitHub Secrets, and writes outcomes to a separate `log.json` on the same branch. The dashboard only writes the queue and the workflow only writes the log, so the two never overwrite each other.

**Tech Stack:** Vanilla JS in the existing single-file `admin.html`; Node 20 ES modules for the engine (no npm dependencies, global `fetch`); `node:test` for tests; GitHub Actions; Meta Graph API (Pages + Instagram Graph).

**Spec:** Owner's request in chat, 2026-12-05: private scheduler page inside the Techno Fact dashboard for YouTube, Facebook, Instagram and later other sites; public/multi-user version dropped. This plan covers Facebook + Instagram. YouTube is a separate follow-up plan, because Google keeps API uploads from an unaudited project private until the owner passes Google's audit.

## Global Constraints

- Repo `alzbymndhr7-lab/technofact1`; dashboard stays one file, `admin.html`, matching its existing style (Arabic RTL UI, `$`, `$$`, `api()`, `toast()`, `busy()`, `confirmBox()`, `pickFile()` helpers).
- No token, page id or account id in any committed file. Workflow secrets: `META_PAGE_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID`.
- The repo is public: queue captions and media on `scheduler-data` are publicly readable. Show this as one line on the page.
- Times are entered in Asia/Amman local time, stored as UTC ISO strings (`toISOString()`), displayed back in local time.
- Graph API version is one constant, `GRAPH_VERSION`, in `automation/scheduler/meta.mjs`, set at implementation time to the newest version listed in Meta's changelog.
- Publishing is direct with no review step, as with the owner's reels today.
- Workflow uses `concurrency: { group: scheduler, cancel-in-progress: false }`.
- Reels stay under 90 s and 9:16 (the owner's standing rule that reels follow Facebook's requirements); the page warns, it does not transcode.

## Review Focus

1. A run that finishes after an item's time (Actions delays, outage): publish if under 24 h late, otherwise mark `missed` and never post stale content. Test: `dueItems` cases in Task 1.
2. Facebook succeeds and Instagram fails: the next run retries only Instagram, never posts twice to Facebook; give up after 3 attempts per platform. Test: Task 1 `dueItems` with a partial log.
3. Instagram video container still processing: poll `status_code` until `FINISHED` (every 10 s, up to 5 min); `ERROR` or timeout is a failed attempt with the message logged. Test: Task 2.
4. Expired or revoked token (Graph error code 190): log a readable Arabic message, continue with other items, and show a red banner on the page. Tests: Task 2 (error mapping) and Task 4 (banner).
5. Instagram caption over 2200 characters or more than 30 hashtags, or a reel with no media: rejected in the form before saving; Arabic text and emoji survive the round trip unchanged. Tests: Task 1 `validateItem` and the Task 4 manual check.

---

## File Structure

- `automation/scheduler/lib.mjs`: pure logic: `validateItem`, `dueItems`, `mergeResult`. No I/O.
- `automation/scheduler/meta.mjs`: Facebook/Instagram publishing with an injectable `fetch`.
- `automation/scheduler/run.mjs`: CLI entry for the workflow: reads files, calls lib + meta, writes the log.
- `automation/scheduler/*.test.mjs`: node:test suites.
- `.github/workflows/scheduler.yml`: cron + publish job.
- `admin.html`: new nav item and `viewSchedule()` view.

## Data shapes (shared by every task)

```js
// scheduler-data:queue.json  (written only by the dashboard)
{ "v": 1, "items": [ {
  "id": "s_1733389200000_ab12",                 // "s_" + Date.now() + "_" + 4 random [a-z0-9]
  "at": "2026-12-06T17:00:00.000Z",             // UTC
  "platforms": ["facebook", "instagram"],       // non-empty subset
  "type": "reel" | "image" | "text",            // "text" is Facebook-only
  "caption": "…",
  "media": "media/2026-12/reel-18.mp4" | null,  // path on scheduler-data, null for text
  "cancelled": false
} ] }

// scheduler-data:log.json  (written only by the workflow)
{ "v": 1, "results": { "<item id>": {
  "facebook":  { "state": "done" | "failed" | "missed", "attempts": 1, "postId": "…", "error": "…", "at": "ISO" },
  "instagram": { … }
} }, "lastRun": "ISO", "lastError": "…" | null }
```

Media public URL: `https://raw.githubusercontent.com/alzbymndhr7-lab/technofact1/scheduler-data/<media>`.

---

### Task 1: Scheduling logic

**Files:**
- Create: `automation/scheduler/lib.mjs`
- Test: `automation/scheduler/lib.test.mjs`

**Interfaces:**
- Produces:
  - `validateItem(item) -> string[]` (Arabic error messages; empty = valid)
  - `dueItems(queue, log, now: Date) -> Array<{ item, platform, attempt: number } | { item, platform, missed: true }>`
  - `mergeResult(log, id: string, platform: string, result: {state, postId?, error?}, now: Date) -> log` (returns a new object; increments `attempts`)
  - constants `MAX_ATTEMPTS = 3`, `LATE_LIMIT_MS = 24*3600*1000`, `IG_CAPTION_MAX = 2200`, `IG_HASHTAG_MAX = 30`

- [ ] **Step 1: Write the failing tests**

```js
import { test } from 'node:test'; import assert from 'node:assert/strict';
import { validateItem, dueItems, mergeResult } from './lib.mjs';
const now = new Date('2026-12-06T17:05:00Z');
const it = (o={}) => ({ id:'s1', at:'2026-12-06T17:00:00.000Z', platforms:['facebook','instagram'], type:'reel', caption:'مرحبا 👋', media:'media/a.mp4', cancelled:false, ...o });
const empty = { v:1, results:{} };

test('due item yields one entry per platform', () => {
  assert.deepEqual(dueItems({items:[it()]}, empty, now).map(d=>[d.platform,d.attempt]), [['facebook',1],['instagram',1]]);
});
test('future and cancelled items are skipped', () => {
  assert.equal(dueItems({items:[it({at:'2026-12-06T18:00:00Z'}), it({id:'s2',cancelled:true})]}, empty, now).length, 0);
});
test('over 24h late is missed, not published', () => {
  const d = dueItems({items:[it({at:'2026-12-05T16:00:00Z'})]}, empty, now);
  assert.ok(d.every(x => x.missed === true));
});
test('partial success retries only the failed platform', () => {
  const log = { v:1, results:{ s1:{ facebook:{state:'done',attempts:1}, instagram:{state:'failed',attempts:1} } } };
  assert.deepEqual(dueItems({items:[it()]}, log, now).map(d=>[d.platform,d.attempt]), [['instagram',2]]);
});
test('gives up after 3 failed attempts', () => {
  const log = { v:1, results:{ s1:{ facebook:{state:'done',attempts:1}, instagram:{state:'failed',attempts:3} } } };
  assert.equal(dueItems({items:[it()]}, log, now).length, 0);
});
test('validateItem rejects long IG caption, too many hashtags, reel without media, text to instagram', () => {
  assert.ok(validateItem(it({caption:'x'.repeat(2201)})).length);
  assert.ok(validateItem(it({caption:Array.from({length:31},(_, i)=>'#t'+i).join(' ')})).length);
  assert.ok(validateItem(it({media:null})).length);
  assert.ok(validateItem(it({type:'text', media:null})).length);
  assert.deepEqual(validateItem(it()), []);
});
test('mergeResult counts attempts and keeps Arabic text intact', () => {
  const l = mergeResult(empty, 's1', 'instagram', {state:'failed', error:'انتهت صلاحية المفتاح'}, now);
  assert.equal(l.results.s1.instagram.attempts, 1);
  assert.equal(l.results.s1.instagram.error, 'انتهت صلاحية المفتاح');
  assert.equal(empty.results.s1, undefined);
});
```

- [ ] **Step 2: Run, expect FAIL** — `node --test 'automation/scheduler/*.test.mjs'` → "Cannot find module './lib.mjs'".
- [ ] **Step 3: Implement `lib.mjs`** with the interfaces above. A platform is due when its time has passed, it is not cancelled, it is listed in `platforms`, and its log state is absent or `failed` with `attempts < MAX_ATTEMPTS`. `missed` applies only to platforms with no log entry yet.
- [ ] **Step 4: Run, expect PASS** — `node --test 'automation/scheduler/*.test.mjs'`.
- [ ] **Step 5: Commit** — `git add automation/scheduler && git commit -m "scheduler: queue logic"`.

### Task 2: Meta publishing adapter

**Files:**
- Create: `automation/scheduler/meta.mjs`
- Test: `automation/scheduler/meta.test.mjs`

**Interfaces:**
- Consumes: item shape (above).
- Produces: `publish(platform: 'facebook'|'instagram', item, mediaUrl: string|null, env: {token, pageId, igUserId}, deps?: {fetch, sleep}) -> Promise<{state:'done', postId} | {state:'failed', error}>` (never throws); `explainError(graphError) -> string` (Arabic).

Endpoints (all under `https://graph.facebook.com/${GRAPH_VERSION}`):
- FB text: `POST /{pageId}/feed` `message`.
- FB image: `POST /{pageId}/photos` `url`, `caption`.
- FB reel: `POST /{pageId}/video_reels` `upload_phase=start` → `POST https://rupload.facebook.com/video-upload/${GRAPH_VERSION}/{video_id}` with header `file_url: <mediaUrl>` → `POST /{pageId}/video_reels` `upload_phase=finish`, `video_id`, `video_state=PUBLISHED`, `description`.
- IG image: `POST /{igUserId}/media` `image_url`, `caption` → `POST /{igUserId}/media_publish` `creation_id`.
- IG reel: `POST /{igUserId}/media` `media_type=REELS`, `video_url`, `caption` → poll `GET /{container}?fields=status_code` until `FINISHED` (10 s interval, 30 polls) → `media_publish`.

- [ ] **Step 1: Write failing tests** with a fake `fetch` that records calls and returns scripted JSON, and `sleep` as a no-op:
  - `ig reel polls until FINISHED then publishes` — container responses `IN_PROGRESS`, `IN_PROGRESS`, `FINISHED`; assert 3 status GETs, then one `media_publish` call with `creation_id`, result `{state:'done', postId:'<id>'}`.
  - `ig reel container ERROR is a failure` — status `ERROR` → `state:'failed'`, no `media_publish` call.
  - `ig reel timeout after 30 polls is a failure`.
  - `fb reel runs start, upload with file_url header, finish` — assert the three URLs in order and that the upload request carries header `file_url` equal to the media URL.
  - `fb text posts message to feed`.
  - `token error 190 maps to Arabic expiry message` — response `{error:{code:190,message:'…'}}` → `state:'failed'`, error includes `انتهت صلاحية`.
  - `caption with Arabic and emoji is sent byte-identical` — assert the recorded body decodes to the same caption.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement `meta.mjs`.** Send parameters as `application/x-www-form-urlencoded` with `access_token`; treat any JSON `error` or non-2xx as a failure via `explainError` (190 → token expired, 10/200 → missing permission, 9004/2207026 → media URL unreachable/invalid format, else `Graph <code>: <message>`).
- [ ] **Step 4: Run, expect PASS.**
- [ ] **Step 5: Commit** — `scheduler: meta adapter`.

### Task 3: Runner and workflow

**Files:**
- Create: `automation/scheduler/run.mjs`, `automation/scheduler/run.test.mjs`, `.github/workflows/scheduler.yml`

**Interfaces:**
- Consumes: `dueItems`, `mergeResult` (Task 1); `publish` (Task 2).
- Produces: `runOnce({queue, log, now, env, publish, mediaBase}) -> Promise<log>`; CLI `node automation/scheduler/run.mjs <queue.json> <log.json>` rewrites the log file in place and exits 0 even when items fail (failures live in the log). A missing queue means nothing to do.

- [ ] **Step 1: Failing tests for `runOnce`** with a stub `publish`:
  - one due item to both platforms → log has two `done` entries, `lastRun` = now.
  - stub that fails Instagram → `failed`, attempts 1; a second `runOnce` with the returned log calls the stub only for Instagram.
  - missed item → `missed` entries, stub never called.
  - stub returning an error containing `انتهت صلاحية` → `lastError` set to it.
- [ ] **Step 2: Run, expect FAIL.**
- [ ] **Step 3: Implement `run.mjs`**, processing due entries one at a time (sequentially), and the workflow:
  - triggers: `schedule: cron "*/10 * * * *"`, `workflow_dispatch`; `permissions: contents: write`; concurrency as in Global Constraints; `timeout-minutes: 15`.
  - steps: checkout `main`; Node 20; fetch `scheduler-data` (create it as an orphan branch with `{"v":1,"items":[]}` and `{"v":1,"results":{}}` if absent); `git show` the two files to `/tmp`; run the CLI with `META_PAGE_TOKEN`, `FB_PAGE_ID`, `IG_USER_ID` from secrets; if `log.json` changed, commit **only** `log.json` to `scheduler-data` as `technofact-bot`, rebasing on the remote and retrying up to 3 times.
- [ ] **Step 4: Run tests, expect PASS;** run `npx --yes action-validator .github/workflows/scheduler.yml` or check the YAML parses (`node -e "…"` with a YAML parser is not available; use `python3 -c "import yaml,sys;yaml.safe_load(open(sys.argv[1]))" .github/workflows/scheduler.yml`).
- [ ] **Step 5: Commit** — `scheduler: runner + workflow`.

### Task 4: Dashboard page "الجدولة"

**Files:**
- Modify: `admin.html`: nav (sidebar list after "الوسائط", line ~255), the view routes at lines ~396, ~404 and ~407 (add `'schedule'`), and a new `/* ============ schedule ============ */` section before `/* ============ settings ============ */` (~line 719).

**Interfaces:**
- Consumes: data shapes; existing `api`, `R()`, `GH`, `b64enc`, `b64encBytes`, `pickFile`, `toast`, `busy`, `confirmBox`, `esc`.
- Produces: `viewSchedule()`, `schedRead(path, def) -> Promise<{data, sha}>`, `schedWrite(path, data, sha, msg) -> Promise<sha>` (contents API PUT with `branch:'scheduler-data'`; on 409/422 re-read, re-apply the change and retry up to 3 times), `schedUpload(file) -> Promise<path>` (to `media/YYYY-MM/<slug>-<ts>.<ext>` on `scheduler-data`, rejects files over 50 MB).

Page contents:
- Header with the counts of upcoming, published and failed items; red banner when `log.lastError` exists or `log.lastRun` is older than 60 minutes ("الجدولة متوقفة — آخر تشغيل …").
- Form: platform checkboxes (Facebook, Instagram), type (ريل / صورة / نص), media picker (video for reel, image for image), caption textarea with a live counter `n/2200` and hashtag count, `datetime-local` (default now + 1 h, rejects past), and a save button that runs the same rules as `validateItem` (copied verbatim into admin.html, since the page has no module imports) and then appends to the queue.
- List grouped as قادمة / منشورة / فشلت / فاتت, each with the local time, platforms with a per-platform state chip, the first 80 characters of the caption, and actions: cancel (sets `cancelled:true`), duplicate, and for failed items "إعادة المحاولة" (adds a new item with a new id and time now + 5 min).
- One muted line: the repo is public, so scheduled captions and files can be seen before they are published.

- [ ] **Step 1: Write the manual checklist** to `automation/scheduler/CHECKLIST.md` (it is the test for this task):
  1. With no `scheduler-data` branch, the page opens and shows an empty state; the first save creates the branch.
  2. Saving an Instagram reel without a file, with a 2201-character caption, or with 31 hashtags shows an Arabic error and writes nothing.
  3. An Arabic + emoji caption saved and reloaded is identical.
  4. A time entered as 20:00 shows as 20:00 after reload, and is stored as 17:00Z.
  5. Cancel and duplicate update the list after reload.
  6. Editing a log by hand to `lastError` shows the red banner.
- [ ] **Step 2: Run it against the current page, expect FAIL** (no "الجدولة" item).
- [ ] **Step 3: Implement** the nav item, routes and section.
- [ ] **Step 4: Serve locally** (`python3 -m http.server`), log in with a test token on a fork or with the owner's token, and run the checklist; all 6 pass.
- [ ] **Step 5: Commit** — `admin: scheduler page`.

### Task 5: Meta setup and live test (with the owner)

**Files:**
- Create: `automation/scheduler/SETUP.ar.md` (Arabic, step by step, screenshots not required)

- [ ] **Step 1:** Write the guide: create the app at developers.facebook.com (Business type), add the "Facebook Login for Business" and Instagram Graph products, confirm @technofact.jo is a Business/Creator account linked to the Techno Fact page, generate a long-lived Page token with `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish`, read the Page id and IG user id, and add the three secrets in the repo settings. The app stays in development mode (own accounts only, no App Review).
- [ ] **Step 2:** Owner follows the guide; verify with a `workflow_dispatch` run that logs "nothing due" and no error.
- [ ] **Step 3:** Schedule one text post to Facebook and one image to both platforms for now + 15 min; confirm both appear on the accounts and as `done` on the page.
- [ ] **Step 4:** Schedule one existing reel from `media/reels/`, copied to `scheduler-data`, to both platforms; confirm it is published as a Reel on both.
- [ ] **Step 5:** Commit the guide; tell the owner to stop the Metricool schedule only after Step 4 passes.

---

## Self-review notes

- Coverage: FB + IG queueing, publishing, retries, status page, private secrets: Tasks 1–5. YouTube and "any other site" are out of scope by design (follow-up plans reuse `lib.mjs` and add an adapter beside `meta.mjs`).
- Names checked across tasks: `validateItem`, `dueItems`, `mergeResult`, `publish`, `runOnce`, `schedRead`, `schedWrite`, `schedUpload`, branch `scheduler-data`, files `queue.json` / `log.json`.
