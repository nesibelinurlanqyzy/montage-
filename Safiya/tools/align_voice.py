#!/usr/bin/env python3
"""Кез келген дауысты сценарийге сәйкестендіреді: align_voice.py heard.json audio.mp3 name
heard.json — whisper сөздері; реттік сандар («1.») сөзге айналып тұруы керек. Сөйлем шеті үнсіздікке тіреледі."""
import json, re, subprocess, sys
heard, audio, name = json.load(open(sys.argv[1])), sys.argv[2], sys.argv[3]
text = [s['text'] for s in json.load(open(f'{name}_script.json'))['segments']]
N = lambda s: re.sub(r'[^\w]', '', s.lower())
F = str.maketrans('қғңәөұүіһыёй', 'кгнаоуыыхыои')
toks = [w for t in text for w in t.split() if N(w)]
log = subprocess.run(['ffmpeg', '-hide_banner', '-i', audio, '-af', 'silencedetect=n=-35dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
st = [float(x) for x in re.findall(r'silence_start: (-?[\d.]+)', log)]; en = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', log)]
sil = list(zip(st, en))
H = [(c, s + (e - s) * i / len(N(w)), s + (e - s) * (i + 1) / len(N(w))) for w, s, e in heard for i, c in enumerate(N(w))]
E = [(c, k) for k, w in enumerate(toks) for c in N(w)]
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
print('әріп айырмасы', round(D[m][n], 1), '/', m)
ws = []
for k, w in enumerate(toks):
    ix = [mp[q] for q, (_, kk) in enumerate(E) if kk == k and q in mp]; assert ix, w
    ws.append([H[min(ix)][1], H[max(ix)][2]])
for k in range(len(ws) - 1):                       # үнсіздік осы екі сөздің арасында болса, шеттерін соған тіре
    c = [s for s in sil if s[0] > ws[k][0] + .1 and s[1] < ws[k+1][1] - .05 and s[1] > ws[k][1] - .3 and s[0] < ws[k+1][0] + .3]
    if c:
        s = max(c, key=lambda s: s[1] - s[0]); ws[k][1], ws[k+1][0] = s
    elif ws[k][1] > ws[k+1][0]: ws[k][1] = ws[k+1][0]
if sil and sil[-1][0] > ws[-1][0]: ws[-1][1] = min(ws[-1][1], sil[-1][0])
out = [{'text': w, 'start': round(a, 3), 'end': round(b, 3)} for w, (a, b) in zip(toks, ws)]
print(' '.join(f"{o['text']}@{o['start']:.2f}-{o['end']:.2f}" for o in out)); print('қысқа/теріс:', [o for o in out if o['end'] - o['start'] < .08])
json.dump(out, open(f'{name}_words.json', 'w'), ensure_ascii=False)
