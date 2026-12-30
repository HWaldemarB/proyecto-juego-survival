/**
 * Claro del Lobo Negro — el único lugar del mundo donde vive el lobo negro salvaje.
 *
 * Un claro escondido en la taiga, a un paseo corto de la orilla norte del Lago Negro:
 * una elipse de pasto sin árboles, rodeada por un anillo de pinos tupidos y con una
 * única boca: un sendero angosto que baja hasta la orilla del lago. Ahí adentro vive
 * la manada (3 o 4 lobos negros), se los puede herir y domar con lazo de cuero, y la
 * cría cae como botín al matarlos.
 *
 * Igual que las lagunas con nombre (lakes.js), el sembrado es determinista (función
 * pura de lat/lon) y sólo pisa tierra firme de la taiga: no toca agua, ríos, pueblos
 * ni caminos, así que lo ya recorrido y los guardados viejos no se mueven.
 */
import { hash2 } from './noise.js';
import { TILE_METERS } from './config.js';

/** Radio de la "zona del claro" (píldora, fauna y aviso de llegada), en tiles desde el borde. */
export const WOLF_GLADE_ZONE_TILES = 9;
/** Ancho del anillo de pinos que esconde el claro (en tiles, medido desde su borde). */
export const WOLF_GLADE_RING_TILES = 2.6;
/** Ancho del sendero que entra al claro desde la orilla del Lago Negro (en tiles). */
export const WOLF_GLADE_TRAIL_HALF = 0.8;

export const WOLF_GLADE = {
  id: 'claro_lobo_negro',
  name: 'Claro del Lobo Negro',
  article: 'el',
  icon: '🐺',
  lat: 62.040702, lon: 19.992812,
  rx: 6.2, ry: 4.8,
  seed: 4.3,
  // Boca del sendero: la orilla norte del Lago Negro.
  trail: { lat: 62.038679, lon: 19.991949 },
  region: 'Yunque Oscuro',
  biome: 'Taiga Boreal',
  tagline: 'Un claro escondido entre los pinos: huellas enormes, huesos pelados y una manada de lobos negros que no deja entrar a cualquiera.',
  roster: ['wolf_black']
};

const G = WOLF_GLADE;
const LAT_PER_TILE = TILE_METERS / 111320;
const COS_LAT = Math.cos((G.lat * Math.PI) / 180);
const LON_PER_TILE = LAT_PER_TILE / Math.max(0.05, COS_LAT);
// El sendero, en tiles relativos al centro del claro (dx al este, dy al sur).
const TRAIL_A = { x: 0, y: G.ry * 0.82 };
const TRAIL_B = { x: (G.trail.lon - G.lon) / LON_PER_TILE, y: -(G.trail.lat - G.lat) / LAT_PER_TILE };

/** ¿Esta coordenada cae en la caja del claro (con margen para el anillo y la zona)? */
function inBox(lat, lon, extraTiles) {
  const maxTiles = Math.max(G.rx, G.ry) + WOLF_GLADE_RING_TILES + extraTiles + 2;
  const latSpan = maxTiles * LAT_PER_TILE;
  if (lat < G.lat - latSpan || lat > G.lat + latSpan) return false;
  const lonSpan = maxTiles * LON_PER_TILE;
  const dLon = ((lon - G.lon + 540) % 360) - 180;
  return dLon >= -lonSpan && dLon <= lonSpan;
}

/** Coordenadas en tiles relativas al centro del claro (dx al este, dy al sur). */
export function wolfGladeLocal(lat, lon) {
  const dLon = ((lon - G.lon + 540) % 360) - 180;
  return { dx: dLon / LON_PER_TILE, dy: -(lat - G.lat) / LAT_PER_TILE };
}

/** Distancia (en tiles) a la elipse del claro: <= 1 adentro del claro. */
function ellipseMetric(dx, dy) {
  const th = Math.atan2(dy, dx);
  const wob = 1 + 0.07 * Math.sin(th * 3 + G.seed * 2.1) + 0.05 * Math.sin(th * 5 + G.seed * 4.3);
  const r = Math.hypot(dx / (G.rx * wob), dy / (G.ry * wob));
  return r;
}

/** Distancia (en tiles) al sendero que entra al claro. */
function trailDistance(dx, dy) {
  const ax = TRAIL_A.x, ay = TRAIL_A.y, bx = TRAIL_B.x, by = TRAIL_B.y;
  const vx = bx - ax, vy = by - ay;
  const len2 = vx * vx + vy * vy || 1;
  let t = ((dx - ax) * vx + (dy - ay) * vy) / len2;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(dx - (ax + vx * t), dy - (ay + vy * t));
}

/**
 * Huella del claro sobre un tile: null si está lejos, o { id, part } con
 * part = 'clearing' (pasto, sin árboles) | 'ring' (anillo de pinos que lo esconde) |
 * 'trail' (sendero angosto desde el lago). Se llama desde worldGen.js en cada tile.
 */
export function getWolfGladeFeature(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (!inBox(lat, lon, 0)) return null;
  const { dx, dy } = wolfGladeLocal(lat, lon);
  const m = ellipseMetric(dx, dy);
  if (m <= 1) return { id: G.id, part: 'clearing' };
  if (trailDistance(dx, dy) <= WOLF_GLADE_TRAIL_HALF) return { id: G.id, part: 'trail' };
  // El anillo se mide en tiles reales desde el borde del claro.
  const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
  if (edgeTiles <= WOLF_GLADE_RING_TILES) return { id: G.id, part: 'ring' };
  return null;
}

/** ¿La coordenada está adentro del claro (pasto, sin árboles)? */
export function isInWolfGlade(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return false;
  if (!inBox(lat, lon, 0)) return false;
  const { dx, dy } = wolfGladeLocal(lat, lon);
  return ellipseMetric(dx, dy) <= 1;
}

const gladeZoneCache = new Map();
/** Zona del claro (claro + anillo + margen): la definición o null. La usa zones.js. */
export function getWolfGladeZoneAt(lat, lon) {
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  const key = `${Math.round(lat * 2000)}:${Math.round(lon * 2000)}`;
  const cached = gladeZoneCache.get(key);
  if (cached !== undefined) return cached;
  let hit = null;
  if (inBox(lat, lon, WOLF_GLADE_ZONE_TILES)) {
    const { dx, dy } = wolfGladeLocal(lat, lon);
    const m = ellipseMetric(dx, dy);
    const edgeTiles = Math.hypot(dx, dy) * (1 - 1 / Math.max(m, 1e-6));
    if (m <= 1 || edgeTiles <= WOLF_GLADE_ZONE_TILES || trailDistance(dx, dy) <= WOLF_GLADE_TRAIL_HALF) hit = G;
  }
  if (gladeZoneCache.size > 4000) gladeZoneCache.clear();
  gladeZoneCache.set(key, hit);
  return hit;
}

/**
 * Tiles fijos de la manada, en tiles relativos al centro del claro: el jefe de la
 * manada en el medio y tres más alrededor, siempre los mismos (mismo guardado,
 * mismas coordenadas). Se usa desde fauna.js para sembrarlos.
 */
export const WOLF_GLADE_PACK = [
  { dx: 0, dy: 0, dir: 'S' },
  { dx: -2, dy: -1, dir: 'E' },
  { dx: 2, dy: 1, dir: 'W' },
  { dx: 1, dy: -2, dir: 'S' }
];

/** Variación determinista para el pasto del claro (matas, piedritas). */
export function wolfGladeTuft(gx, gy) {
  return hash2(gx * 1.7 + 11.3, gy * 2.3 - 7.1);
}
