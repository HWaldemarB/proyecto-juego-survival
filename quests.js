import { LANDMARKS } from './config.js';
import { haversineKm } from './coords.js';

export const STORY_CHAPTERS = [
  {
    id: 'ch1_estuario',
    chapter: 1,
    title: 'El Llamado del Estuario',
    desc: 'Hablá con algún vecino o mercader de Puerto Alba y recolectá al menos 4 recursos del entorno.',
    rewardXp: 40,
    rewardGold: 25,
    repRewards: { humans: 5 },
    check: player => {
      const st = ensureQuestState(player).stats;
      return st.npcsSpoken >= 1 && st.gatheredCount >= 4;
    },
    progress: player => {
      const st = ensureQuestState(player).stats;
      return `Charlas: ${Math.min(1, st.npcsSpoken)}/1 · Recolección: ${Math.min(4, st.gatheredCount)}/4`;
    },
    targetTownType: 'humans'
  },
  {
    id: 'ch2_vinculos',
    chapter: 2,
    title: 'Vínculos del Continente',
    desc: 'Zarpá en barco, viajá en caravana hacia Lórien del Sur / Forja Alta, o entregá un encargo comercial.',
    rewardXp: 75,
    rewardGold: 40,
    repRewards: { elves: 8, dwarves: 8 },
    check: player => {
      const st = ensureQuestState(player).stats;
      return (player.visitedCaravans?.length || 0) >= 1 || (player.visitedPorts?.length || 0) >= 1 || st.cargoDelivered >= 1;
    },
    progress: player => {
      const st = ensureQuestState(player).stats;
      const done = (player.visitedCaravans?.length || 0) >= 1 || (player.visitedPorts?.length || 0) >= 1 || st.cargoDelivered >= 1;
      return done ? 'Viaje o encargo completado (1/1)' : 'Pendiente: viajar o entregar encargo (0/1)';
    },
    targetTownType: 'elves'
  },
  {
    id: 'ch3_frontera',
    chapter: 3,
    title: 'La Frontera Hostil',
    desc: 'Debilitá a los clanes de Krag-Mor derrotando 3 orcos (guerreros o chamanes).',
    rewardXp: 110,
    rewardGold: 60,
    repRewards: { humans: 10, elves: 10, dwarves: 10 },
    check: player => (player.orcsSlain || 0) >= 3,
    progress: player => `Orcos derrotados: ${Math.min(3, player.orcsSlain || 0)}/3`,
    targetTownType: 'orcs'
  },
  {
    id: 'ch4_senor_guerra',
    chapter: 4,
    title: 'El Señor de la Guerra',
    desc: 'Entrá en la fortaleza de Krag-Mor y derrotá a Grommash, el Jefe de Guerra Orco.',
    rewardXp: 180,
    rewardGold: 120,
    repRewards: { humans: 20, elves: 20, dwarves: 20 },
    check: player => (ensureQuestState(player).stats.warchiefSlain || 0) >= 1,
    progress: player => `Grommash derrotado: ${Math.min(1, ensureQuestState(player).stats.warchiefSlain || 0)}/1`,
    targetTownType: 'orcs'
  }
];

export const SIDE_CONTRACTS = [
  {
    id: 'side_wolves',
    title: 'Cacería de Lobos Grises',
    desc: 'Derrotá 2 lobos grises en praderas, bosques o estepas.',
    rewardXp: 45,
    rewardGold: 28,
    repRewards: { humans: 4 },
    check: player => (ensureQuestState(player).stats.wolvesSlain || 0) >= 2,
    progress: player => `Lobos: ${Math.min(2, ensureQuestState(player).stats.wolvesSlain || 0)}/2`
  },
  {
    id: 'side_supplies',
    title: 'Acopio de Madera y Piedra',
    desc: 'Reuní al menos 6 unidades combinadas de Madera y Piedra en tu mochila.',
    rewardXp: 35,
    rewardGold: 22,
    repRewards: { dwarves: 4 },
    check: (player, inv) => ((inv?.bag?.madera || 0) + (inv?.bag?.piedra || 0)) >= 6,
    progress: (player, inv) => `En mochila: ${Math.min(6, (inv?.bag?.madera || 0) + (inv?.bag?.piedra || 0))}/6`
  },
  {
    id: 'side_landmark',
    title: 'Cartógrafo del Atlas',
    desc: 'Visitá cualquier Punto Emblemático del mapa mundial (a menos de 25 km).',
    rewardXp: 65,
    rewardGold: 35,
    repRewards: { elves: 5 },
    check: player => (ensureQuestState(player).stats.landmarksVisited?.length || 0) >= 1,
    progress: player => {
      const n = ensureQuestState(player).stats.landmarksVisited?.length || 0;
      return n >= 1 ? `Descubierto: ${ensureQuestState(player).stats.landmarksVisited[0]}` : 'Lugares visitados: 0/1';
    }
  }
];

export function ensureQuestState(player) {
  if (!player) return null;
  if (!player.quests || typeof player.quests !== 'object') {
    player.quests = {
      storyIdx: 0,
      storyClaimed: [],
      sideCompleted: [],
      stats: {
        gatheredCount: 0,
        npcsSpoken: 0,
        cargoDelivered: 0,
        wolvesSlain: 0,
        warchiefSlain: 0,
        landmarksVisited: []
      }
    };
  }
  if (!Array.isArray(player.quests.storyClaimed)) player.quests.storyClaimed = [];
  if (!Array.isArray(player.quests.sideCompleted)) player.quests.sideCompleted = [];
  if (!player.quests.stats || typeof player.quests.stats !== 'object') {
    player.quests.stats = {
      gatheredCount: 0,
      npcsSpoken: 0,
      cargoDelivered: 0,
      wolvesSlain: 0,
      warchiefSlain: 0,
      landmarksVisited: []
    };
  }
  if (!Array.isArray(player.quests.stats.landmarksVisited)) {
    player.quests.stats.landmarksVisited = [];
  }
  return player.quests;
}

export function checkLandmarkDiscovery(player, lat, lon) {
  const qs = ensureQuestState(player);
  if (!qs) return null;
  for (const lm of LANDMARKS) {
    if (qs.stats.landmarksVisited.includes(lm.name)) continue;
    const dist = haversineKm({ lat, lon }, { lat: lm.lat, lon: lm.lon });
    if (dist <= 25) {
      qs.stats.landmarksVisited.push(lm.name);
      return lm.name;
    }
  }
  return null;
}

export function getCurrentStoryChapter(player) {
  const qs = ensureQuestState(player);
  const idx = Math.min(qs.storyIdx || 0, STORY_CHAPTERS.length);
  if (idx >= STORY_CHAPTERS.length) {
    return {
      finished: true,
      chapter: null,
      canClaim: false,
      progressText: '¡Completaste toda la campaña actual de Atlas Mundial!'
    };
  }
  const ch = STORY_CHAPTERS[idx];
  return {
    finished: false,
    chapter: ch,
    canClaim: ch.check(player),
    progressText: ch.progress(player)
  };
}

export function getSideContractsStatus(player, inv) {
  const qs = ensureQuestState(player);
  return SIDE_CONTRACTS.map(c => ({
    ...c,
    completed: qs.sideCompleted.includes(c.id),
    canClaim: !qs.sideCompleted.includes(c.id) && c.check(player, inv),
    progressText: c.progress(player, inv)
  }));
}

export function claimStoryReward(player, inv, grantXpFn, adjustRepFn) {
  const cur = getCurrentStoryChapter(player);
  if (cur.finished || !cur.chapter) return { ok: false, msg: 'Ya completaste todos los capítulos disponibles.' };
  if (!cur.canClaim) return { ok: false, msg: 'Todavía no cumpliste los objetivos del capítulo.' };
  const ch = cur.chapter;
  inv.gold += ch.rewardGold;
  const lvlRes = grantXpFn(player, ch.rewardXp);
  for (const [fId, delta] of Object.entries(ch.repRewards || {})) {
    adjustRepFn(fId, delta);
  }
  player.quests.storyClaimed.push(ch.id);
  player.quests.storyIdx = (player.quests.storyIdx || 0) + 1;
  return {
    ok: true,
    leveledUp: lvlRes.leveledUp,
    level: lvlRes.level,
    msg: `¡Capítulo ${ch.chapter} completado! +${ch.rewardXp} XP, +${ch.rewardGold} 💰`
  };
}

export function claimSideReward(contractId, player, inv, grantXpFn, adjustRepFn) {
  const qs = ensureQuestState(player);
  const c = SIDE_CONTRACTS.find(x => x.id === contractId);
  if (!c) return { ok: false, msg: 'Contrato inválido.' };
  if (qs.sideCompleted.includes(c.id)) return { ok: false, msg: 'Este contrato ya fue cobrado.' };
  if (!c.check(player, inv)) return { ok: false, msg: 'Aún faltan objetivos para este contrato.' };
  inv.gold += c.rewardGold;
  const lvlRes = grantXpFn(player, c.rewardXp);
  for (const [fId, delta] of Object.entries(c.repRewards || {})) {
    adjustRepFn(fId, delta);
  }
  qs.sideCompleted.push(c.id);
  return {
    ok: true,
    leveledUp: lvlRes.leveledUp,
    level: lvlRes.level,
    msg: `Contrato "${c.title}" completado: +${c.rewardXp} XP, +${c.rewardGold} 💰`
  };
}
