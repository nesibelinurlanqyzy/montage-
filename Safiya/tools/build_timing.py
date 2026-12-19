#!/usr/bin/env python3
"""Озвучка сөздерінің уақытынан timing.json жасайды.
Қолданылуы:
  build_timing.py --estimate                 # аудиосыз, раскадровка үшін шамамен
  build_timing.py --words words.json --audio public/audio/voice.mp3
"""
import argparse, json, re, subprocess, sys
import numpy as np

FPS = 30
ap = argparse.ArgumentParser()
ap.add_argument('--estimate', action='store_true')
ap.add_argument('--words')
ap.add_argument('--audio')
a = ap.parse_args()
sc = json.load(open('script.json'))
segs = sc['segments']
tokens = []
for i, s in enumerate(segs):
    for w in s['text'].split():
        tokens.append((i, w))

if a.estimate:
    words, t = [], 0.3
    for i, w in tokens:
        d = max(0.18, len(w) / 12.5)
        words.append({'text': w, 'start': round(t, 3), 'end': round(t + d, 3)})
        t += d + 0.05
        if w[-1] in '.?!':
            t += 0.4
    dur = t + 0.6
else:
    raw = json.load(open(a.words))
    words = [w for w in raw if w.get('type', 'word') == 'word']
    if len(words) != len(tokens):
        print('ЕСКЕРТУ: сөз саны сәйкес емес', len(words), len(tokens), file=sys.stderr)
        for k, ((i, w), r) in enumerate(zip(tokens, words)):
            if w != r['text']:
                print('  алғашқы айырма', k, w, r['text'], file=sys.stderr); break
        sys.exit(1)
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', a.audio], capture_output=True, text=True).stdout
    dur = float(out.strip())
    words = [{'text': tokens[k][1], 'start': w['start'], 'end': w['end']} for k, w in enumerate(words)]

# сегменттер
seg_out = []
k = 0
for i, s in enumerate(segs):
    n = len(s['text'].split())
    seg_out.append({'id': s['id'], 'w0': k, 'w1': k + n - 1, 'start': words[k]['start'], 'end': words[k + n - 1]['end']})
    k += n

# ауыз қозғалысы үшін амплитуда (әр кадрға)
nfr = int(np.ceil((dur + 1.2) * FPS))
amp = [0.0] * nfr
if a.audio:
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True).stdout
    x = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    hop = 16000 // FPS
    vals = []
    for f in range(nfr):
        seg = x[f * hop:(f + 1) * hop]
        vals.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
    v = np.array(vals)
    ref = np.percentile(v[v > 0.005], 90) if (v > 0.005).any() else 1
    v = np.clip((v - 0.01) / (ref - 0.01 + 1e-6), 0, 1)
    amp = [round(float(z), 3) for z in v]
else:
    # бағалау: сөз ішінде буын ырғағымен ашылу
    for w in words:
        f0, f1 = int(w['start'] * FPS), int(w['end'] * FPS)
        for f in range(f0, min(f1, nfr)):
            amp[f] = round(0.35 + 0.45 * abs(np.sin((f - f0) * 0.9)), 3)

kw = set(k.lower() for k in sc['keywords'])
for w in words:
    clean = re.sub(r'[^\w]', '', w['text'].lower())
    w['kw'] = clean in kw
json.dump({'duration': round(dur, 3), 'fps': FPS, 'audio': 'audio/voice.mp3' if a.audio else None,
           'words': words, 'segments': seg_out, 'amp': amp}, open('src/timing.json', 'w'), ensure_ascii=False)
print('ok', round(dur, 2), 'с,', len(words), 'сөз')
