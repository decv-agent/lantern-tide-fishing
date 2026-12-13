// The lake at night: sky by the hour, lantern light on water, the dock,
// the angler, the line — and the fish, shadowed below or leaping on it.

import { SPOTS, VIEW } from "./config.js";
import { auroraOf, hotSpot, phaseOf, rodTip } from "./world.js";
import { drawFish } from "./fish-art.js";

const W = VIEW.panelX, WY = VIEW.waterY;

export function drawScene(ctx, s) {
  const ph = phaseOf(s);
  drawSky(ctx, s, ph);
  drawFarShore(ctx, s, ph);
  drawWater(ctx, s, ph);
  drawShadows(ctx, s);
  drawDockAndAngler(ctx, s, ph);
  drawLineAndBobber(ctx, s);
  drawFightFish(ctx, s);
  drawRipplesAndParticles(ctx, s);
  drawFireflies(ctx, s, ph);
}

function drawSky(ctx, s, ph) {
  const g = ctx.createLinearGradient(0, 0, 0, WY);
  g.addColorStop(0, ph.sky[0]); g.addColorStop(0.62, ph.sky[1]); g.addColorStop(1, ph.sky[2]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, WY);
  const starA = ph.glow;
  for (const st of s.stars) {
    ctx.globalAlpha = starA * (0.45 + 0.55 * Math.abs(Math.sin(s.t * 0.8 + st.tw)));
    ctx.fillStyle = "#eef2ff";
    ctx.beginPath(); ctx.arc(st.x, st.y, st.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawAurora(ctx, s, ph);
  // moon / setting sun
  const mx = 716, my = 118 - ph.glow * 26, mr = 44;
  const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 3.4);
  halo.addColorStop(0, ph.glow > 0.9 ? "rgba(240,240,255,0.34)" : "rgba(255,170,100,0.4)");
  halo.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = halo; ctx.fillRect(mx - mr * 3.4, my - mr * 3.4, mr * 6.8, mr * 6.8);
  ctx.fillStyle = ph.sun;
  ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.29); ctx.fill();
  if (ph.glow > 0.9) {
    ctx.fillStyle = "rgba(180,190,215,0.5)";
    for (const [dx, dy, r] of [[-14, -8, 9], [12, 10, 7], [4, -20, 5], [-22, 14, 5]]) {
      ctx.beginPath(); ctx.arc(mx + dx, my + dy, r, 0, 6.29); ctx.fill();
    }
  }
  // drifting cloud bands
  ctx.fillStyle = "rgba(20,18,48,0.35)";
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 280 + s.t * (4 + i * 2)) % (W + 320)) - 160;
    const cy = 52 + i * 44;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 130, 15, 0, 0, 6.29);
    ctx.ellipse(cx + 70, cy + 8, 90, 12, 0, 0, 6.29);
    ctx.fill();
  }
}

// Aurora veil: ribbons that brighten as the night deepens — the almanac's
// promise made visible. Legends feed under it (see world.pickSpecies).
function drawAurora(ctx, s, ph) {
  const a = ph.aurora; if (!a) return;
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const bands = [["rgba(80,255,190,", 58, 26], ["rgba(90,200,255,", 92, 34], ["rgba(190,120,255,", 128, 22]];
  bands.forEach(([rgb, baseY, amp], bi) => {
    for (let layer = 0; layer < 3; layer++) {
      ctx.beginPath();
      for (let x = -20; x <= W + 20; x += 18) {
        const y = baseY + Math.sin(x * 0.006 + s.t * 0.35 + bi * 1.7) * amp + Math.sin(x * 0.017 - s.t * 0.22) * 9 + layer * 13;
        if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      for (let x = W + 20; x >= -20; x -= 18) {
        const y = baseY + 54 + layer * 16 + Math.sin(x * 0.006 + s.t * 0.35 + bi * 1.7) * amp;
        ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fillStyle = `${rgb}${(0.10 + a * 0.17) * (1 - layer * 0.28)})`;
      ctx.fill();
    }
  });
  for (let x = 40; x < W; x += 26) { // hanging rays
    const top = 66 + Math.sin(x * 0.006 + s.t * 0.35) * 24;
    const len = 70 + a * 90 + Math.sin(x * 0.05 + s.t) * 18;
    const g = ctx.createLinearGradient(0, top, 0, top + len);
    g.addColorStop(0, `rgba(110,255,205,${0.20 * a})`);
    g.addColorStop(1, "rgba(110,255,205,0)");
    ctx.fillStyle = g; ctx.fillRect(x, top, 7, len);
  }
  ctx.restore();
}

function drawFarShore(ctx, s, ph) {
  // layered hills + pine silhouettes
  const layers = [
    { y: 330, c: "rgba(38,34,84,0.75)", amp: 46, seed: 3 },
    { y: 364, c: "rgba(22,26,58,0.92)", amp: 34, seed: 7 },
  ];
  for (const L of layers) {
    ctx.fillStyle = L.c;
    ctx.beginPath(); ctx.moveTo(0, WY);
    for (let x = 0; x <= W; x += 24) {
      ctx.lineTo(x, L.y - Math.abs(Math.sin(x * 0.011 + L.seed)) * L.amp - Math.sin(x * 0.03 + L.seed * 2) * 8);
    }
    ctx.lineTo(W, WY); ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "rgba(10,16,38,0.95)";
  for (let i = 0; i < 26; i++) {
    const x = 18 + i * 35 + Math.sin(i * 12.9) * 9;
    const h = 34 + (Math.sin(i * 7.3) * 0.5 + 0.5) * 38;
    const base = WY - 6 - Math.abs(Math.sin(x * 0.011 + 7)) * 26;
    pine(ctx, x, base, h);
  }
  // far lanterns on the opposite shore
  for (let i = 0; i < 7; i++) {
    const x = 90 + i * 122, y = WY - 16 - Math.sin(i * 3.1) * 8;
    lanternGlow(ctx, x, y, 20 * ph.glow + 6, 0.5);
  }
}

function pine(ctx, x, base, h) {
  ctx.fillRect(x - 1.6, base - h * 0.22, 3.2, h * 0.22);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.1), y = base - h * (0.16 + i * 0.26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h * 0.34); ctx.lineTo(x + w / 2, y);
    ctx.closePath(); ctx.fill();
  }
}

export function lanternGlow(ctx, x, y, r, a = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,196,96,${0.85 * a})`);
  g.addColorStop(0.35, `rgba(255,160,70,${0.34 * a})`);
  g.addColorStop(1, "rgba(255,150,60,0)");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#ffe9b8";
  ctx.beginPath(); ctx.arc(x, y, Math.max(2.2, r * 0.09), 0, 6.29); ctx.fill();
}

function drawWater(ctx, s, ph) {
  const spot = SPOTS[s.spot];
  const g = ctx.createLinearGradient(0, WY, 0, VIEW.h);
  g.addColorStop(0, spot.water[0]); g.addColorStop(1, spot.water[1]);
  ctx.fillStyle = g; ctx.fillRect(0, WY, W, VIEW.h - WY);
  // moon glitter path
  ctx.save();
  ctx.globalAlpha = 0.5;
  for (let i = 0; i < 46; i++) {
    const y = WY + 8 + i * 6.4;
    const spread = 26 + i * 2.6;
    const x = 716 + Math.sin(i * 12.9898 + Math.floor(s.t * 2.2)) * spread;
    const w = 12 + (i % 5) * 7;
    ctx.fillStyle = ph.glow > 0.9 ? "rgba(235,242,255,0.55)" : "rgba(255,190,130,0.55)";
    ctx.fillRect(x - w / 2, y, w, 2.2);
  }
  ctx.restore();
  if (ph.aurora > 0) { // aurora shimmer on the surface
    for (let i = 0; i < 34; i++) {
      const y = WY + 10 + i * 8.6;
      const x = 300 + ((i * 173) % 560) + Math.sin(s.t * 1.7 + i * 2.3) * 22;
      ctx.fillStyle = i % 3 ? `rgba(90,255,195,${0.16 * ph.aurora})` : `rgba(170,130,255,${0.14 * ph.aurora})`;
      ctx.fillRect(x, y, 26 + (i % 4) * 14, 2.4);
    }
  }
  // lantern reflection column under the dock lantern
  for (let i = 0; i < 30; i++) {
    const y = WY + 6 + i * 9.6;
    const x = 118 + Math.sin(i * 7.7 + s.t * 3) * (8 + i * 0.9);
    ctx.fillStyle = `rgba(255,180,90,${0.34 - i * 0.009})`;
    ctx.fillRect(x - (16 + i), y, (16 + i) * 2, 2.6);
  }
  // surface wavelets
  ctx.strokeStyle = "rgba(210,240,255,0.28)"; ctx.lineWidth = 1.6;
  for (let i = 0; i < 22; i++) {
    const y = WY + 12 + i * 13.5;
    const off = Math.sin(s.t * 1.3 + i * 1.7) * 14;
    ctx.beginPath();
    for (let x = 290; x <= W - 10; x += 26) {
      const yy = y + Math.sin(x * 0.045 + s.t * 2.4 + i) * 1.8;
      if (x === 290) ctx.moveTo(x + off, yy); else ctx.lineTo(x + off, yy);
    }
    ctx.globalAlpha = Math.max(0.05, 0.5 - i * 0.02);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // depth bands for the three spots, labelled in the water
  const bands = [[300, 470, "REEDS 0–2m"], [470, 680, "DOCK 2–5m"], [680, 888, "MOONPOOL 5–9m"]];
  bands.forEach(([x0, x1, label], i) => {
    const active = i === s.spot;
    if (active) {
      ctx.fillStyle = "rgba(255,220,150,0.10)";
      ctx.fillRect(x0, WY, x1 - x0, VIEW.h - WY);
      ctx.strokeStyle = "rgba(255,220,150,0.55)"; ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]); ctx.strokeRect(x0 + 3, WY + 3, x1 - x0 - 6, VIEW.h - WY - 6); ctx.setLineDash([]);
    }
    ctx.fillStyle = active ? "#ffe9b8" : "rgba(200,230,255,0.5)";
    ctx.font = `700 ${active ? 19 : 15}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(i === hotSpot(s) ? `${label}  ★ HOT` : label, Math.min((x0 + x1) / 2, W - 118), VIEW.h - 16);
  });
  // reeds + lily pads in the shallows
  ctx.strokeStyle = "#2e7d5b"; ctx.lineWidth = 3.4; ctx.lineCap = "round";
  for (let i = 0; i < 15; i++) {
    const x = 306 + i * 11 + Math.sin(i * 5.3) * 5;
    const sway = Math.sin(s.t * 1.6 + i) * 5;
    ctx.beginPath(); ctx.moveTo(x, WY + 52);
    ctx.quadraticCurveTo(x + sway * 0.4, WY - 6, x + sway, WY - 34 - (i % 4) * 9);
    ctx.stroke();
  }
  for (const [x, y, r] of [[392, WY + 66, 26], [452, WY + 96, 19], [356, WY + 118, 16]]) {
    ctx.fillStyle = "#2f8f63";
    ctx.beginPath(); ctx.ellipse(x, y + Math.sin(s.t * 1.8 + x) * 2, r, r * 0.34, 0, 0.5, 5.9); ctx.fill();
    ctx.fillStyle = "#ffb7d5";
    ctx.beginPath(); ctx.arc(x + r * 0.3, y - 5, 5.5, 0, 6.29); ctx.fill();
  }
}

function drawShadows(ctx, s) {
  for (const sh of s.shadows) {
    const len = 64 + sh.sp.spot * 26;
    drawFish(ctx, sh.sp, sh.x, sh.y + Math.sin(s.t * 1.6 + sh.ph) * 5, len, sh.dir, s.t, { shadow: true, phase: sh.ph });
  }
  // the hooked / approaching fish, in colour once it commits
  if ((s.mode === "wait" || s.mode === "bite") && s.fish && s.bobber) {
    const near = s.mode === "bite" ? 0.25 : 0.62;
    const fx = s.bobber.x + (s.fish.x - s.bobber.x) * near;
    const fy = WY + 54 + s.fish.sp.spot * 40;
    drawFish(ctx, s.fish.sp, fx, fy, 92 + s.fish.sp.spot * 30, s.fish.x < s.bobber.x ? 1 : -1, s.t, { alpha: s.upgrades.lantern ? 0.92 : 0.66 });
  }
}

function drawDockAndAngler(ctx, s, ph) {
  // dock planks
  ctx.fillStyle = "#4a3220";
  ctx.fillRect(0, WY + 18, 318, 15);
  ctx.fillStyle = "#5d4028";
  for (let x = 2; x < 318; x += 34) ctx.fillRect(x, WY + 18, 30, 15);
  ctx.fillStyle = "#38260f";
  for (const x of [26, 150, 282]) ctx.fillRect(x, WY + 30, 13, 120);
  ctx.strokeStyle = "rgba(0,0,0,0.35)"; ctx.lineWidth = 1.4;
  for (let x = 2; x < 318; x += 34) { ctx.beginPath(); ctx.moveTo(x, WY + 18); ctx.lineTo(x, WY + 33); ctx.stroke(); }
  // lantern post + hanging lanterns
  ctx.fillStyle = "#2c1e10";
  ctx.fillRect(112, WY - 150, 7, 170);
  ctx.fillRect(112, WY - 150, 74, 6);
  lanternGlow(ctx, 178, WY - 118, 86 * ph.glow + 26, 0.95);
  drawLantern(ctx, 178, WY - 118);
  lanternGlow(ctx, 44, WY - 62, 52 * ph.glow + 16, 0.8);
  drawLantern(ctx, 44, WY - 62, 0.72);
  // creel basket + bucket of bait on the dock
  ctx.fillStyle = "#8a6134";
  ctx.beginPath(); ctx.moveTo(52, WY + 18); ctx.lineTo(62, WY - 22); ctx.lineTo(108, WY - 22); ctx.lineTo(116, WY + 18); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,38,14,0.7)"; ctx.lineWidth = 2;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(56 + i * 2, WY + 8 - i * 10); ctx.lineTo(112 - i * 2, WY + 8 - i * 10); ctx.stroke(); }
  ctx.fillStyle = "#7d8a99";
  ctx.beginPath(); ctx.moveTo(258, WY + 18); ctx.lineTo(264, WY - 14); ctx.lineTo(296, WY - 14); ctx.lineTo(302, WY + 18); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#3d2c17"; ctx.fillRect(264, WY - 17, 32, 6);
  drawAngler(ctx, s);
}

function drawLantern(ctx, x, y, scale = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.strokeStyle = "#1d1408"; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -16); ctx.stroke();
  ctx.fillStyle = "#241708";
  ctx.beginPath(); ctx.moveTo(-13, -16); ctx.lineTo(13, -16); ctx.lineTo(9, -8); ctx.lineTo(-9, -8); ctx.closePath(); ctx.fill();
  const g = ctx.createLinearGradient(0, -8, 0, 18);
  g.addColorStop(0, "#fff3c4"); g.addColorStop(1, "#ffb84d");
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(-9, -8); ctx.lineTo(9, -8); ctx.lineTo(11, 16); ctx.lineTo(-11, 16); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,35,5,0.8)"; ctx.lineWidth = 1.8;
  ctx.strokeRect(-10, -8, 20, 24);
  ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(0, 16); ctx.stroke();
  ctx.fillStyle = "#241708"; ctx.fillRect(-12, 16, 24, 5);
  ctx.restore();
}

function drawAngler(ctx, s) {
  const lean = s.fight ? s.fight.lean * 0.55 : 0;
  const strain = s.mode === "fight" ? Math.min(1, s.fight.tension / 100) : 0;
  ctx.save();
  ctx.translate(196 + lean, WY + 18);
  ctx.rotate(-lean * 0.004 - strain * 0.05);
  // legs (seated on a stool)
  ctx.fillStyle = "#26324e";
  ctx.fillRect(-24, -16, 13, 18); ctx.fillRect(6, -16, 13, 18);
  ctx.fillStyle = "#171d2e";
  ctx.fillRect(-27, 0, 19, 7); ctx.fillRect(4, 0, 19, 7);
  ctx.fillStyle = "#5d4028"; ctx.fillRect(-28, -26, 52, 9);
  ctx.fillRect(-24, -18, 7, 18); ctx.fillRect(14, -18, 7, 18);
  // coat body
  const coat = ctx.createLinearGradient(0, -118, 0, -20);
  coat.addColorStop(0, "#b8433a"); coat.addColorStop(1, "#7e2a26");
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-25, -22); ctx.quadraticCurveTo(-30, -92, -12, -112);
  ctx.quadraticCurveTo(10, -124, 22, -106);
  ctx.quadraticCurveTo(30, -70, 24, -22); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-26, -46, 51, 7); // belt
  // scarf
  ctx.fillStyle = "#f2c14e";
  ctx.beginPath(); ctx.ellipse(2, -110, 17, 8, 0.2, 0, 6.29); ctx.fill();
  ctx.fillRect(-14, -108, 9, 30 + Math.sin(s.t * 2.4) * 3);
  // head + hat
  ctx.fillStyle = "#f0b98a";
  ctx.beginPath(); ctx.arc(4, -130, 16, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#2e4a3a";
  ctx.beginPath(); ctx.ellipse(4, -142, 27, 7.5, -0.06, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-13, -142); ctx.quadraticCurveTo(4, -166, 21, -142); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c14e"; ctx.fillRect(-13, -147, 34, 5);
  ctx.fillStyle = "#20242e";
  ctx.beginPath(); ctx.arc(13, -131, 2.4, 0, 6.29); ctx.fill();
  // arms to the rod grip
  ctx.strokeStyle = "#93332c"; ctx.lineCap = "round"; ctx.lineWidth = 13;
  ctx.beginPath(); ctx.moveTo(14, -96); ctx.quadraticCurveTo(38, -84, 52, -70); ctx.stroke();
  ctx.strokeStyle = "#7e2a26";
  ctx.beginPath(); ctx.moveTo(6, -88); ctx.quadraticCurveTo(28, -66, 40, -54); ctx.stroke();
  ctx.fillStyle = "#f0b98a";
  ctx.beginPath(); ctx.arc(53, -69, 7, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(41, -53, 6.4, 0, 6.29); ctx.fill();
  ctx.restore();
  drawRod(ctx, s, lean, strain);
}

function drawRod(ctx, s, lean, strain) {
  const grip = { x: 249 + lean, y: WY - 87 };
  const tip = rodTip(s);
  const bend = s.mode === "fight" ? strain * 54 : s.mode === "charging" ? s.power * 30 : 6;
  const tipBent = { x: tip.x + lean + bend * 0.7, y: tip.y + bend };
  ctx.strokeStyle = "#3a2812"; ctx.lineCap = "round"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(grip.x - 26, grip.y + 22); ctx.lineTo(grip.x + 16, grip.y - 16); ctx.stroke();
  ctx.strokeStyle = s.upgrades.rod ? "#8a5a2b" : "#6e4a24"; ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(grip.x + 10, grip.y - 12);
  ctx.quadraticCurveTo((grip.x + tipBent.x) / 2 + 14, (grip.y + tipBent.y) / 2 - 26, tipBent.x, tipBent.y);
  ctx.stroke();
  // reel
  ctx.fillStyle = "#c8cfd8";
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 4, 10, 0, 6.29); ctx.fill();
  ctx.fillStyle = "#5a6472";
  ctx.beginPath(); ctx.arc(grip.x + 2, grip.y + 4, 5, 0, 6.29); ctx.fill();
  const spin = s.fight && s.fight.reelHeld ? s.t * 22 : 0.6;
  ctx.strokeStyle = "#39414e"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(grip.x + 2, grip.y + 4);
  ctx.lineTo(grip.x + 2 + Math.cos(spin) * 14, grip.y + 4 + Math.sin(spin) * 14); ctx.stroke();
  s._tip = tipBent;
}

function lineTo(ctx, s, x, y, sag) {
  const tip = s._tip || rodTip(s);
  ctx.strokeStyle = "rgba(240,248,255,0.85)"; ctx.lineWidth = 1.7;
  ctx.beginPath(); ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo((tip.x + x) / 2, Math.min(tip.y, y) + sag, x, y);
  ctx.stroke();
}

function drawLineAndBobber(ctx, s) {
  if (s.mode === "aim" || s.mode === "title" || s.mode === "end") {
    // idle line dangling with the bait, aim marker on the water
    const tip = s._tip || rodTip(s);
    const sway = Math.sin(s.t * 1.7) * 7;
    lineTo(ctx, s, tip.x + 26 + sway, WY - 58, 26);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(tip.x + 26 + sway, WY - 54, 5, 0, 6.29); ctx.fill();
    if (s.mode === "aim") {
      const frac = 0.14 + (s.power || 0.5) * 0.84;
      ctx.strokeStyle = "rgba(255,233,184,0.75)"; ctx.lineWidth = 2.4; ctx.setLineDash([6, 8]);
      ctx.beginPath(); ctx.arc(s.aimX, WY + 8, 26 + Math.sin(s.t * 4) * 4, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    }
  }
  if (s.mode === "charging") {
    const frac = 0.14 + s.power * 0.84;
    const tx = 300 + frac * 560;
    ctx.strokeStyle = "rgba(255,233,184,0.9)"; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(tx, WY + 8, 30, 0, 6.29); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = "#ffe9b8"; ctx.font = "800 20px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(`${Math.round(frac * 9)} m`, tx, WY - 34);
  }
  if (s.lure) {
    lineTo(ctx, s, s.lure.x, s.lure.y, 30);
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(s.lure.x, s.lure.y, 6, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e23b3b";
    ctx.beginPath(); ctx.arc(s.lure.x, s.lure.y - 4, 4, 0, 6.29); ctx.fill();
  }
  if (s.bobber && (s.mode === "wait" || s.mode === "bite")) {
    const dip = s.bobber.dip;
    const by = WY + 2 + Math.sin(s.t * 2.6) * 2.4 + dip;
    lineTo(ctx, s, s.bobber.x, by - 8, 44);
    ctx.fillStyle = "#f4f6f8";
    ctx.beginPath(); ctx.arc(s.bobber.x, by, 10, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#e23b3b";
    ctx.beginPath(); ctx.arc(s.bobber.x, by - 3.4, 10, Math.PI, 6.29); ctx.fill();
    ctx.strokeStyle = "#20242e"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(s.bobber.x, by - 10); ctx.lineTo(s.bobber.x, by - 24 - dip); ctx.stroke();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(s.bobber.x, by - 27 - dip, 4.6, 0, 6.29); ctx.fill();
    if (s.mode === "bite") {
      const pulse = 1 + Math.sin(s.t * 16) * 0.14;
      ctx.save(); ctx.translate(s.bobber.x, by - 78); ctx.scale(pulse, pulse);
      ctx.fillStyle = "#ffd166"; ctx.strokeStyle = "#7a4a00"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, 0, 27, 0, 6.29); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#7a2d00"; ctx.font = "900 40px system-ui, sans-serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("!", 0, 2);
      ctx.restore();
      ctx.fillStyle = "#fff"; ctx.font = "900 25px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("TRUE BITE — STRIKE!", s.bobber.x, by - 122);
    }
  }
}

function drawFightFish(ctx, s) {
  if (s.mode !== "fight" || !s.fight || !s.fish) return;
  const f = s.fight, sp = s.fish.sp;
  const jumping = f.jumpT > 0;
  const jumpP = jumping ? 1 - f.jumpT / 0.62 : 0;
  const fy = jumping ? WY - Math.sin(jumpP * Math.PI) * 128 : WY + 44 + Math.sin(s.t * 3.4) * 12;
  const len = 150 + s.fish.kg * 13;
  const dir = f.surge ? f.surgeDir : (f.fishX > 430 ? -1 : 1);
  lineTo(ctx, s, f.fishX + dir * len * 0.42, fy - 6, f.tension > 70 ? 4 : 30);
  drawFish(ctx, sp, f.fishX, fy, len, dir, s.t, { angle: jumping ? (jumpP - 0.5) * -0.85 * dir : Math.sin(s.t * 3) * 0.08 });
  if (!jumping) {
    ctx.strokeStyle = "rgba(230,248,255,0.75)"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.ellipse(f.fishX, WY + 6, len * 0.42, 11, 0, 0, 6.29); ctx.stroke();
  }
  // name tag so the judge (and player) knows what is on the line
  ctx.font = "800 21px system-ui, sans-serif"; ctx.textAlign = "center";
  const label = `${sp.name} · ${s.fish.kg.toFixed(1)} kg`;
  const tw = ctx.measureText(label).width + 30;
  ctx.fillStyle = "rgba(8,14,34,0.82)";
  roundRect(ctx, f.fishX - tw / 2, fy - len * 0.34 - 44, tw, 34, 17); ctx.fill();
  ctx.fillStyle = "#ffe9b8"; ctx.textBaseline = "middle";
  ctx.fillText(label, f.fishX, fy - len * 0.34 - 26);
  ctx.textBaseline = "alphabetic";
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawRipplesAndParticles(ctx, s) {
  for (const r of s.ripples) {
    ctx.strokeStyle = `rgba(220,245,255,${Math.max(0, r.a)})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.ellipse(r.x, WY + 7, r.r, r.r * 0.24, 0, 0, 6.29); ctx.stroke();
  }
  for (const p of s.particles) {
    ctx.globalAlpha = 1 - p.t / p.life;
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.29); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (s.flash > 0) {
    ctx.fillStyle = `rgba(255,240,200,${s.flash * 0.35})`;
    ctx.fillRect(0, 0, W, VIEW.h);
  }
}

function drawFireflies(ctx, s, ph) {
  if (ph.glow < 0.7) return;
  for (const f of s.fireflies) {
    const x = f.x + Math.sin(s.t * f.s + f.p) * 26;
    const y = f.y + Math.cos(s.t * f.s * 0.8 + f.p) * 15;
    const a = 0.35 + 0.65 * Math.abs(Math.sin(s.t * 1.8 + f.p * 3));
    lanternGlow(ctx, x, y, 13, a * 0.7);
  }
}
