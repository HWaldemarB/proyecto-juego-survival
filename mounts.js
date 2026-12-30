import { FAUNA_SPECIES, CAPTURE_COMPASSION, captureChanceInfo } from './fauna.js';
import { ITEMS, getItemCount, removeItem } from './inventory.js';
import {
  islandCorralOf, islandDenOf, islandLagunaOf, ISLAND_CORRAL_CAPACITY, ISLAND_DEN_CAPACITY, ISLAND_LAGUNA_CAPACITY, ISLAND_HABITAT_CAPACITY,
  ISLAND_HATCHLINGS, ISLAND_HATCHLING_STAGE_NAMES, islandHatchlingsIn, islandHatchlingHabitat, islandHatchlingStage, islandRemoveHatchling
} from './island.js';

/* ───────────────────────────────────────────────────────────────────────────
   MONTURAS (v1) — hoja de ruta, sección C
   - Caballo zaino: se compra ensillado en la caballeriza de Puerto Alba.
   - Caballo salvaje y camello: se capturan heridos con un señuelo fabricado
     (lazo de cuero de Curtiembre / cebo de grano de Cocina) y una montura de
     cuero para ensillarlos.
   - La montura activa sale de la caballeriza ("llamar") y camina al lado del
     jugador; con el botón de acción (o la píldora del HUD) se monta/desmonta.
   - Cabalgando se avanza bastante más rápido (multiplicador de cadencia).
   - No se puede cabalgar en cuevas/subterráneos, laberintos, interiores de
     edificios ni en fortalezas cerradas.
   - Corral de pasto (isla, fase 5): las monturas herbívoras se guardan en el
     corral de la isla (`where: 'corral'`) si está armado y tiene lugar; si no,
     vuelven a la caballeriza de Ramón.
   - Criadero (isla, fase 6): las NO herbívoras (araña gigante domada) van a
     `where: 'den'` si el criadero está armado y tiene lugar; si no, a la caballeriza.
   - Laguna artificial (isla, fase 7): las ACUÁTICAS (cuellilargo manso) van a
     `where: 'laguna'` si la laguna está cavada y tiene lugar; si no, a la caballeriza.
   - Crías (fase 6): caen de los animales salvajes, crecen por días de juego en su
     hábitat (corral, criadero o laguna) y de adultas se ensillan con `saddleHatchling`.
   ─────────────────────────────────────────────────────────────────────────── */

export const MOUNT_SPECS = {
  horse: {
    kind: 'horse',
    name: 'Caballo zaino',
    sprite: 'mount_horse',
    speedMult: 0.62,
    price: 120,
    herbivore: true,
    desc: 'Caballo ensillado de la caballeriza de Puerto Alba. Paso firme y confiable (×1.61 de velocidad).'
  },
  wildhorse: {
    kind: 'wildhorse',
    name: 'Caballo salvaje domado',
    sprite: 'mount_wildhorse',
    speedMult: 0.58,
    price: 0,
    herbivore: true,
    desc: 'Caballo salvaje de la pradera, domado con lazo de cuero. Más liviano y rápido que el zaino (×1.72).'
  },
  camel: {
    kind: 'camel',
    name: 'Camello domado',
    sprite: 'mount_camel',
    speedMult: 0.66,
    price: 0,
    herbivore: true,
    desc: 'Camello errante del desierto, domado con cebo de grano. Aguanta el paso largo (×1.52).'
  },
  spider: {
    kind: 'spider',
    name: 'Araña gigante domada',
    sprite: 'mount_spider',
    speedMult: 0.645,
    price: 0,
    herbivore: false,
    fem: true,
    desc: 'Araña gigante de cuevas y bosques oscuros, domada con lazo de cuero. Ágil y silenciosa, un poco menos rápida que el caballo (×1.55). Vive en el criadero.'
  },
  cuellilargo: {
    kind: 'cuellilargo',
    name: 'Cuellilargo manso',
    sprite: 'mount_cuellilargo',
    // Nada en cualquier agua (lagos, mar abierto): ×1.90 mientras nada y ×0.85 en
    // tierra, donde se arrastra más lento que a pie (se arrastra: conviene bajarse).
    speedMult: 0.5263,
    speedMultLand: 1.1765,
    swims: true,
    price: 0,
    herbivore: false,
    aquatic: true,
    fem: false,
    desc: 'Criatura mansa de los lagos profundos: cuello largo, caparazón redondo donde te subís y aletas de remo. Domada con lazo de cuero, nada rápido en lagos y mar abierto (×1.90) y en tierra se arrastra (×0.85). Vive en la laguna.'
  },
  blackwolf: {
    kind: 'blackwolf',
    name: 'Lobo negro',
    sprite: 'mount_blackwolf',
    // El más rápido en tierra (×1.85). No herbívoro: va al criadero.
    // Particularidad: si lo lastiman mientras lo montás, se encabrita, te obliga a
    // bajar y queda agitado unos segundos (no se lo puede volver a montar ya mismo).
    speedMult: 0.5405,
    price: 0,
    herbivore: false,
    spooksWhenHurt: true,
    desc: 'Lobo negro del claro escondido de la taiga, domado con lazo de cuero. El más rápido en tierra (×1.85) y el más arisco: si lo lastiman mientras lo montás, se encabrita y te obliga a bajar. Vive en el criadero.'
  },
  peakbear: {
    kind: 'peakbear',
    name: 'Oso de las Cumbres',
    sprite: 'mount_peakbear',
    // Fuerte en cualquier lado (×1.60) y el mejor de todos en la montaña (×1.80):
    // en Alta Montaña, Estepa Fría y Tundra pisa firme como si nada. No herbívoro:
    // va al criadero. No se encabrita (es de los más duros que hay).
    speedMult: 0.625,
    speedMultMountain: 0.5556,
    price: 0,
    herbivore: false,
    desc: 'Oso gigante del Cubil de las Cumbres, en la Alta Montaña de Pico de Hierro, domado con lazo de cuero. Fuerte en tierra firme (×1.60) y el amo de la montaña: en Alta Montaña, Estepa Fría y Tundra acelera a ×1.80. No se encabrita. Vive en el criadero.'
  },
  mountaingoat: {
    kind: 'mountaingoat',
    name: 'Cabra montesa',
    sprite: 'mount_mountaingoat',
    // Trepadora: sube la roca alta (la que pide Cuerda y Crampones) sin equipo y es
    // la más ágil de la montaña (×1.50 en tierra firme, ×1.90 en Alta Montaña, Estepa
    // Fría y Tundra). No herbívora: va al criadero. La cría sale del Risco de la Cabra.
    speedMult: 0.6667,
    speedMultMountain: 0.5263,
    climbs: true,
    price: 0,
    herbivore: false,
    desc: 'Cabra montesa del Risco de la Cabra, en la roca alta al norte de Forja Alta, domada con lazo de cuero. Trepadora: sube la roca alta sin 🧗 Cuerda y Crampones y en la montaña (Alta Montaña, Estepa Fría, Tundra) acelera a ×1.90 (×1.50 en tierra firme). Vive en el criadero.'
  },
  whitehart: {
    kind: 'whitehart',
    name: 'Ciervo blanco',
    sprite: 'mount_whitehart',
    // El más rápido entre los árboles: ×1.70 en tierra firme y ×1.95 en el bosque
    // (Bosque Estacional, Templado, Húmedo, Selva Tropical, Taiga Boreal). Es
    // herbívoro: la cría y la montura van al corral de pasto de la isla.
    speedMult: 0.5882,
    speedMultForest: 0.5128,
    price: 0,
    herbivore: true,
    desc: 'Ciervo blanco gigante del Claro del Ciervo Blanco, escondido en lo más profundo del bosque de Lórien, domado con lazo de cuero y Néctar Élfico. El más rápido entre los árboles: ×1.70 en tierra firme y ×1.95 en el bosque. Herbívoro: vive en el corral de pasto.'
  }
};

/* Biomas donde el Oso de las Cumbres saca su ventaja de montaña (×1.80). */
const MOUNTAIN_MOUNT_BIOMES = ['Alta Montaña', 'Estepa Fría', 'Tundra'];
export function isMountainMountBiome(biome) {
  return MOUNTAIN_MOUNT_BIOMES.includes(biome);
}
/* ¿Esta montura trepa la roca alta sin Cuerda ni Crampones (la Cabra montesa)? */
export function isClimbMount(m) {
  const spec = m && MOUNT_SPECS[typeof m === 'string' ? m : m.kind];
  return Boolean(spec && spec.climbs);
}
/* ¿Esta montura tiene ventaja en la montaña (el Oso de las Cumbres)? */
export function hasMountainBonus(m) {
  const spec = m && MOUNT_SPECS[typeof m === 'string' ? m : m.kind];
  return Boolean(spec && spec.speedMultMountain);
}

/* Biomas de bosque donde el Ciervo blanco saca su ventaja (×1.95): entre los
   árboles es la montura más rápida de todas. */
const FOREST_MOUNT_BIOMES = ['Bosque Estacional', 'Bosque Templado', 'Bosque Húmedo', 'Selva Tropical', 'Taiga Boreal'];
export function isForestMountBiome(biome) {
  return FOREST_MOUNT_BIOMES.includes(biome);
}
/* Terreno de ventaja de una montura según el bioma: 'mountain', 'forest' o null.
   La montaña manda (el Oso de las Cumbres y la Cabra montesa no tienen ventaja de
   bosque; el Ciervo blanco no tiene ventaja de montaña, así que no se pisan). */
export function mountTerrainOf(biome) {
  if (isMountainMountBiome(biome)) return 'mountain';
  if (isForestMountBiome(biome)) return 'forest';
  return null;
}
/* ¿Esta montura tiene ventaja en el bosque (el Ciervo blanco)? */
export function hasForestBonus(m) {
  const spec = m && MOUNT_SPECS[typeof m === 'string' ? m : m.kind];
  return Boolean(spec && spec.speedMultForest);
}
/* Normaliza el tercer argumento de las funciones de velocidad: acepta el viejo
   booleano `onMountain` o el terreno 'mountain' | 'forest' | null. */
function normalizeMountTerrain(terrain) {
  if (terrain === true || terrain === 'mountain') return 'mountain';
  if (terrain === 'forest') return 'forest';
  return null;
}

/* Cuánto dura el "agitado" del lobo negro después de encabritarse (ms). */
export const BLACKWOLF_SPOOK_MS = 20000;

/* ¿La montura está agitada (no se deja montar por unos segundos)? */
export function isMountSpooked(m, nowMs = Date.now()) {
  const spec = m && MOUNT_SPECS[m.kind];
  return Boolean(spec && spec.spooksWhenHurt && Number.isFinite(m.spookUntil) && m.spookUntil > nowMs);
}

/* Deja la montura agitada por BLACKWOLF_SPOOK_MS a partir de ahora. */
export function spookMount(m, nowMs = Date.now()) {
  if (!m || !MOUNT_SPECS[m.kind]) return 0;
  m.spookUntil = nowMs + BLACKWOLF_SPOOK_MS;
  return BLACKWOLF_SPOOK_MS;
}

/* Segundos que le quedan de agitada (0 si no lo está). */
export function spookSecondsLeft(m, nowMs = Date.now()) {
  if (!isMountSpooked(m, nowMs)) return 0;
  return Math.ceil((m.spookUntil - nowMs) / 1000);
}

/* Mejoras de montura: se instalan en la caballeriza y consumen el ítem fabricado. */
export const MOUNT_UPGRADES = {
  herraduras: { item: 'herraduras', label: 'Herraduras de hierro', speedCut: 0.08, icon: '🧲' },
  manta: { item: 'manta_montar', label: 'Manta de montar', speedCut: 0.04, icon: '🧣' }
};

/* Cuánto acelera cada mejora (texto para el diálogo / registro). */
export function describeMountUpgrades(m) {
  const parts = [];
  for (const key of Object.keys(MOUNT_UPGRADES)) {
    if (m?.upgrades?.[key]) parts.push(`${MOUNT_UPGRADES[key].icon} ${MOUNT_UPGRADES[key].label}`);
  }
  return parts.length ? parts.join(' + ') : 'sin mejoras';
}

export function createMountState() {
  return { owned: [], activeId: null, riding: false, nextId: 1 };
}

/* Normaliza el estado de monturas (guardados viejos no traen el campo). */
export function ensureMountState(state) {
  if (!state.mounts || typeof state.mounts !== 'object') state.mounts = createMountState();
  const ms = state.mounts;
  if (!Array.isArray(ms.owned)) ms.owned = [];
  ms.owned = ms.owned.filter(m => m && MOUNT_SPECS[m.kind]);
  for (const m of ms.owned) {
    if (typeof m.id !== 'string') m.id = `m${ms.nextId++}`;
    if (!m.upgrades || typeof m.upgrades !== 'object') m.upgrades = {};
    if (m.where !== 'stable' && m.where !== 'corral' && m.where !== 'den' && m.where !== 'laguna' && m.where !== 'out' && m.where !== 'ridden') m.where = 'stable';
    if (typeof m.tx !== 'number' || typeof m.ty !== 'number') { m.tx = null; m.ty = null; }
  }
  if (!Number.isFinite(ms.nextId)) ms.nextId = ms.owned.length + 1;
  // Solo puede haber UNA montura fuera: la activa. Cualquier otra que haya quedado
  // 'out'/'ridden' (por compras, capturas o guardados viejos) vuelve a la caballeriza,
  // así no queda una montura vieja dibujada en el mapa. Las que están en el corral
  // ('corral') son guardadas, no activas: se quedan pastando.
  for (const m of ms.owned) {
    if (m.id !== ms.activeId && (m.where === 'out' || m.where === 'ridden')) {
      m.where = 'stable';
      m.tx = null;
      m.ty = null;
    }
  }
  const active = ms.owned.find(m => m.id === ms.activeId);
  if (!active || active.where === 'stable' || active.where === 'corral' || active.where === 'den' || active.where === 'laguna') {
    ms.activeId = null;
    ms.riding = false;
  } else if (active.where === 'ridden' && !ms.riding) {
    active.where = 'out';
  }
  if (ms.riding && !active) ms.riding = false;
  return ms;
}
/* ---------- Hábitats de montura en la isla: corral, criadero y laguna ---------- */
/** ¿La montura es herbívora? (caballo zaino, caballo salvaje, camello: van al corral de pasto) */
export function isHerbivoreMount(m) {
  const spec = m && MOUNT_SPECS[m.kind];
  return Boolean(spec && spec.herbivore);
}
/** ¿La montura es acuática? (cuellilargo manso: va a la laguna artificial) */
export function isAquaticMount(m) {
  const spec = m && MOUNT_SPECS[m.kind];
  return Boolean(spec && spec.aquatic);
}
/** ¿La montura puede nadar en cualquier agua? (cuellilargo manso: lagos y mar abierto) */
export function isSwimMount(m) {
  const spec = m && MOUNT_SPECS[typeof m === 'string' ? m : m.kind];
  return Boolean(spec && spec.swims);
}
/** Hábitat de una montura: 'laguna' (acuática), 'corral' (herbívora) o 'den' (el resto). */
export function mountHabitatOf(m) {
  const spec = m && MOUNT_SPECS[typeof m === 'string' ? m : m.kind];
  if (!spec) return 'den';
  return spec.aquatic ? 'laguna' : spec.herbivore ? 'corral' : 'den';
}
/** Monturas guardadas pastando en el corral de la isla. */
export function getCorralMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'corral');
}
/** Monturas guardadas en el criadero de la isla (no herbívoras: araña gigante). */
export function getDenMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'den');
}
/** Monturas guardadas en la laguna artificial (acuáticas: cuellilargo manso). */
export function getLagunaMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'laguna');
}
/** Monturas que se pueden llamar con el silbido: caballeriza + corral + criadero + laguna. */
export function getCallableMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'stable' || m.where === 'corral' || m.where === 'den' || m.where === 'laguna');
}
/**
 * ¿A dónde va una montura que se guarda? Devuelve { dest: 'corral'|'den'|'laguna'|'stable', reason }.
 * Herbívoras → corral de pasto; no herbívoras → criadero; acuáticas → laguna artificial.
 * `reason`: '' (va a su hábitat), 'no-corral' / 'no-den' / 'no-laguna' (falta el hábitat en la isla),
 * 'full' / 'full-den' / 'full-laguna' (hábitat lleno: monturas + crías), 'no-herbivore' (compatibilidad).
 */
export function getMountStoreDest(state, m) {
  ensureMountState(state);
  const dest = mountHabitatOf(m);
  const hab = dest === 'corral' ? islandCorralOf(state.island) : dest === 'laguna' ? islandLagunaOf(state.island) : islandDenOf(state.island);
  const cap = dest === 'corral' ? ISLAND_CORRAL_CAPACITY : dest === 'laguna' ? ISLAND_LAGUNA_CAPACITY : ISLAND_DEN_CAPACITY;
  if (!hab) return { dest: 'stable', reason: dest === 'corral' ? 'no-corral' : dest === 'laguna' ? 'no-laguna' : 'no-den' };
  const inHab = state.mounts.owned.filter(o => o.where === dest && (!m || o.id !== m.id)).length;
  const hatch = islandHatchlingsIn(state.island, dest).length;
  if (inHab + hatch >= cap) return { dest: 'stable', reason: dest === 'corral' ? 'full' : dest === 'laguna' ? 'full-laguna' : 'full-den' };
  return { dest, reason: '' };
}
/** Guardados viejos o hábitat demolido: lo que no tiene lugar vuelve a la caballeriza. */
export function normalizeHabitatMounts(state) {
  if (!state) return 0;
  ensureMountState(state);
  const corral = islandCorralOf(state.island);
  const den = islandDenOf(state.island);
  const laguna = islandLagunaOf(state.island);
  let moved = 0;
  let nC = 0, nD = 0, nL = 0;
  for (const m of state.mounts.owned) {
    if (m.where === 'corral') {
      if (!isHerbivoreMount(m) || !corral || nC >= ISLAND_CORRAL_CAPACITY) { m.where = 'stable'; moved++; } else nC++;
    } else if (m.where === 'den') {
      if (mountHabitatOf(m) !== 'den' || !den || nD >= ISLAND_DEN_CAPACITY) { m.where = 'stable'; moved++; } else nD++;
    } else if (m.where === 'laguna') {
      if (mountHabitatOf(m) !== 'laguna' || !laguna || nL >= ISLAND_LAGUNA_CAPACITY) { m.where = 'stable'; moved++; } else nL++;
    }
  }
  return moved;
}
/* Alias con el nombre viejo (lo usa main.js al cargar la partida). */
export const normalizeCorralMounts = normalizeHabitatMounts;
/** Al demoler el corral: todas las monturas guardadas ahí vuelven a la caballeriza. */
export function sendCorralMountsToStable(state) {
  if (!state) return { moved: 0, names: [] };
  ensureMountState(state);
  const names = [];
  for (const m of state.mounts.owned) {
    if (m.where === 'corral') { m.where = 'stable'; names.push(m.name); }
  }
  return { moved: names.length, names };
}
/** Al demoler el criadero: todas las monturas guardadas ahí vuelven a la caballeriza. */
export function sendDenMountsToStable(state) {
  if (!state) return { moved: 0, names: [] };
  ensureMountState(state);
  const names = [];
  for (const m of state.mounts.owned) {
    if (m.where === 'den') { m.where = 'stable'; names.push(m.name); }
  }
  return { moved: names.length, names };
}
/** Al demoler la laguna: las monturas acuáticas guardadas ahí vuelven a la caballeriza. */
export function sendLagunaMountsToStable(state) {
  if (!state) return { moved: 0, names: [] };
  ensureMountState(state);
  const names = [];
  for (const m of state.mounts.owned) {
    if (m.where === 'laguna') { m.where = 'stable'; names.push(m.name); }
  }
  return { moved: names.length, names };
}

/* Guarda la montura que está afuera (y desmonta si estaba montada). Va al corral de
   pasto si es herbívora y hay lugar; si no, a la caballeriza. Devuelve la montura o null. */
export function parkActiveMount(state) {
  ensureMountState(state);
  const cur = getActiveMount(state);
  if (!cur) return null;
  const { dest } = getMountStoreDest(state, cur);
  state.mounts.riding = false;
  cur.where = dest;
  cur.tx = null;
  cur.ty = null;
  state.mounts.activeId = null;
  return cur;
}

export function getMountById(state, id) {
  ensureMountState(state);
  return state.mounts.owned.find(m => m.id === id) || null;
}

/* Montura que está fuera de la caballeriza (al lado del jugador o montada). */
export function getActiveMount(state) {
  ensureMountState(state);
  return state.mounts.owned.find(m => m.id === state.mounts.activeId && m.where !== 'stable') || null;
}

export function getStoredMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'stable');
}

export function isRidingMount(state) {
  ensureMountState(state);
  return Boolean(state.mounts.riding && getActiveMount(state));
}

/* Factor de velocidad (×) de una montura concreta: 1 / cadencia, con sus mejoras.
   `onWater`: true si el jugador está sobre agua abierta (solo el cuellilargo puede):
   ahí nada a ×1.90; en tierra se arrastra a ×0.85 (más lento que a pie). */
export function getMountFactorFor(m, onWater = false, onMountain = false) {
  const spec = MOUNT_SPECS[m.kind];
  if (!spec) return 1;
  const terrain = normalizeMountTerrain(onMountain);
  let mult = (spec.swims && !onWater && spec.speedMultLand) ? spec.speedMultLand : spec.speedMult;
  if (spec.speedMultMountain && terrain === 'mountain' && !onWater) mult = spec.speedMultMountain;
  if (spec.speedMultForest && terrain === 'forest' && !onWater) mult = spec.speedMultForest;
  for (const key of Object.keys(MOUNT_UPGRADES)) {
    if (m.upgrades && m.upgrades[key]) mult *= 1 - MOUNT_UPGRADES[key].speedCut;
  }
  return mult > 0 ? 1 / mult : 1;
}

/* Factor de cadencia de paso mientras se cabalga (1 = a pie). */
export function getMountSpeedMult(state, onWater = false, onMountain = false) {
  if (!isRidingMount(state)) return 1;
  const m = getActiveMount(state);
  return m ? 1 / getMountFactorFor(m, onWater, onMountain) : 1;
}

/* Velocidad relativa que se muestra en el HUD (×1.61, ×1.72, ×1.90 nadando, ×0.85 en tierra...). */
export function getMountSpeedFactor(state, onWater = false, onMountain = false) {
  const mult = getMountSpeedMult(state, onWater, onMountain);
  return mult > 0 ? 1 / mult : 1;
}

/* Texto corto de velocidad para la tarjeta del modal 🐎 Monturas. Las que nadan
   muestran las dos velocidades: en el agua y en tierra. */
export function describeMountSpeed(m, onMountain = false) {
  const spec = MOUNT_SPECS[m && m.kind];
  const terrain = normalizeMountTerrain(onMountain);
  if (spec && spec.swims) {
    return `×${getMountFactorFor(m, true).toFixed(2)} en el agua · ×${getMountFactorFor(m, false).toFixed(2)} en tierra`;
  }
  if (spec && spec.climbs) {
    const now = getMountFactorFor(m, false, terrain || 'mountain').toFixed(2);
    return `×${getMountFactorFor(m, false, false).toFixed(2)} en tierra firme · ×${getMountFactorFor(m, false, true).toFixed(2)} en la montaña (ahora ×${now}) · trepa la roca alta sin Cuerda ni Crampones`;
  }
  if (spec && spec.speedMultMountain) {
    const now = getMountFactorFor(m, false, terrain || 'mountain').toFixed(2);
    return `×${getMountFactorFor(m, false, false).toFixed(2)} en tierra firme · ×${getMountFactorFor(m, false, true).toFixed(2)} en la montaña (ahora ×${now})`;
  }
  if (spec && spec.speedMultForest) {
    const now = getMountFactorFor(m, false, terrain || 'forest').toFixed(2);
    return `×${getMountFactorFor(m, false, false).toFixed(2)} en tierra firme · ×${getMountFactorFor(m, false, 'forest').toFixed(2)} en el bosque (ahora ×${now})`;
  }
  return `×${getMountFactorFor(m, false).toFixed(2)}`;
}

/* ¿Se puede cabalgar acá? Devuelve { ok, reason }. */
export function canRideHere(state, layout = null) {
  const p = state.player;
  if (!p) return { ok: false, reason: 'Sin jugador' };
  if ((p.subFloor || 0) !== 0 || layout?.isUnderground) {
    return { ok: false, reason: 'En cuevas y subterráneos no se puede cabalgar' };
  }
  if (layout) {
    if (layout.townType === 'labyrinth') return { ok: false, reason: 'En el laberinto no se puede cabalgar' };
    if (layout.townType === 'orcs') return { ok: false, reason: 'En la fortaleza orca no se puede cabalgar' };
    const t = layout.tiles?.get(`${p.x},${p.y}`);
    if (t) {
      if (t.buildingId) return { ok: false, reason: 'Dentro de un edificio no se puede cabalgar' };
      if (t.wall || t.door) return { ok: false, reason: 'No hay lugar para cabalgar acá' };
    }
  }
  return { ok: true, reason: '' };
}

/* Tile libre al lado del jugador para que aparezca la montura llamada. */
export function findMountSpotNear(state, layout = null) {
  const px = state.player.x;
  const py = state.player.y;
  const offsets = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1], [0, 0]];
  const free = (tx, ty) => {
    if (layout) {
      const t = layout.tiles?.get(`${tx},${ty}`);
      if (t) {
        if (!t.walkable || t.npc || t.prop === 'ship_bow' || t.buildingId) return false;
        return true;
      }
    }
    return true;
  };
  for (const [dx, dy] of offsets) {
    if (free(px + dx, py + dy)) return { tx: px + dx, ty: py + dy };
  }
  return { tx: px, ty: py };
}

function newMount(kind, extra = {}) {
  const spec = MOUNT_SPECS[kind];
  return {
    id: null,
    kind,
    name: spec.name,
    where: 'stable',
    tx: null,
    ty: null,
    upgrades: { herraduras: false, manta: false },
    ...extra
  };
}

/* Compra del caballo zaino en la caballeriza. Devuelve { ok, msg, mount }. */
export function buyStableHorse(state, layout = null) {
  ensureMountState(state);
  const spec = MOUNT_SPECS.horse;
  if (state.inventory.gold < spec.price) {
    return { ok: false, msg: `Necesitás ${spec.price} 💰 para comprar el caballo zaino.` };
  }
  state.inventory.gold -= spec.price;
  parkActiveMount(state);
  const spot = findMountSpotNear(state, layout);
  const m = newMount('horse', { where: 'out', tx: spot.tx, ty: spot.ty });
  m.id = `m${state.mounts.nextId++}`;
  m.name = state.mounts.owned.some(o => o.kind === 'horse') ? `Caballo zaino ${state.mounts.nextId - 1}` : 'Caballo zaino';
  state.mounts.owned.push(m);
  state.mounts.activeId = m.id;
  state.mounts.riding = false;
  return { ok: true, msg: `Compraste el ${m.name} por ${spec.price} 💰. Quedó ensillado al lado tuyo: tocá «🐎 Montar a ${m.name} ahora» acá abajo, o la píldora 🐎 de arriba, para subirte.`, mount: m };
}

/* Guarda la montura activa: al corral de pasto de la isla si corresponde, o a la caballeriza. */
export function storeActiveMount(state) {
  ensureMountState(state);
  const cur = getActiveMount(state);
  if (!cur) return { ok: false, msg: 'No tenés ninguna montura afuera.' };
  const { dest, reason } = getMountStoreDest(state, cur);
  parkActiveMount(state);
  if (dest === 'corral') {
    return { ok: true, dest, msg: `Silbás y ${cur.name} va a tu corral de pasto en la isla: se queda pastando con los tuyos.` };
  }
  if (dest === 'den') {
    return { ok: true, dest, msg: `Silbás y ${cur.name} va a tu criadero en la isla: se queda en su rincón, entre redes y huesos.` };
  }
  if (dest === 'laguna') {
    return { ok: true, dest, msg: `Silbás y ${cur.name} va a tu laguna en la isla: se queda nadando en el agua mansa, junto a los juncos.` };
  }
  if (reason === 'full') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: tu corral de pasto ya tiene ${ISLAND_CORRAL_CAPACITY} lugares ocupados (monturas y crías).` };
  }
  if (reason === 'full-den') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: tu criadero ya tiene ${ISLAND_DEN_CAPACITY} lugares ocupados (monturas y crías).` };
  }
  if (reason === 'full-laguna') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: tu laguna ya tiene ${ISLAND_LAGUNA_CAPACITY} lugares ocupados (monturas y crías).` };
  }
  if (reason === 'no-laguna') {
    return { ok: true, dest, reason, msg: `Necesitás una laguna en tu isla para guardar a ${cur.name} ahí (🔨 → 💧 Laguna): es una montura acuática. Por ahora vuelve a la caballeriza de Ramón.` };
  }
  if (reason === 'no-den') {
    return { ok: true, dest, reason, msg: `Necesitás un criadero en tu isla para guardar a ${cur.name} ahí (🔨 → 🕸️ Criadero): no es herbívora. Por ahora vuelve a la caballeriza de Ramón.` };
  }
  if (reason === 'no-herbivore' || reason === 'no-corral-no-herb') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: no es herbívora y necesita un criadero en tu isla.` };
  }
  if (reason === 'no-corral') {
    return { ok: true, dest, reason, msg: `Necesitás un corral en tu isla para guardar a ${cur.name} ahí (🔨 → 🐴 Corral). Por ahora vuelve a la caballeriza de Ramón.` };
  }
  return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón. Podés llamarlo cuando lo necesites.` };
}

/* Llama a una montura guardada: sale al lado del jugador. Si había otra afuera
   (o montada), primero se guarda esa y después viene la elegida: cambiar de montura
   es un solo toque. Devuelve { ok, msg, mount, prev }. */
export function callMount(state, id = null, layout = null) {
  ensureMountState(state);
  const stored = getCallableMounts(state);
  const m = id ? stored.find(o => o.id === id) : stored[0];
  if (!m) return { ok: false, msg: 'No hay monturas guardadas en la caballeriza, tu corral, tu criadero ni tu laguna.' };
  const cur = getActiveMount(state);
  if (cur && cur.id === m.id) return { ok: false, msg: `${m.name} ya está afuera, a tu lado.` };
  const fromCorral = m.where === 'corral';
  const fromDen = m.where === 'den';
  const fromLaguna = m.where === 'laguna';
  let prev = null, prevDest = null;
  if (cur) {
    prevDest = getMountStoreDest(state, cur).dest;
    prev = parkActiveMount(state);
  }
  const spot = findMountSpotNear(state, layout);
  m.where = 'out';
  m.tx = spot.tx;
  m.ty = spot.ty;
  state.mounts.activeId = m.id;
  state.mounts.riding = false;
  const hint = `Tocá la píldora 🐎 de arriba (o 🐎 Monturas) para subirte.`;
  const fromTxt = fromCorral ? 'sale de tu corral en la isla y viene al galope' : fromDen ? 'sale de tu criadero en la isla y se acerca' : fromLaguna ? 'sale de tu laguna en la isla y llega deslizándose' : 'viene al galope';
  if (prev) {
    const prevTxt = prevDest === 'corral' ? 'vuelve a tu corral de pasto' : prevDest === 'den' ? 'vuelve a tu criadero' : prevDest === 'laguna' ? 'vuelve a tu laguna' : 'vuelve a la caballeriza';
    return { ok: true, msg: `Silbás: ${prev.name} ${prevTxt} y ${m.name} ${fromTxt} hasta tu lado. ${hint}`, mount: m, prev };
  }
  return { ok: true, msg: `Silbás y ${m.name} ${fromTxt} hasta tu lado. ${hint}`, mount: m, prev: null };
}

/* Registra una criatura capturada como montura nueva, ya ensillada. */
export function addCapturedMount(state, kind, tx, ty, name = null) {
  ensureMountState(state);
  const spec = MOUNT_SPECS[kind];
  if (!spec) return { ok: false, msg: 'Esa criatura no se puede domar.' };
  parkActiveMount(state);
  const m = newMount(kind, { where: 'out', tx, ty });
  m.id = `m${state.mounts.nextId++}`;
  const sameKind = state.mounts.owned.filter(o => o.kind === kind).length;
  m.name = name || (sameKind > 0 ? `${spec.name} ${sameKind + 1}` : spec.name);
  state.mounts.owned.push(m);
  state.mounts.activeId = m.id;
  state.mounts.riding = false;
  return { ok: true, msg: `¡Domada! ${m.name} quedó ${spec.fem ? 'ensillada' : 'ensillado'} a tu lado.`, mount: m };
}

/* Ensilla una cría adulta de un hábitat (corral o criadero) y la convierte en montura.
   La montura nueva queda guardada en ese mismo hábitat: se la llama con el silbido. */
export function saddleHatchling(state, id) {
  if (!state || !state.island) return { ok: false, msg: 'No tenés isla.' };
  ensureMountState(state);
  const list = Array.isArray(state.island.hatchlings) ? state.island.hatchlings : [];
  const h = list.find(o => o && o.id === id);
  const def = h && ISLAND_HATCHLINGS[h.k];
  if (!def) return { ok: false, msg: 'Esa cría ya no está en el hábitat.' };
  const st = islandHatchlingStage(h, state.totalMinutes);
  if (st.stage < 2) {
    const dias = Math.ceil(st.daysLeft);
    const falta = dias >= 1 ? `${dias} día${dias === 1 ? '' : 's'} de juego` : 'unas horas de juego';
    return { ok: false, msg: `La ${def.name.toLowerCase()} todavía es ${ISLAND_HATCHLING_STAGE_NAMES[st.stage]}: le faltan ${falta} para ser adulta.` };
  }
  const spec = MOUNT_SPECS[def.mount];
  if (!spec) return { ok: false, msg: 'Esa cría no llega a montura.' };
  let where = islandHatchlingHabitat(h.k);
  // Si el hábitat ya no está en la isla (por ejemplo, se demolió después), la adulta
  // arranca en la caballeriza de Ramón en vez de quedar en un lugar que no existe.
  const habOk = where === 'corral' ? !!islandCorralOf(state.island) : where === 'laguna' ? !!islandLagunaOf(state.island) : !!islandDenOf(state.island);
  if (!habOk) where = 'stable';
  islandRemoveHatchling(state.island, id);
  const m = newMount(def.mount, { where, tx: null, ty: null });
  m.id = `m${state.mounts.nextId++}`;
  const sameKind = state.mounts.owned.filter(o => o.kind === def.mount).length;
  m.name = sameKind > 0 ? `${spec.name} ${sameKind + 1}` : spec.name;
  state.mounts.owned.push(m);
  const lugar = where === 'corral' ? 'en tu corral de pasto' : where === 'laguna' ? 'en tu laguna' : where === 'den' ? 'en tu criadero' : 'en la caballeriza de Ramón';
  return { ok: true, mount: m, msg: `🎉 ¡La ${def.name.toLowerCase()} ya es adulta! La ensillaste: ${m.name} te espera ${lugar}. Tocá «Llamar» para que venga a tu lado.` };
}

/* ¿Se puede usar el señuelo en este bicho? */
export function getCaptureDef(speciesKey) {
  const sp = FAUNA_SPECIES[speciesKey];
  return sp && sp.capturable ? sp.capturable : null;
}

/* Chance de captura: base + bonus por lo herido que esté + compasión por intentos
   fallidos previos sobre la misma criatura (tope 95 %). El desglose vive en fauna.js. */
export function captureChance(animal, def) {
  return captureChanceInfo(animal, def).chance;
}

/* Texto del desglose: «65% (base 40% + 15% por herida + 10% por intentos previos)». */
export function describeCaptureChance(info) {
  if (!info || !info.pct) return '0%';
  const parts = [`base ${info.basePct}%`, `${info.hpPct}% por herida`];
  if (info.nectarOffered > 0) parts.push(`${info.nectarPct}% por néctar`);
  if (info.fails > 0) parts.push(`${info.compPct}% por intentos previos`);
  const s = `${info.pct}% (${parts.join(' + ')}${info.capped ? ' · tope 95%' : ''})`;
  return info.fails > 0 ? `${s} · ${info.fails} fallo${info.fails === 1 ? '' : 's'} previo${info.fails === 1 ? '' : 's'}` : s;
}

/* Ofrecer Néctar Élfico: cada néctar que le das a la criatura arisca (el Ciervo
   blanco) le gana un poco de confianza y suma +10 % a la chance de captura, hasta
   el tope del bicho (5 néctares = +50 %). No gasta señuelos ni monturas. */
export function offerNectar(state, animal, def) {
  if (!animal || !def || !def.nectar) return { ok: false, msg: 'Esta criatura no acepta néctar.' };
  const nectarId = def.nectar;
  const nectarDef = ITEMS[nectarId];
  const nectarName = nectarDef ? nectarDef.name : nectarId;
  const offered = Math.max(0, Math.floor(animal.nectarOffered || 0));
  const max = Math.max(1, Math.floor(def.nectarMax || 0));
  if (offered >= max) {
    return { ok: false, msg: `🍯 ${faunaCaptureName(animal)} ya está saciado: no quiere más ${nectarName} (${offered}/${max}).` };
  }
  if (getItemCount(state.inventory.bag, nectarId) <= 0) {
    return { ok: false, msg: `No tenés ${nectarName} en la mochila. Se compra en Lórien.` };
  }
  removeItem(state.inventory.bag, nectarId, 1);
  animal.nectarOffered = offered + 1;
  const info = captureChanceInfo(animal, def);
  const bonus = Math.round((def.nectarBonus || 0) * 100);
  return {
    ok: true, info, offered: animal.nectarOffered, max,
    msg: `🍯 Le ofreciste ${nectarName} a ${faunaCaptureName(animal)}: se acerca confiado y come de tu mano (+${bonus}% de captura, ${animal.nectarOffered}/${max}; ahora ${describeCaptureChance(info)}).`
  };
}
function faunaCaptureName(animal) {
  const sp = animal && FAUNA_SPECIES[animal.species];
  return (animal && animal.name) || (sp && sp.name) || 'la criatura';
}

/* Intenta capturar: consume el señuelo siempre y la montura de cuero si sale bien. */
export function attemptCapture(state, animal, def, roll = Math.random()) {
  if (!animal || !def) return { ok: false, msg: 'No es una criatura montable.' };
  const lureId = def.lure;
  const mountItem = def.mountItem;
  const lureDef = ITEMS[lureId];
  if (getItemCount(state.inventory.bag, lureId) <= 0) {
    return { ok: false, msg: `Necesitás ${lureDef ? lureDef.name : lureId} para intentar la captura.` };
  }
  if (mountItem && getItemCount(state.inventory.bag, mountItem) <= 0) {
    const md = ITEMS[mountItem];
    return { ok: false, msg: `Necesitás ${md ? md.name : mountItem} para ensillar a la criatura si se deja domar.` };
  }
  const info = captureChanceInfo(animal, def);
  const chance = info.chance;
  removeItem(state.inventory.bag, lureId, 1);
  if (roll < chance) {
    if (mountItem) removeItem(state.inventory.bag, mountItem, 1);
    const res = addCapturedMount(state, def.mount, state.player.x, state.player.y);
    return { ok: true, captured: true, chance, info, pct: info.pct, mount: res.mount, msg: `🪢 ${lureDef.name} hizo efecto — ${describeCaptureChance(info)}: ${res.msg}` };
  }
  // Falló: la compasión sube para el próximo intento sobre esta misma criatura.
  animal.captureFails = (animal.captureFails || 0) + 1;
  const next = captureChanceInfo(animal, def);
  const compPct = Math.round((def.compassion != null ? def.compassion : CAPTURE_COMPASSION) * 100);
  return {
    ok: false, captured: false, chance, info, pct: info.pct, fails: animal.captureFails, nextChance: next.chance, nextInfo: next,
    msg: `El ${lureDef.name} se rompió/esquivó — ${describeCaptureChance(info)}. La criatura huye, pero con cada fallo se deja domar un poco más: el próximo intento sobre ella suma +${compPct}% (${animal.captureFails} fallo${animal.captureFails === 1 ? '' : 's'}; ahora ${next.pct}%).`
  };
}

/* Instala una mejora en la montura activa. */
export function applyMountUpgrade(state, upgradeKey) {
  ensureMountState(state);
  const up = MOUNT_UPGRADES[upgradeKey];
  if (!up) return { ok: false, msg: 'Mejora desconocida.' };
  const m = getActiveMount(state);
  if (!m) return { ok: false, msg: 'Llamá primero a tu montura para herrarla o ponerle la manta.' };
  if (m.upgrades[upgradeKey]) return { ok: false, msg: `${m.name} ya tiene ${up.label}.` };
  if (getItemCount(state.inventory.bag, up.item) <= 0) return { ok: false, msg: `Necesitás ${up.label} en la mochila.` };
  removeItem(state.inventory.bag, up.item, 1);
  m.upgrades[upgradeKey] = true;
  const pct = Math.round(up.speedCut * 100);
  return { ok: true, msg: `Le instalaste ${up.label} a ${m.name}: +${pct}% de velocidad al cabalgar.` };
}

/* Texto de la píldora del HUD / estado de la montura. */
/* Al viajar (barco, caravana, templo) o al caer en combate, la montura no te sigue:
   se queda en la caballeriza y la llamás cuando la necesitás. */
export function stableMountOnTravel(state) {
  if (!state || !state.mounts) return null;
  ensureMountState(state);
  state.mounts.riding = false;
  const active = getActiveMount(state);
  if (!active) return null;
  const { dest } = getMountStoreDest(state, active);
  active.where = dest;
  active.tx = null;
  active.ty = null;
  state.mounts.activeId = null;
  return active;
}
export function mountStatusText(state, onWater = false, onMountain = false) {
  ensureMountState(state);
  const active = getActiveMount(state);
  const terrain = normalizeMountTerrain(onMountain);
  const onMountainNow = terrain === 'mountain';
  if (!active) {
    const stored = getCallableMounts(state);
    if (stored.length) {
      const m = stored[0];
      if (m.where === 'corral') return { state: 'stored', mount: m, text: `🏝️ ${m.name} en tu corral · tocá para llamar` };
      if (m.where === 'den') return { state: 'stored', mount: m, text: `🕸️ ${m.name} en tu criadero · tocá para llamar` };
      if (m.where === 'laguna') return { state: 'stored', mount: m, text: `💧 ${m.name} en tu laguna · tocá para llamar` };
      return { state: 'stored', mount: m, text: `🏠 ${m.name} en caballeriza · tocá para llamar` };
    }
    return null;
  }
  if (state.mounts.riding) {
    const f = getMountSpeedFactor(state, onWater, onMountain);
    const mSpec = MOUNT_SPECS[active.kind];
    if (isMountSpooked(active)) {
      const s = spookSecondsLeft(active);
      return { state: 'riding', mount: active, text: `🐺 ${active.name} · agitado ${s} s · tocá para desmontar`, spooked: true };
    }
    if (isSwimMount(active)) {
      if (onWater) return { state: 'riding', mount: active, text: `🐉 ${active.name} · 🌊 Nadando ×${f.toFixed(2)}`, onWater: true };
      return { state: 'riding', mount: active, text: `🐉 ${active.name} · En tierra ×${f.toFixed(2)} · tocá para desmontar`, onWater: false };
    }
    if (mSpec && mSpec.climbs) {
      if (onMountainNow) return { state: 'riding', mount: active, text: `🐐 ${active.name} · ⛰️ Vel. ×${f.toFixed(2)} en la montaña · tocá para desmontar`, climbs: true };
      return { state: 'riding', mount: active, text: `🐐 ${active.name} · Vel. ×${f.toFixed(2)} · tocá para desmontar`, climbs: true };
    }
    if (mSpec && mSpec.speedMultMountain && onMountainNow) {
      return { state: 'riding', mount: active, text: `🐻 ${active.name} · ⛰️ Vel. ×${f.toFixed(2)} en la montaña · tocá para desmontar` };
    }
    if (mSpec && mSpec.speedMultForest) {
      if (terrain === 'forest') return { state: 'riding', mount: active, text: `🦌 ${active.name} · 🌲 Vel. ×${f.toFixed(2)} en el bosque · tocá para desmontar`, forest: true };
      return { state: 'riding', mount: active, text: `🦌 ${active.name} · Vel. ×${f.toFixed(2)} en tierra firme · tocá para desmontar`, forest: false };
    }
    return { state: 'riding', mount: active, text: `🐎 ${active.name} · Vel. ×${f.toFixed(2)} · tocá para desmontar` };
  }
  if (isMountSpooked(active)) {
    const s = spookSecondsLeft(active);
    return { state: 'out', mount: active, spooked: true, text: `🐺 ${active.name} agitado · esperá ${s} s para montarlo` };
  }
  if (isClimbMount(active)) {
    return { state: 'out', mount: active, text: `🐐 ${active.name} cerca · tocá para montar` };
  }
  if (hasForestBonus(active)) {
    return { state: 'out', mount: active, text: `🦌 ${active.name} cerca · tocá para montar` };
  }
  return { state: 'out', mount: active, text: `🐎 ${active.name} cerca · tocá para montar` };
}
