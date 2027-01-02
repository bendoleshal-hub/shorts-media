import asyncio,base64,sys,json
from playwright.async_api import async_playwright
# ct.py out scene t '[cam,tgt,fov]' ...
async def main():
    out,scn=sys.argv[1],sys.argv[2];jobs=[(float(sys.argv[i]),sys.argv[i+1]) for i in range(3,len(sys.argv),2)]
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--use-angle=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]);pg=await b.new_page(viewport={"width":1080,"height":1920})
        pg.on("pageerror",lambda e:print("pageerror:",e))
        await pg.goto("http://127.0.0.1:8765/index.html");await pg.wait_for_function("window.ready===true",timeout=90000)
        await pg.evaluate(f"window.SCN='{scn}'")
        for k,(t,c) in enumerate(jobs):
            await pg.evaluate(f"window.CO={c}");await pg.evaluate(f"window.draw({t})");d=await pg.evaluate("window.grab(.8)");open(f"{out}_{k}.jpg","wb").write(base64.b64decode(d.split(",")[1]))
        await b.close()
asyncio.run(main())
