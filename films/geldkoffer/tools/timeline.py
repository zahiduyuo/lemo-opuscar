# Build an episode timeline from the picked voice: python3 tools/timeline.py ep01
# Reads <ep>/lines.json, <ep>/scenes.json, <ep>/voice/words.json → <ep>/timeline.json (+ subtitles_en.srt cues)
import sys, json, os, re
ep = sys.argv[1]
lines = json.load(open(f'{ep}/lines.json'))
S = json.load(open(f'{ep}/scenes.json'))          # {"scenes":[{"id","lines":[...],"gap":s,"pre":s}], "tail": s, "head": s}
W = json.load(open(f'{ep}/voice/words.json'))
LI = {L['id']: L for L in lines}

WEAK = {'the', 'a', 'an', 'to', 'of', 'in', 'and', 'you', 'your', 'for', 'into', 'with', 'or', 'some', 'it', 'is', 'at', 'like'}
def chunks(text, maxc=32):
    """split a subtitle line into short chunks: break after punctuation, never end a chunk on a weak word"""
    words = text.split(); out = []; cur = []
    def flush():
        nonlocal cur
        while len(cur) > 1 and (cur[-1].lower().strip(',') in WEAK or cur[-1].isdigit()) and not re.search(r'[.,?!:]$', cur[-1]):
            pass_on = cur.pop(); out.append(' '.join(cur)); cur = [pass_on]; return
        out.append(' '.join(cur)); cur = []
    for w in words:
        if cur and len(' '.join(cur + [w])) > maxc: flush()
        cur.append(w)
        s = ' '.join(cur)
        if re.search(r'[.?!:]$', w) and len(s) >= 10: flush()
        elif re.search(r',$', w) and len(s) >= 18: flush()
    if cur: out.append(' '.join(cur))
    out = [c for c in out if c]; res = []
    for c in out:   # a lone word left after a break joins the chunk before it
        if res and len(c.split()) == 1 and not re.search(r'[.,?!:]$', res[-1]) and len(res[-1] + c) <= maxc + 10: res[-1] += ' ' + c
        else: res.append(c)
    return res

t = S.get('head', .4); placed = []; scenes = []; subs = []
for si, sc in enumerate(S['scenes']):
    t += sc.get('pre', 0 if si == 0 else S.get('pre', .4))
    s0 = 0 if si == 0 else t - .35
    for li, lid in enumerate(sc['lines']):
        if li: t += LI[lid].get('gap', sc.get('gap', .3))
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
