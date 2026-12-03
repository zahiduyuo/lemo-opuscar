# Build an episode timeline from the picked voice: python3 tools/timeline.py ep01
# Reads <ep>/lines.json, <ep>/scenes.json, <ep>/voice/words.json → <ep>/timeline.json (+ subtitles_en.srt cues)
import sys, json, os, re
ep = sys.argv[1]
lines = json.load(open(f'{ep}/lines.json'))
S = json.load(open(f'{ep}/scenes.json'))          # {"scenes":[{"id","lines":[...],"gap":s,"pre":s}], "tail": s, "head": s}
W = json.load(open(f'{ep}/voice/words.json'))
LI = {L['id']: L for L in lines}

def chunks(text, maxc=30):
    """split a subtitle line into short chunks at word boundaries, preferring punctuation"""
    words = text.split(); out = []; cur = ''
    for w in words:
        nxt = (cur + ' ' + w).strip()
        if len(nxt) > maxc and cur: out.append(cur); cur = w
        else: cur = nxt
        if re.search(r'[.?!:]$', cur) and len(cur) >= 12: out.append(cur); cur = ''
    if cur: out.append(cur)
    return out

t = S.get('head', .4); placed = []; scenes = []; subs = []
for si, sc in enumerate(S['scenes']):
    t += sc.get('pre', 0 if si == 0 else .55)
    s0 = 0 if si == 0 else t - .35
    for li, lid in enumerate(sc['lines']):
        if li: t += LI[lid].get('gap', sc.get('gap', .45))
        else: t += LI[lid].get('gap', 0)
        d = W[lid]['dur']; ws = W[lid]['words']
        placed.append(dict(id=lid, t0=round(t, 3), t1=round(t + d, 3)))
        # subtitle chunks timed through the spoken words (by character fraction)
        cs = chunks(LI[lid]['text']); tot = sum(len(c) for c in cs); acc = 0
        wl = [len(x['w']) for x in ws]; wt = sum(wl); cum = []
        a = 0
        for k, x in enumerate(ws): a += wl[k]; cum.append((a / wt, x))
        prev = t + max(0, ws[0]['s'] - .05)
        for ci, c in enumerate(cs):
            acc += len(c); fr = acc / tot
            end_w = next(x for f, x in cum if f >= fr - 1e-6)
            end = t + end_w['e']
            subs.append(dict(t0=round(prev, 3), t1=round(end + .25, 3), text=c, line=lid))
            prev = end + .02
        t += d
    scenes.append(dict(id=sc['id'], t0=round(s0, 3)))
    t += sc.get('post', 0)
dur = t + S.get('tail', 2.8)
for i, sc in enumerate(scenes): sc['t1'] = scenes[i + 1]['t0'] if i + 1 < len(scenes) else round(dur, 3)
# a chunk stays until the next one starts (no flicker), at most 1.2 s after its last word
for i, s in enumerate(subs):
    nxt = subs[i + 1]['t0'] if i + 1 < len(subs) else dur
    s['t1'] = round(min(nxt - .02, max(s['t1'], s['t0'] + 1.0) + .9), 3)
json.dump(dict(dur=round(dur, 3), lines=placed, scenes=scenes, subs=subs), open(f'{ep}/timeline.json', 'w'), indent=1)
json.dump([dict(t0=s['t0'], t1=s['t1'], text=s['text']) for s in subs], open(f'{ep}/cues.json', 'w'), indent=1)
print('dur', round(dur, 2), 'lines', len(placed), 'subs', len(subs))
for sc in scenes: print(sc)
