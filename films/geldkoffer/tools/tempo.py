# Speed up every picked line (pitch kept) and rescale its word times: python3 tools/tempo.py ep01/voice 1.12
import sys, json, subprocess, os, soundfile as sf
d, k = sys.argv[1], float(sys.argv[2]); W = json.load(open(f'{d}/words.json'))
for lid, L in W.items():
    if L.get('tempo'): continue
    src = f'{d}/{lid}.wav'; tmp = f'{d}/{lid}.tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'atempo={k}', tmp], check=True); os.replace(tmp, src)
    L['dur'] = sf.info(src).duration; L['tempo'] = k
    for w in L['words']: w['s'] = round(w['s'] / k, 3); w['e'] = round(w['e'] / k, 3)
json.dump(W, open(f'{d}/words.json', 'w'), indent=1); print('tempo', k, 'applied to', len(W))
