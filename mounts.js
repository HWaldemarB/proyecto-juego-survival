import { FAUNA_SPECIES } from './fauna.js';
import { ITEMS, getItemCount, removeItem } from './inventory.js';
import { islandCorralOf, ISLAND_CORRAL_CAPACITY } from './island.js';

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
     vuelven a la caballeriza de Ramón. Las no herbívoras (a futuro, la araña
     gigante) van a pedir un criadero: por ahora quedan en la caballeriza.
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
  }
};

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
    if (m.where !== 'stable' && m.where !== 'corral' && m.where !== 'out' && m.where !== 'ridden') m.where = 'stable';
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
  if (!active || active.where === 'stable' || active.where === 'corral') {
    ms.activeId = null;
    ms.riding = false;
  } else if (active.where === 'ridden' && !ms.riding) {
    active.where = 'out';
  }
  if (ms.riding && !active) ms.riding = false;
  return ms;
}
/* ---------- Corral de pasto (isla, fase 5) ---------- */
/** ¿La montura es herbívora? (caballo zaino, caballo salvaje, camello: van al corral de pasto) */
export function isHerbivoreMount(m) {
  const spec = m && MOUNT_SPECS[m.kind];
  return Boolean(spec && spec.herbivore);
}
/** Monturas guardadas pastando en el corral de la isla. */
export function getCorralMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'corral');
}
/** Monturas que se pueden llamar con el silbido: caballeriza + corral. */
export function getCallableMounts(state) {
  ensureMountState(state);
  return state.mounts.owned.filter(m => m.where === 'stable' || m.where === 'corral');
}
/**
 * ¿A dónde va una montura que se guarda? Devuelve { dest: 'corral'|'stable', reason }.
 * `reason`: '' (va al corral), 'no-corral' (no hay corral en la isla), 'full' (corral lleno),
 * 'no-herbivore' (necesita criadero: por ahora va a la caballeriza).
 */
export function getMountStoreDest(state, m) {
  ensureMountState(state);
  const herb = isHerbivoreMount(m);
  const corral = islandCorralOf(state.island);
  if (!herb) return { dest: 'stable', reason: corral ? 'no-herbivore' : 'no-corral-no-herb' };
  if (!corral) return { dest: 'stable', reason: 'no-corral' };
  const inCorral = state.mounts.owned.filter(o => o.where === 'corral' && (!m || o.id !== m.id)).length;
  if (inCorral >= ISLAND_CORRAL_CAPACITY) return { dest: 'stable', reason: 'full' };
  return { dest: 'corral', reason: '' };
}
/** Guardados viejos o corral demolido: las monturas en el corral vuelven a la caballeriza. */
export function normalizeCorralMounts(state) {
  if (!state) return 0;
  ensureMountState(state);
  const corral = islandCorralOf(state.island);
  let moved = 0;
  let n = 0;
  for (const m of state.mounts.owned) {
    if (m.where !== 'corral') continue;
    if (!corral || !isHerbivoreMount(m) || n >= ISLAND_CORRAL_CAPACITY) {
      m.where = 'stable';
      moved++;
    } else {
      n++;
    }
  }
  return moved;
}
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

/* Factor de cadencia de paso mientras se cabalga (1 = a pie). */
/* Factor de velocidad (×) de una montura concreta: 1 / cadencia, con sus mejoras. */
export function getMountFactorFor(m) {
  const spec = MOUNT_SPECS[m.kind];
  if (!spec) return 1;
  let mult = spec.speedMult;
  for (const key of Object.keys(MOUNT_UPGRADES)) {
    if (m.upgrades && m.upgrades[key]) mult *= 1 - MOUNT_UPGRADES[key].speedCut;
  }
  return mult > 0 ? 1 / mult : 1;
}

/* Factor de cadencia de paso mientras se cabalga (1 = a pie). */
export function getMountSpeedMult(state) {
  if (!isRidingMount(state)) return 1;
  const m = getActiveMount(state);
  return m ? 1 / getMountFactorFor(m) : 1;
}

/* Velocidad relativa que se muestra en el HUD (×1.61, ×1.72...). */
export function getMountSpeedFactor(state) {
  const mult = getMountSpeedMult(state);
  if (mult >= 1) return 1;
  return 1 / mult;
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
  if (reason === 'full') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: tu corral de pasto ya tiene ${ISLAND_CORRAL_CAPACITY} monturas.` };
  }
  if (reason === 'no-herbivore' || reason === 'no-corral-no-herb') {
    return { ok: true, dest, reason, msg: `Silbás y ${cur.name} vuelve a la caballeriza de Ramón: no es herbívora y va a necesitar un criadero (próximamente).` };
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
  if (!m) return { ok: false, msg: 'No hay monturas guardadas en la caballeriza ni en tu corral.' };
  const cur = getActiveMount(state);
  if (cur && cur.id === m.id) return { ok: false, msg: `${m.name} ya está afuera, a tu lado.` };
  const fromCorral = m.where === 'corral';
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
  const fromTxt = fromCorral ? 'sale de tu corral en la isla y viene al galope' : 'viene al galope';
  if (prev) {
    const prevTxt = prevDest === 'corral' ? 'vuelve a tu corral de pasto' : 'vuelve a la caballeriza';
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
  return { ok: true, msg: `¡Domada! ${m.name} quedó ensillado a tu lado.`, mount: m };
}

/* ¿Se puede usar el señuelo en este bicho? */
export function getCaptureDef(speciesKey) {
  const sp = FAUNA_SPECIES[speciesKey];
  return sp && sp.capturable ? sp.capturable : null;
}

/* Chance de captura: base + bonus por lo herido que esté (hasta el 95%). */
export function captureChance(animal, def) {
  if (!animal || !def) return 0;
  const ratio = animal.maxHp > 0 ? Math.max(0, Math.min(1, animal.hp / animal.maxHp)) : 1;
  const bonus = (def.hpBonus || 0) * (1 - ratio);
  return Math.max(0.1, Math.min(0.95, (def.baseChance || 0.4) + bonus));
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
  const chance = captureChance(animal, def);
  removeItem(state.inventory.bag, lureId, 1);
  if (roll < chance) {
    if (mountItem) removeItem(state.inventory.bag, mountItem, 1);
    const res = addCapturedMount(state, def.mount, state.player.x, state.player.y);
    return { ok: true, captured: true, chance, mount: res.mount, msg: `🪢 ${lureDef.name} hizo efecto (${Math.round(chance * 100)}%): ${res.msg}` };
  }
  return { ok: false, captured: false, chance, msg: `El ${lureDef.name} se rompió/esquivó (${Math.round(chance * 100)}% de chance). La criatura huye: curála de nuevo y probá otra vez.` };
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
export function mountStatusText(state) {
  ensureMountState(state);
  const active = getActiveMount(state);
  if (!active) {
    const stored = getCallableMounts(state);
    if (stored.length) {
      const m = stored[0];
      if (m.where === 'corral') return { state: 'stored', mount: m, text: `🏝️ ${m.name} en tu corral · tocá para llamar` };
      return { state: 'stored', mount: m, text: `🏠 ${m.name} en caballeriza · tocá para llamar` };
    }
    return null;
  }
  if (state.mounts.riding) {
    const f = getMountSpeedFactor(state);
    return { state: 'riding', mount: active, text: `🐎 ${active.name} · Vel. ×${f.toFixed(2)} · tocá para desmontar` };
  }
  return { state: 'out', mount: active, text: `🐎 ${active.name} cerca · tocá para montar` };
}
