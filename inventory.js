/**
 * Sistema de inventario, recolección con límites por nodo, crafteo básico y comercio con NPCs.
 */
import { isNodeCompatibleWithTile } from './worldState.js';
import { ensurePlayerSkills, grantTradeXp } from './player.js';

export const ITEMS = {
  ramita: { id: 'ramita', name: 'Ramita', icon: '🌿', category: 'material', sellPrice: 1 },
  piedra: { id: 'piedra', name: 'Piedra', icon: '🪨', category: 'material', sellPrice: 2 },
  bayas: { id: 'bayas', name: 'Bayas Silvestres', icon: '🫐', category: 'consumable', healHp: 15, feedHunger: 18, sellPrice: 3 },
  hongo: { id: 'hongo', name: 'Hongo Comestible', icon: '🍄', category: 'material', sellPrice: 4 },
  junco: { id: 'junco', name: 'Juncos', icon: '🌾', category: 'material', sellPrice: 3 },
  madera: { id: 'madera', name: 'Madera', icon: '🪵', category: 'material', sellPrice: 4 },
  hacha_piedra: { id: 'hacha_piedra', name: 'Hacha de Piedra', icon: '🪓', category: 'tool', sellPrice: 8 },
  pico_piedra: { id: 'pico_piedra', name: 'Pico de Piedra', icon: '⛏️', category: 'tool', sellPrice: 8 },
  cana_pescar: { id: 'cana_pescar', name: 'Caña de Pescar', icon: '🎣', category: 'tool', sellPrice: 6 },
  pescado_crudo: { id: 'pescado_crudo', name: 'Pescado Crudo', icon: '🐟', category: 'consumable', healHp: 18, feedHunger: 20, sellPrice: 4 },
  pescado_asado: { id: 'pescado_asado', name: 'Pescado Asado', icon: '🐟', category: 'consumable', healHp: 42, feedHunger: 45, sellPrice: 7 },
  espada_hierro: { id: 'espada_hierro', name: 'Espada de Hierro', icon: '⚔️', category: 'weapon', weaponType: 'sword', attackBonus: 7, desc: 'Espada equilibrada de acero forjado.', sellPrice: 12 },
  pocion_vida: { id: 'pocion_vida', name: 'Poción de Vida', icon: '🧪', category: 'consumable', healHp: 40, sellPrice: 5 },
  pan: { id: 'pan', name: 'Pan de Trigo', icon: '🍞', category: 'consumable', healHp: 25, feedHunger: 35, sellPrice: 2 },
  estofado: { id: 'estofado', name: 'Estofado de Puerto', icon: '🍲', category: 'consumable', healHp: 60, feedHunger: 55, sellPrice: 6 },
  carne: { id: 'carne', name: 'Carne Cruda', icon: '🥩', category: 'consumable', healHp: 20, feedHunger: 20, sellPrice: 4 },
  piel_lobo: { id: 'piel_lobo', name: 'Piel de Lobo', icon: '🐺', category: 'material', sellPrice: 8 },
  colmillo: { id: 'colmillo', name: 'Colmillo', icon: '🦷', category: 'material', sellPrice: 6 },
  pluma: { id: 'pluma', name: 'Pluma / Escama', icon: '🪶', category: 'material', sellPrice: 5 },
  escudo_madera: { id: 'escudo_madera', name: 'Escudo de Madera', icon: '🛡️', category: 'armor', equipSlot: 'shield', defense: 1, desc: 'Escudo básico de roble (+1 🛡️).', sellPrice: 10 },
  chaleco_lobo: { id: 'chaleco_lobo', name: 'Chaleco de Lobo', icon: '🧥', category: 'armor', equipSlot: 'body', defense: 2, desc: 'Armadura de pieles contra el frío (+2 🛡️).', sellPrice: 16 },
  pico_hierro: { id: 'pico_hierro', name: 'Pico de Hierro', icon: '⛏️', category: 'tool', desc: 'Herramienta avanzada para minería de altura.', sellPrice: 14 },
  casco_enano: { id: 'casco_enano', name: 'Casco Enano', icon: '🪖', category: 'armor', equipSlot: 'head', defense: 3, desc: 'Yelmo forjado en montaña (+3 🛡️).', sellPrice: 22 },
  hacha_orca: { id: 'hacha_orca', name: 'Hacha de Guerra Orca', icon: '🪓', category: 'weapon', weaponType: 'axe', attackBonus: 10, desc: 'Hacha pesada de dos filos con gran impacto.', sellPrice: 24 },
  cerveza_enana: { id: 'cerveza_enana', name: 'Cerveza Enana', icon: '🍺', category: 'consumable', healHp: 35, feedHunger: 25, restoreMana: 8, sellPrice: 6 },
  carne_asada: { id: 'carne_asada', name: 'Carne Asada', icon: '🍖', category: 'consumable', healHp: 50, feedHunger: 50, sellPrice: 8 },
  arco_elfico: { id: 'arco_elfico', name: 'Arco Élfico', icon: '🏹', category: 'weapon', weaponType: 'archery', attackBonus: 9, usesAmmo: 'flecha', desc: 'Arco largo de madera viva (usa 🏹 Flechas, 5.2 pasos).', sellPrice: 20 },
  maza_madera: { id: 'maza_madera', name: 'Garrote de Roble', icon: '🏏', category: 'weapon', weaponType: 'mace', attackBonus: 4, desc: 'Maza inicial de madera maciza.', sellPrice: 6 },
  maza_hierro: { id: 'maza_hierro', name: 'Maza de Hierro', icon: '🔨', category: 'weapon', weaponType: 'mace', attackBonus: 8, desc: 'Maza pesada ideal para golpes demoledores.', sellPrice: 16 },
  hacha_mano: { id: 'hacha_mano', name: 'Hacha de Mano', icon: '🪓', category: 'weapon', weaponType: 'axe', attackBonus: 5, desc: 'Hacha ligera de combate cuerpo a cuerpo.', sellPrice: 7 },
  arco_corto: { id: 'arco_corto', name: 'Arco Corto', icon: '🏹', category: 'weapon', weaponType: 'archery', attackBonus: 5, usesAmmo: 'flecha', desc: 'Arco ligero a distancia (usa 🏹 Flechas, 4.4 pasos).', sellPrice: 9 },
  vara_savia: { id: 'vara_savia', name: 'Vara de Savia', icon: '🌿', category: 'weapon', weaponType: 'nature', attackBonus: 3, innateSkill: 'curacion', basicSpellName: 'Látigo de Espinas', desc: 'Vara de Druida: ataque básico Látigo de Espinas (2✨) a distancia. Aprendé 💚 Curación y otros hechizos de support.', sellPrice: 12 },
  baculo_elemental: { id: 'baculo_elemental', name: 'Báculo Elemental', icon: '🔮', category: 'weapon', weaponType: 'arcane', attackBonus: 3, innateSkill: 'bola_fuego', basicSpellName: 'Proyectil Arcano', desc: 'Báculo de Mago: ataque básico Proyectil Arcano (2✨) a distancia. Aprendé ⚡ Chispa Arcana y 🔥 Bola de Fuego como hechizos.', sellPrice: 14 },
  baculo_igneo: { id: 'baculo_igneo', name: 'Báculo de Brasas', icon: '🔥', category: 'weapon', weaponType: 'arcane', attackBonus: 6, innateSkill: 'bola_fuego', basicSpellName: 'Brasa Ígnea', desc: 'Báculo encantado: ataque básico Brasa Ígnea (2✨) a distancia. Aprendé 🔥 Bola de Fuego y otros hechizos de mago.', sellPrice: 28 },
  capa_elfica: { id: 'capa_elfica', name: 'Capa Élfica', icon: '🧝', category: 'armor', equipSlot: 'body', defense: 3, desc: 'Armadura/capa élfica ligera contra el frío (+3 🛡️).', sellPrice: 24 },
  flecha: { id: 'flecha', name: 'Flecha', icon: '🏹', category: 'material', desc: 'Munición para Arco Corto y Arco Élfico.', sellPrice: 1 },
  casco_cuero: { id: 'casco_cuero', name: 'Capucha de Cuero', icon: '🧢', category: 'armor', equipSlot: 'head', defense: 1, desc: 'Protección básica para la cabeza (+1 🛡️).', sellPrice: 7 },
  tunica_viajero: { id: 'tunica_viajero', name: 'Túnica de Viajero', icon: '👕', category: 'armor', equipSlot: 'body', defense: 1, desc: 'Armadura ligera inicial (+1 🛡️).', sellPrice: 7 },
  pantalon_tela: { id: 'pantalon_tela', name: 'Pantalón Reforzado', icon: '👖', category: 'armor', equipSlot: 'legs', defense: 1, desc: 'Pantalón básico de explorador (+1 🛡️).', sellPrice: 7 },
  grebas_lobo: { id: 'grebas_lobo', name: 'Grebas de Lobo', icon: '🦺', category: 'armor', equipSlot: 'legs', defense: 2, desc: 'Pantalón de piel y hierro (+2 🛡️).', sellPrice: 15 },
  botas_cuero: { id: 'botas_cuero', name: 'Botas de Cuero', icon: '🥾', category: 'armor', equipSlot: 'boots', defense: 1, desc: 'Botas resistentes de marcha (+1 🛡️).', sellPrice: 8 },
  escudo_hierro: { id: 'escudo_hierro', name: 'Escudo de Hierro', icon: '🛡️', category: 'armor', equipSlot: 'shield', defense: 3, desc: 'Escudo pesado forjado (+3 🛡️).', sellPrice: 18 },
  nectar_elfico: { id: 'nectar_elfico', name: 'Néctar Élfico', icon: '🍯', category: 'consumable', healHp: 45, feedHunger: 35, restoreMana: 22, sellPrice: 7 },
  mineral_hierro: { id: 'mineral_hierro', name: 'Mineral de Hierro', icon: '🪨', category: 'resource', sellPrice: 6 },
  hierro_enano: { id: 'hierro_enano', name: 'Hierro Enano', icon: '⛓️', category: 'resource', sellPrice: 10 },
  especias_qadim: { id: 'especias_qadim', name: 'Especias de Qadim', icon: '🌶️', category: 'resource', sellPrice: 9 },
  perla_coral: { id: 'perla_coral', name: 'Perla del Coral', icon: '🐚', category: 'resource', sellPrice: 12 },
  tonico_colmillo: { id: 'tonico_colmillo', name: 'Tónico de Colmillo', icon: '🧬', category: 'consumable', healHp: 55, feedHunger: 20, restoreMana: 14, sellPrice: 8 },
  equipo_escalada: { id: 'equipo_escalada', name: 'Cuerda y Crampones', icon: '🧗', category: 'tool', sellPrice: 18 },
  balsa_madera: { id: 'balsa_madera', name: 'Balsa Portátil', icon: '🛶', category: 'tool', sellPrice: 15 }
};

export const CRAFT_RECIPES = [
  {
    id: 'flecha',
    name: 'Flechas (×10)',
    icon: '🏹',
    trade: 'smithing',
    repeatable: true,
    outputQty: 10,
    desc: 'Fabrica ×10 Flechas para arcos',
    cost: { ramita: 1, piedra: 1 }
  },
  {
    id: 'casco_cuero',
    name: 'Capucha de Cuero',
    icon: '🧢',
    trade: 'smithing',
    repeatable: false,
    desc: 'Casco inicial (+1 🛡️)',
    cost: { piel_lobo: 1, junco: 1 }
  },
  {
    id: 'tunica_viajero',
    name: 'Túnica de Viajero',
    icon: '👕',
    trade: 'smithing',
    repeatable: false,
    desc: 'Armadura básica (+1 🛡️)',
    cost: { junco: 3, ramita: 1 }
  },
  {
    id: 'pantalon_tela',
    name: 'Pantalón Reforzado',
    icon: '👖',
    trade: 'smithing',
    repeatable: false,
    desc: 'Pantalón inicial (+1 🛡️)',
    cost: { junco: 2, piel_lobo: 1 }
  },
  {
    id: 'botas_cuero',
    name: 'Botas de Cuero',
    icon: '🥾',
    trade: 'smithing',
    repeatable: false,
    desc: 'Botas iniciales (+1 🛡️)',
    cost: { piel_lobo: 1, ramita: 1 }
  },
  {
    id: 'grebas_lobo',
    name: 'Grebas de Lobo',
    icon: '🦺',
    trade: 'smithing',
    repeatable: false,
    desc: 'Pantalón reforzado (+2 🛡️)',
    cost: { piel_lobo: 2, mineral_hierro: 1 }
  },
  {
    id: 'escudo_hierro',
    name: 'Escudo de Hierro',
    icon: '🛡️',
    trade: 'smithing',
    repeatable: false,
    desc: 'Escudo forjado (+3 🛡️)',
    cost: { mineral_hierro: 2, madera: 1 }
  },
  {
    id: 'maza_madera',
    name: 'Garrote de Roble',
    icon: '🏏',
    trade: 'smithing',
    repeatable: false,
    desc: 'Maza inicial de madera (+4 🔨, entrena Maza)',
    cost: { madera: 2, ramita: 1 }
  },
  {
    id: 'hacha_mano',
    name: 'Hacha de Mano',
    icon: '🪓',
    trade: 'smithing',
    repeatable: false,
    desc: 'Hacha ligera de combate (+5 🪓, entrena Hacha)',
    cost: { ramita: 2, piedra: 2 }
  },
  {
    id: 'arco_corto',
    name: 'Arco Corto',
    icon: '🏹',
    trade: 'smithing',
    repeatable: false,
    desc: 'Arco inicial a distancia (+5 🏹, 4.4 pasos)',
    cost: { madera: 2, junco: 2 }
  },
  {
    id: 'vara_savia',
    name: 'Vara de Savia',
    icon: '🌿',
    trade: 'alchemy',
    repeatable: false,
    desc: 'Foco de Druida (incluye 💚 Curación Menor)',
    cost: { madera: 2, bayas: 2, hongo: 1 }
  },
  {
    id: 'baculo_elemental',
    name: 'Báculo Elemental',
    icon: '🔮',
    trade: 'alchemy',
    repeatable: false,
    desc: 'Foco de Mago (incluye ⚡ Chispa Arcana)',
    cost: { madera: 2, piedra: 2, junco: 1 }
  },
  {
    id: 'maza_hierro',
    name: 'Maza de Hierro',
    icon: '🔨',
    trade: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en Forja Alta (14 💰)',
    desc: 'Maza pesada forjada (+8 🔨)',
    cost: { mineral_hierro: 2, madera: 1 }
  },
  {
    id: 'hacha_piedra',
    name: 'Hacha de Piedra',
    icon: '🪓',
    trade: 'smithing',
    repeatable: false,
    desc: 'Permite talar madera de árboles (+3 Daño)',
    cost: { ramita: 2, piedra: 2 }
  },
  {
    id: 'pico_piedra',
    name: 'Pico de Piedra',
    icon: '⛏️',
    trade: 'smithing',
    repeatable: false,
    desc: 'Permite picar rocas para Minería (+2 🪨)',
    cost: { ramita: 2, piedra: 2 }
  },
  {
    id: 'cana_pescar',
    name: 'Caña de Pescar',
    icon: '🎣',
    trade: 'smithing',
    repeatable: false,
    desc: 'Permite pescar en costa o río',
    cost: { ramita: 2, junco: 1 }
  },
  {
    id: 'escudo_madera',
    name: 'Escudo de Madera',
    icon: '🛡️',
    trade: 'smithing',
    repeatable: false,
    desc: 'Defensa básica (+1 🛡️)',
    cost: { madera: 3, ramita: 1 }
  },
  {
    id: 'chaleco_lobo',
    name: 'Chaleco de Lobo',
    icon: '🧥',
    trade: 'smithing',
    repeatable: false,
    desc: 'Armadura ligera de cazador (+2 🛡️)',
    cost: { piel_lobo: 2, junco: 2 }
  },
  {
    id: 'pocion_vida',
    name: 'Poción de Vida',
    icon: '🧪',
    trade: 'alchemy',
    repeatable: true,
    teacherHint: 'Aprendible con Lyra o Sylva (10 💰)',
    desc: 'Restaura +40 ❤️ (+2/Nv. Alquimia)',
    cost: { bayas: 2, hongo: 1, junco: 1 }
  },
  {
    id: 'carne_asada',
    name: 'Carne Asada',
    icon: '🍖',
    trade: 'cooking',
    repeatable: true,
    teacherHint: 'Aprendible con Bram o Durin (8 💰)',
    desc: 'Comida energética (+50 ❤️)',
    cost: { carne: 1, ramita: 1 }
  },
  {
    id: 'pescado_asado',
    name: 'Pescado Asado',
    icon: '🐟',
    trade: 'cooking',
    repeatable: true,
    teacherHint: 'Aprendible con Tomás en el muelle (5 💰)',
    desc: 'Pescado dorado (+42 ❤️ +45 🍖)',
    cost: { pescado_crudo: 1, ramita: 1 }
  },
  {
    id: 'espada_hierro',
    name: 'Espada de Hierro',
    icon: '⚔️',
    trade: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Garen o Brokk (14 💰)',
    desc: 'Arma forjada (+7 Daño)',
    cost: { mineral_hierro: 2, madera: 1, colmillo: 1 }
  },
  {
    id: 'pico_hierro',
    name: 'Pico de Hierro',
    icon: '⛏️',
    trade: 'smithing',
    repeatable: false,
    desc: 'Herramienta avanzada para minería de altura',
    cost: { mineral_hierro: 2, madera: 2 }
  },
  {
    id: 'casco_enano',
    name: 'Casco Enano',
    icon: '🪖',
    trade: 'smithing',
    repeatable: false,
    desc: 'Yelmo forjado con hierro de montaña (+3 🛡️)',
    cost: { hierro_enano: 2, mineral_hierro: 1, piel_lobo: 1 }
  },
  {
    id: 'arco_elfico',
    name: 'Arco Élfico',
    icon: '🏹',
    trade: 'smithing',
    repeatable: false,
    desc: 'Arco largo (usa 🏹 Flechas, +9 ⚔️ a 5.2 pasos)',
    cost: { madera: 3, pluma: 2, junco: 1 }
  },
  {
    id: 'capa_elfica',
    name: 'Capa Élfica',
    icon: '🧝',
    trade: 'smithing',
    repeatable: false,
    desc: 'Capa ligera tejida con plumas y piel (+3 🛡️)',
    cost: { piel_lobo: 2, pluma: 3, junco: 2 }
  },
  {
    id: 'tonico_colmillo',
    name: 'Tónico de Colmillo',
    icon: '🧬',
    trade: 'alchemy',
    repeatable: true,
    desc: 'Elixir vigorizante (+55 ❤️ +20 🍖)',
    cost: { colmillo: 2, hongo: 1, bayas: 1 }
  },
  {
    id: 'equipo_escalada',
    name: 'Cuerda y Crampones',
    icon: '🧗',
    trade: 'smithing',
    repeatable: false,
    desc: 'Permite escalar cimas (>0.54) y acceder a minas de altura',
    cost: { mineral_hierro: 2, madera: 1, piel_lobo: 1, junco: 2 }
  },
  {
    id: 'balsa_madera',
    name: 'Balsa Portátil',
    icon: '🛶',
    trade: 'smithing',
    repeatable: false,
    desc: 'Permite cruzar lagos profundos y ríos',
    cost: { madera: 4, junco: 3, ramita: 2 }
  }
];

export const REGEN_MINUTES = 360; // 6 horas de juego para regenerar un nodo agotado
export const FISHING_NODE_USES = 3;

export const GATHERABLE_FEATURES = new Set([
  'twig',
  'pebble',
  'berryBush',
  'mushroom',
  'reeds',
  'rock',
  'quarry_rock',
  'iron_vein',
  'mine_shaft',
  'high_mine',
  'spice_bush',
  'tree',
  'birch',
  'pine',
  'swampTree',
  'acacia',
  'palm'
]);

const TREE_FEATURES = new Set(['tree', 'birch', 'pine', 'swampTree', 'acacia', 'palm']);

export function getMaxUsesForFeature(feature, hasAxe = false) {
  if (feature === 'twig' || feature === 'pebble') return 1;
  if (feature === 'mushroom') return 2;
  if (feature === 'reeds') return 3;
  if (feature === 'berryBush') return 4;
  if (feature === 'rock') return 4;
  if (feature === 'quarry_rock') return 5;
  if (feature === 'iron_vein') return 4;
  if (feature === 'mine_shaft') return 5;
  if (feature === 'high_mine') return 5;
  if (feature === 'spice_bush') return 3;
  if (TREE_FEATURES.has(feature)) return hasAxe ? 4 : 2;
  return 0;
}

export function isFishingWaterTile(tile) {
  return Boolean(tile && ((tile.elev <= 0 && !tile.isAnomaly && tile.biome !== 'Banquisa Polar') || tile.isRiver || tile.isLake));
}

export function createInventoryState() {
  return {
    gold: 25,
    bag: {
      bayas: 2,
      flecha: 12
    },
    depot: {},
    equippedTool: null,
    equippedWeapon: null,
    equippedHead: null,
    equippedArmor: null,
    equippedLegs: null,
    equippedBoots: null,
    equippedShield: null
  };
}

export function ensureInventorySlots(inv) {
  if (!inv || typeof inv !== 'object') return inv;
  if (inv.equippedHead === undefined) inv.equippedHead = null;
  if (inv.equippedLegs === undefined) inv.equippedLegs = null;
  if (inv.equippedBoots === undefined) inv.equippedBoots = null;
  if (inv.equippedShield === undefined) inv.equippedShield = null;
  if (inv.equippedArmor === 'casco_enano') {
    inv.equippedHead = 'casco_enano';
    inv.equippedArmor = null;
  } else if (inv.equippedArmor === 'escudo_madera') {
    inv.equippedShield = 'escudo_madera';
    inv.equippedArmor = null;
  }
  return inv;
}

export function getItemCount(container, itemId) {
  return (container && container[itemId]) || 0;
}

export function addItem(container, itemId, qty = 1) {
  if (qty <= 0) return;
  container[itemId] = (container[itemId] || 0) + qty;
}

export function removeItem(container, itemId, qty = 1) {
  const curr = getItemCount(container, itemId);
  if (curr < qty) return false;
  const next = curr - qty;
  if (next <= 0) delete container[itemId];
  else container[itemId] = next;
  return true;
}

export function getNodeState(inv, worldState, tile, totalMinutes = 0) {
  const isFishingSpot = isFishingWaterTile(tile);
  if (!tile || (!GATHERABLE_FEATURES.has(tile.feature) && !isFishingSpot)) {
    return { gatherable: false, depleted: false, usesLeft: 0, chopped: false };
  }
  const hasAxe = inv && (inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0 || inv.equippedWeapon === 'hacha_orca' || getItemCount(inv.bag, 'hacha_orca') > 0);
  const maxUses = isFishingSpot ? FISHING_NODE_USES : getMaxUsesForFeature(tile.feature, hasAxe);
  const tileKey = tile.tileKey || `${Math.round(tile.elev * 1000)}:${tile.feature || 'none'}:${tile.biome || ''}`;
  const key = isFishingSpot ? `fishing:${tileKey}` : tileKey;
  const nodes = worldState && worldState.nodes ? worldState.nodes : null;
  const rec = nodes ? nodes[key] : null;

  if (rec && !isNodeCompatibleWithTile(rec, tile)) {
    delete nodes[key];
    return { gatherable: true, depleted: false, usesLeft: maxUses, chopped: false, key };
  }

  if (!rec) {
    return { gatherable: true, depleted: false, usesLeft: maxUses, chopped: false, key };
  }

  // Chequear regeneración si estaba agotado usando reloj acumulado
  if (rec.usesLeft <= 0 && rec.depletedAt !== null && rec.depletedAt !== undefined) {
    const elapsed = totalMinutes - rec.depletedAt;
    if (elapsed >= REGEN_MINUTES || elapsed < 0) {
      delete nodes[key];
      return { gatherable: true, depleted: false, usesLeft: maxUses, chopped: false, key };
    }
    return { gatherable: true, depleted: true, usesLeft: 0, chopped: Boolean(rec.chopped), key };
  }

  return {
    gatherable: true,
    depleted: rec.usesLeft <= 0,
    usesLeft: rec.usesLeft,
    chopped: Boolean(rec.chopped),
    key
  };
}

export function gatherFromTile(inv, worldState, tile, totalMinutes = 0, player = null) {
  if (!tile) return { ok: false, msg: 'No hay nada para recolectar aquí' };

  const hasRod = inv.equippedTool === 'cana_pescar' || getItemCount(inv.bag, 'cana_pescar') > 0;
  const isWater = isFishingWaterTile(tile);
  if (isWater) {
    if (!hasRod) {
      return { ok: false, msg: 'Para pescar necesitás 🎣 Caña de Pescar (⚒️ Crafteo o Pescador Tomás)' };
    }
    inv.equippedTool = 'cana_pescar';
  } else {
    const hasClimbGear = inv.equippedTool === 'equipo_escalada' || getItemCount(inv.bag, 'equipo_escalada') > 0;
    if (tile.elev > 0.54 && !tile.isAnomaly && !tile.isPass && !hasClimbGear) {
      return { ok: false, msg: 'Terreno demasiado escarpado — requiere 🧗 Cuerda y Crampones' };
    }
  }

  const f = tile.feature;
  if (!isWater && !GATHERABLE_FEATURES.has(f)) {
    return { ok: false, msg: 'No hay recursos aquí — buscá ramitas 🌿, piedritas 🪨 o arbustos' };
  }

  const hasAxe = inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0 || inv.equippedWeapon === 'hacha_orca' || getItemCount(inv.bag, 'hacha_orca') > 0;
  const hasPick = inv.equippedTool === 'pico_piedra' || getItemCount(inv.bag, 'pico_piedra') > 0 || inv.equippedWeapon === 'pico_hierro' || getItemCount(inv.bag, 'pico_hierro') > 0;
  const node = getNodeState(inv, worldState, tile, totalMinutes);
  if (node.depleted) {
    return {
      ok: false,
      depleted: true,
      msg: isWater
        ? 'Punto de pesca agotado — buscá otro tile o esperá 6 horas de juego'
        : 'Recurso agotado — buscá otro o esperá que regenere'
    };
  }

  const nextUses = Math.max(0, node.usesLeft - 1);
  const chopped = TREE_FEATURES.has(f) && hasAxe && nextUses === 0;
  if (worldState && worldState.nodes) {
    worldState.nodes[node.key] = {
      usesLeft: nextUses,
      depletedAt: nextUses === 0 ? totalMinutes : null,
      chopped,
      biome: tile.biome,
      feature: tile.feature,
      ...(isWater ? { nodeType: 'fishing' } : {})
    };
  }

  if (isWater) {
    let fishBonus = 0;
    if (player) {
      ensurePlayerSkills(player);
      const fLvl = player.trades.fishing?.level || 1;
      if (fLvl > 1 && Math.random() < Math.min(0.45, (fLvl - 1) * 0.12)) fishBonus = 1;
      grantTradeXp(player, 'fishing', 5);
    }
    const qty = 1 + fishBonus;
    addItem(inv.bag, 'pescado_crudo', qty);
    let pearlTxt = '';
    if ((tile.tempC >= 18 || tile.biome === 'Costa Arenosa' || tile.biome === 'Mar de Coral') && Math.random() < 0.22) {
      addItem(inv.bag, 'perla_coral', 1);
      pearlTxt = ' + 1 🐚 Perla del Coral';
    }
    const usesTxt = nextUses > 0
      ? ` (${nextUses} intentos restantes)`
      : ' (punto agotado; regenera en 6 horas de juego)';
    return { ok: true, itemId: 'pescado_crudo', qty, msg: `+${qty} 🐟 Pescado Crudo${pearlTxt}${usesTxt}` };
  }

  const tradeBonus = (tradeKey) => {
    if (!player) return 0;
    ensurePlayerSkills(player);
    const lvl = player.trades[tradeKey]?.level || 1;
    return (lvl > 1 && Math.random() < Math.min(0.45, (lvl - 1) * 0.12)) ? 1 : 0;
  };

  if (TREE_FEATURES.has(f)) {
    if (hasAxe) {
      if (getItemCount(inv.bag, 'hacha_piedra') > 0) inv.equippedTool = 'hacha_piedra';
      const qty = 1 + tradeBonus('logging');
      addItem(inv.bag, 'madera', qty);
      if (player) grantTradeXp(player, 'logging', 5);
      const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (talado)';
      return { ok: true, itemId: 'madera', qty, msg: `+${qty} 🪵 Madera${leftTxt}` };
    }
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'ramita', qty);
    if (player) grantTradeXp(player, 'gathering', 3);
    const hint = nextUses === 0 ? ' (sin ramas, fabricá Hacha)' : ` (${nextUses} rest.)`;
    return { ok: true, itemId: 'ramita', qty, msg: `+${qty} 🌿 Ramita${hint}` };
  }

  if (f === 'twig') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'ramita', qty);
    if (player) grantTradeXp(player, 'gathering', 3);
    return { ok: true, itemId: 'ramita', qty, msg: `+${qty} 🌿 Ramita` };
  }
  if (f === 'pebble') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'piedra', qty);
    if (player) grantTradeXp(player, 'gathering', 3);
    return { ok: true, itemId: 'piedra', qty, msg: `+${qty} 🪨 Piedra` };
  }
  if (f === 'rock' || f === 'quarry_rock') {
    if (hasPick) {
      if (getItemCount(inv.bag, 'pico_piedra') > 0) inv.equippedTool = 'pico_piedra';
      const qty = (f === 'quarry_rock' ? 3 : 2) + tradeBonus('mining');
      addItem(inv.bag, 'piedra', qty);
      let extraIron = '';
      if (f === 'quarry_rock' || Math.random() < 0.45) {
        addItem(inv.bag, 'mineral_hierro', 1);
        extraIron = ' + 1 🪨 Mineral de Hierro';
      }
      if (player) grantTradeXp(player, 'mining', 5);
      const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (agotada)';
      return { ok: true, itemId: 'piedra', qty, msg: `+${qty} 🪨 Piedra${extraIron}${leftTxt}` };
    }
    addItem(inv.bag, 'piedra', 1);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.; fabricá Pico)` : ' (agotada)';
    return { ok: true, itemId: 'piedra', qty: 1, msg: `+1 🪨 Piedra${leftTxt}` };
  }
  if (f === 'high_mine') {
    if (hasPick) {
      if (getItemCount(inv.bag, 'pico_piedra') > 0) inv.equippedTool = 'pico_piedra';
      const qty = 2 + tradeBonus('mining');
      addItem(inv.bag, 'hierro_enano', qty);
      addItem(inv.bag, 'mineral_hierro', 1);
      if (player) grantTradeXp(player, 'mining', 10);
      const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (mina agotada)';
      return { ok: true, itemId: 'hierro_enano', qty, msg: `+${qty} ⛓️ Hierro Enano + 1 🪨 Mineral de Hierro${leftTxt}` };
    }
    addItem(inv.bag, 'hierro_enano', 1);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.; usá Pico para más mineral)` : ' (mina agotada)';
    return { ok: true, itemId: 'hierro_enano', qty: 1, msg: `+1 ⛓️ Hierro Enano${leftTxt}` };
  }
  if (f === 'iron_vein' || f === 'mine_shaft') {
    if (hasPick) {
      if (getItemCount(inv.bag, 'pico_piedra') > 0) inv.equippedTool = 'pico_piedra';
      const qty = (f === 'mine_shaft' ? 2 : 1) + tradeBonus('mining');
      addItem(inv.bag, 'mineral_hierro', qty);
      let dwarfTxt = '';
      if (tile.elev >= 0.44 || tile.biome === 'Alta Montaña' || f === 'mine_shaft') {
        addItem(inv.bag, 'hierro_enano', 1);
        dwarfTxt = ' + 1 ⛓️ Hierro Enano';
      }
      if (player) grantTradeXp(player, 'mining', 7);
      const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (veta agotada)';
      return { ok: true, itemId: 'mineral_hierro', qty, msg: `+${qty} 🪨 Mineral de Hierro${dwarfTxt}${leftTxt}` };
    }
    addItem(inv.bag, 'mineral_hierro', 1);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.; usá Pico para Hierro Enano)` : ' (agotada)';
    return { ok: true, itemId: 'mineral_hierro', qty: 1, msg: `+1 🪨 Mineral de Hierro${leftTxt}` };
  }
  if (f === 'spice_bush') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'especias_qadim', qty);
    if (player) grantTradeXp(player, 'gathering', 4);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (agotado)';
    return { ok: true, itemId: 'especias_qadim', qty, msg: `+${qty} 🌶️ Especias de Qadim${leftTxt}` };
  }
  if (f === 'berryBush') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'bayas', qty);
    if (player) grantTradeXp(player, 'gathering', 3);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (arbusto vacío)';
    return { ok: true, itemId: 'bayas', qty, msg: `+${qty} 🫐 Bayas${leftTxt}` };
  }
  if (f === 'mushroom') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'hongo', qty);
    if (player) grantTradeXp(player, 'gathering', 4);
    return { ok: true, itemId: 'hongo', qty, msg: `+${qty} 🍄 Hongo Comestible` };
  }
  if (f === 'reeds') {
    const qty = 1 + tradeBonus('gathering');
    addItem(inv.bag, 'junco', qty);
    if (player) grantTradeXp(player, 'gathering', 3);
    return { ok: true, itemId: 'junco', qty, msg: `+${qty} 🌾 Juncos` };
  }

  return { ok: false, msg: 'No hay nada para recolectar aquí' };
}

export function craftStoneAxe(inv) {
  if (inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0) {
    return { ok: false, msg: 'Ya tenés un Hacha de Piedra' };
  }
  if (getItemCount(inv.bag, 'ramita') < 2 || getItemCount(inv.bag, 'piedra') < 2) {
    return { ok: false, msg: 'Necesitás 2 🌿 Ramitas y 2 🪨 Piedras' };
  }
  removeItem(inv.bag, 'ramita', 2);
  removeItem(inv.bag, 'piedra', 2);
  addItem(inv.bag, 'hacha_piedra', 1);
  inv.equippedTool = 'hacha_piedra';
  return { ok: true, msg: '¡Fabricaste y equipaste 🪓 Hacha de Piedra!' };
}

export function consumeItem(inv, player, itemId) {
  const def = ITEMS[itemId];
  if (!def || def.category !== 'consumable') {
    return { ok: false, msg: 'Este objeto no se puede consumir' };
  }
  if (getItemCount(inv.bag, itemId) <= 0) {
    return { ok: false, msg: `No tenés ${def.name}` };
  }
  const canFeed = (def.feedHunger || 0) > 0 && (player.hunger ?? 100) < (player.maxHunger ?? 100);
  const manaGain = def.restoreMana || 0;
  const canMana = manaGain > 0 && player.mana < player.maxMana;
  if (player.hp >= player.maxHp && !canFeed && !canMana) {
    return { ok: false, msg: 'Tu vida, saciedad y maná ya están al máximo' };
  }
  removeItem(inv.bag, itemId, 1);
  let heal = def.healHp || 0;
  if (itemId === 'pocion_vida' && player.trades?.alchemy) {
    heal += Math.max(0, (player.trades.alchemy.level - 1) * 2);
  }
  if (heal > 0) player.hp = Math.min(player.maxHp, player.hp + heal);
  const feed = def.feedHunger || 0;
  if (feed > 0) {
    player.hunger = Math.min(player.maxHunger ?? 100, (player.hunger ?? 100) + feed);
  }
  if (manaGain > 0) {
    player.mana = Math.min(player.maxMana, player.mana + manaGain);
  }
  const feedTxt = feed > 0 ? ` · +${feed} 🍖` : '';
  const manaTxt = manaGain > 0 ? ` · +${manaGain} ✨` : '';
  const healTxt = heal > 0 ? `+${heal} ❤️` : '';
  return { ok: true, msg: `Usaste ${def.icon} ${def.name} (${healTxt}${feedTxt}${manaTxt})` };
}

export function buyFromNpc(inv, itemId, cost) {
  const def = ITEMS[itemId];
  if (!def) return { ok: false, msg: 'Objeto inválido' };
  if (itemId === 'espada_hierro' && (inv.equippedWeapon === 'espada_hierro' || getItemCount(inv.bag, 'espada_hierro') > 0)) {
    return { ok: false, msg: 'Ya tenés una Espada de Hierro' };
  }
  if (itemId === 'hacha_piedra' && (inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0)) {
    return { ok: false, msg: 'Ya tenés un Hacha de Piedra' };
  }
  if (itemId === 'pico_piedra' && (inv.equippedTool === 'pico_piedra' || getItemCount(inv.bag, 'pico_piedra') > 0)) {
    return { ok: false, msg: 'Ya tenés un Pico de Piedra' };
  }
  if (itemId === 'cana_pescar' && (inv.equippedTool === 'cana_pescar' || getItemCount(inv.bag, 'cana_pescar') > 0)) {
    return { ok: false, msg: 'Ya tenés una Caña de Pescar' };
  }
  if (inv.gold < cost) {
    return { ok: false, msg: `Te faltan ${cost - inv.gold} de oro` };
  }
  inv.gold -= cost;
  addItem(inv.bag, itemId, 1);
  if (itemId === 'espada_hierro') inv.equippedWeapon = 'espada_hierro';
  if (itemId === 'hacha_piedra' || itemId === 'pico_piedra' || itemId === 'cana_pescar') inv.equippedTool = itemId;
  return { ok: true, msg: `Compraste ${def.icon} ${def.name} (-${cost} 💰)` };
}

export function sellResourcesToNpc(inv, filterIds) {
  let totalGold = 0;
  let count = 0;
  for (const id of filterIds) {
    const qty = getItemCount(inv.bag, id);
    const def = ITEMS[id];
    if (qty > 0 && def) {
      totalGold += qty * def.sellPrice;
      count += qty;
      delete inv.bag[id];
    }
  }
  if (count === 0) {
    return { ok: false, totalGold: 0, count: 0, msg: 'No tenés esos recursos para vender' };
  }
  inv.gold += totalGold;
  return { ok: true, totalGold, count, msg: `Vendiste ${count} objetos (+${totalGold} 💰)` };
}

export function depositAllToDepot(inv) {
  let count = 0;
  for (const [id, qty] of Object.entries(inv.bag)) {
    const def = ITEMS[id];
    if (def && def.category === 'material' && qty > 0) {
      addItem(inv.depot, id, qty);
      delete inv.bag[id];
      count += qty;
    }
  }
  if (count === 0) {
    return { ok: false, count: 0, msg: 'No tenés materiales para guardar en el Depósito' };
  }
  return { ok: true, count, msg: `Guardaste ${count} materiales en tu Depósito` };
}

export function withdrawAllFromDepot(inv) {
  let count = 0;
  for (const [id, qty] of Object.entries(inv.depot)) {
    if (qty > 0) {
      addItem(inv.bag, id, qty);
      delete inv.depot[id];
      count += qty;
    }
  }
  if (count === 0) {
    return { ok: false, count: 0, msg: 'Tu Depósito está vacío' };
  }
  return { ok: true, count, msg: `Retiraste ${count} materiales del Depósito` };
}

export function getSellPreview(inv, filterIds) {
  const parts = [];
  let totalGold = 0;
  for (const id of filterIds) {
    const qty = getItemCount(inv.bag, id);
    const def = ITEMS[id];
    if (qty > 0 && def) {
      const sub = qty * def.sellPrice;
      totalGold += sub;
      parts.push(`${def.icon}×${qty} (${sub}💰)`);
    }
  }
  return { totalGold, parts };
}

export function getPlayerDefense(inv) {
  if (!inv) return 0;
  ensureInventorySlots(inv);
  let total = 0;
  for (const key of ['equippedHead', 'equippedArmor', 'equippedLegs', 'equippedBoots', 'equippedShield']) {
    const id = inv[key];
    if (id && ITEMS[id]?.defense) total += ITEMS[id].defense;
  }
  return total;
}

export function craftRecipe(inv, recipeId, player = null) {
  const recipe = CRAFT_RECIPES.find(r => r.id === recipeId);
  if (!recipe) return { ok: false, msg: 'Receta desconocida' };

  if (player) {
    ensurePlayerSkills(player);
    if (recipe.teacherHint && !player.knownRecipes.includes(recipeId)) {
      return { ok: false, msg: recipe.teacherHint || 'Todavía no aprendiste esta receta' };
    }
  }

  if (!recipe.repeatable && (getItemCount(inv.bag, recipeId) > 0 || inv.equippedTool === recipeId || inv.equippedArmor === recipeId || inv.equippedHead === recipeId || inv.equippedLegs === recipeId || inv.equippedBoots === recipeId || inv.equippedShield === recipeId || inv.equippedWeapon === recipeId)) {
    return { ok: false, msg: `Ya tenés ${recipe.icon} ${recipe.name}` };
  }

  for (const [matId, qty] of Object.entries(recipe.cost)) {
    if (getItemCount(inv.bag, matId) < qty) {
      const mat = ITEMS[matId];
      return { ok: false, msg: `Te faltan materiales (${qty} ${mat ? mat.icon + ' ' + mat.name : matId})` };
    }
  }

  for (const [matId, qty] of Object.entries(recipe.cost)) {
    removeItem(inv.bag, matId, qty);
  }
  const qtyOut = recipe.outputQty || 1;
  addItem(inv.bag, recipeId, qtyOut);
  const itemDef = ITEMS[recipeId];
  if (itemDef && itemDef.category === 'tool') inv.equippedTool = recipeId;
  if (itemDef && itemDef.category === 'armor') {
    const slotKey = itemDef.equipSlot === 'head' ? 'equippedHead' : itemDef.equipSlot === 'legs' ? 'equippedLegs' : itemDef.equipSlot === 'boots' ? 'equippedBoots' : itemDef.equipSlot === 'shield' ? 'equippedShield' : 'equippedArmor';
    inv[slotKey] = recipeId;
  }
  if (itemDef && itemDef.category === 'weapon') inv.equippedWeapon = recipeId;
  if (player && recipe.trade) {
    const trRes = grantTradeXp(player, recipe.trade, 8);
    if (trRes.leveledUp) {
      return { ok: true, msg: `¡Creaste ${recipe.icon} ${recipe.name}! (¡Oficio Nv.${trRes.level}!)` };
    }
  }
  return { ok: true, msg: `¡Fabricaste ${recipe.icon} ${recipe.name}!` };
}

export function toggleEquipItem(inv, itemId) {
  const def = ITEMS[itemId];
  if (!def) return { ok: false, msg: 'Objeto inválido' };
  if (getItemCount(inv.bag, itemId) <= 0) return { ok: false, msg: `No tenés ${def.name}` };

  if (def.category === 'weapon') {
    if (inv.equippedWeapon === itemId) {
      inv.equippedWeapon = null;
      return { ok: true, msg: `Guardaste ${def.icon} ${def.name}` };
    }
    inv.equippedWeapon = itemId;
    return { ok: true, msg: `Equipaste ${def.icon} ${def.name}` };
  }
  if (def.category === 'tool') {
    if (inv.equippedTool === itemId) {
      inv.equippedTool = null;
      return { ok: true, msg: `Guardaste ${def.icon} ${def.name}` };
    }
    inv.equippedTool = itemId;
    return { ok: true, msg: `Equipaste ${def.icon} ${def.name}` };
  }
  if (def.category === 'armor') {
    ensureInventorySlots(inv);
    const slotKey = def.equipSlot === 'head' ? 'equippedHead' : def.equipSlot === 'legs' ? 'equippedLegs' : def.equipSlot === 'boots' ? 'equippedBoots' : def.equipSlot === 'shield' ? 'equippedShield' : 'equippedArmor';
    if (inv[slotKey] === itemId) {
      inv[slotKey] = null;
      return { ok: true, msg: `Te sacaste ${def.icon} ${def.name}` };
    }
    inv[slotKey] = itemId;
    return { ok: true, msg: `Equipaste ${def.icon} ${def.name}` };
  }
  return { ok: false, msg: 'Este objeto no se puede equipar' };
}


export function getRecipeCategory(recipe) {
  if (!recipe) return 'equipment';
  const def = ITEMS[recipe.id];
  if (recipe.trade === 'cooking') return 'cooking';
  if (recipe.trade === 'alchemy' || def?.weaponType === 'nature' || def?.weaponType === 'arcane') return 'alchemy';
  if (def?.category === 'tool') return 'tools';
  return 'equipment';
}
