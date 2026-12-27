// Realistic decors for any mood. The building blocks are in nature.ts;
// here: colours of the seasons, leaves, a bright sky and the light moods that are NOT frightening. Demo: src/videos/decor3d/Demo.tsx.
import * as THREE from "three";
import { NOINK } from "../golfcrayon/ink";
import { CREW } from "../stylelab/Crayon3D";
import { V, UT } from "./nature";
import { glowTex } from "./nature";
import { flat, h1 } from "./nature";
export { h1, pm, add, box, cyl, grp, lathe, spr, flat, adobeT, earthT, plankT, thatchT, weaveT, field, ground, tree, mist, buildHouse } from "./nature";
export { strands, rope, V, UT } from "./nature";

/** grass colours for `field(..., seed, GRASS.x)`: hue, hue range, saturation, lightness, lightness range */
export const GRASS: Record<"spring" | "summer" | "dry" | "night", [number, number, number, number, number]> = { spring: [0.21, 0.07, 0.62, 0.15, 0.17], summer: [0.17, 0.09, 0.48, 0.2, 0.22], dry: [0.11, 0.05, 0.5, 0.3, 0.25], night: [0.13, 0.08, 0.34, 0.1, 0.15] };

const leafMat = () => { const m = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 0.75, side: THREE.DoubleSide }); m.onBeforeCompile = (sh) => { sh.uniforms.uT = UT; sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT;").replace("#include <project_vertex>", "vec4 wp = instanceMatrix * vec4(transformed, 1.); wp.xyz += .035 * vec3(sin(uT * 2.3 + wp.x * 3. + wp.y * 2.), .6 * sin(uT * 3.1 + wp.z * 4.), cos(uT * 2. + wp.y * 3.)); vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;"); }; m.customProgramCacheKey = () => "dc_leaf"; return m; };
let LM: THREE.Material | null = null;
/** leaves on a `tree`: a bare tree is frightening, a leafy one is not. hue 0.27 = green, 0.08 = autumn, 0.93 = blossom */
export const leaves = (t: THREE.Object3D, hue = 0.25, per = 26, size = 0.13, light = 0.26) => {
  const tw = (t.userData.twigs ?? []) as THREE.Vector3[][], g = new THREE.PlaneGeometry(0.55, 1, 2, 2), a = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i); a.setXYZ(i, x * (1 - 1.7 * Math.abs(y + 0.05) ** 1.5), y + 0.5, 0.5 * Math.abs(x) - 0.15 * y * y); } g.computeVertexNormals();
  const N = tw.length * per, o = new THREE.InstancedMesh(g, (LM ??= leafMat()), N), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(); let n = 0;
  tw.forEach((p, j) => { for (let i = 0; i < per; i++) { const k = j * per + i, u = 1 + h1(k, 1) * (p.length - 1.001), q = p[Math.floor(u)].clone().lerp(p[Math.min(p.length - 1, Math.floor(u) + 1)], u % 1).add(V((h1(k, 2) - 0.5) * 0.34, (h1(k, 3) - 0.5) * 0.3, (h1(k, 4) - 0.5) * 0.34)), s = size * (0.7 + 0.7 * h1(k, 5)); E.set(h1(k, 6) * 6.3, h1(k, 7) * 6.3, h1(k, 8) * 6.3); o.setMatrixAt(n, M.compose(q, Q.setFromEuler(E), V(s, s, s))); o.setColorAt(n++, C.setHSL((hue + 0.05 * (h1(k, 9) - 0.5) + 1) % 1, 0.5, light * (0.7 + 0.6 * h1(k, 10)))); } });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; (t.parent ?? t).add(flat(o)); return o;
};
/** low rounded hills on the horizon, in two or three tones that fade into the air */
export const hills = (G: THREE.Object3D, L: string[] = ["#7f9a62", "#8fa98a", "#a5b9b4"]) => L.forEach((c, j) => { const r = 70 + j * 45, g = new THREE.CylinderGeometry(r, r, 1, 220, 1, true), p = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)); p.setY(i, p.getY(i) < 0 ? -2 : 3 + j * 4 + (2 + 1.4 * j) * (Math.sin(a * (5 + j) + j * 2) + 0.5 * Math.sin(a * (13 - j) + 1) + 0.18 * Math.sin(a * 37))); } const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c, side: THREE.BackSide, fog: false })); G.add(flat(m)); });

// ---------------- light moods
type C3 = [number, number, number];
export type Mood = { top: C3; low: C3; cloud: C3; cloudK: number; sunC: C3; fog: string; dens: number; key: string; keyI: number; el: number; fill: string; fillI: number; hs: string; hg: string; hI: number; lamp: number; stars?: number; kT: C3; sT: C3; rim: number; rimC: C3; pt: number; ao: string; aoI: number };
const DAY: Mood = { top: [0.09, 0.3, 0.72], low: [0.5, 0.72, 0.88], cloud: [1.05, 1.03, 1.0], cloudK: 0.9, sunC: [0.5, 0.42, 0.28], fog: "#b9d3df", dens: 0.007, key: "#fff0d2", keyI: 5, el: 33, fill: "#dfe8ee", fillI: 1.5, hs: "#cfe4f4", hg: "#c8a878", hI: 2.5, lamp: 0, kT: [1.06, 1.02, 0.95], sT: [0.74, 0.74, 0.84], rim: 0.35, rimC: [1, 0.95, 0.8], pt: 0.1, ao: "#3a2a1c", aoI: 1.5 };
export const MOODS: Record<"day" | "golden" | "evening" | "inside", Mood> = {
  day: DAY,
  golden: { ...DAY, top: [0.2, 0.32, 0.55], low: [1.0, 0.62, 0.32], cloud: [1.15, 0.72, 0.5], sunC: [1.1, 0.6, 0.24], fog: "#e6b98c", dens: 0.01, key: "#ffc27a", keyI: 5, el: 21, fill: "#c8bcd8", fillI: 1.2, hs: "#dccad0", hg: "#b88858", hI: 1.8, lamp: 0.6, kT: [1.08, 0.94, 0.78], sT: [0.68, 0.58, 0.66], rim: 0.7, rimC: [1, 0.75, 0.4], pt: 0.15 },
  // a gentle night: blue but light, no mist on the ground, many warm lamps
  evening: { ...DAY, top: [0.03, 0.06, 0.2], low: [0.3, 0.22, 0.36], cloud: [0.34, 0.25, 0.42], cloudK: 0.6, sunC: [0.1, 0.06, 0.08], fog: "#4a4468", dens: 0.008, key: "#b8c4f0", keyI: 1.9, el: 40, fill: "#ffc890", fillI: 0.9, hs: "#8088c0", hg: "#8a6040", hI: 1.35, lamp: 1, stars: 1, kT: [1.0, 0.88, 0.76], sT: [0.56, 0.48, 0.62], rim: 0.7, rimC: [1, 0.75, 0.45], pt: 0.3, ao: "#1c1430", aoI: 1.6 },
  inside: { ...DAY, key: "#fff0d0", keyI: 4.2, el: 34, fill: "#fff0dc", fillI: 1.8, hs: "#fff4e4", hg: "#c89a68", hI: 3.0, lamp: 1, kT: [1.05, 0.96, 0.84], sT: [0.72, 0.62, 0.62], rim: 0.4, pt: 0.25 },
};
/** sky + sun + fill + lamps; call `set` at each frame with the camera already placed */
export class MoodRig {
  root = new THREE.Group(); sun = new THREE.DirectionalLight(); fill = new THREE.DirectionalLight(); hemi = new THREE.HemisphereLight(); fog = new THREE.FogExp2("#ffffff", 0.01); lamps: THREE.PointLight[]; sky: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>; disk: THREE.Sprite;
  constructor() {
    this.sky = flat(new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { sun: { value: V(0, 1, 0) }, top: { value: V(0, 0, 0) }, low: { value: V(0, 0, 0) }, cl: { value: V(0, 0, 0) }, sc: { value: V(0, 0, 0) }, ck: { value: 1 }, st: { value: 0 }, uT: UT },
      vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }",
      fragmentShader: `varying vec3 v; uniform vec3 sun, top, low, cl, sc; uniform float ck, st, uT; float h(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5); }
        float n(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z); }
        float c4(vec3 p){ return n(p)*.5 + n(p*2.1)*.27 + n(p*4.3)*.15 + n(p*8.7)*.08; }
        void main(){ vec3 d = normalize(v); float e = max(d.y,0.), a = max(dot(d,sun),0.); vec3 c = mix(low, top, pow(smoothstep(0.,.75,e), .7)); c += sc * (pow(a,40.) + .3*pow(a,6.));
          vec3 s = floor(d*190.); float k = h(s); c += st * step(.9975,k) * smoothstep(.06,.3,e) * smoothstep(.5,.1,length(fract(d*190.)-.5)) * vec3(1.,.95,.85);
          vec3 p = vec3(d.x*4., d.y*10., d.z*4.) + vec3(uT*.01,0.,0.); float m = smoothstep(.5,.66,c4(p)) * smoothstep(.02,.12,e), lit = clamp(.62 + 2.2*(c4(p) - c4(p + sun*.35)), .5, 1.1); c = mix(c, cl*lit, m*ck); gl_FragColor = vec4(c,1.); }` })));
    this.sky.renderOrder = -5; this.sky.frustumCulled = false; this.disk = flat(new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex([[0, "rgba(255,255,255,1)"], [0.09, "rgba(255,250,235,1)"], [0.13, "rgba(255,240,205,.35)"], [0.4, "rgba(255,230,180,.08)"], [1, "rgba(255,220,160,0)"]]), fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))); this.disk.scale.setScalar(90); this.disk.renderOrder = -4;
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096); this.sun.shadow.bias = -0.0005;
    this.lamps = [0, 1, 2, 3].map((i) => { const p = new THREE.PointLight("#ffb070", 0, 14, 1.7); if (!i) { p.castShadow = true; p.shadow.mapSize.set(2048, 2048); p.shadow.radius = 2; p.shadow.bias = -0.003; p.shadow.normalBias = 0.03; } return p; });
    for (const l of [this.sun, this.fill, this.hemi, ...this.lamps]) { l.layers.enableAll(); this.root.add(l); } this.root.add(this.sky, this.disk, this.sun.target, this.fill.target);
  }
  /** az = compass of the sun seen from the subject (deg); r = half size of the zone with shadows; lamps = [place, strength] */
  set(m: Mood, cam: THREE.PerspectiveCamera, scene: THREE.Scene, tgt: THREE.Vector3, az: number, r = 6, lamps: [THREE.Vector3, number][] = []) {
    const e = (m.el * Math.PI) / 180, a = (az * Math.PI) / 180, dir = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)), U = this.sky.material.uniforms, sc = this.sun.shadow.camera;
    U.sun.value.copy(dir); U.top.value.set(...m.top); U.low.value.set(...m.low); U.cl.value.set(...m.cloud); U.sc.value.set(...m.sunC); U.ck.value = m.cloudK; U.st.value = m.stars ?? 0; this.sky.position.copy(cam.position); this.disk.position.copy(cam.position).addScaledVector(dir, 300); this.disk.visible = !m.stars;
    this.fog.color.set(m.fog); this.fog.density = m.dens; scene.fog = this.fog; scene.background = null;
    this.sun.color.set(m.key); this.sun.intensity = m.keyI; this.sun.position.copy(tgt).addScaledVector(dir, 25); this.sun.target.position.copy(tgt); sc.left = sc.bottom = -r; sc.right = sc.top = r; sc.near = 0.5; sc.far = 70; sc.updateProjectionMatrix(); this.sun.shadow.normalBias = 0.012 + r * 0.002;
    const s = V(cam.position.x - tgt.x, 0, cam.position.z - tgt.z).normalize(); this.fill.color.set(m.fill); this.fill.intensity = m.fillI; this.fill.position.copy(tgt).addScaledVector(s, 5).add(V(-s.z * 4, 3.5, s.x * 4)); this.fill.target.position.copy(tgt); this.hemi.color.set(m.hs); this.hemi.groundColor.set(m.hg); this.hemi.intensity = m.hI;
    this.lamps.forEach((l, i) => { const q = lamps[i]; l.intensity = q ? q[1] * m.lamp : 0; if (q) l.position.copy(q[0]); });
    CREW.uKeyTint.value.set(...m.kT); CREW.uShadeTint.value.set(...m.sT); CREW.uPtK.value = m.pt; CREW.uRim.value = m.rim; CREW.uRimCol.value.set(...m.rimC); CREW.uRimPow.value = 2.4; CREW.uRimDir.value.copy(dir).transformDirection(cam.matrixWorldInverse).normalize();
  }
}
void NOINK;
