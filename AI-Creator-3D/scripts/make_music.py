"""Procedural cinematic electronic score, 20 s, 120 BPM, synced to the 4-second scenes.
Writes public/music.wav (48 kHz stereo). Needs numpy + scipy:  pip install numpy scipy
"""
import os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
from scipy.io import wavfile

SR = 48000
DUR = 20.0
N = int(SR * DUR)
T = np.arange(N) / SR
rs = np.random.default_rng(11)
BEAT = 0.5  # 120 BPM


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def lp(x, f, order=2):
    return sosfilt(butter(order, f, 'low', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return sosfilt(butter(order, f, 'high', fs=SR, output='sos'), x)


def bp(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], 'band', fs=SR, output='sos'), x)


def saw(f, t, ph=0.0):
    return 2 * ((f * t + ph) % 1.0) - 1


def env_ar(n, a, r):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)


L = np.zeros(N)
R = np.zeros(N)
send_L = np.zeros(N)  # reverb send
send_R = np.zeros(N)


def add(sig, start, gain=1.0, pan=0.0, rev=0.0):
    i0 = int(start * SR)
    if i0 >= N:
        return
    sig = sig[: N - i0]
    gl = gain * np.sqrt(0.5 * (1 - pan))
    gr = gain * np.sqrt(0.5 * (1 + pan))
    L[i0:i0 + len(sig)] += sig * gl
    R[i0:i0 + len(sig)] += sig * gr
    send_L[i0:i0 + len(sig)] += sig * gl * rev
    send_R[i0:i0 + len(sig)] += sig * gr * rev


# ---------- pads: one chord per scene ----------
CHORDS = [
    (0, [45, 52, 57, 60, 64], 380),      # Am   - the crowd
    (4, [41, 48, 57, 60, 65], 650),      # F    - the choice
    (8, [48, 55, 60, 64, 67], 1000),     # C    - the decision
    (12, [43, 50, 55, 59, 62, 66], 1700),  # G(add#11) - the AI world
    (16, [41, 48, 64, 67, 69, 72], 3600),  # Fmaj7(9) - the reveal
]
for k, (start, notes, cut) in enumerate(CHORDS):
    dur = 4.6 if k < 4 else 4.0
    n = int(dur * SR)
    t = np.arange(n) / SR
    for side, sgn in ((0, -1), (1, 1)):
        s = np.zeros(n)
        for m in notes:
            for d in (-0.09, 0.0, 0.08):
                s += saw(hz(m) * 2 ** (sgn * d / 12 * 0.6), t, rs.random())
        s = lp(s, cut, 2) / (len(notes) * 3)
        fade_in = np.minimum(1, t / (0.6 if k else 1.5))
        fade_out = np.clip((dur - t) / 0.6, 0, 1) if k < 4 else np.clip((dur - t) / 1.6, 0, 1)
        s *= fade_in * fade_out
        # gentle sidechain pump from scene 2 on
        if k >= 1:
            ph = ((t + start) % BEAT) / BEAT
            s *= 1 - (0.35 if k < 4 else 0.25) * np.exp(-ph * 7)
        g = 0.55 if k < 4 else 0.7
        add(s, start, g, pan=0.6 * sgn, rev=0.5)

# ---------- sub bass ----------
for k, (start, notes, _) in enumerate(CHORDS):
    dur = 4.0
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = hz(notes[0] - 12)
    s = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)
    ph = ((t + start) % BEAT) / BEAT
    pump = 1 - 0.7 * np.exp(-ph * 6) if k >= 1 else 0.6 + 0.4 * np.sin(np.pi * t / dur)
    s *= pump * np.minimum(1, t / 0.05) * np.clip((dur - t) / 0.05, 0, 1)
    add(s, start, 0.32 if k < 4 else 0.38)

# ---------- percussion ----------
def kick(gain=1.0):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    f = 42 + 110 * np.exp(-t * 28)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) * np.exp(-t * 6.5)
    click = hp(rs.standard_normal(n), 2500) * np.exp(-t * 300) * 0.3
    return (s + click) * gain


def hat(gain=1.0, dec=40):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    return hp(rs.standard_normal(n), 7000, 4) * np.exp(-t * dec) * gain


def tick():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return bp(rs.standard_normal(n), 900, 3000) * np.exp(-t * 90)


# footsteps-like ticks in scene 1-2 (walking rhythm)
for i in range(int(8 / BEAT)):
    add(tick(), i * BEAT, 0.18 if i % 2 else 0.25, pan=-0.3 if i % 2 else 0.3, rev=0.4)
# heartbeat kick in scene 3, four-on-the-floor in scene 4
for i in range(int(4 / BEAT)):
    t0 = 8 + i * BEAT
    if i % 2 == 0:
        add(kick(0.55), t0, rev=0.15)
for i in range(int(4 / BEAT)):
    t0 = 12 + i * BEAT
    add(kick(0.75), t0, rev=0.1)
    add(hat(0.22), t0 + BEAT / 2, pan=0.25)
    for j in range(4):
        add(hat(0.07, 70), t0 + j * BEAT / 4, pan=-0.3)
# reveal groove (lighter)
for i in range(int(3.5 / BEAT)):
    t0 = 16 + i * BEAT
    if i % 2 == 0:
        add(kick(0.5), t0, rev=0.2)
    add(hat(0.12), t0 + BEAT / 2, pan=0.2, rev=0.3)

# ---------- arpeggio ----------
def pluck(m, dur=0.22, cut=2600):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = saw(hz(m), t) + 0.5 * saw(hz(m) * 1.004, t, 0.3)
    s = lp(s, cut, 2)
    return s * env_ar(n, 0.003, 0.09)


ARP = {12: [67, 74, 79, 74, 71, 74, 78, 74], 16: [72, 76, 79, 84, 79, 76, 81, 76]}
for start, seq in ARP.items():
    steps = int(4 / (BEAT / 4))
    for i in range(steps):
        t0 = start + i * BEAT / 4
        if t0 > 19.4:
            break
        g = 0.16 if start == 12 else 0.12
        add(pluck(seq[i % len(seq)], cut=2200 if start == 12 else 3400), t0, g, pan=0.45 * np.sin(i * 0.9), rev=0.45)
# scene 2 / 3: sparse high plucks announcing the neon path
for t0, m in [(4.0, 76), (4.75, 79), (5.5, 81), (6.5, 84), (8.0, 76), (9.0, 79), (10.0, 83), (11.0, 84)]:
    add(pluck(m, 0.6, 3000), t0, 0.1, pan=0.5, rev=0.8)

# ---------- risers & impacts ----------
def riser(dur, gain):
    n = int(dur * SR)
    t = np.arange(n) / SR
    noise = rs.standard_normal(n)
    out = np.zeros(n)
    bands = [(300, 700), (600, 1400), (1200, 2800), (2400, 5600), (4800, 11000)]
    for k, (lo, hi) in enumerate(bands):
        c = (k + 0.5) / len(bands)
        w = np.exp(-((t / dur - c) / 0.22) ** 2)
        out += bp(noise, lo, hi) * w
    sweep = np.sin(2 * np.pi * np.cumsum(200 + 1800 * (t / dur) ** 2) / SR) * 0.15
    return (out + sweep) * (t / dur) ** 2 * gain


def impact(gain, tail=1.6):
    n = int(tail * SR)
    t = np.arange(n) / SR
    f = 30 + 60 * np.exp(-t * 9)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / (tail / 3))
    burst = lp(rs.standard_normal(n), 3000) * np.exp(-t * 9) * 0.5
    return (boom + burst) * gain


for t0, d, g in [(2.6, 1.4, 0.18), (6.6, 1.4, 0.2), (10.6, 1.4, 0.22), (13.8, 2.2, 0.35)]:
    add(riser(d, g), t0, pan=0.0, rev=0.6)
for t0, g in [(4, 0.35), (8, 0.45), (12, 0.5)]:
    add(impact(g, 1.4), t0, rev=0.6)
add(impact(0.95, 2.6), 16.0, rev=0.9)
# shimmering bell on the title
for m, d in [(84, 0.0), (88, 0.12), (91, 0.24), (96, 0.36)]:
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    s = (np.sin(2 * np.pi * hz(m) * t) + 0.3 * np.sin(2 * np.pi * hz(m) * 2.01 * t)) * np.exp(-t * 1.6)
    add(s, 16.95 + d, 0.06, pan=0.4 * np.sin(m), rev=1.0)

# ---------- reverb ----------
ir_n = int(2.8 * SR)
ti = np.arange(ir_n) / SR
irL = rs.standard_normal(ir_n) * np.exp(-ti / 0.75)
irR = rs.standard_normal(ir_n) * np.exp(-ti / 0.75)
irL = lp(irL, 6000)
irR = lp(irR, 6000)
irL /= np.sqrt(np.sum(irL ** 2))
irR /= np.sqrt(np.sum(irR ** 2))
L += fftconvolve(send_L, irL)[:N] * 0.6
R += fftconvolve(send_R, irR)[:N] * 0.6

# ---------- master ----------
mix = np.stack([L, R], axis=1)
mix = hp(mix.T, 28).T
mix /= np.max(np.abs(mix)) + 1e-9
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
fade = np.clip((DUR - T) / 0.8, 0, 1)
fade_in = np.clip(T / 0.3, 0, 1)
mix *= (fade * fade_in)[:, None]
mix *= 10 ** (-1.0 / 20) / (np.max(np.abs(mix)) + 1e-9)
out = os.path.join(os.path.dirname(__file__), '..', 'public', 'music.wav')
wavfile.write(out, SR, (mix * 32767).astype(np.int16))
print('wrote', os.path.abspath(out))
