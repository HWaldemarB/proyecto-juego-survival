import { TILE_METERS } from './config.js';
import { haversineKm, metersToLatLon } from './coords.js';
import { hash2 } from './noise.js';
import { sampleLocalTile } from './worldGen.js';
import { ZONE_MAX_LEVEL, getOrcCampChance, getOrcCampRoster, getSpeciesLevel, getZoneAt, getZoneRoster } from './zones.js';
import { tickCreaturePoison } from './poison.js';
import { ENDGAME_ZONES } from './endgame.js';
import { LAKE_EXPEDITION_LANDING } from './seaRoutes.js';
import { WOLF_GLADE, WOLF_GLADE_PACK, getWolfGladeZoneAt, isInWolfGlade } from './wolfglade.js';
import { BEAR_CUBIL, BEAR_CUBIL_PACK, getBearCubilZoneAt, isInBearCubil } from './osocubil.js';
import { GOAT_CRAG, GOAT_CRAG_PACK, getGoatCragZoneAt, isInGoatCrag } from './goatcrag.js';
import { WHITE_HART, WHITE_HART_PACK, getWhiteHartZoneAt, isInWhiteHart } from './whitehart.js';
import { getHuntingGroundForZone, huntingRespawnMinutes } from './hunting.js';

/**
 * Catálogo de fauna por bioma, comportamiento autónomo y sistema de combate/botín en Sector Local.
 */
export const FAUNA_SPECIES = {
  /* Caballo salvaje (monturas v1): presa de la campiña y los campos.
     Herido y agotado se deja acercar: con un lazo de cuero (Curtiembre) y una
     montura de cuero se lo doma como montura. */
  wild_horse: {
    id: 'fa_caballo_salvaje',
    name: 'Caballo salvaje',
    temperament: 'Asustadizo',
    habitat: 'land',
    maxHp: 30,
    atk: 0,
    xp: 14,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.8 }, { id: 'cria_caballo', qty: 1, chance: 0.13 }],
    biomes: ['Pradera / Pampa', 'Estepa Templada', 'Bosque Templado', 'Matorral Seco', 'Sabana'],
    capturable: {
      mount: 'wildhorse',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.45,
      hpBonus: 0.35,
      hpMaxRatio: 0.35,
      exhaustedRatio: 0.35
    }
  },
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
    loot: [
      { id: 'carne', qty: 2, chance: 0.9 },
      { id: 'piel_jabali', qty: 1, chance: 0.8 }
    ],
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
    poison: 'snake',
    loot: [{ id: 'colmillo', qty: 1, chance: 0.75 }],
    biomes: ['Pantano / Humedal', 'Bosque Húmedo', 'Selva Tropical', 'Matorral Seco', 'Sabana']
  },
  goat: {
    id: 'fa_cabra',
    name: 'Cabra montés',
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
      { id: 'colmillo', qty: 1, chance: 0.7 },
      { id: 'piel_yacare', qty: 1, chance: 0.85 }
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
    loot: [{ id: 'carne', qty: 1, chance: 0.8 }, { id: 'cria_camello', qty: 1, chance: 0.13 }],
    biomes: ['Desierto Árido', 'Sabana'],
    capturable: {
      mount: 'camel',
      lure: 'cebo_grano',
      mountItem: 'montura_cuero',
      baseChance: 0.5,
      hpBonus: 0.3,
      hpMaxRatio: 0.35,
      exhaustedRatio: 0.35
    }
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
  /* Cuellilargo del lago (fase 7): la montura acuática. Mansa como pocas, de cuello
     largo y caparazón redondo donde te subís; sale a la orilla de lagos y aguas mansas
     y se deja domar con lazo de cuero. Vive en la laguna artificial de la isla. */
  cuellilargo: {
    id: 'fa_cuellilargo',
    name: 'Cuellilargo del lago',
    temperament: 'Manso',
    habitat: 'amphibious',
    maxHp: 60,
    atk: 0,
    xp: 26,
    hostile: false,
    retaliates: false,
    loot: [{ id: 'carne', qty: 1, chance: 0.75 }, { id: 'cria_cuellilargo', qty: 1, chance: 0.13 }],
    biomes: ['Lago Interior'],
    capturable: {
      mount: 'cuellilargo',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.4,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3
    }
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
  /* ---------- Criaturas nuevas: marcan los escalones de dificultad ---------- */
  wolf_thin: {
    id: 'fa_lobo_flaco',
    name: 'Lobo flaco',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 20,
    atk: 4,
    xp: 14,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'colmillo', qty: 1, chance: 0.5 },
      { id: 'carne', qty: 1, chance: 0.6 },
      { id: 'piel_lobo', qty: 1, chance: 0.35 }
    ],
    biomes: ['Pradera / Pampa', 'Estepa Templada', 'Costa Arenosa', 'Matorral Seco', 'Bosque Templado']
  },
  spider: {
    id: 'fa_arana',
    name: 'Araña gigante',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 40,
    atk: 8,
    xp: 40,
    hostile: true,
    retaliates: true,
    poison: 'spider',
    loot: [
      { id: 'seda_arana', qty: 1, chance: 0.8 },
      { id: 'colmillo', qty: 1, chance: 0.35 },
      { id: 'cria_arana', qty: 1, chance: 0.13 }
    ],
    biomes: ['Bosque Húmedo', 'Selva Tropical', 'Pantano / Humedal', 'Bosque Templado', 'Bosque Estacional'],
    // Montura no herbívora (fase 6): se doma con lazo de cuero y montura de cuero;
    // herida a fondo queda agotada (no persigue) y se deja capturar. Vive en el criadero.
    capturable: {
      mount: 'spider',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.4,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3
    }
  },
  wolf_black: {
    id: 'fa_lobo_negro',
    name: 'Lobo negro',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 72,
    atk: 11,
    xp: 66,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'piel_lobo', qty: 2, chance: 0.9 },
      { id: 'colmillo', qty: 2, chance: 0.85 },
      { id: 'cria_lobo_negro', qty: 1, chance: 0.13 }
    ],
    biomes: ['Bosque Templado', 'Taiga Boreal', 'Estepa Fría', 'Alta Montaña', 'Bosque Estacional'],
    // Montura especial: el más rápido en tierra (×1.85), no herbívoro (va al criadero).
    // Se doma igual que la araña: lazo de cuero + montura de cuero, con compasión.
    capturable: {
      mount: 'blackwolf',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.3,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3
    }
  },
  // Oso de las Cumbres: el amo de Pico de Hierro (Nv.15). Vive sólo en el Cubil
  // del Oso de las Cumbres, en la Alta Montaña al nordeste del campamento.
  // Montura especial: ×1.60 en tierra firme y ×1.80 en la montaña (Alta Montaña,
  // Estepa Fría, Tundra). No herbívoro: la cría y la montura van al criadero.
  bear_peak: {
    id: 'fa_oso_cumbres',
    name: 'Oso de las Cumbres',
    temperament: 'Territorial',
    habitat: 'land',
    maxHp: 150,
    atk: 17,
    xp: 130,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'piel_oso', qty: 2, chance: 0.95 },
      { id: 'carne', qty: 4, chance: 0.9 },
      { id: 'colmillo', qty: 2, chance: 0.7 },
      { id: 'cria_oso_cumbres', qty: 1, chance: 0.13 }
    ],
    biomes: ['Alta Montaña'],
    capturable: {
      mount: 'peakbear',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.25,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3
    }
  },
  // Cabra montesa: la trepadora del Risco de la Cabra (Nv.12), en la roca alta al
  // norte de Forja Alta. Montura especial: sube la roca alta sin Cuerda ni
  // Crampones (×1.50 en tierra firme y ×1.90 en la montaña). No herbívora: la cría
  // y la montura van al criadero.
  goat_crag: {
    id: 'fa_cabra_montesa',
    name: 'Cabra montesa',
    temperament: 'Trepadora',
    habitat: 'land',
    maxHp: 46,
    atk: 9,
    xp: 70,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'carne', qty: 2, chance: 0.9 },
      { id: 'cria_cabra_montesa', qty: 1, chance: 0.13 }
    ],
    biomes: ['Alta Montaña'],
    capturable: {
      mount: 'mountaingoat',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.3,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3
    }
  },
  // Ciervo blanco gigante: el señor del Claro del Ciervo Blanco (Nv.15), escondido
  // en lo más profundo del bosque de Lórien. Es arisco, no ataca y huye en zigzag;
  // se doma agotado con el Lazo de Cuero y la Montura de Cuero, y se deja acercar
  // con Néctar Élfico (hasta +50 %). Montura especial: ×1.70 en tierra firme y
  // ×1.95 en el bosque, la más rápida entre los árboles. Herbívoro: la cría y la
  // montura van al corral de pasto.
  deer_white: {
    id: 'fa_ciervo_blanco',
    name: 'Ciervo blanco',
    temperament: 'Arisco',
    habitat: 'land',
    maxHp: 52,
    atk: 0,
    xp: 60,
    hostile: false,
    retaliates: false,
    loot: [
      { id: 'carne', qty: 2, chance: 0.9 },
      { id: 'cria_ciervo_blanco', qty: 1, chance: 0.13 }
    ],
    biomes: ['Bosque Estacional'],
    capturable: {
      mount: 'whitehart',
      lure: 'lazo_cuero',
      mountItem: 'montura_cuero',
      baseChance: 0.2,
      hpBonus: 0.4,
      hpMaxRatio: 0.3,
      exhaustedRatio: 0.3,
      nectar: 'nectar_elfico',
      nectarBonus: 0.1,
      nectarMax: 5
    }
  },
  bear: {
    id: 'fa_oso',
    name: 'Oso pardo',
    temperament: 'Territorial',
    habitat: 'land',
    maxHp: 115,
    atk: 14,
    xp: 92,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'piel_oso', qty: 1, chance: 0.9 },
      { id: 'carne', qty: 3, chance: 0.85 },
      { id: 'colmillo', qty: 1, chance: 0.5 }
    ],
    biomes: ['Alta Montaña', 'Bosque Templado', 'Taiga Boreal', 'Estepa Fría']
  },
  scorpion: {
    id: 'fa_escorpion',
    name: 'Escorpión gigante',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 64,
    atk: 12,
    xp: 78,
    hostile: true,
    retaliates: true,
    poison: 'scorpion',
    loot: [
      { id: 'aguijon_escorpion', qty: 1, chance: 0.85 },
      { id: 'colmillo', qty: 1, chance: 0.3 }
    ],
    biomes: ['Matorral Seco', 'Desierto Árido', 'Estepa Fría', 'Sabana']
  },
  /* Orcos: además de colmillos, carne y el hacha orca, sueltan las Placas de Guerra Orcas
     (botín de Krag-Mor, no se fabrican ni se venden en mostrador). Grommash, el jefe, es el que
     más chance tiene por pieza; guerreros y chamán dan chances bajas y el explorador sólo botas. */
  orc_scout: {
    id: 'fa_orco_explorador',
    name: 'Orco Explorador',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 96,
    atk: 14,
    xp: 115,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'colmillo', qty: 1, chance: 0.7 },
      { id: 'carne', qty: 1, chance: 0.6 },
      { id: 'hacha_orca', qty: 1, chance: 0.12 },
      { id: 'botas_orca', qty: 1, chance: 0.05 }
    ],
    biomes: []
  },
  orc_warrior: {
    id: 'fa_orco_guerrero',
    name: 'Guerrero Orco',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 186,
    atk: 26,
    xp: 368,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'carne', qty: 1, chance: 0.65 },
      { id: 'hacha_orca', qty: 1, chance: 0.28 },
      { id: 'yelmo_orca', qty: 1, chance: 0.10 },
      { id: 'grebas_orca', qty: 1, chance: 0.10 },
      { id: 'botas_orca', qty: 1, chance: 0.12 },
      { id: 'escudo_orca', qty: 1, chance: 0.05 },
      { id: 'coraza_orca', qty: 1, chance: 0.03 }
    ],
    biomes: []
  },
  orc_shaman: {
    id: 'fa_orco_chaman',
    name: 'Chamán Orco',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 148,
    atk: 32,
    xp: 460,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'pocion_vida', qty: 1, chance: 0.55 },
      { id: 'colmillo', qty: 2, chance: 0.85 },
      { id: 'yelmo_orca', qty: 1, chance: 0.06 },
      { id: 'grebas_orca', qty: 1, chance: 0.05 },
      { id: 'botas_orca', qty: 1, chance: 0.06 },
      { id: 'escudo_orca', qty: 1, chance: 0.03 },
      { id: 'coraza_orca', qty: 1, chance: 0.02 }
    ],
    biomes: []
  },
  orc_warchief: {
    id: 'fa_orco_jefe',
    name: 'Grommash, Jefe Orco',
    temperament: 'Jefe Hostil',
    habitat: 'land',
    maxHp: 475,
    atk: 54,
    xp: 1215,
    hostile: true,
    retaliates: true,
    isBoss: true,
    loot: [
      { id: 'hacha_orca', qty: 1, chance: 1.0 },
      { id: 'espada_hierro', qty: 1, chance: 0.5 },
      { id: 'estandarte_grommash', qty: 1, chance: 1.0 },
      { id: 'carne', qty: 2, chance: 1.0 },
      /* Placas de Guerra Orcas: Grommash es el que más suelta; ver también guerreros y chamán. */
      { id: 'coraza_orca', qty: 1, chance: 0.60 },
      { id: 'escudo_orca', qty: 1, chance: 0.70 },
      { id: 'yelmo_orca', qty: 1, chance: 0.50 },
      { id: 'grebas_orca', qty: 1, chance: 0.50 },
      { id: 'botas_orca', qty: 1, chance: 0.45 }
    ],
    biomes: []
  },
  /* ---------- Zonas exclusivas de nivel alto (sección H): Montaña de Dragones y Laberinto de Minotauros ---------- */
  drake: {
    id: 'fa_dragon_escarpa',
    name: 'Dragón de escarpa',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 780,
    atk: 58,
    xp: 1700,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'escama_dragon', qty: 1, chance: 0.8 },
      { id: 'garra_dragon', qty: 1, chance: 0.5 },
      { id: 'cabeza_dragon', qty: 1, chance: 0.03 },
      { id: 'carne', qty: 2, chance: 0.8 }
    ],
    biomes: []
  },
  dragon: {
    id: 'fa_dragon_cumbre',
    name: 'Dragón de cumbres',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 1080,
    atk: 72,
    xp: 2400,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'escama_dragon', qty: 2, chance: 0.9 },
      { id: 'garra_dragon', qty: 1, chance: 0.6 },
      { id: 'escama_anciana', qty: 1, chance: 0.08 },
      { id: 'cabeza_dragon', qty: 1, chance: 0.06 },
      { id: 'carne', qty: 2, chance: 0.8 }
    ],
    biomes: []
  },
  dragon_elder: {
    id: 'fa_dragon_anciano',
    name: 'Vaelthar, el Dragón Anciano',
    temperament: 'Jefe Hostil',
    habitat: 'land',
    maxHp: 1950,
    atk: 98,
    xp: 4600,
    hostile: true,
    retaliates: true,
    isBoss: true,
    goldBonus: 120,
    loot: [
      { id: 'escama_anciana', qty: 2, chance: 1.0 },
      { id: 'escama_dragon', qty: 2, chance: 1.0 },
      { id: 'garra_dragon', qty: 2, chance: 0.9 },
      { id: 'cabeza_dragon', qty: 1, chance: 1.0 },
      { id: 'carne', qty: 3, chance: 1.0 }
    ],
    biomes: []
  },
  minotaur: {
    id: 'fa_minotauro',
    name: 'Minotauro',
    temperament: 'Hostil',
    habitat: 'land',
    maxHp: 720,
    atk: 62,
    xp: 1500,
    hostile: true,
    retaliates: true,
    loot: [
      { id: 'cuerno_minotauro', qty: 1, chance: 0.85 },
      { id: 'cuernos_rey_minotauro', qty: 1, chance: 0.02 },
      { id: 'carne', qty: 2, chance: 0.8 }
    ],
    biomes: []
  },
  minotaur_king: {
    id: 'fa_rey_minotauro',
    name: 'Rey Minotauro',
    temperament: 'Jefe Hostil',
    habitat: 'land',
    maxHp: 1500,
    atk: 88,
    xp: 3800,
    hostile: true,
    retaliates: true,
    isBoss: true,
    goldBonus: 100,
    loot: [
      { id: 'cuerno_minotauro', qty: 3, chance: 1.0 },
      { id: 'cuernos_rey_minotauro', qty: 1, chance: 1.0 },
      { id: 'carne', qty: 3, chance: 1.0 }
    ],
    biomes: []
  }
};

/**
 * Comportamiento (IA) por especie. Cada bicho entra en combate a su manera:
 *  kind: 'prey' | 'pack' | 'ambush' | 'territorial' | 'amphibious' | 'camp' | 'caster' | 'boss'
 *  detect / detectNight: radio de detección en tiles (de día / de noche)
 *  leash: cuántos tiles se aleja de su territorio antes de volver a casa
 *  memoryMs: cuánto recuerda tu última posición si te pierde de vista
 *  chaseMs / chaseNightMs / waterChaseMs: intervalo entre pasos al perseguir
 *  attackMs: enfriamiento entre ataques
 *  persistMs: cuánto insiste antes de volver (jabalí, serpiente)
 *  chargeSteps / chargeMs / chargeEveryMs: embestida recta (jabalí, jefe orco)
 *  packRadius / callRadius: a quiénes arrastra al combate (manada de lobos / orcos del campamento)
 *  keepDist / healMs / healAmt / healRadius: chamán (mantiene distancia y cura aliados)
 *  retreatHp: yacaré herido se repliega al agua
 *  still: no deambula (serpiente en emboscada, guardias orcos en su puesto)
 *  flee / fleeRadius / steps / stepMs / hideMs: huida de la fauna pasiva
 */
/* Compasión en la captura con señuelos: cada intento fallido sobre la MISMA criatura
   (mientras siga viva) suma CAPTURE_COMPASSION al siguiente intento, con el tope de 95 %.
   Se guarda en el propio bicho (captureFails): si muere o es otra criatura, arranca de cero.
   El porcentaje se desglosa para mostrarlo antes de gastar el señuelo y en el mensaje. */
export const CAPTURE_COMPASSION = 0.1;
export const CAPTURE_CHANCE_CAP = 0.95;
export function captureChanceInfo(animal, def) {
  if (!animal || !def) return { chance: 0, base: 0, hp: 0, nectar: 0, nectarOffered: 0, nectarMax: 0, comp: 0, fails: 0, raw: 0, capped: false, pct: 0, basePct: 0, hpPct: 0, nectarPct: 0, compPct: 0 };
  const ratio = animal.maxHp > 0 ? Math.max(0, Math.min(1, animal.hp / animal.maxHp)) : 1;
  const base = def.baseChance || 0.4;
  const hp = (def.hpBonus || 0) * (1 - ratio);
  const fails = Math.max(0, Math.floor(animal.captureFails || 0));
  const comp = (def.compassion != null ? def.compassion : CAPTURE_COMPASSION) * fails;
  // Néctar Élfico: cada uno que le ofreciste a la criatura suma un poco de confianza.
  const nectarMax = Math.max(0, Math.floor(def.nectarMax || 0));
  const nectarOffered = Math.min(nectarMax, Math.max(0, Math.floor(animal.nectarOffered || 0)));
  const nectar = (def.nectarBonus || 0) * nectarOffered;
  const raw = base + hp + nectar + comp;
  const chance = Math.max(0.1, Math.min(CAPTURE_CHANCE_CAP, raw));
  return {
    chance, base, hp, nectar, nectarOffered, nectarMax, comp, fails, raw, capped: raw > CAPTURE_CHANCE_CAP + 1e-9,
    pct: Math.round(chance * 100), basePct: Math.round(base * 100), hpPct: Math.round(hp * 100),
    nectarPct: Math.round(nectar * 100), compPct: Math.round(comp * 100)
  };
}

export const FAUNA_AI = {
  wild_horse: { kind: 'prey', flee: 'run', fleeRadius: 3.4, stepMs: 520, steps: 4 },
  deer: { kind: 'prey', flee: 'zigzag', fleeRadius: 4.2, stepMs: 470, steps: 6 },
  goat: { kind: 'prey', flee: 'run', fleeRadius: 3.2, stepMs: 540, steps: 4 },
  camel: { kind: 'prey', flee: 'run', fleeRadius: 3.0, stepMs: 640, steps: 3 },
  heron: { kind: 'prey', flee: 'fly', fleeRadius: 4.6, stepMs: 340, steps: 6 },
  crab: { kind: 'prey', flee: 'hide', fleeRadius: 2.4, stepMs: 420, steps: 2, hideMs: 3200 },
  cuellilargo: { kind: 'prey', flee: 'hide', fleeRadius: 3.2, stepMs: 560, steps: 2, hideMs: 3800 },
  penguin: { kind: 'prey', flee: 'run', fleeRadius: 3.0, stepMs: 460, steps: 4 },
  fish: { kind: 'prey', flee: 'dart', fleeRadius: 2.6, stepMs: 360, steps: 3 },
  boar: {
    kind: 'territorial', detect: 3.0, leash: 8.5, memoryMs: 2500, stepMs: 1500, returnMs: 800,
    chaseMs: 620, attackMs: 1900, persistMs: 6500, reaggroMs: 3500,
    chargeSteps: 3, chargeMs: 330, chargeEveryMs: 2800,
    alert: '🐗 ¡Resopla y carga!', alertColor: '#fdba74',
    log: '🐗 El jabalí resopla y carga contra vos.'
  },
  wolf: {
    kind: 'pack', detect: 5.0, detectNight: 6.6, leash: 10.0, memoryMs: 3500, stepMs: 1600, returnMs: 800,
    chaseMs: 780, chaseNightMs: 700, attackMs: 1800, reaggroMs: 3200, packRadius: 5.5,
    alert: '🐺 ¡Aúlla a la manada!', alertColor: '#e5e7eb',
    log: '🐺 Un lobo gris aúlla y te fija como presa.',
    packLog: '🐺 La manada responde al aullido.'
  },
  snake: {
    kind: 'ambush', detect: 1.9, leash: 2.8, memoryMs: 1400, stepMs: 4000, returnMs: 620,
    chaseMs: 460, attackMs: 1500, persistMs: 2400, reaggroMs: 1400, still: true,
    alert: '🐍 ¡Sisea y se enrosca!', alertColor: '#bef264',
    log: '🐍 La serpiente venenosa se enrosca para morder.'
  },
  gator: {
    kind: 'amphibious', detect: 3.6, leash: 6.5, memoryMs: 3000, stepMs: 1300, returnMs: 700,
    chaseMs: 1150, waterChaseMs: 520, attackMs: 1700, retreatHp: 0.55,
    alert: '🐊 ¡Abre las fauces!', alertColor: '#86efac',
    log: '🐊 El yacaré abre las fauces y sale a atacarte.'
  },
  // Lobo flaco: carroñero solitario y flaco, sin manada; ataca de a uno y aguanta poco.
  wolf_thin: {
    kind: 'pack', detect: 3.8, leash: 7.0, memoryMs: 2600, stepMs: 1500, returnMs: 800,
    chaseMs: 900, attackMs: 2000, reaggroMs: 3600,
    alert: '🐕 ¡Gruñe y se abalanza!', alertColor: '#fcd34d',
    log: '🐕 Un lobo flaco gruñe y se te tira encima.'
  },
  // Araña gigante: emboscada quieta; cuando te ve sale rapidísimo pero insiste poco.
  spider: {
    kind: 'ambush', detect: 3.2, leash: 3.6, memoryMs: 2000, stepMs: 3000, returnMs: 600,
    chaseMs: 520, attackMs: 1300, persistMs: 4200, reaggroMs: 1800, still: true,
    alert: '🕷️ ¡Se descuelga de su tela!', alertColor: '#c4b5fd',
    log: '🕷️ La araña gigante se descuelga y corre hacia vos.'
  },
  // Lobo negro: la manada brava del bosque profundo; más radio, más rápida de noche.
  wolf_black: {
    kind: 'pack', detect: 5.6, detectNight: 7.2, leash: 12.0, memoryMs: 4000, stepMs: 1500, returnMs: 800,
    chaseMs: 660, chaseNightMs: 600, attackMs: 1500, reaggroMs: 3000, packRadius: 7.0,
    alert: '🐺 ¡Aúlla a la manada negra!', alertColor: '#e5e7eb',
    log: '🐺 Un lobo negro aúlla y te marca como presa.',
    packLog: '🐺 La manada negra responde al aullido.'
  },
  // Oso de las Cumbres: el oso más grande y pesado; embiste tres pasos y aguanta más.
  bear_peak: {
    kind: 'territorial', detect: 4.6, leash: 10.0, memoryMs: 4500, stepMs: 1500, returnMs: 850,
    chaseMs: 800, attackMs: 1900, persistMs: 9000, reaggroMs: 3200,
    chargeSteps: 3, chargeMs: 380, chargeEveryMs: 3800,
    alert: '🐻 ¡Se alza y ruge en la cumbre!', alertColor: '#cbd5e1',
    log: '🐻 El oso de las cumbres se alza y ruge: la montaña es suya.'
  },
  // Cabra montesa: chica pero arisca; embiste en saltos cortos y rápidos por la roca.
  goat_crag: {
    kind: 'territorial', detect: 5.0, leash: 9.0, memoryMs: 4000, stepMs: 900, returnMs: 520,
    chaseMs: 520, attackMs: 1300, persistMs: 7000, reaggroMs: 3000,
    chargeSteps: 4, chargeMs: 300, chargeEveryMs: 3200,
    alert: '🐐 ¡La cabra montesa del risco te embiste!', alertColor: '#e5e7eb',
    log: '🐐 La cabra montesa del risco te ve como intruso y salta a embestirte.'
  },
  // Ciervo blanco: arisco y esquivo, huye en zigzag como el ciervo común (sin atacar).
  deer_white: { kind: 'prey', flee: 'zigzag', fleeRadius: 4.2, stepMs: 470, steps: 6 },
  // Oso pardo: territorial pesado; embiste dos pasos y no se rinde fácil.
  bear: {
    kind: 'territorial', detect: 4.2, leash: 9.0, memoryMs: 4000, stepMs: 1600, returnMs: 900,
    chaseMs: 880, attackMs: 2100, persistMs: 8000, reaggroMs: 3500,
    chargeSteps: 2, chargeMs: 420, chargeEveryMs: 4200,
    alert: '🐻 ¡Ruge y se alza!', alertColor: '#fca5a5',
    log: '🐻 El oso pardo ruge y te carga.'
  },
  // Escorpión gigante: emboscado en la roca; detecta poco, pero pega fuerte y rápido.
  scorpion: {
    kind: 'ambush', detect: 2.6, leash: 3.0, memoryMs: 1600, stepMs: 3200, returnMs: 700,
    chaseMs: 560, attackMs: 1400, persistMs: 3600, reaggroMs: 1600, still: true,
    alert: '🦂 ¡Alza el aguijón!', alertColor: '#fde047',
    log: '🦂 El escorpión gigante alza el aguijón y ataca.'
  },
  // Orco explorador: patrulla alrededor de su avanzada en vez de quedarse quieto.
  orc_scout: {
    kind: 'patrol', detect: 5.4, leash: 11.0, memoryMs: 4000, stepMs: 1500, returnMs: 850,
    chaseMs: 700, attackMs: 1550, callRadius: 3.5, patrolRadius: 4,
    alert: '🪶 ¡El explorador te vio!', alertColor: '#fca5a5',
    log: '🪓 Un Orco Explorador te descubre y llama a su partida.'
  },
  orc_warrior: {
    kind: 'camp', detect: 5.0, leash: 10.0, memoryMs: 4500, stepMs: 1800, returnMs: 900,
    chaseMs: 760, attackMs: 1600, callRadius: 4.5, still: true,
    alert: '🪓 ¡Al ataque!', alertColor: '#fca5a5',
    log: '🪓 Un Guerrero Orco te vio y va al ataque.'
  },
  orc_shaman: {
    kind: 'caster', detect: 6.0, leash: 10.0, memoryMs: 4500, stepMs: 2200, returnMs: 1000,
    chaseMs: 900, attackMs: 1800, keepDist: 3.2, healMs: 5000, healAmt: 10, healRadius: 5.0, callRadius: 4.5, still: true,
    alert: '🔮 ¡El chamán te ha visto!', alertColor: '#d8b4fe',
    log: '🔮 El Chamán Orco te detectó y prepara su magia.'
  },
  orc_warchief: {
    kind: 'boss', detect: 5.5, leash: 11.0, memoryMs: 5000, stepMs: 1800, returnMs: 900,
    chaseMs: 760, attackMs: 1400, callRadius: 5.5,
    chargeSteps: 3, chargeMs: 320, chargeEveryMs: 3800, still: true,
    alert: '👑 ¡Grommash ruge!', alertColor: '#fde047',
    log: '👑 Grommash ruge y embiste.'
  },
  // Dragones (Montaña de Dragones): IA propia 'dragon'. Vuelan y se posan, rugen y lanzan su
  // aliento en ÁREA (llamarada 3×3 sobre tu casilla) con aviso previo en el piso para esquivar.
  // A baja vida se enfurecen (más ataque y persecución más rápida).
  drake: {
    kind: 'dragon', detect: 6.5, leash: 14, memoryMs: 5000, stepMs: 1500, returnMs: 700,
    chaseMs: 620, attackMs: 1700, fly: true, roarEveryMs: 11000,
    breath: { name: 'llamarada', kind: 'blast', radius: 1, reach: 3, range: 3.4, castMs: 1150, cooldownMs: 5200, dmgMul: 0.9, color: '#fb923c', alert: '🔥 ¡Llamarada!' },
    enrageHp: 0.4, enrageAtkMul: 1.35, enrageChaseMs: 480,
    alert: '🐉 ¡El dragón te divisa!', alertColor: '#fdba74',
    enrageAlert: '🔥 ¡El dragón se enfurece!', enrageLog: '🔥 El Dragón de escarpa se enfurece: sus escamas arden.',
    log: '🐉 Un Dragón de escarpa despliega las alas y ruge.'
  },
  dragon: {
    kind: 'dragon', detect: 7.5, leash: 16, memoryMs: 5500, stepMs: 1500, returnMs: 700,
    chaseMs: 560, attackMs: 1500, fly: true, roarEveryMs: 9500,
    breath: { name: 'bola de fuego', kind: 'blast', radius: 1, reach: 3, range: 4.6, castMs: 1250, cooldownMs: 4400, dmgMul: 1.0, color: '#f97316', alert: '🔥 ¡Bola de fuego!' },
    enrageHp: 0.45, enrageAtkMul: 1.35, enrageChaseMs: 440,
    alert: '🐉 ¡El dragón de cumbres se alza!', alertColor: '#fdba74',
    enrageAlert: '🔥 ¡El dragón arde en furia!', enrageLog: '🔥 El Dragón de cumbres se enfurece: el aire huele a azufre.',
    log: '🐉 Un Dragón de cumbres bate las alas y te fija como presa.'
  },
  dragon_elder: {
    kind: 'boss', detect: 8.5, leash: 20, memoryMs: 6000, stepMs: 1600, returnMs: 700,
    chaseMs: 520, attackMs: 1400, fly: true, roarEveryMs: 8500,
    breath: { name: 'aliento del anciano', kind: 'blast', radius: 1, reach: 3, range: 5.2, castMs: 1350, cooldownMs: 3600, dmgMul: 1.1, color: '#f43f5e', alert: '🔥 ¡Aliento del anciano!' },
    enrageHp: 0.5, enrageAtkMul: 1.3, enrageChaseMs: 420,
    alert: '👑 ¡Vaelthar ruge!', alertColor: '#fde047',
    enrageAlert: '👑 ¡Vaelthar entra en furia!', enrageLog: '👑 Vaelthar, el Dragón Anciano, ruge con todas sus fuerzas.',
    log: '👑 Vaelthar, el Dragón Anciano, abre los ojos: la cima entera tiembla.'
  },
  // Minotauros (Laberinto): embisten en línea y persisten (memoria larga, vuelven al puesto por los pasillos).
  minotaur: {
    kind: 'territorial', detect: 6.0, leash: 16, memoryMs: 7000, stepMs: 1600, returnMs: 750,
    chaseMs: 620, attackMs: 1600, persistMs: 12000, reaggroMs: 3000,
    chargeSteps: 3, chargeMs: 260, chargeEveryMs: 2600,
    alert: '🐂 ¡Escarba la tierra y embiste!', alertColor: '#fca5a5',
    log: '🐂 Un Minotauro escarba la tierra y embiste por el pasillo.'
  },
  minotaur_king: {
    kind: 'boss', detect: 6.5, leash: 18, memoryMs: 9000, stepMs: 1600, returnMs: 750,
    chaseMs: 560, attackMs: 1300, persistMs: 20000, still: true,
    chargeSteps: 4, chargeMs: 240, chargeEveryMs: 3000,
    enrageHp: 0.45, enrageAtkMul: 1.3, enrageChaseMs: 420,
    alert: '👑 ¡El Rey Minotauro ruge y golpea el piso!', alertColor: '#fde047',
    enrageAlert: '👑 ¡El Rey Minotauro entra en furia!', enrageLog: '👑 El Rey Minotauro entra en furia: sus cuernos brillan al rojo.',
    log: '👑 El Rey Minotauro ruge y golpea el piso de la cámara del trono.'
  }
};
for (const aiKey of Object.keys(FAUNA_AI)) {
  if (FAUNA_SPECIES[aiKey]) FAUNA_SPECIES[aiKey].ai = FAUNA_AI[aiKey];
}

// ---------------------------------------------------------------------------
// Nivel FIJO por especie: cada criatura vale siempre lo mismo (SPECIES_LEVEL en
// zones.js). No hay escalado por anillo ni por zona: lo que cambia al viajar es
// QUÉ especie aparece. Sólo la XP se ajusta un poco si farmeás bichos muy por
// debajo tuyo (para que no rinda eternamente matar bichos Nv.1 en nivel alto).
// ---------------------------------------------------------------------------
/** Niveles fijos de los orcos que custodian la fortaleza de Krag-Mor (espejo de SPECIES_LEVEL). */
export const ORC_TOWN_LEVELS = { orc_warrior: 20, orc_shaman: 22, orc_warchief: 26 };

export function clampFaunaLevel(lv) {
  const n = Math.round(Number(lv) || 1);
  return Math.max(1, Math.min(ZONE_MAX_LEVEL, n));
}

/** Estadísticas fijas de una especie: { lv, maxHp, atk, xp }. Un lobo es siempre el mismo lobo. */
export function faunaStatsFor(speciesKey) {
  const sp = FAUNA_SPECIES[speciesKey];
  if (!sp) return { lv: 1, maxHp: 1, atk: 0, xp: 1 };
  return { lv: getSpeciesLevel(speciesKey), maxHp: sp.maxHp, atk: sp.atk, xp: sp.xp };
}

/** Nombre visible con nivel fijo: "Lobo gris Nv.5". */
export function faunaName(animal) {
  if (!animal) return 'Criatura';
  const sp = FAUNA_SPECIES[animal.species];
  const base = sp ? sp.name : (animal.name || 'Criatura');
  return `${base} Nv.${animal.lv || getSpeciesLevel(animal.species)}`;
}

/** XP que otorga un bicho según su nivel y el del jugador (farmear bichos muy bajos rinde poco). */
export function computeKillXp(animal, playerLevel = null) {
  if (!animal) return 1;
  const sp = FAUNA_SPECIES[animal.species];
  const base = animal.xp ?? (sp ? sp.xp : 10);
  const lv = animal.lv || 1;
  if (!Number.isFinite(playerLevel)) return Math.max(1, Math.round(base));
  let mult = 1;
  if (playerLevel > lv + 5) mult = 0.35;
  else if (lv > playerLevel + 2) mult = 1.15;
  return Math.max(1, Math.round(base * mult));
}

/** Crea el objeto animal con las estadísticas fijas de su especie, listo para el combate. */
function makeFaunaAnimal(speciesKey, extra) {
  const sp = FAUNA_SPECIES[speciesKey];
  const stats = faunaStatsFor(speciesKey);
  return {
    species: speciesKey,
    lv: stats.lv,
    name: sp ? sp.name : 'Criatura',
    hp: stats.maxHp,
    maxHp: stats.maxHp,
    atk: stats.atk,
    xp: stats.xp,
    aggro: false,
    nextAttackAt: 0,
    aiState: 'idle',
    ...extra
  };
}

const CHUNK_SIZE = 14;
const MAX_CHUNKS = 64;
const faunaChunks = new Map();
const townHostilesMap = new Map();

let faunaWorldProvider = null;
export function setFaunaWorldProvider(fn) {
  faunaWorldProvider = fn;
}

// Proveedor del plano de pueblo (lo conecta main.js): deja saber si un tile cae dentro
// del casco urbano. La fauna salvaje no nace ahí ni puede entrar caminando.
let faunaTownProvider = null;
export function setFaunaTownProvider(fn) {
  faunaTownProvider = fn;
}
// Memo del último cálculo por tile (se limpia al cambiar de origen) para no consultar
// el plano de pueblos en cada tick de cada bicho: es solo un chequeo de pertenencia.
const faunaTownTileMemo = new Map();
/** Plano del pueblo que ocupa el tile (tx,ty), o null si es campo abierto. */
function townLayoutAtTile(origin, tx, ty) {
  if (!faunaTownProvider) return null;
  const key = `${origin.lat.toFixed(4)},${origin.lon.toFixed(4)}|${tx},${ty}`;
  if (faunaTownTileMemo.has(key)) return faunaTownTileMemo.get(key);
  const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
  let lay = null;
  try { lay = faunaTownProvider(lat, lon, origin); } catch (e) { lay = null; }
  const out = lay && lay.tiles && inTownFootprint(lay, tx, ty) ? lay : null;
  if (faunaTownTileMemo.size > 800) faunaTownTileMemo.clear();
  faunaTownTileMemo.set(key, out);
  return out;
}
/**
 * ¿El tile cae en la huella del pueblo? Es el rectángulo que abarca el plano urbano, así los
 * huecos internos (parterres, callejones de tierra entre manzanas) también cuentan como pueblo
 * y no aparecen bichos salvajes ahí en medio.
 */
function inTownFootprint(lay, tx, ty) {
  if (!lay || !lay.tiles) return false;
  let bb = lay._faunaBBox;
  if (!bb) {
    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    for (const k of lay.tiles.keys()) {
      const c = k.indexOf(',');
      const x = +k.slice(0, c), y = +k.slice(c + 1);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    bb = lay._faunaBBox = { minX, maxX, minY, maxY };
  }
  return tx >= bb.minX && tx <= bb.maxX && ty >= bb.minY && ty <= bb.maxY;
}
/** ¿El tile está dentro del casco de un pueblo seguro? */
function isSafeTownTile(origin, tx, ty) {
  const lay = townLayoutAtTile(origin, tx, ty);
  return Boolean(lay && lay.isSafeZone);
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
  faunaTownTileMemo.clear();
}

function getTownHostiles(townLayout) {
  if (!townLayout || townLayout.isSafeZone) return [];
  if (townLayout.townType === 'labyrinth') return getLabyrinthHostiles(townLayout);
  if (townLayout.townType !== 'orcs') return [];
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
      list.push(makeFaunaAnimal(st.sp, {
        id,
        chunkKey: tid,
        isTownHostile: true,
        tx: townLayout.anchorTx + st.lx,
        ty: townLayout.anchorTy + st.ly,
        homeTx: townLayout.anchorTx + st.lx,
        homeTy: townLayout.anchorTy + st.ly,
        dir: idx % 2 === 0 ? 'E' : 'W',
        nextMoveAt: performance.now() + 800 + idx * 250
      }));
    });
    townHostilesMap.set(tid, list);
  }
  return townHostilesMap.get(tid).filter(a => a.hp > 0);
}

/**
 * Minotauros del Laberinto: puestos fijos que marca el layout (pasillos, encrucijadas y el
 * Rey Minotauro en la cámara del trono). No salen del laberinto ni se siembran fuera de él.
 */
function getLabyrinthHostiles(townLayout) {
  const tid = townLayout.town.id;
  if (!townHostilesMap.has(tid)) {
    const spots = townLayout.hostileSpots || [];
    const list = [];
    spots.forEach((st, idx) => {
      const sp = FAUNA_SPECIES[st.key];
      if (!sp) return;
      const id = `${tid}_${st.key}_${idx}`;
      if (isFaunaDeadPending(id)) return;
      list.push(makeFaunaAnimal(st.key, {
        id,
        chunkKey: tid,
        isTownHostile: true,
        isMazeMinotaur: true,
        tx: st.tx,
        ty: st.ty,
        homeTx: st.tx,
        homeTy: st.ty,
        dir: st.dir || 'S',
        respawnMinutes: sp.isBoss ? 480 : 360,
        nextMoveAt: performance.now() + 800 + idx * 250
      }));
    });
    townHostilesMap.set(tid, list);
  }
  return townHostilesMap.get(tid).filter(a => a.hp > 0);
}

/* ---------------------------------------------------------------------------
 * Cuellilargo del lago: vive SOLO en el sistema de lagos del noreste, en el
 * agua del lago o pegado a su orilla. No aparece en la campiña de Puerto Alba
 * ni en ninguna otra tierra firme del mundo.
 * ------------------------------------------------------------------------- */
const LAKE_HAUNT = { latMin: 21.4, latMax: 28.6, lonMin: 32.2, lonMax: 35.8 };
const cuellilargoSpotCache = new Map();

function tileLatLon(tile) {
  if (!tile || !tile.tileKey) return null;
  const parts = String(tile.tileKey).split(':');
  const lat = Number(parts[0]) / 100000;
  const lon = Number(parts[1]) / 100000;
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  return { lat, lon };
}

function inLakeHaunt(lat, lon) {
  return lat >= LAKE_HAUNT.latMin && lat <= LAKE_HAUNT.latMax && lon >= LAKE_HAUNT.lonMin && lon <= LAKE_HAUNT.lonMax;
}

function isLakeShoreTile(tile) {
  const ll = tileLatLon(tile);
  if (!ll) return false;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const c = metersToLatLon(ll.lat, ll.lon, dx * TILE_METERS, -dy * TILE_METERS);
      const t = sampleLocalTile(c.lat, c.lon);
      if (t && t.isLake) return true;
    }
  }
  return false;
}

/** ¿Tile válido para un cuellilargo salvaje? Agua de lago u orilla, sólo en el noreste. */
export function isCuellilargoSpot(tile) {
  if (!tile) return false;
  const key = tile.tileKey || '';
  const hit = cuellilargoSpotCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const ll = tileLatLon(tile);
  if (ll && inLakeHaunt(ll.lat, ll.lon)) {
    if (tile.isLake) ok = true;
    else if (tile.elev > 0 && tile.walkable && !tile.isRiver) ok = isLakeShoreTile(tile);
  }
  if (cuellilargoSpotCache.size > 6000) cuellilargoSpotCache.clear();
  cuellilargoSpotCache.set(key, ok);
  return ok;
}

function isTileValidForSpecies(tile, speciesKey) {
  const sp = FAUNA_SPECIES[speciesKey];
  if (!sp || !tile) return false;
  if (speciesKey === 'cuellilargo') return isCuellilargoSpot(tile);
  if (speciesKey === 'wolf_black') return isWolfGladeSpot(tile);
  if (speciesKey === 'bear_peak') return isBearCubilSpot(tile);
  if (speciesKey === 'goat_crag') return isGoatCragSpot(tile);
  if (speciesKey === 'deer_white') return isWhiteHartSpot(tile);
  if (sp.habitat === 'water') {
    return tile.isRiver || tile.isLake;
  }
  const onLand = tile.elev > 0 || tile.isAnomaly || tile.biome === 'Banquisa Polar';
  if (sp.habitat === 'amphibious') {
    return (onLand && tile.walkable && !tile.isLake) || tile.isRiver;
  }
  // 0.64: incluye los pases de montaña caminables (la sierra de Forja Alta queda en 0.52–0.64),
  // así las cabras y la fauna de farmeo de la montaña tienen dónde aparecer.
  return onLand && tile.elev <= 0.64 && tile.walkable && !tile.isRiver && !tile.isLake && tile.feature !== 'rock';
}

/* ---------------------------------------------------------------------------
 * Lobo negro: vive SOLO en el Claro del Lobo Negro (wolfglade.js), el pasto
 * escondido en la taiga junto al Lago Negro. No aparece en ningún pueblo, ni
 * en los bosques de Lórien, ni en la montaña, ni en los lagos del noreste.
 * ------------------------------------------------------------------------- */
const wolfGladeSpotCache = new Map();

/** ¿Tile válido para un lobo negro salvaje? Sólo el pasto del claro. */
export function isWolfGladeSpot(tile) {
  if (!tile) return false;
  const key = tile.tileKey || '';
  const hit = wolfGladeSpotCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const ll = tileLatLon(tile);
  if (ll && isInWolfGlade(ll.lat, ll.lon)) {
    ok = tile.elev > 0 && tile.walkable && !tile.isRiver && !tile.isLake && tile.biome === 'Taiga Boreal';
  }
  if (wolfGladeSpotCache.size > 4000) wolfGladeSpotCache.clear();
  wolfGladeSpotCache.set(key, ok);
  return ok;
}

/* ---------------------------------------------------------------------------
 * Oso de las Cumbres: vive SOLO en el Cubil del Oso de las Cumbres (osocubil.js),
 * el hueco de roca en la Alta Montaña al nordeste de Pico de Hierro.
 * ------------------------------------------------------------------------- */
const bearCubilSpotCache = new Map();

/** ¿Tile válido para un oso de las cumbres salvaje? Sólo el piso del cubil. */
export function isBearCubilSpot(tile) {
  if (!tile) return false;
  const key = tile.tileKey || '';
  const hit = bearCubilSpotCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const ll = tileLatLon(tile);
  if (ll && isInBearCubil(ll.lat, ll.lon)) {
    ok = tile.elev > 0 && tile.walkable && !tile.isRiver && !tile.isLake && tile.biome === 'Alta Montaña';
  }
  if (bearCubilSpotCache.size > 4000) bearCubilSpotCache.clear();
  bearCubilSpotCache.set(key, ok);
  return ok;
}

/* ---------------------------------------------------------------------------
 * Cabra montesa: vive SOLO en el Risco de la Cabra (goatcrag.js), la repisa de
 * roca alta al norte de Forja Alta.
 * ------------------------------------------------------------------------- */
const goatCragSpotCache = new Map();
/** ¿Tile válido para una cabra montesa salvaje? Sólo el piso del risco. */
export function isGoatCragSpot(tile) {
  if (!tile) return false;
  const key = tile.tileKey || '';
  const hit = goatCragSpotCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const ll = tileLatLon(tile);
  if (ll && isInGoatCrag(ll.lat, ll.lon)) {
    ok = tile.elev > 0 && tile.walkable && !tile.isRiver && !tile.isLake && tile.biome === 'Alta Montaña';
  }
  if (goatCragSpotCache.size > 4000) goatCragSpotCache.clear();
  goatCragSpotCache.set(key, ok);
  return ok;
}
/* ---------------------------------------------------------------------------
 * Ciervo blanco: vive SOLO en el Claro del Ciervo Blanco (whitehart.js), en lo
 * más profundo del bosque de Lórien, al final del sendero que sale del Lago Espejo.
 * ------------------------------------------------------------------------- */
const whiteHartSpotCache = new Map();
/** ¿Tile válido para el ciervo blanco salvaje? Sólo el piso del claro y su sendero. */
export function isWhiteHartSpot(tile) {
  if (!tile) return false;
  const key = tile.tileKey || '';
  const hit = whiteHartSpotCache.get(key);
  if (hit !== undefined) return hit;
  let ok = false;
  const ll = tileLatLon(tile);
  if (ll && isInWhiteHart(ll.lat, ll.lon)) {
    ok = tile.elev > 0 && tile.walkable && !tile.isRiver && !tile.isLake;
  }
  if (whiteHartSpotCache.size > 4000) whiteHartSpotCache.clear();
  whiteHartSpotCache.set(key, ok);
  return ok;
}
function relocateAmphibiousNearWater(origin, tx, ty, spKey) {
  if (findNearestWater(origin, tx, ty, 2)) return { tx, ty };
  const w = findNearestWater(origin, tx, ty, 5);
  if (!w) return { tx, ty };
  let best = null;
  let bestD = 99;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = w.tx + dx;
      const ny = w.ty + dy;
      const ll = metersToLatLon(origin.lat, origin.lon, nx * TILE_METERS, -ny * TILE_METERS);
      const t = sampleLocalTile(ll.lat, ll.lon);
      if (!isTileValidForSpecies(t, spKey)) continue;
      const d = Math.hypot(nx - tx, ny - ty);
      if (d < bestD) { bestD = d; best = { tx: nx, ty: ny }; }
    }
  }
  return best || { tx, ty };
}

/**
 * Elige entre qué especies sale el bicho de un tile.
 * Manda la lista de la zona (es lo que marca la dificultad del lugar) y, como
 * complemento, entra la fauna propia del bioma siempre que su nivel no pase el
 * techo de la zona: así un oso de montaña no aparece en la campiña de un pueblo.
 */
function pickZoneSpecies(tile, zone, h2) {
  const roster = getZoneRoster(zone).filter(k => isTileValidForSpecies(tile, k));
  const cap = zone ? zone.hi : 1;
  const biome = Object.keys(FAUNA_SPECIES).filter(k => {
    const sp = FAUNA_SPECIES[k];
    return sp.biomes.includes(tile.biome) && getSpeciesLevel(k) <= cap && isTileValidForSpecies(tile, k);
  });
  if (roster.length && (biome.length === 0 || h2 < 0.68)) return roster;
  if (biome.length) return biome;
  return roster;
}

/**
 * Zona exclusiva de nivel alto cerca de la coordenada (radio de la zona × mult).
 * Se usa para sembrar dragones (y su cinturón de resguardo): fuera de estas zonas
 * no aparece ninguna criatura endgame.
 */
function endgameZoneNear(lat, lon, mult = 1) {
  for (const k of Object.keys(ENDGAME_ZONES)) {
    const z = ENDGAME_ZONES[k];
    const dKm = haversineKm({ lat, lon }, { lat: z.lat, lon: z.lon });
    if (dKm <= (z.radiusTiles * mult * TILE_METERS) / 1000) return z;
  }
  return null;
}

/** Reparte la escuadra de un campamento: el chamán va al medio si la banda lo tiene. */
function buildCampSquad(roster, count) {
  const fighter = roster.includes('orc_warrior') ? 'orc_warrior'
    : roster.includes('orc_scout') ? 'orc_scout'
      : roster[0];
  const shaman = roster.includes('orc_shaman') ? 'orc_shaman' : null;
  const squad = [];
  for (let i = 0; i < count; i++) {
    squad.push(i === 1 && shaman ? shaman : fighter);
  }
  return squad;
}

/* ---------------------------------------------------------------------------
 * Sembrado de fauna salvaje (hoja de ruta, sección C, punto 12: «El mapa está
 * lleno de bichos»).
 *
 * - Pocos encuentros y en grupo: una manada de lobos, una pareja de jabalíes y
 *   después un trecho de nada. El grupo da la misma experiencia que los bichos
 *   sueltos, así que el farmeo rinde igual y el campo se ve más natural.
 * - Cotos de caza (hunting.js): la Frontera de cada pueblo y los bosques
 *   profundos mantienen la densidad alta y los bichos vuelven antes. Ahí sí hay
 *   más encuentros y más juntos.
 * - El agua es más tranquila: un cardumen cada tanto, garzas de a una en la
 *   orilla y, en los Lagos del Noreste, un cuellilargo por zona (y el del muelle).
 * - No cambian las zonas exclusivas (dragones, lobo negro, oso, cabra, ciervo
 *   blanco, laberinto), los campamentos orcos ni la nivelación por especie.
 * ------------------------------------------------------------------------- */

/* Especies del agua que se siembran aparte, de a una y cada tanto. */
const WATER_SPECIES = new Set(['fish', 'heron', 'cuellilargo']);

/* Tamaño de cada encuentro: [fuera de un coto, dentro de un coto de caza]. */
const PACK_NORMAL = [[1, 1], [1, 1]];
const PACK_SIZE = {
  wolf: [[1, 2], [2, 3]],
  wolf_thin: [[1, 2], [2, 3]],
  deer: [[1, 2], [2, 3]],
  goat: [[1, 2], [2, 3]],
  penguin: [[1, 2], [2, 3]],
  boar: [[1, 1], [2, 2]],
  wild_horse: [[1, 1], [1, 2]],
  camel: [[1, 1], [2, 2]],
  spider: [[1, 1], [1, 2]],
  crab: [[1, 1], [1, 2]],
  snake: [[1, 1], [1, 2]],
  scorpion: [[1, 1], [1, 2]],
  gator: [[1, 1], [1, 2]]
};

/* Cuántos encuentros intenta cada chunk (14×14 casillas) y con qué chance. */
const ENCOUNTER_RATE = {
  normal: { attempts: 1, chance: 0.55 },
  coto: { attempts: 3, chance: 0.72 }
};

/* Posiciones del grupo alrededor del puesto: primero el puesto y sus 8 vecinos. */
const GROUP_OFFSETS = [
  [0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1],
  [2, 0], [-2, 0], [0, 2], [0, -2], [1, 2], [-1, 2], [2, 1], [-2, 1]
];

/** ¿Este tile no puede tener fauna salvaje? (pueblo, zonas exclusivas, cinturón endgame) */
function wildTileBlocked(origin, tx, ty, lat, lon) {
  if (townLayoutAtTile(origin, tx, ty)) return true;
  if (getWolfGladeZoneAt(lat, lon) || getBearCubilZoneAt(lat, lon) || getGoatCragZoneAt(lat, lon) || getWhiteHartZoneAt(lat, lon)) return true;
  if (endgameZoneNear(lat, lon, 2)) return true;
  return false;
}

/**
 * Coloca un encuentro: el puesto y hasta `want` compañeros pegados (misma
 * especie), siempre que el tile sea válido. El primero conserva el id de
 * siempre (`w_<lat>_<lon>_<i>`) y los compañeros llevan `_<m>`.
 */
function placeEncounter(origin, list, cx, cy, spKey, tx, ty, i, coto) {
  const sizes = PACK_SIZE[spKey] || PACK_NORMAL;
  const pair = coto ? sizes[1] : sizes[0];
  const roll = hash2(tx * 5.3 + 1.7, ty * 3.1 + 9.2 + i);
  const want = pair[0] + Math.floor(roll * (pair[1] - pair[0] + 1));
  let placed = 0;
  for (let m = 0; m < GROUP_OFFSETS.length && placed < want; m++) {
    const mx = tx + GROUP_OFFSETS[m][0];
    const my = ty + GROUP_OFFSETS[m][1];
    if (Math.floor(mx / CHUNK_SIZE) !== cx || Math.floor(my / CHUNK_SIZE) !== cy) continue;
    if (townLayoutAtTile(origin, mx, my)) continue;
    if (list.some(a => a.tx === mx && a.ty === my)) continue;
    const ll = metersToLatLon(origin.lat, origin.lon, mx * TILE_METERS, -my * TILE_METERS);
    const t = sampleLocalTile(ll.lat, ll.lon);
    if (t.elev <= 0 && !t.isAnomaly && t.biome !== 'Banquisa Polar' && !t.isRiver && !t.isLake) continue;
    if (wildTileBlocked(origin, mx, my, ll.lat, ll.lon)) continue;
    if (!isTileValidForSpecies(t, spKey)) continue;
    const qLat = Math.round(ll.lat * 10000);
    const qLon = Math.round(ll.lon * 10000);
    const id = m === 0 ? `w_${qLat}_${qLon}_${i}` : `w_${qLat}_${qLon}_${i}_${m}`;
    if (isFaunaDeadPending(id)) continue;
    list.push(makeFaunaAnimal(spKey, {
      id,
      chunkKey: `${cx},${cy}`,
      tx: mx,
      ty: my,
      homeTx: mx,
      homeTy: my,
      dir: hash2(mx * 3.7 + m, my * 2.9) > 0.5 ? 'E' : 'W',
      nextMoveAt: performance.now() + 700 + Math.floor(hash2(mx * 1.3 + m, my * 1.7) * 2200),
      respawnMinutes: huntingRespawnMinutes(spKey, Boolean(coto)),
      ...(want > 1 ? { isPack: true } : {}),
      ...(coto ? { cotoKind: coto.kind } : {})
    }));
    placed++;
  }
  return placed;
}

/** Fauna salvaje del chunk: pocos encuentros y en grupo (más densos en un coto de caza). */
function seedWildEncounters(cx, cy, origin, list) {
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;
  const center = metersToLatLon(origin.lat, origin.lon, (baseTx + CHUNK_SIZE / 2) * TILE_METERS, -(baseTy + CHUNK_SIZE / 2) * TILE_METERS);
  const centerZone = getZoneAt(center.lat, center.lon);
  const coto = getHuntingGroundForZone(centerZone, sampleLocalTile(center.lat, center.lon));
  const rate = coto ? ENCOUNTER_RATE.coto : ENCOUNTER_RATE.normal;
  for (let i = 0; i < rate.attempts; i++) {
    const h1 = hash2(cx * 17.3 + i * 3.7, cy * 29.1 + i * 5.3);
    const h2 = hash2(cx * 11.7 + i * 7.1, cy * 19.9 + i * 2.9);
    const h3 = hash2(cx * 7.3 + i * 8.1, cy * 13.7 + i * 4.9);
    if (h3 > rate.chance) continue;
    let tx = baseTx + Math.floor(h1 * CHUNK_SIZE);
    let ty = baseTy + Math.floor(h2 * CHUNK_SIZE);
    const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(lat, lon);
    if (tile.elev <= 0 && !tile.isAnomaly && tile.biome !== 'Banquisa Polar' && !tile.isRiver && !tile.isLake) continue;
    if (wildTileBlocked(origin, tx, ty, lat, lon)) continue;
    const zone = getZoneAt(lat, lon);
    const candidates = pickZoneSpecies(tile, zone, h2).filter(k => !WATER_SPECIES.has(k));
    if (candidates.length === 0) continue;
    const spKey = candidates[Math.floor(hash2(tx * 2.3, ty * 4.1) * candidates.length)];
    if (!isTileValidForSpecies(tile, spKey)) continue;
    const sp = FAUNA_SPECIES[spKey];
    // Yacaré: si hay agua a pocos tiles, se ubica en la orilla (así puede replegarse al agua).
    if (sp.habitat === 'amphibious') {
      const near = relocateAmphibiousNearWater(origin, tx, ty, spKey);
      tx = near.tx;
      ty = near.ty;
      if (townLayoutAtTile(origin, tx, ty)) continue;
    }
    placeEncounter(origin, list, cx, cy, spKey, tx, ty, i, coto);
  }
}

/**
 * Sólo el chunk que gana el sorteo entre sus vecinos (radio `radius`) puede tener
 * una criatura de agua. Así hay un cardumen o una garza por ventana visible, no
 * uno en cada chunk. Devuelve el hash del chunk, o -1 si perdió.
 */
function waterChunkWinner(cx, cy, salt, radius) {
  const self = hash2(cx * 9.7 + salt, cy * 12.3 + salt * 1.7);
  for (let dy = -radius; dy <= radius; dy++) {
    for (let dx = -radius; dx <= radius; dx++) {
      if (!dx && !dy) continue;
      const h = hash2((cx + dx) * 9.7 + salt, (cy + dy) * 12.3 + salt * 1.7);
      if (h > self) return -1;
    }
  }
  return self;
}

/** Un solo bicho de agua (cardumen o garza) en el chunk, si el sorteo y el terreno dan. */
function seedSingleWater(cx, cy, origin, list, spKey, tries) {
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;
  for (let i = 0; i < tries; i++) {
    const h1 = hash2(cx * 21.7 + i * 4.3, cy * 15.1 + i * 6.7);
    const h2 = hash2(cx * 13.1 + i * 2.9, cy * 27.3 + i * 3.1);
    let tx = baseTx + Math.floor(h1 * CHUNK_SIZE);
    let ty = baseTy + Math.floor(h2 * CHUNK_SIZE);
    const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(lat, lon);
    if (wildTileBlocked(origin, tx, ty, lat, lon)) continue;
    const zone = getZoneAt(lat, lon);
    if (!pickZoneSpecies(tile, zone, 0.5).includes(spKey)) continue;
    if (!isTileValidForSpecies(tile, spKey)) continue;
    if (FAUNA_SPECIES[spKey].habitat === 'amphibious') {
      const near = relocateAmphibiousNearWater(origin, tx, ty, spKey);
      tx = near.tx;
      ty = near.ty;
      if (townLayoutAtTile(origin, tx, ty)) continue;
    }
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const id = `w_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_${spKey}`;
    if (isFaunaDeadPending(id)) continue;
    list.push(makeFaunaAnimal(spKey, {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: h1 > 0.5 ? 'E' : 'W',
      nextMoveAt: performance.now() + 900 + i * 300,
      respawnMinutes: huntingRespawnMinutes(spKey, false),
      isWaterFauna: true
    }));
    return true;
  }
  return false;
}

/**
 * Agua tranquila: los cardúmenes salen cada tanto y de a uno; las garzas, de a
 * una en la orilla. Rige en todos los lagos y ríos (también en los Lagos del
 * Noreste) y en la costa del mar.
 */
function seedWaterFauna(cx, cy, origin, list) {
  const hFish = waterChunkWinner(cx, cy, 3.1, 1);
  if (hFish >= 0 && hFish > 0.42) seedSingleWater(cx, cy, origin, list, 'fish', 5);
  const hHeron = waterChunkWinner(cx, cy, 7.4, 1);
  if (hHeron >= 0 && hHeron > 0.25) seedSingleWater(cx, cy, origin, list, 'heron', 6);
}

/**
 * Dragones de la Montaña de Dragones (zona exclusiva de nivel alto): su fauna
 * propia y su nido, sin mezclar con la fauna salvaje normal. El cinturón de
 * resguardo y el Laberinto no siembran nada (seedWildEncounters los descarta).
 */
function seedEndgameDragons(cx, cy, origin, list) {
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;
  const center = metersToLatLon(origin.lat, origin.lon, (baseTx + CHUNK_SIZE / 2) * TILE_METERS, -(baseTy + CHUNK_SIZE / 2) * TILE_METERS);
  const ezCenter = endgameZoneNear(center.lat, center.lon, 1);
  if (!ezCenter || ezCenter.key !== 'dragon_mountain') return;
  for (let i = 0; i < 3; i++) { // nido: pocos dragones por chunk, no un enjambre
    const h1 = hash2(cx * 17.3 + i * 3.7, cy * 29.1 + i * 5.3);
    const h2 = hash2(cx * 11.7 + i * 7.1, cy * 19.9 + i * 2.9);
    if (h1 < 0.36) continue;
    const tx = baseTx + Math.floor(h1 * CHUNK_SIZE);
    const ty = baseTy + Math.floor(h2 * CHUNK_SIZE);
    const { lat, lon } = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(lat, lon);
    if (tile.elev <= 0 && !tile.isAnomaly && tile.biome !== 'Banquisa Polar' && !tile.isRiver && !tile.isLake) continue;
    if (townLayoutAtTile(origin, tx, ty)) continue;
    const ez = endgameZoneNear(lat, lon, 1);
    if (!ez || ez.key !== 'dragon_mountain') continue;
    const candidates = ez.roster.filter(k => isTileValidForSpecies(tile, k));
    if (candidates.length === 0) continue;
    const spKey = candidates[Math.floor(hash2(tx * 2.3, ty * 4.1) * candidates.length)];
    if (!isTileValidForSpecies(tile, spKey)) continue;
    const globalId = `w_${Math.round(lat * 10000)}_${Math.round(lon * 10000)}_${i}`;
    if (isFaunaDeadPending(globalId)) continue;
    list.push(makeFaunaAnimal(spKey, {
      id: globalId,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: h2 > 0.5 ? 'E' : 'W',
      nextMoveAt: performance.now() + 700 + Math.floor(h1 * 2200),
      isEndgameFauna: true,
      zoneBound: { lat: ez.lat, lon: ez.lon, radiusTiles: ez.radiusTiles }
    }));
  }
}

/**
 * Cuellilargos salvajes del sistema de lagos del noreste (su único hogar salvaje).
 * Ahora hay como mucho uno por zona: el del muelle de la expedición (siempre el
 * mismo puesto, para que al desembarcar ya se lo vea en el agua o en la orilla)
 * y uno suelto cada tanto, sólo en el chunk que gana el sorteo de su vecindario
 * (radio 2) y lejos del muelle.
 */
function seedLakeCuellilargos(cx, cy, origin, list) {
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;
  const center = metersToLatLon(origin.lat, origin.lon, (baseTx + CHUNK_SIZE / 2) * TILE_METERS, -(baseTy + CHUNK_SIZE / 2) * TILE_METERS);
  if (!inLakeHaunt(center.lat, center.lon)) return;
  const taken = new Set();
  let added = 0;
  const add = (tx, ty, lat, lon, suffix) => {
    if (added >= 1) return;
    const key = `${tx},${ty}`;
    if (taken.has(key)) return;
    if (townLayoutAtTile(origin, tx, ty)) return;
    const id = `w_${Math.round(lat * 10000)}_${Math.round(lon * 10000)}_${suffix}`;
    if (isFaunaDeadPending(id)) return;
    taken.add(key);
    added++;
    list.push(makeFaunaAnimal('cuellilargo', {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: added % 2 === 0 ? 'E' : 'W',
      nextMoveAt: performance.now() + 700 + added * 420,
      respawnMinutes: huntingRespawnMinutes('cuellilargo', false),
      isLakeFauna: true
    }));
  };
  const dLon = ((LAKE_EXPEDITION_LANDING.lon - origin.lon + 540) % 360) - 180;
  const atx = Math.round((dLon * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const aty = Math.round(-((LAKE_EXPEDITION_LANDING.lat - origin.lat) * 111320) / TILE_METERS);
  const dockCx = Math.floor(atx / CHUNK_SIZE);
  const dockCy = Math.floor(aty / CHUNK_SIZE);
  // El del muelle: uno solo, siempre el mismo puesto.
  if (dockCx === cx && dockCy === cy) {
    const offsets = [[1, -1], [-2, -1], [2, -2], [-1, -2], [3, -1], [-3, -2], [2, -3], [-2, -3]];
    for (let k = 0; k < offsets.length && added < 1; k++) {
      const tx = atx + offsets[k][0];
      const ty = aty + offsets[k][1];
      const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
      if (!isCuellilargoSpot(sampleLocalTile(ll.lat, ll.lon))) continue;
      add(tx, ty, ll.lat, ll.lon, `lkp${k}`);
    }
    return;
  }
  // Alrededor del muelle ya está el suyo: nada de otro cuellilargo cerca.
  if (Math.abs(cx - dockCx) <= 2 && Math.abs(cy - dockCy) <= 2) return;
  const h = waterChunkWinner(cx, cy, 5.7, 2);
  if (h < 0 || h < 0.3) return;
  for (let i = 0; i < 8 && added < 1; i++) {
    const h1 = hash2(cx * 31.7 + i * 9.1, cy * 17.3 + i * 4.7);
    const h2 = hash2(cx * 13.9 + i * 5.3, cy * 23.1 + i * 8.9);
    const tx = baseTx + Math.floor(h1 * CHUNK_SIZE);
    const ty = baseTy + Math.floor(h2 * CHUNK_SIZE);
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    if (!inLakeHaunt(ll.lat, ll.lon)) continue;
    if (!isCuellilargoSpot(sampleLocalTile(ll.lat, ll.lon))) continue;
    add(tx, ty, ll.lat, ll.lon, `lk${i}`);
  }
}

function seedChunk(cx, cy, origin) {
  const key = `${cx},${cy}`;
  if (faunaChunks.has(key)) return faunaChunks.get(key);

  const list = [];
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;

  // Fauna salvaje por encuentros: pocos y en grupo (más densos en los cotos de caza).
  seedWildEncounters(cx, cy, origin, list);
  // Dragones de la Montaña de Dragones: zona exclusiva, con su propia fauna.
  seedEndgameDragons(cx, cy, origin, list);
  // Agua tranquila: un cardumen o una garza cada tanto, de a uno.
  seedWaterFauna(cx, cy, origin, list);

  // Jefe de la Montaña de Dragones: Vaelthar, el Dragón Anciano, custodia la cima (puesto fijo).
  const dz = ENDGAME_ZONES.dragon_mountain;
  const bossTx = Math.round(((dz.lon - origin.lon) * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const bossTy = Math.round(-((dz.lat - origin.lat) * 111320) / TILE_METERS);
  if (Math.floor(bossTx / CHUNK_SIZE) === cx && Math.floor(bossTy / CHUNK_SIZE) === cy) {
    let spot = null;
    for (let r = 0; r <= 6 && !spot; r++) {
      for (let dy = -r; dy <= r && !spot; dy++) {
        for (let dx = -r; dx <= r && !spot; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const tx = bossTx + dx;
          const ty = bossTy + dy;
          const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
          if (isTileValidForSpecies(sampleLocalTile(ll.lat, ll.lon), 'dragon_elder')) spot = { tx, ty };
        }
      }
    }
    const bossId = 'end_dragon_elder';
    if (spot && !isFaunaDeadPending(bossId)) {
      list.push(makeFaunaAnimal('dragon_elder', {
        id: bossId,
        chunkKey: key,
        isTownHostile: false,
        isEndgameFauna: true,
        isEndgameBoss: true,
        tx: spot.tx,
        ty: spot.ty,
        homeTx: spot.tx,
        homeTy: spot.ty,
        dir: 'S',
        respawnMinutes: 480,
        zoneBound: { lat: dz.lat, lon: dz.lon, radiusTiles: dz.radiusTiles },
        nextMoveAt: performance.now() + 900
      }));
    }
  }

  // Avanzadas orcas: la lista de campamentos de la banda decide quiénes acampan.
  // Fuera de la tierra orca sólo hay exploradores, y nunca en la campiña de un pueblo.
  const campLatLon = metersToLatLon(origin.lat, origin.lon, (baseTx + 7) * TILE_METERS, -(baseTy + 7) * TILE_METERS);
  const campZone = getZoneAt(campLatLon.lat, campLatLon.lon);
  const campRoster = getOrcCampRoster(campZone);
  const campChance = getOrcCampChance(campZone);
  if (campRoster && campChance > 0 && hash2(cx * 3.1 + 7.7, cy * 5.7 + 1.3) < campChance) {
    const offsets = [[-1, 0], [1, 0], [0, 1]];
    const spots = [];
    for (let k = 0; k < offsets.length; k++) {
      const tx = baseTx + 7 + offsets[k][0];
      const ty = baseTy + 7 + offsets[k][1];
      const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
      const tile = sampleLocalTile(ll.lat, ll.lon);
      if (townLayoutAtTile(origin, tx, ty)) continue;
      if (!campRoster.some(sk => isTileValidForSpecies(tile, sk))) continue;
      const id = `w_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_c${k}`;
      if (isFaunaDeadPending(id)) continue;
      spots.push({ k, tx, ty, lat: ll.lat, lon: ll.lon, id, tile });
    }
    if (spots.length >= 2) {
      const squad = buildCampSquad(campRoster, spots.length);
      spots.forEach((st, idx) => {
        let spKey = squad[idx] || campRoster[0];
        if (!isTileValidForSpecies(st.tile, spKey)) {
          spKey = campRoster.find(sk => isTileValidForSpecies(st.tile, sk)) || spKey;
        }
        list.push(makeFaunaAnimal(spKey, {
          id: st.id,
          chunkKey: key,
          tx: st.tx,
          ty: st.ty,
          homeTx: st.tx,
          homeTy: st.ty,
          dir: idx % 2 === 0 ? 'E' : 'W',
          nextMoveAt: performance.now() + 900 + idx * 300,
          isCampOrc: true
        }));
      });
    }
  }

  // Cuellilargos del lago: sólo en el sistema de lagos del noreste.
  seedLakeCuellilargos(cx, cy, origin, list);

  // Manada del Claro del Lobo Negro: cuatro puestos fijos (siempre los mismos).
  seedWolfGlade(cx, cy, origin, list);

  // Osos del Cubil de las Cumbres: tres puestos fijos (siempre los mismos).
  seedBearCubil(cx, cy, origin, list);
  seedGoatCrag(cx, cy, origin, list);
  // Ciervo blanco del claro escondido de Lórien: un solo puesto fijo.
  seedWhiteHart(cx, cy, origin, list);

  if (faunaChunks.size >= MAX_CHUNKS) {
    const firstKey = faunaChunks.keys().next().value;
    faunaChunks.delete(firstKey);
  }
  faunaChunks.set(key, list);
  return list;
}

/**
 * Manada del Claro del Lobo Negro. Se llama en todos los chunks (es barato: primero
 * descarta por distancia) y sólo siembra los puestos fijos de WOLF_GLADE_PACK que
 * caen en este chunk. Los lobos negros son siempre los mismos: mismo id (por
 * coordenada) y mismo puesto, así el guardado y el respawn se comportan igual
 * que con el resto de la fauna.
 */
function seedWolfGlade(cx, cy, origin, list) {
  const baseTx = cx * CHUNK_SIZE;
  const baseTy = cy * CHUNK_SIZE;
  const center = metersToLatLon(origin.lat, origin.lon, (baseTx + CHUNK_SIZE / 2) * TILE_METERS, -(baseTy + CHUNK_SIZE / 2) * TILE_METERS);
  if (!getWolfGladeZoneAt(center.lat, center.lon)) return;
  const dLon = ((WOLF_GLADE.lon - origin.lon + 540) % 360) - 180;
  const atx = Math.round((dLon * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const aty = Math.round(-((WOLF_GLADE.lat - origin.lat) * 111320) / TILE_METERS);
  WOLF_GLADE_PACK.forEach((m, i) => {
    const tx = atx + m.dx;
    const ty = aty + m.dy;
    if (Math.floor(tx / CHUNK_SIZE) !== cx || Math.floor(ty / CHUNK_SIZE) !== cy) return;
    if (townLayoutAtTile(origin, tx, ty)) return;
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    if (!isWolfGladeSpot(sampleLocalTile(ll.lat, ll.lon))) return;
    const id = `wgl_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_${i}`;
    if (isFaunaDeadPending(id)) return;
    list.push(makeFaunaAnimal('wolf_black', {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: m.dir || 'S',
      nextMoveAt: performance.now() + 700 + i * 420
    }));
  });
}

/**
 * Osos del Cubil de las Cumbres. Igual que la manada del claro: se llama en todos
 * los chunks, descarta por distancia y sólo siembra los puestos fijos de
 * BEAR_CUBIL_PACK que caen en este chunk (mismos ids por coordenada).
 */
function seedBearCubil(cx, cy, origin, list) {
  const dLon = ((BEAR_CUBIL.lon - origin.lon + 540) % 360) - 180;
  const atx = Math.round((dLon * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const aty = Math.round(-((BEAR_CUBIL.lat - origin.lat) * 111320) / TILE_METERS);
  // Sólo los chunks que tocan el cubil pueden sembrar osos (el cubil cae a caballo
  // entre dos chunks, así que se mira el chunk de cada puesto y no el centro del chunk).
  if (Math.abs(cx - Math.floor(atx / CHUNK_SIZE)) > 1 || Math.abs(cy - Math.floor(aty / CHUNK_SIZE)) > 1) return;
  BEAR_CUBIL_PACK.forEach((m, i) => {
    const tx = atx + m.dx;
    const ty = aty + m.dy;
    if (Math.floor(tx / CHUNK_SIZE) !== cx || Math.floor(ty / CHUNK_SIZE) !== cy) return;
    if (townLayoutAtTile(origin, tx, ty)) return;
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    if (!isBearCubilSpot(sampleLocalTile(ll.lat, ll.lon))) return;
    const id = `bcu_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_${i}`;
    if (isFaunaDeadPending(id)) return;
    list.push(makeFaunaAnimal('bear_peak', {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: m.dir || 'S',
      nextMoveAt: performance.now() + 700 + i * 420
    }));
  });
}

/**
 * Cabras montesas del Risco de la Cabra. Igual que las del claro y el cubil: se
 * llama en todos los chunks, descarta por distancia y sólo siembra los puestos
 * fijos de GOAT_CRAG_PACK que caen en este chunk (mismos ids por coordenada).
 */
function seedGoatCrag(cx, cy, origin, list) {
  const dLon = ((GOAT_CRAG.lon - origin.lon + 540) % 360) - 180;
  const atx = Math.round((dLon * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const aty = Math.round(-((GOAT_CRAG.lat - origin.lat) * 111320) / TILE_METERS);
  // Sólo los chunks que tocan el risco pueden sembrar cabras (el risco cae a caballo
  // entre dos chunks, así que se mira el chunk de cada puesto y no el centro del chunk).
  if (Math.abs(cx - Math.floor(atx / CHUNK_SIZE)) > 1 || Math.abs(cy - Math.floor(aty / CHUNK_SIZE)) > 1) return;
  GOAT_CRAG_PACK.forEach((m, i) => {
    const tx = atx + m.dx;
    const ty = aty + m.dy;
    if (Math.floor(tx / CHUNK_SIZE) !== cx || Math.floor(ty / CHUNK_SIZE) !== cy) return;
    if (townLayoutAtTile(origin, tx, ty)) return;
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    if (!isGoatCragSpot(sampleLocalTile(ll.lat, ll.lon))) return;
    const id = `gcr_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_${i}`;
    if (isFaunaDeadPending(id)) return;
    list.push(makeFaunaAnimal('goat_crag', {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: m.dir || 'S',
      nextMoveAt: performance.now() + 700 + i * 420
    }));
  });
}
/**
 * Ciervo blanco del Claro del Ciervo Blanco. Igual que los demás puestos fijos:
 * se llama en todos los chunks, descarta por distancia y sólo siembra los puestos
 * de WHITE_HART_PACK que caen en este chunk (mismo id por coordenada: un solo ciervo).
 */
function seedWhiteHart(cx, cy, origin, list) {
  const dLon = ((WHITE_HART.lon - origin.lon + 540) % 360) - 180;
  const atx = Math.round((dLon * 111320 * Math.cos((origin.lat * Math.PI) / 180)) / TILE_METERS);
  const aty = Math.round(-((WHITE_HART.lat - origin.lat) * 111320) / TILE_METERS);
  if (Math.abs(cx - Math.floor(atx / CHUNK_SIZE)) > 1 || Math.abs(cy - Math.floor(aty / CHUNK_SIZE)) > 1) return;
  WHITE_HART_PACK.forEach((m, i) => {
    const tx = atx + m.dx;
    const ty = aty + m.dy;
    if (Math.floor(tx / CHUNK_SIZE) !== cx || Math.floor(ty / CHUNK_SIZE) !== cy) return;
    if (townLayoutAtTile(origin, tx, ty)) return;
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    if (!isWhiteHartSpot(sampleLocalTile(ll.lat, ll.lon))) return;
    const id = `whr_${Math.round(ll.lat * 10000)}_${Math.round(ll.lon * 10000)}_${i}`;
    if (isFaunaDeadPending(id)) return;
    list.push(makeFaunaAnimal('deer_white', {
      id,
      chunkKey: `${cx},${cy}`,
      tx,
      ty,
      homeTx: tx,
      homeTy: ty,
      dir: m.dir || 'S',
      nextMoveAt: performance.now() + 700 + i * 420
    }));
  });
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
  if (species === 'spider' || species === 'scorpion') return 'rgba(163, 230, 53, 0.6)';
  if (species === 'drake' || species === 'dragon' || species === 'dragon_elder') return 'rgba(249, 115, 22, 0.62)';
  if (species === 'minotaur' || species === 'minotaur_king') return 'rgba(120, 53, 15, 0.78)';
  return 'rgba(153, 27, 27, 0.72)';
}

export function damageAnimal(animal, dmg, playerLevel = null) {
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
    name: sp ? faunaName(animal) : 'Criatura'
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
        respawnMinutes: animal.respawnMinutes || (animal.isTownHostile ? 360 : 180)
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
  const goldDrop = sp && sp.hostile ? 2 + Math.floor(Math.random() * 4) + (sp.goldBonus || 0) : 0;
  return {
    killed: true,
    name: fxMeta.name,
    xp: computeKillXp(animal, playerLevel),
    lootItems,
    goldDrop,
    ...fxMeta
  };
}

export function describeFauna(animal) {
  const sp = FAUNA_SPECIES[animal.species];
  if (!sp) return 'Ves una criatura silvestre.';
  return `Ves ${faunaName(animal)} (${sp.temperament}, ❤️ ${animal.hp}/${animal.maxHp}) [${sp.id}].`;
}

/**
 * Saca del mundo a una criatura domada (montura capturada): deja de estar en el chunk y
 * queda registrada en deadFauna para que no vuelva a nacer enseguida en el mismo lugar.
 */
export function captureFaunaAnimal(animal, respawnMinutes = 480) {
  if (!animal) return false;
  const chunk = faunaChunks.get(animal.chunkKey);
  if (chunk) {
    const idx = chunk.indexOf(animal);
    if (idx !== -1) chunk.splice(idx, 1);
  }
  animal.hp = 0;
  animal.captured = true;
  if (faunaWorldProvider) {
    const ctx = faunaWorldProvider();
    if (ctx?.worldState?.deadFauna) {
      ctx.worldState.deadFauna[animal.id] = { killedAt: ctx.totalMinutes ?? 0, respawnMinutes };
    }
  }
  return true;
}

/**
 * Suelta una criatura cerca del jugador (modo de prueba / eventos). La coloca en un tile
 * terrestre libre a pocos pasos y, si se pide hpRatio, nace herida (y agotada si corresponde).
 */
export function spawnFaunaNear(origin, px, py, speciesKey, opts = {}) {
  const sp = FAUNA_SPECIES[speciesKey];
  if (!sp || !origin) return null;
  const r = opts.radius || 3;
  let spot = null;
  for (let tries = 0; tries < 24 && !spot; tries++) {
    const ang = Math.random() * Math.PI * 2;
    const d = 1.6 + Math.random() * (r - 1.6);
    const tx = Math.round(px + Math.cos(ang) * d);
    const ty = Math.round(py + Math.sin(ang) * d);
    if (townLayoutAtTile(origin, tx, ty)) continue;
    const ll = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
    const tile = sampleLocalTile(ll.lat, ll.lon);
    if (tile.elev <= 0 || tile.isRiver || tile.isLake) continue;
    if (!isTileValidForSpecies(tile, speciesKey)) continue;
    spot = { tx, ty };
  }
  if (!spot) return null;
  const cx = Math.floor(spot.tx / CHUNK_SIZE);
  const cy = Math.floor(spot.ty / CHUNK_SIZE);
  const list = seedChunk(cx, cy, origin);
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const animal = makeFaunaAnimal(speciesKey, {
    id: `spawn_${speciesKey}_${Math.round(now)}_${Math.floor(Math.random() * 9999)}`,
    chunkKey: `${cx},${cy}`,
    tx: spot.tx,
    ty: spot.ty,
    homeTx: spot.tx,
    homeTy: spot.ty,
    dir: 'S',
    nextMoveAt: now + 2500,
    fleeCooldownUntil: now + 20000,
    ...(opts.hpRatio ? { hp: Math.max(1, Math.round(sp.maxHp * opts.hpRatio)) } : {})
  });
  list.push(animal);
  return animal;
}

// ---------------------------------------------------------------------------
// IA de la fauna: máquina de estados simple y legible, distinta por especie.
// Estados: 'idle' (deambula o está en su puesto), 'chase' (persigue), 'return'
// (vuelve a su territorio), 'flee' (fauna pasiva), 'retreat' (yacaré herido al
// agua) y 'lurk' (yacaré agazapado en el agua).
// ---------------------------------------------------------------------------
const FAUNA_PACK_LOG_AT = {};
const FAUNA_DIRS = [
  { dx: 1, dy: 0, d: 'E' },
  { dx: -1, dy: 0, d: 'W' },
  { dx: 0, dy: 1, d: 'S' },
  { dx: 0, dy: -1, d: 'N' }
];

function faunaTileAt(state, tx, ty) {
  const { lat, lon } = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, tx * TILE_METERS, -ty * TILE_METERS);
  return sampleLocalTile(lat, lon);
}

function tileIsWater(t) {
  return Boolean(t && (t.isRiver || t.isLake || (t.elev <= 0 && t.biome !== 'Banquisa Polar')));
}

function isWaterAt(state, tx, ty) {
  return tileIsWater(faunaTileAt(state, tx, ty));
}

function findNearestWater(origin, tx, ty, maxR = 8) {
  let best = null;
  let bestD = 99;
  for (let r = 1; r <= maxR; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const ll = metersToLatLon(origin.lat, origin.lon, (tx + dx) * TILE_METERS, -(ty + dy) * TILE_METERS);
        if (!tileIsWater(sampleLocalTile(ll.lat, ll.lon))) continue;
        const d = Math.hypot(dx, dy);
        if (d < bestD) { bestD = d; best = { tx: tx + dx, ty: ty + dy }; }
      }
    }
    if (best) break;
  }
  return best;
}

/** Línea de visión de un bicho hacia el jugador: muros del pueblo, cerros y agua (según especie) la cortan. */
function faunaSight(state, x0, y0, x1, y1, speciesKey, townLayout) {
  const sp = FAUNA_SPECIES[speciesKey];
  const ignoresWater = Boolean(sp && (sp.habitat === 'amphibious' || sp.habitat === 'water'));
  // Los dragones vuelan: desde el aire ven por encima de lomas y cumbres (los muros siguen tapando).
  const ignoresTerrain = Boolean(sp && sp.ai && sp.ai.breath);
  const sx0 = Math.round(x0);
  const sy0 = Math.round(y0);
  const ex = Math.round(x1);
  const ey = Math.round(y1);
  let cx = sx0;
  let cy = sy0;
  const dx = Math.abs(ex - cx);
  const dy = Math.abs(ey - cy);
  const sx = cx < ex ? 1 : -1;
  const sy = cy < ey ? 1 : -1;
  let err = dx - dy;
  let guard = 0;
  while ((cx !== ex || cy !== ey) && guard++ < 80) {
    if (!(cx === sx0 && cy === sy0) && !(cx === ex && cy === ey)) {
      if (townLayout) {
        const tt = townLayout.tiles.get(`${cx},${cy}`);
        if (tt && tt.wall) return false;
      } else {
        const tile = faunaTileAt(state, cx, cy);
        if (tile) {
          if (!ignoresTerrain && tile.elev > 0.56 && !tile.isAnomaly) return false;
          if (!ignoresWater && (tile.isRiver || tile.isLake)) return false;
        }
      }
    }
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; cx += sx; }
    if (e2 < dx) { err += dx; cy += sy; }
  }
  return true;
}

function ensureFaunaAi(a, sp) {
  if (a.aiState === undefined) a.aiState = 'idle';
  if (a.homeTx === undefined || a.homeTy === undefined) { a.homeTx = a.tx; a.homeTy = a.ty; }
  if (!a.aiCfg) a.aiCfg = (sp && sp.ai) || {};
  return a.aiCfg;
}

function canFaunaStep(state, a, ntx, nty, townLayout) {
  if (ntx === Math.round(state.player.x) && nty === Math.round(state.player.y)) return false;
  // Minotauros del laberinto: no salen de sus pasillos (ni cruzan muros).
  if (a.isMazeMinotaur) {
    if (!townLayout || townLayout.townType !== 'labyrinth') return false;
    const mt = townLayout.tiles.get(`${ntx},${nty}`);
    return Boolean(mt && mt.walkable);
  }
  // Dragones: no se escapan de la Montaña de Dragones.
  if (a.zoneBound) {
    const ll = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, ntx * TILE_METERS, -nty * TILE_METERS);
    const dKm = haversineKm({ lat: ll.lat, lon: ll.lon }, { lat: a.zoneBound.lat, lon: a.zoneBound.lon });
    if (dKm > (a.zoneBound.radiusTiles * TILE_METERS) / 1000) return false;
  }
  // La fauna salvaje no entra al casco de un pueblo (los guardias orcos de Krag-Mor sí viven ahí).
  // Si ya quedó adentro, sí puede caminar por las calles para salir: solo se le cierra la entrada.
  if (!a.isTownHostile && townLayoutAtTile(state.localOrigin, ntx, nty) && !townLayoutAtTile(state.localOrigin, a.tx, a.ty)) return false;
  // Dragones: vuelan sobre la roca, así que la altura de la montaña no los frena (el agua sí).
  const spDragon = FAUNA_SPECIES[a.species];
  if (spDragon && spDragon.ai && spDragon.ai.breath) {
    const nt = faunaTileAt(state, ntx, nty);
    return Boolean(nt && !tileIsWater(nt));
  }
  if (townLayout) {
    const tt = townLayout.tiles.get(`${ntx},${nty}`);
    if (tt) {
      if (!tt.walkable) return false;
      return true;
    }
  }
  const nextTile = faunaTileAt(state, ntx, nty);
  // El yacaré nada en ríos, lagos y mar: puede entrar al agua aunque no sea un tile caminable.
  if (a.species === 'gator' && tileIsWater(nextTile)) return true;
  return isTileValidForSpecies(nextTile, a.species);
}

/** Elige un paso válido: hacia el objetivo, escapando de él (con zigzag opcional) o al azar. */
function pickFaunaStep(state, a, tx, ty, mode, townLayout, zigzag) {
  // En el laberinto la distancia recta engaña: los minotauros buscan el camino por los pasillos.
  if (mode === 'toward' && a.isMazeMinotaur && townLayout && townLayout.townType === 'labyrinth') {
    const bfs = layoutStepToward(state, a, Math.round(tx), Math.round(ty), townLayout);
    if (bfs) return bfs;
  }
  const opts = [];
  for (let i = 0; i < FAUNA_DIRS.length; i++) {
    const d = FAUNA_DIRS[i];
    const nx = a.tx + d.dx;
    const ny = a.ty + d.dy;
    if (!canFaunaStep(state, a, nx, ny, townLayout)) continue;
    opts.push({ d, dist: Math.hypot(nx - tx, ny - ty), dx: nx - tx, dy: ny - ty });
  }
  if (!opts.length) return null;
  if (mode === 'random') return opts[Math.floor(Math.random() * opts.length)].d;
  if (mode === 'toward') {
    opts.sort((p, q) => p.dist - q.dist);
    return opts[0].d;
  }
  opts.sort((p, q) => q.dist - p.dist);
  if (zigzag) {
    const best = opts[0];
    const side = opts.filter(o => (o.dx * best.dx + o.dy * best.dy) <= 0);
    if (side.length) return side[Math.floor(Math.random() * side.length)].d;
  }
  return opts[0].d;
}

/**
 * Primer paso (BFS por las calles del pueblo) hacia la calle de afuera más cercana.
 * Solo se usa con fauna que quedó dentro del casco y está siendo expulsada.
 */
function townExitStep(state, a, lay, townLayout) {
  const seen = new Set([`${a.tx},${a.ty}`]);
  const queue = [{ x: a.tx, y: a.ty, first: null }];
  let head = 0;
  while (head < queue.length) {
    const cur = queue[head++];
    for (let i = 0; i < FAUNA_DIRS.length; i++) {
      const dir = FAUNA_DIRS[i];
      const nx = cur.x + dir.dx;
      const ny = cur.y + dir.dy;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      const step = cur.first || dir;
      if (!inTownFootprint(lay, nx, ny)) {
        // Ya es campo abierto: es la salida si se puede pisar.
        if (canFaunaStep(state, a, nx, ny, townLayout)) return step;
        continue;
      }
      const tt = lay.tiles.get(key);
      if (tt) {
        if (!tt.walkable) continue;
      } else if (!canFaunaStep(state, a, nx, ny, townLayout)) {
        continue; // hueco del pueblo bloqueado (agua, roca, árbol)
      }
      seen.add(key);
      queue.push({ x: nx, y: ny, first: step });
    }
  }
  return null;
}

/** Primer paso del camino más corto por los pasillos del laberinto (BFS sobre tiles caminables). */
function layoutStepToward(state, a, gx, gy, townLayout) {
  if (!townLayout || !townLayout.tiles) return null;
  const seen = new Set([`${a.tx},${a.ty}`]);
  const queue = [{ x: a.tx, y: a.ty, first: null }];
  let head = 0;
  while (head < queue.length && head < 500) {
    const cur = queue[head++];
    for (let i = 0; i < FAUNA_DIRS.length; i++) {
      const dir = FAUNA_DIRS[i];
      const nx = cur.x + dir.dx;
      const ny = cur.y + dir.dy;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      const tt = townLayout.tiles.get(key);
      if (!tt || !tt.walkable) continue;
      const step = cur.first || dir;
      if (nx === gx && ny === gy) return canFaunaStep(state, a, nx, ny, townLayout) ? step : null;
      if (!canFaunaStep(state, a, nx, ny, townLayout)) continue;
      seen.add(key);
      queue.push({ x: nx, y: ny, first: step });
    }
  }
  return null;
}
function stepFauna(a, d, now, animMs) {
  a.prevTx = a.tx;
  a.prevTy = a.ty;
  a.moveAnimStart = now;
  a.moveAnimMs = animMs;
  a.tx += d.dx;
  a.ty += d.dy;
  a.dir = d.d;
}

function markFaunaMoved(ctx, animMs) {
  ctx.res.anyMoved = true;
  if (animMs > ctx.res.animMs) ctx.res.animMs = animMs;
}

function setFaunaAlert(a, text, color, ms, now) {
  a.alertText = text;
  a.alertColor = color || '#fde047';
  a.alertUntil = now + ms;
  a.alertDur = ms;
}

function calmFauna(a, now) {
  a.aiState = 'idle';
  a.aggro = false;
  a.chargeUntil = 0;
  a.helpAt = 0;
  a.reaggroAt = now + 1800;
  a.nextMoveAt = now + 800;
}

/** Entra en combate: fija tu última posición conocida, avisa con texto sobre el bicho y llama a su grupo. */
function beginFaunaChase(a, sp, ai, now, ctx, reason) {
  a.aiState = 'chase';
  a.aggro = true;
  a.aggroSince = now;
  a.lastSeenTx = ctx.px;
  a.lastSeenTy = ctx.py;
  a.lastSeenAt = now;
  a.helpAt = 0;
  a.nextMoveAt = 0;
  a.nextThinkAt = 0;
  a.chargeUntil = 0;
  if (ai.persistMs) a.persistUntil = now + ai.persistMs;
  if (ai.chargeSteps) a.nextChargeAt = now + (reason === 'sight' ? 650 : 1600);
  setFaunaAlert(a, ai.alert || '¡Al ataque!', ai.alertColor, 1800, now);
  const ev = { type: 'aggro', species: a.species, id: a.id, name: faunaName(a), reason };
  if (reason === 'help') {
    if (now - (FAUNA_PACK_LOG_AT[a.species] || -99999) > 2500) {
      FAUNA_PACK_LOG_AT[a.species] = now;
      ev.log = `${ai.packLog || `¡${sp.name} se suma al ataque!`} (Nv.${a.lv || 1})`;
    }
  } else if (now - (a.lastAggroLogAt || -99999) > 6000) {
    // Un mismo bicho no repite el aviso en el registro si vuelve a agredir a los pocos segundos.
    a.lastAggroLogAt = now;
    ev.log = `${ai.log || `${sp.name} te ha detectado.`} (Nv.${a.lv || 1})`;
  }
  ctx.res.events.push(ev);

  // Manada de lobos o llamado del campamento orco: los compañeros cercanos se suman con un pequeño retraso.
  const radius = ai.packRadius || ai.callRadius || 0;
  if (radius > 0 && reason !== 'help') {
    const list = ctx.list;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o === a || o.hp <= 0) continue;
      const sameGroup = ai.packRadius ? o.species === a.species : o.species.startsWith('orc_');
      if (!sameGroup) continue;
      if (o.aiState === 'chase' || o.helpAt) continue;
      if (Math.hypot(o.tx - a.tx, o.ty - a.ty) > radius) continue;
      o.helpAt = now + 220 + Math.random() * 450;
    }
  }
}

function findWoundedOrcAlly(a, ctx, ai) {
  let best = null;
  let bestRatio = 0.999;
  const r = ai.healRadius || 5;
  const list = ctx.list;
  for (let i = 0; i < list.length; i++) {
    const o = list[i];
    if (o === a || o.hp <= 0 || !o.species.startsWith('orc_')) continue;
    if (o.hp >= o.maxHp) continue;
    if (Math.hypot(o.tx - a.tx, o.ty - a.ty) > r) continue;
    const ratio = o.hp / o.maxHp;
    if (ratio < bestRatio) { bestRatio = ratio; best = o; }
  }
  return best;
}

function thinkPreyFauna(a, ai, now, ctx, dist) {
  const capDef = FAUNA_SPECIES[a.species]?.capturable || null;
  // Criatura capturable herida a fondo: queda agotada. No huye, resopla en el lugar
  // (se le puede acercar y usar el señuelo); si se la sigue golpeando puede caer.
  const exhausted = Boolean(capDef) && a.hp > 0 && a.hp <= a.maxHp * (capDef.exhaustedRatio || 0.35);
  a.exhausted = exhausted;
  if (exhausted && a.aiState !== 'flee') {
    if (!a.exhaustedAt) {
      a.exhaustedAt = now;
      setFaunaAlert(a, `😮‍💨 Agotado · 🪢 ${captureChanceInfo(a, capDef).pct}%`, '#fde68a', 2200, now);
    }
    a.nextMoveAt = Math.max(a.nextMoveAt || 0, now + 900);
    return;
  }
  if (exhausted && a.aiState === 'flee') { a.aiState = 'idle'; a.nextMoveAt = now + 900; return; }
  if (!exhausted) a.exhaustedAt = 0;
  if (a.aiState === 'flee') {
    if (now >= a.fleeUntil) {
      a.aiState = 'idle';
      a.fleeCooldownUntil = now + (exhausted ? 3200 : 1500);
      if (ai.flee === 'hide') {
        a.hideUntil = now + (ai.hideMs || 3000);
        setFaunaAlert(a, '🦀 Se esconde', '#fca5a5', 1200, now);
      }
      a.nextMoveAt = now + 900 + Math.random() * 1200;
    }
    return;
  }
  if (now < (a.fleeCooldownUntil || 0)) return;
  if (a.hideUntil && now < a.hideUntil) return;
  const campThreat = ctx.campActive && Math.hypot(a.tx - ctx.campfire.tx, a.ty - ctx.campfire.ty) <= 4.2;
  const hurt = a.hp < a.maxHp;
  const fleeRadius = exhausted ? 1.7 : (ai.fleeRadius || 3.5);
  if (dist <= fleeRadius || hurt || campThreat) {
    a.aiState = 'flee';
    a.fleeUntil = now + (exhausted ? 2 : (ai.steps || 4)) * (ai.stepMs || 500);
    a.fleeIndex = 0;
    a.fleeFromX = campThreat ? ctx.campfire.tx : ctx.px;
    a.fleeFromY = campThreat ? ctx.campfire.ty : ctx.py;
    a.hideUntil = 0;
    a.nextMoveAt = 0;
  }
}

function thinkFauna(state, a, now, ctx) {
  const sp = FAUNA_SPECIES[a.species];
  if (!sp) return;
  const ai = ensureFaunaAi(a, sp);
  const px = ctx.px;
  const py = ctx.py;
  const dist = Math.hypot(a.tx - px, a.ty - py);

  if (ai.kind === 'prey') { thinkPreyFauna(a, ai, now, ctx, dist); return; }

  // Fauna salvaje que quedó dentro del casco de un pueblo seguro: el pueblo la expulsa.
  // Huye del jugador sin pelear (aunque la golpeen) y, al salir, vuelve a su vida afuera.
  if (!a.isTownHostile && isSafeTownTile(state.localOrigin, a.tx, a.ty)) {
    if (a.aiState !== 'flee') {
      a.aiState = 'flee';
      a.fleeUntil = now + 12000;
      a.fleeFromX = px;
      a.fleeFromY = py;
      a.nextMoveAt = 0;
      setFaunaAlert(a, '😱 ¡La echan del pueblo!', '#fca5a5', 1500, now);
      if (!a.expelLoggedAt || now - a.expelLoggedAt > 20000) {
        a.expelLoggedAt = now;
        ctx.res.events.push({ type: 'expel', species: a.species, id: a.id, log: `😱 ${faunaName(a)} huye del pueblo: la fauna salvaje no puede quedarse en la ciudad.` });
      }
    }
    // Mientras siga dentro del casco no pelea ni persigue: solo busca la salida.
    a.aggro = false;
    a.chargeUntil = 0;
    a.helpAt = 0;
    return;
  }
  if (ctx.inSafeTown) {
    if (a.aiState === 'chase') calmFauna(a, now);
    return;
  }
  // Criatura hostil capturable herida a fondo (araña gigante): queda agotada, deja de
  // perseguir y resopla en el lugar para que se le pueda acercar con el señuelo.
  const capDef = sp.capturable || null;
  if (capDef && a.hp > 0 && a.hp <= a.maxHp * (capDef.exhaustedRatio || 0.35)) {
    if (!a.exhausted) {
      a.exhausted = true;
      a.exhaustedAt = now;
      a.aggro = false;
      a.chargeUntil = 0;
      a.aiState = 'idle';
      setFaunaAlert(a, `😮‍💨 Agotada · 🪢 ${captureChanceInfo(a, capDef).pct}%`, '#fde68a', 2200, now);
      ctx.res.events.push({ type: 'exhausted', species: a.species, id: a.id, log: `😮‍💨 ${faunaName(a)} quedó agotada: es el momento de usar el señuelo (${captureChanceInfo(a, capDef).pct}% de captura).` });
    }
    a.aggro = false;
    a.aiState = 'idle';
    a.nextMoveAt = Math.max(a.nextMoveAt || 0, now + 900);
    return;
  } else if (a.exhausted) {
    a.exhausted = false;
    a.exhaustedAt = 0;
  }

  // Yacaré herido: se repliega al agua (o se agazapa si ya está en ella).
  if (a.aiState === 'chase' && ai.retreatHp && a.hp <= a.maxHp * ai.retreatHp) {
    a.aggro = false;
    a.chargeUntil = 0;
    a.nextMoveAt = 0;
    if (isWaterAt(state, a.tx, a.ty)) {
      a.aiState = 'lurk';
      a.calmUntil = now + 8000;
    } else {
      const w = a.retreatTx != null ? { tx: a.retreatTx, ty: a.retreatTy } : findNearestWater(state.localOrigin, a.tx, a.ty, 12);
      if (w) {
        a.aiState = 'retreat';
        a.retreatTx = w.tx;
        a.retreatTy = w.ty;
        setFaunaAlert(a, '🐊 ¡Se repliega al agua!', '#7dd3fc', 1600, now);
        ctx.res.events.push({ type: 'retreat', species: a.species, id: a.id, log: '🐊 El yacaré, herido, se repliega al agua.' });
      } else {
        a.aiState = 'return';
        a.returnStartedAt = now;
        a.reaggroAt = now + 9000;
      }
    }
    return;
  }

  if (a.aiState === 'chase') {
    // Mientras persigue: te ve si estás cerca o si hay línea de visión; si no, va a tu última posición.
    const maxSee = (ai.detect || 5) + 3 + (ai.detectNight && ctx.isNight ? ai.detectNight - (ai.detect || 5) : 0);
    const sees = dist <= 1.8 || (dist <= maxSee && faunaSight(state, a.tx, a.ty, px, py, a.species, ctx.townLayout));
    if (sees) {
      a.lastSeenTx = px;
      a.lastSeenTy = py;
      a.lastSeenAt = now;
    }
    const dHome = Math.hypot(a.tx - a.homeTx, a.ty - a.homeTy);
    const leash = ai.leash || 9;
    const lostFor = now - (a.lastSeenAt || 0);
    const gaveUp = dHome > leash
      || dist > leash + 2.5
      || lostFor > (ai.memoryMs || 3000)
      || (ai.persistMs && a.persistUntil && now > a.persistUntil);
    if (gaveUp) {
      a.aiState = 'return';
      a.aggro = false;
      a.chargeUntil = 0;
      a.returnStartedAt = now;
      a.reaggroAt = now + (ai.reaggroMs || 2600);
      a.nextMoveAt = 0;
    }
    return;
  }

  if (a.aiState === 'lurk') {
    if (now >= (a.calmUntil || 0)) { a.aiState = 'idle'; a.reaggroAt = now + 2500; }
    return;
  }

  if (a.aiState === 'retreat') return;

  // Volviendo a casa: no se distrae, pero si lo lastimás reacciona.
  if (a.aggro && a.aiState !== 'chase') { beginFaunaChase(a, sp, ai, now, ctx, 'hurt'); return; }
  if (a.aiState === 'return') {
    if (now - (a.returnStartedAt || now) > 14000) calmFauna(a, now);
    return;
  }

  // En reposo (o en su puesto): ¿te detecta?
  if (ctx.campActive && Math.hypot(a.tx - ctx.campfire.tx, a.ty - ctx.campfire.ty) <= 4.2) return;
  if (a.helpAt) {
    if (now >= a.helpAt) beginFaunaChase(a, sp, ai, now, ctx, 'help');
    return;
  }
  if (now < (a.reaggroAt || 0)) return;
  if (now < (a.nextThinkAt || 0)) return;
  a.nextThinkAt = now + 110;
  let detect = ai.detect || 4.5;
  if (ai.detectNight && ctx.isNight) detect = ai.detectNight;
  if (dist <= detect) {
    const sees = dist <= 1.8 || faunaSight(state, a.tx, a.ty, px, py, a.species, ctx.townLayout);
    if (sees) beginFaunaChase(a, sp, ai, now, ctx, 'sight');
  }
}

function actPreyFauna(state, a, ai, now, ctx) {
  const px = ctx.px;
  const py = ctx.py;
  const dist = Math.hypot(a.tx - px, a.ty - py);
  if (a.aiState === 'flee') {
    if (a.hideUntil && now < a.hideUntil) return;
    if (now >= a.fleeUntil) return;
    if (now < a.nextMoveAt) return;
    a.nextMoveAt = now + (ai.stepMs || 500);
    const near = dist <= (ai.fleeRadius || 3.5) + 2;
    const threatX = near ? px : a.fleeFromX;
    const threatY = near ? py : a.fleeFromY;
    a.fleeIndex = (a.fleeIndex || 0) + 1;
    const zig = ai.flee === 'zigzag' && a.fleeIndex % 2 === 0;
    const d = pickFaunaStep(state, a, threatX, threatY, 'away', ctx.townLayout, zig);
    if (d) {
      stepFauna(a, d, now, 220);
      markFaunaMoved(ctx, 220);
    }
    return;
  }
  if (a.hideUntil && now < a.hideUntil) return;
  if (now < a.nextMoveAt) return;
  const nightRest = ctx.isNight ? 1.8 : 1;
  a.nextMoveAt = now + Math.round((1600 + Math.random() * 1800) * nightRest);
  const d = pickFaunaStep(state, a, 0, 0, 'random', ctx.townLayout, false);
  if (d) {
    stepFauna(a, d, now, 220);
    markFaunaMoved(ctx, 220);
  }
}

/** Efectos en el piso (avisos de hechizo, explosiones): mismo formato que usa main.js en state.groundFx. */
function pushGroundFx(state, fx) {
  if (!Array.isArray(state.groundFx)) return;
  state.groundFx.push(fx);
  if (state.groundFx.length > 48) state.groundFx.shift();
}

/**
 * Casillas que cubre el aliento de un dragón:
 *  - 'blast' (llamarada / bola de fuego): cuadrado de (2·radius+1)² centrado en tu casilla.
 *  - 'cone': abanico desde el dragón hacia donde estás (1, 3, 3, 5... casillas por fila).
 * Los muros cortan el aliento si hay un layout de pueblo/laberinto.
 */
function breathTiles(a, b, px, py, townLayout) {
  const out = [];
  const seen = new Set();
  const add = (tx, ty) => {
    const key = `${tx},${ty}`;
    if (seen.has(key)) return;
    if (tx === a.tx && ty === a.ty) return;
    if (townLayout) {
      const tt = townLayout.tiles.get(key);
      if (tt && !tt.walkable) return;
    }
    seen.add(key);
    out.push({ tx, ty });
  };
  if ((b.kind || 'blast') === 'cone') {
    const dx = Math.round(px) - a.tx;
    const dy = Math.round(py) - a.ty;
    let sx = 0;
    let sy = 0;
    if (Math.abs(dx) >= Math.abs(dy)) sx = dx >= 0 ? 1 : -1;
    else sy = dy >= 0 ? 1 : -1;
    const pxx = sy !== 0 ? 1 : 0;
    const pyy = sx !== 0 ? 1 : 0;
    const reach = b.reach || 3;
    for (let s = 1; s <= reach; s++) {
      const half = Math.floor(s / 2);
      for (let o = -half; o <= half; o++) add(a.tx + sx * s + pxx * o, a.ty + sy * s + pyy * o);
    }
  } else {
    const cx = Math.round(px);
    const cy = Math.round(py);
    const r = b.radius || 1;
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) add(cx + dx, cy + dy);
    }
  }
  return out;
}

function actChaseFauna(state, a, ai, sp, now, ctx, dist) {
  const px = ctx.px;
  const py = ctx.py;
  const seenRecently = now - (a.lastSeenAt || 0) <= 260;
  const tgtX = seenRecently ? px : (a.lastSeenTx ?? a.tx);
  const tgtY = seenRecently ? py : (a.lastSeenTy ?? a.ty);
  const dTgt = Math.hypot(a.tx - tgtX, a.ty - tgtY);

  // Dragón: mientras lanza su aliento queda clavado en el piso (el aviso ya está en el suelo).
  if (ai.breath && a.cast) return;

  // Chamán orco: cura al aliado más herido antes que nada.
  if (ai.healMs && now >= (a.nextHealAt || 0)) {
    const ally = findWoundedOrcAlly(a, ctx, ai);
    if (ally) {
      a.nextHealAt = now + ai.healMs;
      const healAmt = Math.round((ai.healAmt || 8) * (1 + 0.1 * ((a.lv || 1) - 1)));
      const heal = Math.min(healAmt, ally.maxHp - ally.hp);
      if (heal > 0) {
        ally.hp += heal;
        setFaunaAlert(ally, `+${heal} ❤️`, '#4ade80', 1300, now);
        setFaunaAlert(a, '✨ Cura', '#86efac', 900, now);
        ctx.res.events.push({ type: 'heal', species: a.species, id: a.id, log: `✨ ${faunaName(a)} cura a un aliado (+${heal} ❤️).` });
        markFaunaMoved(ctx, 200);
      }
    } else {
      a.nextHealAt = now + 1200;
    }
  }

  // Ataque cuerpo a cuerpo si está pegado.
  if (dist <= 1.55) {
    const dx = a.tx - px;
    const dy = a.ty - py;
    if (Math.abs(dx) >= Math.abs(dy)) a.dir = dx > 0 ? 'W' : 'E';
    else a.dir = dy > 0 ? 'N' : 'S';
    if (now >= (a.nextAttackAt || 0)) {
      a.nextAttackAt = now + (ai.attackMs || 1850);
      ctx.res.playerHitDamage += (a.atk ?? sp.atk);
      ctx.res.attackerName = faunaName(a);
      // Veneno del atacante (serpiente, araña, escorpión): main.js decide la tirada y lo aplica.
      ctx.res.attackerPoison = sp.poison || null;
      ctx.res.attackerSpecies = a.species;
      setFaunaAlert(a, '💢', '#f87171', 450, now);
      markFaunaMoved(ctx, 120);
    }
    return;
  }

  // Dragón: alterna vuelo y posado, ruge y lanza su aliento en ÁREA o CONO con aviso previo.
  // El daño se resuelve al terminar el casteo (paso 3 de updateFauna): si te movés del
  // área marcada en el piso, lo esquivás.
  if (ai.breath) {
    const b = ai.breath;
    if (ai.fly) {
      if (!a.flyToggleAt) a.flyToggleAt = now + 1600;
      if (now >= a.flyToggleAt) {
        a.flying = !a.flying;
        a.flyToggleAt = now + (a.flying ? 4200 : 2600);
        markFaunaMoved(ctx, 200);
      }
    }
    if (ai.roarEveryMs && now >= (a.nextRoarAt || 0)) {
      a.nextRoarAt = now + ai.roarEveryMs;
      setFaunaAlert(a, '🐲 ¡Ruge!', '#fbbf24', 1400, now);
      ctx.res.events.push({ type: 'roar', species: a.species, id: a.id, log: `🐲 ${faunaName(a)} ruge: el eco sacude la montaña.` });
      markFaunaMoved(ctx, 200);
    }
    if (seenRecently && dist >= 1.8 && dist <= (b.range || 4) && now >= (a.nextBreathAt || 0)) {
      const tiles = breathTiles(a, b, px, py, ctx.townLayout);
      if (tiles.length) {
        const endsAt = now + (b.castMs || 1200);
        a.flying = false;
        a.cast = {
          startedAt: now,
          endsAt,
          tiles,
          kind: b.kind || 'blast',
          name: b.name || 'llamarada',
          color: b.color || '#fb923c',
          dmg: Math.round((a.atk ?? sp.atk) * (b.dmgMul || 1))
        };
        for (const t of tiles) {
          pushGroundFx(state, {
            kind: 'telegraph', tx: t.tx, ty: t.ty, createdAt: now, expiresAt: endsAt,
            color: a.cast.color, jitter: (t.tx * 12.9898 + t.ty * 78.233) % 6.283
          });
        }
        setFaunaAlert(a, b.alert || '🔥 ¡Aliento de fuego!', a.cast.color, 1400, now);
        ctx.res.events.push({ type: 'breathCast', species: a.species, id: a.id, log: `🔥 ${faunaName(a)} aspira hondo: ¡${a.cast.name} en camino! Apartate de las casillas marcadas.` });
        markFaunaMoved(ctx, 150);
        return;
      }
    }
    // Con el aliento enfriándose, el dragón mantiene distancia (si te le pegás, muerde).
    // Así alterna vuelo, rugido y llamaradas en vez de quedarse pegado a mordiscos.
    if (seenRecently && dist < 2.4 && now >= a.nextMoveAt) {
      const kiteMs = a.enraged && ai.enrageChaseMs ? ai.enrageChaseMs : (ai.chaseMs || 620);
      a.nextMoveAt = now + kiteMs;
      const d = pickFaunaStep(state, a, px, py, 'away', ctx.townLayout, false);
      if (d) {
        stepFauna(a, d, now, Math.max(180, Math.round(kiteMs * 0.86)));
        markFaunaMoved(ctx, Math.max(180, Math.round(kiteMs * 0.86)));
        return;
      }
    }
  }

  // Chamán: mantiene distancia (se aleja si te acercás demasiado, se arrima si estás lejos).
  if (ai.keepDist) {
    if (now < a.nextMoveAt) return;
    if (seenRecently && dist < ai.keepDist - 0.4) {
      a.nextMoveAt = now + (ai.chaseMs || 900);
      const d = pickFaunaStep(state, a, px, py, 'away', ctx.townLayout, false);
      if (d) { stepFauna(a, d, now, 240); markFaunaMoved(ctx, 240); }
    } else if (!seenRecently || dist > ai.keepDist + 0.6) {
      a.nextMoveAt = now + (ai.chaseMs || 900);
      const d = pickFaunaStep(state, a, tgtX, tgtY, 'toward', ctx.townLayout, false);
      if (d) { stepFauna(a, d, now, 240); markFaunaMoved(ctx, 240); }
    }
    return;
  }

  // Velocidad según especie / terreno.
  let stepMs = ai.chaseMs || 760;
  if ((a.species === 'wolf' || a.species === 'wolf_black') && ctx.isNight && ai.chaseNightMs) stepMs = ai.chaseNightMs;
  if (a.species === 'gator') stepMs = isWaterAt(state, a.tx, a.ty) ? (ai.waterChaseMs || 520) : (ai.chaseMs || 1150);
  if (a.enraged && ai.enrageChaseMs) stepMs = ai.enrageChaseMs;
  if (a.flying) stepMs = Math.round(stepMs * 0.8);

  // Embestida recta (jabalí territorial, jefe orco): unos pasos seguidos y rápidos.
  if (ai.chargeSteps) {
    if (a.chargeUntil && now < a.chargeUntil) {
      stepMs = ai.chargeMs;
    } else if (a.chargeUntil) {
      a.chargeUntil = 0;
      a.nextChargeAt = now + (ai.chargeEveryMs || 3000);
    } else if (seenRecently && dTgt >= 1.8 && dTgt <= 6 && now >= (a.nextChargeAt || 0)) {
      a.chargeUntil = now + ai.chargeSteps * ai.chargeMs;
      stepMs = ai.chargeMs;
      setFaunaAlert(a, '💢 ¡Embiste!', '#f87171', 900, now);
    }
  }

  if (now < a.nextMoveAt) return;
  a.nextMoveAt = now + stepMs;
  const d = pickFaunaStep(state, a, tgtX, tgtY, 'toward', ctx.townLayout, false);
  if (!d) return;
  const animMs = Math.max(180, Math.round(stepMs * 0.86));
  stepFauna(a, d, now, animMs);
  markFaunaMoved(ctx, animMs);
}

function actRetreatFauna(state, a, ai, now, ctx) {
  if (isWaterAt(state, a.tx, a.ty)) {
    a.aiState = 'lurk';
    a.aggro = false;
    a.calmUntil = now + 8000;
    a.retreatTx = null;
    return;
  }
  if (a.retreatTx == null) {
    const w = findNearestWater(state.localOrigin, a.tx, a.ty, 12);
    if (!w) { a.aiState = 'return'; a.aggro = false; a.returnStartedAt = now; a.reaggroAt = now + 9000; a.nextMoveAt = 0; return; }
    a.retreatTx = w.tx;
    a.retreatTy = w.ty;
  }
  if (now < a.nextMoveAt) return;
  a.nextMoveAt = now + (ai.waterChaseMs || 520);
  const d = pickFaunaStep(state, a, a.retreatTx, a.retreatTy, 'toward', ctx.townLayout, false);
  if (!d) { a.retreatTx = null; a.nextMoveAt = now + 400; return; }
  stepFauna(a, d, now, 240);
  markFaunaMoved(ctx, 240);
  if (isWaterAt(state, a.tx, a.ty)) {
    a.aiState = 'lurk';
    a.calmUntil = now + 8000;
    a.retreatTx = null;
  }
}

function actReturnFauna(state, a, ai, now, ctx) {
  if (Math.hypot(a.tx - a.homeTx, a.ty - a.homeTy) <= 0.6) {
    a.aiState = 'idle';
    a.nextMoveAt = now + 1200 + Math.random() * 1500;
    return;
  }
  if (now < a.nextMoveAt) return;
  a.nextMoveAt = now + (ai.returnMs || 800);
  const d = pickFaunaStep(state, a, a.homeTx, a.homeTy, 'toward', ctx.townLayout, false);
  if (!d) return;
  stepFauna(a, d, now, 240);
  markFaunaMoved(ctx, 240);
}

function actFauna(state, a, now, ctx) {
  const sp = FAUNA_SPECIES[a.species];
  if (!sp) return;
  const ai = ensureFaunaAi(a, sp);
  // Enfurecimiento a baja vida (dragones, Rey Minotauro): más ataque y persecución más rápida.
  if (ai.enrageHp && !a.enraged && a.hp > 0 && a.hp <= a.maxHp * ai.enrageHp) {
    a.enraged = true;
    a.atk = Math.round((a.atk ?? sp.atk) * (ai.enrageAtkMul || 1.3));
    setFaunaAlert(a, ai.enrageAlert || '🔥 ¡Se enfurece!', '#f87171', 2000, now);
    ctx.res.events.push({ type: 'enrage', species: a.species, id: a.id, log: ai.enrageLog || `🔥 ${faunaName(a)} se enfurece.` });
    markFaunaMoved(ctx, 200);
  }
  if (ai.kind === 'prey') { actPreyFauna(state, a, ai, now, ctx); return; }
  const dist = Math.hypot(a.tx - ctx.px, a.ty - ctx.py);

  if (a.aiState === 'chase') { actChaseFauna(state, a, ai, sp, now, ctx, dist); return; }
  if (a.aiState === 'retreat') { actRetreatFauna(state, a, ai, now, ctx); return; }
  if (a.aiState === 'lurk') return;
  if (a.aiState === 'flee') {
    // Expulsión del casco urbano: busca la salida más cercana (o corre lejos del jugador si ya está afuera).
    if (now < a.nextMoveAt) return;
    a.nextMoveAt = now + 380;
    const lay = townLayoutAtTile(state.localOrigin, a.tx, a.ty);
    let d = null;
    if (lay) {
      d = townExitStep(state, a, lay, ctx.townLayout);
      if (!d) d = pickFaunaStep(state, a, a.tx, a.ty, 'random', ctx.townLayout, false);
    } else {
      d = pickFaunaStep(state, a, ctx.px, ctx.py, 'away', ctx.townLayout, false);
    }
    if (d) { stepFauna(a, d, now, 200); markFaunaMoved(ctx, 200); }
    if (!lay || now >= (a.fleeUntil || 0)) {
      a.homeTx = a.tx;
      a.homeTy = a.ty;
      calmFauna(a, now);
    }
    return;
  }
  if (a.aiState === 'return') { actReturnFauna(state, a, ai, now, ctx); return; }

  // En reposo: la fogata los ahuyenta; el resto deambula (o se queda en su puesto).
  if (ctx.inSafeTown) return;
  if (ctx.campActive && Math.hypot(a.tx - ctx.campfire.tx, a.ty - ctx.campfire.ty) <= 4.2) {
    if (now < a.nextMoveAt) return;
    a.nextMoveAt = now + 700;
    const d = pickFaunaStep(state, a, ctx.campfire.tx, ctx.campfire.ty, 'away', ctx.townLayout, false);
    if (d) { stepFauna(a, d, now, 240); markFaunaMoved(ctx, 240); }
    return;
  }
  // Orco explorador: patrulla alrededor de su avanzada (va y vuelve a casa si se aleja).
  if (ai.kind === 'patrol') {
    if (now < a.nextMoveAt) return;
    a.nextMoveAt = now + 900 + Math.floor(Math.random() * 1200);
    const dHome = Math.hypot(a.tx - a.homeTx, a.ty - a.homeTy);
    let d = null;
    if (dHome > (ai.patrolRadius || 4)) {
      d = pickFaunaStep(state, a, a.homeTx, a.homeTy, 'toward', ctx.townLayout, false);
    } else if (Math.random() < 0.35) {
      d = pickFaunaStep(state, a, a.homeTx, a.homeTy, 'toward', ctx.townLayout, false);
    } else {
      d = pickFaunaStep(state, a, 0, 0, 'random', ctx.townLayout, false);
    }
    if (d) { stepFauna(a, d, now, 220); markFaunaMoved(ctx, 220); }
    return;
  }
  if (ai.still) return;
  if (now < a.nextMoveAt) return;
  a.nextMoveAt = now + 1600 + Math.floor(Math.random() * 1800);
  let d = null;
  if (a.species === 'wolf' || a.species === 'wolf_black') {
    const prey = ctx.list.find(o => o !== a && o.hp > 0 && o.species === 'deer' && Math.hypot(o.tx - a.tx, o.ty - a.ty) <= 3.5);
    if (prey) d = pickFaunaStep(state, a, prey.tx, prey.ty, 'toward', ctx.townLayout, false);
  }
  if (!d) d = pickFaunaStep(state, a, 0, 0, 'random', ctx.townLayout, false);
  if (d) { stepFauna(a, d, now, 220); markFaunaMoved(ctx, 220); }
}

export function updateFauna(state, now, inSafeTown = false, townLayout = null, isNight = false) {
  const list = getVisibleFauna(state.localOrigin, state.player.x, state.player.y, townLayout);
  const res = { anyMoved: false, playerHitDamage: 0, attackerName: '', attackerPoison: null, attackerSpecies: null, animMs: 0, events: [], aoeHits: [] };
  const ctx = {
    res,
    px: state.player.x,
    py: state.player.y,
    list,
    townLayout,
    inSafeTown,
    isNight,
    campActive: Boolean(state.campfire && now < state.campfire.expiresAt),
    campfire: state.campfire || null
  };
  // 0) Veneno sobre criaturas (Toxina de escorpión): el daño por ticks corre antes de que piensen o actúen.
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.hp <= 0 || !a.poison) continue;
    const pv = tickCreaturePoison(a, now);
    if (!pv) continue;
    if (pv.type === 'expired') {
      setFaunaAlert(a, '💧', '#a3e635', 450, now);
      res.anyMoved = true;
      continue;
    }
    if (pv.type === 'tick') {
      const out = damageAnimal(a, pv.dmg, state.player?.level ?? null);
      setFaunaAlert(a, `-${pv.dmg} 🧪`, '#4ade80', 700, now);
      res.anyMoved = true;
      if (res.animMs < 200) res.animMs = 200;
      res.events.push({ type: out.killed ? 'poisonKill' : 'poisonTick', dmg: pv.dmg, animalId: a.id, res: out });
    }
  }
  // 1) Decisiones: quién te ve, quién te recuerda, quién se repliega o huye.
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.hp > 0) thinkFauna(state, a, now, ctx);
  }
  // 2) Acciones: atacar, perseguir, volver a casa o deambular.
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.hp > 0) actFauna(state, a, now, ctx);
  }
  // 3) Hechizos de área (aliento de los dragones): al vencer el aviso del piso estalla el área.
  //    Solo daña si el jugador sigue en una de las casillas marcadas: se puede esquivar.
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.hp <= 0 || !a.cast) continue;
    if (now < a.cast.endsAt) continue;
    const cast = a.cast;
    a.cast = null;
    const ai = a.aiCfg || {};
    const b = ai.breath || {};
    a.nextBreathAt = now + (b.cooldownMs || 4800);
    a.lastBreathAt = now;
    for (const t of cast.tiles) {
      pushGroundFx(state, {
        kind: 'blast', tx: t.tx, ty: t.ty, createdAt: now, expiresAt: now + 520,
        color: cast.color, jitter: (t.tx * 12.9898 + t.ty * 78.233) % 6.283
      });
    }
    const ptx = Math.round(state.player.x);
    const pty = Math.round(state.player.y);
    const hit = cast.tiles.some(t => t.tx === ptx && t.ty === pty);
    if (hit) {
      const dmg = Math.round((a.atk ?? FAUNA_SPECIES[a.species]?.atk ?? 0) * (b.dmgMul || 1));
      res.aoeHits.push({ dmg, name: faunaName(a), species: a.species, id: a.id, kind: cast.kind, color: cast.color, spell: cast.name });
    }
    setFaunaAlert(a, '💥', '#f87171', 700, now);
    res.anyMoved = true;
    if (res.animMs < 220) res.animMs = 220;
    res.events.push({
      type: 'breath', species: a.species, id: a.id, hit,
      log: hit
        ? `🔥 ${faunaName(a)} te alcanzó con su ${cast.name}.`
        : `🔥 ${faunaName(a)} lanzó su ${cast.name}, pero lograste esquivarlo.`
    });
  }
  return res;
}
