"""Render an HTML-canvas animation to MP4 (1080x1920, 30 fps, silent).

Usage: python3 pipeline/anim/render_anim.py <page.html> <seconds> <out.mp4> [t1 t2 ...]
The page must define window.draw(t) that paints the whole frame for time t (seconds) on <canvas id="c">.
With extra times it saves stills <out>_NN.png at those times instead (quick preview).
Template: pipeline/anim/race_fuel_engine.html (engine cutaway with piston/rod/crank/spark plug, flames, knock
shock waves, octane gauge, fuel drums, labels/pills). Copy it, keep the helpers, write new scene functions.
"""
import asyncio, os, subprocess, sys
from playwright.async_api import async_playwright

async def main(page, secs, out, stills):
    async with async_playwright() as p:
        b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 1080, 'height': 1920})
        errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('file://' + os.path.abspath(page)); await pg.wait_for_timeout(500)
        if stills:
            for i, t in enumerate(stills):
                await pg.evaluate(f'window.draw({t})')
                await pg.locator('#c').screenshot(path=f'{out}_{i:02d}.png')
        else:
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '30', '-i', '-',
                                   '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '16', '-pix_fmt', 'yuv420p', out], stdin=subprocess.PIPE)
            for i in range(int(round(secs * 30))):
                await pg.evaluate(f'window.draw({i / 30})')
                ff.stdin.write(await pg.locator('#c').screenshot(type='png'))
            ff.stdin.close(); ff.wait()
        await b.close()
        if errs: sys.exit('page errors: ' + '; '.join(errs))

if __name__ == '__main__':
    a = sys.argv[1:]
    asyncio.run(main(a[0], float(a[1]), a[2], [float(x) for x in a[3:]]))
