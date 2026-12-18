// Motion helpers of the EuroMillions short (copied from the North Korea short, bound to this voice): arm and vector tracks, blinks,
// French lip shapes, walking; plus forward and inverse kinematics of the crayon characters, so a hand really touches things.
import * as THREE from "three";
import { ArmPose, Built, CrayonArm, FaceExpr, GripKind, Pose, Viseme, armQ, gripOff } from "../stylelab/Crayon3D";
import { FPS, V3, lerp, lerpV, smooth, clamp01 } from "./story";
import WORDS from "../../../shorts/euromillions/voice/words.json";

// ---------------- motion helpers
export const mixA = (a: ArmPose, b: ArmPose, k: number): ArmPose => ({ a: lerp(a.a, b.a, k), f: lerp(a.f ?? 0, b.f ?? 0, k), e: lerp(a.e ?? 0, b.e ?? 0, k), ef: lerp(a.ef ?? 0, b.ef ?? 0, k) });
export const seqA = (t: number, keys: [number, ArmPose][], dur = 0.3) => {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [t0, p] = keys[i]; if (t < t0) break; cur = mixA(cur, p, smooth((t - t0) / dur)); }
  return cur;
};
export const seqV = (t: number, keys: [number, V3][], dur = 0.35): V3 => {
  let cur = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [t0, p] = keys[i]; if (t < t0) break; const k = smooth((t - t0) / dur); cur = [lerp(cur[0], p[0], k), lerp(cur[1], p[1], k), lerp(cur[2], p[2], k)]; }
  return cur;
};
export const LEAD = 2 / FPS;
export const cue = (t: number, list: [number, FaceExpr][]): FaceExpr => { let e = list[0][1]; for (const [ts, x] of list) if (t >= ts - LEAD) e = x; return e; };
export const hh = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };
const LID = [0.5, 1, 1, 0.5];
export const lidAt = (t: number, i: number) => {
  const f = Math.round(t * FPS);
  let s = Math.round(-60 * hh(i, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return LID[k]; s += Math.round(15 + 54 * hh(i * 31 + n, 13)); }
  return 0;
};
type Wd = { w: string; s: number; e: number };
// ---------------- lip sync (author, 2026-12-13: « plus de mouvement de lèvres plutôt que juste ouvert et fermé »): each word is
// spelled into French mouth shapes (A a, E é/i and most consonants, O o/on/au, U ou/u/eu/ch, M m/b/p, F f/v), played across the
// word's time; lips pressed between two close words.
const DIG: Record<string, string> = { "0": "zero", "1": "un", "2": "deux", "3": "trois", "4": "quatre", "5": "cinq", "6": "six", "7": "sept", "8": "huit", "9": "neuf" };
const VOWEL = /^[aeiouyàâäéèêëîïôöûùü]/;
const visCache = new Map<string, Viseme[]>();
const visemesOf = (word: string): Viseme[] => {
  const hit = visCache.get(word);
  if (hit) return hit;
  let w = word.toLowerCase().replace(/\d/g, (d) => DIG[d]).replace(/[^a-zàâäéèêëîïôöûùüçœ]/g, "");
  if (w.length > 3) w = w.replace(/ent$/, "e").replace(/(es|e|s|t|x|d)$/, "");
  const out: Viseme[] = [], push = (x: Viseme) => { if (out[out.length - 1] !== x) out.push(x); };
  for (let i = 0; i < w.length; ) {
    const r = w.slice(i), nasal = (n: number) => !VOWEL.test(r.slice(n)) && r[n] !== "n" && r[n] !== "m";
    let m: [number, Viseme[]] | null = null;
    if (r.startsWith("eau")) m = [3, ["O"]];
    else if (r.startsWith("au")) m = [2, ["O"]];
    else if (/^o[uùû]/.test(r)) m = [2, ["U"]];
    else if (r.startsWith("oi")) m = [2, ["U", "A"]];
    else if (r.startsWith("eu") || r.startsWith("œu")) m = [2, ["U"]];
    else if (/^o[nm]/.test(r) && nasal(2)) m = [2, ["O"]];
    else if (/^[ae][nm]/.test(r) && nasal(2)) m = [2, ["A"]];
    else if (/^[ae]in/.test(r)) m = [3, ["E"]];
    else if (/^[iu][nm]/.test(r) && nasal(2)) m = [2, ["E"]];
    else if (r.startsWith("ch")) m = [2, ["U"]];
    else if (/^[qg]u/.test(r)) m = [2, ["E"]];
    else if (r.startsWith("ph")) m = [2, ["F"]];
    if (m) { m[1].forEach(push); i += m[0]; continue; }
    const c = r[0];
    if ("aàâä".includes(c)) push("A");
    else if ("oôö".includes(c)) push("O");
    else if ("uùûü".includes(c)) push("U");
    else if ("mbp".includes(c)) push("M");
    else if ("fv".includes(c)) push("F");
    else if (c !== "h") push("E");
    i++;
  }
  if (!out.length) out.push("E");
  visCache.set(word, out);
  return out;
};
/** the mouth shape at t if the voice is saying one of its words between a and b (undefined = the expression's own mouth) */
export const mouthAt = (t: number, a: number, b: number): Viseme | undefined => {
  if (t < a - LEAD || t > b) return undefined;
  const tt = t + LEAD, ws = WORDS as Wd[], i = ws.findIndex((x) => tt >= x.s && tt < x.e);
  if (i < 0) {
    const n = ws.find((x) => x.s > tt), p = [...ws].reverse().find((x) => x.e <= tt);
    return n && p && n.s - p.e < 0.16 && n.s <= b + LEAD ? "M" : undefined;
  }
  const w = ws[i], vs = visemesOf(w.w), u = (tt - w.s) / Math.max(0.05, w.e - w.s);
  return vs[Math.min(vs.length - 1, Math.floor(u * vs.length * 1.1))];
};

export const wrapA = (d: number) => { while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
export const yawLerp = (a: number, b: number, k: number) => a + wrapA(b - a) * k;

const dg = (v: number) => (v * Math.PI) / 180;
/** where the palm of a hand is in the world, for a character standing at p */
export type Body = { b: Built; p: V3; yaw: number; sc: number; tilt?: V3; pose: Pose };
const M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), e0 = new THREE.Euler(), v0 = new THREE.Vector3(), one = new THREE.Vector3(1, 1, 1);
const shoulderM = (r: Body, A: CrayonArm) => {
  M.compose(v0.set(...r.p), q0.setFromEuler(e0.set(0, r.yaw, 0)), new THREE.Vector3(r.sc, r.sc, r.sc));
  if (r.tilt) M.multiply(M2.makeRotationFromEuler(e0.set(...r.tilt)));
  const l = r.pose.lean ?? [0, 0, 0];
  M.multiply(M2.makeTranslation(0, r.b.hip + (r.pose.bob ?? 0), 0)).multiply(M2.makeRotationFromEuler(e0.set(dg(l[0]), dg(l[1]), dg(l[2])))).multiply(M2.makeTranslation(A.S[0], A.S[1] - r.b.hip, A.S[2]));
  return M.clone();
};
const palmL = (A: CrayonArm, P: ArmPose) => new THREE.Vector3(...A.palm).applyQuaternion(armQ(A.side, P.e ?? 0, P.ef ?? 0)).add(v0.set(0, -A.L1, 0)).applyQuaternion(armQ(A.side, P.a, P.f ?? 0));
export const palmAt = (r: Body, side: 0 | 1): V3 => { const A = r.b.arms[side], p = palmL(A, r.pose.arms[side]).applyMatrix4(shoulderM(r, A)); return [p.x, p.y, p.z]; };
/** the arm pose (close to `g`) that puts the palm on a world point: coordinate descent on the four angles */
export const reach = (r: Body, side: 0 | 1, target: V3, g: ArmPose, tip = false): ArmPose => {
  const A0 = r.b.arms[side], A = tip ? { ...A0, palm: [A0.palm[0], A0.palm[1] - 0.026, 0] as V3 } : A0, // tip: the finger tips instead of the palm
    T = new THREE.Vector3(...target).applyMatrix4(shoulderM(r, A).invert());
  const G = [g.a, g.f ?? 0, g.e ?? 0, g.ef ?? 0], lo = [-25, -60, -95, 0], hi = [175, 165, 60, 145], w = [1, 1, 1.6, 0.7];
  const cost = (q: number[]) => { const d = palmL(A, { a: q[0], f: q[1], e: q[2], ef: q[3] }).distanceTo(T); let reg = 0; for (let i = 0; i < 4; i++) reg += w[i] * (q[i] - G[i]) ** 2; return d * d * 1e4 + reg * 1.2e-3; };
  // several starts, the best of all: from one frame to the next the arm stays on the same side (one start used to flip)
  let best = G, bc = Infinity;
  for (const d of [[0, 0, 0, 0], [35, 0, -25, 30], [-15, 30, 25, -20], [10, -45, 0, 60], [25, 45, -40, 10]]) {
    const x = G.map((v, i) => Math.max(lo[i], Math.min(hi[i], v + d[i]))); let c = cost(x);
    for (let st = 24; st > 0.12; st *= 0.62) for (let it = 0; it < 4; it++) for (let i = 0; i < 4; i++) for (const s of [st, -st]) {
      const o = x[i]; x[i] = Math.max(lo[i], Math.min(hi[i], o + s)); const n = cost(x); if (n < c) c = n; else x[i] = o;
    }
    if (c < bc - 1e-6) { bc = c; best = x; }
  }
  return { a: best[0], f: best[1], e: best[2], ef: best[3] };
};
void one;
/** the centre of the palm in the world, and how the forearm is turned (hand straight: its fingers point to the forearm's -y) */
export const wristAt = (r: Body, side: 0 | 1): { c: THREE.Vector3; q: THREE.Quaternion } => {
  const A = r.b.arms[side], P = r.pose.arms[side], m = shoulderM(r, A), qa = armQ(A.side, P.a, P.f ?? 0), qe = armQ(A.side, P.e ?? 0, P.ef ?? 0);
  const c = new THREE.Vector3(...A.pc).applyQuaternion(qe).add(new THREE.Vector3(0, -A.L1, 0)).applyQuaternion(qa).applyMatrix4(m);
  const q = new THREE.Quaternion(); m.decompose(new THREE.Vector3(), q, new THREE.Vector3()); return { c, q: q.multiply(qa).multiply(qe) };
};
/** the way the elbow goes (body space, x = outward): out, down, a little back */
const POLE: V3 = [0.7, -0.62, -0.35];
const rad = (v: number) => (v * 180) / Math.PI;
/** exact two-bone solution, shoulder, elbow, centre of the palm: it never jumps from one frame to the next (the search of `reach` can) */
export const ik = (r: Body, side: 0 | 1, target: V3, pole: V3 = POLE): ArmPose => {
  const A = r.b.arms[side], T = new THREE.Vector3(...target).applyMatrix4(shoulderM(r, A).invert()), L1 = A.L1, L2 = -A.pc[1], d = Math.max(Math.abs(L1 - L2) + 0.004, Math.min(L1 + L2 - 0.0008, T.length()));
  const u = T.normalize(), p = new THREE.Vector3(pole[0] * A.side, pole[1], pole[2]); p.addScaledVector(u, -p.dot(u)).normalize();
  const c = (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), el = u.clone().multiplyScalar(L1 * c).addScaledVector(p, L1 * Math.sqrt(Math.max(0, 1 - c * c)));
  const ang = (v: THREE.Vector3) => ({ x: rad(Math.atan2(A.side * v.x, -v.y)), z: rad(Math.asin(Math.max(-1, Math.min(1, v.z)))) });
  const a = ang(el.clone().normalize()), e = ang(u.multiplyScalar(d).sub(el).normalize().applyQuaternion(armQ(A.side, a.x, a.z).invert()));
  return { a: a.x, f: a.z, e: e.x, ef: e.z };
};
/** the elbow in the world (checks: scripts/coree_bras.mjs) */
export const elbowAt = (r: Body, side: 0 | 1) => { const A = r.b.arms[side], P = r.pose.arms[side]; return new THREE.Vector3(0, -A.L1, 0).applyQuaternion(armQ(A.side, P.a, P.f ?? 0)).applyMatrix4(shoulderM(r, A)); };
const basis = (X: THREE.Vector3, Y: THREE.Vector3) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, new THREE.Vector3().crossVectors(X, Y)));
/** the turn of a closed hand whose object points along `dir` (out past the thumb), the fingers as straight as they can after the forearm */
const fistQ = (A: CrayonArm, fore: THREE.Quaternion, dir: THREE.Vector3) => {
  const X = dir.clone().multiplyScalar(-A.side), f = new THREE.Vector3(0, -1, 0).applyQuaternion(fore);
  let Y = f.clone().addScaledVector(X, -f.dot(X)); const k = Y.length();
  if (k < 0.6) { const d = new THREE.Vector3(0, -1, 0); d.addScaledVector(X, -d.dot(X)); Y = Y.addScaledVector(d, (0.6 - k) * 1.4); } // the object goes on from the forearm: the knuckles down
  return basis(X, Y.normalize().negate());
};
export type Held = { p: V3; dir: V3; q: THREE.Quaternion };
const heldAt = (r: Body, side: 0 | 1, kind: GripKind, dir: THREE.Vector3) => {
  const A = r.b.arms[side], w = wristAt(r, side), Q = fistQ(A, w.q, dir), o = gripOff(kind);
  return { ...w, Q, p: new THREE.Vector3(...o).multiplyScalar(A.r * r.sc).applyQuaternion(Q).add(w.c) };
};
/** close a hand around an object that points along `dir`, the arm as it is: where the middle of the grip is */
export const carry = (r: Body, side: 0 | 1, kind: GripKind, dirV: V3): V3 => {
  const h = heldAt(r, side, kind, new THREE.Vector3(...dirV).normalize());
  (r.pose.grip ??= [undefined, undefined])[side] = kind; (r.pose.wrist ??= [undefined, undefined])[side] = h.q.clone().invert().multiply(h.Q);
  return [h.p.x, h.p.y, h.p.z];
};
/** the same, the arm solved so that the middle of the grip is on `target` */
export const clutch = (r: Body, side: 0 | 1, kind: GripKind, target: V3, dirV: V3, pole?: V3): V3 => {
  const dir = new THREE.Vector3(...dirV).normalize(); let palm = new THREE.Vector3(...target);
  for (let i = 0; i < 6; i++) { r.pose.arms[side] = ik(r, side, [palm.x, palm.y, palm.z], pole); const h = heldAt(r, side, kind, dir); palm.add(new THREE.Vector3(...target).sub(h.p)); }
  return carry(r, side, kind, dirV);
};
/** the palm of an open, straight hand on a point, with the exact arm */
export const under = (r: Body, side: 0 | 1, target: V3, pole?: V3) => {
  const c = new THREE.Vector3(...target), T = c.clone();
  for (let i = 0; i < 8; i++) { r.pose.arms[side] = ik(r, side, [c.x, c.y, c.z], pole); const p = palmAt(r, side); c.add(T.clone().sub(new THREE.Vector3(...p))); }
};
/** an open hand held flat, the palm toward `up`, the fingers along `fd`: returns the point on the palm where a thing lies */
export const offer = (r: Body, side: 0 | 1, target: V3, up: V3, fd: V3, closed = false): V3 => {
  const A = r.b.arms[side], Z = new THREE.Vector3(...up).normalize(), f = new THREE.Vector3(...fd), Y = f.addScaledVector(Z, -f.dot(Z)).normalize().negate(), X = new THREE.Vector3().crossVectors(Y, Z), Q = basis(X, Y);
  const off = new THREE.Vector3(0, -0.45, 0.6).multiplyScalar(A.r * r.sc).applyQuaternion(Q), c = new THREE.Vector3(...target).sub(off);
  r.pose.arms[side] = ik(r, side, [c.x, c.y, c.z]); const w = wristAt(r, side);
  (r.pose.wrist ??= [undefined, undefined])[side] = w.q.clone().invert().multiply(Q); if (closed) (r.pose.grip ??= [undefined, undefined])[side] = "key";
  const p = w.c.add(off); return [p.x, p.y, p.z];
};
/** walking from A to B between t0 and t1: where, which way, the leg/arm swing (deg), the bob */
export const walk = (t: number, t0: number, t1: number, A: V3, B: V3) => {
  const u = clamp01((t - t0) / (t1 - t0)), k = u < 0.12 ? (u * u) / 0.24 : u > 0.88 ? 1 - ((1 - u) * (1 - u)) / 0.24 : (u - 0.06) / 0.88;
  const d = Math.hypot(B[0] - A[0], B[2] - A[2]) * k, ph = (d / 0.4) * Math.PI, moving = u > 0 && u < 1;
  return { p: lerpV(A, B, k), yaw: yawTo(A, B), sw: moving ? 26 * Math.sin(ph) : 0, bob: moving ? 0.012 * Math.abs(Math.sin(ph)) : 0, moving };
};
export const yawTo = (p: V3, q: V3) => Math.atan2(q[0] - p[0], q[2] - p[2]);
/** head yaw (deg, clamped) for a character at p with body yaw `yaw` to look at q */
export const headTo = (p: V3, yaw: number, q: V3, max = 40) => {
  let d = yawTo(p, q) - yaw; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI;
  return Math.max(-max, Math.min(max, (d * 180) / Math.PI));
};
