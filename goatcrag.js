/**
 * Risco de la Cabra — el único lugar del mundo donde vive la cabra montesa
 * salvaje (la montura especial que trepa las cumbres de Forja Alta).
 *
 * Es una repisa de roca en la Alta Montaña, a un sendero corto del camino del
 * norte de Forja Alta: un piso de roca pisable, rodeado por un anillo de
 * paredones (cliff_wall, que bloquea el paso) y con una única boca: un sendero
 * angosto que baja hasta el camino del pueblo. Adentro viven tres cabras
 * montesas, siempre en los mismos puestos: se las puede herir y domar con lazo
 * de cuero, y la cría cae como botín al matarlas.
 *
 * Igual que el Cubil del Oso de las Cumbres (osocubil.js) y el Claro del Lobo
 * Negro (wolfglade.js), el sembrado es determinista (función pura de lat/lon) y
 * sólo pisa tierra firme: no toca agua, ríos, pueblos ni caminos, así que lo ya
 * recorrido y los guardados viejos no se mueven.
 */
import { hash2 } from './noise.js';
import { TILE_METERS } from './config.js';
/** Radio de la "zona del risco" (píldora, fauna y aviso de llegada), en tiles desde el borde. */
export const GOAT_CRAG_ZONE_TILES = 7;
/** Ancho del anillo de roca que cierra el risco (en tiles, medido desde su borde). */
export const GOAT_CRAG_RING_TILES = 2.4;
/** Ancho del sendero que sube al risco desde el camino del norte de Forja Alta (en tiles). */
export const GOAT_CRAG_TRAIL_HALF = 0.8;
export const GOAT_CRAG = {
  id: 'risco_cabra_montesa',
  name: 'Risco de la Cabra',
  article: 'el',
  icon: '🐐',
  // A 33 tiles al norte del centro de Forja Alta (lat -32.0, lon -68.65), sobre la roca alta.
  lat: -31.995553, lon: -68.648570,
  rx: 4.8, ry: 4.0,
  seed: 3.4,
  // Boca del sendero: punta del camino del norte de Forja Alta (tile 0,-24).
  trail: { lat: -31.996766, lon: -68.650000 },
  region: 'Forja Alta',
  biome: 'Alta Montaña',
  tagline: 'Una repisa de roca colgada sobre Forja Alta, con paredones por todos lados y un solo sendero: acá vive la cabra montesa, la única que trepa las cumbres sin cuerda.',
  roster: ['goat_crag']
};
const GC_G = GOAT_CRAG;
const GC_LAT_PER_TILE = TILE_METERS / 111320;
const GC_COS_LAT = Math.cos((GC_G.lat * Math.PI) / 180);
const GC_LON_PER_TILE = GC_LAT_PER_TILE / Math.max(0.05, GC_COS_LAT);
// El sendero, en tiles relativos al centro del risco (dx al este, dy al sur).
const GC_TRAIL_A = { x: 0, y: GC_G.ry * 0.82 };
const GC_TRAIL_B = { x: (GC_G.trail.lon - GC_G.lon) / GC_LON_PER_TILE, y: -(GC_G.trail.lat - GC_G.lat) / GC_LAT_PER_TILE };
// Caja del risco: cubre el piso, el anillo y el sendero entero (que baja hasta el pueblo).
const GC_BOX_X = Math.max(GC_G.rx + GOAT_CRAG_RING_TILES + 2, Math.abs(GC_TRAIL_B.x) + GOAT_CRAG_TRAIL_HALF + 2);
const GC_BOX_Y = Math.max(GC_G.ry + GOAT_CRAG_RING_TILES + 2, Math.abs(GC_TRAIL_B.y) + GOAT_CRAG_TRAIL_HALF + 2);
/** ¿Esta coordenada cae en la caja del risco (con margen para el anillo, el sendero y la zona)? */
function gcInBox(lat, lon, extraTiles) {
  const latSpan = (GC_BOX_Y + extraTiles) * GC_LAT_PER_TILE;
  if (lat < GC_G.lat - latSpan || lat > GC_G.lat + latSpan) return false;
  const lonSpan = (GC_BOX_X + extraTiles) * GC_LON_PER_TILE;
  const dLon = ((lon - GC_G.lon + 540) % 360) - 180;
  return dLon >= -lonSpan && dLon <= lonSpan;
}
/** Coordenadas en tiles relativas al centro del risco (dx al este, dy al sur). */
export function goatCragLocal(lat, lon) {
  const dLon = ((lon - GC_G.lon + 540) % 360) - 180;
  return { dx: dLon / GC_LON_PER_TILE, dy: -(lat - GC_G.lat) / GC_LAT_PER_TILE };
}
/** Distancia (en tiles) a la elipse del risco: <= 1 adentro del piso. */
function gcEllipseMetric(dx, dy) {
  const th = Math.atan2(dy, dx);
  const wob = 1 + 0.07 * Math.sin(th * 3 + GC_G.seed * 2.1) + 0.05 * Math.sin(th * 5 + GC_G.seed * 4.3);
  return Math.hypot(dx / (GC_G.rx * wob), dy / (GC_G.ry * wob));
}
/** Distancia (en tiles) al sendero que sube al risco. */
function gcTrailDistance(dx, dy) {
  const ax = GC_TRAIL_A.x, ay = GC_TRAIL_A.y, bx = GC_TRAIL_B.x, by = GC_TRAIL_B.y;
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((dx - ax) * vx + (dy - ay) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(dx - (ax + vx * t), dy - (ay + vy * t));
}
/**
 * Huella del risco sobre un tile: null si está lejos, o { id, part } con
 * part = 'clearing' (piso de roca pisable) | 'ring' (paredón de roca que lo cierra) |
 * 'trail' (sendero angosto desde el camino del norte de Forja Alta). Se llama desde worldGen.js.
 */
export function getGoatCragFeature(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (!gcInBox(lat, lon, 0)) return null;
  const { dx, dy } = goatCragLocal(lat, lon);
  const m = gcEllipseMetric(dx, dy);
  if (m <= 1) return { id: GC_G.id, part: 'clearing' };
  if (gcTrailDistance(dx, dy) <= GOAT_CRAG_TRAIL_HALF) return { id: GC_G.id, part: 'trail' };
  // El anillo se mide en tiles reales desde el borde del risco.
  const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
  if (edgeTiles <= GOAT_CRAG_RING_TILES) return { id: GC_G.id, part: 'ring' };
  return null;
}
/** ¿La coordenada está adentro del piso del risco? */
export function isInGoatCrag(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!gcInBox(lat, lon, 0)) return false;
  const { dx, dy } = goatCragLocal(lat, lon);
  return gcEllipseMetric(dx, dy) <= 1;
}
const goatCragZoneCache = new Map();
/**
 * Zona del risco (píldora de zona, aviso de llegada y exclusión de la fauna normal):
 * el piso, el anillo, unos tiles alrededor y el sendero. null si está lejos.
 */
export function getGoatCragZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${Math.round(lat * 2000)}:${Math.round(lon * 2000)}`;
  const cached = goatCragZoneCache.get(key);
  if (cached !== undefined) return cached;
  let hit = null;
  if (gcInBox(lat, lon, GOAT_CRAG_ZONE_TILES)) {
    const { dx, dy } = goatCragLocal(lat, lon);
    const m = gcEllipseMetric(dx, dy);
    const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
    if (m <= 1 || edgeTiles <= GOAT_CRAG_ZONE_TILES || gcTrailDistance(dx, dy) <= GOAT_CRAG_TRAIL_HALF) hit = GC_G;
  }
  if (goatCragZoneCache.size > 4000) goatCragZoneCache.clear();
  goatCragZoneCache.set(key, hit);
  return hit;
}
/**
 * Puestos fijos de las cabras, en tiles relativos al centro del risco: el macho
 * viejo arriba (al norte), una al oeste y otra al este. Siempre los mismos
 * (mismo guardado, mismas coordenadas). Se usa desde fauna.js para sembrarlas.
 */
export const GOAT_CRAG_PACK = [
  { dx: 0.6, dy: -1.4, dir: 'S' },
  { dx: -2.2, dy: 0.4, dir: 'E' },
  { dx: 2.0, dy: 1.0, dir: 'W' }
];
/** Variación determinista para el piso del risco (piedritas, matas secas). */
export function goatCragTuft(gx, gy) {
  return hash2(gx * 1.9 - 3.1, gy * 2.1 + 7.7);
}
