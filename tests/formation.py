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
 assert page.title()=='Shadow War'
 assert not page.locator('.life').count()
 for w,h in [(390,844),(844,390),(320,568)]:
  page.set_viewport_size(dict(width=w,height=h))
  tap('brief 0')
  shot('squad')
  tap('cycle 0')
  tap('start')
  assert page.locator('.fighter').count()==10
  page.locator('[data-do="focus 5"]').tap(force=True)
  page.wait_for_selector('.marked')
  tap('pick 1')
  for n in range(3):tap('lane '+str(n))
  assert page.evaluate('battle.reserve===0 && battle.used===3')
  page.screenshot(path=shots/f'battle-{w}.jpg')
  tap('pause');tap('quit')
 assert page.evaluate('p.gold===12500')
 page.evaluate("""p.lv=[6,6,6,6];command('start');const b=battle;
 for(let i=0;i<1500&&b.army.some(u=>u.team);i++)squadTick(b,.04);
 squadFrame(b,performance.now())""")
 assert page.evaluate("!battle&&p.wins===1&&p.merit===1&&p.gold===13020&&p.deploy===5")
 page.reload()
 assert page.evaluate("p.cleared===1&&p.gold===13020")
 assert not errors,errors
 page.wait_for_load_state('networkidle')
 b.close()
 print('Formation OK')
