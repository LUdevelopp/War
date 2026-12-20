"""Play local HUD, wardrobe, seasons and online clans on an isolated database."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import tempfile,subprocess,json
shots=Path(tempfile.mkdtemp())
print(shots)
db=subprocess.Popen(['node','tests/db.mjs'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
assert db.stdout.readline().strip()=='ready'
def handle(route):
 headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST'}
 if route.request.method=='OPTIONS':
  route.fulfill(status=204,headers=headers)
  return
 data=route.request.post_data_json
 data['clan']=route.request.url.endswith('front_clan')
 db.stdin.write(json.dumps(data)+'\n')
 db.stdin.flush()
 route.fulfill(status=200,headers=headers,content_type='application/json',body=db.stdout.readline())
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block')
 page.set_default_timeout(5500)
 errors=[]
 page.on('pageerror',lambda e: (print('ERROR',e),errors.append(str(e))))
 page.route('**/*',lambda r:r.abort())
 page.route('https://*.supabase.co/rest/v1/rpc/*',handle)
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=Path('www')/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({name:'Atlas',lv:[3,3,3,3],intro:false,reduce:true,gold:1500,cash:1700,gem:90}))""")
 page.goto('https://test.invalid/')
 page.locator('.newsFoot button').click()
 def tap(action):
  page.locator(f'[data-do="{action}"]:visible').last.tap()
 def shot(name):
  page.wait_for_timeout(175)
  page.screenshot(path=shots/(name+'.jpg'))
  if page.locator('dialog[open]').count():
   assert 'undefined' not in page.inner_text('dialog'),name
   assert page.locator('section').evaluate('el=>el.scrollWidth<=el.clientWidth+1'),name
 for w,h,lang in [(390,844,'fr'),(320,568,'es'),(844,390,'en'),(1280,720,'fr')]:
  page.set_viewport_size(dict(width=w,height=h))
  page.evaluate("p.lang='"+lang+"';localize();home()")
  shot('base'+str(w))
  for action in ['events','shop','pass']:
   tap(action);shot(action+str(w));tap('close')
 page.set_viewport_size(dict(width=390,height=844))
 tap('upgrade 2');shot('upgrade');tap('close')
 tap('shop')
 page.evaluate("p.works={i:0,total:30000,endsAt:Date.now()-1}")
 page.wait_for_function('!p.works')
 assert page.locator('.store[open]').count() and page.evaluate('p.lv[0]===4')
 tap('inspect 0');tap('purchase 0')
 assert page.evaluate('p.gold===1150&&p.worn[0]===0')
 tap('inspect 1');tap('purchase 1')
 tap('inspect 2');tap('purchase 2')
 assert page.evaluate('p.worn.join()==="0,1,2"')
 tap('shop 7');shot('collection');tap('close')
 tap('training');tap('train 0');shot('skins')
 assert page.locator('.wearBack').count() and page.locator('.wearTank').count()
 tap('pause');tap('quit')
 page.evaluate('passPoints(100);save()')
 tap('pass');tap('offer 2');shot('gold')
 assert page.locator('.passNotice').count() and not page.locator('[data-do^=passPay]').count()
 tap('pass')
 assert page.locator('.prize.lane0').count()==6
 assert page.locator('.prize.lane1').count()==page.locator('.prize.lane2').count()==21
 page.evaluate("passClaim('1-40');passClaim('2-0')")
 assert page.evaluate('p.gem===82&&p.skins.length===3&&p.gold===1150')
 tap('close')
 page.evaluate("p.seasonPass={id:passSeason().id,points:100,owned:true,free:[0],premium:[0]};save()")
 page.reload()
 tap('pass');shot('legacy')
 assert page.evaluate('p.gem===82&&passLevel()===2&&passClaimable()===26')
 tap('takePass 1-40');tap('takePass 0-70')
 assert page.evaluate('p.skins.length===5&&p.cash===1600')
 tap('close')
 page.reload()
 assert page.evaluate('p.skins.length===5&&passLevel()===2')
 tap('clans')
 page.locator('#alias').fill('Atlas')
 tap('clanEnlist');tap('clanForm')
 tap('crest 3')
 page.fill('#clanName','Les Aigles')
 page.fill('#clanTag','AIG')
 shot('found')
 tap('found');page.wait_for_selector('[data-do=leaveClan]');shot('clans')
 tap('leaveClan');tap('depart');page.wait_for_selector('[data-do=clanForm]');tap('close')
 page.evaluate("window.original=Date.now;Date.now=()=>Date.UTC(2027,11,25);eventProgress({mode:'training',used:3},true)")
 tap('events');tap('eventClaim 0')
 assert page.evaluate("p.gold===1630")
 page.evaluate("eventClaim(0);Date.now=()=>Date.UTC(2028,0,1);eventClaim(0)")
 assert page.evaluate("p.gold===1630&&p.event.score===0")
 tap('close')
 tap('rivals');tap('flip');tap('flipcard 1');shot('flip')
 assert page.evaluate('p.flipped.length===1&&new Set(p.deck).size===9&&p.flips===2')
 assert page.locator('.flipGrid.wearBack').count()
 tap('close')
 tap('rivals');tap('front 0')
 page.evaluate("battle.used=4;battle.pts=battle.goal")
 page.wait_for_function('battle.wave===2')
 page.evaluate("battle.pts=battle.goal")
 page.wait_for_function('battle.wave===3')
 page.evaluate("battle.pts=battle.goal")
 page.wait_for_selector('dialog[open]')
 assert page.evaluate('p.frontWins===1&&p.front===1&&p.orders.units===4&&p.orders.wins===1&&p.defendAt>0')
 assert page.evaluate('''() => {
  const b={mode:'training',used:1,target:1,turn:1,mult:2,raidHits:7,cards:[1,2,5]}
  countCards(b,253)
  return [1,1,1,7,1,1,253,1,1,0,1,1].every((n,m)=>{
   Date.now=()=>Date.UTC(2030,m,2)
   b.mode=({4:'front',5:'online',8:'raid'})[m]||'training'
   b.online=m===5
   eventProgress(b,true)
   return calendar().state.score===n
  })
 }''')
 assert not errors,errors
 print('Season OK')
db.stdin.close()
db.wait()
