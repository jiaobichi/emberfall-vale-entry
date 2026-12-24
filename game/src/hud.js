// Heads-up display: quest card, compass, minimap with the road route, the
// full vale map, toasts and dialogue. Everything is drawn on the game canvas
// so screenshots show the complete interface.

import { WORLD, LANDMARKS, ROADS, LAKE, RIVER } from "./world-data.js";

const INK = "#fff7e6";
const PANEL = "rgba(22,30,38,0.78)";
const GOLD = "#ffd696";

function panel(ctx, x, y, w, h, radius = 16) {
  ctx.fillStyle = PANEL;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
  ctx.strokeStyle = "rgba(255,214,150,0.45)"; ctx.lineWidth = 1.5; ctx.stroke();
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "", lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y + lines * lineHeight);
      line = ""; lines++;
    }
    line += word + " ";
  }
  if (line.trim()) { ctx.fillText(line.trim(), x, y + lines * lineHeight); lines++; }
  return lines;
}

export function drawQuestCard(ctx, state, quest) {
  panel(ctx, 22, 20, 392, 118);
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD; ctx.font = "700 13px Georgia, serif";
  ctx.fillText(`TASK ${Math.min(state.questIndex + 1, 6)} OF 6 · ${quest.title.toUpperCase()}`, 42, 50);
  ctx.fillStyle = INK; ctx.font = "600 21px Georgia, serif";
  wrapText(ctx, quest.goal, 42, 80, 352, 26);
  const dist = Math.round(Math.hypot(state.player.x - quest.target[0],
    state.player.y - quest.target[1]) / 10);
  ctx.fillStyle = "#cdbfa3"; ctx.font = "16px Georgia, serif";
  ctx.fillText(`◆ ${dist} m along the road · follow the golden breadcrumbs`, 42, 126);
}

export function drawCompass(ctx, state, quest) {
  const cx = 640, y = 34;
  panel(ctx, cx - 190, 16, 380, 38, 19);
  const heading = Math.atan2(quest.target[0] - state.player.x, -(quest.target[1] - state.player.y));
  const names = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  ctx.textAlign = "center"; ctx.font = "700 16px Georgia, serif";
  names.forEach((name, i) => {
    const offset = ((i * Math.PI / 4 - state.cameraAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
    if (Math.abs(offset) > 1.25) return;
    ctx.fillStyle = name === "N" ? "#ff9a7a" : INK;
    ctx.fillText(name, cx + offset * 130, y + 6);
  });
  const questOffset = ((heading - state.cameraAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
  if (Math.abs(questOffset) <= 1.25) {
    ctx.fillStyle = GOLD;
    ctx.save(); ctx.translate(cx + questOffset * 130, y + 4); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-7, -7, 14, 14); ctx.restore();
  }
}

export function drawStatusBar(ctx, state) {
  panel(ctx, 22, 638, 566, 62);
  ctx.textAlign = "left"; ctx.font = "600 17px Georgia, serif";
  // Hearts
  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = i < state.hearts ? "#e85d4f" : "rgba(255,247,230,0.25)";
    ctx.font = "20px Georgia, serif";
    ctx.fillText("♥", 40 + i * 26, 676);
  }
  ctx.font = "600 17px Georgia, serif"; ctx.fillStyle = INK;
  ctx.fillText(`◆ Shards ${state.shards}/12`, 196, 676);
  ctx.fillText(`⌂ Found ${state.discovered.size}/10`, 322, 676);
  // Stamina
  ctx.fillStyle = "rgba(255,247,230,0.22)";
  ctx.beginPath(); ctx.roundRect(448, 658, 76, 10, 5); ctx.fill();
  ctx.fillStyle = "#9fd66e";
  ctx.beginPath(); ctx.roundRect(448, 658, 76 * state.stamina, 10, 5); ctx.fill();
  ctx.fillStyle = "#cdbfa3"; ctx.font = "13px Georgia, serif";
  ctx.fillText(state.driving ? "Driving · F hop down" :
    state.nearCart ? "Press F to drive" : "E talk · M map", 448, 688);
}

function paintMapBase(ctx, x, y, w, h) {
  const sx = (wx) => x + (wx / WORLD.width) * w;
  const sy = (wy) => y + (wy / WORLD.height) * h;
  ctx.fillStyle = "#86b45e"; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = "#5d8a4a";
  ctx.beginPath(); ctx.ellipse(sx(1450), sy(1280), w * 0.11, h * 0.12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e8eef2";
  ctx.beginPath(); ctx.ellipse(sx(4350), sy(720), w * 0.075, h * 0.085, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e6d29a"; ctx.fillRect(sx(4720), y, w * 0.09, h);
  ctx.fillStyle = "#4b96b4"; ctx.fillRect(sx(4840), y, w * 0.07, h);
  ctx.strokeStyle = "#79bfd2"; ctx.lineWidth = Math.max(2, w * 0.006);
  ctx.beginPath();
  RIVER.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(sx(rx), sy(ry)) : ctx.lineTo(sx(rx), sy(ry))));
  ctx.stroke();
  ctx.fillStyle = "#6db8cc";
  ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), (LAKE.rx / WORLD.width) * w, (LAKE.ry / WORLD.height) * h,
    0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#c8a66b"; ctx.lineWidth = Math.max(2, w * 0.005); ctx.lineJoin = "round";
  for (const [, , points] of ROADS) {
    ctx.beginPath();
    points.forEach(([rx, ry], i) => (i === 0 ? ctx.moveTo(sx(rx), sy(ry)) : ctx.lineTo(sx(rx), sy(ry))));
    ctx.stroke();
  }
  return { sx, sy };
}

export function drawMinimap(ctx, state, quest) {
  const x = 1012, y = 20, w = 246, h = 180;
  panel(ctx, x - 8, y - 8, w + 16, h + 40, 18);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.clip();
  const { sx, sy } = paintMapBase(ctx, x, y, w, h);
  // Golden route along the roads.
  if (state.route.length) {
    ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 3.4; ctx.setLineDash([7, 5]);
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    for (const [rx, ry] of state.route) ctx.lineTo(sx(rx), sy(ry));
    ctx.lineTo(sx(quest.target[0]), sy(quest.target[1]));
    ctx.stroke(); ctx.setLineDash([]);
  }
  for (const mark of LANDMARKS) {
    ctx.fillStyle = state.discovered.has(mark.id) ? "#fff7e6" : "rgba(255,247,230,0.45)";
    ctx.beginPath(); ctx.arc(sx(mark.x), sy(mark.y), 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = GOLD;
  ctx.save(); ctx.translate(sx(quest.target[0]), sy(quest.target[1])); ctx.rotate(Math.PI / 4);
  ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  // Courier arrow.
  ctx.save(); ctx.translate(sx(state.player.x), sy(state.player.y));
  ctx.rotate(Math.atan2(state.player.faceY, state.player.faceX));
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -6); ctx.lineTo(-3, 0); ctx.lineTo(-6, 6);
  ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.restore();
  ctx.fillStyle = INK; ctx.font = "600 15px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("Emberfall Vale · M for full map", x + 2, y + h + 26);
}

export function drawFullMap(ctx, state, quest) {
  ctx.fillStyle = "rgba(14,20,26,0.72)";
  ctx.fillRect(0, 0, 1280, 720);
  const x = 150, y = 66, w = 980, h = 560;
  panel(ctx, x - 18, y - 18, w + 36, h + 84, 22);
  ctx.fillStyle = INK; ctx.font = "600 30px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText("Map of Emberfall Vale", x, y - 30 + 18);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x, y + 22, w, h - 22, 14); ctx.clip();
  const { sx, sy } = paintMapBase(ctx, x, y + 22, w, h - 22);
  if (state.route.length) {
    ctx.strokeStyle = "#ffd23c"; ctx.lineWidth = 5; ctx.setLineDash([12, 8]);
    ctx.beginPath();
    ctx.moveTo(sx(state.player.x), sy(state.player.y));
    for (const [rx, ry] of state.route) ctx.lineTo(sx(rx), sy(ry));
    ctx.lineTo(sx(quest.target[0]), sy(quest.target[1]));
    ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  for (const mark of LANDMARKS) {
    const mx = sx(mark.x), my = sy(mark.y);
    ctx.fillStyle = "rgba(22,30,38,0.85)";
    ctx.beginPath(); ctx.arc(mx, my, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = GOLD; ctx.font = "16px Georgia, serif"; ctx.textAlign = "center";
    ctx.fillText(mark.icon, mx, my + 6);
    ctx.font = "600 17px Georgia, serif";
    ctx.strokeStyle = "rgba(22,30,38,0.9)"; ctx.lineWidth = 4;
    ctx.strokeText(mark.name, mx, my - 24);
    ctx.fillStyle = INK;
    ctx.fillText(mark.name, mx, my - 24);
  }
  ctx.fillStyle = GOLD;
  ctx.save(); ctx.translate(sx(quest.target[0]), sy(quest.target[1])); ctx.rotate(Math.PI / 4);
  ctx.fillRect(-10, -10, 20, 20); ctx.restore();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath(); ctx.arc(sx(state.player.x), sy(state.player.y), 9, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#2e6f6a"; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = INK; ctx.font = "600 18px Georgia, serif"; ctx.textAlign = "left";
  ctx.fillText(`Route to: ${quest.goal}`, x, y + h + 38);
  ctx.fillStyle = "#cdbfa3"; ctx.font = "15px Georgia, serif";
  ctx.fillText("Golden dashes follow the roads · click the world to set your own waypoint · M to close",
    x, y + h + 62);
}

export function drawToast(ctx, toast) {
  if (!toast) return;
  const alpha = Math.min(1, toast.ttl / 0.6, (toast.total - toast.ttl) / 0.4 + 0.2);
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = "600 22px Georgia, serif"; ctx.textAlign = "center";
  const w = Math.min(860, ctx.measureText(toast.text).width + 64);
  panel(ctx, 640 - w / 2, 560, w, 56, 28);
  ctx.fillStyle = INK;
  ctx.fillText(toast.text, 640, 596);
  ctx.globalAlpha = 1;
}

export function drawDialogue(ctx, dialogue) {
  if (!dialogue) return;
  panel(ctx, 240, 520, 800, 128, 20);
  ctx.textAlign = "left";
  ctx.fillStyle = GOLD; ctx.font = "700 19px Georgia, serif";
  ctx.fillText(dialogue.name, 278, 560);
  ctx.fillStyle = INK; ctx.font = "21px Georgia, serif";
  wrapText(ctx, dialogue.line, 278, 594, 724, 28);
  ctx.fillStyle = "#cdbfa3"; ctx.font = "15px Georgia, serif";
  ctx.fillText("Press E to close", 278, 634);
}

export function drawRegionBanner(ctx, banner) {
  if (!banner) return;
  const alpha = Math.min(1, banner.ttl / 0.8);
  ctx.globalAlpha = alpha;
  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(22,30,38,0.55)";
  ctx.font = "600 44px Georgia, serif";
  ctx.fillText(banner.text, 643, 143);
  ctx.fillStyle = INK;
  ctx.fillText(banner.text, 640, 140);
  ctx.fillStyle = GOLD; ctx.font = "17px Georgia, serif";
  ctx.fillText("— landmark discovered —", 640, 170);
  ctx.globalAlpha = 1;
}
