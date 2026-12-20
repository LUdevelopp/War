from pathlib import Path
import base64,re
root=Path('www')
html=(root/'index.html').read_text()
css=(root/'style.css').read_text()
js=(root/'game.js').read_text()
html=html.replace('<script src="languages.js"></script>','<script>'+(root/'languages.js').read_text()+'</script>')
html=re.sub(r'<link rel="(manifest|apple-touch-icon|icon)".*?>','',html)
def embed(m):
 f=root/m.group(1)
 mime='font/woff2' if f.suffix=='.woff2' else 'image/webp'
 return 'url(data:'+mime+';base64,'+base64.b64encode(f.read_bytes()).decode()+')'
css=re.sub(r'url\((art/[^)]+)\)',embed,css)
html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
html=html.replace('<script src="game.js"></script>','<script>'+js+'</script>')
html+='\n<!--'+(root/'art/LICENSE.txt').read_text()+'-->\n'
Path('Front-Acier.html').write_text(html)
from zipfile import ZipFile, ZIP_DEFLATED
with ZipFile('Front-Acier-PC.zip', 'w', compression=ZIP_DEFLATED) as archive:
 archive.write('Front-Acier.html')
