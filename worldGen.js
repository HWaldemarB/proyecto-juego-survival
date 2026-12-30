import { hash2 } from './noise.js';
import { getElevation } from './elevation.js';
import { getClimate } from './climate.js';
import { getHydrology } from './hydrology.js';
import { classifyBiome } from './biomes.js';
import { wrapLon } from './coords.js';
import { getNamedLakeFeature } from './lakes.js';
import { getWolfGladeFeature, wolfGladeTuft } from './wolfglade.js';
import { getBearCubilFeature, bearCubilTuft } from './osocubil.js';
import { getGoatCragFeature, goatCragTuft } from './goatcrag.js';
import { getWhiteHartFeature, whiteHartTuft } from './whitehart.js';

const worldCache = new Map();
const MAX_WORLD_CACHE = 24000;

const localTileCache = new Map();
const MAX_LOCAL_CACHE = 12000;

function getZoomBucket(zoom) {
  return zoom < 3 ? 0 : zoom < 8 ? 1 : 2;
}

export function sampleWorld(lat, lon, detailOctaves = 5, zoom = 1) {
  const wLon = wrapLon(lon);
  const qLat = Math.round(lat * 10000);
  const qLon = Math.round(wLon * 10000);
  const zBucket = getZoomBucket(zoom);
  const key = `${detailOctaves}:${zBucket}:${qLat}:${qLon}`;

  const hit = worldCache.get(key);
  if (hit !== undefined) return hit;

  const elevData = getElevation(lat, wLon, detailOctaves);
  elevData.lat = lat;
  const climateData = getClimate(lat, wLon, elevData);
  const hydroData = getHydrology(lat, wLon, zoom);
  let { biome, color } = classifyBiome(elevData, climateData, hydroData);

  // Lagos y lagunas con nombre: sólo pisan tierra firme adentro de su elipse
  // (nunca el mar, ni un río, ni un lago que ya existía, ni una anomalía).
  let isLake = hydroData.isLake;
  let isRiver = hydroData.isRiver;
  let namedLake = null;
  const named = getNamedLakeFeature(lat, wLon);
  if (named && named.water && elevData.elev > 0 && !elevData.isAnomaly) {
    isLake = true;
    isRiver = false;
    biome = 'Lago Interior';
    color = [36, 126, 184];
    namedLake = named.id;
  }

  const res = {
    elev: elevData.elev,
    meters: elevData.meters,
    isAnomaly: elevData.isAnomaly,
    tempC: climateData.tempC,
    moisture: climateData.moisture,
    isRiver,
    isLake,
    flow: hydroData.flow,
    biome,
    color,
    namedLake
  };

  if (worldCache.size >= MAX_WORLD_CACHE) {
    worldCache.delete(worldCache.keys().next().value);
  }
  worldCache.set(key, res);
  return res;
}

/**
 * Muestrea un tile local (15m x 15m) con caché LRU/FIFO por coordenada cuantizada.
 */
export function sampleLocalTile(lat, lon) {
  const wLon = wrapLon(lon);
  const qLat = Math.round(lat * 100000);
  const qLon = Math.round(wLon * 100000);
  const key = `${qLat}:${qLon}`;

  const hit = localTileCache.get(key);
  if (hit !== undefined) return hit;

  const base = sampleWorld(lat, wLon, 7, 16);
  const gx = Math.round(wLon * 7400);
  const gy = Math.round(lat * 7400);
  const micro = hash2(gx, gy);
  const micro2 = hash2(gx + 31, gy - 17);

  let feature = 'none';
  let walkable = true;
  let isPass = false;

  if ((base.elev <= 0 && !base.isAnomaly) || base.isLake) {
    walkable = base.biome === 'Banquisa Polar';
    if (!walkable && micro > 0.86) feature = 'wave';
  } else if (base.isRiver) {
    walkable = true;
    if (micro > 0.82) feature = 'wave';
  } else if (base.elev > 0.34 && !base.isAnomaly) {
    const passWave = Math.sin(gx * 0.14 + Math.cos(gy * 0.11) * 2.2) + Math.cos(gy * 0.13 - Math.sin(gx * 0.12) * 1.9);
    if (Math.abs(passWave) < 0.78 && base.elev <= 0.64) {
      isPass = true;
      walkable = true;
      if (micro2 < 0.08) feature = 'pebble';
      else if (micro2 > 0.92 && (base.biome.includes('Bosque') || base.biome.includes('Pradera') || base.biome.includes('Estepa') || base.biome.includes('Sabana') || base.biome.includes('Matorral'))) {
        /* claros templados de pie de monte (p. ej. el bosque que rodea Lórien) */
        feature = micro2 > 0.97 ? 'flax' : 'cotton';
      }
    } else if ((base.elev > 0.56 && micro > 0.52) || (base.elev <= 0.56 && base.elev > 0.43 && micro > 0.56)) {
      walkable = false;
      feature = 'cliff_wall';
    } else if (base.elev > 0.54 && micro > 0.43) {
      feature = 'high_mine';
    } else if (base.elev > 0.54 && micro > 0.34) {
      feature = 'iron_vein';
    } else if (micro > 0.965) {
      feature = 'mine_shaft';
    } else if (micro > 0.90) {
      feature = 'iron_vein';
    } else if (micro > 0.83) {
      feature = 'quarry_rock';
    } else if (micro2 < 0.07) {
      feature = 'pebble';
    }
  } else if (base.biome === 'Pantano / Humedal') {
    if (micro > 0.78) feature = 'swampTree';
    else if (micro > 0.56) feature = 'reeds';
    else if (micro > 0.52) feature = micro2 > 0.45 ? 'flax' : 'cotton';
    else if (micro2 > 0.88) feature = 'mushroom';
    else if (micro2 < 0.05) feature = 'twig';
  } else if (base.biome.includes('Selva') || base.biome.includes('Bosque')) {
    if (micro > 0.72) {
      feature = base.tempC < 9 ? 'pine' : micro2 > 0.65 ? 'birch' : 'tree';
    } else if (micro > 0.63) {
      feature = micro2 > 0.5 ? 'berryBush' : 'mushroom';
    } else if (micro > 0.585) {
      /* claros de sotobosque con algodón y lino silvestres */
      feature = micro2 > 0.5 ? 'cotton' : 'flax';
    } else if (micro2 > 0.93) {
      feature = 'twig';
    } else if (micro2 < 0.04) {
      feature = 'pebble';
    } else if (micro2 > 0.80) {
      feature = 'grass';
    }
  } else if (base.biome === 'Taiga Boreal') {
    if (micro > 0.68) feature = 'pine';
    else if (micro2 > 0.90) feature = 'rock';
    else if (micro2 < 0.05) feature = 'twig';
    else if (micro < 0.04) feature = 'pebble';
  } else if (base.biome === 'Sabana' || base.biome === 'Matorral Seco') {
    if (micro > 0.88) feature = 'acacia';
    else if (micro2 > 0.91) feature = 'spice_bush';
    else if (micro > 0.82) feature = micro2 > 0.55 ? 'cotton' : 'flax';
    else if (micro > 0.76) feature = 'berryBush';
    else if (micro2 > 0.94) feature = 'pebble';
    else if (micro2 < 0.04) feature = 'twig';
    else if (micro2 > 0.70) feature = 'grass';
  } else if (base.biome === 'Pradera / Pampa' || base.biome === 'Estepa Templada') {
    if (micro > 0.94) feature = micro2 > 0.5 ? 'birch' : 'tree';
    else if (micro > 0.89) feature = 'berryBush';
    else if (micro > 0.855) feature = micro2 > 0.5 ? 'flax' : 'cotton';
    else if (micro2 > 0.94) feature = 'twig';
    else if (micro2 < 0.05) feature = 'pebble';
    else if (micro2 > 0.62) feature = 'grass';
  } else if (base.biome === 'Costa Arenosa') {
    if (micro > 0.92 && base.tempC > 16) feature = 'palm';
    else if (micro2 > 0.90) feature = 'rock';
    else if (micro2 > 0.83) feature = 'pebble';
    else if (micro > 0.78 && micro2 > 0.55 && base.tempC > 12) feature = micro2 > 0.78 ? 'flax' : 'cotton';
    else if (micro < 0.04) feature = 'twig';
  } else if (base.biome === 'Desierto Árido') {
    if (micro > 0.91) feature = 'cactus';
    else if (micro2 > 0.90) feature = 'spice_bush';
    else if (micro > 0.78) feature = 'dune';
    else if (micro2 > 0.95) feature = 'rock';
    else if (micro2 < 0.04) feature = 'pebble';
  } else if (base.biome === 'Alta Montaña' || base.biome === 'Estepa Fría' || base.biome === 'Tundra') {
    if (micro > 0.80) feature = 'rock';
    else if (micro2 < 0.07) feature = 'pebble';
  }

  // Lagos y lagunas con nombre: el agua se pinta como lago interior (con
  // nenúfares cerca de la orilla) y la orilla queda siempre pisable y despejada,
  // con juncos acá y allá. Afuera de la orilla no se toca nada.
  const named = getNamedLakeFeature(lat, wLon);
  if (named) {
    if (named.water) {
      if (base.elev > 0 && !base.isAnomaly) {
        walkable = false;
        isPass = false;
        feature = named.lily ? 'lily' : (micro > 0.86 ? 'wave' : 'none');
      }
    } else if (base.elev > 0 && !base.isAnomaly && !base.isRiver) {
      walkable = true;
      feature = named.reeds ? 'reeds' : 'none';
    }
  }

  // Claro del Lobo Negro: un pasto escondido en la taiga con un anillo de pinos
  // y un sendero que baja a la orilla del Lago Negro. Sólo pisa tierra firme
  // (nunca agua, río ni anomalía); afuera del claro no se toca nada.
  const glade = getWolfGladeFeature(lat, wLon);
  if (glade && base.elev > 0 && !base.isAnomaly && !base.isRiver && !base.isLake) {
    walkable = true;
    isPass = false;
    if (glade.part === 'clearing') {
      const h = wolfGladeTuft(gx, gy);
      feature = h < 0.42 ? 'grass' : h > 0.95 ? 'pebble' : 'none';
    } else if (glade.part === 'trail') {
      feature = 'none';
    } else {
      feature = 'pine';
    }
  }

  // Cubil del Oso de las Cumbres: un hueco de roca en Alta Montaña, cerrado por un
  // anillo de paredones (cliff_wall, que bloquea el paso) y con un sendero angosto
  // que baja hasta el campamento de Pico de Hierro. El piso y el sendero quedan
  // siempre pisables (isPass) y sólo pisa tierra firme; afuera no se toca nada.
  const cubil = getBearCubilFeature(lat, wLon);
  if (cubil && base.elev > 0 && !base.isAnomaly && !base.isRiver && !base.isLake) {
    if (cubil.part === 'clearing') {
      walkable = true;
      isPass = true;
      const h = bearCubilTuft(gx, gy);
      feature = h < 0.30 ? 'pebble' : h > 0.96 ? 'rock' : 'none';
    } else if (cubil.part === 'trail') {
      walkable = true;
      isPass = true;
      feature = 'none';
    } else {
      walkable = false;
      isPass = false;
      feature = 'cliff_wall';
    }
  }

  // Risco de la Cabra: una repisa de roca en Alta Montaña, a un sendero corto del
  // camino del norte de Forja Alta. Paredones alrededor (cliff_wall, que bloquea
  // el paso) y una sola boca; el piso y el sendero quedan siempre pisables
  // (isPass) y sólo pisa tierra firme; afuera no se toca nada.
  const risco = getGoatCragFeature(lat, wLon);
  if (risco && base.elev > 0 && !base.isAnomaly && !base.isRiver && !base.isLake) {
    if (risco.part === 'clearing') {
      walkable = true;
      isPass = true;
      const h = goatCragTuft(gx, gy);
      feature = h < 0.26 ? 'pebble' : h > 0.95 ? 'rock' : 'none';
    } else if (risco.part === 'trail') {
      walkable = true;
      isPass = true;
      feature = 'none';
    } else {
      walkable = false;
      isPass = false;
      feature = 'cliff_wall';
    }
  }

  // Claro del Ciervo Blanco: un pasto escondido en lo más profundo del bosque de
  // Lórien, rodeado de árboles tupidos y con un sendero que sube hasta la orilla
  // sur del Lago Espejo. Sólo pisa tierra firme (nunca agua, río ni anomalía);
  // afuera del claro no se toca nada.
  const hart = getWhiteHartFeature(lat, wLon);
  if (hart && base.elev > 0 && !base.isAnomaly && !base.isRiver && !base.isLake) {
    walkable = true;
    isPass = false;
    if (hart.part === 'clearing') {
      const h = whiteHartTuft(gx, gy);
      feature = h < 0.42 ? 'grass' : h > 0.95 ? 'pebble' : 'none';
    } else if (hart.part === 'trail') {
      feature = 'none';
    } else {
      // Anillo de árboles tupidos: robles y abedules mezclados, como el bosque de Lórien.
      feature = whiteHartTuft(gx * 1.7 + 3.1, gy * 1.3 - 5.2) < 0.34 ? 'birch' : 'tree';
    }
  }

  const res = { ...base, tileKey: key, feature, walkable, isPass, micro };
  if (localTileCache.size >= MAX_LOCAL_CACHE) {
    localTileCache.delete(localTileCache.keys().next().value);
  }
  localTileCache.set(key, res);
  return res;
}

/**
 * ¿Es agua abierta (mar, océano o lago interior) donde solo se entra nadando?
 * El río se vadea a pie y la banquisa polar se camina, así que no cuentan.
 * La usa el cuellilargo manso para nadar en cualquier agua (main.js, localRenderer.js).
 */
export function isOpenWaterTile(tile) {
  if (!tile || tile.isAnomaly) return false;
  if (tile.isLake) return true;
  return tile.elev <= 0 && tile.biome !== 'Banquisa Polar';
}
