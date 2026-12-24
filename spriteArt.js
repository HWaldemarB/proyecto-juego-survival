/**
 * Módulo de sprites y texturas pixel art estilo Tibia.
 * Árboles más altos que el personaje, flora variada, fauna silvestre y personaje detallado.
 */

import { drawCharacterAppearance } from './spriteVariants.js';

// Dibuja un árbol frondoso grande (~1.7x la altura del personaje) con copa orgánica en capas
export function drawBigTree(ctx, x, y, s, isCold = false) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.42;
  const baseY = y + s * 0.85;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 2, baseY, u * 7, u * 3, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3e2716';
  ctx.fillRect(cx - u * 2, baseY - u * 9, u * 4, u * 9);
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(cx - u * 1.5, baseY - u * 9, u * 2, u * 8.5);
  ctx.fillStyle = '#3e2716';
  ctx.fillRect(cx - u * 3, baseY - u * 1.5, u * 6, u * 1.5);

  const topY = baseY - u * 17;
  const cDark = isCold ? '#1e4234' : '#144520';
  const cMid = isCold ? '#2b614b' : '#1e6930';
  const cLight = isCold ? '#478a6c' : '#349448';
  const cHi = isCold ? '#a7d7c5' : '#5bbd62';

  drawPixelCluster(ctx, cx, topY + u * 4, u, [
    [-7, -2, 14, 7],
    [-8, 0, 16, 4],
    [-5, -4, 10, 3]
  ], cDark);

  drawPixelCluster(ctx, cx - u * 0.5, topY + u * 2.5, u, [
    [-6, -2, 12, 6],
    [-7, 0, 13, 3],
    [-4, -4, 8, 3]
  ], cMid);

  drawPixelCluster(ctx, cx - u * 1.5, topY + u * 1, u, [
    [-4, -2, 8, 4],
    [-5, 0, 7, 2]
  ], cLight);

  ctx.fillStyle = cHi;
  ctx.fillRect(cx - u * 4, topY - u * 0.5, u * 2, u * 1.5);
  ctx.fillRect(cx - u * 1, topY - u * 1.5, u * 2.5, u * 1.5);
  ctx.fillRect(cx + u * 2, topY + u * 1, u * 1.5, u * 1.5);
}

// Abedul claro (~1.65x personaje) con corteza blanca/negra y follaje verde dorado
export function drawBirch(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.44;
  const baseY = y + s * 0.86;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 1.5, baseY, u * 6, u * 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(cx - u * 1.4, baseY - u * 10, u * 2.8, u * 10);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(cx + u * 0.4, baseY - u * 10, u * 1, u * 10);
  ctx.fillStyle = '#334155';
  ctx.fillRect(cx - u * 1.2, baseY - u * 8, u * 1.4, u * 0.9);
  ctx.fillRect(cx - u * 0.4, baseY - u * 5, u * 1.6, u * 0.9);
  ctx.fillRect(cx - u * 1.1, baseY - u * 2.5, u * 1.2, u * 0.9);

  const topY = baseY - u * 17;
  drawPixelCluster(ctx, cx, topY + u * 3.5, u, [
    [-6, -2, 12, 6],
    [-7, 0, 14, 3.5]
  ], '#3f6212');
  drawPixelCluster(ctx, cx - u * 0.6, topY + u * 2, u, [
    [-5, -2, 10, 5],
    [-6, 0, 11, 2.5]
  ], '#65a30d');
  drawPixelCluster(ctx, cx - u * 1.2, topY + u * 0.5, u, [
    [-3.5, -1.5, 7, 3]
  ], '#a3e635');
}

// Sauce / Árbol de pantano (~1.7x personaje) con ramas colgantes y musgo
export function drawSwampTree(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.44;
  const baseY = y + s * 0.86;

  ctx.fillStyle = 'rgba(12, 24, 16, 0.34)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 1.5, baseY, u * 7, u * 2.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e2116';
  ctx.fillRect(cx - u * 2, baseY - u * 9, u * 4, u * 9);
  ctx.fillRect(cx - u * 3.5, baseY - u * 2, u * 7, u * 2);
  ctx.fillStyle = '#4a3625';
  ctx.fillRect(cx - u * 1.4, baseY - u * 9, u * 1.8, u * 8);

  const topY = baseY - u * 16.5;
  drawPixelCluster(ctx, cx, topY + u * 3.5, u, [
    [-7, -2, 14, 6],
    [-8, 0, 16, 4]
  ], '#1a3a2a');
  drawPixelCluster(ctx, cx - u * 0.5, topY + u * 1.8, u, [
    [-6, -2, 12, 4.5],
    [-4, -3.5, 8, 2]
  ], '#2d5a3f');
  drawPixelCluster(ctx, cx - u * 1, topY + u * 0.5, u, [
    [-4, -1.5, 7, 2.5]
  ], '#4d7c5b');

  ctx.fillStyle = '#365e43';
  ctx.fillRect(cx - u * 6.5, topY + u * 4, u * 1.2, u * 5.5);
  ctx.fillRect(cx - u * 3.5, topY + u * 4.5, u * 1.2, u * 6);
  ctx.fillRect(cx + u * 3, topY + u * 4.2, u * 1.2, u * 5.2);
  ctx.fillRect(cx + u * 5.5, topY + u * 3.8, u * 1.2, u * 4.5);
}

// Acacia de sabana/matorral con copa plana ancha
export function drawAcacia(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.45;
  const baseY = y + s * 0.87;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 2, baseY, u * 7.5, u * 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#4a321d';
  ctx.fillRect(cx - u * 1.2, baseY - u * 10, u * 2.4, u * 10);
  ctx.fillRect(cx - u * 3.2, baseY - u * 12.5, u * 2, u * 3);
  ctx.fillRect(cx + u * 1, baseY - u * 12, u * 2, u * 2.5);

  const topY = baseY - u * 14.5;
  ctx.fillStyle = '#3f5222';
  ctx.fillRect(cx - u * 8.5, topY, u * 17, u * 3);
  ctx.fillStyle = '#5c752e';
  ctx.fillRect(cx - u * 7.5, topY - u * 1.5, u * 14.5, u * 2.5);
  ctx.fillStyle = '#84a33b';
  ctx.fillRect(cx - u * 6, topY - u * 2.2, u * 10, u * 1.4);
}

// Pino alto (~1.8x personaje) con 3 niveles cónicos
export function drawBigPine(ctx, x, y, s, snowy = false) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.44;
  const baseY = y + s * 0.88;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 1.5, baseY, u * 6, u * 2.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3b2313';
  ctx.fillRect(cx - u * 1.5, baseY - u * 7, u * 3, u * 7);

  const tiers = [
    { dy: -11, w: 6.5, h: 5 },
    { dy: -16, w: 5.0, h: 5 },
    { dy: -21, w: 3.2, h: 5 }
  ];

  tiers.forEach(t => {
    const ty = baseY + u * t.dy;
    ctx.fillStyle = '#123828';
    ctx.fillRect(cx - u * t.w, ty, u * t.w * 2, u * t.h);
    ctx.fillStyle = '#1b543b';
    ctx.fillRect(cx - u * (t.w - 0.8), ty - u * 1, u * (t.w * 1.5), u * (t.h - 0.5));
    if (snowy) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(cx - u * (t.w - 1), ty - u * 1, u * (t.w * 1.2), u * 1.4);
    }
  });
}

// Palmera costera curvada
export function drawBigPalm(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.48;
  const baseY = y + s * 0.88;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  ctx.beginPath();
  ctx.ellipse(cx + u * 2, baseY, u * 5, u * 2, 0, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 9; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#6b4423' : '#855830';
    ctx.fillRect(cx - u * (1 + i * 0.15), baseY - u * (i * 1.7 + 2), u * 2.2, u * 1.8);
  }

  const topX = cx - u * 2.2;
  const topY = baseY - u * 17;
  ctx.fillStyle = '#2d7a31';
  ctx.fillRect(topX - u * 6, topY, u * 12, u * 2);
  ctx.fillRect(topX - u * 4, topY - u * 2, u * 8, u * 2);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(topX - u * 5, topY - u * 1, u * 5, u * 1.5);
  ctx.fillRect(topX + u * 1, topY - u * 1, u * 4, u * 1.5);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(topX - u, topY + u * 1.5, u * 1.5, u * 1.5);
  ctx.fillRect(topX + u, topY + u * 1.5, u * 1.5, u * 1.5);
}

// Cactus del desierto
export function drawCactus(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.86;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + u, baseY, u * 4, u * 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#166534';
  ctx.fillRect(cx - u * 1.5, baseY - u * 11, u * 3, u * 11);
  ctx.fillRect(cx - u * 4.5, baseY - u * 7.5, u * 3, u * 2);
  ctx.fillRect(cx - u * 4.5, baseY - u * 9.5, u * 1.8, u * 3.5);
  ctx.fillRect(cx + u * 1.5, baseY - u * 6.5, u * 3, u * 2);
  ctx.fillRect(cx + u * 2.7, baseY - u * 9, u * 1.8, u * 3.5);

  ctx.fillStyle = '#4ade80';
  ctx.fillRect(cx - u * 1, baseY - u * 10.5, u * 1, u * 9.5);
}

// Juncos de pantano / costa fluvial
export function drawReeds(ctx, x, y, s) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.85;

  const stalks = [-4, -1.5, 1.2, 3.8];
  stalks.forEach((dx, idx) => {
    const h = u * (6 + (idx % 2) * 2.5);
    ctx.fillStyle = '#3f6212';
    ctx.fillRect(cx + dx * u, baseY - h, u * 1.1, h);
    ctx.fillStyle = '#84cc16';
    ctx.fillRect(cx + dx * u, baseY - h, u * 0.6, h * 0.7);
    if (idx % 2 === 0) {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(cx + dx * u - u * 0.3, baseY - h - u * 1.2, u * 1.7, u * 2.2);
    }
  });
}

// Arbusto de bayas silvestres (oculta los frutos si está agotado)
export function drawBerryBush(ctx, x, y, s, depleted = false) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.82;

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.beginPath();
  ctx.ellipse(cx + u, baseY, u * 5, u * 2, 0, 0, Math.PI * 2);
  ctx.fill();

  drawPixelCluster(ctx, cx, baseY - u * 3, u, [
    [-4.5, -2, 9, 4.5],
    [-3, -3.5, 6, 3]
  ], '#166534');
  drawPixelCluster(ctx, cx - u * 0.5, baseY - u * 3.5, u, [
    [-3.5, -1.5, 6.5, 3]
  ], '#22c55e');

  if (!depleted) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - u * 2.5, baseY - u * 4, u * 1.2, u * 1.2);
    ctx.fillRect(cx + u * 0.8, baseY - u * 3.2, u * 1.2, u * 1.2);
    ctx.fillRect(cx - u * 0.5, baseY - u * 5.2, u * 1.2, u * 1.2);
  }
}

// Ramita caída en el suelo (visible para recolectar)
export function drawTwig(ctx, x, y, s) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.72;

  ctx.fillStyle = 'rgba(0,0,0,0.20)';
  ctx.fillRect(cx - u * 3.5, baseY + u * 0.6, u * 7, u * 1.2);

  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - u * 3.5, baseY - u * 0.5, u * 6.5, u * 1.2);
  ctx.fillRect(cx - u * 0.5, baseY - u * 2.2, u * 1.1, u * 2);
  ctx.fillStyle = '#a16207';
  ctx.fillRect(cx - u * 2.5, baseY - u * 0.5, u * 4, u * 0.7);

  // Hoja verde en la punta
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(cx + u * 2.2, baseY - u * 1.2, u * 1.6, u * 1.2);
  ctx.fillRect(cx - u * 1.2, baseY - u * 2.8, u * 1.4, u * 1.1);
}

// Piedritas sueltas en el suelo (visibles para recolectar)
export function drawPebble(ctx, x, y, s) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.74;

  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(cx - u * 3.2, baseY + u * 0.5, u * 6.4, u * 1.1);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(cx - u * 3, baseY - u * 1.4, u * 2.8, u * 2);
  ctx.fillRect(cx + u * 0.4, baseY - u * 1.1, u * 2.4, u * 1.7);
  ctx.fillRect(cx - u * 1, baseY - u * 2.3, u * 2, u * 1.5);

  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - u * 2.6, baseY - u * 1.4, u * 1.4, u * 0.8);
  ctx.fillRect(cx + u * 0.7, baseY - u * 1.1, u * 1.1, u * 0.7);
  ctx.fillRect(cx - u * 0.7, baseY - u * 2.3, u * 1, u * 0.6);
}

// Tocón de árbol talado
export function drawStump(ctx, x, y, s) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.45;
  const baseY = y + s * 0.85;

  ctx.fillStyle = 'rgba(0,0,0,0.24)';
  ctx.beginPath();
  ctx.ellipse(cx + u, baseY, u * 4.5, u * 1.8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx - u * 2.2, baseY - u * 3.2, u * 4.4, u * 3.2);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(cx - u * 1.8, baseY - u * 3.6, u * 3.6, u * 1.2);
}

// Hongos de bosque/pantano
export function drawMushroom(ctx, x, y, s) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.82;

  const caps = [
    { dx: -2, dy: 0, w: 3.4, h: 2.4, c: '#dc2626' },
    { dx: 2.2, dy: 0.6, w: 2.4, h: 1.8, c: '#ea580c' }
  ];
  caps.forEach(m => {
    const mx = cx + m.dx * u;
    const my = baseY + m.dy * u;
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(mx - u * 0.7, my - u * 2.6, u * 1.4, u * 2.6);
    ctx.fillStyle = m.c;
    ctx.fillRect(mx - (m.w * u) / 2, my - u * 4.2, m.w * u, m.h * u);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(mx - u * 0.7, my - u * 3.8, u * 0.9, u * 0.9);
  });
}

// Roca / Peñasco 2.5D con facetas
export function drawBoulder(ctx, x, y, s) {
  const u = Math.max(2, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.82;

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(cx - u * 4.5, baseY - u * 1.5, u * 9, u * 2);
  ctx.fillStyle = '#475569';
  ctx.fillRect(cx - u * 4.5, baseY - u * 6.5, u * 8.5, u * 5.5);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(cx - u * 4, baseY - u * 7.5, u * 6.5, u * 4.5);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(cx - u * 3.5, baseY - u * 7.5, u * 4, u * 1.8);
}

const FAUNA_PIXEL_OUTLINE = '#17120d';
const FAUNA_PIXEL_SIZE = 32;

/* ------------------------------------------------------------------ */
/* Helpers de pixel art                                                */
/* ------------------------------------------------------------------ */

function faunaPixelRect(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}

// Dibuja un rectángulo y su espejo respecto al eje central del canvas (x = 16).
function faunaPixelMirrorRect(c, x, y, w, h, col) {
  faunaPixelRect(c, x, y, w, h, col);
  faunaPixelRect(c, FAUNA_PIXEL_SIZE - x - w, y, w, h, col);
}

// Contorno de 1 px alrededor de la silueta (vecinos en cruz).
function addFaunaPixelOutline(c, color = FAUNA_PIXEL_OUTLINE) {
  const ctx = c;
  const d = ctx.getImageData(0, 0, FAUNA_PIXEL_SIZE, FAUNA_PIXEL_SIZE).data;
  const a = (x, y) => (x < 0 || y < 0 || x >= FAUNA_PIXEL_SIZE || y >= FAUNA_PIXEL_SIZE) ? 0 : d[(y * FAUNA_PIXEL_SIZE + x) * 4 + 3];
  const pts = [];
  for (let y = 0; y < FAUNA_PIXEL_SIZE; y++) {
    for (let x = 0; x < FAUNA_PIXEL_SIZE; x++) {
      if (a(x, y) !== 0) continue;
      if (a(x - 1, y) > 0 || a(x + 1, y) > 0 || a(x, y - 1) > 0 || a(x, y + 1) > 0) pts.push([x, y]);
    }
  }
  c.fillStyle = color;
  for (const [x, y] of pts) c.fillRect(x, y, 1, 1);
}

/* ------------------------------------------------------------------ */
/* Sprites nuevos: 32×32, silueta oscura y paleta del juego            */
/* ------------------------------------------------------------------ */

// 1) Guerrero Orco: verde, colmillos, hombreras de metal y hacha.
function drawFaunaPixelOrcWarrior(c) {
  // piernas y pies
  faunaPixelRect(c, 10, 22, 5, 6, '#4a2f1e');
  faunaPixelRect(c, 18, 22, 5, 6, '#5a3824');
  faunaPixelRect(c, 9, 27, 6, 2, '#5f7f2a');
  faunaPixelRect(c, 19, 27, 6, 2, '#6e8f32');
  faunaPixelRect(c, 8, 28, 2, 1, '#93b24a');
  faunaPixelRect(c, 25, 28, 2, 1, '#93b24a');
  // torso y brazo trasero
  faunaPixelRect(c, 10, 13, 12, 10, '#5f7f2a');
  faunaPixelRect(c, 12, 15, 8, 7, '#93b24a');
  faunaPixelRect(c, 6, 12, 5, 9, '#5f7f2a');
  faunaPixelRect(c, 7, 20, 5, 2, '#7a4a2a');
  // brazo delantero
  faunaPixelRect(c, 20, 14, 5, 8, '#6e8f32');
  faunaPixelRect(c, 20, 19, 6, 3, '#8a4f2c');
  // cabeza, orejas y mandíbula
  faunaPixelRect(c, 10, 5, 10, 9, '#5f7f2a');
  faunaPixelRect(c, 11, 4, 8, 2, '#6e8f32');
  faunaPixelRect(c, 9, 8, 2, 4, '#5f7f2a');
  faunaPixelRect(c, 7, 8, 2, 2, '#93b24a');
  faunaPixelRect(c, 19, 8, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 11, 11, 8, 3, '#93b24a');
  // hombreras
  faunaPixelRect(c, 5, 10, 6, 5, '#4d5861');
  faunaPixelRect(c, 5, 10, 6, 1, '#b9c2c7');
  faunaPixelRect(c, 4, 13, 1, 2, '#7b8790');
  faunaPixelRect(c, 17, 8, 7, 6, '#59636b');
  faunaPixelRect(c, 18, 7, 5, 1, '#8d979c');
  faunaPixelRect(c, 17, 12, 7, 2, '#8a4f2c');
  faunaPixelRect(c, 20, 5, 2, 3, '#b9c2c7');
  // hacha
  faunaPixelRect(c, 24, 12, 2, 16, '#6b4226');
  faunaPixelRect(c, 24, 12, 1, 16, '#3f2516');
  faunaPixelRect(c, 28, 8, 3, 1, '#7b8790');
  faunaPixelRect(c, 27, 9, 4, 1, '#7b8790');
  faunaPixelRect(c, 26, 10, 5, 1, '#59636b');
  faunaPixelRect(c, 25, 11, 6, 5, '#59636b');
  faunaPixelRect(c, 26, 16, 5, 1, '#4d5861');
  faunaPixelRect(c, 27, 17, 4, 1, '#4d5861');
  faunaPixelRect(c, 28, 18, 3, 1, '#4d5861');
  faunaPixelRect(c, 30, 9, 1, 8, '#b9c2c7');
  faunaPixelRect(c, 29, 8, 2, 1, '#c9d0d4');
  faunaPixelRect(c, 29, 18, 2, 1, '#8d979c');
  // falda de cuero
  faunaPixelRect(c, 12, 21, 8, 6, '#7a2a1e');
  faunaPixelRect(c, 13, 22, 6, 5, '#a13a28');

  addFaunaPixelOutline(c);

  // piel: luces
  faunaPixelRect(c, 13, 6, 4, 1, '#93b24a');
  faunaPixelRect(c, 12, 14, 2, 2, '#c2d36a');
  faunaPixelRect(c, 22, 15, 2, 3, '#93b24a');
  // cara
  faunaPixelRect(c, 13, 7, 3, 1, '#3f5a1e');
  faunaPixelRect(c, 17, 7, 3, 1, '#3f5a1e');
  faunaPixelRect(c, 14, 8, 2, 1, '#2b1a10');
  faunaPixelRect(c, 17, 8, 2, 1, '#2b1a10');
  faunaPixelRect(c, 15, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 16, 9, 1, 2, '#3f5a1e');
  faunaPixelRect(c, 14, 11, 5, 1, '#2a1a12');
  faunaPixelRect(c, 14, 12, 2, 2, '#f2e6c4');
  faunaPixelRect(c, 18, 12, 2, 2, '#f2e6c4');
  faunaPixelRect(c, 14, 13, 1, 1, '#b9a77e');
  faunaPixelRect(c, 19, 13, 1, 1, '#b9a77e');
  faunaPixelRect(c, 8, 9, 1, 2, '#3f5a1e');
  faunaPixelRect(c, 20, 10, 1, 1, '#e2a25f');
  // hombreras: remaches y brillos
  faunaPixelRect(c, 19, 9, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 23, 9, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 17, 13, 7, 1, '#c07a43');
  faunaPixelRect(c, 20, 5, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 6, 11, 2, 1, '#8d979c');
  // correas y hebilla
  faunaPixelRect(c, 12, 13, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 14, 14, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 15, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 18, 16, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 11, 20, 11, 2, '#3f2516');
  faunaPixelRect(c, 15, 20, 3, 2, '#b9c2c7');
  faunaPixelRect(c, 16, 21, 1, 1, '#59636b');
  // pliegues de la falda
  faunaPixelRect(c, 13, 23, 1, 3, '#6b241c');
  faunaPixelRect(c, 16, 22, 1, 4, '#c14d35');
  faunaPixelRect(c, 18, 23, 1, 3, '#6b241c');
  faunaPixelRect(c, 12, 26, 2, 1, '#7a2a1e');
  faunaPixelRect(c, 17, 26, 2, 1, '#7a2a1e');
  // piernas
  faunaPixelRect(c, 11, 24, 3, 1, '#8a4f2c');
  faunaPixelRect(c, 19, 24, 3, 1, '#8a4f2c');
  faunaPixelRect(c, 11, 25, 1, 2, '#3f2516');
  faunaPixelRect(c, 20, 25, 1, 2, '#3f2516');
  // hacha: mango, cinta, filo
  faunaPixelRect(c, 24, 18, 2, 2, '#3f2516');
  faunaPixelRect(c, 24, 22, 2, 1, '#a46c42');
  faunaPixelRect(c, 28, 9, 2, 1, '#b9c2c7');
  faunaPixelRect(c, 27, 12, 1, 2, '#3f474e');
  faunaPixelRect(c, 30, 10, 1, 6, '#e1e6e8');
  faunaPixelRect(c, 27, 16, 2, 1, '#8d979c');
}

// 2) Chamán Orco: capucha verde/marrón, máscara pálida y bastón con llama cian.
function drawFaunaPixelOrcShaman(c) {
  // pies y base de la capa
  faunaPixelRect(c, 10, 27, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 15, 27, 3, 2, '#6e8f32');
  faunaPixelRect(c, 8, 19, 13, 9, '#2f3a20');
  faunaPixelRect(c, 9, 17, 11, 10, '#4c5f32');
  faunaPixelRect(c, 11, 16, 7, 8, '#5f733a');
  // borde irregular de la capa
  faunaPixelRect(c, 8, 27, 2, 2, '#2f3a20');
  faunaPixelRect(c, 12, 28, 2, 1, '#2f3a20');
  faunaPixelRect(c, 16, 27, 2, 2, '#2f3a20');
  faunaPixelRect(c, 20, 27, 1, 2, '#2f3a20');
  // mangas y brazos
  faunaPixelRect(c, 7, 14, 5, 7, '#4c5f32');
  faunaPixelRect(c, 19, 14, 5, 7, '#4c5f32');
  faunaPixelRect(c, 8, 18, 4, 2, '#6b4a2e');
  faunaPixelRect(c, 20, 17, 4, 3, '#6b4a2e');
  // capucha
  faunaPixelRect(c, 10, 5, 10, 11, '#3d4a28');
  faunaPixelRect(c, 11, 3, 8, 3, '#4c5f32');
  faunaPixelRect(c, 14, 1, 3, 3, '#4c5f32');
  faunaPixelRect(c, 9, 7, 2, 6, '#2f3a20');
  faunaPixelRect(c, 18, 7, 2, 6, '#2f3a20');
  // máscara / cara pálida
  faunaPixelRect(c, 12, 8, 7, 6, '#d8c9a2');
  faunaPixelRect(c, 13, 13, 5, 2, '#b9a77e');
  // bastón
  faunaPixelRect(c, 24, 6, 2, 22, '#5a3a22');
  faunaPixelRect(c, 24, 6, 1, 22, '#3f2516');
  faunaPixelRect(c, 23, 7, 3, 1, '#7a4e2e');
  faunaPixelRect(c, 22, 5, 2, 2, '#7a4e2e');
  // llama cian
  faunaPixelRect(c, 23, 2, 4, 4, '#0e5f66');
  faunaPixelRect(c, 22, 4, 5, 3, '#1fa6a1');
  faunaPixelRect(c, 24, 1, 2, 2, '#1fa6a1');
  faunaPixelRect(c, 23, 3, 3, 3, '#6fe3d6');
  faunaPixelRect(c, 24, 3, 1, 2, '#d8fff7');

  addFaunaPixelOutline(c);

  // cara: cuencas y brillo cian
  faunaPixelRect(c, 13, 9, 2, 2, '#1d1a16');
  faunaPixelRect(c, 16, 9, 2, 2, '#1d1a16');
  faunaPixelRect(c, 14, 10, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 17, 10, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 15, 11, 1, 1, '#6e624a');
  faunaPixelRect(c, 13, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 15, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 17, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 12, 11, 1, 2, '#6e624a');
  // sombra de la capucha sobre la cara
  faunaPixelRect(c, 11, 9, 1, 4, '#2f3a20');
  faunaPixelRect(c, 19, 9, 1, 4, '#2f3a20');
  faunaPixelRect(c, 11, 7, 9, 1, '#8a5a35');
  // cuernos / plumas del hood
  faunaPixelRect(c, 9, 4, 2, 1, '#d8c9a2');
  faunaPixelRect(c, 8, 5, 1, 1, '#b9a77e');
  faunaPixelRect(c, 19, 4, 2, 1, '#d8c9a2');
  faunaPixelRect(c, 20, 5, 1, 1, '#b9a77e');
  // pliegues y luces de la capa
  faunaPixelRect(c, 11, 17, 2, 5, '#738348');
  faunaPixelRect(c, 16, 17, 2, 5, '#738348');
  faunaPixelRect(c, 13, 20, 1, 6, '#2f3a20');
  faunaPixelRect(c, 18, 21, 1, 5, '#2f3a20');
  faunaPixelRect(c, 10, 24, 2, 2, '#738348');
  faunaPixelRect(c, 20, 24, 1, 2, '#738348');
  // collar de huesos
  faunaPixelRect(c, 12, 16, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 14, 17, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 16, 17, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 18, 16, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 13, 16, 1, 1, '#8a5a35');
  faunaPixelRect(c, 17, 16, 1, 1, '#8a5a35');
  // cinturón y bolsa
  faunaPixelRect(c, 11, 21, 9, 1, '#7a4e2e');
  faunaPixelRect(c, 17, 21, 3, 3, '#6b4a2e');
  faunaPixelRect(c, 18, 22, 1, 1, '#c07a43');
  // manos verdes
  faunaPixelRect(c, 8, 21, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 21, 19, 3, 2, '#5f7f2a');
  // bastón: brillo y ataduras
  faunaPixelRect(c, 24, 8, 1, 15, '#8a5a35');
  faunaPixelRect(c, 23, 15, 4, 1, '#b9a77e');
  faunaPixelRect(c, 23, 22, 4, 1, '#b9a77e');
  faunaPixelRect(c, 22, 12, 2, 3, '#d8c9a2');
  faunaPixelRect(c, 22, 13, 1, 1, '#1d1a16');
  faunaPixelRect(c, 23, 9, 1, 2, '#c14d35');
  // llama: núcleo y chispas
  faunaPixelRect(c, 24, 2, 1, 2, '#d8fff7');
  faunaPixelRect(c, 25, 6, 2, 1, '#0e5f66');
  faunaPixelRect(c, 22, 2, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 27, 4, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 23, 5, 1, 1, '#d8fff7');
}

// 3) Grommash, Jefe Orco: más robusto, armadura pesada, capa roja y hacha grande.
function drawFaunaPixelGrommash(c) {
  // capa roja detrás
  faunaPixelRect(c, 3, 11, 7, 15, '#5a1717');
  faunaPixelRect(c, 4, 9, 5, 4, '#7a1f1f');
  faunaPixelRect(c, 2, 20, 5, 7, '#4a1212');
  faunaPixelRect(c, 2, 27, 2, 2, '#4a1212');
  faunaPixelRect(c, 5, 27, 2, 1, '#4a1212');
  faunaPixelRect(c, 7, 25, 2, 2, '#4a1212');
  // piernas y botas
  faunaPixelRect(c, 9, 21, 6, 8, '#2b3038');
  faunaPixelRect(c, 9, 27, 7, 3, '#3f474e');
  faunaPixelRect(c, 18, 21, 6, 8, '#343b44');
  faunaPixelRect(c, 18, 27, 7, 3, '#4d5861');
  faunaPixelRect(c, 8, 28, 8, 2, '#1f242a');
  faunaPixelRect(c, 18, 28, 8, 2, '#252b32');
  // torso y peto
  faunaPixelRect(c, 9, 12, 14, 11, '#343b44');
  faunaPixelRect(c, 11, 11, 11, 10, '#4a5560');
  faunaPixelRect(c, 12, 12, 9, 4, '#5f6b76');
  // cinturón y tassets
  faunaPixelRect(c, 10, 21, 13, 3, '#2b3038');
  faunaPixelRect(c, 11, 22, 11, 1, '#8a4f2c');
  faunaPixelRect(c, 12, 23, 4, 5, '#3f474e');
  faunaPixelRect(c, 16, 23, 4, 5, '#2b3038');
  faunaPixelRect(c, 19, 23, 3, 4, '#4a5560');
  // brazos
  faunaPixelRect(c, 6, 14, 5, 9, '#5f7f2a');
  faunaPixelRect(c, 7, 20, 5, 3, '#59636b');
  faunaPixelRect(c, 21, 14, 5, 9, '#6e8f32');
  faunaPixelRect(c, 21, 20, 6, 3, '#6b4a2e');
  // cabeza
  faunaPixelRect(c, 11, 4, 10, 10, '#5f7f2a');
  faunaPixelRect(c, 12, 3, 8, 2, '#6e8f32');
  faunaPixelRect(c, 10, 7, 2, 4, '#5f7f2a');
  faunaPixelRect(c, 19, 7, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 12, 11, 8, 3, '#93b24a');
  // pelo y barba oscuros
  faunaPixelRect(c, 11, 2, 10, 2, '#1d1a17');
  faunaPixelRect(c, 10, 3, 2, 3, '#1d1a17');
  faunaPixelRect(c, 12, 13, 8, 2, '#2a2420');
  // hombreras con pinches
  faunaPixelRect(c, 5, 9, 8, 6, '#2b3038');
  faunaPixelRect(c, 6, 8, 6, 1, '#4a5560');
  faunaPixelRect(c, 5, 13, 8, 2, '#8a4f2c');
  faunaPixelRect(c, 18, 8, 7, 7, '#343b44');
  faunaPixelRect(c, 19, 7, 5, 1, '#59636b');
  faunaPixelRect(c, 18, 13, 7, 2, '#8a4f2c');
  faunaPixelRect(c, 7, 6, 2, 3, '#b9c2c7');
  faunaPixelRect(c, 22, 5, 2, 3, '#b9c2c7');
  faunaPixelRect(c, 9, 6, 1, 2, '#7b8790');
  faunaPixelRect(c, 24, 5, 1, 3, '#7b8790');
  // hacha grande
  faunaPixelRect(c, 23, 10, 2, 18, '#5a3a22');
  faunaPixelRect(c, 23, 10, 1, 18, '#3f2516');
  faunaPixelRect(c, 29, 4, 2, 1, '#59636b');
  faunaPixelRect(c, 28, 5, 3, 1, '#59636b');
  faunaPixelRect(c, 27, 6, 4, 1, '#4a5560');
  faunaPixelRect(c, 26, 7, 5, 1, '#4a5560');
  faunaPixelRect(c, 25, 8, 6, 6, '#4a5560');
  faunaPixelRect(c, 26, 14, 5, 1, '#343b44');
  faunaPixelRect(c, 27, 15, 4, 1, '#343b44');
  faunaPixelRect(c, 28, 16, 3, 1, '#343b44');
  faunaPixelRect(c, 30, 5, 1, 10, '#b9c2c7');

  addFaunaPixelOutline(c);

  // cara: ojos, cicatriz y colmillos
  faunaPixelRect(c, 13, 6, 3, 1, '#2a3a16');
  faunaPixelRect(c, 17, 6, 3, 1, '#2a3a16');
  faunaPixelRect(c, 15, 7, 1, 1, '#ffb02e');
  faunaPixelRect(c, 18, 7, 1, 1, '#ffb02e');
  faunaPixelRect(c, 16, 8, 1, 2, '#3f5a1e');
  faunaPixelRect(c, 13, 8, 1, 1, '#c14d35');
  faunaPixelRect(c, 12, 9, 1, 1, '#c14d35');
  faunaPixelRect(c, 14, 11, 5, 1, '#2a1a12');
  faunaPixelRect(c, 13, 11, 2, 3, '#f2e6c4');
  faunaPixelRect(c, 18, 11, 2, 3, '#f2e6c4');
  faunaPixelRect(c, 13, 13, 1, 1, '#b9a77e');
  faunaPixelRect(c, 19, 13, 1, 1, '#b9a77e');
  faunaPixelRect(c, 13, 2, 3, 1, '#3a312b');
  faunaPixelRect(c, 22, 7, 2, 2, '#93b24a');
  // armadura: ribetes, remaches y emblema
  faunaPixelRect(c, 11, 12, 1, 8, '#8a4f2c');
  faunaPixelRect(c, 20, 12, 1, 8, '#8a4f2c');
  faunaPixelRect(c, 15, 12, 2, 8, '#7b8790');
  faunaPixelRect(c, 12, 13, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 19, 13, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 12, 18, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 19, 18, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 15, 15, 2, 2, '#c23a32');
  faunaPixelRect(c, 16, 16, 1, 1, '#7a1f1f');
  faunaPixelRect(c, 6, 13, 6, 1, '#c07a43');
  faunaPixelRect(c, 19, 13, 7, 1, '#c07a43');
  faunaPixelRect(c, 7, 6, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 22, 5, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 6, 10, 2, 1, '#7b8790');
  faunaPixelRect(c, 20, 9, 2, 1, '#59636b');
  // capa: pliegues y luz
  faunaPixelRect(c, 4, 13, 1, 10, '#8f2525');
  faunaPixelRect(c, 6, 15, 1, 8, '#3f0f0f');
  faunaPixelRect(c, 5, 22, 2, 4, '#8f2525');
  faunaPixelRect(c, 4, 10, 3, 2, '#a8302a');
  faunaPixelRect(c, 3, 23, 1, 3, '#6b1d1d');
  // cinturón y piernas
  faunaPixelRect(c, 15, 21, 3, 2, '#b9c2c7');
  faunaPixelRect(c, 16, 22, 1, 1, '#59636b');
  faunaPixelRect(c, 11, 21, 1, 1, '#e2a25f');
  faunaPixelRect(c, 21, 21, 1, 1, '#e2a25f');
  faunaPixelRect(c, 10, 23, 4, 2, '#8a4f2c');
  faunaPixelRect(c, 19, 23, 4, 2, '#8a4f2c');
  faunaPixelRect(c, 10, 22, 1, 2, '#7b8790');
  faunaPixelRect(c, 19, 22, 1, 2, '#7b8790');
  faunaPixelRect(c, 11, 26, 2, 1, '#59636b');
  faunaPixelRect(c, 20, 26, 2, 1, '#59636b');
  // brazos
  faunaPixelRect(c, 22, 15, 2, 3, '#93b24a');
  faunaPixelRect(c, 7, 16, 2, 2, '#93b24a');
  faunaPixelRect(c, 21, 20, 6, 1, '#c07a43');
  faunaPixelRect(c, 7, 20, 5, 1, '#8a4f2c');
  // hacha: filo, muesca y abrazadera
  faunaPixelRect(c, 28, 5, 2, 1, '#8d979c');
  faunaPixelRect(c, 27, 7, 2, 1, '#59636b');
  faunaPixelRect(c, 30, 6, 1, 8, '#e1e6e8');
  faunaPixelRect(c, 27, 9, 1, 3, '#2b3038');
  faunaPixelRect(c, 26, 11, 1, 2, '#343b44');
  faunaPixelRect(c, 28, 14, 2, 1, '#59636b');
  faunaPixelRect(c, 23, 15, 2, 2, '#c07a43');
  faunaPixelRect(c, 23, 24, 2, 2, '#c07a43');
  faunaPixelRect(c, 24, 11, 1, 4, '#c23a32');
}

// 4) Lobo Gris: perfil, cola tupida, orejas y ojo ámbar.
function drawFaunaPixelWolf(c) {
  // cola
  faunaPixelRect(c, 2, 12, 5, 6, '#4a5158');
  faunaPixelRect(c, 1, 10, 3, 4, '#5f6870');
  faunaPixelRect(c, 2, 9, 2, 2, '#a6adb3');
  // patas traseras
  faunaPixelRect(c, 7, 21, 4, 7, '#3d444b');
  faunaPixelRect(c, 6, 27, 5, 2, '#23272b');
  faunaPixelRect(c, 12, 21, 3, 7, '#4a5158');
  faunaPixelRect(c, 12, 27, 4, 2, '#23272b');
  // patas delanteras
  faunaPixelRect(c, 19, 21, 3, 7, '#4a5158');
  faunaPixelRect(c, 19, 27, 4, 2, '#23272b');
  faunaPixelRect(c, 23, 21, 3, 7, '#5f6870');
  faunaPixelRect(c, 23, 27, 4, 2, '#23272b');
  // cuerpo
  faunaPixelRect(c, 6, 14, 17, 8, '#4a5158');
  faunaPixelRect(c, 8, 13, 13, 4, '#3d444b');
  faunaPixelRect(c, 9, 19, 11, 3, '#737b83');
  // cuello y pecho
  faunaPixelRect(c, 17, 12, 7, 7, '#5f6870');
  faunaPixelRect(c, 18, 11, 5, 3, '#8a9399');
  faunaPixelRect(c, 19, 18, 4, 2, '#a6adb3');
  // cabeza
  faunaPixelRect(c, 21, 9, 7, 8, '#5f6870');
  faunaPixelRect(c, 22, 8, 5, 2, '#737b83');
  faunaPixelRect(c, 26, 12, 5, 4, '#737b83');
  faunaPixelRect(c, 29, 12, 2, 2, '#3d444b');
  faunaPixelRect(c, 24, 16, 5, 2, '#8a9399');
  // orejas
  faunaPixelRect(c, 21, 5, 2, 5, '#4a5158');
  faunaPixelRect(c, 24, 5, 2, 5, '#4a5158');
  faunaPixelRect(c, 22, 6, 1, 3, '#8a9399');
  faunaPixelRect(c, 25, 6, 1, 3, '#8a9399');
  // mechones del lomo
  faunaPixelRect(c, 14, 11, 2, 2, '#5f6870');
  faunaPixelRect(c, 16, 10, 2, 3, '#737b83');
  faunaPixelRect(c, 18, 9, 2, 2, '#8a9399');

  addFaunaPixelOutline(c);

  // ojo y hocico
  faunaPixelRect(c, 23, 9, 3, 1, '#2b3036');
  faunaPixelRect(c, 24, 10, 2, 2, '#1b1e21');
  faunaPixelRect(c, 25, 10, 1, 1, '#ffb02e');
  faunaPixelRect(c, 30, 12, 1, 1, '#16181b');
  faunaPixelRect(c, 28, 15, 3, 1, '#2b3036');
  faunaPixelRect(c, 28, 16, 1, 1, '#f2f2ee');
  faunaPixelRect(c, 22, 14, 2, 2, '#a6adb3');
  // luces de pelo
  faunaPixelRect(c, 8, 13, 2, 2, '#2b3036');
  faunaPixelRect(c, 10, 12, 1, 1, '#737b83');
  faunaPixelRect(c, 15, 13, 3, 1, '#737b83');
  faunaPixelRect(c, 19, 15, 2, 3, '#a6adb3');
  faunaPixelRect(c, 17, 17, 2, 1, '#8a9399');
  faunaPixelRect(c, 13, 23, 1, 3, '#737b83');
  faunaPixelRect(c, 20, 23, 1, 3, '#8a9399');
  faunaPixelRect(c, 24, 23, 1, 3, '#a6adb3');
  faunaPixelRect(c, 7, 24, 1, 2, '#2b3036');
  faunaPixelRect(c, 6, 28, 1, 1, '#a6adb3');
  faunaPixelRect(c, 19, 28, 1, 1, '#a6adb3');
  // cola: punta clara y sombra
  faunaPixelRect(c, 1, 9, 2, 2, '#d9dde0');
  faunaPixelRect(c, 2, 12, 2, 2, '#737b83');
  faunaPixelRect(c, 5, 13, 2, 2, '#3d444b');
  faunaPixelRect(c, 3, 16, 2, 1, '#737b83');
}

// 5) Serpiente Venenosa: enrollada, cabeza levantada, vientre amarillo y lengua roja.
function drawFaunaPixelSnake(c) {
  // cola enroscada
  faunaPixelRect(c, 3, 19, 4, 5, '#3f6b24');
  faunaPixelRect(c, 2, 22, 3, 3, '#2f4a1e');
  faunaPixelRect(c, 2, 18, 2, 2, '#6f9a32');
  // espiral inferior
  faunaPixelRect(c, 6, 22, 20, 6, '#2f4a1e');
  faunaPixelRect(c, 5, 24, 22, 4, '#2f4a1e');
  faunaPixelRect(c, 8, 21, 15, 2, '#2f4a1e');
  faunaPixelRect(c, 7, 23, 18, 4, '#4f7328');
  faunaPixelRect(c, 6, 25, 20, 2, '#6f9a32');
  faunaPixelRect(c, 10, 22, 11, 2, '#5f8a2c');
  // espiral superior
  faunaPixelRect(c, 11, 19, 12, 4, '#3f6b24');
  faunaPixelRect(c, 12, 18, 10, 2, '#5f8a2c');
  // cuello levantado
  faunaPixelRect(c, 17, 13, 6, 8, '#4f7328');
  faunaPixelRect(c, 18, 12, 4, 3, '#6f9a32');
  // cabeza y hocico
  faunaPixelRect(c, 19, 8, 8, 7, '#5f8a2c');
  faunaPixelRect(c, 20, 7, 6, 2, '#7fa23a');
  faunaPixelRect(c, 26, 10, 3, 4, '#6f9a32');
  faunaPixelRect(c, 18, 8, 2, 4, '#3f6b24');
  // lengua bífida
  faunaPixelRect(c, 29, 12, 1, 1, '#e23b2e');
  faunaPixelRect(c, 30, 11, 1, 1, '#e23b2e');
  faunaPixelRect(c, 30, 13, 1, 1, '#e23b2e');

  addFaunaPixelOutline(c);

  // patrón de la espiral inferior
  faunaPixelRect(c, 8, 24, 2, 2, '#b5c94a');
  faunaPixelRect(c, 12, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 16, 25, 2, 2, '#b5c94a');
  faunaPixelRect(c, 20, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 24, 25, 2, 2, '#b5c94a');
  faunaPixelRect(c, 10, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 14, 23, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 18, 25, 1, 2, '#2f4a1e');
  faunaPixelRect(c, 22, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 7, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 12, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 17, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 22, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 11, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 16, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 21, 27, 1, 1, '#5a3a22');
  // espiral superior
  faunaPixelRect(c, 12, 19, 3, 1, '#7fa23a');
  faunaPixelRect(c, 15, 18, 2, 2, '#b5c94a');
  faunaPixelRect(c, 19, 19, 2, 2, '#d9d15a');
  faunaPixelRect(c, 17, 19, 1, 2, '#2f4a1e');
  // vientre del cuello
  faunaPixelRect(c, 18, 15, 2, 1, '#d9a441');
  faunaPixelRect(c, 18, 17, 2, 1, '#f0c96a');
  faunaPixelRect(c, 18, 19, 2, 1, '#d9a441');
  faunaPixelRect(c, 18, 21, 2, 1, '#f0c96a');
  faunaPixelRect(c, 20, 14, 1, 4, '#7fa23a');
  // cabeza: ojo, ceja, nariz y boca
  faunaPixelRect(c, 22, 9, 3, 1, '#2f4a1e');
  faunaPixelRect(c, 23, 10, 2, 2, '#1a1a10');
  faunaPixelRect(c, 24, 10, 1, 1, '#ffd34d');
  faunaPixelRect(c, 23, 11, 1, 1, '#ffd34d');
  faunaPixelRect(c, 21, 8, 4, 1, '#b5c94a');
  faunaPixelRect(c, 28, 10, 1, 1, '#2f4a1e');
  faunaPixelRect(c, 26, 13, 4, 1, '#1f3d1b');
  faunaPixelRect(c, 27, 14, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 29, 12, 1, 1, '#ff6b5a');
  faunaPixelRect(c, 19, 8, 1, 4, '#3f6b24');
  faunaPixelRect(c, 20, 8, 1, 3, '#7fa23a');
  faunaPixelRect(c, 5, 22, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 3, 19, 1, 2, '#b5c94a');
}

// 6) Jabalí Silvestre: marrón rojizo, lomo erizado, colmillos claros y patas cortas.
function drawFaunaPixelBoar(c) {
  // cola
  faunaPixelRect(c, 2, 14, 4, 3, '#3a1e14');
  faunaPixelRect(c, 1, 12, 2, 3, '#5c2e1b');
  // patas traseras
  faunaPixelRect(c, 7, 21, 4, 7, '#4a2417');
  faunaPixelRect(c, 6, 27, 5, 2, '#2a1610');
  faunaPixelRect(c, 12, 21, 4, 7, '#5c2e1b');
  faunaPixelRect(c, 12, 27, 5, 2, '#2a1610');
  // patas delanteras
  faunaPixelRect(c, 19, 21, 4, 7, '#5c2e1b');
  faunaPixelRect(c, 19, 27, 5, 2, '#2a1610');
  faunaPixelRect(c, 23, 21, 3, 7, '#6b3a20');
  faunaPixelRect(c, 23, 27, 5, 2, '#2a1610');
  // cuerpo
  faunaPixelRect(c, 5, 14, 19, 8, '#5c2e1b');
  faunaPixelRect(c, 7, 13, 15, 4, '#4a2417');
  faunaPixelRect(c, 8, 20, 13, 2, '#8a4424');
  // lomo erizado
  faunaPixelRect(c, 5, 11, 3, 3, '#2a1610');
  faunaPixelRect(c, 8, 9, 3, 4, '#2a1610');
  faunaPixelRect(c, 12, 8, 3, 4, '#2a1610');
  faunaPixelRect(c, 16, 9, 3, 4, '#2a1610');
  faunaPixelRect(c, 20, 10, 3, 4, '#2a1610');
  faunaPixelRect(c, 9, 8, 1, 2, '#5c2e1b');
  faunaPixelRect(c, 13, 7, 1, 2, '#5c2e1b');
  faunaPixelRect(c, 17, 8, 1, 2, '#5c2e1b');
  // cabeza y hocico
  faunaPixelRect(c, 21, 12, 8, 8, '#6b3a20');
  faunaPixelRect(c, 22, 11, 6, 2, '#8a4424');
  faunaPixelRect(c, 27, 15, 4, 4, '#b57a55');
  faunaPixelRect(c, 29, 15, 2, 2, '#8a5a3d');
  // oreja
  faunaPixelRect(c, 21, 9, 3, 4, '#4a2417');
  faunaPixelRect(c, 22, 10, 1, 2, '#8a4424');
  // colmillos
  faunaPixelRect(c, 27, 18, 2, 2, '#f0e2bd');
  faunaPixelRect(c, 29, 16, 1, 3, '#f0e2bd');
  faunaPixelRect(c, 25, 19, 1, 2, '#f0e2bd');

  addFaunaPixelOutline(c);

  // ojo
  faunaPixelRect(c, 24, 13, 3, 1, '#3a1e14');
  faunaPixelRect(c, 25, 14, 2, 2, '#1a100b');
  faunaPixelRect(c, 26, 14, 1, 1, '#ffcf6a');
  // pelo y luz del lomo
  faunaPixelRect(c, 9, 14, 3, 1, '#8a4424');
  faunaPixelRect(c, 14, 13, 3, 1, '#6b3a20');
  faunaPixelRect(c, 18, 15, 3, 2, '#8a4424');
  faunaPixelRect(c, 9, 20, 4, 1, '#b55e2e');
  faunaPixelRect(c, 14, 20, 4, 1, '#b55e2e');
  faunaPixelRect(c, 8, 9, 1, 1, '#6b3a20');
  faunaPixelRect(c, 12, 8, 1, 1, '#6b3a20');
  faunaPixelRect(c, 16, 9, 1, 1, '#6b3a20');
  faunaPixelRect(c, 20, 10, 1, 1, '#6b3a20');
  // cara: mejilla, mandíbula, hocico y colmillos
  faunaPixelRect(c, 22, 15, 3, 3, '#8a4424');
  faunaPixelRect(c, 23, 19, 5, 1, '#3a1e14');
  faunaPixelRect(c, 27, 15, 2, 1, '#d9a57c');
  faunaPixelRect(c, 30, 16, 1, 1, '#2a1610');
  faunaPixelRect(c, 26, 17, 4, 1, '#2a1610');
  faunaPixelRect(c, 28, 18, 1, 2, '#fff2d0');
  faunaPixelRect(c, 29, 16, 1, 1, '#fff2d0');
  faunaPixelRect(c, 25, 19, 1, 1, '#fff2d0');
  faunaPixelRect(c, 21, 13, 2, 1, '#4a2417');
  // patas: pelo y pezuñas
  faunaPixelRect(c, 7, 22, 3, 1, '#8a4424');
  faunaPixelRect(c, 13, 22, 3, 1, '#8a4424');
  faunaPixelRect(c, 20, 22, 3, 1, '#8a4424');
  faunaPixelRect(c, 24, 22, 2, 1, '#8a4424');
  faunaPixelRect(c, 7, 23, 1, 3, '#3a1e14');
  faunaPixelRect(c, 13, 23, 1, 3, '#3a1e14');
  faunaPixelRect(c, 20, 23, 1, 3, '#3a1e14');
  faunaPixelRect(c, 24, 23, 1, 3, '#3a1e14');
  faunaPixelRect(c, 6, 28, 2, 1, '#6b5a45');
  faunaPixelRect(c, 12, 28, 2, 1, '#6b5a45');
  faunaPixelRect(c, 19, 28, 2, 1, '#6b5a45');
  faunaPixelRect(c, 23, 28, 2, 1, '#6b5a45');
  // cola
  faunaPixelRect(c, 2, 13, 2, 1, '#8a4424');
  faunaPixelRect(c, 1, 12, 1, 1, '#5c2e1b');
}

// 1b) Guerrero Orco de frente (sur) y de espalda (norte).
function drawFaunaPixelOrcWarriorFront(c) {
  // piernas y pies
  faunaPixelMirrorRect(c, 9, 22, 6, 5, '#4a2f1e');
  faunaPixelMirrorRect(c, 8, 27, 7, 2, '#5f7f2a');
  // torso y pecho
  faunaPixelRect(c, 9, 12, 14, 10, '#5f7f2a');
  faunaPixelRect(c, 11, 14, 10, 7, '#93b24a');
  // brazos y brazales
  faunaPixelMirrorRect(c, 5, 13, 4, 8, '#5f7f2a');
  faunaPixelMirrorRect(c, 5, 18, 4, 3, '#7a4a2a');
  // falda de cuero
  faunaPixelRect(c, 10, 20, 12, 7, '#7a2a1e');
  faunaPixelRect(c, 12, 21, 8, 6, '#a13a28');
  // cabeza, orejas y mandíbula
  faunaPixelRect(c, 11, 4, 10, 10, '#5f7f2a');
  faunaPixelRect(c, 12, 3, 8, 2, '#6e8f32');
  faunaPixelMirrorRect(c, 8, 7, 3, 4, '#5f7f2a');
  faunaPixelMirrorRect(c, 7, 7, 1, 2, '#93b24a');
  faunaPixelRect(c, 11, 10, 10, 4, '#93b24a');
  // colmillos
  faunaPixelRect(c, 12, 11, 2, 4, '#f2e6c4');
  faunaPixelRect(c, 18, 11, 2, 4, '#f2e6c4');
  // hombreras con pinches
  faunaPixelMirrorRect(c, 4, 9, 6, 5, '#4d5861');
  faunaPixelMirrorRect(c, 4, 9, 6, 1, '#b9c2c7');
  faunaPixelMirrorRect(c, 3, 12, 1, 2, '#7b8790');
  faunaPixelMirrorRect(c, 6, 6, 2, 3, '#b9c2c7');
  // hacha
  faunaPixelRect(c, 27, 10, 2, 19, '#6b4226');
  faunaPixelRect(c, 27, 10, 1, 19, '#3f2516');
  faunaPixelRect(c, 23, 6, 7, 2, '#59636b');
  faunaPixelRect(c, 23, 8, 7, 5, '#59636b');
  faunaPixelRect(c, 24, 13, 6, 1, '#4d5861');
  faunaPixelRect(c, 25, 14, 5, 1, '#4d5861');
  faunaPixelRect(c, 29, 6, 2, 9, '#b9c2c7');
  // mano que agarra el hacha
  faunaPixelRect(c, 25, 17, 4, 3, '#8a4f2c');

  addFaunaPixelOutline(c);

  // piel: luces
  faunaPixelRect(c, 13, 5, 4, 1, '#93b24a');
  faunaPixelMirrorRect(c, 11, 9, 2, 1, '#93b24a');
  faunaPixelRect(c, 13, 14, 2, 1, '#c2d36a');
  faunaPixelRect(c, 17, 14, 2, 1, '#c2d36a');
  // cara: ojos, nariz y boca
  faunaPixelMirrorRect(c, 12, 7, 3, 1, '#3f5a1e');
  faunaPixelMirrorRect(c, 13, 8, 2, 1, '#2b1a10');
  faunaPixelRect(c, 13, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 15, 9, 2, 2, '#3f5a1e');
  faunaPixelRect(c, 13, 11, 6, 1, '#2a1a12');
  faunaPixelRect(c, 12, 11, 1, 2, '#fbf3da');
  faunaPixelRect(c, 19, 11, 1, 2, '#fbf3da');
  faunaPixelRect(c, 13, 14, 1, 1, '#b9a77e');
  faunaPixelRect(c, 18, 14, 1, 1, '#b9a77e');
  // correa cruzada y hebilla
  faunaPixelRect(c, 11, 13, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 12, 14, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 13, 15, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 14, 16, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 17, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 17, 18, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 18, 19, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 15, 17, 2, 2, '#b9c2c7');
  faunaPixelRect(c, 16, 18, 1, 1, '#59636b');
  // cinturón
  faunaPixelRect(c, 9, 20, 14, 2, '#3f2516');
  faunaPixelRect(c, 15, 20, 2, 2, '#b9c2c7');
  faunaPixelRect(c, 16, 21, 1, 1, '#59636b');
  // falda: pliegues
  faunaPixelRect(c, 12, 22, 1, 4, '#6b241c');
  faunaPixelRect(c, 15, 22, 2, 4, '#c14d35');
  faunaPixelRect(c, 19, 22, 1, 4, '#6b241c');
  faunaPixelRect(c, 11, 26, 3, 1, '#7a2a1e');
  faunaPixelRect(c, 18, 26, 3, 1, '#7a2a1e');
  // hombreras: remaches y brillos
  faunaPixelMirrorRect(c, 4, 13, 6, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 5, 10, 2, 1, '#8d979c');
  faunaPixelRect(c, 6, 10, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 25, 10, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 6, 6, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 1, 2, '#e1e6e8');
  // brazales y manos
  faunaPixelMirrorRect(c, 5, 18, 4, 1, '#a46c42');
  faunaPixelRect(c, 25, 18, 2, 1, '#c07a43');
  // pies: dedos
  faunaPixelMirrorRect(c, 8, 28, 2, 1, '#93b24a');
  // hacha: filo y sombras
  faunaPixelRect(c, 28, 15, 1, 12, '#8a5a35');
  faunaPixelRect(c, 30, 7, 1, 7, '#e1e6e8');
  faunaPixelRect(c, 24, 12, 3, 1, '#3f474e');
  faunaPixelRect(c, 26, 9, 1, 1, '#7b8790');
}

function drawFaunaPixelOrcWarriorBack(c) {
  // piernas y pies
  faunaPixelMirrorRect(c, 9, 22, 6, 5, '#4a2f1e');
  faunaPixelMirrorRect(c, 8, 27, 7, 2, '#5f7f2a');
  // torso y espalda
  faunaPixelRect(c, 9, 12, 14, 10, '#5f7f2a');
  faunaPixelRect(c, 11, 14, 10, 6, '#93b24a');
  // brazos y brazales
  faunaPixelMirrorRect(c, 5, 13, 4, 8, '#5f7f2a');
  faunaPixelMirrorRect(c, 5, 18, 4, 3, '#7a4a2a');
  // falda de cuero
  faunaPixelRect(c, 10, 20, 12, 7, '#7a2a1e');
  faunaPixelRect(c, 12, 21, 8, 6, '#a13a28');
  // nuca y orejas
  faunaPixelRect(c, 11, 4, 10, 10, '#5f7f2a');
  faunaPixelRect(c, 12, 3, 8, 2, '#6e8f32');
  faunaPixelMirrorRect(c, 8, 7, 3, 4, '#5f7f2a');
  faunaPixelMirrorRect(c, 7, 7, 1, 2, '#93b24a');
  faunaPixelRect(c, 12, 12, 8, 2, '#3f5a1e');
  // hombreras con pinches
  faunaPixelMirrorRect(c, 4, 9, 6, 5, '#4d5861');
  faunaPixelMirrorRect(c, 4, 9, 6, 1, '#b9c2c7');
  faunaPixelMirrorRect(c, 3, 12, 1, 2, '#7b8790');
  faunaPixelMirrorRect(c, 6, 6, 2, 3, '#b9c2c7');
  // hacha
  faunaPixelRect(c, 27, 10, 2, 19, '#6b4226');
  faunaPixelRect(c, 27, 10, 1, 19, '#3f2516');
  faunaPixelRect(c, 23, 6, 7, 2, '#59636b');
  faunaPixelRect(c, 23, 8, 7, 5, '#59636b');
  faunaPixelRect(c, 24, 13, 6, 1, '#4d5861');
  faunaPixelRect(c, 25, 14, 5, 1, '#4d5861');
  faunaPixelRect(c, 29, 6, 2, 9, '#b9c2c7');
  faunaPixelRect(c, 25, 17, 4, 3, '#8a4f2c');

  addFaunaPixelOutline(c);

  // nuca: luz, raya central y orejas
  faunaPixelMirrorRect(c, 12, 5, 2, 2, '#93b24a');
  faunaPixelRect(c, 15, 4, 2, 9, '#3f5a1e');
  faunaPixelMirrorRect(c, 9, 8, 1, 2, '#3f5a1e');
  // espalda: luces y omóplatos
  faunaPixelMirrorRect(c, 11, 14, 2, 4, '#c2d36a');
  faunaPixelRect(c, 15, 14, 2, 1, '#3f5a1e');
  faunaPixelRect(c, 15, 18, 2, 1, '#3f5a1e');
  // correas cruzadas en la espalda
  faunaPixelRect(c, 10, 13, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 11, 14, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 12, 15, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 13, 16, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 14, 17, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 15, 18, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 19, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 17, 20, 1, 1, '#4a2a1a');
  faunaPixelRect(c, 20, 13, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 19, 14, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 18, 15, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 17, 16, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 17, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 14, 19, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 13, 20, 1, 1, '#4a2a1a');
  faunaPixelRect(c, 15, 16, 2, 2, '#7b8790');
  faunaPixelRect(c, 15, 16, 1, 1, '#d9e0e4');
  // cinturón trasero
  faunaPixelRect(c, 9, 20, 14, 2, '#3f2516');
  faunaPixelRect(c, 15, 20, 2, 2, '#7a4a2a');
  // falda: pliegues
  faunaPixelRect(c, 12, 22, 1, 4, '#6b241c');
  faunaPixelRect(c, 15, 22, 2, 4, '#c14d35');
  faunaPixelRect(c, 19, 22, 1, 4, '#6b241c');
  faunaPixelRect(c, 11, 26, 3, 1, '#7a2a1e');
  faunaPixelRect(c, 18, 26, 3, 1, '#7a2a1e');
  // hombreras: remaches y brillos
  faunaPixelMirrorRect(c, 4, 13, 6, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 5, 10, 2, 1, '#8d979c');
  faunaPixelRect(c, 6, 10, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 25, 10, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 6, 6, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 1, 2, '#e1e6e8');
  // brazales y manos
  faunaPixelMirrorRect(c, 5, 18, 4, 1, '#a46c42');
  faunaPixelRect(c, 25, 18, 2, 1, '#c07a43');
  // pies: dedos
  faunaPixelMirrorRect(c, 8, 28, 2, 1, '#93b24a');
  // hacha: filo y sombras
  faunaPixelRect(c, 28, 15, 1, 12, '#8a5a35');
  faunaPixelRect(c, 30, 7, 1, 7, '#e1e6e8');
  faunaPixelRect(c, 24, 12, 3, 1, '#3f474e');
  faunaPixelRect(c, 26, 9, 1, 1, '#7b8790');
}

// 2b) Chamán Orco de frente (sur) y de espalda (norte).
function drawFaunaPixelOrcShamanFront(c) {
  // pies y base de la capa
  faunaPixelMirrorRect(c, 10, 27, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 7, 19, 18, 10, '#2f3a20');
  faunaPixelRect(c, 8, 17, 16, 10, '#4c5f32');
  faunaPixelRect(c, 10, 16, 12, 10, '#5f733a');
  // mangas y manos
  faunaPixelMirrorRect(c, 5, 14, 5, 8, '#4c5f32');
  faunaPixelMirrorRect(c, 5, 19, 4, 2, '#6b4a2e');
  faunaPixelMirrorRect(c, 6, 21, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 24, 20, 3, 2, '#5f7f2a');
  // capucha y máscara
  faunaPixelRect(c, 10, 4, 12, 12, '#3d4a28');
  faunaPixelRect(c, 14, 1, 4, 4, '#4c5f32');
  faunaPixelRect(c, 12, 3, 8, 2, '#4c5f32');
  faunaPixelMirrorRect(c, 8, 7, 2, 7, '#2f3a20');
  faunaPixelRect(c, 11, 6, 10, 1, '#8a5a35');
  faunaPixelRect(c, 12, 7, 8, 7, '#d8c9a2');
  faunaPixelRect(c, 13, 13, 6, 2, '#b9a77e');
  faunaPixelMirrorRect(c, 8, 4, 2, 2, '#d8c9a2');
  faunaPixelMirrorRect(c, 7, 5, 1, 1, '#b9a77e');
  // bastón
  faunaPixelRect(c, 26, 5, 2, 24, '#5a3a22');
  faunaPixelRect(c, 26, 5, 1, 24, '#3f2516');
  faunaPixelRect(c, 25, 6, 4, 1, '#7a4e2e');
  faunaPixelRect(c, 24, 5, 2, 2, '#7a4e2e');
  // llama cian
  faunaPixelRect(c, 24, 2, 6, 4, '#0e5f66');
  faunaPixelRect(c, 23, 3, 7, 3, '#1fa6a1');
  faunaPixelRect(c, 26, 1, 2, 2, '#1fa6a1');
  faunaPixelRect(c, 25, 2, 4, 3, '#6fe3d6');
  faunaPixelRect(c, 26, 2, 2, 2, '#d8fff7');

  addFaunaPixelOutline(c);

  // máscara: cuencas, brillo cian y dientes
  faunaPixelRect(c, 12, 7, 1, 6, '#2f3a20');
  faunaPixelRect(c, 19, 7, 1, 6, '#2f3a20');
  faunaPixelRect(c, 13, 9, 2, 2, '#1d1a16');
  faunaPixelRect(c, 17, 9, 2, 2, '#1d1a16');
  faunaPixelRect(c, 14, 10, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 17, 10, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 15, 11, 1, 1, '#6e624a');
  faunaPixelRect(c, 14, 12, 4, 1, '#6e624a');
  faunaPixelRect(c, 14, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 16, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 18, 13, 1, 1, '#f2e6c4');
  // cuernos y pliegues de la capucha
  faunaPixelRect(c, 8, 4, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 23, 4, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 13, 3, 1, 2, '#5f733a');
  faunaPixelRect(c, 18, 3, 1, 2, '#5f733a');
  faunaPixelRect(c, 15, 1, 2, 2, '#5f733a');
  faunaPixelRect(c, 11, 8, 1, 4, '#4c5f32');
  faunaPixelRect(c, 20, 8, 1, 4, '#4c5f32');
  // capa: pliegues y luces
  faunaPixelRect(c, 11, 17, 2, 5, '#738348');
  faunaPixelRect(c, 19, 17, 2, 5, '#738348');
  faunaPixelRect(c, 15, 18, 2, 6, '#2f3a20');
  faunaPixelRect(c, 13, 23, 1, 5, '#2f3a20');
  faunaPixelRect(c, 18, 22, 1, 6, '#2f3a20');
  faunaPixelRect(c, 10, 24, 2, 2, '#738348');
  faunaPixelRect(c, 20, 24, 1, 2, '#738348');
  // collar de huesos
  faunaPixelRect(c, 12, 15, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 14, 16, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 16, 16, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 18, 15, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 13, 15, 1, 1, '#8a5a35');
  faunaPixelRect(c, 17, 15, 1, 1, '#8a5a35');
  // cinturón y bolsa
  faunaPixelRect(c, 11, 21, 10, 1, '#7a4e2e');
  faunaPixelRect(c, 17, 21, 3, 3, '#6b4a2e');
  faunaPixelRect(c, 18, 22, 1, 1, '#c07a43');
  // manos verdes
  faunaPixelRect(c, 6, 21, 1, 1, '#93b24a');
  faunaPixelRect(c, 25, 21, 1, 1, '#93b24a');
  // bastón: brillo, ataduras y amuleto
  faunaPixelRect(c, 27, 8, 1, 15, '#8a5a35');
  faunaPixelRect(c, 25, 15, 4, 1, '#b9a77e');
  faunaPixelRect(c, 25, 22, 4, 1, '#b9a77e');
  faunaPixelRect(c, 24, 12, 2, 3, '#d8c9a2');
  faunaPixelRect(c, 24, 13, 1, 1, '#1d1a16');
  faunaPixelRect(c, 25, 9, 1, 2, '#c14d35');
  // llama: núcleo y chispas
  faunaPixelRect(c, 26, 2, 1, 2, '#d8fff7');
  faunaPixelRect(c, 28, 5, 1, 1, '#0e5f66');
  faunaPixelRect(c, 24, 2, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 29, 4, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 25, 5, 1, 1, '#d8fff7');
}

function drawFaunaPixelOrcShamanBack(c) {
  // pies y base de la capa
  faunaPixelMirrorRect(c, 10, 27, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 7, 19, 18, 10, '#2f3a20');
  faunaPixelRect(c, 8, 16, 16, 11, '#4c5f32');
  faunaPixelRect(c, 10, 15, 12, 10, '#4c5f32');
  // mangas y manos
  faunaPixelMirrorRect(c, 5, 14, 5, 8, '#4c5f32');
  faunaPixelMirrorRect(c, 5, 19, 4, 2, '#6b4a2e');
  faunaPixelMirrorRect(c, 6, 21, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 24, 20, 3, 2, '#5f7f2a');
  // capucha vista desde atrás
  faunaPixelRect(c, 10, 4, 12, 12, '#3d4a28');
  faunaPixelRect(c, 14, 1, 4, 4, '#4c5f32');
  faunaPixelRect(c, 12, 3, 8, 2, '#4c5f32');
  faunaPixelMirrorRect(c, 8, 7, 2, 7, '#2f3a20');
  faunaPixelRect(c, 12, 14, 8, 1, '#8a5a35');
  faunaPixelMirrorRect(c, 8, 4, 2, 2, '#d8c9a2');
  faunaPixelMirrorRect(c, 7, 5, 1, 1, '#b9a77e');
  // bastón
  faunaPixelRect(c, 26, 5, 2, 24, '#5a3a22');
  faunaPixelRect(c, 26, 5, 1, 24, '#3f2516');
  faunaPixelRect(c, 25, 6, 4, 1, '#7a4e2e');
  faunaPixelRect(c, 24, 5, 2, 2, '#7a4e2e');
  // llama cian
  faunaPixelRect(c, 24, 2, 6, 4, '#0e5f66');
  faunaPixelRect(c, 23, 3, 7, 3, '#1fa6a1');
  faunaPixelRect(c, 26, 1, 2, 2, '#1fa6a1');
  faunaPixelRect(c, 25, 2, 4, 3, '#6fe3d6');
  faunaPixelRect(c, 26, 2, 2, 2, '#d8fff7');

  addFaunaPixelOutline(c);

  // capucha: costura central y pliegues
  faunaPixelRect(c, 15, 4, 2, 10, '#2f3a20');
  faunaPixelRect(c, 12, 5, 2, 3, '#5f733a');
  faunaPixelRect(c, 18, 6, 2, 4, '#5f733a');
  faunaPixelRect(c, 15, 1, 2, 2, '#5f733a');
  faunaPixelRect(c, 11, 8, 1, 4, '#4c5f32');
  faunaPixelRect(c, 20, 8, 1, 4, '#4c5f32');
  faunaPixelRect(c, 13, 14, 1, 1, '#b9a77e');
  faunaPixelRect(c, 18, 14, 1, 1, '#b9a77e');
  // capa: pliegues y luces
  faunaPixelRect(c, 11, 17, 2, 6, '#738348');
  faunaPixelRect(c, 19, 17, 2, 6, '#738348');
  faunaPixelRect(c, 15, 17, 2, 8, '#2f3a20');
  faunaPixelRect(c, 13, 22, 1, 6, '#2f3a20');
  faunaPixelRect(c, 18, 23, 1, 5, '#2f3a20');
  faunaPixelRect(c, 10, 25, 2, 2, '#738348');
  faunaPixelRect(c, 20, 25, 1, 2, '#738348');
  faunaPixelRect(c, 12, 21, 8, 1, '#7a4e2e');
  // manos verdes
  faunaPixelRect(c, 6, 21, 1, 1, '#93b24a');
  faunaPixelRect(c, 25, 21, 1, 1, '#93b24a');
  // bastón: brillo, ataduras y amuleto
  faunaPixelRect(c, 27, 8, 1, 15, '#8a5a35');
  faunaPixelRect(c, 25, 15, 4, 1, '#b9a77e');
  faunaPixelRect(c, 25, 22, 4, 1, '#b9a77e');
  faunaPixelRect(c, 24, 12, 2, 3, '#d8c9a2');
  faunaPixelRect(c, 24, 13, 1, 1, '#1d1a16');
  faunaPixelRect(c, 25, 9, 1, 2, '#c14d35');
  // llama: núcleo y chispas
  faunaPixelRect(c, 26, 2, 1, 2, '#d8fff7');
  faunaPixelRect(c, 28, 5, 1, 1, '#0e5f66');
  faunaPixelRect(c, 24, 2, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 29, 4, 1, 1, '#6fe3d6');
  faunaPixelRect(c, 25, 5, 1, 1, '#d8fff7');
}

// 3b) Grommash de frente (sur) y de espalda (norte).
function drawFaunaPixelGrommashFront(c) {
  // capa roja detrás
  faunaPixelMirrorRect(c, 3, 12, 5, 15, '#5a1717');
  faunaPixelMirrorRect(c, 2, 22, 3, 5, '#4a1212');
  faunaPixelMirrorRect(c, 4, 9, 5, 4, '#7a1f1f');
  // piernas y botas
  faunaPixelMirrorRect(c, 9, 21, 6, 7, '#2b3038');
  faunaPixelMirrorRect(c, 7, 27, 8, 2, '#3f474e');
  // torso y peto
  faunaPixelRect(c, 8, 11, 16, 11, '#343b44');
  faunaPixelRect(c, 10, 11, 12, 9, '#4a5560');
  faunaPixelRect(c, 11, 12, 10, 4, '#5f6b76');
  // cinturón y tassets
  faunaPixelRect(c, 8, 21, 16, 3, '#2b3038');
  faunaPixelRect(c, 9, 22, 14, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 10, 23, 5, 5, '#3f474e');
  faunaPixelRect(c, 15, 23, 2, 5, '#2b3038');
  // hombreras enormes con pinches
  faunaPixelMirrorRect(c, 4, 8, 7, 7, '#2b3038');
  faunaPixelMirrorRect(c, 5, 8, 5, 1, '#4a5560');
  faunaPixelMirrorRect(c, 4, 13, 7, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 6, 5, 2, 4, '#b9c2c7');
  faunaPixelMirrorRect(c, 9, 6, 1, 3, '#7b8790');
  // brazos
  faunaPixelMirrorRect(c, 5, 14, 4, 8, '#5f7f2a');
  faunaPixelMirrorRect(c, 5, 19, 4, 3, '#59636b');
  faunaPixelMirrorRect(c, 5, 22, 4, 2, '#6e8f32');
  faunaPixelRect(c, 24, 20, 3, 2, '#6e8f32');
  // cabeza
  faunaPixelRect(c, 11, 4, 10, 10, '#5f7f2a');
  faunaPixelRect(c, 12, 3, 8, 2, '#6e8f32');
  faunaPixelMirrorRect(c, 9, 7, 2, 4, '#5f7f2a');
  faunaPixelRect(c, 10, 2, 12, 3, '#1d1a17');
  faunaPixelMirrorRect(c, 10, 4, 2, 3, '#1d1a17');
  faunaPixelRect(c, 12, 11, 8, 3, '#93b24a');
  faunaPixelRect(c, 11, 12, 10, 3, '#2a2420');
  // colmillos
  faunaPixelRect(c, 12, 11, 2, 4, '#f2e6c4');
  faunaPixelRect(c, 18, 11, 2, 4, '#f2e6c4');
  // hacha grande
  faunaPixelRect(c, 27, 8, 2, 21, '#5a3a22');
  faunaPixelRect(c, 27, 8, 1, 21, '#3f2516');
  faunaPixelRect(c, 23, 3, 7, 2, '#59636b');
  faunaPixelRect(c, 22, 5, 8, 5, '#4a5560');
  faunaPixelRect(c, 23, 10, 7, 2, '#343b44');
  faunaPixelRect(c, 24, 12, 6, 1, '#343b44');
  faunaPixelRect(c, 29, 3, 2, 11, '#b9c2c7');

  addFaunaPixelOutline(c);

  // cara: ojos, cicatriz, nariz y colmillos
  faunaPixelMirrorRect(c, 12, 6, 3, 1, '#2a3a16');
  faunaPixelMirrorRect(c, 13, 7, 2, 1, '#2a3a16');
  faunaPixelRect(c, 13, 7, 1, 1, '#ffb02e');
  faunaPixelRect(c, 18, 7, 1, 1, '#ffb02e');
  faunaPixelRect(c, 15, 8, 2, 2, '#3f5a1e');
  faunaPixelRect(c, 12, 7, 1, 1, '#c14d35');
  faunaPixelRect(c, 11, 8, 1, 1, '#c14d35');
  faunaPixelRect(c, 13, 11, 6, 1, '#2a1a12');
  faunaPixelRect(c, 12, 11, 1, 2, '#fbf3da');
  faunaPixelRect(c, 19, 11, 1, 2, '#fbf3da');
  faunaPixelRect(c, 13, 14, 1, 1, '#b9a77e');
  faunaPixelRect(c, 18, 14, 1, 1, '#b9a77e');
  // pelo y barba
  faunaPixelRect(c, 13, 2, 3, 1, '#3a312b');
  faunaPixelRect(c, 18, 2, 2, 1, '#3a312b');
  faunaPixelRect(c, 13, 13, 1, 2, '#3a312b');
  faunaPixelRect(c, 18, 13, 1, 2, '#3a312b');
  // armadura: ribetes, remaches y emblema
  faunaPixelRect(c, 10, 11, 1, 8, '#8a4f2c');
  faunaPixelRect(c, 21, 11, 1, 8, '#8a4f2c');
  faunaPixelRect(c, 15, 12, 2, 7, '#7b8790');
  faunaPixelRect(c, 14, 14, 4, 4, '#c23a32');
  faunaPixelRect(c, 15, 15, 2, 2, '#7a1f1f');
  faunaPixelRect(c, 14, 14, 1, 1, '#e0554a');
  faunaPixelRect(c, 12, 13, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 19, 13, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 12, 18, 1, 1, '#d9e0e4');
  faunaPixelRect(c, 19, 18, 1, 1, '#d9e0e4');
  // hombreras: brillos, pinches y correas
  faunaPixelMirrorRect(c, 5, 9, 3, 1, '#59636b');
  faunaPixelMirrorRect(c, 4, 13, 7, 1, '#c07a43');
  faunaPixelRect(c, 6, 6, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 1, 2, '#e1e6e8');
  faunaPixelMirrorRect(c, 6, 11, 2, 1, '#7b8790');
  // cinturón y tassets
  faunaPixelRect(c, 15, 21, 2, 2, '#b9c2c7');
  faunaPixelRect(c, 16, 22, 1, 1, '#59636b');
  faunaPixelRect(c, 11, 21, 1, 1, '#e2a25f');
  faunaPixelRect(c, 20, 21, 1, 1, '#e2a25f');
  faunaPixelMirrorRect(c, 11, 23, 2, 1, '#59636b');
  faunaPixelMirrorRect(c, 11, 26, 2, 1, '#2b3038');
  // brazos: músculo y brazales
  faunaPixelMirrorRect(c, 6, 15, 2, 2, '#93b24a');
  faunaPixelMirrorRect(c, 5, 19, 4, 1, '#7b8790');
  faunaPixelRect(c, 25, 21, 1, 1, '#93b24a');
  // botas
  faunaPixelMirrorRect(c, 8, 27, 3, 1, '#59636b');
  faunaPixelMirrorRect(c, 7, 28, 3, 1, '#2b3038');
  // capa: pliegues y luces
  faunaPixelRect(c, 4, 13, 1, 10, '#8f2525');
  faunaPixelRect(c, 6, 15, 1, 8, '#3f0f0f');
  faunaPixelRect(c, 5, 22, 2, 4, '#8f2525');
  faunaPixelRect(c, 4, 10, 3, 2, '#a8302a');
  faunaPixelRect(c, 27, 14, 1, 9, '#8f2525');
  faunaPixelRect(c, 25, 16, 1, 8, '#3f0f0f');
  faunaPixelRect(c, 26, 23, 2, 3, '#8f2525');
  faunaPixelRect(c, 25, 10, 2, 2, '#a8302a');
  // hacha: filo, muesca y abrazaderas
  faunaPixelRect(c, 24, 3, 4, 1, '#8d979c');
  faunaPixelRect(c, 30, 4, 1, 9, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 2, 2, '#343b44');
  faunaPixelRect(c, 28, 11, 1, 4, '#c23a32');
  faunaPixelRect(c, 27, 15, 2, 2, '#c07a43');
  faunaPixelRect(c, 27, 24, 2, 2, '#c07a43');
}

function drawFaunaPixelGrommashBack(c) {
  // piernas y botas
  faunaPixelMirrorRect(c, 9, 21, 6, 7, '#2b3038');
  faunaPixelMirrorRect(c, 7, 27, 8, 2, '#3f474e');
  // capa roja cubriendo la espalda
  faunaPixelRect(c, 4, 9, 24, 18, '#5a1717');
  faunaPixelRect(c, 6, 9, 20, 5, '#7a1f1f');
  faunaPixelMirrorRect(c, 3, 25, 4, 4, '#4a1212');
  faunaPixelRect(c, 14, 26, 4, 3, '#4a1212');
  // hombreras enormes con pinches
  faunaPixelMirrorRect(c, 4, 8, 7, 7, '#2b3038');
  faunaPixelMirrorRect(c, 5, 8, 5, 1, '#4a5560');
  faunaPixelMirrorRect(c, 4, 13, 7, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 6, 5, 2, 4, '#b9c2c7');
  faunaPixelMirrorRect(c, 9, 6, 1, 3, '#7b8790');
  // brazos
  faunaPixelMirrorRect(c, 5, 14, 4, 8, '#5f7f2a');
  faunaPixelMirrorRect(c, 5, 19, 4, 3, '#59636b');
  faunaPixelMirrorRect(c, 5, 22, 4, 2, '#6e8f32');
  faunaPixelRect(c, 24, 20, 3, 2, '#6e8f32');
  // nuca, orejas y pelo
  faunaPixelRect(c, 11, 9, 10, 5, '#5f7f2a');
  faunaPixelMirrorRect(c, 9, 6, 2, 4, '#5f7f2a');
  faunaPixelRect(c, 10, 2, 12, 8, '#1d1a17');
  faunaPixelRect(c, 12, 12, 8, 2, '#3f5a1e');
  // hacha grande
  faunaPixelRect(c, 27, 8, 2, 21, '#5a3a22');
  faunaPixelRect(c, 27, 8, 1, 21, '#3f2516');
  faunaPixelRect(c, 23, 3, 7, 2, '#59636b');
  faunaPixelRect(c, 22, 5, 8, 5, '#4a5560');
  faunaPixelRect(c, 23, 10, 7, 2, '#343b44');
  faunaPixelRect(c, 24, 12, 6, 1, '#343b44');
  faunaPixelRect(c, 29, 3, 2, 11, '#b9c2c7');

  addFaunaPixelOutline(c);

  // pelo y nuca
  faunaPixelRect(c, 12, 3, 3, 1, '#3a312b');
  faunaPixelRect(c, 18, 4, 2, 1, '#3a312b');
  faunaPixelRect(c, 15, 2, 2, 1, '#3a312b');
  faunaPixelMirrorRect(c, 11, 9, 2, 2, '#93b24a');
  faunaPixelMirrorRect(c, 10, 10, 1, 2, '#3f5a1e');
  // capa: pliegues, luces, abertura y broche
  faunaPixelRect(c, 12, 10, 8, 1, '#c07a43');
  faunaPixelRect(c, 15, 10, 2, 1, '#e2a25f');
  faunaPixelRect(c, 8, 13, 1, 12, '#3f0f0f');
  faunaPixelRect(c, 15, 12, 2, 14, '#3f0f0f');
  faunaPixelRect(c, 22, 13, 1, 12, '#3f0f0f');
  faunaPixelRect(c, 6, 14, 1, 10, '#8f2525');
  faunaPixelRect(c, 12, 15, 1, 10, '#8f2525');
  faunaPixelRect(c, 19, 15, 1, 10, '#8f2525');
  faunaPixelRect(c, 25, 14, 1, 10, '#8f2525');
  faunaPixelRect(c, 8, 10, 3, 2, '#a8302a');
  faunaPixelRect(c, 18, 10, 3, 2, '#a8302a');
  faunaPixelRect(c, 5, 25, 2, 3, '#4a1212');
  faunaPixelRect(c, 24, 25, 2, 3, '#4a1212');
  faunaPixelRect(c, 15, 20, 2, 6, '#3f0f0f');
  // hombreras: brillos, pinches y correas
  faunaPixelMirrorRect(c, 5, 9, 3, 1, '#59636b');
  faunaPixelMirrorRect(c, 4, 13, 7, 1, '#c07a43');
  faunaPixelRect(c, 6, 6, 1, 2, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 1, 2, '#e1e6e8');
  faunaPixelMirrorRect(c, 6, 11, 2, 1, '#7b8790');
  // brazos: músculo y brazales
  faunaPixelMirrorRect(c, 6, 15, 2, 2, '#93b24a');
  faunaPixelMirrorRect(c, 5, 19, 4, 1, '#7b8790');
  faunaPixelRect(c, 25, 21, 1, 1, '#93b24a');
  // botas
  faunaPixelMirrorRect(c, 8, 27, 3, 1, '#59636b');
  faunaPixelMirrorRect(c, 7, 28, 3, 1, '#2b3038');
  // hacha: filo, muesca y abrazaderas
  faunaPixelRect(c, 24, 3, 4, 1, '#8d979c');
  faunaPixelRect(c, 30, 4, 1, 9, '#e1e6e8');
  faunaPixelRect(c, 25, 6, 2, 2, '#343b44');
  faunaPixelRect(c, 28, 11, 1, 4, '#c23a32');
  faunaPixelRect(c, 27, 15, 2, 2, '#c07a43');
  faunaPixelRect(c, 27, 24, 2, 2, '#c07a43');
}

// 4b) Lobo Gris de frente (sur) y de espalda (norte).
function drawFaunaPixelWolfFront(c) {
  // cola asomando apenas detrás
  faunaPixelRect(c, 5, 13, 6, 7, '#4a5158');
  faunaPixelRect(c, 4, 11, 4, 4, '#5f6870');
  faunaPixelRect(c, 4, 10, 2, 2, '#a6adb3');
  faunaPixelRect(c, 6, 19, 4, 3, '#3d444b');
  // patas delanteras (las traseras quedan ocultas tras el cuerpo)
  faunaPixelMirrorRect(c, 12, 20, 3, 8, '#4a5158');
  faunaPixelMirrorRect(c, 11, 27, 4, 2, '#23272b');
  // cuerpo angosto y pecho
  faunaPixelRect(c, 10, 13, 12, 10, '#4a5158');
  faunaPixelRect(c, 11, 14, 10, 8, '#5f6870');
  faunaPixelRect(c, 12, 15, 8, 6, '#8a9399');
  faunaPixelRect(c, 15, 16, 2, 5, '#a6adb3');
  // cabeza, orejas y mejillas
  faunaPixelRect(c, 10, 5, 12, 9, '#5f6870');
  faunaPixelRect(c, 11, 4, 10, 2, '#5f6870');
  faunaPixelMirrorRect(c, 9, 2, 3, 5, '#4a5158');
  faunaPixelMirrorRect(c, 10, 4, 1, 2, '#8a9399');
  faunaPixelMirrorRect(c, 8, 10, 2, 4, '#4a5158');
  faunaPixelMirrorRect(c, 7, 11, 1, 3, '#3d444b');
  // hocico
  faunaPixelRect(c, 13, 10, 6, 5, '#a6adb3');
  faunaPixelRect(c, 14, 9, 4, 3, '#8a9399');
  faunaPixelRect(c, 15, 11, 2, 2, '#23272b');
  faunaPixelRect(c, 14, 14, 4, 1, '#737b83');
  // colmillos
  faunaPixelRect(c, 13, 13, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 18, 13, 1, 2, '#f2e6c4');
  addFaunaPixelOutline(c);
  // ojos y cejas
  faunaPixelMirrorRect(c, 11, 7, 3, 1, '#3d444b');
  faunaPixelMirrorRect(c, 11, 8, 2, 2, '#23272b');
  faunaPixelRect(c, 12, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 19, 8, 1, 1, '#ffb347');
  // hocico: brillo, boca y colmillos
  faunaPixelRect(c, 15, 11, 1, 1, '#4a5158');
  faunaPixelRect(c, 14, 13, 4, 1, '#23272b');
  faunaPixelRect(c, 13, 13, 1, 1, '#fbf3da');
  faunaPixelRect(c, 18, 13, 1, 1, '#fbf3da');
  // pelo: frente, mejillas y orejas
  faunaPixelRect(c, 15, 5, 2, 3, '#737b83');
  faunaPixelRect(c, 13, 4, 2, 1, '#737b83');
  faunaPixelRect(c, 18, 4, 2, 1, '#737b83');
  faunaPixelMirrorRect(c, 10, 10, 2, 2, '#737b83');
  faunaPixelMirrorRect(c, 8, 12, 1, 2, '#5f6870');
  // pecho y patas
  faunaPixelRect(c, 13, 16, 2, 3, '#c2c8cc');
  faunaPixelRect(c, 17, 16, 2, 3, '#c2c8cc');
  faunaPixelMirrorRect(c, 12, 22, 1, 4, '#5f6870');
  faunaPixelMirrorRect(c, 11, 28, 2, 1, '#8a9399');
  // cola: luz y punta
  faunaPixelRect(c, 5, 12, 2, 2, '#737b83');
  faunaPixelRect(c, 4, 10, 2, 1, '#c2c8cc');
}

function drawFaunaPixelWolfBack(c) {
  // patas traseras visibles (las delanteras quedan ocultas)
  faunaPixelMirrorRect(c, 12, 20, 3, 8, '#4a5158');
  faunaPixelMirrorRect(c, 11, 27, 4, 2, '#23272b');
  // cuerpo angosto y lomo
  faunaPixelRect(c, 10, 12, 12, 11, '#4a5158');
  faunaPixelRect(c, 11, 13, 10, 4, '#5f6870');
  faunaPixelRect(c, 15, 13, 2, 10, '#3d444b');
  // cola tupida
  faunaPixelRect(c, 13, 15, 6, 10, '#3d444b');
  faunaPixelRect(c, 12, 18, 8, 6, '#4a5158');
  faunaPixelRect(c, 14, 24, 4, 3, '#a6adb3');
  faunaPixelRect(c, 15, 26, 2, 2, '#c2c8cc');
  // cabeza de espaldas, orejas y cuello
  faunaPixelRect(c, 10, 4, 12, 9, '#5f6870');
  faunaPixelRect(c, 11, 3, 10, 2, '#5f6870');
  faunaPixelMirrorRect(c, 9, 2, 3, 5, '#4a5158');
  faunaPixelMirrorRect(c, 10, 4, 1, 2, '#3d444b');
  faunaPixelRect(c, 10, 11, 12, 4, '#4a5158');
  faunaPixelMirrorRect(c, 9, 12, 2, 2, '#3d444b');
  addFaunaPixelOutline(c);
  // cabeza: pelo y orejas
  faunaPixelRect(c, 12, 4, 3, 1, '#737b83');
  faunaPixelRect(c, 15, 4, 2, 4, '#3d444b');
  faunaPixelMirrorRect(c, 9, 3, 2, 1, '#5f6870');
  // cuello erizado
  faunaPixelRect(c, 13, 12, 6, 1, '#737b83');
  faunaPixelMirrorRect(c, 11, 12, 2, 1, '#8a9399');
  faunaPixelMirrorRect(c, 10, 13, 2, 1, '#737b83');
  // lomo: luces y mechones
  faunaPixelRect(c, 11, 14, 3, 1, '#737b83');
  faunaPixelRect(c, 18, 15, 3, 1, '#737b83');
  faunaPixelRect(c, 13, 18, 2, 1, '#737b83');
  faunaPixelRect(c, 17, 19, 2, 1, '#737b83');
  // cola: borde oscuro, luz y punta
  faunaPixelRect(c, 12, 17, 1, 7, '#23272b');
  faunaPixelRect(c, 19, 16, 1, 8, '#23272b');
  faunaPixelRect(c, 14, 17, 2, 4, '#737b83');
  faunaPixelRect(c, 17, 18, 1, 4, '#23272b');
  faunaPixelRect(c, 14, 24, 4, 2, '#c2c8cc');
  faunaPixelRect(c, 15, 26, 2, 1, '#e2e6e8');
  // patas
  faunaPixelMirrorRect(c, 12, 22, 1, 4, '#5f6870');
  faunaPixelMirrorRect(c, 11, 28, 2, 1, '#8a9399');
}

// 5b) Serpiente Venenosa de frente (sur) y de espalda (norte).
function drawFaunaPixelSnakeFront(c) {
  // espiral del cuerpo
  faunaPixelRect(c, 7, 23, 18, 5, '#4f7328');
  faunaPixelRect(c, 6, 25, 20, 3, '#6f9a32');
  faunaPixelRect(c, 8, 28, 16, 1, '#3f6b24');
  faunaPixelRect(c, 9, 22, 14, 3, '#3f6b24');
  faunaPixelRect(c, 10, 21, 12, 3, '#5f8a2c');
  // cuello levantado y vientre
  faunaPixelRect(c, 13, 13, 6, 11, '#4f7328');
  faunaPixelRect(c, 13, 15, 1, 7, '#3f6b24');
  faunaPixelRect(c, 18, 15, 1, 7, '#3f6b24');
  faunaPixelRect(c, 14, 15, 4, 8, '#d9a441');
  // cabeza y hocico
  faunaPixelRect(c, 11, 6, 10, 9, '#5f8a2c');
  faunaPixelRect(c, 12, 5, 8, 2, '#7fa23a');
  faunaPixelRect(c, 13, 10, 6, 5, '#6f9a32');
  faunaPixelRect(c, 14, 13, 4, 2, '#7fa23a');
  faunaPixelMirrorRect(c, 10, 8, 2, 5, '#3f6b24');
  faunaPixelRect(c, 15, 5, 2, 4, '#b5c94a');
  // lengua bífida
  faunaPixelRect(c, 15, 14, 2, 4, '#e23b2e');
  faunaPixelRect(c, 14, 17, 1, 2, '#e23b2e');
  faunaPixelRect(c, 17, 17, 1, 2, '#e23b2e');
  // punta de la cola
  faunaPixelRect(c, 24, 23, 3, 2, '#4f7328');
  faunaPixelRect(c, 26, 21, 2, 3, '#4f7328');
  faunaPixelRect(c, 26, 20, 1, 2, '#b5c94a');

  addFaunaPixelOutline(c);

  // ojos, cejas y hocico
  faunaPixelMirrorRect(c, 12, 7, 3, 1, '#2f4a1e');
  faunaPixelMirrorRect(c, 12, 8, 3, 2, '#1a1a10');
  faunaPixelRect(c, 13, 8, 1, 2, '#ffd34d');
  faunaPixelRect(c, 18, 8, 1, 2, '#ffd34d');
  faunaPixelRect(c, 14, 11, 1, 1, '#2f4a1e');
  faunaPixelRect(c, 17, 11, 1, 1, '#2f4a1e');
  faunaPixelRect(c, 14, 13, 4, 1, '#1f3d1b');
  faunaPixelRect(c, 14, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 17, 13, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 15, 15, 1, 2, '#ff6b5a');
  // cabeza: luz y patrón
  faunaPixelRect(c, 13, 5, 2, 1, '#b5c94a');
  faunaPixelRect(c, 15, 8, 2, 2, '#d9d15a');
  faunaPixelRect(c, 12, 6, 1, 2, '#7fa23a');
  faunaPixelRect(c, 19, 6, 1, 2, '#7fa23a');
  // vientre del cuello
  faunaPixelRect(c, 14, 16, 4, 1, '#f0c96a');
  faunaPixelRect(c, 14, 18, 4, 1, '#f0c96a');
  faunaPixelRect(c, 14, 20, 4, 1, '#f0c96a');
  faunaPixelRect(c, 14, 22, 4, 1, '#f0c96a');
  faunaPixelRect(c, 14, 17, 4, 1, '#5a3a22');
  faunaPixelRect(c, 14, 19, 4, 1, '#5a3a22');
  faunaPixelRect(c, 14, 21, 4, 1, '#5a3a22');
  // espiral: rombos y sombras
  faunaPixelRect(c, 8, 24, 2, 2, '#b5c94a');
  faunaPixelRect(c, 12, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 20, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 24, 25, 2, 2, '#b5c94a');
  faunaPixelRect(c, 10, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 14, 23, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 18, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 22, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 10, 22, 2, 1, '#7fa23a');
  faunaPixelRect(c, 19, 22, 2, 1, '#7fa23a');
  // vientre de la espiral inferior
  faunaPixelRect(c, 8, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 13, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 18, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 23, 27, 2, 1, '#f0c96a');
  faunaPixelRect(c, 12, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 17, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 22, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 25, 23, 1, 1, '#6f9a32');
  faunaPixelRect(c, 26, 22, 1, 1, '#6f9a32');
  faunaPixelRect(c, 25, 22, 1, 1, '#2f4a1e');
}

function drawFaunaPixelSnakeBack(c) {
  // espiral del cuerpo
  faunaPixelRect(c, 7, 23, 18, 5, '#4f7328');
  faunaPixelRect(c, 6, 25, 20, 3, '#6f9a32');
  faunaPixelRect(c, 8, 28, 16, 1, '#3f6b24');
  faunaPixelRect(c, 9, 22, 14, 3, '#3f6b24');
  faunaPixelRect(c, 10, 21, 12, 3, '#5f8a2c');
  // cuello levantado
  faunaPixelRect(c, 13, 13, 6, 11, '#4f7328');
  faunaPixelRect(c, 13, 15, 1, 7, '#3f6b24');
  faunaPixelRect(c, 18, 15, 1, 7, '#3f6b24');
  faunaPixelRect(c, 14, 15, 4, 8, '#5f8a2c');
  // cabeza de espaldas
  faunaPixelRect(c, 11, 6, 10, 8, '#5f8a2c');
  faunaPixelRect(c, 12, 5, 8, 2, '#7fa23a');
  faunaPixelRect(c, 12, 10, 8, 4, '#5f8a2c');
  faunaPixelMirrorRect(c, 10, 8, 2, 5, '#3f6b24');
  faunaPixelRect(c, 15, 5, 2, 7, '#3f6b24');
  // punta de la cola
  faunaPixelRect(c, 24, 23, 3, 2, '#4f7328');
  faunaPixelRect(c, 26, 21, 2, 3, '#4f7328');
  faunaPixelRect(c, 26, 20, 1, 2, '#b5c94a');

  addFaunaPixelOutline(c);

  // nuca: pliegues, luces y rombos
  faunaPixelRect(c, 13, 5, 2, 1, '#b5c94a');
  faunaPixelRect(c, 15, 8, 2, 2, '#b5c94a');
  faunaPixelRect(c, 12, 6, 1, 2, '#7fa23a');
  faunaPixelRect(c, 19, 6, 1, 2, '#7fa23a');
  faunaPixelRect(c, 14, 10, 4, 1, '#7fa23a');
  faunaPixelRect(c, 15, 14, 2, 8, '#3f6b24');
  faunaPixelRect(c, 14, 16, 1, 2, '#7fa23a');
  faunaPixelRect(c, 17, 18, 1, 2, '#7fa23a');
  faunaPixelRect(c, 15, 19, 2, 2, '#b5c94a');
  faunaPixelRect(c, 14, 22, 4, 1, '#2f4a1e');
  // espiral: rombos y sombras
  faunaPixelRect(c, 8, 24, 2, 2, '#b5c94a');
  faunaPixelRect(c, 12, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 20, 23, 2, 2, '#d9d15a');
  faunaPixelRect(c, 24, 25, 2, 2, '#b5c94a');
  faunaPixelRect(c, 10, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 14, 23, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 18, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 22, 24, 1, 3, '#2f4a1e');
  faunaPixelRect(c, 10, 22, 2, 1, '#7fa23a');
  faunaPixelRect(c, 19, 22, 2, 1, '#7fa23a');
  // borde inferior de la espiral
  faunaPixelRect(c, 8, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 13, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 18, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 23, 27, 2, 1, '#f0c96a');
  faunaPixelRect(c, 12, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 17, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 22, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 25, 23, 1, 1, '#6f9a32');
  faunaPixelRect(c, 26, 22, 1, 1, '#6f9a32');
  faunaPixelRect(c, 25, 22, 1, 1, '#2f4a1e');
}

// 6b) Jabalí Silvestre de frente (sur) y de espalda (norte).
function drawFaunaPixelBoarFront(c) {
  // patas delanteras (las traseras quedan ocultas tras el cuerpo)
  faunaPixelMirrorRect(c, 12, 20, 3, 8, '#5c2e1b');
  faunaPixelMirrorRect(c, 11, 27, 4, 2, '#2a1610');
  // cuerpo angosto
  faunaPixelRect(c, 9, 13, 14, 10, '#5c2e1b');
  faunaPixelRect(c, 10, 12, 12, 4, '#4a2417');
  faunaPixelRect(c, 11, 20, 10, 3, '#8a4424');
  // cabeza, orejas y hocico
  faunaPixelRect(c, 9, 8, 14, 12, '#6b3a20');
  faunaPixelRect(c, 10, 7, 12, 3, '#8a4424');
  faunaPixelMirrorRect(c, 8, 11, 2, 6, '#4a2417');
  faunaPixelMirrorRect(c, 8, 5, 3, 5, '#4a2417');
  faunaPixelMirrorRect(c, 9, 7, 1, 2, '#8a4424');
  faunaPixelRect(c, 12, 18, 8, 2, '#8a5a3d');
  faunaPixelRect(c, 13, 15, 6, 5, '#b57a55');
  faunaPixelRect(c, 14, 14, 4, 2, '#d9a57c');
  // lomo erizado
  faunaPixelRect(c, 8, 6, 2, 3, '#2a1610');
  faunaPixelRect(c, 9, 5, 2, 3, '#2a1610');
  faunaPixelRect(c, 12, 4, 2, 4, '#2a1610');
  faunaPixelRect(c, 15, 2, 2, 5, '#2a1610');
  faunaPixelRect(c, 18, 4, 2, 4, '#2a1610');
  faunaPixelRect(c, 21, 5, 2, 3, '#2a1610');
  faunaPixelRect(c, 22, 6, 2, 3, '#2a1610');
  faunaPixelRect(c, 13, 4, 1, 2, '#5c2e1b');
  faunaPixelRect(c, 16, 2, 1, 3, '#5c2e1b');
  faunaPixelRect(c, 19, 5, 1, 2, '#5c2e1b');
  // colmillos
  faunaPixelRect(c, 10, 14, 1, 2, '#f0e2bd');
  faunaPixelRect(c, 10, 16, 2, 3, '#f0e2bd');
  faunaPixelRect(c, 21, 14, 1, 2, '#f0e2bd');
  faunaPixelRect(c, 20, 16, 2, 3, '#f0e2bd');
  addFaunaPixelOutline(c);
  // ojos y cejas
  faunaPixelMirrorRect(c, 10, 9, 3, 1, '#3a1e14');
  faunaPixelMirrorRect(c, 10, 10, 3, 2, '#3a1e14');
  faunaPixelRect(c, 11, 11, 1, 1, '#ffcf6a');
  faunaPixelRect(c, 20, 11, 1, 1, '#ffcf6a');
  // hocico: luces, fosas y boca
  faunaPixelRect(c, 15, 14, 2, 1, '#e6b891');
  faunaPixelRect(c, 14, 17, 1, 1, '#2a1610');
  faunaPixelRect(c, 17, 17, 1, 1, '#2a1610');
  faunaPixelRect(c, 13, 19, 6, 1, '#3a1e14');
  // colmillos: brillo y sombra
  faunaPixelRect(c, 10, 15, 1, 2, '#fff2d0');
  faunaPixelRect(c, 21, 15, 1, 2, '#fff2d0');
  faunaPixelRect(c, 11, 18, 1, 1, '#d9c79c');
  faunaPixelRect(c, 20, 18, 1, 1, '#d9c79c');
  // mejillas y pelo
  faunaPixelRect(c, 8, 13, 1, 2, '#6b3a20');
  faunaPixelRect(c, 23, 13, 1, 2, '#6b3a20');
  faunaPixelRect(c, 7, 13, 3, 1, '#8a4424');
  faunaPixelRect(c, 22, 13, 3, 1, '#8a4424');
  faunaPixelRect(c, 10, 15, 2, 1, '#8a4424');
  faunaPixelRect(c, 20, 15, 2, 1, '#8a4424');
  // cuerpo: luces y vientre
  faunaPixelRect(c, 12, 21, 4, 1, '#b55e2e');
  faunaPixelRect(c, 16, 21, 4, 1, '#b55e2e');
  faunaPixelRect(c, 11, 16, 2, 1, '#8a4424');
  faunaPixelRect(c, 19, 16, 2, 1, '#8a4424');
  // patas y pezuñas
  faunaPixelMirrorRect(c, 12, 22, 1, 4, '#8a4424');
  faunaPixelMirrorRect(c, 11, 28, 2, 1, '#6b5a45');
}

function drawFaunaPixelBoarBack(c) {
  // patas traseras visibles (las delanteras quedan ocultas)
  faunaPixelMirrorRect(c, 12, 20, 3, 8, '#5c2e1b');
  faunaPixelMirrorRect(c, 11, 27, 4, 2, '#2a1610');
  // cuerpo angosto y grupa
  faunaPixelRect(c, 9, 12, 14, 11, '#5c2e1b');
  faunaPixelRect(c, 10, 13, 12, 8, '#6b3a20');
  faunaPixelRect(c, 11, 12, 10, 3, '#4a2417');
  faunaPixelRect(c, 10, 21, 12, 2, '#4a2417');
  // lomo erizado
  faunaPixelMirrorRect(c, 10, 9, 2, 3, '#2a1610');
  faunaPixelMirrorRect(c, 13, 7, 2, 5, '#2a1610');
  faunaPixelRect(c, 15, 5, 2, 7, '#2a1610');
  faunaPixelMirrorRect(c, 10, 9, 1, 2, '#5c2e1b');
  faunaPixelRect(c, 14, 8, 1, 3, '#5c2e1b');
  faunaPixelRect(c, 16, 6, 1, 3, '#5c2e1b');
  // cabeza de espaldas, orejas y cuello
  faunaPixelRect(c, 10, 7, 12, 8, '#6b3a20');
  faunaPixelRect(c, 11, 6, 10, 2, '#4a2417');
  faunaPixelMirrorRect(c, 8, 4, 3, 5, '#4a2417');
  faunaPixelMirrorRect(c, 9, 6, 1, 2, '#3a1e14');
  faunaPixelRect(c, 11, 13, 10, 4, '#4a2417');
  // cola rizada
  faunaPixelRect(c, 15, 14, 2, 5, '#8a4424');
  faunaPixelRect(c, 17, 14, 3, 2, '#8a4424');
  faunaPixelRect(c, 19, 16, 2, 3, '#8a4424');
  faunaPixelRect(c, 17, 16, 2, 2, '#3a1e14');
  faunaPixelRect(c, 18, 19, 2, 4, '#5c2e1b');
  faunaPixelRect(c, 17, 22, 3, 2, '#2a1610');
  addFaunaPixelOutline(c);
  // cabeza y cuello: pelo y orejas
  faunaPixelRect(c, 13, 8, 3, 1, '#8a4424');
  faunaPixelRect(c, 15, 8, 2, 5, '#4a2417');
  faunaPixelMirrorRect(c, 9, 5, 2, 1, '#6b3a20');
  faunaPixelRect(c, 11, 14, 10, 1, '#3a1e14');
  // grupa: luces y sombras
  faunaPixelRect(c, 10, 14, 2, 1, '#8a4424');
  faunaPixelRect(c, 20, 14, 2, 1, '#8a4424');
  faunaPixelRect(c, 12, 18, 2, 1, '#8a4424');
  faunaPixelRect(c, 18, 19, 2, 1, '#8a4424');
  faunaPixelRect(c, 11, 20, 4, 1, '#b55e2e');
  faunaPixelRect(c, 17, 20, 4, 1, '#b55e2e');
  // cola: borde, luz, rizo y borla
  faunaPixelRect(c, 14, 15, 1, 4, '#3a1e14');
  faunaPixelRect(c, 21, 16, 1, 3, '#3a1e14');
  faunaPixelRect(c, 15, 15, 1, 3, '#b55e2e');
  faunaPixelRect(c, 17, 14, 2, 1, '#b55e2e');
  faunaPixelRect(c, 19, 16, 1, 2, '#b55e2e');
  faunaPixelRect(c, 18, 16, 1, 2, '#2a1610');
  faunaPixelRect(c, 18, 19, 1, 2, '#8a4424');
  faunaPixelRect(c, 17, 22, 1, 1, '#3a1e14');
  // patas y pezuñas
  faunaPixelMirrorRect(c, 12, 22, 1, 4, '#6b3a20');
  faunaPixelMirrorRect(c, 11, 28, 2, 1, '#6b5a45');
}

// 7) Yacaré de pantano: lomo de musgo, placas oscuras, hocico largo y cola levantada.
function drawFaunaPixelGator(c) {
  // cola levantada
  faunaPixelRect(c, 2, 17, 3, 4, '#5f7f2a');
  faunaPixelRect(c, 1, 19, 2, 3, '#93b24a');
  faunaPixelRect(c, 4, 19, 4, 5, '#3f5a24');
  faunaPixelRect(c, 3, 23, 5, 2, '#24351c');
  faunaPixelRect(c, 4, 24, 5, 1, '#b5c94a');
  // patas traseras
  faunaPixelRect(c, 13, 23, 3, 4, '#24351c');
  faunaPixelRect(c, 12, 26, 4, 2, '#1f2d16');
  faunaPixelRect(c, 9, 23, 4, 5, '#3f5a24');
  faunaPixelRect(c, 8, 27, 5, 2, '#24351c');
  // cuerpo
  faunaPixelRect(c, 7, 18, 15, 7, '#3f5a24');
  faunaPixelRect(c, 8, 17, 13, 3, '#5f7f2a');
  faunaPixelRect(c, 10, 23, 11, 2, '#b5c94a');
  faunaPixelRect(c, 9, 25, 11, 1, '#d9d15a');
  // patas delanteras
  faunaPixelRect(c, 22, 23, 3, 4, '#24351c');
  faunaPixelRect(c, 22, 26, 4, 2, '#1f2d16');
  faunaPixelRect(c, 18, 23, 4, 5, '#5f7f2a');
  faunaPixelRect(c, 17, 27, 5, 2, '#24351c');
  // cuello y cabeza
  faunaPixelRect(c, 21, 15, 6, 7, '#5f7f2a');
  faunaPixelRect(c, 22, 14, 4, 2, '#93b24a');
  faunaPixelRect(c, 24, 16, 3, 3, '#3f5a24');
  // hocico superior
  faunaPixelRect(c, 26, 15, 5, 5, '#5f7f2a');
  faunaPixelRect(c, 26, 14, 4, 1, '#93b24a');
  faunaPixelRect(c, 29, 15, 2, 2, '#3f5a24');
  // mandíbula inferior
  faunaPixelRect(c, 23, 20, 8, 3, '#3f5a24');
  faunaPixelRect(c, 24, 22, 7, 1, '#b5c94a');
  // dientes
  faunaPixelRect(c, 25, 19, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 27, 19, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 29, 19, 1, 2, '#f2e6c4');
  // placas del lomo
  faunaPixelRect(c, 10, 16, 3, 3, '#24351c');
  faunaPixelRect(c, 15, 15, 3, 3, '#24351c');
  faunaPixelRect(c, 20, 16, 2, 3, '#24351c');
  faunaPixelRect(c, 10, 15, 3, 1, '#93b24a');
  faunaPixelRect(c, 15, 14, 3, 1, '#93b24a');
  faunaPixelRect(c, 20, 15, 2, 1, '#93b24a');

  addFaunaPixelOutline(c);

  // ojo, ceja y fosa nasal
  faunaPixelRect(c, 24, 16, 3, 2, '#1f2d16');
  faunaPixelRect(c, 25, 16, 2, 1, '#ffb02e');
  faunaPixelRect(c, 25, 17, 1, 1, '#1a1a10');
  faunaPixelRect(c, 29, 15, 1, 1, '#1f2d16');
  // escamas y luces
  faunaPixelRect(c, 9, 18, 2, 1, '#93b24a');
  faunaPixelRect(c, 13, 17, 2, 1, '#93b24a');
  faunaPixelRect(c, 18, 18, 2, 1, '#93b24a');
  faunaPixelRect(c, 11, 20, 2, 1, '#5f7f2a');
  faunaPixelRect(c, 16, 21, 2, 1, '#5f7f2a');
  faunaPixelRect(c, 20, 19, 1, 2, '#93b24a');
  // vientre
  faunaPixelRect(c, 12, 24, 2, 1, '#f0c96a');
  faunaPixelRect(c, 16, 24, 2, 1, '#f0c96a');
  faunaPixelRect(c, 20, 24, 1, 1, '#f0c96a');
  // boca y dientes
  faunaPixelRect(c, 24, 20, 7, 1, '#1f2d16');
  faunaPixelRect(c, 25, 21, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 27, 21, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 29, 21, 1, 1, '#f2e6c4');
  // garras
  faunaPixelRect(c, 8, 28, 1, 1, '#d9a441');
  faunaPixelRect(c, 11, 28, 1, 1, '#d9a441');
  faunaPixelRect(c, 17, 28, 1, 1, '#d9a441');
  faunaPixelRect(c, 20, 28, 1, 1, '#d9a441');
  // cola: luz y borde
  faunaPixelRect(c, 1, 18, 1, 2, '#93b24a');
  faunaPixelRect(c, 3, 18, 1, 2, '#93b24a');
  faunaPixelRect(c, 5, 21, 1, 3, '#24351c');
}

function drawFaunaPixelGatorFront(c) {
  // patas traseras
  faunaPixelMirrorRect(c, 4, 17, 4, 6, '#24351c');
  faunaPixelMirrorRect(c, 3, 22, 5, 2, '#1f2d16');
  // cuerpo y espalda baja
  faunaPixelRect(c, 7, 14, 18, 9, '#3f5a24');
  faunaPixelRect(c, 9, 13, 14, 3, '#5f7f2a');
  faunaPixelRect(c, 8, 21, 16, 2, '#24351c');
  // patas delanteras
  faunaPixelMirrorRect(c, 2, 21, 5, 6, '#3f5a24');
  faunaPixelMirrorRect(c, 1, 26, 6, 2, '#24351c');
  // cabeza ancha y plana
  faunaPixelRect(c, 7, 13, 18, 8, '#5f7f2a');
  faunaPixelRect(c, 9, 12, 14, 2, '#93b24a');
  // hocico largo hacia abajo
  faunaPixelRect(c, 9, 19, 14, 10, '#5f7f2a');
  faunaPixelRect(c, 10, 20, 12, 7, '#6f9a32');
  // mandíbula clara
  faunaPixelRect(c, 11, 26, 10, 3, '#b5c94a');
  // arcos superciliares
  faunaPixelMirrorRect(c, 8, 11, 4, 3, '#3f5a24');
  faunaPixelMirrorRect(c, 9, 10, 3, 2, '#93b24a');
  // placas del lomo
  faunaPixelRect(c, 13, 8, 6, 4, '#24351c');
  faunaPixelRect(c, 14, 7, 4, 1, '#93b24a');
  faunaPixelRect(c, 10, 10, 2, 2, '#24351c');
  faunaPixelRect(c, 20, 10, 2, 2, '#24351c');
  // dientes superiores
  faunaPixelMirrorRect(c, 10, 24, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 13, 24, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 16, 24, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 19, 24, 1, 2, '#f2e6c4');

  addFaunaPixelOutline(c);

  // ojos y cejas
  faunaPixelMirrorRect(c, 9, 12, 3, 2, '#1f2d16');
  faunaPixelRect(c, 10, 12, 1, 1, '#ffb02e');
  faunaPixelRect(c, 21, 12, 1, 1, '#ffb02e');
  faunaPixelMirrorRect(c, 9, 11, 3, 1, '#93b24a');
  // hocico: fosas, luces y boca
  faunaPixelRect(c, 13, 21, 1, 2, '#1f2d16');
  faunaPixelRect(c, 18, 21, 1, 2, '#1f2d16');
  faunaPixelRect(c, 14, 21, 1, 1, '#93b24a');
  faunaPixelRect(c, 17, 21, 1, 1, '#93b24a');
  faunaPixelRect(c, 10, 24, 12, 1, '#1f2d16');
  faunaPixelRect(c, 11, 24, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 14, 24, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 17, 24, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 20, 24, 1, 1, '#f2e6c4');
  // escamas y placas
  faunaPixelRect(c, 12, 9, 2, 1, '#93b24a');
  faunaPixelRect(c, 18, 9, 2, 1, '#93b24a');
  faunaPixelRect(c, 8, 15, 1, 2, '#93b24a');
  faunaPixelRect(c, 23, 15, 1, 2, '#93b24a');
  faunaPixelRect(c, 12, 16, 2, 1, '#6f9a32');
  faunaPixelRect(c, 18, 16, 2, 1, '#6f9a32');
  faunaPixelRect(c, 14, 18, 4, 1, '#93b24a');
  // vientre
  faunaPixelRect(c, 12, 27, 8, 1, '#d9d15a');
  // garras
  faunaPixelMirrorRect(c, 2, 27, 2, 1, '#d9a441');
  faunaPixelMirrorRect(c, 5, 27, 1, 1, '#d9a441');
}

function drawFaunaPixelGatorBack(c) {
  // patas laterales
  faunaPixelMirrorRect(c, 2, 20, 6, 8, '#3f5a24');
  faunaPixelMirrorRect(c, 1, 27, 7, 2, '#24351c');
  // cuerpo y espalda
  faunaPixelRect(c, 7, 11, 18, 13, '#3f5a24');
  faunaPixelRect(c, 8, 10, 16, 4, '#5f7f2a');
  faunaPixelRect(c, 9, 22, 14, 2, '#24351c');
  // cabeza de espaldas y hocico alejándose
  faunaPixelRect(c, 10, 6, 12, 8, '#5f7f2a');
  faunaPixelRect(c, 12, 4, 8, 4, '#5f7f2a');
  faunaPixelMirrorRect(c, 8, 5, 4, 4, '#3f5a24');
  faunaPixelMirrorRect(c, 9, 4, 2, 2, '#93b24a');
  // cola larga saliendo a la derecha y levantada
  faunaPixelRect(c, 22, 18, 5, 5, '#3f5a24');
  faunaPixelRect(c, 25, 15, 4, 6, '#3f5a24');
  faunaPixelRect(c, 27, 11, 3, 6, '#5f7f2a');
  faunaPixelRect(c, 28, 8, 2, 5, '#5f7f2a');
  faunaPixelRect(c, 29, 7, 1, 2, '#93b24a');
  // placas del lomo
  faunaPixelRect(c, 14, 8, 4, 3, '#24351c');
  faunaPixelRect(c, 12, 12, 3, 3, '#24351c');
  faunaPixelRect(c, 17, 12, 3, 3, '#24351c');
  faunaPixelRect(c, 14, 16, 4, 3, '#24351c');
  faunaPixelRect(c, 12, 20, 3, 2, '#24351c');
  faunaPixelRect(c, 17, 20, 3, 2, '#24351c');
  // placas de la cola
  faunaPixelRect(c, 25, 17, 2, 2, '#24351c');
  faunaPixelRect(c, 27, 13, 2, 2, '#24351c');
  faunaPixelRect(c, 28, 9, 1, 2, '#24351c');

  addFaunaPixelOutline(c);

  // cabeza: luces de los relieves
  faunaPixelRect(c, 14, 5, 4, 1, '#93b24a');
  faunaPixelRect(c, 11, 4, 2, 1, '#93b24a');
  faunaPixelRect(c, 19, 4, 2, 1, '#93b24a');
  faunaPixelRect(c, 10, 7, 2, 1, '#93b24a');
  faunaPixelRect(c, 20, 7, 2, 1, '#93b24a');
  // placas: luces y sombras
  faunaPixelRect(c, 15, 8, 2, 1, '#93b24a');
  faunaPixelRect(c, 13, 12, 1, 2, '#93b24a');
  faunaPixelRect(c, 18, 12, 1, 2, '#93b24a');
  faunaPixelRect(c, 15, 16, 2, 1, '#93b24a');
  faunaPixelRect(c, 13, 20, 1, 1, '#93b24a');
  faunaPixelRect(c, 18, 20, 1, 1, '#93b24a');
  // escamas laterales
  faunaPixelRect(c, 8, 14, 2, 2, '#5f7f2a');
  faunaPixelRect(c, 22, 14, 2, 2, '#5f7f2a');
  faunaPixelRect(c, 8, 20, 2, 2, '#5f7f2a');
  // cola: placas, luces y punta
  faunaPixelRect(c, 24, 19, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 27, 15, 2, 3, '#93b24a');
  faunaPixelRect(c, 28, 11, 2, 2, '#93b24a');
  faunaPixelRect(c, 29, 8, 1, 2, '#d9d15a');
  faunaPixelRect(c, 25, 21, 2, 1, '#24351c');
  faunaPixelRect(c, 28, 17, 1, 1, '#24351c');
  // garras
  faunaPixelMirrorRect(c, 2, 28, 2, 1, '#d9a441');
  faunaPixelMirrorRect(c, 5, 28, 1, 1, '#d9a441');
}

// 8) Garza de juncal: cuerpo azul piedra, cuello y cabeza claros, pico y patas cobrizos.
function drawFaunaPixelHeron(c) {
  // patas
  faunaPixelRect(c, 14, 21, 2, 8, '#8a4f2c');
  faunaPixelRect(c, 13, 28, 4, 2, '#c07a43');
  faunaPixelRect(c, 19, 21, 2, 8, '#c07a43');
  faunaPixelRect(c, 19, 28, 4, 2, '#e2a25f');
  // cola
  faunaPixelRect(c, 3, 17, 6, 5, '#2b3038');
  faunaPixelRect(c, 2, 19, 4, 2, '#4a5560');
  faunaPixelRect(c, 5, 21, 4, 2, '#2b3038');
  // cuerpo
  faunaPixelRect(c, 7, 13, 14, 9, '#4a5560');
  faunaPixelRect(c, 9, 12, 10, 3, '#737b83');
  faunaPixelRect(c, 16, 14, 5, 7, '#e2e6e8');
  // ala plegada
  faunaPixelRect(c, 8, 15, 10, 6, '#2b3038');
  faunaPixelRect(c, 9, 14, 7, 2, '#4a5560');
  faunaPixelRect(c, 10, 16, 5, 4, '#4a5560');
  faunaPixelRect(c, 8, 19, 8, 2, '#23272b');
  // cuello en S
  faunaPixelRect(c, 19, 10, 4, 7, '#e2e6e8');
  faunaPixelRect(c, 19, 12, 1, 5, '#a6adb3');
  faunaPixelRect(c, 21, 7, 3, 6, '#e2e6e8');
  // cabeza
  faunaPixelRect(c, 21, 5, 6, 6, '#f2f2ee');
  faunaPixelRect(c, 22, 4, 4, 2, '#e2e6e8');
  // copete
  faunaPixelRect(c, 17, 4, 4, 2, '#2b3038');
  faunaPixelRect(c, 15, 5, 3, 1, '#4a5560');
  // pico
  faunaPixelRect(c, 27, 7, 4, 3, '#c07a43');
  faunaPixelRect(c, 29, 8, 2, 2, '#e2a25f');
  faunaPixelRect(c, 30, 9, 1, 1, '#8a4f2c');

  addFaunaPixelOutline(c);

  // ojo
  faunaPixelRect(c, 23, 6, 3, 2, '#2b3038');
  faunaPixelRect(c, 24, 7, 1, 1, '#ffb347');
  // pico: línea y brillo
  faunaPixelRect(c, 27, 8, 4, 1, '#8a4f2c');
  faunaPixelRect(c, 28, 7, 2, 1, '#e2a25f');
  // cuello: sombras
  faunaPixelRect(c, 20, 12, 1, 4, '#a6adb3');
  faunaPixelRect(c, 22, 9, 1, 3, '#d9dde0');
  // ala: plumas
  faunaPixelRect(c, 9, 15, 2, 1, '#737b83');
  faunaPixelRect(c, 12, 16, 3, 1, '#737b83');
  faunaPixelRect(c, 10, 18, 2, 1, '#737b83');
  faunaPixelRect(c, 14, 18, 2, 1, '#737b83');
  // vientre
  faunaPixelRect(c, 17, 15, 3, 2, '#f2f2ee');
  // patas: sombra y luz
  faunaPixelRect(c, 15, 21, 1, 3, '#5a3a22');
  faunaPixelRect(c, 20, 22, 1, 3, '#e2a25f');
  faunaPixelRect(c, 13, 28, 2, 1, '#e2a25f');
  faunaPixelRect(c, 20, 28, 2, 1, '#ffb347');
  // copete: luz
  faunaPixelRect(c, 16, 4, 2, 1, '#737b83');
  // pico: punta
  faunaPixelRect(c, 30, 8, 1, 2, '#ffb347');
}

function drawFaunaPixelHeronFront(c) {
  // patas
  faunaPixelRect(c, 12, 23, 2, 6, '#8a4f2c');
  faunaPixelRect(c, 18, 23, 2, 6, '#c07a43');
  faunaPixelRect(c, 10, 28, 5, 2, '#c07a43');
  faunaPixelRect(c, 17, 28, 5, 2, '#e2a25f');
  // cola detrás
  faunaPixelRect(c, 13, 21, 6, 4, '#2b3038');
  faunaPixelRect(c, 14, 24, 4, 2, '#23272b');
  // cuerpo
  faunaPixelRect(c, 8, 14, 16, 10, '#4a5560');
  faunaPixelRect(c, 11, 13, 10, 3, '#737b83');
  // alas plegadas
  faunaPixelMirrorRect(c, 6, 15, 5, 8, '#2b3038');
  faunaPixelMirrorRect(c, 7, 14, 3, 2, '#4a5560');
  // pecho
  faunaPixelRect(c, 12, 15, 8, 8, '#e2e6e8');
  faunaPixelRect(c, 14, 16, 4, 6, '#f2f2ee');
  // cuello
  faunaPixelRect(c, 14, 10, 4, 6, '#e2e6e8');
  faunaPixelRect(c, 15, 11, 2, 4, '#f2f2ee');
  // cabeza
  faunaPixelRect(c, 11, 6, 10, 5, '#f2f2ee');
  faunaPixelRect(c, 12, 5, 8, 2, '#e2e6e8');
  // copete detrás de la cabeza
  faunaPixelRect(c, 14, 3, 4, 2, '#2b3038');
  faunaPixelRect(c, 13, 4, 6, 1, '#2b3038');
  faunaPixelRect(c, 15, 2, 2, 1, '#4a5560');
  // pico hacia abajo
  faunaPixelRect(c, 15, 10, 2, 4, '#c07a43');
  faunaPixelRect(c, 14, 11, 4, 2, '#e2a25f');
  faunaPixelRect(c, 15, 14, 2, 2, '#8a4f2c');
  faunaPixelRect(c, 16, 16, 1, 1, '#ffb347');

  addFaunaPixelOutline(c);

  // ojos
  faunaPixelMirrorRect(c, 12, 7, 2, 2, '#2b3038');
  faunaPixelRect(c, 12, 7, 1, 1, '#ffb347');
  faunaPixelRect(c, 19, 7, 1, 1, '#ffb347');
  // pico: base, brillo y línea
  faunaPixelRect(c, 16, 10, 1, 3, '#8a4f2c');
  faunaPixelRect(c, 14, 11, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 11, 1, 1, '#ffb347');
  // cuello y pecho: sombras
  faunaPixelRect(c, 14, 12, 1, 3, '#a6adb3');
  faunaPixelRect(c, 17, 14, 1, 2, '#a6adb3');
  faunaPixelRect(c, 13, 18, 1, 3, '#a6adb3');
  faunaPixelRect(c, 18, 19, 1, 2, '#a6adb3');
  // alas: plumas
  faunaPixelRect(c, 7, 16, 2, 4, '#4a5560');
  faunaPixelRect(c, 23, 16, 2, 4, '#4a5560');
  faunaPixelRect(c, 6, 21, 3, 2, '#23272b');
  faunaPixelRect(c, 23, 21, 3, 2, '#23272b');
  // patas
  faunaPixelRect(c, 13, 24, 1, 3, '#5a3a22');
  faunaPixelRect(c, 19, 24, 1, 3, '#e2a25f');
  faunaPixelRect(c, 10, 28, 3, 1, '#e2a25f');
  faunaPixelRect(c, 19, 28, 3, 1, '#ffb347');
  // copete: luz
  faunaPixelRect(c, 15, 3, 2, 1, '#737b83');
}

function drawFaunaPixelHeronBack(c) {
  // patas
  faunaPixelRect(c, 12, 23, 2, 6, '#8a4f2c');
  faunaPixelRect(c, 18, 23, 2, 6, '#c07a43');
  faunaPixelRect(c, 10, 28, 5, 2, '#c07a43');
  faunaPixelRect(c, 17, 28, 5, 2, '#e2a25f');
  // cola
  faunaPixelRect(c, 12, 21, 8, 4, '#2b3038');
  faunaPixelRect(c, 13, 24, 6, 2, '#23272b');
  // cuerpo y lomo
  faunaPixelRect(c, 8, 13, 16, 10, '#4a5560');
  faunaPixelRect(c, 10, 12, 12, 3, '#737b83');
  // alas plegadas
  faunaPixelMirrorRect(c, 7, 14, 6, 8, '#2b3038');
  faunaPixelMirrorRect(c, 9, 14, 3, 2, '#4a5560');
  // nuca y cabeza
  faunaPixelRect(c, 14, 9, 4, 7, '#a6adb3');
  faunaPixelRect(c, 15, 10, 2, 5, '#d9dde0');
  faunaPixelRect(c, 11, 5, 10, 6, '#737b83');
  faunaPixelRect(c, 12, 4, 8, 2, '#4a5560');
  // punta del pico asomando
  faunaPixelRect(c, 15, 2, 2, 2, '#c07a43');
  faunaPixelRect(c, 15, 1, 2, 1, '#e2a25f');

  addFaunaPixelOutline(c);

  // nuca: línea oscura y luz
  faunaPixelRect(c, 16, 6, 1, 5, '#2b3038');
  faunaPixelRect(c, 15, 4, 2, 1, '#737b83');
  // alas: plumas y luces
  faunaPixelRect(c, 8, 15, 1, 5, '#4a5560');
  faunaPixelRect(c, 23, 15, 1, 5, '#4a5560');
  faunaPixelRect(c, 10, 16, 2, 3, '#4a5560');
  faunaPixelRect(c, 20, 16, 2, 3, '#4a5560');
  faunaPixelRect(c, 13, 15, 2, 2, '#737b83');
  faunaPixelRect(c, 17, 15, 2, 2, '#737b83');
  faunaPixelRect(c, 8, 21, 3, 2, '#23272b');
  faunaPixelRect(c, 21, 21, 3, 2, '#23272b');
  // cola: plumas
  faunaPixelRect(c, 13, 22, 2, 2, '#4a5560');
  faunaPixelRect(c, 17, 22, 2, 2, '#4a5560');
  faunaPixelRect(c, 15, 23, 2, 2, '#23272b');
  // patas
  faunaPixelRect(c, 13, 24, 1, 3, '#5a3a22');
  faunaPixelRect(c, 19, 24, 1, 3, '#e2a25f');
  faunaPixelRect(c, 10, 28, 3, 1, '#e2a25f');
  faunaPixelRect(c, 19, 28, 3, 1, '#ffb347');
}

// 9) Pingüino austral: dorso azul noche, barriga clara, pico y patas cobrizos.
function drawFaunaPixelPenguin(c) {
  // cola
  faunaPixelRect(c, 5, 22, 4, 4, '#1f242a');
  faunaPixelRect(c, 4, 24, 3, 3, '#2b3038');
  // patas
  faunaPixelRect(c, 12, 26, 5, 2, '#8a4f2c');
  faunaPixelRect(c, 11, 28, 6, 2, '#c07a43');
  faunaPixelRect(c, 19, 26, 4, 2, '#c07a43');
  faunaPixelRect(c, 19, 28, 6, 2, '#e2a25f');
  // cuerpo oscuro
  faunaPixelRect(c, 9, 9, 14, 18, '#1f242a');
  faunaPixelRect(c, 10, 7, 12, 4, '#2b3038');
  faunaPixelRect(c, 9, 12, 4, 11, '#2b3038');
  // cabeza
  faunaPixelRect(c, 12, 4, 10, 8, '#1f242a');
  faunaPixelRect(c, 13, 3, 8, 2, '#2b3038');
  // barriga blanca
  faunaPixelRect(c, 16, 11, 7, 14, '#e2e6e8');
  faunaPixelRect(c, 17, 13, 5, 10, '#f2f2ee');
  faunaPixelRect(c, 15, 12, 2, 10, '#a6adb3');
  // flipper
  faunaPixelRect(c, 11, 14, 3, 9, '#2b3038');
  faunaPixelRect(c, 10, 19, 3, 4, '#1f242a');
  // pico
  faunaPixelRect(c, 21, 9, 5, 3, '#c07a43');
  faunaPixelRect(c, 25, 10, 2, 1, '#e2a25f');
  faunaPixelRect(c, 21, 11, 4, 1, '#8a4f2c');
  // mejilla clara
  faunaPixelRect(c, 18, 9, 3, 3, '#e2e6e8');

  addFaunaPixelOutline(c);

  // ojo
  faunaPixelRect(c, 18, 7, 3, 1, '#2b3038');
  faunaPixelRect(c, 19, 8, 2, 2, '#1a1a10');
  faunaPixelRect(c, 20, 8, 1, 1, '#ffb347');
  // penacho cobrizo
  faunaPixelRect(c, 14, 3, 3, 1, '#e2a25f');
  faunaPixelRect(c, 16, 2, 2, 1, '#c07a43');
  // brillo del dorso
  faunaPixelRect(c, 11, 10, 2, 4, '#4a5560');
  faunaPixelRect(c, 10, 15, 1, 4, '#343b44');
  // barriga: sombras y luz
  faunaPixelRect(c, 15, 12, 1, 9, '#d9dde0');
  faunaPixelRect(c, 17, 12, 2, 2, '#ffffff');
  faunaPixelRect(c, 20, 20, 2, 2, '#d9dde0');
  // flipper: luz
  faunaPixelRect(c, 12, 15, 1, 5, '#4a5560');
  // pico: línea y brillo
  faunaPixelRect(c, 22, 9, 2, 1, '#e2a25f');
  faunaPixelRect(c, 25, 10, 1, 1, '#ffb347');
  faunaPixelRect(c, 21, 11, 4, 1, '#8a4f2c');
  // patas: sombra y luz
  faunaPixelRect(c, 12, 27, 4, 1, '#5a3a22');
  faunaPixelRect(c, 20, 27, 3, 1, '#8a4f2c');
  faunaPixelRect(c, 11, 28, 2, 1, '#e2a25f');
  faunaPixelRect(c, 21, 28, 2, 1, '#ffb347');
  // cola
  faunaPixelRect(c, 5, 23, 2, 2, '#343b44');
}

function drawFaunaPixelPenguinFront(c) {
  // patas
  faunaPixelMirrorRect(c, 8, 26, 6, 2, '#c07a43');
  faunaPixelMirrorRect(c, 7, 28, 6, 2, '#e2a25f');
  // cuerpo
  faunaPixelRect(c, 7, 8, 18, 19, '#1f242a');
  faunaPixelRect(c, 9, 6, 14, 3, '#2b3038');
  faunaPixelRect(c, 6, 12, 4, 11, '#2b3038');
  // cabeza
  faunaPixelRect(c, 10, 4, 12, 8, '#1f242a');
  faunaPixelRect(c, 11, 3, 10, 2, '#2b3038');
  // barriga blanca
  faunaPixelRect(c, 10, 11, 12, 15, '#e2e6e8');
  faunaPixelRect(c, 12, 13, 8, 11, '#f2f2ee');
  faunaPixelRect(c, 9, 12, 2, 11, '#a6adb3');
  faunaPixelRect(c, 21, 12, 2, 11, '#a6adb3');
  // cara blanca
  faunaPixelRect(c, 12, 8, 8, 4, '#e2e6e8');
  // pico
  faunaPixelRect(c, 14, 9, 4, 3, '#c07a43');
  faunaPixelRect(c, 15, 8, 2, 2, '#e2a25f');
  faunaPixelRect(c, 15, 12, 2, 2, '#8a4f2c');
  // aletas
  faunaPixelMirrorRect(c, 4, 12, 4, 11, '#1f242a');
  faunaPixelMirrorRect(c, 5, 21, 3, 4, '#2b3038');
  // penacho
  faunaPixelRect(c, 14, 2, 4, 2, '#e2a25f');
  faunaPixelRect(c, 13, 3, 2, 1, '#c07a43');
  faunaPixelRect(c, 18, 3, 2, 1, '#c07a43');

  addFaunaPixelOutline(c);

  // ojos
  faunaPixelMirrorRect(c, 12, 6, 2, 2, '#1a1a10');
  faunaPixelRect(c, 12, 6, 1, 1, '#ffb347');
  faunaPixelRect(c, 19, 6, 1, 1, '#ffb347');
  // cara: sombras
  faunaPixelRect(c, 13, 8, 1, 2, '#d9dde0');
  faunaPixelRect(c, 18, 8, 1, 2, '#d9dde0');
  // pico: borde oscuro
  faunaPixelRect(c, 13, 9, 1, 3, '#2b3038');
  faunaPixelRect(c, 18, 9, 1, 3, '#2b3038');
  faunaPixelRect(c, 14, 12, 1, 1, '#2b3038');
  faunaPixelRect(c, 17, 12, 1, 1, '#2b3038');
  // pico: línea y brillo
  faunaPixelRect(c, 15, 10, 2, 1, '#8a4f2c');
  faunaPixelRect(c, 15, 8, 1, 2, '#ffb347');
  // barriga: luz y sombra
  faunaPixelRect(c, 14, 14, 4, 2, '#ffffff');
  faunaPixelRect(c, 12, 24, 8, 2, '#d9dde0');
  // cuerpo: luz lateral
  faunaPixelRect(c, 7, 11, 2, 4, '#343b44');
  faunaPixelRect(c, 23, 11, 2, 4, '#343b44');
  // aletas: luz
  faunaPixelRect(c, 5, 13, 1, 5, '#343b44');
  faunaPixelRect(c, 26, 13, 1, 5, '#343b44');
  // patas: sombra y brillo
  faunaPixelRect(c, 8, 27, 4, 1, '#8a4f2c');
  faunaPixelRect(c, 20, 27, 4, 1, '#8a4f2c');
  faunaPixelRect(c, 7, 28, 2, 1, '#ffb347');
  faunaPixelRect(c, 23, 28, 2, 1, '#ffb347');
  // penacho: luz
  faunaPixelRect(c, 15, 2, 2, 1, '#ffb347');
}

function drawFaunaPixelPenguinBack(c) {
  // patas
  faunaPixelMirrorRect(c, 8, 26, 6, 2, '#c07a43');
  faunaPixelMirrorRect(c, 7, 28, 6, 2, '#e2a25f');
  // cola
  faunaPixelRect(c, 14, 23, 4, 4, '#1f242a');
  faunaPixelRect(c, 15, 26, 2, 2, '#2b3038');
  // cuerpo oscuro
  faunaPixelRect(c, 7, 8, 18, 18, '#1f242a');
  faunaPixelRect(c, 9, 6, 14, 4, '#2b3038');
  faunaPixelRect(c, 6, 12, 4, 10, '#2b3038');
  faunaPixelRect(c, 10, 4, 12, 8, '#1f242a');
  faunaPixelRect(c, 11, 3, 10, 2, '#2b3038');
  // aletas
  faunaPixelMirrorRect(c, 4, 12, 4, 11, '#1f242a');
  faunaPixelMirrorRect(c, 5, 21, 3, 4, '#2b3038');
  // flancos claros apenas visibles
  faunaPixelRect(c, 6, 14, 1, 7, '#a6adb3');
  faunaPixelRect(c, 25, 14, 1, 7, '#a6adb3');
  // penacho
  faunaPixelRect(c, 14, 2, 4, 2, '#e2a25f');
  faunaPixelRect(c, 13, 3, 2, 1, '#c07a43');
  faunaPixelRect(c, 18, 3, 2, 1, '#c07a43');

  addFaunaPixelOutline(c);

  // espalda: luz central y hombros
  faunaPixelRect(c, 14, 6, 4, 2, '#343b44');
  faunaPixelRect(c, 11, 11, 3, 2, '#343b44');
  faunaPixelRect(c, 19, 11, 3, 2, '#343b44');
  faunaPixelRect(c, 15, 14, 2, 8, '#343b44');
  faunaPixelRect(c, 11, 18, 1, 4, '#343b44');
  faunaPixelRect(c, 20, 18, 1, 4, '#343b44');
  faunaPixelRect(c, 13, 23, 6, 1, '#2b3038');
  // cabeza de espaldas
  faunaPixelRect(c, 15, 4, 2, 4, '#343b44');
  faunaPixelRect(c, 12, 8, 8, 1, '#2b3038');
  // aletas: luz
  faunaPixelRect(c, 5, 13, 1, 5, '#343b44');
  faunaPixelRect(c, 26, 13, 1, 5, '#343b44');
  // penacho: luz
  faunaPixelRect(c, 15, 2, 2, 1, '#ffb347');
  // patas: sombra y brillo
  faunaPixelRect(c, 8, 27, 4, 1, '#8a4f2c');
  faunaPixelRect(c, 20, 27, 4, 1, '#8a4f2c');
  faunaPixelRect(c, 7, 28, 2, 1, '#ffb347');
  faunaPixelRect(c, 23, 28, 2, 1, '#ffb347');
}

// 10) Ciervo del bosque: pelaje castaño, vientre y grupa claros, astas de hueso.
function drawFaunaPixelDeer(c) {
  // patas
  faunaPixelRect(c, 10, 21, 2, 8, '#5a3a22');
  faunaPixelRect(c, 10, 28, 3, 1, '#2a1610');
  faunaPixelRect(c, 7, 21, 2, 8, '#8a4f2c');
  faunaPixelRect(c, 6, 28, 3, 1, '#2a1610');
  faunaPixelRect(c, 21, 21, 2, 8, '#5a3a22');
  faunaPixelRect(c, 21, 28, 3, 1, '#2a1610');
  faunaPixelRect(c, 17, 21, 2, 8, '#8a4f2c');
  faunaPixelRect(c, 16, 28, 3, 1, '#2a1610');
  // cola
  faunaPixelRect(c, 4, 14, 3, 3, '#f2e6c4');
  faunaPixelRect(c, 6, 14, 1, 3, '#5a3a22');
  // cuerpo
  faunaPixelRect(c, 8, 15, 15, 7, '#8a4f2c');
  faunaPixelRect(c, 9, 14, 12, 2, '#c07a43');
  faunaPixelRect(c, 9, 20, 12, 2, '#f2e6c4');
  // cuello y cabeza
  faunaPixelRect(c, 21, 11, 4, 7, '#8a4f2c');
  faunaPixelRect(c, 23, 11, 2, 5, '#c07a43');
  faunaPixelRect(c, 22, 9, 6, 4, '#8a4f2c');
  faunaPixelRect(c, 27, 11, 2, 3, '#c07a43');
  // oreja
  faunaPixelRect(c, 20, 8, 2, 2, '#c07a43');
  // astas
  faunaPixelRect(c, 23, 7, 2, 2, '#d9c7a0');
  faunaPixelRect(c, 26, 7, 1, 2, '#d9c7a0');
  faunaPixelRect(c, 21, 2, 2, 2, '#d9c7a0');
  faunaPixelRect(c, 22, 4, 2, 3, '#d9c7a0');
  faunaPixelRect(c, 19, 3, 2, 2, '#d9c7a0');
  faunaPixelRect(c, 20, 5, 2, 1, '#d9c7a0');
  faunaPixelRect(c, 26, 2, 2, 2, '#d9c7a0');
  faunaPixelRect(c, 25, 4, 2, 3, '#d9c7a0');
  faunaPixelRect(c, 28, 4, 2, 2, '#d9c7a0');
  faunaPixelRect(c, 27, 6, 2, 1, '#d9c7a0');
  addFaunaPixelOutline(c);
  // ojo, hocico y oreja
  faunaPixelRect(c, 26, 10, 2, 2, '#1a1a10');
  faunaPixelRect(c, 26, 10, 1, 1, '#ffb347');
  faunaPixelRect(c, 28, 11, 1, 1, '#2a1610');
  faunaPixelRect(c, 27, 13, 2, 1, '#5a3a22');
  faunaPixelRect(c, 21, 8, 1, 1, '#5a3a22');
  // astas: luz
  faunaPixelRect(c, 21, 2, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 26, 2, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 19, 3, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 28, 4, 1, 1, '#f2e6c4');
  // pelaje: brillo y manchas
  faunaPixelRect(c, 10, 15, 8, 1, '#e2a25f');
  faunaPixelRect(c, 12, 17, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 15, 18, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 18, 17, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 11, 19, 1, 1, '#f2e6c4');
  // patas: brillo
  faunaPixelRect(c, 7, 22, 1, 4, '#c07a43');
  faunaPixelRect(c, 17, 22, 1, 4, '#c07a43');
}
function drawFaunaPixelDeerFront(c) {
  // patas delanteras (las traseras quedan ocultas tras el cuerpo)
  faunaPixelMirrorRect(c, 13, 22, 2, 7, '#8a4f2c');
  faunaPixelMirrorRect(c, 12, 28, 3, 1, '#2a1610');
  // cuerpo angosto
  faunaPixelRect(c, 11, 17, 10, 8, '#8a4f2c');
  faunaPixelRect(c, 12, 16, 8, 2, '#c07a43');
  // pecho claro
  faunaPixelRect(c, 13, 18, 6, 7, '#f2e6c4');
  // cuello
  faunaPixelRect(c, 14, 14, 4, 5, '#8a4f2c');
  faunaPixelRect(c, 14, 15, 4, 3, '#f2e6c4');
  // cabeza
  faunaPixelRect(c, 12, 8, 8, 6, '#8a4f2c');
  faunaPixelRect(c, 14, 8, 4, 2, '#c07a43');
  faunaPixelRect(c, 14, 12, 4, 3, '#c07a43');
  // orejas
  faunaPixelMirrorRect(c, 8, 9, 4, 2, '#c07a43');
  // astas
  faunaPixelMirrorRect(c, 9, 2, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 10, 4, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 11, 6, 2, 3, '#d9c7a0');
  faunaPixelMirrorRect(c, 7, 4, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 8, 5, 2, 2, '#d9c7a0');
  addFaunaPixelOutline(c);
  // ojos
  faunaPixelMirrorRect(c, 13, 10, 2, 2, '#1a1a10');
  faunaPixelRect(c, 13, 10, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 10, 1, 1, '#ffb347');
  // hocico y nariz
  faunaPixelRect(c, 15, 14, 2, 1, '#2a1610');
  faunaPixelRect(c, 16, 13, 1, 1, '#2a1610');
  // orejas: sombra
  faunaPixelMirrorRect(c, 9, 9, 2, 1, '#5a3a22');
  // astas: luz
  faunaPixelMirrorRect(c, 9, 2, 1, 1, '#f2e6c4');
  faunaPixelMirrorRect(c, 7, 4, 1, 1, '#f2e6c4');
  // cuerpo: brillo y manchas
  faunaPixelRect(c, 12, 16, 4, 1, '#e2a25f');
  faunaPixelRect(c, 16, 16, 4, 1, '#e2a25f');
  faunaPixelRect(c, 12, 20, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 19, 20, 1, 1, '#f2e6c4');
  // patas: brillo
  faunaPixelMirrorRect(c, 13, 24, 1, 3, '#c07a43');
}
function drawFaunaPixelDeerBack(c) {
  // patas traseras visibles (las delanteras quedan ocultas)
  faunaPixelMirrorRect(c, 13, 22, 2, 7, '#5a3a22');
  faunaPixelMirrorRect(c, 12, 28, 3, 1, '#2a1610');
  // cuerpo angosto
  faunaPixelRect(c, 11, 17, 10, 8, '#8a4f2c');
  faunaPixelRect(c, 12, 16, 8, 2, '#5a3a22');
  // grupa clara
  faunaPixelRect(c, 13, 21, 6, 4, '#f2e6c4');
  // cola
  faunaPixelRect(c, 15, 22, 2, 5, '#e2a25f');
  faunaPixelRect(c, 15, 26, 2, 1, '#5a3a22');
  // cuello y cabeza de espaldas
  faunaPixelRect(c, 14, 14, 4, 5, '#5a3a22');
  faunaPixelRect(c, 15, 14, 2, 4, '#2a1610');
  faunaPixelRect(c, 12, 8, 8, 6, '#8a4f2c');
  faunaPixelRect(c, 15, 7, 2, 2, '#5a3a22');
  faunaPixelMirrorRect(c, 8, 9, 4, 2, '#c07a43');
  // astas
  faunaPixelMirrorRect(c, 9, 2, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 10, 4, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 11, 6, 2, 3, '#d9c7a0');
  faunaPixelMirrorRect(c, 7, 4, 2, 2, '#d9c7a0');
  faunaPixelMirrorRect(c, 8, 5, 2, 2, '#d9c7a0');
  addFaunaPixelOutline(c);
  // orejas: sombra
  faunaPixelMirrorRect(c, 9, 9, 2, 1, '#5a3a22');
  // astas: luz
  faunaPixelMirrorRect(c, 9, 2, 1, 1, '#f2e6c4');
  faunaPixelMirrorRect(c, 7, 4, 1, 1, '#f2e6c4');
  // lomo: luz y crin
  faunaPixelRect(c, 12, 16, 3, 1, '#c07a43');
  faunaPixelRect(c, 17, 16, 3, 1, '#c07a43');
  faunaPixelRect(c, 15, 15, 2, 6, '#5a3a22');
  // grupa: sombra
  faunaPixelRect(c, 13, 24, 6, 1, '#d9c7a0');
  // patas: sombra
  faunaPixelMirrorRect(c, 13, 24, 1, 3, '#5a3a22');
}
// 11) Cabra montesa: pelaje claro, cuernos curvos oscuros, barba y patas firmes.
function drawFaunaPixelGoat(c) {
  // patas
  faunaPixelRect(c, 10, 21, 2, 8, '#a6adb3');
  faunaPixelRect(c, 9, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 7, 21, 2, 8, '#e2e6e8');
  faunaPixelRect(c, 6, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 20, 21, 2, 8, '#a6adb3');
  faunaPixelRect(c, 20, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 17, 21, 2, 8, '#e2e6e8');
  faunaPixelRect(c, 16, 28, 3, 1, '#4a2a1a');
  // cola levantada
  faunaPixelRect(c, 4, 12, 3, 4, '#e2e6e8');
  faunaPixelRect(c, 4, 11, 2, 2, '#f2f2ee');
  faunaPixelRect(c, 6, 14, 1, 2, '#a6adb3');
  // cuerpo
  faunaPixelRect(c, 7, 15, 15, 7, '#e2e6e8');
  faunaPixelRect(c, 8, 14, 12, 2, '#f2f2ee');
  faunaPixelRect(c, 8, 21, 13, 2, '#a6adb3');
  // cuello
  faunaPixelRect(c, 20, 11, 5, 7, '#e2e6e8');
  faunaPixelRect(c, 22, 11, 2, 6, '#f2f2ee');
  faunaPixelRect(c, 20, 16, 2, 2, '#a6adb3');
  // cabeza
  faunaPixelRect(c, 23, 9, 6, 5, '#f2f2ee');
  faunaPixelRect(c, 27, 12, 2, 3, '#e2e6e8');
  // oreja
  faunaPixelRect(c, 21, 9, 3, 2, '#a6adb3');
  // barba
  faunaPixelRect(c, 26, 15, 2, 4, '#a6adb3');
  faunaPixelRect(c, 27, 18, 1, 2, '#737b83');
  // cuernos curvos
  faunaPixelRect(c, 23, 7, 3, 2, '#4a5560');
  faunaPixelRect(c, 21, 5, 3, 2, '#4a5560');
  faunaPixelRect(c, 19, 4, 3, 2, '#59636b');
  faunaPixelRect(c, 18, 3, 2, 2, '#737b83');
  faunaPixelRect(c, 22, 6, 2, 2, '#2b3038');
  faunaPixelRect(c, 20, 4, 2, 2, '#2b3038');
  addFaunaPixelOutline(c);
  // ojo, nariz y boca
  faunaPixelRect(c, 25, 10, 2, 2, '#1a1a10');
  faunaPixelRect(c, 25, 10, 1, 1, '#ffb347');
  faunaPixelRect(c, 28, 12, 1, 1, '#4a2a1a');
  faunaPixelRect(c, 27, 14, 2, 1, '#5a3a22');
  // oreja: sombra
  faunaPixelRect(c, 22, 9, 1, 1, '#737b83');
  // cuernos: brillo y estrías
  faunaPixelRect(c, 19, 4, 1, 1, '#a6adb3');
  faunaPixelRect(c, 18, 3, 1, 1, '#a6adb3');
  faunaPixelRect(c, 23, 7, 1, 1, '#737b83');
  // pelaje: brillo y sombra
  faunaPixelRect(c, 9, 14, 8, 1, '#ffffff');
  faunaPixelRect(c, 9, 18, 2, 2, '#d9dde0');
  faunaPixelRect(c, 13, 19, 1, 1, '#f2f2ee');
  faunaPixelRect(c, 19, 17, 1, 2, '#a6adb3');
  // patas: brillo
  faunaPixelRect(c, 7, 22, 1, 4, '#ffffff');
  faunaPixelRect(c, 17, 22, 1, 4, '#ffffff');
}
function drawFaunaPixelGoatFront(c) {
  // patas delanteras (las traseras quedan ocultas tras el cuerpo)
  faunaPixelMirrorRect(c, 13, 22, 2, 7, '#e2e6e8');
  faunaPixelMirrorRect(c, 12, 28, 3, 1, '#4a2a1a');
  // cuerpo angosto
  faunaPixelRect(c, 11, 17, 10, 8, '#e2e6e8');
  faunaPixelRect(c, 12, 16, 8, 2, '#f2f2ee');
  faunaPixelRect(c, 13, 23, 6, 2, '#a6adb3');
  // cuello y pecho
  faunaPixelRect(c, 13, 14, 6, 5, '#e2e6e8');
  faunaPixelRect(c, 14, 15, 4, 4, '#f2f2ee');
  // cabeza
  faunaPixelRect(c, 12, 7, 8, 7, '#f2f2ee');
  faunaPixelRect(c, 14, 11, 4, 3, '#e2e6e8');
  // orejas
  faunaPixelMirrorRect(c, 8, 8, 4, 2, '#a6adb3');
  // barba
  faunaPixelRect(c, 15, 14, 2, 4, '#a6adb3');
  faunaPixelRect(c, 15, 17, 2, 2, '#737b83');
  // cuernos curvos
  faunaPixelMirrorRect(c, 12, 7, 2, 2, '#4a5560');
  faunaPixelMirrorRect(c, 10, 5, 2, 2, '#4a5560');
  faunaPixelMirrorRect(c, 8, 3, 2, 2, '#59636b');
  faunaPixelMirrorRect(c, 7, 2, 2, 2, '#737b83');
  addFaunaPixelOutline(c);
  // ojos
  faunaPixelMirrorRect(c, 13, 9, 2, 2, '#1a1a10');
  faunaPixelRect(c, 13, 9, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 9, 1, 1, '#ffb347');
  // nariz y boca
  faunaPixelRect(c, 15, 13, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 12, 1, 1, '#4a2a1a');
  // cabeza: sombra bajo el mentón
  faunaPixelRect(c, 12, 13, 3, 1, '#a6adb3');
  faunaPixelRect(c, 17, 13, 3, 1, '#a6adb3');
  // orejas: sombra
  faunaPixelMirrorRect(c, 9, 8, 2, 1, '#737b83');
  // cuernos: brillo
  faunaPixelMirrorRect(c, 8, 3, 1, 1, '#a6adb3');
  faunaPixelMirrorRect(c, 7, 2, 1, 1, '#a6adb3');
  // cuerpo: brillo y sombra
  faunaPixelRect(c, 12, 16, 3, 1, '#ffffff');
  faunaPixelRect(c, 17, 16, 3, 1, '#ffffff');
  faunaPixelMirrorRect(c, 11, 18, 1, 4, '#a6adb3');
  faunaPixelRect(c, 12, 20, 1, 2, '#d9dde0');
  faunaPixelRect(c, 19, 20, 1, 2, '#d9dde0');
  // patas: brillo
  faunaPixelMirrorRect(c, 13, 24, 1, 3, '#ffffff');
}
function drawFaunaPixelGoatBack(c) {
  // patas traseras visibles (las delanteras quedan ocultas)
  faunaPixelMirrorRect(c, 13, 22, 2, 7, '#a6adb3');
  faunaPixelMirrorRect(c, 12, 28, 3, 1, '#4a2a1a');
  // cuerpo angosto
  faunaPixelRect(c, 11, 17, 10, 8, '#e2e6e8');
  faunaPixelRect(c, 12, 16, 8, 2, '#a6adb3');
  faunaPixelRect(c, 13, 23, 6, 2, '#a6adb3');
  // cuello y cabeza de espaldas
  faunaPixelRect(c, 13, 13, 6, 6, '#a6adb3');
  faunaPixelRect(c, 15, 13, 2, 5, '#737b83');
  faunaPixelRect(c, 12, 7, 8, 7, '#e2e6e8');
  faunaPixelRect(c, 15, 6, 2, 2, '#a6adb3');
  faunaPixelMirrorRect(c, 8, 8, 4, 2, '#a6adb3');
  // cola levantada
  faunaPixelRect(c, 14, 17, 4, 5, '#f2f2ee');
  faunaPixelRect(c, 15, 21, 2, 2, '#737b83');
  faunaPixelRect(c, 14, 18, 1, 3, '#a6adb3');
  faunaPixelRect(c, 17, 18, 1, 3, '#a6adb3');
  // cuernos curvos
  faunaPixelMirrorRect(c, 12, 7, 2, 2, '#4a5560');
  faunaPixelMirrorRect(c, 10, 5, 2, 2, '#4a5560');
  faunaPixelMirrorRect(c, 8, 3, 2, 2, '#59636b');
  faunaPixelMirrorRect(c, 7, 2, 2, 2, '#737b83');
  addFaunaPixelOutline(c);
  // orejas: sombra
  faunaPixelMirrorRect(c, 9, 8, 2, 1, '#737b83');
  // cuernos: brillo
  faunaPixelMirrorRect(c, 8, 3, 1, 1, '#a6adb3');
  faunaPixelMirrorRect(c, 7, 2, 1, 1, '#a6adb3');
  // lomo: luz y crin
  faunaPixelRect(c, 12, 16, 3, 1, '#f2f2ee');
  faunaPixelRect(c, 17, 16, 3, 1, '#f2f2ee');
  faunaPixelRect(c, 15, 15, 2, 3, '#737b83');
  // cola: luz
  faunaPixelRect(c, 15, 17, 2, 2, '#ffffff');
  // cuerpo: sombra lateral
  faunaPixelMirrorRect(c, 11, 18, 1, 4, '#a6adb3');
  // patas: sombra
  faunaPixelMirrorRect(c, 13, 24, 1, 3, '#a6adb3');
}

// 12) Camello errante: pelaje arena, una joroba alta, cuello largo y patas largas.
function drawFaunaPixelCamel(c) {
  // patas
  faunaPixelRect(c, 12, 21, 2, 8, '#b9a77e');
  faunaPixelRect(c, 12, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 8, 21, 2, 8, '#d9a441');
  faunaPixelRect(c, 7, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 22, 21, 2, 8, '#b9a77e');
  faunaPixelRect(c, 22, 28, 3, 1, '#4a2a1a');
  faunaPixelRect(c, 18, 21, 2, 8, '#d9a441');
  faunaPixelRect(c, 17, 28, 3, 1, '#4a2a1a');
  // cola
  faunaPixelRect(c, 4, 14, 2, 4, '#b9a77e');
  faunaPixelRect(c, 4, 18, 2, 2, '#8a4f2c');
  // cuerpo
  faunaPixelRect(c, 7, 14, 15, 7, '#d9a441');
  faunaPixelRect(c, 8, 13, 12, 2, '#f0c96a');
  faunaPixelRect(c, 8, 20, 13, 2, '#b9a77e');
  // joroba
  faunaPixelRect(c, 11, 10, 6, 2, '#f0c96a');
  faunaPixelRect(c, 9, 12, 10, 2, '#d9a441');
  faunaPixelRect(c, 8, 14, 12, 2, '#d9a441');
  faunaPixelRect(c, 15, 11, 2, 2, '#b9a77e');
  // cuello largo
  faunaPixelRect(c, 20, 13, 4, 5, '#d9a441');
  faunaPixelRect(c, 22, 10, 4, 4, '#d9a441');
  faunaPixelRect(c, 23, 8, 3, 3, '#d9a441');
  faunaPixelRect(c, 23, 9, 2, 4, '#f0c96a');
  // cabeza
  faunaPixelRect(c, 24, 6, 5, 4, '#d9a441');
  faunaPixelRect(c, 25, 6, 3, 2, '#f0c96a');
  faunaPixelRect(c, 27, 8, 3, 4, '#b9a77e');
  // oreja
  faunaPixelRect(c, 22, 6, 2, 2, '#b9a77e');
  addFaunaPixelOutline(c);
  // ojo, nariz y boca
  faunaPixelRect(c, 26, 7, 2, 2, '#1a1a10');
  faunaPixelRect(c, 26, 7, 1, 1, '#ffb347');
  faunaPixelRect(c, 29, 9, 1, 1, '#4a2a1a');
  faunaPixelRect(c, 28, 11, 2, 1, '#5a3a22');
  // oreja: sombra
  faunaPixelRect(c, 22, 6, 1, 1, '#8a4f2c');
  // joroba: luz y pliegue
  faunaPixelRect(c, 12, 10, 3, 1, '#f0c96a');
  faunaPixelRect(c, 11, 13, 2, 1, '#8a4f2c');
  faunaPixelRect(c, 17, 12, 1, 2, '#8a4f2c');
  // cuello: pliegues
  faunaPixelRect(c, 21, 14, 1, 3, '#b9a77e');
  faunaPixelRect(c, 24, 11, 1, 2, '#b9a77e');
  // patas: rodillas y brillo
  faunaPixelRect(c, 8, 24, 2, 1, '#8a4f2c');
  faunaPixelRect(c, 18, 24, 2, 1, '#8a4f2c');
  faunaPixelRect(c, 8, 22, 1, 2, '#f0c96a');
  faunaPixelRect(c, 18, 22, 1, 2, '#f0c96a');
}
function drawFaunaPixelCamelFront(c) {
  // patas delanteras (las traseras quedan ocultas tras el cuerpo)
  faunaPixelMirrorRect(c, 12, 21, 3, 8, '#d9a441');
  faunaPixelMirrorRect(c, 11, 28, 4, 1, '#4a2a1a');
  // joroba detrás
  faunaPixelRect(c, 13, 9, 6, 3, '#d9a441');
  faunaPixelRect(c, 11, 11, 10, 4, '#d9a441');
  faunaPixelRect(c, 11, 14, 10, 2, '#b9a77e');
  // cuerpo angosto
  faunaPixelRect(c, 10, 15, 12, 8, '#d9a441');
  faunaPixelRect(c, 12, 16, 8, 7, '#f0c96a');
  faunaPixelRect(c, 11, 21, 10, 2, '#b9a77e');
  // cuello
  faunaPixelRect(c, 14, 9, 4, 7, '#d9a441');
  faunaPixelRect(c, 15, 10, 2, 6, '#f0c96a');
  // cabeza
  faunaPixelRect(c, 12, 4, 8, 6, '#d9a441');
  faunaPixelRect(c, 14, 4, 4, 2, '#f0c96a');
  faunaPixelRect(c, 14, 8, 4, 3, '#b9a77e');
  // orejas
  faunaPixelMirrorRect(c, 10, 4, 3, 2, '#b9a77e');
  addFaunaPixelOutline(c);
  // ojos
  faunaPixelMirrorRect(c, 13, 6, 2, 2, '#1a1a10');
  faunaPixelRect(c, 13, 6, 1, 1, '#ffb347');
  faunaPixelRect(c, 18, 6, 1, 1, '#ffb347');
  // nariz y boca
  faunaPixelRect(c, 15, 10, 2, 1, '#4a2a1a');
  faunaPixelRect(c, 16, 9, 1, 1, '#4a2a1a');
  // orejas: sombra
  faunaPixelMirrorRect(c, 11, 4, 1, 1, '#8a4f2c');
  // joroba: luz
  faunaPixelRect(c, 13, 9, 6, 1, '#f0c96a');
  // cuello: pliegues
  faunaPixelRect(c, 14, 12, 1, 3, '#b9a77e');
  faunaPixelRect(c, 17, 12, 1, 3, '#b9a77e');
  // cuerpo: sombra lateral
  faunaPixelMirrorRect(c, 10, 17, 1, 4, '#b9a77e');
  // patas: rodillas y brillo
  faunaPixelMirrorRect(c, 12, 25, 3, 1, '#8a4f2c');
  faunaPixelMirrorRect(c, 12, 23, 1, 2, '#f0c96a');
}
function drawFaunaPixelCamelBack(c) {
  // patas traseras visibles (las delanteras quedan ocultas)
  faunaPixelMirrorRect(c, 12, 21, 3, 8, '#d9a441');
  faunaPixelMirrorRect(c, 11, 28, 4, 1, '#4a2a1a');
  // joroba
  faunaPixelRect(c, 13, 8, 6, 2, '#f0c96a');
  faunaPixelRect(c, 12, 10, 8, 3, '#d9a441');
  faunaPixelRect(c, 11, 13, 10, 3, '#d9a441');
  faunaPixelRect(c, 17, 11, 3, 4, '#b9a77e');
  // cuerpo angosto
  faunaPixelRect(c, 10, 16, 12, 7, '#d9a441');
  faunaPixelRect(c, 11, 21, 10, 2, '#b9a77e');
  // cuello y cabeza de espaldas
  faunaPixelRect(c, 14, 8, 4, 8, '#b9a77e');
  faunaPixelRect(c, 15, 8, 2, 7, '#8a4f2c');
  faunaPixelRect(c, 12, 3, 8, 6, '#d9a441');
  faunaPixelRect(c, 15, 3, 2, 3, '#b9a77e');
  faunaPixelMirrorRect(c, 10, 4, 3, 2, '#b9a77e');
  // cola
  faunaPixelRect(c, 15, 21, 2, 6, '#b9a77e');
  faunaPixelRect(c, 15, 26, 2, 2, '#8a4f2c');
  addFaunaPixelOutline(c);
  // orejas: sombra
  faunaPixelMirrorRect(c, 11, 4, 1, 1, '#8a4f2c');
  // joroba: luz y surcos
  faunaPixelRect(c, 13, 8, 6, 1, '#f0c96a');
  faunaPixelRect(c, 11, 12, 3, 1, '#8a4f2c');
  faunaPixelRect(c, 18, 12, 3, 1, '#8a4f2c');
  faunaPixelRect(c, 15, 10, 2, 4, '#8a4f2c');
  // lomo: luz
  faunaPixelRect(c, 11, 17, 4, 1, '#f0c96a');
  faunaPixelRect(c, 17, 17, 4, 1, '#f0c96a');
  // cuerpo: sombra lateral
  faunaPixelMirrorRect(c, 10, 18, 1, 4, '#b9a77e');
  // cola: luz
  faunaPixelRect(c, 15, 22, 1, 3, '#d9a441');
  // patas: sombra
  faunaPixelMirrorRect(c, 12, 24, 1, 3, '#b9a77e');
}

// 13) Cangrejo costero: caparazón cobrizo, pinzas alzadas, ojos sobre tallos y patas laterales.
function drawFaunaPixelCrab(c) {
  // patas
  faunaPixelRect(c, 7, 20, 4, 2, '#8a3a24');
  faunaPixelRect(c, 5, 22, 3, 2, '#6e2a1c');
  faunaPixelRect(c, 9, 23, 4, 2, '#8a3a24');
  faunaPixelRect(c, 7, 25, 3, 2, '#6e2a1c');
  faunaPixelRect(c, 13, 24, 4, 2, '#8a3a24');
  faunaPixelRect(c, 12, 26, 3, 2, '#6e2a1c');
  faunaPixelRect(c, 18, 24, 4, 2, '#8a3a24');
  faunaPixelRect(c, 19, 26, 3, 2, '#6e2a1c');
  // tallos de ojos
  faunaPixelRect(c, 19, 11, 2, 4, '#b0462a');
  faunaPixelRect(c, 22, 12, 2, 4, '#8a3a24');
  faunaPixelRect(c, 19, 9, 3, 3, '#1f242a');
  faunaPixelRect(c, 22, 10, 3, 3, '#1f242a');
  // caparazón
  faunaPixelRect(c, 9, 14, 12, 10, '#b0462a');
  faunaPixelRect(c, 10, 13, 10, 2, '#d95a2b');
  faunaPixelRect(c, 10, 22, 10, 2, '#6e2a1c');
  // brazo y pinza
  faunaPixelRect(c, 20, 17, 4, 3, '#b0462a');
  faunaPixelRect(c, 24, 14, 4, 3, '#d95a2b');
  faunaPixelRect(c, 28, 13, 2, 2, '#f08a3c');
  faunaPixelRect(c, 24, 19, 4, 3, '#b0462a');
  faunaPixelRect(c, 28, 20, 2, 2, '#8a3a24');
  addFaunaPixelOutline(c);
  // ojos: brillo
  faunaPixelRect(c, 20, 9, 1, 1, '#ffb347');
  faunaPixelRect(c, 23, 10, 1, 1, '#ffb347');
  // caparazón: brillo y surcos
  faunaPixelRect(c, 11, 14, 6, 1, '#e06a3a');
  faunaPixelRect(c, 11, 17, 3, 1, '#e06a3a');
  faunaPixelRect(c, 18, 17, 2, 1, '#8a3a24');
  faunaPixelRect(c, 13, 19, 1, 1, '#f08a3c');
  faunaPixelRect(c, 16, 15, 1, 1, '#f08a3c');
  // pinza: luz y articulación
  faunaPixelRect(c, 25, 14, 2, 1, '#f08a3c');
  faunaPixelRect(c, 24, 18, 3, 1, '#6e2a1c');
  // patas: luz
  faunaPixelRect(c, 8, 20, 2, 1, '#b0462a');
  faunaPixelRect(c, 14, 24, 2, 1, '#b0462a');
  faunaPixelRect(c, 19, 24, 2, 1, '#b0462a');
}
function drawFaunaPixelCrabFront(c) {
  // patas
  faunaPixelMirrorRect(c, 6, 20, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 4, 22, 3, 2, '#6e2a1c');
  faunaPixelMirrorRect(c, 7, 23, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 5, 25, 3, 2, '#6e2a1c');
  faunaPixelMirrorRect(c, 9, 26, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 8, 28, 3, 1, '#6e2a1c');
  // brazos y pinzas alzadas
  faunaPixelMirrorRect(c, 9, 13, 3, 4, '#b0462a');
  faunaPixelMirrorRect(c, 4, 8, 5, 3, '#d95a2b');
  faunaPixelMirrorRect(c, 3, 7, 2, 2, '#f08a3c');
  faunaPixelMirrorRect(c, 4, 13, 5, 3, '#b0462a');
  faunaPixelMirrorRect(c, 3, 15, 2, 2, '#8a3a24');
  // tallos de ojos
  faunaPixelMirrorRect(c, 12, 10, 2, 4, '#b0462a');
  faunaPixelMirrorRect(c, 11, 8, 3, 3, '#1f242a');
  // caparazón
  faunaPixelRect(c, 10, 13, 12, 10, '#b0462a');
  faunaPixelRect(c, 11, 12, 10, 2, '#d95a2b');
  faunaPixelRect(c, 11, 21, 10, 2, '#e2a25f');
  addFaunaPixelOutline(c);
  // ojos: brillo
  faunaPixelRect(c, 11, 8, 1, 1, '#ffb347');
  faunaPixelRect(c, 20, 8, 1, 1, '#ffb347');
  // caparazón: brillo y manchas
  faunaPixelRect(c, 12, 14, 8, 1, '#e06a3a');
  faunaPixelRect(c, 13, 16, 2, 1, '#f08a3c');
  faunaPixelRect(c, 17, 17, 2, 1, '#8a3a24');
  faunaPixelRect(c, 15, 19, 2, 1, '#6e2a1c');
  // pinzas: luz
  faunaPixelMirrorRect(c, 5, 8, 3, 1, '#f08a3c');
  faunaPixelMirrorRect(c, 5, 15, 2, 1, '#8a3a24');
  // boca
  faunaPixelRect(c, 14, 20, 4, 1, '#6e2a1c');
  // patas: luz
  faunaPixelMirrorRect(c, 7, 20, 2, 1, '#b0462a');
  faunaPixelMirrorRect(c, 8, 23, 2, 1, '#b0462a');
  faunaPixelMirrorRect(c, 10, 26, 2, 1, '#b0462a');
}
function drawFaunaPixelCrabBack(c) {
  // patas
  faunaPixelMirrorRect(c, 6, 20, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 4, 22, 3, 2, '#6e2a1c');
  faunaPixelMirrorRect(c, 7, 23, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 5, 25, 3, 2, '#6e2a1c');
  faunaPixelMirrorRect(c, 9, 26, 4, 2, '#8a3a24');
  faunaPixelMirrorRect(c, 8, 28, 3, 1, '#6e2a1c');
  // pinzas asomando a los costados
  faunaPixelMirrorRect(c, 9, 14, 3, 4, '#8a3a24');
  faunaPixelMirrorRect(c, 4, 11, 5, 3, '#b0462a');
  faunaPixelMirrorRect(c, 3, 10, 2, 2, '#d95a2b');
  faunaPixelMirrorRect(c, 4, 16, 5, 3, '#8a3a24');
  faunaPixelMirrorRect(c, 3, 18, 2, 2, '#6e2a1c');
  // caparazón visto de atrás
  faunaPixelRect(c, 9, 13, 14, 11, '#b0462a');
  faunaPixelRect(c, 10, 12, 12, 2, '#d95a2b');
  faunaPixelRect(c, 10, 22, 12, 2, '#6e2a1c');
  addFaunaPixelOutline(c);
  // caparazón: brillo, surco central y manchas
  faunaPixelRect(c, 11, 14, 10, 1, '#e06a3a');
  faunaPixelRect(c, 15, 15, 2, 8, '#8a3a24');
  faunaPixelRect(c, 12, 17, 2, 1, '#f08a3c');
  faunaPixelRect(c, 19, 17, 2, 1, '#f08a3c');
  faunaPixelRect(c, 13, 20, 1, 1, '#6e2a1c');
  faunaPixelRect(c, 18, 20, 1, 1, '#6e2a1c');
  // pinzas: luz
  faunaPixelMirrorRect(c, 5, 11, 2, 1, '#d95a2b');
  faunaPixelMirrorRect(c, 5, 16, 2, 1, '#b0462a');
  // patas: luz
  faunaPixelMirrorRect(c, 7, 20, 2, 1, '#b0462a');
  faunaPixelMirrorRect(c, 8, 23, 2, 1, '#b0462a');
  faunaPixelMirrorRect(c, 10, 26, 2, 1, '#b0462a');
}
// 14) Cardumen de agua dulce: pez azulado; perfil para este/oeste y vista cenital para norte/sur.
function drawFaunaPixelFish(c) {
  // cola ahorquillada
  faunaPixelRect(c, 4, 8, 4, 4, '#2f6f8f');
  faunaPixelRect(c, 2, 7, 3, 3, '#4fa3c7');
  faunaPixelRect(c, 4, 20, 4, 4, '#2f6f8f');
  faunaPixelRect(c, 2, 22, 3, 3, '#4fa3c7');
  faunaPixelRect(c, 5, 11, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 5, 18, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 6, 13, 3, 6, '#2f6f8f');
  // aleta dorsal y ventral
  faunaPixelRect(c, 12, 8, 5, 2, '#4fa3c7');
  faunaPixelRect(c, 11, 10, 7, 2, '#2f6f8f');
  faunaPixelRect(c, 12, 22, 4, 2, '#2f6f8f');
  // cuerpo
  faunaPixelRect(c, 9, 12, 13, 10, '#2f6f8f');
  faunaPixelRect(c, 11, 10, 9, 3, '#4fa3c7');
  faunaPixelRect(c, 10, 21, 12, 2, '#9fd8e8');
  // cabeza y hocico
  faunaPixelRect(c, 21, 13, 6, 8, '#2f6f8f');
  faunaPixelRect(c, 27, 16, 2, 3, '#4fa3c7');
  // aleta pectoral
  faunaPixelRect(c, 18, 19, 3, 3, '#4fa3c7');
  addFaunaPixelOutline(c);
  // ojo
  faunaPixelRect(c, 24, 14, 3, 3, '#10222e');
  faunaPixelRect(c, 24, 14, 1, 1, '#f2e6c4');
  // boca y agalla
  faunaPixelRect(c, 28, 18, 2, 1, '#10222e');
  faunaPixelRect(c, 22, 15, 1, 5, '#1f3a4a');
  // línea lateral y escamas
  faunaPixelRect(c, 11, 17, 10, 1, '#9fd8e8');
  faunaPixelRect(c, 13, 14, 2, 1, '#4fa3c7');
  faunaPixelRect(c, 16, 15, 2, 1, '#4fa3c7');
  faunaPixelRect(c, 14, 19, 2, 1, '#4fa3c7');
  faunaPixelRect(c, 18, 16, 2, 1, '#9fd8e8');
  // aletas: luz
  faunaPixelRect(c, 19, 20, 1, 1, '#9fd8e8');
  faunaPixelRect(c, 12, 8, 3, 1, '#9fd8e8');
}
function drawFaunaPixelFishBack(c) {
  // cola ahorquillada abajo
  faunaPixelRect(c, 14, 21, 4, 5, '#2f6f8f');
  faunaPixelRect(c, 11, 24, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 9, 26, 3, 3, '#4fa3c7');
  faunaPixelRect(c, 18, 24, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 20, 26, 3, 3, '#4fa3c7');
  // aletas pectorales
  faunaPixelRect(c, 8, 14, 4, 4, '#4fa3c7');
  faunaPixelRect(c, 20, 14, 4, 4, '#4fa3c7');
  // cuerpo visto desde arriba
  faunaPixelRect(c, 12, 8, 8, 14, '#2f6f8f');
  faunaPixelRect(c, 10, 11, 12, 9, '#2f6f8f');
  faunaPixelRect(c, 14, 9, 4, 13, '#4fa3c7');
  // cabeza arriba
  faunaPixelRect(c, 13, 6, 6, 4, '#4fa3c7');
  faunaPixelRect(c, 14, 4, 4, 3, '#4fa3c7');
  // línea dorsal
  faunaPixelRect(c, 15, 10, 2, 8, '#9fd8e8');
  addFaunaPixelOutline(c);
  // ojos
  faunaPixelRect(c, 11, 8, 2, 2, '#10222e');
  faunaPixelRect(c, 19, 8, 2, 2, '#10222e');
  faunaPixelRect(c, 11, 8, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 19, 8, 1, 1, '#f2e6c4');
  // boca
  faunaPixelRect(c, 15, 4, 2, 1, '#10222e');
  // escamas y aletas: luz
  faunaPixelRect(c, 13, 12, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 18, 15, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 13, 18, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 18, 20, 1, 1, '#4fa3c7');
  faunaPixelRect(c, 9, 15, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 21, 15, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 9, 26, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 21, 26, 2, 1, '#9fd8e8');
}
function drawFaunaPixelFishFront(c) {
  // cola ahorquillada arriba
  faunaPixelRect(c, 14, 6, 4, 5, '#2f6f8f');
  faunaPixelRect(c, 11, 5, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 9, 3, 3, 3, '#4fa3c7');
  faunaPixelRect(c, 18, 5, 3, 3, '#2f6f8f');
  faunaPixelRect(c, 20, 3, 3, 3, '#4fa3c7');
  // aletas pectorales
  faunaPixelRect(c, 8, 14, 4, 4, '#4fa3c7');
  faunaPixelRect(c, 20, 14, 4, 4, '#4fa3c7');
  // cuerpo visto desde arriba
  faunaPixelRect(c, 12, 10, 8, 14, '#2f6f8f');
  faunaPixelRect(c, 10, 12, 12, 9, '#2f6f8f');
  faunaPixelRect(c, 14, 10, 4, 13, '#4fa3c7');
  // cabeza abajo
  faunaPixelRect(c, 13, 22, 6, 4, '#4fa3c7');
  faunaPixelRect(c, 14, 25, 4, 3, '#4fa3c7');
  // línea dorsal
  faunaPixelRect(c, 15, 14, 2, 8, '#9fd8e8');
  addFaunaPixelOutline(c);
  // ojos
  faunaPixelRect(c, 11, 21, 2, 2, '#10222e');
  faunaPixelRect(c, 19, 21, 2, 2, '#10222e');
  faunaPixelRect(c, 11, 21, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 19, 21, 1, 1, '#f2e6c4');
  // boca
  faunaPixelRect(c, 15, 27, 2, 1, '#10222e');
  // escamas y aletas: luz
  faunaPixelRect(c, 13, 18, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 18, 15, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 13, 12, 1, 2, '#4fa3c7');
  faunaPixelRect(c, 18, 10, 1, 1, '#4fa3c7');
  faunaPixelRect(c, 9, 15, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 21, 15, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 9, 3, 2, 1, '#9fd8e8');
  faunaPixelRect(c, 21, 3, 2, 1, '#9fd8e8');
}

const FAUNA_PIXEL_DRAWERS = {
  orc_warrior: { E: drawFaunaPixelOrcWarrior, S: drawFaunaPixelOrcWarriorFront, N: drawFaunaPixelOrcWarriorBack },
  orc_shaman: { E: drawFaunaPixelOrcShaman, S: drawFaunaPixelOrcShamanFront, N: drawFaunaPixelOrcShamanBack },
  orc_warchief: { E: drawFaunaPixelGrommash, S: drawFaunaPixelGrommashFront, N: drawFaunaPixelGrommashBack },
  wolf: { E: drawFaunaPixelWolf, S: drawFaunaPixelWolfFront, N: drawFaunaPixelWolfBack },
  snake: { E: drawFaunaPixelSnake, S: drawFaunaPixelSnakeFront, N: drawFaunaPixelSnakeBack },
  boar: { E: drawFaunaPixelBoar, S: drawFaunaPixelBoarFront, N: drawFaunaPixelBoarBack },
  gator: { E: drawFaunaPixelGator, S: drawFaunaPixelGatorFront, N: drawFaunaPixelGatorBack },
  heron: { E: drawFaunaPixelHeron, S: drawFaunaPixelHeronFront, N: drawFaunaPixelHeronBack },
  penguin: { E: drawFaunaPixelPenguin, S: drawFaunaPixelPenguinFront, N: drawFaunaPixelPenguinBack },
  deer: { E: drawFaunaPixelDeer, S: drawFaunaPixelDeerFront, N: drawFaunaPixelDeerBack },
  goat: { E: drawFaunaPixelGoat, S: drawFaunaPixelGoatFront, N: drawFaunaPixelGoatBack },
  camel: { E: drawFaunaPixelCamel, S: drawFaunaPixelCamelFront, N: drawFaunaPixelCamelBack },
  crab: { E: drawFaunaPixelCrab, S: drawFaunaPixelCrabFront, N: drawFaunaPixelCrabBack },
  fish: { E: drawFaunaPixelFish, S: drawFaunaPixelFishFront, N: drawFaunaPixelFishBack },
};

const faunaPixelCache = {};
function getFaunaPixelSprite(key, view = 'E') {
  const entry = FAUNA_PIXEL_DRAWERS[key];
  if (!entry) return null;
  const draw = typeof entry === 'function' ? entry : (entry[view] || entry.E);
  if (!draw) return null;
  const cacheKey = typeof entry === 'function' ? key : `${key}:${view}`;
  if (faunaPixelCache[cacheKey]) return faunaPixelCache[cacheKey];
  const cv = document.createElement('canvas');
  cv.width = FAUNA_PIXEL_SIZE; cv.height = FAUNA_PIXEL_SIZE;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  draw(c);
  faunaPixelCache[cacheKey] = cv;
  return cv;
}

// Dibuja el sprite de fauna aprobado dentro del transform actual (posición, flip y filtro de golpe).
function drawFaunaPixelSprite(ctx, species, s, dir = 'E') {
  const view = dir === 'N' ? 'N' : dir === 'S' ? 'S' : 'E';
  const spr = getFaunaPixelSprite(species, view);
  if (!spr) return false;
  const scale = s / FAUNA_PIXEL_SIZE;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(-s * 0.5), Math.round(-29 * scale), s, s);
  return true;
}

// Sprites de fauna silvestre pixel art
export function drawFaunaSprite(ctx, x, y, s, animal, isTarget = false) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.78;
  // Oeste refleja el perfil este; sur también se refleja para que el arma
  // quede en la misma mano y cambie de lado al pasar de frente a espalda.
  const flip = (animal.dir === 'W' || animal.dir === 'S') ? -1 : 1;
  const isNewFauna = Object.prototype.hasOwnProperty.call(FAUNA_PIXEL_DRAWERS, animal.species);
  const isBoss = animal.species === 'orc_warchief';
  // En las vistas de frente/espalda estos cuadrúpedos son más angostos: la sombra acompaña la silueta.
  const isNarrowQuadruped = (animal.dir === 'N' || animal.dir === 'S') &&
    ['wolf', 'boar', 'deer', 'goat', 'camel'].includes(animal.species);
  const nowFlash = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const isFlashing = animal.hitFlashUntil && nowFlash < animal.hitFlashUntil;

  ctx.save();
  ctx.translate(cx, baseY);
  if (flip === -1) ctx.scale(-1, 1);
  if (isFlashing) {
    // Destello blanco-rojo al recibir daño
    ctx.filter = 'brightness(1.85) saturate(0.3)';
  }

  if (animal.species === 'fish' && !isNewFauna) {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.fillRect(-u * 4, -u * 1, u * 8, u * 1.2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-u * 2.5, -u * 3, u * 5, u * 2.2);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-u * 4, -u * 2.8, u * 1.8, u * 1.8);
    ctx.restore();
    return;
  }

  if (animal.species === 'fish') {
    // El cardumen nuevo nada sobre una onda de agua en lugar de una sombra terrestre.
    ctx.fillStyle = 'rgba(186, 230, 253, 0.30)';
    ctx.beginPath();
    ctx.ellipse(0, -u * 0.7, u * 4.4, u * 2.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(226, 244, 255, 0.55)';
    ctx.lineWidth = Math.max(1, u * 0.28);
    ctx.beginPath();
    ctx.ellipse(0, -u * 0.7, u * 3.6, u * 1.8, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Sombra (los sprites nuevos tienen una silueta más ancha y apoyan sobre una base acorde)
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(
      0,
      0,
      u * (isNewFauna ? (isBoss ? 6.5 : (isNarrowQuadruped ? 3.5 : 5.2)) : 4),
      u * (isNewFauna ? (isBoss ? 2.2 : 1.8) : 1.5),
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  if (isNewFauna) {
    if (isBoss) {
      ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, -u * 1.2, u * 5.2, u * 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawFaunaPixelSprite(ctx, animal.species, s, animal.dir);
  } else {
    switch (animal.species) {
      case 'deer':
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-u * 2.5, -u * 3, u * 1, u * 3);
        ctx.fillRect(u * 1.5, -u * 3, u * 1, u * 3);
        ctx.fillStyle = '#b45309';
        ctx.fillRect(-u * 3, -u * 5.2, u * 5.8, u * 2.6);
        ctx.fillRect(u * 1.8, -u * 7.2, u * 2.2, u * 2.4);
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(-u * 3.6, -u * 5, u * 1, u * 1.2);
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(u * 2.2, -u * 9, u * 0.8, u * 2);
        ctx.fillRect(u * 3.2, -u * 8.6, u * 0.8, u * 1.6);
        break;

      case 'goat':
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(-u * 2.5, -u * 4.5, u * 5, u * 2.5);
        ctx.fillRect(-u * 2, -u * 2, u * 1, u * 2);
        ctx.fillRect(u * 1.2, -u * 2, u * 1, u * 2);
        ctx.fillRect(u * 1.5, -u * 6.2, u * 2, u * 2.2);
        ctx.fillStyle = '#64748b';
        ctx.fillRect(u * 1.2, -u * 7.5, u * 1.6, u * 1.4);
        break;

      case 'gator':
        ctx.fillStyle = '#365314';
        ctx.fillRect(-u * 5, -u * 2.4, u * 10, u * 2);
        ctx.fillStyle = '#4d7c0f';
        ctx.fillRect(-u * 3.5, -u * 3, u * 6.5, u * 1.2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(u * 3, -u * 2.8, u * 0.9, u * 0.9);
        break;

      case 'heron':
        ctx.fillStyle = '#64748b';
        ctx.fillRect(-u * 0.8, -u * 4, u * 0.9, u * 4);
        ctx.fillRect(u * 0.5, -u * 4, u * 0.9, u * 4);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-u * 2, -u * 6.2, u * 3.6, u * 2.4);
        ctx.fillRect(u * 0.8, -u * 8.6, u * 1.5, u * 2.8);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(u * 2.2, -u * 8.2, u * 2, u * 0.9);
        break;

      case 'camel':
        ctx.fillStyle = '#d97706';
        ctx.fillRect(-u * 2.8, -u * 3, u * 1, u * 3);
        ctx.fillRect(u * 1.8, -u * 3, u * 1, u * 3);
        ctx.fillStyle = '#f59e0b';
        ctx.fillRect(-u * 3.2, -u * 5.8, u * 6, u * 3);
        ctx.fillRect(-u * 1.5, -u * 7.4, u * 2.6, u * 1.8);
        ctx.fillRect(u * 2.4, -u * 8, u * 2, u * 2.8);
        break;

      case 'crab':
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(-u * 2.4, -u * 2.5, u * 4.8, u * 2.2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-u * 3.5, -u * 3.4, u * 1.4, u * 1.4);
        ctx.fillRect(u * 2.1, -u * 3.4, u * 1.4, u * 1.4);
        break;

      case 'penguin':
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-u * 1.8, -u * 5.5, u * 3.6, u * 5);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-u * 1, -u * 4.2, u * 2, u * 3.4);
        ctx.fillStyle = '#f97316';
        ctx.fillRect(u * 1.2, -u * 4.8, u * 1.2, u * 0.8);
        break;
    }
  }

  ctx.restore();

  // Barra de vida estilo Tibia (heridos, aggro, jefes o target activo)
  if (animal.maxHp && (animal.hp < animal.maxHp || animal.aggro || isBoss || isTarget)) {
    const bw = Math.max(isBoss ? 28 : 20, s * (isBoss ? 0.88 : 0.72));
    const bh = isBoss ? 4.5 : 3.5;
    const bx = cx - bw / 2;
    // Los sprites nuevos son más altos: subir la barra para que no tape la cara.
    const by = baseY - u * (isNewFauna ? 15.6 : (isBoss ? 11.2 : 9.8));
    const pct = Math.max(0, Math.min(1, animal.hp / animal.maxHp));
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
    if (isBoss) {
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx - 1, by - 1, bw + 2, bh + 2);
    }
    ctx.fillStyle = pct > 0.5 ? '#22c55e' : pct > 0.25 ? '#eab308' : '#ef4444';
    ctx.fillRect(bx, by, bw * pct, bh);

    if (isBoss || isTarget) {
      ctx.save();
      ctx.font = `700 ${Math.max(9, Math.round(s * 0.26))}px system-ui, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const label = `${isBoss ? '👑 ' : ''}${animal.name || ''} (${Math.max(0, Math.ceil(animal.hp))}/${animal.maxHp})`;
      ctx.fillStyle = 'rgba(0,0,0,0.85)';
      ctx.fillText(label, cx + 1, by - 2);
      ctx.fillStyle = isBoss ? '#fde047' : '#fca5a5';
      ctx.fillText(label, cx, by - 3);
      ctx.restore();
    }
  }
}

// El Explorador es la apariencia base/fallback y usa el mismo compositor de capas que las variantes.
export function drawTibiaCharacterSprite(ctx, cx, cy, s, player, currTile, isNight) {
  drawCharacterAppearance(ctx, cx, cy, s, player, currTile, isNight, 'base');
}

function drawPixelCluster(ctx, cx, cy, u, rects, color) {
  ctx.fillStyle = color;
  rects.forEach(([rx, ry, rw, rh]) => {
    ctx.fillRect(cx + rx * u, cy + ry * u, rw * u, rh * u);
  });
}

// Estructuras de aldeas por facción (chozas y fogatas)
export function drawSettlementStructure(ctx, x, y, s, struct) {
  const u = Math.max(1.8, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.88;

  if (struct.type === 'campfire') {
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - u * 3, baseY - u * 2, u * 6, u * 2);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 2, baseY - u * 2.5, u * 4, u * 1.2);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(cx - u * 1.5, baseY - u * 5.2, u * 3, u * 3);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(cx - u * 0.8, baseY - u * 4.5, u * 1.6, u * 2);
    return;
  }

  // Sombra de choza
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(cx - u * 7, baseY - u * 1.5, u * 14, u * 2.5);

  const f = struct.factionId;
  if (f === 'dwarves') {
    // Salón de piedra con techo dorado/gris
    ctx.fillStyle = '#475569';
    ctx.fillRect(cx - u * 6.5, baseY - u * 10, u * 13, u * 9.5);
    ctx.fillStyle = '#64748b';
    ctx.fillRect(cx - u * 7, baseY - u * 12, u * 14, u * 3);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(cx - u * 5.5, baseY - u * 11.2, u * 11, u * 1.2);
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - u * 2, baseY - u * 5.5, u * 4, u * 5);
  } else if (f === 'elves') {
    // Pabellón de madera clara con techo verde esmeralda
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 5.5, baseY - u * 8.5, u * 11, u * 8);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(cx - u * 7.5, baseY - u * 12.5, u * 15, u * 4.5);
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(cx - u * 5, baseY - u * 14, u * 10, u * 2);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cx - u * 1.5, baseY - u * 5, u * 3, u * 4.5);
  } else if (f === 'orcs') {
    // Carpa de cuero y picos naranja/marrón
    ctx.fillStyle = '#7c2d12';
    ctx.fillRect(cx - u * 6.5, baseY - u * 9, u * 13, u * 8.5);
    ctx.fillStyle = '#c2410c';
    ctx.fillRect(cx - u * 5, baseY - u * 12, u * 10, u * 3.5);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - u * 6.5, baseY - u * 11, u * 1.2, u * 2.5);
    ctx.fillRect(cx + u * 5.3, baseY - u * 11, u * 1.2, u * 2.5);
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(cx - u * 1.8, baseY - u * 5, u * 3.6, u * 4.5);
  } else {
    // Cabaña humana clásica con techo de paja/madera
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(cx - u * 6, baseY - u * 8.5, u * 12, u * 8);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cx - u * 7, baseY - u * 12, u * 14, u * 4);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - u * 5, baseY - u * 13.5, u * 10, u * 2);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - u * 1.6, baseY - u * 5, u * 3.2, u * 4.5);
  }
}

// Aldeanos / NPCs por facción estilo Tibia
export function drawVillagerSprite(ctx, x, y, s, npc) {
  const u = Math.max(1.4, s / 18);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.8;

  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, u * 4.2, u * 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  const palettes = {
    humans: { skin: '#fde68a', tunic: '#0284c7', hair: '#78350f', h: 1 },
    elves: { skin: '#fef3c7', tunic: '#16a34a', hair: '#fef08a', h: 1.05 },
    orcs: { skin: '#65a30d', tunic: '#ea580c', hair: '#1c1917', h: 1.08 },
    dwarves: { skin: '#fed7aa', tunic: '#ca8a04', hair: '#92400e', h: 0.85 }
  };
  const pal = palettes[npc.factionId] || palettes.humans;
  const H = pal.h;

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - u * 2.2, baseY - u * 3 * H, u * 4.4, u * 3 * H);
  ctx.fillStyle = pal.tunic;
  ctx.fillRect(cx - u * 2.8, baseY - u * 7.2 * H, u * 5.6, u * 4.5 * H);
  ctx.fillStyle = pal.skin;
  ctx.fillRect(cx - u * 2, baseY - u * 10.2 * H, u * 4, u * 3.2 * H);
  ctx.fillStyle = pal.hair;
  ctx.fillRect(cx - u * 2.2, baseY - u * 11 * H, u * 4.4, u * 1.4);
}

// --- Arquitectura multi-tile de ciudades estilo Tibia ---
export function drawTownFloor(ctx, x, y, s, floorType) {
  const u = Math.max(1.5, s / 16);
  if (floorType === 'pier') {
    // Dejar ver el agua entre tablones y pilotes laterales del muelle
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x, y + u * 1.5, s + 1, s - u * 3);
    ctx.fillStyle = '#92400e';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x + i * (s / 4) + 1, y + u * 2, s / 4 - 2, s - u * 4);
    }
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 1, y + u * 2, s - 2, u * 1.2);
    return;
  }
  if (floorType === 'depot') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#475569';
    ctx.fillRect(x + 1, y + 1, s / 2 - 2, s / 2 - 2);
    ctx.fillRect(x + s / 2 + 1, y + s / 2 + 1, s / 2 - 2, s / 2 - 2);
    return;
  }
  if (floorType === 'wood') {
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#71492a';
    ctx.fillRect(x + 1, y + 1, s - 2, s / 2 - 2);
    ctx.fillRect(x + 1, y + s / 2 + 1, s - 2, s / 2 - 2);
    return;
  }
  if (floorType === 'marble') {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + 1, y + 1, s / 2 - 1, s / 2 - 1);
    ctx.fillRect(x + s / 2, y + s / 2, s / 2 - 1, s / 2 - 1);
    ctx.fillStyle = 'rgba(234,179,8,0.22)';
    ctx.fillRect(x + s / 2 - 1, y, 2, s);
    return;
  }
  if (floorType === 'basalt') {
    ctx.fillStyle = '#292524';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(x + 1, y + 1, s / 2 - 2, s / 2 - 2);
    ctx.fillRect(x + s / 2 + 1, y + s / 2 + 1, s / 2 - 2, s / 2 - 2);
    return;
  }
  if (floorType === 'dirt_plaza') {
    ctx.fillStyle = '#573b26';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#6b472d';
    ctx.fillRect(x + u * 2, y + u * 2, u * 5, u * 4);
    ctx.fillRect(x + u * 8, y + u * 9, u * 5, u * 4);
    return;
  }
  if (floorType === 'elf_wood') {
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#a16207';
    ctx.fillRect(x + 1, y + 1, s - 2, s / 2 - 2);
    ctx.fillRect(x + 1, y + s / 2 + 1, s - 2, s / 2 - 2);
    return;
  }
  if (floorType === 'elf_moss') {
    ctx.fillStyle = '#14532d';
    ctx.fillRect(x, y, s + 1, s + 1);
    ctx.fillStyle = '#166534';
    ctx.fillRect(x + u * 2, y + u * 2, u * 6, u * 5);
    ctx.fillRect(x + u * 8, y + u * 8, u * 6, u * 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(x + u * 4, y + u * 11, u * 1.4, u * 1.4);
    return;
  }
  // Calle empedrada (cobble)
  ctx.fillStyle = '#475569';
  ctx.fillRect(x, y, s + 1, s + 1);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + u, y + u, u * 6, u * 5);
  ctx.fillRect(x + u * 8, y + u * 2, u * 6, u * 4);
  ctx.fillRect(x + u * 2, y + u * 8, u * 5, u * 6);
  ctx.fillRect(x + u * 8, y + u * 7, u * 6, u * 7);
}

export function drawTownWall(ctx, x, y, s, isDoor, wallStyle = 'stone') {
  const u = Math.max(1.8, s / 16);
  if (isDoor) {
    // Marco de puerta abierta estilo Tibia
    ctx.fillStyle = '#475569';
    ctx.fillRect(x, y - u * 4, u * 3, s + u * 4);
    ctx.fillRect(x + s - u * 3, y - u * 4, u * 3, s + u * 4);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + u * 2.5, y - u * 5, s - u * 5, u * 3);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x + u * 2.5, y, u * 2, s * 0.7);
    return;
  }
  if (wallStyle === 'palisade') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x, y - u * 4, s + 1, s + u * 4);
    ctx.fillStyle = '#78350f';
    for (let i = 0; i < 3; i++) {
      ctx.fillRect(x + i * (s / 3) + 1, y - u * 6, s / 3 - 2, s + u * 5);
    }
    ctx.fillStyle = '#292524';
    ctx.fillRect(x, y + u * 2, s + 1, u * 2);
    return;
  }
  if (wallStyle === 'dwarf_stone') {
    ctx.fillStyle = '#1c1917';
    ctx.fillRect(x, y - u * 4, s + 1, s + u * 4);
    ctx.fillStyle = '#44403c';
    ctx.fillRect(x, y - u * 5, s + 1, u * 6);
    ctx.fillStyle = '#ca8a04';
    ctx.fillRect(x + u, y - u * 3, s - u * 2, u * 1.4);
    return;
  }
  if (wallStyle === 'elf_trunk') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(x, y - u * 4, s + 1, s + u * 4);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + u * 1.5, y - u * 4, s - u * 3, s + u * 3);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(x, y - u * 5.5, s + 1, u * 4.5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(x + u * 2, y - u * 4.5, s - u * 4, u * 2);
    return;
  }
  // Muro de piedra 2.5D con cara superior
  ctx.fillStyle = '#334155';
  ctx.fillRect(x, y - u * 4, s + 1, s + u * 4);
  ctx.fillStyle = '#64748b';
  ctx.fillRect(x, y - u * 5, s + 1, u * 6);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + u, y - u * 4, s - u * 2, u * 2);
}

export function drawTownProp(ctx, x, y, s, prop) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const by = y + s * 0.85;
  if (prop === 'counter') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x + 1, y + u * 3, s - 2, u * 9);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 1, y + u * 2, s - 2, u * 4);
  } else if (prop === 'depot_box') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - u * 5, by - u * 8, u * 10, u * 7);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(cx - u * 5, by - u * 8, u * 10, u * 1.5);
    ctx.fillRect(cx - u * 1, by - u * 5.5, u * 2, u * 2);
  } else if (prop === 'potion_shelf') {
    ctx.fillStyle = '#5c3a21';
    ctx.fillRect(cx - u * 5.5, by - u * 11, u * 11, u * 10);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(cx - u * 4, by - u * 9.5, u * 2, u * 2.5);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(cx - u * 1, by - u * 9.5, u * 2, u * 2.5);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(cx + u * 2, by - u * 9.5, u * 2, u * 2.5);
  } else if (prop === 'anvil') {
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - u * 4, by - u * 6, u * 8, u * 5);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - u * 5, by - u * 7.5, u * 10, u * 2.5);
  } else if (prop === 'lantern') {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(cx - u * 1, by - u * 11, u * 2, u * 11);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - u * 2, by - u * 13, u * 4, u * 3);
  } else if (prop === 'altar') {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cx - u * 5.5, by - u * 7, u * 11, u * 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(cx - u * 6, by - u * 8.5, u * 12, u * 2);
    ctx.fillStyle = '#eab308';
    ctx.fillRect(cx - u * 3, by - u * 6, u * 6, u * 1.5);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - u * 1.6, by - u * 12, u * 3.2, u * 3.5);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - u * 0.8, by - u * 13, u * 1.6, u * 2);
  } else if (prop === 'caravan_cart') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 6, by - u * 5, u * 12, u * 3.5);
    ctx.fillStyle = '#f5f5f4';
    ctx.fillRect(cx - u * 5.5, by - u * 10, u * 11, u * 5.5);
    ctx.fillStyle = '#d6d3d1';
    ctx.fillRect(cx - u * 5.5, by - u * 6, u * 11, u * 1.5);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - u * 5, by - u * 2.5, u * 3, u * 2.5);
    ctx.fillRect(cx + u * 2, by - u * 2.5, u * 3, u * 2.5);
  } else if (prop === 'table') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 5, by - u * 6, u * 10, u * 4);
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cx - u * 5.5, by - u * 7.5, u * 11, u * 2.5);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(cx - u * 2, by - u * 8.5, u * 2, u * 1.5);
  } else if (prop === 'barrel') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 4, by - u * 9, u * 8, u * 8);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cx - u * 4.2, by - u * 7, u * 8.4, u * 1.2);
    ctx.fillRect(cx - u * 4.2, by - u * 3.5, u * 8.4, u * 1.2);
  } else if (prop === 'bed') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cx - u * 5, by - u * 7, u * 10, u * 6);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - u * 4, by - u * 6.5, u * 8, u * 4.5);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx - u * 4, by - u * 7, u * 3, u * 2.5);
  } else if (prop === 'ship_bow') {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(x - u * 2, by - u * 8, s + u * 5, u * 8);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(x, by - u * 9.5, s + u * 2, u * 2.5);
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - u * 0.8, by - u * 20, u * 1.6, u * 12);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cx + u * 0.8, by - u * 19, u * 6, u * 8);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx + u * 2, by - u * 16, u * 3, u * 2);
  } else if (prop === 'stair_down') {
    ctx.fillStyle = '#0c0a09';
    ctx.fillRect(x + u * 2, y + u * 2, s - u * 4, s - u * 4);
    ctx.fillStyle = '#57534e';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x + u * (2 + i), y + u * (3 + i * 2.5), s - u * (4 + i * 2), u * 2);
    }
    ctx.fillStyle = '#facc15';
    ctx.fillRect(cx - u, y + u, u * 2, u * 2);
  } else if (prop === 'stair_up') {
    ctx.fillStyle = '#44403c';
    ctx.fillRect(x + u * 2, y + u * 2, s - u * 4, s - u * 4);
    ctx.fillStyle = '#a8a29e';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(x + u * (2 + i), y + u * (10 - i * 2.2), s - u * (4 + i * 2), u * 2);
    }
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - u, y + u, u * 2, u * 2);
  } else if (prop === 'totem') {
    ctx.fillStyle = '#451a03';
    ctx.fillRect(cx - u * 2, by - u * 13, u * 4, u * 12);
    ctx.fillStyle = '#e7e5e4';
    ctx.fillRect(cx - u * 3, by - u * 12, u * 6, u * 4);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - u * 2, by - u * 10, u * 1.5, u * 1.5);
    ctx.fillRect(cx + u * 0.5, by - u * 10, u * 1.5, u * 1.5);
  }
}

export function drawTownNpc(ctx, x, y, s, npc) {
  const u = Math.max(1.4, s / 18);
  const cx = x + s * 0.5;
  const by = y + s * 0.82;

  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(cx, by, u * 4.5, u * 1.6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(cx - u * 2.2, by - u * 3, u * 4.4, u * 3);
  ctx.fillStyle = npc.color;
  ctx.fillRect(cx - u * 3, by - u * 7.5, u * 6, u * 4.8);
  ctx.fillStyle = '#fde68a';
  ctx.fillRect(cx - u * 2, by - u * 10.5, u * 4, u * 3.2);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx - u * 2.2, by - u * 11.4, u * 4.4, u * 1.4);

  ctx.save();
  ctx.font = 'bold 9px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#000';
  ctx.fillText(npc.name, cx + 1, by - u * 12.5 + 1);
  ctx.fillStyle = '#fef08a';
  ctx.fillText(npc.name, cx, by - u * 12.5);
  ctx.restore();
}

export function drawCaravanConvoy(ctx, x, y, s, dir, frame = 0) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const by = y + s * 0.88;
  const trot = (frame % 2 === 0) ? 0 : u * 0.8;
  const flip = dir === 'W' ? -1 : 1;

  ctx.save();
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, by + u * 0.6, s * 0.52, u * 2.1, 0, 0, Math.PI * 2);
  ctx.fill();

  // Caballo delantero
  const hx = cx + flip * u * 5.2;
  ctx.fillStyle = '#92400e';
  ctx.fillRect(hx - u * 2.5, by - u * 6.5 - trot * 0.4, u * 5, u * 3.5);
  ctx.fillRect(hx + flip * u * 1.5 - u * 1, by - u * 9.5 - trot * 0.5, u * 2.4, u * 3.4);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(hx - u * 2.2, by - u * 3 + trot, u * 1.2, u * 3);
  ctx.fillRect(hx + u * 1.2, by - u * 3 - trot * 0.5, u * 1.2, u * 3);

  // Carreta con toldo
  const wx = cx - flip * u * 2.5;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(wx - u * 5.2, by - u * 5.2, u * 10.4, u * 3.2);
  ctx.fillStyle = '#f5f5f4';
  ctx.fillRect(wx - u * 4.8, by - u * 9.6, u * 9.6, u * 4.8);
  ctx.fillStyle = '#d6d3d1';
  ctx.fillRect(wx - u * 4.8, by - u * 6.2, u * 9.6, u * 1.4);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(wx - u * 4.2, by - u * 2.4, u * 2.6, u * 2.4);
  ctx.fillRect(wx + u * 1.6, by - u * 2.4, u * 2.6, u * 2.4);
  ctx.restore();
}

export function drawMerchantShip(ctx, x, y, s, dir, frame = 0) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const by = y + s * 0.85;
  const bob = (frame % 2 === 0) ? 0 : u * 0.6;
  ctx.save();
  ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
  ctx.fillRect(cx - u * 6.5, by - u * 1.2, u * 13, u * 1.5);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - u * 6, by - u * 4.5 + bob, u * 12, u * 3.5);
  ctx.fillStyle = '#451a03';
  ctx.fillRect(cx - u * 0.7, by - u * 13 + bob, u * 1.4, u * 9);
  ctx.fillStyle = '#f8fafc';
  ctx.beginPath();
  ctx.moveTo(cx, by - u * 12.8 + bob);
  ctx.lineTo(cx + (dir === 'W' ? -u * 5.5 : u * 5.5), by - u * 5.5 + bob);
  ctx.lineTo(cx, by - u * 5.5 + bob);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(cx - u * 1.2, by - u * 13.5 + bob, u * 2.5, u * 1.2);
  ctx.restore();
}

export function drawTownRoof(ctx, x, y, s, roofColor, isTopEdge) {
  const u = Math.max(1.5, s / 16);
  // Techo elevado a la altura de la pared (-u*5) sin invadir la fachada sur
  const ry = y - u * 5;
  ctx.fillStyle = roofColor || '#7c2d12';
  ctx.fillRect(x, ry, s + 1, s + 1);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(x, ry, s + 1, u * 2);
  if (isTopEdge) {
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(x, ry, s + 1, u * 1.5);
  }
}

export function drawCliffWall(ctx, x, y, s, tempC = 10) {
  const u = Math.max(1.8, s / 16);
  // Sombra proyectada en el suelo
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(x + u, y + s - u * 1.8, s - u, u * 2.2);
  // Cara frontal de roca 2.5D contenida en su propio tile
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x, y - u * 1.2, s + 1, s + u * 0.6);
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + u, y - u * 0.5, s - u * 2, s * 0.52);
  // Grietas verticales estilo Tibia
  ctx.fillStyle = '#292524';
  ctx.fillRect(x + u * 3.5, y + u * 0.5, u * 1.1, s * 0.68);
  ctx.fillRect(x + u * 10.5, y + u * 1.5, u * 1.1, s * 0.56);
  // Borde superior iluminado (nieve si hace frío)
  ctx.fillStyle = tempC <= 2 ? '#e2e8f0' : '#78716c';
  ctx.fillRect(x, y - u * 1.2, s + 1, u * 2.4);
}

export function drawQuarryRock(ctx, x, y, s) {
  const u = Math.max(1.8, s / 16);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + s / 2, y + s * 0.84, u * 5.8, u * 2.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#57534e';
  ctx.fillRect(x + u * 2.5, y + u * 4.5, u * 11, u * 8);
  ctx.fillStyle = '#78716c';
  ctx.fillRect(x + u * 3.5, y + u * 3.5, u * 8.5, u * 5);
  // Vetas claras de cantera
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + u * 5, y + u * 5.5, u * 3, u * 1.2);
  ctx.fillRect(x + u * 9, y + u * 7, u * 2.5, u * 1.2);
}

export function drawMineShaft(ctx, x, y, s) {
  const u = Math.max(1.8, s / 16);
  // Arco de piedra
  ctx.fillStyle = '#44403c';
  ctx.fillRect(x + u * 1.5, y + u * 1.5, s - u * 3, s - u * 2);
  // Interior oscuro de bocamina
  ctx.fillStyle = '#09090b';
  ctx.fillRect(x + u * 3.8, y + u * 4.2, s - u * 7.6, s - u * 5.2);
  // Vigas de madera
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + u * 3.2, y + u * 3.8, u * 1.6, s - u * 4.8);
  ctx.fillRect(x + s - u * 4.8, y + u * 3.8, u * 1.6, s - u * 4.8);
  ctx.fillRect(x + u * 2.8, y + u * 3.4, s - u * 5.6, u * 1.6);
  // Farol cálido
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + u * 5.2, y + u * 5.4, u * 1.5, u * 1.8);
}

export function drawIronVein(ctx, x, y, s) {
  const u = Math.max(1.8, s / 16);
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + s / 2, y + s * 0.84, u * 5.6, u * 2.0, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f3f46';
  ctx.fillRect(x + u * 2.5, y + u * 4.5, u * 11, u * 8);
  ctx.fillStyle = '#52525b';
  ctx.fillRect(x + u * 3.5, y + u * 3.5, u * 8.5, u * 5);
  // Vetas metálicas doradas/óxido
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + u * 4.5, y + u * 5, u * 2.6, u * 1.4);
  ctx.fillRect(x + u * 8.5, y + u * 7.2, u * 2.8, u * 1.4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + u * 7, y + u * 4.2, u * 1.6, u * 1.2);
}

export function drawSpiceBush(ctx, x, y, s) {
  const u = Math.max(1.8, s / 16);
  ctx.fillStyle = '#3f6212';
  ctx.beginPath();
  ctx.arc(x + s / 2, y + s * 0.62, u * 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + u * 5.2, y + u * 7, u * 1.5, u * 1.5);
  ctx.fillRect(x + u * 9, y + u * 6.5, u * 1.5, u * 1.5);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x + u * 7.2, y + u * 8.8, u * 1.4, u * 1.4);
}

export function drawHighMine(ctx, x, y, s) {
  const u = Math.max(1.8, s / 16);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x + u * 1.2, y + u * 1.2, s - u * 2.4, s - u * 2);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + u * 1.2, y + u * 1.2, s - u * 2.4, u * 1.8);
  ctx.fillStyle = '#09090b';
  ctx.fillRect(x + u * 3.8, y + u * 4.5, s - u * 7.6, s - u * 5.5);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + u * 3.2, y + u * 4, u * 1.5, s - u * 5);
  ctx.fillRect(x + s - u * 4.7, y + u * 4, u * 1.5, s - u * 5);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + u * 5.4, y + u * 5.8, u * 1.8, u * 1.8);
}
