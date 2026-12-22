#!/usr/bin/env python3
"""Whisper естіген сөздерді сценарий мәтініне әріп деңгейінде сәйкестендіреді.
align_sadaqa.py heard.json audio.mp3 → sadaqa_words.json (сөйлем шекарасы — нақты үнсіздік)"""
import json, re, subprocess, sys
heard, audio = json.load(open(sys.argv[1])), sys.argv[2]
sents = [x for s in json.load(open('sadaqa_script.json'))['segments'] for x in re.split(r'(?<=[.?!])\s+', s['text'])]
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=n=-38dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio], capture_output=True, text=True).stdout)
sp = list(zip([0.0] + en, st + [dur]))
assert len(sp) == len(sents), (len(sp), len(sents))
N = lambda s: re.sub(r'[^\w]', '', s.lower())
F = str.maketrans('қғңәөұүіһыё', 'кгнаоуыыхыо')
out = []
for (a, b), text in zip(sp, sents):
    H = []
    for w, s, e in heard:
        if a - .15 <= (s + e) / 2 <= b + .15:
            s, e = max(a, s), min(b, e); n = N(w)
            H += [(c, s + (e - s) * i / len(n), s + (e - s) * (i + 1) / len(n)) for i, c in enumerate(n)]
    toks = [w for w in text.split() if N(w)]; E = [(c, k) for k, w in enumerate(toks) for c in N(w)]
    h = ''.join(c for c, *_ in H).translate(F); t = ''.join(c for c, _ in E).translate(F)
    m, n = len(t), len(h); D = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(m + 1):
        for j in range(n + 1):
            D[i][j] = i + j if not i or not j else min(D[i-1][j] + 1, D[i][j-1] + 1, D[i-1][j-1] + (t[i-1] != h[j-1]) * 1.2)
    i, j, mp = m, n, {}
    while i and j:
        if D[i][j] == D[i-1][j-1] + (t[i-1] != h[j-1]) * 1.2: mp[i-1] = j - 1; i -= 1; j -= 1
        elif D[i][j] == D[i-1][j] + 1: i -= 1
        else: j -= 1
    ws = []
    for k, w in enumerate(toks):
        ix = [mp[q] for q, (_, kk) in enumerate(E) if kk == k and q in mp]
        ws.append([H[min(ix)][1], H[max(ix)][2]] if ix else [None, None])
    ws[0][0] = a; ws[-1][1] = b
    for k, w in enumerate(toks):
        assert ws[k][0] is not None, (w, text)
        if k + 1 < len(toks) and ws[k][1] > ws[k+1][0]: ws[k][1] = ws[k+1][0]
        out.append({'text': w, 'start': round(ws[k][0], 3), 'end': round(ws[k][1], 3)})
    print(f'{a:.2f}-{b:.2f}', ' '.join(f"{w}@{x[0]:.2f}" for w, x in zip(toks, ws)))
json.dump(out, open('sadaqa_words.json', 'w'), ensure_ascii=False)
