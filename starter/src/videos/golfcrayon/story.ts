// Timeline of "La balle cabossée": shots timed to the voice (shorts/golf/voice/words.json), cameras, kicks, lens.
// The presenter plays the young man; Lord Pemberton is the club champion. The last shot runs straight into the first
// (the voice ends on "Et c'est pour ça que…" and the video starts again on "Il a frappé…"): shot 19 is the hook's
// walk to the table, a moment earlier, with the same tracking camera.
// Sets far apart in one scene:
//   COURSE  the golf course: tee + the hook's table, the clubhouse terrace, the lake (200 m), the green and its flag,
//           the manor on its hill, the practice range
//   UNDER   the bottom of the lake: thousands of lost balls
//   BARN    his barn at night (outside and in): the stump, the candle, the little hammer
//   STUDIO  a plain backdrop: the air-flow diagram, the modern ball
export const FPS = 30;
export const TOTAL = 2510;
export const D0 = 0;
export type V3 = [number, number, number];

export const COURSE: V3 = [0, 0, 0];
export const UNDER: V3 = [2000, 0, 0];
export const BARN: V3 = [2200, 0, 0];
export const STUDIO: V3 = [2400, 0, 0];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------- word times (s) ----------------
export const W = {
  frappe: 0.21, fois: 3.04, parce: 3.57, lac: 5.6, englouti: 6.32, n4000: 7.04, n200: 7.84, eau: 8.68, personne: 9.25, reussi: 10.15,
  lord: 11.12, champion: 12.13, lui: 13.25, ponce: 13.58, voir: 15.86, miroir: 17.1, parce2: 17.62, lisse: 19.58, loin: 20.36,
  alors: 20.88, sort: 21.89, cabossee: 22.48, rire: 24.16, noix: 25.64, mais: 26.3, parie: 27.01, salaire: 27.65, contre: 28.7, manoir: 29.25,
  secret: 30.9, hasard: 32.44, vieilles: 33.16, abimees: 34.41, neuves: 36.35, soir: 37.29, grange: 39.86, bougie: 41.22, pose: 41.85,
  souche: 42.86, marteau: 44.23, tape: 44.81, nuit: 45.5, lever: 46.16, n368: 47.96, plus: 49.56, grand: 50.16, tire: 51.45, monte: 53.53,
  ralentit: 54.13, plonge: 55.12, lac2: 56.16, tour: 56.85, frappe2: 58.19, file: 60.24, file3: 61.51, lisse2: 62.59, poche: 64.22,
  ancre: 66.03, creux: 66.57, coller: 67.46, arriere: 68.9, minuscule: 70.52, deuxFois: 71.36, frein: 72.1, passe: 73.13, rebondit: 73.88,
  green: 74.72, tombe: 75.29, trou: 76.32, pemberton3: 76.88, cles: 77.99, depuis: 79.07, monde: 80.65, creux2: 82.27, cestPour: 82.6,
};

// ---------------- shots ----------------
export type Light = "day" | "memory" | "night" | "barn" | "under" | "studio";
export type SetId = "course" | "under" | "barnOut" | "barnIn" | "studio";
export type ShotDef = { id: number; a: number; b: number; light: Light; set: SetId; tau: (t: number) => number };
const S = (id: number, a: number, b: number, set: SetId, light: Light): ShotDef => ({ id, a, b, set, light, tau: (t) => t });
export const F = (t: number) => Math.round(t * FPS);
export const SHOTS: ShotDef[] = [
  S(1, 0, F(3.5), "course", "day"), // the hook: to the table, the hammer, 368 dents
  S(2, F(3.5), F(6.55), "course", "day"), // crane up: the lake, 200 m, the far green; dive at the water
  S(3, F(6.55), F(7.75), "under", "under"), // the bottom: thousands of balls, one sinks with its "4000" tag
  S(4, F(7.75), F(10.7), "course", "day"), // from above: "200 m" across the water; splash, splash, splash
  S(5, F(10.7), F(13.2), "course", "day"), // Lord Pemberton, champion of the club
  S(6, F(13.2), F(17.5), "course", "day"), // he polishes his ball to a mirror
  S(7, F(17.5), F(20.8), "course", "day"), // rule n° 1 on the clubhouse board, the club nods
  S(8, F(20.8), F(26.2), "course", "day"), // the dented ball: the club laughs; a squirrel takes it for a nut
  S(9, F(26.2), F(30.6), "course", "day"), // the bet: a year's wages against the manor
  S(10, F(30.6), F(36.8), "course", "memory"), // his secret: the old battered balls go further
  S(11, F(36.8), F(40.3), "barnOut", "night"), // the night before: he shuts himself in his barn
  S(12, F(40.3), F(50.0), "barnIn", "barn"), // candle, stump, little hammer; all night; dawn: 368
  S(13, F(50.0), F(56.7), "course", "day"), // the duel: Pemberton's mirror ball climbs, slows, plunges
  S(14, F(56.7), F(62.2), "course", "day"), // his turn: the dented ball flies on and on
  S(15, F(62.2), F(72.6), "studio", "studio"), // why: the pocket of air, the anchor; the dents; half the drag
  S(16, F(72.6), F(76.7), "course", "day"), // over the lake, onto the green, into the hole
  S(17, F(76.7), F(79.0), "course", "day"), // Pemberton hands over the keys of his manor
  S(18, F(79.0), F(82.45), "studio", "studio"), // ever since: every golf ball has dents
  S(19, F(82.45), TOTAL, "course", "day"), // "c'est pour ça que…": he strolls to the table with a new ball -> shot 1
];
export const XFADE: Record<number, number> = {};
export const FLASH_AT = -100;
export const shotById = (id: number) => SHOTS.find((s) => s.id === id)!;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const layersAt = (f: number): { id: number; alpha: number }[] => [{ id: shotAt(f).id, alpha: 1 }];
export const EXTERIOR: SetId[] = ["course", "barnOut"];

// ---------------- the hook and its loop ----------------
/** hook time: shot 1 runs tau 0..3.5; shot 19 is the same walk a moment earlier (tau -1.22..0) */
export const hookTau = (id: number, t: number) => (id === 19 ? t - TOTAL / FPS : t);
export const TABLE: V3 = at(COURSE, 3.2, 0, 3.0); // the hook's garden table (top at .75)
export const BALL_ON_TABLE: V3 = [TABLE[0] - 0.05, 0.8, TABLE[2] + 0.12];
/** where he stands during the hook (walks in from the clubhouse side until tau .85, then stands behind the table) */
export const hookHost = (tau: number): V3 => {
  const A: V3 = at(COURSE, 6.4, 0, 4.4), B: V3 = [TABLE[0], 0, TABLE[2] - 0.55];
  return lerpV(A, B, clamp01((tau + 1.3) / 2.1));
};
/** the hammer in the hook: five big blows in the macro close-ups (each one leaves a dent where it lands, and he turns the
 *  ball a little between them), then a frenzy of quick blows in the wide shot until the ball is covered */
export const BLOWS = [1.05, 1.37, 1.69, 2.01, 2.33];
export const HITS = [...BLOWS, ...Array.from({ length: 7 }, (_, i) => 2.6 + i * 0.1333)];
/** 0 = raised, 1 = on the ball: held on the ball a moment, raised again, then the strike speeds up into the next blow */
export const hammerAt = (tau: number) => {
  if (tau < 0.95 || tau > HITS[HITS.length - 1] + 0.3) return 0;
  const i = HITS.findIndex((h) => h > tau), prev = i === -1 ? HITS[HITS.length - 1] : i > 0 ? HITS[i - 1] : -1, next = i === -1 ? 99 : HITS[i];
  const gap = Math.min(next - prev, 0.32), sd = Math.min(0.08, gap * 0.45);
  if (tau >= next - sd) return ((tau - (next - sd)) / sd) ** 2;
  if (prev < 0) return 0;
  const s = tau - prev;
  return s < 0.04 ? 1 : 1 - smooth((s - 0.04) / Math.max(0.03, Math.min(0.14, gap - sd - 0.04)));
};
/** the ball squashes under a big blow and springs back (1 = flattest) */
export const squashAt = (tau: number) => {
  const h = [...BLOWS].reverse().find((b) => b <= tau);
  if (h === undefined || tau - h > 0.2) return 0;
  return Math.exp(-(tau - h) * 30) * Math.cos((tau - h) * 60);
};
/** where each big blow lands on the ball (longitude of a dent on its equator) and the ball's turn in between */
// the ball rolls toward the camera between blows (the macro camera is on the +x side, then on the -x side after the cut)
export const BLOW_LON = [0, -1.1, -0.45, 0.6, 1.25];
export const hookSpin = (tau: number) => {
  if (tau < BLOWS[0]) return BLOW_LON[0];
  for (let k = 0; k < BLOWS.length - 1; k++) if (tau < BLOWS[k + 1]) return BLOW_LON[k] + (BLOW_LON[k + 1] - BLOW_LON[k]) * smooth((tau - BLOWS[k] - 0.07) / 0.16);
  return BLOW_LON[BLOWS.length - 1] + (tau - BLOWS[BLOWS.length - 1]) * 3;
};
/** dents on the ball in the hook: one per big blow, then the frenzy covers it (368) */
export const dentsAt = (tau: number) => {
  const big = BLOWS.filter((b) => b <= tau).length, quick = HITS.slice(BLOWS.length).filter((h) => h <= tau).length;
  return quick ? Math.round(big + (368 - big) * (quick / (HITS.length - BLOWS.length))) : big;
};
/** in the barn: one blow every .25 s through the night (time-lapse) */
export const barnHammerAt = (t: number) => {
  const ph = (((t - 44.7) / 0.25) % 1 + 1) % 1;
  return ph < 0.16 ? 1 : ph < 0.6 ? 1 - smooth((ph - 0.16) / 0.44) : ((ph - 0.6) / 0.4) ** 2;
};
/** in the barn, the counter runs all night */
export const barnDents = (t: number) => Math.round(368 * clamp01((t - 44.7) / (47.9 - 44.7)));

// ---------------- the lake and the balls ----------------
export const TEE: V3 = at(COURSE, 0, 0, 0);
export const LAKE = { cz: -52, rx: 30, rz: 37 }; // ellipse, water from z -15 to -89 (shorter than "200 m": it reads better)
export const GREEN: V3 = at(COURSE, 0, 0, -100);
export const HOLE: V3 = at(COURSE, 0.8, 0, -101.5);
export const MANOR: V3 = at(COURSE, -62, 0, -118);
const BR = 0.06; // golf ball radius (cartoon size)
export const BALL_R = BR;
/** Pemberton's ball: struck at "tire", climbs, slows, plunges into the lake ~95 m out */
export const pembBall = (t: number): { p: V3; inWater: boolean } => {
  const u = clamp01((t - 51.5) / (55.95 - 51.5));
  const z = -44 * (1 - (1 - u) ** 1.8), y = BR + 20 * Math.sin(Math.PI * Math.min(1, u * 1.05)) * (u > 0.7 ? 1 - ((u - 0.7) / 0.3) ** 2 * 0.2 : 1);
  return { p: [TEE[0] + 1.5 * u, u >= 1 ? -2 : Math.max(BR, y), TEE[2] + z], inWater: u >= 1 };
};
/** his ball: struck at "frappe"; the flight is split by the diagram (s 0..0.5 before, 0.5..1 after), then a bounce and
 *  a roll into the hole */
export const heroBall = (t: number): V3 => {
  const G = 0.045, land: V3 = [HOLE[0] - 0.6, BR + G, HOLE[2] + 3.6]; // G: the green's top
  let s: number;
  if (t < 58.2) return [TEE[0], BR, TEE[2]];
  if (t < 62.2) s = 0.5 * clamp01((t - 58.2) / 4.0);
  else if (t < 72.6) s = 0.5;
  else s = 0.5 + 0.5 * clamp01((t - 72.6) / (74.39 - 72.6));
  if (t < 74.39) return [lerp(TEE[0], land[0], s), BR + 24 * Math.sin(Math.PI * s), lerp(TEE[2], land[2], s)];
  if (t < 74.95) { const k = (t - 74.39) / 0.56; return [lerp(land[0], land[0] + 0.3, k), BR + G + 1.2 * Math.sin(Math.PI * k), lerp(land[2], land[2] - 1.6, k)]; }
  const k = smooth((t - 74.95) / (76.25 - 74.95)), r0: V3 = [land[0] + 0.3, BR + G, land[2] - 1.6];
  const p = lerpV(r0, [HOLE[0], BR + G, HOLE[2]], k);
  if (t >= 76.25) p[1] = BR + G - 0.14 * clamp01((t - 76.25) / 0.12);
  return p;
};
/** the ball sinking with its "4000" tag (underwater set) */
export const sinkBall = (t: number): V3 => { const k = clamp01((t - 6.55) / (7.12 - 6.55)); return at(UNDER, 0.2, lerp(5.5, BR, 1 - (1 - k) ** 1.6), -1.2); };
/** the memory: the old ball lands by the 180 m post, the new one by the 120 m post (practice range, along -z) */
export const RANGE: V3 = at(COURSE, 60, 0, 10);
export const memBall = (old: boolean, t: number): V3 | null => {
  const t0 = old ? 31.7 : 33.5, t1 = old ? 34.6 : 35.6, d = old ? 180 : 120;
  if (t < t0) return null;
  const k = clamp01((t - t0) / (t1 - t0));
  return [RANGE[0] + (old ? -1.5 : 1.5) * k, BR + (old ? 30 : 16) * Math.sin(Math.PI * k), RANGE[2] - d * k];
};

/** world brightness and colour (the barn: candle by night, dawn at "lever") */
export const dimAt = (id: number, t: number) => (id === 12 && t < W.bougie - 0.05 ? 0.35 : 1);
export const tintAt = (id: number, t: number): { lit: V3; shade: V3 } => {
  if (id !== 12) return { lit: [1, 1, 1], shade: [1, 1, 1] };
  const dawn = smooth((t - W.lever + 0.3) / 0.8);
  return { lit: [1 + 0.15 * dawn, 1 + 0.25 * dawn, 1 + 0.45 * dawn], shade: [1 + 1.4 * dawn, 1 + 1.6 * dawn, 1 + 1.9 * dawn] };
};

// ---------------- camera ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type Shot = Partial<Cam> & { pos: V3; look: V3 };
/** track: during this glide the cards keep turning to the moving camera */
type Key = { f: number; dur?: number; cut?: boolean; track?: boolean; s: (f: number) => Shot };
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };
const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.map((v, i) => v + (b.pos[i] - v) * k) as V3, look: a.look.map((v, i) => v + (b.look[i] - v) * k) as V3,
  fov: a.fov + (b.fov - a.fov) * k, roll: a.roll + (b.roll - a.roll) * k,
});
const full = (c: Shot): Cam => ({ fov: 40, roll: 0, ...c });
const run = (keys: Key[], f: number) => {
  let cur = full(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? full(k.s(f)) : mixCam(cur, full(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};
const T = (f: number) => f / FPS;
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 35) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) for (let i = 0; i < Math.min(x, n); i++) s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): Shot =>
  ({ pos: [look[0] + (pos[0] - look[0]) * k, look[1] + (pos[1] - look[1]) * k, look[2] + (pos[2] - look[2]) * k], look, ...rest });
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
/** orbit around c: radius r, height h, angle a (rad, 0 = +z side) */
const orbit = (c: V3, r: number, h: number, a: number): V3 => [c[0] + Math.sin(a) * r, c[1] + h, c[2] + Math.cos(a) * r];

// where people stand. The terrace: in front of the clubhouse (x 7..15, z -3..6)
export const SPOT = {
  pembTerrace: at(COURSE, 9.6, 0, 1.4), pembTable: at(COURSE, 10.3, 0, 0.2), terraceTable: at(COURSE, 10.0, 0, -0.5),
  heroTerrace: at(COURSE, 8.6, 0, -0.1), board: at(COURSE, 11.2, 2.5, -2.93),
  heroTee: at(COURSE, 0.0, 0, 0.28), pembTee: at(COURSE, 0.0, 0, 0.28), heroRange: at(COURSE, 60.55, 0, 10.35),
  heroGreen: at(COURSE, 1.38, 0, -100.6), pembGreen: at(COURSE, 0.22, 0, -100.5),
  barnDoor: at(BARN, 0, 0, 2.6), stump: at(BARN, 0.0, 0, -1.4), heroStump: at(BARN, 0.05, 0, -2.0),
};

// shot 1 + 19: the walk (tracking, low and close), the ball set down (orbit), the blows (macro orbit), him hammering
const S1a = (f: number) => {
  const tau = hookTau(f >= F(82.45) ? 19 : 1, T(f)), h = hookHost(tau);
  return { pos: add(h, [1.25, 1.35, 1.65]), look: add(h, [-0.35, 1.25, -0.5]), fov: 50, roll: -0.05 };
};
const S1b = (f: number) => { const a = 0.6 + (T(f) - 0.85) * 1.6; return { pos: orbit(BALL_ON_TABLE, 0.55, 0.22, a), look: add(BALL_ON_TABLE, [0, 0.02, 0]), fov: 46, roll: 0.06 }; };
const S1c = (f: number) => { const a = -0.5 - (T(f) - 1.45) * 1.1; return { pos: orbit(BALL_ON_TABLE, 0.46, 0.17, a), look: add(BALL_ON_TABLE, [0, 0.06, 0]), fov: 42, roll: -0.08 }; };
const S1d = (f: number) => dolly(add(TABLE, [0.55, 1.35, 2.3]), add(TABLE, [-0.05, 1.05, -0.4]), pushK(f, F(2.45), 0.004, 0.008, 25), { fov: 46, roll: 0.05 });
// shot 2: crane up from behind him to the whole lake; then dive at the water
const S2a = (f: number) => ({ pos: add(TABLE, [0.4, 1.6, 2.4]), look: add(TEE, [0, 1.5, -30]), fov: 50 });
const S2b = (f: number) => ({ pos: at(COURSE, 5, 24, 18 - (T(f) - 3.7) * 1.5), look: at(COURSE, 0, 0, -62), fov: 56 });
const S2c = () => ({ pos: at(COURSE, 0, 1.4, -40), look: at(COURSE, 0, -4, -46), fov: 70 });
// shot 3: under the water, sinking down with the tagged ball
const S3 = (f: number) => { const b = sinkBall(T(f)); return { pos: at(UNDER, 1.2, Math.max(0.9, b[1] + 0.4), 1.4), look: [b[0], Math.max(0.15, b[1] - 0.3), b[2]] as V3, fov: 54 }; };
// shot 4: high above, the dimension line; the splashes
const S4 = (f: number) => dolly(at(COURSE, 20, 44, -6), at(COURSE, 0, 0, -54), pushK(f, F(7.75), 0.0012), { fov: 60 });
// shots 5-9: the terrace
const S5 = (f: number) => dolly(at(COURSE, 8.2, 1.2, 4.9), at(COURSE, 9.7, 1.55, 1.2), pushK(f, F(10.7), 0.0025, 0.006, 25), { fov: 48 });
const S6a = (f: number) => dolly(at(COURSE, 9.2, 1.45, 3.3), at(COURSE, 10.2, 1.3, 0.3), pushK(f, F(13.2), 0.003), { fov: 44 });
const S6b = (f: number) => dolly(at(COURSE, 10.2, 1.32, 1.35), at(COURSE, 10.2, 1.32, 0.6), pushK(f, F(15.75), 0.004, 0.008, 25), { fov: 40 });
const S7 = (f: number) => dolly(at(COURSE, 10.6, 1.55, 3.0), at(COURSE, 11.1, 1.85, -2.9), pushK(f, F(17.5), 0.0025, 0.006, 25), { fov: 50 });
const S8a = (f: number) => dolly(at(COURSE, 8.2, 1.6, 5.0), at(COURSE, 9.5, 1.45, -0.2), pushK(f, F(20.8), 0.002), { fov: 54 });
const S9a = (f: number) => dolly(at(COURSE, 11.4, 1.75, 5.4), at(COURSE, 9.62, 1.12, -0.2), pushK(f, F(26.2), 0.0022, 0.005, 25), { fov: 50 }); // 3D cast: a little wider
const S9b = (f: number) => dolly(at(COURSE, -38, 8, -78), add(MANOR, [0, 13, 0]), pushK(f, F(29.1), 0.002, 0.006, 25), { fov: 46 });
// shot 10: the memory (practice range): him swinging, then the two balls flying down the range
const S10a = (f: number) => dolly(add(SPOT.heroRange, [1.6, 1.3, 2.6]), add(SPOT.heroRange, [-0.1, 1.0, -0.3]), pushK(f, F(30.6), 0.0025), { fov: 50 });
const S10b = (f: number) => ({ pos: add(RANGE, [10, 14, -30]), look: add(RANGE, [0, 6, -140]), fov: 56 });
// shot 11: the barn at night
const S11 = (f: number) => dolly(at(BARN, 3.0, 1.7, 9.0), at(BARN, 0.3, 1.8, 2.0), pushK(f, F(36.8), 0.0025), { fov: 52 });
// shot 12: inside: candle and stump; the blows by the hour; dawn
const S12a = (f: number) => dolly(at(BARN, 0.9, 1.4, 1.2), add(SPOT.stump, [-0.1, 0.9, -0.3]), pushK(f, F(40.3), 0.0025, 0.005, 25), { fov: 48 });
const S12b = (f: number) => { const a = 0.4 - (T(f) - 44.6) * 0.25; return { pos: orbit(add(SPOT.stump, [0, 0.62, 0]), 0.42, 0.14, a), look: add(SPOT.stump, [0, 0.64, 0]), fov: 42 }; };
const S12c = (f: number) => dolly(at(BARN, 0.5, 1.5, 0.6), add(SPOT.heroStump, [0, 1.4, 0]), pushK(f, F(47.6), 0.003, 0.007, 25), { fov: 46 });
// shot 13: the duel: the crowd along the lake; Pemberton's swing; his ball's flight
const S13a = (f: number) => dolly(at(COURSE, 7, 2.2, 9), at(COURSE, -1, 1.2, -6), pushK(f, F(50.0), 0.002), { fov: 52 });
const S13b = (f: number) => dolly(add(SPOT.pembTee, [1.7, 1.35, 2.4]), add(SPOT.pembTee, [-0.1, 1.0, -0.2]), pushK(f, F(51.0), 0.003, 0.007, 25), { fov: 46 });
const follow = (p: V3, back: number, side: number, up: number, ahead = 6): Shot => ({ pos: [p[0] + side, p[1] + up, p[2] + back], look: [p[0] - side * 0.25, p[1] + 0.15, p[2] - ahead * 0.3], fov: 54 });
const S13c = (f: number) => {
  const t = T(f), b = pembBall(Math.min(t, 55.9)).p;
  if (t < 55.1) return follow(b, 3.4, 1.4, 0.8, 4);
  const k = smooth((t - 55.1) / 0.6), w = pembBall(55.94).p; // the camera stops at the edge; the ball plunges
  const f0 = follow(b, 3.4, 1.4, 0.8, 4); // glide on from the follow framing, no jump
  return { pos: lerpV(f0.pos, [w[0] + 5, 5, w[2] + 13], k), look: lerpV(f0.look, [w[0], 0, w[2]], k), fov: 54 };
};
// shot 14: his turn
const S14a = (f: number) => dolly(add(SPOT.heroTee, [1.7, 1.35, 2.4]), add(SPOT.heroTee, [-0.1, 1.05, -0.2]), pushK(f, F(56.7), 0.003, 0.007, 25), { fov: 46 });
const S14b = (f: number) => { const b = heroBall(T(f)); return follow(b, 3.2, 1.2, 0.7, 6); };
// shot 15: the diagram (a flat card in the studio)
const S15 = (f: number) => dolly(at(STUDIO, 0, 1.6, 2.95), at(STUDIO, 0, 1.6, 0), pushK(f, F(62.2), 0.0004), { fov: 40 });
// shot 16: the end of the flight, the bounce, the roll into the hole
const S16a = (f: number) => { const b = heroBall(T(f)); return follow(b, 3.4, -1.4, 0.9, 6); };
const S16b = (f: number) => dolly(add(HOLE, [0.7, 0.55, 3.6]), add(HOLE, [-0.15, 0.05, 0.9]), pushK(f, F(74.95), 0.003, 0.006, 25), { fov: 46 });
// shot 17: the keys
const S17 = (f: number) => dolly(at(COURSE, 0.8, 1.5, -95.4), at(COURSE, 0.8, 1.3, -100.6), pushK(f, F(76.7), 0.002, 0.005, 25), { fov: 54 });
// shot 18: a modern ball turning, balls raining past
const S18 = (f: number) => { const a = (T(f) - 79) * 0.3 - 0.4; return { pos: orbit(at(STUDIO, 0, 1.6, -0.5), 2.3, 0.2, a), look: at(STUDIO, 0, 1.55, -0.5), fov: 46 }; };

const CAMS: Record<number, Key[]> = {
  1: [{ f: 0, s: S1a }, { f: F(0.85), cut: true, s: S1b }, { f: F(1.45), cut: true, s: S1c }, { f: F(2.45), cut: true, s: S1d }],
  2: [{ f: F(3.5), s: S2a }, { f: F(3.7), dur: 50, s: S2b }, { f: F(5.95), dur: 18, s: S2c }],
  3: [{ f: F(6.55), s: S3 }], 4: [{ f: F(7.75), s: S4 }], 5: [{ f: F(10.7), s: S5 }],
  6: [{ f: F(13.2), s: S6a }, { f: F(15.75), cut: true, s: S6b }], 7: [{ f: F(17.5), s: S7 }],
  8: [{ f: F(20.8), s: S8a }], 9: [{ f: F(26.2), s: S9a }, { f: F(29.1), cut: true, s: S9b }],
  10: [{ f: F(30.6), s: S10a }, { f: F(32.6), cut: true, s: S10b }], 11: [{ f: F(36.8), s: S11 }],
  12: [{ f: F(40.3), s: S12a }, { f: F(44.6), cut: true, s: S12b }, { f: F(47.6), cut: true, s: S12c }],
  13: [{ f: F(50.0), s: S13a }, { f: F(51.0), cut: true, s: S13b }, { f: F(51.9), cut: true, s: S13c }],
  14: [{ f: F(56.7), s: S14a }, { f: F(58.6), cut: true, s: S14b }], 15: [{ f: F(62.2), s: S15 }],
  16: [{ f: F(72.6), s: S16a }, { f: F(74.95), cut: true, s: S16b }], 17: [{ f: F(76.7), s: S17 }], 18: [{ f: F(79.0), s: S18 }],
  19: [{ f: F(82.45), s: S1a }],
};
/** cards face the camera of the set-up in force; in follow / tracking shots they face the live camera */
const LIVE = new Set([1, 3, 13, 14, 16, 18, 19]);
export const keyStart = (id: number, f: number) => {
  if (LIVE.has(id)) return f;
  let k0 = CAMS[id][0].f;
  for (const k of CAMS[id]) if (f >= k.f) { if (k.cut) k0 = k.f; else if (k.track) k0 = Math.min(f, k.f + (k.dur ?? 24)); }
  return k0;
};

const KICKS: [number, number][] = [
  ...BLOWS.map((h) => [h, 0.55] as [number, number]), ...HITS.slice(BLOWS.length).filter((_, i) => i % 2 === 0).map((h) => [h, 0.3] as [number, number]),
  [W.n4000 + 0.08, 0.5], [W.rire, 0.5], [W.noix, 0.6], [W.parie, 0.6], [W.n368, 0.7], [W.tire, 0.6], [55.97, 0.8], [W.frappe2, 0.8],
  [W.deuxFois, 0.5], [W.trou, 0.9], [W.cles, 0.5],
];
export const kickAt = (t: number) => {
  let a = 0;
  for (const [t0, g] of KICKS) {
    const n = Math.floor((t - t0) * FPS + 1e-6);
    if (n >= 0 && n < 7) a += g * (n % 2 ? -1 : 1) * (1 - n / 7) ** 1.5;
  }
  return a;
};
export const camAt = (id: number, f: number): Cam => {
  const c = run(CAMS[id], f), a = id === 19 ? 0 : kickAt(T(f));
  if (!a) return c;
  const d: V3 = [c.look[0] - c.pos[0], c.look[1] - c.pos[1], c.look[2] - c.pos[2]];
  const L = Math.hypot(...d), h = Math.hypot(d[0], d[2]) || 1;
  const m = (3 / 640) * Math.tan((c.fov * Math.PI) / 360) * L * a;
  return { ...c, look: [c.look[0] - (d[2] / h) * m, c.look[1] + 0.6 * m, c.look[2] + (d[0] / h) * m], roll: c.roll + a * 0.004 };
};

// ---------------- lens ----------------
export type Dof = { f: number; dur?: number; cInf: number; focus?: (f: number) => V3 };
const eyesOf = (p: V3, h = 1.45) => (): V3 => [p[0], p[1] + h, p[2]];
export const DOF: Dof[] = [
  { f: 0, cInf: 9, focus: (f) => add(hookHost(hookTau(1, T(f))), [0, 1.45, 0]) },
  { f: F(0.85), cInf: 14, focus: () => BALL_ON_TABLE },
  { f: F(2.45), cInf: 10, focus: eyesOf([TABLE[0], 0, TABLE[2] - 0.55]) },
  { f: F(3.5), cInf: 6, focus: () => at(COURSE, 0, 1, -30) },
  { f: F(3.7), dur: 30, cInf: 0 },
  { f: F(6.55), cInf: 8, focus: (f) => sinkBall(T(f)) },
  { f: F(7.75), cInf: 0 },
  { f: F(10.7), cInf: 9, focus: eyesOf(SPOT.pembTerrace) },
  { f: F(13.2), cInf: 10, focus: eyesOf(SPOT.pembTable) },
  { f: F(15.75), cInf: 14, focus: () => at(COURSE, 10.2, 1.32, 0.6) },
  { f: F(17.5), cInf: 7, focus: () => SPOT.board },
  { f: F(20.8), cInf: 7, focus: eyesOf(SPOT.heroTerrace) },
  { f: F(26.2), cInf: 10, focus: () => at(COURSE, 10.0, 0.85, -0.5) },
  { f: F(29.1), cInf: 0 },
  { f: F(30.6), cInf: 8, focus: eyesOf(SPOT.heroRange) },
  { f: F(32.6), cInf: 0 },
  { f: F(36.8), cInf: 4, focus: () => SPOT.barnDoor },
  { f: F(40.3), cInf: 9, focus: eyesOf(SPOT.heroStump, 1.2) },
  { f: F(44.6), cInf: 15, focus: () => add(SPOT.stump, [0, 0.62, 0]) },
  { f: F(47.6), cInf: 11, focus: eyesOf(SPOT.heroStump) },
  { f: F(50.0), cInf: 4, focus: eyesOf(SPOT.pembTee) },
  { f: F(51.0), cInf: 9, focus: eyesOf(SPOT.pembTee) },
  { f: F(51.9), cInf: 6, focus: (f) => pembBall(Math.min(T(f), 55.9)).p },
  { f: F(56.7), cInf: 9, focus: eyesOf(SPOT.heroTee) },
  { f: F(58.6), cInf: 6, focus: (f) => heroBall(T(f)) },
  { f: F(62.2), cInf: 0 },
  { f: F(72.6), cInf: 6, focus: (f) => heroBall(T(f)) },
  { f: F(74.95), cInf: 12, focus: () => HOLE },
  { f: F(76.7), cInf: 9, focus: eyesOf(SPOT.heroGreen) },
  { f: F(79.0), cInf: 6, focus: () => at(STUDIO, 0, 1.6, -0.5) },
  { f: F(82.45), cInf: 9, focus: (f) => add(hookHost(hookTau(19, T(f))), [0, 1.45, 0]) },
];
export const dofAt = (f: number) => {
  let i = 0; while (i + 1 < DOF.length && f >= DOF[i + 1].f) i++;
  const d = DOF[i], p = DOF[Math.max(0, i - 1)];
  const k = d.dur ? Math.min(1, (f - d.f) / d.dur) : 1;
  return { cInf: p.cInf + (d.cInf - p.cInf) * k, focus: d.focus };
};
