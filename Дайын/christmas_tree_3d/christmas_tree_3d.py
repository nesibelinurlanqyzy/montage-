#!/usr/bin/env python3
"""Procedural 3D voxel Christmas tree — assembly animation.

2160x3840 (9:16), 30 fps, 20 s = 600 frames, Instagram Reels safe zone.
Everything is real 3D geometry built from cubes:
  trunk, 17 levels of branches with individual needles, mirror-ball
  ornaments, a spiral garland with bulbs, a faceted five-pointed star,
  snow on branches and on the ground.  Each cube is a 3D box rasterised
  with a z-buffer (numba), 2x supersampled.  The lower 35 % types the real
  functions of this file while they build the tree.

python3 christmas_tree_3d.py                   # -> ../Christmas_Tree_3D_Assembly_4K.mp4
python3 christmas_tree_3d.py --preview 5,12,19 # PNG stills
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
TREE_PX = 1760                # tree + star height on screen
TREE_CY = 1500                # screen y of the tree centre
V = 0.016                     # voxel edge (model units, tree ~2.2 tall)
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, "fonts")

GREEN = np.array([0.05, 0.36, 0.10])
TIP_GREEN = np.array([0.20, 0.58, 0.16])
BARK = np.array([0.42, 0.25, 0.12])
RED = np.array([0.86, 0.08, 0.12])
GOLD = np.array([0.96, 0.74, 0.26])
SNOW = np.array([0.92, 0.95, 1.00])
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


# ---------------------------------------------------------- tree builders
def scatter_particles(n, rng):
    """Cloud of voxels drifting through space before the build."""
    cloud = np.column_stack([rng.uniform(-1.1, 1.1, n),
                             rng.uniform(-0.9, 0.9, n),
                             rng.uniform(-0.1, 2.3, n)])
    appear = rng.uniform(0.1, 2.6, n)                # fade in 0-3 s
    early = rng.random(n) < 0.06                     # these float first
    return cloud, appear, early


def make_trunk(vs, rng, h=1.70, r=0.075):
    z = np.arange(0.0, h, V)
    a = np.linspace(0, 2 * np.pi, int(2 * np.pi * r / V) + 6, endpoint=False)
    Z, A = np.meshgrid(z, a)
    flare = r * (1 - 0.7 * Z.ravel() / h + 0.6 * np.exp(-Z.ravel() / 0.06))
    pts = np.c_[flare * np.cos(A.ravel()), flare * np.sin(A.ravel()), Z.ravel()]
    col = BARK * rng.uniform(0.65, 1.1, (len(pts), 1))
    vs.add(pts, col, "trunk", delay=3.0 + 0.8 * pts[:, 2] / h)


def make_branches(vs, rng, levels=17, h=1.85, R=0.80):
    """Levels of drooping branches; needles grow out of every stem voxel."""
    tips = []
    for i in range(levels):
        t = i / (levels - 1)
        z0 = 0.26 + t * (h - 0.32)
        lr = 0.06 + R * (1 - t) ** 1.08                    # cone profile
        n_br = int(14 + 26 * (1 - t))
        for k in range(n_br):
            a = 2 * np.pi * (k + 0.5 * (i % 2)) / n_br + rng.uniform(-.08, .08)
            L = lr * rng.uniform(0.8, 1.0)
            d = np.array([np.cos(a), np.sin(a), 0.0])
            side = np.array([-np.sin(a), np.cos(a), 0.0])
            s = np.arange(0.0, L, V * 0.8)
            u = s / L
            stem = np.outer(s, d) + [0, 0, z0]
            stem[:, 2] += 0.12 * s - 0.32 * s * u            # droop
            pts, uu = [stem], [u]
            for sgn, tilt in ((1, 0.1), (-1, 0.1), (1, -0.35), (-1, -0.35)):
                nd = 0.55 * d + sgn * 0.8 * side + [0, 0, tilt]
                nd /= np.linalg.norm(nd)
                ln = 0.035 + 0.10 * (1 - u) * min(lr / 0.2, 1.0)
                for m in np.arange(V, 0.14, V):
                    ok = m < ln
                    pts.append(stem[ok] + m * nd)
                    uu.append(u[ok])
            pts, uu = np.concatenate(pts), np.concatenate(uu)
            shade = (0.55 + 0.55 * uu)[:, None] * rng.uniform(0.8, 1.15, (len(uu), 1))
            col = (GREEN * (1 - uu[:, None] ** 2) + TIP_GREEN * uu[:, None] ** 2) * shade
            vs.add(pts, col, "branch", delay=3.3 + 2.4 * t + 0.6 * uu)
            tips.append((stem[int(len(s) * 0.93)], d, t))
    z = np.arange(h - 0.12, h + 0.10, V)                    # leader shoot
    lead = np.c_[np.zeros((len(z), 2)), z]
    for a in np.linspace(0, 2 * np.pi, 6, endpoint=False):
        ln = 0.06 * (1 - (z - z[0]) / (z[-1] - z[0])) + 0.01
        for m in np.arange(V, 0.07, V):
            ok = m < ln
            lead = np.r_[lead, np.c_[m * np.cos(a) + 0 * z[ok], m * np.sin(a) + 0 * z[ok],
                                     z[ok] - 0.5 * m]]
    vs.add(lead, TIP_GREEN * 0.8, "branch", delay=5.9 + 0.4 * (lead[:, 2] - h) / 0.1)
    return tips


def dust_snow(vs, rng):
    """Turn upward-facing outer needle voxels white (subtle snow)."""
    b = vs.parts
    keys = set()
    for p in b:
        keys.update(map(tuple, np.round(p["p"] / V).astype(int)))
    for p in b:
        if p["group"][0] != "branch":
            continue
        k = np.round(p["p"] / V).astype(int)
        free = np.array([(x, y, z + 1) not in keys and (x, y, z + 2) not in keys
                         for x, y, z in k])
        r = np.hypot(p["p"][:, 0], p["p"][:, 1])
        snow = free & (rng.random(len(k)) < 0.03 + 0.10 * (r > 0.15))
        p["col"][snow] = SNOW * rng.uniform(0.85, 1.0, (snow.sum(), 1))


def make_ground(vs, rng, R=0.62):
    g = np.arange(-R, R, V)
    X, Y = np.meshgrid(g, g)
    r = np.hypot(X, Y)
    keep = (r < R) & (rng.random(X.shape) < 1.0 - (r / R) ** 2)
    x, y = X[keep], Y[keep]
    hgt = 1 + (rng.random(len(x)) < 0.4) + (np.hypot(x, y) < 0.25)
    pts = [np.c_[x, y, np.full(len(x), -V * (j + 1))] for j in range(2)]
    pts += [np.c_[x[hgt > 1], y[hgt > 1], np.zeros((hgt > 1).sum())]]
    pts = np.concatenate(pts)
    vs.add(pts, SNOW * rng.uniform(0.7, 0.95, (len(pts), 1)), "ground",
           delay=3.0 + 0.6 * rng.random(len(pts)))


def make_ornaments(vs, rng, tips, count=46):
    """Mirror-ball ornaments hung under branch tips, built from particles."""
    pos = np.array([p for p, _, _ in tips])
    out = np.array([d for _, d, _ in tips])
    order = rng.permutation(len(tips))
    chosen = []
    for i in order:
        if pos[i, 2] > 1.75 or pos[i, 2] < 0.35:
            continue
        if all(np.linalg.norm(pos[i] - pos[j]) > 0.2 for j in chosen):
            chosen.append(i)
        if len(chosen) == count:
            break
    chosen.sort(key=lambda i: pos[i, 2])                  # bottom -> top
    for n, i in enumerate(chosen):
        red = n % 2 == 0
        rad = 0.052 if red else 0.044
        c = pos[i] + out[i] * (rad + 0.03) - [0, 0, rad + 0.02]
        g = np.arange(-rad, rad + 1e-9, V / 2)
        X, Y, Z = np.meshgrid(g, g, g)
        r = np.sqrt(X ** 2 + Y ** 2 + Z ** 2)
        shell = (r <= rad) & (r > rad - V)
        ball = np.c_[X[shell], Y[shell], Z[shell]] + c
        tiles = rng.uniform(0.7, 1.2, (len(ball), 1))      # mirror tiles
        hook = c + np.c_[np.zeros((6, 2)), rad + np.arange(6) * V / 2]
        pts = np.r_[ball, hook]
        col = np.r_[(RED if red else GOLD) * tiles, np.tile(GOLD, (6, 1))]
        off = rng.normal(0, 1, (len(pts), 3))
        off *= rng.uniform(0.12, 0.35, (len(pts), 1)) / np.linalg.norm(off, axis=1)[:, None]
        t0 = 7.0 + 2.8 * n / len(chosen)
        vs.add(pts, col, "ornament", delay=t0 + 0.3 * rng.random(len(pts)),
               size=V / 2, metal=0.9, fly=1.0, offset=off)


def make_garland(vs, rng, turns=4.4, n=3200, bulbs=72):
    """Spiral wire with bulbs that light up one after another."""
    u = np.linspace(0.0, 1.0, n)
    z = 0.30 + 1.42 * u
    rad = 0.06 + 0.78 * np.clip(1 - (z - 0.12) / 1.78, 0, 1) ** 1.08
    ang = 2 * np.pi * turns * u
    k = u * bulbs
    sag = 0.025 * np.sin(np.pi * (k - np.floor(k)))        # dips between bulbs
    wire = np.c_[rad * np.cos(ang), rad * np.sin(ang), z - sag]
    off = np.c_[np.cos(ang), np.sin(ang), np.zeros(n)] * 0.15
    vs.add(wire, GOLD * 0.6, "garland", delay=11.0 + 3.4 * u, size=V / 2,
           metal=0.6, fly=0.5, offset=off)
    for b in range(bulbs):
        j = int((b + 0.5) / bulbs * (n - 1))
        cube = np.array([[x, y, zz] for x in (0, 1) for y in (0, 1) for zz in (0, 1)])
        pts = wire[j] + (cube - 0.5) * V / 2 - [0, 0, V / 2]
        vs.add(pts, [1.0, 0.80, 0.38], "bulb", delay=11.0 + 3.4 * u[j], size=V / 2,
               lit=11.5 + 3.4 * u[j], fly=0.5, offset=np.tile(off[j], (8, 1)))


def make_star(vs, rng, cz=2.08, R=0.17, r=0.072, depth=0.07):
    """Faceted five-pointed star: thickness falls off toward the edges."""
    g = np.arange(-R, R + 1e-9, V / 2)
    X, Z, Y = np.meshgrid(g, g, np.arange(-depth, depth + 1e-9, V / 2))
    phi = np.arctan2(X, Z) % (2 * np.pi / 5)
    phi = np.abs(phi - np.pi / 5)
    p5 = np.pi / 5
    edge = R * r * np.sin(p5) / (R * np.sin(p5 - phi) + r * np.sin(phi))
    rr = np.hypot(X, Z)
    inside = (rr <= edge) & (np.abs(Y) <= depth * (1 - rr / edge) + V / 4)
    pts = np.c_[X[inside], Y[inside], Z[inside] + cz]
    stem = np.c_[np.zeros((8, 2)), cz - R * 0.95 + np.arange(-8, 0) * V / 2]
    pts = np.r_[pts, stem]
    off = np.c_[rng.normal(0, 0.35, (len(pts), 2)), -rng.uniform(0.6, 1.4, len(pts))]
    vs.add(pts, GOLD * rng.uniform(0.9, 1.1, (len(pts), 1)), "star",
           delay=15.0 + 0.9 * rng.random(len(pts)), size=V / 2, metal=1.0,
           fly=1.1, offset=off)


def build_scene():
    rng = np.random.default_rng(2026)
    vs = VoxelSet()
    make_trunk(vs, rng)
    tips = make_branches(vs, rng)
    dust_snow(vs, rng)
    make_ground(vs, rng)
    make_ornaments(vs, rng, tips)
    make_garland(vs, rng)
    make_star(vs, rng)
    d = vs.finish()
    n = len(d["p"])
    cloud, appear, early = scatter_particles(n, rng)
    big = np.isin(d["group"], ["trunk", "branch", "ground"])
    early &= big | (rng.random(n) < 0.5)
    offset = d["offset"].copy()
    far = big & ~early
    offset[far] = 0.55 * (cloud[far] - d["p"][far])           # fly in from cloud
    offset[early] = cloud[early] - d["p"][early]
    appear = np.where(early, appear, d["delay"] - 0.35)
    print(f"voxels: {n}  " + "  ".join(f"{g}={np.sum(d['group'] == g)}"
                                         for g in np.unique(d["group"])))
    return dict(target=d["p"], half=d["size"] / 2 * 0.94, col=d["col"],
                metal=d["metal"], delay=d["delay"], fly=d["fly"], lit=d["lit"],
                offset=offset, appear=appear, n=n,
                phase=rng.uniform(0, 2 * np.pi, n),
                swirl=rng.uniform(0.5, 1.4, n) * rng.choice([-1, 1], n),
                float_size=np.where(early, 0.5, 0.3))


def assemble(sc, t):
    """Each voxel eases from its particle position onto the tree."""
    p = np.clip((t - sc["delay"]) / sc["fly"], 0.0, 1.0)
    e = 1 - (1 - p) ** 3                                 # ease-out cubic
    ph = sc["phase"][:, None] + [0.0, 2.1, 4.2]
    off = sc["offset"] + 0.03 * np.sin(0.7 * t + ph) * (sc["float_size"][:, None] > 0.5)
    a = (1 - e) * sc["swirl"]
    ca, sa = np.cos(a), np.sin(a)
    pos = sc["target"].copy()
    pos[:, 0] += (1 - e) * (ca * off[:, 0] - sa * off[:, 1])
    pos[:, 1] += (1 - e) * (sa * off[:, 0] + ca * off[:, 1])
    pos[:, 2] += (1 - e) * off[:, 2]
    show = smooth(sc["appear"], sc["appear"] + 0.5, t)
    half = sc["half"] * show * (1 + sc["float_size"] * (1 - e))
    glow = 0.35 * (1 - e) ** 2 * show
    on = smooth(sc["lit"], sc["lit"] + 0.3, t)           # bulbs light up
    glow += on * (1.5 + 0.6 * np.sin(7 * t + 5 * sc["phase"]))
    return pos, half, glow


def camera_pose(t):
    """Slow drift during the build, then a reveal turn at 17-20 s."""
    yaw = 0.06 * t + 1.5 * smooth(16.8, 20.0, t)
    pitch = np.radians(6 + 2 * smooth(15, 20, t))
    dist = 4.6 - 0.2 * smooth(0, 20, t)
    cy, sy, cp, sp = np.cos(yaw), np.sin(yaw), np.cos(pitch), np.sin(pitch)
    rz = np.array([[cy, -sy, 0], [sy, cy, 0], [0, 0, 1]])
    view = np.array([[1, 0, 0], [0, 0, 1], [0, -1, 0]])     # z up -> screen up
    rx = np.array([[1, 0, 0], [0, cp, sp], [0, -sp, cp]])
    M = rx @ view @ rz
    return M, M @ np.array([0.0, 0.0, -1.12]) + [0.0, 0.0, -dist]


# ------------------------------------------------------- numba rasteriser
FACES = np.array([[4, 5, 7, 6], [0, 2, 3, 1], [1, 3, 7, 5],
                  [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4]], np.int64)
NORMALS = np.array([[0, 0, 1], [0, 0, -1], [1, 0, 0],
                    [-1, 0, 0], [0, 1, 0], [0, -1, 0]], np.float64)
LIGHTS = np.array([[-0.45, 0.75, 0.55, 1.00, 0.88, 0.70],    # warm key, top-left
                   [0.85, 0.35, -0.40, 0.70, 0.50, 0.22],    # golden rim right
                   [-0.85, 0.20, -0.40, 0.35, 0.30, 0.20],   # rim left
                   [0.20, -0.10, 1.00, 0.22, 0.26, 0.32]], np.float64)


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
    part of the tree each one makes is being assembled."""
    src = inspect.getsource
    return [("import numpy as np\nfrom numba import njit\n\n" + src(scatter_particles), 0.15, 3.0),
            ("\n" + src(make_trunk) + "\n" + src(make_branches), 3.0, 7.0),
            ("\n" + src(make_ornaments), 7.0, 11.0),
            ("\n" + src(make_garland), 11.0, 15.0),
            ("\n" + src(make_star), 15.0, 17.0),
            ("\n" + src(camera_pose), 17.0, 19.6)]


class CodePanel:
    FS, LH, TOP, GUT = 33, 48, 92, 124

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
        d.rounded_rectangle([14, 14, W - 14, ph - 30], radius=22, fill=(13, 17, 23),
                            outline=(48, 54, 61), width=3)
        d.line([16, 72, W - 16, 72], fill=(40, 46, 54), width=2)
        for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            d.ellipse([46 + i * 40 - 11, 43 - 11, 46 + i * 40 + 11, 43 + 11], fill=c)
        body = Image.new("RGB", (W - 40, ph - self.TOP - 44), (13, 17, 23))
        bd = ImageDraw.Draw(body)
        n = self.typed(t)
        cv, cc = self.cursor(n)
        sc = self.scroll[fr]
        first = int(sc // self.LH)
        lnum = {v: i + 1 for i, v in enumerate(self.first_vl)}
        for v in range(first, min(first + self.vis + 2, cv + 1)):
            y = 8 + v * self.LH - sc
            if v == cv:
                bd.rectangle([0, y - 6, W, y + self.LH - 8], fill=(20, 26, 34))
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
        self.f = TREE_PX / 2.32 * 4.6
        self.cx, self.cy = W / 2, TREE_CY
        rng = np.random.default_rng(11)
        n = 1700                                     # falling snow (3D)
        z = rng.uniform(1.4, 9.0, n)
        hw, hh = W / 2 / self.f * z * 1.1, PANEL_Y / 2 / self.f * z * 1.6
        self.sn = dict(x=rng.uniform(-1, 1, n) * hw, y=rng.uniform(-1, 1, n) * hh, z=z,
                       hh=hh, vy=rng.uniform(0.05, 0.13, n) * z / 4.6,
                       ph=rng.uniform(0, 2 * np.pi, n), fr=rng.uniform(0.4, 1.5, n),
                       r=rng.uniform(0.003, 0.0065, n), bokeh=rng.random(n) < 0.05)
        q = (W // 4, PANEL_Y // 4)
        yy, xx = np.mgrid[0:q[1], 0:q[0]].astype(np.float32)
        sx, sy = -40, -60
        self.ray = (np.arctan2(yy - sy, xx - sx), np.hypot(yy - sy, xx - sx),
                    math.atan2(330 - sy, 360 - sx))
        self.rf, self.rp = rng.uniform(8, 70, 30), rng.uniform(0, 2 * np.pi, 30)
        self.rs = rng.uniform(-0.3, 0.3, 30)

    def god_rays(self, t):
        th, dist, thc = self.ray
        env = np.exp(-((th - thc) / 0.30) ** 2)
        st = sum(np.sin(f * th + p + s * t) for f, p, s in zip(self.rf, self.rp, self.rs))
        st = np.clip(0.5 + st / 8, 0, 1) ** 2
        fall = np.exp(-dist / 300) * (0.25 + 0.75 * st) + 1.0 * np.exp(-dist / 45)
        k = 0.42 * smooth(0.0, 2.5, t)
        acc = (env * fall * k)[..., None] * np.array([1.0, 0.62, 0.22], np.float32)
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
        inten = np.where(p["bokeh"], 0.035, 0.45) * smooth(0.3, 2.5, t)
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
    ap.add_argument("--out", default=os.path.join(HERE, "..", "Christmas_Tree_3D_Assembly_4K.mp4"))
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
