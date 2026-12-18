#!/usr/bin/env python3
"""ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ — procedural 3D voxel map of Kazakhstan.

3840x2160, 30 fps, 15 s.  Everything is generated from code:
  * the border comes from Natural Earth 1:10m (kazakhstan.geojson), projected
    with a Lambert conformal conic projection and voxelised on a grid;
  * every voxel is a real 3D box rasterised with a z-buffer (numba);
  * sun, eagle and ornament are procedural vector shapes turned into raised
    golden voxels; relief comes from fractal noise + mountain ridges;
  * the golden title is extruded and bevelled, the code panel types this file.

Usage:
  python3 kazakhstan_independence_35.py                 # full render -> MP4
  python3 kazakhstan_independence_35.py --preview 3,8,12  # PNG stills
Requires: numpy, numba, opencv-python-headless, pillow, pygments, ffmpeg.
"""
import argparse
import inspect
import json
import math
import os
import subprocess
import sys
import time

import cv2
import numpy as np
from numba import njit
from PIL import Image, ImageDraw, ImageFont
from pygments.lexers import PythonLexer
from pygments.token import Token

W, H, FPS, DUR = 3840, 2160, 30, 15.0
NF = int(FPS * DUR)
SS = 2                      # supersampling of the voxel layer
PANEL_Y = H - H // 4        # bottom 25 % = code panel
NX = 420                    # voxel columns across the country
HERE = os.path.dirname(os.path.abspath(__file__))
FONT_DIR = os.path.join(HERE, "fonts")
GEOJSON = os.path.join(HERE, "kazakhstan.geojson")

TURQUOISE = np.array([0.0, 0.70, 0.86], np.float32)
GOLD = np.array([1.0, 0.74, 0.16], np.float32)
PROJ = {}                   # normalisation of projected coordinates

# Mountain systems (lon, lat, sigma_lon, sigma_lat, amplitude in voxels)
MOUNTAINS = [(85.5, 49.3, 1.8, 0.9, 2.6),   # Altai
             (80.0, 45.2, 1.8, 0.6, 2.0),   # Zhetysu Alatau
             (77.5, 43.1, 3.0, 0.5, 2.6),   # Tian Shan / Ile Alatau
             (69.3, 43.4, 1.6, 0.4, 1.0),   # Karatau
             (58.6, 49.0, 0.5, 1.3, 0.8),   # Mugodzhary
             (74.0, 48.6, 5.0, 1.6, 0.9)]   # Saryarka uplands


# ----------------------------------------------------------------- geometry
def load_rings(path):
    g = json.load(open(path, encoding="utf-8"))["geometry"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    return [[np.asarray(r, float) for r in poly] for poly in polys]


def lambert_conic(lonlat, lat1=45.0, lat2=52.0, lat0=48.0, lon0=67.0):
    p1, p2, p0 = np.radians([lat1, lat2, lat0])
    t = lambda p: np.tan(np.pi / 4 + p / 2)
    n = np.log(np.cos(p1) / np.cos(p2)) / np.log(t(p2) / t(p1))
    F = np.cos(p1) * t(p1) ** n / n
    lon, lat = np.radians(lonlat[:, 0] - lon0), np.radians(lonlat[:, 1])
    rho, rho0 = F / t(lat) ** n, F / t(p0) ** n
    return np.column_stack([rho * np.sin(n * lon), rho0 - rho * np.cos(n * lon)])


def to_norm(xy):
    return (xy - PROJ["mid"]) * PROJ["scale"]


def rasterize(polys, nx, supersample=4):
    allp = np.concatenate([p[0] for p in polys])
    lo, hi = allp.min(0), allp.max(0)
    PROJ.update(mid=(lo + hi) / 2, scale=2.0 / (hi[0] - lo[0]))
    c = 2.0 / nx
    ny = int(math.ceil((hi[1] - lo[1]) * PROJ["scale"] / c)) + 2
    s = supersample
    img = Image.new("L", (nx * s, ny * s), 0)
    d = ImageDraw.Draw(img)
    pix = lambda r: [((x + 1) / c * s, (ny / 2 - y / c) * s) for x, y in to_norm(r)]
    for poly in polys:
        d.polygon(pix(poly[0]), fill=255)       # holes (Baikonur lease) stay filled
    cov = np.asarray(img, np.float32).reshape(ny, s, nx, s).mean((1, 3)) / 255
    gx, gy = np.meshgrid(-1 + (np.arange(nx) + 0.5) * c, (ny / 2 - np.arange(ny) - 0.5) * c)
    return cov > 0.5, np.stack([gx, gy])


def fbm(x, y, octaves=5, seed=35):
    lat = np.random.default_rng(seed).random((256, 256))
    tot, amp, norm = np.zeros_like(x), 0.5, 0.0
    for o in range(octaves):
        X, Y = x * 2 ** o + 17.3 * o, y * 2 ** o + 9.1 * o
        xi, yi = np.floor(X).astype(int), np.floor(Y).astype(int)
        u, v = X - xi, Y - yi
        u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
        a, b = lat[yi % 256, xi % 256], lat[yi % 256, (xi + 1) % 256]
        cc, dd = lat[(yi + 1) % 256, xi % 256], lat[(yi + 1) % 256, (xi + 1) % 256]
        tot += amp * ((a * (1 - u) + b * u) * (1 - v) + (cc * (1 - u) + dd * u) * v)
        norm += amp
        amp *= 0.5
    return tot / norm * 2 - 1


def ridge(gx, gy, mountains):
    h = np.zeros_like(gx)
    for lon, lat, slon, slat, amp in mountains:
        (cx, cy), (ex, _), (_, ey) = to_norm(lambert_conic(np.array(
            [[lon, lat], [lon + slon, lat], [lon, lat + slat]])))
        sx, sy = abs(ex - cx), abs(ey - cy)
        h += amp * np.exp(-((gx - cx) / sx) ** 2 - ((gy - cy) / sy) ** 2)
    return h


def sample_kazakhstan_voxels(geojson, nx=NX):
    rings = load_rings(geojson)                    # Natural Earth 1:10m border
    xy = [[lambert_conic(r) for r in poly] for poly in rings]
    mask, grid = rasterize(xy, nx, supersample=4)  # accurate coverage per cell
    gx, gy = grid[:, mask]
    h = 5.0 + 0.9 * fbm(gx * 3.1, gy * 3.1, octaves=5)   # procedural relief
    h += ridge(gx, gy, MOUNTAINS)                  # Altai / Tian Shan
    return np.column_stack([gx, gy, h]), mask


# ---------------------------------------------------- emblem & ornament art
def emblem_image(res=1800):
    """Sun with 32 rays + steppe eagle in local units (sun radius = 1).
    Pixel values: 1 sun, 2 eagle, 3 eagle feather groove."""
    img = Image.new("L", (res, res), 0)
    d = ImageDraw.Draw(img)
    S = res / 4.4
    P = lambda u, v: (res / 2 + u * S, res / 2 - (v + 0.2) * S)
    d.ellipse([P(-0.56, 0.56), P(0.56, -0.56)], fill=1)
    for k in range(32):
        a, w = 2 * np.pi * k / 32, 2 * np.pi / 32 * 0.36
        pts = [(0.66 * np.cos(a - w), 0.66 * np.sin(a - w)),
               (0.84 * np.cos(a - w * 0.45), 0.84 * np.sin(a - w * 0.45)),
               (1.02 * np.cos(a), 1.02 * np.sin(a)),
               (0.84 * np.cos(a + w * 0.45), 0.84 * np.sin(a + w * 0.45)),
               (0.66 * np.cos(a + w), 0.66 * np.sin(a + w))]
        d.polygon([P(u, v) for u, v in pts], fill=1)
    bez = lambda p0, p1, p2, t: ((1 - t) ** 2 * np.array(p0) + 2 * (1 - t) * t * np.array(p1)
                                 + t ** 2 * np.array(p2))
    for side in (-1, 1):
        lead = [(0.10, -0.66), (0.35, -0.60), (0.70, -0.50), (1.05, -0.38),
                (1.38, -0.24), (1.66, -0.10), (1.82, -0.02)]
        poly = list(lead)
        ts = np.linspace(0.0, 1.0, 11)
        grooves = []
        for k in range(10):
            t0, t1 = ts[k], ts[k + 1]
            b0 = bez((1.82, -0.02), (1.25, -0.85), (0.18, -1.02), t0)
            b1 = bez((1.82, -0.02), (1.25, -0.85), (0.18, -1.02), t1)
            tm = (t0 + t1) / 2
            bm = bez((1.82, -0.02), (1.25, -0.85), (0.18, -1.02), tm)
            tang = b1 - b0
            nrm = np.array([tang[1], -tang[0]])
            nrm /= np.linalg.norm(nrm)
            if nrm[1] > 0:
                nrm = -nrm
            tip = bm + nrm * 0.30 * (1 - 0.6 * tm) - tang * 0.25
            poly += [tuple(b0), tuple(tip)]
            grooves.append((tuple(b0), tuple(b0 + (np.array(lead[min(6, 6 - int(t0 * 6))]) - b0) * 0.55)))
        poly += [(0.18, -1.02), (0.05, -0.9)]
        d.polygon([P(side * u, v) for u, v in poly], fill=2)
        for a, b in grooves[1:]:
            d.line([P(side * a[0], a[1]), P(side * b[0], b[1])], fill=3, width=int(0.045 * S))
        cov = [(0.25 + 1.5 * t, -0.68 + 0.5 * t ** 1.4) for t in np.linspace(0, 1, 12)]
        d.line([P(side * u, v - 0.1) for u, v in cov], fill=3, width=int(0.04 * S))
    d.ellipse([P(-0.21, -0.62), P(0.21, -1.48)], fill=2)                  # body
    d.ellipse([P(-0.18, -0.54), P(0.12, -0.80)], fill=2)                  # head
    d.polygon([P(-0.14, -0.58), P(-0.34, -0.68), P(-0.25, -0.73), P(-0.13, -0.74)], fill=2)
    d.ellipse([P(-0.09, -0.61), P(-0.04, -0.66)], fill=3)                 # eye
    d.polygon([P(-0.15, -1.38), P(0.15, -1.38), P(0.30, -1.92), P(0.15, -1.86),
               P(0.0, -1.96), P(-0.15, -1.86), P(-0.30, -1.92)], fill=2)  # tail
    for u in (-0.1, 0.0, 0.1):
        d.line([P(u, -1.55), P(u * 1.8, -1.85)], fill=3, width=int(0.03 * S))
    return np.asarray(img), S


def ornament_image(width_px=240, units=7):
    """Koshkar-muiz (ram horn) motif repeated along a vertical band.
    Band-local units: u in [0,1] across, v along (0..units*1.6)."""
    S = width_px
    hgt = int(units * 1.6 * S)
    img = Image.new("L", (S, hgt), 0)
    d = ImageDraw.Draw(img)
    lw = max(2, int(0.075 * S))
    d.rectangle([0, 0, int(0.07 * S), hgt], fill=1)
    d.rectangle([S - int(0.07 * S), 0, S, hgt], fill=1)
    for i in range(units):
        vc = (i + 0.5) * 1.6
        P = lambda u, v: (u * S, v * S)
        d.polygon([P(0.5, vc - 0.24), P(0.62, vc), P(0.5, vc + 0.24), P(0.38, vc)], fill=1)
        for sv in (-1, 1):
            for su in (-1, 1):
                th = np.linspace(0, 2.1 * np.pi, 60)
                r = 0.17 * (1 - th / (2.6 * np.pi))
                cx, cy = 0.5 + su * 0.2, vc + sv * 0.5
                pts = [(0.5, vc + sv * 0.24)] + [
                    (cx + su * r_ * np.cos(np.pi - t_), cy + sv * (-r_ * np.sin(np.pi - t_) * -1))
                    for r_, t_ in zip(r, th)]
                d.line([P(u, v) for u, v in pts], fill=1, width=lw, joint="curve")
        d.line([P(0.2, vc + 0.8), P(0.8, vc + 0.8)], fill=1, width=lw)
    return np.asarray(img), S


def emblem_materials(vox, sun_xy=(0.06, 0.17), sun_r=0.205):
    """Material per voxel: 0 map, 1 sun, 2 eagle, 3 groove, 4 ornament."""
    gx, gy = vox[:, 0], vox[:, 1]
    art, S = emblem_image()
    u, v = (gx - sun_xy[0]) / sun_r, (gy - sun_xy[1]) / sun_r
    px = np.clip((art.shape[1] / 2 + u * S).astype(int), 0, art.shape[1] - 1)
    py = np.clip((art.shape[0] / 2 - (v + 0.2) * S).astype(int), 0, art.shape[0] - 1)
    inside = (np.abs(u) < 2.2) & (np.abs(v + 0.2) < 2.2)
    mat = np.where(inside, art[py, px], 0).astype(np.int32)
    # ornament band on the western edge
    x0, bw = -0.915, 0.075
    cell = 2.0 / NX
    band = (gx > x0) & (gx < x0 + bw)
    ys = gy[band]
    y_hi, y_lo = np.percentile(ys, 92), np.percentile(ys, 14)
    orn, OS = ornament_image()
    ou = (gx - x0) / bw
    ov = (y_hi - gy) / bw
    sel = band & (gy < y_hi) & (gy > y_lo)
    oy = np.clip((ov * OS).astype(int), 0, orn.shape[0] - 1)
    ox = np.clip((ou * OS).astype(int), 0, orn.shape[1] - 1)
    cap = sel & ((gy > y_hi - 1.2 * cell) | (gy < y_lo + 1.2 * cell))
    mat[(sel & (orn[oy, ox] > 0)) | cap] = 4
    return mat, np.hypot(u, v)


# --------------------------------------------------------------- animation
def smooth(a, b, t):
    x = np.clip((t - a) / (b - a), 0.0, 1.0)
    return x * x * (3 - 2 * x)


def build_scene():
    vox, mask = sample_kazakhstan_voxels(GEOJSON)
    mat, r_sun = emblem_materials(vox)
    rng = np.random.default_rng(35)
    n = len(vox)
    col = np.tile(TURQUOISE, (n, 1)) * (0.86 + 0.24 * rng.random((n, 1)))
    col[:, 1:] += 0.05 * (vox[:, 2:3] - 5.0)
    gold = np.isin(mat, (1, 2, 3, 4))
    col[gold] = GOLD * (0.92 + 0.12 * rng.random((gold.sum(), 1)))
    col[mat == 3] *= 0.72
    col[mat == 4] = GOLD * np.array([0.92, 0.86, 0.9]) * 0.9
    h = vox[:, 2].copy()
    h[mat == 1] += 1.3 + 1.4 * np.clip(1 - (r_sun[mat == 1] / 0.56) ** 2, 0, 1)
    h[mat == 2] += 1.7
    h[mat == 3] += 0.8
    h[mat == 4] += 0.7
    # assembly schedule: west -> east sweep for the map, gold rain for emblem
    delay = 0.4 + 3.7 * (vox[:, 0] + 1) / 2 + 1.1 * rng.random(n)
    em = np.isin(mat, (1, 2, 3))
    delay[em] = 5.3 + 1.1 * np.clip(r_sun[em] / 2.0, 0, 1) + 0.8 * rng.random(em.sum())
    orn = mat == 4
    delay[orn] = 4.4 + 1.6 * (0.6 - vox[orn, 1]) + 0.5 * rng.random(orn.sum())
    dirs = rng.normal(size=(n, 3))
    dirs[:, 2] = np.abs(dirs[:, 2]) + 0.6
    dirs /= np.linalg.norm(dirs, axis=1, keepdims=True)
    offset = dirs * rng.uniform(0.5, 1.7, (n, 1))
    offset[gold] = np.column_stack([rng.normal(0, 0.12, (gold.sum(), 2)),
                                    rng.uniform(0.9, 1.8, gold.sum())])
    swirl = rng.uniform(1.0, 2.6, n) * rng.choice([-1, 1], n)
    return dict(vox=vox.astype(np.float32), mat=mat, h=h.astype(np.float32),
                col=col.astype(np.float32), delay=delay, offset=offset, swirl=swirl,
                gold=gold.astype(np.float32), r_sun=r_sun, n=n)


def assemble(scene, t, fly=1.7):
    """Voxel particles fly from a scattered cloud into the map (ease-out)."""
    p = np.clip((t - scene["delay"]) / fly, 0.0, 1.0)
    e = 1 - (1 - p) ** 3
    ang = (1 - e) * scene["swirl"]
    ox, oy, oz = scene["offset"].T
    ca, sa = np.cos(ang), np.sin(ang)
    pos = scene["vox"].copy()
    pos[:, 0] += (1 - e) * (ca * ox - sa * oy)
    pos[:, 1] += (1 - e) * (sa * ox + ca * oy)
    pos[:, 2] = (1 - e) * oz
    scale = np.where(t >= scene["delay"], 0.3 + 0.7 * e, 0.0)
    land = np.exp(-((t - scene["delay"] - fly) / 0.12) ** 2)
    glow = 1.5 * (1 - e) ** 2 * (scale > 0) + 0.5 * land
    wave = np.exp(-((scene["r_sun"] - 2.6 * (t - 8.1)) / 0.25) ** 2) * (t > 8.1)
    glow += 0.9 * wave * scene["gold"]
    return pos, scale, glow


def camera_pose(t):
    """Gentle rotation of the finished map + slow push-in."""
    yaw = np.radians(12) * np.sin(2 * np.pi * (t - 6.5) / 13) * smooth(5, 8, t) \
        - np.radians(7) * (1 - smooth(0, 6.5, t))
    tilt = np.radians(39 + 2.0 * np.sin(2 * np.pi * t / 15))
    dist = 3.4 - 0.18 * smooth(0, 15, t)
    ry = np.array([[np.cos(yaw), 0, np.sin(yaw)], [0, 1, 0], [-np.sin(yaw), 0, np.cos(yaw)]])
    rt = np.array([[1, 0, 0], [0, np.cos(tilt), np.sin(tilt)], [0, -np.sin(tilt), np.cos(tilt)]])
    return ry @ rt, np.array([0.0, 0.0, -dist])


# ------------------------------------------------------- numba rasteriser
FACES = np.array([[4, 5, 7, 6], [0, 2, 3, 1], [1, 3, 7, 5],
                  [0, 4, 6, 2], [2, 6, 7, 3], [0, 1, 5, 4]], np.int64)
NORMALS = np.array([[0, 0, 1], [0, 0, -1], [1, 0, 0],
                    [-1, 0, 0], [0, 1, 0], [0, -1, 0]], np.float64)
LIGHTS = np.array([[0.25, 0.85, 0.45, 1.00, 0.95, 0.85],     # key, warm white
                   [-0.75, 0.50, -0.45, 1.00, 0.68, 0.25],   # golden rim left
                   [0.75, 0.50, -0.45, 1.00, 0.68, 0.25],    # golden rim right
                   [0.00, -0.20, 1.00, 0.30, 0.42, 0.50]], np.float64)


@njit(cache=True, fastmath=True)
def _tri(img, zb, al, x0, y0, z0, a0, x1, y1, z1, a1, x2, y2, z2, a2,
         r, g, b, side, hcells):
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
                fr = hw - math.floor(hw)
                if fr < 0.09 and hw > 0.2:
                    m = 0.62
                m *= 0.42 + 0.58 * hv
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
        if hz[i] <= 0.0:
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
            r = 0.12
            gg = 0.12
            b = 0.12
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
                s = (1.1 * sp ** 26) * g + (0.22 * sp ** 60) * (1 - g)
                sr += s * LIGHTS[li, 3]
                sg += s * LIGHTS[li, 4]
                sb += s * LIGHTS[li, 5]
            e = emis[i] * 1.8
            cr = col[i, 0] * (r + e) + sr * (0.5 + 0.5 * g * col[i, 0])
            cg = col[i, 1] * (gg + e) + sg * (0.5 + 0.5 * g * col[i, 1])
            cb = col[i, 2] * (b + e) + sb * (0.5 + 0.5 * g * col[i, 2])
            side = abs(NORMALS[fi, 2]) < 0.5
            hc = hz[i] / cell
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], hv[q[0]],
                 sx[q[1]], sy[q[1]], dz[q[1]], hv[q[1]],
                 sx[q[2]], sy[q[2]], dz[q[2]], hv[q[2]], cr, cg, cb, side, hc)
            _tri(img, zb, al, sx[q[0]], sy[q[0]], dz[q[0]], hv[q[0]],
                 sx[q[2]], sy[q[2]], dz[q[2]], hv[q[2]],
                 sx[q[3]], sy[q[3]], dz[q[3]], hv[q[3]], cr, cg, cb, side, hc)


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


# ------------------------------------------------------------ golden title
def golden_title(text="ТӘУЕЛСІЗДІККЕ 35 ЖЫЛ", width=2400, y_center=1395):
    """Extruded, bevelled 3D gold letters (face + 18 px extrusion + glow)."""
    font = ImageFont.truetype(os.path.join(FONT_DIR, "PTSerif-Bold.ttf"), 200)
    bb = font.getbbox(text)
    font = ImageFont.truetype(os.path.join(FONT_DIR, "PTSerif-Bold.ttf"),
                              int(200 * width / (bb[2] - bb[0])))
    bb = font.getbbox(text)
    img = Image.new("L", (W, 420), 0)
    oy = 210 - (bb[1] + bb[3]) // 2
    ImageDraw.Draw(img).text(((W - (bb[2] - bb[0])) // 2 - bb[0], oy), text, font=font, fill=255)
    m = np.asarray(img, np.float32) / 255
    rows = np.where(m.max(1) > 0.5)[0]
    t = np.clip((np.arange(420) - rows[0]) / (rows[-1] - rows[0]), 0, 1)[:, None]
    stops = [(0, (1.0, 0.95, 0.66)), (0.33, (1.0, 0.78, 0.30)), (0.52, (0.74, 0.44, 0.08)),
             (0.60, (0.95, 0.66, 0.22)), (1.0, (1.0, 0.88, 0.50))]
    face = np.stack([np.interp(t[:, 0], [s[0] for s in stops], [s[1][c] for s in stops])
                     for c in range(3)], -1)[:, None, :] * np.ones((1, W, 1))
    dist = cv2.distanceTransform((m > 0.5).astype(np.uint8), cv2.DIST_L2, 5)
    bev = np.clip(dist / 6.0, 0, 1)
    gx = cv2.Sobel(bev, cv2.CV_32F, 1, 0) / 8
    gy = cv2.Sobel(bev, cv2.CV_32F, 0, 1) / 8
    shade = np.clip(1 + 3.2 * (0.5 * gx + 0.85 * gy), 0.35, 1.9)[..., None]
    face = face * shade
    col = np.zeros((420, W, 3), np.float32)
    alpha = np.zeros((420, W), np.float32)
    depth = 18
    for k in range(depth, 0, -1):
        a = np.roll(m, k, axis=0)
        c = np.array([0.62, 0.38, 0.10]) * (1 - k / depth) + np.array([0.20, 0.10, 0.02]) * k / depth
        col = col * (1 - a[..., None]) + c * a[..., None]
        alpha = np.maximum(alpha, a)
    col = col * (1 - m[..., None]) + face * m[..., None]
    glow = cv2.GaussianBlur(alpha, (0, 0), 22)
    y0 = y_center - 210
    return dict(col=col.astype(np.float32), alpha=alpha, face=m, glow=glow, y0=y0,
                x_left=(W - (bb[2] - bb[0])) // 2, x_right=(W + (bb[2] - bb[0])) // 2,
                bottom=y0 + rows[-1] + depth)


# ------------------------------------------------------------- code panel
PALETTE = {"kw": (198, 120, 221), "fn": (97, 175, 239), "str": (152, 195, 121),
           "num": (209, 154, 102), "com": (127, 132, 142), "op": (86, 182, 194),
           "cls": (229, 192, 123), "txt": (171, 178, 191), "self": (224, 108, 117)}


def token_class(tok):
    if tok in Token.Comment:
        return "com"
    if tok in Token.Keyword:
        return "kw"
    if tok in Token.Literal.String:
        return "str"
    if tok in Token.Literal.Number:
        return "num"
    if tok in Token.Name.Function or tok in Token.Name.Builtin:
        return "fn"
    if tok in Token.Name.Class or tok in Token.Name.Namespace or tok in Token.Name.Decorator:
        return "cls"
    if tok in Token.Name.Builtin.Pseudo:
        return "self"
    if tok in Token.Operator:
        return "op"
    return "txt"


def code_snippet():
    """The panel types the real functions of this very file, in sync with the
    stage of the animation they drive."""
    head = "import numpy as np\nfrom numba import njit\n\n"
    seg = [(head + inspect.getsource(sample_kazakhstan_voxels), 0.2, 4.6),
           ("\n" + inspect.getsource(assemble), 4.6, 8.0),
           ("\n" + inspect.getsource(camera_pose), 8.0, 11.0),
           ("\nfor frame in range(450):            # 15 s x 30 fps\n"
            "    t = frame / 30\n"
            "    pos, scale, glow = assemble(scene, t)\n"
            "    M, T = camera_pose(t)\n"
            "    raster_boxes(pos, scale, M, T)       # z-buffered 3D voxels\n"
            "    composite(golden_title(), particles(t), bloom=True)\n", 11.0, 14.0)]
    return seg


class CodePanel:
    FS, LH, TOP = 29, 40, 74

    def __init__(self):
        self.font = ImageFont.truetype(os.path.join(FONT_DIR, "JetBrainsMono-Regular.ttf"), self.FS)
        self.ifont = ImageFont.truetype(os.path.join(FONT_DIR, "JetBrainsMono-Italic.ttf"), self.FS)
        self.tab = ImageFont.truetype(os.path.join(FONT_DIR, "JetBrainsMono-Regular.ttf"), 24)
        self.cw = self.font.getlength("M")
        segs = code_snippet()
        self.text = "".join(s[0] for s in segs).rstrip("\n")
        cls = []
        for tok, val in PythonLexer().get_tokens(self.text):
            cls += [token_class(tok)] * len(val)
        self.cls = cls[:len(self.text)]
        # typing schedule: weights per char (indentation instant, newline pause)
        wts = np.ones(len(self.text))
        line_start = True
        for i, ch in enumerate(self.text):
            if ch == "\n":
                wts[i], line_start = 4.0, True
            elif ch == " " and line_start:
                wts[i] = 0.0
            else:
                line_start = False
        times, chars, pos = [0.0], [0], 0
        for s, t0, t1 in segs:
            n = len(s) if s is not segs[-1][0] else len(s.rstrip("\n"))
            seg_w = np.cumsum(wts[pos:pos + n])
            tt = t0 + (t1 - t0) * seg_w / max(seg_w[-1], 1e-9)
            times += list(tt)
            chars += list(range(pos + 1, pos + n + 1))
            pos += n
        self.times, self.chars = np.array(times), np.array(chars)
        self.lines_at = np.array([self.text[:k].count("\n") for k in range(len(self.text) + 1)])
        self.vis = (H - PANEL_Y - self.TOP - 10) // self.LH
        # smooth scrolling: critically damped follow of the cursor line
        self.scroll = np.zeros(NF)
        s = 0.0
        for fr in range(NF):
            cur = self.lines_at[self.typed(fr / FPS)]
            target = max(0, cur - (self.vis - 2)) * self.LH
            s += (target - s) * (1 - math.exp(-(1 / FPS) / 0.10))
            self.scroll[fr] = s

    def typed(self, t):
        i = max(int(np.searchsorted(self.times, t, side="right")) - 1, 0)
        return int(self.chars[i])

    def last_key(self, t):
        i = max(int(np.searchsorted(self.times, t, side="right")) - 1, 0)
        return self.times[i]

    def render(self, fr):
        t = fr / FPS
        ph = H - PANEL_Y
        img = Image.new("RGB", (W, ph), (0, 0, 0))
        d = ImageDraw.Draw(img)
        d.rounded_rectangle([10, 6, W - 10, ph - 4], radius=16, fill=(13, 17, 23),
                            outline=(48, 54, 61), width=2)
        d.rounded_rectangle([12, 8, W - 12, 60], radius=14, fill=(22, 27, 34))
        d.rectangle([12, 40, W - 12, 60], fill=(22, 27, 34))
        for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
            d.ellipse([34 + i * 34 - 9, 34 - 9, 34 + i * 34 + 9, 34 + 9], fill=c)
        d.rectangle([150, 12, 690, 60], fill=(13, 17, 23))
        d.rectangle([150, 12, 690, 15], fill=(97, 175, 239))
        d.rounded_rectangle([172, 26, 188, 42], radius=4, fill=(55, 118, 171))
        d.rounded_rectangle([180, 32, 196, 48], radius=4, fill=(255, 212, 59))
        d.text((210, 22), "kazakhstan_independence_35.py", font=self.tab, fill=(201, 209, 217))
        d.text((655, 20), "×", font=self.tab, fill=(139, 148, 158))
        n = self.typed(t)
        typed = self.text[:n]
        lines = typed.split("\n")
        cur_line = len(lines) - 1
        scroll = self.scroll[fr]
        first = int(scroll // self.LH)
        gut = 120
        body = Image.new("RGB", (W - 40, ph - self.TOP - 8), (13, 17, 23))
        bd = ImageDraw.Draw(body)
        offs = [0]
        for ln in self.text.split("\n"):
            offs.append(offs[-1] + len(ln) + 1)
        for li in range(first, min(first + self.vis + 2, len(lines))):
            y = li * self.LH - scroll + 4
            if li == cur_line:
                bd.rectangle([0, y - 4, W - 40, y + self.LH - 6], fill=(22, 30, 40))
            num_col = (201, 209, 217) if li == cur_line else (88, 96, 105)
            bd.text((gut - 22 - self.font.getlength(str(li + 1)), y), str(li + 1),
                    font=self.font, fill=num_col)
            s = lines[li]
            k = 0
            while k < len(s):
                c = self.cls[offs[li] + k]
                j = k
                while j < len(s) and self.cls[offs[li] + j] == c:
                    j += 1
                bd.text((gut + 20 + k * self.cw, y), s[k:j],
                        font=self.ifont if c == "com" else self.font, fill=PALETTE[c])
                k = j
            if li == cur_line:
                recent = n < len(self.text) and (t - self.last_key(t) < 0.3)
                if recent or (t % 1.0) < 0.55:
                    x = gut + 20 + len(s) * self.cw
                    bd.rectangle([x + 1, y + 2, x + 4, y + self.LH - 8], fill=(232, 236, 240))
        bd.line([gut, 0, gut, body.size[1]], fill=(33, 38, 45), width=2)
        img.paste(body, (20, self.TOP))
        return np.asarray(img, np.float32) / 255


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
        self.f = 1190 * 3.4
        self.cx, self.cy = W / 2, 600
        rng = np.random.default_rng(7)
        n = 2600
        z = rng.uniform(1.6, 6.5, n)
        half_w, half_h = W / 2 / self.f * z * 1.15, H / 2 / self.f * z * 1.1
        self.pt = dict(x=rng.uniform(-1, 1, n) * half_w, y=rng.uniform(-1, 1, n) * half_h,
                       z=z, hh=half_h, vy=rng.uniform(0.01, 0.05, n) * z / 3,
                       ph=rng.uniform(0, 2 * np.pi, n), fr=rng.uniform(0.5, 2.5, n),
                       r=rng.uniform(0.0012, 0.0035, n), b=rng.uniform(0.4, 1.6, n),
                       bokeh=rng.random(n) < 0.05)
        q = (W // 4, H // 4)
        yy, xx = np.mgrid[0:q[1], 0:q[0]].astype(np.float32)
        self.rays = []
        for sx, sy, aim in [(-40, -70, (430, 330)), (q[0] + 40, -70, (530, 330))]:
            th = np.arctan2(yy - sy, xx - sx)
            dist = np.hypot(yy - sy, xx - sx)
            thc = math.atan2(aim[1] - sy, aim[0] - sx)
            self.rays.append((th, dist, thc))
        self.ray_freq = rng.uniform(8, 90, 40)
        self.ray_ph = rng.uniform(0, 2 * np.pi, 40)
        self.ray_sp = rng.uniform(-0.4, 0.4, 40)

    def god_rays(self, t):
        acc = np.zeros(self.rays[0][0].shape + (3,), np.float32)
        for th, dist, thc in self.rays:
            env = np.exp(-((th - thc) / 0.5) ** 2)
            streak = np.zeros_like(th)
            for fq, ph, sp in zip(self.ray_freq, self.ray_ph, self.ray_sp):
                streak += np.sin(fq * th + ph + sp * t)
            streak = np.clip(0.5 + streak / 9, 0, 1) ** 2.2
            fall = np.exp(-dist / 380) * (0.35 + 0.65 * streak) + 1.6 * np.exp(-dist / 60)
            acc += (env * fall)[..., None] * np.array([1.0, 0.64, 0.20], np.float32)
        k = 0.85 * smooth(0.0, 2.0, t) * (1 + 0.25 * np.exp(-((t - 8.3) / 0.5) ** 2))
        return cv2.resize(acc * k, (W, H), interpolation=cv2.INTER_LINEAR)

    def frame(self, fr):
        t = fr / FPS
        s = self.s
        pos, scale, glow = assemble(s, t)
        M, T = camera_pose(t)
        hxy = (0.41 * self.cell * scale).astype(np.float64)
        hz = (s["h"] * self.cell * scale).astype(np.float64)
        self.img.fill(0)
        self.zb.fill(np.inf)
        self.al.fill(0)
        raster_boxes(pos.astype(np.float64), hxy, hz, s["col"].astype(np.float64),
                     glow.astype(np.float64), s["gold"].astype(np.float64), M, T,
                     self.f * SS, self.cx * SS, self.cy * SS, self.cell,
                     self.img, self.zb, self.al)
        mp = cv2.resize(self.img, (W, PANEL_Y), interpolation=cv2.INTER_AREA)
        ma = cv2.resize(self.al, (W, PANEL_Y), interpolation=cv2.INTER_AREA)[..., None]
        depth = self.zb.reshape(PANEL_Y, SS, W, SS).min(axis=(1, 3))
        out = self.god_rays(t)
        yy = np.linspace(-1, 1, H, dtype=np.float32)[:, None]
        out += (0.05 * np.exp(-((yy + 0.42) / 0.35) ** 2) * smooth(4, 8, t))[..., None] * \
            np.array([0.0, 0.6, 0.8], np.float32)
        top = out[:PANEL_Y]
        out[:PANEL_Y] = top * (1 - ma) + mp
        # golden dust
        p = self.pt
        y = (p["y"] + p["vy"] * t + p["hh"]) % (2 * p["hh"]) - p["hh"]
        x = p["x"] + 0.03 * np.sin(p["fr"] * t * 0.5 + p["ph"])
        sx = self.cx + self.f * x / p["z"]
        sy = self.cy - self.f * y / p["z"]
        tw = 0.55 + 0.45 * np.sin(p["fr"] * t * 2 + p["ph"])
        rad = np.where(p["bokeh"], 14 + 30 * p["r"] / 0.0035, self.f * p["r"] / p["z"])
        inten = np.where(p["bokeh"], 0.06, 0.9) * p["b"] * tw * smooth(0.2, 2.5, t)
        ok = (sy < PANEL_Y + 40) & (sx > -60) & (sx < W + 60) & (sy > -60)
        dz = np.where(p["bokeh"], 0.0, p["z"])
        cr = np.full(ok.sum(), 1.0)
        cg = np.full(ok.sum(), 0.72)
        cb = np.full(ok.sum(), 0.30)
        dmap = np.full((H, W), np.inf, np.float32)
        dmap[:PANEL_Y] = depth
        splat(out, dmap, sx[ok], sy[ok], dz[ok], rad[ok], inten[ok],
              p["bokeh"][ok].astype(np.int64), cr, cg, cb)
        # title
        T_ = self.title
        rv = smooth(8.4, 10.0, t)
        if rv > 0:
            wipe_x = T_["x_left"] - 250 + (T_["x_right"] - T_["x_left"] + 500) * smooth(8.4, 9.9, t)
            xs = np.arange(W, dtype=np.float32)[None, :]
            wipe = np.clip((wipe_x - xs) / 220, 0, 1) * rv
            dy = int(round((1 - rv) * 36))
            y0 = T_["y0"] + dy
            reg = out[y0:y0 + 420]
            a = (T_["alpha"] * wipe)[..., None]
            col = T_["col"].copy()
            for ts in (10.7, 13.5):
                k = smooth(ts, ts + 1.1, t)
                if 0 < k < 1:
                    sxp = T_["x_left"] - 300 + (T_["x_right"] - T_["x_left"] + 600) * k
                    yy2 = np.arange(420, dtype=np.float32)[:, None]
                    band = np.exp(-((xs - sxp + 0.5 * (yy2 - 210)) / 70) ** 2)
                    col += (band * T_["face"] * 1.3)[..., None] * np.array([1.0, 0.9, 0.7], np.float32)
            reg += (T_["glow"] * wipe)[..., None] * np.array([1.0, 0.62, 0.15], np.float32) * 0.45
            reg[:] = reg * (1 - a) + col * a
            # light streak under the title
            ly = T_["bottom"] + 26 + dy - y0
            if 0 <= ly < 420:
                xx = (xs - W / 2) / 1250
                prof = np.exp(-xx ** 4) * rv
                yv = (np.arange(420, dtype=np.float32)[:, None] - ly)
                reg += ((2.2 * np.exp(-(yv / 2.2) ** 2) + 0.18 * np.exp(-(yv / 16) ** 2)) * prof)[..., None] \
                    * np.array([1.0, 0.72, 0.30], np.float32) * wipe[..., None]
        # bloom + tone map
        hi = np.maximum(out[:PANEL_Y] - 0.7, 0)
        small = cv2.resize(hi, (W // 4, PANEL_Y // 4), interpolation=cv2.INTER_AREA)
        bl = cv2.GaussianBlur(small, (0, 0), 5) * 0.55 + cv2.GaussianBlur(small, (0, 0), 22) * 0.7
        out[:PANEL_Y] += cv2.resize(bl, (W, PANEL_Y), interpolation=cv2.INTER_LINEAR)
        knee = 0.82
        over = np.maximum(out - knee, 0)
        out = np.minimum(out, knee) + (1 - knee) * (1 - np.exp(-over / (1 - knee)))
        # code panel (bottom 25 %)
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
    ap.add_argument("--out", default=os.path.join(HERE, "..", "Tauelsizdikke_35_zhyl_4K.mp4"))
    ap.add_argument("--workers", type=int, default=os.cpu_count())
    a = ap.parse_args()
    if a.preview:
        _init()
        for ts in a.preview.split(","):
            fr = min(NF - 1, int(float(ts) * FPS))
            t0 = time.time()
            Image.fromarray(_R.frame(fr)).save(os.path.join(HERE, f"preview_{fr:03d}.png"))
            print(f"frame {fr} rendered in {time.time() - t0:.2f}s, voxels={_R.s['n']}")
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
