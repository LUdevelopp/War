"""Run with Playwright for Python and system Chromium. Optional argument for a deployed URL."""
from pathlib import Path
import sys
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = sys.argv[1] if len(sys.argv)>1 else 'https://test.invalid/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    page = browser.new_page(viewport={'width':1366,'height':768}, service_workers='block')
    errors = []
    page.on('pageerror', lambda e: errors.append(e))
    if len(sys.argv)==1:
        def local(route):
            name = urlparse(route.request.url).path.strip('/') or 'index.html'
            route.fulfill(path=root/'www'/name)
        page.route('https://test.invalid/**', local)
    page.set_default_timeout(5000)
    page.goto(url)
    page.wait_for_selector('.gear')
    page.evaluate("""localStorage.setItem('front-dacier-v1',JSON.stringify({
        name:'Alpha',intro:false,cleared:2,lv:[3,2,2,1],gold:4550,sound:false
    }))""")
    page.reload()
    page.locator('.newsFoot button').click()
    def click(action):
        page.locator(f'[data-do="{action}"]:visible').last.click()
        page.wait_for_timeout(350)
    for lang, fight, setting in [('en','BATTLE','Settings'),('es','COMBATIR','Ajustes'),('fr','COMBATTRE','Réglages')]:
        click('settings')
        click('lang '+lang)
        assert setting in page.inner_text('dialog')
        assert page.locator('[aria-pressed=true]').get_attribute('lang') == lang
        assert page.locator('section').evaluate('el=>el.scrollWidth<=el.clientWidth')
        page.reload()
        page.wait_for_selector('.hudDock')
        assert page.locator('html').get_attribute('lang')==lang
        assert page.locator('.hudDock img').count()==4
        assert page.evaluate('p.name==="Alpha" && p.cleared===2 && p.lv[0]===3 && p.gold===4550')
        click('basehome')
        for action in ['base','profile','settings','missions','mail','crate','shop','army','trophies','training','upgrade 2','pass']:
            click(action)
            assert 'undefined' not in page.inner_text('dialog')
            if action=='settings':click('help')
            click('close')
        page.reload()
        page.wait_for_selector('.hudDock')
        click('training')
        page.wait_for_selector('[data-do="train 1"]')
        page.keyboard.press('Enter')
        page.wait_for_selector('.operation')
        for k in ['2','1','3','Space']:
            page.keyboard.press(k)
        assert page.evaluate('battle.paused && battle.used===0 && battle.target===2')
        page.keyboard.press('Space')
        assert page.evaluate('!battle.paused')
        page.keyboard.press('Space')
        click('quit')
        print(lang,'OK')
    assert not errors, errors
    browser.close()
