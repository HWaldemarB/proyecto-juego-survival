/**
 * Isla propia — Fase 1 (hoja de ruta, sección D).
 *
 * Lógica pura, sin dependencias del DOM: la usan main.js (estado, viajes, modo
 * construcción, cofre), localRenderer.js (dibujo, minimapa) y storage.js (guardado).
 *
 * La isla vive en `state.island`:
 *
 *   {
 *     visited: bool,            // ya la visitaste (el barquero te llevó alguna vez)
 *     rev: number,              // sube con cada cambio de construcción (invalida cachés)
 *     cells: { "lx,ly": { f, w, wl, m, del } },   // cambios sobre el mapa base
 *     chest: { items: { id: cantidad } }          // baúl de la isla
 *   }
 *
 * El mapa base (mar, playa, pasto, muelle y la cabaña inicial de madera) es
 * determinista y no se guarda: se recalcula igual en cualquier tótem. `cells`
 * guarda solo lo que construye o demuele el jugador. El mar NO está en el
 * layout: las tiles de agua son el océano real del mundo (animado, con espuma
 * en la orilla), y la isla se dibuja encima como un pueblo más.
 */
import { EARTH_RADIUS_KM, TILE_METERS } from './config.js';
import { wrapLon } from './coords.js';

/* ---------- Dónde está la isla (mar abierto, ~2,9 km ESE de Puerto Alba) ---------- */
export const ISLAND_LAT = -35.619460407036456;
export const ISLAND_LON = -50.51098223871518;
export const ISLAND_SIZE = 30;
export const ISLAND_CENTER = { lx: 14.5, ly: 13.5 };
export const ISLAND_ANCHOR = { lx: 15, ly: 15 };   // centro del mapa 30×30
export const ISLAND_VISIT_RADIUS_TILES = 20;      // a más de 20 tiles del centro, el layout no aplica
export const ISLAND_ARRIVAL = { lx: 13, ly: 28 }; // donde te deja el barquero / la piedra
export const ISLAND_BOATMAN = { lx: 14, ly: 28 }; // Néstor, en el muelle
export const ISLAND_DOCK = { lx0: 13, lx1: 14, ly0: 24, ly1: 29 };
export const ISLAND_BUILD_ZONE = { lx0: 9, lx1: 20, ly0: 8, ly1: 19 };
export const ISLAND_CHEST_SLOTS = 24;
export const ISLAND_CHEST_STACK = 99;
export const ISLAND_DEMOLISH_REFUND = 0.75;
export const ISLAND_REPLACE_REFUND = 0.5;

/* ---------- Materiales y herramientas de construcción ---------- */
export const ISLAND_MATERIALS = [
  { level: 0, id: 'madera', name: 'Madera', icon: '🪵', floorType: 'wood', wallStyle: 'palisade' },
  { level: 1, id: 'piedra', name: 'Piedra', icon: '🪨', floorType: 'cobble', wallStyle: 'stone' },
  { level: 2, id: 'enana', name: 'Piedra enana', icon: '⛓️', floorType: 'basalt', wallStyle: 'dwarf_stone' }
];
export const ISLAND_FLOOR_TYPES = ['wood', 'cobble', 'basalt'];
export const ISLAND_WALL_STYLES = ['palisade', 'stone', 'dwarf_stone'];

/** Costo de cada pieza según el nivel de material (0 madera, 1 piedra, 2 piedra enana). */
export const ISLAND_COSTS = {
  floor: [{ madera: 2 }, { piedra: 3 }, { piedra: 3, acero_enano: 1 }],
  wall: [{ madera: 2 }, { piedra: 3 }, { piedra: 3, acero_enano: 1 }],
  door: [{ madera: 2 }, { piedra: 2, madera: 1 }, { piedra: 2, acero_enano: 1 }],
  window: [{ madera: 1 }, { piedra: 2 }, { piedra: 2, acero_enano: 1 }]
};
/** Muebles: no llevan nivel de material. Solo uno de cada uno en toda la isla. */
export const ISLAND_FURNITURE = {
  fire: { icon: '🔥', name: 'Fogata', prop: 'island_fire', cost: { piedra: 3, madera: 2 } },
  chest: { icon: '🧰', name: 'Baúl', prop: 'island_chest', cost: { madera: 4, piedra: 1 } },
  bed: { icon: '🛏️', name: 'Cama', prop: 'bed', cost: { madera: 3, tela_algodon: 2 } },
  /* Estaciones de oficio (fase 2): cada una abre el Crafteo filtrado a su oficio. */
  forge: { icon: '⚒️', name: 'Forja', prop: 'island_forge', trade: 'smithing', tradeName: 'Herrería', cost: { piedra: 6, madera: 4, lingote_hierro: 2 } },
  loom: { icon: '🧵', name: 'Telar', prop: 'island_loom', trade: 'textil', tradeName: 'Textil', cost: { madera: 6, tela_algodon: 3, piedra: 1 } },
  tannery: { icon: '🥾', name: 'Curtiembre', prop: 'island_tannery', trade: 'leatherwork', tradeName: 'Curtiembre', cost: { madera: 5, piedra: 3, cuero_curtido: 2 } },
  /* Corral de pasto (fase 5): cercado de 3×3 donde pastan las monturas herbívoras guardadas.
     No necesita piso (`ground: true`): va directo sobre el pasto del claro. */
  corral: { icon: '🐴', name: 'Corral de pasto', prop: 'island_corral', ground: true, cost: { madera: 8, piedra: 2, cuero_curtido: 2 } },
  /* Criadero (fase 6): recinto de piedra, redes y huesos de 3×3 donde viven las monturas
     NO herbívoras (araña gigante domada) y las crías. Tampoco necesita piso. */
  den: { icon: '🕸️', name: 'Criadero', prop: 'island_den', ground: true, cost: { madera: 6, piedra: 4, cuero_curtido: 3, lingote_hierro: 2 } },
  /* Laguna artificial (fase 7): pileta de 4×4 de pasto donde viven las monturas ACUÁTICAS
     (cuellilargo manso) y sus crías. Tampoco necesita piso. */
  laguna: { icon: '💧', name: 'Laguna', prop: 'island_laguna', ground: true, cost: { piedra: 8, madera: 4, junco: 4 } }
};
/** Oficio que atiende cada estación (por id de mueble). */
export const ISLAND_STATION_TRADES = { forge: 'smithing', loom: 'textil', tannery: 'leatherwork' };
/** Bono por fabricar en tu propia estación: 5 % de que salga 1 unidad extra de material. */
export const ISLAND_STATION_BONUS = 0.05;
/* Pared de trofeos de la casa (fase 3): 8 huecos; los trofeos se cuelgan y se descuelgan. */
export const ISLAND_TROPHY_SLOTS = 8;
export const ISLAND_TROPHY_IDS = ['reliquia_minotauro', 'cabeza_dragon', 'cuernos_rey_minotauro', 'estandarte_grommash'];
export const ISLAND_TROPHY_NAMES = {
  reliquia_minotauro: 'Reliquia del Minotauro',
  cabeza_dragon: 'Cabeza de Dragón',
  cuernos_rey_minotauro: 'Cuernos del Rey Minotauro',
  estandarte_grommash: 'Estandarte de Grommash',
};
/* Corral de pasto (fase 5): ocupa 3×3 casillas con centro en la casilla donde se arma.
   `ISLAND_CORRAL_PARTS` es la planta: tl t tr / l c r / bl b br ('b' es el portón, cerrado). */
export const ISLAND_CORRAL_SIZE = 3;
export const ISLAND_CORRAL_CAPACITY = 3;
export const ISLAND_CORRAL_PARTS = ['tl', 't', 'tr', 'l', 'c', 'r', 'bl', 'b', 'br'];
/* Criadero (fase 6): misma planta de 3×3 que el corral; 'b' es la reja de hierro cerrada. */
export const ISLAND_DEN_SIZE = 3;
export const ISLAND_DEN_CAPACITY = 3;
export const ISLAND_DEN_PARTS = ['tl', 't', 'tr', 'l', 'c', 'r', 'bl', 'b', 'br'];
/* Laguna artificial (fase 7): pileta de 4×4. El borde (tl…br) es la orilla de piedras,
   arena y juncos; el centro 2×2 (w1…w4) es el agua. La casilla que se guarda en el mapa
   es la esquina superior izquierda (tl); la 'w4' (agua abajo a la derecha) es la que
   lleva el muellecito y donde se dibujan las monturas acuáticas y las crías. */
export const ISLAND_LAGUNA_SIZE = 4;
export const ISLAND_LAGUNA_CAPACITY = 3;
export const ISLAND_LAGUNA_PARTS = ['tl', 't1', 't2', 'tr', 'l1', 'w1', 'w2', 'r1', 'l2', 'w3', 'w4', 'r2', 'bl', 'b1', 'b2', 'br'];
/** Casilla del 4×4 que hace de "centro" de la laguna (donde se dibujan monturas y crías). */
export const ISLAND_LAGUNA_CENTER = 'w4';
/* Cupo total de cada hábitat: monturas guardadas + crías que crecen adentro. */
export const ISLAND_HABITAT_CAPACITY = 3;
/* Crías (fase 6): caen del animal salvaje (botín) y crecen con los días de juego:
   cría (0) → joven (1) → adulta (2, se ensilla y pasa a ser montura). Las herbívoras
   van al corral de pasto; la cría de araña, al criadero; la del cuellilargo, a la laguna. */
export const ISLAND_HATCHLINGS = {
  caballo: { item: 'cria_caballo', mount: 'wildhorse', herbivore: true, habitat: 'corral', days: 4, icon: '🐴', name: 'Cría de caballo', adult: 'Caballo salvaje domado' },
  camello: { item: 'cria_camello', mount: 'camel', herbivore: true, habitat: 'corral', days: 4, icon: '🐫', name: 'Cría de camello', adult: 'Camello domado' },
  arana: { item: 'cria_arana', mount: 'spider', herbivore: false, habitat: 'den', days: 5, icon: '🕷️', name: 'Cría de araña', adult: 'Araña gigante domada' },
  lobonegro: { item: 'cria_lobo_negro', mount: 'blackwolf', herbivore: false, habitat: 'den', days: 5, icon: '🐺', name: 'Cría de lobo negro', adult: 'Lobo negro' },
  osocumbres: { item: 'cria_oso_cumbres', mount: 'peakbear', herbivore: false, habitat: 'den', days: 6, icon: '🐻', name: 'Cría de oso de las cumbres', adult: 'Oso de las Cumbres' },
  cabramontesa: { item: 'cria_cabra_montesa', mount: 'mountaingoat', herbivore: false, habitat: 'den', days: 5, icon: '🐐', name: 'Cría de cabra montesa', adult: 'Cabra montesa' },
  ciervoblanco: { item: 'cria_ciervo_blanco', mount: 'whitehart', herbivore: true, habitat: 'corral', days: 6, icon: '🦌', name: 'Cría de ciervo blanco', adult: 'Ciervo blanco' },
  cuellilargo: { item: 'cria_cuellilargo', mount: 'cuellilargo', herbivore: false, habitat: 'laguna', days: 5, icon: '🥚', name: 'Cría de cuellilargo', adult: 'Cuellilargo manso' }
};
export const ISLAND_HATCHLING_STAGE_NAMES = ['cría', 'joven', 'adulta'];
export const ISLAND_TOOLS = [
  { id: 'floor', name: 'Piso', icon: '🟫' },
  { id: 'wall', name: 'Pared', icon: '🧱' },
  { id: 'door', name: 'Puerta', icon: '🚪' },
  { id: 'window', name: 'Ventana', icon: '🪟' },
  { id: 'fire', name: 'Fogata', icon: '🔥' },
  { id: 'chest', name: 'Baúl', icon: '🧰' },
  { id: 'bed', name: 'Cama', icon: '🛏️' },
  { id: 'forge', name: 'Forja', icon: '⚒️' },
  { id: 'loom', name: 'Telar', icon: '🧵' },
  { id: 'tannery', name: 'Curtiembre', icon: '🥾' },
  { id: 'corral', name: 'Corral', icon: '🐴' },
  { id: 'den', name: 'Criadero', icon: '🕸️' },
  { id: 'laguna', name: 'Laguna', icon: '💧' },
  { id: 'plant', name: 'Plantar', icon: '🌱' },
  { id: 'demolish', name: 'Demoler', icon: '⛏️' }
];
export const ISLAND_INTERACT_RANGE = 1.9;

/* ---------- Huerto: semillas, crecimiento por días y cosecha (fase 4) ----------
 * Cada planta guarda solo { k: cultivo, t: minuto de juego en que se plantó }. La etapa
 * (brote → joven → maduro) se calcula con el reloj de juego, así que crece aunque no
 * estés en la isla y viaja en el guardado sin tocar nada más. */
export const ISLAND_DAY_MINUTES = 1440;
/**
 * Catálogo de cultivos: `days` (días de juego hasta madurar), `yield` (lo que da al
 * cosechar), `seedsBack` ([mín, máx] de semillas que devuelve) y `regrow` (0..1: si
 * tras cosechar queda en pie y rebrota en esa fracción de días).
 */
export const ISLAND_CROPS = {
  algodon: { name: 'Algodón', seed: 'semilla_algodon', icon: '☁️', days: 2, yield: { algodon: 3 }, seedsBack: [1, 2], regrow: 0 },
  lino: { name: 'Lino', seed: 'semilla_lino', icon: '🌾', days: 2, yield: { lino: 3 }, seedsBack: [1, 2], regrow: 0 },
  bayas: { name: 'Arbusto de bayas', short: 'Bayas', seed: 'semilla_bayas', icon: '🫐', days: 2, yield: { bayas: 3 }, seedsBack: [0, 1], regrow: 0.5 },
  juncos: { name: 'Juncos', seed: 'semilla_junco', icon: '🌿', days: 1.5, yield: { junco: 3 }, seedsBack: [1, 2], regrow: 0 },
  arbol: { name: 'Árbol', seed: 'retono_arbol', icon: '🌳', days: 5, yield: { madera: 4, ramita: 2 }, seedsBack: [0, 1], regrow: 0, tree: true }
};
export const ISLAND_SEED_TO_CROP = Object.fromEntries(Object.entries(ISLAND_CROPS).map(([k, c]) => [c.seed, k]));
export const ISLAND_CROP_STAGE_NAMES = ['brote', 'joven', 'maduro'];

function islandPlantKey(lx, ly) {
  return `${lx},${ly}`;
}

/** Planta que hay en la casilla (o null). */
export function islandPlantAt(island, lx, ly) {
  if (!island || !island.plants) return null;
  const p = island.plants[islandPlantKey(lx, ly)];
  if (!p || !ISLAND_CROPS[p.k]) return null;
  return p;
}

/** Etapa de crecimiento: 0 brote, 1 joven, 2 maduro (calculada con los minutos de juego). */
export function islandPlantStageOf(plant, nowMinutes) {
  const crop = plant && ISLAND_CROPS[plant.k];
  const days = crop ? crop.days : 2;
  const elapsedDays = Math.max(0, (Number(nowMinutes) || 0) - (Number(plant && plant.t) || 0)) / ISLAND_DAY_MINUTES;
  const frac = Math.min(1, elapsedDays / days);
  const stage = elapsedDays >= days ? 2 : (elapsedDays >= days * 0.34 ? 1 : 0);
  return { stage, frac, days, daysLeft: Math.max(0, days - elapsedDays), elapsedDays };
}

/* ---------- Crías que crecen por días de juego (fase 6) ---------- */
/** Etapa de una cría: 0 cría, 1 joven, 2 adulta. `daysLeft` = días de juego que faltan. */
export function islandHatchlingStage(h, nowMinutes) {
  const def = h && ISLAND_HATCHLINGS[h.k];
  if (!def) return { stage: 0, pct: 0, daysLeft: 0, days: 1 };
  const elapsed = Math.max(0, (Number(nowMinutes) || 0) - (Number(h.t) || 0)) / ISLAND_DAY_MINUTES;
  const pct = Math.min(1, elapsed / def.days);
  const stage = pct >= 1 ? 2 : (pct >= 0.34 ? 1 : 0);
  return { stage, pct, daysLeft: Math.max(0, def.days - elapsed), days: def.days };
}
/** Hábitat de una cría: 'corral' (herbívora), 'den' (no herbívora) o 'laguna' (acuática).
    Los guardados viejos sin `habitat` se resuelven por `herbivore`, como antes. */
export function islandHatchlingHabitat(kind) {
  const def = ISLAND_HATCHLINGS[kind];
  if (!def) return 'den';
  return def.habitat || (def.herbivore ? 'corral' : 'den');
}
/** Crías que viven en un hábitat ('corral' | 'den' | 'laguna'), en orden de llegada. */
export function islandHatchlingsIn(island, habitat) {
  const out = [];
  const list = island && Array.isArray(island.hatchlings) ? island.hatchlings : [];
  for (const h of list) {
    if (!h || !ISLAND_HATCHLINGS[h.k]) continue;
    if (islandHatchlingHabitat(h.k) === habitat) out.push(h);
  }
  return out;
}
/** Nombre del hábitat para los mensajes. */
export function islandHabitatName(habitat) {
  return habitat === 'corral' ? 'el corral de pasto' : habitat === 'laguna' ? 'la laguna' : 'el criadero';
}
/** Cupo ocupado de un hábitat: monturas guardadas + crías. */
export function islandHabitatUsed(state, habitat) {
  let n = 0;
  const owned = state && state.mounts && Array.isArray(state.mounts.owned) ? state.mounts.owned : [];
  for (const m of owned) if (m && m.where === habitat) n++;
  n += islandHatchlingsIn(state && state.island, habitat).length;
  return n;
}
/** Pone una cría de la mochila en su hábitat (corral, criadero o laguna según la especie). */
export function islandPlaceHatchling(state, itemId) {
  const kind = Object.keys(ISLAND_HATCHLINGS).find(k => ISLAND_HATCHLINGS[k].item === itemId);
  if (!kind) return { ok: false, msg: 'Eso no es una cría.' };
  const def = ISLAND_HATCHLINGS[kind];
  const island = state && state.island;
  if (!island) return { ok: false, msg: 'Necesitás tu isla para criar.' };
  const habitat = islandHatchlingHabitat(kind);
  const has = habitat === 'corral' ? islandCorralOf(island) : habitat === 'laguna' ? islandLagunaOf(island) : islandDenOf(island);
  if (!has) {
    const low = def.name.toLowerCase();
    return {
      ok: false,
      msg: habitat === 'corral'
        ? `Necesitás un corral de pasto en tu isla para poner a la ${low} (🔨 → 🐴 Corral).`
        : habitat === 'laguna'
          ? `Necesitás una laguna en tu isla para poner a la ${low} (🔨 → 💧 Laguna).`
          : `Necesitás un criadero en tu isla para poner a la ${low} (🔨 → 🕸️ Criadero).`
    };
  }
  const bag = state.inventory && state.inventory.bag ? state.inventory.bag : null;
  const have = bag ? Math.floor(Number(bag[itemId]) || 0) : 0;
  if (have < 1) return { ok: false, msg: `No tenés ${def.name.toLowerCase()} en la mochila.` };
  const used = islandHabitatUsed(state, habitat);
  const cap = ISLAND_HABITAT_CAPACITY;
  if (used >= cap) {
    return {
      ok: false,
      msg: habitat === 'corral'
        ? `El corral de pasto está lleno (${used}/${cap}): llamá a una montura o guardala en la caballeriza para hacer lugar.`
        : habitat === 'laguna'
          ? `La laguna está llena (${used}/${cap}): llamá a una montura o guardala en la caballeriza para hacer lugar.`
          : `El criadero está lleno (${used}/${cap}): llamá a una montura o guardala en la caballeriza para hacer lugar.`
    };
  }
  if (have <= 1) delete bag[itemId]; else bag[itemId] = have - 1;
  if (!Array.isArray(island.hatchlings)) island.hatchlings = [];
  let maxN = 0;
  for (const h of island.hatchlings) {
    const n = parseInt(String((h && h.id) || '').replace(/\D/g, ''), 10);
    if (Number.isFinite(n) && n > maxN) maxN = n;
  }
  const id = 'h' + (maxN + 1);
  island.hatchlings.push({ id, k: kind, t: Math.max(0, Math.floor(Number(state.totalMinutes) || 0)) });
  island.rev = (island.rev || 0) + 1;
  const where = islandHabitatName(habitat);
  return { ok: true, id, kind, msg: `🐣 Pusiste la ${def.name.toLowerCase()} en ${where}: en ${def.days} días de juego crece y se puede ensillar.` };
}
/** Saca una cría del hábitat (para ensillarla cuando es adulta). Devuelve { ok, hatch }. */
export function islandRemoveHatchling(island, id) {
  if (!island || !Array.isArray(island.hatchlings)) return { ok: false };
  const i = island.hatchlings.findIndex(h => h && h.id === id);
  if (i < 0) return { ok: false };
  const hatch = island.hatchlings.splice(i, 1)[0];
  island.rev = (island.rev || 0) + 1;
  return { ok: true, hatch };
}

/** ¿Se puede plantar acá? Pasto libre: sin piso, muro, mueble, decoración ni otra planta. */
export function isIslandPlantable(island, lx, ly) {
  if (islandBaseKind(lx, ly) !== 'grass') return false;
  if (getIslandCell(island, lx, ly)) return false;
  if (islandDecor(lx, ly, 'grass')) return false;
  if (islandPlantAt(island, lx, ly)) return false;
  if (islandCorralPartAt(island, lx, ly)) return false;
  if (islandDenPartAt(island, lx, ly)) return false;
  if (islandLagunaPartAt(island, lx, ly)) return false;
  return true;
}

/** Planta una semilla o retoño de la mochila en la casilla (lx, ly). */
export function islandPlantSeed(island, bag, lx, ly, seedId, nowMinutes) {
  if (!island) return { ok: false, msg: 'No tenés isla' };
  const cropKey = ISLAND_SEED_TO_CROP[seedId];
  if (!cropKey) return { ok: false, msg: 'Eso no es una semilla' };
  const crop = ISLAND_CROPS[cropKey];
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí es el mar: plantá en el pasto de la isla' };
  if (kind === 'pier') return { ok: false, msg: 'En el muelle no se planta: buscá una casilla de pasto' };
  if (kind !== 'grass') return { ok: false, msg: 'La arena no sirve para plantar: buscá una casilla de pasto' };
  if (getIslandCell(island, lx, ly)) return { ok: false, msg: 'Ahí hay piso, pared o mueble: plantá en pasto libre' };
  if (islandDecor(lx, ly, 'grass')) return { ok: false, msg: 'Ahí hay un árbol o arbusto del lugar: elegí otra casilla de pasto' };
  if (islandPlantAt(island, lx, ly)) return { ok: false, msg: 'Ahí ya hay una planta: cosechala o arrancala con ⛏️ Demoler' };
  if (islandCorralPartAt(island, lx, ly)) return { ok: false, msg: 'Ahí está tu corral de pasto: plantá en otra casilla de pasto' };
  if (islandDenPartAt(island, lx, ly)) return { ok: false, msg: 'Ahí está tu criadero: plantá en otra casilla de pasto' };
  if (islandLagunaPartAt(island, lx, ly)) return { ok: false, msg: 'Ahí está tu laguna: plantá en otra casilla de pasto' };
  const have = Math.floor(Number(bag && bag[seedId]) || 0);
  if (have < 1) {
    return { ok: false, msg: crop.tree ? 'No te queda ningún retoño de árbol' : `No te queda ninguna semilla de ${crop.name.toLowerCase()}` };
  }
  const left = have - 1;
  if (left <= 0) delete bag[seedId];
  else bag[seedId] = left;
  if (!island.plants || typeof island.plants !== 'object') island.plants = {};
  island.plants[islandPlantKey(lx, ly)] = { k: cropKey, t: Math.max(0, Math.floor(Number(nowMinutes) || 0)) };
  island.rev = (island.rev || 0) + 1;
  const dTxt = crop.days === 1 ? '1 día' : `${crop.days} días`;
  return { ok: true, crop: cropKey, msg: `🌱 Plantaste ${crop.name.toLowerCase()} (madura en ${dTxt})` };
}

/** Cosecha una planta madura: da su fruto y semillas. Los arbustos de bayas rebrotan. */
export function islandHarvestPlant(island, bag, lx, ly, nowMinutes) {
  if (!island) return { ok: false, msg: 'No tenés isla' };
  const plant = islandPlantAt(island, lx, ly);
  if (!plant) return { ok: false, msg: 'Ahí no hay ninguna planta' };
  const crop = ISLAND_CROPS[plant.k];
  const st = islandPlantStageOf(plant, nowMinutes);
  if (st.stage < 2) {
    const left = st.daysLeft;
    const leftTxt = left < 1 ? `${left.toFixed(1)} días` : `${Math.ceil(left)} día${Math.ceil(left) === 1 ? '' : 's'}`;
    return { ok: false, msg: `${crop.icon} ${crop.name} todavía está ${ISLAND_CROP_STAGE_NAMES[st.stage]}: madura en ${leftTxt}` };
  }
  const got = [];
  for (const [id, q] of Object.entries(crop.yield || {})) {
    if (q > 0) {
      bag[id] = Math.floor(Number(bag[id]) || 0) + q;
      got.push([id, q]);
    }
  }
  const sb = crop.seedsBack || [0, 0];
  const seeds = sb[0] + Math.floor(Math.random() * (Math.max(0, sb[1] - sb[0]) + 1));
  if (seeds > 0) {
    bag[crop.seed] = Math.floor(Number(bag[crop.seed]) || 0) + seeds;
    got.push([crop.seed, seeds]);
  }
  if (crop.regrow > 0) {
    // Queda en pie como "joven" y vuelve a madurar en regrow × días.
    plant.t = Math.max(0, Math.floor((Number(nowMinutes) || 0) - crop.regrow * crop.days * ISLAND_DAY_MINUTES));
  } else {
    delete island.plants[islandPlantKey(lx, ly)];
  }
  island.rev = (island.rev || 0) + 1;
  return { ok: true, crop: plant.k, got, msg: `Cosechaste ${crop.name.toLowerCase()}` };
}

/** Arranca una planta (sin cosechar): lo usa ⛏️ Demoler para liberar la casilla. */
export function islandRemovePlant(island, lx, ly) {
  if (!island || !island.plants) return null;
  const key = islandPlantKey(lx, ly);
  const p = island.plants[key];
  if (!p) return null;
  delete island.plants[key];
  island.rev = (island.rev || 0) + 1;
  return p;
}

/** Costo de una pieza (o null si no existe). */
export function islandCost(tool, level = 0) {
  if (tool === 'demolish') return null;
  const furn = ISLAND_FURNITURE[tool];
  if (furn) return furn.cost;
  const table = ISLAND_COSTS[tool];
  if (!table) return null;
  const lv = Math.max(0, Math.min(2, Math.floor(Number(level) || 0)));
  return table[lv];
}

/** ¿Alcanza la mochila para pagar `cost`? */
export function islandCanPay(bag, cost) {
  if (!bag || !cost) return true;
  for (const [id, qty] of Object.entries(cost)) {
    if (Math.floor(bag[id] || 0) < qty) return false;
  }
  return true;
}
function islandPay(bag, cost) {
  for (const [id, qty] of Object.entries(cost)) {
    const have = Math.floor(bag[id] || 0) - qty;
    if (have <= 0) delete bag[id]; else bag[id] = have;
  }
}
function islandRefund(bag, cost, ratio) {
  if (!bag || !cost || !(ratio > 0)) return {};
  const back = {};
  for (const [id, qty] of Object.entries(cost)) {
    const n = Math.floor(qty * ratio + 1e-6);
    if (n <= 0) continue;
    bag[id] = Math.floor(bag[id] || 0) + n;
    back[id] = n;
  }
  return back;
}
const ISLAND_COST_LABEL = {
  madera: '🪵 madera', piedra: '🪨 piedra', acero_enano: '⛓️ acero enano', tela_algodon: '🧵 tela de algodón',
  lingote_hierro: '🔩 lingote de hierro', cuero_curtido: '🟤 cuero curtido'
};
function islandCostText(cost) {
  return Object.entries(cost || {}).map(([id, q]) => `${q}× ${ISLAND_COST_LABEL[id] || id}`).join(' + ');
}

/* ---------- Estado ---------- */
export function createIslandState() {
  return { visited: false, rev: 1, cells: {}, chest: { items: {} }, trophies: new Array(ISLAND_TROPHY_SLOTS).fill(null), plants: {}, hatchlings: [] };
}

const ISLAND_CELL_KEYS = new Set(['f', 'w', 'wl', 'm', 'del']);
function sanitizeIslandCell(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const cell = {};
  if (raw.del) return { del: true };
  if (Number.isFinite(Number(raw.f))) {
    const f = Math.floor(Number(raw.f));
    if (f >= 0 && f <= 2) cell.f = f;
  }
  if (raw.w === 'wall' || raw.w === 'door' || raw.w === 'window') {
    if (cell.f === undefined) return null;
    cell.w = raw.w;
    const wl = Math.floor(Number(raw.wl));
    cell.wl = Number.isFinite(wl) ? Math.max(0, Math.min(2, wl)) : 0;
    if (cell.wl > cell.f) cell.wl = cell.f;
  } else if (typeof raw.m === 'string' && Object.prototype.hasOwnProperty.call(ISLAND_FURNITURE, raw.m)) {
    if (cell.f === undefined && raw.m !== 'corral' && raw.m !== 'den' && raw.m !== 'laguna') return null;
    cell.m = raw.m;
  }
  if (cell.f === undefined && cell.m === undefined) return null;
  return cell;
}

/** Normaliza un estado de isla venido de un guardado viejo o corrupto. */
export function sanitizeIslandState(raw) {
  const isl = createIslandState();
  if (!raw || typeof raw !== 'object') return isl;
  isl.visited = Boolean(raw.visited);
  isl.rev = Number.isFinite(Number(raw.rev)) && Number(raw.rev) >= 1 ? Math.floor(Number(raw.rev)) : 1;
  const cells = raw.cells && typeof raw.cells === 'object' ? raw.cells : {};
  let n = 0;
  for (const [key, val] of Object.entries(cells)) {
    const m = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    if (!m) continue;
    const lx = Number(m[1]), ly = Number(m[2]);
    if (lx < 0 || ly < 0 || lx >= ISLAND_SIZE || ly >= ISLAND_SIZE) continue;
    if (!islandBaseKind(lx, ly)) continue;
    const cell = sanitizeIslandCell(val);
    if (!cell) continue;
    isl.cells[key] = cell;
    n++;
  }
  const items = raw.chest && raw.chest.items && typeof raw.chest.items === 'object' ? raw.chest.items : {};
  const clean = {};
  let slots = 0;
  for (const [id, qty] of Object.entries(items)) {
    const q = Math.floor(Number(qty) || 0);
    if (q <= 0 || slots >= ISLAND_CHEST_SLOTS) continue;
    clean[id] = Math.min(ISLAND_CHEST_STACK, q);
    slots++;
  }
  isl.chest.items = clean;
  // Trofeos colgados (guardados viejos sin `trophies`: todos los huecos quedan vacíos)
  const trRaw = Array.isArray(raw.trophies) ? raw.trophies : [];
  for (let i = 0; i < ISLAND_TROPHY_SLOTS; i++) {
    const id = trRaw[i];
    isl.trophies[i] = typeof id === 'string' && ISLAND_TROPHY_IDS.includes(id) ? id : null;
  }
  // Corral de pasto (fase 5): tiene que ser uno solo, con el 3×3 de pasto dentro del claro.
  let corralVisto = false;
  for (const key of Object.keys(isl.cells)) {
    const c = isl.cells[key];
    if (!c || c.m !== 'corral') continue;
    const cm = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    const lx = cm ? Number(cm[1]) : -1, ly = cm ? Number(cm[2]) : -1;
    if (corralVisto || !cm || !islandCorralAreaValid(lx, ly)) { delete isl.cells[key]; continue; }
    corralVisto = true;
  }
  // Criadero (fase 6): uno solo, con el 3×3 de pasto dentro del claro.
  let denVisto = false;
  for (const key of Object.keys(isl.cells)) {
    const c = isl.cells[key];
    if (!c || c.m !== 'den') continue;
    const dm = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    const lx = dm ? Number(dm[1]) : -1, ly = dm ? Number(dm[2]) : -1;
    if (denVisto || !dm || !islandDenAreaValid(lx, ly)) { delete isl.cells[key]; continue; }
    denVisto = true;
  }
  // Laguna artificial (fase 7): una sola, con el 4×4 de pasto dentro del claro.
  let lagunaVista = false;
  for (const key of Object.keys(isl.cells)) {
    const c = isl.cells[key];
    if (!c || c.m !== 'laguna') continue;
    const lm = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    const lx = lm ? Number(lm[1]) : -1, ly = lm ? Number(lm[2]) : -1;
    if (lagunaVista || !lm || !islandLagunaAreaValid(lx, ly)) { delete isl.cells[key]; continue; }
    lagunaVista = true;
  }
  // Crías (fase 6): guardados viejos sin `hatchlings` quedan sin crías. Solo sobreviven
  // las que tienen su hábitat armado y entran en el cupo (3 por hábitat).
  const hatchRaw = Array.isArray(raw.hatchlings) ? raw.hatchlings : [];
  const hab = { corral: islandCorralOf(isl) ? 0 : -99, den: islandDenOf(isl) ? 0 : -99, laguna: islandLagunaOf(isl) ? 0 : -99 };
  const seenIds = new Set();
  for (const hRaw of hatchRaw) {
    if (!hRaw || typeof hRaw !== 'object') continue;
    const def = ISLAND_HATCHLINGS[hRaw.k];
    if (!def) continue;
    const t = Number(hRaw.t);
    if (!Number.isFinite(t)) continue;
    const where = islandHatchlingHabitat(hRaw.k);
    if (hab[where] < 0 || hab[where] >= ISLAND_HABITAT_CAPACITY) continue;
    let id = typeof hRaw.id === 'string' && hRaw.id ? hRaw.id.slice(0, 16) : ('h' + (isl.hatchlings.length + 1));
    while (seenIds.has(id)) id = id + 'x';
    seenIds.add(id);
    isl.hatchlings.push({ id, k: hRaw.k, t: Math.max(0, Math.floor(t)) });
    hab[where]++;
  }
  // Huerto (fase 4): plantas del jugador. Guardados viejos sin `plants` quedan con el huerto vacío.
  const plantsRaw = raw.plants && typeof raw.plants === 'object' ? raw.plants : {};
  for (const [key, val] of Object.entries(plantsRaw)) {
    const pm = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    if (!pm) continue;
    const lx = Number(pm[1]), ly = Number(pm[2]);
    if (lx < 0 || ly < 0 || lx >= ISLAND_SIZE || ly >= ISLAND_SIZE) continue;
    if (islandBaseKind(lx, ly) !== 'grass') continue;
    if (!val || typeof val !== 'object' || !ISLAND_CROPS[val.k]) continue;
    const t = Number(val.t);
    if (!Number.isFinite(t)) continue;
    isl.plants[key] = { k: val.k, t: Math.max(0, Math.floor(t)) };
  }
  return isl;
}

/* ---------- Mapa base (determinista) ---------- */
function islandNoise(a, b) {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

/**
 * Qué es cada casilla del mapa base: 'grass', 'sand', 'pier' o null (mar).
 * La elipse es irregular (ruido + armónicos) para que la costa no sea un óvalo.
 */
export function islandBaseKind(lx, ly) {
  if (lx < 0 || ly < 0 || lx >= ISLAND_SIZE || ly >= ISLAND_SIZE) return null;
  const D = ISLAND_DOCK;
  if (lx >= D.lx0 && lx <= D.lx1 && ly >= D.ly0 && ly <= D.ly1) return 'pier';
  const dx = (lx - ISLAND_CENTER.lx) / 12.0;
  const dy = (ly - ISLAND_CENTER.ly) / 11.0;
  let r = Math.sqrt(dx * dx + dy * dy);
  const ang = Math.atan2(dy, dx);
  r += 0.045 * Math.sin(ang * 3 + 1.3) + 0.03 * Math.sin(ang * 5 - 0.7);
  r += (islandNoise(lx * 0.7 + 3.1, ly * 0.7 - 1.7) - 0.5) * 0.07;
  if (r > 1.0) return null;
  return r > 0.87 ? 'sand' : 'grass';
}

/** ¿La casilla está dentro del terreno edificable (todo pasto, sin árboles)? */
export function isIslandInBuildZone(lx, ly) {
  const Z = ISLAND_BUILD_ZONE;
  return lx >= Z.lx0 && lx <= Z.lx1 && ly >= Z.ly0 && ly <= Z.ly1;
}

/** Decoración fija del mapa base: árboles, palmeras y arbustos (no caminables). */
export function islandDecor(lx, ly, kind) {
  const D = ISLAND_DOCK;
  if (lx >= D.lx0 - 2 && lx <= D.lx1 + 2 && ly >= D.ly0 - 3) return null;
  if (isIslandInBuildZone(lx, ly)) return null;
  const h = islandNoise(lx * 1.31 + 5.7, ly * 1.93 - 2.1);
  if (kind === 'sand') {
    return h > 0.86 ? 'island_palm' : null;
  }
  if (kind !== 'grass') return null;
  if (ly <= 7) return h > 0.58 ? 'island_tree' : (h > 0.44 ? 'island_bush' : null);
  if (h > 0.74) return 'island_tree';
  if (h > 0.58) return 'island_bush';
  return null;
}

/* ---------- Cabaña inicial (mapa base) ---------- */
export const ISLAND_CABIN = { lx0: 11, lx1: 16, ly0: 9, ly1: 13 };
let islandBaseCellsCache = null;
/** Celdas base: piso de madera, muros de empalizada, ventana al norte, puerta al sur y muebles. */
export function getIslandBaseCells() {
  if (islandBaseCellsCache) return islandBaseCellsCache;
  const cells = new Map();
  const C = ISLAND_CABIN;
  for (let ly = C.ly0; ly <= C.ly1; ly++) {
    for (let lx = C.lx0; lx <= C.lx1; lx++) {
      const border = lx === C.lx0 || lx === C.lx1 || ly === C.ly0 || ly === C.ly1;
      if (!border) { cells.set(`${lx},${ly}`, { f: 0 }); continue; }
      if (lx === 13 && ly === C.ly1) { cells.set(`${lx},${ly}`, { f: 0, w: 'door', wl: 0 }); continue; }
      if (lx === 13 && ly === C.ly0) { cells.set(`${lx},${ly}`, { f: 0, w: 'window', wl: 0 }); continue; }
      cells.set(`${lx},${ly}`, { f: 0, w: 'wall', wl: 0 });
    }
  }
  cells.set('12,10', { f: 0, m: 'bed' });
  cells.set('15,10', { f: 0, m: 'chest' });
  cells.set('14,12', { f: 0, m: 'fire' });
  islandBaseCellsCache = cells;
  return cells;
}

/** Celda efectiva (mapa base + cambios del jugador), o null si es pasto/playa/muelle pelado. */
export function getIslandCell(island, lx, ly) {
  const key = `${lx},${ly}`;
  const ov = island && island.cells ? island.cells[key] : undefined;
  if (ov) return ov.del ? null : ov;
  return getIslandBaseCells().get(key) || null;
}

/**
 * Cuenta los muebles de un tipo armados por el jugador (island.cells).
 * Los de la cabaña inicial no cuentan: ya vienen puestos y no se pueden duplicar
 * con las herramientas, pero sí podés armar el tuyo en otra casa.
 */
export function islandCountFurniture(island, type) {
  let n = 0;
  const cells = (island && island.cells) || {};
  for (const key of Object.keys(cells)) {
    const c = cells[key];
    if (c && !c.del && c.m === type) n++;
  }
  return n;
}

/* ---------- Corral de pasto (fase 5) ---------- */
/** Busca el corral construido. Devuelve { lx, ly } (casilla central) o null. */
export function islandCorralOf(island) {
  const cells = (island && island.cells) || {};
  for (const key of Object.keys(cells)) {
    const c = cells[key];
    if (!c || c.del || c.m !== 'corral') continue;
    const m = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    if (m) return { lx: Number(m[1]), ly: Number(m[2]) };
  }
  return null;
}
/** ¿La casilla es parte del corral? Devuelve la parte (tl, t, tr, l, c, r, bl, b, br) o null. */
export function islandCorralPartAt(island, lx, ly) {
  const c = islandCorralOf(island);
  if (!c) return null;
  const dx = lx - c.lx, dy = ly - c.ly;
  if (dx < -1 || dx > 1 || dy < -1 || dy > 1) return null;
  return ISLAND_CORRAL_PARTS[(dy + 1) * 3 + (dx + 1)];
}
/** El 3×3 con centro en (lx, ly) es todo pasto del claro edificable. */
function islandCorralAreaValid(lx, ly) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (islandBaseKind(lx + dx, ly + dy) !== 'grass') return false;
      if (!isIslandInBuildZone(lx + dx, ly + dy)) return false;
    }
  }
  return true;
}
/** Motivo por el que el corral no se puede armar centrado en (lx, ly), o null si se puede. */
function islandCorralBlockReason(island, lx, ly) {
  if (!islandCorralAreaValid(lx, ly)) return 'El corral ocupa 3×3 casillas de pasto dentro del claro: ahí no entra';
  let planta = false, celda = false, deco = false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = lx + dx, y = ly + dy;
      if (getIslandCell(island, x, y)) celda = true;
      if (islandDenPartAt(island, x, y)) celda = true;
      if (islandLagunaPartAt(island, x, y)) celda = true;
      if (islandPlantAt(island, x, y)) planta = true;
      if (islandDecor(x, y, 'grass')) deco = true;
    }
  }
  if (celda) return 'El corral necesita 3×3 de pasto libre: hay algo construido en esas casillas';
  if (planta) return 'El corral necesita 3×3 de pasto libre: hay plantas del huerto ahí (arrancalas con ⛏️ Demoler)';
  if (deco) return 'El corral necesita 3×3 de pasto libre: hay árboles o arbustos del lugar';
  return null;
}
function islandBuildCorral(island, bag, lx, ly) {
  const furn = ISLAND_FURNITURE.corral;
  if (islandCorralOf(island)) return { ok: false, msg: 'Ya tenés un corral de pasto en la isla: podés tener uno solo' };
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí es el mar: el corral va en el pasto de la isla' };
  if (kind === 'pier') return { ok: false, msg: 'El muelle no se toca: el corral va en el pasto del claro' };
  const why = islandCorralBlockReason(island, lx, ly);
  if (why) return { ok: false, msg: why };
  if (!islandCanPay(bag, furn.cost)) return { ok: false, msg: `Te falta material para el corral: necesitás ${islandCostText(furn.cost)}` };
  islandPay(bag, furn.cost);
  islandSetCell(island, lx, ly, { m: 'corral' });
  island.rev = (island.rev || 0) + 1;
  return { ok: true, msg: `🐴 Armaste el corral de pasto (${islandCostText(furn.cost)}): 3×3 en el claro, ahí pastan tus monturas herbívoras`, spent: furn.cost, corral: true };
}

/* ---------- Criadero (fase 6) ---------- */
/** Busca el criadero construido. Devuelve { lx, ly } (casilla central) o null. */
export function islandDenOf(island) {
  const cells = (island && island.cells) || {};
  for (const key of Object.keys(cells)) {
    const c = cells[key];
    if (!c || c.del || c.m !== 'den') continue;
    const m = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    if (m) return { lx: Number(m[1]), ly: Number(m[2]) };
  }
  return null;
}
/** ¿La casilla es parte del criadero? Devuelve la parte (tl, t, tr, l, c, r, bl, b, br) o null. */
export function islandDenPartAt(island, lx, ly) {
  const d = islandDenOf(island);
  if (!d) return null;
  const dx = lx - d.lx, dy = ly - d.ly;
  if (dx < -1 || dx > 1 || dy < -1 || dy > 1) return null;
  return ISLAND_DEN_PARTS[(dy + 1) * 3 + (dx + 1)];
}
/** El 3×3 con centro en (lx, ly) es todo pasto del claro edificable. */
function islandDenAreaValid(lx, ly) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (islandBaseKind(lx + dx, ly + dy) !== 'grass') return false;
      if (!isIslandInBuildZone(lx + dx, ly + dy)) return false;
    }
  }
  return true;
}
/** Motivo por el que el criadero no se puede armar centrado en (lx, ly), o null si se puede. */
function islandDenBlockReason(island, lx, ly) {
  if (!islandDenAreaValid(lx, ly)) return 'El criadero ocupa 3×3 casillas de pasto dentro del claro: ahí no entra';
  let planta = false, celda = false, deco = false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const x = lx + dx, y = ly + dy;
      if (getIslandCell(island, x, y)) celda = true;
      if (islandCorralPartAt(island, x, y)) celda = true;
      if (islandLagunaPartAt(island, x, y)) celda = true;
      if (islandPlantAt(island, x, y)) planta = true;
      if (islandDecor(x, y, 'grass')) deco = true;
    }
  }
  if (celda) return 'El criadero necesita 3×3 de pasto libre: hay algo construido en esas casillas';
  if (planta) return 'El criadero necesita 3×3 de pasto libre: hay plantas del huerto ahí (arrancalas con ⛏️ Demoler)';
  if (deco) return 'El criadero necesita 3×3 de pasto libre: hay árboles o arbustos del lugar';
  return null;
}
function islandBuildDen(island, bag, lx, ly) {
  const furn = ISLAND_FURNITURE.den;
  if (islandDenOf(island)) return { ok: false, msg: 'Ya tenés un criadero en la isla: podés tener uno solo' };
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí es el mar: el criadero va en el pasto de la isla' };
  if (kind === 'pier') return { ok: false, msg: 'El muelle no se toca: el criadero va en el pasto del claro' };
  const why = islandDenBlockReason(island, lx, ly);
  if (why) return { ok: false, msg: why };
  if (!islandCanPay(bag, furn.cost)) return { ok: false, msg: `Te falta material para el criadero: necesitás ${islandCostText(furn.cost)}` };
  islandPay(bag, furn.cost);
  islandSetCell(island, lx, ly, { m: 'den' });
  island.rev = (island.rev || 0) + 1;
  return { ok: true, msg: `🕸️ Armaste el criadero (${islandCostText(furn.cost)}): 3×3 en el claro, ahí viven tus monturas no herbívoras (araña gigante) y sus crías`, spent: furn.cost, den: true };
}

/* ---------- Laguna artificial (fase 7) ----------
 * Pileta de 4×4 en el pasto del claro para las monturas ACUÁTICAS (el cuellilargo manso)
 * y sus crías. Se guarda como una sola casilla `m:'laguna'` en la esquina superior
 * izquierda del 4×4; las 16 partes salen de la planta ISLAND_LAGUNA_PARTS. */
/** Busca la laguna construida. Devuelve { lx, ly } (esquina superior izquierda) o null. */
export function islandLagunaOf(island) {
  const cells = (island && island.cells) || {};
  for (const key of Object.keys(cells)) {
    const c = cells[key];
    if (!c || c.del || c.m !== 'laguna') continue;
    const m = /^(\d{1,2}),(\d{1,2})$/.exec(key);
    if (m) return { lx: Number(m[1]), ly: Number(m[2]) };
  }
  return null;
}
/** ¿La casilla es parte de la laguna? Devuelve la parte (tl, t1, …, w4, …, br) o null. */
export function islandLagunaPartAt(island, lx, ly) {
  const g = islandLagunaOf(island);
  if (!g) return null;
  const dx = lx - g.lx, dy = ly - g.ly;
  if (dx < 0 || dx > ISLAND_LAGUNA_SIZE - 1 || dy < 0 || dy > ISLAND_LAGUNA_SIZE - 1) return null;
  return ISLAND_LAGUNA_PARTS[dy * ISLAND_LAGUNA_SIZE + dx];
}
/** El 4×4 con esquina en (lx, ly) es todo pasto del claro edificable. */
function islandLagunaAreaValid(lx, ly) {
  for (let dy = 0; dy < ISLAND_LAGUNA_SIZE; dy++) {
    for (let dx = 0; dx < ISLAND_LAGUNA_SIZE; dx++) {
      if (islandBaseKind(lx + dx, ly + dy) !== 'grass') return false;
      if (!isIslandInBuildZone(lx + dx, ly + dy)) return false;
    }
  }
  return true;
}
/** Motivo por el que la laguna no se puede cavar con esquina en (lx, ly), o null si se puede. */
function islandLagunaBlockReason(island, lx, ly) {
  if (!islandLagunaAreaValid(lx, ly)) return 'La laguna ocupa 4×4 casillas de pasto dentro del claro: ahí no entra';
  let planta = false, celda = false, deco = false;
  for (let dy = 0; dy < ISLAND_LAGUNA_SIZE; dy++) {
    for (let dx = 0; dx < ISLAND_LAGUNA_SIZE; dx++) {
      const x = lx + dx, y = ly + dy;
      if (getIslandCell(island, x, y)) celda = true;
      if (islandCorralPartAt(island, x, y)) celda = true;
      if (islandDenPartAt(island, x, y)) celda = true;
      if (islandPlantAt(island, x, y)) planta = true;
      if (islandDecor(x, y, 'grass')) deco = true;
    }
  }
  if (celda) return 'La laguna necesita 4×4 de pasto libre: hay algo construido en esas casillas';
  if (planta) return 'La laguna necesita 4×4 de pasto libre: hay plantas del huerto ahí (arrancalas con ⛏️ Demoler)';
  if (deco) return 'La laguna necesita 4×4 de pasto libre: hay árboles o arbustos del lugar';
  return null;
}
function islandBuildLaguna(island, bag, lx, ly) {
  const furn = ISLAND_FURNITURE.laguna;
  if (islandLagunaOf(island)) return { ok: false, msg: 'Ya tenés una laguna en la isla: podés tener una sola' };
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí es el mar: la laguna se cava en el pasto de la isla' };
  if (kind === 'pier') return { ok: false, msg: 'El muelle no se toca: la laguna va en el pasto del claro' };
  const why = islandLagunaBlockReason(island, lx, ly);
  if (why) return { ok: false, msg: why };
  if (!islandCanPay(bag, furn.cost)) return { ok: false, msg: `Te falta material para la laguna: necesitás ${islandCostText(furn.cost)}` };
  islandPay(bag, furn.cost);
  islandSetCell(island, lx, ly, { m: 'laguna' });
  island.rev = (island.rev || 0) + 1;
  return { ok: true, msg: `💧 Cavaste la laguna (${islandCostText(furn.cost)}): 4×4 en el claro, ahí nadan tus monturas acuáticas y sus crías`, spent: furn.cost, laguna: true };
}

/** ¿Se puede construir en esta casilla? (zona edificable, pasto, sin decoración) */
export function isIslandBuildable(island, lx, ly) {
  const kind = islandBaseKind(lx, ly);
  if (!kind) return false;
  if (!isIslandInBuildZone(lx, ly)) return false;
  if (kind !== 'grass') return false;
  return true;
}

/* ---------- Reglas de construcción ---------- */
const ISLAND_DIRS4 = [[0, -1], [0, 1], [-1, 0], [1, 0]];

/**
 * Toda casilla con piso tiene que poder alcanzarse desde afuera caminando:
 * las paredes y ventanas cierran, las puertas y los muebles dejan pasar.
 * Devuelve true si no quedó ninguna habitación sellada.
 */
function islandFloorsConnected(island) {
  const floors = [];
  const passable = (lx, ly) => {
    const c = getIslandCell(island, lx, ly);
    if (!c || typeof c.f !== 'number') return false;
    if (c.w === 'wall' || c.w === 'window') return false;
    return true;
  };
  // Solo cuentan los pisos por los que se puede caminar (libres, con puerta o
  // con mueble). Una casilla con muro o ventana es pared, no una habitación.
  for (let ly = 0; ly < ISLAND_SIZE; ly++) {
    for (let lx = 0; lx < ISLAND_SIZE; lx++) {
      if (passable(lx, ly)) floors.push(`${lx},${ly}`);
    }
  }
  if (!floors.length) return true;
  const outside = (lx, ly) => {
    for (const [dx, dy] of ISLAND_DIRS4) {
      const nx = lx + dx, ny = ly + dy;
      if (!islandBaseKind(nx, ny)) continue;          // mar: no es salida
      if (typeof (getIslandCell(island, nx, ny) || {}).f === 'number') continue;
      return true;                                     // pasto, playa o muelle libres
    }
    return false;
  };
  const seen = new Set();
  const queue = [];
  for (const key of floors) {
    const [lx, ly] = key.split(',').map(Number);
    if (outside(lx, ly)) { seen.add(key); queue.push([lx, ly]); }
  }
  while (queue.length) {
    const [lx, ly] = queue.pop();
    for (const [dx, dy] of ISLAND_DIRS4) {
      const nx = lx + dx, ny = ly + dy;
      const k = `${nx},${ny}`;
      if (seen.has(k) || !passable(nx, ny)) continue;
      seen.add(k);
      queue.push([nx, ny]);
    }
  }
  return seen.size === floors.length;
}

function islandSetCell(island, lx, ly, cell) {
  const key = `${lx},${ly}`;
  if (!cell) { island.cells[key] = { del: true }; return; }
  const clean = {};
  if (typeof cell.f === 'number') clean.f = cell.f;
  if (cell.w) { clean.w = cell.w; clean.wl = typeof cell.wl === 'number' ? cell.wl : 0; }
  if (cell.m) clean.m = cell.m;
  if (clean.f === undefined && !clean.m) { island.cells[key] = { del: true }; return; }
  island.cells[key] = clean;
}

const TOOL_LABEL = { floor: 'piso', wall: 'pared', door: 'puerta', window: 'ventana', fire: 'fogata', chest: 'baúl', bed: 'cama' };

/**
 * Coloca (o mejora) una pieza en la casilla (lx, ly) y cobra de `bag`.
 * Devuelve { ok, msg, spent?, refunded? }.
 */
export function islandBuild(island, bag, lx, ly, tool, level = 0) {
  if (!island) return { ok: false, msg: 'No tenés isla' };
  if (tool === 'demolish') return islandDemolish(island, bag, lx, ly);
  const lv = Math.max(0, Math.min(2, Math.floor(Number(level) || 0)));
  const mat = ISLAND_MATERIALS[lv];
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí es el mar: construí sobre la isla' };
  const furn = ISLAND_FURNITURE[tool];
  if (!furn && !ISLAND_COSTS[tool]) return { ok: false, msg: 'Esa pieza no existe' };
  if (kind === 'pier') return { ok: false, msg: 'El muelle no se toca: construí en el pasto de la isla' };
  if (tool === 'corral') return islandBuildCorral(island, bag, lx, ly);
  if (tool === 'den') return islandBuildDen(island, bag, lx, ly);
  if (tool === 'laguna') return islandBuildLaguna(island, bag, lx, ly);
  if (islandCorralPartAt(island, lx, ly)) {
    return { ok: false, msg: 'Ahí está tu corral de pasto: demolelo con ⛏️ Demoler antes de construir' };
  }
  if (islandDenPartAt(island, lx, ly)) {
    return { ok: false, msg: 'Ahí está tu criadero: demolelo con ⛏️ Demoler antes de construir' };
  }
  if (islandLagunaPartAt(island, lx, ly)) {
    return { ok: false, msg: 'Ahí está tu laguna: demolela con ⛏️ Demoler antes de construir' };
  }
  if (!isIslandInBuildZone(lx, ly) && !getIslandCell(island, lx, ly)) {
    return { ok: false, msg: 'Fuera de la zona edificable: construí en el claro de pasto' };
  }
  if (islandPlantAt(island, lx, ly)) {
    return { ok: false, msg: 'Ahí hay una planta del huerto: arrancala con ⛏️ Demoler antes de construir' };
  }
  const cur = getIslandCell(island, lx, ly) || {};
  const curF = typeof cur.f === 'number' ? cur.f : null;

  /* --- Muebles --- */
  if (furn) {
    if (curF === null) return { ok: false, msg: `Primero poné un piso en esa casilla para la ${furn.name.toLowerCase()}` };
    if (cur.w) return { ok: false, msg: `Ahí hay una ${cur.w === 'wall' ? 'pared' : cur.w === 'door' ? 'puerta' : 'ventana'}: los muebles van sobre piso libre` };
    if (cur.m === tool) return { ok: false, msg: `Ya hay ${furn.name.toLowerCase()} en esa casilla` };
    if (cur.m) return { ok: false, msg: `Ahí ya hay ${ISLAND_FURNITURE[cur.m].name.toLowerCase()}: demolelo primero` };
    if (islandCountFurniture(island, tool) > 0) {
      return { ok: false, msg: `Ya armaste ${furn.name.toLowerCase()} en la isla: podés tener una sola hecha por vos` };
    }
    const cost = furn.cost;
    if (!islandCanPay(bag, cost)) return { ok: false, msg: `Te falta material: necesitás ${islandCostText(cost)}` };
    islandPay(bag, cost);
    islandSetCell(island, lx, ly, { f: curF, m: tool });
    island.rev = (island.rev || 0) + 1;
    return { ok: true, msg: `Colocaste ${furn.name.toLowerCase()} (${islandCostText(cost)})`, spent: cost };
  }

  /* --- Piso --- */
  if (tool === 'floor') {
    if (cur.w) return { ok: false, msg: 'Ahí hay una pared, puerta o ventana: demolela antes de cambiar el piso' };
    if (cur.m) return { ok: false, msg: 'Ahí hay un mueble: demolelo antes de cambiar el piso' };
    if (curF !== null && curF >= lv) {
      return { ok: false, msg: curF === lv ? `Ya hay piso de ${mat.name.toLowerCase()} en esa casilla` : 'El piso de esa casilla ya es de mejor material' };
    }
    const cost = islandCost('floor', lv);
    if (!islandCanPay(bag, cost)) return { ok: false, msg: `Te falta material para el piso de ${mat.name.toLowerCase()}: necesitás ${islandCostText(cost)}` };
    islandPay(bag, cost);
    islandSetCell(island, lx, ly, { f: lv });
    if (!islandFloorsConnected(island)) {
      islandSetCell(island, lx, ly, curF === null ? null : cur);
      for (const [id, q] of Object.entries(cost)) bag[id] = Math.floor(bag[id] || 0) + q;
      return { ok: false, msg: 'Una habitación cerrada necesita una puerta al exterior' };
    }
    island.rev = (island.rev || 0) + 1;
    return { ok: true, msg: `Piso de ${mat.name.toLowerCase()} colocado (${islandCostText(cost)})`, spent: cost };
  }

  /* --- Pared, puerta y ventana --- */
  if (curF === null) {
    return { ok: false, msg: `La ${TOOL_LABEL[tool]} va sobre un piso: primero poné piso de ${mat.name.toLowerCase()} en esa casilla` };
  }
  if (cur.m) return { ok: false, msg: 'Ahí hay un mueble: demolelo antes de levantar la pared' };
  if (lv > curF) {
    return { ok: false, msg: `La ${TOOL_LABEL[tool]} de ${mat.name.toLowerCase()} necesita piso de ${mat.name.toLowerCase()} en esa casilla` };
  }
  if (cur.w === tool && (cur.wl || 0) >= lv) {
    return { ok: false, msg: (cur.wl || 0) === lv ? `Ya hay ${TOOL_LABEL[tool]} de ${mat.name.toLowerCase()} ahí` : `Esa ${TOOL_LABEL[tool]} ya es de mejor material` };
  }
  const cost = islandCost(tool, lv);
  const prevCost = cur.w ? islandCost(cur.w, cur.wl || 0) : null;
  const refund = prevCost ? {} : null;
  if (!islandCanPay(bag, cost)) {
    return { ok: false, msg: `Te falta material para la ${TOOL_LABEL[tool]} de ${mat.name.toLowerCase()}: necesitás ${islandCostText(cost)}` };
  }
  const before = { f: curF, w: cur.w, wl: cur.wl };
  islandPay(bag, cost);
  if (prevCost) Object.assign(refund, islandRefund(bag, prevCost, ISLAND_REPLACE_REFUND));
  islandSetCell(island, lx, ly, { f: curF, w: tool, wl: lv });
  if (!islandFloorsConnected(island)) {
    islandSetCell(island, lx, ly, before.w ? { f: curF, w: before.w, wl: before.wl } : { f: curF });
    for (const [id, q] of Object.entries(cost)) bag[id] = Math.floor(bag[id] || 0) + q;
    if (prevCost && refund) for (const [id, q] of Object.entries(refund)) bag[id] = Math.max(0, Math.floor(bag[id] || 0) - q);
    return { ok: false, msg: 'Una habitación cerrada necesita una puerta al exterior' };
  }
  island.rev = (island.rev || 0) + 1;
  return { ok: true, msg: `${mat.icon} ${TOOL_LABEL[tool][0].toUpperCase() + TOOL_LABEL[tool].slice(1)} de ${mat.name.toLowerCase()} colocada (${islandCostText(cost)})`, spent: cost, refunded: refund };
}

/** Pasa a la mochila las crías de un hábitat que se demolió; devuelve cuántas. */
function islandHatchlingsToBag(island, bag, habitat) {
  const list = Array.isArray(island.hatchlings) ? island.hatchlings : [];
  const kept = [];
  let n = 0;
  for (const h of list) {
    const def = h && ISLAND_HATCHLINGS[h.k];
    if (def && islandHatchlingHabitat(h.k) === habitat) {
      if (bag) bag[def.item] = Math.floor(Number(bag[def.item]) || 0) + 1;
      n++;
    } else if (def) kept.push(h);
  }
  island.hatchlings = kept;
  return n;
}

/** Demuele lo que haya en la casilla (muro → mueble → piso) y devuelve el 75 %. */
export function islandDemolish(island, bag, lx, ly) {
  if (!island) return { ok: false, msg: 'No tenés isla' };
  const kind = islandBaseKind(lx, ly);
  if (!kind) return { ok: false, msg: 'Ahí no hay nada que demoler' };
  if (kind === 'pier') return { ok: false, msg: 'El muelle no se demuele' };
  // Corral de pasto: demoler cualquier casilla del 3×3 lo saca entero.
  const corralPart = islandCorralPartAt(island, lx, ly);
  if (corralPart && corralPart !== 'c') {
    const c = islandCorralOf(island);
    if (c) {
      islandSetCell(island, c.lx, c.ly, null);
      island.rev = (island.rev || 0) + 1;
      const backC = islandRefund(bag, ISLAND_FURNITURE.corral.cost, ISLAND_DEMOLISH_REFUND);
      const backTxtC = Object.keys(backC).length ? ` · recuperaste ${islandCostText(backC)}` : '';
      const backHC = islandHatchlingsToBag(island, bag, 'corral');
      return { ok: true, msg: `Demoliste el corral de pasto${backTxtC} · las monturas guardadas vuelven a la caballeriza${backHC ? ' y las crías a la mochila' : ''}`, refunded: backC, removedCorral: true, backHatch: backHC };
    }
  }
  // Criadero (fase 6): igual, demoler cualquier casilla del 3×3 lo saca entero.
  const denPart = islandDenPartAt(island, lx, ly);
  if (denPart && denPart !== 'c') {
    const d = islandDenOf(island);
    if (d) {
      islandSetCell(island, d.lx, d.ly, null);
      island.rev = (island.rev || 0) + 1;
      const backD = islandRefund(bag, ISLAND_FURNITURE.den.cost, ISLAND_DEMOLISH_REFUND);
      const backTxtD = Object.keys(backD).length ? ` · recuperaste ${islandCostText(backD)}` : '';
      const backHD = islandHatchlingsToBag(island, bag, 'den');
      return { ok: true, msg: `Demoliste el criadero${backTxtD} · las monturas vuelven a la caballeriza${backHD ? ' y las crías a la mochila' : ''}`, refunded: backD, removedDen: true, backHatch: backHD };
    }
  }
  // Laguna artificial (fase 7): demoler CUALQUIER casilla del 4×4 la vacía entera.
  const lagunaPart = islandLagunaPartAt(island, lx, ly);
  if (lagunaPart) {
    const g = islandLagunaOf(island);
    if (g) {
      islandSetCell(island, g.lx, g.ly, null);
      island.rev = (island.rev || 0) + 1;
      const backG = islandRefund(bag, ISLAND_FURNITURE.laguna.cost, ISLAND_DEMOLISH_REFUND);
      const backTxtG = Object.keys(backG).length ? ` · recuperaste ${islandCostText(backG)}` : '';
      const backHG = islandHatchlingsToBag(island, bag, 'laguna');
      return { ok: true, msg: `Rellenaste la laguna${backTxtG} · las monturas acuáticas vuelven a la caballeriza${backHG ? ' y las crías a la mochila' : ''}`, refunded: backG, removedLaguna: true, backHatch: backHG };
    }
  }
  const cur = getIslandCell(island, lx, ly);
  if (!cur) {
    const pl = islandRemovePlant(island, lx, ly);
    if (pl && ISLAND_CROPS[pl.k]) return { ok: true, msg: `Arrancaste ${ISLAND_CROPS[pl.k].name.toLowerCase()} del huerto`, removedPlant: pl.k };
    return { ok: false, msg: 'No hay nada construido en esa casilla' };
  }
  const curF = typeof cur.f === 'number' ? cur.f : null;
  let what = null, cost = null;
  if (cur.w) { what = cur.w; cost = islandCost(cur.w, cur.wl || 0); }
  else if (cur.m) { what = cur.m; cost = ISLAND_FURNITURE[cur.m].cost; }
  else if (curF !== null) { what = 'floor'; cost = islandCost('floor', curF); }
  if (!what) return { ok: false, msg: 'No hay nada que demoler en esa casilla' };
  const next = { f: curF };
  if (what === 'floor') { next.f = undefined; }
  else if (cur.w) { /* queda el piso */ }
  islandSetCell(island, lx, ly, next.f === undefined ? null : next);
  island.rev = (island.rev || 0) + 1;
  const back = islandRefund(bag, cost, ISLAND_DEMOLISH_REFUND);
  const backTxt = Object.keys(back).length ? ` · recuperaste ${islandCostText(back)}` : '';
  const label = what === 'floor' ? 'piso' : what === 'wall' ? 'pared' : what === 'door' ? 'puerta' : what === 'window' ? 'ventana' : ISLAND_FURNITURE[what].name.toLowerCase();
  return { ok: true, msg: `Demoliste ${label}${backTxt}`, refunded: back, removedCorral: what === 'corral' };
}

/* ---------- Baúl de la isla ---------- */
export function islandChestUsed(island) {
  const items = island && island.chest && island.chest.items ? island.chest.items : {};
  return Object.keys(items).filter(k => (items[k] || 0) > 0).length;
}
export function islandChestDeposit(island, bag, itemId, qty = 1) {
  if (!island) return { ok: false, moved: 0, msg: 'No tenés isla' };
  if (!bag || !itemId) return { ok: false, moved: 0, msg: 'No hay nada para guardar' };
  const have = Math.floor(bag[itemId] || 0);
  if (have <= 0) return { ok: false, moved: 0, msg: 'No tenés ese ítem en la mochila' };
  const items = island.chest.items;
  const cur = Math.floor(items[itemId] || 0);
  const used = islandChestUsed(island);
  if (cur <= 0 && used >= ISLAND_CHEST_SLOTS) {
    return { ok: false, moved: 0, msg: `El baúl está lleno (${ISLAND_CHEST_SLOTS}/${ISLAND_CHEST_SLOTS} espacios)` };
  }
  const room = ISLAND_CHEST_STACK - cur;
  if (room <= 0) return { ok: false, moved: 0, msg: `Ese espacio del baúl ya está completo (${ISLAND_CHEST_STACK})` };
  const moved = Math.min(Math.floor(qty) || 1, have, room);
  if (moved <= 0) return { ok: false, moved: 0, msg: 'No se pudo guardar nada' };
  items[itemId] = cur + moved;
  bag[itemId] = have - moved;
  if (bag[itemId] <= 0) delete bag[itemId];
  return { ok: true, moved, msg: `Guardaste ${moved} en el baúl (${islandChestUsed(island)}/${ISLAND_CHEST_SLOTS})` };
}
export function islandChestWithdraw(island, bag, itemId, qty = 1) {
  if (!island) return { ok: false, moved: 0, msg: 'No tenés isla' };
  if (!bag || !itemId) return { ok: false, moved: 0, msg: 'No hay nada para sacar' };
  const items = island.chest.items;
  const cur = Math.floor(items[itemId] || 0);
  if (cur <= 0) return { ok: false, moved: 0, msg: 'Ese ítem no está en el baúl' };
  const moved = Math.min(Math.floor(qty) || 1, cur);
  items[itemId] = cur - moved;
  if (items[itemId] <= 0) delete items[itemId];
  bag[itemId] = Math.floor(bag[itemId] || 0) + moved;
  return { ok: true, moved, msg: `Sacaste ${moved} del baúl (quedan ${islandChestUsed(island)}/${ISLAND_CHEST_SLOTS})` };
}

/* ---------- Pared de trofeos (fase 3) ---------- */
/** Cuántos trofeos hay colgados en la pared de la casa. */
export function islandTrophyCount(island) {
  const tr = island && Array.isArray(island.trophies) ? island.trophies : [];
  return tr.filter(Boolean).length;
}
/** Cuelga un trofeo de la mochila en un hueco de la pared (sale de la mochila, no se pierde). */
export function islandHangTrophy(island, bag, slot, itemId) {
  if (!island) return { ok: false, msg: 'Todavía no tenés isla.' };
  const i = Math.floor(Number(slot));
  if (!Number.isInteger(i) || i < 0 || i >= ISLAND_TROPHY_SLOTS) return { ok: false, msg: 'Ese hueco no existe en la pared.' };
  if (!ISLAND_TROPHY_IDS.includes(itemId)) return { ok: false, msg: 'Eso no es un trofeo que se cuelgue en la pared.' };
  if (!Array.isArray(island.trophies)) island.trophies = new Array(ISLAND_TROPHY_SLOTS).fill(null);
  if (island.trophies[i]) {
    const cur = ISLAND_TROPHY_NAMES[island.trophies[i]] || 'un trofeo';
    return { ok: false, msg: `Ese hueco ya tiene ${cur}: descolgalo primero.` };
  }
  const have = bag ? Math.floor(Number(bag[itemId]) || 0) : 0;
  const name = ISLAND_TROPHY_NAMES[itemId] || itemId;
  if (have < 1) return { ok: false, msg: `No tenés ${name} en la mochila.` };
  if (have <= 1) delete bag[itemId]; else bag[itemId] = have - 1;
  island.trophies[i] = itemId;
  island.rev = (Math.floor(Number(island.rev)) || 1) + 1;
  return { ok: true, itemId, msg: `Colgaste ${name} en la pared de tu casa.` };
}
/** Descolgar un trofeo: vuelve a la mochila (nunca se pierde). */
export function islandUnhangTrophy(island, bag, slot) {
  if (!island || !Array.isArray(island.trophies)) return { ok: false, msg: 'Ese hueco está vacío.' };
  const i = Math.floor(Number(slot));
  if (!Number.isInteger(i) || i < 0 || i >= ISLAND_TROPHY_SLOTS) return { ok: false, msg: 'Ese hueco no existe en la pared.' };
  const id = island.trophies[i];
  if (!id) return { ok: false, msg: 'Ese hueco está vacío.' };
  island.trophies[i] = null;
  if (bag) bag[id] = Math.floor(Number(bag[id]) || 0) + 1;
  island.rev = (Math.floor(Number(island.rev)) || 1) + 1;
  const name = ISLAND_TROPHY_NAMES[id] || id;
  return { ok: true, itemId: id, msg: `Descolgaste ${name}: volvió a tu mochila.` };
}
/**
 * Huecos de pared donde se cuelgan los trofeos: muros que dan a un piso
 * interior (debajo o a un costado), en orden de arriba a abajo y de izquierda
 * a derecha. En la cabaña inicial entran los 8 huecos.
 */
export function islandTrophyWallTiles(island) {
  const out = [];
  const isInteriorFloor = (lx, ly) => {
    const c = getIslandCell(island, lx, ly);
    return Boolean(c) && typeof c.f === 'number' && !c.w;
  };
  for (let ly = 0; ly < ISLAND_SIZE; ly++) {
    for (let lx = 0; lx < ISLAND_SIZE; lx++) {
      const c = getIslandCell(island, lx, ly);
      if (!c || c.w !== 'wall') continue;
      if (!(isInteriorFloor(lx, ly + 1) || isInteriorFloor(lx + 1, ly) || isInteriorFloor(lx - 1, ly) || isInteriorFloor(lx, ly - 1))) continue;
      out.push({ lx, ly });
      if (out.length >= ISLAND_TROPHY_SLOTS) return out;
    }
  }
  return out;
}

/* ---------- Layout (lo que consumen el render, el movimiento y la fauna) ---------- */
const islandLayoutCache = new Map();
const ISLAND_LAYOUT_CACHE_MAX = 8;

function islandTileCoords(anchorTx, anchorTy, lx, ly) {
  return { tx: anchorTx + lx, ty: anchorTy + ly };
}

/** Casilla libre junto a la cama para reaparecer; si no hay cama, el muelle. */
export function findIslandRespawnSpot(island) {
  let bed = null;
  for (let ly = 0; ly < ISLAND_SIZE && !bed; ly++) {
    for (let lx = 0; lx < ISLAND_SIZE && !bed; lx++) {
      const c = getIslandCell(island, lx, ly);
      if (c && c.m === 'bed') bed = { lx, ly };
    }
  }
  if (!bed) return { ...ISLAND_ARRIVAL };
  const order = [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dx, dy] of order) {
    const lx = bed.lx + dx, ly = bed.ly + dy;
    const c = getIslandCell(island, lx, ly);
    if (c && typeof c.f === 'number' && !c.w && !c.m) return { lx, ly };
  }
  return { ...ISLAND_ARRIVAL };
}

export function getIslandTileOf(layout, lx, ly) {
  if (!layout) return null;
  return islandTileCoords(layout.anchorTx, layout.anchorTy, lx, ly);
}

/**
 * Layout de la isla si el jugador está cerca (si no, null). Tiene la misma forma
 * que el layout de un pueblo para que lo usen sin cambios el render, la fauna,
 * el movimiento y los diálogos.
 */
export function getIslandLayout(island, origin, lat, lon, subFloor = 0, nowMinutes = 0, mounts = null) {
  if (!origin || typeof origin.lat !== 'number' || typeof origin.lon !== 'number') return null;
  if (typeof lat !== 'number' || typeof lon !== 'number') return null;
  if ((subFloor || 0) !== 0) return null;
  const mPerDegLat = (Math.PI * EARTH_RADIUS_KM * 1000) / 180;
  const dLat = ISLAND_LAT - origin.lat;
  const dLon = wrapLon(ISLAND_LON - origin.lon);
  const dTx = (dLon * mPerDegLat * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS;
  const dTy = -(dLat * mPerDegLat) / TILE_METERS;
  if (Math.hypot(dTx, dTy) > ISLAND_VISIT_RADIUS_TILES) return null;
  const anchorTx = Math.round(dTx) - ISLAND_ANCHOR.lx;
  const anchorTy = Math.round(dTy) - ISLAND_ANCHOR.ly;
  const rev = Math.floor(Number(island && island.rev) || 0);
  // Las plantas del huerto cambian de sprite con los días: el reloj entra en la clave de caché
  // en tramos de 5 minutos de juego (se reconstruye muy de vez en cuando, sin costo real).
  const nowMin = Number.isFinite(Number(nowMinutes)) ? Number(nowMinutes) : 0;
  const timeBucket = Math.floor(nowMin / 5);
  // Corral de pasto (fase 5): qué monturas están guardadas adentro se dibuja en el layout,
  // así que entra en la clave de caché (no cambia `rev` cuando guardás o llamás una montura).
  const corral = islandCorralOf(island);
  const corralKinds = [];
  if (corral && mounts && Array.isArray(mounts.owned)) {
    for (const m of mounts.owned) {
      if (m && m.where === 'corral' && corralKinds.length < ISLAND_CORRAL_CAPACITY) corralKinds.push(m.kind);
    }
  }
  // Criadero (fase 6): igual que el corral, con las monturas no herbívoras y las crías.
  const den = islandDenOf(island);
  const denKinds = [];
  if (den && mounts && Array.isArray(mounts.owned)) {
    for (const m of mounts.owned) {
      if (m && m.where === 'den' && denKinds.length < ISLAND_DEN_CAPACITY) denKinds.push(m.kind);
    }
  }
  const corralHatch = [], denHatch = [];
  for (const h of islandHatchlingsIn(island, 'corral')) {
    if (corralHatch.length < ISLAND_CORRAL_CAPACITY) corralHatch.push(`${h.k}:${islandHatchlingStage(h, nowMin).stage}`);
  }
  for (const h of islandHatchlingsIn(island, 'den')) {
    if (denHatch.length < ISLAND_DEN_CAPACITY) denHatch.push(`${h.k}:${islandHatchlingStage(h, nowMin).stage}`);
  }
  // Laguna artificial (fase 7): monturas acuáticas guardadas y crías que nadan adentro.
  const laguna = islandLagunaOf(island);
  const lagunaKinds = [];
  if (laguna && mounts && Array.isArray(mounts.owned)) {
    for (const m of mounts.owned) {
      if (m && m.where === 'laguna' && lagunaKinds.length < ISLAND_LAGUNA_CAPACITY) lagunaKinds.push(m.kind);
    }
  }
  const lagunaHatch = [];
  for (const h of islandHatchlingsIn(island, 'laguna')) {
    if (lagunaHatch.length < ISLAND_LAGUNA_CAPACITY) lagunaHatch.push(`${h.k}:${islandHatchlingStage(h, nowMin).stage}`);
  }
  const corralSig = corral ? `${corral.lx},${corral.ly}:${corralKinds.join('+')}:${corralHatch.join('+')}` : '-';
  const denSig = den ? `${den.lx},${den.ly}:${denKinds.join('+')}:${denHatch.join('+')}` : '-';
  const lagunaSig = laguna ? `${laguna.lx},${laguna.ly}:${lagunaKinds.join('+')}:${lagunaHatch.join('+')}` : '-';
  const key = `${rev}:${anchorTx}:${anchorTy}:${timeBucket}:${corralSig}:${denSig}:${lagunaSig}`;
  const hit = islandLayoutCache.get(key);
  if (hit) return hit;

  const tiles = new Map();
  const now = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();
  for (let ly = 0; ly < ISLAND_SIZE; ly++) {
    for (let lx = 0; lx < ISLAND_SIZE; lx++) {
      const kind = islandBaseKind(lx, ly);
      if (!kind) continue;
      const cell = getIslandCell(island, lx, ly) || {};
      const f = typeof cell.f === 'number' ? cell.f : null;
      const w = cell.w || null;
      const wl = typeof cell.wl === 'number' ? cell.wl : 0;
      const m = cell.m || null;
      let floorType;
      if (f !== null) floorType = ISLAND_FLOOR_TYPES[f] || 'wood';
      else if (kind === 'sand') floorType = 'island_sand';
      else if (kind === 'pier') floorType = 'pier';
      else floorType = 'island_grass';
      let wall = false, door = false, window = false, prop = null, walkable = true;
      if (w === 'wall') { wall = true; walkable = false; }
      else if (w === 'window') { wall = true; window = true; walkable = false; }
      else if (w === 'door') { door = true; }
      let plantInfo = null;
      if (m) { prop = ISLAND_FURNITURE[m].prop; walkable = false; }
      else if (!w && f === null) {
        const deco = islandDecor(lx, ly, kind);
        if (deco) { prop = deco; walkable = false; }
        else {
          const pl = island && island.plants ? island.plants[`${lx},${ly}`] : null;
          if (pl && ISLAND_CROPS[pl.k]) {
            const st = islandPlantStageOf(pl, nowMin);
            plantInfo = { k: pl.k, stage: st.stage };
            prop = `island_plant_${pl.k}_${st.stage}`;
            walkable = false;
          }
        }
      }
      const { tx, ty } = islandTileCoords(anchorTx, anchorTy, lx, ly);
      tiles.set(`${tx},${ty}`, {
        tx, ty, lx, ly,
        townName: 'Tu isla',
        townType: 'island',
        floorType,
        wallStyle: ISLAND_WALL_STYLES[wl] || 'palisade',
        wall, door, window,
        prop, walkable,
        buildingId: null, buildingName: null, roofColor: null,
        hasRoof: false, isRoofTop: false,
        npc: null,
        island: true,
        islandKind: kind,
        islandFloor: f,
        islandWallLevel: wl,
        islandProp: m || null,
        islandPlant: plantInfo,
        islandZone: isIslandInBuildZone(lx, ly),
        shore: kind !== 'pier' && islandHasSeaAround(lx, ly)
      });
    }
  }

  // Corral de pasto (fase 5): las 9 casillas del 3×3 se dibujan como cerco (8) e interior (1).
  if (corral) {
    for (let i = 0; i < ISLAND_CORRAL_PARTS.length; i++) {
      const dx = (i % 3) - 1, dy = Math.floor(i / 3) - 1;
      const part = ISLAND_CORRAL_PARTS[i];
      const p = islandTileCoords(anchorTx, anchorTy, corral.lx + dx, corral.ly + dy);
      const ct = tiles.get(`${p.tx},${p.ty}`);
      if (!ct) continue;
      ct.prop = 'island_corral_' + part;
      ct.islandCorral = part;
      ct.walkable = false;
      if (part === 'c') {
        ct.islandProp = 'corral';
        ct.islandCorralMounts = corralKinds.slice();
        ct.islandCorralHatch = corralHatch.slice();
      }
    }
  }

  // Criadero (fase 6): las 9 casillas del 3×3, con las monturas no herbívoras y sus crías.
  if (den) {
    for (let i = 0; i < ISLAND_DEN_PARTS.length; i++) {
      const dx = (i % 3) - 1, dy = Math.floor(i / 3) - 1;
      const part = ISLAND_DEN_PARTS[i];
      const p = islandTileCoords(anchorTx, anchorTy, den.lx + dx, den.ly + dy);
      const dt = tiles.get(`${p.tx},${p.ty}`);
      if (!dt) continue;
      dt.prop = 'island_den_' + part;
      dt.islandDen = part;
      dt.walkable = false;
      if (part === 'c') {
        dt.islandProp = 'den';
        dt.islandDenMounts = denKinds.slice();
        dt.islandDenHatch = denHatch.slice();
      }
    }
  }

  // Laguna artificial (fase 7): las 16 casillas del 4×4. El borde es la orilla (piedras,
  // arena y juncos) y el centro 2×2 es el agua; la parte w4 lleva el muellecito, las
  // monturas acuáticas y las crías que nadan adentro.
  if (laguna) {
    for (let i = 0; i < ISLAND_LAGUNA_PARTS.length; i++) {
      const dx = i % ISLAND_LAGUNA_SIZE, dy = Math.floor(i / ISLAND_LAGUNA_SIZE);
      const part = ISLAND_LAGUNA_PARTS[i];
      const p = islandTileCoords(anchorTx, anchorTy, laguna.lx + dx, laguna.ly + dy);
      const gt = tiles.get(`${p.tx},${p.ty}`);
      if (!gt) continue;
      gt.prop = 'island_laguna_' + part;
      gt.islandLaguna = part;
      gt.walkable = false;
      gt.islandProp = part === ISLAND_LAGUNA_CENTER ? 'laguna' : null;
      if (part === ISLAND_LAGUNA_CENTER) {
        gt.islandLagunaMounts = lagunaKinds.slice();
        gt.islandLagunaHatch = lagunaHatch.slice();
      }
    }
  }

  // Néstor, el barquero: parado en el muelle, mirando al sur.
  // Trofeos colgados en la pared: se dibujan en los muros de la casa (hasta 8).
  const wallSpots = islandTrophyWallTiles(island);
  const hanging = island && Array.isArray(island.trophies) ? island.trophies : [];
  for (let i = 0; i < wallSpots.length && i < hanging.length; i++) {
    const id = hanging[i];
    if (!id || !ISLAND_TROPHY_IDS.includes(id)) continue;
    const p = islandTileCoords(anchorTx, anchorTy, wallSpots[i].lx, wallSpots[i].ly);
    const wt = tiles.get(`${p.tx},${p.ty}`);
    if (!wt) continue;
    wt.islandTrophy = id;
    wt.prop = 'island_trophy_' + id;
  }

  const bt = islandTileCoords(anchorTx, anchorTy, ISLAND_BOATMAN.lx, ISLAND_BOATMAN.ly);
  const bTile = tiles.get(`${bt.tx},${bt.ty}`);
  if (bTile) {
    const walkSeed = ((bt.tx * 197 + bt.ty * 83) & 1023);
    bTile.npc = {
      id: 'npc_barquero', name: 'Néstor', role: 'Barquero', buildingId: null,
      lx: ISLAND_BOATMAN.lx, ly: ISLAND_BOATMAN.ly, color: '#0ea5e9',
      tx: bt.tx, ty: bt.ty, baseDir: 'S', dir: 'S',
      walk: false, homeTx: bt.tx, homeTy: bt.ty,
      visualDx: 0, visualDy: 0,
      walkPhase: 'rest', walkNextAt: now + 900 + (walkSeed % 2300),
      walkFrom: 0, walkTo: 0, walkStartAt: 0, walkEndAt: 0,
      walkFrame: 0, walkBob: 0, walkCount: 0, lastWalkSide: 0, walkSeed
    };
    bTile.walkable = false;
  }

  const entry = islandTileCoords(anchorTx, anchorTy, ISLAND_ARRIVAL.lx, ISLAND_ARRIVAL.ly);
  const bed = findIslandRespawnSpot(island);
  const bedT = islandTileCoords(anchorTx, anchorTy, bed.lx, bed.ly);
  const layout = {
    town: { id: 'isla_propia', name: 'Tu isla', townType: 'island', isSafeZone: true, lat: ISLAND_LAT, lon: ISLAND_LON },
    island: true,
    townType: 'island',
    isSafeZone: true,
    isUnderground: false,
    anchorTx, anchorTy,
    tiles,
    buildings: [],
    shipTiles: [],
    villagers: [],
    version: rev,
    entryTile: { tx: entry.tx, ty: entry.ty },
    respawnTile: { tx: bedT.tx, ty: bedT.ty },
    boatmanTile: { tx: bt.tx, ty: bt.ty }
  };
  islandLayoutCache.set(key, layout);
  if (islandLayoutCache.size > ISLAND_LAYOUT_CACHE_MAX) islandLayoutCache.delete(islandLayoutCache.keys().next().value);
  return layout;
}

/** ¿La casilla tiene mar en alguno de los 8 vecinos? (para la espuma de la orilla) */
export function islandHasSeaAround(lx, ly) {
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      if (!islandBaseKind(lx + dx, ly + dy)) return true;
    }
  }
  return false;
}

/** Descripción para el registro al examinar una casilla de la isla. */
export function describeIslandTile(t) {
  if (!t) return '';
  if (t.npc) return `Ves a ${t.npc.name} (${t.npc.role}) en el muelle de tu isla. Con ✋ te lleva a Puerto Alba o de vuelta acá.`;
  if (t.prop === 'island_fire') return 'Ves la fogata de tu isla. Con ✋ recargás la piedra de retorno.';
  if (t.prop === 'island_chest') return 'Ves el baúl de tu isla. Con ✋ lo abrís junto a tu mochila.';
  if (t.prop === 'bed') return 'Ves tu cama. Con ✋ dormís y quedás ligado a la isla: si caés, despertás acá.';
  if (t.prop === 'island_forge') return 'Ves tu forja. Con ✋ abrís el Crafteo de Herrería (en tu estación sale material extra).';
  if (t.prop === 'island_loom') return 'Ves tu telar. Con ✋ abrís el Crafteo de Textil (en tu estación sale material extra).';
  if (t.prop === 'island_tannery') return 'Ves tu curtiembre. Con ✋ abrís el Crafteo de Curtiembre (en tu estación sale material extra).';
  if (t.islandCorral) {
    const n = Array.isArray(t.islandCorralMounts) ? t.islandCorralMounts.length : 0;
    if (t.islandCorral === 'c') {
      if (!n) return 'Ves tu corral de pasto vacío. Con ✋ abrís Monturas para guardar acá tus caballos o el camello.';
      const nombres = t.islandCorralMounts.map(k => (k === 'camel' ? 'un camello' : 'un caballo')).join(', ');
      return `Ves tu corral de pasto con ${n} montura${n === 1 ? '' : 's'} pastando (${nombres}). Con ✋ abrís Monturas.`;
    }
    return t.islandCorral === 'b'
      ? 'Ves el portón cerrado con aldaba de tu corral de pasto. Las monturas guardadas pastan adentro.'
      : 'Ves el cerco de madera de tu corral de pasto.';
  }
  if (t.islandDen) {
    const n = Array.isArray(t.islandDenMounts) ? t.islandDenMounts.length : 0;
    const nh = Array.isArray(t.islandDenHatch) ? t.islandDenHatch.length : 0;
    if (t.islandDen === 'c') {
      if (!n && !nh) return 'Ves tu criadero vacío: piedras, redes y huesos. Con ✋ abrís Monturas para guardar acá tu araña gigante y sus crías.';
      const partes = [];
      if (n) partes.push(`${n} araña${n === 1 ? '' : 's'} gigante${n === 1 ? '' : 's'} en su rincón`);
      if (nh) partes.push(`${nh} cría${nh === 1 ? '' : 's'} creciendo en el nido`);
      return `Ves tu criadero con ${partes.join(' y ')}. Con ✋ abrís Monturas.`;
    }
    return t.islandDen === 'b'
      ? 'Ves la reja de hierro cerrada de tu criadero. Adentro viven tus monturas no herbívoras.'
      : 'Ves el muro de piedra y redes de tu criadero.';
  }
  if (t.islandTrophy) return `Ves ${ISLAND_TROPHY_NAMES[t.islandTrophy] || 'un trofeo'} colgado en la pared de tu casa.`;
  if (t.islandLaguna) {
    const n = Array.isArray(t.islandLagunaMounts) ? t.islandLagunaMounts.length : 0;
    const nh = Array.isArray(t.islandLagunaHatch) ? t.islandLagunaHatch.length : 0;
    if (t.islandLaguna === ISLAND_LAGUNA_CENTER) {
      if (!n && !nh) return 'Ves tu laguna vacía: agua clara y juncos en la orilla. Con ✋ abrís Monturas para guardar acá tu cuellilargo manso y sus crías.';
      const partes = [];
      if (n) partes.push(`${n} cuellilargo${n === 1 ? '' : 's'} manso${n === 1 ? '' : 's'} nadando`);
      if (nh) partes.push(`${nh} cría${nh === 1 ? '' : 's'} en la orilla`);
      return `Ves tu laguna con ${partes.join(' y ')}. Con ✋ abrís Monturas.`;
    }
    if (t.islandLaguna[0] === 'w') return 'Ves el agua mansa de tu laguna artificial.';
    return 'Ves la orilla de piedras y juncos de tu laguna artificial.';
  }
  if (t.islandPlant) {
    const crop = ISLAND_CROPS[t.islandPlant.k];
    if (crop) {
      const st = t.islandPlant.stage;
      const low = crop.name.toLowerCase();
      if (st >= 2) return `Ves ${low} maduro en tu huerto. Tocá ✋ para cosechar.`;
      if (st === 1) return `Ves ${low} joven en tu huerto: todavía crece.`;
      return `Ves un brote de ${low} en tu huerto: recién plantado.`;
    }
  }
  if (t.wall && t.window) return `Ves una ventana en la pared de ${t.wallStyle === 'palisade' ? 'madera' : t.wallStyle === 'dwarf_stone' ? 'piedra enana' : 'piedra'}.`;
  if (t.wall) return `Ves una pared de ${t.wallStyle === 'palisade' ? 'madera' : t.wallStyle === 'dwarf_stone' ? 'piedra enana' : 'piedra'}.`;
  if (t.door) return 'Ves una puerta abierta de tu casa.';
  if (t.floorType === 'pier') return 'Ves el muelle de madera de tu isla sobre el mar.';
  if (t.islandFloor !== null && t.islandFloor !== undefined) return `Estás sobre piso de ${ISLAND_FLOOR_TYPES[t.islandFloor] === 'wood' ? 'madera' : ISLAND_FLOOR_TYPES[t.islandFloor] === 'cobble' ? 'piedra' : 'piedra enana'} de tu casa.`;
  if (t.islandKind === 'sand') return 'Ves la playa de arena de tu isla.';
  return 'Ves el pasto de tu isla: tocá 🔨 para construir.';
}
