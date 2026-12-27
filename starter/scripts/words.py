"""Minutage mot à mot d'une voix -> shorts/<nom>/voice/words.json ([{w, s, e, p?, bip?}]).
usage : python3 scripts/words.py <nom> [-v]     (après scripts/voice.py)
Lit voice/voice.wav et voice/texte.txt : le texte tel qu'il est DIT, écrit comme il doit s'AFFICHER (chiffres, ponctuation ; ***
pour un mot bipé). Lance Whisper tout seul si la voix a changé. Les temps viennent de Whisper (DTW) et des vrais silences."""
import difflib, json, os, re, subprocess, sys, unicodedata, wave

if os.name == "nt" and not sys.flags.utf8_mode: sys.exit(subprocess.call([sys.executable, "-X", "utf8", *sys.argv]))  # Windows : accents
NOM, VERB = sys.argv[1], "-v" in sys.argv
V = f"shorts/{NOM}/voice/"
TXT = open(V + "texte.txt", encoding="utf8").read()
if not os.path.exists(V + "whisper_dtw.json") or os.path.getmtime(V + "whisper_dtw.json") < os.path.getmtime(V + "voice.wav"):
    os.makedirs("remotion-tmp", exist_ok=True); w16 = f"remotion-tmp/{NOM}_16k.wav"
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", V + "voice.wav", "-ar", "16000", "-ac", "1", "-c:a", "pcm_s16le", w16], check=True)
    r = subprocess.run(["whisper-cli", "-m", os.path.expanduser("~/.cache/whisper/ggml-small.bin"), "-f", w16, "-l", "fr", "-nfa", "-dtw", "small", "-ojf", "-of", V + "whisper_dtw"], capture_output=True, text=True, errors="replace")
    if r.returncode: sys.exit("Whisper : " + r.stderr[-500:])

ref = []
for tok in TXT.split():
    core = re.sub(r"^[«\"]+|[».,:;!?…\"]+$", "", tok)
    if not core:  # ponctuation seule (« ? », « : ») -> sur le mot d'avant
        ref[-1]["p"] = (ref[-1].get("p", "") + tok).strip(); continue
    p = tok[len(core):] if tok.startswith(core) else ""
    ref.append({"w": core, **({"p": p} if p else {})})

# Whisper en mode DTW (`whisper-cli -l fr -nfa -dtw small -ojf`) : t_dtw = fin de l'attaque du 1er jeton du mot (≈ +0,09 s)
wh = []
for seg in json.load(open(V + "whisper_dtw.json", encoding="utf8", errors="replace"))["transcription"]:
    for k in seg["tokens"]:
        if k["text"].startswith("[_") or (not re.search(r"\w", k["text"]) and k["text"].strip() not in ("'", "-")): continue
        if k["text"].startswith(" ") or not wh: wh.append({"w": "", "t": k["t_dtw"] / 100 - 0.09})
        wh[-1]["w"] += k["text"].strip()


def nz(w):
    w = unicodedata.normalize("NFD", w.lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", w)


A, B = [nz(w["w"]) for w in ref], [nz(w["w"]) for w in wh]
sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
for op, i1, i2, j1, j2 in sm.get_opcodes():
    if op == "equal":
        for k in range(i2 - i1): ref[i1 + k]["t"] = wh[j1 + k]["t"]
    elif op != "delete":  # mal entendu : premier mot calé sur le 1er mot de whisper, les autres partagent jusqu'au suivant
        s = wh[j1]["t"]; e = wh[j2]["t"] if j2 < len(wh) else s + 0.3 * (i2 - i1)
        tot = sum(len(r["w"]) for r in ref[i1:i2]); acc = 0
        print("  fix:", " ".join(w["w"] for w in wh[j1:j2]), "->", " ".join(r["w"] for r in ref[i1:i2]))
        for r in ref[i1:i2]: r["t"] = s + (e - s) * acc / tot; acc += len(r["w"])
for i, r in enumerate(ref):
    if "t" not in r: print("  absent:", r["w"]); r["t"] = ref[i - 1]["t"] + 0.15

# groupes de mots entre deux vrais silences : bords exacts (silences mesurés), mots à l'intérieur = DTW mêlé au partage
# proportionnel à la longueur parlée (même recette que la Corée du Nord)
log = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", V + "voice.wav", "-af", "silencedetect=noise=-40dB:d=0.09", "-f", "null", "-"],
                     capture_output=True, text=True).stderr
starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", log)]
ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", log)]
sil = list(zip(starts, ends))
speech = []  # (début, fin) des zones parlées
prev = 0.0
for a, b in sil:
    if a > prev + 0.02: speech.append((prev, a))
    prev = b
with wave.open(V + "voice.wav") as _w: DUR = _w.getnframes() / _w.getframerate()
if DUR > prev + 0.02: speech.append((prev, DUR))  # la piste finit sans silence (boucle coupée)
speech = [(max(a, 0.0), b) for a, b in speech]
groups = [[] for _ in speech]
for i, r in enumerate(ref):
    g = min(range(len(speech)), key=lambda q: 0 if speech[q][0] - 0.12 <= r["t"] < speech[q][1] else min(abs(r["t"] - speech[q][0]), abs(r["t"] - speech[q][1])))
    groups[g].append(i)
last = -1
for q, idx in enumerate(groups):
    if not idx: continue
    ra, rb = speech[q]
    g = [ref[i] for i in idx]
    ph = [0.06 + 0.05 * len(re.sub(r"(ent|es|s|e)$", "", re.sub(r"['’-]", "", w["w"].lower())) or "e") for w in g]
    cum = [ra + (rb - ra) * sum(ph[:k]) / sum(ph) for k in range(len(g))]
    st = [ra] + [0.55 * max(ra, min(rb, g[k]["t"])) + 0.45 * cum[k] for k in range(1, len(g))]
    for k in range(1, len(st)): st[k] = max(st[k], st[k - 1] + 0.05)
    st.append(rb)
    for k, w in enumerate(g): w["s"], w["e"] = st[k], max(st[k + 1], st[k] + 0.05)
    if VERB: print(f"{ra:6.2f}-{rb:6.2f}", " ".join(w["w"] + w.get("p", "") for w in g))
assert all(idx == sorted(idx) for idx in groups) and sum(len(i) for i in groups) == len(ref)
for i in range(1, len(ref)):
    ref[i]["s"] = max(ref[i]["s"], ref[i - 1]["e"])
    ref[i]["e"] = max(ref[i]["e"], ref[i]["s"] + 0.04)
for r in ref:
    if r["w"] == "***": r["bip"] = True
json.dump([{"w": r["w"], "s": round(r["s"], 3), "e": round(r["e"], 3), **({"p": r["p"]} if "p" in r else {}), **({"bip": True} if r.get("bip") else {})}
           for r in ref], open(V + "words.json", "w", encoding="utf8"), ensure_ascii=False, indent=0)
print(len(ref), "mots,", f"{ref[0]['s']:.2f} -> {ref[-1]['e']:.2f} s")
