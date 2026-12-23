/**
 * Módulo de sprites y texturas pixel art estilo Tibia.
 * Árboles más altos que el personaje, flora variada, fauna silvestre y personaje detallado.
 */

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

// Sprites de fauna silvestre pixel art
export function drawFaunaSprite(ctx, x, y, s, animal, isTarget = false) {
  const u = Math.max(1.5, s / 16);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.78;
  const flip = animal.dir === 'W' ? -1 : 1;
  const nowFlash = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const isFlashing = animal.hitFlashUntil && nowFlash < animal.hitFlashUntil;

  ctx.save();
  ctx.translate(cx, baseY);
  if (flip === -1) ctx.scale(-1, 1);
  if (isFlashing) {
    // Destello blanco-rojo al recibir daño
    ctx.filter = 'brightness(1.85) saturate(0.3)';
  }

  if (animal.species === 'fish') {
    ctx.fillStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.fillRect(-u * 4, -u * 1, u * 8, u * 1.2);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(-u * 2.5, -u * 3, u * 5, u * 2.2);
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(-u * 4, -u * 2.8, u * 1.8, u * 1.8);
    ctx.restore();
    return;
  }

  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, u * 4, u * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();

  switch (animal.species) {
    case 'orc_warrior':
    case 'orc_shaman':
    case 'orc_warchief': {
      const isShaman = animal.species === 'orc_shaman';
      const isBoss = animal.species === 'orc_warchief';
      if (isBoss) {
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(0, -u * 1.2, u * 5.2, u * 2.2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = '#1c1917';
      ctx.fillRect(-u * 2.5, -u * 3.5, u * 5, u * 3.5);
      ctx.fillStyle = isBoss ? '#991b1b' : isShaman ? '#7e22ce' : '#7c2d12';
      ctx.fillRect(isBoss ? -u * 4.2 : -u * 3.5, -u * 8.5, isBoss ? u * 8.4 : u * 7, u * 5.2);
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(-u * 2.4, -u * 12, u * 4.8, u * 3.6);
      if (isBoss) {
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-u * 2.4, -u * 13.4, u * 4.8, u * 1.4);
        ctx.fillRect(-u * 2.4, -u * 14.4, u * 1.0, u * 1.0);
        ctx.fillRect(-u * 0.5, -u * 14.8, u * 1.0, u * 1.4);
        ctx.fillRect(u * 1.4, -u * 14.4, u * 1.0, u * 1.0);
      }
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(u * 0.4, -u * 10.6, u * 1.1, u * 1.1);
      ctx.fillStyle = isBoss ? '#facc15' : isShaman ? '#e7e5e4' : '#94a3b8';
      ctx.fillRect(u * 3.0, -u * 11, u * 1.6, u * 6.5);
      break;
    }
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

    case 'boar':
      ctx.fillStyle = '#451a03';
      ctx.fillRect(-u * 3, -u * 4.5, u * 6, u * 3);
      ctx.fillRect(-u * 2.2, -u * 2, u * 1, u * 2);
      ctx.fillRect(u * 1.5, -u * 2, u * 1, u * 2);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-u * 2, -u * 5, u * 4, u * 1.5);
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(u * 2.8, -u * 3.2, u * 1.2, u * 0.9);
      break;

    case 'wolf':
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-u * 3, -u * 4.6, u * 5.6, u * 2.4);
      ctx.fillRect(-u * 2.4, -u * 2.4, u * 1, u * 2.4);
      ctx.fillRect(u * 1.4, -u * 2.4, u * 1, u * 2.4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(u * 1.5, -u * 6, u * 2.4, u * 2);
      ctx.fillRect(-u * 4.2, -u * 5.2, u * 1.6, u * 1);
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

    case 'snake':
      ctx.fillStyle = '#3f6212';
      ctx.fillRect(-u * 4.2, -u * 1.6, u * 2.8, u * 1.4);
      ctx.fillRect(-u * 1.8, -u * 2.6, u * 2.8, u * 1.4);
      ctx.fillRect(u * 0.6, -u * 1.8, u * 2.6, u * 1.4);
      ctx.fillStyle = '#84cc16';
      ctx.fillRect(u * 1.8, -u * 3.2, u * 2.2, u * 1.8);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(u * 3.1, -u * 2.8, u * 0.6, u * 0.6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(u * 4, -u * 2.3, u * 1.2, u * 0.4);
      break;
  }

  ctx.restore();

  // Barra de vida estilo Tibia (heridos, aggro, jefes o target activo)
  const isBoss = animal.species === 'orc_warchief';
  if (animal.maxHp && (animal.hp < animal.maxHp || animal.aggro || isBoss || isTarget)) {
    const bw = Math.max(isBoss ? 28 : 20, s * (isBoss ? 0.88 : 0.72));
    const bh = isBoss ? 4.5 : 3.5;
    const bx = cx - bw / 2;
    const by = baseY - u * (isBoss ? 11.2 : 9.8);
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

// Personaje RPG detallado estilo Tibia (más compacto que los árboles)
export function drawTibiaCharacterSprite(ctx, cx, cy, s, player, currTile, isNight) {
  // El Explorador queda como apariencia simple y compatible con partidas antiguas.
  const dir = ['N', 'S', 'E', 'W'].includes(player.dir) ? player.dir : 'S';
  const isBack = dir === 'N';
  const isSide = dir === 'E' || dir === 'W';
  const flipX = dir === 'N' || dir === 'W';
  const u = Math.max(1.6, s / 18);
  const bob = (player.steps % 2 === 1) ? -u * 1.2 : 0;
  const px = Math.round(cx - u * 6);
  const py = Math.round(cy - u * 11 + bob);
  const box = (x, y, w, h, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(px + u * x, py + u * y, u * w, u * h);
  };
  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const isHurt = player.hurtFlashUntil && nowMs < player.hurtFlashUntil;

  ctx.save();
  // Norte muestra el lado opuesto del cuerpo; oeste refleja el perfil este.
  if (flipX) {
    ctx.translate(cx * 2, 0);
    ctx.scale(-1, 1);
  }

  if (isHurt) {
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
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + u * 4, isSide ? u * 4.8 : u * 5.5, u * 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (isSide) {
    // Perfil estrecho, cara hacia delante y piernas desplazadas al caminar.
    const step = player.steps % 2 === 1 ? 0.75 : -0.25;
    box(4.1, 11.7 + step, 2.5, 2.8, '#451a03');
    box(6.5, 11.7 - step, 2.4, 2.8, '#451a03');
    box(4.1, 11.5 + step, 2.5, 1, '#78350f');
    box(6.5, 11.5 - step, 2.4, 1, '#78350f');
    box(4.1, 9.5, 5.0, 2.5, '#1e293b');
    box(3.6, 5, 6.0, 5.1, '#7c2d12');
    box(4.4, 5, 4.8, 5.0, '#0284c7');
    box(4.6, 5.2, 2.2, 2.8, '#38bdf8');
    box(3.8, 8.4, 5.7, 1.0, '#eab308');

    // Una sola cara/ojito visible en el perfil; el reflejo orienta hacia el oeste.
    box(4.1, 1.4, 4.8, 4.1, '#78350f');
    box(5.2, 2.0, 3.2, 3.0, '#fde68a');
    box(4.0, 1.2, 5.5, 1.4, '#78350f');
    box(4.0, 2.3, 1.4, 2.9, '#78350f');
    box(7.5, 2.7, 0.8, 0.7, '#0f172a');
    box(8.1, 3.1, 0.7, 0.8, '#fde68a');
  } else {
    // Frente y espalda comparten el cuerpo sencillo del Explorador.
    box(3, 11.8, 2.3, 3, '#451a03');
    box(6.8, 11.8, 2.3, 3, '#451a03');
    box(3, 11.5, 2.3, 1.2, '#78350f');
    box(6.8, 11.5, 2.3, 1.2, '#78350f');
    box(3, 9.5, 6, 2.8, '#1e293b');
    box(2, 5, 8, 5, '#7c2d12');

    if (isBack) {
      // Túnica vista desde atrás y nuca/cabello: sin piel ni ojos.
      box(2.8, 4.8, 6.4, 5, '#0284c7');
      box(5.4, 5.0, 1.2, 3.1, '#075985');
      box(2.8, 8.4, 6.4, 1.1, '#eab308');
      box(3.5, 1.5, 5, 3.6, '#78350f');
      box(3, 0.4, 6, 1.8, '#78350f');
      box(4.2, 2.0, 3.6, 1.1, '#a16207');
      box(4.1, 3.4, 3.8, 0.7, '#451a03');
    } else {
      // Frente original: camisa azul, cinturón, rostro y dos ojos.
      box(2.8, 4.8, 6.4, 5, '#0284c7');
      box(3.2, 5, 3, 3.5, '#38bdf8');
      box(2.8, 8.4, 6.4, 1.1, '#eab308');
      box(3.5, 1.5, 5, 3.6, '#fde68a');
      box(3, 0.4, 6, 1.8, '#78350f');
      box(4.2, 2.8, 1, 1, '#0f172a');
      box(6.8, 2.8, 1, 1, '#0f172a');
    }
  }

  if (isNight) {
    // La linterna está en la misma mano y cambia de lado al girar.
    box(9.5, 6.5, 2, 2.5, '#facc15');
    box(10, 7, 1, 1.5, '#fef08a');
  }
  ctx.restore();

  // La interfaz permanece fija aunque el personaje se refleje.
  ctx.save();
  const nameSize = Math.max(11, Math.round(s * 0.28));
  ctx.font = `bold ${nameSize}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  const barW = Math.max(28, Math.round(s * 0.85));
  const barH = Math.max(3, Math.round(s * 0.08));
  const barX = Math.round(cx - barW / 2);
  const barY = py - Math.max(6, Math.round(s * 0.18));
  ctx.fillStyle = '#000';
  ctx.fillText(player.name, cx + 1, barY - 3);
  ctx.fillStyle = '#4ade80';
  ctx.fillText(player.name, cx, barY - 4);
  ctx.fillStyle = '#000';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  ctx.fillStyle = '#22c55e';
  ctx.fillRect(barX, barY, Math.round(barW * (player.hp / player.maxHp)), barH);
  ctx.restore();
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
