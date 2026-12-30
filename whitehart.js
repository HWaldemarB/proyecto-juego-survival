/**
 * Claro del Ciervo Blanco — el único lugar del mundo donde vive el ciervo blanco
 * gigante, la última montura especial (de inspiración élfica).
 *
 * Un claro escondido en lo más profundo del bosque de Lórien, al final de un sendero
 * angosto que sale de la orilla sur del Lago Espejo: una elipse de pasto sin árboles,
 * rodeada por un anillo de árboles tupidos y con una única boca: el sendero que sube
 * hasta la orilla del lago. Adentro hay UN SOLO ciervo blanco (no una manada), arisco
 * y esquivo: huye en zigzag, se cansa y, agotado, se deja domar con lazo de cuero y
 * Néctar Élfico. La cría cae como botín al matarlo.
 *
 * Igual que el Claro del Lobo Negro (wolfglade.js), el sembrado es determinista
 * (función pura de lat/lon) y sólo pisa tierra firme: no toca agua, ríos, pueblos ni
 * caminos, así que lo ya recorrido y los guardados viejos no se mueven.
 */
import { hash2 } from './noise.js';
import { TILE_METERS } from './config.js';

/** Radio de la "zona del claro" (píldora, fauna y aviso de llegada), en tiles desde el borde. */
export const WHITE_HART_ZONE_TILES = 9;
/** Ancho del anillo de árboles que esconde el claro (en tiles, medido desde su borde). */
export const WHITE_HART_RING_TILES = 2.6;
/** Ancho del sendero que baja al claro desde la orilla del Lago Espejo (en tiles). */
export const WHITE_HART_TRAIL_HALF = 0.8;

export const WHITE_HART = {
  id: 'claro_ciervo_blanco',
  name: 'Claro del Ciervo Blanco',
  article: 'el',
  icon: '🦌',
  // A 21,5 tiles al sur del centro del Lago Espejo de Lórien (lat -4.512397, lon -56.003785),
  // en pleno bosque estacional, lejos de cualquier pueblo.
  lat: -4.515294, lon: -56.003177,
  rx: 4.6, ry: 3.8,
  seed: 6.7,
  // Boca del sendero: la orilla sur del Lago Espejo (el sendero llega hasta el agua).
  trail: { lat: -4.513057, lon: -56.003664 },
  region: 'Lórien del Sur',
  biome: 'Bosque Estacional',
  tagline: 'Un claro escondido en lo más profundo del bosque de Lórien, al final de un sendero que sale de la orilla del Lago Espejo: ahí espera, solo, un ciervo blanco gigante de astas doradas.',
  roster: ['deer_white']
};

const WH_G = WHITE_HART;
const WH_LAT_PER_TILE = TILE_METERS / 111320;
const WH_COS_LAT = Math.cos((WH_G.lat * Math.PI) / 180);
const WH_LON_PER_TILE = WH_LAT_PER_TILE / Math.max(0.05, WH_COS_LAT);
// El sendero, en tiles relativos al centro del claro (dx al este, dy al sur).
const WH_TRAIL_A = { x: 0, y: WH_G.ry * 0.82 };
const WH_TRAIL_B = { x: (WH_G.trail.lon - WH_G.lon) / WH_LON_PER_TILE, y: -(WH_G.trail.lat - WH_G.lat) / WH_LAT_PER_TILE };
// Caja del claro: cubre el piso, el anillo y el sendero entero (que llega al lago).
const WH_BOX_X = Math.max(WH_G.rx + WHITE_HART_RING_TILES + 2, Math.abs(WH_TRAIL_B.x) + WHITE_HART_TRAIL_HALF + 2);
const WH_BOX_Y = Math.max(WH_G.ry + WHITE_HART_RING_TILES + 2, Math.abs(WH_TRAIL_B.y) + WHITE_HART_TRAIL_HALF + 2);

/** ¿Esta coordenada cae en la caja del claro (con margen para el anillo, el sendero y la zona)? */
function WH_inBox(lat, lon, extraTiles) {
  const latSpan = (WH_BOX_Y + extraTiles) * WH_LAT_PER_TILE;
  if (lat < WH_G.lat - latSpan || lat > WH_G.lat + latSpan) return false;
  const lonSpan = (WH_BOX_X + extraTiles) * WH_LON_PER_TILE;
  const dLon = ((lon - WH_G.lon + 540) % 360) - 180;
  return dLon >= -lonSpan && dLon <= lonSpan;
}

/** Coordenadas en tiles relativas al centro del claro (dx al este, dy al sur). */
export function whiteHartLocal(lat, lon) {
  const dLon = ((lon - WH_G.lon + 540) % 360) - 180;
  return { dx: dLon / WH_LON_PER_TILE, dy: -(lat - WH_G.lat) / WH_LAT_PER_TILE };
}

/** Distancia (en tiles) a la elipse del claro: <= 1 adentro del claro. */
function WH_ellipseMetric(dx, dy) {
  const th = Math.atan2(dy, dx);
  const wob = 1 + 0.07 * Math.sin(th * 3 + WH_G.seed * 2.1) + 0.05 * Math.sin(th * 5 + WH_G.seed * 4.3);
  return Math.hypot(dx / (WH_G.rx * wob), dy / (WH_G.ry * wob));
}

/** Distancia (en tiles) al sendero que entra al claro desde el Lago Espejo. */
function WH_trailDistance(dx, dy) {
  const ax = WH_TRAIL_A.x, ay = WH_TRAIL_A.y, bx = WH_TRAIL_B.x, by = WH_TRAIL_B.y;
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((dx - ax) * vx + (dy - ay) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(dx - (ax + vx * t), dy - (ay + vy * t));
}

/**
 * Huella del claro sobre un tile: null si está lejos, o { id, part } con
 * part = 'clearing' (pasto, sin árboles) | 'ring' (anillo de árboles que lo esconde) |
 * 'trail' (sendero angosto desde la orilla del Lago Espejo). Se llama desde worldGen.js.
 */
export function getWhiteHartFeature(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (!WH_inBox(lat, lon, 0)) return null;
  const { dx, dy } = whiteHartLocal(lat, lon);
  const m = WH_ellipseMetric(dx, dy);
  if (m <= 1) return { id: WH_G.id, part: 'clearing' };
  if (WH_trailDistance(dx, dy) <= WHITE_HART_TRAIL_HALF) return { id: WH_G.id, part: 'trail' };
  // El anillo se mide en tiles reales desde el borde del claro.
  const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
  if (edgeTiles <= WHITE_HART_RING_TILES) return { id: WH_G.id, part: 'ring' };
  return null;
}

/** ¿La coordenada está adentro del claro (pasto, sin árboles)? */
export function isInWhiteHart(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!WH_inBox(lat, lon, 0)) return false;
  const { dx, dy } = whiteHartLocal(lat, lon);
  return WH_ellipseMetric(dx, dy) <= 1;
}

const WH_hartZoneCache = new Map();
/**
 * Zona del claro (píldora de zona, aviso de llegada y exclusión de la fauna normal):
 * el piso, el anillo, unos tiles alrededor y el sendero. null si está lejos.
 */
export function getWhiteHartZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  // Caché fina (~2 m): el sendero es angosto (0,8 tiles de medio ancho) y la zona
  // tiene que seguir el borde del claro y del sendero, no un bloque de 55 m.
  const key = `${Math.round(lat * 50000)}:${Math.round(lon * 50000)}`;
  const cached = WH_hartZoneCache.get(key);
  if (cached !== undefined) return cached;
  let hit = null;
  if (WH_inBox(lat, lon, WHITE_HART_ZONE_TILES)) {
    const { dx, dy } = whiteHartLocal(lat, lon);
    const m = WH_ellipseMetric(dx, dy);
    const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
    if (m <= 1 || edgeTiles <= WHITE_HART_ZONE_TILES || WH_trailDistance(dx, dy) <= WHITE_HART_TRAIL_HALF) hit = WH_G;
  }
  if (WH_hartZoneCache.size > 4000) WH_hartZoneCache.clear();
  WH_hartZoneCache.set(key, hit);
  return hit;
}

/**
 * Puesto del ciervo blanco, en tiles relativos al centro del claro: uno solo, en el
 * medio del claro y mirando al sendero. Siempre el mismo (mismo guardado, mismas
 * coordenadas). Se usa desde fauna.js para sembrarlo.
 */
export const WHITE_HART_PACK = [
  { dx: 0.4, dy: -0.4, dir: 'S' }
];

/** Variación determinista para el pasto del claro (matas, piedritas, flores). */
export function whiteHartTuft(gx, gy) {
  return hash2(gx * 1.7 + 11.3, gy * 2.3 - 7.1);
}
