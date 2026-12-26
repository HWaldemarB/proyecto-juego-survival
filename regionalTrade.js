import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';
import { sampleLocalTile } from './worldGen.js';
import { SEA_ROUTES, findSafeLandingNear } from './seaRoutes.js';

/**
 * Comercio regional activo, contratos de carga con cooldown/plazo y convoyes vivos (v0.40).
 * Las rutas marítimas siguen waypoints oceánicos reales sin cruzar continentes,
 * y en vista local las caravanas esquivan agua/montañas escarpadas.
 */
const CARGO_GOODS = {
  humans: { label: 'Pescado Salado y Provisiones', icon: '🐟' },
  dwarves: { label: 'Mineral y Hierro Enano', icon: '⛏️' },
  elves: { label: 'Madera y Hierbas Élficas', icon: '🌿' },
  valoria: { label: 'Maderas de Valoria', icon: '🌲' },
  qadim: { label: 'Especias de Qadim', icon: '🏜️' },
  coral: { label: 'Perlas del Coral', icon: '🐚' }
};

const CARAVAN_PAIRS = [
  { id: 'conv_pa_fa', from: 'humans', to: 'dwarves', legHours: 12, phaseMin: 0 },
  { id: 'conv_pa_lor', from: 'humans', to: 'elves', legHours: 24, phaseMin: 360 },
  { id: 'conv_fa_lor', from: 'dwarves', to: 'elves', legHours: 24, phaseMin: 720 }
];

// Waypoints oceánicos verificados para navegar bordeando continentes
const OCEAN_WAYPOINTS = {
  valoria: [
    [-18, -32],
    [5, -26],
    [32, -22],
    [52, -16],
    [62, -2]
  ],
  qadim: [
    [-42, -18],
    [-42, 18],
    [-32, 42],
    [-10, 52]
  ],
  coral: [
    [-46, -15],
    [-48, 22],
    [-46, 65],
    [-34, 102],
    [-10, 108],
    [-4, 125],
    [-4, 137.28]
  ]
};

const SHIP_PAIR_IDS = [
  { id: 'ship_pa_val', routeId: 'valoria', phaseMin: 120 },
  { id: 'ship_pa_qad', routeId: 'qadim', phaseMin: 480 },
  { id: 'ship_pa_cor', routeId: 'coral', phaseMin: 900 }
];

let cachedShipEndpoints = null;

function getEndpointForRoute(routeId) {
  if (!cachedShipEndpoints) cachedShipEndpoints = new Map();
  if (cachedShipEndpoints.has(routeId)) return cachedShipEndpoints.get(routeId);
  const route = SEA_ROUTES.find(r => r.id === routeId);
  if (!route) return null;
  const land = findSafeLandingNear(route.lat, route.lon);
  const ep = { id: routeId, name: route.name, lat: land.lat, lon: land.lon, hours: route.hours, cost: route.cost };
  cachedShipEndpoints.set(routeId, ep);
  return ep;
}

export function getTradeRoutesGraph(settlements) {
  const byType = new Map();
  for (const s of settlements || []) {
    if (s.isTown && s.townType) byType.set(s.townType, s);
  }
  const lines = [];
  for (const p of CARAVAN_PAIRS) {
    const a = byType.get(p.from);
    const b = byType.get(p.to);
    if (a && b) {
      lines.push({
        kind: 'caravan',
        id: p.id,
        a,
        b,
        waypoints: [{ lat: a.lat, lon: a.lon }, { lat: b.lat, lon: b.lon }],
        legHours: p.legHours,
        phaseMin: p.phaseMin
      });
    }
  }
  const puerto = byType.get('humans');
  if (puerto) {
    for (const sp of SHIP_PAIR_IDS) {
      const ep = getEndpointForRoute(sp.routeId);
      if (ep) {
        const mid = (OCEAN_WAYPOINTS[sp.routeId] || []).map(([lat, lon]) => ({ lat, lon }));
        lines.push({
          kind: 'ship',
          id: sp.id,
          a: puerto,
          b: { id: ep.id, name: ep.name, lat: ep.lat, lon: ep.lon, townType: ep.id },
          waypoints: [{ lat: puerto.lat, lon: puerto.lon }, ...mid, { lat: ep.lat, lon: ep.lon }],
          legHours: ep.hours,
          cost: ep.cost,
          phaseMin: sp.phaseMin
        });
      }
    }
  }
  return lines;
}

function samplePolyline(pts, frac) {
  if (!pts || pts.length < 2) return { lat: 0, lon: 0, dLat: 0, dLon: 1 };
  const segLens = [];
  let total = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].lat - pts[i].lat, pts[i + 1].lon - pts[i].lon);
    segLens.push(len);
    total += len;
  }
  if (total <= 0) return { lat: pts[0].lat, lon: pts[0].lon, dLat: 0, dLon: 1 };
  let target = Math.max(0, Math.min(1, frac)) * total;
  for (let i = 0; i < segLens.length; i++) {
    const sl = segLens[i];
    if (target <= sl || i === segLens.length - 1) {
      const f = sl > 0 ? target / sl : 0;
      const a = pts[i];
      const b = pts[i + 1];
      return {
        lat: a.lat + (b.lat - a.lat) * f,
        lon: a.lon + (b.lon - a.lon) * f,
        dLat: b.lat - a.lat,
        dLon: b.lon - a.lon
      };
    }
    target -= sl;
  }
  return { lat: pts[pts.length - 1].lat, lon: pts[pts.length - 1].lon, dLat: 0, dLon: 1 };
}

export function getActiveConvoys(totalMinutes, settlements) {
  const lines = getTradeRoutesGraph(settlements);
  const out = [];
  for (const line of lines) {
    const legMin = line.legHours * 60;
    const cycleMin = legMin * 2;
    const m = ((Math.floor(totalMinutes) + line.phaseMin) % cycleMin + cycleMin) % cycleMin;
    const goingToB = m < legMin;
    const t = goingToB ? m / legMin : (m - legMin) / legMin;
    const from = goingToB ? line.a : line.b;
    const to = goingToB ? line.b : line.a;

    const pts = goingToB ? line.waypoints : [...line.waypoints].reverse();
    const pos = samplePolyline(pts, t);
    const dir = Math.abs(pos.dLon) >= Math.abs(pos.dLat)
      ? (pos.dLon >= 0 ? 'E' : 'W')
      : (pos.dLat >= 0 ? 'N' : 'S');

    const cargoDef = CARGO_GOODS[from.townType] || { label: 'Mercadería Regional', icon: '📦' };
    const etaHours = Math.max(1, Math.round((1 - t) * line.legHours));

    out.push({
      id: line.id,
      kind: line.kind,
      fromName: from.name,
      toName: to.name,
      toTownType: to.townType,
      toLat: to.lat,
      toLon: to.lon,
      lat: pos.lat,
      lon: pos.lon,
      dir,
      t,
      etaHours,
      legHours: line.legHours,
      cargoLabel: `${cargoDef.icon} ${cargoDef.label}`
    });
  }
  return out;
}

export function getCargoOfferForTown(currentTownType, settlements, totalMinutes = 0) {
  const byType = new Map();
  for (const s of settlements || []) {
    if (s.isTown && s.townType) byType.set(s.townType, s);
  }
  const origin = byType.get(currentTownType) || byType.get('humans');
  if (!origin) return null;

  const choices = ['humans', 'dwarves', 'elves'].filter(t => t !== currentTownType && byType.has(t));
  if (choices.length === 0) return null;
  const targetType = choices[0];
  const dest = byType.get(targetType);
  const km = Math.max(50, Math.round(haversineKm(origin, dest)));
  const rewardGold = Math.max(18, Math.round(km / 95));
  const rewardXp = Math.max(25, Math.round(km / 80));
  const cargo = CARGO_GOODS[origin.townType] || { label: 'Mercadería', icon: '📦' };

  return {
    id: `cargo_${origin.townType}_${dest.townType}`,
    fromTownType: origin.townType,
    fromName: origin.name,
    toTownType: dest.townType,
    toName: dest.name,
    cargoLabel: `${cargo.icon} ${cargo.label}`,
    km,
    rewardGold,
    rewardXp,
    expiresAt: Math.round(totalMinutes + 72 * 60) // 72h de plazo
  };
}

/**
 * Sincroniza un convoy visible en el mapa local: si bajaste al sector justo
 * sobre el convoy en el Atlas (<15 km), lo ubica a ~3 casillas del jugador.
 */
export function buildPinnedLocalConvoy(convoy, localOrigin, playerX = 0, playerY = 0, isBlockedAt = null) {
  if (!convoy || !localOrigin) return null;
  const offsets = [[3, 0], [-3, 0], [0, 3], [0, -3], [2, 2], [-2, -2]];
  let chosenTx = playerX + 3;
  let chosenTy = playerY;
  for (const [ox, oy] of offsets) {
    const tx = playerX + ox;
    const ty = playerY + oy;
    const c = metersToLatLon(localOrigin.lat, localOrigin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const t = sampleLocalTile(c.lat, c.lon);
    const blocked = !isWalkableForConvoy(convoy.kind, t) || (typeof isBlockedAt === 'function' && isBlockedAt(tx, ty, convoy.kind));
    if (!blocked) {
      chosenTx = tx;
      chosenTy = ty;
      break;
    }
  }
  // Si el punto elegido cae dentro de una casa o entre árboles, busca el tile libre más cercano.
  if (typeof isBlockedAt === 'function') {
    const free = findFreeTileNear(chosenTx, chosenTy, isBlockedAt, convoy.kind, 6);
    chosenTx = free.tx;
    chosenTy = free.ty;
  }
  return {
    ...convoy,
    tx: chosenTx,
    ty: chosenTy,
    fx: chosenTx,
    fy: chosenTy
  };
}

export function buildLocalConvoyFromAtlas(convoy, localOrigin, isBlockedAt = null) {
  if (!convoy || !localOrigin) return null;
  const kmDist = haversineKm(localOrigin, { lat: convoy.lat, lon: convoy.lon });
  if (kmDist > 120) return null;

  const dLatM = (convoy.lat - localOrigin.lat) * 111320;
  const dLonM = (convoy.lon - localOrigin.lon) * 111320 * Math.cos((localOrigin.lat * Math.PI) / 180);
  let tx = Math.round(dLonM / TILE_METERS);
  let ty = Math.round(-dLatM / TILE_METERS);

  if (kmDist < 15 && Math.hypot(tx, ty) <= 4) {
    tx = 3;
    ty = 0;
  } else if (Math.hypot(tx, ty) > 22) {
    const ang = Math.atan2(ty, tx);
    tx = Math.round(Math.cos(ang) * 12);
    ty = Math.round(Math.sin(ang) * 12);
  }
  // No nacer dentro de una casa, una muralla o una copa de árbol.
  if (typeof isBlockedAt === 'function') {
    const free = findFreeTileNear(tx, ty, isBlockedAt, convoy.kind, 10);
    tx = free.tx;
    ty = free.ty;
  }
  return {
    ...convoy,
    tx,
    ty,
    fx: tx,
    fy: ty
  };
}

/** Primer tile libre alrededor de (tx, ty), en anillos crecientes. */
function findFreeTileNear(tx, ty, isBlockedAt, kind, maxR = 8) {
  if (typeof isBlockedAt !== 'function') return { tx, ty };
  if (!isBlockedAt(tx, ty, kind)) return { tx, ty };
  for (let r = 1; r <= maxR; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (!isBlockedAt(tx + dx, ty + dy, kind)) return { tx: tx + dx, ty: ty + dy };
      }
    }
  }
  return { tx, ty };
}

export function isWalkableForConvoy(kind, tile) {
  if (!tile) return false;
  if (kind === 'ship') return tile.elev <= 0 && !tile.isAnomaly;
  return (tile.elev > 0 || tile.isAnomaly) && tile.elev <= 0.54 && !tile.isLake;
}

/**
 * Avanza un convoy local. `isBlockedAt(tx, ty, kind)` es opcional y, si se pasa,
 * reemplaza el chequeo de terreno por uno completo (terreno + pueblos + bosque):
 * lo arma main.js con isConvoyTileBlocked. Si el convoy choca, rodea el obstáculo
 * eligiendo el giro con más tirada libre (la dirección que sigue despejada más
 * tiles), con preferencia de mano fija para bordear casas y murallas; si no hay
 * ninguna salida, se detiene sin atravesar.
 */
export function stepLocalConvoy(localConvoy, dtSec, localOrigin, isBlockedAt = null) {
  if (!localConvoy) return;
  const speedTilesPerSec = localConvoy.kind === 'ship' ? 1.25 : 0.95;
  const step = speedTilesPerSec * dtSec;
  const RUN_MAX = 14;
  const dirVec = d => (d === 'E' ? [1, 0] : d === 'W' ? [-1, 0] : d === 'S' ? [0, 1] : [0, -1]);
  const blocked = (tx, ty) => {
    if (typeof isBlockedAt === 'function') return Boolean(isBlockedAt(tx, ty, localConvoy.kind));
    if (!localOrigin) return false;
    const c = metersToLatLon(localOrigin.lat, localOrigin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    return !isWalkableForConvoy(localConvoy.kind, sampleLocalTile(c.lat, c.lon));
  };
  // Tiles libres seguidos en línea recta desde el tile actual, hasta RUN_MAX.
  const freeRun = (dx, dy) => {
    let x = Math.round(localConvoy.fx), y = Math.round(localConvoy.fy), n = 0;
    for (let k = 0; k < RUN_MAX; k++) {
      x += dx; y += dy;
      if (blocked(x, y)) break;
      n++;
    }
    return n;
  };
  let [vx, vy] = dirVec(localConvoy.dir);
  let nextFx = localConvoy.fx + vx * step;
  let nextFy = localConvoy.fy + vy * step;

  if (localOrigin || typeof isBlockedAt === 'function') {
    const ntx = Math.round(nextFx);
    const nty = Math.round(nextFy);
    if (blocked(ntx, nty)) {
      // Giro de rodeo: derecha, izquierda o media vuelta (callejón sin salida).
      const RIGHT = { E: 'S', S: 'W', W: 'N', N: 'E' };
      const LEFT = { E: 'N', N: 'W', W: 'S', S: 'E' };
      const BACK = { E: 'W', W: 'E', N: 'S', S: 'N' };
      const bias = localConvoy.avoidBias === -1 ? -1 : 1;
      const first = bias > 0 ? RIGHT : LEFT;
      const second = bias > 0 ? LEFT : RIGHT;
      const cur = localConvoy.dir;
      const recent = Array.isArray(localConvoy.recent) ? localConvoy.recent : (localConvoy.recent = []);
      let picked = null, bestScore = -Infinity;
      // Primero los giros laterales (rodear); la media vuelta queda sólo para cuando no hay lateral libre.
      const tryPick = (list) => {
        for (const alt of list) {
          const [ax, ay] = dirVec(alt);
          const atx = Math.round(localConvoy.fx) + ax;
          const aty = Math.round(localConvoy.fy) + ay;
          if (blocked(atx, aty)) continue;
          // Preferir la tirada más larga evita meterse en huecos sin salida; la mano fija desempata
          // y no volver sobre los últimos tiles evita oscilar entre cuatro casillas.
          let score = Math.min(freeRun(ax, ay), 12) * 10;
          if (alt === first[cur]) score += 3;
          else if (alt === second[cur]) score += 1;
          if (recent.includes(`${atx},${aty}`)) score -= 6;
          if (score > bestScore) { bestScore = score; picked = alt; }
        }
      };
      tryPick([first[cur], second[cur]]);
      if (!picked) tryPick([BACK[cur]]);
      if (!picked) {
        // Encerrado: espera en el borde (no atraviesa ni salta). Cambia de mano para el próximo intento.
        localConvoy.blockedTicks = (localConvoy.blockedTicks || 0) + 1;
        if (localConvoy.blockedTicks % 8 === 0) localConvoy.avoidBias = -bias;
        return;
      }
      localConvoy.blockedTicks = 0;
      localConvoy.dir = picked;
      [vx, vy] = dirVec(picked);
      nextFx = localConvoy.fx + vx * step;
      nextFy = localConvoy.fy + vy * step;
    }
  }

  // Guarda el tramo recorrido para que el render interpole entre ticks (avance de a píxeles).
  localConvoy.prevFx = localConvoy.fx;
  localConvoy.prevFy = localConvoy.fy;
  localConvoy.stepAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  localConvoy.stepMs = Math.max(16, dtSec * 1000);
  localConvoy.fx = nextFx;
  localConvoy.fy = nextFy;
  localConvoy.tx = Math.round(localConvoy.fx);
  localConvoy.ty = Math.round(localConvoy.fy);
  const recent = Array.isArray(localConvoy.recent) ? localConvoy.recent : (localConvoy.recent = []);
  const here = `${localConvoy.tx},${localConvoy.ty}`;
  if (recent[recent.length - 1] !== here) {
    recent.push(here);
    if (recent.length > 24) recent.shift();
  }
}
