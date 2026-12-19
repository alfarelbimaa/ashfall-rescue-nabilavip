// flight.js — flight model, mission rules, scoring, win and lose conditions.
import { RINGS, LAKES, FIRES, RUNWAY, ROUTE_END, windAt } from "./world.js";
export function newFlight() {
  return {
    mode: "title", t: 0, x: 0, y: 320, z: 0, vx: 0, vy: 0, speed: 165, throttle: 0.72,
    roll: 0, pitch: 0, heading: 42, hull: 100, tank: 0, score: 0, timeLeft: 260,
    ringsDone: new Set(), firesDone: new Set(), ringsHit: 0, firesOut: 0,
    landed: false, banner: "", bannerT: 0, warning: "", dropFx: 0, scoopFx: 0, shake: 0,
    camera: "chase", paused: false, help: false, muted: false, events: [],
  };
}
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function say(s, text, points = 0) { s.banner = text; s.bannerT = 2.6; s.score += points; s.events.push(text); }
export function dropWater(s) {
  if (s.mode !== "play" || s.tank < 50) { if (s.mode === "play") say(s, "TANK EMPTY — SCOOP A LAKE FIRST"); return; }
  s.tank -= 50; s.dropFx = 1.4;
  const fire = FIRES.find((f) => !s.firesDone.has(f.id) && Math.abs(f.z - s.z) < 330 && Math.abs(f.x - s.x) < 240 && s.y < 430);
  if (fire) {
    s.firesDone.add(fire.id); s.firesOut++;
    say(s, `FIRE OUT · ${fire.label.replace("FIRE · ", "")}  +600`, 600);
  } else say(s, "WATER AWAY — NO FIRE UNDER THE DROP");
}
export function stepFlight(s, input, dt) {
  if (s.mode !== "play" || s.paused) return;
  s.t += dt; s.timeLeft -= dt;
  s.bannerT = Math.max(0, s.bannerT - dt); s.dropFx = Math.max(0, s.dropFx - dt);
  s.scoopFx = Math.max(0, s.scoopFx - dt); s.shake = Math.max(0, s.shake - dt * 2.2);
  if (input.throttleUp) s.throttle = clamp(s.throttle + dt * 0.55, 0.15, 1);
  if (input.throttleDown) s.throttle = clamp(s.throttle - dt * 0.55, 0.15, 1);
  const targetSpeed = 78 + s.throttle * 165 - s.pitch * 38;
  s.speed += (targetSpeed - s.speed) * Math.min(1, dt * 0.8);
  const rollIn = clamp(input.roll + input.mouseRoll, -1, 1);
  const pitchIn = clamp(input.pitch + input.mousePitch, -1, 1);
  s.roll += (rollIn - s.roll) * Math.min(1, dt * 5);
  s.pitch += (pitchIn - s.pitch) * Math.min(1, dt * 4);
  const wind = windAt(s.z, s.t);
  s.vx = s.roll * 190 + wind;
  const stall = s.speed < 105;
  s.vy = s.pitch * 150 - (stall ? 95 : 0) - Math.abs(s.roll) * 18;
  s.x = clamp(s.x + s.vx * dt, -720, 720);
  s.y += s.vy * dt;
  s.z += s.speed * dt;
  s.heading = (42 + s.roll * 34 + wind * 0.12 + 360) % 360;
  s.warning = stall ? "STALL — NOSE DOWN · THROTTLE UP" : s.y < 85 && s.z < RUNWAY.z - 500 ? "LOW ALTITUDE" : Math.abs(wind) > 30 ? "GUSTING ASH WIND" : "";
  for (const ring of RINGS) {
    if (s.ringsDone.has(ring.id)) continue;
    if (Math.abs(s.z - ring.z) < s.speed * dt + 6) {
      const d = Math.hypot(s.x - ring.x, s.y - ring.y);
      if (d < ring.r) { s.ringsDone.add(ring.id); s.ringsHit++; say(s, `${ring.label} THREADED  +400`, 400); }
      else if (s.z > ring.z) { s.ringsDone.add(ring.id); say(s, `${ring.label} MISSED — FLY ON`); }
    }
  }
  const lake = LAKES.find((l) => Math.abs(s.z - l.z) < l.half && Math.abs(s.x - l.x) < 300);
  if (lake && s.y < 78 && s.speed > 105) {
    if (s.tank < 100) { s.tank = Math.min(100, s.tank + dt * 55); s.scoopFx = 0.4; if (s.tank >= 100) say(s, "TANK FULL — 2 DROPS READY  +200", 200); }
    s.y = Math.max(s.y, 46);
  }
  const overRunway = Math.abs(s.z - RUNWAY.z) < 520 && Math.abs(s.x - RUNWAY.x) < RUNWAY.halfWidth + 45;
  if (s.y <= (overRunway ? 48 : 26)) {
    if (overRunway && s.speed < 185 && s.firesOut >= FIRES.length) {
      s.landed = true; s.mode = "win"; s.y = 26;
      s.score += 1000 + Math.round(s.hull) * 8 + Math.max(0, Math.round(s.timeLeft)) * 4;
      say(s, "TOUCHDOWN — ARCHIPELAGO SAVED");
    } else if (overRunway && s.firesOut < FIRES.length) {
      s.y = 140; s.vy = 80; say(s, "FIRES STILL BURNING — GO AROUND");
    } else if (!lake) {
      s.hull -= 26; s.shake = 1; s.y = 95; s.speed = Math.max(120, s.speed - 35);
      say(s, "HULL STRIKE — CLIMB!");
    }
  }
  s.y = clamp(s.y, 18, 720);
  if (s.z > ROUTE_END && !s.landed) { s.z = 900; say(s, "CIRCLING BACK OVER THE ARCHIPELAGO"); }
  if (s.hull <= 0) { s.mode = "loss"; s.banner = "HULL LOST TO THE ASH SEA"; }
  if (s.timeLeft <= 0) { s.mode = "loss"; s.banner = "DUSK FELL — FIRES WIN TONIGHT"; }
}
export function gradeFor(s) {
  if (s.score >= 5200) return "S · ACE OF THE ASHEN SKIES";
  if (s.score >= 4300) return "A · RESCUE CAPTAIN";
  if (s.score >= 3300) return "B · STEADY WING";
  return "C · ROOKIE OF RESCUE 7";
}
