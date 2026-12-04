"""Long (16:9) quiz video for the اتحداك channel.
usage: python3 make_long.py spec.json OUTDIR
writes OUTDIR/<file>.mp4, OUTDIR/<file>-thumb.jpg, OUTDIR/<file>-chapters.txt
"""
import asyncio, json, os, subprocess, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from make import tts, TICK, TOCK, DING, WHOOSH, SR  # noqa: E402
from playwright.async_api import async_playwright  # noqa: E402

FPS = 4


def ts(sec):
    sec = int(sec)
    return f"{sec // 60}:{sec % 60:02d}"


async def build(spec, outdir):
    outdir = os.path.abspath(outdir); os.makedirs(outdir, exist_ok=True)
    tmp = os.path.join(outdir, "tmp"); os.makedirs(tmp, exist_ok=True)
    levels = spec["levels"]
    n = sum(len(l["questions"]) for l in levels)
    secs = spec.get("timer", 6)

    # voice clips (parallel, cached)
    jobs = {"intro": spec["intro_voice"], "outro": spec["outro_voice"]}
    k = 0
    for li, l in enumerate(levels):
        jobs[f"L{li}"] = l["voice"]
        for q in l["questions"]:
            jobs[f"q{k}"] = q.get("voice", q["q"])
            jobs[f"r{k}"] = q.get("reveal_voice", "الجواب: " + q["opts"][q["ans"]][0])
            k += 1
    sem = asyncio.Semaphore(6)
    clips = {}

    async def one(key, text):
        async with sem:
            for attempt in range(3):
                try:
                    clips[key] = await tts(text, f"{tmp}/{key}.mp3"); return
                except Exception:
                    if attempt == 2: raise
                    await asyncio.sleep(2)
    await asyncio.gather(*(one(a, b) for a, b in jobs.items()))

    timeline, audio, chapters = [], [], []
    t = 0.0

    def card(bg, icon, title, sub, key, pad):
        nonlocal t
        a = clips[key]; d = len(a) / SR + pad
        timeline.append(({"kind": "card", "bg": bg, "icon": icon, "title": title, "sub": sub}, d))
        audio.append((t + 0.1, WHOOSH)); audio.append((t + 0.3, a)); t += d + 0.2

    chapters.append((0, "المقدمة"))
    card(spec["intro_bg"], spec["intro_icon"], spec["intro_title"], spec["intro_sub"], "intro", 0.8)
    k = 0
    for li, l in enumerate(levels):
        chapters.append((t, l["name"]))
        card(l["bg"], l["icon"], l["name"], l.get("sub", ""), f"L{li}", 0.7)
        for q in l["questions"]:
            base = {"kind": "q", "bg": l["bg"], "lc": l["color"], "lname": l["name"], "q": q["q"],
                    "opts": q["opts"], "ans": q["ans"], "i": k + 1, "n": n}
            a = clips[f"q{k}"]; d = len(a) / SR + 0.35
            audio.append((t, WHOOSH)); audio.append((t + 0.15, a))
            timeline.append(({**base, "timer": None}, d)); t += d
            frames = secs * FPS
            for f in range(frames):
                timeline.append(({**base, "timer": 1 - f / frames, "num": secs - f // FPS}, 1 / FPS))
                if f % FPS == 0:
                    audio.append((t, TICK if (f // FPS) % 2 == 0 else TOCK))
                t += 1 / FPS
            a = clips[f"r{k}"]; d = max(len(a) / SR + 0.6, 2.0)
            timeline.append(({**base, "timer": 0, "num": 0, "reveal": True}, d))
            audio.append((t, DING)); audio.append((t + 0.45, a)); t += d
            k += 1
    chapters.append((t, "النتيجة"))
    card(spec["outro_bg"], "🔔", spec["outro_title"], spec["outro_sub"], "outro", 1.5)

    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1920, "height": 1080})
        await pg.goto("file://" + os.path.join(HERE, "template.html"))
        await pg.wait_for_timeout(500)
        lines, last = [], None
        for i, (st, dur) in enumerate(timeline):
            await pg.evaluate("s=>render(s)", st)
            if i == 0: await pg.wait_for_timeout(400)
            fp = f"{tmp}/f{i:05d}.jpg"
            await pg.screenshot(path=fp, type="jpeg", quality=92)
            lines.append(f"file '{fp}'\nduration {dur:.4f}"); last = fp
        lines.append(f"file '{last}'")
        open(f"{tmp}/list.txt", "w").write("\n".join(lines))
        # thumbnail
        tp = await b.new_page(viewport={"width": 1280, "height": 720})
        await tp.goto("file://" + os.path.join(HERE, "template.html"))
        await tp.wait_for_timeout(400)
        await tp.evaluate("s=>render(s)", {"kind": "thumb", "bg": spec["intro_bg"], **spec["thumb"]})
        await tp.wait_for_timeout(300)
        base_name = os.path.splitext(spec["file"])[0]
        await tp.screenshot(path=os.path.join(outdir, base_name + "-thumb.jpg"), type="jpeg", quality=92)
        await b.close()

    total = int((t + 1) * SR)
    mix = np.zeros(total, np.float32)
    for at, a in audio:
        s = int(at * SR); e = min(total, s + len(a)); mix[s:e] += a[: e - s]
    mix = np.clip(mix / max(1.0, np.abs(mix).max() / 0.95), -1, 1)
    with wave.open(f"{tmp}/audio.wav", "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())

    out = os.path.join(outdir, spec["file"])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                    "-i", f"{tmp}/audio.wav", "-vf", "fps=25,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "23", "-tune", "stillimage", "-c:a", "aac", "-b:a", "128k", "-shortest",
                    "-movflags", "+faststart", out], check=True)
    open(os.path.join(outdir, base_name + "-chapters.txt"), "w").write(
        "\n".join(f"{ts(c)} {name}" for c, name in chapters))
    print(out, ts(t), f"{os.path.getsize(out)/1e6:.1f}MB")


if __name__ == "__main__":
    asyncio.run(build(json.load(open(sys.argv[1])), sys.argv[2]))
