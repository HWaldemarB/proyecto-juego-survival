/**
 * Pistas y descubrimiento de las monturas especiales (hoja de ruta, sección C, punto 13).
 *
 * Cada montura especial vive en un solo lugar del mundo (un claro, un cubil, un risco), y
 * encontrarlo en un mapa tan grande es otra cosa. Este registro es la lista curada de esos
 * lugares: qué montura vive ahí, cómo se llama el lugar, dónde queda (con un punto de
 * referencia claro y una dirección) y de qué color se marca en el minimapa.
 *
 * El jugador consigue la pista al PREGUNTAR por la montura (a Ramón, el caballerizo de
 * Puerto Alba, o desde la pantalla 🐎 Monturas) y, cuando llega al lugar, queda DESCUBIERTO
 * y marcado en el minimapa. Sirve para las cuatro monturas especiales actuales y para las
 * que vengan: alcanza con sumar una entrada a MOUNT_SITES con el id de la zona.
 *
 * El estado vive en `state.hints = { asked: { <idSitio>: true }, found: { <idSitio>: true } }`
 * y viaja en el guardado y en exportar/importar partida (los guardados viejos sin `hints`
 * arrancan sin pistas ni lugares descubiertos).
 */
import { TILE_METERS } from './config.js';

/** Los lugares de las monturas especiales, uno por montura. */
export const MOUNT_SITES = [
  {
    id: 'claro_lobo_negro',
    zoneId: 'claro_lobo_negro',
    kind: 'blackwolf',
    mountName: 'Lobo negro',
    mountArticle: 'el',
    name: 'Claro del Lobo Negro',
    article: 'el',
    icon: '🐺',
    color: '#a855f7',
    lat: 62.040702, lon: 19.992812,
    region: 'Yunque Oscuro · Taiga Boreal',
    landmark: 'el Lago Negro',
    hint: 'En la taiga del Yunque Oscuro, al nordeste del mapa, está el Lago Negro (aguas negras y profundas, con salmones). En su orilla NORTE arranca un sendero entre los pinos: seguilo recto hacia el norte unas 15 casillas y llegás a un claro escondido, con huellas enormes y huesos pelados. Ahí vive la manada de lobos negros.'
  },
  {
    id: 'cubil_oso_cumbres',
    zoneId: 'cubil_oso_cumbres',
    kind: 'peakbear',
    mountName: 'Oso de las Cumbres',
    mountArticle: 'el',
    name: 'Cubil del Oso de las Cumbres',
    article: 'el',
    icon: '🐻',
    color: '#f97316',
    lat: 38.001617, lon: -107.996409,
    region: 'Pico de Hierro · Alta Montaña',
    landmark: 'el campamento de Pico de Hierro',
    hint: 'En Pico de Hierro, parado en el campamento de la Alta Montaña, mirá hacia el NORDESTE: el sendero sale a unas 9 casillas al este y 5 al norte, y sube en diagonal unas 14 casillas más (en total unos 360 m) hasta un cubil de roca cercado por paredones, con huellas enormes. Ahí vive el oso de las cumbres.'
  },
  {
    id: 'risco_cabra_montesa',
    zoneId: 'risco_cabra_montesa',
    kind: 'mountaingoat',
    mountName: 'Cabra montesa',
    mountArticle: 'la',
    name: 'Risco de la Cabra',
    article: 'el',
    icon: '🐐',
    color: '#22d3ee',
    lat: -31.995553, lon: -68.648570,
    region: 'Forja Alta · Alta Montaña',
    landmark: 'el camino del norte de Forja Alta',
    hint: 'Desde el centro de Forja Alta subí por el camino del NORTE unas 24 casillas, hasta donde termina el camino: ahí arranca un sendero que trepa hacia el nordeste (unas 9 casillas al este y 9 al norte) hasta una repisa de roca alta colgada sobre el pueblo, con paredones por todos lados. Ahí vive la cabra montesa.'
  },
  {
    id: 'claro_ciervo_blanco',
    zoneId: 'claro_ciervo_blanco',
    kind: 'whitehart',
    mountName: 'Ciervo blanco',
    mountArticle: 'el',
    name: 'Claro del Ciervo Blanco',
    article: 'el',
    icon: '🦌',
    color: '#fb7185',
    lat: -4.515294, lon: -56.003177,
    region: 'Lórien del Sur · Bosque Estacional',
    landmark: 'el Lago Espejo de Lórien',
    hint: 'En Lórien del Sur está el Lago Espejo, el lago del bosque élfico. Desde su orilla SUR baja un sendero angosto y recto hacia el sur unas 17 casillas (unos 250 m), entre árboles cada vez más tupidos, hasta un claro redondo rodeado de árboles. Ahí espera, solo, el ciervo blanco gigante.'
  }
];

/** Estado nuevo: pistas pedidas y lugares descubiertos (todo vacío al empezar). */
export function createMountHints() {
  return { asked: {}, found: {} };
}

/** Normaliza `state.hints` (guardados viejos sin el campo, o con basura). */
export function ensureMountHints(state) {
  if (!state.hints || typeof state.hints !== 'object') state.hints = createMountHints();
  const h = state.hints;
  if (!h.asked || typeof h.asked !== 'object') h.asked = {};
  if (!h.found || typeof h.found !== 'object') h.found = {};
  return h;
}

/** Sanea lo que viene del guardado: sólo cuentas booleanas de sitios conocidos. */
export function sanitizeMountHints(raw) {
  const out = createMountHints();
  if (!raw || typeof raw !== 'object') return out;
  for (const site of MOUNT_SITES) {
    if (raw.asked && raw.asked[site.id] === true) out.asked[site.id] = true;
    if (raw.found && raw.found[site.id] === true) {
      out.found[site.id] = true;
      out.asked[site.id] = true; // si lo encontró, la pista ya la tiene
    }
  }
  return out;
}

/** Busca un sitio por el id de su zona. */
export function mountSiteById(id) {
  return MOUNT_SITES.find(s => s.id === id || s.zoneId === id) || null;
}

/** Sitio de montura especial que corresponde a una zona de getZoneAt (o null). */
export function getMountSiteForZone(zone) {
  if (!zone) return null;
  const ids = [zone.gladeId, zone.cubilId, zone.riscoId, zone.hartId].filter(Boolean);
  // También por la clave de la zona: "glade:<id>:0", "cubil:<id>:0", "risco:<id>:0", "hart:<id>:0".
  const parts = String(zone.key || '').split(':');
  if (parts.length >= 2 && ['glade', 'cubil', 'risco', 'hart'].includes(parts[0])) ids.push(parts[1]);
  for (const id of ids) {
    const site = mountSiteById(id);
    if (site) return site;
  }
  return null;
}

/** Busca el sitio de una montura especial por su tipo (kind de MOUNT_SPECS). */
export function getMountSiteByKind(kind) {
  return MOUNT_SITES.find(s => s.kind === kind) || null;
}

/** ¿Ya le preguntaron por esta montura? */
export function isMountSiteAsked(state, site) {
  const h = ensureMountHints(state);
  return Boolean(site && h.asked[site.id]);
}

/** Marca la pista como pedida. Devuelve true si es la primera vez. */
export function markMountSiteAsked(state, site) {
  if (!site) return false;
  const h = ensureMountHints(state);
  if (h.asked[site.id]) return false;
  h.asked[site.id] = true;
  return true;
}

/** Marca todas las pistas como pedidas. Devuelve las que se pidieron recién. */
export function markAllMountSitesAsked(state) {
  const fresh = [];
  for (const site of MOUNT_SITES) {
    if (markMountSiteAsked(state, site)) fresh.push(site);
  }
  return fresh;
}

/** ¿Ya descubrió el lugar (pisó la zona)? */
export function isMountSiteFound(state, site) {
  const h = ensureMountHints(state);
  return Boolean(site && h.found[site.id]);
}

/** Marca el lugar como descubierto. Devuelve true si es la primera vez. */
export function markMountSiteFound(state, site) {
  if (!site) return false;
  const h = ensureMountHints(state);
  if (h.found[site.id]) return false;
  h.found[site.id] = true;
  h.asked[site.id] = true;
  return true;
}

/** Los lugares ya descubiertos (para el minimapa). */
export function foundMountSites(state) {
  const h = ensureMountHints(state);
  return MOUNT_SITES.filter(site => h.found[site.id] === true);
}

/** Texto de la pista. Si un sitio futuro no la trae escrita, se arma con su descripción. */
export function mountSiteHint(site) {
  if (!site) return '';
  if (site.hint) return site.hint;
  if (site.tagline) return `${site.tagline}${site.region ? ` (${site.region})` : ''}`;
  return 'Nadie sabe bien dónde queda: preguntá por la zona.';
}

/** Posición del sitio en casillas locales (x al este, y al sur), relativas al origen local. */
export function mountSiteTilePos(state, site) {
  const origin = state.localOrigin;
  const mpd = (Math.PI * 6371000) / 180;
  const cos = Math.max(0.05, Math.cos((origin.lat * Math.PI) / 180));
  const northM = (site.lat - origin.lat) * mpd;
  const eastM = (site.lon - origin.lon) * mpd * cos;
  return { x: eastM / TILE_METERS, y: -northM / TILE_METERS };
}
