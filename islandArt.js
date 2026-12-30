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


/* ─────────────────────────── HUERTO (fase 4) ───────────────────────────
 * Plantas del huerto de la isla: brote (0), joven (1) y maduro (2) para algodón, lino,
 * arbusto de bayas y juncos; retoño (0) y arbolito (1) para el árbol (el árbol maduro usa
 * el dibujo grande de la vegetación del mundo, ver drawTownProp).
 * Se pintan sobre una grilla de 32×32 píxeles lógicos (la misma resolución que la
 * vegetación del mundo), con contorno oscuro automático y luz arriba-izquierda. */
const IP_SIZE = 32;
const IP_OUTLINE = '#0c1512';
const IP_LEAF = ['#12271a', '#1c4026', '#2a6133', '#3f8440', '#63aa55'];
const IP_LEAF_DRY = ['#26301a', '#3a4a22', '#55682b', '#748737', '#93a34a'];

function ipHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}
function ipBuf() {
  return { w: IP_SIZE, h: IP_SIZE, d: new Array(IP_SIZE * IP_SIZE).fill(null) };
}
function ipSet(b, x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
  b.d[y * b.w + x] = c;
}
function ipFill(b, x, y, w, h, c) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ipSet(b, x + i, y + j, c);
}
function ipEllipse(b, cx, cy, rx, ry, c) {
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / Math.max(0.6, rx), dy = (y - cy) / Math.max(0.6, ry);
      if (dx * dx + dy * dy <= 1) ipSet(b, x, y, c);
    }
  }
}
function ipLine(b, x0, y0, x1, y1, c, thick = 1) {
  const steps = Math.max(1, Math.round(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = Math.round(x0 + (x1 - x0) * t);
    const y = Math.round(y0 + (y1 - y0) * t);
    if (thick <= 1) ipSet(b, x, y, c);
    else ipFill(b, x - Math.floor((thick - 1) / 2), y, thick, 1, c);
  }
}
/** Ramillete de hojas: elipse con ruido y luz arriba-izquierda. */
function ipLeafCluster(b, cx, cy, r, ramp = IP_LEAF) {
  const rx = r * 1.25, ry = r;
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
    for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x - cx) / rx, dy = (y - cy) / ry;
      if (dx * dx + dy * dy > 1) continue;
      const light = (-dx * 0.35 - dy * 0.6) + (ipHash(x * 1.7 + cx * 3.1, y * 1.3 + cy * 2.7) - 0.5) * 0.55;
      const idx = Math.max(0, Math.min(ramp.length - 1, Math.round((light + 0.75) * (ramp.length - 1) * 0.58)));
      ipSet(b, x, y, ramp[idx]);
    }
  }
}
/** Sombra ovalada en el piso, antes de pintar la planta. */
function ipGroundShadow(ctx, cx, by, rx, u) {
  ctx.fillStyle = 'rgba(0,0,0,0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, by, rx * u, rx * u * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
}
/** Vuelca la grilla al canvas con contorno oscuro automático y sin costuras. */
function ipPaint(ctx, b, x, y, s) {
  const px = s / b.w;
  const filled = (i, j) => i >= 0 && j >= 0 && i < b.w && j < b.h && b.d[j * b.w + i];
  for (let j = 0; j < b.h; j++) {
    for (let i = 0; i < b.w; i++) {
      let c = b.d[j * b.w + i];
      if (!c) {
        if (!(filled(i - 1, j) || filled(i + 1, j) || filled(i, j - 1) || filled(i, j + 1)
          || filled(i - 1, j - 1) || filled(i + 1, j - 1) || filled(i - 1, j + 1) || filled(i + 1, j + 1))) continue;
        c = IP_OUTLINE;
      }
      const x0 = Math.round(x + i * px), x1 = Math.round(x + (i + 1) * px);
      const y0 = Math.round(y + j * px), y1 = Math.round(y + (j + 1) * px);
      if (x1 <= x0 || y1 <= y0) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    }
  }
}

/* --- Algodón: mata verde con cápsulas blancas --- */
function ipCotton(b, stage) {
  const stem = '#3d5a2b', stemD = '#28401f';
  if (stage === 0) {
    ipLine(b, 16, 30, 16, 26, stemD);
    ipLine(b, 15, 27, 12, 25, stem);
    ipLine(b, 17, 27, 20, 25, stem);
    ipEllipse(b, 12, 25, 1.6, 1.0, IP_LEAF[3]);
    ipEllipse(b, 20, 25, 1.6, 1.0, IP_LEAF[2]);
    ipSet(b, 16, 25, IP_LEAF[4]);
    return;
  }
  const big = stage === 2;
  const top = big ? 12 : 21;
  ipLine(b, 16, 30, 16, top, stem, 2);
  if (big) {
    ipLine(b, 16, 26, 10, 20, stem);
    ipLine(b, 16, 27, 22, 21, stem);
    ipLine(b, 16, 22, 12, 16, stemD);
    ipLine(b, 16, 22, 20, 16, stemD);
  }
  const leaves = big
    ? [[8, 28, 3.2], [24, 28, 3.2], [10, 23, 2.8], [22, 23, 2.8], [13, 19, 2.4], [19, 19, 2.4], [16, 27, 2.6]]
    : [[11, 28, 2.2], [21, 28, 2.2], [13, 24, 2.0], [19, 24, 2.0], [16, 22, 1.8]];
  for (const [lx, ly, r] of leaves) ipLeafCluster(b, lx, ly, r, IP_LEAF);
  const bolls = big ? [[9, 21], [16, 15], [23, 21], [13, 12], [20, 12]] : [];
  for (const [bx, by] of bolls) {
    ipEllipse(b, bx, by, 2.3, 2.2, '#cfcbb9');
    ipEllipse(b, bx - 0.5, by - 0.5, 1.7, 1.6, '#f6f3e6');
    ipSet(b, bx - 1, by - 1, '#ffffff');
    ipSet(b, bx + 1, by + 1, '#bdb8a4');
    ipSet(b, bx - 2, by + 1, '#9aa08f');
  }
  if (!big) { ipSet(b, 16, 20, '#8fae74'); ipSet(b, 15, 21, '#6f9358'); }
}

/* --- Lino: varas altas con flores azul-violeta --- */
function ipFlax(b, stage) {
  const stalk = '#4a7a3c', stalkD = '#2f5528';
  const bloom = ['#2c3878', '#4a5cb0', '#7e92df', '#c0cff8'];
  const blade = ['#1f4326', '#2d6132', '#3f7d3e', '#5a9b4c'];
  if (stage === 0) {
    for (const [x, h] of [[14, 3], [16, 4], [18, 3]]) ipLine(b, x, 30, x + (x - 16) * 0.2, 30 - h, blade[2]);
    ipSet(b, 16, 26, bloom[2]);
    return;
  }
  const big = stage === 2;
  const tops = big
    ? [[10, 13], [13, 9], [16, 7], [19, 9], [22, 13], [12, 17], [20, 17]]
    : [[13, 21], [16, 19], [19, 21]];
  for (const [tx, ty] of tops) {
    ipLine(b, 16 + (tx - 16) * 0.35, 30, tx, ty, stalk, 1);
    ipLine(b, 16 + (tx - 16) * 0.35 + 1, 29, tx + 1, ty + 1, stalkD, 1);
    // hojas angostas a media altura
    const my = Math.round((30 + ty) / 2);
    const mx = Math.round(16 + (tx - 16) * 0.7);
    ipLine(b, mx, my, mx - 2, my - 2, blade[2]);
    ipLine(b, mx + 1, my + 2, mx + 3, my, blade[3]);
    // flor: penacho azul
    ipFill(b, tx - 1, ty - 1, 3, 3, bloom[2]);
    ipSet(b, tx - 1, ty - 1, bloom[3]);
    ipSet(b, tx + 1, ty + 1, bloom[0]);
    ipSet(b, tx, ty - 2, bloom[3]);
    ipSet(b, tx, ty + 1, bloom[1]);
  }
  // base de hojas
  ipLeafCluster(b, 13, 28, big ? 2.4 : 1.9, blade);
  ipLeafCluster(b, 19, 28, big ? 2.4 : 1.9, blade);
  ipLeafCluster(b, 16, 29, big ? 2.0 : 1.6, blade);
}

/* --- Arbusto de bayas --- */
function ipBerryBush(b, stage) {
  const berry = ['#6b1519', '#b3241f', '#e4503a', '#ff8a6a'];
  if (stage === 0) {
    ipLine(b, 16, 30, 16, 26, '#3d2a18');
    ipLeafCluster(b, 13, 26, 1.6, IP_LEAF);
    ipLeafCluster(b, 19, 26, 1.6, IP_LEAF);
    ipLeafCluster(b, 16, 24, 1.7, IP_LEAF);
    return;
  }
  const big = stage === 2;
  ipLine(b, 16, 30, 16, 24, '#3d2a18', 2);
  if (big) {
    ipLine(b, 15, 27, 10, 23, '#3d2a18');
    ipLine(b, 17, 27, 22, 23, '#3d2a18');
  }
  const r = big ? 4.4 : 3.0;
  const blobs = big
    ? [[16, 20, r], [10, 23, r * 0.8], [22, 23, r * 0.8], [13, 16, r * 0.72], [19, 16, r * 0.72]]
    : [[16, 24, r], [12, 26, r * 0.7], [20, 26, r * 0.7]];
  for (const [cx, cy, rr] of blobs) ipLeafCluster(b, cx, cy, rr, IP_LEAF);
  if (big) {
    const berries = [[10, 24], [14, 21], [18, 19], [21, 24], [16, 17], [12, 18], [20, 22], [15, 25]];
    for (const [bx, by] of berries) {
      ipSet(b, bx, by, berry[2]);
      ipSet(b, bx + 1, by, berry[1]);
      ipSet(b, bx, by - 1, berry[3]);
      ipSet(b, bx + 1, by + 1, berry[0]);
    }
  } else {
    for (const [bx, by] of [[14, 24], [18, 25]]) { ipSet(b, bx, by, '#9fbf7a'); ipSet(b, bx + 1, by, '#7da25e'); }
  }
}

/* --- Juncos: manojo de hojas altas con espigas --- */
function ipReeds(b, stage) {
  const blade = ['#22381a', '#35521f', '#4d7028', '#6b8a36', '#8aa548'];
  const cattail = ['#432a16', '#5e3c1f', '#7a502a', '#96663a'];
  if (stage === 0) {
    for (const [x, h, c] of [[14, 5, blade[2]], [16, 7, blade[3]], [18, 5, blade[2]]]) ipLine(b, x, 30, x, 30 - h, c);
    return;
  }
  const big = stage === 2;
  const stalks = big
    ? [[9, 9, 0.8], [12, 6, 0.6], [15, 8, 0.5], [18, 5, 0.5], [21, 8, 0.7], [23, 12, 0.9], [13, 14, 0.3], [19, 15, 0.4]]
    : [[12, 19, 0.5], [15, 17, 0.4], [18, 19, 0.5], [20, 22, 0.7]];
  for (const [tx, ty, lean] of stalks) {
    ipLine(b, 16, 30, tx, ty, blade[3]);
    ipLine(b, 16 + 1, 29, tx + lean * 2, ty + 2, blade[1]);
    ipLine(b, 16 - 1, 29, tx - lean * 2, ty + 3, blade[4]);
    if (big && ty < 13) {
      // espiga (cattail) en la punta
      ipFill(b, tx - 1, ty, 2, 4, cattail[2]);
      ipSet(b, tx - 1, ty, cattail[3]);
      ipSet(b, tx, ty + 1, cattail[3]);
      ipSet(b, tx, ty + 3, cattail[0]);
    }
  }
  ipLeafCluster(b, 16, 29, big ? 2.2 : 1.7, blade);
}

/* --- Retoño y arbolito (el árbol maduro usa drawBigTree) --- */
function ipSapling(b, stage) {
  const bark = ['#2a1a10', '#52331c', '#6a4424', '#84582e'];
  if (stage === 0) {
    ipLine(b, 16, 30, 16, 25, bark[2]);
    ipLine(b, 15, 26, 12, 24, bark[1]);
    ipLine(b, 17, 26, 20, 24, bark[1]);
    ipLeafCluster(b, 12, 23, 1.5, IP_LEAF);
    ipLeafCluster(b, 20, 23, 1.5, IP_LEAF);
    ipLeafCluster(b, 16, 23, 1.8, IP_LEAF);
    return;
  }
  ipLine(b, 16, 30, 16, 21, bark[1], 3);
  ipLine(b, 15, 30, 15, 21, bark[2], 1);
  ipLine(b, 15, 24, 11, 21, bark[1]);
  ipLine(b, 17, 24, 21, 21, bark[1]);
  ipLeafCluster(b, 16, 17, 5.2, IP_LEAF);
  ipLeafCluster(b, 11, 20, 3.6, IP_LEAF);
  ipLeafCluster(b, 21, 20, 3.6, IP_LEAF);
  ipLeafCluster(b, 16, 21, 3.8, IP_LEAF);
}

/**
 * Planta del huerto de la isla. `kind`: algodon | lino | bayas | juncos | arbol;
 * `stage`: 0 brote, 1 joven, 2 maduro.
 */
export function drawIslandPlant(ctx, x, y, s, kind, stage = 0) {
  const st = Math.max(0, Math.min(2, Math.floor(Number(stage) || 0)));
  const b = ipBuf();
  if (kind === 'algodon') ipCotton(b, st);
  else if (kind === 'lino') ipFlax(b, st);
  else if (kind === 'bayas') ipBerryBush(b, st);
  else if (kind === 'juncos') ipReeds(b, st);
  else if (kind === 'arbol') ipSapling(b, Math.min(1, st));
  else return;
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.86;
  const shadowRx = st >= 2 ? (kind === 'arbol' ? 4.4 : 3.6) : (st === 1 ? 2.4 : 1.6);
  ipGroundShadow(ctx, cx, by, shadowRx, u);
  ipPaint(ctx, b, x, y, s);
}

/* ─────────────────────── CORRAL DE PASTO (fase 5) ───────────────────────
 * Cercado de madera de 3×3 con el centro en la casilla donde se armó:
 *     tl  t  tr
 *      l  c   r
 *     bl  b  br
 * Las 8 de borde dibujan el cerco (mismo estilo que el corral decorativo de Ramón:
 * postes con remate, dos rieles, clavos de hierro) y se enganchan con los rieles de
 * las vecinas (`nb` = [N, S, E, W] con el prop de cada una). La parte 'b' es el
 * portón CERRADO (tablas, travesaños, bisagras y aldaba) para que se lea que no se
 * entra; la 'c' es el interior: tierra pisoteada, comedero de agua y heno.
 */
function islCorralFence(part) {
  return typeof part === 'string' && part.indexOf('island_corral_') === 0 && part !== 'island_corral_c';
}

/** Interior del corral (casilla central): pasto pisoteado, comedero de agua y heno. */
function drawIslandCorralYard(ctx, x, y, s, u) {
  const cx = x + s * 0.5;
  ctx.save();
  // Tierra pisoteada en el centro del patio
  ctx.fillStyle = 'rgba(122, 86, 44, 0.26)';
  ctx.beginPath();
  ctx.ellipse(cx, y + s * 0.98, s * 0.36, s * 0.30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(122, 86, 44, 0.22)';
  ctx.beginPath();
  ctx.ellipse(cx - s * 0.14, y + s * 0.74, s * 0.16, s * 0.10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(176, 122, 66, 0.20)';
  for (const [dx, dy] of [[-0.18, 1.04], [0.12, 0.92], [0.22, 1.16], [-0.06, 1.24], [0.02, 0.78]]) {
    ctx.fillRect(Math.round(cx + dx * s), Math.round(y + dy * s), Math.max(1, Math.round(u * 0.8)), Math.max(1, Math.round(u * 0.5)));
  }
  // Matas de pasto más verde
  const tufts = [[-0.26, 0.58], [0.30, 0.62], [-0.24, 1.34], [0.28, 1.40], [0.02, 1.10]];
  for (const [dx, dy] of tufts) {
    const tx = cx + dx * s, ty = y + dy * s;
    ctx.fillStyle = '#3f6b32';
    ctx.fillRect(Math.round(tx - u * 0.7), Math.round(ty), Math.max(1, Math.round(u * 0.4)), Math.max(1, Math.round(u * 1.1)));
    ctx.fillRect(Math.round(tx + u * 0.2), Math.round(ty - u * 0.4), Math.max(1, Math.round(u * 0.4)), Math.max(1, Math.round(u * 1.5)));
    ctx.fillStyle = '#5d8a44';
    ctx.fillRect(Math.round(tx - u * 0.2), Math.round(ty + u * 0.1), Math.max(1, Math.round(u * 0.4)), Math.max(1, Math.round(u * 0.9)));
  }

  /* --- Comedero de agua (arriba a la izquierda del patio) --- */
  const tw = 6.4 * u, th = 2.5 * u;
  const tx0 = x + 0.9 * u, ty0 = y + 0.4 * u;
  // Sombra y patas
  ctx.fillStyle = 'rgba(10,8,6,.30)';
  ctx.fillRect(Math.round(tx0 + u * 0.3), Math.round(ty0 + th - u * 0.2), Math.round(tw), Math.max(1, Math.round(u * 0.9)));
  ctx.fillStyle = '#3f2713';
  ctx.fillRect(Math.round(tx0 + u * 0.8), Math.round(ty0 + th - u * 0.6), Math.round(u * 1.1), Math.max(1, Math.round(u * 1.5)));
  ctx.fillRect(Math.round(tx0 + tw - u * 1.9), Math.round(ty0 + th - u * 0.6), Math.round(u * 1.1), Math.max(1, Math.round(u * 1.5)));
  // Cuerpo de duelas
  ctx.fillStyle = '#3f2713';
  ctx.fillRect(Math.round(tx0 - u * 0.4), Math.round(ty0 - u * 0.4), Math.round(tw + u * 0.8), Math.round(th + u * 0.8));
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(Math.round(tx0), Math.round(ty0), Math.round(tw), Math.round(th));
  ctx.fillStyle = '#b07a42';
  ctx.fillRect(Math.round(tx0), Math.round(ty0), Math.round(tw), Math.max(1, Math.round(u * 0.45)));
  ctx.fillStyle = '#5b3a1c';
  for (const fx of [0.3, 0.7]) ctx.fillRect(Math.round(tx0 + tw * fx), Math.round(ty0 + u * 0.3), Math.max(1, Math.round(u * 0.35)), Math.round(th - u * 0.3));
  // Agua adentro
  ctx.fillStyle = '#2f6f8f';
  ctx.fillRect(Math.round(tx0 + u * 0.5), Math.round(ty0 + u * 0.55), Math.round(tw - u * 1.0), Math.max(1, Math.round(u * 1.1)));
  ctx.fillStyle = '#5fa8c4';
  ctx.fillRect(Math.round(tx0 + u * 0.9), Math.round(ty0 + u * 0.7), Math.round(tw * 0.34), Math.max(1, Math.round(u * 0.35)));
  ctx.fillStyle = '#bfe3ef';
  ctx.fillRect(Math.round(tx0 + u * 1.2), Math.round(ty0 + u * 0.72), Math.max(1, Math.round(u * 0.9)), Math.max(1, Math.round(u * 0.3)));

  /* --- Pila de heno (arriba a la derecha del patio) --- */
  const hx = x + s - 6.6 * u, hy = y + 2.9 * u;
  ctx.fillStyle = 'rgba(10,8,6,.28)';
  ctx.beginPath();
  ctx.ellipse(hx + 2.9 * u, hy + 0.1 * u, 3.2 * u, 0.9 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a6320';
  ctx.beginPath();
  ctx.ellipse(hx + 2.8 * u, hy - 0.2 * u, 2.9 * u, 1.9 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b8892e';
  ctx.beginPath();
  ctx.ellipse(hx + 2.6 * u, hy - 0.5 * u, 2.5 * u, 1.5 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(hx + 2.2 * u, hy - 0.9 * u, 1.7 * u, 0.9 * u, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f0c96a';
  ctx.fillRect(Math.round(hx + 1.1 * u), Math.round(hy - 1.35 * u), Math.round(1.8 * u), Math.max(1, Math.round(u * 0.4)));
  // Briznas sueltas
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(Math.round(hx + 0.4 * u), Math.round(hy - 0.2 * u), Math.max(1, Math.round(u * 1.4)), Math.max(1, Math.round(u * 0.3)));
  ctx.fillRect(Math.round(hx + 4.9 * u), Math.round(hy + 0.1 * u), Math.max(1, Math.round(u * 1.2)), Math.max(1, Math.round(u * 0.3)));
  ctx.restore();
}

/** Portón cerrado del corral (parte 'b'): postes, tablas verticales, travesaños, bisagras y aldaba. */
function drawIslandCorralGate(ctx, x, y, s, u) {
  const cx = x + s * 0.5;
  const wood = '#8b5a2b', woodL = '#b07a42', woodD = '#5b3a1c', woodDD = '#3f2713';
  const baseY = y + s * 0.82;
  // Sombra al pie
  ctx.fillStyle = 'rgba(10,8,6,.28)';
  ctx.fillRect(Math.round(x + u * 0.6), Math.round(baseY - u * 0.4), Math.round(s - u * 1.2), Math.max(1, Math.round(u * 1.0)));

  // Postes a los costados (más altos que el portón)
  for (const px of [x + u * 0.15, x + s - u * 2.05]) {
    ctx.fillStyle = woodDD; ctx.fillRect(Math.round(px), Math.round(baseY - u * 8.6), Math.round(u * 1.9), Math.round(u * 8.6));
    ctx.fillStyle = wood; ctx.fillRect(Math.round(px + u * 0.3), Math.round(baseY - u * 8.3), Math.round(u * 1.2), Math.round(u * 8.3));
    ctx.fillStyle = woodL; ctx.fillRect(Math.round(px + u * 0.4), Math.round(baseY - u * 8.1), Math.round(u * 0.42), Math.round(u * 7.6));
    ctx.fillStyle = woodD; ctx.fillRect(Math.round(px - u * 0.3), Math.round(baseY - u * 9.1), Math.round(u * 2.5), Math.max(1, Math.round(u * 0.7)));
    ctx.fillStyle = woodL; ctx.fillRect(Math.round(px - u * 0.1), Math.round(baseY - u * 8.95), Math.round(u * 2.1), Math.max(1, Math.round(u * 0.3)));
  }

  // Hoja del portón: tablas verticales entre los postes
  const gx0 = x + u * 2.0, gx1 = x + s - u * 2.1;
  const gw = gx1 - gx0;
  const topY = baseY - u * 6.9, gh = u * 6.6;
  ctx.fillStyle = woodDD;
  ctx.fillRect(Math.round(gx0 - u * 0.35), Math.round(topY - u * 0.35), Math.round(gw + u * 0.7), Math.round(gh + u * 0.7));
  const planks = 5;
  const pw = gw / planks;
  for (let i = 0; i < planks; i++) {
    const px = gx0 + i * pw;
    ctx.fillStyle = i % 2 ? wood : '#96602c';
    ctx.fillRect(Math.round(px + u * 0.12), Math.round(topY + u * 0.1), Math.round(pw - u * 0.24), Math.round(gh - u * 0.2));
    ctx.fillStyle = woodL;
    ctx.fillRect(Math.round(px + u * 0.22), Math.round(topY + u * 0.2), Math.max(1, Math.round(u * 0.34)), Math.round(gh - u * 0.6));
    ctx.fillStyle = woodD;
    ctx.fillRect(Math.round(px + pw - u * 0.5), Math.round(topY + u * 0.2), Math.max(1, Math.round(u * 0.26)), Math.round(gh - u * 0.5));
  }
  // Travesaños horizontales por delante de las tablas
  for (const hy of [baseY - u * 5.7, baseY - u * 2.1]) {
    ctx.fillStyle = woodDD; ctx.fillRect(Math.round(gx0 - u * 0.2), Math.round(hy - u * 0.1), Math.round(gw + u * 0.4), Math.round(u * 1.25));
    ctx.fillStyle = woodL; ctx.fillRect(Math.round(gx0), Math.round(hy), Math.round(gw), Math.max(1, Math.round(u * 0.75)));
    ctx.fillStyle = '#d39a61'; ctx.fillRect(Math.round(gx0 + u * 0.2), Math.round(hy + u * 0.05), Math.round(gw - u * 0.4), Math.max(1, Math.round(u * 0.28)));
  }
  // Bisagras de hierro del lado izquierdo
  for (const hy of [baseY - u * 5.4, baseY - u * 1.8]) {
    ctx.fillStyle = '#3a424a'; ctx.fillRect(Math.round(gx0 - u * 0.5), Math.round(hy), Math.round(u * 2.4), Math.round(u * 0.9));
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(Math.round(gx0 - u * 0.4), Math.round(hy + u * 0.1), Math.round(u * 2.1), Math.max(1, Math.round(u * 0.32)));
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(Math.round(gx0 - u * 0.3), Math.round(hy + u * 0.14), Math.max(1, Math.round(u * 0.55)), Math.max(1, Math.round(u * 0.28)));
  }
  // Aldaba (cerrojo) del lado derecho: claro que está cerrado
  const lx = gx1 - u * 1.5, ly = baseY - u * 4.1;
  ctx.fillStyle = '#3a424a'; ctx.fillRect(Math.round(lx - u * 0.6), Math.round(ly - u * 0.5), Math.round(u * 2.0), Math.round(u * 2.0));
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(Math.round(lx - u * 0.45), Math.round(ly - u * 0.35), Math.round(u * 1.7), Math.round(u * 1.7));
  ctx.fillStyle = '#e2e8f0'; ctx.fillRect(Math.round(lx - u * 0.3), Math.round(ly - u * 0.25), Math.round(u * 0.6), Math.round(u * 0.6));
  ctx.fillStyle = '#3a424a'; ctx.fillRect(Math.round(lx + u * 0.25), Math.round(ly + u * 0.05), Math.round(u * 0.75), Math.round(u * 0.75));
  // Argolla colgando de la aldaba
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(Math.round(lx + u * 0.4), Math.round(ly + u * 0.8), Math.max(1, Math.round(u * 0.5)), Math.round(u * 1.2));
  ctx.fillStyle = '#64748b';
  ctx.fillRect(Math.round(lx + u * 0.55), Math.round(ly + u * 1.0), Math.max(1, Math.round(u * 0.2)), Math.round(u * 0.8));
  // Remache en el centro del portón
  ctx.fillStyle = '#9aa5b1';
  ctx.fillRect(Math.round(cx - u * 0.4), Math.round(baseY - u * 3.3), Math.max(1, Math.round(u * 0.7)), Math.max(1, Math.round(u * 0.6)));
}

/**
 * Corral de pasto de la isla (fase 5). `part`: tl t tr l c r bl b br.
 * `nb`: [N, S, E, W] con el prop de cada casilla vecina (para los rieles del cerco).
 */
export function drawIslandCorral(ctx, x, y, s, part = 'c', nb = null) {
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const wood = '#8b5a2b', woodL = '#b07a42', woodD = '#5b3a1c', woodDD = '#3f2713';
  ctx.save();
  if (part === 'c') { drawIslandCorralYard(ctx, x, y, s, u); ctx.restore(); return; }
  if (part === 'b') { drawIslandCorralGate(ctx, x, y, s, u); ctx.restore(); return; }

  const nN = islCorralFence(nb && nb[0]), nS = islCorralFence(nb && nb[1]);
  const nE = islCorralFence(nb && nb[2]), nW = islCorralFence(nb && nb[3]);
  const baseY = y + s * 0.82;

  // Sombra al pie del cerco
  ctx.fillStyle = 'rgba(10,8,6,.26)';
  ctx.fillRect(Math.round(cx - u * 1.6), Math.round(baseY - u * 0.5), Math.round(u * 3.2), Math.max(1, Math.round(u * 0.9)));

  // Rieles horizontales hacia las vecinas E/O
  const railH = (x1, x2) => {
    for (const h of [5.7, 3.1]) {
      ctx.fillStyle = woodD; ctx.fillRect(Math.round(x1), Math.round(baseY - u * h), Math.round(x2 - x1), Math.round(u * 1.45));
      ctx.fillStyle = wood; ctx.fillRect(Math.round(x1), Math.round(baseY - u * h + u * 0.15), Math.round(x2 - x1), Math.round(u * 1.0));
      ctx.fillStyle = woodL; ctx.fillRect(Math.round(x1), Math.round(baseY - u * h + u * 0.2), Math.round(x2 - x1), Math.max(1, Math.round(u * 0.4)));
    }
  };
  if (nE) railH(cx, x + s + u * 0.1);
  if (nW) railH(x - u * 0.1, cx);

  // Tramos verticales hacia las vecinas N/S (el cerco sigue en la fila de al lado)
  for (const h of [5.7, 3.1]) {
    if (nN) {
      const hN = baseY - u * h - y;
      ctx.fillStyle = woodD; ctx.fillRect(Math.round(cx - u * 1.05), Math.round(y), Math.round(u * 2.1), Math.round(hN));
      ctx.fillStyle = wood; ctx.fillRect(Math.round(cx - u * 0.8), Math.round(y), Math.round(u * 1.25), Math.round(hN));
      ctx.fillStyle = woodL; ctx.fillRect(Math.round(cx - u * 0.7), Math.round(y), Math.max(1, Math.round(u * 0.45)), Math.round(hN));
    }
    if (nS) {
      const hS = y + s - (baseY - u * h);
      ctx.fillStyle = woodD; ctx.fillRect(Math.round(cx - u * 1.05), Math.round(baseY - u * h), Math.round(u * 2.1), Math.round(hS));
      ctx.fillStyle = wood; ctx.fillRect(Math.round(cx - u * 0.8), Math.round(baseY - u * h), Math.round(u * 1.25), Math.round(hS));
      ctx.fillStyle = woodL; ctx.fillRect(Math.round(cx - u * 0.7), Math.round(baseY - u * h), Math.max(1, Math.round(u * 0.45)), Math.round(hS));
    }
  }

  // Poste principal con remate
  ctx.fillStyle = woodDD; ctx.fillRect(Math.round(cx - u * 1.25), Math.round(baseY - u * 8.4), Math.round(u * 2.5), Math.round(u * 8.4));
  ctx.fillStyle = wood; ctx.fillRect(Math.round(cx - u * 0.9), Math.round(baseY - u * 8.2), Math.round(u * 1.55), Math.round(u * 8.2));
  ctx.fillStyle = woodL; ctx.fillRect(Math.round(cx - u * 0.75), Math.round(baseY - u * 8.0), Math.max(1, Math.round(u * 0.55)), Math.round(u * 7.4));
  ctx.fillStyle = woodD; ctx.fillRect(Math.round(cx - u * 1.6), Math.round(baseY - u * 8.9), Math.round(u * 3.2), Math.round(u * 0.75));
  ctx.fillStyle = woodL; ctx.fillRect(Math.round(cx - u * 1.4), Math.round(baseY - u * 8.75), Math.round(u * 2.8), Math.max(1, Math.round(u * 0.3)));
  // Clavos de hierro
  ctx.fillStyle = '#9aa5b1';
  ctx.fillRect(Math.round(cx - u * 0.45), Math.round(baseY - u * 5.35), Math.max(1, Math.round(u * 0.8)), Math.max(1, Math.round(u * 0.6)));
  ctx.fillRect(Math.round(cx - u * 0.45), Math.round(baseY - u * 2.75), Math.max(1, Math.round(u * 0.8)), Math.max(1, Math.round(u * 0.6)));
  ctx.restore();
}

/* ─────────────────────── CRIADERO (fase 6) ───────────────────────
 * Misma planta de 3×3 que el corral de pasto, pero de piedra oscura:
 *     tl  t  tr
 *      l  c   r
 *     bl  b  br
 * Las 8 de borde son muros bajos de bloques de roca con pilares, musgo,
 * redes de seda y algún hongo violeta; la 'b' es la REJA de hierro cerrada
 * (barrotes, travesaños y candado) y la 'c' es el interior: tierra oscura,
 * telarañas, huesos, un nido con huevos y un charco.
 */
function islDenWall(part) {
  return typeof part === 'string' && part.indexOf('island_den_') === 0 && part !== 'island_den_c';
}
const DEN_PAL = {
  o: '#1b1624', d: '#383347', m: '#544e68', l: '#746c8c', h: '#948cab',
  moss: '#4c6a3a', mossL: '#6b8a4c', web: '#dbe3ee', webD: '#9aa6b8',
  ironD: '#333c48', iron: '#7b899b', ironL: '#b6c2d1', glow: '#a78bfa', glowD: '#6d28d9',
  bone: '#e8e0d0', boneD: '#b3a992', egg: '#d8cfc0', eggD: '#9d9283'
};

/** Interior del criadero (casilla central): tierra oscura, redes, huesos, nido y charco. */
function drawIslandDenYard(ctx, x, y, s, u) {
  const P = DEN_PAL;
  const cx = x + s * 0.5;
  ctx.save();
  // Tierra oscura pisada en el centro
  ctx.fillStyle = 'rgba(30, 22, 42, 0.44)';
  ctx.beginPath(); ctx.ellipse(cx, y + s * 0.98, s * 0.37, s * 0.31, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(52, 38, 72, 0.34)';
  ctx.beginPath(); ctx.ellipse(cx + s * 0.12, y + s * 0.78, s * 0.17, s * 0.10, 0, 0, Math.PI * 2); ctx.fill();
  // Piedritas y grietas
  ctx.fillStyle = 'rgba(148, 140, 171, 0.30)';
  for (const [dx, dy] of [[-0.20, 1.06], [0.10, 0.94], [0.24, 1.16], [-0.04, 1.24], [0.02, 0.80], [-0.28, 0.74]]) {
    ctx.fillRect(Math.round(cx + dx * s), Math.round(y + dy * s), Math.max(1, Math.round(u * 0.9)), Math.max(1, Math.round(u * 0.5)));
  }

  /* --- Charco oscuro (abajo a la derecha) --- */
  const px = x + s - 6.2 * u, py = y + s - 3.6 * u;
  ctx.fillStyle = '#1f2a36';
  ctx.beginPath(); ctx.ellipse(px + 2.6 * u, py + 1.0 * u, 2.8 * u, 1.5 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2d4052';
  ctx.beginPath(); ctx.ellipse(px + 2.4 * u, py + 0.85 * u, 2.1 * u, 1.0 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#4b6a82';
  ctx.fillRect(Math.round(px + 1.0 * u), Math.round(py + 0.6 * u), Math.round(1.4 * u), Math.max(1, Math.round(u * 0.35)));
  ctx.fillStyle = '#7fa3bd';
  ctx.fillRect(Math.round(px + 1.2 * u), Math.round(py + 0.6 * u), Math.max(1, Math.round(u * 0.5)), Math.max(1, Math.round(u * 0.3)));

  /* --- Nido con huevos (arriba a la izquierda) --- */
  const nx = x + 1.2 * u, ny = y + 1.2 * u;
  ctx.fillStyle = 'rgba(10,8,14,.34)';
  ctx.beginPath(); ctx.ellipse(nx + 3.3 * u, ny + 2.6 * u, 3.4 * u, 1.1 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b2f28';
  ctx.beginPath(); ctx.ellipse(nx + 3.3 * u, ny + 2.1 * u, 3.2 * u, 1.9 * u, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57453a';
  ctx.beginPath(); ctx.ellipse(nx + 3.2 * u, ny + 1.85 * u, 2.7 * u, 1.4 * u, 0, 0, Math.PI * 2); ctx.fill();
  // Huevos
  for (const [ex, ey, er] of [[1.8, 1.4, 1.0], [3.3, 1.0, 1.1], [4.7, 1.5, 0.95]]) {
    ctx.fillStyle = P.eggD;
    ctx.beginPath(); ctx.ellipse(nx + ex * u, ny + ey * u, er * u * 0.9, er * u * 1.15, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.egg;
    ctx.beginPath(); ctx.ellipse(nx + ex * u - u * 0.15, ny + ey * u - u * 0.15, er * u * 0.62, er * u * 0.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4efe6';
    ctx.fillRect(Math.round(nx + (ex - 0.45) * u), Math.round(ny + (ey - 0.55) * u), Math.max(1, Math.round(u * 0.42)), Math.max(1, Math.round(u * 0.4)));
  }

  /* --- Huesos sueltos (centro-derecha) --- */
  const bx = x + s - 6.4 * u, by = y + 3.6 * u;
  ctx.fillStyle = P.boneD;
  ctx.fillRect(Math.round(bx), Math.round(by + u * 0.3), Math.round(4.2 * u), Math.round(u * 0.75));
  ctx.fillRect(Math.round(bx - u * 0.4), Math.round(by), Math.round(u * 0.9), Math.round(u * 1.35));
  ctx.fillRect(Math.round(bx + 3.7 * u), Math.round(by + u * 0.05), Math.round(u * 0.9), Math.round(u * 1.3));
  ctx.fillStyle = P.bone;
  ctx.fillRect(Math.round(bx + u * 0.2), Math.round(by + u * 0.4), Math.round(3.6 * u), Math.max(1, Math.round(u * 0.35)));
  ctx.fillRect(Math.round(bx - u * 0.25), Math.round(by + u * 0.1), Math.max(1, Math.round(u * 0.55)), Math.max(1, Math.round(u * 0.45)));
  ctx.fillRect(Math.round(bx + 3.85 * u), Math.round(by + u * 0.15), Math.max(1, Math.round(u * 0.55)), Math.max(1, Math.round(u * 0.45)));
  // Costillas
  ctx.fillStyle = P.boneD;
  for (const rx of [0.6, 1.5, 2.4]) ctx.fillRect(Math.round(bx + rx * u), Math.round(by - u * 1.3), Math.max(1, Math.round(u * 0.42)), Math.round(u * 1.5));
  ctx.fillStyle = P.bone;
  for (const rx of [0.6, 1.5, 2.4]) ctx.fillRect(Math.round(bx + rx * u), Math.round(by - u * 1.3), Math.max(1, Math.round(u * 0.22)), Math.round(u * 1.3));

  /* --- Telarañas en las esquinas --- */
  ctx.strokeStyle = 'rgba(219, 227, 238, 0.55)';
  ctx.lineWidth = Math.max(1, u * 0.24);
  const web = (ox, oy, dirX, dirY, len) => {
    ctx.beginPath();
    for (const a of [0.12, 0.5, 0.95]) {
      const ex = ox + dirX * len * a, ey = oy + dirY * len * (1 - a * 0.35);
      ctx.moveTo(ox, oy); ctx.lineTo(ex, ey);
    }
    ctx.stroke();
    ctx.beginPath();
    for (const r of [0.35, 0.65]) {
      ctx.moveTo(ox + dirX * len * r * 0.35, oy + dirY * len * r * 0.9);
      ctx.quadraticCurveTo(ox + dirX * len * r * 0.75, oy + dirY * len * r * 0.55, ox + dirX * len * r * 0.9, oy + dirY * len * r * 0.2);
    }
    ctx.stroke();
  };
  web(x + u * 0.4, y + u * 0.4, 1, 1, 5.2 * u);
  web(x + s - u * 0.4, y + u * 0.4, -1, 1, 4.6 * u);
  web(x + u * 0.4, y + s - u * 0.4, 1, -1, 3.6 * u);

  /* --- Hongos violetas (abajo a la izquierda) --- */
  for (const [fx, fy, fr] of [[1.0, 1.0, 0.95], [2.3, 0.6, 0.7]]) {
    const hx = x + fx * u, hy = y + s - fy * u;
    ctx.fillStyle = '#cbbfd8';
    ctx.fillRect(Math.round(hx), Math.round(hy - u * 1.1), Math.max(1, Math.round(u * 0.45)), Math.round(u * 1.3));
    ctx.fillStyle = P.glowD;
    ctx.beginPath(); ctx.ellipse(hx + u * 0.2, hy - u * 1.4, fr * u * 1.5, fr * u * 0.85, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = P.glow;
    ctx.beginPath(); ctx.ellipse(hx + u * 0.05, hy - u * 1.6, fr * u * 1.05, fr * u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ddd0ff';
    ctx.fillRect(Math.round(hx - fr * u * 0.5), Math.round(hy - u * 1.85), Math.max(1, Math.round(u * 0.5)), Math.max(1, Math.round(u * 0.3)));
  }
  ctx.restore();
}

/** Reja de hierro cerrada del criadero (parte 'b'): pilares de piedra, barrotes y candado. */
function drawIslandDenGate(ctx, x, y, s, u) {
  const P = DEN_PAL;
  const cx = x + s * 0.5;
  const baseY = y + s * 0.82;
  ctx.save();
  // Sombra al pie
  ctx.fillStyle = 'rgba(10,8,14,.30)';
  ctx.fillRect(Math.round(x + u * 0.6), Math.round(baseY - u * 0.4), Math.round(s - u * 1.2), Math.max(1, Math.round(u * 1.0)));

  // Pilares de piedra a los costados
  for (const px of [x + u * 0.15, x + s - u * 2.35]) {
    ctx.fillStyle = P.o; ctx.fillRect(Math.round(px - u * 0.25), Math.round(baseY - u * 8.9), Math.round(u * 2.4), Math.round(u * 8.9));
    ctx.fillStyle = P.m; ctx.fillRect(Math.round(px), Math.round(baseY - u * 8.6), Math.round(u * 1.9), Math.round(u * 8.6));
    ctx.fillStyle = P.l; ctx.fillRect(Math.round(px + u * 0.2), Math.round(baseY - u * 8.4), Math.round(u * 0.6), Math.round(u * 8.0));
    ctx.fillStyle = P.d; ctx.fillRect(Math.round(px + u * 1.15), Math.round(baseY - u * 8.2), Math.round(u * 0.6), Math.round(u * 7.8));
    // Junta de bloques
    ctx.fillStyle = P.o;
    for (const jy of [6.2, 3.8, 1.4]) ctx.fillRect(Math.round(px), Math.round(baseY - u * jy), Math.round(u * 1.9), Math.max(1, Math.round(u * 0.3)));
    // Tapa con musgo
    ctx.fillStyle = P.moss;
    ctx.fillRect(Math.round(px - u * 0.15), Math.round(baseY - u * 9.05), Math.round(u * 2.2), Math.max(1, Math.round(u * 0.55)));
    ctx.fillStyle = P.mossL;
    ctx.fillRect(Math.round(px + u * 0.2), Math.round(baseY - u * 9.2), Math.round(u * 1.0), Math.max(1, Math.round(u * 0.35)));
    // Hongo violeta en el pilar izquierdo
    if (px < cx) {
      ctx.fillStyle = P.glowD; ctx.fillRect(Math.round(px + u * 0.55), Math.round(baseY - u * 7.2), Math.round(u * 1.2), Math.max(1, Math.round(u * 0.7)));
      ctx.fillStyle = P.glow; ctx.fillRect(Math.round(px + u * 0.65), Math.round(baseY - u * 7.35), Math.round(u * 0.8), Math.max(1, Math.round(u * 0.35)));
    }
  }

  // Reja: marco y barrotes de hierro
  const gx0 = x + u * 2.2, gx1 = x + s - u * 2.5;
  const gw = gx1 - gx0;
  const topY = baseY - u * 7.0, gh = u * 6.7;
  ctx.fillStyle = P.ironD;
  ctx.fillRect(Math.round(gx0 - u * 0.4), Math.round(topY - u * 0.4), Math.round(gw + u * 0.8), Math.round(gh + u * 0.8));
  // Fondo oscuro entre barrotes (se ve el interior en penumbra)
  ctx.fillStyle = 'rgba(20, 14, 30, 0.72)';
  ctx.fillRect(Math.round(gx0), Math.round(topY), Math.round(gw), Math.round(gh));
  // Barrotes verticales
  const bars = 6;
  for (let i = 0; i < bars; i++) {
    const bx = gx0 + u * 0.5 + (gw - u * 1.2) * (i / (bars - 1));
    ctx.fillStyle = P.ironD; ctx.fillRect(Math.round(bx - u * 0.45), Math.round(topY), Math.round(u * 0.95), Math.round(gh));
    ctx.fillStyle = P.iron; ctx.fillRect(Math.round(bx - u * 0.22), Math.round(topY + u * 0.2), Math.round(u * 0.42), Math.round(gh - u * 0.4));
    ctx.fillStyle = P.ironL; ctx.fillRect(Math.round(bx - u * 0.22), Math.round(topY + u * 0.3), Math.max(1, Math.round(u * 0.18)), Math.round(gh * 0.5));
    // Punta en lanza arriba
    ctx.fillStyle = P.ironD; ctx.fillRect(Math.round(bx - u * 0.55), Math.round(topY - u * 1.1), Math.round(u * 1.15), Math.round(u * 1.2));
    ctx.fillStyle = P.ironL; ctx.fillRect(Math.round(bx - u * 0.28), Math.round(topY - u * 1.0), Math.max(1, Math.round(u * 0.5)), Math.round(u * 0.8));
  }
  // Travesaños horizontales
  for (const hy of [baseY - u * 6.0, baseY - u * 2.2]) {
    ctx.fillStyle = P.ironD; ctx.fillRect(Math.round(gx0 - u * 0.3), Math.round(hy - u * 0.15), Math.round(gw + u * 0.6), Math.round(u * 1.2));
    ctx.fillStyle = P.iron; ctx.fillRect(Math.round(gx0 - u * 0.1), Math.round(hy), Math.round(gw + u * 0.2), Math.max(1, Math.round(u * 0.7)));
    ctx.fillStyle = P.ironL; ctx.fillRect(Math.round(gx0 + u * 0.1), Math.round(hy + u * 0.05), Math.round(gw - u * 0.2), Math.max(1, Math.round(u * 0.25)));
  }
  // Candado grande al centro: está cerrado
  const lx = cx, ly = baseY - u * 4.2;
  ctx.fillStyle = P.ironD; ctx.fillRect(Math.round(lx - u * 1.5), Math.round(ly - u * 1.2), Math.round(u * 3.0), Math.round(u * 3.2));
  ctx.fillStyle = P.iron; ctx.fillRect(Math.round(lx - u * 1.25), Math.round(ly - u * 0.95), Math.round(u * 2.5), Math.round(u * 2.7));
  ctx.fillStyle = P.ironL; ctx.fillRect(Math.round(lx - u * 1.05), Math.round(ly - u * 0.8), Math.round(u * 2.1), Math.max(1, Math.round(u * 0.35)));
  ctx.fillStyle = P.ironD;
  ctx.fillRect(Math.round(lx - u * 0.35), Math.round(ly - u * 0.15), Math.round(u * 0.7), Math.round(u * 0.9));
  ctx.fillRect(Math.round(lx - u * 0.2), Math.round(ly + u * 0.3), Math.round(u * 0.4), Math.round(u * 0.75));
  // Redes colgando de la reja
  ctx.strokeStyle = 'rgba(219, 227, 238, 0.5)';
  ctx.lineWidth = Math.max(1, u * 0.22);
  ctx.beginPath();
  ctx.moveTo(gx0 + u * 0.2, topY + u * 0.2); ctx.lineTo(gx0 + u * 2.0, topY + u * 2.2); ctx.lineTo(gx0 + u * 0.2, topY + u * 2.4);
  ctx.moveTo(gx1 - u * 0.2, topY + u * 0.2); ctx.lineTo(gx1 - u * 1.8, topY + u * 1.8);
  ctx.stroke();
  ctx.restore();
}

/**
 * Criadero de la isla (fase 6). `part`: tl t tr l c r bl b br.
 * `nb`: [N, S, E, W] con el prop de cada casilla vecina (para trabar los muros).
 */
export function drawIslandDen(ctx, x, y, s, part = 'c', nb = null) {
  const u = iaUnit(s);
  const cx = x + s * 0.5;
  const P = DEN_PAL;
  ctx.save();
  if (part === 'c') { drawIslandDenYard(ctx, x, y, s, u); ctx.restore(); return; }
  if (part === 'b') { drawIslandDenGate(ctx, x, y, s, u); ctx.restore(); return; }

  const nN = islDenWall(nb && nb[0]), nS = islDenWall(nb && nb[1]);
  const nE = islDenWall(nb && nb[2]), nW = islDenWall(nb && nb[3]);
  const baseY = y + s * 0.82;

  // Sombra al pie del muro
  ctx.fillStyle = 'rgba(10,8,14,.28)';
  ctx.fillRect(Math.round(cx - u * 1.7), Math.round(baseY - u * 0.5), Math.round(u * 3.4), Math.max(1, Math.round(u * 0.9)));

  // Muros horizontales hacia las vecinas E/O: dos hiladas de bloques
  const wallH = (x1, x2) => {
    const w = x2 - x1;
    for (let k = 0; k < 2; k++) {
      const hy = baseY - u * (6.4 - k * 2.9);
      ctx.fillStyle = P.o; ctx.fillRect(Math.round(x1), Math.round(hy - u * 0.25), Math.round(w), Math.round(u * 3.0));
      ctx.fillStyle = k === 0 ? P.m : P.d; ctx.fillRect(Math.round(x1), Math.round(hy), Math.round(w), Math.round(u * 2.6));
      ctx.fillStyle = k === 0 ? P.l : P.m; ctx.fillRect(Math.round(x1), Math.round(hy), Math.round(w), Math.max(1, Math.round(u * 0.5)));
      // Juntas verticales de bloques
      ctx.fillStyle = P.o;
      for (let jx = u * 1.6 + k * u * 1.3; jx < w; jx += u * 3.1) ctx.fillRect(Math.round(x1 + jx), Math.round(hy), Math.max(1, Math.round(u * 0.32)), Math.round(u * 2.6));
    }
    // Musgo sobre la hilada de arriba
    ctx.fillStyle = P.moss;
    ctx.fillRect(Math.round(x1 + u * 0.4), Math.round(baseY - u * 6.65), Math.round(w * 0.34), Math.max(1, Math.round(u * 0.45)));
    ctx.fillRect(Math.round(x1 + w * 0.68), Math.round(baseY - u * 6.6), Math.round(w * 0.22), Math.max(1, Math.round(u * 0.38)));
    ctx.fillStyle = P.mossL;
    ctx.fillRect(Math.round(x1 + u * 0.6), Math.round(baseY - u * 6.8), Math.round(w * 0.16), Math.max(1, Math.round(u * 0.3)));
  };
  if (nE) wallH(cx, x + s + u * 0.1);
  if (nW) wallH(x - u * 0.1, cx);

  // Tramos verticales hacia las vecinas N/S (el muro sigue en la fila de al lado)
  const wallV = (y1, y2) => {
    const h = y2 - y1;
    ctx.fillStyle = P.o; ctx.fillRect(Math.round(cx - u * 1.3), Math.round(y1), Math.round(u * 2.6), Math.round(h));
    ctx.fillStyle = P.d; ctx.fillRect(Math.round(cx - u * 1.05), Math.round(y1), Math.round(u * 2.1), Math.round(h));
    ctx.fillStyle = P.m; ctx.fillRect(Math.round(cx - u * 0.8), Math.round(y1), Math.max(1, Math.round(u * 0.6)), Math.round(h));
    ctx.fillStyle = P.l; ctx.fillRect(Math.round(cx - u * 0.75), Math.round(y1), Math.max(1, Math.round(u * 0.28)), Math.round(h));
    ctx.fillStyle = P.o;
    for (let jy = u * 1.8; jy < h; jy += u * 2.6) ctx.fillRect(Math.round(cx - u * 1.05), Math.round(y1 + jy), Math.round(u * 2.1), Math.max(1, Math.round(u * 0.3)));
  };
  if (nN) wallV(y, baseY - u * 6.4);
  if (nS) wallV(baseY - u * 6.4, y + s);

  // Pilar principal de roca con remate, musgo y una grieta con brillo violeta
  ctx.fillStyle = P.o; ctx.fillRect(Math.round(cx - u * 1.55), Math.round(baseY - u * 8.8), Math.round(u * 3.1), Math.round(u * 8.8));
  ctx.fillStyle = P.m; ctx.fillRect(Math.round(cx - u * 1.25), Math.round(baseY - u * 8.5), Math.round(u * 2.5), Math.round(u * 8.5));
  ctx.fillStyle = P.l; ctx.fillRect(Math.round(cx - u * 1.05), Math.round(baseY - u * 8.3), Math.round(u * 0.75), Math.round(u * 8.0));
  ctx.fillStyle = P.d; ctx.fillRect(Math.round(cx + u * 0.35), Math.round(baseY - u * 8.2), Math.round(u * 0.85), Math.round(u * 8.0));
  // Juntas de bloques del pilar
  ctx.fillStyle = P.o;
  for (const jy of [6.2, 3.9, 1.6]) ctx.fillRect(Math.round(cx - u * 1.25), Math.round(baseY - u * jy), Math.round(u * 2.5), Math.max(1, Math.round(u * 0.32)));
  // Tapa (piedra más ancha) con musgo
  ctx.fillStyle = P.o; ctx.fillRect(Math.round(cx - u * 1.9), Math.round(baseY - u * 9.3), Math.round(u * 3.8), Math.round(u * 0.95));
  ctx.fillStyle = P.l; ctx.fillRect(Math.round(cx - u * 1.65), Math.round(baseY - u * 9.1), Math.round(u * 3.3), Math.round(u * 0.55));
  ctx.fillStyle = P.moss; ctx.fillRect(Math.round(cx - u * 1.65), Math.round(baseY - u * 9.15), Math.round(u * 1.5), Math.max(1, Math.round(u * 0.4)));
  ctx.fillStyle = P.mossL; ctx.fillRect(Math.round(cx - u * 1.45), Math.round(baseY - u * 9.3), Math.max(1, Math.round(u * 0.8)), Math.max(1, Math.round(u * 0.3)));
  // Grieta con brillo violeta
  ctx.fillStyle = P.glowD; ctx.fillRect(Math.round(cx - u * 0.2), Math.round(baseY - u * 5.6), Math.max(1, Math.round(u * 0.5)), Math.round(u * 2.2));
  ctx.fillStyle = P.glow; ctx.fillRect(Math.round(cx - u * 0.15), Math.round(baseY - u * 5.3), Math.max(1, Math.round(u * 0.3)), Math.round(u * 1.3));
  // Redes colgando del remate
  ctx.strokeStyle = 'rgba(219, 227, 238, 0.5)';
  ctx.lineWidth = Math.max(1, u * 0.22);
  ctx.beginPath();
  ctx.moveTo(cx - u * 1.5, baseY - u * 8.8); ctx.lineTo(cx - u * 2.6, baseY - u * 5.4); ctx.lineTo(cx - u * 1.3, baseY - u * 6.4);
  ctx.moveTo(cx + u * 1.5, baseY - u * 8.8); ctx.lineTo(cx + u * 2.4, baseY - u * 6.0);
  ctx.stroke();
  ctx.restore();
}
/* ─────────────────────── LAGUNA ARTIFICIAL (fase 7) ───────────────────────
 * Estanque de 4×4 tiles cavado en el claro de la isla, con orilla de arena y
 * juncos y el centro de agua azul verdosa. Las 16 partes:
 *     tl  t1  t2  tr
 *     l1  w1  w2  r1
 *     l2  w3  w4  r2
 *     bl  b1  b2  br
 * Las de borde (tl..br) llevan la orilla de arena, guijarros y juncos; las del
 * centro (w1..w4) son agua con ondas y nenúfares. En 'b2' hay un muellecito de
 * madera y en 'b1' una batenagua amarrada. Cada parte se dibuja sola en su tile,
 * así que el agua y la orilla encajan solas entre vecinas.
 */
const LAG_PAL = {
  deep: '#1c5580', mid: '#2a7fae', light: '#3f9bc6', shallow: '#69bcdc', foam: '#dbf3ff',
  wave: '#8fd0ea', waveD: '#236d97',
  sand: '#cdb583', sandL: '#e6d5a6', sandD: '#a48b5b', earth: '#6d5a38', earthD: '#4a3c25',
  reed: '#4e7d33', reedL: '#7baa49', reedD: '#345a24', cattail: '#6b4423',
  stone: '#a9a79d', stoneD: '#77756c', stoneL: '#cfcdc2',
  wood: '#8b5a2b', woodL: '#b07a42', woodD: '#5b3a1c', woodDD: '#3b2410',
  pad: '#3f8f4a', padL: '#63b062', padD: '#2c6b37', bloom: '#f5b7cf', bloomC: '#fde68a',
  hull: '#7a4f27', hullD: '#4e2f14', hullL: '#a9713c'
};
const LAG_PARTS = ['tl', 't1', 't2', 'tr', 'l1', 'w1', 'w2', 'r1', 'l2', 'w3', 'w4', 'r2', 'bl', 'b1', 'b2', 'br'];
function lagHash(a, b) {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return v - Math.floor(v);
}
function lagWaterPath(ctx, x, y, s, u, dx, dy) {
  const L = dx === 0 ? u * 5 : 0, R = dx === 3 ? u * 5 : 0;
  const T = dy === 0 ? u * 5 : 0, B = dy === 3 ? u * 5 : 0;
  const rr = u * 3.4;
  const cTL = dx === 0 && dy === 0, cTR = dx === 3 && dy === 0;
  const cBL = dx === 0 && dy === 3, cBR = dx === 3 && dy === 3;
  const x0 = x + L, x1 = x + s - R, y0 = y + T, y1 = y + s - B;
  ctx.beginPath();
  ctx.moveTo(x0 + (cTL ? rr : 0), y0);
  ctx.lineTo(x1 - (cTR ? rr : 0), y0);
  if (cTR) ctx.quadraticCurveTo(x1, y0, x1, y0 + rr);
  ctx.lineTo(x1, y1 - (cBR ? rr : 0));
  if (cBR) ctx.quadraticCurveTo(x1, y1, x1 - rr, y1);
  ctx.lineTo(x0 + (cBL ? rr : 0), y1);
  if (cBL) ctx.quadraticCurveTo(x0, y1, x0, y1 - rr);
  ctx.lineTo(x0, y0 + (cTL ? rr : 0));
  if (cTL) ctx.quadraticCurveTo(x0, y0, x0 + rr, y0);
  ctx.closePath();
}
function lagReeds(ctx, bx, by, u, n, seed) {
  for (let i = 0; i < n; i++) {
    const h1 = lagHash(seed + i, 3), h2 = lagHash(seed + i, 7);
    const px = bx + (i - (n - 1) / 2) * u * 1.15 + (h1 - 0.5) * u * 0.5;
    const hh = u * (4.2 + h1 * 2.6);
    const lean = (h2 - 0.5) * u * 1.1;
    ctx.fillStyle = i % 2 ? LAG_PAL.reed : LAG_PAL.reedL;
    // hoja: dos tramos finos inclinados
    ctx.fillRect(Math.round(px), Math.round(by - hh * 0.55), Math.max(1, Math.round(u * 0.55)), Math.round(hh * 0.55));
    ctx.fillRect(Math.round(px + lean * 0.45), Math.round(by - hh), Math.max(1, Math.round(u * 0.55)), Math.round(hh * 0.55));
    if (i % 2 === 0) {
      // espiga de totora
      ctx.fillStyle = LAG_PAL.cattail;
      ctx.fillRect(Math.round(px + lean * 0.7), Math.round(by - hh - u * 0.9), Math.max(1, Math.round(u * 0.85)), Math.max(1, Math.round(u * 1.7)));
      ctx.fillStyle = LAG_PAL.reedD;
      ctx.fillRect(Math.round(px + lean * 0.7), Math.round(by - hh - u * 0.15), Math.max(1, Math.round(u * 0.85)), Math.max(1, Math.round(u * 0.4)));
    }
  }
}
function lagPebbles(ctx, bx, by, u, seed) {
  for (let i = 0; i < 3; i++) {
    const h1 = lagHash(seed + i, 11), h2 = lagHash(seed + i, 13);
    const px = bx + (h1 - 0.5) * u * 2.2, py = by + (h2 - 0.5) * u * 0.9;
    const w = u * (0.9 + h1 * 0.8), h = u * (0.6 + h2 * 0.4);
    ctx.fillStyle = i === 0 ? LAG_PAL.stoneL : i === 1 ? LAG_PAL.stone : LAG_PAL.stoneD;
    ctx.beginPath();
    ctx.ellipse(px, py, w, h, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
function lagLily(ctx, cx, cy, u, withBloom) {
  ctx.fillStyle = LAG_PAL.padD;
  ctx.beginPath(); ctx.ellipse(cx + u * 0.2, cy + u * 0.25, u * 1.45, u * 0.9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LAG_PAL.pad;
  ctx.beginPath(); ctx.ellipse(cx, cy, u * 1.4, u * 0.85, 0, 0.5, Math.PI * 2 - 0.1); ctx.fill();
  ctx.fillStyle = LAG_PAL.padL;
  ctx.beginPath(); ctx.ellipse(cx - u * 0.35, cy - u * 0.25, u * 0.6, u * 0.3, 0, 0, Math.PI * 2); ctx.fill();
  if (withBloom) {
    ctx.fillStyle = LAG_PAL.bloom;
    ctx.beginPath(); ctx.ellipse(cx + u * 0.15, cy - u * 0.35, u * 0.55, u * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = LAG_PAL.bloomC;
    ctx.fillRect(Math.round(cx + u * 0.05), Math.round(cy - u * 0.5), Math.max(1, Math.round(u * 0.45)), Math.max(1, Math.round(u * 0.35)));
  }
}
function lagDock(ctx, x, y, s, u) {
  // Muellecito de tablas que sale de la orilla sur hacia el agua (parte 'b2').
  const dx0 = x + u * 5.2, dy0 = y + u * 0.8, dw = u * 5.8, dh = u * 9.4;
  // sombra en el agua
  ctx.fillStyle = 'rgba(10,40,62,.35)';
  ctx.fillRect(Math.round(dx0 + u * 0.7), Math.round(dy0 + u * 0.9), Math.round(dw), Math.round(dh));
  // postes
  for (const px of [dx0 + u * 0.5, dx0 + dw - u * 0.9]) {
    ctx.fillStyle = LAG_PAL.woodDD;
    ctx.fillRect(Math.round(px - u * 0.25), Math.round(dy0 - u * 0.4), Math.round(u * 1.5), Math.round(u * 1.6));
    ctx.fillStyle = LAG_PAL.woodD;
    ctx.fillRect(Math.round(px), Math.round(dy0 - u * 0.2), Math.round(u * 0.9), Math.round(u * 1.2));
  }
  // tablas horizontales
  const planks = 6, ph = dh / planks;
  for (let i = 0; i < planks; i++) {
    const py = dy0 + i * ph;
    ctx.fillStyle = LAG_PAL.woodD;
    ctx.fillRect(Math.round(dx0 - u * 0.35), Math.round(py - u * 0.25), Math.round(dw + u * 0.7), Math.round(ph + u * 0.35));
    ctx.fillStyle = i % 2 ? LAG_PAL.wood : LAG_PAL.woodL;
    ctx.fillRect(Math.round(dx0), Math.round(py), Math.round(dw), Math.round(ph - u * 0.45));
    ctx.fillStyle = LAG_PAL.woodL;
    ctx.fillRect(Math.round(dx0 + u * 0.3), Math.round(py + u * 0.1), Math.round(dw - u * 0.6), Math.max(1, Math.round(u * 0.35)));
  }
  // cuerda enrollada en un poste
  ctx.fillStyle = '#d9c38c';
  ctx.beginPath(); ctx.ellipse(dx0 + dw - u * 0.15, dy0 + u * 0.5, u * 0.75, u * 0.5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#a98d55';
  ctx.beginPath(); ctx.ellipse(dx0 + dw - u * 0.15, dy0 + u * 0.5, u * 0.4, u * 0.25, 0, 0, Math.PI * 2); ctx.fill();
}
function lagBoat(ctx, x, y, s, u) {
  // Batenagua amarrada junto al muelle (parte 'b1'): casco de madera visto de arriba.
  const cx = x + u * 9.2, cy = y + u * 5.6;
  ctx.fillStyle = 'rgba(10,40,62,.30)';
  ctx.beginPath(); ctx.ellipse(cx + u * 0.35, cy + u * 0.45, u * 3.6, u * 2.0, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LAG_PAL.hullD;
  ctx.beginPath(); ctx.ellipse(cx, cy, u * 3.5, u * 1.9, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LAG_PAL.hull;
  ctx.beginPath(); ctx.ellipse(cx, cy - u * 0.15, u * 3.0, u * 1.5, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = LAG_PAL.hullL;
  ctx.beginPath(); ctx.ellipse(cx - u * 0.2, cy - u * 0.45, u * 2.3, u * 0.75, -0.25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d2a12';
  ctx.beginPath(); ctx.ellipse(cx, cy - u * 0.05, u * 2.1, u * 0.95, -0.25, 0, Math.PI * 2); ctx.fill();
  // banco
  ctx.fillStyle = LAG_PAL.woodL;
  ctx.fillRect(Math.round(cx - u * 1.7), Math.round(cy - u * 0.5), Math.round(u * 3.4), Math.max(1, Math.round(u * 0.7)));
  // remo
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(Math.round(cx + u * 0.4), Math.round(cy - u * 2.0), Math.max(1, Math.round(u * 0.5)), Math.round(u * 3.6));
  ctx.fillStyle = '#e2c98f';
  ctx.fillRect(Math.round(cx + u * 0.15), Math.round(cy - u * 2.7), Math.max(1, Math.round(u * 1.0)), Math.round(u * 1.2));
}
export function drawIslandLaguna(ctx, x, y, s, part = 'w4', nb = null) {
  const u = iaUnit(s);
  let idx = LAG_PARTS.indexOf(part);
  if (idx < 0) idx = LAG_PARTS.indexOf('w4');
  const dx = idx % 4, dy = Math.floor(idx / 4);
  const P = LAG_PAL;
  const isBorder = dx === 0 || dx === 3 || dy === 0 || dy === 3;
  ctx.save();
  // 1) Orilla de arena en las partes de borde (toda la parte; el agua la tapa adentro)
  if (isBorder) {
    ctx.fillStyle = P.sand;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(s), Math.ceil(s));
    // sombra de tierra en el borde exterior y luz en el labio interior
    if (dy === 0) {
      ctx.fillStyle = P.sandD; ctx.fillRect(Math.round(x), Math.round(y + u * 1.1), Math.ceil(s), Math.max(1, Math.round(u * 0.7)));
      ctx.fillStyle = P.sandL; ctx.fillRect(Math.round(x), Math.round(y + u * 2.2), Math.ceil(s), Math.max(1, Math.round(u * 0.55)));
      ctx.fillStyle = P.earth; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(s), Math.max(1, Math.round(u * 1.1)));
      ctx.fillStyle = P.earthD; ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(s), Math.max(1, Math.round(u * 0.45)));
    }
    if (dy === 3) {
      ctx.fillStyle = P.sandL; ctx.fillRect(Math.round(x), Math.round(y + s - u * 5), Math.ceil(s), Math.max(1, Math.round(u * 0.6)));
      ctx.fillStyle = P.sandD; ctx.fillRect(Math.round(x), Math.round(y + s - u * 1.7), Math.ceil(s), Math.max(1, Math.round(u * 0.6)));
      ctx.fillStyle = P.earth; ctx.fillRect(Math.round(x), Math.round(y + s - u * 1.1), Math.ceil(s), Math.max(1, Math.round(u * 1.1)));
      ctx.fillStyle = P.earthD; ctx.fillRect(Math.round(x), Math.round(y + s - u * 0.45), Math.ceil(s), Math.max(1, Math.round(u * 0.45)));
    }
    if (dx === 0) {
      ctx.fillStyle = P.sandD; ctx.fillRect(Math.round(x + u * 1.1), Math.round(y), Math.max(1, Math.round(u * 0.7)), Math.ceil(s));
      ctx.fillStyle = P.sandL; ctx.fillRect(Math.round(x + u * 2.2), Math.round(y), Math.max(1, Math.round(u * 0.55)), Math.ceil(s));
      ctx.fillStyle = P.earth; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(u * 1.1)), Math.ceil(s));
      ctx.fillStyle = P.earthD; ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(u * 0.45)), Math.ceil(s));
    }
    if (dx === 3) {
      ctx.fillStyle = P.sandL; ctx.fillRect(Math.round(x + s - u * 5), Math.round(y), Math.max(1, Math.round(u * 0.6)), Math.ceil(s));
      ctx.fillStyle = P.sandD; ctx.fillRect(Math.round(x + s - u * 1.7), Math.round(y), Math.max(1, Math.round(u * 0.6)), Math.ceil(s));
      ctx.fillStyle = P.earth; ctx.fillRect(Math.round(x + s - u * 1.1), Math.round(y), Math.max(1, Math.round(u * 1.1)), Math.ceil(s));
      ctx.fillStyle = P.earthD; ctx.fillRect(Math.round(x + s - u * 0.45), Math.round(y), Math.max(1, Math.round(u * 0.45)), Math.ceil(s));
    }
  }
  // 2) Agua
  lagWaterPath(ctx, x, y, s, u, dx, dy);
  ctx.fillStyle = P.mid;
  ctx.fill();
  ctx.save();
  lagWaterPath(ctx, x, y, s, u, dx, dy);
  ctx.clip();
  // fondo más profundo en el centro del estanque
  // Degradado radial desde el centro del estanque (la esquina que comparten w1..w4),
  // aplicado a todo el agua y recortado por la forma del agua: la profundidad queda
  // como un óvalo suave, sin bloques ni costuras entre tiles.
  {
    // centro del estanque (esquina compartida por w1..w4), relativo a este tile
    const cx = x + (2 - dx) * s, cy = y + (2 - dy) * s;
    const g = ctx.createRadialGradient(cx, cy, u * 1.2, cx, cy, s * 1.52);
    g.addColorStop(0, 'rgba(14,54,90,0.40)');
    g.addColorStop(0.5, 'rgba(18,62,100,0.20)');
    g.addColorStop(1, 'rgba(20,66,102,0)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.round(x), Math.round(y), Math.ceil(s), Math.ceil(s));
  }
  // orilla poco profunda (banda clara pegada a la arena). Solo en los lados que dan a la
  // orilla: así el agua de los tiles interiores queda continua, sin costuras de grilla.
  const band = u * 5.4;
  ctx.beginPath();
  if (dx === 0) ctx.rect(x, y, band, s);
  if (dx === 3) ctx.rect(x + s - band, y, band, s);
  if (dy === 0) ctx.rect(x, y, s, band);
  if (dy === 3) ctx.rect(x, y + s - band, s, band);
  if (isBorder) {
    ctx.save();
    ctx.clip();
    ctx.strokeStyle = P.shallow;
    ctx.lineWidth = Math.max(3, u * 8.4);
    lagWaterPath(ctx, x, y, s, u, dx, dy);
    ctx.stroke();
    ctx.strokeStyle = P.foam;
    ctx.lineWidth = Math.max(1, u * 0.9);
    lagWaterPath(ctx, x, y, s, u, dx, dy);
    ctx.stroke();
    ctx.restore();
  }
  // ondas y brillos
  for (let i = 0; i < 4; i++) {
    const h1 = lagHash(idx + 1, i * 3 + 1), h2 = lagHash(idx + 5, i * 5 + 2);
    const wx = x + (u * 1.6 + h1 * u * 11.5), wy = y + (u * 1.6 + h2 * u * 11.5);
    const ww = u * (1.8 + h1 * 1.8);
    ctx.fillStyle = i % 2 ? P.wave : P.waveD;
    ctx.fillRect(Math.round(wx), Math.round(wy), Math.round(ww), Math.max(1, Math.round(u * 0.5)));
    if (i % 2 === 0) {
      ctx.fillStyle = P.foam;
      ctx.fillRect(Math.round(wx + ww * 0.35), Math.round(wy - u * 0.45), Math.round(ww * 0.5), Math.max(1, Math.round(u * 0.35)));
    }
  }
  ctx.restore();
  // 3) Detalles de orilla (afuera del agua): guijarros y juncos
  if (isBorder) {
    if (dy === 0) {
      lagPebbles(ctx, x + s * 0.30, y + u * 3.4, u, idx * 7 + 1);
      lagPebbles(ctx, x + s * 0.72, y + u * 3.6, u, idx * 7 + 2);
      if (dx === 1 || dx === 2) lagReeds(ctx, x + s * (dx === 1 ? 0.72 : 0.26), y + u * 4.9, u, 4, idx * 11 + 3);
      if (dx === 0) lagReeds(ctx, x + u * 6.4, y + u * 6.0, u, 4, idx * 11 + 4);
      if (dx === 3) lagReeds(ctx, x + s - u * 6.0, y + u * 6.0, u, 4, idx * 11 + 5);
    }
    if (dy === 3) {
      lagPebbles(ctx, x + s * 0.26, y + s - u * 3.2, u, idx * 7 + 6);
      lagPebbles(ctx, x + s * 0.74, y + s - u * 3.4, u, idx * 7 + 7);
      if (dx === 0) lagReeds(ctx, x + u * 6.2, y + s - u * 4.2, u, 3, idx * 11 + 8);
      if (dx === 3) lagReeds(ctx, x + s - u * 6.0, y + s - u * 4.2, u, 3, idx * 11 + 9);
    }
    if (dx === 0 && dy === 1) { lagPebbles(ctx, x + u * 3.0, y + s * 0.35, u, idx * 7 + 10); lagReeds(ctx, x + u * 3.2, y + s * 0.86, u, 3, idx * 11 + 11); }
    if (dx === 0 && dy === 2) { lagReeds(ctx, x + u * 3.2, y + s * 0.30, u, 3, idx * 11 + 12); lagPebbles(ctx, x + u * 3.0, y + s * 0.74, u, idx * 7 + 13); }
    if (dx === 3 && dy === 1) { lagPebbles(ctx, x + s - u * 3.0, y + s * 0.40, u, idx * 7 + 14); lagReeds(ctx, x + s - u * 3.2, y + s * 0.88, u, 3, idx * 11 + 15); }
    if (dx === 3 && dy === 2) { lagReeds(ctx, x + s - u * 3.2, y + s * 0.32, u, 3, idx * 11 + 16); lagPebbles(ctx, x + s - u * 3.0, y + s * 0.72, u, idx * 7 + 17); }
  }
  // 4) Vida en el agua: nenúfares y el muellecito con su bote
  if (part === 'w1') {
    lagLily(ctx, x + u * 4.2, y + u * 5.0, u, true);
    lagLily(ctx, x + u * 10.6, y + u * 10.8, u, false);
  } else if (part === 'w2') {
    lagLily(ctx, x + u * 11.2, y + u * 4.2, u, false);
    lagLily(ctx, x + u * 4.6, y + u * 11.4, u, true);
  } else if (part === 'w3') {
    lagLily(ctx, x + u * 9.6, y + u * 11.0, u, false);
  } else if (part === 'w4') {
    lagLily(ctx, x + u * 3.4, y + u * 11.8, u, false);
  }
  if (part === 'b2') lagDock(ctx, x, y, s, u);
  if (part === 'b1') lagBoat(ctx, x, y, s, u);
  ctx.restore();
}
