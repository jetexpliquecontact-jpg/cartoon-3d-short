// The cast: you (the channel's presenter) as the technician and as the thief, the manager, the superintendent, officers, guards, the
// grandmother, customers. All made up. `GEAR` = the clothes added by gear.tsx.
import { C4 } from "../stylelab/paint2d";
import { CAST3 } from "../stylelab/Crayon3D";
import { Gear } from "./gear";
const base: Pick<C4, "expr" | "arms" | "h"> = { expr: "smile", arms: [[14, 6], [14, 6]], h: 1 };
const mk = (key: string, skin: string, o: Partial<C4>): C4 => ({ ...base, key, skin, hair: "crew", hairC: "#17141c", top: "tee", topC: "#3f6f8f", pants: "#3f4a6e", pantsKind: "jeans", shoe: "#2a2630", sole: "#f0ece4", shoeKind: "sneaker", ...o } as C4);
const P = CAST3.find((c) => c.key === "presenter")!, GLASSES = P.glasses ?? "rect";
/** the technician: blue overalls, the presenter's hair, work glasses, black sneakers */
export const TECH: C4 = { ...P, key: "tech", glasses: GLASSES, top: "track", topC: "#2f5fb8", acc: "#2f5fb8", pants: "#2f5fb8", pantsKind: "cargo", loose: false, washed: false, matte: false, shoe: "#1c1a22", sole: "#f4f0e8", shoeKind: "sneaker" };
/** the thief: a black balaclava, a green and cream jumper, gloves, the SAME black sneakers, no glasses */
/** one shade away from the presenter's skin, so that the black paint has materials of its own */
const NEAR = "#" + (parseInt(P.skin.slice(1), 16) ^ 1).toString(16).padStart(6, "0");
export const THIEF: C4 = { ...P, key: "thief", skin: NEAR, glasses: undefined, hair: "none" as never, mask: "#26262e", top: "tee", topC: "#2f7a52", pants: "#2c2c38", pantsKind: "jogger", loose: false, washed: false, matte: true, shoe: "#1c1a22", sole: "#f4f0e8", shoeKind: "sneaker" };
/** the same man with the balaclava off, then with his glasses */
export const BARE: C4 = { ...THIEF, key: "bare", skin: P.skin, mask: undefined, hair: P.hair };
export const BAREG: C4 = { ...BARE, key: "bareg", glasses: GLASSES };
export const DIR = mk("dir", "#f0c09a", { hair: "crew", hairC: "#4a3226", top: "cardigan", topC: "#7a1f34", shirt: "#fbf6ea", tie: "#d8a83a", pants: "#33303c", pantsKind: "slacks", shoe: "#2a1a14", sole: "#140c0a", shoeKind: "leather" });
/** the manager gone mad: his hair on end */
export const DIRM: C4 = { ...DIR, key: "dirm", hair: "spiky" };
export const COMM = mk("comm", "#e8b48c", { hair: "bob", hairC: "#a9abb6", top: "jacket", topC: "#c9a774", shirt: "#f4ecdc", tie: "#3a4a6a", pants: "#4a4650", pantsKind: "slacks", shoe: "#3a2418", sole: "#1c120c", shoeKind: "leather", lashes: true });
export const MAMIE = mk("mamie", "#f3cdb0", { hair: "bob", hairC: "#eceef4", top: "cardigan", topC: "#8a6ab8", shirt: "#fff4e4", glasses: "round", pants: "#6a5a7a", pantsKind: "slacks", shoe: "#5a3a4a", shoeKind: "leather", lashes: true });
const SK = ["#7d4a2c", "#f0c49c", "#b9784a", "#e2a679", "#5c3722", "#f6d3b4", "#a0663c", "#d39468", "#8f5836", "#eab58e"];
const HR = ["crew", "bob", "curly", "pony", "bald", "crew", "puffs", "curly", "pony", "crew"] as const, HCO = ["#17141c", "#7a3a1c", "#1c1216", "#2a1a14", "#17141c", "#c49a4a", "#1c1216", "#5a3a24", "#17141c", "#a8a8b4"];
/** ten officers, all different */
export const COPS: C4[] = SK.map((s, i) => mk("cop" + i, s, { hair: HR[i], hairC: HCO[i], top: "track", topC: "#2a4478", acc: "#e8edf6", pants: "#22304e", pantsKind: "cargo", shoe: "#1a1820", shoeKind: "boot", belt: "#17141c", lashes: [1, 3, 6, 8].includes(i), mustache: i === 9 ? "#a8a8b4" : i === 4 ? "#1c1216" : undefined, beard: i === 2, glasses: i === 5 ? "rect" : undefined } as Partial<C4>));
/** four guards who have nothing in common but the uniform */
export const GUARDS: C4[] = [
  mk("g0", "#8a5230", { hair: "bald", hairC: "#17141c", beard: true, build: "stout" }), mk("g1", "#f4cdaa", { hair: "pony", hairC: "#c8622a", lashes: true }), mk("g2", "#d9a072", { hair: "crew", hairC: "#b8bac4", mustache: "#b8bac4", glasses: "rect" }), mk("g3", "#5e3a24", { hair: "puffs", hairC: "#1c1216", lashes: true }),
].map((c) => ({ ...c, top: "jacket", topC: "#3a3f4e", shirt: "#e8e4da", tie: "#17141c", pants: "#2c303c", pantsKind: "cargo", shoe: "#17151c", shoeKind: "boot", belt: "#17141c", expr: "smile" } as C4));
/** the crowd of the hall: the same uniform, other heads */
export const CROWD: C4[] = SK.map((s, i) => ({ ...COPS[i], key: "cr" + i, skin: SK[(i * 3 + 1) % 10], top: "jacket", topC: "#3a3f4e", shirt: "#e8e4da", tie: "#17141c", pants: "#2c303c" } as C4));
export const CLIENT = mk("client", "#a5683e", { hair: "puffs", hairC: "#1c1216", top: "puffer", topC: "#d86a2c", pants: "#3a6a7a", pantsKind: "jeans", lashes: true, bag: "#ffd23f" } as Partial<C4>);
export const GEAR: Record<string, Gear> = { tech: { overall: "#2f5fb8", cap: "#2f5fb8" }, thief: { stripes: ["#2f7a52", "#fff1d0"], gloves: "#22222a" }, bare: { stripes: ["#2f7a52", "#fff1d0"], gloves: "#22222a" }, bareg: { stripes: ["#2f7a52", "#fff1d0"], gloves: "#22222a" }, dir: { waxed: "#4a3226", watch: true }, dirm: { waxed: "#4a3226", watch: true, wild: true }, comm: { bun: "#a9abb6", trench: "#c9a774" }, mamie: { bun: "#eceef4", pearls: true } };
for (const c of COPS) GEAR[c.key] = { badge: "#ffd76a", pcap: "#22304e" }; for (const c of [...GUARDS, ...CROWD]) GEAR[c.key] = { badge: "#d8dce6", pcap: "#2c303c" };
delete GEAR.cop6.pcap; delete GEAR.g3.pcap; delete GEAR.cr6.pcap; delete GEAR.cop2.pcap;
export const SC: Record<string, number> = { tech: 1.66, thief: 1.66, bare: 1.66, bareg: 1.66, dir: 1.7, dirm: 1.7, comm: 1.62, mamie: 1.42, client: 1.6, g0: 1.84, g1: 1.6, g2: 1.72, g3: 1.66 };
SK.forEach((_, i) => { SC["cop" + i] = SC["cr" + i] = [1.72, 1.6, 1.78, 1.58, 1.82, 1.7, 1.62, 1.68, 1.56, 1.74][i]; });
