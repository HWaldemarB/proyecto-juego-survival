/**
 * Estado dinámico del mundo separado del personaje y su inventario.
 * Almacena nodos de recursos agotados (con firma de bioma/objeto para validar
 * compatibilidad ante futuros cambios de mapa) y cofres/objetos del mundo.
 */
export function createWorldState() {
  return {
    nodes: {},
    lootedChests: {},
    deadFauna: {}
  };
}

export function isNodeCompatibleWithTile(rec, tile) {
  if (!rec || !tile) return false;
  if (rec.biome && rec.biome !== tile.biome) return false;
  if (rec.feature && rec.feature !== tile.feature) return false;
  return true;
}
