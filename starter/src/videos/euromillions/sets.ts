// The sets of the EuroMillions short, built once (story.ts gives their places): the FDJ (street, shop front, lobby, the van),
// the studio backdrop (the paused film), the bedroom (the phone), the black stage, your dining room, Florida, the office, the
// English street with its bin lorry, the villa, the cars, the party. The moving parts are returned in `Sets` for world.ts.
import * as THREE from "three";
import { toCreasedNormals } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { lam } from "../golfcrayon/build";
import { ctex, rng, facadeHD, planksHD } from "../golfcrayon/paint";
import { NOINK } from "../golfcrayon/ink";
import { untone, twoTone } from "../golfcrayon/shade";
import { V3, FW, FDJ, STUDIO, BED, STAGE, HOME, FLO, OFFICE, UK, VILLA, CARS, PARTY, at, DX, DOOR, SHOP, CURB, ROAD, LOBBY, DESK, DRAWER, VAN, BACK, BACK_W, BACK_H, BEDK, PHONE, RCV } from "./story";

export type Sets = {
  doorL: THREE.Group; doorR: THREE.Group; van: THREE.Group; vanDoor: THREE.Group; wheels: THREE.Object3D[];
  drawer: THREE.Group; lockKey: THREE.Group;
  backMat: THREE.ShaderMaterial; film1: THREE.WebGLRenderTarget; film2: THREE.WebGLRenderTarget; studioTex: THREE.Texture;
  phone: THREE.Group; phoneMat: THREE.ShaderMaterial; lamp: THREE.PointLight; phoneLight: THREE.PointLight;
  spot: THREE.SpotLight; beam: THREE.Mesh; flashes: THREE.Mesh[]; flashLight: THREE.PointLight;
  homeLamp: THREE.PointLight; homeDoor: THREE.Group; lunch: THREE.Group; jars: THREE.Group;
  pages: THREE.Mesh[]; calendar: THREE.Group; deskDrawer: THREE.Group; officeLight: THREE.PointLight;
  truck: THREE.Group; disco: THREE.Group; partyLights: THREE.PointLight[]; water: THREE.MeshBasicMaterial; sunGlow: THREE.Mesh;
  lobbyLights: THREE.PointLight[];
  /** the opening's fireworks (streaks) and confetti (little cards), posed per frame in world.ts */
  sparks: THREE.InstancedMesh; confetti: THREE.InstancedMesh;
  /** the refuse lorry's bin lift (pivot frame) and its amber beacons */
  lift: THREE.Group; beacons: THREE.MeshBasicMaterial[];
  /** the three luxury cars of shot 302 (procedural; replaced by the McLaren 720S model when its file is in public/, see useCarModel) */
  cars: THREE.Group[];
};
/** the two chairs at the agent's desk: their distance from its middle; their seat top */
export const SEAT_DZ = 0.5, SEAT_H = 0.54;
export const basic = (c: string | THREE.Color, o: THREE.MeshBasicMaterialParameters = {}) => new THREE.MeshBasicMaterial({ color: c, ...o });
const col = (key: string, c: string) => lam("em_" + key, () => ({ color: c }));
const tex = (key: string, t: () => THREE.Texture) => lam("emt_" + key, () => ({ map: t() }));
const add = (R: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material | THREE.Material[], p: V3, rot: V3 = [0, 0, 0], cast = true) => {
  const o = new THREE.Mesh(geo, m); o.position.set(...p); o.rotation.set(...rot); o.castShadow = cast; o.receiveShadow = true; R.add(o); return o;
};
const BOX = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
/** a box standing on y (its base at p[1]) */
const block = (R: THREE.Object3D, w: number, h: number, d: number, m: THREE.Material | THREE.Material[], p: V3, yaw = 0, cast = true) => add(R, BOX(w, h, d), m, [p[0], p[1] + h / 2, p[2]], [0, yaw, 0], cast);
const cyl = (R: THREE.Object3D, r0: number, r1: number, h: number, m: THREE.Material, p: V3, seg = 24) => add(R, new THREE.CylinderGeometry(r1, r0, h, seg), m, [p[0], p[1] + h / 2, p[2]]);
const PL = (w: number, h: number) => new THREE.PlaneGeometry(w, h);
/** a flat painted card (signs, posters, frames): no ink, lit by the world */
const card = (R: THREE.Object3D, t: THREE.Texture, w: number, h: number, p: V3, yaw: number, basicM = false, o: THREE.MeshBasicMaterialParameters = {}, rx = 0) => {
  const m = basicM ? new THREE.MeshBasicMaterial({ map: t, ...o }) : lam("emcard" + t.uuid, () => ({ map: t, ...o }));
  const c = add(R, PL(w, h), m, p, [rx, yaw, 0], false); c.layers.set(NOINK); return c;
};
// ---------------- small props for the detail pass (author, 2026-12-18: « plus de détails dans les décors »)
const clockTex = () => ctex("em_clock", 256, 256, (g) => {
  g.clearRect(0, 0, 256, 256); g.fillStyle = "#fbfaf6"; g.beginPath(); g.arc(128, 128, 118, 0, Math.PI * 2); g.fill(); g.lineWidth = 14; g.strokeStyle = "#2a2a32"; g.stroke();
  g.fillStyle = "#2a2a32"; for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6; g.save(); g.translate(128 + Math.sin(a) * 92, 128 - Math.cos(a) * 92); g.rotate(a); g.fillRect(-4, -10, 8, i % 3 ? 14 : 24); g.restore(); }
  const hand = (a: number, l: number, w: number) => { g.save(); g.translate(128, 128); g.rotate(a); g.fillRect(-w / 2, -l, w, l + 12); g.restore(); };
  hand(-Math.PI / 3, 52, 11); hand(Math.PI / 3, 82, 7); g.fillStyle = "#c9362c"; g.beginPath(); g.arc(128, 128, 9, 0, Math.PI * 2); g.fill();
});
const clock = (R: THREE.Object3D, p: V3, yaw: number, r = 0.2) => card(R, clockTex(), 2 * r, 2 * r, p, yaw, false, { transparent: true });
/** framed pictures: 0 abstract shapes, 1 a rising chart, 2 a sea view */
const artTex = (key: string, kind: number) => ctex("em_art" + key, 384, 512, (g, r) => {
  if (kind === 0) {
    g.fillStyle = "#f4ecdc"; g.fillRect(0, 0, 384, 512); const c = ["#e0392c", "#2a5ac8", "#f2c230", "#2bb3a0", "#241726"];
    for (let i = 0; i < 7; i++) { g.fillStyle = c[i % 5]; if (i % 2) { g.beginPath(); g.arc(60 + r() * 264, 60 + r() * 392, 30 + r() * 60, 0, Math.PI * 2); g.fill(); } else g.fillRect(r() * 250, r() * 380, 60 + r() * 120, 40 + r() * 120); }
  } else if (kind === 1) {
    g.fillStyle = "#ffffff"; g.fillRect(0, 0, 384, 512); g.fillStyle = "#2a5ac8"; g.font = "900 46px Arial"; g.textAlign = "center"; g.fillText("OBJECTIFS", 192, 70, 340);
    g.strokeStyle = "#241726"; g.lineWidth = 6; g.beginPath(); g.moveTo(50, 110); g.lineTo(50, 460); g.lineTo(350, 460); g.stroke();
    for (let i = 0; i < 5; i++) { g.fillStyle = ["#2bb3a0", "#f2c230", "#2a5ac8", "#e0392c", "#2bb3a0"][i]; const h = 60 + i * 60 + r() * 30; g.fillRect(70 + i * 56, 455 - h, 40, h); }
    g.strokeStyle = "#e0392c"; g.lineWidth = 9; g.beginPath(); g.moveTo(70, 400); g.lineTo(180, 330); g.lineTo(240, 350); g.lineTo(340, 140); g.stroke();
  } else {
    const s = g.createLinearGradient(0, 0, 0, 300); s.addColorStop(0, "#5ea0e0"); s.addColorStop(1, "#cfe6f6"); g.fillStyle = s; g.fillRect(0, 0, 384, 300);
    g.fillStyle = "#f2c230"; g.beginPath(); g.arc(280, 120, 40, 0, Math.PI * 2); g.fill(); g.fillStyle = "#2a6ab0"; g.fillRect(0, 300, 384, 120); g.fillStyle = "#e8d6b0"; g.fillRect(0, 420, 384, 92);
    g.fillStyle = "#ffffff"; g.beginPath(); g.moveTo(120, 300); g.lineTo(165, 210); g.lineTo(165, 300); g.closePath(); g.fill(); g.fillStyle = "#7a4a2a"; g.fillRect(100, 300, 90, 14);
  }
});
/** a framed picture hung at p (its middle), facing yaw */
const framed = (R: THREE.Object3D, t: THREE.Texture, w: number, h: number, p: V3, yaw: number, fc = "#2a2a32") => {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.y = yaw; R.add(g);
  block(g, w + 0.08, h + 0.08, 0.03, col("frame" + fc.slice(1), fc), [0, -(h + 0.08) / 2, 0.015]); card(g, t, w, h, [0, 0, 0.032], 0); return g;
};
const plant = (R: THREE.Object3D, p: V3, s = 1, pot = "#e8e0d0") => {
  cyl(R, 0.2 * s, 0.24 * s, 0.4 * s, col("pot" + pot.slice(1), pot), p);
  for (let k = 0; k < 5; k++) add(R, new THREE.SphereGeometry(0.22 * s, 14, 10), col("leaf", "#3f8a4a"), [p[0] + Math.cos(k * 1.3) * 0.15 * s, p[1] + 0.6 * s + (k % 2) * 0.25 * s, p[2] + Math.sin(k * 1.3) * 0.15 * s]);
};
const BOOKC = ["#c9362c", "#2a5ac8", "#2f6a4a", "#f2c230", "#7a4a8a", "#e8e0d0"];
/** a wall shelf of books: p its middle on the shelf top, the books along its local x */
const books = (R: THREE.Object3D, p: V3, yaw: number, w: number, seed = 1) => {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.y = yaw; R.add(g); const r = rng(seed);
  block(g, w, 0.03, 0.26, col("shelf", "#8a6a4a"), [0, -0.03, 0]);
  for (let x = -w / 2 + 0.03; x < w / 2 - 0.08;) { const bw = 0.03 + r() * 0.04, bh = 0.17 + r() * 0.1, k = Math.floor(r() * 6); block(g, bw, bh, 0.18 + r() * 0.04, col("book" + k, BOOKC[k]), [x + bw / 2, 0, 0]); x += bw + 0.004; }
  return g;
};
const ceilTex = () => ctex("em_ceilGrid", 512, 512, (g) => { g.fillStyle = "#eef0f2"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#c4c9d2"; g.lineWidth = 7; for (const v of [0, 256, 512]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 512); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(512, v); g.stroke(); } });

/** a floor or ceiling: a plane at height y, a texture laid in metres */
/** the origin of the set being built: floor() and wallP() take coordinates relative to it */
let ORG: V3 = [0, 0, 0];
const floor = (R: THREE.Object3D, key: string, t: () => THREE.Texture, x0: number, x1: number, z0: number, z1: number, y: number, tw: number, up = true) => {
  x0 += ORG[0]; x1 += ORG[0]; z0 += ORG[2]; z1 += ORG[2];
  const m = lam("emf_" + key + (x1 - x0).toFixed(2) + (z1 - z0).toFixed(2), () => { const q = t().clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set((x1 - x0) / tw, (z1 - z0) / tw); q.needsUpdate = true; return { map: q }; });
  return add(R, PL(x1 - x0, z1 - z0), m, [(x0 + x1) / 2, y, (z0 + z1) / 2], [up ? -Math.PI / 2 : Math.PI / 2, 0, 0], false);
};
/** a wall plane from (x0, z0) to (x1, z1), facing left of the direction of travel, textured in metres */
const wallP = (R: THREE.Object3D, key: string, t: () => THREE.Texture, a: [number, number], b: [number, number], y0: number, h: number, tw: number, th = tw) => {
  a = [a[0] + ORG[0], a[1] + ORG[2]]; b = [b[0] + ORG[0], b[1] + ORG[2]];
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = lam("emw_" + key + L.toFixed(2) + h.toFixed(2), () => { const q = t().clone(); q.wrapS = q.wrapT = THREE.RepeatWrapping; q.repeat.set(L / tw, h / th); q.needsUpdate = true; return { map: q }; });
  return add(R, PL(L, h), m, [(a[0] + b[0]) / 2, y0 + h / 2, (a[1] + b[1]) / 2], [0, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), 0], false);
};

// ---------------- painted textures
const hatch = (g: CanvasRenderingContext2D, r: () => number, w: number, h: number, n: number, cols: string[], l0 = 14, l1 = 50, lw = 3) => {
  g.lineCap = "round";
  for (let i = 0; i < n; i++) { const x = r() * w, y = r() * h, l = l0 + r() * (l1 - l0); g.strokeStyle = cols[i % cols.length]; g.lineWidth = lw * (0.5 + r()); g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.7); g.stroke(); }
};
const plainTex = (key: string, c: string, a = 0.12, b = 0.12) => ctex("em_plain" + key, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); hatch(g, r, 512, 512, 900, [`rgba(255,255,255,${a})`, `rgba(30,20,50,${b})`], 8, 30, 3); });
const slabTex = () => ctex("em_slab", 1024, 1024, (g, r) => {
  g.fillStyle = "#c9c4bb"; g.fillRect(0, 0, 1024, 1024);
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { g.fillStyle = ["#cfcac1", "#c3bdb3", "#d4d0c8", "#bfb9af"][(i + j * 3 + Math.floor(r() * 2)) % 4]; g.fillRect(i * 256 + 3, j * 256 + 3, 250, 250); }
  hatch(g, r, 1024, 1024, 1400, ["rgba(255,255,255,0.14)", "rgba(60,50,60,0.12)"], 8, 30, 3);
  g.fillStyle = "rgba(70,60,70,0.25)"; for (let k = 0; k < 40; k++) { g.beginPath(); g.arc(r() * 1024, r() * 1024, 2 + r() * 5, 0, 7); g.fill(); }
});
const asphaltTex = () => ctex("em_asphalt", 1024, 1024, (g, r) => {
  g.fillStyle = "#55555e"; g.fillRect(0, 0, 1024, 1024);
  hatch(g, r, 1024, 1024, 2400, ["rgba(255,255,255,0.08)", "rgba(10,10,20,0.16)", "rgba(120,110,100,0.12)"], 6, 22, 3);
  for (let k = 0; k < 600; k++) { g.fillStyle = r() < 0.5 ? "rgba(200,195,190,0.3)" : "rgba(20,20,26,0.3)"; g.fillRect(r() * 1024, r() * 1024, 3, 3); }
});
const tileTex = (key: string, a: string, b: string, n = 4) => ctex("em_tile" + key, 1024, 1024, (g, r) => {
  const s = 1024 / n; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { g.fillStyle = (i + j) % 2 ? a : b; g.fillRect(i * s, j * s, s, s); }
  g.strokeStyle = "rgba(90,90,110,0.5)"; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  hatch(g, r, 1024, 1024, 700, ["rgba(255,255,255,0.12)", "rgba(40,40,60,0.07)"], 8, 30, 3);
});
const carpetTex = (key: string, c: string) => ctex("em_carpet" + key, 512, 512, (g, r) => { g.fillStyle = c; g.fillRect(0, 0, 512, 512); for (let k = 0; k < 5000; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.07)" : "rgba(0,0,20,0.09)"; g.fillRect(r() * 512, r() * 512, 2, 2); } g.strokeStyle = "rgba(0,0,30,0.12)"; g.lineWidth = 3; g.strokeRect(0, 0, 512, 512); });
const brickTex = (key: string, c0: string, mortar = "#d9c8b0") => ctex("em_brick" + key, 1024, 1024, (g, r) => {
  g.fillStyle = mortar; g.fillRect(0, 0, 1024, 1024); const bw = 128, bh = 44;
  for (let y = 0, row = 0; y < 1024; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < 1024; x += bw) { const c = new THREE.Color(c0).offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.1, (r() - 0.5) * 0.1); g.fillStyle = "#" + c.getHexString(); g.fillRect(x + 3, y + 3, bw - 6, bh - 6); }
  hatch(g, r, 1024, 1024, 900, ["rgba(255,230,200,0.1)", "rgba(40,20,20,0.12)"], 8, 30, 3);
});
const woodTex = (key: string, c: string) => ctex("em_wood" + key, 512, 512, (g, r) => {
  g.fillStyle = c; g.fillRect(0, 0, 512, 512); g.lineWidth = 2;
  for (let i = 0; i < 70; i++) { const y = r() * 512; g.strokeStyle = r() < 0.5 ? "rgba(60,30,10,0.18)" : "rgba(255,230,190,0.13)"; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(170, y + (r() - 0.5) * 20, 340, y + (r() - 0.5) * 20, 512, y + (r() - 0.5) * 10); g.stroke(); }
});
const textTex = (key: string, w: number, h: number, bg: string, lines: [string, number, string, number][], border?: string) => ctex("em_txt" + key, w, h, (g) => {
  g.fillStyle = bg; g.fillRect(0, 0, w, h); if (border) { g.strokeStyle = border; g.lineWidth = Math.round(h * 0.05); g.strokeRect(g.lineWidth / 2, g.lineWidth / 2, w - g.lineWidth, h - g.lineWidth); }
  g.textAlign = "center"; g.textBaseline = "middle";
  for (const [s, y, c, size] of lines) { g.fillStyle = c; g.font = `900 ${size}px "Luckiest Guy", "Arial Black", Arial, sans-serif`; g.fillText(s, w / 2, y * h, w * 0.92); }
});
/** the giant cheques: « 100 000 000 € » etc. (also used by rigs.tsx) */
export const chequeTex = (amount: string, name = "") => ctex("em_cheque" + amount + name, 1024, 480, (g, r) => {
  g.fillStyle = "#fbf6e6"; g.fillRect(0, 0, 1024, 480); hatch(g, r, 1024, 480, 300, ["rgba(240,200,120,0.18)", "rgba(80,120,200,0.08)"], 8, 40, 3);
  g.fillStyle = "#2a5ac8"; g.fillRect(0, 0, 1024, 92); g.fillStyle = "#f2c230"; g.fillRect(0, 92, 1024, 14);
  g.fillStyle = "#ffffff"; g.font = '900 58px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText("CHÈQUE", 36, 50);
  for (let k = 0; k < 5; k++) { const x = 760 + k * 50, y = 48; g.fillStyle = "#f2c230"; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? 9 : 21; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
  g.fillStyle = "#3a3a4a"; g.font = '600 34px Arial, sans-serif'; g.fillText("Payez à l'ordre de :", 40, 160); g.strokeStyle = "rgba(60,60,80,0.5)"; g.lineWidth = 3; g.beginPath(); g.moveTo(360, 176); g.lineTo(980, 176); g.stroke();
  if (name) { g.fillStyle = "#2a2a3a"; g.font = 'italic 700 42px Georgia, serif'; g.fillText(name, 380, 156); }
  g.fillStyle = "#ffffff"; g.strokeStyle = "#2a5ac8"; g.lineWidth = 8; g.beginPath(); g.roundRect(40, 220, 944, 170, 26); g.fill(); g.stroke();
  g.fillStyle = "#16224a"; g.font = '900 120px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.fillText(amount, 512, 312, 900);
  g.strokeStyle = "rgba(60,60,80,0.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(640, 440); g.bezierCurveTo(700, 400, 740, 470, 800, 430); g.bezierCurveTo(840, 410, 860, 450, 940, 420); g.stroke();
});
const posterTex = (key: string, bg: string, title: string, sub: string, fg = "#ffffff", stars = true) => ctex("em_poster" + key, 600, 860, (g, r) => {
  const s = g.createLinearGradient(0, 0, 0, 860); s.addColorStop(0, bg); s.addColorStop(1, new THREE.Color(bg).multiplyScalar(0.6).getStyle()); g.fillStyle = s; g.fillRect(0, 0, 600, 860);
  if (stars) for (let k = 0; k < 14; k++) { const x = r() * 600, y = 80 + r() * 700, rr = 12 + r() * 26; g.fillStyle = `rgba(255,220,80,${0.5 + r() * 0.5})`; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? rr * 0.42 : rr; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = fg; g.strokeStyle = "#241726"; g.lineWidth = 14; g.font = '900 110px "Luckiest Guy", "Arial Black", Arial, sans-serif';
  g.strokeText(title, 300, 360, 560); g.fillText(title, 300, 360, 560); g.font = '900 56px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.lineWidth = 9; g.strokeText(sub, 300, 520, 540); g.fillText(sub, 300, 520, 540);
  g.strokeStyle = "#241726"; g.lineWidth = 16; g.strokeRect(8, 8, 584, 844);
});
/** a window seen from inside: a painted view (day street, night sky, city) */
const viewTex = (key: string, draw: (g: CanvasRenderingContext2D, r: () => number) => void) => ctex("em_view" + key, 768, 768, draw);

// ---------------- the film on the studio backdrop: the paused picture, an old-TV look
const BACK_FS = `uniform sampler2D uMap; uniform float uT, uFx, uIcon, uSeed; varying vec2 vUv;
  float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed) * 43758.5453); }
  void main(){
    vec2 uv = vUv;
    // the roll: the picture slides up once and wraps (a dark bar between the two copies), then settles with a little bounce
    float roll = uT < 0.0 ? 0.0 : uT < 0.34 ? pow(uT / 0.34, 1.6) : 1.0 + 0.012 * sin((uT - 0.34) * 26.0) * exp(-(uT - 0.34) * 9.0);
    float y = fract(uv.y - roll * uFx);
    float bar = uFx * (uT > 0.0 && uT < 0.42 ? 1.0 : 0.0) * (smoothstep(0.0, 0.012, y) * smoothstep(1.0, 0.988, y));
    vec2 q = vec2(uv.x + uFx * 0.004 * sin(uv.y * 60.0 + uT * 40.0) * smoothstep(0.6, 0.0, uT), y);
    vec3 c = texture2D(uMap, q).rgb;
    if (uT > 0.0 && uT < 0.42) c *= mix(1.0, bar, uFx);
    // a band of snow that travels down, light grain, scan lines, a touch of desaturation and a soft vignette
    float band = uFx * smoothstep(0.06, 0.0, abs(uv.y - fract(0.85 - uT * 0.55))) * (0.55 + 0.45 * step(0.5, h(floor(uv * vec2(180.0, 320.0)) + floor(uT * 24.0))));
    float n = h(floor(uv * vec2(540.0, 960.0)) + floor(uT * 24.0) * 7.0) - 0.5;
    c = mix(c, vec3(dot(c, vec3(0.3, 0.55, 0.15))), 0.22 * uFx);
    c *= 1.0 - uFx * 0.09 * (0.5 + 0.5 * sin(uv.y * 960.0 * 3.14159));
    c += uFx * (0.05 * n + band * 0.5);
    vec2 v = uv - 0.5; c *= 1.0 - uFx * 0.35 * smoothstep(0.18, 0.62, dot(v, v) * 1.7);
    // the pause sign, top left: two white bars with a dark edge
    vec2 p = (uv - vec2(0.115, 0.895)) * vec2(9.0 / 16.0, 1.0) * 26.0;
    float b1 = step(abs(p.x + 0.42), 0.22) * step(abs(p.y), 0.72), b2 = step(abs(p.x - 0.42), 0.22) * step(abs(p.y), 0.72);
    float e1 = step(abs(p.x + 0.42), 0.32) * step(abs(p.y), 0.82), e2 = step(abs(p.x - 0.42), 0.32) * step(abs(p.y), 0.82);
    c = mix(c, vec3(0.03, 0.02, 0.05), uIcon * max(e1, e2) * 0.8); c = mix(c, vec3(1.6), uIcon * max(b1, b2));
    gl_FragColor = vec4(c, 1.0);
  }`;
const VS = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
/** the phone's screen: the studio film (or the start of the zoom), the app's buttons on the right, the bookmark that fills */
const PHONE_FS = `uniform sampler2D uMap, uUI; uniform float uSave, uUIon, uOn; varying vec2 vUv;
  void main(){
    vec3 c = texture2D(uMap, vUv).rgb * 0.97;
    vec4 ui = texture2D(uUI, vUv);
    vec2 p = (vUv - vec2(0.885, 0.49)) * vec2(9.0, 16.0) * 1.0; // the bookmark: a ribbon, empty then filled with yellow
    float rib = step(abs(p.x), 0.32) * step(abs(p.y), 0.42) * (1.0 - step(p.y, -0.42 + 0.2 * (1.0 - abs(p.x) / 0.32)));
    float edge = rib * (1.0 - step(abs(p.x), 0.22) * step(abs(p.y + 0.05), 0.3) * (1.0 - step(p.y + 0.05, -0.3 + 0.15 * (1.0 - abs(p.x) / 0.22))));
    c = mix(c, ui.rgb * 1.25, ui.a * uUIon);
    c = mix(c, vec3(1.5), uUIon * edge); c = mix(c, vec3(2.2, 1.7, 0.25), uUIon * uSave * rib);
    gl_FragColor = vec4(c * uOn, 1.0);
  }`;
const uiTex = () => ctex("em_phoneUI", 540, 960, (g) => {
  g.clearRect(0, 0, 540, 960);
  const icon = (y: number, draw: () => void) => { g.save(); g.translate(478, y); g.fillStyle = "rgba(255,255,255,0.95)"; g.strokeStyle = "rgba(20,10,30,0.6)"; g.lineWidth = 4; draw(); g.restore(); };
  icon(300, () => { g.beginPath(); g.moveTo(0, 22); g.bezierCurveTo(-40, -6, -22, -34, 0, -14); g.bezierCurveTo(22, -34, 40, -6, 0, 22); g.fill(); g.stroke(); }); // heart
  icon(390, () => { g.beginPath(); g.ellipse(0, 0, 28, 22, 0, 0, 7); g.fill(); g.stroke(); g.beginPath(); g.moveTo(-10, 18); g.lineTo(-20, 34); g.lineTo(4, 20); g.fill(); }); // comment
  icon(580, () => { g.beginPath(); g.moveTo(-24, 10); g.lineTo(18, -18); g.lineTo(18, -4); g.lineTo(28, -4); g.lineTo(28, 24); g.lineTo(18, 24); g.lineTo(18, 34); g.closePath(); g.fill(); g.stroke(); }); // share
  g.fillStyle = "rgba(255,255,255,0.95)"; g.font = "700 26px Arial, sans-serif"; g.textAlign = "left"; g.fillText("@tachaine", 28, 880);
  g.fillStyle = "rgba(255,255,255,0.8)"; g.font = "500 22px Arial, sans-serif"; g.fillText("Pourquoi gagner à l'EuroMillions…", 28, 916);
});
const studioWallTex = () => ctex("em_studioWall", 540, 960, (g, r) => {
  const s = g.createLinearGradient(0, 0, 0, 960); s.addColorStop(0, "#2a5ac8"); s.addColorStop(1, "#7a3ac8"); g.fillStyle = s; g.fillRect(0, 0, 540, 960);
  for (let k = 0; k < 26; k++) { g.fillStyle = `rgba(255,${200 + r() * 55},${120 + r() * 100},${0.15 + r() * 0.25})`; g.beginPath(); g.arc(r() * 540, r() * 960, 20 + r() * 60, 0, 7); g.fill(); }
});

// ---------------- the FDJ: street, shop front, lobby, the van
const buildFDJ = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = FDJ;
  const O = (x: number, y: number, z: number): V3 => at(FDJ, x, y, z);
  // ground: pavement, curb, road (12 cm lower), the far pavement
  floor(R, "slab", slabTex, -60, 60, 0, CURB, 0, 2.2);
  floor(R, "asphalt", asphaltTex, -80, 80, CURB, ROAD, -0.12, 6);
  floor(R, "slab2", slabTex, -60, 60, ROAD, ROAD + 3.6, 0, 2.2);
  block(R, 120, 0.12, 0.24, col("curb", "#b9b4ac"), O(0, -0.12, CURB - 0.12));
  block(R, 120, 0.12, 0.24, col("curb", "#b9b4ac"), O(0, -0.12, ROAD + 0.12));
  for (let x = -60; x < 60; x += 4.5) add(R, PL(2.2, 0.14), basic("#e9e6dc"), O(x, -0.115, (CURB + ROAD) / 2), [-Math.PI / 2, 0, 0], false).layers.set(NOINK);
  // the FDJ: shop front of glass, mullions, the doors, the fascia with the sign; two floors of flats above; neighbours
  const glass = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.62, 0.8, 0.95), transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const frameM = col("frame", "#2a3350"), chrome = col("chrome", "#c8ced8");
  const mull = [SHOP.x0, -7.9, -6.3, DOOR.x0, DOOR.x1, -1.6, 0.0, 1.75, SHOP.x1];
  for (const x of mull) block(R, 0.1, SHOP.h, 0.14, frameM, O(x, 0, 0));
  block(R, SHOP.x1 - SHOP.x0, 0.1, 0.14, frameM, O((SHOP.x0 + SHOP.x1) / 2, DOOR.h, 0));
  for (let i = 0; i < mull.length - 1; i++) {
    const a = mull[i], b = mull[i + 1]; if (a === DOOR.x0) continue;
    block(R, b - a, 0.32, 0.16, col("plinth", "#1f2742"), O((a + b) / 2, 0, 0));
    const g = add(R, PL(b - a - 0.1, DOOR.h - 0.34), glass, O((a + b) / 2, 0.32 + (DOOR.h - 0.34) / 2, 0.01), [0, 0, 0], false); g.layers.set(NOINK); g.renderOrder = 3;
  }
  { const g = add(R, PL(DOOR.x1 - DOOR.x0, SHOP.h - DOOR.h - 0.1), glass, O(DX, DOOR.h + 0.05 + (SHOP.h - DOOR.h - 0.1) / 2, 0.01), [0, 0, 0], false); g.layers.set(NOINK); g.renderOrder = 3; }
  const leaf = (hx: number, dir: number) => {
    const L = new THREE.Group(); L.position.set(...O(hx, 0, 0.02)); R.add(L); const w = (DOOR.x1 - DOOR.x0) / 2 - 0.02;
    block(L, 0.07, DOOR.h - 0.02, 0.06, frameM, [dir * 0.035, 0, 0]); block(L, 0.07, DOOR.h - 0.02, 0.06, frameM, [dir * (w - 0.035), 0, 0]);
    block(L, w, 0.1, 0.06, frameM, [dir * w / 2, 0, 0]); block(L, w, 0.07, 0.06, frameM, [dir * w / 2, DOOR.h - 0.09, 0]);
    const gl = add(L, PL(w - 0.14, DOOR.h - 0.2), glass, [dir * w / 2, DOOR.h / 2, 0], [0, 0, 0], false); gl.layers.set(NOINK); gl.renderOrder = 3;
    add(L, new THREE.CylinderGeometry(0.018, 0.018, 0.9, 12), chrome, [dir * (w - 0.16), 1.05, 0.07]); add(L, new THREE.CylinderGeometry(0.018, 0.018, 0.9, 12), chrome, [dir * (w - 0.16), 1.05, -0.07]);
    const st = add(L, PL(0.36, 0.13), basic("#f2c230"), [dir * w / 2, 1.02, 0.033], [0, 0, 0], false); st.layers.set(NOINK); // the « POUSSEZ » sticker
    (st.material as THREE.MeshBasicMaterial).map = textTex("pousse", 256, 96, "#f2c230", [["POUSSEZ", 0.55, "#1f2742", 60]]);
    return L;
  };
  S.doorL = leaf(DOOR.x0, 1); S.doorR = leaf(DOOR.x1, -1);
  // the fascia: navy band with the name, the FDJ sign over the door
  card(R, textTex("fascia", 2048, 160, "#1f3a8a", [["FDJ  •  Française des Jeux  •  Point de vente", 0.55, "#ffffff", 92]]), SHOP.x1 - SHOP.x0, 0.62, O((SHOP.x0 + SHOP.x1) / 2, SHOP.h + 0.31, 0.09), 0);
  block(R, SHOP.x1 - SHOP.x0 + 0.2, 0.7, 0.16, col("fasciaBox", "#1f3a8a"), O((SHOP.x0 + SHOP.x1) / 2, SHOP.h - 0.04, 0));
  const sign = ctex("em_fdjSign", 768, 384, (g) => {
    g.fillStyle = "#ffffff"; g.beginPath(); g.roundRect(0, 0, 768, 384, 60); g.fill(); g.fillStyle = "#2a5ac8"; g.beginPath(); g.roundRect(24, 24, 720, 336, 44); g.fill();
    g.fillStyle = "#ffffff"; g.font = '900 230px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("FDJ", 384, 210);
    g.fillStyle = "#f2c230"; for (const [x, y, s] of [[110, 90, 30], [660, 290, 26], [640, 84, 18]]) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? s * 0.42 : s; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
  });
  block(R, 1.9, 0.95, 0.12, col("signBox", "#ffffff"), O(DX, SHOP.h + 0.75, 0.12));
  card(R, sign, 1.86, 0.93, O(DX, SHOP.h + 1.225, 0.19), 0);
  // the floors above (cream stone with shutters) and the neighbours
  const upper = (x0: number, x1: number, key: string, wallC: string, shutter: string) => {
    const w = x1 - x0, h = 6.6, m = lam("emfac_" + key, () => ({ map: facadeHD("em" + key, w, h, { wall: wallC, shutter }) }));
    add(R, PL(w, h), m, O((x0 + x1) / 2, SHOP.h + 0.7 + h / 2, -0.02), [0, 0, 0], false);
    block(R, w + 0.3, 0.3, 0.5, col("cornice" + key, "#e8e0cf"), O((x0 + x1) / 2, SHOP.h + 0.7 + h, 0));
    block(R, w, SHOP.h + 0.7 + h, 8, col("mass" + key, wallC), O((x0 + x1) / 2, 0, -12.2), 0, false);
  };
  upper(SHOP.x0, SHOP.x1, "fdjUp", "#e9dcc2", "#5a7a9a"); upper(-20, SHOP.x0, "left", "#d9c4a0", "#7a8a5a"); upper(SHOP.x1, 16, "right", "#e6c6b0", "#a8553f");
  // neighbours' shop fronts: a pharmacy (left), a bakery with an awning (right)
  const shopN = (x0: number, x1: number, key: string, c: string, label: string) => {
    block(R, x1 - x0, SHOP.h + 0.7, 0.2, col("shopN" + key, c), O((x0 + x1) / 2, 0, -0.1));
    const w = add(R, PL(x1 - x0 - 1.2, 2.2), basic("#2a3a5a"), O((x0 + x1) / 2, 1.5, 0.01), [0, 0, 0], false); w.layers.set(NOINK);
    card(R, textTex("lbl" + key, 1024, 160, c, [[label, 0.55, "#ffffff", 100]]), x1 - x0 - 1.0, 0.5, O((x0 + x1) / 2, SHOP.h + 0.3, 0.02), 0);
  };
  shopN(-20, SHOP.x0 - 0.07, "ph", "#2f8a5a", "PHARMACIE"); shopN(SHOP.x1 + 0.07, 16, "bk", "#a8553f", "BOULANGERIE"); // ends kept behind the lobby walls (author v3: the green poked through the corner)
  const awn = ctex("em_awning", 512, 256, (g) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#f4efe4" : "#c9362c"; g.fillRect(i * 32, 0, 32, 256); } });
  { const a = add(R, PL(16 - SHOP.x1 - 0.6, 1.3), lam("emawn", () => ({ map: awn, side: THREE.DoubleSide })), O((SHOP.x1 + 16) / 2, 2.85, 0.6), [-1.0, 0, 0]); a.castShadow = true; }
  // the lobby: floor, walls, ceiling with light panels, posters, the counter, the agent's desk, chairs, plants
  floor(R, "lobbyF", () => tileTex("lobby", "#ece6da", "#dcd3c4"), LOBBY.x0, LOBBY.x1, LOBBY.z0, 0, 0.002, 1.6);
  floor(R, "lobbyC", () => plainTex("ceil", "#f2f0ea", 0.06, 0.05), LOBBY.x0, LOBBY.x1, LOBBY.z0, 0, LOBBY.h, 3, false);
  const paint = () => plainTex("lobbyWall", "#cfdcec", 0.12, 0.08);
  wallP(R, "lb", paint, [LOBBY.x0, LOBBY.z0], [LOBBY.x1, LOBBY.z0], 0, LOBBY.h, 2.5);
  wallP(R, "ll", paint, [LOBBY.x0, 0], [LOBBY.x0, LOBBY.z0], 0, LOBBY.h, 2.5);
  wallP(R, "lr", paint, [LOBBY.x1, LOBBY.z0], [LOBBY.x1, 0], 0, LOBBY.h, 2.5);
  block(R, LOBBY.x1 - LOBBY.x0, 0.12, 0.03, col("skirt", "#2a3350"), O((LOBBY.x0 + LOBBY.x1) / 2, 0, LOBBY.z0 + 0.015));
  for (const [x, z] of [[-7, -2], [-7, -5.5], [-2, -2], [-2, -5.5], [2, -2], [2, -5.5]] as [number, number][]) { const p = add(R, PL(1.2, 0.6), basic(new THREE.Color(2.2, 2.2, 2.1)), O(x, LOBBY.h - 0.01, z), [Math.PI / 2, 0, 0], false); p.layers.set(NOINK); }
  S.lobbyLights = [];
  for (const x of [-6.5, -1.5]) { const l = new THREE.PointLight("#fff4e0", 0, 12, 1.2); l.position.set(...O(x, LOBBY.h - 0.5, -3.2)); R.add(l); S.lobbyLights.push(l); }
  card(R, posterTex("loto", "#2a5ac8", "MILLIONS", "Tentez votre chance !"), 1.2, 1.72, O(-7.4, 1.75, LOBBY.z0 + 0.02), 0);
  card(R, posterTex("grat", "#e0392c", "GRATTEZ", "et gagnez !"), 1.2, 1.72, O(-5.8, 1.75, LOBBY.z0 + 0.02), 0);
  card(R, posterTex("jeu", "#2bb3a0", "JOUEZ", "Avec modération", "#ffffff", false), 1.2, 1.72, O(-0.6, 1.75, LOBBY.z0 + 0.02), 0);
  card(R, posterTex("star", "#f2a020", "JACKPOT", "Ce soir !"), 1.2, 1.72, O(1.4, 1.75, LOBBY.z0 + 0.02), 0);
  // the counter along the back wall, lottery slips on a stand
  block(R, 4.2, 1.05, 0.7, col("counter", "#f4f2ec"), O(-3.4, 0, LOBBY.z0 + 0.6)); block(R, 4.3, 0.06, 0.8, col("counterTop", "#2a5ac8"), O(-3.4, 1.05, LOBBY.z0 + 0.6));
  block(R, 0.9, 1.3, 0.35, col("stand", "#2a5ac8"), O(1.8, 0, -1.4)); card(R, posterTex("slips", "#f2c230", "LOTO", "grilles", "#2a5ac8"), 0.8, 0.95, O(1.8, 1.1, -1.22), 0);
  // the agent's desk: a white top on a navy front panel, her chair, the customer's chair, a screen, the little drawer unit
  const D = (x: number, y: number, z: number) => O(DESK.x + x, y, DESK.z + z);
  block(R, DESK.w, 0.05, DESK.d, col("deskTop", "#fafafa"), D(0, DESK.h - 0.05, 0)); block(R, DESK.w - 0.06, 0.14, 0.04, col("deskFront", "#22305e"), D(0, DESK.h - 0.19, DESK.d / 2 - 0.03)); // a skirt only: the knees go under
  block(R, 0.04, DESK.h - 0.05, DESK.d - 0.04, col("deskFront", "#22305e"), D(-DESK.w / 2 + 0.03, 0, 0)); block(R, 0.04, DESK.h - 0.05, DESK.d - 0.04, col("deskFront", "#22305e"), D(DESK.w / 2 - 0.03, 0, 0));
  card(R, textTex("deskLogo", 512, 160, "#22305e", [["FDJ", 0.55, "#ffffff", 120]]), 0.36, 0.11, D(0, DESK.h - 0.12, DESK.d / 2 - 0.008), 0);
  { // her screen faces her (author v3: it was turned the wrong way): light grey back toward the customer, the lit display on her side
    const g = new THREE.Group(); g.position.set(...D(-0.38, DESK.h, -0.24)); g.rotation.y = -0.85; R.add(g); const shell = col("monShell", "#cfd4dc");
    block(g, 0.52, 0.33, 0.035, shell, [0, 0.16, 0]); block(g, 0.3, 0.2, 0.04, shell, [0, 0.21, 0.035]); block(g, 0.05, 0.17, 0.04, shell, [0, 0, 0.06]); block(g, 0.22, 0.015, 0.16, shell, [0, 0, 0.04]);
    const scr = add(g, PL(0.48, 0.29), basic(new THREE.Color(0.38, 0.62, 0.95)), [0, 0.325, -0.0185], [0, Math.PI, 0], false); scr.layers.set(NOINK);
    card(g, textTex("monLogo", 256, 96, "#cfd4dc", [["FDJ", 0.58, "#22305e", 70]]), 0.12, 0.045, [0, 0.36, 0.056], 0);
  }
  const chair = (P: V3, yaw: number, key: string, c: string) => {
    const g = new THREE.Group(); g.position.set(...P); g.rotation.y = yaw; R.add(g);
    block(g, 0.5, 0.08, 0.48, col("seat" + key, c), [0, 0.46, 0]); block(g, 0.48, 0.55, 0.07, col("seat" + key, c), [0, 0.6, -0.24]);
    cyl(g, 0.03, 0.03, 0.42, col("chairLeg", "#2a2a32"), [0, 0.04, 0]); block(g, 0.55, 0.04, 0.06, col("chairLeg", "#2a2a32"), [0, 0.0, 0]); block(g, 0.06, 0.04, 0.55, col("chairLeg", "#2a2a32"), [0, 0.0, 0]);
    return g;
  };
  chair(D(0, 0, -SEAT_DZ), 0, "ag", "#2a5ac8"); chair(D(0, 0, SEAT_DZ), Math.PI, "cu", "#e0392c");
  // the drawer unit: a body, two drawers (the top one slides toward her, -x), a little key in its lock
  const U = new THREE.Group(); U.position.set(...O(DRAWER.x, DESK.h, DRAWER.z)); R.add(U);
  block(U, DRAWER.d, DRAWER.h, DRAWER.w, col("unit", "#8a95a8"), [0.0, 0, 0]);
  S.drawer = new THREE.Group(); U.add(S.drawer);
  block(S.drawer, DRAWER.d - 0.02, 0.1, DRAWER.w - 0.04, col("drawerIn", "#c8d0dc"), [0.0, DRAWER.h - 0.13, 0]);
  block(S.drawer, 0.02, 0.11, DRAWER.w - 0.03, col("drawerFace", "#a8b4c8"), [-DRAWER.d / 2 - 0.006, DRAWER.h - 0.135, 0]);
  block(S.drawer, 0.015, 0.02, 0.09, chrome, [-DRAWER.d / 2 - 0.02, DRAWER.h - 0.09, 0]);
  block(U, 0.02, 0.11, DRAWER.w - 0.03, col("drawerFace", "#a8b4c8"), [-DRAWER.d / 2 - 0.006, 0.02, 0]);
  S.lockKey = new THREE.Group(); S.lockKey.position.set(-DRAWER.d / 2 - 0.02, DRAWER.h - 0.06, 0.1); U.add(S.lockKey);
  add(S.lockKey, new THREE.CylinderGeometry(0.004, 0.004, 0.03, 8), col("keyM", "#e3b84a"), [-0.012, 0, 0], [0, 0, Math.PI / 2]);
  add(S.lockKey, new THREE.CylinderGeometry(0.012, 0.012, 0.004, 14), col("keyM", "#e3b84a"), [-0.03, 0, 0], [0, 0, Math.PI / 2]);
  for (const [x, z, s] of [[-8.8, -6.6, 1.1], [3.0, -6.5, 0.9], [-0.4, -0.7, 0.8]] as [number, number, number][]) { // plants
    cyl(R, 0.2 * s, 0.24 * s, 0.4 * s, col("pot", "#e8e0d0"), O(x, 0, z)); for (let k = 0; k < 5; k++) add(R, new THREE.SphereGeometry(0.22 * s, 14, 10), col("leaf", "#3f8a4a"), O(x + Math.cos(k * 1.3) * 0.15 * s, 0.6 * s + (k % 2) * 0.25 * s, z + Math.sin(k * 1.3) * 0.15 * s));
  }
  { // detail pass: the jackpot screen, a clock, a rail, the scratch-card rack, the results board, the writing shelf, a mat, the counter's terminal
    const Z0 = LOBBY.z0, navy = col("rail", "#2a3350");
    block(R, 1.74, 1.0, 0.06, col("bezel", "#141418"), O(-3.4, 1.95, Z0 + 0.03));
    card(R, textTex("jackpot", 1024, 576, "#10204a", [["EUROMILLIONS", 0.2, "#f2c230", 110], ["JACKPOT", 0.46, "#ffffff", 84], ["130 000 000 €", 0.76, "#f2c230", 140]]), 1.6, 0.9, O(-3.4, 2.45, Z0 + 0.065), 0, true, { color: new THREE.Color(1.3, 1.3, 1.3) });
    clock(R, O(2.75, 2.75, Z0 + 0.02), 0, 0.2);
    block(R, LOBBY.x1 - LOBBY.x0, 0.04, 0.025, navy, O((LOBBY.x0 + LOBBY.x1) / 2, 0.75, Z0 + 0.0125));
    block(R, 0.025, 0.04, -Z0, navy, O(LOBBY.x0 + 0.0125, 0.75, Z0 / 2)); block(R, 0.025, 0.04, -Z0, navy, O(LOBBY.x1 - 0.0125, 0.75, Z0 / 2));
    const scratch = ctex("em_scratch", 512, 640, (g) => {
      g.fillStyle = "#2a3350"; g.fillRect(0, 0, 512, 640); const c = ["#e0392c", "#2a5ac8", "#f2c230", "#2bb3a0", "#a83a6a", "#f28a30"], n = ["CASH", "BINGO", "MILLIONS", "SOLITAIRE", "BANCO", "GOLD"];
      for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) { const x = 18 + i * 124, y = 20 + j * 124; g.fillStyle = c[(i + j * 2) % 6]; g.fillRect(x, y, 104, 110); g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(x + 12, y + 56, 80, 34); g.fillStyle = "#ffffff"; g.font = "900 22px Arial"; g.textAlign = "center"; g.fillText(n[(i + j) % 6], x + 52, y + 36, 96); }
    });
    block(R, 0.08, 1.3, 1.05, col("rack", "#2a3350"), O(LOBBY.x1 - 0.04, 0.95, -4.6)); card(R, scratch, 0.95, 1.2, O(LOBBY.x1 - 0.085, 1.6, -4.6), -Math.PI / 2);
    const res = ctex("em_results", 640, 400, (g) => {
      g.fillStyle = "#10204a"; g.fillRect(0, 0, 640, 400); g.fillStyle = "#f2c230"; g.font = "900 46px Arial"; g.textAlign = "center"; g.fillText("DERNIER TIRAGE", 320, 70);
      [7, 19, 23, 38, 44].forEach((v, i) => { g.fillStyle = "#ffffff"; g.beginPath(); g.arc(90 + i * 115, 190, 44, 0, Math.PI * 2); g.fill(); g.fillStyle = "#10204a"; g.font = "900 42px Arial"; g.fillText(String(v), 90 + i * 115, 205); });
      [3, 11].forEach((v, i) => { g.fillStyle = "#f2c230"; g.beginPath(); g.arc(250 + i * 140, 320, 40, 0, Math.PI * 2); g.fill(); g.fillStyle = "#10204a"; g.fillText(String(v), 250 + i * 140, 335); });
    });
    framed(R, res, 1.3, 0.81, O(LOBBY.x0 + 0.02, 1.75, -4.2), Math.PI / 2, "#c8ced8");
    block(R, 0.35, 0.04, 1.5, col("shelfW", "#f4f2ec"), O(LOBBY.x0 + 0.175, 1.05, -2.0)); for (const dz of [-0.6, 0.6]) block(R, 0.3, 0.12, 0.04, col("chrome", "#c8ced8"), O(LOBBY.x0 + 0.15, 0.93, -2.0 + dz));
    for (const dz of [-0.45, 0, 0.45]) block(R, 0.2, 0.01, 0.14, col("slip", "#fbf6e6"), O(LOBBY.x0 + 0.2, 1.09, -2.0 + dz));
    cyl(R, 0.035, 0.035, 0.1, col("penpot", "#2a5ac8"), O(LOBBY.x0 + 0.27, 1.09, -1.55)); for (const k of [0, 1]) add(R, new THREE.CylinderGeometry(0.005, 0.005, 0.14, 8), col("pen", "#e0392c"), O(LOBBY.x0 + 0.27 + k * 0.01, 1.2, -1.55 + k * 0.01), [0.2 * (k ? 1 : -1), 0, 0]);
    block(R, 1.5, 0.012, 0.9, col("mat", "#3a3a44"), O(DX, 0, -0.65));
    block(R, 0.36, 0.26, 0.3, col("term", "#2a2a32"), O(-2.2, 1.11, Z0 + 0.5)); const ts = add(R, PL(0.28, 0.14), basic(new THREE.Color(0.45, 0.75, 1.1)), O(-2.2, 1.29, Z0 + 0.652), [0, 0, 0], false); ts.layers.set(NOINK);
    for (let k = 0; k < 3; k++) block(R, 0.2, 0.01, 0.14, col("slip", "#fbf6e6"), O(-4.7 + k * 0.02, 1.11 + k * 0.011, Z0 + 0.55));
  }
  // the street furniture: lamp posts, a tree, a bench, a bin, bollards away from the action
  const post = (x: number, z: number) => { cyl(R, 0.07, 0.05, 4.2, col("post", "#2f4a3a"), O(x, 0, z)); block(R, 0.32, 0.42, 0.32, col("lantern", "#2f4a3a"), O(x, 4.2, z)); const l = add(R, BOX(0.24, 0.3, 0.24), basic(new THREE.Color(1.6, 1.4, 1.0)), O(x, 4.41, z), [0, 0, 0], false); l.layers.set(NOINK); };
  post(DX - 11, CURB - 0.35); post(DX + 7, CURB - 0.35); post(DX + 20, CURB - 0.35); post(DX - 24, CURB - 0.35);
  const tree = (x: number, z: number, s: number) => { cyl(R, 0.16 * s, 0.12 * s, 3.2 * s, col("trunk", "#7a5a40"), O(x, 0, z)); for (let k = 0; k < 6; k++) add(R, new THREE.SphereGeometry(1.0 * s, 18, 14), col("crown" + (k % 2), k % 2 ? "#4f9a4a" : "#3f8a3f"), O(x + Math.cos(k) * 0.8 * s, 3.4 * s + (k % 3) * 0.5 * s, z + Math.sin(k) * 0.6 * s)); };
  tree(DX + 13, CURB - 0.6, 1); tree(DX - 18, CURB - 0.6, 1.1); tree(DX + 30, CURB - 0.6, 1); tree(DX - 36, CURB - 0.6, 1);
  block(R, 1.6, 0.08, 0.45, col("bench", "#7a5a40"), O(DX + 9.5, 0.42, CURB - 1.0)); block(R, 1.6, 0.4, 0.06, col("bench", "#7a5a40"), O(DX + 9.5, 0.5, CURB - 1.2));
  for (const sx of [-0.7, 0.7]) block(R, 0.06, 0.42, 0.4, col("post", "#2f4a3a"), O(DX + 9.5 + sx, 0, CURB - 1.0));
  cyl(R, 0.22, 0.24, 0.85, col("bin", "#2f6a4a"), O(DX + 5.5, 0, CURB - 0.4));
  for (let x = -40; x < 40; x += 2.2) if (x < DX - 13 || x > DX + 9) cyl(R, 0.06, 0.07, 0.8, col("bollard", "#3a3a44"), O(x, 0, CURB - 0.25), 10);
  // the far side: a row of buildings with shops and awnings
  const cols = [["#e8d6b4", "#6a8aa8", "#c9362c"], ["#d9b8a0", "#7a6a5a", "#2a6ac8"], ["#ece6d6", "#5a7a5a", "#e0a030"], ["#cfc0a8", "#8a5a4a", "#2bb3a0"], ["#e4d0c0", "#4a6a8a", "#a83a6a"]];
  for (let i = 0; i < 9; i++) {
    const x0 = -42 + i * 9.5, c = cols[i % cols.length], h = 9 + (i % 3) * 1.6, w = 9.5;
    const m = lam("emfar_" + i, () => ({ map: facadeHD("emfar" + i, w, h, { wall: c[0], shutter: c[1] }) }));
    add(R, PL(w, h), m, O(x0 + w / 2, h / 2, ROAD + 3.6), [0, Math.PI, 0], false);
    block(R, w, h, 6, col("farMass" + i, c[0]), O(x0 + w / 2, 0, ROAD + 6.7), 0, false);
    const aw = add(R, PL(w - 2, 1.0), lam("emfarAwn" + i, () => ({ color: c[2], side: THREE.DoubleSide })), O(x0 + w / 2, 2.7, ROAD + 3.1), [1.0, Math.PI, 0]); aw.castShadow = true;
  }
  // the van: built front toward local +x, the sliding door on local +z; turned to drive toward -x
  const V = new THREE.Group(); R.add(V); S.van = V; S.wheels = [];
  const white = col("van", "#f4f4f2"), grey = col("vanGrey", "#5a5f6a"), dark = col("vanIn", "#26262e"), win = col("vanWin", "#2a3a58");
  const L = VAN.len, Wd = VAN.w, H = VAN.h, y0 = 0.38, cab = 1.25;
  block(V, L - cab, H - y0, 0.06, white, [-cab / 2, y0, -Wd / 2 + 0.03]); // the left side (street side, unseen mostly)
  { // the right side with the door hole
    const x0 = -L / 2, x1 = L / 2 - cab, d0 = VAN.doorX - VAN.doorW / 2, d1 = VAN.doorX + VAN.doorW / 2, yd = VAN.floor + VAN.doorH;
    block(V, d0 - x0, H - y0, 0.06, white, [(x0 + d0) / 2, y0, Wd / 2 - 0.03]); block(V, x1 - d1, H - y0, 0.06, white, [(d1 + x1) / 2, y0, Wd / 2 - 0.03]);
    block(V, VAN.doorW, H - yd, 0.06, white, [VAN.doorX, yd, Wd / 2 - 0.03]); block(V, VAN.doorW, VAN.floor - y0, 0.06, white, [VAN.doorX, y0, Wd / 2 - 0.03]);
  }
  block(V, L - cab, 0.06, Wd, white, [-cab / 2, H - 0.06, 0]); block(V, 0.06, H - y0, Wd, white, [-L / 2 + 0.03, y0, 0]);
  block(V, L - cab - 0.1, 0.05, Wd - 0.1, dark, [-cab / 2, VAN.floor - 0.05, 0]); block(V, 0.04, H - VAN.floor - 0.1, Wd - 0.14, dark, [-L / 2 + 0.09, VAN.floor, 0]); block(V, L - cab - 0.12, H - VAN.floor - 0.12, 0.04, dark, [-cab / 2, VAN.floor, -Wd / 2 + 0.08]);
  block(V, 0.04, H - VAN.floor - 0.1, Wd - 0.14, dark, [L / 2 - cab - 0.05, VAN.floor, 0]); block(V, L - cab - 0.12, 0.04, Wd - 0.14, dark, [-cab / 2, H - 0.12, 0]);
  // the cab: lower, a sloping windscreen, side windows, the headlights
  { // the cab as one extruded side profile (hood, windscreen leaning back, roof), the windscreen and side windows on it
    const xb = L / 2 - cab, hood: [number, number] = [L / 2 - 0.45, y0 + 0.95], top: [number, number] = [xb + 0.35, H];
    const sh = new THREE.Shape(); sh.moveTo(xb, y0); sh.lineTo(L / 2, y0); sh.lineTo(L / 2, y0 + 0.8); sh.lineTo(hood[0], hood[1]); sh.lineTo(top[0], top[1]); sh.lineTo(xb, H); sh.closePath();
    const g = new THREE.ExtrudeGeometry(sh, { depth: Wd, bevelEnabled: false }); g.translate(0, 0, -Wd / 2); add(V, g, white, [0, 0, 0]);
    const dx = top[0] - hood[0], dy = top[1] - hood[1], len = Math.hypot(dx, dy), nx = dy / len, ny = -dx / len; // outward normal of the windscreen
    add(V, BOX(0.03, len - 0.1, Wd - 0.18), win, [(hood[0] + top[0]) / 2 + nx * 0.012, (hood[1] + top[1]) / 2 + ny * 0.012, 0], [0, 0, Math.atan2(-dx, dy)]);
    for (const s of [-1, 1]) { // the shape is mirrored in x for the far side, then turned half round (faces outward both sides)
      const P: [number, number][] = [[xb + 0.12, hood[1] + 0.08], [hood[0] - 0.1 + (top[0] - hood[0]) * 0.12, hood[1] + 0.08], [top[0] - 0.06, H - 0.1], [xb + 0.12, H - 0.1]];
      const sw = new THREE.Shape(P.map(([x, y]) => new THREE.Vector2(s * x, y)));
      add(V, new THREE.ShapeGeometry(sw), win, [0, 0, s * (Wd / 2 + 0.006)], [0, s < 0 ? Math.PI : 0, 0]);
    }
  }
  block(V, 0.06, 0.26, Wd - 0.2, grey, [L / 2 + 0.01, y0 + 0.05, 0]);
  for (const s of [-1, 1]) { const hl = add(V, BOX(0.03, 0.16, 0.34), basic(new THREE.Color(1.8, 1.7, 1.4)), [L / 2 + 0.02, y0 + 0.55, s * (Wd / 2 - 0.3)], [0, 0, 0], false); hl.layers.set(NOINK); }
  block(V, 0.12, 0.2, 0.25, grey, [L / 2 - cab + 0.45, y0 + 1.15, s0(Wd / 2 + 0.12)]); block(V, 0.12, 0.2, 0.25, grey, [L / 2 - cab + 0.45, y0 + 1.15, -Wd / 2 - 0.12]); // mirrors
  block(V, L + 0.1, 0.22, Wd + 0.04, grey, [0, y0 - 0.12, 0]);
  for (const x of [-L / 2 + 0.9, L / 2 - 0.85]) for (const s of [-1, 1]) {
    const w = new THREE.Group(); w.position.set(x, 0.36, s * (Wd / 2 - 0.12)); V.add(w); S.wheels.push(w);
    add(w, new THREE.CylinderGeometry(0.36, 0.36, 0.26, 22), col("tyre", "#1c1c22"), [0, 0, 0], [Math.PI / 2, 0, 0]);
    add(w, new THREE.CylinderGeometry(0.2, 0.2, 0.27, 8), col("hub", "#b8bec8"), [0, 0, 0], [Math.PI / 2, 0, 0]);
  }
  { // details (the roof is seen from above in the opening shot): roof rack and vent, a stripe, the rear doors, plates, handles
    const rack = col("vanRack", "#3a3d46"), stripe = col("vanStripe", "#2f5fa8"), xr0 = -L / 2 + 0.25, xr1 = L / 2 - cab - 0.15;
    for (const s of [-1, 1]) { block(V, xr1 - xr0, 0.05, 0.05, rack, [(xr0 + xr1) / 2, H + 0.07, s * (Wd / 2 - 0.22)]); for (const x of [xr0 + 0.05, xr1 - 0.05]) block(V, 0.05, 0.08, 0.05, rack, [x, H, s * (Wd / 2 - 0.22)]); }
    for (let i = 0; i < 4; i++) block(V, 0.05, 0.04, Wd - 0.44, rack, [xr0 + 0.2 + (xr1 - xr0 - 0.4) * i / 3, H + 0.12, 0]);
    block(V, 0.55, 0.1, 0.55, col("vanVent", "#d9dade"), [-0.35, H, 0.15]); block(V, 0.45, 0.03, 0.45, grey, [-0.35, H + 0.1, 0.15]);
    // the blue stripe: the street side whole, the door side around the door (the door carries its own piece)
    const ys = 1.02, hs = 0.12, x0 = -L / 2, x1 = L / 2 - 0.05, d0 = VAN.doorX - VAN.doorW / 2, d1 = VAN.doorX + VAN.doorW / 2;
    block(V, x1 - x0, hs, 0.01, stripe, [(x0 + x1) / 2, ys, -Wd / 2 - 0.006]);
    block(V, d0 - x0, hs, 0.01, stripe, [(x0 + d0) / 2, ys, Wd / 2 + 0.006]); block(V, x1 - d1, hs, 0.01, stripe, [(d1 + x1) / 2, ys, Wd / 2 + 0.006]);
    // rear doors: the middle seam, two small windows, the handle, the bumper step, the plate
    block(V, 0.012, H - y0 - 0.1, 0.03, grey, [-L / 2 - 0.004, y0 + 0.05, 0]);
    for (const s of [-1, 1]) block(V, 0.015, 0.36, 0.62, win, [-L / 2 - 0.006, 1.55, s * 0.45]);
    block(V, 0.03, 0.04, 0.18, grey, [-L / 2 - 0.02, 1.15, 0.12]); block(V, 0.16, 0.12, Wd - 0.1, grey, [-L / 2 - 0.05, y0 - 0.02, 0]);
    const plate = col("vanPlate", "#f2f2ee"), eu = col("vanPlateEu", "#2a4aa8");
    for (const [x, d] of [[-L / 2 - 0.07, -1], [L / 2 + 0.05, 1]] as [number, number][]) { block(V, 0.012, 0.11, 0.52, plate, [x, y0 + 0.12, 0]); block(V, 0.014, 0.11, 0.06, eu, [x + d * 0.001, y0 + 0.12, -0.23]); }
    // the cab: door seams and handles both sides, the grille
    for (const s of [-1, 1]) { block(V, 0.012, 1.0, 0.012, grey, [L / 2 - cab + 0.02, y0 + 0.2, s * (Wd / 2 + 0.004)]); block(V, 0.14, 0.035, 0.02, grey, [L / 2 - cab + 0.2, y0 + 0.92, s * (Wd / 2 + 0.01)]); }
    for (let i = 0; i < 3; i++) block(V, 0.02, 0.03, Wd - 0.8, dark, [L / 2 + 0.035, y0 + 0.4 + i * 0.07, 0]);
  }
  S.vanDoor = new THREE.Group(); V.add(S.vanDoor);
  block(S.vanDoor, VAN.doorW, 0.12, 0.01, col("vanStripe", "#2f5fa8"), [0, 1.02, 0.03]);
  block(S.vanDoor, VAN.doorW, VAN.doorH, 0.05, white, [0, VAN.floor, 0]); block(S.vanDoor, 0.2, 0.04, 0.04, grey, [VAN.doorW / 2 - 0.2, VAN.floor + 1.0, 0.04]);
  block(S.vanDoor, VAN.doorW - 0.1, 0.42, 0.055, win, [0, VAN.floor + 1.18, 0]);
};
const s0 = (v: number) => v;

// ---------------- the studio: the backdrop shows the paused film
/** the two films (the paused street, the studio seen on the phone): made once for the whole render (a new World per shot) */
let FILMS: { film1: THREE.WebGLRenderTarget; film2: THREE.WebGLRenderTarget } | null = null;
const films = () => (FILMS ??= {
  film1: new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1080, 1920, THREE.UnsignedIntType) }),
  film2: new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(1080, 1920, THREE.UnsignedIntType) }),
});
const buildStudio = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = STUDIO;
  const F = films(); S.film1 = F.film1; S.film2 = F.film2;
  S.studioTex = studioWallTex();
  S.backMat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: S.film1.texture }, uT: { value: 0 }, uFx: { value: 1 }, uIcon: { value: 0 }, uSeed: { value: 0 } }, vertexShader: VS, fragmentShader: BACK_FS, fog: false });
  const b = add(R, PL(BACK_W, BACK_H), S.backMat, at(STUDIO, 0, BACK.y, BACK.z), [0, 0, 0], false); b.layers.set(NOINK);
  // a dark floor and side walls far outside the frame (they only catch light)
  floor(R, "studioF", () => plainTex("studioF", "#1e2030", 0.05, 0.1), -8, 8, BACK.z - 1, 6, 0, 3);
};

// ---------------- the bedroom at night; the phone
const buildBed = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = BED;
  const O = (x: number, y: number, z: number): V3 => at(BED, x, y, z);
  floor(R, "bedF", planksHD, -3, 3.2, -1.3, 3.5, 0, 2.2);
  const wallT = () => plainTex("bedWall", "#4a5a8a", 0.1, 0.12);
  wallP(R, "bw1", wallT, [BEDK.x0 - 0.02, 3.5], [BEDK.x0 - 0.02, -1.3], 0, 2.7, 2); // the wall along the bed (x = -0.82, facing +x)
  wallP(R, "bw2", wallT, [-3, -1.3], [3.2, -1.3], 0, 2.7, 2); // behind the headboard
  // the bed: frame, mattress, duvet, two pillows
  const B = BEDK;
  block(R, B.x1 - B.x0, 0.3, B.z1 - B.z0, col("bedFrame", "#6e4a30"), O((B.x0 + B.x1) / 2, 0, (B.z0 + B.z1) / 2));
  block(R, B.x1 - B.x0 - 0.04, 0.22, B.z1 - B.z0 - 0.04, col("mattress", "#eef0f4"), O((B.x0 + B.x1) / 2, 0.3, (B.z0 + B.z1) / 2));
  block(R, B.x1 - B.x0, 0.95, 0.08, col("bedFrame", "#6e4a30"), O((B.x0 + B.x1) / 2, 0, B.z0 - 0.04));
  const duvet = lam("emduvet", () => ({ map: ctex("em_duvet", 512, 512, (g, r) => { g.fillStyle = "#3f8f8a"; g.fillRect(0, 0, 512, 512); g.fillStyle = "#f2c94c"; for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) if ((i + j) % 2) { g.beginPath(); g.arc(32 + i * 64, 32 + j * 64, 9, 0, 7); g.fill(); } hatch(g, r, 512, 512, 500, ["rgba(255,255,255,0.12)", "rgba(0,0,30,0.14)"], 8, 30, 3); }) }));
  block(R, B.x1 - B.x0 + 0.04, 0.12, 1.2, duvet, O((B.x0 + B.x1) / 2, 0.47, B.z1 - 0.6));
  for (const x of [-0.42, 0.26]) add(R, new THREE.SphereGeometry(1, 20, 12), col("pillow", "#f6f2ea"), O(x, 0.6, B.z0 + 0.28), [0, 0, 0]).scale.set(0.34, 0.11, 0.22);
  // two big pillows propped against the headboard: his back and his head lean on them
  for (const [y, z, s] of [[0.65, -0.49, 1], [0.9, -0.72, 1], [1.12, -0.88, 0.8]] as [number, number, number][]) add(R, new THREE.SphereGeometry(1, 22, 14), col("pillow2", "#dfe8f2"), O(-0.02, y, z), [Math.PI / 4, 0, 0]).scale.set(0.44 * s, 0.12, 0.3 * s);
  // the nightstand and its lamp (the warm light), a glass of water
  block(R, 0.46, 0.55, 0.42, col("stand", "#8a6040"), O(B.x1 + 0.32, 0, B.z0 + 0.3));
  cyl(R, 0.09, 0.07, 0.04, col("lampBase", "#2a2a30"), O(B.x1 + 0.3, 0.55, B.z0 + 0.25)); cyl(R, 0.012, 0.012, 0.3, col("lampBase", "#2a2a30"), O(B.x1 + 0.3, 0.59, B.z0 + 0.25));
  const sh = add(R, new THREE.CylinderGeometry(0.1, 0.16, 0.2, 24, 1, true), lam("emshade", () => ({ color: "#f6d89a", emissive: new THREE.Color("#ffb860"), emissiveIntensity: 0.7, side: THREE.DoubleSide })), O(B.x1 + 0.3, 0.98, B.z0 + 0.25)); sh.castShadow = false;
  S.lamp = new THREE.PointLight("#ffb46a", 0, 5, 1.4); S.lamp.position.set(...O(B.x1 + 0.3, 0.95, B.z0 + 0.25)); R.add(S.lamp);
  // the poster on the wall above the bed: LIKE et ABONNE-TOI !
  const pst = ctex("em_likePoster", 900, 600, (g, r) => {
    g.fillStyle = "#f2c230"; g.fillRect(0, 0, 900, 600); for (let k = 0; k < 30; k++) { g.fillStyle = `rgba(255,255,255,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(r() * 900, r() * 600, 10 + r() * 30, 0, 7); g.fill(); }
    g.textAlign = "center"; g.textBaseline = "middle"; g.strokeStyle = "#241726"; g.lineWidth = 18; g.fillStyle = "#e0392c";
    g.font = '900 150px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.strokeText("LIKE", 450, 170); g.fillText("LIKE", 450, 170);
    g.fillStyle = "#ffffff"; g.font = '900 80px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.lineWidth = 12; g.strokeText("et", 450, 290); g.fillText("et", 450, 290);
    g.fillStyle = "#2a5ac8"; g.font = '900 118px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.lineWidth = 16; g.strokeText("ABONNE-TOI !", 450, 420, 860); g.fillText("ABONNE-TOI !", 450, 420, 860);
    g.strokeStyle = "#241726"; g.lineWidth = 20; g.strokeRect(10, 10, 880, 580);
  });
  card(R, pst, 1.2, 0.8, O(B.x0, 1.55, -0.05), Math.PI / 2);
  // a window with curtains (moonlight), a desk with a dim monitor in the corner
  const nightV = viewTex("night", (g, r) => { const s = g.createLinearGradient(0, 0, 0, 768); s.addColorStop(0, "#0c1430"); s.addColorStop(1, "#2a3a70"); g.fillStyle = s; g.fillRect(0, 0, 768, 768); g.fillStyle = "#fff6d8"; for (let i = 0; i < 50; i++) { const z = 1.5 + r() * 2.5; g.fillRect(r() * 768, r() * 420, z, z); } g.fillStyle = "#1a2244"; for (let i = 0; i < 6; i++) { const w = 90 + r() * 80, h = 160 + r() * 260, x = i * 130 - 20; g.fillRect(x, 768 - h, w, h); g.fillStyle = "#ffcf6a"; for (let k = 0; k < 6; k++) if (r() < 0.5) g.fillRect(x + 14 + (k % 2) * 40, 768 - h + 24 + Math.floor(k / 2) * 50, 18, 24); g.fillStyle = "#1a2244"; } });
  card(R, nightV, 1.1, 1.2, O(1.6, 1.55, -1.28), 0, true, { color: new THREE.Color(0.9, 0.9, 1.0) });
  for (const s of [-1, 1]) block(R, 0.32, 1.7, 0.06, col("curtain", "#8a3a4a"), O(1.6 + s * 0.68, 0.75, -1.22));
  block(R, 1.2, 0.05, 0.6, col("desk", "#d8c8a8"), O(2.4, 0.74, 0.6)); block(R, 0.05, 0.74, 0.55, col("desk", "#d8c8a8"), O(1.82, 0, 0.6)); block(R, 0.05, 0.74, 0.55, col("desk", "#d8c8a8"), O(2.98, 0, 0.6));
  block(R, 0.6, 0.36, 0.04, col("mon", "#1c1c24"), O(2.4, 0.9, 0.42)); const scr = add(R, PL(0.54, 0.3), basic(new THREE.Color(0.12, 0.2, 0.45)), O(2.4, 1.08, 0.443), [0, 0, 0], false); scr.layers.set(NOINK);
  const rug = lam("emrug", () => ({ map: ctex("em_rug", 512, 512, (g, r) => { g.fillStyle = "#c95a3a"; g.fillRect(0, 0, 512, 512); g.strokeStyle = "#f2c94c"; g.lineWidth = 18; g.strokeRect(30, 30, 452, 452); hatch(g, r, 512, 512, 600, ["rgba(255,255,255,0.12)", "rgba(40,10,10,0.15)"], 8, 26, 3); }) }));
  add(R, PL(1.6, 1.2), rug, O(1.4, 0.004, 0.6), [-Math.PI / 2, 0, 0], false);
  // the phone: a black slab, the screen on its -n side
  const P = new THREE.Group(); R.add(P); S.phone = P;
  S.phoneMat = new THREE.ShaderMaterial({ uniforms: { uMap: { value: null }, uUI: { value: uiTex() }, uSave: { value: 0 }, uUIon: { value: 0 }, uOn: { value: 1 } }, vertexShader: VS, fragmentShader: PHONE_FS, fog: false });
  add(P, BOX(PHONE.w + 0.008, PHONE.h + 0.014, 0.009), col("phoneBody", "#1c1c24"), [0, 0, 0]);
  const scrn = add(P, PL(PHONE.w, PHONE.h), S.phoneMat, [0, 0, 0.0047], [0, 0, 0], false); scrn.layers.set(NOINK);
  S.phoneLight = new THREE.PointLight("#9fc4ff", 0, 2.2, 1.6); R.add(S.phoneLight);
};

// ---------------- the black stage
const buildStage = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = STAGE;
  const O = (x: number, y: number, z: number): V3 => at(STAGE, x, y, z);
  floor(R, "stageF", () => plainTex("stageF", "#16141c", 0.05, 0.1), -12, 12, -6, 12, 0, 3);
  const vel = () => ctex("em_velvet", 512, 512, (g) => { for (let x = 0; x < 512; x++) { const k = 0.55 + 0.45 * Math.pow(Math.sin((x / 512) * Math.PI * 8), 2); g.fillStyle = `rgb(${Math.round(110 * k)},${Math.round(20 * k)},${Math.round(36 * k)})`; g.fillRect(x, 0, 1, 512); } });
  wallP(R, "curtain", vel, [-10, -3.2], [10, -3.2], 0, 7, 2.4, 7);
  // the spotlight from above: a cone of light, a bright disc on the floor behind them
  S.spot = new THREE.SpotLight("#fff2dc", 0, 14, 0.42, 0.5, 1.0); S.spot.position.set(...O(0, 6.2, 1.5)); S.spot.target.position.set(...O(0, 0, -0.6)); R.add(S.spot, S.spot.target);
  const g = new THREE.ConeGeometry(1, 1, 40, 1, true); g.translate(0, -0.5, 0);
  S.beam = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uOp: { value: 0.16 } }, vertexShader: "varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: "uniform float uOp; varying float vY; void main(){ gl_FragColor = vec4(vec3(1.0, 0.92, 0.78) * uOp * pow(vY, 1.3), 1.0); }", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  S.beam.position.set(...O(0, 6.2, -1.4)); S.beam.scale.set(1.9, 6.2, 1.9); S.beam.layers.set(NOINK); S.beam.renderOrder = 4; R.add(S.beam);
  const disc = ctex("em_disc", 256, 256, (q) => { const r = q.createRadialGradient(128, 128, 10, 128, 128, 126); r.addColorStop(0, "rgba(255,240,210,0.95)"); r.addColorStop(0.7, "rgba(255,220,170,0.6)"); r.addColorStop(1, "rgba(255,220,170,0)"); q.fillStyle = r; q.fillRect(0, 0, 256, 256); });
  const d = add(R, PL(4.2, 4.2), new THREE.MeshBasicMaterial({ map: disc, transparent: true, depthWrite: false, color: new THREE.Color(1.4, 1.3, 1.15) }), O(0, 0.01, -1.4), [-Math.PI / 2, 0, 0], false); d.layers.set(NOINK);
  const glow = add(R, PL(5.0, 5.0), new THREE.MeshBasicMaterial({ map: disc, transparent: true, depthWrite: false, color: new THREE.Color(0.9, 0.55, 0.5) }), O(0, 2.2, -3.15), [0, 0, 0], false); glow.layers.set(NOINK);
  // the camera flashes in the dark
  S.flashes = [];
  const fl = ctex("em_flash", 128, 128, (q) => { const r = q.createRadialGradient(64, 64, 2, 64, 64, 62); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(220,235,255,0.7)"); r.addColorStop(1, "rgba(200,220,255,0)"); q.fillStyle = r; q.fillRect(0, 0, 128, 128); });
  for (let i = 0; i < 9; i++) { const m = add(R, PL(1, 1), new THREE.MeshBasicMaterial({ map: fl, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: new THREE.Color(2.5, 2.5, 2.6), fog: false }), O(0, 0, 0), [0, 0, 0], false); m.layers.set(NOINK); m.visible = false; m.renderOrder = 6; S.flashes.push(m); }
  S.flashLight = new THREE.PointLight("#e8f0ff", 0, 10, 1.2); R.add(S.flashLight);
};

// ---------------- your dining room (Sunday lunch, then the evening with the jars)
/** the seats around the table: [x, z, yaw] (yaw = where the sitter faces) */
export const JAR_X = [-0.25, 0, 0.25], JAR_Z = -0.36;
export const HOME_SEATS: [number, number, number][] = [[-0.75, -0.78, 0], [0, -0.78, 0], [0.75, -0.78, 0], [-1.45, 0, Math.PI / 2], [1.45, 0, -Math.PI / 2]];
const buildHome = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = HOME;
  const O = (x: number, y: number, z: number): V3 => at(HOME, x, y, z);
  floor(R, "homeF", planksHD, -3.5, 3.5, -2.2, 4, 0, 2.2);
  const paper = () => ctex("em_paper", 1024, 1024, (g, r) => { g.fillStyle = "#e8c98e"; g.fillRect(0, 0, 1024, 1024); for (let i = 0; i < 1024; i += 64) { g.fillStyle = "rgba(190,120,70,0.22)"; g.fillRect(i, 0, 22, 1024); } hatch(g, r, 1024, 1024, 700, ["rgba(255,240,200,0.2)", "rgba(120,70,30,0.12)"], 8, 30, 3); });
  wallP(R, "hb", paper, [-3.5, -2.2], [3.5, -2.2], 0, 2.7, 2);
  wallP(R, "hl", paper, [-3.5, 4], [-3.5, -2.2], 0, 2.7, 2);
  // the right wall with the front door (the friend comes in)
  const DZ = 0.9;
  wallP(R, "hr1", paper, [3.5, -2.2], [3.5, DZ - 0.5], 0, 2.7, 2); wallP(R, "hr2", paper, [3.5, DZ + 0.5], [3.5, 4], 0, 2.7, 2); wallP(R, "hr3", paper, [3.5, DZ - 0.5], [3.5, DZ + 0.5], 2.15, 0.55, 2);
  block(R, 0.12, 2.2, 0.1, col("doorFrame", "#f4efe4"), O(3.48, 0, DZ - 0.52)); block(R, 0.12, 2.2, 0.1, col("doorFrame", "#f4efe4"), O(3.48, 0, DZ + 0.52)); block(R, 0.12, 0.1, 1.14, col("doorFrame", "#f4efe4"), O(3.48, 2.15, DZ));
  S.homeDoor = new THREE.Group(); S.homeDoor.position.set(...O(3.5, 0, DZ - 0.48)); R.add(S.homeDoor);
  block(S.homeDoor, 0.05, 2.12, 0.96, col("homeDoor", "#7a4a2c"), [0, 0, 0.48]); add(S.homeDoor, new THREE.SphereGeometry(0.035, 12, 8), col("knob", "#e3b84a"), [-0.05, 1.0, 0.85]);
  add(R, PL(0.94, 2.1), basic("#2a2430"), O(3.54, 1.05, DZ), [0, -Math.PI / 2, 0], false);
  // the table, the chairs, a pendant lamp, a sideboard, a picture, a window
  block(R, 2.2, 0.06, 1.0, tex("table", () => woodTex("table", "#9a6a40")), O(0, 0.78, 0));
  for (const [x, z, yaw] of HOME_SEATS) { const g = new THREE.Group(); g.position.set(...O(x, 0, z)); g.rotation.y = yaw; R.add(g); block(g, 0.46, 0.06, 0.44, col("hchair", "#7a4a2c"), [0, 0.47, 0]); block(g, 0.44, 0.62, 0.05, col("hchair", "#7a4a2c"), [0, 0.5, -0.22]); for (const [sx, sz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]]) block(g, 0.04, 0.47, 0.04, col("hchairLeg", "#5a3420"), [sx, 0, sz]); }
  for (const [x, z] of [[-1.0, -0.42], [1.0, -0.42], [-1.0, 0.42], [1.0, 0.42]]) block(R, 0.07, 0.78, 0.07, col("tableLeg", "#7a4a2c"), O(x, 0, z));
  const cloth = lam("emcloth", () => ({ map: ctex("em_cloth", 512, 512, (g) => { for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { g.fillStyle = (i + j) % 2 ? "#f6f2ea" : "#d8e4f0"; g.fillRect(i * 64, j * 64, 64, 64); } }) }));
  add(R, PL(1.9, 0.8), cloth, O(0, 0.842, 0), [-Math.PI / 2, 0, 0], false);
  S.homeLamp = new THREE.PointLight("#ffc880", 0, 7, 1.3); S.homeLamp.position.set(...O(0, 1.85, 0)); R.add(S.homeLamp);
  cyl(R, 0.006, 0.006, 0.8, col("cord", "#2a2a30"), O(0, 1.9, 0));
  const ls = add(R, new THREE.ConeGeometry(0.28, 0.24, 28, 1, true), lam("emlampH", () => ({ color: "#2f8a7a", side: THREE.DoubleSide })), O(0, 2.0, 0)); ls.castShadow = false;
  const bulb = add(R, new THREE.SphereGeometry(0.06, 12, 8), basic(new THREE.Color(3, 2.6, 1.8)), O(0, 1.88, 0), [0, 0, 0], false); bulb.layers.set(NOINK);
  block(R, 1.8, 0.85, 0.48, tex("sideboard", () => woodTex("sb", "#7a5030")), O(-1.2, 0, -1.92));
  card(R, posterTex("family", "#f2a060", "", "", "#ffffff", false), 0.7, 0.9, O(-1.2, 1.6, -2.18), 0);
  card(R, viewTex("homeDay", (g, r) => { const s = g.createLinearGradient(0, 0, 0, 768); s.addColorStop(0, "#7ab0e8"); s.addColorStop(1, "#d8ecf8"); g.fillStyle = s; g.fillRect(0, 0, 768, 768); g.fillStyle = "#5a9a5a"; for (let i = 0; i < 8; i++) { g.beginPath(); g.arc(r() * 768, 620 + r() * 80, 80 + r() * 60, 0, 7); g.fill(); } }), 1.2, 1.3, O(1.4, 1.55, -2.18), 0, true, { color: new THREE.Color(1.1, 1.1, 1.1) });
  for (const s of [-1, 1]) block(R, 0.3, 1.7, 0.05, col("homeCurtain", "#c9603a"), O(1.4 + s * 0.74, 0.7, -2.15));
  // Sunday lunch: plates, glasses, a roast chicken, bread; the jars (shot 28)
  S.lunch = new THREE.Group(); R.add(S.lunch);
  for (const [x, z] of [[-0.75, -0.3], [0, -0.32], [0.75, -0.3], [-0.75, 0.3], [0, 0.32], [0.75, 0.3], [-1.0, 0], [1.0, 0]]) {
    add(S.lunch, new THREE.CylinderGeometry(0.13, 0.11, 0.02, 24), col("plate", "#ffffff"), O(x, 0.85, z)); add(S.lunch, new THREE.CylinderGeometry(0.03, 0.03, 0.12, 12), lam("emglass", () => ({ color: "#cfe6f2", transparent: true, opacity: 0.6 })), O(x + 0.16, 0.91, z * 0.7));
  }
  add(S.lunch, new THREE.SphereGeometry(1, 20, 14), col("chicken", "#d08a3a"), O(0.0, 0.92, 0.02)).scale.set(0.18, 0.1, 0.13);
  add(S.lunch, new THREE.CylinderGeometry(0.24, 0.2, 0.04, 24), col("dish", "#f6f2ea"), O(0, 0.86, 0.02));
  add(S.lunch, new THREE.CapsuleGeometry(0.04, 0.4, 6, 10), col("bread", "#d8a060"), O(0.45, 0.89, 0.05), [0, 0.3, Math.PI / 2]);
  S.jars = new THREE.Group(); R.add(S.jars);
  ["MAISON", "ÉPARGNE", "PLAISIR"].forEach((l, i) => {
    const x = JAR_X[i], J = new THREE.Group(); J.position.set(...O(x, 0.842, JAR_Z)); S.jars!.add(J);
    add(J, new THREE.CylinderGeometry(0.085, 0.085, 0.24, 24), lam("emjar", () => ({ color: "#d8eef4", transparent: true, opacity: 0.45 })), [0, 0.12, 0], [0, 0, 0], false);
    add(J, new THREE.CylinderGeometry(0.089, 0.089, 0.03, 24, 1, true), lam("emjarRim" + i, () => ({ color: ["#c9362c", "#2a5ac8", "#e0a030"][i], side: THREE.DoubleSide })), [0, 0.225, 0]);
    add(J, new THREE.CylinderGeometry(0.075, 0.075, 0.05 + i * 0.02, 20), col("bills", "#7ab87a"), [0, 0.03 + i * 0.01, 0]);
    const lb = card(J, textTex("jar" + l, 256, 96, "#fbf6e6", [[l, 0.56, "#241726", 54]], "#241726"), 0.14, 0.055, [0, 0.13, 0.087], 0); lb.renderOrder = 4;
  });
};

// ---------------- Florida: a house with a porch, palm trees, the street
const palm = (R: THREE.Object3D, p: V3, h: number, lean = 0.12) => {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.z = lean; R.add(g);
  for (let i = 0; i < 7; i++) add(g, new THREE.CylinderGeometry(0.15 - i * 0.008, 0.17 - i * 0.008, h / 7 + 0.02, 12), col("palmT" + (i % 2), i % 2 ? "#9a7a50" : "#86683f"), [Math.sin(i * 0.2) * 0.05 * i, (i + 0.5) * (h / 7), 0]);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, f = new THREE.Group(); f.position.set(0, h, 0); f.rotation.set(0, a, 0); g.add(f);
    const leaf = add(f, new THREE.SphereGeometry(1, 14, 8), col("frond" + (k % 2), k % 2 ? "#3f9a4a" : "#2f8a42"), [0.9, -0.25, 0], [0, 0, -0.35]); leaf.scale.set(1.0, 0.07, 0.24);
  }
  add(g, new THREE.SphereGeometry(0.22, 12, 10), col("coco", "#6a4a2a"), [0, h - 0.12, 0]);
};
const buildFlo = (R: THREE.Object3D, _S: Partial<Sets>) => {
  ORG = FLO;
  const O = (x: number, y: number, z: number): V3 => at(FLO, x, y, z);
  floor(R, "lawn", () => plainTex("lawn", "#6ab84a", 0.14, 0.14), -40, 40, -14, 3.2, 0, 2);
  floor(R, "sidewalk", slabTex, -40, 40, 3.2, 5.0, 0.01, 2);
  floor(R, "floRoad", asphaltTex, -60, 60, 5.0, 12, -0.05, 6);
  floor(R, "lawn2", () => plainTex("lawn", "#6ab84a", 0.14, 0.14), -60, 60, 12, 30, 0, 2);
  // the house: light blue clapboard, a white porch with posts and three steps, a roof
  const clap = () => ctex("em_clap", 512, 512, (g, r) => { for (let y = 0; y < 512; y += 32) { g.fillStyle = "#9cc8e0"; g.fillRect(0, y, 512, 32); g.fillStyle = "rgba(40,60,90,0.25)"; g.fillRect(0, y + 28, 512, 4); g.fillStyle = "rgba(255,255,255,0.2)"; g.fillRect(0, y, 512, 3); } hatch(g, r, 512, 512, 300, ["rgba(255,255,255,0.1)", "rgba(20,40,70,0.08)"], 8, 30, 3); });
  block(R, 9, 3.4, 7, tex("clap", clap), O(0, 0.5, -4.2));
  const roof = new THREE.Mesh(new THREE.ConeGeometry(6.6, 2.0, 4, 1), col("floRoof", "#7a5a5a")); roof.position.set(...O(0, 4.9, -4.2)); roof.rotation.y = Math.PI / 4; roof.scale.set(1.05, 1, 0.82); roof.castShadow = true; R.add(roof);
  block(R, 9.4, 0.5, 2.6, col("porchBase", "#f4f2ec"), O(0, 0, -0.1)); // the porch floor at 0.5
  floor(R, "porchF", () => woodTex("porch", "#c8a880"), -4.6, 4.6, -1.4, 1.2, 0.505, 1.2);
  for (const x of [-4.4, -0.85, 1.6, 4.4]) block(R, 0.16, 2.7, 0.16, col("porchPost", "#ffffff"), O(x, 0.5, 1.05)); // no post between the brothers (author v3)
  block(R, 9.4, 0.25, 2.7, col("porchRoof", "#f4f2ec"), O(0, 3.2, -0.05));
  // the steps on the right of the door; the two brothers sit on the edge of the porch on the left, their feet on the lawn
  for (let i = 0; i < 3; i++) block(R, 1.5, 0.5 - i * 0.17, 0.32, col("step", "#ece8de"), O(0.55, 0, 1.35 + i * 0.32));
  for (const [x0, x1] of [[1.5, 4.5], [-4.5, -3.0]]) { block(R, x1 - x0, 0.06, 0.06, col("rail", "#ffffff"), O((x0 + x1) / 2, 1.35, 1.1)); for (let x = x0; x <= x1 + 0.01; x += 0.3) block(R, 0.04, 0.85, 0.04, col("rail", "#ffffff"), O(x, 0.5, 1.1)); }
  // door and windows (painted cards on the wall)
  card(R, textTex("floDoor", 256, 512, "#c9362c", [["", 0.5, "#fff", 10]], "#ffffff"), 1.0, 2.1, O(0, 1.55, -0.69), 0);
  for (const x of [-2.9, 2.9]) card(R, viewTex("floWin" + x, (g) => { g.fillStyle = "#2a4a6a"; g.fillRect(0, 0, 768, 768); g.fillStyle = "#ffffff"; g.fillRect(0, 370, 768, 28); g.fillRect(370, 0, 28, 768); g.strokeStyle = "#ffffff"; g.lineWidth = 40; g.strokeRect(0, 0, 768, 768); }), 1.3, 1.3, O(x, 1.9, -0.69), 0);
  // palms, a mailbox, a white fence, the neighbours' houses down the street
  palm(R, O(-6.2, 0, 1.6), 6.4, 0.1); palm(R, O(6.8, 0, 0.4), 7.2, -0.14); palm(R, O(15, 0, 2.2), 6.6, 0.08); palm(R, O(-16, 0, 2.6), 7.0, -0.1); palm(R, O(26, 0, 2.0), 6.8, 0.12);
  cyl(R, 0.05, 0.05, 1.05, col("mailPost", "#ffffff"), O(-2.2, 0, 3.4)); block(R, 0.5, 0.26, 0.22, col("mailbox", "#2a5ac8"), O(-2.2, 1.05, 3.4));
  for (let x = -14; x < 14; x += 0.5) if (Math.abs(x) > 1.6) block(R, 0.08, 0.8, 0.04, col("fence", "#ffffff"), O(x, 0, 3.05));
  for (const s of [-1, 1]) block(R, 12.4, 0.06, 0.05, col("fence", "#ffffff"), O(s * 7.8, 0.62, 3.05)); // the top rail stops at the gate (author v3: nothing across the brothers)
  const hc = ["#f2d08a", "#f0a8a0", "#a8e0c0", "#e0c0f0", "#f6e6b0"];
  for (let i = 0; i < 5; i++) { const x = 13 + i * 11; block(R, 8, 3.2, 7, col("floH" + i, hc[i]), O(x, 0, -4.5)); const rf = new THREE.Mesh(new THREE.ConeGeometry(6, 1.8, 4, 1), col("floRoof" + i, "#8a6a5a")); rf.position.set(...O(x, 4.1, -4.5)); rf.rotation.y = Math.PI / 4; rf.scale.set(1, 1, 0.85); R.add(rf); }
  for (let i = 0; i < 3; i++) { const x = -14 - i * 11; block(R, 8, 3.2, 7, col("floHl" + i, hc[(i + 2) % 5]), O(x, 0, -4.5)); }
};

// ---------------- the office: your desk, the winner's desk with the calendar
const buildOffice = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = OFFICE;
  const O = (x: number, y: number, z: number): V3 => at(OFFICE, x, y, z);
  floor(R, "offF", () => carpetTex("off", "#5a6a7a"), -8, 5, -3, 6, 0, 1);
  floor(R, "offC", ceilTex, -8, 5, -3, 6, 2.9, 1.2, false);
  const wallT = () => plainTex("offWall", "#dfe6ea", 0.08, 0.06);
  wallP(R, "ob", wallT, [-8, -3], [5, -3], 0, 2.9, 2.5); wallP(R, "ol", wallT, [-8, 6], [-8, -3], 0, 2.9, 2.5);
  // a window band with the city
  card(R, viewTex("city", (g, r) => { const s = g.createLinearGradient(0, 0, 0, 768); s.addColorStop(0, "#9cc8ec"); s.addColorStop(1, "#e4f0f8"); g.fillStyle = s; g.fillRect(0, 0, 768, 768); for (let i = 0; i < 12; i++) { const w = 50 + r() * 70, h = 200 + r() * 400, x = i * 66 - 10; g.fillStyle = ["#8a9ab0", "#a8b4c4", "#7a8aa0"][i % 3]; g.fillRect(x, 768 - h, w, h); g.fillStyle = "rgba(255,255,255,0.35)"; for (let k = 0; k < 20; k++) g.fillRect(x + 6 + (k % 3) * (w / 3), 768 - h + 10 + Math.floor(k / 3) * 30, w / 4, 14); } }), 6, 1.4, O(-1.0, 1.75, -2.98), 0, true, { color: new THREE.Color(1.15, 1.15, 1.15) });
  for (const x of [-4.0, -1.0, 2.0]) block(R, 0.08, 1.5, 0.06, col("winFrame", "#c8ced8"), O(x, 1.0, -2.96));
  // neon tubes
  for (const x of [-5, -1.5, 1.8]) for (const z of [-1, 2.5]) { const n = add(R, BOX(1.4, 0.05, 0.16), basic(new THREE.Color(2.4, 2.5, 2.5)), O(x, 2.87, z), [0, 0, 0], false); n.layers.set(NOINK); }
  S.officeLight = new THREE.PointLight("#f2f8ff", 0, 12, 1.1); S.officeLight.position.set(...O(-1, 2.6, 1)); R.add(S.officeLight);
  const desk = (x: number, z: number, key: string, flip = 1, mx = -0.15) => { // flip -1: the screen faces -z (she sits behind the desk, facing the room)
    block(R, 1.5, 0.05, 0.75, col("odesk", "#eef0f2"), O(x, 0.74, z)); for (const sx of [-0.7, 0.7]) block(R, 0.05, 0.74, 0.7, col("odeskLeg", "#8a95a8"), O(x + sx, 0, z));
    block(R, 0.5, 0.32, 0.03, col("mon", "#1c1c24"), O(x + mx, 0.9, z - 0.25 * flip)); const s = add(R, PL(0.46, 0.28), basic(new THREE.Color(0.35, 0.55, 0.8)), O(x + mx, 1.06, z - 0.233 * flip), [0, flip > 0 ? 0 : Math.PI, 0], false); s.layers.set(NOINK);
    block(R, 0.05, 0.16, 0.05, col("mon", "#1c1c24"), O(x + mx, 0.74, z - 0.27 * flip)); block(R, 0.4, 0.02, 0.14, col("kbd", "#3a3a44"), O(x - 0.05 * flip, 0.79, z + 0.05 * flip));
    void key;
  };
  desk(0, 0, "you"); desk(-2.2, 0, "a"); desk(2.2, 0, "b"); desk(0, 2.6, "c"); desk(-2.2, 2.6, "d"); desk(-4.5, 0, "win", -1, 0.42); desk(-4.5, 2.6, "e");
  for (const [x, z, f] of [[0, 0.62, 1], [2.2, 0.62, 1], [0, 3.22, 1], [-2.2, 3.22, 1], [-2.2, 0.62, 1], [-4.5, -0.62, -1]] as [number, number, number][]) { block(R, 0.48, 0.08, 0.46, col("ochair", "#3a4a6a"), O(x, 0.45, z)); block(R, 0.46, 0.55, 0.06, col("ochair", "#3a4a6a"), O(x, 0.55, z + 0.22 * f)); cyl(R, 0.03, 0.03, 0.45, col("chairLeg", "#2a2a32"), O(x, 0, z)); }
  // a divider behind the winner's desk (the calendar hangs on it)
  block(R, 2.2, 1.75, 0.06, col("divider", "#7a8aa8"), O(-4.7, 0, -1.45)); block(R, 2.24, 0.05, 0.1, col("chrome", "#c8ced8"), O(-4.7, 1.75, -1.45));
  // your desk: a pedestal with a drawer (it opens toward you, +z), a mug, a pen pot
  block(R, 0.42, 0.7, 0.6, col("ped", "#c8ced8"), O(0.5, 0, 0.02));
  S.deskDrawer = new THREE.Group(); S.deskDrawer.position.set(...O(0.5, 0.58, 0.02)); R.add(S.deskDrawer);
  block(S.deskDrawer, 0.38, 0.12, 0.56, col("drawerIn2", "#e0e4ea"), [0, 0, 0]); block(S.deskDrawer, 0.4, 0.15, 0.02, col("drawerFace2", "#aab4c4"), [0, -0.015, 0.3]); block(S.deskDrawer, 0.12, 0.02, 0.02, col("chrome", "#c8ced8"), [0, 0.06, 0.315]);
  cyl(R, 0.04, 0.045, 0.1, col("mug", "#e0392c"), O(-0.5, 0.765, 0.15)); cyl(R, 0.035, 0.035, 0.12, col("penpot", "#2a5ac8"), O(-0.62, 0.765, -0.15));
  const bin = add(R, new THREE.CylinderGeometry(0.15, 0.12, 0.32, 18, 1, true), lam("embin", () => ({ color: "#8a95a8", side: THREE.DoubleSide })), O(-0.95, 0.16, 0.45)); void bin;
  // the winner's corner: the wall calendar by her desk, the pages that fly
  const cal = new THREE.Group(); cal.position.set(...O(-5.15, 1.32, -1.415)); R.add(cal); S.calendar = cal;
  card(cal, textTex("calBack", 256, 360, "#c9362c", [["", 0.5, "#fff", 10]]), 0.5, 0.7, [0, 0, 0.002], 0);
  S.pages = [];
  const months = ["JANVIER", "MARS", "JUIN", "SEPTEMBRE", "DÉCEMBRE", "AVRIL", "AOÛT", "NOVEMBRE", "FÉVRIER", "MAI", "JUILLET", "OCTOBRE"];
  months.forEach((m, i) => {
    const t = ctex("em_page" + i, 256, 330, (g) => {
      g.fillStyle = "#fbf6e6"; g.fillRect(0, 0, 256, 330); g.fillStyle = "#c9362c"; g.fillRect(0, 0, 256, 64); g.fillStyle = "#ffffff"; g.font = '900 34px "Luckiest Guy", "Arial Black", Arial, sans-serif'; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(m, 128, 34, 236);
      g.fillStyle = "#241726"; g.font = "700 22px Arial"; g.fillText(String(2021 + Math.floor(i / 2)), 128, 90);
      g.strokeStyle = "rgba(60,40,60,0.4)"; g.lineWidth = 2; for (let j = 0; j < 5; j++) for (let k = 0; k < 7; k++) g.strokeRect(14 + k * 33, 110 + j * 42, 30, 38);
    });
    const p = card(cal, t, 0.46, 0.6, [0, -0.04, 0.004 + (months.length - i) * 0.0008], 0); p.renderOrder = 3; S.pages!.push(p);
  });
  // a water cooler, a plant, a printer
  cyl(R, 0.16, 0.16, 1.0, col("cooler", "#f0f2f4"), O(3.8, 0, -2.4)); cyl(R, 0.15, 0.15, 0.4, lam("emwater", () => ({ color: "#8ac8f0", transparent: true, opacity: 0.7 })), O(3.8, 1.0, -2.4));
  cyl(R, 0.2, 0.24, 0.4, col("pot", "#e8e0d0"), O(-7.4, 0, -2.4)); for (let k = 0; k < 5; k++) add(R, new THREE.SphereGeometry(0.26, 14, 10), col("leaf", "#3f8a4a"), O(-7.4 + Math.cos(k * 1.3) * 0.18, 0.7 + (k % 2) * 0.3, -2.4 + Math.sin(k * 1.3) * 0.18));
  { // detail pass: the right wall (door, whiteboard, clock, a print), frames and shelves on the left, cabinets, a printer, blinds, the desks' clutter
    wallP(R, "or", wallT, [5, -3], [5, 6], 0, 2.9, 2.5);
    const sk = col("oskirt", "#8a95a8"); block(R, 13, 0.1, 0.02, sk, O(-1.5, 0, -2.99)); block(R, 0.02, 0.1, 9, sk, O(-7.99, 0, 1.5)); block(R, 0.02, 0.1, 9, sk, O(4.99, 0, 1.5));
    block(R, 0.03, 2.2, 1.1, col("doorFrameO", "#8a95a8"), O(4.985, 0, 1.6)); block(R, 0.04, 2.1, 0.95, col("doorO", "#b88a5a"), O(4.95, 0, 1.6)); block(R, 0.06, 0.03, 0.14, col("chrome", "#c8ced8"), O(4.91, 1.0, 1.25));
    const wb = ctex("em_whiteboard", 768, 400, (g) => {
      g.fillStyle = "#fbfbf8"; g.fillRect(0, 0, 768, 400); g.lineWidth = 6; g.strokeStyle = "#2a5ac8"; g.beginPath(); g.moveTo(60, 330); g.lineTo(60, 80); g.moveTo(60, 330); g.lineTo(360, 330); g.stroke();
      g.strokeStyle = "#e0392c"; g.beginPath(); g.moveTo(70, 300); g.lineTo(150, 250); g.lineTo(220, 270); g.lineTo(340, 120); g.stroke();
      g.fillStyle = "#241726"; g.font = "700 40px 'Comic Sans MS', Arial"; g.fillText("RÉUNION 10H", 420, 110); g.fillText("→ budget", 440, 180); g.fillText("→ planning", 440, 240);
      for (const [x, y, c] of [[600, 280, "#f2e060"], [680, 300, "#f2a0c0"]] as [number, number, string][]) { g.fillStyle = c; g.fillRect(x, y, 70, 70); }
    });
    block(R, 0.04, 1.05, 1.9, col("wbFrame", "#c8ced8"), O(4.98, 1.0, -1.3)); card(R, wb, 1.8, 0.95, O(4.955, 1.525, -1.3), -Math.PI / 2); block(R, 0.08, 0.03, 0.6, col("wbFrame", "#c8ced8"), O(4.93, 0.98, -1.3));
    clock(R, O(4.98, 2.35, 3.6), -Math.PI / 2, 0.2); framed(R, artTex("o2", 0), 0.6, 0.8, O(4.97, 1.6, 4.7), -Math.PI / 2);
    framed(R, artTex("o1", 2), 0.9, 0.65, O(-7.97, 1.65, 0.8), Math.PI / 2); framed(R, artTex("o3", 1), 0.6, 0.8, O(-7.97, 1.6, 2.3), Math.PI / 2, "#c8ced8");
    books(R, O(-7.85, 1.3, 4.2), Math.PI / 2, 1.2, 3); books(R, O(-7.85, 1.75, 4.2), Math.PI / 2, 1.2, 5);
    clock(R, O(3.6, 2.3, -2.98), 0, 0.2);
    for (const x of [-6.6, -6.1]) { block(R, 0.46, 1.32, 0.55, col("cab", "#aab4c4"), O(x, 0, -2.7)); for (let k = 0; k < 4; k++) { block(R, 0.42, 0.012, 0.01, col("cabLine", "#7a8598"), O(x, 0.33 * k + 0.32, -2.42)); block(R, 0.12, 0.025, 0.02, col("chrome", "#c8ced8"), O(x, 0.33 * k + 0.18, -2.42)); } }
    block(R, 0.55, 0.72, 0.9, col("cab", "#aab4c4"), O(4.68, 0, 3.0)); block(R, 0.48, 0.3, 0.6, col("printer", "#e4e6ea"), O(4.66, 0.72, 3.0)); block(R, 0.3, 0.02, 0.44, col("paper", "#fbfaf6"), O(4.6, 1.02, 3.0)); block(R, 0.04, 0.05, 0.16, col("printerPanel", "#3a3a44"), O(4.4, 0.92, 2.8));
    const blind = ctex("em_blind", 512, 128, (g) => { g.fillStyle = "#ece8de"; g.fillRect(0, 0, 512, 128); g.fillStyle = "#cfc9bc"; for (let y = 0; y < 128; y += 16) g.fillRect(0, y, 512, 3); });
    card(R, blind, 2.92, 0.5, O(-2.5, 2.2, -2.95), 0); card(R, blind, 2.92, 0.28, O(0.5, 2.31, -2.95), 0);
    add(R, new THREE.CylinderGeometry(0.045, 0.045, 6.1, 16), col("blindRoll", "#e8e4da"), O(-1.0, 2.5, -2.93), [0, 0, Math.PI / 2]);
    for (const [x, z, k] of [[-2.2, 0, 1], [2.2, 0, 2], [0, 2.6, 3], [-2.2, 2.6, 4], [-4.5, 2.6, 5]] as [number, number, number][]) {
      block(R, 0.24, 0.03, 0.3, col("papers", "#fbfaf6"), O(x + 0.47, 0.79, z + 0.1)); block(R, 0.25, 0.03, 0.32, col("folder" + (k % 3), ["#2a5ac8", "#e0392c", "#f2c230"][k % 3]), O(x + 0.5, 0.82, z + 0.09));
      block(R, 0.14, 0.05, 0.18, col("phone", "#2a2a32"), O(x + 0.45, 0.79, z - 0.2));
      if (k % 2) plant(R, O(x - 0.6, 0.79, z - 0.15), 0.33, "#2a5ac8"); else { cyl(R, 0.04, 0.045, 0.1, col("mug2", "#2bb3a0"), O(x - 0.55, 0.79, z + 0.12)); framed(R, artTex("ph" + k, 2), 0.12, 0.16, O(x - 0.6, 0.98, z - 0.2), 0.3); }
    }
  }
};

// ---------------- the English street: brick terraces, a grey sky, the bin lorry
const ukFacade = (key: string, w: number, h: number, door: string) => ctex("em_uk" + key, 1024, Math.round(1024 * h / w), (g, r) => {
  const H = Math.round(1024 * h / w), m = 1024 / w;
  const bw = 0.23 * m, bh = 0.075 * m; g.fillStyle = "#d9c8b0"; g.fillRect(0, 0, 1024, H);
  for (let y = 0, row = 0; y < H; y += bh, row++) for (let x = -(row % 2) * bw / 2; x < 1024; x += bw) { const c = new THREE.Color("#a8553f").offsetHSL((r() - 0.5) * 0.03, (r() - 0.5) * 0.12, (r() - 0.5) * 0.12); g.fillStyle = "#" + c.getHexString(); g.fillRect(x + 2, y + 2, bw - 4, bh - 4); }
  const win = (cx: number, by: number) => { const ww = 1.0 * m, wh = 1.45 * m; g.fillStyle = "#f4f0e6"; g.fillRect(cx - ww / 2 - 10, by - wh - 10, ww + 20, wh + 20); g.fillStyle = "#3a4a66"; g.fillRect(cx - ww / 2, by - wh, ww, wh); g.fillStyle = "#f4f0e6"; g.fillRect(cx - ww / 2, by - wh / 2 - 6, ww, 12); g.fillRect(cx - 4, by - wh, 8, wh); g.fillStyle = "#e8e0d0"; g.fillRect(cx - ww / 2 - 18, by + 10, ww + 36, 16); };
  win(0.32 * 1024, H - 0.9 * m); win(0.32 * 1024, H - 3.6 * m); win(0.75 * 1024, H - 3.6 * m);
  g.fillStyle = door; g.fillRect(0.68 * 1024, H - 2.2 * m, 0.95 * m, 2.2 * m); g.fillStyle = "#f4f0e6"; g.fillRect(0.68 * 1024 - 10, H - 2.2 * m - 30, 0.95 * m + 20, 20); g.fillStyle = "#e3b84a"; g.fillRect(0.68 * 1024 + 0.47 * m - 20, H - 1.3 * m, 40, 10);
});
const buildUK = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = UK;
  const O = (x: number, y: number, z: number): V3 => at(UK, x, y, z);
  floor(R, "ukPave", slabTex, -50, 50, -0.2, 3.6, 0, 1.6);
  floor(R, "ukRoad", asphaltTex, -60, 60, 3.6, 10, -0.12, 6);
  block(R, 120, 0.12, 0.2, col("curb", "#b9b4ac"), O(0, -0.12, 3.5));
  const doors = ["#1f2a44", "#2f6a4a", "#8a2a2a", "#1c1c24", "#2a5ac8"];
  for (let i = 0; i < 12; i++) { const x = -33 + i * 5.5, w = 5.5, h = 6.4, m = lam("emukf" + (i % 5), () => ({ map: ukFacade("f" + (i % 5), w, h, doors[i % 5]) })); add(R, PL(w, h), m, O(x + w / 2, h / 2, -0.2), [0, 0, 0], false); block(R, 0.2, h + 0.3, 0.35, col("ukPier", "#8a4a36"), O(x, 0, -0.1)); }
  block(R, 70, 0.35, 0.6, col("ukGutter", "#3a3a44"), O(0, 6.4, -0.3)); block(R, 70, 6.8, 6, col("ukMass", "#8a4a36"), O(0, 0, -3.4), 0, false);
  for (let i = 0; i < 8; i++) { const x = -30 + i * 8; const g = new THREE.Group(); g.position.set(...O(x + (i % 2) * 1.2, 0, 0.6)); R.add(g); block(g, 0.6, 1.0, 0.7, col("wheelie" + (i % 3), ["#2a2a30", "#3a6a3a", "#2a5a8a"][i % 3]), [0, 0, 0]); block(g, 0.64, 0.06, 0.74, col("wheelieLid" + (i % 3), ["#1c1c22", "#2f5a2f", "#1f4a7a"][i % 3]), [0, 1.0, 0]); }
  for (let i = 0; i < 6; i++) { const x = -30 + i * 12; const g = new THREE.Group(); g.position.set(...O(x, 0, 12)); R.add(g); block(g, 8, 6.2, 4, col("ukFar" + (i % 3), ["#9a5040", "#a86a50", "#8a4a40"][i % 3]), [0, 0, 0], 0, false); }
  // the refuse lorry (author v3: « la scène de l'éboueur, 10 fois mieux »): a white cab-over with a big windscreen, the green body
  // with ribs and the council livery, the rear hopper (its black mouth, a steel lip, red and yellow chevrons), rear lights, amber
  // beacons that flash (world.ts), the back steps with yellow grab rails, three axles; the bin lift is its own group (world.ts)
  const Tk = new THREE.Group(); R.add(Tk); S.truck = Tk;
  const green = col("lorry", "#3f8a4a"), dkG = col("lorryDk", "#2f6a3a"), white = col("lorryCab", "#f4f2ec"), steel = col("steel", "#8a929c"), blk = col("lorryBlk", "#1f2026");
  block(Tk, 7.9, 0.3, 1.0, blk, [-0.05, 0.55, 0]); // chassis
  for (const [x, s] of [[2.75, 1], [-1.55, 1], [-2.6, 1], [2.75, -1], [-1.55, -1], [-2.6, -1]] as [number, number][]) { add(Tk, new THREE.CylinderGeometry(0.5, 0.5, 0.36, 26), col("tyre", "#1c1c22"), [x, 0.5, s * 1.04], [Math.PI / 2, 0, 0]); add(Tk, new THREE.CylinderGeometry(0.24, 0.24, 0.37, 18), steel, [x, 0.5, s * 1.045], [Math.PI / 2, 0, 0]); }
  for (const x of [2.75, -2.07]) block(Tk, x > 0 ? 1.3 : 2.3, 0.12, 2.5, dkG, [x, 1.04, 0]); // mudguards
  // the cab: x 2.0 .. 3.95
  block(Tk, 1.95, 2.2, 2.4, white, [2.97, 0.82, 0]); block(Tk, 1.85, 0.12, 2.3, white, [2.92, 3.02, 0]);
  { const ws = add(Tk, PL(2.1, 1.0), basic("#2a3a58"), [3.955, 2.3, 0], [0, Math.PI / 2, 0], false); ws.layers.set(NOINK); const hl = add(Tk, PL(0.5, 0.75), basic("#5a7aa0"), [3.957, 2.4, -0.55], [0, Math.PI / 2, 0.5], false); hl.layers.set(NOINK); }
  block(Tk, 0.06, 0.07, 2.3, blk, [3.96, 1.78, 0]); block(Tk, 0.06, 0.07, 2.3, blk, [3.96, 2.8, 0]); // windscreen rubbers
  block(Tk, 0.05, 0.5, 1.7, blk, [3.97, 1.0, 0]); for (let k = 0; k < 5; k++) block(Tk, 0.055, 0.03, 1.6, steel, [3.975, 1.06 + k * 0.09, 0]); // grille
  block(Tk, 0.25, 0.3, 2.45, blk, [4.0, 0.55, 0]); // bumper
  for (const s of [-1, 1]) {
    const hlm = add(Tk, BOX(0.04, 0.16, 0.3), basic(new THREE.Color(2.2, 2.1, 1.8)), [3.98, 1.0, s * 0.95], [0, 0, 0], false); hlm.layers.set(NOINK);
    const sw = add(Tk, PL(1.0, 0.75), basic("#2a3a58"), [3.15, 2.3, s * 1.205], [0, s > 0 ? 0 : Math.PI, 0], false); sw.layers.set(NOINK); // side windows
    block(Tk, 0.05, 0.05, 0.3, blk, [3.5, 2.2, s * 1.33]); block(Tk, 0.1, 0.38, 0.06, blk, [3.5, 2.0, s * 1.5]); // mirror
    block(Tk, 0.5, 0.06, 0.3, blk, [3.1, 0.62, s * 1.08]); // cab step
    block(Tk, 0.02, 1.95, 0.02, blk, [2.55, 0.85, s * 1.205]); // door line
  }
  // the body: x -3.35 .. 1.95, a rounded roof, ribs, the livery
  block(Tk, 5.3, 2.05, 2.44, green, [-0.7, 0.85, 0]);
  { const roof = add(Tk, new THREE.CylinderGeometry(1.22, 1.22, 5.3, 32, 1, false, 0, Math.PI), green, [-0.7, 2.9, 0], [0, 0, Math.PI / 2]); roof.scale.set(0.3, 1, 1); } // a low rounded roof (x is the height once turned)
  for (let x = -3.0; x < 1.9; x += 0.98) for (const s of [-1, 1]) block(Tk, 0.07, 2.05, 0.04, dkG, [x, 0.85, s * 1.235]);
  block(Tk, 5.32, 0.45, 2.46, white, [-0.7, 1.5, 0]);
  for (const s of [-1, 1]) { card(Tk, textTex("council", 1024, 200, "#3f8a4a", [["CITY COUNCIL  •  RECYCLING", 0.55, "#ffffff", 80]]), 3.9, 0.55, [-0.9, 2.45, s * 1.26], s > 0 ? 0 : Math.PI);
  }
  // the hopper and tailgate: x -4.05 .. -3.35
  block(Tk, 0.72, 2.55, 2.5, dkG, [-3.7, 0.72, 0]); block(Tk, 0.6, 0.35, 2.3, dkG, [-3.65, 3.27, 0]);
  { const mouth = add(Tk, PL(2.0, 0.62), basic("#121216"), [-4.066, 1.26, 0], [0, -Math.PI / 2, 0], false); mouth.layers.set(NOINK); }
  block(Tk, 0.1, 0.08, 2.1, steel, [-4.08, 1.55, 0]); block(Tk, 0.1, 0.08, 2.1, steel, [-4.08, 0.9, 0]);
  const chev = ctex("em_chevrons", 512, 256, (g) => { g.fillStyle = "#f2c230"; g.fillRect(0, 0, 512, 256); g.fillStyle = "#d0302a"; for (let x = -256; x < 768; x += 96) { g.beginPath(); g.moveTo(x, 256); g.lineTo(x + 48, 256); g.lineTo(x + 304, 0); g.lineTo(x + 256, 0); g.closePath(); g.fill(); } });
  card(Tk, chev, 2.1, 0.95, [-4.062, 2.25, 0], -Math.PI / 2);
  for (const s of [-1, 1]) {
    for (const [y, c] of [[0.85, new THREE.Color(2.4, 0.15, 0.1)], [1.02, new THREE.Color(2.4, 1.0, 0.1)]] as [number, THREE.Color][]) { const l = add(Tk, BOX(0.05, 0.14, 0.24), basic(c), [-4.07, y, s * 1.08], [0, 0, 0], false); l.layers.set(NOINK); }
    block(Tk, 0.3, 0.05, 0.36, steel, [-4.2, 0.48, s * RCV.stepZ]); // the back steps
    tubeAB(Tk, [-4.1, 0.9, s * 1.2], [-4.1, 2.35, s * 1.2], col("rail", "#f2c230"), 0.03); // the grab rails
  }
  { const g = new THREE.Group(); g.position.set(-4.08, 0.62, -RCV.liftZ); Tk.add(g); block(g, 0.06, 0.32, 0.66, blk, [0, 0, 0]); } // the other lift, down
  // amber beacons: two on the cab roof, two on the tailgate (they flash in world.ts)
  S.beacons = [];
  for (const [x, y, z] of [[3.45, 3.1, 0.75], [3.45, 3.1, -0.75], [-3.7, 3.45, 0.95], [-3.7, 3.45, -0.95]] as V3[]) {
    block(Tk, 0.2, 0.05, 0.2, blk, [x, y - 0.05, z]); const m = basic(new THREE.Color(2.6, 1.2, 0.1)); S.beacons.push(m);
    const b = add(Tk, new THREE.CylinderGeometry(0.08, 0.09, 0.16, 16), m, [x, y + 0.08, z], [0, 0, 0], false); b.layers.set(NOINK);
  }
  // the bin lift (pavement side): its carriage and arms, posed about the tipping pivot in world.ts
  S.lift = new THREE.Group(); R.add(S.lift);
  block(S.lift, 0.07, 0.34, 0.7, blk, [-0.04, -0.42, 0]); for (const s of [-1, 1]) { block(S.lift, 0.62, 0.09, 0.09, steel, [-0.36, -0.36, s * 0.3]); block(S.lift, 0.09, 0.36, 0.09, steel, [-0.06, -0.3, s * 0.3]); }
  for (let k = 0; k < 4; k++) block(S.lift, 0.09, 0.04, 0.05, steel, [0.0, -0.06, -0.24 + k * 0.16]); // the comb that takes the bin's lip
  { // detail pass: lamp posts, drainpipes, a red pillar box
    const lp = col("ukLamp", "#1f2a2a");
    for (const x of [-27, -16, -5, 18, 29]) { cyl(R, 0.08, 0.06, 4.0, lp, O(x, 0, 3.0)); block(R, 0.08, 0.08, 0.6, lp, O(x, 3.9, 2.75)); block(R, 0.3, 0.38, 0.3, lp, O(x, 3.62, 2.5)); const l = add(R, BOX(0.22, 0.26, 0.22), basic(new THREE.Color(1.5, 1.4, 1.1)), O(x, 3.8, 2.5), [0, 0, 0], false); l.layers.set(NOINK); }
    for (let i = 0; i < 12; i++) cyl(R, 0.05, 0.05, 6.3, col("ukPipe", "#2a2a30"), O(-33 + i * 5.5 + 0.35, 0, 0.0), 10);
    cyl(R, 0.24, 0.24, 1.25, col("pillar", "#c9302c"), O(9.5, 0, 0.55)); add(R, new THREE.SphereGeometry(0.26, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), col("pillar", "#c9302c"), O(9.5, 1.25, 0.55)); block(R, 0.22, 0.04, 0.05, col("pillarSlot", "#1c1c22"), O(9.5, 1.0, 0.79));
  }
};

// ---------------- the villa, the cars, the party (three quick shots)
const buildVilla = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = VILLA;
  const O = (x: number, y: number, z: number): V3 => at(VILLA, x, y, z);
  floor(R, "villaF", () => tileTex("villa", "#f4ece0", "#e8dccb", 6), -14, 14, -8, 10, 0, 3);
  block(R, 12, 3.2, 6, col("villaW", "#fbfaf6"), O(1, 0, -5)); block(R, 7, 2.8, 5, col("villaW", "#fbfaf6"), O(-1.5, 3.2, -5.5)); block(R, 12.6, 0.25, 6.6, col("villaRoof", "#e6e2da"), O(1, 3.2, -5)); block(R, 7.6, 0.25, 5.6, col("villaRoof", "#e6e2da"), O(-1.5, 6.0, -5.5));
  const glass = new THREE.MeshBasicMaterial({ map: ctex("em_villaGlass", 256, 256, (g) => { const s = g.createLinearGradient(0, 0, 256, 256); s.addColorStop(0, "#a8d0f0"); s.addColorStop(0.42, "#4a7ab0"); s.addColorStop(0.47, "#9cc4e8"); s.addColorStop(0.55, "#3a6aa0"); s.addColorStop(1, "#24406a"); g.fillStyle = s; g.fillRect(0, 0, 256, 256); }) });
  for (const x of [-3.5, 0, 3.5]) { const w = add(R, PL(2.6, 2.4), glass, O(x + 1, 1.4, -1.99), [0, 0, 0], false); w.layers.set(NOINK); }
  block(R, 7, 0.3, 3.4, col("poolRim", "#f4f2ec"), O(0.5, 0, 1.3));
  S.water = basic(new THREE.Color(0.3, 0.85, 1.15));
  const w = add(R, PL(6.4, 2.8), S.water, O(0.5, 0.305, 1.3), [-Math.PI / 2, 0, 0], false); w.layers.set(NOINK);
  palm(R, O(-5.2, 0, 1.0), 6.0, 0.12); palm(R, O(6.2, 0, 0.0), 6.6, -0.1); palm(R, O(-2.9, 0, -0.9), 5.2, 0.15); palm(R, O(4.1, 0, -1.0), 5.6, -0.12);
  for (const x of [-2.2, -0.6]) { block(R, 0.7, 0.35, 1.9, col("lounger", "#ffffff"), O(x, 0, 4.2)); block(R, 0.7, 0.5, 0.08, col("lounger", "#ffffff"), O(x, 0.35, 3.3), 0); }
  const sg = ctex("em_sunGlow", 256, 256, (q) => { const r = q.createRadialGradient(128, 128, 6, 128, 128, 126); r.addColorStop(0, "rgba(255,250,220,1)"); r.addColorStop(0.3, "rgba(255,220,140,0.5)"); r.addColorStop(1, "rgba(255,200,120,0)"); q.fillStyle = r; q.fillRect(0, 0, 256, 256); });
  S.sunGlow = add(R, PL(8, 8), new THREE.MeshBasicMaterial({ map: sg, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }), O(6, 13, -20), [0, 0, 0], false); S.sunGlow.layers.set(NOINK);
  { // detail pass: frames and mullions, the upper windows and glass balcony, sconces, a deck, a tall plant, the pool ladder, towels, a parasol
    const fr = col("villaFrame", "#3a3d46");
    for (const x of [-2.5, 1, 4.5]) { const c = O(x, 0, -1.965); block(R, 2.72, 0.08, 0.07, fr, [c[0], 0.16, c[2]]); block(R, 2.72, 0.08, 0.07, fr, [c[0], 2.56, c[2]]); for (const dx of [-1.32, 0, 1.32]) block(R, 0.07, 2.4, 0.07, fr, [c[0] + dx, 0.2, c[2]]); }
    for (const x of [-3.3, 0.3]) { const w = add(R, PL(1.8, 1.6), glass, O(x, 4.4, -2.99), [0, 0, 0], false); w.layers.set(NOINK); const c = O(x, 0, -2.97); block(R, 1.9, 0.07, 0.06, fr, [c[0], 3.57, c[2]]); block(R, 1.9, 0.07, 0.06, fr, [c[0], 5.2, c[2]]); for (const dx of [-0.92, 0.92]) block(R, 0.07, 1.6, 0.06, fr, [c[0] + dx, 3.6, c[2]]); }
    const gl = add(R, PL(7, 0.95), lam("emBalcony", () => ({ color: "#bfe0f0", transparent: true, opacity: 0.35, side: THREE.DoubleSide })), O(-1.5, 3.45 + 0.48, -2.1), [0, 0, 0], false); gl.layers.set(NOINK);
    block(R, 7.05, 0.05, 0.06, col("chrome", "#c8ced8"), O(-1.5, 4.42, -2.1)); for (const x of [-5, -3.25, -1.5, 0.25, 2]) block(R, 0.04, 0.97, 0.04, col("chrome", "#c8ced8"), O(x, 3.45, -2.1));
    for (const x of [-0.75, 2.75]) { block(R, 0.12, 0.22, 0.08, col("sconce", "#2a2a30"), O(x, 2.05, -1.96)); const l = add(R, BOX(0.08, 0.06, 0.06), basic(new THREE.Color(1.8, 1.6, 1.2)), O(x, 2.3, -1.93), [0, 0, 0], false); l.layers.set(NOINK); }
    floor(R, "villaDeck", planksHD, -5, 7, -1.95, -0.3, 0.006, 2.2);
    cyl(R, 0.28, 0.22, 0.6, col("potV", "#3a3d46"), O(-0.75, 0, -1.55)); add(R, new THREE.ConeGeometry(0.32, 1.5, 10), col("cypress", "#2f6a3a"), O(-0.75, 1.3, -1.55));
    for (const s of [-1, 1]) add(R, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0, 0.05, 0.2], [0, 0.7, 0.08], [0, 0.85, -0.12], [0, 0.6, -0.34], [0, 0.3, -0.38]].map(([a, b, c]) => new THREE.Vector3(...O(-1.8 + s * 0.24 + a, b, c - 0.08)))), 24, 0.022, 8), col("chrome", "#c8ced8"), [0, 0, 0]);
    for (const [x, c] of [[-2.2, "#e0392c"], [-0.6, "#2a5ac8"]] as [number, string][]) block(R, 0.5, 0.025, 1.2, col("towel" + c.slice(1), c), O(x, 0.35, 4.5));
    cyl(R, 0.03, 0.03, 2.3, col("chrome", "#c8ced8"), O(-1.4, 0, 5.6)); add(R, new THREE.ConeGeometry(1.3, 0.45, 8), col("parasol", "#f4efe4"), O(-1.4, 2.45, 5.6));
  }
};
const car = (R: THREE.Object3D, p: V3, yaw: number, c: string, key: string) => {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.y = yaw; R.add(g);
  const m = lam("emcar" + key, () => ({ color: c })), glassM = col("carGlass", "#1c2a44");
  block(g, 4.3, 0.55, 1.9, m, [0, 0.3, 0]); add(g, BOX(2.0, 0.5, 1.7), glassM, [-0.25, 1.05, 0], [0, 0, 0]);
  add(g, BOX(1.0, 0.08, 1.7), m, [-0.15, 1.31, 0]); add(g, BOX(0.9, 0.06, 1.72), m, [0.85, 1.05, 0], [0, 0, -0.5]);
  for (const x of [-1.4, 1.4]) for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(0.34, 0.34, 0.26, 20), col("tyre", "#1c1c22"), [x, 0.34, s * 0.92], [Math.PI / 2, 0, 0]);
  for (const s of [-1, 1]) { const l = add(g, BOX(0.04, 0.1, 0.4), basic(new THREE.Color(2, 1.9, 1.6)), [2.16, 0.55, s * 0.6], [0, 0, 0], false); l.layers.set(NOINK); }
  return g;
};
const buildCars = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = CARS;
  const O = (x: number, y: number, z: number): V3 => at(CARS, x, y, z);
  floor(R, "carsF", () => tileTex("cars", "#d8d4cc", "#cfcac0", 4), -16, 16, -10, 10, 0, 3);
  block(R, 30, 5, 1, col("carsWall", "#f4f0e8"), O(0, 0, -6)); card(R, textTex("garage", 1024, 160, "#2a2a30", [["GARAGE PRIVÉ", 0.55, "#f2c230", 100]]), 5, 0.8, O(0, 3.6, -5.48), 0);
  S.cars = [car(R, O(-2.6, 0, -0.6), 0.5, "#e0392c", "red"), car(R, O(2.3, 0, -0.7), -0.4, "#f2c230", "yellow"), car(R, O(0.3, 0, -3.8), 0, "#1c1c24", "black")];
  { // detail pass: bay lines, a stripe and light bars on the wall, a roller door, tyres, a tool chest
    for (const x of [-4.9, -0.2, 4.5]) add(R, PL(0.1, 7), col("bayLine", "#f2c230"), O(x, 0.004, -2.0), [-Math.PI / 2, 0, 0], false);
    block(R, 30, 0.3, 0.02, col("carsStripe", "#2a2a30"), O(0, 1.2, -5.49));
    for (const x of [-6, -2, 2, 6]) { const l = add(R, BOX(1.6, 0.08, 0.06), basic(new THREE.Color(2.0, 2.0, 1.9)), O(x, 3.0, -5.47), [0, 0, 0], false); l.layers.set(NOINK); }
    const roll = ctex("em_roller", 256, 256, (g) => { g.fillStyle = "#b8bec8"; g.fillRect(0, 0, 256, 256); g.fillStyle = "#8a909c"; for (let y = 0; y < 256; y += 18) g.fillRect(0, y, 256, 4); });
    block(R, 3.0, 2.9, 0.05, col("rollFrame", "#3a3a44"), O(-4.6, 0, -5.48)); card(R, roll, 2.8, 2.8, O(-4.6, 1.4, -5.44), 0);
    for (const [x, n] of [[4.4, 4], [5.2, 3]] as [number, number][]) for (let k = 0; k < n; k++) { add(R, new THREE.TorusGeometry(0.3, 0.12, 10, 24), col("tyre", "#1c1c22"), O(x, 0.12 + k * 0.24, -5.0), [Math.PI / 2, 0, 0]); }
    block(R, 1.1, 1.0, 0.5, col("toolChest", "#c9302c"), O(-1.8, 0, -5.2)); for (let k = 0; k < 4; k++) block(R, 1.0, 0.012, 0.01, col("cabLine", "#7a8598"), O(-1.8, 0.22 + k * 0.2, -4.945));
  }
};
const buildParty = (R: THREE.Object3D, S: Partial<Sets>) => {
  ORG = PARTY;
  const O = (x: number, y: number, z: number): V3 => at(PARTY, x, y, z);
  floor(R, "partyF", () => tileTex("party", "#2a2440", "#3a2a5a", 6), -10, 10, -6, 8, 0, 2);
  wallP(R, "pb", () => plainTex("partyW", "#241a3a", 0.06, 0.12), [-10, -4], [10, -4], 0, 4, 2.5);
  const D = new THREE.Group(); D.position.set(...O(0, 3.2, 0)); R.add(D); S.disco = D;
  const mir = ctex("em_mirror", 512, 256, (g, r) => { for (let j = 0; j < 16; j++) for (let i = 0; i < 32; i++) { const v = 140 + r() * 115; g.fillStyle = `rgb(${v},${v},${v + 10})`; g.fillRect(i * 16, j * 16, 15, 15); } });
  add(D, new THREE.SphereGeometry(0.42, 32, 20), lam("emdisco", () => ({ map: mir, emissive: new THREE.Color("#4a4a5a") })), [0, 0, 0]); cyl(R, 0.01, 0.01, 1.0, col("cord", "#2a2a30"), O(0, 3.6, 0));
  S.partyLights = [];
  ["#ff4f8b", "#4fd0ff", "#f2c230"].forEach((c, i) => { const l = new THREE.PointLight(c, 0, 9, 1.2); l.position.set(...O(-2.5 + i * 2.5, 2.6, 1.0)); R.add(l); S.partyLights!.push(l); });
  block(R, 2.2, 1.0, 0.7, col("djDesk", "#1c1c24"), O(0, 0, -3.2)); card(R, textTex("dj", 512, 160, "#1c1c24", [["PARTY", 0.55, "#ff4f8b", 110]]), 1.6, 0.5, O(0, 0.55, -2.84), 0);
  { // detail pass: string lights along the back wall, balloons
    const cols = ["#ff4f8b", "#4fd0ff", "#f2c230", "#7aff8a"];
    for (let i = 0; i < 40; i++) { const x = -9 + i * 0.45, y = 3.4 - 0.35 * Math.sin(((i % 10) / 10) * Math.PI); const c = new THREE.Color(cols[i % 4]).multiplyScalar(2.2); const b = add(R, new THREE.SphereGeometry(0.05, 8, 6), basic(c), O(x, y, -3.95), [0, 0, 0], false); b.layers.set(NOINK); }
    for (const [x, z, c] of [[-6, -3.5, "#ff4f8b"], [-5.5, -3.3, "#f2c230"], [5.5, -3.4, "#4fd0ff"], [6.1, -3.2, "#ff4f8b"], [-3.0, -3.6, "#4fd0ff"], [3.4, -3.6, "#f2c230"]] as [number, number, string][]) { add(R, new THREE.SphereGeometry(0.28, 16, 12), col("balloon" + c.slice(1), c), O(x, 2.6 + (x % 1) * 0.3, z)); cyl(R, 0.004, 0.004, 1.7, col("cord", "#2a2a30"), O(x, 0.6, z)); }
  }
};

/** the fireworks and the confetti of the opening (author, v2 feedback: « des confettis qui sortent de feux d'artifice »):
 *  unlit, no ink, posed in world.ts. Sparks: SPARKS per shell + one launch streak per shell; the streaks are HDR (bloom). */
export const SPARKS = 56, NCONF = 3 * 110;
const CONFC = ["#e0392c", "#2a5ac8", "#f2c230", "#2bb3a0", "#ff5aa8", "#ffffff", "#8a4ad8", "#ff8a2a"];
const buildFx = (R: THREE.Object3D, S: Partial<Sets>) => {
  const conf = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.04), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NCONF);
  const spark = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ fog: false }), FW.length * (SPARKS + 1));
  const c = new THREE.Color();
  for (let i = 0; i < NCONF; i++) conf.setColorAt(i, untone(CONFC[(i * 5) % CONFC.length], c));
  FW.forEach((b, j) => {
    for (let i = 0; i < SPARKS; i++) spark.setColorAt(j * (SPARKS + 1) + i, c.set(i % 4 === 0 ? "#fff6dc" : b.c).multiplyScalar(2.6));
    spark.setColorAt(j * (SPARKS + 1) + SPARKS, c.set("#ffd9a0").multiplyScalar(2.2));
  });
  for (const m of [conf, spark]) { m.layers.set(NOINK); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.visible = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); R.add(m); }
  S.confetti = conf; S.sparks = spark;
};


// ---------------- the richness pass (author, v2 feedback 2026-12-18: « la ville plus détaillée, il y a des parties vides »,
// « fais en sorte que les environnements soient riches »). Everything is placed off the cameras' sight lines (checked on stills).
const tubeAB = (R: THREE.Object3D, a: V3, b: V3, m: THREE.Material, r = 0.022) => {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length();
  const o = add(R, new THREE.CylinderGeometry(r, r, L, 8), m, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o;
};
/** a city bike, along local x */
const bike = (R: THREE.Object3D, p: V3, yaw: number, c: string) => {
  const g = new THREE.Group(); g.position.set(...p); g.rotation.y = yaw; R.add(g);
  const tyre = col("bikeTyre", "#1c1c22"), fm = col("bike" + c.slice(1), c), bar = col("bikeBar", "#2a2a30");
  for (const x of [-0.52, 0.52]) { add(g, new THREE.TorusGeometry(0.32, 0.03, 8, 28), tyre, [x, 0.34, 0]); add(g, new THREE.CylinderGeometry(0.04, 0.04, 0.06, 10), bar, [x, 0.34, 0], [Math.PI / 2, 0, 0]); }
  const T: [V3, V3][] = [[[-0.52, 0.34, 0], [-0.05, 0.36, 0]], [[-0.05, 0.36, 0], [0.4, 0.78, 0]], [[-0.52, 0.34, 0], [-0.15, 0.78, 0]], [[-0.15, 0.78, 0], [0.4, 0.78, 0]], [[-0.05, 0.36, 0], [-0.15, 0.8, 0]], [[0.4, 0.78, 0], [0.52, 0.34, 0]], [[0.4, 0.78, 0], [0.36, 0.98, 0]]];
  for (const [a, b] of T) tubeAB(g, a, b, fm);
  tubeAB(g, [0.36, 0.98, -0.24], [0.36, 0.98, 0.24], bar, 0.018); block(g, 0.24, 0.05, 0.1, col("saddle", "#1c1c22"), [-0.17, 0.82, 0]);
  block(g, 0.3, 0.2, 0.28, col("bikeBasket", "#b8864a"), [0.5, 0.78, 0]);
};
/** a bistro table with two chairs (the chairs at ±x); the seat tops at 0.49 */
export const CAFE_SEAT = 0.49;
/** the bakery's terrace: table centres (FDJ-local x, z) */
export const CAFE: [number, number][] = [[DX + 6.2, 1.55], [DX + 8.0, 2.55], [DX + 9.8, 1.55], [DX + 11.6, 2.55]];
const bistro = (R: THREE.Object3D, p: V3) => {
  const leg = col("bistroLeg", "#2a2a30"), rattan = col("rattan", "#c8925a"), weave = col("rattanSeat", "#e0c48a");
  cyl(R, 0.03, 0.03, 0.72, leg, p, 10); add(R, new THREE.CylinderGeometry(0.32, 0.32, 0.035, 24), col("bistroTop", "#ece6da"), [p[0], p[1] + 0.735, p[2]]);
  add(R, new THREE.CylinderGeometry(0.2, 0.22, 0.025, 16), leg, [p[0], p[1] + 0.012, p[2]]);
  for (const s of [-1, 1]) {
    const c: V3 = [p[0] + s * 0.58, p[1], p[2]];
    block(R, 0.4, 0.045, 0.4, weave, [c[0], c[1] + 0.445, c[2]]); block(R, 0.045, 0.46, 0.4, rattan, [c[0] + s * 0.2, c[1] + 0.49, c[2]]);
    for (const [dx, dz] of [[-0.17, -0.17], [-0.17, 0.17], [0.17, -0.17], [0.17, 0.17]]) block(R, 0.03, 0.445, 0.03, rattan, [c[0] + dx, c[1], c[2] + dz]);
  }
  cyl(R, 0.035, 0.03, 0.065, col("cup", "#ffffff"), [p[0] + 0.1, p[1] + 0.752, p[2] - 0.06], 14); cyl(R, 0.06, 0.06, 0.008, col("cup", "#ffffff"), [p[0] + 0.1, p[1] + 0.752, p[2] - 0.06], 14);
  cyl(R, 0.03, 0.025, 0.12, col("glassG", "#bfe0d0"), [p[0] - 0.12, p[1] + 0.752, p[2] + 0.08], 12);
};
/** a market parasol */
const parasol = (R: THREE.Object3D, p: V3, c: string) => {
  cyl(R, 0.025, 0.025, 2.3, col("paraPole", "#efe8da"), p, 10);
  const cone = add(R, new THREE.ConeGeometry(1.25, 0.45, 8, 1, true), lam("empara" + c.slice(1), () => ({ color: c, side: THREE.DoubleSide })), [p[0], p[1] + 2.25, p[2]]); cone.castShadow = true;
};
/** a planter with a clipped shrub and flowers */
const planter = (R: THREE.Object3D, p: V3, w = 0.9, d = 0.45, flower = "#e0397a") => {
  block(R, w, 0.5, d, col("planter", "#5a4a3e"), p); block(R, w + 0.06, 0.05, d + 0.06, col("planterRim", "#7a6656"), [p[0], p[1] + 0.5, p[2]]);
  for (let k = 0; k < 3; k++) add(R, new THREE.SphereGeometry(0.24, 14, 10), col("shrub" + (k % 2), k % 2 ? "#4f9a4a" : "#3f8a42"), [p[0] + (k - 1) * w * 0.3, p[1] + 0.68 + 0.05 * (k % 2), p[2]]);
  for (let k = 0; k < 6; k++) add(R, new THREE.SphereGeometry(0.05, 8, 6), col("flower" + flower.slice(1), flower), [p[0] + (k / 5 - 0.5) * w * 0.85, p[1] + 0.86 + 0.06 * Math.sin(k * 2.3), p[2] + 0.12 * Math.cos(k * 1.7)]);
};
/** a wrought-iron balcony (a painted railing card) under a window, facing yaw */
const railTex = () => ctex("em_rail", 512, 256, (g) => {
  g.clearRect(0, 0, 512, 256); g.strokeStyle = "#1f2228"; g.lineCap = "round";
  g.lineWidth = 14; g.strokeRect(7, 7, 498, 242); g.lineWidth = 8;
  for (let x = 40; x < 500; x += 36) { g.beginPath(); g.moveTo(x, 10); g.lineTo(x, 246); g.stroke(); }
  for (let x = 58; x < 480; x += 72) { g.beginPath(); g.arc(x, 128, 22, 0, Math.PI * 2); g.stroke(); }
});
const balcony = (R: THREE.Object3D, c: V3, yaw: number, w = 1.3) => {
  const g = new THREE.Group(); g.position.set(...c); g.rotation.y = yaw; R.add(g);
  block(g, w, 0.08, 0.4, col("balcSlab", "#e8e0cf"), [0, -0.08, 0.2]);
  const m = new THREE.MeshLambertMaterial({ map: railTex(), transparent: true, alphaTest: 0.5, side: THREE.DoubleSide });
  for (const [x, z, ry, ww] of [[0, 0.39, 0, w], [-w / 2 + 0.01, 0.2, Math.PI / 2, 0.38], [w / 2 - 0.01, 0.2, Math.PI / 2, 0.38]] as [number, number, number, number][]) { const r = add(g, PL(ww, 0.72), m, [x, 0.36, z], [0, ry, 0], false); r.castShadow = true; }
  block(g, w + 0.04, 0.04, 0.05, col("balcRail", "#1f2228"), [0, 0.72, 0.39]);
};
/** a window box of flowers */
const flowerBox = (R: THREE.Object3D, c: V3, yaw: number, fl: string) => {
  const g = new THREE.Group(); g.position.set(...c); g.rotation.y = yaw; R.add(g);
  block(g, 1.0, 0.18, 0.2, col("fbox", "#8a5a3a"), [0, 0, 0.1]);
  for (let k = 0; k < 7; k++) add(g, new THREE.SphereGeometry(0.07, 8, 6), col(k % 2 ? "fboxLeaf" : "fl" + fl.slice(1), k % 2 ? "#3f8a42" : fl), [(k / 6 - 0.5) * 0.9, 0.22 + 0.03 * Math.sin(k * 3), 0.1]);
};
/** windows of a facadeHD plane: their centres (x) and sill heights (y above the plane's bottom) */
const winsOf = (x0: number, w: number, h: number) => { const n = Math.max(1, Math.floor(w / 2.2)), fl = Math.max(1, Math.floor(h / 2.8)); return { xs: Array.from({ length: n }, (_, i) => x0 + ((i + 0.5) * w) / n), sills: Array.from({ length: fl }, (_, k) => k * 2.8 + 0.9) }; };

const richFDJ = (R: THREE.Object3D) => {
  const O = (x: number, y: number, z: number): V3 => at(FDJ, x, y, z), up0 = SHOP.h + 0.7;
  // balconies on the first floor, window boxes on the second, along the FDJ row
  for (const [x0, w, fc] of [[SHOP.x0, SHOP.x1 - SHOP.x0, "#e0397a"], [-20, SHOP.x0 + 20, "#f2c230"], [SHOP.x1, 16 - SHOP.x1, "#e0392c"]] as [number, number, string][]) {
    const W2 = winsOf(x0, w, 6.6);
    for (const x of W2.xs) { if (Math.abs(x - DX) > 1.5) balcony(R, O(x, up0 + W2.sills[0], 0.0), 0); if (W2.sills[1]) flowerBox(R, O(x, up0 + W2.sills[1] - 0.1, 0.0), 0, fc); } // no balcony over the FDJ sign
  }
  // the far side: a shop sign over each awning, balconies, window boxes
  const names: [string, string][] = [["CAFÉ DU MARCHÉ", "#c9362c"], ["FLEURISTE", "#2f8a5a"], ["OPTIQUE", "#2a5ac8"], ["PRESSING", "#2bb3a0"], ["BANQUE", "#1f3a8a"], ["PIZZERIA", "#e0392c"], ["LIBRAIRIE", "#7a4a8a"], ["SUPÉRETTE", "#e0a030"], ["COIFFURE", "#a83a6a"]];
  for (let i = 0; i < 9; i++) {
    const x0 = -42 + i * 9.5, w = 9.5, h = 9 + (i % 3) * 1.6, zf = ROAD + 3.6, [nm, c] = names[i];
    card(R, textTex("far" + i, 1024, 150, c, [[nm, 0.56, "#ffffff", 96]], "#ffffff"), 4.2, 0.6, O(x0 + w / 2, 3.25, zf - 0.04), Math.PI);
    const W2 = winsOf(x0, w, h);
    W2.xs.forEach((x, j) => { if (W2.sills[1]) balcony(R, O(x, W2.sills[1], zf), Math.PI); if (W2.sills[2] && (i + j) % 2) flowerBox(R, O(x, W2.sills[2] - 0.1, zf), Math.PI, ["#e0397a", "#f2c230", "#e0392c"][(i + j) % 3]); });
    if (i % 3 === 1) planter(R, O(x0 + 1.2, 0, zf - 0.5), 1.0, 0.45, "#f2c230");
  }
  // the FDJ front: stickers on the glass, planters by the door, a slate board, the red « TABAC » sign
  const sticker = (key: string, txt: [string, number, string, number][], bg: string, w: number, h: number, x: number, y: number) => card(R, textTex("stk" + key, 512, Math.round(512 * h / w), bg, txt, "#ffffff"), w, h, O(x, y, 0.035), 0);
  sticker("em", [["EUROMILLIONS", 0.4, "#f2c230", 64], ["MY MILLION", 0.72, "#ffffff", 44]], "#1f3a8a", 1.1, 0.42, -5.2, 2.05);
  sticker("loto", [["LOTO", 0.58, "#ffffff", 150]], "#e0392c", 0.62, 0.3, -2.03, 2.15);
  sticker("ici", [["JOUEZ ICI", 0.55, "#1f3a8a", 92]], "#f2c230", 1.1, 0.26, 0.85, 2.2);
  sticker("h", [["Ouvert 7j/7", 0.38, "#1f2742", 52], ["7h00 - 20h00", 0.72, "#1f2742", 48]], "#f4f2ec", 0.5, 0.26, -1.0, 1.35);
  planter(R, O(DX - 1.6, 0, 0.42), 0.8, 0.42, "#e0397a"); planter(R, O(DX + 1.6, 0, 0.42), 0.8, 0.42, "#f2c230");
  { const slate = ctex("em_slate", 384, 576, (g, r) => { g.fillStyle = "#2a2e2c"; g.fillRect(0, 0, 384, 576); for (let k = 0; k < 400; k++) { g.fillStyle = `rgba(255,255,255,${0.02 + r() * 0.04})`; g.fillRect(r() * 384, r() * 576, 3, 1); } g.strokeStyle = "#8a6a4a"; g.lineWidth = 22; g.strokeRect(11, 11, 362, 554);
      g.textAlign = "center"; g.fillStyle = "#f4f2ec"; g.font = '900 52px "Luckiest Guy", "Arial Black", Arial'; g.fillText("CE SOIR", 192, 120); g.fillStyle = "#f2c230"; g.font = '900 64px "Luckiest Guy", "Arial Black", Arial'; g.fillText("130 M€", 192, 230); g.fillStyle = "#f4f2ec"; g.font = "700 40px Arial"; g.fillText("EuroMillions", 192, 320); g.fillText("Loto • Grattage", 192, 390); g.font = "italic 34px Arial"; g.fillText("Bonne chance !", 192, 480); });
    const sm = lam("emslate", () => ({ map: slate }));
    for (const s of [-1, 1]) { const b = add(R, BOX(0.55, 0.85, 0.025), [col("slateEdge", "#8a6a4a"), col("slateEdge", "#8a6a4a"), col("slateEdge", "#8a6a4a"), col("slateEdge", "#8a6a4a"), s > 0 ? sm : col("slateEdge", "#8a6a4a"), s < 0 ? sm : col("slateEdge", "#8a6a4a")], O(DX + 2.55, 0.41, 0.95 + s * 0.13), [s * 0.16, 0, 0]); b.castShadow = true; } }
  { const tabac = new THREE.Group(); tabac.position.set(...O(SHOP.x1 - 0.55, 3.95, 0.62)); R.add(tabac);
    const red = col("tabac", "#d0302a"); for (const s of [-1, 1]) add(tabac, new THREE.ConeGeometry(0.2, 0.32, 4, 1), red, [0, s * 0.16, 0], [s < 0 ? Math.PI : 0, Math.PI / 4, 0]);
    for (const s of [-1, 1]) card(tabac, textTex("tabac", 256, 96, "#d0302a", [["TABAC", 0.56, "#ffffff", 64]]), 0.26, 0.1, [s * 0.145, 0, 0], s * Math.PI / 2);
    block(R, 0.04, 0.04, 0.55, col("post", "#2f4a3a"), O(SHOP.x1 - 0.55, 4.15, 0.3)); }
  // the pavement: a bike rack with two bikes, a scooter, a café terrace in front of the bakery, a Morris column, signs
  for (const x of [DX + 3.6, DX + 4.3, DX + 5.0]) { tubeAB(R, O(x, 0, 3.7), O(x, 0.75, 3.7), col("rack", "#8a929c"), 0.025); tubeAB(R, O(x, 0.75, 3.7), O(x + 0.5, 0.75, 3.7), col("rack", "#8a929c"), 0.025); tubeAB(R, O(x + 0.5, 0.75, 3.7), O(x + 0.5, 0, 3.7), col("rack", "#8a929c"), 0.025); }
  bike(R, O(DX + 3.85, 0, 3.55), 0.05, "#2a8a7a"); bike(R, O(DX + 4.6, 0, 3.85), -0.08, "#c9362c");
  { const sc = new THREE.Group(); sc.position.set(...O(DX + 6.3, 0, 3.8)); sc.rotation.y = 0.2; R.add(sc); const body = col("scooter", "#e8e0cf");
    for (const x of [-0.5, 0.5]) add(sc, new THREE.TorusGeometry(0.2, 0.06, 8, 20), col("bikeTyre", "#1c1c22"), [x, 0.22, 0]);
    block(sc, 0.75, 0.12, 0.3, body, [-0.05, 0.24, 0]); block(sc, 0.5, 0.32, 0.34, body, [-0.25, 0.36, 0]); block(sc, 0.4, 0.08, 0.28, col("saddle", "#1c1c22"), [-0.25, 0.68, 0]);
    tubeAB(sc, [0.4, 0.3, 0], [0.32, 1.0, 0], body, 0.05); tubeAB(sc, [0.32, 1.0, -0.28], [0.32, 1.0, 0.28], col("bikeBar", "#2a2a30"), 0.02); }
  CAFE.forEach(([x, z], i) => { bistro(R, O(x, 0, z)); if (i % 2 === 0) parasol(R, O(x, 0, z + 0.05), i % 4 ? "#f4efe4" : "#c9362c"); });
  { const mc = O(DX + 11.2, 0, 3.4); cyl(R, 0.6, 0.6, 0.35, col("morris", "#2f5a3a"), mc, 28);
    const ptex = ctex("em_morrisPosters", 1024, 384, (g, r) => { const pc = ["#e0392c", "#2a5ac8", "#f2c230", "#2bb3a0", "#a83a6a", "#f28a30", "#1f3a8a", "#e8e0cf"]; for (let i = 0; i < 8; i++) { g.fillStyle = pc[i]; g.fillRect(i * 128 + 4, 8, 120, 368); g.fillStyle = "rgba(255,255,255,0.85)"; g.fillRect(i * 128 + 16, 40, 96, 24); g.fillRect(i * 128 + 16, 80, 70, 14); g.fillStyle = "rgba(0,0,0,0.25)"; g.beginPath(); g.arc(i * 128 + 64, 220, 30 + r() * 20, 0, 7); g.fill(); } });
    add(R, new THREE.CylinderGeometry(0.56, 0.56, 1.7, 32, 1, true), lam("emmorrisP", () => ({ map: ptex })), [mc[0], mc[1] + 1.2, mc[2]]);
    cyl(R, 0.58, 0.58, 0.12, col("morris", "#2f5a3a"), [mc[0], mc[1] + 2.05, mc[2]], 28); add(R, new THREE.SphereGeometry(0.6, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), col("morris", "#2f5a3a"), [mc[0], mc[1] + 2.17, mc[2]]);
    add(R, new THREE.SphereGeometry(0.08, 12, 8), col("morrisTop", "#c9a640"), [mc[0], mc[1] + 2.82, mc[2]]); }
  { const pk = textTex("pSign", 256, 256, "#2a5ac8", [["P", 0.55, "#ffffff", 200]], "#ffffff"); cyl(R, 0.035, 0.035, 2.4, col("signPole", "#8a929c"), O(DX + 8.4, 0, CURB - 0.3), 10); card(R, pk, 0.45, 0.45, O(DX + 8.4, 2.25, CURB - 0.27), 0); }
  // the crossing (zebra) and its traffic lights, more trees, parked cars on the far side
  for (let z = CURB + 0.35; z < ROAD - 0.3; z += 0.9) add(R, PL(2.6, 0.45), basic("#ecebe4"), O(DX + 16.5, -0.114, z), [-Math.PI / 2, 0, 0], false).layers.set(NOINK);
  for (const [x, z, yaw] of [[DX + 14.9, CURB - 0.35, 0], [DX + 18.1, ROAD + 0.35, Math.PI]] as [number, number, number][]) {
    cyl(R, 0.06, 0.06, 2.6, col("tlPole", "#2a2a30"), O(x, 0, z), 10); block(R, 0.26, 0.7, 0.22, col("tlBox", "#2a2a30"), O(x, 2.6, z));
    [new THREE.Color(0.35, 0.05, 0.05), new THREE.Color(0.4, 0.3, 0.05), new THREE.Color(0.25, 2.2, 0.6)].forEach((c, k) => { const l = add(R, new THREE.CircleGeometry(0.07, 16), basic(c), O(x, 3.15 - k * 0.2, z + (yaw ? -0.115 : 0.115)), [0, yaw, 0], false); l.layers.set(NOINK); });
  }
  for (const [x, c] of [[DX + 6.6, "#2a5ac8"], [DX + 12.2, "#e8e6e0"], [DX + 22, "#c9362c"], [DX - 10.5, "#3a3d46"], [DX - 16.5, "#2f6a4a"], [DX + 27.5, "#f2c230"]] as [number, string][]) car(R, O(x, -0.12, ROAD - 1.05), 0, c, "street" + c.slice(1));
  const tree2 = (x: number, z: number, s: number) => { cyl(R, 0.14 * s, 0.1 * s, 3.0 * s, col("trunk", "#7a5a40"), O(x, 0, z)); for (let k = 0; k < 5; k++) add(R, new THREE.SphereGeometry(0.9 * s, 16, 12), col("crown" + (k % 2), k % 2 ? "#4f9a4a" : "#3f8a3f"), O(x + Math.cos(k * 1.3) * 0.7 * s, 3.2 * s + (k % 3) * 0.45 * s, z + Math.sin(k * 1.3) * 0.5 * s)); block(R, 1.0, 0.02, 1.0, col("grate", "#3a3a44"), O(x, 0, z)); };
  tree2(DX + 3.0, ROAD + 1.0, 0.95); tree2(DX + 9.0, ROAD + 1.0, 1.0); tree2(DX - 8.0, ROAD + 1.0, 0.9); tree2(DX + 21, CURB - 0.6, 1.0);
  for (const x of [DX - 6.0, DX + 12.0, DX + 24]) { cyl(R, 0.07, 0.05, 4.2, col("post", "#2f4a3a"), O(x, 0, ROAD + 0.35)); block(R, 0.32, 0.42, 0.32, col("lantern", "#2f4a3a"), O(x, 4.2, ROAD + 0.35)); }
};


const richHome = (R: THREE.Object3D) => {
  ORG = HOME; const O = (x: number, y: number, z: number): V3 => at(HOME, x, y, z);
  // a rug under the table, a clock and a print on the back wall, shelves of books and pictures on the left wall
  const rug = lam("emrugH", () => ({ map: ctex("em_rugH", 512, 384, (g, r) => { g.fillStyle = "#2f6a8a"; g.fillRect(0, 0, 512, 384); g.strokeStyle = "#f2c94c"; g.lineWidth = 14; g.strokeRect(24, 24, 464, 336); g.strokeStyle = "#e8e0cf"; g.lineWidth = 6; g.strokeRect(48, 48, 416, 288); for (let k = 0; k < 9; k++) { g.fillStyle = k % 2 ? "#c95a3a" : "#e8e0cf"; g.beginPath(); g.arc(80 + k * 44, 192, 12, 0, 7); g.fill(); } hatch(g, r, 512, 384, 500, ["rgba(255,255,255,0.06)", "rgba(0,0,0,0.06)"]); }) }));
  add(R, PL(3.2, 2.1), rug, O(0, 0.004, 0.05), [-Math.PI / 2, 0, 0], false);
  clock(R, O(0.15, 2.15, -2.18), 0, 0.17);
  framed(R, artTex("h1", 2), 0.55, 0.42, O(2.85, 1.75, -2.18), 0, "#7a4a2c");
  books(R, O(-3.38, 1.35, -0.6), Math.PI / 2, 1.3, 7); books(R, O(-3.38, 1.8, -0.6), Math.PI / 2, 1.3, 9);
  framed(R, artTex("h2", 0), 0.5, 0.65, O(-3.48, 1.75, 1.2), Math.PI / 2, "#2a2a32"); framed(R, artTex("h3", 2), 0.7, 0.5, O(-3.48, 1.7, 2.3), Math.PI / 2, "#e8e0d0");
  plant(R, O(-3.1, 0, -1.85), 1.3, "#c95a3a"); plant(R, O(3.1, 0, -1.85), 1.1, "#2f6a8a");
  // on the sideboard: a vase of flowers, a lamp, two photo frames
  cyl(R, 0.07, 0.05, 0.26, col("vase", "#2bb3a0"), O(-1.8, 0.85, -1.95)); for (let k = 0; k < 6; k++) add(R, new THREE.SphereGeometry(0.05, 8, 6), col(k % 2 ? "fl" + "f2c230" : "fl" + "e0397a", k % 2 ? "#f2c230" : "#e0397a"), O(-1.8 + Math.cos(k) * 0.08, 1.16 + (k % 3) * 0.04, -1.95 + Math.sin(k) * 0.06));
  cyl(R, 0.06, 0.08, 0.04, col("lampBase", "#2a2a30"), O(-0.5, 0.85, -1.98)); cyl(R, 0.012, 0.012, 0.32, col("lampBase", "#2a2a30"), O(-0.5, 0.89, -1.98)); add(R, new THREE.CylinderGeometry(0.1, 0.15, 0.18, 20, 1, true), lam("emshadeH", () => ({ color: "#f6e2b0", side: THREE.DoubleSide })), O(-0.5, 1.28, -1.98));
  for (const [x, c] of [[-1.3, "#c8ced8"], [-1.05, "#7a4a2c"]] as [number, string][]) { const f = new THREE.Group(); f.position.set(...O(x, 0.85, -2.02)); f.rotation.x = -0.15; R.add(f); block(f, 0.16, 0.2, 0.02, col("frame" + c.slice(1), c), [0, 0, 0]); card(f, artTex("ph" + x, 2), 0.12, 0.15, [0, 0.1, 0.012], 0); }
  // by the front door: a coat rack with coats, a console with a bowl, a mirror
  const cr = O(3.3, 0, 2.6); cyl(R, 0.025, 0.025, 1.8, col("rackPole", "#5a3a22"), cr, 10); for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; tubeAB(R, [cr[0], 1.65, cr[2]], [cr[0] + Math.cos(a) * 0.18, 1.78, cr[2] + Math.sin(a) * 0.18], col("rackPole", "#5a3a22"), 0.015); }
  add(R, new THREE.CapsuleGeometry(0.13, 0.55, 6, 12), col("coat", "#3a5a8a"), [cr[0] - 0.12, 1.25, cr[2]]).scale.set(1, 1, 0.6); add(R, new THREE.CapsuleGeometry(0.11, 0.4, 6, 12), col("coat2", "#c9603a"), [cr[0], 1.35, cr[2] + 0.13]).scale.set(0.7, 1, 1);
  block(R, 0.32, 0.8, 0.9, tex("console", () => woodTex("cons", "#8a5a34")), O(3.32, 0, -0.35)); cyl(R, 0.12, 0.06, 0.06, col("bowl", "#e0a030"), O(3.3, 0.8, -0.2), 18);
  { const m = new THREE.Group(); m.position.set(...O(3.47, 1.55, -0.35)); m.rotation.y = -Math.PI / 2; R.add(m); add(m, new THREE.CircleGeometry(0.36, 32), col("mirrorFrame", "#c9a640"), [0, 0, 0]); add(m, new THREE.CircleGeometry(0.31, 32), lam("emmirrorH", () => ({ color: "#c8dce8", emissive: new THREE.Color("#3a4a58") })), [0, 0, 0.005], [0, 0, 0], false); }
  // skirting along the walls
  for (const [a, b] of [[[-3.5, -2.18], [3.5, -2.18]], [[-3.48, 4], [-3.48, -2.2]]] as [[number, number], [number, number]][]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); block(R, L, 0.1, 0.03, col("skirting", "#f4efe4"), O((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2), Math.atan2(-(b[1] - a[1]), b[0] - a[0]), false); }
};
const flagTex = () => ctex("em_usflag", 380, 200, (g) => { for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? "#ffffff" : "#c9302c"; g.fillRect(0, (i * 200) / 13, 380, 200 / 13 + 1); } g.fillStyle = "#2a3a7a"; g.fillRect(0, 0, 152, 108); g.fillStyle = "#ffffff"; for (let j = 0; j < 5; j++) for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(14 + i * 25 + (j % 2) * 6, 12 + j * 21, 4, 0, 7); g.fill(); } });
const richFlo = (R: THREE.Object3D) => {
  ORG = FLO; const O = (x: number, y: number, z: number): V3 => at(FLO, x, y, z);
  // the porch: a rocking chair, a wall lantern by the door, the house number, a welcome mat, potted plants, hanging ferns, the flag
  const rock = new THREE.Group(); rock.position.set(...O(1.55, 0.505, -0.25)); rock.rotation.y = -0.35; R.add(rock); const wd = col("rocker", "#f4f2ec");
  block(rock, 0.5, 0.05, 0.48, wd, [0, 0.42, 0]); block(rock, 0.5, 0.7, 0.05, wd, [0, 0.45, -0.24]); for (const s of [-1, 1]) { block(rock, 0.04, 0.42, 0.04, wd, [s * 0.22, 0, 0.18]); block(rock, 0.04, 0.42, 0.04, wd, [s * 0.22, 0, -0.18]); block(rock, 0.05, 0.04, 0.7, wd, [s * 0.22, 0, 0]); block(rock, 0.05, 0.04, 0.4, wd, [s * 0.25, 0.68, 0.0]); }
  block(rock, 0.42, 0.06, 0.4, col("cushion", "#2bb3a0"), [0, 0.47, 0.02]);
  for (const x of [-0.8, 0.8]) { block(R, 0.14, 0.26, 0.1, col("lanternF", "#2a2a30"), O(x, 2.05, -0.64)); const l = add(R, BOX(0.09, 0.14, 0.06), basic(new THREE.Color(1.6, 1.3, 0.7)), O(x, 2.15, -0.6), [0, 0, 0], false); l.layers.set(NOINK); }
  card(R, textTex("floNum", 256, 110, "#f4f2ec", [["1247", 0.58, "#2a3a5a", 80]], "#2a3a5a"), 0.36, 0.15, O(0, 2.78, -0.685), 0);
  add(R, PL(0.95, 0.55), col("mat", "#8a5a34"), O(0, 0.512, -0.25), [-Math.PI / 2, 0, 0], false);
  for (const [x, z, c] of [[-0.75, -0.5, "#c95a3a"], [0.75, -0.5, "#c95a3a"], [-0.2, 1.4, "#e8e0d0"]] as [number, number, string][]) plant(R, O(x, 0.505, z), 0.55, c);
  for (const x of [-3.0, 3.0]) { cyl(R, 0.008, 0.008, 0.4, col("cord", "#2a2a30"), O(x, 2.8, 0.9)); cyl(R, 0.16, 0.11, 0.14, col("fernPot", "#8a5a34"), O(x, 2.66, 0.9)); for (let k = 0; k < 7; k++) { const a = k * 0.9; add(R, new THREE.SphereGeometry(0.14, 10, 8), col("fern", "#4f9a4a"), O(x + Math.cos(a) * 0.14, 2.7 - (k % 3) * 0.08, 0.9 + Math.sin(a) * 0.14)).scale.set(1, 0.55, 1); } }
  { const fp = O(4.4, 2.0, 1.05), tip: V3 = [fp[0] + 0.35, fp[1] + 0.8, fp[2] + 0.45]; tubeAB(R, fp, tip, col("flagPole", "#c8ced8"), 0.02); const fl = new THREE.Group(); fl.position.set(...tip); R.add(fl); const f = card(fl, flagTex(), 0.76, 0.4, [0.38, -0.2, 0], 0); f.rotation.z = -0.1; (f.material as THREE.Material).side = THREE.DoubleSide; fl.rotation.y = -0.5; }
  // the lawn and the flower beds: hedges under the porch, flowers, two pink flamingos, a kid's bike, a sprinkler, a mailbox flag
  for (const [x0, x1] of [[-4.4, -2.85], [1.75, 4.4]]) for (let x = x0; x <= x1; x += 0.42) { add(R, new THREE.SphereGeometry(0.3, 12, 10), col("hedge" + (Math.round(x * 10) % 2 ? "a" : "b"), Math.round(x * 10) % 2 ? "#3f8a42" : "#4f9a4a"), O(x, 0.22, 1.5)).scale.set(1, 0.85, 0.8); add(R, new THREE.SphereGeometry(0.05, 8, 6), col("fl" + "f28aa0", "#f28aa0"), O(x + 0.12, 0.52, 1.66)); add(R, new THREE.SphereGeometry(0.05, 8, 6), col("fl" + "f2c230", "#f2c230"), O(x - 0.1, 0.48, 1.7)); }
  const flamingo = (x: number, z: number, yaw: number) => { const g = new THREE.Group(); g.position.set(...O(x, 0, z)); g.rotation.y = yaw; R.add(g); const pk = col("flamingo", "#ff6fa0");
    tubeAB(g, [0, 0, 0], [0, 0.42, 0], col("flamLeg", "#2a2a30"), 0.008); add(g, new THREE.SphereGeometry(0.13, 14, 10), pk, [0, 0.5, 0]).scale.set(1.3, 0.8, 0.8); tubeAB(g, [0.1, 0.55, 0], [0.14, 0.82, 0], pk, 0.02); add(g, new THREE.SphereGeometry(0.045, 10, 8), pk, [0.15, 0.84, 0]); add(g, new THREE.ConeGeometry(0.02, 0.07, 8), col("flamBeak", "#2a2a30"), [0.2, 0.82, 0], [0, 0, -2.0]); };
  flamingo(2.7, 2.45, 0.4); flamingo(3.15, 2.2, -0.3);
  { const b = new THREE.Group(); b.position.set(...O(4.2, 0.06, 2.55)); b.rotation.set(Math.PI / 2 - 0.05, 0, 0.6); R.add(b); bike(b, [0, 0, 0], 0, "#e0392c"); b.scale.setScalar(0.75); }
  cyl(R, 0.06, 0.06, 0.08, col("sprinkler", "#f2c230"), O(-3.4, 0, 2.3), 12);
  block(R, 0.04, 0.16, 0.02, col("mailFlag", "#e0392c"), O(-1.95, 1.18, 3.4));
  // a car in the driveway on the right, its concrete strip; a basketball hoop on the garage side
  floor(R, "floDrive", slabTex, 7.3, 10.3, -2.2, 3.2, 0.008, 1.6);
  car(R, O(8.8, 0, 0.3), -Math.PI / 2, "#2a8a9a", "floSuv");
  { const h = O(10.6, 0, -1.6); cyl(R, 0.06, 0.06, 3.05, col("hoopPole", "#3a3a44"), h, 10); block(R, 1.1, 0.75, 0.04, col("board", "#f4f2ec"), [h[0], 2.9, h[2] + 0.1]); add(R, new THREE.TorusGeometry(0.23, 0.015, 8, 24), col("hoop", "#e0602a"), [h[0], 3.05, h[2] + 0.4], [Math.PI / 2, 0, 0]); }
  // street lamps and a fire hydrant along the sidewalk
  for (const x of [-9, 11]) { cyl(R, 0.07, 0.06, 4.6, col("floLamp", "#4a4a54"), O(x, 0, 4.85)); block(R, 0.6, 0.06, 0.06, col("floLamp", "#4a4a54"), O(x + 0.28, 4.6, 4.85)); block(R, 0.4, 0.12, 0.24, col("floLampH", "#3a3a44"), O(x + 0.55, 4.5, 4.85)); }
  cyl(R, 0.12, 0.12, 0.55, col("hydrant", "#e0392c"), O(-5.2, 0, 4.7), 14); add(R, new THREE.SphereGeometry(0.12, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), col("hydrant", "#e0392c"), O(-5.2, 0.55, 4.7));
};
const richUK = (R: THREE.Object3D) => {
  ORG = UK; const O = (x: number, y: number, z: number): V3 => at(UK, x, y, z);
  // a stone step at every door, window boxes under the upper windows
  for (let i = 0; i < 12; i++) {
    const x = -33 + i * 5.5, dx = x + 0.68 * 5.5 + 0.475;
    block(R, 1.25, 0.16, 0.5, col("ukStep", "#d8d2c6"), O(dx, 0, 0.05)); block(R, 1.1, 0.12, 0.3, col("ukStep", "#d8d2c6"), O(dx, 0.16, -0.05));
    flowerBox(R, O(x + 0.32 * 5.5, 3.4, -0.2), 0, ["#e0392c", "#f2c230", "#e0397a"][i % 3]);
    flowerBox(R, O(x + 0.75 * 5.5, 3.4, -0.2), 0, ["#f2c230", "#e0397a", "#e0392c"][i % 3]);
  }
  // a red phone box and a bus stop on the pavement, out of the lorry's way
  { const pb = O(-7.5, 0, 1.6), red = col("phoneBox", "#c9302c"); block(R, 0.9, 2.4, 0.9, red, pb); add(R, new THREE.CylinderGeometry(0.5, 0.5, 0.9, 4, 1, false, Math.PI / 4), red, [pb[0], 2.55, pb[2]]).scale.set(1, 0.25, 1);
    for (const [dx, dz, ry] of [[0, 0.452, 0], [0.452, 0, Math.PI / 2]] as [number, number, number][]) { card(R, textTex("phoneBox", 256, 64, "#1c1c22", [["TELEPHONE", 0.58, "#ffffff", 44]]), 0.7, 0.16, [pb[0] + dx, 2.22, pb[2] + dz], ry); const wv = viewTex("ukPb", (g) => { g.fillStyle = "#c9302c"; g.fillRect(0, 0, 768, 768); g.fillStyle = "#3a4a66"; for (let j = 0; j < 6; j++) for (let i = 0; i < 3; i++) g.fillRect(40 + i * 236, 40 + j * 122, 216, 102); }); card(R, wv, 0.7, 1.6, [pb[0] + dx * 1.002, 1.25, pb[2] + dz * 1.002], ry); } }
  { const bs = O(14, 0, 2.6); cyl(R, 0.05, 0.05, 2.6, col("busPole", "#3a3a44"), bs, 10); add(R, new THREE.CircleGeometry(0.28, 24), col("busSign", "#c9302c"), [bs[0], 2.45, bs[2] + 0.06], [0, 0, 0], false); card(R, textTex("bus", 256, 96, "#ffffff", [["BUS STOP", 0.58, "#1c1c22", 50]]), 0.5, 0.18, [bs[0], 2.45, bs[2] + 0.065], 0); }
  // a few parked cars on the far kerb (the lorry drives on the near side), a cat on a wall
  for (const [x, c] of [[-20, "#3a5a8a"], [-12, "#e8e6e0"], [-3, "#2f6a4a"], [26, "#c9302c"]] as [number, string][]) car(R, O(x, -0.12, 8.6), Math.PI, c, "uk" + c.slice(1));
};

/** the author's McLaren 720S (CGTrader « McLaren 720s Basic Model » by FrostyStar, free, Royalty Free License (no AI); STL in
 *  metres, z up, nose at -y, one solid piece). Loaded by Euromillions.tsx when the file is in public/. The piece is split by
 *  triangle position into body / tyres / rims / glass / lights so it does not read as a one-colour toy. */
export const MCLAREN_FILE = "euromillions/cars/mclaren720s.stl";
export const MCLAREN = { len: 4.54, zUp: true, flip: false, wheels: [[1.26, 0.33], [-1.41, 0.345]] as [number, number][] };
/** car paint with the windows drawn in (car space: x forward, y up, z across): a windscreen between the A-pillars and a
 *  teardrop side window whose lower edge rises toward the back, as on the 720S */
const MCL_GLASS = `
varying vec3 vOP; varying vec3 vON; uniform vec3 uGlass;
float mclGlass(vec3 p, vec3 n) {
  float az = abs(p.z), aa = 0.012;
  float belt = mix(0.90, 1.05, clamp((0.85 - p.x) / 1.6, 0.0, 1.0));
  float pillar = 0.93 - 2.6 * (p.y - 0.88) - 0.07;
  float side = smoothstep(belt, belt + aa, p.y) * smoothstep(0.30, 0.38, abs(n.z)) * smoothstep(0.0, aa, pillar - p.x)
    * smoothstep(-0.82, -0.80, p.x) * step(0.45, az);
  float ws = smoothstep(0.86, 0.86 + aa, p.y) * smoothstep(0.18, 0.24, n.x) * step(0.25, n.y)
    * smoothstep(0.0, aa, 0.48 + 0.4 * (1.16 - p.y) - az) * step(0.1, p.x) * step(p.x, 1.02);
  return max(side, ws);
}`;
const mclMats = new Map<string, THREE.MeshLambertMaterial>();
const mclPaint = (c: string) => {
  let m = mclMats.get(c); if (m) return m;
  m = twoTone(new THREE.MeshLambertMaterial({ color: c })); const tone = m.onBeforeCompile, glass = new THREE.Color("#1c2a44");
  m.onBeforeCompile = (sh, r) => {
    tone(sh, r); sh.uniforms.uGlass = { value: glass };
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vOP; varying vec3 vON;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvOP = position; vON = normal;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\n" + MCL_GLASS)
      .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uGlass, mclGlass(vOP, normalize(vON)));");
  };
  m.customProgramCacheKey = () => "mclPaint1"; mclMats.set(c, m); return m;
};
export const swapInCar = (cars: THREE.Group[], geo: THREE.BufferGeometry) => {
  let g = geo.clone(); g.deleteAttribute("normal"); if (MCLAREN.zUp) g.rotateX(-Math.PI / 2);
  g.computeBoundingBox(); let b = g.boundingBox!; const sx = b.max.x - b.min.x, sz = b.max.z - b.min.z;
  if (sz > sx) g.rotateY(Math.PI / 2); if (MCLAREN.flip) g.rotateY(Math.PI);
  g.computeBoundingBox(); b = g.boundingBox!; const s = MCLAREN.len / (b.max.x - b.min.x);
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.scale(s, s, s);
  g = toCreasedNormals(g, 0.55); // smooth panels, crisp edges
  // sort the triangles into parts: 0 body, 1 tyre, 2 rim, 3 (unused), 4 headlight, 5 tail light. The glass is not a part of
  // its own in this model (it blends into the body): mclPaint draws it in the body's shader, with clean edges
  const P = g.attributes.position.array as Float32Array, N = g.attributes.normal.array as Float32Array, nt = P.length / 9;
  const cls = new Uint8Array(nt);
  for (let t = 0; t < nt; t++) {
    const o = t * 9, x = (P[o] + P[o + 3] + P[o + 6]) / 3, y = (P[o + 1] + P[o + 4] + P[o + 7]) / 3, z = (P[o + 2] + P[o + 5] + P[o + 8]) / 3;
    const nx = (N[o] + N[o + 3] + N[o + 6]) / 3, az = Math.abs(z);
    let c = 0;
    for (const [wx, r] of MCLAREN.wheels) { const d = Math.hypot(x - wx, y - r); if (az > 0.55 && d < r + 0.012) c = d < r * 0.7 ? 2 : 1; }
    if (!c && x > 1.9 && y > 0.42 && y < 0.72 && az > 0.42 && nx > 0.25) c = 4;
    if (!c && x < -2.0 && y > 0.55 && y < 0.9 && nx < -0.4) c = 5;
    cls[t] = c;
  }
  const out = new THREE.BufferGeometry(), np = new Float32Array(P.length), nn = new Float32Array(N.length); let k = 0;
  for (let c = 0; c < 6; c++) { const st = k; for (let t = 0; t < nt; t++) if (cls[t] === c) { np.set(P.subarray(t * 9, t * 9 + 9), k * 9); nn.set(N.subarray(t * 9, t * 9 + 9), k * 9); k++; } out.addGroup(st * 3, (k - st) * 3, c); }
  out.setAttribute("position", new THREE.BufferAttribute(np, 3)); out.setAttribute("normal", new THREE.BufferAttribute(nn, 3)); out.computeBoundingSphere();
  const parts = [col("mclTyre", "#171515"), col("mclRim", "#c4c8ce"), col("carGlass", "#1c2a44"), basic(new THREE.Color(1.6, 1.55, 1.45)), col("mclTail", "#c01a1a")];
  const cols = ["#e0392c", "#f2c230", "#1c1c24"];
  cars.forEach((c, i) => { c.children.forEach((o) => (o.visible = false)); const m = new THREE.Mesh(out, [mclPaint(cols[i]), ...parts]); m.castShadow = true; m.receiveShadow = true; c.add(m); });
};

export const buildSets = (R: THREE.Object3D): Sets => {
  const S: Partial<Sets> = {};
  buildFx(R, S);
  richFDJ(R); richHome(R); richFlo(R); richUK(R);
  buildFDJ(R, S); buildStudio(R, S); buildBed(R, S); buildStage(R, S); buildHome(R, S); buildFlo(R, S); buildOffice(R, S); buildUK(R, S); buildVilla(R, S); buildCars(R, S); buildParty(R, S);
  void rng; void brickTex;
  return S as Sets;
};
