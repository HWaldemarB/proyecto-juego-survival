/**
 * Exportar / importar partida entre tótems (o entre celular y compu).
 *
 * Cada tótem vive en una dirección distinta, así que el guardado de localStorage
 * no viaja solo de uno a otro. Este módulo convierte el guardado en un código de
 * texto que se puede copiar, compartir o bajar como archivo, y lo vuelve a leer
 * con validación antes de reemplazar la partida.
 *
 * Formato del código (una sola línea, sin espacios):
 *   ATLASRPG2:<Z|P>:<checksum>:<largo>:<datos>
 *     Z = JSON comprimido con deflate-raw (CompressionStream), P = JSON plano en base64url.
 *     checksum = FNV-1a de 32 bits en hex del JSON original (detecta copias cortadas o cambiadas).
 *     largo = cuántos caracteres mide <datos> (para decir exactamente cuántos faltan si se corta).
 *     datos = base64url (letras, números, - y _; sin = ni + ni /).
 *   Los códigos viejos ATLASRPG1:<Z|P>:<checksum>:<datos> se siguen leyendo igual.
 *
 * La lectura es tolerante a lo que suele pasar al copiar y pegar en el celular:
 * texto alrededor del código, saltos de línea y espacios adentro, comillas
 * tipográficas, guiones largos (– —) en lugar de - y _, mayúsculas/minúsculas en
 * el prefijo o el modo, caracteres invisibles y el código pegado dos veces.
 */
import { SAVE_VERSION, WORLD_SIG } from './storage.js';
export const TRANSFER_PREFIX = 'ATLASRPG2';
const LEGACY_PREFIX = 'ATLASRPG1';
const IMPORT_FLAG_KEY = 'atlas_mundo_rpg_import_ok';
const MAX_TRIM_TRIES = 80;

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
    const body = bytesToB64Url(data);
    const code = `${TRANSFER_PREFIX}:${usePacked ? 'Z' : 'P'}:${checksum}:${body.length}:${body}`;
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

/** Números con separador de miles rioplatense (1.234). */
function fmtNum(n) {
  try { return Number(n).toLocaleString('es-AR'); } catch (err) { return String(n); }
}

/**
 * Limpia lo que suele meter el portapapeles del celular: caracteres invisibles,
 * espacios raros, comillas tipográficas y guiones largos o bajos tipográficos.
 */
export function normalizeCodeText(text) {
  let s = String(text == null ? '' : text);
  // Invisibles: ancho cero, BOM, guion blando, marcas de dirección.
  s = s.replace(/[\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/g, '');
  // Espacios raros → espacio común.
  s = s.replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ');
  // Comillas tipográficas, angulares y acentos sueltos → nada.
  s = s.replace(/[\u2018\u2019\u201A\u201B\u201C\u201D\u201E\u201F\u00AB\u00BB\u2039\u203A`´]/g, '');
  // Guiones largos, medios y menos → guion común; bajo tipográfico → _.
  s = s.replace(/[\u2010-\u2015\u2212\u2043\uFE58\uFE63\uFF0D]/g, '-');
  s = s.replace(/\uFF3F/g, '_');
  // Viñetas sueltas.
  s = s.replace(/[\u2022\u00B7\u2219\u22C5]/g, '');
  return s;
}

/**
 * Busca en el texto el (o los) candidatos a código: arranca en ATLASRPG1/2 (sin
 * importar mayúsculas) y junta letras, números, : - _ salteando espacios y
 * saltos de línea interiores. Si después del código hay más texto pegado, también
 * devuelve los recortes posibles (del más largo al más corto) para probarlos.
 */
export function scanSaveTokens(text) {
  const s = normalizeCodeText(text);
  const idx = s.search(/atlasrpg[12]/i);
  if (idx < 0) return [];
  let cur = '';
  const cuts = [];
  for (let i = idx; i < s.length; i++) {
    const ch = s[i];
    if (/[A-Za-z0-9_:-]/.test(ch)) { cur += ch; continue; }
    if (/\s/.test(ch)) { if (cur) cuts.push(cur.length); continue; }
    break;
  }
  if (!cur) return [];
  const out = [cur];
  for (let k = cuts.length - 1; k >= 0 && out.length <= MAX_TRIM_TRIES; k--) {
    const n = cuts[k];
    if (n > 0 && n < cur.length) out.push(cur.slice(0, n));
  }
  return out;
}

/** Lee un candidato a código ya limpio. Devuelve { ok, payload, summary, packed } o { ok:false, code, error }. */
async function decodeToken(tok) {
  const m = /^ATLASRPG([12]):([A-Za-z]):([0-9a-fA-F]{8}):(?:([0-9]{1,9}):)?([A-Za-z0-9_-]+)$/i.exec(tok);
  const bodyGuess = tok.slice(tok.lastIndexOf(':') + 1);
  if (!m) {
    if (bodyGuess.length > 40 && bodyGuess === bodyGuess.toLowerCase() && /[a-z]/.test(bodyGuess)) {
      return { ok: false, code: 'case', error: 'Parece que el código se pasó todo a minúsculas. El código distingue mayúsculas de minúsculas: copialo de nuevo sin retocarlo.' };
    }
    return {
      ok: false, code: 'format',
      error: `El código no tiene el formato esperado (llegaron ${fmtNum(tok.length)} caracteres). Tiene que empezar con ATLASRPG2: y seguir entero, sin cortar el final. Copialo de nuevo desde el tótem que lo generó.`
    };
  }
  const version = m[1];
  const mode = m[2].toUpperCase();
  const checksum = m[3].toLowerCase();
  const lenStr = m[4];
  const body = m[5];
  // Un código real (base64url de 2.900+ caracteres) nunca queda todo en minúsculas:
  // si pasó, el portapapeles o el teclado lo pasaron a minúsculas y no se puede leer.
  if (body.length > 40 && body === body.toLowerCase() && /[a-z]/.test(body)) {
    return { ok: false, code: 'case', error: 'Parece que el código se pasó todo a minúsculas. El código distingue mayúsculas de minúsculas: copialo de nuevo sin retocarlo (no lo escribas a mano).' };
  }
  if (mode !== 'Z' && mode !== 'P') {
    return { ok: false, code: 'format', error: `El código tiene un modo desconocido («${m[2]}»). Copialo de nuevo entero desde el tótem que lo generó.` };
  }
  // Códigos v2: el largo de los datos viene en el propio código, así sabemos cuánto falta.
  if (lenStr != null) {
    const expected = Number(lenStr);
    if (body.length < expected) {
      return {
        ok: false, code: 'truncated',
        error: `El código llegó cortado: tiene ${fmtNum(body.length)} de ${fmtNum(expected)} caracteres de datos, faltan ${fmtNum(expected - body.length)}. Volvé a copiarlo entero, desde ATLASRPG2: hasta el final.`
      };
    }
    if (body.length > expected) {
      return {
        ok: false, code: 'extra',
        error: `Al código le sobran ${fmtNum(body.length - expected)} caracteres al final (tiene ${fmtNum(body.length)} y debería tener ${fmtNum(expected)}). Revisá que no se haya pegado dos veces o que no tenga texto pegado al final.`
      };
    }
  } else if (body.length % 4 === 1) {
    return { ok: false, code: 'truncated', error: `El código llegó cortado (tiene ${fmtNum(body.length)} caracteres de datos y el final quedó incompleto). Volvé a copiarlo entero.` };
  }
  let raw;
  try {
    const bytes = b64UrlToBytes(body);
    raw = mode === 'Z' ? await inflateRaw(bytes) : bytes;
  } catch (err) {
    if (lenStr != null) {
      return { ok: false, code: 'decode', error: `El código está completo (${fmtNum(body.length)} caracteres) pero no se pudo reconstruir la partida: puede que alguna letra se haya cambiado al copiar. Copialo de nuevo desde el tótem que lo generó.` };
    }
    return { ok: false, code: 'decode', error: `No se pudo reconstruir la partida: el código llegó con ${fmtNum(tok.length)} caracteres y parece cortado o dañado. Copialo de nuevo, entero.` };
  }

  if (fnv1a(raw) !== checksum) {
    if (lenStr != null) {
      return { ok: false, code: 'checksum', error: `El código está completo (${fmtNum(body.length)} caracteres) pero no coincide la verificación: alguna letra se cambió al copiar. Copialo de nuevo desde el tótem que lo generó.` };
    }
    return { ok: false, code: 'checksum', error: `El código está dañado o incompleto (llegaron ${fmtNum(tok.length)} caracteres y no coincide la verificación). Copialo de nuevo, entero, sin cortar el final.` };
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

/**
 * Lee un código (o el texto de un archivo .txt/.json) y devuelve la partida validada.
 * Acepta texto alrededor, espacios, saltos de línea, comillas tipográficas, guiones
 * largos, mayúsculas/minúsculas en el prefijo y el código pegado dos veces.
 * Devuelve { ok:true, payload, summary, packed } o { ok:false, code, error }.
 */
export async function decodeSaveCode(text) {
  const rawText = String(text == null ? '' : text);
  if (!rawText.trim()) return { ok: false, code: 'empty', error: 'Pegá un código de partida o elegí un archivo.' };
  const norm = normalizeCodeText(rawText);
  const clean = norm.trim().replace(/^["'`]+|["'`]+$/g, '').trim();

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

  const tokens = scanSaveTokens(rawText);
  if (!tokens.length) {
    if (/atlasrpg/i.test(norm)) {
      return { ok: false, code: 'format', error: `El código no tiene el formato esperado (llegaron ${fmtNum(norm.trim().length)} caracteres). Tiene que empezar con ATLASRPG2: y seguir entero.` };
    }
    return { ok: false, code: 'format', error: `Ese texto no es un código de partida de Atlas RPG (tiene que empezar con ${TRANSFER_PREFIX}: o ${LEGACY_PREFIX}:).` };
  }
  let firstErr = null;
  for (const tok of tokens) {
    const res = await decodeToken(tok);
    if (res.ok) return res;
    if (!firstErr) firstErr = res;
  }
  return firstErr;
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
