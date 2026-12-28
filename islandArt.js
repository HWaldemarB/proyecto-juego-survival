/**
 * Isla propia — Fase 2: dibujo pixel art de las estaciones de la casa.
 *
 * Tres muebles con oficio propio, cada uno con su silueta y su paleta para que se
 * reconozcan de un vistazo en el tile de 50 px del celular:
 *   - Forja: horno de piedra con boca de brasas, campana con chimenea, yunque y martillo.
 *   - Telar: bastidor de madera con urdimbre, tela tejida a medias y lanzadera.
 *   - Curtiembre: tina de madera con caldo de curtir y tendedero con una piel colgada.
 *
 * Mismo enfoque que baseArt.js: coordenadas lógicas de 16 unidades por tile
 * (u = s/16), contorno oscuro, luz arriba-izquierda, sombra abajo-derecha y la
 * base apoyada cerca del piso del tile para que el Y-sort del render funcione solo.
 */
function iaUnit(s) {
  return Math.max(1.5, s / 16);
}

/** Rectángulo con contorno oscuro: base de todos los bloques de las estaciones. */
function iaBlock(ctx, u, x0, y0, w, h, fill, outline = '#141a22') {
  ctx.fillStyle = outline;
  ctx.fillRect(Math.round(x0 - u * 0.5), Math.round(y0 - u * 0.5), Math.round(w + u), Math.round(h + u));
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x0), Math.round(y0), Math.round(w), Math.round(h));
}

/** Sombra ovalada en el piso, común a los tres muebles. */
function iaShadow(ctx, u, cx, by, rx, ry) {
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, by, rx * u, ry * u, 0, 0, Math.PI * 2);
  ctx.fill();
}

/* ─────────────────────────── FORJA ─────────────────────────── */
/**
 * Forja de piedra: horno con boca encendida, campana con chimenea, yunque con
 * martillo al frente. `frame` (0..2) hace parpadear las brasas.
 */
export function drawIslandForge(ctx, x, y, s, frame = 0) {
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.9;
  const f = ((frame % 3) + 3) % 3;
  const flick = [0, 0.45, -0.35][f];

  ctx.save();
  iaShadow(ctx, u, cx, by - u * 0.2, 6.8, 1.9);

  /* --- Chimenea y campana (detrás del cuerpo) --- */
  // Caño de la chimenea
  iaBlock(ctx, u, cx - 1.7 * u, by - 12.4 * u, 3.4 * u, 3.2 * u, '#4b5563');
  ctx.fillStyle = '#6b7684';
  ctx.fillRect(Math.round(cx - 1.2 * u), Math.round(by - 12.0 * u), Math.round(0.7 * u), Math.round(2.6 * u));
  // Remate de la chimenea
  iaBlock(ctx, u, cx - 2.3 * u, by - 13.2 * u, 4.6 * u, 1.1 * u, '#64707d');
  ctx.fillStyle = '#8b96a5';
  ctx.fillRect(Math.round(cx - 2.0 * u), Math.round(by - 13.0 * u), Math.round(4.0 * u), Math.max(1, Math.round(0.4 * u)));
  // Campana: trapecio de piedra que baja de la chimenea al horno
  const hoodTop = by - 10.2 * u, hoodBot = by - 6.4 * u;
  for (let i = 0; i < 12; i++) {
    const t = i / 11;
    const halfW = (2.2 + 2.4 * t) * u;
    const yy = Math.round(hoodTop + t * (hoodBot - hoodTop));
    const rowH = Math.max(1, Math.ceil((hoodBot - hoodTop) / 12));
    ctx.fillStyle = '#141a22';
    ctx.fillRect(Math.round(cx - halfW - u * 0.5), yy, Math.round(halfW * 2 + u), rowH);
    ctx.fillStyle = '#5b6472';
    ctx.fillRect(Math.round(cx - halfW), yy, Math.round(halfW), rowH);
    ctx.fillStyle = '#465060';
    ctx.fillRect(Math.round(cx), yy, Math.round(halfW), rowH);
  }
  // Hilada de ladrillos en la campana
  ctx.fillStyle = '#2f3743';
  for (let r = 0; r < 3; r++) {
    const yy = Math.round(hoodTop + (r + 0.72) * (hoodBot - hoodTop) / 3);
    ctx.fillRect(Math.round(cx - 4.0 * u), yy, Math.round(8.0 * u), Math.max(1, Math.round(0.35 * u)));
  }
  // Abrazadera de cobre en la base de la campana
  iaBlock(ctx, u, cx - 4.5 * u, hoodBot - 0.7 * u, 9.0 * u, 1.0 * u, '#b27a4a', '#241a12');
  ctx.fillStyle = '#d39a61';
  ctx.fillRect(Math.round(cx - 4.2 * u), Math.round(hoodBot - 0.5 * u), Math.round(8.4 * u), Math.max(1, Math.round(0.3 * u)));
  // Remaches de la abrazadera
  ctx.fillStyle = '#f1c27d';
  for (const dx of [-3.4, -1.1, 1.1, 3.4]) {
    ctx.fillRect(Math.round(cx + dx * u), Math.round(hoodBot - 0.32 * u), Math.max(1, Math.round(0.45 * u)), Math.max(1, Math.round(0.45 * u)));
  }

  /* --- Cuerpo de piedra del horno --- */
  iaBlock(ctx, u, cx - 5.4 * u, by - 6.4 * u, 10.8 * u, 6.4 * u, '#5b6472');
  // Luz arriba-izquierda
  ctx.fillStyle = '#7c8797';
  ctx.fillRect(Math.round(cx - 5.1 * u), Math.round(by - 6.1 * u), Math.round(10.2 * u), Math.round(0.7 * u));
  ctx.fillStyle = '#6a7482';
  ctx.fillRect(Math.round(cx - 5.1 * u), Math.round(by - 5.4 * u), Math.round(2.0 * u), Math.round(4.8 * u));
  // Sombra abajo-derecha
  ctx.fillStyle = '#3d4553';
  ctx.fillRect(Math.round(cx + 3.1 * u), Math.round(by - 5.4 * u), Math.round(2.0 * u), Math.round(5.4 * u));
  ctx.fillRect(Math.round(cx - 5.1 * u), Math.round(by - 1.0 * u), Math.round(10.2 * u), Math.round(1.0 * u));
  // Juntas de las piedras
  ctx.fillStyle = '#2f3743';
  for (let i = 0; i < 4; i++) {
    const yy = Math.round(by - 6.4 * u + (i + 1) * 1.55 * u);
    ctx.fillRect(Math.round(cx - 5.1 * u), yy, Math.round(10.2 * u), Math.max(1, Math.round(0.28 * u)));
  }
  ctx.fillRect(Math.round(cx - 2.4 * u), Math.round(by - 6.1 * u), Math.max(1, Math.round(0.28 * u)), Math.round(1.5 * u));
  ctx.fillRect(Math.round(cx + 1.6 * u), Math.round(by - 3.0 * u), Math.max(1, Math.round(0.28 * u)), Math.round(1.5 * u));
  ctx.fillRect(Math.round(cx - 0.6 * u), Math.round(by - 1.5 * u), Math.max(1, Math.round(0.28 * u)), Math.round(1.5 * u));

  /* --- Boca del horno con brasas --- */
  const mouthW = 5.2 * u, mouthH = 4.0 * u;
  const mx = cx - mouthW / 2 - 0.9 * u, my = by - 1.35 * u - mouthH;
  // Marco de piedra más clara
  ctx.fillStyle = '#2f3743';
  ctx.fillRect(Math.round(mx - 0.8 * u), Math.round(my - 0.8 * u), Math.round(mouthW + 1.6 * u), Math.round(mouthH + 1.1 * u));
  ctx.fillStyle = '#8b96a5';
  ctx.fillRect(Math.round(mx - 0.55 * u), Math.round(my - 0.6 * u), Math.round(mouthW + 1.1 * u), Math.max(1, Math.round(0.5 * u)));
  // Hueco oscuro
  ctx.fillStyle = '#170f08';
  ctx.fillRect(Math.round(mx), Math.round(my), Math.round(mouthW), Math.round(mouthH));
  // Arco de arriba (esquinas redondeadas a lo pixel)
  ctx.fillStyle = '#5b6472';
  ctx.fillRect(Math.round(mx - 0.55 * u), Math.round(my - 0.6 * u), Math.max(1, Math.round(0.55 * u)), Math.max(1, Math.round(0.9 * u)));
  ctx.fillRect(Math.round(mx + mouthW), Math.round(my - 0.6 * u), Math.max(1, Math.round(0.55 * u)), Math.max(1, Math.round(0.9 * u)));
  ctx.fillStyle = '#170f08';
  ctx.fillRect(Math.round(mx + 0.45 * u), Math.round(my - 0.25 * u), Math.round(mouthW - 0.9 * u), Math.round(0.5 * u));

  // Resplandor dentro de la boca
  const glow = ctx.createRadialGradient(cx - 0.9 * u, my + mouthH * 0.62, u * 0.3, cx - 0.9 * u, my + mouthH * 0.62, mouthW * 0.78);
  glow.addColorStop(0, 'rgba(254,240,138,0.95)');
  glow.addColorStop(0.45, 'rgba(251,146,60,0.85)');
  glow.addColorStop(1, 'rgba(120,53,15,0.15)');
  ctx.fillStyle = glow;
  ctx.fillRect(Math.round(mx), Math.round(my), Math.round(mouthW), Math.round(mouthH));

  // Brasas: montículo y chispas que cambian con el fotograma
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(Math.round(mx + 0.3 * u), Math.round(my + mouthH - 0.95 * u), Math.round(mouthW - 0.6 * u), Math.round(0.95 * u));
  const embers = [
    [0.7, 0.35, '#fbbf24'], [1.6, 0.22, '#f97316'], [2.5, 0.4, '#fde047'], [3.4, 0.25, '#f97316'], [4.2, 0.36, '#fbbf24']
  ];
  for (let i = 0; i < embers.length; i++) {
    const [ox, oy, col] = embers[i];
    const wob = ((i + f) % 3 === 0) ? flick : 0;
    ctx.fillStyle = col;
    const ew = Math.max(1, Math.round((0.55 + (i % 2) * 0.2) * u));
    ctx.fillRect(Math.round(mx + ox * u), Math.round(my + mouthH - (0.75 + oy) * u + wob * u * 0.4), ew, ew);
  }
  // Lengua de fuego central
  const fh = (1.55 + f * 0.12) * u;
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(cx - 0.9 * u + flick * u * 0.3, my + mouthH - fh);
  ctx.lineTo(cx + 0.35 * u, my + mouthH - 0.2 * u);
  ctx.lineTo(cx - 2.15 * u, my + mouthH - 0.2 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath();
  ctx.moveTo(cx - 0.95 * u + flick * u * 0.2, my + mouthH - fh * 0.66);
  ctx.lineTo(cx - 0.3 * u, my + mouthH - 0.25 * u);
  ctx.lineTo(cx - 1.6 * u, my + mouthH - 0.25 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(Math.round(cx - 1.2 * u), Math.round(my + mouthH - 0.7 * u), Math.max(1, Math.round(0.5 * u)), Math.max(1, Math.round(0.45 * u)));

  // Luz cálida que sale de la boca y tiñe el piso
  const spill = ctx.createRadialGradient(cx - 0.9 * u, by - 1.4 * u, u * 0.4, cx - 0.9 * u, by - 1.4 * u, s * 0.42);
  spill.addColorStop(0, `rgba(251,146,60,${0.34 + f * 0.04})`);
  spill.addColorStop(1, 'rgba(251,146,60,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(cx - s * 0.42, by - 1.4 * u - s * 0.42, s * 0.84, s * 0.84);

  /* --- Yunque sobre tajo, al frente a la derecha --- */
  const ax = cx + 4.0 * u, ay = by - 0.2 * u;
  // Tajo de madera
  iaBlock(ctx, u, ax - 1.35 * u, ay - 2.0 * u, 2.7 * u, 2.0 * u, '#7c4a1e', '#241a12');
  ctx.fillStyle = '#a3632b';
  ctx.fillRect(Math.round(ax - 1.1 * u), Math.round(ay - 1.85 * u), Math.round(0.7 * u), Math.round(1.7 * u));
  ctx.fillStyle = '#4e3524';
  ctx.fillRect(Math.round(ax + 0.55 * u), Math.round(ay - 1.85 * u), Math.round(0.55 * u), Math.round(1.7 * u));
  // Cuerpo del yunque
  iaBlock(ctx, u, ax - 1.5 * u, ay - 3.35 * u, 3.0 * u, 1.15 * u, '#3b4756');
  iaBlock(ctx, u, ax - 2.1 * u, ay - 4.1 * u, 4.2 * u, 0.9 * u, '#4d5b6d');
  // Cuerno hacia la izquierda
  ctx.fillStyle = '#141a22';
  ctx.beginPath();
  ctx.moveTo(ax - 2.05 * u, ay - 4.0 * u);
  ctx.lineTo(ax - 3.4 * u, ay - 3.55 * u);
  ctx.lineTo(ax - 2.05 * u, ay - 3.15 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5d6c80';
  ctx.beginPath();
  ctx.moveTo(ax - 2.05 * u, ay - 3.9 * u);
  ctx.lineTo(ax - 3.05 * u, ay - 3.55 * u);
  ctx.lineTo(ax - 2.05 * u, ay - 3.3 * u);
  ctx.closePath();
  ctx.fill();
  // Brillo del yunque
  ctx.fillStyle = '#8b98aa';
  ctx.fillRect(Math.round(ax - 1.85 * u), Math.round(ay - 4.0 * u), Math.round(3.4 * u), Math.max(1, Math.round(0.32 * u)));
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(Math.round(ax - 1.6 * u), Math.round(ay - 3.98 * u), Math.max(1, Math.round(0.9 * u)), Math.max(1, Math.round(0.3 * u)));

  /* --- Martillo apoyado en el costado izquierdo --- */
  ctx.save();
  ctx.translate(cx - 5.0 * u, by - 0.4 * u);
  ctx.rotate(-0.32);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(Math.round(-0.45 * u), Math.round(-4.2 * u), Math.round(0.9 * u), Math.round(4.6 * u));
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(Math.round(-0.3 * u), Math.round(-4.1 * u), Math.round(0.6 * u), Math.round(4.4 * u));
  ctx.fillStyle = '#141a22';
  ctx.fillRect(Math.round(-1.35 * u), Math.round(-5.5 * u), Math.round(2.7 * u), Math.round(1.5 * u));
  ctx.fillStyle = '#5d6c80';
  ctx.fillRect(Math.round(-1.15 * u), Math.round(-5.3 * u), Math.round(2.3 * u), Math.round(1.1 * u));
  ctx.fillStyle = '#a9b6c7';
  ctx.fillRect(Math.round(-1.05 * u), Math.round(-5.25 * u), Math.round(1.4 * u), Math.max(1, Math.round(0.4 * u)));
  ctx.restore();

  /* --- Chispas que suben por la chimenea --- */
  const smokeX = cx + (f === 1 ? 0.35 : -0.2) * u;
  ctx.fillStyle = 'rgba(203,213,225,0.55)';
  ctx.fillRect(Math.round(smokeX - 0.6 * u), Math.round(by - 14.3 * u), Math.max(1, Math.round(1.2 * u)), Math.max(1, Math.round(0.9 * u)));
  ctx.fillStyle = 'rgba(203,213,225,0.32)';
  ctx.fillRect(Math.round(smokeX - 0.3 * u + flick * u * 0.6), Math.round(by - 15.3 * u), Math.max(1, Math.round(1.5 * u)), Math.max(1, Math.round(0.8 * u)));
  // Chispa suelta
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(Math.round(cx + (1.8 + f * 0.5) * u), Math.round(by - (9.6 + f * 0.7) * u), Math.max(1, Math.round(0.45 * u)), Math.max(1, Math.round(0.45 * u)));

  ctx.restore();
}

/* ─────────────────────────── TELAR ─────────────────────────── */
/**
 * Telar de bastidor: dos parantes, travesaños, urdimbre tensa, una pieza de tela
 * a medio tejer y la lanzadera que va y viene según el fotograma.
 */
export function drawIslandLoom(ctx, x, y, s, frame = 0) {
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.9;
  const f = ((frame % 3) + 3) % 3;

  ctx.save();
  iaShadow(ctx, u, cx, by - u * 0.2, 6.4, 1.7);

  const topY = by - 11.4 * u;
  const postW = 1.5 * u;
  const leftX = cx - 4.9 * u, rightX = cx + 4.9 * u - postW;

  /* --- Patas con zócalo --- */
  for (const px of [leftX, rightX]) {
    // Zócalo (pie más ancho)
    iaBlock(ctx, u, px - 0.6 * u, by - 1.1 * u, postW + 1.2 * u, 1.1 * u, '#6b3f1a', '#241a12');
    ctx.fillStyle = '#8a5426';
    ctx.fillRect(Math.round(px - 0.4 * u), Math.round(by - 0.95 * u), Math.round(postW + 0.8 * u), Math.max(1, Math.round(0.35 * u)));
    // Parante
    iaBlock(ctx, u, px, topY, postW, 10.6 * u, '#7c4a1e', '#241a12');
    ctx.fillStyle = '#a3632b';
    ctx.fillRect(Math.round(px + 0.2 * u), Math.round(topY + 0.4 * u), Math.round(0.5 * u), Math.round(10.0 * u));
    ctx.fillStyle = '#4e3524';
    ctx.fillRect(Math.round(px + postW - 0.55 * u), Math.round(topY + 0.4 * u), Math.round(0.5 * u), Math.round(10.0 * u));
  }

  /* --- Travesaños --- */
  // Cabezal superior con remates
  iaBlock(ctx, u, leftX - 0.9 * u, topY - 0.4 * u, (rightX - leftX) + postW + 1.8 * u, 1.6 * u, '#8a5426', '#241a12');
  ctx.fillStyle = '#b0723c';
  ctx.fillRect(Math.round(leftX - 0.5 * u), Math.round(topY - 0.15 * u), Math.round((rightX - leftX) + postW + 1.0 * u), Math.max(1, Math.round(0.4 * u)));
  // Travesaño del medio (donde se apoya lo tejido)
  iaBlock(ctx, u, leftX + postW * 0.6, by - 5.0 * u, (rightX - leftX) - postW * 0.2, 1.0 * u, '#6b3f1a', '#241a12');
  ctx.fillStyle = '#8a5426';
  ctx.fillRect(Math.round(leftX + postW * 0.75), Math.round(by - 4.85 * u), Math.round((rightX - leftX) - postW * 0.5), Math.max(1, Math.round(0.3 * u)));
  // Travesaño inferior (enrollado de la tela)
  iaBlock(ctx, u, leftX + postW * 0.5, by - 2.1 * u, (rightX - leftX) - postW, 1.9 * u, '#8a5426', '#241a12');
  ctx.fillStyle = '#b0723c';
  ctx.fillRect(Math.round(leftX + postW * 0.7), Math.round(by - 1.95 * u), Math.round((rightX - leftX) - postW * 0.4), Math.max(1, Math.round(0.45 * u)));
  ctx.fillStyle = '#5c3616';
  ctx.fillRect(Math.round(leftX + postW * 0.7), Math.round(by - 0.6 * u), Math.round((rightX - leftX) - postW * 0.4), Math.max(1, Math.round(0.45 * u)));

  /* --- Urdimbre: hilos verticales entre el cabezal y el travesaño --- */
  const warpX0 = leftX + postW + 0.3 * u;
  const warpX1 = rightX - 0.3 * u;
  const warpTop = topY + 1.2 * u;
  const warpBot = by - 5.0 * u;
  ctx.fillStyle = '#e8e2cf';
  const nThreads = 13;
  for (let i = 0; i < nThreads; i++) {
    const t = i / (nThreads - 1);
    const wx = Math.round(warpX0 + t * (warpX1 - warpX0));
    ctx.fillRect(wx, Math.round(warpTop), Math.max(1, Math.round(0.34 * u)), Math.round(warpBot - warpTop));
  }
  ctx.fillStyle = 'rgba(120,113,90,0.55)';
  for (let i = 0; i < nThreads; i += 2) {
    const t = i / (nThreads - 1);
    const wx = Math.round(warpX0 + t * (warpX1 - warpX0) + 0.34 * u);
    ctx.fillRect(wx, Math.round(warpTop), Math.max(1, Math.round(0.18 * u)), Math.round(warpBot - warpTop));
  }

  /* --- Tela tejida: ocupa la parte de abajo de la urdimbre --- */
  const clothTop = warpBot - 4.6 * u;
  const clothH = warpBot - clothTop;
  // Contorno
  ctx.fillStyle = '#3b2a16';
  ctx.fillRect(Math.round(warpX0 - 0.45 * u), Math.round(clothTop - 0.45 * u), Math.round(warpX1 - warpX0 + 0.9 * u), Math.round(clothH + 0.9 * u));
  // Base crema
  ctx.fillStyle = '#d8c9a2';
  ctx.fillRect(Math.round(warpX0), Math.round(clothTop), Math.round(warpX1 - warpX0), Math.round(clothH));
  // Trama: franjas horizontales alternadas (crema / ocre / verde musgo)
  const rows = 7;
  for (let r = 0; r < rows; r++) {
    const yy = Math.round(clothTop + (r * clothH) / rows);
    const hh = Math.max(1, Math.ceil(clothH / rows));
    if (r === 1 || r === 4) { ctx.fillStyle = '#b07a3c'; ctx.fillRect(Math.round(warpX0), yy, Math.round(warpX1 - warpX0), hh); }
    else if (r === 2 || r === 5) { ctx.fillStyle = '#5d7d48'; ctx.fillRect(Math.round(warpX0), yy, Math.round(warpX1 - warpX0), hh); }
    else if (r % 2 === 0) { ctx.fillStyle = '#c9b98d'; ctx.fillRect(Math.round(warpX0), yy, Math.round(warpX1 - warpX0), hh); }
  }
  // Trama vertical para que parezca tejido (columnitas)
  ctx.fillStyle = 'rgba(60,42,22,0.20)';
  for (let i = 1; i < nThreads; i += 2) {
    const t = i / (nThreads - 1);
    ctx.fillRect(Math.round(warpX0 + t * (warpX1 - warpX0)), Math.round(clothTop), Math.max(1, Math.round(0.22 * u)), Math.round(clothH));
  }
  // Orilla tejida más clara arriba (donde entra la lanzadera)
  ctx.fillStyle = '#f2e6c4';
  ctx.fillRect(Math.round(warpX0), Math.round(clothTop), Math.round(warpX1 - warpX0), Math.max(1, Math.round(0.5 * u)));
  ctx.fillStyle = '#8a6a3c';
  ctx.fillRect(Math.round(warpX0), Math.round(clothTop - 0.45 * u), Math.round(warpX1 - warpX0), Math.max(1, Math.round(0.45 * u)));

  /* --- Lanzadera: va y viene por la fila de arriba de la tela --- */
  const shuttleSpan = (warpX1 - warpX0) - 2.6 * u;
  const shuttleX = warpX0 + (f === 0 ? 0.2 * u : f === 1 ? shuttleSpan * 0.55 : shuttleSpan);
  const shuttleY = clothTop - 1.5 * u;
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(shuttleX - 0.3 * u, shuttleY + 0.85 * u);
  ctx.lineTo(shuttleX + 0.55 * u, shuttleY - 0.1 * u);
  ctx.lineTo(shuttleX + 2.1 * u, shuttleY - 0.1 * u);
  ctx.lineTo(shuttleX + 2.95 * u, shuttleY + 0.85 * u);
  ctx.lineTo(shuttleX + 2.1 * u, shuttleY + 1.8 * u);
  ctx.lineTo(shuttleX + 0.55 * u, shuttleY + 1.8 * u);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a3632b';
  ctx.beginPath();
  ctx.moveTo(shuttleX, shuttleY + 0.85 * u);
  ctx.lineTo(shuttleX + 0.72 * u, shuttleY + 0.12 * u);
  ctx.lineTo(shuttleX + 1.95 * u, shuttleY + 0.12 * u);
  ctx.lineTo(shuttleX + 2.65 * u, shuttleY + 0.85 * u);
  ctx.lineTo(shuttleX + 1.95 * u, shuttleY + 1.58 * u);
  ctx.lineTo(shuttleX + 0.72 * u, shuttleY + 1.58 * u);
  ctx.closePath();
  ctx.fill();
  // Hilo que arrastra la lanzadera
  ctx.fillStyle = '#f2e6c4';
  ctx.fillRect(Math.round(shuttleX + 0.95 * u), Math.round(shuttleY + 0.55 * u), Math.round(0.9 * u), Math.max(1, Math.round(0.55 * u)));

  /* --- Huso con hilo colgado del parante derecho --- */
  const spX = rightX + postW * 0.5;
  ctx.fillStyle = '#241a12';
  ctx.fillRect(Math.round(spX - 0.3 * u), Math.round(by - 9.6 * u), Math.max(1, Math.round(0.6 * u)), Math.round(2.6 * u));
  ctx.fillStyle = '#e8e2cf';
  ctx.beginPath();
  ctx.ellipse(spX, by - 7.3 * u, 1.05 * u, 1.5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c9b98d';
  ctx.beginPath();
  ctx.ellipse(spX + 0.35 * u, by - 7.0 * u, 0.5 * u, 1.15 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2e6c4';
  ctx.fillRect(Math.round(spX - 0.5 * u), Math.round(by - 8.1 * u), Math.max(1, Math.round(0.55 * u)), Math.round(1.3 * u));

  ctx.restore();
}

/* ────────────────────────── CURTIEMBRE ────────────────────────── */
/**
 * Curtiembre: tendedero de madera con una piel estirada (con sus pinzas), una
 * tina de caldo de curtir con paleta y un rollo de cuero al costado.
 */
export function drawIslandTannery(ctx, x, y, s, frame = 0) {
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.9;
  const f = ((frame % 3) + 3) % 3;

  ctx.save();
  iaShadow(ctx, u, cx, by - u * 0.2, 6.6, 1.8);

  /* --- Tendedero (detrás de la tina) --- */
  const rackTop = by - 11.2 * u;
  const rackL = cx - 5.3 * u, rackR = cx + 5.3 * u;
  // Postes
  for (const px of [rackL, rackR - 1.2 * u]) {
    iaBlock(ctx, u, px, rackTop, 1.2 * u, 11.0 * u, '#7c4a1e', '#241a12');
    ctx.fillStyle = '#a3632b';
    ctx.fillRect(Math.round(px + 0.18 * u), Math.round(rackTop + 0.3 * u), Math.round(0.4 * u), Math.round(10.4 * u));
    ctx.fillStyle = '#4e3524';
    ctx.fillRect(Math.round(px + 0.75 * u), Math.round(rackTop + 0.3 * u), Math.round(0.38 * u), Math.round(10.4 * u));
  }
  // Travesaño superior (con puntas sobresalientes)
  iaBlock(ctx, u, rackL - 0.8 * u, rackTop - 0.2 * u, (rackR - rackL) + 1.6 * u, 1.3 * u, '#8a5426', '#241a12');
  ctx.fillStyle = '#b0723c';
  ctx.fillRect(Math.round(rackL - 0.4 * u), Math.round(rackTop) + 1, Math.round((rackR - rackL) + 0.8 * u), Math.max(1, Math.round(0.35 * u)));

  /* --- Piel estirada colgada del travesaño --- */
  const sway = [0, 0.25, -0.2][f];
  const hideX0 = cx - 4.0 * u, hideW = 8.0 * u;
  const hideTop = rackTop + 0.85 * u;
  const hideH = 6.6 * u;
  ctx.save();
  ctx.translate(cx + sway * u, hideTop);
  // Contorno de la piel (forma de cuero con patas recortadas)
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.moveTo(-hideW / 2 - 0.45 * u, -0.1 * u);
  ctx.lineTo(hideW / 2 + 0.45 * u, -0.1 * u);
  ctx.lineTo(hideW / 2 + 0.45 * u, hideH * 0.55);
  ctx.lineTo(hideW / 2 - 1.3 * u, hideH * 0.74);
  ctx.lineTo(hideW / 2 - 2.4 * u, hideH * 0.86);
  ctx.lineTo(1.1 * u, hideH + 0.45 * u);
  ctx.lineTo(-1.1 * u, hideH + 0.45 * u);
  ctx.lineTo(-hideW / 2 + 2.4 * u, hideH * 0.86);
  ctx.lineTo(-hideW / 2 + 1.3 * u, hideH * 0.74);
  ctx.lineTo(-hideW / 2 - 0.45 * u, hideH * 0.55);
  ctx.closePath();
  ctx.fill();
  // Cuerpo de la piel
  ctx.fillStyle = '#a47a50';
  ctx.beginPath();
  ctx.moveTo(-hideW / 2, 0);
  ctx.lineTo(hideW / 2, 0);
  ctx.lineTo(hideW / 2, hideH * 0.55);
  ctx.lineTo(hideW / 2 - 1.3 * u, hideH * 0.74);
  ctx.lineTo(hideW / 2 - 2.4 * u, hideH * 0.86);
  ctx.lineTo(1.1 * u, hideH);
  ctx.lineTo(-1.1 * u, hideH);
  ctx.lineTo(-hideW / 2 + 2.4 * u, hideH * 0.86);
  ctx.lineTo(-hideW / 2 + 1.3 * u, hideH * 0.74);
  ctx.lineTo(-hideW / 2, hideH * 0.55);
  ctx.closePath();
  ctx.fill();
  // Luz (izquierda) y sombra (derecha)
  ctx.fillStyle = '#c79a68';
  ctx.fillRect(Math.round(-hideW / 2 + 0.3 * u), Math.round(0.3 * u), Math.round(hideW * 0.34), Math.round(hideH * 0.72));
  ctx.fillStyle = '#7a5638';
  ctx.fillRect(Math.round(hideW / 2 - 1.7 * u), Math.round(0.3 * u), Math.round(1.4 * u), Math.round(hideH * 0.68));
  // Manchas y marcas de la piel
  ctx.fillStyle = 'rgba(78,53,36,0.55)';
  ctx.fillRect(Math.round(-1.2 * u), Math.round(2.2 * u), Math.max(1, Math.round(0.8 * u)), Math.max(1, Math.round(0.6 * u)));
  ctx.fillRect(Math.round(0.9 * u), Math.round(3.4 * u), Math.max(1, Math.round(1.0 * u)), Math.max(1, Math.round(0.5 * u)));
  ctx.fillRect(Math.round(-2.2 * u), Math.round(4.1 * u), Math.max(1, Math.round(0.6 * u)), Math.max(1, Math.round(0.45 * u)));
  // Pelo/reborde claro arriba
  ctx.fillStyle = '#d8b98a';
  ctx.fillRect(Math.round(-hideW / 2 + 0.4 * u), Math.round(0.15 * u), Math.round(hideW - 0.8 * u), Math.max(1, Math.round(0.45 * u)));
  ctx.restore();
  // Pinzas de madera sujetando la piel al travesaño
  for (const dx of [-3.0, -0.5, 2.0, 3.4]) {
    iaBlock(ctx, u, cx + dx * u, hideTop - 0.75 * u, 0.75 * u, 1.35 * u, '#b0723c', '#241a12');
    ctx.fillStyle = '#d39a61';
    ctx.fillRect(Math.round(cx + dx * u + 0.15 * u), Math.round(hideTop - 0.55 * u), Math.max(1, Math.round(0.35 * u)), Math.max(1, Math.round(0.9 * u)));
  }

  /* --- Tina de curtir, al frente --- */
  const tubX = cx - 3.6 * u, tubY = by - 4.6 * u, tubW = 7.2 * u, tubH = 4.6 * u;
  // Cuerpo de duelas
  iaBlock(ctx, u, tubX, tubY, tubW, tubH, '#7c4a1e', '#241a12');
  // Duelas: franjas verticales con luz y sombra
  for (let i = 0; i < 6; i++) {
    const dx = tubX + 0.3 * u + i * ((tubW - 0.6 * u) / 6);
    ctx.fillStyle = i % 2 === 0 ? '#96602c' : '#6b3f1a';
    ctx.fillRect(Math.round(dx), Math.round(tubY + 0.2 * u), Math.round((tubW - 0.6 * u) / 6 - 0.3 * u), Math.round(tubH - 0.4 * u));
  }
  ctx.fillStyle = '#b0723c';
  ctx.fillRect(Math.round(tubX + 0.4 * u), Math.round(tubY + 0.3 * u), Math.round(1.0 * u), Math.round(tubH - 0.7 * u));
  ctx.fillStyle = '#4e3524';
  ctx.fillRect(Math.round(tubX + tubW - 1.3 * u), Math.round(tubY + 0.3 * u), Math.round(1.0 * u), Math.round(tubH - 0.7 * u));
  // Aros de hierro
  for (const ry of [0.16, 0.68]) {
    const yy = Math.round(tubY + tubH * ry);
    ctx.fillStyle = '#334155';
    ctx.fillRect(Math.round(tubX - 0.2 * u), yy, Math.round(tubW + 0.4 * u), Math.max(1, Math.round(0.55 * u)));
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(Math.round(tubX - 0.1 * u), yy, Math.round(tubW + 0.2 * u), Math.max(1, Math.round(0.22 * u)));
  }
  // Boca de la tina: borde de madera y caldo de curtir
  ctx.fillStyle = '#241a12';
  ctx.beginPath();
  ctx.ellipse(cx, tubY + 0.25 * u, tubW * 0.53, 1.45 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b0723c';
  ctx.beginPath();
  ctx.ellipse(cx, tubY + 0.2 * u, tubW * 0.5, 1.3 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5b3a1c';
  ctx.beginPath();
  ctx.ellipse(cx, tubY + 0.35 * u, tubW * 0.41, 0.95 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  // Caldo con brillo y ondas (animadas)
  ctx.fillStyle = '#7a5024';
  ctx.beginPath();
  ctx.ellipse(cx - 0.4 * u, tubY + 0.3 * u, tubW * 0.3, 0.62 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(242,230,196,0.55)';
  const ripple = [0, 0.55, -0.4][f];
  ctx.fillRect(Math.round(cx - 2.2 * u + ripple * u), Math.round(tubY + 0.1 * u), Math.round(1.5 * u), Math.max(1, Math.round(0.3 * u)));
  ctx.fillRect(Math.round(cx + 0.6 * u - ripple * u), Math.round(tubY + 0.62 * u), Math.round(1.0 * u), Math.max(1, Math.round(0.26 * u)));
  // Burbujas
  ctx.fillStyle = '#d8b98a';
  ctx.fillRect(Math.round(cx - 0.9 * u + (f % 2) * 0.3 * u), Math.round(tubY + 0.42 * u), Math.max(1, Math.round(0.35 * u)), Math.max(1, Math.round(0.3 * u)));
  ctx.fillRect(Math.round(cx + 1.6 * u), Math.round(tubY + 0.15 * u + (f === 1 ? 0.25 : 0) * u), Math.max(1, Math.round(0.32 * u)), Math.max(1, Math.round(0.28 * u)));

  /* --- Paleta de madera apoyada en la tina --- */
  ctx.save();
  ctx.translate(cx + 3.9 * u, by - 4.4 * u);
  ctx.rotate(0.36);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(Math.round(-0.45 * u), Math.round(-3.6 * u), Math.round(0.9 * u), Math.round(5.2 * u));
  ctx.fillStyle = '#a3632b';
  ctx.fillRect(Math.round(-0.28 * u), Math.round(-3.5 * u), Math.round(0.56 * u), Math.round(5.0 * u));
  ctx.fillStyle = '#141a22';
  ctx.fillRect(Math.round(-1.1 * u), Math.round(-4.8 * u), Math.round(2.2 * u), Math.round(1.6 * u));
  ctx.fillStyle = '#b0723c';
  ctx.fillRect(Math.round(-0.9 * u), Math.round(-4.6 * u), Math.round(1.8 * u), Math.round(1.2 * u));
  ctx.fillStyle = '#d39a61';
  ctx.fillRect(Math.round(-0.75 * u), Math.round(-4.5 * u), Math.round(1.2 * u), Math.max(1, Math.round(0.35 * u)));
  ctx.restore();

  /* --- Rollos de cuero al costado izquierdo --- */
  const rx = cx - 6.2 * u, ry = by - 1.9 * u;
  iaBlock(ctx, u, rx, ry, 2.4 * u, 1.9 * u, '#8a5a30', '#241a12');
  ctx.fillStyle = '#b98a56';
  ctx.fillRect(Math.round(rx + 0.25 * u), Math.round(ry + 0.25 * u), Math.round(0.55 * u), Math.round(1.4 * u));
  ctx.fillStyle = '#5c3a1c';
  ctx.fillRect(Math.round(rx + 1.55 * u), Math.round(ry + 0.25 * u), Math.round(0.55 * u), Math.round(1.4 * u));
  ctx.fillStyle = '#e2c69a';
  ctx.beginPath();
  ctx.ellipse(rx + 1.2 * u, ry + 0.25 * u, 1.05 * u, 0.5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7a5638';
  ctx.beginPath();
  ctx.ellipse(rx + 1.2 * u, ry + 0.25 * u, 0.55 * u, 0.26 * u, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}
