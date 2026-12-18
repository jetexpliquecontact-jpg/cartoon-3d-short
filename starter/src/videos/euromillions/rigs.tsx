// The cast of the EuroMillions short, posed per frame, shot by shot (breakdown v1). `sceneAt(id, f)` returns the characters and
// the props of a shot; a hand that touches something uses the arm solvers of anim.ts (the cartoon arms are short: 0.3 of the
// height, so every hand target stays close to its shoulder).
import React, { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { C4 } from "../stylelab/paint2d";
import { buildChar, Built, CharRig, Pose, ArmPose, FaceExpr, FaceKey, Viseme, CYW, crayonMat, crayonPart } from "../stylelab/Crayon3D";
import { NOINK } from "../golfcrayon/ink";
import { ctex } from "../golfcrayon/paint";
import { lam } from "../golfcrayon/build";
import { TOI, K1, K2, GUY, AGENT, COLLEAGUE, PHOTOG, MERE, PERE, MAMIE, COUSIN, AMI, FLOMAN, BROTHER, QUEUE, WIN36, WIN36B, WIN36C, UKBOY, UKRICH, PASS, OFFICE_P, PARTY_P, SC } from "./cast";
import {
  V3, FPS, W, T, FDJ, STUDIO, BED, STAGE, HOME, FLO, OFFICE, UK, VILLA, CARS, PARTY, at, smooth, clamp01, lerp, lerpV, A, E, DX, CURB, DESK, DRAWER, CHQ,
  loopU, exitPath, PAUSE_F, binLift, RCV, BIN, camAt, RAISE, STOP_X, PHONE, GUY_P, GUY_TILT, GUY_LEGS, GUY_NOD, phoneAt, lorryX, LORRY_Z, END, JAR_T, JAR_DUR, jarAt, DROPS,
} from "./story";
import { mixA, lidAt, mouthAt, reach, walk, yawTo, headTo, yawLerp, clutch, offer, under, hh } from "./anim";
import { chequeTex, HOME_SEATS, JAR_X, JAR_Z, SEAT_DZ, SEAT_H, CAFE, CAFE_SEAT } from "./sets";

// ---------------- building (one build per character and posture)
type Sit = boolean | "kneel";
const BUILT = new Map<string, Built>();
const builtOf = (s: C4, sit: Sit = false) => { const k = s.key + String(sit); let b = BUILT.get(k); if (!b) { b = buildChar(s, false, sit); BUILT.set(k, b); } return b; };
export type Rig = { key: string; s: C4; sit: Sit; p: V3; yaw: number; sc: number; headK?: number; tilt?: V3; pose: Pose; shadow?: boolean; sil?: boolean };
export type Prop = { key: string; p: V3; q?: THREE.Quaternion; r?: V3; sc?: number; node: React.ReactNode };
export type Scene = { rigs: Rig[]; props: Prop[] };
const body = (r: Rig) => ({ b: builtOf(r.s, r.sit), p: r.p, yaw: r.yaw, sc: r.sc, tilt: r.tilt, pose: r.pose });

// ---------------- little vector helpers
const add3 = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const sub3 = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const nrm3 = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** a point in a character's frame (metres): x toward its left, y up, z forward */
const loc = (p: V3, yaw: number, x: number, y: number, z: number): V3 => { const c = Math.cos(yaw), s = Math.sin(yaw); return [p[0] + x * c + z * s, p[1] + y, p[2] - x * s + z * c]; };
/** the same in model units (1.05 = the height of a character) */
const ML = (r: Rig, x: number, y: number, z: number) => loc(r.p, r.yaw, x * r.sc, y * r.sc, z * r.sc);
const fwd = (yaw: number, up = 0): V3 => [Math.sin(yaw) * Math.cos(up), Math.sin(up), Math.cos(yaw) * Math.cos(up)];
/** the turn of a flat thing whose front faces `n`, its top toward `up` */
const qB = (n: V3, up: V3 = [0, 1, 0]) => {
  const Z = new THREE.Vector3(...n).normalize(), Y = new THREE.Vector3(...up); Y.addScaledVector(Z, -Y.dot(Z)).normalize();
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(new THREE.Vector3().crossVectors(Y, Z), Y, Z));
};
const axis = (q: THREE.Quaternion, i: 0 | 1 | 2): V3 => { const v = new THREE.Vector3(i === 0 ? 1 : 0, i === 1 ? 1 : 0, i === 2 ? 1 : 0).applyQuaternion(q); return [v.x, v.y, v.z]; };
const eul = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z, "YXZ"));
/** the centre of the head in the world (standing or seated, no lean) */
export const headAt = (r: Rig): V3 => [r.p[0], r.p[1] + CYW * r.sc, r.p[2]];
/** the ground under a point of the FDJ street: the road is 12 cm lower than the pavement */
const gy = (z: number) => (z > CURB ? -0.12 : 0);

// ---------------- arm poses
const REST: ArmPose = { a: 14, f: 8, e: -6, ef: 12 };
const LAP: ArmPose = { a: 8, f: 24, e: -34, ef: 46 };
const DESKA: ArmPose = { a: 16, f: 52, e: -40, ef: 20 };
const HIP: ArmPose = { a: 38, f: -8, e: -86, ef: 24 };
const RUN = (s: number): [ArmPose, ArmPose] => [{ a: 14, f: -s, e: -12, ef: 80 }, { a: 14, f: s, e: -12, ef: 80 }];
const SWING = (s: number): [ArmPose, ArmPose] => [{ a: 12, f: -s * 0.55, e: -6, ef: 14 }, { a: 12, f: s * 0.55, e: -6, ef: 14 }];
const UP: ArmPose = { a: 150, f: 20, e: 20, ef: 40 };

// ---------------- props (built once)
const NODES = new Map<string, React.ReactNode>();
const once = (k: string, f: () => React.ReactNode) => { let n = NODES.get(k); if (n === undefined) { n = f(); NODES.set(k, n); } return n; };
const flat = (key: string, w: number, h: number, t: () => THREE.Texture, z = 0, side: THREE.Side = THREE.FrontSide) => (
  <mesh position={[0, 0, z]} material={lam("emp_" + key, () => ({ map: t(), side }))}><planeGeometry args={[w, h]} /></mesh>
);
/** a giant cheque, its front toward +z */
const cheque = (amount: string) => once("chq" + amount, () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(CHQ.w, CHQ.h, 0.02), crayonMat("#f4efe0", { gloss: 0.1, hi: 0.2 }), { lw: 1.1 })}
    {flat("chq" + amount, CHQ.w - 0.016, CHQ.h - 0.016, () => chequeTex(amount), 0.0105)}
  </group>
));
const envelope = () => once("env", () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(0.17, 0.11, 0.006), crayonMat("#c99a5b", { gloss: 0.05 }), { lw: 0.8 })}
    {crayonPart(new THREE.BoxGeometry(0.17, 0.004, 0.002), crayonMat("#9c7240"), { p: [0, 0.02, 0.004], r: [0, 0, 0], lw: 0 })}
  </group>
));
const phoneSm = () => once("phone", () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(0.075, 0.15, 0.009), crayonMat("#1c1c24", { gloss: 0.6, shin: 60, hi: 0.6 }), { lw: 0.8 })}
    <mesh position={[0, 0, 0.0047]}><planeGeometry args={[0.066, 0.135]} /><meshBasicMaterial color={new THREE.Color(0.5, 0.75, 1.2)} /></mesh>
  </group>
));
/** the photographer's camera: the lens toward +z; the flash on top */
const camera = (flash: boolean) => once("cam" + flash, () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(0.16, 0.1, 0.075), crayonMat("#26262e", { gloss: 0.5, shin: 50, hi: 0.5 }), { lw: 1 })}
    {crayonPart(new THREE.CylinderGeometry(0.038, 0.042, 0.09, 24), crayonMat("#3a3a44", { gloss: 0.6 }), { p: [0.01, 0, 0.08], r: [Math.PI / 2, 0, 0], lw: 1 })}
    <mesh position={[0.01, 0, 0.126]}><circleGeometry args={[0.03, 24]} /><meshBasicMaterial color="#5a7aa8" /></mesh>
    {crayonPart(new THREE.BoxGeometry(0.06, 0.045, 0.045), crayonMat("#2a2a32"), { p: [-0.03, 0.075, 0.0], lw: 0.9 })}
    <mesh position={[-0.03, 0.075, 0.0231]}><planeGeometry args={[0.05, 0.03]} /><meshBasicMaterial color={flash ? new THREE.Color(4, 4, 4.2) : new THREE.Color(0.75, 0.75, 0.8)} /></mesh>
  </group>
));
const photoTex = () => ctex("em_idphoto", 140, 180, (g) => {
  g.fillStyle = "#cfe0f0"; g.fillRect(0, 0, 140, 180); g.fillStyle = "#2c2b31"; g.fillRect(25, 130, 90, 50);
  g.fillStyle = "#fbe2cc"; g.beginPath(); g.ellipse(70, 85, 40, 46, 0, 0, 7); g.fill(); g.fillStyle = "#6e4527"; g.beginPath(); g.ellipse(70, 52, 46, 26, 0, Math.PI, 0); g.fill();
  g.strokeStyle = "#241726"; g.lineWidth = 3; g.beginPath(); g.ellipse(55, 85, 11, 9, 0, 0, 7); g.ellipse(85, 85, 11, 9, 0, 0, 7); g.stroke(); g.beginPath(); g.arc(70, 102, 10, 0.2, Math.PI - 0.2); g.stroke();
});
/** your file: a folder with your photo clipped on it, flat in its xy plane (the photo on +z) */
const folder = () => once("folder", () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(0.24, 0.31, 0.012), crayonMat("#e8c87a", { gloss: 0.05 }), { lw: 0.8 })}
    <mesh position={[0.04, 0.06, 0.0065]}><planeGeometry args={[0.075, 0.095]} /><meshBasicMaterial map={photoTex()} color={new THREE.Color(0.95, 0.95, 0.95)} /></mesh>
    {crayonPart(new THREE.BoxGeometry(0.17, 0.2, 0.002), crayonMat("#fbf8f0"), { p: [-0.01, -0.04, 0.0075], lw: 0.4 })}
  </group>
));
const chocolates = () => once("choc", () => (
  <group>
    {crayonPart(new THREE.BoxGeometry(0.3, 0.06, 0.2), crayonMat("#c9362c", { gloss: 0.4 }), { lw: 1 })}
    {crayonPart(new THREE.BoxGeometry(0.03, 0.065, 0.205), crayonMat("#f2c230", { gloss: 0.6 }), { lw: 0 })}
    {crayonPart(new THREE.BoxGeometry(0.305, 0.065, 0.03), crayonMat("#f2c230", { gloss: 0.6 }), { lw: 0 })}
  </group>
));
const billTex = () => ctex("em_bill", 256, 120, (g) => { g.fillStyle = "#9fd08a"; g.fillRect(0, 0, 256, 120); g.strokeStyle = "#3f7a3f"; g.lineWidth = 8; g.strokeRect(6, 6, 244, 108); g.fillStyle = "#3f7a3f"; g.beginPath(); g.arc(128, 60, 30, 0, 7); g.fill(); g.fillStyle = "#9fd08a"; g.font = "900 44px Arial"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("€", 128, 62); });
/** a banknote, flat in its xy plane */
const bill = () => once("bill", () => (
  <mesh material={lam("emp_bill", () => ({ map: billTex(), side: THREE.DoubleSide }))}><planeGeometry args={[0.15, 0.07]} /></mesh>
));
/** a wad of notes (height h) */
const wad = (h: number) => once("wad" + h.toFixed(3), () => crayonPart(new THREE.BoxGeometry(0.15, h, 0.07), crayonMat("#8fc87a", { gloss: 0.05 }), { lw: 0.8 }));
const letterTex = (half: number) => ctex("em_letter" + half, 420, 594, (g) => {
  const draw = () => {
    g.fillStyle = "#fbfaf6"; g.fillRect(0, 0, 420, 594); g.fillStyle = "#241726"; g.font = "900 64px Arial"; g.textAlign = "center"; g.fillText("DÉMISSION", 210, 110, 390);
    g.fillStyle = "rgba(40,30,50,0.45)"; for (let i = 0; i < 12; i++) g.fillRect(50, 170 + i * 30, 320 - (i % 3) * 40, 8); g.fillRect(250, 540, 120, 8);
  };
  if (half === 0) { draw(); return; }
  // a half: the left or right half of the page, stretched over the whole canvas (its plane is half as wide)
  g.save(); g.scale(2, 1); g.translate(half < 0 ? 0 : -210, 0); draw(); g.restore();
});
/** the resignation letter, whole or one torn half (-1 left, 1 right), in its xy plane */
const letter = (half: number) => once("letter" + half, () => (
  <mesh material={lam("emp_letter" + half, () => ({ map: letterTex(half), side: THREE.DoubleSide }))}><planeGeometry args={[half ? 0.105 : 0.21, 0.297]} /></mesh>
));
/** the little yellow sports car, its nose toward +z */
const toyCar = () => once("toycar", () => {
  const y = crayonMat("#f2c230", { gloss: 0.8, shin: 60, hi: 0.7 }), b = crayonMat("#1c1c22"), g = crayonMat("#2a3a58", { gloss: 0.8 });
  return (
    <group>
      {crayonPart(new THREE.BoxGeometry(0.07, 0.025, 0.16), y, { p: [0, 0.025, 0], lw: 0.7 })}
      {crayonPart(new THREE.BoxGeometry(0.06, 0.022, 0.06), g, { p: [0, 0.048, -0.01], lw: 0.6 })}
      {[[-0.036, 0.05], [0.036, 0.05], [-0.036, -0.05], [0.036, -0.05]].map(([x, z], i) => <group key={i}>{crayonPart(new THREE.CylinderGeometry(0.014, 0.014, 0.012, 14), b, { p: [x, 0.014, z], r: [0, 0, Math.PI / 2], lw: 0.5 })}</group>)}
    </group>
  );
});
const mug = () => once("mug", () => (
  <group>
    {crayonPart(new THREE.CylinderGeometry(0.04, 0.036, 0.1, 20), crayonMat("#e0392c", { gloss: 0.5 }), { lw: 0.8 })}
    <mesh position={[0, 0.045, 0]} rotation={[-Math.PI / 2, 0, 0]}><circleGeometry args={[0.035, 20]} /><meshBasicMaterial color="#3a2010" /></mesh>
  </group>
));
/** a wheelie bin, its wheels (the pivot) at the origin, its front toward +z */
/** shot 31: he wheels the bin walking beside it, this far to its side (negative: on its left as he faces it) */
const PULL_SIDE = -0.36;
/** bits of rubbish falling into the hopper (shot 31): a black bag, a cardboard box, a green bottle, a white bag */
const rubbish = (i: number) => once("trash" + i, () => i === 0 || i === 3
  ? crayonPart(new THREE.SphereGeometry(0.13, 14, 10), crayonMat(i === 0 ? "#1f2026" : "#e8e6e0", { gloss: 0.3 }), { lw: 0.8 })
  : i === 1 ? crayonPart(new THREE.BoxGeometry(0.2, 0.14, 0.16), crayonMat("#c8945a"), { lw: 0.8 })
  : crayonPart(new THREE.CylinderGeometry(0.035, 0.04, 0.24, 12), crayonMat("#2f8a4a", { gloss: 0.5 }), { lw: 0.7 }));
const wheelieBin = () => once("wbin", () => {
  const g = crayonMat("#2f6a3a", { gloss: 0.2 }), k = crayonMat("#1c1c22");
  return (
    <group>
      {crayonPart(new THREE.BoxGeometry(0.58, 0.92, 0.68), g, { p: [0, 0.52, 0.36], lw: 1.1 })}
      {crayonPart(new THREE.BoxGeometry(0.62, 0.05, 0.72), crayonMat("#24542e"), { p: [0, 1.0, 0.36], lw: 1 })}
      {crayonPart(new THREE.CylinderGeometry(0.02, 0.02, 0.5, 10), k, { p: [0, 0.96, -0.02], r: [0, 0, Math.PI / 2], lw: 0.6 })}
      {[-0.27, 0.27].map((x) => <group key={x}>{crayonPart(new THREE.CylinderGeometry(0.1, 0.1, 0.06, 16), k, { p: [x, 0.1, 0.02], r: [0, 0, Math.PI / 2], lw: 0.7 })}</group>)}
    </group>
  );
});

/** a giant cheque held up above the head with both hands on its lower edge (the arms are short: the hands stay by the head) */
const chequeUp = (S: Scene, r: Rig, amount: string, o: { wob?: number; tilt?: number; show?: boolean; dz?: number; dy?: number } = {}) => {
  const n = fwd(r.yaw + (o.wob ?? 0), o.tilt ?? 0.16), q = qB(n), X = axis(q, 0), Y = axis(q, 1);
  const B = ML(r, 0, 0.985 + (o.dy ?? 0), o.dz ?? -0.02), C = add3(B, Y, CHQ.h / 2 + 0.01);
  clutch(body(r), 0, "rod", add3(B, X, -0.33), X); clutch(body(r), 1, "rod", add3(B, X, 0.33), X);
  if (o.show !== false) S.props.push({ key: "chq" + r.key, p: C, q, node: cheque(amount) });
};
/** a giant cheque held in front, by its lower edge, facing `n` */
const chequeFront = (S: Scene, r: Rig, amount: string, c: V3, n: V3, hands: [boolean, boolean] = [true, true]) => {
  const q = qB(n), X = axis(q, 0), Y = axis(q, 1), B = add3(c, Y, -CHQ.h / 2 + 0.01);
  if (hands[0]) clutch(body(r), 0, "rod", add3(B, X, -0.34), X);
  if (hands[1]) clutch(body(r), 1, "rod", add3(B, X, 0.34), X);
  S.props.push({ key: "chq" + r.key, p: c, q, node: cheque(amount) });
  return { q, X, Y };
};

/** the giant cheque held in front of you, low enough to leave the face free (hands on its bottom edge) */
const chestOf = (r: Rig) => ({ c: ML(r, 0, 0.5, 0.21), n: fwd(r.yaw, 0.1) });
const chequeChest = (S: Scene, r: Rig, amount: string, wob = 0) => { const h = chestOf(r); return chequeFront(S, r, amount, h.c, fwd(r.yaw + wob, 0.1)); };

// ---------------- characters
const SCK: Record<string, number> = { toi: SC.toi, toi2: SC.toi, k1: SC.k1, k2: SC.k2, guy: SC.guy, agent: SC.agent, coll: SC.coll, photog: SC.photog, mere: SC.mere, pere: SC.pere, mamie: SC.mamie,
  cousin: SC.cousin, ami: SC.ami, floman: SC.floman, brother: SC.brother, win36: SC.win36, win36b: SC.win36, win36c: SC.win36, ukboy: SC.ukboy, ukrich: SC.ukboy };
const scOf = (s: C4) => SCK[s.key] ?? ({ q: SC.q, p: SC.pass, o: SC.office, x: SC.party } as Record<string, number>)[s.key[0]] ?? 1.64;
const fk = (t: number, e: FaceExpr, i: number, m?: Viseme, look = 0): FaceKey => ({ e, lid: lidAt(t, i), look, m });
const mk = (s: C4, p: V3, yaw: number, pose: Partial<Pose> & { face: FaceKey }, sit: Sit = false, o: Partial<Rig> = {}): Rig =>
  ({ key: s.key, s, sc: scOf(s), p, yaw, sit, pose: { arms: [{ ...REST }, { ...REST }], ...pose }, ...o });
const seatRoot = (x: number, z: number, top: number, s: C4): V3 => [x, top - 0.33 * scOf(s), z];
/** the walk: leg swing (deg), bob, from the distance walked */
const stride = (d: number, k = 1) => { const ph = (d / 0.4) * Math.PI; return { sw: 26 * Math.sin(ph) * k, bob: 0.012 * Math.abs(Math.sin(ph)) * k }; };
/** generic chatter of a character who talks over the narration */
const chat = (t: number, i: number, on = true): Viseme | undefined => (on ? (["A", "E", "O", "M", "E", "U"] as Viseme[])[Math.floor(t * 8.5 + i * 3) % 6] : undefined);
const breathe = (t: number, k: number, a = 1.2) => a * Math.sin(t * 2.1 + k);

// ---- you coming out of the FDJ with the cheque (shots 1 and 33, the loop)
const youOut = (S: Scene, id: number, t: number): Rig => {
  const u = loopU(id, t), w = exitPath(u), w0 = exitPath(u - 0.05), w1 = exitPath(u + 0.05), sp = Math.hypot(w1.x - w0.x, w1.z - w0.z) / 0.1, st = stride(w.d, clamp01(sp / 0.6));
  // voice-over here (he does not talk to us): the mouth stays still (author's rule, 2026-12-18)
  const glance = id === 1 ? 18 * smooth((t - T.slide - 0.1) / 0.25) : 0; // toward the door that slides open
  if (id === 1) w.yaw -= 0.75 * smooth((t - T.vanStop + 0.35) / 0.45); // you follow the van with your eyes as it brakes
  const r = mk(TOI, [FDJ[0] + w.x, st.bob * SC.toi, FDJ[2] + w.z], w.yaw, { legs: [st.sw, -st.sw], head: [-2, glance + 3 * Math.sin(t * 2.2), 2 * Math.sin(t * 1.7)], face: fk(t, id === 1 && t > T.slide + 0.15 ? "shock" : id === 1 && u > RAISE.a ? "laugh" : "grin", 1) });
  if (id === 1 && u > RAISE.a + 0.55 && t < T.slide + 0.15) r.pose.face = fk(t, "grin", 1);
  const k = id === 1 ? smooth((u - RAISE.a) / (RAISE.b - RAISE.a)) : 0;
  if (k <= 0) chequeChest(S, r, "100 000 000 €", 0.04 * Math.sin(t * 3.1));
  else if (k < 1) { // from the chest to above the head
    const h = chestOf(r), nU = fwd(r.yaw, 0.16), qc = qB(lerpV(h.n, nU, k)), X = axis(qc, 0), Y = axis(qc, 1);
    // an arc in front of the face (a straight line from the chest to above the head would go through it)
    const c = add3(lerpV(h.c, add3(ML(r, 0, 1.025, -0.02), Y, CHQ.h / 2 + 0.01), k), fwd(r.yaw, 0), 0.3 * Math.sin(Math.PI * k)), B = add3(c, Y, -CHQ.h / 2 + 0.01);
    clutch(body(r), 0, "rod", add3(B, X, -lerp(0.3, 0.33, k)), X); clutch(body(r), 1, "rod", add3(B, X, lerp(0.3, 0.33, k)), X); S.props.push({ key: "chq" + r.key, p: c, q: qc, node: cheque("100 000 000 €") });
  } else chequeUp(S, r, "100 000 000 €", { wob: 0.07 * Math.sin(t * 7), dy: 0.04 + 0.035 * Math.abs(Math.sin(t * 7.5)) }); // brandished, pumped, clear of the hair
  return r;
};

// ---- the guy in his bed (shots 6, 7, 21): the left hand holds the phone from behind, the right hand is free
const guyAt = (S: Scene, id: number, t: number, o: { e: FaceExpr; m?: Viseme; head?: V3; tap?: number }): Rig => {
  const r = mk(GUY, at(BED, ...GUY_P), 0, { head: o.head ?? [GUY_NOD, 0, 0], legs: [GUY_LEGS, GUY_LEGS], arms: [{ a: 22, f: 46, e: -50, ef: 30 }, { ...REST }], face: fk(t, o.e, 4, o.m) }, false, { tilt: [GUY_TILT, 0, 0], shadow: false });
  const c = at(BED, ...phoneAt(id, t)), n = nrm3(PHONE.n), top = nrm3(PHONE.top), q = qB(n, top), X = axis(q, 0);
  offer(body(r), 1, add3(c, n, -0.011), n, top);
  if (o.tap !== undefined && o.tap > 0) { // the right hand: the tip of the finger on the « save » icon, right of the screen
    const icon = add3(add3(c, X, 0.385 * PHONE.w), n, 0.006 + 0.03 * (1 - o.tap)), g = r.pose.arms[0];
    r.pose.arms[0] = mixA(g, reach(body(r), 0, icon, { a: 30, f: 70, e: -30, ef: 40 }, true), smooth(o.tap * 1.6));
  }
  return r;
};
/** you in the studio, in front of the paused film (shot 4; the same pose is filmed for the phone in shots 6 and 21) */
const HOST_A = at(STUDIO, 1.85, 0, -2.85), HOST_B = at(STUDIO, 0.12, 0, -3.0);
const hostAt = (t: number, id: number): Rig => {
  const w = walk(t, T.hostIn, T.hostIn + 0.85, HOST_A, HOST_B), st = stride(Math.hypot(w.p[0] - HOST_A[0], w.p[2] - HOST_A[2]), w.moving ? 1 : 0);
  const yaw = yawLerp(w.yaw, yawTo(HOST_B, at(STUDIO, 0, 0, 0)), smooth((t - T.hostIn - 0.7) / 0.3));
  if (id === 21) { // pointing to his left, the side of the screen where the « save » icon is
    const r = mk(TOI, HOST_B, yawTo(HOST_B, at(STUDIO, 0, 0, 0)), { head: [0, 18, 4], arms: [{ ...REST }, { a: 82, f: 22, e: 6, ef: 8 }], face: fk(t, "grin", 1, mouthAt(t, W.dailleurs, W.millionnaireE)) });
    return r;
  }
  const r = mk(TOI, w.p, yaw, { legs: [st.sw, -st.sw], bob: st.bob, head: [0, w.moving ? -40 : 0, -6 * smooth((t - W.je) / 0.4)], face: fk(t, "smirk", 1, mouthAt(t, W.je, W.disE)) });
  if (!w.moving || t > T.hostIn + 0.6) { const k = smooth((t - T.hostIn - 0.55) / 0.35); const c = r.pose.arms[0]; offer(body(r), 0, ML(r, -0.2, 0.55, 0.26), [0, 1, 0], fwd(r.yaw - 0.3)); r.pose.arms[0] = mixA(c, r.pose.arms[0], k); if (k < 0.6) r.pose.wrist![0] = undefined; }
  return r;
};

// ---- the FDJ desk: the agent and you, seated
const agentSeat = (t: number, e: FaceExpr, o: Partial<Pose> = {}): Rig => mk(AGENT, seatRoot(FDJ[0] + DESK.x, FDJ[2] + DESK.z - SEAT_DZ, SEAT_H, AGENT), 0, { arms: [{ ...DESKA }, { ...DESKA }], head: [2, 0, 0], ...o, face: fk(t, e, 5, o.face?.m) }, true);
const youSeat = (t: number, e: FaceExpr, o: Partial<Pose> = {}): Rig => mk(TOI, seatRoot(FDJ[0] + DESK.x, FDJ[2] + DESK.z + SEAT_DZ, SEAT_H, TOI), Math.PI, { arms: [{ ...DESKA }, { ...DESKA }], head: [2, 0, 0], ...o, face: fk(t, e, 1, o.face?.m) }, true);
const Dk = (x: number, y: number, z: number): V3 => at(FDJ, DESK.x + x, y, DESK.z + z);
/** the lips of a character (for a finger on them) */
const lips = (r: Rig, lean = 0): V3 => ML(r, 0, CYW - 0.075 - 0.02 * lean, 0.19 + 0.12 * lean);

// ---- your family at the table (shots 16, 17)
const FAM: [C4, number][] = [[MERE, 0], [PERE, 1], [MAMIE, 2], [COUSIN, 3], [TOI, 4]];
const seatOf = (i: number, s: C4): { p: V3; yaw: number } => { const [x, z, yaw] = HOME_SEATS[i]; return { p: seatRoot(HOME[0] + x, HOME[2] + z, 0.53, s), yaw }; };

export const sceneAt = (id: number, f: number): Scene => {
  const t = f / FPS, a = A(id), b = E(id), S: Scene = { rigs: [], props: [] }, R = S.rigs;
  switch (id) {
    case 1: case 33: {
      const you = youOut(S, id, t);
      if (id === 1) { // life in the street, seen down the pavement after the cut: two at the bakery's terrace, one on the far pavement
        const look = t > T.vanStop ? 1 : 0;
        ([[PASS[0], 0, -1], [PASS[2], 1, 1]] as [C4, number, number][]).forEach(([s, k, sd], i) => {
          const [cx, cz] = CAFE[k], p = seatRoot(FDJ[0] + cx + sd * 0.58, FDJ[2] + cz, CAFE_SEAT, s), yaw = sd < 0 ? Math.PI / 2 : -Math.PI / 2;
          R.push(mk(s, p, yaw, { arms: [{ ...DESKA }, { ...DESKA }], head: [2, look * headTo(p, yaw, [FDJ[0] + STOP_X, 1.2, FDJ[2] + 4], 70), 3 * Math.sin(t * 1.6 + i)], face: fk(t, look ? "shock" : "smile", 40 + i, look ? undefined : chat(t, i)) }, true));
        });
        const A0 = at(FDJ, DX + 27, 0, 12.4), B0 = at(FDJ, DX + 14, 0, 12.4), w = walk(t, 0, END, A0, B0), s2 = stride(Math.hypot(w.p[0] - A0[0], w.p[2] - A0[2]), 1);
        R.push(mk(PASS[1], w.p, w.yaw, { legs: [s2.sw, -s2.sw], bob: s2.bob, arms: SWING(s2.sw), face: fk(t, "neutral", 42) }));
      }
      if (id === 33 || t < T.grab - 0.25) { R.push(you); break; }
      // the kidnapping: the two jump out of the van, take you under the arms, lift you (your legs pedal) and carry you inside
      const P0: V3 = [you.p[0], 0, you.p[2]], yawC = -1.87, kLift = smooth((t - T.lift) / 0.18), kIn = smooth((t - T.lift) / (T.inVan - T.lift));
      if (t > T.inVan) { S.props = S.props.filter((p) => p.key !== "chq" + you.key); break; } // everybody is inside (the cheque too), the door shuts
      const z = lerp(P0[2], FDJ[2] + 5.75, kIn), floorY = z > FDJ[2] + 4.95 ? 0.43 * smooth((z - FDJ[2] - 4.95) / 0.3) : gy(z - FDJ[2]);
      you.p = [P0[0], floorY + 0.3 * kLift + 0.02 * Math.sin(t * 22) * kLift, z]; you.yaw = yawLerp(you.yaw, yawC, smooth((t - T.grab + 0.25) / 0.25));
      const ped = 38 * Math.sin(t * 19) * kLift; you.pose.legs = [ped, -ped]; you.pose.face = fk(t, "shock", 1); you.pose.head = [-6, 8 * Math.sin(t * 9), 6 * Math.sin(t * 7)];
      S.props = S.props.filter((p) => p.key !== "chq" + you.key); chequeUp(S, you, "100 000 000 €", { wob: 0.12 * Math.sin(t * 13) * kLift });
      R.push(you);
      // the two kidnappers: K1 (tall) at your right, K2 (short) at your left
      [[K1, -1, 0], [K2, 1, 1]].forEach(([s, sd, i]) => {
        const side = sd as number, sk = s as C4, off = loc([0, 0, 0], yawC, side * 0.62, 0, -0.05), spot: V3 = [P0[0] + off[0], 0, P0[2] + off[2]];
        const door: V3 = [FDJ[0] + STOP_X + side * 0.32, 0.43, FDJ[2] + 5.15], land: V3 = [door[0], -0.12, FDJ[2] + 4.72];
        let p: V3, yaw: number, legs: [number, number] = [0, 0], arms = RUN(0), lean = 0, bob = 0;
        const tJ = T.jump + (i as number) * 0.08, tL = tJ + 0.22;
        if (t < tJ) return;
        if (t < tL) { const u = (t - tJ) / 0.22; p = [lerp(door[0], land[0], u), lerp(door[1], land[1], u) + 0.25 * Math.sin(u * Math.PI), lerp(door[2], land[2], u)]; yaw = Math.PI; legs = [30, -10]; arms = RUN(40); }
        else if (t < T.grab) { const u = smooth((t - tL) / (T.grab - tL)), ph = (t - tL) * 20, sw = 40 * Math.sin(ph); p = lerpV(land, spot, u); p[1] = gy(p[2] - FDJ[2]) + 0.04 * Math.abs(Math.sin(ph)); yaw = yawTo(land, spot); legs = [sw, -sw]; arms = RUN(sw); lean = 14; bob = 0; }
        else { const dz = you.p[2] - P0[2], ph = (t - T.lift) * 16, sw = kIn > 0 && kIn < 1 ? 30 * Math.sin(ph) : 0; p = [spot[0], 0, spot[2] + dz]; p[1] = p[2] - FDJ[2] > 4.95 ? 0.43 : gy(p[2] - FDJ[2]); yaw = yawTo(spot, P0); legs = [sw, -sw]; lean = 8; }
        const k = mk(sk, p, yaw, { arms: [arms[0], arms[1]], legs, lean: [lean, 0, 0], bob, head: [4, headTo(p, yaw, [FDJ[0] + DX - 8.2, 1.7, FDJ[2] + 1.0], 40) * (t > T.grab ? 1 : 0), 0], face: fk(t, t > T.lift ? "grin" : "smirk", 6 + (i as number)) });
        if (t > T.grab - 0.12) { const hand = side < 0 ? 1 : 0, g = smooth((t - T.grab + 0.12) / 0.12); const tg = ML(you, side * 0.17, 0.6, -0.03); const c = k.pose.arms[hand]; under(body(k), hand as 0 | 1, tg); k.pose.arms[hand] = mixA(c, k.pose.arms[hand], g); }
        R.push(k);
      });
      break;
    }
    case 4: R.push(hostAt(t, 4)); break;
    case 6: case 7: case 21: {
      const m = id === 7 ? mouthAt(t, W.mais, W.bipE) : undefined, mad = id === 7 && t > W.fils - 0.1;
      const tap = id === 21 ? (t < T.tap - 0.55 ? 0 : t < T.tap ? (t - T.tap + 0.55) / 0.55 : t < T.tap + 0.25 ? 1 : 1 - smooth((t - T.tap - 0.25) / 0.4)) : 0;
      const e: FaceExpr = id === 21 ? (t < W.enregistre + 0.2 ? "stern" : t < T.tap + 0.2 ? "smirk" : "sly") : id === 7 ? (mad ? "stern" : "nervous") : "stern";
      R.push(guyAt(S, id, t, { e, m, head: [GUY_NOD + (id === 7 ? 3 * Math.sin(t * 6) * (m ? 1 : 0) : 0), id === 7 ? 6 * Math.sin(t * 2.6) : 0, id === 21 && t > W.enregistre && t < T.tap - 0.3 ? -8 : 0], tap }));
      if (id === 6) R.push(hostAt(t, 4)); // filmed for the phone (in the studio set): your video keeps playing, « …tu te dis… »
      if (id === 21) R.push(hostAt(t, 21));
      break;
    }
    case 8: {
      const p = at(FDJ, DX - 1.32, 0, 2.38), cam = at(FDJ, DX - 2.35, 0, 4.3), yaw = yawTo(p, cam);
      const r = mk(TOI, p, yaw, { head: [0, 4 * Math.sin(t * 1.3), 3 * Math.sin(t * 2.1)], face: fk(t, "grin", 1, mouthAt(t, W.alors, W.gagnantE)) });
      const k = smooth((t - W.quatre + 0.18) / 0.22), c = r.pose.arms[0];
      if (k > 0) { offer(body(r), 0, ML(r, -0.28, 0.84, 0.16), fwd(yaw), [0, 1, 0]); r.pose.arms[0] = mixA(c, r.pose.arms[0], k); if (k < 0.6) r.pose.wrist![0] = undefined; }
      R.push(r); break;
    }
    case 9: {
      // she slides a plain little envelope to you; you take it, into the pocket, a finger on the lips
      const TK = T.envelope + 0.53; // you take it (was an absolute 15.0 s from v1's timing)
      const g = smooth((t - T.envelope) / 0.45), env0 = Dk(-0.08, DESK.h + 0.004, -0.18), env1 = Dk(0.1, DESK.h + 0.004, 0.08), take = smooth((t - TK) / 0.2), pk = smooth((t - TK - 0.2) / (T.pocket - TK - 0.2));
      const ag = agentSeat(t, t > T.pocket ? "sly" : "smile", { lean: [8, 0, 0], face: fk(t, "smile", 5) });
      const you = youSeat(t, t > T.pocket + 0.1 ? "smile_closed" : "smile", { lean: [8 + 6 * take * (1 - pk), 0, 0], head: [6, 0, 0] });
      let ep = lerpV(env0, env1, g);
      if (t < TK) { under(body(ag), 0, add3(ep, [0, 0.025, -0.02])); }
      else { const c = ag.pose.arms[0]; under(body(ag), 0, add3(env1, [0, 0.03, -0.12])); ag.pose.arms[0] = mixA(c, { ...DESKA }, smooth((t - TK) / 0.3)); }
      const pocket = ML(you, -0.22, 0.4, 0.12);
      if (t > TK - 0.25) { const to = take < 1 ? env1 : lerpV(add3(env1, [0, 0.1, 0.05]), pocket, pk); const c = you.pose.arms[0]; under(body(you), 0, add3(to, [0, 0.02, 0])); you.pose.arms[0] = mixA(c, you.pose.arms[0], smooth((t - TK + 0.25) / 0.25)); if (take >= 1) ep = to; }
      if (t > T.pocket + 0.02) { const c = you.pose.arms[1]; you.pose.arms[1] = mixA(c, reach(body(you), 1, lips(you), { a: 30, f: 90, e: -50, ef: 60 }, true), smooth((t - T.pocket - 0.02) / 0.22)); you.pose.arms[0] = mixA(you.pose.arms[0], { ...LAP }, smooth((t - T.pocket) / 0.25)); }
      if (t < T.pocket) S.props.push({ key: "env", p: ep, q: take < 1 ? eul(-Math.PI / 2, 0.2, 0) : eul(-0.4, 0.3, 0), node: envelope() });
      R.push(ag, you); break;
    }
    case 10: {
      // a colleague brings the giant cheque: you push it back, shaking your head
      const push = smooth((t - T.push) / 0.16), back = smooth((t - T.push - 0.05) / 0.3);
      const w = walk(t, a - 0.3, a + 0.35, Dk(1.75, 0, 0.92), Dk(0.82, 0, 0.92)), p = add3(w.p, [0.18 * back, 0, 0]), st = stride(Math.hypot(w.p[0] - Dk(1.75, 0, 0)[0], 0), w.moving ? 1 : 0);
      const co = mk(COLLEAGUE, p, -Math.PI / 2 + 0.25 * back, { legs: [st.sw, -st.sw], bob: st.bob, lean: [-6 * back, 0, 0], head: [-4, 0, 0], face: fk(t, back > 0.3 ? "nervous" : "grin", 7) });
      const n = fwd(co.yaw + 0.45 * back), c = add3(ML(co, 0, 0.66, 0.2), n, 0.0);
      const { Y } = chequeFront(S, co, "100 000 000 €", [c[0], c[1] + 0.06, c[2]], n);
      const you = youSeat(t, t > T.push - 0.2 ? "nervous" : "smile", { head: [2, -34 + 14 * Math.sin(Math.max(0, t - T.push) * 16) * (t > T.push ? 1 : 0), 0], lean: [4, 0, 0] });
      if (t > T.push - 0.3) { const g = smooth((t - T.push + 0.3) / 0.3), tg = add3(add3(c, n, 0.03), Y, 0.02), cc = you.pose.arms[0]; offer(body(you), 0, tg, [-n[0], -n[1], -n[2]], [0, 1, 0]); you.pose.arms[0] = mixA(cc, you.pose.arms[0], g * (1 - 0.6 * back)); if (g < 0.6) you.pose.wrist![0] = undefined; }
      R.push(co, you, agentSeat(t, "smile", { head: [4, 20, 0] })); void push; break;
    }
    case 11: {
      // the photographer jumps out from behind the door: your hand on his lens
      const you = mk(TOI, at(FDJ, DX - 0.15, 0, 0.98), -0.59, { head: [0, 30, 0], face: fk(t, t > T.lens ? "smirk" : "neutral", 1) });
      const u = smooth((t - a - 0.04) / 0.22), pp = lerpV(at(FDJ, DX + 1.25, 0, 0.45), at(FDJ, DX + 0.72, 0, 1.36), u), py = yawTo(pp, you.p);
      const ph = mk(PHOTOG, [pp[0], 0.05 * Math.sin(u * Math.PI), pp[2]], py, { lean: [10 * u, 0, 0], legs: [20 * (1 - u), -10 * (1 - u)], head: [6, 0, 0], face: fk(t, "grin", 8) });
      const cc = ML(ph, 0, 0.74, 0.24), cq = qB(nrm3(sub3(headAt(you), cc))); clutch(body(ph), 0, "rod", add3(cc, axis(cq, 0), -0.07), axis(cq, 1)); clutch(body(ph), 1, "rod", add3(cc, axis(cq, 0), 0.07), axis(cq, 1));
      const flash = t > a + 0.3 && t < a + 0.36;
      S.props.push({ key: "cam", p: cc, q: cq, node: camera(flash) });
      const lens = add3(cc, axis(cq, 2), 0.14), g = smooth((t - T.lens + 0.2) / 0.2);
      if (g > 0) { const c = you.pose.arms[1]; offer(body(you), 1, lens, axis(cq, 2).map((v) => -v) as V3, [0, 1, 0]); you.pose.arms[1] = mixA(c, you.pose.arms[1], g); if (g < 0.6) you.pose.wrist![1] = undefined; }
      R.push(you, ph); break;
    }
    case 12: {
      // the selfie… back in the pocket
      const p = at(FDJ, DX - 2.0, 0, 1.55), yaw = -0.65, up = smooth((t - T.selfie) / 0.22), away = smooth((t - (T.putAway - 0.3)) / 0.26);
      const you = mk(TOI, p, yaw, { head: [up * (1 - away) * -4, -8 * up * (1 - away), 10 * up * (1 - away)], face: fk(t, up > 0.5 && away < 0.5 ? "grin" : "smirk", 1) });
      const pocket = ML(you, -0.23, 0.42, 0.05), selfie = ML(you, -0.1, 0.84, 0.24), hp = lerpV(pocket, selfie, up * (1 - away));
      const n = nrm3(sub3(headAt(you), hp)), q = qB(n, [0, 1, 0]);
      clutch(body(you), 0, "key", hp, axis(q, 1));
      if (away < 0.97) S.props.push({ key: "phone", p: hp, q, node: phoneSm() });
      R.push(you); break;
    }
    case 13: {
      // you walk away, hands in your pockets, whistling, among the passers-by
      const w = walk(t, a - 0.1, b + 0.25, at(FDJ, DX - 2.45, 0, 1.95), at(FDJ, DX - 3.65, 0, 2.35)), st = stride(Math.hypot(w.p[0] - at(FDJ, DX - 2.45, 0, 0)[0], w.p[2] - FDJ[2] - 1.95), 1);
      const you = mk(TOI, w.p, w.yaw, { legs: [st.sw, -st.sw], bob: st.bob, head: [-4, -30, 6 * Math.sin(t * 5)], face: fk(t, "smile", 1, "O") });
      under(body(you), 0, ML(you, -0.17, 0.42, 0.07)); under(body(you), 1, ML(you, 0.17, 0.42, 0.07)); R.push(you);
      const P: [C4, V3, V3, number][] = [[PASS[0], at(FDJ, DX - 6.4, 0, 1.25), at(FDJ, DX - 4.2, 0, 1.3), 0], [PASS[1], at(FDJ, DX - 0.6, 0, 3.4), at(FDJ, DX - 2.6, 0, 3.7), 0.3], [PASS[2], at(FDJ, DX - 5.3, 0, 3.95), at(FDJ, DX - 3.6, 0, 3.75), 0.6], [PASS[3], at(FDJ, DX - 1.6, 0, 0.7), at(FDJ, DX - 0.4, 0, 0.55), 0.9]];
      P.forEach(([s, A0, B0, ph], i) => { const w2 = walk(t, a - 0.6 - ph, b + 0.6, A0, B0), s2 = stride(Math.hypot(w2.p[0] - A0[0], w2.p[2] - A0[2]) + ph, 1); R.push(mk(s, w2.p, w2.yaw, { legs: [s2.sw, -s2.sw], bob: s2.bob, arms: SWING(s2.sw), face: fk(t, i % 2 ? "neutral" : "smile", 10 + i) })); });
      break;
    }
    case 14: {
      // your file into the little drawer, locked; a finger on the lips
      const ag = agentSeat(t, "neutral", { lean: [16, 0, 0], head: [10, 14, 0] });
      const U = at(FDJ, DRAWER.x, DESK.h, DRAWER.z), open = t < T.shut14 ? 1 : 1 - smooth((t - T.shut14) / 0.2), dx = -0.2 * open;
      const inDrawer: V3 = [U[0] + dx, U[1] + DRAWER.h - 0.06, U[2]], onDesk = Dk(0.22, DESK.h + 0.007, -0.02), lift = smooth((t - T.file) / 0.32), drop = smooth((t - T.file - 0.3) / 0.28);
      let fp = lerpV(onDesk, add3(inDrawer, [0, 0.22, 0]), lift); if (lift >= 1) fp = lerpV(add3(inDrawer, [0, 0.22, 0]), inDrawer, drop);
      const fq = drop >= 1 ? eul(-Math.PI / 2, Math.PI / 2, 0) : eul(-Math.PI / 2 + 0.5 * lift * (1 - drop), Math.PI / 2 * lift, 0);
      S.props.push({ key: "folder", p: fp, q: fq, node: folder() });
      const handle: V3 = [U[0] + dx - DRAWER.d / 2 - 0.04, U[1] + DRAWER.h - 0.09, U[2]], keyP: V3 = [U[0] - DRAWER.d / 2 - 0.05, U[1] + DRAWER.h - 0.06, U[2] + 0.1];
      let tg: V3 = add3(fp, [0, 0.03, 0]);
      if (t > T.file + 0.62) tg = lerpV(add3(inDrawer, [0, 0.12, 0]), handle, smooth((t - T.file - 0.62) / 0.4));
      if (t > T.shut14 + 0.15) tg = lerpV(handle, keyP, smooth((t - T.shut14 - 0.15) / 0.3));
      if (t < T.shut14 + 0.15) under(body(ag), 1, tg); else clutch(body(ag), 1, "key", keyP, [1, 0, 0]);
      if (t > T.shh - 0.25) { const c = ag.pose.arms[0]; ag.pose.arms[0] = mixA(c, reach(body(ag), 0, lips(ag, 1), { a: 30, f: 90, e: -50, ef: 60 }, true), smooth((t - T.shh + 0.25) / 0.25)); ag.pose.head = [lerp(10, 2, smooth((t - T.shh + 0.4) / 0.3)), lerp(14, 0, smooth((t - T.shh + 0.4) / 0.3)), 0]; ag.pose.face = fk(t, "smile_closed", 5, undefined, 0); ag.pose.lean = [lerp(16, 6, smooth((t - T.shh + 0.4) / 0.3)), 0, 0]; }
      R.push(ag); break;
    }
    case 15: {
      // the couple in black silhouettes with their cheque, under the spot
      const man = mk(PASS[2], at(STAGE, -0.46, 0, -0.55), 0.12, { head: [2, 6, 0], face: fk(t, "neutral", 12) }, false, { sil: true, shadow: false });
      const wom = mk(PASS[1], at(STAGE, 0.46, 0, -0.55), -0.12, { head: [2, -6, 3], face: fk(t, "neutral", 13) }, false, { sil: true, shadow: false });
      const c = at(STAGE, 0, 1.02 + 0.01 * Math.sin(t * 1.4), -0.22), q = qB([0, 0.08, 1]), X = axis(q, 0), Y = axis(q, 1), B = add3(c, Y, -CHQ.h / 2 + 0.02);
      clutch(body(man), 1, "rod", add3(B, X, -0.4), X); clutch(body(man), 0, "rod", add3(add3(c, X, -0.56), Y, 0.05), Y);
      clutch(body(wom), 0, "rod", add3(B, X, 0.4), X); clutch(body(wom), 1, "rod", add3(add3(c, X, 0.56), Y, 0.05), Y);
      S.props.push({ key: "chq", p: c, q, node: cheque("130 000 000 €") });
      R.push(man, wom); break;
    }
    case 16: case 17: {
      const zip = smooth((t - T.zip) / 0.35);
      FAM.forEach(([s, i]) => {
        const { p, yaw } = seatOf(i, s), me = s.key === "toi", door = id === 17 && t > T.friendIn + 0.1, look = door && !me ? headTo(p, yaw, at(HOME, 3.3, 1.5, 0.9), 50) * smooth((t - T.friendIn - 0.1) / 0.3) : 0;
        const talk = !me && id === 16 && ((i + Math.floor(t * 1.3)) % 3 === 0);
        const e: FaceExpr = me ? (id === 17 && t > T.hug - 0.1 ? "nervous" : id === 16 && zip > 0.6 ? "smile_closed" : "smile") : door ? (t > T.hug ? "shock" : "smile") : i === 0 || i === 3 ? "laugh" : "smile";
        const r = mk(s, p, yaw, { arms: [{ ...LAP }, { ...LAP }], head: [2 + 2 * Math.sin(t * 2 + i), look + (me ? 18 : 10 * Math.sin(t * 0.9 + i * 2)), 3 * Math.sin(t * 1.4 + i)], lean: [6, 0, 0], face: fk(t, e, 20 + i, talk ? chat(t, i) : undefined) }, true);
        if (me && id === 16 && t > T.zip - 0.3) { // the zip across the lips
          const from = ML(r, 0.09, CYW - 0.075, 0.2), to = ML(r, -0.09, CYW - 0.075, 0.2), g = smooth((t - T.zip + 0.3) / 0.25), back = smooth((t - T.zip - 0.5) / 0.4);
          const c = r.pose.arms[1]; r.pose.arms[1] = mixA(c, mixA(reach(body(r), 1, lerpV(from, to, zip), { a: 30, f: 90, e: -60, ef: 60 }, true), { ...LAP }, back), g);
        }
        if (!me && i === 1) r.pose.arms[0] = { a: 18, f: 60, e: -40, ef: 30 }; // the father with his glass up
        R.push(r);
      });
      if (id === 17) {
        // the « new best friend »: in through the door, a box of chocolates, his arm round your shoulders
        const A0 = at(HOME, 3.25, 0, 0.9), B0 = at(HOME, 1.86, 0, 0.36), w = walk(t, T.friendIn + 0.25, T.friendIn + 1.75, A0, B0), st = stride(Math.hypot(w.p[0] - A0[0], w.p[2] - A0[2]), w.moving ? 1 : 0);
        const yaw = w.moving ? w.yaw : yawLerp(w.yaw, -0.77, smooth((t - T.friendIn - 1.75) / 0.3));
        const fr = mk(AMI, w.p, yaw, { legs: [st.sw, -st.sw], bob: st.bob, head: [0, 0, 6 * smooth((t - T.hug) / 0.3)], face: fk(t, "grin", 30) });
        if (t > T.friendIn) {
          const bx = ML(fr, 0.16, 0.62, 0.3); clutch(body(fr), 1, "rod", bx, fwd(fr.yaw - Math.PI / 2)); S.props.push({ key: "choc", p: add3(bx, [0, 0.03, 0]), q: eul(0, fr.yaw, 0), node: chocolates() });
          const you = R.find((r) => r.key === "toi")!;
          if (t > T.hug - 0.3) { const g = smooth((t - T.hug + 0.3) / 0.3), c = fr.pose.arms[0]; under(body(fr), 0, ML(you, -0.17, 0.72, -0.02)); fr.pose.arms[0] = mixA(c, fr.pose.arms[0], g); fr.pose.lean = [6 * g, 0, -6 * g]; }
          R.push(fr);
        }
      }
      break;
    }
    case 18: {
      const r = mk(FLOMAN, at(FLO, 0, 0.505, 0.35), 0.08, { head: [-6, 0, 4 * Math.sin(t * 3)], bob: 0.012 * Math.abs(Math.sin(t * 6)), face: fk(t, t > A(18) + 0.9 && t < A(18) + 1.5 ? "laugh" : "grin", 40) });
      chequeUp(S, r, "30 000 000 $", { wob: 0.06 * Math.sin(t * 4), dz: 0.2 }); // in front of his cap, which hid the amount
      R.push(r); break;
    }
    case 19: {
      // the queue in front of the porch (author v3: « améliore l'animation quand il donne des billets »): every PER s he peels a
      // note off his wad, holds it out, the one in front takes it, turns away waving it and walks off across the lawn; the queue
      // shuffles up one place
      const PER = 0.5, c = Math.max(0, (t - a + 0.12) / PER), n = Math.floor(c), k = c - n, served = n + smooth((k - 0.5) / 0.4);
      const r = mk(FLOMAN, at(FLO, 0.55, 0.505, 1.0), 0, { head: [12, -4 * Math.sin(k * Math.PI), 0], face: fk(t, t > W.dire ? "nervous" : "smile", 40), lean: [6, 0, 0] });
      const wp = ML(r, 0.16, 0.6, 0.2); clutch(body(r), 1, "key", wp, [0, 0, 1]);
      S.props.push({ key: "wad", p: add3(wp, [0, 0.03, 0]), q: eul(0, 0, 0), node: wad([0.08, 0.064, 0.048, 0.034, 0.022, 0.012][Math.min(5, n)]) });
      const people: C4[] = [QUEUE[0], QUEUE[1], QUEUE[2], QUEUE[3], QUEUE[4], QUEUE[5], PASS[0], PASS[1], PASS[2], PASS[3], OFFICE_P[0], OFFICE_P[1]];
      const Q: V3[] = ([[0.55, 0.33, 1.66], [0.5, 0, 2.45], [0.65, 0, 3.05], [0.85, 0, 3.65], [1.45, 0, 4.15], [2.15, 0, 4.3], [2.85, 0, 4.15], [3.55, 0, 4.3], [4.25, 0, 4.15], [4.95, 0, 4.3], [5.65, 0, 4.15], [6.35, 0, 4.3]] as V3[]).map((q) => at(FLO, ...q));
      const OUT: V3[] = ([[0.55, 0.33, 1.66], [-0.2, 0, 2.3], [-1.6, 0, 2.62], [-3.3, 0, 2.72], [-5.2, 0, 2.6], [-7.5, 0, 2.5]] as V3[]).map((q) => at(FLO, ...q));
      /** a point along a polyline at parameter s (0 .. pts.length - 1), with its heading and the distance walked from the start */
      const along = (P: V3[], s: number) => { const j = Math.max(0, Math.min(P.length - 2, Math.floor(s))), u = Math.max(0, Math.min(1, s - j)), p = lerpV(P[j], P[j + 1], u); let d = Math.hypot(P[j + 1][0] - P[j][0], P[j + 1][2] - P[j][2]) * u; for (let m = 0; m < j; m++) d += Math.hypot(P[m + 1][0] - P[m][0], P[m + 1][2] - P[m][2]); return { p, d, yaw: Math.atan2(P[j + 1][0] - P[j][0], P[j + 1][2] - P[j][2]) }; };
      const give = ML(r, -0.12, 0.66, 0.4), pick = add3(wp, [-0.06, 0.06, 0.02]);
      let front: Rig | null = null;
      people.forEach((s, i) => {
        const slot = i - served;
        if (slot >= 0) { // waiting: a step forward at each shuffle, facing the porch
          const sq = Q.length - 1 - slot; if (sq < 0) return;
          const P = [...Q].reverse(), w = along(P, sq), st = stride(w.d, clamp01(Math.abs(served - Math.round(served)) * 4)), toward = slot > 0.02 ? yawTo(w.p, along(P, Math.min(P.length - 1, sq + 1)).p) : Math.PI;
          const q = mk(s, w.p, toward, { legs: [st.sw, -st.sw], bob: st.bob + 0.004 * Math.sin(t * 3 + i), head: [0, 8 * Math.sin(t * 1.3 + i), 0], face: fk(t, slot < 1 ? "grin" : i % 3 ? "smile" : "grin", 50 + i) });
          if (slot < 0.02 && k < 0.52) { const h = smooth((k - 0.12) / 0.2); offer(body(q), 0, lerpV(ML(q, -0.14, 0.55, 0.12), ML(q, -0.1, 0.66, 0.34), h), [0, 1, 0], fwd(q.yaw)); front = q; }
          else if (slot < 1.2) offer(body(q), 0, ML(q, -0.12, 0.6, 0.24), [0, 1, 0], fwd(q.yaw));
          R.push(q);
        } else if (slot > -3.2) { // served: turns away waving the note, walks off to the left across the lawn
          const w = along(OUT, -slot * 1.7), st = stride(w.d, 1), joy = Math.sin(t * 9 + i);
          const q = mk(s, w.p, w.yaw, { legs: [st.sw, -st.sw], bob: st.bob, arms: SWING(st.sw), head: [-8, 10, 6 * joy], face: fk(t, slot > -0.5 ? "laugh" : "grin", 50 + i) });
          const up = clamp01(-slot * 3), hand = lerpV(ML(q, -0.12, 0.68, 0.3), ML(q, -0.3, 1.42 + 0.04 * joy, 0.1), smooth(up)); under(body(q), 0, hand);
          R.push(q); S.props.push({ key: "billOut" + i, p: add3(hand, [0, 0.06, 0]), q: eul(0, q.yaw, 0.3 * joy), node: bill() });
        }
      });
      // his right hand: to the wad (peel a note), out to the front hand, back
      const hk = k < 0.14 ? lerpV(give, pick, smooth(k / 0.14)) : k < 0.34 ? lerpV(pick, give, smooth((k - 0.14) / 0.2)) : k < 0.56 ? give : lerpV(give, pick, smooth((k - 0.56) / 0.44) * 0.5);
      under(body(r), 0, hk);
      const recv = front ? ML(front as Rig, -0.1, 0.68, 0.34) : give;
      if (k < 0.14) S.props.push({ key: "bill", p: lerpV(add3(wp, [0, 0.07, 0]), hk, smooth(k / 0.14)), q: eul(-1.3, 0, 0.2), node: bill() });
      else if (k < 0.4) S.props.push({ key: "bill", p: k < 0.34 ? add3(hk, [0, 0.02, 0.05]) : lerpV(add3(give, [0, 0.02, 0.05]), recv, smooth((k - 0.34) / 0.06)), q: eul(-1.2 + 0.6 * k, 0.3 * k, 0.3), node: bill() });
      else if (front) S.props.push({ key: "bill", p: recv, q: eul(-0.95, 0.15, 0.3), node: bill() });
      R.push(r); break;
    }
    case 20: {
      // sitting on the edge of the porch, his head in his hands; his brother's hand on his shoulder, he talks to him
      const m = mk(FLOMAN, seatRoot(FLO[0] - 1.25, FLO[2] + 0.95, 0.53, FLOMAN), 0.08, { lean: [20, 0, 0], head: [14, 0, 0], face: fk(t, "nervous", 40, undefined) }, true);
      m.pose.arms[0] = reach(body(m), 0, ML(m, -0.09, 0.8, 0.36), { a: 30, f: 90, e: -60, ef: 60 }); m.pose.arms[1] = reach(body(m), 1, ML(m, 0.09, 0.8, 0.36), { a: 30, f: 90, e: -60, ef: 60 });
      const br = mk(BROTHER, seatRoot(FLO[0] - 2.16, FLO[2] + 0.95, 0.53, BROTHER), 0.3, { lean: [10, 0, 6], head: [6, 22, 4], face: fk(t, "nervous", 41, chat(t, 2)) }, true);
      under(body(br), 1, ML(m, -0.2, 0.66, -0.02)); br.pose.arms[0] = { ...LAP };
      R.push(m, br); break;
    }
    case 22: {
      // Monday morning: you arrive at your desk with your mug
      const A0 = at(OFFICE, 1.7, 0, 2.5), B0 = at(OFFICE, 0.15, 0, 1.2), w = walk(t, a + 0.05, a + 1.75, A0, B0), st = stride(Math.hypot(w.p[0] - A0[0], w.p[2] - A0[2]), w.moving ? 1 : 0);
      const yaw = w.moving ? w.yaw : yawLerp(w.yaw, Math.PI, smooth((t - a - 1.75) / 0.3));
      const you = mk(TOI, w.p, yaw, { legs: [st.sw, -st.sw], bob: st.bob, arms: [SWING(st.sw)[0], { ...REST }], head: [2, 0, 0], face: fk(t, "smile", 1) });
      const mp = ML(you, 0.18, 0.56, 0.22); clutch(body(you), 1, "rod", add3(mp, [0, 0.02, 0]), fwd(yaw + Math.PI / 2)); S.props.push({ key: "mug", p: mp, node: mug() });
      R.push(you);
      R.push(mk(OFFICE_P[0], at(OFFICE, -1.0, 0, -1.5), 0.7, { arms: [{ ...HIP }, { ...REST }], head: [0, 10, 0], face: fk(t, "laugh", 60, chat(t, 1)) }));
      R.push(mk(OFFICE_P[1], at(OFFICE, -1.7, 0, -1.95), 0.95, { head: [4, -10, 0], face: fk(t, "smile", 61) }));
      break;
    }
    case 23: case 24: {
      const you = mk(TOI, seatRoot(OFFICE[0], OFFICE[2] + 0.62, 0.53, TOI), Math.PI, { arms: [{ ...DESKA }, { ...DESKA }], lean: [10, 0, 0], head: [12, 0, 0], face: fk(t, "smirk", 1) }, true);
      if (id === 23) {
        // the resignation letter, torn in two, into the bin
        const L = at(OFFICE, 0, 0.98, 0.28), tear = smooth((t - T.tear) / 0.16), toss = smooth((t - T.tear - 0.3) / 0.35), q = qB([0, 0.25, 1]), X = axis(q, 0), Y = axis(q, 1);
        const bin = at(OFFICE, -0.95, 0.3, 0.45);
        if (tear <= 0) { clutch(body(you), 0, "key", add3(add3(L, X, 0.09), Y, 0.1), Y); clutch(body(you), 1, "key", add3(add3(L, X, -0.09), Y, 0.1), Y); S.props.push({ key: "letter", p: L, q, node: letter(0) }); }
        else [1, -1].forEach((h) => {
          const side = h > 0 ? 0 : 1, c0 = add3(L, X, h * (0.0525 + 0.07 * tear)), c = lerpV(c0, add3(bin, [h * 0.05, 0, 0]), toss), qh = q.clone().multiply(eul(0, 0, -h * 0.3 * tear + toss * 2));
          if (toss < 0.4) clutch(body(you), side as 0 | 1, "key", add3(c, Y, 0.1), Y); else you.pose.arms[side] = mixA(you.pose.arms[side], { ...DESKA }, smooth((toss - 0.4) / 0.4));
          if (toss < 1) S.props.push({ key: "half" + h, p: c, q: qh, node: letter(h > 0 ? 1 : -1) });
        });
        you.pose.face = fk(t, t > T.tear ? "grin" : "smirk", 1);
      } else {
        // the little yellow car: up to your face… into the drawer
        const desk = at(OFFICE, 0.14, 0.79, 0.2), face = at(OFFICE, 0.1, 1.24, 0.3), over = at(OFFICE, 0.48, 0.76, 0.34), lift = smooth((t - T.car) / 0.22), lower = smooth((t - T.car - 0.42) / 0.2);
        const dz = 0.32 * (1 - smooth((t - T.drawerShut) / 0.16)), inD = at(OFFICE, 0.5, 0.62, 0.02 + dz);
        let cp = lerpV(lerpV(desk, face, lift), over, lower); const drop = smooth((t - T.car - 0.64) / 0.08); if (drop > 0) cp = lerpV(over, inD, drop); if (t > T.car + 0.72) cp = inD;
        if (drop <= 0) { clutch(body(you), 0, "key", add3(cp, [0, 0.05, 0]), [1, 0, 0]); you.pose.lean = [10 + 12 * lower, 0, -8 * lower]; }
        else { you.pose.arms[0] = mixA(you.pose.arms[0], { ...DESKA }, smooth((t - T.car - 0.7) / 0.3)); you.pose.lean = [22 - 12 * drop, 0, -8 + 8 * drop]; }
        you.pose.head = [12 - 14 * lift * (1 - lower), 0, 6 * lift * (1 - lower)]; you.pose.face = fk(t, lift > 0.5 && lower < 0.5 ? "grin" : "smirk", 1);
        S.props.push({ key: "car", p: cp, q: eul(0, -0.6 + 1.2 * lift, 0.2 * lift * (1 - lower)), node: toyCar() });
      }
      R.push(you); break;
    }
    case 25: case 26: {
      // the winner of 36 millions at her desk, as every day (26: the wanted time-lapse: her cardigan, her poses change)
      const st = id === 25 ? 0 : Math.min(2, Math.floor((t - a) / ((b - a) / 3))), s = [WIN36, WIN36B, WIN36C][st];
      const r = mk(s, seatRoot(OFFICE[0] - 4.5, OFFICE[2] - 0.62, 0.53, s), 0, { lean: [18, 0, 0], head: [8, 0, 0], face: fk(t, "smile", 70) }, true);
      if (st === 0) { const j = 0.008 * Math.sin(t * 30); under(body(r), 0, at(OFFICE, -4.56, 0.82 + j, -0.12)); under(body(r), 1, at(OFFICE, -4.34, 0.82 - j, -0.12)); }
      else if (st === 1) { r.pose.lean = [24, 0, 6]; r.pose.head = [10, -10, 10]; r.pose.arms[0] = reach(body(r), 0, ML(r, -0.06, 0.74, 0.32), { a: 30, f: 90, e: -60, ef: 60 }); under(body(r), 1, at(OFFICE, -4.3, 0.82, -0.15)); r.pose.face = fk(t, "smile_closed", 70); }
      else { r.pose.lean = [-4, 0, 0]; r.pose.head = [-6, 12, 0]; r.pose.arms = [{ ...LAP }, { a: 18, f: 70, e: -60, ef: 50 }]; r.pose.face = fk(t, "smirk", 70); }
      R.push(r); break;
    }
    case 27: case 28: {
      // voice-over here: the mouth stays closed (author, v2 feedback)
      const you = mk(TOI, seatRoot(HOME[0], HOME[2] - 0.78, 0.53, TOI), 0, { arms: [{ ...LAP }, { ...LAP }], lean: [8, 0, 0], head: [2, 0, 0], face: fk(t, "smile", 1) }, true);
      if (id === 27) {
        // the three jars out from under the table, one by one (left hand for the left jar, right hand for the others)
        you.pose.face = fk(t, t > A(27) + JAR_T[2] + JAR_DUR + 0.1 ? "grin" : "smile", 1); you.pose.head = [14 - 10 * smooth((t - A(27) - JAR_T[2] - JAR_DUR) / 0.3), 3 * Math.sin(t * 2), 0]; you.pose.lean = [12, 0, 0];
        JAR_X.forEach((x, i) => {
          const side = (x < 0 ? 0 : 1) as 0 | 1, u = (t - A(27) - JAR_T[i]) / JAR_DUR, p = jarAt(27, i, t, x, JAR_Z);
          if (!p || u > 1.35) return;
          const hold = u < 1 ? at(HOME, p[0] + (side ? 0.1 : -0.1), p[1] + 0.13, p[2]) : at(HOME, x * 0.6 + (side ? 0.1 : -0.1), 0.7, -0.62);
          const g = u < 1 ? smooth((u + 0.2) / 0.25) : 1 - smooth((u - 1) / 0.35), c = you.pose.arms[side];
          clutch(body(you), side, "rod", hold, [0, 1, 0]); you.pose.arms[side] = mixA(c, you.pose.arms[side], g);
        });
      } else {
        // a note into each jar: « maison », « épargne », « plaisir » (times from the start of the shot; were absolute in v1)
        const a28 = A(28), drops: [number, number, 0 | 1][] = [[a28 + DROPS[0], 0, 0], [a28 + DROPS[1], 1, 0], [a28 + DROPS[2], 2, 1]];
        you.pose.lean = [12, 0, 0]; you.pose.head = [16, 0, 0];
        S.props.push({ key: "wad", p: at(HOME, 0, 0.865, -0.56), q: eul(0, 0.2, 0), node: wad(0.04) });
        for (const [t0, j, side] of drops) {
          const jar = at(HOME, JAR_X[j], 0.842 + 0.3, JAR_Z), from = at(HOME, side ? 0.12 : -0.12, 0.9, -0.56), u = (t - t0) / 0.42;
          if (u < -0.3 || u > 1.2) continue;
          const hp = u < 0.6 ? lerpV(from, jar, smooth(u / 0.6)) : lerpV(jar, from, smooth((u - 0.7) / 0.5));
          const c = you.pose.arms[side]; under(body(you), side, add3(hp, [0, 0.03, 0])); you.pose.arms[side] = mixA(c, you.pose.arms[side], smooth((u + 0.3) / 0.3));
          const bp = u < 0.6 ? hp : lerpV(jar, add3(jar, [0, -0.26, 0]), smooth((u - 0.6) / 0.15));
          if (u < 0.75) S.props.push({ key: "bill" + j, p: bp, q: eul(-Math.PI / 2 + 0.3, 0.4 * j, 0), node: bill() });
        }
      }
      R.push(you); break;
    }
    case 29: {
      const r = mk(UKBOY, at(UK, 0, 0, 1.4), 0.05, { head: [-6, 0, 3 * Math.sin(t * 3)], bob: 0.01 * Math.abs(Math.sin(t * 5)), face: fk(t, t > W.m9 ? "laugh" : "grin", 80) });
      chequeUp(S, r, "9 700 000 £", { wob: 0.05 * Math.sin(t * 4) }); R.push(r); break;
    }
    case 301: case 302: case 303: {
      const where = id === 301 ? at(VILLA, 0.5, 0, 3.1) : id === 302 ? at(CARS, 0.2, 0, 0.4) : at(PARTY, 0, 0, 0.6), cam = id === 301 ? at(VILLA, 0.9, 0, 8.0) : id === 302 ? at(CARS, 1.6, 0, 9.5) : at(PARTY, 0.4, 0, 4.6);
      const dance = id === 303 ? Math.sin(t * 9) : 0, r = mk(UKRICH, [where[0], 0.02 * Math.abs(dance), where[2]], yawTo(where, cam), { arms: [{ ...UP, a: 140 + 15 * dance }, { ...UP, a: 140 - 15 * dance }], legs: [10 * dance, -10 * dance], head: [-8, 0, 8 * dance], face: fk(t, id === 303 ? "laugh" : "grin", 80) });
      R.push(r);
      if (id === 303) PARTY_P.forEach((s, i) => { const p = at(PARTY, [-1.3, 1.25, 0.6][i], 0, [0.1, 0.2, -0.9][i]), d = Math.sin(t * 9 + i * 1.7); R.push(mk(s, [p[0], 0.02 * Math.abs(d), p[2]], yawTo(p, cam) + [0.4, -0.4, 0][i], { arms: [{ ...UP, a: 120 + 20 * d }, { ...REST, a: 30 + 30 * d }], legs: [8 * d, -8 * d], head: [-4, 0, 10 * d], face: fk(t, "laugh", 90 + i) })); });
      // notes flying around him
      for (let i = 0; i < 9; i++) {
        const u = ((t - a) * 0.9 + hh(i, 3)) % 1, ang = hh(i, 5) * Math.PI * 2;
        S.props.push({ key: "fly" + i, p: [where[0] + Math.cos(ang) * (0.3 + 0.5 * u), where[1] + 2.0 - 1.6 * u + 0.1 * Math.sin(t * 7 + i), where[2] + Math.sin(ang) * (0.3 + 0.5 * u) + 0.25], q: eul(t * 3 + i, t * 2 + i * 2, t * 4 + i), node: bill() });
      }
      break;
    }
    case 31: {
      // eight years later (author v3: « améliore-la, 10 fois mieux »): on the back step of the refuse lorry as it comes in, he jumps
      // off, takes the bin at the kerb, tips it back and wheels it to the lift; the lift raises it and tips it into the hopper (some
      // rubbish falls in) while he turns to us, fed up
      const j = T.jumpL, lx = UK[0] + lorryX(t), Lz = UK[2] + LORRY_Z, L = binLift(t);
      const stepP: V3 = [lx + 4.2, -0.12 + 0.5, Lz - RCV.stepZ], land: V3 = [UK[0] + 5.25, -0.12, UK[2] + 3.78];
      const B0: V3 = [UK[0] + 5.3, 0, UK[2] + 3.25], B1: V3 = [L.pv[0] + 0.7, -0.12, L.pv[2]];
      const ground = (z: number) => -0.12 * smooth((z - UK[2] - 3.5) / 0.12);
      const camP = camAt(31, f).pos, Y0 = new THREE.Vector3(0, 1, 0), Z0 = new THREE.Vector3(0, 0, 1);
      /** the bin: where it stands (its handle-side bottom), its heading, its tilt back on the wheels */
      let bp: V3 = B0, bq = eul(0, Math.PI, 0), handle: V3 = [B0[0], 0.96, B0[2] + 0.02], bpsi = Math.PI;
      if (t > j + BIN.pull) {
        const u = smooth((t - j - BIN.pull) / (BIN.on - BIN.pull - 0.04)), tilt = 0.5 * (1 - smooth((t - j - BIN.on + 0.1) / 0.12));
        bpsi = Math.PI + (Math.PI / 2) * u; const z = lerp(B0[2], B1[2], u); bp = [lerp(B0[0], B1[0], u), ground(z), z];
        if (t > j + BIN.on) { // on the lift: raised, then tipped about the pivot
          const o: V3 = [L.pv[0] + 0.7, L.pv[1] - 1.0, L.pv[2]], c = Math.cos(L.th), s = Math.sin(L.th), dx = o[0] - L.pv[0], dy = o[1] - L.pv[1];
          bp = [L.pv[0] + dx * c - dy * s, L.pv[1] + dx * s + dy * c, o[2]]; bq = new THREE.Quaternion().setFromAxisAngle(Z0, L.th).multiply(new THREE.Quaternion().setFromAxisAngle(Y0, -Math.PI / 2));
        } else bq = eul(-tilt, bpsi, 0);
        const hd: V3 = [-Math.sin(bpsi), 0, -Math.cos(bpsi)]; handle = add3(add3(bp, [0, 0.96 * Math.cos(tilt) - 0.02, 0]), hd, 0.02 + 0.96 * Math.sin(tilt));
      } else if (t > j + BIN.grab) { const tilt = 0.5 * smooth((t - j - BIN.grab) / 0.1); bq = eul(-tilt, Math.PI, 0); handle = [B0[0], 0.96 * Math.cos(tilt), B0[2] + 0.02 + 0.96 * Math.sin(tilt)]; }
      S.props.push({ key: "wbin", p: bp, q: bq, node: wheelieBin() });
      let r: Rig;
      if (t < j) { // riding on the step, a hand on the rail, swaying with the lorry
        const sway = Math.sin(t * 7) * (1 - smooth((t - T.stopL) / 0.2));
        r = mk(UKBOY, stepP, Math.PI - 0.6, { head: [2, headTo(stepP, Math.PI - 0.6, camP, 50) * 0.6, 4 * sway], lean: [0, 0, 6 + 4 * sway], legs: [6, -4], face: fk(t, "neutral", 80) });
        clutch(body(r), 1, "rod", [lx + 4.1, 1.45, Lz - 1.2], [0, 1, 0]);
      } else if (t < j + BIN.land) { const u = (t - j) / BIN.land; r = mk(UKBOY, [lerp(stepP[0], land[0], u), lerp(stepP[1], land[1], u) + 0.25 * Math.sin(u * Math.PI), lerp(stepP[2], land[2], u)], lerp(Math.PI - 0.6, Math.PI, u), { legs: [24, -14], arms: RUN(35), face: fk(t, "neutral", 80) }); }
      else if (t < j + BIN.on + 0.05) { // to the bin's handle, then wheeling it to the lift, walking beside it (not hiding it)
        const hd: V3 = [-Math.sin(bpsi), 0, -Math.cos(bpsi)], pp: V3 = [Math.cos(bpsi), 0, -Math.sin(bpsi)], k = smooth((t - j - BIN.pull) / 0.15);
        const back = 0.4 - 0.12 * k, side = PULL_SIDE * k, foot = add3(add3([handle[0], 0, handle[2]], hd, back), pp, side);
        const a0 = smooth((t - j - BIN.land) / (BIN.grab - BIN.land)), x = t < j + BIN.grab ? lerp(land[0], foot[0], a0) : foot[0], z = t < j + BIN.grab ? lerp(land[2], foot[2], a0) : foot[2];
        const p: V3 = [x, ground(z), z], st = stride(Math.hypot(p[0] - land[0], p[2] - land[2]) * 1.6, 1);
        r = mk(UKBOY, p, bpsi + Math.atan2(-side, back), { legs: [st.sw, -st.sw], bob: st.bob, lean: [8, 0, 0], head: [6, 0, 0], face: fk(t, "neutral", 80) }); // facing the bin (author v5: he had his back to it)
        if (t > j + BIN.grab - 0.05) { clutch(body(r), 0, "rod", add3(handle, pp, -0.12), pp); clutch(body(r), 1, "rod", add3(handle, pp, 0.12), pp); }
      } else { // lets go, steps back to the kerb and turns to us: eight years later, fed up
        const u = smooth((t - j - BIN.on - 0.05) / 0.35), P0: V3 = [B1[0] + 0.3, -0.12, B1[2] + PULL_SIDE], P1: V3 = [B1[0] + 0.75, -0.12, B1[2] - 0.45], p = lerpV(P0, P1, u), st = stride(Math.hypot(p[0] - P0[0], p[2] - P0[2]) * 1.8, 1 - u * 0.6);
        const yaw = yawLerp(-Math.PI / 2 + Math.atan2(-PULL_SIDE, 0.28), yawTo(p, camP), smooth((t - j - BIN.on - 0.1) / 0.3)), sigh = smooth((t - j - 1.6) / 0.25);
        r = mk(UKBOY, p, yaw, { legs: [st.sw, -st.sw], bob: st.bob, lean: [6 + 8 * sigh, 0, 0], head: [6 + 10 * sigh, -12 * Math.sin(t * 5) * (1 - sigh) * u, 0], face: fk(t, "nervous", 80) });
      }
      // a few bits of rubbish fall out of the bin into the hopper
      [["bag", 0.08], ["box", 0.14], ["bottle", 0.2], ["bag2", 0.27]].forEach(([k, d], i) => {
        const dt = t - j - BIN.tip - 0.2 - (d as number); if (dt <= 0 || dt > 0.5) return;
        const o: V3 = [L.pv[0] + 0.34, L.pv[1], L.pv[2] + (i - 1.5) * 0.12], c = Math.cos(L.th), s = Math.sin(L.th), m: V3 = [L.pv[0] + (o[0] - L.pv[0]) * c, L.pv[1] + (o[0] - L.pv[0]) * s, o[2]];
        S.props.push({ key: "trash" + k, p: [m[0] - 1.1 * dt, m[1] - 0.5 * dt - 4.9 * dt * dt, m[2]], q: eul(dt * 6 + i, dt * 4, i), node: rubbish(i) });
      });
      R.push(r); break;
    }
    case 32: {
      // the agent hands you the giant cheque again… and you take it, all happy, and off to the doors
      const ag = mk(AGENT, Dk(0.3, 0, 0.95), -Math.PI / 2 + 0.35, { head: [2, 25, 0], face: fk(t, "smile", 5) });
      const take = t > T.hand, up = smooth((t - T.hand - 0.05) / 0.35);
      const cH = ML(ag, 0, 0.66, 0.2), nH = fwd(ag.yaw);
      const P1: V3 = Dk(0.35, 0, 1.75), P2: V3 = [FDJ[0] + DX - 0.24, 0, FDJ[2] - 1.84], w = walk(t, T.hand + 0.65, b + 0.05, P1, P2), st = stride(Math.hypot(w.p[0] - P1[0], w.p[2] - P1[2]), w.moving ? 1 : 0);
      const face0 = yawTo(P1, ag.p), yaw = t < T.hand + 0.45 ? face0 : w.moving ? yawLerp(w.yaw, 0.13, smooth((t - b + 0.6) / 0.6)) : yawLerp(face0, w.yaw, smooth((t - T.hand - 0.45) / 0.25));
      const you = mk(TOI, w.p, yaw, { legs: [st.sw, -st.sw], bob: st.bob, head: [0, take ? 0 : 0, 0], face: fk(t, take && t < T.hand + 0.6 ? "laugh" : "grin", 1) });
      if (!take) {
        chequeFront(S, ag, "100 000 000 €", cH, nH);
        const reachK = smooth((t - T.hand + 0.3) / 0.3), qc = qB(nH), X = axis(qc, 0);
        if (reachK > 0) { const c0 = you.pose.arms[0], c1 = you.pose.arms[1]; under(body(you), 0, add3(cH, X, 0.6)); under(body(you), 1, add3(cH, X, -0.6)); you.pose.arms[0] = mixA(c0, you.pose.arms[0], reachK); you.pose.arms[1] = mixA(c1, you.pose.arms[1], reachK); }
      } else {
        if (up < 1) { // from her hands to above your head
          // from her hands to in front of your chest (you come out with it there: the first frame; you brandish it outside)
          const h = chestOf(you), qc = qB(lerpV(nH, h.n, up)), X = axis(qc, 0), Y = axis(qc, 1), c = lerpV(cH, h.c, up), B = add3(c, Y, -CHQ.h / 2 + 0.01);
          clutch(body(you), 0, "rod", add3(B, X, -0.34), X); clutch(body(you), 1, "rod", add3(B, X, 0.34), X); S.props.push({ key: "chq" + you.key, p: c, q: qc, node: cheque("100 000 000 €") });
        } else chequeChest(S, you, "100 000 000 €", 0.04 * Math.sin(t * 3));
        ag.pose.face = fk(t, t < T.hand + 0.5 ? "smile_closed" : "smile", 5);
      }
      R.push(ag, you); break;
    }
  }
  // the paused street on the studio backdrop (shots 4, 6) shows you being carried off (author v3): the cast of shot 1 at the pause
  // is added at the FDJ, far from the studio, where only the film camera sees it
  if (id === 4 || id === 6) { const P = sceneAt(1, PAUSE_F - 1); P.rigs.forEach((r) => R.push({ ...r, key: "pz" + r.key })); P.props.forEach((q) => S.props.push({ ...q, key: "pz" + q.key })); }
  return S;
};

// ---------------- the render
const contactTex = () => ctex("emContact", 256, 256, (g) => { const q = g.createRadialGradient(128, 128, 4, 128, 128, 124); q.addColorStop(0, "rgba(24,16,48,0.55)"); q.addColorStop(1, "rgba(24,16,48,0)"); g.clearRect(0, 0, 256, 256); g.fillStyle = q; g.fillRect(0, 0, 256, 256); });
const SIL = new THREE.MeshBasicMaterial({ color: "#000000" });
/** a character drawn as a pure black silhouette (shot 15): every material swapped for an unlit black, so no face, no outline */
const Sil: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => { ref.current?.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh) m.material = SIL; }); });
  return <group ref={ref}>{children}</group>;
};
export const CrayonCast: React.FC<{ scene: Scene }> = ({ scene }) => {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => { ref.current?.traverse((o) => o.layers.set(NOINK)); });
  return (
    <group ref={ref}>
      {scene.rigs.map((r) => {
        const rig = <CharRig b={builtOf(r.s, r.sit)} pose={r.pose} headK={r.headK} />;
        return (
          <group key={r.key + String(r.sit)} position={r.p} rotation={[0, r.yaw, 0]} scale={r.sc}>
            <group rotation={r.tilt ?? [0, 0, 0]}>
              {r.shadow === false || r.sit === true ? null : (
                <mesh position={[0, 0.014, 0.01]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={0.5}>
                  <planeGeometry args={[0.46, 0.24]} /><meshBasicMaterial map={contactTex()} transparent depthWrite={false} />
                </mesh>
              )}
              {r.sil ? <Sil>{rig}</Sil> : rig}
            </group>
          </group>
        );
      })}
      {scene.props.map((q) => (
        <group key={q.key} position={q.p} {...(q.q ? { quaternion: q.q } : { rotation: q.r ?? [0, 0, 0] })} scale={q.sc ?? 1}>{q.node}</group>
      ))}
    </group>
  );
};
void END; void lerp; void breathe;
