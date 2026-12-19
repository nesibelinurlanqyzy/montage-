#!/usr/bin/env python3
"""Procedural 3D voxel snowman — assembly animation in falling snow.

2160x3840 (9:16), 30 fps, 20 s = 600 frames, Instagram Reels safe zone.
Everything is real 3D geometry built from cubes: three lumpy snow balls,
coal eyes, smile and buttons, a carrot nose, a striped knitted scarf, a
tilted top hat with snow on it, twig arms (one waves), snowy firs and a
snow field.  Voxels spiral in from a snow whirlwind, the camera dives
into the face and pulls back in a full 360-degree turn.  The lower 35 %
types the real functions of this file while they build the snowman.

python3 snowman_3d.py                     # -> ../Snowman_3D_Assembly_4K.mp4
python3 snowman_3d.py --preview 5,12,19   # PNG stills
Requires: numpy numba opencv-python-headless pillow pygments ffmpeg
"""
import argparse
import inspect
import math
import os
import subprocess
import time

import cv2
import numpy as np
from numba import njit
from PIL import Image, ImageDraw, ImageFont
from pygments.lexers import PythonLexer
from pygments.token import Token

W, H, FPS, DUR = 2160, 3840, 30, 20.0
NF = int(FPS * DUR)
SS = 2                        # supersampling of the 3D layer
PANEL_Y = int(H * 0.65)       # lower 35 % = code editor
SCREEN_CY = 1330              # screen y of the look-at point
V = 0.010                     # voxel edge (model units, snowman ~1.9 tall)
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")

SNOW = np.array([0.90, 0.94, 1.00])
GREEN = np.array([0.05, 0.30, 0.14])
BARK = np.array([0.36, 0.21, 0.10])
RED = np.array([0.82, 0.07, 0.10])
CREAM = np.array([0.95, 0.90, 0.80])
COAL = np.array([0.05, 0.05, 0.06])
CARROT = np.array([1.00, 0.42, 0.06])
HAT = np.array([0.07, 0.07, 0.09])
NEVER = 1e9


def smooth(a, b, t):
    x = np.clip((t - a) / (b - a), 0.0, 1.0)
    return x * x * (3 - 2 * x)


# ------------------------------------------------------------ voxel store
class VoxelSet:
    """Collects cubes; every position snaps to a grid of its cube size."""

    def __init__(self):
        self.parts = []

    def add(self, pts, color, group, delay, size=V, metal=0.0, lit=NEVER,
            fly=0.9, offset=None):
        pts = np.round(np.asarray(pts, float) / size) * size
        n = len(pts)
        part = dict(p=pts, col=np.broadcast_to(np.asarray(color, float), (n, 3)),
                    size=np.full(n, size), metal=np.full(n, metal),
                    delay=np.broadcast_to(delay, (n,)), lit=np.broadcast_to(lit, (n,)),
                    fly=np.full(n, fly), group=np.full(n, group),
                    offset=np.zeros((n, 3)) if offset is None else offset)
        self.parts.append({k: np.array(v) for k, v in part.items()})

    def finish(self):
        d = {k: np.concatenate([p[k] for p in self.parts]) for k in self.parts[0]}
        key = np.c_[np.round(d["p"] / d["size"][:, None]).astype(np.int64),
                    np.round(d["size"] * 1e4).astype(np.int64)]
        _, first = np.unique(key, axis=0, return_index=True)
        first.sort()
        return {k: v[first] for k, v in d.items()}


# -------------------------------------------------------- snowman builders
def scatter_particles(n, rng):
    """Start points: a snow whirlwind around the empty stage."""
    a = rng.uniform(0, 2 * np.pi, n)
    r = rng.uniform(1.3, 2.0, n)
    return np.c_[r * np.cos(a), r * np.sin(a), rng.uniform(-0.2, 2.3, n)]


def lumpy_ball(c, R, rng, size=V, thick=2.2 * V, amp=0.010):
    """Hollow snow ball: a shell of cubes with a hand-packed, lumpy surface."""
    g = np.arange(-R - 2 * amp, R + 2 * amp + 1e-9, size)
    X, Y, Z = np.meshgrid(g, g, g)
    r = np.sqrt(X ** 2 + Y ** 2 + Z ** 2) + 1e-9
    nx, ny, nz = X / r, Y / r, Z / r
    bump = (np.sin(9 * nx + 1) * np.sin(8 * ny + 2) + np.sin(11 * nz + 3 * nx)) / 2
    Rr = R + amp * bump
    shell = (r <= Rr) & (r > Rr - thick)
    pts = np.c_[X[shell], Y[shell], Z[shell]] + c
    up = (nz[shell] + 1) / 2                                # soft occlusion below
    shade = (0.70 + 0.30 * up)[:, None] * rng.uniform(0.86, 1.0, (len(pts), 1))
    col = SNOW * shade + (1 - up)[:, None] * [-0.06, -0.02, 0.04]
    return pts, col


def make_snowballs(vs, rng):
    balls = [((0, 0, 0.40), 0.42, 1.2, 1.8), ((0, 0, 0.98), 0.30, 2.6, 1.4),
             ((0, 0, 1.42), 0.21, 3.6, 1.0)]
    for k, (c, R, t0, dt) in enumerate(balls):
        pts, col = lumpy_ball(np.array(c), R, rng)
        for j, (c2, R2, _, _) in enumerate(balls):            # drop hidden insides
            if j != k:
                keep = np.linalg.norm(pts - c2, axis=1) > R2 - 2 * V
                pts, col = pts[keep], col[keep]
        if k == 2:                                            # rosy cheeks
            for s in (-1, 1):
                d = np.array([0.55 * s, -0.78, 0.02])
                w = np.clip(1 - np.linalg.norm((pts - c) / R - d / np.linalg.norm(d), axis=1) / 0.32, 0, 1)
                col = col * (1 - 0.5 * w[:, None]) + 0.5 * w[:, None] * [1.0, 0.55, 0.60]
        u = (pts[:, 2] - c[2] + R) / (2 * R)
        vs.add(pts, col, "snow", delay=t0 + dt * u + 0.25 * rng.random(len(pts)))


def make_ground(vs, rng, R=1.0):
    s = 1.5 * V
    g = np.arange(-R, R, s)
    X, Y = np.meshgrid(g, g)
    r = np.hypot(X, Y)
    keep = (r < R) & (rng.random(X.shape) < 1.0 - (r / R) ** 3)
    x, y = X[keep], Y[keep]
    mound = 0.05 * np.exp(-((x + 0.45) ** 2 + (y - 0.2) ** 2) / 0.04) \
        + 0.04 * np.exp(-((x - 0.5) ** 2 + (y + 0.1) ** 2) / 0.03)
    top = np.round((mound + 0.012 * rng.random(len(x))) / s)
    pts = [np.c_[x, y, np.full(len(x), -s)]]
    for j in range(int(top.max()) + 1):
        ok = top >= j
        pts.append(np.c_[x[ok], y[ok], np.full(ok.sum(), j * s)])
    pts = np.concatenate(pts)
    vs.add(pts, SNOW * rng.uniform(0.72, 0.95, (len(pts), 1)), "ground",
           delay=0.5 + 1.0 * np.hypot(pts[:, 0], pts[:, 1]) / R, size=s)


def make_fir(vs, rng, base, h=0.85, R=0.26, t0=0.9):
    """Small snowy fir: four stacked tiers, snow on every ledge."""
    s = 1.5 * V
    g = np.arange(-R, R + 1e-9, s)
    X, Y, Z = np.meshgrid(g, g, np.arange(0.08, h, s))
    u = (Z - 0.08) / (h - 0.08)
    k = (u * 4) % 1
    rad = R * (1 - u) * (1 - 0.38 * k) + 0.01
    r = np.hypot(X, Y)
    shell = (r <= rad) & (r > rad - 2.2 * s)
    pts = np.c_[X[shell], Y[shell], Z[shell]]
    kk, uu = k[shell], u[shell]
    snow = (rng.random(len(pts)) < 0.12 + 0.55 * (kk < 0.22)) | (uu > 0.86)
    col = np.where(snow[:, None], SNOW * 0.92, GREEN * rng.uniform(0.7, 1.2, (len(pts), 1)))
    trunk = np.c_[rng.uniform(-.03, .03, (60, 2)), rng.uniform(0, 0.09, 60)]
    pts = np.r_[pts, trunk] + base
    col = np.r_[col, np.tile(BARK, (60, 1))]
    vs.add(pts, col, "fir", delay=t0 + 1.6 * (pts[:, 2] / h) + 0.2 * rng.random(len(pts)),
           size=s)


def blob(c, r, size):
    """Small solid sphere of cubes (coal, buttons)."""
    g = np.arange(-r, r + 1e-9, size)
    X, Y, Z = np.meshgrid(g, g, g)
    m = X ** 2 + Y ** 2 + Z ** 2 <= r * r
    return np.c_[X[m], Y[m], Z[m]] + c


def make_face(vs, rng, c=np.array([0, 0, 1.42]), R=0.21):
    """Coal eyes, carrot nose, coal smile and coal buttons."""
    s = V / 2
    parts = []
    for sx in (-1, 1):                                       # eyes + glints
        d = np.array([0.33 * sx, -0.85, 0.40]); d /= np.linalg.norm(d)
        parts.append((blob(c + d * (R - 0.004), 0.030, s), COAL, 0.6, 6.0))
        parts.append((c + d * (R + 0.024) + [-0.010, -0.002, 0.012], [1, 1, 1], 0.0, 6.4))
    for a in np.linspace(-0.62, 0.62, 7):                    # smile
        d = np.array([np.sin(a), -np.cos(a), -0.36 + 0.16 * (a / 0.62) ** 2])
        d /= np.linalg.norm(d)
        parts.append((blob(c + d * R, 0.014, s), COAL, 0.5, 6.6 + 0.08 * abs(a) * 7))
    ax = np.array([0.0, -1.0, 0.06]); ax /= np.linalg.norm(ax)     # carrot nose
    L, r0 = 0.17, 0.036
    g = np.arange(-r0, r0 + 1e-9, s)
    U, A, B = np.meshgrid(np.arange(0, L, s), g, g)
    rad = r0 * (1 - U / L) + 0.003
    m = A ** 2 + B ** 2 <= rad ** 2
    e1, e2 = np.array([1.0, 0, 0]), np.cross(ax, [1.0, 0, 0])
    nose = c + ax * (R - 0.03) + np.outer(U[m], ax) + np.outer(A[m], e1) + np.outer(B[m], e2)
    ridge = 0.80 + 0.25 * (np.sin(U[m] / L * 30) > 0.6)
    parts.append((nose, np.outer(ridge, CARROT), 0.15, 6.2))
    mid = np.array([0, 0, 0.98])
    for j, e in enumerate((0.42, 0.08, -0.26)):              # buttons
        d = np.array([0, -1.0, e]); d /= np.linalg.norm(d)
        parts.append((blob(mid + d * 0.30, 0.026, s), COAL, 0.6, 6.9 + 0.15 * j))
    for pts, col, metal, t0 in parts:
        pts = np.atleast_2d(pts)
        n = len(pts)
        off = rng.normal(0, 1, (n, 3))
        off *= rng.uniform(0.15, 0.40, (n, 1)) / np.linalg.norm(off, axis=1)[:, None]
        if np.ndim(col) == 1:
            col = np.asarray(col) * rng.uniform(0.85, 1.6, (n, 1)) if metal else col
        vs.add(pts, col, "face", delay=t0 + 0.3 * rng.random(n), size=s, metal=metal,
               fly=1.0, offset=off)


def make_scarf(vs, rng, z=1.235, R0=0.165, r=0.052):
    """Knitted striped scarf: a torus round the neck plus a hanging tail."""
    s = V / 2
    g = np.arange(-R0 - r, R0 + r + 1e-9, s)
    X, Y, Z = np.meshgrid(g, g, np.arange(-r, r + 1e-9, s))
    q = np.hypot(X, Y)
    m = (q - R0) ** 2 + Z ** 2 <= r * r
    m &= (q - R0) ** 2 + Z ** 2 > (r - 2.2 * s) ** 2
    pts = np.c_[X[m], Y[m], Z[m] + z]
    ang = np.arctan2(pts[:, 1], pts[:, 0])
    stripe = (np.floor((ang + np.pi) / (2 * np.pi) * 18) % 2 == 0)
    a = -1.05                                                # tail, front-right
    d, tg = np.array([np.cos(a), np.sin(a), 0]), np.array([-np.sin(a), np.cos(a), 0])
    tail, tst = [], []
    for zz in np.arange(z - 0.02, 0.88, -s):
        rr = np.sqrt(max(0.09 - (zz - 0.98) ** 2, 0)) + 0.03
        for w in np.arange(-0.045, 0.045 + 1e-9, s):
            for th in (0.0, s):
                tail.append(d * (rr + th) + tg * w + [0, 0, zz])
                tst.append(np.floor((z - zz) / 0.05) % 2 == 0)
    for w in np.arange(-0.045, 0.045 + 1e-9, 2 * s):           # fringe
        for k in range(1, 6):
            rr = np.sqrt(max(0.09 - (0.88 - 0.98) ** 2, 0)) + 0.03
            tail.append(d * rr + tg * w + [0, 0, 0.88 - k * s])
            tst.append(True)
    pts = np.r_[pts, np.array(tail)]
    stripe = np.r_[stripe, np.array(tst)]
    col = np.where(stripe[:, None], RED, CREAM) * rng.uniform(0.8, 1.1, (len(pts), 1))
    ang = np.arctan2(pts[:, 1], pts[:, 0])
    out = np.c_[np.cos(ang), np.sin(ang), np.zeros(len(pts))]
    off = out * 0.35 + np.c_[-np.sin(ang), np.cos(ang), np.zeros(len(pts))] * 0.25
    order = ((ang - a) % (2 * np.pi)) / (2 * np.pi)
    order[len(pts) - len(tail):] = 1.0 + (z - pts[len(pts) - len(tail):, 2]) / 0.4
    vs.add(pts, col, "scarf", delay=7.4 + 0.9 * order + 0.1 * rng.random(len(pts)),
           size=s, fly=0.8, offset=off)


def make_hat(vs, rng, z=1.585):
    """Tilted top hat with a red band and fresh snow on top."""
    s = V / 2
    g = np.arange(-0.25, 0.25 + 1e-9, s)
    X, Y = np.meshgrid(g, g)
    q = np.hypot(X, Y)
    pts, col = [], []
    for h in (0.0, s, 2 * s):                                # brim
        m = q <= 0.245
        pts.append(np.c_[X[m], Y[m], np.full(m.sum(), h)])
        col.append(np.tile(HAT, (m.sum(), 1)))
    for h in np.arange(3 * s, 0.25, s):                      # crown wall
        m = (q <= 0.15) & (q > 0.15 - 2.2 * s)
        band = h < 0.055
        pts.append(np.c_[X[m], Y[m], np.full(m.sum(), h)])
        col.append(np.tile(RED * 0.9 if band else HAT, (m.sum(), 1)))
    m = q <= 0.15                                            # lid + snow cap
    pts.append(np.c_[X[m], Y[m], np.full(m.sum(), 0.25)])
    col.append(np.tile(HAT, (m.sum(), 1)))
    for k in range(3):
        mm = q <= 0.135 - 0.03 * k
        pts.append(np.c_[X[mm], Y[mm], np.full(mm.sum(), 0.25 + (k + 1) * s)])
        col.append(np.tile(SNOW, (mm.sum(), 1)))
    pts, col = np.concatenate(pts), np.concatenate(col)
    col = col * rng.uniform(0.85, 1.1, (len(pts), 1))
    tx, ty = np.radians(-9), np.radians(11)                  # jaunty tilt
    Rx = np.array([[1, 0, 0], [0, np.cos(tx), -np.sin(tx)], [0, np.sin(tx), np.cos(tx)]])
    Ry = np.array([[np.cos(ty), 0, np.sin(ty)], [0, 1, 0], [-np.sin(ty), 0, np.cos(ty)]])
    pts = pts @ (Ry @ Rx).T + [0.02, 0, z]
    off = np.c_[rng.normal(0, 0.12, (len(pts), 2)), rng.uniform(0.8, 1.4, len(pts))]
    vs.add(pts, col, "hat", delay=8.7 + 0.5 * rng.random(len(pts)), size=s,
           metal=0.35, fly=1.0, offset=off)


def make_arms(vs, rng):
    """Twig arms grow out of the body; the left one will wave."""
    s = V / 2
    g = np.arange(-0.013, 0.013 + 1e-9, s)
    X, Y, Z = np.meshgrid(g, g, g)
    ball = np.c_[X.ravel(), Y.ravel(), Z.ravel()][(X ** 2 + Y ** 2 + Z ** 2).ravel() <= 0.013 ** 2]
    for sx in (-1, 1):
        sh = np.array([0.26 * sx, 0.0, 1.06])
        el = sh + [0.25 * sx, -0.02, 0.14 if sx < 0 else 0.05]
        hd = el + [0.17 * sx, -0.02, 0.20 if sx < 0 else -0.02]
        segs = [(sh, el, 0.0), (el, hd, 0.25)]
        segs += [(el, el + [0.06 * sx, 0, 0.10], 0.27)]                 # side twig
        for k, ang in enumerate((-0.6, 0.0, 0.6)):                      # fingers
            dirn = (hd - el) / np.linalg.norm(hd - el)
            ca, sa = np.cos(ang), np.sin(ang)
            fd = np.array([ca * dirn[0] - sa * dirn[2], dirn[1], sa * dirn[0] + ca * dirn[2]])
            segs.append((hd, hd + 0.08 * fd, 0.45))
        pts, t = [], []
        for a, b, d0 in segs:
            L = np.linalg.norm(b - a)
            for u in np.arange(0, L, s):
                p = a + (b - a) * u / L
                pts.append(p + ball * (1 - 0.4 * u / L))
                t.append(np.full(len(ball), d0 + u))
        pts, t = np.concatenate(pts), np.concatenate(t)
        off = rng.normal(0, 0.04, (len(pts), 3))
        vs.add(pts, BARK * rng.uniform(0.7, 1.15, (len(pts), 1)),
               "arm_l" if sx < 0 else "arm_r", delay=10.0 + 2.6 * t + 0.08 * rng.random(len(pts)),
               size=s, fly=0.5, offset=off)


def build_scene():
    rng = np.random.default_rng(2026)
    vs = VoxelSet()
    make_ground(vs, rng)
    make_fir(vs, rng, np.array([-0.98, 0.62, 0.0]), t0=0.8)
    make_fir(vs, rng, np.array([1.02, 0.70, 0.0]), h=0.72, R=0.22, t0=1.1)
    make_snowballs(vs, rng)
    make_face(vs, rng)
    make_scarf(vs, rng)
    make_hat(vs, rng)
    make_arms(vs, rng)
    d = vs.finish()
    n = len(d["p"])
    cloud = scatter_particles(n, rng)
    big = np.isin(d["group"], ["snow", "ground", "fir"])
    offset = d["offset"].copy()
    offset[big] = cloud[big] - d["p"][big]           # fly in from the whirlwind
    d["fly"][big] = 1.6
    swirl = rng.uniform(0.5, 1.4, n) * rng.choice([-1, 1], n)
    swirl[big] = rng.uniform(2.5, 4.0, big.sum())    # one direction: a vortex
    glit = (d["group"] == "snow") & (rng.random(n) < 0.012)
    glit |= (d["group"] == "ground") & (rng.random(n) < 0.006)
    print(f"voxels: {n}  " + "  ".join(f"{g}={np.sum(d['group'] == g)}"
                                         for g in np.unique(d["group"])))
    return dict(target=d["p"], half=d["size"] / 2 * 0.94, col=d["col"],
                metal=d["metal"], delay=d["delay"], fly=d["fly"], lit=d["lit"],
                offset=offset, appear=d["delay"], n=n, wave=d["group"] == "arm_l",
                glit=glit.astype(float), phase=rng.uniform(0, 2 * np.pi, n), swirl=swirl)


def assemble(sc, t):
    """Each voxel spirals from the whirlwind onto the snowman."""
    p = np.clip((t - sc["delay"]) / sc["fly"], 0.0, 1.0)
    e = 1 - (1 - p) ** 3                                 # ease-out cubic
    off = sc["offset"]
    a = (1 - e) * sc["swirl"]
    ca, sa = np.cos(a), np.sin(a)
    pos = sc["target"].copy()
    pos[:, 0] += (1 - e) * (ca * off[:, 0] - sa * off[:, 1])
    pos[:, 1] += (1 - e) * (sa * off[:, 0] + ca * off[:, 1])
    pos[:, 2] += (1 - e) * off[:, 2]
    w = sc["wave"]                                       # the left arm waves
    ang = 0.30 * np.sin(5.0 * (t - 12.0)) * smooth(12.0, 12.6, t) * (1 - smooth(15.0, 15.6, t))
    q = pos[w] - [-0.26, 0.0, 1.06]
    c, s = np.cos(ang), np.sin(ang)
    pos[w] = np.c_[c * q[:, 0] - s * q[:, 2], q[:, 1], s * q[:, 0] + c * q[:, 2]] + [-0.26, 0.0, 1.06]
    show = smooth(sc["appear"], sc["appear"] + 0.3, t)   # nothing before
    half = sc["half"] * show * (0.35 + 0.65 * e)
    glow = 0.35 * (1 - e) ** 2 * show
    glow += sc["glit"] * e * 2.2 * np.maximum(0, np.sin(2.1 * t + 3 * sc["phase"])) ** 14
    return pos, half, glow


def camera_pose(t):
    """Drift while building, zoom into the face, pull back in a full 360."""
    z = smooth(12.0, 15.5, t) - smooth(15.5, 19.6, t)
    yaw = 0.12 * np.sin(0.4 * t) * (1 - smooth(11.0, 13.0, t)) + 2 * np.pi * smooth(15.5, 20.0, t)
    pitch = np.radians(7 - 4 * z)
    dist = 4.6 - 2.75 * z
    cy, sy, cp, sp = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch)
    rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    view = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])     # z up -> screen up
    rx = np.array([[1, 0, 0], [0, cp, sp], [0, -sp, cp]])
    M = rx @ view @ rz
    return M, M @ np.array([0.0, 0.0, -(0.90 + 0.52 * z)]) + [0.0, 0.0, -dist]


# ------------------------------------------------------- numba rasteriser
FACES = np.array([[4, 5, 7, 6], [0, 2, 3, 1], [1, 3, 7, 5],
                  [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4]], np.int64)
NORMALS = np.array([[0, 0, 1], [0, 0, -1], [1, 0, 0],
                    [-1, 0, 0], [0, 1, 0], [0, -1, 0]], np.float64)
LIGHTS = np.array([[-0.45, 0.75, 0.55, 0.98, 0.90, 0.80],    # warm key, top-left
                   [0.85, 0.35, -0.40, 0.45, 0.62, 1.00],    # moonlight rim right
                   [-0.85, 0.20, -0.40, 0.30, 0.40, 0.80],   # cool rim left
                   [0.20, -0.10, 1.00, 0.16, 0.20, 0.30]], np.float64)


@njit(cache=True, fastmath=True)
def _tri(img, zb, al, x0, y0, z0, x1, y1, z1, x2, y2, z2, r, g, b,
         u0, v0, u1, v1, u2, v2, lu, lv):
    Hh, Ww = zb.shape
    area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0)
    if abs(area) < 1e-9:
        return
    minx = max(int(math.floor(min(x0, min(x1, x2)))), 0)
    maxx = min(int(math.ceil(max(x0, max(x1, x2)))), Ww - 1)
    miny = max(int(math.floor(min(y0, min(y1, y2)))), 0)
    maxy = min(int(math.ceil(max(y0, max(y1, y2)))), Hh - 1)
    inv = 1.0 / area
    for py in range(miny, maxy + 1):
        fy = py + 0.5
        for px in range(minx, maxx + 1):
            fx = px + 0.5
            w0 = ((x1 - fx) * (y2 - fy) - (x2 - fx) * (y1 - fy)) * inv
            w1 = ((fx - x0) * (y2 - y0) - (x2 - x0) * (fy - y0)) * inv
            w2 = 1.0 - w0 - w1
            if w0 < -1e-5 or w1 < -1e-5 or w2 < -1e-5:
                continue
            z = w0 * z0 + w1 * z1 + w2 * z2
            if z >= zb[py, px]:
                continue
            u = w0 * u0 + w1 * u1 + w2 * u2
            v = w0 * v0 + w1 * v1 + w2 * v2
            d = min(min(u, 1 - u) * lu, min(v, 1 - v) * lv)   # bevelled cube edge
            m = 0.55 + 0.45 * min(max(d, 0.0) / 1.8, 1.0)
            zb[py, px] = z
            img[py, px, 0] = r * m
            img[py, px, 1] = g * m
            img[py, px, 2] = b * m
            al[py, px] = 1.0


@njit(cache=True, fastmath=True)
def raster_cubes(P, half, col, emis, metal, M, T, f, cx, cy, img, zb, al):
    cs = np.empty((8, 3))
    sx = np.empty(8)
    sy = np.empty(8)
    dz = np.empty(8)
    for i in range(P.shape[0]):
        hh = half[i]
        if hh <= 0.0:
            continue
        near = False
        for k in range(8):
            mx = P[i, 0] + (hh if k & 1 else -hh)
            my = P[i, 1] + (hh if k & 2 else -hh)
            mz = P[i, 2] + (hh if k & 4 else -hh)
            for j in range(3):
                cs[k, j] = M[j, 0] * mx + M[j, 1] * my + M[j, 2] * mz + T[j]
            if cs[k, 2] > -0.2:
                near = True
            sx[k] = cx + f * cs[k, 0] / (-cs[k, 2])
            sy[k] = cy - f * cs[k, 1] / (-cs[k, 2])
            dz[k] = -cs[k, 2]
        if near:
            continue
        g = metal[i]
        for fi in range(6):
            nx = M[0, 0] * NORMALS[fi, 0] + M[0, 1] * NORMALS[fi, 1] + M[0, 2] * NORMALS[fi, 2]
            ny = M[1, 0] * NORMALS[fi, 0] + M[1, 1] * NORMALS[fi, 1] + M[1, 2] * NORMALS[fi, 2]
            nz = M[2, 0] * NORMALS[fi, 0] + M[2, 1] * NORMALS[fi, 1] + M[2, 2] * NORMALS[fi, 2]
            q = FACES[fi]
            fcx = 0.25 * (cs[q[0], 0] + cs[q[1], 0] + cs[q[2], 0] + cs[q[3], 0])
            fcy = 0.25 * (cs[q[0], 1] + cs[q[1], 1] + cs[q[2], 1] + cs[q[3], 1])
            fcz = 0.25 * (cs[q[0], 2] + cs[q[1], 2] + cs[q[2], 2] + cs[q[3], 2])
            if nx * fcx + ny * fcy + nz * fcz >= 0.0:
                continue
            vl = math.sqrt(fcx * fcx + fcy * fcy + fcz * fcz)
            vx, vy, vz = -fcx / vl, -fcy / vl, -fcz / vl
            r = 0.09
            gg = 0.09
            b = 0.10
            sr = 0.0
            sg = 0.0
            sb = 0.0
            for li in range(LIGHTS.shape[0]):
                lx, ly, lz = LIGHTS[li, 0], LIGHTS[li, 1], LIGHTS[li, 2]
                ll = math.sqrt(lx * lx + ly * ly + lz * lz)
                lx, ly, lz = lx / ll, ly / ll, lz / ll
                d = max(0.0, nx * lx + ny * ly + nz * lz)
                r += d * LIGHTS[li, 3]
                gg += d * LIGHTS[li, 4]
                b += d * LIGHTS[li, 5]
                hx, hy, hz2 = lx + vx, ly + vy, lz + vz
                hl = math.sqrt(hx * hx + hy * hy + hz2 * hz2) + 1e-9
                sp = max(0.0, (nx * hx + ny * hy + nz * hz2) / hl)
                s = (1.2 * sp ** 18) * g + (0.12 * sp ** 40) * (1 - g)
                sr += s * LIGHTS[li, 3]
                sg += s * LIGHTS[li, 4]
                sb += s * LIGHTS[li, 5]
            e = emis[i] * 1.6
            cr = col[i, 0] * (r + e) + sr * (0.4 + 0.6 * g * col[i, 0])
            cg = col[i, 1] * (gg + e) + sg * (0.4 + 0.6 * g * col[i, 1])
            cb = col[i, 2] * (b + e) + sb * (0.4 + 0.6 * g * col[i, 2])
            lu = math.hypot(sx[q[1]] - sx[q[0]], sy[q[1]] - sy[q[0]])
            lv = math.hypot(sx[q[2]] - sx[q[1]], sy[q[2]] - sy[q[1]])
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], sx[q[1]], sy[q[1]], dz[q[1]],
                 sx[q[2]], sy[q[2]], dz[q[2]], cr, cg, cb, 0.0, 0.0, 1.0, 0.0, 1.0, 1.0, lu, lv)
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], sx[q[2]], sy[q[2]], dz[q[2]],
                 sx[q[3]], sy[q[3]], dz[q[3]], cr, cg, cb, 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, lu, lv)


@njit(cache=True, fastmath=True)
def splat(buf, depth, xs, ys, zs, rad, inten, kind, cr, cg, cb):
    Hh, Ww = depth.shape
    for i in range(xs.shape[0]):
        r = max(rad[i], 0.6)
        R = int(r * 2.6) + 1
        x0, y0 = int(xs[i]), int(ys[i])
        for py in range(max(y0 - R, 0), min(y0 + R + 1, Hh)):
            for px in range(max(x0 - R, 0), min(x0 + R + 1, Ww)):
                if depth[py, px] < zs[i]:
                    continue
                dx, dy = px + 0.5 - xs[i], py + 0.5 - ys[i]
                d2 = dx * dx + dy * dy
                if kind[i] == 0:
                    w = inten[i] * math.exp(-d2 / (r * r))
                else:
                    d = math.sqrt(d2)
                    w = inten[i] * min(max((r - d) / 2.0, 0.0), 1.0) * (0.6 + 0.4 * d / r)
                buf[py, px, 0] += w * cr[i]
                buf[py, px, 1] += w * cg[i]
                buf[py, px, 2] += w * cb[i]


# ----------------------------------------------------------- code editor
PALETTE = {"kw": (198, 120, 221), "fn": (97, 175, 239), "str": (152, 195, 121),
           "num": (209, 154, 102), "com": (110, 118, 129), "op": (86, 182, 194),
           "cls": (229, 192, 123), "txt": (190, 196, 206), "self": (224, 108, 117)}


def token_class(tok):
    for parent, name in ((Token.Comment, "com"), (Token.Keyword, "kw"),
                         (Token.Literal.String, "str"), (Token.Literal.Number, "num"),
                         (Token.Name.Function, "fn"), (Token.Name.Builtin.Pseudo, "self"),
                         (Token.Name.Builtin, "fn"), (Token.Name.Class, "cls"),
                         (Token.Name.Namespace, "cls"), (Token.Operator, "op")):
        if tok in parent:
            return name
    return "txt"


def code_segments():
    """The editor types the real builder functions of this file while the
    part of the snowman each one makes is being assembled."""
    src = inspect.getsource
    return [("import numpy as np\nfrom numba import njit\n\n" + src(scatter_particles), 0.15, 0.9),
            ("\n" + src(make_ground) + "\n" + src(make_fir), 0.9, 2.4),
            ("\n" + src(lumpy_ball) + "\n" + src(make_snowballs), 2.4, 6.0),
            ("\n" + src(make_face), 6.0, 7.4),
            ("\n" + src(make_scarf), 7.4, 8.7),
            ("\n" + src(make_hat), 8.7, 10.0),
            ("\n" + src(make_arms), 10.0, 12.0),
            ("\n" + src(camera_pose), 12.0, 19.6)]


class CodePanel:
    FS, LH, TOP, GUT = 33, 48, 50, 124

    def __init__(self):
        self.font = ImageFont.truetype(os.path.join(FONTS, "JetBrainsMono-Regular.ttf"), self.FS)
        self.ifont = ImageFont.truetype(os.path.join(FONTS, "JetBrainsMono-Italic.ttf"), self.FS)
        self.cw = self.font.getlength("M")
        segs = code_segments()
        self.text = "".join(s[0] for s in segs).rstrip("\n")
        cls = []
        for tok, val in PythonLexer().get_tokens(self.text):
            cls += [token_class(tok)] * len(val)
        self.cls = cls[: len(self.text)]
        maxc = int((W - self.GUT - 90) // self.cw)
        self.vl, self.first_vl, pos = [], [], 0
        for line in self.text.split("\n"):
            self.first_vl.append(len(self.vl))
            ind = len(line) - len(line.lstrip(" ")) + 4
            s, col = 0, 0
            while True:
                room = maxc - col
                self.vl.append((pos + s, pos + min(len(line), s + room), col))
                s += room
                if s >= len(line):
                    break
                col = ind
            pos += len(line) + 1
        self.vstart = np.array([v[0] for v in self.vl])
        wts = np.ones(len(self.text))
        bol = True
        for i, ch in enumerate(self.text):
            if ch == "\n":
                wts[i], bol = 3.0, True
            elif ch == " " and bol:
                wts[i] = 0.0
            else:
                bol = False
        times, pos = [0.0], 0
        for k, (s, t0, t1) in enumerate(segs):
            n = len(s) if k < len(segs) - 1 else len(self.text) - pos
            cw = np.cumsum(wts[pos:pos + n])
            times += list(t0 + (t1 - t0) * cw / max(cw[-1], 1e-9))
            pos += n
        self.times = np.array(times)
        self.vis = (H - PANEL_Y - self.TOP - 30) // self.LH
        self.scroll = np.zeros(NF)
        s = 0.0
        for fr in range(NF):
            cur = self.cursor(self.typed(fr / FPS))[0]
            target = max(0, cur - (self.vis - 3)) * self.LH
            s += (target - s) * (1 - math.exp(-(1 / FPS) / 0.12))
            self.scroll[fr] = s

    def typed(self, t):
        return int(np.searchsorted(self.times, t, side="right") - 1)

    def cursor(self, n):
        if n == 0:
            return 0, 0
        if self.text[n - 1] == "\n":
            return int(np.searchsorted(self.vstart, n, side="right") - 1), 0
        v = int(np.searchsorted(self.vstart, n - 1, side="right") - 1)
        a, b, c = self.vl[v]
        return v, c + (n - a)

    def render(self, fr):
        t = fr / FPS
        ph = H - PANEL_Y
        img = Image.new("RGB", (W, ph), (0, 0, 0))
        d = ImageDraw.Draw(img)
        body = Image.new("RGB", (W - 40, ph - self.TOP - 44), (0, 0, 0))
        bd = ImageDraw.Draw(body)
        n = self.typed(t)
        cv, cc = self.cursor(n)
        sc = self.scroll[fr]
        first = int(sc // self.LH)
        lnum = {v: i + 1 for i, v in enumerate(self.first_vl)}
        for v in range(first, min(first + self.vis + 2, cv + 1)):
            y = 8 + v * self.LH - sc
            if v == cv:
                bd.rectangle([0, y - 6, W, y + self.LH - 8], fill=(16, 20, 28))
            if v in lnum:
                s = str(lnum[v])
                bd.text((self.GUT - 34 - self.font.getlength(s), y), s, font=self.font,
                        fill=(200, 205, 214) if v == cv else (78, 84, 94))
            a, b, col = self.vl[v]
            b = min(b, n)
            k = a
            while k < b:
                c = self.cls[k]
                j = k
                while j < b and self.cls[j] == c:
                    j += 1
                bd.text((self.GUT + (col + k - a) * self.cw, y), self.text[k:j],
                        font=self.ifont if c == "com" else self.font, fill=PALETTE[c])
                k = j
        typing = n < len(self.text) and t - self.times[n] < 0.3
        if typing or (t % 1.06) < 0.53:
            x = self.GUT + cc * self.cw
            y = 8 + cv * self.LH - sc
            bd.rectangle([x + 1, y + 2, x + 5, y + self.LH - 10], fill=(235, 238, 242))
        bd.line([self.GUT - 14, 0, self.GUT - 14, body.size[1]], fill=(33, 38, 45), width=2)
        img.paste(body, (20, self.TOP))
        return np.asarray(img, np.float32) / 255


# --------------------------------------------------------------- renderer
class Renderer:
    def __init__(self):
        self.s = build_scene()
        self.code = CodePanel()
        self.hs = PANEL_Y * SS
        self.img = np.zeros((self.hs, W * SS, 3), np.float32)
        self.zb = np.full((self.hs, W * SS), np.inf, np.float32)
        self.al = np.zeros((self.hs, W * SS), np.float32)
        self.f = 4100.0
        self.cx, self.cy = W / 2, SCREEN_CY
        rng = np.random.default_rng(11)
        n = 3600                                     # heavy falling snow (3D)
        z = rng.uniform(1.4, 9.0, n)
        hw, hh = W / 2 / self.f * z * 1.1, PANEL_Y / 2 / self.f * z * 1.6
        self.sn = dict(x=rng.uniform(-1, 1, n) * hw, y=rng.uniform(-1, 1, n) * hh, z=z,
                       hh=hh, vy=rng.uniform(0.07, 0.16, n) * z / 4.6,
                       ph=rng.uniform(0, 2 * np.pi, n), fr=rng.uniform(0.4, 1.5, n),
                       r=rng.uniform(0.003, 0.0065, n), bokeh=rng.random(n) < 0.06)
        q = (W // 4, PANEL_Y // 4)
        yy, xx = np.mgrid[0:q[1], 0:q[0]].astype(np.float32)
        sx, sy = W // 4 + 40, -60                     # moonlight, top right
        self.ray = (np.arctan2(yy - sy, xx - sx), np.hypot(yy - sy, xx - sx),
                    math.atan2(330 - sy, 240 - sx))
        self.rf, self.rp = rng.uniform(8, 70, 30), rng.uniform(0, 2 * np.pi, 30)
        self.rs = rng.uniform(-0.3, 0.3, 30)

    def god_rays(self, t):
        th, dist, thc = self.ray
        env = np.exp(-((th - thc) / 0.30) ** 2)
        st = sum(np.sin(f * th + p + s * t) for f, p, s in zip(self.rf, self.rp, self.rs))
        st = np.clip(0.5 + st / 8, 0, 1) ** 2
        fall = np.exp(-dist / 300) * (0.25 + 0.75 * st) + 1.0 * np.exp(-dist / 45)
        k = 0.40 * smooth(0.0, 2.5, t)
        acc = (env * fall * k)[..., None] * np.array([0.50, 0.68, 1.0], np.float32)
        return cv2.resize(acc, (W, PANEL_Y), interpolation=cv2.INTER_LINEAR)

    def frame(self, fr):
        t = fr / FPS
        s = self.s
        pos, half, glow = assemble(s, t)
        M, T = camera_pose(t)
        self.img.fill(0)
        self.zb.fill(np.inf)
        self.al.fill(0)
        raster_cubes(pos, half, s["col"], glow, s["metal"], M, T,
                     self.f * SS, self.cx * SS, self.cy * SS, self.img, self.zb, self.al)
        mp = cv2.resize(self.img, (W, PANEL_Y), interpolation=cv2.INTER_AREA)
        ma = cv2.resize(self.al, (W, PANEL_Y), interpolation=cv2.INTER_AREA)[..., None]
        depth = self.zb.reshape(PANEL_Y, SS, W, SS).min(axis=(1, 3))
        out = np.zeros((H, W, 3), np.float32)
        out[:PANEL_Y] = self.god_rays(t) * (1 - ma) + mp
        # falling snow, occluded by the tree
        p = self.sn
        y = (p["y"] - p["vy"] * t + p["hh"]) % (2 * p["hh"]) - p["hh"]
        x = p["x"] + 0.04 * np.sin(p["fr"] * t + p["ph"])
        sx = self.cx + self.f * x / p["z"]
        sy = self.cy - self.f * y / p["z"]
        rad = np.where(p["bokeh"], 8 + 12 * p["r"] / 0.0065, self.f * p["r"] / p["z"])
        inten = np.where(p["bokeh"], 0.04, 0.55) * smooth(0.0, 1.5, t)
        ok = (sy < PANEL_Y - 8) & (sx > -40) & (sx < W + 40) & (sy > -40)
        nok = ok.sum()
        dmap = np.full((H, W), np.inf, np.float32)
        dmap[:PANEL_Y] = depth
        splat(out, dmap, sx[ok], sy[ok], np.where(p["bokeh"], 0.0, p["z"])[ok], rad[ok],
              inten[ok], p["bokeh"][ok].astype(np.int64), np.full(nok, 0.92),
              np.full(nok, 0.95), np.full(nok, 1.0))
        # restrained bloom + soft tone map
        hi = np.maximum(out[:PANEL_Y] - 0.8, 0)
        small = cv2.resize(hi, (W // 4, PANEL_Y // 4), interpolation=cv2.INTER_AREA)
        bl = cv2.GaussianBlur(small, (0, 0), 3) * 0.5 + cv2.GaussianBlur(small, (0, 0), 14) * 0.45
        out[:PANEL_Y] += cv2.resize(bl, (W, PANEL_Y), interpolation=cv2.INTER_LINEAR)
        knee = 0.82
        over = np.maximum(out - knee, 0)
        out = np.minimum(out, knee) + (1 - knee) * (1 - np.exp(-over / (1 - knee)))
        out[PANEL_Y:] = self.code.render(fr)
        return (np.clip(np.nan_to_num(out), 0, 1) * 255 + 0.5).astype(np.uint8)


_R = None


def _init():
    global _R
    _R = Renderer()


def _work(fr):
    return _R.frame(fr).tobytes()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", help="comma separated seconds -> PNG stills")
    ap.add_argument("--out", default=os.path.join(HERE, "..", "Snowman_3D_Assembly_4K.mp4"))
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    a = ap.parse_args()
    if a.preview:
        _init()
        for ts in a.preview.split(","):
            fr = min(NF - 1, int(round(float(ts) * FPS)))
            t0 = time.time()
            Image.fromarray(_R.frame(fr)).save(os.path.join(HERE, f"preview_{fr:03d}.png"))
            print(f"frame {fr}: {time.time() - t0:.2f}s")
        return
    import multiprocessing as mp
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
           "-crf", "17", "-maxrate", "32M", "-bufsize", "64M", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-level", "5.1", "-tag:v", "avc1", "-movflags", "+faststart",
           os.path.abspath(a.out)]
    ff = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    t0 = time.time()
    with mp.get_context("fork").Pool(a.workers, initializer=_init) as pool:
        for i, buf in enumerate(pool.imap(_work, range(NF), chunksize=2)):
            ff.stdin.write(buf)
            if i % 30 == 0:
                print(f"frame {i}/{NF}  {time.time() - t0:.0f}s", flush=True)
    ff.stdin.close()
    ff.wait()
    print("done:", os.path.abspath(a.out), f"{time.time() - t0:.0f}s")


if __name__ == "__main__":
    main()
