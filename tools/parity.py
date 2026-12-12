import asyncio,sys,pathlib
import numpy as np, cv2
from playwright.async_api import async_playwright
SRC={'old':'http://localhost:8811/legacy/index.html','new':'http://localhost:8812/'}
O=pathlib.Path('/home/claude/tenex/audit/par');O.mkdir(exist_ok=True)
W=[(320,640,1),(360,740,1),(390,844,1),(430,932,1),(768,1024,1),(1024,768,0),(1280,800,0),(1440,900,0),(1920,1080,0)]
S=['hero','sc','#st','#how','#wt','.tl','#what','#go','#foot']
FREEZE="document.getAnimations().forEach(a=>{try{a.currentTime=0;a.pause()}catch(e){}})"
async def shoot(b,tag,w,h,m):
    c=await b.new_context(viewport={'width':w,'height':h},is_mobile=bool(m),has_touch=bool(m));pg=await c.new_page();errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]));pg.on('requestfailed',lambda r:errs.append('FAIL '+r.url))
    await pg.goto(SRC[tag]);await pg.wait_for_timeout(5600);await pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
    for k,q in enumerate(S):
        if q=='sc': await pg.evaluate("scrollTo(0,innerHeight*8.6)")
        elif q!='hero': await pg.evaluate(f"(()=>{{const e=document.querySelector('{q}');scrollTo(0,e.getBoundingClientRect().top+scrollY+(['#what','#go'].includes('{q}')?innerHeight*1.2:0))}})()")
        await pg.wait_for_timeout(1400);await pg.evaluate(FREEZE);await pg.wait_for_timeout(100)
        await pg.screenshot(path=str(O/f'{tag}_{w}_{k}.png'))
    await c.close();return errs
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();res=[]
    for w,h,m in W:
        e1=await shoot(b,'old',w,h,m);e2=await shoot(b,'new',w,h,m)
        for k in range(len(S)):
            a=cv2.imread(str(O/f'old_{w}_{k}.png'));n=cv2.imread(str(O/f'new_{w}_{k}.png'))
            d=(cv2.absdiff(a,n).max(2)>40).mean()*100;res.append((w,S[k],round(d,2)))
        if e1 or e2: print(w,'errors',e1,e2)
    bad=[r for r in res if r[2]>0.5];print('max diff %',max(r[2] for r in res),'frames over 0.5%:',bad)
    await b.close()
asyncio.run(main())
