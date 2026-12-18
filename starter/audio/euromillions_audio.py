# Soundtrack of « Pourquoi gagner à l'EuroMillions serait la pire chose qui puisse t'arriver »: synthesized SFX, the BIP on the
# guy's swear word (the word is cut out of the voice), and an original light, happy « jackpot » score, cut dead by the old-TV
# pause and back on the big cut (SCRIPT.md §3).
# Every time comes from src/videos/euromillions/story.ts through shorts/euromillions/audio/times.json (scripts/em_times.sh):
# re-run both after any change of the voice or of the shots.
# usage: python3 audio/euromillions_audio.py -> shorts/euromillions/audio/{mix.wav, stem_voice.wav, stem_music.wav, stem_sfx.wav}
# Standard mix: music +3 dB, SFX -6 dB, voice unchanged; master -15 LUFS integrated, true peak <= -1 dBTP.
# The film is a LOOP: the jackpot tune of the last shots runs on into frame 0 (one stream, wrapped), the street too; no fade-out.
import json, os
import numpy as np

from dsp import SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, fades, place, pan, st, phase, read_wav, write_wav, integrated, momentary_max, true_peak, smooth_noise, make_ir, convolve_st
from instruments import m2f, pluck, vibes, glock, musicbox, pad, brass, cymbal, timpani, brush, snare, whistle
from sfx_gen import whoosh, clink, rattle, creak, boot, crickets, breeze, oof
from gimli_audio import thump, squeal, race_car, speech_mask, limiter
from echecs_audio import addin, cloth, key_click, floor_step
from joconde_audio import paper
from fromage_audio import page_flip
from grillepain_audio import chatter, crowd
from walkie_audio import engine, ka_ching
from train_audio import hiss
from locataire_audio import city

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHORT = os.path.join(ROOT, "shorts", "euromillions")
OUT = os.path.join(SHORT, "audio")
J = json.load(open(os.path.join(OUT, "times.json"), encoding="utf-8"))
W, T, FPS = J["W"], J["T"], 30
T_END = J["total"] / FPS
N = ns(T_END)
A = {s["id"]: s["a"] / FPS for s in J["shots"]}
E = {s["id"]: s["b"] / FPS for s in J["shots"]}
R = rng(2026)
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


def glass_door(r, opening=True):
    """a glass shop door on its hinge: a soft rush of air, the rubber seal, the closer's click"""
    y = np.zeros(ns(0.7))
    addin(y, whoosh(0.5, r, 0.18 if opening else 0.3, 500, 3500, 0.7, 0.08) * 0.6)
    addin(y, thump(r, 140, 0.18, 0.5) * (0.3 if opening else 0.8), ns(0.0 if opening else 0.42))
    addin(y, clink(r, 2600, 0.05, 1.0) * 0.25, ns(0.05 if opening else 0.45))
    return y


def slide_door(r, dur=0.3, shut=False):
    """the van's sliding door on its rail; a heavy clunk when it shuts"""
    t = tt(dur); y = np.zeros(ns(dur + 0.6))
    addin(y, bp(colored(len(t), r, 0.6), 250, 2200) * np.sin(np.pi * np.clip(t / dur, 0, 1)) * 0.7 + rattle(dur, r, 30.0)[: len(t)] * 0.25)
    if shut: addin(y, thump(r, 70, 0.4, 1.4) * 1.2, ns(dur - 0.02)); addin(y, clink(r, 800, 0.15, 0.8) * 0.5, ns(dur))
    return y


def zipper(r, dur=0.3):
    t = tt(dur); rate = np.interp(t, [0, dur], [60, 140])
    k = np.sin(phase(rate)) > 0.6
    return hp(r.standard_normal(len(t)), 2200) * k * np.exp(-((t - dur / 2) / (dur * 0.6)) ** 2) * 0.6


def tear(r, dur=0.3):
    """a sheet of paper torn in two"""
    t = tt(dur); n = r.standard_normal(len(t)); crack = (r.random(len(t)) < 0.012) * r.uniform(0.5, 1.5, len(t))
    return (bp(n, 1500, 7000) * 0.4 + hp(crack, 1500) * 1.2) * np.interp(t, [0, 0.03, dur * 0.8, dur], [0, 1, 0.7, 0])


def shutter(r, flash=True):
    """a camera: the shutter's double click and the flash's little whine"""
    y = np.zeros(ns(0.45))
    addin(y, clink(r, 4200, 0.03, 1.5) * 0.7); addin(y, clink(r, 3400, 0.03, 1.4) * 0.5, ns(0.05))
    if flash: t = tt(0.35); addin(y, np.sin(phase(np.interp(t, [0, 0.35], [2000, 7000]))) * np.exp(-t / 0.12) * 0.04, ns(0.06))
    return y


def tv_hiss(dur, r):
    """an old TV in pause: hiss, a 50 Hz hum, crackles"""
    t = tt(dur); n = len(t)
    x = bp(r.standard_normal(n), 1800, 9000) * 0.18 * (0.8 + 0.2 * smooth_noise(n, r, 6.0))
    x += (np.sin(TAU * 50 * t) + 0.5 * np.sin(TAU * 150 * t)) * 0.05
    x += hp((r.random(n) < 0.0015) * r.uniform(-1, 1, n), 3000) * 0.6
    return fades(x, 0.005, 0.05)


def beeper(r, dur):
    """a lorry backing up: a square beep every 0.9 s"""
    y = np.zeros(ns(dur))
    for tb in np.arange(0, dur - 0.4, 0.9):
        t = tt(0.4); addin(y, np.sign(np.sin(TAU * 1050 * t)) * fades(np.ones(len(t)), 0.005, 0.01) * 0.15, ns(tb))
    return lp(y, 3500)


def birds(dur, r, n=6):
    y = np.zeros(ns(dur))
    for _ in range(n):
        tb = r.uniform(0, dur - 0.4)
        for k in range(r.integers(2, 4)):
            addin(y, blip(r.uniform(2800, 3800), r.uniform(4200, 5200), 0.07, r) * 0.3, ns(tb + 0.1 * k))
    return y


# ================================================================ SFX
def fw_launch(r, dur=0.32):
    """a firework climbing: a thin rising whistle over hiss"""
    t = tt(dur); f = 1100 + 1500 * (t / dur) ** 1.4
    y = np.sin(phase(f)) * 0.25 + bp(r.standard_normal(len(t)), 1500, 6000) * 0.5
    return fades(y * np.minimum(1, t / 0.05) * (0.6 + 0.4 * t / dur), 0.005, 0.03)


def fw_burst(r, dur=1.2):
    """the burst: a soft pop and a short sparkling crackle (light, never a bang)"""
    y = np.zeros(ns(dur)); t = tt(dur)
    y[: ns(0.4)] += thump(r, 150, 0.4, 0.9)
    y += lp(r.standard_normal(len(t)), 2500) * np.exp(-t / 0.04) * 0.6
    for k in range(46):
        a = 0.05 + 0.9 * r.random() ** 1.6; n = ns(0.004 + 0.004 * r.random()); i = ns(a)
        if i + n < len(y): y[i: i + n] += bp(r.standard_normal(n), 2500, 8000) * np.hanning(n) * (1 - a) * 0.7
    return fades(y, 0.002, 0.1)


def build_sfx():
    S = buf()
    # ---- the street at the FDJ (shots 1, 8, 11-13, 33): it runs over the loop
    s0, s1 = A[32] + 0.02, T["pause"]  # shot 33's street goes on into shot 1
    amb = city(T_END - s0 + s1 + 0.1, R) * 0.6
    x = buf(len(amb)); place(x, pan(amb, -0.2), 0); place(x, pan(birds(len(amb) / SR, R, 5), 0.3), 0, 0.5)
    seg = x[:, : ns(T_END - s0)].copy(); seg[:, : ns(E[32] - s0 + 0.0)] = 0  # silent under the lobby
    place(S, seg, s0); place(S, x[:, ns(T_END - s0): ns(T_END - s0 + s1)], 0.0)
    for a, b in ((A[8], E[8]), (A[11], E[13])):
        place(S, fades(city(b - a, R) * 0.6, 0.02, 0.02), a)
    # ---- shot 1: the doors close behind you, the van brakes, the door slides, they jump, a scuffle, the van goes
    # (own buffer, cut dead at the pause: since v3 the pause falls while they lift you, before the van; author v2)
    S1 = buf()
    place(S1, glass_door(R, False), 1.15, 0.5)
    for k, fwt in enumerate(J["FW"]):  # the fireworks of the opening (author v2): launch, then a light burst
        place(S1, pan(fw_launch(R), (-0.4, 0.4, 0.0)[k % 3]), fwt - 0.32, 0.22)
        place(S1, pan(fw_burst(R), (-0.4, 0.4, 0.0)[k % 3]), fwt, 0.42)
    steps(S1, 0.05, 0.85, 0.36, R, 0.25)  # you walk out of the doors until u = 1.05 (t = 0.8), then stand
    v = engine(T["vanStop"] - T["vanIn"] + 1.1, R, 70, 48); place(S1, pan(v, 0.7), T["vanIn"] - 1.1, 1.2)
    place(S1, pan(squeal(R, 0.55), 0.3), T["vanStop"] - 0.5, 0.35)
    place(S1, pan(engine(T["go"] - T["vanStop"], R, 42, 40), 0.2), T["vanStop"], 0.6)  # idling
    place(S1, slide_door(R, 0.26), T["slide"], 0.9)
    for d in (0, 0.08): place(S1, thump(R, 95, 0.25, 1.0), T["jump"] + d + 0.22, 0.7); place(S1, boot(R, 1.0), T["jump"] + d + 0.22, 0.4)
    steps(S1, T["jump"] + 0.3, T["grab"], 0.18, R, 0.4, 0.3, 0.0, 1.3)
    place(S1, cloth(R, 0.5) * 1.4, T["grab"] - 0.05, 0.8); place(S1, pan(oof(R, "oof"), -0.1), T["lift"] - 0.02, 0.5)
    for k in range(5): place(S1, cloth(R, 0.12), T["lift"] + 0.1 + 0.13 * k, 0.5)  # your legs pedal
    place(S1, thump(R, 80, 0.3, 1.0), T["inVan"] - 0.12, 0.8)
    place(S1, slide_door(R, 0.16, True), T["shut"], 1.0)
    place(S1, race_car(R, 1.0, 60, 140, 0.0, -0.9), T["go"], 0.9); place(S1, pan(squeal(R, 0.4), -0.3), T["go"] + 0.05, 0.25)
    S1[:, ns(T["pause"]):] = 0; place(S, S1, 0.0)
    # ---- the pause: « clac », the old TV hisses (then through the phone's speaker), the backdrop rolls
    place(S, key_click(R) * 1.8, T["pause"] - 0.01, 1.0); place(S, thump(R, 60, 0.3, 1.2), T["pause"], 0.7)
    place(S, tv_hiss(E[4] - T["pause"], R), T["pause"], 0.55)
    place(S, hp(lp(tv_hiss(E[6] - A[6], R), 3500), 600), A[6], 0.18)
    place(S, whoosh(0.3, R, 0.08, 300, 1800), T["roll"], 0.3)
    steps(S, T["hostIn"], T["hostIn"] + 0.85, 0.32, R, 0.45, 0.6, 0.1)
    # ---- the bedroom at night: the dezoom, the crickets outside, the BIP
    place(S, whoosh(1.1, R, 0.6, 220, 2200, 0.8, 0.15), T["zoom"] - 0.05, 0.55)
    for a, b in ((A[6], E[7]), (A[21], E[21])):
        place(S, fades(crickets(b - a, R) * 0.05, 0.3, 0.05), a)
    place(S, whoosh(0.4, R, 0.2, 400, 2500), A[8] - 0.12, 0.3)  # the big cut
    # ---- step 1: the 4 fingers, the envelope, the pocket, the push, the flash, the selfie, the whistle, the drawer
    place(S, blip(700, 1100, 0.1, R), W["quatre"] - 0.05, 0.3)
    place(S, wet(paper(0.45, R), HALL_IR, 0.15), T["envelope"], 0.6)
    place(S, cloth(R, 0.3), T["pocket"] - 0.15, 0.6)
    place(S, thump(R, 120, 0.2, 0.9), T["push"], 0.8); place(S, whoosh(0.3, R, 0.08, 600, 3000), T["push"], 0.3)
    place(S, shutter(R), A[11] + 0.3, 0.9); place(S, thump(R, 160, 0.12, 0.6), T["lens"], 0.5)
    place(S, shutter(R, False), T["selfie"] + 0.25, 0.4); place(S, cloth(R, 0.25), T["putAway"] - 0.1, 0.5)
    steps(S, A[13], E[13] + 0.1, 0.36, R, 0.3)
    st0, mel = A[13] - 0.05, [(0, .18, 83, .7), (.2, .18, 86, .7), (.4, .3, 91, .8), (.72, .14, 88, .6)]
    w0, wx = whistle([(st0 + a, d, m, v) for a, d, m, v in mel], R)
    place(S, pan(wx, -0.1), w0, 0.35)
    place(S, wet(paper(0.25, R) * 0.8, ROOM_IR, 0.2), T["file"] + 0.55, 0.5)
    t = tt(0.22); place(S, bp(R.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * t / 0.22) * 0.5, T["shut14"], 0.6); place(S, thump(R, 110, 0.18, 0.8), T["shut14"] + 0.2, 0.6)
    place(S, key_click(R) * 1.2, T["lock"], 0.6); place(S, clink(R, 1800, 0.06, 1.0), T["lock"] + 0.08, 0.4)
    t = tt(0.5); place(S, bp(R.standard_normal(len(t)), 2500, 7000) * np.sin(np.pi * t / 0.5) ** 1.5 * 0.25, T["shh"] + 0.1, 0.4)  # « chut »
    # ---- the couple in the dark: camera flashes, the two « ? »
    for i in range(9):
        t0 = A[15] + 0.35 + i * 0.42 + 0.17 * np.sin(i * 7.1); place(S, pan(shutter(R), np.sin(i * 2.4) * 0.6), t0 - 0.02, 0.5)
    for i in range(2): place(S, pan(blip(500 + 200 * i, 1000 + 300 * i, 0.11, R), (-0.4, 0.4)[i]), W["personne"] - 0.1 + 0.14 * i, 0.35)
    # ---- the family: the lunch, the zip; the friend comes in
    place(S, fades(chatter(R, E[17] - A[16], 6)[0] * 0.5, 0.1, 0.1), A[16], 0.4)
    for k in range(6): place(S, pan(clink(R, R.uniform(2200, 3400), 0.1, 1.0), R.uniform(-0.5, 0.5)), A[16] + 0.2 + 0.55 * k + R.uniform(0, 0.2), 0.12)
    place(S, zipper(R, 0.3), T["zip"] - 0.02, 0.6)
    place(S, clink(R, 1300, 0.06, 0.9), T["friendIn"] - 0.32, 0.4); place(S, creak(0.5, R, 80, 150, scale=0.8), T["friendIn"] - 0.3, 0.3)
    steps(S, T["friendIn"] + 0.3, T["friendIn"] + 1.75, 0.38, R, 0.45, 0.6, 0.2)
    place(S, cloth(R, 0.4) * 1.3, T["hug"] - 0.05, 0.7)
    # ---- Florida: birds, the wad melts note by note; evening crickets
    place(S, pan(birds(E[19] - A[18], R, 10), 0.2), A[18], 0.5)
    place(S, fades(chatter(R, E[19] - A[19], 9)[0] * 0.6, 0.2, 0.2), A[19], 0.45)
    for tb in np.arange(A[19], E[19] - 0.1, 0.45): place(S, paper(0.08, R), tb + 0.08, 0.5)
    place(S, fades(crickets(E[20] - A[20], R) * 0.08, 0.3, 0.1), A[20])
    # ---- the bedroom again: the tap on « save », a ding
    place(S, key_click(R) * 0.9, T["tap"], 0.5)
    place(S, pan(glock(m2f(88), 0.6, R, 0.9), 0.1), T["tap"] + 0.06, 0.28); place(S, pan(glock(m2f(93), 0.6, R, 1.2), 0.1), T["tap"] + 0.16, 0.28)
    # ---- the office: the hum of the neons, keyboards, your steps and mug, the letter torn, the little car, the drawer
    t = tt(E[26] - A[22]); place(S, fades((np.sin(TAU * 100 * t) + 0.3 * np.sin(TAU * 200 * t)) * 0.012 + lp(colored(len(t), R, 1.0), 400) * 0.05, 0.05, 0.05), A[22])
    place(S, fades(chatter(R, E[22] - A[22], 3)[0] * 0.5, 0.1, 0.1), A[22], 0.5)
    steps(S, A[22] + 0.05, A[22] + 1.75, 0.38, R, 0.4, 0.4, 0.0)
    place(S, tear(R, 0.28), T["tear"] - 0.02, 0.9); place(S, paper(0.3, R), T["tear"] + 0.3, 0.4); place(S, thump(R, 140, 0.1, 0.5), T["tear"] + 0.68, 0.3)
    place(S, cloth(R, 0.15), T["car"] - 0.05, 0.4); place(S, clink(R, 1800, 0.08, 1.0), T["car"] + 0.72, 0.5); place(S, clink(R, 2300, 0.06, 1.0), T["car"] + 0.76, 0.3)
    t = tt(0.16); place(S, bp(R.standard_normal(len(t)), 300, 2500) * np.sin(np.pi * t / 0.16) * 0.5, T["drawerShut"] - 0.1, 0.6); place(S, thump(R, 100, 0.2, 1.0), T["drawerShut"] + 0.05, 0.9)
    for a, b in ((A[25], E[25]), (A[26], E[26])):  # she types
        for tb in np.arange(a + 0.1, b - 0.1, 0.11): place(S, key_click(R) * 0.4, tb + R.uniform(0, 0.04), 0.25 if a == A[25] or tb < a + 0.6 else 0)
    for i in range(12): place(S, page_flip(R), A[26] + 0.12 + i * ((E[26] - A[26] - 0.4) / 12), 0.35)
    for tb in np.arange(A[26], E[26], 0.125): place(S, clink(R, 3300, 0.02, 1.0), tb, 0.12)  # the clock, very fast
    # ---- the last step: the finger, the three notes into the jars
    place(S, blip(600, 1200, 0.1, R), T["finger"], 0.3)
    for k, t0 in enumerate((54.15, 54.68, 55.2)):
        place(S, paper(0.2, R), t0, 0.4); place(S, clink(R, 2600 + 300 * k, 0.12, 1.1), t0 + 0.32, 0.35)
    # ---- England: the cheque, the villa, the cars, the party
    place(S, fades(city(E[29] - A[29], R) * 0.5, 0.05, 0.05), A[29])
    place(S, ka_ching(R), A[29] + 0.15, 0.4)
    t = tt(E[301] - A[301]); place(S, fades(bp(R.standard_normal(len(t)), 300, 2000) * 0.08 * (0.6 + 0.4 * smooth_noise(len(t), R, 1.2)), 0.05, 0.05), A[301], 0.8)
    place(S, race_car(R, E[302] - A[302] + 0.2, 90, 190, -0.6, 0.6), A[302] - 0.05, 0.8)
    place(S, fades(crowd(R, E[303] - A[303] + 0.1, 14)[0], 0.02, 0.05), A[303], 0.6)
    for k in range(9): place(S, paper(0.1, R), A[301] + 0.2 + 0.3 * k, 0.25)  # notes flying
    # ---- eight years later: the bin lorry stops (air brakes), he jumps, the bin rolls
    place(S, pan(engine(E[31] - A[31], R, 46, 42), 0.3), A[31], 0.7)
    place(S, pan(hiss(R, 0.6, 1.4), 0.3), T["stopL"] - 0.05, 0.7)
    # v3 (author: the scene « 10 fois mieux »): he lands, takes the bin, wheels it down the kerb onto the lift; the lift whines up,
    # the bin tips, the lid bangs, the rubbish tumbles into the hopper (times from BIN in story.ts, after the jump)
    jl, B = T["jumpL"], J["BIN"]
    place(S, thump(R, 90, 0.25, 1.0), jl + B["land"], 0.7); place(S, boot(R, 1.0), jl + B["land"], 0.4)
    steps(S, jl + B["land"] + 0.06, jl + B["grab"], 0.12, R, 0.35)
    place(S, thump(R, 160, 0.12, 0.6), jl + B["grab"] + 0.08, 0.35)  # the bin rocks back on its wheels
    place(S, fades(lp(rattle(B["on"] - B["pull"], R, 40.0, heavy=True), 900), 0.03, 0.05), jl + B["pull"], 0.45)  # wheels on the slabs
    place(S, thump(R, 120, 0.15, 0.8), jl + B["pull"] + 0.18, 0.45)  # down the kerb
    place(S, thump(R, 70, 0.2, 0.9), jl + B["on"], 0.5)  # onto the lift's comb
    wd = B["tip"] + 0.4 - B["up"]; tw = tt(wd); f = 160 + 140 * np.minimum(1, tw / wd)
    whine = (np.sin(phase(f)) * 0.3 + bp(R.standard_normal(len(tw)), 300, 1500) * 0.4) * np.minimum(1, tw / 0.05) * np.minimum(1, (wd - tw) / 0.08)
    place(S, pan(whine, 0.2), jl + B["up"], 0.35)  # the hydraulic lift
    place(S, thump(R, 140, 0.25, 1.0), jl + B["tip"] + 0.25, 0.6)  # the lid bangs open
    place(S, fades(rattle(0.45, R, 30.0, heavy=True), 0.01, 0.15), jl + B["tip"] + 0.28, 0.6)  # the rubbish tumbles in
    place(S, clink(R, 2400, 0.2), jl + B["tip"] + 0.42, 0.4)  # the bottle
    # ---- the lobby: the cheque handed over, your steps to the doors, the doors open (shot 33)
    place(S, fades(lp(colored(ns(E[32] - A[32]), R, 1.0), 500) * 0.05, 0.05, 0.05), A[32])
    place(S, whoosh(0.35, R, 0.1, 500, 2600), T["hand"] - 0.05, 0.3); place(S, cloth(R, 0.3), T["hand"], 0.5)
    steps(S, T["hand"] + 0.7, E[32], 0.36, R, 0.4)
    place(S, glass_door(R, True), A[33] - 0.05, 0.7)
    steps(S, A[33], T_END + 0.1, 0.36, R, 0.25)
    return S


# ================================================================ the score
CH = {"C": [60, 64, 67], "Am": [57, 60, 64], "F": [57, 60, 65], "G": [55, 59, 62], "G7": [55, 59, 62, 65], "Dm": [57, 62, 65], "E7": [56, 59, 62, 64],
      "Em": [55, 59, 64], "Bb": [58, 62, 65], "Fm": [56, 60, 65]}
BASS = {"C": 36, "Am": 45, "F": 41, "G": 43, "G7": 43, "Dm": 38, "E7": 40, "Em": 40, "Bb": 46, "Fm": 41}
# (beat, length, semitones from the key note)
JACK = (72, [("C", [(0, .5, 7), (.5, .5, 9), (1, .5, 7), (1.5, .5, 4), (2, 1, 12), (3, .5, 11), (3.5, .5, 9)]),
             ("Am", [(0, 1, 7), (1, .5, 4), (1.5, .5, 2), (2, 1.5, 4), (3.5, .5, 2)]),
             ("F", [(0, .5, 0), (.5, .5, 2), (1, .5, 4), (1.5, .5, 5), (2, 1, 9), (3, 1, 7)]),
             ("G7", [(0, .5, 5), (.5, .5, 4), (1, .5, 2), (1.5, .5, 5), (2, 1, 7), (3, .5, 11), (3.5, .5, 14)])])
SPY = (69, [("Am", [(0, .5, 0), (.5, .5, 3), (1, .5, 7), (1.5, .5, 6), (2, 1, 7), (3, .5, 3), (3.5, .5, 0)]),
            ("Dm", [(0, .5, 5), (.5, .5, 8), (1, 1, 7), (2, .5, 5), (2.5, .5, 3), (3, 1, 2)]),
            ("Am", [(0, .5, 0), (.5, .5, 3), (1, .5, 7), (1.5, .5, 10), (2, 1, 12), (3, 1, 7)]),
            ("E7", [(0, .5, 8), (.5, .5, 7), (1, .5, 5), (1.5, .5, 2), (2, 1, -1), (3, 1, -5)])])
SUN = (65, [("F", [(0, 1, 7), (1, .5, 4), (1.5, .5, 7), (2, 1, 9), (3, 1, 7)]),
            ("C", [(0, .5, 7), (.5, .5, 9), (1, 1, 7), (2, 2, 4)]),
            ("Bb", [(0, 1, 5), (1, .5, 9), (1.5, .5, 5), (2, 1, 10), (3, 1, 9)]),
            ("C", [(0, .5, 7), (.5, .5, 5), (1, .5, 4), (1.5, .5, 2), (2, 2, 0)])])
SAD = (65, [("Fm", [(0, 2, 3), (2, 2, 0)]), ("C", [(0, 2, -1), (2, 2, -5)]), ("Fm", [(0, 2, 3), (2, 1, 7), (3, 1, 3)]), ("C", [(0, 4, -1)])])
OFFICE = (60, [("C", [(0, 1, 4), (1, 1, 7), (2, 1, 4), (3, 1, 0)]), ("Em", [(0, 1, 7), (1, 1, 11), (2, 2, 7)]),
               ("F", [(0, 1, 5), (1, 1, 9), (2, 1, 12), (3, 1, 9)]), ("G", [(0, 1, 7), (1, 1, 2), (2, 2, -1)])])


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


def tape_stop(x, dur=0.4):
    """the tune dies with the pause: the tape slows to a stop"""
    u = np.arange(ns(dur)) / ns(dur)
    pos = np.cumsum((1 - u) ** 1.3)
    i = np.clip(pos, 0, x.shape[1] - 1)
    return np.stack([np.interp(i, np.arange(x.shape[1]), c) for c in x]) * (1 - u)[None, :] ** 0.5


def build_music():
    M, r = buf(), rng(777)
    # ---- the jackpot tune: from the lobby (shot 32) to the end, on into frame 0, cut by the pause (one stream: the loop holds)
    a32 = A[32]; L = T_END - a32 + T["pause"] + 0.5
    Jk = buf(ns(L + 2)); tune(Jk, 0.0, L, 128, JACK, r, 1.0, drums="brush", glk=0.16)
    place(Jk, pad([m2f(n) for n in (48, 60, 64, 67)], L, 0.25, r, 0.4, 0.5), 0.0, 0.2)
    cut = ns(T_END - a32 + T["pause"])
    tail = tape_stop(Jk[:, cut:cut + ns(0.6)], 0.4)
    Jk[:, cut:] = 0; place(Jk, tail, T_END - a32 + T["pause"])
    wrap(M, Jk, a32)
    # the van whisks you away: the tune goes on, cheerful (the joke), then the pause stops the tape
    # ---- the studio and the bedroom: no music (the old TV, the night); the big cut: the spy tune of step 1
    tune(M, A[8] + 0.02, E[14], 116, SPY, r, 0.9, drums="brush")
    # ---- the couple in the dark: a held chord, a low pulse
    place(M, pad([m2f(n) for n in (45, 52, 57, 60)], E[15] - A[15], 0.35, r, 0.8, 0.6), A[15], 0.35)
    for tb in np.arange(A[15] + 0.3, E[15] - 0.3, 60 / 92): place(M, pan(pluck(m2f(33), 0.8, r, 0.4, 0.3), -0.1), tb, 0.7)
    # ---- the family, the friend: the jackpot tune on the vibes, lighter
    tune(M, A[16] + 0.02, E[17], 120, JACK, r, 0.75, lead="vibes", drums="brush")
    # ---- Florida: sunny; the wad melts: faster
    tune(M, A[18] + 0.02, E[18], 112, SUN, r, 0.9, drums="brush", glk=0.12)
    tune(M, A[19], E[19], 136, SUN, r, 0.85, drums="run")
    # ---- he regrets: slow and sad, a music box
    tune(M, A[20] + 0.02, E[20], 84, SAD, r, 0.8, lead="box", bass=True, stabs=False)
    place(M, pad([m2f(n) for n in (41, 53, 56, 60)], E[20] - A[20], 0.3, r, 0.8, 0.6), A[20], 0.3)
    # ---- the bedroom: a soft chord only
    place(M, pad([m2f(n) for n in (48, 55, 60, 64)], E[21] - A[21], 0.25, r, 0.6, 0.6), A[21], 0.25)
    # ---- step 3, the office: a calm walk; the time-lapse runs it twice as fast
    tune(M, A[22] + 0.02, A[26], 104, OFFICE, r, 0.8, lead="box", drums="brush")
    tune(M, A[26], E[26], 208, OFFICE, r, 0.7, lead="box", drums="run")
    # ---- the last step: a timpani, then the tune, careful
    place(M, timpani(m2f(36), 0.9, r, 1.6), W["derniere"] - 0.02, 0.45); place(M, pan(cymbal(0.4, r, 1.6), 0.1), W["derniere"] - 0.02, 0.12)
    tune(M, W["derniere"] + 0.5, E[28], 108, OFFICE, r, 0.75, lead="vibes", drums="brush")
    # ---- England: the cheque (a fanfare), the party (disco); eight years later: the tuba falls
    for k, n in enumerate((60, 64, 67, 72)): place(M, pan(brass(m2f(n), 0.25 if k < 3 else 0.7, 0.7, r, "horn"), 0.1), A[29] + 0.05 + 0.13 * k, 0.22)
    tune(M, A[29] + 0.6, E[29], 124, JACK, r, 0.8, drums="brush", glk=0.12)
    tune(M, A[301], E[303], 124, JACK, r, 0.95, drums="disco", glk=0.15)
    for k, (n, d) in enumerate(((43, 0.45), (42, 0.45), (41, 0.45), (40, 1.2))):
        place(M, pan(brass(m2f(n), d, 0.8, r, "tuba", fall=-1.5 if k == 3 else 0.0), -0.1), A[31] + 0.15 + 0.55 * k, 0.4)
    print(f"jackpot loop: {a32:.2f} s -> end -> {T['pause']:.2f} s")
    return M


def main():
    v, sr = read_wav(os.path.join(SHORT, "voice", "voice.wav"))
    assert sr == SR, sr
    voice = buf(); vv = st(v)[:, :N]; voice[:, : vv.shape[1]] = vv
    words = json.load(open(os.path.join(SHORT, "voice", "words.json"), encoding="utf-8"))
    # the BIP: the swear word goes, a 1 kHz tone in its place
    b0, b1 = W["bip"] - 0.03, W["bipE"] + 0.04
    g = np.ones(N); i0, i1 = ns(b0), ns(b1); k = ns(0.008)
    g[i0:i1] = 0; g[i0 - k:i0] = np.linspace(1, 0, k); g[i1:i1 + k] = np.linspace(0, 1, k); voice *= g[None, :]
    Lv = integrated(voice)
    t = tt(b1 - b0); bipx = fades(np.sin(TAU * 1000 * t) * 0.5, 0.006, 0.006)
    bip = buf(); place(bip, bipx, b0)
    bip *= dbg((Lv + 1.0) - momentary_max(bip))
    mask = speech_mask(words, N)
    sfx, music = build_sfx(), build_music()
    music *= dbg((Lv - 10) - integrated(music[:, ns(A[8]):ns(E[14])]))  # the level is set on the spy tune
    music *= dbg(-6 * mask)[None, :]
    sfx *= dbg((Lv + 2 - 6) - momentary_max(sfx))
    sfx *= dbg(-2.5 * mask)[None, :]
    mix = voice + bip + music + sfx
    gain = dbg(-15.0 - integrated(mix))
    mix = fades(limiter(mix * gain, -2.8), 0.002, 0.004)  # the AAC encode adds ~1.3 dB; a loop: no fade-out
    write_wav(os.path.join(OUT, "mix.wav"), mix)
    for name, s in (("voice", voice + bip), ("music", music), ("sfx", sfx)):
        write_wav(os.path.join(OUT, f"stem_{name}.wav"), s * gain)
    print(f"voice {Lv:.1f} LUFS | mix {integrated(mix):.1f} LUFS, TP {true_peak(mix):.1f} dBTP, {mix.shape[1] / SR:.3f} s -> {OUT}")


if __name__ == "__main__":
    main()
