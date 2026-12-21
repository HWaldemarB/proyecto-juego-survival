import { fbm } from './noise.js';
import { latLonToSphere, wrapLon } from './coords.js';

function blob(lat, lon, cLat, cLon, rLat, rLon, weight) {
  let dLon = lon - cLon;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const dLat = lat - cLat;
  const dist2 = (dLat * dLat) / (rLat * rLat) + (dLon * dLon) / (rLon * rLon);
  return weight * Math.exp(-dist2);
}

/**
 * Calcula únicamente el relieve planetario (elevación normalizada y metros)
 * y la presencia de anomalías fantásticas.
 */
export function getElevation(lat, lon, detailOctaves = 5) {
  const wLon = wrapLon(lon);
  const { nx, ny, nz } = latLonToSphere(lat, wLon);

  // Masas continentales principales
  let macro = -0.31;
  macro += blob(lat, wLon, 42, -92, 25, 30, 0.56);   // Continente Noroccidental
  macro += blob(lat, wLon, -12, -58, 22, 22, 0.54);  // Selva de Esmeralda
  macro += blob(lat, wLon, -38, -64, 20, 13, 0.50);  // Pampa Austral
  macro += blob(lat, wLon, 46, 20, 20, 32, 0.58);    // Valoria Central
  macro += blob(lat, wLon, 24, 54, 14, 15, 0.45);    // Península de Qadim
  macro += blob(lat, wLon, 4, 22, 23, 22, 0.50);     // Tierras del Sur-Centro
  macro += blob(lat, wLon, 36, 98, 25, 36, 0.62);    // Mesetas Orientales
  macro += blob(lat, wLon, -22, 132, 16, 22, 0.48);  // Mar de Coral / Isla Mayor
  macro += blob(lat, wLon, -82, 0, 13, 180, 0.55);   // Casquete Austral

  // Cordilleras tectónicas definidas
  const cordillera =
    blob(lat, wLon, -25, -70.5, 34, 2.6, 0.48) +
    blob(lat, wLon, 38, -108, 20, 3.0, 0.40) +
    blob(lat, wLon, 34, 82, 9, 18, 0.42); // Gran Cordillera Oriental

  const baseNoise = fbm(nx + 4.1, ny + nz * 0.7 + 1.3, detailOctaves);
  const ridge = 1.0 - Math.abs(fbm(nx * 2.4 + 9.2, ny * 2.4 - nz * 1.1, Math.min(4, detailOctaves)));
  const mountainBoost = Math.pow(ridge, 3.0) * 0.30;

  let elev = macro + baseNoise * 0.25 + cordillera + mountainBoost * Math.max(0, macro + 0.2);

  // Anomalía fantástica deliberada: Islas Flotantes de Aether
  const dAnomLat = lat - 16;
  const dAnomLon = wLon - (-35);
  const anomDist = Math.sqrt(dAnomLat * dAnomLat + dAnomLon * dAnomLon);
  let isAnomaly = false;
  if (anomDist < 5.2) {
    const ring = fbm(wLon * 0.6, lat * 0.6, 3);
    if (ring > 0.05 && anomDist < 4.2) {
      elev = 0.68 + ring * 0.3;
      isAnomaly = true;
    }
  }

  const meters =
    elev > 0
      ? elev < 0.36
        ? Math.round(elev * 2200)
        : Math.round(792 + Math.pow((elev - 0.36) / 0.64, 1.35) * 5600)
      : Math.round(elev * 5800);

  return { elev, meters, isAnomaly, nx, ny, nz };
}
