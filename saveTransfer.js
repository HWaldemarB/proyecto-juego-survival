/**
 * Exportar / importar partida entre tótems (o entre celular y compu).
 *
 * Cada tótem vive en una dirección distinta, así que el guardado de localStorage
 * no viaja solo de uno a otro. Este módulo convierte el guardado en un código de
 * texto que se puede copiar, compartir o bajar como archivo, y lo vuelve a leer
 * con validación antes de reemplazar la partida.
 *
 * Formato del código (una sola línea, sin espacios):
 *   ATLASRPG1:<Z|P>:<checksum>:<datos>
 *     Z = JSON comprimido con deflate-raw (CompressionStream), P = JSON plano en base64url.
 *     checksum = FNV-1a de 32 bits en hex del JSON original (detecta copias cortadas).
 *     datos = base64url (letras, números, - y _; sin = ni + ni /).
 */
import { SAVE_VERSION, WORLD_SIG } from './storage.js';

export const TRANSFER_PREFIX = 'ATLASRPG1';
const IMPORT_FLAG_KEY = 'atlas_mundo_rpg_import_ok';

function fnv1a(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

function bytesToB64Url(bytes) {
  let bin = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64UrlToBytes(text) {
  const clean = text.replace(/-/g, '+').replace(/_/g, '/');
  const pad = clean.length % 4 ? '='.repeat(4 - (clean.length % 4)) : '';
  const bin = atob(clean + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

async function deflateRaw(bytes) {
  if (typeof CompressionStream !== 'function') return null;
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  } catch (err) {
    return null;
  }
}

async function inflateRaw(bytes) {
  if (typeof DecompressionStream !== 'function') throw new Error('sin DecompressionStream');
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Resumen corto de una partida para mostrar antes de importar. */
export function summarizeSavePayload(data) {
  if (!data || typeof data !== 'object') return null;
  const p = data.player || {};
  const inv = data.inventory || {};
  const bag = inv.bag && typeof inv.bag === 'object' ? Object.values(inv.bag).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
  const totalMinutes = Number(data.time && data.time.totalMinutes) || 0;
  const day = Math.floor(totalMinutes / 1440) + 1;
  const mounts = data.mounts && Array.isArray(data.mounts.owned) ? data.mounts.owned.length : 0;
  return {
    name: p.name || 'Explorador',
    level: Number(p.level) || 1,
    day,
    gold: Number(inv.gold) || 0,
    bagCount: bag,
    mounts,
    savedAt: Number(data.savedAt) || 0
  };
}

/**
 * Arma el código exportable a partir del guardado (payload de buildSavePayload).
 * Devuelve { ok, code, chars, jsonBytes, packed } o { ok:false, error }.
 */
export async function encodeSaveCode(payload) {
  try {
    const json = JSON.stringify(payload);
    const raw = new TextEncoder().encode(json);
    const packedBytes = await deflateRaw(raw);
    const usePacked = Boolean(packedBytes) && packedBytes.length < raw.length;
    const data = usePacked ? packedBytes : raw;
    const checksum = fnv1a(raw);
    const code = `${TRANSFER_PREFIX}:${usePacked ? 'Z' : 'P'}:${checksum}:${bytesToB64Url(data)}`;
    return { ok: true, code, chars: code.length, jsonBytes: raw.length, packed: usePacked };
  } catch (err) {
    return { ok: false, error: 'No se pudo generar el código: ' + String(err && err.message ? err.message : err) };
  }
}

function validatePayload(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { ok: false, code: 'corrupt', error: 'El código no contiene una partida válida.' };
  }
  if (data.version !== SAVE_VERSION) {
    return {
      ok: false, code: 'version',
      error: `El código es de otra versión del juego (versión ${data.version ?? '?'}; este tótem usa la ${SAVE_VERSION}). No se puede cargar acá.`
    };
  }
  if (data.worldSig !== WORLD_SIG) {
    return {
      ok: false, code: 'version',
      error: 'El código es de otro mundo o de una versión distinta del mapa, así que no es compatible con este tótem.'
    };
  }
  if (!data.player || !data.inventory || !data.time) {
    return { ok: false, code: 'corrupt', error: 'A la partida le faltan datos (personaje, mochila o reloj). El código puede estar dañado.' };
  }
  return { ok: true };
}

/**
 * Lee un código (o el texto de un archivo .txt/.json) y devuelve la partida validada.
 * Acepta espacios, saltos de línea, comillas o el código con el prefijo repetido,
 * porque en el celular el portapapeles a veces agrega basura.
 * Devuelve { ok:true, payload, summary, packed } o { ok:false, code, error }.
 */
export async function decodeSaveCode(text) {
  let clean = String(text == null ? '' : text).trim();
  if (!clean) return { ok: false, code: 'empty', error: 'Pegá un código de partida o elegí un archivo.' };
  // Si pegaron un archivo con comillas o el contenido de un JSON crudo, lo toleramos.
  clean = clean.replace(/^["'`]+|["'`]+$/g, '').trim();

  // Camino alternativo: un guardado JSON crudo (por ejemplo el archivo de backup).
  if (clean.startsWith('{')) {
    try {
      const data = JSON.parse(clean);
      const v = validatePayload(data);
      if (!v.ok) return v;
      return { ok: true, payload: data, summary: summarizeSavePayload(data), packed: false };
    } catch (err) {
      return { ok: false, code: 'decode', error: 'El texto parece un JSON pero está incompleto o dañado.' };
    }
  }

  const compact = clean.replace(/\s+/g, '');
  const parts = compact.split(':');
  if (parts.length < 4 || parts[0].toUpperCase() !== TRANSFER_PREFIX) {
    return { ok: false, code: 'format', error: 'Ese texto no es un código de partida de Atlas RPG (debe empezar con ATLASRPG1:).' };
  }
  const mode = parts[1].toUpperCase();
  const checksum = parts[2].toLowerCase();
  const body = parts.slice(3).join(':');
  if ((mode !== 'Z' && mode !== 'P') || !/^[0-9a-f]{8}$/.test(checksum) || !/^[A-Za-z0-9_-]+$/.test(body)) {
    return { ok: false, code: 'format', error: 'El código está incompleto o tiene caracteres de más. Copialo entero y volvé a intentar.' };
  }

  let raw;
  try {
    const bytes = b64UrlToBytes(body);
    if (mode === 'Z') {
      raw = await inflateRaw(bytes);
    } else {
      raw = bytes;
    }
  } catch (err) {
    return { ok: false, code: 'decode', error: 'No se pudo descomprimir el código. Puede estar cortado o dañado al copiar.' };
  }

  if (fnv1a(raw) !== checksum) {
    return { ok: false, code: 'checksum', error: 'El código está dañado o incompleto (no coincide la verificación). Copialo de nuevo, entero, sin cortar el final.' };
  }

  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(raw));
  } catch (err) {
    return { ok: false, code: 'decode', error: 'El código se leyó pero la partida adentro está dañada.' };
  }
  const v = validatePayload(data);
  if (!v.ok) return v;
  return { ok: true, payload: data, summary: summarizeSavePayload(data), packed: mode === 'Z' };
}

/** Deja marcado que la partida se acaba de importar (para avisar después de recargar). */
export function markImportDone(summary) {
  try {
    sessionStorage.setItem(IMPORT_FLAG_KEY, JSON.stringify(summary || {}));
  } catch (err) { /* sin sessionStorage: no pasa nada */ }
}

/** Devuelve el resumen de la importación recién hecha (o null) y limpia la marca. */
export function consumeImportDone() {
  try {
    const raw = sessionStorage.getItem(IMPORT_FLAG_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(IMPORT_FLAG_KEY);
    return JSON.parse(raw);
  } catch (err) {
    return null;
  }
}
