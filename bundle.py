from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import base64, re
root=Path('www')
html=(root/'index.html').read_text()
css=(root/'style.css').read_text()
html=re.sub(r'<link rel="(manifest|apple-touch-icon|icon)".*?>','',html)
def embed(m):
 f=root/m.group(1)
 mime='font/woff2' if f.suffix=='.woff2' else 'image/webp'
 return 'url(data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()+')'
css=re.sub(r'url\((art/[^)]+)\)',embed,css)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
def inline(m):
 script=(root/m.group(1)).read_text()
 if m.group(1)=='intro.js':
  script=script.replace("const files=['base','portrait','icons','front','world','map','dawn','dawn-mobile']", "const files=[];done=1").replace('done/files.length','1')
 return '<script>'+script+'</script>'
html=re.sub(r'<script src="([a-z]+\.js)"></script>',inline,html)
html+='\n<!--'+(root/'art/LICENSE.txt').read_text()+'-->\n'
Path('Front-Acier.html').write_text(html)
with ZipFile('Front-Acier-PC.zip', 'w', compression=ZIP_DEFLATED) as archive:
 archive.write('Front-Acier.html')
