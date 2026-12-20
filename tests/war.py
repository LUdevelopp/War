"""Verify the sector war: map, sector battle, combos, capture, gift and medals, offline."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium')
 page=b.new_page(viewport=dict(width=390,height=844),service_workers='block',has_touch=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 page.route('https://test.invalid/**',lambda r:r.fulfill(path=root/'www'/(urlparse(r.request.url).path.strip('/') or 'index.html')))
 page.add_init_script("""if(!localStorage.getItem('front-dacier-v1'))localStorage.setItem('front-dacier-v1',JSON.stringify({intro:false,sound:false,gold:500,cash:136,name:'Joseph'}))""")
 page.goto('https://test.invalid/')
 page.locator('.newsFoot button').click()
 page.set_default_timeout(6000)
 page.evaluate("command('rivals')")
 page.locator('[data-do="war open"]').click()
 page.wait_for_selector('.warMap')
 assert page.locator('.sector').count()==11
 assert page.evaluate('warDay(p.war)===1&&p.war.end-p.war.start>6*86400000')
 # Six hours of simulated players fill the feed.
 page.evaluate('p.war.last-=6*3600000;warMap()')
 assert page.evaluate('p.war.feed.length>=3')
 page.wait_for_timeout(1500)
 assert page.locator('.warMap').count()==1
 # Attack an enemy sector at ×5: 5 energy per attack, three cash cards pay ×9.
 page.evaluate("p.war.sectors[7]={owner:'red',blue:0,red:30,bName:'Anton',rName:'Ernest',shield:0,me:0};warMap()")
 page.locator('[data-do="war sector7"]').click()
 page.locator('dialog [data-do="war fight7"]').click()
 page.wait_for_selector('.warFight')
 page.locator('.wMult').click();page.locator('.wMult').click();page.locator('.wMult').click()
 assert page.evaluate('wf.mult===5&&wf.mode==="attack"')
 en=page.evaluate('Math.floor(warEnergy())')
 page.evaluate('Math.random=()=>0.05')
 page.locator('.wAttack').tap()
 page.wait_for_selector('.wCard.open')
 page.wait_for_selector('.wGain.show')
 assert page.evaluate(f'p.cash===136+8*9*5&&Math.floor(warEnergy())==={en}-5'),page.evaluate('[p.cash,warEnergy()]')
 assert page.locator('.wCard.match').count()==3
 page.wait_for_function('wf.phase==="ready"&&!document.querySelector(".wCard.open")')
 # Three domination cards capture the sector.
 page.evaluate("p.war.sectors[7].red=1;Math.random=()=>0.95;wf.mult=10;warAttack()")
 page.wait_for_function('p.war.sectors[7].owner==="blue"')
 assert page.evaluate('wf.mode==="support"&&p.war.feed[0].verb==="capture"&&p.war.feed[0].sector===7')
 page.wait_for_function('wf.phase==="ready"')
 # Clovers fill the luck gauge; a full gauge calls an air strike.
 page.evaluate("p.war.luck=45;Math.random=()=>0.62;wf.mult=1;warAttack()")
 page.wait_for_function('wf.phase==="ready"')
 assert page.evaluate('p.war.luck===50-50+25-25||p.war.luck===20'),page.evaluate('p.war.luck')
 # Gift to an ally.
 page.evaluate('giftEvent()')
 page.locator('.giftPick').first.click()
 assert 'Tu as envoyé 10' in page.inner_text('dialog')
 page.locator('dialog [data-do="war continue"]').last.click()
 assert page.evaluate('p.war.feed[0].verb==="gift"')
 # Days are won by holding more sectors; medals unlock at 3, 5 and 7 wins.
 page.evaluate("p.war.sectors.forEach(s=>{s.owner='blue';s.blue=99;s.red=0});p.war.start-=3*86400000;p.war.last=Date.now();warTick()")
 assert page.evaluate('p.war.wins===3&&p.war.days===3'),page.evaluate('[p.war.wins,p.war.days]')
 page.locator('.wBack').click()
 page.wait_for_selector('.warMap')
 gold=page.evaluate('p.gold')
 page.locator('[data-do="war medal0"]').click()
 assert page.evaluate(f'p.gold==={gold}+300&&p.war.medals.includes(0)')
 # End of the war.
 page.evaluate('p.war.end=Date.now()-1;warMap()')
 page.wait_for_selector('dialog [data-do="war new"]')
 page.locator('dialog [data-do="war new"]').click()
 page.wait_for_selector('.warMap')
 assert page.evaluate('p.war.wins===0&&warDay(p.war)===1')
 page.locator('.wBack').click()
 page.wait_for_selector('.fight')
 assert not errors,errors
 print('War OK')
