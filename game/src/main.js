// Emberfall Vale — main loop. An open-world courier adventure: cross the
// vale on foot or by bramble-cart, follow road routes between landmarks,
// finish the lantern task chain, gather star shards and discover every place.

import {
  WORLD, LANDMARKS, QUESTS, VILLAGERS, HERBS, SHARDS, HOUSES,
  findRoute, nearestRoadNode, inLake, distanceToRoads,
} from "./world-data.js";
import { paintTerrain, scatterWorld, drawTerrainSlice } from "./terrain.js";
import { collectWorldDrawables } from "./render-world.js";
import {
  drawCourier, drawCart, drawVillager, drawWisp, drawShard, drawHerb,
  drawRouteBreadcrumbs, drawObjectiveBeacon,
} from "./render-actors.js";
import {
  drawQuestCard, drawCompass, drawStatusBar, drawMinimap, drawFullMap,
  drawToast, drawDialogue, drawRegionBanner,
} from "./hud.js";
import { ValeAudio } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const audio = new ValeAudio();
const terrain = paintTerrain();
const scatter = scatterWorld();

const state = {
  time: 0, playing: false, mapOpen: false, paused: false,
  player: { x: 900, y: 3060, faceX: 0, faceY: -1, moving: false },
  cart: { x: 1040, y: 2960, angle: -0.5, speed: 0, wheel: 0 },
  driving: false, nearCart: false,
  camera: { x: 900, y: 2950 }, cameraAngle: 0, zoom: 0.92,
  questIndex: 0, herbs: 0, shards: 0, hearts: 5, stamina: 1,
  discovered: new Set(["village"]), route: [], routeNode: "",
  waypoint: null, toast: null, dialogue: null, banner: null,
  dayPhase: 0.36, darkness: 0, raining: false, hurtCooldown: 0,
  collectedShards: new Set(), collectedHerbs: new Set(),
  villagers: VILLAGERS.map((v) => ({ ...v, wander: Math.random() * 6 })),
  wisps: [
    { x: 1280, y: 1120, seed: 1 }, { x: 860, y: 820, seed: 2 },
    { x: 3100, y: 1560, seed: 3 }, { x: 3900, y: 1180, seed: 4 },
    { x: 2260, y: 1760, seed: 5 },
  ],
  particles: [],
};

const keys = new Set();
const currentQuest = () => QUESTS[Math.min(state.questIndex, QUESTS.length - 1)];

function toast(text, seconds = 4.2) {
  state.toast = { text, ttl: seconds, total: seconds };
}

function refreshRoute(force = false) {
  const quest = currentQuest();
  const fromNode = nearestRoadNode(state.player.x, state.player.y);
  const goalNode = state.waypoint
    ? nearestRoadNode(state.waypoint[0], state.waypoint[1]) : quest.node;
  const key = `${fromNode}>${goalNode}>${state.questIndex}>${state.waypoint}`;
  if (!force && key === state.routeNode) return;
  state.routeNode = key;
  const route = findRoute(fromNode, goalNode);
  // Drop leading road points already behind the courier so the breadcrumbs
  // and the map dashes always lead forward.
  while (route.length > 1) {
    const here = Math.hypot(state.player.x - route[0][0], state.player.y - route[0][1]);
    const next = Math.hypot(state.player.x - route[1][0], state.player.y - route[1][1]);
    if (next < here - 40) route.shift(); else break;
  }
  state.route = route;
}

function completeQuest() {
  const quest = currentQuest();
  audio.questDone();
  toast(quest.done, 5.2);
  state.questIndex = Math.min(state.questIndex + 1, QUESTS.length);
  state.waypoint = null;
  refreshRoute(true);
  burst(state.player.x, state.player.y - 40, "#ffd98a", 42);
}

function burst(x, y, color, count) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2, speed = 40 + Math.random() * 150;
    state.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 60,
      ttl: 0.7 + Math.random() * 0.7, color, size: 2.5 + Math.random() * 3.5,
    });
  }
}

function collide(x, y, radius) {
  x = Math.max(70, Math.min(WORLD.width - 70, x));
  y = Math.max(70, Math.min(WORLD.height - 70, y));
  if (inLake(x, y, -radius)) {
    const dx = x - 2650, dy = y - 2820;
    const scale = 1.04 / Math.sqrt((dx / 470) ** 2 + (dy / 300) ** 2);
    x = 2650 + dx * scale; y = 2820 + dy * scale;
  }
  for (const house of HOUSES) {
    const dx = x - house.x, dy = y - house.y;
    if (Math.abs(dx) < house.w / 2 + radius && Math.abs(dy) < house.h / 2 + radius * 0.6) {
      if (Math.abs(dx) / house.w > Math.abs(dy) / house.h)
        x = house.x + Math.sign(dx || 1) * (house.w / 2 + radius);
      else y = house.y + Math.sign(dy || 1) * (house.h / 2 + radius * 0.6);
    }
  }
  for (const tree of scatter.trees) {
    const dx = x - tree.x, dy = y - tree.y, d2 = dx * dx + dy * dy;
    if (d2 < 30 * 30 && d2 > 0.01) {
      const d = Math.sqrt(d2);
      x = tree.x + (dx / d) * 30; y = tree.y + (dy / d) * 30;
    }
  }
  return [x, y];
}

function updatePlayer(dt) {
  const p = state.player;
  let ix = (keys.has("d") || keys.has("arrowright") ? 1 : 0) -
           (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
  let iy = (keys.has("s") || keys.has("arrowdown") ? 1 : 0) -
           (keys.has("w") || keys.has("arrowup") ? 1 : 0);
  const len = Math.hypot(ix, iy);
  if (len > 0) { ix /= len; iy /= len; p.faceX = ix; p.faceY = iy; }
  p.moving = len > 0;

  if (state.driving) {
    const cart = state.cart;
    const onRoad = distanceToRoads(cart.x, cart.y) < 46;
    const maxSpeed = onRoad ? 640 : 360;
    if (len > 0) {
      const target = Math.atan2(iy, ix);
      let turn = ((target - cart.angle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      cart.angle += Math.max(-2.6 * dt, Math.min(2.6 * dt, turn));
      cart.speed = Math.min(maxSpeed, cart.speed + 420 * dt);
    } else {
      cart.speed = Math.max(0, cart.speed - 380 * dt);
    }
    const nx = cart.x + Math.cos(cart.angle) * cart.speed * dt;
    const ny = cart.y + Math.sin(cart.angle) * cart.speed * dt;
    [cart.x, cart.y] = collide(nx, ny, 34);
    cart.wheel += (cart.speed * dt) / 15;
    p.x = cart.x; p.y = cart.y;
    p.faceX = Math.cos(cart.angle); p.faceY = Math.sin(cart.angle);
    p.moving = cart.speed > 20;
    audio.setEngine(true, cart.speed);
  } else {
    audio.setEngine(false, 0);
    const sprinting = keys.has("shift") && state.stamina > 0.02 && len > 0;
    state.stamina = Math.max(0, Math.min(1,
      state.stamina + (sprinting ? -0.32 : 0.2) * dt));
    const speed = sprinting ? 425 : 272;
    [p.x, p.y] = collide(p.x + ix * speed * dt, p.y + iy * speed * dt, 20);
  }
  state.nearCart = !state.driving &&
    Math.hypot(p.x - state.cart.x, p.y - state.cart.y) < 105;
}

function updateWorld(dt) {
  // Day cycle: dawn 0.25, noon 0.5, dusk 0.75, midnight 0.
  state.dayPhase = (state.dayPhase + dt / 300) % 1;
  const sun = Math.sin((state.dayPhase - 0.25) * Math.PI * 2);
  state.darkness = Math.max(0, Math.min(0.82, 0.45 - sun * 0.75));
  state.raining = (state.time % 170) > 138;

  for (const villager of state.villagers) {
    villager.wander -= dt;
    if (villager.wander < 0) {
      villager.wander = 2 + Math.random() * 4;
      villager.tx = villager.home[0] + (Math.random() - 0.5) * 190;
      villager.ty = villager.home[1] + (Math.random() - 0.5) * 130;
    }
    if (villager.tx !== undefined) {
      const dx = villager.tx - villager.x, dy = villager.ty - villager.y;
      const d = Math.hypot(dx, dy);
      if (d > 6) { villager.x += (dx / d) * 42 * dt; villager.y += (dy / d) * 42 * dt; }
    }
  }

  state.hurtCooldown = Math.max(0, state.hurtCooldown - dt);
  for (const wisp of state.wisps) {
    const dx = state.player.x - wisp.x, dy = state.player.y - wisp.y;
    const d = Math.hypot(dx, dy);
    const bold = state.darkness > 0.35 ? 430 : 300;
    if (state.playing && d < bold && d > 54) {
      const speed = state.driving ? 120 : 168;
      wisp.x += (dx / d) * speed * dt;
      wisp.y += (dy / d) * speed * dt;
    } else {
      wisp.x += Math.sin(state.time * 0.7 + wisp.seed * 8) * 22 * dt;
      wisp.y += Math.cos(state.time * 0.9 + wisp.seed * 5) * 18 * dt;
    }
    if (state.playing && d < 56 && state.hurtCooldown === 0 && !state.driving) {
      state.hearts -= 1;
      state.hurtCooldown = 1.4;
      audio.hurt();
      burst(state.player.x, state.player.y - 34, "#c39bd3", 18);
      toast(state.hearts > 0 ? "A thorn wisp stings you! Keep to the lantern light."
        : "The wisps overwhelm you… you wake in Ember Village.");
      if (state.hearts <= 0) {
        state.hearts = 5;
        state.player.x = 900; state.player.y = 3060;
        refreshRoute(true);
      }
    }
  }

  // Discoveries, shards and herbs.
  for (const mark of LANDMARKS) {
    if (!state.discovered.has(mark.id) &&
        Math.hypot(state.player.x - mark.x, state.player.y - mark.y) < 300) {
      state.discovered.add(mark.id);
      state.banner = { text: mark.name, ttl: 3.4 };
      audio.discover();
    }
  }
  SHARDS.forEach(([x, y], i) => {
    if (!state.collectedShards.has(i) &&
        Math.hypot(state.player.x - x, state.player.y - y) < 52) {
      state.collectedShards.add(i);
      state.shards++;
      audio.collect();
      burst(x, y - 26, "#ffe9a8", 24);
      toast(`Star shard ${state.shards} of 12 gathered.`);
    }
  });
  HERBS.forEach(([x, y], i) => {
    if (!state.collectedHerbs.has(i) &&
        Math.hypot(state.player.x - x, state.player.y - y) < 56) {
      state.collectedHerbs.add(i);
      state.herbs++;
      audio.herb();
      burst(x, y - 20, "#ff9a3c", 22);
      toast(`Ember herb ${state.herbs} of 3 gathered.`);
      if (state.questIndex === 1 && state.herbs >= 3) completeQuest();
    }
  });

  // Quest arrival (herb step completes on the third pickup instead).
  const quest = currentQuest();
  if (state.playing && state.questIndex < QUESTS.length && !quest.collect &&
      Math.hypot(state.player.x - quest.target[0], state.player.y - quest.target[1]) < 105) {
    completeQuest();
  }
  refreshRoute();

  for (const particle of state.particles) {
    particle.ttl -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy -= 30 * dt;
  }
  state.particles = state.particles.filter((p) => p.ttl > 0);
  if (state.toast) { state.toast.ttl -= dt; if (state.toast.ttl <= 0) state.toast = null; }
  if (state.banner) { state.banner.ttl -= dt; if (state.banner.ttl <= 0) state.banner = null; }
  if (state.darkness < 0.2 && Math.random() < dt * 0.12) audio.birdsong();
}

function drawSkyEffects(viewW, viewH) {
  const cam = state.camera;
  // Golden-hour / night tint.
  if (state.darkness > 0.02) {
    ctx.fillStyle = `rgba(24,32,72,${state.darkness * 0.55})`;
    ctx.fillRect(cam.x - viewW / 2, cam.y - viewH / 2, viewW, viewH);
  }
  const dusk = Math.max(0, 1 - Math.abs(state.dayPhase - 0.75) * 9) +
               Math.max(0, 1 - Math.abs(state.dayPhase - 0.25) * 9);
  if (dusk > 0.03) {
    ctx.fillStyle = `rgba(255,140,70,${dusk * 0.16})`;
    ctx.fillRect(cam.x - viewW / 2, cam.y - viewH / 2, viewW, viewH);
  }
  // Fireflies at night, drifting leaves by day, rain when it pours.
  if (state.darkness > 0.3) {
    ctx.fillStyle = "rgba(255,240,170,0.9)";
    for (let i = 0; i < 46; i++) {
      const x = cam.x - viewW / 2 + ((i * 173 + Math.sin(state.time + i) * 60) % viewW + viewW) % viewW;
      const y = cam.y - viewH / 2 + ((i * 211 + Math.cos(state.time * 0.8 + i * 2) * 50) % viewH + viewH) % viewH;
      ctx.globalAlpha = 0.35 + Math.abs(Math.sin(state.time * 2 + i)) * 0.6;
      ctx.beginPath(); ctx.arc(x, y, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (state.raining) {
    ctx.strokeStyle = "rgba(190,220,240,0.55)"; ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 130; i++) {
      const x = cam.x - viewW / 2 + ((i * 137 + state.time * 260) % viewW + viewW) % viewW;
      const y = cam.y - viewH / 2 + ((i * 191 + state.time * 620) % viewH + viewH) % viewH;
      ctx.moveTo(x, y); ctx.lineTo(x - 7, y + 24);
    }
    ctx.stroke();
  }
  // Soft vignette keeps the eye on the courier.
  const vignette = ctx.createRadialGradient(cam.x, cam.y, viewH * 0.42, cam.x, cam.y, viewH * 0.95);
  vignette.addColorStop(0, "rgba(0,0,0,0)");
  vignette.addColorStop(1, "rgba(10,18,24,0.32)");
  ctx.fillStyle = vignette;
  ctx.fillRect(cam.x - viewW / 2, cam.y - viewH / 2, viewW, viewH);
}

function render() {
  const viewW = 1280 / state.zoom, viewH = 720 / state.zoom;
  const cam = state.camera;
  ctx.setTransform(state.zoom, 0, 0, state.zoom,
    640 - cam.x * state.zoom, 360 - cam.y * state.zoom);
  drawTerrainSlice(ctx, terrain, cam, viewW, viewH);

  const quest = currentQuest();
  if (state.playing && state.questIndex < QUESTS.length) {
    drawRouteBreadcrumbs(ctx, state.route, state.player, state.time);
    drawObjectiveBeacon(ctx, quest.target, state.time);
  }
  if (state.waypoint) drawObjectiveBeacon(ctx, state.waypoint, state.time);

  const drawables = collectWorldDrawables(state, scatter);
  HERBS.forEach(([x, y], i) => {
    if (!state.collectedHerbs.has(i))
      drawables.push({ y, draw: (c) => drawHerb(c, x, y, state.time) });
  });
  SHARDS.forEach(([x, y], i) => {
    if (!state.collectedShards.has(i))
      drawables.push({ y, draw: (c) => drawShard(c, x, y, state.time) });
  });
  for (const villager of state.villagers) {
    const near = Math.hypot(state.player.x - villager.x, state.player.y - villager.y) < 150;
    drawables.push({ y: villager.y, draw: (c) => drawVillager(c, villager, state.time, near) });
  }
  for (const wisp of state.wisps)
    drawables.push({ y: wisp.y, draw: (c) => drawWisp(c, wisp, state.time) });
  drawables.push({ y: state.cart.y + 10,
    draw: (c) => drawCart(c, state.cart, state.time, state.driving) });
  if (!state.driving)
    drawables.push({ y: state.player.y + 12,
      draw: (c) => drawCourier(c, state.player, state.time, state.darkness) });

  drawables.sort((a, b) => a.y - b.y);
  for (const item of drawables) item.draw(ctx, cam, viewW, viewH);

  for (const particle of state.particles) {
    ctx.globalAlpha = Math.min(1, particle.ttl);
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  drawSkyEffects(viewW, viewH);

  // Screen-space HUD.
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (state.playing && state.mapOpen) {
    drawFullMap(ctx, state, quest);
  } else if (state.playing) {
    drawQuestCard(ctx, state, quest);
    drawCompass(ctx, state, quest);
    drawMinimap(ctx, state, quest);
    drawStatusBar(ctx, state);
    drawRegionBanner(ctx, state.banner);
    drawDialogue(ctx, state.dialogue);
    drawToast(ctx, state.toast);
    if (state.paused) {
      ctx.fillStyle = "rgba(14,20,26,0.6)"; ctx.fillRect(0, 0, 1280, 720);
      ctx.fillStyle = "#fff7e6"; ctx.font = "600 44px Georgia, serif"; ctx.textAlign = "center";
      ctx.fillText("Paused — press P to continue", 640, 370);
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state.time += dt;
  if (state.playing && !state.paused && !state.mapOpen) {
    updatePlayer(dt);
    updateWorld(dt);
  } else if (!state.playing) {
    // Title backdrop: a slow pan over Ember Village toward the windmill.
    state.camera.x = 1180 + Math.sin(state.time * 0.07) * 260;
    state.camera.y = 2720 + Math.cos(state.time * 0.05) * 120;
    state.darkness = 0.08;
    for (const villager of state.villagers) villager.wander -= dt;
  }
  if (state.playing) {
    const lookAhead = state.driving ? 130 : 46;
    const tx = state.player.x + state.player.faceX * lookAhead;
    const ty = state.player.y + state.player.faceY * lookAhead - 30;
    state.camera.x += (tx - state.camera.x) * Math.min(1, dt * 4.2);
    state.camera.y += (ty - state.camera.y) * Math.min(1, dt * 4.2);
  }
  render();
  requestAnimationFrame(frame);
}

// ---- Input ----
const titleCard = document.getElementById("title-card");
function beginJourney() {
  if (state.playing) return;
  state.playing = true;
  titleCard.classList.add("hidden");
  state.camera.x = state.player.x; state.camera.y = state.player.y;
  audio.ensure();
  toast("Speak with Elder Mira — follow the golden breadcrumbs.", 5);
  refreshRoute(true);
}
document.getElementById("play-button").addEventListener("click", beginJourney);
document.getElementById("sound-button").addEventListener("click", (event) => {
  audio.enabled = !audio.enabled;
  event.target.textContent = audio.enabled ? "Sound: on" : "Sound: off";
  if (!audio.enabled) audio.setEngine(false, 0);
});

window.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  keys.add(key);
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key))
    event.preventDefault();
  if (!state.playing && (key === "enter" || key === " ")) { beginJourney(); return; }
  if (key === "m") state.mapOpen = !state.mapOpen;
  if (key === "p") state.paused = !state.paused;
  if (key === "f" && state.playing) {
    if (state.driving) {
      state.driving = false;
      state.cart.speed = 0;
      state.player.x = state.cart.x + 56; state.player.y = state.cart.y + 30;
      audio.setEngine(false, 0);
      toast("You hop down from the bramble-cart.");
    } else if (state.nearCart) {
      state.driving = true;
      toast("Driving! Roads are fastest — F to hop down.");
    }
  }
  if (key === "e" && state.playing) {
    if (state.dialogue) { state.dialogue = null; return; }
    const villager = state.villagers.find((v) =>
      Math.hypot(state.player.x - v.x, state.player.y - v.y) < 150);
    if (villager) {
      state.dialogue = { name: villager.name, line: villager.line };
      audio.talk();
    }
  }
});
window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
canvas.addEventListener("wheel", (event) => {
  event.preventDefault();
  state.zoom = Math.max(0.58, Math.min(1.55, state.zoom - Math.sign(event.deltaY) * 0.09));
}, { passive: false });
canvas.addEventListener("click", (event) => {
  if (!state.playing || state.mapOpen) return;
  const rect = canvas.getBoundingClientRect();
  const sx = (event.clientX - rect.left) / rect.width * 1280;
  const sy = (event.clientY - rect.top) / rect.height * 720;
  state.waypoint = [
    state.camera.x + (sx - 640) / state.zoom,
    state.camera.y + (sy - 360) / state.zoom,
  ];
  refreshRoute(true);
  toast("Waypoint set — the golden route now leads there.");
});

// ---- Screenshot scenes (also handy for play-testing each region) ----
function applyShotScene(name) {
  const scenes = {
    cover() {
      state.player.x = 1240; state.player.y = 2640;
      state.player.faceX = 0.8; state.player.faceY = -0.4;
      state.cart.x = 1130; state.cart.y = 2720; state.cart.angle = -0.42;
      state.questIndex = 2; state.shards = 3; state.herbs = 3;
      state.discovered = new Set(["village", "windmill", "pinewood"]);
      state.dayPhase = 0.71; state.zoom = 0.66;
      toast("Carry lantern oil to the Old Lighthouse — the cart makes it swift.", 30);
    },
    vehicle() {
      state.player.x = 3560; state.player.y = 2830;
      state.cart.x = 3560; state.cart.y = 2830; state.cart.angle = 0.32;
      state.cart.speed = 520; state.driving = true;
      state.player.faceX = 0.95; state.player.faceY = 0.3;
      state.questIndex = 2; state.shards = 5; state.herbs = 3;
      state.discovered = new Set(["village", "windmill", "lake", "pinewood"]);
      state.dayPhase = 0.44; state.zoom = 0.78;
      toast("Driving the coast road past Mirror Lake toward Tide Harbor.", 30);
    },
    map() {
      state.player.x = 1750; state.player.y = 2380;
      state.cart.x = 1830; state.cart.y = 2460;
      state.questIndex = 2; state.shards = 4; state.herbs = 3;
      state.discovered = new Set(["village", "windmill", "pinewood", "lake"]);
      state.dayPhase = 0.5; state.mapOpen = true;
    },
    summit() {
      state.player.x = 4280; state.player.y = 860;
      state.player.faceX = 0.6; state.player.faceY = -0.6;
      state.cart.x = 4140; state.cart.y = 920; state.cart.angle = -0.4;
      state.questIndex = 5; state.shards = 9; state.herbs = 3;
      state.discovered = new Set(LANDMARKS.map((l) => l.id));
      state.dayPhase = 0.78; state.zoom = 0.8;
      state.banner = { text: "Sunspire Peak", ttl: 30 };
      toast("The beacon roars to life above the whole vale!", 30);
    },
  };
  if (!scenes[name]) return;
  scenes[name]();
  state.playing = true;
  titleCard.classList.add("hidden");
  state.camera.x = state.player.x; state.camera.y = state.player.y;
  const sun = Math.sin((state.dayPhase - 0.25) * Math.PI * 2);
  state.darkness = Math.max(0, Math.min(0.82, 0.45 - sun * 0.75));
  refreshRoute(true);
}

const shot = new URLSearchParams(location.search).get("shot");
if (shot) applyShotScene(shot);
refreshRoute(true);
window.__vale = state;
requestAnimationFrame(frame);
