/**
 * Base propia — dibujo pixel art del campamento (Fase 1): carpa, baúl y fogata.
 *
 * Mismo enfoque que la vegetación y los props del juego: coordenadas lógicas de
 * 16 unidades por tile (u = s/16), contorno oscuro, luz arriba-izquierda y sombra
 * abajo-derecha, paleta de madera/cobre/lona. Cada función dibuja dentro del tile
 * (x, y) con la base apoyada cerca del piso del tile, para que el orden por fila
 * del render (Y-sort) funcione solo.
 */

function uUnit(s) {
  return Math.max(1.5, s / 16);
}

/** Carpa A-frame con entrada oscura, mástiles cruzados, banderín y vientos. */
export function drawBaseTent(ctx, x, y, s, opts = {}) {
  const u = uUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.9;
  const H = s * 1.02;
  const HW = s * 0.42;
  const night = opts.night ? 1 : 0;

  ctx.save();
  // Sombra en el suelo
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, by + s * 0.03, HW * 1.08, s * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vientos y estacas (detrás del toldo)
  ctx.strokeStyle = '#6b5a3a';
  ctx.lineWidth = Math.max(1, u * 0.55);
  ctx.beginPath();
  ctx.moveTo(cx - HW * 0.92, by - H * 0.5);
  ctx.lineTo(cx - HW * 1.32, by + s * 0.06);
  ctx.moveTo(cx + HW * 0.92, by - H * 0.5);
  ctx.lineTo(cx + HW * 1.32, by + s * 0.06);
  ctx.stroke();
  ctx.fillStyle = '#3b2413';
  ctx.fillRect(Math.round(cx - HW * 1.38), Math.round(by + s * 0.03), Math.round(u * 0.9), Math.round(u * 1.6));
  ctx.fillRect(Math.round(cx + HW * 1.2), Math.round(by + s * 0.03), Math.round(u * 0.9), Math.round(u * 1.6));

  // Lona: franjas horizontales para un borde escalonado tipo pixel
  const rows = Math.max(14, Math.round(H / u));
  const rowH = Math.max(1, Math.ceil(H / rows));
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const halfW = HW * (0.05 + 0.95 * t);
    const yy = Math.round(by - H + t * H);
    // Contorno
    ctx.fillStyle = '#241a12';
    ctx.fillRect(Math.round(cx - halfW - u * 0.6), yy, Math.round(halfW * 2 + u * 1.2), rowH);
    // Lona iluminada (izquierda) y en sombra (derecha)
    ctx.fillStyle = night ? '#a99a74' : '#d8c79b';
    ctx.fillRect(Math.round(cx - halfW), yy, Math.round(halfW), rowH);
    ctx.fillStyle = night ? '#86795a' : '#b09a6d';
    ctx.fillRect(Math.round(cx), yy, Math.round(halfW), rowH);
  }

  // Costura central y refuerzo claro de la arista izquierda
  ctx.fillStyle = night ? '#7c6f52' : '#a48d61';
  ctx.fillRect(Math.round(cx - u * 0.35), Math.round(by - H + u * 2.2), Math.max(1, Math.round(u * 0.7)), Math.round(H - u * 2.4));
  ctx.fillStyle = night ? '#c2b48c' : '#ecdfb8';
  ctx.fillRect(Math.round(cx - HW * 0.34), Math.round(by - H * 0.62), Math.max(1, Math.round(u * 0.7)), Math.round(H * 0.56));

  // Entrada: triángulo oscuro con la lona enrollada a los costados
  const entH = H * 0.64;
  const eRows = Math.max(8, Math.round(entH / u));
  for (let i = 0; i < eRows; i++) {
    const t = i / (eRows - 1);
    const halfW = HW * 0.44 * t;
    const yy = Math.round(by - entH + t * entH);
    ctx.fillStyle = '#16100c';
    ctx.fillRect(Math.round(cx - halfW), yy, Math.max(1, Math.round(halfW * 2)), rowH);
    // Rollo de lona a cada lado de la boca
    ctx.fillStyle = night ? '#8a7c5c' : '#bfa97a';
    ctx.fillRect(Math.round(cx - halfW - u * 0.75), yy, Math.round(u * 0.75), rowH);
    ctx.fillStyle = night ? '#6f6449' : '#9c8759';
    ctx.fillRect(Math.round(cx + halfW), yy, Math.round(u * 0.75), rowH);
  }
  // Interior: apenas un rescoldo cálido si es de noche
  if (night) {
    ctx.fillStyle = 'rgba(251,146,60,0.35)';
    ctx.fillRect(Math.round(cx - u * 1.6), Math.round(by - u * 2.2), Math.round(u * 3.2), Math.round(u * 2.2));
  }
  // Falda de lona recogida a un lado de la entrada
  ctx.fillStyle = night ? '#9a8c68' : '#cdb886';
  ctx.beginPath();
  ctx.moveTo(cx + u * 0.4, by - entH * 0.55);
  ctx.lineTo(cx + HW * 0.5, by - entH * 0.3);
  ctx.lineTo(cx + HW * 0.5, by - u * 0.2);
  ctx.lineTo(cx + u * 0.4, by - u * 0.2);
  ctx.closePath();
  ctx.fill();

  // Mástiles cruzados en la punta
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = Math.max(1, u * 1.25);
  ctx.beginPath();
  ctx.moveTo(cx - u * 1.9, by - H * 0.9);
  ctx.lineTo(cx + u * 0.7, by - H * 1.2);
  ctx.moveTo(cx + u * 1.9, by - H * 0.9);
  ctx.lineTo(cx - u * 0.7, by - H * 1.2);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = Math.max(1, u * 0.6);
  ctx.beginPath();
  ctx.moveTo(cx - u * 1.8, by - H * 0.92);
  ctx.lineTo(cx + u * 0.6, by - H * 1.19);
  ctx.moveTo(cx + u * 1.8, by - H * 0.92);
  ctx.lineTo(cx - u * 0.6, by - H * 1.19);
  ctx.stroke();

  // Banderín naranja en la punta
  const tipY = Math.round(by - H * 1.12);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(Math.round(cx + u * 0.3), tipY - Math.round(u * 0.6), Math.round(u * 3.2), Math.round(u * 2.4));
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(Math.round(cx + u * 0.6), tipY - Math.round(u * 0.1), Math.round(u * 2.6), Math.round(u * 1.4));
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(Math.round(cx + u * 0.6), tipY + Math.round(u * 0.2), Math.round(u * 1.4), Math.round(u * 0.5));

  ctx.restore();
}

/** Baúl de madera con flejes de hierro y cerradura dorada. */
export function drawBaseChest(ctx, x, y, s, opts = {}) {
  const u = uUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.86;
  const w = u * 10.5;
  const bodyH = u * 4.6;
  const lidH = u * 3.1;
  const night = opts.night ? 1 : 0;
  const left = Math.round(cx - w / 2);
  const top = Math.round(by - bodyH);

  ctx.save();
  // Sombra
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, by + u * 0.5, w * 0.62, u * 1.7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Contorno general
  ctx.fillStyle = '#241a12';
  ctx.fillRect(left - u, top - lidH - u, Math.round(w + u * 2), Math.round(bodyH + lidH + u * 2));

  // Cuerpo
  ctx.fillStyle = night ? '#5f3a18' : '#7c4a1e';
  ctx.fillRect(left, top, Math.round(w), Math.round(bodyH));
  ctx.fillStyle = night ? '#7a4c21' : '#9a5f2a';
  ctx.fillRect(left, top, Math.round(w), Math.max(1, Math.round(u * 0.9)));
  ctx.fillStyle = night ? '#48290f' : '#5a3416';
  ctx.fillRect(left, Math.round(by - u * 1.1), Math.round(w), Math.max(1, Math.round(u * 1.1)));

  // Tapa (arqueada arriba)
  const lidTop = top - lidH;
  ctx.fillStyle = night ? '#7d4f22' : '#a3632b';
  ctx.fillRect(left, lidTop, Math.round(w), Math.round(lidH));
  ctx.fillStyle = night ? '#96612c' : '#c07a3e';
  ctx.fillRect(left + Math.round(u * 0.8), lidTop + Math.round(u * 0.3), Math.round(w - u * 1.6), Math.max(1, Math.round(u * 0.9)));
  ctx.fillStyle = '#241a12';
  ctx.fillRect(left, top - Math.max(1, Math.round(u * 0.35)), Math.round(w), Math.max(1, Math.round(u * 0.7)));

  // Flejes de hierro
  const bandW = Math.max(1, Math.round(u * 1.15));
  for (const fx of [0.14, 0.76]) {
    const bx = Math.round(left + w * fx);
    ctx.fillStyle = night ? '#64748b' : '#94a3b8';
    ctx.fillRect(bx, lidTop, bandW, Math.round(lidH + bodyH));
    ctx.fillStyle = '#475569';
    ctx.fillRect(bx, lidTop, Math.max(1, Math.round(bandW * 0.4)), Math.round(lidH + bodyH));
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(bx + bandW - Math.max(1, Math.round(u * 0.35)), lidTop + Math.round(u * 0.4), Math.max(1, Math.round(u * 0.35)), Math.max(1, Math.round(u * 0.5)));
  }

  // Cerradura dorada
  const lockW = Math.round(u * 2.4), lockH = Math.round(u * 2.4);
  const lockX = Math.round(cx - lockW / 2), lockY = Math.round(top - u * 0.9);
  ctx.fillStyle = '#241a12';
  ctx.fillRect(lockX - u * 0.4, lockY - u * 0.4, lockW + Math.round(u * 0.8), lockH + Math.round(u * 0.8));
  ctx.fillStyle = night ? '#ca8a04' : '#facc15';
  ctx.fillRect(lockX, lockY, lockW, lockH);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(lockX, lockY, lockW, Math.max(1, Math.round(u * 0.6)));
  ctx.fillStyle = '#3b2413';
  ctx.fillRect(Math.round(cx - u * 0.35), Math.round(lockY + u * 0.8), Math.max(1, Math.round(u * 0.7)), Math.round(u * 1.1));

  // Esquinas reforzadas
  ctx.fillStyle = '#475569';
  ctx.fillRect(left, top, Math.round(u * 0.7), Math.round(u * 0.7));
  ctx.fillRect(Math.round(left + w - u * 0.7), top, Math.round(u * 0.7), Math.round(u * 0.7));
  ctx.fillRect(left, Math.round(by - u * 0.7), Math.round(u * 0.7), Math.round(u * 0.7));
  ctx.fillRect(Math.round(left + w - u * 0.7), Math.round(by - u * 0.7), Math.round(u * 0.7), Math.round(u * 0.7));

  ctx.restore();
}

/** Fogata: anillo de piedras, leños cruzados y llama animada (3 fotogramas). */
export function drawBaseFire(ctx, x, y, s, frame = 0, opts = {}) {
  const u = uUnit(s);
  const cx = x + s * 0.5;
  const by = y + s * 0.74;
  const f = ((frame % 3) + 3) % 3;
  const night = opts.night ? 1 : 0;

  ctx.save();
  // Resplandor cálido
  const glow = ctx.createRadialGradient(cx, by - u * 1.5, u * 0.5, cx, by - u * 1.5, s * 0.62);
  glow.addColorStop(0, night ? 'rgba(251,146,60,0.42)' : 'rgba(251,146,60,0.22)');
  glow.addColorStop(1, 'rgba(251,146,60,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(cx - s * 0.62, by - u * 1.5 - s * 0.62, s * 1.24, s * 1.24);

  // Sombra del anillo
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, by + u * 1.1, u * 6.4, u * 2.6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Anillo de piedras (7 piedritas alrededor, con contorno)
  const stones = [
    [-5.4, 0.9, 2.4, 1.7], [-3.2, 2.0, 2.6, 1.8], [0.2, 2.3, 2.6, 1.8], [3.4, 1.9, 2.6, 1.8],
    [5.6, 0.6, 2.2, 1.6], [-4.2, -0.9, 2.1, 1.5], [4.3, -1.1, 2.1, 1.5]
  ];
  for (let i = 0; i < stones.length; i++) {
    const [ox, oy, sw, sh] = stones[i];
    const sx = Math.round(cx + ox * u - (sw * u) / 2);
    const sy = Math.round(by + oy * u - (sh * u) / 2);
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(sx - u * 0.4, sy - u * 0.4, Math.round(sw * u + u * 0.8), Math.round(sh * u + u * 0.8));
    ctx.fillStyle = i % 2 === 0 ? '#94a3b8' : '#7d8a9c';
    ctx.fillRect(sx, sy, Math.round(sw * u), Math.round(sh * u));
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(sx, sy, Math.round(sw * u * 0.55), Math.max(1, Math.round(sh * u * 0.4)));
    ctx.fillStyle = '#475569';
    ctx.fillRect(sx, Math.round(sy + sh * u * 0.62), Math.round(sw * u), Math.max(1, Math.round(sh * u * 0.38)));
  }

  // Leños cruzados
  ctx.strokeStyle = '#241a12';
  ctx.lineWidth = Math.max(2, u * 2.1);
  ctx.beginPath();
  ctx.moveTo(cx - u * 3.4, by + u * 0.7);
  ctx.lineTo(cx + u * 3.2, by - u * 0.7);
  ctx.moveTo(cx + u * 3.4, by + u * 0.7);
  ctx.lineTo(cx - u * 3.2, by - u * 0.7);
  ctx.stroke();
  ctx.strokeStyle = '#7c4a1e';
  ctx.lineWidth = Math.max(1, u * 1.2);
  ctx.beginPath();
  ctx.moveTo(cx - u * 3.3, by + u * 0.6);
  ctx.lineTo(cx + u * 3.1, by - u * 0.8);
  ctx.moveTo(cx + u * 3.3, by + u * 0.6);
  ctx.lineTo(cx - u * 3.1, by - u * 0.8);
  ctx.stroke();
  ctx.fillStyle = '#c07a3e';
  ctx.fillRect(Math.round(cx - u * 3.8), Math.round(by + u * 0.1), Math.round(u * 0.9), Math.round(u * 0.9));
  ctx.fillRect(Math.round(cx + u * 2.9), Math.round(by + u * 0.1), Math.round(u * 0.9), Math.round(u * 0.9));

  // Llama: tres lenguas que cambian por fotograma
  const sway = [0, 0.7, -0.7][f];
  const tall = [6.6, 5.6, 6.1][f];
  const flame = (h, w, dx, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx + (dx + sway * 0.5) * u, by - (h + 0.6) * u);
    ctx.lineTo(cx + (dx + w) * u, by + 0.4 * u);
    ctx.lineTo(cx + (dx - w) * u, by + 0.4 * u);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(Math.round(cx + (dx - w) * u), Math.round(by - 0.2 * u), Math.round(w * 2 * u), Math.round(u * 0.9));
  };
  flame(tall * 0.72, 1.5, -1.9, '#c2410c');
  flame(tall * 0.62, 1.4, 2.0, '#c2410c');
  flame(tall, 2.6, 0, '#ea580c');
  flame(tall * 0.82, 1.9, 0.25 * sway, '#f97316');
  flame(tall * 0.58, 1.25, 0.35 * sway, '#fbbf24');
  flame(tall * 0.34, 0.7, 0.45 * sway, '#fef08a');

  // Brasas que suben (según fotograma)
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(Math.round(cx - u * 1.6 + sway * u * 2.2), Math.round(by - u * (tall + 2.2 + f * 0.4)), Math.max(1, Math.round(u * 0.6)), Math.max(1, Math.round(u * 0.6)));
  ctx.fillStyle = '#fdba74';
  ctx.fillRect(Math.round(cx + u * 1.2 - sway * u * 1.6), Math.round(by - u * (tall + 1.2 + (2 - f) * 0.5)), Math.max(1, Math.round(u * 0.5)), Math.max(1, Math.round(u * 0.5)));

  ctx.restore();
}
