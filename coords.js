import { EARTH_RADIUS_KM } from './config.js';

export function wrapLon(lon) {
  return ((lon + 180) % 360 + 360) % 360 - 180;
}

export function clampLat(lat) {
  return Math.max(-90, Math.min(90, lat));
}

export function latLonToSphere(lat, lon) {
  const wLon = wrapLon(lon);
  const radLat = (lat * Math.PI) / 180;
  const radLon = (wLon * Math.PI) / 180;
  return {
    nx: Math.cos(radLat) * Math.cos(radLon) * 2.2,
    ny: Math.sin(radLat) * 2.2,
    nz: Math.cos(radLat) * Math.sin(radLon) * 2.2
  };
}

export function haversineKm(p1, p2) {
  const toRad = d => (d * Math.PI) / 180;
  const dLat = toRad(p2.lat - p1.lat);
  const dLon = toRad(p2.lon - p1.lon);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a));
}

export function metersToLatLon(originLat, originLon, dxMeters, dyMeters) {
  const metersPerDegLat = (Math.PI * EARTH_RADIUS_KM * 1000) / 180;
  const newLat = clampLat(originLat + dyMeters / metersPerDegLat);
  const cosLat = Math.max(0.1, Math.cos((newLat * Math.PI) / 180));
  const metersPerDegLon = metersPerDegLat * cosLat;
  const newLon = wrapLon(originLon + dxMeters / metersPerDegLon);
  return { lat: newLat, lon: newLon };
}

export function formatCoord(lat, lon, decimals = 2) {
  const ns = lat >= 0 ? 'N' : 'S';
  const ew = lon >= 0 ? 'E' : 'O';
  return `${Math.abs(lat).toFixed(decimals)}° ${ns}, ${Math.abs(lon).toFixed(decimals)}° ${ew}`;
}

export function getSectorId(lat, lon, zoom = 1) {
  const sLat = Math.floor(lat / 10) * 10;
  const sLon = Math.floor(lon / 10) * 10;
  const subLat = Math.abs(Math.floor(lat) % 10);
  const subLon = Math.abs(Math.floor(lon) % 10);
  const ns = sLat >= 0 ? 'N' : 'S';
  const ew = sLon >= 0 ? 'E' : 'W';
  const base = `SEC-${ns}${Math.abs(sLat)}-${ew}${Math.abs(sLon)}`;
  return zoom >= 4 ? `${base} · [${subLat},${subLon}]` : base;
}
