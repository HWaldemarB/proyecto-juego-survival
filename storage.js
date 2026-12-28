/**
 * Sistema de guardado y carga versionado en localStorage.
 * Separa metadatos de versión/mapa, reloj acumulado, personaje, inventario,
 * estado dinámico del mundo y asentamientos.
 */
export const SAVE_VERSION = 1;
export const SAVE_KEY = 'atlas_mundo_rpg_save_v1';
export const WORLD_SIG = 'atlas_v1_earth6371_t15';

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
    const payload = buildSavePayload(state, factionState);
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return { ok: true, savedAt: payload.savedAt };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

export function loadGameState() {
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
    return { ok: false, reason: 'error' };
  }
}

export function clearSavedGame() {
  try {
    localStorage.removeItem(SAVE_KEY);
    return true;
  } catch (err) {
    return false;
  }
}
