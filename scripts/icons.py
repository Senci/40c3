"""Regenerate the audited local Iconify subset from the exact locked dependency."""
import json
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
source = json.loads((root / 'node_modules/@iconify-json/lucide/icons.json').read_text())
names = ['arrow-up-right', 'check', 'copy', 'moon', 'sun', 'search', 'pause', 'play', 'terminal', 'x',
         'zoom-in', 'zoom-out', 'chevron-left', 'chevron-right', 'download', 'scan', 'rotate-cw', 'keyboard', 'link', 'external-link', 'expand', 'github', 'git-fork',
         'undo-2', 'redo-2', 'lock', 'lock-open', 'dices', 'rotate-ccw', 'flip-horizontal-2', 'pipette', 'move', 'plus', 'minus', 'ellipsis',
         'arrow-up', 'arrow-down', 'arrow-up-to-line', 'arrow-down-to-line', 'grip-vertical', 'save']
# These inherited attributes are emitted once on the React SVG root.
inherited = {'fill': 'none', 'stroke': 'currentColor', 'stroke-width': '2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round'}
subset = {}
for name in names:
    # Only locked local Iconify data, never caller markup. Reject entity declarations.
    body = source['icons'][name]['body']
    assert '<!' not in body and '<?' not in body
    svg = ET.fromstring('<svg>' + body + '</svg>')
    shapes = []
    for node in svg.iter():
        for key, value in node.attrib.items():
            if key in inherited:
                assert value == inherited[key], (name, key, value)
        if node.tag in ['svg', 'g']:
            assert all(key in inherited for key in node.attrib), (name, node.attrib)
            continue
        assert node.tag in ['path', 'circle', 'line', 'polyline', 'rect', 'polygon', 'ellipse']
        attrs = {key: value for key, value in node.attrib.items() if key not in inherited}
        assert all(key in ['d', 'cx', 'cy', 'r', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'width', 'height', 'rx', 'ry', 'points'] for key in attrs)
        shapes.append({'tag': node.tag, 'attrs': attrs})
    assert shapes
    subset[name] = shapes
output = json.dumps(subset, indent=2) + '\n'
(root / 'src/icons.json').write_text(output)
print(f'Generated {len(subset)} audited Lucide glyphs; compare src/icons.json before committing.')
