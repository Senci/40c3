from pathlib import Path
import re
import yaml

root = Path(__file__).resolve().parents[1] / 'skills'
for name in ['40c3-design', '40c3-monitor']:
    text = (root / name / 'SKILL.md').read_text(encoding='utf8')
    start, front, body = text.split('---', 2)
    meta = yaml.safe_load(front)
    assert not start and meta['name'] == name
    assert len(meta['description']) <= 60 and meta['description'].endswith('.')
    assert all('## ' + h in body for h in ['When to use', 'Procedure', 'Pitfalls', 'Verification'])
    for sibling in meta['metadata']['hermes']['related_skills']:
        assert (root / sibling / 'SKILL.md').exists()
assets = root / '40c3-design/assets'
css = (assets / 'theme.css').read_text()
assert re.findall(r'#([A-F0-9]{6})', css) == '031202 DFEED5 75B54B 13AEA3 999FCD B78FBF EB5D9D EB6F83 F28931 FAB93E 7EAE83 3B5831 B69D93 584744'.split()
fonts = re.findall(r'url\("([^"]+)"\)', css)
assert len(set(fonts)) == 6
for font in fonts:
    assert (assets / font).read_bytes().startswith(b'wOF2')
assert len(list((assets / 'fonts').glob('*License.txt'))) == 2
print('OK: 2 skills, 14 colors, 6 font files, 2 notices')
