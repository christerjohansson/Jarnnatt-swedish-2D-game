"""Automatisk genomspelning av kapitel 1 i headless Chrome.

Kör:  pip install playwright && playwright install chromium
      python tests/genomspelning.py
Testet spelar från malmvagnen till hiss 9 och misslyckas om något steg ger fel.
"""
import asyncio, pathlib, sys
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
STEG = [
    "await j.interact('malmhog','use')", "await j.interact('lucka','item','jarnstang')", "await j.interact('lucka','use')",
    "await j.interact('bil','use')",
    "j.autoChoose = o => { const i=o.indexOf('Vem ger dig order?'); return i>=0?i:o.length-1 }; await j.dialog('vakt')",
    "await j.run(j.chapter.radio.stations.find(s=>s.f===97.3).run)", "await j.run(j.chapter.radio.stations.find(s=>s.f===104.7).run)",
    "await j.interact('dorr','use')", "await j.interact('jacka','use')", "await j.interact('dorr','use')",
    "await j.interact('skylt','use')", "await j.interact('skanner','item','malmkort')",
    "window.__seq=['Vad gör du här?','Varför åker','Kan man stoppa']; j.autoChoose = o => { while (window.__seq.length) { const w=window.__seq.shift(); const i=o.findIndex(x=>x.startsWith(w)); if(i>=0) return i;} return o.length-1 }; await j.dialog('aina')",
    "await j.interact('kugghjul','item','jarnstang')", "await j.interact('band','use')", "await j.interact('torget','use')",
    "await j.run(j.chapter.radio.stations.find(s=>s.f===101.5).run)", "await j.interact('grand','use')",
    "j.autoChoose = o => { const i=o.findIndex(x=>x.startsWith('Jag letar')); return i>=0?i:o.length-1 }; await j.dialog('siri')",
    "j.autoChoose = o => { const i=o.findIndex(x=>x.startsWith('Jag har bevis')); return i>=0?i:o.length-1 }; await j.dialog('siri')",
    "await j.interact('trappa','use')", "await j.interact('skanner','item','silverkort')",
]

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        pg = await b.new_page(viewport={'width': 1600, 'height': 900})
        fel = []
        pg.on('pageerror', lambda e: fel.append(str(e)))
        await pg.goto((ROOT / 'index.html').as_uri() + '?test')
        await pg.click('#titleBtns button:last-child')
        await pg.wait_for_function("window.jarnnatt.state.scene==='malmvagnen' && window.jarnnatt.busy===0", timeout=30000)
        for s in STEG:
            r = await pg.evaluate("async()=>{const j=window.jarnnatt; try{" + s + "; return 'ok '+j.state.scene}catch(e){return 'FEL '+e.message}}")
            print(r.ljust(18), s[:70])
            if r.startswith('FEL'): fel.append(r)
        klar = await pg.evaluate("!!window.jarnnatt.global['kap1.klar']")
        await b.close()
    if fel or not klar:
        print('MISSLYCKADES', fel, 'kapitel klart:', klar); sys.exit(1)
    print('Genomspelningen gick igenom.')

asyncio.run(main())
