/**
 * Lagunas y lagos con nombre.
 *
 * Lista curada: uno por región, siempre a un paseo corto del pueblo más cercano
 * (entre 0,8 y 1,6 km del centro, tierra adentro y lejos del mar y de los Lagos
 * del Noreste). Cada uno tiene su nombre, su pesca y su fauna propias, y se
 * dibuja como una laguna de verdad: agua, orilla pisable y despejada, juncos en
 * la orilla y nenúfares en el agua.
 *
 * El sembrado es determinista (función pura de lat/lon) y sólo pisa lo que ya
 * era tierra firme adentro de la elipse del lago: no toca el mar, ni los ríos,
 * ni los lagos que ya existían, ni los pueblos, ni el terreno que queda afuera
 * de la orilla. Así el mundo ya recorrido y los guardados viejos no se mueven.
 */
import { hash2 } from './noise.js';
import { TILE_METERS } from './config.js';

/** Ancho de la orilla pisable alrededor del agua (en tiles). */
export const NAMED_LAKE_SHORE_TILES = 2.2;
/** Radio de la "zona del lago" (píldora, fauna y aviso de llegada), en tiles desde el agua. */
export const NAMED_LAKE_ZONE_TILES = 12;

/**
 * La lista. `lat`/`lon` es el centro del agua; `rx`/`ry` son los semiejes en tiles
 * (el este-oeste y el norte-sur); `seed` desfasa el contorno irregular del lago;
 * `fish` son los pesos de pesca propios (los comunes valen tal cual, los raros se
 * multiplican por la caña y el nivel como en cualquier lago); `roster` es la fauna
 * que aparece en el agua y la orilla.
 */
export const NAMED_LAKES = [
  {
    id: 'laguna_del_sauce',
    name: 'Laguna del Sauce',
    article: 'la',
    icon: '🏞️',
    lat: -35.057803, lon: -62.459203,
    rx: 10, ry: 7, seed: 1.7,
    region: 'Vado del Sauce',
    biome: 'Pradera / Pampa',
    tagline: 'Una laguna mansa entre pastos, donde bajan los caballos a beber y las garzas a pescar.',
    roster: ['heron', 'fish', 'deer', 'boar', 'wild_horse', 'wolf_thin'],
    fish: { carpa: 26, trucha: 14, pescado_crudo: 16, lucio: 4, dorado: 3, esturion: 0.7 }
  },
  {
    id: 'laguna_del_juncal',
    name: 'Laguna del Juncal',
    article: 'la',
    icon: '🏞️',
    lat: -35.61078, lon: -50.540261,
    rx: 9, ry: 6, seed: 3.4,
    region: 'Puerto Alba',
    biome: 'Pantano / Humedal',
    tagline: 'Aguas quietas entre juncos y sauces, con garzas, serpientes y yacarés tomando sol.',
    roster: ['heron', 'fish', 'snake', 'deer', 'boar', 'gator', 'crab'],
    fish: { carpa: 22, bagre: 18, anguila: 12, pescado_crudo: 14, lucio: 6, mojarra_plateada: 16 }
  },
  {
    id: 'lago_del_dorado',
    name: 'Lago del Dorado',
    article: 'el',
    icon: '🏞️',
    lat: 42.987603, lon: 8.594841,
    rx: 10, ry: 7, seed: 5.1,
    region: 'Villa Trigal',
    biome: 'Bosque Húmedo',
    tagline: 'Un lago tibio y generoso, famoso por el dorado que pelea al final del anzuelo.',
    roster: ['heron', 'fish', 'snake', 'deer', 'boar', 'gator', 'wolf_thin'],
    fish: { carpa: 18, trucha: 16, bagre: 8, lucio: 8, dorado: 5, dorado_real: 3.5, esturion: 0.6 }
  },
  {
    id: 'lago_espejo_lorien',
    name: 'Lago Espejo de Lórien',
    article: 'el',
    icon: '🏞️',
    lat: -4.512397, lon: -56.003785,
    rx: 9, ry: 6, seed: 7.3,
    region: 'Lórien del Sur',
    biome: 'Bosque Estacional',
    tagline: 'El espejo de los elfos: agua clara entre árboles viejos, donde dicen que nada un pez que no es de este mundo.',
    roster: ['heron', 'fish', 'deer', 'boar', 'wolf', 'spider'],
    fish: { trucha: 18, carpa: 16, lucio: 8, dorado: 3, esturion: 1, pez_fantasma: 0.9 }
  },
  {
    id: 'laguna_luciernagas',
    name: 'Laguna de las Luciérnagas',
    article: 'la',
    icon: '🏞️',
    lat: 46.487603, lon: 17.994519,
    rx: 9, ry: 6, seed: 9.2,
    region: 'Copa Eterna',
    biome: 'Bosque Templado',
    tagline: 'De noche, miles de luciérnagas bailan sobre el agua y el bosque se queda callado.',
    roster: ['heron', 'fish', 'deer', 'boar', 'wolf', 'spider'],
    fish: { carpa: 20, trucha: 18, lucio: 8, dorado: 4, esturion: 0.8 }
  },
  {
    id: 'laguna_esmeralda',
    name: 'Laguna Esmeralda',
    article: 'la',
    icon: '🏞️',
    lat: -39.012397, lon: -67.554855,
    rx: 9, ry: 6, seed: 11.6,
    region: 'Claro Esmeralda',
    biome: 'Bosque Templado',
    tagline: 'Agua verde y transparente en el corazón del claro, con truchas gordas bajo los nenúfares.',
    roster: ['heron', 'fish', 'deer', 'boar', 'wolf', 'spider'],
    fish: { trucha: 20, carpa: 16, lucio: 9, dorado: 4, esturion: 0.9 }
  },
  {
    id: 'laguna_del_cuervo',
    name: 'Laguna del Cuervo',
    article: 'la',
    icon: '🏞️',
    lat: -31.603208, lon: -56.595241,
    rx: 9, ry: 6, seed: 13.8,
    region: 'Krag-Mor',
    biome: 'Estepa Fría',
    tagline: 'Una laguna fría y oscura en la estepa, donde bajan los cuervos y los lobos negros.',
    roster: ['heron', 'fish', 'scorpion', 'wolf_black'],
    fish: { trucha: 20, carpa: 14, lucio: 8, bagre: 6, esturion: 0.8 }
  },
  {
    id: 'laguna_viento_blanco',
    name: 'Laguna del Viento Blanco',
    article: 'la',
    icon: '🏞️',
    lat: 23.987603, lon: 50.99587,
    rx: 9, ry: 6, seed: 15.2,
    region: 'Colmillo Gris',
    biome: 'Estepa Fría',
    tagline: 'El viento peina el agua todo el día; en invierno, la orilla amanece blanca.',
    roster: ['heron', 'fish', 'scorpion', 'wolf_black'],
    fish: { trucha: 20, carpa: 12, lucio: 8, salmon: 6, esturion: 0.7 }
  },
  {
    id: 'laguna_caldera',
    name: 'Laguna de la Caldera',
    article: 'la',
    icon: '🏞️',
    lat: -32.00512, lon: -68.643009,
    rx: 9, ry: 6, seed: 17.5,
    region: 'Forja Alta',
    biome: 'Alta Montaña',
    tagline: 'Una taza de agua helada entre las rocas de la montaña, cerca del calor de la forja.',
    roster: ['heron', 'fish', 'goat', 'wolf', 'spider'],
    fish: { trucha: 22, carpa: 12, lucio: 8, esturion: 0.9 }
  },
  {
    id: 'laguna_del_condor',
    name: 'Laguna del Cóndor',
    article: 'la',
    icon: '🏞️',
    lat: 38.007007, lon: -107.999658,
    rx: 9, ry: 6, seed: 19.4,
    region: 'Pico de Hierro',
    biome: 'Alta Montaña',
    tagline: 'Allá arriba, donde planean los cóndores, el agua refleja las cumbres y cría truchas arcoíris.',
    roster: ['heron', 'fish', 'goat', 'wolf', 'spider'],
    fish: { trucha: 18, carpa: 14, lucio: 8, trucha_arcoiris: 4, esturion: 0.9 }
  },
  {
    id: 'lago_negro',
    name: 'Lago Negro',
    article: 'el',
    icon: '🏞️',
    lat: 62.037603, lon: 19.99195,
    rx: 10, ry: 7, seed: 21.9,
    region: 'Yunque Oscuro',
    biome: 'Taiga Boreal',
    tagline: 'Aguas negras y profundas en la taiga, donde los salmones suben a desovar.',
    roster: ['heron', 'fish', 'wolf', 'spider', 'wolf_black'],
    fish: { trucha: 16, carpa: 10, lucio: 10, salmon: 8, salmon_real: 4, esturion: 0.7 }
  }
];

const LAKE_BY_ID = new Map();
const LAKE_GEO = NAMED_LAKES.map(lake => {
  LAKE_BY_ID.set(lake.id, lake);
  const cosLat = Math.cos((lake.lat * Math.PI) / 180);
  const mDeg = (Math.max(lake.rx, lake.ry) * 1.45 + NAMED_LAKE_SHORE_TILES + NAMED_LAKE_ZONE_TILES + 2) * TILE_METERS / 111320;
  return {
    lake,
    cosLat,
    latMin: lake.lat - mDeg,
    latMax: lake.lat + mDeg,
    lonMin: -(mDeg / Math.max(0.05, cosLat)),
    lonMax: (mDeg / Math.max(0.05, cosLat))
  };
});

/** Definición de un lago por id (null si no existe). */
export function getNamedLakeById(id) {
  return (id && LAKE_BY_ID.get(id)) || null;
}

/** "el Lago Negro", "la Laguna del Sauce" (null si el id no es de un lago con nombre). */
export function getNamedLakePhrase(id) {
  const lake = getNamedLakeById(id);
  return lake ? `${lake.article} ${lake.name}` : null;
}

/**
 * Radio del agua en la dirección (dx, dy) medido en tiles desde el centro, con
 * el contorno irregular del lago (dos o tres ondas suaves según su semilla).
 */
function lakeEdge(lake, dx, dy) {
  const dist = Math.hypot(dx, dy);
  if (dist < 1e-6) return { dist, edge: Math.min(lake.rx, lake.ry) };
  const th = Math.atan2(dy, dx);
  const base = 1 / Math.hypot(Math.cos(th) / lake.rx, Math.sin(th) / lake.ry);
  const ang = Math.atan2(dy / lake.ry, dx / lake.rx);
  const wob = 1
    + 0.11 * Math.sin(ang * 3 + lake.seed * 2.1)
    + 0.07 * Math.sin(ang * 5 + lake.seed * 4.3)
    + 0.05 * Math.sin(ang * 2 + lake.seed * 6.7);
  return { dist, edge: base * wob };
}

/** Paso común: ¿esta coordenada cae en el agua o la orilla de algún lago con nombre? */
function lakeAt(lat, lon, extraTiles) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  for (let i = 0; i < LAKE_GEO.length; i++) {
    const g = LAKE_GEO[i];
    if (lat < g.latMin || lat > g.latMax) continue;
    const dLon = ((lon - g.lake.lon + 540) % 360) - 180;
    if (dLon < g.lonMin || dLon > g.lonMax) continue;
    const dx = (dLon * 111320 * g.cosLat) / TILE_METERS;
    const dy = ((lat - g.lake.lat) * 111320) / TILE_METERS;
    const { dist, edge } = lakeEdge(g.lake, dx, dy);
    if (dist <= edge + extraTiles) return { lake: g.lake, dist, edge };
  }
  return null;
}

/**
 * Huella de un lago con nombre sobre un tile: null si está lejos, o
 * { id, water, shore, lily, reeds }. `lily` = nenúfar en el agua; `reeds` = juncos
 * en la orilla. Se llama desde worldGen.js para cada tile (barato: 11 cajas).
 */
export function getNamedLakeFeature(lat, lon) {
  const hit = lakeAt(lat, lon, NAMED_LAKE_SHORE_TILES);
  if (!hit) return null;
  const { lake, dist, edge } = hit;
  const qLat = Math.round(lat * 100000);
  const qLon = Math.round(lon * 100000);
  const h = hash2(qLat * 0.00071 + lake.seed * 3.1, qLon * 0.00093 - lake.seed * 5.7);
  if (dist <= edge) {
    // Nenúfares: bancos cerca de la orilla (y alguno suelto en el centro).
    const lily = h < (dist >= edge * 0.5 ? 0.16 : 0.05);
    return { id: lake.id, water: true, shore: false, lily, reeds: false };
  }
  return { id: lake.id, water: false, shore: true, lily: false, reeds: h < 0.3 };
}

/**
 * Zona del lago (agua + orilla + anillo de NAMED_LAKE_ZONE_TILES): devuelve la
 * definición del lago o null. La usa zones.js para la píldora, el aviso de
 * llegada y la fauna propia del lugar.
 */
const zoneCache = new Map();
export function getNamedLakeZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${Math.round(lat * 2000)}:${Math.round(lon * 2000)}`;
  const cached = zoneCache.get(key);
  if (cached !== undefined) return cached;
  const hit = lakeAt(lat, lon, NAMED_LAKE_ZONE_TILES);
  const lake = hit ? hit.lake : null;
  if (zoneCache.size > 4000) zoneCache.clear();
  zoneCache.set(key, lake);
  return lake;
}

/** ¿Este tile es agua de un lago con nombre? (para pesca, render y pruebas) */
export function isNamedLakeWater(tile) {
  return Boolean(tile && tile.namedLake && tile.isLake);
}
