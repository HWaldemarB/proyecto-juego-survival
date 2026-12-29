// trophyArt.js — pixel art de la pared de trofeos de la isla (grilla lógica 32×32 por trofeo).
// Sin imports: lo usan main.js (modal de la pared) y spriteArt.js (trofeos colgados en el mundo).

const T_OUT = '#1a1410';
const T_HORN = '#e7e0c8';
const T_HORN_D = '#b9ae8c';
const T_BONE = '#f4eeda';

function tRect(ctx, u, x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)));
}

// Caja con contorno oscuro (estilo del juego).
function tBox(ctx, u, x, y, w, h, fill, out = T_OUT) {
  ctx.fillStyle = out;
  ctx.fillRect(Math.round((x - 0.5) * u), Math.round((y - 0.5) * u), Math.max(1, Math.round((w + 1) * u)), Math.max(1, Math.round((h + 1) * u)));
  ctx.fillStyle = fill;
  ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)));
}

// Silueta compuesta por filas [x,y,w,h]: primero el contorno de toda la unión, después los rellenos.
function tShape(ctx, u, rows, fill, out = T_OUT) {
  ctx.fillStyle = out;
  for (const [x, y, w, h] of rows) {
    ctx.fillRect(Math.round((x - 0.5) * u), Math.round((y - 0.5) * u), Math.max(1, Math.round((w + 1) * u)), Math.max(1, Math.round((h + 1) * u)));
  }
  ctx.fillStyle = fill;
  for (const [x, y, w, h] of rows) {
    ctx.fillRect(Math.round(x * u), Math.round(y * u), Math.max(1, Math.round(w * u)), Math.max(1, Math.round(h * u)));
  }
}

// ---------- Pared de madera de la casa (lógica 160×80) ----------
export function drawTrophyWallBackdrop(ctx, w, h) {
  const ux = w / 160, uy = h / 80;
  const r = (x, y, ww, hh, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(Math.round(x * ux), Math.round(y * uy), Math.max(1, Math.round(ww * ux)), Math.max(1, Math.round(hh * uy)));
  };
  // Tablones verticales con tonos variados
  const tones = ['#5a3a20', '#63411f', '#553619', '#5e3d22', '#4f3319'];
  for (let i = 0; i < 10; i++) {
    const x = i * 16;
    r(x, 0, 16, 80, tones[i % tones.length]);
    r(x + 1.2, 0, 0.9, 80, 'rgba(255,214,150,0.09)');
    r(x + 14.6, 0, 0.8, 80, 'rgba(0,0,0,0.22)');
    r(x + 15.4, 0, 1.2, 80, '#2a1a0c');
    // veta de la madera (determinista)
    for (let k = 0; k < 4; k++) {
      const yy = 9 + ((i * 37 + k * 23) % 56);
      const xx = 2.5 + ((i * 13 + k * 7) % 8);
      const len = 3 + ((i * 5 + k * 3) % 5);
      r(x + xx, yy, Math.min(len, 13 - xx), 0.9, k % 2 ? 'rgba(0,0,0,0.18)' : 'rgba(255,210,150,0.08)');
    }
    // nudo ocasional
    if (i % 3 === 1) {
      r(x + 7, 24 + ((i * 11) % 30), 3.2, 2.2, 'rgba(0,0,0,0.22)');
      r(x + 7.8, 24.6 + ((i * 11) % 30), 1.8, 1, 'rgba(0,0,0,0.25)');
    }
  }
  // Luz cálida desde arriba al centro
  const g = ctx.createRadialGradient(w * 0.5, h * 0.05, h * 0.05, w * 0.5, h * 0.1, w * 0.75);
  g.addColorStop(0, 'rgba(255,196,110,0.20)');
  g.addColorStop(0.55, 'rgba(255,170,80,0.06)');
  g.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  // Viga superior con clavos de hierro
  r(0, 0, 160, 6, '#3a2412');
  r(0, 0, 160, 1.2, '#6b4423');
  r(0, 4.6, 160, 1.4, '#24150a');
  r(0, 6, 160, 1.4, 'rgba(0,0,0,0.35)');
  for (const sx of [5, 78, 153]) {
    r(sx, 1.8, 2.4, 2.4, '#8b959d');
    r(sx + 0.4, 2.1, 1, 1, '#c2c9bd');
  }
  // Zócalo inferior
  r(0, 72.6, 160, 1.4, 'rgba(0,0,0,0.30)');
  r(0, 74, 160, 6, '#33200f');
  r(0, 74, 160, 1.1, '#6b4423');
  r(0, 79, 160, 1, '#1c1008');
}

// ---------- Gancho vacío (grilla 32×32) ----------
export function drawTrophyHook(ctx, x, y, size) {
  const u = size / 32;
  ctx.save();
  ctx.translate(x, y);
  // sombra suave sobre la madera
  tRect(ctx, u, 11, 14.2, 10, 1.6, 'rgba(0,0,0,0.22)');
  tBox(ctx, u, 13.4, 6.6, 5.2, 1.8, '#5a636b');
  tBox(ctx, u, 15.2, 5.8, 1.6, 1.8, '#9aa39a');
  tBox(ctx, u, 15.2, 8.2, 1.6, 4.4, '#6b7684');
  tBox(ctx, u, 13, 11.8, 3.8, 1.6, '#6b7684');
  tBox(ctx, u, 12.8, 9.4, 1.6, 2.6, '#8b959d');
  tRect(ctx, u, 13.1, 9.5, 1, 1.1, '#c2c9bd');
  tRect(ctx, u, 15.4, 8.4, 0.6, 3.6, 'rgba(255,255,255,0.25)');
  ctx.restore();
}

// ---------- Trofeos ----------
function drawReliquia(ctx, u) {
  // Cuernos
  tBox(ctx, u, 9.5, 6.5, 3.5, 3, T_HORN);
  tBox(ctx, u, 7, 5, 3.2, 3, T_HORN);
  tBox(ctx, u, 5, 3.5, 2.6, 3, T_HORN);
  tBox(ctx, u, 3.5, 2.5, 1.8, 2.2, T_BONE);
  tBox(ctx, u, 19, 6.5, 3.5, 3, T_HORN);
  tBox(ctx, u, 21.8, 5, 3.2, 3, T_HORN);
  tBox(ctx, u, 24.4, 3.5, 2.6, 3, T_HORN);
  tBox(ctx, u, 26.7, 2.5, 1.8, 2.2, T_BONE);
  tRect(ctx, u, 10.4, 8.4, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 19, 8.4, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 6.2, 6.6, 2.4, 0.9, T_HORN_D);
  tRect(ctx, u, 23.4, 6.6, 2.4, 0.9, T_HORN_D);
  // Orejas
  tBox(ctx, u, 7.4, 8.6, 3.2, 2.2, '#6b746e');
  tBox(ctx, u, 21.4, 8.6, 3.2, 2.2, '#6b746e');
  // Cabeza de toro de piedra
  tBox(ctx, u, 10, 5.5, 12, 9.5, '#78817a');
  tRect(ctx, u, 11, 6.1, 10, 1.2, '#9aa39a');
  tRect(ctx, u, 10.5, 6.8, 1.5, 7, '#8e9791');
  tRect(ctx, u, 20, 7.2, 1.5, 7.3, '#5d6660');
  tRect(ctx, u, 12.2, 8.8, 2.8, 2.2, '#12161a');
  tRect(ctx, u, 17, 8.8, 2.8, 2.2, '#12161a');
  tRect(ctx, u, 13, 9.4, 1.1, 1.1, '#fbbf24');
  tRect(ctx, u, 17.8, 9.4, 1.1, 1.1, '#fbbf24');
  tBox(ctx, u, 12.2, 11.8, 7.6, 4, '#9aa39a');
  tRect(ctx, u, 13.8, 13.4, 1.3, 1.4, '#2a2f33');
  tRect(ctx, u, 17, 13.4, 1.3, 1.4, '#2a2f33');
  tRect(ctx, u, 13, 15.2, 6, 0.7, '#2a2f33');
  // Cuerpo
  tBox(ctx, u, 9, 15, 14, 11, '#6f7873');
  tRect(ctx, u, 9.6, 15.6, 2, 9.6, '#8a938c');
  tRect(ctx, u, 20.6, 16, 1.8, 9.4, '#545d58');
  tRect(ctx, u, 11.4, 17, 0.7, 6, '#4f5853');
  tRect(ctx, u, 19.8, 17, 0.7, 6, '#4f5853');
  tRect(ctx, u, 16.4, 16, 0.6, 3, '#3a413d');
  tRect(ctx, u, 15.6, 19, 0.6, 2, '#3a413d');
  // Gema en el pecho
  tBox(ctx, u, 14.4, 18, 3.2, 3.2, '#f59e0b', '#5a4310');
  tRect(ctx, u, 14.9, 18.5, 1, 1, '#fde68a');
  // Base
  tBox(ctx, u, 6, 25.5, 20, 4.2, '#5d6660');
  tRect(ctx, u, 6.6, 26.1, 18.8, 1.1, '#7c857f');
  tRect(ctx, u, 6.6, 28.4, 18.8, 0.8, '#434b47');
  // Musgo
  tBox(ctx, u, 6.6, 24, 4.2, 2.6, '#4d6b3a', '#26361b');
  tRect(ctx, u, 7.4, 24.5, 1.2, 0.9, '#7d9a52');
  tBox(ctx, u, 9.8, 29, 3.4, 1.4, '#4d6b3a', '#26361b');
  tRect(ctx, u, 10.5, 29.3, 1, 0.6, '#7d9a52');
  tBox(ctx, u, 22.2, 24.6, 2.8, 1.8, '#4d6b3a', '#26361b');
}

function drawCabezaDragon(ctx, u) {
  // Placa de madera
  tShape(ctx, u, [[5, 4, 22, 5], [5, 9, 22, 7], [6.5, 16, 19, 5], [8.5, 21, 15, 5], [11, 26, 10, 3]], '#6b4423');
  tRect(ctx, u, 6, 4.8, 20, 2.2, '#8a5a31');
  tRect(ctx, u, 6, 8.2, 20, 1, '#4a2d16');
  tRect(ctx, u, 11, 9, 0.6, 7, '#4a2d16');
  tRect(ctx, u, 16, 9, 0.6, 7, '#4a2d16');
  tRect(ctx, u, 21, 9, 0.6, 7, '#4a2d16');
  tRect(ctx, u, 7, 16.4, 18, 0.8, '#4a2d16');
  tRect(ctx, u, 9, 21.4, 14, 0.8, '#4a2d16');
  tRect(ctx, u, 7.2, 5.4, 1.4, 1.4, '#d4a72c');
  tRect(ctx, u, 23.4, 5.4, 1.4, 1.4, '#d4a72c');
  tRect(ctx, u, 9.4, 22.6, 1.2, 1.2, '#d4a72c');
  tRect(ctx, u, 21.4, 22.6, 1.2, 1.2, '#d4a72c');
  // Cuello
  tBox(ctx, u, 11, 22, 10, 5.2, '#3f1d12');
  tRect(ctx, u, 12, 22.6, 3, 1, '#5a2c16');
  tRect(ctx, u, 18, 23, 2, 1, '#2e140c');
  // Cuernos
  tBox(ctx, u, 8, 4.5, 3.2, 2.6, T_HORN);
  tBox(ctx, u, 9.6, 6.5, 2.8, 3, T_HORN);
  tBox(ctx, u, 11, 8.5, 2.4, 2.2, T_HORN);
  tBox(ctx, u, 20.8, 4.5, 3.2, 2.6, T_HORN);
  tBox(ctx, u, 19.6, 6.5, 2.8, 3, T_HORN);
  tBox(ctx, u, 18.6, 8.5, 2.4, 2.2, T_HORN);
  tRect(ctx, u, 9, 6.2, 2.2, 0.8, T_HORN_D);
  tRect(ctx, u, 20.8, 6.2, 2.2, 0.8, T_HORN_D);
  // Cresta de espinas en las mejillas
  tBox(ctx, u, 8.2, 13.2, 2.8, 1.4, '#9a3412');
  tBox(ctx, u, 21, 13.2, 2.8, 1.4, '#9a3412');
  // Cabeza
  tBox(ctx, u, 10.5, 9.5, 11, 7.5, '#7c2d12');
  tRect(ctx, u, 11, 10, 9.5, 1.4, '#a8431c');
  tRect(ctx, u, 20, 10.6, 1.4, 5.8, '#5a200e');
  tRect(ctx, u, 13.4, 10.4, 1, 0.8, '#c2410c');
  tRect(ctx, u, 16.4, 10.4, 1, 0.8, '#c2410c');
  // Cejas en V (mirada de dragón)
  tRect(ctx, u, 10.9, 11.7, 1.9, 0.7, '#3f1d12');
  tRect(ctx, u, 12.5, 12.2, 2.2, 0.7, '#3f1d12');
  tRect(ctx, u, 19.2, 11.7, 1.9, 0.7, '#3f1d12');
  tRect(ctx, u, 17.3, 12.2, 2.2, 0.7, '#3f1d12');
  tRect(ctx, u, 11.6, 12.9, 3.1, 1.6, '#fde68a');
  tRect(ctx, u, 13.3, 13, 0.9, 1.5, '#1a1410');
  tRect(ctx, u, 17.3, 12.9, 3.1, 1.6, '#fde68a');
  tRect(ctx, u, 17.8, 13, 0.9, 1.5, '#1a1410');
  // Hocico
  tBox(ctx, u, 12, 15, 8, 4, '#9a3412');
  tRect(ctx, u, 12.6, 15.5, 6.8, 1, '#c2410c');
  tRect(ctx, u, 13.6, 16.4, 1.3, 1.1, '#1a1410');
  tRect(ctx, u, 17.2, 16.4, 1.3, 1.1, '#1a1410');
  // Boca y colmillos
  tRect(ctx, u, 12.5, 18.6, 7, 0.9, '#1a1410');
  tRect(ctx, u, 13.4, 18.4, 1.1, 1.6, T_BONE);
  tRect(ctx, u, 15.4, 18.4, 1.1, 1.8, T_BONE);
  tRect(ctx, u, 17.6, 18.4, 1.1, 1.6, T_BONE);
  // Mandíbula
  tBox(ctx, u, 12.5, 19.6, 7, 2.6, '#5a200e');
  tRect(ctx, u, 13, 19.9, 6, 0.8, '#b45309');
  // Brasas
  tRect(ctx, u, 11.2, 17.2, 0.8, 0.8, '#fb923c');
  tRect(ctx, u, 20.4, 17.2, 0.8, 0.8, '#fb923c');
}

function drawCuernosRey(ctx, u) {
  // Placa
  tShape(ctx, u, [[7.5, 8, 17, 6], [7.5, 14, 17, 6], [9, 20, 14, 4], [11.5, 24, 9, 3]], '#4a2d16');
  tRect(ctx, u, 8.5, 8.8, 15, 1.4, '#6b4423');
  tRect(ctx, u, 8.5, 14, 15, 0.8, '#33200f');
  tRect(ctx, u, 9.6, 9.6, 1.3, 1.3, '#d4a72c');
  tRect(ctx, u, 21.2, 9.6, 1.3, 1.3, '#d4a72c');
  tRect(ctx, u, 11, 23.6, 1.2, 1.2, '#d4a72c');
  tRect(ctx, u, 19.8, 23.6, 1.2, 1.2, '#d4a72c');
  // Cuerno izquierdo
  tBox(ctx, u, 12.5, 19.5, 4, 4, T_HORN);
  tBox(ctx, u, 10.5, 16.5, 4, 3.8, T_HORN);
  tBox(ctx, u, 8.5, 13.5, 3.8, 3.6, T_HORN);
  tBox(ctx, u, 6.8, 10.8, 3.2, 3.2, T_HORN);
  tBox(ctx, u, 5.4, 8.2, 2.6, 3, T_HORN);
  tBox(ctx, u, 4.2, 6, 2, 2.8, T_BONE);
  tRect(ctx, u, 13.2, 22.2, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 11.2, 19.2, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 9.2, 16.2, 2.4, 1, T_HORN_D);
  tRect(ctx, u, 7.6, 13.2, 2, 1, T_HORN_D);
  tRect(ctx, u, 6.2, 10.4, 1.6, 0.9, T_HORN_D);
  // Cuerno derecho
  tBox(ctx, u, 15.5, 19.5, 4, 4, T_HORN);
  tBox(ctx, u, 17.5, 16.5, 4, 3.8, T_HORN);
  tBox(ctx, u, 19.7, 13.5, 3.8, 3.6, T_HORN);
  tBox(ctx, u, 22, 10.8, 3.2, 3.2, T_HORN);
  tBox(ctx, u, 24, 8.2, 2.6, 3, T_HORN);
  tBox(ctx, u, 25.8, 6, 2, 2.8, T_BONE);
  tRect(ctx, u, 16.2, 22.2, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 18.2, 19.2, 2.6, 1, T_HORN_D);
  tRect(ctx, u, 20.4, 16.2, 2.4, 1, T_HORN_D);
  tRect(ctx, u, 22.4, 13.2, 2, 1, T_HORN_D);
  tRect(ctx, u, 24.2, 10.4, 1.6, 0.9, T_HORN_D);
  // Arandelas de oro en la base
  tBox(ctx, u, 12.2, 19.2, 4.6, 1.3, '#eab308', '#6b4d0c');
  tBox(ctx, u, 15.2, 19.2, 4.6, 1.3, '#eab308', '#6b4d0c');
  // Corona
  tBox(ctx, u, 12.5, 15.5, 7, 4, '#eab308', '#5a4310');
  tRect(ctx, u, 13, 16, 6, 1, '#fde047');
  tRect(ctx, u, 12.9, 18.6, 6.2, 0.8, '#b8860b');
  tBox(ctx, u, 12.5, 12.8, 1.8, 2.9, '#eab308', '#5a4310');
  tBox(ctx, u, 15.1, 11.6, 1.8, 4.1, '#eab308', '#5a4310');
  tBox(ctx, u, 17.7, 12.8, 1.8, 2.9, '#eab308', '#5a4310');
  tRect(ctx, u, 15.4, 12, 1.2, 1.2, '#fde047');
  tRect(ctx, u, 15.6, 17, 1.2, 1.4, '#ef4444');
  tRect(ctx, u, 13.6, 17.4, 0.9, 1, '#34d399');
  tRect(ctx, u, 17.9, 17.4, 0.9, 1, '#34d399');
  // Cinta roja
  tBox(ctx, u, 12, 19.9, 8, 1.3, '#b91c1c', '#4a0f0f');
  tBox(ctx, u, 13.4, 21.1, 1.5, 2.4, '#991b1b', '#4a0f0f');
  tBox(ctx, u, 17.1, 21.1, 1.5, 2.4, '#991b1b', '#4a0f0f');
}

function drawEstandarte(ctx, u) {
  // Asta
  tBox(ctx, u, 15.2, 3.5, 1.8, 26, '#5b3d24');
  tRect(ctx, u, 15.4, 4.2, 0.6, 24.6, '#8a5a31');
  // Punta de lanza
  tBox(ctx, u, 14.6, 1.6, 3, 2.2, '#8b959d');
  tRect(ctx, u, 15.6, 0.8, 1, 1.1, '#c2c9bd');
  // Travesaño con remates
  tBox(ctx, u, 3.5, 5.6, 25, 1.8, '#4a2d16');
  tRect(ctx, u, 4, 5.9, 24, 0.6, '#7a5028');
  tBox(ctx, u, 3, 5.2, 2, 2.6, '#8b959d');
  tBox(ctx, u, 27, 5.2, 2, 2.6, '#8b959d');
  tRect(ctx, u, 3.3, 5.5, 0.8, 0.8, '#c2c9bd');
  tRect(ctx, u, 27.3, 5.5, 0.8, 0.8, '#c2c9bd');
  // Tela con jirones
  tShape(ctx, u, [[6.5, 7.4, 19, 15], [6.5, 22.4, 3.6, 3], [11, 22.4, 3, 2.2], [14.8, 22.4, 2.6, 3.4], [18.2, 22.4, 3, 2], [21.6, 22.4, 3.9, 2.8]], '#7f1d1d');
  tRect(ctx, u, 7, 7.8, 18, 1.2, '#b91c1c');
  tRect(ctx, u, 22.4, 8.4, 1.6, 13.6, '#5a1414');
  tRect(ctx, u, 6.9, 8.4, 0.8, 13.6, '#a52a2a');
  tRect(ctx, u, 10, 9, 0.6, 13, '#5a1414');
  tRect(ctx, u, 21, 9, 0.6, 13, '#5a1414');
  // Emblema: calavera orca
  tBox(ctx, u, 12.8, 11, 6.4, 5.2, '#e8e2cf', '#3a2a1a');
  tRect(ctx, u, 13, 11.4, 6, 0.8, '#c9bd9a');
  tBox(ctx, u, 13.8, 15.8, 4.4, 2, '#d8c9a2', '#3a2a1a');
  tRect(ctx, u, 13.8, 12.6, 1.5, 1.7, '#1a1410');
  tRect(ctx, u, 16.9, 12.6, 1.5, 1.7, '#1a1410');
  tRect(ctx, u, 15.4, 14.2, 1, 0.9, '#1a1410');
  tRect(ctx, u, 13.6, 17, 1, 1.8, '#f5f5f4');
  tRect(ctx, u, 17.4, 17, 1, 1.8, '#f5f5f4');
}

export const TROPHY_DRAWERS = {
  reliquia_minotauro: drawReliquia,
  cabeza_dragon: drawCabezaDragon,
  cuernos_rey_minotauro: drawCuernosRey,
  estandarte_grommash: drawEstandarte,
};

// Dibuja un trofeo en la caja (x, y, size) con grilla lógica 32×32.
export function drawTrophySprite(ctx, id, x, y, size) {
  const draw = TROPHY_DRAWERS[id];
  if (!draw) return;
  const u = size / 32;
  ctx.save();
  ctx.translate(x, y);
  draw(ctx, u);
  ctx.restore();
}

// Sombra suave debajo de un trofeo colgado (para el modal).
export function drawTrophyShadow(ctx, x, y, size) {
  ctx.save();
  const cx = x + size * 0.5, cy = y + size * 0.92;
  const g = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, size * 0.42);
  g.addColorStop(0, 'rgba(0,0,0,0.34)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, size * 0.42, size * 0.13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}
