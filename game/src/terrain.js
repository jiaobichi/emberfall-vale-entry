// Terrain painting: the whole vale is painted once onto an offscreen canvas
// at half scale, then the camera blits the visible slice each frame. Scatter
// (trees, rocks, flowers) is generated here as data so actors can y-sort
// against it and collide with the solid pieces.

import {
  WORLD, ROADS, RIVER, LAKE, HOUSES, seededRandom, distanceToRoads,
  distanceToSegment, inLake,
} from "./world-data.js";

const SCALE = 0.5;

function blob(ctx, x, y, rx, ry, color, rand) {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const wobble = 0.82 + rand() * 0.36;
    const px = x + Math.cos(a) * rx * wobble, py = y + Math.sin(a) * ry * wobble;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill();
}

function strokePath(ctx, points, width, color) {
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.lineJoin = "round"; ctx.lineCap = "round";
  ctx.beginPath();
  points.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
  ctx.stroke();
}

export function paintTerrain() {
  const canvas = document.createElement("canvas");
  canvas.width = WORLD.width * SCALE;
  canvas.height = WORLD.height * SCALE;
  const ctx = canvas.getContext("2d");
  ctx.scale(SCALE, SCALE);
  const rand = seededRandom(20261224);

  // Base meadow with large soft patches of varied green.
  ctx.fillStyle = "#7fae57";
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);
  const meadowTones = ["#86b45e", "#76a34f", "#8fbc66", "#6f9c4c", "#97c26e"];
  for (let i = 0; i < 900; i++)
    blob(ctx, rand() * WORLD.width, rand() * WORLD.height,
      90 + rand() * 260, 60 + rand() * 170, meadowTones[i % meadowTones.length], rand);

  // Regions: pinewood shade, crystal-cave rock, Sunspire snow, coast sand.
  blob(ctx, 1450, 1280, 720, 560, "#5d8a4a", rand);
  blob(ctx, 680, 660, 560, 460, "#8b8d84", rand);
  blob(ctx, 4350, 780, 760, 600, "#9aa39b", rand);
  blob(ctx, 4350, 720, 480, 380, "#e8eef2", rand);
  blob(ctx, 4350, 700, 260, 210, "#f7fafc", rand);
  blob(ctx, 4900, 2400, 420, 1150, "#e6d29a", rand);
  blob(ctx, 4250, 3250, 640, 380, "#e0cb92", rand);
  blob(ctx, 3050, 620, 430, 330, "#7c9a58", rand);

  // Windmill Fields: striped crop plots.
  const crops = ["#d9b95c", "#c9a94e", "#a9bd5f", "#e3c878"];
  for (let row = 0; row < 4; row++)
    for (let col = 0; col < 4; col++) {
      ctx.fillStyle = crops[(row + col) % crops.length];
      ctx.save();
      ctx.translate(1380 + col * 190, 2050 + row * 150);
      ctx.rotate(-0.06);
      ctx.fillRect(-86, -64, 172, 128);
      ctx.strokeStyle = "rgba(90,70,30,0.25)"; ctx.lineWidth = 3;
      for (let line = -70; line < 80; line += 18) {
        ctx.beginPath(); ctx.moveTo(line, -64); ctx.lineTo(line, 64); ctx.stroke();
      }
      ctx.restore();
    }

  // The sea along the east edge and the south shore.
  const sea = ctx.createLinearGradient(4620, 0, WORLD.width, 0);
  sea.addColorStop(0, "#7fc4c9"); sea.addColorStop(0.35, "#4b96b4"); sea.addColorStop(1, "#2f6f96");
  ctx.fillStyle = sea;
  ctx.beginPath();
  ctx.moveTo(4780, 0);
  for (let y = 0; y <= WORLD.height; y += 190)
    ctx.lineTo(4780 + Math.sin(y / 420) * 90 + rand() * 40, y);
  ctx.lineTo(WORLD.width, WORLD.height); ctx.lineTo(WORLD.width, 0);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#8fd0d4";
  ctx.fillRect(0, 3620, WORLD.width, 180);
  // The lighthouse stands on its own sandy point above the waves.
  blob(ctx, 4880, 2110, 190, 150, "#e6d29a", rand);
  blob(ctx, 4880, 2090, 130, 105, "#8fbc66", rand);

  // River from Sunspire down to Mirror Lake, then the lake itself.
  strokePath(ctx, RIVER, 74, "#5fa8bd");
  strokePath(ctx, RIVER, 52, "#79bfd2");
  strokePath(ctx, RIVER, 20, "#a5dbe8");
  const lakeGrad = ctx.createRadialGradient(LAKE.x - 120, LAKE.y - 90, 60, LAKE.x, LAKE.y, LAKE.rx);
  lakeGrad.addColorStop(0, "#a8dfe8"); lakeGrad.addColorStop(0.6, "#6db8cc"); lakeGrad.addColorStop(1, "#478fae");
  ctx.fillStyle = "#e6d29a";
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 34, LAKE.ry + 30, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = lakeGrad;
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,0.5)"; ctx.lineWidth = 4;
  for (let i = 0; i < 26; i++) {
    const x = LAKE.x + (rand() - 0.5) * LAKE.rx * 1.5;
    const y = LAKE.y + (rand() - 0.5) * LAKE.ry * 1.4;
    if (!inLake(x, y, -40)) continue;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + rand() * 50, y); ctx.stroke();
  }

  // Roads: dark edge, warm dirt, pale centre wear.
  for (const [, , points] of ROADS) strokePath(ctx, points, 62, "#9a7c50");
  for (const [, , points] of ROADS) strokePath(ctx, points, 50, "#c8a66b");
  for (const [, , points] of ROADS) strokePath(ctx, points, 30, "#d6b87e");

  // Village and harbor plazas.
  blob(ctx, 900, 2950, 300, 240, "#cbb083", rand);
  blob(ctx, 4250, 3050, 300, 240, "#c4a878", rand);
  blob(ctx, 3050, 620, 190, 150, "#b9a888", rand);
  blob(ctx, 4350, 780, 170, 140, "#dfe7ec", rand);

  // Flower drifts and grass flecks over everything green.
  const petalColors = ["#f6d365", "#ef9bb4", "#ffffff", "#c39bd3"];
  for (let i = 0; i < 2600; i++) {
    const x = rand() * WORLD.width, y = rand() * WORLD.height;
    if (inLake(x, y, 20) || x > 4700) continue;
    ctx.fillStyle = petalColors[i % petalColors.length];
    ctx.globalAlpha = 0.75;
    ctx.beginPath(); ctx.arc(x, y, 3.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  return canvas;
}

export function scatterWorld() {
  const rand = seededRandom(987654);
  const trees = [], rocks = [], lamps = [], crystals = [];
  const clearOf = (x, y, pad) =>
    distanceToRoads(x, y) > pad && !inLake(x, y, 30) && x < 4680 &&
    HOUSES.every((h) => Math.hypot(x - h.x, y - h.y) > 150);

  // Pinewood and cave country grow dense; meadows stay open.
  for (let i = 0; i < 1500 && trees.length < 640; i++) {
    const x = 120 + rand() * (WORLD.width - 240);
    const y = 120 + rand() * (WORLD.height - 240);
    const pineDensity = Math.exp(-((x - 1400) ** 2 + (y - 1250) ** 2) / 900000);
    const snowLine = Math.hypot(x - 4350, y - 720) < 430;
    if (snowLine || !clearOf(x, y, 66)) continue;
    if (rand() > 0.16 + pineDensity * 0.84) continue;
    trees.push({ x, y, size: 0.8 + rand() * 0.7, pine: rand() < 0.35 + pineDensity * 0.6,
      hue: rand() });
  }
  for (let i = 0; i < 700 && rocks.length < 190; i++) {
    const x = 100 + rand() * (WORLD.width - 200);
    const y = 100 + rand() * (WORLD.height - 200);
    const rocky = Math.hypot(x - 680, y - 660) < 620 || Math.hypot(x - 4350, y - 780) < 760;
    if (!clearOf(x, y, 58) || rand() > (rocky ? 0.85 : 0.18)) continue;
    rocks.push({ x, y, size: 0.6 + rand() * 1.1, seed: rand() });
  }
  for (let i = 0; i < 46; i++) {
    const a = rand() * Math.PI * 2, r = 60 + rand() * 330;
    crystals.push({ x: 680 + Math.cos(a) * r, y: 660 + Math.sin(a) * r * 0.8,
      size: 0.7 + rand() * 1.2, hue: rand() });
  }
  // Lantern posts along the roads, spaced by walking each polyline.
  for (const [, , points] of ROADS) {
    let travelled = 0;
    for (let i = 0; i + 1 < points.length; i++) {
      const [ax, ay] = points[i], [bx, by] = points[i + 1];
      const len = Math.hypot(bx - ax, by - ay);
      for (let d = 260 - (travelled % 520); d < len; d += 520) {
        const t = d / len;
        lamps.push({ x: ax + (bx - ax) * t + 44, y: ay + (by - ay) * t + 30 });
      }
      travelled += len;
    }
  }
  return { trees, rocks, lamps, crystals };
}

export function drawTerrainSlice(ctx, terrain, camera, viewW, viewH) {
  const sx = Math.max(0, camera.x - viewW / 2), sy = Math.max(0, camera.y - viewH / 2);
  const ex = Math.min(WORLD.width, camera.x + viewW / 2);
  const ey = Math.min(WORLD.height, camera.y + viewH / 2);
  ctx.fillStyle = "#79a85b";
  ctx.fillRect(camera.x - viewW / 2, camera.y - viewH / 2, viewW, viewH);
  ctx.drawImage(terrain, sx * SCALE, sy * SCALE, (ex - sx) * SCALE, (ey - sy) * SCALE,
    sx, sy, ex - sx, ey - sy);
}

export { distanceToSegment };
