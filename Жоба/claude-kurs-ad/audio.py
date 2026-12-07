"""Музыка (dark cinematic electronic) + SFX — синтезируются здесь же, без чужих сэмплов,
поэтому проблем с лицензией нет. Выход: music_sfx.wav (48 кГц, стерео).
python3 audio.py <voice.mp3> <out.wav>"""
import sys, subprocess, numpy as np
from scipy.signal import butter, sosfilt

SR = 48000; DUR = 47.0; N = int(SR * DUR)
rng = np.random.default_rng(7)
t = np.arange(N) / SR
L = np.zeros(N); R = np.zeros(N)

def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], 'band', fs=SR, output='sos'), x)
def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); n = min(len(sig), N - i)
    if n <= 0: return
    L[i:i + n] += sig[:n] * gain * (1 - max(pan, 0)); R[i:i + n] += sig[:n] * gain * (1 + min(pan, 0))
def env(n, a, d): e = np.ones(n); na = max(1, int(a * SR)); e[:na] = np.linspace(0, 1, na); e *= np.exp(-np.arange(n) / SR / d) if d else 1; return e
mf = lambda m: 440 * 2 ** ((m - 69) / 12)

BPM = 120; beat = 60 / BPM; bar = beat * 4
# Аккорды по тактам (D минор): Dm, Bb, Gm, A
prog = [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]]
bass = [38, 34, 31, 33]

# ---- пэд (детюн-пилы, фильтр)
pad = np.zeros(N)
nb = int(DUR / bar) + 1
for b in range(nb):
    s, e = int(b * bar * SR), min(N, int((b + 1) * bar * SR) + int(0.3 * SR))
    if s >= N: break
    tt = np.arange(e - s) / SR
    ch = prog[b % 4]; x = np.zeros(e - s)
    for m in ch:
        for det in (-0.08, 0.08):
            f = mf(m + 12) * (1 + det / 100 * 12)
            x += 2 * ((tt * f) % 1) - 1
    a = np.minimum(1, tt / 0.4) * np.minimum(1, (tt[-1] - tt + 1e-3) / 0.3)
    pad[s:e] += x * a
pad = lp(pad, 900) * 0.035
# ---- суб-бас (пульс на восьмые)
sub = np.zeros(N)
for k in range(int(DUR / (beat / 2))):
    st = k * beat / 2; b = int(st / bar)
    n = int(beat / 2 * SR * 0.95); tt = np.arange(n) / SR
    f = mf(bass[b % 4])
    x = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt)
    x *= np.exp(-tt / 0.18) * np.minimum(1, tt / 0.004)
    i = int(st * SR); m = min(n, N - i)
    if m > 0: sub[i:i + m] += x[:m]
sub *= 0.16
# ---- кик / хэт / клэп
kick = np.zeros(N); hat = np.zeros(N); clap = np.zeros(N)
def kick_s(): n = int(0.45 * SR); tt = np.arange(n) / SR; f = 45 + 110 * np.exp(-tt / 0.03); ph = 2 * np.pi * np.cumsum(f) / SR; return np.sin(ph) * np.exp(-tt / 0.16)
KS = kick_s()
HS = hp(rng.standard_normal(int(0.06 * SR)), 7000) * np.exp(-np.arange(int(0.06 * SR)) / SR / 0.015)
CS = bp(rng.standard_normal(int(0.25 * SR)), 900, 4000) * np.exp(-np.arange(int(0.25 * SR)) / SR / 0.07)
def put(buf, s, at, g):
    i = int(at * SR); m = min(len(s), N - i)
    if m > 0: buf[i:i + m] += s[:m] * g
for k in range(int(DUR / beat)):
    st = k * beat
    put(kick, KS, st, 0.5 if st > 2.5 else 0.0)
    if k % 2 == 1 and st > 6.8: put(clap, CS, st, 0.12)
for k in range(int(DUR / (beat / 2))):
    st = k * beat / 2
    if st > 2.5: put(hat, HS, st, 0.05 if k % 2 else 0.025)

# музыкальная автоматизация: брейки перед 500 000 и ценой, финальное затухание
def auto(x, segs):
    g = np.ones(N)
    for a, b, v in segs:
        i, j = int(a * SR), int(b * SR); g[i:j] = v
    g = lp(g, 3)  # сглаживание
    return x * g
drums_off = [(23.2, 26.3, 0.0), (34.2, 35.3, 0.0), (44.6, DUR, 0.0)]
kick = auto(kick, drums_off); hat = auto(hat, drums_off); clap = auto(clap, drums_off)
sub = auto(sub, [(23.2, 26.3, 0.25), (34.2, 35.3, 0.3)])
music = pad + sub + kick + hat + clap
fade = np.ones(N); fi = int(44.8 * SR); fade[fi:] = np.linspace(1, 0, N - fi) ** 1.5
music *= fade
L += music; R += music
# стерео-ширина пэда
L += lp(np.roll(pad, 600), 900) * 0.4; R -= lp(np.roll(pad, 600), 900) * 0.1

# ---- SFX
def whoosh(d=0.45):
    n = int(d * SR); x = rng.standard_normal(n); tt = np.arange(n) / n
    y = np.zeros(n); seg = 512
    for s in range(0, n, seg):
        fc = 300 + 5000 * np.sin(np.pi * tt[s]) ** 2
        y[s:s + seg] = bp(x[s:s + seg + 0], max(100, fc * 0.5), min(20000, fc * 1.5))[:len(y[s:s + seg])]
    return lp(y, 9000) * np.sin(np.pi * tt) ** 2
def impact(d=1.6):
    n = int(d * SR); tt = np.arange(n) / SR
    f = 32 + 70 * np.exp(-tt / 0.05); boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.55)
    crack = lp(rng.standard_normal(n), 3000) * np.exp(-tt / 0.06) * 0.5
    tail = lp(rng.standard_normal(n), 600) * np.exp(-tt / 0.6) * 0.25
    return (boom + crack + tail) * np.minimum(1, tt / 0.002)
def riser(d):
    n = int(d * SR); tt = np.arange(n) / SR; p = tt / d
    f = 200 * 2 ** (p * 3.5); tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.3
    noise = hp(rng.standard_normal(n), 2000) * p ** 2 * 0.6
    return (tone + noise) * p ** 1.6
def click():
    n = int(0.03 * SR); tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * 2400 * tt) * 0.6 + hp(rng.standard_normal(n), 4000) * 0.4) * np.exp(-tt / 0.006)
def shimmer(d=1.2):
    n = int(d * SR); tt = np.arange(n) / SR; x = np.zeros(n)
    for k, m in enumerate([74, 81, 86, 89, 93]):
        x += np.sin(2 * np.pi * mf(m) * tt) * np.exp(-np.maximum(0, tt - k * 0.05) / 0.4) * (tt > k * 0.05)
    return x * 0.15

W = whoosh()
cuts = [2.5, 3.76, 6.8, 10.8, 13.82, 15.36, 17.0, 19.2, 23.2, 27.56, 33.5, 37.2, 42.3]
for i, c in enumerate(cuts): add(W, c - 0.25, 0.35, pan=(0.4 if i % 2 else -0.4))
add(whoosh(1.0), 7.2, 0.4)                  # погружение в экран
for at, g in [(0.05, 0.9), (9.68, 0.6), (26.3, 1.0), (35.3, 1.0), (38.0, 0.6), (42.6, 0.5)]: add(impact(), at, g)
add(riser(1.3), 25.0, 0.45); add(riser(0.9), 34.4, 0.45); add(riser(0.8), 37.2, 0.3)
for at in [0.88, 1.52, 3.18, 4.4, 4.94, 12.54, 13.88, 15.42, 16.36, 17.64, 18.16, 20.76, 21.64, 31.78, 40.36, 41.18, 43.1]: add(click(), at, 0.35)
for at in [9.35, 26.6, 35.6, 38.3, 43.5]: add(shimmer(), at, 0.8)
for k in range(10): add(click(), 25.82 + k * 0.05, 0.18)      # «прокрутка» цифр
for k in range(8): add(click(), 34.9 + k * 0.05, 0.18)

mix = np.stack([L, R], 1)
mix = np.tanh(mix * 1.1) * 0.9
# ---- автодакинг под голос
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', sys.argv[1], '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True).stdout
voice = np.frombuffer(v, np.float32).astype(np.float64)
ve = np.zeros(N); m = min(N, len(voice)); ve[:m] = np.abs(voice[:m])
ve = lp(ve, 6); ve = ve / (ve.max() + 1e-9)
duck = 1 - 0.55 * np.clip(ve * 4, 0, 1)
mix *= duck[:, None]
mix /= np.abs(mix).max() + 1e-9; mix *= 0.5
import wave
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('ok', sys.argv[2])
