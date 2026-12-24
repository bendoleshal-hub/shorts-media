import asyncio,base64,sys,time,subprocess,os
from playwright.async_api import async_playwright
# shoot.py stills out_prefix t1 t2 ...   |  shoot.py video out.mp4 t0 t1
async def main():
    mode,out,a=sys.argv[1],sys.argv[2],[float(x) if x[0] in "0123456789" else x for x in sys.argv[3:]]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]); pg=await b.new_page(viewport={"width":1080,"height":1920})
        pg.on("console",lambda m: print("console:",m.text[:300]) if m.type in("error",) or "MISMATCH" in m.text else None); pg.on("pageerror",lambda e: print("pageerror:",e))
        await pg.goto("http://127.0.0.1:"+os.environ.get("PORT","8765")+"/index.html"); await pg.wait_for_function("window.ready===true",timeout=90000)
        if mode=="stills":
            q=await pg.evaluate("window.Q"); print({k:round(v,2) for k,v in q.items()})
            for t in a:
                if isinstance(t,str): k,o=t.split("+"); t=q[k]+float(o)
                s=time.time(); await pg.evaluate(f"window.draw({t})"); d=await pg.evaluate("window.grab(.9)"); fn=f"{out}_{t:06.2f}.jpg"; open(fn,"wb").write(base64.b64decode(d.split(",")[1])); print(fn,round(time.time()-s,2),flush=True)
        else:
            f0,f1=int(round(a[0]*30)),int(round(a[1]*30)); ff=subprocess.Popen(["ffmpeg","-v","error","-y","-f","image2pipe","-c:v","mjpeg","-framerate","30","-i","-","-c:v","libx264","-preset","veryfast","-crf","14","-pix_fmt","yuv420p",out],stdin=subprocess.PIPE); s=time.time()
            for f in range(f0,f1):
                await pg.evaluate(f"window.draw({f/30})"); d=await pg.evaluate("window.grab(.96)"); ff.stdin.write(base64.b64decode(d.split(",")[1]))
                if (f-f0)%60==0: print(f,round(time.time()-s),flush=True)
            ff.stdin.close(); ff.wait(); print("done",out)
        await b.close()
asyncio.run(main())
