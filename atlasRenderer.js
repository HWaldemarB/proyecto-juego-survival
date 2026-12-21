import { LANDMARKS } from './config.js';
import { sampleWorld } from './worldGen.js';
import { getSolarState } from './timeSystem.js';
import { getWeather, getWindVector } from './weather.js';
import { FACTION_DEFS, factionState } from './factions.js';
import { getActiveConvoys, getTradeRoutesGraph } from './regionalTrade.js';

const offCanvas = document.createElement('canvas');
const offCtx = offCanvas.getContext('2d');

// Buffer estático de terreno base (se recalcula solo si cambia la cámara, zoom o capa)
let cachedTerrainKey = '';
let cachedBaseRGB = null;
let cachedCells = null;
let cachedLatByRow = null;
let cachedLonByCol = null;
let cachedPw = 0;
let cachedPh = 0;

// Partículas de viento animadas sobre el Atlas
const windParticles = Array.from({ length: 90 }, () => ({
  nx: Math.random(),
  ny: Math.random(),
  life: Math.random()
}));

export function getViewSpan(canvas, zoom) {
  const aspect = canvas.width / Math.max(1, canvas.height);
  const lonSpan = 360 / zoom;
  const latSpan = lonSpan / aspect;
  return { lonSpan, latSpan };
}

export function screenToLatLon(canvas, state, sx, sy) {
  const rect = canvas.getBoundingClientRect();
  const nx = (sx - rect.left) / rect.width - 0.5;
  const ny = (sy - rect.top) / rect.height - 0.5;
  const { lonSpan, latSpan } = getViewSpan(canvas, state.zoom);
  const lon = state.centerLon + nx * lonSpan;
  const lat = state.centerLat - ny * latSpan;
  return {
    lat: Math.max(-90, Math.min(90, lat)),
    lon: ((lon + 180) % 360 + 360) % 360 - 180
  };
}

export function latLonToScreen(canvas, state, lat, lon) {
  const { lonSpan, latSpan } = getViewSpan(canvas, state.zoom);
  let dLon = lon - state.centerLon;
  if (dLon > 180) dLon -= 360;
  if (dLon < -180) dLon += 360;
  const x = (0.5 + dLon / lonSpan) * canvas.width;
  const y = (0.5 - (lat - state.centerLat) / latSpan) * canvas.height;
  return { x, y };
}

function rebuildTerrainBuffer(pw, ph, state, lonSpan, latSpan, octaves) {
  const total = pw * ph;
  if (!cachedBaseRGB || cachedBaseRGB.length !== total * 3) {
    cachedBaseRGB = new Uint8Array(total * 3);
    cachedCells = new Array(total);
  }
  cachedLatByRow = new Float32Array(ph);
  cachedLonByCol = new Float32Array(pw);
  cachedPw = pw;
  cachedPh = ph;

  for (let px = 0; px < pw; px++) {
    cachedLonByCol[px] = state.centerLon + ((px + 0.5) / pw - 0.5) * lonSpan;
  }

  for (let py = 0; py < ph; py++) {
    const lat = state.centerLat + (0.5 - (py + 0.5) / ph) * latSpan;
    cachedLatByRow[py] = lat;
    const outOfBoundsLat = lat < -90 || lat > 90;

    for (let px = 0; px < pw; px++) {
      const cellIdx = py * pw + px;
      const rgbIdx = cellIdx * 3;
      if (outOfBoundsLat) {
        cachedCells[cellIdx] = null;
        cachedBaseRGB[rgbIdx] = 6;
        cachedBaseRGB[rgbIdx + 1] = 10;
        cachedBaseRGB[rgbIdx + 2] = 18;
        continue;
      }

      const lon = cachedLonByCol[px];
      const cell = sampleWorld(lat, lon, octaves, state.zoom);
      cachedCells[cellIdx] = cell;

      let r, g, b;
      if (state.mode === 'biome') {
        [r, g, b] = cell.color;
        if (cell.elev > 0 && !cell.isRiver && !cell.isLake) {
          const shade = (px + py) % 2 === 0 ? 4 : -4;
          r = Math.max(0, Math.min(255, r + shade));
          g = Math.max(0, Math.min(255, g + shade));
          b = Math.max(0, Math.min(255, b + shade));
        }
        if (!state.showRivers && cell.isRiver) {
          r = 104; g = 148; b = 78;
        }
      } else if (state.mode === 'climate') {
        if (cell.elev <= 0) {
          r = 14; g = 34; b = 58;
        } else {
          const tNorm = Math.max(0, Math.min(1, (cell.tempC + 15) / 48));
          r = Math.round(60 + tNorm * 190);
          g = Math.round(90 + cell.moisture * 140);
          b = Math.round(210 - tNorm * 165);
        }
      } else {
        if (cell.elev <= 0) {
          const d = Math.max(0, Math.min(1, 1 + cell.elev * 2));
          r = Math.round(10 + d * 24);
          g = Math.round(28 + d * 75);
          b = Math.round(64 + d * 95);
        } else {
          const e = Math.max(0, Math.min(1, cell.elev * 1.4));
          r = Math.round(60 + e * 185);
          g = Math.round(145 - e * 40 + (e > 0.75 ? 90 : 0));
          b = Math.round(65 + (e > 0.75 ? 160 : 0));
        }
      }

      cachedBaseRGB[rgbIdx] = r;
      cachedBaseRGB[rgbIdx + 1] = g;
      cachedBaseRGB[rgbIdx + 2] = b;
    }
  }
}

export function renderAtlas(canvas, ctx, state) {
  const w = canvas.width;
  const h = canvas.height;
  if (w === 0 || h === 0) return;

  // Durante arrastre/zoom activo usamos resolución rápida; al detenerse se renderiza el detalle completo
  const basePixelSize = state.zoom >= 8 ? 4 : 3;
  const pixelSize = state.isInteracting ? Math.max(6, basePixelSize * 2) : basePixelSize;
  const pw = Math.max(60, Math.ceil(w / pixelSize));
  const ph = Math.max(40, Math.ceil(h / pixelSize));

  if (offCanvas.width !== pw || offCanvas.height !== ph) {
    offCanvas.width = pw;
    offCanvas.height = ph;
  }

  const { lonSpan, latSpan } = getViewSpan(canvas, state.zoom);
  const fullOctaves = state.zoom < 2.5 ? 4 : state.zoom < 8 ? 5 : 6;
  const octaves = state.isInteracting ? Math.min(4, fullOctaves) : fullOctaves;

  const terrainKey = `${pw}:${ph}:${state.centerLat.toFixed(4)}:${state.centerLon.toFixed(4)}:${state.zoom.toFixed(4)}:${state.mode}:${state.showRivers}:${octaves}`;
  if (terrainKey !== cachedTerrainKey) {
    cachedTerrainKey = terrainKey;
    rebuildTerrainBuffer(pw, ph, state, lonSpan, latSpan, octaves);
  }

  const imgData = offCtx.createImageData(pw, ph);
  const data = imgData.data;

  // Aplicar capas dinámicas (nubes + ciclo solar) sobre el buffer estático sin recalcular el terreno
  for (let py = 0; py < ph; py++) {
    const lat = cachedLatByRow[py];
    for (let px = 0; px < pw; px++) {
      const cellIdx = py * pw + px;
      const rgbIdx = cellIdx * 3;
      const idx = cellIdx * 4;
      const cell = cachedCells[cellIdx];

      let r = cachedBaseRGB[rgbIdx];
      let g = cachedBaseRGB[rgbIdx + 1];
      let b = cachedBaseRGB[rgbIdx + 2];

      if (cell) {
        const lon = cachedLonByCol[px];
        if (state.showWeather) {
          const wData = getWeather(lat, lon, cell, state.worldMinutes, cell.elev);
          if (wData.cloudCover > 0.56) {
            const cloudAlpha = Math.min(0.65, (wData.cloudCover - 0.56) * 1.5);
            const isStorm = wData.precipType === 'storm' || wData.precipType === 'rain';
            const cr = isStorm ? 150 : 238;
            const cg = isStorm ? 165 : 244;
            const cb = isStorm ? 185 : 252;
            r = Math.round(r * (1 - cloudAlpha) + cr * cloudAlpha);
            g = Math.round(g * (1 - cloudAlpha) + cg * cloudAlpha);
            b = Math.round(b * (1 - cloudAlpha) + cb * cloudAlpha);
          }
        }

        if (state.showDayNight) {
          const solar = getSolarState(lat, lon, state.worldMinutes);
          const light = 0.28 + solar.daylight * 0.72;
          const tw = solar.twilight * (1 - solar.daylight * 0.5);
          r = Math.min(255, Math.round(r * light + tw * 42));
          g = Math.min(255, Math.round(g * light + tw * 14));
          b = Math.min(255, Math.round(b * (light + 0.08 * (1 - solar.daylight))));
        }
      }

      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
    }
  }

  offCtx.putImageData(imgData, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(offCanvas, 0, 0, w, h);

  if (state.showGrid) drawGrid(canvas, ctx, state, lonSpan, latSpan);
  if (state.showWind) drawWindOverlay(canvas, ctx, state, lonSpan, latSpan);
  if (state.showFactions) drawFactionsOverlay(canvas, ctx, state, lonSpan);
  if (state.showMarkers) drawLandmarks(canvas, ctx, state);
  drawSelection(canvas, ctx, state);
  if (state.measureP1) drawMeasurement(canvas, ctx, state);
}

function drawWindOverlay(canvas, ctx, state, lonSpan, latSpan) {
  ctx.save();
  ctx.lineWidth = 1.5;
  windParticles.forEach(p => {
    const lon = state.centerLon + (p.nx - 0.5) * lonSpan;
    const lat = state.centerLat + (0.5 - p.ny) * latSpan;
    if (lat < -88 || lat > 88) {
      p.nx = Math.random();
      p.ny = Math.random();
      return;
    }
    const wind = getWindVector(lat, lon);
    const sx = p.nx * canvas.width;
    const sy = p.ny * canvas.height;
    const len = 14 + wind.speedKmh * 0.25;

    ctx.strokeStyle = `rgba(186, 230, 253, ${0.22 + Math.sin(p.life * Math.PI) * 0.45})`;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + wind.u * len, sy - wind.v * len);
    ctx.stroke();

    if (state.timePlaying || state.showWind) {
      p.nx += (wind.u * 0.0028);
      p.ny -= (wind.v * 0.0028);
      p.life += 0.02;
      if (p.life >= 1 || p.nx < 0 || p.nx > 1 || p.ny < 0 || p.ny > 1) {
        p.nx = Math.random();
        p.ny = Math.random();
        p.life = 0;
      }
    }
  });
  // Rutas comerciales y convoyes vivos (v0.39)
  const routes = getTradeRoutesGraph(factionState.settlements);
  ctx.setLineDash([4, 4]);
  ctx.lineWidth = 1.2;
  for (const r of routes) {
    const pts = r.waypoints || [r.a, r.b];
    ctx.strokeStyle = r.kind === 'ship' ? 'rgba(56, 189, 248, 0.48)' : 'rgba(245, 158, 11, 0.48)';
    ctx.beginPath();
    pts.forEach((pt, idx) => {
      const sp = latLonToScreen(canvas, state, pt.lat, pt.lon);
      if (idx === 0) ctx.moveTo(sp.x, sp.y);
      else ctx.lineTo(sp.x, sp.y);
    });
    ctx.stroke();
  }
  ctx.setLineDash([]);

  const convoys = getActiveConvoys(state.totalMinutes || 0, factionState.settlements);
  ctx.font = 'bold 11px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const c of convoys) {
    const { x, y } = latLonToScreen(canvas, state, c.lat, c.lon);
    if (x < -24 || x > canvas.width + 24 || y < -24 || y > canvas.height + 24) continue;
    ctx.fillStyle = 'rgba(11, 16, 24, 0.88)';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = c.kind === 'ship' ? '#38bdf8' : '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.fillText(c.kind === 'ship' ? '⛵' : '🐴', x, y + 4);
  }
  ctx.restore();
}

function drawGrid(canvas, ctx, state, lonSpan, latSpan) {
  const step = state.zoom >= 6 ? 1 : 10;
  const minLat = Math.max(-90, Math.floor((state.centerLat - latSpan / 2) / step) * step);
  const maxLat = Math.min(90, Math.ceil((state.centerLat + latSpan / 2) / step) * step);
  const minLon = Math.floor((state.centerLon - lonSpan / 2) / step) * step;
  const maxLon = Math.ceil((state.centerLon + lonSpan / 2) / step) * step;

  ctx.save();
  ctx.lineWidth = 1;

  for (let lat = minLat; lat <= maxLat; lat += step) {
    const { y } = latLonToScreen(canvas, state, lat, state.centerLon);
    const isMajor = lat % 10 === 0;
    ctx.strokeStyle = isMajor ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(0, Math.round(y) + 0.5);
    ctx.lineTo(canvas.width, Math.round(y) + 0.5);
    ctx.stroke();
  }

  for (let lon = minLon; lon <= maxLon; lon += step) {
    const wrapped = ((lon + 180) % 360 + 360) % 360 - 180;
    const x = (0.5 + (lon - state.centerLon) / lonSpan) * canvas.width;
    const isMajor = Math.abs(wrapped % 10) < 0.01;
    ctx.strokeStyle = isMajor ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.07)';
    ctx.beginPath();
    ctx.moveTo(Math.round(x) + 0.5, 0);
    ctx.lineTo(Math.round(x) + 0.5, canvas.height);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLandmarks(canvas, ctx, state) {
  ctx.save();
  ctx.font = '600 11px system-ui, sans-serif';
  LANDMARKS.forEach(lm => {
    const { x, y } = latLonToScreen(canvas, state, lm.lat, lm.lon);
    if (x < -80 || x > canvas.width + 80 || y < -30 || y > canvas.height + 30) return;

    ctx.fillStyle = lm.type === 'anomaly' ? '#c084fc' : '#facc15';
    ctx.strokeStyle = '#0b1018';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    const labelW = ctx.measureText(lm.name).width + 10;
    ctx.fillStyle = 'rgba(11, 16, 24, 0.78)';
    ctx.fillRect(x + 8, y - 10, labelW, 18);
    ctx.fillStyle = lm.type === 'anomaly' ? '#e9d5ff' : '#fef08a';
    ctx.fillText(lm.name, x + 13, y + 3);
  });
  ctx.restore();
}

function drawSelection(canvas, ctx, state) {
  const { x, y } = latLonToScreen(canvas, state, state.selected.lat, state.selected.lon);
  ctx.save();
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(Math.round(x) - 8, Math.round(y) - 8, 16, 16);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4);
  ctx.restore();
}

function drawMeasurement(canvas, ctx, state) {
  const p1 = latLonToScreen(canvas, state, state.measureP1.lat, state.measureP1.lon);
  ctx.save();
  ctx.fillStyle = '#38bdf8';
  ctx.beginPath();
  ctx.arc(p1.x, p1.y, 5, 0, Math.PI * 2);
  ctx.fill();

  if (state.measureP2) {
    const p2 = latLonToScreen(canvas, state, state.measureP2.lat, state.measureP2.lon);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(p2.x, p2.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}


function drawFactionsOverlay(canvas, ctx, state, lonSpan) {
  if (!factionState.settlements.length) return;
  ctx.save();
  ctx.font = '600 10px system-ui, sans-serif';
  const pxPerDeg = canvas.width / Math.max(0.01, lonSpan);

  for (const s of factionState.settlements) {
    const def = FACTION_DEFS[s.factionId];
    if (!def) continue;
    const { x, y } = latLonToScreen(canvas, state, s.lat, s.lon);
    const radPx = Math.max(10, (s.radiusKm / 111.32) * pxPerDeg);
    if (x < -radPx - 40 || x > canvas.width + radPx + 40 || y < -radPx - 40 || y > canvas.height + radPx + 40) continue;

    // Radio de influencia acotado
    ctx.fillStyle = def.bgAlpha;
    ctx.strokeStyle = def.color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(x, y, radPx, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Marcador central de la aldea
    ctx.fillStyle = '#0b1018';
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = def.color;
    ctx.beginPath();
    ctx.arc(x, y, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (state.zoom >= 2.2) {
      const tag = `${def.icon} ${s.name} (${s.pop})`;
      const w = ctx.measureText(tag).width + 10;
      ctx.fillStyle = 'rgba(11, 16, 24, 0.85)';
      ctx.fillRect(x - w / 2, y + 9, w, 16);
      ctx.fillStyle = def.color;
      ctx.fillText(tag, x - w / 2 + 5, y + 20);
    }
  }
  ctx.restore();
}
