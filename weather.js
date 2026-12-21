import { fbm } from './noise.js';
import { latLonToSphere } from './coords.js';

/**
 * Calcula vector de viento dominante según cinturón de latitud y turbulencia orográfica.
 */
export function getWindVector(lat, lon, elev = 0) {
  const absLat = Math.abs(lat);
  // Alisios (<30°): hacia el Oeste (-u); Vientos del Oeste (30°-60°): hacia el Este (+u); Polares (>60°): hacia el Oeste
  let baseU = absLat < 30 ? -0.85 : absLat < 60 ? 0.95 : -0.6;
  let baseV = lat >= 0 ? (absLat < 30 ? -0.25 : 0.22) : (absLat < 30 ? 0.25 : -0.22);

  const turb = fbm(lon * 0.04 + 3.1, lat * 0.04 - 1.7, 2);
  const u = baseU + turb * 0.35;
  const v = baseV + fbm(lat * 0.05, lon * 0.05, 2) * 0.35;

  const mag = Math.hypot(u, v) || 1;
  const speedKmh = Math.round(12 + mag * 22 + Math.max(0, elev) * 28);

  let dirLabel = 'O';
  if (Math.abs(u) >= Math.abs(v)) {
    dirLabel = u >= 0 ? 'E' : 'O';
  } else {
    dirLabel = v >= 0 ? 'N' : 'S';
  }

  return { u: u / mag, v: v / mag, speedKmh, dirLabel };
}

/**
 * Calcula nubosidad y precipitación dinámica desplazándose con el tiempo del mundo.
 */
export function getWeather(lat, lon, climateData, worldMinutes, elev = 0) {
  const { tempC, moisture } = climateData;
  const { nx, ny, nz } = latLonToSphere(lat, lon);

  // Desplazamiento suave de frentes de nubes con las horas del mundo
  const drift = (worldMinutes / 1440) * 0.65;
  const frontNoise = fbm(nx * 1.9 + drift, ny * 1.9 + nz * 0.8 - drift * 0.3, 3);

  const cloudCover = Math.max(0, Math.min(1, moisture * 0.62 + frontNoise * 0.48 + 0.12));
  const wind = getWindVector(lat, lon, elev);

  let precipType = 'none';
  let weatherLabel = 'Despejado';
  let weatherIcon = '🌤️';

  if (cloudCover > 0.72 && moisture > 0.34) {
    if (tempC <= 1) {
      precipType = 'snow';
      weatherLabel = 'Nevada';
      weatherIcon = '❄️';
    } else if (cloudCover > 0.84) {
      precipType = 'storm';
      weatherLabel = 'Tormenta';
      weatherIcon = '⛈️';
    } else {
      precipType = 'rain';
      weatherLabel = 'Lluvia';
      weatherIcon = '🌧️';
    }
  } else if (cloudCover > 0.52) {
    weatherLabel = 'Nublado';
    weatherIcon = '☁️';
  }

  return { cloudCover, precipType, weatherLabel, weatherIcon, wind };
}
