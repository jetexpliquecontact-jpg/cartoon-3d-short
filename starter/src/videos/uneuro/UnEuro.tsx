// « L'homme qui volait un euro », one three.js scene for the whole film, realistic decors, crayon characters. A loop: the last
// shot ends on the framing of frame 0. Post chain: ambient occlusion -> world ink -> lens blur -> bloom -> ACES tone map.
import React, { useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { loadFont } from "@remotion/google-fonts/LuckiestGuy";
import { InkPass, noInkFallback } from "../golfcrayon/ink";
import { LensBlur, GrainEffect } from "../golfcrayon/lensblur";
import { GradeEffect } from "./fx";
import { UF, UFLOOR } from "../stylelab/Crayon3D";
import { Word } from "../../components/Captions";
import { CaptionsTikTok } from "../../components/CaptionsTikTok";
import { World, MD, LOOKS } from "./world";
import { TOTAL, V3, WS, T, E, A, ws, shotAt, shotById } from "./story";
import { CrayonCast, sceneAt } from "./rigs";

const { fontFamily } = loadFont();
const INK = "#241726";
export const UNEURO_FRAMES = TOTAL;
/** the punch word of each line (black on a white box): the start of the word (s) */
const PUNCH = [1.65, 4.47, 7.88, 10.38, 12.31, 15.99, 17.88, 21.82, 25.16, 28.28, 31.43, 33.65, 35.5, 40.16, 43.37, 46.47, 47.8, 50.69, 53.61, 56.44, 60.76, 62.72, 66.59, 67.29, 70.39, 72.35, 73.26, 76.42, 82.81, 84.8, 88.22, 90.56, 92.98, 95.6, 100.39, 103.28, 108.09, 113.27, 117.08, 118.93, 122.98, 127.05, 129.75, 133.55, 135.22, 137.04];
const WD = WS as unknown as Word[], ACCENT = PUNCH.map((p) => { const s = ws(p); return WS.findIndex((w) => w.s === s); });
type Dbg = { pos: V3; look: V3; fov?: number };
const props = () => getInputProps() as { noText?: boolean; dbg?: Dbg; jit?: number };
const fwd = new THREE.Vector3();
const Inner: React.FC = () => {
  const f = useCurrentFrame(), { camera, scene, advance, gl } = useThree(), cam = camera as THREE.PerspectiveCamera, [hd] = useState(() => delayRender("uneuro composer", { timeoutInMilliseconds: 110000 })), id = shotAt(f).id, world = useMemo(() => new World(), []);
  useMemo(() => { const p = new THREE.PMREMGenerator(gl); scene.environment = p.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.3; p.dispose(); }, [gl, scene]);
  const fx = useMemo(() => { const ao = new N8AOPostPass(scene, camera, 1080, 1920), c = ao.configuration; c.gammaCorrection = false; c.aoRadius = 0.32; c.distanceFalloff = 1; c.aoSamples = 16; c.denoiseSamples = 8; c.denoiseRadius = 8;
    return { ao, ink: new InkPass(scene, cam, { widthFar: 1, strength: 0.85 }), lens: new LensBlur({ maxCoC: 26, nearScale: 1.2 }), bloom: new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.6, luminanceThreshold: 0.9, luminanceSmoothing: 0.3, mipmapBlur: true, levels: 7, radius: 0.72 }), tone: new ToneMappingEffect({ mode: ToneMappingMode.ACES_FILMIC }), grade: new GradeEffect(), grain: new GrainEffect({ amount: 0.024, cellPx: 2.6 }) }; }, [scene, camera, cam]);
  const ready = useMemo(() => { let done = false; return (c: unknown) => { if (!c || done) return; done = true; requestAnimationFrame(() => requestAnimationFrame(() => { advance(performance.now()); continueRender(hd); })); }; }, [advance, hd]);
  const post = useMemo(() => (<EffectComposer multisampling={4} ref={ready}><primitive object={fx.ao} dispose={null} /><primitive object={fx.ink} dispose={null} /><primitive object={fx.lens.pre} dispose={null} /><primitive object={fx.lens.main} dispose={null} /><primitive object={fx.bloom} dispose={null} /><primitive object={fx.tone} dispose={null} /><primitive object={fx.grade} dispose={null} /><primitive object={fx.grain} dispose={null} /></EffectComposer>), [fx, ready]);
  const cast = sceneAt(id, f); cast.rigs.forEach((r) => { if (r.s.key === "thief") r.pose.face = { ...r.pose.face, lid: 0, e: r.pose.face.e === "smile_closed" ? "smile" : r.pose.face.e }; }); // black paint: his eyes stay open
  const d = world.update(id, f, cam, scene), dbg = props().dbg; if (dbg) { cam.position.set(...dbg.pos); cam.lookAt(...dbg.look); cam.fov = dbg.fov ?? 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); d.focus.set(...dbg.look); d.cInf = 0; }
  { const j = props().jit; if (j) { cam.getWorldDirection(fwd); cam.position.addScaledVector(fwd, j); cam.updateMatrixWorld(); } } // flicker test: the same image from 1 mm closer
  const md = MD[shotById(id).light]; fx.ao.configuration.color = new THREE.Color(md.ao); fx.ao.configuration.intensity = md.aoI;
  const lk = LOOKS[shotById(id).light]; fx.grade.set(lk); fx.grain.seed = f; fx.grain.amount = (props() as { noGrain?: boolean }).noGrain ? 0 : lk.grain;
  useFrame(({ gl: g }) => { g.shadowMap.autoUpdate = false; g.shadowMap.needsUpdate = true; world.mirror.render(g, scene, cam); }, 0.5); // before the composer: the floor's mirror
  UF.value = 960 / Math.tan((cam.fov * Math.PI) / 360); UFLOOR.value = 2.6; noInkFallback(world.root); cam.getWorldDirection(fwd); fx.lens.focus = Math.max(0.05, d.focus.clone().sub(cam.position).dot(fwd)); fx.lens.cInf = d.cInf;
  return (<><primitive object={world.root} dispose={null} /><CrayonCast scene={cast} />{post}</>);
};
/** small labels (what it costs, how many): a cream card with a plum border that slides in from a side */
type Info = { t: number; end: number; lines: string[]; y: number; side: -1 | 1; size?: number };
const INFOS: Info[] = [
  { t: ws(7.18) - 0.05, end: E(31), lines: ["200 000 000 €"], y: 0.12, side: -1, size: 100 },
  { t: T.price - 0.25, end: E(80), lines: ["Café : 4,50 €"], y: 0.13, side: 1, size: 76 },
  { t: ws(46.47) - 0.1, end: E(161), lines: ["30 000 €"], y: 0.12, side: -1, size: 92 },
  { t: ws(74.9), end: E(232), lines: ["Brigitte : 12 000 €"], y: 0.12, side: 1, size: 72 },
  { t: ws(90.81), end: E(272), lines: ["Vol n° 15"], y: 0.12, side: -1, size: 84 }, { t: ws(93.67), end: E(281), lines: ["Vol n° 26"], y: 0.12, side: 1, size: 84 }, { t: ws(96.43), end: E(290), lines: ["Vol n° 37"], y: 0.12, side: -1, size: 84 },
  { t: ws(103.28) + 0.2, end: E(301), lines: ["1 000 000 €"], y: 0.12, side: 1, size: 88 }, { t: ws(129.75), end: E(361), lines: ["1 800 000 €"], y: 0.12, side: -1, size: 96 },
];
const Infos: React.FC = () => { const frame = useCurrentFrame(), { fps } = useVideoConfig(); return (<AbsoluteFill style={{ pointerEvents: "none" }}>{INFOS.map((n) => { const a = Math.round(n.t * fps), b = Math.round(n.end * fps); if (frame < a || frame >= b) return null; const k = spring({ frame: frame - a, fps, config: { damping: 14, stiffness: 160 } });
  return (<div key={n.t} style={{ position: "absolute", top: n.y * 1920, left: n.side < 0 ? 48 : undefined, right: n.side > 0 ? 48 : undefined, transform: `translateX(${n.side * (1 - k) * 760}px) rotate(${-n.side * 2}deg)`, background: "#fff7e6", border: `8px solid ${INK}`, borderRadius: 28, padding: "20px 34px", boxShadow: `0 10px 0 ${INK}`, fontFamily, color: INK, fontSize: n.size ?? 58, lineHeight: 1.12, textAlign: "center" }}>{n.lines.map((l) => <div key={l}>{l}</div>)}</div>); })}</AbsoluteFill>); };
/** the pictures of the security cameras: a cold tint, fine lines, the time */
const Cctv: React.FC = () => { const f = useCurrentFrame(), id = shotAt(f).id; if (![181, 182, 190].includes(id)) return null; const s = 14 + Math.floor((f - Math.round(A(181) * 30)) / 30); return (<AbsoluteFill><AbsoluteFill style={{ background: "#5fb0b8", mixBlendMode: "color", opacity: 0.5 }} /><AbsoluteFill style={{ background: "repeating-linear-gradient(0deg, rgba(0,20,24,.17) 0 3px, rgba(0,0,0,0) 3px 9px)" }} /><AbsoluteFill style={{ background: "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,16,20,.5) 100%)" }} />
  <div style={{ position: "absolute", top: 150, left: 70, right: 70, display: "flex", justifyContent: "space-between", fontFamily: "Menlo, monospace", fontWeight: 700, fontSize: 46, color: "#f2fffb", textShadow: "0 0 8px rgba(0,30,30,.9)" }}><span>{`CAM ${id === 181 ? "04" : id === 182 ? "11" : "01"}`}</span><span>{`03:12:${String(s).padStart(2, "0")}`}</span><span style={{ color: "#ff5a48" }}>{f % 30 < 18 ? "● REC" : "\u00a0\u00a0REC"}</span></div></AbsoluteFill>); };
export const UnEuroShort: React.FC = () => {
  const noText = props().noText; return (<AbsoluteFill style={{ background: "#1a1410" }}>
    <ThreeCanvas width={1080} height={1920} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance" }} camera={{ fov: 40, near: 0.08, far: 700 }}><Inner /></ThreeCanvas>
    <Cctv />{!noText && <Infos />}{!noText && <CaptionsTikTok words={WD} accent={[]} accentIdx={ACCENT} hide={[]} />}
  </AbsoluteFill>);
};
void interpolate;
