"""Build offline library, demo and npm packages from the same Miuix Web runtime."""
import io
import json
from pathlib import Path
import re
import tarfile
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent
out = root / 'dist'
library = ('miuix.css', 'miuix.js', 'glassPresets.js', 'miuix-glass.js',
           'symbols.js', 'miuix-symbol.js', 'miuix-controls.js', 'miuix-color.js',
           'miuix-background.js', 'miuix-compose.js')
version = re.search(r"window\.Miuix\s*=\s*\{\s*version:\s*'([^']+)'",
                    (root / 'miuix.js').read_text(encoding='utf-8'))[1]

out.mkdir(exist_ok=True)
for demo in (False, True):
    path = out / f"miuix-web-{'demo-' if demo else ''}{version}.zip"
    with ZipFile(path, 'w', ZIP_DEFLATED) as archive:
        for name in (*library, 'LICENSE'):
            archive.write(root / name, f'miuix/{name}')
        if demo:
            for name in ('demo.css', 'demo-symbols.js'):
                archive.write(root / name, name)
            # Only the packaged demo puts the runtime under miuix/, including lazy scripts.
            for name in ('index.html', 'demo.js'):
                text = (root / name).read_text(encoding='utf-8')
                for asset in library:
                    for quote in ('"', "'"):
                        text = text.replace(f'{quote}{asset}{quote}', f'{quote}miuix/{asset}{quote}')
                archive.writestr(name, text)
    print(path.relative_to(root))

# npm requires SemVer: 1.0.0rc4 becomes 1.0.0-rc.4 without changing the Web API.
npm_version = re.sub(r'(alpha|beta|rc)(\d+)$', r'-\1.\2', version)
manifest = json.dumps({'name': 'miuix-web', 'version': npm_version, 'license': 'Apache-2.0',
                       'main': 'miuix.js', 'style': 'miuix.css'}).encode()
path = out / f'miuix-web-{npm_version}.tgz'
with tarfile.open(path, 'w:gz') as archive:
    info = tarfile.TarInfo('package/package.json')
    info.size = len(manifest)
    archive.addfile(info, io.BytesIO(manifest))
    for name in (*library, 'LICENSE'):
        archive.add(root / name, f'package/{name}')
print(path.relative_to(root))
