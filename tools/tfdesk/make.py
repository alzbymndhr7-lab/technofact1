"""Techno Fact reels v2: scene-based 9:16 reels with Arabic voiceover, word captions, music.

usage: python3 make.py spec.json out.mp4 [--preview]
spec: {"accent": "#22d3ee", "accent2": "#a3e635", "bpm": 104, "seed": 1,
       "scenes": [{"type": "hook|phone|ba|code|list|stat|cta", "say": "...", ...}]}
See README.md in this folder for every scene's fields.
"""
import asyncio, json, os, re, shutil, ssl, subprocess, sys, wave
import numpy as np
import certifi
certifi.where = lambda: "/root/.ccr/ca-bundle.crt"
import edge_tts, edge_tts.communicate as ec
ec.SSL_CTX = ssl.create_default_context(cafile="/root/.ccr/ca-bundle.crt")
from playwright.async_api import async_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
SR, FPS, VOICE = 44100, 24, "ar-JO-TaimNeural"
MIN_D = {"hook": 2.2, "phone": 5.0, "ba": 5.0, "code": 5.5, "list": 4.0, "stat": 3.0, "cta": 3.5, "desk": 4.0}
CHROME = "/usr/bin/google-chrome" if os.path.exists("/usr/bin/google-chrome") else None


def strip_tags(s):
    return re.sub(r"<[^>]+>", "", s or "")


async def tts(text, path, rate="+10%"):
    if not os.path.exists(path):
        await edge_tts.Communicate(text, VOICE, rate=rate).save(path)
    wav = path + ".wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ac", "1", "-ar", str(SR), wav], check=True)
    with wave.open(wav) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    if len(a) < SR * 0.3:
        raise RuntimeError("voice too short / TTS failed for: " + text)
    return a


def word_times(words, dur):
    """Approximate per-word start times from character lengths (voice is evenly paced)."""
    w = [len(x) + 1.5 for x in words]
    tot = sum(w); acc = 0; out = []
    for x in w:
        out.append(acc / tot * dur); acc += x
    return out


def tone(freqs, dur, vol=0.3, decay=8):
    t = np.arange(int(SR * dur)) / SR
    return (sum(np.sin(2 * np.pi * f * t) for f in freqs) / len(freqs) * np.exp(-decay * t) * vol).astype(np.float32)


rng = np.random.default_rng(7)
WHOOSH = (np.convolve(rng.normal(0, 1, int(SR * 0.45)), np.ones(30) / 30, "same") * np.hanning(int(SR * 0.45)) * 0.22).astype(np.float32)
POP = tone([660, 990], 0.12, 0.25, 30)
RISER = (np.sin(2 * np.pi * np.cumsum(np.linspace(200, 900, int(SR * 0.6))) / SR) * np.linspace(0, 0.12, int(SR * 0.6))).astype(np.float32)


def music(path, dur, bpm, seed):
    subprocess.run([sys.executable, os.path.join(HERE, "..", "music.py"), path, f"{dur:.2f}", str(bpm), str(seed)], check=True)
    with wave.open(path) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


async def build(spec, out, preview=False):
    tmp = out + ".work"; os.makedirs(tmp, exist_ok=True)
    scenes, t, audio = [], 0.0, []
    for i, sc in enumerate(spec["scenes"]):
        sc = dict(sc)
        say = sc.get("say", "").strip()
        lead = 0.25 if i else 0.1
        if say:
            a = await tts(say, f"{tmp}/v{i}.mp3", spec.get("rate", "+10%"))
            vd = len(a) / SR
            audio.append((t + lead, a, 1.0))
        else:
            vd = 0
        d = max(MIN_D.get(sc["type"], 3.0), vd + lead + 0.45, sc.get("min", 0))
        words = say.split()
        wt = [x + lead for x in word_times(words, vd)] if words else []
        if sc["type"] == "list" and "at" not in sc:  # sync items to the moment their first word is spoken
            at, j = [], 0
            for it in sc["items"]:
                first = strip_tags(it).split()[0] if strip_tags(it).split() else ""
                k = next((m for m in range(j, len(words)) if first and first in words[m]), None)
                if k is None: at = None; break
                at.append(max(0.4, wt[k] - 0.15)); j = k + 1
            if at: sc["at"] = at
        for key in ("img", "screen", "phone_img"):
            if sc.get(key) and not sc[key].startswith(("file:", "http", "data:")):
                sc[key] = "file://" + os.path.join(HERE, "assets", sc[key])
        sc["words"] = words
        audio.append((t, WHOOSH, 1.0))
        if sc["type"] == "list":
            for x in sc.get("at") or []: audio.append((t + x, POP, 1.0))
        if sc["type"] == "phone":
            n = max(1, len(sc.get("badges", [])))
            for k in range(len(sc.get("badges", []))): audio.append((t + 0.9 + k * max(0.6, (d - 2) / n), POP, 1.0))
        if sc["type"] == "desk":
            for k in range(len(sc.get("badges", []))): audio.append((t + 1.0 + k * 0.7, POP, 1.0))
        if sc["type"] == "cta": audio.append((t, RISER, 1.0))
        scenes.append({"sc": sc, "start": t, "d": d, "wt": wt})
        t += d
    total = t

    # audio mix
    mix = np.zeros(int(SR * (total + 0.5)), np.float32)
    bed = music(f"{tmp}/music.wav", total + 0.5, spec.get("bpm", 104), spec.get("seed", 1))
    voice_mask = np.zeros_like(mix)
    for at, a, g in audio:
        s = int(at * SR); e = min(len(mix), s + len(a)); mix[s:e] += a[:e - s] * g
        if g == 1.0 and len(a) > SR * 0.5: voice_mask[s:e] = 1
    duck = np.convolve(voice_mask, np.ones(int(SR * 0.25)) / int(SR * 0.25), "same")
    bed = np.pad(bed, (0, max(0, len(mix) - len(bed))))
    mix += bed[:len(mix)] * (0.20 - 0.12 * duck)
    mix /= max(1e-6, np.abs(mix).max() / 0.92)
    with wave.open(f"{tmp}/mix.wav", "w") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())

    # frames
    fdir = f"{tmp}/f"; shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path=CHROME, args=["--allow-file-access-from-files"])
        pg = await b.new_page(viewport={"width": 1080, "height": 1920})
        await pg.goto("file://" + os.path.join(HERE, "template.html"))
        await pg.evaluate("([a,b])=>setTheme(a,b)", [spec.get("accent", "#22d3ee"), spec.get("accent2", "#a3e635")])
        n = 0
        for si, S in enumerate(scenes):
            await pg.evaluate("s=>setScene(s)", S["sc"])
            await pg.wait_for_timeout(250)
            frames = int(round(S["d"] * FPS))
            picks = [int(frames * x) for x in (0.15, 0.5, 0.85)] if preview else range(frames)
            for f in picks:
                lt = f / FPS
                wi = -1
                for k, x in enumerate(S["wt"]):
                    if lt >= x: wi = k
                await pg.evaluate("a=>tick(...a)", [lt, S["d"], S["start"] + lt, total, wi])
                name = f"{out[:-4]}_s{si}_{f}.jpg" if preview else f"{fdir}/{n:05d}.jpg"
                await pg.screenshot(path=name, type="jpeg", quality=88)
                n += 1
        await b.close()
    if preview:
        print("preview frames written next to", out); return
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(FPS), "-i", f"{fdir}/%05d.jpg", "-i", f"{tmp}/mix.wav",
                    "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p", "-r", str(FPS),
                    "-c:a", "aac", "-b:a", "160k", "-ar", "44100", "-shortest", "-movflags", "+faststart", out], check=True)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"{out}: {total:.1f}s")


if __name__ == "__main__":
    spec = json.load(open(sys.argv[1], encoding="utf-8"))
    asyncio.run(build(spec, os.path.abspath(sys.argv[2]), "--preview" in sys.argv))
