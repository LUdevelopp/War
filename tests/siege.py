"""Test the prologue, siege and rewards without touching the shared world."""
from pathlib import Path
from urllib.parse import urlparse
import tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
shots=Path(tempfile.mkdtemp())
print(shots)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport={'width':390,'height':844},has_touch=True,service_workers='block')
 errors=[]
 page.on('pageerror',lambda e: (errors.append(str(e)),print(e)))
 page.route('**/*',lambda r:r.abort())
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=root/'www'/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.set_default_timeout(6000)
 page.goto('https://test.invalid/')
 def tap(id):
  page.locator(f'[data-do="{id}"]:visible').last.tap()
 def shot(name):
  page.wait_for_timeout(260)
  page.screenshot(path=shots/(name+'.jpg'))
  if page.locator('dialog[open]').count():
   assert page.locator('dialog section').evaluate('el=>el.scrollWidth<=el.clientWidth+1'),name
 page.wait_for_selector('.subtitles')
 page.wait_for_timeout(2200)
 shot('prologue')
 page.wait_for_function("document.querySelector('.subtitles em')?.innerText.includes('TITAN')",timeout=12000)
 shot('titan')
 page.wait_for_selector('.journal[open]',timeout=18000)
 shot('news')
 assert page.evaluate('p.prologue && p.gold===650 && p.gem===5')
 tap('city')
 shot('brief')
 tap('hero 1');tap('fort 2')
 tap('defend')
 shot('battle')
 page.evaluate('battle.hp[0]-=140')
 tap('power')
 assert page.evaluate('battle.hp[0]===battle.max[0]-40 && battle.powerAt>20')
 tap('pause');tap('quit')
 shot('home')
 tap('missions');shot('orders')
 tap('missions 2');shot('pass')
 tap('missions 3');shot('medals')
 tap('close')
 page.evaluate('p.intro=false;save()')
 page.reload()
 assert page.evaluate('p.fort===2&&p.hero===1&&!panel.open')
 for w,h,lang in [(320,568,'es'),(844,390,'en'),(1366,768,'fr')]:
  page.set_viewport_size(dict(width=w,height=h))
  tap('settings');tap('lang '+lang);tap('close')
  shot('base'+str(w))
  tap('city');shot('city'+str(w));tap('hero 0');tap('fort 1');tap('defend')
  page.evaluate('battle.paused=true;for(let i=0;i<915;i++){if(i%130===0){battle.pick=1;spawn(0,(i/130)%3,1)}update(.04)}draw()')
  shot('battle'+str(w))
  page.evaluate('battle.hp[0]=470;battle.paused=false')
  tap('pause');tap('quit')
  tap('missions');shot('missions'+str(w));tap('close')
 page.evaluate("""world={faction:0,name:'Anna',wins:22,losses:4,zones:[1,1,1,0,0,2,2,2,null],leaders:[['Anna',22,0],['Hector',11,1],['Max',11,2],['Leo',3,2]]};ranking()""")
 shot('ranking')
 assert page.locator('.place2').count()==2
 tap('close')
 # Play the same simulation the UI uses, accelerating only the clock.
 result=page.evaluate("""()=>{
 const games=[]
 for(let weather=0;weather<3;weather++)for(let hero=0;hero<3;hero++)for(let active of [false,true]){
  p.hero=hero;start(false,true)
  const b=battle;b.weather=weather
  for(let i=0;i<1875&&b.hp[0]>0&&b.kills<assault.length;i++){
   if(active&&i%10===0){
    const target=b.army.filter(u=>u.team).sort((a,b)=>a.x-b.x).find(u=>!b.army.some(v=>!v.team&&v.lane===u.lane&&v.x<45))
    if(target){b.pick=(target.type+1)%3;deploy(target.lane)}
    if(b.elapsed>b.powerAt&&b.army.some(u=>u.team))usePower()
   }
   update(.04)
  }
  games.push([weather,hero,active,b.hp[0],b.kills])
  battle=null;home()
 }
 return games
 }""")
 print(result)
 assert all(hp<=0 or n<14 for _,_,active,hp,n in result if not active)
 assert any(hp>0 and n==14 for _,_,active,hp,n in result if active)
 page.evaluate("""p.hero=0;start(false,true);battle.used=18;battle.kills=14;battle.bossDown=true;endSiege(battle,true)""")
 assert page.evaluate('p.gold===1600&&p.valor===25&&cityPrize()===180&&p.titans===1')
 tap('missions');tap('collect 2')
 assert page.evaluate('p.gem===8')
 page.evaluate('collectOrder(2)')
 assert page.evaluate('p.gem===8')
 tap('missions 2');tap('collect 0')
 assert page.evaluate('p.gold===1850')
 tap('city');tap('armor')
 assert page.evaluate('p.armor===1&&p.gold===1100')
 page.evaluate('const now=Date.now();Date.now=()=>now+86400000;orders()')
 assert page.evaluate('p.orders.units===0&&!p.orders.claimed.length&&p.pass.length===1')
 assert not errors,errors
 print('Siege and rewards OK')
