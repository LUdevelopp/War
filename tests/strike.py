"""Verify the solo front race (cards, merges, points, sectors) with the network disabled."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(service_workers='block',has_touch=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=root/'www'/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({intro:false,sound:false,gold:12500,cash:100,gem:150,coached:true}))""")
 page.goto('https://test.invalid/')
 page.locator('.newsFoot button').click()
 page.set_default_timeout(6000)
 def tap(a):
  page.locator(f'[data-do="{a}"]:visible').last.tap()
 for w,h in [(390,844),(844,390),(320,568)]:
  page.set_viewport_size(dict(width=w,height=h))
  page.evaluate("command('front 0')")
  page.wait_for_selector('.frontRace')
  assert page.locator('[data-do^="aim"]').count()==0
  assert page.evaluate('battle.goal===80&&battle.pts===0&&battle.foe===0')
  tap('boost')
  assert page.evaluate('battle.mult===2')
  # Three identical cash cards: ×9 combo, paid at once and merged on screen.
  cash=page.evaluate("p.cash");energy=page.evaluate("battle.energy")
  page.evaluate("Math.random=()=>0.67;strikeTap(battle)")
  page.wait_for_function('battle.phase!=="spin"')
  assert page.evaluate(f'p.cash==={cash}+2*9*2 && battle.pts===Math.round(2*dmgMul()) && battle.energy<{energy}'),page.evaluate('[p.cash,battle.pts]')
  assert page.locator('.reel.merged').count()==3
  assert '+36' in page.inner_text('.gain')
  page.wait_for_function('battle.phase==="ready"')
  # Energy cards can go over the maximum.
  page.evaluate("Math.random=()=>0.84;battle.mult=5;strikeTap(battle)")
  page.wait_for_function('battle.phase!=="spin"')
  assert page.evaluate('battle.energy>50'),page.evaluate('battle.energy')
  page.wait_for_function('battle.phase==="ready"')
  # Three sights start the bonus attack, which pays front points.
  page.evaluate("Math.random=()=>0;battle.mult=1;strikeTap(battle)")
  page.wait_for_selector('.intercept')
  for i in range(3):
   tap('scope '+str(i)); page.wait_for_timeout(120)
  tap('burst')
  page.evaluate('battle.delay=.01')
  page.wait_for_selector('[data-do=claimStrike]')
  before=page.evaluate('battle.pts')
  tap('claimStrike')
  assert page.evaluate(f'battle.pts>{before} && battle.phase==="ready"')
  # Shields block enemy volleys.
  page.evaluate('battle.shields=1;battle.retaliate=0')
  page.wait_for_function('battle.shields===0')
  assert page.evaluate('battle.foe===0')
  page.evaluate('battle.retaliate=0')
  page.wait_for_function('battle.foe>0')
  # Reaching the goal moves to the next sector.
  page.evaluate('battle.pts=battle.goal')
  page.wait_for_function('battle.wave===2&&battle.pts===0&&battle.foe===0')
  tap('pause');tap('quit')
 # Win the three sectors.
 page.set_viewport_size(dict(width=390,height=844))
 page.evaluate("command('front 0')")
 page.wait_for_selector('.frontRace')
 for n in (2,3):
  page.evaluate('battle.pts=battle.goal')
  page.wait_for_function(f'battle.wave==={n}')
 page.evaluate('battle.pts=battle.goal')
 page.wait_for_selector('dialog[open]')
 assert page.evaluate('p.front===1&&p.frontWins===1')
 tap('close')
 # Losing: the enemy reaches the goal first.
 page.evaluate("command('train 0')")
 page.wait_for_selector('.frontRace')
 page.evaluate('battle.foe=battle.goal')
 page.wait_for_selector('dialog[open]')
 assert page.evaluate('p.trainingWins===0')
 tap('close')
 # First battle tutorial: five tips, a forced pair on the first attack.
 page.evaluate("Math.random=()=>0.4;p.coached=false;command('train 0')")
 page.wait_for_selector('.coach')
 assert '1/5' in page.inner_text('.coach')
 page.evaluate('strikeTap(battle)')
 page.wait_for_function('battle.phase!=="spin"')
 assert page.evaluate('battle.cards.join()==="3,3,0"&&document.querySelectorAll(".reel.merged").length===2')
 assert '2/5' in page.inner_text('.coach')
 for n in range(4):
  page.wait_for_function('battle.phase==="ready"')
  page.evaluate('battle.dry=0;strikeTap(battle)');page.wait_for_function('battle.phase!=="spin"')
 assert page.evaluate('p.coached') and page.locator('.coach').count()==0
 page.evaluate("command('quit')")
 # Hold for auto, tap to stop.
 page.evaluate("command('train 0')")
 page.wait_for_selector('.frontRace')
 box=page.locator('.trigger').bounding_box()
 page.mouse.move(box['x']+30,box['y']+12);page.mouse.down()
 page.wait_for_timeout(650);page.mouse.up()
 assert page.evaluate('battle.auto && battle.turn===1')
 page.locator('.trigger').tap()
 assert page.evaluate('!battle.auto')
 assert not errors,errors
 print('Strike OK')
