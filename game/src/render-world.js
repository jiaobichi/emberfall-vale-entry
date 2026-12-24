// World rendering: trees, houses, and every landmark building, drawn in
// y-order with the actors so the courier walks behind roofs and tree crowns.

import { HOUSES, LANDMARKS } from "./world-data.js";

const visible = (x, y, cam, w, h, pad = 220) =>
  x > cam.x - w / 2 - pad && x < cam.x + w / 2 + pad &&
  y > cam.y - h / 2 - pad && y < cam.y + h / 2 + pad;

function shadow(ctx, x, y, rx, ry) {
  ctx.fillStyle = "rgba(30,45,25,0.28)";
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawTree(ctx, tree, time) {
  const sway = Math.sin(time * 0.9 + tree.x * 0.01) * 2;
  shadow(ctx, tree.x + 14, tree.y + 8, 34 * tree.size, 12 * tree.size);
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(tree.x - 5 * tree.size, tree.y - 26 * tree.size, 10 * tree.size, 30 * tree.size);
  if (tree.pine) {
    const greens = ["#2f6242", "#386f4a", "#418052"];
    for (let tier = 0; tier < 3; tier++) {
      const w = (52 - tier * 13) * tree.size, top = tree.y - (58 + tier * 34) * tree.size;
      ctx.fillStyle = greens[tier];
      ctx.beginPath();
      ctx.moveTo(tree.x - w + sway * tier * 0.4, top + 44 * tree.size);
      ctx.lineTo(tree.x + sway, top);
      ctx.lineTo(tree.x + w + sway * tier * 0.4, top + 44 * tree.size);
      ctx.closePath(); ctx.fill();
    }
  } else {
    const tones = tree.hue > 0.82 ? ["#d98a4a", "#e8a558", "#f0bc72"]
      : ["#4a7d3a", "#5c9448", "#74ad58"];
    tones.forEach((tone, i) => {
      ctx.fillStyle = tone;
      ctx.beginPath();
      ctx.arc(tree.x + (i - 1) * 22 * tree.size + sway, tree.y - (52 + (i === 1 ? 20 : 0)) * tree.size,
        (34 - i * 3) * tree.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

export function drawRock(ctx, rock) {
  shadow(ctx, rock.x + 8, rock.y + 6, 30 * rock.size, 10 * rock.size);
  ctx.fillStyle = rock.seed > 0.5 ? "#8d9299" : "#7c8288";
  ctx.beginPath();
  ctx.moveTo(rock.x - 30 * rock.size, rock.y);
  ctx.lineTo(rock.x - 14 * rock.size, rock.y - 30 * rock.size);
  ctx.lineTo(rock.x + 12 * rock.size, rock.y - 38 * rock.size);
  ctx.lineTo(rock.x + 30 * rock.size, rock.y - 8 * rock.size);
  ctx.lineTo(rock.x + 18 * rock.size, rock.y + 4 * rock.size);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.beginPath();
  ctx.moveTo(rock.x - 14 * rock.size, rock.y - 30 * rock.size);
  ctx.lineTo(rock.x + 12 * rock.size, rock.y - 38 * rock.size);
  ctx.lineTo(rock.x + 4 * rock.size, rock.y - 14 * rock.size);
  ctx.closePath(); ctx.fill();
}

export function drawCrystal(ctx, crystal, time) {
  const glow = 0.55 + Math.sin(time * 2 + crystal.x) * 0.2;
  ctx.fillStyle = `rgba(150,220,255,${glow * 0.35})`;
  ctx.beginPath(); ctx.arc(crystal.x, crystal.y - 18 * crystal.size, 34 * crystal.size, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = crystal.hue > 0.5 ? "#8fd8f2" : "#c39bd3";
  ctx.beginPath();
  ctx.moveTo(crystal.x - 12 * crystal.size, crystal.y);
  ctx.lineTo(crystal.x, crystal.y - 52 * crystal.size);
  ctx.lineTo(crystal.x + 13 * crystal.size, crystal.y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.moveTo(crystal.x, crystal.y - 52 * crystal.size);
  ctx.lineTo(crystal.x + 5 * crystal.size, crystal.y);
  ctx.lineTo(crystal.x - 3 * crystal.size, crystal.y);
  ctx.closePath(); ctx.fill();
}

export function drawLamp(ctx, lamp, darkness) {
  ctx.strokeStyle = "#4c3a26"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(lamp.x, lamp.y); ctx.lineTo(lamp.x, lamp.y - 52); ctx.stroke();
  if (darkness > 0.12) {
    const glow = ctx.createRadialGradient(lamp.x, lamp.y - 58, 2, lamp.x, lamp.y - 58, 90);
    glow.addColorStop(0, `rgba(255,205,110,${0.75 * darkness})`);
    glow.addColorStop(1, "rgba(255,205,110,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 58, 90, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = "#ffd98a";
  ctx.beginPath(); ctx.arc(lamp.x, lamp.y - 58, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#4c3a26"; ctx.lineWidth = 2.5; ctx.stroke();
}

export function drawHouse(ctx, house, darkness) {
  const { x, y, w, h } = house;
  shadow(ctx, x + 16, y + h / 2 + 8, w * 0.62, 18);
  ctx.fillStyle = house.wall;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.strokeStyle = "rgba(90,64,40,0.5)"; ctx.lineWidth = 3;
  ctx.strokeRect(x - w / 2, y - h / 2, w, h);
  // Roof with a ridge and shingle lines.
  ctx.fillStyle = house.roof;
  ctx.beginPath();
  ctx.moveTo(x - w / 2 - 16, y - h / 2 + 6);
  ctx.lineTo(x, y - h / 2 - 52);
  ctx.lineTo(x + w / 2 + 16, y - h / 2 + 6);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(0,0,0,0.22)"; ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const t = i / 4, yy = y - h / 2 - 52 + 58 * t;
    ctx.beginPath();
    ctx.moveTo(x - (w / 2 + 16) * t, yy); ctx.lineTo(x + (w / 2 + 16) * t, yy); ctx.stroke();
  }
  // Door, windows (lit at night), chimney smoke handled by caller particles.
  ctx.fillStyle = "#6b4a2f";
  ctx.fillRect(x - 13, y + h / 2 - 46, 26, 46);
  ctx.fillStyle = darkness > 0.25 ? "#ffd98a" : "#bfe0ea";
  ctx.fillRect(x - w / 2 + 14, y - 12, 22, 24);
  ctx.fillRect(x + w / 2 - 36, y - 12, 22, 24);
  ctx.strokeStyle = "#6b4a2f"; ctx.lineWidth = 2.5;
  ctx.strokeRect(x - w / 2 + 14, y - 12, 22, 24);
  ctx.strokeRect(x + w / 2 - 36, y - 12, 22, 24);
  ctx.fillStyle = "#8d6e63";
  ctx.fillRect(x + w / 4, y - h / 2 - 58, 18, 34);
}

function drawWindmill(ctx, x, y, time) {
  shadow(ctx, x + 20, y + 10, 74, 20);
  ctx.fillStyle = "#efe3cb";
  ctx.beginPath();
  ctx.moveTo(x - 46, y + 60); ctx.lineTo(x - 26, y - 130);
  ctx.lineTo(x + 26, y - 130); ctx.lineTo(x + 46, y + 60);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#b5523c";
  ctx.beginPath();
  ctx.moveTo(x - 38, y - 126); ctx.lineTo(x, y - 182); ctx.lineTo(x + 38, y - 126);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(x - 14, y + 12, 28, 48);
  ctx.fillStyle = "#bfe0ea"; ctx.fillRect(x - 11, y - 88, 22, 26);
  const angle = time * 0.55;
  ctx.save(); ctx.translate(x, y - 118); ctx.rotate(angle);
  for (let blade = 0; blade < 4; blade++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillStyle = "#f7efdc";
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(16, -128); ctx.lineTo(44, -128); ctx.lineTo(10, 0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(107,74,47,0.6)"; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "#6b4a2f";
  ctx.beginPath(); ctx.arc(x, y - 118, 11, 0, Math.PI * 2); ctx.fill();
}

function drawLighthouse(ctx, x, y, time, lit, darkness) {
  shadow(ctx, x + 24, y + 12, 70, 20);
  for (let band = 0; band < 5; band++) {
    const wBottom = 52 - band * 5, wTop = 52 - (band + 1) * 5;
    const yBottom = y + 70 - band * 52, yTop = yBottom - 52;
    ctx.fillStyle = band % 2 ? "#f4efe4" : "#c04a3a";
    ctx.beginPath();
    ctx.moveTo(x - wBottom, yBottom); ctx.lineTo(x - wTop, yTop);
    ctx.lineTo(x + wTop, yTop); ctx.lineTo(x + wBottom, yBottom);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = "#33414f"; ctx.fillRect(x - 34, y - 218, 68, 16);
  ctx.fillStyle = lit || darkness > 0.3 ? "#ffe9a8" : "#bfe0ea";
  ctx.fillRect(x - 22, y - 252, 44, 36);
  ctx.fillStyle = "#c04a3a";
  ctx.beginPath();
  ctx.moveTo(x - 34, y - 250); ctx.lineTo(x, y - 292); ctx.lineTo(x + 34, y - 250);
  ctx.closePath(); ctx.fill();
  if (lit || darkness > 0.3) {
    const sweep = Math.sin(time * 0.45) * 0.7;
    ctx.save(); ctx.translate(x, y - 234); ctx.rotate(sweep);
    const beam = ctx.createLinearGradient(0, 0, 620, 0);
    beam.addColorStop(0, "rgba(255,233,168,0.5)");
    beam.addColorStop(1, "rgba(255,233,168,0)");
    ctx.fillStyle = beam;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(620, -86); ctx.lineTo(620, 86);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

function drawObservatory(ctx, x, y, time) {
  shadow(ctx, x + 24, y + 14, 104, 26);
  ctx.fillStyle = "#d9d2c2"; ctx.fillRect(x - 86, y - 40, 172, 104);
  ctx.strokeStyle = "rgba(80,70,55,0.5)"; ctx.lineWidth = 3;
  ctx.strokeRect(x - 86, y - 40, 172, 104);
  ctx.fillStyle = "#31456e";
  ctx.beginPath(); ctx.arc(x, y - 40, 88, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f7efdc";
  for (let i = 0; i < 14; i++) {
    const a = Math.PI + (i / 13) * Math.PI;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * 62, y - 40 + Math.sin(a) * 62, 2.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.save(); ctx.translate(x + 30, y - 96); ctx.rotate(-0.62 + Math.sin(time * 0.2) * 0.05);
  ctx.fillStyle = "#c9a44e"; ctx.fillRect(-14, -118, 28, 128);
  ctx.fillStyle = "#8a6d2f"; ctx.fillRect(-19, -128, 38, 18);
  ctx.restore();
  ctx.fillStyle = "#6b4a2f"; ctx.fillRect(x - 16, y + 14, 32, 50);
  ctx.fillStyle = "#ffe9a8";
  ctx.fillRect(x - 64, y - 6, 24, 28); ctx.fillRect(x + 42, y - 6, 24, 28);
}

function drawPeakShrine(ctx, x, y, time, beaconLit) {
  // Stone steps and pillars around the beacon bowl.
  ctx.fillStyle = "#aab3ba";
  ctx.beginPath(); ctx.ellipse(x, y + 46, 130, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#c3ccd2";
  ctx.beginPath(); ctx.ellipse(x, y + 34, 96, 26, 0, 0, Math.PI * 2); ctx.fill();
  for (const dx of [-104, -58, 58, 104]) {
    ctx.fillStyle = "#98a2ab"; ctx.fillRect(x + dx - 11, y - 66, 22, 104);
    ctx.fillStyle = "#c3ccd2"; ctx.fillRect(x + dx - 16, y - 78, 32, 14);
  }
  ctx.fillStyle = "#5d4a3a";
  ctx.beginPath();
  ctx.moveTo(x - 44, y - 6); ctx.lineTo(x + 44, y - 6);
  ctx.lineTo(x + 24, y + 30); ctx.lineTo(x - 24, y + 30);
  ctx.closePath(); ctx.fill();
  if (beaconLit) {
    const flicker = Math.sin(time * 9) * 6;
    const flame = ctx.createRadialGradient(x, y - 40, 4, x, y - 40, 120);
    flame.addColorStop(0, "rgba(255,240,190,0.95)");
    flame.addColorStop(0.4, "rgba(255,160,60,0.75)");
    flame.addColorStop(1, "rgba(255,120,40,0)");
    ctx.fillStyle = flame;
    ctx.beginPath(); ctx.arc(x, y - 40, 120, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9a3c";
    ctx.beginPath();
    ctx.moveTo(x - 30, y - 8);
    ctx.quadraticCurveTo(x - 12, y - 78 + flicker, x, y - 112 + flicker);
    ctx.quadraticCurveTo(x + 16, y - 72, x + 30, y - 8);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffe9a8";
    ctx.beginPath();
    ctx.moveTo(x - 15, y - 8);
    ctx.quadraticCurveTo(x, y - 66 + flicker, x + 15, y - 8);
    ctx.closePath(); ctx.fill();
  }
}

function drawAqueduct(ctx, x, y) {
  ctx.fillStyle = "#b9a888";
  for (let i = -2; i <= 2; i++) ctx.fillRect(x + i * 108 - 20, y - 30, 40, 128);
  ctx.fillRect(x - 292, y - 66, 584, 38);
  ctx.fillStyle = "#a08c68"; ctx.fillRect(x - 292, y - 80, 584, 16);
  ctx.fillStyle = "#7fae57";
  for (let i = -2; i < 2; i++) {
    ctx.beginPath(); ctx.arc(x + i * 108 + 54, y + 30, 40, Math.PI, 0); ctx.fill();
  }
  ctx.fillStyle = "#79bfd2"; ctx.fillRect(x - 292, y - 74, 584, 7);
}

function drawCaveMouth(ctx, x, y, time) {
  shadow(ctx, x + 18, y + 16, 120, 26);
  ctx.fillStyle = "#6f7479";
  ctx.beginPath();
  ctx.moveTo(x - 150, y + 60); ctx.lineTo(x - 96, y - 110);
  ctx.lineTo(x + 30, y - 158); ctx.lineTo(x + 140, y - 60);
  ctx.lineTo(x + 152, y + 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#232a30";
  ctx.beginPath(); ctx.ellipse(x, y + 18, 62, 76, 0, Math.PI, 0);
  ctx.lineTo(x + 62, y + 60); ctx.lineTo(x - 62, y + 60); ctx.closePath(); ctx.fill();
  ctx.fillStyle = `rgba(143,216,242,${0.5 + Math.sin(time * 2.4) * 0.25})`;
  ctx.beginPath(); ctx.arc(x - 24, y - 6, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 30, y + 16, 4, 0, Math.PI * 2); ctx.fill();
}

function drawHarborDock(ctx, x, y, time) {
  ctx.fillStyle = "#8a6a45";
  ctx.fillRect(x + 130, y - 14, 330, 30);
  ctx.strokeStyle = "rgba(60,40,20,0.55)"; ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo(x + 150 + i * 38, y - 14); ctx.lineTo(x + 150 + i * 38, y + 16); ctx.stroke();
  }
  for (const [bx, by, sail] of [[x + 250, y + 96, "#f4efe4"], [x + 390, y - 92, "#e8a558"]]) {
    const bob = Math.sin(time * 1.6 + bx) * 4;
    ctx.fillStyle = "#7a4a30";
    ctx.beginPath();
    ctx.moveTo(bx - 58, by + bob); ctx.lineTo(bx + 58, by + bob);
    ctx.lineTo(bx + 36, by + 26 + bob); ctx.lineTo(bx - 36, by + 26 + bob);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#5d3a22"; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(bx, by + bob); ctx.lineTo(bx, by - 96 + bob); ctx.stroke();
    ctx.fillStyle = sail;
    ctx.beginPath();
    ctx.moveTo(bx + 4, by - 92 + bob); ctx.lineTo(bx + 52, by - 8 + bob);
    ctx.lineTo(bx + 4, by - 8 + bob); ctx.closePath(); ctx.fill();
  }
}

export function landmarkDrawables(state) {
  const items = [];
  for (const mark of LANDMARKS) {
    items.push({ y: mark.y + 60, draw: (ctx, cam, w, h) => {
      if (!visible(mark.x, mark.y, cam, w, h, 520)) return;
      if (mark.kind === "windmill") drawWindmill(ctx, mark.x, mark.y, state.time);
      else if (mark.kind === "lighthouse")
        drawLighthouse(ctx, mark.x, mark.y, state.time, state.questIndex > 2, state.darkness);
      else if (mark.kind === "observatory") drawObservatory(ctx, mark.x, mark.y, state.time);
      else if (mark.kind === "peak")
        drawPeakShrine(ctx, mark.x, mark.y, state.time, state.questIndex > 4);
      else if (mark.kind === "ruins") drawAqueduct(ctx, mark.x, mark.y);
      else if (mark.kind === "caves") drawCaveMouth(ctx, mark.x, mark.y, state.time);
      else if (mark.kind === "harbor") drawHarborDock(ctx, mark.x, mark.y, state.time);
    }});
  }
  return items;
}

export function collectWorldDrawables(state, scatter) {
  const items = [];
  for (const tree of scatter.trees)
    items.push({ y: tree.y, draw: (ctx, cam, w, h) => {
      if (visible(tree.x, tree.y, cam, w, h)) drawTree(ctx, tree, state.time);
    }});
  for (const rock of scatter.rocks)
    items.push({ y: rock.y, draw: (ctx, cam, w, h) => {
      if (visible(rock.x, rock.y, cam, w, h)) drawRock(ctx, rock);
    }});
  for (const crystal of scatter.crystals)
    items.push({ y: crystal.y, draw: (ctx, cam, w, h) => {
      if (visible(crystal.x, crystal.y, cam, w, h)) drawCrystal(ctx, crystal, state.time);
    }});
  for (const lamp of scatter.lamps)
    items.push({ y: lamp.y, draw: (ctx, cam, w, h) => {
      if (visible(lamp.x, lamp.y, cam, w, h)) drawLamp(ctx, lamp, state.darkness);
    }});
  for (const house of HOUSES)
    items.push({ y: house.y + house.h / 2, draw: (ctx, cam, w, h) => {
      if (visible(house.x, house.y, cam, w, h, 320)) drawHouse(ctx, house, state.darkness);
    }});
  items.push(...landmarkDrawables(state));
  return items;
}
