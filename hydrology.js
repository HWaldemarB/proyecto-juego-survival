import { HYDRO_COLS, HYDRO_ROWS } from './config.js';
import { getElevation } from './elevation.js';
import { getClimate } from './climate.js';
import { fbm } from './noise.js';

const N = HYDRO_COLS * HYDRO_ROWS;
const rawElev = new Float32Array(N);
const flowAccum = new Float32Array(N);
const lakeMask = new Uint8Array(N);
const targetIdx = new Int32Array(N);
let initialized = false;

class MinHeap {
  constructor() {
    this.idx = [];
    this.val = [];
  }
  push(i, v) {
    this.idx.push(i);
    this.val.push(v);
    let c = this.idx.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (this.val[p] <= this.val[c]) break;
      [this.idx[p], this.idx[c]] = [this.idx[c], this.idx[p]];
      [this.val[p], this.val[c]] = [this.val[c], this.val[p]];
      c = p;
    }
  }
  pop() {
    const topIdx = this.idx[0];
    const topVal = this.val[0];
    const lastIdx = this.idx.pop();
    const lastVal = this.val.pop();
    if (this.idx.length > 0) {
      this.idx[0] = lastIdx;
      this.val[0] = lastVal;
      let c = 0;
      const len = this.idx.length;
      while (true) {
        let best = c;
        const l = c * 2 + 1;
        const r = c * 2 + 2;
        if (l < len && this.val[l] < this.val[best]) best = l;
        if (r < len && this.val[r] < this.val[best]) best = r;
        if (best === c) break;
        [this.idx[c], this.idx[best]] = [this.idx[best], this.idx[c]];
        [this.val[c], this.val[best]] = [this.val[best], this.val[c]];
        c = best;
      }
    }
    return { i: topIdx, v: topVal };
  }
  get size() {
    return this.idx.length;
  }
}

/**
 * Ejecuta Priority-Flood + acumulación de flujo D8 sobre la grilla planetaria.
 * Garantiza ríos continuos desde las cordilleras hasta el océano o lagos.
 */
export function initHydrology() {
  if (initialized) return;

  const visited = new Uint8Array(N);
  const heap = new MinHeap();
  const order = [];

  for (let r = 0; r < HYDRO_ROWS; r++) {
    const lat = 90 - ((r + 0.5) / HYDRO_ROWS) * 180;
    for (let c = 0; c < HYDRO_COLS; c++) {
      const lon = -180 + ((c + 0.5) / HYDRO_COLS) * 360;
      const idx = r * HYDRO_COLS + c;
      const eData = getElevation(lat, lon, 4);
      rawElev[idx] = eData.elev;
      targetIdx[idx] = -1;

      if (eData.elev <= 0 && !eData.isAnomaly) {
        visited[idx] = 1;
        flowAccum[idx] = 0;
        heap.push(idx, eData.elev);
      } else {
        const clim = getClimate(lat, lon, eData);
        // Aporte de lluvia inicial según humedad local
        flowAccum[idx] = Math.max(0.08, clim.moisture * clim.moisture * 1.4);
      }
    }
  }

  const dirs = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
    [-1, -1], [-1, 1], [1, -1], [1, 1]
  ];

  while (heap.size > 0) {
    const { i, v } = heap.pop();
    const r = Math.floor(i / HYDRO_COLS);
    const c = i % HYDRO_COLS;

    for (let d = 0; d < 8; d++) {
      const nr = r + dirs[d][0];
      if (nr < 0 || nr >= HYDRO_ROWS) continue;
      const nc = (c + dirs[d][1] + HYDRO_COLS) % HYDRO_COLS;
      const nIdx = nr * HYDRO_COLS + nc;
      if (visited[nIdx]) continue;

      visited[nIdx] = 1;
      targetIdx[nIdx] = i; // Drena exactamente hacia la celda más baja que lo descubrió
      order.push(nIdx);

      const nRaw = rawElev[nIdx];
      if (v - nRaw > 0.045 && nRaw > 0.02) {
        lakeMask[nIdx] = 1;
      }
      heap.push(nIdx, Math.max(nRaw, v + 0.0001));
    }
  }

  // Acumulación aguas abajo en orden inverso al descubrimiento
  for (let k = order.length - 1; k >= 0; k--) {
    const u = order[k];
    const t = targetIdx[u];
    if (t >= 0 && rawElev[t] > 0) {
      flowAccum[t] += flowAccum[u];
    }
  }

  initialized = true;
}

/**
 * Consulta si una coordenada (lat, lon) corresponde a un río o lago continuo.
 */
export function getHydrology(lat, lon, zoom = 1) {
  if (!initialized) initHydrology();

  // Meandro orgánico sutil al hacer zoom para que el cauce no sea recto a escala local
  const meanderScale = zoom >= 8 ? 0.14 : 0.06;
  const mLat = lat + fbm(lon * 2.5, lat * 2.5, 2) * meanderScale;
  const mLon = lon + fbm(lat * 2.5 + 7.1, lon * 2.5 - 3.4, 2) * meanderScale;

  const rFloat = ((90 - Math.max(-89.9, Math.min(89.9, mLat))) / 180) * HYDRO_ROWS - 0.5;
  const cFloat = ((((mLon + 180) % 360 + 360) % 360) / 360) * HYDRO_COLS - 0.5;

  const r0 = Math.max(0, Math.min(HYDRO_ROWS - 1, Math.round(rFloat)));
  const c0 = ((Math.round(cFloat) % HYDRO_COLS) + HYDRO_COLS) % HYDRO_COLS;
  const idx = r0 * HYDRO_COLS + c0;

  const flow = flowAccum[idx];
  const isLake = lakeMask[idx] === 1 && flow > 3.5;

  // Umbral de río: a mayor zoom, también se ven afluentes medianos
  const threshold = zoom >= 6 ? 10.5 : 13.0;
  let isRiver = false;
  if (rawElev[idx] > 0.005 && flow >= threshold) {
    // Ancho del cauce dentro de la celda según caudal y zoom
    const distFromCenter = Math.hypot(rFloat - r0, cFloat - c0);
    const maxWidth = zoom >= 12 ? Math.min(0.45, 0.12 + Math.log10(flow) * 0.09) : 0.48;
    if (distFromCenter <= maxWidth) {
      isRiver = true;
    }
  }

  return { flow, isRiver, isLake };
}
