from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import subprocess, tempfile
shots=Path(tempfile.mkdtemp())
db=subprocess.Popen(['node','tests/db.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
assert db.stdout.readline().strip()=='ready'
def handle(route):
 headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST'}
 if route.request.method=='OPTIONS':
  route.fulfill(status=204,headers=headers)
  return
 db.stdin.write(route.request.post_data+'\n')
 db.stdin.flush()
 route.fulfill(status=200,headers=headers,content_type='application/json',body=db.stdout.readline())

with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 def player(w,h):
  c=b.new_context(viewport={'width':w,'height':h},service_workers='block',has_touch=w<500)
  page=c.new_page()
  page.on('pageerror',lambda e: print('ERROR',e))
  page.on('requestfailed',lambda r:print('FAIL',r.url[:100],r.failure))
  page.on('console',lambda m:print(m.text[:180]) if m.type=='error' else None)
  page.set_default_timeout(12000)
  page.route('**/*',lambda r:r.abort())
  page.route('https://*.supabase.co/rest/v1/rpc/front_v2',handle)
  page.route('https://test.invalid/**',lambda r:r.fulfill(path=Path('www')/(urlparse(r.request.url).path.strip('/') or 'index.html')))
  page.goto('https://test.invalid/')
  page.wait_for_timeout(670)
  page.screenshot(path=shots/f'intro{w}.jpg')
  page.locator('#intro button:first-of-type').click()
  page.locator('.newsFoot button').click()
  page.screenshot(path=shots/f'base{w}.jpg')
  return page
 def click(page,id):
  # Buttons in an open menu win over the ones behind it.
  inside=page.locator(f'dialog[open] [data-do="{id}"]:visible')
  (inside if inside.count() else page.locator(f'[data-do="{id}"]:visible')).last.click()
 a=player(1280,720)
 d=player(390,844)
 for page,name,alliance in [(a,'QA26Ax17',0),(d,'QA26Bx17',1)]:
  click(page,'settings')
  page.screenshot(path=str(shots)+'/set'+str(alliance)+'.jpg')
  click(page,'toggle health')
  click(page,'toggle intro')
  click(page,'close')
  click(page,'world')
  page.wait_for_selector('#alias')
  page.fill('#alias',name)
  click(page,'faction '+str(alliance))
  click(page,'enlist')
  page.wait_for_selector('.atlas')
  page.screenshot(path=str(shots)+'/atlas'+str(alliance)+'.jpg')
 click(a,'zone 8')
 click(a,'create 8')
 code=a.locator('.invite').inner_text()
 print('created')
 click(d,'code')
 d.fill('#joinCode',code)
 click(d,'join')
 for page in [a,d]:
  page.wait_for_selector('.operation')
  page.wait_for_function('room.countdown===0')
 for page in [a,d]:
  click(page,'aim 0')
  assert page.locator('.trigger').is_disabled()
  click(page,'aim 1')
  page.locator('.trigger').click()
  page.wait_for_function("battle.turn===1 && battle.phase!=='spin'")
 for page in [a,d]:
  page.wait_for_function("battle.foeTurn===1")
 a.screenshot(path=str(shots)+'/duel.jpg')
 assert a.evaluate('[battle.blue,battle.red]')==d.evaluate('[battle.red,battle.blue]')
 if d.locator('.intercept').count():
  d.wait_for_selector('[data-do=claimStrike]')
  click(d,'claimStrike')
 click(d,'pause')
 click(d,'leave')
 a.wait_for_selector('dialog[open]')
 print(a.inner_text('dialog'))
 click(a,'world')
 a.wait_for_selector('.atlas')
 print(a.evaluate('[world.zones,world.wins,world.leaders]'))
 assert a.evaluate('world.zones[8]===0 && world.wins===1')

 click(a,'ranking')
 assert 'QA26Ax17' in a.inner_text('.place1')
 click(a,'ranking 1')
 assert 'AZUR' in a.inner_text('.place1')
 click(a,'refresh 1')
 a.wait_for_selector('.place1')
 click(a,'atlas')
 click(d,'world')
 d.wait_for_selector('.atlas')
 for page in [d,a]:
  click(page,'quick')
  click(page,'find')
  if page==d: page.wait_for_selector('.invite')
 for page in [d,a]:
  page.wait_for_selector('.operation')
  page.wait_for_function('room.countdown===0')
 assert a.evaluate('room.code')==d.evaluate('room.code')
 print('Matched both players',shots)
 for i in range(48):
  if a.locator('dialog[open]').count():break
  a.wait_for_function("!battle||['ready','bonus','receipt'].includes(battle.phase)")
  if a.locator('dialog[open]').count():break
  if a.evaluate('battle.phase==="ready"'):
   a.locator('.trigger').click()
  elif a.evaluate('battle.phase==="bonus"'):
   a.screenshot(path=str(shots)+'/bonus.jpg')
   for j in range(3):
    click(a,'scope '+str(j))
    a.wait_for_timeout(120)
   for j in range(12):
    if a.evaluate('battle.phase!=="bonus"'):break
    click(a,'burst')
    a.wait_for_timeout(110)
   a.wait_for_selector('[data-do=claimStrike]')
   click(a,'claimStrike')
  else:click(a,'claimStrike')
 d.wait_for_selector('dialog[open]',timeout=12000)
 assert d.evaluate('battle===null')
 print(d.inner_text('dialog'))
 assert 'Défaite' in d.inner_text('dialog')

db.stdin.close()
db.wait()
