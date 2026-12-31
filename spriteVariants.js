import {
  CHARACTER_LAYER_VARIANTS,
  getCharacterLayerCanvas,
  getCharacterSpriteCanvas
} from './spriteLayers.js';

const APPEARANCE_VARIANT_SET = new Set(CHARACTER_LAYER_VARIANTS);
const LAYER_FADE_MS = 260;
const lastAppearanceByPlayer = new WeakMap();
const fadeStartByPlayer = new WeakMap();

function nowMs() {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function prefersReducedMotion() {
  return typeof window !== 'undefined'
    && typeof window.matchMedia === 'function'
    && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Indica si la capa todavía está entrando sobre la base, para que el bucle siga redibujando. */
export function isCharacterLayerTransitionActive(player) {
  if (!player || !fadeStartByPlayer.has(player)) return false;
  if (nowMs() - fadeStartByPlayer.get(player) >= LAYER_FADE_MS) {
    fadeStartByPlayer.delete(player);
    return false;
  }
  return true;
}

function drawNightLantern(ctx, px, py, s, dir, appearance) {
  const scale = s / 32;
  const facesForward = dir === 'S' || dir === 'E';
  // La linterna va en la mano libre: el escudo y las armas ocupan el otro lado.
  const lampOnRight = (appearance === 'base' || appearance === 'tank') ? facesForward : !facesForward;
  const x = px + (lampOnRight ? 24.4 : 4.6) * scale;
  const y = py + 18.3 * scale;
  ctx.fillStyle = 'rgba(250, 204, 21, 0.14)';
  ctx.beginPath();
  ctx.ellipse(x + 1.6 * scale, y + 2.1 * scale, 4.6 * scale, 5.2 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6b4b33';
  ctx.fillRect(x + 1 * scale, y - 0.7 * scale, 1.4 * scale, 0.9 * scale);
  ctx.fillStyle = '#4a3523';
  ctx.fillRect(x + 0.6 * scale, y, 2 * scale, 0.6 * scale);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + 0.8 * scale, y + 0.6 * scale, 1.6 * scale, 2.5 * scale);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 1.2 * scale, y + 1 * scale, 0.8 * scale, 1.4 * scale);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 0.8 * scale, y + 3.1 * scale, 1.6 * scale, 0.5 * scale);
}

/**
 * Devuelve -1, 0 o 1 según el momento del paso: las piernas se alternan
 * durante el desplazamiento y vuelven a la pose neutra al detenerse.
 */
function getWalkStride(player, now = nowMs()) {
  if (!player || typeof player.moveAnimStart !== 'number') return 0;
  const duration = player.moveAnimMs || 150;
  const elapsed = now - player.moveAnimStart;
  if (elapsed < 0 || elapsed >= duration) return 0;
  const progress = elapsed / duration;
  const steps = Number(player.steps) || 0;
  return Math.round(Math.sin((steps + progress) * Math.PI));
}

/* --- Jinete sentado de perfil -------------------------------------------
 * A pie, de perfil, el personaje muestra las dos piernas del mismo lado, una al
 * lado de la otra y estiradas. Montado se dibuja sentado: se recorta el sprite
 * en la cadera (fila 22,4) y se le pinta encima la pierna del lado de la camara,
 * doblada y recogida: el muslo sale de la cadera hacia adelante, la rodilla
 * queda sobre el lomo y la bota cuelga con la vuelta clara y la puntera hacia
 * adelante. La pierna del lado lejano queda tapada por el cuerpo del animal en
 * esta perspectiva (se probo dibujarla y se leia como un bulto sobre el lomo).
 * El dibujo es arte pixel en la grilla de 32 del personaje, perfil mirando al
 * este; el oeste lo refleja. Leyenda: . nada · h tela clara · c tela ·
 * u vuelta de la bota · b bota · t puntera.
 * ---------------------------------------------------------------------- */
const SEATED_NEAR_LEG = {
  gx: 13, gy: 19,
  rows: [
    '............',
    '............',
    '...hhhhhh...',
    '...cccccc...',
    '....ccccc...',
    '.....cccc...',
    '.....uuuu...',
    '.....bbbb...',
    '.....bbbb...',
    '.....bbbb...',
    '.....bbbb...',
    '.....bbbb...',
    '.....bbtt...',
    '......tt....'
  ]
};
const seatedPaletteCache = new Map();

/** Colores de la pierna tomados del propio sprite: sirven para las cinco apariencias. */
function getSeatedLegPalette(archetype) {
  if (seatedPaletteCache.has(archetype)) return seatedPaletteCache.get(archetype);
  let cloth = [73, 69, 63], clothHi = [95, 90, 81], boot = [41, 39, 36], toe = [61, 56, 50], cuff = [87, 77, 66];
  try {
    const cv = getCharacterSpriteCanvas(archetype, 'E', 0);
    const c = cv.getContext('2d');
    const at = (x, y) => {
      const d = c.getImageData(x, y, 1, 1).data;
      return d[3] < 128 ? null : [d[0], d[1], d[2]];
    };
    cloth = at(14, 23) || cloth;
    clothHi = at(17, 23) || clothHi;
    boot = at(14, 27) || boot;
    cuff = at(18, 26) || at(14, 26) || cuff;
    toe = at(20, 28) || cuff;
  } catch (err) {
    // Sin lectura de pixeles quedan los colores del explorador.
  }
  const palette = { cloth, clothHi, boot, cuff, toe };
  seatedPaletteCache.set(archetype, palette);
  return palette;
}

function rgbCss(c, factor = 1) {
  return `rgb(${Math.round(Math.min(255, c[0] * factor))},${Math.round(Math.min(255, c[1] * factor))},${Math.round(Math.min(255, c[2] * factor))})`;
}

/**
 * Pinta la pierna doblada del jinete en la grilla de 32.
 * Los tonos van un poco mas claros que a pie: la tela apenas destaca, la vuelta
 * de la bota bien clara y la bota aclarada, porque abajo esta el lomo oscuro de
 * la montura y la bota tiene que leerse igual.
 */
function drawSeatedLeg(ctx, px, py, scale, dir, art, palette) {
  const mirror = dir === 'W';
  const colors = {
    h: rgbCss(palette.clothHi, 1.25),
    c: rgbCss(palette.cloth, 1.08),
    u: rgbCss(palette.cuff, 1.9),
    b: rgbCss(palette.boot, 1.55),
    t: rgbCss(palette.toe, 1.9)
  };
  for (let row = 0; row < art.rows.length; row++) {
    const line = art.rows[row];
    for (let col = 0; col < line.length; col++) {
      const ch = line[col];
      if (ch === '.' || ch === ' ') continue;
      const gx = art.gx + col;
      const x0 = mirror ? 32 - gx - 1 : gx;
      ctx.fillStyle = colors[ch] || colors.c;
      ctx.fillRect(px + x0 * scale, py + (art.gy + row) * scale, scale + 0.4, scale + 0.4);
    }
  }
}

/**
 * Dibuja cualquier apariencia del jugador sobre el cuerpo base común.
 * Acepta 'base' (Explorador) o una de las cuatro capas aprobadas.
 * Conserva el rumbo, las armas coherentes, la sombra, el daño y la interfaz.
 */
export function drawCharacterAppearance(ctx, cx, cy, s, player, currTile, isNight, appearance = 'base', opts = null) {
  const archetype = APPEARANCE_VARIANT_SET.has(appearance) ? appearance : 'base';
  // Opciones del que dibuja: al jinete montado no se le pinta sombra propia ni nombre.
  const skipShadow = !!(opts && opts.noShadow);
  const skipLabel = !!(opts && opts.noLabel);
  // Al jinete montado se le recorta lo que queda por debajo de la cadera (fila 22 de la
  // grilla de 32): así se lee sentado en la silla y no parado sobre la montura.
  const dir = ['N', 'S', 'E', 'W'].includes(player.dir) ? player.dir : 'S';
  const isSide = dir === 'E' || dir === 'W';
  // Jinete sentado de perfil: piernas dobladas, una de cada lado de la montura.
  const seated = !!(opts && opts.seated) && isSide;
  const clipRow = opts && typeof opts.clipRow === 'number' ? opts.clipRow : (seated ? 22.4 : null);
  const seatedPalette = seated ? getSeatedLegPalette(archetype) : null;
  const safeSize = Math.max(1, s);
  const u = Math.max(1.6, safeSize / 18);
  const scale = safeSize / 32;
  const now = nowMs();
  const stride = getWalkStride(player, now);
  // Sin salto vertical: el movimiento se ve en las piernas y el vaivén del arma.
  const bob = 0;
  const px = Math.round(cx - safeSize / 2);
  const py = Math.round(cy - safeSize * 0.72 + bob);

  // La capa entra con un fundido breve al cambiar de apariencia. No se guarda nada.
  const previous = lastAppearanceByPlayer.get(player);
  if (previous !== archetype) {
    lastAppearanceByPlayer.set(player, archetype);
    if (archetype !== 'base' && !prefersReducedMotion()) {
      fadeStartByPlayer.set(player, now);
    } else {
      fadeStartByPlayer.delete(player);
    }
  }
  let layerAlpha = 1;
  const fadeStart = fadeStartByPlayer.get(player);
  if (archetype !== 'base' && fadeStart !== undefined) {
    const t = Math.min(1, Math.max(0, (now - fadeStart) / LAYER_FADE_MS));
    if (t >= 1) {
      fadeStartByPlayer.delete(player);
    } else {
      layerAlpha = 1 - Math.pow(1 - t, 3);
    }
  }

  ctx.save();
  if (player.hurtFlashUntil && now < player.hurtFlashUntil) {
    ctx.fillStyle = 'rgba(239, 68, 68, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 1.5, u * 9, u * 11, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (currTile?.isRiver) {
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.85)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 3, u * 6.5, u * 2.5, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    if (!skipShadow) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 4, isSide ? u * 4.8 : u * 5.5, u * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
    }
  }

  ctx.imageSmoothingEnabled = false;
  if (clipRow !== null) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(px - 1, py - 1, safeSize + 2, Math.round((clipRow / 32) * safeSize) + 1);
    ctx.clip();
  }
  if (archetype === 'base' || layerAlpha >= 0.999) {
    ctx.drawImage(getCharacterSpriteCanvas(archetype, dir, stride), px, py, safeSize, safeSize);
  } else {
    // Primero se ve la base común; la capa aparece encima durante el cambio.
    ctx.drawImage(getCharacterSpriteCanvas('base', dir, stride), px, py, safeSize, safeSize);
    ctx.save();
    ctx.globalAlpha = layerAlpha;
    ctx.drawImage(getCharacterLayerCanvas(archetype, dir, stride), px, py, safeSize, safeSize);
    ctx.restore();
  }
  if (clipRow !== null) ctx.restore();
  // La pierna del lado de la cámara va delante de la montura, con la rodilla doblada.
  if (seated) drawSeatedLeg(ctx, px, py, scale, dir, SEATED_NEAR_LEG, seatedPalette);

  if (isNight) drawNightLantern(ctx, px, py, safeSize, dir, archetype);
  ctx.restore();

  if (skipLabel) return;
  // Nombre y barra quedan siempre legibles, sin reflejarse con el personaje.
  ctx.save();
  const nameSize = Math.max(11, Math.round(safeSize * 0.28));
  ctx.font = `bold ${nameSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const barW = Math.max(28, Math.round(safeSize * 0.85));
  const barH = Math.max(3, Math.round(safeSize * 0.08));
  const barX = Math.round(cx - barW / 2);
  const barY = py - Math.max(6, Math.round(safeSize * 0.18));
  ctx.fillStyle = '#000';
  ctx.fillText(player.name, cx + 1, barY - 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(player.name, cx, barY - 4);
  ctx.fillStyle = '#000';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  ctx.fillStyle = '#22c55e';
  const hpRatio = player.maxHp > 0 ? Math.max(0, Math.min(1, player.hp / player.maxHp)) : 0;
  ctx.fillRect(barX, barY, Math.round(barW * hpRatio), barH);
  ctx.restore();
}

/** Compatibilidad: las cuatro variantes se dibujan con el compositor base + capa. */
export function drawCharacterVariant(ctx, cx, cy, s, player, currTile, isNight, archetype) {
  if (!APPEARANCE_VARIANT_SET.has(archetype)) return false;
  drawCharacterAppearance(ctx, cx, cy, s, player, currTile, isNight, archetype);
  return true;
}
