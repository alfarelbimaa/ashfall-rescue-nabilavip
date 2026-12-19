// aircraft.js — Rescue 7, the firefighting seaplane, drawn as a detailed chase-view sprite.
function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
export function drawSeaplane(ctx, cx, cy, scale, roll, pitch, t, opts = {}) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(roll * 0.42); ctx.scale(scale, scale * (1 - Math.abs(pitch) * 0.08));
  ctx.translate(0, Math.sin(t * 2.1) * 3 - pitch * 14);
  // Twin floats with struts
  for (const side of [-1, 1]) {
    ctx.strokeStyle = "#26313d"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(side * 34, 34); ctx.lineTo(side * 88, 92); ctx.moveTo(side * 8, 48); ctx.lineTo(side * 88, 92); ctx.stroke();
    poly(ctx, [[side * 62, 92], [side * 150, 84], [side * 168, 98], [side * 140, 116], [side * 70, 116], [side * 54, 104]], "#f2f4f6");
    poly(ctx, [[side * 62, 104], [side * 166, 98], [side * 140, 116], [side * 70, 116]], "#d7263d");
  }
  // High wing, red tips, lit navigation lights
  poly(ctx, [[-238, -34], [-52, -58], [52, -58], [238, -34], [252, -8], [60, -26], [-60, -26], [-252, -8]], "#f7f9fb");
  poly(ctx, [[-252, -8], [-238, -34], [-196, -40], [-190, -16]], "#d7263d");
  poly(ctx, [[252, -8], [238, -34], [196, -40], [190, -16]], "#d7263d");
  ctx.fillStyle = "#35e08a"; ctx.beginPath(); ctx.arc(248, -16, 7, 0, 7); ctx.fill();
  ctx.fillStyle = "#ff4757"; ctx.beginPath(); ctx.arc(-248, -16, 7, 0, 7); ctx.fill();
  ctx.fillStyle = "#d7263d"; ctx.font = "900 21px system-ui"; ctx.textAlign = "center";
  ctx.fillText("RESCUE", -138, -22); ctx.fillText("RESCUE", 138, -22);
  // Fuselage tapering to the tail, belly water tank
  poly(ctx, [[-46, -52], [46, -52], [58, 8], [34, 66], [0, 82], [-34, 66], [-58, 8]], "#ffffff");
  poly(ctx, [[-58, 8], [58, 8], [34, 66], [0, 82], [-34, 66]], "#e8edf2");
  poly(ctx, [[-34, 52], [34, 52], [20, 88], [-20, 88]], "#ffb703");
  ctx.fillStyle = "#14202e"; ctx.font = "900 17px system-ui"; ctx.fillText("H₂O", 0, 76);
  // Cockpit glass with sunset glint, engine cowling and spinning propeller
  poly(ctx, [[-38, -54], [38, -54], [30, -14], [-30, -14]], "#173a52");
  poly(ctx, [[-30, -50], [-4, -50], [-14, -18], [-28, -18]], "rgba(255,183,3,.75)");
  ctx.fillStyle = "#d7263d"; ctx.beginPath(); ctx.ellipse(0, -66, 34, 20, 0, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(0, -84); ctx.rotate(t * 31);
  ctx.fillStyle = "rgba(20,28,38,.14)"; ctx.beginPath(); ctx.ellipse(0, 0, 92, 92, 0, 0, 7); ctx.fill();
  for (let i = 0; i < 3; i++) { ctx.rotate(2.094); poly(ctx, [[-7, 0], [7, 0], [13, -88], [-13, -88]], "rgba(24,34,46,.88)"); }
  ctx.restore();
  ctx.fillStyle = "#ffd166"; ctx.beginPath(); ctx.arc(0, -84, 13, 0, 7); ctx.fill();
  // Tail fin and stabiliser, big numeral
  poly(ctx, [[-10, 58], [0, 6], [14, 58], [8, 96], [-8, 96]], "#d7263d");
  poly(ctx, [[-92, 82], [92, 82], [104, 102], [-104, 102]], "#f7f9fb");
  ctx.fillStyle = "#ffffff"; ctx.font = "900 30px system-ui"; ctx.fillText("7", 0, 52);
  if (opts.scoop) drawSpray(ctx, t);
  if (opts.drop) drawWaterDrop(ctx, t);
  ctx.restore();
}
function drawSpray(ctx, t) {
  ctx.fillStyle = "rgba(190,235,255,.9)";
  for (let i = 0; i < 46; i++) {
    const a = (i * 2.399 + t * 3) % 6.28, r = 90 + (i * 37) % 150;
    ctx.beginPath(); ctx.arc(Math.cos(a) * r, 108 + Math.abs(Math.sin(a)) * 34, 3 + (i % 4), 0, 7); ctx.fill();
  }
}
function drawWaterDrop(ctx, t) {
  const grad = ctx.createLinearGradient(0, 84, 0, 330);
  grad.addColorStop(0, "rgba(140,220,255,.95)"); grad.addColorStop(1, "rgba(140,220,255,.05)");
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(-24, 84); ctx.lineTo(24, 84); ctx.lineTo(78, 330); ctx.lineTo(-78, 330); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(225,248,255,.95)";
  for (let i = 0; i < 60; i++) {
    const y = 96 + ((i * 53 + t * 420) % 230), spread = 18 + (y - 84) * 0.22;
    ctx.beginPath(); ctx.arc(Math.sin(i * 12.9) * spread, y, 3 + (i % 3), 0, 7); ctx.fill();
  }
}
export function drawCockpitFrame(ctx, W, H, t) {
  // Dashboard, glareshield, yoke and lit gauges for the cockpit camera.
  ctx.fillStyle = "#101820"; ctx.beginPath();
  ctx.moveTo(0, H); ctx.lineTo(0, H * 0.74); ctx.quadraticCurveTo(W * 0.5, H * 0.62, W, H * 0.74); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1d2a38"; ctx.fillRect(0, H * 0.735, W, 10);
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#0b1118"; ctx.beginPath();
    ctx.moveTo(W / 2 + side * W * 0.5, 0); ctx.lineTo(W / 2 + side * W * 0.34, 0);
    ctx.lineTo(W / 2 + side * W * 0.46, H * 0.76); ctx.lineTo(W / 2 + side * W * 0.5, H * 0.76); ctx.closePath(); ctx.fill();
  }
  ctx.save(); ctx.translate(W / 2, H * 0.9); ctx.rotate(Math.sin(t * 0.7) * 0.05);
  ctx.strokeStyle = "#05090e"; ctx.lineWidth = 17; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-95, -38); ctx.quadraticCurveTo(0, 26, 95, -38); ctx.stroke();
  ctx.fillStyle = "#d7263d"; ctx.beginPath(); ctx.arc(0, 8, 24, 0, 7); ctx.fill();
  ctx.fillStyle = "#fff"; ctx.font = "900 24px system-ui"; ctx.textAlign = "center"; ctx.fillText("7", 0, 17);
  ctx.restore();
}
