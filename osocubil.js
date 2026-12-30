/**
 * Cubil del Oso de las Cumbres — el único lugar del mundo donde vive el oso de
 * las cumbres salvaje (la montura especial de Pico de Hierro).
 *
 * Es un hueco de Alta Montaña a un paseo corto del campamento enano de Pico de
 * Hierro: un piso de roca pisable, rodeado por un anillo de paredes de roca
 * (cliff_wall, que sí bloquea el paso) y con una única boca: un sendero angosto
 * que baja hacia el campamento. Adentro viven tres osos de las cumbres, siempre
 * en los mismos puestos: se los puede herir y domar con lazo de cuero, y la cría
 * cae como botín al matarlos.
 *
 * Igual que el Claro del Lobo Negro (wolfglade.js) y las lagunas con nombre
 * (lakes.js), el sembrado es determinista (función pura de lat/lon) y sólo pisa
 * tierra firme: no toca agua, ríos, pueblos ni caminos, así que lo ya recorrido
 * y los guardados viejos no se mueven.
 */
import { hash2 } from './noise.js';
import { TILE_METERS } from './config.js';
/** Radio de la "zona del cubil" (píldora, fauna y aviso de llegada), en tiles desde el borde. */
export const BEAR_CUBIL_ZONE_TILES = 7;
/** Ancho del anillo de roca que cierra el cubil (en tiles, medido desde su borde). */
export const BEAR_CUBIL_RING_TILES = 2.4;
/** Ancho del sendero que entra al cubil desde el campamento de Pico de Hierro (en tiles). */
export const BEAR_CUBIL_TRAIL_HALF = 0.8;
export const BEAR_CUBIL = {
  id: 'cubil_oso_cumbres',
  name: 'Cubil del Oso de las Cumbres',
  article: 'el',
  icon: '🐻',
  // A 24 tiles (unos 360 m) al nordeste del campamento de Pico de Hierro (lat 38.0, lon -108.0).
  lat: 38.001617, lon: -107.996409,
  rx: 5.4, ry: 4.4,
  seed: 6.7,
  // Boca del sendero: el borde del campamento de Pico de Hierro.
  trail: { lat: 38.000674, lon: -107.998461 },
  region: 'Pico de Hierro',
  biome: 'Alta Montaña',
  tagline: 'Un hueco de roca en la ladera, cercado por paredones y con huellas enormes: acá vive el oso de las cumbres, el amo de la montaña.',
  roster: ['bear_peak']
};
const BC_G = BEAR_CUBIL;
const BC_LAT_PER_TILE = TILE_METERS / 111320;
const BC_COS_LAT = Math.cos((BC_G.lat * Math.PI) / 180);
const BC_LON_PER_TILE = BC_LAT_PER_TILE / Math.max(0.05, BC_COS_LAT);
// El sendero, en tiles relativos al centro del cubil (dx al este, dy al sur).
const BC_TRAIL_A = { x: 0, y: BC_G.ry * 0.82 };
const BC_TRAIL_B = { x: (BC_G.trail.lon - BC_G.lon) / BC_LON_PER_TILE, y: -(BC_G.trail.lat - BC_G.lat) / BC_LAT_PER_TILE };
/** ¿Esta coordenada cae en la caja del cubil (con margen para el anillo y la zona)? */
function bcInBox(lat, lon, extraTiles) {
  const maxTiles = Math.max(BC_G.rx, BC_G.ry) + BEAR_CUBIL_RING_TILES + extraTiles + 2;
  const latSpan = maxTiles * BC_LAT_PER_TILE;
  if (lat < BC_G.lat - latSpan || lat > BC_G.lat + latSpan) return false;
  const lonSpan = maxTiles * BC_LON_PER_TILE;
  const dLon = ((lon - BC_G.lon + 540) % 360) - 180;
  return dLon >= -lonSpan && dLon <= lonSpan;
}
/** Coordenadas en tiles relativas al centro del cubil (dx al este, dy al sur). */
export function bearCubilLocal(lat, lon) {
  const dLon = ((lon - BC_G.lon + 540) % 360) - 180;
  return { dx: dLon / BC_LON_PER_TILE, dy: -(lat - BC_G.lat) / BC_LAT_PER_TILE };
}
/** Distancia (en tiles) a la elipse del cubil: <= 1 adentro del piso. */
function bcEllipseMetric(dx, dy) {
  const th = Math.atan2(dy, dx);
  const wob = 1 + 0.07 * Math.sin(th * 3 + BC_G.seed * 2.1) + 0.05 * Math.sin(th * 5 + BC_G.seed * 4.3);
  return Math.hypot(dx / (BC_G.rx * wob), dy / (BC_G.ry * wob));
}
/** Distancia (en tiles) al sendero que entra al cubil. */
function bcTrailDistance(dx, dy) {
  const ax = BC_TRAIL_A.x, ay = BC_TRAIL_A.y, bx = BC_TRAIL_B.x, by = BC_TRAIL_B.y;
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((dx - ax) * vx + (dy - ay) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(dx - (ax + vx * t), dy - (ay + vy * t));
}
/**
 * Huella del cubil sobre un tile: null si está lejos, o { id, part } con
 * part = 'clearing' (piso de roca pisable) | 'ring' (paredón de roca que lo cierra) |
 * 'trail' (sendero angosto desde el campamento). Se llama desde worldGen.js en cada tile.
 */
export function getBearCubilFeature(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (!bcInBox(lat, lon, 0)) return null;
  const { dx, dy } = bearCubilLocal(lat, lon);
  const m = bcEllipseMetric(dx, dy);
  if (m <= 1) return { id: BC_G.id, part: 'clearing' };
  if (bcTrailDistance(dx, dy) <= BEAR_CUBIL_TRAIL_HALF) return { id: BC_G.id, part: 'trail' };
  // El anillo se mide en tiles reales desde el borde del cubil.
  const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
  if (edgeTiles <= BEAR_CUBIL_RING_TILES) return { id: BC_G.id, part: 'ring' };
  return null;
}
/** ¿La coordenada está adentro del piso del cubil? */
export function isInBearCubil(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!bcInBox(lat, lon, 0)) return false;
  const { dx, dy } = bearCubilLocal(lat, lon);
  return bcEllipseMetric(dx, dy) <= 1;
}
const bearCubilZoneCache = new Map();
/**
 * Zona del cubil (píldora de zona, aviso de llegada y exclusión de la fauna normal):
 * el piso, el anillo, unos tiles alrededor y el sendero. null si está lejos.
 */
export function getBearCubilZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${Math.round(lat * 2000)}:${Math.round(lon * 2000)}`;
  const cached = bearCubilZoneCache.get(key);
  if (cached !== undefined) return cached;
  let hit = null;
  if (bcInBox(lat, lon, BEAR_CUBIL_ZONE_TILES)) {
    const { dx, dy } = bearCubilLocal(lat, lon);
    const m = bcEllipseMetric(dx, dy);
    const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
    if (m <= 1 || edgeTiles <= BEAR_CUBIL_ZONE_TILES || bcTrailDistance(dx, dy) <= BEAR_CUBIL_TRAIL_HALF) hit = BC_G;
  }
  if (bearCubilZoneCache.size > 4000) bearCubilZoneCache.clear();
  bearCubilZoneCache.set(key, hit);
  return hit;
}
/**
 * Puestos fijos de los osos, en tiles relativos al centro del cubil: el viejo
 * del fondo (al norte), uno al oeste y otro al este. Siempre los mismos (mismo
 * guardado, mismas coordenadas). Se usa desde fauna.js para sembrarlos.
 */
export const BEAR_CUBIL_PACK = [
  { dx: 0.4, dy: -1.2, dir: 'S' },
  { dx: -2.4, dy: 0.6, dir: 'E' },
  { dx: 2.2, dy: 1.1, dir: 'W' }
];
/** Variación determinista para el piso del cubil (piedritas, matas secas). */
export function bearCubilTuft(gx, gy) {
  return hash2(gx * 1.7 - 5.3, gy * 2.3 + 9.1);
}
