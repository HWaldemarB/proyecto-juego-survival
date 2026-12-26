/**
 * Catálogo central de recursos del mapa (preparado para asignar cantidades/drop tables en el RPG).
 */
export const RESOURCE_CATALOG = {
  madera_roble: { id: 'madera_roble', name: 'Madera de Roble', category: 'Madera' },
  madera_abedul: { id: 'madera_abedul', name: 'Madera de Abedul', category: 'Madera' },
  madera_pino: { id: 'madera_pino', name: 'Madera de Pino', category: 'Madera' },
  madera_palma: { id: 'madera_palma', name: 'Madera de Palma', category: 'Madera' },
  madera_pantano: { id: 'madera_pantano', name: 'Madera de Sauce', category: 'Madera' },
  madera_acacia: { id: 'madera_acacia', name: 'Madera de Acacia', category: 'Madera' },
  roca_superficie: { id: 'roca_superficie', name: 'Piedra / Granito', category: 'Mineral' },
  ramita_suelo: { id: 'ramita_suelo', name: 'Ramitas Caídas', category: 'Madera' },
  piedrita_suelo: { id: 'piedrita_suelo', name: 'Piedritas Sueltas', category: 'Mineral' },
  mineral_cordillera: { id: 'mineral_cordillera', name: 'Veta Mineral de Altura', category: 'Mineral' },
  bayas_silvestres: { id: 'bayas_silvestres', name: 'Bayas Silvestres', category: 'Alimento' },
  hongo_humedo: { id: 'hongo_humedo', name: 'Hongo Comestible', category: 'Alimento' },
  junco_fibra: { id: 'junco_fibra', name: 'Juncos / Fibra Vegetal', category: 'Fibra' },
  algodon_silvestre: { id: 'algodon_silvestre', name: 'Algodón Silvestre', category: 'Fibra' },
  lino_silvestre: { id: 'lino_silvestre', name: 'Lino en Flor', category: 'Fibra' },
  pulpa_cactus: { id: 'pulpa_cactus', name: 'Pulpa de Cactus (Agua)', category: 'Alimento' },
  agua_dulce: { id: 'agua_dulce', name: 'Agua Dulce', category: 'Agua' },
  sal_marina: { id: 'sal_marina', name: 'Agua Salada / Pesca', category: 'Agua' }
};

export function getTileResource(tile) {
  if (tile.isRiver || tile.isLake) return RESOURCE_CATALOG.agua_dulce;
  if (tile.elev <= 0 && !tile.isAnomaly) return RESOURCE_CATALOG.sal_marina;

  switch (tile.feature) {
    case 'tree': return RESOURCE_CATALOG.madera_roble;
    case 'birch': return RESOURCE_CATALOG.madera_abedul;
    case 'pine': return RESOURCE_CATALOG.madera_pino;
    case 'palm': return RESOURCE_CATALOG.madera_palma;
    case 'swampTree': return RESOURCE_CATALOG.madera_pantano;
    case 'acacia': return RESOURCE_CATALOG.madera_acacia;
    case 'rock':
      return tile.elev > 0.35 ? RESOURCE_CATALOG.mineral_cordillera : RESOURCE_CATALOG.roca_superficie;
    case 'berryBush': return RESOURCE_CATALOG.bayas_silvestres;
    case 'mushroom': return RESOURCE_CATALOG.hongo_humedo;
    case 'reeds': return RESOURCE_CATALOG.junco_fibra;
    case 'cotton': return RESOURCE_CATALOG.algodon_silvestre;
    case 'flax': return RESOURCE_CATALOG.lino_silvestre;
    case 'cactus': return RESOURCE_CATALOG.pulpa_cactus;
    case 'twig': return RESOURCE_CATALOG.ramita_suelo;
    case 'pebble': return RESOURCE_CATALOG.piedrita_suelo;
    default: return null;
  }
}
