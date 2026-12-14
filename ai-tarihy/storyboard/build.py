# Раскадровка HTML + әр көрініске PNG тақта
import os, sys, html, subprocess, json
sys.path.insert(0, os.path.dirname(__file__))
from scenes import SCENES
SRC = sys.argv[1]; OUT = sys.argv[2]; GUIDES = sys.argv[3]
os.makedirs(f"{OUT}/kadr", exist_ok=True)
def key(t): return f"t{('%g' % t).replace('.', '_')}"
for s in SCENES:
    for t, _ in s['frames']:
        k = key(t)
        subprocess.run(["ffmpeg","-v","error","-y","-i",f"{SRC}/{k}.jpg","-vf","scale=540:-1","-q:v","3",f"{OUT}/kadr/{k}.jpg"],check=True)
for f in sorted(os.listdir(GUIDES)):
    subprocess.run(["ffmpeg","-v","error","-y","-i",f"{GUIDES}/{f}","-vf","scale=360:-1","-q:v","4",f"{OUT}/kadr/safe_{f}"],check=True)
E = html.escape
def tc(x): return f"{int(x//60):02d}:{x%60:05.2f}"
css = """
*{box-sizing:border-box}body{margin:0;background:#0f0d16;color:#f2eee8;font-family:Montserrat,'DejaVu Sans',sans-serif}
.wrap{max-width:1080px;margin:0 auto;padding:28px}
h1{font-size:44px;margin:0 0 6px;color:#ffd21f;font-weight:900}.lead{color:#cfc8bd;font-size:20px;line-height:1.5}
.scene{background:#1a1724;border:2px solid #2c2838;border-radius:28px;padding:26px;margin:26px 0}
.hd{display:flex;align-items:center;gap:16px;flex-wrap:wrap}.num{background:#d7263d;color:#fff;font-weight:900;font-size:28px;border-radius:16px;padding:6px 16px}
.ttl{font-size:32px;font-weight:900}.tc{margin-left:auto;background:#2c2838;border-radius:999px;padding:8px 18px;font-weight:800;font-size:20px;color:#ffd21f}
.vo{margin:16px 0;padding:16px 20px;background:#231f30;border-left:6px solid #ffd21f;border-radius:12px;font-size:21px;line-height:1.5;font-weight:600}
.frames{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px}
.fr img{width:100%;border-radius:14px;display:block;border:2px solid #2c2838}.fr div{font-size:14px;color:#cfc8bd;margin-top:6px;line-height:1.35;font-weight:600}
table{width:100%;border-collapse:collapse;margin-top:16px;font-size:17px}td{padding:9px 10px;border-top:1px solid #2c2838;vertical-align:top;line-height:1.45}
td.k{width:190px;color:#ffd21f;font-weight:800}.sw{display:inline-block;width:34px;height:34px;border-radius:8px;margin-right:6px;border:2px solid #0004}
.safe{display:grid;grid-template-columns:repeat(5,1fr);gap:10px}.safe img{width:100%;border-radius:10px}
"""
parts = [f"<!DOCTYPE html><html lang='kk'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Раскадровка — Жасанды интеллект қалай пайда болды?</title><style>{css}</style></head><body><div class='wrap'>",
 "<h1>«Жасанды интеллект қалай пайда болды?»</h1>",
 "<p class='lead'>Визуалды раскадровка · 9:16 · 30 FPS · ұзақтығы 72.05 с (диктор аудиосына дәл) · Premium 2.5D: 3D орта (Three.js) + 2D мультфильм кейіпкерлер. "
 "Барлық превью — видеода қолданылатын нақты 3D сахналар мен кейіпкерлерден рендерленген кадрлар (субтитр мен жазулар орнында).</p>"
 "<p class='lead'><b style='color:#ffd21f'>2-нұсқа (v2):</b> ғимараттар, интерьерлер, көліктер, жиһаз детальдырақ; кейіпкерлер әртүрлі (шаш, киім, бет, дене пішіні); жарық, көлеңке (ambient occlusion), текстуралар жақсарды; кадрлар жарығырақ, бос қара фон жоқ; камера тегіс сплайн бойымен жүреді; беттер жиһаз бен субтитрдің астында қалмайды; барлық жазу экранға толық сыяды; «1950 ЖЫЛДАР»; ENIAC пен смартфон салыстыруы түзетілді; «АНИМАЦИЯ» — қанық сары, glitch жоқ.</p>"]
boards = []
for s in SCENES:
    fr = "".join(f"<div class='fr'><img src='kadr/{key(t)}.jpg'><div>{E(c)}</div></div>" for t, c in s['frames'])
    pal = "".join(f"<span class='sw' style='background:{c}' title='{c}'></span>" for c in s['palette'])
    rows = [("Кейіпкерлер", s['chars']), ("Қозғалыстар", s['motion']), ("Орта", s['env']), ("Түстер", None), ("Жарық, көлеңке", s['light']), ("Камера", s['camera']),
            ("Эффектілер", s['fx']), ("Келесіге ауысу", s['trans']), ("Дыбыс / SFX", s['sfx']), ("Субтитр", s['subs'])]
    tr = "".join(f"<tr><td class='k'>{k}</td><td>{pal if v is None else E(v)}</td></tr>" for k, v in rows)
    sec = (f"<section class='scene' id='s{s['n']}'><div class='hd'><span class='num'>{s['n']}</span><span class='ttl'>{E(s['title'])}</span>"
           f"<span class='tc'>{tc(s['a'])} – {tc(s['b'])} · {s['b']-s['a']:.2f} с</span></div><div class='vo'>🎙 {E(s['vo'])}</div><div class='frames'>{fr}</div><table>{tr}</table></section>")
    parts.append(sec); boards.append(sec)
safe = "".join(f"<img src='kadr/safe_{f}'>" for f in sorted(os.listdir(GUIDES)))
safe_sec = ("<section class='scene' id='safe'><div class='hd'><span class='num'>✓</span><span class='ttl'>Instagram Reels Safe Zone тексерісі</span></div>"
            "<p class='lead'>Жасыл сызық — қауіпсіз аймақ (жоғары 260 px, төмен 400 px, оң 190 px бос). Қызғылт — Instagram батырмалары жабатын жер. Бұл сызықтар дайын видеода көрсетілмейді.</p>"
            f"<div class='safe'>{safe}</div></section>")
parts.append(safe_sec)
parts.append("<p class='lead'>Келесі қадам: бекіткеннен кейін — алғашқы 7 секундтың тестілік анимациясы (Full HD, дауыс + субтитр + музыка + SFX).</p></div></body></html>")
open(f"{OUT}/raskadrovka.html", "w").write("".join(parts))
json.dump([f"<!DOCTYPE html><html><head><meta charset='utf-8'><style>{css} .wrap{{width:1080px}}</style></head><body><div class='wrap'>{b}</div></body></html>" for b in boards + [safe_sec]], open("/tmp/claude-0/s/563458945103/scratchpad/boards.json", "w"))
print("ok", len(boards))
