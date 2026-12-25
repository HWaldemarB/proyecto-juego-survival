import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';
import { hash2 } from './noise.js';
import { sampleLocalTile, sampleWorld } from './worldGen.js';
import { ensureSettlementEconomy, stepSettlementEconomy } from './economy.js';

/**
 * Sistema de facciones y aldeas controladas (estilo WorldBox acotado).
 * Cada raza se asienta en biomas acordes, con tope de población, radio y expansión limitada.
 */
export const FACTION_DEFS = {
  humans: {
    id: 'humans',
    name: 'Reinos del Valle',
    race: 'Humanos',
    icon: '🛡️',
    color: '#38bdf8',
    bgAlpha: 'rgba(56, 189, 248, 0.16)',
    biomes: ['Pradera / Pampa', 'Estepa Templada', 'Costa Arenosa', 'Río / Cuenca Fluvial'],
    maxPop: 45,
    maxRadiusKm: 260,
    maxSettlements: 5,
    names: ['Vado del Sauce', 'Puerto Alba', 'Villa Trigal', 'Estancia Real', 'Río Claro', 'Puente Viejo']
  },
  elves: {
    id: 'elves',
    name: 'Senda Silvana',
    race: 'Elfos Silvanos',
    icon: '🏹',
    color: '#4ade80',
    bgAlpha: 'rgba(74, 222, 128, 0.16)',
    biomes: ['Bosque Templado', 'Bosque Húmedo', 'Bosque Estacional', 'Selva Tropical'],
    maxPop: 35,
    maxRadiusKm: 230,
    maxSettlements: 5,
    names: ['Lórien del Sur', 'Copa Eterna', 'Claro Esmeralda', 'Hoja Plateada', 'Senda Verde', 'Raíz Antigua']
  },
  orcs: {
    id: 'orcs',
    name: 'Horda de la Ciénaga',
    race: 'Orcos',
    icon: '🪓',
    color: '#f97316',
    bgAlpha: 'rgba(249, 115, 22, 0.18)',
    biomes: ['Pantano / Humedal', 'Matorral Seco', 'Sabana', 'Estepa Fría'],
    maxPop: 40,
    maxRadiusKm: 240,
    maxSettlements: 5,
    names: ['Krag-Mor', 'Barro Rojo', 'Colmillo Gris', 'Pantano Negro', 'Garra Seca', 'Fuerte Ceniza']
  },
  dwarves: {
    id: 'dwarves',
    name: 'Clanes de la Roca',
    race: 'Enanos',
    icon: '⚒️',
    color: '#eab308',
    bgAlpha: 'rgba(234, 179, 8, 0.18)',
    biomes: ['Alta Montaña', 'Taiga Boreal', 'Tundra'],
    maxPop: 38,
    maxRadiusKm: 210,
    maxSettlements: 5,
    names: ['Forja Alta', 'Pico de Hierro', 'Yunque Oscuro', 'Roca Profunda', 'Salón Dorado', 'Cumbre Fría']
  }
};

const SEED_CANDIDATES = {
  humans: [
    { lat: -36.0, lon: -61.5 },
    { lat: -35.6, lon: -56.0 },
    { lat: 43.0, lon: 14.0 }
  ],
  elves: [
    { lat: -4.5, lon: -56.0 },
    { lat: 46.5, lon: 18.0 },
    { lat: -39.0, lon: -68.0 }
  ],
  orcs: [
    { lat: -33.5, lon: -58.5 },
    { lat: 6.0, lon: 22.0 },
    { lat: 24.0, lon: 51.0 }
  ],
  dwarves: [
    { lat: -32.0, lon: -70.0 },
    { lat: 38.0, lon: -108.0 },
    { lat: 67.0, lon: 20.0 }
  ]
};

export const factionState = {
  simDays: 1,
  settlements: [],
  diplomacy: {
    'humans:elves': 'Alianza',
    'humans:dwarves': 'Alianza',
    'elves:dwarves': 'Tregua',
    'humans:orcs': 'Hostil',
    'elves:orcs': 'Hostil',
    'dwarves:orcs': 'Hostil'
  },
  events: []
};

export function getDiplomacyStatus(f1, f2) {
  if (!f1 || !f2 || f1 === f2) return 'Propia';
  const k1 = `${f1}:${f2}`;
  const k2 = `${f2}:${f1}`;
  return factionState.diplomacy?.[k1] || factionState.diplomacy?.[k2] || 'Neutral';
}

export function getReputationRank(rep = 0) {
  if (rep >= 50) return { label: 'Héroe', color: '#4ade80', buyMult: 0.75, sellMult: 1.2 };
  if (rep >= 25) return { label: 'Aliado', color: '#38bdf8', buyMult: 0.85, sellMult: 1.1 };
  if (rep >= 10) return { label: 'Amistoso', color: '#a3e635', buyMult: 0.95, sellMult: 1.05 };
  if (rep <= -20) return { label: 'Enemigo', color: '#f87171', buyMult: 1.25, sellMult: 0.8 };
  return { label: 'Neutral', color: '#cbd5e1', buyMult: 1.0, sellMult: 1.0 };
}

let nextSettlementSeq = 1;

function findBiomeSpotNear(targetLat, targetLon, allowedBiomes) {
  for (let ring = 0; ring <= 14; ring++) {
    const step = ring * 0.45;
    for (let a = 0; a < (ring === 0 ? 1 : 8); a++) {
      const ang = (a / 8) * Math.PI * 2;
      const lat = Math.max(-82, Math.min(82, targetLat + Math.sin(ang) * step));
      const lon = targetLon + Math.cos(ang) * step;
      const cell = sampleWorld(lat, lon, 4, 4);
      if (cell.elev > 0 && !cell.isLake && allowedBiomes.includes(cell.biome)) {
        return { lat, lon, cell };
      }
    }
  }
  return null;
}


function findCoastalSpotNear(targetLat, targetLon) {
  // Escanea hacia el este desde targetLon hasta cruzar del continente al océano y afina por búsqueda binaria a ~1 m
  for (let latOff of [0, -1.0, 1.0, -2.0, 2.0]) {
    const lat = Math.max(-80, Math.min(80, targetLat + latOff));
    let prevLon = targetLon;
    let prevTile = sampleLocalTile(lat, prevLon);
    for (let dLon = 0.25; dLon <= 14.0; dLon += 0.25) {
      const lon = targetLon + dLon;
      const tile = sampleLocalTile(lat, lon);
      if (prevTile.elev > 0 && !prevTile.isLake && tile.elev <= 0 && !tile.isLake) {
        let lo = prevLon;
        let hi = lon;
        for (let i = 0; i < 28; i++) {
          const mid = (lo + hi) / 2;
          if (sampleLocalTile(lat, mid).elev > 0) lo = mid;
          else hi = mid;
        }
        const cell = sampleWorld(lat, lo, 5, 6);
        return { lat, lon: lo, cell };
      }
      prevLon = lon;
      prevTile = tile;
    }
  }
  return findBiomeSpotNear(targetLat, targetLon, FACTION_DEFS.humans.biomes);
}

function getLevelLabel(pop) {
  if (pop >= 26) return 'Pueblo';
  if (pop >= 12) return 'Aldea';
  return 'Campamento';
}

function pickSettlementName(factionId, idx) {
  const names = FACTION_DEFS[factionId].names;
  return names[idx % names.length];
}

export function initFactions() {
  factionState.simDays = 1;
  factionState.settlements = [];
  factionState.diplomacy = {
    'humans:elves': 'Alianza',
    'humans:dwarves': 'Alianza',
    'elves:dwarves': 'Tregua',
    'humans:orcs': 'Hostil',
    'elves:orcs': 'Hostil',
    'dwarves:orcs': 'Hostil'
  };
  factionState.events = ['Día 1: Pacto marítimo y terrestre activo entre Puerto Alba, Lórien y Forja Alta.'];
  nextSettlementSeq = 1;

  Object.entries(SEED_CANDIDATES).forEach(([factionId, spots]) => {
    const def = FACTION_DEFS[factionId];
    spots.forEach((spot, idx) => {
      const isPuertoAlba = factionId === 'humans' && idx === 1;
      const isForjaAlta = factionId === 'dwarves' && idx === 0;
      const isKragMor = factionId === 'orcs' && idx === 0;
      const isLorien = factionId === 'elves' && idx === 0;
      const isTown = isPuertoAlba || isForjaAlta || isKragMor || isLorien;
      const townType = isPuertoAlba ? 'humans' : isForjaAlta ? 'dwarves' : isKragMor ? 'orcs' : isLorien ? 'elves' : null;
      const found = isPuertoAlba
        ? findCoastalSpotNear(spot.lat, spot.lon)
        : findBiomeSpotNear(spot.lat, spot.lon, def.biomes);
      if (!found) return;
      const pop = isPuertoAlba ? 18 : isForjaAlta ? 22 : isKragMor ? 20 : isLorien ? 22 : 4 + idx * 3;
      const townLevel = isPuertoAlba
        ? 'Ciudad Portuaria'
        : isForjaAlta
          ? 'Ciudadela Enana'
          : isKragMor
            ? 'Fortaleza Orca'
            : isLorien
              ? 'Ciudadela Élfica'
              : getLevelLabel(pop);
      const s = {
        id: `set_${nextSettlementSeq++}`,
        name: pickSettlementName(factionId, idx),
        factionId,
        lat: found.lat,
        lon: found.lon,
        biome: found.cell.biome,
        isTown,
        townType,
        pop,
        maxPop: def.maxPop,
        radiusKm: 65 + pop * 3,
        level: townLevel,
        wood: 45,
        stone: 35,
        food: 50,
        herbs: 16
      };
      ensureSettlementEconomy(s, factionState.simDays);
      factionState.settlements.push(s);
    });
  });
}

export function pickFactionForBiome(biome) {
  for (const [id, def] of Object.entries(FACTION_DEFS)) {
    if (def.biomes.includes(biome)) return id;
  }
  return 'humans';
}

export function seedSettlementAt(lat, lon) {
  const cell = sampleWorld(lat, lon, 5, 4);
  if (cell.elev <= 0 && !cell.isAnomaly) {
    return { ok: false, msg: 'No se puede fundar una aldea en el océano.' };
  }
  const factionId = pickFactionForBiome(cell.biome);
  const def = FACTION_DEFS[factionId];
  const existing = factionState.settlements.filter(s => s.factionId === factionId);
  if (existing.length >= def.maxSettlements) {
    return { ok: false, msg: `${def.race} alcanzó el límite de ${def.maxSettlements} asentamientos.` };
  }
  const nearby = factionState.settlements.find(s => haversineKm({ lat, lon }, s) < 90);
  if (nearby) {
    return { ok: false, msg: `Ya existe ${nearby.name} muy cerca de esta zona.` };
  }

  const s = {
    id: `set_${nextSettlementSeq++}`,
    name: pickSettlementName(factionId, existing.length + nextSettlementSeq),
    factionId,
    lat,
    lon,
    biome: cell.biome,
    pop: 2,
    maxPop: def.maxPop,
    radiusKm: 60,
    level: 'Campamento',
    wood: 10,
    stone: 5,
    food: 15
  };
  ensureSettlementEconomy(s, factionState.simDays);
  factionState.settlements.push(s);
  return { ok: true, settlement: s, msg: `Fundado ${s.name} (${def.race}) con 2 colonos.` };
}

export function stepFactions(days = 30) {
  factionState.simDays += days;
  if (!factionState.diplomacy) {
    factionState.diplomacy = {
      'humans:elves': 'Alianza',
      'humans:dwarves': 'Alianza',
      'elves:dwarves': 'Tregua',
      'humans:orcs': 'Hostil',
      'elves:orcs': 'Hostil',
      'dwarves:orcs': 'Hostil'
    };
  }
  if (!Array.isArray(factionState.events)) factionState.events = [];
  let newOutposts = 0;

  if (days >= 4) {
    const edStatus = getDiplomacyStatus('elves', 'dwarves');
    if (edStatus === 'Tregua' && factionState.simDays >= 15 && Math.random() < 0.55) {
      factionState.diplomacy['elves:dwarves'] = 'Alianza';
      factionState.events.unshift(`Día ${factionState.simDays}: Lórien del Sur y Forja Alta firmaron Alianza Comercial.`);
    } else if (Math.random() < 0.45) {
      const target = factionState.settlements.find(s => s.isTown && s.townType !== 'orcs');
      if (target) {
        target.wood = Math.min(250, (target.wood || 0) + 12);
        target.stone = Math.min(250, (target.stone || 0) + 10);
        factionState.events.unshift(`Día ${factionState.simDays}: Caravana aliada reforzó suministros de ${target.name}.`);
      }
    } else {
      const frontier = factionState.settlements.find(s => !s.isTown && s.factionId !== 'orcs');
      if (frontier) {
        frontier.food = Math.max(4, (frontier.food || 12) - 5);
        factionState.events.unshift(`Día ${factionState.simDays}: Patrulla de Krag-Mor hostigó ${frontier.name}; la milicia resistió.`);
      }
    }
    if (factionState.events.length > 6) factionState.events = factionState.events.slice(0, 6);
  }

  const snapshot = [...factionState.settlements];
  for (const s of snapshot) {
    const def = FACTION_DEFS[s.factionId];
    stepSettlementEconomy(s, days, factionState.simDays);
    const popDelta = s.prosperity === 'Escasez'
      ? (days >= 10 && s.pop > 2 ? -1 : 0)
      : Math.max(days >= 14 ? 1 : 0, Math.round((days / (s.prosperity === 'Próspero' ? 16 : 24)) * (1 + s.pop * 0.06)));
    s.pop = Math.max(2, Math.min(s.maxPop, s.pop + popDelta));
    s.radiusKm = Math.min(def.maxRadiusKm, Math.round(60 + s.pop * 4.2));
    if (!s.isTown) s.level = getLevelLabel(s.pop);

    // Expansión acotada: si supera 24 hab y no alcanzó el tope de la facción, puede fundar 1 puesto acorde a su bioma
    const count = factionState.settlements.filter(x => x.factionId === s.factionId).length;
    if (s.pop >= 24 && count < def.maxSettlements && Math.random() < 0.35) {
      const ang = Math.random() * Math.PI * 2;
      const dLat = Math.sin(ang) * 2.2;
      const dLon = Math.cos(ang) * 2.4;
      const spot = findBiomeSpotNear(s.lat + dLat, s.lon + dLon, def.biomes);
      if (spot && !factionState.settlements.some(other => haversineKm(spot, other) < 110)) {
        s.pop -= 6;
        s.level = getLevelLabel(s.pop);
        const newSet = {
          id: `set_${nextSettlementSeq++}`,
          name: pickSettlementName(s.factionId, count + nextSettlementSeq),
          factionId: s.factionId,
          lat: spot.lat,
          lon: spot.lon,
          biome: spot.cell.biome,
          pop: 4,
          maxPop: def.maxPop,
          radiusKm: 70,
          level: 'Campamento',
          wood: 15,
          stone: 8,
          food: 20,
          herbs: 10
        };
        ensureSettlementEconomy(newSet, factionState.simDays);
        factionState.settlements.push(newSet);
        newOutposts++;
      }
    }
  }
  return newOutposts;
}

// --- Materialización en Sector Local (Tibia 2.5D) ---
const localSettlementCache = new Map();

export function resetLocalSettlements() {
  localSettlementCache.clear();
}

export function findNearestSettlement(lat, lon, maxKm = 25) {
  let best = null;
  let bestDist = maxKm;
  for (const s of factionState.settlements) {
    const d = haversineKm({ lat, lon }, s);
    if (d < bestDist) {
      bestDist = d;
      best = s;
    }
  }
  return best;
}

function buildLocalSettlementLayout(settlement, origin) {
  const key = `${settlement.id}:${origin.lat.toFixed(4)}:${origin.lon.toFixed(4)}`;
  if (localSettlementCache.has(key)) return localSettlementCache.get(key);

  // Convertir posición del asentamiento a tiles relativos al origin local
  const dLatM = (settlement.lat - origin.lat) * 111320;
  const dLonM = (settlement.lon - origin.lon) * 111320 * Math.cos((origin.lat * Math.PI) / 180);
  const centerTx = Math.round(dLonM / TILE_METERS);
  const centerTy = Math.round(-dLatM / TILE_METERS);

  const structures = [];
  const villagers = [];
  const occupied = new Set();

  // Fogata central
  structures.push({ type: 'campfire', tx: centerTx, ty: centerTy, factionId: settlement.factionId, settlement });
  occupied.add(`${centerTx},${centerTy}`);

  const hutCount = Math.min(8, Math.max(2, Math.floor(settlement.pop / 4)));
  for (let i = 0; i < hutCount * 3 && structures.length < hutCount + 1; i++) {
    const ang = (i / (hutCount * 1.5)) * Math.PI * 2 + hash2(i, 7) * 0.6;
    const rad = 2.5 + hash2(i * 3, 11) * 5.5;
    const tx = Math.round(centerTx + Math.cos(ang) * rad);
    const ty = Math.round(centerTy + Math.sin(ang) * rad);
    const k = `${tx},${ty}`;
    if (occupied.has(k)) continue;

    const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(lat, lon);
    if (!tile.walkable || tile.isRiver || tile.isLake) continue;

    occupied.add(k);
    structures.push({
      type: 'hut',
      tx,
      ty,
      factionId: settlement.factionId,
      settlement
    });
  }

  const npcCount = Math.min(12, Math.max(3, Math.ceil(settlement.pop / 2)));
  const roles = ['Recolector', 'Leñador', 'Vigía', 'Constructor'];
  for (let i = 0; i < npcCount; i++) {
    const h1 = hash2(i * 5.1, settlement.pop);
    const h2 = hash2(settlement.pop, i * 8.3);
    const tx = centerTx + Math.round((h1 - 0.5) * 10);
    const ty = centerTy + Math.round((h2 - 0.5) * 10);
    if (occupied.has(`${tx},${ty}`)) continue;
    villagers.push({
      id: `${settlement.id}_npc_${i}`,
      factionId: settlement.factionId,
      role: roles[i % roles.length],
      settlement,
      tx,
      ty,
      homeTx: centerTx,
      homeTy: centerTy,
      dir: h1 > 0.5 ? 'E' : 'W',
      nextMoveAt: performance.now() + 900 + i * 280
    });
  }

  const layout = { settlement, structures, villagers };
  localSettlementCache.set(key, layout);
  return layout;
}

export function getLocalSettlementData(origin, playerLat, playerLon) {
  const nearest = findNearestSettlement(playerLat, playerLon, 16);
  if (!nearest || nearest.isTown) return null;
  return buildLocalSettlementLayout(nearest, origin);
}

export function updateVillagers(state, now) {
  const layout = getLocalSettlementData(state.localOrigin, state.player.coord.lat, state.player.coord.lon);
  if (!layout) return false;

  let moved = false;
  const structSet = new Set(layout.structures.map(s => `${s.tx},${s.ty}`));
  const dirs = [
    { dx: 1, dy: 0, d: 'E' },
    { dx: -1, dy: 0, d: 'W' },
    { dx: 0, dy: 1, d: 'S' },
    { dx: 0, dy: -1, d: 'N' }
  ];

  for (const v of layout.villagers) {
    if (now < v.nextMoveAt) continue;
    v.nextMoveAt = now + 1100 + Math.floor(Math.random() * 1600);
    const chosen = dirs[Math.floor(Math.random() * dirs.length)];
    const ntx = v.tx + chosen.dx;
    const nty = v.ty + chosen.dy;
    if (Math.hypot(ntx - v.homeTx, nty - v.homeTy) > 8) continue;
    if (ntx === Math.round(state.player.x) && nty === Math.round(state.player.y)) continue;
    if (structSet.has(`${ntx},${nty}`)) continue;

    const { lat, lon } = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, ntx * TILE_METERS, -nty * TILE_METERS);
    const nextTile = sampleLocalTile(lat, lon);
    if (!nextTile.walkable || nextTile.isRiver || nextTile.isLake) continue;

    v.prevTx = v.tx;
    v.prevTy = v.ty;
    v.moveAnimStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    v.moveAnimMs = 240;
    v.tx = ntx;
    v.ty = nty;
    v.dir = chosen.d;
    moved = true;
  }
  return moved;
}
