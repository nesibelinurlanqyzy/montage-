#!/usr/bin/env python3
"""klip.py — дайын видеолардан (Grok, Meta т.б.) немесе фотолардан + дауыстан Reels жинау.

Субтитр жоқ. Әр сахнаға бір видео (`clip`) немесе фото (`photo`), сахналар дауыс бойынша ауысады,
қалауынша маңызды сөз үлкен жазумен бір сәт шығады (`flash`).

  python3 .claude/skills/matin-video/scripts/klip.py raskadrovka Мәтін/<аты>.json
  python3 .claude/skills/matin-video/scripts/klip.py render Мәтін/<аты>.json --max-mb 90

Алдымен: matin.py voice Мәтін/<аты>.json  (дауыс + уақыт кестесі)

Жоспардағы сахна өрістері:
  "clip": "Бастапқы/x/v01.mp4"      видео (дыбысы өшіріледі); "clip_start": 2.0, "clip_end": 9.4 — видеоның қай бөлігі;
                                    "pingpong": true — қысқа болса алға-кері ойнату;
                                    "cont": true — алдыңғы сахнаның видеосы үзілмей жалғасады
  "photo": "Бастапқы/x/01.jpg"      видео болмаса — фото, баяу жақындайды
  "flash": {"text": "100 000 КМ", "at": "Жүз", "y": 1250}   at — сол сөз айтылғанда шығады
"""
import argparse, os, subprocess, sys, wave

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import matin  # noqa: E402
M = matin.M
W, H, FPS = M.W, M.H, M.FPS
XF = 0.35  # сахна ауысу (crossfade) ұзақтығы


def spans(tl):
    sc = tl["scenes"]
    b = [0.0] + [s["s"] - 0.12 for s in sc[1:]] + [tl["dur"]]
    return [(b[i], b[i + 1]) for i in range(len(sc))]


def dur_of(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def make_segment(sc, need, out):
    """Сахнаға арналған 1080x1920 30fps, дыбыссыз сегмент."""
    cover = "scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d" % (W, H, W, H)
    if sc.get("clip"):
        src = sc["clip"]
        st = float(sc.get("clip_start", 0))
        L = max(0.1, float(sc.get("clip_end") or dur_of(src)) - st)
        if sc.get("pingpong") and L < need:  # алға + кері, сосын керек болса баяулату
            k = max(1.0, need / (2 * L))
            vf = ("[0:v:0]setpts=PTS-STARTPTS,split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1,"
                  "setpts=%.4f*PTS,%s,fps=%d[o]" % (k, cover, FPS))
            vmap = ["-filter_complex", vf, "-map", "[o]"]
        else:
            k = max(1.0, need / L)  # жетпесе — баяулату
            vmap = ["-map", "0:v:0", "-vf", "setpts=%.4f*(PTS-STARTPTS),%s,fps=%d" % (k, cover, FPS)]
        cmd = ["ffmpeg", "-v", "error", "-y", "-ss", str(st), "-t", "%.3f" % L, "-i", src] + vmap + [
               "-t", "%.3f" % need, "-an", "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", out]
    else:
        n = int(need * FPS) + 2
        z = "min(1+0.10*on/%d,1.10)" % n
        vf = ("scale=%d:%d:force_original_aspect_ratio=increase,crop=%d:%d,"
              "zoompan=z='%s':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=%d:s=%dx%d:fps=%d"
              % (W * 3, H * 3, W * 3, H * 3, z, n, W, H, FPS))
        cmd = ["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", sc["photo"], "-vf", vf, "-frames:v", str(n),
               "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", out]
    M.run(cmd)


class Reader:
    def __init__(self, path):
        import cv2
        self.cap = cv2.VideoCapture(path)
        self.i, self.last = -1, None

    def at(self, idx):
        while self.i < idx:
            ok, fr = self.cap.read()
            if not ok:
                break
            self.last, self.i = fr, self.i + 1
        return self.last


def render_flash(pt, text, acc):
    from PIL import Image, ImageDraw, ImageFilter
    px = 150
    f = pt.font(px)
    while f.getlength(text) > 900 and px > 70:
        px -= 8
        f = pt.font(px)
    tw = int(f.getlength(text))
    im = Image.new("RGBA", (tw + 120, px + 140), (0, 0, 0, 0))
    glow = Image.new("RGBA", im.size, (0, 0, 0, 0))
    ImageDraw.Draw(glow).text((60, 50), text, font=f, fill=acc + (255,))
    glow = glow.filter(ImageFilter.GaussianBlur(22))
    im.alpha_composite(glow)
    im.alpha_composite(glow)
    d = ImageDraw.Draw(im)
    d.text((60, 50), text, font=f, fill=(255, 255, 255, 255), stroke_width=4, stroke_fill=(20, 0, 0, 255))
    return im


class Klip:
    def __init__(self, plan, tl, wd):
        import numpy as np
        self.np, self.plan, self.tl, self.wd = np, plan, tl, wd
        th = plan.get("theme", {})
        self.acc = M.hex2rgb(th.get("accent", "#FF3B3B"))
        self.pt = M.Painter({"style": "taza", "accent": th.get("accent", "#FF3B3B"), "size": 88})
        self.sp = spans(tl)
        self.segs = []
        for i, (sc, (a, b)) in enumerate(zip(plan["scenes"], self.sp)):
            p = os.path.join(wd, "seg%02d.mp4" % i)
            need = (b - a) + XF + 0.2
            if sc.get("cont") and i:  # алдыңғы сахнаның видеосы үзілмей жалғасады
                pa = self.sp[i - 1][0] - (XF if i - 1 else 0)
                prev = plan["scenes"][i - 1]
                sc = dict(sc, clip=prev["clip"], clip_end=prev.get("clip_end"),
                          clip_start=round(float(prev.get("_st", prev.get("clip_start", 0))) + (a - XF) - pa, 3))
                plan["scenes"][i]["_st"] = sc["clip_start"]
            key = repr((sc.get("clip"), sc.get("photo"), sc.get("clip_start"), sc.get("clip_end"), sc.get("pingpong"), round(need, 2)))
            kp = p + ".key"
            if not (os.path.exists(p) and os.path.exists(kp) and open(kp).read() == key):
                make_segment(sc, need, p)
                open(kp, "w").write(key)
            self.segs.append(p)
        self.readers = {}
        self.flashes = []
        for sc, t in zip(plan["scenes"], tl["scenes"]):
            fl = sc.get("flash")
            if not fl:
                continue
            at = M.norm(fl.get("at", "")) if fl.get("at") else ""
            ts = next((w["s"] for w in t["words"] if at and M.norm(w["w"]).startswith(at)), t["s"] + 0.3)
            im = render_flash(self.pt, fl["text"], self.acc)
            arr = np.asarray(im, np.float32)
            self.flashes.append({"t": ts, "end": min(t["e"], ts + float(fl.get("hold", 2.2))),
                                 "y": fl.get("y", 1250), "rgb": arr[:, :, :3][:, :, ::-1].copy(),
                                 "a": arr[:, :, 3:] / 255.0})

    def seg_frame(self, i, t):
        a = self.sp[i][0] - (XF if i else 0)
        idx = max(0, int((t - a) * FPS))
        r = self.readers.get(i)
        if r is None or r.i > idx:
            r = self.readers[i] = Reader(self.segs[i])
        for k in list(self.readers):
            if k < i - 1:
                del self.readers[k]
        return r.at(idx)

    def frame(self, t):
        np = self.np
        i = next((k for k, (a, b) in enumerate(self.sp) if t < b), len(self.sp) - 1)
        fr = self.seg_frame(i, t).astype(np.float32)
        a0 = self.sp[i][0]
        if i and t < a0 + XF and t >= a0 - 1e-6:
            pass
        if i + 1 < len(self.sp) and t >= self.sp[i + 1][0] - XF:
            nxt = self.seg_frame(i + 1, t).astype(np.float32)
            k = M.ease((t - (self.sp[i + 1][0] - XF)) / XF)
            fr = fr * (1 - k) + nxt * k
        # соңында ақырын қараю
        end = self.tl["dur"]
        if t > end - 0.6:
            fr *= M.clamp((end - t) / 0.6, 0, 1)
        for f in self.flashes:
            if f["t"] <= t <= f["end"] + 0.3:
                pin = M.ease((t - f["t"]) / 0.25)
                fo = 1 - M.ease((t - f["end"]) / 0.3)
                al = pin * fo
                sc = 1.25 - 0.25 * pin
                import cv2
                rgb, a = f["rgb"], f["a"]
                if abs(sc - 1) > 0.01:
                    sz = (int(a.shape[1] * sc), int(a.shape[0] * sc))
                    rgb, a = cv2.resize(rgb, sz), cv2.resize(a, sz)[:, :, None]
                x, y = int((W - a.shape[1]) / 2), int(f["y"] - a.shape[0] / 2)
                x0, y0 = max(0, x), max(0, y)
                x1, y1 = min(W, x + a.shape[1]), min(H, y + a.shape[0])
                aa = a[y0 - y:y1 - y, x0 - x:x1 - x] * al
                fr[y0:y1, x0:x1] = fr[y0:y1, x0:x1] * (1 - aa) + rgb[y0 - y:y1 - y, x0 - x:x1 - x] * aa
        return np.clip(fr, 0, 255).astype(np.uint8)


def make_sfx(k, path):
    import numpy as np
    sr, dur = 48000, k.tl["dur"] + 1
    out = np.zeros(int(dur * sr), np.float32)
    rng = np.random.default_rng(5)

    def add(t, s):
        i = max(0, int(t * sr))
        L = min(len(s), len(out) - i)
        if L > 0:
            out[i:i + L] += s[:L]
    for a, b in k.sp[1:]:
        L = int(0.6 * sr)
        x = np.linspace(0, 1, L)
        s = np.convolve(rng.standard_normal(L), np.ones(40) / 40, "same") * np.exp(-((x - 0.6) ** 2) / 0.03)
        add(a - 0.4, s * 0.35)
    for f in k.flashes:
        L = int(0.7 * sr)
        x = np.arange(L) / sr
        add(f["t"], np.sin(2 * np.pi * (42 + 80 * np.exp(-x * 25)) * x) * np.exp(-x * 5) * 0.5)
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes((np.clip(out, -0.9, 0.9) * 32767).astype(np.int16).tobytes())


def cmd_raskadrovka(a):
    plan, name, wd, tl = matin.load_all(a.plan)
    k = Klip(plan, tl, wd)
    frames, labels = [], []
    for i, (s, e) in enumerate(k.sp):
        tt = s + (e - s) * 0.45
        fl = [f for f in k.flashes if s <= f["t"] < e]
        if fl:
            tt = fl[0]["t"] + 0.6
        fr = k.frame(tt)
        M.guides(fr)
        frames.append(fr)
        labels.append("%d · %.1f с" % (i + 1, tt))
    p = M.sheet(frames[:12], labels[:12], os.path.join(M.DIRS["sketch"], name + "_раскадровка.jpg"))
    print("раскадровка: " + p)


def cmd_render(a):
    plan, name, wd, tl = matin.load_all(a.plan)
    k = Klip(plan, tl, wd)
    tmp = os.path.join(wd, "video_only.mp4")
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "%dx%d" % (W, H),
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "19",
                            "-pix_fmt", "yuv420p", tmp], stdin=subprocess.PIPE)
    total = int(tl["dur"] * FPS)
    for i in range(total):
        enc.stdin.write(k.frame(i / FPS).tobytes())
        if i and i % (FPS * 10) == 0:
            print("  %d/%d сек" % (i // FPS, total // FPS), flush=True)
    enc.stdin.close()
    enc.wait()
    sfx = os.path.join(wd, "sfx.wav")
    make_sfx(k, sfx)
    out = M.next_version(name)
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", tmp, "-i", os.path.join(wd, "voice.wav"), "-i", sfx]
    mix = "[1:a]volume=1.0[v];[2:a]volume=%.2f[s]" % float(plan.get("sfx_volume", 0.6))
    ins, nin = "[v][s]", 2
    if plan.get("music"):
        cmd += ["-stream_loop", "-1", "-i", plan["music"]]
        mix += ";[3:a]volume=%.2f[m]" % float(plan.get("music_volume", 0.12))
        ins, nin = ins + "[m]", 3
    cmd += ["-filter_complex", mix + ";%samix=inputs=%d:normalize=0:duration=first[a]" % (ins, nin),
            "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest",
            "-movflags", "+faststart", out]
    M.run(cmd)
    mb = os.path.getsize(out) / 1e6
    if a.max_mb and mb > a.max_mb:
        br = int(a.max_mb * 8e6 * 0.93 / max(1, tl["dur"])) - 192000
        t2 = out + ".tmp.mp4"
        M.run(["ffmpeg", "-v", "error", "-y", "-i", out, "-c:v", "libx264", "-preset", "veryfast", "-b:v", str(br),
               "-c:a", "copy", "-movflags", "+faststart", t2])
        os.replace(t2, out)
        mb = os.path.getsize(out) / 1e6
    print("ДАЙЫН: %s  (%.1f сек, %.1f МБ)" % (out, tl["dur"], mb))


def main():
    ap = argparse.ArgumentParser(description="Дайын видео/фото + дауыс → Reels (субтитрсіз)")
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("raskadrovka")
    p.add_argument("plan")
    p = sp.add_parser("render")
    p.add_argument("plan")
    p.add_argument("--max-mb", type=float, default=90)
    a = ap.parse_args()
    {"raskadrovka": cmd_raskadrovka, "render": cmd_render}[a.cmd](a)


if __name__ == "__main__":
    main()
