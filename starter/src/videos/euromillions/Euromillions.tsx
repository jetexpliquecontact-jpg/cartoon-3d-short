// « Pourquoi gagner à l'EuroMillions serait la pire chose qui puisse t'arriver » (2026-12-18), in the 3D crayon direction of the
// North Korea short. A loop: the last shot walks you back to the doors of the FDJ, the picture of frame 0.
// Same post chain: ambient occlusion -> world ink -> lens blur -> bloom -> neutral tone map -> grade.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import { AbsoluteFill, continueRender, delayRender, getInputProps, getStaticFiles, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { STLLoader } from "three/examples/jsm/loaders/STLLoader.js";
import { MCLAREN_FILE } from "./sets";
import { ThreeCanvas } from "@remotion/three";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { N8AOPostPass } from "n8ao";
import { loadFont } from "@remotion/google-fonts/LuckiestGuy";
import { InkPass, noInkFallback } from "../golfcrayon/ink";
import { LensBlur } from "../golfcrayon/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../golfcrayon/grade";
import { UF, UFLOOR } from "../stylelab/Crayon3D";
import { Word } from "../../components/Captions";
import { CaptionsTikTok } from "../../components/CaptionsTikTok";
import WORDS from "../../../shorts/euromillions/voice/words.json";
import { World, EGRADE } from "./world";
import { TOTAL, FPS, W, V3, BED, GUY_MOUTH, A, E, at, blackAt, camAt, dofAt, lightOf, shotAt, smooth } from "./story";
import { CrayonCast, sceneAt, headAt } from "./rigs";

const { fontFamily } = loadFont();
const INK = "#241726";
export const EUROMILLIONS_FRAMES = TOTAL;
/** TikTok captions (the channel's rule): the punch word of each line, in black on a white box */
const PUNCH = ["l'euromillions", "pire", "raconte", "4", "gagnant", "anonyme", "géant", "photo", "story", "nom", "130", "personne", "meilleur", "floride", "30", "non", "jamais",
  "enregistre", "millionnaire", "lendemain", "lamborghini", "36", "réfléchir", "intelligemment", "9", "villas", "voitures", "fêtes", "éboueur", "répondre"];
const WD = WORDS as (Word & { bip?: boolean })[];
const ACCENT = WD.map((w, i) => (PUNCH.includes(w.w.toLowerCase().replace("’", "'")) ? i : -1)).filter((i) => i >= 0);
type PostToggles = { ao: boolean; ink: boolean; lens: boolean; pre: boolean; bloom: boolean; grade: boolean };
const toggles = (): PostToggles => ({ ao: true, ink: true, lens: true, pre: true, bloom: true, grade: true, ...((getInputProps() as { post?: Partial<PostToggles> }).post ?? {}) });
const makeBloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.75, luminanceThreshold: 0.86, luminanceSmoothing: 0.3, mipmapBlur: true, levels: 6, radius: 0.7 });
  const mip = b.mipmapBlurPass, setSize = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => setSize(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const makeAO = (scene: THREE.Scene, camera: THREE.Camera) => {
  const p = new N8AOPostPass(scene, camera, 1080, 1920), c = p.configuration;
  c.gammaCorrection = false; c.aoRadius = 0.32; c.distanceFalloff = 1.0; c.intensity = 3.0; c.aoSamples = 16; c.denoiseSamples = 8; c.denoiseRadius = 10;
  c.color = new THREE.Color("#2a1838"); c.halfRes = false;
  return p;
};
const fwd = new THREE.Vector3(), fpt = new THREE.Vector3();

const Inner: React.FC<{ id: number }> = ({ id }) => {
  const f = useCurrentFrame();
  const { camera, scene, advance } = useThree();
  const [composerHandle] = useState(() => delayRender("euromillions composer"));
  const onComposer = useMemo(() => {
    let done = false;
    return (c: unknown) => {
      if (!c || done) return;
      done = true;
      requestAnimationFrame(() => requestAnimationFrame(() => { advance(performance.now()); continueRender(composerHandle); }));
    };
  }, [advance, composerHandle]);
  const world = useMemo(() => new World(), []);
  useEffect(() => { // the McLaren 720S for shot 302 (author v2), only when its file is in public/
    if (!getStaticFiles().some((s) => s.name === MCLAREN_FILE)) return;
    const h = delayRender("mclaren"); let alive = true;
    fetch(staticFile(MCLAREN_FILE)).then((r) => r.arrayBuffer()).then((buf) => { if (!alive) return continueRender(h); world.setCarModel(new STLLoader().parse(buf));
      requestAnimationFrame(() => requestAnimationFrame(() => { advance(performance.now()); continueRender(h); })); // redraw: the first frame may already be on the canvas
    }).catch((e) => { console.error("mclaren", e); continueRender(h); });
    return () => { alive = false; };
  }, [world, advance]);
  const on = useMemo(toggles, []);
  const fx = useMemo(() => ({
    ao: makeAO(scene, camera),
    ink: new InkPass(scene, camera as THREE.PerspectiveCamera),
    lens: new LensBlur({ maxCoC: 24, nearScale: 1.2 }),
    bloom: makeBloom(),
    tone: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }),
    grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [camera, scene]);
  useEffect(() => () => fx.ink.dispose(), [fx]);
  const post = useMemo(() => (
    <EffectComposer multisampling={4} ref={onComposer}>
      {on.ao ? <primitive object={fx.ao} dispose={null} /> : null}
      {on.ink ? <primitive object={fx.ink} dispose={null} /> : null}
      {on.lens && on.pre ? <primitive object={fx.lens.pre} dispose={null} /> : null}
      {on.lens ? <primitive object={fx.lens.main} dispose={null} /> : null}
      {on.bloom ? <primitive object={fx.bloom} dispose={null} /> : null}
      <primitive object={fx.tone} dispose={null} />
      {on.grade ? <primitive object={fx.grade} dispose={null} /> : null}
    </EffectComposer>
  ), [fx, on, onComposer]);
  const cam = camera as THREE.PerspectiveCamera;
  const cast = sceneAt(id, f);
  const target = world.update(id, f, cam, scene);
  // a control camera for checks (input prop `dbg`: {pos, look, fov}), never in the film
  const dbg = (getInputProps() as { dbg?: { pos: V3; look: V3; fov?: number } }).dbg;
  if (dbg) { cam.position.set(...dbg.pos); cam.up.set(0, 1, 0); cam.lookAt(...dbg.look); cam.fov = dbg.fov ?? 50; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); target.set(...dbg.look); }
  // the films (the paused street of shot 4, the studio seen in the phone) are drawn before the frame, with their own ink
  useFrame((st) => world.renderFilms(st.gl, scene));
  UF.value = 960 / Math.tan((cam.fov * Math.PI) / 360);
  UFLOOR.value = 2.6; // characters keep their outline from afar (author, 2026-12-18)
  noInkFallback(world.root);
  const d = dofAt(f);
  cam.getWorldDirection(fwd);
  if (d.focus) fpt.set(...d.focus); else fpt.copy(target);
  fx.lens.focus = Math.max(0.05, fpt.sub(cam.position).dot(fwd));
  fx.lens.cInf = d.cInf;
  gradeFor(fx.grade, EGRADE[lightOf(id)]);
  return (
    <>
      <primitive object={world.root} dispose={null} />
      <CrayonCast scene={cast} />
      {post}
    </>
  );
};

const dprOverride = () => (getInputProps() as { post?: { dpr?: number } }).post?.dpr;
const ShotView: React.FC<{ id: number }> = ({ id }) => (
  <AbsoluteFill>
    <ThreeCanvas width={1080} height={1920} {...(dprOverride() ? { dpr: dprOverride() } : {})} shadows gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.0 }}
      camera={{ fov: 40, near: 0.03, far: 3500 }}>
      <Inner id={id} />
    </ThreeCanvas>
  </AbsoluteFill>
);

/** a light vignette, a bit heavier at night and on the stage */
const Vignette: React.FC<{ f: number }> = ({ f }) => {
  const l = lightOf(shotAt(f).id), a = l === "night" || l === "stage" || l === "party" ? 0.5 : l === "studio" ? 0.3 : 0.4;
  return <AbsoluteFill style={{ background: `radial-gradient(ellipse 78% 62% at 50% 47%, rgba(6,6,20,0) 45%, rgba(6,6,20,${a}) 100%)` }} />;
};
const project = (id: number, f: number, p: V3): [number, number, number] => {
  const c = camAt(id, f), cam = new THREE.PerspectiveCamera(c.fov, 1080 / 1920, 0.03, 100);
  cam.position.set(...c.pos); if (c.up) cam.up.set(...c.up); cam.lookAt(...c.look); cam.updateMatrixWorld(); const v = new THREE.Vector3(...p), d = v.distanceTo(cam.position); v.project(cam);
  return [(v.x * 0.5 + 0.5) * 1080, (0.5 - v.y * 0.5) * 1920, 960 / Math.tan((c.fov * Math.PI) / 360) / d];
};
/** « ce fils de *** »: a black bar on his mouth for the bleep */
const BipBar: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; if (shotAt(f).id !== 7 || t < W.bip - 0.04 || t > W.bipE + 0.12) return null;
  const [x, y, k] = project(7, f, at(BED, ...GUY_MOUTH)), w = 0.15 * k, h = 0.05 * k, s = 1 + 0.15 * Math.exp(-(t - W.bip + 0.04) * 30);
  return (
    <div style={{ position: "absolute", left: x, top: y, width: w, height: h, transform: `translate(-50%,-50%) rotate(-4deg) scale(${s})`, background: "#0b0a10", borderRadius: h * 0.18,
      display: "flex", alignItems: "center", justifyContent: "center", fontFamily, fontSize: h * 0.62, color: "#ffffff", letterSpacing: h * 0.05 }}>BIP</div>
  );
};
/** the couple nobody knows: a white « ? » above each silhouette */
const Questions: React.FC<{ f: number }> = ({ f }) => {
  const t = f / FPS; if (shotAt(f).id !== 15) return null;
  return (
    <AbsoluteFill>
      {sceneAt(15, f).rigs.map((r, i) => {
        const u = t - (W.personne - 0.1) - i * 0.14; if (u < 0) return null;
        const h = headAt(r), [x, y, k] = project(15, f, [h[0], h[1] + 0.42, h[2]]), size = 0.3 * k;
        const s = u < 0.22 ? 1.25 * smooth(u / 0.14) : 1 + 0.25 * Math.exp(-(u - 0.22) * 12);
        return <div key={i} style={{ position: "absolute", left: x, top: y + 6 * Math.sin(t * 4 + i * 2), transform: `translate(-50%,-50%) rotate(${(i ? 8 : -8) + 4 * Math.sin(t * 3 + i)}deg) scale(${s})`,
          fontFamily, fontSize: size, color: "#ffffff", WebkitTextStroke: `${Math.round(size * 0.08)}px ${INK}`, paintOrder: "stroke fill", lineHeight: 1 }}>?</div>;
      })}
    </AbsoluteFill>
  );
};
/** small fact labels (they explain where, who): a cream card with a plum border that slides in from a side */
type Info = { t: number; end: number; lines: string[]; y: number; side: -1 | 1; size?: number };
const INFOS: Info[] = [
  { t: A(18) + 0.12, end: E(18), lines: ["Floride, États-Unis"], y: 0.1, side: -1, size: 58 },
  { t: W.m36 - 0.15, end: E(26) - 0.1, lines: ["gagnante de", "36 millions €"], y: 0.1, side: 1, size: 54 },
  { t: A(29) + 0.12, end: E(29), lines: ["Royaume-Uni, 19 ans"], y: 0.1, side: -1, size: 58 },
];
const Infos: React.FC = () => {
  const frame = useCurrentFrame(), { fps } = useVideoConfig();
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {INFOS.map((n) => {
        const a = Math.round(n.t * fps), b = Math.round(n.end * fps);
        if (frame < a || frame >= b) return null;
        const inK = spring({ frame: frame - a, fps, config: { damping: 14, stiffness: 160 } }), outK = interpolate(frame, [b - 7, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
        return (
          <div key={n.t} style={{
            position: "absolute", top: n.y * 1920, left: n.side < 0 ? 48 : undefined, right: n.side > 0 ? 48 : undefined,
            transform: `translateX(${n.side * (1 - inK + outK) * 760}px) rotate(${-n.side * 2}deg)`, background: "#fff7e6", border: `8px solid ${INK}`, borderRadius: 28,
            padding: "20px 34px", boxShadow: `0 10px 0 ${INK}`, fontFamily, color: INK, fontSize: n.size ?? 58, lineHeight: 1.12, textAlign: "center",
          }}>{n.lines.map((l) => <div key={l}>{l}</div>)}</div>
        );
      })}
    </AbsoluteFill>
  );
};

export const EuromillionsShort: React.FC = () => {
  const f = useCurrentFrame(), noText = (getInputProps() as { noText?: boolean }).noText, id = shotAt(f).id, black = blackAt(f);
  return (
    <AbsoluteFill style={{ background: "#0a0f26" }}>
      <ShotView key={id} id={id} />
      <Vignette f={f} />
      {black > 0 ? <AbsoluteFill style={{ background: "#04050c", opacity: black }} /> : null}
      <BipBar f={f} />
      {!noText && <Questions f={f} />}
      {!noText && <Infos />}
      {!noText && <CaptionsTikTok words={WD} accent={[]} accentIdx={ACCENT} hide={[]} />}
    </AbsoluteFill>
  );
};
