# Бүкіл видеоның (72 с) музыкасы + SFX. 0–8.84 с — бекітілген 1-көрініс фоны (sound1.py нәтижесі) өзгеріссіз.
# Қалғаны — өзіміз синтездеген, авторлық құқықсыз, детерминирленген дыбыстар. Әр оқиға диктор таймкодтарымен синхрон.
# python3 audio/sound_full.py <voice_full.wav 48k stereo> <bed1.npy> <out.wav>
import sys, wave, numpy as np
from scipy.signal import lfilter

SR = 48000
DUR = 2162 / 30
N = int(SR * DUR)
rs = np.random.default_rng(2024)
midi = lambda m: 440 * 2 ** ((m - 69) / 12)

def lp(x, fc):
    fc = np.broadcast_to(np.asarray(fc, dtype=float), x.shape)
    out = np.empty_like(x); z1 = np.zeros(1); z2 = np.zeros(1)
    for i in range(0, len(x), 512):
        a = np.exp(-2 * np.pi * fc[i:i + 512].mean() / SR)
        y1, z1 = lfilter([1 - a], [1, -a], x[i:i + 512], zi=z1)
        out[i:i + 512], z2 = lfilter([1 - a], [1, -a], y1, zi=z2)
    return out
hp = lambda x, fc: x - lp(x, fc)
ts = lambda L: np.arange(int(L * SR)) / SR

mus = np.zeros((N, 2)); sfx = np.zeros((N, 2))
def place(buf, sig, at, g=1.0, pan=0.0):
    i = int(at * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(sig))
    l, r = np.cos((pan + 1) * np.pi / 4) * 1.41, np.sin((pan + 1) * np.pi / 4) * 1.41
    buf[i:j, 0] += sig[: j - i] * g * l; buf[i:j, 1] += sig[: j - i] * g * r

# ---------- дыбыс кітапханасы ----------
def pad(notes, L, cut=1100, g=0.035):
    tt = ts(L); s = np.zeros(len(tt))
    for m in notes:
        for det in (-0.1, 0, 0.11):
            s += (2 * ((tt * midi(m) * 2 ** (det / 12) + rs.random()) % 1) - 1) * (0.5 if m < 50 else 0.3)
    e = np.minimum(1, tt / 0.4) * np.minimum(1, (L - tt) / 0.4)
    return lp(s, cut) * e * g
def bell(m, L=1.0, g=0.07):
    tt = ts(L); f = midi(m)
    return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 9)) * np.exp(-tt * 3.5) * g
def pluck(m, L=0.4, g=0.06):
    tt = ts(L); f = midi(m)
    return lp(2 * ((tt * f) % 1) - 1, 2500) * np.exp(-tt * 9) * g
def kick(g=0.22):
    tt = ts(0.35); return np.sin(2 * np.pi * (50 + 90 * np.exp(-tt * 30)) * tt) * np.exp(-tt * 9) * g
def hat(g=0.045):
    n = int(0.06 * SR); return hp(rs.standard_normal(n), 6000) * np.exp(-np.arange(n) / SR * 70) * g
def clap(g=0.08):
    n = int(0.18 * SR); tt = np.arange(n) / SR
    return lp(hp(rs.standard_normal(n), 900), 4000) * (np.exp(-tt * 25) + 0.5 * np.exp(-((tt - 0.012) * 300) ** 2)) * g
def bass(m, L, g=0.09):
    tt = ts(L); return lp(np.sin(2 * np.pi * midi(m) * tt) + 0.3 * np.sign(np.sin(2 * np.pi * midi(m) * tt)), 500) * np.minimum(1, tt / 0.01) * np.exp(-tt * 2.2) * g
def whoosh(L, f0, f1, g):
    tt = ts(L); p = tt / L; nz = rs.standard_normal(len(tt))
    return lp(hp(nz, f0 + (f1 - f0) * p), 400 + f1 * p * 1.5) * np.sin(np.pi * p) ** 1.5 * g
def pop(g=0.25, f=600):
    tt = ts(0.12); return np.sin(2 * np.pi * (f + 900 * np.exp(-tt * 40)) * tt) * np.exp(-tt * 30) * g
def impact(g=0.35):
    tt = ts(1.1)
    return np.sin(2 * np.pi * (40 + 60 * np.exp(-tt * 12)) * tt) * np.exp(-tt * 3.5) * g + lp(rs.standard_normal(len(tt)), 2000) * np.exp(-tt * 14) * g * 0.45
def ding(m=88, g=0.08):
    return bell(m, 1.4, g) + bell(m + 7, 1.4, g * 0.4)
def riser(L, g=0.09):
    tt = ts(L); p = tt / L
    return hp(rs.standard_normal(len(tt)), 300 + 3000 * p) * p ** 2 * g + np.sin(2 * np.pi * np.cumsum(200 + 900 * p ** 2) / SR) * p ** 2.5 * g * 0.6
def click(g=0.15, f=1500):
    n = int(0.012 * SR); return hp(rs.standard_normal(n) * np.exp(-np.arange(n) / SR * 600), f) * g
def key_click(g=0.12):
    n = int(0.03 * SR); tt = np.arange(n) / SR
    return lp(hp(rs.standard_normal(n), 2000), 6000) * np.exp(-tt * 180) * g + np.sin(2 * np.pi * 180 * tt) * np.exp(-tt * 120) * g * 0.6
def beep(f, L=0.07, g=0.02):
    tt = ts(L); return lp(np.sign(np.sin(2 * np.pi * f * tt)), 3000) * np.minimum(1, (L - tt) / 0.01) * g
def murmur(L, g):
    tt = ts(L); nz = lp(hp(rs.standard_normal(len(tt)), 250), 1200)
    am = 0.6 + 0.4 * np.sin(2 * np.pi * 3.1 * tt) * np.sin(2 * np.pi * 1.7 * tt + 1)
    return nz * am * np.minimum(1, tt / 0.3) * np.minimum(1, (L - tt) / 0.4) * g
def tick(g=0.08):
    n = int(0.02 * SR); tt = np.arange(n) / SR
    return hp(rs.standard_normal(n), 3000) * np.exp(-tt * 400) * g + np.sin(2 * np.pi * 2200 * tt) * np.exp(-tt * 300) * g * 0.5
def heartbeat(g=0.25):
    tt = ts(0.5)
    def thump(d): x = np.clip(tt - d, 0, None); return np.sin(2 * np.pi * 55 * x) * np.exp(-x * 18) * (tt >= d)
    return (thump(0) + 0.7 * thump(0.16)) * g
def shutter(g=0.12):
    return np.concatenate([click(g, 2500), np.zeros(int(0.045 * SR)), click(g * 0.8, 1800)])
def glitch(L=0.25, g=0.05):
    tt = ts(L); s = np.sign(np.sin(2 * np.pi * (300 + 2000 * (np.floor(tt * 40) % 5)) * tt))
    return s * (np.floor(tt * 30) % 2) * g

# ---------- МУЗЫКА (8.84-тен) ----------
# Am → F → C → G прогрессиясы, ортасы динамикалық, финал — мотивациялық
PROG = [[45, 57, 60, 64], [41, 57, 60, 65], [48, 55, 60, 64], [43, 55, 59, 62]]
BEAT = 0.5
def section(a, b, density, padg=0.03, cut=1300, bassg=0.09, arp=True, arp_oct=12, hats=True, claps=True):
    x = a; bi = 0
    while x < b - 0.05:
        ch = PROG[(bi // 4) % 4]
        if bi % 4 == 0:
            place(mus, pad(ch, min(4 * BEAT, b - x) + 0.4, cut, padg), x)
            place(mus, bass(ch[0] - 12 + 12, 4 * BEAT, bassg * 0.8), x)
        if density >= 1: place(mus, kick(0.2), x)
        if density >= 2 and hats: place(mus, hat(), x + BEAT / 2, pan=0.3)
        if density >= 2 and claps and bi % 2 == 1: place(mus, clap(), x, pan=-0.1)
        if arp:
            for k in range(2):
                m = ch[1 + (bi * 2 + k) % 3] + arp_oct
                place(mus, pluck(m, 0.35, 0.045), x + k * BEAT / 2, pan=0.4 * np.sin(bi + k))
        x += BEAT; bi += 1

section(8.84, 19.93, 1, padg=0.03, cut=1100, claps=False)            # 2: идея — жеңіл ырғақ
section(19.93, 29.56, 2, padg=0.028, cut=1400)                      # 3: ELIZA — қызықты
# 4: шахмат — шиеленіс: тек пад + бас, ырғақ сирек
place(mus, pad([40, 52, 55, 59], 6.3, 700, 0.04), 29.56)
for x in np.arange(29.56, 35.6, 1.0): place(mus, bass(28 + 12, 0.9, 0.11), x)
section(36.23, 41.24, 2, padg=0.03, cut=1800, arp_oct=24)           # 5: цифрлық
section(41.24, 46.24, 2, padg=0.035, cut=2000)                      # 6: ChatGPT — үлкейеді
section(46.24, 52.3, 2, padg=0.032, cut=1800)                       # 7: құрылғылар
section(52.3, 57.96, 2, padg=0.035, cut=2200, arp_oct=24)           # 8: студия — ең динамикалық
# 9: «Ал енді ең қызығы…» — музыка тынады, тек төмен пад + riser; reveal — swell; CTA — мотивациялық финал
place(mus, pad([45, 52, 60], 2.4, 500, 0.022), 57.96)
place(mus, riser(2.2, 0.07), 58.0)
place(mus, pad([41, 53, 57, 60, 64], 5.6, 1600, 0.045), 60.2)       # reveal swell
for i, x in enumerate(np.arange(60.2, 66.4, 0.25)):
    m = [72, 76, 79, 84, 79, 76][i % 6] + (0 if x < 63 else 2)
    place(mus, bell(m, 0.9, 0.035), x, pan=0.5 * np.sin(i))
section(66.5, 68.3, 1, padg=0.03, cut=1500, claps=False)
place(mus, riser(1.0, 0.06), 67.3)
# CTA финалы: C – G – Am – F, толық ырғақ, соңғы аккорд
CPROG = [[48, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 60, 65, 69]]
x = 68.3; bi = 0
while x < DUR - 0.6:
    ch = CPROG[(bi // 2) % 4]
    if bi % 2 == 0:
        place(mus, pad(ch, 2 * BEAT + 0.3, 2400, 0.04), x); place(mus, bass(ch[0], 2 * BEAT, 0.1), x)
    place(mus, kick(0.22), x); place(mus, hat(), x + BEAT / 2, pan=0.3)
    if bi % 2: place(mus, clap(0.09), x)
    place(mus, pluck(ch[1 + bi % 3] + 12, 0.35, 0.05), x, pan=0.3); place(mus, pluck(ch[1 + (bi + 1) % 3] + 12, 0.35, 0.04), x + BEAT / 2, pan=-0.3)
    x += BEAT; bi += 1
place(mus, pad([48, 60, 64, 67, 72], DUR - 71.0, 3000, 0.05), 71.0)

# ---------- SFX ----------
# сахна ауысулары
place(sfx, impact(0.25), 8.84); place(sfx, whoosh(0.5, 400, 4000, 0.6), 19.7)
place(sfx, impact(0.3) * 0.7, 29.56); place(sfx, whoosh(0.5, 400, 4000, 0.6), 41.0)
place(sfx, whoosh(0.8, 200, 2500, 0.45), 45.9); place(sfx, whoosh(0.5, 400, 4000, 0.6), 52.05)
# 2-көрініс: қағаз сыбдыры, бор, идея, тісті доңғалақ, «жасанды интеллект»
place(sfx, impact(0.3), 8.92)                                         # «1956»
place(sfx, murmur(3.0, 0.035), 9.0)
for x in np.arange(9.6, 12.4, 0.18): place(sfx, click(0.07, 2500), x + rs.uniform(0, 0.05), pan=-0.4)
place(sfx, ding(88, 0.09), 12.5); place(sfx, pop(0.22), 12.5)       # идея шамы
place(sfx, pop(0.2, 500), 13.6)                                     # ой бұлты
tt = ts(2.0); gear = lp(np.sign(np.sin(2 * np.pi * 14 * tt)) * rs.standard_normal(len(tt)), 2500) * 0.03
place(sfx, gear, 13.7, pan=0.3)
place(sfx, riser(0.7, 0.06), 16.0); place(sfx, impact(0.22), 16.7)   # «жасанды интеллект»
for x in np.arange(16.6, 18.2, 0.16): place(sfx, click(0.07, 2500), x, pan=-0.2)
place(sfx, whoosh(0.4, 600, 3000, 0.25), 18.2)                      # эллипс
# 3-көрініс: CRT гуілі, теру, хабарламалар, адамдардың таңдануы
tt = ts(9.5); place(sfx, (np.sin(2 * np.pi * 60 * tt) * 0.012 + hp(rs.standard_normal(len(tt)), 9000) * 0.004), 20.0)
place(sfx, impact(0.28), 20.02)                                     # «1966»
for at in (21.0, 24.0, 27.0):
    for x in np.arange(at, at + 0.9, 0.085): place(sfx, key_click(0.12), x + rs.uniform(0, 0.02), pan=-0.2)
for at in (21.15, 22.75, 24.15, 25.55, 27.15, 28.35): place(sfx, pop(0.2, 700), at, pan=0.2)
for at in (22.6, 25.4, 28.2):
    for k in range(3): place(sfx, beep(1200 + k * 200, 0.05, 0.015), at + k * 0.07)
place(sfx, impact(0.22), 23.42)                                     # «ELIZA»
place(sfx, murmur(3.4, 0.05), 25.6)                                 # басқалар жиналады
for x in np.arange(25.6, 27.4, 0.42): place(sfx, click(0.05, 400), x, pan=0.5)  # аяқ дыбысы
# 4-көрініс: сағат тықылы (жылдамдайды), фигуралар, жүрек, impact, фотоаппарат
place(sfx, impact(0.28), 29.58); place(sfx, murmur(6.5, 0.03), 29.6)
x = 29.7; step = 0.5
while x < 35.7:
    place(sfx, tick(0.09), x, pan=0.4); x += step; step = max(0.22, step * 0.96)
place(sfx, click(0.25, 500), 33.2); place(sfx, click(0.3, 400), 33.9)  # ферзь көтеріліп, қойылады
for x in np.arange(34.0, 35.7, 0.55): place(sfx, heartbeat(0.22), x)
place(sfx, impact(0.5), 35.75); place(sfx, click(0.3, 300), 35.75)   # «жеңді», патша құлайды
place(sfx, murmur(1.0, 0.12), 35.8)
for i, x in enumerate(np.arange(35.8, 36.25, 0.11)): place(sfx, shutter(0.12), x, pan=0.6 * (-1) ** i)
for x in np.arange(29.8, 35.6, 1.7): place(sfx, shutter(0.06), x, pan=-0.6)
# 5-көрініс: цифрлық кеңістік
place(sfx, glitch(0.22, 0.04), 36.23); place(sfx, impact(0.25), 36.3)
tt = ts(4.9); place(sfx, lp(rs.standard_normal(len(tt)), 3000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.8 * tt)) * 0.012, 36.3)
for at in (37.4, 38.6, 39.8):
    place(sfx, whoosh(0.35, 500, 3000, 0.3), at - 0.1)
    for k in range(5): place(sfx, beep(1500 + 150 * k, 0.04, 0.012), at + 0.15 + k * 0.1)
    place(sfx, ding(91, 0.05), at + 0.75)
# 6-көрініс: қала, телефон, жарықтар, Жер
tt = ts(3.4); place(sfx, lp(rs.standard_normal(len(tt)), 600) * 0.05 * np.minimum(1, tt / 0.3) * np.minimum(1, (3.4 - tt) / 0.3), 41.24)
place(sfx, impact(0.26), 41.72)
for x in np.arange(41.8, 42.8, 0.1): place(sfx, key_click(0.06), x, pan=0.1)
place(sfx, pop(0.2, 800), 42.9)
for i, x in enumerate(np.arange(43.4, 44.8, 0.12)): place(sfx, bell(84 + (i % 5) * 2, 0.4, 0.02), x, pan=0.6 * np.sin(i))
place(sfx, riser(0.6, 0.05), 44.0); place(sfx, impact(0.35), 44.76)  # «әлемді»
for i, x in enumerate(np.arange(45.0, 46.1, 0.2)): place(sfx, beep(900 + 100 * i, 0.05, 0.012), x, pan=0.5 * (-1) ** i)
# 7-көрініс: әр морфингке whoosh + pop, соңында «дің»
place(sfx, impact(0.25), 46.3)
for at in (48.1, 48.75, 49.35, 49.95, 50.55):
    place(sfx, whoosh(0.3, 500, 4000, 0.35), at - 0.18); place(sfx, pop(0.22, 700), at)
place(sfx, pop(0.2, 600), 50.95); place(sfx, pop(0.2, 750), 51.35); place(sfx, ding(93, 0.08), 51.4)
# 8-көрініс: пернетақта, панельдер
for x in np.arange(52.45, 53.6, 0.09): place(sfx, key_click(0.08), x + rs.uniform(0, 0.02), pan=-0.3)
for at in (53.6, 54.6, 55.7, 56.7): place(sfx, pop(0.26, 650), at, pan=0.3 * np.sin(at)); place(sfx, whoosh(0.3, 600, 3500, 0.2), at - 0.15)
place(sfx, pop(0.15, 900), 54.1); place(sfx, pop(0.18, 500), 55.1)
for i, x in enumerate(np.arange(56.2, 57.4, 0.15)): place(sfx, click(0.05, 1200), x)  # ғимараттар өседі
# 9-көрініс: интрига, reveal, аралдар, бұрылу, CTA
place(sfx, impact(0.2), 58.0)
for x in np.arange(58.3, 59.5, 0.09): place(sfx, key_click(0.05), x)
place(sfx, impact(0.3), 60.25); place(sfx, whoosh(1.2, 150, 1500, 0.3), 60.3)
for at in (61.0, 61.6, 62.3, 62.9, 63.5): place(sfx, pop(0.22, 550), at, pan=0.5 * np.sin(at * 3)); place(sfx, bell(86, 0.8, 0.03), at + 0.05)
place(sfx, impact(0.25), 63.5)                                      # «бәрін ЖИ жасады / CLAUDE»
place(sfx, whoosh(0.5, 300, 2500, 0.35), 66.4)                      # кейіпкер бұрылады
place(sfx, impact(0.32), 68.36)                                     # КОММЕНТКЕ
place(sfx, impact(0.5), 69.26); place(sfx, riser(0.3, 0.05), 68.96) # АНИМАЦИЯ
for i in range(8): place(sfx, pop(0.13, 500 + i * 70), 69.26 + i * 0.045, pan=-0.5 + i * 0.14)
place(sfx, ding(91, 0.08), 69.6)
place(sfx, pop(0.25, 600), 70.0)                                    # ДЕП ЖАЗ
for at in (69.0, 69.6, 70.3): place(sfx, ding(96, 0.04), at, pan=0.4)  # хабарламалар
place(sfx, pop(0.25, 700), 70.6)                                    # САҒАН ДА ҮЙРЕТЕМ

# ---------- араластыру ----------
def readwav(p):
    w = wave.open(p); n = w.getnframes(); ch = w.getnchannels()
    a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float64) / 32768
    return a.reshape(-1, ch) if ch > 1 else np.repeat(a[:, None], 2, 1)
voice = readwav(sys.argv[1])[:N]
if len(voice) < N: voice = np.vstack([voice, np.zeros((N - len(voice), 2))])
lev = np.abs(voice).mean(1); a = np.exp(-1 / (0.12 * SR)); ev = lfilter([1 - a], [1, -a], lev)
d = np.clip(ev / (ev.max() * 0.25), 0, 1)
bed = mus * (1 - 0.55 * d)[:, None] + sfx * (1 - 0.3 * d)[:, None]
# 8.84-тен кейінгі бөлік: 1-көріністегідей деңгей (дауыстан ≈14 дБ төмен)
i0 = int(8.84 * SR)
vr = np.sqrt((voice[i0:] ** 2).mean()); br = np.sqrt((bed[i0:] ** 2).mean())
bed[i0:] *= vr * 10 ** (-14 / 20) / br
bed1 = np.load(sys.argv[2]).astype(np.float64)
bed[:i0] = bed1[:i0]
# 8.84-те жұмсақ өту (50 мс)
fl = int(0.05 * SR); bed[i0:i0 + fl] *= np.linspace(0, 1, fl)[:, None]
mix = voice + bed
mix[-int(0.25 * SR):] *= np.linspace(1, 0, int(0.25 * SR))[:, None] ** 0.5
pk = np.abs(mix).max()
if pk > 0.97: mix *= 0.97 / pk
print('peak', pk)
out = wave.open(sys.argv[3], 'w'); out.setnchannels(2); out.setsampwidth(2); out.setframerate(SR)
out.writeframes((mix * 32767).astype(np.int16).tobytes()); out.close()
