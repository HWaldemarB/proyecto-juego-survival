import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';

/**
 * Zonas exclusivas de nivel alto (sección H de la hoja de ruta).
 *
 * Son dos zonas aisladas, lejos de toda civilización (Confines del Mundo, a más
 * de 1500 km del pueblo más cercano), pensadas como escalón después de Krag-Mor:
 *
 *   1. Montaña de Dragones  (lat 33.0, lon 86.0)  → dragones Nv.32–42.
 *      Fauna salvaje normal sembrada sólo dentro del radio de la zona; el
 *      Dragón Anciano (jefe, Nv.42) custodia la cima.
 *   2. Laberinto de Minotauros (lat -18.0, lon -74.0) → minotauros Nv.30–38.
 *      Es un laberinto de verdad, generado de forma determinista (27×23 tiles,
 *      pasillos de un tile, encrucijadas, callejones sin salida) con una
 *      cámara del trono al norte donde espera el Rey Minotauro y el altar de
 *      la recompensa.
 *
 * El laberinto se expone como un "layout" con la misma forma que devuelve
 * towns.js (getTownLayout): tiles, anchorTx/anchorTy, isSafeZone:false,
 * town:{...}, buildings:[], villagers:[], shipTiles:[]. Así el renderer, las
 * colisiones, la interacción y el minimapa funcionan sin cambios.
 *
 * Para orientarse: el minimapa muestra los pasillos y los muros, las losas
 * claras ('cobble') marcan la senda principal desde la entrada hasta el trono,
 * los braseros marcan las encrucijadas y hay tótems en la cámara.
 */

export const ENDGAME_ZONES = {
  dragon_mountain: {
    key: 'dragon_mountain',
    kind: 'mountain',
    name: 'Montaña de Dragones',
    icon: '🐉',
    lat: 33.0,
    lon: 86.0,
    radiusTiles: 26,
    lo: 32,
    hi: 42,
    roster: ['drake', 'dragon'],
    boss: 'dragon_elder',
    desc: 'Cumbres remotas de los Confines del Mundo. Nido de dragones Nv.32–42: el escalón después de Krag-Mor.'
  },
  minotaur_labyrinth: {
    key: 'minotaur_labyrinth',
    kind: 'labyrinth',
    name: 'Laberinto de Minotauros',
    icon: '🐂',
    lat: -18.0,
    lon: -74.0,
    radiusTiles: 18,
    lo: 30,
    hi: 38,
    roster: ['minotaur'],
    boss: 'minotaur_king',
    desc: 'Un laberinto de piedra antigua perdido en el desierto. Minotauros Nv.30–38 y el Rey Minotauro al final.'
  }
};

export const ENDGAME_ORDER = ['dragon_mountain', 'minotaur_labyrinth'];

/** Id del "pueblo" ficticio que representa el laberinto en el layout. */
export const LABYRINTH_ID = 'labyrinth_minotauros';

const LAB_W = 27;
const LAB_H = 23;
const LAB_CENTER = { lx: 13, ly: 11 };   // centro del laberinto dentro de la grilla
const LAB_ENTRY = { lx: 13, ly: 23 };    // porche de llegada (afuera del muro sur)
const LAB_DOOR = { lx: 13, ly: 22 };     // pórtico en el muro sur
const LAB_CHAMBER = { x0: 11, y0: 1, x1: 15, y1: 5 }; // cámara del trono (5×5)
const LAB_ALTAR = { lx: 13, ly: 2 };     // altar de la recompensa
const LAB_BOSS = { lx: 13, ly: 4 };      // puesto del Rey Minotauro

/** Recompensa única del altar del laberinto (se reclama una sola vez por partida). */
export const LABYRINTH_REWARD = {
  chestId: 'labyrinth_reward',
  gold: 400,
  xp: 800,
  items: [
    { id: 'hacha_laberinto', qty: 1 },
    { id: 'reliquia_minotauro', qty: 1 },
    { id: 'pocion_vida', qty: 3 }
  ]
};

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

let labData = null;

/**
 * Genera el laberinto una sola vez (determinista, sin Math.random):
 * backtracker sobre celdas impares + algunas paredes abiertas para formar
 * encrucijadas y bucles, cámara del trono al norte, pórtico al sur.
 */
function buildLabyrinth() {
  if (labData) return labData;
  const W = LAB_W;
  const H = LAB_H + 1; // +1 fila para el porche (ly 23)
  // 0 = muro, 1 = pasillo, 2 = cámara, 3 = pórtico (puerta), 4 = porche
  const g = Array.from({ length: H }, () => new Array(W).fill(0));
  const rnd = lcg(20261226);
  const isCell = (x, y) => x > 0 && x < W - 1 && y > 0 && y < LAB_H - 1 && x % 2 === 1 && y % 2 === 1;
  const key = (x, y) => `${x},${y}`;
  const start = [13, 21];
  const seen = new Set([key(start[0], start[1])]);
  g[start[1]][start[0]] = 1;
  const stack = [start];
  const steps = [[2, 0], [-2, 0], [0, 2], [0, -2]];
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const opts = [];
    for (const [dx, dy] of steps) {
      const nx = cur[0] + dx;
      const ny = cur[1] + dy;
      if (isCell(nx, ny) && !seen.has(key(nx, ny))) opts.push([nx, ny, cur[0] + dx / 2, cur[1] + dy / 2]);
    }
    if (!opts.length) { stack.pop(); continue; }
    const pick = opts[Math.floor(rnd() * opts.length)];
    seen.add(key(pick[0], pick[1]));
    g[pick[1]][pick[0]] = 1;
    g[pick[3]][pick[2]] = 1;
    stack.push([pick[0], pick[1]]);
  }
  // Encrucijadas: abrir algunas paredes entre dos pasillos (siempre que no
  // toquen la cámara del trono ni el muro exterior).
  for (let y = 1; y < LAB_H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (g[y][x] !== 0) continue;
      if (x >= LAB_CHAMBER.x0 - 1 && x <= LAB_CHAMBER.x1 + 1 && y <= LAB_CHAMBER.y1 + 1) continue;
      const horiz = g[y][x - 1] === 1 && g[y][x + 1] === 1;
      const vert = g[y - 1][x] === 1 && g[y + 1][x] === 1;
      if ((horiz !== vert) && rnd() < 0.15) g[y][x] = 1;
    }
  }
  // Cámara del trono + paso al laberinto por (13,6) → celda (13,7)
  for (let y = LAB_CHAMBER.y0; y <= LAB_CHAMBER.y1; y++) {
    for (let x = LAB_CHAMBER.x0; x <= LAB_CHAMBER.x1; x++) g[y][x] = 2;
  }
  g[6][13] = 1;
  // Pórtico y porche de llegada
  g[LAB_DOOR.ly][LAB_DOOR.lx] = 3;
  for (let x = 12; x <= 14; x++) g[LAB_ENTRY.ly][x] = 4;

  // Senda principal (pistas en el piso): BFS desde la entrada hasta (13,7).
  const bfsFrom = (sx, sy) => {
    const dist = new Map([[key(sx, sy), 0]]);
    const prev = new Map();
    const q = [[sx, sy]];
    for (let qi = 0; qi < q.length; qi++) {
      const [x, y] = q[qi];
      const d = dist.get(key(x, y));
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
        const v = g[ny][nx];
        if (v !== 1 && v !== 2 && v !== 3 && v !== 4) continue;
        const k = key(nx, ny);
        if (dist.has(k)) continue;
        dist.set(k, d + 1);
        prev.set(k, [x, y]);
        q.push([nx, ny]);
      }
    }
    return { dist, prev };
  };
  const fromEntry = bfsFrom(LAB_ENTRY.lx, LAB_ENTRY.ly);
  const hint = new Set();
  let walk = [13, LAB_ALTAR.ly + 1]; // frente al altar del trono
  while (walk) {
    hint.add(key(walk[0], walk[1]));
    if (walk[0] === LAB_ENTRY.lx && walk[1] === LAB_ENTRY.ly) break;
    walk = fromEntry.prev.get(key(walk[0], walk[1]));
  }

  // Braseros en las encrucijadas (prop 'lantern' sobre un muro lindero).
  const torches = new Set();
  const junctions = [];
  for (let y = 1; y < LAB_H - 1; y++) {
    for (let x = 1; x < W - 1; x++) {
      if (g[y][x] !== 1) continue;
      let open = 0;
      const walls = [];
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx;
        const ny = y + dy;
        if (g[ny] && (g[ny][nx] === 1 || g[ny][nx] === 2)) open++;
        else if (g[ny] && g[ny][nx] === 0 && !(nx >= LAB_CHAMBER.x0 - 1 && nx <= LAB_CHAMBER.x1 + 1 && ny <= LAB_CHAMBER.y1 + 1)) walls.push([nx, ny]);
      }
      if (open >= 3) junctions.push({ x, y, walls });
    }
  }
  junctions.sort((a, b) => (a.y - b.y) || (a.x - b.x));
  for (const j of junctions) {
    for (const [wx, wy] of j.walls) {
      const k = key(wx, wy);
      if (torches.has(k)) continue;
      torches.add(k);
      break;
    }
  }
  // Braseros en el muro del fondo de la cámara (a los lados del altar)
  torches.add(key(11, 0));
  torches.add(key(15, 0));

  // Puestos de minotauros: celdas de pasillo lejos de la entrada, repartidas.
  const cells = [];
  for (const k of fromEntry.dist.keys()) {
    const [x, y] = k.split(',').map(Number);
    if (g[y][x] !== 1) continue;
    if (x === LAB_DOOR.lx && y === LAB_DOOR.ly) continue;
    const d = fromEntry.dist.get(k);
    if (d < 8) continue;
    if (y <= LAB_CHAMBER.y1 + 2 && x >= LAB_CHAMBER.x0 && x <= LAB_CHAMBER.x1) continue; // antesala del jefe
    cells.push({ lx: x, ly: y, d });
  }
  cells.sort((a, b) => (b.d - a.d) || (a.ly - b.ly) || (a.lx - b.lx));
  const spots = [];
  for (const c of cells) {
    if (spots.length >= 9) break;
    if (spots.some(s => Math.abs(s.lx - c.lx) + Math.abs(s.ly - c.ly) < 5)) continue;
    spots.push({ lx: c.lx, ly: c.ly, key: 'minotaur', dir: c.ly % 2 === 0 ? 'S' : 'N' });
  }
  spots.push({ lx: LAB_BOSS.lx, ly: LAB_BOSS.ly, key: 'minotaur_king', dir: 'S' });

  labData = { rows: g, hint, torches, spots, dist: fromEntry.dist };
  return labData;
}

/** Mapa ASCII del laberinto (para depurar o tests): '#' muro, '.' pasillo, ':' senda, 'C' cámara, 'D' pórtico, 'P' porche. */
export function labyrinthAscii() {
  const lab = buildLabyrinth();
  return lab.rows.map((row, y) => row.map((v, x) => {
    if (v === 0) return '#';
    if (v === 2) return 'C';
    if (v === 3) return 'D';
    if (v === 4) return 'P';
    return lab.hint.has(`${x},${y}`) ? ':' : '.';
  }).join('')).join('\n');
}

/** Puestos fijos de los minotauros dentro del laberinto (coordenadas locales). */
export function getLabyrinthSpots() {
  return buildLabyrinth().spots.map(s => ({ ...s }));
}

/** Zona endgame (si la hay) que contiene la coordenada; null si es mundo normal. */
export function getEndgameZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  for (const k of ENDGAME_ORDER) {
    const z = ENDGAME_ZONES[k];
    const distKm = haversineKm({ lat, lon }, { lat: z.lat, lon: z.lon });
    const rKm = (z.radiusTiles * TILE_METERS) / 1000;
    if (distKm > rKm) continue;
    const distTiles = (distKm * 1000) / TILE_METERS;
    return {
      key: `endgame:${z.key}`,
      endgameKey: z.key,
      endgame: true,
      bandKey: 'endgame',
      isWild: true,
      icon: z.icon,
      label: z.name,
      ring: 2,
      lo: z.lo,
      hi: z.hi,
      roster: z.roster,
      settlement: null,
      distKm,
      distTiles,
      desc: z.desc
    };
  }
  return null;
}

export function getEndgameZoneByKey(key) {
  return ENDGAME_ZONES[key] || null;
}

/** Coordenada mundial del centro de una zona (para siembra / viaje rápido). */
export function getEndgameZoneCenter(key) {
  const z = ENDGAME_ZONES[key];
  return z ? { lat: z.lat, lon: z.lon } : null;
}

/**
 * Layout del Laberinto de Minotauros (forma de townLayout) si el jugador está
 * cerca; null en cualquier otra parte del mundo.
 */
export function getEndgameLayout(origin, lat, lon, subFloor = 0) {
  if (!origin || !Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const z = ENDGAME_ZONES.minotaur_labyrinth;
  const distKm = haversineKm({ lat, lon }, { lat: z.lat, lon: z.lon });
  if (distKm > 1.2) return null;
  const key = `lab:${origin.lat.toFixed(4)}:${origin.lon.toFixed(4)}`;
  if (endgameLayoutCache.has(key)) return endgameLayoutCache.get(key);
  const lab = buildLabyrinth();
  const dLatM = (z.lat - origin.lat) * 111320;
  const dLonM = (z.lon - origin.lon) * 111320 * Math.cos((origin.lat * Math.PI) / 180);
  const anchorTx = Math.round(dLonM / TILE_METERS) - LAB_CENTER.lx;
  const anchorTy = Math.round(-dLatM / TILE_METERS) - LAB_CENTER.ly;
  const tiles = new Map();
  const townName = z.name;
  const H = lab.rows.length;
  for (let ly = 0; ly < H; ly++) {
    for (let lx = 0; lx < LAB_W; lx++) {
      const v = lab.rows[ly][lx];
      if (v === 0 && !lab.torches.has(`${lx},${ly}`)) {
        // muro (se incluye en el mapa para que bloquee paso, visión y minimapa)
      }
      const tx = anchorTx + lx;
      const ty = anchorTy + ly;
      let floorType = 'basalt';
      let wall = false;
      let door = false;
      let prop = null;
      let walkable = true;
      if (v === 0) {
        wall = true;
        walkable = false;
        prop = lab.torches.has(`${lx},${ly}`) ? 'lantern' : null;
      } else if (v === 1) {
        floorType = lab.hint.has(`${lx},${ly}`) ? 'cobble' : 'basalt';
      } else if (v === 2) {
        floorType = 'dirt_plaza';
      } else if (v === 3) {
        floorType = 'cobble';
        door = true;
      } else {
        floorType = 'cobble';
      }
      if (v === 2) {
        if ((lx === LAB_CHAMBER.x0 || lx === LAB_CHAMBER.x1) && (ly === LAB_CHAMBER.y0 || ly === LAB_CHAMBER.y1)) {
          prop = 'totem';
          walkable = false;
        }
        if (lx === LAB_ALTAR.lx && ly === LAB_ALTAR.ly) {
          prop = 'maze_altar';
          walkable = false;
        }
      }
      tiles.set(`${tx},${ty}`, {
        tx,
        ty,
        lx,
        ly,
        townName,
        townType: 'labyrinth',
        floorType,
        wallStyle: 'stone',
        wall,
        door,
        window: false,
        prop,
        walkable,
        buildingId: null,
        buildingName: null,
        roofColor: null,
        hasRoof: false,
        isRoofTop: false,
        npc: null
      });
    }
  }
  const spots = lab.spots.map(s => ({
    tx: anchorTx + s.lx,
    ty: anchorTy + s.ly,
    key: s.key,
    dir: s.dir
  }));
  const layout = {
    town: {
      id: LABYRINTH_ID,
      name: townName,
      lat: z.lat,
      lon: z.lon,
      townType: 'labyrinth',
      factionId: 'minotaurs',
      isTown: false,
      isEndgame: true
    },
    townType: 'labyrinth',
    urbanTier: 1,
    urbanLabel: 'Laberinto Antiguo',
    isSafeZone: false,
    isUnderground: false,
    isEndgame: true,
    anchorTx,
    anchorTy,
    tiles,
    buildings: [],
    shipTiles: [],
    villagers: [],
    hostileSpots: spots,
    altarTile: { tx: anchorTx + LAB_ALTAR.lx, ty: anchorTy + LAB_ALTAR.ly },
    entryTile: { tx: anchorTx + LAB_ENTRY.lx, ty: anchorTy + LAB_ENTRY.ly },
    doorTile: { tx: anchorTx + LAB_DOOR.lx, ty: anchorTy + LAB_DOOR.ly },
    bossTile: { tx: anchorTx + LAB_BOSS.lx, ty: anchorTy + LAB_BOSS.ly }
  };
  endgameLayoutCache.set(key, layout);
  if (endgameLayoutCache.size > 6) {
    const first = endgameLayoutCache.keys().next().value;
    endgameLayoutCache.delete(first);
  }
  return layout;
}
const endgameLayoutCache = new Map();

/** Descripción del tile del laberinto (para inspeccionar con el dedo). */
export function describeEndgameTile(t, opts = {}) {
  if (!t) return '';
  if (t.prop === 'maze_altar') {
    return opts.claimed
      ? 'Ves el Altar del Toro: la recompensa del laberinto ya fue reclamada.'
      : 'Ves el Altar del Toro: sobre la piedra descansa la recompensa del laberinto. Usá ✋ Acción para tomarla.';
  }
  if (t.prop === 'totem') return 'Ves un tótem de cabezas de toro tallado en piedra antigua.';
  if (t.prop === 'lantern') return 'Ves un brasero de bronce encendido entre los muros.';
  if (t.door) return 'Ves el pórtico derruido del Laberinto de Minotauros.';
  if (t.wall) return 'Ves un muro de piedra antigua cubierto de musgo y polvo.';
  if (t.floorType === 'cobble') return 'Las losas claras marcan la senda hacia el trono del Minotauro.';
  if (t.floorType === 'dirt_plaza') return 'Estás en la cámara del trono: huesos y cuernos rotos cubren el piso.';
  return 'Ves un pasillo de piedra del Laberinto de Minotauros.';
}

/**
 * Destinos del viaje rápido del Modo Prueba: coordenada de llegada de cada zona.
 * En el laberinto se llega al porche, frente al pórtico; en la montaña, al centro
 * (main.js busca el tile caminable más cercano si justo cae sobre una roca).
 */
export function getEndgameTravelSpots() {
  const lab = ENDGAME_ZONES.minotaur_labyrinth;
  const entry = metersToLatLon(lab.lat, lab.lon, 0, -(LAB_ENTRY.ly - LAB_CENTER.ly) * TILE_METERS);
  const drag = ENDGAME_ZONES.dragon_mountain;
  // En la montaña se llega a una repisa 10 tiles al sur de la cima: el Dragón Anciano
  // custodia el centro y conviene verlo desde lejos antes de que te detecte.
  const dragEntry = metersToLatLon(drag.lat, drag.lon, 0, -10 * TILE_METERS);
  return [
    { key: 'dragon_mountain', name: drag.name, icon: drag.icon, lat: dragEntry.lat, lon: dragEntry.lon, desc: drag.desc },
    { key: 'minotaur_labyrinth', name: lab.name, icon: lab.icon, lat: entry.lat, lon: entry.lon, desc: lab.desc }
  ];
}
