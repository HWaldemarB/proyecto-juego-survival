/**
 * Clasifica el bioma y su paleta pixel art a partir de elevación, clima e hidrografía.
 * Incluye Pantanos/Humedales y Matorrales para mayor variedad geográfica.
 */
export function classifyBiome(elevData, climateData, hydroData) {
  const { elev, isAnomaly } = elevData;
  const { tempC, moisture } = climateData;
  const { isRiver, isLake, flow } = hydroData;
  const absLat = Math.abs(elevData.lat ?? 0);

  let biome = 'Océano Profundo';
  let color = [14, 42, 74];

  if (isAnomaly) {
    biome = 'Anomalía: Roca Flotante';
    color = [156, 136, 214];
  } else if (elev <= 0) {
    if (tempC < -2 && absLat > 65) {
      biome = 'Banquisa Polar';
      color = [205, 228, 242];
    } else if (elev > -0.055) {
      biome = 'Plataforma Costera';
      color = [38, 118, 158];
    } else if (elev > -0.18) {
      biome = 'Mar Templado';
      color = [23, 76, 118];
    } else {
      biome = 'Océano Profundo';
      color = [13, 41, 74];
    }
  } else if (isLake) {
    biome = 'Lago Interior';
    color = [36, 126, 184];
  } else if (isRiver) {
    biome = 'Río / Cuenca Fluvial';
    color = [46, 148, 212];
  } else {
    if (tempC < -4 || elev > 0.62) {
      biome = elev > 0.55 ? 'Cumbres Nevadas' : 'Casquete Glacial';
      color = [226, 236, 244];
    } else if (elev > 0.44) {
      biome = 'Alta Montaña';
      color = [118, 112, 108];
    } else if (elev < 0.095 && (moisture > 0.60 || (flow > 4.5 && moisture > 0.45)) && tempC > 6) {
      biome = 'Pantano / Humedal';
      color = [74, 102, 62];
    } else if (tempC < 4) {
      biome = moisture > 0.45 ? 'Taiga Boreal' : 'Tundra';
      color = moisture > 0.45 ? [47, 86, 68] : [132, 146, 128];
    } else if (moisture < 0.24) {
      biome = tempC > 18 ? 'Desierto Árido' : 'Estepa Fría';
      color = tempC > 18 ? [216, 182, 114] : [176, 162, 116];
    } else if (moisture < 0.34) {
      biome = tempC > 19 ? 'Matorral Seco' : 'Estepa Templada';
      color = tempC > 19 ? [156, 152, 82] : [142, 160, 86];
    } else if (moisture < 0.46) {
      biome = tempC > 20 ? 'Sabana' : 'Pradera / Pampa';
      color = tempC > 20 ? [168, 174, 78] : [116, 158, 76];
    } else if (moisture < 0.68) {
      biome = tempC > 22 ? 'Bosque Estacional' : 'Bosque Templado';
      color = tempC > 22 ? [76, 142, 66] : [54, 118, 66];
    } else {
      biome = tempC > 20 ? 'Selva Tropical' : 'Bosque Húmedo';
      color = tempC > 20 ? [32, 104, 52] : [42, 98, 64];
    }

    if (elev < 0.018 && tempC > 5 && biome !== 'Pantano / Humedal') {
      biome = 'Costa Arenosa';
      color = [212, 196, 140];
    }
  }

  return { biome, color };
}
