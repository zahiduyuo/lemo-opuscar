"""subtitles_de.srt from story.js VO + voices/dur.json (the burned-in captions use the same numbers)."""
import json, re, os, subprocess, sys
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..', '..'))
src = open(os.path.join(HERE, 'story.js'), encoding='utf-8').read()
d = json.load(open(os.path.join(HERE, 'voices', 'dur.json')))
cues = []
for m in re.finditer(r"\{ id: '(\w+)', who: '(\w)', t: ([\d.]+),.*?sub: '([^']+)'", src):
    i, who, t, sub = m.group(1), m.group(2), float(m.group(3)), m.group(4)
    t0 = max(0, t - .2); t1 = t + d[i] + .5; t1 = max(t1, t0 + 1.8)
    cues.append({'t0': t0, 't1': t1, 'text': ('Henrik: ' if who == 'h' else '') + sub})
cues.sort(key=lambda c: c['t0'])
json.dump(cues, open(os.path.join(HERE, 'out', 'cues.json'), 'w'), ensure_ascii=False)
subprocess.run([os.path.join(LIB, '.venv', 'bin', 'python'), os.path.join(LIB, 'core', 'render', 'srt.py'), os.path.join(HERE, 'out', 'cues.json'), sys.argv[1]], check=True)
