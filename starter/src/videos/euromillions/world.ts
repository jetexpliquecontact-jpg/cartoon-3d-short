// The whole EuroMillions short as one three.js scene (sets.ts), posed per frame from story.ts: camera, light preset per shot,
// the doors, the van, the drawer, the lamps, the flashes, the calendar, the bin lorry. Two films are rendered live with the
// same materials and the same ink: the street at the pause (shown on the studio backdrop) and the studio (on the phone), so
// the pause and the zoom out of the phone are seamless.
import * as THREE from "three";
import { JLIGHTS, JLOOK, LIGHTS, LightPreset, WorldLook } from "../golfcrayon/lights";
import { TONE, CHAR, untone } from "../golfcrayon/shade";
import { CREW } from "../stylelab/Crayon3D";
import { InkPass, NOINK } from "../golfcrayon/ink";
import { buildSets, Sets, SPARKS, NCONF, JAR_X, JAR_Z, swapInCar } from "./sets";
import { FPS, V3, Light, ShotDef, Cam, camAt, shotById, lightOf, at, smooth, clamp01, lerp, T, W, A, E, FDJ, STUDIO, BED, STAGE, HOME, OFFICE, UK, VILLA, PARTY, VAN, LANE, DRAWER, PHONE, loopU, exitDoors, vanX, vanDoor, camPause, camStudio, PAUSE_F, shotAt, lorryX, LORRY_Z, phoneAt, FW, CURB, jarAt, DROPS, binLift } from "./story";

const vol = { charGrad: 0.12, bodyGrad: 0.32 }, D = JLIGHTS.day, BARN = JLIGHTS.barn;
const inside = { ...D, ...vol, bias: -0.0009, normalBias: 0.045 };
export const ELIGHTS: Record<Light, LightPreset> = {
  day: { ...D, ...vol, az: 55, el: 44, lit: [1.6, 1.5, 1.32], fog: "#c6d8ee", fogNear: 45, fogFar: 260 },
  lobby: { ...inside, az: 35, el: 62, lit: [1.42, 1.4, 1.34], shade: [0.46, 0.46, 0.55], lift: [0.05, 0.05, 0.09], term: 0.22, fog: "#d6dce8", fogNear: 14, fogFar: 60 },
  studio: { ...JLIGHTS.studio, ...vol, az: 40, el: 40, lit: [1.45, 1.42, 1.4], shade: [0.42, 0.42, 0.56], fog: "#141626", fogNear: 40, fogFar: 120 },
  night: { ...BARN, ...vol, az: 120, el: 50, lit: [0.5, 0.56, 0.86], shade: [0.11, 0.12, 0.24], lift: [0.02, 0.025, 0.06], term: 0.15, fog: "#121528", fogNear: 6, fogFar: 26, sunCol: "#9fb4ff", bias: -0.0009, normalBias: 0.045 },
  stage: { ...BARN, ...vol, az: 175, el: 58, lit: [0.55, 0.52, 0.5], shade: [0.04, 0.04, 0.06], lift: [0.005, 0.005, 0.012], term: 0.1, fog: "#05050a", fogNear: 8, fogFar: 26, sunCol: "#fff2dc", bias: -0.0009, normalBias: 0.045 },
  home: { ...BARN, ...vol, az: 130, el: 52, lit: [1.25, 1.05, 0.82], shade: [0.32, 0.27, 0.34], lift: [0.03, 0.025, 0.05], term: 0.2, fog: "#3a2a24", fogNear: 10, fogFar: 36 },
  flo: { ...D, ...vol, az: 40, el: 52, lit: [1.68, 1.56, 1.3], shade: [0.3, 0.3, 0.42], fog: "#bfe0f6", fogNear: 50, fogFar: 300 },
  golden: { ...JLIGHTS.memory, az: 25, el: 14, fog: "#f0c098", fogNear: 40, fogFar: 260 },
  office: { ...inside, az: 20, el: 66, lit: [1.38, 1.42, 1.42], shade: [0.44, 0.48, 0.56], lift: [0.05, 0.06, 0.09], term: 0.22, fog: "#dfe6ec", fogNear: 12, fogFar: 50 },
  uk: { ...D, ...vol, az: 70, el: 55, lit: [1.18, 1.2, 1.26], shade: [0.48, 0.5, 0.58], lift: [0.06, 0.07, 0.1], term: 0.25, fog: "#c4c8d0", fogNear: 25, fogFar: 140, sunCol: "#e8ecf4" },
  villa: { ...D, ...vol, az: 30, el: 50, lit: [1.72, 1.6, 1.36], shade: [0.3, 0.32, 0.46], fog: "#b8dcf6", fogNear: 50, fogFar: 300 },
  party: { ...BARN, ...vol, az: 100, el: 60, lit: [0.42, 0.3, 0.62], shade: [0.08, 0.06, 0.14], lift: [0.02, 0.01, 0.04], term: 0.12, fog: "#120a20", fogNear: 6, fogFar: 24, bias: -0.0009, normalBias: 0.045 },
};
const skyIn = (c: string) => ({ c: [c, c, c, c, c], e: [0, 4, 10, 20, 40] });
export const ELOOK: Record<Light, WorldLook> = {
  day: { ...JLOOK.day, sky: { c: ["#c6d8ee", "#b4cdea", "#86b0e2", "#5f94d8", "#4a82d0"], e: [0, 4, 12, 26, 60] }, sat: 1.08 },
  lobby: { ...JLOOK.day, sky: skyIn("#d6dce8"), sat: 1.05 }, studio: { ...JLOOK.studio, sky: skyIn("#141626"), sat: 1.0 },
  night: { ...JLOOK.barn, sky: skyIn("#121528"), sat: 1.0 }, stage: { ...JLOOK.barn, sky: skyIn("#05050a"), sat: 1.0 },
  home: { ...JLOOK.barn, sky: skyIn("#3a2a24"), sat: 1.05 },
  flo: { ...JLOOK.day, sky: { c: ["#bfe0f6", "#9fd0f2", "#6ab4ec", "#3f94e0", "#2f80d8"], e: [0, 4, 12, 26, 60] }, sat: 1.14 },
  golden: { ...JLOOK.memory, sky: { c: ["#ffd9a8", "#f6c48e", "#e8a888", "#9f8fc8", "#6f7ac0"], e: [0, 4, 10, 20, 40] }, sat: 1.05 },
  office: { ...JLOOK.day, sky: skyIn("#dfe6ec"), sat: 1.0 },
  uk: { ...JLOOK.day, sky: { c: ["#c4c8d0", "#b8bcc6", "#a8aebc", "#9aa2b2", "#8e96a8"], e: [0, 4, 12, 26, 60] }, sat: 0.94 },
  villa: { ...JLOOK.day, sky: { c: ["#b8dcf6", "#94ccf2", "#5cb0ec", "#3a94e2", "#2a80da"], e: [0, 4, 12, 26, 60] }, sat: 1.14 },
  party: { ...JLOOK.barn, sky: skyIn("#120a20"), sat: 1.1 },
};
export const EGRADE: Record<Light, "day" | "golden"> = { day: "day", lobby: "day", studio: "day", night: "day", stage: "day", home: "day", flo: "day", golden: "golden", office: "day", uk: "day", villa: "day", party: "day" };
type Glow = { key: V3; shade: V3; rim: number; rimCol: string; rimDir: V3; pt: number; ptW: number };
export const EGLOW: Record<Light, Glow> = {
  day: { key: [1, 0.98, 0.94], shade: [0.96, 0.96, 1.06], rim: 0.6, rimCol: "#fff1c8", rimDir: [0.72, 0.45, -0.5], pt: 0, ptW: 0 },
  lobby: { key: [1, 0.99, 0.97], shade: [0.94, 0.95, 1.05], rim: 0.45, rimCol: "#ffffff", rimDir: [-0.6, 0.5, -0.6], pt: 0.05, ptW: 0.1 },
  studio: { key: [1, 0.98, 0.97], shade: [0.9, 0.9, 1.1], rim: 1.0, rimCol: "#8fb8ff", rimDir: [-0.7, 0.4, -0.6], pt: 0, ptW: 0 },
  night: { key: [0.72, 0.76, 1.0], shade: [0.5, 0.54, 0.9], rim: 0.9, rimCol: "#9fc4ff", rimDir: [0.6, 0.5, -0.6], pt: 0.22, ptW: 0.5 },
  stage: { key: [0.6, 0.58, 0.56], shade: [0.3, 0.3, 0.36], rim: 1.2, rimCol: "#fff2dc", rimDir: [0, 0.6, -0.8], pt: 0.15, ptW: 0.4 },
  home: { key: [1, 0.94, 0.86], shade: [0.86, 0.8, 0.96], rim: 0.5, rimCol: "#ffd9a0", rimDir: [-0.6, 0.6, -0.5], pt: 0.1, ptW: 0.32 },
  flo: { key: [1, 0.98, 0.93], shade: [0.95, 0.96, 1.08], rim: 0.65, rimCol: "#fff1c8", rimDir: [0.72, 0.45, -0.5], pt: 0, ptW: 0 },
  golden: { key: [1, 0.9, 0.78], shade: [0.92, 0.86, 1.08], rim: 1.2, rimCol: "#ffa64a", rimDir: [0.75, 0.42, -0.5], pt: 0, ptW: 0 },
  office: { key: [0.98, 1, 1], shade: [0.94, 0.97, 1.06], rim: 0.4, rimCol: "#ffffff", rimDir: [-0.6, 0.5, -0.6], pt: 0.05, ptW: 0.1 },
  uk: { key: [0.96, 0.97, 1.0], shade: [0.94, 0.95, 1.04], rim: 0.35, rimCol: "#ffffff", rimDir: [0.6, 0.5, -0.6], pt: 0, ptW: 0 },
  villa: { key: [1, 0.98, 0.93], shade: [0.95, 0.96, 1.08], rim: 0.65, rimCol: "#fff1c8", rimDir: [0.72, 0.45, -0.5], pt: 0, ptW: 0 },
  party: { key: [0.8, 0.7, 1.0], shade: [0.5, 0.42, 0.8], rim: 1.1, rimCol: "#ff7ac8", rimDir: [-0.7, 0.4, -0.6], pt: 0.3, ptW: 0.6 },
};
const rgbOf = (hex: string, out: THREE.Vector3) => { const c = new THREE.Color(hex); return out.set(c.r, c.g, c.b); };
/** where the shadow map is centred per set (a wide area outside) */
const BASES: Partial<Record<ShotDef["set"], V3>> = { fdj: at(FDJ, -4.5, 0.8, 2.2), flo: at(at(FDJ, 0, 0, 0), 1500, 0.8, 1.5), uk: at(UK, 0, 1, 2) };

export class World {
  root = new THREE.Group();
  private hemi: THREE.HemisphereLight; private sun: THREE.DirectionalLight;
  private sky: THREE.Mesh; private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#c6d8ee", 45, 260);
  private sunCache = new Map<number, THREE.Vector3>();
  private sets: Sets;
  private filmCam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.03, 300);
  private ink: InkPass | null = null;
  private films = { one: false, two: false };
  private cur = { id: 1, f: 0, cam: new THREE.Vector3() };

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: { c0: { value: new THREE.Color() }, c1: { value: new THREE.Color() }, c2: { value: new THREE.Color() }, c3: { value: new THREE.Color() }, c4: { value: new THREE.Color() }, e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el)); c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(50, 48, 24), this.skyMat);
    this.sky.renderOrder = -1; this.sky.frustumCulled = false; this.sky.layers.set(NOINK); R.add(this.sky);
    this.hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 0.6);
    this.sun = new THREE.DirectionalLight("#fff0d6", 2.6); this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.hemi, this.sun, this.sun.target);
    this.sets = buildSets(R);
    this.filmCam.layers.enable(NOINK);
  }

  /** the McLaren 720S model, once loaded (Euromillions.tsx), replaces the procedural luxury cars */
  setCarModel(geo: THREE.BufferGeometry) { swapInCar(this.sets.cars, geo); }

  /** the key light's direction, frozen per shot, relative to where the shot's camera looks */
  private shotSun(id: number, L: LightPreset) {
    let v = this.sunCache.get(id);
    if (v) return v;
    const s = shotById(id); let fx = 0, fz = 0;
    for (let f = s.a; f < s.b; f += 3) { const c = camAt(id, f), x = c.look[0] - c.pos[0], z = c.look[2] - c.pos[2], n = Math.hypot(x, z) || 1; fx += x / n; fz += z / n; }
    const n = Math.hypot(fx, fz) || 1; fx /= n; fz /= n;
    if (s.set === "stage") { fx = 0; fz = -1; } // the spot is behind them: a backlight
    const az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
    v = new THREE.Vector3((fx * Math.cos(az) - fz * Math.sin(az)) * Math.cos(el), Math.sin(el), (fz * Math.cos(az) + fx * Math.sin(az)) * Math.cos(el)).normalize();
    this.sunCache.set(id, v);
    return v;
  }

  /** every shared light uniform for a preset, the sun and its shadow box around `base`, the sky centred on the camera */
  private look(light: Light, sunDir: THREE.Vector3, base: THREE.Vector3, Rr: number, camPos: THREE.Vector3) {
    const L = ELIGHTS[light], K = ELOOK[light], G = EGLOW[light];
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI; this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const lr = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), sunDir).normalize(), lu = new THREE.Vector3().crossVectors(sunDir, lr), tx = (2 * Rr) / 4096;
    const ctr = new THREE.Vector3().copy(lr).multiplyScalar(Math.round(base.dot(lr) / tx) * tx).addScaledVector(lu, Math.round(base.dot(lu) / tx) * tx).addScaledVector(sunDir, base.dot(sunDir));
    const sc = this.sun.shadow.camera; sc.left = -Rr; sc.right = Rr; sc.top = Rr; sc.bottom = -Rr; sc.near = 1; sc.far = 80; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    this.sun.position.copy(ctr).addScaledVector(sunDir, 40); this.sun.target.position.copy(ctr); this.sun.updateMatrixWorld(); this.sun.target.updateMatrixWorld();
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CREW.uKeyTint.value.set(...G.key); CREW.uShadeTint.value.set(...G.shade); CREW.uPtK.value = G.pt; TONE.uPtK.value = G.ptW;
    CREW.uRim.value = G.rim; rgbOf(G.rimCol, CREW.uRimCol.value); CREW.uRimDir.value.set(...G.rimDir).normalize(); CREW.uRimPow.value = 2.1;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    const su = this.skyMat.uniforms; K.sky.c.forEach((h, i) => untone(h, su["c" + i].value));
    const e = K.sky.e.map((deg) => THREE.MathUtils.degToRad(deg)); su.e.value.set(e[1], e[2], e[3], e[4]);
    this.sky.position.copy(camPos); this.sky.scale.setScalar(["day", "flo", "uk", "villa", "golden"].includes(light) ? 4 : 0.9); this.sky.updateMatrixWorld();
    untone(L.fog, this.fog.color); this.fog.near = L.fogNear; this.fog.far = L.fogFar;
  }
  private light(id: number, f: number, camPos: THREE.Vector3, look: THREE.Vector3) {
    const s = shotById(id), light = lightOf(id), L = ELIGHTS[light], sunDir = this.shotSun(id, L), outside = ["fdj", "flo", "uk", "villa", "cars"].includes(s.set) && !["lobby"].includes(light);
    const base = outside && BASES[s.set] ? new THREE.Vector3(...BASES[s.set]!) : look, Rr = outside ? 16 : THREE.MathUtils.clamp(camPos.distanceTo(look) * 1.2 + 1.8, 3, 7);
    void f; this.look(light, sunDir, base, Rr, camPos);
  }
  private setCam(cam: THREE.PerspectiveCamera, c: Cam, far = 300) {
    cam.position.set(...c.pos); cam.up.set(...(c.up ?? [0, 1, 0])); cam.lookAt(...c.look); cam.rotateZ(c.roll);
    cam.fov = c.fov; cam.near = 0.02; cam.far = far; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
  }

  /** the two films, before the main render: the street at the pause (shots 4, 6), the studio seen on the phone (6, 21) */
  renderFilms(gl: THREE.WebGLRenderer, scene: THREE.Scene) {
    const { one, two } = this.films; if (!one && !two) return;
    const S = this.sets, tgt = gl.getRenderTarget(), id = this.cur.id;
    if (!this.ink) { this.ink = new InkPass(scene, this.filmCam); this.ink.setSize(1080, 1920); }
    const shoot = (rt: THREE.WebGLRenderTarget, c: Cam, shotId: number) => {
      this.setCam(this.filmCam, c); const look = new THREE.Vector3(...c.look);
      this.light(shotId, 0, this.filmCam.position, look);
      gl.setRenderTarget(rt); gl.clear(); gl.render(scene, this.filmCam); this.ink!.render(gl, rt);
    };
    if (one) this.posePause(), shoot(S.film1, camPause(), 1);
    if (two) shoot(S.film2, camStudio(), 4);
    gl.setRenderTarget(tgt);
    // back to the shot's own light and state
    const c = camAt(id, this.cur.f); this.light(id, this.cur.f, this.cur.cam, new THREE.Vector3(...c.look));
  }
  /** the street exactly as at the pause (the van leaving) */
  private posePause() { this.poseFDJ(1, PAUSE_F - 1); }
  private poseFDJ(id: number, f: number) {
    const S = this.sets, t = f / FPS;
    const u = loopU(id, t), doors = id === 1 || id === 33 ? exitDoors(u) : id === 11 ? 1 : id === 32 ? 0 : 0;
    S.doorL.rotation.y = -1.25 * doors; S.doorR.rotation.y = 1.25 * doors;
    const vx = id === 1 ? vanX(t) : 400, open = id === 1 ? vanDoor(t) : 0;
    S.van.position.set(FDJ[0] + vx, -0.12, LANE); S.van.rotation.y = Math.PI;
    for (const w of S.wheels) w.rotation.z = -(70 - vx) / 0.36;
    S.vanDoor.position.set(VAN.doorX - VAN.doorW * 0.96 * smooth((open - 0.12) / 0.88), 0, VAN.w / 2 + 0.035 + 0.05 * smooth(open / 0.12));
    // the drawer in shot 14: open, the file goes in, it slides shut, the key turns
    const dOpen = id === 14 ? (t < T.shut14 ? 1 : 1 - smooth((t - T.shut14) / 0.2)) : 0;
    S.drawer.position.x = -0.2 * dOpen; S.lockKey.rotation.x = id === 14 ? (Math.PI / 2) * smooth((t - T.lock) / 0.15) : 0;
    const on = id === 1 || id === 33 || [8, 11, 12, 13].includes(id) ? 0.4 : 2.2; for (const l of S.lobbyLights) l.intensity = on;
    this.poseFx(id === 1, t);
  }
  /** the fireworks and the confetti when you brandish the cheque (shot 1, and the paused film): closed-form flights with drag */
  private poseFx(on: boolean, t: number) {
    const S = this.sets, C = S.confetti, P = S.sparks; C.visible = P.visible = on; if (!on) return;
    const h = (i: number, k: number) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(), v = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1), O = new THREE.Vector3(...FDJ);
    const hide = (m: THREE.InstancedMesh, i: number) => { M.makeScale(0, 0, 0); m.setMatrixAt(i, M); };
    /** position and velocity after a seconds: start c, speed v0, drag k, gravity g */
    const fly = (c: V3, v0: V3, k: number, g: number, a: number) => {
      const ea = Math.exp(-k * a), vt = -g / k;
      p.set(c[0] + (v0[0] * (1 - ea)) / k, c[1] + vt * a + ((v0[1] - vt) * (1 - ea)) / k, c[2] + (v0[2] * (1 - ea)) / k).add(O);
      v.set(v0[0] * ea, vt + (v0[1] - vt) * ea, v0[2] * ea);
    };
    const ground = (z: number) => (z - FDJ[2] > CURB ? -0.115 : 0.004);
    FW.forEach((b, j) => {
      const i0 = j * (SPARKS + 1), a = t - b.t;
      // the launch: a warm streak rises from the pavement to the burst
      const ul = (t - b.t + 0.3) / 0.3;
      if (ul > 0 && ul < 1) {
        const k = 1 - (1 - ul) * (1 - ul); p.set(b.p[0], lerp(0.2, b.p[1], k), b.p[2] + 0.1).add(O);
        q.setFromUnitVectors(Z, new THREE.Vector3(0, 1, 0)); M.compose(p, q, sc.set(0.03, 0.03, 0.32)); P.setMatrixAt(i0 + SPARKS, M);
      } else hide(P, i0 + SPARKS);
      for (let i = 0; i < SPARKS; i++) {
        const life = 0.75 + 0.35 * h(i, j + 1);
        if (a <= 0 || a > life) { hide(P, i0 + i); continue; }
        const th = Math.acos(2 * h(i, j + 7) - 1), ph = 2 * Math.PI * h(i, j + 13), sp = 2.3 + 0.9 * h(i, j + 19);
        fly(b.p, [sp * Math.sin(th) * Math.cos(ph), sp * Math.cos(th) + 0.4, sp * Math.sin(th) * Math.sin(ph)], 2.4, 3.0, a);
        const n = v.length(), w = 0.03 * (1 - (a / life) ** 2);
        q.setFromUnitVectors(Z, v.clone().normalize()); M.compose(p, q, sc.set(w, w, 0.03 + 0.09 * Math.min(1, n / 2.5))); P.setMatrixAt(i0 + i, M);
      }
    });
    const per = NCONF / FW.length, CG = 3.6; // confetti gravity: they land in about 2.5 s, before the kidnap (author v2)
    for (let i = 0; i < NCONF; i++) {
      const b = FW[Math.floor(i / per)], a = t - b.t;
      if (a <= 0) { hide(C, i); continue; }
      const th = Math.acos(2 * h(i, 3) - 1), ph = 2 * Math.PI * h(i, 5), sp = 1.0 + 1.6 * h(i, 9), v0: V3 = [sp * Math.sin(th) * Math.cos(ph), sp * Math.abs(Math.cos(th)) * 0.8 + 0.3, sp * Math.sin(th) * Math.sin(ph) * 0.7 + 0.25];
      // when it lands (bisection on the height), then it lies flat on the pavement
      let lo = 0, hi = 12; fly(b.p, v0, 3.2, CG, hi);
      for (let k = 0; k < 22; k++) { const m = (lo + hi) / 2; fly(b.p, v0, 3.2, CG, m); if (p.y > ground(p.z)) lo = m; else hi = m; }
      const land = lo, aa = Math.min(a, land), sw = 0.1 * Math.sin(aa * (3 + 2 * h(i, 11)) + 6 * h(i, 17)) * Math.min(1, aa * 2);
      fly(b.p, v0, 3.2, CG, aa); p.x += sw;
      if (a >= land) { p.y = ground(p.z) + 0.002 + 0.001 * h(i, 21); e.set(-Math.PI / 2, 0, 6.28 * h(i, 23)); }
      else e.set(aa * (5 + 6 * h(i, 25)) + 6 * h(i, 27), aa * (3 + 5 * h(i, 29)), aa * (4 + 4 * h(i, 31)));
      q.setFromEuler(e); M.compose(p, q, sc.set(1, 1, 1)); C.setMatrixAt(i, M);
    }
    C.instanceMatrix.needsUpdate = true; P.instanceMatrix.needsUpdate = true;
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const t = f / FPS, s = shotById(id), S = this.sets;
    // ---- camera
    const c = camAt(id, f); this.setCam(cam, c, ["fdj", "flo", "uk", "villa", "cars"].includes(s.set) ? 300 : 80);
    const look = new THREE.Vector3(...c.look);
    this.cur = { id, f, cam: cam.position.clone() };
    this.films = { one: id === 4 || id === 6, two: id === 6 || id === 21 };
    this.light(id, f, cam.position, look);
    scene.fog = this.fog; scene.background = null;
    // ---- the street (also posed for the paused film)
    this.poseFDJ(s.set === "fdj" ? id : 1, s.set === "fdj" ? f : PAUSE_F - 1);
    // ---- the studio backdrop: the paused film rolls, grain, scan lines; shot 21's phone shows a plain studio wall
    const bm = S.backMat.uniforms, tb = id === 4 ? t : id === 6 || id === 7 ? E(4) - 1 / FPS : 0;
    if (id === 21) { bm.uMap.value = S.studioTex; bm.uFx.value = 0; bm.uIcon.value = 0; bm.uT.value = 1; }
    else { bm.uMap.value = S.film1.texture; bm.uFx.value = 1; bm.uT.value = tb - T.roll; bm.uIcon.value = tb > T.roll + 0.03 ? 1 : 0; bm.uSeed.value = id === 4 ? Math.floor(t * 24) * 0.37 : 3.1; }
    // ---- the bedroom: the lamp, the phone and its glow, the app on the screen, the bookmark
    const bed = s.set === "bed";
    S.lamp.intensity = bed ? 2.4 : 0;
    const P = PHONE, n = new THREE.Vector3(...P.n).normalize(), up = new THREE.Vector3(...P.top).normalize(), x = new THREE.Vector3().crossVectors(up, n);
    S.phone.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, up, n));
    S.phone.position.set(...at(BED, ...phoneAt(id, t)));
    const pm = S.phoneMat.uniforms;
    pm.uMap.value = id === 6 || id === 21 ? S.film2.texture : S.studioTex; pm.uUIon.value = id === 6 ? smooth((t - A(6) - 0.25) / 0.35) : id === 7 || id === 21 ? 1 : 0;
    pm.uSave.value = id === 21 ? smooth((t - T.tap) / 0.12) : 0; pm.uOn.value = 1;
    S.phoneLight.intensity = bed ? 0.9 : 0; S.phoneLight.position.copy(S.phone.position).addScaledVector(n, 0.12);
    // ---- the stage: the spot, the flashes in the dark
    const st = s.set === "stage";
    S.spot.intensity = st ? 130 : 0; S.beam.visible = st;
    let fl = 0;
    S.flashes.forEach((m, i) => {
      const t0 = A(15) + 0.35 + i * 0.42 + 0.17 * Math.sin(i * 7.1), u = (t - t0) / 0.14;
      m.visible = st && u > 0 && u < 1; if (!m.visible) return;
      const p = at(STAGE, Math.sin(i * 2.4) * 3.2, 1.2 + 0.6 * Math.sin(i * 1.7), 3.2 + 1.4 * Math.cos(i * 3.1));
      m.position.set(...p); m.quaternion.copy(cam.quaternion); m.scale.setScalar(0.9 * (1 - u * 0.4)); fl = Math.max(fl, 1 - u);
      if (1 - u >= fl) S.flashLight.position.set(...p);
    });
    S.flashLight.intensity = st ? 14 * fl * fl : 0;
    // ---- home: the lamp; lunch or the jars; the door opens for the friend
    const home = s.set === "home";
    S.homeLamp.intensity = home ? 3.2 : 0; S.lunch.visible = id === 16 || id === 17; S.jars.visible = id === 27 || id === 28;
    S.jars.children.forEach((J, i) => { const p = jarAt(id, i, t, JAR_X[i], JAR_Z); J.visible = !!p; if (p) J.position.set(...at(HOME, ...p)); J.children[2].visible = id === 28 && t > A(28) + DROPS[i] + 0.3; }); // empty jars, then the savings go in
    S.homeDoor.rotation.y = id === 17 ? -1.5 * smooth((t - (T.friendIn - 0.3)) / 0.35) * (1 - smooth((t - (T.friendIn + 1.1)) / 0.4)) : 0;
    // ---- the office: the neon light; the calendar flies (shot 26); your drawer (shot 24)
    S.officeLight.intensity = s.set === "office" ? 2.2 : 0;
    S.pages.forEach((p, i) => {
      const t0 = A(26) + 0.12 + i * ((E(26) - A(26) - 0.4) / S.pages.length), u = id === 26 ? (t - t0) / 0.42 : id === 25 ? -1 : 2;
      p.visible = u < 1 && (id === 25 || id === 26 ? true : i === S.pages.length - 1);
      if (u <= 0) { p.position.set(0, -0.04, 0.004 + (S.pages.length - i) * 0.0008); p.rotation.set(0, 0, 0); return; }
      p.position.set(0.25 * u + 0.1 * Math.sin(u * 5 + i), -0.04 + 0.5 * u - 0.6 * u * u, 0.05 + 0.4 * u); p.rotation.set(-0.8 * u, 0.6 * u * Math.sin(i), 1.6 * u * (i % 2 ? 1 : -1));
    });
    S.deskDrawer.position.z = at(OFFICE, 0, 0, 0.02)[2] + (id === 24 ? 0.32 * (1 - smooth((t - T.drawerShut) / 0.16)) : id === 23 ? 0 : 0);
    // ---- England: the bin lorry rolls along the street in shot 31
    S.truck.position.set(...at(UK, id === 31 ? lorryX(t) : 60, -0.12, LORRY_Z)); S.truck.rotation.y = Math.PI;
    { const L = binLift(t); S.lift.visible = id === 31; S.lift.position.set(...L.pv); S.lift.rotation.set(0, 0, L.th); }
    S.beacons.forEach((m, i) => { const k = Math.pow(Math.max(0, Math.sin(t * 10 + i * 1.9)), 3); m.color.setRGB(0.45 + 2.5 * k, 0.2 + 1.15 * k, 0.03 + 0.07 * k); }); // turning amber lights
    // ---- the villa's pool, the disco ball, the party lights
    S.water.color.setRGB(0.3 + 0.05 * Math.sin(t * 5), 0.85 + 0.05 * Math.sin(t * 4.3 + 1), 1.15);
    S.sunGlow.quaternion.copy(cam.quaternion);
    S.disco.rotation.y = t * 1.6; S.partyLights.forEach((l, i) => { l.intensity = s.set === "party" ? 5 * (0.55 + 0.45 * Math.sin(t * 9 + i * 2.1)) : 0; });
    void HOME; void VILLA; void PARTY; void STUDIO; void DRAWER; void clamp01; void W; void shotAt;
    return look;
  }
  get fogObj() { return this.fog; }
}
