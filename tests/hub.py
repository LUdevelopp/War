"""Verify solo menus using local files with the network disabled."""
from pathlib import Path
from urllib.parse import urlparse
import tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
shots=Path(tempfile.mkdtemp())
print(shots)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(service_workers='block',has_touch=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=root/'www'/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({intro:false,sound:false,gold:12500,gem:150}))""")
 page.goto('https://test.invalid/')
 page.locator('.newsFoot button').click()
 page.set_default_timeout(3000)
 def tap(a):
  page.locator(f'[data-do="{a}"]:visible').last.tap()
 def shot(name):
  page.wait_for_timeout(340)
  page.screenshot(path=shots/f'{name}-{w}.jpg')
  assert page.locator('section').evaluate('el=>el.scrollWidth<=el.clientWidth+1'),name
 for w,h in [(390,844),(1280,720),(320,580),(844,390)]:
  page.set_viewport_size(dict(width=w,height=h))
  for menu in ['shop','map','army']:
   tap(menu)
   shot(menu)
   if menu=='map':
    tap('zoom 1')
    tap('zoom -1')
    tap('site 1')
    assert page.locator('.sector [data-do^=brief]').count()==0
   tap('close')
 page.set_viewport_size(dict(width=390,height=844))
 tap('shop')
 page.evaluate('window.testNow=Date.now();Date.now=()=>window.testNow')
 tap('daily')
 page.evaluate('window.testNow+=86399000; claimDaily()')
 assert page.evaluate('p.gem===150+dailyReward')
 page.evaluate('window.testNow+=1000; claimDaily()')
 assert page.evaluate('p.gem===150+2*dailyReward')
 page.evaluate('p.gem-=dailyReward;save()')
 assert page.evaluate('p.gem===150+dailyReward')
 page.reload()
 tap('shop')
 assert page.locator('.daily time').is_visible()
 assert not page.locator('[data-do=daily]').count()
 tap('shop 1')
 tap('trade 11')
 tap('exchange 11')
 assert page.evaluate('p.gem===100+dailyReward && p.gold===18000')
 tap('close')
 tap('base')
 tap('buy 0')
 assert page.evaluate('p.lv[0]===2 && p.gold===15000')
 tap('close')
 tap('map')
 tap('brief 0')
 tap('start')
 assert page.evaluate('battle.formation && hq(p.lv[0])===420 && battle.army.length===10')
 assert not errors,errors
 print('OK')
