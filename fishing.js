/**
 * Pesca con tirada: qué se puede sacar según el agua (costa, mar, río, lago, ciénaga, banquisa),
 * cañas con mecánicas propias, cebos opcionales y basura como resultado de reserva.
 * Los ítems (nombres, iconos, precios, recetas) viven en inventory.js; acá sólo está la lógica.
 */
import { getNamedLakeById } from './lakes.js';

export const FISHING_WATER_LABELS = {
  costa: 'Costa',
  mar: 'Mar abierto',
  rio: 'Río',
  lago: 'Lago',
  pantano: 'Ciénaga',
  banquisa: 'Banquisa'
};

/** Cómo se nombra el agua dentro de una frase: "No picó nada en la costa". */
export const FISHING_WATER_PHRASES = {
  costa: 'la costa',
  mar: 'mar abierto',
  rio: 'el río',
  lago: 'el lago',
  pantano: 'la ciénaga',
  banquisa: 'la banquisa'
};

/** Tipo de agua donde se está pescando (null si el tile no es pescable). */
export function getFishingWaterType(tile) {
  if (!tile || tile.isAnomaly) return null;
  if (tile.biome === 'Banquisa Polar' && tile.elev <= 0) return 'banquisa';
  if (tile.isRiver) return 'rio';
  if (tile.isLake) return 'lago';
  if (tile.elev <= 0) {
    if (tile.biome === 'Plataforma Costera') {
      // Aguas someras junto a humedales: ciénaga (suele dar anguilas, bagres y lucios).
      if ((tile.moisture ?? 0) >= 0.68 && (tile.tempC ?? 0) >= 8) return 'pantano';
      return 'costa';
    }
    return 'mar';
  }
  return null;
}

export const FISHING_RARITIES = {
  comun: { label: 'Común', color: '#cbd5e1', xp: 5 },
  poco_comun: { label: 'Poco común', color: '#4ade80', xp: 8 },
  raro: { label: 'Raro', color: '#38bdf8', xp: 14 },
  epico: { label: 'Épico', color: '#c084fc', xp: 22 }
};

/** Especies por agua. `weights` = peso relativo en cada tipo de agua (0/ausente = no aparece). */
export const FISHING_SPECIES = [
  { id: 'pescado_crudo', rarity: 'comun', weights: { costa: 36, mar: 24, rio: 28, lago: 26, pantano: 24, banquisa: 20 } },
  { id: 'sardina', rarity: 'comun', weights: { costa: 30, mar: 22 } },
  { id: 'trucha', rarity: 'comun', weights: { rio: 26, lago: 14 } },
  { id: 'carpa', rarity: 'comun', weights: { lago: 26, pantano: 20 } },
  { id: 'bagre', rarity: 'comun', weights: { pantano: 28, rio: 10 } },
  { id: 'espinoso', rarity: 'comun', weights: { banquisa: 38, mar: 4 } },
  { id: 'bacalao', rarity: 'poco_comun', weights: { banquisa: 22, mar: 10 } },
  { id: 'anguila', rarity: 'poco_comun', weights: { pantano: 16, rio: 8 } },
  { id: 'salmon', rarity: 'poco_comun', weights: { rio: 14, mar: 7, banquisa: 6 } },
  { id: 'cazon', rarity: 'poco_comun', weights: { mar: 14, costa: 6 } },
  { id: 'dorado', rarity: 'raro', weights: { rio: 5, lago: 2 } },
  { id: 'lucio', rarity: 'raro', weights: { lago: 5, pantano: 4 } },
  { id: 'pez_espada', rarity: 'raro', weights: { mar: 4, costa: 1 } },
  { id: 'pez_hielo', rarity: 'raro', weights: { banquisa: 4 } },
  { id: 'esturion', rarity: 'epico', weights: { rio: 0.9, lago: 0.8 } },
  { id: 'pez_luna', rarity: 'epico', weights: { mar: 0.9, costa: 0.3 } },
  // Peces exclusivos de las lagunas y lagos con nombre: sin pesos generales, sólo
  // pican donde la lista curada de lakes.js los incluye.
  { id: 'mojarra_plateada', rarity: 'comun', weights: {} },
  { id: 'salmon_real', rarity: 'raro', weights: {} },
  { id: 'trucha_arcoiris', rarity: 'raro', weights: {} },
  { id: 'dorado_real', rarity: 'epico', weights: {} },
  { id: 'pez_fantasma', rarity: 'epico', weights: {} }
];

/** Basura: sólo sale cuando falla la tirada de todas las especies. */
export const FISHING_JUNK = [
  { id: 'alga', weights: { costa: 6, mar: 4, rio: 8, lago: 8, pantano: 10, banquisa: 2 } },
  { id: 'botella_vieja', weights: { costa: 5, mar: 4, rio: 3, lago: 3, pantano: 2, banquisa: 1 } },
  { id: 'bota_vieja', weights: { costa: 3, rio: 2, lago: 1, pantano: 2 } },
  { id: 'lata_oxidada', weights: { costa: 4, mar: 3, lago: 2, rio: 1 } },
  { id: 'anillo_perdido', weights: { costa: 0.4, mar: 0.3, lago: 0.3, rio: 0.2, pantano: 0.2 } }
];

/**
 * Cañas: `fallo` = probabilidad base de que no pique nada; `raros` = multiplicador de peso de
 * especies poco comunes/raras/épicas; `doble` = probabilidad de sacar 2 piezas; `alcance` = casillas
 * a las que se puede lanzar el anzuelo (1 = sólo la de al lado).
 */
export const FISHING_RODS = {
  cana_pescar: { id: 'cana_pescar', fallo: 0.28, raros: 1.0, doble: 0, alcance: 1 },
  cana_reforzada: { id: 'cana_reforzada', fallo: 0.18, raros: 1.35, doble: 0.10, alcance: 1 },
  cana_elfica: { id: 'cana_elfica', fallo: 0.10, raros: 1.8, doble: 0.18, alcance: 2 }
};
export const FISHING_ROD_ORDER = ['cana_pescar', 'cana_reforzada', 'cana_elfica']; // de peor a mejor

export function isFishingRodId(id) {
  return Boolean(id && FISHING_RODS[id]);
}

/** Caña en uso: la equipada, o la mejor que haya en la mochila. */
export function getFishingRodId(inv) {
  if (!inv) return null;
  if (inv.equippedTool && FISHING_RODS[inv.equippedTool]) return inv.equippedTool;
  let best = null;
  for (const id of FISHING_ROD_ORDER) {
    if (inv.bag && inv.bag[id] > 0) best = id;
  }
  return best;
}

/** Cebos: se consume uno por intento (se usa el mejor disponible). */
export const FISHING_BAITS = {
  cebo_lombriz: { id: 'cebo_lombriz', fallo: 0.10, raros: 1.25, perla: 0, label: '−10% fallos, ×1.25 raros' },
  cebo_elfico: { id: 'cebo_elfico', fallo: 0.15, raros: 1.5, perla: 0.05, label: '−15% fallos, ×1.5 raros, más perlas' }
};
export const FISHING_BAIT_ORDER = ['cebo_elfico', 'cebo_lombriz'];

export function getFishingBaitId(inv) {
  if (!inv || !inv.bag) return null;
  for (const id of FISHING_BAIT_ORDER) {
    if (inv.bag[id] > 0) return id;
  }
  return null;
}

function pickWeighted(list, water, rng) {
  const pool = list.filter(e => (e.weights[water] || 0) > 0);
  let total = 0;
  for (const e of pool) total += e.weights[water];
  if (total <= 0) return null;
  let r = rng() * total;
  for (const e of pool) {
    r -= e.weights[water];
    if (r <= 0) return e;
  }
  return pool[pool.length - 1];
}

/**
 * Tirada completa de un intento de pesca.
 * 1) Se tira el fallo (según caña, cebo y nivel): si falla, no pica ninguna especie.
 * 2) Si falló, con 55% sale basura (según el agua) y si no, nada.
 * 3) Si no falló, se sortea una especie del agua; el nivel y la caña suben el peso de las raras.
 * 4) La caña puede dar doble pieza; en costa/mar/ciénaga puede caer una perla del coral.
 */
export function rollFishing(tile, inv, fishingLevel = 1, rng = Math.random) {
  const water = getFishingWaterType(tile);
  if (!water) return null;
  // Lagos y lagunas con nombre: tienen su propia lista de peces y se anuncian con su nombre.
  const lake = tile && tile.namedLake ? getNamedLakeById(tile.namedLake) : null;
  const rodId = getFishingRodId(inv) || 'cana_pescar';
  const rod = FISHING_RODS[rodId] || FISHING_RODS.cana_pescar;
  const baitId = getFishingBaitId(inv);
  const bait = baitId ? FISHING_BAITS[baitId] : null;
  const lvl = Math.max(1, fishingLevel || 1);
  const fallo = Math.max(0.04, Math.min(0.85, rod.fallo - Math.min(0.10, (lvl - 1) * 0.012) - (bait ? bait.fallo : 0)));
  const rareMult = rod.raros * (bait ? bait.raros : 1) * (1 + Math.min(1.2, (lvl - 1) * 0.08));
  const base = {
    water,
    waterLabel: lake ? lake.name : FISHING_WATER_LABELS[water],
    waterPhrase: lake ? `${lake.article} ${lake.name}` : (FISHING_WATER_PHRASES[water] || FISHING_WATER_LABELS[water]),
    ...(lake ? { lakeId: lake.id, lakeName: lake.name } : {}),
    rodId, baitId, fallo, rareMult
  };

  if (rng() < fallo) {
    if (rng() < 0.55) {
      const junk = pickWeighted(FISHING_JUNK, water, rng);
      if (junk) return { ...base, outcome: 'junk', itemId: junk.id, qty: 1 };
    }
    return { ...base, outcome: 'nothing' };
  }

  let pool;
  if (lake && lake.fish) {
    // Pesca propia del lago: los pesos salen de su lista (los comunes valen tal cual,
    // los poco comunes/raros/épicos se multiplican por caña, cebo y nivel de Pesca).
    pool = Object.keys(lake.fish).map(id => {
      const sp = FISHING_SPECIES.find(s => s.id === id);
      if (!sp || !(lake.fish[id] > 0)) return null;
      return { ...sp, w: lake.fish[id] * (sp.rarity === 'comun' ? 1 : rareMult) };
    }).filter(Boolean);
  } else {
    pool = FISHING_SPECIES
      .filter(s => (s.weights[water] || 0) > 0)
      .map(s => ({ ...s, w: s.weights[water] * (s.rarity === 'comun' ? 1 : rareMult) }));
  }
  let total = 0;
  for (const s of pool) total += s.w;
  if (total <= 0) return { ...base, outcome: 'nothing' };
  let r = rng() * total;
  let pick = pool[pool.length - 1];
  for (const s of pool) {
    r -= s.w;
    if (r <= 0) { pick = s; break; }
  }
  let qty = 1;
  if (rng() < rod.doble) qty += 1;
  let perla = false;
  if ((water === 'costa' || water === 'mar' || water === 'pantano') && rng() < (0.05 + (bait ? bait.perla : 0) + (pick.rarity === 'epico' ? 0.05 : 0))) perla = true;
  return { ...base, outcome: 'fish', itemId: pick.id, qty, rarity: pick.rarity, perla };
}

/** Tabla legible para mensajes/ayuda: especies de un agua ordenadas de común a épica. */
export function getFishingSpeciesForWater(water, lakeId = null) {
  const order = { comun: 0, poco_comun: 1, raro: 2, epico: 3 };
  const lake = lakeId ? getNamedLakeById(lakeId) : null;
  if (lake && lake.fish) {
    return Object.keys(lake.fish)
      .map(id => FISHING_SPECIES.find(s => s.id === id))
      .filter(Boolean)
      .sort((a, b) => order[a.rarity] - order[b.rarity] || (lake.fish[b.id] || 0) - (lake.fish[a.id] || 0))
      .map(s => s.id);
  }
  return FISHING_SPECIES
    .filter(s => (s.weights[water] || 0) > 0)
    .sort((a, b) => order[a.rarity] - order[b.rarity] || b.weights[water] - a.weights[water])
    .map(s => s.id);
}
