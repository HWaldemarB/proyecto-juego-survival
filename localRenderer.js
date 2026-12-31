import { TILE_METERS, TILE_PX } from './config.js';
import { metersToLatLon } from './coords.js';
import { hash2 } from './noise.js';
import { isOpenWaterTile, sampleLocalTile, sampleWorld } from './worldGen.js';
import { getSolarState } from './timeSystem.js';
import { getWeather } from './weather.js';
import { metersToZLevel } from './player.js';
import { getVisibleFauna } from './fauna.js';
import { factionState, getLocalSettlementData } from './factions.js';
import { getRevealedBuildingIds, getTownLayout } from './towns.js';
import { getEndgameLayout } from './endgame.js';
import { getNodeState } from './inventory.js';
import { getAnchoredPierTiles } from './seaRoutes.js';
import { getLorienForest, lorienForestCell, lorienForestTerrain } from './lorienForest.js';
import { foundMountSites, mountSiteTilePos } from './mountSites.js';
import {
  drawAcacia,
  drawBerryBush,
  drawBigPalm,
  drawBigPine,
  drawBigTree,
  drawBirch,
  drawBoulder,
  drawCliffWall,
  drawHighMine,
  drawIronVein,
  drawMountainEdge,
  drawMountainReliefFace,
  drawSpiceBush,
  drawMineShaft,
  drawQuarryRock,
  mtnRockColor,
  mtnRockDetail,
  mtnTundraColor,
  mtnTundraDetail,
  drawCactus,
  drawCottonPlant,
  drawFaunaSprite,
  faunaSpriteExtent,
  drawFlaxPlant,
  drawLilyPad,
  drawMushroom,
  drawPebble,
  drawReeds,
  drawStump,
  drawSwampTree,
  drawTwig,
  drawSettlementStructure,
  drawTownFloor,
  drawTownNpc,
  drawTownProp,
  drawTownBuildingRoof,
  drawTownBuildingRoofShadow,
  drawCaravanCartProp,
  drawTownWall,
  drawVillagerSprite,
  drawCaravanConvoy,
  drawMerchantShip,
  drawMountSprite,
  getMountSeat
} from './spriteArt.js';

import { drawCharacterAppearance } from './spriteVariants.js';
import { MOUNT_SPECS, getActiveMount, isRidingMount } from './mounts.js';
import { getBaseTiles, isBaseBuilt } from './base.js';
import { drawBaseChest, drawBaseFire, drawBaseTent } from './baseArt.js';
import { getIslandLayout } from './island.js';

const spritePreviewVariant = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('spritePreview')
  : null;

// Montura en el mundo (caballo zaino, caballo salvaje domado, camello).
// La base (0,0) es el piso: drawMountSprite dibuja la sombra y el sprite hacia arriba.
function drawMountAt(ctx, baseX, baseY, tileSize, mount, dir = 'S') {
  const spec = MOUNT_SPECS[mount.kind] || MOUNT_SPECS.horse;
  ctx.save();
  ctx.translate(baseX, baseY);
  drawMountSprite(ctx, spec.sprite, tileSize * 1.06, dir, 0);
  ctx.restore();
}

// Monturas pastando en el corral de pasto de la isla (fase 5): hasta 3, en tres
// posiciones fijas del patio (izquierda, derecha y al frente, detrás del portón).
// De vez en cuando dan un pasito en el lugar (fotograma 1 y un saltito mínimo),
// igual que los caballos decorativos del corral de Ramón.
const CORRAL_MOUNT_SPOTS = [
  { x: 0.27, y: 0.74, dir: 'E' },
  { x: 0.74, y: 0.96, dir: 'W' },
  { x: 0.50, y: 1.36, dir: 'S' }
];
function drawCorralMountsAt(ctx, baseX, baseY, tileSize, kinds, reduceMotion) {
  if (!Array.isArray(kinds) || !kinds.length) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  for (let i = 0; i < kinds.length && i < CORRAL_MOUNT_SPOTS.length; i++) {
    const spec = MOUNT_SPECS[kinds[i]];
    if (!spec) continue;
    const sp = CORRAL_MOUNT_SPOTS[i];
    const seed = ((i * 37 + 13) % 100) / 100;
    let frame = 0, bob = 0;
    if (!reduceMotion) {
      const period = 7.5 + seed * 3.5;
      if ((now + seed * 13) % period < 0.55) { frame = 1; bob = -tileSize * 0.022; }
    }
    const sz = tileSize * (kinds[i] === 'camel' ? 0.68 : 0.64);
    ctx.save();
    ctx.translate(baseX + sp.x * tileSize, baseY + sp.y * tileSize + bob);
    drawMountSprite(ctx, spec.sprite, sz, sp.dir, frame);
    ctx.restore();
  }
}

// Criadero de la isla (fase 6): arañas gigantes domadas y crías no herbívoras
// repartidas por el patio oscuro. Mismas reglas que el corral de pasto.
const DEN_MOUNT_SPOTS = [
  { x: 0.28, y: 0.78, dir: 'E' },
  { x: 0.74, y: 0.94, dir: 'W' },
  { x: 0.50, y: 1.32, dir: 'S' }
];
const CORRAL_HATCH_SPOTS = [
  { x: 0.72, y: 1.24, dir: 'W' },
  { x: 0.26, y: 1.18, dir: 'E' },
  { x: 0.50, y: 0.62, dir: 'S' }
];
const DEN_HATCH_SPOTS = [
  { x: 0.72, y: 1.22, dir: 'W' },
  { x: 0.28, y: 1.14, dir: 'E' },
  { x: 0.50, y: 0.62, dir: 'S' }
];
const HATCH_SPRITE = { caballo: 'wild_horse', camello: 'camel', arana: 'spider', cuellilargo: 'cuellilargo', lobonegro: 'wolf_black', osocumbres: 'bear_peak', cabramontesa: 'goat_crag', ciervoblanco: 'deer_white' };
// Laguna artificial (fase 7): el agua ocupa el 4x4 y el ancla de dibujo es la celda
// central w4 (offset 2,2); las posiciones son fracciones de ese tile. El espejo de
// agua nadable va de x,y = -1 a +1 respecto del ancla (celdas w1..w4).
const LAGUNA_MOUNT_SPOTS = [
  { x: -0.52, y: -0.42, dir: 'E' },
  { x: 0.56, y: -0.30, dir: 'W' },
  { x: 0.04, y: 0.56, dir: 'S' }
];
const LAGUNA_HATCH_SPOTS = [
  { x: -0.58, y: 0.46, dir: 'E' },
  { x: 0.62, y: 0.38, dir: 'W' },
  { x: 0.00, y: -0.58, dir: 'S' }
];
// Cuellilargos nadando en la laguna: flotan con un vaivén suave (sube y baja unos
// píxeles y alterna el fotograma de aletas) para que se note que están en el agua.
function drawLagunaMountsAt(ctx, baseX, baseY, tileSize, kinds, reduceMotion) {
  if (!Array.isArray(kinds) || !kinds.length) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  for (let i = 0; i < kinds.length && i < LAGUNA_MOUNT_SPOTS.length; i++) {
    const spec = MOUNT_SPECS[kinds[i]];
    if (!spec) continue;
    const sp = LAGUNA_MOUNT_SPOTS[i];
    const seed = ((i * 43 + 19) % 100) / 100;
    let frame = 0, bob = 0;
    if (!reduceMotion) {
      bob = Math.sin(now * 1.5 + seed * 6.28) * tileSize * 0.022;
      if ((now + seed * 9) % (3.6 + seed * 1.4) < 0.6) frame = 1;
    }
    ctx.save();
    ctx.translate(baseX + sp.x * tileSize, baseY + sp.y * tileSize + bob);
    const sz = tileSize * 0.78;
    if (spec.swims) {
      // Igual que cuando se lo monta: en el agua lleva la panza y las aletas hundidas
      // por debajo de la línea de flotación, con el velo de agua por encima.
      const waterY = -sz * 0.34;
      ctx.save();
      ctx.beginPath();
      ctx.rect(-sz * 1.6, -sz * 2.6, sz * 3.2, waterY + sz * 2.6);
      ctx.clip();
      drawMountSprite(ctx, spec.sprite, sz, sp.dir, frame);
      ctx.restore();
      ctx.save();
      ctx.beginPath();
      ctx.rect(-sz * 1.6, waterY, sz * 3.2, sz * 1.9);
      ctx.clip();
      ctx.globalAlpha = 0.32;
      drawMountSprite(ctx, spec.sprite, sz, sp.dir, frame);
      ctx.restore();
      ctx.fillStyle = 'rgba(120, 190, 235, 0.26)';
      ctx.beginPath();
      ctx.ellipse(0, waterY, sz * 0.44, sz * 0.09, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.40)';
      ctx.lineWidth = Math.max(1, sz * 0.028);
      ctx.stroke();
    } else {
      // Onditas bajo la montura para asentarla en el agua.
      ctx.fillStyle = 'rgba(224,242,254,0.45)';
      const rw = tileSize * 0.34, rh = tileSize * 0.07;
      ctx.beginPath();
      ctx.ellipse(0, tileSize * 0.02, rw, rh, 0, 0, Math.PI * 2);
      ctx.fill();
      drawMountSprite(ctx, spec.sprite, sz, sp.dir, frame);
    }
    ctx.restore();
  }
}
function drawDenMountsAt(ctx, baseX, baseY, tileSize, kinds, reduceMotion) {
  if (!Array.isArray(kinds) || !kinds.length) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  for (let i = 0; i < kinds.length && i < DEN_MOUNT_SPOTS.length; i++) {
    const spec = MOUNT_SPECS[kinds[i]];
    if (!spec) continue;
    const sp = DEN_MOUNT_SPOTS[i];
    const seed = ((i * 41 + 17) % 100) / 100;
    let frame = 0, bob = 0;
    if (!reduceMotion) {
      const period = 8 + seed * 3;
      if ((now + seed * 11) % period < 0.55) { frame = 1; bob = -tileSize * 0.022; }
    }
    ctx.save();
    ctx.translate(baseX + sp.x * tileSize, baseY + sp.y * tileSize + bob);
    drawMountSprite(ctx, spec.sprite, tileSize * 0.66, sp.dir, frame);
    ctx.restore();
  }
}
// Crías en el hábitat: cada entrada es "k:etapa" (0 cría, 1 joven, 2 adulta).
function drawHabitatHatchlingsAt(ctx, baseX, baseY, tileSize, hatch, spots, reduceMotion) {
  if (!Array.isArray(hatch) || !hatch.length) return;
  const now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  for (let i = 0; i < hatch.length && i < spots.length; i++) {
    const parts = String(hatch[i]).split(':');
    const key = HATCH_SPRITE[parts[0]];
    if (!key) continue;
    const stage = Math.max(0, Math.min(2, Number(parts[1]) || 0));
    const sp = spots[i];
    let frame = 0, bob = 0;
    if (!reduceMotion && (now + i * 1.7) % 4.2 < 0.5) { frame = 1; bob = -tileSize * 0.015; }
    const sz = tileSize * (stage === 0 ? 0.36 : stage === 1 ? 0.48 : 0.6);
    ctx.save();
    ctx.translate(baseX + sp.x * tileSize, baseY + sp.y * tileSize + bob);
    drawMountSprite(ctx, key, sz, sp.dir, frame);
    ctx.restore();
  }
}

/**
 * Jugador en el mapa: a pie (drawCharacterAppearance) o cabalgando (montura + jinete).
 * Montado, la montura ocupa el tile con los cascos en la base y el jinete va sentado
 * encima, sin sombra ni nombre propios para no tapar la montura.
 */
export function drawPlayerSprite(ctx, cx, cy, tileSize, tile, state, isNight, activeAppearance, onTownTile = false) {
  if (!isRidingMount(state)) {
    drawCharacterAppearance(ctx, cx, cy, tileSize, state.player, tile, isNight, activeAppearance);
    return;
  }
  const mount = getActiveMount(state);
  const p = state.player;
  const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const animMs = p.moveAnimMs || 150;
  const moving = typeof p.moveAnimStart === 'number' && now - p.moveAnimStart >= 0 && now - p.moveAnimStart < animMs;
  const frame = moving ? (Number(p.steps) || 0) % 2 : 0;
  const spec = MOUNT_SPECS[mount.kind] || MOUNT_SPECS.horse;
  // El cuellilargo manso nada en cualquier agua: vaivén suave y ondas alrededor.
  // Sobre muelles o pisos de pueblo (aunque abajo haya mar) no está nadando.
  const swimming = Boolean(spec.swims) && isOpenWaterTile(tile) && !onTownTile;
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const bob = swimming && !reduceMotion ? Math.sin(now / 320) * tileSize * 0.022 : 0;
  const baseY = cy + tileSize * 0.20 + bob;
  const mountSize = tileSize * 1.08;
  // Línea de flotación: en el agua el cuerpo se hunde hasta acá (aletas y panza quedan abajo).
  const waterY = -tileSize * 0.34;
  // Jinete sentado: la cadera apoyada en la silla de la montura (cada sprite tiene su
  // asiento), no parado sobre el lomo. De frente va dibujado detrás de la cabeza y el
  // cuello del animal, que le tapan las piernas; de espaldas y de perfil va encima.
  const dirR = p.dir || 'S';
  const seat = getMountSeat(spec.sprite, dirR);
  const seatScale = mountSize / 32;
  const riderS = tileSize * (spec.riderS || 0.74);
  const seatX = seat ? seat.dx * seatScale : 0;
  const seatY = seat ? seat.dy * seatScale : -tileSize * 0.92;
  const backShift = (dirR === 'E' || dirR === 'W') ? tileSize * (spec.riderBack ?? 0.03) : 0;
  const riderCx = cx + seatX * (dirR === 'W' ? -1 : 1) + (dirR === 'E' ? -backShift : dirR === 'W' ? backShift : 0);
  const riderCy = baseY + seatY;
  // De frente y de espaldas se recorta en la cadera; en los perfiles va sentado con las
  // piernas dobladas, una de cada lado de la montura (ver drawCharacterAppearance).
  const sideRider = dirR === 'E' || dirR === 'W';
  const riderOpts = { noShadow: true, noLabel: true, seated: sideRider, clipRow: sideRider ? null : 22.4 };
  const drawRider = () => drawCharacterAppearance(ctx, riderCx, riderCy, riderS, p, tile, isNight, activeAppearance, riderOpts);
  const riderBehind = dirR === 'S' && !swimming;
  if (riderBehind) drawRider();
  ctx.save();
  ctx.translate(cx, baseY);
  if (swimming) {
    // Ondas que se abren desde el cuerpo (dos anillos que crecen y se desvanecen).
    const t = reduceMotion ? 0.35 : ((now % 1300) / 1300);
    ctx.save();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = Math.max(1.2, tileSize * 0.035);
    for (let i = 0; i < 2; i++) {
      const k = (t + i * 0.5) % 1;
      ctx.globalAlpha = (1 - k) * 0.85;
      ctx.beginPath();
      ctx.ellipse(0, waterY * 0.35, tileSize * (0.20 + k * 0.30), tileSize * (0.06 + k * 0.10), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (swimming) {
    // Mitad de abajo hundida: se recorta en la línea del agua y se dibuja semitraslúcida, así
    // se leen las aletas y la panza por debajo de la superficie en vez de flotar arriba.
    ctx.save();
    ctx.beginPath();
    ctx.rect(-tileSize * 1.5, -tileSize * 2.4, tileSize * 3, waterY + tileSize * 2.4);
    ctx.clip();
    drawMountSprite(ctx, spec.sprite, mountSize, p.dir || 'S', frame);
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.rect(-tileSize * 1.5, waterY, tileSize * 3, tileSize * 1.6);
    ctx.clip();
    ctx.globalAlpha = 0.32;
    drawMountSprite(ctx, spec.sprite, mountSize, p.dir || 'S', frame);
    ctx.restore();
    // Velo y brillo de la superficie justo donde corta el cuerpo.
    ctx.save();
    ctx.fillStyle = 'rgba(120, 190, 235, 0.26)';
    ctx.beginPath();
    ctx.ellipse(0, waterY, tileSize * 0.44, tileSize * 0.09, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.40)';
    ctx.lineWidth = Math.max(1, tileSize * 0.028);
    ctx.beginPath();
    ctx.ellipse(0, waterY, tileSize * 0.44, tileSize * 0.09, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  } else {
    drawMountSprite(ctx, spec.sprite, mountSize, p.dir || 'S', frame);
  }
  ctx.restore();
  if (!riderBehind) drawRider();
}

const weatherDrops = Array.from({ length: 75 }, () => ({
  x: Math.random(),
  y: Math.random(),
  speed: 0.6 + Math.random() * 0.7
}));

// Caché de grilla local y minimapa para no recalcular en cada frame si el jugador no cambió de tile
let cachedGridKey = '';
let cachedGrid = null;
let cachedMinimapKey = '';

export function screenToLocalTile(canvas, state, sx, sy) {
  const rect = canvas.getBoundingClientRect();
  const tileSize = Math.round(TILE_PX * state.localZoom);
  const cx = rect.width / 2;
  const cy = rect.height / 2;
  const dx = (sx - rect.left - cx) / tileSize;
  const dy = (sy - rect.top - cy) / tileSize;
  return {
    tx: Math.round(state.player.x + dx),
    ty: Math.round(state.player.y + dy)
  };
}

/* =====================================================================
   Terrenos pixel art del mundo (32×32 lógicos).
   Porta la propuesta aprobada: suelos de biomas con volumen y detalles,
   bordes orgánicos entre materiales, agua con profundidad, espuma de
   orilla, olas de 3 fotogramas y corriente en el río.
   Cada tile se dibuja una vez a 32×32 y se cachea; el frame solo copia.
   ===================================================================== */
const TG_RAMP = {
  grass: [[42, 74, 47], [53, 89, 47], [65, 106, 58], [79, 124, 64], [95, 142, 72], [116, 162, 84], [136, 180, 95]],
  dirt: [[59, 42, 30], [75, 54, 38], [93, 68, 47], [112, 83, 58], [133, 101, 70], [154, 120, 84]],
  sand: [[140, 116, 72], [163, 136, 90], [183, 155, 106], [203, 175, 124], [220, 194, 144], [234, 211, 164]],
  forest: [[24, 44, 34], [32, 58, 43], [42, 73, 52], [53, 89, 61], [66, 107, 72], [81, 125, 83]],
  savanna: [[107, 106, 52], [125, 122, 60], [144, 140, 70], [163, 158, 80], [182, 176, 92], [201, 195, 106]],
  desert: [[126, 96, 56], [146, 113, 70], [166, 131, 84], [185, 149, 98], [203, 168, 114], [220, 186, 134]],
  snow: [[139, 157, 177], [163, 180, 196], [188, 203, 216], [211, 222, 231], [232, 239, 244], [247, 251, 253]],
  marsh: [[29, 44, 34], [38, 58, 42], [48, 73, 50], [59, 88, 59], [71, 103, 69]],
  taiga: [[21, 38, 32], [29, 51, 43], [38, 66, 56], [48, 82, 69], [60, 99, 82]],
  tundra: [[74, 77, 60], [90, 94, 74], [108, 112, 89], [127, 131, 106], [147, 151, 125]],
  rock: [[44, 53, 64], [58, 69, 82], [74, 86, 101], [92, 105, 121], [112, 126, 142], [134, 148, 164]],
  shallow: [[31, 79, 102], [39, 96, 121], [47, 115, 141], [57, 135, 161], [71, 156, 180]],
  deep: [[28, 74, 101], [24, 62, 86], [20, 51, 74], [16, 42, 62], [13, 34, 52]],
  river: [[29, 74, 100], [36, 90, 118], [44, 108, 138], [53, 128, 159], [65, 149, 180]]
};
const TER = {
  grass: { ramp: TG_RAMP.grass, kind: 'ground', det: 'grass', seed: 1.7, lo: 3, spread: 1.3, gr: 0.035 },
  dirt: { ramp: TG_RAMP.dirt, kind: 'ground', det: 'dirt', seed: 5.2, lo: 2, spread: 1.2 },
  sand: { ramp: TG_RAMP.sand, kind: 'ground', det: 'sand', seed: 9.4, lo: 2, spread: 1.5, gr: 0.07 },
  forest: { ramp: TG_RAMP.forest, kind: 'ground', det: 'forest', seed: 3.3, lo: 2, spread: 1.3 },
  savanna: { ramp: TG_RAMP.savanna, kind: 'ground', det: 'savanna', seed: 12.1, lo: 2, spread: 1.3 },
  desert: { ramp: TG_RAMP.desert, kind: 'ground', det: 'desert', seed: 15.8, lo: 2, spread: 1.5, gr: 0.07 },
  snow: { ramp: TG_RAMP.snow, kind: 'ground', det: 'snow', seed: 18.2, lo: 3, spread: 1.2, gr: 0.04 },
  marsh: { ramp: TG_RAMP.marsh, kind: 'ground', det: 'marsh', seed: 21.5, lo: 2, spread: 1.3 },
  taiga: { ramp: TG_RAMP.taiga, kind: 'ground', det: 'taiga', seed: 24.9, lo: 1, spread: 1.3 },
  tundra: { ramp: TG_RAMP.tundra, kind: 'ground', det: 'tundra', seed: 28.3, lo: 2, spread: 1.5, gr: 0.07 },
  rock: { ramp: TG_RAMP.rock, kind: 'ground', det: 'rock', seed: 31.7, lo: 2, spread: 1.6 },
  shallow: { ramp: TG_RAMP.shallow, kind: 'water', wt: 1 },
  deep: { ramp: TG_RAMP.deep, kind: 'water', wt: 2 },
  river: { ramp: TG_RAMP.river, kind: 'water', wt: 3 }
};
function tgHash(x, y) { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123; return n - Math.floor(n); }
function tgVnoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = tgHash(ix, iy), b = tgHash(ix + 1, iy), c = tgHash(ix, iy + 1), d = tgHash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function tgFbm(x, y, oct = 3) {
  let v = 0, a = 0.5, f = 1, s = 0;
  for (let i = 0; i < oct; i++) { v += a * tgVnoise(x * f, y * f); s += a; f *= 2.03; a *= 0.5; }
  return v / s;
}
function tgClamp(v, a, b) { return v < a ? a : v > b ? b : v; }

function tgTerrainId(tile) {
  if (!tile) return 'grass';
  if (tile.isRiver) return 'river';
  if (tile.isAnomaly) return 'rock';
  if (tile.isLake) return 'shallow';
  if (tile.elev <= 0) return tile.biome === 'Banquisa Polar' ? 'snow' : 'shallow';
  if (tile.isPass) return 'dirt';
  switch (tile.biome) {
    case 'Costa Arenosa': return 'sand';
    case 'Bosque Templado': case 'Bosque Húmedo': case 'Bosque Estacional': case 'Selva Tropical': return 'forest';
    case 'Sabana': case 'Matorral Seco': case 'Estepa Templada': return 'savanna';
    case 'Desierto Árido': return 'desert';
    case 'Cumbres Nevadas': return 'rock';
    case 'Casquete Glacial': return 'snow';
    case 'Pantano / Humedal': return 'marsh';
    case 'Taiga Boreal': return 'taiga';
    case 'Tundra': case 'Estepa Fría': return 'tundra';
    case 'Alta Montaña': return 'rock';
    default: return 'grass';
  }
}

function tgTerrainColor(id, x, y, tempC) {
  if (id === 'rock') return mtnRockColor(x, y, tempC === undefined ? 10 : tempC);
  if (id === 'tundra') return mtnTundraColor(x, y);
  const t = TER[id], ramp = t.ramp, n = ramp.length;
  const v = tgFbm(x * 0.03 + t.seed * 7.1, y * 0.03 + t.seed * 3.3, 3);
  const lo = t.lo || 0, sp = t.spread === undefined ? (n - 1) : t.spread;
  let k = lo + Math.round(tgClamp((v - 0.26) / 0.46, 0, 1) * sp);
  const g = tgHash(x * 1.9 + y * 7.3 + t.seed * 13, y * 1.3 + t.seed * 5);
  const gr = t.gr === undefined ? 0.1 : t.gr;
  if (gr > 0.08) { if (g > 0.972) k++; else if (g < 0.028) k--; }
  k = tgClamp(k, 0, n - 1);
  const c = ramp[k], j = 1 + (tgHash(Math.floor(x / 2) * 3.1 + t.seed * 3.7, y * 2.7 + t.seed * 9.1) - 0.5) * gr;
  return [c[0] * j, c[1] * j, c[2] * j];
}
function tgWaterColor(t, sd, x, y) {
  if (t.wt === 3) {
    const ramp = t.ramp, n = ramp.length;
    let k = 1 + Math.round((tgFbm(x * 0.05 + 2.2, y * 0.05 + 9.1, 2) - 0.5) * 2.2);
    if (sd < 6) k = Math.max(0, k - 1);
    k = tgClamp(k, 0, n - 1);
    const c = ramp[k], j = 1 + (tgHash(x * 2.1 + 3, y * 1.7) - 0.5) * 0.06;
    return [c[0] * j, c[1] * j, c[2] * j];
  }
  const ramp = sd < 30 ? TER.shallow.ramp : TER.deep.ramp, n = ramp.length;
  let k = sd < 30 ? n - 1 - Math.floor(tgClamp(sd, 0, 30) / 7.5) : Math.floor(tgClamp(sd - 30, 0, 48) / 16);
  k = tgClamp(k, 0, n - 1);
  const c = ramp[k], j = 1 + (tgHash(x * 2.1 + 3, y * 1.7) - 0.5) * 0.06;
  return [c[0] * j, c[1] * j, c[2] * j];
}

/* --- Detalles pixel art (matas, flores, piedritas, etc.) --- */
function tgPx(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x | 0, y | 0, w | 0, h | 0); }
function tgTuft(ctx, x, y, seed, tall) {
  const v = Math.floor(seed * 97) % 3, h = 2 + Math.floor(seed * 2) + (tall ? 1 : 0);
  tgPx(ctx, x + 1, y + h + 1, 3, 1, 'rgba(10,18,14,.20)');
  if (v === 0) {
    tgPx(ctx, x, y + 2, 1, h - 1, '#456e44'); tgPx(ctx, x + 1, y + 1, 1, h, '#4e7848'); tgPx(ctx, x + 2, y + 2, 1, h - 1, '#3f6a41');
    tgPx(ctx, x, y + 2, 1, 1, '#94bd6c'); tgPx(ctx, x + 1, y + 1, 1, 1, '#9cc776'); tgPx(ctx, x + 2, y + 2, 1, 1, '#84ad62');
  } else if (v === 1) {
    tgPx(ctx, x + 1, y, 1, h + 1, '#4e7848'); tgPx(ctx, x + 1, y, 1, 2, '#9cc776');
    tgPx(ctx, x, y + 3, 1, h - 1, '#3f6a41'); tgPx(ctx, x + 2, y + 3, 1, h - 1, '#3f6a41');
  } else {
    tgPx(ctx, x, y + 1, 1, h, '#456e44'); tgPx(ctx, x, y + 1, 1, 1, '#94bd6c');
    tgPx(ctx, x + 1, y + 2, 1, h, '#4e7848'); tgPx(ctx, x + 1, y + 2, 1, 1, '#84ad62');
    tgPx(ctx, x + 2, y + 3, 1, h - 1, '#3a6040');
  }
}
function tgFlower(ctx, x, y, seed) {
  const cols = ['#efe6c8', '#e8c15a', '#d98a9e', '#8fa8d8'];
  const c = cols[Math.floor(tgHash(seed * 91, seed * 17) * cols.length)];
  tgPx(ctx, x, y + 2, 1, 2, '#3e5f3f');
  tgPx(ctx, x - 1, y + 1, 1, 1, c); tgPx(ctx, x + 1, y + 1, 1, 1, c); tgPx(ctx, x, y, 1, 1, c); tgPx(ctx, x, y + 1, 1, 1, '#e8c15a');
  tgPx(ctx, x + 1, y + 3, 1, 1, '#2c4a33');
}
function tgFern(ctx, x, y) {
  tgPx(ctx, x, y, 1, 5, '#2f5238');
  tgPx(ctx, x - 1, y + 1, 1, 2, '#4f7a49'); tgPx(ctx, x + 1, y + 1, 1, 2, '#4f7a49');
  tgPx(ctx, x - 2, y + 2, 1, 1, '#84ad62'); tgPx(ctx, x + 2, y + 2, 1, 1, '#84ad62');
  tgPx(ctx, x, y + 1, 1, 1, '#94bd6c'); tgPx(ctx, x + 1, y + 5, 2, 1, 'rgba(10,18,14,.35)');
}
function tgMushroom(ctx, x, y) {
  tgPx(ctx, x, y + 2, 1, 2, '#d8cbb0'); tgPx(ctx, x - 1, y, 3, 1, '#b5763f'); tgPx(ctx, x, y, 3, 1, '#d99a5c'); tgPx(ctx, x, y + 1, 1, 1, '#c98452');
}
function tgShrub(ctx, x, y) {
  tgPx(ctx, x + 2, y + 4, 5, 1, 'rgba(40,28,14,.35)');
  tgPx(ctx, x + 2, y + 1, 1, 3, '#5a4a26'); tgPx(ctx, x + 4, y, 1, 4, '#6b582d'); tgPx(ctx, x + 6, y + 2, 1, 2, '#5a4a26');
  tgPx(ctx, x, y + 2, 1, 1, '#7a6535'); tgPx(ctx, x + 1, y + 1, 1, 2, '#7a6535'); tgPx(ctx, x + 3, y - 1, 1, 1, '#8a7340');
  tgPx(ctx, x + 5, y + 1, 1, 1, '#7a6535'); tgPx(ctx, x + 7, y + 3, 1, 1, '#7a6535');
}
function tgDGrass(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = tgHash(tx * 7.3 + i * 3.1, ty * 4.7 + i * 1.7), ry = tgHash(tx * 1.3 + i * 5.9, ty * 8.1 + i * 2.3);
    if (rx < 0.66) tgTuft(ctx, x0 + 3 + Math.floor(rx * 36), y0 + 9 + Math.floor(ry * 18), tgHash(tx + i * 13, ty + i * 7), i === 0);
  }
  const fr = tgHash(tx * 9.7, ty * 6.1);
  if (fr > 0.80) tgFlower(ctx, x0 + 5 + Math.floor(tgHash(tx * 3.3, ty * 7.7) * 22), y0 + 8 + Math.floor(tgHash(tx * 8.9, ty * 2.1) * 20), fr);
  else if (fr > 0.66) {
    const cx = x0 + 6 + Math.floor(tgHash(tx * 5.1, ty * 3.9) * 20), cy = y0 + 8 + Math.floor(tgHash(tx * 2.3, ty * 6.3) * 18);
    tgPx(ctx, cx, cy, 1, 1, '#4f7a49'); tgPx(ctx, cx + 2, cy + 1, 1, 1, '#4f7a49'); tgPx(ctx, cx + 1, cy + 2, 1, 1, '#3e6340'); tgPx(ctx, cx + 1, cy, 1, 1, '#84ad62');
  }
}
function tgDDirt(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = tgHash(tx * 6.1 + i * 2.3, ty * 3.7 + i * 4.1), ry = tgHash(tx * 2.9 + i * 4.3, ty * 7.1 + i * 1.9);
    if (rx < 0.62) {
      const cxp = x0 + 4 + Math.floor(rx * 24), cyp = y0 + 6 + Math.floor(ry * 22);
      tgPx(ctx, cxp + 1, cyp + 1, 3, 1, 'rgba(12,16,22,.4)');
      tgPx(ctx, cxp, cyp, 2, 1, '#8b99a6'); tgPx(ctx, cxp, cyp + 1, 2, 1, '#5b6979'); tgPx(ctx, cxp, cyp, 1, 1, '#a9b4bf');
    }
  }
  const hr = tgHash(tx * 8.3, ty * 4.9);
  if (hr > 0.66) tgPx(ctx, x0 + 6 + Math.floor(hr * 14), y0 + 9 + Math.floor(tgHash(tx * 1.7, ty * 9.1) * 14), 5, 1, 'rgba(30,20,14,.35)');
  if (tgHash(tx * 3.1, ty * 7.3) > 0.86) tgTuft(ctx, x0 + 10 + Math.floor(tgHash(tx, ty * 2) * 12), y0 + 12, 0.4, 0);
}
function tgDSand(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 3; i++) {
    const rx = tgHash(tx * 4.3 + i * 3.7, ty * 6.1 + i * 1.3), ry = tgHash(tx * 8.1 + i * 1.9, ty * 2.7 + i * 5.3);
    if (rx < 0.7) {
      const yy = y0 + 5 + i * 8 + Math.floor(ry * 4), xx = x0 + 3 + Math.floor(rx * 18), len = 6 + Math.floor(ry * 8);
      tgPx(ctx, xx, yy, len, 1, 'rgba(255,244,214,.34)');
      tgPx(ctx, xx + 2, yy + 1, len - 2, 1, 'rgba(110,88,52,.30)');
    }
  }
  const sh = tgHash(tx * 7.7, ty * 3.1);
  if (sh > 0.84) {
    const sx = x0 + 8 + Math.floor(tgHash(tx * 2.1, ty * 5.3) * 14), sy = y0 + 10 + Math.floor(tgHash(tx * 6.7, ty * 1.9) * 12);
    tgPx(ctx, sx, sy, 2, 2, '#f2e6cf'); tgPx(ctx, sx + 1, sy + 1, 1, 1, '#d9a27a');
  }
  if (sh < 0.1) {
    const sx = x0 + 6 + Math.floor(tgHash(tx * 1.1, ty * 3.3) * 18), sy = y0 + 8 + Math.floor(tgHash(tx * 5.7, ty * 7.9) * 14);
    tgPx(ctx, sx + 1, sy + 1, 3, 1, 'rgba(90,70,40,.4)'); tgPx(ctx, sx, sy, 2, 1, '#9aa6b2'); tgPx(ctx, sx, sy + 1, 2, 1, '#6f7b89');
  }
}
function tgDForest(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 3; i++) {
    const rx = tgHash(tx * 3.3 + i * 4.7, ty * 5.1 + i * 2.9), ry = tgHash(tx * 9.1 + i * 1.3, ty * 2.3 + i * 6.1);
    if (rx < 0.7) {
      const lx = x0 + 4 + Math.floor(rx * 24), ly = y0 + 6 + Math.floor(ry * 22);
      tgPx(ctx, lx, ly, 2, 1, i % 2 ? '#8a6238' : '#6b4a2c'); tgPx(ctx, lx + 1, ly + 1, 1, 1, 'rgba(15,22,18,.35)');
    }
  }
  if (tgHash(tx * 6.7, ty * 3.9) > 0.78) tgFern(ctx, x0 + 8 + Math.floor(tgHash(tx * 2.3, ty * 4.1) * 14), y0 + 10 + Math.floor(tgHash(tx * 7.1, ty * 1.7) * 12));
  if (tgHash(tx * 1.9, ty * 8.3) > 0.9) tgMushroom(ctx, x0 + 12 + Math.floor(tgHash(tx * 3.3, ty * 5.7) * 10), y0 + 14);
  if (tgHash(tx * 4.1, ty * 2.7) > 0.55) tgTuft(ctx, x0 + 4 + Math.floor(tgHash(tx * 9.3, ty * 1.1) * 22), y0 + 10 + Math.floor(tgHash(tx * 5.3, ty * 7.7) * 16), 0.3, 0);
}
function tgDSavanna(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = tgHash(tx * 5.7 + i * 2.9, ty * 3.3 + i * 4.7), ry = tgHash(tx * 1.9 + i * 6.1, ty * 8.3 + i * 1.7);
    if (rx < 0.7) {
      const cxp = x0 + 4 + Math.floor(rx * 24), cyp = y0 + 8 + Math.floor(ry * 20);
      tgPx(ctx, cxp + 1, cyp + 2, 3, 1, 'rgba(20,18,10,.3)');
      tgPx(ctx, cxp, cyp, 1, 3, '#8f8848'); tgPx(ctx, cxp + 1, cyp - 1, 1, 4, '#b3a55c'); tgPx(ctx, cxp + 2, cyp + 1, 1, 2, '#8f8848');
      tgPx(ctx, cxp - 1, cyp + 1, 1, 2, '#a3964f'); tgPx(ctx, cxp + 3, cyp + 2, 1, 1, '#a3964f');
    }
  }
  if (tgHash(tx * 7.1, ty * 5.3) > 0.82) {
    const sx = x0 + 7 + Math.floor(tgHash(tx * 3.7, ty * 1.3) * 16), sy = y0 + 10 + Math.floor(tgHash(tx * 2.1, ty * 9.7) * 12);
    tgPx(ctx, sx, sy, 6, 1, '#5a4326'); tgPx(ctx, sx + 2, sy - 1, 3, 1, '#6e5230');
  }
}
function tgDDesert(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = tgHash(tx * 4.7 + i * 3.1, ty * 5.3 + i * 2.7), ry = tgHash(tx * 7.7 + i * 1.9, ty * 3.1 + i * 4.3);
    const yy = y0 + 7 + i * 12 + Math.floor(ry * 4), xx = x0 + 2 + Math.floor(rx * 10), len = 12 + Math.floor(ry * 10);
    tgPx(ctx, xx, yy, len, 1, 'rgba(255,238,200,.38)');
    tgPx(ctx, xx + 3, yy + 1, len - 4, 1, 'rgba(96,70,38,.34)');
  }
  if (tgHash(tx * 8.3, ty * 2.9) > 0.86) tgShrub(ctx, x0 + 8 + Math.floor(tgHash(tx * 2.3, ty * 6.1) * 14), y0 + 10 + Math.floor(tgHash(tx * 5.1, ty * 3.3) * 10));
  if (tgHash(tx * 1.7, ty * 7.1) > 0.7) {
    const sx = x0 + 6 + Math.floor(tgHash(tx * 3.9, ty * 4.7) * 18), sy = y0 + 8 + Math.floor(tgHash(tx * 6.3, ty * 1.1) * 14);
    tgPx(ctx, sx + 1, sy + 1, 3, 1, 'rgba(70,50,26,.4)'); tgPx(ctx, sx, sy, 2, 1, '#b9a98a'); tgPx(ctx, sx, sy + 1, 2, 1, '#8a7a5e');
  }
}
function tgDSnow(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 3; i++) {
    const rx = tgHash(tx * 3.1 + i * 5.3, ty * 6.7 + i * 2.1), ry = tgHash(tx * 8.9 + i * 1.7, ty * 2.3 + i * 4.9);
    if (rx < 0.6) tgPx(ctx, x0 + 3 + Math.floor(rx * 26), y0 + 5 + Math.floor(ry * 24), 1, 1, '#ffffff');
  }
  const dr = tgHash(tx * 6.1, ty * 3.7);
  if (dr > 0.5) {
    const yy = y0 + 8 + Math.floor(tgHash(tx * 2.7, ty * 5.1) * 16), xx = x0 + 3 + Math.floor(dr * 12);
    tgPx(ctx, xx, yy, 8, 1, 'rgba(120,146,176,.42)');
    tgPx(ctx, xx + 2, yy + 1, 5, 1, 'rgba(236,244,250,.6)');
  }
  if (dr < 0.14) {
    const sx = x0 + 8 + Math.floor(tgHash(tx * 4.1, ty * 1.3) * 12), sy = y0 + 8 + Math.floor(tgHash(tx * 7.3, ty * 2.9) * 12);
    tgPx(ctx, sx, sy, 1, 2, '#7d94ab'); tgPx(ctx, sx + 1, sy + 1, 2, 1, '#7d94ab'); tgPx(ctx, sx + 2, sy + 2, 1, 2, '#93a9bd');
  }
}
function tgDMarsh(ctx, x0, y0, tx, ty) {
  const r = tgHash(tx * 4.3, ty * 7.1);
  if (r > 0.55) {
    const bx = x0 + 4 + Math.floor(tgHash(tx * 2.9, ty * 1.7) * 20), by = y0 + 8 + Math.floor(tgHash(tx * 8.1, ty * 3.3) * 12);
    for (let i = 0; i < 3; i++) {
      const ox = bx + i * 3, hh = 5 + Math.floor(tgHash(tx + i * 3, ty + i * 7) * 4);
      tgPx(ctx, ox + 1, by + 2, 1, hh - 1, 'rgba(10,18,14,.4)');
      tgPx(ctx, ox, by, 1, hh, '#5f7d45'); tgPx(ctx, ox + 1, by + 1, 1, hh - 1, '#47663a');
      if (i === 1) tgPx(ctx, ox, by - 2, 1, 3, '#8a5a34');
    }
  }
  const p = tgHash(tx * 8.7, ty * 2.3);
  if (p > 0.6) {
    const cx = x0 + 6 + Math.floor(tgHash(tx * 3.1, ty * 6.3) * 14), cy = y0 + 10 + Math.floor(tgHash(tx * 5.9, ty * 1.1) * 12);
    tgPx(ctx, cx, cy, 10, 4, 'rgba(20,42,50,.85)'); tgPx(ctx, cx + 2, cy - 1, 6, 1, 'rgba(20,42,50,.85)');
    tgPx(ctx, cx + 1, cy + 1, 4, 1, 'rgba(70,110,116,.75)'); tgPx(ctx, cx + 6, cy + 2, 2, 1, 'rgba(150,196,196,.55)');
  }
}
function tgDTaiga(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 4; i++) {
    const rx = tgHash(tx * 3.7 + i * 4.1, ty * 5.9 + i * 2.3), ry = tgHash(tx * 8.3 + i * 1.7, ty * 2.7 + i * 6.1);
    if (rx < 0.75) {
      const sx = x0 + 3 + Math.floor(rx * 26), sy = y0 + 5 + Math.floor(ry * 24);
      tgPx(ctx, sx, sy, 3, 1, '#3e5a45'); tgPx(ctx, sx + 1, sy, 1, 1, '#587a5c');
    }
  }
  if (tgHash(tx * 6.1, ty * 3.3) > 0.6) tgTuft(ctx, x0 + 5 + Math.floor(tgHash(tx * 1.3, ty * 8.1) * 20), y0 + 10 + Math.floor(tgHash(tx * 7.7, ty * 4.3) * 14), 0.35, 0);
}
function tgDTundra(ctx, x0, y0, tx, ty) {
  for (let i = 0; i < 2; i++) {
    const rx = tgHash(tx * 5.3 + i * 2.7, ty * 3.9 + i * 4.3), ry = tgHash(tx * 1.9 + i * 6.7, ty * 8.1 + i * 1.3);
    if (rx < 0.6) {
      const sx = x0 + 4 + Math.floor(rx * 24), sy = y0 + 6 + Math.floor(ry * 22);
      tgPx(ctx, sx + 1, sy + 1, 3, 1, 'rgba(20,24,18,.4)'); tgPx(ctx, sx, sy, 2, 1, '#8b93a0'); tgPx(ctx, sx, sy + 1, 2, 1, '#5f6875');
    }
  }
  if (tgHash(tx * 7.3, ty * 2.1) > 0.62) {
    const sx = x0 + 6 + Math.floor(tgHash(tx * 3.1, ty * 5.7) * 16), sy = y0 + 9 + Math.floor(tgHash(tx * 4.9, ty * 1.3) * 14);
    tgPx(ctx, sx, sy, 3, 2, '#8a8a4e'); tgPx(ctx, sx + 1, sy, 1, 1, '#a8a860'); tgPx(ctx, sx + 3, sy + 1, 2, 1, '#6f7040');
  }
}
function tgDRock(ctx, x0, y0, tx, ty) {
  const r = tgHash(tx * 3.3, ty * 6.1);
  if (r > 0.45) {
    const sx = x0 + 5 + Math.floor(tgHash(tx * 1.7, ty * 8.3) * 18), sy = y0 + 6 + Math.floor(tgHash(tx * 7.1, ty * 2.9) * 16);
    tgPx(ctx, sx, sy, 1, 3, '#1a222c'); tgPx(ctx, sx + 1, sy + 3, 2, 1, '#1a222c'); tgPx(ctx, sx + 3, sy + 4, 1, 3, '#1a222c');
    tgPx(ctx, sx + 1, sy, 1, 2, '#6c7a8a');
  }
  if (r < 0.35) {
    const sx = x0 + 6 + Math.floor(tgHash(tx * 5.1, ty * 1.3) * 18), sy = y0 + 8 + Math.floor(tgHash(tx * 2.7, ty * 7.7) * 16);
    tgPx(ctx, sx, sy, 4, 2, '#3e5f3f'); tgPx(ctx, sx + 1, sy, 2, 1, '#5b7f4c'); tgPx(ctx, sx + 4, sy + 1, 1, 1, '#2f4a35');
  }
  if (tgHash(tx * 9.1, ty * 4.3) > 0.7) {
    const sx = x0 + 4 + Math.floor(tgHash(tx * 2.3, ty * 6.7) * 22), sy = y0 + 8 + Math.floor(tgHash(tx * 8.7, ty * 3.1) * 18);
    tgPx(ctx, sx + 1, sy + 2, 5, 1, 'rgba(8,12,18,.4)'); tgPx(ctx, sx, sy, 4, 1, '#93a0ad'); tgPx(ctx, sx, sy + 1, 4, 1, '#6c7a8a');
  }
}
const TG_DETAIL = {
  grass: tgDGrass, dirt: tgDDirt, sand: tgDSand, forest: tgDForest, savanna: tgDSavanna,
  desert: tgDDesert, snow: tgDSnow, marsh: tgDMarsh, taiga: tgDTaiga, tundra: tgDTundra, rock: tgDRock
};

/* --- Agua animada: espuma, crestas, brillos y corriente (3 fotogramas) --- */
function tgCrest(x, y, f, cw, ch, thr, drift, lenMul) {
  const cx = x - f * drift;
  const gx = cx / cw, gy = y / ch;
  const ix = Math.floor(gx), iy = Math.floor(gy);
  const r = tgHash(ix * 1.7 + iy * 0.3, iy * 2.3 + 5);
  if (r < thr) return 0;
  const lx = cx - ix * cw, ly = y - iy * ch;
  const len = (3 + r * 6) * (lenMul || 1), yy = 3 + Math.floor(tgHash(ix * 0.7 + iy * 3.1, 9.2) * 5);
  if (lx < 0 || lx >= len) return 0;
  const arc = Math.round(Math.sin(lx / len * Math.PI) * 1.3);
  if (Math.abs(ly - (yy + arc)) < 0.55) return (1 - lx / len) * 0.7 + 0.3;
  return 0;
}
function tgGlint(x, y, f) {
  const cw = 6, ch = 5;
  const ix = Math.floor(x / cw), iy = Math.floor(y / ch);
  const r = tgHash(ix * 3.1 + iy * 1.7, iy * 2.9 + 11);
  if (r < 0.74) return 0;
  const phase = Math.floor(tgHash(ix + iy * 7, 3.3) * 3);
  if ((f + phase) % 3 !== 0) return 0;
  const gx = ix * cw + Math.floor(tgHash(ix * 1.3, iy * 2.1) * 4), gy = iy * ch + Math.floor(tgHash(ix * 2.7, iy * 1.1) * 3);
  if (y !== gy) return 0;
  const len = r > 0.92 ? 2 : 1;
  if (x >= gx && x < gx + len) return 1;
  return 0;
}
function tgCurrent(x, y, f, dir) {
  const along = ((dir === 'E') ? x : y) - f * 2.4, across = ((dir === 'E') ? y : x);
  const cw = 13, ch = 26;
  const ia = Math.floor(across / cw), ib = Math.floor(along / ch);
  const r = tgHash(ia * 2.3 + ib * 1.1, ib * 3.7 + 7);
  if (r < 0.45) return 0;
  const lc = across - ia * cw, la = along - ib * ch - Math.floor(tgHash(ia * 3.3 + 2.1, 1.1) * 12);
  const len = 9 + r * 12;
  if (la < 0 || la >= len) return 0;
  const off = 2 + Math.floor(tgHash(ia * 1.7 + ib * 4.3, 5.5) * 8);
  const wob = Math.round(Math.sin(la / len * 3.1416) * 0.8);
  const d = Math.abs(lc - (off + wob));
  if (d < 0.6) return la < 1.6 ? 1.15 : 1 - la / len;
  if (d < 1.7) return -0.4;
  return 0;
}
function tgMakeWaterFrames(wt, sdArr, gx0, gy0, flow) {
  const frames = [];
  for (let f = 0; f < 3; f++) {
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    const c = cv.getContext('2d');
    const img = c.createImageData(32, 32), d = img.data;
    const ph = f * 2.0944;
    for (let ly = 0; ly < 32; ly++) {
      for (let lx = 0; lx < 32; lx++) {
        const i = ly * 32 + lx, w = wt[i];
        const gx = gx0 + lx, gy = gy0 + ly;
        let cr = 0, cg = 0, cb = 0, ca = 0;
        if (w === 1) {
          const sd = sdArr[i];
          const reach = 1.1 + 1.2 * Math.cos(ph) + (tgVnoise(gx * 0.33 + 11, gy * 0.33 + 5) - 0.5) * 2.6;
          const gap = tgVnoise(gx * 0.14 + 31, gy * 0.14 + 17);
          if (sd < reach && gap > 0.3) { cr = 228; cg = 242; cb = 242; ca = sd < reach - 1.4 ? 225 : 150; }
          else if (sd < reach + 2.2) { cr = 176; cg = 216; cb = 224; ca = 46; }
          else {
            const crv = tgCrest(gx, gy, f, 13, 11, 0.5, 3, 1);
            if (crv > 0) { cr = 186; cg = 226; cb = 234; ca = crv * 110; }
          }
        } else if (w === 2) {
          const gl = tgGlint(gx, gy, f);
          if (gl > 0) { cr = 150; cg = 208; cb = 228; ca = gl * 170; }
          else {
            const crv = tgCrest(gx, gy, f, 26, 17, 0.6, 2, 1.6);
            if (crv > 0) { cr = 104; cg = 160; cb = 188; ca = crv * 70; }
          }
        } else if (w === 3) {
          const cur = tgCurrent(gx, gy, f, flow || 'S');
          if (cur > 0) { cr = 178; cg = 220; cb = 232; ca = cur * 120; }
          else if (cur < 0) { cr = 8; cg = 28; cb = 44; ca = (-cur) * 110; }
          else {
            const g = tgGlint(gx, gy, f);
            if (g > 0) { cr = 150; cg = 205; cb = 222; ca = g * 115; }
          }
        }
        if (ca > 0) { d[i * 4] = cr; d[i * 4 + 1] = cg; d[i * 4 + 2] = cb; d[i * 4 + 3] = tgClamp(Math.round(ca), 0, 255); }
      }
    }
    c.putImageData(img, 0, 0);
    frames.push(cv);
  }
  return frames;
}

function tgShoreDistance(lx, ly, nb) {
  const px = lx + 0.5, py = ly + 0.5;
  let best = 999;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      const nid = nb[(dy + 1) * 3 + (dx + 1)];
      if (TER[nid].kind === 'water') continue;
      const x0 = dx * 32, x1 = x0 + 32, y0 = dy * 32, y1 = y0 + 32;
      const ddx = Math.max(x0 - px, 0, px - x1);
      const ddy = Math.max(y0 - py, 0, py - y1);
      const dist = Math.sqrt(ddx * ddx + ddy * ddy);
      if (dist < best) best = dist;
    }
  }
  return best;
}
function tgRiverFlow(nb) {
  if (TER[nb[5]].wt === 3 || TER[nb[3]].wt === 3) return 'E';
  return 'S';
}

const tgTileCache = new Map();
const TG_TILE_MAX = 700;
function tgGetTile(id, tx, ty, nb, tempC) {
  const tC = tempC === undefined ? 10 : tempC;
  const cold = (id === 'rock' && tC <= -2) ? 1 : 0;
  const key = id + ':' + tx + ':' + ty + ':' + cold + ':' + nb.join('');
  const hit = tgTileCache.get(key);
  if (hit) {
    tgTileCache.delete(key);
    tgTileCache.set(key, hit);
    return hit;
  }
  const T = TER[id];
  const cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  const c = cv.getContext('2d');
  const img = c.createImageData(32, 32), d = img.data;
  const entry = { cv: cv, frames: null };
  const gx0 = tx * 32, gy0 = ty * 32;
  if (T.kind === 'water') {
    const wt = new Uint8Array(1024), sdArr = new Float32Array(1024);
    for (let ly = 0; ly < 32; ly++) {
      for (let lx = 0; lx < 32; lx++) {
        const i = ly * 32 + lx, gx = gx0 + lx, gy = gy0 + ly;
        const wx = gx + (tgFbm(gx * 0.045 + 3.1, gy * 0.045 + 7.7, 2) - 0.5) * 15 + (tgVnoise(gx * 0.13 + 9.2, gy * 0.13 + 4.4) - 0.5) * 5;
        const wy = gy + (tgFbm(gx * 0.045 + 41.3, gy * 0.045 + 19.7, 2) - 0.5) * 15 + (tgVnoise(gx * 0.13 + 27.6, gy * 0.13 + 11.8) - 0.5) * 5;
        let ox = Math.floor(wx / 32) - tx, oy = Math.floor(wy / 32) - ty;
        if (ox < -1) ox = -1; else if (ox > 1) ox = 1;
        if (oy < -1) oy = -1; else if (oy > 1) oy = 1;
        const idA = nb[(oy + 1) * 3 + (ox + 1)];
        const sd = tgShoreDistance(lx, ly, nb);
        sdArr[i] = sd;
        let col;
        if (TER[idA].kind !== 'water') {
          col = tgTerrainColor(idA, gx, gy, tC);
          if (sd < 2.2) { const k = sd < 1.0 ? 0.84 : 0.92; col = [col[0] * k * 0.94, col[1] * k * 0.99, col[2] * k * 1.1]; }
          wt[i] = 0;
        } else {
          wt[i] = T.wt === 3 ? 3 : (sd < 30 ? 1 : 2);
          col = tgWaterColor(T, sd, gx, gy);
        }
        d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    entry.frames = tgMakeWaterFrames(wt, sdArr, gx0, gy0, T.wt === 3 ? tgRiverFlow(nb) : null);
  } else {
    for (let ly = 0; ly < 32; ly++) {
      for (let lx = 0; lx < 32; lx++) {
        const i = ly * 32 + lx, gx = gx0 + lx, gy = gy0 + ly;
        const wx = gx + (tgFbm(gx * 0.045 + 3.1, gy * 0.045 + 7.7, 2) - 0.5) * 15 + (tgVnoise(gx * 0.13 + 9.2, gy * 0.13 + 4.4) - 0.5) * 5;
        const wy = gy + (tgFbm(gx * 0.045 + 41.3, gy * 0.045 + 19.7, 2) - 0.5) * 15 + (tgVnoise(gx * 0.13 + 27.6, gy * 0.13 + 11.8) - 0.5) * 5;
        let ox = Math.floor(wx / 32) - tx, oy = Math.floor(wy / 32) - ty;
        if (ox < -1) ox = -1; else if (ox > 1) ox = 1;
        if (oy < -1) oy = -1; else if (oy > 1) oy = 1;
        const idA = nb[(oy + 1) * 3 + (ox + 1)];
        const fx = wx - (tx + ox) * 32, fy = wy - (ty + oy) * 32;
        const eW = fx, eE = 32 - fx, eN = fy, eS = 32 - fy;
        let dE = Math.min(eW, eE, eN, eS), nid = idA;
        if (dE === eW) nid = ox > -1 ? nb[(oy + 1) * 3 + ox] : idA;
        else if (dE === eE) nid = ox < 1 ? nb[(oy + 1) * 3 + ox + 2] : idA;
        else if (dE === eN) nid = oy > -1 ? nb[oy * 3 + (ox + 1)] : idA;
        else nid = oy < 1 ? nb[(oy + 2) * 3 + (ox + 1)] : idA;
        let col;
        if (TER[idA].kind === 'water') {
          const sd = tgShoreDistance(lx, ly, nb);
          col = tgWaterColor(TER[idA], sd, gx, gy);
        } else {
          col = tgTerrainColor(idA, gx, gy, tC);
          const tB = TER[nid];
          if (nid !== idA && tB.kind !== 'water' && dE < 12) {
            const wA = tgClamp((12 - dE) / 5, 0, 1);
            const dW = dE + ((tgVnoise(gx * 0.17 + 11.3, gy * 0.17 + 7.9) - 0.5) * 13 + (tgVnoise(gx * 0.5 + 3.1, gy * 0.5 + 9.4) - 0.5) * 3) * wA;
            if (dW < 0) col = tgTerrainColor(nid, gx, gy, tC);
          }
          if (dE < 2.2 && TER[nid].kind === 'water') {
            const dR = dE + (tgVnoise(gx * 0.3 + 21.1, gy * 0.3 + 4.4) - 0.5) * 3.4;
            const k = dR < 1.0 ? 0.84 : 0.92;
            col = [col[0] * k * 0.94, col[1] * k * 0.99, col[2] * k * 1.1];
          }
        }
        d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; d[i * 4 + 3] = 255;
      }
    }
    c.putImageData(img, 0, 0);
    if (id === 'rock') {
      mtnRockDetail(c, 0, 0, tx, ty, tC);
    } else if (id === 'tundra') {
      mtnTundraDetail(c, 0, 0, tx, ty);
    } else {
      const det = T.det ? TG_DETAIL[T.det] : null;
      if (det) det(c, 0, 0, tx, ty);
    }
  }
  tgTileCache.set(key, entry);
  if (tgTileCache.size > TG_TILE_MAX) tgTileCache.delete(tgTileCache.keys().next().value);
  return entry;
}

function tgNeighborIds(grid, row, col) {
  const ids = [];
  const maxR = grid.length - 1, maxC = grid[0].length - 1;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const r = Math.max(0, Math.min(maxR, row + 1 + dy));
      const c = Math.max(0, Math.min(maxC, col + 1 + dx));
      // tgTerrainGrid: misma grilla que grid pero con el terreno ya resuelto
      // (incluye el bosque de Lórien); se arma junto con el buffer de suelo.
      ids.push(tgTerrainGrid ? tgTerrainGrid[r][c] : tgTerrainId(grid[r][c]));
    }
  }
  return ids;
}

let tgGroundKey = '';
let tgGroundCanvas = null;
let tgTerrainGrid = null;

/* Árbol o arbusto decorativo del bosque de Lórien (lorienForest.js).
   t.bx / t.by: base del tronco en tiles locales; lx / ly: tile de la celda.
   Los sprites de vegetación del juego se dibujan con la base sobre el borde
   inferior del tile (caja medida: x 0..0.97·s, y -0.22·s..1.0·s), así que la
   base (X, Y) pide x0 = X - 0.25·S (tronco al centro) e y0 = Y - S. */
function lorienTreeBox(screenX, screenY, tileSize, t) {
  const S = tileSize * t.sc;
  const X = screenX + (t.bx - t.lx) * tileSize;
  const Y = screenY + (t.by - t.ly) * tileSize;
  return { S: S, X: X, Y: Y, x0: X - 0.25 * S, x1: X + 0.72 * S, y0: Y - S };
}
/* Caja del personaje en pantalla (drawCharacterAppearance lo apoya en el
   centro: x w/2 ± 0.5·tile, y de h/2 - 0.72·tile a h/2 + 0.28·tile). */
function lorienPlayerBox(tileSize, w, h) {
  return { x0: w / 2 - 0.5 * tileSize, x1: w / 2 + 0.5 * tileSize, y0: h / 2 - 0.72 * tileSize, y1: h / 2 + 0.28 * tileSize };
}
function lorienBoxesOverlap(a, b) {
  return !(a.x1 <= b.x0 || a.x0 >= b.x1 || a.y1 <= b.y0 || a.y0 >= b.y1);
}
function drawLorienTree(ctx, screenX, screenY, tileSize, t, w, h) {
  const box = lorienTreeBox(screenX, screenY, tileSize, t);
  const x0 = box.x0, y0 = box.y0;
  // Revelado: si el árbol queda delante del jugador (su base más abajo que sus
  // pies) y la copa lo tapa, se dibuja translúcido. Los arbustos son bajos y el
  // jugador se dibuja encima, así que no hace falta.
  let fade = 1;
  if (t.key !== 'bush' && w && h) {
    const pb = lorienPlayerBox(tileSize, w, h);
    if (box.Y > pb.y1 && lorienBoxesOverlap({ x0: box.x0, x1: box.x1, y0: box.y0, y1: box.Y }, pb)) fade = 0.5;
  }
  if (fade < 1) { ctx.save(); ctx.globalAlpha *= fade; }
  if (t.key === 'bush') drawBerryBush(ctx, x0, y0, box.S, true);
  else if (t.key === 'birch') drawBirch(ctx, x0, y0, box.S);
  else drawBigTree(ctx, x0, y0, box.S, t.key === 'beech');
  if (fade < 1) ctx.restore();
}
/**
 * Renderiza el Sector Local reutilizando la grilla de tiles y el minimapa
 * cuando el jugador permanece en el mismo tile.
 */
export function renderLocalSector(canvas, ctx, state, minimapCanvas) {
  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  const tileSize = Math.round(TILE_PX * state.localZoom);
  const cols = Math.ceil(w / tileSize) + 4;
  const rows = Math.ceil(h / tileSize) + 4;

  const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
  const px = state.player.x;
  const py = state.player.y;
  let visPx = px;
  let visPy = py;
  if (typeof state.player.moveAnimStart === 'number') {
    const pT = Math.min(1, Math.max(0, (nowMs - state.player.moveAnimStart) / (state.player.moveAnimMs || 150)));
    if (pT < 1 && typeof state.player.renderFromX === 'number' && typeof state.player.renderFromY === 'number') {
      visPx = state.player.renderFromX + (px - state.player.renderFromX) * pT;
      visPy = state.player.renderFromY + (py - state.player.renderFromY) * pT;
    }
  }
  const startTx = Math.floor(visPx - cols / 2);
  const startTy = Math.floor(visPy - rows / 2);
  const offsetX = w / 2 - (visPx - startTx) * tileSize - tileSize / 2;
  const offsetY = h / 2 - (visPy - startTy) * tileSize - tileSize / 2;

  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#070b12';
  ctx.fillRect(0, 0, w, h);

  const solar = state.showDayNight
    ? getSolarState(state.player.coord.lat, state.player.coord.lon, state.worldMinutes)
    : { daylight: 1, twilight: 0 };
  const isNight = state.showDayNight && solar.daylight < 0.55;

  // Isla propia: mar abierto lejos de los pueblos, tiene precedencia sobre cualquier otro layout.
  const islandLayout = getIslandLayout(state.island, state.localOrigin, state.player.coord.lat, state.player.coord.lon, state.player.subFloor || 0, state.totalMinutes, state.mounts);
  const townLayout = islandLayout
    || (state.showFactions
      ? (getTownLayout(factionState.settlements, state.localOrigin, state.player.coord.lat, state.player.coord.lon, state.player.subFloor || 0)
        || getEndgameLayout(state.localOrigin, state.player.coord.lat, state.player.coord.lon, state.player.subFloor || 0))
      : null);
  const isUnderground = Boolean(townLayout && townLayout.isUnderground);
  const revealedBuildings = getRevealedBuildingIds(townLayout, px, py);
  const pierInfo = state.viewMode === 'local' ? getAnchoredPierTiles(state.anchoredShip, state.localOrigin) : null;
  // Bosque de Lórien (sólo pueblo élfico en superficie): suelo de bosque, sendero
  // y árboles decorativos alrededor. null en cualquier otro lugar.
  const lorienForest = townLayout && !isUnderground ? getLorienForest(townLayout) : null;

  // Edificios visibles con su techo (se dibujan por edificio, no por tile, y
  // ordenados de norte a sur para que el alero de uno tape al de atrás)
  const roofList = [];
  if (townLayout && townLayout.buildings && townLayout.buildings.length && !isUnderground) {
    for (const b of townLayout.buildings) {
      const bx = Math.floor(offsetX + (townLayout.anchorTx + b.rx[0] - startTx) * tileSize);
      const by = Math.floor(offsetY + (townLayout.anchorTy + b.ry[0] - startTy) * tileSize);
      const bw = (b.rx[1] - b.rx[0] + 1) * tileSize;
      const bh = (b.ry[1] - b.ry[0] + 1) * tileSize;
      if (bx + bw < -tileSize * 2 || by + bh < -tileSize * 4 || bx > w + tileSize * 2 || by > h + tileSize * 3) continue;
      roofList.push({ b, bx, by });
    }
    roofList.sort((a, b) => (a.b.ry[1] - b.b.ry[1]) || (a.b.rx[0] - b.b.rx[0]));
  }

  const structMap = new Map();
  const villagerList = [];
  if (state.showFactions) {
    const layout = getLocalSettlementData(state.localOrigin, state.player.coord.lat, state.player.coord.lon);
    if (layout) {
      for (const st of layout.structures) structMap.set(`${st.tx},${st.ty}`, st);
      for (const v of layout.villagers) villagerList.push(v);
    }
    if (townLayout && townLayout.villagers) {
      for (const v of townLayout.villagers) villagerList.push(v);
    }
  }

  const faunaList = state.showFauna ? getVisibleFauna(state.localOrigin, px, py, townLayout) : [];

  const gridKey = `${startTx}:${startTy}:${cols}:${rows}:${state.localOrigin.lat.toFixed(5)}:${state.localOrigin.lon.toFixed(5)}`;
  if (gridKey !== cachedGridKey || !cachedGrid) {
    cachedGridKey = gridKey;
    cachedGrid = [];
    for (let row = -1; row <= rows; row++) {
      const ty = startTy + row;
      const rowArr = [];
      for (let col = -1; col <= cols; col++) {
        const tx = startTx + col;
        const { lat, lon } = metersToLatLon(
          state.localOrigin.lat,
          state.localOrigin.lon,
          tx * TILE_METERS,
          -ty * TILE_METERS
        );
        const t = sampleLocalTile(lat, lon);
        t.z = metersToZLevel(t.meters);
        rowArr.push(t);
      }
      cachedGrid.push(rowArr);
    }
  }
  const grid = cachedGrid;

  // 1. Suelo pixel art: buffer estático (se reconstruye solo al cambiar la grilla visible)
  const reduceMotion = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pierKey = pierInfo ? `${pierInfo.shipTx},${pierInfo.shipTy}` : '';
  const townKey = townLayout ? `${townLayout.tiles.size}:${townLayout.isUnderground ? 1 : 0}:${state.player.subFloor || 0}:${townLayout.version || 0}:${townLayout.island ? 1 : 0}` : 'wild';
  const lorKey = lorienForest ? `${lorienForest.ax},${lorienForest.ay}:${lorienForest.pts.length}:${lorienForest.fx1}` : '';
  const groundKey = `${gridKey}|${w}x${h}|${tileSize}|${townKey}|${pierKey}|${lorKey}|${state.showFactions ? 1 : 0}`;
  const bw = (cols + 2) * tileSize, bh = (rows + 2) * tileSize;
  if (groundKey !== tgGroundKey || !tgGroundCanvas) {
    tgGroundKey = groundKey;
    if (!tgGroundCanvas) tgGroundCanvas = document.createElement('canvas');
    if (tgGroundCanvas.width !== bw || tgGroundCanvas.height !== bh) { tgGroundCanvas.width = bw; tgGroundCanvas.height = bh; }
    const g = tgGroundCanvas.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.clearRect(0, 0, bw, bh);
    // 1ª pasada: terreno resuelto de cada tile de la grilla (con el bosque de Lórien)
    tgTerrainGrid = [];
    for (let row = -1; row <= rows; row++) {
      const ty = startTy + row;
      const terrRow = [];
      tgTerrainGrid.push(terrRow);
      for (let col = -1; col <= cols; col++) {
        const tx = startTx + col;
        const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
        const pTile = pierInfo ? pierInfo.tiles.get(`${tx},${ty}`) : null;
        const tile = grid[row + 1][col + 1];
        let terrainId = tgTerrainId(tile);
        // Isla propia: las tiles de tierra/muelle cuentan como terreno firme para que
        // el agua vecina dibuje orilla orgánica y espuma (tgNeighborIds usa esta grilla).
        if (tTile && tTile.island) {
          terrainId = (tTile.floorType === 'island_sand' || tTile.floorType === 'pier') ? 'sand' : 'grass';
        }
        if (lorienForest && !tTile && !(pTile && pTile.isPier)) {
          const ov = lorienForestTerrain(lorienForest, tx, ty, tile);
          if (ov) terrainId = ov;
        }
        terrRow.push(terrainId);
      }
    }
    // 2ª pasada: pintado del buffer
    for (let row = -1; row <= rows; row++) {
      const ty = startTy + row;
      for (let col = -1; col <= cols; col++) {
        const tx = startTx + col;
        const bx = (col + 1) * tileSize, by = (row + 1) * tileSize;
        const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
        const pTile = pierInfo ? pierInfo.tiles.get(`${tx},${ty}`) : null;
        const tile = grid[row + 1][col + 1];
        const terrainId = tgTerrainGrid[row + 1][col + 1];
        if (tTile) {
          drawTownFloor(g, bx, by, tileSize, tTile.floorType, tx, ty);
        } else if (pTile && pTile.isPier) {
          drawTownFloor(g, bx, by, tileSize, 'pier', tx, ty);
        } else if (isUnderground) {
          g.fillStyle = (tx + ty) % 2 === 0 ? '#181412' : '#1c1816';
          g.fillRect(bx, by, tileSize + 1, tileSize + 1);
        } else {
          const entry = tgGetTile(terrainId, tx, ty, tgNeighborIds(grid, row, col), tile.tempC);
          g.drawImage(entry.cv, bx, by, tileSize, tileSize);
        }
      }
    }
  }
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tgGroundCanvas, Math.floor(offsetX - tileSize), Math.floor(offsetY - tileSize));

  // 1b. Agua animada (3 fotogramas), grilla, destino y selección sobre el buffer
  const waterFrame = reduceMotion ? 0 : Math.floor(nowMs / 460) % 3;
  for (let row = 0; row < rows; row++) {
    const ty = startTy + row;
    const screenY = Math.floor(offsetY + row * tileSize);
    for (let col = 0; col < cols; col++) {
      const tx = startTx + col;
      const screenX = Math.floor(offsetX + col * tileSize);
      const tile = grid[row + 1][col + 1];
      const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
      const pTile = pierInfo ? pierInfo.tiles.get(`${tx},${ty}`) : null;
      if (!tTile && !(pTile && pTile.isPier) && !isUnderground) {
        const id = tgTerrainId(tile);
        if (TER[id].kind === 'water') {
          const entry = tgGetTile(id, tx, ty, tgNeighborIds(grid, row, col), tile.tempC);
          if (entry.frames) ctx.drawImage(entry.frames[waterFrame], screenX, screenY, tileSize, tileSize);
        }
      }
      if (state.showGrid && tileSize >= 20) {
        ctx.strokeStyle = 'rgba(0,0,0,0.08)';
        ctx.lineWidth = 1;
        ctx.strokeRect(screenX + 0.5, screenY + 0.5, tileSize, tileSize);
      }
      if (state.player.walkTarget && state.player.walkTarget.tx === tx && state.player.walkTarget.ty === ty) {
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX + 2, screenY + 2, tileSize - 4, tileSize - 4);
      }
      if (state.player.lookTile && state.player.lookTile.tx === tx && state.player.lookTile.ty === ty) {
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 2;
        ctx.strokeRect(screenX + 2, screenY + 2, tileSize - 4, tileSize - 4);
      }
    }
  }

  // 1d. Modo construcción de la isla propia: zona edificable dorada y casilla apuntada
  if (state.buildMode && townLayout && townLayout.island) {
    const pulse = reduceMotion ? 0.5 : 0.45 + 0.25 * Math.sin(nowMs / 220);
    ctx.save();
    ctx.lineWidth = 1;
    for (let row = 0; row < rows; row++) {
      const ty = startTy + row;
      const screenY = Math.floor(offsetY + row * tileSize);
      for (let col = 0; col < cols; col++) {
        const tx = startTx + col;
        const tTile = townLayout.tiles.get(`${tx},${ty}`);
        if (!tTile || !tTile.island || !tTile.islandZone) continue;
        const screenX = Math.floor(offsetX + col * tileSize);
        ctx.fillStyle = 'rgba(250,204,21,0.07)';
        ctx.fillRect(screenX, screenY, tileSize, tileSize);
        ctx.strokeStyle = 'rgba(250,204,21,0.22)';
        ctx.strokeRect(screenX + 0.5, screenY + 0.5, tileSize - 1, tileSize - 1);
      }
    }
    const bt = state.buildTarget;
    if (bt) {
      const bx = Math.floor(offsetX + (bt.tx - startTx) * tileSize);
      const by = Math.floor(offsetY + (bt.ty - startTy) * tileSize);
      const ok = state.buildTargetOk !== false;
      ctx.fillStyle = ok ? 'rgba(250,204,21,0.16)' : 'rgba(248,113,113,0.16)';
      ctx.fillRect(bx, by, tileSize, tileSize);
      ctx.strokeStyle = ok ? `rgba(253,224,71,${pulse + 0.35})` : `rgba(248,113,113,${pulse + 0.35})`;
      ctx.lineWidth = 3;
      ctx.strokeRect(bx + 1.5, by + 1.5, tileSize - 3, tileSize - 3);
    }
    ctx.restore();
  }

  // 2. Pasada Y-Sorted 2.5D: Paredes de relieve + Fauna + Flora + Personaje
  let playerDrawn = false;
  // Árboles decorativos del bosque de Lórien que quedan delante del techo de un
  // edificio (se dibujan después del pase de techos, en su orden de fila).
  const lorienFrontTrees = [];

  // 1c. Sombra proyectada de los edificios sobre la calle (va antes de la gente
  // para que nadie quede tapado por la sombra)
  for (let i = 0; i < roofList.length; i++) {
    const r = roofList[i];
    if (revealedBuildings.has(r.b.id)) continue;
    drawTownBuildingRoofShadow(ctx, r.bx, r.by, tileSize, r.b);
  }

  // Campamento propio: tiles de carpa/baúl/fogata relativos al sector local actual.
  const baseTiles = !isUnderground && isBaseBuilt(state.base) ? getBaseTiles(state.base, state.localOrigin) : null;
  const baseFireFrame = reduceMotion ? 0 : Math.floor(nowMs / 180) % 3;
  for (let row = 0; row < rows; row++) {
    const ty = startTy + row;
    const screenY = Math.floor(offsetY + row * tileSize);

    for (let col = 0; col < cols; col++) {
      const tx = startTx + col;
      const screenX = Math.floor(offsetX + col * tileSize);
      const tile = grid[row + 1][col + 1];
      const north = grid[row][col + 1];
      const south = grid[row + 2][col + 1];
      const west = grid[row + 1][col];
      const east = grid[row + 1][col + 2];

      if (!isUnderground && tile.elev > 0) {
        if (tile.z < south.z) {
          drawMountainReliefFace(ctx, screenX, screenY, tileSize, tile.tempC, tx, south.z - tile.z);
        }
        if (tile.z < east.z) drawMountainEdge(ctx, screenX, screenY, tileSize, 'east', tx, ty);
        if (tile.z < west.z) drawMountainEdge(ctx, screenX, screenY, tileSize, 'west', tx, ty);
        if (tile.z < north.z) drawMountainEdge(ctx, screenX, screenY, tileSize, 'north', tx, ty);
      }

      const struct = structMap.get(`${tx},${ty}`);
      if (struct) {
        drawSettlementStructure(ctx, screenX, screenY, tileSize, struct);
      }



      const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
      if (tTile) {
        if (tTile.wall || tTile.door) {
          drawTownWall(ctx, screenX, screenY, tileSize, tTile.door, tTile.wallStyle, tx, Boolean(tTile.window));
        }
        if (tTile.prop && tTile.prop !== 'ship_bow') {
          if (tTile.prop === 'mountain_wall') {
            const esMacizo = (nx, ny) => {
              const q = townLayout.tiles.get(`${nx},${ny}`);
              return !!(q && q.prop === 'mountain_wall');
            };
            drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop, tx, ty,
              [esMacizo(tx, ty - 1), esMacizo(tx, ty + 1), esMacizo(tx + 1, ty), esMacizo(tx - 1, ty)],
              tile.tempC);
          } else if (tTile.prop.indexOf('corral_') === 0) {
            const qProp = (nx, ny) => {
              const z = townLayout.tiles.get(`${nx},${ny}`);
              return z ? z.prop : null;
            };
            drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop, tx, ty,
              [qProp(tx, ty - 1), qProp(tx, ty + 1), qProp(tx + 1, ty), qProp(tx - 1, ty)],
              tile.tempC);
          } else if (tTile.prop.indexOf('island_corral_') === 0 || tTile.prop.indexOf('island_den_') === 0 || tTile.prop.indexOf('island_laguna_') === 0) {
            const qProp = (nx, ny) => {
              const z = townLayout.tiles.get(`${nx},${ny}`);
              return z ? z.prop : null;
            };
            drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop, tx, ty,
              [qProp(tx, ty - 1), qProp(tx, ty + 1), qProp(tx + 1, ty), qProp(tx - 1, ty)],
              tile.tempC);
          } else if (tTile.island) {
            drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop, tx, ty, null, tile.tempC);
          } else {
            drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop);
          }
        }
        // Corral de pasto (fase 5): las monturas guardadas pastan en el patio (celda central).
        if (tTile.islandCorralMounts && tTile.islandCorralMounts.length) {
          drawCorralMountsAt(ctx, screenX, screenY, tileSize, tTile.islandCorralMounts, reduceMotion);
        }
        if (tTile.islandCorralHatch && tTile.islandCorralHatch.length) {
          drawHabitatHatchlingsAt(ctx, screenX, screenY, tileSize, tTile.islandCorralHatch, CORRAL_HATCH_SPOTS, reduceMotion);
        }
        // Criadero (fase 6): arañas domadas y crías no herbívoras en el patio.
        if (tTile.islandDenMounts && tTile.islandDenMounts.length) {
          drawDenMountsAt(ctx, screenX, screenY, tileSize, tTile.islandDenMounts, reduceMotion);
        }
        if (tTile.islandDenHatch && tTile.islandDenHatch.length) {
          drawHabitatHatchlingsAt(ctx, screenX, screenY, tileSize, tTile.islandDenHatch, DEN_HATCH_SPOTS, reduceMotion);
        }
        if (tTile.islandLagunaMounts && tTile.islandLagunaMounts.length) {
          drawLagunaMountsAt(ctx, screenX, screenY, tileSize, tTile.islandLagunaMounts, reduceMotion);
        }
        if (tTile.islandLagunaHatch && tTile.islandLagunaHatch.length) {
          drawHabitatHatchlingsAt(ctx, screenX, screenY, tileSize, tTile.islandLagunaHatch, LAGUNA_HATCH_SPOTS, reduceMotion);
        }
        if (tTile.npc) {
          drawTownNpc(
            ctx,
            screenX + (tTile.npc.visualDx || 0) * tileSize,
            screenY + (tTile.npc.visualDy || 0) * tileSize,
            tileSize,
            tTile.npc
          );
        }
      }

      // Bosque de Lórien: árbol/arbusto decorativo del tile (no es un nodo: no se
      // puede talar ni cosechar). Se dibuja en el orden de la fila; los que quedan
      // delante del techo de un edificio o delante del jugador pasan al pase 2c.
      if (lorienForest && !tTile) {
        const lorCell = lorienForestCell(lorienForest, tx, ty, tile);
        const lorTree = lorCell ? lorCell.tree : null;
        if (lorTree) {
          const lorBox = lorienTreeBox(screenX, screenY, tileSize, lorTree);
          const lorPb = lorienPlayerBox(tileSize, w, h);
          const lorCoversPlayer = lorTree.key !== 'bush' && lorBox.Y > lorPb.y1 &&
            lorienBoxesOverlap({ x0: lorBox.x0, x1: lorBox.x1, y0: lorBox.y0, y1: lorBox.Y }, lorPb);
          if (lorTree.front || lorCoversPlayer) {
            lorienFrontTrees.push({ sx: screenX, sy: screenY, t: lorTree, tx: tx, ty: ty, tile: tile });
          } else {
            drawLorienTree(ctx, screenX, screenY, tileSize, lorTree, w, h);
          }
        }
      }

      // Campamento propio (base): carpa, baúl y fogata en su tile, en el orden de la fila.
      if (baseTiles) {
        if (tx === baseTiles.tent.tx && ty === baseTiles.tent.ty) {
          drawBaseTent(ctx, screenX, screenY, tileSize, { night: isNight });
        } else if (tx === baseTiles.chest.tx && ty === baseTiles.chest.ty) {
          drawBaseChest(ctx, screenX, screenY, tileSize, { night: isNight });
        } else if (tx === baseTiles.fire.tx && ty === baseTiles.fire.ty) {
          drawBaseFire(ctx, screenX, screenY, tileSize, baseFireFrame, { night: isNight });
        }
      }

      if (!playerDrawn && tx === Math.round(px) && ty === Math.round(py)) {
        const activeAppearance = spritePreviewVariant || state.player.appearance || 'base';
        drawPlayerSprite(ctx, w / 2, h / 2, tileSize, tile, state, isNight, activeAppearance, !!tTile);
        playerDrawn = true;
      }
      // Montura que espera afuera (comprada, capturada o llamada): se dibuja en su tile,
      // en el orden de la fila, mirando al sur. Montada, la dibuja drawPlayerSprite.
      // Solo la montura activa (activeId) que esté afuera: nunca una vieja olvidada.
      if (!isUnderground && state.mounts && Array.isArray(state.mounts.owned)) {
        const outMount = state.mounts.owned.find(m => m && m.id === state.mounts.activeId && m.where === 'out');
        if (outMount && outMount.tx === tx && outMount.ty === ty) {
          drawMountAt(ctx, screenX + tileSize * 0.5, screenY + tileSize * 0.86, tileSize, outMount, 'S');
        }
      }

      if (!isUnderground && !tTile && tile.feature !== 'none') {
        const nodeState = getNodeState(state.inventory, state.worldState, tile, state.totalMinutes);
        switch (tile.feature) {
          case 'tree':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawBigTree(ctx, screenX, screenY, tileSize, tile.tempC < 10);
            break;
          case 'birch':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawBirch(ctx, screenX, screenY, tileSize);
            break;
          case 'swampTree':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawSwampTree(ctx, screenX, screenY, tileSize);
            break;
          case 'acacia':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawAcacia(ctx, screenX, screenY, tileSize);
            break;
          case 'pine':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawBigPine(ctx, screenX, screenY, tileSize, tile.tempC <= 1);
            break;
          case 'palm':
            if (nodeState.depleted && nodeState.chopped) drawStump(ctx, screenX, screenY, tileSize);
            else drawBigPalm(ctx, screenX, screenY, tileSize);
            break;
          case 'cactus':
            drawCactus(ctx, screenX, screenY, tileSize);
            break;
          case 'reeds':
            if (!nodeState.depleted) drawReeds(ctx, screenX, screenY, tileSize);
            break;
          case 'lily':
            // Nenúfares de lagos y lagunas con nombre: hoja flotante y, en algunas, flor.
            drawLilyPad(ctx, screenX, screenY, tileSize, ((tx * 7 + ty * 13) % 5) === 0, (tx * 3 + ty * 5) % 3);
            break;
          case 'berryBush':
            drawBerryBush(ctx, screenX, screenY, tileSize, nodeState.depleted);
            break;
          case 'cotton':
            drawCottonPlant(ctx, screenX, screenY, tileSize, nodeState.depleted);
            break;
          case 'flax':
            drawFlaxPlant(ctx, screenX, screenY, tileSize, nodeState.depleted);
            break;
          case 'mushroom':
            if (!nodeState.depleted) drawMushroom(ctx, screenX, screenY, tileSize);
            break;
          case 'rock':
            if (!nodeState.depleted) drawBoulder(ctx, screenX, screenY, tileSize);
            break;
          case 'cliff_wall':
            drawCliffWall(ctx, screenX, screenY, tileSize, tile.tempC, tx);
            break;
          case 'quarry_rock':
            if (!nodeState.depleted) drawQuarryRock(ctx, screenX, screenY, tileSize);
            break;
          case 'mine_shaft':
            drawMineShaft(ctx, screenX, screenY, tileSize);
            break;
          case 'high_mine':
            if (!nodeState.depleted) drawHighMine(ctx, screenX, screenY, tileSize);
            else drawMineShaft(ctx, screenX, screenY, tileSize);
            break;
          case 'iron_vein':
            drawIronVein(ctx, screenX, screenY, tileSize, nodeState.depleted);
            break;
          case 'spice_bush':
            if (!nodeState.depleted) drawSpiceBush(ctx, screenX, screenY, tileSize);
            break;
          case 'twig':
            if (!nodeState.depleted) drawTwig(ctx, screenX, screenY, tileSize);
            break;
          case 'pebble':
            if (!nodeState.depleted) drawPebble(ctx, screenX, screenY, tileSize);
            break;
        }
      }
    }
  }

  if (!playerDrawn) {
    const centerTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
    const activeAppearance = spritePreviewVariant || state.player.appearance || 'base';
    const centerTown = layout && layout.tiles ? layout.tiles.get(`${state.player.x},${state.player.y}`) : null;
    drawPlayerSprite(ctx, w / 2, h / 2, tileSize, centerTile, state, isNight, activeAppearance, !!centerTown);
  }

  const interpPos = (ent, currX, currY, prevX, prevY) => {
    if (typeof ent.moveAnimStart === 'number' && typeof prevX === 'number' && typeof prevY === 'number') {
      const t = Math.min(1, Math.max(0, (nowMs - ent.moveAnimStart) / (ent.moveAnimMs || 220)));
      if (t < 1) {
        return { x: prevX + (currX - prevX) * t, y: prevY + (currY - prevY) * t };
      }
    }
    return { x: currX, y: currY };
  };

  // Charcos de sangre y cadáveres temporales (debajo de criaturas vivas)
  drawGroundFx(ctx, w, h, tileSize, visPx, visPy, state.groundFx);

  for (let i = 0; i < villagerList.length; i++) {
    const v = villagerList[i];
    const vp = interpPos(v, v.tx, v.ty, v.prevTx, v.prevTy);
    const sx = Math.round(w / 2 + (vp.x - visPx) * tileSize - tileSize / 2);
    const sy = Math.round(h / 2 + (vp.y - visPy) * tileSize - tileSize / 2);
    if (sx < -tileSize || sy < -tileSize || sx > w + tileSize || sy > h + tileSize) continue;
    drawVillagerSprite(ctx, sx, sy, tileSize, v);
  }

  for (let i = 0; i < faunaList.length; i++) {
    const a = faunaList[i];
    const ap = interpPos(a, a.tx, a.ty, a.prevTx, a.prevTy);
    const sx = Math.round(w / 2 + (ap.x - visPx) * tileSize - tileSize / 2);
    const sy = Math.round(h / 2 + (ap.y - visPy) * tileSize - tileSize / 2);
    // Recorte con el borde real del sprite: los dragones y minotauros nuevos (34 a 82 px
    // lógicos, hasta 2,5 tiles) son más altos y anchos que un tile y no deben cortarse
    // cuando asoman por el borde de la pantalla.
    const ext = faunaSpriteExtent(a.species, tileSize);
    const fcx = sx + tileSize * 0.5;
    const fby = sy + tileSize * 0.78 - (a.flying ? tileSize * 0.1625 : 0); // en vuelo el sprite sube
    if (fcx + ext.side < 0 || fcx - ext.side > w || fby + ext.down < 0 || fby - ext.up > h) continue;
    const isTarget = state.player.targetAnimalId === a.id;
    if (isTarget) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      if (ext.side > tileSize * 0.75) {
        // Bicho grande: el marco sigue la silueta en vez de quedar como un cuadradito en los pies.
        const rw = Math.round(ext.side * 1.5);
        ctx.strokeRect(Math.round(fcx - rw / 2), Math.round(fby - ext.up * 0.92), rw, Math.round(ext.up * 0.92 + ext.down + 2));
      } else {
        ctx.strokeRect(sx + 2, sy + 2, tileSize - 4, tileSize - 4);
      }
    }
    // ¿Está sobre agua abierta? (el cardumen y el cuellilargo salvaje se dibujan hundidos)
    let faunaOnWater = false;
    if (a.species === 'fish' || a.species === 'cuellilargo') {
      const gcol = Math.round(ap.x) - startTx + 1;
      const grow = Math.round(ap.y) - startTy + 1;
      const gTile = grid[grow] && grid[grow][gcol];
      faunaOnWater = isOpenWaterTile(gTile);
    }
    drawFaunaSprite(ctx, sx, sy, tileSize, a, isTarget, faunaOnWater);
  }

  // 2a. Barco mercante atracado en el muelle del pueblo (tiles 'V')
  if (townLayout && townLayout.shipTiles && townLayout.shipTiles.length && !isUnderground) {
    const shipFrame = reduceMotion ? 0 : Math.floor(nowMs / 520) % 2;
    for (let i = 0; i < townLayout.shipTiles.length; i++) {
      const st = townLayout.shipTiles[i];
      const sx = Math.floor(offsetX + (st.tx - startTx) * tileSize);
      const sy = Math.floor(offsetY + (st.ty - startTy) * tileSize);
      if (sx < -tileSize * 3 || sx > w + tileSize * 3 || sy < -tileSize * 3 || sy > h + tileSize * 3) continue;
      drawMerchantShip(ctx, sx, sy, tileSize, 'E', shipFrame);
    }
  }

  // 2b. Techos con relieve (se ocultan cuando entrás al edificio)
  for (let i = 0; i < roofList.length; i++) {
    const r = roofList[i];
    if (revealedBuildings.has(r.b.id)) continue;
    drawTownBuildingRoof(ctx, r.bx, r.by, tileSize, r.b);
  }

  // 2c. Bosque de Lórien: árboles que quedan delante del techo de un edificio
  // (al costado este/oeste de las casas) o delante del jugador. Se dibujan tras
  // los techos, ordenados por su base; si uno queda detrás del jugador, se lo
  // redibuja encima para mantener el orden Y.
  if (lorienFrontTrees.length) {
    lorienFrontTrees.sort((a, b) => a.t.by - b.t.by);
    const activeAppearance = spritePreviewVariant || state.player.appearance || 'base';
    const lorPb = lorienPlayerBox(tileSize, w, h);
    for (let i = 0; i < lorienFrontTrees.length; i++) {
      const q = lorienFrontTrees[i];
      drawLorienTree(ctx, q.sx, q.sy, tileSize, q.t, w, h);
      const qb = lorienTreeBox(q.sx, q.sy, tileSize, q.t);
      if (playerDrawn && q.t.key !== 'bush' && qb.Y <= lorPb.y1 &&
          lorienBoxesOverlap({ x0: qb.x0, x1: qb.x1, y0: qb.y0, y1: qb.Y }, lorPb)) {
        drawPlayerSprite(ctx, w / 2, h / 2, tileSize, q.tile, state, isNight, activeAppearance, !!(layout && layout.tiles && layout.tiles.get(`${state.player.x},${state.player.y}`)));
      }
    }
  }
  // 3. Iluminación Día/Noche + farol nocturno
  if (isUnderground) {
    ctx.fillStyle = 'rgba(10, 8, 6, 0.36)';
    ctx.fillRect(0, 0, w, h);
    const grad = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, 220);
    grad.addColorStop(0, 'rgba(251, 146, 60, 0.20)');
    grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(w / 2 - 220, h / 2 - 220, 440, 440);
  } else if (state.showDayNight && solar.daylight < 0.98) {
    const nightAlpha = (1 - solar.daylight) * 0.62;
    ctx.fillStyle = `rgba(8, 14, 34, ${nightAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    if (solar.twilight > 0.1) {
      ctx.fillStyle = `rgba(249, 115, 22, ${(solar.twilight * 0.16).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }

    if (solar.daylight < 0.55) {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, 185);
      grad.addColorStop(0, 'rgba(253, 224, 71, 0.35)');
      grad.addColorStop(1, 'rgba(253, 224, 71, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(w / 2 - 185, h / 2 - 185, 370, 370);
    }
  }

  const centerTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
  const weather = getWeather(state.player.coord.lat, state.player.coord.lon, centerTile, state.worldMinutes, centerTile.elev);
  if (state.showWeather && weather.precipType !== 'none') {
    drawLocalPrecipitation(ctx, w, h, weather);
  }

  // 4. Textos flotantes estilo Tibia sobre el personaje
  if (state.campfire && performance.now() < state.campfire.expiresAt) {
    const fx = Math.floor(w / 2 + (state.campfire.tx - px) * tileSize - tileSize / 2);
    const fy = Math.floor(h / 2 + (state.campfire.ty - py) * tileSize - tileSize / 2);
    const u = tileSize / 16;
    ctx.save();
    ctx.fillStyle = 'rgba(251, 146, 60, 0.25)';
    ctx.beginPath();
    ctx.arc(fx + tileSize / 2, fy + tileSize / 2, tileSize * 1.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(fx + u * 4, fy + u * 10, u * 8, u * 2.5);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(fx + u * 5.5, fy + u * 6, u * 5, u * 5);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(fx + u * 6.5, fy + u * 7, u * 3, u * 3);
    ctx.restore();
  }
  if (Array.isArray(state.localConvoys) && state.localConvoys.length > 0) {
    const frame = Math.floor(performance.now() / 280) % 2;
    for (const lc of state.localConvoys) {
      // Posición fraccionaria (fx/fy) interpolada entre ticks: la caravana avanza de a píxeles, no a saltos de tile.
      let lfx = typeof lc.fx === 'number' ? lc.fx : lc.tx;
      let lfy = typeof lc.fy === 'number' ? lc.fy : lc.ty;
      if (typeof lc.prevFx === 'number' && typeof lc.prevFy === 'number' && typeof lc.stepAt === 'number') {
        const st = Math.min(1, Math.max(0, (nowMs - lc.stepAt) / (lc.stepMs || 75)));
        lfx = lc.prevFx + (lfx - lc.prevFx) * st;
        lfy = lc.prevFy + (lfy - lc.prevFy) * st;
      }
      const cx = Math.round(w / 2 + (lfx - visPx) * tileSize - tileSize / 2);
      const cy = Math.round(h / 2 + (lfy - visPy) * tileSize - tileSize / 2);
      const isShip = lc.kind === 'ship';
      const upright = !isShip && (lc.dir === 'N' || lc.dir === 'S');   // caravana de frente/espaldas: caja 96×156, suelo en y=148
      // El barco mide ~2.5×2.9 tiles, la caravana de costado ~3.75×2.75 y de frente/espaldas ~3×4.9: recorte acorde al tamaño
      const margin = tileSize * (isShip ? 3 : (upright ? 5 : 4));
      if (cx < -margin || cx > w + margin || cy < -margin || cy > h + margin) continue;
      if (isShip) {
        drawMerchantShip(ctx, cx, cy, tileSize, lc.dir, frame);
      } else {
        drawCaravanConvoy(ctx, cx, cy, tileSize, lc.dir, frame);
      }
      ctx.save();
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(11,16,24,0.85)';
      const tag = `${isShip ? '⛵' : '🐴'} → ${lc.toName}`;
      const tw = ctx.measureText(tag).width + 8;
      // La etiqueta va sobre el lomo del sprite, no sobre el tile. La vista de frente/espaldas
      // de la caravana sube ~2.1 tiles desde el tile, así que la etiqueta se corre más arriba.
      const tagY = cy - Math.round(tileSize * (isShip ? 1.25 : (upright ? 2.2 : 1.44))) - 14;
      ctx.fillRect(cx + tileSize / 2 - tw / 2, tagY, tw, 12);
      ctx.fillStyle = isShip ? '#38bdf8' : '#fbbf24';
      ctx.fillText(tag, cx + tileSize / 2, tagY + 9);
      ctx.restore();
    }
  }
  if (pierInfo) {
    const sx = Math.floor(w / 2 + (pierInfo.shipTx - px) * tileSize - tileSize / 2);
    const sy = Math.floor(h / 2 + (pierInfo.shipTy - py) * tileSize - tileSize / 2);
    // El barco amarra mirando hacia el agua: rumbo cardinal según el lado del océano del muelle
    let shipDir = 'E';
    if (state.anchoredShip) {
      const odx = state.anchoredShip.oceanDx ?? 1, ody = state.anchoredShip.oceanDy ?? 0;
      shipDir = odx > 0 ? 'E' : (odx < 0 ? 'W' : (ody >= 0 ? 'S' : 'N'));
    }
    const shipFrame = reduceMotion ? 0 : Math.floor(performance.now() / 520) % 2;
    drawMerchantShip(ctx, sx, sy, tileSize, shipDir, shipFrame);
  }
  drawProjectiles(ctx, w / 2, h / 2, px, py, tileSize, state.projectiles);
  drawFloatingTexts(ctx, w / 2, h / 2 - tileSize * 0.9, state.floatingTexts);

  if (minimapCanvas) {
    renderMinimap(minimapCanvas, state, townLayout);
  }
}

function drawProjectiles(ctx, centerX, centerY, px, py, tileSize, list) {
  if (!list || list.length === 0) return;
  const now = performance.now();
  ctx.save();
  for (let i = list.length - 1; i >= 0; i--) {
    const pr = list[i];
    const t = (now - pr.createdAt) / 200;
    if (t >= 1) {
      list.splice(i, 1);
      continue;
    }
    const sx0 = centerX + (pr.x0 - px) * tileSize;
    const sy0 = centerY + (pr.y0 - py) * tileSize;
    const sx1 = centerX + (pr.x1 - px) * tileSize;
    const sy1 = centerY + (pr.y1 - py) * tileSize;
    const cx = sx0 + (sx1 - sx0) * t;
    const cy = sy0 + (sy1 - sy0) * t;
    const ang = Math.atan2(sy1 - sy0, sx1 - sx0);
    const tailX = cx - Math.cos(ang) * Math.max(10, tileSize * 0.4);
    const tailY = cy - Math.sin(ang) * Math.max(10, tileSize * 0.4);
    ctx.strokeStyle = pr.color || '#fde047';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(tailX, tailY);
    ctx.lineTo(cx, cy);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(cx, cy, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawGroundFx(ctx, w, h, tileSize, visPx, visPy, list) {
  if (!list || list.length === 0) return;
  const now = performance.now();
  ctx.save();
  for (let i = list.length - 1; i >= 0; i--) {
    const fx = list[i];
    if (now >= fx.expiresAt) {
      list.splice(i, 1);
      continue;
    }
    const life = Math.max(1, fx.expiresAt - fx.createdAt);
    const age = (now - fx.createdAt) / life;
    const alpha = fx.kind === 'telegraph'
      ? 1
      : fx.kind === 'corpse'
        ? Math.max(0, 1 - age * age)
        : Math.max(0, 1 - age);
    const sx = w / 2 + (fx.tx - visPx) * tileSize;
    const sy = h / 2 + (fx.ty - visPy) * tileSize;
    if (sx < -tileSize || sy < -tileSize || sx > w + tileSize || sy > h + tileSize) continue;

    ctx.globalAlpha = alpha;
    if (fx.kind === 'telegraph') {
      // Aviso previo en el piso: casilla marcada que late antes del golpe de área (esquivable).
      const pulse = 0.5 + 0.5 * Math.sin(now / 70 + (fx.jitter || 0));
      const pad = tileSize * (0.07 + 0.05 * pulse);
      const x0 = sx + pad, y0 = sy + pad, sz = tileSize - pad * 2;
      ctx.globalAlpha = 0.16 + 0.14 * pulse + age * 0.22;
      ctx.fillStyle = fx.color || '#fb923c';
      ctx.fillRect(x0, y0, sz, sz);
      ctx.globalAlpha = 0.75 + 0.25 * pulse;
      ctx.strokeStyle = fx.color || '#fb923c';
      ctx.lineWidth = Math.max(1.5, tileSize * 0.07);
      ctx.strokeRect(x0 + ctx.lineWidth * 0.5, y0 + ctx.lineWidth * 0.5, sz - ctx.lineWidth, sz - ctx.lineWidth);
      // Cruz central que se cierra: marca el punto de impacto
      ctx.fillStyle = '#fff7ed';
      const cw = Math.max(2, tileSize * 0.1);
      const cl = sz * (0.42 - age * 0.22);
      ctx.fillRect(sx + tileSize * 0.5 - cw * 0.5, sy + tileSize * 0.5 - cl, cw, cl * 2);
      ctx.fillRect(sx + tileSize * 0.5 - cl, sy + tileSize * 0.5 - cw * 0.5, cl * 2, cw);
    } else if (fx.kind === 'blast') {
      // Explosión de fuego (llamarada, bola de fuego, aliento del anciano): cubre toda la casilla
      // marcada y se apaga en medio segundo (las casillas contiguas se leen como una sola llamarada).
      const ccx = sx + tileSize * 0.5, ccy = sy + tileSize * 0.5;
      const pad = tileSize * (0.04 + 0.12 * age);
      const sz = tileSize - pad * 2;
      const grad = ctx.createRadialGradient(ccx, ccy, tileSize * 0.04, ccx, ccy, tileSize * 0.74);
      grad.addColorStop(0, 'rgba(255, 251, 235, 0.95)');
      grad.addColorStop(0.32, 'rgba(254, 215, 170, 0.92)');
      grad.addColorStop(0.6, fx.color || '#fb923c');
      grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(sx + pad, sy + pad, sz, sz);
      // Anillo de choque que se abre desde el borde
      ctx.strokeStyle = 'rgba(254, 240, 138, 0.9)';
      ctx.lineWidth = Math.max(1.5, tileSize * 0.06);
      ctx.strokeRect(sx + pad, sy + pad, sz, sz);
      // Chispas que salen disparadas
      ctx.fillStyle = '#fde68a';
      for (let k = 0; k < 4; k++) {
        const a = (fx.jitter || 0) + k * Math.PI * 0.5;
        const d = tileSize * 0.5 * (0.55 + age * 0.9);
        ctx.fillRect(ccx + Math.cos(a) * d - 1.5, ccy + Math.sin(a) * d - 1.5, 3, 3);
      }
    } else if (fx.kind === 'blood') {
      const rx = tileSize * (0.18 + (1 - age) * 0.08);
      const ry = tileSize * (0.11 + (1 - age) * 0.05);
      ctx.fillStyle = fx.color || 'rgba(153, 27, 27, 0.72)';
      ctx.beginPath();
      ctx.ellipse(sx + Math.cos(fx.jitter) * 3, sy + tileSize * 0.12, rx, ry, fx.jitter * 0.25, 0, Math.PI * 2);
      ctx.fill();
      // salpicadura chica
      ctx.beginPath();
      ctx.ellipse(sx + Math.cos(fx.jitter + 1.2) * tileSize * 0.16, sy + tileSize * 0.05, rx * 0.35, ry * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      // Cadáver: mancha + silueta tumbada simple
      const bodyW = tileSize * 0.42;
      const bodyH = tileSize * 0.22;
      ctx.fillStyle = fx.color || 'rgba(127, 29, 29, 0.75)';
      ctx.beginPath();
      ctx.ellipse(sx, sy + tileSize * 0.1, bodyW * 0.7, bodyH * 0.7, fx.jitter * 0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(30, 20, 20, 0.82)';
      ctx.beginPath();
      ctx.ellipse(sx, sy + tileSize * 0.02, bodyW, bodyH, 0.35 + fx.jitter * 0.05, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(55, 40, 40, 0.9)';
      ctx.beginPath();
      ctx.ellipse(sx - bodyW * 0.55, sy - tileSize * 0.02, bodyW * 0.28, bodyH * 0.55, -0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFloatingTexts(ctx, cx, cy, list) {
  if (!list || list.length === 0) return;
  const now = performance.now();
  ctx.save();
  ctx.textAlign = 'center';

  for (let i = list.length - 1; i >= 0; i--) {
    const ft = list[i];
    const life = ft.combat ? 1600 : 1400;
    const age = (now - ft.createdAt) / life;
    if (age >= 1) {
      list.splice(i, 1);
      continue;
    }
    const rise = ft.combat ? 40 : 28;
    const y = cy - age * rise - i * 14;
    const xJitter = ft.jitterX || 0;
    const fontSize = ft.combat ? 14 : 11;
    ctx.font = `bold ${fontSize}px system-ui, sans-serif`;
    ctx.globalAlpha = Math.max(0, 1 - age * age);
    ctx.fillStyle = '#000';
    ctx.fillText(ft.text, cx + xJitter + 1, y + 1);
    ctx.fillStyle = ft.color || '#fef08a';
    ctx.fillText(ft.text, cx + xJitter, y);
  }
  ctx.restore();
}

function drawLocalPrecipitation(ctx, w, h, weather) {
  ctx.save();
  const isSnow = weather.precipType === 'snow';
  ctx.strokeStyle = isSnow ? 'rgba(241, 245, 249, 0.85)' : 'rgba(147, 197, 253, 0.65)';
  ctx.fillStyle = 'rgba(241, 245, 249, 0.85)';
  ctx.lineWidth = 1.5;

  weatherDrops.forEach(d => {
    const sx = d.x * w;
    const sy = d.y * h;
    if (isSnow) {
      ctx.fillRect(sx, sy, 3, 3);
      d.y += 0.004 * d.speed;
      d.x += weather.wind.u * 0.002;
    } else {
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + weather.wind.u * 6, sy + 12);
      ctx.stroke();
      d.y += 0.018 * d.speed;
      d.x += weather.wind.u * 0.006;
    }
    if (d.y > 1) d.y = 0;
    if (d.x > 1) d.x = 0;
    if (d.x < 0) d.x = 1;
  });
  ctx.restore();
}

function clamp255(v) {
  return v < 0 ? 0 : v > 255 ? 255 : v;
}

function renderMinimap(minimapCanvas, state, townLayout = null) {
  const tx = Math.round(state.player.x);
  const ty = Math.round(state.player.y);
  const subFloor = state.player.subFloor || 0;
  const baseKey = isBaseBuilt(state.base) ? `${state.base.lat.toFixed(5)},${state.base.lon.toFixed(5)}` : '-';
  const layoutKey = townLayout ? `${townLayout.version || 0}:${townLayout.island ? 'i' : (townLayout.townType || 't')}` : '-';
  // Los lugares de monturas especiales ya descubiertos se dibujan en el minimapa: entran en
  // la clave para que el minimapa se redibuje apenas se descubre uno nuevo.
  const sitesFound = foundMountSites(state);
  const sitesKey = sitesFound.length ? sitesFound.map(s => s.id).sort().join(',') : '-';
  const minimapKey = `${tx}:${ty}:${subFloor}:${state.localOrigin.lat.toFixed(5)}:${state.localOrigin.lon.toFixed(5)}:${baseKey}:${layoutKey}:${sitesKey}`;
  if (minimapKey === cachedMinimapKey) return;
  cachedMinimapKey = minimapKey;

  const mCtx = minimapCanvas.getContext('2d');
  const size = 35;
  const half = Math.floor(size / 2);
  if (minimapCanvas.width !== size || minimapCanvas.height !== size) {
    minimapCanvas.width = size;
    minimapCanvas.height = size;
  }
  const img = mCtx.createImageData(size, size);
  const isUnderground = Boolean(townLayout && townLayout.isUnderground);

  for (let py = 0; py < size; py++) {
    const worldTy = ty - half + py;
    for (let px = 0; px < size; px++) {
      const worldTx = tx - half + px;
      const idx = (py * size + px) * 4;
      const tTile = townLayout ? townLayout.tiles.get(`${worldTx},${worldTy}`) : null;
      let r, g, b;

      if (tTile) {
        if (tTile.npc) {
          r = 14; g = 165; b = 233;
        } else if (tTile.islandCorral) {
          if (tTile.islandCorral === 'c') { r = 122; g = 134; b = 70; }
          else { r = 150; g = 105; b = 60; }
        } else if (tTile.islandDen) {
          if (tTile.islandDen === 'c') { r = 104; g = 84; b = 132; }
          else { r = 74; g = 64; b = 96; }
        } else if (tTile.islandLaguna) {
          const wtr = 'w1w2w3w4'.indexOf(tTile.islandLaguna) >= 0;
          if (wtr) { r = 56; g = 132; b = 196; }
          else { r = 196; g = 178; b = 128; }
        } else if (tTile.prop === 'island_fire') {
          r = 249; g = 115; b = 22;
        } else if (tTile.prop === 'island_chest') {
          r = 250; g = 204; b = 21;
        } else if (tTile.prop === 'bed') {
          r = 200; g = 80; b = 80;
        } else if (tTile.prop === 'island_tree' || tTile.prop === 'island_palm') {
          r = 38; g = 84; b = 48;
        } else if (tTile.wall) {
          r = 30; g = 41; b = 59;
        } else if (tTile.buildingId) {
          r = 217; g = 119; b = 6;
        } else if (tTile.floorType === 'pier') {
          r = 146; g = 64; b = 14;
        } else if (tTile.island) {
          if (tTile.floorType === 'island_sand') { r = 200; g = 180; b = 130; }
          else if (tTile.floorType === 'island_grass') { r = 70; g = 110; b = 60; }
          else if (tTile.floorType === 'wood') { r = 130; g = 90; b = 50; }
          else if (tTile.floorType === 'cobble') { r = 120; g = 130; b = 140; }
          else if (tTile.floorType === 'basalt') { r = 60; g = 70; b = 85; }
          else { r = 70; g = 110; b = 60; }
        } else {
          r = 148; g = 163; b = 184;
        }
      } else if (isUnderground) {
        r = 24; g = 20; b = 18;
      } else {
        const { lat, lon } = metersToLatLon(
          state.localOrigin.lat,
          state.localOrigin.lon,
          worldTx * TILE_METERS,
          -worldTy * TILE_METERS
        );
        const tile = sampleLocalTile(lat, lon);
        [r, g, b] = tile.isRiver ? [46, 148, 212] : tile.color;
      }

      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  mCtx.putImageData(img, 0, 0);
  // Pistas del Laberinto de Minotauros: entrada en verde y Altar del Toro en dorado.
  if (townLayout && townLayout.townType === 'labyrinth') {
    const marks = [[townLayout.entryTile, '#4ade80'], [townLayout.altarTile, '#fbbf24']];
    for (const [t, col] of marks) {
      if (!t) continue;
      const mx = t.tx - (tx - half), my = t.ty - (ty - half);
      if (mx >= 0 && my >= 0 && mx < size && my < size) {
        mCtx.fillStyle = col;
        mCtx.fillRect(mx, my, 1, 1);
      }
    }
  }
  // Campamento propio: carpa (lona clara), fogata (naranja) y baúl (dorado) en el minimapa.
  if (isBaseBuilt(state.base)) {
    const bt = getBaseTiles(state.base, state.localOrigin);
    if (bt) {
      const marks = [[bt.tent, '#f5e6c8'], [bt.fire, '#f97316'], [bt.chest, '#facc15']];
      for (const [t, col] of marks) {
        const mx = t.tx - (tx - half), my = t.ty - (ty - half);
        if (mx >= 0 && my >= 0 && mx < size && my < size) {
          mCtx.fillStyle = col;
          mCtx.fillRect(mx, my, 1, 1);
        }
      }
    }
  }
  // Pistas de monturas especiales (sección C, punto 13): los lugares ya descubiertos quedan
  // marcados con una cruz blanca y el punto de color del sitio. Si el lugar está cerca pero
  // fuera de la ventana del minimapa, la misma marca aparece pegada al borde, indicando hacia
  // dónde queda. No se dibujan en interiores ni subterráneos (ahí el minimapa es del plano).
  if (!subFloor && sitesFound.length) {
    const drawSitePin = (cx, cy, col) => {
      const x = Math.max(1, Math.min(size - 2, cx));
      const y = Math.max(1, Math.min(size - 2, cy));
      mCtx.fillStyle = '#ffffff';
      mCtx.fillRect(x, y - 1, 1, 3);
      mCtx.fillRect(x - 1, y, 3, 1);
      mCtx.fillStyle = col || '#fb7185';
      mCtx.fillRect(x, y, 1, 1);
    };
    for (const site of sitesFound) {
      const t = mountSiteTilePos(state, site);
      const dx = t.x - tx;
      const dy = t.y - ty;
      let mx = Math.round(t.x) - (tx - half);
      let my = Math.round(t.y) - (ty - half);
      if (!(mx >= 0 && my >= 0 && mx < size && my < size)) {
        const dist = Math.hypot(dx, dy);
        if (dist <= 0 || dist > 160) continue;
        const k = (half - 1) / Math.max(Math.abs(dx), Math.abs(dy));
        mx = Math.round(half + dx * k);
        my = Math.round(half + dy * k);
      }
      // La marca no puede quedar tapada por el cuadrito amarillo del jugador (3×3 en el centro):
      // si el sitio cae justo debajo o al lado, la marca se corre 3 px hacia su lado.
      if (Math.abs(mx - half) <= 2 && Math.abs(my - half) <= 2) {
        if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) my = half - 3;
        else if (Math.abs(dx) >= Math.abs(dy)) mx = half + (dx >= 0 ? 3 : -3);
        else my = half + (dy >= 0 ? 3 : -3);
      }
      drawSitePin(mx, my, site.color);
    }
  }
  mCtx.fillStyle = '#facc15';
  mCtx.fillRect(half - 1, half - 1, 3, 3);
}
