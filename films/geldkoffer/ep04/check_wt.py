# every wt('lNN','frag') used in index.html must exist in voice/words.json
import re,json,sys
ep=sys.argv[1] if len(sys.argv)>1 else 'ep04'
s=open(f'{ep}/index.html').read();W=json.load(open(f'{ep}/voice/words.json'));bad=0
for lid,frag in sorted(set(re.findall(r"wt\('(l\d+)','([^']+)'",s))):
    ok=any(f in re.sub('[^a-z0-9]','',w['w'].lower()) for f in frag.split('|') for w in W[lid]['words'])
    if not ok: bad+=1;print('MISSING',lid,frag,[w['w'] for w in W[lid]['words']])
print('wt check:',bad,'missing')
