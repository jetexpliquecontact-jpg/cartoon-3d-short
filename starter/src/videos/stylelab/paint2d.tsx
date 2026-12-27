// Style lab round 4 (2D): model 4 « haricot complet » (the base bean head, a full body: sleeves, elbows, hands with fingers,
// pants with a pelvis, real shoes) in 4 line treatments, all with soft form shadows, cast shadows and reflections
// (warm highlight crescent, glossy specular spots, catchlights, optional coloured rim light) and DETAILED outfits
// (seams, stitching, pockets, zips with teeth, cuffs, quilting, cable knit, reflective bands, laces...).
// SVG; character origin = between the feet, y down; ~1050 units tall before scaling.
import React from "react";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { LAB_FONT } from "./StyleLab";

type V = [number, number];
const fm = (n: number) => (Math.round(n * 10) / 10).toString();
const P = (pts: V[], close = true) => "M" + pts.map((p) => `${fm(p[0])} ${fm(p[1])}`).join("L") + (close ? "Z" : "");
const ELL = (cx: number, cy: number, rx: number, ry: number) =>
  `M${fm(cx - rx)} ${fm(cy)}A${fm(rx)} ${fm(ry)} 0 1 0 ${fm(cx + rx)} ${fm(cy)}A${fm(rx)} ${fm(ry)} 0 1 0 ${fm(cx - rx)} ${fm(cy)}Z`;
const hx = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
const mul = (c: string, k: number) => { const [r, g, b] = hx(c); return toHex(r * k, g * k, b * k); };
const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return toHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
/** shadows go a little violet (never brown-grey): vivid look */
const shadeOf = (c: string, k: number) => mix(mul(c, k), "#4a3aa8", 0.14);
const rad = (d: number) => (d * Math.PI) / 180;
const along = (a: V, b: V, t: number): V => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const perp = (a: V, b: V): V => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [-dy / L, dx / L]; };
const add = (a: V, b: V, k = 1): V => [a[0] + b[0] * k, a[1] + b[1] * k];
const capsule = (a: V, b: V, w0: number, w1 = w0) => {
  const n = perp(a, b), r0 = w0 / 2, r1 = w1 / 2;
  return `M${fm(a[0] + n[0] * r0)} ${fm(a[1] + n[1] * r0)}L${fm(b[0] + n[0] * r1)} ${fm(b[1] + n[1] * r1)}A${fm(r1)} ${fm(r1)} 0 0 0 ${fm(b[0] - n[0] * r1)} ${fm(b[1] - n[1] * r1)}` +
    `L${fm(a[0] - n[0] * r0)} ${fm(a[1] - n[1] * r0)}A${fm(r0)} ${fm(r0)} 0 0 0 ${fm(a[0] + n[0] * r0)} ${fm(a[1] + n[1] * r0)}Z`;
};
const Q = (a: V, m: V, b: V) => `M${fm(a[0])} ${fm(a[1])}Q${fm(m[0])} ${fm(m[1])} ${fm(b[0])} ${fm(b[1])}`;
const L2 = (a: V, b: V) => `M${fm(a[0])} ${fm(a[1])}L${fm(b[0])} ${fm(b[1])}`;

export type Look4 = {
  key: string; title: string; line: string; mode: "thin" | "sketch" | "color" | "none";
  lw: number; ink: string; soft: number; sh: number; off: V; hi: number; rim: string; rimK: number; gloss: number;
};
export const LOOKS4: Record<string, Look4> = {
  A: { key: "A", title: "4A · TRAIT FIN", line: "trait prune très fin, ombres douces, reflets brillants", mode: "thin",
    lw: 2.6, ink: "#2a1c30", soft: 6, sh: 0.76, off: [-18, -15], hi: 0.4, rim: "#fff", rimK: 0, gloss: 0.75 },
  B: { key: "B", title: "4B · CRAYONNÉ", line: "trait crayon un peu brouillon, ombres et reflets", mode: "sketch",
    lw: 2.4, ink: "#34243c", soft: 3, sh: 0.74, off: [-18, -15], hi: 0.35, rim: "#fff", rimK: 0, gloss: 0.7 },
  C: { key: "C", title: "4C · TRAIT COULEUR", line: "contours de la couleur du vêtement, lumière chaude + reflet bleu", mode: "color",
    lw: 2.8, ink: "#000", soft: 8, sh: 0.72, off: [-20, -16], hi: 0.45, rim: "#86e8ff", rimK: 0.5, gloss: 0.85 },
  D: { key: "D", title: "4D · PEINT", line: "sans contour : les volumes sont faits par la lumière", mode: "none",
    lw: 0, ink: "#000", soft: 12, sh: 0.64, off: [-24, -20], hi: 0.55, rim: "#ffd59a", rimK: 0.65, gloss: 0.85 },
};

export type Expr = "grin" | "laugh" | "smirk" | "shock" | "smile";
export type C4 = {
  key: string; skin: string; hair: "spiky" | "puffs" | "curly" | "bald" | "pony" | "minicurl" | "crew" | "bob" | "curtain" | "flow" | "twoblock" | "surf" | "surf2" | "surf3" | "surf4" | "fluffy" | "fluffy2"; hairC: string; hat?: string;
  top: "tee" | "puffer" | "track" | "cardigan" | "hivis" | "argyle" | "jacket"; topC: string; acc?: string; shirt?: string;
  pants: string; pantsKind: "jeans" | "jogger" | "track" | "cargo" | "slacks" | "knickers";
  shoe: string; sole: string; shoeKind: "sneaker" | "boot" | "leather" | "sock";
  glasses?: "rect" | "round" | "oval"; beard?: boolean; mustache?: string; hoops?: boolean; lashes?: boolean; bow?: string;
  bag?: string; chain?: boolean; walkie?: boolean; cane?: boolean;
  expr: Expr; arms: [V, V]; h: number;
  /** golf outfits (3D only): vest pattern [diamonds, crossing lines], long socks, tweed check lines, tie, frock coat (long),
   *  stout build, hat kind (hat = its colour), walrus moustache */
  argyle?: [string, string]; socks?: string; check?: string; tie?: string; frock?: boolean; build?: "stout";
  hatKind?: "cap" | "flatcap" | "tophat" | "officer"; hatBand?: string; walrus?: boolean;
  /** chess short: bare legs under short trousers */
  shorts?: boolean;
  /** wider straight legs falling on the shoe; washed-out denim; matte cotton top (3D only) */
  loose?: boolean; washed?: boolean; /** matte cotton top */ matte?: boolean;
  /** North Korea short: a leather belt, a red armband (left arm), the height of the long socks (shoeKind "sock") */
  belt?: string; armband?: string;
  /** EuroMillions short: a knitted balaclava (its colour) over the whole head, one slit for the eyes; use with hair "bald" */
  mask?: string;
};
export const CAST4: C4[] = [
  { key: "copine", skin: "#7d4a2c", hair: "puffs", hairC: "#1c1216", acc: "#ff8ec2", top: "puffer", topC: "#ff4f8b", pants: "#14b8a6", pantsKind: "jogger",
    shoe: "#ffffff", sole: "#ff4f8b", shoeKind: "sneaker", hoops: true, lashes: true, bag: "#ffd23f", expr: "laugh", arms: [[16, 6], [42, -78]], h: 0.95 },
  // the generic presenter of this starter kit: make your own (hair, glasses, clothes) and keep it the same in every video
  { key: "presenter", skin: "#e9b98f", hair: "twoblock", hairC: "#2b1d14", top: "tee", topC: "#2f7d6d", pants: "#3a4a6e", pantsKind: "jeans",
    shoe: "#f2efe8", sole: "#2a2630", shoeKind: "sneaker", expr: "grin", arms: [[124, 36], [14, 6]], h: 1 },
  { key: "heros", skin: "#b46e42", hair: "curly", hairC: "#1c1216", top: "track", topC: "#2742c0", acc: "#ffffff", pants: "#2742c0", pantsKind: "track",
    shoe: "#ffffff", sole: "#ff4a3d", shoeKind: "sneaker", beard: true, chain: true, expr: "smirk", arms: [[42, -78], [42, -78]], h: 1.04 },
  { key: "ouvriere", skin: "#e0a27a", hair: "pony", hairC: "#b8441f", hat: "#ffd23f", top: "hivis", topC: "#ff7a1a", shirt: "#2f6fd8", pants: "#34466e", pantsKind: "cargo",
    shoe: "#7a4a26", sole: "#3a2416", shoeKind: "boot", lashes: true, walkie: true, expr: "smile", arms: [[42, -78], [96, 78]], h: 0.97 },
  { key: "papi", skin: "#f4cba7", hair: "bald", hairC: "#eef0f5", top: "cardigan", topC: "#f5a623", shirt: "#eef4ff", bow: "#e0343a", pants: "#7a4e2e", pantsKind: "slacks",
    shoe: "#5a3420", sole: "#2a1a10", shoeKind: "leather", glasses: "round", mustache: "#f4f4f6", cane: true, expr: "shock", arms: [[150, 30], [10, 2]], h: 0.9 },
];

// the body (model 4, fuller): heights in units, ground at 0, y down
const B = { W: 360, H: 334, sq: 2.25, egg: 0.06, sink: 0.07, rB: 120, rM: 116, rT: 90, capT: 44, capB: 30, yShoulder: -696,
  yWaist: -446, yCrotch: -352, ankle: -26, legGap: 44, footX: 50, legW0: 58, legW1: 44, armW: 27, a1: 158, a2: 146, handR: 20, shoeW: 100, shoeH: 46 };
const HEM: Record<C4["top"], number> = { tee: -414, puffer: -372, track: -398, cardigan: -366, hivis: -392, argyle: -414, jacket: -380 };

// ---------- rendering ----------
type Gl = [number, number, number, number, number?, number?]; // cx, cy, rx, ry, rotation, opacity factor
type PO = { k?: number; shK?: number; gloss?: Gl[]; det?: React.ReactNode[]; noLine?: boolean; noHi?: boolean; lineCol?: string; clip?: string };
type Ctx = { out: React.ReactNode[]; id: string; n: number; L: Look4 };
const uid = (c: Ctx) => `${c.id}_${c.n++}`;

function part(c: Ctx, d: string, col: string, o: PO = {}) {
  const L = c.L, id = uid(c), k = o.k ?? 1, g: React.ReactNode[] = [];
  const lc = o.lineCol ?? (L.mode === "color" ? mix(mul(col, 0.42), "#2a1c30", 0.25) : L.ink);
  const lined = L.mode !== "none" && !o.noLine;
  if (lined) g.push(<path key="l" d={d} fill="none" stroke={lc} strokeWidth={2 * L.lw} strokeLinejoin="round" />);
  g.push(<clipPath key="c" id={id}><path d={d} /></clipPath>);
  if (!o.noHi && L.hi > 0) g.push(<mask key="mh" id={id + "h"} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000}>
    <path d={d} fill="#fff" /><path d={d} fill="#000" transform={`translate(${9 * k} ${8 * k})`} /></mask>);
  if (L.mode === "sketch") g.push(<mask key="ms" id={id + "s"} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000}>
    <path d={d} fill="#fff" /><path d={d} fill="#000" transform={`translate(${L.off[0] * k} ${L.off[1] * k})`} /></mask>);
  if (L.rimK > 0) g.push(<mask key="mr" id={id + "r"} maskUnits="userSpaceOnUse" x={-4000} y={-4000} width={8000} height={8000}>
    <path d={d} fill="#fff" /><path d={d} fill="#000" transform={`translate(${-7 * k} ${-2 * k})`} /></mask>);
  g.push(<g key="f" clipPath={`url(#${id})`}>
    <path d={d} fill={shadeOf(col, o.shK ?? L.sh)} />
    <path d={d} fill={col} transform={`translate(${L.off[0] * k} ${L.off[1] * k})`} filter={`url(#b${L.soft})`} />
    {L.mode === "sketch" && k >= 0.4 && <path d={d} fill="url(#hatch)" opacity={0.28} mask={`url(#${id}s)`} />}
    {!o.noHi && L.hi > 0 && <g filter="url(#b3)"><path d={d} fill={mix(col, "#fff4dc", 0.7)} opacity={L.hi} mask={`url(#${id}h)`} /></g>}
    {L.rimK > 0 && <g filter="url(#b3)"><path d={d} fill={L.rim} opacity={L.rimK} mask={`url(#${id}r)`} /></g>}
    {o.det}
    {(o.gloss ?? []).map((q, i) => <ellipse key={"g" + i} cx={q[0]} cy={q[1]} rx={q[2]} ry={q[3]} transform={q[4] ? `rotate(${q[4]} ${q[0]} ${q[1]})` : undefined}
      fill="#ffffff" opacity={L.gloss * (q[5] ?? 1)} filter="url(#b3)" />)}
  </g>);
  // the sketch: a second, lighter pencil pass that does not sit exactly on the first
  if (lined && L.mode === "sketch") g.push(<path key="l2" d={d} fill="none" stroke={lc} strokeWidth={L.lw * 0.85} opacity={0.5} filter="url(#rO)" transform="translate(1.5 -1)" />);
  c.out.push(o.clip ? <g key={id} clipPath={`url(#${o.clip})`}>{g}</g> : <g key={id}>{g}</g>);
}
/** a detail line (seam, fold, stitching): a darker tone of the cloth, never the black ink */
const det = (c: Ctx, d: string, col: string, w = 3, dash?: string, op = 1) =>
  <path key={uid(c)} d={d} fill="none" stroke={col} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dash} opacity={op} />;
/** a soft cast shadow of `shape` on the surface `onto` */
function cast(c: Ctx, onto: string, shape: string, col: string, dx: number, dy: number, op = 0.7, blur = 6) {
  const id = uid(c);
  c.out.push(<g key={id}><clipPath id={id}><path d={onto} /></clipPath>
    <g clipPath={`url(#${id})`}><path d={shape} fill={col} opacity={op} transform={`translate(${dx} ${dy})`} filter={`url(#b${blur})`} /></g></g>);
}
const defClip = (c: Ctx, d: string) => { const id = uid(c); c.out.push(<clipPath key={id} id={id}><path d={d} /></clipPath>); return id; };

/** « tête patate »: a lumpy, lopsided head outline per character. a[k-1] / ph[k-1] = amplitude / phase of the k-th
 *  radial harmonic (k = 1..5), tilt = the outline turns a few degrees while the face stays upright, sx/sy = stretch. */
export type Potato = { a: number[]; ph: number[]; tilt: number; sx: number; sy: number };
export const POTATO: Record<string, Potato> = {
  presenter: { a: [0.02, 0.05, 0.035, 0.018, 0.01], ph: [0.6, 2.2, 0.4, 1.9, 3.1], tilt: 5, sx: 1, sy: 1.04 },   // taller, bump top-right
  copine: { a: [0.035, 0.045, 0.035, 0.02, 0.012], ph: [1.4, 0.3, 2.6, 0.8, 1.2], tilt: -5, sx: 1.06, sy: 0.96 },   // round cheeks, flatter crown
  heros: { a: [0.03, 0.06, 0.025, 0.02, 0.01], ph: [-1.6, 3.0, 1.1, 2.4, 0.2], tilt: 3, sx: 1.04, sy: 0.97 },     // square jaw
  ouvriere: { a: [0.025, 0.04, 0.04, 0.015, 0.012], ph: [2.0, 1.2, 3.4, 0.5, 2.2], tilt: -6, sx: 0.98, sy: 1.02 },
  papi: { a: [0.06, 0.04, 0.03, 0.02, 0.012], ph: [1.57, 0.2, 1.4, 2.8, 1.0], tilt: 4, sx: 1.02, sy: 1.0 },      // pear: heavy jowls
};
let SHAPE: Potato | null = null;
export const POTATO_K = 1.7; // how lumpy
const potatoR = (th: number) => { if (!SHAPE) return 1; let f = 1; SHAPE.a.forEach((a, k) => { f += POTATO_K * a * Math.cos((k + 1) * th + SHAPE!.ph[k]); }); return f; };
const headPts = (cy: number, n = 96): V[] => {
  const pts: V[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, co = Math.cos(a), si = Math.sin(a);
    const y = (B.H / 2) * Math.sign(si) * Math.pow(Math.abs(si), 2 / B.sq);
    let x = (B.W / 2) * Math.sign(co) * Math.pow(Math.abs(co), 2 / B.sq) * (1 - B.egg * (y / (B.H / 2))), yy = y;
    if (SHAPE) {
      const f = potatoR(a), t = rad(SHAPE.tilt), X = x * f * SHAPE.sx, Y = yy * f * SHAPE.sy;
      x = X * Math.cos(t) - Y * Math.sin(t); yy = X * Math.sin(t) + Y * Math.cos(t);
    }
    pts.push([x, cy + yy]);
  }
  return pts;
};
/** where the head outline crosses the height y, on one side (side -1 = screen left) */
const headX = (cy: number, y: number, side: number) => {
  const pts = headPts(cy, 180); let best = 0;
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    if ((a[1] - y) * (b[1] - y) > 0 || a[1] === b[1]) continue;
    const x = a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0]);
    if (x * side > best * side) best = x;
  }
  return best;
};
const headHalfW = (cy: number, y: number) => Math.max(-headX(cy, y, -1), headX(cy, y, 1));
const torsoR = (u: number) => (1 - u) * (1 - u) * B.rB + 2 * u * (1 - u) * B.rM + u * u * B.rT;
const torsoPath = (y0: number, h: number) => {
  const N = 24, pts: V[] = [];
  for (let i = 0; i <= N; i++) pts.push([torsoR(i / N), y0 - (i / N) * h]);
  for (let i = 1; i < N; i++) { const a = (i / N) * Math.PI; pts.push([Math.cos(a) * B.rT, y0 - h - Math.sin(a) * B.capT]); }
  for (let i = N; i >= 0; i--) pts.push([-torsoR(i / N), y0 - (i / N) * h]);
  for (let i = 1; i < N; i++) { const a = Math.PI + (i / N) * Math.PI; pts.push([Math.cos(a) * B.rB, y0 - Math.sin(a) * B.capB]); }
  return P(pts);
};

function hand(c: Ctx, Hn: V, dir: V, side: number, skin: string) {
  const r = B.handR, L = Math.hypot(dir[0], dir[1]) || 1, d: V = [dir[0] / L, dir[1] / L];
  const rot = (v: V, deg: number): V => { const k = rad(deg), co = Math.cos(k), si = Math.sin(k); return [v[0] * co - v[1] * si, v[0] * si + v[1] * co]; };
  const sub: string[] = [ELL(Hn[0] + d[0] * 3, Hn[1] + d[1] * 3, r, r * 1.08)];
  for (let i = 0; i < 4; i++) {
    const f = rot(d, (i - 1.5) * 17), a = add(Hn, f, r * 0.45), b = add(Hn, f, r * 0.45 + r * (i === 0 || i === 3 ? 1.0 : 1.2));
    sub.push(capsule(a, b, r * 0.5));
  }
  const t = rot(d, -side * 72); sub.push(capsule(add(Hn, t, r * 0.3), add(Hn, t, r * 1.3), r * 0.55));
  part(c, sub.join(""), skin, { k: 0.3, gloss: [[Hn[0] - 4, Hn[1] - 5, r * 0.35, r * 0.25, 0, 0.5]],
    det: [det(c, Q(add(Hn, rot(d, 30), r * 0.2), add(Hn, d, r * 0.5), add(Hn, rot(d, -30), r * 0.2)), mul(skin, 0.7), 2.4, undefined, 0.7)] });
}

function shoe(c: Ctx, s: C4, side: number) {
  const x = side * (B.footX + 6), w = B.shoeW, h = s.shoeKind === "boot" ? B.shoeH * 1.35 : s.shoeKind === "leather" ? B.shoeH * 0.86 : B.shoeH;
  const up = `M${fm(x - w / 2)} ${fm(-h * 0.28)}Q${fm(x - w / 2)} ${fm(-h)} ${fm(x)} ${fm(-h)}Q${fm(x + w / 2)} ${fm(-h)} ${fm(x + w / 2)} ${fm(-h * 0.28)}L${fm(x + w / 2)} -2L${fm(x - w / 2)} -2Z`;
  const ds: React.ReactNode[] = [];
  if (s.shoeKind !== "leather") for (let i = 0; i < (s.shoeKind === "boot" ? 4 : 3); i++) {
    const y = -h * (0.86 - i * 0.14), ww = w * (0.16 + i * 0.03);
    ds.push(det(c, L2([x - ww, y + 3], [x + ww, y - 3]), s.shoeKind === "boot" ? "#e8d6b0" : s.sole === "#ffffff" ? "#d9dde6" : "#ffffff", 3.4));
  }
  ds.push(det(c, Q([x - w * 0.38, -h * 0.34], [x, -h * 0.5], [x + w * 0.38, -h * 0.34]), mul(s.shoe, 0.7), 2.6, s.shoeKind === "boot" ? "5 4" : undefined));
  part(c, up, s.shoe, { k: 0.45, shK: s.shoe === "#ffffff" ? 0.84 : undefined, det: ds,
    gloss: [[x - w * 0.18, -h * 0.72, w * 0.14, h * 0.1, -15, s.shoeKind === "leather" ? 1.2 : 0.8]] });
  const so = `M${fm(x - w / 2 - 3)} ${fm(-h * 0.3)}L${fm(x + w / 2 + 3)} ${fm(-h * 0.3)}L${fm(x + w / 2 + 3)} -6Q${fm(x + w / 2 + 3)} 2 ${fm(x + w / 2 - 6)} 2L${fm(x - w / 2 + 6)} 2Q${fm(x - w / 2 - 3)} 2 ${fm(x - w / 2 - 3)} -6Z`;
  part(c, so, s.sole, { k: 0.3, noHi: true, det: s.shoeKind === "sneaker" ? [det(c, L2([x - w / 2, -h * 0.16], [x + w / 2, -h * 0.16]), mul(s.sole, 0.75), 2)] : [] });
}

export function paintChar(L: Look4, s: C4, id: string, potato = false) {
  SHAPE = potato ? POTATO[s.key] ?? null : null;
  const c: Ctx = { out: [], id, n: 0, L };
  const hem = HEM[s.top], y0 = hem - B.capB, tH = y0 - B.yShoulder;
  const cy = B.yShoulder - B.capT - B.H / 2 + B.sink * B.H;
  const head = P(headPts(cy)), torso = torsoPath(y0, tH);
  const u2y = (u: number) => y0 - u * tH;
  const topSh = mul(s.topC, 0.72), long = s.top !== "hivis";

  // ground: contact shadow + the cast shadow toward the bottom right (key light top-left)
  c.out.push(<ellipse key={uid(c)} cx={70} cy={6} rx={B.rB * 1.6} ry={20} fill="rgba(40,24,70,0.16)" filter="url(#b6)" />);
  c.out.push(<ellipse key={uid(c)} cx={0} cy={2} rx={B.rB * 1.15} ry={14} fill="rgba(40,24,70,0.35)" filter="url(#b3)" />);
  // behind the body: ponytail, puffs, cane
  if (s.hair === "pony") {
    const a: V = [B.W * 0.28, cy - B.H * 0.22], m: V = [B.W * 0.6, cy - B.H * 0.02], b: V = [B.W * 0.6, cy + B.H * 0.42];
    part(c, capsule(a, m, B.W * 0.2, B.W * 0.19) + capsule(m, b, B.W * 0.19, B.W * 0.1), s.hairC, { k: 0.5,
      det: [det(c, Q(along(a, m, 0.3), [B.W * 0.5, cy], along(m, b, 0.7)), mul(s.hairC, 0.7), 3), det(c, Q(along(a, m, 0.6), [B.W * 0.62, cy + 20], along(m, b, 0.9)), mul(s.hairC, 0.7), 3)],
      gloss: [[B.W * 0.5, cy - B.H * 0.08, 8, 30, 20, 0.7]] });
  }
  if (s.hair === "puffs") for (const side of [-1, 1]) {
    const px = side * B.W * 0.4, py = cy - B.H * 0.44, r = B.W * 0.25;
    part(c, ELL(px, py, r, r), s.hairC, { k: 0.8, gloss: [[px - r * 0.35, py - r * 0.4, r * 0.3, r * 0.16, -30, 0.5]],
      det: [0, 1, 2, 3].map((i) => det(c, `M${fm(px - r * 0.5 + i * r * 0.3)} ${fm(py - r * 0.2 + (i % 2) * r * 0.3)}a${fm(r * 0.18)} ${fm(r * 0.18)} 0 1 1 ${fm(r * 0.25)} ${fm(r * 0.1)}`, "#3d2c36", 3)) });
  }
  // legs (pants) + pelvis + shoes
  for (const side of [-1, 1]) {
    const hip: V = [side * B.legGap, B.yCrotch - 36], ank: V = [side * B.footX, B.ankle], n0 = perp(hip, ank), out: V = n0[0] * side > 0 ? n0 : [-n0[0], -n0[1]];
    const w = (t: number) => B.legW0 + (B.legW1 - B.legW0) * t, p = (t: number, k: number) => add(along(hip, ank, t), out, (w(t) / 2) * k);
    const ds: React.ReactNode[] = [], pc = s.pants;
    ds.push(det(c, Q(p(0.1, 0.72), p(0.5, 0.8), p(0.96, 0.72)), mul(pc, 0.62), 2.6));
    ds.push(det(c, Q(p(0.2, -0.05), p(0.5, 0), p(0.9, -0.05)), mul(pc, 0.8), 2.2, undefined, 0.7));
    ds.push(det(c, Q(p(0.52, -0.6), add(along(hip, ank, 0.55), [0, 6]), p(0.52, 0.55)), mul(pc, 0.68), 2.6));
    ds.push(det(c, Q(p(0.58, -0.4), add(along(hip, ank, 0.6), [0, 5]), p(0.58, 0.3)), mul(pc, 0.68), 2.2, undefined, 0.7));
    ds.push(det(c, Q(p(0.86, -0.7), add(along(hip, ank, 0.88), [0, 6]), p(0.86, 0.1)), mul(pc, 0.68), 2.4));
    if (s.pantsKind === "jeans") {
      ds.push(det(c, Q(p(0.08, 0.55), p(0.5, 0.62), p(0.94, 0.55)), "#e8a13a", 2.2, "6 5"));
      ds.push(<ellipse key={uid(c)} cx={along(hip, ank, 0.5)[0] - 4} cy={along(hip, ank, 0.5)[1]} rx={w(0.5) * 0.28} ry={38} fill="#ffffff" opacity={0.2} filter="url(#b6)" />);
    }
    if (s.pantsKind === "track") ds.push(det(c, Q(p(0.04, 0.62), p(0.5, 0.7), p(0.96, 0.62)), s.acc ?? "#fff", 6), det(c, Q(p(0.04, 0.38), p(0.5, 0.46), p(0.96, 0.38)), s.acc ?? "#fff", 4));
    if (s.pantsKind === "cargo") {
      const q0 = p(0.34, 0.15), q1 = p(0.56, 0.95);
      ds.push(<rect key={uid(c)} x={Math.min(q0[0], q1[0])} y={q0[1]} width={Math.abs(q1[0] - q0[0])} height={q1[1] - q0[1]} rx={5} fill={mul(pc, 0.92)} stroke={mul(pc, 0.6)} strokeWidth={2.6} />);
      ds.push(det(c, L2(p(0.34, 0.12), p(0.34, 1)), mul(pc, 0.55), 3.4), det(c, L2(p(0.4, 0.15), p(0.4, 0.95)), "#c9cfdc", 1.6, "4 4"));
      ds.push(<rect key={uid(c)} x={along(hip, ank, 0.6)[0] - w(0.6) * 0.38} y={along(hip, ank, 0.6)[1] - 26} width={w(0.6) * 0.76} height={52} rx={14} fill={mul(pc, 0.62)} stroke={mul(pc, 0.45)} strokeWidth={2} />);
    }
    if (s.pantsKind === "slacks") ds.push(det(c, L2(along(hip, ank, 0.05), along(hip, ank, 0.97)), mix(pc, "#ffffff", 0.25), 2.4));
    part(c, capsule(hip, ank, B.legW0, B.legW1), pc, { k: 0.55, det: ds });
    if (s.pantsKind === "jeans" || s.pantsKind === "jogger") {
      const a = along(hip, ank, 0.86), b = along(hip, ank, 0.99), cuffC = s.pantsKind === "jeans" ? mix(pc, "#ffffff", 0.3) : mul(pc, 0.86);
      part(c, capsule(a, b, B.legW1 + 8, B.legW1 + 8), cuffC, { k: 0.35, noHi: true,
        det: s.pantsKind === "jogger" ? [0, 1, 2, 3, 4].map((i) => det(c, L2([a[0] - 14 + i * 7, a[1] - 6], [a[0] - 14 + i * 7, b[1] + 6]), mul(pc, 0.7), 1.8)) : [det(c, L2(add(a, [-24, 8]), add(a, [24, 8])), "#e8a13a", 1.8, "5 4")] });
    }
  }
  { // pelvis
    const yC = B.yCrotch, rW = B.rB * 0.8, yW = B.yWaist, lg = B.legGap + B.legW0 / 2 + 4;
    const pel = `M${-rW} ${yW}L${rW} ${yW}Q${lg + 6} ${yC - 50} ${lg} ${yC - 14}Q${lg - 4} ${yC + 4} ${lg - 14} ${yC + 4}L8 ${yC + 6}Q0 ${yC + 12} -8 ${yC + 6}L${-lg + 14} ${yC + 4}Q${-lg + 4} ${yC + 4} ${-lg} ${yC - 14}Q${-lg - 6} ${yC - 50} ${-rW} ${yW}Z`;
    const ds: React.ReactNode[] = [det(c, `M10 ${hem}L10 ${yC - 16}Q10 ${yC - 4} -2 ${yC - 4}`, mul(s.pants, 0.6), 2.6)];
    for (const side of [-1, 1]) ds.push(det(c, Q([side * rW * 0.4, hem - 4], [side * rW * 0.5, hem + 22], [side * lg * 0.98, hem + 28]), mul(s.pants, 0.6), 2.6));
    if (s.pantsKind === "jeans") ds.push(det(c, `M16 ${hem}L16 ${yC - 14}`, "#e8a13a", 1.8, "5 4"), <circle key={uid(c)} cx={-rW * 0.55} cy={hem + 18} r={3.5} fill="#e9c25a" />, <circle key={uid(c)} cx={rW * 0.55} cy={hem + 18} r={3.5} fill="#e9c25a" />);
    part(c, pel, s.pants, { k: 0.6, det: ds });
  }
  for (const side of [-1, 1]) shoe(c, s, side);

  // torso + clothes
  const tds: React.ReactNode[] = [];
  const shirtV = (w: number, yb: number) => P([[-w, u2y(1) - B.capT * 0.7], [w, u2y(1) - B.capT * 0.7], [0, yb]]);
  if (s.top === "tee") {
    for (const side of [-1, 1]) {
      tds.push(det(c, Q([side * torsoR(0.18) * 0.95, u2y(0.16)], [side * torsoR(0.25) * 0.6, u2y(0.22)], [side * torsoR(0.3) * 0.35, u2y(0.18)]), "#4a4952", 3));
      tds.push(det(c, Q([side * torsoR(0.75) * 0.95, u2y(0.7)], [side * torsoR(0.7) * 0.7, u2y(0.74)], [side * torsoR(0.66) * 0.5, u2y(0.7)]), "#4a4952", 2.6));
    }
    tds.push(det(c, Q([-B.rB, hem - 14], [0, hem - 6], [B.rB, hem - 14]), "#55545e", 2, "6 4"));
  }
  if (s.top === "puffer") {
    for (let k = 1; k <= 4; k++) {
      const y = u2y(k / 5), r = torsoR(k / 5);
      tds.push(<ellipse key={uid(c)} cx={-14} cy={y + tH * 0.1} rx={r * 0.7} ry={tH * 0.05} fill={mix(s.topC, "#ffffff", 0.35)} opacity={0.5} filter="url(#b6)" />);
      tds.push(det(c, `M${fm(-r)} ${fm(y)}Q0 ${fm(y + 18)} ${fm(r)} ${fm(y)}`, mul(s.topC, 0.62), 3.4));
    }
    tds.push(det(c, L2([0, u2y(1) - 30], [0, hem + 20]), mul(s.topC, 0.55), 5), det(c, L2([0, u2y(1) - 30], [0, hem + 20]), "#f2f2f2", 3, "2 4"));
    for (const side of [-1, 1]) tds.push(det(c, L2([side * B.rB * 0.45, u2y(0.32)], [side * B.rB * 0.7, u2y(0.12)]), mul(s.topC, 0.5), 3));
  }
  if (s.top === "track") {
    for (const side of [-1, 1]) {
      const pts: V[] = []; for (let i = 0; i <= 12; i++) { const u = 0.04 + (i / 12) * 0.94; pts.push([side * torsoR(u) * 0.8, u2y(u)]); }
      tds.push(<path key={uid(c)} d={P(pts, false)} fill="none" stroke={s.acc ?? "#fff"} strokeWidth={9} />);
      tds.push(<path key={uid(c)} d={P(pts.map(([x, y]) => [x - side * 15, y] as V), false)} fill="none" stroke={s.acc ?? "#fff"} strokeWidth={5} />);
      tds.push(det(c, L2([side * B.rB * 0.3, u2y(0.4)], [side * B.rB * 0.55, u2y(0.18)]), "#c7cfee", 2.6), det(c, L2([side * B.rB * 0.3, u2y(0.4)], [side * B.rB * 0.55, u2y(0.18)]), mul(s.topC, 0.5), 1.4, "2 3"));
    }
    tds.push(det(c, L2([0, u2y(1) - 40], [0, hem + 20]), "#d9def0", 4), det(c, L2([0, u2y(1) - 40], [0, hem + 20]), "#8a93b8", 2, "2 3"));
    tds.push(<rect key={uid(c)} x={-B.rB * 1.2} y={hem - 26} width={B.rB * 2.4} height={60} fill={mul(s.topC, 0.82)} />);
    for (let i = -9; i <= 9; i++) tds.push(det(c, L2([i * 13, hem - 24], [i * 13, hem + 30]), mul(s.topC, 0.62), 1.8));
  }
  if (s.top === "cardigan") {
    for (const side of [-1, 1]) for (const off of [0.42, 0.72]) {
      const x0 = side * B.rM * off, pts: string[] = [];
      for (let k = 0; k < 7; k++) { const y = u2y(0.9) + k * 34; pts.push(`M${fm(x0 - 9)} ${fm(y)}Q${fm(x0)} ${fm(y + 10)} ${fm(x0 + 9)} ${fm(y + 20)}M${fm(x0 + 9)} ${fm(y)}Q${fm(x0)} ${fm(y + 10)} ${fm(x0 - 9)} ${fm(y + 20)}`); }
      tds.push(det(c, pts.join(""), mul(s.topC, 0.7), 2.6));
      tds.push(<rect key={uid(c)} x={side > 0 ? B.rB * 0.28 : -B.rB * 0.78} y={u2y(0.3)} width={B.rB * 0.5} height={tH * 0.24} rx={10} fill={mul(s.topC, 0.94)} stroke={mul(s.topC, 0.62)} strokeWidth={2.6} />);
    }
    tds.push(<rect key={uid(c)} x={-B.rB * 1.2} y={hem - 22} width={B.rB * 2.4} height={60} fill={mul(s.topC, 0.88)} />);
    for (let i = -9; i <= 9; i++) tds.push(det(c, L2([i * 13, hem - 20], [i * 13, hem + 30]), mul(s.topC, 0.66), 1.8));
  }
  if (s.top === "hivis") {
    for (const u of [0.28, 0.54]) {
      tds.push(<rect key={uid(c)} x={-B.rM * 1.3} y={u2y(u) - 14} width={B.rM * 2.6} height={28} fill="#e9eef6" stroke="#9aa6b6" strokeWidth={2.4} />);
      tds.push(<path key={uid(c)} d={`M${-B.rM * 0.6} ${u2y(u) - 13}l18 26M${-B.rM * 0.3} ${u2y(u) - 13}l10 26M${B.rM * 0.5} ${u2y(u) - 13}l14 26`} stroke="#ffffff" strokeWidth={5} opacity={0.9} />);
    }
    tds.push(det(c, L2([0, u2y(0.7)], [0, hem + 26]), mul(s.topC, 0.62), 3), det(c, L2([5, u2y(0.7)], [5, hem + 26]), mul(s.topC, 0.75), 1.6, "3 3"));
    tds.push(<rect key={uid(c)} x={-B.rM * 0.82} y={u2y(0.86)} width={B.rM * 0.5} height={tH * 0.16} rx={6} fill={mul(s.topC, 0.93)} stroke={mul(s.topC, 0.6)} strokeWidth={2.4} />,
      det(c, L2([-B.rM * 0.82, u2y(0.86) + 18], [-B.rM * 0.32, u2y(0.86) + 18]), mul(s.topC, 0.6), 2.4));
  }
  part(c, torso, s.topC, { k: 1.1, det: tds, gloss: s.top === "puffer" ? [[-B.rB * 0.45, u2y(0.72), 18, 10, -20, 0.6], [-B.rB * 0.5, u2y(0.32), 16, 9, -20, 0.5]] : [] });
  // the head's shadow on the chest
  cast(c, torso, ELL(0, cy + B.H / 2, B.W * 0.34, 30), shadeOf(s.topC, 0.45), 8, 16, 0.55, 8);
  // collars, the shirt in the V, the zip pulls, bow tie, buttons
  if (s.top === "cardigan") {
    const vd = shirtV(B.rT * 0.52, u2y(0.48));
    part(c, vd, s.shirt ?? "#fff", { k: 0.4, det: [det(c, L2([0, u2y(1) - 20], [0, u2y(0.48)]), "#c9d2e6", 2.2)] });
    for (const side of [-1, 1]) part(c, P([[side * 4, u2y(1) - 26], [side * B.rT * 0.5, u2y(1) - 36], [side * B.rT * 0.3, u2y(0.86)]]), s.shirt ?? "#fff", { k: 0.25, noHi: true });
    for (const side of [-1, 1]) c.out.push(<path key={uid(c)} d={L2([side * B.rT * 0.56, u2y(1) - 30], [side * 6, u2y(0.46)])} stroke={mul(s.topC, 0.65)} strokeWidth={10} opacity={0.45} />);
    const by = u2y(1) - 14;
    part(c, P([[0, by], [-34, by - 18], [-34, by + 18]]) + P([[0, by], [34, by - 18], [34, by + 18]]) + ELL(0, by, 9, 9), s.bow ?? "#e0343a", { k: 0.3,
      det: [[-22, -6], [-24, 8], [22, -6], [24, 8], [-14, 2], [14, 2]].map(([x, y]) => <circle key={uid(c)} cx={x} cy={by + y} r={3} fill="#ffffff" />) });
    for (let k = 0; k < 3; k++) {
      const y = u2y(0.42) - 4 + k * 42;
      part(c, ELL(0, y, 9, 9), "#7a4a12", { k: 0.15, noHi: true, gloss: [[-3, y - 3, 3, 2]], det: [<circle key={uid(c)} cx={-2.5} cy={y} r={1.4} fill="#3a2208" />, <circle key={uid(c)} cx={2.5} cy={y} r={1.4} fill="#3a2208" />] });
    }
  }
  if (s.top === "hivis") part(c, shirtV(B.rT * 0.5, u2y(0.7)), s.shirt ?? "#2f6fd8", { k: 0.4 });
  if (s.top === "puffer" || s.top === "track") {
    const w = B.rT * (s.top === "puffer" ? 0.98 : 0.72), y = u2y(1) - B.capT * 0.7;
    part(c, `M${fm(-w)} ${fm(y + 34)}L${fm(-w * 0.92)} ${fm(y - 12)}Q0 ${fm(y - 26)} ${fm(w * 0.92)} ${fm(y - 12)}L${fm(w)} ${fm(y + 34)}Q0 ${fm(y + 48)} ${fm(-w)} ${fm(y + 34)}Z`, s.topC, { k: 0.5,
      det: [det(c, Q([-w * 0.85, y + 22], [0, y + 34], [w * 0.85, y + 22]), mul(s.topC, 0.62), 2.6), det(c, L2([0, y - 10], [0, y + 40]), "#d9def0", 3)] });
    part(c, `M-7 ${fm(y + 26)}h14v30q0 6-7 6q-7 0-7-6Z`, "#d8dde8", { k: 0.15, gloss: [[-3, y + 34, 2, 6]] });
  }
  if (s.chain) {
    const y = u2y(1) - 6;
    c.out.push(<path key={uid(c)} d={Q([-B.rT * 0.55, y - 20], [0, y + 70], [B.rT * 0.55, y - 20])} fill="none" stroke="#7a5a10" strokeWidth={9} strokeLinecap="round" />);
    c.out.push(<path key={uid(c)} d={Q([-B.rT * 0.55, y - 20], [0, y + 70], [B.rT * 0.55, y - 20])} fill="none" stroke="#f2c641" strokeWidth={6} strokeDasharray="7 3" />);
    part(c, ELL(0, y + 34, 11, 13), "#f2c641", { k: 0.15, gloss: [[-4, y + 29, 3, 4]] });
  }
  if (s.walkie) {
    const x = B.rM * 0.38, y = u2y(0.84);
    part(c, `M${x} ${y}h40v66q0 8-8 8h-24q-8 0-8-8Z`, "#2b2d36", { k: 0.3, gloss: [[x + 10, y + 12, 4, 12]],
      det: [0, 1, 2, 3].map((i) => det(c, L2([x + 8, y + 36 + i * 8], [x + 32, y + 36 + i * 8]), "#5a5e6e", 2)).concat([<rect key={uid(c)} x={x + 8} y={y + 8} width={24} height={18} rx={3} fill="#6fe0a8" opacity={0.85} />]) });
    part(c, capsule([x + 32, y + 2], [x + 34, y - 36], 8), "#2b2d36", { k: 0.1, noHi: true });
  }
  if (s.bag) { // crossbody bag: the strap from the left shoulder to the right hip
    part(c, capsule([-B.rT * 0.62, u2y(0.98)], [B.rB * 0.72, u2y(0.16)], 16), mul(s.bag, 0.85), { k: 0.25, det: [det(c, L2([-B.rT * 0.62, u2y(0.98)], [B.rB * 0.72, u2y(0.16)]), mul(s.bag, 0.6), 1.6, "5 4")] });
    const bx = B.rB * 0.5, by = u2y(0.2);
    part(c, `M${bx} ${by}h86v58q0 12-12 12h-62q-12 0-12-12Z`, s.bag, { k: 0.4, gloss: [[bx + 22, by + 14, 14, 5, -10]],
      det: [det(c, `M${bx} ${by + 26}h86`, mul(s.bag, 0.6), 2.6), det(c, `M${bx + 4} ${by + 22}h78`, mul(s.bag, 0.7), 1.6, "4 3"), <rect key={uid(c)} x={bx + 37} y={by + 20} width={12} height={12} rx={2} fill="#d8dde8" stroke="#7a8090" strokeWidth={1.6} />] });
  }

  // arms (screen-left = the character's right)
  for (const [i, side] of [[0, -1], [1, 1]] as const) {
    const S: V = [side * torsoR(0.86) * 0.8, u2y(0.86) - (s.top === "puffer" ? 6 : 0)], a = s.arms[i];
    const d1: V = [side * Math.sin(rad(a[0])), Math.cos(rad(a[0]))], t2 = a[0] + a[1], d2: V = [side * Math.sin(rad(t2)), Math.cos(rad(t2))];
    const E = add(S, d1, B.a1), Hn = add(E, d2, B.a2), w = B.armW + (s.top === "puffer" ? 14 : s.top === "cardigan" ? 6 : 0);
    if (s.cane && side > 0) { // the cane stands on the ground beside the right foot, the hand on its crook
      const foot: V = [Hn[0] + 24, 0], top: V = [Hn[0] + 24, Hn[1] - 10];
      part(c, capsule(foot, top, 13, 13), "#8a5a2e", { k: 0.25, gloss: [[top[0] - 3, top[1] + 80, 2.5, 60]],
        det: [det(c, L2(add(foot, [-3, -40]), add(top, [-3, 40])), "#6a4220", 1.6, "20 30")] });
      c.out.push(<path key={uid(c)} d={`M${fm(top[0] + 6)} ${fm(top[1])}a24 24 0 0 0 -48 0`} fill="none" stroke={c.L.mode === "none" ? "#6a4220" : c.L.mode === "color" ? "#5a3a1a" : c.L.ink} strokeWidth={13 + 2 * c.L.lw} strokeLinecap="round" />);
      c.out.push(<path key={uid(c)} d={`M${fm(top[0] + 6)} ${fm(top[1])}a24 24 0 0 0 -48 0`} fill="none" stroke="#8a5a2e" strokeWidth={13} strokeLinecap="round" />);
    }
    if (long) {
      const ds: React.ReactNode[] = [det(c, Q(add(E, perp(S, E), -w * 0.4), add(E, [0, 10]), add(E, perp(S, E), w * 0.3)), mul(s.topC, 0.6), 2.6)];
      if (s.top === "track") { const n1 = perp(S, E), n2 = perp(E, Hn), sg = n1[0] * side > 0 ? 1 : -1;
        ds.push(det(c, `M${fm(S[0] + n1[0] * w * 0.32 * sg)} ${fm(S[1] + n1[1] * w * 0.32 * sg)}L${fm(E[0] + n1[0] * w * 0.32 * sg)} ${fm(E[1] + n1[1] * w * 0.32 * sg)}L${fm(along(E, Hn, 0.8)[0] + n2[0] * w * 0.32 * sg)} ${fm(along(E, Hn, 0.8)[1] + n2[1] * w * 0.32 * sg)}`, s.acc ?? "#fff", 5)); }
      if (s.top === "puffer") for (const t of [0.35, 0.7]) { ds.push(det(c, L2(add(along(S, E, t), perp(S, E), -w / 2), add(along(S, E, t), perp(S, E), w / 2)), mul(s.topC, 0.62), 3)); ds.push(det(c, L2(add(along(E, Hn, t), perp(E, Hn), -w / 2), add(along(E, Hn, t), perp(E, Hn), w / 2)), mul(s.topC, 0.62), 3)); }
      if (s.top === "cardigan") for (let k = 1; k < 5; k++) ds.push(det(c, L2(add(along(S, E, k / 5), perp(S, E), -w * 0.4), add(along(S, E, k / 5 + 0.06), perp(S, E), w * 0.4)), mul(s.topC, 0.75), 1.8));
      part(c, capsule(S, E, w + 4, w) + capsule(E, along(E, Hn, 0.92), w, w), s.topC, { k: 0.45, det: ds });
      const cf0 = along(E, Hn, 0.78), cf1 = along(E, Hn, 0.94);
      part(c, capsule(cf0, cf1, w + 6, w + 6), s.top === "track" ? mul(s.topC, 0.8) : mul(s.topC, 0.9), { k: 0.25, noHi: true,
        det: [0, 1, 2, 3, 4].map((j) => { const q = along(cf0, cf1, 0.1 + j * 0.2), n = perp(E, Hn); return det(c, L2(add(q, n, -(w + 6) / 2), add(q, n, (w + 6) / 2)), mul(s.topC, 0.62), 1.6); }) });
    } else {
      part(c, capsule(S, E, B.armW, B.armW) + capsule(E, Hn, B.armW, B.armW * 0.9), s.skin, { k: 0.4 });
      const st = along(S, E, 0.5);
      part(c, capsule(S, st, B.armW + 18, B.armW + 16), s.shirt ?? s.topC, { k: 0.4, det: [det(c, L2(add(st, perp(S, E), -(B.armW + 16) / 2 + 2), add(st, perp(S, E), (B.armW + 16) / 2 - 2)), mul(s.shirt ?? s.topC, 0.6), 2.4)] });
    }
    hand(c, Hn, [Hn[0] - E[0], Hn[1] - E[1]], side, s.skin);
  }

  // head
  const hairline = cy - B.H * 0.16;
  part(c, head, s.skin, { k: 1.2, shK: 0.84, gloss: [[-B.W * 0.2, cy - B.H * (s.hair === "bald" ? 0.3 : 0.2), B.W * 0.1, B.H * 0.05, -20, s.hair === "bald" ? 0.8 : 0.3], [-B.W * 0.27, cy + B.H * 0.08, 10, 6, 0, 0.25]] });
  const hc = defClip(c, head);
  // hair shadow on the forehead, brim shadow under the hard hat
  if (s.hair === "spiky" || s.hair === "curly" || s.hair === "pony")
    cast(c, head, P(headPts(cy).filter((p) => p[1] < hairline + 6)), shadeOf(s.skin, 0.66), 6, 16, 0.65, 6);
  if (s.beard) {
    const bd = ELL(0, cy + B.H * 0.52, B.W * 0.64, B.H * 0.33);
    part(c, bd, s.hairC, { k: 0.6, clip: hc, det: [0, 1, 2, 3, 4, 5].map((i) => det(c, `M${-B.W * 0.3 + i * B.W * 0.12} ${cy + B.H * 0.32 + (i % 2) * 14}l6 16`, "#4a3a44", 2.4)) });
  }
  if (s.hair === "spiky") {
    const pts: V[] = [], n = 9, o: V = [0, cy + B.H * 0.6], hp = headPts(cy, 360);
    const top = (k: number): V => hp[Math.round(((Math.PI + 0.18 + (k / n) * (Math.PI - 0.36)) / (2 * Math.PI)) * 360) % 360];
    const tips: V[] = [];
    for (let k = 0; k <= n; k++) {
      const p = top(k), d: V = [p[0] - o[0], p[1] - o[1]], L = Math.hypot(d[0], d[1]);
      pts.push([p[0] + (d[0] / L) * 6, p[1] + (d[1] / L) * 6]);
      if (k < n) { const q = top(k + 0.5), e: V = [q[0] - o[0], q[1] - o[1]], l2 = Math.hypot(e[0], e[1]), len = B.H * (0.2 + 0.08 * ((k * 7) % 3)); const t: V = [q[0] + (e[0] / l2) * len, q[1] + (e[1] / l2) * len]; pts.push(t); tips.push(t); }
    }
    const L0 = pts[0], R0 = pts[pts.length - 1];
    pts.push([R0[0] - 4, hairline + 8], [B.W * 0.25, hairline - 6], [B.W * 0.08, hairline + 18], [-B.W * 0.1, hairline - 2], [-B.W * 0.28, hairline + 14], [L0[0] + 4, hairline + 6]);
    part(c, P(pts), s.hairC, { k: 0.8, det: tips.map((t) => det(c, Q([t[0] * 0.5, cy - B.H * 0.32], [t[0] * 0.75, (t[1] + cy - B.H * 0.32) / 2 - 10], t), mul(s.hairC, 0.62), 2.6)),
      gloss: [[-B.W * 0.22, cy - B.H * 0.42, 26, 7, -35, 0.6], [B.W * 0.06, cy - B.H * 0.5, 20, 6, -10, 0.45]] });
  }
  if (s.hair === "curly" || s.hair === "puffs") {
    const sub: string[] = [P(headPts(cy).map(([x, y]) => [x * 1.04, cy + (y - cy) * 1.04] as V).filter((p) => p[1] < hairline - (s.hair === "puffs" ? B.H * 0.06 : 0)).reverse())];
    if (s.hair === "curly") {
      for (const p of headPts(cy, 28).filter((p) => p[1] < hairline + B.H * 0.02)) sub.push(ELL(p[0] * 1.02, p[1] - 6, B.W * 0.085, B.W * 0.085));
      for (let k = -3; k <= 3; k++) sub.push(ELL(k * B.W * 0.12, hairline - 4 + (k % 2) * 6, B.W * 0.07, B.W * 0.07));
    }
    part(c, sub.join(""), s.hairC, { k: 0.8, gloss: s.hair === "curly" ? [[-B.W * 0.22, cy - B.H * 0.4, 14, 6, -30, 0.5], [-B.W * 0.02, cy - B.H * 0.5, 12, 5, 0, 0.4], [B.W * 0.18, cy - B.H * 0.44, 10, 5, 20, 0.3]] : [[-B.W * 0.15, cy - B.H * 0.42, 22, 6, -15, 0.45]],
      det: s.hair === "curly" ? Array.from({ length: 14 }, (_, k) => det(c, `M${fm(-B.W * 0.42 + k * B.W * 0.065)} ${fm(cy - B.H * 0.36 + (k % 3) * 16)}a12 12 0 0 1 20 4`, "#4a3a44", 3)) : [] });
    if (s.hair === "puffs") for (const side of [-1, 1]) part(c, ELL(side * B.W * 0.31, cy - B.H * 0.34, B.W * 0.085, B.H * 0.065), s.acc ?? "#ff8ec2", { k: 0.25,
      det: [0, 1, 2, 3].map((j) => det(c, L2([side * B.W * 0.31 - 20 + j * 13, cy - B.H * 0.39], [side * B.W * 0.31 - 16 + j * 13, cy - B.H * 0.29]), mul(s.acc ?? "#ff8ec2", 0.7), 2)) });
  }
  if (s.hair === "bald") for (const side of [-1, 1]) {
    const x = headX(cy, cy - B.H * 0.06, side), r = B.W * 0.07;
    part(c, ELL(x, cy - B.H * 0.1, r, r) + ELL(x + side * r * 0.3, cy + B.H * 0.02, r * 1.1, r) + ELL(x - side * r * 0.2, cy - B.H * 0.2, r * 0.8, r * 0.8), s.hairC, { k: 0.3,
      det: [det(c, `M${x - 8} ${cy - B.H * 0.12}q8 6 16 0M${x - 6} ${cy}q8 6 16 0`, "#b9bcc6", 2)] });
  }
  if (s.hair === "pony") part(c, P([[-B.W, cy - B.H], [B.W, cy - B.H], [B.W, cy - B.H * 0.08], [B.W * 0.42, cy - B.H * 0.08], [B.W * 0.2, cy - B.H * 0.2], [-B.W * 0.1, cy - B.H * 0.12], [-B.W * 0.4, cy - B.H * 0.2], [-B.W, cy - B.H * 0.02]]),
    s.hairC, { k: 0.6, clip: hc, det: [det(c, Q([-B.W * 0.3, cy - B.H * 0.3], [-B.W * 0.1, cy - B.H * 0.22], [B.W * 0.1, cy - B.H * 0.3]), mul(s.hairC, 0.7), 2.6)] });
  if (s.hat) {
    const yb = cy - B.H * 0.22, R = headHalfW(cy, yb) * 1.12, dome = `M${fm(-R)} ${fm(yb)}A${fm(R)} ${fm(B.H * 0.5)} 0 0 1 ${fm(R)} ${fm(yb)}Z`;
    cast(c, head, `M${fm(-R * 1.2)} ${fm(yb)}L${fm(R * 1.2)} ${fm(yb)}L${fm(R * 1.2)} ${fm(yb + 34)}L${fm(-R * 1.2)} ${fm(yb + 34)}Z`, shadeOf(s.skin, 0.6), 4, 6, 0.6, 6);
    part(c, dome, s.hat, { k: 0.9, gloss: [[-R * 0.45, yb - B.H * 0.32, R * 0.16, B.H * 0.06, -35, 0.9]],
      det: [<rect key={uid(c)} x={-R * 0.16} y={yb - B.H} width={R * 0.32} height={B.H} fill={mix(s.hat, "#ffffff", 0.25)} stroke={mul(s.hat, 0.72)} strokeWidth={3} />,
        <rect key={uid(c)} x={R * 0.32} y={yb - B.H * 0.28} width={R * 0.34} height={B.H * 0.14} rx={6} fill="#ffffff" stroke={mul(s.hat, 0.7)} strokeWidth={2} />,
        det(c, `M${R * 0.49} ${yb - B.H * 0.26}v${B.H * 0.1}M${R * 0.42} ${yb - B.H * 0.21}h${R * 0.14}`, "#e0343a", 4)] });
    part(c, `M${fm(-R * 1.22)} ${fm(yb - 4)}Q0 ${fm(yb - 22)} ${fm(R * 1.22)} ${fm(yb - 4)}L${fm(R * 1.2)} ${fm(yb + 16)}Q0 ${fm(yb + 2)} ${fm(-R * 1.2)} ${fm(yb + 16)}Z`, s.hat, { k: 0.3, gloss: [[-R * 0.7, yb - 4, R * 0.2, 3, -4]] });
  }

  // face: thin features, catchlights in the eyes
  const ey = cy, ex = 0.18 * B.W * 1.05, er = 25, eRy = er * 1.15, fc = "#2a1c30";
  const browC = s.hair === "bald" ? "#c9cbd2" : s.hair === "pony" ? mul(s.hairC, 0.7) : "#2a1c30";
  for (const side of [-1, 1]) {
    const x = side * ex;
    if (s.expr === "laugh") c.out.push(<path key={uid(c)} d={Q([x - er * 0.95, ey + er * 0.25], [x, ey - er * 1.1], [x + er * 0.95, ey + er * 0.25])} fill="none" stroke={fc} strokeWidth={6} strokeLinecap="round" />);
    else {
      const k = s.expr === "shock" ? 1.25 : 1, rx = er * k, ry = eRy * k, pr = s.expr === "shock" ? 0.32 : 0.48, eye = ELL(x, ey, rx, ry);
      c.out.push(<path key={uid(c)} d={eye} fill="#ffffff" stroke={fc} strokeWidth={3.2} />);
      c.out.push(<ellipse key={uid(c)} cx={x} cy={ey + ry * 0.12} rx={rx * pr} ry={ry * pr * 1.05} fill={fc} />);
      c.out.push(<circle key={uid(c)} cx={x - rx * pr * 0.35} cy={ey + ry * 0.12 - ry * pr * 0.4} r={rx * pr * 0.32} fill="#ffffff" />);
      if (s.expr === "smirk") {
        const lid = 0.1, id = uid(c);
        c.out.push(<g key={id}><clipPath id={id}><path d={eye} /></clipPath><rect clipPath={`url(#${id})`} x={x - rx * 1.2} y={ey - ry * 1.3} width={rx * 2.4} height={ry * (1.3 + lid)} fill={mul(s.skin, 0.92)} /></g>);
        c.out.push(<path key={uid(c)} d={L2([x - rx * 1.05, ey + lid * ry], [x + rx * 1.05, ey + lid * ry])} stroke={fc} strokeWidth={4.5} strokeLinecap="round" />);
      }
    }
    if (s.lashes) c.out.push(<path key={uid(c)} d={L2([x + side * er * 0.8, ey - eRy * 0.75], [x + side * er * 1.25, ey - eRy * 1.1])} stroke={fc} strokeWidth={3.6} strokeLinecap="round" />);
    const by = ey - eRy * (s.expr === "shock" ? 1.95 : s.expr === "laugh" ? 1.5 : 1.55), bw = er * 1.15;
    const tilt = s.expr === "smirk" ? (side < 0 ? -10 : 6) : s.expr === "shock" ? -10 : s.expr === "laugh" ? -6 : -4;
    c.out.push(<path key={uid(c)} d={Q([x - bw, by + (side < 0 ? -tilt : 0) * 0.6 + 4], [x, by - 10 + (s.expr === "smirk" && side > 0 ? 8 : 0)], [x + bw, by + (side > 0 ? -tilt : 0) * 0.6 + 4])}
      fill="none" stroke={browC} strokeWidth={10} strokeLinecap="round" />);
  }
  c.out.push(<path key={uid(c)} d={Q([-B.W * 0.035, cy + B.H * 0.1], [0, cy + B.H * 0.15], [B.W * 0.035, cy + B.H * 0.1])} fill="none" stroke={mul(s.skin, 0.62)} strokeWidth={4} strokeLinecap="round" />);
  c.out.push(<circle key={uid(c)} cx={-4} cy={cy + B.H * 0.095} r={3} fill="#ffffff" opacity={0.6} />);
  if (s.mustache) {
    const m1 = `M0 ${fm(cy + B.H * 0.15)}Q${fm(-B.W * 0.12)} ${fm(cy + B.H * 0.1)} ${fm(-B.W * 0.24)} ${fm(cy + B.H * 0.2)}Q${fm(-B.W * 0.12)} ${fm(cy + B.H * 0.25)} 0 ${fm(cy + B.H * 0.19)}Z`;
    part(c, m1 + `M0 ${fm(cy + B.H * 0.15)}Q${fm(B.W * 0.12)} ${fm(cy + B.H * 0.1)} ${fm(B.W * 0.24)} ${fm(cy + B.H * 0.2)}Q${fm(B.W * 0.12)} ${fm(cy + B.H * 0.25)} 0 ${fm(cy + B.H * 0.19)}Z`, s.mustache, { k: 0.3,
      det: [det(c, `M-40 ${cy + B.H * 0.18}q-14 4-30 10M40 ${cy + B.H * 0.18}q14 4 30 10`, "#c4c7d0", 2)] });
  }
  const my = cy + 0.23 * B.H + (s.mustache ? B.H * 0.05 : 0), mw = B.W * 0.2;
  if (s.expr === "grin" || s.expr === "laugh") {
    const w = s.expr === "laugh" ? mw * 1.25 : mw, dep = s.expr === "laugh" ? w * 0.75 : w * 0.6, id = uid(c);
    const m = `M${fm(-w / 2)} ${fm(my)}L${fm(w / 2)} ${fm(my)}Q${fm(w / 2)} ${fm(my + dep)} 0 ${fm(my + dep)}Q${fm(-w / 2)} ${fm(my + dep)} ${fm(-w / 2)} ${fm(my)}Z`;
    c.out.push(<g key={id}><clipPath id={id}><path d={m} /></clipPath><path d={m} fill="#5a1e28" />
      <g clipPath={`url(#${id})`}><rect x={-w} y={my - 2} width={w * 2} height={dep * 0.28} fill="#ffffff" /><ellipse cx={0} cy={my + dep} rx={w * 0.3} ry={dep * 0.38} fill="#e86e78" /></g>
      <path d={m} fill="none" stroke={fc} strokeWidth={3.4} strokeLinejoin="round" /></g>);
  } else if (s.expr === "shock") {
    c.out.push(<ellipse key={uid(c)} cx={0} cy={my + 10} rx={B.W * 0.06} ry={B.W * 0.08} fill="#5a1e28" stroke={fc} strokeWidth={3.4} />);
  } else if (s.expr === "smirk") {
    c.out.push(<path key={uid(c)} d={Q([-mw * 0.45, my + 4], [mw * 0.05, my + mw * 0.3], [mw * 0.5, my - mw * 0.12])} fill="none" stroke={s.beard ? "#f2d6c6" : fc} strokeWidth={6} strokeLinecap="round" />);
  } else c.out.push(<path key={uid(c)} d={Q([-mw * 0.45, my], [0, my + mw * 0.42], [mw * 0.45, my])} fill="none" stroke={fc} strokeWidth={5.5} strokeLinecap="round" />);
  // glasses with lens reflections, earrings
  if (s.glasses) for (const side of [-1, 1]) {
    const lens = s.glasses === "rect" ? `M${side * ex - B.W * 0.14} ${ey - B.H * 0.1}h${B.W * 0.28}v${B.H * 0.2}h${-B.W * 0.28}Z` : ELL(side * ex, ey, er * 1.75, er * 1.75), id = uid(c);
    c.out.push(<g key={id}><clipPath id={id}><path d={lens} /></clipPath><path d={lens} fill="#cfe8ff" opacity={0.18} />
      <path clipPath={`url(#${id})`} d={`M${side * ex - 40} ${ey + 30}L${side * ex - 6} ${ey - 40}M${side * ex - 18} ${ey + 34}L${side * ex + 4} ${ey - 10}`} stroke="#ffffff" strokeWidth={7} opacity={0.65} />
      <path d={lens} fill="none" stroke={s.glasses === "rect" ? "#1d1a22" : "#8a6a3a"} strokeWidth={s.glasses === "rect" ? 9 : 4.5} strokeLinejoin="round" /></g>);
    if (side > 0) c.out.push(<path key={uid(c)} d={L2([-ex + (s.glasses === "rect" ? B.W * 0.14 : er * 1.75), ey - 4], [ex - (s.glasses === "rect" ? B.W * 0.14 : er * 1.75), ey - 4])} stroke={s.glasses === "rect" ? "#1d1a22" : "#8a6a3a"} strokeWidth={s.glasses === "rect" ? 7 : 4} />);
  }
  if (s.hoops) for (const side of [-1, 1]) {
    const x = headX(cy, cy + B.H * 0.12, side) - side * 4, y = cy + B.H * 0.24, r = B.W * 0.065;
    c.out.push(<circle key={uid(c)} cx={x} cy={y} r={r} fill="none" stroke="#8a6410" strokeWidth={8} />);
    c.out.push(<circle key={uid(c)} cx={x} cy={y} r={r} fill="none" stroke="#f5c542" strokeWidth={5} />);
    c.out.push(<path key={uid(c)} d={`M${x - r * 0.7} ${y - r * 0.7}a${r} ${r} 0 0 1 ${r * 0.9} ${-r * 0.3}`} fill="none" stroke="#fff6d0" strokeWidth={2.4} />);
  }

  SHAPE = null;
  const el = <g>{c.out}</g>;
  const wrapped = L.mode === "sketch" ? <g filter="url(#rS)">{el}</g> : L.mode === "color" ? <g filter="url(#rC)">{el}</g> : el;
  return { el: wrapped, height: -(cy - B.H / 2) };
}

const LAYOUT: Record<string, { x: number; y: number; px: number }> = {
  ouvriere: { x: 360, y: 1430, px: 480 }, papi: { x: 735, y: 1430, px: 480 },
  copine: { x: 175, y: 1835, px: 620 }, presenter: { x: 545, y: 1835, px: 620 }, heros: { x: 910, y: 1835, px: 620 },
};
const ORDER = ["ouvriere", "papi", "copine", "presenter", "heros"];

export const Paint2DSheet: React.FC<{ look: string; potato?: boolean; title?: string; line?: string }> = ({ look, potato, title, line }) => {
  const L = LOOKS4[look];
  return (
    <AbsoluteFill style={{ background: "#c9c2e0" }}>
      <Img src={staticFile("stylelab/bg_cite.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
        <defs>
          {[3, 6, 8, 12].map((b) => <filter key={b} id={`b${b}`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={b} /></filter>)}
          <pattern id="hatch" width={9} height={9} patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1={0} y1={0} x2={0} y2={9} stroke="#34243c" strokeWidth={2.2} /></pattern>
          <filter id="rS" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency={0.014} numOctaves={1} seed={4} /><feDisplacementMap in="SourceGraphic" scale={9} xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="rC" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency={0.02} numOctaves={1} seed={11} /><feDisplacementMap in="SourceGraphic" scale={5} xChannelSelector="R" yChannelSelector="G" /></filter>
          <filter id="rO" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency={0.025} numOctaves={1} seed={23} /><feDisplacementMap in="SourceGraphic" scale={10} xChannelSelector="R" yChannelSelector="G" /></filter>
        </defs>
        {ORDER.map((k) => {
          const s = CAST4.find((c) => c.key === k)!, Lo = LAYOUT[k], ch = paintChar(L, s, `${look}_${k}`, potato), sc = (Lo.px * s.h) / ch.height;
          return <g key={k} transform={`translate(${Lo.x} ${Lo.y}) scale(${sc})`}>{ch.el}</g>;
        })}
      </svg>
      <div style={{ position: "absolute", left: 40, right: 40, top: 46, background: "#fff7e8", border: "4px solid #241726", borderRadius: 22,
        padding: "20px 28px", fontFamily: LAB_FONT, color: "#241726", boxShadow: "0 8px 0 rgba(36,23,38,0.3)" }}>
        <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: 1 }}>{title ?? L.title}</div>
        <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>{line ?? L.line}</div>
      </div>
    </AbsoluteFill>
  );
};
