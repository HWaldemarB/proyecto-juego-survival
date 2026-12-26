/* =====================================================================
   Lórien camuflada en el bosque · variante "acceso abierto"
   Capa puramente visual para el pueblo élfico: suelo de bosque, sendero
   de tierra que entra por el sur (hueco cols 9-10 entre la Arquería y la
   Posada), callejón central, árboles decorativos que crecen de chicos y
   ralos lejos a grandes y tupidos pegados a las casas, y corredores de
   acceso más bajos y ralos (sendero y bocas oeste/este/norte/sur).
   No toca worldGen ni las colisiones: sólo decide qué terreno y qué
   árbol se dibujan en cada tile de la zona.
   ===================================================================== */
import { hash2 } from './noise.js';

const lfClamp = (v, a, b) => (v < a ? a : v > b ? b : v);
function lfVnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy), c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function lfFbm(x, y, oct) {
  let v = 0, a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) { v += a * lfVnoise(x * f, y * f); s += a; f *= 2.03; a *= 0.5; }
  return v / s;
}
function lfSmooth(a, b, x) { const t = lfClamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

/* Coordenadas locales al ancla del pueblo (rejilla de towns.js) */
const LF_GATE_C = 10;       // eje del hueco (cols 9-10) entre la Arquería y la Posada
const LF_GATE_R = 14.3;     // borde sur del pueblo (fila 14 de la rejilla)
const LF_PATH_R0 = 14;      // el sendero arranca en la fila 14
const LF_PATH_END = 64;     // ...y se dibuja hasta acá al sur (después sigue el terreno natural)
const LF_R_EDGE = 23;       // radio del bosque alrededor del pueblo
const LF_EDGE_VAR = 8;      // borde orgánico (±4 tiles)
const LF_EDGE_FADE = 5;     // últimos tiles donde los árboles se aclaran hasta desaparecer
const LF_ROOF_OV = 0.2;     // alero lateral de los techos (tiles)
const LF_ROOF_FRONT = 0.05; // el techo termina ~0.05 tile arriba del borde sur del edificio

const LF_PATH = { terrain: 'dirt', tree: null };
const LF_FOREST = { terrain: 'forest', tree: null };

/* Centro del sendero para una fila local (ly) */
export function lfPathCx(ly) {
  const k = ly - LF_PATH_R0;
  const t = lfClamp(k / 14, 0, 1);
  return LF_GATE_C + t * (2.75 * Math.sin(k * 0.40) + 1.25 * Math.sin(k * 0.17 + 2.1));
}
export function lfPathHalf(ly) {
  const t = lfClamp((ly - LF_PATH_R0) / 14, 0, 1);
  // al final el sendero se angosta hasta desaparecer en el claro
  const tap = 1 - lfSmooth(LF_PATH_END - 18, LF_PATH_END, ly);
  return (1.02 + 0.30 * t) * tap;
}

const lorienForestCache = new WeakMap();

/**
 * Datos del bosque para un layout de pueblo. Sólo Lórien (townType 'elves',
 * en superficie). Se cachea por layout (towns.js reutiliza el objeto).
 */
export function getLorienForest(townLayout) {
  if (!townLayout || townLayout.townType !== 'elves' || townLayout.isUnderground) return null;
  const hit = lorienForestCache.get(townLayout);
  if (hit !== undefined) return hit;
  const pts = [], doors = [];
  let x0 = 999, x1 = -999, y0 = 999, y1 = -999;
  for (const t of townLayout.tiles.values()) {
    const lx = typeof t.lx === 'number' ? t.lx : t.tx - townLayout.anchorTx;
    const ly = typeof t.ly === 'number' ? t.ly : t.ty - townLayout.anchorTy;
    pts.push(lx + 0.5, ly + 0.5);
    if (t.door) doors.push(lx + 0.5, ly + 0.5);
    if (lx < x0) x0 = lx;
    if (lx > x1) x1 = lx;
    if (ly < y0) y0 = ly;
    if (ly > y1) y1 = ly;
  }
  if (!pts.length) { lorienForestCache.set(townLayout, null); return null; }
  const roofs = [];
  const bl = townLayout.buildings || [];
  for (const b of bl) {
    if (!b || !b.rx || !b.ry) continue;
    roofs.push({
      x0: b.rx[0] - LF_ROOF_OV,
      x1: b.rx[1] + 1 + LF_ROOF_OV,
      y1: b.ry[1] + 1 - LF_ROOF_FRONT
    });
  }
  const f = {
    ax: townLayout.anchorTx,
    ay: townLayout.anchorTy,
    pts: pts,
    doors: doors,
    // Huella del pueblo: la rejilla local con margen al oeste (2) y al norte (1).
    // Crece con el nivel urbano (Pabellón y Torre al este), como en la propuesta.
    fx0: x0 - 2, fx1: x1, fy0: y0 - 1, fy1: y1,
    roofs: roofs,
    cells: new Map()
  };
  lorienForestCache.set(townLayout, f);
  return f;
}

function lfDistToTown(f, x, y) {
  const p = f.pts;
  let best = 1e9;
  for (let i = 0; i < p.length; i += 2) {
    const dx = p[i] - x, dy = p[i + 1] - y, d = dx * dx + dy * dy;
    if (d < best) best = d;
  }
  return Math.sqrt(best);
}

/* Distancia a un acceso: sendero sur y bocas de las calles (oeste/este de la
   calle principal y de la calle sur, y pasadizo norte entre Santuario y Herbolario) */
function lfAccessDist(f, lx, ly) {
  const x = lx + 0.5, y = ly + 0.5;
  let d = 99;
  if (ly >= f.fy1) d = Math.min(d, Math.abs(x - lfPathCx(ly)));
  const stY = 6.5;                          // calle principal (rejilla filas 6-7)
  if (Math.abs(y - stY) < 1.7) {
    if (x < f.fx0 + 2) d = Math.min(d, Math.max(0, f.fx0 + 2 - x));
    if (x > f.fx1 + 1) d = Math.min(d, Math.max(0, x - (f.fx1 + 1)));
  }
  if (Math.abs(x - LF_GATE_C) < 2.4 && y < f.fy0 + 1) d = Math.min(d, Math.max(0, f.fy0 + 1 - y));
  const sy = f.fy1 + 0.5;                   // calle sur (rejilla fila 13)
  if (Math.abs(y - sy) < 1.2) {
    if (x < f.fx0 + 1) d = Math.min(d, Math.max(0, f.fx0 + 1 - x));
    if (x > f.fx1) d = Math.min(d, Math.max(0, x - f.fx1));
  }
  if (ly >= f.fy1 + 1) d = Math.min(d, Math.abs(x - LF_GATE_C));
  return d;
}

/* ¿El árbol queda delante del techo de algún edificio? (base más al sur que el
   borde del techo y copa solapando su caja horizontal). Esos se dibujan después
   del pase de techos; el resto, en el orden normal de filas. */
function lfFrontOfRoof(f, bx, by, sc) {
  // caja real de la copa: [bx - 0.25·sc, bx + 0.72·sc] (medida sobre drawBigTree)
  const cl = bx - 0.25 * sc, cr = bx + 0.72 * sc;
  for (let i = 0; i < f.roofs.length; i++) {
    const r = f.roofs[i];
    if (by > r.y1 && cr > r.x0 && cl < r.x1) return true;
  }
  return false;
}

function lfCompute(f, lx, ly, tile) {
  // Sendero de tierra: entra por el sur y llega al hueco del pueblo
  if (ly >= LF_PATH_R0 && ly <= LF_PATH_END && Math.abs(lx + 0.5 - lfPathCx(ly)) < lfPathHalf(ly)) return LF_PATH;
  // Ventana del bosque
  if (lx < f.fx0 - 32 || lx > f.fx1 + 32 || ly < f.fy0 - 32 || ly > f.fy1 + 32) return null;
  // Dentro de la huella: callejón central de tierra (cols 9-10) y el resto suelo de bosque sin árboles
  if (lx >= f.fx0 && lx <= f.fx1 && ly >= f.fy0 && ly <= f.fy1) {
    if ((lx === 9 || lx === 10) && ly <= f.fy1) return LF_PATH;
    return LF_FOREST;
  }
  // Delantal de tierra pisada frente a la puerta sur del pueblo
  {
    const dx = lx + 0.5 - LF_GATE_C, dy = (ly + 0.5 - LF_GATE_R) * 1.35;
    if (dx * dx + dy * dy < 3.6) return LF_PATH;
  }
  if (tile && (tile.isRiver || tile.isLake || tile.elev <= 0 || tile.isAnomaly)) return null;
  const d = lfDistToTown(f, lx + 0.5, ly + 0.5);
  const edge = LF_R_EDGE + (lfFbm(lx * 0.13 + 2.3, ly * 0.13 + 7.1, 2) - 0.5) * LF_EDGE_VAR;
  if (d >= edge) return null;
  // Los nodos recolectables (piedritas, peñascos, veta, mina) quedan como están
  if (tile && tile.feature && tile.feature !== 'none') return LF_FOREST;
  // Umbral de puertas despejado
  for (let i = 0; i < f.doors.length; i += 2) {
    const dx = f.doors[i] - (lx + 0.5), dy = f.doors[i + 1] - (ly + 0.5);
    if (dx * dx + dy * dy < 2.2) return LF_FOREST;
  }
  // Coordenadas de la escena de la propuesta (c, r): mismas semillas que la lámina aprobada
  const c = lx + 10, r = ly + 5;
  // Corredor del sendero siempre despejado en el centro
  if (ly >= LF_PATH_R0 && Math.abs(lx + 0.5 - lfPathCx(ly)) < lfPathHalf(ly) + 0.42) return LF_FOREST;

  const h0 = hash2(c * 3.17 + 1.3, r * 5.71 + 7.9);
  const h1 = hash2(c * 1.93 + 9.1, r * 2.47 + 3.3);
  const h2 = hash2(c * 7.31 + 4.7, r * 1.17 + 5.9);
  const h3 = hash2(c * 2.71 + 6.1, r * 6.33 + 2.3);
  // Escala y densidad según la distancia al pueblo: chicos/ralos lejos, grandes/tupidos pegados a las casas
  let sc = lfClamp(1.52 - d * 0.086, 0.56, 1.52);
  let p = lfClamp(1.02 - d * 0.060, 0.38, 1.0);
  const clump = 0.68 + 0.68 * lfFbm(c * 0.17 + 3.9, r * 0.17 + 8.1, 2);
  p *= clump;
  // Acceso abierto: corredores más bajos y ralos
  const k = lfSmooth(1.0, 5.2, lfAccessDist(f, lx, ly));
  p *= 0.32 + 0.68 * k;
  sc *= 0.70 + 0.30 * k;
  // El lado sur queda algo más despejado para ver la ciudad al llegar
  if (ly >= f.fy1 + 1 && d < 5) p *= 0.84 + 0.16 * lfSmooth(1.5, 5, d);
  // Fundido con el terreno natural del claro
  const kf = lfSmooth(edge, edge - LF_EDGE_FADE, d);
  p *= kf;

  const hb = hash2(c * 5.37 + 3.7, r * 2.91 + 1.1);
  const hb2 = hash2(c * 1.41 + 8.3, r * 4.73 + 6.7);
  let qb = (0.11 + 0.09 * lfFbm(c * 0.23 + 5.1, r * 0.23 + 9.3, 2)) * (0.45 + 0.55 * k) * kf;

  if (h0 <= p) {
    // Especies: roble (templado), haya fría, abedul
    const key = h1 < 0.56 ? 'oak' : h1 < 0.74 ? 'beech' : 'birch';
    const sTree = sc * (0.90 + 0.22 * h2);
    const bx = lx + 0.25 + (h3 - 0.5) * 0.42;
    const by = ly + 1.125 + (h2 - 0.5) * 0.30;
    return { terrain: 'forest', tree: { key: key, sc: sTree, bx: bx, by: by, lx: lx, ly: ly, front: lfFrontOfRoof(f, bx, by, sTree) } };
  }
  if (hb < qb) {
    // Arbusto decorativo (sin bayas: no se confunde con el arbusto de bayas cosechable)
    const sB = (0.80 + 0.24 * hb2) * (0.72 + 0.28 * k);
    const bx = lx + 0.25 + (hb2 - 0.5) * 0.5;
    const by = ly + 1.04 + (h3 - 0.5) * 0.26;
    return { terrain: 'forest', tree: { key: 'bush', sc: sB, bx: bx, by: by, lx: lx, ly: ly, front: false } };
  }
  return LF_FOREST;
}

/** Celda de bosque para un tile del mundo: null | { terrain, tree } */
export function lorienForestCell(forest, tx, ty, tile) {
  if (!forest) return null;
  const lx = tx - forest.ax, ly = ty - forest.ay;
  const key = (lx + 128) * 512 + (ly + 128);
  const hit = forest.cells.get(key);
  if (hit !== undefined) return hit;
  const cell = lfCompute(forest, lx, ly, tile);
  forest.cells.set(key, cell);
  return cell;
}

/** Terreno dibujado ('forest' | 'dirt') para un tile, o null si no aplica la capa */
export function lorienForestTerrain(forest, tx, ty, tile) {
  const cell = lorienForestCell(forest, tx, ty, tile);
  return cell ? cell.terrain : null;
}

/**
 * ¿El tile es parte del manto de bosque de Lórien? (suelo de bosque con sus
 * copas; no el sendero de tierra ni el callejón). Lo usan las caravanas para
 * rodear el bosque en vez de cruzar por debajo de las copas: así el manto es
 * una masa continua con una sola boca, el sendero del sur, y no un laberinto.
 */
export function lorienForestIsObstacle(forest, tx, ty, tile) {
  const cell = lorienForestCell(forest, tx, ty, tile);
  return Boolean(cell && cell.terrain === 'forest');
}
