# Techno Fact desk reels (`tools/tfdesk`) — sample / prototype

Same engine as `tools/tfreels` (voice ar-JO-TaimNeural, word captions, music, cta) plus a new `desk` scene:
an over-the-shoulder desk shot with no face — wooden desk, a laptop showing a real desktop screenshot of the site,
a phone lying beside it, coffee mug and notebook, slight handheld camera shake.

```
cd tools/tfdesk
python3 make.py cfg/desk-01.json /tmp/desk-01.mp4 --preview   # frames only
python3 make.py cfg/desk-01.json /tmp/desk-01.mp4
```

`desk` fields:

| field | meaning |
|---|---|
| `focus` | `wide` (whole desk), `laptop` (camera pushes into the laptop screen), `phone` (phone lifts up to the camera) |
| `screen` | desktop screenshot (1440 wide) on the laptop: `desk-academy.jpg`, `desk-order.jpg` |
| `phone_img` | phone screenshot (390 wide): any `academy-*.jpg` / `demo-*.jpg` |
| `from`, `to` | laptop scroll position 0-1 at scene start / end |
| `scroll` | phone scroll amount 0-1 (phone focus) |
| `title` | headline at the top (`<span class='hl'>`, `<span class='hl2'>` allowed) |
| `badges` | 0-4 small feature bubbles |

All other scene types from tfreels (`hook`, `list`, `stat`, `cta`, ...) still work.
New desktop screenshots: serve the site locally and capture at 1440x900, full page, JPEG.
