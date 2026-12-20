from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import base64, re, hashlib, json
root=Path('www')
html=(root/'index.html').read_text()
# Fingerprint the whole web release, excluding the generated identifiers themselves.
worker=(root/'sw.js').read_text().split('\n',2)[2]
html=re.sub(r'(<meta name="game-build" content=")[^"]+',r'\g<1>pending',html)
files=sorted(path.relative_to(root).as_posix() for path in root.rglob('*')
             if path.is_file() and path.suffix in {'.html','.css','.js','.webmanifest','.webp','.png','.woff2','.mp4'}
             and path.name!='sw.js')
digest=hashlib.sha256(worker.encode())
for file in files:
 data=html.encode() if file=='index.html' else (root/file).read_bytes()
 digest.update(file.encode()+hashlib.sha256(data).digest())
build=digest.hexdigest()[:20]
html=html.replace('name="game-build" content="pending"',f'name="game-build" content="{build}"')
(root/'index.html').write_text(html)
(root/'sw.js').write_text(f"const build='{build}'\nconst files={json.dumps(files)}\n"+worker)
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
 if m.group(1)=='cinema.js':
  script=script.replace('art/valmont.mp4','data:video/mp4;base64,'+base64.b64encode((root/'art/valmont.mp4').read_bytes()).decode())
 if m.group(1)=='pass.js':
  script=script.replace('art/pass.webp','data:image/webp;base64,'+base64.b64encode((root/'art/pass.webp').read_bytes()).decode())
 if m.group(1)=='camp.js':
  for film in ('art/base-empty.mp4','art/base-empty-wide.mp4','art/base-building.mp4','art/base-building-wide.mp4','art/base-live.mp4','art/base-live-wide.mp4'):
   script=script.replace(film,'data:video/mp4;base64,'+base64.b64encode((root/film).read_bytes()).decode())
  for img in ('art/base-empty.webp','art/base-empty-wide.webp','art/base-building.webp','art/base-building-wide.webp','art/base-frames.webp','art/base-frames-wide.webp','art/base-almost.webp','art/base-almost-wide.webp','art/base.webp','art/portrait.webp'):
   script=script.replace(img,'data:image/webp;base64,'+base64.b64encode((root/img).read_bytes()).decode())
 if m.group(1)=='game.js':
  script=script.replace('art/pass.webp','data:image/webp;base64,'+base64.b64encode((root/'art/pass.webp').read_bytes()).decode())
  for film in ('art/base-live.mp4','art/base-live-wide.mp4'):
   script=script.replace(film,'data:video/mp4;base64,'+base64.b64encode((root/film).read_bytes()).decode())
 if m.group(1)=='intro.js':
  for film in ('art/dawn-live.mp4','art/dawn-live-wide.mp4'):
   script=script.replace(film,'data:video/mp4;base64,'+base64.b64encode((root/film).read_bytes()).decode())
  script=script.replace("const files=['base','portrait','icons','front','world','map','dawn','dawn-mobile']", "const files=[];done=1").replace('done/files.length','1')
 return '<script>'+script+'</script>'
html=re.sub(r'<script src="([a-z]+\.js)"></script>',inline,html)
html+='\n<!--'+(root/'art/LICENSE.txt').read_text()+'-->\n'
Path('Shadow-War.html').write_text(html)
with ZipFile('Front-Acier-PC.zip', 'w', compression=ZIP_DEFLATED) as archive:
 archive.write('Shadow-War.html')
