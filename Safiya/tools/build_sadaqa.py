#!/usr/bin/env python3
"""«Ақшасыз садақа» таймингі. Көрініс әрекеті үлгеруі үшін сөйлемдер арасына қысқа үнсіздік қосады.
  build_sadaqa.py --estimate
  build_sadaqa.py --words sadaqa_words.json --audio public/audio/sadaqa_raw.mp3
"""
import argparse, json, re, subprocess, sys
import numpy as np
FPS, SR, LEAD, TAIL = 30, 44100, 0.2, 1.6
ap = argparse.ArgumentParser(); ap.add_argument('--estimate', action='store_true'); ap.add_argument('--words'); ap.add_argument('--audio'); ap.add_argument('--name', default='sadaqa'); ap.add_argument('--tail', type=float, default=TAIL)
a = ap.parse_args(); TAIL = a.tail
sc = json.load(open(f'{a.name}_script.json')); segs = sc['segments']
tok = [(i, w) for i, s in enumerate(segs) for w in s['text'].split()]
norm = lambda s: re.sub(r'[^\w]', '', s.lower())
if a.estimate:
    words, t = [], 0.1
    for i, w in tok:
        d = 0.02 if w == '—' else max(0.18, len(w) / 13.5)
        words.append([t, t + d]); t += d + 0.05 + (0.35 if w[-1] in '.?!' else 0.12 if w[-1] in ',—' else 0)
    pcm = np.zeros(int((t + .3) * SR), np.float32)
else:
    raw = [w for w in json.load(open(a.words)) if w.get('type', 'word') == 'word' and norm(w['text'])]
    real = [k for k, (_, w) in enumerate(tok) if norm(w)]
    if [norm(w['text']) for w in raw] != [norm(tok[k][1]) for k in real]:
        for k, r in zip(real, raw):
            if norm(tok[k][1]) != norm(r['text']): print('айырма:', tok[k][1], '|', r['text'], file=sys.stderr)
        if len(raw) != len(real): sys.exit(f'сөз саны сәйкес емес: {len(raw)} / {len(real)}')
    words = [None] * len(tok)
    for k, r in zip(real, raw): words[k] = [r['start'], r['end']]
    for k, w in enumerate(words):
        if w is None: words[k] = [words[k-1][1], words[k-1][1] + 0.02]
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    pcm = np.frombuffer(b, np.int16).astype(np.float32) / 32768
# сегменттерді ең тыныш нүктеден кесіп, арасын кеңейту
rng, k = [], 0
for s in segs:
    n = len(s['text'].split()); rng.append((k, k + n - 1)); k += n
cuts = [0]
for (_, e), (b0, _) in zip(rng, rng[1:]):
    lo, hi = words[e][1] - 0.05, words[b0][0] + 0.02
    if hi - lo < 0.06: lo, hi = hi - 0.1, hi + 0.02
    g = np.arange(lo, hi, 0.005)
    cuts.append(float(g[int(np.argmin([np.mean(pcm[max(0, int((x - .012) * SR)):int((x + .012) * SR)] ** 2) for x in g]))]))
cuts.append(len(pcm) / SR)
out, wout, sout, pos = [], [], [], 0.0
for i, (s, (b0, e)) in enumerate(zip(segs, rng)):
    c0, c1 = cuts[i], cuts[i + 1]
    chunk = pcm[int(c0 * SR):int(c1 * SR)].copy(); f = int(.006 * SR)
    if len(chunk) > 2 * f: chunk[:f] *= np.linspace(0, 1, f); chunk[-f:] *= np.linspace(1, 0, f)
    off = pos - c0
    ws = [[x + off, y + off] for x, y in words[b0:e + 1]]
    frm = 0.0 if i == 0 else max(0, ws[0][0] - s.get('lead', LEAD))
    sout.append({'id': s['id'], 'w0': b0, 'w1': e, 'start': round(ws[0][0], 3), 'end': round(ws[-1][1], 3), 'from': round(frm, 3)})
    for (x, y), (_, w) in zip(ws, tok[b0:e + 1]): wout.append({'text': w, 'start': round(x, 3), 'end': round(y, 3), 'kw': norm(w) in set(sc['keywords'])})
    out.append(chunk); pos += len(chunk) / SR
    if i + 1 < len(segs):
        nxt = words[rng[i + 1][0]][0] - cuts[i + 1]          # келесі сөзге дейінгі үнсіздік
        want = max(s['min'], ws[-1][1] - frm + s.get('pad', 0.45))          # көрініс ұзақтығы
        gap = max(0.0, frm + want + segs[i + 1].get('lead', LEAD) - nxt - pos)
        out.append(np.zeros(int(gap * SR), np.float32)); pos += int(gap * SR) / SR
y = np.concatenate(out); dur = wout[-1]['end'] + TAIL
y = np.concatenate([y, np.zeros(max(0, int(dur * SR) - len(y)), np.float32)])[:int(dur * SR)]
nf = int(np.ceil(dur * FPS)); amp = [0.0] * nf
if a.audio:
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-15:TP=-1.5:LRA=11', '-ar', '48000', f'public/audio/{a.name}.wav'], input=(np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes(), check=True)
    v = np.array([np.sqrt(np.mean(y[int(f * SR / FPS):int((f + 1) * SR / FPS)] ** 2) + 1e-12) for f in range(nf)])
    ref = np.percentile(v[v > .005], 90); amp = [round(float(z), 3) for z in np.clip((v - .01) / (ref - .01), 0, 1)]
else:
    for w in wout:
        for f in range(int(w['start'] * FPS), min(nf, int(w['end'] * FPS))): amp[f] = round(.35 + .45 * abs(np.sin((f - int(w['start'] * FPS)) * .9)), 3)
json.dump({'duration': round(dur, 3), 'audio': f'audio/{a.name}.wav' if a.audio else None, 'words': wout, 'segments': sout, 'amp': amp}, open(f'src/{a.name}/timing.json', 'w'), ensure_ascii=False)
for s, n in zip(sout, sout[1:] + [{'from': dur}]): print(s['id'], s['from'], '→', round(n['from'] - s['from'], 2), 'с')
print('барлығы', round(dur, 2))
