from pathlib import Path
from urllib.parse import urlparse
import tempfile
from playwright.sync_api import sync_playwright

root=Path(__file__).resolve().parents[1]
shots=Path(tempfile.mkdtemp())
print(shots)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/chromium')
    for w,h,lang in [(390,844,'fr'),(1366,768,'fr'),(844,390,'en'),(320,568,'es')]:
        page=b.new_page(viewport={'width':w,'height':h},has_touch=True,service_workers='block')
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.route('**/*',lambda r:r.abort())
        page.route('https://test.invalid/**',lambda r:r.fulfill(path=root/'www'/(urlparse(r.request.url).path.strip('/') or 'index.html')))
        page.set_default_timeout(4000)
        page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({name:'Anna',gold:14682,lang:'%s',intro:%s}))"""%(lang,'true' if w==390 else 'false'))
        page.goto('https://test.invalid/')
        if w==390: page.locator('#intro button:first-of-type').tap()
        page.wait_for_selector('.journal[open]')
        for tab in range(2):
            if tab: page.locator('[data-do="journal 1"]').tap()
            page.wait_for_timeout(300)
            page.screenshot(path=shots/f'journal{w}-{tab}.jpg')
            for selector in ['.journal','.newsBody']:
                assert page.locator(selector).evaluate('n=>n.scrollWidth<=n.clientWidth+1')
            assert page.locator('.newsFoot button').bounding_box()['y']+44<=h
        page.locator('.newsFoot button').tap()
        page.evaluate('p.intro=false;save()')
        page.reload()
        assert not page.locator('dialog[open]').count()
        page.locator('.gear').tap()
        page.locator('[data-do=news]').tap()
        page.locator('.newsFoot button').tap()
        assert page.locator('.options').is_visible()
        page.keyboard.press('Escape')
        page.evaluate("localStorage.setItem(journalKey,'2.1.0')")
        page.reload()
        page.locator('.dispatch[data-do=city]').tap()
        assert page.locator('.loadout').is_visible()
        for action,target in [('base','.workshop'),('map','.terrain')]:
            page.locator('.title button').tap()
            page.locator('.gear').tap()
            page.locator('[data-do=news]').tap()
            page.locator(f'.dispatch[data-do={action}]').tap()
            assert page.locator(target).is_visible()
        assert page.evaluate("p.name==='Anna' && p.gold===14682")
        assert not errors,errors
        print(w,lang,'OK')
        page.close()
