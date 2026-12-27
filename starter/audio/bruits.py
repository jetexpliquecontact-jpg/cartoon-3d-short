# Bruitages communs (synthétisés) : pas, papier, moteur, foule, rue, porte… et les outils du mix (speech_mask, limiter).
import numpy as np
from dsp import SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, smooth_noise, fades, place, pan, st, phase, modal
from instruments import *
from sfx_gen import *


def thump(r, f=55, dur=0.5, k=1.0):
    t = tt(dur)
    y = np.sin(TAU * (f + 40 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.18)
    y += lp(r.standard_normal(len(t)), 600) * np.exp(-t / 0.03) * 0.8
    return y * k


def squeal(r, dur=0.7):
    n = ns(dur)
    t = np.arange(n) / SR
    f = 1500 + 120 * np.sin(TAU * 13 * t) + 200 * smooth_noise(n, r, 4.0)
    y = np.sin(phase(f)) * 0.6 + 0.4 * bp(r.standard_normal(n), 1200, 3200)
    return fades(y * np.exp(-t / 0.35), 0.005, 0.1)


def race_car(r, dur, f0=95, f1=190, pan_from=-0.8, pan_to=0.8):
    """a buzzing V8 accelerating past: harmonic stack with firing roughness, doppler-ish drop at the pass"""
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    f = f0 + (f1 - f0) * u ** 0.7
    f = f * np.where(u < 0.55, 1.0, 0.85)
    ph = phase(f)
    y = sum(np.sin(k * ph) / k ** 0.9 for k in range(1, 14))
    y *= 0.7 + 0.3 * np.sign(np.sin(ph * 0.5))
    y = lp(y, 2500) * (np.exp(-((u - 0.55) / 0.3) ** 2) * 0.9 + 0.1)
    out = np.zeros((2, n))
    p = np.clip(pan_from + (pan_to - pan_from) * u, -1, 1)
    th = (p + 1) * np.pi / 4
    out[0], out[1] = y * np.cos(th), y * np.sin(th)
    return fades(out, 0.2, 0.3)


def snip(r):
    y = np.zeros(ns(0.4))
    for a in (0.0, 0.17):
        c = clink(r, 3600, 0.12, 1.4)
        c[: ns(0.08)] += clink(r, 5200, 0.08, 1.0)[: ns(0.08)]
        i = ns(a)
        y[i:i + len(c)] += c
    return y


def speech_mask(words, n):
    m = np.zeros(n)
    for w in words:
        a, b = ns(max(0, w["s"] - 0.08)), ns(w["e"] + 0.12)
        m[a:b] = 1
    k = ns(0.25)
    m = np.convolve(m, np.ones(k) / k, mode="same")  # soft attack / release
    return np.clip(m, 0, 1)


def limiter(x, ceil_db=-1.8):
    c = dbg(ceil_db)
    peak = np.abs(x).max(axis=0)
    g = np.minimum(1.0, c / np.maximum(peak, 1e-9))
    k = ns(0.004)
    g = -np.convolve(-g, np.ones(k), mode="same") / k  # smooth the gain (look-ahead-ish)
    g = np.minimum(g, np.minimum(1.0, c / np.maximum(peak, 1e-9)))
    return x * g[None, :]


def addin(y, p, at=0):
    """add p into y from sample `at`, cropped"""
    n = max(0, min(len(p), len(y) - at))
    y[at:at + n] += p[:n]
    return y


def key_click(r):
    t = tt(0.04)
    return (hp(r.standard_normal(len(t)), 1800) * np.exp(-t / 0.003) * 0.5 + np.sin(TAU * (900 + 300 * r.random()) * t) * np.exp(-t / 0.006) * 0.25)


def leaves(dur, r, density=40.0):
    """dry leaves rustling"""
    y = np.zeros(ns(dur))
    for _ in range(int(dur * density)):
        p = bp(r.standard_normal(ns(0.04)), 2500, 9000) * np.exp(-tt(0.04) / 0.008) * (0.3 + 0.7 * r.random())
        a = ns(r.random() * (dur - 0.05))
        addin(y, p, a)
    return y * 0.25


def floor_step(r, g=1.0):
    """a sneaker on a wooden floor: a soft heel knock and a short scuff"""
    y = np.zeros(ns(0.15)); t = tt(0.12)
    addin(y, thump(r, 140, 0.1, 0.5)); addin(y, bp(r.standard_normal(len(t)), 900, 4000) * np.exp(-t / 0.02) * 0.1)
    return y * g


def cloth(r, dur=0.3):
    """a jacket's fabric: a soft brushed noise swelling and fading"""
    t = tt(dur)
    return bp(r.standard_normal(len(t)), 700, 3500) * np.sin(np.pi * t / dur) ** 1.5 * 0.25


def paper(dur, r):
    n = ns(dur)
    return bp(r.standard_normal(n), 1500, 7000) * (0.4 + 0.6 * np.abs(smooth_noise(n, r, 14.0))) * 0.35 * fades(np.ones(n), 0.02, 0.08)


def chatter(r, dur, people=8):
    """a few shoppers talking far away (murmur)"""
    y = np.zeros((2, ns(dur)))
    for i in range(people):
        d = r.uniform(1.0, 2.4); n = ns(d); t = np.arange(n) / SR
        env = (0.5 + 0.5 * np.sin(TAU * r.uniform(3, 5) * t)) ** 2 * np.sin(np.pi * t / d)
        f0 = r.uniform(110, 230) * (1 + 0.08 * np.sin(TAU * 1.5 * t))
        x = vox(f0, vowel_track(n, [(0, "a"), (d / 2, "o"), (d, "e")]), env, r, 1.0, breath=0.3) * 0.15
        place(y, pan(lp(x, 1500), r.uniform(-0.8, 0.8)), r.uniform(0, max(0.1, dur - d)), r.uniform(0.3, 0.7))
    return y


def crowd(r, dur, people=30):
    """a crowd rushing in: excited « ooh / ah » voices"""
    y = np.zeros((2, ns(dur)))
    for i in range(people):
        d = r.uniform(0.5, 1.4); n = ns(d); t = np.arange(n) / SR
        env = np.interp(t, [0, 0.08, d * 0.6, d], [0, 1, 0.8, 0])
        f0 = r.uniform(150, 330) * np.interp(t, [0, d], [1.0, r.uniform(1.1, 1.35)])
        x = vox(f0, vowel_track(n, [(0, "o"), (d, "a")]), env, r, r.uniform(0.9, 1.2), breath=0.4) * 0.35
        place(y, pan(x, r.uniform(-0.9, 0.9)), r.uniform(0, max(0.05, dur - d)), r.uniform(0.3, 0.8))
    return y


def engine(dur, r, f0=55, f1=35):
    n = ns(dur)
    t = np.arange(n) / SR
    f = f0 + (f1 - f0) * t / dur
    ph = phase(f)
    y = sum(np.sin(k * ph) / k for k in range(1, 9))
    return fades(lp(y, 600) * (1 - t / dur * 0.6), 0.1, 0.3)


def ka_ching(r):
    y = np.zeros(ns(1.0))
    for i, f in enumerate([2093, 2637, 3136]):
        g = glock(f, 0.7, r, 0.8)
        a = ns(0.05 * i)
        y[a:a + len(g)] += g[: len(y) - a]
    c = clink(r, 1400, 0.3, 1.2)
    y[: len(c)] += c
    return y


def clank(r):
    return thump(r, 140, 0.3, 0.6) + np.concatenate([clink(r, 900, 0.25, 0.8), np.zeros(ns(0.05))])[: ns(0.3)]


def hiss(r, dur, k=1.0):
    t = tt(dur)
    return hp(r.standard_normal(len(t)), 3000) * np.interp(t, [0, 0.05, dur], [0, 1, 0]) * 0.3 * k


def mixa(*xs):
    """sum mono clips of different lengths (padded to the longest)"""
    out = np.zeros(max(len(x) for x in xs))
    for x in xs: out[: len(x)] += x
    return out


def city(dur, r):
    """New York traffic: a low rumble, passing cars, a far horn now and then"""
    x = lp(colored(ns(dur), r, 1.0), 300) * 0.25
    n = ns(dur)
    for k in range(int(dur / 1.3)):
        t0 = ns(k * 1.3 + r.random() * 0.8)
        car = lp(r.standard_normal(ns(1.6)), 700) * np.interp(np.arange(ns(1.6)), [0, ns(0.8), ns(1.6)], [0, 1, 0]) * 0.35
        e = min(n, t0 + len(car)); x[t0:e] += car[: e - t0]
    return x


def door_shut(r):
    return mixa(thump(r, 100, 0.3, 1.0), clink(r, 1400, 0.08, 0.9) * 0.6)


def page_flip(r):
    return whoosh(0.22, r, 0.06, 2500, 8000, 0.6, 0.06) * 0.7
