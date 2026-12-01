#!/usr/bin/env python3
"""Архивтік/хроника монтаж: суреттер + видеолар, Ken Burns, пленка эффектісі,
үлкен жылдар, музыка ырғағымен кесу. 9:16 Reels.

  python3 arxiv.py render plan.json OUT.mp4 [--preview] [--max-mb 90]
  python3 arxiv.py sheet  plan.json OUT.jpg      # раскадровка (әр кадрдың ортасы)

plan.json:
{ "fps":30, "music":"m.wav",
  "shots":[ {"src":"a.jpg","dur":1.8,"look":"archive|color|warm","kb":"in|out|left|right|up|down",
             "fx":[0.5,0.4], "vstart":3.0, "flash":true,
             "text":{"big":"1986","small":"ЖЕЛТОҚСАН","pos":"low|mid|top","style":"year|title|final"}} ] }
"""
import json, sys, os, subprocess, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

W, H = 1080, 1920
HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'fonts')
PRO = os.path.join(HERE, '..', '..', 'montazh-pro', 'fonts')
F_SERIF = os.path.join(FONTS, 'PTSerifBold.ttf')
F_BLACK = os.path.join(PRO, 'Montserrat-Black.ttf')
F_BOLD = os.path.join(PRO, 'Montserrat-Bold.ttf')
F_MED = os.path.join(PRO, 'Montserrat-Medium.ttf')
F_EMOJI = '/usr/share/fonts/truetype/noto/NotoColorEmoji.ttf'
GOLD = (232, 190, 92)
SKY = (0, 175, 202)

_fc = {}
def font(p, s):
    k = (p, s)
    if k not in _fc: _fc[k] = ImageFont.truetype(p, s)
    return _fc[k]

def ease(t): return t * t * (3 - 2 * t)

# ---------- sources ----------
_img = {}
def load_still(src):
    if src not in _img:
        im = Image.open(src)
        im = ImageOps.exif_transpose(im).convert('RGB')
        # limit size for speed
        s = 2600 / max(im.size)
        if s < 1: im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        _img[src] = im
    return _img[src]

def video_frames(src, start, dur, fps, crop=None, speed=1.0):
    """returns list of PIL frames (cropped region of source, native res)."""
    pr = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', src], capture_output=True, text=True).stdout.split(',')
    vw, vh = int(pr[0]), int(pr[1])
    cx, cy, cw, ch = crop or (0, 0, vw, vh)
    cw -= cw % 2; ch -= ch % 2
    sw, sh = cw, ch
    vf = f'crop={cw}:{ch}:{cx}:{cy},setpts=PTS/{speed},fps={fps}'
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(start), '-t', str(dur * speed + 0.3), '-i', src,
           '-vf', vf, '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(cmd, capture_output=True).stdout
    n = len(raw) // (sw * sh * 3)
    return [Image.frombuffer('RGB', (sw, sh), raw[i*sw*sh*3:(i+1)*sw*sh*3]) for i in range(n)]

def is_video(src): return src.lower().endswith(('.mp4', '.webm', '.ogv', '.mov', '.mkv'))

# ---------- composition ----------
FG_H = 0.60
def compose_still(im, p, kb, fx, cache=True):
    """Ken Burns on still. Portrait-ish → cover crop; landscape → blurred bg + fitted fg."""
    ar = im.width / im.height
    z = 1.0 + 0.10 * p if kb != 'out' else 1.10 - 0.10 * p
    dx = dy = 0.0
    if kb == 'left': dx = (0.5 - p) * 0.08
    if kb == 'right': dx = (p - 0.5) * 0.08
    if kb == 'up': dy = (0.5 - p) * 0.06
    if kb == 'down': dy = (p - 0.5) * 0.06
    if ar < 0.75:  # portrait → fill frame
        s = max(W / im.width, H / im.height) * z
        cw, ch = W / s, H / s
        cx = fx[0] * im.width + dx * im.width; cy = fx[1] * im.height + dy * im.height
        x0 = min(max(cx - cw / 2, 0), im.width - cw); y0 = min(max(cy - ch / 2, 0), im.height - ch)
        return im.transform((W, H), Image.EXTENT, (x0, y0, x0 + cw, y0 + ch), Image.BILINEAR)
    # landscape/square: background blur fill + foreground big
    key = ('bg', id(im))
    if not cache or key not in _img:
        w4, h4 = W // 6, H // 6
        s = max(w4 / im.width, h4 / im.height)
        bg = im.resize((int(im.width * s) + 2, int(im.height * s) + 2), Image.BILINEAR)
        bg = bg.crop(((bg.width - w4) // 2, (bg.height - h4) // 2, (bg.width - w4) // 2 + w4, (bg.height - h4) // 2 + h4))
        bg = bg.filter(ImageFilter.GaussianBlur(7)).resize((W, H), Image.BICUBIC)
        bg = Image.blend(bg, Image.new('RGB', (W, H), (0, 0, 0)), 0.45)
        _img[key] = bg
    out = _img[key].copy()
    if not cache: _img.pop(key, None)
    # foreground: height ~ 62% of frame, cropped to max width W*1.0 → keep cinematic
    fh = int(H * FG_H * z); fw = int(fh * ar)
    fg_src = im
    if fw > W * 1.25:  # very wide → crop around focus to width W*1.25
        cw = im.height * (W * 1.25 / fh)
        cx = fx[0] * im.width + dx * im.width * 2
        x0 = min(max(cx - cw / 2, 0), im.width - cw)
        fg_src = im.crop((int(x0), 0, int(x0 + cw), im.height)); fw = int(fh * fg_src.width / fg_src.height)
    fg = fg_src.resize((fw, fh), Image.BILINEAR)
    x = (W - fw) // 2 + int(dx * W); y = (H - fh) // 2 - int(H * 0.03) + int(dy * H)
    out.paste(fg, (x, y))
    return out

def compose_video(frames, i, p, kb, fx, fgh=0.60):
    global FG_H
    f = frames[min(i, len(frames) - 1)] if frames else Image.new('RGB', (W, H))
    FG_H = fgh
    out = compose_still(f, p * 0.5, kb, fx, cache=False)
    FG_H = 0.60
    return out

# ---------- looks ----------
rng = np.random.default_rng(7)
GRAIN = [rng.normal(0, 1, (H // 2, W // 2)).astype(np.float32) for _ in range(6)]
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
VIG = 1 - 0.55 * (((xx - W / 2) / (W * 0.75)) ** 2 + ((yy - H / 2) / (H * 0.70)) ** 2)
VIG = np.clip(VIG, 0.25, 1)[..., None]

def apply_look(im, look, fi):
    a = np.asarray(im).astype(np.float32)
    if look == 'archive':
        g = a @ np.array([0.30, 0.59, 0.11], np.float32)
        g = (g - 128) * 1.15 + 128
        flick = 1 + 0.04 * math.sin(fi * 2.1) + 0.03 * (random.random() - 0.5)
        g = g * flick
        a = np.stack([g * 1.06 + 6, g * 0.98 + 2, g * 0.86 - 4], -1)  # sepia
        gr = np.repeat(np.repeat(GRAIN[fi % 6], 2, 0), 2, 1)[..., None]
        a = a + gr * 14
        a = a * VIG
        # dust / scratches
        if random.random() < 0.35:
            x = random.randint(0, W - 3); a[:, x:x + 2] *= 0.75
    elif look == 'golden':
        a = a * np.array([1.10, 1.0, 0.86], np.float32)
        a = (a - 128) * 1.10 + 128
        top = np.linspace(1.0, 0.0, H, dtype=np.float32)[:, None, None] ** 2
        a = a + top * np.array([60, 38, 0], np.float32)
        a = a * (0.75 + 0.25 * VIG)
    elif look == 'bw':
        g = a @ np.array([0.30, 0.59, 0.11], np.float32)
        g = (g - 128) * 1.2 + 128
        a = np.repeat(g[..., None], 3, -1)
        gr = np.repeat(np.repeat(GRAIN[fi % 6], 2, 0), 2, 1)[..., None]
        a = (a + gr * 12) * VIG
    elif look == 'warm':
        a = a * np.array([1.06, 1.0, 0.92], np.float32) * (0.85 + 0.15 * VIG)
        a = (a - 128) * 1.08 + 128
    else:  # color, cinematic teal-orange light
        a = (a - 128) * 1.06 + 128
        a = a * (0.80 + 0.20 * VIG)
        gr = np.repeat(np.repeat(GRAIN[fi % 6], 2, 0), 2, 1)[..., None]
        a = a + gr * 4
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))

# Instagram Reels safe zone: x 70..940, y 250..1480
CX = 505
SAFE_W = 840
# ---------- text ----------
def text_w(d, s, f): return d.textlength(s, font=f)

def shadow_text(base, xy, s, f, fill, anchor='mm', blur=10, sh_alpha=200):
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    d.text((xy[0], xy[1] + 4), s, font=f, fill=(0, 0, 0, sh_alpha), anchor=anchor)
    lay = lay.filter(ImageFilter.GaussianBlur(blur))
    d = ImageDraw.Draw(lay)
    d.text(xy, s, font=f, fill=fill, anchor=anchor)
    base.alpha_composite(lay)

def fit_font(path, s, size, maxw):
    d = ImageDraw.Draw(Image.new('RGB', (1, 1)))
    while size > 20 and text_w(d, s, font(path, size)) > maxw: size -= 4
    return font(path, size)

def glass(base, box, r=40, a=1.0, tint=(255, 255, 255), fill=0.16):
    """Frosted-glass panel drawn into RGBA base (in place)."""
    x0, y0, x1, y1 = [int(v) for v in box]
    x0 = max(0, x0); y0 = max(0, y0); x1 = min(W, x1); y1 = min(H, y1)
    if x1 - x0 < 4 or y1 - y0 < 4 or a <= 0: return
    reg = base.crop((x0, y0, x1, y1)).convert('RGB')
    sm = reg.resize((max(1, reg.width // 6), max(1, reg.height // 6)), Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))
    reg = sm.resize(reg.size, Image.BICUBIC)
    reg = Image.blend(reg, Image.new('RGB', reg.size, tint), fill)
    # vertical sheen
    g = np.linspace(0.20, 0.0, reg.height, dtype=np.float32)[:, None, None]
    ra = np.asarray(reg).astype(np.float32); ra = ra + (255 - ra) * g
    reg = Image.fromarray(np.clip(ra, 0, 255).astype(np.uint8)).convert('RGBA')
    m = Image.new('L', reg.size, 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, reg.width - 1, reg.height - 1], r, fill=int(255 * a))
    reg.putalpha(m)
    # soft drop shadow
    sh = Image.new('RGBA', base.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([x0 + 6, y0 + 16, x1 + 6, y1 + 22], r, fill=(0, 0, 0, int(110 * a)))
    base.alpha_composite(sh.filter(ImageFilter.GaussianBlur(22)))
    base.alpha_composite(reg, (x0, y0))
    bd = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(bd)
    d.rounded_rectangle([x0, y0, x1 - 1, y1 - 1], r, outline=(255, 255, 255, int(120 * a)), width=3)
    d.line([x0 + r, y0 + 2, x1 - r, y0 + 2], fill=(255, 255, 255, int(200 * a)), width=2)
    base.alpha_composite(bd)

def draw_text(frame, t, lt, dur):
    if not t: return frame
    base = frame.convert('RGBA')
    a_in = ease(min(1, lt / 0.35))
    a_out = 1 if t.get('hold') else ease(min(1, max(0, (dur - lt) / 0.2)))
    a = a_in * a_out
    if a <= 0: return frame
    style = t.get('style', 'year'); pos = t.get('pos', 'low')
    cy = {'low': int(H * 0.60), 'mid': int(H * 0.47), 'top': int(H * 0.22)}[pos]
    if style == 'final':
        return draw_final(base, lt).convert('RGB')
    if style == 'final3d':
        lt2 = lt - t.get('delay', 0)
        return (draw_final3d(base, lt2) if lt2 > 0 else base).convert('RGB')
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0))
    if style == 'year':
        big = t.get('big', ''); small = t.get('small', '')
        sc = 1.10 - 0.10 * a_in + 0.03 * lt / dur
        fb = fit_font(F_BLACK, big, int(t.get('size', 230) * sc), SAFE_W)
        if small:
            fs = fit_font(F_BOLD, small, 54, SAFE_W)
            d = ImageDraw.Draw(lay); tw = text_w(d, small, fs)
            y2 = cy + int(fb.size * 0.66) + 10
            glass(base, (CX - tw / 2 - 40, y2 - 48, CX + tw / 2 + 40, y2 + 46), r=46, a=a, fill=0.12)
            shadow_text(lay, (CX, y2), small, fs, (255, 255, 255, 255), blur=6, sh_alpha=120)
        shadow_text(lay, (CX, cy), big, fb, (255, 255, 255, 255), blur=16)
    elif style == 'title':
        lines = t.get('lines', [])
        fs = [fit_font(F_SERIF, ln, t.get('size', 70), SAFE_W) for ln in lines]
        lh = [int(f.size * 1.22) for f in fs]
        tot = sum(lh); d = ImageDraw.Draw(lay)
        mw = max(text_w(d, ln, f) for ln, f in zip(lines, fs))
        y = cy - tot / 2
        if t.get('glass', True):
            glass(base, (CX - mw / 2 - 50, y - 36, CX + mw / 2 + 50, y + tot + 30), r=44, a=a, fill=0.10)
        for ln, f, h in zip(lines, fs, lh):
            shadow_text(lay, (CX, y + h / 2), ln, f, (255, 255, 255, 255), blur=10)
            y += h
    if a < 1:
        lay.putalpha(lay.getchannel('A').point(lambda v: int(v * a)))
    base.alpha_composite(lay)
    return base.convert('RGB')

_flag = None
def flag_emoji():
    global _flag
    if _flag is None:
        try:
            f = ImageFont.truetype(F_EMOJI, 109)
            im = Image.new('RGBA', (160, 140), (0, 0, 0, 0))
            ImageDraw.Draw(im).text((10, 10), '🇰🇿', font=f, embedded_color=True)
            _flag = im.crop(im.getbbox())
        except Exception:
            _flag = Image.new('RGBA', (1, 1))
    return _flag

def draw_final(base, lt):
    def stage(t0, d=0.5): return ease(min(1, max(0, (lt - t0) / d)))
    # gentle darkening
    base = Image.alpha_composite(base, Image.new('RGBA', base.size, (0, 0, 0, int(70 * stage(0, 0.8)))))
    # glass card grows in
    ag = stage(0.0, 0.6)
    cx0, cy0, cx1, cy1 = 70, int(H * 0.285), W - 70, int(H * 0.745)
    gh = (cy1 - cy0) * (0.85 + 0.15 * ag); mid = (cy0 + cy1) / 2
    glass(base, (cx0, mid - gh / 2, cx1, mid + gh / 2), r=56, a=ag, fill=0.14, tint=(235, 245, 255))
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0))
    a1 = stage(0.25)
    shadow_text(lay, (CX, int(H * 0.345) + int(24 * (1 - a1))), '1991–2026', font(F_BOLD, 80), (*GOLD, int(255 * a1)), blur=10)
    a2 = stage(0.55)
    f2 = fit_font(F_BLACK, 'ТӘУЕЛСІЗДІККЕ', 120, SAFE_W)
    shadow_text(lay, (CX, int(H * 0.43)), 'ТӘУЕЛСІЗДІККЕ', f2, (255, 255, 255, int(255 * a2)), blur=12)
    a3 = stage(0.8)
    s3 = 1.25 - 0.25 * a3
    f3 = fit_font(F_BLACK, '35 ЖЫЛ', int(220 * s3), int((SAFE_W) * s3))
    shadow_text(lay, (CX, int(H * 0.535)), '35 ЖЫЛ', f3, (255, 255, 255, int(255 * a3)), blur=16)
    a4 = stage(1.3)
    lw = int(300 * a4); d = ImageDraw.Draw(lay)
    d.rectangle([CX - lw, int(H * 0.615), CX + lw, int(H * 0.615) + 5], fill=(*GOLD, int(255 * a4)))
    a5 = stage(1.6)
    txt = 'Мәңгі жаса, Қазақ елі!'
    f5 = fit_font(F_SERIF, txt, 76, SAFE_W)
    tw = text_w(d, txt, f5); fl = flag_emoji()
    fh = int(f5.size * 0.95)
    flr = fl.resize((int(fl.width * fh / fl.height), fh), Image.LANCZOS) if fl.width > 1 else None
    total = tw + (flr.width + 20 if flr else 0)
    x0 = CX - total / 2; y5 = int(H * 0.675) + int(20 * (1 - a5))
    shadow_text(lay, (x0 + tw / 2, y5), txt, f5, (255, 255, 255, int(255 * a5)), blur=10)
    if flr:
        fa = flr.copy(); fa.putalpha(fa.getchannel('A').point(lambda v: int(v * a5)))
        lay.alpha_composite(fa, (int(x0 + tw + 20), int(y5 - fh / 2)))
    base.alpha_composite(lay)
    # shine sweep across the card
    sw = stage(2.0, 1.0)
    if 0 < sw < 1:
        sh = Image.new('L', base.size, 0); dd = ImageDraw.Draw(sh)
        x = -300 + (W + 600) * sw
        dd.polygon([(x, cy0), (x + 120, cy0), (x - 160, cy1), (x - 280, cy1)], fill=70)
        m = Image.new('L', base.size, 0); ImageDraw.Draw(m).rounded_rectangle([cx0, cy0, cx1, cy1], 56, fill=255)
        sh = Image.fromarray((np.asarray(sh, np.uint16) * np.asarray(m) // 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(14))
        wl = Image.new('RGBA', base.size, (255, 255, 255, 0)); wl.putalpha(sh)
        base.alpha_composite(wl)
    return base


# ---------- 3D glass typography ----------
def _blur_np(a, r):
    im = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))
    return np.asarray(im).astype(np.float32)

def glass_text(base, txt, fnt, center, alpha=1.0, depth=18, sweep=-1.0, scale=1.0, tracking=0):
    """Draws extruded semi-transparent glass letters onto RGBA base (returns new image).
    Background refracts through letters; gold/cyan rims; specular sweep (sweep 0..1)."""
    if alpha <= 0: return base
    d0 = ImageDraw.Draw(Image.new('L', (1, 1)))
    bb = d0.textbbox((0, 0), txt, font=fnt, anchor='mm')
    pad = depth + 60
    w = bb[2] - bb[0] + 2 * pad; h = bb[3] - bb[1] + 2 * pad
    x0 = int(center[0] - w / 2); y0 = int(center[1] - h / 2)
    M = Image.new('L', (w, h), 0); ImageDraw.Draw(M).text((w / 2, h / 2), txt, font=fnt, fill=255, anchor='mm')
    if scale != 1.0:
        M = M.resize((int(w * scale), int(h * scale)), Image.BICUBIC)
        nw, nh = M.size; M2 = Image.new('L', (w, h), 0); M2.paste(M, ((w - nw) // 2, (h - nh) // 2)); M = M2
    m = np.asarray(M).astype(np.float32) / 255
    # crop background region (clamped)
    bx0, by0 = max(0, x0), max(0, y0); bx1, by1 = min(W, x0 + w), min(H, y0 + h)
    if bx1 <= bx0 or by1 <= by0: return base
    reg = np.zeros((h, w, 4), np.float32)
    reg[by0 - y0:by1 - y0, bx0 - x0:bx1 - x0] = np.asarray(base.crop((bx0, by0, bx1, by1))).astype(np.float32)
    bg = reg[..., :3]
    out = bg.copy()
    # --- extrusion (deep translucent blue-glass sides)
    for k in range(depth, 0, -1):
        sm = np.roll(np.roll(m, int(k * 0.55), 1), int(k * 0.9), 0)
        shade = 0.30 + 0.45 * (1 - k / depth)
        col = np.array([20, 70, 120], np.float32) * shade + np.array([200, 160, 60], np.float32) * 0.15 * (1 - k / depth)
        a = sm[..., None] * 0.55
        out = out * (1 - a) + (out * 0.35 + col) * a
    # --- soft shadow below
    sh = _blur_np(np.roll(np.roll(m, depth + 10, 0), depth // 2, 1) * 255, 18)[..., None] / 255
    out = out * (1 - 0.35 * sh * (1 - m[..., None]))
    # --- refraction of background through face
    mb = _blur_np(m * 255, 9) / 255
    gy, gx = np.gradient(mb)
    ys, xs = np.mgrid[0:h, 0:w]
    sx = np.clip(xs + gx * 520, 0, w - 1).astype(np.int32); sy = np.clip(ys + gy * 520, 0, h - 1).astype(np.int32)
    refr = bg[sy, sx]
    refr = np.stack([_blur_np(refr[..., c], 2.5) for c in range(3)], -1)
    face = refr * 0.78 + np.array([215, 240, 255], np.float32) * 0.22
    # vertical light gradient on face
    g = np.linspace(1.18, 0.88, h, dtype=np.float32)[:, None, None]
    face = face * g
    # inner shading near edges (thickness)
    inner = (1 - _blur_np(m * 255, 5)[..., None] / 255)
    face = face * (1 - 0.35 * inner * m[..., None]) + np.array([120, 220, 255], np.float32) * 0.25 * inner * m[..., None]
    a = m[..., None]
    out = out * (1 - a) + face * a
    # --- rims: light from top-left → gold rim; bottom-right → cyan rim
    nlen = np.sqrt(gx ** 2 + gy ** 2) + 1e-6
    edge = np.clip(nlen * 28, 0, 1) * np.clip(m * 1.6, 0, 1)
    lit = np.clip((gx * 0.6 + gy * 0.8) / nlen, -1, 1)  # gradient points inward
    gold = np.clip(lit, 0, 1)[..., None] * edge[..., None]
    cyan = np.clip(-lit, 0, 1)[..., None] * edge[..., None]
    out = out + gold * np.array([255, 205, 110], np.float32) * 0.95 + cyan * np.array([140, 230, 255], np.float32) * 0.6
    # --- specular sweep
    if 0 <= sweep <= 1:
        sx0 = -0.3 * w + 1.6 * w * sweep
        band = np.exp(-((xs - sx0 + (ys - h / 2) * 0.45) / (w * 0.035)) ** 2)
        out = out + (band * m)[..., None] * np.array([255, 250, 235], np.float32) * 0.8
    # --- outer glow
    glow = _blur_np(m * 255, 22)[..., None] / 255 * (1 - m[..., None])
    out = out + glow * np.array([90, 190, 255], np.float32) * 0.35
    out = np.clip(out, 0, 255)
    res = bg * (1 - alpha) + out * alpha
    patch = Image.fromarray(res.astype(np.uint8)).convert('RGBA')
    nb = base.copy()
    nb.paste(patch.crop((bx0 - x0, by0 - y0, bx1 - x0, by1 - y0)), (bx0, by0))
    return nb

def sparkles(base, lt, seed=3, n=26, box=(0, 0, W, H)):
    r = random.Random(seed); lay = Image.new('RGBA', base.size, (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    for i in range(n):
        x = r.uniform(box[0], box[2]); y = r.uniform(box[1], box[3]); ph = r.uniform(0, 6.28); sp = r.uniform(1.5, 3.5)
        v = max(0, math.sin(lt * sp + ph)) ** 6
        if v < 0.05: continue
        s = 4 + 18 * v; a = int(230 * v)
        d.line([x - s, y, x + s, y], fill=(255, 235, 180, a), width=2); d.line([x, y - s, x, y + s], fill=(255, 235, 180, a), width=2)
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=(255, 255, 255, a))
    base.alpha_composite(lay.filter(ImageFilter.GaussianBlur(1)))
    base.alpha_composite(lay)
    return base

def draw_final3d(base, lt):
    """Epic finale: lines appear in sequence; '35' huge glass; flag visible through."""
    def st(t0, d=0.6): return ease(min(1, max(0, (lt - t0) / d)))
    # golden grade + vignette pulse
    base = Image.alpha_composite(base, Image.new('RGBA', base.size, (0, 0, 0, int(60 * st(0, 1.0)))))
    lay = Image.new('RGBA', base.size, (0, 0, 0, 0))
    # 1991 — 2026 (gold, thin tracking)
    a1 = st(0.2)
    if a1 > 0:
        shadow_text(lay, (CX, int(H * 0.20) + int(30 * (1 - a1))), '1991 — 2026', font(F_BOLD, 76), (*GOLD, int(255 * a1)), blur=12)
    base.alpha_composite(lay)
    # ТӘУЕЛСІЗДІККЕ (glass)
    a2 = st(0.9)
    if a2 > 0:
        base = glass_text(base, 'ТӘУЕЛСІЗДІККЕ', fit_font(F_BLACK, 'ТӘУЕЛСІЗДІККЕ', 140, SAFE_W - 40), (CX, int(H * 0.29)), a2, depth=10, sweep=(lt - 3.2) / 1.2, scale=0.92 + 0.08 * a2)
    # 35 huge glass
    a3 = st(1.7, 0.8)
    if a3 > 0:
        base = glass_text(base, '35', font(F_BLACK, 560), (CX, int(H * 0.44)), a3, depth=26, sweep=(lt - 2.8) / 1.4, scale=1.25 - 0.25 * a3)
    # ЖЫЛ
    a4 = st(2.3)
    if a4 > 0:
        base = glass_text(base, 'ЖЫЛ', font(F_BLACK, 170), (CX, int(H * 0.585)), a4, depth=12, sweep=(lt - 3.6) / 1.2, scale=0.9 + 0.1 * a4)
    # final slogan on glass strip
    a5 = st(3.3)
    if a5 > 0:
        l1, l2 = 'Тәуелсіздігіміз тұғырлы болсын,', 'Қазақ елі!'
        f1 = fit_font(F_SERIF, l1, 62, SAFE_W - 90); f2 = font(F_SERIF, 78)
        y = int(H * 0.675)
        glass(base, (CX - 425, y - 70, CX + 425, y + 150), r=48, a=a5, fill=0.12, tint=(230, 245, 255))
        lay = Image.new('RGBA', base.size, (0, 0, 0, 0))
        shadow_text(lay, (CX, y - 8), l1, f1, (255, 255, 255, int(255 * a5)), blur=8)
        fl = flag_emoji(); tw = ImageDraw.Draw(lay).textlength(l2, font=f2)
        fh = int(f2.size * 0.9)
        flr = fl.resize((int(fl.width * fh / fl.height), fh), Image.LANCZOS) if fl.width > 1 else None
        tot = tw + (flr.width + 22 if flr else 0); xs = CX - tot / 2
        shadow_text(lay, (xs + tw / 2, y + 80), l2, f2, (*GOLD, int(255 * a5)), blur=8)
        if flr:
            fa = flr.copy(); fa.putalpha(fa.getchannel('A').point(lambda v: int(v * a5))); lay.alpha_composite(fa, (int(xs + tw + 22), int(y + 80 - fh / 2)))
        base.alpha_composite(lay)
    base = sparkles(base, lt, box=(CX - 420, int(H * 0.15), CX + 420, int(H * 0.64)))
    # cinematic flash when 35 lands
    fk = max(0, 1 - abs(lt - 2.35) / 0.18)
    if fk > 0: base = Image.alpha_composite(base, Image.new('RGBA', base.size, (255, 240, 210, int(150 * fk))))
    return base


# ---------- waving flag / emblem ----------
_flagc = {}
def wave_flag(src, t, amp=0.035, sh=0.22):
    """Return RGB image of flag with cloth wave (hoist on left fixed)."""
    if src not in _flagc:
        f = Image.open(src).convert('RGB'); f = f.resize((1800, 900), Image.LANCZOS)
        _flagc[src] = np.asarray(f).astype(np.float32)
    a = _flagc[src]; h, w = a.shape[:2]
    xs = np.arange(w, dtype=np.float32); k = xs / w
    ph = 2 * math.pi * (1.6 * k) - t * 3.2
    dy = (amp * h) * np.sin(ph) * (0.25 + 0.75 * k)
    dx = (amp * 0.4 * w) * np.cos(ph * 0.8) * k
    yy_, xx_ = np.mgrid[0:h, 0:w].astype(np.float32)
    sy = np.clip(yy_ - dy[None, :], 0, h - 1).astype(np.int32)
    sx = np.clip(xx_ - dx[None, :] * 0.2, 0, w - 1).astype(np.int32)
    out = a[sy, sx]
    shade = 1 + sh * np.cos(ph)[None, :, None] * (0.3 + 0.7 * k)[None, :, None]
    out = out * shade
    # silk highlight
    out = out + 40 * np.clip(np.cos(ph - 0.6), 0, 1)[None, :, None] ** 6 * k[None, :, None]
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def compose_flag(s, p, lt):
    im = wave_flag(s['src'], lt, s.get('amp', 0.035))
    q = ease(min(1, p * s.get('zspeed', 1.0)))
    f0 = s.get('fx', [0.54, 0.50]); f1 = s.get('fx2', f0)
    fx = f0[0] + (f1[0] - f0[0]) * q; fy = f0[1] + (f1[1] - f0[1]) * q
    z0, z1 = s.get('zoom', [1.0, 1.0])
    z = z0 + (z1 - z0) * q
    # cover crop (portrait) then zoom around focus
    ch = im.height / z; cw = ch * W / H
    cx = fx * im.width; cy = fy * im.height
    x0 = min(max(cx - cw / 2, 0), im.width - cw); y0 = min(max(cy - ch / 2, 0), im.height - ch)
    return im.transform((W, H), Image.EXTENT, (x0, y0, x0 + cw, y0 + ch), Image.BICUBIC)

_emb = {}
def emblem_overlay(base, ov, lt, dur):
    src = ov['src']
    if src not in _emb: _emb[src] = Image.open(src).convert('RGBA')
    e = _emb[src]
    a = ease(min(1, lt / 0.6))
    size = int(W * ov.get('size', 0.62) * (0.85 + 0.15 * a))
    ang = (1 - ease(min(1, lt / 1.4))) * math.pi * 1.0  # spin in: 180° → 0°
    sx = abs(math.cos(ang)); sx = max(sx, 0.04)
    em = e.resize((max(2, int(size * sx)), size), Image.LANCZOS)
    if math.cos(ang) < 0: em = ImageOps.mirror(em)
    # gold glow
    glow = Image.new('RGBA', base.size, (0, 0, 0, 0))
    cx, cy = CX, int(H * ov.get('y', 0.42))
    g = Image.new('L', base.size, 0); ImageDraw.Draw(g).ellipse([cx - size * 0.62, cy - size * 0.62, cx + size * 0.62, cy + size * 0.62], fill=int(150 * a))
    g = g.filter(ImageFilter.GaussianBlur(60)); glow = Image.new('RGBA', base.size, (255, 200, 90, 0)); glow.putalpha(g)
    b = base.convert('RGBA'); b.alpha_composite(glow)
    em.putalpha(em.getchannel('A').point(lambda v: int(v * a)))
    b.alpha_composite(em, (cx - em.width // 2, cy - size // 2))
    # specular sweep over emblem
    sw = (lt - 1.5) / 0.9
    if 0 < sw < 1:
        m = Image.new('L', base.size, 0); d = ImageDraw.Draw(m)
        x = cx - size + 2 * size * sw
        d.polygon([(x, cy - size / 2), (x + 70, cy - size / 2), (x - 90, cy + size / 2), (x - 160, cy + size / 2)], fill=120)
        mask = Image.new('L', base.size, 0); mask.paste(em.getchannel('A'), (cx - em.width // 2, cy - size // 2))
        m = Image.fromarray((np.asarray(m, np.uint16) * np.asarray(mask) // 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))
        wl = Image.new('RGBA', base.size, (255, 250, 230, 0)); wl.putalpha(m); b.alpha_composite(wl)
    return b.convert('RGB')

# ---------- transitions ----------
def motion_blur_x(im, k):
    if k < 2: return im
    a = np.asarray(im).astype(np.float32); acc = np.zeros_like(a); n = 0
    for dx in range(-k, k + 1, max(1, k // 4)):
        acc += np.roll(a, dx, 1); n += 1
    return Image.fromarray((acc / n).astype(np.uint8))

def transition(cur, prev, kind, lt, fi):
    if prev is None or not kind: return cur
    if kind == 'flash':
        return Image.blend(cur, Image.new('RGB', cur.size, (255, 255, 255)), max(0, 1 - lt / 0.28)) if lt < 0.28 else cur
    if kind == 'fade':
        return Image.blend(prev, cur, min(1, lt / 0.45))
    if kind == 'zoom':
        T = 0.30
        if lt >= T: return cur
        p = ease(lt / T); z = 1.35 - 0.35 * p
        cw, ch = W / z, H / z
        im = cur.transform((W, H), Image.EXTENT, ((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2), Image.BILINEAR)
        im = im.filter(ImageFilter.GaussianBlur(10 * (1 - p)))
        return Image.blend(prev, im, min(1, lt / 0.08))
    if kind == 'whip':
        T = 0.32
        if lt >= T: return cur
        p = ease(lt / T); off = int(W * p)
        out = Image.new('RGB', (W, H))
        out.paste(prev, (-off, 0)); out.paste(cur, (W - off, 0))
        return motion_blur_x(out, int(90 * math.sin(math.pi * p)))
    if kind == 'glitch':
        T = 0.35
        if lt >= T: return cur
        src = prev if (fi % 3 == 0 and lt < 0.2) else cur
        a = np.asarray(src).copy(); k = int(40 * (1 - lt / T))
        a[..., 0] = np.roll(a[..., 0], k, 1); a[..., 2] = np.roll(a[..., 2], -k, 1)
        for _ in range(6):
            y = random.randint(0, H - 80); h = random.randint(20, 120)
            a[y:y + h] = np.roll(a[y:y + h], random.randint(-120, 120), 1)
        return Image.fromarray(a)
    if kind == 'morph':
        T = 0.8
        if lt >= T: return cur
        p = ease(lt / T)
        # prev zooms in (eagle grows), cur starts zoomed and settles
        z = 1 + 0.6 * p; cw, ch = W / z, H / z
        pz = prev.transform((W, H), Image.EXTENT, ((W - cw) / 2, (H - ch) / 2, (W + cw) / 2, (H + ch) / 2), Image.BILINEAR)
        out = Image.blend(pz, cur, p)
        gl = math.sin(math.pi * p)
        a = np.asarray(out).astype(np.float32)
        r = ((xx - W / 2) ** 2 + (yy - H * 0.5) ** 2) / (W * 0.45) ** 2
        a = a + np.exp(-r * 1.5)[..., None] * np.array([255, 210, 120], np.float32) * gl * 0.9
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    if kind == 'burn':
        T = 0.55
        if lt >= T: return cur
        p = lt / T
        base = Image.blend(prev, cur, ease(min(1, p * 1.6)))
        a = np.asarray(base).astype(np.float32)
        cx = W * (0.2 + 0.6 * p); r = ((xx - cx) ** 2 / (W * 0.5) ** 2 + (yy - H * 0.4) ** 2 / (H * 0.5) ** 2)
        leak = np.exp(-r * 2.2)[..., None] * math.sin(math.pi * p)
        a = a + leak * np.array([255, 150, 50], np.float32) * 1.1
        return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
    return cur

# ---------- main ----------
def render(plan, out, preview=False, max_mb=90, sheet=None):
    fps = plan.get('fps', 30)
    shots = plan['shots']
    if sheet:
        thumbs = []
        for i, s in enumerate(shots):
            fr_ = None
            if is_video(s['src']):
                fr_ = video_frames(s['src'], s.get('vstart', 0) + s['dur'] * 0.6 * s.get('speed', 1), 0.05, fps, s.get('crop'), s.get('speed', 1))
            fr = shot_frame(s, int(s['dur'] * fps * 0.7), fps, i, fr_, single=True)
            th = fr.resize((270, 480))
            d = ImageDraw.Draw(th); d.rectangle([0, 0, 270, 34], fill=(0, 0, 0))
            d.text((8, 5), f"{i+1}  {s['t0']:.1f}–{s['t0']+s['dur']:.1f}с  {s.get('tr','') or ''}", font=font(F_BOLD, 20), fill=(255, 255, 255))
            thumbs.append(th)
        cols = 6; rows = math.ceil(len(thumbs) / cols)
        sh = Image.new('RGB', (cols * 276 + 6, rows * 486 + 6), (18, 18, 18))
        for i, th in enumerate(thumbs): sh.paste(th, ((i % cols) * 276 + 6, (i // cols) * 486 + 6))
        sh.save(sheet, quality=86); print('sheet', sheet, sh.size); return
    tmp = out + '.video.mp4'
    vf = ['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(fps), '-i', '-',
          '-c:v', 'libx264', '-preset', 'ultrafast' if preview else 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', tmp]
    pr = subprocess.Popen(vf, stdin=subprocess.PIPE)
    fi = 0; prev = None
    for i, s in enumerate(shots):
        n = int(round(s['dur'] * fps))
        frames = video_frames(s['src'], s.get('vstart', 0), s['dur'], fps, s.get('crop'), s.get('speed', 1)) if is_video(s['src']) else None
        last = None
        for j in range(n):
            fr = shot_frame(s, j, fps, fi, frames)
            fr = transition(fr, prev, s.get('tr'), j / fps, fi)
            pr.stdin.write(fr.tobytes()); fi += 1; last = fr
        prev = last
        print(f'shot {i+1}/{len(shots)}', flush=True)
    pr.stdin.close(); pr.wait()
    dur = fi / fps
    br = int(min(12000, (max_mb * 8 * 1024 * 0.92) / dur - 192))
    cmd = ['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-i', plan['music'], '-map', '0:v', '-map', '1:a',
           '-c:v', 'libx264', '-preset', 'medium', '-b:v', f'{br}k', '-maxrate', f'{int(br*1.3)}k', '-bufsize', f'{br*2}k',
           '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-af', f'afade=t=out:st={dur-1.2}:d=1.2', '-t', f'{dur}', '-movflags', '+faststart', out]
    subprocess.run(cmd, check=True); os.remove(tmp)
    print('OK', out, f'{os.path.getsize(out)/1e6:.1f} MB', f'{dur:.1f}s')

def shot_frame(s, j, fps, fi, frames=None, single=False):
    n = max(1, int(round(s['dur'] * fps)))
    p = j / n
    if s.get('kind') == 'flag':
        fr = compose_flag(s, p, j / fps)
    elif is_video(s['src']):
        fr = compose_video(frames, 0 if single else j, p, s.get('kb', 'in'), s.get('fx', [0.5, 0.5]), s.get('fgh', 0.60))
    else:
        fr = compose_still(load_still(s['src']), p, s.get('kb', 'in'), s.get('fx', [0.5, 0.45]))
    if s.get('bright'):
        fr = Image.fromarray(np.clip(np.asarray(fr).astype(np.float32) * s['bright'], 0, 255).astype(np.uint8))
    fr = apply_look(fr, s.get('look', 'color'), fi)
    lt = j / fps
    if s.get('overlay'): fr = emblem_overlay(fr, s['overlay'], lt, s['dur'])
    fr = draw_text(fr, s.get('text'), lt, s['dur'])
    if s.get('fadein'): fr = Image.blend(Image.new('RGB', fr.size), fr, min(1, lt / s['fadein']))
    if s.get('fadeout'):
        k = (s['dur'] - lt) / s['fadeout']
        if k < 1: fr = Image.blend(Image.new('RGB', fr.size), fr, max(0, k))
    return fr

if __name__ == '__main__':
    cmd, pl, out = sys.argv[1], sys.argv[2], sys.argv[3]
    plan = json.load(open(pl))
    t = 0
    base = os.path.dirname(os.path.abspath(pl))
    for s in plan['shots']:
        s['t0'] = t; t += s['dur']
        if not os.path.isabs(s['src']): s['src'] = os.path.join(base, s['src'])
    if not os.path.isabs(plan['music']): plan['music'] = os.path.join(base, plan['music'])
    mm = 90
    if '--max-mb' in sys.argv: mm = float(sys.argv[sys.argv.index('--max-mb') + 1])
    if cmd == 'sheet': render(plan, None, sheet=out)
    else: render(plan, out, preview='--preview' in sys.argv, max_mb=mm)
