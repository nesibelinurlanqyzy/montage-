# 1-көрініс (0–8.84 с) үшін өзіміз синтездеген музыка + SFX (авторлық құқықсыз, детерминирленген).
# Диктор дауысы өзгермейді: тек кесіліп, үстіне фон қосылады (дауыс шыққанда фон бәсеңдейді).
# python3 audio/sound1.py <voice.wav 48k stereo> <out.wav>
import sys, numpy as np, wave

SR = 48000
DUR = 8.84
N = int(SR * DUR)
t = np.arange(N) / SR
rs = np.random.default_rng(1950)

def env(a, d, s, r, length):
    n = int(length * SR); e = np.ones(n) * s
    na, nd, nr = int(a * SR), int(d * SR), int(r * SR)
    e[:na] = np.linspace(0, 1, na) if na else e[:na]
    e[na:na + nd] = np.linspace(1, s, nd)[: max(0, min(nd, n - na))]
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def place(buf, sig, at, gain=1.0, pan=0.0):
    i = int(at * SR); j = min(N, i + len(sig))
    if i >= N: return
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:j, 0] += sig[: j - i] * gain * l * 1.41
    buf[i:j, 1] += sig[: j - i] * gain * r * 1.41

def lowpass(x, fc):
    a = np.exp(-2 * np.pi * fc / SR); y = np.empty_like(x); acc = 0.0
    for k in range(len(x)):
        acc = (1 - a) * x[k] + a * acc; y[k] = acc
    return y

def lp_fast(x, fc):  # 2 рет бір полюсті төменгі жиілік фильтрі; fc уақыт бойы өзгере алады (бөліктермен)
    from scipy.signal import lfilter
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    out = np.empty_like(x); z1 = np.zeros(1); z2 = np.zeros(1)
    B = 512
    for i in range(0, len(x), B):
        a = np.exp(-2 * np.pi * fc[i:i + B].mean() / SR)
        y1, z1 = lfilter([1 - a], [1, -a], x[i:i + B], zi=z1)
        out[i:i + B], z2 = lfilter([1 - a], [1, -a], y1, zi=z2)
    return out

def hp_fast(x, fc):
    return x - lp_fast(x, fc)

mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

# ---- 1. Жұмбақ пад: Am(add9) → F(maj7) → Dm9 → E, жұмсақ детюн-ара ----
chords = [(0.0, [45, 52, 60, 64, 71]), (2.2, [41, 48, 57, 64, 69]), (4.45, [38, 50, 57, 60, 65]), (6.65, [40, 52, 56, 59, 64])]
for ci, (st, notes) in enumerate(chords):
    en = chords[ci + 1][0] if ci + 1 < len(chords) else DUR
    L = en - st + 0.6
    n = int(L * SR); tt = np.arange(n) / SR
    sig = np.zeros(n)
    for m in notes:
        f = midi(m)
        for det in (-0.12, 0.0, 0.13):
            ph = rs.random() * 6.28
            saw = 2 * ((tt * f * 2 ** (det / 12) + ph / 6.28) % 1) - 1
            sig += saw * (0.5 if m < 50 else 0.32)
    sig = lp_fast(sig, 900 + 500 * (ci / 3))
    e = np.minimum(1, tt / 0.6) * np.minimum(1, (L - tt) / 0.6)
    place(mus, sig * e * 0.035, st, pan=0)

# ---- 2. Музыкалық қорап арпеджиосы (жұмбақ, қызықты) ----
arp = [69, 72, 76, 79, 76, 72, 71, 76]
step = 0.36
k = 0; x = 0.25
while x < DUR - 0.2:
    ch = [c for c in chords if c[0] <= x][-1][1]
    m = ch[(k % 4) + 1] + 12
    f = midi(m); n = int(1.2 * SR); tt = np.arange(n) / SR
    bell = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 9)) * np.exp(-tt * 3.2)
    place(mus, bell * 0.07 * (0.6 if x < 4.45 else 0.8), x, pan=0.35 * np.sin(k * 1.3))
    k += 1; x += step if x < 4.45 else step / 2

# ---- 3. Зертханада ырғақ: жұмсақ kick + hi-hat (4.45-тен) ----
bpm_step = 0.36
x = 4.45
while x < DUR - 0.1:
    n = int(0.35 * SR); tt = np.arange(n) / SR
    kick = np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9)
    place(mus, kick * 0.22, x)
    hh = hp_fast(rs.standard_normal(int(0.06 * SR)), 6000) * np.exp(-np.arange(int(0.06 * SR)) / SR * 70)
    place(mus, hh * 0.05, x + bpm_step / 2, pan=0.3)
    x += bpm_step

# ---- 4. Cinematic riser 7.2 → 8.84 ----
n = int(1.64 * SR); tt = np.arange(n) / SR; p = tt / tt[-1]
noise = rs.standard_normal(n)
rise = hp_fast(noise, 300 + 3000 * p) * p ** 2 * 0.09
sweep = np.sin(2 * np.pi * np.cumsum(200 + 900 * p ** 2) / SR) * p ** 2.5 * 0.05
place(mus, rise + sweep, 7.2)

# ---- SFX ----
# a) бұлттан құлдилау whoosh (0.0) және терезеге кіру whoosh (4.0–4.45)
def whoosh(L, f0, f1, g):
    n = int(L * SR); tt = np.arange(n) / SR; p = tt / L
    nz = rs.standard_normal(n)
    band = lp_fast(hp_fast(nz, f0 + (f1 - f0) * p), 400 + (f1) * p * 1.5)
    shape = np.sin(np.pi * p) ** 1.5
    return band * shape * g
place(sfx, whoosh(1.3, 200, 1800, 0.5), 0.0, pan=-0.3)
place(sfx, whoosh(0.75, 300, 3500, 0.7), 3.85)
# жарық жарқылы — «шшш-дің» (4.45)
n = int(1.4 * SR); tt = np.arange(n) / SR
shim = sum(np.sin(2 * np.pi * f * tt) for f in (1318.5, 1975.5, 2637)) * np.exp(-tt * 2.5) * 0.05
place(sfx, shim, 4.42)
# б) қала атмосферасы 0–4.45: жел + алыс гу-гу
n = int(4.7 * SR); tt = np.arange(n) / SR
city = lp_fast(rs.standard_normal(n), 500) * 0.35 + lp_fast(rs.standard_normal(n), 120) * 0.6
city *= np.minimum(1, tt / 0.5) * np.minimum(1, (4.7 - tt) / 0.4)
place(sfx, city * 0.25, 0.0)
# в) ретро көлік гудогы (екі тонды) ~1.95 с
def honk(L, fs, g):
    n = int(L * SR); tt = np.arange(n) / SR
    s = sum(np.sign(np.sin(2 * np.pi * f * tt)) for f in fs)
    return lp_fast(s, 1800) * np.minimum(1, tt / 0.02) * np.minimum(1, (L - tt) / 0.05) * g
place(sfx, honk(0.28, (392, 494), 0.06), 1.95, pan=0.5)
place(sfx, honk(0.22, (392, 494), 0.05), 2.32, pan=0.5)
# г) мотор гуілі — өтіп бара жатқан көлік (doppler) 2.4–3.6
n = int(1.2 * SR); tt = np.arange(n) / SR; p = tt / 1.2
f = 55 * (1.15 - 0.3 * p)
eng = lp_fast(np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) + 0.4 * rs.standard_normal(n), 400) * np.sin(np.pi * p) ** 2 * 0.08
place(sfx, eng, 2.4, pan=-0.4)
# д) құстар 0.4–3
for i, at in enumerate([0.5, 0.75, 1.3, 2.6, 2.8]):
    n = int(0.12 * SR); tt = np.arange(n) / SR
    ch = np.sin(2 * np.pi * np.cumsum(3200 + 1800 * np.sin(tt * 90)) / SR) * np.sin(np.pi * tt / 0.12) * 0.025
    place(sfx, ch, at, pan=0.6 - i * 0.3)
# е) зертхана: ескі компьютер шылдыры (реле тықылы, бип, гум) 4.45–8.84
n = int(4.4 * SR); tt = np.arange(n) / SR
hum = (np.sin(2 * np.pi * 60 * tt) + 0.5 * np.sin(2 * np.pi * 120 * tt)) * 0.02 * np.minimum(1, tt / 0.3)
place(sfx, hum, 4.45)
x = 4.5
while x < DUR - 0.1:
    m = int(0.012 * SR); click = rs.standard_normal(m) * np.exp(-np.arange(m) / SR * 600)
    place(sfx, hp_fast(click, 1500) * 0.18, x, pan=rs.uniform(-0.7, 0.7))
    x += rs.uniform(0.05, 0.22)
for i, at in enumerate(np.arange(4.7, DUR - 0.2, 0.55)):
    m = int(0.07 * SR); tt2 = np.arange(m) / SR
    f = [880, 1175, 988, 1320][i % 4]
    bp = np.sign(np.sin(2 * np.pi * f * tt2)) * np.minimum(1, (0.07 - tt2) / 0.01) * 0.02
    place(sfx, lp_fast(bp, 3000), at, pan=0.4 * ((-1) ** i))
# ж) таспа жетегінің айналуы
n = int(4.3 * SR); tt = np.arange(n) / SR
tape = lp_fast(rs.standard_normal(n), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 3 * tt)) * 0.03
place(sfx, tape, 4.5, pan=-0.3)
# з) «АДАМ / КОМПЬЮТЕР» белгілері — pop (7.2, 7.5) және «≈167 м²» — impact (7.45)
def pop(g):
    m = int(0.12 * SR); tt2 = np.arange(m) / SR
    return np.sin(2 * np.pi * (600 + 900 * np.exp(-tt2 * 40)) * tt2) * np.exp(-tt2 * 30) * g
place(sfx, pop(0.25), 7.2, pan=0.4); place(sfx, pop(0.25), 7.5)
m = int(0.9 * SR); tt2 = np.arange(m) / SR
impact = np.sin(2 * np.pi * (40 + 60 * np.exp(-tt2 * 12)) * tt2) * np.exp(-tt2 * 4) * 0.35 + lp_fast(rs.standard_normal(m), 2000) * np.exp(-tt2 * 14) * 0.15
place(sfx, impact, 7.45)
# и) «1950 ЖЫЛДАР» тақырыбы — жұмсақ impact (0.25)
place(sfx, impact * 0.6, 0.25)
# к) соңғы whoosh — келесі көрініске (8.6)
place(sfx, whoosh(0.5, 400, 4000, 0.6), 8.45)

# ---- Дауыс + ducking ----
def readwav(p):
    w = wave.open(p); n = w.getnframes(); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768
    return a.reshape(-1, ch) if ch > 1 else np.repeat(a[:, None], 2, 1)
voice = readwav(sys.argv[1])[:N]
if len(voice) < N: voice = np.vstack([voice, np.zeros((N - len(voice), 2))])
lev = np.abs(voice).mean(1)
from scipy.signal import lfilter
a = np.exp(-1 / (0.12 * SR)); envv = lfilter([1 - a], [1, -a], lev)
duck = 1 - 0.55 * np.clip(envv / (envv.max() * 0.25), 0, 1)
bed = mus * duck[:, None] + sfx * (1 - 0.3 * np.clip(envv / (envv.max() * 0.25), 0, 1))[:, None]
# фонды дауыстан шамамен 14–16 дБ төмен ұстаймыз
vr = np.sqrt((voice ** 2).mean()); br = np.sqrt((bed ** 2).mean())
bed *= (vr * 10 ** (-14 / 20)) / br
mix = voice + bed
mix[-int(0.08 * SR):] *= np.linspace(1, 0, int(0.08 * SR))[:, None]
pk = np.abs(mix).max()
if pk > 0.97: mix *= 0.97 / pk
print('voice rms', vr, 'bed rms', np.sqrt((bed ** 2).mean()), 'peak', np.abs(mix).max())
out = wave.open(sys.argv[2], 'w'); out.setnchannels(2); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((mix * 32767).astype(np.int16).tobytes()); out.close()
np.save(sys.argv[2] + '.bed.npy', bed.astype(np.float32))
