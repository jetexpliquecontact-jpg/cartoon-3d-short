// Word-synced captions so the short reads with the sound off (user rule, 2026-11-11). Built from the voice's
// words.json ([{w, s, e, p?}], p = punctuation after the word): 1-3 words at a time, cut at punctuation, pauses and
// ~18 characters; the word being spoken turns yellow and swells; each new group springs in.
// Placed in the band no platform UI covers on a 1080x1920 frame: above the title / buttons (bottom ~22 %), left of
// the right-hand icon column (~15 %). Numbers that the voice reads as two words ("22", "300") stay one caption word.
import React, { useMemo } from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/LuckiestGuy";

const { fontFamily } = loadFont();
const INK = "#241726";

export type Word = { w: string; s: number; e: number; p?: string };
type Chunk = { words: Word[]; s: number; end: number };

const LEAD = 0.05; // captions appear a hair before the word is heard

/** merge "22" + "300" style number pairs into one caption word */
const mergeNumbers = (words: Word[]): Word[] => {
  const out: Word[] = [];
  for (const w of words) {
    const prev = out[out.length - 1];
    if (prev && !prev.p && /^\d{1,3}$/.test(prev.w) && /^\d{3}$/.test(w.w)) out[out.length - 1] = { ...prev, w: `${prev.w}\u00a0${w.w}`, e: w.e, p: w.p };
    else out.push({ ...w });
  }
  return out;
};

export const chunkWords = (raw: Word[], maxWords = 3, maxChars = 18): Chunk[] => {
  const words = mergeNumbers(raw), chunks: Chunk[] = [];
  let cur: Word[] = [];
  const flush = () => { if (cur.length) chunks.push({ words: cur, s: cur[0].s, end: cur[cur.length - 1].e }); cur = []; };
  words.forEach((w, i) => {
    const len = [...cur, w].map((x) => x.w).join(" ").length;
    if (cur.length && (cur.length >= maxWords || len > maxChars)) flush();
    cur.push(w);
    const next = words[i + 1];
    if (w.p && /[.,!?;:…]/.test(w.p)) flush(); // end of a phrase
    else if (next && next.s - w.e > 0.28) flush(); // a breath
  });
  flush();
  // each group stays up until the next one (or 0.6 s after its last word)
  chunks.forEach((c, i) => { c.end = Math.min(i + 1 < chunks.length ? chunks[i + 1].s - LEAD : Infinity, c.end + 0.6); });
  return chunks;
};

export const Captions: React.FC<{ words: Word[]; y?: number; hide?: [number, number][]; size?: number }> = ({ words, y = 0.7, hide = [], size = 104 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const chunks = useMemo(() => chunkWords(words), [words]);
  if (hide.some(([a, b]) => t >= a && t < b)) return null;
  const c = chunks.find((k) => t >= k.s - LEAD && t < k.end);
  if (!c) return null;
  const f0 = Math.round((c.s - LEAD) * fps);
  const pop = spring({ frame: frame - f0, fps, config: { damping: 12, stiffness: 260, mass: 0.6 } });
  const scale = interpolate(pop, [0, 1], [0.82, 1]);
  return (
    <div style={{ position: "absolute", left: 70, width: 810, top: y * 1920, transform: `translateY(-50%) scale(${scale})`, display: "flex", flexWrap: "wrap",
      justifyContent: "center", rowGap: 4, textAlign: "center" }}>
      {c.words.map((w, i) => {
        const on = t >= w.s - LEAD && (i + 1 < c.words.length ? t < c.words[i + 1].s - LEAD : true);
        return (
          <span key={i} style={{
            fontFamily, fontSize: size, lineHeight: 1.08, textTransform: "uppercase", color: on ? "#f0c419" : "#ffffff",
            WebkitTextStroke: `${Math.round(size * 0.15)}px ${INK}`, paintOrder: "stroke fill", textShadow: `0 ${Math.round(size * 0.09)}px 0 ${INK}`,
            display: "inline-block", transform: on ? "scale(1.08)" : "none", margin: `0 ${Math.round(size * 0.22)}px`, whiteSpace: "nowrap",
          }}>{w.w}{w.p && /[!?]/.test(w.p) ? "\u202f" + w.p.replace(/[^!?]/g, "") : ""}</span>
        );
      })}
    </div>
  );
};
