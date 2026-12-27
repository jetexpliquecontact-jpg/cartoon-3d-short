// Four moods on the realistic decors, one per frame: 0 day, 1 golden hour, 2 gentle evening, 3 inside.
import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { InkPass, noInkFallback, NOINK } from "../golfcrayon/ink";
import { LensBlur } from "../golfcrayon/lensblur";
import { buildChar, CharRig, Pose, UF, UFLOOR } from "../stylelab/Crayon3D";
import { CAST3 } from "../stylelab/Crayon3D";
import { Sets } from "./nature";
import { V, V as V3, add, box, buildHouse, cyl, field, grp, GRASS, ground, h1, hills, leaves, MOODS, MoodRig, pm, plankT, rope, spr, tree } from "./decor";
void V3;
const world = () => {
  const G = new THREE.Group(), S = { v: {}, flames: [], mist: [], birds: [], trees: [], bulbs: [], g: {} } as unknown as Sets, wood = pm("dc_wood", "#b08a5c", { map: plankT(), bs: 3 });
  ground(G, "#b89a70", "dc_ground"); const out = grp(G), back = grp(G); buildHouse(G, S, true); S.wall.color.set("#e6d6ba"); /* limewash: a clean pale wall is friendlier than grey clay */ hills(back);
  const yard = (x: number, z: number) => Math.abs(x) < 3.1 && z < 1.9 && z > -4.2, path = (x: number, z: number) => Math.abs(x + 0.5 * Math.sin(z * 0.4)) < 0.95 && z > 0;
  field(out, 70000, (i) => { const a = h1(i, 1) * 6.283, r = 2.6 + 42 * h1(i, 2) ** 1.3; return [Math.sin(a) * r, Math.cos(a) * r + 2]; }, (x, z, k) => (yard(x, z) ? 0 : path(x, z) || Math.hypot(x, z - 3) < 2.2 ? (k > 0.85 ? 0.07 : 0) : 0.14 + 0.3 * k), 0, GRASS.spring);
  for (const [x, z, h, s, hue] of [[-5.4, -4.5, 4.2, 31, 0.25], [6.2, -6, 4.8, 33, 0.23], [-11, -14, 5, 35, 0.27], [12, -16, 5, 37, 0.22], [-8.5, 1.5, 3.8, 39, 0.25]] as const) leaves(tree(out, x, z, h, s), hue);
  // flowers and a fence
  const pet = new THREE.SphereGeometry(0.035, 10, 8); pet.scale(1, 0.55, 1); const cols = ["#ff6a5a", "#ffd23a", "#ffffff", "#c78aff"].map((c, i) => pm("dc_fl" + i, c, { rough: 0.7 })); for (let i = 0; i < 170; i++) { const a = h1(i, 21) * 6.283, r = 2.7 + 6 * h1(i, 22), x = Math.sin(a) * r, z = Math.cos(a) * r + 2; if (yard(x, z) || path(x, z)) continue; const y = 0.2 + 0.2 * h1(i, 23), g = grp(out, [x, y, z]); add(g, cyl(0.005, 0.006, y, 5), pm("dc_stem", "#5c8a3a"), [0, -y / 2, 0]); for (let k = 0; k < 5; k++) add(g, pet, cols[i % 4], [0.035 * Math.sin(k * 1.257), 0, 0.035 * Math.cos(k * 1.257)]); add(g, new THREE.SphereGeometry(0.022, 8, 6), pm("dc_core", "#e89a20"), [0, 0.014, 0]); }
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const x = s * (3.3 + 0), z = 2.2 + i * 0.8; add(out, box(0.09, 0.8 + 0.06 * h1(i, s + 3), 0.07), wood, [x, 0.4, z], [0, 0.1 * h1(i, 4), 0.05 * (h1(i, 5) - 0.5)]); if (i < 6) for (const y of [0.32, 0.62]) add(out, box(0.035, 0.075, 0.86), wood, [x, y, z + 0.4]); }
  const fest = grp(G), pt = (u: number) => V(-3 + 6 * u, 2.75 - 1.5 * u * (1 - u), 2.6); for (const x of [-3, 3]) add(fest, cyl(0.04, 0.05, 2.75, 10), wood, [x, 1.37, 2.6]); fest.add(rope(Array.from({ length: 16 }, (_, i) => pt(i / 15)), 0.008, pm("dc_rope", "#4a3a2a"))); for (let i = 1; i < 12; i++) { const q = pt(i / 12); add(fest, new THREE.SphereGeometry(0.05, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.45, 0.7) }), [q.x, q.y - 0.07, q.z], [0, 0, 0], false); spr(fest, [q.x, q.y - 0.07, q.z], 0.5, "#ffb860", 0.4); }
  return { G, S, out, fest };
};
const YOU = buildChar({ ...CAST3.find((c) => c.key === "presenter")!, key: "demo" }, false, false);
const SHOTS = [
  { m: MOODS.day, pos: [4.6, 1.75, 11.2], look: [0.2, 1.75, 0], az: 58, you: [2.0, 0, 5.6], yaw: 0.42 }, { m: MOODS.golden, pos: [-4.4, 1.5, 11.6], look: [0.1, 1.8, 0], az: -72, you: [-1.7, 0, 5.8], yaw: -0.38 },
  { m: MOODS.evening, pos: [2.6, 1.5, 9.8], look: [0.1, 1.9, 0], az: 30, you: [0.9, 0, 4.2], yaw: 0.25 }, { m: MOODS.inside, pos: [0.95, 1.4, -0.35], look: [-0.7, 1.12, -3.2], az: 28, you: [-0.95, 0, -2.75], yaw: 0.7 },
] as const;
const Inner: React.FC = () => {
  const f = Math.min(3, useCurrentFrame()), { camera, scene, advance } = useThree(), cam = camera as THREE.PerspectiveCamera, [hd] = useState(() => delayRender("demo", { timeoutInMilliseconds: 110000 })), W = useMemo(world, []), rig = useMemo(() => new MoodRig(), []), you = useRef<THREE.Group>(null), s = SHOTS[f], inside = f === 3;
  const fx = useMemo(() => { const ao = new N8AOPostPass(scene, camera, 1080, 1920), c = ao.configuration; c.gammaCorrection = false; c.aoRadius = 0.35; c.distanceFalloff = 1; c.aoSamples = 16; c.denoiseSamples = 8; c.denoiseRadius = 8; return { ao, ink: new InkPass(scene, cam, { widthFar: 1, strength: 0.85 }), lens: new LensBlur({ maxCoC: 26, nearScale: 1.2 }), bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.4, luminanceThreshold: 0.95, luminanceSmoothing: 0.3, mipmapBlur: true, levels: 7, radius: 0.72 }), tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }) }; }, [scene, camera, cam]);
  const ready = useMemo(() => { let done = false; return (c: unknown) => { if (!c || done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => { advance(performance.now()); continueRender(hd); })); }; }, [advance, hd]);
  useLayoutEffect(() => { you.current?.traverse((o) => o.layers.set(NOINK)); });
  cam.position.set(s.pos[0], s.pos[1], s.pos[2]); cam.lookAt(s.look[0], s.look[1], s.look[2]); cam.fov = inside ? 58 : 46; cam.near = 0.05; cam.far = 700; cam.layers.enable(NOINK); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  const tgt = V(s.you[0], 1, s.you[2]); rig.set(s.m, cam, scene, tgt, s.az, inside ? 5 : 9, inside ? [[V(0.15, 1.72, -1.75), 7], [V(1.3, 1.6, -0.4), 5], [V(-2, 1.9, -1.2), 4]] : [[V(1.62, 1.3, 0.75), 3], [V(-1.5, 2.3, 2.8), 7], [V(1.5, 2.3, 2.8), 7], [V(0, 1.9, -1.5), 5]]);
  fx.ao.configuration.color = new THREE.Color(s.m.ao); fx.ao.configuration.intensity = s.m.aoI; const v = W.S.v; for (const k of Object.keys(v) as (keyof typeof v)[]) v[k].visible = k === "farm" && inside; W.S.door.rotation.y = f === 0 ? 1.7 : 0; W.S.bolt.visible = false; W.fest.visible = f === 2; W.S.lamp.visible = inside || f > 0; W.S.spill.visible = f === 1 || f === 2; for (const p of W.S.pane) { p.visible = !inside; p.material.color.setRGB(...(f === 0 ? [0.3, 0.42, 0.5] : [1.5, 0.85, 0.36]) as [number, number, number]); }
  UF.value = 960 / Math.tan((cam.fov * Math.PI) / 360); UFLOOR.value = 2.6; noInkFallback(W.G); fx.lens.focus = tgt.distanceTo(cam.position); fx.lens.cInf = 4;
  const pose = { arms: [{ a: 14, f: 8, e: -6, ef: 12 }, { a: 14, f: 8, e: -6, ef: 12 }], head: [0, 6, 3], face: { e: "smile_closed", lid: 0, look: 0 } } as unknown as Pose;
  return (<><primitive object={W.G} dispose={null} /><primitive object={rig.root} dispose={null} /><group ref={you} position={[s.you[0], s.you[1], s.you[2]]} rotation={[0, s.yaw, 0]} scale={1.64}><CharRig b={YOU} pose={pose} /></group>
    {useMemo(() => (<EffectComposer multisampling={4} ref={ready}><primitive object={fx.ao} dispose={null} /><primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} /><primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /></EffectComposer>), [fx, ready])}</>);
};
export const DecorDemo: React.FC = () => (<AbsoluteFill><ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 46, near: 0.05, far: 700 }}><Inner /></ThreeCanvas></AbsoluteFill>);
