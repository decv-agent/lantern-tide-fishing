// Deterministic screenshot states (?shot=cover|bite|shop|end&seed=N): real
// game states, posed so each frame proves a different part of the loop —
// the fight, the bite, the shop, the night's ledger.

import { SPECIES, VIEW } from "./config.js";
import { ripple } from "./world.js";

const byId = (id) => SPECIES.find((sp) => sp.id === id);

function seedLog(s) {
  const rows = [
    ["trout", 1.84, 46, "Lantern Dock", "18:12"],
    ["char", 2.94, 112, "Moonpool Deep", "20:58"],
    ["pike", 3.21, 79, "Lantern Dock", "19:24"],
    ["grayling", 1.47, 58, "Lantern Dock", "19:02"],
    ["catfish", 4.06, 88, "Lantern Dock", "20:36"],
    ["frogfish", 1.02, 29, "Reed Shallows", "18:48"],
    ["eel", 1.24, 96, "Moonpool Deep", "21:48"],
  ];
  s.log = rows.map(([id, kg, coins, spot, time]) => {
    const sp = byId(id);
    return { name: sp.name, kg, coins, rarity: sp.rarity, spot, time, sp };
  });
  s.coins = 186; s.earned = 365; s.best = s.log[4];
  // Orders posed consistently with the log: trout landed, a 4.06 kg
  // heavyweight landed, one of two Moonpool fish in.
  s.orders = [
    { kind: "species", spId: "trout", need: 1, reward: 60, buyer: "Mira the innkeeper", progress: 1, filled: true },
    { kind: "spot", spot: 2, need: 2, reward: 110, buyer: "the observatory", progress: 1, filled: false },
    { kind: "weight", kg: 3, need: 1, reward: 80, buyer: "Old Fenwick", progress: 1, filled: true },
  ];
  s.ordersFilled = 2; s.orderBonus = 140;
  s.castsUsed = 11; s.castsLeft = 7;
}

export function applyShot(s, shot) {
  s.t = 12.4;
  if (shot === "cover") {
    // The whole game in one frame: Moon Koi leaping on the line at night,
    // tension high, log + coins + goal in the ledger.
    seedLog(s);
    s.spot = 2; s.bait = 1; s.panel = "log"; s.mode = "fight";
    s.fish = { sp: byId("koi"), kg: 5.8, nibblesLeft: 0, timer: 0, x: 640 };
    s.fight = { dist: 42, tension: 68, stamina: 54, surge: 1, surgeDir: 1, surgeT: 1.2, lean: -18, reelHeld: false, jumpT: 0.4, fishX: 618, fishY: VIEW.waterY - 90, reelClick: 0 };
    s.message = ""; s.messageT = 0;
    ripple(s, 618, 90); ripple(s, 560, 54);
    s.ripples.forEach((r) => { r.r = r.max * 0.7; r.a = 0.65; });
  } else if (shot === "bite") {
    // Dusk at the dock: bobber pulled under, TRUE BITE, trout below.
    s.castsUsed = 6; s.castsLeft = 12; s.coins = 27; s.earned = 27;
    s.log = [{ name: "Ember Perch", kg: 0.62, coins: 15, rarity: "Common", spot: "Reed Shallows", time: "17:36", sp: byId("perch") },
             { name: "Silver Dace", kg: 0.41, coins: 12, rarity: "Common", spot: "Reed Shallows", time: "17:12", sp: byId("dace") }];
    s.best = s.log[0];
    s.spot = 1; s.bait = 2; s.panel = "log"; s.mode = "bite";
    s.bobber = { x: 604, y: VIEW.waterY + 16, dip: 16 };
    s.fish = { sp: byId("trout"), kg: 2.1, nibblesLeft: 0, timer: 0.7, x: 560 };
    ripple(s, 604, 70);
    s.ripples.forEach((r) => { r.r = 44; r.a = 0.7; });
  } else if (shot === "shop") {
    // Twilight, tackle shop open, coins to spend, cast charging to Moonpool.
    seedLog(s);
    s.castsUsed = 11; s.castsLeft = 7; s.coins = 214;
    s.spot = 2; s.bait = 1; s.panel = "shop"; s.mode = "charging";
    s.power = 0.82; s.upgrades = { lantern: true };
    s.message = ""; s.messageT = 0;
  } else if (shot === "end") {
    // The night's ledger: grade, totals, best fish — and the log beside it.
    seedLog(s);
    s.log.unshift({ name: "Moon Koi", kg: 5.8, coins: 168, rarity: "Legendary", spot: "Moonpool Deep", time: "22:36", sp: byId("koi") });
    s.log.push({ name: "Lantern Trout", kg: 1.2, coins: 38, rarity: "Uncommon", spot: "Lantern Dock", time: "19:00", sp: byId("trout") });
    s.log.push({ name: "Ember Perch", kg: 0.5, coins: 13, rarity: "Common", spot: "Reed Shallows", time: "17:48", sp: byId("perch") });
    s.earned = 584; s.coins = 240; s.best = s.log[0];
    s.castsUsed = 18; s.castsLeft = 0; s.escaped = 3; s.snapped = 1;
    s.spot = 2; s.bait = 1; s.panel = "log"; s.mode = "end";
  }
  return s;
}
