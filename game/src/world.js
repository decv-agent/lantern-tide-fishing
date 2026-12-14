// Lantern Tide — the night itself: state, casting, bite-reading, the fight,
// the catch, the log and the shop. Rendering and input live elsewhere.

import { BAITS, GOAL, PHASES, SPOTS, SPECIES, UPGRADES, VIEW } from "./config.js";
import { clamp, makeRng } from "./random.js";
import { sfx } from "./audio.js";

export function newNight(seed = 1) {
  const rng = makeRng(seed);
  return {
    rng, seed, t: 0, mode: "title", // title|aim|charging|cast|wait|bite|fight|caught|end
    spot: 1, bait: 1, panel: "log", paused: false,
    castsLeft: GOAL.casts, castsUsed: 0, coins: 0, earned: 0,
    log: [], best: null, escaped: 0, snapped: 0,
    orders: makeOrders(seed), ordersFilled: 0, orderBonus: 0,
    upgrades: {}, message: "", messageT: 0, toast: null,
    aimX: 640, power: 0, powerDir: 1,
    bobber: null, lure: null, fish: null, shadows: [],
    fight: null, caught: null, ripples: [], particles: [], fireflies: seedFireflies(rng),
    stars: seedStars(rng), shake: 0, flash: 0,
  };
}

function seedStars(rng) {
  return Array.from({ length: 130 }, () => ({ x: rng.range(0, VIEW.panelX), y: rng.range(0, 330), r: rng.range(0.6, 1.9), tw: rng.range(0, 6.28) }));
}
function seedFireflies(rng) {
  return Array.from({ length: 26 }, () => ({ x: rng.range(30, 870), y: rng.range(300, 430), p: rng.range(0, 6.28), s: rng.range(0.4, 1.1) }));
}

export const phaseOf = (s) => PHASES[clamp(Math.floor(s.castsUsed / 5), 0, 3)];
export const phaseIndex = (s) => clamp(Math.floor(s.castsUsed / 5), 0, 3);
export const clockOf = (s) => {
  const mins = 17 * 60 + s.castsUsed * 24;
  return `${String(Math.floor(mins / 60) % 24).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
};
export const tensionCap = (s) => (s.upgrades.line ? 130 : 100);
export const hookWindow = (s, sp) => sp.window + (s.upgrades.lantern ? 0.35 : 0);
export const reelRate = (s) => (s.upgrades.rod ? 1.35 : 1);
// Tide Almanac: the hot spot rotates with the hour; under the aurora veil
// rare and legendary fish feed boldly. Reading the almanac is a real edge.
export const hotSpot = (s) => phaseOf(s).hot;
export const auroraOf = (s) => phaseOf(s).aurora;


// Harbour Orders: three named buyers pin bounties under the almanac each
// night — a species for the inn, a heavyweight for Fenwick, a spot tally for
// the weavers. The right fish pays twice: its worth, plus the buyer's bonus.
// Orders steer spot and bait choice all night; filling all three is its own
// quiet victory beside the coin goal.
const ORDER_POOL = [
  { kind: "species", spId: "trout", need: 1, reward: 60, buyer: "Mira the innkeeper" },
  { kind: "species", spId: "catfish", need: 1, reward: 90, buyer: "the soup kitchen" },
  { kind: "species", spId: "eel", need: 1, reward: 100, buyer: "the lamp-keeper" },
  { kind: "species", spId: "frogfish", need: 2, reward: 70, buyer: "the reed-weavers" },
  { kind: "spot", spot: 0, need: 3, reward: 70, buyer: "the reed-weavers" },
  { kind: "spot", spot: 1, need: 3, reward: 80, buyer: "the dockhands" },
  { kind: "spot", spot: 2, need: 2, reward: 110, buyer: "the observatory" },
  { kind: "weight", kg: 3, need: 1, reward: 80, buyer: "Old Fenwick" },
  { kind: "weight", kg: 2, need: 2, reward: 90, buyer: "Mira the innkeeper" },
  { kind: "rarity", need: 2, reward: 100, buyer: "the harbourmaster" },
];
function makeOrders(seed) {
  let h = (seed * 2654435761) >>> 0 || 1;
  const pick = (arr) => { h ^= h << 13; h >>>= 0; h ^= h >> 17; h ^= h << 5; h >>>= 0; return arr[h % arr.length]; };
  const chosen = [
    pick(ORDER_POOL.filter((o) => o.kind === "species")),
    pick(ORDER_POOL.filter((o) => o.kind === "spot")),
    pick(ORDER_POOL.filter((o) => o.kind === "weight" || o.kind === "rarity")),
  ];
  return chosen.map((o) => ({ ...o, progress: 0, filled: false }));
}
export function orderLabel(o) {
  if (o.kind === "species") return `${SPECIES.find((sp) => sp.id === o.spId).name} ×${o.need}`;
  if (o.kind === "spot") return `${SPOTS[o.spot].short} fish ×${o.need}`;
  if (o.kind === "weight") return `fish ≥${o.kg} kg ×${o.need}`;
  return `Rare+ fish ×${o.need}`;
}
function orderMatches(o, entry) {
  if (o.kind === "species") return entry.sp.id === o.spId;
  if (o.kind === "spot") return entry.spot === SPOTS[o.spot].name;
  if (o.kind === "weight") return entry.kg >= o.kg;
  return entry.rarity === "Rare" || entry.rarity === "Legendary";
}
// Advance every open order this catch counts toward; pay filled bounties.
function settleOrders(s, entry) {
  entry.orderBonus = 0; entry.orderFilled = null;
  for (const o of s.orders) {
    if (o.filled || !orderMatches(o, entry)) continue;
    o.progress++;
    if (o.progress >= o.need) {
      o.filled = true; s.ordersFilled++; s.orderBonus += o.reward;
      entry.orderBonus += o.reward;
      entry.orderFilled = `${orderLabel(o)} for ${o.buyer}`;
    }
  }
  if (entry.orderBonus) { s.coins += entry.orderBonus; s.earned += entry.orderBonus; }
}

export function say(s, text, dur = 2.6) { s.message = text; s.messageT = dur; }

// Which fish is down there? Spot first, then bait and hour bend the odds.
export function pickSpecies(s, castFrac) {
  const spot = SPOTS[s.spot], bait = BAITS[s.bait], ph = phaseIndex(s);
  const inBand = castFrac >= spot.cast[0] - 0.06 && castFrac <= spot.cast[1] + 0.06;
  const pool = SPECIES.map((sp) => {
    let w = sp.spot === s.spot ? 10 : 1.2;
    if (sp.bait === bait.id) w *= 2.6 + bait.rare * 2;
    if (sp.phase.includes(ph)) w *= 2.2; else w *= 0.25;
    if (!inBand) w *= sp.spot === s.spot ? 0.35 : 1.6;
    if (sp.rarity === "Legendary") w *= 0.32 + bait.rare * 0.5;
    if (sp.rarity === "Rare") w *= 0.65;
    if (sp.spot === hotSpot(s) && s.spot === hotSpot(s)) w *= 1.9; // tide-hot water
    if (auroraOf(s) > 0 && sp.rarity === "Legendary") w *= 1 + auroraOf(s) * 1.6;
    if (auroraOf(s) > 0 && sp.rarity === "Rare") w *= 1 + auroraOf(s) * 0.7;
    return { sp, w };
  });
  let total = pool.reduce((a, p) => a + p.w, 0), roll = s.rng.next() * total;
  for (const p of pool) { roll -= p.w; if (roll <= 0) return p.sp; }
  return pool[0].sp;
}

export function startCharge(s) {
  if (s.mode !== "aim") return;
  s.mode = "charging"; s.power = 0; s.powerDir = 1;
}

export function releaseCast(s) {
  if (s.mode !== "charging") return;
  const from = rodTip(s);
  const frac = 0.14 + s.power * 0.84;
  const tx = 300 + frac * 560;
  s.lure = { x: from.x, y: from.y, sx: from.x, sy: from.y, tx, ty: VIEW.waterY + 6, t: 0, dur: 0.55 + s.power * 0.45, frac };
  s.mode = "cast"; s.castsLeft--; s.castsUsed++;
  sfx.cast();
}

export const rodTip = (s) => ({ x: 252, y: 218 - (s.mode === "charging" ? s.power * 26 : 0) });
export const anglerHand = () => ({ x: 196, y: 300 });

function landLure(s) {
  const sp = pickSpecies(s, s.lure.frac);
  const kg = s.rng.range(sp.kg[0], sp.kg[1]);
  s.fish = { sp, kg, nibblesLeft: sp.fake, state: "approaching", timer: s.rng.range(1.4, 3.2) / BAITS[s.bait].lure, x: s.lure.tx + s.rng.range(-160, 160), dir: 1 };
  s.bobber = { x: s.lure.tx, y: VIEW.waterY + 4, dip: 0 };
  s.lure = null; s.mode = "wait";
  ripple(s, s.bobber.x, 46); sfx.plop();
  say(s, s.spot === hotSpot(s) ? `${SPOTS[s.spot].name} is tide-hot — +20% coins. Watch the bobber…` : `${SPOTS[s.spot].name} · ${BAITS[s.bait].name} down. Watch the bobber…`, 2.2);
}

export function ripple(s, x, r = 30) { s.ripples.push({ x, r: 6, max: r, a: 0.75 }); }
export function burst(s, x, y, n, color, speed = 130) {
  for (let i = 0; i < n; i++) {
    const a = s.rng.range(-Math.PI, 0), v = s.rng.range(speed * 0.3, speed);
    s.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: s.rng.range(0.35, 0.9), t: 0, color, r: s.rng.range(1.5, 3.6) });
  }
}

// The heart of the game: a nibble is a lie, a true bite is a commitment.
// Hooking a nibble spooks the fish; waiting through a true bite loses it.
export function tryHook(s) {
  if (s.mode === "wait") {
    say(s, "Too soon — that was only a nibble. The fish spooked!", 2.4);
    s.escaped++; endCast(s); return;
  }
  if (s.mode !== "bite" || !s.fish) return;
  const sp = s.fish.sp;
  s.mode = "fight";
  s.fight = {
    dist: 100, tension: 34, stamina: 100, surge: 0, surgeDir: 1, surgeT: s.rng.range(1.2, 2.4),
    lean: 0, reelHeld: false, jumpT: 0, fishX: s.bobber.x, fishY: VIEW.waterY + 90, reelClick: 0,
  };
  s.shake = 6; sfx.hook(); burst(s, s.bobber.x, VIEW.waterY, 26, "#dff4ff", 170);
  say(s, `HOOKED — ${sp.name}! Hold to reel, ease off when it surges.`, 2.6);
}

function endCast(s) {
  s.bobber = null; s.fish = null; s.fight = null; s.lure = null;
  if (s.castsLeft <= 0) { s.mode = "end"; }
  else s.mode = "aim";
}

export function landFish(s) {
  const { sp, kg } = s.fish;
  const base = Math.round(sp.coins * (0.7 + kg / sp.kg[1] * 0.7));
  const tideBonus = s.spot === hotSpot(s) ? Math.round(base * 0.2) : 0; // almanac pays
  const coins = base + tideBonus;
  const entry = { name: sp.name, kg: +kg.toFixed(2), coins, tideBonus, rarity: sp.rarity, spot: SPOTS[s.spot].name, time: clockOf(s), sp };
  entry.isNew = !s.log.some((e) => e.name === sp.name); // Species Atlas discovery
  entry.atlasCount = new Set([...s.log.map((e) => e.name), sp.name]).size;
  s.log.unshift(entry); s.coins += coins; s.earned += coins;
  settleOrders(s, entry);
  if (!s.best || kg > s.best.kg) s.best = entry;
  s.caught = entry; s.mode = "caught"; s.fight = null; s.bobber = null;
  s.flash = 0.5; burst(s, 300, 330, 42, sp.rarity === "Legendary" ? "#ffd166" : "#bfeaff", 190);
  sfx.splash(); sfx.catchJingle(sp.rarity === "Legendary" || sp.rarity === "Rare"); sfx.coin();
}

export function dismissCatch(s) {
  s.caught = null; s.fish = null;
  if (s.castsLeft <= 0) s.mode = "end"; else s.mode = "aim";
}

export function buyUpgrade(s, id) {
  const up = UPGRADES.find((u) => u.id === id);
  if (!up || s.upgrades[id]) return false;
  if (s.coins < up.cost) { sfx.denied(); say(s, `Need ${up.cost} coins for ${up.name}.`, 2); return false; }
  s.coins -= up.cost; s.upgrades[id] = true; sfx.buy();
  if (id === "creel") s.castsLeft += 6;
  say(s, `${up.name} bought — ${up.blurb}.`, 2.6);
  return true;
}

export function gradeOf(s) {
  const score = s.earned + s.log.length * 18 + s.ordersFilled * 40 + (s.best ? s.best.kg * 12 : 0);
  if (s.earned >= GOAL.coins && s.log.length >= GOAL.catches) return { grade: "S", title: "Lantern Legend", score };
  if (score >= 520) return { grade: "A", title: "Master of the Moonpool", score };
  if (score >= 360) return { grade: "B", title: "Dockside Regular", score };
  if (score >= 200) return { grade: "C", title: "Promising Angler", score };
  return { grade: "D", title: "The Fish Send Their Regards", score };
}

function updateWait(s, dt) {
  const f = s.fish; if (!f) return;
  f.timer -= dt;
  f.x += Math.sin(s.t * 1.4) * 14 * dt;
  if (f.timer > 0) return;
  if (f.nibblesLeft > 0) {
    f.nibblesLeft--; s.bobber.dip = 7; ripple(s, s.bobber.x, 26); sfx.nibble();
    say(s, "…nibble. Not yet. A true bite pulls it under.", 1.6);
    f.timer = s.rng.range(1.1, 2.4);
  } else {
    s.mode = "bite"; f.timer = hookWindow(s, f.sp); s.bobber.dip = 16;
    ripple(s, s.bobber.x, 58); burst(s, s.bobber.x, VIEW.waterY, 14, "#ffffff", 110); sfx.bite();
  }
}

function updateBite(s, dt) {
  s.fish.timer -= dt;
  if (s.fish.timer <= 0) {
    say(s, "It spat the hook — strike on the big dip, fast!", 2.4);
    s.escaped++; endCast(s);
  }
}

// Tension is a conversation: reeling gains line and loads the rod, the fish's
// surges spike the load, leaning against a surge bleeds it off. Red-line the
// tension and the line snaps; slack off too long and the fish recovers.
function updateFight(s, dt, input) {
  const f = s.fight, sp = s.fish.sp;
  f.surgeT -= dt;
  if (f.surgeT <= 0) {
    f.surge = f.surge > 0 ? 0 : 1;
    if (f.surge) { f.surgeDir = s.rng.chance(0.5) ? -1 : 1; f.surgeT = s.rng.range(0.65, 1.15) * (0.7 + sp.surge * 0.5); sfx.surge(); }
    else f.surgeT = s.rng.range(1.5, 2.9) / (0.55 + sp.surge);
  }
  const lean = (input.left ? -1 : 0) + (input.right ? 1 : 0);
  f.lean += ((lean * 34) - f.lean) * Math.min(1, dt * 7);
  const leaningRight = f.surge && lean === -f.surgeDir;
  const reeling = input.reel;
  f.reelHeld = reeling;
  if (reeling) {
    f.dist -= dt * 17.5 * reelRate(s) * (f.surge ? 0.3 : 1) * (1.3 - sp.pull * 0.24);
    f.tension += dt * (14 + sp.pull * 11 + (f.surge ? 34 : 0) - (leaningRight ? 30 : 0));
    f.stamina -= dt * 7;
    f.reelClick -= dt; if (f.reelClick <= 0) { sfx.reel(); f.reelClick = 0.09; }
  } else {
    f.tension -= dt * 56;
    f.dist += dt * (f.surge ? 5.5 * sp.pull : 1.2);
    f.stamina = Math.min(100, f.stamina + dt * 3.5);
  }
  if (f.surge && !reeling) f.tension += dt * 9;
  f.tension = clamp(f.tension, 0, tensionCap(s) + 22);
  f.dist = clamp(f.dist, 0, 112);
  const targetX = 330 + f.dist * 4.6 + (f.surge ? f.surgeDir * 46 : Math.sin(s.t * 2.2) * 22);
  f.fishX += (targetX - f.fishX) * Math.min(1, dt * 3.2);
  f.jumpT -= dt;
  if (f.jumpT <= -s.rng.range(1.6, 3.4)) { f.jumpT = 0.62; burst(s, f.fishX, VIEW.waterY, 20, "#dff4ff", 150); sfx.splash(); }
  if (f.tension >= tensionCap(s) + 20) {
    say(s, `SNAP! The line parted — ${sp.name} keeps the spoon. Ease off on surges.`, 3);
    s.snapped++; s.escaped++; s.shake = 10; sfx.snap(); endCast(s); return;
  }
  if (f.dist >= 111) {
    say(s, `It ran to the deep and threw the hook. Keep some pressure on.`, 2.8);
    s.escaped++; endCast(s); return;
  }
  if (f.dist <= 0.5) landFish(s);
}

export function update(s, dt, input) {
  if (s.paused) return;
  s.t += dt;
  if (s.messageT > 0) s.messageT -= dt;
  s.shake = Math.max(0, s.shake - dt * 26);
  s.flash = Math.max(0, s.flash - dt);
  for (const r of s.ripples) { r.r += dt * 52; r.a -= dt * 0.55; }
  s.ripples = s.ripples.filter((r) => r.a > 0);
  for (const p of s.particles) { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 330 * dt; }
  s.particles = s.particles.filter((p) => p.t < p.life);
  updateShadows(s, dt);
  if (s.mode === "charging") {
    s.power += s.powerDir * dt * 0.85;
    if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
    if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
  } else if (s.mode === "cast" && s.lure) {
    s.lure.t += dt / s.lure.dur;
    const t = Math.min(1, s.lure.t);
    s.lure.x = s.lure.sx + (s.lure.tx - s.lure.sx) * t;
    s.lure.y = s.lure.sy + (s.lure.ty - s.lure.sy) * t - Math.sin(t * Math.PI) * (120 + s.power * 90);
    if (t >= 1) landLure(s);
  } else if (s.mode === "wait") updateWait(s, dt);
  else if (s.mode === "bite") updateBite(s, dt);
  else if (s.mode === "fight") updateFight(s, dt, input);
  if (s.bobber && s.bobber.dip > 0) s.bobber.dip = Math.max(0, s.bobber.dip - dt * 15);
}

function updateShadows(s, dt) {
  if (s.shadows.length < 7 && s.rng.chance(dt * 0.7)) {
    const sp = SPECIES[s.rng.int(0, SPECIES.length - 1)];
    s.shadows.push({ sp, x: s.rng.range(330, 880), y: VIEW.waterY + 46 + sp.spot * 74 + s.rng.range(-16, 30), dir: s.rng.chance(0.5) ? -1 : 1, v: s.rng.range(9, 26), ph: s.rng.range(0, 6.28) });
  }
  for (const sh of s.shadows) {
    sh.x += sh.dir * sh.v * dt;
    if (sh.x < 300) sh.dir = 1;
    if (sh.x > 880) sh.dir = -1;
  }
}
