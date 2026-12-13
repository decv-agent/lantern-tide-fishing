// Fish portraiture: every species is drawn from its own colours and pattern,
// so a Moon Koi never looks like a Dock Pike, even as a shadow.

export function drawFish(ctx, sp, x, y, len, dir = 1, t = 0, opts = {}) {
  const h = len * (sp.id === "eel" ? 0.16 : sp.id === "leviathan" ? 0.34 : 0.3);
  const wig = Math.sin(t * 7 + (opts.phase || 0)) * len * 0.045;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  if (opts.angle) ctx.rotate(opts.angle);
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;
  const shadow = opts.shadow;
  const body = shadow ? "rgba(6,24,40,0.55)" : sp.body;
  const belly = shadow ? "rgba(6,24,40,0.35)" : sp.belly;
  const fin = shadow ? "rgba(6,24,40,0.5)" : sp.fin;

  // tail
  ctx.fillStyle = fin;
  ctx.beginPath();
  ctx.moveTo(-len * 0.42, 0);
  ctx.quadraticCurveTo(-len * 0.66, -h * 0.85 + wig, -len * 0.62, -h * 0.1 + wig);
  ctx.quadraticCurveTo(-len * 0.7, wig, -len * 0.62, h * 0.55 + wig);
  ctx.quadraticCurveTo(-len * 0.58, h * 0.2, -len * 0.42, 0);
  ctx.fill();
  // dorsal fin
  ctx.beginPath();
  ctx.moveTo(-len * 0.18, -h * 0.42);
  ctx.quadraticCurveTo(len * 0.02, -h * 0.95, len * 0.2, -h * 0.4);
  ctx.quadraticCurveTo(0, -h * 0.28, -len * 0.18, -h * 0.42);
  ctx.fill();
  // body
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  g.addColorStop(0, body); g.addColorStop(0.62, body); g.addColorStop(1, belly);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.3, -h * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.08, len * 0.5, h * 0.08);
  ctx.quadraticCurveTo(len * 0.34, h * 0.44, -len * 0.05, h * 0.5);
  ctx.quadraticCurveTo(-len * 0.34, h * 0.42, -len * 0.46, 0);
  ctx.fill();
  if (!shadow) drawPattern(ctx, sp, len, h, t);
  // pectoral fin
  ctx.fillStyle = fin;
  ctx.save();
  ctx.translate(len * 0.16, h * 0.18);
  ctx.rotate(0.7 + Math.sin(t * 9) * 0.25);
  ctx.beginPath();
  ctx.ellipse(0, h * 0.22, len * 0.055, h * 0.34, 0, 0, 6.29);
  ctx.fill();
  ctx.restore();
  // gill + eye + mouth
  if (!shadow) {
    ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = Math.max(1.4, len * 0.012);
    ctx.beginPath(); ctx.arc(len * 0.28, 0, h * 0.36, -1.1, 1.1); ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(len * 0.38, -h * 0.12, len * 0.045, 0, 6.29); ctx.fill();
    ctx.fillStyle = "#10131f";
    ctx.beginPath(); ctx.arc(len * 0.395, -h * 0.12, len * 0.026, 0, 6.29); ctx.fill();
    ctx.strokeStyle = "rgba(0,0,0,0.4)";
    ctx.beginPath(); ctx.arc(len * 0.47, h * 0.1, len * 0.045, 2.6, 4.4); ctx.stroke();
  }
  ctx.restore();
}

function drawPattern(ctx, sp, len, h, t) {
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-len * 0.46, 0);
  ctx.quadraticCurveTo(-len * 0.1, -h * 0.62, len * 0.3, -h * 0.34);
  ctx.quadraticCurveTo(len * 0.52, -h * 0.08, len * 0.5, h * 0.08);
  ctx.quadraticCurveTo(len * 0.34, h * 0.44, -len * 0.05, h * 0.5);
  ctx.quadraticCurveTo(-len * 0.34, h * 0.42, -len * 0.46, 0);
  ctx.clip();
  if (sp.pattern === "bars") {
    ctx.fillStyle = "rgba(90,35,10,0.55)";
    for (let i = 0; i < 5; i++) ctx.fillRect(-len * 0.34 + i * len * 0.15, -h / 2, len * 0.06, h);
  } else if (sp.pattern === "stripe") {
    ctx.fillStyle = "rgba(70,130,170,0.8)";
    ctx.fillRect(-len / 2, -h * 0.08, len, h * 0.16);
  } else if (sp.pattern === "spots") {
    ctx.fillStyle = "rgba(40,30,40,0.5)";
    const pts = [[-0.3, -0.15], [-0.12, 0.12], [0.02, -0.22], [0.14, 0.05], [-0.22, 0.25], [0.24, -0.18], [-0.38, 0.08]];
    for (const [px, py] of pts) { ctx.beginPath(); ctx.arc(px * len, py * h * 1.6, len * 0.032, 0, 6.29); ctx.fill(); }
  } else if (sp.pattern === "chevrons") {
    ctx.strokeStyle = "rgba(230,235,190,0.75)"; ctx.lineWidth = len * 0.02;
    for (let i = 0; i < 6; i++) {
      const x = -len * 0.38 + i * len * 0.13;
      ctx.beginPath(); ctx.moveTo(x, -h * 0.3); ctx.lineTo(x + len * 0.05, 0); ctx.lineTo(x, h * 0.3); ctx.stroke();
    }
  } else if (sp.pattern === "whiskers") {
    ctx.strokeStyle = "#e8eaff"; ctx.lineWidth = Math.max(1.6, len * 0.014);
    for (const dy of [-0.05, 0.14]) {
      ctx.beginPath(); ctx.moveTo(len * 0.48, dy * h);
      ctx.quadraticCurveTo(len * 0.66, dy * h - h * 0.2, len * 0.78, dy * h + Math.sin(t * 3) * 3); ctx.stroke();
    }
  } else if (sp.pattern === "glowline") {
    ctx.strokeStyle = `rgba(140,255,240,${0.75 + Math.sin(t * 5) * 0.25})`;
    ctx.lineWidth = len * 0.03; ctx.shadowColor = "#7ffce8"; ctx.shadowBlur = 14;
    ctx.beginPath(); ctx.moveTo(-len * 0.44, 0); ctx.quadraticCurveTo(0, -h * 0.2, len * 0.46, 0); ctx.stroke();
  } else if (sp.pattern === "koi") {
    ctx.fillStyle = "#d94f3d";
    const blobs = [[-0.28, -0.1, 0.13], [0.02, 0.14, 0.16], [0.3, -0.16, 0.1], [-0.05, -0.28, 0.09]];
    for (const [px, py, r] of blobs) { ctx.beginPath(); ctx.ellipse(px * len, py * h * 1.5, r * len, r * len * 0.62, 0.4, 0, 6.29); ctx.fill(); }
    ctx.fillStyle = "#2b2b3a";
    ctx.beginPath(); ctx.ellipse(len * 0.16, h * 0.22, len * 0.07, len * 0.045, -0.3, 0, 6.29); ctx.fill();
  } else if (sp.pattern === "lanternjaw") {
    ctx.fillStyle = "rgba(160,210,240,0.5)";
    for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(-len * 0.36 + i * len * 0.12, h * 0.3, len * 0.022, 0, 6.29); ctx.fill(); }
    // the lantern lure
    ctx.strokeStyle = "#cfe8ff"; ctx.lineWidth = Math.max(1.6, len * 0.012);
    ctx.beginPath(); ctx.moveTo(len * 0.3, -h * 0.42);
    ctx.quadraticCurveTo(len * 0.55, -h * 0.95, len * 0.72, -h * 0.55); ctx.stroke();
    const glow = ctx.createRadialGradient(len * 0.72, -h * 0.5, 0, len * 0.72, -h * 0.5, len * 0.16);
    glow.addColorStop(0, "rgba(255,230,160,0.95)"); glow.addColorStop(1, "rgba(255,230,160,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(len * 0.72, -h * 0.5, len * 0.16, 0, 6.29); ctx.fill();
  }
  ctx.restore();
}
