"""Refresh the offline symbol outlines and glass presets from the sibling rc07 sources."""
import base64
import json
from pathlib import Path
import re
from collections import Counter

here = Path(__file__).resolve().parent
source = here.parent / 'miuix-0.9.5-rc07'
common = 'src/commonMain/kotlin/top/yukonga/miuix/kmp'
icons = source / 'miuix-icons-symbol' / common
material = source / 'miuix-material' / common / 'material'
decoder = (icons / 'symbol/internal/SymbolOutline.kt').read_text()
alphabet = re.search(r'BASE91_ALPHABET: String =\s*"([^"]+)"', decoder)[1]


def unpack(data):
    # SymbolOutline.kt: convert Base91 to bytes; keep the signed delta stream intact.
    bits = count = 0
    out = bytearray()
    for i in range(0, len(data) - 1, 2):
        value = alphabet.index(data[i]) + 91 * alphabet.index(data[i+1])
        bits |= value << count
        count += 13 if value & 8191 > 88 else 14
        while count >= 8:
            out.append(bits & 255)
            bits >>= 8
            count -= 8
    if len(data) % 2:
        out.append((bits | alphabet.index(data[-1]) << count) & 255)
    return base64.b64encode(out).decode()


def write(name, data, filename=None):
    entries = ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in data.items())
    (here / f'{filename or name}.js').write_text('// Copyright 2026, compose-miuix-ui contributors\n'
        '// SPDX-License-Identifier: Apache-2.0 · Web data adapted by import_assets.py\n'
        f'window.Miuix.{name} = {{\n{entries}\n}};\n')


symbols = {}
for file in sorted((icons / 'icon/symbol').glob('*.kt')):
    text = file.read_text()
    name = re.search(r'name = "([^"]+)"', text)[1]
    assert name not in symbols and name == file.stem, file
    item = {'category': re.search(r'category = SymbolCategory\.(\w+)', text)[1],
            'outline': unpack(re.search(r'encodedData = "([^"]+)"', text)[1])}
    for key, value in re.findall(r'(advanceWidth\w*) = (-?\d+)', text):
        item[key] = int(value)
    color = re.search(r'defaultColor = Color\(0xFF(\w+)\)', text)
    if color:
        item['color'] = '#' + color[1]
    symbols[name] = item
assert len(symbols) == 920
write('symbols', symbols)
demo = set(re.findall(r'<mx-symbol name="([^"]+)"', (here / 'index.html').read_text()))
write('symbols', {name: symbols[name] for name in sorted(demo)}, 'demo-symbols')
print(Counter(v['category'] for v in symbols.values()))

styles = {}
for name, body in re.findall(r'val (\w+): GlassStyle = GlassStyle\((.*?)\n    \)', (material / 'GlassStyles.kt').read_text(), re.S):
    style = {}
    for group, values in re.findall(r'(\w+) = Glass\w+\(((?:[^()]|Color\([^)]*\))*)\)', body):
        fields = {k: float(v) for k, v in re.findall(r'(\w+) = (-?[\d.]+)f', values)}
        tint = re.search(r'tint = Color\(([^)]+)\)', values)
        if tint:
            fields['tint'] = [float(x.strip().rstrip('f')) for x in tint[1].split(',')]
        style[group] = fields
    styles[name] = style
materials = {}
for name, body in re.findall(r'val (\w+): GlassMaterial = GlassMaterial\((.*?)\n    \)', (material / 'GlassMaterials.kt').read_text(), re.S):
    layers = re.findall(r'Color\(0x(\w{2})(\w{6})\), GlassColorBlendMode\.(\w+)', body)
    materials[name] = {'blur': int(re.search(r'blurRadius = (\d+)',body)[1]),
                       'layers': [['#'+rgb+alpha, mode] for alpha,rgb,mode in layers]}
assert len(styles) == 35 and len(materials) == 8
write('glassPresets', {'styles': styles, 'materials': materials})
print(styles['CommonMediumRegularLowLight'])
print('styles',len(styles),'materials',len(materials))
