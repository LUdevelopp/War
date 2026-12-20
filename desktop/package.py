"""Build the portable Windows release using an official Electron x64 archive."""
from pathlib import Path
import hashlib, sys, zipfile

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1])
expected = '995589212d0daceb6e37e828dcc565765c343aba9bf2b7acbc4f912c8b1be3b3'
if hashlib.sha256(source.read_bytes()).hexdigest() != expected:
    sys.exit('Expected official electron-v45.8.2-win32-x64.zip')
with zipfile.ZipFile(source) as runtime, zipfile.ZipFile(
        'Front-Acier-Windows-x64.zip', 'w', compression=zipfile.ZIP_DEFLATED) as out:
    for name in runtime.namelist():
        if name == 'resources/default_app.asar':
            continue
        dest = 'Front-Acier.exe' if name == 'electron.exe' else name
        out.writestr('Front-Acier/' + dest, runtime.read(name))
    app = 'Front-Acier/resources/app/'
    for file in ('main.cjs', 'package.json'):
        out.write(root/'desktop'/file, app+file)
    for path in (root/'www').rglob('*'):
        if path.is_file():
            out.write(path, app+path.relative_to(root).as_posix())
