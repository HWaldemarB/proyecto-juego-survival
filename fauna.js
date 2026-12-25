import { TILE_METERS } from './config.js';
import { metersToLatLon } from './coords.js';
import { hash2 } from './noise.js';
import { sampleLocalTile } from './worldGen.js';

/**
 * Catálogo de fauna por bioma, comportamiento autónomo y sistema de combate/botín en Sector Local.
 */
export const FAUNA_SPECIES = {
  deer: {
    id: 'fa_ciervo',
    name: 'Ciervo del bosque',
    temperament: 'Asustadizo',
    habitat: 'land',
    maxHp: 18,
    atk: 0,
    xp: 10,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.85 }],
    biomes: ['Pradera / Pampa', 'Bosque Templado', 'Bosque Estacional', 'Estepa Templada']
  },
  boar: {
    id: 'fa_jabali',
    name: 'Jabalí silvestre',
    temperament: 'Territorial',
    habitat: 'land',
    maxHp: 24,
    atk: 4,
    xp: 18,
    hostile: false,
    retaliates: true,
    loot: [{ id: 'carne', qty: 2, chance: 0.9 }],
    biomes: ['Bosque Húmedo', 'Bosque Templado', 'Selva Tropical', 'Matorral Seco']
  },
  wolf: {
    id: 'fa_lobo',
    name: 'Lobo gris',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 28,
    atk: 5,
    xp: 22,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'piel_lobo', qty: 1, chance: 0.85 },
      { id: 'colmillo', qty: 1, chance: 0.65 }
    ],
    biomes: ['Taiga Boreal', 'Tundra', 'Bosque Templado', 'Pradera / Pampa', 'Estepa Templada']
  },
  snake: {
    id: 'fa_serpiente',
    name: 'Serpiente venenosa',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 18,
    atk: 4,
    xp: 16,
    hostile: true,
    retaliates: true,
    loot: [{ id: 'colmillo', qty: 1, chance: 0.75 }],
    biomes: ['Pantano / Humedal', 'Bosque Húmedo', 'Selva Tropical', 'Matorral Seco', 'Sabana']
  },
  goat: {
    id: 'fa_cabra',
    name: 'Cabra montesa',
    temperament: 'Ágil',
    habitat: 'land',
    maxHp: 16,
    atk: 0,
    xp: 10,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.75 }],
    biomes: ['Alta Montaña', 'Estepa Fría']
  },
  gator: {
    id: 'fa_yacare',
    name: 'Yacaré de pantano',
    temperament: 'Hostil',
    habitat: 'amphibious',
    maxHp: 34,
    atk: 6,
    xp: 28,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'carne', qty: 1, chance: 0.85 },
      { id: 'colmillo', qty: 1, chance: 0.7 }
    ],
    biomes: ['Pantano / Humedal', 'Río / Cuenca Fluvial']
  },
  heron: {
    id: 'fa_garza',
    name: 'Garza de juncal',
    temperament: 'Pacífico',
    habitat: 'amphibious',
    maxHp: 12,
    atk: 0,
    xp: 8,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'pluma', qty: 1, chance: 0.85 }],
    biomes: ['Pantano / Humedal', 'Costa Arenosa']
  },
  camel: {
    id: 'fa_camello',
    name: 'Camello errante',
    temperament: 'Resistente',
    habitat: 'land',
    maxHp: 24,
    atk: 0,
    xp: 12,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.8 }],
    biomes: ['Desierto Árido', 'Sabana']
  },
  crab: {
    id: 'fa_cangrejo',
    name: 'Cangrejo costero',
    temperament: 'Pacífico',
    habitat: 'land',
    maxHp: 12,
    atk: 0,
    xp: 8,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.7 }],
    biomes: ['Costa Arenosa']
  },
  fish: {
    id: 'fa_pez',
    name: 'Cardumen de agua dulce',
    temperament: 'Acuático',
    habitat: 'water',
    maxHp: 10,
    atk: 0,
    xp: 6,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.6 }],
    biomes: ['Río / Cuenca Fluvial', 'Lago Interior']
  },
  penguin: {
    id: 'fa_pinguino',
    name: 'Pingüino austral',
    temperament: 'Pacífico',
    habitat: 'land',
    maxHp: 14,
    atk: 0,
    xp: 9,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'pluma', qty: 1, chance: 0.8 }],
    biomes: ['Banquisa Polar']
  },
  orc_warrior: {
    id: 'fa_orco_guerrero',
    name: 'Guerrero Orco',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 46,
    atk: 7,
    xp: 35,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'carne', qty: 1, chance: 0.65 },
      { id: 'hacha_orca', qty: 1, chance: 0.28 }
    ],
    biomes: []
  },
  orc_shaman: {
    id: 'fa_orco_chaman',
    name: 'Chamán Orco',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 34,
    atk: 8,
    xp: 40,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'pocion_vida', qty: 1, chance: 0.55 },
      { id: 'colmillo', qty: 2, chance: 0.85 }
    ],
    biomes: []
  },
  orc_warchief: {
    id: 'fa_orco_jefe',
    name: 'Grommash, Jefe Orco',
    temperament: 'Jefe Hostil',
    habitat: 'land',
    maxHp: 95,
    atk: 12,
    xp: 90,
    hostile: true,
    retaliates: true,
    isBoss: true,
    loot: [
      { id: 'hacha_orca', qty: 1, chance: 1.0 },
      { id: 'espada_hierro', qty: 1, chance: 0.5 },
      { id: 'carne', qty: 2, chance: 1.0 }
    ],
    biomes: []
  }
};

const CHUNK_SIZE = 14;
const MAX_CHUNKS = 64;
const faunaChunks = new Map();
const townHostilesMap = new Map();

let faunaWorldProvider = null;
export function setFaunaWorldProvider(fn) {
  faunaWorldProvider = fn;
}

function isFaunaDeadPending(id) {
  if (!faunaWorldProvider) return false;
  const ctx = faunaWorldProvider();
  const dead = ctx?.worldState?.deadFauna;
  if (!dead || !dead[id]) return false;
  const rec = dead[id];
  const nowMin = ctx.totalMinutes ?? 0;
  const elapsed = nowMin - rec.killedAt;
  if (elapsed >= (rec.respawnMinutes || 180) || elapsed < 0) {
    delete dead[id];
    return false;
  }
  return true;
}

export function resetFauna() {
  faunaChunks.clear();
  townHostilesMap.clear();
}

function getTownHostiles(townLayout) {
  if (!townLayout || townLayout.isSafeZone || townLayout.townType !== 'orcs') return [];
  const tid = townLayout.town.id;
  if (!townHostilesMap.has(tid)) {
    const spots = [
      { lx: 5, ly: 7, sp: 'orc_warrior' },
      { lx: 16, ly: 7, sp: 'orc_warrior' },
      { lx: 8, ly: 9, sp: 'orc_warrior' },
      { lx: 14, ly: 9, sp: 'orc_warrior' },
      { lx: 11, ly: 7, sp: 'orc_shaman' },
      { lx: 11, ly: 4, sp: 'orc_shaman' },
      { lx: 11, ly: 5, sp: 'orc_warchief' }
    ];
    const list = [];
    spots.forEach((st, idx) => {
      const id = `${tid}_orc_${idx}`;
      if (isFaunaDeadPending(id)) return;
      const sp = FAUNA_SPECIES[st.sp];
      list.push({
        id,
        chunkKey: tid,
        isTownHostile: true,
        species: st.sp,
        tx: townLayout.anchorTx + st.lx,
        ty: townLayout.anchorTy + st.ly,
        hp: sp.maxHp,
        maxHp: sp.maxHp,
        aggro: false,
        nextAttackAt: 0,
        dir: idx % 2 === 0 ? 'E' : 'W',
        nextMoveAt: performance.now() + 800 + idx * 250
      });
    });
    townHostilesMap.set(tid, list);
  }
  return townHostilesMap.get(tid).filter(a => a.hp > 0);
}

function isTileValidForSpecies(tile, speciesKey) {
  const sp = FAUNA_SPECIES[speciesKey];
  if (!sp || !tile) return false;
  if (sp.habitat === 'water') {
    return tile.isRiver || tile.isLake;
  }
  const onLand = tile.elev > 0 || tile.isAnomaly || tile.biome === 'Banquisa Polar';
  if (sp.habitat === 'amphibious') {
    return (onLand && tile.walkable && !tile.isLake) || tile.isRiver;
  }
  return onLand && tile.elev <= 0.52 && tile.walkable && !tile.isRiver && !tile.isLake && tile.feature !== 'rock';
}

function seedChunk(cx, cy, origin) {
  const key = `${cx},${cy}`;
  if (faunaChunks.has(key)) return faunaChunks.get(key);

  const list = [];
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;

  for (let i = 0; i < 6; i++) {
    const h1 = hash2(cx * 17.3 + i * 3.7, cy * 29.1 + i * 5.3);
    const h2 = hash2(cx * 11.7 + i * 7.1, cy * 19.9 + i * 2.9);
    if (h1 < 0.36) continue;

    const tx = baseTx + Math.floor(h1 * CHUNK_SIZE);
    const ty = baseTy + Math.floor(h2 * CHUNK_SIZE);
    const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(lat, lon);
    if (tile.elev <= 0 && !tile.isAnomaly && tile.biome !== 'Banquisa Polar' && !tile.isRiver && !tile.isLake) continue;

    const candidates = Object.entries(FAUNA_SPECIES)
      .filter(([, sp]) => sp.biomes.includes(tile.biome))
      .map(([k]) => k);
    if (candidates.length === 0) continue;

    const spKey = candidates[Math.floor(hash2(tx * 2.3, ty * 4.1) * candidates.length)];
    if (!isTileValidForSpecies(tile, spKey)) continue;

    const globalId = `w_${Math.round(lat * 10000)}_${Math.round(lon * 10000)}_${i}`;
    if (isFaunaDeadPending(globalId)) continue;
    const sp = FAUNA_SPECIES[spKey];
    list.push({
      id: globalId,
      chunkKey: key,
      species: spKey,
      tx,
      ty,
      hp: sp.maxHp,
      maxHp: sp.maxHp,
      aggro: false,
      nextAttackAt: 0,
      dir: h2 > 0.5 ? 'E' : 'W',
      nextMoveAt: performance.now() + 700 + Math.floor(h1 * 2200)
    });
  }

  if (faunaChunks.size >= MAX_CHUNKS) {
    const firstKey = faunaChunks.keys().next().value;
    faunaChunks.delete(firstKey);
  }
  faunaChunks.set(key, list);
  return list;
}

export function getVisibleFauna(origin, playerX, playerY, townLayout = null) {
  if (townLayout && townLayout.isUnderground) return [];
  const pcx = Math.floor(playerX / CHUNK_SIZE);
  const pcy = Math.floor(playerY / CHUNK_SIZE);
  const result = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const list = seedChunk(pcx + dx, pcy + dy, origin);
      for (let i = 0; i < list.length; i++) {
        if (list[i].hp > 0) result.push(list[i]);
      }
    }
  }
  if (townLayout && !townLayout.isSafeZone) {
    for (const h of getTownHostiles(townLayout)) {
      result.push(h);
    }
  }
  return result;
}

export function getFaunaAt(origin, playerX, playerY, tx, ty, townLayout = null) {
  const list = getVisibleFauna(origin, playerX, playerY, townLayout);
  const exact = list.find(a => a.tx === tx && a.ty === ty);
  if (exact) return exact;
  return list.find(a => Math.hypot(a.tx - tx, a.ty - ty) <= 1.1) || null;
}

export function getAnimalById(origin, playerX, playerY, animalId, townLayout = null) {
  if (!animalId) return null;
  const list = getVisibleFauna(origin, playerX, playerY, townLayout);
  return list.find(a => a.id === animalId && a.hp > 0) || null;
}

export function findNearestTargetAnimal(origin, playerX, playerY, maxRange = 1.6, townLayout = null, excludeIds = null) {
  const list = getVisibleFauna(origin, playerX, playerY, townLayout);
  let best = null;
  let bestDist = maxRange;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (excludeIds && excludeIds.includes(a.id)) continue;
    const d = Math.hypot(a.tx - playerX, a.ty - playerY);
    if (d <= bestDist) {
      bestDist = d;
      best = a;
    }
  }
  return best;
}

/** Color de sangre / resto según especie (slimes futuros = verde, etc.) */
export function getSpeciesBloodColor(species) {
  if (!species) return 'rgba(153, 27, 27, 0.72)';
  if (species.includes('slime') || species.includes('goo')) return 'rgba(74, 222, 128, 0.75)';
  if (species === 'fish') return 'rgba(56, 189, 248, 0.55)';
  if (species.startsWith('orc_')) return 'rgba(127, 29, 29, 0.8)';
  if (species === 'snake') return 'rgba(132, 204, 22, 0.55)';
  return 'rgba(153, 27, 27, 0.72)';
}

export function damageAnimal(animal, dmg) {
  if (!animal || animal.hp <= 0) return { killed: false };
  const sp = FAUNA_SPECIES[animal.species];
  animal.hp = Math.max(0, animal.hp - dmg);
  // Destello breve al recibir golpe (feedback visual de combate)
  animal.hitFlashUntil = (typeof performance !== 'undefined' ? performance.now() : Date.now()) + 160;
  if (sp && (sp.hostile || sp.retaliates)) {
    animal.aggro = true;
  }

  const fxMeta = {
    tx: animal.tx,
    ty: animal.ty,
    species: animal.species,
    bloodColor: getSpeciesBloodColor(animal.species),
    name: sp ? sp.name : 'Criatura'
  };

  if (animal.hp > 0) {
    return { killed: false, hp: animal.hp, maxHp: animal.maxHp, name: fxMeta.name, ...fxMeta };
  }

  // Remover del chunk y registrar respawn persistente
  const chunk = faunaChunks.get(animal.chunkKey);
  if (chunk) {
    const idx = chunk.indexOf(animal);
    if (idx !== -1) chunk.splice(idx, 1);
  }
  if (faunaWorldProvider) {
    const ctx = faunaWorldProvider();
    if (ctx?.worldState?.deadFauna) {
      ctx.worldState.deadFauna[animal.id] = {
        killedAt: ctx.totalMinutes ?? 0,
        respawnMinutes: animal.isTownHostile ? 360 : 180
      };
    }
  }

  const lootItems = [];
  if (sp && sp.loot) {
    for (const drop of sp.loot) {
      if (Math.random() <= drop.chance) {
        lootItems.push({ id: drop.id, qty: drop.qty });
      }
    }
  }
  const goldDrop = sp && sp.hostile ? 2 + Math.floor(Math.random() * 4) : 0;
  return {
    killed: true,
    name: fxMeta.name,
    xp: sp ? sp.xp : 10,
    lootItems,
    goldDrop,
    ...fxMeta
  };
}

export function describeFauna(animal) {
  const sp = FAUNA_SPECIES[animal.species];
  if (!sp) return 'Ves una criatura silvestre.';
  return `Ves ${sp.name} (${sp.temperament}, ❤️ ${animal.hp}/${animal.maxHp}) [${sp.id}].`;
}

export function updateFauna(state, now, inSafeTown = false, townLayout = null, isNight = false) {
  const list = getVisibleFauna(state.localOrigin, state.player.x, state.player.y, townLayout);
  let anyMoved = false;
  let animMs = 0;
  let playerHitDamage = 0;
  let attackerName = '';

  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.hp <= 0) continue;
    const sp = FAUNA_SPECIES[a.species];
    const dist = Math.hypot(a.tx - state.player.x, a.ty - state.player.y);

    // Fogata encendida ahuyenta lobos/serpientes cercanos que no estén en combate directo
    const campActive = state.campfire && now < state.campfire.expiresAt;
    const distCamp = campActive ? Math.hypot(a.tx - state.campfire.tx, a.ty - state.campfire.ty) : 99;
    const scaredByFire = campActive && !a.aggro && !a.isTownHostile && distCamp <= 4.2 && sp && sp.hostile;

    // Jabalí territorial se vuelve agresivo si invadís su radio cercano (<= 2.0)
    if (!inSafeTown && a.species === 'boar' && dist <= 2.0 && !scaredByFire) {
      a.aggro = true;
    }

    const wolfNightRange = a.species === 'wolf' && isNight ? 6.2 : 4.5;
    const isAggressive = !inSafeTown && !scaredByFire && sp && sp.atk > 0 && ((sp.hostile && dist <= wolfNightRange) || (a.aggro && dist <= 5.5));

    // Ataque cuerpo a cuerpo si está al lado del jugador
    if (isAggressive && dist <= 1.55) {
      const dx = a.tx - state.player.x;
      const dy = a.ty - state.player.y;
      if (Math.abs(dx) >= Math.abs(dy)) a.dir = dx > 0 ? 'W' : 'E';
      else a.dir = dy > 0 ? 'N' : 'S';
      if (now >= a.nextAttackAt) {
        a.nextAttackAt = now + 1850;
        playerHitDamage += sp.atk;
        attackerName = sp.name;
      }
      continue;
    }

    if (now < a.nextMoveAt) continue;

    const isPrey = sp && !sp.hostile && !sp.retaliates && sp.atk === 0;
    const isScared = scaredByFire || (isPrey && (dist <= 3.2 || a.hp < a.maxHp));
    const nightRestMult = isNight && isPrey && !isScared ? 1.8 : 1.0;
    const moveInterval = Math.round((isAggressive ? (isNight && a.species === 'wolf' ? 820 : 980) : isScared ? 650 : 1600 + Math.floor(Math.random() * 1800)) * nightRestMult);
    a.nextMoveAt = now + moveInterval;

    const dirs = [
      { dx: 1, dy: 0, d: 'E' },
      { dx: -1, dy: 0, d: 'W' },
      { dx: 0, dy: 1, d: 'S' },
      { dx: 0, dy: -1, d: 'N' }
    ];

    let chosen;
    let chaseTarget = null;
    if (!isAggressive && !isScared && a.species === 'wolf') {
      const prey = list.find(other => other !== a && other.species === 'deer' && Math.hypot(other.tx - a.tx, other.ty - a.ty) <= 3.5);
      if (prey) chaseTarget = prey;
    }

    if (isAggressive) {
      dirs.sort((d1, d2) => {
        const n1 = Math.hypot(a.tx + d1.dx - state.player.x, a.ty + d1.dy - state.player.y);
        const n2 = Math.hypot(a.tx + d2.dx - state.player.x, a.ty + d2.dy - state.player.y);
        return n1 - n2;
      });
      chosen = dirs[0];
    } else if (isScared) {
      const threatX = scaredByFire ? state.campfire.tx : state.player.x;
      const threatY = scaredByFire ? state.campfire.ty : state.player.y;
      dirs.sort((d1, d2) => {
        const n1 = Math.hypot(a.tx + d1.dx - threatX, a.ty + d1.dy - threatY);
        const n2 = Math.hypot(a.tx + d2.dx - threatX, a.ty + d2.dy - threatY);
        return n2 - n1;
      });
      chosen = dirs[0];
    } else if (chaseTarget) {
      dirs.sort((d1, d2) => {
        const n1 = Math.hypot(a.tx + d1.dx - chaseTarget.tx, a.ty + d1.dy - chaseTarget.ty);
        const n2 = Math.hypot(a.tx + d2.dx - chaseTarget.tx, a.ty + d2.dy - chaseTarget.ty);
        return n1 - n2;
      });
      chosen = dirs[0];
    } else {
      chosen = dirs[Math.floor(Math.random() * dirs.length)];
    }

    const ntx = a.tx + chosen.dx;
    const nty = a.ty + chosen.dy;
    if (ntx === Math.round(state.player.x) && nty === Math.round(state.player.y)) continue;

    const { lat, lon } = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, ntx * TILE_METERS, -nty * TILE_METERS);
    const nextTile = sampleLocalTile(lat, lon);
    if (townLayout) {
      const tt = townLayout.tiles.get(`${ntx},${nty}`);
      if (tt && !tt.walkable) continue;
    }
    if (a.species !== 'orc_warrior' && a.species !== 'orc_shaman' && a.species !== 'orc_warchief' && !isTileValidForSpecies(nextTile, a.species)) continue;

    a.prevTx = a.tx;
    a.prevTy = a.ty;
    a.moveAnimStart = now;
    // La fauna agresiva recorre el cuadradito a lo largo de casi todo el intervalo: persigue deslizándose, sin saltito y pausa.
    a.moveAnimMs = isAggressive ? Math.max(220, Math.round(moveInterval * 0.86)) : 220;
    if (a.moveAnimMs > animMs) animMs = a.moveAnimMs;
    a.tx = ntx;
    a.ty = nty;
    a.dir = chosen.d;
    anyMoved = true;
  }

  return { anyMoved, playerHitDamage, attackerName, animMs };
}
