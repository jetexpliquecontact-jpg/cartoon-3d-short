// Style lab (2026-12-10): the same 4 characters drawn in 4 candidate art directions, to pick the channel's new look.
// One spec per character; each style (svgchar.tsx for the 2D ones, Vinyl3D.tsx for the 3D one) reads it.

export type Expr = "grin" | "smile" | "laugh" | "smirk" | "shock";
export type Hair = "spiky" | "curly" | "puffs" | "bald";
export type Top = "tee" | "track" | "puffer" | "cardigan";
/** an arm: [angle from straight down in degrees, outward; elbow bend in degrees, + = further out/up, - = back in] */
export type Arm = [number, number];

export type Spec = {
  key: string;
  skin: string; skinSh: string;
  hair: Hair; hairC: string;
  top: Top; topC: string; topSh: string; topAcc: string; shirt?: string;
  bot: string; botSh: string; jeans?: boolean; shoe: string; sole: string;
  glasses?: boolean; beard?: boolean; mustache?: boolean; hoops?: boolean;
  iris: string; brow: string; h: number; expr: Expr;
  arms: [Arm, Arm]; // [screen-left arm, screen-right arm]
  skin3d?: string; arms3d?: [Arm, Arm]; // 3D overrides (ACES greys a very pale skin; a raised arm must clear the big 3D head)
};

export const CAST: Spec[] = [
  { key: "presenter", skin: "#e9b98f", skinSh: "#c99470", hair: "spiky", hairC: "#2b1d14", top: "tee", topC: "#2f7d6d", topSh: "#215a4e", topAcc: "#ff4f8b",
    bot: "#3a4a6e", botSh: "#2a3550", jeans: true, shoe: "#f2efe8", sole: "#2a2630", glasses: false, iris: "#6b4523", brow: "#3a2014",
    h: 1, expr: "grin", arms: [[152, 22], [12, 6]], skin3d: "#f6c39c", arms3d: [[122, 32], [12, 6]] },
  { key: "copine", skin: "#7d4a2c", skinSh: "#5f341d", hair: "puffs", hairC: "#22140e", top: "puffer", topC: "#ff4f8b", topSh: "#d2336b", topAcc: "#ffd23f",
    bot: "#14b8a6", botSh: "#0e8f81", shoe: "#ffffff", sole: "#ffd23f", hoops: true, iris: "#3a2214", brow: "#1a0e0a",
    h: 0.95, expr: "laugh", arms: [[16, 6], [42, -78]] },
  { key: "heros", skin: "#b46e42", skinSh: "#8e512e", hair: "curly", hairC: "#1c1210", top: "track", topC: "#2742c0", topSh: "#1b2f8e", topAcc: "#ffffff",
    bot: "#2742c0", botSh: "#1b2f8e", shoe: "#f7f7f7", sole: "#e04848", beard: true, iris: "#3b2416", brow: "#140c0a",
    h: 1.04, expr: "smirk", arms: [[42, -78], [42, -78]] },
  { key: "papi", skin: "#f4cba7", skinSh: "#dda47e", hair: "bald", hairC: "#e6e8ee", top: "cardigan", topC: "#f5a623", topSh: "#d0821a", topAcc: "#7b4a2a", shirt: "#eef4ff",
    bot: "#7a5342", botSh: "#5c3c2e", shoe: "#4a2e20", sole: "#2a1a12", mustache: true, iris: "#3f6fb5", brow: "#c4c8d2",
    h: 0.9, expr: "shock", arms: [[148, 34], [148, 34]], arms3d: [[128, 46], [128, 46]] },
];
