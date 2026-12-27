"""Monte la voix d'un short -> shorts/<nom>/voice/voice.wav (48 kHz mono 16 bits) et parts.json.
usage : python3 scripts/voice.py <nom> [--silences]   (--silences : liste les silences des mp3, sans rien écrire)
Réglages dans shorts/<nom>/voice/montage.json ; sans ce fichier : le seul mp3 du dossier, en entier.
{"silence": 0.20,                       durée gardée pour chaque respiration plus longue (null = ne rien raccourcir)
 "parties": [{"nom": "accroche", "fichier": "*23_18*.mp3", "de": 0, "a": 3.3, "apres": 0.95,
              "silence": null,          comme ci-dessus, pour cette partie seulement
              "garder": {"21.7": 0.28}, le silence qui contient 21,7 s dure 0,28 s
              "niveau": true}],         même volume que la première partie (autre prise)
 "tempo": 1.03,                         accélère toute la voix sans changer la hauteur (1,04 au plus)
 "souffles": true}                      enlève les inspirations entre les phrases (la liste est affichée)
"""
import glob, json, os, re, subprocess, sys, wave
import numpy as np
if os.name == "nt" and not sys.flags.utf8_mode: sys.exit(subprocess.call([sys.executable, "-X", "utf8", *sys.argv]))  # Windows : accents
sys.path.insert(0, "audio")
from dsp import SR, integrated, st, fades

V = f"shorts/{sys.argv[1]}/voice/"
conf = json.load(open(V + "montage.json", encoding="utf8")) if os.path.exists(V + "montage.json") else {"parties": [{"nom": "voix", "fichier": "*.mp3"}]}


def trouve(pat):
    p = glob.glob(V + pat)
    if len(p) != 1: sys.exit(f"« {pat} » : {len(p)} fichiers dans {V}, il en faut un seul (voir montage.json)")
    return p[0]


def lit(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).astype(float)


def silences(p, dur):
    log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "silencedetect=noise=-42dB:d=0.2", "-f", "null", "-"], capture_output=True, text=True).stderr
    a, b = [[float(x) for x in re.findall(rf"silence_{k}: (-?[\d.]+)", log)] for k in ("start", "end")]
    return list(zip(a, b + [dur] * (len(a) - len(b))))


def sans_souffles(x):
    """met à zéro les inspirations : bruit faible, sans note, entre la fin d'un mot et le début du suivant"""
    H, N = SR // 100, SR // 50; n = (len(x) - N) // H; y = x.copy(); win = np.hanning(N); fq = np.fft.rfftfreq(N, 1 / SR); ok = fq < 8000; L = []
    db, ce, gr = np.zeros(n), np.zeros(n), np.zeros(n); bas = (fq > 70) & (fq < 480)
    for i in range(n):
        s = x[i * H:i * H + N]; db[i] = 20 * np.log10(np.sqrt((s * s).mean()) + 1e-7)
        S = np.abs(np.fft.rfft(s * win)) ** 2 * ok; ce[i] = (S * fq).sum() / (S.sum() + 1e-12)
        gr[i] = 10 * np.log10((S * bas).sum() + 1e-9)
    top, tg = np.percentile(db, 95), np.percentile(gr, 95); low = db < top - 18; i = 0
    while i < n:
        if not low[i]: i += 1; continue
        j = i
        while j < n and (low[j] or low[j + 1:j + 3].all() and j + 3 < n): j += 1
        if j - i >= 13:
            e, pk = j, -99.0
            while e < min(n, j + 35) and db[e] < top - 4 and gr[e] < tg - 20 and ce[e] < 4200 and db[e] > pk - 7: pk = max(pk, db[e]); e += 1  # le souffle monte, puis retombe
            if e - j < 5: e = j  # trop court : c'est l'attaque d'un p, t, k
            else:
                while e < min(n - 1, j + 42) and gr[e] < tg - 20 and ce[e] < 4200 and db[e] <= db[e - 1] + 0.5: e += 1  # la fin du souffle, jusqu'au creux
                e += 2
            while e > i and e - 1 < n and ce[e - 1] > 4000 and db[e - 1] > top - 34: e -= 1  # f, s, ch : c'est déjà le mot
            a, b = (i + 3) * H, min((e - 2) * H, len(x)); f = SR // 80
            if b - a > 2 * f:
                y[a:b] = 0; y[a:a + f] = x[a:a + f] * np.linspace(1, 0, f); y[b - f:b] = x[b - f:b] * np.linspace(0, 1, f); L.append((a / SR, b / SR))
        i = max(j, i + 1)
    print(f"souffles : {len(L)} pauses nettoyées :", "  ".join(f"{a:.2f}-{b:.2f}" for a, b in L)); return y


X = {p: lit(p) for p in {trouve(q["fichier"]) for q in conf["parties"]}}
SIL = {}
for p, x in X.items():
    src = p
    if conf.get("souffles"):
        x = X[p] = sans_souffles(x); os.makedirs("remotion-tmp", exist_ok=True); src = "remotion-tmp/sans_souffles.wav"
        with wave.open(src, "wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype("<i2").tobytes())
    SIL[p] = silences(src, len(x) / SR)
if "--silences" in sys.argv:
    for p in X: print(os.path.basename(p), f"{len(X[p]) / SR:.2f} s :", "  ".join(f"{a:.2f}-{b:.2f}" for a, b in SIL[p]))
    sys.exit()


def cut(x, a, b): return fades(x[int(a * SR):int(b * SR)].copy(), 0.008, 0.012)


out, t, marks, ref = [], 0.0, [], None
for q in conf["parties"]:
    p = trouve(q["fichier"]); x = X[p]; a, b = q.get("de", 0.0), q.get("a", len(x) / SR); keep = q.get("silence", conf.get("silence", 0.20)); segs, c = [], a
    if keep is not None:
        for s, e in SIL[p]:
            if s <= a or e >= b: continue
            k = next((v for h, v in q.get("garder", {}).items() if s <= float(h) <= e), keep)
            if e - s > k: m = (s + e) / 2; segs.append(cut(x, c, m - k / 2)); c = m + k / 2
    y = np.concatenate([*segs, cut(x, c, b)]); lv = integrated(st(y))
    if ref is None: ref = lv
    elif q.get("niveau"): y = y * 10 ** ((ref - lv) / 20)
    g = q.get("apres", 0.0); marks.append({"part": q["nom"], "s": round(t, 3), "e": round(t + len(y) / SR, 3)})
    print(f"{t:6.2f}-{t + len(y) / SR:6.2f} s  {q['nom']}  (+{g:.2f} s)"); out += [y, np.zeros(int(g * SR))]; t += (len(y) + int(g * SR)) / SR
y = np.concatenate(out)
if conf.get("tempo"):
    k = conf["tempo"]; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={k}", "-f", "f32le", "-"], input=y.astype(np.float32).tobytes(), capture_output=True, check=True).stdout, np.float32).astype(float)
    for m in marks: m["s"], m["e"] = round(m["s"] / k, 3), round(m["e"] / k, 3)
with wave.open(V + "voice.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype("<i2").tobytes())
json.dump(marks, open(V + "parts.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print(f"voix : {len(y) / SR:.2f} s, {integrated(st(y)):.1f} LUFS")
