// Keyboard + mouse: hold to charge and reel, strike on the bite, lean with
// A/D, choose spot and bait, click the ledger panel.

import { SPOTS } from "./config.js";
import { buyUpgrade, dismissCatch, releaseCast, say, startCharge, tryHook } from "./world.js";
import { panelButtons } from "./panels.js";
import { isMuted, setMuted, sfx } from "./audio.js";

export function makeInput(canvas, s, hooks) {
  const input = { reel: false, left: false, right: false, held: false };
  const pos = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };

  function press() {
    if (s.mode === "title") { s.mode = "aim"; say(s, "Pick a spot + bait, then HOLD to charge your cast.", 3.2); sfx.ui(); return; }
    if (s.mode === "caught") { dismissCatch(s); return; }
    if (s.mode === "end") { hooks.restart(); return; }
    if (s.mode === "aim") startCharge(s);
    else if (s.mode === "wait" || s.mode === "bite") tryHook(s);
    else if (s.mode === "fight") input.reel = true;
  }
  function release() {
    if (s.mode === "charging") releaseCast(s);
    input.reel = false;
  }

  canvas.addEventListener("pointerdown", (e) => {
    const p = pos(e);
    const btn = panelButtons(s).find((b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h + 14);
    if (btn) { activate(btn.id); return; }
    input.held = true; press();
  });
  window.addEventListener("pointerup", () => { if (input.held) { input.held = false; release(); } });
  canvas.addEventListener("pointermove", (e) => { s.aimX = pos(e).x; });

  function activate(id) {
    const [kind, arg] = id.split(":");
    if (kind === "spot") { s.spot = +arg; sfx.ui(); say(s, `${SPOTS[s.spot].name} — ${SPOTS[s.spot].blurb}`, 2.4); }
    else if (kind === "bait") { s.bait = +arg; sfx.ui(); }
    else if (kind === "panel") { s.panel = arg; sfx.ui(); }
    else if (kind === "buy") buyUpgrade(s, arg);
  }

  window.addEventListener("keydown", (e) => {
    if (e.repeat) return;
    const k = e.key.toLowerCase();
    if (k === " " || k === "enter") { e.preventDefault(); input.held = true; press(); }
    else if (k === "a" || k === "arrowleft") input.left = true;
    else if (k === "d" || k === "arrowright") input.right = true;
    else if (k === "q") activate(`spot:${(s.spot + 2) % 3}`);
    else if (k === "e") activate(`spot:${(s.spot + 1) % 3}`);
    else if (k >= "1" && k <= "3") activate(`bait:${+k - 1}`);
    else if (k === "b") activate(`panel:${s.panel === "log" ? "shop" : "log"}`);
    else if (k === "p") s.paused = !s.paused;
    else if (k === "m") { setMuted(!isMuted()); say(s, isMuted() ? "Sound off" : "Sound on", 1.2); }
    else if (k === "r" && s.mode === "end") hooks.restart();
  });
  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === " " || k === "enter") { input.held = false; release(); }
    else if (k === "a" || k === "arrowleft") input.left = false;
    else if (k === "d" || k === "arrowright") input.right = false;
  });
  return input;
}
