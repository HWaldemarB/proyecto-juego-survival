/**
 * Módulo de sprites y texturas pixel art estilo Tibia.
 * Árboles más altos que el personaje, flora variada, fauna silvestre y personaje detallado.
 */

import { drawCharacterAppearance } from './spriteVariants.js';

/* ------------------------------------------------------------------ */
/* Vegetación · sprites pixel art sobre grilla lógica de 32 px por tile */
/* Motor de la propuesta de vegetación aprobada: buffer con máscara,   */
/* follaje con luz/sombra, contorno oscuro y coordenadas relativas al  */
/* tile (0,0 = esquina superior izquierda; el y negativo es copa que   */
/* sobresale hacia arriba). Cada sprite se construye una vez y queda   */
/* en caché; en pantalla se dibuja escalado por s/32.                  */
/* ------------------------------------------------------------------ */
const VG_SW = 48;
const VG_SH = 72;
const VG_AX = 8;
const VG_AY = 36;
const vgClamp = (v, a, b) => (v < a ? a : (v > b ? b : v));
function vgHash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}
function vgVnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = vgHash(ix, iy), b = vgHash(ix + 1, iy), c = vgHash(ix, iy + 1), d = vgHash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function vgRgb(hex) {
  return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
}
function vgRamp(hexes) { return hexes.map(vgRgb); }
/* Paleta de la vegetación: azul noche / piedra / musgo / cobre */
const VG_PAL = {
  leaf: vgRamp(['#0b1712', '#11271c', '#183826', '#20492e', '#2a5c36', '#37713e', '#478747', '#5e9d52', '#7cb45e', '#9dcc74']),
  leafCold: vgRamp(['#0a1618', '#0f2526', '#153434', '#1c4441', '#25564e', '#316b5e', '#408270', '#569a82', '#74b297', '#9ccbb4']),
  birch: vgRamp(['#101a0e', '#1a2b15', '#27401b', '#365821', '#4a7227', '#618b2e', '#7ca43a', '#9bbd4b', '#bcd465']),
  pine: vgRamp(['#081512', '#0d231d', '#133227', '#1a4433', '#225841', '#2d6e4f', '#3b855e', '#529c72', '#71b38a']),
  acacia: vgRamp(['#121a0c', '#1e2a10', '#2c3d15', '#3f541c', '#556d23', '#6f872b', '#8da037', '#afbc4c']),
  palm: vgRamp(['#0a1810', '#102d1c', '#174227', '#205830', '#2b703b', '#3b8947', '#55a356', '#76bd6b', '#9ed48d']),
  swamp: vgRamp(['#091411', '#0e201a', '#152e23', '#1d3f2c', '#275235', '#356841', '#477f4e', '#5f965c']),
  bark: vgRamp(['#1a110c', '#2a1a10', '#3d2516', '#52331c', '#6a4424', '#84582e', '#a06f3c', '#bd8c52']),
  barkPalm: vgRamp(['#1c140e', '#2e2116', '#43301e', '#593f27', '#705232', '#886640', '#a17d50']),
  barkBirch: vgRamp(['#232c2e', '#3a4748', '#5d6c6b', '#84938f', '#a9b6b0', '#c8d2cc', '#e4eae4', '#f4f7f2']),
  barkSwamp: vgRamp(['#12110d', '#1e1c15', '#2c291e', '#3c3828', '#4d4834', '#615a42', '#766e52']),
  stone: vgRamp(['#0f151d', '#182029', '#212b37', '#2b3644', '#364352', '#42505f', '#4e5d6e', '#5c6c7e', '#6b7c8f', '#7c8ea1', '#90a2b4', '#a9bac9', '#c4d1dc']),
  snow: vgRamp(['#7c93ac', '#a2b7cc', '#c8d8e6', '#e6eef6', '#fbfdff']),
  berry: vgRamp(['#3d0d12', '#6b1519', '#9c2020', '#c93028', '#e4503a', '#f57d5c']),
  capRed: vgRamp(['#3d0c0d', '#651316', '#8f1d1c', '#b92b24', '#d94434', '#ef6a4d']),
  stem: vgRamp(['#3a2e20', '#5a4832', '#7d6748', '#a08a63', '#c2ac82', '#ddcaa0']),
  flowerP: vgRamp(['#6e2540', '#9c3659', '#cc5c7b', '#f095ac']),
  flowerY: vgRamp(['#9c6c18', '#c9972c', '#eec24a', '#fde68a']),
  moss: vgRamp(['#1c2f23', '#28412e', '#365739', '#476b44', '#5c8251', '#74986a']),
  coco: vgRamp(['#241610', '#3a2418', '#553620', '#704a2c', '#8a6038']),
  reed: vgRamp(['#1c2a14', '#2b3f1c', '#3d5624', '#52702c', '#6b8a36', '#8aa548', '#a9bf5f']),
  cattail: vgRamp(['#2a1a0e', '#432a16', '#5e3c1f', '#7a502a', '#96663a']),
  outline: vgRamp(['#0a100e', '#080c0b'])
};
function vgRampIdx(ramp, t) {
  return ramp[vgClamp(Math.round(t * (ramp.length - 1)), 0, ramp.length - 1)];
}
/* Buffer de píxeles con máscara (1 = pintado, 2 = contorno) */
function vgBuf() {
  return {
    w: VG_SW, h: VG_SH,
    d: new Uint8ClampedArray(VG_SW * VG_SH * 4),
    m: new Uint8Array(VG_SW * VG_SH),
    ox: VG_AX, oy: VG_AY
  };
}
function vgSet(b, x, y, c) {
  x = (x + b.ox) | 0; y = (y + b.oy) | 0;
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
  const i = y * b.w + x;
  b.d[i * 4] = c[0]; b.d[i * 4 + 1] = c[1]; b.d[i * 4 + 2] = c[2]; b.d[i * 4 + 3] = 255; b.m[i] = 1;
}
/* Pinta sin tocar la máscara (hebras de musgo que cuelgan fuera del contorno) */
function vgRaw(b, x, y, c) {
  x = (x + b.ox) | 0; y = (y + b.oy) | 0;
  if (x < 0 || y < 0 || x >= b.w || y >= b.h) return;
  const i = y * b.w + x;
  b.d[i * 4] = c[0]; b.d[i * 4 + 1] = c[1]; b.d[i * 4 + 2] = c[2]; b.d[i * 4 + 3] = 255;
}
/* Contorno: pinta de oscuro los píxeles vacíos que tocan la silueta */
function vgOutline(b, col) {
  const w = b.w, h = b.h, src = b.m.slice();
  const at = (x, y) => ((x < 0 || y < 0 || x >= w || y >= h) ? 0 : src[y * w + x]);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (src[y * w + x]) continue;
    if (at(x - 1, y) || at(x + 1, y) || at(x, y - 1) || at(x, y + 1)) {
      const i = (y * w + x) * 4;
      b.d[i] = col[0]; b.d[i + 1] = col[1]; b.d[i + 2] = col[2]; b.d[i + 3] = 255; b.m[y * w + x] = 2;
    }
  }
}
function vgCanvas(b) {
  const cv = document.createElement('canvas');
  cv.width = b.w; cv.height = b.h;
  const c = cv.getContext('2d');
  const img = c.createImageData(b.w, b.h);
  img.data.set(b.d);
  c.putImageData(img, 0, 0);
  return cv;
}
/* Bloque de follaje: elipse con luz arriba-izquierda, sombra abajo-derecha y ruido de hojas */
function vgFoliage(b, cx, cy, rx, ry, ramp, seed, tone) {
  const y0 = Math.max(-b.oy, Math.floor(cy - ry)), y1 = Math.min(b.h - 1 - b.oy, Math.ceil(cy + ry));
  const x0 = Math.max(-b.ox, Math.floor(cx - rx)), x1 = Math.min(b.w - 1 - b.ox, Math.ceil(cx + rx));
  const inside = (x, y) => { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; return u * u + v * v <= 1; };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    if (!inside(x, y)) continue;
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
    const rad = Math.sqrt(u * u + v * v);
    let t = tone + (-u * 0.52 - v * 0.70) * (0.26 + 0.24 * rad);
    t += (vgVnoise(x * 0.52 + seed * 7.3, y * 0.52 + seed * 3.1) - 0.5) * 0.30;
    t += (vgHash(Math.floor(x / 2) + seed * 13, Math.floor(y / 2) + seed * 5) - 0.5) * 0.11;
    const inR = inside(x + 1, y) && inside(x, y + 1);
    const inL = inside(x - 1, y) && inside(x, y - 1);
    if (!inR) t -= 0.17; else if (!inL) t += 0.11;
    vgSet(b, x, y, vgRampIdx(ramp, t));
  }
}
/* Matita de luz: trazo corto en la punta de un grupo de follaje */
function vgDab(b, x, y, w, ramp, i) {
  const c = ramp[vgClamp(i, 0, ramp.length - 1)];
  const c2 = ramp[vgClamp(i - 1, 0, ramp.length - 1)];
  vgSet(b, x, y, c); vgSet(b, x + 1, y, c);
  if (w > 2) { vgSet(b, x + 2, y, c); vgSet(b, x + 2, y + 1, c2); }
  vgSet(b, x + 1, y + 1, c2);
}
/* Tronco con corteza, ensanche en la base y raíces */
function vgTrunk(b, cx, yTop, yBase, hwTop, hwBase, ramp, seed, opt) {
  opt = opt || {};
  const len = Math.max(1, yBase - yTop);
  for (let y = yTop; y <= yBase; y++) {
    const t = (y - yTop) / len;
    let hw = hwTop + (hwBase - hwTop) * Math.pow(t, 2.0);
    if (opt.roots) { const tr = vgClamp((y - (yBase - 3)) / 3, 0, 1); hw += tr * tr * (opt.flare || 2.0); }
    const cc = cx + (opt.curve ? opt.curve * Math.pow(t, 2) : 0);
    const x0 = Math.round(cc - hw), x1 = Math.round(cc + hw);
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / Math.max(1, x1 - x0);
      let tt = (opt.tone || 0.56) - 0.42 * u + (vgVnoise(x * 0.85 + seed * 5, y * 0.32 + seed) - 0.5) * 0.22;
      if (u > 0.86) tt -= 0.24; else if (u < 0.13) tt += 0.17;
      if (vgHash(Math.floor(x * 0.7) + seed * 11, Math.floor(y * 0.45) + seed * 3) > 0.78) tt -= 0.13;
      vgSet(b, x, y, vgRampIdx(ramp, tt));
    }
  }
  if (opt.roots) {
    const hwB = hwBase + (opt.flare || 2.0);
    const sp = opt.spread || 4;
    for (let k = 0; k < sp; k++) {
      const yy = yBase - 1 + Math.floor(k * 0.55);
      const wl = vgClamp(sp - k, 1, 3);
      for (let j = 0; j < wl; j++) {
        const xx = Math.round(cx - hwB - k + 1 - j * 0.5);
        vgSet(b, xx, yy, ramp[vgClamp(2 - ((k + j) % 2), 0, 3)]);
        vgSet(b, xx, yy + 1, ramp[1]);
      }
      const wr = vgClamp(sp - k, 1, 3);
      for (let j = 0; j < wr; j++) {
        const xx = Math.round(cx + hwB + k - 1 + j * 0.5);
        vgSet(b, xx, yy, ramp[vgClamp(1 - ((k + j) % 2), 0, 2)]);
        vgSet(b, xx, yy + 1, ramp[1]);
      }
    }
  }
}
/* Rama fina */
function vgBranch(b, x0, y0, x1, y1, w0, w1, ramp, seed) {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = x0 + (x1 - x0) * t, y = y0 + (y1 - y0) * t;
    const hw = w0 + (w1 - w0) * t;
    for (let k = -Math.ceil(hw); k <= Math.ceil(hw); k++) {
      let tt = 0.56 - (k / Math.max(1, hw)) * 0.18 + (vgVnoise(x * 0.9 + seed, y * 0.9) - 0.5) * 0.18;
      if (k >= Math.ceil(hw)) tt -= 0.2; else if (k <= -Math.ceil(hw)) tt += 0.14;
      vgSet(b, Math.round(x), Math.round(y) + k, vgRampIdx(ramp, tt));
    }
  }
}
/* Copa: grupos de follaje pintados de atrás hacia adelante */
function vgCanopy(b, blobs, ramp, seed) {
  for (let i = 0; i < blobs.length; i++) {
    const q = blobs[i];
    vgFoliage(b, q[0], q[1], q[2], q[3], ramp, seed + i * 1.73, q[4]);
  }
}
/* Helada tenue en el borde de arriba (haya fría) */
function vgFrost(b, yMax, col, a) {
  const w = b.w, h = b.h;
  for (let y = 1; y < h - 1; y++) {
    if (y - b.oy > yMax) continue;
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      if (b.m[i] !== 1) continue;
      if (b.m[i - w] !== 0) continue;
      const k = 0.45 + 0.5 * vgHash(x * 0.7, y * 0.9);
      b.d[i * 4] = b.d[i * 4] * (1 - a * k) + col[0] * a * k;
      b.d[i * 4 + 1] = b.d[i * 4 + 1] * (1 - a * k) + col[1] * a * k;
      b.d[i * 4 + 2] = b.d[i * 4 + 2] * (1 - a * k) + col[2] * a * k;
    }
  }
}
/* ================= Roble (templado) ================= */
function vgBuildOak() {
  const b = vgBuf();
  vgTrunk(b, 16, 14, 28, 2.2, 3.0, VG_PAL.bark, 1.7, { roots: true, flare: 2.2, spread: 4 });
  const blobs = [
    [16, 9.0, 14.0, 9.2, 0.44],
    [7.5, 7.6, 6.4, 5.8, 0.47],
    [24.5, 7.6, 6.4, 5.8, 0.41],
    [16, 0.6, 10.5, 7.0, 0.53],
    [8.6, 1.6, 6.2, 5.4, 0.58],
    [23.4, 1.6, 6.2, 5.4, 0.51],
    [13.2, -2.4, 4.9, 3.9, 0.64],
    [19.6, -1.4, 4.5, 3.5, 0.57],
    [11, 12.2, 6.2, 4.6, 0.43],
    [21, 12.2, 6.2, 4.6, 0.37],
    [16, 14.8, 6.0, 3.5, 0.35]
  ];
  vgCanopy(b, blobs, VG_PAL.leaf, 2.3);
  vgDab(b, 9, -2, 3, VG_PAL.leaf, 8); vgDab(b, 15, -5, 3, VG_PAL.leaf, 9); vgDab(b, 20, -3, 2, VG_PAL.leaf, 8);
  vgDab(b, 4, 2, 2, VG_PAL.leaf, 7); vgDab(b, 25, 2, 2, VG_PAL.leaf, 7);
  vgDab(b, 8, 11, 2, VG_PAL.leaf, 2); vgDab(b, 19, 15, 3, VG_PAL.leaf, 1); vgDab(b, 24, 11, 2, VG_PAL.leaf, 2);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Haya fría ================= */
function vgBuildBeech() {
  const b = vgBuf();
  vgTrunk(b, 16, 13, 28, 2.1, 2.9, VG_PAL.bark, 2.9, { roots: true, flare: 2.0, spread: 4 });
  const blobs = [
    [16, 8.5, 13.2, 9.4, 0.44],
    [8.0, 7.0, 6.0, 5.8, 0.47],
    [24.0, 7.0, 6.0, 5.8, 0.41],
    [16, -0.4, 10.2, 7.4, 0.53],
    [9.2, 0.8, 6.0, 5.6, 0.58],
    [22.8, 0.8, 6.0, 5.6, 0.51],
    [13.6, -3.2, 4.6, 4.0, 0.63],
    [19.2, -2.2, 4.2, 3.6, 0.56],
    [11.4, 11.6, 5.8, 4.4, 0.42],
    [20.8, 11.6, 5.8, 4.4, 0.37],
    [16, 14.2, 5.6, 3.3, 0.34]
  ];
  vgCanopy(b, blobs, VG_PAL.leafCold, 5.1);
  vgDab(b, 10, -2, 2, VG_PAL.leafCold, 8); vgDab(b, 15, -5, 3, VG_PAL.leafCold, 9);
  vgDab(b, 19, 14, 3, VG_PAL.leafCold, 1);
  vgFrost(b, -1, VG_PAL.snow[4], 0.5);
  vgOutline(b, VG_PAL.outline[1]);
  return vgCanvas(b);
}
/* ================= Abedul ================= */
function vgBuildBirch() {
  const b = vgBuf();
  vgTrunk(b, 16, 13, 28, 1.7, 2.3, VG_PAL.barkBirch, 4.1, { roots: true, flare: 1.2, spread: 2, tone: 0.62 });
  const marks = [[14, 25, 3], [16, 23, 2], [14, 20, 3], [17, 18, 2], [14, 16, 2], [16, 14, 3]];
  for (let i = 0; i < marks.length; i++) {
    const m = marks[i];
    for (let k = 0; k < m[2]; k++) vgSet(b, m[0] + k, m[1], VG_PAL.barkBirch[k === 0 ? 0 : 1]);
  }
  const blobs = [
    [16, 8.0, 10.8, 7.6, 0.44],
    [8.6, 6.6, 5.0, 4.6, 0.47],
    [23.4, 6.6, 5.0, 4.6, 0.41],
    [16, 1.4, 8.2, 5.8, 0.53],
    [10.4, 2.2, 4.8, 4.2, 0.58],
    [21.4, 2.6, 4.6, 4.0, 0.51],
    [13.4, -1.8, 4.2, 3.4, 0.64],
    [19.0, -0.8, 3.8, 3.0, 0.57],
    [16, 11.4, 5.2, 3.2, 0.36]
  ];
  vgCanopy(b, blobs, VG_PAL.birch, 7.7);
  vgDab(b, 11, -1, 2, VG_PAL.birch, 7); vgDab(b, 16, -4, 2, VG_PAL.birch, 8);
  vgDab(b, 15, 12, 3, VG_PAL.birch, 2);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Pino (con nieve opcional) ================= */
function vgPineTier(b, cx, yApex, yBot, hw, ramp, seed, snow) {
  const y0 = Math.floor(yApex), y1 = Math.ceil(yBot) + 3;
  const x0 = Math.ceil(cx - hw), x1 = Math.floor(cx + hw);
  for (let x = x0; x <= x1; x++) {
    const fx = Math.abs(x - cx) / hw;
    const top = Math.round(yApex + fx * fx * 0.55 * (yBot - yApex) + fx * (yBot - yApex) * 0.42);
    let bot = Math.round(yBot - fx * 3.2 + (vgHash(Math.floor(x / 2) + seed * 3.1, 7.1) - 0.5) * 3.4);
    if (x === x0 || x === x1) bot -= 2;
    for (let y = top; y <= bot; y++) {
      const span = Math.max(1, bot - top);
      const v = (y - top) / span;
      let t = 0.52 - fx * 0.30 - v * 0.16 + (vgVnoise(x * 0.75 + seed * 5, y * 0.7 + seed) - 0.5) * 0.26;
      t += (vgHash(Math.floor(x * 0.8) + seed * 9, Math.floor(y * 0.5)) - 0.5) * 0.10;
      if (y >= bot - 0) t -= 0.20;
      if (y >= bot - 1 && v > 0.7) t -= 0.08;
      let col;
      if (snow) {
        const sd = 2.2 + Math.round(vgVnoise(x * 0.42 + seed * 3, yApex * 0.5 + seed) * 3.4) + Math.round(fx * 1.5);
        const d = y - top;
        if (d < sd) {
          let st = 0.82 - d / Math.max(1, sd) * 0.62 + (vgHash(x, seed) - 0.5) * 0.14;
          col = vgRampIdx(VG_PAL.snow, st);
          if (d === sd - 1 && vgHash(x * 1.3, seed) > 0.45) col = VG_PAL.snow[1];
        } else {
          if (d === sd) t -= 0.14;
          col = vgRampIdx(ramp, t);
        }
      } else col = vgRampIdx(ramp, t);
      vgSet(b, x, y, col);
    }
  }
}
function vgBuildPine(snow) {
  const b = vgBuf();
  vgTrunk(b, 16, 15, 28, 2.0, 2.4, VG_PAL.bark, 3.3, { roots: true, flare: 1.4, spread: 3 });
  const ramp = VG_PAL.pine;
  vgPineTier(b, 16, 2.6, 18.4, 14.6, ramp, 1.1, snow);
  vgPineTier(b, 16, -3.2, 10.2, 11.4, ramp, 2.7, snow);
  vgPineTier(b, 16, -8.6, 2.4, 8.2, ramp, 4.3, snow);
  vgPineTier(b, 16, -14.2, -5.4, 5.2, ramp, 6.1, snow);
  vgOutline(b, VG_PAL.outline[snow ? 1 : 0]);
  return vgCanvas(b);
}
/* ================= Acacia ================= */
function vgBuildAcacia() {
  const b = vgBuf();
  vgTrunk(b, 16, 12, 28, 1.4, 1.9, VG_PAL.bark, 5.9, { roots: true, flare: 1.6, spread: 3 });
  vgBranch(b, 16, 15, 9, 6, 1.3, 0.8, VG_PAL.bark, 2.1);
  vgBranch(b, 16, 14, 23, 6, 1.3, 0.8, VG_PAL.bark, 3.7);
  vgBranch(b, 16, 12, 16, 4, 1.1, 0.7, VG_PAL.bark, 4.9);
  const blobs = [
    [16, 4.6, 14.4, 4.8, 0.44],
    [4.8, 5.0, 5.4, 3.8, 0.48],
    [27.2, 5.0, 5.4, 3.8, 0.41],
    [10, 1.8, 6.0, 3.6, 0.56],
    [22, 1.8, 6.0, 3.6, 0.49],
    [16, 0.2, 6.4, 3.4, 0.62],
    [16, 7.4, 11.2, 3.0, 0.34]
  ];
  vgCanopy(b, blobs, VG_PAL.acacia, 3.1);
  vgDab(b, 13, -1, 3, VG_PAL.acacia, 7); vgDab(b, 19, 0, 2, VG_PAL.acacia, 7); vgDab(b, 7, 3, 2, VG_PAL.acacia, 6);
  vgDab(b, 12, 7, 3, VG_PAL.acacia, 1); vgDab(b, 21, 7, 2, VG_PAL.acacia, 1);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Palmera ================= */
function vgFrond(b, x0, y0, cx, cy, tx, ty, ramp, seed, tone) {
  const N = 26;
  for (let i = 0; i <= N; i++) {
    const t = i / N;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * cx + t * t * tx;
    const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * cy + t * t * ty;
    const th = 2.6 * (1 - t) + 1.2;
    for (let k = -Math.round(th * 0.55); k <= Math.round(th * 0.75); k++) {
      let tt = tone - (k / Math.max(1, th)) * 0.22 + (vgVnoise(x * 0.8 + seed, y * 0.8 + seed) - 0.5) * 0.16;
      if (k >= Math.round(th * 0.75)) tt -= 0.16;
      vgSet(b, Math.round(x), Math.round(y) + k, vgRampIdx(ramp, tt));
    }
    if (i % 2 === 0 && t > 0.12 && t < 0.95) {
      const up = Math.round(th * 0.75) + 1;
      vgSet(b, Math.round(x), Math.round(y) - up, vgRampIdx(ramp, tone + 0.12));
      if (t > 0.3 && i % 4 === 0) vgSet(b, Math.round(x), Math.round(y) + up, vgRampIdx(ramp, tone - 0.2));
    }
  }
}
function vgBuildPalm() {
  const b = vgBuf();
  const yBase = 28, yTop = 6;
  for (let y = yTop; y <= yBase; y++) {
    const t = (yBase - y) / (yBase - yTop);
    const cx = 16.5 - 7.2 * Math.pow(t, 1.7);
    const hw = 2.4 - 0.7 * t;
    const x0 = Math.round(cx - hw), x1 = Math.round(cx + hw);
    for (let x = x0; x <= x1; x++) {
      const u = (x - x0) / Math.max(1, x1 - x0);
      let tt = 0.58 - 0.40 * u + (vgVnoise(x * 0.9 + 1.3, y * 0.4 + 2.7) - 0.5) * 0.16;
      if (u > 0.85) tt -= 0.22; else if (u < 0.14) tt += 0.15;
      const ring = Math.floor(y / 3) % 2;
      if (ring === 0 && y % 3 === 0) tt -= 0.10;
      if (y % 3 === 1 && ring === 0) tt += 0.06;
      vgSet(b, x, y, vgRampIdx(VG_PAL.barkPalm, tt));
    }
  }
  const kx = 9.6, ky = 5.6;
  const fr = [
    [-13, -6, -9, -3], [-14, 1, -11, 6], [-11, 7, -6, 10],
    [5, -9, 12, -6], [10, -5, 16, 0], [11, 1, 14, 7], [8, 6, 5, 11],
    [-3, -9, 3, -8], [1, 8, 0, 12], [-6, 8, -8, 11]
  ];
  const order = [0, 1, 2, 7, 8, 9, 3, 4, 5, 6];
  for (let i = 0; i < order.length; i++) {
    const f = fr[order[i]];
    vgFrond(b, kx, ky, kx + f[0] * 0.62, ky + f[1] * 0.35, kx + f[0], ky + f[1], VG_PAL.palm, i * 1.31, 0.56 - (i % 2) * 0.06);
  }
  const cocos = [[7.6, 7.6], [11.2, 8.4], [9.4, 9.8]];
  for (let i = 0; i < cocos.length; i++) {
    const c = cocos[i];
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) {
      const d = x * x + y * y; if (d > 3.6) continue;
      let tt = 0.58 - (x * 0.16 + y * 0.2) + (vgHash(x + i, y + i) - 0.5) * 0.1;
      vgSet(b, Math.round(c[0] + x), Math.round(c[1] + y), vgRampIdx(VG_PAL.coco, tt));
    }
  }
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Árbol de pantano ================= */
function vgBuildSwamp() {
  const b = vgBuf();
  vgTrunk(b, 16, 11, 28, 3.2, 4.4, VG_PAL.barkSwamp, 6.7, { roots: true, flare: 3.2, spread: 5, tone: 0.52 });
  const blobs = [
    [16, 7.6, 14.8, 8.2, 0.42],
    [5.6, 8.6, 5.8, 5.4, 0.45],
    [26.4, 8.6, 5.8, 5.4, 0.39],
    [16, 1.2, 11.0, 6.2, 0.52],
    [9.2, 2.2, 5.8, 4.8, 0.56],
    [22.8, 2.2, 5.8, 4.8, 0.48],
    [16, 12.4, 8.6, 3.4, 0.33]
  ];
  vgCanopy(b, blobs, VG_PAL.swamp, 8.9);
  vgDab(b, 11, -1, 2, VG_PAL.swamp, 7); vgDab(b, 17, -4, 2, VG_PAL.swamp, 7);
  vgOutline(b, VG_PAL.outline[0]);
  /* barbas de musgo colgando de la copa (fuera del contorno, para que queden finas) */
  const strands = [[6, 12, 7], [9, 13, 9], [12, 14, 6], [14.5, 15, 10], [18, 15, 8], [21, 14, 11], [24, 13, 7], [26.5, 11, 6]];
  for (let i = 0; i < strands.length; i++) {
    const st = strands[i];
    for (let k = 0; k < st[2]; k++) {
      const yy = st[1] + k;
      const c = k < st[2] - 2 ? VG_PAL.moss[k < 2 ? 3 : 2] : (k < st[2] - 1 ? VG_PAL.moss[2] : VG_PAL.moss[1]);
      vgRaw(b, Math.round(st[0] + Math.sin(k * 0.8 + i) * 0.6), yy, c);
    }
  }
  return vgCanvas(b);
}
/* ================= Arbusto de bayas ================= */
function vgBuildBush(depleted) {
  const b = vgBuf();
  const ramp = VG_PAL.leaf;
  const o = depleted ? -0.17 : 0;
  const blobs = [
    [16, 22.4, 10.2, 6.4, 0.44 + o],
    [8.2, 23.4, 5.4, 4.4, 0.47 + o],
    [23.8, 23.4, 5.4, 4.4, 0.40 + o],
    [12, 18.4, 6.2, 4.4, 0.56 + o],
    [20, 18.4, 6.2, 4.4, 0.49 + o],
    [16, 16.6, 4.8, 3.6, 0.61 + o],
    [16, 25.8, 8.2, 2.8, 0.34 + o]
  ];
  vgCanopy(b, blobs, ramp, 3.7);
  if (!depleted) {
    vgDab(b, 12, 14, 2, ramp, 8); vgDab(b, 18, 15, 2, ramp, 8); vgDab(b, 6, 21, 2, ramp, 6);
    const berries = [[10, 21.5], [15.5, 19.5], [21, 21], [13, 25], [22.5, 24.5], [18, 23.5]];
    for (let i = 0; i < berries.length; i++) {
      const q = berries[i], bx = Math.round(q[0]), by = Math.round(q[1]);
      vgSet(b, bx, by, VG_PAL.berry[4]); vgSet(b, bx + 1, by, VG_PAL.berry[3]);
      vgSet(b, bx, by + 1, VG_PAL.berry[3]); vgSet(b, bx + 1, by + 1, VG_PAL.berry[2]);
      vgSet(b, bx, by, VG_PAL.berry[5]);
    }
  } else {
    /* ramitas peladas que salen de la copa */
    const tw = [[9, 19, 5, -0.55], [14, 15, 7, 0.15], [19, 15, 6, 0.5], [24, 19, 5, 0.8], [6, 24, 4, -0.7], [27, 24, 4, 0.6]];
    for (let i = 0; i < tw.length; i++) {
      const q = tw[i];
      for (let k = 0; k < q[2]; k++) {
        const bx = Math.round(q[0] + q[3] * k), by = q[1] - k;
        vgSet(b, bx, by, VG_PAL.bark[k >= q[2] - 2 ? 6 : 5]);
        vgSet(b, bx + 1, by, VG_PAL.bark[k >= q[2] - 2 ? 4 : 3]);
        if (k === Math.floor(q[2] * 0.6)) {
          vgSet(b, bx + (q[3] < 0 ? -1 : 1), by - 1, VG_PAL.bark[5]);
          vgSet(b, bx + (q[3] < 0 ? -2 : 2), by - 2, VG_PAL.bark[6]);
        }
      }
    }
  }
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Cañas / juncos ================= */
function vgBuildReeds() {
  const b = vgBuf();
  const stalks = [[7, 28, 8, -1.5, 0], [10.5, 28, 6, 1.6, 1], [14, 28, 10, -1.0, 0], [17.5, 28, 7, 1.2, 1], [21, 28, 11, 2.4, 0], [24.5, 28, 8, 3.4, 1]];
  for (let i = 0; i < stalks.length; i++) {
    const st = stalks[i], x0 = st[0], y0 = st[1], h = st[2], bend = st[3];
    for (let k = 0; k <= h; k++) {
      const t = k / h;
      const x = Math.round(x0 + bend * t * t * 4);
      const y = y0 - k;
      const c = vgRampIdx(VG_PAL.reed, 0.46 + (i % 2) * 0.08 + (t > 0.6 ? 0.06 : 0));
      vgSet(b, x, y, c);
      if (k > h * 0.45) vgSet(b, x + 1, y, vgRampIdx(VG_PAL.reed, 0.32 + (i % 2) * 0.06));
    }
    if (st[4] === 1) {
      const tipX = Math.round(x0 + bend * 4), tipY = y0 - h;
      for (let k = 0; k < 5; k++) {
        vgSet(b, tipX, tipY + k, VG_PAL.cattail[k < 2 ? 4 : 3]);
        vgSet(b, tipX + 1, tipY + k, VG_PAL.cattail[k < 2 ? 3 : 2]);
      }
      vgSet(b, tipX, tipY - 1, VG_PAL.cattail[3]); vgSet(b, tipX, tipY - 2, VG_PAL.cattail[2]);
    } else {
      const tipX = Math.round(x0 + bend * 4), tipY = y0 - h;
      vgSet(b, tipX, tipY - 1, VG_PAL.reed[6]); vgSet(b, tipX + 1, tipY - 2, VG_PAL.reed[5]);
    }
  }
  /* hojas en la base */
  const blades = [[4, 27, 7, -3], [11, 28, 6, 4], [19, 28, 7, 5], [26, 27, 6, -3]];
  for (let i = 0; i < blades.length; i++) {
    const q = blades[i];
    for (let k = 0; k < q[2]; k++) {
      const t = k / q[2];
      vgSet(b, Math.round(q[0] + q[3] * t * t), q[1] - k, vgRampIdx(VG_PAL.reed, t > 0.5 ? 0.62 : 0.42));
      vgSet(b, Math.round(q[0] + q[3] * t * t), q[1] - k + 1, vgRampIdx(VG_PAL.reed, 0.28));
    }
  }
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Cactus ================= */
function vgCactusBar(b, x0, y0, x1, y1, hw, ramp, seed) {
  const vertical = Math.abs(y1 - y0) >= Math.abs(x1 - x0);
  if (vertical) {
    const a = Math.min(y0, y1), c = Math.max(y0, y1);
    for (let y = a - hw; y <= c + hw; y++) {
      let h = hw;
      if (y < a) h = Math.sqrt(Math.max(0, hw * hw - (a - y) * (a - y)));
      else if (y > c) h = Math.sqrt(Math.max(0, hw * hw - (y - c) * (y - c)));
      for (let x = Math.round(x0 - h); x <= Math.round(x0 + h); x++) {
        const u = (x - (x0 - h)) / Math.max(1, 2 * h);
        let t = 0.58 - 0.36 * (u - 0.5) * 2 + (vgVnoise(x * 0.9 + seed, y * 0.4 + seed) - 0.5) * 0.12;
        if (Math.abs(u - 0.34) < 0.07 || Math.abs(u - 0.66) < 0.07) t -= 0.12;
        if (u > 0.86) t -= 0.2; else if (u < 0.12) t += 0.14;
        vgSet(b, x, y, vgRampIdx(ramp, t));
      }
    }
  } else {
    const a = Math.min(x0, x1), c = Math.max(x0, x1);
    for (let x = a - hw; x <= c + hw; x++) {
      let h = hw;
      if (x < a) h = Math.sqrt(Math.max(0, hw * hw - (a - x) * (a - x)));
      else if (x > c) h = Math.sqrt(Math.max(0, hw * hw - (x - c) * (x - c)));
      for (let y = Math.round(y0 - h); y <= Math.round(y0 + h); y++) {
        const u = (y - (y0 - h)) / Math.max(1, 2 * h);
        let t = 0.58 - 0.34 * (u - 0.5) * 2 + (vgVnoise(x * 0.4 + seed, y * 0.9 + seed) - 0.5) * 0.12;
        if (u > 0.86) t -= 0.2; else if (u < 0.12) t += 0.14;
        vgSet(b, x, y, vgRampIdx(ramp, t));
      }
    }
  }
}
function vgBuildCactus() {
  const b = vgBuf();
  const ramp = VG_PAL.pine;
  vgCactusBar(b, 8.4, 19.6, 8.4, 12.4, 2.4, ramp, 2.1);
  vgCactusBar(b, 10.2, 19.6, 14, 19.6, 2.2, ramp, 3.3);
  vgCactusBar(b, 23.6, 22.6, 23.6, 15.6, 2.3, ramp, 4.7);
  vgCactusBar(b, 22, 22.6, 18, 22.6, 2.1, ramp, 5.9);
  vgCactusBar(b, 16, 9.2, 16, 27.2, 3.4, ramp, 7.1);
  for (let i = 0; i < 14; i++) {
    const y = 10 + Math.floor(vgHash(i * 3.1, 1.7) * 16), x = (i % 2 === 0) ? 12 : 20;
    vgSet(b, x, y, VG_PAL.leaf[9]);
  }
  const fx = 16, fy = 7;
  for (let i = 0; i < 5; i++) {
    const a = i / 5 * 6.283;
    vgSet(b, Math.round(fx + Math.cos(a) * 2), Math.round(fy + Math.sin(a) * 1.6), VG_PAL.flowerP[3]);
  }
  vgSet(b, fx, fy - 1, VG_PAL.flowerP[2]); vgSet(b, fx, fy, VG_PAL.flowerY[3]); vgSet(b, fx, fy + 1, VG_PAL.flowerP[2]);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Hongo ================= */
function vgBuildMushroom() {
  const b = vgBuf();
  const cx = 13, cy = 21;
  for (let y = cy; y <= 27; y++) {
    for (let x = cx - 2; x <= cx + 2; x++) {
      const u = (x - (cx - 2)) / 4;
      let t = 0.62 - 0.3 * u + (vgVnoise(x * 0.9, y * 0.9) - 0.5) * 0.12;
      if (u > 0.82) t -= 0.2;
      vgSet(b, x, y, vgRampIdx(VG_PAL.stem, t));
    }
  }
  for (let y = cy - 6; y <= cy; y++) for (let x = cx - 7; x <= cx + 7; x++) {
    const u = (x + 0.5 - cx) / 7, v = (y + 0.5 - cy) / 6;
    if (u * u + v * v > 1) continue;
    let t = 0.56 - u * 0.3 - v * 0.42 + (vgVnoise(x * 0.8 + 3, y * 0.8) - 0.5) * 0.16;
    if (y === cy) t -= 0.3;
    if (v > 0.55) t -= 0.16;
    vgSet(b, x, y, vgRampIdx(VG_PAL.capRed, t));
  }
  const spots = [[10, 18], [15, 17], [12, 20], [17, 20]];
  for (let i = 0; i < spots.length; i++) {
    const q = spots[i];
    vgSet(b, q[0], q[1], VG_PAL.stem[5]); vgSet(b, q[0] + 1, q[1], VG_PAL.stem[4]);
  }
  const cx2 = 22, cy2 = 25;
  for (let y = cy2; y <= 28; y++) for (let x = cx2 - 1; x <= cx2 + 1; x++) vgSet(b, x, y, vgRampIdx(VG_PAL.stem, 0.52 - 0.2 * (x - cx2 + 1) / 2));
  for (let y = cy2 - 4; y <= cy2; y++) for (let x = cx2 - 4; x <= cx2 + 4; x++) {
    const u = (x + 0.5 - cx2) / 4, v = (y + 0.5 - cy2) / 4;
    if (u * u + v * v > 1) continue;
    let t = 0.54 - u * 0.28 - v * 0.4 + (vgVnoise(x * 0.8 + 7, y * 0.8) - 0.5) * 0.14;
    if (y === cy2) t -= 0.28;
    vgSet(b, x, y, vgRampIdx(VG_PAL.capRed, t));
  }
  vgSet(b, 22, 23, VG_PAL.stem[5]);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Ramita ================= */
function vgBuildTwig() {
  const b = vgBuf();
  for (let x = 6; x <= 25; x++) {
    const y = Math.round(24.6 - x * 0.06 + Math.sin(x * 0.5) * 0.5);
    vgSet(b, x, y, VG_PAL.bark[5]); vgSet(b, x, y + 1, VG_PAL.bark[3]);
    if (x % 5 === 0) vgSet(b, x, y - 1, VG_PAL.bark[6]);
  }
  for (let k = 0; k < 6; k++) {
    const x = 15 + Math.floor(k * 0.7), y = 22 - k;
    vgSet(b, x, y, VG_PAL.bark[5]); vgSet(b, x + 1, y, VG_PAL.bark[3]);
  }
  const leaves = [[21, 20], [24, 22], [12, 22], [8, 23]];
  for (let i = 0; i < leaves.length; i++) {
    const q = leaves[i];
    vgSet(b, q[0], q[1], VG_PAL.leaf[7]); vgSet(b, q[0] + 1, q[1], VG_PAL.leaf[6]);
    vgSet(b, q[0], q[1] + 1, VG_PAL.leaf[5]); vgSet(b, q[0] + 1, q[1] + 1, VG_PAL.leaf[4]);
  }
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Piedrita ================= */
function vgStoneBlob(b, cx, cy, rx, ry, seed) {
  const inside = (x, y) => { const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry; return u * u + v * v <= 1; };
  for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
    if (!inside(x, y)) continue;
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
    let t = 0.56 - u * 0.34 - v * 0.44 + (vgVnoise(x * 0.9 + seed, y * 0.9 + seed) - 0.5) * 0.2;
    if (!inside(x + 1, y) || !inside(x, y + 1)) t -= 0.14;
    if (!inside(x - 1, y) || !inside(x, y - 1)) t += 0.12;
    vgSet(b, x, y, vgRampIdx(VG_PAL.stone, t));
  }
}
function vgBuildPebble() {
  const b = vgBuf();
  vgStoneBlob(b, 11, 24.4, 4.6, 3.0, 1.3);
  vgStoneBlob(b, 19.6, 25.2, 3.2, 2.4, 2.9);
  vgStoneBlob(b, 15, 21.6, 2.2, 1.7, 4.1);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* ================= Tocón ================= */
function vgBuildStump() {
  const b = vgBuf();
  const cx = 16, yTop = 21.4, yBase = 27.4, hw = 6.4;
  for (let y = Math.round(yTop); y <= yBase; y++) {
    const t = (y - yTop) / (yBase - yTop);
    const w = hw + (t > 0.75 ? (t - 0.75) * 6 : 0);
    for (let x = Math.round(cx - w); x <= Math.round(cx + w); x++) {
      const u = (x - (cx - w)) / Math.max(1, 2 * w);
      let tt = 0.54 - 0.4 * u + (vgVnoise(x * 0.8 + 3, y * 0.5 + 1.3) - 0.5) * 0.2;
      if (u > 0.85) tt -= 0.24; else if (u < 0.14) tt += 0.16;
      if (vgHash(Math.floor(x * 0.7) + 2, Math.floor(y * 0.6)) > 0.74) tt -= 0.12;
      vgSet(b, x, y, vgRampIdx(VG_PAL.bark, tt));
    }
  }
  for (let y = Math.round(yTop - 2.8); y <= Math.round(yTop + 2.8); y++) for (let x = Math.round(cx - hw - 0.5); x <= Math.round(cx + hw + 0.5); x++) {
    const u = (x + 0.5 - cx) / hw, v = (y + 0.5 - yTop) / 2.8;
    const d = u * u + v * v;
    if (d > 1) continue;
    let tt = 0.62 - u * 0.16 - v * 0.2;
    const ring = Math.sqrt(d);
    if (ring > 0.86) tt -= 0.2; else if (ring < 0.3) tt += 0.12; else if (Math.abs(ring - 0.55) < 0.06) tt -= 0.1;
    vgSet(b, x, y, vgRampIdx(VG_PAL.bark, tt + 0.06));
  }
  vgSet(b, 11, 26, VG_PAL.moss[3]); vgSet(b, 12, 26, VG_PAL.moss[4]); vgSet(b, 12, 27, VG_PAL.moss[2]); vgSet(b, 10, 27, VG_PAL.moss[2]);
  vgOutline(b, VG_PAL.outline[0]);
  return vgCanvas(b);
}
/* Sombra de contacto por pieza: [dx, cy, rx, ry, alfa] relativo a la esquina del tile */
const VG_SHADOW = {
  oak: [0, 29.5, 12, 3.4, 0.30], beech: [0, 29.5, 12, 3.4, 0.30], birch: [0, 29.5, 9, 2.8, 0.28],
  pine: [0, 29.5, 11, 3.2, 0.30], pineSnow: [0, 29.5, 11, 3.2, 0.30], swamp: [0, 30, 13, 3.4, 0.32],
  acacia: [0, 29.5, 12, 3.0, 0.28], palm: [0, 29.5, 10, 2.8, 0.28],
  bush: [0, 28, 10.5, 2.6, 0.26], bushDep: [0, 28, 10.5, 2.6, 0.26], reeds: [0, 29, 10, 2.2, 0.22],
  cactus: [0, 29.5, 7, 2.2, 0.26], mushroom: [0, 28.5, 8.5, 2.2, 0.24], twig: [0, 26.5, 8, 1.6, 0.20],
  pebble: [0, 27.5, 7.5, 1.8, 0.22], stump: [0, 28, 8, 2.2, 0.24]
};
/* Caché de sprites: se construyen una sola vez (48×72 lógicos) y se reutilizan */
const VG_CACHE = new Map();
const VG_BUILDERS = {
  oak: () => vgBuildOak(),
  beech: () => vgBuildBeech(),
  birch: () => vgBuildBirch(),
  pine: () => vgBuildPine(false),
  pineSnow: () => vgBuildPine(true),
  swamp: () => vgBuildSwamp(),
  acacia: () => vgBuildAcacia(),
  palm: () => vgBuildPalm(),
  bush: () => vgBuildBush(false),
  bushDep: () => vgBuildBush(true),
  reeds: () => vgBuildReeds(),
  cactus: () => vgBuildCactus(),
  mushroom: () => vgBuildMushroom(),
  twig: () => vgBuildTwig(),
  pebble: () => vgBuildPebble(),
  stump: () => vgBuildStump()
};
function vgSprite(key) {
  let cv = VG_CACHE.get(key);
  if (!cv) {
    cv = VG_BUILDERS[key]();
    VG_CACHE.set(key, cv);
  }
  return cv;
}
/* Dibuja la pieza en el tile (x, y) de tamaño s: sombra de contacto + sprite escalado */
function vgDrawSprite(ctx, x, y, s, key) {
  const sc = s / 32;
  const sh = VG_SHADOW[key];
  if (sh) {
    ctx.fillStyle = `rgba(6,12,10,${sh[4]})`;
    ctx.beginPath();
    ctx.ellipse(x + (16 + sh[0]) * sc, y + sh[1] * sc, sh[2] * sc, sh[3] * sc, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  const cv = vgSprite(key);
  const dx = Math.round(x - VG_AX * sc);
  const dy = Math.round(y - VG_AY * sc);
  const dw = Math.max(1, Math.round(x + (VG_SW - VG_AX) * sc) - dx);
  const dh = Math.max(1, Math.round(y + (VG_SH - VG_AY) * sc) - dy);
  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, 0, 0, VG_SW, VG_SH, dx, dy, dw, dh);
  ctx.imageSmoothingEnabled = prevSmooth;
}
// Árbol frondoso de bosque templado (roble) o de clima frío (haya con paleta fría y helada)
export function drawBigTree(ctx, x, y, s, isCold = false) {
  vgDrawSprite(ctx, x, y, s, isCold ? 'beech' : 'oak');
}

// Abedul de corteza blanca y copa liviana
export function drawBirch(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'birch');
}

// Árbol de pantano con raíces contrafuerte y barbas de musgo
export function drawSwampTree(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'swamp');
}

// Acacia de sabana/matorral con copa ancha y chata
export function drawAcacia(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'acacia');
}

// Pino de pisos irregulares (variante nevada para clima frío)
export function drawBigPine(ctx, x, y, s, snowy = false) {
  vgDrawSprite(ctx, x, y, s, snowy ? 'pineSnow' : 'pine');
}

// Palmera costera de tronco curvado con anillos, hojas en arco y cocos
export function drawBigPalm(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'palm');
}

// Cactus del desierto con dos brazos, espinas y flor
export function drawCactus(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'cactus');
}

// Juncos / cañas de pantano y costa fluvial
export function drawReeds(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'reeds');
}

// Arbusto de bayas (variante agotada: sin frutos y con ramitas peladas)
export function drawBerryBush(ctx, x, y, s, depleted = false) {
  vgDrawSprite(ctx, x, y, s, depleted ? 'bushDep' : 'bush');
}

// Ramita caída en el suelo
export function drawTwig(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'twig');
}

// Piedritas sueltas en el suelo
export function drawPebble(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'pebble');
}

// Tocón de árbol talado
export function drawStump(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'stump');
}

// Hongos de bosque/pantano
export function drawMushroom(ctx, x, y, s) {
  vgDrawSprite(ctx, x, y, s, 'mushroom');
}

// Roca / Peñasco: sprite pixel art 32×32 (ver bloque de montañas al final)
export function drawBoulder(ctx, x, y, s) {
  drawMountainBoulderSprite(ctx, x, y, s);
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
  const W = c.canvas.width;
  const H = c.canvas.height;
  const d = ctx.getImageData(0, 0, W, H).data;
  const a = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? 0 : d[(y * W + x) * 4 + 3];
  const pts = [];
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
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

// 5) Serpiente Venenosa: perfil largo (64×32) con cola que se enrosca y desenrosca.
// Cabeza y cuello se comparten entre fotogramas para mantener las proporciones.
function drawFaunaPixelSnakeHeadNeck(c, detail) {
  if (!detail) {
    // cuello levantado
    faunaPixelRect(c, 43, 19, 7, 8, '#4f7328');
    faunaPixelRect(c, 44, 15, 6, 5, '#5f8a2c');
    faunaPixelRect(c, 42, 24, 8, 4, '#3f6b24');
    faunaPixelRect(c, 43, 20, 2, 7, '#d9a441');
    // cabeza y hocico
    faunaPixelRect(c, 49, 9, 10, 7, '#5f8a2c');
    faunaPixelRect(c, 50, 8, 8, 2, '#7fa23a');
    faunaPixelRect(c, 57, 11, 5, 4, '#6f9a32');
    faunaPixelRect(c, 60, 11, 3, 2, '#3f6b24');
    faunaPixelRect(c, 51, 14, 9, 2, '#4f7328');
    faunaPixelRect(c, 53, 16, 8, 1, '#b5c94a');
    faunaPixelRect(c, 49, 10, 2, 4, '#3f6b24');
  } else {
    // vientre del cuello
    faunaPixelRect(c, 43, 20, 2, 2, '#f0c96a');
    faunaPixelRect(c, 43, 23, 2, 2, '#d9a441');
    faunaPixelRect(c, 43, 26, 2, 1, '#f0c96a');
    // cabeza: ceja, ojo, nariz, boca y lengua bífida
    faunaPixelRect(c, 51, 9, 4, 1, '#2f4a1e');
    faunaPixelRect(c, 54, 10, 2, 2, '#1a1a10');
    faunaPixelRect(c, 55, 10, 1, 1, '#ffd34d');
    faunaPixelRect(c, 54, 11, 1, 1, '#ffd34d');
    faunaPixelRect(c, 56, 9, 2, 2, '#d9d15a');
    faunaPixelRect(c, 50, 8, 2, 1, '#b5c94a');
    faunaPixelRect(c, 58, 12, 3, 1, '#7fa23a');
    faunaPixelRect(c, 60, 12, 1, 1, '#2f4a1e');
    faunaPixelRect(c, 58, 14, 4, 1, '#1f3d1b');
    faunaPixelRect(c, 59, 15, 1, 1, '#f2e6c4');
    faunaPixelRect(c, 61, 15, 1, 1, '#f2e6c4');
    faunaPixelRect(c, 61, 14, 2, 1, '#e23b2e');
    faunaPixelRect(c, 63, 13, 1, 1, '#e23b2e');
    faunaPixelRect(c, 63, 15, 1, 1, '#e23b2e');
  }
}

// Fotograma 0: en reposo, cola recogida en espiral a la izquierda.
function drawFaunaPixelSnake(c) {
  // cola enroscada
  faunaPixelRect(c, 2, 22, 2, 3, '#6f9a32');
  faunaPixelRect(c, 3, 20, 2, 3, '#b5c94a');
  faunaPixelRect(c, 4, 23, 5, 4, '#4f7328');
  faunaPixelRect(c, 6, 21, 8, 4, '#5f8a2c');
  faunaPixelRect(c, 10, 19, 7, 4, '#6f9a32');
  faunaPixelRect(c, 3, 26, 13, 4, '#2f4a1e');
  faunaPixelRect(c, 5, 25, 10, 3, '#3f6b24');
  faunaPixelRect(c, 7, 24, 7, 2, '#2f4a1e');
  // cuerpo largo
  faunaPixelRect(c, 14, 22, 31, 6, '#3f6b24');
  faunaPixelRect(c, 16, 21, 27, 3, '#5f8a2c');
  faunaPixelRect(c, 18, 20, 22, 2, '#6f9a32');
  faunaPixelRect(c, 16, 27, 27, 2, '#b5c94a');
  faunaPixelRect(c, 18, 28, 23, 1, '#d9d15a');
  faunaPixelRect(c, 43, 20, 6, 8, '#4f7328');
  drawFaunaPixelSnakeHeadNeck(c, false);
  addFaunaPixelOutline(c);
  // rombos del lomo
  faunaPixelRect(c, 20, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 26, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 32, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 38, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 22, 25, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 30, 24, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 38, 25, 2, 1, '#2f4a1e');
  // vientre segmentado
  faunaPixelRect(c, 18, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 24, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 30, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 36, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 22, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 28, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 34, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 40, 27, 1, 1, '#5a3a22');
  drawFaunaPixelSnakeHeadNeck(c, true);
}

// Fotograma 1: al avanzar, la cola se estira y ondula.
function drawFaunaPixelSnakeStretch(c) {
  // cola estirada en curva
  faunaPixelRect(c, 1, 27, 3, 2, '#6f9a32');
  faunaPixelRect(c, 1, 26, 5, 2, '#5f8a2c');
  faunaPixelRect(c, 2, 25, 2, 2, '#b5c94a');
  faunaPixelRect(c, 5, 24, 7, 4, '#3f6b24');
  faunaPixelRect(c, 7, 22, 8, 3, '#5f8a2c');
  faunaPixelRect(c, 11, 20, 8, 4, '#6f9a32');
  // cuerpo largo
  faunaPixelRect(c, 18, 22, 28, 6, '#3f6b24');
  faunaPixelRect(c, 20, 21, 25, 3, '#5f8a2c');
  faunaPixelRect(c, 24, 20, 20, 2, '#6f9a32');
  faunaPixelRect(c, 20, 27, 25, 2, '#b5c94a');
  faunaPixelRect(c, 22, 28, 21, 1, '#d9d15a');
  faunaPixelRect(c, 43, 20, 6, 8, '#4f7328');
  drawFaunaPixelSnakeHeadNeck(c, false);
  addFaunaPixelOutline(c);
  // rombos del lomo
  faunaPixelRect(c, 23, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 29, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 35, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 40, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 25, 25, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 33, 24, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 40, 25, 2, 1, '#2f4a1e');
  // vientre segmentado
  faunaPixelRect(c, 22, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 28, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 34, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 40, 27, 3, 1, '#f0c96a');
  faunaPixelRect(c, 26, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 32, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 38, 27, 1, 1, '#5a3a22');
  // cola: luz y anillo
  faunaPixelRect(c, 6, 24, 2, 1, '#b5c94a');
  faunaPixelRect(c, 12, 20, 2, 1, '#b5c94a');
  drawFaunaPixelSnakeHeadNeck(c, true);
}

// Fotograma 2: la cola vuelve a recogerse en espiral baja bajo el cuerpo.
function drawFaunaPixelSnakeCoil(c) {
  // cola recogida en un aro visible: espiral con hueco oscuro en el centro.
  faunaPixelRect(c, 3, 20, 11, 3, '#5f8a2c');
  faunaPixelRect(c, 1, 22, 4, 6, '#4f7328');
  faunaPixelRect(c, 2, 27, 10, 2, '#2f4a1e');
  faunaPixelRect(c, 11, 22, 4, 6, '#3f6b24');
  faunaPixelRect(c, 5, 22, 6, 4, '#1f3519');
  faunaPixelRect(c, 7, 23, 3, 2, '#142411');
  faunaPixelRect(c, 3, 19, 3, 2, '#b5c94a');
  faunaPixelRect(c, 7, 20, 4, 1, '#6f9a32');
  faunaPixelRect(c, 4, 24, 2, 2, '#5f8a2c');
  // cuerpo largo
  faunaPixelRect(c, 14, 22, 31, 6, '#3f6b24');
  faunaPixelRect(c, 16, 21, 27, 3, '#5f8a2c');
  faunaPixelRect(c, 20, 20, 20, 2, '#6f9a32');
  faunaPixelRect(c, 16, 27, 27, 2, '#b5c94a');
  faunaPixelRect(c, 18, 28, 23, 1, '#d9d15a');
  faunaPixelRect(c, 43, 20, 6, 8, '#4f7328');
  drawFaunaPixelSnakeHeadNeck(c, false);
  addFaunaPixelOutline(c);
  // rombos del lomo
  faunaPixelRect(c, 20, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 26, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 32, 22, 2, 2, '#b5c94a');
  faunaPixelRect(c, 38, 21, 2, 2, '#d9d15a');
  faunaPixelRect(c, 22, 25, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 30, 24, 2, 1, '#2f4a1e');
  faunaPixelRect(c, 38, 25, 2, 1, '#2f4a1e');
  // vientre segmentado
  faunaPixelRect(c, 18, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 24, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 30, 27, 4, 1, '#d9a441');
  faunaPixelRect(c, 36, 27, 4, 1, '#f0c96a');
  faunaPixelRect(c, 22, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 28, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 34, 27, 1, 1, '#5a3a22');
  faunaPixelRect(c, 40, 27, 1, 1, '#5a3a22');
  // espiral: luz interior
  faunaPixelRect(c, 5, 24, 2, 1, '#b5c94a');
  faunaPixelRect(c, 10, 22, 2, 1, '#d9d15a');
  drawFaunaPixelSnakeHeadNeck(c, true);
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

// 7) Yacaré de pantano: perfil largo (64×32) con cola extendida y dos pasos de marcha.
function drawFaunaPixelGatorWide(c, step) {
  const sb = step ? 2 : 0;
  // patas lejanas (más oscuras, detrás del cuerpo)
  faunaPixelRect(c, 20 + sb, 24, 3, 5, '#24351c');
  faunaPixelRect(c, 19 + sb, 29, 4, 2, '#1f2d16');
  faunaPixelRect(c, 40 - sb, 24, 3, 5, '#24351c');
  faunaPixelRect(c, 40 - sb, 29, 4, 2, '#1f2d16');
  // cola extendida
  faunaPixelRect(c, 1, 19, 4, 4, '#93b24a');
  faunaPixelRect(c, 1, 22, 3, 2, '#5f7f2a');
  faunaPixelRect(c, 4, 18, 6, 5, '#5f7f2a');
  faunaPixelRect(c, 8, 17, 8, 6, '#3f5a24');
  faunaPixelRect(c, 3, 23, 7, 2, '#b5c94a');
  faunaPixelRect(c, 2, 24, 8, 1, '#d9d15a');
  // placas de la cola
  faunaPixelRect(c, 6, 16, 3, 3, '#24351c');
  faunaPixelRect(c, 6, 15, 3, 1, '#93b24a');
  faunaPixelRect(c, 11, 15, 3, 3, '#24351c');
  faunaPixelRect(c, 11, 14, 3, 1, '#93b24a');
  // cuerpo
  faunaPixelRect(c, 15, 17, 30, 9, '#3f5a24');
  faunaPixelRect(c, 17, 16, 26, 4, '#5f7f2a');
  faunaPixelRect(c, 17, 24, 26, 2, '#b5c94a');
  faunaPixelRect(c, 19, 26, 22, 1, '#d9d15a');
  // patas cercanas
  faunaPixelRect(c, 24 - sb, 23, 4, 6, '#5f7f2a');
  faunaPixelRect(c, 23 - sb, 29, 5, 2, '#24351c');
  faunaPixelRect(c, 35 + sb, 23, 4, 6, '#5f7f2a');
  faunaPixelRect(c, 34 + sb, 29, 5, 2, '#24351c');
  // placas del lomo
  faunaPixelRect(c, 18, 15, 4, 3, '#24351c');
  faunaPixelRect(c, 18, 14, 4, 1, '#93b24a');
  faunaPixelRect(c, 24, 14, 4, 3, '#24351c');
  faunaPixelRect(c, 24, 13, 4, 1, '#93b24a');
  faunaPixelRect(c, 30, 15, 4, 3, '#24351c');
  faunaPixelRect(c, 30, 14, 4, 1, '#93b24a');
  faunaPixelRect(c, 36, 15, 3, 3, '#24351c');
  faunaPixelRect(c, 36, 14, 3, 1, '#93b24a');
  // cuello y cabeza
  faunaPixelRect(c, 41, 15, 7, 9, '#5f7f2a');
  faunaPixelRect(c, 42, 14, 5, 2, '#93b24a');
  faunaPixelRect(c, 43, 17, 3, 4, '#3f5a24');
  // hocico superior
  faunaPixelRect(c, 47, 14, 14, 5, '#5f7f2a');
  faunaPixelRect(c, 47, 13, 11, 1, '#93b24a');
  faunaPixelRect(c, 56, 14, 4, 2, '#3f5a24');
  // mandíbula inferior
  faunaPixelRect(c, 47, 19, 14, 3, '#3f5a24');
  faunaPixelRect(c, 49, 22, 11, 1, '#b5c94a');
  // dientes
  faunaPixelRect(c, 50, 18, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 53, 18, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 56, 18, 1, 2, '#f2e6c4');
  faunaPixelRect(c, 59, 18, 1, 2, '#f2e6c4');

  addFaunaPixelOutline(c);

  // ojo, ceja y fosa nasal
  faunaPixelRect(c, 49, 15, 3, 2, '#1f2d16');
  faunaPixelRect(c, 50, 15, 2, 1, '#ffb02e');
  faunaPixelRect(c, 50, 16, 1, 1, '#1a1a10');
  faunaPixelRect(c, 60, 15, 1, 1, '#1f2d16');
  faunaPixelRect(c, 48, 14, 4, 1, '#3f5a24');
  // escamas y luces del cuerpo
  faunaPixelRect(c, 17, 18, 2, 1, '#93b24a');
  faunaPixelRect(c, 22, 17, 2, 1, '#93b24a');
  faunaPixelRect(c, 28, 18, 2, 1, '#93b24a');
  faunaPixelRect(c, 34, 17, 2, 1, '#93b24a');
  faunaPixelRect(c, 39, 18, 2, 1, '#93b24a');
  faunaPixelRect(c, 20, 21, 2, 1, '#5f7f2a');
  faunaPixelRect(c, 27, 22, 2, 1, '#5f7f2a');
  faunaPixelRect(c, 33, 21, 2, 1, '#5f7f2a');
  faunaPixelRect(c, 38, 22, 2, 1, '#5f7f2a');
  // vientre segmentado
  faunaPixelRect(c, 20, 24, 3, 1, '#f0c96a');
  faunaPixelRect(c, 25, 24, 3, 1, '#f0c96a');
  faunaPixelRect(c, 30, 24, 3, 1, '#f0c96a');
  faunaPixelRect(c, 35, 24, 3, 1, '#f0c96a');
  faunaPixelRect(c, 40, 24, 2, 1, '#f0c96a');
  // boca y dientes
  faunaPixelRect(c, 48, 19, 13, 1, '#1f2d16');
  faunaPixelRect(c, 50, 20, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 53, 20, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 56, 20, 1, 1, '#f2e6c4');
  faunaPixelRect(c, 59, 20, 1, 1, '#f2e6c4');
  // garras
  faunaPixelRect(c, 23 - sb, 30, 1, 1, '#d9a441');
  faunaPixelRect(c, 26 - sb, 30, 1, 1, '#d9a441');
  faunaPixelRect(c, 34 + sb, 30, 1, 1, '#d9a441');
  faunaPixelRect(c, 37 + sb, 30, 1, 1, '#d9a441');
  // cola: luz y anillos
  faunaPixelRect(c, 2, 19, 2, 1, '#b5c94a');
  faunaPixelRect(c, 7, 17, 2, 1, '#93b24a');
  faunaPixelRect(c, 12, 18, 2, 1, '#93b24a');
}

function drawFaunaPixelGator(c) { drawFaunaPixelGatorWide(c, 0); }
function drawFaunaPixelGatorStep(c) { drawFaunaPixelGatorWide(c, 1); }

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
  snake: { E: [drawFaunaPixelSnake, drawFaunaPixelSnakeStretch, drawFaunaPixelSnakeCoil], S: drawFaunaPixelSnakeFront, N: drawFaunaPixelSnakeBack, wideE: 64 },
  boar: { E: drawFaunaPixelBoar, S: drawFaunaPixelBoarFront, N: drawFaunaPixelBoarBack },
  gator: { E: [drawFaunaPixelGator, drawFaunaPixelGatorStep], S: drawFaunaPixelGatorFront, N: drawFaunaPixelGatorBack, wideE: 64 },
  heron: { E: drawFaunaPixelHeron, S: drawFaunaPixelHeronFront, N: drawFaunaPixelHeronBack },
  penguin: { E: drawFaunaPixelPenguin, S: drawFaunaPixelPenguinFront, N: drawFaunaPixelPenguinBack },
  deer: { E: drawFaunaPixelDeer, S: drawFaunaPixelDeerFront, N: drawFaunaPixelDeerBack },
  goat: { E: drawFaunaPixelGoat, S: drawFaunaPixelGoatFront, N: drawFaunaPixelGoatBack },
  camel: { E: drawFaunaPixelCamel, S: drawFaunaPixelCamelFront, N: drawFaunaPixelCamelBack },
  crab: { E: drawFaunaPixelCrab, S: drawFaunaPixelCrabFront, N: drawFaunaPixelCrabBack },
  fish: { E: drawFaunaPixelFish, S: drawFaunaPixelFishFront, N: drawFaunaPixelFishBack },
};

const faunaPixelCache = {};
function getFaunaPixelSprite(key, view = 'E', frame = 0) {
  const entry = FAUNA_PIXEL_DRAWERS[key];
  if (!entry) return null;
  const raw = typeof entry === 'function' ? entry : (entry[view] || entry.E);
  const draw = Array.isArray(raw) ? raw[frame % raw.length] : raw;
  if (!draw) return null;
  const cacheKey = typeof entry === 'function' ? key : `${key}:${view}:${frame}`;
  if (faunaPixelCache[cacheKey]) return faunaPixelCache[cacheKey];
  const cv = document.createElement('canvas');
  cv.width = (entry && entry.wideE && view === 'E') ? entry.wideE : FAUNA_PIXEL_SIZE;
  cv.height = FAUNA_PIXEL_SIZE;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  draw(c);
  faunaPixelCache[cacheKey] = cv;
  return cv;
}

// Dibuja el sprite de fauna aprobado dentro del transform actual (posición, flip y filtro de golpe).
// Los perfiles anchos (yacaré y serpiente, 64×32) se centran en el tile y ocupan dos tiles de ancho.
function drawFaunaPixelSprite(ctx, species, s, dir = 'E', frame = 0) {
  const view = dir === 'N' ? 'N' : dir === 'S' ? 'S' : 'E';
  const spr = getFaunaPixelSprite(species, view, frame);
  if (!spr) return false;
  const scale = s / FAUNA_PIXEL_SIZE;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(spr, Math.round(-(spr.width * scale) / 2), Math.round(-29 * scale), spr.width * scale, s);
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
  // Perfil largo de yacaré y serpiente: sombra alargada y fotograma de marcha.
  const isLongProfile = isNewFauna && (animal.species === 'gator' || animal.species === 'snake') &&
    animal.dir !== 'N' && animal.dir !== 'S';
  const moveElapsed = animal.moveAnimStart ? nowFlash - animal.moveAnimStart : 9999;
  const isWalking = moveElapsed >= 0 && moveElapsed < Math.max(animal.moveAnimMs || 220, 420);
  let faunaFrame = 0;
  if (isLongProfile && isWalking) {
    if (animal.species === 'snake') faunaFrame = 1 + (Math.floor(moveElapsed / 150) % 2);
    else if (animal.species === 'gator') faunaFrame = Math.floor(moveElapsed / 200) % 2;
  }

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
      u * (isLongProfile ? 13.5 : (isNewFauna ? (isBoss ? 6.5 : (isNarrowQuadruped ? 3.5 : 5.2)) : 4)),
      u * (isLongProfile ? 2.2 : (isNewFauna ? (isBoss ? 2.2 : 1.8) : 1.5)),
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
    drawFaunaPixelSprite(ctx, animal.species, s, animal.dir, faunaFrame);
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

// Aldeanos caminantes pixel art 32x32 (4 facciones, 4 roles, 4 direcciones)
// Aldeanos caminantes pixel art 32x32: cuerpo base por facción, ropa y props por rol.
const VILLAGER_SPRITE_SIZE = 32;
const villagerSpriteCache = new Map();
const VILLAGER_PALETTES = {
  humans: {
    skin:'#d8b28a', skinL:'#edcba2', skinD:'#b88e69',
    hair:'#5a3a22', hairL:'#7c5230', hairD:'#3a2414',
    tunic:'#2a3766', tunicL:'#3c4e8b', tunicD:'#1c254a',
    pants:'#3d3a36', pantsL:'#57524a', boots:'#2a2520', bootsL:'#5a4a38', bootsD:'#1c1814',
    accent:'#b27a4a', accentL:'#d39a61', accentD:'#6b4b36',
    metal:'#8f958c', metalL:'#c9cfc5', metalD:'#4b534f',
    eye:'#182026', outline:'#0e141b',
    hood:'#1c254a', hoodL:'#2a3766', hoodD:'#141c3a',
    cap:'#c9b58a', capL:'#e7d7ae', capD:'#8a7654',
    cloth:'#5d7d48', clothL:'#88a45f', clothD:'#354f32', bone:'#e7d7ae'
  },
  elves: {
    skin:'#d6c9a4', skinL:'#eee3c0', skinD:'#b0a67f',
    hair:'#d9c88f', hairL:'#f0e3b0', hairD:'#a8996a',
    tunic:'#354f32', tunicL:'#5d7d48', tunicD:'#24361f',
    pants:'#3f5a34', pantsL:'#5d7d48', boots:'#4a3a28', bootsL:'#6b563c', bootsD:'#2a2016',
    accent:'#88a45f', accentL:'#b7cf85', accentD:'#4c6a3a',
    metal:'#b8c0a8', metalL:'#e2e8d5', metalD:'#6f7a64',
    eye:'#2f4a26', outline:'#0e141b',
    hood:'#24361f', hoodL:'#354f32', hoodD:'#162414',
    cap:'#5d7d48', capL:'#88a45f', capD:'#354f32',
    cloth:'#4ade80', clothL:'#86efac', clothD:'#166534', bone:'#e7d7ae'
  },
  orcs: {
    skin:'#7a9a3a', skinL:'#9cbc52', skinD:'#566e28',
    hair:'#1c1917', hairL:'#3a342c', hairD:'#0f0e0c',
    tunic:'#7c2d12', tunicL:'#c2410c', tunicD:'#4a1a0c',
    pants:'#3a2a22', pantsL:'#5a4032', boots:'#1c1917', bootsL:'#3a2a22', bootsD:'#0f0e0c',
    accent:'#b27a4a', accentL:'#d39a61', accentD:'#6b4b36',
    metal:'#676d67', metalL:'#8f958c', metalD:'#353c3a',
    eye:'#facc15', outline:'#17120d',
    hood:'#3a2a22', hoodL:'#5a3a2a', hoodD:'#1c1917',
    cap:'#4b534f', capL:'#8f958c', capD:'#242a28',
    cloth:'#88a45f', clothL:'#b7cf85', clothD:'#4c6a3a', bone:'#e7d7ae'
  },
  dwarves: {
    skin:'#d2a17b', skinL:'#e6bc95', skinD:'#ab7c58',
    hair:'#8a4b22', hairL:'#b86a35', hairD:'#4a2412',
    tunic:'#92400e', tunicL:'#b45309', tunicD:'#5c2a0a',
    pants:'#3d3a36', pantsL:'#57524a', boots:'#2a2520', bootsL:'#5a4a38', bootsD:'#1c1814',
    accent:'#d39a61', accentL:'#e8b85a', accentD:'#6b4b36',
    metal:'#8f958c', metalL:'#c9cfc5', metalD:'#4b534f',
    eye:'#182026', outline:'#0e141b',
    hood:'#353c3a', hoodL:'#4b534f', hoodD:'#242a28',
    cap:'#8f958c', capL:'#c9cfc5', capD:'#4b534f',
    cloth:'#88a45f', clothL:'#b7cf85', clothD:'#4c6a3a', bone:'#e7d7ae'
  }
};
const VILLAGER_ROLE_COLORS = {
  'Recolector': { sash:'#5d7d48', sashL:'#88a45f', sashD:'#354f32', basket:'#b27a4a', basketL:'#d39a61', basketD:'#6b4b36', herb:'#4ade80', herbL:'#86efac', berry:'#ef4444' },
  'Leñador': { vest:'#6b4b36', vestL:'#b27a4a', vestD:'#3d2a1c', band:'#b45309', bandL:'#d97706', handle:'#6b4b36', handleL:'#b27a4a' },
  'Vigía': { spear:'#6b4b36', spearL:'#b27a4a', pennant:'#e8b85a' },
  'Constructor': { apron:'#c9b58a', apronL:'#e7d7ae', apronD:'#8a7654', handle:'#6b4b36', handleL:'#b27a4a' }
};
function vbox(c, x, y, w, h, color) {
  c.fillStyle = color;
  c.fillRect(x, y, w, h);
}
function villagerOutline(src, color) {
  const out = document.createElement('canvas');
  out.width = VILLAGER_SPRITE_SIZE;
  out.height = VILLAGER_SPRITE_SIZE;
  const x = out.getContext('2d');
  x.imageSmoothingEnabled = false;
  x.drawImage(src, 0, 0);
  const img = x.getImageData(0, 0, VILLAGER_SPRITE_SIZE, VILLAGER_SPRITE_SIZE);
  const data = img.data;
  const copy = new Uint8ClampedArray(data);
  const alpha = (px, py) => (px < 0 || py < 0 || px >= VILLAGER_SPRITE_SIZE || py >= VILLAGER_SPRITE_SIZE)
    ? 0 : copy[(py * VILLAGER_SPRITE_SIZE + px) * 4 + 3];
  const rgb = [
    parseInt(color.slice(1, 3), 16),
    parseInt(color.slice(3, 5), 16),
    parseInt(color.slice(5, 7), 16)
  ];
  for (let py = 0; py < VILLAGER_SPRITE_SIZE; py++) {
    for (let px = 0; px < VILLAGER_SPRITE_SIZE; px++) {
      if (copy[(py * VILLAGER_SPRITE_SIZE + px) * 4 + 3] !== 0) continue;
      if (alpha(px - 1, py) || alpha(px + 1, py) || alpha(px, py - 1) || alpha(px, py + 1)) {
        const i = (py * VILLAGER_SPRITE_SIZE + px) * 4;
        data[i] = rgb[0]; data[i + 1] = rgb[1]; data[i + 2] = rgb[2]; data[i + 3] = 255;
      }
    }
  }
  x.putImageData(img, 0, 0);
  return out;
}
function drawVillagerLegs(c, pal, faction, view, frame) {
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  const legTop = isD ? 23 : 22;
  const bootTop = 26;
  const legH = bootTop - legTop;
  const bootH = isD ? 3 : 4;
  const w = isD || isO ? 4 : 3;
  const drawLeg = (x, lift) => {
    const top = legTop + lift;
    const lh = Math.max(1, legH - lift);
    vbox(c, x, top, w, lh, pal.pants);
    vbox(c, x, top, 1, Math.max(1, lh - 1), pal.pantsL);
    vbox(c, x + w - 1, top, 1, lh, pal.pants === pal.pantsL ? pal.pants : pal.pantsL);
    const bt = bootTop + lift;
    const bh = Math.max(1, bootH - lift);
    vbox(c, x, bt, w, bh, pal.boots);
    vbox(c, x, bt, w, 1, pal.bootsL);
    vbox(c, x, bt + bh - 1, Math.max(1, w - 1), 1, pal.bootsD);
  };
  if (view === 'E') {
    const backX = (isD ? 11 : 12) - frame;
    const frontX = (isD ? 16 : (isO ? 17 : 17)) + frame;
    drawLeg(backX, 0);
    drawLeg(frontX, frame ? 0 : 1);
    return;
  }
  const leftX = isD ? 11 : (isO ? 11 : 12);
  const rightX = isD ? 17 : (isO ? 18 : 17);
  drawLeg(leftX, frame ? 1 : 0);
  drawLeg(rightX, frame ? 0 : 1);
}
function drawVillagerBody(c, pal, faction, view) {
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  if (isD) {
    vbox(c, 6, 16, 4, 6, pal.tunic);
    vbox(c, 6, 16, 1, 4, pal.tunicL);
    vbox(c, 6, 22, 4, 1, pal.accentD);
    vbox(c, 22, 16, 4, 6, pal.tunic);
    vbox(c, 22, 16, 1, 4, pal.tunicL);
    vbox(c, 22, 22, 4, 1, pal.accentD);
    vbox(c, 9, 15, 14, 8, pal.tunic);
    vbox(c, 10, 16, 5, 5, pal.tunicL);
    vbox(c, 20, 16, 2, 6, pal.tunicD);
    vbox(c, 9, 21, 14, 2, pal.accentD);
    vbox(c, 15, 21, 2, 2, pal.accentL);
    vbox(c, 14, 13, 4, 2, pal.skinD);
    vbox(c, 6, 22, 4, 2, pal.skin);
    vbox(c, 6, 23, 4, 1, pal.skinD);
    vbox(c, 22, 22, 4, 2, pal.skin);
    vbox(c, 22, 23, 4, 1, pal.skinD);
    vbox(c, view === 'N' ? 15 : 14, 15, view === 'N' ? 1 : 4, view === 'N' ? 5 : 1, view === 'N' ? pal.tunicD : pal.accentL);
    if (view === 'N') vbox(c, 15, 16, 1, 5, pal.tunicD);
    return;
  }
  if (isO) {
    vbox(c, 7, 14, 3, 7, pal.skin);
    vbox(c, 7, 14, 1, 4, pal.skinL);
    vbox(c, 7, 18, 3, 2, pal.accentD);
    vbox(c, 7, 18, 3, 1, pal.accent);
    vbox(c, 22, 14, 3, 7, pal.skin);
    vbox(c, 22, 14, 1, 4, pal.skinL);
    vbox(c, 22, 18, 3, 2, pal.accentD);
    vbox(c, 22, 18, 3, 1, pal.accent);
    vbox(c, 10, 13, 12, 9, pal.tunic);
    vbox(c, 11, 14, 5, 6, pal.tunicL);
    vbox(c, 19, 14, 2, 7, pal.tunicD);
    vbox(c, 10, 20, 12, 2, pal.accentD);
    vbox(c, 15, 20, 2, 2, pal.accentL);
    vbox(c, 12, 15, 2, 1, pal.accent);
    vbox(c, 14, 16, 2, 1, pal.accent);
    vbox(c, 16, 17, 2, 1, pal.accent);
    vbox(c, 18, 18, 2, 1, pal.accent);
    vbox(c, 14, 12, 4, 2, pal.skinD);
    vbox(c, 7, 21, 3, 3, pal.skin);
    vbox(c, 7, 23, 3, 1, pal.skinD);
    vbox(c, 22, 21, 3, 3, pal.skin);
    vbox(c, 22, 23, 3, 1, pal.skinD);
    if (view === 'N') {
      vbox(c, 15, 14, 2, 6, pal.tunicD);
    } else {
      vbox(c, 13, 13, 6, 1, pal.accentD);
      vbox(c, 15, 14, 2, 1, pal.bone);
    }
    return;
  }
  vbox(c, 8, 15, 3, 6, pal.tunic);
  vbox(c, 8, 15, 1, 4, pal.tunicL);
  vbox(c, 8, 20, 3, 1, pal.accent);
  vbox(c, 21, 15, 3, 6, pal.tunic);
  vbox(c, 21, 15, 1, 4, pal.tunicL);
  vbox(c, 21, 20, 3, 1, pal.accent);
  vbox(c, 11, 14, 10, 8, pal.tunic);
  vbox(c, 12, 15, 4, 5, pal.tunicL);
  vbox(c, 18, 15, 2, 6, pal.tunicD);
  vbox(c, 11, 20, 10, 2, pal.accentD);
  vbox(c, 15, 20, 2, 2, pal.accentL);
  vbox(c, 14, 12, 4, 2, pal.skinD);
  vbox(c, 8, 21, 3, 2, pal.skin);
  vbox(c, 8, 22, 3, 1, pal.skinD);
  vbox(c, 21, 21, 3, 2, pal.skin);
  vbox(c, 21, 22, 3, 1, pal.skinD);
  if (view === 'N') {
    vbox(c, 15, 15, 1, 5, pal.tunicD);
  } else {
    vbox(c, 13, 14, 5, 1, pal.tunicL);
  }
}
function drawVillagerBodyE(c, pal, faction) {
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  if (isD) {
    vbox(c, 8, 16, 3, 5, pal.tunic);
    vbox(c, 8, 16, 1, 4, pal.tunicL);
    vbox(c, 8, 21, 3, 1, pal.accentD);
    vbox(c, 11, 15, 10, 8, pal.tunic);
    vbox(c, 14, 16, 5, 5, pal.tunicL);
    vbox(c, 11, 16, 2, 6, pal.tunicD);
    vbox(c, 11, 21, 10, 2, pal.accentD);
    vbox(c, 17, 21, 2, 2, pal.accentL);
    vbox(c, 18, 16, 3, 6, pal.tunic);
    vbox(c, 19, 16, 2, 4, pal.tunicL);
    vbox(c, 18, 22, 4, 1, pal.accentD);
    vbox(c, 15, 13, 4, 2, pal.skinD);
    vbox(c, 19, 22, 3, 2, pal.skin);
    vbox(c, 19, 23, 3, 1, pal.skinD);
    vbox(c, 8, 21, 3, 2, pal.skin);
    vbox(c, 8, 22, 3, 1, pal.skinD);
    return;
  }
  if (isO) {
    vbox(c, 10, 14, 3, 7, pal.skin);
    vbox(c, 10, 14, 1, 4, pal.skinL);
    vbox(c, 10, 18, 3, 2, pal.accentD);
    vbox(c, 10, 18, 3, 1, pal.accent);
    vbox(c, 12, 13, 10, 9, pal.tunic);
    vbox(c, 15, 14, 5, 6, pal.tunicL);
    vbox(c, 12, 14, 2, 7, pal.tunicD);
    vbox(c, 12, 20, 10, 2, pal.accentD);
    vbox(c, 17, 20, 2, 2, pal.accentL);
    vbox(c, 15, 15, 2, 1, pal.accent);
    vbox(c, 17, 16, 2, 1, pal.accent);
    vbox(c, 19, 17, 2, 1, pal.accent);
    vbox(c, 19, 14, 3, 7, pal.tunic);
    vbox(c, 20, 14, 2, 4, pal.tunicL);
    vbox(c, 19, 21, 4, 1, pal.accentD);
    vbox(c, 16, 12, 4, 2, pal.skinD);
    vbox(c, 20, 21, 3, 3, pal.skin);
    vbox(c, 20, 23, 3, 1, pal.skinD);
    vbox(c, 10, 21, 3, 3, pal.skin);
    vbox(c, 10, 23, 3, 1, pal.skinD);
    return;
  }
  vbox(c, 11, 15, 3, 6, pal.tunic);
  vbox(c, 11, 15, 1, 4, pal.tunicL);
  vbox(c, 11, 20, 3, 1, pal.accent);
  vbox(c, 13, 14, 8, 8, pal.tunic);
  vbox(c, 16, 15, 4, 5, pal.tunicL);
  vbox(c, 13, 15, 2, 6, pal.tunicD);
  vbox(c, 13, 20, 8, 2, pal.accentD);
  vbox(c, 17, 20, 2, 2, pal.accentL);
  vbox(c, 18, 15, 3, 6, pal.tunic);
  vbox(c, 19, 15, 2, 4, pal.tunicL);
  vbox(c, 18, 20, 3, 1, pal.accent);
  vbox(c, 15, 12, 4, 2, pal.skinD);
  vbox(c, 19, 21, 3, 2, pal.skin);
  vbox(c, 19, 22, 3, 1, pal.skinD);
  vbox(c, 11, 21, 3, 2, pal.skin);
  vbox(c, 11, 22, 3, 1, pal.skinD);
}
function drawVillagerHeadFrontBack(c, pal, faction, view) {
  const back = view === 'N';
  if (faction === 'dwarves') {
    vbox(c, 9, 11, 2, 2, pal.skinD);
    vbox(c, 21, 11, 2, 2, pal.skinD);
    vbox(c, 11, 8, 10, 7, back ? pal.skinD : pal.skin);
    if (!back) {
      vbox(c, 12, 9, 4, 4, pal.skinL);
      vbox(c, 19, 10, 2, 4, pal.skinD);
      vbox(c, 14, 11, 1, 1, pal.eye);
      vbox(c, 17, 11, 1, 1, pal.eye);
      vbox(c, 15, 12, 2, 1, pal.skinD);
    }
    vbox(c, 10, 7, 12, 2, pal.hair);
    vbox(c, 11, 6, 10, 1, pal.hair);
    vbox(c, 10, 9, 1, 3, pal.hair);
    vbox(c, 21, 9, 1, 3, pal.hair);
    vbox(c, 13, 7, 4, 1, pal.hairL);
    vbox(c, 18, 7, 3, 1, pal.hairD);
    if (back) {
      vbox(c, 12, 9, 8, 5, pal.hair);
      vbox(c, 13, 9, 3, 1, pal.hairL);
      vbox(c, 17, 10, 2, 3, pal.hairD);
      vbox(c, 10, 12, 2, 3, pal.hair);
      vbox(c, 20, 12, 2, 3, pal.hair);
      vbox(c, 14, 14, 4, 2, pal.skinD);
    } else {
      vbox(c, 11, 13, 10, 2, pal.hair);
      vbox(c, 12, 15, 8, 4, pal.hair);
      vbox(c, 13, 19, 6, 2, pal.hair);
      vbox(c, 14, 21, 4, 1, pal.hairD);
      vbox(c, 12, 14, 3, 1, pal.hairL);
      vbox(c, 17, 15, 2, 2, pal.hairL);
      vbox(c, 15, 15, 1, 6, pal.hairD);
      vbox(c, 15, 18, 2, 2, pal.accentL);
    }
    return;
  }
  if (faction === 'orcs') {
    vbox(c, 11, 7, 1, 3, pal.skinD);
    vbox(c, 10, 6, 1, 2, pal.skin);
    vbox(c, 21, 7, 1, 3, pal.skinD);
    vbox(c, 22, 6, 1, 2, pal.skin);
    vbox(c, 12, 4, 9, 9, back ? pal.skinD : pal.skin);
    if (!back) {
      vbox(c, 13, 5, 4, 4, pal.skinL);
      vbox(c, 19, 8, 2, 4, pal.skinD);
      vbox(c, 13, 8, 3, 1, pal.skinD);
      vbox(c, 17, 8, 3, 1, pal.skinD);
      vbox(c, 14, 8, 1, 1, pal.eye);
      vbox(c, 18, 8, 1, 1, pal.eye);
      vbox(c, 16, 9, 1, 2, pal.skinD);
      vbox(c, 13, 11, 1, 2, pal.bone);
      vbox(c, 18, 11, 1, 2, pal.bone);
      vbox(c, 13, 11, 8, 2, pal.skinD);
      vbox(c, 14, 12, 6, 1, pal.skin);
      vbox(c, 13, 11, 1, 2, pal.bone);
      vbox(c, 18, 11, 1, 2, pal.bone);
    } else {
      vbox(c, 13, 5, 5, 4, pal.skinD);
      vbox(c, 13, 11, 7, 1, pal.skinD);
    }
    vbox(c, 12, 4, 9, 2, pal.hair);
    vbox(c, 15, 2, 3, 2, pal.hair);
    vbox(c, 16, 2, 1, 1, pal.hairL);
    vbox(c, 16, 4, 1, 1, pal.accentL);
    return;
  }
  if (back) {
    vbox(c, 11, 9, 1, 2, pal.skinD);
    vbox(c, 19, 9, 1, 2, pal.skinD);
    vbox(c, 12, 6, 7, 6, pal.skinD);
    vbox(c, 11, 4, 9, 3, pal.hair);
    vbox(c, 12, 3, 7, 1, pal.hair);
    vbox(c, 12, 7, 7, 4, pal.hair);
    vbox(c, 13, 7, 3, 1, pal.hairL);
    vbox(c, 17, 8, 2, 2, pal.hairD);
    vbox(c, 11, 7, 1, 5, pal.hair);
    vbox(c, 19, 7, 1, 5, pal.hair);
    vbox(c, 13, 5, 3, 1, pal.hairL);
    vbox(c, 17, 5, 2, 1, pal.hairD);
    vbox(c, 14, 12, 4, 2, pal.skinD);
    if (faction === 'elves') {
      vbox(c, 10, 8, 2, 7, pal.hair);
      vbox(c, 19, 8, 2, 7, pal.hair);
      vbox(c, 10, 9, 1, 4, pal.hairL);
      vbox(c, 20, 10, 1, 4, pal.hairD);
      vbox(c, 14, 12, 4, 4, pal.hairD);
      vbox(c, 15, 13, 2, 3, pal.hair);
      vbox(c, 10, 8, 1, 2, pal.skinD);
      vbox(c, 9, 7, 1, 1, pal.skin);
      vbox(c, 20, 8, 1, 2, pal.skinD);
      vbox(c, 21, 7, 1, 1, pal.skin);
    }
    return;
  }
  if (faction === 'elves') {
    vbox(c, 11, 8, 1, 3, pal.skinD);
    vbox(c, 10, 7, 1, 2, pal.skin);
    vbox(c, 19, 8, 1, 3, pal.skinD);
    vbox(c, 20, 7, 1, 2, pal.skin);
  } else {
    vbox(c, 11, 9, 1, 2, pal.skinD);
    vbox(c, 19, 9, 1, 2, pal.skinD);
  }
  vbox(c, 14, 12, 4, 2, pal.skinD);
  vbox(c, 12, 5, 7, 8, pal.skin);
  vbox(c, 13, 6, 3, 4, pal.skinL);
  vbox(c, 18, 9, 1, 4, pal.skinD);
  vbox(c, 12, 11, 7, 2, pal.skin);
  vbox(c, 14, 9, 1, 1, pal.eye);
  vbox(c, 17, 9, 1, 1, pal.eye);
  vbox(c, 15, 11, 2, 1, pal.skinD);
  vbox(c, 11, 4, 9, 3, pal.hair);
  vbox(c, 12, 3, 7, 1, pal.hair);
  vbox(c, 11, 7, 1, 3, pal.hair);
  vbox(c, 19, 7, 1, 3, pal.hair);
  vbox(c, 13, 5, 3, 1, pal.hairL);
  vbox(c, 17, 5, 2, 1, pal.hairD);
  if (faction === 'elves') {
    vbox(c, 10, 8, 2, 7, pal.hair);
    vbox(c, 19, 8, 2, 7, pal.hair);
    vbox(c, 10, 9, 1, 4, pal.hairL);
    vbox(c, 20, 10, 1, 4, pal.hairD);
    vbox(c, 11, 14, 2, 2, pal.hairD);
    vbox(c, 19, 14, 2, 2, pal.hairD);
  }
}
function drawVillagerHeadE(c, pal, faction) {
  if (faction === 'dwarves') {
    vbox(c, 11, 11, 2, 2, pal.skinD);
    vbox(c, 13, 8, 9, 7, pal.skin);
    vbox(c, 14, 9, 4, 4, pal.skinL);
    vbox(c, 20, 10, 2, 4, pal.skinD);
    vbox(c, 22, 11, 1, 2, pal.skin);
    vbox(c, 22, 12, 1, 1, pal.skinD);
    vbox(c, 19, 11, 1, 1, pal.eye);
    vbox(c, 11, 7, 11, 2, pal.hair);
    vbox(c, 12, 6, 9, 1, pal.hair);
    vbox(c, 10, 9, 2, 4, pal.hair);
    vbox(c, 13, 7, 4, 1, pal.hairL);
    vbox(c, 18, 7, 3, 1, pal.hairD);
    vbox(c, 14, 13, 8, 2, pal.hair);
    vbox(c, 15, 15, 7, 4, pal.hair);
    vbox(c, 17, 19, 5, 2, pal.hair);
    vbox(c, 19, 21, 3, 1, pal.hairD);
    vbox(c, 15, 14, 3, 1, pal.hairL);
    vbox(c, 19, 15, 2, 2, pal.hairL);
    vbox(c, 18, 15, 1, 6, pal.hairD);
    vbox(c, 16, 18, 2, 2, pal.accentL);
    return;
  }
  if (faction === 'orcs') {
    vbox(c, 12, 7, 2, 3, pal.skinD);
    vbox(c, 11, 6, 1, 2, pal.skin);
    vbox(c, 14, 4, 8, 9, pal.skin);
    vbox(c, 15, 5, 4, 4, pal.skinL);
    vbox(c, 20, 8, 2, 4, pal.skinD);
    vbox(c, 21, 9, 2, 3, pal.skin);
    vbox(c, 22, 11, 1, 2, pal.skinD);
    vbox(c, 15, 11, 7, 2, pal.skinD);
    vbox(c, 16, 12, 5, 1, pal.skin);
    vbox(c, 18, 8, 3, 1, pal.skinD);
    vbox(c, 19, 8, 1, 1, pal.eye);
    vbox(c, 21, 11, 1, 2, pal.bone);
    vbox(c, 13, 4, 7, 2, pal.hair);
    vbox(c, 15, 2, 4, 2, pal.hair);
    vbox(c, 16, 2, 2, 1, pal.hairL);
    vbox(c, 16, 4, 1, 1, pal.accentL);
    return;
  }
  if (faction === 'elves') {
    vbox(c, 13, 8, 2, 2, pal.skinD);
    vbox(c, 12, 7, 1, 1, pal.skin);
  } else {
    vbox(c, 14, 9, 1, 2, pal.skinD);
  }
  vbox(c, 14, 5, 7, 8, pal.skin);
  vbox(c, 15, 6, 3, 4, pal.skinL);
  vbox(c, 19, 9, 2, 4, pal.skinD);
  vbox(c, 21, 9, 1, 2, pal.skin);
  vbox(c, 21, 11, 1, 1, pal.skinD);
  vbox(c, 18, 9, 1, 1, pal.eye);
  vbox(c, 19, 11, 2, 1, pal.skinD);
  vbox(c, 12, 4, 8, 3, pal.hair);
  vbox(c, 13, 3, 6, 1, pal.hair);
  vbox(c, 11, 7, 3, 4, pal.hair);
  vbox(c, 13, 7, 1, 3, pal.hairD);
  vbox(c, 14, 5, 3, 1, pal.hairL);
  vbox(c, 17, 5, 2, 1, pal.hairD);
  if (faction === 'elves') {
    vbox(c, 10, 8, 2, 8, pal.hair);
    vbox(c, 11, 9, 1, 5, pal.hairL);
    vbox(c, 12, 14, 2, 2, pal.hairD);
  }
}
function drawVillagerRoleClothesFrontBack(c, pal, faction, role, view) {
  const rc = VILLAGER_ROLE_COLORS[role] || VILLAGER_ROLE_COLORS['Recolector'];
  const back = view === 'N';
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  if (role === 'Recolector') {
    if (isD) {
      vbox(c, 13, 15, 7, 2, rc.sash);
      vbox(c, 14, 15, 4, 1, rc.sashL);
      vbox(c, 19, 16, 1, 1, rc.sashD);
    } else if (isO) {
      vbox(c, 13, 13, 6, 2, rc.sash);
      vbox(c, 14, 13, 3, 1, rc.sashL);
      vbox(c, 18, 14, 1, 1, rc.sashD);
    } else {
      vbox(c, 12, 14, 7, 2, rc.sash);
      vbox(c, 13, 14, 4, 1, rc.sashL);
      vbox(c, 18, 15, 1, 1, rc.sashD);
    }
    return;
  }
  if (role === 'Leñador') {
    if (isD) {
      vbox(c, 9, 16, 3, 5, rc.vest);
      vbox(c, 10, 16, 1, 3, rc.vestL);
      vbox(c, 20, 16, 3, 5, rc.vest);
      vbox(c, 22, 16, 1, 5, rc.vestD);
      vbox(c, 10, 9, 12, 1, rc.band);
      vbox(c, 12, 9, 4, 1, rc.bandL);
    } else if (isO) {
      vbox(c, 10, 14, 3, 6, rc.vest);
      vbox(c, 11, 14, 1, 4, rc.vestL);
      vbox(c, 19, 14, 3, 6, rc.vest);
      vbox(c, 21, 14, 1, 6, rc.vestD);
      vbox(c, 12, 5, 8, 1, rc.band);
      vbox(c, 14, 5, 3, 1, rc.bandL);
    } else {
      vbox(c, 11, 15, 2, 5, rc.vest);
      vbox(c, 11, 15, 1, 3, rc.vestL);
      vbox(c, 19, 15, 2, 5, rc.vest);
      vbox(c, 20, 15, 1, 5, rc.vestD);
      vbox(c, 11, 6, 8, 1, rc.band);
      vbox(c, 13, 6, 3, 1, rc.bandL);
    }
    return;
  }
  if (role === 'Vigía') {
    if (isD) {
      if (back) {
        vbox(c, 9, 6, 14, 9, pal.hood);
        vbox(c, 11, 5, 8, 1, pal.hoodD);
        vbox(c, 10, 7, 3, 7, pal.hoodL);
        vbox(c, 21, 8, 1, 6, pal.hoodD);
        vbox(c, 8, 15, 16, 7, pal.hood);
        vbox(c, 9, 16, 3, 5, pal.hoodL);
        vbox(c, 21, 16, 1, 5, pal.hoodD);
        vbox(c, 8, 21, 16, 1, pal.hoodD);
      } else {
        vbox(c, 9, 6, 14, 2, pal.hood);
        vbox(c, 11, 5, 8, 1, pal.hoodD);
        vbox(c, 9, 8, 2, 8, pal.hood);
        vbox(c, 21, 8, 2, 8, pal.hood);
        vbox(c, 9, 14, 3, 2, pal.hood);
        vbox(c, 20, 14, 3, 2, pal.hood);
        vbox(c, 10, 7, 3, 1, pal.hoodL);
        vbox(c, 7, 15, 2, 5, pal.hood);
        vbox(c, 22, 15, 2, 5, pal.hood);
        vbox(c, 7, 15, 1, 3, pal.hoodL);
      }
    } else if (isO) {
      if (back) {
        vbox(c, 10, 3, 12, 10, pal.hood);
        vbox(c, 13, 2, 7, 1, pal.hoodD);
        vbox(c, 11, 4, 3, 8, pal.hoodL);
        vbox(c, 20, 5, 1, 7, pal.hoodD);
        vbox(c, 9, 13, 12, 8, pal.hood);
        vbox(c, 10, 14, 3, 6, pal.hoodL);
        vbox(c, 20, 14, 1, 6, pal.hoodD);
        vbox(c, 9, 20, 12, 1, pal.hoodD);
      } else {
        vbox(c, 11, 3, 11, 2, pal.hood);
        vbox(c, 13, 2, 7, 1, pal.hoodD);
        vbox(c, 10, 5, 2, 8, pal.hood);
        vbox(c, 21, 5, 2, 8, pal.hood);
        vbox(c, 10, 12, 4, 2, pal.hood);
        vbox(c, 18, 12, 4, 2, pal.hood);
        vbox(c, 12, 4, 3, 1, pal.hoodL);
        vbox(c, 8, 13, 2, 5, pal.hood);
        vbox(c, 21, 13, 2, 5, pal.hood);
        vbox(c, 8, 13, 1, 3, pal.hoodL);
      }
    } else {
      if (back) {
        vbox(c, 10, 4, 10, 9, pal.hood);
        vbox(c, 12, 3, 6, 1, pal.hoodD);
        vbox(c, 11, 5, 2, 7, pal.hoodL);
        vbox(c, 19, 6, 1, 6, pal.hoodD);
        vbox(c, 10, 14, 10, 8, pal.hood);
        vbox(c, 11, 15, 3, 6, pal.hoodL);
        vbox(c, 19, 15, 1, 6, pal.hoodD);
        vbox(c, 10, 21, 10, 1, pal.hoodD);
      } else {
        vbox(c, 10, 4, 10, 2, pal.hood);
        vbox(c, 12, 3, 6, 1, pal.hoodD);
        vbox(c, 10, 6, 2, 7, pal.hood);
        vbox(c, 19, 6, 2, 7, pal.hood);
        vbox(c, 10, 12, 3, 2, pal.hood);
        vbox(c, 18, 12, 3, 2, pal.hood);
        vbox(c, 11, 5, 3, 1, pal.hoodL);
        vbox(c, 9, 14, 2, 4, pal.hood);
        vbox(c, 20, 14, 2, 4, pal.hood);
        vbox(c, 9, 14, 1, 3, pal.hoodL);
      }
    }
    return;
  }
  if (role === 'Constructor') {
    if (isD) {
      vbox(c, 10, 6, 12, 3, pal.cap);
      vbox(c, 11, 5, 10, 1, pal.capL);
      vbox(c, 9, 9, 14, 1, pal.capD);
      vbox(c, 13, 7, 3, 1, pal.capL);
      if (back) {
        vbox(c, 9, 21, 14, 2, rc.apronD);
        vbox(c, 15, 21, 2, 2, rc.apronL);
        vbox(c, 17, 19, 3, 3, rc.apron);
      } else {
        vbox(c, 13, 15, 2, 2, rc.apronD);
        vbox(c, 18, 15, 2, 2, rc.apronD);
        vbox(c, 11, 16, 10, 9, rc.apron);
        vbox(c, 12, 17, 4, 5, rc.apronL);
        vbox(c, 19, 17, 1, 7, rc.apronD);
        vbox(c, 14, 20, 3, 2, rc.apronD);
      }
    } else if (isO) {
      vbox(c, 11, 3, 10, 3, pal.cap);
      vbox(c, 12, 2, 8, 1, pal.capL);
      vbox(c, 10, 6, 12, 1, pal.capD);
      vbox(c, 13, 4, 3, 1, pal.capL);
      if (back) {
        vbox(c, 10, 20, 12, 2, rc.apronD);
        vbox(c, 15, 20, 2, 2, rc.apronL);
        vbox(c, 17, 18, 3, 3, rc.apron);
      } else {
        vbox(c, 12, 14, 2, 2, rc.apronD);
        vbox(c, 18, 14, 2, 2, rc.apronD);
        vbox(c, 11, 16, 10, 8, rc.apron);
        vbox(c, 12, 17, 4, 5, rc.apronL);
        vbox(c, 19, 17, 1, 7, rc.apronD);
        vbox(c, 14, 20, 3, 2, rc.apronD);
      }
    } else {
      vbox(c, 11, 3, 8, 3, pal.cap);
      vbox(c, 12, 2, 6, 1, pal.capL);
      vbox(c, 10, 6, 10, 1, pal.capD);
      vbox(c, 12, 4, 3, 1, pal.capL);
      if (back) {
        vbox(c, 11, 20, 10, 2, rc.apronD);
        vbox(c, 14, 20, 2, 2, rc.apronL);
        vbox(c, 16, 18, 3, 3, rc.apron);
        vbox(c, 17, 19, 1, 1, rc.apronD);
      } else {
        vbox(c, 12, 15, 2, 2, rc.apronD);
        vbox(c, 18, 15, 2, 2, rc.apronD);
        vbox(c, 12, 16, 7, 8, rc.apron);
        vbox(c, 13, 17, 3, 5, rc.apronL);
        vbox(c, 18, 17, 1, 7, rc.apronD);
        vbox(c, 14, 20, 3, 2, rc.apronD);
      }
    }
  }
}
function drawVillagerRoleClothesE(c, pal, faction, role) {
  const rc = VILLAGER_ROLE_COLORS[role] || VILLAGER_ROLE_COLORS['Recolector'];
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  if (role === 'Recolector') {
    if (isD) {
      vbox(c, 13, 15, 7, 2, rc.sash);
      vbox(c, 14, 15, 4, 1, rc.sashL);
    } else if (isO) {
      vbox(c, 14, 13, 6, 2, rc.sash);
      vbox(c, 15, 13, 3, 1, rc.sashL);
    } else {
      vbox(c, 14, 14, 5, 2, rc.sash);
      vbox(c, 15, 14, 3, 1, rc.sashL);
      vbox(c, 18, 15, 1, 1, rc.sashD);
    }
    return;
  }
  if (role === 'Leñador') {
    if (isD) {
      vbox(c, 11, 16, 3, 5, rc.vest);
      vbox(c, 12, 16, 1, 3, rc.vestL);
      vbox(c, 20, 16, 2, 5, rc.vest);
      vbox(c, 21, 16, 1, 5, rc.vestD);
      vbox(c, 11, 9, 11, 1, rc.band);
      vbox(c, 13, 9, 4, 1, rc.bandL);
    } else if (isO) {
      vbox(c, 12, 14, 3, 6, rc.vest);
      vbox(c, 13, 14, 1, 4, rc.vestL);
      vbox(c, 20, 14, 2, 6, rc.vest);
      vbox(c, 21, 14, 1, 6, rc.vestD);
      vbox(c, 13, 5, 7, 1, rc.band);
      vbox(c, 15, 5, 3, 1, rc.bandL);
    } else {
      vbox(c, 13, 15, 2, 5, rc.vest);
      vbox(c, 13, 15, 1, 3, rc.vestL);
      vbox(c, 19, 15, 2, 5, rc.vest);
      vbox(c, 20, 15, 1, 5, rc.vestD);
      vbox(c, 13, 6, 7, 1, rc.band);
      vbox(c, 15, 6, 3, 1, rc.bandL);
    }
    return;
  }
  if (role === 'Vigía') {
    if (isD) {
      vbox(c, 10, 6, 10, 2, pal.hood);
      vbox(c, 11, 5, 7, 1, pal.hoodD);
      vbox(c, 9, 8, 3, 8, pal.hood);
      vbox(c, 10, 7, 2, 1, pal.hoodL);
      vbox(c, 10, 14, 7, 2, pal.hood);
      vbox(c, 9, 15, 3, 7, pal.hood);
      vbox(c, 9, 16, 1, 5, pal.hoodL);
    } else if (isO) {
      vbox(c, 12, 3, 9, 2, pal.hood);
      vbox(c, 13, 2, 6, 1, pal.hoodD);
      vbox(c, 11, 5, 3, 8, pal.hood);
      vbox(c, 12, 4, 2, 1, pal.hoodL);
      vbox(c, 12, 12, 8, 2, pal.hood);
      vbox(c, 11, 13, 3, 8, pal.hood);
      vbox(c, 11, 14, 1, 6, pal.hoodL);
    } else {
      vbox(c, 11, 4, 8, 2, pal.hood);
      vbox(c, 12, 3, 5, 1, pal.hoodD);
      vbox(c, 10, 6, 3, 7, pal.hood);
      vbox(c, 11, 5, 2, 1, pal.hoodL);
      vbox(c, 11, 12, 6, 2, pal.hood);
      vbox(c, 10, 14, 3, 8, pal.hood);
      vbox(c, 10, 15, 1, 6, pal.hoodL);
      vbox(c, 10, 21, 3, 1, pal.hoodD);
    }
    return;
  }
  if (role === 'Constructor') {
    if (isD) {
      vbox(c, 12, 6, 11, 3, pal.cap);
      vbox(c, 13, 5, 9, 1, pal.capL);
      vbox(c, 11, 9, 13, 1, pal.capD);
      vbox(c, 14, 14, 2, 3, rc.apronD);
      vbox(c, 15, 16, 6, 9, rc.apron);
      vbox(c, 16, 17, 3, 5, rc.apronL);
      vbox(c, 20, 17, 1, 7, rc.apronD);
    } else if (isO) {
      vbox(c, 14, 3, 9, 3, pal.cap);
      vbox(c, 15, 2, 7, 1, pal.capL);
      vbox(c, 14, 6, 10, 1, pal.capD);
      vbox(c, 15, 14, 2, 3, rc.apronD);
      vbox(c, 16, 16, 6, 8, rc.apron);
      vbox(c, 17, 17, 3, 5, rc.apronL);
      vbox(c, 21, 17, 1, 7, rc.apronD);
    } else {
      vbox(c, 13, 3, 8, 3, pal.cap);
      vbox(c, 14, 2, 6, 1, pal.capL);
      vbox(c, 13, 6, 9, 1, pal.capD);
      vbox(c, 14, 4, 3, 1, pal.capL);
      vbox(c, 15, 14, 2, 3, rc.apronD);
      vbox(c, 16, 16, 5, 8, rc.apron);
      vbox(c, 17, 17, 2, 5, rc.apronL);
      vbox(c, 20, 17, 1, 7, rc.apronD);
    }
  }
}
const VILLAGER_ROLE_ALIASES = {
  'Guardia': 'Vigía', 'Guardia Enano': 'Vigía', 'Guardia Silvano': 'Vigía', 'Guardia de Costa': 'Vigía',
  'Centinela': 'Vigía', 'Explorador': 'Vigía', 'Arquero Elfo': 'Vigía',
  'Minero': 'Constructor', 'Forjador': 'Constructor', 'Carpintero': 'Constructor', 'Herrero': 'Constructor',
  'Pescador': 'Recolector', 'Marinero': 'Recolector', 'Mercader': 'Recolector',
  'Vecina': 'Recolector', 'Vecino': 'Recolector', 'Vecino Enano': 'Recolector', 'Cargador': 'Recolector'
};
function resolveVillagerRole(role) {
  if (VILLAGER_ROLE_COLORS[role]) return role;
  if (VILLAGER_ROLE_ALIASES[role]) return VILLAGER_ROLE_ALIASES[role];
  return 'Recolector';
}
function drawVillagerBasketProp(c, pal, rc, x, y) {
  vbox(c, x, y + 1, 6, 5, rc.basket);
  vbox(c, x + 1, y + 2, 2, 3, rc.basketL);
  vbox(c, x + 5, y + 1, 1, 5, rc.basketD);
  vbox(c, x, y + 5, 6, 1, rc.basketD);
  vbox(c, x, y, 6, 1, rc.basketL);
  vbox(c, x + 4, y, 2, 1, rc.basket);
  vbox(c, x + 1, y - 2, 1, 2, rc.basketD);
  vbox(c, x + 4, y - 2, 1, 2, rc.basketD);
  vbox(c, x + 2, y - 3, 2, 1, rc.basketD);
  vbox(c, x + 1, y - 1, 2, 2, rc.herb);
  vbox(c, x + 2, y - 2, 1, 2, rc.herbL);
  vbox(c, x + 4, y - 1, 1, 2, rc.herb);
  vbox(c, x + 3, y - 2, 1, 1, rc.herbL);
  vbox(c, x + 2, y, 1, 1, rc.berry);
  vbox(c, x + 4, y + 1, 1, 1, rc.herb);
}
function drawVillagerAxeProp(c, pal, rc, x, y, faction) {
  const gh = faction === 'dwarves' ? 12 : 11;
  vbox(c, x - 1, y + 2, 2, gh, rc.handle);
  vbox(c, x - 1, y + 2, 1, gh - 1, rc.handleL);
  vbox(c, x, y, 4, 5, pal.metal);
  vbox(c, x, y, 3, 1, pal.metalL);
  vbox(c, x + 1, y + 4, 3, 1, pal.metalD);
  vbox(c, x + 4, y + 1, 1, 3, pal.metalL);
  vbox(c, x + 5, y + 2, 1, 2, pal.metal);
  vbox(c, x + 1, y + 1, 1, 2, pal.metalD);
  vbox(c, x - 1, y + 1, 1, 2, pal.metalD);
}
function drawVillagerSpearProp(c, pal, rc, x, y, faction) {
  const bottom = faction === 'dwarves' ? 23 : 22;
  const h = bottom - (y + 2) + 1;
  vbox(c, x - 1, y + 2, 2, h, rc.spear);
  vbox(c, x - 1, y + 2, 1, h - 1, rc.spearL);
  vbox(c, x - 1, y, 2, 1, pal.metalL);
  vbox(c, x - 1, y + 1, 2, 2, pal.metal);
  vbox(c, x, y + 3, 1, 1, pal.metalD);
  vbox(c, x + 1, y + 3, 3, 3, rc.pennant);
  vbox(c, x + 1, y + 3, 3, 1, pal.accentL);
  vbox(c, x + 2, y + 4, 1, 1, pal.accentD);
  vbox(c, x + 4, y + 4, 1, 1, rc.pennant);
}
function drawVillagerHammerProp(c, pal, rc, x, y, faction) {
  const bottom = faction === 'dwarves' ? 23 : 22;
  const top = y + 3;
  const h = bottom - top + 1;
  vbox(c, x - 1, top, 2, h, rc.handle);
  vbox(c, x - 1, top, 1, h - 1, rc.handleL);
  vbox(c, x - 3, y, 7, 3, pal.metal);
  vbox(c, x - 3, y, 7, 1, pal.metalL);
  vbox(c, x - 3, y + 2, 7, 1, pal.metalD);
  vbox(c, x - 3, y, 1, 3, pal.metalD);
  vbox(c, x + 3, y, 1, 3, pal.metalL);
  vbox(c, x - 2, y + 1, 4, 1, pal.metalD);
}
function drawVillagerGrip(c, pal, faction, x, y) {
  const gy = y;
  vbox(c, x, gy, 3, 2, pal.skin);
  vbox(c, x, gy, 2, 1, pal.skinL);
  vbox(c, x + 2, gy + 1, 1, 1, pal.skinD);
}
function drawVillagerProp(c, pal, faction, role, view) {
  const rc = VILLAGER_ROLE_COLORS[role];
  if (!rc) return;
  const isD = faction === 'dwarves';
  const isO = faction === 'orcs';
  let px = 0, py = 0, gy = isD ? 22 : 21;
  if (view === 'E') {
    if (role === 'Recolector') { px = isD || isO ? 23 : 22; py = 20; }
    else if (role === 'Leñador') { px = isO || isD ? 24 : 23; py = 9; }
    else if (role === 'Vigía') { px = isO || isD ? 24 : 23; py = 2; }
    else if (role === 'Constructor') { px = isO || isD ? 25 : 24; py = isD ? 13 : 12; }
  } else {
    if (role === 'Recolector') { px = isD || isO ? 25 : 24; py = 20; }
    else if (role === 'Leñador') { px = isD || isO ? 25 : 24; py = 9; }
    else if (role === 'Vigía') { px = isD ? 26 : (isO ? 25 : 24); py = 2; }
    else if (role === 'Constructor') { px = isD ? 27 : (isO ? 26 : 25); py = isD ? 13 : 12; }
  }
  if (role === 'Recolector') drawVillagerBasketProp(c, pal, rc, px, py);
  else if (role === 'Leñador') drawVillagerAxeProp(c, pal, rc, px, py, faction);
  else if (role === 'Vigía') drawVillagerSpearProp(c, pal, rc, px, py, faction);
  else if (role === 'Constructor') drawVillagerHammerProp(c, pal, rc, px, py, faction);
  drawVillagerGrip(c, pal, faction, px - 1, gy);
}
function drawVillagerPixel(c, faction, role, view, frame) {
  const pal = VILLAGER_PALETTES[faction] || VILLAGER_PALETTES.humans;
  const roleKey = resolveVillagerRole(role);
  if (view === 'E') {
    drawVillagerLegs(c, pal, faction, 'E', frame);
    drawVillagerBodyE(c, pal, faction);
    drawVillagerHeadE(c, pal, faction);
    drawVillagerRoleClothesE(c, pal, faction, roleKey);
  } else {
    drawVillagerLegs(c, pal, faction, view, frame);
    drawVillagerBody(c, pal, faction, view);
    drawVillagerHeadFrontBack(c, pal, faction, view);
    drawVillagerRoleClothesFrontBack(c, pal, faction, roleKey, view);
  }
  drawVillagerProp(c, pal, faction, roleKey, view);
}
function getVillagerPixelSprite(faction, role, view, frame) {
  const f = VILLAGER_PALETTES[faction] ? faction : 'humans';
  const r = resolveVillagerRole(role);
  const v = view === 'N' ? 'N' : view === 'S' ? 'S' : 'E';
  const fr = frame ? 1 : 0;
  const key = `${f}:${r}:${v}:${fr}`;
  if (villagerSpriteCache.has(key)) return villagerSpriteCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = VILLAGER_SPRITE_SIZE;
  cv.height = VILLAGER_SPRITE_SIZE;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  drawVillagerPixel(c, f, r, v, fr);
  const outlined = villagerOutline(cv, VILLAGER_PALETTES[f].outline);
  villagerSpriteCache.set(key, outlined);
  return outlined;
}
export function drawVillagerSprite(ctx, x, y, s, npc) {
  if (!ctx || !npc) return;
  const faction = VILLAGER_PALETTES[npc.factionId] ? npc.factionId : 'humans';
  const role = resolveVillagerRole(npc.role);
  const dir = npc.dir || 'S';
  const view = dir === 'N' ? 'N' : dir === 'S' ? 'S' : 'E';
  const flip = dir === 'W';
  let frame = 0;
  if (typeof npc.moveAnimStart === 'number' && typeof npc.moveAnimMs === 'number' && npc.moveAnimMs > 0) {
    const now = (typeof performance !== 'undefined' && typeof performance.now === 'function') ? performance.now() : Date.now();
    const elapsed = now - npc.moveAnimStart;
    if (elapsed >= 0 && elapsed <= npc.moveAnimMs) frame = Math.floor(elapsed / 120) % 2;
  }
  const spr = getVillagerPixelSprite(faction, role, view, frame);
  const cx = x + s * 0.5;
  const baseY = y + s * 0.78;
  const scale = s / VILLAGER_SPRITE_SIZE;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, s * 0.25, s * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.imageSmoothingEnabled = false;
  ctx.translate(cx, baseY);
  if (flip) ctx.scale(-1, 1);
  ctx.drawImage(spr, Math.round(-s * 0.5), Math.round(-29 * scale), s, s);
  ctx.restore();
}

/* =====================================================================
   Terrenos pixel art de pueblo (32×32 lógicos): 9 pisos y 4 paredes.
   Patrones y muros de la propuesta aprobada, cacheados por tile para
   no recalcular píxeles en cada frame.
   ===================================================================== */
function tsHash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); }
function tsVnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = tsHash(ix, iy), b = tsHash(ix + 1, iy), c = tsHash(ix, iy + 1), d = tsHash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function tsFbm(x, y, oct = 3) {
  let v = 0, a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) { v += a * tsVnoise(x * f, y * f); s += a; f *= 2.03; a *= 0.5; }
  return v / s;
}
function tsClamp(v, a, b) { return v < a ? a : v > b ? b : v; }
function tsC(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function tsR() { const o = []; for (let i = 0; i < arguments.length; i++) o.push(tsC(arguments[i])); return o; }
const TS_RAMP = {
  stone: tsR('#222c39', '#2e3947', '#3b4756', '#4a5766', '#5b6979', '#6f7d8d', '#8694a3'),
  copper: tsR('#3a2418', '#52301c', '#6e3f22', '#8c5129', '#a96633', '#c47d44', '#dda15f'),
  wood: tsR('#2a1a12', '#3d2718', '#523521', '#6a462b', '#845a37', '#9e7046'),
  marble: tsR('#5c6878', '#7c8898', '#9aa6b4', '#b8c2cd', '#d3dae1', '#e9edf0'),
  basalt: tsR('#10161f', '#1a222d', '#252f3c', '#323d4c', '#414d5d', '#525f70'),
  dirt: tsR('#33251a', '#443121', '#563f2a', '#6a4e34', '#7f5f40', '#94734f'),
  depot: tsR('#1c2634', '#263244', '#334256', '#42546c', '#54677f'),
  elfwood: tsR('#3a2a14', '#523a1a', '#6d4d22', '#8a632c', '#a87b38', '#c49448'),
  elfmoss: tsR('#12261c', '#1a3325', '#23422e', '#2e5337', '#3a6542')
};
const TS_K = {
  seam: tsC('#131b25'), mortar: tsC('#111923'), dark: tsC('#0b1119'),
  moss: tsC('#2f4a35'), moss2: tsC('#3e5f3f'),
  copper: tsC('#c98452'), copperL: tsC('#dda15f'), copperD: tsC('#8c5129')
};

/* --- Patrones de piso (coordenadas globales: continuidad entre tiles) --- */
function tsPCobble(x, y) {
  const rowH = 11, row = Math.floor(y / rowH);
  const wob = Math.sin(row * 1.9) * 1.6;
  const off = (row & 1) ? 6 : 0;
  const col = Math.floor((x + off + wob) / 12);
  const sx = (x + off + wob) - col * 12, sy = y - row * rowH;
  const ax = Math.min(sx, 11 - sx), ay = Math.min(sy, 10 - sy);
  let rim = Math.min(ax, ay), inside = true;
  if (ax < 3 && ay < 3) { const cd = Math.hypot(3 - ax, 3 - ay); inside = cd <= 3.2; rim = 3.2 - cd; }
  const r = tsHash(col * 1.7 + row * 3.1, row * 2.3 + 1.1);
  if (!inside || rim < 0.6) {
    if (r > 0.84 && ay < 1.4 && tsHash(x * 0.9, y * 1.3) > 0.42) return TS_K.moss;
    if (r > 0.9 && ay < 1.6 && rim < 1.1 && tsHash(x * 1.1 + 3, y * 0.9 + 1) > 0.45) return TS_K.copperD;
    const n = Math.floor(tsHash(x, y) * 6);
    return [17 + n, 25 + n, 35 + n];
  }
  let k = 1 + Math.floor(r * 3);
  if (r > 0.93) k = 0;
  const g = tsHash(x * 1.3 + 7, y * 1.7 + 3);
  if (g > 0.9) k++; else if (g < 0.1) k--;
  if (rim < 1.6) {
    if (sy <= 1) k += 1;
    else if (sx <= 1) k += 0.5;
    else if (sy >= 9) k -= 1;
    else k -= 0.5;
  }
  if (sy === 1 && sx > 2 && sx < 9) k++;
  k = tsClamp(Math.round(k), 0, 6);
  return TS_RAMP.stone[k];
}
function tsPWood(x, y) {
  const rowH = 8, row = Math.floor(y / rowH), sy = y - row * rowH;
  const off = Math.floor(tsHash(row * 3.7, row * 1.3) * 29);
  const segLen = 26 + Math.floor(tsHash(row * 1.1, row * 7.7) * 12);
  const seg = Math.floor((x + off) / segLen);
  const sx = (x + off) - seg * segLen;
  if (sy === 0 || sx === 0) return TS_K.seam;
  if (sy === 7) return tsC('#22140d');
  const r = tsHash(seg * 2.1 + row * 5.3, row * 1.9 + 2.2);
  let k = 1 + Math.floor(r * 2.6);
  const grain = tsVnoise(x * 0.28 + row * 13.1, y * 0.85 + row * 3.3);
  if (grain > 0.62) k++; else if (grain < 0.3) k--;
  if (sx === 1 || sy === 1) k++;
  if (sy === 6) k--;
  if (r > 0.84) {
    const kx = 4 + Math.floor(tsHash(seg + row * 3, 1.7) * (segLen - 10));
    const d = Math.hypot((sx - kx) * 0.6, sy - 3);
    if (d < 1.5) k -= 2; else if (d < 2.6) k--;
  }
  k = tsClamp(Math.round(k), 0, 5);
  return TS_RAMP.wood[k];
}
function tsPMarble(x, y) {
  const rowH = 16, row = Math.floor(y / rowH), sy = y - row * rowH;
  const off = (row & 1) ? 16 : 0;
  const col = Math.floor((x + off) / 32), sx = (x + off) - col * 32;
  if (sx === 0 || sy === 0) return (sx === 0 && tsHash(y * 0.9, row * 3.3) > 0.72) ? TS_K.copper : tsC('#3c4857');
  let k = ((row + col) & 1) ? 2 : 4;
  const v = tsFbm(x * 0.045 + col * 5.7, y * 0.07 + row * 3.1, 3);
  const vv = Math.abs(v - 0.5);
  if (vv < 0.016) k = 1; else if (vv < 0.03) k = Math.max(0, k - 1);
  const sh = (x * 0.6 + y * 0.9 + col * 17 + row * 31) % 46;
  if (sh < 7) k++;
  if (sx === 1 || sy === 1) k++;
  if (sy === 15 || sx === 31) k--;
  k = tsClamp(Math.round(k), 0, 5);
  return TS_RAMP.marble[k];
}
function tsPBasalt(x, y) {
  const rowH = 12, row = Math.floor(y / rowH), sy = y - row * rowH;
  const wob = Math.sin(row * 2.3) * 1.2;
  const off = (row & 1) ? 8 : 0;
  const col = Math.floor((x + off + wob) / 17), sx = (x + off + wob) - col * 17;
  const ax = Math.min(sx, 16 - sx), ay = Math.min(sy, 11 - sy);
  let rim = Math.min(ax, ay), inside = true;
  if (ax < 2 && ay < 2) { const cd = Math.hypot(2 - ax, 2 - ay); inside = cd <= 2.2; rim = 2.2 - cd; }
  const r = tsHash(col * 1.9 + row * 2.7, row * 3.1 + 0.7);
  if (!inside || rim < 0.6) {
    if (r > 0.86) return TS_K.moss;
    return TS_K.dark;
  }
  let k = 1 + Math.floor(r * 2.4);
  const g = tsHash(x * 1.7 + 3, y * 1.3 + 9);
  if (g > 0.92) k++; else if (g < 0.08) k--;
  if (rim < 1.5) {
    if (sy <= 1) k += 1;
    else if (sy >= 10) k -= 1;
    else if (sx >= 15) k -= 1;
  }
  k = tsClamp(Math.round(k), 0, 5);
  if (r > 0.9 && rim > 1.5 && rim < 3.2 && tsHash(x * 2.3, y * 2.9) > 0.55) return TS_K.copper;
  return TS_RAMP.basalt[k];
}
function tsPPlaza(x, y) {
  const v = tsFbm(x * 0.035 + 4.1, y * 0.035 + 8.3, 3);
  let k = Math.round(tsClamp((v - 0.28) / 0.44, 0, 1) * 5);
  const g = tsHash(x * 1.9 + 1, y * 1.3 + 5);
  if (g > 0.9) k++; else if (g < 0.1) k--;
  const m = tsFbm(x * 0.07 + 21, y * 0.07 + 13, 2);
  if (m > 0.62) k--;
  k = tsClamp(k, 0, 5);
  return TS_RAMP.dirt[k];
}
function tsPPier(x, y) {
  const col = Math.floor(x / 11), sx = x - col * 11;
  const jy = (y + Math.floor(tsHash(col * 1.7, col * 3.1) * 40)) % 40;
  if (sx === 0 || sx === 10) return tsC('#0c1a29');
  if (jy === 0) return tsC('#0c1a29');
  if (jy === 4 && (sx === 3 || sx === 7)) return TS_K.copperL;
  if (sx === 1) return TS_RAMP.wood[5];
  let k = 2;
  const g = tsVnoise(x * 0.7 + col * 9.1, y * 0.22);
  if (g > 0.6) k++; else if (g < 0.3) k--;
  if (sx === 9) k--;
  if (jy === 1) k++;
  k = tsClamp(Math.round(k), 0, 5);
  return TS_RAMP.wood[k];
}
function tsPDepot(x, y) {
  const cx = Math.floor(x / 16), cy = Math.floor(y / 16), sx = x - cx * 16, sy = y - cy * 16;
  if (sx === 0 || sy === 0) return tsC('#141d29');
  if ((sx === 3 && sy === 3) || (sx === 12 && sy === 12)) return TS_K.copper;
  let k = ((cx + cy) & 1) ? 2 : 3;
  const g = tsHash(x * 1.1 + 3, y * 1.3 + 7);
  if (g > 0.9) k++; else if (g < 0.1) k--;
  if (sy === 1 || sx === 1) k++;
  if (sy === 15 || sx === 15) k--;
  k = tsClamp(k, 0, 4);
  return TS_RAMP.depot[k];
}
function tsPElfWood(x, y) {
  const rowH = 8, row = Math.floor(y / rowH), sy = y - row * rowH;
  const off = Math.floor(tsHash(row * 2.3, row * 1.7) * 24);
  const segLen = 30, seg = Math.floor((x + off) / segLen), sx = (x + off) - seg * segLen;
  if (sy === 0 || sx === 0) return tsC('#20170d');
  if (sy === 7) return tsC('#3a2a14');
  let k = 1 + Math.floor(tsHash(seg * 1.3 + row * 3.7, row * 1.1) * 2.5);
  const grain = tsVnoise(x * 0.3 + row * 7.7, y * 0.9);
  if (grain > 0.6) k++; else if (grain < 0.3) k--;
  if (sy === 1) k++;
  if (tsHash(seg * 3.1 + row * 5, row * 2.3) > 0.8) {
    const lx = 5 + Math.floor(tsHash(seg + row * 3, 9.1) * 18);
    const d = Math.abs(sx - lx) + Math.abs(sy - 4);
    if (d < 1) return tsC('#88a45f');
    if (d < 2) k--;
  }
  k = tsClamp(Math.round(k), 0, 5);
  return TS_RAMP.elfwood[k];
}
function tsPElfMoss(x, y) {
  const v = tsFbm(x * 0.04 + 7.1, y * 0.04 + 2.3, 3);
  let k = Math.round(tsClamp((v - 0.28) / 0.44, 0, 1) * 4);
  const g = tsHash(x * 1.7 + 9, y * 1.9 + 3);
  if (g > 0.9) k++; else if (g < 0.1) k--;
  k = tsClamp(k, 0, 4);
  return TS_RAMP.elfmoss[k];
}
const TS_FLOOR_PATTERNS = {
  cobble: tsPCobble, wood: tsPWood, marble: tsPMarble, basalt: tsPBasalt,
  plaza: tsPPlaza, pier: tsPPier, depot: tsPDepot, elf_wood: tsPElfWood, elf_moss: tsPElfMoss
};

/* --- Detalles de piso (piedritas, flores, rajaduras) --- */
function tsPx(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
function tsTuft(ctx, x, y, seed) {
  const v = Math.floor(seed * 97) % 3, h = 2 + Math.floor(seed * 2);
  tsPx(ctx, x + 1, y + h + 1, 3, 1, 'rgba(10,18,14,.20)');
  if (v === 0) {
    tsPx(ctx, x, y + 2, 1, h - 1, '#456e44'); tsPx(ctx, x + 1, y + 1, 1, h, '#4e7848'); tsPx(ctx, x + 2, y + 2, 1, h - 1, '#3f6a41');
    tsPx(ctx, x, y + 2, 1, 1, '#94bd6c'); tsPx(ctx, x + 1, y + 1, 1, 1, '#9cc776'); tsPx(ctx, x + 2, y + 2, 1, 1, '#84ad62');
  } else if (v === 1) {
    tsPx(ctx, x + 1, y, 1, h + 1, '#4e7848'); tsPx(ctx, x + 1, y, 1, 2, '#9cc776');
    tsPx(ctx, x, y + 3, 1, h - 1, '#3f6a41'); tsPx(ctx, x + 2, y + 3, 1, h - 1, '#3f6a41');
  } else {
    tsPx(ctx, x, y + 1, 1, h, '#456e44'); tsPx(ctx, x, y + 1, 1, 1, '#94bd6c');
    tsPx(ctx, x + 1, y + 2, 1, h, '#4e7848'); tsPx(ctx, x + 1, y + 2, 1, 1, '#84ad62');
    tsPx(ctx, x + 2, y + 3, 1, h - 1, '#3a6040');
  }
}
function tsDPlaza(ctx, x0, y0, tx, ty) {
  const r = tsHash(tx * 3.9, ty * 6.3);
  if (r > 0.5) {
    const sx = x0 + 8 + Math.floor(tsHash(tx * 1.3, ty * 7.1) * 14), sy = y0 + 8 + Math.floor(tsHash(tx * 5.7, ty * 2.3) * 12);
    tsPx(ctx, sx, sy, 2, 3, 'rgba(18,14,12,.38)'); tsPx(ctx, sx + 4, sy + 4, 2, 3, 'rgba(18,14,12,.38)');
  }
  if (r < 0.45) {
    const sx = x0 + 5 + Math.floor(tsHash(tx * 7.7, ty * 3.1) * 20), sy = y0 + 7 + Math.floor(tsHash(tx * 2.1, ty * 8.9) * 18);
    tsPx(ctx, sx + 1, sy + 1, 3, 1, 'rgba(12,10,8,.4)'); tsPx(ctx, sx, sy, 2, 1, '#8b99a6'); tsPx(ctx, sx, sy + 1, 2, 1, '#5b6979');
  }
  if (tsHash(tx * 6.7, ty * 1.9) > 0.8) tsTuft(ctx, x0 + 10 + Math.floor(tsHash(tx * 4.3, ty * 2.7) * 12), y0 + 14, 0.3);
}
function tsDElfMoss(ctx, x0, y0, tx, ty) {
  if (tsHash(tx * 4.1, ty * 7.3) > 0.62) {
    const sx = x0 + 5 + Math.floor(tsHash(tx * 2.9, ty * 1.7) * 20), sy = y0 + 8 + Math.floor(tsHash(tx * 8.3, ty * 5.1) * 16);
    tsPx(ctx, sx, sy, 1, 1, '#d8e89a'); tsPx(ctx, sx - 1, sy + 1, 3, 1, '#9fbf6a'); tsPx(ctx, sx, sy + 2, 1, 1, '#5b7f4c'); tsPx(ctx, sx, sy + 1, 1, 1, '#f2ffc8');
  }
  tsTuft(ctx, x0 + 6 + Math.floor(tsHash(tx * 3.3, ty * 5.9) * 18), y0 + 10 + Math.floor(tsHash(tx * 7.7, ty * 2.1) * 14), 0.35);
}
function tsDBasalt(ctx, x0, y0, tx, ty) {
  if (tsHash(tx * 5.3, ty * 2.9) > 0.6) {
    const sx = x0 + 7 + Math.floor(tsHash(tx * 1.9, ty * 6.1) * 14), sy = y0 + 8 + Math.floor(tsHash(tx * 8.3, ty * 3.7) * 12);
    tsPx(ctx, sx, sy, 1, 3, '#0b1119'); tsPx(ctx, sx + 1, sy + 2, 2, 1, '#0b1119'); tsPx(ctx, sx + 1, sy, 1, 1, '#525f70');
  }
}
const TS_FLOOR_DET = { plaza: tsDPlaza, elf_moss: tsDElfMoss, basalt: tsDBasalt };

/* --- Paredes (tira de 32×40: 8 px de remate + 32 del tile) --- */
function tsWStone(x, y) {
  const S = TS_RAMP.stone;
  if (y < 8) {
    if (y === 0) return S[6];
    if (y >= 6) return y === 6 ? tsC('#1a2330') : tsC('#131b26');
    const bx = Math.floor(x / 18), lx = x - bx * 18;
    let k = 4 + ((tsHash(bx * 1.7, 2.1) > 0.5) ? 1 : 0);
    if (lx === 0) k = 2;
    if (y === 1) k++;
    if (y === 5) k--;
    if (tsHash(x * 0.9 + bx * 3, y * 1.7) > 0.9) k--;
    return S[tsClamp(k, 0, 6)];
  }
  const fy = y - 8;
  const rowH = 9, row = Math.floor(fy / rowH), ly = fy - row * rowH;
  const off = (row & 1) ? 7 : 0;
  const bx = Math.floor((x + off) / 15), lx = (x + off) - bx * 15;
  if (ly === 0 || lx === 0) {
    if (tsFbm(x * 0.09 + 3, y * 0.09 + 7, 2) > 0.62) return TS_K.moss;
    return tsC('#141c28');
  }
  const r = tsHash(bx * 2.1 + row * 3.3, row * 1.7 + 4);
  let k = 3 + (r > 0.5 ? 1 : 0) + (r > 0.86 ? 1 : 0);
  k += (fy < 8 ? 1 : 0) - (fy > 22 ? 1 : 0);
  if (ly === 1) k++;
  if (ly === rowH - 1) k--;
  if (lx === 1) k += 0.5;
  if (lx === 14) k -= 1;
  if (r > 0.8 && lx > 4 && lx < 10 && ly > 2 && ly < 7 && ((lx + ly) % 4 === 0)) k -= 2;
  if (fy > 24 && tsFbm(x * 0.08 + 11, y * 0.11 + 5, 2) > 0.56) return tsHash(x, y) > 0.5 ? TS_K.moss : TS_K.moss2;
  if (r > 0.72 && ly === 3 && (lx === 4 || lx === 10)) return TS_K.copper;
  k = tsClamp(Math.round(k), 0, 6);
  return S[k];
}
function tsWDwarf(x, y) {
  const S = TS_RAMP.basalt;
  if (y < 8) {
    if (y === 0) return tsC('#525f70');
    if (y >= 6) return y === 6 ? tsC('#0d131c') : tsC('#080c12');
    const bx = Math.floor(x / 16), lx = x - bx * 16;
    let k = 3 + ((tsHash(bx * 2.3, 5.1) > 0.5) ? 1 : 0);
    if (lx === 0) k = 1;
    if (y === 1) k++;
    if (y === 5) k--;
    return S[tsClamp(k, 0, 5)];
  }
  const fy = y - 8;
  if (fy >= 11 && fy <= 13) {
    if (fy === 12) return tsC('#e3a56e');
    if (fy === 11) return tsC('#c47d44');
    return tsC('#8c5129');
  }
  const rowH = 13, row = Math.floor(fy / rowH), ly = fy - row * rowH;
  const off = (row & 1) ? 10 : 0;
  const bx = Math.floor((x + off) / 21), lx = (x + off) - bx * 21;
  if (ly === 0 || lx === 0) return tsC('#0a0f16');
  const r = tsHash(bx * 1.9 + row * 2.7, row * 3.1 + 0.7);
  let k = 2 + (r > 0.5 ? 1 : 0);
  k += (fy < 10 ? 1 : 0) - (fy > 28 ? 1 : 0);
  if (ly === 1) k++;
  if (ly === rowH - 1) k--;
  if (lx === 1) k++;
  if (lx === 20) k -= 1;
  if (r > 0.82 && ly === 4 && (lx === 5 || lx === 15)) return TS_K.copperL;
  if (fy > 26 && tsFbm(x * 0.09 + 31, y * 0.12 + 2, 2) > 0.6) return TS_K.moss;
  k = tsClamp(Math.round(k), 0, 5);
  return S[k];
}
function tsWPalisade(x, y) {
  const W = TS_RAMP.wood;
  const col = Math.floor(x / 11), lx = x - col * 11;
  const topY = 2 + Math.floor(tsHash(col * 1.3, 7.7) * 3);
  if (lx === 0 || lx === 10) return tsC('#1a120c');
  if (y < topY) return null;
  const dx = Math.abs(lx - 5);
  if (y === topY && dx > 3) return null;
  if (y === topY + 1 && dx > 4) return null;
  if (y >= 38) return tsC('#1a120c');
  if (y === 20) return (lx === 3 || lx === 7) ? TS_K.copperL : tsC('#c47d44');
  if (y === 21) return tsC('#8c5129');
  let k = 2;
  const grain = tsVnoise(x * 0.75 + col * 5.3, y * 0.16);
  if (grain > 0.6) k++; else if (grain < 0.32) k--;
  if (lx === 1) k++;
  if (lx === 9) k--;
  if (y === topY || y === topY + 1) k++;
  if (y === 22) k--;
  k = tsClamp(Math.round(k), 0, 5);
  return W[k];
}
function tsWElf(x, y) {
  const W = TS_RAMP.wood, M = TS_RAMP.elfmoss;
  if (y < 9) {
    const v = tsFbm(x * 0.09 + 5, y * 0.14 + 2, 2);
    let k = Math.round(tsClamp((v - 0.2) / 0.6, 0, 1) * 4);
    if (y === 0) k = 4;
    if (y === 8) k = Math.max(0, k - 1);
    return [M[k][0], M[k][1] + 8, M[k][2] + 4];
  }
  const fy = y - 9;
  const g = Math.sin(x * 0.55 + Math.sin(y * 0.11) * 1.6) * 0.5 + 0.5;
  let k = 2 + Math.round(g * 1.6);
  const v = tsVnoise(x * 0.5 + 7, y * 0.12 + 3);
  if (v > 0.62) k++; else if (v < 0.3) k--;
  if (y === 9) k = 0;
  if (fy > 24 && tsFbm(x * 0.1 + 13, y * 0.1 + 8, 2) > 0.55) return TS_K.moss;
  if (tsHash(Math.floor(x / 6) * 1.7, 3.3) > 0.86 && (y % 13) === 6) return tsC('#2a1a12');
  k = tsClamp(Math.round(k), 0, 5);
  return W[k];
}

/* --- Cachés de tiles lógicos --- */
const tsFloorCache = new Map();
const TS_FLOOR_CACHE_MAX = 900;
function tsGetFloorTile(type, tx, ty) {
  const key = `${type}:${tx},${ty}`;
  const hit = tsFloorCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  const c = cv.getContext('2d');
  const img = c.createImageData(32, 32), d = img.data;
  const pat = TS_FLOOR_PATTERNS[type] || tsPCobble;
  const gx0 = tx * 32, gy0 = ty * 32;
  for (let ly = 0; ly < 32; ly++) {
    for (let lx = 0; lx < 32; lx++) {
      const col = pat(gx0 + lx, gy0 + ly);
      const i = (ly * 32 + lx) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  const det = TS_FLOOR_DET[type];
  if (det) det(c, 0, 0, tx, ty);
  tsFloorCache.delete(key);
  tsFloorCache.set(key, cv);
  if (tsFloorCache.size > TS_FLOOR_CACHE_MAX) tsFloorCache.delete(tsFloorCache.keys().next().value);
  return cv;
}
const tsWallCache = new Map();
const TS_WALL_CACHE_MAX = 220;
function tsGetWallStrip(style, tx) {
  const key = `${style}:${tx}`;
  const hit = tsWallCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 40;
  const c = cv.getContext('2d');
  const img = c.createImageData(32, 40), d = img.data;
  const fn = style === 'dwarf' ? tsWDwarf : style === 'palisade' ? tsWPalisade : style === 'elf' ? tsWElf : tsWStone;
  const gx0 = tx * 32;
  for (let y = 0; y < 40; y++) {
    for (let lx = 0; lx < 32; lx++) {
      const col = fn(gx0 + lx, y);
      if (!col) continue;
      const i = (y * 32 + lx) * 4;
      d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  tsWallCache.delete(key);
  tsWallCache.set(key, cv);
  if (tsWallCache.size > TS_WALL_CACHE_MAX) tsWallCache.delete(tsWallCache.keys().next().value);
  return cv;
}

export function drawTownFloor(ctx, x, y, s, floorType, tx = 0, ty = 0) {
  const type = floorType === 'dirt_plaza' ? 'plaza' : (TS_FLOOR_PATTERNS[floorType] ? floorType : 'cobble');
  const cv = tsGetFloorTile(type, tx, ty);
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, x, y, s + 1, s + 1);
  ctx.imageSmoothingEnabled = prev;
}

export function drawTownWall(ctx, x, y, s, isDoor, wallStyle = 'stone', tx = 0) {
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
  const style = wallStyle === 'dwarf_stone' ? 'dwarf' : wallStyle === 'elf_trunk' ? 'elf' : (wallStyle === 'palisade' ? 'palisade' : 'stone');
  const cv = tsGetWallStrip(style, tx);
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, x, y - s * 0.25, s + 1, s * 1.25);
  ctx.imageSmoothingEnabled = prev;
}

export function drawTownProp(ctx, x, y, s, prop, tx = 0, ty = 0, nb = null, tempC = 10) {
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
    // Mueble de madera con frascos de pociones (rojo, azul y verde) sobre la mesada.
    // La madera se apoya en la línea del piso (borde inferior del tile) y los frascos suben contra la pared.
    ctx.save();
    ctx.translate(0, s * 0.65);
    const shelfTop = by - u * 7.2;
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, by + u * 0.1, u * 7.2, u * 1.7, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cuerpo del mueble, patas y vetas de madera
    ctx.fillStyle = '#2a1a0f';
    ctx.fillRect(cx - u * 7.2, by - u * 5.8, u * 14.4, u * 5.8);
    ctx.fillRect(cx - u * 6.6, by - u * 0.6, u * 2, u * 1);
    ctx.fillRect(cx + u * 4.6, by - u * 0.6, u * 2, u * 1);
    ctx.fillStyle = '#5a3a22';
    ctx.fillRect(cx - u * 6.6, by - u * 5.2, u * 13.2, u * 4.6);
    ctx.fillStyle = '#4a2c18';
    ctx.fillRect(cx - u * 2.2, by - u * 5, u * 0.6, u * 4.2);
    ctx.fillRect(cx + u * 1.6, by - u * 5, u * 0.6, u * 4.2);
    // Mesada superior con luz cálida
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(cx - u * 7.4, shelfTop, u * 14.8, u * 1.8);
    ctx.fillStyle = '#c07a3e';
    ctx.fillRect(cx - u * 7.4, shelfTop, u * 14.8, u * 0.7);
    ctx.fillStyle = '#e0a15a';
    ctx.fillRect(cx - u * 6.8, shelfTop + u * 0.15, u * 4.2, u * 0.45);
    // Frasco rojo (redondo, a la izquierda)
    const rX = cx - u * 6.2, rY = shelfTop;
    ctx.fillStyle = '#2a1a0f';
    ctx.fillRect(rX, rY - u * 3.7, u * 3.7, u * 3.7);
    ctx.fillRect(rX + u * 1.15, rY - u * 4.6, u * 1.4, u * 1.1);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(rX + u * 0.45, rY - u * 3.2, u * 2.8, u * 2.7);
    ctx.fillRect(rX + u * 1.4, rY - u * 4.4, u * 0.9, u * 1.1);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(rX + u * 0.45, rY - u * 1.9, u * 2.8, u * 1.4);
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(rX + u * 0.45, rY - u * 1.9, u * 2.8, u * 0.7);
    ctx.fillStyle = '#fecaca';
    ctx.fillRect(rX + u * 0.85, rY - u * 2.6, u * 0.55, u * 0.55);
    ctx.fillStyle = '#d6b07a';
    ctx.fillRect(rX + u * 1.15, rY - u * 5.1, u * 1.4, u * 0.6);
    // Frasco azul (alto, al centro)
    const bX = cx - u * 1.7, bY = shelfTop;
    ctx.fillStyle = '#2a1a0f';
    ctx.fillRect(bX, bY - u * 4.3, u * 3.4, u * 4.3);
    ctx.fillRect(bX + u * 1.0, bY - u * 5.1, u * 1.4, u * 0.9);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(bX + u * 0.45, bY - u * 3.8, u * 2.5, u * 3.3);
    ctx.fillRect(bX + u * 1.2, bY - u * 4.9, u * 1.0, u * 1.0);
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(bX + u * 0.45, bY - u * 2.5, u * 2.5, u * 2.0);
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(bX + u * 0.45, bY - u * 2.5, u * 2.5, u * 0.8);
    ctx.fillStyle = '#dbeafe';
    ctx.fillRect(bX + u * 0.85, bY - u * 3.4, u * 0.5, u * 1.2);
    ctx.fillStyle = '#d6b07a';
    ctx.fillRect(bX + u * 1.0, bY - u * 5.7, u * 1.4, u * 0.6);
    // Frasco verde (pequeño, a la derecha)
    const gX = cx + u * 2.6, gY = shelfTop;
    ctx.fillStyle = '#2a1a0f';
    ctx.fillRect(gX, gY - u * 3.3, u * 3.5, u * 3.3);
    ctx.fillRect(gX + u * 1.1, gY - u * 4.2, u * 1.3, u * 1.0);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(gX + u * 0.45, gY - u * 2.8, u * 2.6, u * 2.3);
    ctx.fillRect(gX + u * 1.35, gY - u * 4.0, u * 0.8, u * 1.0);
    ctx.fillStyle = '#15803d';
    ctx.fillRect(gX + u * 0.45, gY - u * 1.7, u * 2.6, u * 1.2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(gX + u * 0.45, gY - u * 1.7, u * 2.6, u * 0.65);
    ctx.fillStyle = '#bbf7d0';
    ctx.fillRect(gX + u * 0.85, gY - u * 2.3, u * 0.5, u * 0.5);
    ctx.fillStyle = '#d6b07a';
    ctx.fillRect(gX + u * 1.1, gY - u * 4.7, u * 1.3, u * 0.6);
    ctx.restore();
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
  } else if (prop === 'mountain_wall') {
    // Macizo de roca de montaña (tiles '%' de Forja Alta): masa rocosa continua, no baldosas.
    drawMountainWallBlock(ctx, x, y, s, tx, ty, nb, tempC);
  }
}

// ===== NPC de mostrador: pixel art 32x32 con cuatro direcciones =====
const __drawTownNpcPixel = (() => {
const P = {
  outline:'#0e141b',
  night:'#1c254a', nightMid:'#2a3766', nightLight:'#3c4e8b', nightDeep:'#141c3a',
  stone:'#676d67', stoneLight:'#8f958c', stoneDark:'#4b534f', stoneDeep:'#353c3a',
  moss:'#354f32', mossMid:'#5d7d48', mossLight:'#88a45f', mossPale:'#b7c98a',
  copper:'#b27a4a', copperLight:'#d39a61', copperDark:'#6b4b36', copperDeep:'#4e3524',
  leather:'#7a5638', leatherLight:'#a47a50', leatherDark:'#4e3524',
  steel:'#8b959d', steelLight:'#c3cbd0', steelDark:'#5a636b', steelDeep:'#3a424a',
  white:'#e8e2cf', cream:'#d8c9a2', creamDark:'#b9a77e', bone:'#f2e6c4',
  gold:'#eab308', goldLight:'#fde68a', goldDark:'#a16207',
  purple:'#a855f7', purpleDark:'#5b2a86', purpleLight:'#d8b4fe',
  red:'#ef4444', redDark:'#7f1d1d', redLight:'#fca5a5', redDeep:'#4c1414',
  blue:'#0ea5e9', blueDark:'#075985', blueLight:'#7dd3fc', blueDeep:'#0c3a55',
  green:'#22c55e', greenDark:'#166534', greenLight:'#86efac', greenDeep:'#0d3b2a',
  emerald:'#34d399', emeraldDark:'#065f46', emeraldLight:'#a7f3d0',
  amber:'#d97706', amberDark:'#78350f', amberLight:'#fbbf24',
  orange:'#f97316', orangeDark:'#7c2d12', orangeLight:'#fdba74',
  cyan:'#6fe3d6', cyanMid:'#1fa6a1', cyanDark:'#0e5f66', cyanPale:'#d8fff7'
};
const HB = { tx:11, tw:10, ty:14, th:8, armL:8, armR:21, armW:3, armTop:15, armH:6, handY:21, beltY:20, legL:12, legR:17, legW:3, legTop:22, bootTop:26, bootH:4 };
const DB = { tx:9, tw:14, ty:15, th:8, armL:6, armR:22, armW:4, armTop:16, armH:7, handY:23, beltY:21, legL:11, legR:17, legW:4, legTop:23, bootTop:26, bootH:3 };
const SKIN = {
  human:{ s:'#d8b28a', l:'#edcba2', d:'#b88e69' },
  tan:{ s:'#c9966b', l:'#e0b58a', d:'#a4744e' },
  elf:{ s:'#d6c9a4', l:'#eee3c0', d:'#b0a67f' },
  dwarf:{ s:'#d2a17b', l:'#e6bc95', d:'#ab7c58' },
  pale:{ s:'#e2c7a3', l:'#f4dcb8', d:'#bd9a76' }
};
function r(c,x,y,w,h,col){ c.fillStyle = col; c.fillRect(x,y,w,h); }
function shade3(c,x,y,w,h,base,light,dark){
  r(c,x,y,w,h,base); r(c,x,y,Math.max(1,w-2),Math.max(1,h-2),light); r(c,x+w-1,y,1,h,dark);
}
function drawHair(c, style, hair, hairL, hairD){
  const shortHair = () => {
    r(c,11,5,9,2,hair); r(c,12,4,7,1,hair);
    r(c,11,7,1,3,hair); r(c,19,7,1,3,hair);
    r(c,13,5,3,1,hairL); r(c,17,5,2,1,hairD);
  };
  if(style === 'bald'){
    r(c,11,8,1,2,hair); r(c,19,8,1,2,hair);
    r(c,13,6,3,1,hairL);
    return;
  }
  shortHair();
  if(style === 'long'){
    r(c,10,8,2,7,hair); r(c,19,8,2,7,hair);
    r(c,10,14,2,4,hairD); r(c,19,14,2,4,hairD);
    r(c,10,9,1,4,hairL); r(c,20,10,1,3,hairL);
    r(c,11,17,1,2,hair); r(c,19,17,1,2,hairD);
  } else if(style === 'ponytail'){
    r(c,19,7,2,6,hair); r(c,21,9,1,4,hairD);
    r(c,19,8,2,1,P.copperLight);
    r(c,20,10,1,3,hairL);
  } else if(style === 'bun'){
    r(c,13,3,4,2,hair); r(c,14,2,2,1,hair); r(c,14,3,2,1,hairL);
    r(c,18,4,1,1,hairD);
  } else if(style === 'braids'){
    r(c,10,8,2,7,hair); r(c,19,8,2,7,hair);
    r(c,10,9,1,1,hairL); r(c,11,11,1,1,hairD); r(c,10,13,1,1,hairL);
    r(c,20,9,1,1,hairL); r(c,19,11,1,1,hairD); r(c,20,13,1,1,hairL);
    r(c,10,15,2,1,P.copperLight); r(c,19,15,2,1,P.copperLight);
    r(c,10,16,1,2,hairD); r(c,20,16,1,2,hairD);
  } else if(style === 'wild'){
    r(c,9,7,1,6,hair); r(c,21,7,1,6,hair);
    r(c,10,8,2,7,hair); r(c,19,8,2,7,hair);
    r(c,9,8,1,3,hairL); r(c,21,9,1,3,hairL);
    r(c,10,15,1,3,hairD); r(c,20,15,1,3,hairD);
  }
}
function drawDwarfHair(c, style, hair, hairL, hairD){
  if(style === 'bald'){
    r(c,10,9,1,3,hair); r(c,21,9,1,3,hair);
    r(c,12,8,5,1,hairL);
    return;
  }
  r(c,10,7,12,3,hair); r(c,11,6,10,1,hair);
  r(c,13,7,4,1,hairL); r(c,18,7,3,1,hairD);
  r(c,10,10,1,3,hair); r(c,21,10,1,3,hair);
  if(style === 'wild'){
    r(c,9,8,1,3,hair); r(c,22,8,1,3,hair);
  }
}
function drawHumanBody(c, o){
  const sk = o.skin || SKIN.human;
  const pants = o.pants || '#3d3a36';
  const pantsL = o.pantsLight || '#57524a';
  const boots = o.boots || '#2a2520';
  const bootL = o.bootsLight || '#5a4a38';
  const bootD = o.bootsDark || '#1c1814';
  const shirt = o.shirt || P.stone;
  const shirtL = o.shirtLight || P.stoneLight;
  const shirtD = o.shirtDark || P.stoneDark;
  const sleeve = o.sleeve || shirt;
  const sleeveL = o.sleeveLight || shirtL;
  const cuff = o.cuff || shirtD;
  // Piernas y botas.
  r(c,12,22,3,5,pants); r(c,12,22,1,4,pantsL); r(c,14,24,1,2,o.pantsDark || P.stoneDeep);
  r(c,17,22,3,5,pants); r(c,17,22,1,4,pantsL); r(c,19,24,1,2,o.pantsDark || P.stoneDeep);
  r(c,12,26,3,4,boots); r(c,12,26,3,1,bootL); r(c,12,28,2,1,bootL); r(c,13,29,2,1,bootD);
  r(c,17,26,3,4,boots); r(c,17,26,3,1,bootL); r(c,18,28,2,1,bootL); r(c,17,29,2,1,bootD);
  // Torso y brazos.
  r(c,11,14,10,8,shirt); r(c,13,15,4,5,shirtL);
  r(c,11,19,2,3,shirtD); r(c,19,19,2,3,shirtD);
  r(c,10,14,2,2,shirtL); r(c,20,14,2,2,shirtL);
  r(c,8,15,3,6,sleeve); r(c,8,15,1,4,sleeveL); r(c,8,20,3,1,cuff);
  r(c,21,15,3,6,sleeve); r(c,21,15,1,4,sleeveL); r(c,21,20,3,1,cuff);
  r(c,8,21,3,2,sk.s); r(c,8,22,3,1,sk.d);
  r(c,21,21,3,2,sk.s); r(c,21,22,3,1,sk.d);
  // Cinturón.
  r(c,11,20,10,2,o.belt || P.leather); r(c,15,20,2,2,P.copperLight); r(c,15,20,1,1,P.goldLight);
  // Cuello, cabeza y orejas.
  r(c,14,12,3,2,sk.d); r(c,15,12,1,1,sk.s);
  if(o.ears === 'elf'){
    r(c,10,8,2,2,sk.s); r(c,9,7,1,1,sk.s); r(c,10,8,1,1,sk.l);
    r(c,20,8,2,2,sk.s); r(c,22,7,1,1,sk.s); r(c,21,8,1,1,sk.l);
  } else {
    r(c,11,9,1,2,sk.s); r(c,19,9,1,2,sk.s);
  }
  r(c,12,6,7,6,sk.s); r(c,13,7,4,2,sk.l); r(c,12,11,7,1,sk.d);
  // Pelo.
  drawHair(c, o.hairStyle || 'short', o.hair || '#3b322c', o.hairLight || '#574a3f', o.hairDark || '#2a2420');
  // Rostro.
  const eye = o.eye || '#1b2228';
  r(c,13,9,1,1,eye); r(c,17,9,1,1,eye);
  r(c,13,8,1,1,o.hairDark || '#2a2420'); r(c,17,8,1,1,o.hairDark || '#2a2420');
  r(c,15,10,1,1,sk.d); r(c,14,11,2,1,'#96654e'); r(c,16,11,1,1,sk.d);
}
function drawDwarfBody(c, o){
  const sk = o.skin || SKIN.dwarf;
  const pants = o.pants || '#3d3a36';
  const pantsL = o.pantsLight || '#57524a';
  const boots = o.boots || '#2a2520';
  const bootL = o.bootsLight || '#5a4a38';
  const bootD = o.bootsDark || '#1c1814';
  const shirt = o.shirt || P.stone;
  const shirtL = o.shirtLight || P.stoneLight;
  const shirtD = o.shirtDark || P.stoneDark;
  const sleeve = o.sleeve || shirt;
  const sleeveL = o.sleeveLight || shirtL;
  const cuff = o.cuff || shirtD;
  r(c,11,23,4,4,pants); r(c,11,23,1,3,pantsL);
  r(c,17,23,4,4,pants); r(c,17,23,1,3,pantsL);
  r(c,11,26,4,3,boots); r(c,11,26,4,1,bootL); r(c,11,28,3,1,bootL); r(c,12,29,2,1,bootD);
  r(c,17,26,4,3,boots); r(c,17,26,4,1,bootL); r(c,18,28,3,1,bootL); r(c,18,29,2,1,bootD);
  r(c,9,15,14,8,shirt); r(c,11,16,5,5,shirtL);
  r(c,9,21,2,2,shirtD); r(c,21,21,2,2,shirtD);
  r(c,8,15,2,2,shirtL); r(c,22,15,2,2,shirtL);
  r(c,6,16,4,7,sleeve); r(c,6,16,1,5,sleeveL); r(c,6,22,4,1,cuff);
  r(c,22,16,4,7,sleeve); r(c,22,16,1,5,sleeveL); r(c,22,22,4,1,cuff);
  r(c,6,23,4,2,sk.s); r(c,6,24,4,1,sk.d);
  r(c,22,23,4,2,sk.s); r(c,22,24,4,1,sk.d);
  r(c,10,21,12,2,o.belt || P.leather); r(c,15,21,2,2,P.copperLight); r(c,15,21,1,1,P.goldLight);
  r(c,14,14,3,1,sk.d);
  r(c,10,10,1,2,sk.s); r(c,21,10,1,2,sk.s);
  r(c,11,8,10,7,sk.s); r(c,12,9,6,2,sk.l); r(c,11,14,10,1,sk.d);
  r(c,15,11,2,2,sk.l); r(c,15,13,2,1,sk.d);
  const eye = o.eye || '#1b2228';
  r(c,13,11,1,1,eye); r(c,18,11,1,1,eye);
  r(c,12,10,2,1,o.hairDark || '#2a2420'); r(c,18,10,2,1,o.hairDark || '#2a2420');
  drawDwarfHair(c, o.hairStyle || 'short', o.hair || '#4a2f1f', o.hairLight || '#7a4e2e', o.hairDark || '#2a1a12');
}
function drawHumanBeard(c, hair, hairL, hairD, style){
  if(style === 'mustache'){
    r(c,13,11,5,1,hair); r(c,12,11,1,1,hairD); r(c,18,11,1,1,hairD);
    r(c,14,11,2,1,hairL);
  } else if(style === 'goatee'){
    r(c,14,12,3,2,hair); r(c,15,14,1,1,hairD); r(c,15,12,1,1,hairL);
    r(c,13,11,5,1,hair); r(c,14,11,2,1,hairL);
  } else if(style === 'short'){
    r(c,12,11,7,1,hair); r(c,12,12,7,2,hair); r(c,13,14,5,1,hairD);
    r(c,13,12,3,1,hairL); r(c,17,12,1,1,hairL);
  } else if(style === 'full'){
    r(c,13,11,5,1,hair); r(c,12,12,7,3,hair); r(c,13,15,5,1,hair); r(c,14,16,3,1,hairD);
    r(c,13,12,3,2,hairL); r(c,17,13,1,2,hairL); r(c,15,12,1,4,hairD);
  } else if(style === 'stubble'){
    r(c,12,11,1,1,hairD); r(c,14,12,1,1,hairD); r(c,16,12,1,1,hairD); r(c,18,11,1,1,hairD);
    r(c,13,12,1,1,hair); r(c,17,12,1,1,hair);
  }
}
function drawDwarfBeard(c, hair, hairL, hairD, style, clasp){
  if(style === 'short'){
    r(c,11,13,10,2,hair); r(c,12,15,8,2,hair); r(c,13,17,6,1,hairD);
    r(c,12,14,3,1,hairL); r(c,17,15,2,2,hairL); r(c,15,15,1,3,hairD);
    return;
  }
  r(c,11,13,10,2,hair); r(c,12,14,3,1,hairL); r(c,17,14,3,1,hairL);
  r(c,11,15,10,4,hair); r(c,12,19,8,2,hair); r(c,13,21,6,1,hair);
  if(style === 'long'){
    r(c,14,22,4,1,hair); r(c,15,23,2,1,hairD);
    r(c,15,15,1,7,hairD);
  } else {
    r(c,14,22,4,1,hairD);
    r(c,15,15,1,6,hairD);
  }
  r(c,12,15,3,3,hairL); r(c,17,16,2,3,hairL);
  r(c,11,18,2,1,hairD); r(c,19,18,2,1,hairD);
  r(c,12,19,2,2,clasp || P.copperLight); r(c,18,19,2,2,clasp || P.copperLight);
  r(c,12,21,1,1,hairD); r(c,19,21,1,1,hairD);
  if(style === 'long'){
    r(c,13,20,1,1,hairL); r(c,19,20,1,1,hairL);
  }
}
function drawTunic(c,b,main,light,dark,opts){
  opts = opts || {};
  r(c,b.tx,b.ty,b.tw,b.th,main);
  r(c,b.tx+2,b.ty+1,Math.max(3,b.tw-6),5,light);
  r(c,b.tx,b.ty+b.th-3,2,3,dark);
  r(c,b.tx+b.tw-2,b.ty+b.th-3,2,3,dark);
  r(c,b.tx-1,b.ty,2,2,light); r(c,b.tx+b.tw-1,b.ty,2,2,light);
  if(!opts.noBelt){
    r(c,b.tx,b.beltY,b.tw,2,opts.belt||P.leather);
    const bx = b.tx + Math.floor(b.tw/2) - 1;
    r(c,bx,b.beltY,2,2,opts.buckle||P.copperLight);
    r(c,bx,b.beltY,1,1,P.goldLight);
  }
}
function drawShortSleeves(c,b,main,light){
  r(c,b.armL,b.armTop,b.armW,3,main); r(c,b.armL,b.armTop,1,2,light);
  r(c,b.armR,b.armTop,b.armW,3,main); r(c,b.armR,b.armTop,1,2,light);
  r(c,b.armL,b.armTop+3,b.armW,1,P.stoneDeep);
  r(c,b.armR,b.armTop+3,b.armW,1,P.stoneDeep);
}
function drawVest(c,b,main,light,dark,shirt){
  const cx = b.tx + Math.floor(b.tw/2);
  const leftW = Math.floor(b.tw/2)-1;
  r(c,b.tx,b.ty,leftW,b.th-1,main);
  r(c,cx+1,b.ty,b.tw-leftW-2,b.th-1,main);
  r(c,b.tx+leftW,b.ty,2,b.th-1,shirt||P.white);
  r(c,b.tx+leftW+1,b.ty,1,b.th-2,P.stoneDark);
  r(c,b.tx+1,b.ty+1,2,4,light);
  r(c,cx+2,b.ty+1,2,4,light);
  r(c,b.tx,b.ty+b.th-4,1,3,dark);
  r(c,b.tx+b.tw-1,b.ty+b.th-4,1,3,dark);
  r(c,cx+2,b.ty+4,1,1,P.goldLight); r(c,cx+2,b.ty+6,1,1,P.goldLight);
  r(c,b.tx+leftW-1,b.ty,1,2,light); r(c,cx+2,b.ty,1,2,light);
}
function drawCoat(c,b,main,light,dark,opts){
  opts = opts || {};
  drawTunic(c,b,main,light,dark,{noBelt:true});
  const cx = b.tx + Math.floor(b.tw/2);
  const shirt = opts.shirt || P.cream;
  r(c,cx-1,b.ty,2,4,shirt); r(c,cx-1,b.ty+3,1,1,dark);
  r(c,b.tx+1,b.ty,3,5,light); r(c,b.tx+2,b.ty,1,4,dark);
  r(c,b.tx+b.tw-4,b.ty,3,5,light); r(c,b.tx+b.tw-3,b.ty,1,4,dark);
  for(let y=b.ty+4; y<b.beltY; y+=2) r(c,cx+2,y,1,1,opts.button||P.goldLight);
  const tailBottom = opts.tailBottom || 26;
  const tw = Math.max(2,Math.floor(b.tw/3)-1);
  r(c,b.tx,b.beltY,tw,tailBottom-b.beltY,main);
  r(c,b.tx+b.tw-tw,b.beltY,tw,tailBottom-b.beltY,main);
  r(c,b.tx,b.beltY+1,1,tailBottom-b.beltY-1,light);
  r(c,b.tx+b.tw-1,b.beltY+1,1,tailBottom-b.beltY-1,dark);
  r(c,b.tx,b.tailBottom,tw,1,dark); r(c,b.tx+b.tw-tw,b.tailBottom,tw,1,dark);
  r(c,b.tx,b.beltY,b.tw,2,opts.belt||P.leather);
  r(c,cx-1,b.beltY,2,2,opts.buckle||P.copperLight);
}
function drawRobe(c,b,main,light,dark,accent,opts){
  opts = opts || {};
  const hem = opts.hemY || 27;
  const sx = b.tx-1, sw = b.tw+2;
  r(c,sx,b.beltY,sw,hem-b.beltY,main);
  r(c,sx+2,b.beltY,Math.max(3,b.tw-3),hem-b.beltY-1,light);
  r(c,sx,b.beltY+1,2,hem-b.beltY-1,dark);
  r(c,sx+sw-2,b.beltY+1,2,hem-b.beltY-1,dark);
  r(c,sx,hem,sw,1,accent||light);
  r(c,sx+1,hem+1,2,1,main); r(c,sx+sw-3,hem+1,2,1,main);
  r(c,sx+Math.floor(sw/2)-1,b.beltY+2,1,hem-b.beltY-3,dark);
  r(c,sx+3,b.beltY+3,1,hem-b.beltY-5,light);
  drawTunic(c,b,main,light,dark,{noBelt:true});
  if(opts.sash){
    r(c,b.tx,b.beltY,b.tw,2,opts.sash);
    const bx = b.tx + Math.floor(b.tw/2) - 1;
    r(c,bx,b.beltY,2,2,opts.sashLight||accent||light);
  }
}
function drawApron(c,b,main,light,dark,opts){
  opts = opts || {};
  const cx = b.tx + Math.floor(b.tw/2);
  const w = opts.w || Math.max(6,b.tw-4);
  const x = cx - Math.floor(w/2);
  const y = opts.y || b.ty+2;
  const bottom = opts.bottom || 25;
  r(c,x,y,w,bottom-y,main);
  r(c,x+1,y,Math.max(2,w-3),bottom-y-2,light);
  r(c,x+w-1,y+1,1,bottom-y-2,dark);
  r(c,cx-1,bottom-4,3,2,dark); r(c,cx-1,bottom-4,2,1,light);
  r(c,x+1,b.ty,1,y-b.ty,main); r(c,x+w-2,b.ty,1,y-b.ty,main);
  r(c,x+1,b.ty,1,2,light);
  if(opts.tie){
    r(c,b.tx,b.beltY,2,2,main); r(c,b.tx+b.tw-2,b.beltY,2,2,main);
  }
}
function drawArmor(c,b,plate,light,dark,accent,opts){
  opts = opts || {};
  const cx = b.tx + Math.floor(b.tw/2);
  r(c,b.tx,b.ty,b.tw,b.th-1,plate);
  r(c,b.tx+2,b.ty+1,Math.max(2,b.tw-6),5,light);
  r(c,b.tx,b.ty+2,2,b.th-4,dark);
  r(c,b.tx+b.tw-2,b.ty+2,2,b.th-4,dark);
  r(c,cx-2,b.ty+1,4,1,accent||light);
  r(c,cx-1,b.ty+2,2,5,accent||plate);
  r(c,cx-1,b.ty+2,1,4,light);
  r(c,b.armL-1,b.ty-1,b.armW+3,2,plate);
  r(c,b.armL-1,b.ty-1,b.armW+2,1,light);
  r(c,b.armR-2,b.ty-1,b.armW+3,2,plate);
  r(c,b.armR-2,b.ty-1,b.armW+2,1,light);
  r(c,b.armL-1,b.ty+1,b.armW+3,1,dark);
  r(c,b.armR-2,b.ty+1,b.armW+3,1,dark);
  r(c,b.armL,b.ty,1,1,P.copperLight); r(c,b.armR+b.armW-1,b.ty,1,1,P.copperLight);
  r(c,b.tx,b.beltY,b.tw,2,opts.belt||P.leatherDark);
  r(c,cx-1,b.beltY,2,2,P.copperLight);
  const tY=b.beltY+2, tH=opts.tassetH||3;
  r(c,b.tx+1,tY,3,tH,plate); r(c,b.tx+b.tw-4,tY,3,tH,plate);
  r(c,b.tx+1,tY,3,1,light); r(c,b.tx+b.tw-4,tY,3,1,light);
  r(c,cx-1,tY,2,tH,accent||dark);
  r(c,b.tx+1,tY+tH-1,3,1,dark); r(c,b.tx+b.tw-4,tY+tH-1,3,1,dark);
}
function drawCloakBack(c,b,main,light,dark,opts){
  opts = opts || {};
  const xL = b.tx-5, xR = b.tx+b.tw+1;
  const top = b.ty-2, bottom = opts.bottom || 27;
  r(c,xL,top,4,bottom-top,main);
  r(c,xR,top,4,bottom-top,main);
  r(c,b.tx-3,top,b.tw+6,2,main);
  r(c,xL,top,1,10,light); r(c,xR+3,top,1,10,dark);
  r(c,xL,bottom,4,1,dark); r(c,xR,bottom,4,1,dark);
  r(c,xL+1,bottom-3,1,3,light); r(c,xR+1,bottom-2,1,2,dark);
}
function drawHood(c,main,light,dark,opts){
  opts = opts || {};
  r(c,11,3,10,2,main); r(c,12,2,8,1,main); r(c,14,1,4,1,dark);
  r(c,9,5,3,8,main); r(c,20,5,3,8,main);
  r(c,10,4,2,2,light); r(c,20,4,2,2,light);
  r(c,10,12,12,2,main); r(c,10,13,12,1,dark);
  r(c,11,6,1,6,dark); r(c,20,6,1,6,dark);
  if(opts.trim){ r(c,9,12,1,1,opts.trim); r(c,22,12,1,1,opts.trim); r(c,11,3,1,1,opts.trim); }
}
function drawDwarfHood(c,main,light,dark,opts){
  opts = opts || {};
  r(c,10,5,12,3,main); r(c,11,4,10,1,main); r(c,13,3,6,1,dark);
  r(c,8,7,3,9,main); r(c,21,7,3,9,main);
  r(c,9,6,2,2,light); r(c,21,6,2,2,light);
  r(c,9,15,14,2,main); r(c,9,16,14,1,dark);
  r(c,10,8,1,7,dark); r(c,21,8,1,7,dark);
  if(opts.trim){ r(c,8,15,1,1,opts.trim); r(c,23,15,1,1,opts.trim); }
}
function drawWideHat(c,main,light,dark,band,opts){
  opts = opts || {};
  const y = opts.y || 6;
  const xL = opts.xL || 8, w = opts.w || 16;
  r(c,xL,y,w,2,main); r(c,xL,y,w,1,light); r(c,xL,y+2,w,1,dark);
  const cx = xL + Math.floor(w/2);
  const cw = opts.crownW || 10;
  const cx0 = cx - Math.floor(cw/2);
  r(c,cx0,y-4,cw,4,main);
  r(c,cx0+1,y-5,cw-2,1,main);
  r(c,cx0+1,y-4,3,2,light);
  r(c,cx0+cw-2,y-4,2,4,dark);
  r(c,cx0,y-1,cw,1,band);
  if(opts.feather){
    const fx = cx0+cw;
    r(c,fx,y-6,1,5,opts.feather); r(c,fx+1,y-5,1,3,opts.feather);
    r(c,fx,y-5,1,1,opts.featherLight||opts.feather);
  }
}
function drawTopHat(c,main,light,dark,band){
  r(c,9,6,15,2,main); r(c,9,6,15,1,light); r(c,9,8,15,1,dark);
  r(c,11,2,10,5,main); r(c,12,1,8,1,main);
  r(c,12,2,3,3,light); r(c,19,2,2,4,dark);
  r(c,11,5,10,1,band); r(c,12,4,1,1,P.goldLight);
}
function drawCaptainHat(c,main,light,dark,band,plume,plumeL){
  r(c,8,5,16,2,main); r(c,8,5,16,1,light); r(c,8,7,16,1,dark);
  r(c,11,2,10,4,main); r(c,12,1,8,1,main);
  r(c,12,2,3,2,light); r(c,19,2,2,3,dark);
  r(c,11,5,10,1,band);
  r(c,8,3,2,3,main); r(c,8,3,1,2,light); r(c,22,3,2,3,main); r(c,23,3,1,2,dark);
  r(c,22,1,2,3,plume); r(c,23,2,1,3,plumeL); r(c,24,3,1,2,plume);
  r(c,14,4,2,1,P.goldLight);
}
function drawHelmet(c,plate,light,dark,opts){
  opts = opts || {};
  r(c,11,4,10,4,plate); r(c,13,3,6,1,plate);
  r(c,12,4,3,2,light); r(c,19,4,2,3,dark);
  r(c,11,7,10,1,dark);
  r(c,10,7,2,5,plate); r(c,10,7,1,4,light);
  r(c,20,7,2,5,plate); r(c,21,7,1,4,dark);
  r(c,15,6,2,6,plate); r(c,15,6,1,4,light);
  r(c,11,5,1,1,P.copperLight); r(c,20,5,1,1,P.copperLight);
  if(opts.crest){
    r(c,15,1,2,3,opts.crest); r(c,16,2,1,4,opts.crest);
    r(c,14,2,1,2,opts.crestLight||opts.crest);
  }
  if(opts.horns){
    const horn = opts.horn||P.bone, hornL = opts.hornLight||P.white;
    r(c,8,4,3,2,horn); r(c,7,2,2,2,horn); r(c,7,2,1,1,hornL);
    r(c,21,4,3,2,horn); r(c,23,2,2,2,horn); r(c,24,2,1,1,hornL);
  }
}
function drawDwarfHelmet(c,plate,light,dark,opts){
  opts = opts || {};
  r(c,11,7,10,4,plate); r(c,13,6,6,1,plate);
  r(c,12,7,3,2,light); r(c,19,7,2,3,dark);
  r(c,11,10,10,1,dark);
  r(c,10,10,2,5,plate); r(c,10,10,1,4,light);
  r(c,20,10,2,5,plate); r(c,21,10,1,4,dark);
  r(c,15,9,2,6,plate); r(c,15,9,1,4,light);
  r(c,11,8,1,1,P.copperLight); r(c,20,8,1,1,P.copperLight);
  if(opts.horns){
    const horn = opts.horn||P.bone, hornL = opts.hornLight||P.white;
    r(c,8,8,3,2,horn); r(c,7,6,2,2,horn); r(c,7,6,1,1,hornL);
    r(c,21,8,3,2,horn); r(c,23,6,2,2,horn); r(c,24,6,1,1,hornL);
  }
  if(opts.crest){
    r(c,15,4,2,3,opts.crest); r(c,16,5,1,3,opts.crest);
  }
}
function drawKnitCap(c,main,light,dark,fold){
  r(c,11,4,9,3,main); r(c,12,3,7,1,main);
  r(c,12,4,3,2,light); r(c,19,5,1,2,dark);
  r(c,11,6,9,2,fold); r(c,11,6,9,1,light);
  r(c,12,7,1,1,dark); r(c,15,7,1,1,dark); r(c,18,7,1,1,dark);
  r(c,14,2,3,1,fold);
}
function drawCirclet(c,metal,light,gem){
  r(c,11,6,9,1,metal); r(c,12,6,2,1,light); r(c,18,6,1,1,light);
  r(c,15,5,2,2,gem); r(c,15,5,1,1,P.white);
}
function drawLeafCrown(c){
  r(c,10,5,2,2,P.mossMid); r(c,12,4,2,2,P.mossLight);
  r(c,15,5,2,2,P.greenLight); r(c,18,4,2,2,P.mossLight); r(c,20,5,2,2,P.mossMid);
  r(c,11,6,1,1,P.mossPale); r(c,16,5,1,1,P.white); r(c,19,6,1,1,P.mossPale);
}
function drawGoggles(c){
  r(c,11,6,8,1,P.leatherDark);
  r(c,12,5,3,2,P.cyanMid); r(c,16,5,3,2,P.cyanMid);
  r(c,13,5,1,1,P.cyanPale); r(c,17,5,1,1,P.cyanPale);
  r(c,12,4,3,1,P.copperLight); r(c,16,4,3,1,P.copperLight);
  r(c,15,5,1,1,P.copper);
}
function drawStrap(c,x,y,steps,col,light,slope){
  slope = slope || 0.55;
  for(let i=0;i<steps;i++){
    const px = x+i, py = y+Math.floor(i*slope);
    r(c,px,py,1,1,col);
    if(i%3===0) r(c,px,py,1,1,light);
  }
}
function drawStaffShaft(c,x,topY,wood,woodL,woodD){
  r(c,x,topY,2,30-topY,wood);
  r(c,x,topY,1,29-topY,woodL);
  r(c,x-1,topY+8,4,1,woodL);
  r(c,x+2,topY+16,1,2,woodD);
}
function drawSunStaff(c){
  drawStaffShaft(c,24,8,P.copperDark,P.copperLight,P.copperDeep);
  r(c,23,3,4,1,P.gold); r(c,22,4,6,3,P.gold); r(c,23,7,4,1,P.gold);
  r(c,24,4,2,2,P.goldLight); r(c,24,4,1,1,P.white);
  r(c,22,5,1,1,P.goldDark); r(c,27,5,1,1,P.goldDark);
  r(c,25,2,1,1,P.goldLight); r(c,21,5,1,1,P.goldLight); r(c,28,5,1,1,P.goldLight);
  r(c,24,8,2,1,P.goldDark);
}
function drawLeafStaff(c){
  drawStaffShaft(c,24,10,'#3b5a32',P.mossLight,'#24361f');
  r(c,23,7,2,3,P.mossMid); r(c,25,5,2,3,P.mossMid); r(c,26,4,2,2,P.mossLight);
  r(c,27,5,1,2,P.moss); r(c,21,6,2,2,P.mossLight); r(c,22,5,1,2,P.mossMid);
  r(c,22,8,2,1,P.moss); r(c,24,6,1,1,P.greenLight); r(c,26,5,1,1,P.mossPale);
  r(c,23,9,2,1,P.mossPale);
}
function drawRuneStaff(c){
  drawStaffShaft(c,24,10,P.leatherDark,P.copper,P.copperDeep);
  r(c,22,5,6,5,P.stoneDark); r(c,23,4,4,1,P.stone); r(c,23,5,4,3,P.stone);
  r(c,24,5,2,3,P.gold); r(c,25,5,1,2,P.goldLight);
  r(c,22,8,1,2,P.copper); r(c,27,8,1,2,P.copper);
  r(c,21,6,1,1,P.goldLight); r(c,28,7,1,1,P.goldLight);
  r(c,24,6,1,1,P.white);
}
function drawFlameStaff(c){
  // Copia fiel del bastón del Chamán Orco aprobado.
  r(c,24,6,2,22,'#5a3a22'); r(c,24,6,1,22,'#3f2516');
  r(c,23,7,3,1,'#7a4e2e'); r(c,22,5,2,2,'#7a4e2e');
  r(c,23,2,4,4,'#0e5f66'); r(c,22,4,5,3,'#1fa6a1'); r(c,24,1,2,2,'#1fa6a1');
  r(c,23,3,3,3,'#6fe3d6'); r(c,24,3,1,2,'#d8fff7');
  r(c,24,2,1,2,'#d8fff7'); r(c,25,6,2,1,'#0e5f66'); r(c,22,2,1,1,'#6fe3d6'); r(c,27,4,1,1,'#6fe3d6');
  r(c,23,5,1,1,'#d8fff7'); r(c,24,8,1,15,'#8a5a35'); r(c,23,15,4,1,'#b9a77e'); r(c,23,22,4,1,'#b9a77e');
  r(c,22,12,2,3,'#d8c9a2'); r(c,22,13,1,1,'#1d1a16'); r(c,23,9,1,2,'#c14d35');
}
function drawSpear(c){
  const x=25;
  r(c,x,6,2,24,P.copperDark); r(c,x,6,1,23,P.copper);
  r(c,x,2,2,4,P.steelLight); r(c,x-1,4,4,2,P.steel); r(c,x,6,2,1,P.steelDark);
  r(c,x,2,1,3,P.white); r(c,x-1,6,4,1,P.gold);
  r(c,x-1,7,1,4,P.blue); r(c,x+1,7,1,3,P.blueLight); r(c,x-1,11,1,1,P.blueDark);
}
function drawBow(c){
  const wood=P.leatherLight, woodL=P.copperLight, woodD=P.leatherDark;
  r(c,26,6,1,3,wood); r(c,27,8,1,4,wood); r(c,28,12,1,8,wood); r(c,27,20,1,4,wood); r(c,26,24,1,3,wood);
  r(c,27,7,1,2,woodL); r(c,28,12,1,3,woodL); r(c,27,20,1,2,woodD);
  r(c,25,6,1,20,P.cream); r(c,26,14,2,5,P.leatherDark); r(c,27,15,1,3,P.copperLight);
}
function drawQuiver(c){
  r(c,22,11,4,10,P.leather); r(c,22,11,1,9,P.leatherLight); r(c,25,12,1,8,P.leatherDark);
  r(c,22,20,4,1,P.copper);
  r(c,22,6,1,5,P.copperLight); r(c,24,5,1,6,P.copperLight); r(c,25,7,1,4,P.copperDark);
  r(c,21,5,2,2,P.mossLight); r(c,23,4,2,2,P.mossLight); r(c,25,6,1,2,P.amberLight);
}
function drawHammer(c){
  const x=24;
  r(c,x,14,2,16,P.leatherDark); r(c,x,14,1,15,P.copperLight);
  r(c,20,10,8,4,P.steel); r(c,21,9,6,1,P.steelLight); r(c,21,10,4,2,P.steelLight);
  r(c,27,10,1,4,P.steelDark); r(c,28,11,1,2,P.white); r(c,22,13,4,1,P.steelDeep);
  r(c,23,14,1,1,P.copper); r(c,28,9,1,1,P.orangeLight); r(c,27,8,1,1,P.goldLight);
}
function drawPickaxe(c){
  r(c,26,11,2,19,P.leatherDark); r(c,26,11,1,18,P.copperLight);
  r(c,22,9,8,2,P.steel); r(c,23,8,6,1,P.steelLight);
  r(c,22,11,2,1,P.steel); r(c,29,11,2,1,P.steel); r(c,30,10,1,2,P.steelDark);
  r(c,23,8,3,1,P.white); r(c,25,10,2,1,P.steelDeep);
}
function drawAxe(c){
  r(c,24,11,2,19,P.leatherDark); r(c,24,11,1,18,P.copperLight);
  r(c,25,8,4,1,P.steelLight); r(c,25,9,5,4,P.steel);
  r(c,26,13,4,1,P.steel); r(c,25,10,1,3,P.steelDark);
  r(c,28,8,2,2,P.white); r(c,29,10,1,3,P.steelLight); r(c,30,11,1,2,P.steelDark);
  r(c,26,12,2,1,P.steelDeep); r(c,29,7,1,1,P.orangeLight);
}
function drawMug(c){
  r(c,23,18,5,6,P.copper); r(c,23,18,5,1,P.copperLight);
  r(c,24,19,3,4,P.leatherLight); r(c,27,19,1,5,P.copperDark);
  r(c,28,20,1,3,P.copper); r(c,29,21,1,1,P.copper);
  r(c,23,17,5,2,P.white); r(c,24,16,3,1,P.cream); r(c,25,17,1,1,P.creamDark);
  r(c,24,20,1,2,P.white);
}
function drawBook(c,skin,skinD){
  r(c,5,18,6,6,P.nightMid); r(c,5,18,6,1,P.nightLight);
  r(c,6,19,4,4,P.cream); r(c,6,19,4,1,P.bone);
  r(c,5,18,1,6,P.nightDeep); r(c,10,19,1,5,P.nightDeep);
  r(c,7,20,2,1,P.stoneDark); r(c,7,22,2,1,P.stoneDark);
  r(c,9,21,1,2,P.goldLight);
  r(c,8,22,2,1,skin); r(c,8,23,1,1,skinD);
}
function drawFlask(c){
  r(c,24,19,4,5,P.cyanMid); r(c,24,19,1,5,P.cyanPale);
  r(c,25,20,2,3,P.purple); r(c,26,21,1,2,P.purpleLight);
  r(c,25,17,2,2,P.cream); r(c,25,16,2,1,P.copperLight); r(c,25,18,2,1,P.cyanPale);
  r(c,24,23,4,1,P.cyanDark);
}
function drawRod(c,skin,skinD){
  r(c,25,5,2,24,P.copperDark); r(c,25,5,1,23,P.copperLight);
  r(c,25,4,2,1,P.copper); r(c,27,4,1,2,P.cream);
  r(c,28,6,1,10,P.cream); r(c,28,16,1,2,P.cream); r(c,27,18,1,1,P.red); r(c,27,19,1,1,P.white);
  r(c,26,14,2,2,P.steelDark); r(c,26,14,1,1,P.steelLight);
  r(c,23,20,2,2,skin); r(c,23,21,2,1,skinD);
}
function drawBasket(c,skin,skinD){
  r(c,4,20,6,5,P.copperDark); r(c,5,20,4,4,P.leatherLight); r(c,4,24,6,1,P.copperDeep);
  r(c,5,21,1,3,P.copperLight); r(c,8,21,1,3,P.copperDark);
  r(c,4,19,1,2,P.copper); r(c,5,18,4,1,P.copper); r(c,9,19,1,2,P.copper);
  r(c,5,16,1,3,P.mossLight); r(c,4,17,2,2,P.mossMid);
  r(c,7,15,1,4,P.greenLight); r(c,6,17,2,2,P.mossMid); r(c,8,16,1,2,P.mossLight);
  r(c,5,15,1,1,P.mossPale); r(c,8,15,1,1,P.greenLight);
  r(c,8,21,2,2,skin); r(c,8,22,2,1,skinD);
}
function drawShield(c,skin,skinD){
  r(c,6,13,3,1,P.mossLight); r(c,5,14,5,2,P.mossMid);
  r(c,4,16,7,6,P.moss); r(c,5,22,5,2,P.mossMid); r(c,6,24,3,1,P.moss);
  r(c,4,16,7,1,P.mossLight); r(c,5,14,1,8,P.mossLight);
  r(c,9,16,2,6,'#2a3a20');
  r(c,6,15,3,7,P.steel); r(c,7,16,1,5,P.steelLight);
  r(c,7,18,1,1,P.goldLight); r(c,6,20,3,1,P.steelDark);
  r(c,8,21,2,2,skin); r(c,8,22,2,1,skinD);
}
function drawBackpack(c){
  r(c,22,13,4,9,P.leather); r(c,22,13,1,8,P.leatherLight); r(c,25,14,1,7,P.leatherDark);
  r(c,22,21,4,1,P.copper); r(c,23,15,2,2,P.leatherLight);
  r(c,10,11,13,3,P.amber); r(c,10,11,13,1,P.amberLight); r(c,10,13,13,1,P.amberDark);
  r(c,14,12,1,1,P.copperDark); r(c,19,12,1,1,P.copperDark);
}
function drawCrate(c,skin,skinD){
  r(c,4,19,6,5,P.copperDark); r(c,5,19,4,4,P.leatherLight); r(c,4,23,6,1,P.copperDeep);
  r(c,5,19,1,4,P.copper); r(c,8,19,1,4,P.copper); r(c,4,21,6,1,P.copperDark);
  r(c,5,18,1,1,P.goldLight); r(c,7,17,1,1,P.goldLight); r(c,8,18,1,1,P.gold);
  r(c,8,21,2,2,skin); r(c,8,22,2,1,skinD);
}
function drawLantern(c,skin,skinD){
  r(c,25,18,1,2,P.steelDark); r(c,26,19,1,1,P.steel);
  r(c,24,20,4,1,P.steelDark); r(c,24,21,4,4,P.gold); r(c,25,21,2,3,P.goldLight);
  r(c,25,22,1,1,P.white); r(c,24,25,4,1,P.steelDark);
  r(c,23,20,2,2,skin); r(c,23,21,2,1,skinD);
}
function drawCoinPouch(c){
  r(c,18,19,3,3,P.leather); r(c,18,19,3,1,P.copperLight);
  r(c,19,18,1,1,P.copperDark); r(c,19,20,1,1,P.goldLight); r(c,20,21,1,1,P.gold);
}
function drawOrePouch(c,x,y){
  x = x||18; y = y||19;
  r(c,x,y,4,4,P.leather); r(c,x,y,4,1,P.leatherLight); r(c,x+1,y-1,2,1,P.copper);
  r(c,x+1,y+1,1,1,P.goldLight); r(c,x+3,y+2,1,1,P.gold); r(c,x+2,y+3,1,1,P.amberLight);
}
function drawScale(c,skin,skinD){
  r(c,7,18,1,6,P.gold); r(c,7,23,3,1,P.goldDark); r(c,8,22,1,1,P.goldLight);
  r(c,4,19,7,1,P.gold); r(c,5,18,1,1,P.goldLight); r(c,9,18,1,1,P.goldLight);
  r(c,4,20,1,2,P.goldDark); r(c,10,20,1,2,P.goldDark);
  r(c,3,22,3,1,P.goldLight); r(c,9,22,3,1,P.goldLight);
  r(c,4,23,1,1,P.gold); r(c,10,23,1,1,P.gold);
  r(c,8,21,2,2,skin); r(c,8,22,2,1,skinD);
}
/* HUMANOS */
function drawAldric(c){
  const sk = SKIN.human;
  drawHumanBody(c,{skin:sk,shirt:P.cream,shirtLight:P.white,shirtDark:P.creamDark,sleeve:P.nightMid,sleeveLight:P.nightLight,cuff:P.nightDeep,pants:P.nightDeep,pantsLight:P.nightMid,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#4a4038',hairLight:'#6f6152',hairDark:'#2a2420',hairStyle:'short'});
  drawCoat(c,HB,P.nightMid,P.nightLight,P.nightDeep,{shirt:P.cream,tailBottom:26,belt:P.leatherDark,buckle:P.gold});
  r(c,15,16,2,3,P.gold); r(c,15,16,1,1,P.goldLight); r(c,16,17,1,1,P.goldDark);
  r(c,12,18,3,1,P.gold); r(c,15,19,1,1,P.goldLight); r(c,18,18,1,1,P.gold);
  r(c,14,13,3,1,P.white); r(c,15,13,1,1,P.creamDark);
  drawTopHat(c,P.nightMid,P.nightLight,P.nightDeep,P.gold);
  r(c,16,8,3,1,P.gold); r(c,16,11,3,1,P.gold); r(c,16,9,1,2,P.gold); r(c,18,9,1,2,P.gold);
  r(c,19,11,1,2,P.goldDark); r(c,20,13,1,1,P.gold);
  drawCoinPouch(c);
  drawBook(c,sk.s,sk.d);
}
function drawElowen(c){
  const sk = SKIN.pale;
  drawHumanBody(c,{skin:sk,shirt:P.cream,shirtLight:'#f4eedb',shirtDark:P.creamDark,sleeve:P.cream,sleeveLight:'#f4eedb',cuff:P.gold,pants:P.creamDark,pantsLight:P.cream,boots:P.leather,bootsLight:P.leatherLight,bootsDark:P.leatherDark,belt:P.gold,hair:'#b8b09a',hairLight:'#d8d0b8',hairDark:'#8a8370',hairStyle:'short'});
  drawRobe(c,HB,P.cream,'#f4eedb',P.creamDark,P.gold,{sash:P.goldLight,sashLight:P.gold});
  r(c,13,14,1,11,P.goldLight); r(c,18,14,1,11,P.goldLight);
  r(c,13,14,1,1,P.gold); r(c,18,14,1,1,P.gold);
  r(c,13,18,1,1,P.gold); r(c,18,18,1,1,P.gold);
  r(c,13,22,1,1,P.gold); r(c,18,22,1,1,P.gold);
  r(c,15,15,2,2,P.gold); r(c,14,16,1,1,P.goldLight); r(c,17,16,1,1,P.goldLight); r(c,15,16,1,1,P.white);
  drawHood(c,P.cream,'#f4eedb',P.creamDark,{trim:P.gold});
  drawSunStaff(c);
}
function drawLyra(c){
  const sk = SKIN.pale;
  drawHumanBody(c,{skin:sk,shirt:'#4a2870',shirtLight:'#7b3fb0',shirtDark:'#2d1747',sleeve:'#4a2870',sleeveLight:'#7b3fb0',cuff:P.purpleLight,pants:'#2d1747',pantsLight:'#4a2870',boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#2e2438',hairLight:'#4b3b5e',hairDark:'#1c1624',hairStyle:'braids'});
  drawRobe(c,HB,'#4a2870','#7b3fb0','#2d1747',P.purpleLight,{sash:P.copperLight,sashLight:P.goldLight});
  drawApron(c,HB,P.leatherDark,P.leather,P.copperDeep,{y:16,bottom:24,w:6,tie:true});
  r(c,11,18,1,2,P.purpleLight); r(c,11,17,1,1,P.copperLight);
  r(c,20,18,1,2,P.greenLight); r(c,20,17,1,1,P.copperLight);
  r(c,14,17,1,1,P.cyanPale); r(c,14,18,1,1,P.cyanMid);
  drawHood(c,'#4a2870','#7b3fb0','#2d1747',{trim:P.purpleLight});
  drawGoggles(c);
  drawFlask(c);
}
function drawBram(c){
  const sk = {s:'#d2a17b',l:'#e6bc95',d:'#ab7c58'};
  drawHumanBody(c,{skin:sk,shirt:P.white,shirtLight:'#f5efdc',shirtDark:P.creamDark,sleeve:P.white,sleeveLight:'#f5efdc',cuff:P.creamDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#5a3d28',hairLight:'#7a5638',hairDark:'#3a2518',hairStyle:'bald'});
  drawVest(c,HB,P.red,'#f87171',P.redDark,P.white);
  r(c,8,18,3,3,sk.s); r(c,8,18,1,2,sk.l); r(c,8,20,3,1,sk.d);
  r(c,21,18,3,3,sk.s); r(c,21,18,1,2,sk.l); r(c,21,20,3,1,sk.d);
  r(c,8,15,3,3,P.white); r(c,8,17,3,1,P.creamDark);
  r(c,21,15,3,3,P.white); r(c,21,17,3,1,P.creamDark);
  drawApron(c,HB,P.cream,'#f2ead2',P.creamDark,{y:17,bottom:24,w:6,tie:true});
  drawHumanBeard(c,'#5a3d28','#7a5638','#3a2518','mustache');
  drawMug(c);
}
function drawGaren(c){
  const sk = SKIN.tan;
  drawHumanBody(c,{skin:sk,shirt:P.stoneDark,shirtLight:P.stone,sleeve:sk.s,sleeveLight:sk.l,cuff:sk.d,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#2a2420',hairLight:'#463b34',hairDark:'#17120f',hairStyle:'short'});
  r(c,7,15,2,3,sk.s); r(c,7,15,1,2,sk.l); r(c,23,15,2,3,sk.s); r(c,23,15,1,2,sk.l);
  drawApron(c,HB,P.leatherDark,P.leather,P.copperDeep,{y:15,bottom:25,w:8,tie:true});
  r(c,8,19,3,2,P.leatherDark); r(c,8,19,3,1,P.copperLight);
  r(c,21,19,3,2,P.leatherDark); r(c,21,19,3,1,P.copperLight);
  r(c,10,17,1,1,'#2a2420'); r(c,22,18,1,1,'#2a2420'); r(c,14,22,1,1,'#3a2e26'); r(c,13,23,1,1,'#3a2e26');
  drawHumanBeard(c,'#2a2420','#463b34','#17120f','full');
  drawHammer(c);
}
function drawMareo(c){
  const sk = SKIN.tan;
  drawCloakBack(c,HB,P.blueDark,P.blue,P.blueDeep,{bottom:26});
  drawHumanBody(c,{skin:sk,shirt:P.steelDark,shirtLight:P.steel,sleeve:P.blueDark,sleeveLight:P.blue,cuff:P.gold,pants:P.nightMid,pantsLight:P.nightLight,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#2a2420',hairLight:'#463b34',hairDark:'#17120f',hairStyle:'short'});
  drawArmor(c,HB,P.steel,P.steelLight,P.steelDark,P.blue,{tassetH:3});
  r(c,15,22,2,5,P.blue); r(c,15,22,1,4,P.blueLight); r(c,15,27,2,1,P.gold);
  r(c,8,14,3,1,P.gold); r(c,21,14,3,1,P.gold);
  r(c,8,14,2,2,P.blue); r(c,21,14,2,2,P.blueDark);
  drawCaptainHat(c,P.nightMid,P.nightLight,P.nightDeep,P.gold,P.blueLight,P.white);
  drawSpear(c);
}
function drawTomas(c){
  const sk = SKIN.tan;
  const coat='#b9852f', coatL='#d9a94a', coatD='#7a5620';
  drawHumanBody(c,{skin:sk,shirt:P.blueDeep,shirtLight:P.blueDark,sleeve:coat,sleeveLight:coatL,cuff:coatD,pants:P.blueDeep,pantsLight:P.blueDark,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#6b6257',hairLight:'#8f8678',hairDark:'#443d35',hairStyle:'short'});
  drawCoat(c,HB,coat,coatL,coatD,{shirt:P.blueDeep,tailBottom:26,belt:P.leatherDark,buckle:P.copper});
  r(c,12,13,8,2,P.blue); r(c,13,13,3,1,P.blueLight); r(c,19,14,1,3,P.blueDark);
  r(c,12,14,2,1,P.blueDark);
  r(c,12,25,3,1,P.blueDark); r(c,17,25,3,1,P.blueDark);
  drawHumanBeard(c,'#6b6257','#8f8678','#443d35','stubble');
  drawKnitCap(c,P.blueDark,P.blue,P.blueDeep,P.blue);
  drawRod(c,sk.s,sk.d);
}
function drawJarek(c){
  const sk = SKIN.tan;
  drawCloakBack(c,HB,P.amberDark,P.amber,P.leatherDark,{bottom:26});
  drawBackpack(c);
  drawHumanBody(c,{skin:sk,shirt:P.leather,shirtLight:P.leatherLight,sleeve:P.leather,sleeveLight:P.leatherLight,cuff:P.leatherDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#4a3526',hairLight:'#6b4c34',hairDark:'#2a1e16',hairStyle:'short'});
  drawCoat(c,HB,P.leather,P.leatherLight,P.leatherDark,{shirt:P.amberLight,tailBottom:26,belt:P.leatherDark,buckle:P.gold});
  drawStrap(c,12,15,8,P.leatherDark,P.copperLight,0.55);
  drawHumanBeard(c,'#4a3526','#6b4c34','#2a1e16','short');
  drawWideHat(c,P.leatherDark,P.leather,P.copperDeep,P.amber,{y:6,xL:8,w:16,crownW:10,feather:P.amberLight,featherLight:P.goldLight});
  drawStaffShaft(c,24,8,P.copperDark,P.copperLight,P.copperDeep);
  r(c,23,6,4,2,P.amber); r(c,24,6,2,1,P.amberLight); r(c,23,9,1,2,P.amberDark);
}
function drawMateo(c){
  const sk = SKIN.tan;
  const coat='#0f6b57', coatL='#2aa888', coatD='#0a3f35';
  drawHumanBody(c,{skin:sk,shirt:P.cream,shirtLight:P.white,sleeve:coat,sleeveLight:coatL,cuff:P.gold,pants:P.nightMid,pantsLight:P.nightLight,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#2e2a26',hairLight:'#4d463f',hairDark:'#1b1815',hairStyle:'short'});
  drawCoat(c,HB,coat,coatL,coatD,{shirt:P.cream,tailBottom:26,belt:P.leatherDark,buckle:P.gold,button:P.goldLight});
  drawCoinPouch(c);
  drawHumanBeard(c,'#2e2a26','#4d463f','#1b1815','goatee');
  r(c,19,10,1,1,P.goldLight);
  drawWideHat(c,coat,coatL,coatD,P.gold,{y:6,xL:8,w:16,crownW:10,feather:P.emeraldLight,featherLight:P.white});
  drawCrate(c,sk.s,sk.d);
}
function drawDwarfBedroll(c){
  r(c,7,12,16,3,P.amber); r(c,7,12,16,1,P.amberLight); r(c,7,14,16,1,P.amberDark);
  r(c,10,12,1,3,P.copperDark); r(c,19,12,1,3,P.copperDark);
}
function drawDwarfSatchel(c,skin,skinD){
  r(c,8,20,4,4,P.leather); r(c,8,20,4,1,P.leatherLight);
  r(c,9,21,2,2,P.leatherDark); r(c,10,22,1,1,P.goldLight); r(c,9,20,1,2,P.copperLight);
  r(c,8,23,2,2,skin); r(c,8,24,2,1,skinD);
}
function drawDain(c){
  const sk = SKIN.dwarf;
  const hair='#7a3e22', hairL='#a85a32', hairD='#4a2414';
  drawCloakBack(c,DB,P.amberDark,P.amber,P.leatherDark,{bottom:27});
  drawDwarfBedroll(c);
  drawDwarfBody(c,{skin:sk,shirt:P.leather,shirtLight:P.leatherLight,sleeve:P.leather,sleeveLight:P.leatherLight,cuff:P.leatherDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'short'});
  drawCoat(c,DB,P.leather,P.leatherLight,P.leatherDark,{shirt:P.amberLight,tailBottom:26,belt:P.leatherDark,buckle:P.gold});
  drawDwarfBeard(c,hair,hairL,hairD,'full',P.copperLight);
  drawWideHat(c,P.leatherDark,P.leather,P.copperDeep,P.amber,{y:7,xL:6,w:20,crownW:12,feather:P.amberLight,featherLight:P.goldLight});
  drawDwarfSatchel(c,sk.s,sk.d);
  drawStaffShaft(c,26,8,P.copperDark,P.copperLight,P.copperDeep);
  r(c,25,7,4,2,P.amber); r(c,26,7,2,1,P.amberLight); r(c,25,10,1,2,P.amberDark);
}
function drawThorek(c){
  const sk = SKIN.dwarf;
  const hair='#c9c4b2', hairL='#e8e3d0', hairD='#8f8a7a';
  drawDwarfBody(c,{skin:sk,shirt:P.nightMid,shirtLight:'#35457a',shirtDark:P.nightDeep,sleeve:P.nightMid,sleeveLight:'#35457a',cuff:P.gold,pants:P.nightDeep,pantsLight:P.nightMid,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.gold,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'short'});
  drawRobe(c,DB,P.nightMid,'#35457a',P.nightDeep,P.gold,{sash:P.gold,sashLight:P.goldLight});
  r(c,11,22,1,3,P.gold); r(c,10,23,3,1,P.goldLight);
  r(c,15,23,1,3,P.goldLight); r(c,14,24,3,1,P.gold);
  r(c,20,22,1,3,P.gold); r(c,19,23,3,1,P.goldLight);
  drawDwarfHood(c,P.nightMid,'#35457a',P.nightDeep,{trim:P.gold});
  r(c,11,7,10,1,P.gold); r(c,15,6,2,2,P.goldLight); r(c,15,6,1,1,P.white);
  drawDwarfBeard(c,hair,hairL,hairD,'long',P.goldLight);
  r(c,15,18,2,2,P.gold); r(c,15,18,1,1,P.white);
  drawRuneStaff(c);
  r(c,23,23,2,2,sk.s); r(c,23,24,2,1,sk.d);
}
function drawBrokk(c){
  const sk = SKIN.dwarf;
  const hair='#3a2a20', hairL='#6b4a2e', hairD='#1c1410';
  drawDwarfBody(c,{skin:sk,shirt:P.stoneDark,shirtLight:P.stone,sleeve:sk.s,sleeveLight:sk.l,cuff:sk.d,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'bald'});
  drawApron(c,DB,P.leatherDark,P.leather,P.copperDeep,{y:16,bottom:26,w:10,tie:true});
  r(c,6,21,4,2,P.leatherDark); r(c,6,21,4,1,P.copperLight);
  r(c,22,21,4,2,P.leatherDark); r(c,22,21,4,1,P.copperLight);
  r(c,8,19,1,1,'#2a2420'); r(c,24,20,1,1,'#2a2420'); r(c,14,23,1,1,'#3a2e26');
  r(c,13,9,2,1,'#3a2e26');
  drawDwarfBeard(c,hair,hairL,hairD,'full',P.orange);
  drawHammer(c);
  r(c,23,23,2,2,sk.s); r(c,23,24,2,1,sk.d);
}
function drawDurin(c){
  const sk = SKIN.dwarf;
  const hair='#8a3b22', hairL='#b85a32', hairD='#4a1e12';
  drawDwarfBody(c,{skin:sk,shirt:P.cream,shirtLight:'#f2ead2',sleeve:P.cream,sleeveLight:'#f2ead2',cuff:P.creamDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'bald'});
  drawVest(c,DB,P.red,'#f87171',P.redDark,P.cream);
  drawApron(c,DB,P.cream,'#f2ead2',P.creamDark,{y:18,bottom:26,w:8,tie:true});
  drawDwarfBeard(c,hair,hairL,hairD,'full',P.copperLight);
  drawMug(c);
  r(c,23,23,2,2,sk.s); r(c,23,24,2,1,sk.d);
}
function drawBofur(c){
  const sk = SKIN.dwarf;
  const hair='#b07a32', hairL='#d9a64a', hairD='#6b471e';
  drawDwarfBody(c,{skin:sk,shirt:P.leather,shirtLight:P.leatherLight,sleeve:P.leather,sleeveLight:P.leatherLight,cuff:P.leatherDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'short'});
  drawCoat(c,DB,P.leather,P.leatherLight,P.leatherDark,{shirt:P.amberLight,tailBottom:26,belt:P.leatherDark,buckle:P.gold});
  drawOrePouch(c,18,20);
  drawDwarfBeard(c,hair,hairL,hairD,'long',P.goldLight);
  r(c,11,6,10,3,P.leatherDark); r(c,12,5,8,1,P.leather); r(c,12,6,3,2,P.leatherLight);
  r(c,10,8,12,1,P.leatherDark); r(c,11,7,10,1,P.leather);
  r(c,15,6,2,2,P.gold); r(c,15,6,1,1,P.white); r(c,16,7,1,1,P.goldLight);
  r(c,15,3,1,2,P.cream); r(c,15,2,1,1,P.orangeLight); r(c,14,2,1,1,P.goldLight);
  drawPickaxe(c);
  r(c,24,23,2,2,sk.s); r(c,24,24,2,1,sk.d);
}
function drawThorin(c){
  const sk = SKIN.dwarf;
  const hair='#4a4640', hairL='#7a746a', hairD='#26231f';
  drawCloakBack(c,DB,P.orangeDark,P.orange,P.leatherDark,{bottom:27});
  drawDwarfBody(c,{skin:sk,shirt:P.steelDark,shirtLight:P.steel,sleeve:P.steel,sleeveLight:P.steelLight,cuff:P.copperLight,pants:P.steelDeep,pantsLight:P.steelDark,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'short'});
  drawArmor(c,DB,P.steel,P.steelLight,P.steelDark,P.orange,{tassetH:3});
  r(c,15,24,2,4,P.orange); r(c,15,24,1,3,P.orangeLight); r(c,15,27,2,1,P.gold);
  drawDwarfBeard(c,hair,hairL,hairD,'long',P.goldLight);
  drawAxe(c);
  r(c,23,23,2,2,sk.s); r(c,23,24,2,1,sk.d);
  drawDwarfHelmet(c,P.steel,P.steelLight,P.steelDark,{horns:true,crest:P.orange});
}
function drawAelar(c){
  const sk = SKIN.elf;
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#3d5a2a',shirt:'#b7c9a0',shirtLight:'#dbe6c8',shirtDark:'#7f9670',sleeve:'#b7c9a0',sleeveLight:'#dbe6c8',cuff:P.greenLight,pants:'#7f9670',pantsLight:'#b7c9a0',boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.greenLight,hair:'#cfd3b0',hairLight:'#ecefd0',hairDark:'#9a9f80',hairStyle:'long'});
  drawRobe(c,HB,'#b7c9a0','#dbe6c8','#7f9670',P.greenLight,{sash:P.greenLight,sashLight:P.white});
  r(c,13,14,1,11,'#e6f0d8'); r(c,18,14,1,11,'#e6f0d8');
  r(c,13,16,1,1,P.greenLight); r(c,18,18,1,1,P.greenLight);
  r(c,13,21,1,1,P.greenLight); r(c,18,23,1,1,P.greenLight);
  r(c,15,15,2,1,P.greenLight); r(c,15,16,1,1,P.mossMid); r(c,16,16,1,1,P.mossLight);
  drawLeafCrown(c);
  drawLeafStaff(c);
}
function drawSylva(c){
  const sk = SKIN.elf;
  const hair='#5a4a2e', hairL='#8a6a3e', hairD='#3a2e1c';
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#3d5a2a',shirt:P.mossMid,shirtLight:P.mossLight,sleeve:P.cream,sleeveLight:'#f2ead2',cuff:P.creamDark,pants:P.moss,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leather,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'braids'});
  drawTunic(c,HB,P.mossMid,P.mossLight,P.moss,{belt:P.leather,buckle:P.gold});
  drawApron(c,HB,'#3f5a34',P.mossLight,P.moss,{y:16,bottom:24,w:6,tie:true});
  r(c,11,19,2,3,P.leather); r(c,11,19,2,1,P.leatherLight); r(c,12,20,1,1,P.goldLight);
  r(c,19,19,2,3,P.leather); r(c,19,19,2,1,P.leatherLight); r(c,20,21,1,1,P.mossLight);
  r(c,11,13,10,2,P.moss); r(c,12,13,4,1,P.mossLight); r(c,19,14,2,2,P.moss);
  r(c,10,15,2,1,P.greenLight); r(c,19,15,2,1,P.greenLight);
  drawLeafCrown(c);
  r(c,16,5,1,1,P.white);
  drawBasket(c,sk.s,sk.d);
}
function drawFaelar(c){
  const sk = SKIN.elf;
  const hair='#c9a45c', hairL='#e8c87a', hairD='#8a6a32';
  drawCloakBack(c,HB,P.moss,P.mossMid,'#24361f',{bottom:25});
  drawQuiver(c);
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#3d5a2a',shirt:P.mossMid,shirtLight:P.mossLight,sleeve:P.leather,sleeveLight:P.leatherLight,cuff:P.leatherDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leather,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'short'});
  drawTunic(c,HB,P.mossMid,P.mossLight,P.moss,{belt:P.leather,buckle:P.amberLight});
  drawStrap(c,12,15,8,P.leatherDark,P.amberLight,0.55);
  drawHood(c,P.moss,P.mossMid,'#24361f',{trim:P.amberLight});
  r(c,21,4,1,4,P.amberLight); r(c,22,5,1,2,P.amber);
  drawBow(c);
}
function drawLirien(c){
  const sk = SKIN.elf;
  const hair='#3b322c', hairL='#5a4a3a', hairD='#241e1a';
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#3d5a2a',shirt:P.cream,shirtLight:'#f2ead2',sleeve:P.cream,sleeveLight:'#f2ead2',cuff:P.mossMid,pants:P.moss,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leather,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'long'});
  drawVest(c,HB,'#4f8a4a','#7fb36a','#2f5a32',P.cream);
  drawApron(c,HB,P.cream,'#f2ead2',P.creamDark,{y:17,bottom:24,w:6,tie:true});
  r(c,8,18,3,3,sk.s); r(c,8,18,1,2,sk.l); r(c,8,20,3,1,sk.d);
  r(c,21,18,3,3,sk.s); r(c,21,18,1,2,sk.l); r(c,21,20,3,1,sk.d);
  r(c,8,15,3,3,P.cream); r(c,8,17,3,1,P.mossMid);
  r(c,21,15,3,3,P.cream); r(c,21,17,3,1,P.mossMid);
  r(c,19,10,1,3,P.greenLight); r(c,20,11,1,2,P.mossMid);
  drawMug(c);
}
function drawThalion(c){
  const sk = SKIN.elf;
  const hair='#c2c7bd', hairL='#e2e6dc', hairD='#8a9088';
  drawCloakBack(c,HB,P.amberDark,P.amber,P.leatherDark,{bottom:27});
  r(c,8,13,16,3,P.leatherDark); r(c,9,13,4,2,P.amber); r(c,19,13,4,2,P.amberDark); r(c,10,14,2,1,P.amberLight);
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#3d5a2a',shirt:P.leather,shirtLight:P.leatherLight,sleeve:P.leather,sleeveLight:P.leatherLight,cuff:P.leatherDark,pants:P.leatherDark,pantsLight:P.leather,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'long'});
  drawCoat(c,HB,P.leather,P.leatherLight,P.leatherDark,{shirt:P.amberLight,tailBottom:26,belt:P.leatherDark,buckle:P.gold});
  r(c,12,13,8,2,P.amber); r(c,13,13,3,1,P.amberLight); r(c,19,14,1,3,P.amberDark);
  r(c,9,20,3,4,P.leather); r(c,9,20,3,1,P.leatherLight); r(c,10,21,1,2,P.leatherDark);
  r(c,9,21,2,2,sk.s); r(c,9,22,2,1,sk.d);
  drawLantern(c,sk.s,sk.d);
}
function drawElenna(c){
  const sk = SKIN.elf;
  const hair='#d8d2b8', hairL='#f2ecd2', hairD='#a8a184';
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#2f5d3a',shirt:P.emeraldDark,shirtLight:'#1f8a68',sleeve:P.emeraldDark,sleeveLight:'#1f8a68',cuff:P.gold,pants:P.greenDeep,pantsLight:P.emeraldDark,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.gold,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'long'});
  drawRobe(c,HB,P.emeraldDark,'#1f8a68',P.greenDeep,P.gold,{sash:P.gold,sashLight:P.goldLight});
  r(c,12,13,8,2,P.gold); r(c,13,13,3,1,P.goldLight); r(c,19,14,1,2,P.goldDark);
  r(c,15,15,2,2,P.emeraldLight); r(c,15,15,1,1,P.white);
  r(c,8,20,3,1,P.gold); r(c,21,20,3,1,P.gold);
  drawCoinPouch(c);
  drawCirclet(c,P.gold,P.goldLight,P.emeraldLight);
  drawScale(c,sk.s,sk.d);
}
function drawCaelum(c){
  const sk = SKIN.elf;
  const hair='#2e2a26', hairL='#4d463f', hairD='#1b1815';
  drawCloakBack(c,HB,P.moss,P.mossMid,'#24361f',{bottom:27});
  drawHumanBody(c,{skin:sk,ears:'elf',eye:'#2f5d3a',shirt:P.steelDark,shirtLight:P.steel,sleeve:P.steel,sleeveLight:P.steelLight,cuff:P.mossLight,pants:P.steelDeep,pantsLight:P.steelDark,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:hair,hairLight:hairL,hairDark:hairD,hairStyle:'long'});
  drawArmor(c,HB,P.steel,P.steelLight,P.steelDark,P.mossMid,{tassetH:3});
  r(c,15,16,2,2,P.mossLight); r(c,14,17,1,1,P.mossLight); r(c,17,17,1,1,P.mossLight); r(c,15,17,1,1,P.goldLight);
  r(c,8,14,2,2,P.moss); r(c,21,14,2,2,P.moss);
  drawCirclet(c,P.steel,P.steelLight,P.mossLight);
  r(c,10,5,2,2,P.mossLight); r(c,20,5,2,2,P.mossLight);
  drawShield(c,sk.s,sk.d);
  drawSpear(c);
}
function drawRoland(c){
  // Capitán de Guardia del puerto: armadura de acero, capa azul y casco con penacho.
  const sk = SKIN.tan;
  drawCloakBack(c,HB,P.blueDark,P.blue,P.blueDeep,{bottom:26});
  drawHumanBody(c,{skin:sk,shirt:P.steelDark,shirtLight:P.steel,sleeve:P.steel,sleeveLight:P.steelLight,cuff:P.blue,pants:P.steelDeep,pantsLight:P.steelDark,boots:P.leatherDark,bootsLight:P.leather,bootsDark:'#1c1814',belt:P.leatherDark,hair:'#3b2b20',hairLight:'#5e4634',hairDark:'#21170f',hairStyle:'short'});
  drawArmor(c,HB,P.steel,P.steelLight,P.steelDark,P.blue,{tassetH:3});
  r(c,15,22,2,5,P.blue); r(c,15,22,1,4,P.blueLight); r(c,15,27,2,1,P.gold);
  r(c,8,14,3,1,P.blue); r(c,21,14,3,1,P.blue);
  r(c,8,14,2,2,P.blueDark); r(c,21,14,2,2,P.blueDark);
  drawHelmet(c,P.steel,P.steelLight,P.steelDark,{crest:P.blue,crestLight:P.blueLight});
  drawSpear(c);
}
/* ORCO */
function drawKragthar(c){
  // Cuerpo y capucha del Chamán Orco aprobado, con acento púrpura de rol.
  r(c,10,27,3,2,'#5f7f2a'); r(c,15,27,3,2,'#6e8f32');
  r(c,8,19,13,9,'#2f3a20'); r(c,9,17,11,10,'#4c5f32'); r(c,11,16,7,8,'#5f733a');
  r(c,8,27,2,2,'#2f3a20'); r(c,12,28,2,1,'#2f3a20'); r(c,16,27,2,2,'#2f3a20'); r(c,20,27,1,2,'#2f3a20');
  r(c,7,14,5,7,'#4c5f32'); r(c,19,14,5,7,'#4c5f32');
  r(c,8,18,4,2,'#6b4a2e'); r(c,20,17,4,3,'#6b4a2e');
  r(c,10,5,10,11,'#3d4a28'); r(c,11,3,8,3,'#4c5f32'); r(c,14,1,3,3,'#4c5f32');
  r(c,9,7,2,6,'#2f3a20'); r(c,18,7,2,6,'#2f3a20');
  r(c,12,8,7,6,'#d8c9a2'); r(c,13,13,5,2,'#b9a77e');
  drawFlameStaff(c);
  r(c,13,9,2,2,'#1d1a16'); r(c,16,9,2,2,'#1d1a16');
  r(c,14,10,1,1,'#6fe3d6'); r(c,17,10,1,1,'#6fe3d6');
  r(c,15,11,1,1,'#6e624a');
  r(c,13,13,1,1,'#f2e6c4'); r(c,15,13,1,1,'#f2e6c4'); r(c,17,13,1,1,'#f2e6c4');
  r(c,12,11,1,2,'#6e624a');
  r(c,11,9,1,4,'#2f3a20'); r(c,19,9,1,4,'#2f3a20');
  r(c,11,7,9,1,'#8a5a35');
  r(c,9,4,2,1,'#d8c9a2'); r(c,8,5,1,1,'#b9a77e'); r(c,19,4,2,1,'#d8c9a2'); r(c,20,5,1,1,'#b9a77e');
  r(c,11,17,2,5,'#738348'); r(c,16,17,2,5,'#738348');
  r(c,13,20,1,6,'#2f3a20'); r(c,18,21,1,5,'#2f3a20');
  r(c,10,24,2,2,'#738348'); r(c,20,24,1,2,'#738348');
  r(c,12,16,1,1,'#f2e6c4'); r(c,14,17,1,1,'#f2e6c4'); r(c,16,17,1,1,'#f2e6c4'); r(c,18,16,1,1,'#f2e6c4');
  r(c,13,16,1,1,'#8a5a35'); r(c,17,16,1,1,'#8a5a35');
  r(c,11,21,9,1,'#7a4e2e'); r(c,17,21,3,3,'#6b4a2e'); r(c,18,22,1,1,'#c07a43');
  r(c,8,21,3,2,'#5f7f2a'); r(c,21,19,3,2,'#5f7f2a');
  r(c,20,5,2,3,P.purple); r(c,21,6,1,2,P.purpleLight); r(c,19,7,1,1,P.purpleDark);
  r(c,15,16,1,1,P.purpleLight); r(c,15,18,1,1,P.purple);
}
const NPCS = [
  {id:'npc_banker',name:'Aldric',role:'Banquero',race:'Humano',color:'#eab308',draw:drawAldric},
  {id:'npc_priest',name:'Elowen',role:'Sacerdote',race:'Humano',color:'#fef08a',draw:drawElowen},
  {id:'npc_alchemist',name:'Lyra',role:'Alquimista',race:'Humano',color:'#a855f7',draw:drawLyra},
  {id:'npc_innkeeper',name:'Bram',role:'Tabernero',race:'Humano',color:'#ef4444',draw:drawBram},
  {id:'npc_smith',name:'Garen',role:'Herrero',race:'Humano',color:'#f97316',draw:drawGaren},
  {id:'npc_captain',name:'Mareo',role:'Capitán',race:'Humano',color:'#0ea5e9',draw:drawMareo},
  {id:'npc_fisherman',name:'Tomás',role:'Pescador del Muelle',race:'Humano',color:'#0284c7',draw:drawTomas},
  {id:'npc_caravan',name:'Jarek',role:'Maestro de Caravanas',race:'Humano',color:'#d97706',draw:drawJarek},
  {id:'npc_merchant',name:'Mateo',role:'Mercader Portuario',race:'Humano',color:'#34d399',draw:drawMateo},
  {id:'npc_caravan',name:'Dain',role:'Maestro de Caravanas',race:'Enano',color:'#d97706',draw:drawDain},
  {id:'npc_dwarf_priest',name:'Thorek',role:'Sacerdote Rúnico',race:'Enano',color:'#fde047',draw:drawThorek},
  {id:'npc_dwarf_smith',name:'Brokk',role:'Maestro Forjador',race:'Enano',color:'#f97316',draw:drawBrokk},
  {id:'npc_dwarf_innkeeper',name:'Durin',role:'Tabernero Enano',race:'Enano',color:'#dc2626',draw:drawDurin},
  {id:'npc_dwarf_merchant',name:'Bofur',role:'Mercader de Mineral',race:'Enano',color:'#fbbf24',draw:drawBofur},
  {id:'npc_dwarf_warden',name:'Thorin',role:'Comandante Enano',race:'Enano',color:'#f97316',draw:drawThorin},
  {id:'npc_elf_priest',name:'Aelar',role:'Sacerdotisa',race:'Elfo',color:'#86efac',draw:drawAelar},
  {id:'npc_elf_alchemist',name:'Sylva',role:'Herbolaria',race:'Elfo',color:'#4ade80',draw:drawSylva},
  {id:'npc_elf_smith',name:'Faelar',role:'Maestro Arquero',race:'Elfo',color:'#facc15',draw:drawFaelar},
  {id:'npc_elf_innkeeper',name:'Lirien',role:'Posadero',race:'Elfo',color:'#22c55e',draw:drawLirien},
  {id:'npc_caravan',name:'Thalion',role:'Maestro de Caravanas',race:'Elfo',color:'#d97706',draw:drawThalion},
  {id:'npc_elf_merchant',name:'Elenna',role:'Mercader Élfica',race:'Elfo',color:'#34d399',draw:drawElenna},
  {id:'npc_elf_warden',name:'Caelum',role:'Capitán de Centinelas',race:'Elfo',color:'#86efac',draw:drawCaelum},
  {id:'npc_warden',name:'Roland',role:'Capitán de Guardia',race:'Humano',color:'#60a5fa',draw:drawRoland},
  {id:'npc_orc_shaman',name:"Krag'thar",role:'Chamán Orco',race:'Orco',color:'#a855f7',draw:drawKragthar,outline:'#17120d'}
];

// Descriptores visuales para las vistas laterales (E/O) y trasera (N) de los 23 NPC.
// La vista frontal (S) usa directamente los dibujos aprobados de la vista previa.
const NPC_LOOKS = {
  'Aldric': {
    race: 'human', skin: SKIN.human,
    hair: { style: 'short', c: '#4a4038', l: '#6f6152', d: '#2a2420' },
    body: { shirt: P.cream, shirtL: P.white, shirtD: P.creamDark, sleeve: P.nightMid, sleeveL: P.nightLight, cuff: P.nightDeep, pants: P.nightDeep, pantsL: P.nightMid, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark, buckle: P.gold },
    outfit: { type: 'coat', main: P.nightMid, light: P.nightLight, dark: P.nightDeep, shirt: P.cream, accent: P.gold, tail: 26 },
    hat: { type: 'top', main: P.nightMid, light: P.nightLight, dark: P.nightDeep, band: P.gold, emblem: true },
    gear: { coinPouch: true },
    details: { goldChain: true }
  },
  'Elowen': {
    race: 'human', skin: SKIN.pale,
    hair: { style: 'short', c: '#b8b09a', l: '#d8d0b8', d: '#8a8370' },
    body: { shirt: P.cream, shirtL: '#f4eedb', shirtD: P.creamDark, sleeve: P.cream, sleeveL: '#f4eedb', cuff: P.gold, pants: P.creamDark, pantsL: P.cream, boots: P.leather, bootsL: P.leatherLight, bootsD: P.leatherDark, belt: P.gold },
    outfit: { type: 'robe', main: P.cream, light: '#f4eedb', dark: P.creamDark, accent: P.gold, sash: P.goldLight, sashL: P.gold, hem: 27 },
    hat: { type: 'hood', main: P.cream, light: '#f4eedb', dark: P.creamDark, trim: P.gold },
    details: { robeTrim: P.goldLight, robeAccent: P.gold },
    prop: 'sunStaff'
  },
  'Lyra': {
    race: 'human', skin: SKIN.pale,
    hair: { style: 'braids', c: '#2e2438', l: '#4b3b5e', d: '#1c1624' },
    body: { shirt: '#4a2870', shirtL: '#7b3fb0', shirtD: '#2d1747', sleeve: '#4a2870', sleeveL: '#7b3fb0', cuff: P.purpleLight, pants: '#2d1747', pantsL: '#4a2870', boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'robe', main: '#4a2870', light: '#7b3fb0', dark: '#2d1747', accent: P.purpleLight, sash: P.copperLight, sashL: P.goldLight, hem: 27 },
    apron: { main: P.leatherDark, light: P.leather, dark: P.copperDeep, y: 16, bottom: 24, w: 6, tie: true },
    hat: { type: 'hood', main: '#4a2870', light: '#7b3fb0', dark: '#2d1747', trim: P.purpleLight },
    details: { goggles: true, vials: true },
    prop: 'flask'
  },
  'Bram': {
    race: 'human', skin: { s: '#d2a17b', l: '#e6bc95', d: '#ab7c58' },
    hair: { style: 'bald', c: '#5a3d28', l: '#7a5638', d: '#3a2518' },
    body: { shirt: P.white, shirtL: '#f5efdc', shirtD: P.creamDark, sleeve: P.white, sleeveL: '#f5efdc', cuff: P.creamDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'vest', main: P.red, light: '#f87171', dark: P.redDark, shirt: P.white },
    shortSleeves: true, bareArms: true,
    apron: { main: P.cream, light: '#f2ead2', dark: P.creamDark, y: 17, bottom: 24, w: 6, tie: true },
    beard: { style: 'mustache', c: '#5a3d28', l: '#7a5638', d: '#3a2518' },
    prop: 'mug'
  },
  'Garen': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#2a2420', l: '#463b34', d: '#17120f' },
    body: { shirt: P.stoneDark, shirtL: P.stone, sleeve: SKIN.tan.s, sleeveL: SKIN.tan.l, cuff: SKIN.tan.d, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'tunic', main: P.stoneDark, light: P.stone, dark: P.stoneDark },
    bareArms: true,
    apron: { main: P.leatherDark, light: P.leather, dark: P.copperDeep, y: 15, bottom: 25, w: 8, tie: true },
    beard: { style: 'full', c: '#2a2420', l: '#463b34', d: '#17120f' },
    prop: 'hammer'
  },
  'Mareo': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#2a2420', l: '#463b34', d: '#17120f' },
    body: { shirt: P.steelDark, shirtL: P.steel, sleeve: P.blueDark, sleeveL: P.blue, cuff: P.gold, pants: P.nightMid, pantsL: P.nightLight, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'armor', main: P.steel, light: P.steelLight, dark: P.steelDark, accent: P.blue, tassetH: 3 },
    cloak: { main: P.blueDark, light: P.blue, dark: P.blueDeep, bottom: 26 },
    hat: { type: 'captain', main: P.nightMid, light: P.nightLight, dark: P.nightDeep, band: P.gold, plume: P.blueLight, plumeL: P.white },
    prop: 'spear'
  },
  'Tomás': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#6b6257', l: '#8f8678', d: '#443d35' },
    body: { shirt: P.blueDeep, shirtL: P.blueDark, sleeve: '#b9852f', sleeveL: '#d9a94a', cuff: '#7a5620', pants: P.blueDeep, pantsL: P.blueDark, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: '#b9852f', light: '#d9a94a', dark: '#7a5620', shirt: P.blueDeep, accent: P.blue, tail: 26 },
    beard: { style: 'stubble', c: '#6b6257', l: '#8f8678', d: '#443d35' },
    hat: { type: 'knit', main: P.blueDark, light: P.blue, dark: P.blueDeep, fold: P.blue },
    prop: 'rod'
  },
  'Jarek': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#4a3526', l: '#6b4c34', d: '#2a1e16' },
    body: { shirt: P.leather, shirtL: P.leatherLight, sleeve: P.leather, sleeveL: P.leatherLight, cuff: P.leatherDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: P.leather, light: P.leatherLight, dark: P.leatherDark, shirt: P.amberLight, accent: P.gold, tail: 26 },
    cloak: { main: P.amberDark, light: P.amber, dark: P.leatherDark, bottom: 26 },
    gear: { backpack: true },
    beard: { style: 'short', c: '#4a3526', l: '#6b4c34', d: '#2a1e16' },
    hat: { type: 'wide', main: P.leatherDark, light: P.leather, dark: P.copperDeep, band: P.amber, feather: P.amberLight, featherL: P.goldLight },
    prop: 'caravanStaff'
  },
  'Mateo': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#2e2a26', l: '#4d463f', d: '#1b1815' },
    body: { shirt: P.cream, shirtL: P.white, sleeve: '#0f6b57', sleeveL: '#2aa888', cuff: P.gold, pants: P.nightMid, pantsL: P.nightLight, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: '#0f6b57', light: '#2aa888', dark: '#0a3f35', shirt: P.cream, accent: P.gold, tail: 26 },
    beard: { style: 'goatee', c: '#2e2a26', l: '#4d463f', d: '#1b1815' },
    hat: { type: 'wide', main: '#0f6b57', light: '#2aa888', dark: '#0a3f35', band: P.gold, feather: P.emeraldLight, featherL: P.white },
    gear: { coinPouch: true },
    prop: 'crate'
  },
  'Dain': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'short', c: '#7a3e22', l: '#a85a32', d: '#4a2414' },
    body: { shirt: P.leather, shirtL: P.leatherLight, sleeve: P.leather, sleeveL: P.leatherLight, cuff: P.leatherDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: P.leather, light: P.leatherLight, dark: P.leatherDark, shirt: P.amberLight, accent: P.gold, tail: 26 },
    cloak: { main: P.amberDark, light: P.amber, dark: P.leatherDark, bottom: 27 },
    gear: { bedroll: true, satchel: true },
    beard: { style: 'full', c: '#7a3e22', l: '#a85a32', d: '#4a2414', clasp: P.copperLight },
    hat: { type: 'wide', main: P.leatherDark, light: P.leather, dark: P.copperDeep, band: P.amber, feather: P.amberLight, featherL: P.goldLight },
    prop: 'caravanStaff'
  },
  'Thorek': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'short', c: '#c9c4b2', l: '#e8e3d0', d: '#8f8a7a' },
    body: { shirt: P.nightMid, shirtL: '#35457a', shirtD: P.nightDeep, sleeve: P.nightMid, sleeveL: '#35457a', cuff: P.gold, pants: P.nightDeep, pantsL: P.nightMid, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.gold },
    outfit: { type: 'robe', main: P.nightMid, light: '#35457a', dark: P.nightDeep, accent: P.gold, sash: P.gold, sashL: P.goldLight, hem: 27 },
    hat: { type: 'dwarfHood', main: P.nightMid, light: '#35457a', dark: P.nightDeep, trim: P.gold },
    beard: { style: 'long', c: '#c9c4b2', l: '#e8e3d0', d: '#8f8a7a', clasp: P.goldLight },
    details: { runeRobe: true },
    prop: 'runeStaff'
  },
  'Brokk': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'bald', c: '#3a2a20', l: '#6b4a2e', d: '#1c1410' },
    body: { shirt: P.stoneDark, shirtL: P.stone, sleeve: SKIN.dwarf.s, sleeveL: SKIN.dwarf.l, cuff: SKIN.dwarf.d, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'tunic', main: P.stoneDark, light: P.stone, dark: P.stoneDark },
    bareArms: true,
    apron: { main: P.leatherDark, light: P.leather, dark: P.copperDeep, y: 16, bottom: 26, w: 10, tie: true },
    beard: { style: 'full', c: '#3a2a20', l: '#6b4a2e', d: '#1c1410', clasp: P.orange },
    prop: 'hammer'
  },
  'Durin': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'bald', c: '#8a3b22', l: '#b85a32', d: '#4a1e12' },
    body: { shirt: P.cream, shirtL: '#f2ead2', sleeve: P.cream, sleeveL: '#f2ead2', cuff: P.creamDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'vest', main: P.red, light: '#f87171', dark: P.redDark, shirt: P.cream },
    apron: { main: P.cream, light: '#f2ead2', dark: P.creamDark, y: 18, bottom: 26, w: 8, tie: true },
    beard: { style: 'full', c: '#8a3b22', l: '#b85a32', d: '#4a1e12', clasp: P.copperLight },
    prop: 'mug'
  },
  'Bofur': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'short', c: '#b07a32', l: '#d9a64a', d: '#6b471e' },
    body: { shirt: P.leather, shirtL: P.leatherLight, sleeve: P.leather, sleeveL: P.leatherLight, cuff: P.leatherDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: P.leather, light: P.leatherLight, dark: P.leatherDark, shirt: P.amberLight, accent: P.gold, tail: 26 },
    beard: { style: 'long', c: '#b07a32', l: '#d9a64a', d: '#6b471e', clasp: P.goldLight },
    hat: { type: 'miner', main: P.leatherDark, light: P.leather, dark: '#1c1814', band: P.copper, candle: true },
    gear: { orePouch: true },
    prop: 'pickaxe'
  },
  'Thorin': {
    race: 'dwarf', skin: SKIN.dwarf,
    hair: { style: 'short', c: '#4a4640', l: '#7a746a', d: '#26231f' },
    body: { shirt: P.steelDark, shirtL: P.steel, sleeve: P.steel, sleeveL: P.steelLight, cuff: P.copperLight, pants: P.steelDeep, pantsL: P.steelDark, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'armor', main: P.steel, light: P.steelLight, dark: P.steelDark, accent: P.orange, tassetH: 3 },
    cloak: { main: P.orangeDark, light: P.orange, dark: P.leatherDark, bottom: 27 },
    beard: { style: 'long', c: '#4a4640', l: '#7a746a', d: '#26231f', clasp: P.goldLight },
    hat: { type: 'dwarfHelmet', main: P.steel, light: P.steelLight, dark: P.steelDark, horns: true, crest: P.orange },
    prop: 'axe'
  },
  'Aelar': {
    race: 'human', ears: 'elf', eye: '#3d5a2a', skin: SKIN.elf,
    hair: { style: 'long', c: '#cfd3b0', l: '#ecefd0', d: '#9a9f80' },
    body: { shirt: '#b7c9a0', shirtL: '#dbe6c8', shirtD: '#7f9670', sleeve: '#b7c9a0', sleeveL: '#dbe6c8', cuff: P.greenLight, pants: '#7f9670', pantsL: '#b7c9a0', boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.greenLight },
    outfit: { type: 'robe', main: '#b7c9a0', light: '#dbe6c8', dark: '#7f9670', accent: P.greenLight, sash: P.greenLight, sashL: P.white, hem: 27 },
    hat: { type: 'leafCrown' },
    details: { robeTrim: '#e6f0d8', robeAccent: P.greenLight },
    prop: 'leafStaff'
  },
  'Sylva': {
    race: 'human', ears: 'elf', eye: '#3d5a2a', skin: SKIN.elf,
    hair: { style: 'braids', c: '#5a4a2e', l: '#8a6a3e', d: '#3a2e1c' },
    body: { shirt: P.mossMid, shirtL: P.mossLight, sleeve: P.cream, sleeveL: '#f2ead2', cuff: P.creamDark, pants: P.moss, pantsL: P.mossMid, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leather },
    outfit: { type: 'tunic', main: P.mossMid, light: P.mossLight, dark: P.moss },
    apron: { main: '#3f5a34', light: P.mossLight, dark: P.moss, y: 16, bottom: 24, w: 6, tie: true },
    hat: { type: 'leafCrown' },
    details: { beltPouches: true },
    prop: 'basket'
  },
  'Faelar': {
    race: 'human', ears: 'elf', eye: '#3d5a2a', skin: SKIN.elf,
    hair: { style: 'short', c: '#c9a45c', l: '#e8c87a', d: '#8a6a32' },
    body: { shirt: P.mossMid, shirtL: P.mossLight, sleeve: P.leather, sleeveL: P.leatherLight, cuff: P.leatherDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leather },
    outfit: { type: 'tunic', main: P.mossMid, light: P.mossLight, dark: P.moss },
    cloak: { main: P.moss, light: P.mossMid, dark: '#24361f', bottom: 25 },
    gear: { quiver: true },
    hat: { type: 'hood', main: P.moss, light: P.mossMid, dark: '#24361f', trim: P.amberLight, feather: P.amberLight },
    prop: 'bow'
  },
  'Lirien': {
    race: 'human', ears: 'elf', eye: '#3d5a2a', skin: SKIN.elf,
    hair: { style: 'long', c: '#3b322c', l: '#5a4a3a', d: '#241e1a' },
    body: { shirt: P.cream, shirtL: '#f2ead2', sleeve: P.cream, sleeveL: '#f2ead2', cuff: P.mossMid, pants: P.moss, pantsL: P.mossMid, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leather },
    outfit: { type: 'vest', main: '#4f8a4a', light: '#7fb36a', dark: '#2f5a32', shirt: P.cream },
    shortSleeves: true, bareArms: true,
    apron: { main: P.cream, light: '#f2ead2', dark: P.creamDark, y: 17, bottom: 24, w: 6, tie: true },
    details: { leafClip: true },
    prop: 'mug'
  },
  'Thalion': {
    race: 'human', ears: 'elf', eye: '#3d5a2a', skin: SKIN.elf,
    hair: { style: 'long', c: '#c2c7bd', l: '#e2e6dc', d: '#8a9088' },
    body: { shirt: P.leather, shirtL: P.leatherLight, sleeve: P.leather, sleeveL: P.leatherLight, cuff: P.leatherDark, pants: P.leatherDark, pantsL: P.leather, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'coat', main: P.leather, light: P.leatherLight, dark: P.leatherDark, shirt: P.amberLight, accent: P.gold, tail: 26 },
    cloak: { main: P.amberDark, light: P.amber, dark: P.leatherDark, bottom: 27 },
    gear: { bedroll: true },
    prop: 'lantern'
  },
  'Elenna': {
    race: 'human', ears: 'elf', eye: '#2f5d3a', skin: SKIN.elf,
    hair: { style: 'long', c: '#d8d2b8', l: '#f2ecd2', d: '#a8a184' },
    body: { shirt: P.emeraldDark, shirtL: '#1f8a68', sleeve: P.emeraldDark, sleeveL: '#1f8a68', cuff: P.gold, pants: P.greenDeep, pantsL: P.emeraldDark, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.gold },
    outfit: { type: 'robe', main: P.emeraldDark, light: '#1f8a68', dark: P.greenDeep, accent: P.gold, sash: P.gold, sashL: P.goldLight, hem: 27 },
    hat: { type: 'circlet', main: P.gold, light: P.goldLight, gem: P.emeraldLight },
    gear: { coinPouch: true },
    details: { goldBrooch: true },
    prop: 'scale'
  },
  'Caelum': {
    race: 'human', ears: 'elf', eye: '#2f5d3a', skin: SKIN.elf,
    hair: { style: 'long', c: '#2e2a26', l: '#4d463f', d: '#1b1815' },
    body: { shirt: P.steelDark, shirtL: P.steel, sleeve: P.steel, sleeveL: P.steelLight, cuff: P.mossLight, pants: P.steelDeep, pantsL: P.steelDark, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'armor', main: P.steel, light: P.steelLight, dark: P.steelDark, accent: P.mossMid, tassetH: 3 },
    cloak: { main: P.moss, light: P.mossMid, dark: '#24361f', bottom: 27 },
    hat: { type: 'circlet', main: P.steel, light: P.steelLight, gem: P.mossLight },
    gear: { shield: true },
    details: { shoulderMoss: true },
    prop: 'spear'
  },
  'Roland': {
    race: 'human', skin: SKIN.tan,
    hair: { style: 'short', c: '#3b2b20', l: '#5e4634', d: '#21170f' },
    body: { shirt: P.steelDark, shirtL: P.steel, sleeve: P.steel, sleeveL: P.steelLight, cuff: P.blue, pants: P.steelDeep, pantsL: P.steelDark, boots: P.leatherDark, bootsL: P.leather, bootsD: '#1c1814', belt: P.leatherDark },
    outfit: { type: 'armor', main: P.steel, light: P.steelLight, dark: P.steelDark, accent: P.blue, tassetH: 3 },
    cloak: { main: P.blueDark, light: P.blue, dark: P.blueDeep, bottom: 26 },
    hat: { type: 'helmet', main: P.steel, light: P.steelLight, dark: P.steelDark, crest: P.blue, crestLight: P.blueLight },
    prop: 'spear'
  },
  "Krag'thar": {
    race: 'orc',
    skin: { s: '#5f7f2a', l: '#738348', d: '#3d4a28' }
  }
};

// ===== Vistas laterales (E) y traseras (N) de los NPC de mostrador =====
// Se dibujan en una grilla lógica de 32x32 y luego se cachean como imagen pixel art.
function npcIsDwarf(d) { return d.race === 'dwarf'; }
function npcMain(d) { const o = d.outfit || {}; const b = d.body || {}; return o.main || b.shirt || P.stone; }
function npcLight(d) { const o = d.outfit || {}; const b = d.body || {}; return o.light || b.shirtL || P.stoneLight; }
function npcDark(d) { const o = d.outfit || {}; const b = d.body || {}; return o.dark || b.shirtD || P.stoneDark; }
function npcSleeve(d) {
  if (d.bareArms) return { main: d.skin.s, light: d.skin.l, cuff: d.skin.d, hand: d.skin.s, handD: d.skin.d };
  const b = d.body || {}; const o = d.outfit || {};
  return {
    main: b.sleeve || o.main || b.shirt || P.stone,
    light: b.sleeveL || o.light || b.shirtL || P.stoneLight,
    cuff: b.cuff || o.dark || b.shirtD || P.stoneDark,
    hand: d.skin.s, handD: d.skin.d
  };
}

function drawNpcCloakSide(c, d) {
  const cl = d.cloak; if (!cl) return;
  const dwarf = npcIsDwarf(d);
  const top = dwarf ? 14 : 13;
  const bottom = cl.bottom || 26;
  const x = dwarf ? 7 : 8;
  r(c, x, top, 7, bottom - top, cl.main);
  r(c, x, top, 2, 10, cl.light);
  r(c, x + 5, top + 1, 2, bottom - top - 1, cl.dark);
  r(c, x, top, 7, 2, cl.main);
  r(c, x, bottom, 7, 1, cl.dark);
  r(c, x + 1, top + 2, 1, 7, cl.light);
}

function drawNpcCloakBack(c, d) {
  const cl = d.cloak; if (!cl) return;
  const dwarf = npcIsDwarf(d);
  const top = dwarf ? 12 : 11;
  const bottom = cl.bottom || 26;
  const xL = dwarf ? 7 : 8, xR = dwarf ? 25 : 24;
  r(c, xL, top, xR - xL, bottom - top, cl.main);
  r(c, xL + 1, top, 3, bottom - top - 2, cl.light);
  r(c, xR - 3, top + 1, 2, bottom - top - 1, cl.dark);
  r(c, xL, top, xR - xL, 2, cl.main);
  r(c, xL + 2, top + 1, 3, 1, cl.light);
  r(c, xL, bottom, xR - xL, 1, cl.dark);
  r(c, xR - 2, bottom - 3, 2, 2, cl.dark);
  r(c, xL + 2, bottom - 4, 1, 3, cl.light);
}

function drawNpcSideGear(c, d) {
  const g = d.gear || {}; const dwarf = npcIsDwarf(d);
  const top = dwarf ? 14 : 13;
  if (g.backpack) {
    const px = dwarf ? 5 : 6, py = top;
    r(c, px, py, 6, 9, P.leather);
    r(c, px, py, 2, 8, P.leatherLight);
    r(c, px + 5, py + 1, 1, 7, P.leatherDark);
    r(c, px, py + 8, 6, 1, P.copper);
    r(c, px + 1, py + 1, 2, 2, P.leatherLight);
    r(c, px, py, 1, 5, P.leatherDark);
    r(c, px + 5, py, 1, 5, P.leatherDark);
    r(c, px + 1, py - 2, 2, 4, P.leatherDark);
    r(c, px + 4, py - 2, 2, 4, P.leatherDark);
  }
  if (g.bedroll) {
    const y = dwarf ? 12 : 11, x = dwarf ? 5 : 6;
    r(c, x, y, 9, 3, P.amber); r(c, x, y, 9, 1, P.amberLight); r(c, x, y + 2, 9, 1, P.amberDark);
    r(c, x + 2, y, 1, 3, P.copperDark); r(c, x + 6, y, 1, 3, P.copperDark);
  }
  if (g.quiver) {
    const qx = dwarf ? 6 : 7, qy = top + 1;
    r(c, qx, qy, 4, 10, P.leather); r(c, qx, qy, 1, 9, P.leatherLight); r(c, qx + 3, qy + 1, 1, 8, P.leatherDark);
    r(c, qx, qy - 4, 1, 5, P.copperLight); r(c, qx + 2, qy - 5, 1, 6, P.copperLight); r(c, qx + 3, qy - 3, 1, 4, P.copperDark);
    r(c, qx - 1, qy - 5, 2, 2, P.mossLight); r(c, qx + 1, qy - 6, 2, 2, P.mossLight);
    r(c, qx, qy + 8, 4, 1, P.copper);
  }
  if (g.shield) {
    const sx = dwarf ? 5 : 6, sy = dwarf ? 14 : 13;
    r(c, sx, sy, 7, 9, P.moss); r(c, sx + 1, sy - 1, 5, 2, P.mossMid);
    r(c, sx, sy + 1, 1, 7, P.mossLight); r(c, sx + 6, sy + 2, 1, 6, '#2a3a20');
    r(c, sx + 2, sy + 2, 3, 5, P.steel); r(c, sx + 3, sy + 3, 1, 3, P.steelLight);
    r(c, sx + 3, sy + 4, 1, 1, P.goldLight); r(c, sx + 1, sy + 8, 5, 1, P.mossMid);
  }
  if (g.satchel) {
    const sx = dwarf ? 7 : 8, sy = dwarf ? 20 : 19;
    r(c, sx, sy, 4, 4, P.leather); r(c, sx, sy, 4, 1, P.leatherLight);
    r(c, sx + 1, sy + 1, 2, 2, P.leatherDark); r(c, sx + 2, sy + 2, 1, 1, P.goldLight);
  }
}

function drawNpcBackGear(c, d) {
  const g = d.gear || {}; const dwarf = npcIsDwarf(d);
  const top = dwarf ? 13 : 12;
  if (g.backpack) {
    r(c, 11, top, 10, 9, P.leather);
    r(c, 12, top, 3, 7, P.leatherLight);
    r(c, 19, top + 1, 1, 7, P.leatherDark);
    r(c, 11, top + 7, 10, 1, P.copper);
    r(c, 13, top + 1, 6, 2, P.leatherLight);
    r(c, 14, top + 2, 4, 1, P.leatherDark);
    r(c, 11, top - 2, 2, 4, P.leatherDark); r(c, 19, top - 2, 2, 4, P.leatherDark);
    r(c, 15, top + 3, 2, 2, P.copperLight);
  }
  if (g.bedroll) {
    const y = dwarf ? 11 : 10;
    r(c, 8, y, 16, 3, P.amber); r(c, 8, y, 16, 1, P.amberLight); r(c, 8, y + 2, 16, 1, P.amberDark);
    r(c, 11, y, 1, 3, P.copperDark); r(c, 20, y, 1, 3, P.copperDark);
  }
  if (g.quiver) {
    r(c, 13, 10, 4, 9, P.leather); r(c, 13, 10, 1, 8, P.leatherLight); r(c, 16, 11, 1, 7, P.leatherDark);
    r(c, 13, 6, 1, 5, P.copperLight); r(c, 15, 5, 1, 6, P.copperLight); r(c, 16, 7, 1, 4, P.copperDark);
    r(c, 12, 5, 2, 2, P.mossLight); r(c, 14, 4, 2, 2, P.mossLight); r(c, 16, 6, 1, 2, P.amberLight);
    r(c, 13, 18, 4, 1, P.copper);
    r(c, 18, 14, 4, 9, P.leather); r(c, 18, 14, 1, 8, P.leatherLight); r(c, 21, 15, 1, 7, P.leatherDark);
    r(c, 18, 22, 4, 1, P.copper);
  }
  if (g.shield) {
    const sx = dwarf ? 7 : 8, sy = dwarf ? 13 : 12;
    r(c, sx, sy, 16, 11, P.moss); r(c, sx + 2, sy - 2, 12, 2, P.mossMid);
    r(c, sx, sy + 1, 2, 9, P.mossLight); r(c, sx + 14, sy + 2, 2, 8, '#2a3a20');
    r(c, sx + 5, sy + 2, 6, 7, P.steel); r(c, sx + 6, sy + 3, 4, 5, P.steelLight);
    r(c, sx + 7, sy + 4, 2, 3, P.steel); r(c, sx + 7, sy + 5, 2, 1, P.goldLight);
    r(c, sx + 2, sy + 9, 12, 2, P.mossMid);
  }
  if (g.satchel) {
    r(c, 17, 19, 5, 4, P.leather); r(c, 17, 19, 5, 1, P.leatherLight);
    r(c, 18, 20, 3, 2, P.leatherDark); r(c, 19, 21, 1, 1, P.goldLight);
  }
}

function drawNpcSideLegs(c, d, frame = 0) {
  const b = d.body || {}; const dwarf = npcIsDwarf(d);
  const pants = b.pants || '#3d3a36', pantsL = b.pantsL || '#57524a', pantsD = b.pantsD || P.stoneDeep;
  const boots = b.boots || '#2a2520', bootsL = b.bootsL || '#5a4a38', bootsD = b.bootsD || '#1c1814';
  // Zancada: en el segundo fotograma la pierna de atrás retrocede 1 px y la de adelante avanza 1 px.
  const a = frame ? -1 : 0, fwd = frame ? 1 : 0;
  if (dwarf) {
    r(c, 12 + a, 23, 4, 4, pantsD); r(c, 12 + a, 23, 1, 3, pantsL);
    r(c, 17 + fwd, 23, 4, 4, pants); r(c, 17 + fwd, 23, 1, 3, pantsL);
    r(c, 11 + a, 26, 4, 3, boots); r(c, 11 + a, 26, 4, 1, bootsL); r(c, 12 + a, 28, 3, 1, bootsL); r(c, 12 + a, 29, 2, 1, bootsD);
    r(c, 17 + fwd, 26, 4, 3, boots); r(c, 17 + fwd, 26, 4, 1, bootsL); r(c, 18 + fwd, 28, 3, 1, bootsL); r(c, 18 + fwd, 29, 2, 1, bootsD);
  } else {
    r(c, 12 + a, 22, 3, 5, pantsD); r(c, 12 + a, 22, 1, 4, pantsL);
    r(c, 16 + fwd, 22, 4, 5, pants); r(c, 16 + fwd, 22, 1, 4, pantsL);
    r(c, 11 + a, 26, 4, 4, boots); r(c, 11 + a, 26, 4, 1, bootsL); r(c, 12 + a, 28, 3, 1, bootsL); r(c, 12 + a, 29, 2, 1, bootsD);
    r(c, 16 + fwd, 26, 4, 4, boots); r(c, 16 + fwd, 26, 4, 1, bootsL); r(c, 17 + fwd, 28, 3, 1, bootsL); r(c, 17 + fwd, 29, 2, 1, bootsD);
  }
}

function drawNpcBackLegs(c, d) {
  const b = d.body || {}; const dwarf = npcIsDwarf(d);
  const pants = b.pants || '#3d3a36', pantsL = b.pantsL || '#57524a', pantsD = b.pantsD || P.stoneDeep;
  const boots = b.boots || '#2a2520', bootsL = b.bootsL || '#5a4a38', bootsD = b.bootsD || '#1c1814';
  if (dwarf) {
    r(c, 11, 23, 4, 4, pants); r(c, 11, 23, 1, 3, pantsL);
    r(c, 17, 23, 4, 4, pants); r(c, 17, 23, 1, 3, pantsL);
    r(c, 11, 26, 4, 3, boots); r(c, 11, 26, 4, 1, bootsL); r(c, 12, 28, 3, 1, bootsL); r(c, 12, 29, 2, 1, bootsD);
    r(c, 17, 26, 4, 3, boots); r(c, 17, 26, 4, 1, bootsL); r(c, 18, 28, 3, 1, bootsL); r(c, 18, 29, 2, 1, bootsD);
  } else {
    r(c, 12, 22, 4, 5, pants); r(c, 12, 22, 1, 4, pantsL); r(c, 15, 23, 1, 3, pantsD);
    r(c, 17, 22, 3, 5, pants); r(c, 17, 22, 1, 4, pantsL);
    r(c, 12, 26, 4, 4, boots); r(c, 12, 26, 4, 1, bootsL); r(c, 13, 28, 2, 1, bootsL); r(c, 13, 29, 2, 1, bootsD);
    r(c, 17, 26, 3, 4, boots); r(c, 17, 26, 3, 1, bootsL); r(c, 18, 28, 2, 1, bootsL); r(c, 17, 29, 2, 1, bootsD);
  }
}

function drawNpcSideOutfitTail(c, d) {
  const o = d.outfit || {}; const dwarf = npcIsDwarf(d);
  const main = npcMain(d), light = npcLight(d), dark = npcDark(d);
  const beltY = dwarf ? 21 : 20;
  if (o.type === 'robe') {
    const hem = o.hem || 27;
    r(c, 10, beltY, 11, hem - beltY, main);
    r(c, 12, beltY, 6, hem - beltY - 1, light);
    r(c, 10, beltY + 1, 2, hem - beltY - 1, dark);
    r(c, 20, beltY + 1, 1, hem - beltY - 1, dark);
    r(c, 10, hem, 11, 1, o.accent || light);
    r(c, 11, hem + 1, 2, 1, main); r(c, 19, hem + 1, 2, 1, main);
    r(c, 16, beltY + 2, 1, hem - beltY - 3, dark);
  } else if (o.type === 'coat') {
    const tail = o.tail || 26;
    r(c, 10, beltY, 5, tail - beltY, main);
    r(c, 10, beltY + 1, 1, tail - beltY - 1, dark);
    r(c, 11, beltY + 1, 1, tail - beltY - 2, light);
    r(c, 10, tail, 5, 1, dark);
    r(c, 16, beltY, 4, Math.min(tail - beltY, 5), main);
    r(c, 19, beltY + 1, 1, Math.min(tail - beltY, 5) - 1, dark);
  } else if (o.type === 'armor') {
    const tH = o.tassetH || 3;
    r(c, 12, beltY + 1, 4, tH, main); r(c, 17, beltY + 1, 4, tH, main);
    r(c, 12, beltY + 1, 4, 1, light); r(c, 17, beltY + 1, 4, 1, light);
    r(c, 12, beltY + tH, 4, 1, dark); r(c, 17, beltY + tH, 4, 1, dark);
  }
}

function drawNpcBackOutfitTail(c, d) {
  const o = d.outfit || {}; const dwarf = npcIsDwarf(d);
  const main = npcMain(d), light = npcLight(d), dark = npcDark(d);
  const beltY = dwarf ? 21 : 20;
  if (o.type === 'robe') {
    const hem = o.hem || 27;
    r(c, 10, beltY, 13, hem - beltY, main);
    r(c, 12, beltY, 5, hem - beltY - 1, light);
    r(c, 10, beltY + 1, 2, hem - beltY - 1, dark);
    r(c, 21, beltY + 1, 2, hem - beltY - 1, dark);
    r(c, 10, hem, 13, 1, o.accent || light);
    r(c, 11, hem + 1, 2, 1, main); r(c, 20, hem + 1, 2, 1, main);
    r(c, 16, beltY + 2, 1, hem - beltY - 3, dark);
  } else if (o.type === 'coat') {
    const tail = o.tail || 26;
    r(c, 11, beltY, 11, tail - beltY, main);
    r(c, 11, beltY + 1, 1, tail - beltY - 1, dark);
    r(c, 21, beltY + 1, 1, tail - beltY - 1, dark);
    r(c, 15, beltY + 1, 2, tail - beltY - 1, dark);
    r(c, 11, tail, 11, 1, dark);
    r(c, 12, beltY + 1, 1, tail - beltY - 2, light);
  } else if (o.type === 'armor') {
    const tH = o.tassetH || 3;
    r(c, 11, beltY + 1, 4, tH, main); r(c, 18, beltY + 1, 4, tH, main);
    r(c, 11, beltY + 1, 4, 1, light); r(c, 18, beltY + 1, 4, 1, light);
    r(c, 11, beltY + tH, 4, 1, dark); r(c, 18, beltY + tH, 4, 1, dark);
    r(c, 15, beltY + 1, 2, tH, o.accent || dark);
  }
}

function drawNpcSideTorso(c, d) {
  const o = d.outfit || {}; const dwarf = npcIsDwarf(d);
  const main = npcMain(d), light = npcLight(d), dark = npcDark(d);
  const b = d.body || {};
  const belt = b.belt || o.belt || P.leather;
  const top = dwarf ? 15 : 14, beltY = dwarf ? 21 : 20;
  const x0 = dwarf ? 10 : 12, x1 = dwarf ? 22 : 20;
  r(c, x0, top, x1 - x0, beltY - top + 1, main);
  r(c, x0, top, 3, 3, dark); r(c, x0 + 1, top, 1, beltY - top - 1, dark);
  r(c, x1 - 4, top + 1, 3, Math.max(2, beltY - top - 2), light);
  r(c, x0 - 1, top, x1 - x0 + 2, 2, main);
  r(c, x0 - 1, top, 3, 1, light);
  if (o.type === 'coat') {
    const shirt = o.shirt || P.cream;
    r(c, x1 - 3, top, 2, 4, shirt);
    r(c, x1 - 2, top + 3, 1, 1, dark);
    r(c, x1 - 1, top + 4, 1, beltY - top - 4, o.accent || P.goldLight);
    for (let y = top + 5; y < beltY; y += 2) r(c, x1 - 2, y, 1, 1, o.accent || P.goldLight);
  } else if (o.type === 'robe') {
    const sash = o.sash || o.accent || light;
    r(c, x1 - 3, top + 1, 2, 4, light);
    r(c, x0, beltY, x1 - x0, 2, sash);
    r(c, x1 - 3, beltY, 2, 2, o.sashL || o.accent || light);
  } else if (o.type === 'vest') {
    const shirt = o.shirt || P.white;
    r(c, x1 - 3, top, 3, beltY - top, shirt);
    r(c, x1 - 4, top, 1, beltY - top, dark);
    r(c, x1 - 3, top + 1, 2, 1, light);
    r(c, x1 - 3, top + 3, 1, 1, P.goldLight);
  } else if (o.type === 'armor') {
    r(c, x0, top, x1 - x0, beltY - top + 1, main);
    r(c, x0 + 2, top + 1, x1 - x0 - 4, 4, light);
    r(c, x1 - 3, top + 1, 3, 5, o.accent || light);
    r(c, x1 - 2, top + 1, 1, 4, light);
    r(c, x0, top + 2, 2, beltY - top - 3, dark);
    r(c, x0 - 1, top - 1, 6, 2, main); r(c, x0, top - 1, 4, 1, light);
    r(c, x0 - 1, top + 1, 6, 1, dark);
  }
  // Cinturón.
  r(c, x0, beltY, x1 - x0, 2, belt);
  r(c, x1 - 3, beltY, 2, 2, b.buckle || o.buckle || P.copperLight);
  r(c, x1 - 3, beltY, 1, 1, P.goldLight);
  // Cola de capa/abrigo por detrás del brazo.
  if (o.type === 'coat') {
    r(c, x0 - 2, beltY, 2, 4, dark);
  }
  // Delantal lateral (solo la mitad delantera).
  if (d.apron) {
    const ap = d.apron;
    const ay = ap.y || (top + 2);
    const ab = ap.bottom || 24;
    const ax = x1 - 4;
    r(c, ax, ay, 4, ab - ay, ap.main);
    r(c, ax + 1, ay, 2, ab - ay - 2, ap.light);
    r(c, ax + 3, ay + 1, 1, ab - ay - 2, ap.dark);
    r(c, x0, beltY, 3, 1, ap.main); r(c, x0 + 1, beltY + 1, 1, 1, ap.dark);
  }
}

function drawNpcBackTorso(c, d) {
  const o = d.outfit || {}; const dwarf = npcIsDwarf(d);
  const main = npcMain(d), light = npcLight(d), dark = npcDark(d);
  const b = d.body || {};
  const belt = b.belt || o.belt || P.leather;
  const top = dwarf ? 15 : 14, beltY = dwarf ? 21 : 20;
  const x0 = dwarf ? 9 : 11, x1 = dwarf ? 23 : 21;
  r(c, x0, top, x1 - x0, beltY - top + 1, main);
  r(c, x0 + 1, top, x1 - x0 - 2, 2, light);
  r(c, x0 + 2, top + 1, 3, Math.max(2, beltY - top - 4), light);
  r(c, x0, top + 1, 2, beltY - top - 1, dark);
  r(c, x1 - 2, top + 1, 2, beltY - top - 1, dark);
  r(c, x0 - 1, top, x1 - x0 + 2, 2, main);
  r(c, x0 - 1, top, 4, 1, light);
  if (o.type === 'coat') {
    r(c, 15, top + 1, 2, beltY - top - 1, dark);
    r(c, x0 + 2, top + 3, 1, beltY - top - 4, light);
    r(c, x1 - 3, top + 3, 1, beltY - top - 4, dark);
  } else if (o.type === 'robe') {
    const sash = o.sash || o.accent || light;
    r(c, x0, beltY, x1 - x0, 2, sash);
    r(c, 15, beltY, 2, 2, o.sashL || o.accent || light);
    r(c, x0 + 3, top + 2, 1, beltY - top - 3, dark);
  } else if (o.type === 'armor') {
    r(c, x0 + 2, top + 1, x1 - x0 - 4, 4, light);
    r(c, 15, top + 1, 2, beltY - top - 1, dark);
    r(c, 16, top + 2, 1, beltY - top - 3, o.accent || light);
    r(c, x0, top + 2, 2, beltY - top - 3, dark);
    r(c, x1 - 2, top + 2, 2, beltY - top - 3, dark);
  } else if (o.type === 'vest') {
    r(c, 15, top, 2, beltY - top, o.shirt || P.white);
    r(c, 14, top, 1, beltY - top, dark);
    r(c, 17, top, 1, beltY - top, dark);
  }
  // Cinturón trasero.
  r(c, x0, beltY, x1 - x0, 2, belt);
  r(c, 15, beltY, 2, 2, b.buckle || o.buckle || P.copperLight);
  // Lazo del delantal en la espalda.
  if (d.apron && d.apron.tie) {
    const ap = d.apron;
    r(c, 14, beltY - 1, 4, 2, ap.main);
    r(c, 15, beltY + 1, 2, 2, ap.main);
    r(c, 13, beltY + 1, 1, 2, ap.light); r(c, 18, beltY + 1, 1, 2, ap.light);
    r(c, 15, beltY, 1, 1, ap.dark);
  }
}

function drawNpcSideArms(c, d) {
  const dwarf = npcIsDwarf(d); const sl = npcSleeve(d); const sk = d.skin;
  const top = dwarf ? 16 : 15, beltY = dwarf ? 22 : 21;
  if (dwarf) {
    // Brazo trasero.
    r(c, 7, top, 4, beltY - top + 1, sl.main);
    r(c, 7, top, 1, beltY - top, sl.light);
    r(c, 7, beltY, 4, 1, sl.cuff);
    if (!d.bareArms) r(c, 7, beltY + 1, 4, 2, sk.d);
    else r(c, 7, beltY + 1, 4, 2, sk.d);
    r(c, 7, beltY + 1, 4, 1, sk.s);
    // Brazo delantero.
    r(c, 20, top, 4, beltY - top + 1, sl.main);
    r(c, 20, top, 1, beltY - top, sl.light);
    r(c, 20, beltY, 4, 1, sl.cuff);
    r(c, 21, beltY + 1, 4, 2, sk.s); r(c, 21, beltY + 2, 4, 1, sk.d);
    if (d.shortSleeves && !d.bareArms) {
      r(c, 20, top, 4, 3, sl.main); r(c, 20, top, 1, 2, sl.light);
      r(c, 20, top + 3, 4, beltY - top - 3, sk.s);
    }
  } else {
    r(c, 9, top, 3, beltY - top + 1, sl.main);
    r(c, 9, top, 1, beltY - top, sl.light);
    r(c, 9, beltY, 3, 1, sl.cuff);
    r(c, 9, beltY + 1, 3, 2, sk.d); r(c, 9, beltY + 1, 3, 1, sk.s);
    r(c, 18, top, 3, beltY - top + 1, sl.main);
    r(c, 18, top, 1, beltY - top, sl.light);
    r(c, 18, beltY, 3, 1, sl.cuff);
    r(c, 19, beltY + 1, 3, 2, sk.s); r(c, 19, beltY + 2, 3, 1, sk.d);
    if (d.shortSleeves && !d.bareArms) {
      r(c, 18, top, 3, 3, sl.main); r(c, 18, top, 1, 2, sl.light);
      r(c, 18, top + 3, 3, beltY - top - 3, sk.s);
    }
  }
}

function drawNpcBackArms(c, d) {
  const dwarf = npcIsDwarf(d); const sl = npcSleeve(d); const sk = d.skin;
  const top = dwarf ? 16 : 15, beltY = dwarf ? 22 : 21;
  if (dwarf) {
    r(c, 6, top, 4, beltY - top + 1, sl.main);
    r(c, 6, top, 1, beltY - top, sl.light);
    r(c, 6, beltY, 4, 1, sl.cuff);
    r(c, 6, beltY + 1, 4, 2, sk.s); r(c, 6, beltY + 2, 4, 1, sk.d);
    r(c, 22, top, 4, beltY - top + 1, sl.main);
    r(c, 22, top, 1, beltY - top, sl.light);
    r(c, 22, beltY, 4, 1, sl.cuff);
    r(c, 22, beltY + 1, 4, 2, sk.s); r(c, 22, beltY + 2, 4, 1, sk.d);
    if (d.shortSleeves && !d.bareArms) {
      r(c, 6, top, 4, 3, sl.main); r(c, 6, top, 1, 2, sl.light); r(c, 6, top + 3, 4, beltY - top - 3, sk.s);
      r(c, 22, top, 4, 3, sl.main); r(c, 22, top, 1, 2, sl.light); r(c, 22, top + 3, 4, beltY - top - 3, sk.s);
    }
  } else {
    r(c, 8, top, 3, beltY - top + 1, sl.main);
    r(c, 8, top, 1, beltY - top, sl.light);
    r(c, 8, beltY, 3, 1, sl.cuff);
    r(c, 8, beltY + 1, 3, 2, sk.s); r(c, 8, beltY + 2, 3, 1, sk.d);
    r(c, 21, top, 3, beltY - top + 1, sl.main);
    r(c, 21, top, 1, beltY - top, sl.light);
    r(c, 21, beltY, 3, 1, sl.cuff);
    r(c, 21, beltY + 1, 3, 2, sk.s); r(c, 21, beltY + 2, 3, 1, sk.d);
    if (d.shortSleeves && !d.bareArms) {
      r(c, 8, top, 3, 3, sl.main); r(c, 8, top, 1, 2, sl.light); r(c, 8, top + 3, 3, beltY - top - 3, sk.s);
      r(c, 21, top, 3, 3, sl.main); r(c, 21, top, 1, 2, sl.light); r(c, 21, top + 3, 3, beltY - top - 3, sk.s);
    }
  }
}

function drawNpcSideHead(c, d) {
  const dwarf = npcIsDwarf(d); const sk = d.skin;
  const top = dwarf ? 8 : 6, x0 = dwarf ? 11 : 12;
  const hw = dwarf ? 10 : 8, hh = dwarf ? 7 : 7;
  // Cuello.
  r(c, dwarf ? 14 : 14, top + 6, 3, 2, sk.d);
  // Cráneo y rostro.
  r(c, x0, top, hw, hh, sk.s);
  r(c, x0 + 2, top + 1, 3, 2, sk.l);
  r(c, x0, top + 4, 2, 3, sk.d);
  r(c, x0 + 1, top + 6, hw - 1, 1, sk.d);
  // Nariz y mentón.
  r(c, x0 + hw, top + 3, 2, 2, sk.s);
  r(c, x0 + hw, top + 3, 1, 1, sk.l);
  r(c, x0 + hw - 1, top + 5, 2, 1, sk.d);
  // Ojo y ceja.
  r(c, x0 + 5, top + 3, 2, 1, d.eye || '#1b2228');
  r(c, x0 + 5, top + 2, 3, 1, (d.hair && d.hair.d) || '#2a2420');
  // Boca.
  r(c, x0 + 5, top + 5, 2, 1, '#7a4b3a');
  // Oreja (elfos con punta).
  r(c, x0 - 2, top + 2, 2, 3, sk.s); r(c, x0 - 2, top + 2, 1, 1, sk.l);
  if (d.ears === 'elf') {
    r(c, x0 - 3, top + 1, 2, 2, sk.s); r(c, x0 - 4, top, 1, 2, sk.s); r(c, x0 - 3, top + 1, 1, 1, sk.l);
  }
  // Pelo lateral.
  const h = d.hair || {};
  const style = h.style || 'short';
  const hc = h.c || '#3b322c', hl = h.l || '#574a3f', hd = h.d || '#2a2420';
  if (style === 'bald') {
    r(c, x0 - 1, top + 1, 2, 4, hc); r(c, x0 - 1, top + 1, 1, 2, hl);
  } else {
    r(c, x0 - 1, top - 2, 9, 3, hc);
    r(c, x0 + 1, top - 3, 6, 1, hc);
    r(c, x0 + 2, top - 2, 3, 1, hl);
    r(c, x0 + 7, top - 1, 1, 2, hd);
    r(c, x0 - 2, top, 3, 5, hc); r(c, x0 - 2, top + 1, 1, 3, hl);
    r(c, x0 + 6, top - 1, 2, 2, hc);
    if (style === 'long' || style === 'braids') {
      r(c, x0 - 3, top + 1, 3, 10, hc);
      r(c, x0 - 3, top + 2, 1, 7, hl);
      r(c, x0 - 1, top + 6, 1, 6, hd);
      if (style === 'braids') {
        for (let i = 0; i < 5; i++) r(c, x0 - 3 + (i % 2), top + 3 + i * 2, 2, 1, i % 2 ? hd : hl);
      }
    } else if (style === 'bun') {
      r(c, x0 - 4, top - 1, 3, 3, hc); r(c, x0 - 3, top - 1, 2, 1, hl); r(c, x0 - 1, top + 1, 1, 2, hd);
    } else if (style === 'wild') {
      r(c, x0 - 3, top - 1, 1, 3, hc); r(c, x0 - 2, top + 1, 1, 3, hd);
      r(c, x0 + 1, top - 4, 1, 2, hc); r(c, x0 + 4, top - 3, 1, 2, hd);
    }
  }
  // Barba lateral.
  drawNpcSideBeard(c, d);
  // Sombrero/capucha.
  drawNpcSideHat(c, d);
}

function drawNpcSideBeard(c, d) {
  const b = d.beard; if (!b || !b.style) return;
  const dwarf = npcIsDwarf(d);
  const c0 = b.c || '#3b322c', cL = b.l || c0, cD = b.d || c0;
  const y = dwarf ? 11 : 9;
  if (dwarf) {
    if (b.style === 'mustache') {
      r(c, 19, y + 1, 4, 1, c0); r(c, 20, y + 1, 2, 1, cL); r(c, 18, y + 1, 1, 1, cD);
    } else if (b.style === 'goatee') {
      r(c, 20, y + 3, 2, 3, c0); r(c, 20, y + 3, 1, 2, cL);
    } else {
      r(c, 18, y + 2, 5, 2, c0); r(c, 18, y + 1, 4, 1, c0);
      r(c, 18, y + 3, 5, 4, c0); r(c, 19, y + 7, 4, 2, c0);
      r(c, 19, y + 2, 2, 2, cL); r(c, 21, y + 4, 1, 3, cD); r(c, 18, y + 5, 1, 2, cD);
      if (b.style === 'long') {
        r(c, 20, y + 9, 3, 2, c0); r(c, 21, y + 11, 2, 1, cD); r(c, 22, y + 8, 1, 2, cL);
      }
      if (b.clasp) { r(c, 20, y + 8, 2, 1, b.clasp); }
    }
    return;
  }
  if (b.style === 'mustache') {
    r(c, 19, y + 2, 4, 1, c0); r(c, 18, y + 2, 1, 1, cD); r(c, 20, y + 2, 2, 1, cL);
  } else if (b.style === 'goatee') {
    r(c, 19, y + 3, 2, 2, c0); r(c, 19, y + 3, 1, 1, cL);
    r(c, 18, y + 2, 3, 1, c0); r(c, 19, y + 2, 2, 1, cL);
  } else if (b.style === 'stubble') {
    r(c, 18, y + 2, 2, 1, cD); r(c, 17, y + 3, 1, 1, cD); r(c, 20, y + 3, 1, 1, cD);
    r(c, 18, y + 4, 2, 1, cD);
  } else if (b.style === 'short') {
    r(c, 18, y + 2, 3, 2, c0); r(c, 17, y + 3, 2, 2, c0);
    r(c, 18, y + 2, 2, 1, cL); r(c, 20, y + 3, 1, 1, cD);
  } else {
    r(c, 18, y + 2, 3, 3, c0); r(c, 17, y + 3, 3, 3, c0); r(c, 18, y + 5, 3, 2, c0);
    if (b.style === 'long') {
      r(c, 18, y + 6, 3, 3, c0); r(c, 19, y + 8, 2, 1, cD); r(c, 20, y + 6, 1, 2, cD);
    }
    r(c, 19, y + 2, 2, 2, cL); r(c, 18, y + 4, 1, 2, cD);
    if (b.clasp) r(c, 19, y + 7, 2, 1, b.clasp);
  }
}

function drawNpcBackHead(c, d) {
  const dwarf = npcIsDwarf(d); const sk = d.skin;
  const top = dwarf ? 8 : 6, x0 = dwarf ? 11 : 12;
  const hw = dwarf ? 10 : 8, hh = dwarf ? 7 : 7;
  // Cuello.
  r(c, 14, top + 6, 4, 2, sk.d);
  // Orejas desde atrás.
  r(c, x0 - 2, top + 2, 2, 3, sk.s); r(c, x0 - 2, top + 2, 1, 1, sk.l);
  r(c, x0 + hw, top + 2, 2, 3, sk.s); r(c, x0 + hw, top + 2, 1, 1, sk.l);
  if (d.ears === 'elf') {
    r(c, x0 - 4, top + 1, 2, 2, sk.s); r(c, x0 - 5, top, 1, 2, sk.s);
    r(c, x0 + hw + 2, top + 1, 2, 2, sk.s); r(c, x0 + hw + 3, top, 1, 2, sk.s);
    r(c, x0 - 3, top + 1, 1, 1, sk.l); r(c, x0 + hw + 2, top + 1, 1, 1, sk.l);
  }
  const h = d.hair || {}; const style = h.style || 'short';
  const hc = h.c || '#3b322c', hl = h.l || '#574a3f', hd = h.d || '#2a2420';
  if (style === 'bald') {
    r(c, x0, top, hw, hh, sk.s);
    r(c, x0 + 2, top + 1, 4, 2, sk.l);
    r(c, x0 + 1, top + 4, hw - 2, 3, sk.d);
    r(c, x0 - 2, top + 2, 2, 4, hc); r(c, x0 + hw, top + 2, 2, 4, hc);
    r(c, x0 - 1, top + 1, 1, 3, hl); r(c, x0 + hw, top + 1, 1, 2, hd);
  } else {
    // La nuca es toda pelo: sin ojos, nariz ni boca.
    r(c, x0 - 2, top - 2, hw + 4, hh + 1, hc);
    r(c, x0, top - 3, hw, 1, hc);
    r(c, x0 + 1, top - 2, 4, 2, hl);
    r(c, x0 - 2, top + 1, 2, hh - 1, hd);
    r(c, x0 + hw, top + 1, 2, hh - 1, hd);
    r(c, x0 + 4, top + 2, 1, 3, hd);
    if (style === 'long') {
      r(c, x0 - 2, top + 3, hw + 4, 9, hc);
      r(c, x0 + 1, top + 4, 2, 7, hl);
      r(c, x0 + hw, top + 4, 2, 8, hd);
      r(c, x0 + 2, top + 12, hw - 4, 1, hc);
    } else if (style === 'braids') {
      r(c, x0 - 2, top + 3, hw + 4, 6, hc);
      r(c, x0 + 1, top + 4, 2, 4, hl);
      for (let i = 0; i < 5; i++) {
        r(c, x0 - 2, top + 8 + i * 2, 3, 1, i % 2 ? hd : hl);
        r(c, x0 + hw - 1, top + 8 + i * 2, 3, 1, i % 2 ? hl : hd);
      }
      r(c, x0 - 2, top + 18, 3, 1, hd); r(c, x0 + hw - 1, top + 18, 3, 1, hd);
    } else if (style === 'bun') {
      r(c, x0 + 2, top - 5, 4, 3, hc); r(c, x0 + 3, top - 5, 2, 1, hl); r(c, x0 + 2, top - 3, 4, 1, hd);
    } else if (style === 'wild') {
      r(c, x0 - 3, top - 1, 1, 3, hc); r(c, x0 + hw + 2, top - 1, 1, 3, hc);
      r(c, x0 + 1, top - 4, 1, 2, hc); r(c, x0 + 5, top - 4, 1, 2, hd);
    }
  }
  // Sombrero/capucha desde atrás.
  drawNpcBackHat(c, d);
}

function drawNpcSideHat(c, d) {
  const hat = d.hat; if (!hat || !hat.type) return;
  const t = hat.type, dwarf = npcIsDwarf(d);
  const m = hat.main || P.stone, l = hat.light || P.stoneLight, dk = hat.dark || P.stoneDark;
  if (t === 'top') {
    r(c, 10, 6, 14, 2, m); r(c, 10, 6, 14, 1, l); r(c, 10, 8, 14, 1, dk);
    r(c, 13, 1, 8, 5, m); r(c, 14, 0, 6, 1, m);
    r(c, 14, 1, 3, 3, l); r(c, 19, 2, 2, 3, dk);
    r(c, 13, 5, 8, 1, hat.band || P.gold); r(c, 14, 4, 1, 1, P.goldLight);
    if (hat.emblem) {
      r(c, 19, 8, 3, 1, P.gold); r(c, 19, 11, 3, 1, P.gold); r(c, 19, 9, 1, 2, P.gold); r(c, 21, 9, 1, 2, P.gold);
      r(c, 21, 11, 1, 2, P.goldDark); r(c, 22, 13, 1, 1, P.gold);
    }
    return;
  }
  if (t === 'captain') {
    r(c, 9, 5, 16, 2, m); r(c, 9, 5, 16, 1, l); r(c, 9, 7, 16, 1, dk);
    r(c, 12, 1, 9, 4, m); r(c, 13, 0, 7, 1, m);
    r(c, 13, 1, 3, 2, l); r(c, 19, 2, 2, 3, dk);
    r(c, 12, 5, 9, 1, hat.band || P.gold);
    r(c, 8, 3, 2, 3, m); r(c, 8, 3, 1, 2, l);
    r(c, 9, 1, 2, 4, hat.plume || P.blueLight); r(c, 10, 2, 1, 3, hat.plumeL || P.white); r(c, 8, 3, 1, 2, hat.plume || P.blueLight);
    r(c, 15, 4, 2, 1, P.goldLight);
    return;
  }
  if (t === 'wide') {
    const y = dwarf ? 7 : 6, xL = dwarf ? 6 : 8, w = dwarf ? 20 : 17;
    r(c, xL, y, w, 2, m); r(c, xL, y, w, 1, l); r(c, xL, y + 2, w, 1, dk);
    const cx0 = dwarf ? 12 : 13, cw = dwarf ? 10 : 8;
    r(c, cx0, y - 4, cw, 4, m); r(c, cx0 + 1, y - 5, cw - 2, 1, m);
    r(c, cx0 + 1, y - 4, 3, 2, l); r(c, cx0 + cw - 2, y - 4, 2, 4, dk);
    r(c, cx0, y - 1, cw, 1, hat.band || P.amber);
    if (hat.feather) {
      r(c, xL - 1, y - 6, 1, 6, hat.feather); r(c, xL, y - 7, 1, 5, hat.feather);
      r(c, xL - 1, y - 5, 1, 1, hat.featherL || hat.feather);
    }
    return;
  }
  if (t === 'helmet' || t === 'dwarfHelmet') {
    const y0 = dwarf ? 7 : 4;
    r(c, 11, y0, 10, 4, m); r(c, 13, y0 - 1, 6, 1, m);
    r(c, 12, y0, 3, 2, l); r(c, 19, y0, 2, 3, dk);
    r(c, 11, y0 + 3, 10, 1, dk);
    r(c, 10, y0 + 3, 3, 6, m); r(c, 10, y0 + 3, 1, 5, l); r(c, 12, y0 + 4, 1, 4, dk);
    r(c, 18, y0 + 3, 3, 4, m); r(c, 20, y0 + 3, 1, 4, dk);
    r(c, 20, y0 + 4, 2, 4, m); r(c, 20, y0 + 4, 1, 3, l);
    r(c, 11, y0 + 1, 1, 1, P.copperLight); r(c, 20, y0 + 1, 1, 1, P.copperLight);
    if (hat.crest) {
      r(c, 14, y0 - 4, 2, 4, hat.crest); r(c, 15, y0 - 3, 1, 5, hat.crest);
      r(c, 13, y0 - 3, 1, 2, hat.crest);
    }
    if (hat.horns) {
      const horn = hat.horn || P.bone, hornL = hat.hornLight || P.white;
      r(c, 9, y0 + 1, 3, 2, horn); r(c, 8, y0 - 1, 2, 2, horn); r(c, 8, y0 - 1, 1, 1, hornL);
    }
    return;
  }
  if (t === 'knit') {
    r(c, 11, 4, 9, 3, m); r(c, 12, 3, 7, 1, m);
    r(c, 12, 4, 3, 2, l); r(c, 19, 5, 1, 2, dk);
    r(c, 11, 6, 9, 2, hat.fold || m); r(c, 11, 6, 9, 1, l);
    r(c, 12, 7, 1, 1, dk); r(c, 15, 7, 1, 1, dk); r(c, 18, 7, 1, 1, dk);
    r(c, 9, 4, 2, 2, hat.fold || m); r(c, 9, 4, 1, 1, l);
    return;
  }
  if (t === 'hood') {
    r(c, 10, 3, 10, 3, m); r(c, 11, 2, 8, 1, m); r(c, 13, 1, 4, 1, dk);
    r(c, 8, 5, 4, 8, m); r(c, 8, 6, 1, 6, dk); r(c, 9, 5, 2, 2, l);
    r(c, 10, 11, 7, 3, m); r(c, 10, 13, 7, 1, dk);
    r(c, 18, 4, 3, 3, m); r(c, 18, 4, 1, 2, l);
    if (hat.trim) {
      r(c, 8, 12, 1, 2, hat.trim); r(c, 10, 13, 1, 1, hat.trim); r(c, 11, 3, 1, 1, hat.trim);
      r(c, 18, 4, 1, 1, hat.trim);
    }
    if (hat.feather) { r(c, 8, 2, 1, 4, hat.feather); r(c, 7, 3, 1, 2, hat.feather); }
    return;
  }
  if (t === 'dwarfHood') {
    r(c, 10, 5, 11, 3, m); r(c, 11, 4, 9, 1, m); r(c, 13, 3, 5, 1, dk);
    r(c, 8, 7, 4, 9, m); r(c, 8, 8, 1, 7, dk); r(c, 9, 6, 2, 2, l);
    r(c, 9, 14, 8, 3, m); r(c, 9, 16, 8, 1, dk);
    r(c, 19, 5, 2, 3, m); r(c, 19, 5, 1, 2, l);
    if (hat.trim) { r(c, 8, 15, 1, 1, hat.trim); r(c, 10, 4, 1, 1, hat.trim); r(c, 19, 5, 1, 1, hat.trim); }
    return;
  }
  if (t === 'leafCrown') {
    const y = dwarf ? 8 : 5;
    r(c, 11, y + 1, 2, 2, P.mossMid); r(c, 13, y, 2, 2, P.mossLight);
    r(c, 16, y + 1, 2, 2, P.greenLight); r(c, 18, y, 2, 2, P.mossLight);
    r(c, 20, y + 1, 2, 2, P.mossMid);
    r(c, 12, y + 2, 1, 1, P.mossPale); r(c, 17, y + 1, 1, 1, P.white); r(c, 19, y + 2, 1, 1, P.mossPale);
    r(c, 21, y, 1, 2, P.mossMid);
    return;
  }
  if (t === 'circlet') {
    const y = dwarf ? 9 : 6;
    r(c, 12, y, 8, 1, m); r(c, 13, y, 2, 1, l); r(c, 19, y, 1, 1, l);
    r(c, 19, y - 1, 2, 2, hat.gem || P.emeraldLight); r(c, 19, y - 1, 1, 1, P.white);
    return;
  }
  if (t === 'miner') {
    r(c, 11, 4, 10, 4, m); r(c, 12, 3, 8, 1, m);
    r(c, 12, 4, 3, 2, l); r(c, 20, 5, 1, 3, dk);
    r(c, 11, 7, 10, 2, hat.band || P.copper); r(c, 11, 7, 10, 1, l);
    r(c, 20, 7, 4, 1, m); r(c, 20, 7, 4, 1, l); r(c, 21, 8, 3, 1, dk);
    r(c, 15, 6, 2, 1, P.gold);
    if (hat.candle) {
      r(c, 15, 2, 1, 2, P.cream); r(c, 15, 1, 1, 1, P.orangeLight); r(c, 14, 1, 1, 1, P.goldLight);
    }
    return;
  }
}

function drawNpcBackHat(c, d) {
  const hat = d.hat; if (!hat || !hat.type) return;
  const t = hat.type, dwarf = npcIsDwarf(d);
  const m = hat.main || P.stone, l = hat.light || P.stoneLight, dk = hat.dark || P.stoneDark;
  if (t === 'top') {
    r(c, 10, 6, 14, 2, m); r(c, 10, 6, 14, 1, l); r(c, 10, 8, 14, 1, dk);
    r(c, 13, 1, 8, 5, m); r(c, 14, 0, 6, 1, m);
    r(c, 14, 1, 3, 3, l); r(c, 19, 2, 2, 3, dk);
    r(c, 13, 5, 8, 1, hat.band || P.gold); r(c, 14, 4, 1, 1, P.goldLight);
    return;
  }
  if (t === 'captain') {
    r(c, 9, 5, 16, 2, m); r(c, 9, 5, 16, 1, l); r(c, 9, 7, 16, 1, dk);
    r(c, 12, 1, 9, 4, m); r(c, 13, 0, 7, 1, m);
    r(c, 13, 1, 3, 2, l); r(c, 19, 2, 2, 3, dk);
    r(c, 12, 5, 9, 1, hat.band || P.gold);
    r(c, 21, 1, 2, 4, hat.plume || P.blueLight); r(c, 22, 2, 1, 3, hat.plumeL || P.white);
    r(c, 20, 3, 1, 2, hat.plume || P.blueLight);
    r(c, 15, 4, 2, 1, P.goldLight);
    return;
  }
  if (t === 'wide') {
    const y = dwarf ? 7 : 6, xL = dwarf ? 6 : 8, w = dwarf ? 20 : 17;
    r(c, xL, y, w, 2, m); r(c, xL, y, w, 1, l); r(c, xL, y + 2, w, 1, dk);
    const cx0 = dwarf ? 12 : 13, cw = dwarf ? 10 : 8;
    r(c, cx0, y - 4, cw, 4, m); r(c, cx0 + 1, y - 5, cw - 2, 1, m);
    r(c, cx0 + 1, y - 4, 3, 2, l); r(c, cx0 + cw - 2, y - 4, 2, 4, dk);
    r(c, cx0, y - 1, cw, 1, hat.band || P.amber);
    if (hat.feather) {
      r(c, xL + w - 1, y - 6, 1, 6, hat.feather); r(c, xL + w - 2, y - 7, 1, 5, hat.feather);
      r(c, xL + w - 1, y - 5, 1, 1, hat.featherL || hat.feather);
    }
    return;
  }
  if (t === 'helmet' || t === 'dwarfHelmet') {
    const y0 = dwarf ? 7 : 4;
    r(c, 11, y0, 10, 5, m); r(c, 13, y0 - 1, 6, 1, m);
    r(c, 12, y0, 3, 3, l); r(c, 19, y0, 2, 4, dk);
    r(c, 11, y0 + 4, 10, 1, dk);
    r(c, 11, y0 + 5, 10, 3, m); r(c, 12, y0 + 6, 3, 2, dk); r(c, 18, y0 + 6, 2, 2, dk);
    r(c, 15, y0 + 1, 2, 6, m); r(c, 15, y0 + 1, 1, 4, l);
    r(c, 11, y0 + 1, 1, 1, P.copperLight); r(c, 20, y0 + 1, 1, 1, P.copperLight);
    if (hat.crest) {
      r(c, 15, y0 - 4, 2, 4, hat.crest); r(c, 16, y0 - 3, 1, 4, hat.crest);
    }
    if (hat.horns) {
      const horn = hat.horn || P.bone, hornL = hat.hornLight || P.white;
      r(c, 8, y0 + 1, 3, 2, horn); r(c, 7, y0 - 1, 2, 2, horn); r(c, 7, y0 - 1, 1, 1, hornL);
      r(c, 21, y0 + 1, 3, 2, horn); r(c, 23, y0 - 1, 2, 2, horn); r(c, 24, y0 - 1, 1, 1, hornL);
    }
    return;
  }
  if (t === 'knit') {
    r(c, 11, 4, 9, 3, m); r(c, 12, 3, 7, 1, m);
    r(c, 12, 4, 3, 2, l); r(c, 19, 5, 1, 2, dk);
    r(c, 11, 6, 9, 2, hat.fold || m); r(c, 11, 6, 9, 1, l);
    r(c, 12, 7, 1, 1, dk); r(c, 15, 7, 1, 1, dk); r(c, 18, 7, 1, 1, dk);
    return;
  }
  if (t === 'hood') {
    // Capucha de espaldas: cubre toda la cabeza, sin abertura.
    r(c, 11, 2, 10, 3, m); r(c, 12, 1, 8, 1, m); r(c, 14, 0, 4, 1, dk);
    r(c, 9, 5, 4, 9, m); r(c, 19, 5, 4, 9, m);
    r(c, 10, 3, 2, 2, l); r(c, 20, 3, 2, 2, l);
    r(c, 11, 12, 10, 3, m); r(c, 11, 14, 10, 1, dk);
    r(c, 15, 4, 2, 8, dk);
    if (hat.trim) { r(c, 9, 13, 1, 1, hat.trim); r(c, 21, 13, 1, 1, hat.trim); r(c, 15, 2, 1, 1, hat.trim); }
    if (hat.feather) { r(c, 21, 2, 1, 4, hat.feather); r(c, 22, 3, 1, 2, hat.feather); }
    return;
  }
  if (t === 'dwarfHood') {
    r(c, 10, 4, 12, 3, m); r(c, 11, 3, 10, 1, m); r(c, 14, 2, 4, 1, dk);
    r(c, 8, 7, 4, 10, m); r(c, 20, 7, 4, 10, m);
    r(c, 9, 5, 2, 2, l); r(c, 21, 5, 2, 2, l);
    r(c, 10, 14, 12, 3, m); r(c, 10, 16, 12, 1, dk);
    r(c, 15, 5, 2, 9, dk);
    if (hat.trim) { r(c, 8, 15, 1, 1, hat.trim); r(c, 23, 15, 1, 1, hat.trim); r(c, 15, 3, 1, 1, hat.trim); }
    return;
  }
  if (t === 'leafCrown') {
    const y = dwarf ? 8 : 5;
    r(c, 11, y + 1, 2, 2, P.mossMid); r(c, 13, y, 2, 2, P.mossLight);
    r(c, 15, y + 1, 2, 2, P.greenLight); r(c, 18, y, 2, 2, P.mossLight); r(c, 20, y + 1, 2, 2, P.mossMid);
    r(c, 12, y + 2, 1, 1, P.mossPale); r(c, 16, y + 1, 1, 1, P.white); r(c, 19, y + 2, 1, 1, P.mossPale);
    return;
  }
  if (t === 'circlet') {
    const y = dwarf ? 9 : 6;
    r(c, 12, y, 8, 1, m); r(c, 13, y, 2, 1, l); r(c, 19, y, 1, 1, l);
    r(c, 15, y, 2, 2, hat.gem || P.emeraldLight); r(c, 15, y, 1, 1, P.white);
    return;
  }
  if (t === 'miner') {
    r(c, 11, 4, 10, 4, m); r(c, 12, 3, 8, 1, m);
    r(c, 12, 4, 3, 2, l); r(c, 20, 5, 1, 3, dk);
    r(c, 11, 7, 10, 2, hat.band || P.copper); r(c, 11, 7, 10, 1, l);
    r(c, 15, 6, 2, 1, P.gold);
    if (hat.candle) {
      r(c, 15, 2, 1, 2, P.cream); r(c, 15, 1, 1, 1, P.orangeLight); r(c, 14, 1, 1, 1, P.goldLight);
    }
    return;
  }
}

function drawNpcSideDetails(c, d) {
  const det = d.details || {};
  const g = d.gear || {};
  const dwarf = npcIsDwarf(d);
  if (det.goldChain) {
    r(c, 15, 16, 2, 1, P.gold); r(c, 17, 17, 2, 1, P.gold); r(c, 18, 18, 1, 1, P.goldLight);
    r(c, 16, 16, 1, 1, P.goldLight);
  }
  if (det.goggles) {
    r(c, 11, 7, 8, 1, P.leatherDark);
    r(c, 18, 6, 3, 2, P.cyanMid); r(c, 19, 6, 1, 1, P.cyanPale);
    r(c, 18, 5, 3, 1, P.copperLight);
  }
  if (det.vials) {
    r(c, 17, 19, 2, 3, P.cyanMid); r(c, 17, 19, 1, 2, P.cyanPale); r(c, 18, 20, 1, 1, P.purple);
    r(c, 16, 20, 1, 2, P.greenLight); r(c, 16, 19, 1, 1, P.copperLight);
  }
  if (det.robeTrim) {
    const hem = (d.outfit && d.outfit.hem) || 27;
    r(c, 19, 20, 1, hem - 20, det.robeTrim);
    r(c, 19, 22, 1, 1, det.robeAccent || det.robeTrim);
    r(c, 12, 21, 1, hem - 21, det.robeAccent || det.robeTrim);
  }
  if (det.runeRobe) {
    const hem = 27;
    r(c, 13, 21, 1, hem - 21, P.gold); r(c, 18, 21, 1, hem - 21, P.gold);
    r(c, 14, 23, 2, 1, P.goldLight); r(c, 17, 24, 2, 1, P.goldLight);
    r(c, 15, 25, 1, 1, P.gold);
  }
  if (det.beltPouches) {
    r(c, 18, 20, 2, 3, P.leather); r(c, 18, 20, 2, 1, P.leatherLight); r(c, 19, 21, 1, 1, P.goldLight);
  }
  if (det.leafClip) {
    r(c, 11, 8, 2, 1, P.greenLight); r(c, 10, 9, 1, 1, P.mossMid);
  }
  if (det.goldBrooch) {
    r(c, 17, 15, 2, 2, P.emeraldLight); r(c, 17, 15, 1, 1, P.white);
  }
  if (det.shoulderMoss) {
    r(c, 19, 14, 3, 2, P.moss); r(c, 19, 14, 2, 1, P.mossLight);
  }
  if (g.coinPouch) drawCoinPouch(c);
  if (g.orePouch) drawOrePouch(c, 18, 20);
}

function drawNpcBackDetails(c, d) {
  const det = d.details || {};
  const g = d.gear || {};
  if (det.goggles) {
    r(c, 11, 8, 10, 1, P.leatherDark);
    r(c, 15, 8, 2, 2, P.copperLight); r(c, 15, 8, 1, 1, P.cyanPale);
  }
  if (det.vials) {
    r(c, 18, 20, 2, 3, P.cyanMid); r(c, 18, 20, 1, 2, P.cyanPale);
    r(c, 20, 20, 2, 2, P.purple); r(c, 20, 20, 1, 1, P.purpleLight);
  }
  if (det.robeTrim) {
    const hem = (d.outfit && d.outfit.hem) || 27;
    r(c, 13, 21, 1, hem - 21, det.robeTrim);
    r(c, 18, 21, 1, hem - 21, det.robeTrim);
    r(c, 13, 23, 1, 1, det.robeAccent || det.robeTrim);
    r(c, 18, 25, 1, 1, det.robeAccent || det.robeTrim);
  }
  if (det.runeRobe) {
    const hem = 27;
    r(c, 12, 21, 1, hem - 21, P.gold); r(c, 19, 21, 1, hem - 21, P.gold);
    r(c, 14, 23, 2, 1, P.goldLight); r(c, 17, 25, 2, 1, P.goldLight);
    r(c, 15, 26, 2, 1, P.gold);
  }
  if (det.beltPouches) {
    r(c, 11, 20, 2, 3, P.leather); r(c, 11, 20, 2, 1, P.leatherLight);
    r(c, 19, 20, 2, 3, P.leather); r(c, 19, 20, 2, 1, P.leatherLight); r(c, 20, 21, 1, 1, P.mossLight);
  }
  if (det.leafClip) {
    r(c, 19, 9, 2, 1, P.greenLight); r(c, 20, 10, 1, 1, P.mossMid);
  }
  if (det.shoulderMoss) {
    r(c, 9, 14, 3, 2, P.moss); r(c, 9, 14, 2, 1, P.mossLight);
    r(c, 20, 14, 3, 2, P.moss); r(c, 21, 14, 2, 1, P.mossLight);
  }
  if (g.coinPouch) drawCoinPouch(c);
  if (g.orePouch) drawOrePouch(c, 18, 20);
}

function drawNpcProp(c, d) {
  const p = d.prop; if (!p) return;
  switch (p) {
    case 'sunStaff': drawSunStaff(c); break;
    case 'leafStaff': drawLeafStaff(c); break;
    case 'runeStaff': drawRuneStaff(c); break;
    case 'flameStaff': drawFlameStaff(c); break;
    case 'spear': drawSpear(c); break;
    case 'bow': drawBow(c); break;
    case 'hammer': drawHammer(c); break;
    case 'pickaxe': drawPickaxe(c); break;
    case 'axe': drawAxe(c); break;
    case 'mug': drawMug(c); break;
    case 'flask': drawFlask(c); break;
    case 'rod': drawRod(c, d.skin.s, d.skin.d); break;
    case 'basket': drawBasket(c, d.skin.s, d.skin.d); break;
    case 'crate': drawCrate(c, d.skin.s, d.skin.d); break;
    case 'lantern': drawLantern(c, d.skin.s, d.skin.d); break;
    case 'scale': drawScale(c, d.skin.s, d.skin.d); break;
    case 'book': drawBook(c, d.skin.s, d.skin.d); break;
    case 'caravanStaff':
      drawStaffShaft(c, 24, 8, P.copperDark, P.copperLight, P.copperDeep);
      r(c, 23, 6, 4, 2, P.amber); r(c, 24, 6, 2, 1, P.amberLight); r(c, 23, 9, 1, 2, P.amberDark);
      break;
  }
}

function drawNpcSide(c, d, frame = 0) {
  if (d.race === 'orc') return drawKragSide(c, d);
  const dwarf = npcIsDwarf(d);
  drawNpcCloakSide(c, d);
  drawNpcSideGear(c, d);
  drawNpcSideLegs(c, d, frame);
  drawNpcSideOutfitTail(c, d);
  drawNpcSideTorso(c, d);
  drawNpcSideArms(c, d);
  drawNpcSideHead(c, d);
  drawNpcSideDetails(c, d);
  drawNpcProp(c, d);
}

function drawNpcBack(c, d) {
  if (d.race === 'orc') return drawKragBack(c, d);
  drawNpcCloakBack(c, d);
  drawNpcBackLegs(c, d);
  drawNpcBackOutfitTail(c, d);
  drawNpcBackTorso(c, d);
  drawNpcBackArms(c, d);
  drawNpcBackGear(c, d);
  drawNpcBackHead(c, d);
  drawNpcBackDetails(c, d);
  drawNpcProp(c, d);
}

// ===== Orco: Chamán Krag'thar =====
function drawKragSide(c) {
  r(c, 11, 27, 4, 2, '#5f7f2a'); r(c, 16, 27, 4, 2, '#6e8f32');
  r(c, 11, 29, 4, 1, '#3d4a28'); r(c, 16, 29, 4, 1, '#3d4a28');
  r(c, 9, 18, 13, 10, '#2f3a20'); r(c, 10, 16, 11, 11, '#4c5f32'); r(c, 12, 17, 7, 9, '#5f733a');
  r(c, 9, 27, 2, 2, '#2f3a20'); r(c, 14, 28, 3, 1, '#2f3a20'); r(c, 20, 27, 2, 2, '#2f3a20');
  r(c, 8, 15, 4, 8, '#4c5f32'); r(c, 19, 15, 4, 8, '#4c5f32');
  r(c, 8, 21, 4, 2, '#5f7f2a'); r(c, 20, 21, 3, 2, '#5f7f2a');
  r(c, 8, 22, 4, 1, '#3d4a28'); r(c, 20, 22, 3, 1, '#3d4a28');
  r(c, 10, 4, 10, 12, '#3d4a28'); r(c, 11, 2, 8, 3, '#4c5f32'); r(c, 14, 1, 3, 2, '#4c5f32');
  r(c, 9, 6, 2, 7, '#2f3a20'); r(c, 19, 6, 2, 7, '#2f3a20');
  r(c, 13, 8, 7, 7, '#d8c9a2'); r(c, 14, 13, 5, 2, '#b9a77e');
  r(c, 20, 10, 2, 2, '#d8c9a2'); r(c, 20, 12, 2, 1, '#6e624a');
  r(c, 17, 9, 2, 2, '#1d1a16'); r(c, 18, 10, 1, 1, '#6fe3d6');
  r(c, 20, 13, 2, 2, '#f2e6c4'); r(c, 21, 12, 1, 1, '#f2e6c4');
  r(c, 11, 7, 10, 1, '#8a5a35');
  r(c, 9, 4, 2, 1, '#d8c9a2'); r(c, 8, 5, 1, 1, '#b9a77e');
  r(c, 20, 5, 2, 3, P.purple); r(c, 21, 6, 1, 2, P.purpleLight);
  r(c, 10, 22, 11, 1, '#7a4e2e'); r(c, 18, 21, 3, 3, '#6b4a2e');
  r(c, 14, 17, 2, 4, '#738348'); r(c, 19, 17, 2, 4, '#738348');
  drawFlameStaff(c);
}

function drawKragBack(c) {
  r(c, 11, 27, 4, 2, '#5f7f2a'); r(c, 17, 27, 4, 2, '#6e8f32');
  r(c, 11, 29, 4, 1, '#3d4a28'); r(c, 17, 29, 4, 1, '#3d4a28');
  r(c, 8, 18, 17, 10, '#2f3a20'); r(c, 9, 16, 15, 12, '#4c5f32'); r(c, 11, 17, 11, 10, '#5f733a');
  r(c, 8, 27, 2, 2, '#2f3a20'); r(c, 14, 28, 4, 1, '#2f3a20'); r(c, 22, 27, 2, 2, '#2f3a20');
  r(c, 6, 15, 4, 8, '#4c5f32'); r(c, 22, 15, 4, 8, '#4c5f32');
  r(c, 6, 22, 4, 2, '#5f7f2a'); r(c, 22, 22, 4, 2, '#5f7f2a');
  r(c, 6, 23, 4, 1, '#3d4a28'); r(c, 22, 23, 4, 1, '#3d4a28');
  // Capucha de espaldas, sin rostro.
  r(c, 9, 3, 14, 14, '#3d4a28'); r(c, 10, 2, 12, 1, '#4c5f32'); r(c, 13, 1, 6, 1, '#4c5f32');
  r(c, 9, 6, 2, 8, '#2f3a20'); r(c, 21, 6, 2, 8, '#2f3a20');
  r(c, 15, 4, 2, 10, '#2f3a20'); r(c, 11, 5, 3, 2, '#4c5f32'); r(c, 19, 6, 1, 6, '#2f3a20');
  r(c, 7, 4, 2, 2, '#d8c9a2'); r(c, 23, 4, 2, 2, '#d8c9a2');
  r(c, 7, 4, 1, 1, '#f2e6c4'); r(c, 23, 4, 1, 1, '#f2e6c4');
  r(c, 15, 14, 2, 2, P.purple); r(c, 15, 14, 1, 1, P.purpleLight);
  r(c, 9, 21, 15, 1, '#7a4e2e'); r(c, 18, 21, 3, 3, '#6b4a2e');
  r(c, 12, 18, 2, 4, '#738348'); r(c, 18, 18, 2, 4, '#738348');
  drawFlameStaff(c);
}

// ===== Caché y dibujo final =====
const __TOWN_NPC_FRONT = {};
for (const n of NPCS) __TOWN_NPC_FRONT[n.name] = n.draw;
const __TOWN_NPC_SPRITE_SIZE = 32;
const __townNpcSpriteCache = new Map();
function __getTownNpcSprite(name, dir, d, frame = 0) {
  const key = `${name}|${dir}|${frame}`;
  if (__townNpcSpriteCache.has(key)) return __townNpcSpriteCache.get(key);
  const cv = document.createElement('canvas');
  cv.width = __TOWN_NPC_SPRITE_SIZE;
  cv.height = __TOWN_NPC_SPRITE_SIZE;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  if (dir === 'S') {
    const front = __TOWN_NPC_FRONT[name];
    if (front) front(c);
    else { r(c, 12, 22, 8, 7, P.stone); r(c, 12, 6, 8, 7, SKIN.human.s); }
  } else if (dir === 'N') {
    drawNpcBack(c, d);
  } else {
    drawNpcSide(c, d, frame);
  }
  __townNpcSpriteCache.set(key, cv);
  return cv;
}

function __drawTownNpcPixel(ctx, x, y, s, npc) {
  if (!ctx || !npc) return;
  const name = npc.name || '';
  const d = NPC_LOOKS[name];
  const rawDir = npc.dir || 'S';
  const dir = rawDir === 'N' ? 'N' : rawDir === 'S' ? 'S' : 'E';
  const flip = rawDir === 'W';
  const cx = x + s * 0.5;
  const baseY = y + s * 0.78;
  const scale = s / __TOWN_NPC_SPRITE_SIZE;
  const walkFrame = npc.walkFrame || 0;
  const bob = (npc.walkBob || 0) * scale;
  ctx.save();
  ctx.fillStyle = 'rgba(0,0,0,0.30)';
  ctx.beginPath();
  ctx.ellipse(cx, baseY, s * 0.25, s * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.imageSmoothingEnabled = false;
  if (!d) {
    // Respaldo mínimo por si aparece un NPC nuevo sin diseño propio.
    const spr = __getTownNpcSprite(name, dir, { race: 'human', skin: SKIN.human, body: {}, outfit: {} }, walkFrame);
    ctx.translate(cx, baseY + bob);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(spr, Math.round(-s * 0.5), Math.round(-29 * scale), s, s);
  } else {
    const spr = __getTownNpcSprite(name, dir, d, walkFrame);
    ctx.translate(cx, baseY + bob);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(spr, Math.round(-s * 0.5), Math.round(-29 * scale), s, s);
  }
  ctx.restore();
  if (!npc.hideLabel) {
    const u = Math.max(1.4, s / 18);
    ctx.save();
    ctx.font = 'bold 9px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#000';
    ctx.fillText(npc.name, cx + 1, y + s * 0.82 - u * 12.5 + 1);
    ctx.fillStyle = '#fef08a';
    ctx.fillText(npc.name, cx, y + s * 0.82 - u * 12.5);
    ctx.restore();
  }
}
return __drawTownNpcPixel;
})();
export function drawTownNpc(ctx, x, y, s, npc) {
  __drawTownNpcPixel(ctx, x, y, s, npc);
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

/* =====================================================================
   Montañas y minas pixel art (32×32 lógicos).
   Porta la propuesta aprobada: suelo de roca con lajas y nieve en polvo,
   barrancos y escalones de roca partida, veta de hierro con óxido y
   brillo, minas derrumbadas (sin boca abierta), cantera y peñasco.
   Cada pieza se dibuja una vez a 32×32 y se cachea; el frame solo copia.
   ===================================================================== */
function mtHex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
function mtBuild(hexes) {
  const rgb = hexes.map(mtHex);
  return { rgb: rgb, css: rgb.map(function (c) { return 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')'; }) };
}
const MT = {
  rock: mtBuild(['#0f151d', '#182029', '#212b37', '#2b3644', '#364352', '#42505f', '#4e5d6e', '#5c6c7e', '#6b7c8f', '#7c8ea1', '#90a2b4', '#a9bac9', '#c4d1dc']),
  snow: mtBuild(['#7c93ac', '#a2b7cc', '#c8d8e6', '#e6eef6', '#fbfdff']),
  moss: mtBuild(['#1c2f23', '#28412e', '#365739', '#476b44', '#5c8251']),
  wood: mtBuild(['#22140d', '#33200f', '#472c17', '#5d3b20', '#76502c', '#8f653a', '#ab7d4d']),
  oldwood: mtBuild(['#211e1a', '#302c27', '#423d36', '#555047', '#6b6458', '#827a6c']),
  ore: mtBuild(['#3d160b', '#5e240d', '#843211', '#a84514', '#cf5f1b', '#ee861f', '#fbbf24', '#fde68a']),
  iron: mtBuild(['#0b1016', '#111821', '#18212c', '#202b37', '#293643', '#334252', '#405162', '#4f6274']),
  ice: mtBuild(['#1f6f97', '#38bdf8', '#7dd3fc', '#bae6fd', '#e0f2fe']),
  tundra: mtBuild(['#343a33', '#40473c', '#4c5445', '#59624f', '#67705a', '#767f67', '#879074'])
};

function mtHash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); }
function mtVnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = mtHash(ix, iy), b = mtHash(ix + 1, iy), c = mtHash(ix, iy + 1), d = mtHash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function mtFbm(x, y, oct) {
  oct = oct || 3; let v = 0, a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) { v += a * mtVnoise(x * f, y * f); s += a; f *= 2.03; a *= 0.5; }
  return v / s;
}
function mtClamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function mtPx(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }

/* --- Relleno de polígono por scanline, en píxeles lógicos --- */
function mtFillPoly(ctx, pts, col) {
  let minY = 1e9, maxY = -1e9;
  for (let i = 0; i < pts.length; i++) { const y = pts[i][1]; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
    const ys = y + 0.5, xs = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i], b = pts[(i + 1) % pts.length];
      if ((a[1] <= ys && b[1] > ys) || (b[1] <= ys && a[1] > ys)) xs.push(a[0] + (ys - a[1]) / (b[1] - a[1]) * (b[0] - a[0]));
    }
    xs.sort(function (p, q) { return p - q; });
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const x0 = Math.round(xs[i]), x1 = Math.round(xs[i + 1]);
      if (x1 > x0) mtPx(ctx, x0, y, x1 - x0, 1, col);
    }
  }
}
function mtGrowPoly(pts, cx, cy, sx, sy) {
  return pts.map(function (p) { return [cx + (p[0] - cx) * sx, cy + (p[1] - cy) * sy]; });
}
function mtLine(ctx, x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1, dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let g = 0; g < 220; g++) {
    mtPx(ctx, x0, y0, 1, 1, col);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
function mtPath(ctx, pts, col) {
  for (let i = 0; i < pts.length - 1; i++) mtLine(ctx, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], col);
}
function mtInPoly(pts, px_, py_) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const a = pts[i], b = pts[j];
    if (((a[1] > py_) !== (b[1] > py_)) && (px_ < (b[0] - a[0]) * (py_ - a[1]) / (b[1] - a[1]) + a[0])) c = !c;
  }
  return c;
}
const MT_LIGHT = [-0.5, -0.62, 0.6];
function mtDomeFill(ctx, pts, cx, cy, rx, ry, pal, amp, seed) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    if (!mtInPoly(pts, x + 0.5, y + 0.5)) continue;
    const u = (x + 0.5 - cx) / rx, v = (y + 0.5 - cy) / ry;
    const rr = u * u + v * v;
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, rr)));
    let d = u * MT_LIGHT[0] + v * MT_LIGHT[1] + z * MT_LIGHT[2];
    d += (mtVnoise(x * 0.33 + seed, y * 0.33 + seed * 1.7) - 0.5) * amp;
    d += (mtHash(Math.floor((x + 2) / 6) + seed * 3.1, Math.floor((y + 3) / 6) * 1.7 + seed) - 0.5) * 0.45;
    const k = Math.round((d * 0.5 + 0.5) * (pal.length - 1));
    mtPx(ctx, x, y, 1, 1, pal[mtClamp(k, 0, pal.length - 1)]);
  }
}
function mtShadow(ctx, cx, cy, rx, ry, a) {
  ctx.fillStyle = 'rgba(6,10,16,' + a + ')';
  ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
}
function mtStonePx(ctx, cx, cy, w, h, tone) {
  const x0 = Math.round(cx - w / 2), y0 = Math.round(cy - h / 2);
  const b = mtClamp(tone, 1, 9);
  mtPx(ctx, x0 + 1, y0, w - 2, h, MT.rock.css[b]);
  mtPx(ctx, x0, y0 + 1, w, h - 2, MT.rock.css[b]);
  mtPx(ctx, x0 + 1, y0, w - 2, 1, MT.rock.css[mtClamp(b + 3, 0, 11)]);
  mtPx(ctx, x0 + 1, y0 + 1, w - 3, 1, MT.rock.css[mtClamp(b + 1, 0, 11)]);
  mtPx(ctx, x0, y0 + 1, 1, h - 2, MT.rock.css[mtClamp(b + 1, 0, 11)]);
  mtPx(ctx, x0 + 1, y0 + h - 1, w - 2, 1, MT.rock.css[mtClamp(b - 2, 0, 11)]);
  mtPx(ctx, x0 + w - 1, y0 + 1, 1, h - 2, MT.rock.css[mtClamp(b - 2, 0, 11)]);
}
function mtStoneRow(ctx, ax0, ax1, ayc, h, tone, seed) {
  let cx = ax0, i = 0;
  while (cx < ax1 - 1) {
    const w = 4 + Math.floor(mtHash(seed + i * 3.1, 2.7) * 3);
    const hh = h + Math.floor(mtHash(seed + i * 1.7, 5.1) * 2) - 1;
    const dy = Math.floor(mtHash(seed + i * 2.3, 7.9) * 3) - 1;
    const tn = tone + Math.floor(mtHash(seed + i * 4.1, 9.3) * 3) - 1;
    const ccx = Math.min(cx + Math.floor(w / 2), ax1 - 2);
    mtStonePx(ctx, ccx, ayc + dy, w, hh, tn);
    cx += w - 1; i++;
  }
}
function mtPost(ctx, ax, ay, h, seed) {
  mtPx(ctx, ax, ay, 1, h, MT.wood.css[5]);
  mtPx(ctx, ax + 1, ay, 1, h, MT.wood.css[4]);
  mtPx(ctx, ax + 2, ay, 1, h, MT.wood.css[1]);
  for (let i = 0; i < Math.max(1, Math.floor(h / 6)); i++) {
    const gy = ay + 2 + Math.floor(mtHash(seed + i * 2.3, 5.1) * (h - 4));
    mtPx(ctx, ax + 1, gy, 1, 2, MT.wood.css[2]);
  }
}

/* --- Suelo de montaña: lajas angulares con luz arriba-izquierda --- */
function mtVoronoi(wx, wy, cell) {
  const ix = Math.floor(wx / cell), iy = Math.floor(wy / cell);
  let f1 = 1e9, f2 = 1e9, id = 0, cx = 0, cy = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const ax = ix + dx, ay = iy + dy;
    const h1 = mtHash(ax * 3.17 + 9.1, ay * 5.31 + 2.7), h2 = mtHash(ax * 7.91 + 1.3, ay * 2.33 + 8.4);
    const qx = (ax + 0.12 + 0.76 * h1) * cell, qy = (ay + 0.12 + 0.76 * h2) * cell;
    const d = Math.sqrt((wx - qx) * (wx - qx) + (wy - qy) * (wy - qy));
    if (d < f1) { f2 = f1; f1 = d; id = ax * 57.3 + ay * 13.7; cx = qx; cy = qy; }
    else if (d < f2) f2 = d;
  }
  return { f1: f1, f2: f2, id: id, dx: wx - cx, dy: wy - cy };
}
const MT_PLATE = 20;
function mtRockPlate(gx, gy) {
  const ix = Math.floor(gx / MT_PLATE), iy = Math.floor(gy / MT_PLATE);
  let f1 = 1e9, f2 = 1e9, id = 0, cx = 0, cy = 0;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    const ax = ix + dx, ay = iy + dy;
    const h1 = mtHash(ax * 3.17 + 9.1, ay * 5.31 + 2.7), h2 = mtHash(ax * 7.91 + 1.3, ay * 2.33 + 8.4);
    const qx = (ax + 0.2 + 0.6 * h1) * MT_PLATE, qy = (ay + 0.2 + 0.6 * h2) * MT_PLATE;
    const d = Math.sqrt((gx - qx) * (gx - qx) + (gy - qy) * (gy - qy));
    if (d < f1) { f2 = f1; f1 = d; id = ax * 57.3 + ay * 13.7; cx = qx; cy = qy; }
    else if (d < f2) f2 = d;
  }
  return { f1: f1, f2: f2, id: id, dx: gx - cx, dy: gy - cy };
}
export function mtnRockColor(gx, gy, tempC) {
  const p = mtRockPlate(gx, gy);
  const edge = p.f2 - p.f1;
  const l = (p.dx * 0.8 + p.dy * 0.6) / 8.5;
  const big = mtFbm(gx * 0.032 + 1.3, gy * 0.032 + 5.5, 2);
  let k = Math.round(4.4 + mtHash(p.id, 3.3) * 1.6 + (big - 0.5) * 2.8);
  if (l < -0.45) k++; else if (l > 0.5) k--;
  const n = mtVnoise(gx * 0.28 + 5.1, gy * 0.28 + 2.7);
  if (n > 0.76) k++; else if (n < 0.25) k--;
  const crk = mtHash(gx * 0.9 + 3.7, gy * 0.9 + 1.3);
  if (edge < 0.75 && crk > 0.3) {
    if (crk > 0.965) return MT.moss.rgb[1];
    return MT.rock.rgb[2];
  }
  k = mtClamp(k, 1, 11);
  let col = MT.rock.rgb[k];
  if (tempC !== undefined && tempC <= -2) {
    const sn = mtFbm(gx * 0.15 + 4.3, gy * 0.15 + 8.1, 2);
    const th = 0.69 + (mtVnoise(gx * 0.5 + 2.2, gy * 0.5 + 6.6) - 0.5) * 0.1;
    if (sn > th) {
      const sk = mtClamp(1 + Math.round((sn - th) * 10 + (n - 0.5) * 0.6), 1, 2);
      col = MT.snow.rgb[sk];
    }
  }
  return col;
}
export function mtnTundraColor(gx, gy) {
  const v = mtFbm(gx * 0.045 + 11.3, gy * 0.045 + 3.7, 3);
  let k = 2 + Math.round(mtClamp((v - 0.25) / 0.5, 0, 1) * 4);
  const n = mtVnoise(gx * 0.42 + 1.7, gy * 0.42 + 9.1);
  if (n > 0.7) k++; else if (n < 0.3) k--;
  const h = mtHash(Math.floor(gx / 3) * 1.7 + 2.3, Math.floor(gy / 2) * 2.3 + 5.1);
  if (h > 0.95) k -= 2; else if (h < 0.04) k++;
  return MT.tundra.rgb[mtClamp(k, 0, 6)];
}
export function mtnRockDetail(ctx, x0, y0, tx, ty, tempC) {
  const r = mtHash(tx * 3.7 + 1.1, ty * 5.3 + 2.9);
  if (r > 0.58) {
    const sx = x0 + 4 + Math.floor(mtHash(tx * 1.7 + 2, ty * 8.3) * 22), sy = y0 + 6 + Math.floor(mtHash(tx * 7.1, ty * 2.9 + 4) * 20);
    mtPx(ctx, sx + 1, sy + 2, 4, 1, 'rgba(8,12,18,.45)');
    mtPx(ctx, sx, sy, 3, 2, MT.rock.css[6]); mtPx(ctx, sx, sy, 2, 1, MT.rock.css[9]); mtPx(ctx, sx + 2, sy + 1, 1, 1, MT.rock.css[3]);
  }
  if (r < 0.26 && (tempC === undefined || tempC > 2)) {
    const sx = x0 + 6 + Math.floor(mtHash(tx * 4.1 + 3, ty * 2.7) * 18), sy = y0 + 10 + Math.floor(mtHash(tx * 6.3, ty * 1.9 + 2) * 16);
    mtPx(ctx, sx + 1, sy + 2, 5, 1, 'rgba(8,12,10,.32)');
    mtPx(ctx, sx, sy, 4, 1, MT.moss.css[1]); mtPx(ctx, sx + 1, sy, 2, 1, MT.moss.css[2]); mtPx(ctx, sx + 2, sy - 1, 1, 1, MT.moss.css[3]);
  }
}
export function mtnTundraDetail(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = mtHash(tx * 5.3 + i * 2.7, ty * 3.9 + i * 4.3), ry = mtHash(tx * 1.9 + i * 6.7, ty * 8.1 + i * 1.3);
    if (rx < 0.62) {
      const sx = x0 + 4 + Math.floor(rx * 22), sy = y0 + 8 + Math.floor(ry * 18);
      mtPx(ctx, sx + 1, sy + 3, 4, 1, 'rgba(8,12,10,.35)');
      mtPx(ctx, sx, sy + 1, 1, 3, '#6e7359'); mtPx(ctx, sx + 1, sy, 1, 4, '#8f9476'); mtPx(ctx, sx + 2, sy + 1, 1, 3, '#5f644c'); mtPx(ctx, sx + 3, sy + 2, 1, 2, '#7e8366');
    }
  }
  const h = mtHash(tx * 7.7, ty * 2.1);
  if (h > 0.8) {
    const sx = x0 + 6 + Math.floor(mtHash(tx * 3.1, ty * 5.7) * 16), sy = y0 + 10 + Math.floor(mtHash(tx * 4.9, ty * 1.3) * 12);
    mtPx(ctx, sx + 1, sy + 2, 4, 1, 'rgba(8,12,10,.4)'); mtPx(ctx, sx, sy, 3, 2, '#6b7280'); mtPx(ctx, sx, sy, 2, 1, '#98a2b3'); mtPx(ctx, sx + 2, sy + 1, 1, 1, '#3d4552');
  }
}

/* --- Caras de roca: barrancos y escalones de elevación --- */
function mtFace(c, top, yBot, tempC, gx0) {
  const snow = tempC <= 2;
  for (let lx = 0; lx < 32; lx++) {
    const gx = gx0 + lx, t = top[lx];
    const snv = mtFbm(gx * 0.085 + 3.1, 1.7, 2);
    const snowD = snow ? Math.round(1 + Math.max(0, snv - 0.3) * 12) : 0;
    for (let yy = t; yy < yBot; yy++) {
      const d = yy - t;
      let col;
      if (snow && d < snowD) {
        const k = mtClamp(Math.round(4 - d * 0.85 + (mtVnoise(gx * 0.45 + 1.3, yy * 0.6 + 4.1) - 0.5) * 1.4), 0, 4);
        col = MT.snow.css[k];
      } else {
        const u = gx + (yy - t) * 0.62 + (mtVnoise(gx * 0.08 + 3.3, yy * 0.08 + 8.1) - 0.5) * 8;
        const v = yy + (mtVnoise(gx * 0.08 + 7.7, yy * 0.08 + 2.9) - 0.5) * 8;
        const f = mtVoronoi(u, v, 16);
        const edge = f.f2 - f.f1;
        let k = 3 + Math.floor(mtHash(f.id, 4.1) * 3);
        const tilt = mtHash(f.id, 9.3);
        if (tilt > 0.68) k++; else if (tilt < 0.3) k--;
        if (d < 4) k++; else if (d > 15) k--;
        if (edge < 0.8) {
          if (mtHash(gx * 0.9 + 1.7, yy * 0.9 + 3.1) > 0.6) k -= 4;
        } else if (edge < 1.7) {
          if ((f.dx * 0.7 + f.dy * 0.5) < 0) k += 1;
        }
        if (snow && d <= snowD + 1) k -= 1;
        if (mtHash(gx * 1.7 + 2.3, yy * 1.7 + 5.1) > 0.93) k++;
        col = MT.rock.css[mtClamp(k, 0, 12)];
      }
      mtPx(c, lx, yy, 1, 1, col);
    }
  }
}
function mtDrawCliff(c, tempC, tx) {
  const top = [];
  for (let lx = 0; lx < 32; lx++) {
    const gx = tx * 32 + lx;
    const big = mtFbm(gx * 0.065 + 13.7, 4.2, 2);
    const mid = mtVnoise(gx * 0.29 + 5.1, 8.8);
    top[lx] = Math.round(2 + (big - 0.5) * 7.6 + (mid - 0.5) * 3.6);
  }
  mtFace(c, top, 32, tempC, tx * 32);
  mtPx(c, 0, 32, 32, 2, 'rgba(6,10,16,.45)');
  mtPx(c, 0, 34, 32, 2, 'rgba(6,10,16,.2)');
}
function mtDrawRelief(c, tempC, tx, levels) {
  const H = mtClamp(9 + 3 * levels, 10, 17);
  const top = [];
  for (let lx = 0; lx < 32; lx++) {
    const gx = tx * 32 + lx;
    top[lx] = Math.round(32 - H + (mtVnoise(gx * 0.23 + 2.1, 7.7) - 0.5) * 2.6);
  }
  mtFace(c, top, 32, tempC, tx * 32);
  mtPx(c, 0, 32, 32, 2, 'rgba(6,10,16,.4)');
  mtPx(c, 0, 34, 32, 2, 'rgba(6,10,16,.18)');
}
function mtDrawEdge(c, kind, tx, ty) {
  for (let i = 0; i < 32; i++) {
    if (kind === 'east') {
      const gy = ty * 32 + i;
      const w = 2 + Math.round(mtVnoise(gy * 0.33 + 2.1, tx * 3.7) * 2.4);
      mtPx(c, 32 - w, i, w, 1, 'rgba(8,12,18,.34)');
      mtPx(c, 31, i, 1, 1, 'rgba(8,12,18,.62)');
    } else if (kind === 'west') {
      const gy = ty * 32 + i;
      const w = 1 + Math.round(mtVnoise(gy * 0.4 + 7.7, tx * 2.3) * 2);
      mtPx(c, 0, i, w, 1, 'rgba(196,209,220,.22)');
      if (mtVnoise(gy * 0.55 + 1.3, tx * 5.1) > 0.28) mtPx(c, 0, i, 1, 1, 'rgba(214,226,236,.5)');
    } else {
      const gx = tx * 32 + i;
      const w = 1 + Math.round(mtVnoise(gx * 0.4 + 3.3, ty * 2.9) * 2);
      mtPx(c, i, 0, w, 1, 'rgba(6,10,16,.3)');
      if (mtVnoise(gx * 0.55 + 8.1, ty * 4.3) > 0.5) mtPx(c, i, 0, 1, 1, 'rgba(6,10,16,.42)');
    }
  }
}

/* --- Caché de sprites de montaña (32×32 lógicos, o 32×36 con sombra) --- */
const mtSpriteCache = new Map();
function mtSprite(key, drawFn, h) {
  const hit = mtSpriteCache.get(key);
  if (hit) return hit;
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = h || 32;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  drawFn(c);
  mtSpriteCache.set(key, cv);
  if (mtSpriteCache.size > 600) mtSpriteCache.delete(mtSpriteCache.keys().next().value);
  return cv;
}

export function drawMountainReliefFace(ctx, x, y, s, tempC, tx, levels) {
  const lv = mtClamp(levels | 0, 1, 3);
  const cold = tempC <= 2 ? 1 : 0;
  const cv = mtSprite('relief:' + tx + ':' + cold + ':' + lv, function (c) { mtDrawRelief(c, tempC, tx, lv); }, 36);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, Math.round(s * 36 / 32));
}
export function drawMountainEdge(ctx, x, y, s, kind, tx, ty) {
  const cv = mtSprite('edge:' + kind + ':' + tx + ':' + ty, function (c) { mtDrawEdge(c, kind, tx, ty); }, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
}

/* --- Barranco: pared de roca partida, con nieve despareja si hace frío --- */
export function drawCliffWall(ctx, x, y, s, tempC = 10, tx = 0) {
  const cold = tempC <= 2 ? 1 : 0;
  const cv = mtSprite('cliff:' + tx + ':' + cold, function (c) { mtDrawCliff(c, tempC, tx); }, 36);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, Math.round(s * 36 / 32));
}

/* --- Macizo rocoso de pueblo (tiles '%' de Forja Alta): pared de montaña natural ---
   Se dibuja como masa continua: la roca usa coordenadas globales (tx/ty) para que las
   lajas y grietas sigan de un tile al otro. El macizo lleva contorno oscuro y facetas
   iluminadas como los peñascos del juego; solo los bordes exteriores tienen cresta,
   sombra y nieve rala si hace frío. Cada tile lleva 12 px lógicos de alero superior. */
function mtDrawTownMass(c, tx, ty, mask, cold) {
  const gx0 = tx * 32, gy0 = ty * 32 - 12;
  // Silueta dentada del borde norte: cada columna empieza a distinta altura dentro del alero
  const topStart = new Array(32);
  for (let lx = 0; lx < 32; lx++) {
    if (mask & 1) { topStart[lx] = 0; continue; }
    const gx = gx0 + lx;
    const n1 = mtVnoise(gx * 0.17 + 2.3, 11.7), n2 = mtVnoise(gx * 0.55 + 7.1, 3.9);
    const jag = 4 + Math.round(n1 * 5.2 + n2 * 2.4);
    topStart[lx] = mtClamp(12 - jag, 0, 8);
  }
  for (let iy = 0; iy < 44; iy++) {
    for (let lx = 0; lx < 32; lx++) {
      if (iy < topStart[lx]) continue;
      const gx = gx0 + lx, gy = gy0 + iy;
      const u = gx + gy * 0.62 + (mtVnoise(gx * 0.08 + 3.3, gy * 0.08 + 8.1) - 0.5) * 8;
      const v = gy + (mtVnoise(gx * 0.08 + 7.7, gy * 0.08 + 2.9) - 0.5) * 8;
      const f = mtVoronoi(u, v, 15);
      const edge = f.f2 - f.f1;
      const l = (f.dx * 0.7 + f.dy * 0.5) / 8;
      let k = 5 + Math.floor(mtHash(f.id, 4.1) * 2);
      const tilt = mtHash(f.id, 9.3);
      if (tilt > 0.66) k++; else if (tilt < 0.3) k--;
      if (l < -0.3) k++; else if (l > 0.35) k--;
      if (edge < 0.9) {
        if (mtHash(gx * 0.9 + 1.7, gy * 0.9 + 3.1) > 0.45) k = 1 + (mtHash(gx * 1.3 + 2.9, gy * 1.3 + 6.1) > 0.6 ? 1 : 0);
      } else if (edge < 2.2) {
        k += l < 0 ? 2 : -1;
      }
      if (mtHash(gx * 1.7 + 2.3, gy * 1.7 + 5.1) > 0.93) k++;
      let col = MT.rock.css[mtClamp(k, 1, 11)];
      if (edge < 0.9 && mtHash(gx * 1.3 + 5.1, gy * 1.3 + 2.9) > 0.9) {
        col = MT.moss.css[1 + (mtHash(f.id, 7.7) > 0.5 ? 1 : 0)];
      }
      c.fillStyle = col;
      c.fillRect(lx, iy, 1, 1);
    }
  }
  // Cresta superior: contorno oscuro y filo de roca iluminado (solo borde norte del macizo)
  if (!(mask & 1)) {
    for (let lx = 0; lx < 32; lx++) {
      const gx = gx0 + lx, ts = topStart[lx];
      const ridge = 2 + Math.round(mtVnoise(gx * 0.31 + 5.7, 2.9) * 2.4);
      c.fillStyle = MT.rock.css[0];
      c.fillRect(lx, ts, 1, 1);
      for (let yy = ts + 1; yy < Math.min(ts + ridge, 44); yy++) {
        const t = (yy - ts - 1) / Math.max(1, ridge - 2);
        const kk = t < 0.4 ? 9 : (t < 0.8 ? 8 : 7);
        c.fillStyle = MT.rock.css[kk + (mtHash(gx * 0.7, yy * 1.3) > 0.72 ? 1 : 0)];
        c.fillRect(lx, yy, 1, 1);
      }
      if (cold) {
        const sn = mtFbm(gx * 0.15 + 4.3, 8.1, 2);
        if (sn > 0.55) {
          const lim = Math.max(1, Math.min(1 + Math.round((sn - 0.55) * 12), ridge - 1));
          for (let yy = ts + 1; yy <= Math.min(ts + lim, 43); yy++) {
            c.fillStyle = MT.snow.css[mtClamp(2 + (mtHash(gx * 1.1, yy * 1.7) > 0.6 ? 1 : 0), 0, 4)];
            c.fillRect(lx, yy, 1, 1);
          }
        }
      }
      const yb = Math.min(ts + ridge, 43);
      c.fillStyle = MT.rock.css[1];
      c.fillRect(lx, yb, 1, 1);
      if (yb + 1 < 44 && mtHash(gx * 1.9 + 3.3, 5.1) > 0.55) { c.fillStyle = MT.rock.css[2]; c.fillRect(lx, yb + 1, 1, 1); }
    }
  }
  // Borde oeste: contorno oscuro y filo iluminado
  if (!(mask & 8)) {
    for (let iy = topStart[0]; iy < 44; iy++) {
      const gy = gy0 + iy;
      const w = 1 + Math.round(mtVnoise(gy * 0.27 + 5.1, 3.3) * 1.7);
      c.fillStyle = MT.rock.css[0];
      c.fillRect(0, iy, 1, 1);
      for (let xx = 1; xx <= w; xx++) {
        c.fillStyle = MT.rock.css[8 + (mtHash(gy * 0.8, xx * 1.7) > 0.68 ? 1 : 0)];
        c.fillRect(xx, iy, 1, 1);
      }
    }
  }
  // Borde este: contorno oscuro y sombra interior
  if (!(mask & 4)) {
    for (let iy = topStart[31]; iy < 44; iy++) {
      const gy = gy0 + iy;
      const w = 2 + Math.round(mtVnoise(gy * 0.31 + 2.1, 7.7) * 2.6);
      c.fillStyle = MT.rock.css[0];
      c.fillRect(31, iy, 1, 1);
      for (let i = 1; i <= w; i++) {
        c.fillStyle = 'rgba(6,10,16,' + (i === 1 ? 0.42 : (i === 2 ? 0.26 : 0.14)) + ')';
        c.fillRect(31 - i, iy, 1, 1);
      }
    }
  }
  // Base sur: contorno oscuro y sombra de apoyo
  if (!(mask & 2)) {
    for (let lx = 0; lx < 32; lx++) {
      const gx = gx0 + lx;
      const w = 3 + Math.round(mtVnoise(gx * 0.23 + 1.3, 4.9) * 2.4);
      c.fillStyle = MT.rock.css[0];
      c.fillRect(lx, 43, 1, 1);
      for (let i = 1; i <= w; i++) {
        c.fillStyle = 'rgba(6,10,16,' + (i < 3 ? 0.34 : 0.18) + ')';
        c.fillRect(lx, 43 - i, 1, 1);
      }
    }
  }
}
export function drawMountainWallBlock(ctx, x, y, s, tx = 0, ty = 0, nb = null, tempC = 10) {
  const cold = tempC <= 2 ? 1 : 0;
  const m = nb === null || nb === undefined ? 15 : (nb[0] ? 1 : 0) | (nb[1] ? 2 : 0) | (nb[2] ? 4 : 0) | (nb[3] ? 8 : 0);
  const cv = mtSprite('townmass:' + tx + ':' + ty + ':' + m + ':' + cold, function (c) { mtDrawTownMass(c, tx, ty, m, cold); }, 44);
  const prev = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(cv, Math.round(x), Math.round(y - s * 0.375), s + 1, Math.round(s * 44 / 32) + 1);
  ctx.imageSmoothingEnabled = prev;
}

/* --- Veta de hierro: peñasco oscuro con óxido y brillo; agotada, roca apagada --- */
function mtDrawIronVein(c, depleted) {
  mtShadow(c, 16, 29.5, 13.5, 3.4, 0.42);
  const sil = [[2, 30], [3, 23], [6, 19], [7, 13], [10, 9], [12, 4], [15, 7], [17, 3], [20, 6], [23, 9], [24, 14], [27, 17], [29, 23], [30, 30]];
  if (depleted) {
    // Veta agotada: misma roca, sin mineral ni brillos; queda la piedra partida.
    mtFillPoly(c, mtGrowPoly(sil, 16, 30, 1.05, 1.04), MT.rock.css[0]);
    mtDomeFill(c, sil, 15, 19, 15, 17, MT.rock.css.slice(1, 9), 0.3, 2.7);
    mtLine(c, 3, 23, 6, 19, MT.rock.css[6]); mtLine(c, 6, 19, 7, 13, MT.rock.css[7]); mtLine(c, 7, 13, 10, 9, MT.rock.css[6]);
    mtLine(c, 10, 9, 12, 5, MT.rock.css[7]); mtLine(c, 12, 5, 15, 8, MT.rock.css[6]);
    mtLine(c, 17, 4, 20, 7, MT.rock.css[7]); mtLine(c, 20, 7, 23, 10, MT.rock.css[5]);
    mtLine(c, 15, 8, 14, 13, MT.rock.css[1]); mtLine(c, 17, 4, 16, 9, MT.rock.css[1]);
    mtLine(c, 20, 7, 21, 14, MT.rock.css[2]); mtLine(c, 23, 10, 24, 15, MT.rock.css[1]);
    // grietas y una mancha de óxido apagada, sin chispas
    mtPath(c, [[12, 11], [14, 15], [13, 19], [16, 22], [15, 27]], MT.rock.css[2]);
    mtPath(c, [[20, 13], [19, 17], [21, 21]], MT.rock.css[2]);
    mtPx(c, 13, 16, 2, 1, MT.ore.css[1]); mtPx(c, 15, 23, 2, 1, MT.ore.css[1]); mtPx(c, 10, 21, 1, 1, MT.ore.css[1]);
    mtPx(c, 5, 28, 4, 2, MT.rock.css[4]); mtPx(c, 24, 27, 4, 2, MT.rock.css[3]);
    return;
  }
  mtFillPoly(c, mtGrowPoly(sil, 16, 30, 1.05, 1.04), MT.iron.css[0]);
  mtDomeFill(c, sil, 15, 19, 15, 17, MT.iron.css, 0.34, 2.7);
  // aristas de luz en las puntas
  mtLine(c, 3, 23, 6, 19, MT.iron.css[6]); mtLine(c, 6, 19, 7, 13, MT.iron.css[7]); mtLine(c, 7, 13, 10, 9, MT.iron.css[6]);
  mtLine(c, 10, 9, 12, 5, MT.iron.css[7]); mtLine(c, 12, 5, 15, 8, MT.iron.css[6]);
  mtLine(c, 17, 4, 20, 7, MT.iron.css[7]); mtLine(c, 20, 7, 23, 10, MT.iron.css[5]);
  // sombra de las caras derechas
  mtLine(c, 15, 8, 14, 13, MT.iron.css[1]); mtLine(c, 17, 4, 16, 9, MT.iron.css[1]);
  mtLine(c, 20, 7, 21, 14, MT.iron.css[2]); mtLine(c, 23, 10, 24, 15, MT.iron.css[1]);
  // vetas de óxido
  mtPath(c, [[5, 25], [7, 21], [8, 17], [11, 15], [13, 11], [15, 9]], MT.ore.css[2]);
  mtPx(c, 8, 17, 1, 1, MT.ore.css[4]); mtPx(c, 9, 16, 1, 1, MT.ore.css[4]); mtPx(c, 12, 13, 1, 1, MT.ore.css[5]);
  mtPath(c, [[12, 26], [15, 22], [18, 20], [21, 17], [23, 13]], MT.ore.css[3]);
  mtPx(c, 16, 21, 1, 1, MT.ore.css[5]); mtPx(c, 20, 18, 1, 1, MT.ore.css[6]); mtPx(c, 22, 15, 1, 1, MT.ore.css[5]);
  mtPath(c, [[19, 27], [23, 25], [25, 21], [26, 18]], MT.ore.css[2]);
  mtPx(c, 24, 24, 1, 1, MT.ore.css[4]); mtPx(c, 25, 22, 1, 1, MT.ore.css[4]);
  mtPath(c, [[9, 11], [11, 8]], MT.ore.css[3]); mtPx(c, 10, 10, 1, 1, MT.ore.css[5]);
  // brillos metálicos y chispa celeste
  mtPx(c, 13, 11, 1, 1, MT.ore.css[7]); mtPx(c, 14, 12, 1, 1, MT.ore.css[6]); mtPx(c, 15, 9, 1, 1, MT.ore.css[6]);
  mtPx(c, 21, 17, 1, 1, MT.ore.css[7]); mtPx(c, 16, 22, 1, 1, MT.ore.css[6]); mtPx(c, 9, 16, 1, 1, MT.ore.css[6]);
  mtPx(c, 17, 13, 1, 1, MT.ice.css[1]); mtPx(c, 18, 13, 1, 1, MT.ice.css[3]); mtPx(c, 24, 22, 1, 1, MT.ice.css[2]);
  // pepitas al pie
  mtPx(c, 5, 28, 4, 2, MT.ore.css[2]); mtPx(c, 5, 28, 3, 1, MT.ore.css[4]); mtPx(c, 6, 28, 1, 1, MT.ore.css[6]);
  mtPx(c, 24, 27, 4, 2, MT.ore.css[1]); mtPx(c, 24, 27, 3, 1, MT.ore.css[3]); mtPx(c, 25, 27, 1, 1, MT.ore.css[5]);
  mtPx(c, 15, 29, 3, 1, MT.ore.css[2]); mtPx(c, 15, 29, 1, 1, MT.ore.css[5]);
}
export function drawIronVein(ctx, x, y, s, depleted = false) {
  const cv = mtSprite(depleted ? 'iron_vein_off' : 'iron_vein', function (c) { mtDrawIronVein(c, Boolean(depleted)); }, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
}

/* --- Mina enana: peñasco de mineral oscuro con la boca derrumbada --- */
function mtDrawHighMine(c) {
  mtShadow(c, 16, 30, 15, 3.4, 0.46);
  // peñasco de mineral oscuro, más alto que un peñasco común
  const sil = [[1, 30], [2, 24], [4, 18], [7, 12], [10, 6], [14, 3], [18, 4], [21, 2], [24, 8], [27, 12], [29, 18], [31, 24], [31, 30]];
  mtFillPoly(c, mtGrowPoly(sil, 16, 30, 1.05, 1.04), MT.iron.css[0]);
  mtDomeFill(c, sil, 15, 19, 16, 18, MT.iron.css, 0.3, 5.3);
  // aristas iluminadas y caras en sombra
  mtLine(c, 2, 24, 4, 18, MT.iron.css[6]); mtLine(c, 4, 18, 7, 12, MT.iron.css[7]); mtLine(c, 7, 12, 10, 7, MT.iron.css[7]);
  mtLine(c, 10, 7, 14, 4, MT.iron.css[6]); mtLine(c, 14, 4, 18, 5, MT.iron.css[5]);
  mtLine(c, 21, 3, 24, 9, MT.iron.css[7]); mtLine(c, 24, 9, 27, 13, MT.iron.css[6]);
  mtLine(c, 18, 5, 17, 10, MT.iron.css[1]); mtLine(c, 21, 3, 20, 9, MT.iron.css[1]);
  mtLine(c, 27, 13, 29, 19, MT.iron.css[1]); mtLine(c, 29, 19, 30, 26, MT.iron.css[1]);
  // vetas de mineral
  mtPath(c, [[3, 22], [6, 19], [8, 17]], MT.ore.css[2]); mtPx(c, 5, 20, 1, 1, MT.ore.css[4]); mtPx(c, 7, 18, 1, 1, MT.ore.css[4]);
  mtPath(c, [[9, 11], [12, 8]], MT.ore.css[3]); mtPx(c, 10, 10, 1, 1, MT.ore.css[5]);
  mtPath(c, [[24, 13], [26, 17], [28, 21]], MT.ore.css[2]); mtPx(c, 25, 15, 1, 1, MT.ore.css[4]); mtPx(c, 27, 19, 1, 1, MT.ore.css[4]);
  // chispas
  mtPx(c, 17, 12, 1, 1, MT.ice.css[2]); mtPx(c, 18, 12, 1, 1, MT.ice.css[3]); mtPx(c, 27, 23, 1, 1, MT.ice.css[1]);
  // nieve en la cumbre
  mtPx(c, 12, 6, 5, 1, MT.snow.css[2]); mtPx(c, 13, 5, 3, 1, MT.snow.css[3]); mtPx(c, 21, 3, 3, 1, MT.snow.css[2]);
  // boca rehundida: el hueco existe, pero está tapado por escombros
  mtFillPoly(c, [[10, 30], [10, 22], [11, 19], [13, 17], [16, 15], [19, 17], [21, 19], [22, 22], [22, 30]], '#060a10');
  mtStoneRow(c, 13, 19, 18.5, 3, 5, 3.1);
  mtStoneRow(c, 11, 21, 21.5, 4, 5, 7.3);
  mtStoneRow(c, 10, 22, 24.5, 4, 6, 11.7);
  mtStoneRow(c, 10, 22, 27.5, 4, 5, 15.1);
  mtStoneRow(c, 9, 23, 30, 3, 6, 19.3);
  mtPx(c, 13, 20, 3, 1, 'rgba(6,10,16,.6)'); mtPx(c, 17, 23, 3, 1, 'rgba(6,10,16,.6)');
  mtPx(c, 12, 26, 3, 1, 'rgba(6,10,16,.55)'); mtPx(c, 18, 29, 3, 1, 'rgba(6,10,16,.55)');
  // marco de madera partido: postes a los costados y tirante quebrado al medio
  mtPost(c, 7, 16, 14, 1.1);
  mtPost(c, 22, 17, 13, 3.7);
  mtFillPoly(c, [[4, 14], [14, 12], [14, 16], [5, 18]], MT.wood.css[4]);
  mtLine(c, 4, 14, 14, 12, MT.wood.css[6]); mtLine(c, 5, 18, 14, 16, MT.wood.css[1]);
  mtFillPoly(c, [[18, 12], [28, 15], [27, 19], [18, 16]], MT.wood.css[3]);
  mtLine(c, 18, 12, 28, 15, MT.wood.css[5]); mtLine(c, 18, 16, 27, 19, MT.wood.css[1]);
  // puntas astilladas del tirante
  mtPx(c, 14, 13, 1, 3, MT.wood.css[6]); mtPx(c, 15, 15, 1, 1, MT.wood.css[5]); mtPx(c, 16, 16, 1, 1, MT.wood.css[2]);
  mtPx(c, 18, 13, 1, 3, MT.wood.css[2]); mtPx(c, 17, 14, 1, 1, MT.wood.css[1]);
  // escombros que desbordan el marco
  mtStoneRow(c, 3, 8, 30, 3, 5, 23.1);
  mtStoneRow(c, 24, 30, 30, 3, 5, 27.3);
  mtStoneRow(c, 12, 22, 32, 3, 5, 29.7);
  // tabla caída al pie
  mtFillPoly(c, [[14, 31], [25, 27], [26, 28.5], [15, 32.5]], MT.wood.css[3]);
  mtLine(c, 14, 31, 25, 27, MT.wood.css[5]); mtLine(c, 15, 32, 26, 28, MT.wood.css[1]);
  // musgo al pie
  mtPx(c, 3, 28, 3, 1, MT.moss.css[2]); mtPx(c, 28, 27, 3, 1, MT.moss.css[2]);
}
export function drawHighMine(ctx, x, y, s) {
  const cv = mtSprite('high_mine', mtDrawHighMine, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
}

/* --- Mina vieja: boca cegada con piedra seca y dintel vencido --- */
function mtDrawMineShaft(c) {
  mtShadow(c, 16, 29.5, 13, 3.2, 0.42);
  const sil = [[3, 30], [3, 23], [6, 16], [10, 11], [16, 9], [22, 11], [26, 16], [28, 23], [29, 30]];
  mtFillPoly(c, mtGrowPoly(sil, 16, 30, 1.05, 1.04), MT.rock.css[0]);
  mtDomeFill(c, sil, 16, 22, 14, 15, MT.rock.css.slice(1, 8), 0.28, 8.1);
  mtLine(c, 3, 23, 6, 16, MT.rock.css[9]); mtLine(c, 6, 16, 10, 12, MT.rock.css[10]); mtLine(c, 10, 12, 16, 10, MT.rock.css[8]);
  mtLine(c, 22, 12, 26, 16, MT.rock.css[5]); mtLine(c, 26, 16, 28, 23, MT.rock.css[2]);
  // muro de piedra seca que tapa la boca (sin hueco negro)
  mtFillPoly(c, [[9, 31], [9, 23], [10, 20], [12, 18], [16, 17], [20, 18], [22, 20], [23, 23], [23, 31]], '#0a1017');
  mtStoneRow(c, 13, 19, 19.5, 3, 6, 21.7);
  mtStoneRow(c, 11, 21, 22.5, 4, 6, 25.1);
  mtStoneRow(c, 10, 22, 25.5, 4, 7, 29.3);
  mtStoneRow(c, 10, 22, 28.5, 4, 6, 33.7);
  mtStoneRow(c, 9, 23, 31, 3, 7, 37.1);
  mtPx(c, 12, 21, 2, 1, 'rgba(6,10,16,.55)'); mtPx(c, 17, 24, 3, 1, 'rgba(6,10,16,.55)');
  mtPx(c, 11, 27, 2, 1, 'rgba(6,10,16,.5)'); mtPx(c, 18, 30, 3, 1, 'rgba(6,10,16,.5)');
  // dintel viejo y vencido, partido en dos
  mtFillPoly(c, [[6, 15], [15, 13], [15, 16], [7, 18]], MT.oldwood.css[3]);
  mtLine(c, 6, 15, 15, 13, MT.oldwood.css[5]); mtLine(c, 7, 18, 15, 16, MT.oldwood.css[1]);
  mtFillPoly(c, [[17, 14], [27, 17], [26, 20], [17, 17]], MT.oldwood.css[2]);
  mtLine(c, 17, 14, 27, 17, MT.oldwood.css[4]); mtLine(c, 17, 17, 26, 20, MT.oldwood.css[0]);
  mtPx(c, 15, 14, 2, 2, MT.oldwood.css[4]); mtPx(c, 17, 15, 1, 1, MT.oldwood.css[1]);
  // musgo en las juntas y en la cima
  mtPx(c, 11, 11, 6, 1, MT.moss.css[2]); mtPx(c, 12, 10, 4, 1, MT.moss.css[3]);
  mtPx(c, 10, 21, 1, 1, MT.moss.css[2]); mtPx(c, 21, 24, 1, 1, MT.moss.css[2]); mtPx(c, 9, 27, 1, 1, MT.moss.css[1]);
  mtPx(c, 15, 18, 1, 1, MT.moss.css[3]); mtPx(c, 22, 20, 1, 1, MT.moss.css[2]);
  // pasto al pie
  mtPx(c, 4, 28, 3, 1, MT.moss.css[2]); mtPx(c, 5, 27, 2, 1, MT.moss.css[3]);
  mtPx(c, 25, 28, 3, 1, MT.moss.css[2]); mtPx(c, 26, 27, 2, 1, MT.moss.css[3]);
}
export function drawMineShaft(ctx, x, y, s) {
  const cv = mtSprite('mine_shaft', mtDrawMineShaft, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
}

/* --- Roca de cantera: bloque cortado --- */
function mtDrawQuarryRock(c) {
  mtShadow(c, 16, 28.5, 12.5, 3.2, 0.36);
  mtFillPoly(c, [[3, 28], [4, 15], [8, 10], [24, 10], [29, 15], [29, 26], [24, 30], [7, 30]], MT.rock.css[0]);
  const top = [[5, 15], [9, 11], [23, 11], [27, 15], [22, 18], [9, 18]];
  const front = [[5, 15], [9, 18], [22, 18], [22, 29], [8, 29], [4, 27]];
  const side = [[22, 18], [27, 15], [28, 25], [23, 29], [22, 29]];
  mtFillPoly(c, front, MT.rock.css[4]);
  mtFillPoly(c, side, MT.rock.css[2]);
  mtFillPoly(c, top, MT.rock.css[8]);
  // canto iluminado
  mtLine(c, 9, 11, 23, 11, MT.rock.css[11]); mtLine(c, 5, 15, 9, 11, MT.rock.css[10]);
  mtLine(c, 23, 11, 27, 15, MT.rock.css[9]);
  mtLine(c, 9, 18, 22, 18, MT.rock.css[2]);
  mtLine(c, 22, 18, 27, 15, MT.rock.css[7]);
  // vetas claras de cantera
  mtPath(c, [[7, 22], [13, 21], [19, 23], [26, 21]], MT.rock.css[7]);
  mtPath(c, [[8, 21], [13, 20], [19, 22]], MT.rock.css[9]);
  mtPath(c, [[10, 26], [17, 26], [21, 25]], MT.rock.css[7]);
  mtPath(c, [[24, 19], [26, 23]], MT.rock.css[4]);
  // marcas de cincel
  mtPx(c, 11, 19, 1, 4, MT.rock.css[3]); mtPx(c, 14, 19, 1, 3, MT.rock.css[3]); mtPx(c, 18, 19, 1, 5, MT.rock.css[4]);
  mtPx(c, 20, 19, 1, 2, MT.rock.css[2]); mtPx(c, 7, 23, 1, 3, MT.rock.css[2]);
  // esquina rota
  mtPx(c, 26, 25, 2, 2, MT.rock.css[4]); mtPx(c, 27, 27, 1, 1, MT.rock.css[3]);
  // musgo en la base
  mtPx(c, 6, 29, 3, 1, MT.moss.css[2]); mtPx(c, 19, 29, 3, 1, MT.moss.css[2]);
}
export function drawQuarryRock(ctx, x, y, s) {
  const cv = mtSprite('quarry_rock', mtDrawQuarryRock, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
}

/* --- Peñasco común --- */
function mtDrawBoulder(c) {
  mtShadow(c, 16, 28, 11.5, 3, 0.36);
  const sil = [[4, 29], [5, 20], [8, 14], [13, 10], [19, 11], [24, 15], [27, 21], [28, 29]];
  mtFillPoly(c, mtGrowPoly(sil, 16, 29, 1.06, 1.05), MT.rock.css[0]);
  mtDomeFill(c, sil, 15, 22, 13, 13, MT.rock.css.slice(1, 8), 0.26, 4.9);
  mtLine(c, 5, 20, 8, 15, MT.rock.css[8]); mtLine(c, 8, 15, 13, 11, MT.rock.css[9]); mtLine(c, 13, 11, 19, 12, MT.rock.css[8]);
  mtLine(c, 24, 16, 27, 21, MT.rock.css[3]);
  // musgo
  mtPx(c, 10, 12, 6, 1, MT.moss.css[2]); mtPx(c, 11, 11, 4, 1, MT.moss.css[3]); mtPx(c, 9, 13, 5, 1, MT.moss.css[1]);
  // grieta
  mtLine(c, 16, 16, 15, 20, MT.rock.css[2]); mtLine(c, 15, 20, 17, 23, MT.rock.css[1]);
}
export function drawMountainBoulderSprite(ctx, x, y, s) {
  const cv = mtSprite('boulder', mtDrawBoulder, 32);
  ctx.drawImage(cv, Math.round(x), Math.round(y), s, s);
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
