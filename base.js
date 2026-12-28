/**
 * Base propia — Fase 1: campamento (carpa, fogata y baúl) y piedra de retorno.
 *
 * Lógica pura, sin dependencias del mundo ni del DOM: se puede probar y se usa
 * igual desde main.js (estado/acciones), localRenderer.js (dibujo) y storage.js
 * (guardado). La base se guarda en `state.base`:
 *
 *   { built, lat, lon, day, chest: { items: { id: cantidad } }, stone: { charges, chargedAt } }
 *
 * `lat`/`lon` son los de la fogata (el tile donde se armó el campamento). La carpa
 * queda al norte y el baúl al este de la fogata; los offsets se recalculan en tiles
 * a partir de `origin` (el centro del sector local donde está el jugador), así que
 * el campamento se ve en el lugar correcto en cualquier tótem o partida importada.
 */
import { EARTH_RADIUS_KM, TILE_METERS } from './config.js';
import { metersToLatLon, wrapLon } from './coords.js';

export const BASE_CHEST_SLOTS = 12;           // espacios del baúl del campamento
export const BASE_CHEST_STACK = 99;           // pila máxima por ítem
export const BASE_STONE_MAX_CHARGES = 3;      // cargas de la piedra de retorno
export const BASE_STONE_RECHARGE_MINUTES = 360; // 1 carga cada 6 h de juego (1 día = 24 h = 1440 min)
export const BASE_TENT_OFFSET = { dx: 0, dy: -1 };   // carpa: tile al norte de la fogata
export const BASE_CHEST_OFFSET = { dx: 1, dy: 0 };   // baúl: tile al este de la fogata
export const BASE_INTERACT_RANGE = 1.9;       // tiles: distancia para abrir el baúl / usar la fogata

export function createBaseState() {
  return {
    built: false,
    lat: null,
    lon: null,
    day: 1,
    chest: { items: {} },
    stone: { charges: BASE_STONE_MAX_CHARGES, chargedAt: 0 }
  };
}

export function isBaseBuilt(base) {
  return Boolean(base && base.built && typeof base.lat === 'number' && typeof base.lon === 'number');
}

/** Normaliza un estado de base venido de un guardado viejo o corrupto. */
export function sanitizeBaseState(raw) {
  const base = createBaseState();
  if (!raw || typeof raw !== 'object') return base;
  if (raw.built && typeof raw.lat === 'number' && typeof raw.lon === 'number' &&
      Number.isFinite(raw.lat) && Number.isFinite(raw.lon)) {
    base.built = true;
    base.lat = raw.lat;
    base.lon = raw.lon;
    base.day = Number.isFinite(raw.day) && raw.day >= 1 ? Math.floor(raw.day) : 1;
    const items = raw.chest && raw.chest.items && typeof raw.chest.items === 'object' ? raw.chest.items : {};
    const clean = {};
    let slots = 0;
    for (const [id, qty] of Object.entries(items)) {
      const q = Math.floor(Number(qty) || 0);
      if (q <= 0 || slots >= BASE_CHEST_SLOTS) continue;
      clean[id] = Math.min(BASE_CHEST_STACK, q);
      slots++;
    }
    base.chest.items = clean;
    const st = raw.stone || {};
    const ch = Math.floor(Number(st.charges));
    base.stone.charges = Number.isFinite(ch)
      ? Math.max(0, Math.min(BASE_STONE_MAX_CHARGES, ch))
      : BASE_STONE_MAX_CHARGES;
    base.stone.chargedAt = Number.isFinite(Number(st.chargedAt)) ? Number(st.chargedAt) : 0;
  }
  return base;
}

/**
 * Tile de la fogata del campamento (el que corresponde a `lat`/`lon`) relativo al
 * centro del sector local `origin` (el mismo `state.localOrigin` que usa el render).
 */
export function getBaseOriginTile(base, origin) {
  if (!isBaseBuilt(base) || !origin) return null;
  const mPerDegLat = (Math.PI * EARTH_RADIUS_KM * 1000) / 180;
  const mPerDegLon = mPerDegLat * Math.max(0.1, Math.cos((origin.lat * Math.PI) / 180));
  const dLat = base.lat - origin.lat;
  let dLon = wrapLon(base.lon - origin.lon);
  const dx = (dLon * mPerDegLon) / TILE_METERS;
  const dy = -(dLat * mPerDegLat) / TILE_METERS;
  return { tx: Math.round(dx), ty: Math.round(dy) };
}

/** Tiles del campamento (fogata, carpa, baúl) en coordenadas del sector local. */
export function getBaseTiles(base, origin) {
  const o = getBaseOriginTile(base, origin);
  if (!o) return null;
  return {
    fire: { tx: o.tx, ty: o.ty },
    tent: { tx: o.tx + BASE_TENT_OFFSET.dx, ty: o.ty + BASE_TENT_OFFSET.dy },
    chest: { tx: o.tx + BASE_CHEST_OFFSET.dx, ty: o.ty + BASE_CHEST_OFFSET.dy }
  };
}

/** Lat/lon de un tile relativo a `origin` (inverso de getBaseOriginTile). */
export function localTileToLatLon(origin, tx, ty) {
  return metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
}

/** ¿Este tile está bloqueado por la carpa o el baúl? Devuelve { kind, label } o null. */
export function getBaseBlockingAt(base, origin, tx, ty) {
  const t = getBaseTiles(base, origin);
  if (!t) return null;
  if (t.tent.tx === tx && t.tent.ty === ty) return { kind: 'tent', label: 'La carpa del campamento' };
  if (t.chest.tx === tx && t.chest.ty === ty) return { kind: 'chest', label: 'El baúl del campamento' };
  return null;
}

/* ---------- Baúl con capacidad ---------- */

export function baseChestUsed(base) {
  const items = base && base.chest && base.chest.items ? base.chest.items : {};
  return Object.keys(items).filter(k => (items[k] || 0) > 0).length;
}

export function baseChestSlotsLeft(base) {
  return Math.max(0, BASE_CHEST_SLOTS - baseChestUsed(base));
}

/** Pasa hasta `qty` unidades de `bag` al baúl. Devuelve { ok, moved, msg }. */
export function baseChestDeposit(base, bag, itemId, qty = 1) {
  if (!isBaseBuilt(base)) return { ok: false, moved: 0, msg: 'Todavía no tenés campamento' };
  if (!bag || !itemId) return { ok: false, moved: 0, msg: 'No hay nada para guardar' };
  const have = Math.floor(bag[itemId] || 0);
  if (have <= 0) return { ok: false, moved: 0, msg: 'No tenés ese ítem en la mochila' };
  const items = base.chest.items;
  const cur = Math.floor(items[itemId] || 0);
  const used = baseChestUsed(base);
  if (cur <= 0 && used >= BASE_CHEST_SLOTS) {
    return { ok: false, moved: 0, msg: `El baúl está lleno (${BASE_CHEST_SLOTS}/${BASE_CHEST_SLOTS} espacios)` };
  }
  const room = BASE_CHEST_STACK - cur;
  if (room <= 0) return { ok: false, moved: 0, msg: `Ese espacio del baúl ya está completo (${BASE_CHEST_STACK})` };
  const moved = Math.min(Math.floor(qty) || 1, have, room);
  if (moved <= 0) return { ok: false, moved: 0, msg: 'No se pudo guardar nada' };
  items[itemId] = cur + moved;
  bag[itemId] = have - moved;
  if (bag[itemId] <= 0) delete bag[itemId];
  return { ok: true, moved, msg: `Guardaste ${moved} en el baúl (${baseChestUsed(base)}/${BASE_CHEST_SLOTS})` };
}

/** Saca hasta `qty` unidades del baúl a la mochila. Devuelve { ok, moved, msg }. */
export function baseChestWithdraw(base, bag, itemId, qty = 1) {
  if (!isBaseBuilt(base)) return { ok: false, moved: 0, msg: 'Todavía no tenés campamento' };
  if (!bag || !itemId) return { ok: false, moved: 0, msg: 'No hay nada para sacar' };
  const items = base.chest.items;
  const cur = Math.floor(items[itemId] || 0);
  if (cur <= 0) return { ok: false, moved: 0, msg: 'Ese ítem no está en el baúl' };
  const moved = Math.min(Math.floor(qty) || 1, cur);
  items[itemId] = cur - moved;
  if (items[itemId] <= 0) delete items[itemId];
  bag[itemId] = Math.floor(bag[itemId] || 0) + moved;
  return { ok: true, moved, msg: `Sacaste ${moved} del baúl (quedan ${baseChestUsed(base)}/${BASE_CHEST_SLOTS})` };
}

/* ---------- Piedra de retorno: cargas y recarga ---------- */
/*
 * La piedra de retorno sirve para volver al último refugio: el campamento o, una
 * vez conseguida la isla propia, la isla (la piedra pasa a apuntar allí). Las
 * funciones de abajo trabajan sobre el objeto `stone` ({ charges, chargedAt }) y
 * las de la base delegan en ellas.
 */

/**
 * Cargas disponibles ahora. Recarga sola 1 carga cada BASE_STONE_RECHARGE_MINUTES
 * minutos de juego; `chargedAt` es el minuto de juego en que arrancó la recarga.
 */
export function getReturnStoneCharges(stone, totalMinutes, active = true) {
  if (!active || !stone) return 0;
  const st = stone;
  const now = Number.isFinite(totalMinutes) ? totalMinutes : 0;
  st.charges = Math.max(0, Math.min(BASE_STONE_MAX_CHARGES, Math.floor(Number(st.charges) || 0)));
  if (!Number.isFinite(Number(st.chargedAt)) || now < st.chargedAt) st.chargedAt = now;
  if (st.charges >= BASE_STONE_MAX_CHARGES) {
    st.chargedAt = now;
    return st.charges;
  }
  const elapsed = now - st.chargedAt;
  const gained = Math.floor(elapsed / BASE_STONE_RECHARGE_MINUTES);
  if (gained > 0) {
    st.charges = Math.min(BASE_STONE_MAX_CHARGES, st.charges + gained);
    st.chargedAt = st.charges >= BASE_STONE_MAX_CHARGES
      ? now
      : st.chargedAt + gained * BASE_STONE_RECHARGE_MINUTES;
  }
  return st.charges;
}

/** Minutos de juego que faltan para la próxima carga (0 si está llena). */
export function getReturnStoneRechargeLeft(stone, totalMinutes, active = true) {
  const charges = getReturnStoneCharges(stone, totalMinutes, active);
  if (!active || !stone || charges >= BASE_STONE_MAX_CHARGES) return 0;
  const left = BASE_STONE_RECHARGE_MINUTES - ((totalMinutes || 0) - stone.chargedAt);
  return Math.max(0, Math.ceil(left));
}

/** Gasta 1 carga. Devuelve { ok, charges, msg }. */
export function spendReturnStoneCharge(stone, totalMinutes, active = true, placeName = 'el campamento') {
  if (!active || !stone) return { ok: false, charges: 0, msg: `Todavía no tenés ${placeName} al cual volver` };
  const charges = getReturnStoneCharges(stone, totalMinutes, active);
  if (charges <= 0) {
    const left = getReturnStoneRechargeLeft(stone, totalMinutes, active);
    const h = Math.floor(left / 60);
    const m = left % 60;
    const eta = h > 0 ? `${h} h ${m} min` : `${m} min`;
    return { ok: false, charges: 0, msg: `La piedra de retorno está descargada: se recarga 1 carga cada 6 h de juego (faltan ${eta}) o tocando la fogata de ${placeName}` };
  }
  stone.charges = charges - 1;
  return { ok: true, charges: stone.charges, msg: `La piedra de retorno gasta 1 carga (quedan ${stone.charges}/${BASE_STONE_MAX_CHARGES})` };
}

/** Recarga total en una fogata (campamento o isla). */
export function rechargeReturnStone(stone, totalMinutes, active = true, noPlaceMsg = 'Todavía no tenés campamento') {
  if (!active || !stone) return { ok: false, msg: noPlaceMsg };
  const now = Number.isFinite(totalMinutes) ? totalMinutes : 0;
  const before = getReturnStoneCharges(stone, now, active);
  stone.charges = BASE_STONE_MAX_CHARGES;
  stone.chargedAt = now;
  return {
    ok: true,
    msg: before >= BASE_STONE_MAX_CHARGES
      ? `La piedra de retorno ya estaba cargada (${BASE_STONE_MAX_CHARGES}/${BASE_STONE_MAX_CHARGES})`
      : `La fogata recargó la piedra de retorno (${BASE_STONE_MAX_CHARGES}/${BASE_STONE_MAX_CHARGES})`
  };
}

export function getBaseStoneCharges(base, totalMinutes) {
  return getReturnStoneCharges(base && base.stone, totalMinutes, isBaseBuilt(base));
}

export function getBaseStoneRechargeLeft(base, totalMinutes) {
  return getReturnStoneRechargeLeft(base && base.stone, totalMinutes, isBaseBuilt(base));
}

export function spendBaseStoneCharge(base, totalMinutes) {
  return spendReturnStoneCharge(base && base.stone, totalMinutes, isBaseBuilt(base), 'el campamento');
}

export function rechargeBaseStone(base, totalMinutes) {
  return rechargeReturnStone(base && base.stone, totalMinutes, isBaseBuilt(base), 'Todavía no tenés campamento');
}

/* ---------- Validación del lugar para armar el campamento ---------- */

/**
 * Devuelve null si se puede armar acá, o el motivo (texto corto) si no.
 * `info` (lo arma main.js con el estado del mundo):
 *   { viewMode, subFloor, inTown (bool: el tile es de un pueblo o su huella),
 *     inEndgame, pierNear (bool), tiles: [{ tx, ty, walkable, feature }] }
 * para la fogata (centro), la carpa (norte) y el baúl (este).
 */
export function validateBaseSpot(info) {
  if (!info) return 'No se puede armar el campamento acá';
  if (info.viewMode !== 'local') return 'Solo se puede armar en el campo (vista local)';
  if ((info.subFloor || 0) !== 0) return 'No se puede armar en cuevas ni subterráneos';
  if (info.inEndgame) return 'No se puede armar dentro de una zona legendaria';
  if (info.inTown) return 'No se puede armar dentro de un pueblo: buscá un lugar en el campo';
  if (info.pierNear) return 'No se puede armar sobre el muelle o el barco anclado';
  const tiles = info.tiles || [];
  if (tiles.length < 3) return 'No hay lugar suficiente acá';
  const labels = ['para la fogata', 'para la carpa', 'para el baúl'];
  for (let i = 0; i < 3; i++) {
    const t = tiles[i];
    if (!t || !t.walkable || (t.feature && t.feature !== 'none')) {
      return `Necesitás suelo libre ${labels[i]} (sin árboles, rocas, agua ni construcciones)`;
    }
  }
  return null;
}
