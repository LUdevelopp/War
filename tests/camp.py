"""Base building: stars, timed works, free finish, level-up ceremony and next base."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,service_workers='block')
 page.set_default_timeout(12000)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=Path('www')/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({intro:false,sound:false,gold:5000,gem:9}))""")
 page.goto('https://test.invalid/')
 page.locator('.newsFoot button').tap()
 page.locator('.dock .active').tap()
 # Stars pay for works, which take time.
 page.evaluate("recordMission({used:1},true);recordMission({used:1},true);upgradeView(0)")
 page.locator('[data-do="merit 0"]').tap()
 assert page.evaluate('p.merit===1&&p.works.i===0&&p.lv[0]===0')
 assert page.locator('.constructing .built').count()==1
 assert page.locator('.marker.works .markBar').count()==1
 # Under 5 minutes the finish is free and the ceremony shows the new level.
 assert 'Gratuit' in page.inner_text('.workBox')
 page.locator('[data-do=speed]').tap()
 page.wait_for_selector('.levelUp')
 assert page.evaluate('p.lv[0]===1&&p.gem===9&&!p.works')
 page.locator('dialog [data-do="upgrade 0"]').tap()
 page.wait_for_selector('.workshop')
 # Long works cost gems.
 page.evaluate("p.works={i:1,total:7200000,endsAt:Date.now()+3600000};upgradeView(1)")
 cost=page.evaluate('speedCost()')
 assert cost==6
 page.locator('[data-do=speed]').tap()
 assert page.evaluate('p.lv[1]===1&&p.gem===3')
 page.wait_for_selector('.levelUp')
 # A complete base moves to the next one with +5 % damage.
 page.evaluate("p.lv=[6,6,6,6];upgradeView(0)")
 page.locator('[data-do=advance]').tap()
 assert page.evaluate('p.baseIndex===1&&p.lv.join()==="0,0,0,0"&&baseBonus()===5')
 page.reload()
 assert page.evaluate('p.baseIndex===1')
 assert not errors,errors
 page.unroute_all(behavior='ignoreErrors')
 print('Camp OK')
