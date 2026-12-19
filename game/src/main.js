// main.js — input, game loop, camera, staged screenshot states.
import { newFlight, stepFlight, dropWater } from "./flight.js";
import { drawSkyAndSea, drawIslands, drawLakes, drawRings, drawFires, drawRunway } from "./terrain.js";
import { drawSeaplane, drawCockpitFrame } from "./aircraft.js";
import { drawHud, drawTitle, drawVerdict, drawHelp } from "./hud.js";
import { startAudio, engineNote, chime, splash, thud, fanfare } from "./audio.js";
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
let W = 1280, H = 800, state = newFlight();
const input = { roll: 0, pitch: 0, mouseRoll: 0, mousePitch: 0, throttleUp: false, throttleDown: false };
const keys = new Set();
function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resize); resize();
function start() {
  const muted = state.muted;
  state = newFlight(); state.mode = "play"; state.muted = muted;
  state.banner = "THREAD RING 1 — FOLLOW THE GOLD ARROW"; state.bannerT = 3;
  startAudio(); status.textContent = "Ashfall Rescue started. Thread the rings, scoop water, douse the fires, land.";
}
window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase(); keys.add(k);
  if ([" ", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)) e.preventDefault();
  if (k === "enter" && state.mode !== "play") start();
  else if (k === "r" && state.mode !== "title") start();
  else if (k === " " && !e.repeat) { const before = state.firesOut; dropWater(state); splash(); if (state.firesOut > before) chime(); }
  else if (k === "c") state.camera = state.camera === "chase" ? "cockpit" : "chase";
  else if (k === "h") state.help = !state.help;
  else if (k === "p") state.paused = !state.paused;
  else if (k === "m") state.muted = !state.muted;
});
window.addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
canvas.addEventListener("pointermove", (e) => {
  input.mouseRoll = Math.max(-1, Math.min(1, (e.clientX / W - 0.5) * 2.4));
  input.mousePitch = Math.max(-1, Math.min(1, (0.5 - e.clientY / H) * 2.2));
});
canvas.addEventListener("pointerdown", () => { if (state.mode !== "play") start(); else { const b = state.firesOut; dropWater(state); splash(); if (state.firesOut > b) chime(); } });
function pollKeys() {
  input.roll = (keys.has("a") || keys.has("arrowleft") ? -1 : 0) + (keys.has("d") || keys.has("arrowright") ? 1 : 0);
  input.pitch = (keys.has("w") || keys.has("arrowup") ? 1 : 0) + (keys.has("s") || keys.has("arrowdown") ? -1 : 0);
  input.throttleUp = keys.has("shift"); input.throttleDown = keys.has("control");
}
function render() {
  const s = state;
  ctx.save();
  if (s.shake > 0) ctx.translate((Math.random() - 0.5) * 14 * s.shake, (Math.random() - 0.5) * 10 * s.shake);
  drawSkyAndSea(ctx, W, H, s);
  drawIslands(ctx, W, H, s);
  drawLakes(ctx, W, H, s);
  drawRunway(ctx, W, H, s);
  drawFires(ctx, W, H, s);
  drawRings(ctx, W, H, s);
  if (s.camera === "chase" || s.mode === "title") {
    // Plane shadow racing over the water, then Rescue 7 herself, big in frame.
    const shadowY = H * 0.46 + Math.min(300, s.y * 0.62);
    ctx.fillStyle = "rgba(4,18,32,.4)";
    ctx.beginPath(); ctx.ellipse(W / 2 - s.roll * 60, shadowY, 190, 26, 0, 0, 7); ctx.fill();
    const planeScale = Math.min(W, H * 1.6) / 1180;
    drawSeaplane(ctx, W / 2, H * 0.58, planeScale, s.roll, s.pitch, s.t, { scoop: s.scoopFx > 0, drop: s.dropFx > 0 });
  } else {
    drawCockpitFrame(ctx, W, H, s.t);
  }
  ctx.restore();
  if (s.mode === "title") drawTitle(ctx, W, H, s);
  else {
    drawHud(ctx, W, H, s);
    if (s.mode === "win" || s.mode === "loss") drawVerdict(ctx, W, H, s);
    if (s.paused && s.mode === "play") { ctx.fillStyle = "#ffd166"; ctx.font = "900 54px system-ui"; ctx.textAlign = "center"; ctx.fillText("⏸ PAUSED", W / 2, H / 2); }
  }
  if (s.help) drawHelp(ctx, W, H);
}
// Staged, deterministic states so screenshots are real renders of the game's own code.
function stageShot(name) {
  state = newFlight(); state.mode = "play";
  if (name === "cover") {
    Object.assign(state, { x: -70, y: 315, z: 4550, speed: 198, throttle: 0.86, roll: -0.34, pitch: 0.18, heading: 31, tank: 100, hull: 92, score: 1650, timeLeft: 196, t: 14.2, dropFx: 1.1, ringsHit: 3 });
    state.ringsDone = new Set(["ring1", "ring2", "ring3"]);
    state.banner = "RING 4 AHEAD · TANK FULL"; state.bannerT = 9;
  } else if (name === "cockpit") {
    Object.assign(state, { x: 26, y: 150, z: 10150, speed: 138, throttle: 0.42, roll: 0.1, pitch: -0.12, heading: 44, tank: 0, hull: 88, score: 3900, timeLeft: 74, t: 31.5, camera: "cockpit", ringsHit: 4, firesOut: 4 });
    state.ringsDone = new Set(["ring1", "ring2", "ring3", "ring4"]);
    state.firesDone = new Set(["fire1", "fire2", "fire3", "fire4"]);
    state.banner = "ALL FIRES OUT — LAND SLOW + CENTRED"; state.bannerT = 9;
  } else if (name === "title") {
    Object.assign(state, { mode: "title", x: 0, y: 340, z: 60, speed: 180, roll: 0.22, pitch: 0.1, t: 6.4, tank: 50 });
  } else if (name === "victory") {
    Object.assign(state, { mode: "win", x: 0, y: 120, z: 10450, speed: 128, roll: -0.08, pitch: 0.05, heading: 42, tank: 0, hull: 88, score: 5128, timeLeft: 63, t: 44.8, ringsHit: 4, firesOut: 4, landed: true });
    state.ringsDone = new Set(["ring1", "ring2", "ring3", "ring4"]);
    state.firesDone = new Set(["fire1", "fire2", "fire3", "fire4"]);
  }
  render();
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);
else {
  let last = performance.now(), announcedWin = false;
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    pollKeys();
    const before = { fires: state.firesOut, rings: state.ringsHit, hull: state.hull };
    stepFlight(state, input, dt);
    if (state.mode === "play") state.t += 0; // flight clock advances inside stepFlight
    else state.t += dt;
    if (state.firesOut > before.fires || state.ringsHit > before.rings) chime();
    if (state.hull < before.hull) thud();
    if (state.mode === "win" && !announcedWin) { fanfare(); announcedWin = true; }
    if (state.mode === "play") announcedWin = false;
    engineNote(state.throttle, state.muted || state.mode !== "play");
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
