# Techno Fact reels v2 (`tools/tfreels`)

Scene-based 9:16 reels (1080x1920, 24 fps) with Arabic voiceover (edge-tts `ar-JO-TaimNeural`),
word-by-word captions, music bed with ducking, whooshes and pops.

```
pip install --break-system-packages -q edge-tts playwright numpy certifi
mkdir -p ~/.fonts && cp tools/Cairo.ttf ~/.fonts/ && fc-cache -f
cd tools/tfreels
python3 make.py ../../cfg2/NNN.json /tmp/NNN.mp4 --preview   # 3 frames per scene: /tmp/NNN_s<scene>_<frame>.jpg
python3 make.py ../../cfg2/NNN.json /tmp/reel_NNN.mp4        # ~4-5 min for a 25-35 s reel
```

Spec: `{"accent": "#hex", "accent2": "#hex", "bpm": 96-118, "seed": N, "rate": "+10%", "scenes": [...]}`.
Every scene has `say` (the Jordanian-Arabic voiceover line; captions are built from it). Text fields accept
`<br>`, `<span class='hl'>` (accent colour) and `<span class='hl2'>` (gradient). No emoji in specs (the font can't draw them).
Scene length = voice length + padding (minimums per type), so keep each `say` to 1-2 short sentences.

| type | fields | what it shows |
|---|---|---|
| `hook` | `kick` (small pill), `lines` (2-3 very short lines), `sub` | kinetic headline popping in. Always scene 1, under 2.5 s of voice. |
| `phone` | `img` (asset), `label`, `badges` (0-4 short feature bubbles), `scroll` (0-1) | iPhone mockup scrolling a real site, feature bubbles pop around it |
| `ba` | `img` (the "after" site), `old_title`, `old_marquee`, `old_p1`, `old_p2`, `old_box` | ugly 2005-style site wiped into the modern one |
| `code` | `code` (ENGLISH ONLY html, 6-9 lines), `img` | editor typing code, then morphs into the finished site on a phone |
| `list` | `title`, `items` (3-5, each <= ~22 chars) | numbered cards; each appears when its first word is spoken (first word of the item must appear in `say`) |
| `stat` | `value`, `prefix`, `suffix`, `label`, `source` | big count-up number. Only real, sourced numbers. |
| `cta` | `title`, `pill`, `phone`, `note` | closing card. Always last. |

Assets (`assets/`): `demo-restaurant.jpg`, `demo-clinic.jpg`, `demo-salon.jpg` (full-page phone screenshots of the
demo sites under `/order/demos/` on main). Add more by screenshotting a page at 390x844 @2x, full page, as JPEG.

Contact on CTAs: `+962 79 158 7603`. Prices: 90 / 180 / 350 JOD. Never invent clients, reviews or results.
