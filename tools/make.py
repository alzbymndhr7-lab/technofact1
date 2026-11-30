# usage: python3 make.py cfg.json out.mp4 [--preview]
# Builds a 1080x1920 reel from tools/template.html + a JSON config.
import json, sys, os, shutil, subprocess, tempfile, asyncio
from playwright.async_api import async_playwright
here = os.path.dirname(os.path.abspath(__file__))
cfg_path, out = sys.argv[1], os.path.abspath(sys.argv[2]); preview = '--preview' in sys.argv
cfg = json.load(open(cfg_path, encoding='utf-8'))
w = tempfile.mkdtemp()
for f in ('template.html', 'Cairo.ttf'): shutil.copy(os.path.join(here, f), w)
open(os.path.join(w, 'cfg.js'), 'w', encoding='utf-8').write('window.CFG=' + json.dumps(cfg, ensure_ascii=False) + ';')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.join(w, 'template.html')); await pg.wait_for_timeout(800)
        await pg.evaluate('document.fonts.ready')
        if errs: sys.exit('page error: ' + '; '.join(errs))
        dur = await pg.evaluate('window.DUR')
        if preview:
            ts = [1.8, 4.6, 3.4 + (len(cfg['items']) - 0.5) * cfg.get('itemDur', 2.6), dur - 1.2]
            for i, t in enumerate(ts):
                await pg.evaluate(f'render({t})'); await pg.screenshot(path=f'{out[:-4]}_p{i}.jpg', type='jpeg', quality=80)
            await b.close(); print('preview', dur); return
        vid = out[:-4] + '.video.tmp.mp4'
        ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-',
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', vid], stdin=subprocess.PIPE)
        for f in range(int(round(dur * 30))):
            await pg.evaluate(f'render({f/30})'); ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); rc = ff.wait(); await b.close()
        if rc: sys.exit('ffmpeg failed')
        wav = out[:-4] + '.wav'
        subprocess.check_call(['python3', os.path.join(here, 'music.py'), wav, str(dur), str(cfg.get('bpm', 108)), str(cfg.get('seed', 1))])
        tmp = out[:-4] + '.tmp.mp4'
        subprocess.check_call(['ffmpeg', '-loglevel', 'error', '-y', '-i', vid, '-i', wav, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '160k', '-shortest', tmp])
        os.replace(tmp, out); os.remove(vid); os.remove(wav); print('done', out, dur)
asyncio.run(main())
