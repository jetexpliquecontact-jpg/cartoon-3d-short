// Style lab round 5: the chosen « 4B crayonné » model in REAL 3D (three.js). Same 5 characters and the same
// detailed outfits as paint2d.tsx, built from lathes, tubes and spheres; the outfit details (seams, stitching, quilting,
// stripes, zips, pockets, knit, reflective bands) and the faces are painted into canvas textures mapped on the volumes.
// Look: one warm key light with real cast shadows (head on chest, hair on forehead, arms, the ground), a soft violet
// terminator, glossy reflections + a warm highlight crescent on the lit edges, pencil hatching in the shadows (screen
// space) and an uneven, slightly wobbly double pencil outline (inverted hulls with noise).
// Two head shapes: round (the 2D model 4 head) or « patate » (the same lumpy outlines as the 2D potato heads).
import React, { useMemo } from "react";
import * as THREE from "three";
import { AbsoluteFill, Img, staticFile } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { LAB_FONT } from "./StyleLab";
import { CAST4, C4, POTATO, POTATO_K, Potato } from "./paint2d";

type V2 = [number, number];
type V3 = [number, number, number];
const FOV = 20, F = 960 / Math.tan(((FOV / 2) * Math.PI) / 180);
/** focal length in 1080x1920 px shared by every material (outline widths, hatching): the films set it from their camera fov */
export const UF = { value: F };
/** minimum outline width in px (1080x1920) for characters seen from afar (0 = off, the default: other videos unchanged).
 *  Far away the pencil noise thins the line below a pixel and it vanishes; this floor fades in from 3 to 10 m. */
export const UFLOOR = { value: 0 };
const INK = "#34243c";
const rad = (d: number) => (d * Math.PI) / 180;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const hx = (c: string): [number, number, number] => { const n = parseInt(c.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const toHex = (r: number, g: number, b: number) => "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
export const mul = (c: string, k: number) => { const [r, g, b] = hx(c); return toHex(r * k, g * k, b * k); };
export const mix = (a: string, b: string, t: number) => { const A = hx(a), B2 = hx(b); return toHex(A[0] + (B2[0] - A[0]) * t, A[1] + (B2[1] - A[1]) * t, A[2] + (B2[2] - A[2]) * t); };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const arr = (v: THREE.Vector3) => v.toArray() as V3;

// ------------------------------------------------------------------ the 2D model 4 body, in 2D units (y down, feet at 0)
const B = { W: 360, H: 334, sq: 2.25, egg: 0.06, sink: 0.07, rB: 120, rM: 116, rT: 90, capT: 44, capB: 30, yShoulder: -696,
  yWaist: -446, yCrotch: -352, ankle: -26, legGap: 44, footX: 50, legW0: 58, legW1: 44, armW: 27, a1: 158, a2: 146, handR: 20, shoeW: 100, shoeH: 46 };
const HEM: Record<C4["top"], number> = { tee: -414, puffer: -372, track: -398, cardigan: -366, hivis: -392, argyle: -414, jacket: -380 };
const hemOf = (s: C4) => (s.frock ? -236 : HEM[s.top]);
const CY = B.yShoulder - B.capT - B.H / 2 + B.sink * B.H; // head centre (2D)
const CYW = -CY / 1000; // head centre (world)
const TZ = 0.74, HZ = 0.86; // torso / head depth
const torsoR = (u: number) => (1 - u) * (1 - u) * B.rB + 2 * u * (1 - u) * B.rM + u * u * B.rT;

// ------------------------------------------------------------------ materials
const VIOLET = new THREE.Color("#4a3aa8");
/** scene light on the characters (shader-like).
 *  Shared by every crayon material; the defaults leave the original look untouched (golf test, model sheets).
 *  uKeyTint / uShadeTint: colour of the lit / shaded side; uPtK: how much the practical lights (lamp, screen, spots: every
 *  light but the sun) add; uRim: a coloured back light (contre-jour) on the silhouette, from uRimDir (view space). */
export const CREW = {
  uKeyTint: { value: new THREE.Vector3(1, 1, 1) }, uShadeTint: { value: new THREE.Vector3(1, 1, 1) }, uPtK: { value: 0 },
  uRim: { value: 0 }, uRimCol: { value: new THREE.Vector3(1, 0.8, 0.55) }, uRimDir: { value: new THREE.Vector3(0.7, 0.45, -0.55).normalize() }, uRimPow: { value: 2.6 },
};
const PARS = `
uniform vec3 uKeyTint;
uniform vec3 uShadeTint;
uniform float uPtK;
uniform float uRim;
uniform vec3 uRimCol;
uniform vec3 uRimDir;
uniform float uRimPow;
vec3 gPt;
vec3 gLast;
uniform float uGloss;
uniform float uShin;
uniform float uHi;
uniform float uShK;
uniform float uHatch;
uniform float uSoft;
uniform float uF;
uniform vec3 uViolet;
uniform sampler2D uSpecMap;
uniform float uUseSpec;
varying vec3 vViewPosition;
float gLit;
float gSh;
vec3 gL;
struct ToonMaterial { vec3 diffuseColor; };
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
  float nl = dot( geometryNormal, directLight.direction );
  float sh = clamp( dot( directLight.color, vec3( 0.33333 ) ), 0.0, 1.0 );
  gLit = smoothstep( -uSoft, uSoft + 0.3, nl ) * sh;
  gSh = sh;
  gL = directLight.direction;
  // every light is summed; the sun (the only directional light) is called last, so gPt - gLast = the practical lights
  vec3 pc = directLight.color * smoothstep( -0.05, 0.45, nl );
  gPt += pc; gLast = pc;
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) { }
#define RE_Direct RE_Direct_Toon
#define RE_IndirectDiffuse RE_IndirectDiffuse_Toon
`;
const OUTGOING = `
vec3 base = diffuseColor.rgb;
vec3 shadeC = mix( base * uShK, uViolet * 0.55, 0.16 ) * uShadeTint;
vec3 col = mix( shadeC, base * uKeyTint, gLit );
col += base * min( max( gPt - gLast, 0.0 ), vec3( 1.6 ) ) * uPtK;
vec3 Vv = normalize( vViewPosition );
float facing = clamp( dot( normal, Vv ), 0.0, 1.0 );
float crest = pow( 1.0 - facing, 2.0 ) * smoothstep( 0.1, 0.6, dot( normal, gL ) ) * gSh;
col = mix( col, base * 0.35 + vec3( 1.0, 0.92, 0.78 ) * 0.7, clamp( crest * uHi, 0.0, 1.0 ) );
vec3 Hh = normalize( gL + Vv );
float spv = pow( max( dot( normal, Hh ), 0.0 ), uShin );
float glo = uGloss;
#ifdef USE_MAP
  glo *= mix( 1.0, texture2D( uSpecMap, vMapUv ).r, uUseSpec );
#endif
col = mix( col, vec3( 1.0 ), smoothstep( 0.42, 0.62, spv ) * glo * gSh );
vec2 scr = uF * ( -vViewPosition.xy ) / vViewPosition.z;
float ht = dot( scr, vec2( 0.788, 0.616 ) ) / 5.5 + 0.4 * sin( scr.y * 0.045 + scr.x * 0.017 );
float hl = 1.0 - smoothstep( 0.12, 0.26, abs( fract( ht ) - 0.5 ) );
col = mix( col, col * 0.42, hl * uHatch * ( 1.0 - smoothstep( 0.08, 0.55, gLit ) ) );
float rimF = pow( 1.0 - facing, uRimPow ) * smoothstep( -0.15, 0.55, dot( normal, uRimDir ) );
col += uRimCol * rimF * uRim;
vec3 outgoingLight = col;
`;
type MO = { map?: THREE.Texture; spec?: THREE.Texture; gloss?: number; shin?: number; hi?: number; shK?: number; hatch?: number; soft?: number };
const matCache = new Map<string, THREE.MeshToonMaterial>();
function mat(col: string, o: MO = {}) {
  const key = o.map || o.spec ? "" : `${col}|${o.gloss}|${o.shin}|${o.hi}|${o.shK}|${o.hatch}|${o.soft}`;
  if (key && matCache.has(key)) return matCache.get(key)!;
  const m = new THREE.MeshToonMaterial({ color: o.map ? "#ffffff" : col, map: o.map ?? null });
  const u = {
    uGloss: { value: o.gloss ?? 0.3 }, uShin: { value: o.shin ?? 40 }, uHi: { value: o.hi ?? 0.35 }, uShK: { value: o.shK ?? 0.5 },
    uHatch: { value: o.hatch ?? 0.26 }, uSoft: { value: o.soft ?? 0.12 }, uF: UF, uViolet: { value: VIOLET },
    uSpecMap: { value: o.spec ?? null }, uUseSpec: { value: o.spec ? 1 : 0 }, ...CREW,
  };
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <lights_toon_pars_fragment>", PARS)
      .replace("#include <lights_toon_fragment>", "gLit = 0.0; gSh = 1.0; gL = vec3( 0.0, 1.0, 0.0 ); gPt = vec3( 0.0 ); gLast = vec3( 0.0 );\n#include <lights_toon_fragment>")
      .replace("vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;", OUTGOING);
  };
  if (key) matCache.set(key, m);
  return m;
}
const OUT_VS = `
uniform float uPx;
uniform float uF;
uniform float uFloor;
uniform float uK;
uniform float uSeed;
uniform vec2 uShift;
float hsh( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
float vnoise( vec3 x ) {
  vec3 i = floor( x ); vec3 f = fract( x ); f = f * f * ( 3.0 - 2.0 * f );
  return mix( mix( mix( hsh( i ), hsh( i + vec3( 1.0, 0.0, 0.0 ) ), f.x ), mix( hsh( i + vec3( 0.0, 1.0, 0.0 ) ), hsh( i + vec3( 1.0, 1.0, 0.0 ) ), f.x ), f.y ),
              mix( mix( hsh( i + vec3( 0.0, 0.0, 1.0 ) ), hsh( i + vec3( 1.0, 0.0, 1.0 ) ), f.x ), mix( hsh( i + vec3( 0.0, 1.0, 1.0 ) ), hsh( i + vec3( 1.0, 1.0, 1.0 ) ), f.x ), f.y ), f.z );
}
void main() {
  vec4 wp = modelMatrix * vec4( position, 1.0 );
  vec4 mv = viewMatrix * wp;
  vec3 n = normalize( normalMatrix * normal );
  float d = -mv.z;
  float far = uFloor > 0.0 ? smoothstep( 3.0, 10.0, d ) : 0.0;
  float px = uPx * mix( 0.35 + 1.3 * vnoise( wp.xyz * 26.0 + uSeed ), 1.0, 0.45 * far );
  px = max( px, uFloor * uK * far );
  mv.xyz += n * px * d / uF;
  vec2 wob = vec2( vnoise( wp.xyz * 8.0 + uSeed + 3.1 ), vnoise( wp.xyz * 8.0 + uSeed + 7.7 ) ) - 0.5;
  mv.xy += ( wob * 1.6 + uShift ) * d / uF;
  gl_Position = projectionMatrix * mv;
}`;
const OUT_FS = `uniform vec3 uCol;
uniform float uOp;
void main() {
  gl_FragColor = vec4( uCol, uOp );
  #include <colorspace_fragment>
}`;
const outCache = new Map<string, THREE.ShaderMaterial>();
function outline(px: number, pass: 0 | 1) {
  const key = `${px}|${pass}`;
  if (!outCache.has(key)) outCache.set(key, new THREE.ShaderMaterial({
    uniforms: { uPx: { value: pass ? px * 1.7 : px }, uF: UF, uFloor: UFLOOR, uK: { value: pass ? 1.7 : 1 }, uSeed: { value: pass ? 17.3 : 3.1 }, uShift: { value: new THREE.Vector2(pass ? 1.2 : 0, pass ? -0.9 : 0) },
      uCol: { value: new THREE.Color(INK) }, uOp: { value: pass ? 0.35 : 1 } },
    vertexShader: OUT_VS, fragmentShader: OUT_FS, side: THREE.BackSide, transparent: pass === 1, depthWrite: pass === 0,
  }));
  return outCache.get(key)!;
}

let KEY = 0;
const kk = () => "k" + KEY++;
type PO = { p?: V3; q?: THREE.Quaternion; r?: V3; s?: V3 | number; lw?: number; cast?: boolean };
const part = (geo: THREE.BufferGeometry, m: THREE.Material, o: PO = {}) => {
  const s = o.s ?? 1, sc = (typeof s === "number" ? [s, s, s] : s) as V3, lw = o.lw ?? 1.5;
  return (
    <group key={kk()} position={o.p ?? [0, 0, 0]} scale={sc} {...(o.q ? { quaternion: o.q } : { rotation: o.r ?? [0, 0, 0] })}>
      <mesh geometry={geo} material={m} castShadow={o.cast !== false} receiveShadow />
      {lw > 0 && <mesh geometry={geo} material={outline(lw, 0)} />}
      {lw > 0 && <mesh geometry={geo} material={outline(lw, 1)} />}
    </group>
  );
};
const SPH = new THREE.SphereGeometry(1, 36, 24);
const SPH_S = new THREE.SphereGeometry(1, 16, 12);
const ball = (p: V3 | THREE.Vector3, s: V3 | number, m: THREE.Material, lw = 1.3, r?: V3, q?: THREE.Quaternion) =>
  part(SPH, m, { p: Array.isArray(p) ? p : arr(p), s, lw, r, q });
const qFrom = (d: THREE.Vector3) => new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize());

// ------------------------------------------------------------------ lathe surfaces with a known (x, y) → uv mapping
function resample(pts: V2[], n: number): V2[] {
  const S = [0];
  for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = S[S.length - 1], out: V2[] = [];
  let j = 0;
  for (let i = 0; i <= n; i++) {
    const s = (i / n) * tot;
    while (j < S.length - 2 && S[j + 1] < s) j++;
    const t = (s - S[j]) / Math.max(1e-9, S[j + 1] - S[j]);
    out.push([pts[j][0] + (pts[j + 1][0] - pts[j][0]) * t, pts[j][1] + (pts[j + 1][1] - pts[j][1]) * t]);
  }
  return out;
}
type LMap = { geo: THREE.LatheGeometry; tot: number; r: (y: number) => number; v: (y: number) => number; uv: (x: number, y: number) => V2 };
/** a lathe whose front (+z) is the middle of the texture (u = 0.5), u growing toward +x; profile y must increase */
function latheMap(profile: V2[], n = 72, segs = 72): LMap {
  const pts = resample(profile, n);
  const S = [0];
  for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = S[S.length - 1];
  const geo = new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(Math.max(0.0004, r), y)), segs, Math.PI, Math.PI * 2);
  const find = (y: number) => {
    let i = 0;
    while (i < pts.length - 2 && pts[i + 1][1] < y) i++;
    const t = clamp((y - pts[i][1]) / Math.max(1e-9, pts[i + 1][1] - pts[i][1]), 0, 1);
    return { r: pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, s: S[i] + (S[i + 1] - S[i]) * t };
  };
  return {
    geo, tot, r: (y) => find(y).r, v: (y) => find(y).s / tot,
    uv: (x, y) => { const f = find(y), ph = Math.asin(clamp(x / Math.max(1e-6, f.r), -0.999, 0.999)); return [0.5 + ph / (2 * Math.PI), f.s / tot]; },
  };
}
/** a tube along local +y from 0 to len with round ends; paint it in (angle from the front, t along) */
function tubeMap(len: number, r0: number, r1: number, rf?: (t: number) => number) {
  const prof: V2[] = [];
  for (let i = 0; i <= 8; i++) { const a = -Math.PI / 2 + (i / 8) * (Math.PI / 2); prof.push([r0 * Math.cos(a), r0 * Math.sin(a)]); }
  for (let i = 1; i < 30; i++) { const t = i / 30; prof.push([(r0 + (r1 - r0) * t) * (rf ? rf(t) : 1), t * len]); }
  for (let i = 0; i <= 8; i++) { const a = (i / 8) * (Math.PI / 2); prof.push([r1 * Math.cos(a), len + r1 * Math.sin(a)]); }
  const L = latheMap(prof, 70, 40);
  return { geo: L.geo, tot: L.tot, len, r0, v: (t: number) => L.v(t * len) };
}
type TMap = ReturnType<typeof tubeMap>;
/** which way (angle) the world-side `side` of a tube is, once rotated by q */
const outerAng = (q: THREE.Quaternion, side: number) => (V(1, 0, 0).applyQuaternion(q).x * side > 0 ? 1 : -1) * (Math.PI / 2);
const tubePart = (a: THREE.Vector3, b: THREE.Vector3, r0: number, r1: number, m: THREE.Material, lw = 1.4) => {
  const T = tubeMap(a.distanceTo(b), r0, r1);
  return part(T.geo, m, { p: arr(a), q: qFrom(b.clone().sub(a)), lw });
};

// ------------------------------------------------------------------ canvas painting
type Mp = (p: V2) => V2;
function cv(w: number, h: number, bg: string) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const g = c.getContext("2d")!; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.lineCap = "round"; g.lineJoin = "round";
  return { c, g };
}
const texOf = (c: HTMLCanvasElement, srgb = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true; return t; };
const pathP = (g: CanvasRenderingContext2D, M: Mp, pts: V2[], close = false) => {
  g.beginPath(); pts.forEach((p, i) => { const [x, y] = M(p); if (i) g.lineTo(x, y); else g.moveTo(x, y); }); if (close) g.closePath();
};
const strokeP = (g: CanvasRenderingContext2D, M: Mp, pts: V2[], col: string, w: number, dash?: number[], a = 1, close = false) => {
  pathP(g, M, pts, close); g.strokeStyle = col; g.lineWidth = w; g.setLineDash(dash ?? []); g.globalAlpha = a; g.stroke(); g.globalAlpha = 1; g.setLineDash([]);
};
const fillP = (g: CanvasRenderingContext2D, M: Mp, pts: V2[], col: string, a = 1) => { pathP(g, M, pts, true); g.fillStyle = col; g.globalAlpha = a; g.fill(); g.globalAlpha = 1; };
const qb = (a: V2, c: V2, b: V2, n = 16): V2[] => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]] as V2; });
const ln = (a: V2, b: V2, n = 10): V2[] => Array.from({ length: n + 1 }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as V2);
const ellP = (cx: number, cy: number, rx: number, ry: number, n = 40): V2[] => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos((i / n) * Math.PI * 2), cy + ry * Math.sin((i / n) * Math.PI * 2)] as V2);
const rectP = (x: number, y: number, w: number, h: number): V2[] => [...ln([x, y], [x + w, y]), ...ln([x + w, y], [x + w, y + h]), ...ln([x + w, y + h], [x, y + h]), ...ln([x, y + h], [x, y])];

// ------------------------------------------------------------------ textures: torso, pelvis, legs, sleeves, face
function torsoProfile(s: C4): V2[] {
  const hem = -hemOf(s) / 1000, y0 = hem + B.capB / 1000, yS = -B.yShoulder / 1000;
  const bulge = (u: number) => (s.top === "puffer" ? 1.1 + 0.045 * Math.pow(Math.sin(Math.PI * 5 * u), 2) : s.top === "cardigan" || s.top === "hivis" || s.top === "jacket" ? 1.03 : 1);
  const pts: V2[] = [];
  for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2); pts.push([(B.rB / 1000) * bulge(0) * Math.cos(a), y0 + (B.capB / 1000) * Math.sin(a)]); }
  for (let i = 1; i <= 40; i++) { const u = i / 40; pts.push([(torsoR(u) / 1000) * bulge(u), y0 + u * (yS - y0)]); }
  for (let i = 1; i <= 10; i++) { const a = (i / 10) * (Math.PI / 2); pts.push([(B.rT / 1000) * bulge(1) * Math.cos(a), yS + (B.capT / 1000) * Math.sin(a)]); }
  return pts;
}
function paintTorso(s: C4, TM: LMap, u2y: (u: number) => number, tH: number) {
  const w = 2048, h = Math.round((w * TM.tot) / (2 * Math.PI * 0.11));
  const { c, g } = cv(w, h, s.topC);
  const M: Mp = (p) => { const [u, v] = TM.uv(p[0] / 1000, -p[1] / 1000); return [u * w, (1 - v) * h]; };
  const k = w / (2 * Math.PI * 110), hem = hemOf(s);
  const L = (pts: V2[], col: string, wd: number, dash?: number[], a = 1) => strokeP(g, M, pts, col, wd * k, dash?.map((d) => d * k), a);
  const Fl = (pts: V2[], col: string, a = 1) => fillP(g, M, pts, col, a);
  const bandY = (y2: number) => (1 - TM.v(-y2 / 1000)) * h;
  const ring = (y2: number, col: string, wd: number, dash?: number[], wave = 0) => {
    g.beginPath(); const y = bandY(y2);
    for (let x = 0; x <= w; x += 16) { const yy = y + wave * k * Math.sin((x / w) * Math.PI * 16); if (x) g.lineTo(x, yy); else g.moveTo(x, yy); }
    g.strokeStyle = col; g.lineWidth = wd * k; g.setLineDash(dash?.map((d) => d * k) ?? []); g.stroke(); g.setLineDash([]);
  };
  const ribBand = (yTop: number, col: string, line: string) => {
    const y = bandY(yTop); g.fillStyle = col; g.fillRect(0, y, w, h - y);
    g.strokeStyle = line; g.lineWidth = 1.8 * k; for (let x = 0; x < w; x += 13 * k) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, h); g.stroke(); }
  };
  const shirtV = (wv: number, yb: number): V2[] => [...ln([-wv, u2y(1) - B.capT * 0.7], [0, yb]), ...ln([0, yb], [wv, u2y(1) - B.capT * 0.7])];
  let spec: HTMLCanvasElement | null = null;
  if (s.top === "tee") {
    for (const side of [-1, 1]) {
      L(qb([side * torsoR(0.18) * 0.95, u2y(0.16)], [side * torsoR(0.25) * 0.6, u2y(0.22)], [side * torsoR(0.3) * 0.35, u2y(0.18)]), "#4a4952", 3);
      L(qb([side * torsoR(0.75) * 0.95, u2y(0.7)], [side * torsoR(0.7) * 0.7, u2y(0.74)], [side * torsoR(0.66) * 0.5, u2y(0.7)]), "#4a4952", 2.6);
      L(qb([side * torsoR(0.5) * 0.98, u2y(0.62)], [side * torsoR(0.45) * 0.85, u2y(0.45)], [side * torsoR(0.35) * 0.95, u2y(0.3)]), "#45444d", 2.4);
    }
    ring(hem - 14, "#57565f", 2, [6, 4]);
  }
  if (s.top === "puffer") {
    for (let q = 1; q <= 4; q++) ring(u2y(q / 5), mul(s.topC, 0.62), 3.4, undefined, 2);
    L(ln([0, u2y(1) - 30], [0, hem + 20]), mul(s.topC, 0.55), 5); L(ln([0, u2y(1) - 30], [0, hem + 20]), "#f2f2f2", 3, [2, 4]);
    for (const side of [-1, 1]) L(ln([side * B.rB * 0.45, u2y(0.32)], [side * B.rB * 0.7, u2y(0.12)]), mul(s.topC, 0.5), 3);
  }
  if (s.top === "track") {
    for (const side of [-1, 1]) {
      const pts: V2[] = []; for (let i = 0; i <= 24; i++) { const u = 0.04 + (i / 24) * 0.9; pts.push([side * torsoR(u) * 0.8, u2y(u)]); }
      L(pts, s.acc ?? "#fff", 9); L(pts.map(([x, y]) => [x - side * 15, y] as V2), s.acc ?? "#fff", 5);
      L(ln([side * B.rB * 0.3, u2y(0.4)], [side * B.rB * 0.55, u2y(0.18)]), "#c7cfee", 2.6); L(ln([side * B.rB * 0.3, u2y(0.4)], [side * B.rB * 0.55, u2y(0.18)]), mul(s.topC, 0.5), 1.4, [2, 3]);
    }
    L(ln([0, u2y(1) - 40], [0, hem + 20]), "#d9def0", 4); L(ln([0, u2y(1) - 40], [0, hem + 20]), "#8a93b8", 2, [2, 3]);
    ribBand(hem - 26, mul(s.topC, 0.82), mul(s.topC, 0.62));
  }
  if (s.top === "cardigan") {
    Fl(shirtV(B.rT * 0.52, u2y(0.48)).concat([[B.rT * 0.52, u2y(1) - 60], [-B.rT * 0.52, u2y(1) - 60]]), s.shirt ?? "#fff");
    L(ln([0, u2y(1) - 20], [0, u2y(0.48)]), "#c9d2e6", 2.2);
    for (const side of [-1, 1]) {
      Fl([[side * 4, u2y(1) - 26], [side * B.rT * 0.5, u2y(1) - 36], [side * B.rT * 0.3, u2y(0.86)]], mix(s.shirt ?? "#fff", "#c9d2e6", 0.3));
      L(ln([side * B.rT * 0.56, u2y(1) - 30], [side * 6, u2y(0.46)]), mul(s.topC, 0.65), 10, undefined, 0.45);
      L(ln([side * B.rT * 0.5, u2y(1) - 30], [side * 4, u2y(0.47)]), mul(s.topC, 0.75), 2.2);
      for (const off of [0.42, 0.72]) {
        const x0 = side * B.rM * off;
        for (let q = 0; q < 7; q++) { const y = u2y(0.9) + q * 34; L(qb([x0 - 9, y], [x0, y + 10], [x0 + 9, y + 20]), mul(s.topC, 0.7), 2.6); L(qb([x0 + 9, y], [x0, y + 10], [x0 - 9, y + 20]), mul(s.topC, 0.7), 2.6); }
      }
      const px = side > 0 ? B.rB * 0.28 : -B.rB * 0.78, pw = B.rB * 0.5, py = u2y(0.3), ph = tH * 0.24;
      Fl(rectP(px, py, pw, ph), mul(s.topC, 0.94)); L(rectP(px, py, pw, ph), mul(s.topC, 0.62), 2.6); L(ln([px + 4, py + 10], [px + pw - 4, py + 10]), mul(s.topC, 0.7), 1.6, [4, 3]);
      L(ln([px, py + ph + 3], [px + pw, py + ph + 3]), mul(s.topC, 0.55), 4, undefined, 0.5);
    }
    ribBand(hem - 22, mul(s.topC, 0.88), mul(s.topC, 0.66));
  }
  if (s.top === "hivis") {
    Fl(shirtV(B.rT * 0.5, u2y(0.7)).concat([[B.rT * 0.5, u2y(1) - 60], [-B.rT * 0.5, u2y(1) - 60]]), s.shirt ?? "#2f6fd8");
    for (const side of [-1, 1]) Fl([[side * 4, u2y(1) - 26], [side * B.rT * 0.48, u2y(1) - 34], [side * B.rT * 0.26, u2y(0.88)]], mix(s.shirt ?? "#2f6fd8", "#ffffff", 0.15));
    L(shirtV(B.rT * 0.5, u2y(0.7)), mul(s.topC, 0.6), 3);
    const sp = cv(w, h, "#000000");
    for (const u of [0.28, 0.54]) {
      const y0 = bandY(u2y(u) - 14), y1 = bandY(u2y(u) + 14);
      g.fillStyle = "#e9eef6"; g.fillRect(0, y0, w, y1 - y0);
      g.fillStyle = "#9aa6b6"; g.fillRect(0, y0 - 1.2 * k, w, 2.4 * k); g.fillRect(0, y1 - 1.2 * k, w, 2.4 * k);
      sp.g.fillStyle = "#ffffff"; sp.g.fillRect(0, y0, w, y1 - y0);
      for (const x of [-B.rM * 0.6, -B.rM * 0.3, B.rM * 0.5]) L(ln([x, u2y(u) - 13], [x + 16, u2y(u) + 13]), "#ffffff", 5, undefined, 0.9);
    }
    L(ln([0, u2y(0.7)], [0, hem + 26]), mul(s.topC, 0.62), 3); L(ln([5, u2y(0.7)], [5, hem + 26]), mul(s.topC, 0.75), 1.6, [3, 3]);
    const px = -B.rM * 0.82, py = u2y(0.86), pw = B.rM * 0.5, ph = tH * 0.16;
    Fl(rectP(px, py, pw, ph), mul(s.topC, 0.93)); L(rectP(px, py, pw, ph), mul(s.topC, 0.6), 2.4); L(ln([px, py + 18], [px + pw, py + 18]), mul(s.topC, 0.6), 2.4);
    ring(hem - 10, mul(s.topC, 0.7), 2.2, [5, 4]);
    spec = sp.c;
  }
  if (s.top === "argyle") { // a diamond-pattern sweater vest over a polo
    const [dc, lc] = s.argyle ?? ["#c9463c", "#f1e6c8"], n = 14, dw = w / n, dh = dw * 1.4, yT = bandY(u2y(1) + 20);
    for (let r = -2; yT + (r * dh) / 2 < h + dh; r++) {
      if (((r % 2) + 2) % 2) continue;
      const cy = yT + (r * dh) / 2, off = (((r / 2) % 2) + 2) % 2 ? dw / 2 : 0;
      for (let j = -1; j <= n; j++) {
        const cx = j * dw + off; g.fillStyle = dc; g.beginPath(); g.moveTo(cx, cy - dh / 2); g.lineTo(cx + dw / 2, cy); g.lineTo(cx, cy + dh / 2); g.lineTo(cx - dw / 2, cy); g.closePath(); g.fill();
      }
    }
    g.strokeStyle = lc; g.lineWidth = 2.4 * k; g.setLineDash([7 * k, 5 * k]); g.globalAlpha = 0.9;
    for (let j = -n * 3; j <= n * 3; j++) for (const sg of [-1, 1]) { g.beginPath(); g.moveTo(j * dw + dw / 2, yT); g.lineTo(j * dw + dw / 2 + sg * w * 2, yT + (w * 2 * dh) / dw); g.stroke(); }
    g.setLineDash([]); g.globalAlpha = 1;
    for (const side of [-1, 1]) Fl(ellP(side * torsoR(0.93) * 0.96, u2y(0.93), 34, 46), s.shirt ?? "#fbfaf6"); // the polo at the armholes
    Fl(shirtV(B.rT * 0.5, u2y(0.6)).concat([[B.rT * 0.5, u2y(1) - 60], [-B.rT * 0.5, u2y(1) - 60]]), s.shirt ?? "#fbfaf6");
    L(shirtV(B.rT * 0.54, u2y(0.58)), mul(s.topC, 0.82), 12); L(shirtV(B.rT * 0.6, u2y(0.54)), mul(s.topC, 0.6), 2);
    L(ln([0, u2y(1) - 40], [0, u2y(0.7)]), "#d8d6cc", 2.4);
    ribBand(hem - 24, mul(s.topC, 0.86), mul(s.topC, 0.62));
  }
  if (s.top === "jacket") { // a tweed jacket (or a velvet frock coat): lapels, the shirt and the tie in the V, pockets
    const top = u2y(1) - B.capT * 0.7, vb = u2y(s.frock ? 0.5 : 0.45);
    if (s.check) {
      g.globalAlpha = 0.5; g.strokeStyle = s.check; g.lineWidth = 2.2 * k;
      for (let x = 0; x < w; x += 26 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
      for (let y = 0; y < h; y += 26 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
      g.globalAlpha = 1;
    }
    Fl(shirtV(B.rT * 0.5, vb).concat([[B.rT * 0.5, u2y(1) - 60], [-B.rT * 0.5, u2y(1) - 60]]), s.shirt ?? "#f4f4f2");
    if (s.tie) {
      const tw = 13, tb = vb + 8, tie: V2[] = [[-tw * 0.6, top + 30], [tw * 0.6, top + 30], [tw, tb - 18], [0, tb], [-tw, tb - 18]];
      Fl(tie, s.tie); L(tie, mul(s.tie, 0.6), 2.2, undefined, 1); L(ln([-tw * 0.4, top + 60], [tw * 0.5, top + 40]), mix(s.tie, "#ffffff", 0.35), 2.4, undefined, 0.7);
    }
    for (const side of [-1, 1]) {
      const lap: V2[] = [[side * B.rT * 0.5, top], [side * B.rT * 0.74, u2y(0.88)], [side * B.rM * 0.52, u2y(0.74)], [side * 4, vb]];
      Fl(lap, mul(s.topC, 0.8)); L(lap, mul(s.topC, 0.55), 2.6);
      L(ln([side * B.rB * 0.3, u2y(0.2)], [side * B.rB * 0.74, u2y(0.22)]), mul(s.topC, 0.55), 3);
      L(ln([side * B.rB * 0.3, u2y(0.2) + 10], [side * B.rB * 0.74, u2y(0.22) + 10]), mul(s.topC, 0.75), 1.6, [4, 3]);
    }
    L(ln([0, vb], [0, hem + 6]), mul(s.topC, 0.5), 3);
    if (s.frock) L(ln([B.rB * 0.08, u2y(0.06)], [B.rB * 0.22, hem + 4]), mul(s.topC, 0.5), 3);
  }
  return { map: texOf(c), spec: spec ? texOf(spec, false) : undefined };
}
function paintPelvis(s: C4, PM: LMap, hem: number) {
  const w = 1024, h = Math.round((w * PM.tot) / (2 * Math.PI * 0.095));
  const { c, g } = cv(w, h, s.pants);
  const M: Mp = (p) => { const [u, v] = PM.uv(p[0] / 1000, -p[1] / 1000); return [u * w, (1 - v) * h]; };
  const k = w / (2 * Math.PI * 95), yC = B.yCrotch, rW = B.rB * 0.8;
  const L = (pts: V2[], col: string, wd: number, dash?: number[]) => strokeP(g, M, pts, col, wd * k, dash?.map((d) => d * k));
  L([...ln([10, hem], [10, yC - 16]), ...qb([10, yC - 16], [10, yC - 4], [-2, yC - 4])], mul(s.pants, 0.6), 2.6);
  for (const side of [-1, 1]) L(qb([side * rW * 0.4, hem - 4], [side * rW * 0.5, hem + 22], [side * rW * 0.92, hem + 28]), mul(s.pants, 0.6), 2.6);
  if (s.pantsKind === "jeans") {
    L(ln([16, hem], [16, yC - 14]), "#e8a13a", 1.8, [5, 4]);
    for (const side of [-1, 1]) fillP(g, M, ellP(side * rW * 0.55, hem + 18, 3.5, 3.5, 12), "#e9c25a");
  }
  return texOf(c);
}
function paintLeg(s: C4, T: TMap, outer: number) {
  const w = 512, h = Math.round((w * T.tot) / (2 * Math.PI * T.r0));
  const pc = s.pants, { c, g } = cv(w, h, pc);
  const M: Mp = (p) => [(0.5 + p[0] / (2 * Math.PI)) * w, (1 - T.v(p[1])) * h];
  const k = w / (2 * Math.PI * T.r0 * 1000), sg = Math.sign(outer), lenU = T.len * 1000;
  const A = (q: number) => Math.asin(clamp(q, -1, 1)) * sg;
  const p = (t: number, q: number): V2 => [A(q), t];
  const L = (pts: V2[], col: string, wd: number, dash?: number[], a = 1) => strokeP(g, M, pts, col, wd * k, dash?.map((d) => d * k), a);
  const sag = (t: number, d: number): V2 => [0, t + d / lenU];
  if (s.pantsKind === "knickers") { // bloused knickerbockers to the knee, then a long ribbed sock
    const ys = (1 - T.v(0.58)) * h, sc = s.socks ?? "#c9463c";
    g.fillStyle = sc; g.fillRect(0, 0, w, ys);
    g.strokeStyle = mul(sc, 0.72); g.lineWidth = 2.4 * k; for (let x = 0; x < w; x += 11 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, ys); g.stroke(); }
    if (s.argyle) for (let i = 0; i < 6; i++) { const t = 0.68 + (i % 2) * 0.1, a = -0.6 + (i / 5) * 1.2; fillP(g, M, [p(t - 0.05, a), [A(a) + 0.12, t], p(t + 0.05, a), [A(a) - 0.12, t]], s.argyle[0], 0.9); }
    L(qb(p(0.08, -0.7), p(0.3, -0.4), p(0.5, -0.65)), mul(pc, 0.72), 2.4); L(qb(p(0.12, 0.5), p(0.3, 0.75), p(0.5, 0.45)), mul(pc, 0.72), 2.4);
    L(qb(p(0.3, -0.2), p(0.42, 0.05), p(0.52, -0.1)), mul(pc, 0.78), 2, undefined, 0.7); L(qb(p(0.04, 0.72), p(0.5, 0.8), p(0.55, 0.72)), mul(pc, 0.62), 2.6);
    return texOf(c);
  }
  L(qb(p(0.04, 0.72), p(0.5, 0.8), p(0.97, 0.72)), mul(pc, 0.62), 2.6);
  L(qb(p(0.04, -0.85), p(0.5, -0.9), p(0.97, -0.85)), mul(pc, 0.7), 2.2);
  L(qb(p(0.2, -0.05), p(0.5, 0), p(0.9, -0.05)), mul(pc, 0.8), 2.2, undefined, 0.7);
  L(qb(p(0.52, -0.6), sag(0.55, 6), p(0.52, 0.55)), mul(pc, 0.68), 2.6);
  L(qb(p(0.58, -0.4), sag(0.6, 5), p(0.58, 0.3)), mul(pc, 0.68), 2.2, undefined, 0.7);
  L(qb(p(0.86, -0.7), sag(0.88, 6), p(0.86, 0.1)), mul(pc, 0.68), 2.4);
  if (s.pantsKind === "jeans") {
    L(qb(p(0.06, 0.55), p(0.5, 0.62), p(0.95, 0.55)), "#e8a13a", 2.2, [6, 5]);
    g.filter = `blur(${(s.washed ? 11 : 6) * k}px)`;
    if (s.washed) { // faded down the front of the thigh and on the knee, darker along the seams
      fillP(g, M, ellP(0, 0.32, 0.5, Math.min(78 / lenU, 0.2), 28), "#ffffff", 0.42); fillP(g, M, ellP(0, 0.58, 0.45, Math.min(40 / lenU, 0.14), 24), "#ffffff", 0.4);
      fillP(g, M, ellP(Math.PI, 0.3, 0.45, 70 / lenU, 24), "#ffffff", 0.25); fillP(g, M, ellP(-Math.PI, 0.3, 0.45, 70 / lenU, 24), "#ffffff", 0.25);
    } else fillP(g, M, ellP(-0.05 * sg, 0.5, 0.3, 38 / lenU, 24), "#ffffff", 0.2);
    g.filter = "none";
  }
  if (s.loose) { // the extra cloth piles up in soft folds above the shoe
    L(qb(p(0.74, -0.75), sag(0.78, 8), p(0.75, 0.35)), mul(pc, 0.7), 2.4); L(qb(p(0.8, -0.3), sag(0.83, 8), p(0.79, 0.8)), mul(pc, 0.7), 2.2);
  }
  if (s.pantsKind === "track") { L(ln(p(0.02, 0.62), p(0.98, 0.62)), s.acc ?? "#fff", 6); L(ln(p(0.02, 0.38), p(0.98, 0.38)), s.acc ?? "#fff", 4); }
  if (s.pantsKind === "cargo") {
    const pk = [...ln(p(0.34, 0.15), p(0.34, 0.95)), ...ln(p(0.34, 0.95), p(0.56, 0.95)), ...ln(p(0.56, 0.95), p(0.56, 0.15)), ...ln(p(0.56, 0.15), p(0.34, 0.15))];
    fillP(g, M, pk, mul(pc, 0.92)); L(pk, mul(pc, 0.6), 2.6); L(ln(p(0.34, 0.12), p(0.34, 1)), mul(pc, 0.55), 3.4); L(ln(p(0.4, 0.15), p(0.4, 0.95)), "#c9cfdc", 1.6, [4, 4]);
  }
  if (s.pantsKind === "slacks") L(ln(p(0.04, 0), p(0.97, 0)), mix(pc, "#ffffff", 0.25), 2.4);
  return texOf(c);
}
function paintSleeve(s: C4, T: TMap, outer: number, upper: boolean) {
  const w = 512, h = Math.round((w * T.tot) / (2 * Math.PI * T.r0));
  const col = s.topC, { c, g } = cv(w, h, col);
  const M: Mp = (p) => [(0.5 + p[0] / (2 * Math.PI)) * w, (1 - T.v(p[1])) * h];
  const k = w / (2 * Math.PI * T.r0 * 1000);
  const L = (pts: V2[], cl: string, wd: number, dash?: number[]) => strokeP(g, M, pts, cl, wd * k, dash?.map((d) => d * k));
  const tE = upper ? 0.9 : 0.1;
  L(qb([-0.9, tE], [0, tE + (upper ? 0.05 : 0.04)], [0.7, tE]), mul(col, 0.6), 2.6);
  L(qb([-0.6, tE + (upper ? -0.08 : 0.08)], [0, tE + (upper ? -0.04 : 0.12)], [0.5, tE + (upper ? -0.08 : 0.08)]), mul(col, 0.66), 2);
  if (s.top === "track") L(ln([outer * 0.6, 0], [outer * 0.6, 1]), s.acc ?? "#fff", 5);
  if (s.top === "puffer") for (const t of [0.35, 0.7]) { const y = (1 - T.v(t)) * h; g.strokeStyle = mul(col, 0.62); g.lineWidth = 3 * k; g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  if (s.top === "cardigan") for (let q = 1; q < 5; q++) L(ln([-0.5, q / 5], [0.5, q / 5 + 0.06]), mul(col, 0.75), 1.8);
  if (s.top === "tee") L(qb([0.3 * outer, 0.3], [0.1 * outer, 0.5], [0.35 * outer, 0.7]), "#45444d", 2.2);
  if (s.top === "jacket" && s.check) {
    g.globalAlpha = 0.5; g.strokeStyle = s.check; g.lineWidth = 2.2 * k;
    for (let x = 0; x < w; x += 26 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    for (let y = 0; y < h; y += 26 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.globalAlpha = 1;
  }
  return texOf(c);
}
function ribTex(col: string, n = 28) {
  const { c, g } = cv(256, 64, col);
  g.strokeStyle = mul(col, 0.66); g.lineWidth = 3;
  for (let i = 0; i < n; i++) { const x = (i / n) * 256; g.beginPath(); g.moveTo(x, 0); g.lineTo(x, 64); g.stroke(); }
  return texOf(c);
}
function headProfile(): V2[] {
  const pts: V2[] = [];
  for (let i = 0; i <= 80; i++) {
    const y = -B.H / 2 + (i / 80) * B.H, t = clamp(-y / (B.H / 2), -1, 1); // t: 2D y-down
    pts.push([((B.W / 2) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), B.sq)), 1 / B.sq) * (1 - B.egg * t)) / 1000, y / 1000]);
  }
  return pts;
}
export type FaceExpr = "neutral" | "smile" | "grin" | "laugh" | "shock" | "smirk" | "sly" | "nervous" | "smile_closed" | "stern";
/** a face: expression, eyelid (0 open .. 1 shut, for blinks) and gaze (-1 .. 1, toward the character's right .. left) */
export type FaceKey = { e: FaceExpr; lid?: number; look?: number; m?: Viseme };
/** a mouth shape while talking (several shapes, not just open / shut):
 *  A wide open (a), E stretched with the teeth (é, i and most consonants), O round (o, on, au), U small pucker (ou, u, eu),
 *  M lips pressed (m, b, p), F lower lip under the teeth (f, v). It replaces the expression's mouth; the eyes stay. */
export type Viseme = "A" | "E" | "O" | "U" | "M" | "F";
function paintFace(s: C4, HM: LMap, fk: FaceKey) {
  const w = 2048, h = Math.round((w * HM.tot) / (2 * Math.PI * (B.W / 2000)));
  const { c, g } = cv(w, h, s.skin);
  const M: Mp = (p) => { const [u, v] = HM.uv(p[0] / 1000, -(p[1] - CY) / 1000); return [u * w, (1 - v) * h]; };
  const k = w / (2 * Math.PI * (B.W / 2));
  const cy = CY, ex = 0.18 * B.W * 1.05, er = 25, eRy = er * 1.15, fc = "#2a1c30";
  const e = fk.e, look = fk.look ?? 0;
  const L = (pts: V2[], col: string, wd: number, a = 1, close = false) => strokeP(g, M, pts, col, wd * k, undefined, a, close);
  const Fl = (pts: V2[], col: string, a = 1) => fillP(g, M, pts, col, a);
  if (s.beard) {
    Fl(ellP(0, cy + B.H * 0.52, B.W * 0.64, B.H * 0.33, 60), s.hairC);
    for (let i = 0; i < 6; i++) L(ln([-B.W * 0.3 + i * B.W * 0.12, cy + B.H * 0.32 + (i % 2) * 14], [-B.W * 0.3 + i * B.W * 0.12 + 6, cy + B.H * 0.32 + (i % 2) * 14 + 16], 2), "#4a3a44", 2.4);
  }
  const browC = s.hair === "bald" ? mul(s.hairC, 0.85) : s.hair === "pony" ? mul(s.hairC, 0.7) : "#2a1c30";
  const closed = e === "laugh" || e === "smile_closed";
  const baseLid = e === "smirk" ? 0.42 : e === "sly" ? 0.34 : e === "stern" ? 0.22 : 0;
  for (const side of [-1, 1]) {
    const x = side * ex, ey = cy;
    if (closed) L(qb([x - er * 0.95, ey + er * 0.25], [x, ey - er * 1.1], [x + er * 0.95, ey + er * 0.25]), fc, 6);
    else {
      const kk2 = e === "shock" ? 1.25 : 1, rx = er * kk2, ry = eRy * kk2, pr = e === "shock" ? 0.32 : 0.48, eye = ellP(x, ey, rx, ry);
      const px = x + look * rx * 0.36 + (e === "sly" ? rx * 0.3 : 0), py = ey + ry * 0.12;
      Fl(eye, "#ffffff");
      Fl(ellP(px, py, rx * pr, ry * pr * 1.05, 24), fc);
      Fl(ellP(px - rx * pr * 0.35, py - ry * pr * 0.4, rx * pr * 0.32, rx * pr * 0.32, 16), "#ffffff");
      const lid = clamp(Math.max(fk.lid ?? 0, baseLid), 0, 1);
      if (lid > 0.02) {
        const yl = ey - ry + 2 * ry * lid;
        g.save(); pathP(g, M, eye, true); g.clip(); Fl(rectP(x - rx * 1.3, ey - ry * 1.4, rx * 2.6, yl - (ey - ry * 1.4)), mul(s.skin, 0.9)); g.restore();
        const hw = rx * Math.sqrt(Math.max(0, 1 - ((yl - ey) / ry) ** 2));
        L(ln([x - hw * 1.05, yl], [x + hw * 1.05, yl]), fc, lid > 0.95 ? 5 : 4.5);
      }
      L(eye, fc, 3.2, 1, true);
    }
    if (s.lashes) L(ln([x + side * er * 0.8, ey - eRy * 0.75], [x + side * er * 1.25, ey - eRy * 1.1], 3), fc, 3.6);
    // brows: inner end toward the nose (x = 0)
    const by = ey - eRy * (e === "shock" ? 1.95 : closed ? 1.5 : e === "sly" ? 1.35 : 1.55), bw = er * 1.15;
    let inner = 0, outer = 0, mid = -10;
    if (e === "nervous") { inner = -14; outer = 6; mid = -6; }
    else if (e === "smirk") { inner = side > 0 ? -10 : 2; outer = side > 0 ? -14 : 4; mid = side > 0 ? -18 : -6; }
    else if (e === "sly") { inner = 6; outer = -2; mid = -4; }
    else if (e === "shock") { inner = -6; outer = -6; mid = -16; }
    else if (e === "stern") { inner = 20; outer = -12; mid = 0; }
    else if (closed) { inner = 0; outer = 2; mid = -14; }
    const xi = x - side * bw, xo = x + side * bw;
    L(qb([xi, by + inner + 4], [x, by + mid], [xo, by + outer + 4]), browC, 10);
  }
  L(qb([-B.W * 0.035, cy + B.H * 0.1], [0, cy + B.H * 0.15], [B.W * 0.035, cy + B.H * 0.1]), mul(s.skin, 0.62), 4);
  const my = cy + 0.23 * B.H + (s.mustache ? B.H * (s.walrus ? 0.08 : 0.05) : 0), mw = B.W * 0.2;
  const vm = fk.m, happy = e === "smile" || e === "grin" || e === "laugh" || e === "smile_closed" ? 1 : e === "shock" || e === "nervous" || e === "stern" ? -0.7 : 0; // < 0: corners down
  /** an open mouth: top lip from corner to corner (lifted a little at the corners when happy), a round bottom, teeth, tongue */
  const openM = (ww: number, dep: number, teeth: number, tongue: number, topBow = 0.06) => {
    const cu = happy * ww * 0.08, m: V2[] = [...qb([-ww / 2, my - cu], [0, my + ww * topBow], [ww / 2, my - cu]), ...qb([ww / 2, my - cu], [ww * 0.42, my + dep], [0, my + dep]),
      ...qb([0, my + dep], [-ww * 0.42, my + dep], [-ww / 2, my - cu])];
    Fl(m, "#5a1e28");
    g.save(); pathP(g, M, m, true); g.clip();
    if (teeth > 0) Fl(rectP(-ww, my - ww, ww * 2, ww + dep * teeth), "#ffffff");
    if (tongue > 0) Fl(ellP(0, my + dep * 1.02, ww * 0.3, dep * tongue, 24), "#e86e78");
    g.restore();
    L(m, fc, 3.6, 1, true);
  };
  if (vm) {
    if (vm === "A") openM(mw * 0.92, mw * 0.72, 0.2, 0.36);
    else if (vm === "E") openM(mw * 1.08, mw * 0.3, 0.5, 0, 0.02);
    else if (vm === "F") { openM(mw * 0.82, mw * 0.2, 0.75, 0, 0.02); L(qb([-mw * 0.3, my + mw * 0.24], [0, my + mw * 0.32], [mw * 0.3, my + mw * 0.24]), mul(s.skin, 0.6), 4); }
    else if (vm === "O") { const o = ellP(0, my + mw * 0.2, mw * 0.27, mw * 0.34, 32); Fl(o, "#5a1e28"); g.save(); pathP(g, M, o, true); g.clip(); Fl(ellP(0, my + mw * 0.5, mw * 0.18, mw * 0.12, 20), "#e86e78"); g.restore(); L(o, fc, 4, 1, true); }
    else if (vm === "U") { const o = ellP(0, my + mw * 0.16, mw * 0.14, mw * 0.16, 28); Fl(o, "#5a1e28"); L(o, fc, 5.5, 1, true); L(ellP(0, my + mw * 0.16, mw * 0.22, mw * 0.24, 28), mul(s.skin, 0.72), 3, 1, true); }
    else { L(qb([-mw * 0.36, my + 4 - happy * 5], [0, my + 9], [mw * 0.36, my + 4 - happy * 5]), fc, 7); L(qb([-mw * 0.16, my + 20], [0, my + 25], [mw * 0.16, my + 20]), mul(s.skin, 0.66), 3.5); }
  } else if (e === "grin" || e === "laugh") {
    const ww = e === "laugh" ? mw * 1.25 : mw, dep = e === "laugh" ? ww * 0.75 : ww * 0.6;
    const m: V2[] = [...ln([-ww / 2, my], [ww / 2, my]), ...qb([ww / 2, my], [ww / 2, my + dep], [0, my + dep]), ...qb([0, my + dep], [-ww / 2, my + dep], [-ww / 2, my])];
    Fl(m, "#5a1e28");
    g.save(); pathP(g, M, m, true); g.clip(); Fl(rectP(-ww, my - 2, ww * 2, dep * 0.28), "#ffffff"); Fl(ellP(0, my + dep, ww * 0.3, dep * 0.38, 24), "#e86e78"); g.restore();
    L(m, fc, 3.4, 1, true);
  } else if (e === "shock") { const o = ellP(0, my + 10, B.W * 0.06, B.W * 0.08, 30); Fl(o, "#5a1e28"); L(o, fc, 3.4, 1, true); }
  else if (e === "smirk" || e === "sly") L(qb([-mw * 0.45, my + 4], [mw * 0.05, my + mw * 0.3], [mw * 0.5, my - mw * 0.12]), s.beard ? "#f2d6c6" : fc, 6);
  else if (e === "nervous") {
    const pts: V2[] = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push([-mw * 0.5 + mw * t, my + 8 + 7 * Math.sin(t * Math.PI * 4)]); }
    L(pts, fc, 5.5);
  }
  else if (e === "stern") L(qb([-mw * 0.42, my + mw * 0.2], [0, my - mw * 0.06], [mw * 0.42, my + mw * 0.2]), fc, 6);
  else if (e === "neutral") L(qb([-mw * 0.35, my + 6], [0, my + mw * 0.16], [mw * 0.35, my + 6]), fc, 5.5);
  else L(qb([-mw * 0.45, my], [0, my + mw * 0.42], [mw * 0.45, my]), fc, 5.5);
  return texOf(c);
}

// ------------------------------------------------------------------ « tête patate »: the 2D potato outline, as a 3D warp
function warpFn(P: Potato | null) {
  return (v: THREE.Vector3) => {
    if (!P) return v;
    // the lumps live on the outline (weight 1 on the silhouette, fading smoothly to 0 at the face centre: no kinks)
    const rho = Math.hypot(v.x, v.y), len = Math.hypot(rho, v.z) || 1, wgt = (rho / len) ** 6, th = Math.atan2(-v.y, v.x);
    let f = 0; P.a.forEach((a, i) => { f += POTATO_K * a * Math.cos((i + 1) * (th - rad(P.tilt)) + P.ph[i]); });
    const g = 1 + f * wgt;
    return v.set(v.x * g * P.sx, v.y * g * P.sy, v.z * (1 + f * wgt * 0.6));
  };
}
function warpGeo(geo: THREE.BufferGeometry, warp: (v: THREE.Vector3) => THREE.Vector3) {
  const pos = geo.attributes.position as THREE.BufferAttribute, v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i); warp(v); pos.setXYZ(i, v.x, v.y, v.z); }
  geo.computeVertexNormals();
  return geo;
}

// ------------------------------------------------------------------ smooth hair with a middle part
/** three proposals for the presenter's new cut, all smooth with a middle part: A curtain fringe framing the forehead,
 *  B mid-length falling straight to the jaw, C short faded sides under a longer top */
export type HairCut = "curtain" | "flow" | "twoblock" | "surf" | "surf2" | "surf3" | "surf4" | "fluffy" | "fluffy2";
export const HAIRCUTS: HairCut[] = ["curtain", "flow", "twoblock"];
/** « surfer curtain »: two doses of waves on the mid-length cut */
export const SURF_CUTS: HairCut[] = ["flow", "surf", "surf2"];
/** long cuts hide the ears */
export const LONG_CUTS: string[] = ["flow", "surf", "surf2", "surf3", "surf4", "fluffy", "fluffy2"];
/** a little quiff at the part: two rounded arches, then the hair goes back */
export const QUIFF_CUTS: HairCut[] = ["surf2", "surf3", "surf4"];
type Keys = [number, number][];
/** a smooth curve through (x, y) keys, read at |x| (cosine ease between keys) */
const keyed = (tab: Keys) => (x: number) => {
  x = Math.abs(x);
  if (x <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++) if (x <= tab[i][0]) {
    const t = (x - tab[i - 1][0]) / (tab[i][0] - tab[i - 1][0]);
    return tab[i - 1][1] + (tab[i][1] - tab[i - 1][1]) * (1 - Math.cos(Math.PI * t)) / 2;
  }
  return tab[tab.length - 1][1];
};
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** a cut: the hairline height (head-local y) by |angle| from the front (0) to the back (π); pointed lock ends along the fringe
 *  [from, to, count per side, depth]; thickness on top, on the sides, at the fringe and at the very edge; depth of the parting;
 *  how far the strands fall away from the part (rad) and the lock width (rad); long cut: below `hang` the hair falls straight
 *  down and its ends turn out by `flick`; two-block: the hairline of the short sides under the top */
type Cut = { edge: Keys; tips?: [number, number, number, number]; top: number; side: number; fringe: number; rim: number;
  part: number; bend: number; lock: number; hang?: number; flick?: number; fade?: Keys;
  /** waves along the strands: sideways snake (in lock widths), wavelength (m), relief (m); ragged ends: tips of uneven length all
   *  round, and ends that flick out by a different amount lock by lock */
  wave?: { amp: number; len: number; relief: number; ph: number }; ragged?: boolean;
  /** the quiff: how high the hair lifts on each side of the part (m), in two rounded arches that go back over the top */
  quiff?: number;
  /** fluffy hair: locks shaped as soft rounded tufts (how deep the dip between two tufts is, 0..1), of uneven heights */
  fluff?: number;
  /** no part: every strand leaves the crown (whorl), this many locks around it; pointed ends all round the hairline
   *  [count (whole), depth at the fringe]; the hair's shine */
  whorl?: number; tipsAll?: [number, number]; gloss?: number;
  /** ends that turn out: how far the last few centimetres of hair lift off the head (m), most on the sides */
  flare?: number };
const CUTS: Record<HairCut, Cut> = {
  curtain: { edge: [[0, 0.13], [0.15, 0.119], [0.35, 0.097], [0.6, 0.079], [0.85, 0.062], [1.05, 0.034], [1.25, -0.022], [1.34, 0.016], [1.48, 0.046],
    [1.76, 0.042], [1.98, -0.02], [2.5, -0.09], [Math.PI, -0.112]], tips: [0.08, 1.05, 3, 0.007],
    top: 0.034, side: 0.02, fringe: 0.014, rim: 0.006, part: 0.014, bend: 0.34, lock: 0.2 },
  flow: { edge: [[0, 0.126], [0.3, 0.096], [0.55, 0.066], [0.8, 0.02], [1.0, -0.03], [1.2, -0.056], [1.6, -0.064], [2.4, -0.08], [Math.PI, -0.09]],
    tips: [0.08, 1.4, 4, 0.009], top: 0.033, side: 0.022, fringe: 0.014, rim: 0.0055, part: 0.014, bend: 0.4, lock: 0.2, hang: 0.0, flick: 0.012 },
  surf: { edge: [[0, 0.13], [0.3, 0.098], [0.55, 0.066], [0.8, 0.016], [1.0, -0.034], [1.2, -0.062], [1.6, -0.07], [2.4, -0.086], [Math.PI, -0.096]],
    tips: [0.08, Math.PI, 11, 0.012], top: 0.038, side: 0.027, fringe: 0.016, rim: 0.0055, part: 0.014, bend: 0.42, lock: 0.25, hang: 0.0, flick: 0.016,
    wave: { amp: 0.45, len: 0.12, relief: 0.0052, ph: 0.7 }, ragged: true },
  surf2: { edge: [[0, 0.13], [0.3, 0.098], [0.55, 0.066], [0.8, 0.014], [1.0, -0.038], [1.2, -0.066], [1.6, -0.074], [2.4, -0.09], [Math.PI, -0.1]],
    tips: [0.08, Math.PI, 13, 0.016], top: 0.044, side: 0.032, fringe: 0.017, rim: 0.0055, part: 0.014, bend: 0.46, lock: 0.23, hang: 0.0, flick: 0.021,
    wave: { amp: 0.68, len: 0.095, relief: 0.0072, ph: 0.75 }, ragged: true },
  surf3: { edge: [[0, 0.134], [0.16, 0.127], [0.34, 0.107], [0.52, 0.077], [0.7, 0.04], [0.86, 0.0], [1.0, -0.038], [1.2, -0.066], [1.6, -0.074], [2.4, -0.09], [Math.PI, -0.1]],
    tips: [0.3, Math.PI, 11, 0.016], top: 0.044, side: 0.032, fringe: 0.017, rim: 0.0055, part: 0.014, bend: 0.32, lock: 0.23, hang: 0.0, flick: 0.021,
    wave: { amp: 0.68, len: 0.095, relief: 0.0072, ph: 0.75 }, ragged: true, quiff: 0.018 },
  surf4: { edge: [[0, 0.134], [0.16, 0.127], [0.34, 0.107], [0.52, 0.077], [0.7, 0.04], [0.86, 0.0], [1.0, -0.038], [1.2, -0.066], [1.6, -0.074], [2.4, -0.09], [Math.PI, -0.1]],
    tips: [0.3, Math.PI, 11, 0.016], top: 0.044, side: 0.032, fringe: 0.017, rim: 0.0055, part: 0.014, bend: 0.24, lock: 0.23, hang: 0.0, flick: 0.021,
    wave: { amp: 0.68, len: 0.095, relief: 0.0072, ph: 0.75 }, ragged: true, quiff: 0.03 },
  // no part, big airy volume, loose waves along each lock, a messy wavy
  // fringe down to just above the brows, sides over the ears whose ends turn out, darker roots and lighter tops
  fluffy2: { edge: [[0, 0.104], [0.3, 0.104], [0.6, 0.098], [0.85, 0.08], [1.05, 0.04], [1.25, -0.01], [1.45, -0.04], [1.75, -0.05], [2.2, -0.06], [2.7, -0.074], [Math.PI, -0.082]],
    top: 0.068, side: 0.03, fringe: 0.03, rim: 0.005, part: 0, bend: 0, lock: 0.3, fluff: 0.6, whorl: 20, tipsAll: [0, 0.02], gloss: 0.32,
    wave: { amp: 0.6, len: 0.2, relief: 0.005, ph: 0 }, flare: 0.022 },
  // « fluffy hair »: short smooth airy volume brushed forward from the crown, a soft
  // fringe of pointed pieces just above the brows, sides down to the ears, a short nape
  fluffy: { edge: [[0, 0.112], [0.3, 0.111], [0.6, 0.105], [0.85, 0.088], [1.05, 0.045], [1.25, -0.015], [1.45, -0.048], [1.75, -0.054], [2.2, -0.064], [2.7, -0.078], [Math.PI, -0.086]],
    top: 0.056, side: 0.017, fringe: 0.026, rim: 0.005, part: 0, bend: 0, lock: 0.3, fluff: 0.42, whorl: 30, tipsAll: [0, 0.023], gloss: 0.3 },
  twoblock: { edge: [[0, 0.118], [0.26, 0.09], [0.5, 0.1], [0.8, 0.094], [1.1, 0.088], [1.6, 0.084], [2.3, 0.078], [Math.PI, 0.074]],
    tips: [0.1, 0.62, 2, 0.012], top: 0.036, side: 0.024, fringe: 0.015, rim: 0.0085, part: 0.014, bend: 0.3, lock: 0.21,
    fade: [[0, 0.12], [0.8, 0.11], [1.0, 0.07], [1.12, 0.03], [1.27, -0.02], [1.35, 0.018], [1.48, 0.042], [1.76, 0.038], [1.98, -0.02], [2.5, -0.1], [Math.PI, -0.122]] },
};
/** where a strand that leaves the part at angle w (around the ear axis: 0 = top, + = toward the forehead) is, β away from the part */
const strandBend = (c: Cut, w: number, b: number) => c.bend * sstep(0.25, 1.1, w) * (1 - Math.cos(b)) * 1.7;
/** the crown (on the part plane, behind the top) and the two directions on the scalp there: sideways, down the back */
const BT = 1.05, CROWN = -0.8, C_DIR = new THREE.Vector3(0, Math.cos(CROWN), Math.sin(CROWN)), C_SIDE = new THREE.Vector3(1, 0, 0), C_DOWN = new THREE.Vector3(0, Math.sin(CROWN), -Math.cos(CROWN));
const crownDir = (th: number, s: number) => C_DIR.clone().multiplyScalar(Math.cos(s)).add(C_DOWN.clone().multiplyScalar(Math.cos(th) * Math.sin(s))).add(C_SIDE.clone().multiplyScalar(Math.sin(th) * Math.sin(s)));
function hairCut(HM: LMap, cut: HairCut, col: string, skin: string) {
  const c = CUTS[cut], ytop = B.H / 2000 - 0.0004;
  // head surface along a direction from the centre (the head is a lathe around y: solve y / r(y) by table)
  const EL: [number, number][] = [];
  for (let i = 0; i <= 400; i++) { const y = -B.H / 2000 + (i / 400) * (B.H / 1000); EL.push([Math.atan2(y, HM.r(y)), y]); }
  const yOfEl = (e: number) => { let lo = 0, hi = EL.length - 2; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (EL[m][0] <= e) lo = m; else hi = m - 1; } const i = lo; const t = clamp((e - EL[i][0]) / Math.max(1e-9, EL[i + 1][0] - EL[i][0]), 0, 1); return EL[i][1] + (EL[i + 1][1] - EL[i][1]) * t; };
  const onHead = (d: THREE.Vector3) => { const y = yOfEl(Math.atan2(d.y, Math.hypot(d.x, d.z))), a = Math.atan2(d.x, d.z), r = HM.r(y); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
  const surfAt = (a: number, y: number) => { const r = HM.r(y); return V(Math.sin(a) * r, y, Math.cos(a) * r); };
  const rnd = (k: number) => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const tipsOf = (tp: [number, number, number, number] | undefined) => (a: number) => {
    if (!tp) return 0; const [a0, a1, n, d] = tp, x = (Math.abs(a) - a0) / (a1 - a0); if (x <= 0 || x >= 1) return 0;
    const s = x * n + (c.ragged && a < 0 ? 0.37 : 0), tri = 1 - Math.abs(2 * (s - Math.floor(s)) - 1);
    const len = c.ragged ? 0.45 + 0.9 * rnd(Math.floor(s) + (a < 0 ? 40 : 0)) : 1;
    return d * len * ((1 - Math.cos(Math.PI * tri)) / 2) ** 1.3 * (c.ragged ? Math.min(1, x * 6) : Math.sin(Math.PI * x) ** 0.5);
  };
  /** the waves: the sideways shift of a strand (lock widths) at length L from its root, for the strand of lock coordinate f */
  // the waves are set by the height on the head (crests run across the falling hair, smooth roots near the top), so they never
  // jump where two families of strands meet; a little offset around the head keeps them from lining up like a ruler
  const wv = c.wave, wavePh = (P: THREE.Vector3) => (2 * Math.PI * (ytop - P.y)) / (wv ? wv.len : 1) + 2 * (wv ? wv.ph : 0) * Math.cos(Math.atan2(P.x, P.z));
  const waveP = (P: THREE.Vector3) => (wv ? wv.amp * Math.sin(wavePh(P)) * sstep(0.015, 0.07, ytop - P.y) : 0);
  // whorl: the lock coordinate around the crown, locks of uneven widths (a whole number all round, so no seam) that bend
  // gently along their length; smooth random values per lock (continuous across the locks, looping all round)
  const WH = c.whorl ?? 1;
  // (kept monotonic in th: the uneven widths and the bend never make two locks cross)
  const SP1 = wv ? 0.1 : 0.22, SP2 = wv ? 0.04 : 0.1, MA = wv ? wv.amp : 0.4, ML = wv ? wv.len : 0.3;
  const phiW = (th: number) => (wv ? th + 0.5 * Math.sin(3 * th) + 0.12 * Math.sin(7 * th + 1) : th + Math.sin(3 * th)); // the waves' phase, lock by lock
  const fW = (th: number, L: number) => (th * WH) / (Math.PI * 2) + SP1 * Math.sin(5 * th + 1) + SP2 * Math.sin(11 * th + 2)
    - MA * Math.sin((2 * Math.PI * L) / ML + phiW(th)) * sstep(0.03, 0.1, L);
  const thOf = (F: number, L: number) => { // the angle where lock coordinate F is, at distance L from the crown
    let th = (F * Math.PI * 2) / WH;
    for (let it = 0; it < 6; it++) { const e = 1e-4, fv = fW(th, L) - F, dv = (fW(th + e, L) - fW(th - e, L)) / (2 * e); th -= fv / dv; }
    return th;
  };
  const smoothRnd = (f: number, seed: number) => {
    const i = Math.floor(f), t = f - i, m = (k: number) => ((k % WH) + WH) % WH;
    return rnd(m(i) + seed) + (rnd(m(i + 1) + seed) - rnd(m(i) + seed)) * t * t * (3 - 2 * t);
  };
  const B0 = BT - 0.38, betaOf = (P: THREE.Vector3) => Math.asin(clamp(Math.abs(P.x) / P.length(), 0, 1));
  const flowDir = (P: THREE.Vector3) => {
    const d = P.clone().normalize(), side = d.x < 0 ? -1 : 1, b = Math.asin(clamp(Math.abs(d.x), 0, 1)), ph = Math.atan2(d.z, d.y);
    const w = ph - strandBend(c, ph, b), dph = c.bend * sstep(0.25, 1.1, w) * 1.7 * Math.sin(b);
    const tm = V(side * Math.cos(b), -Math.sin(b) * Math.cos(ph) - Math.cos(b) * Math.sin(ph) * dph, -Math.sin(b) * Math.sin(ph) + Math.cos(b) * Math.cos(ph) * dph);
    tm.addScaledVector(d, -tm.dot(d)).normalize();
    const td = V(0, -1, 0).addScaledVector(d, d.y).normalize(), k = sstep(B0, BT + 0.1, b);
    return tm.multiplyScalar(1 - k).addScaledVector(td, k).normalize();
  };
  const stepOn = (P: THREE.Vector3, dir: THREE.Vector3, h: number) => onHead(P.clone().addScaledVector(dir, h));
  const strandBase = (S: THREE.Vector3) => {
    if (c.whorl) { // no part: the angle around the crown and the distance from it
      const d = S.clone().normalize(), v = d.clone().addScaledVector(C_DIR, -d.dot(C_DIR)), L = Math.acos(clamp(d.dot(C_DIR), -1, 1)) * 0.18;
      const th = Math.atan2(v.dot(C_SIDE), v.dot(C_DOWN));
      return { f: fW(th, L), L, fam: 0, th };
    }
    let P = S, n = 0;
    for (; n < 160 && betaOf(P) > B0 && P.y < ytop - 0.01; n++) P = stepOn(P, flowDir(P), -0.004); // on the sides: back up the strand
    const d = P.clone().normalize(), b = Math.asin(clamp(Math.abs(d.x), 0, 1)), ph = Math.atan2(d.z, d.y), w = ph - strandBend(c, ph, b);
    let f: number, L: number;
    if (w >= CROWN) { f = w / c.lock; L = b * 0.18 + n * 0.004; }
    else { // behind the crown: the angle around the crown
      const v = d.clone().addScaledVector(C_DIR, -d.dot(C_DIR));
      f = Math.atan2(v.dot(C_SIDE), v.dot(C_DOWN)) / (c.lock * 1.15); L = Math.acos(clamp(d.dot(C_DIR), -1, 1)) * 0.18 + n * 0.004;
    }
    return { f, L, fam: w >= CROWN ? 0 : 1 };
  };
  const strandW = (S: THREE.Vector3) => { const b = strandBase(S); return { ...b, f: c.whorl ? b.f : b.f - waveP(S) }; }; // whorl: the waves are in fW
  // one closed slab of hair over the head: outer skin, inner skin (under the scalp), the rim along the hairline
  const slab = (edgeF: (a: number) => number, thick: (S: THREE.Vector3, a: number, y: number, dy: number) => number, hang?: number, flick = 0,
    lift?: (S: THREE.Vector3, a: number, dy: number) => number) => {
    const NA = 520, NV = 72, P: number[] = [], U: number[] = [], idx: number[] = [];
    const tOf = (j: number) => Math.pow(j / NV, 1.25);
    const out: THREE.Vector3[] = [], inn: THREE.Vector3[] = [];
    for (let i = 0; i <= NA; i++) {
      const a = (i / NA - 0.5) * Math.PI * 2, e = edgeF(a);
      for (let j = 0; j <= NV; j++) {
        const y = e + (ytop - e) * tOf(j), S = surfAt(a, y), h = thick(S, a, y, y - e), n = S.clone().normalize();
        const O = S.clone().addScaledVector(n, h);
        let I = S.clone().addScaledVector(n, -0.0025);
        if (hang !== undefined && O.y < hang) {
          const R0 = Math.hypot(O.x, O.z), R = R0 + (Math.max(R0, HM.r(hang) * 0.97 + h) - R0) * sstep(0, 0.03, hang - O.y) + flick * (c.ragged ? 0.75 + 0.45 * Math.sin(a * 7 + 1) + 0.25 * Math.sin(a * 13 + 0.4) : 1) * (1 - sstep(0, 0.035, y - e));
          O.x = Math.sin(a) * R; O.z = Math.cos(a) * R; I = V(Math.sin(a) * (R - 0.009), O.y, Math.cos(a) * (R - 0.009));
        }
        if (lift) { const l = lift(S, a, y - e); O.addScaledVector(n, l); I.addScaledVector(n, l); }
        out.push(O); inn.push(I);
      }
    }
    const id = (i: number, j: number) => i * (NV + 1) + j, nO = (NA + 1) * (NV + 1);
    for (const p of out) P.push(p.x, p.y, p.z);
    for (const p of inn) P.push(p.x, p.y, p.z);
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NV; j++) U.push(i / NA, tOf(j));
    for (let i = 0; i <= NA; i++) for (let j = 0; j <= NV; j++) U.push(i / NA, 0);
    const quad = (a: number, b: number, cc: number, d: number, flip: boolean) => flip ? idx.push(a, d, cc, a, cc, b) : idx.push(a, b, cc, a, cc, d);
    // which winding faces out: test one quad of the outer skin against the radial direction
    const q0 = [out[id(0, 10)], out[id(1, 10)], out[id(1, 11)]], fn = q0[1].clone().sub(q0[0]).cross(q0[2].clone().sub(q0[0]));
    const flip = fn.dot(q0[0]) < 0;
    for (let i = 0; i < NA; i++) for (let j = 0; j < NV; j++) {
      quad(id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1), flip);
      quad(nO + id(i, j), nO + id(i + 1, j), nO + id(i + 1, j + 1), nO + id(i, j + 1), !flip);
    }
    for (let i = 0; i < NA; i++) quad(nO + id(i, 0), nO + id(i + 1, 0), id(i + 1, 0), id(i, 0), flip);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(U, 2));
    geo.setIndex(idx); geo.computeVertexNormals();
    const nr = geo.attributes.normal as THREE.BufferAttribute, avg = new THREE.Vector3(), w2 = new THREE.Vector3();
    for (const base of [0, nO]) for (let j = 0; j <= NV; j++) { // close the seam at the back (same normal on both copies)
      const k0 = base + id(0, j), k1 = base + id(NA, j);
      avg.fromBufferAttribute(nr, k0).add(w2.fromBufferAttribute(nr, k1)).normalize(); nr.setXYZ(k0, avg.x, avg.y, avg.z); nr.setXYZ(k1, avg.x, avg.y, avg.z);
    }
    const toUV = (S: THREE.Vector3): V2 | null => {
      const a = Math.atan2(S.x, S.z), e = edgeF(a); if (S.y < e - 0.004) return null;
      return [a / (Math.PI * 2) + 0.5, Math.pow(clamp((S.y - e) / (ytop - e), 0, 1), 1 / 1.25)];
    };
    return { geo, toUV };
  };
  const tipsAround = ([n, d]: [number, number]) => (a: number) => {
    const s = (a / (Math.PI * 2) + 0.5) * n, i = Math.floor(s), tri = 1 - Math.abs(2 * (s - i) - 1);
    return d * (0.45 + 0.75 * rnd(((i % n) + n) % n + 0.61)) * ((1 - Math.cos(Math.PI * tri)) / 2) ** 1.4 * (0.6 + 0.4 * Math.max(0, Math.cos(a)));
  };
  const edgeE = keyed(c.edge);
  const tipsTuft = (a: number) => { // one pointed end per tuft, of uneven lengths, longest on the fringe
    const { f } = strandBase(surfAt(a, edgeE(a))), u = Math.abs(f - Math.floor(f) - 0.5) * 2;
    const shape = 0.5 * u ** 1.35 + 0.5 * u * u * (3 - 2 * u); // soft points: a little rounded at the end and in the notch
    return c.tipsAll![1] * (wv ? 0.35 + 0.9 * smoothRnd(f, 0.61) : 0.45 + 0.8 * smoothRnd(f, 0.61)) * shape * (0.55 + 0.45 * Math.max(0, Math.cos(a)));
  };
  const tipsF = c.whorl && c.tipsAll ? tipsTuft : c.tipsAll ? tipsAround(c.tipsAll) : tipsOf(c.tips), edge = (a: number) => edgeE(a) - tipsF(a);
  const thick = (S: THREE.Vector3, a: number, y: number, dy: number) => {
    const fw = clamp(1 - Math.abs(a) / 1.05, 0, 1) * (1 - sstep(0.095, 0.14, y));
    let h0 = c.side + (c.top - c.side) * sstep(0.03, 0.13, y); h0 += (c.fringe - h0) * fw;
    let h = c.rim + (h0 - c.rim) * sstep(0, c.whorl ? 0.034 : 0.022, dy);
    if (c.quiff) { // two rounded arches on each side of the part, highest at the front of the top, going back toward the crown
      const d = S.clone().normalize(), ph = Math.atan2(d.z, d.y), t = clamp(Math.abs(S.x) / 0.034, 0, 1);
      const across = (1 - (1 - t) ** 2.2) * (1 - sstep(0.04, 0.105, Math.abs(S.x))), along = sstep(-0.75, 0.05, ph);
      h += c.quiff * across * along * sstep(0, 0.04, dy);
    }
    h -= c.part * Math.exp(-((S.x / 0.011) ** 2)) * sstep(-0.12, -0.06, S.z) * sstep(0, 0.02, dy);
    const sw = strandW(S), f = sw.f + sw.fam * 100, fr = f - Math.floor(f);
    if (c.fluff) { // soft rounded tufts: a wide round dip between two locks, each lock a little higher or lower than its neighbours
      const u = Math.abs(fr - 0.5) * 2, calm = c.whorl ? sstep(0.03, 0.12, sw.L) : 1; // the locks only start a little away from the whorl
      const deep = c.whorl ? 0.6 + 0.8 * smoothRnd(f, 2.3) : 1, high = c.whorl ? smoothRnd(f + 0.5, 5.1) : rnd(Math.round(f - fr) + 5.1);
      h -= (h - c.rim) * c.fluff * deep * calm * (1 - Math.sin((Math.PI / 2) * u)) ** 1.6;
      h += (h - c.rim) * (c.whorl ? 0.32 : 0.22) * calm * (high - 0.5) * sstep(0, 0.03, dy);
    } else {
      const gd = (wv ? 0.14 : 0.1) + 0.16 * rnd(Math.round(f - fr) + 0.37);
      h -= (h - c.rim) * gd * Math.exp(-(((fr - 0.5) / 0.08) ** 2));
    }
    if (wv && c.whorl) h += wv.relief * Math.sin((2 * Math.PI * sw.L) / ML + phiW(sw.th ?? 0) + 1.3) * sstep(0, 0.02, dy) * sstep(0.04, 0.1, sw.L); // crests along each lock
    else if (wv) h += wv.relief * Math.sin(wavePh(S) + 1.3) * sstep(0, 0.02, dy) * sstep(0.03, 0.08, ytop - S.y); // the crests of the waves
    return Math.max(c.rim * 0.8, h);
  };
  const lift = c.flare ? (S: THREE.Vector3, a: number, dy: number) => c.flare! * (1 - sstep(0, 0.045, dy)) ** 1.5 * (0.3 + 0.7 * Math.abs(Math.sin(a))) * (0.5 + 0.9 * smoothRnd(strandBase(S).f, 7.7)) : undefined;
  const main = slab(edge, thick, c.hang, c.flick ?? 0, lift);

  // paint: base colour lighter on top, a dark line between locks, thin light strands inside, the parting, highlight streaks (spec)
  const W = 2048, H = 1024, { c: hc, g } = cv(W, H, col), { c: sc, g: sg } = cv(W, H, "#000000");
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, mix(col, "#a8704a", 0.22)); gr.addColorStop(0.55, col); gr.addColorStop(1, mul(col, 0.86));
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const draw = (ctx: CanvasRenderingContext2D, toUV: (S: THREE.Vector3) => V2 | null, pts: THREE.Vector3[], stroke: string, wd: number, alpha: number) => {
    ctx.strokeStyle = stroke; ctx.lineWidth = wd; ctx.globalAlpha = alpha; ctx.lineCap = "round"; ctx.lineJoin = "round";
    let prev: V2 | null = null; ctx.beginPath();
    for (const p of pts) {
      const uv = toUV(p); if (!uv) { prev = null; continue; }
      const q: V2 = [uv[0] * W, (1 - uv[1]) * H];
      if (prev && Math.abs(q[0] - prev[0]) < W / 2) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]);
      prev = q;
    }
    ctx.stroke(); ctx.globalAlpha = 1;
  };
  const strand = (w: number, side: number, b0: number, b1: number) => {
    const pts: THREE.Vector3[] = [], crown = w > 50, th = (w - 100) * side;
    if (c.whorl) { for (let b = b0; b <= b1; b += 0.008) pts.push(onHead(crownDir(thOf(w - 100, b * 0.18), b))); return pts; } // w - 100: the lock coordinate
    for (let b = b0; b <= b1; b += 0.008) {
      const ph0 = w + strandBend(c, w, b), S0 = onHead(crown ? crownDir(th, b) : V(side * Math.sin(b), Math.cos(b) * Math.cos(ph0), Math.cos(b) * Math.sin(ph0)));
      const sh = waveP(S0), ph = ph0 + sh * c.lock; // the strand snakes with the waves (f shifted by the wave, like the grooves)
      const d = crown ? crownDir(th + sh * c.lock * 1.15, b) : V(side * Math.sin(b), Math.cos(b) * Math.cos(ph), Math.cos(b) * Math.sin(ph)), S = wv ? onHead(d) : S0;
      if (!c.whorl && betaOf(S) > B0 && b1 > 1.0) { // then follow the flow, turning down the side (the waves go on, sideways to the flow)
        let P = S0, scale = 0; // metres per lock width across the strands here (measured once, sign included)
        if (wv) { const p0 = P.clone().normalize().cross(flowDir(P)).normalize(), df = strandBase(onHead(P.clone().addScaledVector(p0, 0.002))).f - strandBase(P).f; scale = Math.abs(df) > 1e-4 ? 0.002 / df : 0; }
        for (let it = 0; it < 90 && P.y > -0.15; it++) {
          const fd = flowDir(P), perp = P.clone().normalize().cross(fd).normalize();
          pts.push(wv ? onHead(P.clone().addScaledVector(perp, waveP(P) * scale)) : P); P = stepOn(P, fd, 0.004);
        }
        break;
      }
      if (c.hang !== undefined && S.y < c.hang) { const a = Math.atan2(S.x, S.z); for (let y = S.y; y > -0.14; y -= 0.004) pts.push(surfAt(a, y)); break; }
      pts.push(S);
    }
    return pts;
  };
  let k = 0;
  const lines: [number, number, number][] = []; // [strand, step, lock width]
  if (c.whorl) for (let n = 0; n < c.whorl; n++) for (let q = 0; q < 3; q++) lines.push([100 + n + 0.5 + q / 3, 2, 1]);
  else {
    for (let n = Math.floor(CROWN / c.lock); n * c.lock < 1.6; n++) for (let q = 0; q < 3; q++) lines.push([(n + 0.5 + q / 3) * c.lock, 0, c.lock]);
    for (let n = 0; (n + 0.5) * c.lock * 1.15 < Math.PI / 2; n++) for (let q = 0; q < 3; q++) lines.push([100 + (n + 0.5 + q / 3) * c.lock * 1.15, 1, c.lock * 1.15]);
  }
  const SIDES = c.whorl ? [1] : [-1, 1];
  // the shine: a soft light ring around the head where the hair turns from the top to the front and the sides (under the strands)
  for (const side of SIDES) for (const [w0] of lines) {
    const all = strand(w0, side, 0.02, 2.3);
    for (const [lo, hi] of [[0.42, 0.88], [0.5, 0.82], [0.57, 0.76]]) // three soft passes: no hard edge to the shine
      draw(g, main.toUV, all.filter((p) => { const ny = p.y / p.length(); return ny > lo && ny < hi; }), mix(col, "#e0ae82", 0.42), 14, c.whorl && wv ? 0.13 : 0.09);
  }
  for (const side of SIDES) for (const [w0, fam, lk] of lines) {
    const border = k++ % 3 === 0, b0 = fam === 2 ? (border ? 0.3 : 0.3 + 0.3 * rnd(k)) : border ? 0.02 : 0.05 + 0.25 * rnd(k);
    const b1 = border ? (fam ? 2.3 : 1.56) : fam === 2 ? 1.4 + 0.9 * rnd(k + 7) : fam ? 1.0 + 1.0 * rnd(k + 7) : 0.7 + 0.8 * rnd(k + 7);
    const w = w0 + (border ? 0 : (rnd(k + 3) - 0.5) * lk * 0.3), pts = strand(w, side, b0, b1);
    if (border) draw(g, main.toUV, pts, mul(col, fam === 2 ? 0.6 : 0.5), fam === 2 ? 5 : 6, fam === 2 ? 0.55 : 0.9);
    else draw(g, main.toUV, pts, rnd(k + 5) > 0.45 ? mix(col, "#e2b48a", c.whorl && wv ? 0.45 : 0.32) : mul(col, 0.68), 3, fam === 2 ? (wv ? 0.55 : 0.45) : 0.6);
    if (!border && rnd(k + 11) > 0.35) { // the highlight streaks: on the top (on the front of the dome without a part)
      const s2 = fam === 2 ? strand(w, side, 0.7 + 0.2 * rnd(k + 13), 1.25 + 0.3 * rnd(k + 17)) : strand(w, side, 0.12 + 0.1 * rnd(k + 13), (fam ? 0.6 : 0.45) + 0.25 * rnd(k + 17));
      draw(sg, main.toUV, s2, "#ffffff", 9, 0.85);
    }
  }
  // the parting: a thin line of scalp from the hairline over the top to the crown
  if (!c.whorl) {
    const partPts: THREE.Vector3[] = []; for (let ph = 1.35; ph > CROWN + 0.04; ph -= 0.01) partPts.push(onHead(V(0.0001, Math.cos(ph), Math.sin(ph))));
    draw(g, main.toUV, partPts, mul(col, 0.42), 9, 0.9); draw(g, main.toUV, partPts, mix(col, skin, 0.6), 3.5, 0.95);
  }
  const hairMat = mat("#fff", { map: texOf(hc), spec: texOf(sc, false), gloss: c.gloss ?? 0.42, shin: 55, hi: 0.06, hatch: 0.18 });
  const parts: { geo: THREE.BufferGeometry; m: THREE.Material; lw: number }[] = [{ geo: main.geo, m: hairMat, lw: 1.4 }];
  if (c.fade) { // two-block: the short faded sides, a thin shell painted with stubble, lighter toward the hairline
    const fe = keyed(c.fade), fade = slab(fe, (_S, _a, _y, dy) => 0.0012 + 0.0022 * sstep(0, 0.02, dy));
    const { c: fc, g: fg } = cv(1024, 512, col), fgr = fg.createLinearGradient(0, 0, 0, 512);
    fgr.addColorStop(0, mul(col, 0.85)); fgr.addColorStop(0.7, mix(col, skin, 0.18)); fgr.addColorStop(1, mix(col, skin, 0.36));
    fg.fillStyle = fgr; fg.fillRect(0, 0, 1024, 512); fg.lineCap = "round";
    for (let i = 0; i < 2600; i++) { const X = rnd(i) * 1024, Y = rnd(i + 0.5) * 512; fg.strokeStyle = mul(col, 0.55); fg.globalAlpha = 0.35 + 0.4 * (1 - Y / 512); fg.lineWidth = 1.6; fg.beginPath(); fg.moveTo(X, Y); fg.lineTo(X + 1.5, Y + 6); fg.stroke(); }
    fg.globalAlpha = 1;
    parts.push({ geo: fade.geo, m: mat("#fff", { map: texOf(fc), gloss: 0, shin: 90, hi: 0, hatch: 0.15 }), lw: 1.1 });
  }
  return parts;
}

// ------------------------------------------------------------------ one character, rigged (feet at the origin, facing +z)
const MATTE = { gloss: 0.004, shin: 14, hi: 0.3 }; // plain cotton jersey
const TOPGLOSS: Record<C4["top"], MO> = {
  tee: { gloss: 0.035, shin: 22, hi: 0.45 }, puffer: { gloss: 0.8, shin: 28, hi: 0.4 }, track: { gloss: 0.5, shin: 36, hi: 0.4 },
  cardigan: { gloss: 0.06, shin: 20, hi: 0.3, hatch: 0.36 }, hivis: { gloss: 0.15, shin: 40, hi: 0.35 },
  argyle: { gloss: 0.04, shin: 20, hi: 0.3, hatch: 0.3 }, jacket: { gloss: 0.06, shin: 24, hi: 0.4, hatch: 0.3 },
};
/** an arm: a = swing out from hanging (deg, 90 = horizontal, 180 = straight up), f = swing forward (deg, negative = behind),
 *  e = elbow bend in the plane of a (deg, + = further out / up, - = toward the body), ef = elbow bend forward (deg) */
export type ArmPose = { a: number; f?: number; e?: number; ef?: number };
/** a pose: arms [character's right (screen-left), left], head [nod (- = chin up), turn, tilt] (deg), lean of the upper body
 *  from the hips [back/forward, turn, side] (deg), bob (m, model units), face, and props held in each hand */
export type Pose = { arms: [ArmPose, ArmPose]; head?: V3; lean?: V3; bob?: number; face: FaceKey; hold?: [React.ReactNode, React.ReactNode];
  /** chess short: a prop at the mouth (head space), a prop on the chest (body space) */
  mouth?: React.ReactNode; chest?: React.ReactNode;
  /** leg swing at the hip (degrees, + = forward), [right, left] as the arms */
  legs?: [number, number];
  /** North Korea short: a hand closed around an object (`key` thin, `rod` a handle), and how the hand turns at the wrist */
  grip?: [GripKind?, GripKind?]; wrist?: [THREE.Quaternion?, THREE.Quaternion?] };
export type GripKind = "key" | "rod";
/** radius (in hand radii) of what each closed hand holds; its axis runs across the hand (local x, the thumb on the -side end) */
export const GRIP_R: Record<GripKind, number> = { key: 0.3, rod: 0.66 };
/** the middle of the held object, from the centre of the palm (in hand radii) */
export const gripOff = (k: GripKind): V3 => [0, -0.5, 0.55 + GRIP_R[k]];
type Arm = { S: V3; side: number; L1: number; up: React.ReactNode[]; fore: React.ReactNode[]; palm: V3;
  /** the same forearm without its hand, the open hand alone, the closed hands; the centre of the palm and the hand's radius */
  bare: React.ReactNode[]; open: React.ReactNode[]; fists: Record<GripKind, React.ReactNode[]>; pc: V3; r: number };
type Leg = { hip: V3; nodes: React.ReactNode[] };
export type Built = { lower: React.ReactNode[]; legs: Leg[]; upper: React.ReactNode[]; head: React.ReactNode[]; arms: Arm[];
  face: THREE.MeshToonMaterial; faceTex: (k: FaceKey) => THREE.Texture; neck: number; hip: number };
const Q_DOWN = new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), Math.PI);
const tweedTex = (col: string, line = mul(col, 0.72)) => {
  const { c, g } = cv(256, 256, col);
  g.globalAlpha = 0.55; g.strokeStyle = line; g.lineWidth = 3;
  for (let i = 0; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  g.globalAlpha = 0.25; g.strokeStyle = mix(col, "#ffffff", 0.4); g.lineWidth = 2;
  for (let i = 16; i < 256; i += 32) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 256); g.moveTo(0, i); g.lineTo(256, i); g.stroke(); }
  g.globalAlpha = 1;
  const t = texOf(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(3, 3); return t;
};
/** seated = sitting on a bench: the thighs go forward level, the shins hang straight down (the pelvis stays where it is) */
/** seated = "kneel": on the knees (the thighs straight down, the shins flat behind); the caller lowers the root by KNEEL_DROP */
export const KNEEL_DROP = 0.155;
export function buildChar(s: C4, potato = false, sit: boolean | "kneel" = false): Built {
  const seated = !!sit, kneel = sit === "kneel";
  const lower: React.ReactNode[] = [], upper: React.ReactNode[] = [], legs: Leg[] = [];
  const PT = potato ? POTATO[s.key] ?? null : null;
  const hem = hemOf(s), y0 = hem - B.capB, tH = y0 - B.yShoulder;
  const u2y = (u: number) => y0 - u * tH;
  const SX = s.build === "stout" ? 1.14 : 1;
  const long = s.top !== "hivis" && s.top !== "argyle";
  const skin = mat(s.skin, { gloss: 0.16, shin: 70, hi: 0.3, hatch: 0.1, soft: 0.3, shK: 0.62 });
  const hairM = mat(s.hairC, { gloss: 0.2, shin: 90, hi: 0.05, hatch: 0.2 });
  const curlM = mat(s.hairC, { gloss: 0.12, shin: 90, hi: 0.05, hatch: 0.2 });
  const W3 = (p: V2, z = 0) => V(p[0] / 1000, -p[1] / 1000, z);

  // torso + its outfit
  const TM = latheMap(torsoProfile(s), 90, 72), tt = paintTorso(s, TM, u2y, tH);
  upper.push(part(TM.geo, mat(s.topC, { map: tt.map, spec: tt.spec, ...(s.matte ? MATTE : TOPGLOSS[s.top]) }), { s: [SX, 1, TZ * SX], lw: 1.6 }));
  const onT = (x2: number, y2: number, lift = 0) => { const x = x2 / 1000, y = -y2 / 1000, r = TM.r(y) * SX; return V(x, y, TZ * Math.sqrt(Math.max(0, r * r - x * x)) + lift); };
  const topW = -(B.yShoulder - B.capT) / 1000;

  // pelvis + legs + shoes
  const PM = latheMap([[0, 0.33], [0.04, 0.334], [0.07, 0.35], [0.088, 0.372], [0.096, 0.4], [0.096, 0.43], [0.09, 0.455], [0, 0.46]], 40, 56);
  lower.push(part(PM.geo, mat(s.pants, { map: paintPelvis(s, PM, hem), gloss: 0.12 }), { s: [SX, 1, TZ * SX] }));
  const pantsGloss = s.pantsKind === "track" ? 0.45 : s.pantsKind === "jogger" ? 0.2 : 0.1;
  const kn = s.pantsKind === "knickers";
  // knickerbockers: bloused down to just under the knee, then the long socks
  const KN = (t: number) => (t < 0.58 ? 1 + 0.2 * Math.sin(Math.PI * (t / 0.58) * 0.85 + 0.15) : 0.84);
  // loose jeans: a wide straight leg; the tube stops above the shoe, an open hem falls on it
  const LW0 = s.loose ? 72 : B.legW0, LW1 = s.loose ? 73 : B.legW1, CUT = s.loose ? 0.036 : 0;
  for (const side of [-1, 1]) {
    const legN: React.ReactNode[] = [];
    const hip = V((side * B.legGap * SX) / 1000, -(B.yCrotch - 36) / 1000, 0), ank = V((side * B.footX) / 1000, -B.ankle / 1000, 0);
    const LL = hip.distanceTo(ank), TH = 0.19, knee = kneel ? V(hip.x + (ank.x - hip.x) * 0.6, KNEEL_DROP + 0.028, 0.02) : V(hip.x + (ank.x - hip.x) * 0.35, hip.y, TH), foot = kneel ? V(ank.x, KNEEL_DROP + 0.024, 0.02 - (LL - TH)) : seated ? V(ank.x, hip.y - (LL - TH), TH) : ank;
    const q = seated ? qFrom(foot.clone().sub(knee)) : qFrom(ank.clone().sub(hip));
    const at = (t: number) => (seated ? knee.clone().lerp(foot, clamp((t * LL - TH) / (LL - TH), 0, 1)) : hip.clone().lerp(ank, t));
    const pantsM = (T: TMap, qq: THREE.Quaternion) => mat(s.pants, { map: paintLeg(s, T, outerAng(qq, side)), gloss: pantsGloss, shin: 30 });
    if (seated) {
      const rK = (LW0 + (LW1 - LW0) * (TH / LL)) / 2000, qT = qFrom(knee.clone().sub(hip));
      const TT = tubeMap(hip.distanceTo(knee), LW0 / 2000, rK), TS = tubeMap(knee.distanceTo(foot) - CUT, s.shorts ? rK * 0.8 : rK, (LW1 / 2000) * (s.shorts ? 0.86 : 1));
      legN.push(part(TT.geo, s.shorts ? mat(s.pants, { gloss: 0.1 }) : pantsM(TT, qT), { p: arr(hip), q: qT }));
      legN.push(part(TS.geo, s.shorts ? skin : pantsM(TS, q), { p: arr(knee), q }));
      legN.push(ball(knee, s.loose ? rK * 1.02 : rK, s.shorts ? mat(s.pants, { gloss: 0.1 }) : mat(s.pants, { gloss: pantsGloss })));
    } else if (s.shorts) {
      legN.push(part(tubeMap(LL, (B.legW1 / 2000) * 0.9, (B.legW1 / 2000) * 0.86).geo, skin, { p: arr(hip), q }));
      legN.push(part(tubeMap(LL * 0.42, (B.legW0 / 2000) * 1.06, (B.legW0 / 2000) * 1.04).geo, mat(s.pants, { gloss: 0.1 }), { p: arr(hip), q }));
    } else {
      const T = tubeMap(LL - CUT, LW0 / 2000, LW1 / 2000, kn ? KN : undefined);
      legN.push(part(T.geo, pantsM(T, q), { p: arr(hip), q }));
    }
    if (kn) {
      const T3 = tubeMap(0.03, 0.0295, 0.0295);
      legN.push(part(T3.geo, mat(mul(s.pants, 0.82), { gloss: 0.08 }), { p: arr(at(0.53)), q }));
      legN.push(ball(at(0.53 + 0.045 / LL).add(V(side * 0.026, 0, 0.012)), [0.006, 0.009, 0.004], mat("#d8b45a", { gloss: 0.9, shin: 60 }), 0.8));
    }
    if (s.loose) {
      const dn = foot.clone().sub(seated ? knee : hip).normalize();
      const { c: hc, g: hg } = cv(256, 128, s.pants); // canvas top = the bottom edge of the hem
      hg.fillStyle = mix(s.pants, "#ffffff", 0.4); hg.fillRect(0, 0, 256, 13);
      hg.strokeStyle = "#e8a13a"; hg.lineWidth = 4; hg.setLineDash([9, 7]); hg.beginPath(); hg.moveTo(0, 34); hg.lineTo(256, 34); hg.stroke();
      legN.push(part(new THREE.CylinderGeometry(0.0405, LW1 / 2000 + 0.0008, 0.06, 44, 1, true), mat(s.pants, { map: texOf(hc), gloss: 0.1 }), { p: arr(foot.clone().addScaledVector(dn, -0.026)), q }));
    } else if ((s.pantsKind === "jeans" || s.pantsKind === "jogger") && !s.shorts) {
      const T2 = tubeMap(0.05, B.legW1 / 2000 + 0.004, B.legW1 / 2000 + 0.004);
      legN.push(part(T2.geo, mat(s.pants, { map: s.pantsKind === "jogger" ? ribTex(mul(s.pants, 0.86), 20) : ribTex(mix(s.pants, "#ffffff", 0.3), 0), gloss: 0.1 }), { p: arr(at(0.86)), q }));
    }
    if (s.pantsKind === "cargo") legN.push(ball(at(0.55).add(V(0, 0, B.legW0 / 2000 - 0.002)), [0.026, 0.032, 0.007], mat("#3a3d48", { gloss: 0.25, shin: 40 })));
    // shoes (a group that follows the ankle when seated)
    const shoes: React.ReactNode[] = [];
    const x = (side * (B.footX + 6)) / 1000, sw = B.shoeW / 2000, shM = mat(s.shoe, { gloss: s.shoeKind === "leather" ? 0.95 : 0.55, shin: s.shoeKind === "leather" ? 70 : 40, shK: s.shoe === "#ffffff" || s.shoe === "#f2efe6" ? 0.7 : 0.5 }), soM = mat(s.sole, { gloss: 0.25 });
    if (s.shoeKind === "sock") { // in socks: a soft foot, a ribbed leg up to the calf with two stripes
      // everything sits on the axis of the leg (the sock used to be 6 mm beside it, so the shin came out of its side)
      const sk = mat(s.shoe, { gloss: 0.06, hi: 0.3, shK: 0.68 }), fx = ank.x, up = (seated && !kneel ? knee.clone().sub(foot) : hip.clone().sub(ank)).normalize();
      shoes.push(ball([fx + side * 0.002, 0.022, 0.03], [0.033, 0.022, 0.058], sk));
      shoes.push(ball([fx, 0.027, 0], [0.0275, 0.028, 0.029], sk));
      if (s.shorts) {
        const rl = (B.legW1 / 2000) * 0.86 + 0.005, { c: kc, g: kg } = cv(256, 256, s.shoe);
        kg.strokeStyle = mul(s.shoe, 0.86); kg.lineWidth = 3; for (let i = 0; i < 24; i++) { kg.beginPath(); kg.moveTo(i * 10.7, 0); kg.lineTo(i * 10.7, 256); kg.stroke(); }
        kg.fillStyle = s.sole; kg.fillRect(0, 26, 256, 22); kg.fillRect(0, 62, 256, 22);
        const a0 = V(fx, 0.026, 0), a1 = a0.clone().addScaledVector(up, 0.125);
        shoes.push(part(new THREE.CylinderGeometry(rl + 0.002, rl, 0.125, 44, 1, true), mat("#fff", { map: texOf(kc), gloss: 0.05, hi: 0.25, shK: 0.68 }), { p: arr(a0.clone().lerp(a1, 0.5)), q: qFrom(up), lw: 1.2 }));
        shoes.push(part(new THREE.TorusGeometry(rl - 0.0005, 0.0045, 14, 44).rotateX(Math.PI / 2), sk, { p: arr(a1), q: qFrom(up), lw: 1 })); // the rolled top, all round the shin
      }
    } else if (s.shoeKind === "boot") {
      shoes.push(tubePart(V(x, 0.02, -0.004), V(x, 0.068, -0.004), 0.04, 0.036, shM));
      shoes.push(ball([x, 0.03, 0.04], [sw * 0.92, 0.03, 0.055], shM));
      shoes.push(ball([x, 0.011, 0.024], [sw * 1.06, 0.014, 0.085], soM));
      for (let i = 0; i < 4; i++) shoes.push(tubePart(V(x - 0.016, 0.03 + i * 0.011, 0.04 - i * 0.002), V(x + 0.016, 0.034 + i * 0.011, 0.04 - i * 0.002), 0.003, 0.003, mat("#e8d6b0", { gloss: 0.1 }), 0.8));
    } else {
      const hh = s.shoeKind === "leather" ? 0.04 : 0.046;
      shoes.push(ball([x, hh * 0.6, 0.026], [sw * 0.95, hh * 0.6, 0.075], shM));
      shoes.push(ball([x, hh * 0.2, 0.028], s.shoeKind === "leather" ? [sw * 0.97, hh * 0.24, 0.077] : [sw * 1.05, hh * 0.22, 0.08], soM));
      if (s.shoeKind === "sneaker") for (let i = 0; i < 3; i++) {
        const z = 0.012 + i * 0.016, y = hh * 0.6 + hh * 0.6 * Math.sqrt(Math.max(0, 1 - ((z - 0.026) / 0.075) ** 2)) - 0.002;
        shoes.push(tubePart(V(x - 0.017, y, z), V(x + 0.017, y + 0.002, z), 0.0035, 0.0035, mat(s.sole === "#ffffff" ? "#d9dde6" : "#ffffff", { gloss: 0.2 }), 0.8));
      }
      if (s.shoeKind === "leather" && kn) // golf shoes: a fringed tongue over the laces
        shoes.push(ball([x, hh * 1.05, 0.05], [sw * 0.55, 0.008, 0.026], mat(mix(s.shoe, "#8a5a3a", 0.7), { gloss: 0.4 }), 0.9, [0.5, 0, 0]));
    }
    legN.push(kneel ? <group key={kk()} position={[0, foot.y, foot.z]} rotation={[Math.PI * 0.9, 0, 0]}><group position={[0, -ank.y, -ank.z]}>{shoes}</group></group>
      : <group key={kk()} position={[0, foot.y - ank.y, foot.z - ank.z]}>{shoes}</group>);
    legs.push({ hip: arr(hip), nodes: legN });
  }

  // collars, buttons, bow tie, tie knot, chain, walkie, bag
  const neckY = topW - 0.012;
  if (s.top === "tee") upper.push(part(new THREE.TorusGeometry(0.05, 0.011, 12, 48), mat(mul(s.topC, 0.9), { map: ribTex(mul(s.topC, 0.9), 40), gloss: 0.2 }), { p: [0, neckY, 0], r: [Math.PI / 2, 0, 0], s: [1, TZ, 1] }));
  if (s.top === "puffer" || s.top === "track") {
    const r0 = s.top === "puffer" ? 0.082 : 0.066, CL = latheMap([[r0, neckY - 0.02], [r0 * 0.98, neckY + 0.02], [r0 * 0.94, neckY + 0.045]], 10, 48);
    upper.push(part(CL.geo, mat(s.topC, { ...(s.matte ? MATTE : TOPGLOSS[s.top]) }), { s: [1, 1, TZ * 1.04] }));
    upper.push(part(new RoundedBoxGeometry(0.014, 0.03, 0.006, 2, 0.003), mat("#d8dde8", { gloss: 0.9, shin: 60 }), { p: [0, neckY - 0.01, TZ * r0 + 0.006] }));
  }
  if (s.top === "argyle" || s.top === "jacket") { // the shirt (polo) collar: a band and two points
    const wc = mat(s.shirt ?? "#f4f4f2", { gloss: 0.1, hi: 0.3 });
    upper.push(part(new THREE.TorusGeometry(0.048, 0.009, 10, 40), wc, { p: [0, neckY + 0.004, -0.004], r: [Math.PI / 2, 0, 0], s: [1, TZ, 1], lw: 1.1 }));
    for (const side of [-1, 1]) upper.push(ball(V(side * 0.026, neckY - 0.012, TZ * 0.05 + 0.006), [0.028, 0.011, 0.005], wc, 1.1, [0.35, 0, side * 0.75]));
    if (s.tie) upper.push(ball(V(0, neckY - 0.016, TZ * 0.05 + 0.008), [0.011, 0.012, 0.007], mat(s.tie, { gloss: 0.6, shin: 50 }), 1));
  }
  if (s.top === "jacket") { // gold buttons down the front (four on a frock coat)
    const n = s.frock ? 4 : 3, vb = u2y(s.frock ? 0.5 : 0.45);
    for (let q = 0; q < n; q++) { const p = onT(8, vb + 22 + q * 40, 0.004); upper.push(part(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 20), mat("#e3b84a", { gloss: 0.9, shin: 60, hi: 0.5 }), { p: arr(p), r: [Math.PI / 2, 0, 0], lw: 1 })); }
  }
  if (s.belt) { // a leather belt with a brass buckle
    const yb = u2y(0.2), yw = -yb / 1000, r = TM.r(yw) * SX, BT = latheMap([[r + 0.004, yw - 0.013], [r + 0.0065, yw - 0.011], [r + 0.0065, yw + 0.011], [r + 0.004, yw + 0.013]], 8, 56);
    upper.push(part(BT.geo, mat(s.belt, { gloss: 0.8, shin: 55, hi: 0.35 }), { s: [1, 1, TZ * 1.015], lw: 1.1 }));
    const pb = onT(0, yb, 0.0085);
    upper.push(ball(pb, [0.017, 0.015, 0.005], mat("#e3b84a", { gloss: 0.5, shin: 60, hi: 0.5, shK: 0.8 }), 1));
  }
  if (s.top === "argyle") for (let q = 0; q < 2; q++) { const p = onT(0, u2y(1) - 30 + q * 22, 0.004); upper.push(ball(p, [0.004, 0.004, 0.002], mat("#e8e4da", { gloss: 0.5 }), 0.6)); }
  if (s.top === "cardigan") {
    for (let q = 0; q < 3; q++) { const p = onT(0, u2y(0.42) - 4 + q * 42, 0.004); upper.push(part(new THREE.CylinderGeometry(0.009, 0.009, 0.005, 20), mat("#7a4a12", { gloss: 0.6, shin: 50 }), { p: arr(p), r: [Math.PI / 2, 0, 0], lw: 1 })); }
    const by = onT(0, u2y(1) - 14, 0.01);
    const { c: bc, g: bg } = cv(128, 64, s.bow ?? "#e0343a"); bg.fillStyle = "#ffffff"; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { bg.beginPath(); bg.arc(8 + i * 16 + (j % 2) * 8, 8 + j * 16, 3.5, 0, Math.PI * 2); bg.fill(); }
    const bm = mat("#fff", { map: texOf(bc), gloss: 0.4 });
    for (const side of [-1, 1]) upper.push(ball(by.clone().add(V(side * 0.022, 0, 0)), [0.022, 0.014, 0.008], bm, 1.1, [0, 0, side * 0.15]));
    upper.push(ball(by, [0.009, 0.01, 0.009], bm, 1.1));
  }
  if (s.chain) {
    const y = u2y(1) - 6, pts = qb([-B.rT * 0.55, y - 20], [0, y + 70], [B.rT * 0.55, y - 20], 20).map(([x2, y2]) => onT(x2, y2, 0.005));
    const gold = mat("#f2c641", { gloss: 1, shin: 90, hi: 0.5 });
    upper.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.0045, 8), gold, { lw: 0.9 }));
    upper.push(ball(onT(0, y + 34, 0.01), [0.011, 0.013, 0.005], gold, 1));
  }
  if (s.walkie) {
    const p = onT(B.rM * 0.38 + 20, u2y(0.84) + 37, 0.012), dk = mat("#2b2d36", { gloss: 0.6, shin: 50 });
    upper.push(part(new RoundedBoxGeometry(0.04, 0.074, 0.02, 3, 0.006), dk, { p: arr(p) }));
    upper.push(tubePart(p.clone().add(V(0.012, 0.035, 0)), p.clone().add(V(0.014, 0.075, 0)), 0.004, 0.003, dk, 1));
    upper.push(<mesh key={kk()} position={arr(p.clone().add(V(0, 0.017, 0.0105)))}><planeGeometry args={[0.024, 0.017]} /><meshBasicMaterial color="#6fe0a8" toneMapped={false} /></mesh>);
    for (let i = 0; i < 3; i++) upper.push(<mesh key={kk()} position={arr(p.clone().add(V(0, -0.006 - i * 0.008, 0.0105)))}><planeGeometry args={[0.024, 0.0022]} /><meshBasicMaterial color="#5a5e6e" /></mesh>);
  }
  if (s.bag) {
    const a: V2 = [-B.rT * 0.62, u2y(0.98)], b: V2 = [B.rB * 0.72, u2y(0.16)];
    const pts = ln(a, b, 20).map(([x2, y2]) => onT(x2, y2, 0.007));
    upper.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.007, 8), mat(mul(s.bag, 0.85), { gloss: 0.3 }), { lw: 1 }));
    const { c: bc, g: bg } = cv(256, 256, s.bag); bg.strokeStyle = mul(s.bag, 0.6); bg.lineWidth = 8; bg.beginPath(); bg.moveTo(0, 100); bg.lineTo(256, 100); bg.stroke();
    bg.setLineDash([12, 9]); bg.lineWidth = 4; bg.beginPath(); bg.moveTo(10, 84); bg.lineTo(246, 84); bg.stroke(); bg.setLineDash([]);
    bg.fillStyle = "#d8dde8"; bg.fillRect(108, 84, 40, 40); bg.strokeStyle = "#7a8090"; bg.lineWidth = 4; bg.strokeRect(108, 84, 40, 40);
    upper.push(part(new RoundedBoxGeometry(0.086, 0.068, 0.03, 3, 0.012), mat("#fff", { map: texOf(bc), gloss: 0.45, shin: 40 }), { p: arr(onT(B.rB * 0.5 + 43, u2y(0.2) + 35, 0.016)), r: [0, 0.25, 0] }));
  }

  // arms + hands, built hanging straight down from the shoulder (the rig turns them); screen-left = the character's right
  const arms: Arm[] = [];
  for (const side of [-1, 1]) {
    const S2: V2 = [side * torsoR(0.86) * 0.84 * SX, u2y(0.86) - (s.top === "puffer" ? 6 : 0)];
    const w = (B.armW + (s.top === "puffer" ? 14 : s.top === "cardigan" || s.top === "jacket" ? 6 : 0)) / 2000;
    const L1 = B.a1 / 1000, L2 = B.a2 / 1000, up: React.ReactNode[] = [], fore: React.ReactNode[] = [], out = outerAng(Q_DOWN, side);
    if (long) {
      const T1 = tubeMap(L1, w + 0.002, w), T2 = tubeMap(L2 * 0.92, w, w), sm = s.matte ? MATTE : TOPGLOSS[s.top];
      up.push(part(T1.geo, mat(s.topC, { map: paintSleeve(s, T1, out, true), ...sm }), { q: Q_DOWN }));
      fore.push(part(T2.geo, mat(s.topC, { map: paintSleeve(s, T2, out, false), ...sm }), { q: Q_DOWN }));
      const shirtCuff = s.top === "jacket", TC = tubeMap(L2 * (shirtCuff ? 0.1 : 0.16), w + (shirtCuff ? 0.001 : 0.003), w + (shirtCuff ? 0.001 : 0.003));
      const cc = shirtCuff ? s.shirt ?? "#f4f4f2" : s.top === "track" ? mul(s.topC, 0.8) : mul(s.topC, 0.9);
      fore.push(part(TC.geo, mat(cc, shirtCuff ? { gloss: 0.1, hi: 0.3 } : { map: ribTex(cc, 24), gloss: 0.15 }), { p: [0, -L2 * (shirtCuff ? 0.86 : 0.78), 0], q: Q_DOWN }));
    } else {
      up.push(tubePart(V(0, 0, 0), V(0, -L1, 0), B.armW / 2000, B.armW / 2000, skin));
      fore.push(tubePart(V(0, 0, 0), V(0, -L2, 0), B.armW / 2000, (B.armW / 2000) * 0.9, skin));
      const TS = tubeMap(L1 * (s.top === "argyle" ? 0.55 : 0.5), (B.armW + 18) / 2000, (B.armW + 16) / 2000), sc = s.shirt ?? s.topC;
      const { c: sc2, g: sg } = cv(256, 256, sc); sg.fillStyle = mul(sc, 0.8); sg.fillRect(0, 0, 256, 22);
      up.push(part(TS.geo, mat("#fff", { map: texOf(sc2), gloss: 0.1, hi: 0.3 }), { q: Q_DOWN }));
    }
    if (s.armband && side > 0) { // a plain red armband on the upper arm
      const TA = tubeMap(0.05, w + 0.0035, w + 0.0035);
      up.push(part(TA.geo, mat(s.armband, { gloss: 0.2, hi: 0.35 }), { p: [0, -L1 * 0.42, 0], q: Q_DOWN, lw: 1 }));
    }
    // the hand: palm, four fingers, a thumb (at the end of the forearm, fingers down)
    const v = V(0, -1, 0), r = B.handR / 1000, palm = V(0, -L2 - r * 0.3, 0), bare = [...fore];
    fore.push(part(SPH, skin, { p: arr(palm), s: [r, r * 1.08, r * 0.62], lw: 1.1 }));
    const across = V(1, 0, 0);
    for (let f = 0; f < 4; f++) {
      const o = f - 1.5, fd = v.clone().applyAxisAngle(V(0, 0, 1), o * 0.22).normalize();
      const b0 = palm.clone().add(v.clone().multiplyScalar(r * 0.55)).add(across.clone().multiplyScalar(o * r * 0.42));
      fore.push(tubePart(b0, b0.clone().add(fd.multiplyScalar(r * (f === 0 || f === 3 ? 0.95 : 1.15))), r * 0.24, r * 0.22, skin, 0.9));
    }
    const ts = across.clone().multiplyScalar(-side), tb = palm.clone().add(ts.clone().multiplyScalar(r * 0.7));
    fore.push(tubePart(tb, tb.clone().add(ts.clone().multiplyScalar(0.6).add(v.clone().multiplyScalar(0.5)).add(V(0, 0, 0.4)).normalize().multiplyScalar(r * 0.95)), r * 0.27, r * 0.24, skin, 0.9));
    // the same hand closed around something: every finger wraps round it, the thumb comes over from the other side
    const fist = (k: GripKind) => {
      const rad = GRIP_R[k] * r, o = gripOff(k), c = palm.clone().add(V(0, o[1] * r, o[2] * r)), R = rad + r * 0.21, n: React.ReactNode[] = [part(SPH, skin, { p: arr(palm), s: [r, r * 1.08, r * 0.62], lw: 1.1 })];
      const on = (x: number, deg: number, rr = R) => c.clone().add(V(x, -Math.cos(dg(deg)) * rr, Math.sin(dg(deg)) * rr));
      const chain = (pts: THREE.Vector3[], q: number) => { for (let i = 0; i + 1 < pts.length; i++) n.push(tubePart(pts[i], pts[i + 1], q, q, skin, 0.9)); };
      for (let f = 0; f < 4; f++) { const x = (f - 1.5) * r * 0.44; chain([palm.clone().add(V(x, -r * 0.72, 0)), on(x, 5), on(x, 62), on(x, 120), on(x, f === 0 || f === 3 ? 160 : 172)], r * 0.225); }
      const tx = -side * r * 0.98; chain([palm.clone().add(V(-side * r * 0.62, r * 0.1, r * 0.1)), on(tx, 222, R * 1.1), on(tx, 165, R * 1.06), on(-side * r * 0.9, 108, R * 1.1)], r * 0.25);
      return n;
    };
    arms.push({ S: arr(W3(S2)), side, L1, up, fore, palm: arr(palm.clone().add(V(0, -r * 0.5, r * 0.95))), bare, open: fore.slice(bare.length), fists: { key: fist("key"), rod: fist("rod") }, pc: arr(palm), r });
  }

  // ---------------- head (head-local: centre at the origin)
  const head: React.ReactNode[] = [];
  const HM = latheMap(headProfile(), 90, 80), warp = warpFn(PT);
  const hgeo = PT ? warpGeo(HM.geo.clone(), warp) : HM.geo;
  const faces = new Map<string, THREE.Texture>();
  const faceTex = (fk: FaceKey) => {
    const lid = Math.round(clamp(fk.lid ?? 0, 0, 1) * 4) / 4, look = Math.round(clamp(fk.look ?? 0, -1, 1) * 4) / 4, key = `${fk.e}|${lid}|${look}|${fk.m ?? ""}`;
    let t = faces.get(key);
    if (!t) { t = paintFace(s, HM, { e: fk.e, lid, look, m: fk.m }); faces.set(key, t); }
    return t;
  };
  const face = mat("#fff", { map: faceTex({ e: s.expr }), gloss: 0.16, shin: 70, hi: 0.3, hatch: 0.1, soft: 0.3, shK: 0.62 });
  head.push(part(hgeo, face, { s: [1, 1, HZ], lw: 1.8 }));
  const surf = (y: number, ang: number, k = 1) => { const r = HM.r(y) * k, p = warp(V(Math.sin(ang) * r, y, Math.cos(ang) * r)); p.z *= HZ; return p; };
  const front = (x2: number, y2: number, lift = 0) => { const y = -(y2 - CY) / 1000, x = x2 / 1000, r = HM.r(y); const p = surf(y, Math.asin(clamp(x / r, -0.99, 0.99))); p.z += lift; return p; };
  const H2 = B.H / 1000, W2 = B.W / 1000;
  // ears, nose
  if (!LONG_CUTS.includes(s.hair)) for (const side of [-1, 1]) head.push(ball(surf(-0.03 * H2, side * 1.45, 0.98), [0.016, 0.03, 0.022], skin, 1.1)); // long hair covers the ears
  head.push(ball(front(0, CY + B.H * 0.08, -0.004), [0.017, 0.015, 0.014], skin, 1));
  if (s.mustache) for (const side of [-1, 1]) head.push(s.walrus
    ? ball(front(side * B.W * 0.1, CY + B.H * 0.2, 0.004), [0.064, 0.024, 0.018], mat(s.mustache, { gloss: 0.12, hi: 0.3 }), 1.1, [0, side * 0.3, side * 0.32])
    : ball(front(side * B.W * 0.11, CY + B.H * 0.17, 0.002), [0.05, 0.016, 0.014], mat(s.mustache, { gloss: 0.3 }), 1.1, [0, side * 0.35, side * 0.18]));
  if (s.hoops) for (const side of [-1, 1]) {
    const e = surf(-0.1 * H2, side * 1.45, 1.02);
    head.push(part(new THREE.TorusGeometry(0.021, 0.0035, 10, 32), mat("#f5c542", { gloss: 1, shin: 90, hi: 0.5 }), { p: [e.x, e.y - 0.035, e.z - 0.005], r: [0, side * 1.2, 0], lw: 0.9 }));
  }
  if (s.glasses) {
    // rect = the old thick black frames; round = papi's gold wire; oval = the presenter's new thin, rounded black frames
    const kind = s.glasses, ex = 0.18 * B.W * 1.05;
    const fm = mat(kind === "round" ? "#8a6a3a" : "#1d1a22", { gloss: 0.8, shin: 60 }), tr = kind === "rect" ? 0.0042 : kind === "oval" ? 0.0021 : 0.0022;
    const ax = kind === "rect" ? B.W * 0.14 : kind === "oval" ? 47 : 43.75, ay = kind === "rect" ? B.H * 0.1 : kind === "oval" ? 37 : 43.75;
    const lwF = kind === "oval" ? 0.7 : 1;
    for (const side of [-1, 1]) {
      const cx = side * ex;
      const loop: V2[] = kind === "rect"
        ? [[cx - ax, CY - ay], [cx + ax, CY - ay], [cx + ax, CY + ay], [cx - ax, CY + ay]].flatMap((p, j, a) => ln(p as V2, a[(j + 1) % 4] as V2, 6).slice(0, 6))
        : Array.from({ length: 28 }, (_, j) => { const t = (j / 28) * Math.PI * 2, c = Math.cos(t), sn = Math.sin(t), e = kind === "oval" ? 2 / 2.6 : 1;
          return [cx + ax * Math.sign(c) * Math.abs(c) ** e, CY + 2 + ay * Math.sign(sn) * Math.abs(sn) ** e] as V2; });
      const pts = loop.map(([x2, y2]) => front(x2, y2, 0.012));
      head.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true, "catmullrom", 0.1), 90, tr, 8, true), fm, { lw: lwF }));
      const c0 = front(cx, CY + 2, 0.008), { c: lc, g: lg } = cv(128, 128, "#cfe8ff");
      lg.strokeStyle = "#ffffff"; lg.lineWidth = 12; lg.beginPath(); lg.moveTo(20, 118); lg.lineTo(60, 10); lg.moveTo(52, 124); lg.lineTo(78, 60); lg.stroke();
      const lensGeo = kind === "rect" ? new THREE.PlaneGeometry(2 * ax / 1000, 2 * ay / 1000) : new THREE.CircleGeometry(1, 40);
      head.push(<mesh key={kk()} position={arr(c0)} scale={kind === "rect" ? [1, 1, 1] : [ax / 1000, ay / 1000, 1]} geometry={lensGeo}>
        <meshBasicMaterial map={texOf(lc)} transparent opacity={0.28} depthWrite={false} /></mesh>);
      const outer = front(cx + side * ax, CY - 4, 0.012), ear = surf(0.0, side * 1.4, 1.02);
      head.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([outer, ear]), 8, tr * 0.9, 6), fm, { lw: lwF * 0.8 }));
    }
    const bridge = kind === "oval"
      ? [front(-ex + ax, CY - 6, 0.013), front(0, CY - 14, 0.017), front(ex - ax, CY - 6, 0.013)]
      : [front(-ex + ax, CY - 4, 0.014), front(0, CY - 8, 0.016), front(ex - ax, CY - 4, 0.014)];
    head.push(part(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(bridge), 12, tr * 0.9, 6), fm, { lw: lwF * 0.8 }));
  }
  // hair
  const cap = (cut: number, tilt: number, k = 1.045) => {
    const prof = headProfile().filter(([, y]) => y >= cut).map(([r, y]) => [r * k, y * k] as V2);
    const geo = latheMap(prof, 40, 72).geo.clone();
    geo.applyMatrix4(new THREE.Matrix4().makeRotationX(tilt));
    return part(warpGeo(geo, warp), hairM, { s: [1, 1, HZ], lw: 1.6 });
  };
  if (s.hair === "spiky") {
    head.push(cap(0.028, -0.22));
    const cone = new THREE.ConeGeometry(1, 1, 12, 1);
    const spike = (base: THREE.Vector3, dir: THREE.Vector3, len: number, r: number) => head.push(part(cone, hairM, { p: arr(base.clone().add(dir.clone().normalize().multiplyScalar(len * 0.42))), q: qFrom(dir), s: [r, len, r], lw: 1.3 }));
    for (let n = 0; n < 9; n++) { // front fan, like the 2D tips
      const ang = -1.25 + (n / 8) * 2.5, y = (0.36 - 0.1 * Math.abs(ang) / 1.25) * H2, b = surf(y, ang * 0.9, 1.0);
      const dir = V(Math.sin(ang) * 0.9, 1.0 - 0.25 * Math.abs(ang), 0.35), len = H2 * (0.26 + 0.09 * ((n * 7) % 3));
      spike(b, dir, len, W2 * 0.1);
    }
    for (let n = 0; n < 7; n++) { const ang = Math.PI - 1.2 + (n / 6) * 2.4, b = surf(0.3 * H2, ang, 1.0); spike(b, V(Math.sin(ang) * 0.8, 1, Math.cos(ang) * 0.5), H2 * 0.3, W2 * 0.12); }
  }
  if ((Object.keys(CUTS) as string[]).includes(s.hair)) for (const h of hairCut(HM, s.hair as HairCut, s.hairC, s.skin)) head.push(part(PT ? warpGeo(h.geo, warp) : h.geo, h.m, { s: [1, 1, HZ], lw: h.lw }));
  if (s.hair === "minicurl") {
    // the small-curl cut: short and tight, one hair mass covered in small round curls (bumps merged into the surface,
    // so the ink only draws the curly outline), a curl stroke painted on each bump, a scalloped fringe, shorter sides
    const prof = headProfile().filter(([, y]) => y >= 0.012).map(([r, y]) => [r * 1.025, y * 1.025] as V2);
    const geo = latheMap(prof, 70, 150).geo.clone();
    geo.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.2));
    warpGeo(geo, warp);
    const pos = geo.attributes.position as THREE.BufferAttribute, nor = geo.attributes.normal as THREE.BufferAttribute, uv = geo.attributes.uv as THREE.BufferAttribute;
    const N = pos.count, P = (i: number) => V(pos.getX(i), pos.getY(i), pos.getZ(i));
    const rbAt = (y: number) => (y > 0.12 * H2 ? 0.024 : 0.018);
    const centres: { p: THREE.Vector3; r: number; u: number; v: number }[] = [];
    const order = Array.from({ length: N }, (_, i) => i).sort((a, b) => Math.sin(a * 12.9898) * 43758.5 % 1 - Math.sin(b * 12.9898) * 43758.5 % 1);
    for (const i of order) {
      if (uv.getY(i) < 0.02) continue;
      const p = P(i), r = rbAt(p.y);
      if (centres.every((c) => c.p.distanceTo(p) > (c.r + r) * 0.62)) centres.push({ p, r, u: uv.getX(i), v: uv.getY(i) });
    }
    const v = new THREE.Vector3(), n = new THREE.Vector3();
    for (let i = 0; i < N; i++) {
      v.fromBufferAttribute(pos, i); n.fromBufferAttribute(nor, i);
      let d = 0;
      for (const c of centres) { const q = c.p.distanceTo(v) / c.r; if (q < 1) d = Math.max(d, c.r * 0.7 * Math.sqrt(1 - q * q)); }
      const u0 = uv.getX(i), v0 = uv.getY(i), frontW = Math.max(0, Math.cos((u0 - 0.5) * Math.PI * 2));
      if (s.hatKind === "flatcap" && v.y > 0.08) d *= 0.15; // under a flat cap only the sides and the back stay curly
      v.addScaledVector(n, d);
      if (v0 < 0.07) v.y -= 0.012 * (0.5 + 0.5 * Math.sin(u0 * Math.PI * 2 * 26)) * (1 - v0 / 0.07) * frontW; // scalloped fringe
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    // paint: a darker curl stroke on each bump, lighter tips
    const { c: hc, g: hg } = cv(2048, 1024, s.hairC);
    for (const c of centres) {
      const x = c.u * 2048, y = (1 - c.v) * 1024, rx = (c.r / (2 * Math.PI * 0.19)) * 2048 * 0.55, ry = (c.r / 0.3) * 1024 * 0.55;
      hg.lineCap = "round";
      hg.strokeStyle = mul(s.hairC, 0.55); hg.lineWidth = 5; hg.beginPath(); hg.ellipse(x + rx * 0.15, y + ry * 0.15, rx, ry, 0, 0.2, Math.PI * 1.55); hg.stroke();
      hg.strokeStyle = mix(s.hairC, "#a8683e", 0.45); hg.lineWidth = 4; hg.beginPath(); hg.ellipse(x - rx * 0.2, y - ry * 0.2, rx * 0.45, ry * 0.45, 0, Math.PI, Math.PI * 1.8); hg.stroke();
    }
    head.push(part(geo, mat("#fff", { map: texOf(hc), gloss: 0, shin: 90, hi: 0, hatch: 0.22 }), { s: [1, 1, HZ], lw: 1.4 }));
  }
  if (s.hair === "curly" || s.hair === "puffs") {
    head.push(cap(s.hair === "puffs" ? 0.07 : 0.035, -0.18, 1.04));
    if (s.hair === "curly") {
      let n = 0;
      for (let row = 0; row < 8; row++) {
        const y = (0.52 - row * 0.05) * H2, cnt = 6 + row * 5;
        for (let j = 0; j < cnt; j++) {
          const ang = (j / cnt) * Math.PI * 2 + row * 0.37;
          if (row >= 4 && Math.cos(ang) > 0.25) continue;
          head.push(ball(surf(y, ang, 1.05), W2 * (0.058 + 0.012 * (n++ % 3)), curlM, 1.0));
        }
      }
      for (let j = 0; j < 12; j++) { const ang = -1.1 + (j / 11) * 2.2; head.push(ball(surf((0.2 + 0.02 * (j % 2)) * H2, ang, 1.04), W2 * 0.055, curlM, 1.0)); }
    } else {
      const pink = mat(s.acc ?? "#ff8ec2", { gloss: 0.35 });
      for (const side of [-1, 1]) {
        head.push(ball([side * W2 * 0.4, 0.45 * H2, -0.02], W2 * 0.25, hairM, 1.5));
        head.push(part(new THREE.TorusGeometry(W2 * 0.09, W2 * 0.035, 12, 32), pink, { p: [side * W2 * 0.31, 0.33 * H2, 0.0], r: [Math.PI / 2 - 0.3, side * 0.2, side * 0.75], lw: 1.1 }));
      }
    }
  }
  if (s.hair === "bald") for (const side of [-1, 1]) {
    const hm = mat(s.hairC, { gloss: 0.2 });
    for (const [y, r, dz] of [[0.1, 0.025, 0], [-0.02, 0.028, -0.01], [0.2, 0.02, -0.02]] as const) head.push(ball(surf(y * H2, side * 1.5, 1.0).add(V(side * 0.006, 0, dz)), r, hm, 1.1));
  }
  if (s.hair === "crew") { // a short black brush cut: one tight cap, flat and a little bristly on top
    const prof = headProfile().filter(([, y]) => y >= 0.03).map(([r, y]) => [r * 1.035, y * 1.04] as V2);
    const geo = latheMap(prof, 50, 120).geo.clone();
    geo.applyMatrix4(new THREE.Matrix4().makeRotationX(-0.24));
    warpGeo(geo, warp);
    const pos = geo.attributes.position as THREE.BufferAttribute, top = 0.55 * H2;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i); const k = clamp((y - 0.2 * H2) / (0.3 * H2), 0, 1), a = Math.atan2(pos.getX(i), pos.getZ(i));
      y += k * 0.022 * (1 + 0.35 * Math.sin(a * 23) * Math.cos(pos.getX(i) * 190 + pos.getZ(i) * 170));
      pos.setY(i, y > top ? top + (y - top) * 0.25 : y);
    }
    geo.computeVertexNormals();
    const { c: hc, g: hg } = cv(1024, 512, s.hairC); hg.lineCap = "round";
    for (let i = 0; i < 900; i++) { const x = (Math.sin(i * 12.9) * 43758.5) % 1, y = (Math.sin(i * 78.2) * 12543.1) % 1, X = Math.abs(x) * 1024, Y = Math.abs(y) * 512;
      hg.strokeStyle = i % 3 ? mul(s.hairC, 0.5) : mix(s.hairC, "#8a90a8", 0.4); hg.lineWidth = 2.4; hg.beginPath(); hg.moveTo(X, Y); hg.lineTo(X + 3, Y - 15); hg.stroke(); }
    head.push(part(geo, mat("#fff", { map: texOf(hc), gloss: 0, shin: 90, hi: 0, hatch: 0.2 }), { s: [1, 1, HZ], lw: 1.5 }));
  }
  if (s.hair === "bob") { // a short bob: a smooth shell down to the jaw, open on the face, a straight fringe
    const HB = (y: number) => HM.r(clamp(y, -0.02, 0.4));
    const pts: THREE.Vector2[] = [];
    for (let i = 0; i <= 26; i++) { const t = i / 26, y = -0.085 + t * (0.1 + 0.085); pts.push(new THREE.Vector2(HB(y) * (1.075 + 0.035 * Math.sin(Math.PI * Math.min(1, (1 - t) * 1.1))) - (i === 0 ? 0.012 : 0), y)); }
    const shell = new THREE.LatheGeometry(pts, 72, 0.98, Math.PI * 2 - 1.96), hm2 = (hairM as THREE.MeshToonMaterial).clone();
    hm2.onBeforeCompile = hairM.onBeforeCompile; hm2.customProgramCacheKey = hairM.customProgramCacheKey; hm2.side = THREE.DoubleSide;
    head.push(part(shell, hm2, { s: [1, 1, HZ * 1.03], lw: 1.4 }));
    head.push(part(new THREE.SphereGeometry(1, 8, 6), hairM, { p: [0, 0.02, -0.06], s: [0.14, 0.09, 0.08], lw: 0.1 })); // fills the back of the shell
    head.push(cap(0.072, -0.16, 1.085));
  }
  if (s.hair === "pony") {
    head.push(cap(0.03, -0.25));
    const P0 = V(0.07, 0.1, -0.1), P1 = V(0.17, 0.04, -0.09), P2 = V(0.21, -0.06, -0.07), P3 = V(0.2, -0.15, -0.05);
    const segs: [THREE.Vector3, THREE.Vector3, number, number][] = [[P0, P1, 0.036, 0.034], [P1, P2, 0.034, 0.026], [P2, P3, 0.026, 0.016]];
    for (const [a, b, r0, r1] of segs) head.push(tubePart(a, b, r0, r1, hairM, 1.3));
    head.push(part(new THREE.TorusGeometry(0.03, 0.009, 10, 24), mat("#ffd23f", { gloss: 0.3 }), { p: arr(P0.clone().lerp(P1, 0.15)), q: qFrom(P1.clone().sub(P0)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)), lw: 1 }));
  }
  if (s.hat && (s.hatKind ?? "cap") === "cap") {
    const yb = 0.22 * H2, R = (W2 / 2) * 1.12 * (PT ? 1 + 0.5 * POTATO_K * PT.a.reduce((x, y) => x + y, 0) : 1), hm = mat(s.hat, { gloss: 0.95, shin: 70, hi: 0.45 });
    head.push(part(new THREE.SphereGeometry(1, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), hm, { p: [0, yb, 0], s: [R, H2 * 0.5, R * HZ * 1.02], lw: 1.6 }));
    head.push(part(new THREE.TorusGeometry(1, 0.06, 10, 40, Math.PI), mat(mix(s.hat, "#ffffff", 0.2), { gloss: 0.9, shin: 70 }), { p: [0, yb, 0], s: [R * 0.99, H2 * 0.5 * 0.99, R * HZ * 1.02], r: [0, Math.PI / 2, 0], lw: 1.1 }));
    const BR = latheMap([[R * 0.92, yb - 0.008], [R * 1.25, yb - 0.004], [R * 1.25, yb + 0.006], [R * 0.92, yb + 0.012]], 16, 64);
    head.push(part(BR.geo, hm, { s: [1, 1, HZ * 1.04], lw: 1.4 }));
    const { c: kc, g: kg } = cv(128, 96, "#ffffff"); kg.strokeStyle = "#e0343a"; kg.lineWidth = 14; kg.beginPath(); kg.moveTo(64, 18); kg.lineTo(64, 78); kg.moveTo(34, 48); kg.lineTo(94, 48); kg.stroke();
    const az = 0.5, el = 0.55, n = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)), sp = V(n.x * R, yb + n.y * H2 * 0.5, n.z * R * HZ * 1.02 + 0.003);
    const q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), V(n.x / R, n.y / (H2 * 0.5), n.z / (R * HZ)).normalize());
    head.push(<mesh key={kk()} position={arr(sp)} quaternion={q}><planeGeometry args={[0.05, 0.036]} /><meshBasicMaterial map={texOf(kc)} /></mesh>);
  }
  if (s.hatKind === "flatcap") { // a tweed flat cap: a snug band, a flat crown sloping down to a short stiff peak, a button
    const cm = mat("#fff", { map: tweedTex(s.hat ?? "#a8784a"), gloss: 0.04, hi: 0.3, hatch: 0.3 }), R = 0.184;
    const capP: React.ReactNode[] = [];
    capP.push(part(new THREE.CylinderGeometry(1, 1, 1, 48, 1), cm, { p: [0, 0.072, 0], s: [R, 0.05, R * HZ * 1.12], lw: 1.4, cast: false }));
    capP.push(part(SPH, cm, { p: [0, 0.122, 0.016], s: [R * 1.1, 0.07, R * HZ * 1.28], r: [0.2, 0, 0], lw: 1.6, cast: false }));
    capP.push(part(SPH, cm, { p: [0, 0.064, R * HZ * 1.06], s: [R * 0.8, 0.008, 0.07], r: [0.3, 0, 0], lw: 1.3, cast: false }));
    capP.push(part(SPH, cm, { p: [0, 0.192, 0.004], s: [0.012, 0.007, 0.012], lw: 1, cast: false }));
    head.push(<group key={kk()} position={[0, 0, -0.004]}>{capP}</group>);
  }
  if (s.hatKind === "officer") { // a peaked service cap: a red band, a wide flat crown, a short black visor, a plain brass button
    const R = 0.172, hm = mat(s.hat ?? "#6a6f3e", { gloss: 0.12, hi: 0.35, hatch: 0.3 }), hp: React.ReactNode[] = [];
    hp.push(part(new THREE.CylinderGeometry(R * 1.02, R, 0.056, 56, 1), mat(s.hatBand ?? "#b8352c", { gloss: 0.15, hi: 0.35 }), { p: [0, 0.026, 0], s: [1, 1, HZ * 1.08], lw: 1.3, cast: false }));
    const crown = new THREE.LatheGeometry([[R * 1.02, 0.05], [R * 1.38, 0.104], [R * 1.42, 0.118], [R * 1.33, 0.13], [R * 0.8, 0.142], [0.0001, 0.146]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
    hp.push(part(crown, hm, { s: [1, 1, HZ * 1.1], r: [-0.1, 0, 0], lw: 1.6, cast: false }));
    hp.push(part(SPH, mat("#1d1b22", { gloss: 0.9, shin: 60, hi: 0.45 }), { p: [0, 0.004, R * HZ * 1.02], s: [R * 0.8, 0.009, 0.066], r: [0.42, 0, 0], lw: 1.2, cast: false }));
    hp.push(part(SPH, mat("#e3b84a", { gloss: 0.9, shin: 60, hi: 0.5 }), { p: [0, 0.034, R * HZ * 1.1], s: [0.016, 0.016, 0.006], lw: 1, cast: false }));
    head.push(<group key={kk()} position={[0, 0.07, -0.004]} rotation={[-0.05, 0, 0]}>{hp}</group>);
  }
  if (s.hatKind === "tophat") { // a tall black silk top hat with a band, tipped back a little
    const R = 0.128, hm = mat(s.hat ?? "#1d1b22", { gloss: 0.55, shin: 45, hi: 0.45 }), Hh = 0.25;
    const hp: React.ReactNode[] = [];
    hp.push(part(new THREE.CylinderGeometry(R * 1.07, R, Hh, 48, 1), hm, { p: [0, Hh / 2, 0], s: [1, 1, HZ * 1.06], lw: 1.6, cast: false }));
    hp.push(part(new THREE.CylinderGeometry(R * 1.018, R * 1.012, 0.042, 48, 1), mat(s.hatBand ?? "#8a1f2c", { gloss: 0.3 }), { p: [0, 0.03, 0], s: [1, 1, HZ * 1.06], lw: 1, cast: false }));
    const brim = new THREE.LatheGeometry([[R * 0.96, -0.006], [R * 1.45, -0.004], [R * 1.56, 0.012], [R * 1.5, 0.016], [R * 1.42, 0.006], [R * 0.96, 0.006]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
    hp.push(part(brim, hm, { s: [1, 1, HZ * 1.12], lw: 1.4, cast: false }));
    head.push(<group key={kk()} position={[0, 0.118, -0.006]} rotation={[-0.08, 0, 0]}>{hp}</group>);
  }
  if (s.mask) { // EuroMillions: a knitted balaclava a little bigger than the head, open only on a band across the eyes
    const km = mat(s.mask, { gloss: 0.06, hi: 0.22, hatch: 0.42 }); (km as THREE.Material).side = THREE.DoubleSide;
    head.push(part(warpGeo(maskGeo(), warp), km, { s: [1, 1, HZ * 1.06], lw: 1.5 }));
  }
  return { lower, legs, upper, head, arms, face, faceTex, neck: topW - 0.03, hip: 0.4 };
}
/** the balaclava's shell: the head profile 6 % bigger, without the quads of the eye slit (front, eye level) */
function maskGeo() {
  const prof = headProfile().map(([r, y]) => [r * 1.12, y * 1.06 + 0.004] as V2), NA = 96, pos: number[] = [], idx: number[] = [];
  for (const [r, y] of prof) for (let j = 0; j <= NA; j++) { const ph = -Math.PI + (j / NA) * 2 * Math.PI; pos.push(r * Math.sin(ph), y, r * Math.cos(ph)); }
  for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < NA; j++) {
    const ym = (prof[i][1] + prof[i + 1][1]) / 2, ph = -Math.PI + ((j + 0.5) / NA) * 2 * Math.PI;
    if (ym > -0.042 && ym < 0.054 && Math.abs(ph) < 0.64) continue; // the eye slit
    const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

const dg = (v: number) => (v * Math.PI) / 180;
const armQ = (side: number, a: number, f: number) =>
  new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), side * dg(a)).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -dg(f)));
const NOQ = new THREE.Quaternion();
/** a built character in a pose (cheap: only group transforms and the face texture change from frame to frame) */
export const MOUTH: V3 = [0, -0.07, 0.15];
/** headK: head scale about the neck (children: a bigger head) */
export const CharRig: React.FC<{ b: Built; pose: Pose; headK?: number }> = ({ b, pose, headK = 1 }) => {
  const tex = b.faceTex(pose.face);
  if (b.face.map !== tex) b.face.map = tex;
  const [hx, hy, hz] = pose.head ?? [0, 0, 0], [lx, ly, lz] = pose.lean ?? [0, 0, 0];
  return (
    <group>
      {b.lower}
      {b.legs.map((L, i) => (
        <group key={"leg" + i} position={L.hip} rotation={[-dg(pose.legs?.[i] ?? 0), 0, 0]}>
          <group position={[-L.hip[0], -L.hip[1], -L.hip[2]]}>{L.nodes}</group>
        </group>
      ))}
      <group position={[0, b.hip + (pose.bob ?? 0), 0]} rotation={[dg(lx), dg(ly), dg(lz)]}>
        <group position={[0, -b.hip, 0]}>
          {b.upper}
          {pose.chest ?? null}
          {b.arms.map((A, i) => {
            const P = pose.arms[i];
            return (
              <group key={i} position={A.S} quaternion={armQ(A.side, P.a, P.f ?? 0)}>
                {A.up}
                <group position={[0, -A.L1, 0]} quaternion={armQ(A.side, P.e ?? 0, P.ef ?? 0)}>
                  {pose.grip?.[i] || pose.wrist?.[i] ? (
                    <>
                      {A.bare}
                      <group position={A.pc} quaternion={pose.wrist?.[i] ?? NOQ}><group position={[-A.pc[0], -A.pc[1], -A.pc[2]]}>{pose.grip?.[i] ? A.fists[pose.grip[i]!] : A.open}</group></group>
                    </>
                  ) : A.fore}
                  {pose.hold?.[i] ? <group position={A.palm}>{pose.hold[i]}</group> : null}
                </group>
              </group>
            );
          })}
          <group position={[0, b.neck, 0]} rotation={[dg(hx), dg(hy), dg(hz)]} scale={headK}>
            <group position={[0, CYW - b.neck, 0]}>{b.head}{pose.mouth ? <group position={MOUTH}>{pose.mouth}</group> : null}</group>
          </group>
        </group>
      </group>
    </group>
  );
};
/** the sheets' still pose, from the 2D model's arm angles */
const pose2D = (s: C4): Pose => ({ arms: [{ a: Math.max(16, s.arms[0][0]), e: s.arms[0][1], f: 6 }, { a: Math.max(16, s.arms[1][0]), e: s.arms[1][1], f: 6 }], face: { e: s.expr } });

// ------------------------------------------------------------------ props
/** a golf ball (radius r, model units): dimples, or hammered dents all over when `dented` */
export function golfBall(r: number, dented = false) {
  const { c, g } = cv(512, 256, "#fbfaf4");
  for (let j = 0; j < 14; j++) for (let i = 0; i < 28; i++) {
    const x = (i + (j % 2) * 0.5) * (512 / 28), y = (j + 0.5) * (256 / 14);
    g.fillStyle = "rgba(150,150,140,0.35)"; g.beginPath(); g.arc(x, y, dented ? 7 + ((i * 7 + j * 3) % 5) : 5, 0, Math.PI * 2); g.fill();
    if (dented) { g.strokeStyle = "rgba(90,90,85,0.5)"; g.lineWidth = 1.6; g.beginPath(); g.arc(x + 1, y + 1, 7 + ((i * 7 + j * 3) % 5), 0.3, 2.6); g.stroke(); }
  }
  return ball([0, 0, 0], r, mat("#fff", { map: texOf(c), gloss: 0.6, shin: 60, hi: 0.4, hatch: 0.15 }), 1.1);
}
/** the deed of the manor: a parchment with a red wax seal and a ribbon */
export function deedProp() {
  const { c, g } = cv(256, 340, "#f3e6c4");
  g.fillStyle = "#3a2a1e"; g.font = "bold 34px Georgia, serif"; g.textAlign = "center"; g.fillText("ACTE", 128, 58);
  g.font = "italic 20px Georgia, serif"; g.fillText("du Manoir", 128, 86);
  g.strokeStyle = "rgba(58,42,30,0.55)"; g.lineWidth = 4; for (let i = 0; i < 7; i++) { g.beginPath(); g.moveTo(34, 120 + i * 24); g.lineTo(222 - (i % 3) * 18, 120 + i * 24); g.stroke(); }
  g.strokeStyle = "#b9a271"; g.lineWidth = 6; g.strokeRect(10, 10, 236, 320);
  g.fillStyle = "#b8202c"; g.beginPath(); g.arc(184, 286, 30, 0, Math.PI * 2); g.fill(); g.fillStyle = "#d94a50"; g.beginPath(); g.arc(178, 280, 12, 0, Math.PI * 2); g.fill();
  return part(new RoundedBoxGeometry(0.1, 0.132, 0.004, 2, 0.0015), mat("#fff", { map: texOf(c), gloss: 0.05, hi: 0.3, hatch: 0.04, shK: 0.86 }), { lw: 1.1 }); // stays readable in the shade
}

// ------------------------------------------------------------------ chess short props (model units, built once by the caller)
/** a round lollipop: a pink-and-white spiral disc on a white stick; the stick end is at the origin, the disc along +z */
export function lollipop() {
  const { c, g } = cv(256, 256, "#ff5c8a");
  g.strokeStyle = "#fff4f6"; g.lineWidth = 16; g.beginPath();
  for (let a = 0; a < Math.PI * 9; a += 0.05) { const r = 4 + a * 4.2; g.lineTo(128 + r * Math.cos(a), 128 + r * Math.sin(a)); }
  g.stroke();
  const candy = mat("#fff", { map: texOf(c), gloss: 0.8, shin: 80, hi: 0.6, hatch: 0.05 });
  return (
    <group key={kk()}>
      {tubePart(V(0, 0, 0), V(0, 0, 0.085), 0.0042, 0.0042, mat("#f6f3ee", { gloss: 0.3 }), 0.9)}
      {part(new THREE.CylinderGeometry(0.036, 0.036, 0.016, 40), candy, { p: [0, 0, 0.11], r: [0, 0, 0], lw: 1.2 })}
    </group>
  );
}
/** a lollipop IN the mouth (mouth space, MOUTH): only the stick comes out of the lips, tilted down to one side; the candy is
 *  hidden in the head and pushes the cheek out on that side (chess short: the candy used to poke through the face) */
export function lollipopInMouth(skin: string) {
  const sk = mat(skin, { gloss: 0.16, shin: 70, hi: 0.3, hatch: 0.1, soft: 0.3, shK: 0.62 }); // the head's own skin material
  return (
    <group key={kk()}>
      <group rotation={[0.6, 0.3, 0]}>{tubePart(V(0, 0, -0.014), V(0, 0, 0.07), 0.0042, 0.0042, mat("#f6f3ee", { gloss: 0.3 }), 0.9)}</group>
      {ball([0.074, -0.004, -0.036], [0.028, 0.024, 0.022], sk, 0.7)}
    </group>
  );
}
/** a baby's pacifier: a pale blue shield, a ring, the teat inside the mouth */
export function pacifier() {
  const m = mat("#8fc4ef", { gloss: 0.6, shin: 60, hi: 0.4 });
  return (
    <group key={kk()}>
      {ball([0, 0, 0.004], [0.034, 0.024, 0.007], m, 1.1)}
      {part(new THREE.TorusGeometry(0.016, 0.0045, 10, 28), mat("#ffffff", { gloss: 0.5 }), { p: [0, -0.002, 0.016], lw: 0.9 })}
    </group>
  );
}
/** a gold medal on a blue-white-red ribbon, worn on the chest (body space: neck at y ~ .69) */
export function medal(neckY = 0.69) {
  const gold = mat("#f2c23a", { gloss: 0.9, shin: 70, hi: 0.6 });
  const rib = [mat("#2a4fb8", { gloss: 0.2 }), mat("#f4f4f2", { gloss: 0.2 }), mat("#d23a3a", { gloss: 0.2 })];
  return (
    <group key={kk()}>
      {[-1, 1].map((sd) => tubePart(V(sd * 0.045, neckY - 0.005, 0.05), V(sd * 0.012, neckY - 0.13, 0.112), 0.008, 0.008, rib[sd < 0 ? 0 : 2], 0.9))}
      {part(new THREE.CylinderGeometry(0.034, 0.034, 0.008, 36), gold, { p: [0, neckY - 0.16, 0.118], r: [Math.PI / 2, 0, 0], lw: 1.2 })}
      {ball([0, neckY - 0.16, 0.123], [0.018, 0.018, 0.003], mat("#ffe58a", { gloss: 0.9 }), 0.7)}
    </group>
  );
}
/** a gold trophy cup with two handles on a dark base (held in a hand: base at the origin, cup up +y) */
export function trophy() {
  const gold = mat("#f2c23a", { gloss: 0.9, shin: 70, hi: 0.6 });
  const cup = new THREE.LatheGeometry([[0.0, 0.0], [0.03, 0.0], [0.032, 0.012], [0.012, 0.02], [0.009, 0.05], [0.014, 0.06], [0.05, 0.085], [0.06, 0.13], [0.056, 0.135]].map(([r, y]) => new THREE.Vector2(r, y)), 40);
  return (
    <group key={kk()}>
      {part(new THREE.CylinderGeometry(0.036, 0.04, 0.02, 32), mat("#3a2a24", { gloss: 0.4 }), { p: [0, -0.01, 0], lw: 1.1 })}
      {part(cup, gold, { lw: 1.4 })}
      {[-1, 1].map((sd) => part(new THREE.TorusGeometry(0.022, 0.006, 10, 24, Math.PI * 1.2), gold, { p: [sd * 0.058, 0.105, 0], r: [0, 0, sd > 0 ? -1.0 : Math.PI + 1.0], lw: 1 }))}
    </group>
  );
}
/** over-ear headphones resting around the neck (body space) */
export function headset(neckY = 0.69) {
  const m = mat("#2a2a32", { gloss: 0.5, shin: 50 }), pad = mat("#e0473c", { gloss: 0.3 });
  return (
    <group key={kk()}>
      {part(new THREE.TorusGeometry(0.085, 0.009, 10, 40, Math.PI), m, { p: [0, neckY - 0.03, -0.01], r: [-1.25, 0, 0], lw: 1 })}
      {[-1, 1].map((sd) => part(new THREE.CylinderGeometry(0.032, 0.032, 0.02, 28), pad, { p: [sd * 0.085, neckY - 0.045, 0.03], r: [0.3, 0, Math.PI / 2], lw: 1.1 }))}
    </group>
  );
}

/** a backpack (body space). worn: on the back, straps over the shoulders; else on its own (its back at z = 0, standing on y = 0) */
export function backpack(col = "#e0473c", worn = true, neckY = 0.69) {
  const m = mat(col, { gloss: 0.25, shin: 40, hi: 0.35, hatch: 0.25 }), d = mat(mul(col, 0.68), { gloss: 0.2 });
  const y = worn ? neckY - 0.22 : 0.12, z = worn ? -0.135 : 0.045;
  return (
    <group key={kk()}>
      {part(new RoundedBoxGeometry(0.2, 0.24, 0.09, 3, 0.03), m, { p: [0, y, z], lw: 1.3 })}
      {part(new RoundedBoxGeometry(0.15, 0.09, 0.04, 2, 0.015), d, { p: [0, y - 0.05, z - 0.055], lw: 1.1 })}
      {part(new THREE.TorusGeometry(0.03, 0.006, 8, 16, Math.PI), d, { p: [0, y + 0.12, z], lw: 0.8 })}
      {worn ? [-1, 1].map((sd) => part(new THREE.TorusGeometry(0.085, 0.009, 8, 20, Math.PI * 1.15), d, { p: [sd * 0.065, neckY - 0.13, -0.02], r: [0, -Math.PI / 2, 0], lw: 0.9 })) : null}
    </group>
  );
}
/** a zip-up track jacket, held or hanging from its collar (the collar at the origin, the jacket hanging down -y) */
export function jacketProp(col: string, acc = "#ffffff") {
  const m = mat(col, { gloss: 0.5, shin: 36, hi: 0.4 }), st = mat(acc, { gloss: 0.3 });
  return (
    <group key={kk()}>
      {part(new RoundedBoxGeometry(0.21, 0.27, 0.05, 3, 0.022), m, { p: [0, -0.15, 0], lw: 1.3 })}
      {[-1, 1].map((sd) => <React.Fragment key={kk()}>{tubePart(V(sd * 0.1, -0.035, 0), V(sd * 0.13, -0.28, 0.012), 0.027, 0.022, m, 1.1)}
        {tubePart(V(sd * 0.104, -0.04, 0.026), V(sd * 0.133, -0.27, 0.036), 0.006, 0.006, st, 0.6)}</React.Fragment>)}
      {tubePart(V(0, -0.025, 0.027), V(0, -0.28, 0.027), 0.004, 0.004, st, 0.5)}
      {part(new THREE.TorusGeometry(0.05, 0.014, 8, 20, Math.PI), m, { p: [0, -0.02, 0], r: [-Math.PI / 2, 0, 0], lw: 1 })}
    </group>
  );
}
/** a pen held in the fist (along the forearm, the tip down) */
export function penProp() {
  return (
    <group key={kk()}>
      {tubePart(V(0, 0.03, 0.012), V(0, -0.075, 0.03), 0.0055, 0.0055, mat("#2f6fd8", { gloss: 0.6 }), 0.8)}
      {tubePart(V(0, -0.075, 0.03), V(0, -0.09, 0.033), 0.0045, 0.0012, mat("#f4f1e8", { gloss: 0.3 }), 0.6)}
    </group>
  );
}

// ------------------------------------------------------------------ sheets
/** your presenter: hair, glasses, skin, clothes (overrides of the generic one in CAST4, paint2d.tsx). One look for the whole channel. */
export const PRESENTER_V2: Partial<C4> = {};
/** the cast used by every short */
export const CAST3: C4[] = CAST4.map((c) => (c.key === "presenter" ? { ...c, ...PRESENTER_V2 } : c));
const MODEL_H = -(CY - B.H / 2) / 1000;
/** a character whose feet land at screen (x, y) (1080x1920 px) and whose model is px pixels tall */
export type Item = { s: C4; sit?: boolean | "kneel"; headK?: number; expr?: FaceExpr; x: number; y: number; px: number; potato: boolean; rotY?: number; ground?: boolean;
  /** channel art: a full pose instead of the sheet's one; or a prop instead of the character (tilt: its rotation) */
  pose?: Pose; node?: React.ReactNode; tilt?: V3 };
const place = (it: Item) => { const d = (F * MODEL_H) / it.px; return V(((it.x - 540) * d) / F, (-(it.y - 960) * d) / F, -d); };
const contactTex = (() => {
  let t: THREE.CanvasTexture | null = null;
  return () => {
    if (t) return t;
    const { c, g } = cv(256, 128, "rgba(0,0,0,0)"); g.clearRect(0, 0, 256, 128);
    const gr = g.createRadialGradient(128, 64, 4, 128, 64, 120); gr.addColorStop(0, "rgba(40,24,70,0.55)"); gr.addColorStop(1, "rgba(40,24,70,0)");
    g.setTransform(1, 0, 0, 0.5, 0, 32); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    t = texOf(c); return t;
  };
})();

const Scene: React.FC<{ items: Item[] }> = ({ items }) => {
  const tgt = useMemo(() => new THREE.Object3D(), []);
  KEY = 0;
  const P = items.map(place), dir = V(-0.45, 0.62, 0.72).normalize();
  // the ground: a plane through the feet of the nearest and the farthest rows
  const iN = P.reduce((b, p, i) => (p.z > P[b].z ? i : b), 0), iF = P.reduce((b, p, i) => (p.z < P[b].z ? i : b), 0);
  const beta = Math.abs(P[iN].z - P[iF].z) < 1e-3 ? 0 : Math.atan((P[iF].y - P[iN].y) / (P[iN].z - P[iF].z));
  const center = P.reduce((a, p, i) => a.add(p.clone().add(V(0, MODEL_H * 0.5 * items[i].s.h, 0))), V(0, 0, 0)).multiplyScalar(1 / P.length);
  const ext = Math.max(...P.map((p) => p.distanceTo(center))) + MODEL_H * 1.1;
  const chars = useMemo(() => items.map((it, i) => (
    <group key={i} position={arr(P[i])}>
      {it.ground !== false && <mesh position={[0.02, 0.002, 0.01]} rotation={[-Math.PI / 2 + beta, 0, 0]}><planeGeometry args={[0.42 * it.s.h, 0.2 * it.s.h]} /><meshBasicMaterial map={contactTex()} transparent depthWrite={false} /></mesh>}
      {it.node ? <group rotation={it.tilt ?? [0, 0, 0]}>{it.node}</group> : <group scale={it.s.h} rotation={[0, it.rotY ?? 0, 0]}><CharRig b={buildChar(it.s, it.potato, it.sit)} headK={it.headK} pose={it.pose ?? (it.expr ? { ...pose2D(it.s), face: { e: it.expr } } : pose2D(it.s))} /></group>}
    </group>
  )), [items]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      <primitive object={tgt} position={arr(center)} />
      <directionalLight target={tgt} position={arr(center.clone().add(dir.clone().multiplyScalar(10)))} intensity={1} color="#ffffff" castShadow
        shadow-mapSize={[4096, 4096]} shadow-camera-left={-ext} shadow-camera-right={ext} shadow-camera-top={ext} shadow-camera-bottom={-ext}
        shadow-camera-near={0.5} shadow-camera-far={25} shadow-bias={-0.0004} shadow-normalBias={0.004} />
      {items.some((it) => it.ground !== false) && <mesh position={arr(P[iN])} rotation={[-Math.PI / 2 + beta, 0, 0]} receiveShadow>
        <planeGeometry args={[14, 14]} /><shadowMaterial color="#2a1846" opacity={0.3} transparent depthWrite={false} />
      </mesh>}
      {chars}
    </>
  );
};
const Label: React.FC<{ title: string; line?: string }> = ({ title, line }) => (
  <div style={{ position: "absolute", left: 40, right: 40, top: 46, background: "#fff7e8", border: "4px solid #241726", borderRadius: 22,
    padding: "20px 28px", fontFamily: LAB_FONT, color: "#241726", boxShadow: "0 8px 0 rgba(36,23,38,0.3)" }}>
    <div style={{ fontSize: 56, fontWeight: 900, letterSpacing: 1 }}>{title}</div>
    {line && <div style={{ fontSize: 26, fontWeight: 700, marginTop: 4 }}>{line}</div>}
  </div>
);
const Tag: React.FC<{ x: number; y: number; text: string }> = ({ x, y, text }) => (
  <div style={{ position: "absolute", left: x, top: y, transform: "translateX(-50%)", background: "#241726", color: "#fff7e8", borderRadius: 14,
    padding: "8px 18px", fontFamily: LAB_FONT, fontWeight: 900, fontSize: 30, letterSpacing: 1, whiteSpace: "nowrap" }}>{text}</div>
);
/** w: a wider canvas (x = 540 stays its centre, 1920 px high) */
export const Canvas3D: React.FC<{ items: Item[]; w?: number }> = ({ items, w = 1080 }) => (
  <AbsoluteFill>
    <ThreeCanvas width={w} height={1920} shadows flat gl={{ antialias: true, alpha: true }} camera={{ position: [0, 0, 0], rotation: [0, 0, 0], fov: FOV, near: 0.1, far: 60 }}>
      <Scene items={items} />
    </ThreeCanvas>
  </AbsoluteFill>
);

const LAYOUT: Record<string, { x: number; y: number; px: number }> = {
  ouvriere: { x: 360, y: 1430, px: 480 }, papi: { x: 735, y: 1430, px: 480 },
  copine: { x: 175, y: 1835, px: 620 }, presenter: { x: 545, y: 1835, px: 620 }, heros: { x: 910, y: 1835, px: 620 },
};
const ORDER = ["ouvriere", "papi", "copine", "presenter", "heros"];

export const Crayon3DSheet: React.FC<{ potato?: boolean; title?: string; line?: string }> = ({ potato = false, title, line }) => (
  <AbsoluteFill style={{ background: "#c9c2e0" }}>
    <Img src={staticFile("stylelab/bg_cite.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
    <Canvas3D items={ORDER.map((k) => ({ s: CAST3.find((c) => c.key === k)!, ...LAYOUT[k], potato }))} />
    <Label title={title ?? "3D · CRAYONNÉ"} line={line} />
  </AbsoluteFill>
);

/** the presenter's model sheet: full body (front, 3/4, back, seated) or 4 portraits (front, 3/4, profile, back) */
export const Presenter3DSheet: React.FC<{ mode: "body" | "bust" }> = ({ mode }) => {
  const s0 = CAST3.find((c) => c.key === "presenter")!, s: C4 = { ...s0, arms: [[14, 6], [14, 6]] };
  const { px, up } = bust(330), body = mode === "body";
  const two = (y: number, a: Partial<Item>, b: Partial<Item>): Item[] => [a, b].map((o, i) => ({ s, x: i ? 800 : 280, y: body ? y : y + up, px: body ? 740 : px, potato: false, ground: body, ...o }));
  return (
    <AbsoluteFill style={{ background: "#c9c2e0" }}>
      <Img src={staticFile("stylelab/bg_cite.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "blur(14px) brightness(1.05)", transform: "scale(1.06)" }} />
      <Band items={two(body ? 1010 : 660, { s: s0 }, { rotY: -0.62 })} top={200} bottom={1080} />
      <Band items={two(body ? 1850 : 1440, body ? { rotY: Math.PI } : { rotY: -Math.PI / 2 }, body ? { rotY: -0.62, sit: true, ground: false } : { rotY: Math.PI })} top={1090} bottom={1920} />
      <Label title="PRÉSENTATEUR" line="ton présentateur : même visage, coiffure et tenue dans chaque vidéo" />
    </AbsoluteFill>
  );
};
/** haircuts for the presenter: 3 of them side by side (front and 3/4), or one of them from 4 sides */
const CUT_INFO: Record<HairCut, [string, string]> = {
  curtain: ["A · RIDEAU", "raie au milieu, deux mèches qui encadrent le front"],
  flow: ["B · MI-LONG", "raie au milieu, lisses jusqu'à la mâchoire"],
  twoblock: ["C · COURT", "raie au milieu, dessus plus long, côtés courts"],
  surf: ["B2 · SURFEUR LÉGER", "le mi-long avec des vagues légères, pointes en bataille"],
  surf2: ["B3 · SURFEUR ONDULÉ", "plus de vagues et de volume, pointes qui rebiquent"],
  surf3: ["B4 · PETITE HOUPPETTE", "le B3, la raie soulevée en deux petits arrondis qui repartent en arrière"],
  fluffy2: ["FLUFFY ONDULÉ", "sans raie, volume, vagues souples, frange en mèches, pointes qui rebiquent"],
  fluffy: ["FLUFFY", "court et lisse, volume aéré, frange en mèches, côtés jusqu'aux oreilles"],
  surf4: ["B5 · HOUPPETTE MARQUÉE", "le B3, deux arrondis plus hauts, mèches balayées vers l'arrière"],
};
/** the presenter with another cut (and maybe another colour) */
const withCut = (cut: HairCut, hairC?: string): C4 => { const p = CAST3.find((c) => c.key === "presenter")!; return { ...p, hair: cut, hairC: hairC ?? p.hairC, arms: [[14, 6], [14, 6]] }; };
export const bust = (headPx: number) => { const px = headPx / (B.W / 1000 / MODEL_H); return { px, up: (CYW / MODEL_H) * px }; };
/** one band of the sheet: its own canvas, clipped to [top, bottom] so the bodies never run into the next row */
const Band: React.FC<{ items: Item[]; top: number; bottom: number }> = ({ items, top, bottom }) => (
  <AbsoluteFill style={{ clipPath: `inset(${top}px 0 ${1920 - bottom}px 0)` }}><Canvas3D items={items} /></AbsoluteFill>
);
export const HairCompare: React.FC<{ cuts?: HairCut[]; tags?: string[]; title?: string; line?: string }> = ({ cuts = HAIRCUTS, tags, title = "NOUVELLE COUPE ?", line = "3 modèles, raie au milieu, cheveux lisses · face et 3/4" }) => {
  const { px, up } = bust(300);
  const row = (y: number, rotY: number) => cuts.map((cut, k) => ({ s: withCut(cut), x: 180 + k * 360, y: y + up, px, potato: false, rotY, ground: false }));
  return (
    <AbsoluteFill style={{ background: "#c9c2e0" }}>
      <Img src={staticFile("stylelab/bg_cite.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "blur(14px) brightness(1.05)", transform: "scale(1.06)" }} />
      <Band items={row(590, 0)} top={240} bottom={1010} />
      <Band items={row(1330, -0.62)} top={1020} bottom={1800} />
      <Label title={title} line={line} />
      {cuts.map((cut, k) => <Tag key={cut} x={180 + k * 360} y={1830} text={tags?.[k] ?? CUT_INFO[cut][0]} />)}
    </AbsoluteFill>
  );
};
export const HairSheet: React.FC<{ cut: HairCut; hairC?: string; title?: string; expr?: C4["expr"] }> = ({ cut, hairC, title, expr }) => {
  const { px, up } = bust(330), s0 = withCut(cut, hairC), s: C4 = expr ? { ...s0, expr } : s0;
  const two = (y: number, a: number, b: number) => [[270, a], [800, b]].map(([x, rotY]) => ({ s, x, y: y + up, px, potato: false, rotY, ground: false }));
  return (
    <AbsoluteFill style={{ background: "#c9c2e0" }}>
      <Img src={staticFile("stylelab/bg_cite.jpg")} style={{ width: 1080, height: 1920, objectFit: "cover", filter: "blur(14px) brightness(1.05)", transform: "scale(1.06)" }} />
      <Band items={two(660, 0, -0.62)} top={300} bottom={1090} />
      <Band items={two(1440, -Math.PI / 2, Math.PI)} top={1100} bottom={1900} />
      <Label title={title ?? CUT_INFO[cut][0]} line={CUT_INFO[cut][1]} />
      <Tag x={540} y={1100} text="FACE · 3/4 · PROFIL · DOS" />
    </AbsoluteFill>
  );
};
/** building blocks shared with the shorts (props drawn with the characters' own materials and outline) */
export { mat as crayonMat, part as crayonPart, ball as crayonBall, tubePart as crayonTube, armQ, CYW };
export type CrayonArm = Arm;
