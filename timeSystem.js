/**
 * Sistema de tiempo planetario y ciclo día/noche según longitud y latitud.
 */
export function getSolarState(lat, lon, worldMinutes) {
  const utcHours = ((worldMinutes / 60) % 24 + 24) % 24;
  const localHour = ((utcHours + lon / 15) % 24 + 24) % 24;

  // Ángulo solar simple: mediodía a las 12:00 (cos = 1), medianoche a las 00:00 (cos = -1)
  const hourAngle = ((localHour - 12) / 12) * Math.PI;
  // Ligero ajuste estacional por latitud (equinoccio suave)
  const latFactor = Math.cos((lat * Math.PI) / 180) * 0.85 + 0.15;
  const sunElev = Math.cos(hourAngle) * latFactor;

  // Factor de luz diurna [0.0 = noche profunda, 1.0 = mediodía]
  const daylight = Math.max(0, Math.min(1, (sunElev + 0.22) / 0.55));
  // Factor de crepúsculo (pico al amanecer y atardecer)
  const twilight = Math.max(0, 1 - Math.abs(sunElev + 0.02) / 0.24);

  // Variación térmica diurna: mínimo ~05:00 (-4°C), máximo ~15:00 (+3°C)
  const diurnalTempOffset = Math.round(Math.sin(((localHour - 9) / 24) * Math.PI * 2) * 3.5);

  let phaseLabel = 'Noche';
  let phaseIcon = '🌙';
  if (daylight > 0.72) {
    phaseLabel = 'Día';
    phaseIcon = '☀️';
  } else if (daylight > 0.22) {
    phaseLabel = localHour < 12 ? 'Amanecer' : 'Atardecer';
    phaseIcon = '🌅';
  }

  const hh = Math.floor(localHour).toString().padStart(2, '0');
  const mm = Math.floor((localHour % 1) * 60).toString().padStart(2, '0');

  return {
    localHour,
    timeStr: `${hh}:${mm}`,
    daylight,
    twilight,
    diurnalTempOffset,
    phaseLabel,
    phaseIcon
  };
}

export function formatUtcTime(worldMinutes) {
  const total = ((Math.floor(worldMinutes) % 1440) + 1440) % 1440;
  const hh = Math.floor(total / 60).toString().padStart(2, '0');
  const mm = (total % 60).toString().padStart(2, '0');
  return `${hh}:${mm}`;
}
