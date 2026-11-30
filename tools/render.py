import sys, subprocess, os, asyncio
from playwright.async_api import async_playwright
# usage: render.py stage.html out.mp4 duration [preview t1,t2,...]
stage, out, dur = sys.argv[1], sys.argv[2], float(sys.argv[3])
prev = sys.argv[4] if len(sys.argv)>4 else None
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--allow-file-access-from-files'])
        pg = await b.new_page(viewport={'width':1080,'height':1920})
        await pg.goto('file://'+os.path.abspath(stage)); await pg.wait_for_timeout(800)
        await pg.evaluate('document.fonts.ready')
        if prev:
            for i,t in enumerate(prev.split(',')):
                await pg.evaluate(f'render({t})'); await pg.screenshot(path=f'prev{i}.jpg', type='jpeg', quality=80)
            await b.close(); return
        tmp = out[:-4]+'.tmp.mp4'
        ff = subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','30','-c:v','mjpeg','-i','-',
            '-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r','30',tmp], stdin=subprocess.PIPE)
        n = int(round(dur*30))
        for f in range(n):
            await pg.evaluate(f'render({f/30})')
            ff.stdin.write(await pg.screenshot(type='jpeg', quality=92))
        ff.stdin.close(); rc = ff.wait(); await b.close()
        if rc==0: os.replace(tmp, out)
        else: sys.exit(rc)
asyncio.run(main())
