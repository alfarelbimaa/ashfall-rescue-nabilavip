// terrain.js — sunset sky, ash sea, volcanic islands, rings, fires, lakes and the runway.
import { ISLANDS, RINGS, LAKES, FIRES, RUNWAY, seeded } from "./world.js";
export const FOCAL = 760;
export function project(s, W, H, x, y, z) {
  const dz = z - s.z; if (dz < 24) return null;
  const scale = FOCAL / dz;
  return { x: W / 2 + (x - s.x) * scale, y: H * 0.46 - (y - s.y) * scale + s.pitch * 46, scale, dz };
}
export function drawSkyAndSea(ctx, W, H, s) {
  const sky = ctx.createLinearGradient(0, 0, 0, H * 0.62);
  sky.addColorStop(0, "#2b1b4d"); sky.addColorStop(0.42, "#8e2a5c"); sky.addColorStop(0.72, "#e85d3f"); sky.addColorStop(1, "#ffb703");
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.62);
  // Low sun with ash bands
  const sunX = W * 0.72 - s.x * 0.05, sunY = H * 0.4;
  const glow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 240);
  glow.addColorStop(0, "rgba(255,236,170,.95)"); glow.addColorStop(0.25, "rgba(255,170,60,.55)"); glow.addColorStop(1, "rgba(255,120,40,0)");
  ctx.fillStyle = glow; ctx.fillRect(sunX - 260, sunY - 260, 520, 520);
  ctx.fillStyle = "#ffe9a8"; ctx.beginPath(); ctx.arc(sunX, sunY, 52, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(60,24,54,.35)";
  for (let i = 0; i < 5; i++) ctx.fillRect(sunX - 90, sunY - 34 + i * 19, 180, 5 + i);
  // Ash clouds drifting with the route
  for (let i = 0; i < 26; i++) {
    const cx = ((seeded(i * 3) * 1900 - s.z * (0.12 + seeded(i) * 0.2) - s.x * 0.4) % (W + 420) + W + 420) % (W + 420) - 210;
    const cy = 34 + seeded(i * 7) * H * 0.3, r = 42 + seeded(i * 11) * 86;
    ctx.fillStyle = i % 3 ? "rgba(70,34,74,.42)" : "rgba(255,150,90,.34)";
    for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.ellipse(cx + j * r * 0.55 - r, cy + Math.sin(j * 2 + i) * 8, r * (0.72 - j * 0.09), r * 0.3, 0, 0, 7); ctx.fill(); }
  }
  drawVolcano(ctx, W, H, s);
  const sea = ctx.createLinearGradient(0, H * 0.46, 0, H);
  sea.addColorStop(0, "#f4843c"); sea.addColorStop(0.18, "#7c3f63"); sea.addColorStop(0.55, "#173a5e"); sea.addColorStop(1, "#0a2238");
  ctx.fillStyle = sea; ctx.fillRect(0, H * 0.46, W, H * 0.54);
  // Sun glitter path and moving wave streaks on the water
  ctx.fillStyle = "rgba(255,205,110,.5)";
  for (let i = 0; i < 70; i++) {
    const y = H * 0.48 + seeded(i * 13) * H * 0.5, w = 14 + seeded(i * 17) * 90 * (y / H);
    const x = sunX + (seeded(i * 19) - 0.5) * 330 * (y / H) + Math.sin(s.t * 1.6 + i) * 7;
    ctx.fillRect(x - w / 2, y, w, 2.4);
  }
  ctx.strokeStyle = "rgba(170,225,255,.28)"; ctx.lineWidth = 2;
  for (let i = 0; i < 34; i++) {
    const y = H * 0.52 + ((seeded(i * 23) * H + s.z * 0.55) % (H * 0.48));
    const x = (seeded(i * 29) * (W + 300) - s.x * 0.7 + W) % (W + 300) - 150;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 46 + seeded(i) * 80, y); ctx.stroke();
  }
}
function drawVolcano(ctx, W, H, s) {
  const baseY = H * 0.485, vx = W * 0.3 - s.x * 0.08, peakY = H * 0.1;
  ctx.fillStyle = "#3d2340";
  ctx.beginPath(); ctx.moveTo(vx - 430, baseY); ctx.lineTo(vx - 70, peakY + 42); ctx.lineTo(vx + 66, peakY + 42); ctx.lineTo(vx + 450, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#59304e";
  ctx.beginPath(); ctx.moveTo(vx, peakY + 42); ctx.lineTo(vx + 66, peakY + 42); ctx.lineTo(vx + 450, baseY); ctx.lineTo(vx + 90, baseY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#ff6b35"; ctx.beginPath(); ctx.ellipse(vx, peakY + 44, 48, 11, 0, 0, 7); ctx.fill();
  ctx.strokeStyle = "rgba(255,120,40,.9)"; ctx.lineWidth = 7; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(vx + 18, peakY + 54); ctx.quadraticCurveTo(vx + 90, peakY + 170, vx + 150, baseY - 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(vx - 26, peakY + 54); ctx.quadraticCurveTo(vx - 86, peakY + 190, vx - 130, baseY - 30); ctx.stroke();
  // Eruption plume
  for (let i = 0; i < 22; i++) {
    const p = (i / 22 + (s.t * 0.03) % 1) % 1;
    const px = vx + p * 190 + Math.sin(i * 4 + s.t) * 16, py = peakY + 30 - p * 150, r = 18 + p * 74;
    ctx.fillStyle = `rgba(${58 + p * 60},${38 + p * 30},${62 + p * 40},${0.5 - p * 0.28})`;
    ctx.beginPath(); ctx.ellipse(px, py, r, r * 0.52, 0, 0, 7); ctx.fill();
  }
  ctx.fillStyle = "#ffb703";
  for (let i = 0; i < 26; i++) { const p = seeded(i * 31 + Math.floor(s.t * 2)); ctx.beginPath(); ctx.arc(vx + (p - 0.5) * 150, peakY + 24 - p * 92, 2.4, 0, 7); ctx.fill(); }
}
export function drawIslands(ctx, W, H, s) {
  const sorted = [...ISLANDS].filter((i) => i.z > s.z - 300 && i.z < s.z + 5200).sort((a, b) => b.z - a.z);
  for (const isl of sorted) {
    const p = project(s, W, H, isl.x, 0, isl.z); if (!p) continue;
    const rx = isl.r * p.scale, ry = rx * 0.24, peak = isl.h * p.scale;
    if (p.x + rx < -80 || p.x - rx > W + 80) continue;
    ctx.fillStyle = "rgba(255,214,150,.55)"; ctx.beginPath(); ctx.ellipse(p.x, p.y + ry * 0.34, rx * 1.04, ry * 0.62, 0, 0, 7); ctx.fill();
    const g = ctx.createLinearGradient(0, p.y - peak, 0, p.y + ry);
    g.addColorStop(0, "#2e7d4f"); g.addColorStop(0.6, "#1d5c3a"); g.addColorStop(1, "#123d2c");
    ctx.fillStyle = g; ctx.beginPath();
    ctx.moveTo(p.x - rx, p.y + ry * 0.3);
    for (let j = 0; j <= 8; j++) {
      const fx = -1 + j / 4, fy = Math.sin((j / 8) * Math.PI) * (0.55 + seeded(isl.seed + j) * 0.6);
      ctx.lineTo(p.x + fx * rx, p.y - peak * fy);
    }
    ctx.lineTo(p.x + rx, p.y + ry * 0.3); ctx.quadraticCurveTo(p.x, p.y + ry * 1.15, p.x - rx, p.y + ry * 0.3); ctx.fill();
    // Palm silhouettes and village lights on nearer islands
    if (p.dz < 2600) {
      const n = Math.min(16, Math.floor(rx / 26));
      for (let j = 0; j < n; j++) {
        const px = p.x + (seeded(isl.seed * 3 + j) - 0.5) * rx * 1.5;
        const py = p.y - peak * (0.25 + seeded(isl.seed + j * 5) * 0.5);
        const ph = Math.max(7, 30 * p.scale);
        ctx.strokeStyle = "#0d2f22"; ctx.lineWidth = Math.max(1.4, 3.4 * p.scale);
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + ph * 0.24, py - ph * 0.6, px + ph * 0.42, py - ph); ctx.stroke();
        ctx.lineWidth = Math.max(1, 2 * p.scale);
        for (let k = 0; k < 5; k++) { const a = -2.7 + k * 0.62; ctx.beginPath(); ctx.moveTo(px + ph * 0.42, py - ph); ctx.quadraticCurveTo(px + ph * 0.42 + Math.cos(a) * ph * 0.5, py - ph + Math.sin(a) * ph * 0.34 - 3, px + ph * 0.42 + Math.cos(a) * ph * 0.78, py - ph + Math.sin(a) * ph * 0.5 + ph * 0.2); ctx.stroke(); }
      }
      ctx.fillStyle = "#ffd166";
      for (let j = 0; j < 9; j++) ctx.fillRect(p.x + (seeded(isl.seed * 7 + j) - 0.5) * rx * 1.25, p.y - peak * 0.22 + seeded(j + isl.seed) * ry * 0.4, Math.max(2, 4 * p.scale), Math.max(2, 4 * p.scale));
    }
  }
}
export function drawLakes(ctx, W, H, s) {
  for (const lake of LAKES) {
    const p = project(s, W, H, lake.x, 6, lake.z); if (!p || p.dz > 4200) continue;
    const rx = 300 * p.scale, ry = rx * 0.2;
    ctx.fillStyle = "#37b6ff"; ctx.beginPath(); ctx.ellipse(p.x, p.y, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "rgba(210,245,255,.95)"; ctx.lineWidth = Math.max(2, 5 * p.scale); ctx.stroke();
    if (p.dz < 2400) label(ctx, p.x, p.y - ry - 16, "▼ SCOOP · FLY LOW ▼", "#bdeaff", Math.max(13, 21 * p.scale + 8));
  }
}
export function drawRings(ctx, W, H, s) {
  for (const ring of [...RINGS].sort((a, b) => b.z - a.z)) {
    if (s.ringsDone.has(ring.id)) continue;
    const p = project(s, W, H, ring.x, ring.y, ring.z); if (!p || p.dz > 4600) continue;
    const r = ring.r * p.scale;
    ctx.save(); ctx.shadowColor = "#ffd166"; ctx.shadowBlur = 26;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = Math.max(3, 15 * p.scale);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.94, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = "#fff3c4"; ctx.lineWidth = Math.max(1.5, 5 * p.scale);
    ctx.beginPath(); ctx.ellipse(p.x, p.y, r, r * 0.94, 0, 0, 7); ctx.stroke(); ctx.restore();
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + s.t * 0.7;
      ctx.fillStyle = i % 2 ? "#ff5964" : "#ffffff";
      ctx.beginPath(); ctx.arc(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r * 0.94, Math.max(2.5, 8 * p.scale), 0, 7); ctx.fill();
    }
    if (p.dz < 2800) label(ctx, p.x, p.y - r - 18, `${ring.label} · FLY THROUGH`, "#ffe9a8", Math.max(13, 20 * p.scale + 8));
  }
}
export function drawFires(ctx, W, H, s) {
  for (const fire of [...FIRES].sort((a, b) => b.z - a.z)) {
    const out = s.firesDone.has(fire.id);
    const p = project(s, W, H, fire.x, fire.y, fire.z); if (!p || p.dz > 4600) continue;
    const u = p.scale * fire.size;
    if (out) {
      ctx.fillStyle = "rgba(200,220,230,.5)";
      for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.ellipse(p.x + Math.sin(i * 3 + s.t) * 30 * u, p.y - i * 26 * u, (26 + i * 13) * u, (13 + i * 6) * u, 0, 0, 7); ctx.fill(); }
      if (p.dz < 2400) label(ctx, p.x, p.y - 120 * u, "✓ FIRE OUT", "#9bf0c0", Math.max(13, 19 * u + 7));
      continue;
    }
    // Smoke column first, then layered flames and embers
    for (let i = 0; i < 12; i++) {
      const rise = ((i / 12 + s.t * 0.07) % 1);
      ctx.fillStyle = `rgba(38,28,40,${0.62 - rise * 0.4})`;
      ctx.beginPath(); ctx.ellipse(p.x + rise * 120 * u + Math.sin(i * 5 + s.t * 2) * 18 * u, p.y - 70 * u - rise * 330 * u, (34 + rise * 88) * u, (20 + rise * 46) * u, 0, 0, 7); ctx.fill();
    }
    for (let layer = 0; layer < 3; layer++) {
      ctx.fillStyle = ["#e63b12", "#ff7b1c", "#ffd166"][layer];
      ctx.beginPath();
      const base = (150 - layer * 38) * u, height = (190 - layer * 42) * u;
      ctx.moveTo(p.x - base, p.y + 26 * u);
      for (let j = 0; j <= 6; j++) {
        const fx = -1 + j / 3, flick = 0.62 + seeded(fire.z + j * 7 + Math.floor(s.t * 7)) * 0.62;
        ctx.lineTo(p.x + fx * base, p.y + 26 * u - height * Math.sin((j / 6) * Math.PI) * flick);
      }
      ctx.lineTo(p.x + base, p.y + 26 * u); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "#ffe9a8";
    for (let i = 0; i < 18; i++) { const q = seeded(i * 41 + Math.floor(s.t * 3)); ctx.beginPath(); ctx.arc(p.x + (q - 0.5) * 230 * u, p.y - q * 210 * u, Math.max(1.4, 3.4 * u), 0, 7); ctx.fill(); }
    if (p.dz < 3000) label(ctx, p.x, p.y - 250 * u, `🔥 ${fire.label} · SPACE = DROP`, "#ffc4a3", Math.max(13, 20 * u + 8));
  }
}
export function drawRunway(ctx, W, H, s) {
  const near = project(s, W, H, RUNWAY.x, 4, RUNWAY.z - 420);
  const far = project(s, W, H, RUNWAY.x, 4, RUNWAY.z + 520);
  if (!near || !far || near.dz > 5200) return;
  const nw = RUNWAY.halfWidth * near.scale, fw = RUNWAY.halfWidth * far.scale;
  ctx.fillStyle = "#232a33"; ctx.beginPath();
  ctx.moveTo(near.x - nw, near.y); ctx.lineTo(near.x + nw, near.y); ctx.lineTo(far.x + fw, far.y); ctx.lineTo(far.x - fw, far.y); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(2, 5 * near.scale);
  ctx.beginPath(); ctx.moveTo(near.x - nw, near.y); ctx.lineTo(far.x - fw, far.y); ctx.moveTo(near.x + nw, near.y); ctx.lineTo(far.x + fw, far.y); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = project(s, W, H, 0, 5, RUNWAY.z - 360 + i * 130), b = project(s, W, H, 0, 5, RUNWAY.z - 300 + i * 130);
    if (!a || !b) continue;
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = Math.max(2, 7 * a.scale);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) for (const side of [-1, 1]) {
    const p = project(s, W, H, side * (RUNWAY.halfWidth + 26), 8, RUNWAY.z - 420 + i * 115); if (!p) continue;
    ctx.fillStyle = i % 2 ? "#35e08a" : "#ffffff"; ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(2, 6 * p.scale), 0, 7); ctx.fill();
  }
  // Tower, windsock and parked rescue truck beside the strip
  const tp = project(s, W, H, 230, 0, RUNWAY.z + 120);
  if (tp && tp.dz < 3000) {
    const u = tp.scale;
    ctx.fillStyle = "#e8edf2"; ctx.fillRect(tp.x - 22 * u, tp.y - 150 * u, 44 * u, 150 * u);
    ctx.fillStyle = "#173a52"; ctx.fillRect(tp.x - 34 * u, tp.y - 186 * u, 68 * u, 40 * u);
    ctx.fillStyle = "#ffd166"; ctx.fillRect(tp.x - 28 * u, tp.y - 178 * u, 56 * u, 22 * u);
    ctx.fillStyle = "#d7263d"; ctx.beginPath(); ctx.moveTo(tp.x + 60 * u, tp.y - 120 * u); ctx.lineTo(tp.x + 128 * u, tp.y - 104 * u); ctx.lineTo(tp.x + 60 * u, tp.y - 88 * u); ctx.closePath(); ctx.fill();
  }
  if (near.dz < 3400) label(ctx, far.x, far.y - 54 * far.scale - 14, "✈ RUNWAY · LAND SLOW + CENTRED", "#d8ffe9", Math.max(14, 22 * near.scale + 8));
}
export function label(ctx, x, y, text, color, size) { size = Math.min(size, 29);
  ctx.save(); ctx.font = `900 ${size}px system-ui`; ctx.textAlign = "center";
  const w = ctx.measureText(text).width + 22;
  ctx.fillStyle = "rgba(12,16,28,.78)"; ctx.beginPath(); ctx.roundRect(x - w / 2, y - size * 0.92, w, size * 1.5, 9); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + size * 0.24); ctx.restore();
}
