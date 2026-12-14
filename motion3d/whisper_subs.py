"""Whisper → Remotion субтитр JSON (сөз-сөзімен уақыт).
  python3 whisper_subs.py <аудио> <шығыс.json> [модель] [--text "дұрыс мәтін"]
Модель: small (жылдам) | medium | large-v3 (қазақшаға ең дәл, баяу).
--text берілсе: сөздер мәтіннен алынады, уақыт Whisper-ден (қатесіз субтитр)."""
import json, sys, whisper
args = sys.argv[1:]
text = None
if "--text" in args:
    i = args.index("--text"); text = args[i + 1]; del args[i:i + 2]
audio, out = args[0], args[1]
model = whisper.load_model(args[2] if len(args) > 2 else "small")
r = model.transcribe(audio, language="kk", word_timestamps=True, fp16=False)
ww = [w for seg in r["segments"] for w in seg["words"]]
if text:
    # Whisper сөз шекараларын таңба санына қарай дұрыс мәтінге көшіру
    src = [(w["start"], w["end"], len(w["word"].strip())) for w in ww]
    total = sum(n for *_, n in src) or 1
    def at(frac):  # мәтіннің frac үлесі қай секундқа сәйкес
        acc = 0
        for s, e, n in src:
            if acc + n >= frac * total:
                return s + (e - s) * ((frac * total - acc) / max(n, 1))
            acc += n
        return src[-1][1]
    toks = text.split(); tl = sum(len(t) for t in toks); acc = 0; words = []
    for t in toks:
        s = at(acc / tl); acc += len(t); words.append({"w": t, "s": round(s, 2), "e": round(at(acc / tl), 2)})
else:
    words = [{"w": w["word"].strip(), "s": round(w["start"], 2), "e": round(w["end"], 2)} for w in ww]
json.dump(words, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("Whisper:", r["text"].strip()); print(len(words), "сөз →", out)
