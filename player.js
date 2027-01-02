import { FREE_EXPLORATION_MODE } from './config.js';
import { getTileResource } from './resources.js';

export function metersToZLevel(meters) {
  if (meters <= 350) return 7;
  if (meters <= 750) return 6;
  if (meters <= 1300) return 5;
  if (meters <= 2200) return 4;
  return 3;
}

export function createPlayer(lat, lon) {
  return {
    name: 'Explorador',
    appearance: 'base',
    x: 0,
    y: 0,
    dir: 'S',
    steps: 0,
    level: 1,
    xp: 0,
    xpToNext: 50,
    hp: 100,
    maxHp: 100,
    mana: 50,
    maxMana: 50,
    stamina: 100,
    maxStamina: 100,
    hunger: 100,
    maxHunger: 100,
    zLevel: 7,
    subFloor: 0,
    walkTarget: null,
    lookTile: null,
    targetAnimalId: null,
    autoAttack: false,
    chaseMode: true,
    fightStance: 'balanced',
    respawnPoint: null,
    skills: {
      sword: { level: 1, xp: 0 },
      mace: { level: 1, xp: 0 },
      axe: { level: 1, xp: 0 },
      archery: { level: 1, xp: 0 },
      shield: { level: 1, xp: 0 },
      nature: { level: 1, xp: 0 },
      arcane: { level: 1, xp: 0 }
    },
    trades: {
      gathering: { level: 1, xp: 0 },
      logging: { level: 1, xp: 0 },
      mining: { level: 1, xp: 0 },
      fishing: { level: 1, xp: 0 },
      smithing: { level: 1, xp: 0 },
      alchemy: { level: 1, xp: 0 },
      cooking: { level: 1, xp: 0 }
    },
    knownRecipes: ['hacha_piedra', 'pico_piedra', 'cana_pescar', 'maza_madera', 'hacha_mano', 'arco_corto', 'vara_savia', 'baculo_elemental', 'escudo_madera', 'chaleco_lobo', 'pico_hierro', 'casco_enano', 'arco_elfico', 'capa_elfica', 'tonico_colmillo', 'equipo_escalada', 'balsa_madera'],
    visitedPorts: [],
    visitedCaravans: [],
    activeCargo: null,
    cargoCooldowns: {},
    reputation: { humans: 20, elves: 10, dwarves: 10, orcs: -50 },
    orcsSlain: 0,
    orcsClaimed: 0,
    knownSpells: [],
    activeCombatMode: 'weapon',
    weaponHotbars: {
      unarmed: [null, null, null, null, null],
      sword: [null, null, null, null, null],
      mace: [null, null, null, null, null],
      axe: [null, null, null, null, null],
      archery: [null, null, null, null, null],
      nature: ['curacion', null, null, null, null],
      arcane: ['chispa', null, null, null, null]
    },
    radialSlots: { food: null, potion: null, utility: 'campfire' },
    activeBuffs: { oakSkinUntil: 0, axeFury: false },
    lastStatus: FREE_EXPLORATION_MODE ? 'Exploración libre' : 'Listo para explorar',
    lastSlopeLabel: 'Llano (Z:7)',
    coord: { lat, lon }
  };
}

export function describeTile(tile) {
  const z = metersToZLevel(tile.meters);
  const res = getTileResource(tile);
  const resTag = res ? ` [Recurso: ${res.name} (${res.id})]` : '';

  if (tile.isAnomaly) {
    return `Ves roca flotante de Aether (${tile.meters} m, Z:${z}).${resTag}`;
  }
  if (tile.elev <= 0 && tile.biome !== 'Banquisa Polar') {
    return `Ves ${tile.biome.toLowerCase()} (${tile.meters} m, Z:7). Requiere barco.${resTag}`;
  }
  if (tile.isLake) {
    return `Ves un lago interior (${tile.meters} m, Z:${z}).${resTag}`;
  }
  if (tile.isRiver) {
    return `Ves un río caudaloso (${tile.meters} m, Z:${z}). Puedes vadearlo.${resTag}`;
  }
  if (tile.elev > 0.54) {
    return `Ves escarpa de cordillera (${tile.meters} m, Z:${z}). Paso bloqueado.${resTag}`;
  }

  const featNames = {
    tree: ' con un roble frondoso',
    birch: ' con un abedul claro',
    pine: ' con un pino alto',
    palm: ' con una palmera costera',
    swampTree: ' con un sauce de pantano',
    acacia: ' con una acacia',
    rock: ' con afloramiento rocoso',
    berryBush: ' con arbusto de bayas',
    mushroom: ' con hongos silvestres',
    reeds: ' con juncales',
    cotton: ' con matas de algodón',
    flax: ' con lino en flor',
    cactus: ' con un cactus del desierto',
    twig: ' con una ramita caída',
    pebble: ' con piedritas sueltas'
  };
  const featText = featNames[tile.feature] || '';
  return `Ves ${tile.biome.toLowerCase()}${featText} (${tile.meters} m, Z:${z}).${resTag}`;
}

export function hasColdProtection(inv) {
  if (!inv) return false;
  return (
    inv.equippedArmor === 'capa_elfica' ||
    inv.equippedArmor === 'chaleco_lobo' ||
    (inv.bag?.capa_elfica || 0) > 0 ||
    (inv.bag?.chaleco_lobo || 0) > 0
  );
}

export function evaluateStep(currTile, nextTile, inv = null, realisticStamina = false, opts = null) {
  const deltaMeters = nextTile.meters - currTile.meters;
  const nextZ = metersToZLevel(nextTile.meters);
  const hasClimb = !!(inv && (inv.equippedTool === 'equipo_escalada' || (inv.bag?.equipo_escalada || 0) > 0));
  // Montura trepadora (Cabra montesa): sube la roca alta sin Cuerda ni Crampones.
  const climbMount = Boolean(opts && opts.climbMount);
  const hasRaft = !!(inv && (inv.equippedTool === 'balsa_madera' || (inv.bag?.balsa_madera || 0) > 0));
  const useStam = realisticStamina || !FREE_EXPLORATION_MODE;

  if (nextTile.isLake) {
    if (hasRaft) {
      return {
        allowed: true,
        cost: useStam ? 2 : 0,
        zLevel: 7,
        slopeLabel: 'Lago (Balsa)',
        status: 'Navegando lago en Balsa Portátil'
      };
    }
    return {
      allowed: false,
      cost: 0,
      zLevel: metersToZLevel(currTile.meters),
      slopeLabel: 'Lago profundo',
      status: 'Lago profundo — requiere 🛶 Balsa Portátil'
    };
  }

  if (nextTile.elev <= 0 && !nextTile.isAnomaly && nextTile.biome !== 'Banquisa Polar') {
    if (currTile.walkable) {
      return {
        allowed: false,
        cost: 0,
        zLevel: metersToZLevel(currTile.meters),
        slopeLabel: 'Costa (Z:7)',
        status: 'Costa del océano — requiere barco'
      };
    }
    return {
      allowed: true,
      cost: 0,
      zLevel: 7,
      slopeLabel: 'Nadando a tierra',
      status: 'Buscando costa firme'
    };
  }

  if (nextTile.feature === 'cliff_wall') {
    return {
      allowed: false,
      cost: 0,
      zLevel: metersToZLevel(currTile.meters),
      slopeLabel: `Pared rocosa (${nextTile.meters} m)`,
      status: 'Pared de montaña infranqueable — buscá el sendero'
    };
  }

  if (nextTile.elev > 0.54 && !nextTile.isAnomaly && !nextTile.isPass) {
    if (hasClimb) {
      return {
        allowed: true,
        cost: useStam ? 3 : 0,
        zLevel: nextZ,
        slopeLabel: `Cima (${nextTile.meters} m)`,
        status: 'Escalando cima con Cuerda y Crampones'
      };
    }
    if (climbMount) {
      return {
        allowed: true,
        cost: useStam ? 2 : 0,
        zLevel: nextZ,
        slopeLabel: `Cima (${nextTile.meters} m)`,
        status: 'Trepa la roca alta con la Cabra montesa'
      };
    }
    return {
      allowed: false,
      cost: 0,
      zLevel: metersToZLevel(currTile.meters),
      slopeLabel: `Escarpa (${nextTile.meters} m)`,
      status: 'Cordillera infranqueable — requiere 🧗 Cuerda y Crampones'
    };
  }

  if (Math.abs(deltaMeters) > 140) {
    if (hasClimb && Math.abs(deltaMeters) <= 260) {
      return {
        allowed: true,
        cost: useStam ? 3 : 0,
        zLevel: nextZ,
        slopeLabel: `Escalada (${deltaMeters > 0 ? '+' : ''}${deltaMeters} m)`,
        status: 'Superando escarpa con Cuerda y Crampones'
      };
    }
    if (climbMount && Math.abs(deltaMeters) <= 260) {
      return {
        allowed: true,
        cost: useStam ? 2 : 0,
        zLevel: nextZ,
        slopeLabel: `Escalada (${deltaMeters > 0 ? '+' : ''}${deltaMeters} m)`,
        status: 'Superando la escarpa con la Cabra montesa'
      };
    }
    return {
      allowed: false,
      cost: 0,
      zLevel: metersToZLevel(currTile.meters),
      slopeLabel: `Acantilado (${deltaMeters > 0 ? '+' : ''}${deltaMeters} m)`,
      status: 'Desnivel demasiado abrupto'
    };
  }

  if (nextTile.isRiver) {
    return {
      allowed: true,
      cost: FREE_EXPLORATION_MODE ? 0 : 5,
      zLevel: nextZ,
      slopeLabel: `Río (Z:${nextZ})`,
      status: 'Vadeando río'
    };
  }

  let cost = 1;
  let slopeLabel = `Llano (Z:${nextZ})`;
  let status = 'Paso firme';

  if (deltaMeters >= 25) {
    cost = 4;
    slopeLabel = `Subiendo (+${deltaMeters}m, Z:${nextZ})`;
    status = 'Ascenso';
  } else if (deltaMeters >= 8) {
    cost = 2;
    slopeLabel = `Ladera (+${deltaMeters}m, Z:${nextZ})`;
    status = 'Subiendo';
  } else if (deltaMeters <= -25) {
    cost = 2;
    slopeLabel = `Bajando (${deltaMeters}m, Z:${nextZ})`;
    status = 'Descenso';
  }

  return {
    allowed: true,
    cost: FREE_EXPLORATION_MODE ? 0 : cost,
    zLevel: nextZ,
    slopeLabel,
    status
  };
}

export function restPlayer(player) {
  player.stamina = player.maxStamina;
  player.mana = player.maxMana;
  player.lastStatus = 'Descansado';
}

export const SKILL_DEFS = [
  { key: 'sword', name: 'Espada', icon: '⚔️' },
  { key: 'mace', name: 'Maza', icon: '🔨' },
  { key: 'axe', name: 'Hacha', icon: '🪓' },
  { key: 'archery', name: 'Arquería', icon: '🏹' },
  { key: 'shield', name: 'Escudo', icon: '🛡️' },
  { key: 'nature', name: 'Mag. Natural', icon: '🌿' },
  { key: 'arcane', name: 'Mag. Elemental', icon: '🔮' }
];

export const WEAPON_TYPE_META = {
  unarmed: { label: 'Sin arma', icon: '✊' },
  sword: { label: 'Espada', icon: '⚔️' },
  mace: { label: 'Maza', icon: '🔨' },
  axe: { label: 'Hacha', icon: '🪓' },
  archery: { label: 'Arquería', icon: '🏹' },
  nature: { label: 'Vara (Druida)', icon: '🌿' },
  arcane: { label: 'Báculo (Mago)', icon: '🔮' }
};

export const ABILITY_CATALOG = {
  corte_preciso: {
    id: 'corte_preciso',
    name: 'Corte Preciso',
    icon: '⚔️',
    weaponTypes: ['sword'],
    skillKey: 'sword',
    element: '⚔️ Físico', kind: 'instant_melee',
    staminaCost: 4,
    manaCost: 0,
    cooldownMs: 2400,
    desc: 'Estocada certera (+40% daño)',
    teacherHint: 'Garen en Puerto Alba (10 💰)'
  },
  estocada_relampago: {
    id: 'estocada_relampago',
    name: 'Estocada Veloz',
    icon: '💨',
    weaponTypes: ['sword'],
    skillKey: 'sword',
    element: '⚔️ Físico', kind: 'instant_dash',
    staminaCost: 6,
    manaCost: 0,
    cooldownMs: 3800,
    desc: 'Alcanza hasta 2.5 pasos (+25% daño)',
    teacherHint: 'Garen en Puerto Alba (18 💰)'
  },
  golpe_demoledor: {
    id: 'golpe_demoledor',
    name: 'Golpe Demoledor',
    icon: '💥',
    weaponTypes: ['mace'],
    skillKey: 'mace',
    element: '⚔️ Físico', kind: 'instant_crush',
    staminaCost: 5,
    manaCost: 0,
    cooldownMs: 3200,
    desc: 'Impacto pesado (+55% daño y empuje)',
    teacherHint: 'Brokk en Forja Alta (12 💰)'
  },
  temblor_yunque: {
    id: 'temblor_yunque',
    name: 'Temblor de Yunque',
    icon: '🌋',
    weaponTypes: ['mace'],
    skillKey: 'mace',
    element: '⚔️ Físico', kind: 'instant_aoe',
    staminaCost: 8,
    manaCost: 0,
    cooldownMs: 4800,
    desc: 'Onda expansiva en área alrededor',
    teacherHint: 'Brokk en Forja Alta (20 💰)'
  },
  tajo_amplio: {
    id: 'tajo_amplio',
    name: 'Tajo Amplio',
    icon: '🪓',
    weaponTypes: ['axe'],
    skillKey: 'axe',
    element: '⚔️ Físico', kind: 'instant_aoe',
    staminaCost: 5,
    manaCost: 0,
    cooldownMs: 3000,
    desc: 'Golpea a todas las criaturas cercanas',
    teacherHint: 'Brokk en Forja Alta (12 💰)'
  },
  furia_berserker: {
    id: 'furia_berserker',
    name: 'Furia de Hacha',
    icon: '🩸',
    weaponTypes: ['axe'],
    skillKey: 'axe',
    element: '⚔️ Físico', kind: 'instant_fury',
    staminaCost: 7,
    manaCost: 0,
    cooldownMs: 5000,
    desc: 'Próximo golpe con +70% daño',
    teacherHint: 'Brokk en Forja Alta (18 💰)'
  },
  disparo_potente: {
    id: 'disparo_potente',
    name: 'Disparo Potente',
    icon: '🎯',
    weaponTypes: ['archery'],
    skillKey: 'archery',
    element: '🏹 Físico', kind: 'instant_shot',
    staminaCost: 5,
    manaCost: 0,
    cooldownMs: 2800,
    desc: 'Flecha perforante (+50% daño)',
    teacherHint: 'Faelar en Senda Silvana (12 💰)'
  },
  lluvia_flechas: {
    id: 'lluvia_flechas',
    name: 'Lluvia de Flechas',
    icon: '🏹',
    weaponTypes: ['archery'],
    skillKey: 'archery',
    element: '🏹 Físico', kind: 'instant_volley',
    staminaCost: 8,
    manaCost: 0,
    cooldownMs: 4800,
    desc: 'Dispara a hasta 3 enemigos en rango',
    teacherHint: 'Faelar en Senda Silvana (20 💰)'
  },
  curacion: {
    id: 'curacion',
    name: 'Curación Menor',
    icon: '💚',
    weaponTypes: ['nature'],
    skillKey: 'nature',
    element: '💚 Curación', kind: 'instant_heal',
    staminaCost: 0,
    manaCost: 10,
    cooldownMs: 1200,
    desc: 'Restaura vida (escala con Mag. Natural)',
    teacherHint: 'Vara de Savia o Templos (12 💰)'
  },
  espinas_vivas: {
    id: 'espinas_vivas',
    name: 'Látigo de Espinas',
    icon: '🌿',
    weaponTypes: ['nature'],
    skillKey: 'nature',
    element: '🌿 Naturaleza', kind: 'instant_nature_shot',
    staminaCost: 0,
    manaCost: 7,
    cooldownMs: 1800,
    desc: 'Proyectil natural (+6 ❤️ al golpear)',
    teacherHint: 'Sylva / Aelar en Senda Silvana (14 💰)'
  },
  piel_roble: {
    id: 'piel_roble',
    name: 'Piel de Roble',
    icon: '🌳',
    weaponTypes: ['nature'],
    skillKey: 'nature',
    element: '🌿 Naturaleza', kind: 'instant_buff_oak',
    staminaCost: 0,
    manaCost: 12,
    cooldownMs: 6000,
    desc: 'Cura leve + escudo natural por 20s',
    teacherHint: 'Aelar en Senda Silvana (20 💰)'
  },
  chispa: {
    id: 'chispa',
    name: 'Chispa Arcana',
    icon: '⚡',
    weaponTypes: ['arcane'],
    skillKey: 'arcane',
    element: '⚡ Energía', kind: 'instant_spark',
    staminaCost: 0,
    manaCost: 8,
    cooldownMs: 1600,
    desc: 'Descarga arcana a distancia (más fuerte que el ataque básico del báculo)',
    teacherHint: 'Báculo Elemental o Lyra (10 💰)'
  },
  bola_fuego: {
    id: 'bola_fuego',
    name: 'Bola de Fuego',
    icon: '🔥',
    weaponTypes: ['arcane'],
    skillKey: 'arcane',
    element: '🔥 Fuego', kind: 'instant_fireball',
    staminaCost: 0,
    manaCost: 12,
    cooldownMs: 3200,
    desc: 'Proyectil simple de fuego a distancia',
    teacherHint: 'Lyra (18 💰) o Báculo de Brasas'
  },
  rayo_tormenta: {
    id: 'rayo_tormenta',
    name: 'Rayo Arcano',
    icon: '🌩️',
    weaponTypes: ['arcane'],
    skillKey: 'arcane',
    element: '⚡ Energía', kind: 'instant_lightning',
    staminaCost: 0,
    manaCost: 15,
    cooldownMs: 4000,
    desc: 'Descarga elemental de alto impacto',
    teacherHint: 'Chamán Orco (tregua) o Lyra (26 💰)'
  }
};

export const TRADE_DEFS = [
  { key: 'gathering', name: 'Recolección', icon: '🌿' },
  { key: 'logging', name: 'Tala', icon: '🪓' },
  { key: 'mining', name: 'Minería', icon: '⛏️' },
  { key: 'fishing', name: 'Pesca', icon: '🎣' },
  { key: 'smithing', name: 'Herrería', icon: '⚒️' },
  { key: 'alchemy', name: 'Alquimia', icon: '🧪' },
  { key: 'cooking', name: 'Cocina', icon: '🍳' },
  { key: 'textil', name: 'Textil', icon: '🧵' },
  { key: 'leatherwork', name: 'Curtiembre', icon: '🥾' }
];

export function getWeaponType(inv, itemsMap = null) {
  if (!inv || !inv.equippedWeapon) return 'unarmed';
  const wId = inv.equippedWeapon;
  if (itemsMap && itemsMap[wId]?.weaponType) return itemsMap[wId].weaponType;
  if (wId === 'espada_hierro' || wId === 'hoja_corta' || wId === 'espada_acero_enano' || wId === 'espada_escama') return 'sword';
  if (wId === 'maza_madera' || wId === 'maza_hierro' || wId === 'martillo_enano' || wId === 'maza_dragon') return 'mace';
  if (wId === 'hacha_orca' || wId === 'hacha_mano' || wId === 'hacha_laberinto' || wId === 'hacha_acero_enano' || wId === 'hacha_hierro') return 'axe';
  if (wId === 'arco_elfico' || wId === 'arco_corto' || wId === 'ballesta_enana' || wId === 'arco_dragon') return 'archery';
  if (wId === 'vara_savia' || wId === 'vara_lianas' || wId === 'vara_musgo') return 'nature';
  if (wId === 'baculo_elemental' || wId === 'baculo_igneo' || wId === 'baculo_plata' || wId === 'baculo_runico' || wId === 'baculo_dragon') return 'arcane';
  return 'unarmed';
}

export function getInnateAbilityForWeapon(inv, itemsMap = null) {
  if (!inv || !inv.equippedWeapon) return null;
  const wId = inv.equippedWeapon;
  if (itemsMap && itemsMap[wId]?.innateSkill) return itemsMap[wId].innateSkill;
  if (wId === 'vara_savia' || wId === 'vara_lianas' || wId === 'vara_musgo') return 'curacion';
  if (wId === 'baculo_elemental' || wId === 'baculo_igneo' || wId === 'baculo_plata' || wId === 'baculo_runico' || wId === 'baculo_dragon') return 'bola_fuego';
  return null;
}

export function getAvailableAbilitiesForWeapon(player, inv, itemsMap = null) {
  ensurePlayerSkills(player);
  const wType = getWeaponType(inv, itemsMap);
  const innate = getInnateAbilityForWeapon(inv, itemsMap);
  const known = new Set(player.knownSpells || []);
  const out = [];
  for (const ab of Object.values(ABILITY_CATALOG)) {
    if (!ab.weaponTypes.includes(wType)) continue;
    const fromWeapon = innate === ab.id;
    const isKnown = known.has(ab.id);
    if (isKnown || fromWeapon) {
      out.push({ ...ab, fromWeapon, isKnown });
    }
  }
  return out;
}

export function ensurePlayerSkills(player) {
  if (!player) return;
  if (!player.skills || typeof player.skills !== 'object') player.skills = {};
  if (player.skills.magic && !player.skills.arcane) {
    player.skills.arcane = { ...player.skills.magic };
  }
  if (player.skills.magic && !player.skills.nature) {
    player.skills.nature = { ...player.skills.magic };
  }
  delete player.skills.magic;
  for (const s of SKILL_DEFS) {
    if (!player.skills[s.key] || typeof player.skills[s.key].level !== 'number') {
      player.skills[s.key] = { level: 1, xp: 0 };
    }
  }
  if (!player.trades || typeof player.trades !== 'object') player.trades = {};
  if (player.trades.gathering) {
    if (!player.trades.logging) player.trades.logging = { ...player.trades.gathering };
    if (!player.trades.mining) player.trades.mining = { ...player.trades.gathering };
    // `gathering` es ahora el oficio Recolección; conservar la progresión anterior.
  }
  for (const t of TRADE_DEFS) {
    if (!player.trades[t.key] || typeof player.trades[t.key].level !== 'number') {
      player.trades[t.key] = { level: 1, xp: 0 };
    }
  }
  if (!Array.isArray(player.knownRecipes) || player.knownRecipes.length === 0) {
    player.knownRecipes = ['hacha_piedra', 'pico_piedra', 'cana_pescar', 'maza_madera', 'hacha_mano', 'arco_corto', 'vara_savia', 'baculo_elemental', 'escudo_madera', 'chaleco_lobo', 'pico_hierro', 'casco_enano', 'arco_elfico', 'capa_elfica', 'tonico_colmillo', 'equipo_escalada', 'balsa_madera'];
  }
  for (const rId of ['pico_piedra', 'cana_pescar', 'flecha', 'casco_cuero', 'tunica_viajero', 'pantalon_tela', 'botas_cuero', 'grebas_lobo', 'escudo_hierro', 'maza_madera', 'hacha_mano', 'arco_corto', 'vara_savia', 'baculo_elemental']) {
    if (!player.knownRecipes.includes(rId)) player.knownRecipes.push(rId);
  }
  // Cocina de pescado: asar lo que se pesca se aprende de entrada (también en guardados viejos).
  for (const rId of ['pescado_asado', 'sardina_asada', 'trucha_asada', 'carpa_asada', 'bagre_asado', 'espinoso_asado', 'bacalao_asado', 'anguila_asada', 'salmon_asado', 'cazon_asado', 'dorado_asado', 'lucio_asado', 'pez_espada_asado', 'pez_hielo_asado', 'esturion_asado', 'pez_luna_asado']) {
    if (!player.knownRecipes.includes(rId)) player.knownRecipes.push(rId);
  }
  // Monturas: señuelos y piezas de montura se saben de entrada (también en guardados viejos).
  for (const rId of ['lazo_cuero', 'cebo_grano', 'montura_cuero', 'manta_montar', 'herraduras']) {
    if (!player.knownRecipes.includes(rId)) player.knownRecipes.push(rId);
  }
  // Base propia: kit de campamento y piedra de retorno se saben de entrada (también en guardados viejos).
  for (const rId of ['kit_campamento', 'piedra_retorno']) {
    if (!player.knownRecipes.includes(rId)) player.knownRecipes.push(rId);
  }
  if (!Array.isArray(player.knownSpells)) {
    player.knownSpells = [];
  }
  if (player.knownSpells.includes('curar')) {
    player.knownSpells = player.knownSpells.map(s => (s === 'curar' ? 'curacion' : s));
    player.knownSpells = Array.from(new Set(player.knownSpells));
  }
  if (!player.weaponHotbars || typeof player.weaponHotbars !== 'object') {
    player.weaponHotbars = {
      unarmed: [null, null, null, null, null],
      sword: [null, null, null, null, null],
      mace: [null, null, null, null, null],
      axe: [null, null, null, null, null],
      archery: [null, null, null, null, null],
      nature: ['curacion', null, null, null, null],
      arcane: ['chispa', null, null, null, null]
    };
  }
  for (const wt of Object.keys(WEAPON_TYPE_META)) {
    if (!Array.isArray(player.weaponHotbars[wt])) {
      player.weaponHotbars[wt] = wt === 'arcane' ? ['chispa', null, null, null, null] : wt === 'nature' ? ['curacion', null, null, null, null] : [null, null, null, null, null];
    }
    while (player.weaponHotbars[wt].length < 5) player.weaponHotbars[wt].push(null);
  }
  if (Array.isArray(player.weaponHotbars.unarmed)) {
    player.weaponHotbars.unarmed = player.weaponHotbars.unarmed.map(id => (id === 'chispa' || id === 'curacion' ? null : id));
  }
  if (!player.radialSlots || typeof player.radialSlots !== 'object') {
    player.radialSlots = { food: null, potion: null, utility: 'campfire' };
  }
  if (!player.radialSlots.utility) player.radialSlots.utility = 'campfire';
  if (!player.activeBuffs || typeof player.activeBuffs !== 'object') {
    player.activeBuffs = { oakSkinUntil: 0, axeFury: false };
  }
  if (!player.activeCombatMode) player.activeCombatMode = 'weapon';
  if (typeof player.chaseMode !== 'boolean') player.chaseMode = true;
  if (typeof player.autoAttack !== 'boolean') player.autoAttack = false;
  if (player.fightStance !== 'offensive' && player.fightStance !== 'defensive' && player.fightStance !== 'balanced') {
    player.fightStance = 'balanced';
  }
  if (typeof player.hunger !== 'number') player.hunger = 100;
  if (typeof player.maxHunger !== 'number') player.maxHunger = 100;
  if (!Array.isArray(player.visitedPorts)) player.visitedPorts = [];
  if (!Array.isArray(player.visitedCaravans)) player.visitedCaravans = [];
  if (player.activeCargo === undefined) player.activeCargo = null;
  if (!player.cargoCooldowns || typeof player.cargoCooldowns !== 'object') player.cargoCooldowns = {};
  if (!player.reputation || typeof player.reputation !== 'object') player.reputation = { humans: 20, elves: 10, dwarves: 10, orcs: -50 };
  if (typeof player.orcsSlain !== 'number') player.orcsSlain = 0;
  if (typeof player.orcsClaimed !== 'number') player.orcsClaimed = 0;
}

export function grantTradeXp(player, tradeKey, amount = 6) {
  ensurePlayerSkills(player);
  const tr = player.trades[tradeKey];
  if (!tr) return { leveledUp: false };
  tr.xp += amount;
  let leveledUp = false;
  while (tr.xp >= getSkillXpToNext(tr.level)) {
    tr.xp -= getSkillXpToNext(tr.level);
    tr.level += 1;
    leveledUp = true;
  }
  return { leveledUp, level: tr.level, tradeKey };
}

export function getSkillXpToNext(level = 1) {
  return 20 + (level - 1) * 15;
}

export function grantSkillXp(player, skillKey, amount = 5) {
  ensurePlayerSkills(player);
  const sk = player.skills[skillKey];
  if (!sk) return { leveledUp: false };
  sk.xp += amount;
  let leveledUp = false;
  while (sk.xp >= getSkillXpToNext(sk.level)) {
    sk.xp -= getSkillXpToNext(sk.level);
    sk.level += 1;
    leveledUp = true;
    if (skillKey === 'arcane' || skillKey === 'nature') {
      const gain = skillKey === 'arcane' ? 5 : 4;
      player.maxMana += gain;
      player.mana = Math.min(player.maxMana, player.mana + gain);
    }
  }
  return { leveledUp, level: sk.level, skillKey };
}

export function getWeaponSkillKey(inv) {
  if (!inv) return null;
  const wt = getWeaponType(inv);
  return wt === 'unarmed' ? null : wt;
}

export function getShieldDefenseBonus(player, inv) {
  if (!inv || (!inv.equippedShield && inv.equippedArmor !== 'escudo_madera')) return 0;
  ensurePlayerSkills(player);
  const lvl = player.skills.shield.level || 1;
  return Math.floor((lvl - 1) / 2);
}

/** Estancia de combate estilo Tibia: ofensivo / medio / defensivo */
export const FIGHT_STANCES = {
  offensive: {
    id: 'offensive',
    label: 'Ofensivo',
    icon: '⚔️',
    atkMul: 1.22,
    defBonus: -1,
    desc: 'Más daño, menos defensa'
  },
  balanced: {
    id: 'balanced',
    label: 'Medio',
    icon: '⚖️',
    atkMul: 1.0,
    defBonus: 0,
    desc: 'Equilibrio entre ataque y defensa'
  },
  defensive: {
    id: 'defensive',
    label: 'Defensivo',
    icon: '🛡️',
    atkMul: 0.78,
    defBonus: 2,
    desc: 'Menos daño, más defensa'
  }
};

export function getFightStance(player) {
  const id = player?.fightStance;
  return FIGHT_STANCES[id] || FIGHT_STANCES.balanced;
}

export function getStanceAttackMultiplier(player) {
  return getFightStance(player).atkMul;
}

/**
 * Bonus (o penalización) de defensa por estancia.
 * Con escudo equipado el modo defensivo rinde más; el ofensivo es más arriesgado.
 */
export function getStanceDefenseBonus(player, inv) {
  const stance = getFightStance(player);
  const hasShield = Boolean(inv?.equippedShield || inv?.equippedArmor === 'escudo_madera');
  if (stance.id === 'offensive') return hasShield ? -1 : 0;
  if (stance.id === 'defensive') return hasShield ? 3 : 2;
  return hasShield ? 1 : 0;
}

export function cycleFightStance(player) {
  const order = ['offensive', 'balanced', 'defensive'];
  const cur = player.fightStance || 'balanced';
  const idx = order.indexOf(cur);
  player.fightStance = order[(idx + 1) % order.length];
  return getFightStance(player);
}

export function getPlayerAttackRange(inv, player = null) {
  const wt = getWeaponType(inv);
  if (wt === 'archery') return inv?.equippedWeapon === 'arco_corto' ? 4.4 : 5.2;
  // Vara / báculo: ataque básico siempre a distancia
  if (wt === 'arcane' || wt === 'nature') return 4.6;
  return 1.65;
}

export function getPlayerAttackDamage(player, inv) {
  ensurePlayerSkills(player);
  const lvl = Math.max(1, player.level || 1);
  // Puños: 5 + 1 por nivel. El arma suma su bonus multiplicado por el nivel (1 + 15% por nivel):
  // así, a nivel alto, el arma importa de verdad y pelear sin arma no alcanza contra bichos de nivel alto.
  let dmg = 5 + (lvl - 1);
  const weaponScale = 1 + 0.15 * (lvl - 1);
  const wId = inv?.equippedWeapon;
  let weaponBonus = 0;
  // Escalón 5 (Nv.25+): armas de escama de dragón
  if (wId === 'espada_escama' || wId === 'maza_dragon' || wId === 'arco_dragon') weaponBonus = 15;
  else if (wId === 'baculo_dragon') weaponBonus = 14;
  else if (wId === 'hacha_laberinto') weaponBonus = 14;
  else if (wId === 'martillo_enano') weaponBonus = 12;
  else if (wId === 'hacha_acero_enano') weaponBonus = 11;
  else if (wId === 'ballesta_enana') weaponBonus = 11;
  else if (wId === 'hacha_orca') weaponBonus = 10;
  else if (wId === 'arco_elfico') weaponBonus = 10;
  else if (wId === 'espada_acero_enano') weaponBonus = 10;
  else if (wId === 'baculo_runico') weaponBonus = 10;
  else if (wId === 'vara_musgo') weaponBonus = 10;
  else if (wId === 'maza_hierro') weaponBonus = 8;
  else if (wId === 'espada_hierro') weaponBonus = 7;
  else if (wId === 'hacha_hierro') weaponBonus = 7;
  else if (wId === 'vara_lianas') weaponBonus = 7;
  else if (wId === 'baculo_plata') weaponBonus = 7;
  else if (wId === 'baculo_igneo') weaponBonus = 6;
  else if (wId === 'arco_corto') weaponBonus = 5;
  else if (wId === 'hacha_mano') weaponBonus = 5;
  else if (wId === 'maza_madera') weaponBonus = 4;
  else if (wId === 'hoja_corta') weaponBonus = 4;
  else if (wId === 'baculo_elemental') weaponBonus = 3;
  else if (wId === 'vara_savia') weaponBonus = 3;
  dmg += weaponBonus * weaponScale;

  // Curtiembre: el cuero de arquero (reforzado o de oso) suma un pequeño bono a distancia
  if (wId === 'arco_elfico' || wId === 'arco_corto' || wId === 'ballesta_enana' || wId === 'arco_dragon') {
    if (inv?.equippedArmor === 'coleto_cuero' || inv?.equippedArmor === 'coleto_oso') dmg += 1;
    if (inv?.equippedHead === 'capucha_cuero_ref' || inv?.equippedHead === 'capucha_oso') dmg += 1;
    // Cuero de Dragón (Nv.25+): +2 🏹 por pieza, como declara su `rangedPower`
    if (inv?.equippedArmor === 'coleto_escama') dmg += 2;
    if (inv?.equippedHead === 'capucha_escama_cuero') dmg += 2;
  }

  const skKey = getWeaponSkillKey(inv);
  if (skKey && player.skills[skKey]) {
    dmg += Math.max(0, player.skills[skKey].level - 1);
  }
  if ((player.hunger ?? 100) <= 0) dmg = Math.max(2, dmg - 2);
  const stanceMul = getStanceAttackMultiplier(player);
  if (stanceMul !== 1) dmg = Math.max(1, Math.round(dmg * stanceMul));
  return Math.max(1, Math.round(dmg));
}

export function getSpellDamage(player, branch = 'arcane', bonus = 0) {
  ensurePlayerSkills(player);
  const mLvl = player.skills[branch]?.level || 1;
  let dmg = 7 + (mLvl - 1) * 2 + Math.floor((player.level - 1) * 1.5) + (bonus || 0);
  const stanceMul = getStanceAttackMultiplier(player);
  if (stanceMul !== 1) dmg = Math.max(1, Math.round(dmg * stanceMul));
  return dmg;
}

export function getHealSpellAmount(player) {
  ensurePlayerSkills(player);
  const nLvl = player.skills.nature?.level || 1;
  return 22 + (nLvl - 1) * 5;
}

export function grantXp(player, amount) {
  player.xp += amount;
  let leveledUp = false;
  while (player.xp >= player.xpToNext) {
    player.xp -= player.xpToNext;
    player.level += 1;
    player.xpToNext = Math.round(player.xpToNext * 1.35);
    player.maxHp += 15;
    player.hp = player.maxHp;
    leveledUp = true;
  }
  return { leveledUp, level: player.level };
}

// ---------------------------------------------------------------------------
// Defensa con rendimientos decrecientes: la defensa ya no resta punto por punto
// (con 20 de defensa y bichos de 12 de ataque el daño quedaba en el mínimo de 1).
// Ahora mitiga un porcentaje: def / (def + DEFENSE_SOFTNESS).
//   5 de defensa → 25%   ·   11 (cuero completo) → 42%   ·   18 (placas) → 55%   ·   30 → 67%
// ---------------------------------------------------------------------------
export const DEFENSE_SOFTNESS = 15;

export function getDefenseMitigation(def = 0) {
  const d = Math.max(0, Number(def) || 0);
  return d / (d + DEFENSE_SOFTNESS);
}

/** Daño final que entra tras la defensa (siempre al menos 1). */
export function getIncomingDamage(rawAtk, def = 0) {
  const raw = Math.max(0, Number(rawAtk) || 0);
  return Math.max(1, Math.round(raw * (1 - getDefenseMitigation(def))));
}


export function getAbilityEstimatedEffect(player, inv, ab) {
  if (!ab) return '';
  ensurePlayerSkills(player);
  const baseDmg = getPlayerAttackDamage(player, inv);
  if (ab.kind === 'instant_heal') return `Cura ~${getHealSpellAmount(player)} ❤️`;
  if (ab.kind === 'instant_buff_oak') return `Cura ~${12 + (player.skills.nature?.level || 1) * 2} ❤️ + Escudo 20s`;
  if (ab.kind === 'instant_nature_shot') return `Daño ~${getSpellDamage(player, 'nature') + 3} · +6 ❤️`;
  if (ab.kind === 'instant_fireball') return `Daño ~${getSpellDamage(player, 'arcane') + 5}`;
  if (ab.kind === 'instant_lightning') return `Daño ~${Math.round(getSpellDamage(player, 'arcane') * 1.55)}`;
  if (ab.kind === 'instant_spark') return `Daño ~${getSpellDamage(player, 'arcane') + 2}`;
  if (ab.kind === 'instant_melee') return `Daño ~${Math.round(baseDmg * 1.4)}`;
  if (ab.kind === 'instant_dash') return `Daño ~${Math.round(baseDmg * 1.25)}`;
  if (ab.kind === 'instant_crush') return `Daño ~${Math.round(baseDmg * 1.55)}`;
  if (ab.kind === 'instant_aoe') return `Daño ~${Math.round(baseDmg * 1.2)} c/u`;
  if (ab.kind === 'instant_fury') return `+70% próximo golpe`;
  if (ab.kind === 'instant_shot') return `Daño ~${Math.round(baseDmg * 1.5)} (1 🏹)`;
  if (ab.kind === 'instant_volley') return `Daño ~${Math.round(baseDmg * 1.1)} ×3 (3 🏹)`;
  return '';
}
