// Image effects shared by every video (first used in src/videos/uneuro): soft shadows, planar
// reflection, animated normals (rain rings on puddles), procedural stains, alpha-cut foliage (instanced, light passes through),
// subsurface scattering of the skin, light shafts, grade. Nothing changes the shared engine: a film patches its own materials.
// How and where to use them: DECORS.md in the cartoon-3d-short skill.
import React from "react";
import * as THREE from "three";
import { BlendFunction, Effect } from "postprocessing";
import { Uniform } from "three";
import { ctex } from "../golfcrayon/paint";
import { NOINK } from "../golfcrayon/ink";
import { h1, V, UT, rope } from "./decor";

// ---------------- soft shadows: the further the thing that hides the light, the softer the edge (PCSS). radius > 0: size of the sun in
// texels per unit of depth; radius < 0: a constant blur, for lamps
export const softShadows = () => { const C = THREE.ShaderChunk as Record<string, string>; if (C.shadowmap_pars_fragment.includes("ueVogel")) return;
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace("float getShadow(", "vec2 ueVogel( float i, float n, float a ) { float r = sqrt( ( i + 0.5 ) / n ), t = i * 2.39996 + a; return r * vec2( cos( t ), sin( t ) ); }\n\tfloat getShadow(").replace("#if defined( SHADOWMAP_TYPE_PCF )", `
		#if 1
			vec2 tx = 1.0 / shadowMapSize; float ang = 6.2831 * fract( 52.9829189 * fract( dot( floor( gl_FragCoord.xy ), vec2( 0.06711056, 0.00583715 ) ) ) ) * 0.35, rad = - shadowRadius;
			if ( shadowRadius > 0.0 ) { float bs = 0.0, bn = 0.0; for ( float i = 0.0; i < 12.0; i ++ ) { float dz = unpackRGBAToDepth( texture2D( shadowMap, shadowCoord.xy + ueVogel( i, 12.0, 0.0 ) * tx * 26.0 ) ); if ( dz < shadowCoord.z - 0.0006 ) { bs += dz; bn += 1.0; } } rad = bn < 0.5 ? 1.2 : clamp( ( shadowCoord.z - bs / bn ) * shadowRadius, 1.4, 34.0 ); }
			shadow = 0.0; for ( float i = 0.0; i < 28.0; i ++ ) shadow += texture2DCompare( shadowMap, shadowCoord.xy + ueVogel( i, 28.0, ang ) * tx * rad, shadowCoord.z - rad * 0.00002 );
			shadow /= 28.0;
		#elif defined( SHADOWMAP_TYPE_PCF )`); };

// ---------------- the mirror: the scene seen from under the plane y = 0, once per image
export const MIR = { uMir: { value: null as THREE.Texture | null }, uMirM: { value: new THREE.Matrix4() }, uMirK: { value: 0 }, uRain: { value: 0 }, uMirT: UT };
export class Mirror {
  rt = new THREE.WebGLRenderTarget(540, 960, { type: THREE.HalfFloatType, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, samples: 4 }); cam = new THREE.PerspectiveCamera();
  constructor() { MIR.uMir.value = this.rt.texture; this.cam.layers.enable(NOINK); }
  render(gl: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera) {
    if (MIR.uMirK.value <= 0) return; const c = this.cam, p = cam.position, d = cam.getWorldDirection(new THREE.Vector3()), up = V(0, 1, 0).applyQuaternion(cam.quaternion);
    c.position.set(p.x, -p.y, p.z); c.up.set(-up.x, up.y, -up.z).multiplyScalar(1); c.lookAt(p.x + d.x, -p.y - d.y, p.z + d.z); c.near = cam.near; c.far = 60; c.fov = cam.fov; c.aspect = cam.aspect; c.updateProjectionMatrix(); c.updateMatrixWorld();
    MIR.uMirM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    // everything under the floor is cut: the near plane is laid on y = 0
    const pl = new THREE.Plane(V(0, 1, 0), -0.004).applyMatrix4(c.matrixWorldInverse), cp = new THREE.Vector4(pl.normal.x, pl.normal.y, pl.normal.z, pl.constant), P = c.projectionMatrix.elements, q = new THREE.Vector4((Math.sign(cp.x) + P[8]) / P[0], (Math.sign(cp.y) + P[9]) / P[5], -1, (1 + P[10]) / P[14]);
    cp.multiplyScalar(2 / cp.dot(q)); P[2] = cp.x; P[6] = cp.y; P[10] = cp.z + 1; P[14] = cp.w;
    const old = gl.getRenderTarget(), k = MIR.uMirK.value; MIR.uMirK.value = 0; MIR.uMir.value = null; gl.setRenderTarget(this.rt); gl.clear(); gl.render(scene, c); gl.setRenderTarget(old); MIR.uMirK.value = k; MIR.uMir.value = this.rt.texture;
  }
}
const NOISE = `float ueH(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float ueN(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(ueH(i), ueH(i+vec3(1,0,0)), f.x), mix(ueH(i+vec3(0,1,0)), ueH(i+vec3(1,1,0)), f.x), f.y), mix(mix(ueH(i+vec3(0,0,1)), ueH(i+vec3(1,0,1)), f.x), mix(ueH(i+vec3(0,1,1)), ueH(i+vec3(1,1,1)), f.x), f.y), f.z); }
float ueF(vec3 p){ return .5*ueN(p) + .27*ueN(p*2.1) + .15*ueN(p*4.3) + .08*ueN(p*8.7); }
vec2 ueRing(vec2 p, float t){ vec2 s = vec2(0.); for (int k = 0; k < 2; k++) { vec2 q = p * (k == 0 ? 3.1 : 4.7) + float(k) * 7.3, c = floor(q); for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 g = c + vec2(i, j); float h = ueH(vec3(g, 3. + float(k))), u = fract(t * 1.1 + h); vec2 o = g + vec2(ueH(vec3(g, 5.)), ueH(vec3(g, 9.))), d = q - o; float r = length(d), w = r - u * 1.1; s += d / max(r, .05) * sin(w * 26.) * exp(-w*w*70.) * (1. - u); } } return s; }`;
type Opt = { grime?: number; streak?: boolean; mirror?: number; blur?: number; wet?: boolean };
/** stains painted by the shader in world space, and / or a reflection of the scene on the parts that look up */
export const patch = <T extends THREE.Material>(m0: T, o: Opt): T => { const m = m0 as unknown as THREE.MeshStandardMaterial; if (m.userData.ue) return m0; m.userData.ue = 1; const mi = o.mirror ?? 0;
  m.onBeforeCompile = (s) => { Object.assign(s.uniforms, MIR);
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWp, vWn;").replace("#include <fog_vertex>", "#include <fog_vertex>\nvec4 wq = vec4(transformed, 1.); vec3 wn = objectNormal;\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq; wn = mat3(instanceMatrix) * wn;\n#endif\nvWp = (modelMatrix * wq).xyz; vWn = mat3(modelMatrix) * wn;");
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vWp, vWn; uniform sampler2D uMir; uniform mat4 uMirM; uniform float uMirK, uRain, uMirT; ${NOISE}`)
      .replace("#include <map_fragment>", `#include <map_fragment>\nvec3 gp = vWp; gp.x -= floor((gp.x + 150.) / 300.) * 300.; float gN = ueF(gp * vec3(1.1, .5, 1.1)), gM = ueF(gp * ${o.streak ? "vec3(5., .55, 5.)" : "vec3(4.6)"} + 11.); float gK = smoothstep(.36, .66, .55 * gN + .45 * gM); diffuseColor.rgb *= mix(vec3(1.), mix(vec3(1.04), vec3(.6, .57, .56), gK), ${(o.grime ?? 0).toFixed(2)});`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\nroughnessFactor *= mix(1., .62 + .7 * gM, ${o.grime ? ".7" : "0."});`)
      .replace("#include <opaque_fragment>", mi ? `if (uMirK > 0.) { vec3 Vw = normalize(cameraPosition - vWp); vec2 wv = vec2(ueN(gp * 2.3 + uMirT * .5) - .5, ueN(gp * 2.3 + 40. - uMirT * .4) - .5) * ${o.wet ? ".02" : ".004"}; ${o.wet ? "wv += uRain * .02 * ueRing(gp.xz, uMirT);" : ""} vec4 mp = uMirM * vec4(vWp, 1.); vec2 mu = mp.xy / mp.w + wv; float fr = mix(.32, 1., pow(1. - clamp(Vw.y, 0., 1.), 3.)); float up = smoothstep(.9, .98, normalize(vWn).y); float k = clamp(${mi.toFixed(2)} * uMirK * fr * up ${o.wet ? "" : "* mix(1.12, .55, gK)"}, 0., .92); float lo = ${(o.blur ?? 2).toFixed(1)}; vec3 rf = vec3(0.); for (int i = 0; i < 6; i++) { float a = float(i) * 1.047; rf += textureLod(uMir, mu + vec2(cos(a), .55 * sin(a)) * .0018 * exp2(lo), lo).rgb; } outgoingLight = mix(outgoingLight, min(rf / 6., vec3(1.6)), k); }\n#include <opaque_fragment>` : "#include <opaque_fragment>"); };
  m.customProgramCacheKey = () => "ue_p" + JSON.stringify(o); m.needsUpdate = true; return m0; };

// ---------------- alpha-cut foliage: cards with a painted spray of leaves, cut by the picture, thousands in one call, lit through
const sprayT = () => ctex("ue_spray", 512, 512, (g, r) => { g.clearRect(0, 0, 512, 512); g.strokeStyle = "#6a5a34"; g.lineWidth = 8; g.beginPath(); g.moveTo(256, 512); g.quadraticCurveTo(230, 280, 262, 40); g.stroke();
  for (let i = 0; i < 26; i++) { const u = i / 26, y = 480 - u * 440, s = i % 2 ? 1 : -1, x = 250 + 14 * Math.sin(u * 4), a = s * (1.15 - 0.6 * u) + (r() - 0.5) * 0.5, L = (120 - 50 * u) * (0.8 + 0.4 * r()); g.save(); g.translate(x, y); g.rotate(a); const l = 60 + r() * 26; g.fillStyle = `hsl(${78 + r() * 26},${46 + r() * 14}%,${l * 0.62}%)`; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(L * 0.36, -L * 0.3, L * 0.3, -L * 0.85, 0, -L); g.bezierCurveTo(-L * 0.3, -L * 0.85, -L * 0.36, -L * 0.3, 0, 0); g.fill(); g.strokeStyle = "rgba(40,60,20,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -L * 0.9); g.stroke(); g.restore(); } });
let LEAFM: THREE.MeshStandardMaterial | null = null; export const LEAF = { uSun: { value: V(0, 1, 0) }, uSunC: { value: new THREE.Color("#ffffff") }, uWind: { value: 1 } };
const leafMat = () => (LEAFM ??= (() => { const m = new THREE.MeshStandardMaterial({ map: sprayT(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.7 }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, LEAF, { uT: UT }); s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nuniform float uT, uWind; varying vec3 vLw;").replace("#include <project_vertex>", "vec4 wp = instanceMatrix * vec4(transformed, 1.); wp.xyz += uv.y * .035 * uWind * vec3(sin(uT * 2.1 + wp.x * 3. + wp.y * 2.), .5 * sin(uT * 2.9 + wp.z * 4.), cos(uT * 1.9 + wp.y * 3.)); vLw = (modelMatrix * wp).xyz; vec4 mvPosition = modelViewMatrix * wp; gl_Position = projectionMatrix * mvPosition;");
  s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 uSun, uSunC; varying vec3 vLw;").replace("#include <opaque_fragment>", "float thr = pow(max(dot(normalize(vLw - cameraPosition), uSun), 0.), 2.); outgoingLight += diffuseColor.rgb * vec3(1.1, 1., .35) * uSunC * (.08 + .55 * thr);\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => "ue_leaf"; return m; })());
export const foliage = (G: THREE.Object3D, tips: THREE.Vector3[][], per: number, size: number, seed: number) => { const g = new THREE.PlaneGeometry(1, 1, 1, 3), a = g.attributes.position as THREE.BufferAttribute; for (let i = 0; i < a.count; i++) { a.setY(i, a.getY(i) + 0.5); a.setZ(i, -0.25 * a.getY(i) ** 2); } g.computeVertexNormals();
  const o = new THREE.InstancedMesh(g, leafMat(), tips.length * per), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), C = new THREE.Color(); let n = 0;
  tips.forEach((p, j) => { for (let i = 0; i < per; i++) { const k = seed * 1000 + j * per + i, u = 0.6 + h1(k, 1) * (p.length - 1.601), b = Math.floor(u), q = p[b].clone().lerp(p[b + 1], u - b), s = size * (0.7 + 0.6 * h1(k, 5)); E.set((h1(k, 6) - 0.5) * 2.6, h1(k, 7) * 6.3, (h1(k, 8) - 0.5) * 3.4); o.setMatrixAt(n, M.compose(q, Q.setFromEuler(E), V(s, s, s))); const l = 0.7 + 0.5 * h1(k, 9); o.setColorAt(n++, C.setRGB(l, l, l * 0.9)); } });
  o.castShadow = o.receiveShadow = true; o.frustumCulled = false; o.layers.set(NOINK); G.add(o); return o; };
/** a bough that hangs in a corner of the picture, close to the lens */
export const bough = (G: THREE.Object3D, bark: THREE.Material, p: THREE.Vector3[], seed: number) => { const cv = new THREE.CatmullRomCurve3(p), tips: THREE.Vector3[][] = []; const br = (o: THREE.Mesh) => { o.layers.set(NOINK); G.add(o); }; br(rope(cv.getPoints(16), 0.022, bark) as THREE.Mesh); for (let i = 0; i < 11; i++) { const o = cv.getPoint(0.2 + 0.8 * (i / 10)), q = [o]; for (let k = 1; k < 5; k++) q.push(q[k - 1].clone().add(V((h1(seed + i, 1) - 0.4) * 0.14, -0.035 - 0.05 * h1(seed + i, 2) - 0.012 * k, (h1(seed + i, 3) - 0.5) * 0.12))); br(rope(q, 0.005, bark) as THREE.Mesh); tips.push(q); } return foliage(G, tips, 9, 0.24, seed); };

// ---------------- skin: light that comes back through (reddish at the edge of the shadow), and the black paint round the thief's eyes
const walk = (n: unknown, f: (m: THREE.MeshToonMaterial) => void, seen = new Set<unknown>()): void => { if (!n || typeof n !== "object" || seen.has(n)) return; seen.add(n); if (n instanceof THREE.Material) { if ((n as THREE.MeshToonMaterial).isMeshToonMaterial) f(n as THREE.MeshToonMaterial); return; } if (Array.isArray(n)) { n.forEach((x) => walk(x, f, seen)); return; } if (React.isValidElement(n)) { walk(Object.values(n.props as object), f, seen); return; } if ("nodes" in (n as object)) walk((n as { nodes: unknown }).nodes, f, seen); };
export const skin = (parts: unknown[], face: THREE.Material, hex: string, paint: boolean) => { const c = new THREE.Color(hex), on = (m: THREE.MeshToonMaterial, _f: boolean) => { if (m.userData.ue) return; m.userData.ue = 1; const old = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { old.call(m, s, r); s.uniforms.uSkin = { value: c };
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vOp;\nvoid main() { vOp = position;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", `varying vec3 vOp; uniform vec3 uSkin; ${NOISE}\nvoid main() {`).replace("vec3 base = diffuseColor.rgb;", paint ? "vec3 base = diffuseColor.rgb; { float q = ueN(vOp * vec3(60., 190., 60.)); base = mix(base, vec3(.034, .03, .04) * (.6 + 1.1 * q), 1. - smoothstep(.1, .3, distance(base, uSkin))); }" : "vec3 base = diffuseColor.rgb;")
      .replace("vec3 outgoingLight = col;", "{ float nw = dot(normal, gL), sk = 1. - smoothstep(.05, .4, distance(base, uSkin)); col += base * vec3(.62, .13, .06) * smoothstep(-.6, -.02, nw) * (1. - smoothstep(.02, .6, nw)) * sk; col += base * vec3(.8, .22, .1) * pow(max(dot(-Vv, gL), 0.), 2.) * pow(1. - facing, 1.6) * sk; }\nvec3 outgoingLight = col;"); }; m.customProgramCacheKey = () => `ue_skin${paint}`; m.needsUpdate = true; };
  on(face as THREE.MeshToonMaterial, true); walk(parts, (m) => { if (m.color.getHex() === c.getHex()) on(m, false); }); };

// ---------------- light shafts under the lamps, with a little dust
export const shaft = (G: THREE.Object3D, p: [number, number, number], h: number, r0: number, r1: number, col: string, k = 0.2) => { const g = new THREE.CylinderGeometry(r0, r1, h, 40, 1, true), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(col) }, k: { value: k }, uT: UT },
    vertexShader: "varying vec3 n, e, w; varying float h; void main(){ vec4 q = modelMatrix * vec4(position, 1.); w = q.xyz; n = normalize(mat3(modelMatrix) * normal); e = cameraPosition - q.xyz; h = uv.y; gl_Position = projectionMatrix * viewMatrix * q; }",
    fragmentShader: `varying vec3 n, e, w; varying float h; uniform vec3 c; uniform float k, uT; ${NOISE} void main(){ vec3 a = normalize(vec3(n.x, 0., n.z)), b = normalize(vec3(e.x, 0., e.z)); float f = pow(clamp(abs(dot(a, b)), 0., 1.), 1.8), d = .55 + .9 * ueF(vec3(mod(w.x, 300.), w.y - uT * .06, w.z) * 1.6); gl_FragColor = vec4(c * k * f * d * pow(clamp(h, 0., 1.), 1.4) * smoothstep(0., .12, length(e) - .3), 1.); }` }), o = new THREE.Mesh(g, m); o.position.set(p[0], p[1] - h / 2, p[2]); o.layers.set(NOINK); o.renderOrder = 7; o.frustumCulled = false; G.add(o); return o; };

// ---------------- the look: cold shadows, warm lights, corners a little darker
export type Look = { teal: number; con: number; vig: number; sat: number; grain: number; exp: number };
const gradeF = `uniform float teal, con, vig, sat, ex; void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ vec3 g = pow(max(i.rgb * ex, 0.), vec3(1. / 2.2)); g = mix(g, g*g*(3. - 2.*g), con); float l = dot(g, vec3(.2126, .7152, .0722)); g = mix(vec3(l), g, sat); g += teal * (vec3(-.035, .012, .045) * (1. - smoothstep(0., .5, l)) + vec3(.03, .008, -.035) * smoothstep(.35, .9, l)); vec2 d = (uv - .5) * vec2(.95, .85); g *= 1. - vig * smoothstep(.12, .62, dot(d, d) * 1.9); o = vec4(pow(max(g, 0.), vec3(2.2)), i.a); }`;
export class GradeEffect extends Effect { constructor() { super("UeGrade", gradeF, { blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform>(["teal", "con", "vig", "sat", "ex"].map((k) => [k, new Uniform(k === "sat" || k === "ex" ? 1 : 0)])) }); }
  set(l: Look) { const u = this.uniforms; u.get("teal")!.value = l.teal; u.get("con")!.value = l.con; u.get("vig")!.value = l.vig; u.get("sat")!.value = l.sat; u.get("ex")!.value = l.exp; } }
