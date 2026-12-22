#!/usr/bin/env python3
"""«Садақа» видеосына қосымша табиғи SFX (өзіміз синтездейміз)."""
import numpy as np, wave
from scipy.signal import butter, lfilter
SR = 44100; r = np.random.default_rng(11)
def save(n, x):
    x = x / (np.abs(x).max() + 1e-9) * .9
    with wave.open(f'public/sfx/{n}.wav', 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
def bp(x, lo, hi, o=2): b, a = butter(o, [lo / (SR / 2), hi / (SR / 2)], 'band'); return lfilter(b, a, x)
T = lambda d: np.arange(int(d * SR)) / SR
# қадам дыбысы
x = np.zeros(int(6 * SR))
for i, s in enumerate(np.arange(.05, 5.8, .36)):
    tt = T(.12); h = bp(r.normal(0, 1, len(tt)), 180, 1400) * np.exp(-tt * 45) + .5 * np.sin(2 * np.pi * 95 * tt) * np.exp(-tt * 40)
    p = int(s * SR); x[p:p + len(h)] += h * (.8 + .2 * (i % 2))
save('steps', x)
# құс сайрауы + жеңіл жел
d = 8; x = bp(r.normal(0, 1, d * SR), 200, 900) * .035
for s in np.sort(r.uniform(.2, d - .8, 11)):
    f0 = r.uniform(2600, 4200)
    for k in range(r.integers(2, 5)):
        tt = T(.09); f = f0 * (1 + .18 * np.sin(np.pi * tt / .09)) + k * 90; p = int((s + k * .12) * SR)
        if p + len(tt) < len(x): x[p:p + len(tt)] += np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / .09) ** 2 * r.uniform(.25, .6)
save('birds', x)
# жапырақ/сөмке сыбдыры
tt = T(.5); save('rustle', bp(r.normal(0, 1, len(tt)), 1500, 7000) * np.hanning(len(tt)) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 13 * tt + np.sin(40 * tt)))))
tt = T(.3); save('thud', np.sin(2 * np.pi * 85 * tt) * np.exp(-tt * 20) + .3 * bp(r.normal(0, 1, len(tt)), 100, 800) * np.exp(-tt * 35))
tt = T(.5); save('coin', sum(np.sin(2 * np.pi * f * tt) * np.exp(-tt * k) for f, k in [(3100, 9), (4650, 12), (6200, 16)]))
x = np.zeros(int(1.5 * SR))
for i, f in enumerate([1046, 1318, 1568, 2093, 2637]):
    tt = T(.9); p = int(i * .075 * SR); x[p:p + len(tt)] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * 5.5) * (.9 - i * .1)
save('sparkle', x)
