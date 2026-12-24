import { TILE_METERS, TILE_PX } from './config.js';
import { metersToLatLon } from './coords.js';
import { hash2 } from './noise.js';
import { sampleLocalTile, sampleWorld } from './worldGen.js';
import { getSolarState } from './timeSystem.js';
import { getWeather } from './weather.js';
import { metersToZLevel } from './player.js';
import { getVisibleFauna } from './fauna.js';
import { factionState, getLocalSettlementData } from './factions.js';
import { getRevealedBuildingIds, getTownLayout } from './towns.js';
import { getNodeState } from './inventory.js';
import { getAnchoredPierTiles } from './seaRoutes.js';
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
  drawSpiceBush,
  drawMineShaft,
  drawQuarryRock,
  drawCactus,
  drawFaunaSprite,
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
  drawTownRoof,
  drawTownWall,
  drawVillagerSprite,
  drawCaravanConvoy,
  drawMerchantShip
} from './spriteArt.js';

import { drawCharacterAppearance } from './spriteVariants.js';

const spritePreviewVariant = typeof window !== 'undefined'
  ? new URLSearchParams(window.location.search).get('spritePreview')
  : null;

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

  const townLayout = state.showFactions
    ? getTownLayout(factionState.settlements, state.localOrigin, state.player.coord.lat, state.player.coord.lon, state.player.subFloor || 0)
    : null;
  const isUnderground = Boolean(townLayout && townLayout.isUnderground);
  const revealedBuildings = getRevealedBuildingIds(townLayout, px, py);
  const pierInfo = state.viewMode === 'local' ? getAnchoredPierTiles(state.anchoredShip, state.localOrigin) : null;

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

  // 1. Suelo orgánico pixel art
  for (let row = 0; row < rows; row++) {
    const ty = startTy + row;
    const screenY = Math.floor(offsetY + row * tileSize);

    for (let col = 0; col < cols; col++) {
      const tx = startTx + col;
      const screenX = Math.floor(offsetX + col * tileSize);
      const tile = grid[row + 1][col + 1];
      const north = grid[row][col + 1];

      let [r, g, b] = tile.color;
      if (tile.isRiver) {
        r = 38; g = 136; b = 198;
      }

      const noiseVar = Math.round((hash2(tx * 1.3, ty * 1.3) - 0.5) * 14);
      const zTint = (7 - tile.z) * 5;
      if (tile.isPass) {
        r = Math.round(r * 0.72 + 125 * 0.28);
        g = Math.round(g * 0.72 + 114 * 0.28);
        b = Math.round(b * 0.72 + 96 * 0.28);
      }
      ctx.fillStyle = `rgb(${clamp255(r + noiseVar + zTint)}, ${clamp255(g + noiseVar + zTint)}, ${clamp255(b + noiseVar + zTint)})`;
      ctx.fillRect(screenX, screenY, tileSize + 1, tileSize + 1);

      const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
      const pTile = pierInfo ? pierInfo.tiles.get(`${tx},${ty}`) : null;
      if (tTile) {
        drawTownFloor(ctx, screenX, screenY, tileSize, tTile.floorType);
      } else if (pTile && pTile.isPier) {
        drawTownFloor(ctx, screenX, screenY, tileSize, 'pier');
      } else if (isUnderground) {
        ctx.fillStyle = (tx + ty) % 2 === 0 ? '#181412' : '#1c1816';
        ctx.fillRect(screenX, screenY, tileSize + 1, tileSize + 1);
      } else {
        drawGroundMicroTexture(ctx, screenX, screenY, tileSize, tx, ty, tile);
      }

      if (tile.elev > 0 && north.elev <= 0) {
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(screenX, screenY, tileSize, Math.max(2, Math.floor(tileSize * 0.12)));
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

  // 2. Pasada Y-Sorted 2.5D: Paredes de relieve + Fauna + Flora + Personaje
  const cliffH = Math.max(7, Math.floor(tileSize * 0.36));
  let playerDrawn = false;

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
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(screenX, screenY + tileSize, tileSize + 1, Math.max(4, Math.floor(cliffH * 0.45)));
          ctx.fillStyle = '#44403c';
          ctx.fillRect(screenX, screenY + tileSize - cliffH, tileSize + 1, cliffH);
          ctx.fillStyle = '#67615b';
          ctx.fillRect(screenX, screenY + tileSize - cliffH, tileSize + 1, Math.max(2, Math.floor(cliffH * 0.28)));
          ctx.fillStyle = '#292524';
          ctx.fillRect(screenX, screenY + tileSize - 2, tileSize + 1, 2);
        }
        const bevel = Math.max(2, Math.floor(tileSize * 0.1));
        if (tile.z < east.z) {
          ctx.fillStyle = 'rgba(28, 25, 23, 0.55)';
          ctx.fillRect(screenX + tileSize - bevel, screenY, bevel, tileSize + 1);
        }
        if (tile.z < west.z) {
          ctx.fillStyle = 'rgba(214, 211, 209, 0.35)';
          ctx.fillRect(screenX, screenY, bevel, tileSize + 1);
        }
        if (tile.z < north.z) {
          ctx.fillStyle = 'rgba(214, 211, 209, 0.42)';
          ctx.fillRect(screenX, screenY, tileSize + 1, bevel);
        }
      }

      const struct = structMap.get(`${tx},${ty}`);
      if (struct) {
        drawSettlementStructure(ctx, screenX, screenY, tileSize, struct);
      }



      const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
      if (tTile) {
        if (tTile.wall || tTile.door) {
          drawTownWall(ctx, screenX, screenY, tileSize, tTile.door, tTile.wallStyle);
        }
        if (tTile.prop) {
          drawTownProp(ctx, screenX, screenY, tileSize, tTile.prop);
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

      if (!playerDrawn && tx === Math.round(px) && ty === Math.round(py)) {
        const activeAppearance = spritePreviewVariant || state.player.appearance || 'base';
        drawCharacterAppearance(ctx, w / 2, h / 2, tileSize, state.player, tile, isNight, activeAppearance);
        playerDrawn = true;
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
          case 'berryBush':
            drawBerryBush(ctx, screenX, screenY, tileSize, nodeState.depleted);
            break;
          case 'mushroom':
            if (!nodeState.depleted) drawMushroom(ctx, screenX, screenY, tileSize);
            break;
          case 'rock':
            if (!nodeState.depleted) drawBoulder(ctx, screenX, screenY, tileSize);
            break;
          case 'cliff_wall':
            drawCliffWall(ctx, screenX, screenY, tileSize, tile.tempC);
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
            if (!nodeState.depleted) drawIronVein(ctx, screenX, screenY, tileSize);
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
    drawCharacterAppearance(ctx, w / 2, h / 2, tileSize, state.player, centerTile, isNight, activeAppearance);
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
    if (sx < -tileSize || sy < -tileSize || sx > w + tileSize || sy > h + tileSize) continue;
    const isTarget = state.player.targetAnimalId === a.id;
    if (isTarget) {
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(sx + 2, sy + 2, tileSize - 4, tileSize - 4);
    }
    drawFaunaSprite(ctx, sx, sy, tileSize, a, isTarget);
  }

  // 2b. Techos desmontables estilo Tibia (se ocultan cuando entrás al edificio)
  if (townLayout) {
    for (let row = 0; row < rows; row++) {
      const ty = startTy + row;
      const screenY = Math.floor(offsetY + row * tileSize);
      for (let col = 0; col < cols; col++) {
        const tx = startTx + col;
        const screenX = Math.floor(offsetX + col * tileSize);
        const tTile = townLayout.tiles.get(`${tx},${ty}`);
        if (tTile && tTile.hasRoof && !revealedBuildings.has(tTile.buildingId)) {
          drawTownRoof(ctx, screenX, screenY, tileSize, tTile.roofColor, tTile.isRoofTop);
        }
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
      const cx = Math.floor(w / 2 + (lc.tx - px) * tileSize - tileSize / 2);
      const cy = Math.floor(h / 2 + (lc.ty - py) * tileSize - tileSize / 2);
      if (cx < -tileSize * 2 || cx > w + tileSize * 2 || cy < -tileSize * 2 || cy > h + tileSize * 2) continue;
      if (lc.kind === 'ship') {
        drawMerchantShip(ctx, cx, cy, tileSize, lc.dir, frame);
      } else {
        drawCaravanConvoy(ctx, cx, cy, tileSize, lc.dir, frame);
      }
      ctx.save();
      ctx.font = 'bold 9px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(11,16,24,0.85)';
      const tag = `${lc.kind === 'ship' ? '⛵' : '🐴'} → ${lc.toName}`;
      const tw = ctx.measureText(tag).width + 8;
      ctx.fillRect(cx + tileSize / 2 - tw / 2, cy - 14, tw, 12);
      ctx.fillStyle = lc.kind === 'ship' ? '#38bdf8' : '#fbbf24';
      ctx.fillText(tag, cx + tileSize / 2, cy - 5);
      ctx.restore();
    }
  }
  if (pierInfo) {
    const sx = Math.floor(w / 2 + (pierInfo.shipTx - px) * tileSize - tileSize / 2);
    const sy = Math.floor(h / 2 + (pierInfo.shipTy - py) * tileSize - tileSize / 2);
    const u = tileSize / 16;
    ctx.save();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(sx + u * 2, sy + u * 10, u * 12, u * 4);
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(sx + u * 8, sy + u * 2);
    ctx.lineTo(sx + u * 13, sy + u * 9.5);
    ctx.lineTo(sx + u * 8, sy + u * 9.5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(sx + u * 7.5, sy + u * 2, u * 1, u * 8);
    ctx.restore();
  }
  drawProjectiles(ctx, w / 2, h / 2, px, py, tileSize, state.projectiles);
  drawFloatingTexts(ctx, w / 2, h / 2 - tileSize * 0.9, state.floatingTexts);

  if (minimapCanvas) {
    renderMinimap(minimapCanvas, state, townLayout);
  }
}

function drawGroundMicroTexture(ctx, x, y, s, tx, ty, tile) {
  const u = Math.max(1.5, s / 16);
  const h1 = hash2(tx * 3.1, ty * 7.7);
  const h2 = hash2(tx * 9.3, ty * 2.1);

  if ((tile.elev <= 0 && !tile.isAnomaly) || tile.isRiver || tile.isLake) {
    if (h1 > 0.72) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.fillRect(x + h2 * s * 0.5 + u, y + h1 * s * 0.5, u * 4, u * 1);
    }
    return;
  }

  if (tile.biome === 'Pantano / Humedal') {
    if (h1 > 0.48) {
      ctx.fillStyle = 'rgba(20, 56, 64, 0.36)';
      ctx.fillRect(x + u * 2, y + u * 6, u * 7, u * 3.5);
      ctx.fillStyle = 'rgba(134, 239, 172, 0.16)';
      ctx.fillRect(x + u * 3, y + u * 6.5, u * 4, u * 1);
    }
    if (h2 > 0.85) {
      ctx.fillStyle = '#4d7c0f';
      ctx.fillRect(x + u * 11, y + u * 4, u * 2, u * 1.5);
    }
  } else if (tile.biome === 'Matorral Seco' || tile.biome === 'Estepa Templada') {
    if (h1 > 0.55) {
      ctx.fillStyle = 'rgba(120, 53, 15, 0.18)';
      ctx.fillRect(x + u * 3, y + u * 9, u * 2.5, u * 1.5);
      ctx.fillStyle = 'rgba(217, 119, 6, 0.18)';
      ctx.fillRect(x + u * 9, y + u * 5, u * 1.2, u * 2.5);
    }
  } else if (tile.feature === 'grass' || tile.biome.includes('Pradera') || tile.biome.includes('Bosque') || tile.biome.includes('Selva')) {
    if (h1 > 0.45) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fillRect(x + u * 3, y + u * 6, u * 1, u * 2.2);
      ctx.fillRect(x + u * 5, y + u * 5, u * 1, u * 2.5);
    }
    if (h2 > 0.91 && tile.tempC > 6) {
      ctx.fillStyle = h1 > 0.5 ? '#fde047' : '#f472b6';
      ctx.fillRect(x + u * 10, y + u * 9, u * 1.5, u * 1.5);
    }
  } else if (tile.biome === 'Desierto Árido' || tile.biome === 'Costa Arenosa') {
    if (h1 > 0.6) {
      ctx.fillStyle = 'rgba(146, 64, 14, 0.16)';
      ctx.fillRect(x + u * 2, y + u * 7, u * 7, u * 1);
    }
  } else if (tile.biome === 'Alta Montaña' || tile.biome === 'Estepa Fría') {
    if (h1 > 0.55) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(x + u * 4, y + u * 8, u * 2, u * 1.5);
      ctx.fillRect(x + u * 10, y + u * 4, u * 1.5, u * 1.5);
    }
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
    const alpha = fx.kind === 'corpse'
      ? Math.max(0, 1 - age * age)
      : Math.max(0, 1 - age);
    const sx = w / 2 + (fx.tx - visPx) * tileSize;
    const sy = h / 2 + (fx.ty - visPy) * tileSize;
    if (sx < -tileSize || sy < -tileSize || sx > w + tileSize || sy > h + tileSize) continue;

    ctx.globalAlpha = alpha;
    if (fx.kind === 'blood') {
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
  const minimapKey = `${tx}:${ty}:${subFloor}:${state.localOrigin.lat.toFixed(5)}:${state.localOrigin.lon.toFixed(5)}`;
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
        if (tTile.wall) {
          r = 30; g = 41; b = 59;
        } else if (tTile.buildingId) {
          r = 217; g = 119; b = 6;
        } else if (tTile.floorType === 'pier') {
          r = 146; g = 64; b = 14;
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
  mCtx.fillStyle = '#facc15';
  mCtx.fillRect(half - 1, half - 1, 3, 3);
}
