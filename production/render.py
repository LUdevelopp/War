from playwright.sync_api import sync_playwright
from pathlib import Path
import base64,subprocess
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path='/usr/bin/chromium',args=['--enable-unsafe-swiftshader'])
 p=b.new_page()
 p.route('https://test.invalid/**',lambda r:r.fulfill(path='www/art/city.webp') if r.request.url.endswith('webp') else r.fulfill(body='<body></body>',content_type='text/html'))
 p.goto('https://test.invalid/')
 p.add_script_tag(path='node_modules/three/build/three.min.js');p.add_script_tag(path='production/scene.js')
 p.wait_for_timeout(500)
 def frame(t):return base64.b64decode(p.evaluate('t=>frame(t)',t))
 for i in [1,3,7]:Path('/tmp/cam%d.jpg'%i).write_bytes(frame(i))
 proc=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-c:v','libx264','-threads','2','-crf','20','-pix_fmt','yuv420p','-movflags','+faststart','/tmp/final.mp4'],stdin=subprocess.PIPE)
 for i in range(204):
  proc.stdin.write(frame(i/24))
  if i%48==0:print(i)
 proc.stdin.close();assert proc.wait()==0
