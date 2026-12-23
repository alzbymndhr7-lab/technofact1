import asyncio, json, os, subprocess, sys, ssl, wave
import numpy as np
import certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts, edge_tts.communicate as ec
ec.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
from playwright.async_api import async_playwright

SR = 44100
FPS = 10
VOICE = "ar-JO-TaimNeural"
HERE = os.path.dirname(os.path.abspath(__file__))
ORD = ["الأول", "الثاني", "الثالث", "الرابع", "الخامس"]


async def tts(text, path):
    if not os.path.exists(path):
        await edge_tts.Communicate(text, VOICE, rate="+18%").save(path)
    wav = path + ".wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af", "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse", "-ac", "1", "-ar", str(SR), wav], check=True)
    with wave.open(wav) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    return a


def tone(freqs, dur, vol=0.35, decay=8):
    t = np.arange(int(SR * dur)) / SR
    s = sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs)
    return (s * np.exp(-decay * t) * vol).astype(np.float32)


TICK = tone([1800], 0.06, 0.4, 60)
TOCK = tone([1200], 0.06, 0.4, 60)
DING = np.concatenate([tone([880, 1320], 0.18, 0.4, 6), tone([1175, 1760], 0.5, 0.4, 5)])
WHOOSH = (np.random.default_rng(1).normal(0, 1, int(SR * 0.35)) * np.hanning(int(SR * 0.35)) * 0.08).astype(np.float32)


async def build(spec, outdir):
    outdir = os.path.abspath(outdir); os.makedirs(outdir, exist_ok=True)
    tmp = os.path.join(outdir, "tmp"); os.makedirs(tmp, exist_ok=True)
    timeline = []  # (state, duration)
    audio = []     # (start_sec, samples)
    t = 0.0
    bg = spec["bg"]
    n = len(spec["questions"])

    def add_audio(at, a):
        audio.append((at, a))

    # intro
    if spec.get("intro_voice"):
        a = await tts(spec["intro_voice"], f"{tmp}/intro.mp3")
        d = len(a) / SR + 0.35
        timeline.append(({"kind": "card", "bg": bg, "icon": spec["intro_icon"], "title": spec["intro_title"], "sub": spec["intro_sub"]}, d))
        add_audio(t + 0.1, a); t += d

    for ci, c in enumerate(spec.get("cards", [])):
        a = await tts(c["voice"], f"{tmp}/c{ci}.mp3")
        d = len(a) / SR + 0.45
        add_audio(t, WHOOSH)
        timeline.append(({"kind": "card", "bg": bg, "icon": c["icon"], "title": c["title"], "sub": c.get("sub", "")}, d))
        add_audio(t + 0.15, a); t += d

    for i, q in enumerate(spec["questions"]):
        base = {"kind": "q", "bg": bg, "q": q["q"], "opts": q["opts"], "ans": q["ans"],
                "count": (spec.get("label","") + f" • السؤال {i+1} من {n}") if n > 1 else spec.get("label",""), "fact": q.get("fact")}
        prefix = (spec.get("hook","") + " " if i == 0 else "") + ""
        a = await tts(prefix + q.get("voice", q["q"]), f"{tmp}/q{i}.mp3")
        add_audio(t, WHOOSH)
        d = len(a) / SR + 0.3
        timeline.append(({**base, "timer": None}, d)); add_audio(t + 0.15, a); t += d
        secs = spec["timer"]
        frames = secs * FPS
        for f in range(frames):
            rem = 1 - f / frames
            num = secs - f // FPS
            timeline.append(({**base, "timer": rem, "num": num}, 1 / FPS))
            if f % FPS == 0:
                add_audio(t, TICK if (f // FPS) % 2 == 0 else TOCK)
            t += 1 / FPS
        ans_text = q["opts"][q["ans"]][0]
        rv = q.get("reveal_voice", f"{ans_text}!")
        a = await tts(rv, f"{tmp}/r{i}.mp3")
        d = max(len(a) / SR + 0.35, 1.5)
        timeline.append(({**base, "timer": 0, "num": 0, "reveal": True}, d))
        add_audio(t, DING); add_audio(t + 0.45, a); t += d + 0.0

    a = await tts(spec["outro_voice"], f"{tmp}/outro.mp3")
    d = len(a) / SR + 0.6
    timeline.append(({"kind": "card", "bg": bg, "icon": "🔔", "title": spec["outro_title"], "sub": spec["outro_sub"]}, d))
    add_audio(t + 0.1, a); t += d

    # render frames
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        await pg.goto("file://" + os.path.join(HERE, "template.html"))
        await pg.wait_for_timeout(400)
        lines = []
        for k, (st, dur) in enumerate(timeline):
            await pg.evaluate("s=>render(s)", st)
            if k == 0:
                await pg.wait_for_timeout(300)
            fp = f"{tmp}/f{k:04d}.png"
            await pg.screenshot(path=fp)
            lines.append(f"file '{fp}'\nduration {dur:.4f}")
        await b.close()
    lines.append(f"file '{tmp}/f{len(timeline)-1:04d}.png'")
    open(f"{tmp}/list.txt", "w").write("\n".join(lines))

    # mix audio
    total = int((t + 0.5) * SR)
    mix = np.zeros(total, np.float32)
    for at, a in audio:
        s = int(at * SR); e = min(total, s + len(a)); mix[s:e] += a[: e - s]
    mix = np.clip(mix / max(1.0, np.abs(mix).max() / 0.95), -1, 1)
    with wave.open(f"{tmp}/audio.wav", "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((mix * 32767).astype(np.int16).tobytes())

    out = os.path.join(outdir, spec["file"])
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", f"{tmp}/list.txt",
                    "-i", f"{tmp}/audio.wav", "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", out], check=True)
    # cover frame = first question frame
    print(out, round(t, 1), "sec")


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1]))
    asyncio.run(build(spec, sys.argv[2]))
