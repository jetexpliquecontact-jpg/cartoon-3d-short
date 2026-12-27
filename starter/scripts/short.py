#!/usr/bin/env python3
"""L'outil commun à toutes les vidéos. python3 scripts/short.py <commande> <nom> …   (mode d'emploi : scripts/README.md)
Le paquet de rendu se refait tout seul quand le code a changé. Sorties courtes exprès : le détail va dans des fichiers."""
import contextlib, glob, io, json, os, re, shutil, subprocess, sys, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
TMP = os.path.join(ROOT, "remotion-tmp"); os.makedirs(TMP, exist_ok=True)
WIN = os.name == "nt"
if WIN and not sys.flags.utf8_mode: sys.exit(subprocess.call([sys.executable, "-X", "utf8", *sys.argv]))  # accents
ENV = {**os.environ, "TMPDIR": TMP + "/", "TEMP": TMP, "TMP": TMP, "PYTHONUTF8": "1"}
REMOTION = ["node", "node_modules/@remotion/cli/remotion-cli.js"]  # sans npx : cmd.exe abîme les guillemets des --props
K2 = "1.3333333333333333"
PAGES = os.environ.get("SHORT_PAGES") or ("" if WIN else "1")  # images calculées à la fois : 1 = 5 fois plus rapide sur le Mac (8 Go), mesuré le
MODELE, MOD = "uneuro", "UnEuro"  # la vidéo copiée par « nouveau » (la plus aboutie)


def die(m): print("ERREUR :", m); sys.exit(1)


def run(cmd, log):
    """lance une commande longue : tout dans un journal, seulement les erreurs à l'écran"""
    with open(os.path.join(TMP, log), "w") as f: r = subprocess.run(cmd, env=ENV, stdout=f, stderr=subprocess.STDOUT)
    if r.returncode:
        t = [l for l in open(os.path.join(TMP, log), errors="replace").read().replace("\r", "\n").split("\n") if l.strip()]
        e = [l for l in t if re.search(r"error|exception|cannot|failed", l, re.I)][:6] or t[-6:]
        die(f"{cmd[0]} {cmd[1] if len(cmd) > 1 else ''} (journal : remotion-tmp/{log})\n" + "\n".join(x[:300] for x in e))


def ff(*a): run(["ffmpeg", "-y", "-loglevel", "error", *a], "ffmpeg.log")


def comp(nom):
    """le nom de la composition, lu dans src/Root.tsx"""
    m = re.search(r"import \{([^}]*)\} from \"\./videos/" + re.escape(nom) + r"/[A-Z]", open("src/Root.tsx").read())
    c = m and re.search(r"\b(\w+Short)\b", m[1])
    return c[1] if c else die(f"pas de composition …Short pour « {nom} » dans src/Root.tsx")


def bundle():
    ref = os.path.join(TMP, "bundle.txt"); cur = open(ref).read().strip() if os.path.exists(ref) else ""
    if cur and os.path.exists(cur + "/index.html"):
        t = os.path.getmtime(cur + "/index.html"); src = glob.glob("shorts/*/voice/*.json")
        for base in ("src", "public"):
            for d, _, fs in os.walk(base): src += [os.path.join(d, f) for f in fs if f != ".DS_Store"]
        if all(os.path.getmtime(f) < t for f in src): return cur
    new = f"remotion-tmp/bundle_{int(time.time())}"
    run([*REMOTION, "bundle", "src/index.ts", "--out-dir", new], "bundle.log")
    if not os.path.exists(new + "/index.html"): die("le paquet n'a pas été créé (remotion-tmp/bundle.log)")
    ps = ["powershell", "-NoProfile", "-Command", "Get-CimInstance Win32_Process | % CommandLine"] if WIN else ["ps", "-axo", "command"]
    used = subprocess.run(ps, capture_output=True, text=True).stdout
    for o in glob.glob("remotion-tmp/bundle_*"):
        if os.path.isdir(o) and os.path.basename(o) != os.path.basename(new) and os.path.basename(o) not in used: shutil.rmtree(o, ignore_errors=True)
    open(ref, "w").write(new); return new


def opts(a):
    """--clé valeur -> dict, le reste -> liste"""
    o, r, i = {}, [], 0
    while i < len(a):
        if a[i].startswith("--"): o[a[i][2:]] = a[i + 1]; i += 2
        else: r.append(a[i]); i += 1
    return o, r


def frames(nom, L):
    """images : 120, 100-400x50 (une sur 50), p14 (début, milieu, fin du plan 14)"""
    out = []
    for x in L:
        if m := re.fullmatch(r"(\d+)-(\d+)x(\d+)", x): out += range(int(m[1]), int(m[2]) + 1, int(m[3]))
        elif m := re.fullmatch(r"p(\d+)", x):
            s = next((s for s in json.load(open(f"shorts/{nom}/shots.json"))["shots"] if s["id"] == int(m[1])), None) or die(f"plan {m[1]} inconnu")
            out += [s["a"] + 3, (s["a"] + s["b"]) // 2, s["b"] - 3]
        elif x.isdigit(): out.append(int(x))
        else: die(f"image « {x} » ?")
    return list(dict.fromkeys(out))


def stills(nom, d, L, scale, props):
    os.makedirs(d, exist_ok=True); b = bundle()
    r = subprocess.run(["node", "scripts/stills.mjs", os.path.abspath(b), comp(nom), d, str(scale), props, *map(str, L)], env=ENV, capture_output=True, text=True)
    if r.returncode: print((r.stdout + r.stderr)[-1500:])
    return r.returncode


def grid(cells, out, cols, w, h):
    from PIL import Image, ImageDraw
    S = Image.new("RGB", (cols * w, -(-len(cells) // cols) * h), "white"); D = ImageDraw.Draw(S)
    for i, (p, lab) in enumerate(cells):
        x, y = i % cols * w, i // cols * h
        if os.path.exists(p): S.paste(Image.open(p).convert("RGB").resize((w - 4, h - 4)), (x, y))
        D.rectangle((x, y, x + 8 + 7 * len(lab), y + 15), fill="black"); D.text((x + 4, y + 2), lab, fill="yellow")
    S.save(out, quality=85)


def c_images(nom, a):
    o, r = opts(a); d, L = r[0], frames(nom, r[1:])
    code = stills(nom, d, L, o.get("echelle", 0.5), o.get("props", "{}")); print(f"{len(L)} images dans {d}"); sys.exit(code)


def c_planche(nom, a):
    """--cols 6  --dbg '{"pos":…,"look":…,"fov":…}' (vue d'ailleurs)  --props '{…}'"""
    o, r = opts(a); L = frames(nom, r[1:]); n = int(o.get("cols", min(6, len(L)))); d = os.path.join(TMP, f"planche_{os.getpid()}")
    props = json.dumps({"noText": True, "dbg": json.loads(o["dbg"])}) if "dbg" in o else o.get("props", "{}")
    code = stills(nom, d, L, 0.5, props); w = 360 if n <= 5 else 300
    os.makedirs(os.path.dirname(r[0]) or ".", exist_ok=True)
    grid([(f"{d}/f_{f:04d}.jpg", str(f)) for f in L], r[0], n, w, w * 16 // 9); shutil.rmtree(d, ignore_errors=True)
    print(f"{len(L)} images -> {r[0]}"); sys.exit(code)


def c_temps(nom, a):
    run(["npx.cmd" if WIN else "npx", "esbuild", f"src/videos/{nom}/story.ts", "--bundle", "--format=cjs", "--platform=node", "--loader:.json=json", f"--outfile=remotion-tmp/{nom}_story.cjs", "--log-level=error"], "temps.log")
    js = """const s=require(process.argv[1]),sh=s.SHOTS.map(x=>({id:x.id,a:x.a,b:x.b}));
    console.log(JSON.stringify({total:s.TOTAL,W:s.W,T:s.T,...(s.FW?{FW:s.FW.map(b=>b.t)}:{}),...(s.BIN?{BIN:s.BIN}:{}),...(s.SON||{}),shots:sh}))"""
    r = subprocess.run(["node", "-e", js, f"{TMP}/{nom}_story.cjs"], capture_output=True, text=True)
    if r.returncode: die(r.stderr[-600:])
    J = json.loads(r.stdout); os.makedirs(f"shorts/{nom}/audio", exist_ok=True); p = f"shorts/{nom}/shots.json"
    old = json.load(open(p)) if os.path.exists(p) else {}
    old = old if isinstance(old, dict) else {}
    json.dump({**old, "shots": J["shots"]}, open(p, "w"), separators=(",", ":"))  # garde flash / xfade / planned s'ils y sont
    json.dump(J, open(f"shorts/{nom}/audio/times.json", "w"), separators=(",", ":"), ensure_ascii=False)
    print(f"{J['total']} images, {J['total'] / 30:.2f} s, {len(J['shots'])} plans")
    print("  ".join(f"{s['id']}:{s['a']}-{s['b']}" for s in J["shots"]))


def render(nom, out, extra, log):
    os.makedirs(os.path.dirname(out), exist_ok=True)
    run([*REMOTION, "render", bundle(), comp(nom), out, "--gl=angle", "--muted", "--timeout=120000", *([f"--concurrency={PAGES}"] if PAGES else []), *extra], log)


def nb(p):
    """nombre d'images d'une vidéo (0 si elle est absente ou cassée)"""
    t = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", p], capture_output=True, text=True).stdout.strip().strip(",")
    return int(t) if t.isdigit() else 0


def plans(nom):
    """[(numéro, première image, dernière image)] : couvre toute la vidéo sans trou"""
    p = f"shorts/{nom}/audio/times.json"; old = open(p).read() if os.path.exists(p) else ""
    with contextlib.redirect_stdout(io.StringIO()): c_temps(nom, [])
    if old and old != open(p).read(): print("ATTENTION : le minutage a changé, refaire le son (audio/" + nom + "_audio.py)")
    J = json.load(open(p)); S = J["shots"]; A = [0, *(s["a"] for s in S[1:]), J["total"]]
    return [(s["id"], A[i], A[i + 1] - 1) for i, s in enumerate(S)]


def morceaux(nom, d, extra, P):
    """rend les plans qui manquent dans le dossier d (un fichier par plan), par groupes d'environ 300 images ; reprend après un plantage"""
    f = lambda q: f"{d}/{q[1]}_{q[2]}.mp4"; todo = [q for q in P if nb(f(q)) != q[2] - q[1] + 1]; G = []
    for q in todo:
        if G and G[-1][-1][2] + 1 == q[1] and q[2] - G[-1][0][1] < 330: G[-1].append(q)
        else: G.append([q])
    for i, g in enumerate(G):
        a, b = g[0][1], g[-1][2]; tmp = f"{d}/groupe.mp4"; cuts = [q[1] - a for q in g[1:]]
        ENV["SHORT_KEYS"] = ",".join(f"{(c - 0.5) / 30:.4f}" for c in cuts)
        for essai in range(3):
            try: render(nom, tmp, [*extra, f"--frames={a}-{b}"], f"{nom}_groupe.log"); break
            except SystemExit:
                if essai == 2: raise
                print("nouvel essai", flush=True)
        if cuts:
            ff("-i", tmp, "-c", "copy", "-f", "segment", "-segment_frames", ",".join(map(str, cuts)), "-reset_timestamps", "1", f"{d}/g_%d.mp4")
            for k, q in enumerate(g): os.replace(f"{d}/g_{k}.mp4", f(q))
        else: os.replace(tmp, f(g[0]))
        bad = [q[0] for q in g if nb(f(q)) != q[2] - q[1] + 1]
        if bad: die(f"plans mal découpés : {bad}")
        print(f"{i + 1}/{len(G)} : images {a}-{b}", flush=True)
    ENV.pop("SHORT_KEYS", None)
    if os.path.exists(f"{d}/groupe.mp4"): os.remove(f"{d}/groupe.mp4")


def colle(d, P, raw):
    open(f"{d}/liste.txt", "w").write("".join(f"file '{q[1]}_{q[2]}.mp4'\n" for q in P)); ff("-f", "concat", "-safe", "0", "-i", f"{d}/liste.txt", "-c", "copy", raw)
    if nb(raw) != P[-1][2] + 1: die(f"{nb(raw)} images au lieu de {P[-1][2] + 1}")


def leger(nom, raw, out):
    """aperçu avec le son, toujours sous 30 Mo (limite d'envoi sur le téléphone) ; l'original par plan reste intact"""
    mux(raw, nom, out, "160k")
    if os.path.getsize(out) < 29e6: return
    k = int(27e6 * 8 / (nb(raw) / 30) / 1000) - 160; L = f"{TMP}/passe_{os.getpid()}"; c = ["-i", raw, "-c:v", "libx264", "-preset", "fast", "-b:v", f"{k}k", "-passlogfile", L]; t = out[:-4] + "_t.mp4"
    ff(*c, "-pass", "1", "-an", "-f", "null", os.devnull); ff(*c, "-pass", "2", "-pix_fmt", "yuv420p", t); mux(t, nom, out, "160k"); os.remove(t)
    for p in glob.glob(L + "*"): os.remove(p)


def temoins(nom, P, d):
    """une image nette au milieu de chaque plan : sert à voir quels plans une correction a changés"""
    shutil.rmtree(d, ignore_errors=True)
    if stills(nom, d, [(q[1] + q[2]) // 2 for q in P], 0.5, "{}"): die("images témoins")


def film(nom, sorte, extra, raw):
    """rendu complet ; si le même code a déjà commencé (plantage), garde ce qui est fait"""
    P = plans(nom); d = f"out/{nom}/{sorte}"; b = bundle(); m = f"{d}/paquet.txt"
    if not (os.path.exists(m) and open(m).read() == b): shutil.rmtree(d, ignore_errors=True)
    os.makedirs(d, exist_ok=True); open(m, "w").write(b); morceaux(nom, d, extra, P); colle(d, P, raw)
    if sorte == "apercu": temoins(nom, P, d + "/temoins")


def mux(v, nom, out, k):
    if not os.path.exists(f"shorts/{nom}/audio/mix.wav"): print("ATTENTION : pas de son (shorts/" + nom + "/audio/mix.wav), vidéo muette"); shutil.copy(v, out); return
    ff("-i", v, "-i", f"shorts/{nom}/audio/mix.wav", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", "-c:a", "aac", "-b:a", k, "-movflags", "+faststart", out)


def mo(p): return f"{p} ({os.path.getsize(p) / 1e6:.1f} Mo)"


APERCU, SEUIL = ["--scale", "0.5", "--crf", "24"], 3


def c_apercu(nom, a):
    raw, out = f"out/{nom}/preview_raw.mp4", f"shorts/{nom}/export/{nom}_apercu_{a[0]}.mp4"; os.makedirs(os.path.dirname(out), exist_ok=True)
    film(nom, "apercu", APERCU, raw); leger(nom, raw, out); print(mo(out))


def c_corrige(nom, a):
    """après des retours : corrige <nom> v2 12 40 41 = refait seulement ces plans et les remet à leur place dans l'aperçu. Vérifie une image de
    chacun des autres plans et refait aussi ceux que la correction a changés (même décor, même perso)"""
    import numpy as np
    from PIL import Image
    v, want = a[0], {int(x) for x in a[1:]}; P = plans(nom); d, raw = f"out/{nom}/apercu", f"out/{nom}/preview_raw.mp4"; F = lambda q: f"{d}/{q[1]}_{q[2]}.mp4"
    if not os.path.exists(raw): die("pas d'aperçu à corriger : lancer apercu")
    if want - {q[0] for q in P}: die(f"plans inconnus : {sorted(want - {q[0] for q in P})}")
    neuf = [q[0] for q in P if q[0] not in want and not os.path.exists(F(q))]; ref, t = f"{d}/temoins", f"{d}/temoins_neufs"; temoins(nom, P, t); aussi = []
    lit = lambda p: np.asarray(Image.open(p).convert("RGB").resize((135, 240), Image.BOX)).astype(float)
    for q in P:
        n = f"f_{(q[1] + q[2]) // 2:04d}.jpg"
        if q[0] in want or q[0] in neuf: continue
        e = np.abs(lit(f"{ref}/{n}") - lit(f"{t}/{n}")).max() if os.path.exists(f"{ref}/{n}") else 999
        if e > SEUIL: aussi.append(q[0])
    R = want | set(aussi)
    if aussi: print("changés aussi par la correction :", *aussi)
    if neuf: print("minutage différent, refaits :", *neuf)
    for q in P:
        if q[0] in R and os.path.exists(F(q)): os.remove(F(q))
    open(f"{d}/paquet.txt", "w").write(bundle()); morceaux(nom, d, APERCU, P); colle(d, P, raw); shutil.rmtree(ref, ignore_errors=True); os.rename(t, ref)
    out = f"shorts/{nom}/export/{nom}_apercu_{v}.mp4"; leger(nom, raw, out); print(mo(out)); print("à contrôler : controle", nom, out, *sorted(R | set(neuf)))


def c_telephone(nom, a):
    """copie légère 1080p d'une 2K, pour l'envoyer sur le téléphone"""
    tel = a[0].replace("_2K.mp4", "") + "_telephone_1080p.mp4"
    ff("-i", a[0], "-vf", "scale=1080:1920", "-c:v", "libx264", "-crf", "26", "-preset", "slow", "-c:a", "copy", "-movflags", "+faststart", tel); print(mo(tel))


def c_final(nom, a):
    titre = a[0] if a else nom; e = f"shorts/{nom}/export"; raw, out = f"out/{nom}/final_raw.mp4", f"{e}/{titre}_2K.mp4"; os.makedirs(e, exist_ok=True)
    film(nom, "2k", ["--scale", K2, "--crf", "16"], raw); mux(raw, nom, out, "320k"); print(mo(out))
    if os.path.getsize(out) > 30e6: c_telephone(nom, [out])
    c_controle(nom, [out])


def c_controle(nom, a):
    """contrôle complet d'une vidéo : volume, images noires / figées, sauts, et planches (3 images par plan ; numéros de plans = seulement ceux-là)"""
    vid = a[0]; d = f"out/{nom}/controle"; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    run([sys.executable, "scripts/short_qa.py", vid, d + "/qa", f"shorts/{nom}/shots.json"], "controle.log")
    for l in open(d + "/qa/report.md"):
        if l.startswith(("SPECS", "LOUDNESS", "FRAMES", "POPS")): print(l.strip()[:420])
    S = [s for s in json.load(open(f"shorts/{nom}/shots.json"))["shots"] if not a[1:] or str(s["id"]) in a[1:]]; want = [(s["id"], f) for s in S for f in (s["a"] + 3, (s["a"] + s["b"]) // 2, s["b"] - 3)]
    nums = sorted({f for _, f in want}); sel = "+".join(f"eq(n\\,{f})" for f in nums)
    ff("-i", vid, "-vf", f"select='{sel}',scale=240:-2", "-fps_mode", "passthrough", d + "/i_%04d.jpg")
    pos = {f: i + 1 for i, f in enumerate(nums)}; cells = [(f"{d}/i_{pos[f]:04d}.jpg", f"{i} · {f}") for i, f in want]; n = 0
    for k in range(0, len(cells), 18): grid(cells[k:k + 18], f"{d}/planche_{n:02d}.jpg", 9, 240, 427); n += 1
    for p in glob.glob(d + "/i_*.jpg"): os.remove(p)
    print(f"{n} planches (9 x 2, 3 images par plan) : {d}/planche_00.jpg … ; détail : {d}/qa/report.md")


def c_scintille(nom, a):
    """cherche les textures qui scintillent (rendu sans texte, long)"""
    raw = f"out/{nom}/scintille.mov"; render(nom, raw, ["--scale", "0.5", "--codec", "prores", "--prores-profile", "4444", "--props", '{"noText":true}'], f"{nom}_scintille.log")
    r = subprocess.run([sys.executable, "scripts/flicker_qa.py", raw, f"out/{nom}/scintille", f"shorts/{nom}/shots.json"], env=ENV, capture_output=True, text=True); print((r.stdout + r.stderr)[:1500]); os.remove(raw)


def c_plan(nom, a):
    """refait les images a à b (comprises) et les recolle dans une vidéo, sans tout re-rendre"""
    A, B, vid = int(a[0]), int(a[1]), a[2]
    h = int(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=height", "-of", "csv=p=0", vid], capture_output=True, text=True).stdout.strip().strip(","))
    seg = f"out/{nom}/plan_{A}_{B}.mp4"; out = a[3] if len(a) > 3 else vid[:-4] + "_corrige.mp4"
    render(nom, seg, ["--scale", K2 if h == 2560 else str(h / 1920), "--crf", "12", f"--frames={A}-{B}"], f"{nom}_plan.log")
    f = (f"[0:v]trim=end_frame={A},setpts=PTS-STARTPTS[x];" if A else "") + f"[1:v]setpts=PTS-STARTPTS[y];[0:v]trim=start_frame={B + 1},setpts=PTS-STARTPTS[z];" + ("[x]" if A else "") + f"[y][z]concat=n={3 if A else 2}:v=1[v]"
    ff("-i", vid, "-i", seg, "-filter_complex", f, "-map", "[v]", "-map", "0:a?", "-c:v", "libx264", "-crf", "16" if h >= 1920 else "22", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "copy", "-movflags", "+faststart", out); print(mo(out))


def c_cherche(nom, a):
    """où est déjà construit un décor, un objet, un geste (mots français et anglais ; plusieurs mots = l'un ou l'autre)"""
    pat = re.compile("|".join(re.escape(x) for x in [nom, *a]), re.I); dec = re.compile(r"^\s*(export |const |function |type |//|/\*\*|\*)"); n = 0
    for f in ["src/videos/stylelab/Crayon3D.tsx", *sorted(x for v in ("decor3d", "uneuro", "euromillions", "golfcrayon") for x in glob.glob(f"src/videos/{v}/*.ts*"))]:
        for i, l in enumerate(open(f), 1):
            if dec.match(l) and pat.search(l[:260]):
                n += 1
                if n <= 40: print(f"{f[11:]}:{i}: {l.strip()[:130]}")
    print(f"{n} trouvés" + (" (40 affichés, précise le mot)" if n > 40 else ""))


def c_nouveau(nom, a):
    """nouvelle vidéo : dossier, fiche et code copié de la vidéo modèle (« L'homme qui volait un euro ») (à remplacer plan par plan)"""
    N = a[0]
    if not re.fullmatch(r"[a-z][a-z0-9]*", nom) or not re.fullmatch(r"[A-Z][A-Za-z0-9]*", N): die("usage : nouveau <nom en minuscules> <Nom>")
    S, V = f"shorts/{nom}", f"src/videos/{nom}"
    if os.path.exists(S) or os.path.exists(V): die(f"« {nom} » existe déjà")
    for d in ("voice", "audio", "export"): os.makedirs(f"{S}/{d}")
    shutil.copy("shorts/_modele/FICHE.md", S + "/FICHE.md"); open(S + "/SCRIPT.md", "w").write(f"# {N}\n\n## 1. Faits et sources\n\n## 2. Texte\n\n## 3. Découpage plan par plan\n")
    shutil.copy(f"shorts/{MODELE}/voice/words.json", S + "/voice/words.json")  # provisoire, pour que le code copié compile
    sub = lambda t: re.sub(r"(?<![\w/\"'])" + MODELE.upper() + "_", nom.upper() + "_", t.replace(f"shorts/{MODELE}/", f"shorts/{nom}/").replace(MOD + "Short", N + "Short").replace("./" + MOD, "./" + N))
    os.makedirs(V)
    for f in os.listdir(f"src/videos/{MODELE}"):
        if f.endswith((".ts", ".tsx")): open(f"{V}/{f.replace(MOD, N)}", "w").write(sub(open(f"src/videos/{MODELE}/{f}").read()))
    open(f"audio/{nom}_audio.py", "w").write(open(f"audio/{MODELE}_audio.py").read().replace(f'"shorts", "{MODELE}"', f'"shorts", "{nom}"').replace(f"shorts/{MODELE}/", f"shorts/{nom}/").replace(f"src/videos/{MODELE}/", f"src/videos/{nom}/"))
    r = open("src/Root.tsx").read(); U = nom.upper()
    i = re.search(r"import \{ " + MOD + r"Short.*\n", r); r = r[:i.end()] + f'import {{ {N}Short, {U}_FRAMES }} from "./videos/{nom}/{N}";\n' + r[i.end():]
    i = re.search(r" *<Composition id=\"" + MOD + r"Short\".*\n", r); r = r[:i.end()] + i[0].replace(MOD, N).replace(MODELE.upper(), U) + r[i.end():]
    open("src/Root.tsx", "w").write(r); print(f"prêt : {S}/, {V}/, audio/{nom}_audio.py, composition {N}Short. Ajouter une ligne dans shorts/README.md.")


def c_menage(nom, a):
    """après la 2K validée : supprime les aperçus et les rendus bruts de cette vidéo"""
    if not glob.glob(f"shorts/{nom}/export/*_2K.mp4"): die("pas de 2K dans export/ : rien n'est supprimé")
    L = glob.glob(f"shorts/{nom}/export/*_apercu_*.mp4") + [f"out/{nom}/{x}" for x in ("preview_raw.mp4", "final_raw.mp4")] + glob.glob(f"out/{nom}/plan_*.mp4")
    for x in ("apercu", "2k"): shutil.rmtree(f"out/{nom}/{x}", ignore_errors=True)
    for p in L:
        if os.path.exists(p): print("supprimé :", p); os.remove(p)


CMD = {k[2:]: v for k, v in list(globals().items()) if k.startswith("c_")}
if __name__ == "__main__":
    if len(sys.argv) < 3 or sys.argv[1] not in CMD: print("commandes :", ", ".join(CMD), "— voir scripts/README.md"); sys.exit(1)
    CMD[sys.argv[1]](sys.argv[2], sys.argv[3:])
