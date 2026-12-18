import json
from pathlib import Path

base = Path(__file__).resolve().parent.parent / 'data'
entries = []
for name in ['planets.json', 'stars.json', 'blackholes.json', 'galaxies.json', 'moons.json', 'exoplanets.json']:
    category = 'black_hole' if name == 'blackholes.json' else Path(name).stem
    data = json.loads((base / name).read_text(encoding='utf-8'))
    entries.append((category, data))

parts = ['// Auto-generated fallback knowledge data', 'export const STATIC_KNOWLEDGE = {']
for category, data in entries:
    parts.append(f'  "{category}": [')
    for item in data:
        item_json = json.dumps(item, ensure_ascii=False, indent=2)
        item_lines = ['    ' + line for line in item_json.splitlines()]
        parts.extend(item_lines)
        parts.append('    ,')
    if parts[-1] == '    ,':
        parts.pop()
    parts.append('  ],')
parts.append('};')

output = '\n'.join(parts) + '\n'
output_path = Path(__file__).resolve().parent.parent / 'ai' / 'staticKnowledge.js'
output_path.write_text(output, encoding='utf-8')
print('Generated', output_path)
