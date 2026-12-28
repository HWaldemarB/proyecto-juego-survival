import { FAUNA_SPECIES } from './fauna.js';
import { ITEMS, getItemCount, removeItem } from './inventory.js';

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
   ─────────────────────────────────────────────────────────────────────────── */

export const MOUNT_SPECS = {
  horse: {
    kind: 'horse',
    name: 'Caballo zaino',
    sprite: 'mount_horse',
    speedMult: 0.62,
    price: 120,
    desc: 'Caballo ensillado de la caballeriza de Puerto Alba. Paso firme y confiable (×1.61 de velocidad).'
  },
  wildhorse: {
    kind: 'wildhorse',
    name: 'Caballo salvaje domado',
    sprite: 'mount_wildhorse',
    speedMult: 0.58,
    price: 0,
    desc: 'Caballo salvaje de la pradera, domado con lazo de cuero. Más liviano y rápido que el zaino (×1.72).'
  },
  camel: {
    kind: 'camel',
    name: 'Camello domado',
    sprite: 'mount_camel',
    speedMult: 0.66,
    price: 0,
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
    if (m.where !== 'stable' && m.where !== 'out' && m.where !== 'ridden') m.where = 'stable';
    if (typeof m.tx !== 'number' || typeof m.ty !== 'number') { m.tx = null; m.ty = null; }
  }
  if (!Number.isFinite(ms.nextId)) ms.nextId = ms.owned.length + 1;
  // Solo puede haber UNA montura fuera de la caballeriza: la activa. Cualquier otra
  // que haya quedado 'out'/'ridden' (por compras, capturas o guardados viejos) vuelve
  // a la caballeriza, así no queda una montura vieja dibujada en el mapa.
  for (const m of ms.owned) {
    if (m.id !== ms.activeId && m.where !== 'stable') {
      m.where = 'stable';
      m.tx = null;
      m.ty = null;
    }
  }
  const active = ms.owned.find(m => m.id === ms.activeId);
  if (!active || active.where === 'stable') {
    ms.activeId = null;
    ms.riding = false;
  } else if (active.where === 'ridden' && !ms.riding) {
    active.where = 'out';
  }
  if (ms.riding && !active) ms.riding = false;
  return ms;
}
/* Guarda la montura que está afuera (y desmonta si estaba montada). Devuelve la montura o null. */
export function parkActiveMount(state) {
  ensureMountState(state);
  const cur = getActiveMount(state);
  if (!cur) return null;
  state.mounts.riding = false;
  cur.where = 'stable';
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

/* Guarda la montura activa en la caballeriza. */
export function storeActiveMount(state) {
  ensureMountState(state);
  const m = parkActiveMount(state);
  if (!m) return { ok: false, msg: 'No tenés ninguna montura afuera.' };
  return { ok: true, msg: `Silbás y ${m.name} vuelve a la caballeriza. Podés llamarlo cuando lo necesites.` };
}

/* Llama a una montura guardada: sale al lado del jugador. Si había otra afuera
   (o montada), primero se guarda esa y después viene la elegida: cambiar de montura
   es un solo toque. Devuelve { ok, msg, mount, prev }. */
export function callMount(state, id = null, layout = null) {
  ensureMountState(state);
  const stored = getStoredMounts(state);
  const m = id ? stored.find(o => o.id === id) : stored[0];
  if (!m) return { ok: false, msg: 'No hay monturas guardadas en la caballeriza.' };
  const cur = getActiveMount(state);
  if (cur && cur.id === m.id) return { ok: false, msg: `${m.name} ya está afuera, a tu lado.` };
  const prev = cur ? parkActiveMount(state) : null;
  const spot = findMountSpotNear(state, layout);
  m.where = 'out';
  m.tx = spot.tx;
  m.ty = spot.ty;
  state.mounts.activeId = m.id;
  state.mounts.riding = false;
  const hint = `Tocá la píldora 🐎 de arriba (o 🐎 Monturas) para subirte.`;
  if (prev) {
    return { ok: true, msg: `Silbás: ${prev.name} vuelve a la caballeriza y ${m.name} viene al galope. ${hint}`, mount: m, prev };
  }
  return { ok: true, msg: `Silbás y ${m.name} viene al galope hasta tu lado. ${hint}`, mount: m, prev: null };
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
  active.where = 'stable';
  active.tx = null;
  active.ty = null;
  state.mounts.activeId = null;
  return active;
}
export function mountStatusText(state) {
  ensureMountState(state);
  const active = getActiveMount(state);
  if (!active) {
    const stored = getStoredMounts(state);
    if (stored.length) return { state: 'stored', mount: stored[0], text: `🏠 ${stored[0].name} en caballeriza · tocá para llamar` };
    return null;
  }
  if (state.mounts.riding) {
    const f = getMountSpeedFactor(state);
    return { state: 'riding', mount: active, text: `🐎 ${active.name} · Vel. ×${f.toFixed(2)} · tocá para desmontar` };
  }
  return { state: 'out', mount: active, text: `🐎 ${active.name} cerca · tocá para montar` };
}
