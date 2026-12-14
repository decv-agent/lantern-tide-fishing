// Interface that stays out of the water: a side panel carrying the night's
// ledger — clock, coins, the catch log, the tackle shop — plus the prompts
// and tension meter the fight is read from.

import { BAITS, GOAL, SPOTS, UPGRADES, VIEW } from "./config.js";
import { clockOf, gradeOf, hotSpot, orderLabel, phaseOf, tensionCap } from "./world.js";
import { drawFish } from "./fish-art.js";
import { roundRect } from "./scene.js";

const PX = VIEW.panelX, PW = VIEW.w - PX;

export function panelButtons(s) {
  const btns = [];
  SPOTS.forEach((sp, i) => btns.push({ id: `spot:${i}`, x: PX + 14 + i * 118, y: 196, w: 110, h: 44 }));
  BAITS.forEach((b, i) => btns.push({ id: `bait:${i}`, x: PX + 14 + i * 118, y: 268, w: 110, h: 44 }));
  btns.push({ id: "panel:log", x: PX + 14, y: 330, w: 172, h: 40 });
  btns.push({ id: "panel:shop", x: PX + 198, y: 330, w: 172, h: 40 });
  if (s.panel === "shop") {
    UPGRADES.forEach((u, i) => btns.push({ id: `buy:${u.id}`, x: PX + 14, y: 384 + i * 62, w: PW - 28, h: 54 }));
  }
  return btns;
}

export function drawPanels(ctx, s) {
  drawSidePanel(ctx, s);
  drawPrompt(ctx, s);
  if (s.mode === "charging") drawPowerMeter(ctx, s);
  if (s.mode === "fight") drawTensionMeter(ctx, s);
  if (s.mode === "title") drawTitle(ctx, s);
  if (s.mode === "caught" && s.caught) drawCatchCard(ctx, s);
  if (s.mode === "end") drawEndOfNight(ctx, s);
  if (s.mode !== "title" && s.mode !== "end") { drawAlmanac(ctx, s); drawOrders(ctx, s); }
  if (s.paused) drawPaused(ctx);
}

function panelBox(ctx, x, y, w, h, fill = "rgba(10,16,38,0.92)") {
  ctx.fillStyle = fill; roundRect(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = "rgba(255,210,130,0.35)"; ctx.lineWidth = 1.6; ctx.stroke();
}

function drawSidePanel(ctx, s) {
  const g = ctx.createLinearGradient(PX, 0, VIEW.w, VIEW.h);
  g.addColorStop(0, "#131c3d"); g.addColorStop(1, "#0a1026");
  ctx.fillStyle = g; ctx.fillRect(PX, 0, PW, VIEW.h);
  ctx.fillStyle = "#ffd166"; ctx.fillRect(PX, 0, 3, VIEW.h);

  ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffe9b8"; ctx.font = "900 31px Georgia, serif";
  ctx.fillText("LANTERN TIDE", PX + 16, 42);
  ctx.fillStyle = "#9db8ff"; ctx.font = "700 15px system-ui, sans-serif";
  ctx.fillText("one night · one lantern · 27-species atlas", PX + 17, 66);

  // ledger strip: clock, coins, catches, casts
  const cells = [
    [`${clockOf(s)}`, phaseOf(s).label.toUpperCase()],
    [`${s.coins}¢`, "COINS"],
    [`${s.log.length} fish`, "CAUGHT"],
    [`${s.castsLeft}`, "CASTS LEFT"],
  ];
  cells.forEach(([big, small], i) => {
    const x = PX + 14 + i * 90;
    panelBox(ctx, x, 80, 84, 58, "rgba(24,34,70,0.95)");
    ctx.fillStyle = "#fff"; ctx.font = "900 21px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(big, x + 42, 108);
    ctx.fillStyle = "#8fa3d9"; ctx.font = "800 11px system-ui, sans-serif";
    ctx.fillText(small, x + 42, 127);
  });
  ctx.textAlign = "left";
  // goal progress
  ctx.fillStyle = "#cdd9ff"; ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText(`Goal: earn ${GOAL.coins}¢ + land ${GOAL.catches} fish`, PX + 16, 162);
  bar(ctx, PX + 16, 170, PW - 32, 12, Math.min(1, s.earned / GOAL.coins), "#ffd166");
  ctx.fillStyle = "#0a1026"; ctx.font = "900 11px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText(`${s.earned}¢ earned`, PX + PW / 2, 180);
  ctx.textAlign = "left";

  ctx.fillStyle = "#8fa3d9"; ctx.font = "900 13px system-ui, sans-serif";
  ctx.fillText("SPOT  (Q / E)", PX + 16, 192 + 0);
  SPOTS.forEach((sp, i) => {
    const b = panelButtons(s).find((x) => x.id === `spot:${i}`);
    const active = s.spot === i;
    ctx.fillStyle = active ? sp.accent : "rgba(30,42,84,0.95)";
    roundRect(ctx, b.x, b.y + 6, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = active ? "#101736" : "#dbe6ff";
    ctx.font = "900 16px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(sp.short, b.x + b.w / 2, b.y + 27);
    ctx.font = "700 12px system-ui, sans-serif";
    ctx.fillText(sp.depth, b.x + b.w / 2, b.y + 43);
    if (i === hotSpot(s)) {
      ctx.fillStyle = "#ffcf5c"; roundRect(ctx, b.x + b.w - 52, b.y - 2, 56, 18, 9); ctx.fill();
      ctx.fillStyle = "#3a2400"; ctx.font = "900 11px system-ui, sans-serif";
      ctx.fillText("★ HOT", b.x + b.w - 24, b.y + 11);
    }
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#8fa3d9"; ctx.font = "900 13px system-ui, sans-serif";
  ctx.fillText("BAIT  (1 / 2 / 3)", PX + 16, 264);
  BAITS.forEach((bait, i) => {
    const b = panelButtons(s).find((x) => x.id === `bait:${i}`);
    const active = s.bait === i;
    ctx.fillStyle = active ? "#ffd166" : "rgba(30,42,84,0.95)";
    roundRect(ctx, b.x, b.y + 6, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = active ? "#101736" : "#dbe6ff";
    ctx.font = "900 14.5px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(bait.name, b.x + b.w / 2, b.y + 27);
    ctx.font = "700 11.5px system-ui, sans-serif";
    ctx.fillText(bait.blurb, b.x + b.w / 2, b.y + 43);
  });
  ctx.textAlign = "left";
  ctx.fillStyle = "#aebfff"; ctx.font = "italic 600 14.5px Georgia, serif";
  wrapText(ctx, SPOTS[s.spot].blurb, PX + 16, 326, PW - 32, 18);

  // log / shop tabs
  for (const [id, label] of [["panel:log", "CATCH LOG"], ["panel:shop", "TACKLE SHOP"]]) {
    const b = panelButtons(s).find((x) => x.id === id);
    const active = s.panel === id.split(":")[1];
    ctx.fillStyle = active ? "#ffe9b8" : "rgba(30,42,84,0.95)";
    roundRect(ctx, b.x, b.y + 14, b.w, b.h, 10); ctx.fill();
    ctx.fillStyle = active ? "#101736" : "#dbe6ff";
    ctx.font = "900 17px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(label, b.x + b.w / 2, b.y + 40);
  }
  ctx.textAlign = "left";
  if (s.panel === "log") drawLog(ctx, s); else drawShop(ctx, s);

  ctx.fillStyle = "#7286bd"; ctx.font = "700 13px system-ui, sans-serif";
  ctx.fillText("Hold SPACE / mouse: charge + reel · A/D: lean", PX + 16, VIEW.h - 34);
  ctx.fillText("Strike on the TRUE bite · P pause · M mute", PX + 16, VIEW.h - 14);
}

function drawLog(ctx, s) {
  const y0 = 398;
  if (!s.log.length) {
    ctx.fillStyle = "#8fa3d9"; ctx.font = "600 16px system-ui, sans-serif";
    ctx.fillText("No fish yet. The lantern is lit,", PX + 16, y0 + 26);
    ctx.fillText("the water is waiting.", PX + 16, y0 + 50);
    drawFish(ctx, { id: "koi", body: "#f2f0e6", belly: "#fff", fin: "#d94f3d", pattern: "koi" }, PX + PW / 2, y0 + 118, 190, 1, s.t, { alpha: 0.85 });
    ctx.fillStyle = "#ffe9b8"; ctx.font = "italic 700 15px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText("…somewhere out there, a Moon Koi.", PX + PW / 2, y0 + 172);
    ctx.textAlign = "left";
    return;
  }
  s.log.slice(0, 4).forEach((e, i) => {
    const y = y0 + i * 52;
    panelBox(ctx, PX + 14, y, PW - 28, 46, i === 0 ? "rgba(64,50,16,0.95)" : "rgba(20,30,64,0.95)");
    drawFish(ctx, e.sp, PX + 58, y + 23, 66, 1, s.t + i, {});
    ctx.fillStyle = "#fff"; ctx.font = "900 16.5px system-ui, sans-serif";
    ctx.fillText(e.name, PX + 102, y + 21);
    ctx.fillStyle = "#9db8ff"; ctx.font = "700 13px system-ui, sans-serif";
    ctx.fillText(`${e.kg.toFixed(2)} kg · ${e.rarity} · ${e.time}`, PX + 102, y + 39);
    ctx.fillStyle = "#ffd166"; ctx.font = "900 19px system-ui, sans-serif"; ctx.textAlign = "right";
    ctx.fillText(`+${e.coins}¢`, PX + PW - 26, y + 30);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = "#ffe9b8"; ctx.font = "900 17px system-ui, sans-serif";
  ctx.fillText(`Atlas ${new Set(s.log.map((e) => e.name)).size}/27 species · ${s.earned}¢ · best ${s.best ? s.best.kg.toFixed(2) + " kg" : "—"}`, PX + 16, y0 + 4 * 52 + 24);
}

function drawShop(ctx, s) {
  UPGRADES.forEach((u, i) => {
    const y = 398 + i * 62;
    const owned = s.upgrades[u.id];
    const afford = s.coins >= u.cost;
    panelBox(ctx, PX + 14, y, PW - 28, 54, owned ? "rgba(24,64,44,0.95)" : "rgba(20,30,64,0.95)");
    ctx.fillStyle = owned ? "#7fe3c3" : "#fff"; ctx.font = "900 16.5px system-ui, sans-serif";
    ctx.fillText(u.name, PX + 28, y + 23);
    ctx.fillStyle = "#9db8ff"; ctx.font = "700 13.5px system-ui, sans-serif";
    ctx.fillText(u.blurb, PX + 28, y + 42);
    ctx.textAlign = "right";
    ctx.fillStyle = owned ? "#7fe3c3" : afford ? "#ffd166" : "#e07a7a";
    ctx.font = "900 18px system-ui, sans-serif";
    ctx.fillText(owned ? "OWNED" : `${u.cost}¢`, PX + PW - 28, y + 33);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = "#8fa3d9"; ctx.font = "700 14px system-ui, sans-serif";
  ctx.fillText("Click to buy. Gear changes the fight.", PX + 16, 398 + 4 * 62 + 6);
}

function bar(ctx, x, y, w, h, frac, color) {
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  roundRect(ctx, x, y, w, h, h / 2); ctx.fill();
  if (frac > 0) {
    ctx.fillStyle = color;
    roundRect(ctx, x, y, Math.max(h, w * frac), h, h / 2); ctx.fill();
  }
}

function wrapText(ctx, text, x, y, maxW, lh) {
  const words = text.split(" "); let line = "", yy = y;
  for (const w of words) {
    if (ctx.measureText(line + w).width > maxW && line) { ctx.fillText(line, x, yy); line = ""; yy += lh; }
    line += w + " ";
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

const PROMPTS = {
  aim: "HOLD to charge the cast — land it in the lit water",
  charging: "Release to cast!",
  cast: "…",
  wait: "Watch the bobber — a nibble is a lie",
  bite: "TRUE BITE — STRIKE NOW!",
  fight: "HOLD to reel · release + lean A/D against surges",
  caught: "Click / SPACE to keep fishing",
};

// Tide Almanac chip: the night's forecast, always readable at a glance.
function drawAlmanac(ctx, s) {
  const ph = phaseOf(s), hot = SPOTS[hotSpot(s)];
  const text = `☾ TIDE ALMANAC · ${ph.label}: ${hot.short} ★ HOT (+20%) — ${ph.tide}`;
  ctx.font = "800 15.5px system-ui, sans-serif";
  const tw = Math.min(VIEW.panelX - 24, ctx.measureText(text).width + 30);
  panelBox(ctx, 12, 72, tw, 32, "rgba(8,20,34,0.88)");
  ctx.fillStyle = "#a8ffd8"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  ctx.fillText(text, 27, 89);
  ctx.textBaseline = "alphabetic";
}


// Harbour Orders strip: the three pinned bounties, progress at a glance.
function drawOrders(ctx, s) {
  const y = 110, x0 = 12, w = VIEW.panelX - 24, chipW = (w - 16) / 3;
  ctx.font = "900 12px system-ui, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle";
  s.orders.forEach((o, i) => {
    const x = x0 + i * (chipW + 8);
    panelBox(ctx, x, y, chipW, 30, o.filled ? "rgba(16,52,36,0.92)" : "rgba(24,18,8,0.88)");
    ctx.fillStyle = o.filled ? "#7fe3c3" : "#ffd166";
    const text = `${o.filled ? "✓" : "⚓"} ${orderLabel(o)} · ${o.buyer} +${o.reward}¢ ${Math.min(o.progress, o.need)}/${o.need}`;
    ctx.font = "800 13px system-ui, sans-serif";
    ctx.fillText(text, x + 10, y + 16, chipW - 18);
  });
  ctx.textBaseline = "alphabetic";
}

function drawPrompt(ctx, s) {
  const text = s.messageT > 0 && s.message ? s.message : PROMPTS[s.mode];
  if (!text || s.mode === "title" || s.mode === "end") return;
  ctx.font = "900 23px system-ui, sans-serif";
  const tw = ctx.measureText(text).width + 44;
  const x = (VIEW.panelX - tw) / 2;
  panelBox(ctx, x, 18, tw, 46, s.mode === "bite" ? "rgba(122,45,0,0.94)" : "rgba(8,14,34,0.88)");
  ctx.fillStyle = s.mode === "bite" ? "#ffd166" : "#ffe9b8";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, VIEW.panelX / 2, 42);
  ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
}

function drawPowerMeter(ctx, s) {
  const x = 248, y = VIEW.h - 96, w = 560, h = 30;
  panelBox(ctx, x - 14, y - 40, w + 28, 92, "rgba(8,14,34,0.9)");
  ctx.fillStyle = "#ffe9b8"; ctx.font = "900 19px system-ui, sans-serif"; ctx.textAlign = "center";
  ctx.fillText("CAST POWER — the lit band is your spot", x + w / 2, y - 14);
  ctx.fillStyle = "rgba(255,255,255,0.15)"; roundRect(ctx, x, y, w, h, 9); ctx.fill();
  const spot = SPOTS[s.spot];
  const bx0 = x + ((spot.cast[0] - 0.14) / 0.84) * w, bx1 = x + ((spot.cast[1] - 0.14) / 0.84) * w;
  ctx.fillStyle = "rgba(127,227,195,0.55)";
  ctx.fillRect(bx0, y, bx1 - bx0, h);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#7fe3c3"); g.addColorStop(0.65, "#ffd166"); g.addColorStop(1, "#e23b3b");
  ctx.fillStyle = g;
  roundRect(ctx, x, y, Math.max(10, w * s.power), h, 9); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 18px system-ui, sans-serif";
  ctx.fillText(`${Math.round((0.14 + s.power * 0.84) * 9)} m`, x + w / 2, y + 21);
  ctx.textAlign = "left";
}

function drawTensionMeter(ctx, s) {
  const f = s.fight, cap = tensionCap(s);
  const x = 208, y = VIEW.h - 102, w = 620, h = 34;
  panelBox(ctx, x - 16, y - 52, w + 32, 112, "rgba(8,14,34,0.92)");
  ctx.textAlign = "center";
  ctx.fillStyle = f.surge ? "#ff9d76" : "#ffe9b8";
  ctx.font = "900 22px system-ui, sans-serif";
  ctx.fillText(
    f.surge ? `SURGE ${f.surgeDir < 0 ? "◀◀" : "▶▶"} — release + lean ${f.surgeDir < 0 ? "D (right)" : "A (left)"}!` : "It rests — REEL!",
    x + w / 2, y - 22,
  );
  // tension track with safe zone + snap zone
  ctx.fillStyle = "rgba(255,255,255,0.15)"; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.fillStyle = "rgba(127,227,195,0.4)";
  ctx.fillRect(x + w * 0.25, y, w * 0.45, h);
  ctx.fillStyle = "rgba(226,59,59,0.55)";
  ctx.fillRect(x + w * (cap / (cap + 22)), y, w * (22 / (cap + 22)), h);
  const frac = f.tension / (cap + 22);
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, "#7fe3c3"); g.addColorStop(0.6, "#ffd166"); g.addColorStop(1, "#e23b3b");
  ctx.fillStyle = g;
  roundRect(ctx, x, y, Math.max(12, w * frac), h, 10); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 19px system-ui, sans-serif";
  ctx.fillText(`LINE TENSION ${Math.round(f.tension)}${f.tension > cap ? " — SNAPPING!" : ""}`, x + w / 2, y + 23);
  // distance-to-landing
  ctx.fillStyle = "#9db8ff"; ctx.font = "800 15px system-ui, sans-serif";
  ctx.fillText(`distance to dock ${Math.max(0, f.dist).toFixed(0)} m · fish stamina ${Math.max(0, f.stamina).toFixed(0)}%`, x + w / 2, y + h + 24);
  ctx.textAlign = "left";
}

function drawTitle(ctx, s) {
  ctx.fillStyle = "rgba(4,8,24,0.55)"; ctx.fillRect(0, 0, VIEW.panelX, VIEW.h);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "900 84px Georgia, serif";
  ctx.shadowColor = "rgba(255,170,60,0.65)"; ctx.shadowBlur = 34;
  ctx.fillText("LANTERN TIDE", VIEW.panelX / 2, 168);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#ffe9b8"; ctx.font = "italic 700 27px Georgia, serif";
  ctx.fillText("One night. One lantern. Twenty-seven species in the atlas.", VIEW.panelX / 2, 212);
  const lines = [
    "Read the Tide Almanac: the hot spot rotates by the hour,",
    "and legends feed under the aurora veil. +20% in hot water.",
    "Fill the harbour orders pinned beneath it — named buyers",
    "pay a bonus bounty for exactly the right fish.",
    "Charge the cast into the lit water. Read the bobber:",
    "a nibble is a lie; a TRUE bite pulls it under — strike!",
    "Then the fight: reel while it rests, ease off and lean",
    "against its surges, or the line snaps.",
    `Earn ${GOAL.coins}¢ and land ${GOAL.catches} fish before the casts run out.`,
  ];
  ctx.font = "600 22px system-ui, sans-serif"; ctx.fillStyle = "#e6eeff";
  lines.forEach((l, i) => ctx.fillText(l, VIEW.panelX / 2, 258 + i * 30));
  const pulse = 0.75 + Math.sin(s.t * 4) * 0.25;
  ctx.globalAlpha = pulse;
  ctx.fillStyle = "#ffd166"; ctx.font = "900 30px system-ui, sans-serif";
  ctx.fillText("CLICK or press SPACE to cast off", VIEW.panelX / 2, 512);
  ctx.globalAlpha = 1;
  ctx.textAlign = "left";
}

function drawCatchCard(ctx, s) {
  const e = s.caught;
  const w = 520, h = 330, x = (VIEW.panelX - w) / 2, y = 128;
  panelBox(ctx, x, y, w, h, "rgba(10,18,44,0.96)");
  ctx.strokeStyle = e.rarity === "Legendary" ? "#ffd166" : "rgba(255,210,130,0.5)";
  ctx.lineWidth = 3; roundRect(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.textAlign = "center";
  ctx.fillStyle = "#7fe3c3"; ctx.font = "900 21px system-ui, sans-serif";
  ctx.fillText(e.isNew ? `★ NEW SPECIES — ATLAS ${e.atlasCount}/27 ★` : `CAUGHT!  FISH #${s.log.length} IN THE CREEL`, x + w / 2, y + 42);
  drawFish(ctx, e.sp, x + w / 2, y + 138, 330, 1, s.t, {});
  ctx.fillStyle = "#fff"; ctx.font = "900 40px Georgia, serif";
  ctx.fillText(e.name, x + w / 2, y + 238);
  ctx.fillStyle = "#ffd166"; ctx.font = "900 25px system-ui, sans-serif";
  ctx.fillText(`${e.kg.toFixed(2)} kg · ${e.rarity} · +${e.coins}¢`, x + w / 2, y + 276);
  ctx.fillStyle = "#9db8ff"; ctx.font = "700 17px system-ui, sans-serif";
  ctx.fillText(e.orderBonus ? `⚓ ORDER FILLED — ${e.orderFilled}: +${e.orderBonus}¢ bounty · night's worth ${s.earned}¢` : e.tideBonus ? `${e.spot} at ${e.time} · ★ tide-hot bonus +${e.tideBonus}¢ · night's worth ${s.earned}¢` : `${e.spot} at ${e.time} · night's worth ${s.earned}¢`, x + w / 2, y + 306);
  ctx.textAlign = "left";
}

function drawEndOfNight(ctx, s) {
  ctx.fillStyle = "rgba(4,8,24,0.68)"; ctx.fillRect(0, 0, VIEW.panelX, VIEW.h);
  const { grade, title } = gradeOf(s);
  const w = 600, h = 500, x = (VIEW.panelX - w) / 2, y = 78;
  panelBox(ctx, x, y, w, h, "rgba(10,18,44,0.97)");
  ctx.textAlign = "center";
  ctx.fillStyle = "#9db8ff"; ctx.font = "900 20px system-ui, sans-serif";
  ctx.fillText("THE LANTERN BURNS LOW — NIGHT'S LEDGER", x + w / 2, y + 44);
  ctx.fillStyle = "#ffd166"; ctx.font = "900 110px Georgia, serif";
  ctx.fillText(grade, x + w / 2, y + 158);
  ctx.fillStyle = "#ffe9b8"; ctx.font = "italic 800 30px Georgia, serif";
  ctx.fillText(title, x + w / 2, y + 202);
  const rows = [
    [`Fish landed`, `${s.log.length}`],
    [`Coins earned`, `${s.earned}¢  (goal ${GOAL.coins}¢)`],
    [`Best fish`, s.best ? `${s.best.name} · ${s.best.kg.toFixed(2)} kg` : "—"],
    [`Escaped / snapped`, `${s.escaped} / ${s.snapped}`],
    [`Species in the log`, `${new Set(s.log.map((e) => e.name)).size} of 27`],
    [`Harbour orders filled`, `${s.ordersFilled} of 3 (+${s.orderBonus}¢)`],
  ];
  ctx.font = "700 22px system-ui, sans-serif";
  rows.forEach(([k, v], i) => {
    const yy = y + 240 + i * 33;
    ctx.textAlign = "left"; ctx.fillStyle = "#9db8ff"; ctx.fillText(k, x + 70, yy);
    ctx.textAlign = "right"; ctx.fillStyle = "#fff"; ctx.fillText(v, x + w - 70, yy);
  });
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "900 26px system-ui, sans-serif";
  ctx.fillText("Press R or click — fish another night", x + w / 2, y + h - 26);
  ctx.textAlign = "left";
}

function drawPaused(ctx) {
  ctx.fillStyle = "rgba(4,8,24,0.6)"; ctx.fillRect(0, 0, VIEW.panelX, VIEW.h);
  ctx.fillStyle = "#ffe9b8"; ctx.font = "900 54px Georgia, serif"; ctx.textAlign = "center";
  ctx.fillText("PAUSED", VIEW.panelX / 2, 340);
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.fillText("P to resume", VIEW.panelX / 2, 384);
  ctx.textAlign = "left";
}
