import numpy as np, wave, sys
SR = 44100; DUR = 41.64; N = int(SR * DUR) + SR
rng = np.random.default_rng(7)
mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))

def put(buf, t, sig, gain=1.0, pan=0.0):
    i = int(t * SR); sig = sig[: max(0, N - i)]
    l, r = np.sqrt((1 - pan) / 2), np.sqrt((1 + pan) / 2)
    buf[i:i + len(sig), 0] += sig * gain * l * 1.41; buf[i:i + len(sig), 1] += sig * gain * r * 1.41

def env(n, a=0.005, d=0.2):
    t = np.arange(n) / SR; e = np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d); return e
def tone(f, dur, a=0.005, d=0.3, harm=(1,), amps=(1,)):
    n = int(dur * SR); t = np.arange(n) / SR
    s = sum(am * np.sin(2 * np.pi * f * h * t) for h, am in zip(harm, amps)); return s * env(n, a, d)
def band(sig, lo, hi):
    S = np.fft.rfft(sig); fr = np.fft.rfftfreq(len(sig), 1 / SR); S[(fr < lo) | (fr > hi)] = 0; return np.fft.irfft(S, len(sig))
def nf(f): return 440 * 2 ** ((f - 69) / 12)

# ---------------- MUSIC (C major, 112 bpm) ----------------
bpm = 112; beat = 60 / bpm; bar = beat * 4
prog = [(48, [60, 64, 67]), (45, [57, 60, 64]), (41, [57, 60, 65]), (43, [55, 59, 62])]  # C Am F G
def marimba(f, d=0.35): return tone(f, d + 0.1, 0.002, d * 0.45, (1, 4, 10), (1, 0.35, 0.08))
def pluck(f, d=0.25): return tone(f, d, 0.003, d * 0.5, (1, 2, 3), (1, 0.4, 0.15))
nbars = int(DUR / bar) + 2
for b in range(nbars):
    t0 = b * bar; root, ch = prog[b % 4]
    intro = t0 < 4.3; big = 22.8 < t0 < 39.4
    # pad
    padn = int(bar * SR); tt = np.arange(padn) / SR
    pad = sum(np.sin(2 * np.pi * nf(m) * tt + np.sin(2 * np.pi * 0.3 * tt) * 0.3) for m in ch) / 3
    pad *= np.minimum(1, tt / 0.4) * np.minimum(1, (bar - tt) / 0.4)
    put(mus, t0, pad, 0.05 if intro else 0.07)
    # bass
    if not intro:
        for k in (0, 2):
            put(mus, t0 + k * beat, tone(nf(root - 12 + (7 if k == 2 else 0)), beat * 1.6, 0.01, 0.35, (1, 2), (1, 0.3)), 0.22)
    # marimba arpeggio 8ths
    pat = [0, 1, 2, 1, 2, 0, 1, 2] if b % 2 == 0 else [2, 1, 0, 1, 2, 1, 2, 0]
    for k in range(8):
        oct_ = 12 if (k in (3, 7) and not intro) else 0
        put(mus, t0 + k * beat / 2, marimba(nf(ch[pat[k]] + oct_)), 0.13 if not intro else 0.09, pan=-0.3 if k % 2 else 0.3)
    # melody (pluck) on top from scene 2 on
    if t0 > 4.0:
        mel = [ch[2] + 12, None, ch[1] + 12, ch[2] + 12, None, ch[0] + 12 + 12 * 0, ch[1] + 12, None]
        for k, m in enumerate(mel):
            if m and (k + b) % 3 != 2: put(mus, t0 + k * beat / 2, pluck(nf(m), 0.3), 0.07, pan=0.15)
    # light percussion
    if not intro:
        for k in range(8):
            n = int(0.05 * SR); hat = band(rng.standard_normal(n), 6000, 15000) * env(n, 0.001, 0.015)
            put(mus, t0 + k * beat / 2, hat, 0.05 if k % 2 else 0.03, pan=0.2)
        for k in (0, 2):  # soft kick
            n = int(0.25 * SR); tt = np.arange(n) / SR; kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 14)
            put(mus, t0 + k * beat, kick, 0.25 if big else 0.18)
        for k in (1, 3):  # snap
            n = int(0.12 * SR); sn = band(rng.standard_normal(n), 1500, 7000) * env(n, 0.001, 0.04)
            put(mus, t0 + k * beat, sn, 0.07)
fade = np.ones(N); fi = int(0.6 * SR); fade[:fi] = np.linspace(0, 1, fi)
fo0 = int((DUR - 1.2) * SR); fade[fo0:] = np.linspace(1, 0, N - fo0).clip(0); mus *= fade[:, None]

# ---------------- SFX ----------------
def whoosh(d=0.6, lo=300, hi=3000):
    n = int(d * SR); s = band(rng.standard_normal(n), lo, hi); tt = np.arange(n) / n; return s * np.sin(np.pi * tt) ** 2 * 0.6
def pop(f=600, d=0.12):
    n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (f * (1 + 1.5 * np.exp(-tt * 40))) * tt) * np.exp(-tt * 30)
def click(d=0.03):
    n = int(d * SR); return band(rng.standard_normal(n), 2000, 9000) * env(n, 0.0005, 0.006)
def chime(fs=(1047, 1319, 1568), d=1.0, step=0.06):
    out = np.zeros(int((d + step * len(fs)) * SR))
    for i, f in enumerate(fs):
        s = tone(f, d, 0.002, d * 0.35, (1, 2.76, 5.4), (1, 0.3, 0.1)); j = int(i * step * SR); out[j:j + len(s)] += s
    return out
def thud(d=0.3):
    n = int(d * SR); tt = np.arange(n) / SR; return np.sin(2 * np.pi * (60 + 120 * np.exp(-tt * 25)) * tt) * np.exp(-tt * 12)
def whir(d=0.8):
    n = int(d * SR); tt = np.arange(n) / SR; s = band(np.sign(np.sin(2 * np.pi * 95 * tt)) * 0.5 + rng.standard_normal(n) * 0.2, 80, 1200)
    return s * (0.6 + 0.4 * np.sin(2 * np.pi * 14 * tt)) * np.minimum(1, tt / 0.05) * np.minimum(1, (d - tt) / 0.08)
def sparkle(d=0.8):
    out = np.zeros(int(d * SR) + SR // 2)
    for i in range(10):
        f = 1800 + rng.random() * 2600; s = tone(f, 0.25, 0.001, 0.06); j = int(rng.random() * d * SR); out[j:j + len(s)] += s
    return out * 0.5
def step():
    n = int(0.04 * SR); return band(rng.standard_normal(n), 300, 2500) * env(n, 0.001, 0.01)
def boop(f0=500, f1=900, d=0.18):
    n = int(d * SR); tt = np.arange(n) / SR; f = np.linspace(f0, f1, n); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / d)

S = lambda t, s, g=0.3, p=0.0: put(sfx, t, s, g, p)
# scene 1
S(0.95, whoosh(1.2, 200, 2500), 0.35); S(1.25, sparkle(1.0), 0.2)
for k in range(14): S(1.0 + k * 0.24, step(), 0.08, -0.4)
for k in range(10): S(2.5 + k * 0.3, step(), 0.06, 0.3)
# scene 2
S(4.3, whoosh(0.5), 0.18); S(5.05, pop(700), 0.18); S(5.17, pop(820), 0.18)
for k in range(5): S(4.6 + k * 0.32, click(), 0.12)
S(5.5, pop(900), 0.12); S(5.8, pop(1000), 0.12); S(5.95, chime(), 0.16)
# scene 3
S(6.45, whoosh(0.5), 0.18)
for i in range(5): S(6.6 + i * 0.18 + 0.3, pop(500 + i * 120), 0.16)
S(7.55, sparkle(0.9), 0.22); S(7.6, boop(600, 1100), 0.1)
# scene 4
S(8.5, whoosh(0.5), 0.18); S(8.82, pop(650), 0.16); S(9.12, pop(760), 0.16); S(9.1, whir(0.65), 0.12, 0.4); S(9.75, pop(880), 0.18)
for i in range(3): S(10.1 + i * 0.15, pop(1000 + i * 120, 0.08), 0.12)
S(10.3, chime((1319, 1568, 2093), 0.8), 0.13)
# scene 5
S(10.9, whoosh(0.6, 200, 2000), 0.16)
for k in range(21): S(11.05 + k * 0.043, click(0.025), 0.12)
S(12.0, pop(400, 0.1), 0.18); S(12.05, whoosh(0.35, 800, 5000), 0.18); S(12.2, chime((1568, 2093), 0.6, 0.09), 0.2)
for k in range(6): S(12.3 + k * 0.05, boop(700 + k * 60, 1000 + k * 60, 0.1), 0.05, (-1) ** k * 0.5)
for k in range(10): S(12.4 + k * 0.1, step(), 0.08, 0.2)
# scene 6
S(13.75, boop(500, 1000, 0.22), 0.12); S(14.0, boop(800, 600, 0.15), 0.08)
# scene 7
S(15.15, whoosh(0.8, 200, 2500), 0.2); S(15.25, sparkle(1.2), 0.18)
for i in range(5): S(15.45 + i * 0.22, boop(400 + i * 150, 1200 + i * 150, 0.25), 0.06)
# scene 8
S(18.9, whoosh(0.6), 0.2); S(19.0, whir(0.8), 0.08, 0.3); S(19.85, whoosh(0.4, 600, 4000), 0.14); S(20.25, thud(), 0.22)
for i in range(6): S(20.37 + i * 0.14, pop(900 + i * 60, 0.09), 0.13)
S(20.9, chime((1047, 1319, 1568, 2093), 1.4), 0.22); S(20.95, sparkle(1.0), 0.18)
S(21.2, whoosh(0.9, 200, 2000), 0.14)
# scene 9
S(22.75, whoosh(0.6), 0.2)
for k in range(10): S(22.8 + k * 0.17, step(), 0.06, -0.4)
for ci in range(2):
    for i in range(3): S(23.8 + ci * 0.5 + i * 0.17 + 0.4, thud(0.25), 0.2)
S(24.35, whir(1.05), 0.1, 0.4); S(25.45, thud(0.4), 0.28)
S(25.75, pop(300, 0.15), 0.25); S(25.78, chime((1047, 1319, 1568, 2093, 2637), 1.5, 0.05), 0.22); S(25.8, sparkle(1.2), 0.22)
# scene 10
S(26.6, whoosh(0.6), 0.18); S(26.75, pop(900), 0.15)
for i in range(4): S(26.7 + i * 0.1, pop(600, 0.08), 0.08)
for i in range(5): S(27.0 + i * 0.72 + 0.5, boop(900, 1400, 0.12), 0.1)
# scene 11
S(31.3, whoosh(0.5, 100, 800), 0.18); S(31.4, whir(0.9), 0.07); S(32.3, thud(), 0.22); S(32.65, pop(500), 0.18); S(32.9, chime((1319, 1568), 0.8), 0.15)
# scene 12
S(34.75, whoosh(0.5), 0.16); S(35.4, whir(0.9), 0.07, 0.3); S(36.35, pop(350, 0.2), 0.28); S(36.5, sparkle(1.2), 0.25); S(36.55, pop(300, 0.15), 0.18)
S(37.55, pop(800), 0.16); S(38.45, chime((1047, 1319, 1568, 2093), 1.2), 0.2); S(38.47, sparkle(1.0), 0.18)
# scene 13
S(39.4, whoosh(1.0, 200, 2500), 0.2); S(39.55, pop(900), 0.14); S(39.8, pop(1000), 0.12); S(39.9, pop(1100), 0.12); S(40.1, pop(700, 0.15), 0.18)
S(40.3, boop(600, 1000, 0.2), 0.1)

def save(buf, name):
    b = buf[: int(SR * DUR)]; b = b / max(1e-6, np.abs(b).max()) * 0.9
    with wave.open(name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((b * 32767).astype('<i2').tobytes())
save(mus, sys.argv[1]); save(sfx, sys.argv[2])
