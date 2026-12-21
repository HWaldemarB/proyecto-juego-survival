import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';

/**
 * Caravanas terrestres entre ciudades del interior (v0.37).
 * Conecta Puerto Alba, Lórien del Sur y Forja Alta mediante rutas por tierra
 * con distancia real en km, horas de viaje y tarifa en oro, además de una
 * escolta fronteriza opcional hacia las puertas de Krag-Mor.
 */
const TOWN_ICONS = {
  humans: '🏰',
  elves: '🌿',
  dwarves: '⛏️',
  orcs: '⚔️'
};

export function getCaravanRoutes(currentTownType, settlements) {
  if (!Array.isArray(settlements) || settlements.length === 0) return [];
  const origin =
    settlements.find(s => s.isTown && s.townType === currentTownType) ||
    settlements.find(s => s.isTown && s.townType === 'humans') ||
    settlements[0];

  const targets = settlements.filter(
    s => s.isTown && s.townType !== origin.townType
  );

  // Ordenar: primero ciudades aliadas, luego Krag-Mor al final
  targets.sort((a, b) => {
    const ao = a.townType === 'orcs' ? 1 : 0;
    const bo = b.townType === 'orcs' ? 1 : 0;
    return ao - bo;
  });

  return targets.map(dest => {
    const isHostile = dest.townType === 'orcs';
    let landLat = dest.lat;
    let landLon = dest.lon;
    if (isHostile) {
      // Desembarcar a salvo frente a las puertas de Krag-Mor (10 tiles al sur del centro)
      const approach = metersToLatLon(dest.lat, dest.lon, 0, -10 * TILE_METERS);
      landLat = approach.lat;
      landLon = approach.lon;
    }

    const km = Math.max(25, Math.round(haversineKm(origin, dest)));
    const hours = Math.max(6, Math.min(36, Math.round(km / 140)));
    const cost = Math.max(8, Math.round(hours * 0.75)) + (isHostile ? 4 : 0);

    return {
      id: `caravan_${dest.townType}`,
      settlementId: dest.id,
      townType: dest.townType,
      name: isHostile ? `Frontera de ${dest.name}` : dest.name,
      icon: TOWN_ICONS[dest.townType] || '🐴',
      lat: landLat,
      lon: landLon,
      originLat: dest.lat,
      originLon: dest.lon,
      km,
      hours,
      cost,
      discoverXp: isHostile ? 45 : 35,
      isHostile
    };
  });
}
