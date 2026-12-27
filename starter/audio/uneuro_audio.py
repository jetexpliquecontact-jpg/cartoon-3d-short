# Soundtrack of « L'homme qui volait un euro »: synthesized SFX and an original score (a sly tiptoe walk for the thief, a pompous little tune
# for the manager, a few notes to dance to, under the voice). Times: src/videos/uneuro/story.ts through shorts/uneuro/audio/times.json
# (python3 scripts/short.py temps uneuro). usage: python3 audio/uneuro_audio.py -> shorts/uneuro/audio/{mix.wav, stem_*.wav}
# Standard mix: music +3 dB, SFX -6 dB, voice unchanged; -15 LUFS, true peak <= -1 dBTP. A LOOP: the last tune runs on into frame 0.
import json, os
import numpy as np

from dsp import SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, fades, place, pan, st, phase, read_wav, write_wav, integrated, momentary_max, true_peak, smooth_noise, make_ir, convolve_st
from instruments import m2f, pluck, vibes, glock, musicbox, pad, brass, cymbal, timpani, brush, snare, triangle
from sfx_gen import whoosh, clink, rattle, creak, breeze, wood_crack
from bruits import thump, squeal, speech_mask, limiter, snip, addin, cloth, floor_step, leaves, paper, chatter, engine, clank, hiss, city, door_shut

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHORT = os.path.join(ROOT, "shorts", "uneuro")
OUT = os.path.join(SHORT, "audio")
J = json.load(open(os.path.join(OUT, "times.json"), encoding="utf-8"))
T, FPS = J["T"], 30
T_END = J["total"] / FPS
N = ns(T_END)
A = {s["id"]: s["a"] / FPS for s in J["shots"]}
E = {s["id"]: s["b"] / FPS for s in J["shots"]}
R = rng(3838)
WORDS = json.load(open(os.path.join(SHORT, "voice", "words.json"), encoding="utf-8"))
ROOM_IR, HALL_IR, STREET_IR = make_ir(0.35, 1), make_ir(1.1, 2), make_ir(0.9, 3)


def buf(n=N):
    return np.zeros((2, n))


def wet(x, ir, k):
    x = np.pad(st(x), ((0, 0), (0, ir.shape[1])))
    return x + k * convolve_st(x, ir)


def wrap(S, x, t0):
    """a stream that starts at t0 and runs past the end of the film: what is past the end goes on at frame 0 (the loop)"""
    place(S, x, t0); place(S, x, t0 - T_END)


def blip(f0, f1, dur, r):
    t = tt(dur); return np.sin(phase(np.interp(t, [0, dur], [f0, f1]))) * np.exp(-t / (dur * 0.45)) * (1 - np.exp(-t / 0.003))


def steps(S, t0, t1, per, r, g=0.4, p0=0.0, p1=0.0, k=1.0):
    for i, tb in enumerate(np.arange(t0, t1, per)):
        place(S, pan(floor_step(r, k), p0 + (p1 - p0) * (tb - t0) / max(0.1, t1 - t0)), tb + r.uniform(-0.01, 0.01), g * r.uniform(0.85, 1.1))


def bell(r, f=1250.0):
    """a door bell: two notes"""
    y = np.zeros(ns(1.2))
    for k, q in enumerate((1.0, 0.8)): addin(y, glock(f * q, 0.6, r, 0.8), ns(0.22 * k))
    return y


def W3(w, k=1):
    """start of the k-th occurrence of a word"""
    return [x["s"] for x in WORDS if x["w"].lower().strip(" .,?!»«:") == w][k - 1]


def ring(dur, r, g=1.0):
    """the bell of an old telephone: two gongs struck twenty times a second"""
    n = ns(dur); y = np.zeros(n + ns(0.5)); t = tt(0.35)
    for i, tb in enumerate(np.arange(0, dur - 0.02, 0.048)):
        f = (1480, 1760)[i % 2]; addin(y, (np.sin(TAU * f * t) + 0.5 * np.sin(TAU * f * 2.41 * t) * np.exp(-t / 0.05) + 0.25 * np.sin(TAU * f * 3.9 * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.11) * 0.2 * g, ns(tb))
    return y


def dial(S, a, b, r, g=0.3, p=0.0):
    """a rotary dial: the ratchet, then the quicker clicks of the return"""
    for tb in np.arange(a, b, 0.055): place(S, pan(snip(r), p), tb + r.uniform(-0.004, 0.004), g * 0.35)
    place(S, pan(clank(r), p), b, g * 0.3)


def handset(S, t, r, g=0.4, p=0.0):
    """a heavy receiver lifted off (or put on) its hooks"""
    place(S, pan(clink(r, 900, 0.1, 1.0), p), t, g * 0.7); place(S, thump(r, 210, 0.08, 0.6), t + 0.015, g)


def shutter(r):
    y = np.zeros(ns(0.5)); addin(y, snip(r), 0); t = tt(0.4); addin(y, lp(r.standard_normal(len(t)), 3500) * np.exp(-t / 0.05) * 0.5, ns(0.02)); return y


def jingle(dur, r, rate=9.0):
    """the harness bells of the reindeer"""
    y = np.zeros(ns(dur + 0.3))
    for tb in np.arange(0, dur, 1 / rate):
        t = tt(0.22); addin(y, sum(np.sin(TAU * f * t + r.uniform(0, 6)) for f in (4300, 5200, 6350, 7700)) * 0.12 * np.exp(-t / 0.06) * (1 - np.exp(-t / 0.003)), ns(tb + r.uniform(0, 0.02)))
    return y


def hum(dur, r, f=60.0):
    """the electric air of a control room"""
    t = tt(dur); x = lp(colored(ns(dur), r, 1.0), 500); return fades(x[: len(t)] * 0.7 + 0.12 * np.sin(TAU * f * t) + 0.05 * np.sin(TAU * 2 * f * t), 0.04, 0.04)


def ping(S, t, r, g=0.1, f=1320.0):
    q = tt(0.6); place(S, pan(np.sin(TAU * f * q) * np.exp(-q / 0.16) * (1 - np.exp(-q / 0.004)), 0.3), t, g)


def brushing(dur, r, rate=2.3):
    """a wide brush on metal: a soft hiss that comes and goes"""
    t = tt(dur); return bp(r.standard_normal(len(t)), 1400, 6000) * (0.15 + 0.85 * np.abs(np.sin(np.pi * rate * t)) ** 1.5) * 0.4


def rub(dur, r, rate=4.6):
    t = tt(dur); return bp(r.standard_normal(len(t)), 700, 3000) * np.abs(np.sin(np.pi * rate * t)) ** 2 * 0.4


def motor(dur, r, k=1.0):
    """an old, round four-cylinder"""
    t = tt(dur); f = 46 * k * (1 + 0.04 * smooth_noise(len(t), r, 3.0)); p = phase(f)
    return lp(np.sin(p) + 0.6 * np.sin(2 * p + 0.4) + 0.35 * np.sin(3 * p) + 0.25 * r.standard_normal(len(t)) * (0.5 + 0.5 * np.sin(p)), 900) * 0.5


def air(dur, r):
    """a tyre going flat"""
    t = tt(dur); return bp(r.standard_normal(len(t)), 2600, 8000) * np.exp(-t / (dur * 0.5)) * (1 - np.exp(-t / 0.01)) * 0.5


def water(dur, r):
    t = tt(dur); return bp(r.standard_normal(len(t)), 900, 7000) * (0.75 + 0.25 * smooth_noise(len(t), r, 9.0)) * 0.35


def crumbs(S, t0, r, n=34, g=0.25):
    for i in range(n): place(S, pan(clink(r, r.uniform(900, 1900), 0.03, 0.6) * 0.5 + 0, r.uniform(-0.4, 0.4)), t0 + 0.75 * r.random() ** 0.8, g * r.uniform(0.4, 1))


def night(S, a, b, g=0.35):
    place(S, fades(breeze(b - a, R, 1.0, 0.18, 700), 0.08, 0.08), a, g)


def ws(x):
    """the start of the word nearest to x"""
    return min((w["s"] for w in WORDS), key=lambda s: abs(s - x))


def tick(S, t, p=0.0, g=0.3): place(S, pan(clink(R, 3100, 0.1, 1.0), p), t, g)
def boom(S, t, f=60, g=1.0): place(S, thump(R, f, 0.45, 1.5), t, g)
def amb(S, a, b, f, g=0.12): place(S, fades(hum(b - a, R, f), 0.04, 0.04), a, g)


def honk(r, f=520.0, d=0.24):
    """a goose: a nasal reed that breaks upwards"""
    t = tt(d); q = phase(np.interp(t, [0, d * 0.3, d], [f, f * 1.28, f * 0.85]) * (1 + 0.02 * np.sin(TAU * 38 * t)))
    return bp(np.sign(np.sin(q)) * 0.5 + 0.5 * np.sin(2 * q), 500, 3600) * np.hanning(len(t)) ** 0.4 * 0.7


def snore(d, r):
    t = tt(d); x = lp(r.standard_normal(len(t)), 1300) * (0.4 + 0.6 * (np.sin(TAU * 27 * t) > 0)); return x * np.sin(np.pi * t / d) ** 1.4 * 0.7


def crowd(d, r, n=12):
    """a full room that murmurs, no words"""
    t = tt(d); y = np.zeros(len(t))
    for _ in range(n): f = r.uniform(110, 230); y += np.sin(phase(f * (1 + 0.05 * smooth_noise(len(t), r, 4.0)))) * np.clip(smooth_noise(len(t), r, 5.0), 0, 1)
    return bp(y + 0.5 * r.standard_normal(len(t)), 180, 1500) / n * 1.6


def build_sfx():
    S = buf(); F0 = A[10]
    # the street in all weathers, a coin that rings
    place(S, fades(breeze(E[10] - F0 + 0.1, R, 1.0, 0.1, 900), 0.02, 0.05), 0, 0.25); place(S, pan(clink(R, 3400, 0.3, 1.2), -0.1), 0.18, 0.4); place(S, pan(clink(R, 3000, 0.1, 1.0), -0.1), 0.72, 0.25)
    place(S, fades(water(E[11] - A[11], R), 0.03, 0.05), A[11], 0.4)
    for k in range(5): tick(S, A[11] + 0.1 + 0.13 * k, -0.1, 0.06)
    place(S, fades(breeze(E[12] - A[12], R, 1.0, 0.2, 500), 0.03, 0.05), A[12], 0.4)
    tick(S, A[20] + 0.16, -0.2); tick(S, A[20] + 0.64, 0.2)
    place(S, fades(breeze(E[21] - A[21] + 0.1, R, 1.0, 0.5, 1500), 0.04, 0.08), A[21], 0.7); place(S, fades(leaves(E[21] - A[21], R, 40.0), 0.04, 0.05), A[21], 0.3)
    for k in range(4): tick(S, A[21] + 0.1 + 0.17 * k, 0, 0.35 - 0.05 * k)
    place(S, pan(clink(R, 3700, 0.4, 1.3), -0.1), A[22] + 0.4, 0.45)
    for a in (A[10], A[12], A[20]): steps(S, a + 0.05, a + 0.7, 0.2, R, 0.22)
    # the vault door, the bundle, the coin, the light
    boom(S, T["open"], 70, 0.7); place(S, clank(R), T["open"] + 0.1, 0.5); place(S, wet(creak(1.1, R, 45, 80, scale=0.8), HALL_IR, 0.4)[:, : ns(2.2)], T["open"] + 0.15, 0.4); amb(S, A[30], E[51], 55)
    steps(S, A[40] + 0.1, E[40], 0.27, R, 0.4); place(S, thump(R, 140, 0.12, 0.8), T["kick"], 0.6); place(S, paper(0.25, R), T["kick"] + 0.05, 0.5)
    place(S, wet(clink(R, 2900, 0.35, 1.2), HALL_IR, 0.3), T["pick"], 0.55); place(S, fades(breeze(E[60] - A[60], R, 1.0, 0.2, 500), 0.03, 0.05), A[60], 0.4); steps(S, A[60] + 0.03, E[60], 0.17, R, 0.35); tick(S, A[60] + 0.25, 0.0, 0.3); tick(S, A[60] + 0.75, 0.0, 0.3); boom(S, A[60] + 0.55, 90, 0.3)
    # the cup, the second night, the letters
    amb(S, A[90], E[91], 55); place(S, paper(0.25, R), A[70] + 0.03, 0.5); boom(S, A[11] + 0.3, 48, 0.5); place(S, clink(R, 1900, 0.12, 1.0), ws(17.37) + 0.0, 0.25); ping(S, T["price"] - 0.25, R, 0.12)
    steps(S, A[90] + 0.05, E[90], 0.3, R, 0.25); place(S, clink(R, 2900, 0.3, 1.2), T["take2"], 0.5); place(S, snip(R), T["take2"] + 0.35, 0.3)
    for tb in np.arange(A[100], A[100] + 1.2, 0.09): place(S, bp(R.standard_normal(ns(0.06)), 2500, 7000) * np.hanning(ns(0.06)), tb, 0.1)
    for a in (A[101], A[110], A[111]): place(S, paper(0.22, R), a + 0.02, 0.45)
    # the office: the fist, the telephone
    for k in range(3): place(S, paper(0.22, R), T["crush"] + 0.09 * k, 0.7)
    handset(S, T["phone1"], R, 0.5, 0.2); dial(S, T["phone1"] + 0.45, T["phone1"] + 0.95, R, 0.35)
    # the police
    amb(S, A[130], E[142], 55); steps(S, A[130], A[130] + 0.9, 0.12, R, 0.35, -0.5, 0.4)
    for tb in (T["flash1"], T["flash2"] + 0.9): place(S, shutter(R), tb - 0.02, 0.6)
    place(S, fades(brushing(E[131] - A[131], R, 4.5), 0.02, 0.05), A[131], 0.45)
    for k in range(10): place(S, pan(snip(R), -0.3), A[132] + 0.14 * k, 0.18)
    place(S, thump(R, 190, 0.1, 0.8), T["book"] + 0.12, 0.6); place(S, paper(0.1, R), T["book"], 0.4)
    # alone; the technician
    steps(S, A[150] + 0.05, T["stop"], 0.36, R, 0.4, -0.3, 0.2); ping(S, T["phone2"] + 0.3, R, 0.1, 990); ping(S, T["phone2"] + 0.42, R, 0.1, 1320)
    amb(S, A[160], E[170], 55); steps(S, A[160], E[160] - 0.1, 0.28, R, 0.35); place(S, rattle(0.7, R, 18.0) * 0.6, A[160] + 0.2, 0.3)
    place(S, fades(rattle(0.8, R, 38.0), 0.02, 0.1) * 0.6, A[161] + 0.1, 0.35); ping(S, T["det"], R, 0.16, 1760); ping(S, T["det"] + 0.14, R, 0.16, 1760)
    place(S, whoosh(0.5, R, 0.4, 150, 700), T["slam"] - 0.5, 0.5); boom(S, T["slam"], 48, 1.3); place(S, wet(clank(R), HALL_IR, 0.4), T["slam"] + 0.02, 0.7); place(S, clank(R), T["slam"] + 0.25, 0.4)
    # the pictures, the dance
    amb(S, A[180], E[191], 60, 0.18); steps(S, A[180], A[180] + 0.7, 0.13, R, 0.4); place(S, thump(R, 120, 0.12, 0.8), A[180] + 0.75, 0.5)
    for a in (A[181], A[182], A[190]): place(S, snip(R), a, 0.35)
    steps(S, T["enter"], E[181], 0.33, R, 0.25); place(S, clink(R, 2900, 0.3, 1.2), T["coin3"], 0.5); place(S, whoosh(0.2, R, 0.08, 700, 3000), A[191], 0.3)
    # the catalogue
    place(S, snip(R), T["hang"], 0.4); place(S, whoosh(0.4, R, 0.2, 400, 2200), T["cat"], 0.35)
    for k in range(5): place(S, paper(0.14, R), T["cat"] + 0.09 * k, 0.6)
    for k in range(8): place(S, pan(blip(1500 + 120 * k, 700, 0.1, R), -0.4 + 0.1 * k), T["las"] + 0.045 * k, 0.16)
    amb(S, A[210], E[211], 100, 0.15)
    for k in range(2): place(S, thump(R, 150, 0.12, 0.9), A[211] + 0.05 + 0.16 * k, 0.6)
    place(S, clank(R), T["bars"] + 0.24, 0.8); boom(S, T["bars"] + 0.25, 80, 0.8)
    # Brigitte
    place(S, creak(0.35, R, 260, 420, scale=0.5), T["cage"], 0.3); place(S, honk(R), T["cage"] + 0.95, 0.5); place(S, honk(R, 470, 0.32), T["cage"] + 1.25, 0.5)
    ping(S, A[230] + 0.1, R, 0.1, 1568); place(S, snip(R), T["tie"], 0.5); place(S, cloth(R, 0.3), T["tie"] + 0.05, 0.6); place(S, honk(R, 560, 0.18), T["tie"] + 0.4, 0.35)
    for k in range(3): place(S, pan(leaves(0.1, R, 120.0), 0.1), A[240] + 0.08 + 0.24 * k, 0.4); place(S, paper(0.16, R), A[241] + 0.34 * k, 0.6)
    amb(S, A[240], E[240], 100, 0.15); place(S, thump(R, 180, 0.08, 0.7), A[242] + 0.3, 0.5)
    steps(S, A[250] + 0.05, E[250], 0.34, R, 0.4); amb(S, A[250], E[261], 55)
    for tb in np.arange(A[260] + 0.2, E[261] - 0.6, 1.35): place(S, pan(snore(0.75, R), -0.1), tb, 0.45)
    # mad
    place(S, snore(0.8, R), A[271] + 0.1, 0.35); place(S, creak(0.2, R, 130, 210, scale=0.6), T["wake"] - 0.05, 0.4)
    for k in range(3): place(S, whoosh(0.2, R, 0.08, 500, 2200), T["wake"] + 0.1 + 0.21 * k, 0.4)
    place(S, fades(crowd(E[290] - A[280], R), 0.1, 0.1), A[280], 0.12)
    for k in range(4): place(S, pan(blip(1100, 1100, 0.07, R), -0.2), A[280] + 0.25 + 0.38 * k, 0.16)
    place(S, fades(cloth(R, 0.6), 0.02, 0.1), T["gran"], 0.6)
    place(S, fades(crowd(E[290] - A[290], R, 26), 0.03, 0.08), A[290], 0.4); place(S, fades(lp(crowd(E[291] - A[291], R, 26), 500), 0.03, 0.08), A[291], 0.35)
    for k in range(3): place(S, thump(R, 110, 0.14, 0.9), A[291] + 0.2 + 0.63 * k, 0.45)
    # the giant door
    amb(S, A[300], E[301], 50); place(S, whoosh(0.6, R, 0.25, 300, 1800), T["sheet"] - 0.05, 0.5); place(S, cloth(R, 0.7) * 1.4, T["sheet"], 0.9)
    for tb in np.arange(A[310] + 0.2, T["stab"] - 0.35, 0.075): place(S, bp(R.standard_normal(ns(0.06)), 2200, 7000) * np.hanning(ns(0.06)), tb, 0.22)
    place(S, thump(R, 170, 0.14, 1.2), T["stab"], 1.0); place(S, paper(0.12, R), T["stab"], 0.8)
    amb(S, A[320], E[341], 50)
    for k in range(12): place(S, pan(clank(R), -0.3 + 0.05 * k), T["bolts"] + 0.08 + 0.13 * k, 0.3)
    place(S, wet(creak(1.2, R, 38, 62, scale=0.8), HALL_IR, 0.4)[:, : ns(2.4)], T["giant"], 0.45); place(S, triangle(0.3, R), T["giant"] + 0.4, 0.12)
    place(S, paper(0.15, R), A[330] + 0.1, 0.4); place(S, paper(0.2, R), T["flip"], 0.6)
    # the jar, the bill, the balaclava
    for k, g in enumerate((0.7, 0.35, 0.2)): place(S, pan(clink(R, 3000 + 260 * k, 0.25, 1.2), 0.1), T["drop"] + 0.22 + 0.09 * k, g)
    for k in range(7): place(S, pan(paper(0.18, R), R.uniform(-0.5, 0.5)), A[360] + 0.2 + 0.55 * k, 0.3)
    for tb in np.arange(A[360] + 0.3, E[361] - 0.7, 1.5): place(S, snore(0.75, R), tb, 0.28)
    place(S, cloth(R, 0.35) * 1.2, T["unmask"], 0.8); place(S, blip(300, 900, 0.12, R), T["unmask"] + 0.2, 0.2); place(S, snip(R), T["specs"] + 0.2, 0.3)
    # the last camera; into the bank, the loop
    place(S, fades(rattle(0.5, R, 38.0), 0.02, 0.1) * 0.6, T["screw2"], 0.3); place(S, cloth(R, 0.25), T["mask2"], 0.7); place(S, creak(0.35, R, 90, 160, scale=0.8), T["mask2"] + 0.15, 0.3); steps(S, T["mask2"] + 0.3, T["inDoor"], 0.2, R, 0.3)
    return S


# ================================================================ the score (original)
CH = {"Am": [57, 60, 64], "Dm": [57, 62, 65], "E7": [56, 59, 62, 64], "F": [57, 60, 65], "C": [55, 60, 64], "G": [55, 59, 62], "D7": [54, 57, 60, 62], "Bb": [58, 62, 65], "Gm": [58, 62, 67], "A7": [55, 57, 61, 64]}
BASS = {"Am": 45, "Dm": 38, "E7": 40, "F": 41, "C": 36, "G": 43, "D7": 38, "Bb": 46, "Gm": 43, "A7": 45}
# (beat, length, semitones from the key note)
PLAN = (69, [("Am", [(0, .5, 0), (.75, .25, 2), (1, .5, 3), (2, .5, 7), (2.75, .25, 6), (3, .5, 7)]), ("Dm", [(0, .5, 8), (.75, .25, 7), (1, .5, 5), (2, 1, 2), (3.5, .5, -1)]),
             ("Am", [(0, .5, 0), (.75, .25, 3), (1, .5, 7), (2, .5, 12), (2.75, .25, 10), (3, .5, 7)]), ("E7", [(0, .5, 8), (.75, .25, 7), (1, .5, 5), (2, .5, 4), (2.75, .25, 2), (3, .5, -1)])])
RICH = (72, [("C", [(0, 1, 4), (1, .5, 7), (1.5, .5, 9), (2, 1.5, 7), (3.5, .5, 4)]), ("D7", [(0, 1, 6), (1, .5, 9), (1.5, .5, 6), (2, 1, 2), (3, 1, 6)]), ("G", [(0, 1, 7), (1, .5, 11), (1.5, .5, 7), (2, 1, 5), (3, 1, 2)]), ("C", [(0, .5, 4), (.5, .5, 2), (1, 1, 0), (2.5, .5, 7), (3, 1, 12)])])
SNOW = (72, [("C", [(0, 1, 7), (1, .5, 9), (1.5, .5, 7), (2, 1, 4), (3, 1, 0)]), ("F", [(0, 1, 5), (1, .5, 9), (1.5, .5, 12), (2, 2, 9)]), ("C", [(0, 1, 7), (1, .5, 4), (1.5, .5, 2), (2, 1, 4), (3, 1, 7)]), ("G", [(0, 1, 2), (1, 1, 5), (2, 2, -1)])])
TOOL = (62, [("Dm", [(0, .5, 0), (1, .5, 3), (1.5, .5, 5), (2, .5, 7), (3, .5, 3)]), ("Gm", [(0, .5, 5), (1, .5, 8), (1.5, .5, 7), (2, 1, 5)]), ("A7", [(0, .5, 7), (1, .5, 4), (1.5, .5, 2), (2, .5, -1), (3, .5, 2)]), ("Dm", [(0, .5, 3), (1, .5, 2), (2, 1, 0)])])


def tune(M, t0, t1, bpm, song, r, g=1.0, lead="pluck", drums=None, bass=True, stabs=True, glk=0.0):
    """pizz bass on the beats, vibes on the off-beats, the melody on top"""
    key, B = song
    b, t, bar = 60 / bpm, t0, 0
    while t < t1 - 1e-3:
        ch, mel = B[bar % len(B)]
        for k, off in enumerate((0, 7, 12, 7)):
            tb = t + k * b
            if tb >= t1 - 0.02: break
            if bass: place(M, pan(pluck(m2f(BASS[ch] + off), 0.8, r, 0.35, 0.35), -0.2), tb, 0.8 * g)
            if stabs and tb + b / 2 < t1:
                for j, n in enumerate(CH[ch][:3]): place(M, pan(vibes(m2f(n + 12), 0.3, r, 0.35, damp=0.16), 0.25), tb + b / 2 + 0.004 * j, 0.3 * g)
            if drums: place(M, pan(brush(0.34 if k % 2 else 0.22, r), 0.1), tb, 0.32 * g)
            if drums == "run" and tb + b / 2 < t1: place(M, pan(brush(0.2, r), 0.1), tb + b / 2, 0.28 * g)
            if drums == "disco":
                t_ = tt(0.25); place(M, np.sin(phase(np.interp(t_, [0, 0.25], [120, 45]))) * np.exp(-t_ / 0.09) * 0.9, tb, 0.7 * g)
                if tb + b / 2 < t1: place(M, pan(hp(r.standard_normal(ns(0.05)), 7000) * np.exp(-tt(0.05) / 0.012), 0.3), tb + b / 2, 0.35 * g)
                if k % 2: place(M, pan(snare(0.5, r, 0.2), 0.05), tb, 0.3 * g)
        for bt, d, off in mel:
            tn = t + bt * b
            if tn >= t1 - 0.02: break
            f = m2f(key + 12 + off)
            if lead == "pluck": place(M, pan(pluck(f, 0.7, r, 0.25 + 0.3 * d * b, 0.75, 0.12), 0.1), tn, 0.52 * g)
            elif lead == "box": place(M, pan(musicbox(f * 2, 0.6, r, 1.0), 0.1), tn, 0.4 * g)
            elif lead == "vibes": place(M, pan(vibes(f, 0.5, r, 0.6 + d * b), 0.1), tn, 0.45 * g)
            if glk: place(M, pan(glock(f * 2, 0.4, r, 0.8), 0.3), tn, glk * g)
        t += 4 * b; bar += 1


def hold(M, t0, t1, notes, r, g=0.3):
    place(M, pad([m2f(n) for n in notes], t1 - t0, 0.3, r, 0.3, 0.3), t0, g)


# the manager: a pompous little march
BOSS = (67, [("C", [(0, .5, 0), (.75, .25, 0), (1, 1, 5), (2, .5, 9), (2.75, .25, 7), (3, 1, 5)]), ("G", [(0, .5, 7), (.75, .25, 5), (1, 1, 4), (2, 1, 2), (3, .5, 4)]), ("C", [(0, .5, 5), (.75, .25, 5), (1, 1, 9), (2, .5, 12), (2.75, .25, 9), (3, 1, 5)]), ("D7", [(0, .5, 11), (1, .5, 9), (2, .5, 7), (3, .5, 2)])])
# a few notes to dance to (4 bars, an original riff)
DANCE = (72, [("Am", [(0, .5, 9), (.5, .5, 12), (1.5, .5, 9), (2, .5, 7), (3, .5, 4), (3.5, .5, 7)]), ("F", [(0, .5, 9), (.5, .5, 12), (1.5, .5, 14), (2, .5, 12), (3, .5, 9)]), ("G", [(0, .5, 11), (.5, .5, 14), (1.5, .5, 11), (2, .5, 7), (3, .5, 11)]), ("C", [(0, .5, 12), (1, .5, 7), (2, 1, 12)])])


def build_music():
    M, r = buf(), rng(138)
    # ---- the thief: one stream from the garage reveal to the end and on into frame 0 (the loop), up to the vault door
    L = T_END - A[370] + A[30]; P0 = buf(ns(L + 2)); tune(P0, 0.0, L, 112, PLAN, r, 0.95, drums="brush", glk=0.1); wrap(M, P0, A[370])
    hold(M, A[30], A[40] + 0.1, (45, 57, 60, 64, 69), r, 0.45); place(M, triangle(0.3, r), T["open"] + 0.5, 0.2)
    tune(M, A[40], T["off"], 104, PLAN, r, 0.9, lead="vibes", drums="brush"); hold(M, T["off"], A[70], (45, 57, 60), r, 0.3)
    tune(M, A[70], E[80], 112, BOSS, r, 0.9, drums="brush"); tune(M, A[90], E[91], 104, PLAN, r, 0.9, lead="vibes")
    tune(M, A[100], E[101], 96, SNOW, r, 0.75, lead="box", stabs=False); tune(M, A[110], E[111], 100, TOOL, r, 0.85, drums="brush")
    tune(M, A[120], E[121], 108, TOOL, r, 0.95, drums="brush")
    # ---- the police: the march, held while she speaks
    tune(M, A[130], T["book"], 126, TOOL, r, 0.95, drums="run", glk=0.1); hold(M, T["book"], ws(39.0), (43, 55, 58, 62), r, 0.35)
    for k, (tb, q) in enumerate(((ws(40.16) + 0.45, 43), (ws(40.16) + 0.75, 38))): place(M, pan(brass(m2f(q), 0.4, 0.75, r, "tuba"), -0.1), tb, 0.34)
    tune(M, A[150], E[151], 104, TOOL, r, 0.8, lead="vibes", drums="brush"); tune(M, A[160], T["slam"] - 0.02, 116, RICH, r, 0.95, drums="brush", glk=0.12)
    hold(M, T["slam"], A[170] + 0.1, (36, 48, 55, 60, 64), r, 0.5); tune(M, A[170], E[170], 96, SNOW, r, 0.75, lead="box", stabs=False)
    place(M, pan(brass(m2f(40), 0.7, 0.75, r, "tuba", fall=-1.5), -0.1), ws(53.61) + 0.1, 0.34)
    tune(M, A[180], T["enter"], 126, TOOL, r, 0.9, drums="run"); tune(M, T["enter"], A[190], 104, PLAN, r, 0.85, lead="vibes")
    # ---- the dance: on the beat of his steps (story.ts BEAT = 0.29 s), under the voice; it goes on, muffled, while the manager stares
    tune(M, A[190], T["bow"] + 0.05, 60 / 0.29, DANCE, r, 1.35, drums="disco", glk=0.16)
    for k, q in enumerate((72, 79, 84)): place(M, pan(glock(m2f(q), 0.5, r, 1.0), 0.1), T["bow"] + 0.1 + 0.07 * k, 0.2)
    hold(M, A[191], E[191], (38, 50, 53, 57), r, 0.45)
    # ---- the catalogue, the goose
    tune(M, A[200], T["las"], 112, RICH, r, 0.9, drums="brush", glk=0.1); tune(M, A[210], T["bars"] + 0.2, 126, TOOL, r, 1.0, drums="run", glk=0.12)
    tune(M, A[220], E[232], 108, BOSS, r, 0.95, drums="brush", glk=0.1); tune(M, A[240], E[242], 116, RICH, r, 0.9, lead="box", drums="brush")
    tune(M, A[250], T["freeze"], 112, BOSS, r, 0.85, drums="brush"); place(M, pan(brass(m2f(38), 0.9, 0.75, r, "tuba", fall=-1.5), -0.1), T["freeze"] + 0.35, 0.34)
    tune(M, A[260], E[261], 84, SNOW, r, 0.8, lead="box", stabs=False)
    # ---- he goes mad: the same tune, faster at each theft
    tune(M, A[270], E[272], 116, TOOL, r, 0.9, drums="brush"); tune(M, A[280], E[281], 128, TOOL, r, 0.95, drums="run"); tune(M, A[290], E[291], 140, TOOL, r, 1.0, drums="run", glk=0.14)
    tune(M, A[300], T["sheet"], 104, RICH, r, 0.8, lead="vibes"); hold(M, T["sheet"], T["sheet"] + 1.4, (36, 48, 55, 60, 64, 67), r, 0.5); tune(M, T["sheet"] + 1.2, E[301], 108, RICH, r, 0.85, drums="brush", glk=0.1)
    tune(M, A[310], T["stab"], 144, TOOL, r, 0.95, drums="run")
    hold(M, A[320], T["giant"] + 0.1, (38, 50, 57), r, 0.4); hold(M, T["giant"], A[322], (48, 60, 64, 67, 72), r, 0.5); place(M, pan(brass(m2f(36), 0.8, 0.75, r, "tuba", fall=-1.5), -0.1), ws(113.27) + 0.35, 0.34)
    tune(M, A[330], E[341], 92, SNOW, r, 0.85, lead="box", drums="brush"); hold(M, A[340], E[341], (45, 57, 60, 64), r, 0.25)
    tune(M, A[350], E[351], 104, PLAN, r, 0.9, lead="vibes", drums="brush"); tune(M, A[360], E[361], 116, RICH, r, 1.0, drums="brush", glk=0.14)
    return M


def main():
    v, sr = read_wav(os.path.join(SHORT, "voice", "voice.wav"))
    assert sr == SR, sr
    voice = buf(); vv = st(v)[:, :N]; voice[:, : vv.shape[1]] = vv
    words = json.load(open(os.path.join(SHORT, "voice", "words.json"), encoding="utf-8"))
    Lv = integrated(voice)
    mask = speech_mask(words, N)
    sfx, music = build_sfx(), build_music()
    music *= dbg((Lv - 10) - integrated(music[:, ns(A[40]):ns(E[80])]))  # the level is set on the manager's first laugh
    music *= dbg(-6 * mask)[None, :]
    sfx = sfx * dbg((Lv + 2 - 6) - momentary_max(sfx))
    sfx *= dbg(-2.5 * mask)[None, :]
    mix = voice + music + sfx
    gain = dbg(-15.0 - integrated(mix))
    mix = fades(limiter(mix * gain, -5.2), 0.002, 0.004)  # the AAC encode adds ~1.3 dB; a loop: no fade-out
    write_wav(os.path.join(OUT, "mix.wav"), mix)
    for name, s in (("voice", voice), ("music", music), ("sfx", sfx)):
        write_wav(os.path.join(OUT, f"stem_{name}.wav"), s * gain)
    print(f"voice {Lv:.1f} LUFS | mix {integrated(mix):.1f} LUFS, TP {true_peak(mix):.1f} dBTP, {mix.shape[1] / SR:.3f} s -> {OUT}")


if __name__ == "__main__":
    main()
