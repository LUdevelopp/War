"""Simulate two deployments on localhost without changing the working tree."""
import functools
import http.server
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import threading
from playwright.sync_api import sync_playwright, Error

class Static(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
    root = Path(tmp)
    shutil.copytree('www', root/'www')
    shutil.copy('bundle.py', root)
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Static, directory=tmp))
    threading.Thread(target=server.serve_forever, daemon=True).start()
    browser = pw.chromium.launch(executable_path='/usr/bin/chromium')
    context = browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page = context.new_page()
    page.set_default_timeout(12000)
    page.on('pageerror', lambda e: print(e))
    def publish(number):
        if number==3:
            journal=root/'www/journal.js'
            journal.write_text(journal.read_text().replace("version:'", "version:'next-",1))
        with (root/'www/game.js').open('a') as js:
            js.write(f'\nwindow.releaseNumber={number}\n')
        subprocess.run([sys.executable,'bundle.py'],cwd=tmp,check=True)
    def resume():
        try:
            page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        except Error:
            pass  # The living-base film fetch can trigger the update check
            # first, so the page may already be reloading into the new build.
    page.goto(f'http://localhost:{server.server_port}/www/')
    page.wait_for_function('navigator.serviceWorker.controller !== null')
    page.locator('#intro button:first-of-type').tap()
    page.locator('.newsFoot button').click()
    # A looping video may be inserted before the three construction buttons.
    page.wait_for_selector('.baseLive')
    for w,h in [(812,375),(320,568),(390,844)]:
        page.set_viewport_size(dict(width=w,height=h))
        page.wait_for_timeout(175)
        assert page.evaluate('''Array.from(game.querySelectorAll('button')).every(el=>{
          const b=el.getBoundingClientRect()
          return document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)?.closest('button')===el
        })'''), (w,h)
    page.locator('.side [data-do=events]').tap()
    page.wait_for_selector('.seasonPanel[open]')
    page.locator('.title button').tap()
    page.evaluate("p.name='Test';p.intro=false; p.gold=14567;save()")
    page.locator('.worldBtn.cityBtn').tap()
    page.locator('[data-do="train 0"]').tap()
    publish(2)
    resume()
    page.wait_for_function("async()=> (await caches.keys()).length===1 && (await caches.keys())[0]!=='acier-v2-'+document.querySelector('[name=game-build]').content")
    page.wait_for_timeout(300)
    assert page.evaluate('!!battle && !window.releaseNumber')
    page.locator('.pause').tap()
    page.locator('[data-do=quit]').tap()
    page.wait_for_function('window.releaseNumber===2')
    assert page.evaluate("p.name==='Test' && p.gold===14567")
    assert not page.locator('.journal[open]').count()
    print('Update deferred until the end of battle, save preserved')
    publish(3)
    resume()
    page.wait_for_function('window.releaseNumber===3')
    assert page.evaluate("p.name==='Test' && p.gold===14567")
    page.locator('.newsFoot button').tap()
    print('Automatic update on resume OK')
    context.set_offline(True)
    page.reload()
    page.wait_for_selector('.fight')
    assert page.evaluate("window.releaseNumber===3 && p.gold===14567")
    assert not page.locator('.journal[open]').count()
    print('Offline restart OK')
    browser.close()
    server.shutdown()
