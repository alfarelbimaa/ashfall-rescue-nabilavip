// hud.js — lit instruments, compass tape, mission checklist, title and verdict screens.
import { objectiveList, nextTarget } from "./world.js";
import { gradeFor } from "./flight.js";
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = "rgba(10,16,28,.82)"; ctx.strokeStyle = "rgba(255,209,102,.55)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill(); ctx.stroke();
}
function gauge(ctx, x, y, r, frac, color, title, value, unit) {
  ctx.save();
  ctx.fillStyle = "#0d1622"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    ctx.strokeStyle = i > 7 ? "#ff5964" : "#cfe6ff"; ctx.lineWidth = i % 5 ? 2 : 4;
    ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r - 9), y + Math.sin(a) * (r - 9));
    ctx.lineTo(x + Math.cos(a) * (r - (i % 5 ? 17 : 23)), y + Math.sin(a) * (r - (i % 5 ? 17 : 23))); ctx.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * (r - 16), y + Math.sin(a) * (r - 16)); ctx.stroke();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  ctx.textAlign = "center"; ctx.fillStyle = "#9fd8ff"; ctx.font = "800 15px system-ui"; ctx.fillText(title, x, y + r * 0.44);
  ctx.fillStyle = "#ffffff"; ctx.font = "900 25px system-ui"; ctx.fillText(value, x, y + r * 0.44 + 26);
  ctx.fillStyle = "#9fd8ff"; ctx.font = "700 13px system-ui"; ctx.fillText(unit, x, y + r * 0.44 + 42);
  ctx.restore();
}
export function drawHud(ctx, W, H, s) {
  const altFt = Math.round(s.y * 3.2), spdKt = Math.round(s.speed * 0.62), hdg = Math.round(s.heading) % 360;
  // Compass tape across the top
  panel(ctx, W / 2 - 270, 14, 540, 58);
  ctx.save(); ctx.beginPath(); ctx.rect(W / 2 - 258, 18, 516, 50); ctx.clip();
  ctx.textAlign = "center";
  for (let d = -60; d <= 60; d += 15) {
    const deg = ((hdg + d) % 360 + 360) % 360, x = W / 2 + d * 4.1;
    const name = { 0: "N", 45: "NE", 90: "E", 135: "SE", 180: "S", 225: "SW", 270: "W", 315: "NW" }[deg] || String(deg).padStart(3, "0");
    ctx.fillStyle = deg % 45 === 0 ? "#ffd166" : "#cfe6ff"; ctx.font = deg % 45 === 0 ? "900 22px system-ui" : "700 16px system-ui";
    ctx.fillText(name, x, 50); ctx.fillRect(x - 1, 56, 2, 10);
  }
  ctx.restore();
  ctx.fillStyle = "#ff5964"; ctx.beginPath(); ctx.moveTo(W / 2 - 11, 14); ctx.lineTo(W / 2 + 11, 14); ctx.lineTo(W / 2, 32); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 20px system-ui"; ctx.textAlign = "center";
  ctx.fillText(`HDG ${String(hdg).padStart(3, "0")}°`, W / 2, 96);
  // Mission strip, score and clock
  panel(ctx, 16, 14, 392, 76);
  ctx.textAlign = "left"; ctx.fillStyle = "#ffd166"; ctx.font = "900 23px system-ui";
  ctx.fillText("ASHFALL RESCUE · RESCUE 7", 32, 45);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 19px system-ui";
  ctx.fillText(`SCORE ${s.score}    ⏱ ${Math.max(0, Math.ceil(s.timeLeft))}s    ${s.camera === "chase" ? "CHASE CAM" : "COCKPIT"}`, 32, 74);
  // Checklist, right
  panel(ctx, W - 352, 14, 336, 132);
  ctx.fillStyle = "#ffd166"; ctx.font = "900 19px system-ui"; ctx.fillText("MISSION", W - 332, 42);
  objectiveList(s).forEach((o, i) => {
    const done = o.done >= o.total;
    ctx.fillStyle = done ? "#35e08a" : "#ffffff"; ctx.font = "800 18px system-ui";
    ctx.fillText(`${done ? "☑" : "☐"} ${o.label}  ${o.done}/${o.total}`, W - 332, 72 + i * 27);
  });
  // Lit flight instruments, bottom corners
  gauge(ctx, 104, H - 122, 82, s.y / 720, "#35e08a", "ALTITUDE", String(altFt), "FEET");
  gauge(ctx, W - 104, H - 122, 82, s.speed / 260, "#37b6ff", "AIRSPEED", String(spdKt), "KNOTS");
  // Artificial horizon, bottom centre-left
  ctx.save(); ctx.translate(258, H - 112);
  ctx.beginPath(); ctx.arc(0, 0, 58, 0, 7); ctx.clip(); ctx.rotate(-s.roll * 0.5); ctx.translate(0, s.pitch * 30);
  ctx.fillStyle = "#2f7fc4"; ctx.fillRect(-70, -90, 140, 90);
  ctx.fillStyle = "#8a5a2b"; ctx.fillRect(-70, 0, 140, 90);
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-70, 0); ctx.lineTo(70, 0); ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(258, H - 112, 58, 0, 7); ctx.stroke();
  ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(218, H - 112); ctx.lineTo(244, H - 112); ctx.lineTo(258, H - 98); ctx.lineTo(272, H - 112); ctx.lineTo(298, H - 112); ctx.stroke();
  ctx.fillStyle = "#9fd8ff"; ctx.font = "800 14px system-ui"; ctx.textAlign = "center"; ctx.fillText("HORIZON", 258, H - 38);
  // Hull and water tank bars, bottom centre
  bar(ctx, W / 2 - 190, H - 92, 380, 26, s.hull / 100, s.hull > 35 ? "#35e08a" : "#ff5964", `HULL ${Math.max(0, Math.round(s.hull))}%`);
  bar(ctx, W / 2 - 190, H - 56, 380, 26, s.tank / 100, "#37b6ff", s.tank >= 50 ? `💧 WATER TANK ${Math.round(s.tank)}% · SPACE = DROP` : `💧 WATER TANK ${Math.round(s.tank)}% · SCOOP A LAKE`);
  drawTargetArrow(ctx, W, H, s);
  ctx.fillStyle = "rgba(10,16,28,.72)"; ctx.beginPath(); ctx.roundRect(W / 2 - 430, H - 30, 860, 24, 8); ctx.fill();
  ctx.fillStyle = "#d8ecff"; ctx.font = "700 15px system-ui"; ctx.textAlign = "center";
  ctx.fillText("MOUSE / A D steer · W S climb-dive · SHIFT throttle · SPACE drop water · C camera · H help · P pause · R restart", W / 2, H - 13);
  if (s.warning) banner(ctx, W, 158, `⚠ ${s.warning}`, "#ff5964");
  else if (s.bannerT > 0 && s.banner) banner(ctx, W, 158, s.banner, "#35e08a");
}
function bar(ctx, x, y, w, h, frac, color, text) {
  ctx.fillStyle = "rgba(10,16,28,.85)"; ctx.beginPath(); ctx.roundRect(x, y, w, h, 9); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x + 3, y + 3, Math.max(0, (w - 6) * Math.max(0, Math.min(1, frac))), h - 6, 7); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.font = "900 16px system-ui"; ctx.textAlign = "center"; ctx.fillText(text, x + w / 2, y + 19);
}
function banner(ctx, W, y, text, color) {
  ctx.save(); ctx.font = "900 30px system-ui"; const w = ctx.measureText(text).width + 52;
  ctx.fillStyle = "rgba(10,16,28,.88)"; ctx.strokeStyle = color; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(W / 2 - w / 2, y, w, 52, 13); ctx.fill(); ctx.stroke();
  ctx.fillStyle = color; ctx.textAlign = "center"; ctx.fillText(text, W / 2, y + 37); ctx.restore();
}
function drawTargetArrow(ctx, W, H, s) {
  const target = nextTarget(s), dist = Math.max(0, Math.round(target.z - s.z));
  const dx = target.x - s.x, dy = (target.y ?? 100) - s.y;
  const x = W / 2 + Math.max(-330, Math.min(330, dx * 0.85));
  const y = H * 0.4 - Math.max(-150, Math.min(150, dy * 0.55));
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(-dy, dx || 1) * 0.35);
  ctx.fillStyle = target.kind === "fire" ? "#ff7b1c" : target.kind === "lake" ? "#37b6ff" : "#ffd166";
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(17, 12); ctx.lineTo(0, 2); ctx.lineTo(-17, 12); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.font = "900 18px system-ui"; const text = `${target.label} · ${dist}m`;
  const w = ctx.measureText(text).width + 24;
  ctx.fillStyle = "rgba(10,16,28,.82)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y + 18, w, 30, 9); ctx.fill();
  ctx.fillStyle = "#ffffff"; ctx.textAlign = "center"; ctx.fillText(text, x, y + 40);
}
export function drawTitle(ctx, W, H, s) {
  ctx.fillStyle = "rgba(18,8,24,.34)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffd166"; ctx.font = "900 92px system-ui";
  ctx.shadowColor = "rgba(0,0,0,.65)"; ctx.shadowBlur = 18;
  ctx.fillText("ASHFALL RESCUE", W / 2, 150);
  ctx.shadowBlur = 0; ctx.fillStyle = "#ffffff"; ctx.font = "900 31px system-ui";
  ctx.fillText("FIREFIGHTING SEAPLANE OVER THE ASHEN ARCHIPELAGO", W / 2, 198);
  panel(ctx, W / 2 - 430, 232, 860, 238);
  ctx.font = "800 25px system-ui"; ctx.fillStyle = "#d8ecff";
  const lines = [
    "⭕  Thread 4 sky rings over the islands",
    "💧  Fly LOW over a blue lake to scoop a full tank",
    "🔥  SPACE drops water — douse all 4 village fires",
    "✈  Land slow and centred on Krakatoa Strip before dusk",
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 288 + i * 46));
  ctx.fillStyle = "#35e08a"; ctx.font = "900 34px system-ui";
  ctx.fillText("▶  PRESS ENTER OR CLICK TO FLY", W / 2, 548);
  ctx.fillStyle = "#ffffff"; ctx.font = "700 19px system-ui";
  ctx.fillText("Mouse / A D steer · W S climb-dive · SHIFT throttle · SPACE drop · C cockpit camera", W / 2, 592);
}
export function drawVerdict(ctx, W, H, s) {
  const win = s.mode === "win";
  ctx.fillStyle = win ? "rgba(8,42,30,.42)" : "rgba(52,8,16,.5)"; ctx.fillRect(0, 0, W, H);
  ctx.textAlign = "center";
  ctx.fillStyle = win ? "#35e08a" : "#ff5964"; ctx.font = "900 84px system-ui";
  ctx.shadowColor = "rgba(0,0,0,.7)"; ctx.shadowBlur = 16;
  ctx.fillText(win ? "🏆 ARCHIPELAGO SAVED" : "🌋 MISSION LOST", W / 2, 190);
  ctx.shadowBlur = 0; ctx.fillStyle = "#ffffff"; ctx.font = "900 30px system-ui";
  ctx.fillText(win ? "Every fire out, Rescue 7 home on the strip." : s.banner, W / 2, 244);
  panel(ctx, W / 2 - 330, 282, 660, 250);
  ctx.font = "800 26px system-ui"; ctx.fillStyle = "#d8ecff";
  const rows = [
    `Sky rings threaded      ${s.ringsHit} / 4`,
    `Village fires doused    ${s.firesOut} / 4`,
    `Hull remaining          ${Math.max(0, Math.round(s.hull))}%`,
    `Time to dusk            ${Math.max(0, Math.ceil(s.timeLeft))}s`,
    `FINAL SCORE             ${s.score}`,
    gradeFor(s),
  ];
  rows.forEach((row, i) => { ctx.fillStyle = i >= 4 ? "#ffd166" : "#d8ecff"; ctx.fillText(row, W / 2, 338 + i * 38); });
  ctx.fillStyle = "#35e08a"; ctx.font = "900 30px system-ui";
  ctx.fillText("PRESS R OR ENTER TO FLY AGAIN", W / 2, 612);
}
export function drawHelp(ctx, W, H) {
  ctx.fillStyle = "rgba(8,12,22,.78)"; ctx.fillRect(0, 0, W, H);
  panel(ctx, W / 2 - 460, 120, 920, 520);
  ctx.textAlign = "center"; ctx.fillStyle = "#ffd166"; ctx.font = "900 44px system-ui";
  ctx.fillText("PILOT'S BRIEFING", W / 2, 190);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 24px system-ui";
  const lines = [
    "MOUSE or A / D — bank left and right      W / S — climb and dive",
    "SHIFT / CTRL — throttle up and down       SPACE — drop water",
    "C — chase / cockpit camera                P — pause      R — restart",
    "",
    "Scoop: skim a blue lake below 250 ft with speed up; tank fills fast.",
    "Drop: one press pours half a tank. Lead the fire — drop early.",
    "Stall: under 65 kt the nose drops. Dive or add throttle.",
    "Landing: all fires out, centred, slow, gentle — then roll to a stop.",
    "Ash gusts shove Rescue 7 sideways near the volcano. Correct early.",
  ];
  lines.forEach((line, i) => ctx.fillText(line, W / 2, 258 + i * 44));
  ctx.fillStyle = "#35e08a"; ctx.font = "900 26px system-ui"; ctx.fillText("H — BACK TO THE SKY", W / 2, 606);
}
