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
 page.set_default_timeout(6000)
 for w,h in [(390,844),(844,390),(320,568)]:
  page.set_viewport_size(dict(width=w,height=h))
  tap('brief 0');tap('start')
  page.screenshot(path=shots/f'idle{w}.jpg')
  tap('aim 0')
  assert page.locator('.trigger').is_disabled()
  page.evaluate('strikeTap(battle)')
  assert page.evaluate('battle.turn===0 && battle.energy===50')
  tap('aim 2')
  tap('boost')
  page.locator('.trigger').tap()
  page.wait_for_function('!["spin","impact"].includes(battle.phase)')
  assert page.evaluate('battle.turn===1&&battle.mult===2&&battle.target===2')
  if page.evaluate('battle.phase==="ready"'):
   page.evaluate('battle.dry=5')
   page.locator('.trigger').tap()
  page.wait_for_selector('.intercept')
  page.screenshot(path=shots/f'drone{w}.jpg')
  for i in range(3):
   tap('scope '+str(i)); page.wait_for_timeout(120)
  tap('burst')
  assert page.evaluate('battle.hits===4')
  page.evaluate('battle.delay=5.3;guardWindow(battle);droneAction("burst")')
  assert page.evaluate('battle.hits===4 && battle.cover')
  assert page.locator('[data-do=burst]').is_disabled()
  page.screenshot(path=shots/f'guard{w}.jpg')
  page.evaluate('battle.delay=.01')
  page.wait_for_selector('[data-do=claimStrike]')
  tap('claimStrike')
  assert page.evaluate('battle.loot>=16 && battle.phase==="ready"')
  tap('pause');tap('quit')
 assert page.evaluate('p.gold===12500')
 page.set_viewport_size(dict(width=390,height=844))
 tap('brief 0');tap('start')
 box=page.locator('.trigger').bounding_box()
 page.mouse.move(box['x']+30,box['y']+12);page.mouse.down()
 page.wait_for_timeout(650);page.mouse.up()
 assert page.evaluate('battle.auto && battle.turn===1')
 page.locator('.trigger').tap()
 assert page.evaluate('!battle.auto')
 page.evaluate('battle.red=0')
 page.wait_for_selector('dialog[open]')
 assert page.evaluate('p.cleared===1&&p.merit===1&&p.gold===13020')
 assert not errors,errors
 print('Strike OK')
