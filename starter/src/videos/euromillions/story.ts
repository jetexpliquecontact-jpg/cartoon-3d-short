// Timeline of « Pourquoi gagner à l'EuroMillions serait la pire chose qui puisse t'arriver ? » (breakdown v1 validated on
// 2026-12-18, shorts/euromillions/SCRIPT.md §3). EVERYTHING is anchored to the words of shorts/euromillions/voice/words.json.
// The film is a LOOP: the last shot is you coming out of the FDJ with the giant cheque = frame 0 (the voice ends on
// « …quand quelqu'un te demandera » and frame 0 says « Pourquoi gagner à l'EuroMillions… »).
// Sets far apart in one scene (x offsets of 300 m, fog hides the others):
//   FDJ     the FDJ: the lobby (agent's desk), the glass doors, the pavement, the street (the van)
//   STUDIO  a big backdrop that shows the paused film (old-TV look), you in front of it
//   BED     the guy's bedroom at night (bed, lamp, phone, poster « LIKE et ABONNE-TOI ! »)
//   STAGE   a black stage, a spotlight: the couple in silhouette
//   HOME    your dining room (Sunday lunch, then the jars)
//   FLO     Florida: a house with a porch, palm trees, the street (the queue)
//   OFFICE  an open-plan office: your desk, the winner's desk with the calendar
//   UK      an English street of brick houses, the bin lorry; VILLA, CARS, PARTY: the three quick shots
import WORDS from "../../../shorts/euromillions/voice/words.json";

export const FPS = 30;
export type V3 = [number, number, number];
export type Wd = { w: string; s: number; e: number; p?: string; bip?: boolean };
export const WS = WORDS as Wd[];
const norm = (s: string) => s.toLowerCase().replace(/’/g, "'");
/** index of the k-th time the word is said */
const idx = (w: string, k = 0) => {
  let n = 0;
  for (let i = 0; i < WS.length; i++) if (norm(WS[i].w) === w && n++ === k) return i;
  throw new Error(`euromillions: word « ${w} » #${k} not found in words.json`);
};
const at0 = (w: string, k = 0, d = 0) => WS[idx(w, k) + d].s;
const end0 = (w: string, k = 0, d = 0) => WS[idx(w, k) + d].e;

// ---------------- word times (s)
export const W = {
  pourquoi: at0("pourquoi"), euro: at0("l'euromillions"), pire: at0("pire"), chose: at0("chose"), arriver: at0("t'arriver"), arriverE: end0("t'arriver"),
  je: at0("je"), tu: at0("tu"), dis: at0("dis"), disE: end0("dis"),
  mais: at0("mais"), raconte: at0("raconte"), fils: at0("fils"), bip: at0("***"), bipE: end0("***"),
  alors: at0("alors"), quatre: at0("4"), etapes: at0("étapes"), gagnant: at0("gagnant"), gagnantE: end0("gagnant"),
  deja: at0("déjà"), anonyme: at0("anonyme"), cheque: at0("chèque", 0, -2), chequeW: at0("chèque"), photo: at0("photo", 0, -2), photoW: at0("photo"), story: at0("story", 0, -2), storyW: at0("story"), rien: at0("rien"), rienE: end0("ça"),
  la: at0("fdj", 0, -1), fdj: at0("fdj"), jamais: at0("jamais"), nom: at0("nom"), accord: at0("accord"), accordE: end0("accord"),
  fais: at0("fais"), couple: at0("couple"), m130: at0("130"), personne: at0("personne"), cest: at0("c'est"), cestE: end0("c'est"),
  ensuite: at0("ensuite"), parles: at0("parles"), personne2E: end0("personne", 1),
  on: at0("on"), connait: at0("connaît"), soudain: at0("soudainement"), meilleur: at0("meilleur"), ami: at0("ami"), amiE: end0("ami"),
  en: at0("en"), floride: at0("floride"), homme: at0("homme"), m30: at0("30"), dollarsE: end0("dollars"),
  tout: at0("tout", 1), demande: at0("demande"), largent: at0("l'argent"), dire: at0("dire"), non: at0("non"), nonE: end0("non"),
  et: at0("finit", 0, -2), finit: at0("finit"), avouer: at0("avouer"), prefere: at0("préféré"), gagnerE: end0("gagner", 1),
  dailleurs: at0("d'ailleurs"), enregistre: at0("enregistre"), video: at0("vidéo"), millionnaire: at0("millionnaire"), millionnaireE: end0("millionnaire"),
  apres: at0("après"), changes: at0("changes"), vie: at0("vie"), lendemainE: end0("lendemain"),
  demission: at0("démission", 0, -2), demissionW: at0("démission"), lambo: at0("lamborghini", 0, -2), lamboW: at0("lamborghini"), lamboE: end0("lamborghini"),
  une: at0("gagnante", 0, -1), m36: at0("36"), quitte: at0("quitté"), elle: at0("elle"), annees: at0("années"), reflechirE: end0("réfléchir"),
  et2: at0("dernière", 0, -2), derniere: at0("dernière"), importante: at0("importante"), tu2: at0("dépenser", 0, -2), depenser: at0("dépenser"), intelligemment: at0("intelligemment"), intelligemmentE: end0("intelligemment"),
  un: at0("jeune", 0, -1), jeune: at0("jeune"), anglais: at0("anglais"), m9: at0("9"), et3: at0("claqué", 0, -3), claque: at0("claqué"), villas: at0("villas"), voitures: at0("voitures"), fetes: at0("fêtes"), fetesE: end0("fêtes"),
  huit: at0("8"), tard: at0("tard"), recommencer: at0("recommencer"), comme2: at0("éboueur", 0, -1), eboueur: at0("éboueur"), eboueurE: end0("éboueur"),
  maintenant: at0("maintenant", 0, -1), sauras: at0("sauras"), repondre: at0("répondre"), quand: at0("quand"), demandera: at0("demandera"), demanderaE: end0("demandera"),
};
export const F = (t: number) => Math.round(t * FPS);
/** the film ends on « demandera » (the loop: frame 0 says « Pourquoi… ») */
export const TOTAL = F(W.demanderaE);
export const END = TOTAL / FPS;

// ---------------- the sets
export const FDJ: V3 = [0, 0, 0];
export const STUDIO: V3 = [300, 0, 0];
export const BED: V3 = [600, 0, 0];
export const STAGE: V3 = [900, 0, 0];
export const HOME: V3 = [1200, 0, 0];
export const FLO: V3 = [1500, 0, 0];
export const OFFICE: V3 = [1800, 0, 0];
export const UK: V3 = [2100, 0, 0];
export const VILLA: V3 = [2400, 0, 0];
export const CARS: V3 = [2700, 0, 0];
export const PARTY: V3 = [3000, 0, 0];
export const at = (o: V3, x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const smoother = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const lerpV = (a: V3, b: V3, k: number): V3 => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

// ---------------- the FDJ (FDJ-local): the front at z = 0 facing +z, the glass doors around x = DX, the lobby behind (z < 0),
// the pavement z 0..CURB, the road beyond; the van drives toward +x in the lane at LANE
export const DX = -3.3;
export const DOOR = { x0: DX - 0.84, x1: DX + 0.84, h: 2.75 };
export const SHOP = { x0: -9.5, x1: 3.5, h: 3.1 };
export const CURB = 4.5, LANE = 6.0, ROAD = 11.2;
export const LOBBY = { x0: -9.5, x1: 3.5, z0: -7.2, h: 3.4 };
/** the agent's desk; she sits behind it (z < DESK.z) facing +z, you sit in front facing -z */
export const DESK = { x: -4.6, z: -3.3, w: 1.7, d: 0.78, h: 0.76 };
/** the little lockable drawer unit on her desk, at her left hand, its front toward her (-x) */
export const DRAWER = { x: DESK.x + 0.5, z: DESK.z - 0.24, w: 0.3, d: 0.34, h: 0.27 };
/** the van, built with its front toward local +x and the sliding door on its right (local +z); it drives toward -x (yaw = π),
 *  so the door faces the pavement */
export const VAN = { len: 5.2, w: 2.0, h: 2.3, floor: 0.55, doorX: 0.15, doorW: 1.3, doorH: 1.75 };
/** the giant cheque (width, height) */
export const CHQ = { w: 1.2, h: 0.56 };

// ---------------- key moments (s)
export const T = {
  vanIn: 0.9, vanStop: W.pire + 0.12, slide: W.pire + 0.32, jump: W.chose + 0.3, grab: W.arriverE - 0.12, lift: W.arriverE + 0.08,
  inVan: W.arriverE + 0.82, shut: W.arriverE + 0.98, go: W.arriverE + 1.12,
  pause: W.arriverE + 0.38, // the pause falls while they carry you, before you are in the van (author, v2 feedback 2026-12-18)
  roll: 0, hostIn: 0, // set below
  zoom: W.tu - 0.03, // the zoom out starts on « tu te… » (author, 2026-12-18)
  envelope: W.deja + 0.1, pocket: W.anonyme + 0.05, push: W.chequeW + 0.05, lens: W.photoW - 0.05, selfie: W.story + 0.02, putAway: W.storyW + 0.3,
  file: W.fdj - 0.15, shut14: W.nom + 0.1, lock: W.nom + 0.55, shh: W.accord - 0.05,
  zip: W.parles - 0.3, friendIn: W.on - 0.45, hug: W.meilleur - 0.15,
  queue: W.tout - 0.25,
  tap: W.millionnaire + 0.05,
  tear: W.demissionW + 0.05, car: W.lamboW - 0.15, drawerShut: W.lamboE - 0.05,
  finger: W.derniere - 0.1,
  hand: W.maintenant + 0.25, doorsU: -0.35,
  stopL: W.huit + 0.8, jumpL: W.huit + 0.95, // v3 (author: the bin-man scene « 10 fois mieux »): the bin, the lift, the tip all fit before « éboueur » ends
};
T.roll = T.pause + 0.04; T.hostIn = T.pause + 0.12;
/** the fireworks when you brandish the cheque (shot 1 time, s): each shell is launched 0.3 s before it bursts (author, v2 feedback) */
export const FW: { t: number; p: V3; c: string }[] = [
  { t: 0.62, p: [DX - 1.25, 3.0, 1.7], c: "#ffd25a" }, { t: 0.78, p: [DX + 0.85, 3.25, 1.5], c: "#ff5aa8" }, { t: 0.96, p: [DX - 0.2, 3.7, 1.1], c: "#5ae8ff" },
];

// ---------------- shots
export type Light = "day" | "lobby" | "studio" | "night" | "stage" | "home" | "flo" | "golden" | "office" | "uk" | "villa" | "party";
export type SetId = "fdj" | "studio" | "bed" | "stage" | "home" | "flo" | "office" | "uk" | "villa" | "cars" | "party";
export type ShotDef = { id: number; a: number; b: number; set: SetId; light: Light };
const START: [number, number, SetId, Light][] = [
  [1, 0, "fdj", "day"],                      // out of the FDJ with the giant cheque; the van; the kidnapping
  [4, T.pause, "studio", "studio"],          // PAUSE (old TV): the picture freezes and rolls; you walk in front of it
  [6, T.zoom, "bed", "night"],               // the big zoom out: a phone; the guy on his bed
  [7, W.mais - 0.12, "bed", "night"],        // « mais qu'est-ce qu'il me raconte… » BIP
  [8, W.alors - 0.07, "fdj", "day"],         // big cut: in front of the FDJ, four fingers
  [9, W.deja - 0.06, "fdj", "lobby"],        // at the agent's desk: a little envelope
  [10, W.cheque - 0.06, "fdj", "lobby"],     // a colleague brings the giant cheque: you push it back
  [11, W.photo - 0.06, "fdj", "day"],        // the photographer at the door: your hand on the lens
  [12, W.story - 0.06, "fdj", "day"],        // the selfie… back in the pocket
  [13, W.rien - 0.06, "fdj", "day"],         // you walk away among the passers-by
  [14, W.la - 0.06, "fdj", "lobby"],         // your file in the drawer, locked; a finger on the lips
  [15, W.fais - 0.06, "stage", "stage"],     // the couple in silhouette with the cheque, « ? »
  [16, W.ensuite - 0.06, "home", "home"],    // Sunday lunch: you zip your lips
  [17, W.on - 0.5, "home", "home"],          // the new best friend comes in
  [18, W.en - 0.06, "flo", "flo"],           // Florida: a man with a cheque
  [19, W.tout - 0.06, "flo", "flo"],         // the queue, the cash
  [20, W.et - 0.06, "flo", "golden"],        // on the step, his head in his hands, his brother
  [21, W.dailleurs - 0.06, "bed", "night"],  // back to the guy: he taps « enregistrer »
  [22, W.apres - 0.06, "office", "office"],  // Monday morning at your desk
  [23, W.demission - 0.06, "office", "office"], // the resignation letter, torn
  [24, W.lambo - 0.06, "office", "office"],  // the little yellow car, into the drawer
  [25, W.une - 0.06, "office", "office"],    // the winner of 36 millions at her desk
  [26, W.elle - 0.06, "office", "office"],   // the calendar flies (wanted time-lapse)
  [27, W.et2 - 0.06, "home", "home"],        // the table: one finger up
  [28, W.tu2 - 0.06, "home", "home"],        // the three jars
  [29, W.un - 0.06, "uk", "uk"],             // the young Englishman with his cheque
  [301, W.et3 - 0.06, "villa", "villa"],     // the villa with the pool
  [302, W.voitures - 0.1, "cars", "villa"],  // three shiny cars
  [303, W.fetes - 0.1, "party", "party"],    // the party, the disco ball
  [31, W.huit - 0.06, "uk", "uk"],           // eight years later: on the back of the bin lorry
  [32, W.maintenant - 0.06, "fdj", "lobby"], // the agent hands you the giant cheque again
  [33, W.quand - 0.06, "fdj", "day"],        // you push the doors: frame 0
];
export const SHOTS: ShotDef[] = START.map(([id, t, set, light], i) => ({ id, a: i ? F(t) : 0, b: i + 1 < START.length ? F(START[i + 1][1]) : TOTAL, set, light }));
export const shotById = (id: number) => SHOTS.find((s) => s.id === id)!;
export const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
export const lightOf = (id: number) => shotById(id).light;
export const A = (id: number) => shotById(id).a / FPS;
export const E = (id: number) => shotById(id).b / FPS;

/** shot 27: you take the three jars out from under the table and set them in front of you, one by one (author, v2
 *  feedback: no lip sync here; « il sort les 3 pots qu'il pose devant lui »). HOME-local position of jar i at t, or null
 *  while it is still in your lap (unseen); the jars stand at (JAR_X[i], 0.842, JAR_Z) after */
export const JAR_T = [0.12, 0.62, 1.12], JAR_DUR = 0.46;
/** shot 28: when a note goes into each jar (s after the start of the shot); the jar shows its savings once it is in */
export const DROPS = [0.23, 0.76, 1.28];
export const jarAt = (id: number, i: number, t: number, x: number, z: number): V3 | null => {
  if (id !== 27) return [x, 0.842, z];
  const u = (t - A(27) - JAR_T[i]) / JAR_DUR;
  if (u <= 0) return null;
  if (u >= 1) return [x, 0.842, z];
  const P0: V3 = [x * 0.6, 0.6, -0.66], P1: V3 = [x * 0.85, 1.0, -0.52], P2: V3 = [x, 0.842, z];
  if (u < 0.45) { const k = smooth(u / 0.45); return [lerp(P0[0], P1[0], k), lerp(P0[1], P1[1], k), lerp(P0[2], P1[2], k)]; }
  const k = smooth((u - 0.45) / 0.55); return [lerp(P1[0], P2[0], k), lerp(P1[1], P2[1], k) + 0.06 * Math.sin(Math.PI * k), lerp(P1[2], P2[2], k)];
};

/** the loop: time around the moment you come out of the doors; shot 33 = the end of the film, shot 1 = its start */
export const U0 = 0.25; // frame 0 is a step after the doorway: the cheque is up sooner (author, v2 feedback: get to the kidnapping faster)
export const loopU = (id: number, t: number) => (id === 33 ? t - END : t) + U0;

// ---------------- you coming out of the doors (FDJ-local), u = loopU: the doors open from u = -0.35, you are in the doorway at u = 0
const EXIT: [number, number, number][] = [[-1.35, DX - 0.25, -1.95], [0, DX, -0.05], [0.55, DX - 0.15, 1.25], [0.88, DX - 0.3, 2.05], [1.05, DX - 0.35, 2.3]];
/** you stop there and brandish the cheque (u), then the van comes */
export const RAISE = { a: 0.86, b: 1.12 };
const catmull = (p0: number, p1: number, p2: number, p3: number, s: number) => 0.5 * (2 * p1 + (-p0 + p2) * s + (2 * p0 - 5 * p1 + 4 * p2 - p3) * s * s + (-p0 + 3 * p1 - 3 * p2 + p3) * s * s * s);
const exitPos = (u: number): [number, number] => {
  const q = Math.max(EXIT[0][0], Math.min(EXIT[EXIT.length - 1][0], u));
  let i = 0; while (i < EXIT.length - 2 && q > EXIT[i + 1][0]) i++;
  const P = (j: number) => EXIT[Math.max(0, Math.min(EXIT.length - 1, j))], s = (q - P(i)[0]) / (P(i + 1)[0] - P(i)[0]);
  return [catmull(P(i - 1)[1], P(i)[1], P(i + 1)[1], P(i + 2)[1], s), catmull(P(i - 1)[2], P(i)[2], P(i + 1)[2], P(i + 2)[2], s)];
};
/** where you walk: x, z, heading (rad), the distance walked (for the leg swing), moving */
export const exitPath = (u: number) => {
  const [x, z] = exitPos(u), [x1, z1] = exitPos(u + 0.06), [x0, z0] = exitPos(u - 0.06);
  let d = 0; for (let k = EXIT[0][0]; k < Math.min(u, EXIT[EXIT.length - 1][0]); k += 0.05) { const [ax, az] = exitPos(k), [bx, bz] = exitPos(k + 0.05); d += Math.hypot(bx - ax, bz - az); }
  const sp = Math.hypot(x1 - x0, z1 - z0) / 0.12;
  return { x, z, yaw: sp > 0.05 ? Math.atan2(x1 - x0, z1 - z0) : 0, d, moving: sp > 0.12 }; // stopped: facing the street (the frontal camera)
};
/** the glass doors: 0 shut .. 1 open (outward); u = loopU */
export const exitDoors = (u: number) => (u < T.doorsU ? 0 : u < 1.4 ? smooth((u - T.doorsU) / 0.32) : 1 - smooth((u - 1.4) / 0.6));

// ---------------- the van (FDJ-local x of its middle at time t, shot 1): it comes from +x, brakes, leaves toward -x
/** where the door is when it stops: right next to you */
export const STOP_X = DX - 0.35;
export const VAN_STOP = STOP_X + VAN.doorX;
export const vanX = (t: number) => {
  const t0 = T.vanIn - 1.1;
  if (t < t0) return 70;
  if (t < T.vanStop) { const u = clamp01((t - t0) / (T.vanStop - t0)); return lerp(52, VAN_STOP, 1 - (1 - u) * (1 - u)); } // braking
  if (t < T.go) return VAN_STOP;
  const g = t - T.go; return VAN_STOP - 3.4 * g * g - 0.5 * g; // drives off toward -x
};
/** the sliding door: 0 shut .. 1 open */
export const vanDoor = (t: number) => (t < T.slide ? 0 : t < T.shut ? smooth((t - T.slide) / 0.26) : 1 - smooth((t - T.shut) / 0.16));

// ---------------- the bin lorry (UK-local x of its middle, shot 31): it drives toward -x and stops; its back step is at x + 3.85
export const LORRY_Z = 4.9;
export const lorryX = (t: number) => { const u = clamp01((t - A(31)) / (T.stopL - A(31))); return 3 * (1 - u) * (1 - u); };
/** the refuse lorry (truck-local, front toward +x, turned by PI in the street): its back face, the pavement-side bin lift, the back step */
export const RCV = { back: 4.05, liftZ: 0.45, stepZ: 1.05 };
/** shot 31 beats after the jump: he grabs the bin at the kerb, it is on the lift, the lift rises, it tips into the hopper */
export const BIN = { land: 0.26, grab: 0.38, pull: 0.48, on: 1.06, up: 1.1, tip: 1.32 };
/** the bin lift at time t: raise 0..1, tip angle (rad), the pivot (world: the top front edge of the bin, just behind the hopper lip) */
export const binLift = (t: number) => {
  const j = T.jumpL, up = smooth((t - j - BIN.up) / 0.25), th = 2.1 * smooth((t - j - BIN.tip) / 0.36);
  const pv: V3 = [UK[0] + lorryX(t) + RCV.back + 0.38, -0.12 + 1.0 + 0.45 * up, UK[2] + LORRY_Z - RCV.liftZ]; // the bin stands 0.38 behind the tailgate: it tips over the lip without entering it
  return { up, th, pv };
};

// ---------------- the paused frame and the phone
/** the backdrop of the studio (STUDIO-local) is filmed by a camera at (0, BACK.y, 0) looking down -z: it fills the frame exactly */
export const BACK = { z: -6, y: 1.5, fov: 40 };
export const BACK_H = 2 * Math.abs(BACK.z) * Math.tan((BACK.fov * Math.PI) / 360), BACK_W = (BACK_H * 9) / 16;
/** the bed (BED-local): along z, the head at -z, the mattress top at y = BEDK.y; the guy lies on his back */
export const BEDK = { x0: -0.8, x1: 0.7, z0: -1.1, z1: 1.05, y: 0.55 };
/** the phone (BED-local): centre, the screen normal (out of the glass), the top of the screen, the screen size (9:16) */
export const PHONE = { c: [-0.02, 1.15, -0.07] as V3, n: [0, 0.754, -0.657] as V3, top: [0, 0.657, 0.754] as V3, w: 0.068, h: 0.068 * 16 / 9 };
/** the guy sitting up in his bed against the pillows (BED-local): the root of the model, the body leaned back 45°, the legs
 *  swung forward 45° (flat on the duvet), the chin down 40° toward the phone he holds in front of his chest (the cartoon arms
 *  are short: a phone held above the face is out of reach) */
export const GUY_P: V3 = [-0.02, 0.236, 0.342], GUY_TILT = -Math.PI / 4, GUY_LEGS = 45, GUY_NOD = 40;
/** his eyes, the centre of his head, his mouth */
export const GUY_FACE: V3 = [-0.02, 1.352, -0.246], GUY_HEAD: V3 = [-0.02, 1.33, -0.496], GUY_MOUTH: V3 = [-0.02, 1.24, -0.244];
/** the phone at t (BED-local): a little sway in his hand; in shot 21 the screen gives a little under the tap */
export const phoneAt = (id: number, t: number): V3 => {
  const j = 0.0015 * Math.sin(t * 2.3), k = id === 21 ? smooth((t - (T.tap - 0.04)) / 0.06) * (1 - smooth((t - T.tap - 0.1) / 0.16)) : 0;
  return [PHONE.c[0] + j, PHONE.c[1] + j * 0.6 - PHONE.n[1] * 0.004 * k, PHONE.c[2] - PHONE.n[2] * 0.004 * k];
};
const phoneFill = PHONE.h / 2 / Math.tan((40 * Math.PI) / 360);

// ---------------- cameras: per shot, keys [t (s), pos, look, fov]; between two keys a smootherstep glide
type Key = [number, V3, V3, number?];
const Fd = (x: number, y: number, z: number): V3 => at(FDJ, x, y, z);
const St = (x: number, y: number, z: number): V3 => at(STUDIO, x, y, z);
const Bd = (x: number, y: number, z: number): V3 => at(BED, x, y, z);
const Sg = (x: number, y: number, z: number): V3 => at(STAGE, x, y, z);
const Hm = (x: number, y: number, z: number): V3 => at(HOME, x, y, z);
const Fl = (x: number, y: number, z: number): V3 => at(FLO, x, y, z);
const Of = (x: number, y: number, z: number): V3 => at(OFFICE, x, y, z);
const Uk = (x: number, y: number, z: number): V3 => at(UK, x, y, z);
/** a camera that frames a width w (m) around c (portrait: the width is the tight side), seen from the direction az (deg, like
 *  a yaw: 0 = from +z, 90 = from +x), el (deg, from above), with a vertical fov v */
const fr = (c: V3, az: number, el: number, w: number, v = 40): [V3, V3, number] => {
  const d = w / (2 * Math.tan((v * Math.PI) / 360) * (9 / 16)), A0 = (az * Math.PI) / 180, L = (el * Math.PI) / 180;
  return [[c[0] + Math.sin(A0) * Math.cos(L) * d, c[1] + Math.sin(L) * d, c[2] + Math.cos(A0) * Math.cos(L) * d], c, v];
};
const Dk = (x: number, y: number, z: number): V3 => Fd(DESK.x + x, y, DESK.z + z);
/** the opening frame (and the last one): you in the doorway, the cheque up */
const K0: [V3, V3, number] = fr(Fd(DX - 0.3, 1.5, 1.5), 0, 7, 3.6, 32); // nearly level, facing you (author, v2 feedback: less from above)
/** shot 1: the frontal shot, nearly level; the van brakes across the frame in front of you, and on its stop a cut to the
 *  pavement (its door opens on the shop side, unseen from the street) */
const CUT1 = T.vanStop + 0.06, SIDE1: [V3, V3, number] = [Fd(DX - 8.6, 1.75, 0.95), Fd(DX - 0.6, 1.15, 3.4), 43]; // down the pavement: you and the van door both in frame
const keysOf = (id: number): Key[] => {
  const a = A(id), b = E(id);
  switch (id) {
    // a slow push in while you celebrate, the van brakes across the frame, then the cut
    case 1: return [[a, ...K0], [CUT1, ...fr(Fd(DX - 0.3, 1.5, 1.7), 0, 7, 3.25, 32)], [CUT1 + 0.01, ...SIDE1],
      [b, Fd(DX - 8.3, 1.75, 0.95), Fd(DX - 0.7, 1.15, 3.5), 42]];
    case 33: return [[a, ...fr(Fd(DX - 0.25, 1.55, 1.3), 0, 7, 3.9, 32)], [b, ...K0]];
    case 4: return [[a, St(0, BACK.y, 0), St(0, BACK.y, BACK.z), BACK.fov], [T.hostIn + 0.2, St(0, BACK.y, 0), St(0, BACK.y, BACK.z), BACK.fov], [b, St(0, BACK.y, -0.35), St(0, BACK.y, BACK.z), BACK.fov]];
    case 7: return [[a, ...fr(Bd(-0.02, 1.27, -0.3), 20, 12, 0.85, 34)], [b, ...fr(Bd(-0.02, 1.28, -0.32), 18, 11, 0.68, 31)]];
    case 8: return [[a, ...fr(Fd(DX - 1.32, 1.28, 2.38), -28, 4, 1.35, 36)], [b, ...fr(Fd(DX - 1.32, 1.3, 2.38), -26, 4, 1.15, 34)]];
    // under the lobby ceiling (3.4 m): from above it, its plane hid every outline for the first second (author, v2 feedback)
    case 9: return [[a, ...fr(Dk(0, 0.95, 0.1), 118, 25, 1.95, 38)], [b, ...fr(Dk(0, 0.98, 0.15), 120, 24, 1.7, 36)]];
    case 10: return [[a, ...fr(Dk(0.45, 1.1, 0.6), -80, 9, 2.0, 40)], [b, ...fr(Dk(0.35, 1.1, 0.6), -78, 8, 1.75, 38)]];
    case 11: return [[a, ...fr(Fd(DX + 0.25, 1.35, 1.15), 12, 5, 1.75, 40)], [b, ...fr(Fd(DX + 0.2, 1.38, 1.15), 10, 5, 1.5, 38)]];
    case 12: return [[a, ...fr(Fd(DX - 2.05, 1.42, 1.6), -22, 5, 0.95, 36)], [b, ...fr(Fd(DX - 2.05, 1.44, 1.6), -22, 5, 0.85, 34)]];
    case 13: return [[a, ...fr(Fd(DX - 2.75, 1.0, 2.1), -50, 18, 3.0, 40)], [b, ...fr(Fd(DX - 3.4, 1.0, 2.25), -55, 20, 3.4, 42)]];
    case 14: return [[a, ...fr(Dk(0.2, 1.0, -0.38), -38, 22, 1.6, 36)], [T.lock + 0.2, ...fr(Dk(0.22, 0.98, -0.36), -36, 22, 1.4, 34)],
      [T.shh - 0.15, ...fr(Dk(0.02, 1.22, -0.48), 12, 6, 1.0, 34)], [b, ...fr(Dk(0.02, 1.24, -0.48), 12, 6, 0.88, 32)]];
    case 15: return [[a, Sg(1.2, 1.7, 6.6), Sg(0, 1.45, 0), 34], [b, Sg(-1.0, 1.55, 5.3), Sg(0, 1.4, 0), 34]];
    case 16: return [[a, ...fr(Hm(0.85, 1.05, -0.25), -35, 12, 2.3, 44)], [b, ...fr(Hm(1.0, 1.1, -0.15), -38, 11, 1.9, 42)]];
    // further back (author, v2 feedback: « un petit peu trop zoomé »): the two of them from the knees up
    case 17: return [[a, Hm(0.0, 1.65, 3.1), Hm(2.0, 1.35, 0.9), 42], [T.hug - 0.2, Hm(-0.15, 1.6, 3.2), Hm(1.4, 1.2, 0.55), 42], [b, Hm(-0.05, 1.58, 3.05), Hm(1.3, 1.2, 0.55), 40]];
    case 18: return [[a, Fl(0.7, 1.6, 6.6), Fl(0, 1.75, 0.4), 40], [b, Fl(0.5, 1.6, 5.7), Fl(0, 1.8, 0.4), 37]];
    case 19: return [[a, ...fr(Fl(0.3, 1.25, 1.0), 60, 12, 1.6, 40)], [b, Fl(9.5, 4.2, 10.5), Fl(2.2, 0.8, 3.0), 46]];
    case 20: return [[a, ...fr(Fl(-1.7, 0.9, 1.0), 12, -3, 2.1, 36)], [b, ...fr(Fl(-1.7, 0.9, 1.0), 10, -3, 1.85, 34)]];
    case 21: return [[a, Bd(-0.32, 1.437, -0.32), Bd(PHONE.c[0], PHONE.c[1], PHONE.c[2]), 30], [W.enregistre + 0.3, Bd(-0.31, 1.43, -0.3), Bd(PHONE.c[0], PHONE.c[1], PHONE.c[2]), 28],
      [W.enregistre + 0.95, ...fr(Bd(-0.02, 1.25, -0.3), 20, 12, 0.88, 34)], [b, ...fr(Bd(-0.02, 1.25, -0.31), 18, 11, 0.76, 32)]];
    case 22: return [[a, Of(-3.3, 1.65, 2.0), Of(1.3, 1.15, 2.1), 42], [b, Of(-3.4, 1.6, 0.9), Of(0.1, 1.0, 0.85), 40]];
    case 23: return [[a, ...fr(Of(0, 1.05, 0.4), 150, 15, 0.95, 36)], [b, ...fr(Of(-0.1, 1.0, 0.4), 148, 15, 1.1, 36)]];
    case 24: return [[a, ...fr(Of(0.22, 1.0, 0.35), 122, 12, 0.95, 34)], [b, ...fr(Of(0.3, 0.9, 0.3), 120, 14, 0.9, 32)]];
    case 25: return [[a, ...fr(Of(-4.55, 1.18, -0.6), -42, 20, 1.35, 38)], [b, ...fr(Of(-4.55, 1.18, -0.6), -42, 20, 1.15, 36)]];
    case 26: return [[a, ...fr(Of(-4.66, 1.22, -0.76), -38, 16, 1.8, 38)], [b, ...fr(Of(-4.66, 1.22, -0.76), -38, 16, 1.68, 37)]];
    case 27: return [[a, ...fr(Hm(0, 0.97, -0.55), 15, 6, 1.15, 36)], [b, ...fr(Hm(0, 1.0, -0.55), 14, 6, 1.0, 34)]]; // the jars above the captions
    case 28: return [[a, ...fr(Hm(0, 1.02, -0.42), 10, 24, 1.0, 34)], [b, ...fr(Hm(0, 1.0, -0.42), 10, 26, 0.9, 32)]];
    case 29: return [[a, Uk(0.8, 1.55, 5.6), Uk(0, 1.55, 0.5), 38], [b, Uk(0.55, 1.55, 4.8), Uk(0, 1.55, 0.5), 35]];
    case 301: return [[a, ...fr(at(VILLA, 0.5, 2.0, 2.6), 20, -3, 3.0, 42)], [b, ...fr(at(VILLA, 0.5, 1.95, 2.7), 18, -3, 2.75, 40)]];
    case 302: return [[a, ...fr(at(CARS, 0.1, 0.6, -0.7), 10, 22, 5.0, 42)], [b, ...fr(at(CARS, 0.1, 0.65, -0.7), 8, 22, 4.6, 41)]]; // from above, the three McLarens whole (v5) // wider and from above (v5): the McLarens whole
    case 303: return [[a, at(PARTY, 0.4, 1.7, 4.6), at(PARTY, 0, 1.55, 0), 44], [b, at(PARTY, -0.3, 1.65, 4.2), at(PARTY, 0, 1.55, 0), 42]];
    case 31: return [[a, ...fr(Uk(6.4, 1.55, 4.3), 60, 8, 4.6, 40)], [T.stopL, ...fr(Uk(4.95, 1.3, 4.0), 64, 7, 3.7, 40)], [T.jumpL + BIN.on, ...fr(Uk(5.1, 1.2, 4.0), 68, 6, 3.0, 40)], [b, ...fr(Uk(5.05, 1.3, 4.1), 70, 5, 2.75, 40)]]; // v3: wide on the lorry coming in, then in on him and the lift
    case 32: return [[a, ...fr(Dk(0.4, 1.2, 1.15), -80, 8, 2.4, 40)], [T.hand + 0.9, ...fr(Dk(0.55, 1.3, 1.3), -82, 8, 2.45, 40)],
      [b, ...fr(Dk(0.9, 1.3, 1.45), -86, 8, 2.6, 40)]];
    default: return [[a, [0, 1.6, 5], [0, 1, 0], 40]];
  }
};
const CACHE = new Map<number, Key[]>();
/** impact kicks: [time, amplitude (m), shots], sign flips every frame, decays over 7 frames */
const KICKS: [number, number, number[]][] = [[T.shut, 0.02, [1]], [T.grab + 0.04, 0.01, [1]], [W.bip, 0.008, [7]], [T.drawerShut, 0.006, [24]], [T.lock, 0.004, [14]]];
export type Cam = { pos: V3; look: V3; fov: number; roll: number; up?: V3 };
const nrm = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
/** shot 6: from right in front of the phone's screen (it fills the frame), a swing over the phone to a high view from the foot
 *  of the bed: the turn leads, the pull back follows (the camera never goes toward his face) */
const ORB_END = Bd(0.95, 2.05, 2.55);
const orbit6 = (t: number): Cam => {
  const a = A(6), b = E(6), s = clamp01((t - a) / (b - a)), C = Bd(...PHONE.c), n = nrm(PHONE.n), top = nrm(PHONE.top);
  const v: V3 = [ORB_END[0] - C[0], ORB_END[1] - C[1], ORB_END[2] - C[2]], rE = Math.hypot(...v), dE = nrm(v);
  const Om = Math.acos(n[0] * dE[0] + n[1] * dE[1] + n[2] * dE[2]), k = smooth((s - 0.05) / 0.7);
  const wa = Math.sin((1 - k) * Om) / Math.sin(Om), wb = Math.sin(k * Om) / Math.sin(Om), d = nrm([n[0] * wa + dE[0] * wb, n[1] * wa + dE[1] * wb, n[2] * wa + dE[2] * wb]);
  const r = phoneFill * Math.pow(rE / phoneFill, smooth((s - 0.05) / 0.75));
  const kl = smoother((s - 0.2) / 0.8);
  const pos: V3 = [C[0] + d[0] * r, C[1] + d[1] * r, C[2] + d[2] * r];
  const look = lerpV(C, Bd(-0.02, 0.98, -0.25), kl), up = nrm(lerpV(top, [0, 1, 0], smooth((s - 0.08) / 0.5)));
  return { pos, look, fov: 40 + 4 * kl, roll: 0, up };
};
export const camAt = (id: number, f: number): Cam => {
  const t = f / FPS;
  if (id === 6) return orbit6(t);
  let K = CACHE.get(id); if (!K) { K = keysOf(id); CACHE.set(id, K); }
  let pos = K[0][1], look = K[0][2], fov = K[0][3] ?? 40;
  for (let i = 0; i < K.length - 1; i++) {
    const [t0, p0, l0, f0] = K[i], [t1, p1, l1, f1] = K[i + 1];
    if (t < t0) break;
    const k = smoother((t - t0) / Math.max(0.01, t1 - t0));
    pos = lerpV(p0, p1, k); look = lerpV(l0, l1, k); fov = lerp(f0 ?? 40, f1 ?? 40, k);
  }
  let roll = 0;
  for (const [tk, amp, ids] of KICKS) {
    const n = f - Math.round(tk * FPS);
    if (n < 0 || n > 7 || !ids.includes(id)) continue;
    const s = (n % 2 ? -1 : 1) * amp * (1 - n / 8);
    pos = [pos[0] + s, pos[1] - Math.abs(s) * 0.5, pos[2]]; roll += s * 0.5;
  }
  return { pos, look, fov, roll };
};
/** the camera of the paused frame (shot 1 at the pause) and of the studio at the end of shot 4 (seen on the phone) */
export const PAUSE_F = F(T.pause);
export const camPause = () => camAt(1, PAUSE_F - 1);
export const camStudio = () => camAt(4, shotById(4).b - 1);

// ---------------- fades (1 = black): the stage comes out of the dark, Florida and England fade in
export const blackAt = (f: number) => {
  const t = f / FPS, id = shotAt(f).id;
  if (id === 15) return 1 - smooth((t - A(15)) / 0.3);
  if (id === 18 || id === 29) return 1 - smooth((t - A(id)) / 0.22);
  return 0;
};

// ---------------- lens: blur at infinity (px at 1080 wide) and the focus point per shot
export const dofAt = (f: number): { cInf: number; focus?: V3 } => {
  const id = shotAt(f).id, t = f / FPS;
  if (id === 1) return t < CUT1 || t > T.go - 0.4 ? { cInf: 0 } : { cInf: 3, focus: Fd(STOP_X, 1.1, 2.6) };
  if (id === 6) return t < A(6) + 0.6 ? { cInf: 0 } : { cInf: 5, focus: Bd(...GUY_HEAD) };
  if ([33, 4, 13, 19, 301, 302, 303, 31].includes(id)) return { cInf: 0 };
  if (id === 21) return t < T.tap + 0.5 ? { cInf: 8, focus: Bd(...PHONE.c) } : { cInf: 10 };
  if ([7, 14, 23, 24, 28, 20, 8, 27].includes(id)) return { cInf: 11 };
  return { cInf: 7 };
};
