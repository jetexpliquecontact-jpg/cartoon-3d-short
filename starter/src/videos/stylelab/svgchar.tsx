// 2D characters as SVG, one parametric body drawn in three looks:
//  A « Pop lumineux »  : big round heads, full bodies, cel shading + coloured rim light, navy ink
//  C « Papier découpé » : flat paper shapes, no ink, white sticker edge, layered drop shadows, hand-cut wobble
//  D « Comic tramé »    : taller angular bodies, bold black ink, halftone-dot shading, misregistered magenta print
// Character origin = between the feet; y goes up (negative). ~1000 units tall before the spec's height factor.
import React from "react";
import { Spec } from "./cast";

export type Style2D = "A" | "C" | "D";
type V = [number, number];

export type Look = {
  headW: number; headH: number; head: "round" | "circle" | "angular"; sink: number;
  torsoH: number; shoulderW: number; waistW: number; neck: number;
  legH: number; legW: number; legGap: number; shoeH: number; shoeW: number;
  armLen: number; armW0: number; armW1: number; handR: number;
  lw: number; ink: string; feat: string; rim: string; sil: string;
};

export const LOOKS: Record<Style2D, Look> = {
  A: { headW: 340, headH: 350, head: "round", sink: 0.1, torsoH: 280, shoulderW: 220, waistW: 236, neck: 0,
    legH: 300, legW: 84, legGap: 18, shoeH: 62, shoeW: 116, armLen: 270, armW0: 70, armW1: 60, handR: 40,
    lw: 7, ink: "#1d1236", feat: "#1d1236", rim: "#63f3ff", sil: "none" },
  C: { headW: 300, headH: 300, head: "circle", sink: 0.04, torsoH: 330, shoulderW: 150, waistW: 270, neck: 26,
    legH: 330, legW: 48, legGap: 64, shoeH: 42, shoeW: 86, armLen: 290, armW0: 44, armW1: 44, handR: 30,
    lw: 0, ink: "none", feat: "#2b1d2e", rim: "none", sil: "#ffffff" },
  D: { headW: 210, headH: 250, head: "angular", sink: 0.02, torsoH: 330, shoulderW: 272, waistW: 184, neck: 34,
    legH: 420, legW: 66, legGap: 20, shoeH: 52, shoeW: 104, armLen: 360, armW0: 56, armW1: 42, handR: 31,
    lw: 8, ink: "#0d0b12", feat: "#0d0b12", rim: "none", sil: "#ff2e88" },
};

const f = (n: number) => (Math.round(n * 10) / 10).toString();
export const ell = (cx: number, cy: number, rx: number, ry: number) =>
  `M${f(cx - rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)}A${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)}Z`;
export const poly = (pts: V[]) => "M" + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L") + "Z";
export const rrect = (x: number, y: number, w: number, h: number, r: number) => {
  r = Math.min(r, w / 2, h / 2);
  return `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`;
};
export const capsule = (a: V, b: V, w0: number, w1: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, r0 = w0 / 2, r1 = w1 / 2;
  return `M${f(a[0] + nx * r0)} ${f(a[1] + ny * r0)}L${f(b[0] + nx * r1)} ${f(b[1] + ny * r1)}A${f(r1)} ${f(r1)} 0 0 0 ${f(b[0] - nx * r1)} ${f(b[1] - ny * r1)}` +
    `L${f(a[0] - nx * r0)} ${f(a[1] - ny * r0)}A${f(r0)} ${f(r0)} 0 0 0 ${f(a[0] + nx * r0)} ${f(a[1] + ny * r0)}Z`;
};
const line = (pts: V[]) => "M" + pts.map((p) => `${f(p[0])} ${f(p[1])}`).join("L");
const q = (a: V, c: V, b: V) => `M${f(a[0])} ${f(a[1])}Q${f(c[0])} ${f(c[1])} ${f(b[0])} ${f(b[1])}`;

type Ctx = { st: Style2D; L: Look; id: string; n: number; out: React.ReactNode[]; sil: boolean };
const uid = (c: Ctx) => `${c.id}${c.n++}`;

/** a shaded body part */
function part(c: Ctx, d: string, base: string, shade: string, k = 1) {
  const id = uid(c), L = c.L;
  if (c.sil) { // the silhouette pass: sticker edge (C) or offset print (D)
    c.out.push(<path key={id} d={d} fill={L.sil} stroke={L.sil} strokeWidth={c.st === "C" ? 30 : 2 * L.lw} strokeLinejoin="round" />);
    return;
  }
  if (c.st === "A") {
    c.out.push(<g key={id}>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={L.ink} stroke={L.ink} strokeWidth={2 * L.lw} strokeLinejoin="round" />
      <path d={d} fill={L.rim} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={shade} transform={`translate(${-10 * k} 0)`} />
        <path d={d} fill={base} transform={`translate(${-26 * k} ${-17 * k})`} />
        <path d={d} fill="#ffffff" opacity={0.16} transform={`translate(${-44 * k} ${-36 * k}) `} />
      </g>
    </g>);
  } else if (c.st === "C") {
    c.out.push(<g key={id} filter="url(#cut)">
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={base} />
      <g clipPath={`url(#${id})`}><path d={d} fill={shade} opacity={0.55} transform={`translate(${16 * k} ${22 * k})`} style={{ mixBlendMode: "multiply" }} />
        <path d={d} fill={base} transform={`translate(${-14 * k} ${-14 * k})`} /></g>
    </g>);
  } else {
    c.out.push(<g key={id}>
      <clipPath id={id}><path d={d} /></clipPath>
      <path d={d} fill={L.ink} stroke={L.ink} strokeWidth={2 * L.lw} strokeLinejoin="round" />
      <path d={d} fill={base} />
      <g clipPath={`url(#${id})`}>
        <path d={d} fill={shade} mask="url(#ht)" />
        <path d={d} fill={base} transform={`translate(${-24 * k} ${-18 * k})`} />
      </g>
    </g>);
  }
}
/** a flat filled shape on top (face bits, sole, shirt), inked in A / D */
function flat(c: Ctx, d: string, fill: string, ink = true, op = 1) {
  if (c.sil) return;
  const id = uid(c), L = c.L, sw = ink && L.lw ? L.lw * 0.8 : 0;
  c.out.push(<path key={id} d={d} fill={fill} opacity={op} stroke={sw ? L.ink : "none"} strokeWidth={sw} strokeLinejoin="round" />);
}
/** a stroked line (seams, stripes, features) */
function ln(c: Ctx, d: string, color: string, w: number, op = 1) {
  if (c.sil) return;
  c.out.push(<path key={uid(c)} d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" opacity={op} />);
}
/** draw inside a clip shape */
function clipped(c: Ctx, clip: string, kids: (cc: Ctx) => void) {
  if (c.sil) return;
  const id = uid(c), sub: Ctx = { ...c, out: [], id: id + "_" };
  kids(sub); c.n = c.n + sub.n;
  c.out.push(<g key={id}><clipPath id={id}><path d={clip} /></clipPath><g clipPath={`url(#${id})`}>{sub.out}</g></g>);
}
const darker = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const m = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return "#" + ((m(r) << 16) | (m(g) << 8) | m(b)).toString(16).padStart(6, "0");
};

function headPath(L: Look, hy: number) {
  const w = L.headW, h = L.headH, top = hy - h / 2;
  if (L.head === "circle") return ell(0, hy, w / 2, h / 2);
  if (L.head === "angular") return poly([[-w / 2, hy - h * 0.18], [-w * 0.4, top], [w * 0.4, top], [w / 2, hy - h * 0.18], [w * 0.47, hy + h * 0.2], [w * 0.17, hy + h / 2], [-w * 0.17, hy + h / 2], [-w * 0.47, hy + h * 0.2]]);
  const yc = top + 0.55 * h, ry = 0.55 * h;
  return `M${f(-w / 2)} ${f(yc)}A${f(w / 2)} ${f(ry)} 0 0 1 ${f(w / 2)} ${f(yc)}C${f(w / 2)} ${f(yc + h * 0.3)} ${f(w * 0.3)} ${f(hy + h / 2)} 0 ${f(hy + h / 2)}C${f(-w * 0.3)} ${f(hy + h / 2)} ${f(-w / 2)} ${f(yc + h * 0.3)} ${f(-w / 2)} ${f(yc)}Z`;
}

function build(c: Ctx, s: Spec) {
  const L = c.L, st = c.st, W = L.headW, H = L.headH;
  const legTop = -L.legH, tTop = -(L.legH + L.torsoH), neckTop = tTop - L.neck, hy = neckTop - H / 2 + H * L.sink;
  const puffy = s.top === "puffer";
  const sw = L.shoulderW * (puffy ? 1.16 : 1), ww = L.waistW * (puffy ? 1.12 : 1), tB = legTop + 26;
  const head = headPath(L, hy);

  // --- hair behind the head
  if (s.hair === "puffs") {
    const r = W * 0.3;
    part(c, ell(-W * 0.44, hy - H * 0.46, r, r) + ell(W * 0.44, hy - H * 0.46, r, r), s.hairC, darker(s.hairC, 0.6), 0.7);
  }
  // --- legs and shoes
  for (const i of [-1, 1]) {
    const x = i * (L.legGap / 2 + L.legW / 2);
    part(c, capsule([x, legTop + 20], [x + i * 4, -L.shoeH * 0.55], L.legW, L.legW * 0.9), s.bot, s.botSh, 0.55);
    if (s.top === "track") ln(c, line([[x + i * L.legW * 0.3, legTop + 40], [x + i * (L.legW * 0.3 + 4), -L.shoeH - 4]]), s.topAcc, st === "C" ? 7 : 9);
    if (s.jeans) { ln(c, line([[x + i * L.legW * 0.12, legTop + 50], [x + i * L.legW * 0.14, -L.shoeH - 10]]), darker(s.bot, 0.7), 4); ln(c, line([[x - L.legW * 0.46, -L.shoeH - 18], [x + L.legW * 0.46, -L.shoeH - 18]]), darker(s.bot, 0.7), 5); }
    const sx = x - L.shoeW / 2 + i * L.shoeW * 0.16;
    part(c, rrect(sx, -L.shoeH, L.shoeW, L.shoeH, L.shoeH * 0.48), s.shoe, darker(s.shoe, 0.75), 0.35);
    flat(c, rrect(sx, -L.shoeH * 0.3, L.shoeW, L.shoeH * 0.3, L.shoeH * 0.15), s.sole);
  }
  // --- torso
  const r = Math.min(sw * 0.3, 74);
  const torso = `M${f(-sw / 2)} ${f(tTop + r)}Q${f(-sw / 2)} ${f(tTop)} ${f(-sw / 2 + r)} ${f(tTop)}L${f(sw / 2 - r)} ${f(tTop)}Q${f(sw / 2)} ${f(tTop)} ${f(sw / 2)} ${f(tTop + r)}` +
    `L${f(ww / 2)} ${f(tB)}Q${f(ww / 2)} ${f(tB + 20)} ${f(ww / 2 - 22)} ${f(tB + 20)}L${f(-ww / 2 + 22)} ${f(tB + 20)}Q${f(-ww / 2)} ${f(tB + 20)} ${f(-ww / 2)} ${f(tB)}Z`;
  part(c, torso, s.topC, s.topSh, 1);
  if (s.top === "track") {
    clipped(c, torso, (cc) => {
      ln(cc, line([[-sw / 2 + 16, tTop + 30], [-ww / 2 + 16, tB + 20]]), s.topAcc, 12); ln(cc, line([[sw / 2 - 16, tTop + 30], [ww / 2 - 16, tB + 20]]), s.topAcc, 12);
      ln(cc, line([[0, tTop + 20], [0, tB + 20]]), darker(s.topC, 0.6), 5);
      ln(cc, line([[-sw / 2, tB - 4], [sw / 2, tB - 4]]), darker(s.topC, 0.75), 18);
    });
    part(c, rrect(-W * 0.2, tTop - 22, W * 0.4, 48, 20), s.topC, s.topSh, 0.3);
    ln(c, line([[0, tTop - 18], [0, tTop + 22]]), s.topAcc, 5);
  } else if (s.top === "puffer") {
    clipped(c, torso, (cc) => { for (let k = 1; k <= 3; k++) ln(cc, q([-sw / 2, tTop + k * L.torsoH * 0.25], [0, tTop + k * L.torsoH * 0.25 + 14], [sw / 2, tTop + k * L.torsoH * 0.25]), s.topSh, 6); ln(cc, line([[0, tTop], [0, tB + 20]]), s.topAcc, 7); });
    part(c, rrect(-W * 0.26, tTop - 30, W * 0.52, 62, 28), s.topC, s.topSh, 0.35);
  } else if (s.top === "cardigan") {
    flat(c, poly([[-sw * 0.2, tTop - 2], [sw * 0.2, tTop - 2], [0, tTop + L.torsoH * 0.55]]), s.shirt ?? "#ffffff");
    ln(c, line([[-sw * 0.2, tTop], [-2, tTop + L.torsoH * 0.56], [-2, tB + 18]]), s.topSh, 6);
    for (let k = 0; k < 3; k++) flat(c, ell(10, tTop + L.torsoH * (0.64 + k * 0.12), 8, 8), s.topAcc, false);
    clipped(c, torso, (cc) => { ln(cc, line([[-sw / 2, tB - 6], [sw / 2, tB - 6]]), s.topSh, 16); });
  } else { // tee: round collar
    flat(c, q([-W * 0.16, tTop + 2], [0, tTop + 44], [W * 0.16, tTop + 2]) + "Z", s.skin, st !== "C");
  }
  // --- neck, ears, head
  if (L.neck > 0) part(c, rrect(-W * 0.13, neckTop - 10, W * 0.26, L.neck + 26, 10), s.skin, s.skinSh, 0.3);
  for (const i of [-1, 1]) part(c, ell(i * (W / 2 - 6), hy + H * 0.05, W * 0.09, H * 0.12), s.skin, s.skinSh, 0.25);
  part(c, head, s.skin, s.skinSh, 1.1);
  if (s.hoops) for (const i of [-1, 1]) { if (L.lw) ln(c, ell(i * (W / 2 - 4), hy + H * 0.21, 20, 22), L.ink, 13); ln(c, ell(i * (W / 2 - 4), hy + H * 0.21, 20, 22), "#ffc83a", 7); }
  if (s.hair === "bald" && st !== "D") flat(c, ell(-W * 0.14, hy - H * 0.36, W * 0.13, H * 0.06), "#ffffff", false, 0.45);

  // --- face
  const ex = W * (st === "C" ? 0.19 : 0.2), ey = hy + H * (st === "A" ? 0.02 : 0.0), my = hy + H * 0.3, fe = L.feat;
  if (s.beard) clipped(c, head, (cc) => { flat(cc, ell(0, hy + H * 0.5, W * 0.6, H * 0.36), s.hairC, false); flat(cc, ell(0, my + H * 0.02, W * 0.17, H * 0.08), s.skin, false); });
  const cheek = st === "C" ? "#ff8fa3" : "#ff6fa0";
  if (st !== "D") for (const i of [-1, 1]) flat(c, ell(i * W * 0.31, hy + H * 0.17, W * (st === "C" ? 0.07 : 0.075), H * 0.045 * (st === "C" ? 1.5 : 1)), cheek, false, st === "C" ? 0.85 : 0.42);
  else for (const i of [-1, 1]) for (let k = 0; k < 3; k++) ln(c, line([[i * W * 0.3 + k * 10 - 12, hy + H * 0.2], [i * W * 0.3 + k * 10 - 4, hy + H * 0.13]]), fe, 3);
  // eyes
  for (const i of [-1, 1]) {
    const x = i * ex;
    if (s.expr === "laugh") { ln(c, q([x - W * 0.09, ey + 6], [x, ey - H * 0.13], [x + W * 0.09, ey + 6]), fe, st === "C" ? 9 : 11); continue; }
    if (st === "A") {
      const rx = W * 0.115 * (s.expr === "shock" ? 1.12 : 1), ry = H * 0.14 * (s.expr === "shock" ? 1.15 : 1), eye = ell(x, ey, rx, ry);
      flat(c, eye, "#ffffff");
      if (s.expr === "shock") flat(c, ell(x, ey + 4, W * 0.028, W * 0.028), fe, false);
      else clipped(c, eye, (cc) => {
        flat(cc, ell(x - i * 6, ey + 8, W * 0.078, W * 0.078), s.iris, false); flat(cc, ell(x - i * 6, ey + 10, W * 0.042, W * 0.042), fe, false);
        flat(cc, ell(x - i * 6 - 10, ey - 6, W * 0.024, W * 0.024), "#ffffff", false); flat(cc, ell(x - i * 6 + 9, ey + 20, W * 0.011, W * 0.011), "#ffffff", false);
        if (s.expr === "smirk") flat(cc, rrect(x - rx - 4, ey - ry - 4, 2 * rx + 8, ry * 0.9, 4), s.skin, false);
      });
      if (s.expr === "smirk") ln(c, line([[x - rx, ey - ry * 0.12], [x + rx, ey - ry * 0.12]]), fe, L.lw);
      ln(c, eye, fe, L.lw * 0.9);
    } else if (st === "C") {
      if (s.expr === "shock") { flat(c, ell(x, ey, W * 0.085, W * 0.085), "#ffffff", false); flat(c, ell(x, ey + 3, W * 0.03, W * 0.03), fe, false); }
      else {
        flat(c, ell(x, ey, W * 0.05, W * 0.058), fe, false); flat(c, ell(x - 6, ey - 8, W * 0.016, W * 0.016), "#ffffff", false);
        if (s.expr === "smirk") flat(c, rrect(x - W * 0.07, ey - W * 0.09, W * 0.14, W * 0.075, 3), s.skin, false);
      }
    } else {
      const rx = W * 0.105 * (s.expr === "shock" ? 1.1 : 1), ry = H * 0.065 * (s.expr === "shock" ? 1.5 : 1);
      const eye = `M${f(x - rx)} ${f(ey)}Q${f(x)} ${f(ey - ry * 1.9)} ${f(x + rx)} ${f(ey)}Q${f(x)} ${f(ey + ry * 1.3)} ${f(x - rx)} ${f(ey)}Z`;
      flat(c, eye, "#ffffff", false);
      clipped(c, eye, (cc) => {
        flat(cc, ell(x - i * 3, ey - 2, s.expr === "shock" ? W * 0.02 : W * 0.048, s.expr === "shock" ? W * 0.02 : W * 0.048), fe, false);
        if (s.expr !== "shock") flat(cc, ell(x - i * 3 - 5, ey - 8, W * 0.014, W * 0.014), "#ffffff", false);
        if (s.expr === "smirk") flat(cc, rrect(x - rx, ey - ry * 2, 2 * rx, ry * 1.55, 2), s.skin, false);
      });
      ln(c, `M${f(x - rx - 4)} ${f(ey + 2)}Q${f(x)} ${f(ey - ry * (s.expr === "smirk" ? 0.9 : 1.9))} ${f(x + rx + 4)} ${f(ey - 2)}`, fe, 8);
      ln(c, `M${f(x - rx)} ${f(ey)}Q${f(x)} ${f(ey + ry * 1.3)} ${f(x + rx)} ${f(ey)}`, fe, 3);
    }
  }
  // nose
  if (st === "A") flat(c, ell(0, hy + H * 0.15, W * 0.05, H * 0.033), s.skinSh, false);
  if (st === "D") ln(c, line([[W * 0.015, hy + H * 0.04], [-W * 0.04, hy + H * 0.18], [W * 0.03, hy + H * 0.19]]), fe, 4);
  // mouth
  const mw = st === "D" ? 0.8 : 1, mouthC = "#3b0d1f";
  if (s.expr === "grin" || s.expr === "laugh") {
    const k = s.expr === "laugh" ? 1.2 : 1, w2 = W * 0.17 * k * mw, d2 = H * 0.15 * k, y0 = my - H * 0.04;
    const m = `M${f(-w2)} ${f(y0)}Q0 ${f(y0 - H * 0.03)} ${f(w2)} ${f(y0)}Q${f(w2 * 0.9)} ${f(y0 + d2)} 0 ${f(y0 + d2)}Q${f(-w2 * 0.9)} ${f(y0 + d2)} ${f(-w2)} ${f(y0)}Z`;
    flat(c, m, mouthC, st !== "C");
    clipped(c, m, (cc) => { flat(cc, rrect(-w2, y0 - H * 0.05, 2 * w2, H * 0.085, 6), "#ffffff", false); flat(cc, ell(0, y0 + d2, w2 * 0.6, d2 * 0.42), "#ff6b8b", false); });
    if (st !== "C") ln(c, m, fe, L.lw * 0.8);
  } else if (s.expr === "smile") ln(c, q([-W * 0.12, my], [0, my + H * 0.1], [W * 0.12, my]), fe, st === "C" ? 8 : L.lw);
  else if (s.expr === "smirk") ln(c, q([-W * 0.1 * mw, my + H * 0.03], [W * 0.05, my + H * 0.055], [W * 0.15 * mw, my - H * 0.04]), fe, st === "C" ? 8 : L.lw * 1.1);
  else if (s.expr === "shock") { const m = ell(0, my + H * 0.02, W * 0.065, H * 0.085); flat(c, m, mouthC, st !== "C"); clipped(c, m, (cc) => flat(cc, ell(0, my + H * 0.1, W * 0.05, H * 0.04), "#ff6b8b", false)); }
  if (s.mustache) {
    const y = my - H * 0.075, w2 = W * 0.21;
    part(c, `M0 ${f(y)}C${f(-w2 * 0.35)} ${f(y - H * 0.07)} ${f(-w2)} ${f(y - H * 0.05)} ${f(-w2 * 1.05)} ${f(y + H * 0.05)}C${f(-w2 * 0.6)} ${f(y + H * 0.06)} ${f(-w2 * 0.3)} ${f(y + H * 0.03)} 0 ${f(y + H * 0.035)}` +
      `C${f(w2 * 0.3)} ${f(y + H * 0.03)} ${f(w2 * 0.6)} ${f(y + H * 0.06)} ${f(w2 * 1.05)} ${f(y + H * 0.05)}C${f(w2)} ${f(y - H * 0.05)} ${f(w2 * 0.35)} ${f(y - H * 0.07)} 0 ${f(y)}Z`, s.hairC, darker(s.hairC, 0.8), 0.25);
  }

  // --- hair in front
  const tY = hy - H / 2;
  if (s.hair === "spiky") {
    const pts: V[] = [[-W * 0.53, hy + H * 0.04], [-W * 0.56, hy - H * 0.28]];
    const n = 7;
    for (let k = 0; k <= n; k++) {
      const a = Math.PI * (1.08 + (0.84 * k) / n), tip = k % 2 === 0;
      const rx = tip ? W * 0.64 : W * 0.5, ry = tip ? H * 0.68 : H * 0.53;
      pts.push([Math.cos(a) * rx, hy - H * 0.06 + Math.sin(a) * ry]);
    }
    pts.push([W * 0.56, hy - H * 0.28], [W * 0.53, hy + H * 0.04], [W * 0.43, hy - H * 0.2], [W * 0.26, hy - H * 0.12], [W * 0.13, hy - H * 0.25], [0, hy - H * 0.14], [-W * 0.15, hy - H * 0.26], [-W * 0.3, hy - H * 0.13], [-W * 0.43, hy - H * 0.22]);
    part(c, poly(pts), s.hairC, darker(s.hairC, 0.6), 0.9);
  } else if (s.hair === "curly") { // one scalloped outline (no inner circles), curls along the forehead
    const n = 12, rx = W * 0.53, ry = H * 0.56, cy = hy - H * 0.03, pts: V[] = [];
    for (let k = 0; k <= n; k++) { const a = Math.PI * (0.97 + (1.06 * k) / n); pts.push([Math.cos(a) * rx, cy + Math.sin(a) * ry]); }
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    for (let k = 1; k <= n; k++) { const rb = Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]) * 0.6; d += `A${f(rb)} ${f(rb)} 0 0 1 ${f(pts[k][0])} ${f(pts[k][1])}`; }
    for (const p of [[W * 0.42, hy - H * 0.08], [W * 0.21, hy - H * 0.2], [0, hy - H * 0.23], [-W * 0.21, hy - H * 0.2], [-W * 0.42, hy - H * 0.08]] as V[]) d += `A${f(W * 0.13)} ${f(W * 0.13)} 0 0 1 ${f(p[0])} ${f(p[1])}`;
    part(c, d + "Z", s.hairC, darker(s.hairC, 0.5), 0.6);
    for (const [x0, y0] of [[-0.3, -0.36], [-0.05, -0.42], [0.2, -0.38], [-0.38, -0.2], [0.36, -0.22]] as V[])
      ln(c, `M${f(W * x0)} ${f(hy + H * y0)}a${f(W * 0.05)} ${f(W * 0.05)} 0 1 1 ${f(W * 0.07)} ${f(-H * 0.01)}`, darker(s.hairC, 2.6), 4, 0.75);
  } else if (s.hair === "puffs") {
    part(c, `M${f(-W * 0.54)} ${f(hy - H * 0.02)}A${f(W * 0.54)} ${f(H * 0.54)} 0 0 1 ${f(W * 0.54)} ${f(hy - H * 0.02)}Q${f(W * 0.2)} ${f(hy - H * 0.34)} 0 ${f(hy - H * 0.26)}Q${f(-W * 0.2)} ${f(hy - H * 0.34)} ${f(-W * 0.54)} ${f(hy - H * 0.02)}Z`, s.hairC, darker(s.hairC, 0.5), 0.8);
    ln(c, q([-W * 0.48, hy - H * 0.3], [0, tY - H * 0.08], [W * 0.48, hy - H * 0.3]), s.topAcc, st === "C" ? 16 : 18);
  } else if (s.hair === "bald") {
    for (const i of [-1, 1]) part(c, ell(i * W * 0.47, hy - H * 0.06, W * 0.11, H * 0.19), s.hairC, darker(s.hairC, 0.8), 0.3);
  }
  // brows
  const by = ey - H * (st === "D" ? 0.15 : 0.22) - (s.expr === "shock" || s.expr === "laugh" ? H * 0.05 : 0);
  for (const i of [-1, 1]) {
    const x = i * ex, tilt = s.expr === "smirk" ? (i < 0 ? -H * 0.05 : H * 0.025) : s.expr === "shock" ? -H * 0.02 : 0;
    const a: V = [x - W * 0.09, by + tilt * (i < 0 ? 0 : 1) + (i < 0 ? 0 : 0)], b: V = [x + W * 0.09, by + tilt * (i < 0 ? 1 : 0)];
    const pa: V = i < 0 ? [a[0], a[1] + H * 0.02] : a, pb: V = i > 0 ? [b[0], b[1] + H * 0.02] : b;
    if (st === "D") part(c, poly([pa, [pb[0], pb[1] - 10], [pb[0], pb[1] + 4], [pa[0], pa[1] + 14]]), s.brow, s.brow, 0.1);
    else ln(c, line([pa, pb]), s.brow, st === "C" ? 12 : H * 0.042);
  }
  // glasses
  if (s.glasses) {
    const gw = W * 0.34, gh = H * (st === "D" ? 0.2 : 0.27);
    for (const i of [-1, 1]) { flat(c, rrect(i * ex - gw / 2, ey - gh / 2, gw, gh, W * 0.06), "#ffffff", false, 0.14); ln(c, rrect(i * ex - gw / 2, ey - gh / 2, gw, gh, W * 0.06), "#111016", st === "A" ? 12 : 11); }
    ln(c, q([-ex + gw / 2, ey - 6], [0, ey - 18], [ex - gw / 2, ey - 6]), "#111016", 10);
    for (const i of [-1, 1]) ln(c, line([[i * (ex + gw / 2), ey - gh * 0.3], [i * W * 0.5, ey - gh * 0.2]]), "#111016", 9);
    if (st === "A") for (const i of [-1, 1]) ln(c, line([[i * ex - gw * 0.3, ey - gh * 0.1], [i * ex - gw * 0.12, ey - gh * 0.32]]), "#ffffff", 6, 0.7);
  }

  // --- arms (in front of the torso), hands
  for (const [idx, i] of [[0, -1], [1, 1]] as const) {
    const [th, be] = s.arms[idx], kW = puffy ? 1.4 : 1;
    const S: V = [i * (sw / 2 - L.armW0 * 0.5), tTop + L.armW0 * 0.55];
    const dir = (deg: number): V => [i * Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
    const u = dir(th), v = dir(th + be), half = L.armLen / 2;
    const E: V = [S[0] + u[0] * half, S[1] + u[1] * half], Hd: V = [E[0] + v[0] * half, E[1] + v[1] * half];
    const sleeve = s.top === "tee";
    const col = sleeve ? s.skin : s.topC, sh = sleeve ? s.skinSh : s.topSh;
    part(c, capsule(S, E, L.armW0 * kW, L.armW0 * 0.92 * kW) + capsule(E, Hd, L.armW0 * 0.92 * kW, L.armW1 * kW), col, sh, 0.5);
    if (sleeve) part(c, capsule(S, [S[0] + u[0] * half * 0.62, S[1] + u[1] * half * 0.62], L.armW0 * 1.22, L.armW0 * 1.16), s.topC, s.topSh, 0.4);
    if (s.top === "track") { const n0: V = [-u[1] * i, u[0] * i]; ln(c, line([[S[0] + n0[0] * 0, S[1] + 6], [E[0] + i * L.armW0 * 0.32, E[1]], [Hd[0] + i * L.armW1 * 0.3 - v[0] * 18, Hd[1] - v[1] * 18]]), s.topAcc, 8); }
    if (puffy) for (const t of [0.35, 0.7]) { const p: V = t < 0.5 ? [S[0] + u[0] * half * t * 2, S[1] + u[1] * half * t * 2] : [E[0] + v[0] * half * (t - 0.5) * 2, E[1] + v[1] * half * (t - 0.5) * 2]; const dd = t < 0.5 ? u : v; const nx = -dd[1], ny = dd[0], hw = L.armW0 * kW * 0.5; ln(c, line([[p[0] - nx * hw, p[1] - ny * hw], [p[0] + nx * hw, p[1] + ny * hw]]), s.topSh, 6); }
    if (!sleeve) { const cuff: V = [Hd[0] - v[0] * 22, Hd[1] - v[1] * 22]; part(c, capsule(cuff, [Hd[0] - v[0] * 6, Hd[1] - v[1] * 6], L.armW1 * kW * 1.02, L.armW1 * kW * 1.02), s.top === "track" ? s.topAcc : s.topSh, darker(s.topSh, 0.8), 0.2); }
    const hand = ell(Hd[0] + v[0] * L.handR * 0.4, Hd[1] + v[1] * L.handR * 0.4, L.handR, L.handR) + ell(Hd[0] + v[0] * L.handR * 0.2 - i * L.handR * 0.8, Hd[1] + v[1] * L.handR * 0.2 - L.handR * 0.3, L.handR * 0.42, L.handR * 0.42);
    part(c, hand, s.skin, s.skinSh, 0.3);
  }
}

export const Char2D: React.FC<{ s: Spec; st: Style2D; x: number; y: number; scale: number; id: string }> = ({ s, st, x, y, scale, id }) => {
  const L = LOOKS[st];
  const mk = (sil: boolean) => { const c: Ctx = { st, L, id: id + (sil ? "s" : "m"), n: 0, out: [], sil }; build(c, s); return c.out; };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale * s.h})`}>
      {st === "C" && <g filter="url(#sticker)">{mk(true)}</g>}
      {st === "D" && <g transform="translate(16 10)" opacity={0.9}>{mk(true)}</g>}
      {mk(false)}
    </g>
  );
};
