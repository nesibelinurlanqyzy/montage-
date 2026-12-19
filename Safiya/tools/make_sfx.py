#!/usr/bin/env python3
"""Дыбыс эффектілерін синтездеу (лицензиясыз, өзіміз жасаймыз)."""
import numpy as np, wave
from scipy.signal import butter, lfilter
SR = 44100
rng = np.random.default_rng(7)
def save(name, x):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    with wave.open(f'public/sfx/{name}.wav', 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())
def bp(x, lo, hi, o=2):
    b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
def env(n, att, rel):
    e = np.ones(n); a = int(att * SR); r = int(rel * SR)
    e[:a] = np.linspace(0, 1, a); e[-r:] *= np.linspace(1, 0, r) ** 2; return e
t = lambda d: np.arange(int(d * SR)) / SR
# whoosh: сүзгісі жылжитын шу
d = 0.55; n = int(d * SR); noise = rng.normal(0, 1, n); out = np.zeros(n)
for i in range(0, n, 512):
    f = 300 + 2500 * np.sin(np.pi * i / n)
    seg = bp(noise[max(0, i - 2048):i + 512], f * 0.6, min(f * 1.6, 20000))[-len(noise[i:i + 512]):]
    out[i:i + 512] = seg
save('whoosh', out * env(n, 0.18, 0.3) * np.hanning(n))
# pop: жұмсақ көпіршік
tt = t(0.14); f = 520 * np.exp(-tt * 9) + 380
save('pop', np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30))
# clink: ыдыс-аяқ
tt = t(0.9); x = sum(a * np.sin(2 * np.pi * fr * tt) * np.exp(-tt * dk) for fr, a, dk in [(2350, 1, 6), (3720, .6, 8), (5210, .35, 11), (6900, .2, 14)])
save('clink', x * env(len(tt), 0.002, 0.2))
# water: ағын су (3 с)
n = int(3.0 * SR); x = bp(rng.normal(0, 1, n), 400, 5000, 3)
mod = 0.7 + 0.3 * np.sin(2 * np.pi * 7 * t(3.0)) * rng.uniform(.6, 1, n)
save('water', x * mod * env(n, 0.15, 0.4))
# bubbles: ұсақ көпіршіктер
n = int(1.4 * SR); x = np.zeros(n)
for k in range(16):
    s = int(rng.uniform(0, 1.25) * SR); d = int(0.05 * SR); tt = np.arange(d) / SR
    fr = rng.uniform(900, 1800) * (1 + tt * 6)
    x[s:s + d] += np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-tt * 60) * rng.uniform(.4, 1)
save('bubbles', x)
# chime: жұмсақ алтын жарық
tt = t(1.8); x = sum(np.sin(2 * np.pi * fr * tt) * np.exp(-tt * 2.2) * a for fr, a in [(880, 1), (1320, .5), (1760, .3), (2640, .15)])
save('chime', x * env(len(tt), 0.01, 0.6))
# tick: белгіше пайда болуы
tt = t(0.08); save('tick', np.sin(2 * np.pi * 1500 * tt) * np.exp(-tt * 70))
print('ok')
