// Actor rendering: the lantern courier, the bramble-cart, villagers,
// thorn wisps, collectibles and the dotted route breadcrumbs.

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(30,45,25,0.3)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawCourier(ctx, player, time, darkness) {
  const { x, y } = player;
  const bob = player.moving ? Math.abs(Math.sin(time * 11)) * 4 : Math.sin(time * 2) * 1.2;
  shadow(ctx, x, y + 4, 20, 8);
  // Lantern glow always leads the way.
  const glowR = 90 + darkness * 130;
  const glow = ctx.createRadialGradient(x + 24, y - 26 - bob, 4, x + 24, y - 26 - bob, glowR);
  glow.addColorStop(0, `rgba(255,214,130,${0.5 + darkness * 0.4})`);
  glow.addColorStop(1, "rgba(255,214,130,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x + 24, y - 26 - bob, glowR, 0, Math.PI * 2); ctx.fill();
  // Boots stepping.
  ctx.fillStyle = "#4c3520";
  const step = player.moving ? Math.sin(time * 11) * 9 : 0;
  ctx.fillRect(x - 12 + step * player.faceX, y - 8, 9, 12);
  ctx.fillRect(x + 4 - step * player.faceX, y - 8, 9, 12);
  // Teal cloak with a cream scarf.
  ctx.fillStyle = "#2e6f6a";
  ctx.beginPath();
  ctx.moveTo(x - 19, y + 2 - bob);
  ctx.quadraticCurveTo(x - 23, y - 38 - bob, x, y - 46 - bob);
  ctx.quadraticCurveTo(x + 23, y - 38 - bob, x + 19, y + 2 - bob);
  ctx.quadraticCurveTo(x, y + 10 - bob, x - 19, y + 2 - bob);
  ctx.fill();
  ctx.fillStyle = "#f0d9a8";
  ctx.beginPath(); ctx.ellipse(x, y - 42 - bob, 15, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Head, hood and hair.
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(x, y - 58 - bob, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#245a55";
  ctx.beginPath(); ctx.arc(x, y - 62 - bob, 16, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.fillStyle = "#3a2a1c";
  ctx.beginPath(); ctx.arc(x + player.faceX * 3, y - 64 - bob, 11, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#2b2118";
  ctx.beginPath(); ctx.arc(x - 5 + player.faceX * 4, y - 57 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 5 + player.faceX * 4, y - 57 - bob, 1.8, 0, Math.PI * 2); ctx.fill();
  // Satchel and the ember lantern in the right hand.
  ctx.fillStyle = "#8a5a34"; ctx.fillRect(x - 26, y - 34 - bob, 15, 18);
  ctx.strokeStyle = "#5d3a22"; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 15, y - 34 - bob); ctx.lineTo(x + 26, y - 38 - bob); ctx.stroke();
  ctx.fillStyle = "#3a3f45"; ctx.fillRect(x + 18, y - 40 - bob, 16, 22);
  ctx.fillStyle = "#ffcf7a"; ctx.fillRect(x + 21, y - 37 - bob, 10, 16);
  ctx.fillStyle = "#fff3cf";
  ctx.beginPath(); ctx.arc(x + 26, y - 29 - bob, 4, 0, Math.PI * 2); ctx.fill();
}

export function drawCart(ctx, cart, time, rider) {
  const { x, y, angle } = cart;
  shadow(ctx, x, y + 16, 62, 18);
  ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
  // Wheels with spokes, turning with travel.
  for (const [wx, wy] of [[-38, 26], [38, 26], [-38, -26], [38, -26]]) {
    ctx.fillStyle = "#4c3520";
    ctx.beginPath(); ctx.arc(wx, wy, 15, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#c8a66b"; ctx.lineWidth = 3;
    for (let spoke = 0; spoke < 3; spoke++) {
      const a = cart.wheel + spoke * Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(wx - Math.cos(a) * 12, wy - Math.sin(a) * 12);
      ctx.lineTo(wx + Math.cos(a) * 12, wy + Math.sin(a) * 12);
      ctx.stroke();
    }
  }
  // Wooden bed, side rails and a canvas canopy.
  ctx.fillStyle = "#8a5a34";
  ctx.beginPath(); ctx.roundRect(-58, -34, 116, 68, 12); ctx.fill();
  ctx.fillStyle = "#a06a3e";
  ctx.beginPath(); ctx.roundRect(-52, -28, 104, 56, 9); ctx.fill();
  ctx.strokeStyle = "rgba(60,40,20,0.5)"; ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(i * 22, -28); ctx.lineTo(i * 22, 28); ctx.stroke();
  }
  ctx.fillStyle = "#e8dcc0";
  ctx.beginPath();
  ctx.moveTo(-44, -30); ctx.quadraticCurveTo(-6, -58, 30, -30);
  ctx.lineTo(30, 30); ctx.quadraticCurveTo(-6, 8, -44, 30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b5523c";
  ctx.beginPath();
  ctx.moveTo(-44, -30); ctx.quadraticCurveTo(-6, -58, 30, -30);
  ctx.lineTo(30, -14); ctx.quadraticCurveTo(-6, -40, -44, -14);
  ctx.closePath(); ctx.fill();
  // Crates, a barrel and the spare lantern.
  ctx.fillStyle = "#c8a66b"; ctx.fillRect(34, -24, 22, 22);
  ctx.fillStyle = "#7a4a30";
  ctx.beginPath(); ctx.arc(44, 16, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffcf7a"; ctx.fillRect(56, -8, 10, 14);
  if (rider) {
    ctx.fillStyle = "#2e6f6a";
    ctx.beginPath(); ctx.arc(6, 0, 17, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f2c49b";
    ctx.beginPath(); ctx.arc(10, -4, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#245a55";
    ctx.beginPath(); ctx.arc(8, -8, 12, Math.PI * 0.8, Math.PI * 2.1); ctx.fill();
  }
  ctx.restore();
  if (cart.speed > 60) {
    ctx.fillStyle = "rgba(214,184,126,0.5)";
    for (let i = 0; i < 5; i++) {
      const back = 60 + i * 26 + Math.sin(time * 14 + i) * 6;
      ctx.beginPath();
      ctx.arc(x - Math.cos(angle) * back, y - Math.sin(angle) * back + (i - 2) * 7,
        9 + i * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export function drawVillager(ctx, villager, time, near) {
  const bob = Math.sin(time * 3 + villager.x) * 1.6;
  shadow(ctx, villager.x, villager.y + 3, 16, 7);
  ctx.fillStyle = villager.cloak;
  ctx.beginPath();
  ctx.moveTo(villager.x - 15, villager.y + 2 - bob);
  ctx.quadraticCurveTo(villager.x - 18, villager.y - 32 - bob, villager.x, villager.y - 40 - bob);
  ctx.quadraticCurveTo(villager.x + 18, villager.y - 32 - bob, villager.x + 15, villager.y + 2 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f2c49b";
  ctx.beginPath(); ctx.arc(villager.x, villager.y - 50 - bob, 12, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a3826";
  ctx.beginPath(); ctx.arc(villager.x, villager.y - 55 - bob, 12, Math.PI, Math.PI * 2); ctx.fill();
  if (near) {
    ctx.font = "600 19px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(20,28,34,0.72)";
    const w = ctx.measureText(villager.name).width + 22;
    ctx.beginPath(); ctx.roundRect(villager.x - w / 2, villager.y - 102, w, 30, 9); ctx.fill();
    ctx.fillStyle = "#fff7e6";
    ctx.fillText(villager.name, villager.x, villager.y - 81);
    ctx.fillStyle = "#ffd98a";
    ctx.beginPath(); ctx.arc(villager.x, villager.y - 116 + Math.sin(time * 4) * 3, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2b1c08"; ctx.font = "700 15px Georgia, serif";
    ctx.fillText("E", villager.x, villager.y - 111 + Math.sin(time * 4) * 3);
  }
}

export function drawWisp(ctx, wisp, time) {
  const pulse = 1 + Math.sin(time * 6 + wisp.seed * 9) * 0.14;
  const glow = ctx.createRadialGradient(wisp.x, wisp.y - 24, 2, wisp.x, wisp.y - 24, 52);
  glow.addColorStop(0, "rgba(150,90,200,0.75)");
  glow.addColorStop(1, "rgba(150,90,200,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(wisp.x, wisp.y - 24, 52, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#4a2d6b";
  ctx.beginPath(); ctx.arc(wisp.x, wisp.y - 24, 17 * pulse, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#6b4396"; ctx.lineWidth = 3;
  for (let thorn = 0; thorn < 7; thorn++) {
    const a = (thorn / 7) * Math.PI * 2 + time * 1.4;
    ctx.beginPath();
    ctx.moveTo(wisp.x + Math.cos(a) * 14 * pulse, wisp.y - 24 + Math.sin(a) * 14 * pulse);
    ctx.lineTo(wisp.x + Math.cos(a) * 27 * pulse, wisp.y - 24 + Math.sin(a) * 27 * pulse);
    ctx.stroke();
  }
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(wisp.x - 6, wisp.y - 27, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(wisp.x + 6, wisp.y - 27, 3, 0, Math.PI * 2); ctx.fill();
}

export function drawShard(ctx, x, y, time) {
  const floatY = Math.sin(time * 2.6 + x * 0.05) * 6;
  const glow = ctx.createRadialGradient(x, y - 26 + floatY, 2, x, y - 26 + floatY, 46);
  glow.addColorStop(0, "rgba(255,230,160,0.9)");
  glow.addColorStop(1, "rgba(255,230,160,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 26 + floatY, 46, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#ffe9a8";
  ctx.beginPath();
  ctx.moveTo(x, y - 48 + floatY); ctx.lineTo(x + 11, y - 26 + floatY);
  ctx.lineTo(x, y - 6 + floatY); ctx.lineTo(x - 11, y - 26 + floatY);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f0a94e";
  ctx.beginPath();
  ctx.moveTo(x, y - 48 + floatY); ctx.lineTo(x + 11, y - 26 + floatY);
  ctx.lineTo(x, y - 26 + floatY); ctx.closePath(); ctx.fill();
}

export function drawHerb(ctx, x, y, time) {
  const glow = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 54);
  glow.addColorStop(0, "rgba(255,150,70,0.8)");
  glow.addColorStop(1, "rgba(255,150,70,0)");
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(x, y - 12, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3f7d3a"; ctx.lineWidth = 4;
  for (let stem = -2; stem <= 2; stem++) {
    ctx.beginPath();
    ctx.moveTo(x + stem * 8, y + 8);
    ctx.quadraticCurveTo(x + stem * 13, y - 16, x + stem * 17, y - 34 - Math.abs(stem) * -4);
    ctx.stroke();
    ctx.fillStyle = "#ff9a3c";
    ctx.beginPath();
    ctx.arc(x + stem * 17, y - 38 + Math.abs(stem) * 5 + Math.sin(time * 3 + stem) * 2,
      7, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Dotted breadcrumbs from the courier toward the next route point.
export function drawRouteBreadcrumbs(ctx, route, player, time) {
  if (!route.length) return;
  ctx.fillStyle = "rgba(255,240,200,0.95)";
  let remaining = 900, previous = [player.x, player.y];
  for (const point of route) {
    const segment = Math.hypot(point[0] - previous[0], point[1] - previous[1]);
    const steps = Math.floor(segment / 54);
    for (let i = 1; i <= steps && remaining > 0; i++) {
      const t = i / (steps + 1);
      const x = previous[0] + (point[0] - previous[0]) * t;
      const y = previous[1] + (point[1] - previous[1]) * t;
      const pulse = 0.7 + Math.sin(time * 4 - remaining * 0.012) * 0.3;
      ctx.globalAlpha = Math.min(1, remaining / 500) * pulse;
      ctx.beginPath(); ctx.arc(x, y, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "rgba(140,90,30,0.8)"; ctx.lineWidth = 2; ctx.stroke();
      remaining -= 54;
    }
    previous = point;
    if (remaining <= 0) break;
  }
  ctx.globalAlpha = 1;
}

export function drawObjectiveBeacon(ctx, target, time) {
  const beam = ctx.createLinearGradient(target[0], target[1] - 340, target[0], target[1]);
  beam.addColorStop(0, "rgba(255,217,138,0)");
  beam.addColorStop(1, "rgba(255,217,138,0.55)");
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(target[0] - 26, target[1]);
  ctx.lineTo(target[0] - 9, target[1] - 340);
  ctx.lineTo(target[0] + 9, target[1] - 340);
  ctx.lineTo(target[0] + 26, target[1]);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.9)"; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(target[0], target[1], 44 + Math.sin(time * 3.4) * 8, 16, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "#ffd98a";
  ctx.save(); ctx.translate(target[0], target[1] - 356 + Math.sin(time * 3) * 7); ctx.rotate(Math.PI / 4);
  ctx.fillRect(-13, -13, 26, 26); ctx.restore();
}
