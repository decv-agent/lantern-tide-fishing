// Lantern Tide — boot, fixed-step loop, and the playtest hooks.
// A complete fishing night: spots × baits × hours, bite-reading, a tension
// fight, a catch log and a tackle shop, from dusk to the last cast.

import { VIEW } from "./config.js";
import { newNight, update } from "./world.js";
import { drawScene } from "./scene.js";
import { drawPanels } from "./panels.js";
import { makeInput } from "./input.js";
import { applyShot } from "./shots.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
canvas.width = VIEW.w;
canvas.height = VIEW.h;

const params = new URLSearchParams(location.search);
const seed = Number(params.get("seed")) || 7;
const shot = params.get("shot");

let state = newNight(seed);
if (shot) applyShot(state, shot);

const status = document.getElementById("status");
let input = makeInput(canvas, state, {
  restart() {
    const fresh = newNight((seed + state.castsUsed + 1) >>> 0);
    Object.assign(state, fresh);
    state.mode = "aim";
  },
});

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0.016);
  frame.last = now;
  if (!shot) update(state, dt, input);
  else state.t += dt * 0.35; // gentle life in posed frames, state held
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawScene(ctx, state);
  ctx.restore();
  drawPanels(ctx, state);
  if (status && frame.count++ % 30 === 0) {
    status.textContent = `${state.mode}, ${state.log.length} fish caught, ${state.coins} coins, ${state.castsLeft} casts left`;
  }
}
frame.count = 0;
requestAnimationFrame(frame);

// Playtest hooks: drive the real logic headlessly (used by our own tests).
window.__lantern = { get state() { return state; }, input };
