// TikTok-style captions (author's test, 2026-12-09, first used on « L'Everest pour une fille ? »): a heavy sans-serif, white
// words with a thin black outline and a soft shadow, and the ACCENT words (the punch words of the line) in black on a white
// rounded box. 1-3 words at a time (same grouping as Captions.tsx); each group pops in, the word being spoken swells a little.
// Same safe band as Captions.tsx (above the bottom UI, left of the right-hand icon column).
import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Montserrat";
import { Word, chunkWords } from "./Captions";

const { fontFamily } = loadFont("normal", { weights: ["900"], subsets: ["latin", "latin-ext"] });
const LEAD = 0.05;
const norm = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/^(l|d|qu|s|n)'/, "").replace(/[^a-z0-9 ]/g, "");

/** accent: words (normalised, without l'/d'/qu') or the index of a word in the voice's words.json */
export const CaptionsTikTok: React.FC<{ words: Word[]; accent: string[]; accentIdx?: number[]; y?: number; hide?: [number, number][]; size?: number }> = ({
  words, accent, accentIdx = [], y = 0.69, hide = [], size = 86 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const acc = useMemo(() => new Set(accent.map(norm)), [accent]);
  const accS = useMemo(() => new Set(accentIdx.map((i) => words[i]?.s)), [accentIdx, words]);
  const chunks = useMemo(() => chunkWords(words), [words]);
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  const c = chunks.find((k) => t >= k.s - LEAD && t < k.end);
  if (!c) return null;
  const f0 = Math.round((c.s - LEAD) * fps);
  const pop = spring({ frame: frame - f0, fps, config: { damping: 13, stiffness: 280, mass: 0.55 } });
  const scale = interpolate(pop, [0, 1], [0.85, 1]);
  return (
    <div style={{ position: "absolute", left: 90, width: 900, top: y * 1920, transform: `translateY(-50%) scale(${scale})`, display: "flex", flexWrap: "wrap",
      justifyContent: "center", alignItems: "center", rowGap: 14, columnGap: Math.round(size * 0.5), textAlign: "center" }}>
      {c.words.map((w, i) => {
        const on = t >= w.s - LEAD && (i + 1 < c.words.length ? t < c.words[i + 1].s - LEAD : true);
        const isAcc = acc.has(norm(w.w)) || accS.has(w.s);
        const k = on ? spring({ frame: frame - Math.round((w.s - LEAD) * fps), fps, config: { damping: 14, stiffness: 300, mass: 0.5 } }) : 0;
        const txt = w.w + (w.p && /[!?]/.test(w.p) ? " " + w.p.replace(/[^!?]/g, "") : "");
        const base: React.CSSProperties = { fontFamily, fontWeight: 900, fontSize: size, lineHeight: 1.12, textTransform: "uppercase", whiteSpace: "nowrap",
          display: "inline-block", transform: `scale(${1 + 0.07 * k})`, letterSpacing: 0 };
        return isAcc ? (
          <span key={i} style={{ ...base, color: "#0d0d0f", background: "#ffffff", borderRadius: Math.round(size * 0.2), padding: `${Math.round(size * 0.02)}px ${Math.round(size * 0.2)}px`,
            boxShadow: `0 ${Math.round(size * 0.07)}px 0 rgba(0,0,0,0.55)`, transform: `scale(${1 + 0.07 * k}) rotate(-2deg)` }}>{txt}</span>
        ) : (
          <span key={i} style={{ ...base, color: "#ffffff", WebkitTextStroke: `${Math.round(size * 0.1)}px #0d0d0f`, paintOrder: "stroke fill",
            textShadow: `0 ${Math.round(size * 0.06)}px ${Math.round(size * 0.12)}px rgba(0,0,0,0.6)` }}>{txt}</span>
        );
      })}
    </div>
  );
};
