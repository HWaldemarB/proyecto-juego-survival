/**
 * Sistema de inventario, recolección con límites por nodo, crafteo básico y comercio con NPCs.
 */
import { isNodeCompatibleWithTile } from './worldState.js';
import { ensurePlayerSkills, grantTradeXp } from './player.js';
import { curePoison, getActivePoison, getActiveWeaponPoison, applyWeaponPoison, WEAPON_VENOM } from './poison.js';
import { FISHING_RARITIES, getFishingRodId, getFishingWaterType, isFishingRodId, rollFishing } from './fishing.js';
/** Bono por fabricar en tu propia estación de la isla (forja, telar, curtiembre): 5 % de 1 material extra. */
export const CRAFT_STATION_BONUS = 0.05;
export const ITEMS = {
  ramita: { id: 'ramita', name: 'Ramita', icon: '🌿', category: 'material', weight: 1, sellPrice: 1 },
  piedra: { id: 'piedra', name: 'Piedra', icon: '🪨', category: 'material', weight: 4, sellPrice: 2 },
  bayas: { id: 'bayas', name: 'Bayas Silvestres', icon: '🫐', category: 'consumable', weight: 1, healHp: 15, feedHunger: 18, sellPrice: 3 },
  hongo: { id: 'hongo', name: 'Hongo Comestible', icon: '🍄', category: 'material', weight: 1, sellPrice: 4 },
  junco: { id: 'junco', name: 'Juncos', icon: '🌾', category: 'material', weight: 1, sellPrice: 3 },
  madera: { id: 'madera', name: 'Madera', icon: '🪵', category: 'material', weight: 5, sellPrice: 4 },
  hacha_piedra: { id: 'hacha_piedra', name: 'Hacha de Piedra', icon: '🪓', category: 'tool', weight: 10, sellPrice: 8 },
  pico_piedra: { id: 'pico_piedra', name: 'Pico de Piedra', icon: '⛏️', category: 'tool', weight: 10, sellPrice: 8 },
  cana_pescar: { id: 'cana_pescar', name: 'Caña de Pescar', icon: '🎣', category: 'tool', weight: 4, sellPrice: 6 },
  pescado_crudo: { id: 'pescado_crudo', name: 'Pescado Crudo', icon: '🐟', category: 'consumable', weight: 2, healHp: 18, feedHunger: 20, sellPrice: 4 },
  pescado_asado: { id: 'pescado_asado', name: 'Pescado Asado', icon: '🐟', category: 'consumable', weight: 2, healHp: 42, feedHunger: 45, sellPrice: 7 },
  espada_hierro: { id: 'espada_hierro', name: 'Espada de Hierro', icon: '⚔️', category: 'weapon', weight: 20, weaponType: 'sword', attackBonus: 7, desc: 'Espada equilibrada de acero forjado.', sellPrice: 12 },
  pocion_vida: { id: 'pocion_vida', name: 'Poción de Vida', icon: '🧪', category: 'consumable', weight: 1, healHp: 40, sellPrice: 5 },
  pan: { id: 'pan', name: 'Pan de Trigo', icon: '🍞', category: 'consumable', weight: 1, healHp: 25, feedHunger: 35, sellPrice: 2 },
  estofado: { id: 'estofado', name: 'Estofado de Puerto', icon: '🍲', category: 'consumable', weight: 2, healHp: 60, feedHunger: 55, sellPrice: 6 },
  carne: { id: 'carne', name: 'Carne Cruda', icon: '🥩', category: 'consumable', weight: 2, healHp: 20, feedHunger: 20, sellPrice: 4 },
  piel_lobo: { id: 'piel_lobo', name: 'Piel de Lobo', icon: '🐺', category: 'material', weight: 3, sellPrice: 8 },
  colmillo: { id: 'colmillo', name: 'Colmillo', icon: '🦷', category: 'material', weight: 1, sellPrice: 6 },
  pluma: { id: 'pluma', name: 'Pluma / Escama', icon: '🪶', category: 'material', weight: 1, sellPrice: 5 },
  escudo_madera: { id: 'escudo_madera', name: 'Escudo de Madera', icon: '🛡️', category: 'armor', weight: 15, equipSlot: 'shield', defense: 1, desc: 'Escudo básico de roble (+1 🛡️).', sellPrice: 10 },
  chaleco_lobo: { id: 'chaleco_lobo', name: 'Chaleco de Lobo', icon: '🧥', category: 'armor', weight: 12, equipSlot: 'body', defense: 2, desc: 'Armadura de pieles contra el frío (+2 🛡️).', sellPrice: 16 },
  pico_hierro: { id: 'pico_hierro', name: 'Pico de Hierro', icon: '⛏️', category: 'tool', weight: 14, desc: 'Herramienta avanzada para minería de altura.', sellPrice: 14 },
  casco_enano: { id: 'casco_enano', name: 'Casco Enano', icon: '🪖', category: 'armor', weight: 12, equipSlot: 'head', defense: 3, desc: 'Yelmo forjado en montaña (+3 🛡️).', sellPrice: 22 },
  hacha_orca: { id: 'hacha_orca', name: 'Hacha de Guerra Orca', icon: '🪓', category: 'weapon', weight: 22, weaponType: 'axe', attackBonus: 10, desc: 'Hacha pesada de dos filos con gran impacto.', sellPrice: 24 },
  cerveza_enana: { id: 'cerveza_enana', name: 'Cerveza Enana', icon: '🍺', category: 'consumable', weight: 2, healHp: 35, feedHunger: 25, restoreMana: 8, sellPrice: 6 },
  carne_asada: { id: 'carne_asada', name: 'Carne Asada', icon: '🍖', category: 'consumable', weight: 2, healHp: 50, feedHunger: 50, sellPrice: 8 },
  arco_elfico: { id: 'arco_elfico', name: 'Arco Élfico', icon: '🏹', category: 'weapon', weight: 10, weaponType: 'archery', attackBonus: 10, usesAmmo: 'flecha', desc: 'Arco largo de madera viva (usa 🏹 Flechas, 5.2 pasos).', sellPrice: 20 },
  maza_madera: { id: 'maza_madera', name: 'Garrote de Roble', icon: '🏏', category: 'weapon', weight: 8, weaponType: 'mace', attackBonus: 4, desc: 'Maza inicial de madera maciza.', sellPrice: 6 },
  maza_hierro: { id: 'maza_hierro', name: 'Maza de Hierro', icon: '🔨', category: 'weapon', weight: 18, weaponType: 'mace', attackBonus: 8, desc: 'Maza pesada ideal para golpes demoledores.', sellPrice: 16 },
  hacha_mano: { id: 'hacha_mano', name: 'Hacha de Mano', icon: '🪓', category: 'weapon', weight: 8, weaponType: 'axe', attackBonus: 5, desc: 'Hacha ligera de combate cuerpo a cuerpo.', sellPrice: 7 },
  arco_corto: { id: 'arco_corto', name: 'Arco Corto', icon: '🏹', category: 'weapon', weight: 7, weaponType: 'archery', attackBonus: 5, usesAmmo: 'flecha', desc: 'Arco ligero a distancia (usa 🏹 Flechas, 4.4 pasos).', sellPrice: 9 },
  vara_savia: { id: 'vara_savia', name: 'Vara de Savia', icon: '🌿', category: 'weapon', weight: 8, weaponType: 'nature', attackBonus: 3, innateSkill: 'curacion', basicSpellName: 'Látigo de Espinas', desc: 'Vara de Druida: ataque básico Látigo de Espinas (2✨) a distancia. Aprendé 💚 Curación y otros hechizos de support.', sellPrice: 12 },
  baculo_elemental: { id: 'baculo_elemental', name: 'Báculo Elemental', icon: '🔮', category: 'weapon', weight: 9, weaponType: 'arcane', attackBonus: 3, innateSkill: 'bola_fuego', basicSpellName: 'Proyectil Arcano', desc: 'Báculo de Mago: ataque básico Proyectil Arcano (2✨) a distancia. Aprendé ⚡ Chispa Arcana y 🔥 Bola de Fuego como hechizos.', sellPrice: 14 },
  baculo_igneo: { id: 'baculo_igneo', name: 'Báculo de Brasas', icon: '🔥', category: 'weapon', weight: 12, weaponType: 'arcane', attackBonus: 6, innateSkill: 'bola_fuego', basicSpellName: 'Brasa Ígnea', desc: 'Báculo encantado: ataque básico Brasa Ígnea (2✨) a distancia. Aprendé 🔥 Bola de Fuego y otros hechizos de mago.', sellPrice: 28 },
  /* ---------- Escalones de armas por nivel: Puerto Alba (Nv.1-5), Lórien (Nv.6-10) y Forja Alta (Nv.11-15) ---------- */
  hoja_corta: { id: 'hoja_corta', name: 'Hoja Corta', icon: '🗡️', category: 'weapon', weight: 12, weaponType: 'sword', attackBonus: 4, desc: 'Espada corta y liviana, forjada por Garen para empezar (+4 ⚔️, pesa 12 ⚖️).', sellPrice: 8 },
  hacha_hierro: { id: 'hacha_hierro', name: 'Hacha de Hierro', icon: '🪓', category: 'weapon', weight: 16, weaponType: 'axe', attackBonus: 7, desc: 'Hacha de hierro de filo ancho y mango de madera (+7 🪓, pesa 16 ⚖️).', sellPrice: 13 },
  vara_lianas: { id: 'vara_lianas', name: 'Vara de Lianas', icon: '🌿', category: 'weapon', weight: 8, weaponType: 'nature', attackBonus: 7, innateSkill: 'curacion', basicSpellName: 'Látigo de Espinas', desc: 'Vara de Druida trenzada con lianas del bosque: ataque básico Látigo de Espinas (2✨) a distancia. Aprendé 💚 Curación y otros hechizos de support.', sellPrice: 19 },
  baculo_plata: { id: 'baculo_plata', name: 'Báculo de Hoja de Plata', icon: '🔮', category: 'weapon', weight: 10, weaponType: 'arcane', attackBonus: 7, innateSkill: 'bola_fuego', basicSpellName: 'Proyectil Arcano', desc: 'Báculo de Mago con una hoja de plata en la punta: ataque básico Proyectil Arcano (2✨) a distancia. Aprendé ⚡ Chispa Arcana y 🔥 Bola de Fuego como hechizos.', sellPrice: 21 },
  vara_musgo: { id: 'vara_musgo', name: 'Vara de Musgo', icon: '🌿', category: 'weapon', weight: 9, weaponType: 'nature', attackBonus: 10, innateSkill: 'curacion', basicSpellName: 'Látigo de Espinas', desc: 'Vara de Druida cubierta de musgo del bosque antiguo: ataque básico Látigo de Espinas (2✨) a distancia. Aprendé 💚 Curación y otros hechizos de support.', sellPrice: 26 },
  espada_acero_enano: { id: 'espada_acero_enano', name: 'Espada de Acero Enano', icon: '⚔️', category: 'weapon', weight: 22, weaponType: 'sword', attackBonus: 10, desc: 'Espada de acero enano: hoja maciza, guarda de cuero y contrapeso de forja (+10 ⚔️, pesa 22 ⚖️).', sellPrice: 92 },
  baculo_runico: { id: 'baculo_runico', name: 'Báculo Rúnico', icon: '🔮', category: 'weapon', weight: 10, weaponType: 'arcane', attackBonus: 10, innateSkill: 'bola_fuego', basicSpellName: 'Proyectil Arcano', desc: 'Báculo de Mago con runas enanas grabadas en el asta: ataque básico Proyectil Arcano (2✨) a distancia. Aprendé ⚡ Chispa Arcana y 🔥 Bola de Fuego como hechizos.', sellPrice: 90 },
  ballesta_enana: { id: 'ballesta_enana', name: 'Ballesta Enana', icon: '🏹', category: 'weapon', weight: 12, weaponType: 'archery', attackBonus: 11, usesAmmo: 'flecha', desc: 'Ballesta de acero enano, certera y pesada (usa 🏹 Flechas, 5.2 pasos, pesa 12 ⚖️).', sellPrice: 100 },
  capa_elfica: { id: 'capa_elfica', name: 'Capa Élfica', icon: '🧝', category: 'armor', weight: 6, equipSlot: 'body', defense: 3, desc: 'Armadura/capa élfica ligera contra el frío (+3 🛡️).', sellPrice: 24 },
  flecha: { id: 'flecha', name: 'Flecha', icon: '🏹', category: 'material', weight: 1, desc: 'Munición para Arco Corto, Arco Élfico y Ballesta Enana.', sellPrice: 1 },
  casco_cuero: { id: 'casco_cuero', name: 'Capucha de Cuero', icon: '🧢', category: 'armor', weight: 6, equipSlot: 'head', defense: 1, desc: 'Protección básica para la cabeza (+1 🛡️).', sellPrice: 7 },
  tunica_viajero: { id: 'tunica_viajero', name: 'Túnica de Viajero', icon: '👕', category: 'armor', weight: 8, equipSlot: 'body', defense: 1, desc: 'Armadura ligera inicial (+1 🛡️).', sellPrice: 7 },
  pantalon_tela: { id: 'pantalon_tela', name: 'Pantalón Reforzado', icon: '👖', category: 'armor', weight: 6, equipSlot: 'legs', defense: 1, desc: 'Pantalón básico de explorador (+1 🛡️).', sellPrice: 7 },
  grebas_lobo: { id: 'grebas_lobo', name: 'Grebas de Lobo', icon: '🦺', category: 'armor', weight: 10, equipSlot: 'legs', defense: 2, desc: 'Pantalón de piel y hierro (+2 🛡️).', sellPrice: 15 },
  botas_cuero: { id: 'botas_cuero', name: 'Botas de Cuero', icon: '🥾', category: 'armor', weight: 5, equipSlot: 'boots', defense: 1, desc: 'Botas resistentes de marcha (+1 🛡️).', sellPrice: 8 },
  escudo_hierro: { id: 'escudo_hierro', name: 'Escudo de Hierro', icon: '🛡️', category: 'armor', weight: 30, equipSlot: 'shield', defense: 3, desc: 'Escudo pesado forjado (+3 🛡️).', sellPrice: 18 },
  nectar_elfico: { id: 'nectar_elfico', name: 'Néctar Élfico', icon: '🍯', category: 'consumable', weight: 1, healHp: 45, feedHunger: 35, restoreMana: 22, sellPrice: 7 },
  mineral_hierro: { id: 'mineral_hierro', name: 'Mineral de Hierro', icon: '🪨', category: 'resource', weight: 5, sellPrice: 6 },
  hierro_enano: { id: 'hierro_enano', name: 'Hierro Enano', icon: '⛓️', category: 'resource', weight: 4, sellPrice: 10 },
  especias_qadim: { id: 'especias_qadim', name: 'Especias de Qadim', icon: '🌶️', category: 'resource', weight: 1, sellPrice: 9 },
  perla_coral: { id: 'perla_coral', name: 'Perla del Coral', icon: '🐚', category: 'resource', weight: 1, sellPrice: 12 },
  tonico_colmillo: { id: 'tonico_colmillo', name: 'Tónico de Colmillo', icon: '🧬', category: 'consumable', weight: 1, healHp: 55, feedHunger: 20, restoreMana: 14, sellPrice: 8 },
  equipo_escalada: { id: 'equipo_escalada', name: 'Cuerda y Crampones', icon: '🧗', category: 'tool', weight: 8, sellPrice: 18 },
  balsa_madera: { id: 'balsa_madera', name: 'Balsa Portátil', icon: '🛶', category: 'tool', weight: 20, sellPrice: 15 },
  algodon: { id: 'algodon', name: 'Algodón', icon: '☁️', category: 'material', weight: 1, desc: 'Cápsulas blancas de algodón. Se hilan en el oficio Textil.', sellPrice: 2 },
  lino: { id: 'lino', name: 'Lino', icon: '🌾', category: 'material', weight: 1, desc: 'Tallos de lino con flor azul. Se hilan en el oficio Textil.', sellPrice: 2 },
  semilla_algodon: { id: 'semilla_algodon', name: 'Semilla de Algodón', icon: '🌱', category: 'material', weight: 1, desc: 'Semilla para plantar algodón en tu isla (🔨 → 🌱 Plantar). Madura en 2 días de juego.', sellPrice: 3 },
  semilla_lino: { id: 'semilla_lino', name: 'Semilla de Lino', icon: '🌱', category: 'material', weight: 1, desc: 'Semilla para plantar lino en tu isla (🔨 → 🌱 Plantar). Madura en 2 días de juego.', sellPrice: 3 },
  semilla_bayas: { id: 'semilla_bayas', name: 'Semilla de Bayas', icon: '🌱', category: 'material', weight: 1, desc: 'Semilla de arbusto de bayas para tu huerto. Madura en 2 días y rebrota después de cada cosecha.', sellPrice: 2 },
  semilla_junco: { id: 'semilla_junco', name: 'Semilla de Junco', icon: '🌱', category: 'material', weight: 1, desc: 'Semilla para plantar juncos en tu isla. Madura en 1,5 días de juego.', sellPrice: 2 },
  retono_arbol: { id: 'retono_arbol', name: 'Retoño de Árbol', icon: '🌳', category: 'material', weight: 3, desc: 'Retoño para plantar un árbol en tu isla (🔨 → 🌱 Plantar). Tarda 5 días y da madera.', sellPrice: 6 },
  fibra_algodon: { id: 'fibra_algodon', name: 'Fibra de Algodón', icon: '🧶', category: 'material', weight: 1, desc: 'Hilado de algodón, listo para tejer.', sellPrice: 5 },
  fibra_lino: { id: 'fibra_lino', name: 'Fibra de Lino', icon: '🧶', category: 'material', weight: 1, desc: 'Hilado de lino, fresco y resistente.', sellPrice: 5 },
  tela_algodon: { id: 'tela_algodon', name: 'Tela de Algodón', icon: '🧵', category: 'material', weight: 1, desc: 'Tela suave para forros y refuerzos ligeros.', sellPrice: 12 },
  tela_lino: { id: 'tela_lino', name: 'Tela de Lino', icon: '🧵', category: 'material', weight: 1, desc: 'Tela fresca y liviana, base de las vestiduras de mago.', sellPrice: 12 },
  tunica_lino: { id: 'tunica_lino', name: 'Túnica de Lino', icon: '👘', category: 'armor', weight: 5, equipSlot: 'body', defense: 2, spellPower: 1, desc: 'Vestidura liviana de mago (+2 🛡️, +1 ✨ poder mágico).', sellPrice: 34 },
  capucha_lino: { id: 'capucha_lino', name: 'Capucha de Lino', icon: '👒', category: 'armor', weight: 3, equipSlot: 'head', defense: 1, spellPower: 1, desc: 'Capucha que canaliza el maná (+1 🛡️, +1 ✨ poder mágico).', sellPrice: 20 },
  pantalon_lino: { id: 'pantalon_lino', name: 'Pantalón de Lino', icon: '👖', category: 'armor', weight: 4, equipSlot: 'legs', defense: 2, desc: 'Pantalón liviano y resistente (+2 🛡️).', sellPrice: 24 },
  botas_lino: { id: 'botas_lino', name: 'Botas de Lino', icon: '🥾', category: 'armor', weight: 3, equipSlot: 'boots', defense: 1, desc: 'Botas tejidas y reforzadas (+1 🛡️).', sellPrice: 16 },
  /* ---------- Oficio Curtiembre: pieles, corteza, cuero y armadura mediana de arquero ---------- */
  piel_jabali: { id: 'piel_jabali', name: 'Piel de Jabalí', icon: '🐗', category: 'material', weight: 4, desc: 'Piel áspera y gruesa de jabalí, base de cuero resistente.', sellPrice: 6 },
  piel_yacare: { id: 'piel_yacare', name: 'Piel de Yacaré', icon: '🐊', category: 'material', weight: 5, desc: 'Cuero escamado de yacaré: una sola piel rinde doble al curtirse.', sellPrice: 10 },
  corteza_tanino: { id: 'corteza_tanino', name: 'Corteza de Tanino', icon: '🍂', category: 'material', weight: 1, desc: 'Corteza rica en tanino que se desprende al talar árboles; sirve para curtir pieles.', sellPrice: 3 },
  cuero_curtido: { id: 'cuero_curtido', name: 'Cuero Curtido', icon: '🟤', category: 'material', weight: 2, desc: 'Piel curtida con corteza de tanino, suave y resistente.', sellPrice: 10 },
  cuero_endurecido: { id: 'cuero_endurecido', name: 'Cuero Endurecido', icon: '🟫', category: 'material', weight: 3, desc: 'Cuero curtido y prensado con tanino: base de la armadura mediana.', sellPrice: 22 },
  coleto_cuero: { id: 'coleto_cuero', name: 'Coleto de Cuero', icon: '🧥', category: 'armor', weight: 14, equipSlot: 'body', defense: 4, rangedPower: 1, desc: 'Armadura mediana de arquero: cuero endurecido sobre el pecho (+4 🛡️, +1 🏹 arquería).', sellPrice: 44 },
  capucha_cuero_ref: { id: 'capucha_cuero_ref', name: 'Capucha de Cuero Reforzada', icon: '🧢', category: 'armor', weight: 6, equipSlot: 'head', defense: 2, rangedPower: 1, desc: 'Capucha de cuero doble que afirma la puntería (+2 🛡️, +1 🏹 arquería).', sellPrice: 26 },
  grebas_cuero: { id: 'grebas_cuero', name: 'Grebas de Cuero', icon: '👢', category: 'armor', weight: 10, equipSlot: 'legs', defense: 3, desc: 'Grebas de cuero endurecido para moverse por el bosque (+3 🛡️).', sellPrice: 28 },
  botas_cuero_ref: { id: 'botas_cuero_ref', name: 'Botas de Cuero Reforzadas', icon: '🥾', category: 'armor', weight: 6, equipSlot: 'boots', defense: 2, desc: 'Botas de cuero doble, firmes y silenciosas (+2 🛡️).', sellPrice: 20 },
  /* ---------- Escalón Nv.11–15 (Lórien): Set de Seda de Araña (tela, mago) y Set de Cuero de Oso (cuero, arquero) ---------- */
  tunica_seda: { id: 'tunica_seda', name: 'Túnica de Seda de Araña', icon: '👘', category: 'armor', weight: 5, equipSlot: 'body', defense: 4, spellPower: 2, desc: 'Vestidura tejida con seda de araña: liviana y encantada (+4 🛡️, +2 ✨ poder mágico).', sellPrice: 52 },
  capucha_seda: { id: 'capucha_seda', name: 'Capucha de Seda de Araña', icon: '👒', category: 'armor', weight: 3, equipSlot: 'head', defense: 2, spellPower: 2, desc: 'Capucha de seda de araña que canaliza el maná (+2 🛡️, +2 ✨ poder mágico).', sellPrice: 30 },
  pantalon_seda: { id: 'pantalon_seda', name: 'Pantalón de Seda de Araña', icon: '👖', category: 'armor', weight: 4, equipSlot: 'legs', defense: 3, desc: 'Pantalón de seda de araña, liviano y resistente (+3 🛡️).', sellPrice: 36 },
  botas_seda: { id: 'botas_seda', name: 'Botas de Seda de Araña', icon: '🥾', category: 'armor', weight: 3, equipSlot: 'boots', defense: 2, desc: 'Botas de seda de araña, tejidas y firmes (+2 🛡️).', sellPrice: 26 },
  coleto_oso: { id: 'coleto_oso', name: 'Coleto de Cuero de Oso', icon: '🧥', category: 'armor', weight: 18, equipSlot: 'body', defense: 6, rangedPower: 1, desc: 'Armadura de arquero de piel de oso: más pesada que el cuero reforzado y mucho más dura (+6 🛡️, +1 🏹 arquería).', sellPrice: 66 },
  capucha_oso: { id: 'capucha_oso', name: 'Capucha de Cuero de Oso', icon: '🧢', category: 'armor', weight: 8, equipSlot: 'head', defense: 3, rangedPower: 1, desc: 'Capucha de piel de oso con orejas: abriga y afirma la puntería (+3 🛡️, +1 🏹 arquería).', sellPrice: 38 },
  grebas_oso: { id: 'grebas_oso', name: 'Grebas de Cuero de Oso', icon: '👢', category: 'armor', weight: 13, equipSlot: 'legs', defense: 4, desc: 'Grebas de piel de oso, abrigadas y duras para el monte (+4 🛡️).', sellPrice: 40 },
  botas_oso: { id: 'botas_oso', name: 'Botas de Cuero de Oso', icon: '🥾', category: 'armor', weight: 8, equipSlot: 'boots', defense: 3, desc: 'Botas de piel de oso, firmes y silenciosas (+3 🛡️).', sellPrice: 32 },
  /* ---------- Oficio Herrería: fundición de hierro y acero enano, armadura pesada de placas del tanque y armas pesadas de acero enano ---------- */
  lingote_hierro: { id: 'lingote_hierro', name: 'Lingote de Hierro', icon: '🔩', category: 'material', weight: 5, desc: 'Mineral de hierro fundido en la fragua. Base de la armadura de placas.', sellPrice: 14 },
  acero_enano: { id: 'acero_enano', name: 'Acero Enano', icon: '⚙️', category: 'material', weight: 5, desc: 'Hierro enano fundido junto a un lingote de hierro: duro, oscuro y con brillo de forja.', sellPrice: 34 },
  coraza_placas: { id: 'coraza_placas', name: 'Coraza de Placas', icon: '🦺', category: 'armor', equipSlot: 'body', defense: 7, weight: 50, armorSlow: 5, desc: 'Armadura pesada de tanque: placas de acero enano sobre acolchado de tela de algodón y correas de cuero curtido (+7 🛡️, pesa 50 ⚖️).', sellPrice: 88 },
  yelmo_placas: { id: 'yelmo_placas', name: 'Yelmo de Placas', icon: '⛑️', category: 'armor', equipSlot: 'head', defense: 4, weight: 20, armorSlow: 2, desc: 'Yelmo de acero enano con forro de tela y correa de cuero (+4 🛡️, pesa 20 ⚖️).', sellPrice: 52 },
  grebas_placas: { id: 'grebas_placas', name: 'Grebas de Placas', icon: '🦿', category: 'armor', equipSlot: 'legs', defense: 3, weight: 30, armorSlow: 3, desc: 'Grebas articuladas de acero enano con correas de cuero curtido y forro de tela (+3 🛡️, pesan 30 ⚖️).', sellPrice: 58 },
  escudo_placas: { id: 'escudo_placas', name: 'Escudo de Placas', icon: '🛡️', category: 'armor', equipSlot: 'shield', defense: 3, weight: 50, armorSlow: 5, desc: 'Escudo de placas de acero enano con refuerzo de cuero curtido y acolchado de tela (+3 🛡️, pesa 50 ⚖️).', sellPrice: 50 },
  botas_placas: { id: 'botas_placas', name: 'Botas de Placas', icon: '🥾', category: 'armor', equipSlot: 'boots', defense: 3, weight: 22, armorSlow: 3, desc: 'Botas de placas de acero enano con puntera reforzada, correas de cuero curtido y forro de tela (+3 🛡️, pesan 22 ⚖️).', sellPrice: 46 },
  /* ---------- Placas de Guerra Orcas (botín de los orcos de Krag-Mor, Nv.16–22): no se fabrican ni se venden en mostrador ---------- */
  coraza_orca: { id: 'coraza_orca', name: 'Coraza de Guerra Orca', icon: '🦺', category: 'armor', equipSlot: 'body', defense: 9, weight: 56, armorSlow: 6, desc: 'Botín de Krag-Mor: coraza de placas de hierro negro, remachada a mano y pintada de rojo de guerra (+9 🛡️, pesa 56 ⚖️, frena el paso).', sellPrice: 96 },
  yelmo_orca: { id: 'yelmo_orca', name: 'Yelmo de Guerra Orco', icon: '⛑️', category: 'armor', equipSlot: 'head', defense: 5, weight: 24, armorSlow: 3, desc: 'Yelmo orco de hierro negro con cresta roja y colmillos de hueso (+5 🛡️, pesa 24 ⚖️, frena el paso).', sellPrice: 58 },
  grebas_orca: { id: 'grebas_orca', name: 'Grebas de Guerra Orcas', icon: '🦿', category: 'armor', equipSlot: 'legs', defense: 5, weight: 34, armorSlow: 3, desc: 'Grebas de placas negras con rodilleras rojas, arrancadas a los orcos de Krag-Mor (+5 🛡️, pesan 34 ⚖️, frenan el paso).', sellPrice: 64 },
  botas_orca: { id: 'botas_orca', name: 'Botas de Guerra Orcas', icon: '🥾', category: 'armor', equipSlot: 'boots', defense: 4, weight: 26, armorSlow: 3, desc: 'Botas de placas orcas con caña roja y puntera de pinchos (+4 🛡️, pesan 26 ⚖️, frenan el paso).', sellPrice: 50 },
  escudo_orca: { id: 'escudo_orca', name: 'Escudo de Guerra Orco', icon: '🛡️', category: 'armor', equipSlot: 'shield', defense: 5, weight: 56, armorSlow: 5, desc: 'Escudo redondo de hierro negro con borde rojo y calavera de colmillos, blasón de Grommash (+5 🛡️, pesa 56 ⚖️, frena el paso).', sellPrice: 58 },
  /* ---------- Equipo de Escama de Dragón (Nv.25+, endgame): placas de tanque (Brokk), manto de mago (Sylva) y cuero de arquero (Faelar) ---------- */
  coraza_escama: { id: 'coraza_escama', name: 'Coraza de Escama de Dragón', icon: '🦺', category: 'armor', equipSlot: 'body', defense: 11, weight: 58, armorSlow: 6, desc: 'Coraza forjada por Brokk con escamas de dragón sobre acero enano oscuro: peto de escamas rojizas, cinturón dorado y gema de brasa (+11 🛡️, pesa 58 ⚖️, frena el paso).', sellPrice: 120 },
  yelmo_escama: { id: 'yelmo_escama', name: 'Yelmo de Escama de Dragón', icon: '⛑️', category: 'armor', equipSlot: 'head', defense: 6, weight: 24, armorSlow: 3, desc: 'Yelmo de acero oscuro con cresta de escamas de dragón y visor encendido (+6 🛡️, pesa 24 ⚖️, frena el paso).', sellPrice: 72 },
  grebas_escama: { id: 'grebas_escama', name: 'Grebas de Escama de Dragón', icon: '🦿', category: 'armor', equipSlot: 'legs', defense: 6, weight: 34, armorSlow: 3, desc: 'Grebas de acero oscuro con rodilleras de escamas de dragón (+6 🛡️, pesan 34 ⚖️, frenan el paso).', sellPrice: 80 },
  botas_escama: { id: 'botas_escama', name: 'Botas de Escama de Dragón', icon: '🥾', category: 'armor', equipSlot: 'boots', defense: 5, weight: 26, armorSlow: 3, desc: 'Botas de placas oscuras con caña de escamas de dragón (+5 🛡️, pesan 26 ⚖️, frenan el paso).', sellPrice: 62 },
  escudo_escama: { id: 'escudo_escama', name: 'Escudo de Escama de Dragón', icon: '🛡️', category: 'armor', equipSlot: 'shield', defense: 6, weight: 58, armorSlow: 5, desc: 'Escudo de escamas de dragón con borde de acero oscuro y umbo dorado (+6 🛡️, pesa 58 ⚖️, frena el paso).', sellPrice: 74 },
  tunica_escama: { id: 'tunica_escama', name: 'Manto de Escama de Dragón', icon: '👘', category: 'armor', weight: 6, equipSlot: 'body', defense: 7, spellPower: 3, desc: 'Manto granate con capelina de escamas de dragón y faja dorada: liviano y encendido de magia (+7 🛡️, +3 ✨ poder mágico).', sellPrice: 96 },
  capucha_escama: { id: 'capucha_escama', name: 'Capucha de Escama de Dragón', icon: '👒', category: 'armor', weight: 4, equipSlot: 'head', defense: 4, spellPower: 3, desc: 'Capucha granate con banda de escamas de dragón que canaliza el maná (+4 🛡️, +3 ✨ poder mágico).', sellPrice: 62 },
  pantalon_escama: { id: 'pantalon_escama', name: 'Pantalón de Escama de Dragón', icon: '👖', category: 'armor', weight: 5, equipSlot: 'legs', defense: 4, desc: 'Pantalón granate con rodilleras de escamas de dragón (+4 🛡️).', sellPrice: 68 },
  botas_escama_tela: { id: 'botas_escama_tela', name: 'Botas de Tela de Escama de Dragón', icon: '🥾', category: 'armor', weight: 4, equipSlot: 'boots', defense: 3, desc: 'Botas granate con puño de escamas de dragón, tejidas y livianas (+3 🛡️).', sellPrice: 54 },
  coleto_escama: { id: 'coleto_escama', name: 'Coleto de Cuero de Dragón', icon: '🧥', category: 'armor', weight: 20, equipSlot: 'body', defense: 8, rangedPower: 2, desc: 'Armadura de arquero de cuero oscuro con peto de escamas de dragón y broches dorados (+8 🛡️, +2 🏹 arquería).', sellPrice: 110 },
  capucha_escama_cuero: { id: 'capucha_escama_cuero', name: 'Capucha de Cuero de Dragón', icon: '🧢', category: 'armor', weight: 9, equipSlot: 'head', defense: 4, rangedPower: 2, desc: 'Capucha de cuero oscuro con banda de escamas de dragón: afirma la puntería (+4 🛡️, +2 🏹 arquería).', sellPrice: 70 },
  grebas_escama_cuero: { id: 'grebas_escama_cuero', name: 'Grebas de Cuero de Dragón', icon: '👢', category: 'armor', weight: 14, equipSlot: 'legs', defense: 5, desc: 'Grebas de cuero oscuro con rodilleras de escamas de dragón (+5 🛡️).', sellPrice: 78 },
  botas_escama_cuero: { id: 'botas_escama_cuero', name: 'Botas de Cuero de Dragón', icon: '🥾', category: 'armor', weight: 9, equipSlot: 'boots', defense: 4, desc: 'Botas de cuero oscuro con caña de escamas y puntera reforzada (+4 🛡️).', sellPrice: 62 },
  /* ---------- Armas de escama de dragón (escalón 5, Nv.25+): espada y mazo (Brokk), arco (Faelar) y báculo (Sylva) ---------- */
  espada_escama: { id: 'espada_escama', name: 'Espada de Escamas de Dragón', icon: '⚔️', category: 'weapon', weight: 26, weaponType: 'sword', attackBonus: 15, desc: 'Espada forjada por Brokk con escamas de dragón sobre acero enano: hoja oscura con nervadura de brasa, guarda dorada y gema en el pomo (+15 ⚔️, pesa 26 ⚖️).', sellPrice: 160 },
  maza_dragon: { id: 'maza_dragon', name: 'Mazo de Dragón', icon: '🔨', category: 'weapon', weight: 30, weaponType: 'mace', attackBonus: 15, desc: 'Mazo de cabeza maciza cubierta de escamas de dragón, con tapas de acero enano y mango de madera (+15 🔨, pesa 30 ⚖️).', sellPrice: 170 },
  arco_dragon: { id: 'arco_dragon', name: 'Arco de Dragón', icon: '🏹', category: 'weapon', weight: 12, weaponType: 'archery', attackBonus: 15, usesAmmo: 'flecha', desc: 'Arco de madera oscura envuelto en escamas de dragón, con puño dorado y cuerda tensa (+15 🏹, usa 🏹 Flechas, 5.2 pasos, pesa 12 ⚖️).', sellPrice: 150 },
  baculo_dragon: { id: 'baculo_dragon', name: 'Báculo de Dragón', icon: '🔮', category: 'weapon', weight: 12, weaponType: 'arcane', attackBonus: 14, innateSkill: 'bola_fuego', basicSpellName: 'Proyectil Arcano', desc: 'Báculo de Mago con un orbe de escama de dragón engarzado en acero oscuro: ataque básico Proyectil Arcano (2✨) a distancia (+14 ✨, pesa 12 ⚖️). Aprendé ⚡ Chispa Arcana y 🔥 Bola de Fuego como hechizos.', sellPrice: 150 },
  hacha_acero_enano: { id: 'hacha_acero_enano', name: 'Hacha de Acero Enano', icon: '🪓', category: 'weapon', weight: 26, weaponType: 'axe', attackBonus: 11, desc: 'Hacha de guerra forjada en acero enano: filo grueso, mango largo y contrapeso en la cabeza (+11 🪓, pesa 26 ⚖️).', sellPrice: 100 },
  martillo_enano: { id: 'martillo_enano', name: 'Martillo de Guerra Enano', icon: '⚒️', category: 'weapon', weight: 30, weaponType: 'mace', attackBonus: 12, desc: 'Martillo de guerra de acero enano: lento y pesado, pero demoledor (+12 🔨, pesa 30 ⚖️).', sellPrice: 110 },
  /* ---------- Botín de las criaturas nuevas ---------- */
  piel_oso: { id: 'piel_oso', name: 'Piel de Oso', icon: '🐻', category: 'material', weight: 8, desc: 'Piel gruesa y tupida de oso pardo. Rinde varios cueros al curtirse con corteza.', sellPrice: 14 },
  seda_arana: { id: 'seda_arana', name: 'Seda de Araña', icon: '🕸️', category: 'material', weight: 1, desc: 'Hilo resistente que la araña gigante teje en su tela. Los artesanos textiles la compran bien.', sellPrice: 12 },
  aguijon_escorpion: { id: 'aguijon_escorpion', name: 'Aguijón de Escorpión', icon: '🦂', category: 'material', weight: 2, desc: 'Aguijón grueso del escorpión gigante; los alquimistas lo buscan para sus venenos.', sellPrice: 16 }
  ,
  /* ---------- Alquimia de venenos: antídoto y toxina para el arma ---------- */
  antidoto: { id: 'antidoto', name: 'Antídoto', icon: '💊', category: 'consumable', weight: 1, curePoison: true, desc: 'Contraveneno de alquimia: corta al instante cualquier veneno (serpiente, araña o escorpión). Se enseña en la Botica de Lyra.', sellPrice: 8 },
  toxina_escorpion: { id: 'toxina_escorpion', name: 'Toxina de Escorpión', icon: '🧴', category: 'consumable', weight: 1, weaponPoison: true, desc: 'Baña tu arma durante 60 s: cada golpe envenena a la criatura (3 ❤️ cada 2 s durante 8 s, sin acumularse).', sellPrice: 10 }
  ,
  /* ---------- Zonas exclusivas de nivel alto: botín de dragones y minotauros ---------- */
  escama_dragon: { id: 'escama_dragon', name: 'Escama de Dragón', icon: '🐉', category: 'material', weight: 6, desc: 'Escama dura como el hierro, tibia al tacto. Botín de la Montaña de Dragones.', sellPrice: 55 },
  escama_anciana: { id: 'escama_anciana', name: 'Escama de Dragón Anciano', icon: '🔥', category: 'material', weight: 10, desc: 'Escama negra con vetas de brasa, arrancada al Dragón Anciano. Muy codiciada.', sellPrice: 140 },
  garra_dragon: { id: 'garra_dragon', name: 'Garra de Dragón', icon: '🪝', category: 'material', weight: 3, desc: 'Garra curva y afilada de dragón; los herreros la usan para empuñaduras.', sellPrice: 40 },
  cuerno_minotauro: { id: 'cuerno_minotauro', name: 'Cuerno de Minotauro', icon: '🐂', category: 'material', weight: 6, desc: 'Cuerno macizo de minotauro. Los talladores lo pagan bien.', sellPrice: 42 },
  hacha_laberinto: { id: 'hacha_laberinto', name: 'Hacha del Laberinto', icon: '🪓', category: 'weapon', weight: 20, weaponType: 'axe', attackBonus: 14, desc: 'Hacha de dos filos del Rey Minotauro, con el filo marcado por mil embestidas. Recompensa del Laberinto.', sellPrice: 120 },
  reliquia_minotauro: { id: 'reliquia_minotauro', name: 'Reliquia del Minotauro', icon: '🏺', category: 'trophy', weight: 15, trophy: true, noSell: true, desc: 'Ídolo de piedra con cabeza de toro: trofeo del Laberinto y prueba de haber vencido al Rey Minotauro. No se vende: se cuelga en la pared de trofeos de tu isla.' },
  /* ---------- Trofeos de la isla (fase 3): caen de los jefes y se cuelgan en la pared de la casa ---------- */
  cabeza_dragon: { id: 'cabeza_dragon', name: 'Cabeza de Dragón', icon: '🐉', category: 'trophy', weight: 30, trophy: true, noSell: true, desc: 'Cabeza disecada de dragón montada en una placa de roble. Trofeo de Vaelthar el Dragón Anciano (los dragones comunes la sueltan rara vez). Se cuelga en la pared de trofeos de tu isla.' },
  cuernos_rey_minotauro: { id: 'cuernos_rey_minotauro', name: 'Cuernos del Rey Minotauro', icon: '🐂', category: 'trophy', weight: 20, trophy: true, noSell: true, desc: 'Los enormes cuernos del Rey Minotauro, con su corona dorada entre ellos. Trofeo del Laberinto. Se cuelga en la pared de trofeos de tu isla.' },
  estandarte_grommash: { id: 'estandarte_grommash', name: 'Estandarte de Grommash', icon: '🚩', category: 'trophy', weight: 8, trophy: true, noSell: true, desc: 'El estandarte de guerra de Grommash, desgarrado y con la calavera orca bordada. Trofeo del campamento de Krag-Mor. Se cuelga en la pared de trofeos de tu isla.' },
  /* ---------- Pesca: cañas, cebos, especies por agua, platos cocinados y basura ---------- */
  cana_reforzada: { id: 'cana_reforzada', name: 'Caña Reforzada', icon: '🪝', category: 'tool', weight: 5, desc: 'Caña de madera envuelta en fibra: −10% fallos y ×1.35 peces raros.', sellPrice: 22 },
  cana_elfica: { id: 'cana_elfica', name: 'Caña de Fibra Élfica', icon: '🧵', category: 'tool', weight: 4, desc: 'Caña élfica: pesca a 2 casillas, −18% fallos, ×1.8 peces raros y 18% de pesca doble.', sellPrice: 60 },
  cebo_lombriz: { id: 'cebo_lombriz', name: 'Cebo de Lombriz', icon: '🪱', category: 'material', weight: 1, desc: 'Cebo básico: −10% fallos y ×1.25 peces raros. Se consume en cada intento.', sellPrice: 1 },
  cebo_elfico: { id: 'cebo_elfico', name: 'Cebo de Hierbas Élficas', icon: '🌿', category: 'material', weight: 1, desc: 'Cebo aromático: −15% fallos, ×1.5 peces raros y más perlas. Se consume en cada intento.', sellPrice: 3 },
  sardina: { id: 'sardina', name: 'Sardina Plateada', icon: '🐟', category: 'consumable', weight: 2, healHp: 10, feedHunger: 12, desc: 'Pez chico y abundante de costa y mar abierto.', sellPrice: 3 },
  trucha: { id: 'trucha', name: 'Trucha de Arroyo', icon: '🐠', category: 'consumable', weight: 3, healHp: 14, feedHunger: 16, desc: 'Trucha de aguas frías de río y lago.', sellPrice: 5 },
  carpa: { id: 'carpa', name: 'Carpa de Lago', icon: '🎏', category: 'consumable', weight: 3, healHp: 13, feedHunger: 15, desc: 'Carpa gorda de lagos y ciénagas.', sellPrice: 4 },
  bagre: { id: 'bagre', name: 'Bagre de Ciénaga', icon: '🐡', category: 'consumable', weight: 3, healHp: 12, feedHunger: 14, desc: 'Bagre bigotudo de aguas turbias.', sellPrice: 4 },
  espinoso: { id: 'espinoso', name: 'Espinoso Polar', icon: '🐟', category: 'consumable', weight: 3, healHp: 11, feedHunger: 12, desc: 'Pececillo espinoso de la banquisa.', sellPrice: 4 },
  bacalao: { id: 'bacalao', name: 'Bacalao del Norte', icon: '🐟', category: 'consumable', weight: 4, healHp: 18, feedHunger: 20, desc: 'Bacalao de mar frío y banquisa.', sellPrice: 9 },
  anguila: { id: 'anguila', name: 'Anguila de Ciénaga', icon: '🐍', category: 'consumable', weight: 4, healHp: 16, feedHunger: 18, desc: 'Anguila resbaladiza de ciénaga y río.', sellPrice: 10 },
  salmon: { id: 'salmon', name: 'Salmón Plateado', icon: '🐠', category: 'consumable', weight: 5, healHp: 20, feedHunger: 22, desc: 'Salmón que remonta ríos y costas frías.', sellPrice: 12 },
  cazon: { id: 'cazon', name: 'Cazón Costero', icon: '🦈', category: 'consumable', weight: 5, healHp: 22, feedHunger: 22, desc: 'Pequeño tiburón costero; se vende bien.', sellPrice: 14 },
  dorado: { id: 'dorado', name: 'Dorado del Río', icon: '🐠', category: 'consumable', weight: 7, healHp: 26, feedHunger: 26, desc: 'Pez dorado y peleador de río y lago.', sellPrice: 28 },
  lucio: { id: 'lucio', name: 'Lucio Gigante', icon: '🐟', category: 'consumable', weight: 7, healHp: 26, feedHunger: 26, desc: 'Depredador de lagos y ciénagas.', sellPrice: 26 },
  pez_espada: { id: 'pez_espada', name: 'Pez Espada', icon: '🐟', category: 'consumable', weight: 8, healHp: 28, feedHunger: 26, desc: 'Pez espada de mar abierto, trofeo del muelle.', sellPrice: 34 },
  pez_hielo: { id: 'pez_hielo', name: 'Pez de Hielo', icon: '🐟', category: 'consumable', weight: 8, healHp: 26, feedHunger: 24, desc: 'Pez pálido que sólo pica en la banquisa.', sellPrice: 30 },
  esturion: { id: 'esturion', name: 'Esturión Ancestral', icon: '🐋', category: 'consumable', weight: 12, healHp: 36, feedHunger: 32, desc: 'Esturión enorme de río y lago: pieza codiciada.', sellPrice: 80 },
  pez_luna: { id: 'pez_luna', name: 'Pez Luna', icon: '🌕', category: 'consumable', weight: 14, healHp: 38, feedHunger: 32, desc: 'Pez luna gigante de mar abierto: la captura más rara.', sellPrice: 90 },
  /* Peces exclusivos de las lagunas y lagos con nombre (cada uno pica sólo en su lago) */
  mojarra_plateada: { id: 'mojarra_plateada', name: 'Mojarra Plateada', icon: '🐟', category: 'consumable', weight: 2, healHp: 16, feedHunger: 18, desc: 'Mojarra chica y plateada de las lagunas de juncos. Pica todo el año en la Laguna del Juncal.', sellPrice: 6 },
  trucha_arcoiris: { id: 'trucha_arcoiris', name: 'Trucha Arcoíris', icon: '🐠', category: 'consumable', weight: 4, healHp: 26, feedHunger: 26, desc: 'Trucha de lomo pintado de las lagunas de altura. Sólo pica en la Laguna del Cóndor.', sellPrice: 32 },
  salmon_real: { id: 'salmon_real', name: 'Salmón Real', icon: '🐠', category: 'consumable', weight: 5, healHp: 28, feedHunger: 28, desc: 'Salmón grande de la taiga, de carne roja y firme. Sólo sube al Lago Negro.', sellPrice: 20 },
  dorado_real: { id: 'dorado_real', name: 'Dorado Real', icon: '🐠', category: 'consumable', weight: 7, healHp: 32, feedHunger: 30, desc: 'El rey de las aguas dulces: un dorado enorme que sólo pica en el Lago del Dorado.', sellPrice: 42 },
  pez_fantasma: { id: 'pez_fantasma', name: 'Pez Fantasma', icon: '👻', category: 'consumable', weight: 12, healHp: 40, feedHunger: 34, desc: 'Pez pálido y traslúcido que sólo aparece en el Lago Espejo de Lórien. Casi nadie lo vio dos veces.', sellPrice: 110 },
  sardina_asada: { id: 'sardina_asada', name: 'Sardinas a la Brasa', icon: '🍽️', category: 'consumable', weight: 2, healHp: 24, feedHunger: 26, sellPrice: 6 },
  trucha_asada: { id: 'trucha_asada', name: 'Trucha Asada', icon: '🍽️', category: 'consumable', weight: 3, healHp: 36, feedHunger: 40, sellPrice: 9 },
  carpa_asada: { id: 'carpa_asada', name: 'Carpa al Horno', icon: '🍽️', category: 'consumable', weight: 3, healHp: 34, feedHunger: 38, sellPrice: 8 },
  bagre_asado: { id: 'bagre_asado', name: 'Bagre Asado', icon: '🍽️', category: 'consumable', weight: 3, healHp: 32, feedHunger: 36, sellPrice: 8 },
  espinoso_asado: { id: 'espinoso_asado', name: 'Espinoso a la Plancha', icon: '🍽️', category: 'consumable', weight: 3, healHp: 28, feedHunger: 30, sellPrice: 7 },
  bacalao_asado: { id: 'bacalao_asado', name: 'Bacalao Dorado', icon: '🍽️', category: 'consumable', weight: 4, healHp: 44, feedHunger: 46, sellPrice: 14 },
  anguila_asada: { id: 'anguila_asada', name: 'Anguila a la Brasa', icon: '🍽️', category: 'consumable', weight: 4, healHp: 46, feedHunger: 44, sellPrice: 15 },
  salmon_asado: { id: 'salmon_asado', name: 'Salmón al Horno', icon: '🍽️', category: 'consumable', weight: 5, healHp: 50, feedHunger: 48, sellPrice: 18 },
  cazon_asado: { id: 'cazon_asado', name: 'Cazón a la Plancha', icon: '🍽️', category: 'consumable', weight: 5, healHp: 52, feedHunger: 48, sellPrice: 20 },
  dorado_asado: { id: 'dorado_asado', name: 'Dorado a la Brasa', icon: '🍽️', category: 'consumable', weight: 7, healHp: 60, feedHunger: 55, sellPrice: 36 },
  lucio_asado: { id: 'lucio_asado', name: 'Lucio Relleno', icon: '🍽️', category: 'consumable', weight: 7, healHp: 58, feedHunger: 55, sellPrice: 34 },
  pez_espada_asado: { id: 'pez_espada_asado', name: 'Pez Espada Asado', icon: '🍽️', category: 'consumable', weight: 8, healHp: 62, feedHunger: 50, sellPrice: 42 },
  pez_hielo_asado: { id: 'pez_hielo_asado', name: 'Pez de Hielo Asado', icon: '🍽️', category: 'consumable', weight: 8, healHp: 55, feedHunger: 50, sellPrice: 38 },
  esturion_asado: { id: 'esturion_asado', name: 'Esturión Ancestral Asado', icon: '🍽️', category: 'consumable', weight: 12, healHp: 80, feedHunger: 70, sellPrice: 95 },
  pez_luna_asado: { id: 'pez_luna_asado', name: 'Pez Luna Asado', icon: '🍽️', category: 'consumable', weight: 14, healHp: 85, feedHunger: 70, sellPrice: 105 },
  mojarra_asada: { id: 'mojarra_asada', name: 'Mojarra a la Brasa', icon: '🍽️', category: 'consumable', weight: 2, healHp: 34, feedHunger: 36, sellPrice: 9, desc: 'Mojarra dorada a la brasa (+34 ❤️ +36 🍖)' },
  trucha_arcoiris_asada: { id: 'trucha_arcoiris_asada', name: 'Trucha Arcoíris al Horno', icon: '🍽️', category: 'consumable', weight: 4, healHp: 58, feedHunger: 56, sellPrice: 42, desc: 'Trucha arcoíris horneada (+58 ❤️ +56 🍖)' },
  salmon_real_asado: { id: 'salmon_real_asado', name: 'Salmón Real al Horno', icon: '🍽️', category: 'consumable', weight: 5, healHp: 62, feedHunger: 58, sellPrice: 30, desc: 'Salmón real horneado (+62 ❤️ +58 🍖)' },
  dorado_real_asado: { id: 'dorado_real_asado', name: 'Dorado Real a la Brasa', icon: '🍽️', category: 'consumable', weight: 7, healHp: 70, feedHunger: 64, sellPrice: 56, desc: 'Dorado real a la brasa (+70 ❤️ +64 🍖)' },
  pez_fantasma_asado: { id: 'pez_fantasma_asado', name: 'Pez Fantasma al Vapor', icon: '🍽️', category: 'consumable', weight: 12, healHp: 92, feedHunger: 80, sellPrice: 140, desc: 'Pez fantasma cocido al vapor (+92 ❤️ +80 🍖)' },
  guiso_marinero: { id: 'guiso_marinero', name: 'Guiso Marinero de Puerto', icon: '🍲', category: 'consumable', weight: 2, healHp: 75, feedHunger: 70, sellPrice: 18, desc: 'Guiso espeso de pescado, hongos y juncos, receta de Tomás.' },
  alga: { id: 'alga', name: 'Alga de Río', icon: '🌿', category: 'material', weight: 1, desc: 'Alga enredada en el anzuelo. Se vende por poco.', sellPrice: 1 },
  botella_vieja: { id: 'botella_vieja', name: 'Botella Vieja', icon: '🍾', category: 'material', weight: 2, desc: 'Botella gastada que alguien tiró al agua.', sellPrice: 2 },
  bota_vieja: { id: 'bota_vieja', name: 'Bota Vieja', icon: '🥾', category: 'material', weight: 2, desc: 'Una bota sin par, verde de musgo.', sellPrice: 1 },
  lata_oxidada: { id: 'lata_oxidada', name: 'Lata Oxidada', icon: '🥫', category: 'material', weight: 1, desc: 'Lata herrumbrada del fondo del agua.', sellPrice: 1 },
  anillo_perdido: { id: 'anillo_perdido', name: 'Anillo Perdido', icon: '💍', category: 'material', weight: 1, desc: 'Anillo de oro con iniciales gastadas: alguien lo perdió hace años.', sellPrice: 25 },
  /* ---------- Monturas (v1): señuelos, piezas de montura y mejoras ---------- */
  lazo_cuero: { id: 'lazo_cuero', name: 'Lazo de Cuero', icon: '🪢', category: 'material', weight: 2, desc: 'Señuelo trenzado con cuero curtido y fibra. Se usa sobre un caballo salvaje o una araña gigante agotados para domarlos (se gasta en el intento).', sellPrice: 14 },
  cebo_grano: { id: 'cebo_grano', name: 'Cebo de Grano', icon: '🌾', category: 'material', weight: 1, desc: 'Puñado de bayas y juncos que atrae al camello errante. Se usa sobre un camello agotado para domarlo (se gasta en el intento).', sellPrice: 8 },
  montura_cuero: { id: 'montura_cuero', name: 'Montura de Cuero', icon: '🐴', category: 'material', weight: 15, desc: 'Silla, cinchas y estribos de cuero. Hace falta para domar una criatura salvaje y para montarla.', sellPrice: 36 },
  manta_montar: { id: 'manta_montar', name: 'Manta de Montar', icon: '🧣', category: 'material', weight: 8, desc: 'Manta tejida para el lomo de la montura: +4% de velocidad al colocarla (uso único).', sellPrice: 30 },
  herraduras: { id: 'herraduras', name: 'Herraduras de Hierro', icon: '🧲', category: 'material', weight: 12, desc: 'Cuatro herraduras forjadas a mano: +8% de velocidad al colocarlas (uso único).', sellPrice: 28 },
  /* ---------- Crías (isla, fase 6): caen de los animales salvajes monturables ---------- */
  cria_caballo: { id: 'cria_caballo', name: 'Cría de Caballo', icon: '🐣', category: 'material', weight: 20, desc: 'Potrillo recién nacido, hijo de un caballo salvaje. Llevalo a tu isla y ponelo en el corral de pasto desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulto se ensilla como montura.', sellPrice: 12 },
  cria_camello: { id: 'cria_camello', name: 'Cría de Camello', icon: '🐣', category: 'material', weight: 22, desc: 'Cría de camello errante. Llevala a tu isla y ponela en el corral de pasto desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulta se ensilla como montura.', sellPrice: 12 },
  cria_arana: { id: 'cria_arana', name: 'Cría de Araña', icon: '🐣', category: 'material', weight: 18, desc: 'Arañita gigante recién salida del nido. Llevala a tu isla y ponela en el criadero desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulta se ensilla como montura.', sellPrice: 14 },
  cria_cuellilargo: { id: 'cria_cuellilargo', name: 'Cría de Cuellilargo', icon: '🥚', category: 'material', weight: 25, desc: 'Huevo de cuellilargo del lago, todavía tibio. Llevalo a tu isla y ponelo en la laguna desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulto se ensilla como montura acuática.', sellPrice: 16 },
  cria_lobo_negro: { id: 'cria_lobo_negro', name: 'Cría de Lobo Negro', icon: '🐺', category: 'material', weight: 22, desc: 'Cachorro de lobo negro del claro escondido de la taiga. Llevalo a tu isla y ponelo en el criadero desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulto se ensilla como montura (la más rápida en tierra).', sellPrice: 22 },
  cria_oso_cumbres: { id: 'cria_oso_cumbres', name: 'Cría de Oso de las Cumbres', icon: '🐻', category: 'material', weight: 30, desc: 'Osezno del Cubil de las Cumbres de Pico de Hierro. Llevalo a tu isla y ponelo en el criadero desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulto se ensilla como montura (×1.60 en tierra firme y ×1.80 en la montaña).', sellPrice: 28 },
  cria_cabra_montesa: { id: 'cria_cabra_montesa', name: 'Cría de Cabra montesa', icon: '🐐', category: 'material', weight: 18, desc: 'Cabrita del Risco de la Cabra, en la roca alta al norte de Forja Alta. Llevala a tu isla y ponela en el criadero desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulta se ensilla como montura (×1.50 en tierra firme y ×1.90 en la montaña, y trepa la roca alta sin Cuerda ni Crampones).', sellPrice: 26 },
  cria_ciervo_blanco: { id: 'cria_ciervo_blanco', name: 'Cría de Ciervo blanco', icon: '🦌', category: 'material', weight: 24, desc: 'Cervatillo del Claro del Ciervo Blanco, escondido en lo más profundo del bosque de Lórien. Llevalo a tu isla y ponelo en el corral de pasto desde 🐎 Monturas: crece con los días de juego (cría → joven → adulta) y de adulto se ensilla como montura (×1.70 en tierra firme y ×1.95 en el bosque).', sellPrice: 30 },
  /* ---------- Base propia (Fase 1): kit de campamento y piedra de retorno ---------- */
  kit_campamento: { id: 'kit_campamento', name: 'Kit de Campamento', icon: '🏕️', category: 'material', weight: 15, useAction: 'build_base', desc: 'Lona, postes, madera y herrajes para armar tu campamento en el campo: carpa, fogata y baúl. Usalo en un lugar libre fuera de los pueblos (con ✋ o desde Personaje → 🏕️ Campamento).', sellPrice: 30 },
  piedra_retorno: { id: 'piedra_retorno', name: 'Piedra de Retorno', icon: '🧿', category: 'material', weight: 10, useAction: 'return_stone', desc: 'Piedra rúnica atada a tu fogata: te lleva de un golpe a tu isla (si ya la visitaste) o al campamento, desde cualquier lugar (gasta 1 carga). Tiene 3 cargas; se recarga sola 1 cada 6 h de juego y se llena tocando la fogata de la isla o del campamento.', sellPrice: 40 },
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
    id: 'vara_lianas',
    name: 'Vara de Lianas',
    icon: '🌿',
    trade: 'alchemy',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (16 💰)',
    desc: 'Vara de Druida (+7 🌿, incluye 💚 Curación)',
    cost: { madera: 2, junco: 2, hongo: 1 }
  },
  {
    id: 'baculo_plata',
    name: 'Báculo de Hoja de Plata',
    icon: '🔮',
    trade: 'alchemy',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (18 💰)',
    desc: 'Báculo de Mago (+7 ✨, incluye ⚡ Chispa Arcana)',
    cost: { madera: 2, pluma: 2, junco: 1 }
  },
  {
    id: 'vara_musgo',
    name: 'Vara de Musgo',
    icon: '🌿',
    trade: 'alchemy',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (24 💰)',
    desc: 'Vara de Druida (+10 🌿, incluye 💚 Curación)',
    cost: { madera: 2, hongo: 2, junco: 2 }
  },
  {
    id: 'baculo_dragon',
    name: 'Báculo de Dragón',
    icon: '🔮',
    trade: 'alchemy',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (58 💰)',
    desc: 'Báculo de Mago (+14 ✨, incluye ⚡ Chispa Arcana, pesa 12 ⚖️)',
    cost: { escama_dragon: 2, madera: 2, seda_arana: 2 }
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
    id: 'antidoto',
    name: 'Antídoto',
    icon: '💊',
    trade: 'alchemy',
    repeatable: true,
    teacherHint: 'Aprendible con Lyra en la Botica de Puerto Alba (8 💰)',
    desc: 'Contraveneno: corta cualquier veneno al instante',
    cost: { hongo: 2, junco: 2, bayas: 1 }
  },
  {
    id: 'toxina_escorpion',
    name: 'Toxina de Escorpión',
    icon: '🧴',
    trade: 'alchemy',
    repeatable: true,
    teacherHint: 'Aprendible con Lyra en la Botica de Puerto Alba (14 💰)',
    desc: 'Baña el arma 60 s: cada golpe envenena a la criatura',
    cost: { aguijon_escorpion: 1, hongo: 1, bayas: 1 }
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
    craftCat: 'pesca',
    repeatable: true,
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
    id: 'hoja_corta',
    name: 'Hoja Corta',
    icon: '🗡️',
    trade: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Garen en la Herrería de Puerto Alba (8 💰)',
    desc: 'Espada corta y liviana (+4 ⚔️, entrena Espada)',
    cost: { lingote_hierro: 1, madera: 1 }
  },
  {
    id: 'hacha_hierro',
    name: 'Hacha de Hierro',
    icon: '🪓',
    trade: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Garen en la Herrería de Puerto Alba (16 💰)',
    desc: 'Hacha de hierro de filo ancho (+7 🪓, entrena Hacha)',
    cost: { lingote_hierro: 2, madera: 1 }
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
    desc: 'Arco largo (usa 🏹 Flechas, +10 ⚔️ a 5.2 pasos)',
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
  },
  /* ---------- Oficio Textil: algodón / lino → fibra → tela → vestiduras de mago ---------- */
  {
    id: 'fibra_algodon',
    name: 'Hilado de Algodón',
    icon: '🧶',
    trade: 'textil',
    repeatable: true,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (6 💰)',
    desc: '2 ☁️ Algodón → 1 Fibra de Algodón',
    cost: { algodon: 2 }
  },
  {
    id: 'fibra_lino',
    name: 'Hilado de Lino',
    icon: '🧶',
    trade: 'textil',
    repeatable: true,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (6 💰)',
    desc: '2 🌾 Lino → 1 Fibra de Lino',
    cost: { lino: 2 }
  },
  {
    id: 'tela_algodon',
    name: 'Tejido de Algodón',
    icon: '🧵',
    trade: 'textil',
    repeatable: true,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (10 💰)',
    desc: '2 Fibra de Algodón → 1 Tela de Algodón',
    cost: { fibra_algodon: 2 }
  },
  {
    id: 'tela_lino',
    name: 'Tejido de Lino',
    icon: '🧵',
    trade: 'textil',
    repeatable: true,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (10 💰)',
    desc: '2 Fibra de Lino → 1 Tela de Lino',
    cost: { fibra_lino: 2 }
  },
  {
    id: 'tunica_lino',
    name: 'Túnica de Lino',
    icon: '👘',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (24 💰)',
    desc: 'Vestidura de mago (+2 🛡️, +1 ✨ poder mágico)',
    cost: { tela_lino: 2, tela_algodon: 1 }
  },
  {
    id: 'capucha_lino',
    name: 'Capucha de Lino',
    icon: '👒',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (16 💰)',
    desc: 'Capucha de mago (+1 🛡️, +1 ✨ poder mágico)',
    cost: { tela_lino: 1, tela_algodon: 1 }
  },
  {
    id: 'pantalon_lino',
    name: 'Pantalón de Lino',
    icon: '👖',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (18 💰)',
    desc: 'Pantalón liviano (+2 🛡️)',
    cost: { tela_lino: 2 }
  },
  {
    id: 'botas_lino',
    name: 'Botas de Lino',
    icon: '🥾',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (14 💰)',
    desc: 'Botas livianas (+1 🛡️)',
    cost: { tela_lino: 1, tela_algodon: 1 }
  },
  /* ---------- Set de Seda de Araña (tela, mago · Nv.11–15): tela + seda de araña ---------- */
  {
    id: 'tunica_seda',
    name: 'Túnica de Seda de Araña',
    icon: '👘',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (40 💰)',
    desc: 'Vestidura de mago (+4 🛡️, +2 ✨ poder mágico)',
    cost: { tela_lino: 2, tela_algodon: 1, seda_arana: 2 }
  },
  {
    id: 'capucha_seda',
    name: 'Capucha de Seda de Araña',
    icon: '👒',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (28 💰)',
    desc: 'Capucha de mago (+2 🛡️, +2 ✨ poder mágico)',
    cost: { tela_lino: 1, tela_algodon: 1, seda_arana: 1 }
  },
  {
    id: 'pantalon_seda',
    name: 'Pantalón de Seda de Araña',
    icon: '👖',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (32 💰)',
    desc: 'Pantalón liviano (+3 🛡️)',
    cost: { tela_lino: 2, seda_arana: 2 }
  },
  {
    id: 'botas_seda',
    name: 'Botas de Seda de Araña',
    icon: '🥾',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (24 💰)',
    desc: 'Botas livianas (+2 🛡️)',
    cost: { tela_lino: 1, seda_arana: 2 }
  },
  /* ---------- Manto de Escama de Dragón (tela, mago · Nv.25+): escama de dragón + seda de araña + tela ---------- */
  {
    id: 'tunica_escama',
    name: 'Manto de Escama de Dragón',
    icon: '👘',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (76 💰)',
    desc: 'Manto de mago (+7 🛡️, +3 ✨ poder mágico)',
    cost: { escama_dragon: 2, seda_arana: 2, tela_lino: 1 }
  },
  {
    id: 'capucha_escama',
    name: 'Capucha de Escama de Dragón',
    icon: '👒',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (52 💰)',
    desc: 'Capucha de mago (+4 🛡️, +3 ✨ poder mágico)',
    cost: { escama_dragon: 1, seda_arana: 1, tela_algodon: 1 }
  },
  {
    id: 'pantalon_escama',
    name: 'Pantalón de Escama de Dragón',
    icon: '👖',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (58 💰)',
    desc: 'Pantalón de mago (+4 🛡️)',
    cost: { escama_dragon: 1, seda_arana: 2, tela_lino: 1 }
  },
  {
    id: 'botas_escama_tela',
    name: 'Botas de Tela de Escama de Dragón',
    icon: '🥾',
    trade: 'textil',
    repeatable: false,
    teacherHint: 'Aprendible con Sylva en el Herbario de Lórien (46 💰)',
    desc: 'Botas livianas (+3 🛡️)',
    cost: { escama_dragon: 1, seda_arana: 1, tela_lino: 1 }
  },
  /* ---------- Oficio Curtiembre: piel + corteza → cuero curtido → cuero endurecido → armadura mediana de arquero ---------- */
  {
    id: 'curtir_lobo',
    outputId: 'cuero_curtido',
    name: 'Curtir Piel de Lobo',
    icon: '🟤',
    trade: 'leatherwork',
    repeatable: true,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (6 💰)',
    desc: '1 🐺 Piel de Lobo + 1 🍂 Corteza → 1 Cuero Curtido',
    cost: { piel_lobo: 1, corteza_tanino: 1 }
  },
  {
    id: 'curtir_jabali',
    outputId: 'cuero_curtido',
    name: 'Curtir Piel de Jabalí',
    icon: '🟤',
    trade: 'leatherwork',
    repeatable: true,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (6 💰)',
    desc: '1 🐗 Piel de Jabalí + 1 🍂 Corteza → 1 Cuero Curtido',
    cost: { piel_jabali: 1, corteza_tanino: 1 }
  },
  {
    id: 'curtir_yacare',
    outputId: 'cuero_curtido',
    outputQty: 2,
    name: 'Curtir Piel de Yacaré',
    icon: '🟤',
    trade: 'leatherwork',
    repeatable: true,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (6 💰)',
    desc: '1 🐊 Piel de Yacaré + 1 🍂 Corteza → 2 Cuero Curtido',
    cost: { piel_yacare: 1, corteza_tanino: 1 }
  },
  {
    id: 'curtir_oso',
    outputId: 'cuero_endurecido',
    outputQty: 2,
    name: 'Curtir Piel de Oso',
    icon: '🟫',
    trade: 'leatherwork',
    repeatable: true,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (12 💰)',
    desc: '1 🐻 Piel de Oso + 2 🍂 Corteza → 2 Cuero Endurecido',
    cost: { piel_oso: 1, corteza_tanino: 2 }
  },
  {
    id: 'cuero_endurecido',
    name: 'Cuero Endurecido',
    icon: '🟫',
    trade: 'leatherwork',
    repeatable: true,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (10 💰)',
    desc: '2 🟤 Cuero Curtido + 1 🍂 Corteza → 1 Cuero Endurecido',
    cost: { cuero_curtido: 2, corteza_tanino: 1 }
  },
  {
    id: 'coleto_cuero',
    name: 'Coleto de Cuero',
    icon: '🧥',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (26 💰)',
    desc: 'Armadura mediana de arquero (+4 🛡️, +1 🏹 arquería)',
    cost: { cuero_endurecido: 1, cuero_curtido: 1 }
  },
  {
    id: 'capucha_cuero_ref',
    name: 'Capucha de Cuero Reforzada',
    icon: '🧢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (18 💰)',
    desc: 'Capucha de arquero (+2 🛡️, +1 🏹 arquería)',
    cost: { cuero_curtido: 2, corteza_tanino: 1 }
  },
  {
    id: 'grebas_cuero',
    name: 'Grebas de Cuero',
    icon: '👢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (20 💰)',
    desc: 'Grebas de cuero endurecido (+3 🛡️)',
    cost: { cuero_endurecido: 1 }
  },
  {
    id: 'botas_cuero_ref',
    name: 'Botas de Cuero Reforzadas',
    icon: '🥾',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (16 💰)',
    desc: 'Botas de cuero doble (+2 🛡️)',
    cost: { cuero_curtido: 2 }
  },
  /* ---------- Set de Cuero de Oso (cuero, arquero · Nv.11–15): piel de oso + cuero endurecido ---------- */
  {
    id: 'coleto_oso',
    name: 'Coleto de Cuero de Oso',
    icon: '🧥',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (44 💰)',
    desc: 'Armadura de arquero (+6 🛡️, +1 🏹 arquería)',
    cost: { piel_oso: 1, cuero_endurecido: 2, cuero_curtido: 1 }
  },
  {
    id: 'capucha_oso',
    name: 'Capucha de Cuero de Oso',
    icon: '🧢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (26 💰)',
    desc: 'Capucha de arquero (+3 🛡️, +1 🏹 arquería)',
    cost: { piel_oso: 1, cuero_curtido: 1 }
  },
  {
    id: 'grebas_oso',
    name: 'Grebas de Cuero de Oso',
    icon: '👢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (32 💰)',
    desc: 'Grebas de piel de oso (+4 🛡️)',
    cost: { piel_oso: 1, cuero_endurecido: 1 }
  },
  {
    id: 'botas_oso',
    name: 'Botas de Cuero de Oso',
    icon: '🥾',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (24 💰)',
    desc: 'Botas de piel de oso (+3 🛡️)',
    cost: { cuero_endurecido: 1, cuero_curtido: 1 }
  },
  /* ---------- Cuero de Dragón (cuero, arquero · Nv.25+): escama de dragón + cuero endurecido / curtido ---------- */
  {
    id: 'coleto_escama',
    name: 'Coleto de Cuero de Dragón',
    icon: '🧥',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (80 💰)',
    desc: 'Armadura de arquero (+8 🛡️, +2 🏹 arquería)',
    cost: { escama_dragon: 2, cuero_endurecido: 2, cuero_curtido: 1 }
  },
  {
    id: 'capucha_escama_cuero',
    name: 'Capucha de Cuero de Dragón',
    icon: '🧢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (52 💰)',
    desc: 'Capucha de arquero (+4 🛡️, +2 🏹 arquería)',
    cost: { escama_dragon: 2, cuero_endurecido: 1, cuero_curtido: 1 }
  },
  {
    id: 'grebas_escama_cuero',
    name: 'Grebas de Cuero de Dragón',
    icon: '👢',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (58 💰)',
    desc: 'Grebas de arquero (+5 🛡️)',
    cost: { escama_dragon: 1, cuero_endurecido: 1, cuero_curtido: 1 }
  },
  {
    id: 'botas_escama_cuero',
    name: 'Botas de Cuero de Dragón',
    icon: '🥾',
    trade: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (46 💰)',
    desc: 'Botas de arquero (+4 🛡️)',
    cost: { escama_dragon: 1, cuero_endurecido: 1, cuero_curtido: 1 }
  },
  {
    id: 'arco_dragon',
    name: 'Arco de Dragón',
    icon: '🏹',
    trade: 'leatherwork',
    craftCat: 'leatherwork',
    repeatable: false,
    teacherHint: 'Aprendible con Faelar en la Arquería de Lórien (60 💰)',
    desc: 'Arco de arquero (usa 🏹 Flechas, +15 🏹 a 5.2 pasos, pesa 12 ⚖️)',
    cost: { escama_dragon: 2, cuero_endurecido: 2, madera: 2 }
  },
  /* ---------- Oficio Herrería: mineral → lingote → acero enano → armadura pesada de placas y armas pesadas (tanque) ---------- */
  {
    id: 'fundir_hierro',
    outputId: 'lingote_hierro',
    name: 'Lingote de Hierro',
    icon: '🔩',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: true,
    bonusOut: true,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (6 💰)',
    desc: 'Fundición: 2 🪨 Mineral de Hierro → 1 🔩 Lingote de Hierro (con suerte sale 1 de más)',
    cost: { mineral_hierro: 2 }
  },
  {
    id: 'fundir_acero_enano',
    outputId: 'acero_enano',
    name: 'Acero Enano',
    icon: '⚙️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: true,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (12 💰)',
    desc: 'Fundición: 1 ⛓️ Hierro Enano + 1 🔩 Lingote de Hierro → 1 ⚙️ Acero Enano',
    cost: { hierro_enano: 1, lingote_hierro: 1 }
  },
  {
    id: 'coraza_placas',
    name: 'Coraza de Placas',
    icon: '🦺',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (30 💰)',
    desc: 'Armadura pesada de tanque (+7 🛡️, pesa 50 ⚖️)',
    cost: { acero_enano: 2, lingote_hierro: 1, cuero_curtido: 2, tela_algodon: 2 }
  },
  {
    id: 'yelmo_placas',
    name: 'Yelmo de Placas',
    icon: '⛑️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (20 💰)',
    desc: 'Yelmo de acero enano (+4 🛡️, pesa 20 ⚖️)',
    cost: { acero_enano: 1, cuero_curtido: 1, tela_algodon: 1 }
  },
  {
    id: 'grebas_placas',
    name: 'Grebas de Placas',
    icon: '🦿',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (22 💰)',
    desc: 'Grebas de placas (+3 🛡️, pesan 30 ⚖️)',
    cost: { acero_enano: 1, lingote_hierro: 1, cuero_curtido: 1, tela_algodon: 1 }
  },
  {
    id: 'escudo_placas',
    name: 'Escudo de Placas',
    icon: '🛡️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (20 💰)',
    desc: 'Escudo de placas de acero enano (+3 🛡️, pesa 50 ⚖️)',
    cost: { acero_enano: 1, lingote_hierro: 1, cuero_curtido: 1 }
  },
  {
    id: 'botas_placas',
    name: 'Botas de Placas',
    icon: '🥾',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (18 💰)',
    desc: 'Botas de placas de acero enano (+3 🛡️, pesan 22 ⚖️)',
    cost: { acero_enano: 1, lingote_hierro: 1, cuero_curtido: 1, tela_algodon: 1 }
  },
  /* ---------- Placas de Escama de Dragón (tanque · Nv.25+): escama de dragón + escama anciana + acero enano ---------- */
  {
    id: 'coraza_escama',
    name: 'Coraza de Escama de Dragón',
    icon: '🦺',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (84 💰)',
    desc: 'Coraza de placas de escama (+11 🛡️, pesa 58 ⚖️)',
    cost: { escama_dragon: 3, escama_anciana: 1, acero_enano: 2 }
  },
  {
    id: 'yelmo_escama',
    name: 'Yelmo de Escama de Dragón',
    icon: '⛑️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (56 💰)',
    desc: 'Yelmo de placas de escama (+6 🛡️, pesa 24 ⚖️)',
    cost: { escama_dragon: 2, acero_enano: 1 }
  },
  {
    id: 'grebas_escama',
    name: 'Grebas de Escama de Dragón',
    icon: '🦿',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (60 💰)',
    desc: 'Grebas de placas de escama (+6 🛡️, pesan 34 ⚖️)',
    cost: { escama_dragon: 2, acero_enano: 1 }
  },
  {
    id: 'escudo_escama',
    name: 'Escudo de Escama de Dragón',
    icon: '🛡️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (56 💰)',
    desc: 'Escudo de escamas de dragón (+6 🛡️, pesa 58 ⚖️)',
    cost: { escama_dragon: 2, escama_anciana: 1, acero_enano: 1 }
  },
  {
    id: 'botas_escama',
    name: 'Botas de Escama de Dragón',
    icon: '🥾',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (48 💰)',
    desc: 'Botas de placas de escama (+5 🛡️, pesan 26 ⚖️)',
    cost: { escama_dragon: 2, acero_enano: 1 }
  },
  /* ---------- Armas de escama de dragón (escalón 5, Nv.25+): espada y mazo de Brokk ---------- */
  {
    id: 'espada_escama',
    name: 'Espada de Escamas de Dragón',
    icon: '⚔️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (64 💰)',
    desc: 'Espada de escamas de dragón (+15 ⚔️, pesa 26 ⚖️)',
    cost: { escama_dragon: 3, escama_anciana: 1, acero_enano: 2, lingote_hierro: 1 }
  },
  {
    id: 'maza_dragon',
    name: 'Mazo de Dragón',
    icon: '🔨',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (66 💰)',
    desc: 'Mazo de escamas de dragón (+15 🔨, pesa 30 ⚖️)',
    cost: { escama_dragon: 3, acero_enano: 2, madera: 2, cuero_curtido: 1 }
  },
  {
    id: 'hacha_acero_enano',
    name: 'Hacha de Acero Enano',
    icon: '🪓',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (34 💰)',
    desc: 'Hacha pesada de acero enano (+11 🪓, pesa 26 ⚖️)',
    cost: { acero_enano: 2, lingote_hierro: 1, cuero_curtido: 1, madera: 1 }
  },
  {
    id: 'martillo_enano',
    name: 'Martillo de Guerra Enano',
    icon: '⚒️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (38 💰)',
    desc: 'Martillo pesado de acero enano (+12 🔨, pesa 30 ⚖️)',
    cost: { acero_enano: 2, lingote_hierro: 1, cuero_curtido: 1, madera: 2 }
  },
  {
    id: 'espada_acero_enano',
    name: 'Espada de Acero Enano',
    icon: '⚔️',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (32 💰)',
    desc: 'Espada de acero enano (+10 ⚔️, pesa 22 ⚖️)',
    cost: { acero_enano: 2, lingote_hierro: 1, cuero_curtido: 1 }
  },
  {
    id: 'baculo_runico',
    name: 'Báculo Rúnico',
    icon: '🔮',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (32 💰)',
    desc: 'Báculo rúnico de acero enano (+10 ✨, pesa 10 ⚖️)',
    cost: { acero_enano: 2, lingote_hierro: 1, madera: 2 }
  },
  {
    id: 'ballesta_enana',
    name: 'Ballesta Enana',
    icon: '🏹',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: false,
    teacherHint: 'Aprendible con Brokk en la Gran Forja Enana de Forja Alta (36 💰)',
    desc: 'Ballesta de acero enano (usa 🏹 Flechas, +11 🏹 a 5.2 pasos, pesa 12 ⚖️)',
    cost: { acero_enano: 2, madera: 2, cuero_curtido: 1 }
  },
  /* ---------- Pesca: recetas de cocina de pescado (se saben de entrada), cebos y cañas ---------- */
  {
    id: 'sardina_asada',
    name: 'Sardinas a la Brasa',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Pescado chico a la brasa (+24 ❤️ +26 🍖)',
    cost: { sardina: 1, ramita: 1 }
  },
  {
    id: 'trucha_asada',
    name: 'Trucha Asada',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Trucha de río asada (+36 ❤️ +40 🍖)',
    cost: { trucha: 1, ramita: 1 }
  },
  {
    id: 'carpa_asada',
    name: 'Carpa al Horno',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Carpa horneada (+34 ❤️ +38 🍖)',
    cost: { carpa: 1, ramita: 1 }
  },
  {
    id: 'bagre_asado',
    name: 'Bagre Asado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Bagre asado (+32 ❤️ +36 🍖)',
    cost: { bagre: 1, ramita: 1 }
  },
  {
    id: 'espinoso_asado',
    name: 'Espinoso a la Plancha',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Espinoso a la plancha (+28 ❤️ +30 🍖)',
    cost: { espinoso: 1, ramita: 1 }
  },
  {
    id: 'bacalao_asado',
    name: 'Bacalao Dorado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Bacalao dorado (+44 ❤️ +46 🍖)',
    cost: { bacalao: 1, ramita: 1 }
  },
  {
    id: 'anguila_asada',
    name: 'Anguila a la Brasa',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Anguila a la brasa (+46 ❤️ +44 🍖)',
    cost: { anguila: 1, ramita: 1 }
  },
  {
    id: 'salmon_asado',
    name: 'Salmón al Horno',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Salmón al horno (+50 ❤️ +48 🍖)',
    cost: { salmon: 1, ramita: 1 }
  },
  {
    id: 'cazon_asado',
    name: 'Cazón a la Plancha',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Cazón a la plancha (+52 ❤️ +48 🍖)',
    cost: { cazon: 1, ramita: 1 }
  },
  {
    id: 'dorado_asado',
    name: 'Dorado a la Brasa',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Dorado a la brasa (+60 ❤️ +55 🍖)',
    cost: { dorado: 1, ramita: 1 }
  },
  {
    id: 'lucio_asado',
    name: 'Lucio Relleno',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Lucio relleno (+58 ❤️ +55 🍖)',
    cost: { lucio: 1, ramita: 1 }
  },
  {
    id: 'pez_espada_asado',
    name: 'Pez Espada Asado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Pez espada asado (+62 ❤️ +50 🍖)',
    cost: { pez_espada: 1, ramita: 1 }
  },
  {
    id: 'pez_hielo_asado',
    name: 'Pez de Hielo Asado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Pez de hielo asado (+55 ❤️ +50 🍖)',
    cost: { pez_hielo: 1, ramita: 1 }
  },
  {
    id: 'esturion_asado',
    name: 'Esturión Ancestral Asado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Esturión ancestral asado (+80 ❤️ +70 🍖)',
    cost: { esturion: 1, ramita: 1 }
  },
  {
    id: 'pez_luna_asado',
    name: 'Pez Luna Asado',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Pez luna asado (+85 ❤️ +70 🍖)',
    cost: { pez_luna: 1, ramita: 1 }
  },
  {
    id: 'mojarra_asada',
    name: 'Mojarra a la Brasa',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Mojarra a la brasa (+34 ❤️ +36 🍖)',
    cost: { mojarra_plateada: 1, ramita: 1 }
  },
  {
    id: 'trucha_arcoiris_asada',
    name: 'Trucha Arcoíris al Horno',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Trucha arcoíris horneada (+58 ❤️ +56 🍖)',
    cost: { trucha_arcoiris: 1, ramita: 1 }
  },
  {
    id: 'salmon_real_asado',
    name: 'Salmón Real al Horno',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Salmón real horneado (+62 ❤️ +58 🍖)',
    cost: { salmon_real: 1, ramita: 1 }
  },
  {
    id: 'dorado_real_asado',
    name: 'Dorado Real a la Brasa',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Dorado real a la brasa (+70 ❤️ +64 🍖)',
    cost: { dorado_real: 1, ramita: 1 }
  },
  {
    id: 'pez_fantasma_asado',
    name: 'Pez Fantasma al Vapor',
    icon: '🐟',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    desc: 'Pez fantasma al vapor (+92 ❤️ +80 🍖)',
    cost: { pez_fantasma: 1, ramita: 1 }
  },
  {
    id: 'guiso_marinero',
    name: 'Guiso Marinero de Puerto',
    icon: '🍲',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    teacherHint: 'Aprendible con Tomás en el muelle de Puerto Alba (12 💰)',
    desc: 'Guiso espeso de pescado (+75 ❤️ +70 🍖)',
    cost: { pescado_crudo: 2, junco: 1, hongo: 1 }
  },
  {
    id: 'cebo_elfico',
    outputQty: 2,
    name: 'Cebo de Hierbas Élficas (×2)',
    icon: '🌿',
    trade: 'cooking',
    craftCat: 'pesca',
    repeatable: true,
    teacherHint: 'Aprendible con Tomás en el muelle de Puerto Alba (8 💰)',
    desc: '2 cebos: −15% fallos, ×1.5 peces raros y más perlas',
    cost: { bayas: 1, hongo: 1, fibra_lino: 1 }
  },
  {
    id: 'cana_reforzada',
    name: 'Caña Reforzada',
    icon: '🪝',
    trade: 'logging',
    craftCat: 'tools',
    repeatable: false,
    teacherHint: 'Aprendible con Tomás en el muelle de Puerto Alba (12 💰)',
    desc: 'Caña de madera con fibra: −10% fallos y ×1.35 peces raros',
    cost: { madera: 2, junco: 2, fibra_lino: 1 }
  },
  {
    id: 'cana_elfica',
    name: 'Caña de Fibra Élfica',
    icon: '🧵',
    trade: 'textil',
    craftCat: 'tools',
    repeatable: false,
    teacherHint: 'Aprendible con Tomás en el muelle de Puerto Alba (35 💰)',
    desc: 'Caña élfica: pesca a 2 casillas, −18% fallos, ×1.8 raros y 18% doble',
    cost: { madera: 2, tela_lino: 1, fibra_lino: 2 }
  },
  /* ---------- Monturas: señuelos y piezas fabricables ---------- */
  {
    id: 'lazo_cuero',
    name: 'Lazo de Cuero',
    icon: '🪢',
    trade: 'leatherwork',
    repeatable: true,
    desc: 'Señuelo para domar caballos salvajes agotados',
    cost: { cuero_curtido: 2, fibra_lino: 1 }
  },
  {
    id: 'cebo_grano',
    name: 'Cebo de Grano',
    icon: '🌾',
    trade: 'cooking',
    repeatable: true,
    desc: 'Cebo para domar camellos errantes agotados',
    cost: { bayas: 2, junco: 1 }
  },
  {
    id: 'montura_cuero',
    name: 'Montura de Cuero',
    icon: '🐴',
    trade: 'leatherwork',
    repeatable: true,
    desc: 'Silla de cuero: necesaria para montar y para domar',
    cost: { cuero_curtido: 3, cuero_endurecido: 1 }
  },
  {
    id: 'manta_montar',
    name: 'Manta de Montar',
    icon: '🧣',
    trade: 'textil',
    repeatable: true,
    desc: 'Mejora de montura: +4% de velocidad',
    cost: { tela_algodon: 3, tela_lino: 1 }
  },
  {
    id: 'herraduras',
    name: 'Herraduras de Hierro',
    icon: '🧲',
    trade: 'smithing',
    craftCat: 'smithing',
    repeatable: true,
    desc: 'Mejora de montura: +8% de velocidad',
    cost: { lingote_hierro: 2 }
  }
  ,
  /* ---------- Base propia: kit de campamento y piedra de retorno (categoría 🏕️ Base) ---------- */
  {
    id: 'kit_campamento',
    name: 'Kit de Campamento',
    icon: '🏕️',
    trade: 'leatherwork',
    craftCat: 'camp',
    repeatable: false,
    desc: 'Carpa, fogata y baúl para armar tu base en el campo',
    cost: { madera: 5, tela_algodon: 2, cuero_curtido: 2, piedra: 2 }
  },
  {
    id: 'piedra_retorno',
    name: 'Piedra de Retorno',
    icon: '🧿',
    trade: 'smithing',
    craftCat: 'camp',
    repeatable: false,
    desc: 'Teletransporte a tu campamento: 3 cargas, recarga 1 cada 6 h de juego',
    cost: { piedra: 3, mineral_hierro: 2, cuero_curtido: 1 }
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
  'cotton',
  'flax',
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
  if (feature === 'cotton' || feature === 'flax') return 3;
  if (TREE_FEATURES.has(feature)) return hasAxe ? 4 : 2;
  return 0;
}

export function isFishingWaterTile(tile) {
  return Boolean(getFishingWaterType(tile));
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

/* ---------- Capacidad y peso de carga (estilo Tibia) ----------
   Cada ítem pesa (ITEMS[id].weight, en ⚖️). La mochila tiene un tope de carga que sube
   con el nivel y depende del ARMA equipada: las armas cuerpo a cuerpo (espada, hacha,
   maza) son las que más carga dan (+90 ⚖️, el caballero de Tibia), los arcos +40, y las
   varas y báculos no dan bono. La apariencia es solo estética. Pasarse NO deja recoger,
   comprar, fabricar ni retirar más ítems, y tampoco deja cambiar a un arma que baje el
   tope por debajo de lo que ya llevás; la carga no frena el paso (eso lo hace solo la
   armadura pesada, con `armorSlow`). El oro no pesa. */
export const CARRY_BASE = 220;
export const CARRY_PER_LEVEL = 4;
export const CARRY_WEAPON_BONUS = Object.freeze({
  sword: 90,
  axe: 90,
  mace: 90,
  archery: 40,
  nature: 0,
  arcane: 0
});
export function getItemWeight(itemId) {
  const def = ITEMS[itemId];
  if (!def) return 0;
  const w = Number(def.weight);
  return Number.isFinite(w) && w > 0 ? w : 0;
}
/** Bono de capacidad que da un arma según su weaponType (0 si no es arma o no da bono). */
export function getWeaponCarryBonusById(weaponId) {
  if (!weaponId) return 0;
  const def = ITEMS[weaponId];
  const wt = def && def.weaponType;
  return wt !== undefined && CARRY_WEAPON_BONUS[wt] !== undefined ? CARRY_WEAPON_BONUS[wt] : 0;
}
/** Bono de capacidad del arma equipada en el inventario. */
export function getWeaponCarryBonus(inv) {
  return getWeaponCarryBonusById(inv && inv.equippedWeapon);
}
/** Capacidad de carga con un arma dada (weaponId = null → sin arma). */
export function getCarryCapacityWithWeapon(player, weaponId) {
  const level = Math.max(1, Math.floor(Number(player && player.level) || 1));
  return Math.max(60, CARRY_BASE + (level - 1) * CARRY_PER_LEVEL + getWeaponCarryBonusById(weaponId));
}
/** Capacidad de carga actual: base + nivel + bono del arma equipada en `inv`. */
export function getCarryCapacity(player, inv = null) {
  return getCarryCapacityWithWeapon(player, inv ? inv.equippedWeapon : null);
}
/** Texto del bono del arma para la barra y el panel de Personaje: « · Arma: +90». */
export function carryBonusText(inv) {
  if (!inv || !inv.equippedWeapon) return '';
  return ` · Arma: +${getWeaponCarryBonus(inv)}`;
}
/** Peso que llevás encima: todo lo de la mochila más lo equipado que no esté en ella. */
export function getCarryWeight(inv) {
  if (!inv) return 0;
  ensureInventorySlots(inv);
  let total = 0;
  for (const [id, qty] of Object.entries(inv.bag || {})) {
    if (qty > 0) total += getItemWeight(id) * qty;
  }
  for (const key of ['equippedTool', 'equippedWeapon', 'equippedHead', 'equippedArmor', 'equippedLegs', 'equippedBoots', 'equippedShield']) {
    const id = inv[key];
    if (id && !(inv.bag && inv.bag[id] > 0)) total += getItemWeight(id);
  }
  return total;
}
export function getCarryRoom(inv, player) {
  return Math.max(0, getCarryCapacity(player, inv) - getCarryWeight(inv));
}
export function canCarryWeight(inv, player, addWeight) {
  const extra = Math.max(0, Number(addWeight) || 0);
  if (extra <= 0) return true;
  return getCarryWeight(inv) + extra <= getCarryCapacity(player, inv);
}
export function carryLoadText(inv, player) {
  return `${getCarryWeight(inv)}/${getCarryCapacity(player, inv)} ⚖️`;
}
export function carryFullMsg(inv, player, addWeight = 0, itemId = null) {
  const cur = getCarryWeight(inv);
  const cap = getCarryCapacity(player, inv);
  const def = itemId ? ITEMS[itemId] : null;
  const what = def
    ? `${def.icon} ${def.name} pesa ${getItemWeight(itemId)} ⚖️`
    : (addWeight > 0 ? `pesa ${addWeight} ⚖️` : '');
  return `🎒 No podés cargar más: llevás ${cur}/${cap} ⚖️${what ? ` y ${what}` : ''}. Vendé, guardá en el baúl o dejá algo en el Depósito.`;
}
/**
 * Aviso cuando cambiar de arma (o guardarla) dejaría al jugador por encima del nuevo tope.
 * `targetWeaponId` = null significa quedarse sin arma.
 */
export function weaponSwapBlockedMsg(inv, player, targetWeaponId) {
  const cur = getCarryWeight(inv);
  const curCap = getCarryCapacity(player, inv);
  const newCap = getCarryCapacityWithWeapon(player, targetWeaponId);
  const curBonus = getWeaponCarryBonus(inv);
  const newBonus = getWeaponCarryBonusById(targetWeaponId);
  const curDef = inv && inv.equippedWeapon ? ITEMS[inv.equippedWeapon] : null;
  const targetDef = targetWeaponId ? ITEMS[targetWeaponId] : null;
  const curTxt = curDef ? `${curDef.icon} ${curDef.name}` : 'sin arma';
  const targetTxt = targetDef ? `${targetDef.icon} ${targetDef.name}` : 'sin arma';
  const head = targetDef ? `No podés cambiar a ${targetTxt}` : `No podés guardar ${curTxt}`;
  const newTxt = targetDef ? `${targetTxt} da +${newBonus}` : 'sin arma quedás en +0';
  const falta = cur - newCap;
  return `⚖️ ${head}: el tope bajaría de ${curCap} a ${newCap} ⚖️ (${curTxt} da +${curBonus} y ${newTxt}) y llevás ${cur} ⚖️. Vendé o guardá ${falta} ⚖️ o más (baúl, Depósito) antes de cambiarla.`;
}
/** Peso mínimo que da una casilla de recolección (para avisar antes de gastar el nodo). */
function gatherNeedWeight(feature, hasAxe) {
  if (TREE_FEATURES.has(feature)) return hasAxe ? 5 : 1;
  switch (feature) {
    case 'twig': return 1;
    case 'pebble': return 4;
    case 'rock': return 8;
    case 'quarry_rock': return 12;
    case 'high_mine': return 13;
    case 'iron_vein': return 5;
    case 'mine_shaft': return 10;
    case 'spice_bush':
    case 'berryBush':
    case 'mushroom':
    case 'reeds': return 1;
    case 'cotton':
    case 'flax': return 2;
    default: return 0;
  }
}
/** Ítem principal que da cada casilla de recolección (para nombrarlo en el aviso de mochila llena). */
function gatherMainItemId(feature, hasAxe) {
  if (TREE_FEATURES.has(feature)) return hasAxe ? 'madera' : 'ramita';
  switch (feature) {
    case 'twig': return 'ramita';
    case 'pebble':
    case 'rock':
    case 'quarry_rock': return 'piedra';
    case 'high_mine': return 'hierro_enano';
    case 'iron_vein':
    case 'mine_shaft': return 'mineral_hierro';
    case 'spice_bush': return 'especias_qadim';
    case 'berryBush': return 'bayas';
    case 'mushroom': return 'hongo';
    case 'reeds': return 'junco';
    case 'cotton': return 'algodon';
    case 'flax': return 'lino';
    default: return null;
  }
}

export function getNodeState(inv, worldState, tile, totalMinutes = 0) {
  const isFishingSpot = isFishingWaterTile(tile);
  if (!tile || (!GATHERABLE_FEATURES.has(tile.feature) && !isFishingSpot)) {
    return { gatherable: false, depleted: false, usesLeft: 0, chopped: false };
  }
  const hasAxe = inv && (inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0 || inv.equippedWeapon === 'hacha_orca' || getItemCount(inv.bag, 'hacha_orca') > 0 || inv.equippedWeapon === 'hacha_acero_enano' || getItemCount(inv.bag, 'hacha_acero_enano') > 0);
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

export function gatherFromTile(inv, worldState, tile, totalMinutes = 0, player = null, opts = null) {
  if (!tile) return { ok: false, msg: 'No hay nada para recolectar aquí' };

  const hasRod = getFishingRodId(inv) !== null;
  const isWater = isFishingWaterTile(tile);
  if (isWater) {
    if (!hasRod) {
      return { ok: false, msg: 'Para pescar necesitás una caña 🎣 (⚒️ Crafteo o Pescador Tomás, en el muelle de Puerto Alba)' };
    }
  } else {
    const hasClimbGear = inv.equippedTool === 'equipo_escalada' || getItemCount(inv.bag, 'equipo_escalada') > 0;
    const climbMountNear = Boolean(opts && opts.climbMountNear);
    if (tile.elev > 0.54 && !tile.isAnomaly && !tile.isPass && !hasClimbGear && !climbMountNear) {
      return { ok: false, msg: 'Terreno demasiado escarpado — requiere 🧗 Cuerda y Crampones' };
    }
  }

  const f = tile.feature;
  if (!isWater && !GATHERABLE_FEATURES.has(f)) {
    return { ok: false, msg: 'No hay recursos aquí — buscá ramitas 🌿, piedritas 🪨 o arbustos' };
  }

  const hasAxe = inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0 || inv.equippedWeapon === 'hacha_orca' || getItemCount(inv.bag, 'hacha_orca') > 0 || inv.equippedWeapon === 'hacha_acero_enano' || getItemCount(inv.bag, 'hacha_acero_enano') > 0;
  const hasPick = inv.equippedTool === 'pico_piedra' || getItemCount(inv.bag, 'pico_piedra') > 0 || inv.equippedWeapon === 'pico_hierro' || getItemCount(inv.bag, 'pico_hierro') > 0;
  const node = getNodeState(inv, worldState, tile, totalMinutes);
  const PICK_REQUIRED_FEATURES = new Set(['rock', 'quarry_rock', 'iron_vein', 'mine_shaft', 'high_mine']);
  if (PICK_REQUIRED_FEATURES.has(f) && !hasPick) {
    return { ok: false, needPick: true, msg: 'Necesitás un ⛏️ Pico (de Piedra o de Hierro) para picar roca, vetas y minas' };
  }
  if (node.depleted) {
    return {
      ok: false,
      depleted: true,
      msg: isWater
        ? 'Punto de pesca agotado — buscá otro tile o esperá 6 horas de juego'
        : 'Recurso agotado — buscá otro o esperá que regenere'
    };
  }
  // Sin caña no se gasta el intento del punto de pesca.
  if (isWater && !getFishingRodId(inv)) {
    return { ok: false, needRod: true, msg: 'Para pescar necesitás una caña 🎣 (⚒️ Crafteo o Pescador Tomás, en el muelle de Puerto Alba)' };
  }

  // Capacidad de carga: si no entra lo que vas a sacar, no se gasta el nodo.
  const needWeight = isWater ? 2 : gatherNeedWeight(f, hasAxe);
  if (needWeight > 0 && !canCarryWeight(inv, player, needWeight)) {
    return { ok: false, overweight: true, msg: carryFullMsg(inv, player, needWeight, isWater ? null : gatherMainItemId(f, hasAxe)) };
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
    const rodId = getFishingRodId(inv);
    if (!rodId) {
      return { ok: false, msg: 'Para pescar necesitás una caña 🎣 (⚒️ Crafteo o Pescador Tomás, en el muelle de Puerto Alba)' };
    }
    inv.equippedTool = rodId;
    let fLvl = 1;
    if (player) {
      ensurePlayerSkills(player);
      fLvl = player.trades.fishing?.level || 1;
    }
    const roll = rollFishing(tile, inv, fLvl);
    if (!roll) return { ok: false, msg: 'Acá no se puede pescar' };
    if (roll.baitId) removeItem(inv.bag, roll.baitId, 1);
    const rodName = (ITEMS[roll.rodId] && ITEMS[roll.rodId].name) || 'Caña de Pescar';
    const baitTxt = roll.baitId ? ` + ${(ITEMS[roll.baitId] && ITEMS[roll.baitId].name) || roll.baitId}` : '';
    const rodTxt = `🎣 ${rodName}${baitTxt}`;
    const usesTxt = nextUses > 0
      ? ` · ${nextUses} intento${nextUses === 1 ? '' : 's'} restante${nextUses === 1 ? '' : 's'}`
      : ' · punto agotado (regenera en 6 h de juego)';
    const base = { ok: true, fishing: true, water: roll.water, rodId: roll.rodId, baitId: roll.baitId, usesLeft: nextUses };

    if (roll.outcome === 'fish') {
      const def = ITEMS[roll.itemId] || { name: roll.itemId, icon: '🐟' };
      const rar = FISHING_RARITIES[roll.rarity] || FISHING_RARITIES.comun;
      const fishWeight = getItemWeight(roll.itemId) * roll.qty;
      if (!canCarryWeight(inv, player, fishWeight)) {
        if (player) grantTradeXp(player, 'fishing', 1);
        return {
          ...base,
          outcome: 'nothing',
          color: '#94a3b8',
          floatTxt: 'Se zafó (mochila llena)',
          msg: `🎣 Picó algo grande pero no te entra en la mochila (${getCarryWeight(inv)}/${getCarryCapacity(player, inv)} ⚖️) · ${rodTxt}${usesTxt}`
        };
      }
      addItem(inv.bag, roll.itemId, roll.qty);
      let perlaTxt = '';
      if (roll.perla) {
        addItem(inv.bag, 'perla_coral', 1);
        perlaTxt = ' + 1 🐚 Perla del Coral';
      }
      if (player) grantTradeXp(player, 'fishing', rar.xp);
      const whereTxt = roll.lakeName ? ` en ${roll.waterPhrase}` : '';
      return {
        ...base,
        outcome: 'fish',
        itemId: roll.itemId,
        qty: roll.qty,
        rarity: roll.rarity,
        color: rar.color,
        floatTxt: `${def.icon} +${roll.qty} ${def.name}`,
        msg: `🎣 ¡Pescaste ${roll.qty} ${def.icon} ${def.name}${whereTxt}! (${rar.label}${perlaTxt}) · ${rodTxt}${usesTxt}`
      };
    }

    if (roll.outcome === 'junk') {
      const def = ITEMS[roll.itemId] || { name: roll.itemId, icon: '🗑️' };
      addItem(inv.bag, roll.itemId, 1);
      if (player) grantTradeXp(player, 'fishing', 1);
      return {
        ...base,
        outcome: 'junk',
        itemId: roll.itemId,
        qty: 1,
        color: '#94a3b8',
        floatTxt: `${def.icon} ${def.name}`,
        msg: `🎣 No picó nada… enganchaste ${def.icon} ${def.name} (basura) · ${rodTxt}${usesTxt}`
      };
    }

    if (player) grantTradeXp(player, 'fishing', 1);
    return {
      ...base,
      outcome: 'nothing',
      color: '#94a3b8',
      floatTxt: 'No picó nada',
      msg: `🎣 No picó nada en ${roll.waterPhrase || roll.waterLabel.toLowerCase()} · ${rodTxt}${usesTxt}`
    };
  }

  const tradeBonus = (tradeKey) => {
    if (!player) return 0;
    ensurePlayerSkills(player);
    const lvl = player.trades[tradeKey]?.level || 1;
    return (lvl > 1 && Math.random() < Math.min(0.45, (lvl - 1) * 0.12)) ? 1 : 0;
  };
  // Semillas para el huerto de la isla: al recolectar plantas silvestres a veces cae una.
  const maybeSeedDrop = (bagRef, seedId, chance) => {
    if (Math.random() >= chance) return '';
    addItem(bagRef, seedId, 1);
    const def = ITEMS[seedId];
    return ` + 1 ${def ? def.icon : '🌱'} ${def ? def.name : seedId}`;
  };

  if (TREE_FEATURES.has(f)) {
    if (hasAxe) {
      if (getItemCount(inv.bag, 'hacha_piedra') > 0) inv.equippedTool = 'hacha_piedra';
      const qty = 1 + tradeBonus('logging');
      addItem(inv.bag, 'madera', qty);
      // Corteza de tanino: se desprende al talar (40% base, +5% por nivel de Tala, tope 60%)
      let barkChance = 0.4;
      if (player) {
        ensurePlayerSkills(player);
        barkChance = Math.min(0.6, 0.4 + ((player.trades.logging?.level || 1) - 1) * 0.05);
      }
      let barkTxt = '';
      if (Math.random() < barkChance) {
        addItem(inv.bag, 'corteza_tanino', 1);
        barkTxt = ' + 1 🍂 Corteza de Tanino';
      }
      const sapTxt = maybeSeedDrop(inv.bag, 'retono_arbol', 0.2);
      if (player) grantTradeXp(player, 'logging', 5);
      const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (talado)';
      return { ok: true, itemId: 'madera', qty, msg: `+${qty} 🪵 Madera${barkTxt}${sapTxt}${leftTxt}` };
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
  if (f === 'high_mine') {
    if (getItemCount(inv.bag, 'pico_piedra') > 0) inv.equippedTool = 'pico_piedra';
    const qty = 2 + tradeBonus('mining');
    addItem(inv.bag, 'hierro_enano', qty);
    addItem(inv.bag, 'mineral_hierro', 1);
    if (player) grantTradeXp(player, 'mining', 10);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (mina agotada)';
    return { ok: true, itemId: 'hierro_enano', qty, msg: `+${qty} ⛓️ Hierro Enano + 1 🪨 Mineral de Hierro${leftTxt}` };
  }
  if (f === 'iron_vein' || f === 'mine_shaft') {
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
    const seedTxt = maybeSeedDrop(inv.bag, 'semilla_bayas', 0.4);
    if (player) grantTradeXp(player, 'gathering', 3);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (arbusto vacío)';
    return { ok: true, itemId: 'bayas', qty, msg: `+${qty} 🫐 Bayas${seedTxt}${leftTxt}` };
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
    const seedTxt = maybeSeedDrop(inv.bag, 'semilla_junco', 0.4);
    if (player) grantTradeXp(player, 'gathering', 3);
    return { ok: true, itemId: 'junco', qty, msg: `+${qty} 🌾 Juncos${seedTxt}` };
  }
  if (f === 'cotton') {
    const qty = 2 + tradeBonus('gathering');
    addItem(inv.bag, 'algodon', qty);
    const seedTxt = maybeSeedDrop(inv.bag, 'semilla_algodon', 0.4);
    if (player) grantTradeXp(player, 'gathering', 4);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (mata deshilachada)';
    return { ok: true, itemId: 'algodon', qty, msg: `+${qty} ☁️ Algodón${seedTxt}${leftTxt}` };
  }
  if (f === 'flax') {
    const qty = 2 + tradeBonus('gathering');
    addItem(inv.bag, 'lino', qty);
    const seedTxt = maybeSeedDrop(inv.bag, 'semilla_lino', 0.4);
    if (player) grantTradeXp(player, 'gathering', 4);
    const leftTxt = nextUses > 0 ? ` (${nextUses} rest.)` : ' (tallos cortados)';
    return { ok: true, itemId: 'lino', qty, msg: `+${qty} 🌾 Lino${seedTxt}${leftTxt}` };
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
  // Antídoto: sólo sirve si estás envenenado (no cura heridas ni saciedad).
  if (def.curePoison) {
    const now = performance.now();
    const active = getActivePoison(player, now);
    if (!active) {
      return { ok: false, msg: 'No estás envenenado — guardá el antídoto para cuando lo necesites' };
    }
    const cured = curePoison(player);
    removeItem(inv.bag, itemId, 1);
    return { ok: true, curedPoison: cured ? cured.id : true, msg: `Usaste ${def.icon} ${def.name}: se te pasó el ${cured ? cured.name.toLowerCase() : 'veneno'}` };
  }
  // Toxina: baña el arma para envenenar criaturas durante 60 s.
  if (def.weaponPoison) {
    const now = performance.now();
    const cur = getActiveWeaponPoison(player, now);
    if (cur) {
      return { ok: false, msg: `Tu arma ya está envenenada (quedan ${Math.ceil(cur.remainingMs / 1000)} s)` };
    }
    removeItem(inv.bag, itemId, 1);
    applyWeaponPoison(player, now);
    return { ok: true, weaponPoisoned: true, msg: `Bañaste tu arma con ${def.icon} ${def.name}: ${Math.round(WEAPON_VENOM.durationMs / 1000)} s de veneno en cada golpe` };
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

export function buyFromNpc(inv, itemId, cost, player = null) {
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
  if (isFishingRodId(itemId) && (inv.equippedTool === itemId || getItemCount(inv.bag, itemId) > 0)) {
    return { ok: false, msg: `Ya tenés ${def.name}` };
  }
  if (inv.gold < cost) {
    return { ok: false, msg: `Te faltan ${cost - inv.gold} de oro` };
  }
  if (!canCarryWeight(inv, player, getItemWeight(itemId))) {
    return { ok: false, overweight: true, msg: carryFullMsg(inv, player, getItemWeight(itemId), itemId) };
  }
  inv.gold -= cost;
  addItem(inv.bag, itemId, 1);
  if (itemId === 'espada_hierro') inv.equippedWeapon = 'espada_hierro';
  if (itemId === 'hacha_piedra' || itemId === 'pico_piedra' || isFishingRodId(itemId)) inv.equippedTool = itemId;
  return { ok: true, msg: `Compraste ${def.icon} ${def.name} (-${cost} 💰)` };
}

export function sellResourcesToNpc(inv, filterIds) {
  let totalGold = 0;
  let count = 0;
  for (const id of filterIds) {
    const qty = getItemCount(inv.bag, id);
    const def = ITEMS[id];
    if (qty > 0 && def && !def.noSell) {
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

export function withdrawAllFromDepot(inv, player = null) {
  let count = 0;
  let left = 0;
  for (const [id, qty] of Object.entries(inv.depot)) {
    if (qty <= 0) continue;
    const w = getItemWeight(id);
    let take = qty;
    if (w > 0) take = Math.min(qty, Math.floor(getCarryRoom(inv, player) / w));
    if (take <= 0) {
      left += qty;
      continue;
    }
    addItem(inv.bag, id, take);
    if (take >= qty) delete inv.depot[id];
    else {
      inv.depot[id] = qty - take;
      left += qty - take;
    }
    count += take;
  }
  if (count === 0) {
    return { ok: false, count: 0, msg: left > 0 ? carryFullMsg(inv, player) : 'Tu Depósito está vacío' };
  }
  const leftTxt = left > 0 ? ` · la mochila se llenó: quedaron ${left} en el Depósito (${carryLoadText(inv, player)})` : '';
  return { ok: true, count, msg: `Retiraste ${count} materiales del Depósito${leftTxt}` };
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

/**
 * Craftea una receta. `opts.stationTrade` indica que estás fabricando en tu propia
 * estación de la isla (forja, telar o curtiembre): las recetas repetibles de ese
 * oficio tienen un 5 % de dar 1 unidad extra de material.
 */
export function craftRecipe(inv, recipeId, player = null, opts = null) {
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

  // Capacidad: se mira el peso NETO (lo que pesa el resultado menos lo que sale de la mochila).
  const outputIdCheck = recipe.outputId || recipeId;
  let costWeight = 0;
  for (const [matId, qty] of Object.entries(recipe.cost)) costWeight += getItemWeight(matId) * qty;
  const netWeight = getItemWeight(outputIdCheck) * (recipe.outputQty || 1) - costWeight;
  if (netWeight > 0 && !canCarryWeight(inv, player, netWeight)) {
    return { ok: false, overweight: true, msg: carryFullMsg(inv, player, netWeight, outputIdCheck) };
  }

  for (const [matId, qty] of Object.entries(recipe.cost)) {
    removeItem(inv.bag, matId, qty);
  }
  const qtyOut = recipe.outputQty || 1;
  let extraOut = 0;
  if ((recipe.trade === 'textil' || recipe.trade === 'leatherwork' || recipe.bonusOut) && recipe.repeatable && player) {
    ensurePlayerSkills(player);
    const tLvl = player.trades[recipe.trade]?.level || 1;
    if (tLvl > 1 && Math.random() < Math.min(0.45, (tLvl - 1) * 0.12)) extraOut = 1;
  }
  let stationExtra = 0;
  if (opts && opts.stationTrade && recipe.trade === opts.stationTrade && recipe.repeatable && Math.random() < CRAFT_STATION_BONUS) {
    stationExtra = 1;
  }
  const outputId = recipe.outputId || recipeId;
  addItem(inv.bag, outputId, qtyOut + extraOut + stationExtra);
  const itemDef = ITEMS[outputId];
  if (itemDef && itemDef.category === 'tool') inv.equippedTool = recipeId;
  if (itemDef && itemDef.category === 'armor') {
    const slotKey = itemDef.equipSlot === 'head' ? 'equippedHead' : itemDef.equipSlot === 'legs' ? 'equippedLegs' : itemDef.equipSlot === 'boots' ? 'equippedBoots' : itemDef.equipSlot === 'shield' ? 'equippedShield' : 'equippedArmor';
    inv[slotKey] = outputId;
  }
  let weaponNote = '';
  if (itemDef && itemDef.category === 'weapon') {
    // La capacidad depende del arma: si la nueva da menos tope y no entra lo que ya llevás,
    // el arma queda en la mochila sin equipar (no se deja al jugador sobrecargado).
    const capWithNew = getCarryCapacityWithWeapon(player, outputId);
    if (!player || getCarryWeight(inv) <= capWithNew) inv.equippedWeapon = outputId;
    else weaponNote = ` · queda en la mochila: con esa arma el tope baja a ${capWithNew} ⚖️ y llevás ${getCarryWeight(inv)} ⚖️`;
  }
  if (player && recipe.trade) {
    const trRes = grantTradeXp(player, recipe.trade, 8);
    if (trRes.leveledUp) {
      return { ok: true, msg: `¡Creaste ${recipe.icon} ${recipe.name}! (¡Oficio Nv.${trRes.level}!)${weaponNote}` };
    }
  }
  const extraWord = recipe.trade === 'leatherwork' ? '¡cuero de sobra!' : recipe.trade === 'smithing' ? '¡metal de sobra!' : '¡hilo de sobra!';
  const extraTxt = (extraOut || stationExtra) ? ` ×${qtyOut + extraOut + stationExtra} (${extraWord})` : '';
  const stationTxt = stationExtra ? ' · 🏠 tu estación dio 1 de más' : '';
  return { ok: true, msg: `¡Fabricaste ${recipe.icon} ${recipe.name}!${extraTxt}${stationTxt}${weaponNote}`, stationExtra };
}

export function toggleEquipItem(inv, itemId, player = null) {
  const def = ITEMS[itemId];
  if (!def) return { ok: false, msg: 'Objeto inválido' };
  if (getItemCount(inv.bag, itemId) <= 0) return { ok: false, msg: `No tenés ${def.name}` };

  if (def.category === 'weapon') {
    const target = inv.equippedWeapon === itemId ? null : itemId;
    // Cambiar de arma cambia el tope de carga: si con la nueva quedarías por encima, no se cambia.
    if (player) {
      const curW = getCarryWeight(inv);
      const newCap = getCarryCapacityWithWeapon(player, target);
      if (curW > newCap) return { ok: false, overweight: true, msg: weaponSwapBlockedMsg(inv, player, target) };
    }
    if (!target) {
      inv.equippedWeapon = null;
      return { ok: true, msg: `Guardaste ${def.icon} ${def.name}` };
    }
    inv.equippedWeapon = itemId;
    const bonus = getWeaponCarryBonusById(itemId);
    const bonusTxt = bonus > 0 ? ` (+${bonus} ⚖️ de carga)` : ' (sin bono de carga)';
    return { ok: true, msg: `Equipaste ${def.icon} ${def.name}${bonusTxt}` };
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
  const def = ITEMS[recipe.outputId || recipe.id];
  if (recipe.craftCat) return recipe.craftCat;
  if (recipe.trade === 'textil') return 'textil';
  if (recipe.trade === 'leatherwork') return 'leatherwork';
  if (recipe.trade === 'cooking') return 'cooking';
  if (recipe.trade === 'alchemy' || def?.weaponType === 'nature' || def?.weaponType === 'arcane') return 'alchemy';
  if (def?.category === 'tool') return 'tools';
  return 'equipment';
}

/* Bono de poder mágico por piezas textiles equipadas (túnica y capucha de lino). */
export function getSpellPowerBonus(inv) {
  if (!inv) return 0;
  ensureInventorySlots(inv);
  let total = 0;
  for (const key of ['equippedHead', 'equippedArmor', 'equippedLegs', 'equippedBoots']) {
    const id = inv[key];
    if (id && ITEMS[id]?.spellPower) total += ITEMS[id].spellPower;
  }
  return total;
}

/* Bono de arquería por piezas de cuero reforzado equipadas (coleto y capucha). */
export function getRangedPowerBonus(inv) {
  if (!inv) return 0;
  ensureInventorySlots(inv);
  let total = 0;
  for (const key of ['equippedHead', 'equippedArmor', 'equippedLegs', 'equippedBoots']) {
    const id = inv[key];
    if (id && ITEMS[id]?.rangedPower) total += ITEMS[id].rangedPower;
  }
  return total;
}

/* Peso de la armadura pesada: cada punto de `armorSlow` resta 1% a la cadencia de paso
   (tope 15%). El set completo de placas suma 18 (coraza 5, yelmo 2, grebas 3, botas 3, escudo 5),
   así que con el set puesto el tope del 15% ya se alcanza.
   El peso de carga de cada ítem va aparte en `weight` (ver getCarryWeight). */
export const ARMOR_WEIGHT_STEP_SLOW = 0.01;
export const ARMOR_WEIGHT_MAX_SLOW = 0.15;
export function getArmorWeight(inv) {
  if (!inv) return 0;
  ensureInventorySlots(inv);
  let total = 0;
  for (const key of ['equippedHead', 'equippedArmor', 'equippedLegs', 'equippedBoots', 'equippedShield']) {
    const id = inv[key];
    if (id && ITEMS[id]?.armorSlow) total += ITEMS[id].armorSlow;
  }
  return total;
}
export function getArmorWeightSlow(inv) {
  return Math.min(ARMOR_WEIGHT_MAX_SLOW, getArmorWeight(inv) * ARMOR_WEIGHT_STEP_SLOW);
}
