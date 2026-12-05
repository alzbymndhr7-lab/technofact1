# Scheduler page — manual checklist

Run after any change to the «الجدولة» page in `admin.html` (logic tests: `node --test 'automation/scheduler/*.test.mjs'`).

1. With no `scheduler-data` branch, the page opens with an empty state; the first save creates the branch (with `queue.json` and `log.json`).
2. Saving an Instagram reel without a file, a caption over 2200 characters, or 31 hashtags shows an Arabic error and writes nothing.
3. An Arabic + emoji caption saved and reloaded is identical.
4. A time entered as 20:00 is stored as 17:00Z and shows as 20:00 after reload.
5. Cancel and «نسخ» (duplicate, reusing the same file) persist after reload.
6. A `lastError` in `log.json` shows the red banner; a failed item shows its error and «إعادة المحاولة» adds a new item for the failed platforms only.
7. Layout works at phone width (400px).

Last run: 2026-12-05, all pass (headless Chromium against a mocked GitHub API).
