// poison.js — Sistema de venenos (envenenamiento por ticks)
// Un solo veneno activo a la vez en el jugador: el más fuerte manda y el del mismo
// rango sólo renueva la duración (nunca se acumulan ticks infinitos).
// Los venenos de criatura (Toxina de escorpión) funcionan igual pero sobre la fauna.

export const POISONS = {
  snake: {
    id: 'snake',
    name: 'Veneno de serpiente',
    icon: '🐍',
    rank: 1,
    dmg: 1,
    tickMs: 2000,
    durationMs: 8000,
    chance: 0.5,
    stepSlow: 0,
    defDown: 0,
    color: '#86efac'
  },
  spider: {
    id: 'spider',
    name: 'Veneno de araña',
    icon: '🕷️',
    rank: 2,
    dmg: 3,
    tickMs: 1500,
    durationMs: 9000,
    chance: 0.75,
    stepSlow: 0.12,
    defDown: 0,
    color: '#4ade80'
  },
  scorpion: {
    id: 'scorpion',
    name: 'Veneno de escorpión',
    icon: '🦂',
    rank: 3,
    dmg: 5,
    tickMs: 1500,
    durationMs: 12000,
    chance: 1,
    stepSlow: 0,
    defDown: 2,
    color: '#22c55e'
  }
};

// Veneno que el jugador puede aplicar a las criaturas con la Toxina de escorpión.
export const CREATURE_VENOM = {
  id: 'toxina_escorpion',
  name: 'Toxina de escorpión',
  dmg: 3,
  tickMs: 2000,
  durationMs: 8000
};

// Duración del baño de veneno en el arma del jugador.
export const WEAPON_VENOM = {
  id: 'toxina_escorpion',
  name: 'Toxina de escorpión',
  durationMs: 60000
};

const poisonNow = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());

/** Devuelve la definición del veneno activo (o null si no hay o ya venció). */
export function getActivePoison(player, now = poisonNow()) {
  const p = player && player.poison;
  if (!p || now >= p.expiresAt) return null;
  const def = POISONS[p.id];
  if (!def) return null;
  return { ...def, startedAt: p.startedAt, expiresAt: p.expiresAt, nextTickAt: p.nextTickAt, remainingMs: Math.max(0, p.expiresAt - now) };
}

/**
 * Aplica (o intenta aplicar) un veneno al jugador.
 * - Si ya tiene uno más fuerte activo: se ignora.
 * - Si ya tiene el mismo: se renueva la duración sin reiniciar el próximo tick.
 * - Si no tiene, o el nuevo es más fuerte: reemplaza al anterior.
 */
export function applyPoison(player, id, now = poisonNow(), sourceName = '') {
  const def = POISONS[id];
  if (!def || !player) return { applied: false };
  const cur = player.poison && now < player.poison.expiresAt ? player.poison : null;
  if (cur) {
    const curDef = POISONS[cur.id];
    const curRank = curDef ? curDef.rank : (cur.rank || 0);
    if (curRank > def.rank) {
      return { applied: false, ignored: true, stronger: curDef || null, def };
    }
    if (curRank === def.rank) {
      cur.expiresAt = now + def.durationMs;
      return { applied: true, renewed: true, def, sourceName };
    }
  }
  const upgraded = Boolean(cur);
  player.poison = {
    id,
    rank: def.rank,
    startedAt: now,
    nextTickAt: now + def.tickMs,
    expiresAt: now + def.durationMs,
    pausedLogged: false
  };
  return { applied: true, renewed: false, upgraded, previous: upgraded ? POISONS[cur.id] || null : null, def, sourceName };
}

/**
 * Avanza el veneno del jugador.
 * opts.paused = true (junto a una fogata): no hace daño, pero la duración sigue corriendo.
 * Devuelve null o { type: 'tick' | 'expired' | 'paused', ... }.
 */
export function tickPoison(player, now = poisonNow(), opts = {}) {
  const p = player && player.poison;
  if (!p) return null;
  const def = POISONS[p.id] || { id: p.id, name: 'Veneno', dmg: 1, tickMs: 2000, durationMs: 8000 };
  if (now >= p.expiresAt) {
    player.poison = null;
    return { type: 'expired', id: def.id, name: def.name, icon: def.icon || '🧪' };
  }
  if (now >= p.nextTickAt) {
    p.nextTickAt = now + def.tickMs;
    if (opts.paused) {
      if (!p.pausedLogged) {
        p.pausedLogged = true;
        return { type: 'paused', id: def.id, name: def.name, icon: def.icon || '🧪', remainingMs: p.expiresAt - now };
      }
      return null;
    }
    return { type: 'tick', id: def.id, name: def.name, icon: def.icon || '🧪', dmg: def.dmg, remainingMs: Math.max(0, p.expiresAt - now) };
  }
  return null;
}

/** Corta el veneno del jugador. Devuelve la definición del veneno curado o null. */
export function curePoison(player) {
  const p = player && player.poison;
  if (!p) return null;
  player.poison = null;
  return POISONS[p.id] || { id: p.id, name: 'Veneno' };
}

/** Lentitud de paso por veneno (araña): 0.12 = 12 % más lento. */
export function getPoisonStepSlow(player, now = poisonNow()) {
  const a = getActivePoison(player, now);
  return a ? (a.stepSlow || 0) : 0;
}

/** Penalización de defensa por veneno (escorpión): resta puntos de defensa. */
export function getPoisonDefensePenalty(player, now = poisonNow()) {
  const a = getActivePoison(player, now);
  return a ? (a.defDown || 0) : 0;
}

/** Texto corto para el HUD: «Veneno de escorpión · 9 s · -2 🛡️». */
export function poisonStatusText(player, now = poisonNow()) {
  const a = getActivePoison(player, now);
  if (!a) return '';
  const secs = Math.max(1, Math.ceil(a.remainingMs / 1000));
  const extras = [];
  if (a.defDown) extras.push(`-${a.defDown} 🛡️`);
  if (a.stepSlow) extras.push(`-${Math.round(a.stepSlow * 100)}% paso`);
  return `${a.name} · ${secs} s${extras.length ? ` · ${extras.join(' · ')}` : ''}`;
}

/** Descripción larga para el registro: «1 ❤️ cada 2 s durante 8 s». */
export function describePoison(def) {
  if (!def) return '';
  const s = v => (v % 1000 === 0 ? String(v / 1000) : (v / 1000).toFixed(1).replace('.', ','));
  return `${def.dmg} ❤️ cada ${s(def.tickMs)} s durante ${s(def.durationMs)} s`;
}

// ---------- Veneno sobre criaturas (Toxina de escorpión) ----------

export function applyCreaturePoison(animal, now = poisonNow()) {
  if (!animal) return { applied: false };
  const cur = animal.poison && now < animal.poison.expiresAt ? animal.poison : null;
  if (cur) {
    cur.expiresAt = now + CREATURE_VENOM.durationMs;
    return { applied: true, renewed: true };
  }
  animal.poison = {
    id: CREATURE_VENOM.id,
    dmg: CREATURE_VENOM.dmg,
    tickMs: CREATURE_VENOM.tickMs,
    nextTickAt: now + CREATURE_VENOM.tickMs,
    expiresAt: now + CREATURE_VENOM.durationMs
  };
  return { applied: true, renewed: false };
}

/** Avanza el veneno de una criatura. Devuelve null o { type: 'tick' | 'expired', dmg }. */
export function tickCreaturePoison(animal, now = poisonNow()) {
  const p = animal && animal.poison;
  if (!p) return null;
  if (now >= p.expiresAt) {
    animal.poison = null;
    return { type: 'expired' };
  }
  if (now >= p.nextTickAt) {
    p.nextTickAt = now + p.tickMs;
    return { type: 'tick', dmg: p.dmg, remainingMs: Math.max(0, p.expiresAt - now) };
  }
  return null;
}

// ---------- Baño de veneno en el arma del jugador ----------

export function applyWeaponPoison(player, now = poisonNow()) {
  if (!player) return null;
  player.weaponPoison = { id: WEAPON_VENOM.id, until: now + WEAPON_VENOM.durationMs };
  return player.weaponPoison;
}

export function getActiveWeaponPoison(player, now = poisonNow()) {
  const w = player && player.weaponPoison;
  if (!w || now >= w.until) return null;
  return { ...WEAPON_VENOM, until: w.until, remainingMs: Math.max(0, w.until - now) };
}
