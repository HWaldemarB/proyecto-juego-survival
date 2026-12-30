import { TILE_METERS } from './config.js';
import { metersToLatLon } from './coords.js';
import { sampleLocalTile, sampleWorld } from './worldGen.js';

/**
 * Expedición a los lagos del noreste: el único sistema de lagos del mundo y
 * el único hogar salvaje del cuellilargo. No desembarca en una costa de
 * océano sino en la orilla sur de un lago (bosque templado, lat 27.3525,
 * lon 33.585); el muelle y el velero anclado entran al agua rumbo norte.
 */
export const LAKE_EXPEDITION_LANDING = { lat: 27.3525, lon: 33.585, oceanDx: 0, oceanDy: -1 };

/**
 * Rutas marítimas reales desde Puerto Alba (v0.36).
 * Cada travesía busca el borde exacto tierra-océano al metro y despliega
 * un muelle de madera sobre el agua con el velero amarrado al extremo.
 */
export const SEA_ROUTES = [
  {
    id: 'valoria',
    name: 'Costa de Valoria',
    icon: '🌲',
    lat: 43.0,
    lon: 14.0,
    hours: 16,
    cost: 10,
    discoverXp: 30,
    desc: 'Bosques templados y praderas del continente norte'
  },
  {
    id: 'qadim',
    name: 'Costa de Qadim',
    icon: '🏜️',
    lat: 24.0,
    lon: 54.0,
    hours: 18,
    cost: 12,
    discoverXp: 35,
    desc: 'Dunas áridas y oasis orientales'
  },
  {
    id: 'aether',
    name: 'Islas de Aether',
    icon: '✨',
    lat: 16.0,
    lon: -35.0,
    hours: 14,
    cost: 15,
    discoverXp: 50,
    desc: 'Anomalía flotante en pleno océano atlántico'
  },
  {
    id: 'boreal',
    name: 'Fiordos Boreales',
    icon: '❄️',
    lat: 67.0,
    lon: 20.0,
    hours: 24,
    cost: 16,
    discoverXp: 45,
    desc: 'Tundra fría, taiga y cumbres nevadas'
  },
  {
    id: 'coral',
    name: 'Mar de Coral',
    icon: '🏝️',
    lat: -12.0,
    lon: 135.0,
    hours: 30,
    cost: 20,
    discoverXp: 55,
    desc: 'Archipiélago tropical del lejano oriente'
  },
  {
    id: 'lagos_noreste',
    name: 'Lagos del Noreste',
    icon: '💧',
    lat: LAKE_EXPEDITION_LANDING.lat,
    lon: LAKE_EXPEDITION_LANDING.lon,
    hours: 36,
    cost: 30,
    discoverXp: 80,
    inland: true,
    oceanDx: LAKE_EXPEDITION_LANDING.oceanDx,
    oceanDy: LAKE_EXPEDITION_LANDING.oceanDy,
    desc: 'Expedición a los lagos del noreste: agua dulce y cuellilargos salvajes'
  }
];

function isLandTile(lt) {
  return Boolean(lt && ((lt.elev > 0 && lt.elev <= 0.48) || lt.isAnomaly) && !lt.isLake && !lt.isRiver && lt.walkable);
}

function isOceanTile(lt) {
  return Boolean(lt && lt.elev <= 0 && !lt.isAnomaly && !lt.isLake && !lt.isRiver && lt.biome !== 'Banquisa Polar');
}

const landingCache = new Map();

export function findSafeLandingNear(targetLat, targetLon) {
  const cacheKey = `${targetLat.toFixed(3)},${targetLon.toFixed(3)}`;
  if (landingCache.has(cacheKey)) return landingCache.get(cacheKey);

  let pair = null;

  for (let ring = 0; ring <= 55 && !pair; ring++) {
    const step = ring * 0.38;
    const angles = ring === 0 ? 1 : 12;
    for (let a = 0; a < angles && !pair; a++) {
      const ang = (a / angles) * Math.PI * 2;
      const lat = Math.max(-79, Math.min(79, targetLat + Math.sin(ang) * step));
      const lon = ((targetLon + Math.cos(ang) * step + 540) % 360) - 180;
      const centerCell = sampleWorld(lat, lon, 6, 4);
      const centerLt = sampleLocalTile(lat, lon);
      if (!centerLt) continue;

      const centerIsLand = isLandTile(centerLt);
      const centerIsOcean = isOceanTile(centerLt);
      if (!centerIsLand && !centerIsOcean && !centerCell.isAnomaly) continue;

      // Buscar en los 4 vecinos cardinales (~0.20°) el tipo opuesto (tierra <-> océano)
      for (let d = 0; d < 4; d++) {
        const dang = (d / 4) * Math.PI * 2;
        const nLat = Math.max(-79, Math.min(79, lat + Math.sin(dang) * 0.20));
        const nLon = ((lon + Math.cos(dang) * 0.20 + 540) % 360) - 180;
        const nLt = sampleLocalTile(nLat, nLon);
        if (centerIsLand && isOceanTile(nLt)) {
          pair = { landLat: lat, landLon: lon, oceanLat: nLat, oceanLon: nLon };
          break;
        }
        if (centerIsOcean && isLandTile(nLt)) {
          pair = { landLat: nLat, landLon: nLon, oceanLat: lat, oceanLon: lon };
          break;
        }
      }
    }
  }

  if (!pair) {
    const exact = sampleLocalTile(targetLat, targetLon);
    return { lat: targetLat, lon: targetLon, biome: exact ? exact.biome : 'Costa', oceanDx: 1, oceanDy: 0 };
  }

  // Búsqueda binaria al metro para fijar la orilla exacta
  let lLat = pair.landLat;
  let lLon = pair.landLon;
  let oLat = pair.oceanLat;
  let oLon = pair.oceanLon;
  for (let i = 0; i < 20; i++) {
    const mLat = (lLat + oLat) / 2;
    const mLon = (lLon + oLon) / 2;
    const mLt = sampleLocalTile(mLat, mLon);
    if (isLandTile(mLt)) {
      lLat = mLat;
      lLon = mLon;
    } else {
      oLat = mLat;
      oLon = mLon;
    }
  }

  // Determinar dirección cardinal del muelle que entra al océano
  const vecLon = oLon - lLon;
  const vecLat = -(oLat - lLat); // en tiles, dy negativo es norte (+lat)
  const dirs = [
    { dx: 1, dy: 0 },
    { dx: -1, dy: 0 },
    { dx: 0, dy: 1 },
    { dx: 0, dy: -1 }
  ];
  let bestDir = dirs[0];
  let bestScore = -Infinity;
  for (const d of dirs) {
    let score = 0;
    for (let k = 1; k <= 4; k++) {
      const { lat, lon } = metersToLatLon(lLat, lLon, d.dx * k * TILE_METERS, -d.dy * k * TILE_METERS);
      const t = sampleLocalTile(lat, lon);
      if (isOceanTile(t)) score += 10;
    }
    const dot = d.dx * vecLon + d.dy * vecLat;
    score += dot * 1000;
    if (score > bestScore) {
      bestScore = score;
      bestDir = d;
    }
  }

  const landTile = sampleLocalTile(lLat, lLon);
  const res = {
    lat: lLat,
    lon: lLon,
    biome: landTile ? landTile.biome : 'Costa',
    oceanDx: bestDir.dx,
    oceanDy: bestDir.dy
  };
  landingCache.set(cacheKey, res);
  return res;
}

export function getAnchoredPierTiles(anchoredShip, origin) {
  if (!anchoredShip || !origin) return null;
  if (Math.abs(origin.lat - anchoredShip.lat) >= 0.01 || Math.abs(origin.lon - anchoredShip.lon) >= 0.01) {
    return null;
  }
  const odx = anchoredShip.oceanDx ?? 1;
  const ody = anchoredShip.oceanDy ?? 0;
  const tiles = new Map();
  // 3 tablones de muelle entrando al agua + tile 4 donde amarra el velero
  for (let k = 1; k <= 3; k++) {
    const tx = odx * k;
    const ty = ody * k;
    tiles.set(`${tx},${ty}`, { tx, ty, isPier: true, isShip: false });
  }
  const shipTx = odx * 4;
  const shipTy = ody * 4;
  tiles.set(`${shipTx},${shipTy}`, { tx: shipTx, ty: shipTy, isPier: false, isShip: true });
  return { tiles, shipTx, shipTy };
}
