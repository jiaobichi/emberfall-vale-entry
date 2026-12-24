// Emberfall Vale: the static geography of the world — regions, landmarks,
// the road network (also the route graph), quests, collectibles and villagers.

export const WORLD = { width: 5200, height: 3800 };

export const LANDMARKS = [
  { id: "village",    name: "Ember Village",    x: 900,  y: 2950, icon: "⌂", kind: "village" },
  { id: "windmill",   name: "Windmill Fields",  x: 1750, y: 2380, icon: "✿", kind: "windmill" },
  { id: "lake",       name: "Mirror Lake",      x: 2650, y: 2750, icon: "≈", kind: "lake" },
  { id: "pinewood",   name: "Pinewood Hollow",  x: 1450, y: 1280, icon: "♣", kind: "forest" },
  { id: "caves",      name: "Crystal Caves",    x: 680,  y: 660,  icon: "◆", kind: "caves" },
  { id: "observatory",name: "Star Observatory", x: 3050, y: 620,  icon: "★", kind: "observatory" },
  { id: "peak",       name: "Sunspire Peak",    x: 4350, y: 780,  icon: "▲", kind: "peak" },
  { id: "aqueduct",   name: "Ruined Aqueduct",  x: 3250, y: 1720, icon: "∩", kind: "ruins" },
  { id: "harbor",     name: "Tide Harbor",      x: 4250, y: 3050, icon: "⚓", kind: "harbor" },
  { id: "lighthouse", name: "Old Lighthouse",   x: 4880, y: 2080, icon: "☀", kind: "lighthouse" },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// Road graph nodes: landmarks plus the junctions where roads fork. The same
// polylines are painted onto the terrain and walked by the route finder, so
// the dotted route on the map always follows a real road in the world.
export const ROAD_NODES = {
  village: [900, 2950], windmill: [1750, 2380], lakeWest: [2180, 2620],
  lakeNorth: [2650, 2380], lakeEast: [3150, 2620], harbor: [4250, 3050],
  lighthouse: [4880, 2080], pinewood: [1450, 1280], caves: [680, 660],
  observatory: [3050, 620], peak: [4350, 780], aqueduct: [3250, 1720],
  forkNorth: [2150, 1500], forkEast: [3900, 1650], coastRoad: [4620, 2620],
};

export const ROADS = [
  ["village", "windmill", [[900, 2950], [1180, 2760], [1480, 2560], [1750, 2380]]],
  ["windmill", "lakeWest", [[1750, 2380], [1980, 2500], [2180, 2620]]],
  ["lakeWest", "lakeNorth", [[2180, 2620], [2400, 2400], [2650, 2380]]],
  ["lakeNorth", "lakeEast", [[2650, 2380], [2920, 2440], [3150, 2620]]],
  ["lakeEast", "harbor", [[3150, 2620], [3550, 2820], [3920, 2960], [4250, 3050]]],
  ["harbor", "coastRoad", [[4250, 3050], [4480, 2840], [4620, 2620]]],
  ["coastRoad", "lighthouse", [[4620, 2620], [4760, 2360], [4880, 2080]]],
  ["village", "pinewood", [[900, 2950], [980, 2400], [1180, 1850], [1450, 1280]]],
  ["pinewood", "caves", [[1450, 1280], [1120, 980], [680, 660]]],
  ["pinewood", "forkNorth", [[1450, 1280], [1820, 1380], [2150, 1500]]],
  ["forkNorth", "observatory", [[2150, 1500], [2520, 1050], [3050, 620]]],
  ["forkNorth", "aqueduct", [[2150, 1500], [2700, 1580], [3250, 1720]]],
  ["aqueduct", "observatory", [[3250, 1720], [3180, 1180], [3050, 620]]],
  ["observatory", "peak", [[3050, 620], [3600, 560], [4050, 640], [4350, 780]]],
  ["aqueduct", "forkEast", [[3250, 1720], [3600, 1680], [3900, 1650]]],
  ["forkEast", "lighthouse", [[3900, 1650], [4400, 1780], [4880, 2080]]],
  ["forkEast", "harbor", [[3900, 1650], [4080, 2300], [4250, 3050]]],
  ["windmill", "forkNorth", [[1750, 2380], [1900, 1920], [2150, 1500]]],
  ["lakeNorth", "aqueduct", [[2650, 2380], [2950, 2050], [3250, 1720]]],
];

export const RIVER = [[4350, 900], [3850, 1250], [3450, 1650], [3150, 2150],
  [2880, 2480], [2650, 2620]];
export const LAKE = { x: 2650, y: 2820, rx: 470, ry: 300 };

export const HOUSES = [
  // Ember Village
  { x: 760, y: 2820, w: 120, h: 92, roof: "#b5523c", wall: "#f2dfc0" },
  { x: 1030, y: 2830, w: 108, h: 86, roof: "#8a5a34", wall: "#efe3cb" },
  { x: 720, y: 3060, w: 104, h: 84, roof: "#7d6a9e", wall: "#f5e9d2" },
  { x: 1060, y: 3070, w: 124, h: 94, roof: "#b5523c", wall: "#f2dfc0" },
  { x: 890, y: 2680, w: 96, h: 78, roof: "#4e7d6b", wall: "#efe3cb" },
  // Tide Harbor
  { x: 4080, y: 2920, w: 112, h: 88, roof: "#3f6d8e", wall: "#eef0e2" },
  { x: 4420, y: 2930, w: 104, h: 84, roof: "#b5523c", wall: "#f2dfc0" },
  { x: 4100, y: 3180, w: 98, h: 80, roof: "#8a5a34", wall: "#efe3cb" },
  { x: 4440, y: 3190, w: 116, h: 90, roof: "#4e7d6b", wall: "#f5e9d2" },
  // Lone cottages
  { x: 1600, y: 2520, w: 92, h: 76, roof: "#b5523c", wall: "#f2dfc0" },
  { x: 1320, y: 1420, w: 88, h: 72, roof: "#5d4a7a", wall: "#efe3cb" },
  { x: 3350, y: 2900, w: 94, h: 76, roof: "#3f6d8e", wall: "#eef0e2" },
];

export const VILLAGERS = [
  { name: "Elder Mira", x: 905, y: 2890, home: [905, 2890], cloak: "#7d3b5e",
    line: "The ember lantern must burn at every high place before the Long Night." },
  { name: "Bram the Miller", x: 1720, y: 2460, home: [1720, 2460], cloak: "#8a5a34",
    line: "Take the bramble-cart, courier. Roads are kind to wheels." },
  { name: "Sella", x: 990, y: 3000, home: [990, 3000], cloak: "#3f6d8e",
    line: "Star shards fell all over the vale. Twelve, if the songs are true." },
  { name: "Old Fenwick", x: 4820, y: 2180, home: [4820, 2180], cloak: "#44506b",
    line: "My lighthouse has waited forty years for a flame like yours." },
  { name: "Astro Pip", x: 2980, y: 730, home: [2980, 730], cloak: "#31456e",
    line: "The chart is ready. Sunspire's beacon is the last high place." },
  { name: "Captain Rue", x: 4300, y: 2970, home: [4300, 2970], cloak: "#a03c31",
    line: "When the beacon lights, every boat in the harbor will cheer." },
];

export const HERBS = [[1330, 1180], [1560, 1390], [1420, 1080]];
export const SHARDS = [
  [1180, 2620], [1980, 2240], [2430, 2260], [3050, 2820], [3680, 2760],
  [4520, 2480], [1080, 1680], [760, 820], [2280, 1180], [3380, 980],
  [4080, 700], [3860, 1960],
];

// The courier's task chain. Each step names where the route leads and what
// happens on arrival; `collect` steps count pickups instead of one arrival.
export const QUESTS = [
  { title: "The Last Ember", goal: "Speak with Elder Mira in Ember Village",
    target: [905, 2890], node: "village",
    done: "Mira presses the ember lantern into your hands." },
  { title: "Herbs of Pinewood", goal: "Gather 3 ember herbs in Pinewood Hollow",
    target: [1450, 1280], node: "pinewood", collect: "herbs",
    done: "The herbs glow warm. The lantern drinks their light." },
  { title: "Oil for the Lighthouse", goal: "Carry lantern oil to Old Fenwick at the Old Lighthouse",
    target: [4820, 2180], node: "lighthouse",
    done: "The lighthouse wakes. Its beam sweeps the coast road." },
  { title: "The Star Chart", goal: "Fetch the star chart from Astro Pip at the Observatory",
    target: [2980, 730], node: "observatory",
    done: "Pip's chart marks the old beacon path up Sunspire." },
  { title: "Light Sunspire", goal: "Climb Sunspire Peak and light the beacon",
    target: [4350, 740], node: "peak",
    done: "The beacon roars to life above the whole vale!" },
  { title: "The Harbor Festival", goal: "Return to Captain Rue in Tide Harbor",
    target: [4300, 2970], node: "harbor",
    done: "Lanterns rise over the harbor. The Long Night is beaten — you win!" },
];

// Deterministic scatter so every visit finds the same vale.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function distanceToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len2));
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

export function distanceToRoads(x, y) {
  let best = Infinity;
  for (const [, , points] of ROADS)
    for (let i = 0; i + 1 < points.length; i++)
      best = Math.min(best, distanceToSegment(x, y, ...points[i], ...points[i + 1]));
  return best;
}

export function inLake(x, y, pad = 0) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}

// Dijkstra over the road graph; returns world points to follow, road by road.
export function findRoute(fromNode, toNode) {
  const dist = { [fromNode]: 0 }, prev = {}, queue = [fromNode];
  const edges = {};
  for (const [a, b, points] of ROADS) {
    let len = 0;
    for (let i = 0; i + 1 < points.length; i++)
      len += Math.hypot(points[i + 1][0] - points[i][0], points[i + 1][1] - points[i][1]);
    (edges[a] ??= []).push({ to: b, len, points });
    (edges[b] ??= []).push({ to: a, len, points: [...points].reverse() });
  }
  while (queue.length) {
    queue.sort((p, q) => (dist[p] ?? Infinity) - (dist[q] ?? Infinity));
    const node = queue.shift();
    if (node === toNode) break;
    for (const edge of edges[node] ?? []) {
      const next = dist[node] + edge.len;
      if (next < (dist[edge.to] ?? Infinity)) {
        dist[edge.to] = next; prev[edge.to] = { from: node, points: edge.points };
        queue.push(edge.to);
      }
    }
  }
  if (!(toNode in prev) && fromNode !== toNode) return [];
  const legs = [];
  for (let node = toNode; node !== fromNode; node = prev[node].from) legs.unshift(prev[node].points);
  return legs.flatMap((points, i) => (i === 0 ? points : points.slice(1)));
}

export function nearestRoadNode(x, y) {
  let best = "village", bestDist = Infinity;
  for (const [id, [nx, ny]] of Object.entries(ROAD_NODES)) {
    const d = Math.hypot(x - nx, y - ny);
    if (d < bestDist) { best = id; bestDist = d; }
  }
  return best;
}
