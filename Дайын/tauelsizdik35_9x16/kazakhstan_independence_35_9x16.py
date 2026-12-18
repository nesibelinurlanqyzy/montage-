#!/usr/bin/env python3
"""ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ — vertical 9:16 procedural 3D voxel animation.

2160x3840, 30 fps, 15 s (450 frames), Instagram Reels safe zone.
  * map: Natural Earth 1:10m GeoJSON -> Lambert conformal conic -> voxels
  * sun (32 rays), eagle, ornament: the official flag SVG
    (assets/Flag_of_Kazakhstan.svg) is rasterised with only its golden paths
    and resampled into fine golden voxels — no symbol is redrawn
  * every voxel is a real 3D box, z-buffer rasterised (numba), 2x supersampled
  * bottom 35 %: the source of this file is typed live

python3 kazakhstan_independence_35_9x16.py                  # MP4
python3 kazakhstan_independence_35_9x16.py --preview 2,5,8  # PNG stills
Requires: numpy numba opencv-python-headless pillow pygments cairosvg ffmpeg
"""
import argparse
import inspect
import io
import json
import math
import os
import re
import subprocess
import time

import cairosvg
import cv2
import numpy as np
from numba import njit
from PIL import Image, ImageDraw, ImageFont
from pygments.lexers import PythonLexer
from pygments.token import Token

W, H, FPS, DUR = 2160, 3840, 30, 15.0
NF = int(FPS * DUR)
SS = 2                          # supersampling of the 3D layer
PANEL_Y = int(H * 0.65)         # lower 35 % = code editor
SAFE_X, SAFE_TOP = 240, 560     # Reels UI safe zone (sides / top)
MAP_W_PX = 1680                 # map width on screen (inside safe zone)
MAP_CY, TITLE_CY = 1330, 2075   # screen centre of map / title
NX = 300                        # map voxel columns (visible cubes)
SUB = 2                         # sun/eagle voxels are SUB x finer
ORN_SUB = 3                     # ornament voxels (smaller motif)
HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS, FONTS = os.path.join(HERE, "assets"), os.path.join(HERE, "fonts")
SVG = os.path.join(ASSETS, "Flag_of_Kazakhstan.svg")
GEOJSON = os.path.join(ASSETS, "kazakhstan.geojson")

FLAG_BLUE = np.array([0x00, 0xAB, 0xC2]) / 255.0   # field colour of the SVG
GOLD = np.array([1.0, 0.77, 0.17])
SUN_C, SUN_RAYS_R, SUN_DISC_R = (540.236, 210.0), 105.5, 67.3  # SVG units
PROJ = {}


# ------------------------------------------------------------- map voxels
def lambert_conic(lonlat, lat1=45.0, lat2=52.0, lat0=48.0, lon0=67.0):
    p1, p2, p0 = np.radians([lat1, lat2, lat0])
    t = lambda p: np.tan(np.pi / 4 + p / 2)
    n = np.log(np.cos(p1) / np.cos(p2)) / np.log(t(p2) / t(p1))
    F = np.cos(p1) * t(p1) ** n / n
    lon, lat = np.radians(lonlat[:, 0] - lon0), np.radians(lonlat[:, 1])
    rho, rho0 = F / t(lat) ** n, F / t(p0) ** n
    return np.column_stack([rho * np.sin(n * lon), rho0 - rho * np.cos(n * lon)])


def rasterize(polys, nx, ss=4):
    allp = np.concatenate(polys)
    lo, hi = allp.min(0), allp.max(0)
    PROJ.update(mid=(lo + hi) / 2, scale=2.0 / (hi[0] - lo[0]))
    c = 2.0 / nx
    ny = int(math.ceil((hi[1] - lo[1]) * PROJ["scale"] / c)) + 2
    img = Image.new("L", (nx * ss, ny * ss), 0)
    for p in polys:
        q = (p - PROJ["mid"]) * PROJ["scale"]
        pts = [((x + 1) / c * ss, (ny / 2 - y / c) * ss) for x, y in q]
        ImageDraw.Draw(img).polygon(pts, fill=255)
    cov = np.asarray(img, float).reshape(ny, ss, nx, ss).mean((1, 3)) / 255
    return cov > 0.5


def fbm(x, y, octaves=4, seed=35):
    lat = np.random.default_rng(seed).random((256, 256))
    tot, amp, norm = np.zeros_like(x), 0.5, 0.0
    for o in range(octaves):
        X, Y = x * 2 ** o + 17.3 * o, y * 2 ** o + 9.1 * o
        xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
        u, v = X - xi, Y - yi
        u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        g = lambda dy, dx: lat[(yi + dy) % 256, (xi + dx) % 256]
        tot += amp * ((g(0, 0) * (1 - u) + g(0, 1) * u) * (1 - v)
                      + (g(1, 0) * (1 - u) + g(1, 1) * u) * v)
        norm += amp
        amp *= 0.5
    return tot / norm * 2 - 1


def sample_kazakhstan_voxels(geojson, nx=NX):
    geom = json.load(open(geojson, encoding="utf-8"))["geometry"]
    rings = [np.array(p[0]) for p in geom["coordinates"]]   # outer rings
    mask = rasterize([lambert_conic(r) for r in rings], nx)  # 1:10m border
    ny, c = mask.shape[0], 2.0 / nx
    gy, gx = np.mgrid[0:ny, 0:nx]
    gx, gy = -1 + (gx + 0.5) * c, (ny / 2 - gy - 0.5) * c
    rnd = np.random.default_rng(4).random(gx.shape)
    h = 4.0 + 0.35 * rnd                  # each cube a little different
    return gx, gy, h, mask


# ---------------------------------------------- official flag SVG symbols
def flag_gold_alpha(svg_path, ppu=8):
    """Rasterise only the golden paths of the official flag SVG."""
    src = open(svg_path, encoding="utf-8").read()
    src = re.sub(r'<path fill="#00abc2"[^>]*/>', "", src, count=1)
    png = cairosvg.svg2png(bytestring=src.encode(), output_width=1000 * ppu)
    rgba = Image.open(io.BytesIO(png)).convert("RGBA")
    return np.asarray(rgba)[..., 3] / 255.0, ppu


def voxelize_svg(alpha, ppu, fx, fy, cell, n=4):
    """Coverage of each voxel cell (centre fx, fy in SVG units)."""
    acc = np.zeros_like(fx)
    for i in range(n):
        for j in range(n):
            u = fx + ((i + 0.5) / n - 0.5) * cell
            v = fy + ((j + 0.5) / n - 0.5) * cell
            px = np.clip((u * ppu).astype(int), 0, alpha.shape[1] - 1)
            py = np.clip((v * ppu).astype(int), 0, alpha.shape[0] - 1)
            acc += alpha[py, px]
    return acc / (n * n)


def fit_ornament(mask, aspect, west=0.14):
    """Largest ornament band (h = aspect * w) inside the western edge."""
    ny, nx = mask.shape
    for wc in range(40, 4, -1):
        need = int(math.ceil(aspect * wc)) + 4
        for i in range(2, int(nx * west)):
            col = mask[:, i:i + wc + 2].all(1).astype(int)
            run = np.convolve(col, np.ones(need, int), "valid")
            ok = np.where(run == need)[0]
            if len(ok):
                j = ok[len(ok) // 2]
                return i + 1, j + 2, wc, need - 4
    raise RuntimeError("no room for the ornament")


def flag_symbols(gx, gy, mask, sun_xy=(0.03, 0.135), k=0.00255):
    """Golden voxels of sun, eagle and ornament taken from the SVG."""
    alpha, ppu = flag_gold_alpha(SVG)
    c = 2.0 / NX
    cg, co = c / SUB, c / ORN_SUB
    ys, xs = np.where(alpha[:, : 160 * ppu] > 0.5)          # ornament bbox
    ox0, ox1, oy0, oy1 = xs.min() / ppu, xs.max() / ppu, ys.min() / ppu, ys.max() / ppu
    out = []
    # emblem: sun + eagle, uniform scale k (SVG unit -> map unit)
    ex = np.arange(-170, 170, cg / k)
    ey = np.arange(-115, 185, cg / k)
    FX, FY = np.meshgrid(SUN_C[0] + ex, SUN_C[1] + ey)
    cov = voxelize_svg(alpha, ppu, FX, FY, cg / k)
    r = np.hypot(FX - SUN_C[0], FY - SUN_C[1])
    kind = np.where(r < SUN_RAYS_R, 1, 2)
    sel = cov > 0.5
    out.append((sun_xy[0] + (FX - SUN_C[0]) * k, sun_xy[1] - (FY - SUN_C[1]) * k,
                kind, r / SUN_RAYS_R, sel, cg))
    # ornament: fitted inside the western part of the map
    i, j, wc, hc = fit_ornament(mask, (oy1 - oy0) / (ox1 - ox0))
    ko = wc * c / (ox1 - ox0)
    x0 = gx[0, i] - c / 2
    y0 = gy[j, 0] + c / 2 - (hc * c - (oy1 - oy0) * ko) / 2
    OX, OY = np.meshgrid(np.arange(ox0, ox1, co / ko), np.arange(oy0, oy1, co / ko))
    cov = voxelize_svg(alpha, ppu, OX, OY, co / ko)
    out.append((x0 + (OX - ox0) * ko + co / 2, y0 - (OY - oy0) * ko - co / 2,
                np.full(OX.shape, 3), (OY - oy0) / (oy1 - oy0), cov > 0.5, co))
    vx, vy, vk, vr, vc = [], [], [], [], []
    for X, Y, K, R, S, cs in out:
        mi = np.clip(((mask.shape[0] / 2 - Y[S] / c)).astype(int), 0, mask.shape[0] - 1)
        mj = np.clip(((X[S] + 1) / c).astype(int), 0, NX - 1)
        keep = mask[mi, mj]
        vx += [X[S][keep]]
        vy += [Y[S][keep]]
        vk += [np.broadcast_to(K, X.shape)[S][keep]]
        vr += [R[S][keep]]
        vc += [np.full(keep.sum(), cs)]
        print(f"symbol voxels: {keep.sum()}  outside map: {(~keep).sum()}")
    return [np.concatenate(a) for a in (vx, vy, vk, vr, vc)]


# --------------------------------------------------------------- the scene
def smooth(a, b, t):
    x = np.clip((t - a) / (b - a), 0.0, 1.0)
    return x * x * (3 - 2 * x)


def scatter_particles(n, rng, gold=False):
    """Floating cloud the voxels start from (model units)."""
    p = np.column_stack([rng.uniform(-1.15, 1.15, n),
                         rng.uniform(-1.05, 1.35, n),
                         rng.uniform(0.05, 0.85, n)])
    appear = rng.uniform(0.1, 2.6, n)              # fade in during 0-3 s
    phase = rng.uniform(0, 2 * np.pi, n)
    return p, appear, phase


def build_scene():
    rng = np.random.default_rng(35)
    gx, gy, h, mask = sample_kazakhstan_voxels(GEOJSON)
    c = 2.0 / NX
    sx, sy, kind, rr, gcell = flag_symbols(gx, gy, mask)
    # contact shadow of the golden relief on the blue surface
    gm = np.zeros(mask.shape, np.float32)
    mi = np.clip((mask.shape[0] / 2 - sy / c).astype(int), 0, mask.shape[0] - 1)
    mj = np.clip(((sx + 1) / c).astype(int), 0, NX - 1)
    np.add.at(gm, (mi, mj), (gcell / c) ** 2)
    sh = cv2.warpAffine(gm, np.float32([[1, 0, -0.5], [0, 1, 1.0]]), gm.shape[::-1])
    sh = np.clip(cv2.GaussianBlur(sh, (0, 0), 1.3) * 1.3, 0, 1)
    m = mask
    nm, ng = m.sum(), len(sx)
    tgt = np.zeros((nm + ng, 3))
    tgt[:nm, 0], tgt[:nm, 1] = gx[m], gy[m]
    tgt[nm:, 0], tgt[nm:, 1], tgt[nm:, 2] = sx, sy, 4.3 * c
    hz = np.concatenate([h[m] * c, (np.where(kind == 3, 0.8, 1.1) + 0.3 * rng.random(ng)) * c])
    half = np.concatenate([np.full(nm, 0.47 * c), 0.47 * gcell])
    col = np.zeros((nm + ng, 3))
    col[:nm] = BLUE_BASE * (0.90 + 0.16 * rng.random((nm, 1)))
    col[:nm] *= (1 - 0.45 * sh[m])[:, None]
    col[nm:] = GOLD * (0.88 + 0.16 * rng.random((ng, 1)))
    col[nm:][kind == 3] *= 0.93
    gold = np.r_[np.zeros(nm), np.ones(ng)]
    delay = np.empty(nm + ng)
    delay[:nm] = 3.0 + 1.2 * (gx[m] + 1) / 2 + 0.4 * rng.random(nm)
    gk = np.empty(ng)
    gk[kind == 3] = 6.0 + 0.8 * rr[kind == 3]                    # ornament
    gk[kind == 1] = 6.2 + 1.0 * rr[kind == 1]                    # sun, outward
    gk[kind == 2] = 6.8 + 0.8 * np.clip(np.abs(sx[kind == 2] - 0.03) / 0.4, 0, 1)
    delay[nm:] = gk + 0.25 * rng.random(ng)
    cloud, appear, phase = scatter_particles(nm + ng, rng)
    late = rng.random(nm + ng) > np.r_[np.full(nm, 0.10), np.full(ng, 0.14)]
    appear[late] = delay[late] - 0.35          # most voxels emerge in flight
    return dict(target=tgt, hz=hz, half=half, col=col, gold=gold, delay=delay,
                offset=cloud - tgt * [1, 1, 0], appear=appear, phase=phase,
                swirl=rng.uniform(0.4, 1.1, nm + ng) * rng.choice([-1, 1], nm + ng),
                float_size=np.r_[np.full(nm, 0.6), np.full(ng, 1.6)],
                shadow=sh, kind=np.r_[np.zeros(nm, int), kind], rr=np.r_[np.zeros(nm), rr],
                n_map=nm, n_gold=ng)


BLUE_BASE = FLAG_BLUE * np.array([1.0, 1.03, 1.10])   # lit tops measured ~ #00ABC2


def assemble(sc, t, fly=1.4):
    """Floating particles -> map (3-6 s) -> golden symbols (6-9 s)."""
    p = np.clip((t - sc["delay"]) / fly, 0.0, 1.0)
    e = 1 - (1 - p) ** 3                                # ease-out cubic
    ph = sc["phase"][:, None] + [0.0, 2.1, 4.2]
    off = sc["offset"] + 0.04 * np.sin(0.7 * t + ph)    # gentle float
    a = (1 - e) * sc["swirl"]
    ca, sa = np.cos(a), np.sin(a)
    pos = sc["target"].copy()
    pos[:, 0] += (1 - e) * (ca * off[:, 0] - sa * off[:, 1])
    pos[:, 1] += (1 - e) * (sa * off[:, 0] + ca * off[:, 1])
    pos[:, 2] += (1 - e) * off[:, 2]
    show = smooth(sc["appear"], sc["appear"] + 0.8, t)
    grow = 1.0 + sc["float_size"] * (1 - e)            # larger while floating
    half = sc["half"] * show * grow
    hz = (1 - e) * 2 * half + e * sc["hz"] * show       # cube -> column
    land = np.exp(-((t - sc["delay"] - fly) / 0.12) ** 2)
    glow = (0.45 * (1 - e) ** 2 + 0.2 * land) * show
    return pos, half, hz, glow


def camera_pose(t):
    """Static framing; gentle rotation of the finished map at 12-15 s."""
    yaw = np.radians(7) * np.sin(np.pi * (t - 12) / 3) * smooth(11.6, 12.4, t)
    yaw += np.radians(2) * np.sin(2 * np.pi * t / 12) * (1 - smooth(10, 12, t))
    tilt = np.radians(30 + 1.5 * np.sin(np.pi * t / 15))
    dist = 3.4 - 0.12 * smooth(0, 15, t)
    cy, sy, ct, st = np.cos(yaw), np.sin(yaw), np.cos(tilt), np.sin(tilt)
    ry = np.array([[cy, 0, sy], [0, 1, 0], [-sy, 0, cy]])
    rt = np.array([[1, 0, 0], [0, ct, st], [0, -st, ct]])
    return ry @ rt, np.array([0.0, 0.0, -dist])


# ----------------------------------------------------- numba rasteriser
FACES = np.array([[4, 5, 7, 6], [0, 2, 3, 1], [1, 3, 7, 5],
                  [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4]], np.int64)
NORMALS = np.array([[0, 0, 1], [0, 0, -1], [1, 0, 0],
                    [-1, 0, 0], [0, 1, 0], [0, -1, 0]], np.float64)
LIGHTS = np.array([[0.25, 0.85, 0.45, 0.95, 0.92, 0.85],     # key
                   [-0.75, 0.50, -0.45, 0.85, 0.58, 0.22],   # golden rim L
                   [0.75, 0.50, -0.45, 0.85, 0.58, 0.22],    # golden rim R
                   [0.00, -0.20, 1.00, 0.25, 0.32, 0.38]], np.float64)


@njit(cache=True, fastmath=True)
def _tri(img, zb, al, x0, y0, z0, a0, x1, y1, z1, a1, x2, y2, z2, a2,
         r, g, b, side, hcells, u0, v0, u1, v1, u2, v2, lu, lv):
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
            m = 1.0
            if side:
                hv = w0 * a0 + w1 * a1 + w2 * a2
                hw = hv * hcells
                if hw - math.floor(hw) < 0.09 and hw > 0.2:
                    m = 0.62
                m *= 0.40 + 0.60 * hv
            else:   # soft anti-aliased bevel instead of hard gaps (no moire)
                u = w0 * u0 + w1 * u1 + w2 * u2
                v = w0 * v0 + w1 * v1 + w2 * v2
                d = min(min(u, 1 - u) * lu, min(v, 1 - v) * lv)
                m = 0.50 + 0.50 * min(max(d, 0.0) / 2.4, 1.0) ** 0.7
            zb[py, px] = z
            img[py, px, 0] = r * m
            img[py, px, 1] = g * m
            img[py, px, 2] = b * m
            al[py, px] = 1.0


@njit(cache=True, fastmath=True)
def raster_boxes(P, hxy, hz, col, emis, gold, M, T, f, cx, cy, cell, img, zb, al):
    cs = np.empty((8, 3))
    sx = np.empty(8)
    sy = np.empty(8)
    dz = np.empty(8)
    hv = np.empty(8)
    for i in range(P.shape[0]):
        if hz[i] <= 0.0 or hxy[i] <= 0.0:
            continue
        near = False
        for k in range(8):
            mx = P[i, 0] + (hxy[i] if k & 1 else -hxy[i])
            my = P[i, 1] + (hxy[i] if k & 2 else -hxy[i])
            mz = P[i, 2] + (hz[i] if k & 4 else 0.0)
            hv[k] = 1.0 if k & 4 else 0.0
            for j in range(3):
                cs[k, j] = M[j, 0] * mx + M[j, 1] * my + M[j, 2] * mz + T[j]
            if cs[k, 2] > -0.2:
                near = True
            sx[k] = cx + f * cs[k, 0] / (-cs[k, 2])
            sy[k] = cy - f * cs[k, 1] / (-cs[k, 2])
            dz[k] = -cs[k, 2]
        if near:
            continue
        g = gold[i]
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
            r = 0.10
            gg = 0.10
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
                s = (0.9 * sp ** 22) * g + (0.15 * sp ** 60) * (1 - g)
                sr += s * LIGHTS[li, 3]
                sg += s * LIGHTS[li, 4]
                sb += s * LIGHTS[li, 5]
            e = emis[i] * 1.6
            cr = col[i, 0] * (r + e) + sr * (0.5 + 0.5 * g * col[i, 0])
            cg = col[i, 1] * (gg + e) + sg * (0.5 + 0.5 * g * col[i, 1])
            cb = col[i, 2] * (b + e) + sb * (0.5 + 0.5 * g * col[i, 2])
            side = abs(NORMALS[fi, 2]) < 0.5
            hc = hz[i] / cell
            lu = math.hypot(sx[q[1]] - sx[q[0]], sy[q[1]] - sy[q[0]])
            lv = math.hypot(sx[q[2]] - sx[q[1]], sy[q[2]] - sy[q[1]])
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], hv[q[0]],
                 sx[q[1]], sy[q[1]], dz[q[1]], hv[q[1]],
                 sx[q[2]], sy[q[2]], dz[q[2]], hv[q[2]], cr, cg, cb, side, hc,
                 0.0, 0.0, 1.0, 0.0, 1.0, 1.0, lu, lv)
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], hv[q[0]],
                 sx[q[2]], sy[q[2]], dz[q[2]], hv[q[2]],
                 sx[q[3]], sy[q[3]], dz[q[3]], hv[q[3]], cr, cg, cb, side, hc,
                 0.0, 0.0, 1.0, 1.0, 0.0, 1.0, lu, lv)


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


# --------------------------------------------------------- golden title
def golden_title(text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ", width=W - 2 * SAFE_X - 40):
    """Metallic 3D letters: gradient face, bevel, 14 px extrusion."""
    path = os.path.join(FONTS, "PTSerif-Bold.ttf")   # full Kazakh Cyrillic
    bb = ImageFont.truetype(path, 200).getbbox(text)
    font = ImageFont.truetype(path, int(200 * width / (bb[2] - bb[0])))
    bb = font.getbbox(text)
    hh = 300
    img = Image.new("L", (W, hh), 0)
    x0 = (W - (bb[2] - bb[0])) // 2 - bb[0]
    ImageDraw.Draw(img).text((x0, hh // 2 - (bb[1] + bb[3]) // 2), text, font=font, fill=255)
    m = np.asarray(img, np.float32) / 255
    rows = np.where(m.max(1) > 0.5)[0]
    t = np.clip((np.arange(hh) - rows[0]) / (rows[-1] - rows[0]), 0, 1)
    stops = [(0, (1.0, 0.95, 0.68)), (0.35, (1.0, 0.80, 0.34)), (0.53, (0.70, 0.44, 0.10)),
             (0.62, (0.93, 0.68, 0.24)), (1.0, (1.0, 0.88, 0.52))]
    face = np.stack([np.interp(t, [s[0] for s in stops], [s[1][c] for s in stops])
                     for c in range(3)], -1)[:, None, :] * np.ones((1, W, 1))
    dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    bev = np.clip(dist / 4.5, 0, 1)
    gx = cv2.Sobel(bev, cv2.CV_32F, 1, 0) / 8
    gy = cv2.Sobel(bev, cv2.CV_32F, 0, 1) / 8
    face = face * np.clip(1 + 3.0 * (0.5 * gx + 0.85 * gy), 0.4, 1.8)[..., None]
    col = np.zeros((hh, W, 3), np.float32)
    alpha = np.zeros((hh, W), np.float32)
    depth = 14
    for k in range(depth, 0, -1):
        a = np.roll(m, k, axis=0)
        c = np.array([0.60, 0.37, 0.10]) * (1 - k / depth) + np.array([0.18, 0.09, 0.02]) * k / depth
        col = col * (1 - a[..., None]) + c * a[..., None]
        alpha = np.maximum(alpha, a)
    col = col * (1 - m[..., None]) + face * m[..., None]
    ys, xs = np.where(m > 0.6)
    pick = np.random.default_rng(9).choice(len(xs), min(len(xs), 9000), replace=False)
    return dict(col=col.astype(np.float32), alpha=alpha, face=m,
                glow=cv2.GaussianBlur(alpha, (0, 0), 16), y0=TITLE_CY - hh // 2, hh=hh,
                x_left=(W - (bb[2] - bb[0])) // 2, x_right=(W + (bb[2] - bb[0])) // 2,
                bottom=rows[-1] + depth, px=xs[pick], py=ys[pick])


def title_particles(T, t, rng_seed=12):
    """Golden particles fly in and form the letters (9-11 s)."""
    rng = np.random.default_rng(rng_seed)
    n = len(T["px"])
    sx = T["px"] + rng.normal(0, 520, n)
    sy = T["py"] + T["y0"] + rng.normal(-260, 300, n)
    d = 9.0 + 1.0 * (T["px"] - T["x_left"]) / (T["x_right"] - T["x_left"])
    p = np.clip((t - d - 0.3 * rng.random(n)) / 1.1, 0, 1)
    e = 1 - (1 - p) ** 3
    x = sx + (T["px"] - sx) * e
    y = sy + (T["py"] + T["y0"] - sy) * e
    a = smooth(8.8, 9.4, t) * (1 - smooth(10.4, 11.3, t))
    return x, y, a * (0.35 + 0.65 * (p > 0))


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
    """The editor types the real functions of this file, each one while
    the part of the animation it drives is on screen."""
    src = inspect.getsource
    return [("import numpy as np\nimport cairosvg\nfrom numba import njit\n\n"
             + src(scatter_particles), 0.15, 3.0),
            ("\n" + src(sample_kazakhstan_voxels), 3.0, 6.0),
            ("\n" + src(flag_gold_alpha) + "\n" + src(voxelize_svg), 6.0, 9.0),
            ("\n" + src(title_particles), 9.0, 12.0),
            ("\n" + src(camera_pose), 12.0, 14.6)]


class CodePanel:
    FS, LH, TOP, GUT = 34, 50, 44, 120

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
        # hard wrap into visual lines
        maxc = int((W - self.GUT - 70) // self.cw)
        self.vl = []                    # (start_char, end_char, start_col)
        self.first_vl = []              # first visual line of each line
        pos = 0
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
        # typing schedule (indentation instant, short pause at line ends)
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
        self.vis = (H - PANEL_Y - self.TOP - 20) // self.LH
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
        img = Image.new("RGB", (W, ph), (6, 7, 10))
        d = ImageDraw.Draw(img)
        d.line([0, 1, W, 1], fill=(40, 34, 22), width=2)
        n = self.typed(t)
        cv, cc = self.cursor(n)
        sc = self.scroll[fr]
        first = int(sc // self.LH)
        lnum = {v: i + 1 for i, v in enumerate(self.first_vl)}
        for v in range(first, min(first + self.vis + 2, cv + 1)):
            y = self.TOP + v * self.LH - sc
            if y < self.TOP - self.LH or y > ph:
                continue
            if v == cv:
                d.rectangle([0, y - 6, W, y + self.LH - 10], fill=(16, 19, 26))
            if v in lnum:
                s = str(lnum[v])
                d.text((self.GUT - 30 - self.font.getlength(s), y), s, font=self.font,
                       fill=(200, 205, 214) if v == cv else (78, 84, 94))
            a, b, col = self.vl[v]
            b = min(b, n)
            k = a
            while k < b:
                c = self.cls[k]
                j = k
                while j < b and self.cls[j] == c:
                    j += 1
                d.text((self.GUT + (col + k - a) * self.cw, y), self.text[k:j],
                       font=self.ifont if c == "com" else self.font, fill=PALETTE[c])
                k = j
        typing = n < len(self.text) and t - self.times[n] < 0.3
        if typing or (t % 1.06) < 0.53:
            x = self.GUT + cc * self.cw
            y = self.TOP + cv * self.LH - sc
            d.rectangle([x + 1, y + 2, x + 5, y + self.LH - 12], fill=(235, 238, 242))
        top_fade = np.clip((np.arange(ph) - 6) / 34.0, 0, 1)[:, None, None]
        return np.asarray(img, np.float32) / 255 * top_fade


# --------------------------------------------------------------- renderer
class Renderer:
    def __init__(self):
        self.s = build_scene()
        self.title = golden_title()
        self.code = CodePanel()
        self.cell = 2.0 / NX
        self.hs = PANEL_Y * SS
        self.img = np.zeros((self.hs, W * SS, 3), np.float32)
        self.zb = np.full((self.hs, W * SS), np.inf, np.float32)
        self.al = np.zeros((self.hs, W * SS), np.float32)
        self.f = MAP_W_PX / 2 * 3.4
        self.cx, self.cy = W / 2, MAP_CY
        rng = np.random.default_rng(7)
        n = 1500
        z = rng.uniform(1.6, 6.5, n)
        hw, hh = W / 2 / self.f * z * 1.1, PANEL_Y / 2 / self.f * z * 1.25
        self.pt = dict(x=rng.uniform(-1, 1, n) * hw, y=rng.uniform(-1, 1, n) * hh, z=z,
                       hh=hh, vy=rng.uniform(0.01, 0.045, n) * z / 3,
                       ph=rng.uniform(0, 2 * np.pi, n), fr=rng.uniform(0.5, 2.5, n),
                       r=rng.uniform(0.0010, 0.0028, n), b=rng.uniform(0.3, 1.0, n),
                       bokeh=rng.random(n) < 0.04)
        q = (W // 4, PANEL_Y // 4)
        yy, xx = np.mgrid[0:q[1], 0:q[0]].astype(np.float32)
        self.rays = []
        for sx, sy, aim in [(-30, -60, (300, 330)), (q[0] + 30, -60, (240, 330))]:
            self.rays.append((np.arctan2(yy - sy, xx - sx), np.hypot(yy - sy, xx - sx),
                              math.atan2(aim[1] - sy, aim[0] - sx)))
        self.rf = rng.uniform(8, 90, 40)
        self.rp = rng.uniform(0, 2 * np.pi, 40)
        self.rs = rng.uniform(-0.4, 0.4, 40)

    def god_rays(self, t):
        acc = np.zeros(self.rays[0][0].shape + (3,), np.float32)
        for th, dist, thc in self.rays:
            env = np.exp(-((th - thc) / 0.42) ** 2)
            st = sum(np.sin(f * th + p + s * t) for f, p, s in zip(self.rf, self.rp, self.rs))
            st = np.clip(0.5 + st / 9, 0, 1) ** 2.2
            fall = np.exp(-dist / 330) * (0.3 + 0.7 * st) + 1.2 * np.exp(-dist / 55)
            acc += (env * fall)[..., None] * np.array([1.0, 0.64, 0.22], np.float32)
        k = 0.38 * smooth(0.0, 2.5, t) * (1 + 0.15 * smooth(8.5, 10, t))
        return cv2.resize(acc * k, (W, PANEL_Y), interpolation=cv2.INTER_LINEAR)

    def frame(self, fr):
        t = fr / FPS
        s = self.s
        pos, half, hz, glow = assemble(s, t)
        wave = np.exp(-((s["rr"] - 2.2 * (t - 9.0)) / 0.3) ** 2) * (t > 9.0) * s["gold"]
        glow = glow + 0.35 * wave
        M, T = camera_pose(t)
        self.img.fill(0)
        self.zb.fill(np.inf)
        self.al.fill(0)
        raster_boxes(pos, half, hz, s["col"], glow, s["gold"], M, T,
                     self.f * SS, self.cx * SS, self.cy * SS, self.cell,
                     self.img, self.zb, self.al)
        mp = cv2.resize(self.img, (W, PANEL_Y), interpolation=cv2.INTER_AREA)
        ma = cv2.resize(self.al, (W, PANEL_Y), interpolation=cv2.INTER_AREA)[..., None]
        depth = self.zb.reshape(PANEL_Y, SS, W, SS).min(axis=(1, 3))
        out = np.zeros((H, W, 3), np.float32)
        top = self.god_rays(t)
        out[:PANEL_Y] = top * (1 - ma) + mp
        # golden dust (occluded by the map)
        p = self.pt
        y = (p["y"] + p["vy"] * t + p["hh"]) % (2 * p["hh"]) - p["hh"]
        x = p["x"] + 0.03 * np.sin(p["fr"] * t * 0.5 + p["ph"])
        sx = self.cx + self.f * x / p["z"]
        sy = self.cy - self.f * y / p["z"]
        tw = 0.55 + 0.45 * np.sin(p["fr"] * t * 2 + p["ph"])
        rad = np.where(p["bokeh"], 12 + 22 * p["r"] / 0.0028, self.f * p["r"] / p["z"])
        inten = np.where(p["bokeh"], 0.05, 0.6) * p["b"] * tw * smooth(0.2, 2.5, t)
        ok = (sy < PANEL_Y - 10) & (sx > -60) & (sx < W + 60) & (sy > -60)
        dz = np.where(p["bokeh"], 0.0, p["z"])
        nok = ok.sum()
        dmap = np.full((H, W), np.inf, np.float32)
        dmap[:PANEL_Y] = depth
        splat(out, dmap, sx[ok], sy[ok], dz[ok], rad[ok], inten[ok],
              p["bokeh"][ok].astype(np.int64), np.full(nok, 1.0), np.full(nok, 0.72),
              np.full(nok, 0.30))
        # title: particles gather, then the solid metallic letters appear
        T_ = self.title
        px, py, pa = title_particles(T_, t)
        if pa.max() > 0:
            n = len(px)
            splat(out, np.full((H, W), np.inf, np.float32), px, py, np.zeros(n),
                  np.full(n, 2.2), pa * 0.55, np.zeros(n, np.int64), np.full(n, 1.0),
                  np.full(n, 0.76), np.full(n, 0.32))
        rv = smooth(10.2, 11.4, t)
        if rv > 0:
            y0 = T_["y0"]
            reg = out[y0:y0 + T_["hh"]]
            a = (T_["alpha"] * rv)[..., None]
            col = T_["col"].copy()
            xs = np.arange(W, dtype=np.float32)[None, :]
            yy = np.arange(T_["hh"], dtype=np.float32)[:, None]
            k = smooth(11.6, 12.8, t)
            if 0 < k < 1:
                sxp = T_["x_left"] - 300 + (T_["x_right"] - T_["x_left"] + 600) * k
                band = np.exp(-((xs - sxp + 0.5 * (yy - T_["hh"] / 2)) / 60) ** 2)
                col += (band * T_["face"] * 1.0)[..., None] * np.array([1.0, 0.9, 0.7], np.float32)
            reg += (T_["glow"] * rv)[..., None] * np.array([1.0, 0.62, 0.15], np.float32) * 0.28
            reg[:] = reg * (1 - a) + col * a
            ly = T_["bottom"] + 22
            prof = np.exp(-((xs - W / 2) / 760) ** 4) * rv
            yv = yy - ly
            reg += ((1.3 * np.exp(-(yv / 1.8) ** 2) + 0.12 * np.exp(-(yv / 12) ** 2)) * prof)[..., None] \
                * np.array([1.0, 0.72, 0.30], np.float32)
        # restrained bloom + soft tone map
        hi = np.maximum(out[:PANEL_Y] - 0.85, 0)
        small = cv2.resize(hi, (W // 4, PANEL_Y // 4), interpolation=cv2.INTER_AREA)
        bl = cv2.GaussianBlur(small, (0, 0), 4) * 0.35 + cv2.GaussianBlur(small, (0, 0), 18) * 0.4
        out[:PANEL_Y] += cv2.resize(bl, (W, PANEL_Y), interpolation=cv2.INTER_LINEAR)
        knee = 0.82
        over = np.maximum(out - knee, 0)
        out = np.minimum(out, knee) + (1 - knee) * (1 - np.exp(-over / (1 - knee)))
        out[PANEL_Y:] = self.code.render(fr)
        return (np.clip(out, 0, 1) * 255 + 0.5).astype(np.uint8)


_R = None


def _init():
    global _R
    _R = Renderer()


def _work(fr):
    return _R.frame(fr).tobytes()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--preview", help="comma separated seconds -> PNG stills")
    ap.add_argument("--out", default=os.path.join(HERE, "..", "Tauelsizdikke_35_zhyl_9x16_4K.mp4"))
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    a = ap.parse_args()
    if a.preview:
        _init()
        for ts in a.preview.split(","):
            fr = min(NF - 1, int(round(float(ts) * FPS)))
            t0 = time.time()
            Image.fromarray(_R.frame(fr)).save(os.path.join(HERE, f"preview_{fr:03d}.png"))
            print(f"frame {fr}: {time.time() - t0:.2f}s  map={_R.s['n_map']} gold={_R.s['n_gold']}")
        return
    import multiprocessing as mp
    cmd = ["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24",
           "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "slow",
           "-crf", "16", "-maxrate", "40M", "-bufsize", "80M", "-pix_fmt", "yuv420p",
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
