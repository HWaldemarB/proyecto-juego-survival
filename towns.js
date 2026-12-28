import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';
import { getUrbanTier } from './economy.js';

/**
 * Plantillas de ciudades y fortalezas estilo Tibia con edificios entrables,
 * pisos interiores, NPCs comerciales, Templos, escaleras subterráneas (Forja Alta)
 * y fortalezas hostiles (Krag-Mor).
 */
const PUERTO_ALBA_GRID = [
  '                              ',
  '  #######  ########  #####    ',
  '  #11B11#  #44S444#  #2M2#    ',
  '  #1CCC1#  #444444#  #22T#    ',
  '  #11111#  #444444#  ##D##    ',
  '  ###D###  ###DD###  .....    ',
  '  ..F.......F......F......    ',
  '  .................W......    ',
  '  ###P###  ########.......    ',
  '  #22222#  #22R22T#..======== ',
  '  #2CCC2#  #2CCC22#..========V',
  '  #22222#  #2222TR#..======== ',
  '  ###D###  ###D####.......    ',
  '  ..F.......F......F...       ',
  ' ......................       ',
  ' .#######..#####     ..       ',
  ' .#33333#..#2M2#     ..       ',
  ' .#3CCC3#..#22T#     ..       ',
  ' .#33A33#..##D##              ',
  ' .###D###........             ',
  ' .......F                     ',
  ' .#####                       ',
  ' .#2C2#                       ',
  ' .#222#                       ',
  ' .##D##                       ',
  ' ......                       ',
  ' .H....                       ',
  '  ffGff                       ',
  '  fhphf                       ',
  '  fpppf                       ',
  '  fpkjf                       ',
  '  fffff                       ',
];

const FORJA_ALTA_SURFACE = [
  '%%              %%%%%%%',
  '%%  ##########  %%%%%%%',
  '%%  #55F55F55#  %%%%%%%',
  '%%  #555>5555#  %%%%%%%',
  '%%  #55555555#  %%%%%%%',
  '%%  ####DD####  %%%%%%%',
  '%% ..F......F..        ',
  '%% ............W       ',
  '%% ..F......F..   %%%%%',
  '%%%%%.....%%%%%%%%%%%%%',
  '%%%%%..F...%%%%%%%%%%%%',
  '..........%%%%%%%%%%%%%',
  '..........F...%%%%%%%%%',
  '%%%%%%%.......%%%%%%%%%',
  '%%%%%%%.......%%%%%%%%%'
];

const FORJA_ALTA_UNDERGROUND = [
  '                          ',
  '  ######################  ',
  '  #555F555555555555F555#  ',
  '  #55555^55555555555555#  ',
  '  #55555555555555555555#  ',
  '  #55########55########5# ',
  '  #55#44S444#55#55A555#5# ',
  '  #55#444444#55#5CCC55#5# ',
  '  #55#444444#55#555555#5# ',
  '  #55###DD###55###DD###5# ',
  '  #55F.......55......F55# ',
  '  #555555555555555555555# ',
  '  #55########55########5# ',
  '  #55#22R22T#55#555555#5# ',
  '  #55#2CCC22#55#55M555#5# ',
  '  #55#2222TR#55#555T55#5# ',
  '  #55###DD###55###DD###5# ',
  '  #555F......55.....F555# ',
  '  ######################  ',
  '                          '
];

const LORIEN_GRID = [
  '                          ',
  '  #######  ########       ',
  '  #44S44#  #77P777#       ',
  '  #44444#  #7CCC77#       ',
  '  #44444#  #777777#       ',
  '  ###D###  ###D####       ',
  '  88F888888888FW888       ',
  '  88888888888888888       ',
  '  #######  ########       ',
  '  #77A77#  #77R77T#       ',
  '  #7CCC7#  #777777#       ',
  '  #77777#  #7777TR#       ',
  '  ###D###  ###D####       ',
  '  88F888888888F8888       ',
  '                          '
];

const KRAG_MOR_GRID = [
  '                      ',
  '  ##################  ',
  '  #66F6666666666F66#  ',
  '  #66O66#######6O66#  ',
  '  #66666#22B22#6666#  ',
  '  #66666#22222#6666#  ',
  '  #66F66###D###6F66#  ',
  '  #6666666666666666#  ',
  '  #66O66666F6666O66#  ',
  '  #6666666666666666#  ',
  '  #######DDD########  ',
  '                      '
];

// NPC de mostrador que caminan de verdad dentro de su puesto (1-2 tiles a un costado y vuelven).
const TOWN_NPC_WALKERS = new Set(['Aldric', 'Lyra', 'Bram', 'Garen', 'Mateo', 'Durin', 'Lirien', 'Bofur', 'Ramón']);
const TOWN_NPC_WALK_MS_PER_TILE = 1050;


const TOWN_CONFIGS = {
  humans: {
    anchorOffsetX: 22,
    anchorOffsetY: 10,
    isSafeZone: true,
    wallStyle: 'stone',
    buildings: {
      bank: { id: 'bank', name: 'Banco y Depósito', rx: [2, 8], ry: [1, 5], roofColor: '#1e3a8a' },
      temple: { id: 'temple', name: 'Templo de la Luz', rx: [11, 18], ry: [1, 5], roofColor: '#ca8a04' },
      house2: { id: 'house2', name: 'Casa del Carpintero', rx: [21, 25], ry: [1, 4], roofColor: '#4338ca' },
      potions: { id: 'potions', name: 'Tienda de Pociones', rx: [2, 8], ry: [8, 12], roofColor: '#581c87' },
      tavern: { id: 'tavern', name: 'Taberna El Ancla', rx: [11, 18], ry: [8, 12], roofColor: '#991b1b' },
      armory: { id: 'armory', name: 'Herrería y Armaduras', rx: [2, 8], ry: [15, 19], roofColor: '#7c2d12' },
      house1: { id: 'house1', name: 'Casa del Pescador', rx: [11, 15], ry: [15, 18], roofColor: '#0f766e' },
      stable: { id: 'stable', name: 'Caballeriza El Herradero', rx: [2, 6], ry: [21, 24], roofColor: '#8a5a2b' }
    },
    npcs: [
      { id: 'npc_banker', name: 'Aldric', role: 'Banquero', buildingId: 'bank', lx: 5, ly: 2, color: '#eab308' },
      { id: 'npc_priest', name: 'Elowen', role: 'Sacerdote', buildingId: 'temple', lx: 15, ly: 3, color: '#fef08a' },
      { id: 'npc_alchemist', name: 'Lyra', role: 'Alquimista', buildingId: 'potions', lx: 5, ly: 9, color: '#a855f7' },
      { id: 'npc_innkeeper', name: 'Bram', role: 'Tabernero', buildingId: 'tavern', lx: 13, ly: 9, color: '#ef4444' },
      { id: 'npc_smith', name: 'Garen', role: 'Herrero', buildingId: 'armory', lx: 5, ly: 18, color: '#f97316' },
      { id: 'npc_captain', name: 'Mareo', role: 'Capitán', buildingId: null, lx: 27, ly: 10, color: '#0ea5e9' },
      { id: 'npc_fisherman', name: 'Tomás', role: 'Pescador del Muelle', buildingId: null, lx: 23, ly: 9, color: '#0284c7' },
      // Néstor: barquero del muelle. Lleva a la isla propia y de vuelta.
      { id: 'npc_barquero', name: 'Néstor', role: 'Barquero', buildingId: null, lx: 24, ly: 10, color: '#0ea5e9' },
      { id: 'npc_caravan', name: 'Jarek', role: 'Maestro de Caravanas', buildingId: null, lx: 20, ly: 7, color: '#d97706' },
      // Ramón espera en la yarda, al este de la puerta: su tile nunca tapa la entrada al establo
      // ni el paso de la yarda al corredor oeste (lx 1), aunque él camine de costado.
      { id: 'npc_stable', name: 'Ramón', role: 'Caballerizo', buildingId: null, lx: 5, ly: 25, color: '#a16207' }
    ],
    villagers: [
      { id: 'tv_1', role: 'Pescador', lx: 23, ly: 9 },
      { id: 'tv_2', role: 'Pescador', lx: 25, ly: 11 },
      { id: 'tv_3', role: 'Vecina', lx: 9, ly: 6 },
      { id: 'tv_4', role: 'Mercader', lx: 14, ly: 7 },
      { id: 'tv_5', role: 'Guardia', lx: 10, ly: 13 },
      { id: 'tv_6', role: 'Marinero', lx: 21, ly: 10 },
      { id: 'tv_7', role: 'Vecino', lx: 6, ly: 14 },
      { id: 'tv_8', role: 'Carpintero', lx: 22, ly: 6 }
    ]
  },
  dwarves_0: {
    anchorOffsetX: 9,
    anchorOffsetY: 5,
    isSafeZone: true,
    wallStyle: 'dwarf_stone',
    buildings: {
      gate: { id: 'gate', name: 'Pórtico de Forja Alta', rx: [4, 13], ry: [1, 5], roofColor: '#78350f' }
    },
    npcs: [
      { id: 'npc_caravan', name: 'Dain', role: 'Maestro de Caravanas', buildingId: null, lx: 13, ly: 7, color: '#d97706' }
    ],
    villagers: [
      { id: 'dv_s1', role: 'Guardia Enano', lx: 5, ly: 7 },
      { id: 'dv_s2', role: 'Minero', lx: 11, ly: 7 },
      { id: 'dv_s3', role: 'Guardia Enano', lx: 8, ly: 8 }
    ]
  },
  dwarves_neg1: {
    anchorOffsetX: 9,
    anchorOffsetY: 5,
    isSafeZone: true,
    isUnderground: true,
    wallStyle: 'dwarf_stone',
    buildings: {
      temple_dwarf: { id: 'temple_dwarf', name: 'Templo de la Roca', rx: [5, 12], ry: [5, 9], roofColor: '#ca8a04' },
      forge_dwarf: { id: 'forge_dwarf', name: 'Gran Forja Enana', rx: [15, 22], ry: [5, 9], roofColor: '#b45309' },
      tavern_dwarf: { id: 'tavern_dwarf', name: 'Taberna del Yunque', rx: [5, 12], ry: [12, 16], roofColor: '#991b1b' },
      hall_dwarf: { id: 'hall_dwarf', name: 'Barraca Minera', rx: [15, 22], ry: [12, 16], roofColor: '#475569' }
    },
    npcs: [
      { id: 'npc_dwarf_priest', name: 'Thorek', role: 'Sacerdote Rúnico', buildingId: 'temple_dwarf', lx: 10, ly: 6, color: '#fde047' },
      { id: 'npc_dwarf_smith', name: 'Brokk', role: 'Maestro Forjador', buildingId: 'forge_dwarf', lx: 19, ly: 6, color: '#f97316' },
      { id: 'npc_dwarf_innkeeper', name: 'Durin', role: 'Tabernero Enano', buildingId: 'tavern_dwarf', lx: 7, ly: 13, color: '#dc2626' }
    ],
    villagers: [
      { id: 'dv_u1', role: 'Minero', lx: 7, ly: 11 },
      { id: 'dv_u2', role: 'Forjador', lx: 17, ly: 11 },
      { id: 'dv_u3', role: 'Guardia Enano', lx: 13, ly: 10 },
      { id: 'dv_u4', role: 'Minero', lx: 20, ly: 11 },
      { id: 'dv_u5', role: 'Vecino Enano', lx: 9, ly: 17 },
      { id: 'dv_u6', role: 'Guardia Enano', lx: 18, ly: 17 }
    ]
  },
  elves: {
    anchorOffsetX: 11,
    anchorOffsetY: 7,
    isSafeZone: true,
    wallStyle: 'elf_trunk',
    buildings: {
      temple_elf: { id: 'temple_elf', name: 'Santuario del Árbol Blanco', rx: [2, 8], ry: [1, 5], roofColor: '#15803d' },
      potions_elf: { id: 'potions_elf', name: 'Herbolario del Claro', rx: [11, 18], ry: [1, 5], roofColor: '#166534' },
      armory_elf: { id: 'armory_elf', name: 'Arquería Senda Silvana', rx: [2, 8], ry: [8, 12], roofColor: '#14532d' },
      tavern_elf: { id: 'tavern_elf', name: 'Posada de la Copa', rx: [11, 18], ry: [8, 12], roofColor: '#3f6212' }
    },
    npcs: [
      { id: 'npc_elf_priest', name: 'Aelar', role: 'Sacerdotisa', buildingId: 'temple_elf', lx: 6, ly: 2, color: '#86efac' },
      { id: 'npc_elf_alchemist', name: 'Sylva', role: 'Herbolaria', buildingId: 'potions_elf', lx: 15, ly: 2, color: '#4ade80' },
      { id: 'npc_elf_smith', name: 'Faelar', role: 'Maestro Arquero', buildingId: 'armory_elf', lx: 5, ly: 9, color: '#facc15' },
      { id: 'npc_elf_innkeeper', name: 'Lirien', role: 'Posadero', buildingId: 'tavern_elf', lx: 13, ly: 9, color: '#22c55e' },
      { id: 'npc_caravan', name: 'Thalion', role: 'Maestro de Caravanas', buildingId: null, lx: 16, ly: 6, color: '#d97706' }
    ],
    villagers: [
      { id: 'ev_1', role: 'Arquero Elfo', lx: 9, ly: 6 },
      { id: 'ev_2', role: 'Explorador', lx: 14, ly: 7 },
      { id: 'ev_3', role: 'Centinela', lx: 5, ly: 13 },
      { id: 'ev_4', role: 'Herbolario', lx: 12, ly: 13 },
      { id: 'ev_5', role: 'Guardia Silvano', lx: 17, ly: 7 }
    ]
  },
  orcs: {
    anchorOffsetX: 11,
    anchorOffsetY: 6,
    isSafeZone: false,
    wallStyle: 'palisade',
    buildings: {
      orc_hall: { id: 'orc_hall', name: 'Choza del Jefe Orco', rx: [8, 14], ry: [3, 6], roofColor: '#3f2e21' }
    },
    npcs: [
      { id: 'npc_orc_shaman', name: "Krag'thar", role: 'Chamán Orco', buildingId: null, lx: 11, ly: 8, color: '#a855f7' }
    ],
    villagers: []
  }
};

const townLayoutCache = new Map();

export function resetTowns() {
  townLayoutCache.clear();
}

function getBuildingAtLocal(buildings, lx, ly) {
  for (const b of Object.values(buildings)) {
    if (lx >= b.rx[0] && lx <= b.rx[1] && ly >= b.ry[0] && ly <= b.ry[1]) {
      return b;
    }
  }
  return null;
}

export function getTempleSpawnCoord(town) {
  if (!town) return null;
  if (town.townType === 'elves') {
    return {
      ...metersToLatLon(town.lat, town.lon, -6 * TILE_METERS, 1 * TILE_METERS),
      subFloor: 0
    };
  }
  if (town.townType === 'dwarves') {
    return {
      lat: town.lat,
      lon: town.lon,
      subFloor: -1
    };
  }
  return {
    ...metersToLatLon(town.lat, town.lon, -8 * TILE_METERS, 4 * TILE_METERS),
    subFloor: 0
  };
}

export function getTownLayout(settlements, origin, playerLat, playerLon, subFloor = 0) {
  const town = settlements.find(
    s => s.isTown && haversineKm({ lat: playerLat, lon: playerLon }, s) < 12
  );
  if (!town) return null;

  const tType = town.townType || 'humans';
  const effectiveFloor = tType === 'dwarves' ? (subFloor === -1 ? -1 : 0) : 0;
  const urbanInfo = getUrbanTier(town);
  const urbanTier = urbanInfo.tier;
  const key = `${town.id}:${effectiveFloor}:u${urbanTier}:${origin.lat.toFixed(4)}:${origin.lon.toFixed(4)}`;
  if (townLayoutCache.has(key)) return townLayoutCache.get(key);

  let grid = PUERTO_ALBA_GRID;
  let cfg = TOWN_CONFIGS.humans;
  if (tType === 'dwarves') {
    grid = effectiveFloor === -1 ? FORJA_ALTA_UNDERGROUND : FORJA_ALTA_SURFACE;
    cfg = effectiveFloor === -1 ? TOWN_CONFIGS.dwarves_neg1 : TOWN_CONFIGS.dwarves_0;
  } else if (tType === 'elves') {
    grid = LORIEN_GRID;
    cfg = TOWN_CONFIGS.elves;
  } else if (tType === 'orcs') {
    grid = KRAG_MOR_GRID;
    cfg = TOWN_CONFIGS.orcs;
  }

  const dLatM = (town.lat - origin.lat) * 111320;
  const dLonM = (town.lon - origin.lon) * 111320 * Math.cos((origin.lat * Math.PI) / 180);
  const anchorTx = Math.round(dLonM / TILE_METERS) - cfg.anchorOffsetX;
  const anchorTy = Math.round(-dLatM / TILE_METERS) - cfg.anchorOffsetY;

  // En v0.30, Puerto Alba crece físicamente según su nivel urbano (Mercado Nivel 2, Capitanía Nivel 3)
  let effectiveGrid = grid;
  let effectiveCfg = cfg;
  if (tType === 'elves' && urbanTier >= 2) {
    effectiveGrid = grid.map(r => r.split(''));
    const putE = (lx, ly, ch) => {
      if (effectiveGrid[ly] && lx >= 0 && lx < effectiveGrid[ly].length) effectiveGrid[ly][lx] = ch;
    };
    // Nivel 2 Lórien: Pabellón Comercial Élfico (lx: 19..24, ly: 8..12)
    for (let ly = 8; ly <= 12; ly++) {
      for (let lx = 19; lx <= 24; lx++) putE(lx, ly, '8');
    }
    putE(19, 8, 'F'); putE(24, 8, 'F');
    putE(20, 10, 'R'); putE(21, 10, 'C'); putE(22, 10, 'C'); putE(23, 10, 'R');
    const extraBuildingsE = { ...cfg.buildings };
    const extraNpcsE = [
      ...cfg.npcs,
      { id: 'npc_elf_merchant', name: 'Elenna', role: 'Mercader Élfica', buildingId: null, lx: 21, ly: 9, color: '#34d399' }
    ];
    const extraVillagersE = [
      ...cfg.villagers,
      { id: 'ev_6', role: 'Comerciante', lx: 20, ly: 11 }
    ];
    if (urbanTier >= 3) {
      // Nivel 3 Lórien: Torre de los Vigías (lx: 19..24, ly: 1..5)
      const watchRows = ['######', '#7F77#', '#77T7#', '#7777#', '##D###'];
      for (let dy = 0; dy < watchRows.length; dy++) {
        for (let dx = 0; dx < watchRows[dy].length; dx++) putE(19 + dx, 1 + dy, watchRows[dy][dx]);
      }
      extraBuildingsE.elf_watch = { id: 'elf_watch', name: 'Torre de los Vigías', rx: [19, 24], ry: [1, 5], roofColor: '#166534' };
      extraNpcsE.push({ id: 'npc_elf_warden', name: 'Caelum', role: 'Capitán de Centinelas', buildingId: 'elf_watch', lx: 21, ly: 3, color: '#86efac' });
    }
    effectiveGrid = effectiveGrid.map(r => r.join(''));
    effectiveCfg = { ...cfg, buildings: extraBuildingsE, npcs: extraNpcsE, villagers: extraVillagersE };
  } else if (tType === 'dwarves' && effectiveFloor === 0 && urbanTier >= 2) {
    effectiveGrid = grid.map(r => r.split(''));
    const putD = (lx, ly, ch) => {
      if (effectiveGrid[ly] && lx >= 0 && lx < effectiveGrid[ly].length) effectiveGrid[ly][lx] = ch;
    };
    // Nivel 2 Forja Alta: Mercado de Mineral al aire libre (lx: 16..21, ly: 6..8)
    for (let ly = 6; ly <= 8; ly++) {
      for (let lx = 16; lx <= 21; lx++) putD(lx, ly, '.');
    }
    putD(16, 6, 'F'); putD(21, 6, 'F');
    putD(17, 7, 'R'); putD(18, 7, 'C'); putD(19, 7, 'C'); putD(20, 7, 'R');
    const extraBuildingsD = { ...cfg.buildings };
    const extraNpcsD = [
      ...cfg.npcs,
      { id: 'npc_dwarf_merchant', name: 'Bofur', role: 'Mercader de Mineral', buildingId: null, lx: 18, ly: 6, color: '#fbbf24' }
    ];
    const extraVillagersD = [
      ...cfg.villagers,
      { id: 'dv_s4', role: 'Cargador Enano', lx: 19, ly: 8 }
    ];
    if (urbanTier >= 3) {
      // Nivel 3 Forja Alta: Bastión de la Guardia Rúnica (lx: 16..20, ly: 1..4)
      const bastRows = ['#####', '#5T5#', '#5F5#', '##D##'];
      for (let dy = 0; dy < bastRows.length; dy++) {
        for (let dx = 0; dx < bastRows[dy].length; dx++) putD(16 + dx, 1 + dy, bastRows[dy][dx]);
      }
      extraBuildingsD.dwarf_bastion = { id: 'dwarf_bastion', name: 'Bastión Rúnico', rx: [16, 20], ry: [1, 4], roofColor: '#92400e' };
      extraNpcsD.push({ id: 'npc_dwarf_warden', name: 'Thorin', role: 'Comandante Enano', buildingId: 'dwarf_bastion', lx: 18, ly: 2, color: '#f97316' });
    }
    effectiveGrid = effectiveGrid.map(r => r.join(''));
    effectiveCfg = { ...cfg, buildings: extraBuildingsD, npcs: extraNpcsD, villagers: extraVillagersD };
  } else if (tType === 'humans' && urbanTier >= 2) {
    effectiveGrid = grid.map(r => r.split(''));
    const put = (lx, ly, ch) => {
      if (effectiveGrid[ly] && lx >= 0 && lx < effectiveGrid[ly].length) effectiveGrid[ly][lx] = ch;
    };
    // El crecimiento solo construye sobre terreno libre (vacío o piso ya existente): nunca pisa
    // el establo, el corral, el callejón oeste, las calles ni otros edificios. Si el lugar está
    // ocupado, ese edificio no se levanta (mejor que comerse lo que ya hay).
    const canGrow = (x0, y0, w, h) => {
      for (let yy = y0; yy < y0 + h; yy++) {
        for (let xx = x0; xx < x0 + w; xx++) {
          const row = effectiveGrid[yy];
          if (!row || xx < 0 || xx >= row.length) return false;
          const ch = row[xx];
          if (ch !== ' ' && ch !== '.') return false;
        }
      }
      return true;
    };
    const extraBuildings = { ...cfg.buildings };
    const extraNpcs = [
      ...cfg.npcs,
    ];
    const extraVillagers = [
      ...cfg.villagers,
    ];

    // Nivel 2: Plaza del Mercado al aire libre (lx: 16..21, ly: 14..16)
    if (canGrow(16, 14, 6, 3)) {
      for (let ly = 14; ly <= 16; ly++) {
        for (let lx = 16; lx <= 21; lx++) put(lx, ly, '.');
      }
      put(16, 14, 'F');
      put(21, 14, 'F');
      put(17, 15, 'R');
      put(18, 15, 'C');
      put(19, 15, 'C');
      put(20, 15, 'R');
      extraNpcs.push({ id: 'npc_merchant', name: 'Mateo', role: 'Mercader Portuario', buildingId: null, lx: 18, ly: 14, color: '#34d399' });
      extraVillagers.push(
        { id: 'tv_9', role: 'Cargador', lx: 17, ly: 16 },
        { id: 'tv_10', role: 'Compradora', lx: 20, ly: 14 }
      );
    }

    // Nivel 3: Capitanía del Puerto en tierra firme al sur de la bahía (lx: 9..13, ly: 20..23).
    // El establo y el corral quedan al oeste/sur de ese bloque, así que no se pisan.
    if (urbanTier >= 3 && canGrow(9, 20, 5, 4)) {
      for (let lx = 9; lx <= 15; lx++) put(lx, 19, '.');
      const capRows = ['##D##', '#2T2#', '#2F2#', '#####'];
      for (let dy = 0; dy < capRows.length; dy++) {
        for (let dx = 0; dx < capRows[dy].length; dx++) {
          put(9 + dx, 20 + dy, capRows[dy][dx]);
        }
      }
      extraBuildings.harbor_watch = {
        id: 'harbor_watch',
        name: 'Capitanía del Puerto',
        rx: [9, 13],
        ry: [20, 23],
        roofColor: '#0c4a6e'
      };
      extraNpcs.push({
        id: 'npc_warden',
        name: 'Roland',
        role: 'Capitán de Guardia',
        buildingId: 'harbor_watch',
        lx: 11,
        ly: 21,
        color: '#60a5fa'
      });
      extraVillagers.push(
        { id: 'tv_11', role: 'Guardia de Costa', lx: 14, ly: 19 },
        { id: 'tv_12', role: 'Vigía', lx: 8, ly: 20 }
      );
    }

    effectiveGrid = effectiveGrid.map(r => r.join(''));
    effectiveCfg = { ...cfg, buildings: extraBuildings, npcs: extraNpcs, villagers: extraVillagers };
  }

  grid = effectiveGrid;
  cfg = effectiveCfg;

  const tiles = new Map();
  const shipTiles = [];
  const h = grid.length;
  const w = grid[0].length;

  for (let ly = 0; ly < h; ly++) {
    const row = grid[ly];
    for (let lx = 0; lx < w; lx++) {
      const ch = row[lx];
      if (ch === ' ') continue;

      const tx = anchorTx + lx;
      const ty = anchorTy + ly;
      const b = getBuildingAtLocal(cfg.buildings, lx, ly);

      let floorType = 'cobble';
      let wall = false;
      let door = false;
      let prop = null;
      let walkable = true;

      if (ch === '=') {
        floorType = 'pier';
      } else if (ch === 'V') {
        floorType = 'pier';
        prop = 'ship_bow';
        walkable = false;
        shipTiles.push({ tx, ty });
      } else if (ch === 'W') {
        floorType = tType === 'elves' ? 'elf_moss' : 'cobble';
        prop = 'caravan_cart';
        walkable = false;
      } else if (ch === '%') {
        floorType = 'basalt';
        prop = 'mountain_wall';
        walkable = false;
      } else if (ch === '#') {
        wall = true;
        walkable = false;
      } else if (ch === 'D') {
        door = true;
        floorType = b && (b.id === 'temple' || b.id === 'temple_dwarf' || b.id === 'temple_elf') ? 'marble' : tType === 'elves' ? 'elf_wood' : 'wood';
      } else if (ch === '1') {
        floorType = 'depot';
      } else if (ch === '2' || ch === '3') {
        floorType = 'wood';
      } else if (ch === '4') {
        floorType = 'marble';
      } else if (ch === '5') {
        floorType = 'basalt';
      } else if (ch === '6') {
        floorType = 'dirt_plaza';
      } else if (ch === '7') {
        floorType = 'elf_wood';
      } else if (ch === '8') {
        floorType = 'elf_moss';
      } else if (ch === '>') {
        floorType = 'basalt';
        prop = 'stair_down';
      } else if (ch === '^') {
        floorType = 'basalt';
        prop = 'stair_up';
      } else if (ch === 'O') {
        floorType = 'dirt_plaza';
        prop = 'totem';
        walkable = false;
      } else if (ch === 'H') {
        floorType = 'cobble';
        prop = 'stable';
        walkable = false;
      } else if (ch === 'B') {
        floorType = tType === 'orcs' ? 'wood' : tType === 'elves' ? 'elf_wood' : 'depot';
        prop = 'depot_box';
        walkable = false;
      } else if (ch === 'P') {
        floorType = 'wood';
        prop = 'potion_shelf';
        walkable = false;
        // Estante contra la pared del fondo: si cae en la fila superior del edificio,
        // el tile sigue siendo muro (cerramiento) y el mueble se dibuja delante.
        if (b && ly === b.ry[0]) wall = true;
      } else if (ch === 'A') {
        floorType = tType === 'dwarves' ? 'basalt' : tType === 'elves' ? 'elf_wood' : 'wood';
        prop = 'anvil';
        walkable = false;
      } else if (ch === 'S') {
        floorType = 'marble';
        prop = 'altar';
        walkable = false;
      } else if (ch === 'T') {
        floorType = 'wood';
        prop = 'table';
        walkable = false;
      } else if (ch === 'R') {
        floorType = 'wood';
        prop = 'barrel';
        walkable = false;
      } else if (ch === 'M') {
        floorType = tType === 'dwarves' ? 'basalt' : tType === 'elves' ? 'elf_wood' : 'wood';
        prop = 'bed';
        walkable = false;
      } else if (ch === 'C') {
        floorType = b && b.id === 'bank' ? 'depot' : tType === 'dwarves' ? 'basalt' : tType === 'elves' ? 'elf_wood' : 'wood';
        prop = 'counter';
        walkable = false;
      } else if (ch === 'F') {
        floorType = tType === 'dwarves' ? 'basalt' : tType === 'orcs' ? 'dirt_plaza' : tType === 'elves' ? 'elf_moss' : 'cobble';
        prop = 'lantern';
      } else if (ch === 'f') {
        // Corral de la caballeriza: cerco de madera (poste y rieles), no caminable.
        floorType = 'paddock';
        prop = 'corral_fence';
        walkable = false;
      } else if (ch === 'G') {
        // Portón del corral: se puede cruzar caminando.
        floorType = 'paddock';
        prop = 'corral_gate';
      } else if (ch === 'p') {
        // Piso de tierra pisada y paja dentro del corral.
        floorType = 'paddock';
      } else if (ch === 'k') {
        // Comedero de madera con heno.
        floorType = 'paddock';
        prop = 'corral_feeder';
        walkable = false;
      } else if (ch === 'h' || ch === 'j') {
        // Caballo decorativo del corral (mirando al sur, o al oeste comiendo del comedero).
        floorType = 'paddock';
        prop = ch === 'j' ? 'corral_horse_w' : 'corral_horse';
        walkable = false;
      }

      const hasRoof = Boolean(b) && ly < b.ry[1] && !cfg.isUnderground;
      // Ventana en la fachada sur (fila del frente, a un tile de cada esquina), fuera de puertas y empalizadas
      const isWindow = Boolean(b) && !cfg.isUnderground && wall && !door && cfg.wallStyle !== 'palisade' &&
        ly === b.ry[1] && (lx - b.rx[0] === 1 || lx - b.rx[0] === (b.rx[1] - b.rx[0] - 1));
      tiles.set(`${tx},${ty}`, {
        tx,
        ty,
        lx,
        ly,
        townName: town.name,
        townType: tType,
        floorType,
        wallStyle: cfg.wallStyle,
        wall,
        door,
        window: isWindow,
        prop,
        walkable,
        buildingId: b ? b.id : null,
        buildingName: b ? b.name : null,
        roofColor: b ? b.roofColor : null,
        hasRoof,
        isRoofTop: b ? ly === b.ry[0] : false,
        npc: null
      });
    }
  }

  for (const n of cfg.npcs) {
    const tx = anchorTx + n.lx;
    const ty = anchorTy + n.ly;
    const t = tiles.get(`${tx},${ty}`);
    if (t) {
      const walkSeed = ((tx * 197 + ty * 83) & 1023);
      const createdAt = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();
      t.npc = {
        ...n, tx, ty, baseDir: 'S', dir: 'S',
        walk: TOWN_NPC_WALKERS.has(n.name),
        homeTx: tx, homeTy: ty,
        visualDx: 0, visualDy: 0,
        walkPhase: 'rest', walkNextAt: createdAt + 900 + (walkSeed % 2300),
        walkFrom: 0, walkTo: 0, walkStartAt: 0, walkEndAt: 0,
        walkFrame: 0, walkBob: 0, walkCount: 0, lastWalkSide: 0,
        walkSeed
      };
      t.walkable = false;
    }
  }

  const villagers = cfg.villagers.map((v, idx) => ({
    id: `${town.id}_${effectiveFloor}_${v.id}`,
    factionId: town.factionId,
    role: v.role,
    settlement: town,
    tx: anchorTx + v.lx,
    ty: anchorTy + v.ly,
    dir: idx % 2 === 0 ? 'E' : 'W',
    nextMoveAt: performance.now() + 900 + idx * 320
  }));

  if (tType === 'dwarves' && effectiveFloor === 0) {
    const carveRoad = (lx, ly) => {
      const tx = anchorTx + lx;
      const ty = anchorTy + ly;
      const k = `${tx},${ty}`;
      if (!tiles.has(k)) {
        tiles.set(k, {
          tx,
          ty,
          lx,
          ly,
          townName: town.name,
          townType: tType,
          floorType: 'cobble',
          wallStyle: cfg.wallStyle,
          wall: false,
          door: false,
          window: false,
          prop: null,
          walkable: true,
          buildingId: null,
          buildingName: 'Paso de Forja Alta',
          roofColor: null,
          hasRoof: false,
          isRoofTop: false,
          npc: null
        });
      }
    };
    for (let d = 1; d <= 18; d++) {
      for (let w = -1; w <= 1; w++) {
        carveRoad(8 + w, -d);       // Norte
        carveRoad(10 + w, 14 + d);  // Sur
        carveRoad(-d, 11 + w);      // Oeste
        carveRoad(22 + d, 6 + w);   // Este
      }
    }
  }

  const layout = {
    town,
    townType: tType,
    urbanTier,
    urbanLabel: urbanInfo.label,
    isSafeZone: cfg.isSafeZone,
    isUnderground: Boolean(cfg.isUnderground),
    anchorTx,
    anchorTy,
    tiles,
    buildings: Object.values(cfg.buildings || {}),
    shipTiles,
    villagers
  };
  townLayoutCache.set(key, layout);
  return layout;
}

export function updateTownVillagers(townLayout, player, now, isNight = false) {
  if (!townLayout || !townLayout.villagers || !townLayout.villagers.length) return false;
  let moved = false;
  const dirs = [
    { dx: 1, dy: 0, d: 'E' },
    { dx: -1, dy: 0, d: 'W' },
    { dx: 0, dy: 1, d: 'S' },
    { dx: 0, dy: -1, d: 'N' }
  ];

  for (const v of townLayout.villagers) {
    if (now < v.nextMoveAt) continue;
    v.nextMoveAt = now + (isNight ? 2400 : 1200) + Math.floor(Math.random() * 1800);
    let chosen = dirs[Math.floor(Math.random() * dirs.length)];
    // De noche los vecinos tienden a acercarse al centro iluminado / taberna
    if (isNight && Math.random() < 0.45) {
      const targetX = townLayout.anchorTx + 14;
      const targetY = townLayout.anchorTy + 13;
      if (Math.abs(targetX - v.tx) >= Math.abs(targetY - v.ty) && targetX !== v.tx) {
        chosen = targetX > v.tx ? dirs[0] : dirs[1];
      } else if (targetY !== v.ty) {
        chosen = targetY > v.ty ? dirs[2] : dirs[3];
      }
    }
    const ntx = v.tx + chosen.dx;
    const nty = v.ty + chosen.dy;
    if (ntx === Math.round(player.x) && nty === Math.round(player.y)) continue;
    const nextTile = townLayout.tiles.get(`${ntx},${nty}`);
    if (!nextTile || !nextTile.walkable || nextTile.door || nextTile.buildingId || nextTile.prop) continue;
    if (townLayout.villagers.some(other => other !== v && other.tx === ntx && other.ty === nty)) continue;

    v.prevTx = v.tx;
    v.prevTy = v.ty;
    v.moveAnimStart = typeof performance !== 'undefined' ? performance.now() : Date.now();
    v.moveAnimMs = 240;
    v.tx = ntx;
    v.ty = nty;
    v.dir = chosen.d;
    moved = true;
  }
  return moved;
}

// Rango libre (en tiles) alrededor del puesto: misma fila, mismo edificio, sin props, muros,
// otros NPC, aldeanos ni el jugador. Como máximo dos tiles a cada lado.
function townNpcFreeRange(townLayout, npc, player) {
  const base = townLayout.tiles.get(`${npc.homeTx},${npc.homeTy}`);
  if (!base) return { min: 0, max: 0 };
  const pTileX = player ? Math.round(player.x) : null;
  const pTileY = player ? Math.round(player.y) : null;
  const canStand = (dx) => {
    const tx = npc.homeTx + dx;
    const ty = npc.homeTy;
    const tile = townLayout.tiles.get(`${tx},${ty}`);
    if (!tile || !tile.walkable || tile.prop || tile.door || tile.wall || tile.npc) return false;
    if (tile.buildingId !== base.buildingId) return false;
    if (tx === pTileX && ty === pTileY) return false;
    if (townLayout.villagers && townLayout.villagers.some(v => v.tx === tx && v.ty === ty)) return false;
    return true;
  };
  let min = 0, max = 0;
  for (let i = 1; i <= 2; i++) { if (canStand(-i)) min = -i; else break; }
  for (let i = 1; i <= 2; i++) { if (canStand(i)) max = i; else break; }
  return { min, max };
}

export function updateTownNpcs(townLayout, now, player = null) {
  if (!townLayout || !townLayout.tiles) return false;
  let changed = false;
  for (const t of townLayout.tiles.values()) {
    const npc = t.npc;
    if (!npc) continue;
    const baseDir = npc.baseDir || 'S';
    const seed = (typeof npc.walkSeed === 'number') ? npc.walkSeed : (((npc.tx || 0) * 197 + (npc.ty || 0) * 83) & 1023);

    // Mientras habla se queda quieto mirando al jugador; al terminar vuelve a su dirección base.
    if (npc.talkUntil && now < npc.talkUntil) {
      if (npc.walkPhase !== 'rest' || npc.walkFrame || npc.walkBob) {
        npc.walkPhase = 'rest'; npc.walkFrame = 0; npc.walkBob = 0;
        changed = true;
      }
      continue;
    }
    if (npc.talkUntil && now >= npc.talkUntil) {
      npc.talkUntil = 0;
      npc.walkPhase = 'rest';
      npc.walkFrame = 0; npc.walkBob = 0;
      npc.dir = baseDir;
      npc.walkNextAt = now + 600 + (seed % 500);
      changed = true;
    }

    if (!npc.walk) {
      if (npc.dir !== baseDir) { npc.dir = baseDir; changed = true; }
      continue;
    }

    if (npc.walkPhase === 'walk') {
      if (now >= npc.walkEndAt) {
        // Llegó al extremo: se da vuelta hacia el frente y descansa (más tiempo si está en casa).
        npc.visualDx = npc.walkTo;
        npc.visualDy = 0;
        npc.walkFrom = npc.walkTo;
        npc.walkPhase = 'rest';
        npc.walkFrame = 0; npc.walkBob = 0;
        npc.dir = baseDir;
        const atHome = Math.abs(npc.walkTo) < 0.001;
        npc.walkNextAt = now + (atHome ? 3000 + (seed % 1400) : 1200 + (seed % 900));
        changed = true;
      } else {
        const dur = Math.max(1, npc.walkEndAt - npc.walkStartAt);
        const tt = Math.max(0, Math.min(1, (now - npc.walkStartAt) / dur));
        npc.visualDx = npc.walkFrom + (npc.walkTo - npc.walkFrom) * tt;
        npc.visualDy = 0;
        npc.dir = npc.walkTo > npc.walkFrom ? 'E' : 'W';
        const elapsed = Math.max(0, now - npc.walkStartAt);
        npc.walkFrame = Math.floor(elapsed / 170) % 2;
        // Rebote irregular: reposo, baja 1 px, baja otro px, sube 2 px.
        npc.walkBob = [0, 1, 2, 0][Math.floor(elapsed / 170) % 4];
        changed = true;
      }
      continue;
    }

    // En reposo: si quedó fuera de casa (por ejemplo tras una charla), vuelve; si está en casa, elige lado.
    if (now < (npc.walkNextAt || 0)) continue;
    const from = npc.visualDx || 0;
    let target = 0;
    if (Math.abs(from) > 0.001) {
      target = 0;
    } else {
      const range = townNpcFreeRange(townLayout, npc, player);
      const canL = range.min <= -1, canR = range.max >= 1;
      if (!canL && !canR) { npc.walkNextAt = now + 3200; continue; }
      let side;
      if (canL && canR) {
        // Alterna de lado; el primero depende del seed para que no todos arranquen igual.
        side = npc.lastWalkSide === 1 ? -1 : npc.lastWalkSide === -1 ? 1 : ((seed & 1) ? 1 : -1);
      } else {
        side = canR ? 1 : -1;
      }
      const room = side > 0 ? range.max : -range.min;
      // Camina 2 tiles casi siempre y cada tanto 1, alternando de lado.
      const want = ((npc.walkCount || 0) % 3 === 2 && room >= 2) ? 1 : 2;
      target = side * Math.min(room, want);
      npc.lastWalkSide = side;
      npc.walkCount = (npc.walkCount || 0) + 1;
    }
    const dist = Math.abs(target - from);
    if (dist < 0.001) { npc.walkNextAt = now + 2400; continue; }
    npc.walkFrom = from;
    npc.walkTo = target;
    npc.walkStartAt = now;
    npc.walkEndAt = now + dist * TOWN_NPC_WALK_MS_PER_TILE;
    npc.walkPhase = 'walk';
    npc.dir = target > from ? 'E' : 'W';
    npc.walkFrame = 0;
    npc.walkBob = 0;
    changed = true;
  }
  return changed;
}

export function describeTownTile(t) {
  if (t.npc) {
    return `Ves a ${t.npc.name} (${t.npc.role}) en ${t.buildingName || 'el muelle'} de ${t.townName}.`;
  }
  if (t.prop === 'stair_down') return `Ves escaleras de piedra que descienden a las galerías subterráneas de ${t.townName}.`;
  if (t.prop === 'stair_up') return `Ves escaleras de piedra que suben hacia la superficie de ${t.townName}.`;
  if (t.prop === 'totem') return `Ves un tótem de cráneos y hueso de ${t.townName}.`;
  if (t.prop === 'altar') return `Ves el Altar de Resurrección de ${t.townName}. Usá ✋ Acción para vincular tu alma.`;
  if (t.prop === 'depot_box') return `Ves un cofre de ${t.townType === 'orcs' ? 'botín de guerra' : 'Depósito seguro'} de ${t.townName}.`;
  if (t.prop === 'potion_shelf') return `Ves estantes con pociones de vida y maná.`;
  if (t.prop === 'anvil') return `Ves un yunque y armaduras forjadas.`;
  if (t.prop === 'table') return `Ves una mesa de madera.`;
  if (t.prop === 'barrel') return `Ves barriles de cerveza y provisiones.`;
  if (t.prop === 'bed') return `Ves una cama prolija.`;
  if (t.prop === 'ship_bow') return `Ves un barco velero amarrado en el muelle de ${t.townName}.`;
  if (t.prop === 'caravan_cart') return 'Ves una carreta de caravana lista para partir hacia ciudades del interior.';
  if (t.prop === 'counter') return `Ves el mostrador de atención de ${t.buildingName}.`;
  if (t.prop === 'lantern') return `Ves un ${t.townType === 'humans' ? 'farol de hierro' : 'brasero encendido'} de ${t.townName}.`;
  if (t.door) return `Ves la entrada a ${t.buildingName}.`;
  if (t.prop === 'mountain_wall') return `Ves una pared de montaña infranqueable de ${t.townName}.`;
  if (t.prop === 'corral_fence') return `Ves el cerco de madera del corral de la caballeriza.`;
  if (t.prop === 'corral_gate') return `Ves el portón del corral. Está abierto: podés entrar.`;
  if (t.prop === 'corral_feeder') return `Ves el comedero de madera lleno de heno del corral.`;
  if (t.prop === 'corral_horse') return `Ves un caballo de la caballeriza descansando en el corral.`;
  if (t.prop === 'corral_horse_w') return `Ves un caballo de la caballeriza comiendo del comedero.`;
  if (t.floorType === 'paddock' && !t.buildingName) return `Ves tierra pisada y paja del corral de la caballeriza.`;
  if (t.wall) return `Ves un ${t.wallStyle === 'palisade' ? 'muro de empalizada' : 'muro de piedra'} de ${t.townName}.`;
  if (t.floorType === 'pier') return `Ves el muelle de madera de ${t.townName} sobre el mar.`;
  if (t.buildingName) return `Estás dentro de ${t.buildingName} (${t.townName}).`;
  return `Ves el suelo de ${t.townName}.`;
}

export function getRevealedBuildingIds(townLayout, px, py) {
  const revealed = new Set();
  if (!townLayout) return revealed;
  const rx = Math.round(px);
  const ry = Math.round(py);
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const t = townLayout.tiles.get(`${rx + dx},${ry + dy}`);
      if (t && t.buildingId) revealed.add(t.buildingId);
    }
  }
  return revealed;
}
