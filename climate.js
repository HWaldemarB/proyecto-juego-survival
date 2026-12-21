import { fbm } from './noise.js';
import { wrapLon } from './coords.js';
import { getElevation } from './elevation.js';

// Caché cuantizada para elevación a barlovento (evita recalcular getElevation en cada píxel)
const upwindCache = new Map();
const MAX_UPWIND_CACHE = 8000;

function getUpwindElevation(lat, lon) {
  const wLon = wrapLon(lon);
  const qLat = Math.round(lat * 20);
  const qLon = Math.round(wLon * 20);
  const key = (qLat + 1800) * 7205 + (qLon + 3600);
  const cached = upwindCache.get(key);
  if (cached !== undefined) return cached;

  const val = getElevation(lat, wLon, 3).elev;
  if (upwindCache.size >= MAX_UPWIND_CACHE) {
    upwindCache.delete(upwindCache.keys().next().value);
  }
  upwindCache.set(key, val);
  return val;
}

/**
 * Calcula temperatura (°C) y humedad (0..1) con gradiente altitudinal,
 * cinturones de vientos dominantes y sombra orográfica real.
 * Reutiliza elevData sin recalcular la elevación del punto actual.
 */
export function getClimate(lat, lon, elevData) {
  const { elev, meters, nx, ny, nz } = elevData;
  const absLat = Math.abs(lat);

  const seaLevelTemp =
    28 - Math.pow(absLat / 90, 1.35) * 46 + fbm(nx * 1.2 + 12, ny * 1.2, 2) * 2.5;
  const lapse = elev > 0 ? (meters / 1000) * 6.0 : 0;
  const tempC = Math.round(seaLevelTemp - lapse);

  const windUpwindLonOffset = absLat < 30 ? 5.5 : absLat < 60 ? -5.5 : 4.0;
  const upwindElev = getUpwindElevation(lat, lon + windUpwindLonOffset);

  const rainShadow = upwindElev > 0.25 && elev < upwindElev ? Math.min(0.38, (upwindElev - elev) * 0.75) : 0;
  const orographicLift = elev > 0.22 && upwindElev <= 0.15 ? 0.16 : 0;

  const subtropicalDry = Math.exp(-Math.pow((absLat - 25) / 11, 2)) * 0.36;
  const coastalBonus = elev > 0 && elev < 0.14 ? 0.16 : 0;

  let moisture =
    0.60 -
    subtropicalDry -
    rainShadow +
    orographicLift +
    coastalBonus +
    fbm(nx * 1.8 - 5, nz * 1.8 + ny, 3) * 0.26;

  moisture = Math.max(0.05, Math.min(0.98, moisture));

  return { tempC, moisture };
}
