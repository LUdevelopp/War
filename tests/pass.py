"""Simulate the hosted pass with intercepted responses only. No account or payment is created."""
from playwright.sync_api import sync_playwright
from pathlib import Path
from urllib.parse import urlparse
import json,tempfile
shots=Path(tempfile.mkdtemp())
print(shots)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,service_workers='block')
 page.set_default_timeout(12000)
 errors=[];requests=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 base='https://ludevelopp.github.io/War/www/'
 def static(r):
  path=urlparse(r.request.url).path.split('/War/www/')[1]
  r.fulfill(path=Path('www')/(path or 'index.html'))
 page.route(base+'**',static)
 mode={'level':0,'available':True,'live':True}
 def server(route):
  headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'content-type,apikey','Access-Control-Allow-Methods':'POST'}
  if route.request.method=='OPTIONS':
   route.fulfill(status=204,headers=headers)
   return
  req=route.request.post_data_json
  requests.append(req)
  data=dict(mode,season=req['season'],url='https://invalid.example/',cents=req.get('cents'))
  route.fulfill(status=200,headers=headers,content_type='application/json',body=json.dumps(data))
 page.route('https://*.supabase.co/functions/v1/shadow-pass',server)
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({name:'Atlas',intro:false,reduce:true}))""")
 page.goto(base+'#pass-paid')
 page.wait_for_function('passStore==="ready"')
 assert page.evaluate('passLevel()===0')
 def tap(key):
  page.locator('[data-do="'+key+'"]:visible').last.tap()
 def shot(name):
  page.wait_for_timeout(145)
  page.screenshot(path=shots/(name+'.png'))
 for w,h,lang in [(320,568,'fr'),(390,844,'fr'),(430,932,'es'),(844,390,'en'),(1366,768,'fr')]:
  page.set_viewport_size(dict(width=w,height=h))
  page.evaluate("p.lang='"+lang+"';localize();drawPass()")
  assert page.evaluate("""() => {
    const sc=panel.querySelector('.passScroll'),tile=panel.querySelector('[data-do="takePass 0-0"]')
    return sc.clientWidth>=sc.scrollWidth-1 && tile.getBoundingClientRect().bottom<=sc.getBoundingClientRect().bottom+1 &&
       [...panel.querySelectorAll('.passChoice,.title,.passLabels,.passScroll,.sweepPass')].every(e=>e.scrollWidth<=e.clientWidth+1)
  }"""),w
  shot(str(w))
 page.set_viewport_size(dict(width=390,height=844))
 tap('takePass 0-0')
 assert page.evaluate('p.gold===300&&passClaimable()===0')
 tap('offer 1');shot('silver')
 tap('passPay 1')
 page.wait_for_function("passStore==='off'")
 assert page.url==base and requests[-1]['cents']==499 and page.evaluate('passLevel()===0')
 mode.update(level=2,live=False)
 page.evaluate("refreshPass(true)")
 assert page.evaluate('passLevel()===0')
 mode.update(level=1,live=True)
 page.evaluate("refreshPass(true)")
 page.evaluate("passPoints(80);save();drawPass()")
 assert page.evaluate("p.seasonPass.points===100&&passLevel()===1")
 tap('offer 2')
 assert page.evaluate('panel.dataset.cost==="500"')
 shot('upgrade')
 tap('passPay 2')
 page.wait_for_function("passStore==='off'")
 assert requests[-1]['cents']==500 and page.evaluate('passLevel()===1')
 mode.update(level=2)
 page.evaluate("refreshPass(true)")
 assert page.evaluate('passLevel()===2')
 page.evaluate('passPoints(200);drawPass()')
 assert page.evaluate('p.seasonPass.points===400')
 shot('unlocked')
 tap('takePass all')
 assert page.evaluate('passClaimable()===0&&p.skins.length===6&&p.seasonPass.taken.map(a=>a.length).join()==="6,21,21"')
 before=page.evaluate('[p.gold,p.gem,p.cash,p.merit]')
 page.evaluate("passClaim('all')")
 assert page.evaluate('[p.gold,p.gem,p.cash,p.merit]')==before
 page.reload()
 page.wait_for_function('passLevel()===2')
 assert page.evaluate('passClaimable()===0')
 tap('pass')
 page.evaluate("window.nextSeason=passSeason().end;Date.now=()=>window.nextSeason;passClaim('all')")
 assert page.evaluate('passLevel()===0&&p.seasonPass.points===0&&passClaimable()===1&&p.skins.length===6')
 assert page.evaluate('[p.gold,p.gem,p.cash,p.merit]')==before
 assert not errors,errors
 print('Pass UI, access, return, prices, cross-season state and claims OK')
