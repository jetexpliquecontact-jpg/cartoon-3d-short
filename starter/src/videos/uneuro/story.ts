// Timeline of « L'homme qui volait un euro » (breakdown: shorts/uneuro/SCRIPT.md). EVERYTHING is anchored to the
// words of shorts/uneuro/voice/words.json: `ws(sec)` = the start of the word said nearest to `sec`. The film is a LOOP: the last shot ends
// on the bank's front, the framing of frame 0. Shot ids = 10 x the number of the breakdown + the view (11 = shot 1, second view).
import WORDS from "../../../shorts/uneuro/voice/words.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type Wd = { w: string; s: number; e: number; p?: string };
export const WS = WORDS as Wd[];
export const ws = (sec: number) => { let b = WS[0]; for (const x of WS) if (Math.abs(x.s - sec) < Math.abs(b.s - sec)) b = x; if (Math.abs(b.s - sec) > 0.35) throw new Error(`uneuro: no word near ${sec}`); return b.s; };
export const F = (t: number) => Math.round(t * FPS);
export const TOTAL = F(138.08), END = TOTAL / FPS;

// ---------------- helpers
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
export const keyed = (t: number, K: [number, number][]) => { let v = K[0][1]; for (let i = 0; i + 1 < K.length; i++) if (t >= K[i][0]) v = lerp(K[i][1], K[i + 1][1], smooth((t - K[i][0]) / (K[i + 1][0] - K[i][0]))); return v; };
/** a point of a thing turned by yaw and standing at p */
export const loc = (p: V3, yaw: number, x: number, y: number, z: number): V3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c]; };

// ---------------- the sets, far apart in one scene (st street, va vault, of office, sc screens, ha hall, ga garage)
export type SetId = "st" | "va" | "of" | "sc" | "ha" | "ga";
export const O: Record<SetId, V3> = { st: [0, 0, 0], va: [300, 0, 0], of: [600, 0, 0], sc: [900, 0, 0], ha: [1200, 0, 0], ga: [1500, 0, 0] };
const mkO = (k: SetId) => (x: number, y: number, z: number) => at(O[k], x, y, z);
export const va = mkO("va"), of = mkO("of"), sc = mkO("sc"), ha = mkO("ha"), ga = mkO("ga");
/** the saucer's place on the shelf of the vault; the top of the desk; the bench */
export const SH: V3 = va(0, 1.01, -1.6), DK: V3 = of(0, 0.82, -0.95), BN: V3 = ga(0, 0.94, -1.95);
/** the ground of the bank's front: the landing, five steps, the pavement */
export const stepY = (z: number) => (z < 1.94 ? 0.9 : z > 3.3 ? 0 : 0.9 - 0.18 * Math.floor((z - 1.6) / 0.34));

// ---------------- shots: [id, start (s), set, light]
export type Light = "gold" | "rain" | "snow" | "night" | "wind" | "day" | "vault" | "vnight" | "vgold" | "cctv" | "office" | "screen" | "hall" | "bench" | "ante" | "heist" | "hnight" | "onight" | "sun";
export type ShotDef = { id: number; a: number; b: number; set: SetId; light: Light };
const L = 0.06;
const START: [number, number, SetId, Light][] = [
  [10, 0, "st", "gold"], [11, 0.8, "st", "rain"], [12, ws(1.65) - L, "st", "snow"], [20, ws(2.41) - L, "st", "night"], [21, 3.16, "st", "wind"], [22, 3.93, "st", "sun"],
  [30, ws(4.69) - L, "va", "ante"], [31, ws(6.29) + 0.35, "va", "heist"], [40, ws(8.57) - L, "va", "heist"], [50, ws(10.81) - L, "va", "heist"], [51, 12.1, "va", "heist"], [60, ws(13.27) - L, "st", "night"],
  [70, ws(14.4) - L, "of", "office"], [80, ws(16.52) - L, "of", "office"], [90, ws(19.64) - L, "ha", "hnight"], [91, ws(21.82) - 0.1, "va", "vnight"], [100, ws(22.73) - L, "va", "vault"], [101, 24.62, "va", "vault"],
  [110, ws(25.64) - L, "va", "vault"], [111, 27.2, "of", "onight"], [120, ws(28.79) - L, "of", "office"], [121, ws(30.47) - L, "of", "office"], [130, ws(31.79) - L, "va", "vault"], [131, ws(33.65) - 0.1, "va", "ante"], [132, ws(34.18) + 0.25, "va", "vault"],
  [140, ws(36.05) - L, "va", "vault"], [141, ws(37.71) - L, "va", "vault"], [142, ws(39.57) - L, "va", "vault"], [150, ws(40.51) - L, "of", "office"], [151, ws(42.69) - L, "of", "office"],
  [160, ws(45.67) - L, "va", "ante"], [161, ws(47.11) - L, "va", "vault"], [162, ws(48.29) - L, "va", "vault"], [163, ws(49.51) - L, "va", "ante"], [170, ws(51.16) - L, "va", "vault"],
  [180, ws(53.92) - L, "sc", "screen"], [181, ws(55.74) - L, "va", "cctv"], [182, ws(59.06) - 0.1, "va", "cctv"], [190, ws(60.01) - 0.1, "va", "cctv"], [191, ws(61.77) - L, "sc", "screen"],
  [200, ws(63.39) - L, "of", "office"], [201, ws(65.31) - L, "of", "office"], [210, ws(67.06) - L, "va", "vnight"], [211, ws(67.76) - L, "va", "vault"], [212, ws(68.86) - L, "of", "office"], [220, ws(70.09) - L, "va", "vault"],
  [230, ws(71.8) - L, "of", "office"], [231, ws(73.75) - L, "of", "office"], [232, 74.72, "of", "office"], [240, ws(75.93) - L, "va", "vnight"], [241, ws(76.73) - L, "of", "office"], [242, 77.75, "va", "vault"],
  [250, ws(78.64) - L, "va", "ante"], [251, ws(81.46) - 0.15, "va", "vault"], [260, ws(83.15) - L, "va", "vault"], [261, 85.85, "va", "vault"], [270, ws(88.81) - L, "of", "office"], [271, ws(90.81) - L, "va", "vnight"], [272, ws(92.98) - 0.55, "va", "vnight"],
  [280, ws(93.67) - L, "ha", "hall"], [281, ws(95.6) - 0.1, "ha", "hall"], [290, ws(96.43) - L, "ha", "hall"], [291, ws(98.93) + 0.25, "st", "day"], [300, ws(100.79) - L, "va", "ante"], [301, ws(103.28) - 0.35, "va", "ante"], [310, ws(106.29) - L, "of", "office"],
  [320, ws(108.87) - L, "va", "ante"], [321, ws(110.97) - 0.3, "va", "vgold"], [322, ws(112.2) - L, "va", "vault"], [330, ws(113.52) - L, "va", "vault"], [331, ws(116.38) - 0.3, "va", "vault"], [340, ws(119.95) - L, "va", "vault"], [341, ws(122.98) - 0.35, "va", "vault"],
  [350, ws(123.37) - L, "ga", "bench"], [351, ws(125.13) - 0.12, "ga", "bench"], [360, ws(127.3) - L, "va", "vault"], [361, ws(129.75) - 0.05, "va", "vault"], [370, ws(131.96) - L, "ga", "bench"], [371, ws(133.8) - L, "ga", "bench"], [380, ws(135.74) - L, "st", "gold"],
];
export const SHOTS: ShotDef[] = START.map(([id, t, set, light], i) => ({ id, a: i ? F(t) : 0, b: i + 1 < START.length ? F(START[i + 1][1]) : TOTAL, set, light }));
SHOTS.forEach((s) => { if (s.b <= s.a) throw new Error(`uneuro: shot ${s.id} is empty (${s.a}..${s.b})`); });
export const shotById = (id: number) => SHOTS.find((s) => s.id === id)!;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const A = (id: number) => shotById(id).a / FPS;
export const E = (id: number) => shotById(id).b / FPS;

// ---------------- key moments (s)
export const T = {
  open: A(30) + 0.15, kick: ws(9.81) + 0.05, pick: ws(12.31) - 0.65, off: A(60) + 0.12, shut0: A(60) + 0.22, laugh: ws(15.99) - 0.15, price: ws(17.88), take2: ws(22.53) - 0.35, letter: ws(23.74), fade: ws(25.16) + 0.1,
  crush: ws(30.13) - 0.75, phone1: ws(30.97) - 0.25, flash1: ws(32.59), flash2: ws(33.65) + 0.15, book: ws(36.27) + 0.1, stop: ws(42.43) - 0.7, phone2: ws(43.37) - 0.35, screw: ws(47.8), det: ws(48.46) + 0.25, slam: ws(50.69) + 0.12, note3: ws(53.61),
  enter: ws(58.02) - 0.9, coin3: ws(59.49) - 0.12, dance: A(190), bow: E(190) - 0.42, hang: ws(63.39) + 0.35, cat: ws(66.59) - 0.35, las: ws(67.29) - 0.05, bars: ws(69.07) - 0.15, cage: ws(70.39) - 0.1, tie: ws(73.75) + 0.25,
  freeze: ws(82.81) - 0.1, wake: ws(92.98) - 0.4, gran: ws(95.6) + 0.2, push: ws(99.52), sheet: ws(103.28) - 0.1, stab: ws(108.09) - 0.02, bolts: A(320) + 0.1, giant: ws(110.97) - 0.2, flip: ws(119.95) + 0.05, drop: ws(127.05) - 0.45,
  unmask: ws(133.8) - 0.05, turn: ws(134.51) - 0.3, specs: ws(135.06) - 0.15, screw2: A(380) + 0.1, mask2: ws(136.6) - 0.15, inDoor: ws(137.04) + 0.1, close: END - 0.3,
};
/** the dance (s from its start, in beats of BEAT s): the little tune of the soundtrack plays on the same beat */
export const BEAT = 0.29;
export const SON = { BEAT };

// ---------------- cameras: [time, pos, look, fov] keys, smooth between them
type Key = [number, V3, V3, number?];
/** a camera that frames a width w (m) around c, seen from the direction az (deg, 0 = from +z, 90 = from +x), el (deg, from above) */
export const fr = (c: V3, az: number, el: number, w: number, v = 40): [V3, V3, number] => {
  const d = w / (2 * Math.tan((v * Math.PI) / 360) * (9 / 16)), A0 = (az * Math.PI) / 180, K = (el * Math.PI) / 180;
  return [[c[0] + Math.sin(A0) * Math.cos(K) * d, c[1] + Math.sin(K) * d, c[2] + Math.cos(A0) * Math.cos(K) * d], c, v];
};
/** the same framing of the bank's door in the six views, a little closer each time (n = 0..5); frame 0 = the last frame */
export const doorCam = (n: number, u = 0) => fr([0, 1.95 + 0.0 * n, 1.3], 0, 3.5, 4.3 - 0.34 * n - 0.16 * u, 40);
const keysOf = (id: number): Key[] => {
  const a = A(id), b = E(id), two = (p: [V3, V3, number], q: [V3, V3, number]): Key[] => [[a, ...p], [b, ...q]];
  switch (id) {
    case 10: case 11: case 12: case 20: case 21: { const n = [10, 11, 12, 20, 21].indexOf(id); return two(doorCam(n, 0), doorCam(n, 1)); }
    case 22: return [[a, ...doorCam(5, 0)], [a + 0.28, ...doorCam(5, 0.4)], [b, ...fr([-0.16, 2.26, 2.35], -4, 3, 0.5, 36)]];
    case 30: return [[a, va(0.9, 1.6, 10.2), va(0, 1.62, 4.5), 46], [a + 0.9, va(0.5, 1.65, 9.0), va(0, 1.6, 4), 46], [b, va(0, 1.7, 5.2), va(0, 1.45, 0), 50]];
    case 31: return [[a, va(0, 1.7, 3.7), va(0, 1.35, -3), 58], [b, va(0.15, 3.0, 1.9), va(0, 0.95, -5.5), 64]];
    case 40: return [[a, va(1.75, 1.3, 0.0), va(-1.0, 1.32, 1.95), 60], [b, va(1.75, 1.3, -1.9), va(-1.0, 1.25, 0.1), 60]];
    case 50: return two(fr(at(SH, 0, 0.1, 0), 24, 24, 0.85, 40), fr(at(SH, 0, 0.12, 0), 18, 20, 0.62, 40));
    case 51: return two(fr(va(-0.02, 1.27, -2.05), 14, 6, 1.35, 42), fr(va(-0.03, 1.27, -2.05), 9, 7, 1.7, 44));
    case 60: return two(fr([0.1, 2.1, 1.5], 20, 1, 3.3, 44), fr([0.15, 1.85, 2.1], 15, 1, 3.6, 44));
    case 70: return [[a, ...fr(at(DK, 0.0, 0.02, 0.0), 5, 68, 0.56, 40)], [a + 0.55, ...fr(at(DK, 0.0, 0.03, -0.01), 7, 64, 0.62, 40)], [a + 1.25, ...fr(of(0.02, 1.34, -1.6), 18, 5, 1.5, 41)], [b, ...fr(of(0.02, 1.38, -1.6), 14, 4, 1.25, 40)]];
    case 80: return two(fr(of(-0.03, 1.4, -1.62), -24, 3, 1.25, 38), fr(of(-0.02, 1.42, -1.62), -17, 3, 1.0, 38));
    case 90: return two([ha(-0.2, 1.0, 4.6), ha(-0.9, 1.35, -1.5), 50], [ha(0.5, 0.95, 4.2), ha(0.1, 1.3, -1.5), 49]);
    case 91: return two(fr(va(-0.05, 1.22, -1.9), -22, 12, 1.4, 42), fr(va(0, 1.2, -1.85), -15, 12, 1.15, 42));
    case 100: return two(fr(at(SH, 0.02, 0.06, 0.02), -10, 40, 0.8, 40), fr(at(SH, 0.06, 0.09, 0.02), -3, 34, 0.5, 38));
    case 101: return two(fr(va(0, 1.3, -2.1), 12, 4, 1.35, 40), fr(va(0, 1.33, -2.1), 7, 4, 1.1, 39));
    case 110: return two(fr(at(SH, 0, 0.08, 0), 20, 28, 1.05, 40), fr(at(SH, 0, 0.1, 0), 12, 24, 0.75, 40));
    case 111: return two(fr(of(0, 1.27, -1.6), -34, 6, 1.75, 42), fr(of(0, 1.31, -1.6), -27, 5, 1.35, 41));
    case 120: return two(fr(of(0, 1.32, -1.5), 22, 6, 2.0, 41), fr(of(0, 1.34, -1.5), 14, 6, 1.6, 40));
    case 121: return two(fr(of(0, 1.4, -1.55), -16, 3, 1.55, 40), fr(of(0, 1.42, -1.55), -10, 3, 1.3, 39));
    case 130: return two([va(1.5, 2.5, 3.6), va(-0.2, 0.95, -1.6), 58], [va(0.7, 2.2, 2.9), va(-0.1, 1.0, -1.8), 56]);
    case 131: return two(fr(va(-1.0, 1.5, 6.0), 38, 4, 2.3, 42), fr(va(-1.0, 1.5, 6.0), 30, 4, 2.0, 42));
    case 132: return two([va(1.35, 0.75, 1.4), va(-0.6, 1.35, -2.4), 58], [va(1.0, 0.85, 1.0), va(-0.6, 1.4, -2.4), 58]);
    case 140: return two(fr(va(-0.35, 1.2, -0.2), 14, 5, 1.9, 42), fr(va(-0.38, 1.25, -0.2), 9, 5, 1.6, 41));
    case 141: return two(fr(va(-0.42, 1.47, -0.2), 18, 2, 1.35, 39), fr(va(-0.42, 1.48, -0.2), 13, 2, 1.1, 38));
    case 142: return [[a, ...fr(va(0.4, 1.42, -0.15), -8, 4, 1.5, 44)], [b, va(0.15, 1.9, 4.9), va(0, 1.1, -1.2), 56]];
    case 150: return two([of(1.6, 1.45, 3.0), of(0.0, 1.05, -0.6), 54], [of(1.0, 1.45, 2.8), of(0.12, 1.12, -0.6), 52]);
    case 151: return two(fr(of(0.35, 1.25, 0.35), -14, 4, 1.7, 58), fr(of(0.35, 1.3, 0.35), -7, 4, 1.25, 56));
    case 160: return two([va(-0.9, 1.5, 1.6), va(0.05, 1.35, 5.0), 48], [va(-0.7, 1.5, 0.7), va(0, 1.35, 4.0), 48]);
    case 161: return two([va(0.45, 2.15, 2.75), va(-1.25, 2.02, 3.5), 52], [va(0.3, 2.2, 2.95), va(-1.22, 2.08, 3.52), 48]);
    case 162: return two([va(1.15, 1.7, 1.2), va(1.22, 1.5, 3.6), 56], [va(1.2, 1.72, 1.45), va(1.27, 1.55, 3.6), 54]);
    case 163: return two([va(0.4, 1.6, 10.8), va(0, 1.3, 4.6), 66], [va(0.15, 1.6, 10.4), va(0, 1.32, 4.6), 63]);
    case 170: return [[a, va(0.55, 1.6, 1.9), va(0, 1.2, -2), 50], [ws(52.63), ...fr(at(SH, 0, 0.28, -0.3), 14, 8, 1.7, 44)], [b, ...fr(at(SH, 0.04, 0.1, 0), 5, 16, 0.62, 40)]];
    case 180: return two([sc(1.35, 1.55, 2.4), sc(-0.1, 1.45, -1.2), 54], [sc(0.75, 1.6, 1.9), sc(0, 1.55, -1.6), 52]);
    case 181: return two([va(2.2, 3.35, -1.1), va(-0.1, 1.05, 2.6), 58], [va(2.2, 3.35, -1.1), va(-0.1, 1.05, 1.9), 56]);
    case 182: return two([va(1.45, 2.75, 0.55), va(0, 1.1, -1.8), 50], [va(1.4, 2.7, 0.45), va(0, 1.12, -1.8), 48]);
    case 190: return two(fr(va(0, 1.05, -0.1), 0, 14, 2.05, 48), fr(va(0, 1.08, -0.1), 0, 13, 1.85, 48));
    case 191: return two([sc(0.12, 1.62, -2.04), sc(0, 1.42, -0.9), 74], [sc(0, 1.6, -2.0), sc(0, 1.46, -0.9), 60]);
    case 200: return two([of(-1.0, 1.45, 3.0), of(0.0, 1.1, -0.7), 58], [of(-0.8, 1.45, 2.8), of(0.05, 1.12, -0.7), 55]);
    case 201: return two([of(-0.4, 1.75, 2.9), of(0, 0.92, -0.9), 50], [of(-0.1, 1.95, 2.9), of(0, 0.82, -0.9), 53]);
    case 210: return two([va(0.6, 1.35, 3.6), va(0, 1.35, -1.5), 54], [va(0.35, 1.3, 3.0), va(0, 1.35, -1.5), 54]);
    case 211: return two([va(-0.8, 1.5, 3.6), va(-0.02, 1.02, 0.2), 61], [va(-0.5, 1.45, 3.5), va(-0.02, 1.05, 0.2), 60]);
    case 212: return two(fr(of(1.62, 1.45, -2.6), -14, 3, 2.75, 52), fr(of(1.62, 1.48, -2.6), -9, 3, 2.45, 52));
    case 220: return two(fr(va(-0.1, 0.75, 0.55), 15, 10, 2.25, 62), fr(va(-0.05, 0.75, 0.65), 8, 8, 1.85, 60));
    case 230: return two(fr(of(0.12, 1.2, -0.9), 12, 6, 1.75, 43), fr(of(0.12, 1.22, -0.9), 6, 5, 1.5, 42));
    case 231: return two(fr(of(-0.05, 1.22, -1.15), -12, 4, 1.85, 41), fr(of(-0.08, 1.24, -1.15), -8, 4, 1.65, 41));
    case 232: return two(fr(of(0.25, 1.3, -0.95), 16, 4, 1.75, 41), fr(of(0.25, 1.32, -0.95), 10, 4, 1.5, 40));
    case 240: return two([va(-0.35, 0.75, 2.9), va(0.02, 0.6, -1), 52], [va(-0.2, 0.8, 2.6), va(0.02, 0.6, -1), 52]);
    case 241: return two(fr(of(0.7, 1.66, -2.95), -8, 1, 0.8, 40), fr(of(0.7, 1.66, -2.95), -3, 0, 0.7, 40));
    case 242: return two(fr(va(0.05, 0.92, 0.4), 16, 7, 2.1, 60), fr(va(0.05, 0.95, 0.4), 9, 7, 1.8, 58));
    case 250: return [[a, va(-0.85, 1.55, 9.8), va(0.1, 1.45, 4.8), 45], [b, va(-0.5, 1.6, 7.6), va(0.0, 1.4, 3.4), 47]];
    case 251: return two(fr(va(0, 1.2, -2.0), 13, 7, 1.6, 42), fr(va(0, 1.26, -2.05), 8, 7, 1.25, 41));
    case 260: return two(fr(va(-0.1, 0.72, -0.2), 26, 24, 2.2, 56), fr(va(-0.05, 0.75, -0.2), 18, 21, 1.7, 55));
    case 261: return two(fr(va(0.12, 0.82, -0.2), -16, 17, 1.25, 40), fr(va(-0.1, 0.76, -0.2), -6, 21, 1.35, 40));
    case 270: return two(fr(of(0, 1.3, -1.5), 9, 3, 1.6, 41), fr(of(0, 1.36, -1.5), 3, 2, 1.15, 40));
    case 271: return two([va(0.1, 1.65, 2.3), va(-0.2, 0.6, -0.3), 57], [va(-0.05, 1.55, 2.0), va(-0.28, 0.65, -0.3), 55]);
    case 272: return two(fr(va(-0.12, 1.0, -0.3), 15, 5, 2.4, 58), fr(va(-0.12, 1.05, -0.3), 8, 4, 2.1, 58));
    case 280: return two(fr(ha(0.0, 1.0, 0.9), 12, 5, 3.0, 45), fr(ha(0.0, 1.02, 0.9), 7, 5, 2.7, 44));
    case 281: return two(fr(ha(0.3, 0.95, 1.0), -14, 6, 2.4, 43), fr(ha(0.3, 0.95, 1.0), -8, 6, 2.3, 43));
    case 290: return two([ha(0.4, 2.35, 5.2), ha(0, 1.15, 0), 56], [ha(-0.3, 1.9, 4.6), ha(0, 1.2, 0), 54]);
    case 291: return two(fr([0.05, 1.98, 0.85], 24, 3, 2.6, 41), fr([0.05, 1.98, 0.85], 17, 3, 2.25, 41));
    case 300: return two([va(0.4, 1.6, 10.8), va(0.02, 1.4, 5), 63], [va(0.2, 1.6, 10.6), va(0.0, 1.42, 5), 62]);
    case 301: return two([va(-0.4, 1.35, 10.8), va(0, 1.45, 5), 63], [va(-0.2, 1.3, 10.6), va(0, 1.45, 5), 62]);
    case 310: return [[a, ...fr(of(0, 1.2, -1.35), -14, 10, 1.7, 42)], [ws(108.09) - 0.5, ...fr(of(0, 1.1, -1.25), -10, 18, 1.35, 42)], [b, ...fr(at(DK, 0.02, 0.05, 0), -6, 34, 0.75, 40)]];
    case 320: return two(fr(va(0.35, 2.0, 5.0), 12, 2, 2.4, 52), fr(va(0, 1.45, 5.0), 4, 1, 3.4, 62));
    case 321: return two([va(-0.1, 1.5, 10.6), va(0.1, 1.4, 4.5), 56], [va(-0.1, 1.5, 9.9), va(0.1, 1.38, 4.0), 56]);
    case 322: return two(fr(at(SH, 0.06, 0.03, 0), -14, 18, 1.15, 42), fr(at(SH, 0.1, 0.0, 0), -8, 24, 0.8, 41));
    case 330: return two(fr(va(0.0, 1.2, -2.05), -14, 5, 1.55, 41), fr(va(0, 1.25, -2.05), -8, 5, 1.2, 40));
    case 331: return [[a, ...fr(va(0, 1.345, -1.72), 3, 8, 0.62, 40)], [ws(118.93) - 0.06, ...fr(va(0, 1.345, -1.72), 0, 6, 0.52, 40)], [ws(118.93) - 0.03, ...fr(va(-0.05, 1.35, -1.72), -8, 6, 0.44, 40)], [b, ...fr(va(0.04, 1.33, -1.72), 5, 6, 0.41, 40)]];
    case 340: return two(fr(va(0, 1.345, -1.72), -3, 7, 0.72, 40), fr(va(0, 1.345, -1.72), 0, 5, 0.52, 40));
    case 341: return two(fr(va(0, 1.32, -2.05), 9, 3, 1.25, 39), fr(va(0, 1.36, -2.05), 7, 3, 1.1, 39));
    case 350: return two([ga(1.35, 1.6, 0.9), ga(0.05, 1.12, -1.9), 50], [ga(1.05, 1.5, 0.4), ga(0.05, 1.08, -1.9), 48]);
    case 351: return two(fr(at(BN, 0.05, 0.2, 0.05), 16, 9, 0.85, 40), fr(at(BN, 0.05, 0.19, 0.05), 9, 8, 0.66, 40));
    case 360: return two(fr(va(0, 1.7, -0.4), 7, 5, 0.95, 46), [va(0.25, 1.75, 3.4), va(0, 1.15, -0.6), 58]);
    case 361: return two([va(0.25, 1.75, 3.4), va(0, 1.15, -0.6), 58], [va(0.05, 2.0, 5.4), va(0, 1.35, -0.6), 60]);
    case 370: return two(fr(ga(-0.05, 1.35, -1.3), 14, 5, 2.0, 46), fr(ga(0, 1.42, -1.3), 8, 4, 1.5, 45));
    case 371: return two(fr(ga(0.05, 1.42, -1.3), 5, 4, 1.65, 45), fr(ga(0.1, 1.45, -1.3), 0, 3, 1.3, 44));
    case 380: return [[a, ...fr([1.45, 1.75, 1.3], -6, 5, 2.4, 42)], [T.mask2, ...fr([1.35, 1.8, 1.3], -4, 5, 2.6, 41)], [END - 0.3, ...doorCam(0, 0)], [END, ...doorCam(0, 0)]];
    default: return [[a, [0, 1.6, 5], [0, 1, 0], 40]];
  }
};
const CACHE = new Map<number, Key[]>();
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
/** impact kicks: [time, amplitude (m), shots] */
const KICKS: [number, number, number[]][] = [[T.slam, 0.03, [163]], [T.bars + 0.25, 0.012, [212]], [T.stab, 0.012, [310]], [T.shut0 + 0.78, 0.012, [60]]];
export const camAt = (id: number, f: number): Cam => {
  const t = f / FPS; let K = CACHE.get(id); if (!K) { K = keysOf(id); CACHE.set(id, K); }
  let pos = K[0][1], look = K[0][2], fov = K[0][3] ?? 40; const lin = K.length === 2;
  for (let i = 0; i < K.length - 1; i++) { const [t0, p0, l0, f0] = K[i], [t1, p1, l1, f1] = K[i + 1]; if (t < t0) break; const u = clamp01((t - t0) / Math.max(0.01, t1 - t0)), k = lin ? u : smoother(u); pos = lerpV(p0, p1, k); look = lerpV(l0, l1, k); fov = lerp(f0 ?? 40, f1 ?? 40, k); }
  let c: Cam = { pos, look, fov, roll: 0 };
  for (const [tk, amp, ids] of KICKS) { const n = f - Math.round(tk * FPS); if (n < 0 || n > 7 || !ids.includes(id)) continue; const s = (n % 2 ? -1 : 1) * amp * (1 - n / 8); c = { ...c, pos: [c.pos[0] + s, c.pos[1] - Math.abs(s) * 0.5, c.pos[2]], roll: s * 0.4 }; }
  return c;
};
