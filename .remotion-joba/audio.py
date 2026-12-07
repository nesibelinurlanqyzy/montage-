import numpy as np, wave
SR = 44100
DUR = 44.2
N = int(SR * DUR)
rng = np.random.default_rng(7)

def wr(name, x):
    x = np.clip(x, -1, 1)
    st = np.stack([x[0], x[1]], 1) if x.ndim == 2 else np.stack([x, x], 1)
    with wave.open(name, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype(np.int16).tobytes())

def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.005, r=None, curve=4):
    t = t_(d); e = np.minimum(1, t / max(a, 1e-4))
    return e * np.exp(-curve * t / d) if r is None else e
def lp(x, a):  # one-pole lowpass, a in (0,1)
    y = np.zeros_like(x); s = 0.0
    for i in range(len(x)):
        s += a * (x[i] - s); y[i] = s
    return y
def lp_fast(x, cutoff):
    # FFT brickwall-ish lowpass with soft rolloff
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (fr / cutoff) ** 4)
    return np.fft.irfft(X, len(x))
def hp_fast(x, cutoff):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (fr / cutoff) ** 4)
    return np.fft.irfft(X, len(x))
def bp_fast(x, lo, hi): return hp_fast(lp_fast(x, hi), lo)
def saw(f, t): return 2 * ((f * t) % 1) - 1
def add(buf, x, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i < 0: return
    if x.ndim == 2:
        x = x[:, : max(0, buf.shape[1] - i)]
        buf[:, i:i + x.shape[1]] += x * g; return
    x = x[: max(0, len(buf[0]) - i)]
    buf[0, i:i + len(x)] += x * g * (1 - max(0, pan))
    buf[1, i:i + len(x)] += x * g * (1 + min(0, pan))
def nt(m): return 440 * 2 ** ((m - 69) / 12)

# ---------------- SFX ----------------
def whoosh(d=0.45, lo=300, hi=6000):
    n = rng.standard_normal(int(SR * d)); t = t_(d)
    x = bp_fast(n, lo, hi)
    e = np.sin(np.pi * np.minimum(1, t / d)) ** 2
    return x / np.abs(x).max() * e * 0.8
def impact(d=1.6, f0=70, noise=0.5):
    t = t_(d); f = f0 * (1 + 2.5 * np.exp(-t * 25))
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    n = lp_fast(rng.standard_normal(len(t)), 3000) * np.exp(-t * 14) * noise
    tail = lp_fast(rng.standard_normal(len(t)), 800) * np.exp(-t * 2.5) * 0.25
    x = body + n + tail
    return x / np.abs(x).max()
def pop(f=900, d=0.12):
    t = t_(d); fr = f * (1 + 0.8 * np.exp(-t * 60))
    return np.sin(2 * np.pi * np.cumsum(fr) / SR) * np.exp(-t * 35)
def click(d=0.03):
    t = t_(d); return hp_fast(rng.standard_normal(len(t)), 2000) * np.exp(-t * 200) * 0.8
def glitch(d=0.2):
    t = t_(d); x = rng.standard_normal(len(t))
    x = np.round(x * 3) / 3
    gate = (np.floor(t * 60) % 2 == 0).astype(float)
    sq = np.sign(np.sin(2 * np.pi * (300 + 900 * rng.random()) * t)) * 0.5
    return (x * 0.4 + sq) * gate * np.exp(-t * 6) * 0.6
def riser(d=1.5):
    t = t_(d); n = rng.standard_normal(len(t))
    x = np.zeros_like(t)
    seg = 8
    for k in range(seg):
        a, b = int(len(t) * k / seg), int(len(t) * (k + 1) / seg)
        x[a:b] = bp_fast(n[a:b], 400 + 6000 * k / seg, 1200 + 9000 * k / seg)
    f = 200 * 2 ** (3 * t / d)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    e = (t / d) ** 2
    y = (x / np.abs(x).max() + s) * e
    return y
def sparkle(d=1.2):
    t = t_(d); x = np.zeros_like(t)
    for k, m in enumerate([84, 88, 91, 96, 100]):
        st = int(k * 0.06 * SR)
        tt = t[: len(t) - st]
        x[st:] += np.sin(2 * np.pi * nt(m) * tt) * np.exp(-tt * 5) * 0.4
    return x
def chord_hit(ms, d=2.0):
    t = t_(d); x = sum(saw(nt(m), t) + saw(nt(m) * 1.006, t) for m in ms)
    x = lp_fast(x, 3500) * np.exp(-t * 1.8)
    return x / np.abs(x).max()

S = np.zeros((2, N))
def cue(at, x, g, pan=0.0): add(S, x, at, g, pan)

# Hook
cue(0.0, glitch(0.15), 0.35)
cue(0.48, click(), 0.4); cue(1.3, whoosh(0.35, 800, 7000), 0.3)
cue(2.82, whoosh(0.4), 0.55, -0.3)
cue(3.09, pop(1100), 0.35); cue(3.74, click(), 0.4)
for k in range(6): cue(3.2 + k * 0.22, click(0.02), 0.15, (k % 2) - 0.5)
cue(4.74, glitch(0.22), 0.4); cue(4.85, whoosh(0.4, 200, 4000), 0.4)
cue(5.56, impact(0.9, 90, 0.7), 0.45); cue(5.56, glitch(0.15), 0.3)
cue(6.0, whoosh(0.7, 150, 3000), 0.45, 0.3)
cue(6.66, glitch(0.18), 0.35)
for i, t in enumerate([6.78, 6.98, 7.18, 7.38, 7.58, 7.78, 7.98]):
    cue(t, pop(500 + i * 90, 0.1), 0.35, ((i % 2) * 2 - 1) * 0.4)
cue(7.6, riser(1.5), 0.45)
# Pattern interrupt
cue(9.11, impact(1.8, 55, 0.8), 0.95); cue(9.08, glitch(0.25), 0.4)
cue(9.11, whoosh(0.5, 100, 8000), 0.5)
cue(10.32, impact(1.8, 45, 0.6), 1.0); cue(10.32, pop(250, 0.2), 0.5)
cue(11.4, whoosh(0.5), 0.55)
cue(13.3, whoosh(0.35, 600, 8000), 0.4); cue(14.14, pop(1000), 0.35)
cue(14.5, riser(0.65), 0.35); cue(15.0, whoosh(0.45, 300, 5000), 0.45)
cue(15.5, pop(800), 0.3); cue(16.6, pop(1200), 0.35)
cue(17.45, whoosh(0.4), 0.45)
for i in range(3): cue(18.25 + i * 0.2, whoosh(0.18, 2000, 9000), 0.3, (i - 1) * 0.5)
for i in range(3): cue(18.6 + i * 0.17, whoosh(0.5, 100, 1500), 0.25)
cue(19.0, whoosh(0.35, 500, 6000), 0.4); cue(19.4, whoosh(0.2, 2000, 9000), 0.35)
cue(20.0, whoosh(0.6, 200, 6000), 0.5)
t = 20.25
while t < 21.15:
    cue(t, click(0.025), 0.28, rng.uniform(-0.3, 0.3)); t += rng.uniform(0.045, 0.09)
cue(21.32, pop(700, 0.15), 0.5); cue(21.34, click(), 0.4)
cue(21.48, glitch(0.18), 0.3); cue(21.5, whoosh(0.5, 150, 7000), 0.5)
cue(21.62, impact(1.0, 80, 0.4), 0.45)
cue(23.0, whoosh(0.4), 0.45, 0.3); cue(24.1, whoosh(0.4), 0.45, -0.3); cue(24.2, impact(0.8, 100, 0.3), 0.35)
cue(26.2, whoosh(0.55, 150, 5000), 0.45)
for i in range(5): cue(26.25 + (14 + i * 6) / 30, pop(900 + i * 120, 0.09), 0.25)
cue(27.34, pop(600), 0.3)
cue(28.9, riser(0.9), 0.4)
cue(29.78, impact(2.0, 50, 0.6), 0.9); cue(29.78, chord_hit([69, 73, 76, 81], 2.2), 0.35); cue(29.85, sparkle(1.4), 0.3)
cue(31.8, whoosh(0.5), 0.45)
cue(32.38, impact(0.6, 110, 0.2), 0.5); cue(32.5, pop(400, 0.1), 0.3)
cue(35.2, pop(1300, 0.15), 0.45); cue(35.22, sparkle(1.5), 0.45); cue(35.2, whoosh(0.6, 1000, 9000), 0.3)
cue(36.86, impact(1.2, 70, 0.4), 0.55); cue(36.86, sparkle(1.0), 0.25)
cue(37.82, glitch(0.2), 0.35); cue(37.86, whoosh(0.5), 0.5)
cue(38.54, impact(1.0, 60, 0.3), 0.55)
cue(40.1, glitch(0.35), 0.4); cue(40.82, impact(1.4, 45, 0.7), 0.85)
cue(41.95, whoosh(0.5), 0.5); cue(42.05, impact(1.6, 55, 0.5), 0.6); cue(42.1, sparkle(1.2), 0.3)
cue(42.3, whoosh(0.4, 2000, 9000), 0.25)
cue(42.9, pop(700), 0.35); cue(43.3, pop(900, 0.08), 0.15); cue(43.7, pop(900, 0.08), 0.12)

# ---------------- MUSIC ----------------
M = np.zeros((2, N))
D0 = 9.11; BPM = 124; B = 60 / BPM
# intro pad 0..9.11 (A minor, dark, uncertain)
def pad(ms, d, cutoff=900):
    t = t_(d); x = sum(saw(nt(m), t) + saw(nt(m) * 1.004, t) + saw(nt(m) * 0.997, t) for m in ms)
    x = lp_fast(x, cutoff); a = np.minimum(1, t / 0.8) * np.minimum(1, (d - t) / 0.6)
    return x / np.abs(x).max() * a
add(M, pad([45, 57, 60, 64], 4.6, 700), 0.0, 0.35)
add(M, pad([41, 53, 57, 60], 4.6, 900), 4.5, 0.38)
# heartbeat-like soft pulse intro
for k in range(int(9.0 / (B * 2))):
    add(M, impact(0.4, 50, 0.0), k * B * 2 + 0.2, 0.22)
# progression after drop: Am F C G (one bar each = 4 beats)
prog = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
bass = [45, 41, 48, 43]
def kick():
    t = t_(0.35); f = 50 * (1 + 3 * np.exp(-t * 40))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def hat(op=False):
    d = 0.12 if op else 0.04; t = t_(d)
    return hp_fast(rng.standard_normal(len(t)), 7000) * np.exp(-t * (25 if op else 120))
def snare():
    t = t_(0.25); return (hp_fast(rng.standard_normal(len(t)), 1500) * 0.7 + np.sin(2 * np.pi * 190 * t) * 0.5) * np.exp(-t * 16)
def pluck(m, d=0.22):
    t = t_(d); x = saw(nt(m), t) + 0.5 * saw(nt(m) * 2.003, t)
    return lp_fast(x * np.exp(-t * 14), 4000)
def bassnote(m, d):
    t = t_(d); x = saw(nt(m), t) * 0.6 + np.sin(2 * np.pi * nt(m) * t)
    return lp_fast(x, 400) * np.minimum(1, (d - t) / 0.02)
K, HC, HO, SN = kick(), hat(), hat(True), snare()
def section(t0, t1, drums=True, cutoff=None, gain=1.0):
    nb = int((t1 - t0) / B)
    L = np.zeros((2, int((t1 - t0 + 1) * SR)))
    for b in range(nb):
        tb = b * B; bar = (b // 4) % 4
        if drums:
            add(L, K, tb, 0.9)
            add(L, HO if b % 2 else HC, tb + B / 2, 0.22, 0.3)
            add(L, HC, tb + B / 4, 0.1, -0.3); add(L, HC, tb + 3 * B / 4, 0.1, -0.3)
            if b % 4 in (1, 3): add(L, SN, tb, 0.35)
        # bass offbeat 8ths (pumping)
        add(L, bassnote(bass[bar], B / 2 * 0.9), tb + B / 2, 0.5)
        add(L, bassnote(bass[bar], B / 4), tb, 0.25)
        # arp 16ths
        ch = prog[bar]
        for s in range(4):
            m = ch[(b * 4 + s) % 3] + 12 * ((s // 2) % 2) + 12
            add(L, pluck(m), tb + s * B / 4, 0.16, ((s % 2) * 2 - 1) * 0.5)
        # pad per bar
        if b % 4 == 0:
            add(L, pad(ch, B * 4, 1500), tb, 0.18)
    # sidechain pump
    tt = np.arange(L.shape[1]) / SR
    ph = (tt % B) / B
    pump = 0.55 + 0.45 * np.minimum(1, ph / 0.35)
    L[:, :] *= pump if drums else 1
    if cutoff:
        L[0] = lp_fast(L[0], cutoff); L[1] = lp_fast(L[1], cutoff)
    add(M, L[:, : int((t1 - t0) * SR)], t0, gain)
section(D0, 37.86, True, None, 1.0)
section(37.86, 40.82, False, 1200, 0.9)   # breakdown under "Білмеу — кедергі емес"
section(40.82, 44.2, True, None, 1.0)
# fade end
tt = np.arange(N) / SR
M *= np.clip((44.15 - tt) / 0.5, 0, 1)
M /= np.abs(M).max()
S /= max(1.0, np.abs(S).max())
wr('music.wav', M * 0.9)
wr('sfx.wav', S * 0.9)
print('ok')
