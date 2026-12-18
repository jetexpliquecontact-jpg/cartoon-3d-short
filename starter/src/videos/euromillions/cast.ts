// The cast of the EuroMillions short (shorts/euromillions/SCRIPT.md §3, « Persos »): you = the presenter V3, the two
// comic kidnappers in balaclavas, the guy on his bed, the FDJ agent and her colleague, the photographer, your family, the
// « new best friend », the Florida winner and his brother, the queue, the winner of 36 millions, the young Englishman,
// people in the street, at the office, at the party.
import { C4 } from "../stylelab/paint2d";
import { CAST3 } from "../stylelab/Crayon3D";
const PRES = CAST3.find((c) => c.key === "presenter")!;
const base: Pick<C4, "expr" | "arms" | "h"> = { expr: "smile", arms: [[14, 6], [14, 6]], h: 1 };
type O = Partial<C4>;
const mk = (key: string, skin: string, o: O): C4 => ({ ...base, key, skin, hair: "crew", hairC: "#17141c", top: "tee", topC: "#3f6f8f", pants: "#3f4a6e", pantsKind: "jeans",
  shoe: "#2a2630", sole: "#f0ece4", shoeKind: "sneaker", ...o } as C4);
export const TOI: C4 = { ...PRES, key: "toi" };
/** the same you, a second build (two of you in one picture: the film and the studio) */
export const TOI2: C4 = { ...PRES, key: "toi2" };
const kid = (key: string, o: O): C4 => mk(key, "#e9c39a", { hair: "bald", hairC: "#1c1b22", mask: "#202027", top: "track", topC: "#24242c", acc: "#3a3a44", pants: "#26262e", pantsKind: "jogger", shoe: "#1d1b22", sole: "#0f0d12", shoeKind: "boot", expr: "smirk", ...o });
/** tall and thin */
export const K1 = kid("k1", {});
/** short and stout */
export const K2 = kid("k2", { build: "stout", skin: "#d9ac7c" });
/** the guy on his bed: twenties, olive skin, short black curls, grey hoodie, jogging shorts, socks */
export const GUY = mk("guy", "#c98f62", { hair: "curly", hairC: "#17121a", top: "track", topC: "#8d929c", acc: "#b9bec8", pants: "#3a3f4c", pantsKind: "jogger", shorts: true, shoe: "#f2f0ea", sole: "#d8d4cc", shoeKind: "sock", expr: "smirk" });
/** the FDJ agent: forties, navy suit, a bun (bob), a badge */
export const AGENT = mk("agent", "#f2cfa8", { hair: "bob", hairC: "#3a2a22", top: "jacket", topC: "#22305e", shirt: "#f4f6fb", pants: "#22305e", pantsKind: "slacks", shoe: "#1f1d26", sole: "#101014", shoeKind: "leather", lashes: true, expr: "smile" });
export const COLLEAGUE = mk("coll", "#b07a52", { hair: "crew", hairC: "#17141c", top: "jacket", topC: "#22305e", shirt: "#f4f6fb", tie: "#2f8fd8", pants: "#2a2f45", pantsKind: "slacks", shoe: "#1f1d26", sole: "#101014", shoeKind: "leather", expr: "grin" });
export const PHOTOG = mk("photog", "#eac79c", { hair: "crew", hairC: "#5a3a22", hatKind: "cap", hat: "#c9362c", top: "jacket", topC: "#6b7a4a", shirt: "#efe8d8", pants: "#4a4e5a", pantsKind: "cargo", shoe: "#5a3a26", sole: "#2a1a10", shoeKind: "boot", beard: true, expr: "grin" });
// your family (Sunday lunch)
export const MERE = mk("mere", "#f5d6b4", { hair: "bob", hairC: "#6e4527", top: "cardigan", topC: "#e07a5f", shirt: "#fff4e8", pants: "#3f4a6e", pantsKind: "slacks", shoe: "#8a3a2c", sole: "#4a1a12", shoeKind: "leather", lashes: true, hoops: true, expr: "laugh" });
export const PERE = mk("pere", "#f2cfa8", { hair: "crew", hairC: "#8a8a92", top: "argyle", topC: "#3f6f8f", argyle: ["#2f5a78", "#d8c690"], shirt: "#f7f5ee", pants: "#5a5f6e", pantsKind: "slacks", shoe: "#4a2f20", sole: "#2a1a12", shoeKind: "leather", mustache: "#7a7a82", glasses: "rect", expr: "grin" });
export const MAMIE = mk("mamie", "#f4d2b8", { hair: "bob", hairC: "#e8e8ee", top: "cardigan", topC: "#8f6fb8", shirt: "#f6eef8", bow: "#e0343a", pants: "#4a4458", pantsKind: "slacks", shoe: "#3a2a30", sole: "#1a1216", shoeKind: "leather", glasses: "round", build: "stout", expr: "smile" });
export const COUSIN = mk("cousin", "#c48a5c", { hair: "twoblock", hairC: "#1c1216", top: "puffer", topC: "#2bb3a0", pants: "#2f3a5a", pantsKind: "jeans", expr: "laugh" });
/** the « new best friend »: slicked hair, sunglasses on the head, a patterned shirt, chocolates */
export const AMI = mk("ami", "#e8b88e", { hair: "surf", hairC: "#2a1a12", top: "argyle", topC: "#e8a030", argyle: ["#e04a6a", "#2bb3a0"], shirt: "#ffffff", pants: "#f0ead8", pantsKind: "slacks", shoe: "#b8743a", sole: "#5a3418", shoeKind: "leather", glasses: "oval", chain: true, expr: "grin" });
// Florida
export const FLOMAN = mk("floman", "#e2a87e", { hair: "crew", hairC: "#4a2e1c", top: "tee", topC: "#f0f0ea", pants: "#3a5a8a", pantsKind: "jeans", shoe: "#ffffff", sole: "#c8c8c8", beard: true, expr: "grin" });
export const BROTHER = mk("brother", "#d9a27a", { hair: "crew", hairC: "#3a2618", top: "tee", topC: "#5a8a5a", pants: "#4a4e5a", pantsKind: "cargo", shoe: "#5a3a26", sole: "#2a1a10", shoeKind: "boot", mustache: "#3a2618", expr: "smile" });
const q = (key: string, skin: string, o: O) => mk(key, skin, { expr: "grin", ...o });
export const QUEUE: C4[] = [
  q("q1", "#f4d2b8", { hair: "bob", hairC: "#e8e8ee", top: "cardigan", topC: "#d8708a", shirt: "#ffffff", pants: "#5a5070", pantsKind: "slacks", shoeKind: "leather", glasses: "round", build: "stout" }),
  q("q2", "#7d4a2c", { hair: "crew", hairC: "#17141c", top: "track", topC: "#2742c0", acc: "#ffffff", pants: "#2742c0", pantsKind: "track" }),
  q("q3", "#f0c8a0", { hair: "pony", hairC: "#b8441f", top: "puffer", topC: "#f0a8c8", pants: "#7ab8d8", pantsKind: "jogger", lashes: true }),
  q("q4", "#e9c39a", { hair: "bald", hairC: "#c9cbd2", top: "jacket", topC: "#3a3f55", shirt: "#ffffff", tie: "#c9362c", pants: "#3a3f55", pantsKind: "slacks", shoeKind: "leather", mustache: "#9a9aa2" }),
  q("q5", "#a8704a", { hair: "puffs", hairC: "#1c1216", top: "tee", topC: "#f2c94c", pants: "#3a5a3a", pantsKind: "cargo", hoops: true, lashes: true }),
  q("q6", "#d9a27a", { hair: "crew", hairC: "#2a1a12", top: "hivis", topC: "#8a5ac8", shirt: "#ffffff", pants: "#2f3a5a", pantsKind: "jeans", build: "stout", beard: true }),
];
/** the winner of 36 millions: fifties, grey bob, glasses, a cardigan (it changes colour in the time-lapse) */
export const WIN36 = mk("win36", "#f2cfa8", { hair: "bob", hairC: "#a8a8b0", top: "cardigan", topC: "#3f8f8a", shirt: "#f6f2ea", pants: "#3f4458", pantsKind: "slacks", shoe: "#3a2a26", sole: "#1a1216", shoeKind: "leather", glasses: "rect", lashes: true, expr: "smile" });
export const WIN36B = { ...WIN36, key: "win36b", topC: "#c9603a" };
export const WIN36C = { ...WIN36, key: "win36c", topC: "#6a5aa8" };
/** the young Englishman: 19, very short blond hair, a hi-vis vest */
export const UKBOY = mk("ukboy", "#f6d8c0", { hair: "crew", hairC: "#e8c060", top: "hivis", topC: "#ff7a1a", shirt: "#2f3a4a", pants: "#2f3448", pantsKind: "cargo", shoe: "#3a2a1a", sole: "#1a120a", shoeKind: "boot", expr: "grin" });
/** the same at the party and with the cars: a flashy jacket, sunglasses */
export const UKRICH = { ...UKBOY, key: "ukrich", top: "jacket", topC: "#c9a227", shirt: "#ffffff", pants: "#f4f0e6", pantsKind: "slacks", shoeKind: "leather", shoe: "#f4f0e6", sole: "#c8c0b0", glasses: "oval", chain: true, expr: "laugh" } as C4;
/** passers-by, colleagues, party people */
export const PASS: C4[] = [
  mk("p1", "#8a5a3c", { hair: "puffs", hairC: "#1c1216", top: "puffer", topC: "#2bb3a0", pants: "#f0ead8", pantsKind: "jogger", bag: "#ffd23f", lashes: true }),
  mk("p2", "#f0c8a0", { hair: "flow", hairC: "#c8a050", top: "cardigan", topC: "#8a9ac8", shirt: "#ffffff", pants: "#3a3f55", pantsKind: "slacks", shoeKind: "leather", lashes: true }),
  mk("p3", "#e2a87e", { hair: "curtain", hairC: "#3a2618", top: "jacket", topC: "#a83a3a", shirt: "#f0f0ea", pants: "#2a2f45", pantsKind: "jeans", glasses: "round" }),
  mk("p4", "#c48a5c", { hair: "crew", hairC: "#17141c", top: "track", topC: "#f2c94c", acc: "#2a2a30", pants: "#2a2a30", pantsKind: "track", beard: true }),
];
export const OFFICE_P: C4[] = [
  mk("o1", "#e9c39a", { hair: "curtain", hairC: "#5a3a22", top: "jacket", topC: "#5a6a8a", shirt: "#ffffff", tie: "#c9362c", pants: "#3a3f55", pantsKind: "slacks", shoeKind: "leather" }),
  mk("o2", "#9a6440", { hair: "pony", hairC: "#17141c", top: "cardigan", topC: "#e0a050", shirt: "#ffffff", pants: "#2a2f45", pantsKind: "slacks", shoeKind: "leather", lashes: true, glasses: "oval" }),
];
export const PARTY_P: C4[] = [
  mk("x1", "#7d4a2c", { hair: "puffs", hairC: "#1c1216", top: "puffer", topC: "#ff4f8b", pants: "#14b8a6", pantsKind: "jogger", hoops: true, lashes: true, expr: "laugh" }),
  mk("x2", "#f0c8a0", { hair: "surf", hairC: "#e8c060", top: "tee", topC: "#7a3ac8", pants: "#2a2a30", pantsKind: "jeans", expr: "laugh" }),
  mk("x3", "#c48a5c", { hair: "twoblock", hairC: "#1c1216", top: "track", topC: "#2bb3a0", acc: "#ffffff", pants: "#2a2a30", pantsKind: "track", expr: "grin" }),
];
/** scale of the models (1.05 units tall) */
export const SC = { toi: 1.68, k1: 1.86, k2: 1.48, guy: 1.62, agent: 1.6, coll: 1.7, photog: 1.66, mere: 1.6, pere: 1.72, mamie: 1.48, cousin: 1.55, ami: 1.7,
  floman: 1.72, brother: 1.68, q: 1.62, win36: 1.58, ukboy: 1.66, pass: 1.64, office: 1.66, party: 1.64 };
