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
  const dir = ['N', 'S', 'E', 'W'].includes(player.dir) ? player.dir : 'S';
  const isSide = dir === 'E' || dir === 'W';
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
