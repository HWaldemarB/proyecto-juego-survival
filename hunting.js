import { TILE_METERS } from './config.js';
/**
 * Cotos de caza (hoja de ruta, sección C, punto 12: «El mapa está lleno de bichos»).
 *
 * Un coto de caza es un lugar marcado donde la fauna mantiene la densidad alta y
 * vuelve a aparecer antes: sirve para subir de nivel sin recorrer el mapa entero.
 * Fuera de los cotos el mapa queda más limpio para caminar: pocos encuentros,
 * en grupo y espaciados.
 *
 * Hay dos clases de coto:
 *   1. La Frontera de cada pueblo: la franja de 85 a 170 casillas alrededor del
 *      asentamiento, justo después de los Campos (el primer escalón salvaje).
 *   2. Los bosques profundos: bosque lejos del pueblo (más de 55 casillas), donde
 *      los árboles son el coto de caza de siempre.
 * Las zonas especiales (lagos con nombre, Lagos del Noreste, Claro del Lobo Negro,
 * Cubil del Oso de las Cumbres, Risco de la Cabra y Claro del Ciervo Blanco) no
 * son cotos: cada una tiene su fauna propia y tranquila.
 */
export const HUNTING_GROUNDS = {
  frontierMinTiles: 85,
  frontierMaxTiles: 170,
  forestMinTiles: 55,
  forestBiomes: ['Bosque Templado', 'Bosque Húmedo', 'Bosque Estacional', 'Taiga Boreal', 'Selva Tropical'],
  /* Minutos de juego que tarda en volver a aparecer un bicho (deadFauna.respawnMinutes). */
  respawn: {
    coto: 90,
    normal: 300,
    agua: 420,
    cuellilargo: 480
  }
};

const FOREST_LABELS = {
  'Bosque Templado': 'Bosque templado profundo',
  'Bosque Húmedo': 'Bosque húmedo profundo',
  'Bosque Estacional': 'Bosque estacional profundo',
  'Taiga Boreal': 'Taiga profunda',
  'Selva Tropical': 'Selva profunda'
};

/** ¿La zona es una de las especiales (lago con nombre, claro, cubil, risco, hart)? */
function isSpecialZone(zone) {
  if (!zone) return true;
  if (zone.lakeId || zone.gladeId || zone.cubilId || zone.riscoId || zone.hartId) return true;
  const b = zone.bandKey;
  return b === 'lake' || b === 'glade' || b === 'cubil' || b === 'risco' || b === 'hart';
}

/**
 * Coto de caza de una zona, o null si no lo es. `tile` es el tile local (para el
 * bioma de los bosques profundos; puede faltar y entonces sólo cuenta la Frontera).
 */
export function getHuntingGroundForZone(zone, tile) {
  if (!zone || isSpecialZone(zone)) return null;
  const d = zone.distTiles;
  if (!Number.isFinite(d)) return null;
  const s = zone.settlement;
  // 1) Frontera de un pueblo (la franja de 85 a 170 casillas). No aplica a las tierras salvajes lejanas.
  if (s && !zone.isWild && zone.ring === 2 && d >= HUNTING_GROUNDS.frontierMinTiles && d <= HUNTING_GROUNDS.frontierMaxTiles) {
    return {
      kind: 'frontier',
      id: `coto:frontera:${s.id}`,
      icon: '🎯',
      label: 'Coto de caza',
      name: `Coto de caza · Frontera de ${s.name}`,
      short: `Frontera de ${s.name}`,
      respawnMinutes: HUNTING_GROUNDS.respawn.coto
    };
  }
  // 2) Bosque profundo (bosque lejos del pueblo).
  const biome = tile && tile.biome;
  if (biome && HUNTING_GROUNDS.forestBiomes.includes(biome) && d >= HUNTING_GROUNDS.forestMinTiles) {
    const label = FOREST_LABELS[biome] || biome;
    return {
      kind: 'forest',
      id: `coto:bosque:${biome}`,
      icon: '🎯',
      label: 'Coto de caza',
      name: `Coto de caza · ${label}`,
      short: label,
      respawnMinutes: HUNTING_GROUNDS.respawn.coto
    };
  }
  return null;
}

/** Minutos de juego para que vuelva a aparecer un bicho según la especie y si es coto. */
export function huntingRespawnMinutes(speciesKey, coto) {
  if (speciesKey === 'cuellilargo') return HUNTING_GROUNDS.respawn.cuellilargo;
  if (speciesKey === 'fish' || speciesKey === 'heron') return HUNTING_GROUNDS.respawn.agua;
  return coto ? HUNTING_GROUNDS.respawn.coto : HUNTING_GROUNDS.respawn.normal;
}

/** Distancia en casillas entre dos coordenadas (para pruebas y cartel). */
export function tilesBetween(a, b) {
  const dLat = (a.lat - b.lat) * 111320;
  const dLon = ((a.lon - b.lon + 540) % 360 - 180) * 111320 * Math.cos((((a.lat + b.lat) / 2) * Math.PI) / 180);
  return Math.hypot(dLat, dLon) / TILE_METERS;
}
