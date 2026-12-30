/**
 * Sistema de guardado y carga versionado en localStorage.
 * Separa metadatos de versión/mapa, reloj acumulado, personaje, inventario,
 * estado dinámico del mundo y asentamientos.
 */
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'atlas_mundo_rpg_save_v1';
export const WORLD_SIG = 'atlas_v1_earth6371_t15';

/**
 * Almacenamiento del navegador (vista previa / sandbox).
 *
 * Cuando el tótem se abre dentro de un iframe sandbox sin «allow-same-origin»
 * (o con el almacenamiento bloqueado), leer `localStorage` tira SecurityError.
 * Ahí el juego tiene que funcionar igual en memoria: sin romper nada, sin
 * errores en consola y sin prometer que la partida se conserve al cerrar.
 */
let storageProbe = null;

/** ¿Se puede usar localStorage? Se prueba una vez y se recuerda el resultado. */
export function isStorageAvailable() {
  if (storageProbe !== null) return storageProbe;
  try {
    if (typeof localStorage === 'undefined' || !localStorage) {
      storageProbe = false;
      return storageProbe;
    }
    const probeKey = '__atlas_storage_probe__';
    localStorage.setItem(probeKey, '1');
    localStorage.removeItem(probeKey);
    storageProbe = true;
  } catch (err) {
    storageProbe = false;
  }
  return storageProbe;
}

/** Lee una clave de localStorage sin tirar nunca (devuelve null si no hay almacenamiento). */
export function readStoredItem(key) {
  if (!isStorageAvailable()) return null;
  try {
    return localStorage.getItem(key);
  } catch (err) {
    return null;
  }
}

/** Escribe una clave de localStorage sin tirar nunca. Devuelve true si se guardó. */
export function writeStoredItem(key, value) {
  if (!isStorageAvailable()) return false;
  try {
    localStorage.setItem(key, value);
    return true;
  } catch (err) {
    return false;
  }
}

/** Borra una clave de localStorage sin tirar nunca. */
export function removeStoredItem(key) {
  if (!isStorageAvailable()) return false;
  try {
    localStorage.removeItem(key);
    return true;
  } catch (err) {
    return false;
  }
}

export function buildSavePayload(state, factionState) {
  return {
    version: SAVE_VERSION,
    worldSig: WORLD_SIG,
    savedAt: Date.now(),
    time: {
      totalMinutes: state.totalMinutes
    },
    viewMode: state.viewMode,
    localOrigin: { ...state.localOrigin },
    anchoredShip: state.anchoredShip ? { ...state.anchoredShip } : null,
    mounts: state.mounts ? JSON.parse(JSON.stringify(state.mounts)) : null,
    // Base propia (Fase 1): campamento (carpa/fogata/baúl) y piedra de retorno.
    base: state.base ? JSON.parse(JSON.stringify(state.base)) : null,
    // Isla propia: celdas construidas (piso, paredes, muebles) y baúl de la casa.
    island: state.island ? JSON.parse(JSON.stringify(state.island)) : null,
    // Pistas de las monturas especiales: monturas por las que ya preguntaste y lugares descubiertos.
    hints: state.hints ? JSON.parse(JSON.stringify(state.hints)) : null,
    player: {
      name: state.player.name,
      appearance: state.player.appearance || 'base',
      x: state.player.x,
      y: state.player.y,
      dir: state.player.dir,
      steps: state.player.steps,
      level: state.player.level,
      xp: state.player.xp,
      xpToNext: state.player.xpToNext,
      hp: state.player.hp,
      maxHp: state.player.maxHp,
      mana: state.player.mana,
      maxMana: state.player.maxMana,
      stamina: state.player.stamina,
      maxStamina: state.player.maxStamina,
      hunger: state.player.hunger ?? 100,
      maxHunger: state.player.maxHunger ?? 100,
      zLevel: state.player.zLevel,
      subFloor: state.player.subFloor || 0,
      coord: { ...state.player.coord },
      respawnPoint: state.player.respawnPoint ? { ...state.player.respawnPoint } : null,
      skills: state.player.skills ? JSON.parse(JSON.stringify(state.player.skills)) : null,
      trades: state.player.trades ? JSON.parse(JSON.stringify(state.player.trades)) : null,
      knownRecipes: Array.isArray(state.player.knownRecipes) ? [...state.player.knownRecipes] : null,
      visitedPorts: Array.isArray(state.player.visitedPorts) ? [...state.player.visitedPorts] : [],
      visitedCaravans: Array.isArray(state.player.visitedCaravans) ? [...state.player.visitedCaravans] : [],
      activeCargo: state.player.activeCargo ? { ...state.player.activeCargo } : null,
      cargoCooldowns: state.player.cargoCooldowns ? { ...state.player.cargoCooldowns } : {},
      reputation: state.player.reputation ? { ...state.player.reputation } : { humans: 20, elves: 10, dwarves: 10, orcs: -50 },
      orcsSlain: state.player.orcsSlain || 0,
      orcsClaimed: state.player.orcsClaimed || 0,
      knownSpells: Array.isArray(state.player.knownSpells) ? [...state.player.knownSpells] : ['chispa'],
      weaponHotbars: state.player.weaponHotbars ? JSON.parse(JSON.stringify(state.player.weaponHotbars)) : null,
      radialSlots: state.player.radialSlots ? { ...state.player.radialSlots } : null,
      activeCombatMode: state.player.activeCombatMode || 'weapon',
      chaseMode: typeof state.player.chaseMode === 'boolean' ? state.player.chaseMode : true,
      fightStance: state.player.fightStance === 'offensive' || state.player.fightStance === 'defensive'
        ? state.player.fightStance
        : 'balanced'
    },
    inventory: {
      gold: state.inventory.gold,
      bag: { ...state.inventory.bag },
      depot: { ...state.inventory.depot },
      equippedTool: state.inventory.equippedTool,
      equippedWeapon: state.inventory.equippedWeapon,
      equippedHead: state.inventory.equippedHead || null,
      equippedArmor: state.inventory.equippedArmor,
      equippedLegs: state.inventory.equippedLegs || null,
      equippedBoots: state.inventory.equippedBoots || null,
      equippedShield: state.inventory.equippedShield || null
    },
    worldState: {
      nodes: { ...(state.worldState?.nodes || {}) },
      lootedChests: { ...(state.worldState?.lootedChests || {}) },
      deadFauna: { ...(state.worldState?.deadFauna || {}) }
    },
    factions: {
      simDays: factionState.simDays,
      diplomacy: factionState.diplomacy ? { ...factionState.diplomacy } : null,
      events: Array.isArray(factionState.events) ? [...factionState.events] : [],
      settlements: factionState.settlements.map(s => ({ ...s }))
    }
  };
}

export function saveGameState(state, factionState) {
  try {
    if (!isStorageAvailable()) return { ok: false, reason: 'unavailable', silent: true };
    const payload = buildSavePayload(state, factionState);
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: payload.savedAt };
  } catch (err) {
    // En vista previa / sandbox el guardado no existe: se devuelve ok:false en silencio.
    return { ok: false, reason: 'unavailable', silent: true, error: String(err) };
  }
}

export function loadGameState() {
  if (!isStorageAvailable()) return { ok: false, reason: 'unavailable' };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return { ok: false, reason: 'empty' };
    const data = JSON.parse(raw);
    if (!data || data.version !== SAVE_VERSION || data.worldSig !== WORLD_SIG) {
      return { ok: false, reason: 'incompatible' };
    }
    if (!data.player || !data.inventory || !data.time) {
      return { ok: false, reason: 'corrupt' };
    }
    return { ok: true, data };
  } catch (err) {
    return { ok: false, reason: isStorageAvailable() ? 'error' : 'unavailable' };
  }
}

export function clearSavedGame() {
  if (!isStorageAvailable()) return false;
  try {
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch (err) {
    return false;
  }
}
