import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';
import { sampleLocalTile } from './worldGen.js';
import { getNamedLakeZoneAt } from './lakes.js';
import { getWolfGladeZoneAt } from './wolfglade.js';
import { getBearCubilZoneAt } from './osocubil.js';
import { getGoatCragZoneAt } from './goatcrag.js';
import { getWhiteHartZoneAt } from './whitehart.js';
/**
 * Zonas del mundo con niveles FIJOS por especie.
 *
 * En este RPG cada criatura vale siempre lo mismo (un lobo gris es Nv.5 en
 * cualquier parte del mapa, como en Tibia). Lo que cambia al viajar es QUÉ
 * especies aparecen en cada región: cerca de Puerto Alba viven bichos Nv.1–3,
 * en los bosques de Lórien aparecen lobos y arañas, en la montaña de Forja
 * Alta osos y escorpiones, y en Krag-Mor los orcos. El lobo negro (Nv.10) es
 * la excepción: vive sólo en el Claro del Lobo Negro, junto al Lago Negro.
 *
 * Alrededor de cada asentamiento hay tres anillos medidos en tiles:
 *   Campiña  (0–40 tiles)  → el campo de farmeo seguro pegado al pueblo
 *   Campos   (40–85 tiles) → un escalón más de fauna
 *   Frontera (85+ tiles)   → la antesala salvaje
 * Lejos de toda civilización (más de ZONE_FAR_KM) manda la banda salvaje.
 */
let settlementsProvider = null;
export function setZoneSettlementsProvider(fn) {
  settlementsProvider = fn;
}
export const ZONE_RING_TILES = [40, 85];
export const ZONE_FAR_KM = 300;
export const ZONE_WILD_RINGS_KM = [600, 1500];
export const ZONE_MAX_LEVEL = 42;
export const ZONE_RING_NAMES = ['Campiña', 'Campos', 'Frontera'];
export const ZONE_WILD_NAMES = ['Tierras Salvajes', 'Tierras Salvajes Profundas', 'Confines del Mundo'];

/**
 * Cuenca de los lagos del noreste: el único sistema de lagos del mundo y el
 * único hogar salvaje del cuellilargo. Sobre el agua y la orilla (hasta
 * LAKE_SHORE_TILES de distancia) manda una zona de lago tranquila, con fauna
 * de nivel bajo; más adentro vuelve la tierra salvaje que corresponda.
 */
export const LAKE_BASIN = { latMin: 21.4, latMax: 28.6, lonMin: 32.2, lonMax: 35.8 };
export const LAKE_SHORE_TILES = 12;
export const LAKE_ZONE_LABEL = 'Lagos del Noreste';
const lakeBasinCache = new Map();

/** ¿Esta coordenada es agua de lago o su orilla (dentro de la cuenca del noreste)? */
export function isLakeBasinAt(lat, lon) {
  if (!(lat >= LAKE_BASIN.latMin && lat <= LAKE_BASIN.latMax && lon >= LAKE_BASIN.lonMin && lon <= LAKE_BASIN.lonMax)) return false;
  // caché por celdas de ~0,002° (~220 m): alcanza para la píldora de zona y el sembrado
  const key = `${Math.round(lat * 500)}:${Math.round(lon * 500)}`;
  const hit = lakeBasinCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const self = sampleLocalTile(lat, lon);
  if (self && self.isLake) ok = true;
  const d = LAKE_SHORE_TILES * TILE_METERS;
  for (let a = 0; a < 8 && !ok; a++) {
    const ang = (a / 8) * Math.PI * 2;
    const c = metersToLatLon(lat, lon, Math.cos(ang) * d, Math.sin(ang) * d);
    const t = sampleLocalTile(c.lat, c.lon);
    if (t && t.isLake) ok = true;
  }
  if (lakeBasinCache.size > 4000) lakeBasinCache.clear();
  lakeBasinCache.set(key, ok);
  return ok;
}

/**
 * Nivel FIJO de cada especie: vida, ataque y XP salen de acá y no cambian nunca.
 * Es la única fuente de verdad (fauna.js y spriteArt.js la usan).
 */
export const SPECIES_LEVEL = {
  // Fauna menor (Nv.1): se ve en la campiña de Puerto Alba y costas.
  heron: 1,
  crab: 1,
  fish: 1,
  // Nv.2: lo primero que pica cerca de los pueblos humanos.
  snake: 2,
  wolf_thin: 2,
  deer: 2,
  penguin: 2,
  // Nv.3–5: jabalí, yacaré, camello y el primer lobo gris de verdad.
  boar: 3,
  gator: 4,
  camel: 4,
  wild_horse: 3,
  cuellilargo: 6,
  goat: 5,
  wolf: 5,
  // Nv.7–13: bosque profundo y montaña.
  spider: 7,
  wolf_black: 10,
  bear_peak: 15,
  goat_crag: 12,
  deer_white: 15,
  bear: 12,
  scorpion: 13,
  // Nv.15: avanzada orca fuera de Krag-Mor.
  orc_scout: 15,
  // Nv.20–26: la fortaleza orca y su jefe.
  orc_warrior: 20,
  orc_shaman: 22,
  orc_warchief: 26,
  // Nv.30–38: el Laberinto de Minotauros (zona exclusiva de nivel alto).
  minotaur: 30,
  minotaur_king: 38,
  // Nv.32–42: la Montaña de Dragones, el escalón después de Krag-Mor.
  drake: 32,
  dragon: 36,
  dragon_elder: 42
};

/** Nivel fijo de una especie (1 si es desconocida). */
export function getSpeciesLevel(speciesKey) {
  const lv = SPECIES_LEVEL[speciesKey];
  return Number.isFinite(lv) ? lv : 1;
}

/**
 * Bandas por tipo de asentamiento: icono y lista de criaturas por anillo.
 * El nivel de la zona sale del mínimo y el máximo de su lista: no se escala
 * ninguna especie, sólo cambia quién vive ahí.
 */
export const ZONE_BANDS = {
  humans_town: {
    icon: '⚓',
    rosters: [
      ['crab', 'heron', 'fish', 'snake', 'deer', 'boar', 'wolf_thin', 'wild_horse'],
      ['snake', 'boar', 'wolf_thin', 'wild_horse', 'gator', 'wolf'],
      ['gator', 'wolf', 'spider', 'boar']
    ]
  },
  elves_town: {
    icon: '🌲',
    rosters: [
      ['deer', 'boar', 'wolf', 'spider'],
      ['wolf', 'spider'],
      ['bear', 'spider']
    ]
  },
  dwarves_town: {
    icon: '⛰️',
    rosters: [
      ['goat', 'wolf', 'spider'],
      ['spider', 'bear'],
      ['bear', 'scorpion', 'orc_scout']
    ]
  },
  orcs_town: {
    icon: '🪓',
    rosters: [
      ['orc_scout'],
      ['orc_scout', 'bear'],
      ['orc_warrior', 'orc_scout', 'bear']
    ]
  },
  humans_village: {
    icon: '🌾',
    rosters: [
      ['deer', 'heron', 'boar', 'snake', 'wolf_thin'],
      ['boar', 'wolf_thin', 'wolf', 'gator'],
      ['wolf', 'spider']
    ]
  },
  elves_village: {
    icon: '🍃',
    rosters: [
      ['deer', 'boar', 'wolf', 'spider'],
      ['wolf', 'spider'],
      ['bear', 'spider']
    ]
  },
  dwarves_village: {
    icon: '⛏️',
    rosters: [
      ['goat', 'wolf', 'spider'],
      ['bear', 'spider'],
      ['bear', 'scorpion']
    ]
  },
  orcs_camp: {
    icon: '🏕️',
    rosters: [
      ['orc_scout'],
      ['orc_scout', 'orc_warrior', 'bear'],
      ['orc_warrior', 'orc_scout', 'scorpion']
    ]
  },
  wild: {
    icon: '🌵',
    rosters: [
      ['wolf', 'spider', 'boar', 'wolf_thin'],
      ['bear', 'spider', 'scorpion', 'wolf'],
      ['bear', 'scorpion', 'orc_scout', 'orc_warrior']
    ]
  },
  /* Lagos del noreste: agua dulce mansa, sin bichos de nivel alto en la orilla.
     Acá vive el cuellilargo (Nv.6), que no aparece en ninguna otra zona. */
  lake: {
    icon: '💧',
    rosters: [
      ['heron', 'crab', 'fish', 'snake', 'deer', 'cuellilargo']
    ]
  },
  /* Claro del Lobo Negro: el único lugar del mundo con lobos negros salvajes.
     La lista sale de la definición del claro (wolfglade.js). */
  glade: {
    icon: '🐺',
    rosters: [
      ['wolf_black']
    ]
  },
  /* Cubil del Oso de las Cumbres: el único lugar del mundo con osos de las
     cumbres salvajes, en la Alta Montaña al nordeste de Pico de Hierro. */
  cubil: {
    icon: '🐻',
    rosters: [
      ['bear_peak']
    ]
  },
  /* Risco de la Cabra: el único lugar del mundo con cabras montesas salvajes,
     en la roca alta al norte de Forja Alta. */
  risco: {
    icon: '🐐',
    rosters: [
      ['goat_crag']
    ]
  },
  /* Claro del Ciervo Blanco: el único lugar del mundo con el ciervo blanco
     gigante, escondido en lo profundo del bosque de Lórien. */
  hart: {
    icon: '🦌',
    rosters: [
      ['deer_white']
    ]
  }
};

/**
 * Campamentos orcos salvajes por banda y anillo (null = no hay campamentos).
 * Fuera de la tierra orca sólo aparecen como avanzada de exploradores en las
 * tierras salvajes, nunca en la campiña ni en la frontera de un pueblo humano.
 */
export const ORC_CAMP_ROSTERS = {
  orcs_town: [null, ['orc_scout', 'orc_warrior'], ['orc_warrior', 'orc_shaman']],
  orcs_camp: [['orc_scout'], ['orc_scout', 'orc_warrior'], ['orc_warrior', 'orc_shaman']],
  wild: [null, ['orc_scout'], ['orc_scout', 'orc_warrior']]
};

function rosterRange(roster) {
  let lo = Infinity;
  let hi = 0;
  for (let i = 0; i < roster.length; i++) {
    const lv = getSpeciesLevel(roster[i]);
    if (lv < lo) lo = lv;
    if (lv > hi) hi = lv;
  }
  if (!Number.isFinite(lo)) return [1, 1];
  return [Math.min(ZONE_MAX_LEVEL, lo), Math.min(ZONE_MAX_LEVEL, hi)];
}

/** Lista de criaturas que pueden aparecer en una zona (array de claves). */
export function getZoneRoster(zone) {
  if (!zone || !zone.roster) return [];
  return zone.roster;
}

/** Criaturas de un campamento orco en la zona (null si no corresponde campamento). */
export function getOrcCampRoster(zone) {
  if (!zone) return null;
  const table = ORC_CAMP_ROSTERS[zone.bandKey];
  if (!table) return null;
  const list = table[zone.ring] || null;
  return list && list.length ? list : null;
}

function buildZone(bandKey, ring, settlement, distKm, distTiles, extra = null) {
  const band = ZONE_BANDS[bandKey] || ZONE_BANDS.wild;
  const roster = (extra && extra.roster && extra.roster.length ? extra.roster : null)
    || (band.rosters && (band.rosters[ring] || band.rosters[band.rosters.length - 1])) || [];
  const [lo, hi] = rosterRange(roster);
  const isWild = bandKey === 'wild';
  const label = (extra && extra.label)
    || (bandKey === 'lake'
      ? LAKE_ZONE_LABEL
      : isWild
        ? ZONE_WILD_NAMES[ring]
        : `${ZONE_RING_NAMES[ring]} de ${settlement ? settlement.name : 'la comarca'}`);
  return {
    key: (extra && extra.key) || (bandKey === 'lake' ? 'lake:lagos_noreste:0' : `${bandKey}:${settlement ? settlement.id : 'none'}:${ring}`),
    bandKey,
    isWild,
    icon: (extra && extra.icon) || band.icon,
    label,
    ring,
    lo,
    hi,
    roster,
    settlement: settlement || null,
    distKm: Number.isFinite(distKm) ? distKm : null,
    distTiles: Number.isFinite(distTiles) ? distTiles : null,
    ...(extra && extra.lakeId ? { lakeId: extra.lakeId, lakeTagline: extra.lakeTagline || '', lakeArticle: extra.lakeArticle || '' } : {}),
    ...(extra && extra.gladeId ? { gladeId: extra.gladeId, gladeTagline: extra.gladeTagline || '' } : {}),
    ...(extra && extra.cubilId ? { cubilId: extra.cubilId, cubilTagline: extra.cubilTagline || '' } : {}),
    ...(extra && extra.riscoId ? { riscoId: extra.riscoId, riscoTagline: extra.riscoTagline || '' } : {}),
    ...(extra && extra.hartId ? { hartId: extra.hartId, hartTagline: extra.hartTagline || '' } : {})
  };
}

/** Zona (banda + anillo) que corresponde a una coordenada del mundo. */
export function getZoneAt(lat, lon) {
  const glade = getWolfGladeZoneAt(lat, lon);
  if (glade) {
    return buildZone('glade', 0, null, Infinity, Infinity, {
      key: `glade:${glade.id}:0`,
      label: glade.name,
      icon: glade.icon || '🐺',
      roster: glade.roster,
      gladeId: glade.id,
      gladeTagline: glade.tagline
    });
  }
  const cubil = getBearCubilZoneAt(lat, lon);
  if (cubil) {
    return buildZone('cubil', 0, null, Infinity, Infinity, {
      key: `cubil:${cubil.id}:0`,
      label: cubil.name,
      icon: cubil.icon || '🐻',
      roster: cubil.roster,
      cubilId: cubil.id,
      cubilTagline: cubil.tagline
    });
  }
  const risco = getGoatCragZoneAt(lat, lon);
  if (risco) {
    return buildZone('risco', 0, null, Infinity, Infinity, {
      key: `risco:${risco.id}:0`,
      label: risco.name,
      icon: risco.icon || '🐐',
      roster: risco.roster,
      riscoId: risco.id,
      riscoTagline: risco.tagline
    });
  }
  const hart = getWhiteHartZoneAt(lat, lon);
  if (hart) {
    return buildZone('hart', 0, null, Infinity, Infinity, {
      key: `hart:${hart.id}:0`,
      label: hart.name,
      icon: hart.icon || '🦌',
      roster: hart.roster,
      hartId: hart.id,
      hartTagline: hart.tagline
    });
  }
  const namedLake = getNamedLakeZoneAt(lat, lon);
  if (namedLake) {
    return buildZone('lake', 0, null, Infinity, Infinity, {
      key: `lake:${namedLake.id}:0`,
      label: namedLake.name,
      icon: namedLake.icon || '🏞️',
      roster: namedLake.roster,
      lakeId: namedLake.id,
      lakeTagline: namedLake.tagline,
      lakeArticle: namedLake.article
    });
  }
  if (isLakeBasinAt(lat, lon)) return buildZone('lake', 0, null, Infinity, Infinity);
  const settlements = (settlementsProvider && settlementsProvider()) || [];
  let best = null;
  let bestKm = Infinity;
  for (let i = 0; i < settlements.length; i++) {
    const s = settlements[i];
    if (!s || !Number.isFinite(s.lat) || !Number.isFinite(s.lon)) continue;
    const km = haversineKm({ lat, lon }, { lat: s.lat, lon: s.lon });
    if (km < bestKm) { bestKm = km; best = s; }
  }
  if (!best) return buildZone('wild', 0, null, Infinity, Infinity);
  const distTiles = (bestKm * 1000) / TILE_METERS;
  if (bestKm > ZONE_FAR_KM) {
    const ring = bestKm < ZONE_WILD_RINGS_KM[0] ? 0 : bestKm < ZONE_WILD_RINGS_KM[1] ? 1 : 2;
    return buildZone('wild', ring, best, bestKm, distTiles);
  }
  let bandKey;
  if (best.isTown && best.townType) bandKey = `${best.townType}_town`;
  else if (best.factionId === 'orcs') bandKey = 'orcs_camp';
  else bandKey = `${best.factionId}_village`;
  if (!ZONE_BANDS[bandKey]) bandKey = 'wild';
  const ring = distTiles < ZONE_RING_TILES[0] ? 0 : distTiles < ZONE_RING_TILES[1] ? 1 : 2;
  return buildZone(bandKey, ring, best, bestKm, distTiles);
}

/**
 * Probabilidad de que un chunk (14×14 tiles) tenga un campamento orco salvaje.
 * Sólo en tierra orca (Krag-Mor y Colmillo Gris) y en las tierras salvajes lejanas.
 */
export function getOrcCampChance(zone) {
  if (!zone || !getOrcCampRoster(zone)) return 0;
  switch (zone.bandKey) {
    case 'orcs_town': return zone.ring === 1 ? 0.16 : 0.20;
    case 'orcs_camp': return zone.ring === 0 ? 0.12 : 0.20;
    case 'wild': return zone.ring === 1 ? 0.09 : 0.14;
    default: return 0;
  }
}

/**
 * Estado de la zona frente al nivel del jugador: 'danger' | 'calm' | 'normal'.
 * Peligro si la zona arranca muy por encima tuyo o si el techo se te va de las manos.
 */
export function getZoneThreat(zone, playerLevel) {
  if (!zone) return 'normal';
  const lv = Number(playerLevel) || 1;
  if (zone.lo > lv + 2) return 'danger';
  if (zone.hi > lv + 6) return 'danger';
  if (zone.hi <= lv - 3) return 'calm';
  return 'normal';
}
