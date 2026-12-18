// Style lab sheets (1920 x 1080, one still each): the same 4 characters in each candidate art direction, in a vivid,
// lit setting. A, C, D are SVG (svgchar.tsx); B is real 3D (Vinyl3D.tsx).
import React from "react";
import { AbsoluteFill } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { CAST } from "./cast";
import { Char2D, Style2D, ell } from "./svgchar";

const { fontFamily } = loadFont("normal", { weights: ["700", "900"], subsets: ["latin", "latin-ext"] });
export const LAB_FONT = fontFamily;

const XS = [320, 760, 1180, 1600];
const SCALE: Record<Style2D, number> = { A: 0.8, C: 0.75, D: 0.72 };
const FEET = 1000;

// deterministic pseudo-random
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export const Label: React.FC<{ letter: string; name: string; line: string; theme: "neon" | "paper" | "comic" | "vinyl" }> = ({ letter, name, line, theme }) => {
  const box: React.CSSProperties =
    theme === "neon" ? { background: "rgba(20,6,48,0.72)", border: "4px solid #63f3ff", boxShadow: "0 0 24px #63f3ff, inset 0 0 18px rgba(99,243,255,0.4)", color: "#fff", borderRadius: 18 }
      : theme === "paper" ? { background: "#fffaf0", color: "#2b1d2e", borderRadius: 6, boxShadow: "8px 10px 0 rgba(42,18,64,0.25)", transform: "rotate(-1.5deg)" }
        : theme === "comic" ? { background: "#fff36b", color: "#0d0b12", border: "6px solid #0d0b12", boxShadow: "10px 10px 0 #0d0b12" }
          : { background: "linear-gradient(135deg,#ffffffee,#ffe3f6ee)", color: "#2a0f5a", borderRadius: 40, boxShadow: "0 10px 40px rgba(255,63,176,0.55)" };
  const big: React.CSSProperties = theme === "neon" ? { textShadow: "0 0 12px #ff4fd8, 0 0 28px #ff4fd8" } : {};
  return (
    <div style={{ position: "absolute", left: 56, top: 44, padding: "18px 30px", fontFamily, ...box }}>
      <div style={{ fontWeight: 900, fontSize: 58, letterSpacing: 1, lineHeight: 1.05, ...big }}>{letter} · {name}</div>
      <div style={{ fontWeight: 700, fontSize: 27, marginTop: 6, opacity: 0.92 }}>{line}</div>
    </div>
  );
};

const lineup = (st: Style2D) => CAST.map((s, i) => <Char2D key={s.key} s={s} st={st} x={XS[i]} y={FEET} scale={SCALE[st]} id={`${st}${i}_`} />);

// ---------------------------------------------------------------- A : Pop lumineux (neon dusk)
const BgA: React.FC = () => {
  const blds: React.ReactNode[] = [];
  let x = -20;
  for (let i = 0; x < 1940; i++) {
    const w = 90 + rnd(i) * 140, h = 180 + rnd(i + 50) * 330, top = 860 - h;
    blds.push(<rect key={"b" + i} x={x} y={top} width={w} height={h + 10} fill={i % 2 ? "#2c0f63" : "#3a1478"} />);
    for (let r = 0; r < Math.floor(h / 46); r++) for (let k = 0; k < Math.floor(w / 38); k++) {
      const v = rnd(i * 97 + r * 13 + k);
      if (v > 0.55) blds.push(<rect key={`w${i}_${r}_${k}`} x={x + 12 + k * 38} y={top + 18 + r * 46} width={20} height={24} rx={3} fill={v > 0.88 ? "#63f3ff" : v > 0.75 ? "#ff7ad8" : "#ffd96b"} opacity={0.9} />);
    }
    x += w + 6;
  }
  return (
    <g>
      <defs>
        <linearGradient id="skyA" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#14063a" /><stop offset="0.35" stopColor="#4d1691" /><stop offset="0.62" stopColor="#d42f86" /><stop offset="0.8" stopColor="#ff8a4c" />
        </linearGradient>
        <radialGradient id="sunA"><stop offset="0" stopColor="#fff6c2" /><stop offset="0.28" stopColor="#ffb54d" stopOpacity="0.95" /><stop offset="1" stopColor="#ff3f8e" stopOpacity="0" /></radialGradient>
        <linearGradient id="sunDisc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff07a" /><stop offset="1" stopColor="#ff4f8b" /></linearGradient>
        <linearGradient id="floorA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#40157a" /><stop offset="1" stopColor="#12052c" /></linearGradient>
        <filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
        <filter id="soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="26" /></filter>
        <filter id="bok" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <rect width={1920} height={1080} fill="url(#skyA)" />
      <circle cx={960} cy={650} r={560} fill="url(#sunA)" />
      <circle cx={960} cy={640} r={210} fill="url(#sunDisc)" />
      {[0, 1, 2, 3, 4].map((k) => <rect key={k} x={740} y={660 + k * 34} width={440} height={8 + k * 4} fill="#d42f86" />)}
      {Array.from({ length: 40 }, (_, i) => <circle key={"st" + i} cx={rnd(i + 7) * 1920} cy={rnd(i + 70) * 330} r={1.5 + rnd(i + 3) * 2.5} fill="#fff" opacity={0.5 + rnd(i) * 0.5} />)}
      {blds}
      {/* neon signs */}
      <g filter="url(#glow)">
        <circle cx={1450} cy={470} r={62} fill="none" stroke="#ff4fd8" strokeWidth={11} />
        <path d="M1420 470 L1450 440 L1480 470 L1450 500 Z" fill="none" stroke="#ffe86b" strokeWidth={8} />
        <path d="M210 420 l40 -60 l0 50 l40 -60" fill="none" stroke="#63f3ff" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        <path d={"M1700 380 h120 M1700 410 h90"} stroke="#7dff8a" strokeWidth={9} strokeLinecap="round" />
        <line x1={0} y1={862} x2={1920} y2={862} stroke="#ff7ad8" strokeWidth={5} />
      </g>
      <rect y={862} width={1920} height={220} fill="url(#floorA)" />
      <ellipse cx={960} cy={940} rx={330} ry={70} fill="#ff8a4c" opacity={0.35} filter="url(#soft)" />
      {[...Array(9)].map((_, k) => <line key={"g" + k} x1={960 + (k - 4) * 80} y1={862} x2={960 + (k - 4) * 420} y2={1080} stroke="#ff7ad8" strokeWidth={2} opacity={0.35} />)}
      {/* spotlights + rim glow */}
      {XS.map((x, i) => <path key={"sp" + i} d={`M${x - 40} 0 L${x + 40} 0 L${x + 230} ${FEET} L${x - 230} ${FEET} Z`} fill="#ffffff" opacity={0.07} filter="url(#soft)" />)}
      <circle cx={2010} cy={520} r={330} fill="#63f3ff" opacity={0.28} filter="url(#soft)" />
      <circle cx={-90} cy={560} r={300} fill="#ff4fd8" opacity={0.22} filter="url(#soft)" />
      {XS.map((x, i) => <ellipse key={"sh" + i} cx={x - 30} cy={FEET + 4} rx={150} ry={24} fill="#0b0322" opacity={0.6} filter="url(#bok)" />)}
      {XS.map((x, i) => <ellipse key={"pool" + i} cx={x} cy={FEET + 6} rx={210} ry={40} fill="#ffcf7a" opacity={0.16} filter="url(#bok)" />)}
    </g>
  );
};
const BokehA: React.FC = () => (
  <g filter="url(#bok)">
    {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={rnd(i + 200) * 1920} cy={120 + rnd(i + 300) * 700} r={10 + rnd(i + 400) * 26} fill={["#63f3ff", "#ff4fd8", "#ffd96b", "#7dff8a"][i % 4]} opacity={0.22} />)}
  </g>
);
export const StyleA: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080"><BgA />{lineup("A")}<BokehA /></svg>
    <Label letter="A" name="POP LUMINEUX" line="2D · grosses têtes, couleurs néon, ombres franches, contre-jour cyan" theme="neon" />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- C : Papier découpé
const cloud = (x: number, y: number, k: number) => ell(x, y, 70 * k, 48 * k) + ell(x + 70 * k, y + 8 * k, 56 * k, 40 * k) + ell(x - 66 * k, y + 12 * k, 50 * k, 34 * k) + ell(x + 10 * k, y - 34 * k, 50 * k, 44 * k);
const BgC: React.FC = () => {
  const houses: React.ReactNode[] = [];
  const hx = [80, 330, 560, 1290, 1520, 1760];
  hx.forEach((x, i) => {
    const w = 150 + (i % 3) * 30, h = 140 + ((i * 7) % 4) * 40, base = 790, col = ["#ff7a59", "#2ec4b6", "#9b5de5", "#ff4f8b", "#3a86ff", "#f15bb5"][i];
    houses.push(<g key={"h" + i} filter="url(#layer)">
      <rect x={x} y={base - h} width={w} height={h + 20} fill={col} />
      <path d={`M${x - 16} ${base - h} L${x + w / 2} ${base - h - 80} L${x + w + 16} ${base - h} Z`} fill="#ffd23f" />
      {[0, 1].map((k) => <rect key={k} x={x + 26 + k * (w - 86)} y={base - h + 30} width={34} height={40} fill="#fffaf0" />)}
      <rect x={x + w / 2 - 20} y={base - 60} width={40} height={64} fill="#5b2a86" />
    </g>);
  });
  return (
    <g>
      <defs>
        <filter id="layer" x="-10%" y="-20%" width="120%" height="150%"><feDropShadow dx="4" dy="9" stdDeviation="6" floodColor="#2a1240" floodOpacity="0.3" /></filter>
        <filter id="cut" x="-25%" y="-25%" width="150%" height="150%">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="5" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="6" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feDropShadow in="d" dx="3" dy="5" stdDeviation="3" floodColor="#3a1d3f" floodOpacity="0.3" />
        </filter>
        <filter id="sticker" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="2" seed="9" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="8" xChannelSelector="R" yChannelSelector="G" result="d" />
          <feDropShadow in="d" dx="10" dy="16" stdDeviation="9" floodColor="#2a1240" floodOpacity="0.38" />
        </filter>
        <filter id="grain" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="2" />
          <feColorMatrix values="0 0 0 0 0.2  0 0 0 0 0.12  0 0 0 0 0.2  0 0 0 0.13 0" />
        </filter>
      </defs>
      <rect width={1920} height={1080} fill="#58c8f2" />
      <circle cx={1580} cy={230} r={290} fill="#8fdcff" />
      <circle cx={1580} cy={230} r={200} fill="#b5e9ff" />
      <g filter="url(#layer)">
        {Array.from({ length: 14 }, (_, i) => { const a0 = (i / 14) * Math.PI * 2, a1 = a0 + 0.12; return <path key={i} d={`M${1580 + 140 * Math.cos(a0)} ${230 + 140 * Math.sin(a0)} L${1580 + 200 * Math.cos(a0 + 0.06)} ${230 + 200 * Math.sin(a0 + 0.06)} L${1580 + 140 * Math.cos(a1)} ${230 + 140 * Math.sin(a1)} Z`} fill="#ffb703" />; })}
        <circle cx={1580} cy={230} r={118} fill="#ffd23f" />
      </g>
      <g filter="url(#layer)"><path d={cloud(380, 200, 1.1)} fill="#fffaf0" /><path d={cloud(1050, 140, 0.8)} fill="#fffaf0" /><path d={cloud(760, 330, 0.6)} fill="#fffaf0" /></g>
      <path filter="url(#layer)" d="M0 640 Q240 520 480 610 T960 600 T1440 580 T1920 600 V1080 H0 Z" fill="#ff6b9a" />
      <path filter="url(#layer)" d="M0 730 Q300 650 620 720 T1260 700 T1920 720 V1080 H0 Z" fill="#ffbe0b" />
      {houses}
      <path filter="url(#layer)" d="M0 800 Q480 770 960 800 T1920 795 V1080 H0 Z" fill="#20c997" />
      <path filter="url(#layer)" d="M780 1080 Q860 930 960 860 Q1060 930 1140 1080 Z" fill="#fff1d6" />
      {Array.from({ length: 22 }, (_, i) => <rect key={"cf" + i} x={rnd(i + 900) * 1920} y={80 + rnd(i + 950) * 480} width={14} height={8} rx={2} fill={["#ff4f8b", "#ffd23f", "#9b5de5", "#fffaf0"][i % 4]} transform={`rotate(${rnd(i) * 180} ${rnd(i + 900) * 1920} ${80 + rnd(i + 950) * 480})`} />)}
      {XS.map((x, i) => <ellipse key={"sh" + i} cx={x + 20} cy={FEET + 6} rx={140} ry={20} fill="#0b6b52" opacity={0.35} />)}
    </g>
  );
};
export const StyleC: React.FC = () => (
  <AbsoluteFill>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080"><BgC />{lineup("C")}<rect width={1920} height={1080} filter="url(#grain)" style={{ mixBlendMode: "multiply" }} /></svg>
    <Label letter="C" name="PAPIER DÉCOUPÉ" line="2D · formes en papier, bord blanc, ombres portées, grain de papier" theme="paper" />
  </AbsoluteFill>
);

// ---------------------------------------------------------------- D : Comic tramé
const BgD: React.FC = () => {
  const rays = Array.from({ length: 28 }, (_, i) => { const a0 = (i / 28) * Math.PI * 2, a1 = a0 + Math.PI / 28; return <path key={i} d={`M960 560 L${960 + 2400 * Math.cos(a0)} ${560 + 2400 * Math.sin(a0)} L${960 + 2400 * Math.cos(a1)} ${560 + 2400 * Math.sin(a1)} Z`} fill="#ffc400" />; });
  const blds: React.ReactNode[] = [];
  let x = 40;
  for (let i = 0; x < 1900; i++) {
    const w = 120 + rnd(i + 5) * 120, h = 200 + rnd(i + 55) * 260, top = 800 - h;
    blds.push(<rect key={"b" + i} x={x} y={top} width={w} height={h + 20} fill={i % 2 ? "#2d5bff" : "#1f45d6"} stroke="#0d0b12" strokeWidth={7} />);
    for (let r = 0; r < Math.floor(h / 60); r++) for (let k = 0; k < Math.floor(w / 46); k++) blds.push(<rect key={`w${i}_${r}_${k}`} x={x + 16 + k * 46} y={top + 22 + r * 60} width={24} height={30} fill={rnd(i * 31 + r * 7 + k) > 0.6 ? "#fff36b" : "#0d0b12"} />);
    x += w + 26;
  }
  return (
    <g>
      <defs>
        <pattern id="dots" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="8" cy="8" r="5" fill="#ffffff" /></pattern>
        <mask id="ht" maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="8000" height="8000"><rect x="-4000" y="-4000" width="8000" height="8000" fill="url(#dots)" /></mask>
        <pattern id="dotsR" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(20)"><circle cx="11" cy="11" r="7" fill="#ff3d3d" /></pattern>
        <radialGradient id="fadeR" cx="0.5" cy="0.52" r="0.7"><stop offset="0.25" stopColor="#000" /><stop offset="1" stopColor="#fff" /></radialGradient>
        <mask id="fadeM"><rect width="1920" height="1080" fill="url(#fadeR)" /></mask>
      </defs>
      <rect width={1920} height={1080} fill="#ffe600" />
      {rays}
      <rect width={1920} height={1080} fill="url(#dotsR)" mask="url(#fadeM)" opacity={0.75} />
      {blds}
      <rect y={800} width={1920} height={280} fill="#ff5a36" stroke="#0d0b12" strokeWidth={8} />
      <rect y={800} width={1920} height={280} fill="url(#dotsR)" opacity={0.0} />
      {[...Array(7)].map((_, k) => <line key={k} x1={0} y1={860 + k * 34} x2={1920} y2={860 + k * 34} stroke="#c63a1c" strokeWidth={4} />)}
      {XS.map((x, i) => <ellipse key={"sh" + i} cx={x + 10} cy={FEET + 2} rx={150} ry={22} fill="#0d0b12" opacity={0.85} />)}
    </g>
  );
};
export const StyleD: React.FC = () => (
  <AbsoluteFill style={{ background: "#fff" }}>
    <svg width={1920} height={1080} viewBox="0 0 1920 1080">
      <defs><clipPath id="panel"><rect x={22} y={22} width={1876} height={1036} /></clipPath></defs>
      <g clipPath="url(#panel)"><BgD />{lineup("D")}</g>
      <rect x={22} y={22} width={1876} height={1036} fill="none" stroke="#0d0b12" strokeWidth={16} />
    </svg>
    <Label letter="D" name="COMIC TRAMÉ" line="2D · encre épaisse, trame de points, impression décalée" theme="comic" />
  </AbsoluteFill>
);
