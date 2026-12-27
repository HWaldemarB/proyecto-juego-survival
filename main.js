import { EARTH_RADIUS_KM, FREE_EXPLORATION_MODE, LANDMARKS, TILE_METERS } from './config.js';
import { formatCoord, getSectorId, haversineKm, metersToLatLon } from './coords.js';
import { sampleLocalTile, sampleWorld } from './worldGen.js';
import { SEA_ROUTES, findSafeLandingNear, getAnchoredPierTiles } from './seaRoutes.js';
import { getCaravanRoutes } from './caravans.js';
import { buildLocalConvoyFromAtlas, buildPinnedLocalConvoy, getActiveConvoys, getCargoOfferForTown, isWalkableForConvoy, stepLocalConvoy } from './regionalTrade.js';
import { createWorldState } from './worldState.js';
import { clearSavedGame, loadGameState, saveGameState } from './storage.js';
import { buyFromSettlementShop, ensureSettlementEconomy, getDynamicSellPreview, getProsperityBadge, getUrbanTier, sellResourcesToSettlement } from './economy.js';
import { getViewSpan, latLonToScreen, renderAtlas, screenToLatLon } from './atlasRenderer.js';
import { renderLocalSector, screenToLocalTile } from './localRenderer.js';
import { isCharacterLayerTransitionActive } from './spriteVariants.js';
import { formatUtcTime, getSolarState } from './timeSystem.js';
import { getWeather } from './weather.js';
import { ABILITY_CATALOG, SKILL_DEFS, TRADE_DEFS, WEAPON_TYPE_META, createPlayer, cycleFightStance, describeTile, ensurePlayerSkills, evaluateStep, getAvailableAbilitiesForWeapon, getFightStance, getHealSpellAmount, hasColdProtection, getPlayerAttackDamage, getPlayerAttackRange, getShieldDefenseBonus, getStanceDefenseBonus, getSkillXpToNext, getSpellDamage, getWeaponSkillKey, getAbilityEstimatedEffect, getWeaponType, grantSkillXp, grantXp, restPlayer, getDefenseMitigation, getIncomingDamage } from './player.js';
import { FAUNA_SPECIES, captureFaunaAnimal, computeKillXp, damageAnimal, describeFauna, faunaName, findNearestTargetAnimal, getAnimalById, getFaunaAt, getVisibleFauna, resetFauna, setFaunaTownProvider, setFaunaWorldProvider, spawnFaunaNear, updateFauna } from './fauna.js';
import {
  MOUNT_SPECS,
  MOUNT_UPGRADES,
  applyMountUpgrade,
  attemptCapture,
  buyStableHorse,
  callMount,
  canRideHere,
  captureChance,
  createMountState,
  describeMountUpgrades,
  ensureMountState,
  findMountSpotNear,
  getActiveMount,
  getCaptureDef,
  getMountSpeedFactor,
  stableMountOnTravel,
  getMountSpeedMult,
  getStoredMounts,
  isRidingMount,
  mountStatusText,
  storeActiveMount
} from './mounts.js';
import { getZoneAt, getZoneThreat, setZoneSettlementsProvider } from './zones.js';
import { ENDGAME_ZONES, LABYRINTH_REWARD, describeEndgameTile, getEndgameLayout, getEndgameTravelSpots, getEndgameZoneAt } from './endgame.js';
import {
  POISONS,
  applyPoison,
  applyCreaturePoison,
  curePoison,
  describePoison,
  getActivePoison,
  getActiveWeaponPoison,
  getPoisonDefensePenalty,
  getPoisonStepSlow,
  poisonStatusText,
  tickPoison
} from './poison.js';
import {
  FACTION_DEFS,
  factionState,
  getDiplomacyStatus,
  getLocalSettlementData,
  getReputationRank,
  initFactions,
  resetLocalSettlements,
  seedSettlementAt,
  stepFactions,
  updateVillagers
} from './factions.js';
import { describeTownTile, getTempleSpawnCoord, getTownLayout, resetTowns, updateTownNpcs, updateTownVillagers } from './towns.js';
import { getLorienForest, lorienForestIsObstacle } from './lorienForest.js';
import {
  checkLandmarkDiscovery,
  claimSideReward,
  claimStoryReward,
  ensureQuestState,
  getCurrentStoryChapter,
  getSideContractsStatus
} from './quests.js';
import {
  CRAFT_RECIPES,
  GATHERABLE_FEATURES,
  ITEMS,
  addItem,
  buyFromNpc,
  craftRecipe,
  getItemCount,
  getPlayerDefense,
  getSpellPowerBonus,
  getSellPreview,
  toggleEquipItem,
  getNodeState,
  consumeItem,
  craftStoneAxe,
  createInventoryState,
  depositAllToDepot,
  gatherFromTile,
  removeItem,
  sellResourcesToNpc,
  withdrawAllFromDepot,
  ensureInventorySlots,
  isFishingWaterTile,
  getRecipeCategory,
  getArmorWeight,
  getArmorWeightSlow
} from './inventory.js';
import { FISHING_RODS, FISHING_WATER_PHRASES, getFishingRodId, getFishingWaterType } from './fishing.js';

const spritePreviewEnabled = ['mage', 'druid', 'archer', 'tank'].includes(
  new URLSearchParams(window.location.search).get('spritePreview')
);

const CHARACTER_APPEARANCES = Object.freeze({
  base: 'Explorador (aspecto original)',
  mage: 'Mago',
  druid: 'Druida sanador',
  archer: 'Arquero',
  tank: 'Tanque'
});

const canvas = document.getElementById('mapCanvas');
const ctx = canvas.getContext('2d', { alpha: false });
const viewport = document.getElementById('viewport');
const minimapCanvas = document.getElementById('minimapCanvas');

const state = {
  viewMode: 'atlas',
  centerLon: -58,
  centerLat: -35.8,
  zoom: 4.5,
  minZoom: 1.0,
  maxZoom: 32.0,
  mode: 'biome',
  showGrid: true,
  showRivers: true,
  showMarkers: true,
  showDayNight: true,
  showWeather: true,
  showWind: true,
  showFauna: true,
  showFactions: true,
  realisticStamina: false,
  totalMinutes: 840,
  worldMinutes: 840,
  dayCount: 1,
  timePlaying: true,
  measuring: false,
  lookMode: false,
  isInteracting: false,
  measureP1: null,
  measureP2: null,
  selected: { lat: -35.8, lon: -55.2 },

  localOrigin: { lat: -35.8, lon: -55.2 },
  localZoom: 1.55,
  player: createPlayer(-35.8, -55.2),
  inventory: createInventoryState(),
  worldState: createWorldState(),
  campfire: null,
  anchoredShip: null,
  mounts: createMountState(),
  localConvoys: [],
  pinnedConvoyId: null,
  compassTarget: null,
  projectiles: [],
  floatingTexts: [],
  groundFx: [],
  lastBiome: ''
};

// Plano activo: el pueblo (con sus subterráneos) o una zona exclusiva de nivel alto (laberinto).
function getActiveLayout(origin = state.localOrigin, lat = state.player.coord.lat, lon = state.player.coord.lon, sub = state.player.subFloor || 0) {
  return getTownLayout(factionState.settlements, origin, lat, lon, sub) || getEndgameLayout(origin, lat, lon, sub);
}

setFaunaWorldProvider(() => ({ worldState: state.worldState, totalMinutes: state.totalMinutes }));
// La fauna salvaje consulta el plano del pueblo para no nacer ni entrar al casco urbano.
setFaunaTownProvider((lat, lon, origin) => getActiveLayout(origin || state.localOrigin, lat, lon, 0));
// Las zonas de nivel leen siempre los asentamientos actuales (sobreviven a carga de partida y reinicio).
setZoneSettlementsProvider(() => factionState.settlements);

/* ───────────── Modo de prueba inmune (hoja de ruta, sección H) ─────────────
   Interruptor aparte del guardado: vive en su propia clave de localStorage y también
   se puede prender/apagar con la URL (?testMode=1 / ?testMode=0). Sirve para recorrer
   las zonas exclusivas de nivel alto sin morir: ni golpes, ni veneno, ni hechizos de área. */
const TEST_MODE_KEY = 'atlas_mundo_rpg_testmode_v1';
let testImmune = false;
(function initTestImmune() {
  try {
    const params = new URLSearchParams(window.location.search);
    if (params.has('testMode')) {
      testImmune = params.get('testMode') !== '0';
      try { localStorage.setItem(TEST_MODE_KEY, testImmune ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
    } else {
      testImmune = localStorage.getItem(TEST_MODE_KEY) === '1';
    }
  } catch (e) { testImmune = false; }
})();
function isTestImmune() { return testImmune; }

function updateImmuneBadge() {
  let badge = document.getElementById('immuneBadge');
  const show = testImmune && state.viewMode === 'local';
  if (!badge) {
    if (!show) return;
    badge = document.createElement('div');
    badge.id = 'immuneBadge';
    badge.style.cssText = 'position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:60;padding:3px 10px;border-radius:999px;background:rgba(76,29,149,.92);border:1px solid #a78bfa;color:#ede9fe;font-size:11px;font-weight:800;letter-spacing:.3px;pointer-events:none;box-shadow:0 2px 8px rgba(0,0,0,.45);';
    badge.textContent = '🛡️ MODO INMUNE · no recibís daño';
    document.body.appendChild(badge);
  }
  badge.classList.toggle('hidden', !show);
  if (show) badge.style.display = '';
  else badge.style.display = 'none';
}

function updateTestPanelUI() {
  const chk = document.getElementById('testImmuneChk');
  if (chk) chk.checked = testImmune;
  const hint = document.getElementById('testTravelHint');
  const bDrag = document.getElementById('btnTravelDragons');
  const bLab = document.getElementById('btnTravelLabyrinth');
  const bBack = document.getElementById('btnTravelBack');
  if (bDrag) bDrag.disabled = !testImmune;
  if (bLab) bLab.disabled = !testImmune;
  if (bBack) bBack.disabled = !testImmune;
  if (hint) {
    hint.style.color = testImmune ? '#86efac' : '#fca5a5';
    hint.textContent = testImmune
      ? 'Viaje rápido habilitado. Para volver a tu partida normal, desactivá el modo inmune.'
      : 'Activá el modo inmune para habilitar el viaje rápido a las zonas de prueba.';
  }
}

function setTestImmune(on) {
  testImmune = Boolean(on);
  try { localStorage.setItem(TEST_MODE_KEY, testImmune ? '1' : '0'); } catch (e) { /* sin almacenamiento */ }
  updateTestPanelUI();
  updateImmuneBadge();
  addLog(testImmune
    ? '🧪 Modo de prueba activado: no recibís daño (golpes, veneno y hechizos de área no te afectan).'
    : '🧪 Modo de prueba desactivado: volvés a recibir daño normal.', 'info');
  showToast(testImmune ? '🛡️ Modo inmune ACTIVADO' : 'Modo inmune desactivado');
  render();
}

// Deja la interfaz en modo local (por si el viaje rápido se usa desde el atlas).
function ensureLocalViewUI() {
  state.viewMode = 'local';
  state.measuring = false;
  state.lookMode = false;
  state.isInteracting = false;
  closeAllDrawers();
  canvas.classList.add('local-mode');
  canvas.classList.remove('measuring');
  document.getElementById('btnMeasure')?.classList.add('hidden');
  document.getElementById('btnBookmarks')?.classList.add('hidden');
  document.getElementById('quickBar')?.classList.remove('open');
  document.getElementById('tabLayers')?.classList.add('hidden');
  document.getElementById('actionFab')?.classList.remove('hidden');
  document.getElementById('attackFab')?.classList.remove('hidden');
  document.getElementById('btnLook')?.classList.add('hidden');
  document.getElementById('btnLook')?.classList.remove('active');
  document.getElementById('lodBadge')?.classList.add('hidden');
  document.getElementById('atlasTabStrip')?.classList.add('hidden');
  document.getElementById('rightMenuStack')?.classList.add('visible');
  document.getElementById('radialWheel')?.classList.add('visible');
  document.getElementById('spellBar')?.classList.add('visible');
  updateHotbarUI();
  document.getElementById('dpadCard')?.classList.add('visible');
  document.getElementById('vitalsPill')?.classList.add('visible');
  document.getElementById('logTicker')?.classList.add('visible');
  document.getElementById('minimapBox')?.classList.add('visible');
  document.getElementById('measureBanner')?.classList.remove('visible');
}

// Viaje rápido a una zona exclusiva de nivel alto (solo desde el panel de pruebas).
function sendMountBackToStable() {
  const m = stableMountOnTravel(state);
  if (m) addLog(`${m.name} volvió sola a la caballeriza mientras no estabas.`, 'info');
  return m;
}
function travelToEndgame(key) {
  const spot = getEndgameTravelSpots().find(sp => sp.key === key);
  if (!spot) return;
  ensureLocalViewUI();
  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: spot.lat, lon: spot.lon };
  state.selected = { lat: spot.lat, lon: spot.lon };
  state.centerLat = spot.lat;
  state.centerLon = spot.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.autoAttack = false;
  state.player.lookTile = null;
  state.player.coord = { lat: spot.lat, lon: spot.lon };
  state.campfire = null;
  // Si el punto de llegada cae sobre roca o agua, buscar la casilla caminable más cercana.
  if (!sampleLocalTile(spot.lat, spot.lon).walkable) {
    let found = false;
    for (let r = 1; r <= 8 && !found; r++) {
      for (let dy = -r; dy <= r && !found; dy++) {
        for (let dx = -r; dx <= r && !found; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const c = metersToLatLon(spot.lat, spot.lon, dx * TILE_METERS, -dy * TILE_METERS);
          if (sampleLocalTile(c.lat, c.lon).walkable) {
            state.player.x = dx;
            state.player.y = dy;
            state.player.coord = { lat: c.lat, lon: c.lon };
            found = true;
          }
        }
      }
    }
  }
  state.lastBiome = sampleLocalTile(state.player.coord.lat, state.player.coord.lon).biome;
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  closeNpcModal();
  lastZoneKey = null;
  persistGameQuietly();
  renderInventoryUI();
  render();
  const ez = getEndgameZoneAt(state.player.coord.lat, state.player.coord.lon) || getEndgameZoneAt(spot.lat, spot.lon);
  const msg = `Viajaste a ${spot.name}${ez ? ` (Nv.${ez.lo}–${ez.hi})` : ''}${isTestImmune() ? ' · modo inmune activo' : ''}.`;
  spawnFloatingText(`${spot.icon} ${spot.name}`, '#fb923c');
  addLog(msg, 'info');
  showToast(msg);
}

// Vuelta rápida al templo vinculado (o a Puerto Alba) desde las zonas de prueba.
function returnFromEndgame() {
  const rp = state.player.respawnPoint;
  let dest = null;
  if (rp && typeof rp.lat === 'number') {
    dest = { lat: rp.lat, lon: rp.lon, name: rp.townName || 'el templo', subFloor: rp.subFloor || 0 };
  } else {
    const puerto = factionState.settlements.find(st => st.id === 'puerto_alba') || factionState.settlements.find(st => st.name === 'Puerto Alba');
    if (puerto) {
      const tl = getTownLayout(factionState.settlements, { lat: puerto.lat, lon: puerto.lon }, puerto.lat, puerto.lon, 0);
      const c = tl ? getTempleSpawnCoord(tl.town) : null;
      if (c) dest = { lat: c.lat, lon: c.lon, name: puerto.name, subFloor: c.subFloor || 0 };
    }
  }
  if (!dest) {
    showToast('No encontré un templo al cual volver.');
    return;
  }
  ensureLocalViewUI();
  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: dest.lat, lon: dest.lon };
  state.selected = { lat: dest.lat, lon: dest.lon };
  state.centerLat = dest.lat;
  state.centerLon = dest.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = dest.subFloor;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.autoAttack = false;
  state.player.lookTile = null;
  state.player.coord = { lat: dest.lat, lon: dest.lon };
  state.campfire = null;
  state.lastBiome = sampleLocalTile(dest.lat, dest.lon).biome;
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  closeNpcModal();
  lastZoneKey = null;
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = `Volviste a ${dest.name}.`;
  spawnFloatingText('⛪ ' + dest.name, '#38bdf8');
  addLog(msg, 'info');
  showToast(msg);
}

// Panel "🧪 Pruebas" dentro de Personaje (se arma solo, sin tocar index.html).
function buildTestPanel() {
  const host = document.querySelector('#drawerChar .appearance-setting');
  if (!host || document.getElementById('testPanel')) return;
  const box = document.createElement('div');
  box.id = 'testPanel';
  box.style.cssText = 'margin-top:10px;padding:8px 10px;border:1px solid rgba(167,139,250,.45);border-radius:10px;background:rgba(46,16,101,.35);';
  box.innerHTML = `
    <div style="font-weight:800;color:#ddd6fe;margin-bottom:4px;">🧪 Pruebas</div>
    <label for="testImmuneChk" style="display:flex;align-items:center;gap:8px;font-size:13px;color:#e2e8f0;cursor:pointer;">
      <input type="checkbox" id="testImmuneChk" style="width:18px;height:18px;accent-color:#a855f7;" />
      <span>Modo inmune (no recibís daño)</span>
    </label>
    <small style="display:block;color:#a5b4fc;margin:2px 0 6px;">Solo para recorrer las zonas de nivel alto. Se guarda aparte de tu partida.</small>
    <div style="display:flex;flex-direction:column;gap:6px;">
      <button class="btn" id="btnTravelDragons" style="justify-content:flex-start;">🐉 Viajar a Montaña de Dragones</button>
      <button class="btn" id="btnTravelLabyrinth" style="justify-content:flex-start;">🐂 Viajar a Laberinto de Minotauros</button>
      <button class="btn" id="btnTravelBack" style="justify-content:flex-start;">⛪ Volver al templo</button>
    </div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:8px;padding-top:8px;border-top:1px dashed rgba(167,139,250,.35);">
      <div style="font-weight:700;color:#ddd6fe;font-size:12px;">🐎 Monturas</div>
      <button class="btn" id="btnTestMountKit" style="justify-content:flex-start;">🎒 Darme señuelos y montura de cuero</button>
      <button class="btn" id="btnTestWildHorse" style="justify-content:flex-start;">🐎 Atraer caballo salvaje agotado</button>
    </div>
    <small id="testTravelHint" style="display:block;color:#fca5a5;margin-top:5px;"></small>
  `;
  host.insertAdjacentElement('afterend', box);
  document.getElementById('btnTestMountKit').addEventListener('click', () => {
    addItem(state.inventory.bag, 'lazo_cuero', 3);
    addItem(state.inventory.bag, 'cebo_grano', 3);
    addItem(state.inventory.bag, 'montura_cuero', 2);
    addItem(state.inventory.bag, 'herraduras', 1);
    addItem(state.inventory.bag, 'manta_montar', 1);
    if (state.inventory.gold < 200) state.inventory.gold = 200;
    addLog('Prueba: recibiste lazo de cuero ×3, cebo de grano ×3, montura de cuero ×2, herraduras, manta de montar y 200 oro.', 'info');
    showToast('🎒 Señuelos de prueba en la mochila');
    persistGameQuietly();
    renderInventoryUI();
  });
  document.getElementById('btnTestWildHorse').addEventListener('click', () => {
    const a = spawnFaunaNear(state.localOrigin, state.player.x, state.player.y, 'wild_horse', { hpRatio: 0.25, radius: 3 });
    if (!a) { showToast('No se pudo atraer al caballo salvaje acá'); return; }
    addLog('Prueba: un caballo salvaje agotado apareció cerca tuyo. Usá 🪢 con el lazo de cuero.', 'info');
    showToast('🐎 Caballo salvaje agotado cerca');
    persistGameQuietly();
    render();
  });
  document.getElementById('testImmuneChk').addEventListener('change', e => setTestImmune(e.target.checked));
  document.getElementById('btnTravelDragons').addEventListener('click', () => { if (isTestImmune()) travelToEndgame('dragon_mountain'); });
  document.getElementById('btnTravelLabyrinth').addEventListener('click', () => { if (isTestImmune()) travelToEndgame('minotaur_labyrinth'); });
  document.getElementById('btnTravelBack').addEventListener('click', () => { if (isTestImmune()) returnFromEndgame(); });
  updateTestPanelUI();
}

function isNearAnchoredShip() {
  if (!state.anchoredShip || state.viewMode !== 'local') return false;
  const pierInfo = getAnchoredPierTiles(state.anchoredShip, state.localOrigin);
  if (!pierInfo) return false;
  return Math.hypot(state.player.x - pierInfo.shipTx, state.player.y - pierInfo.shipTy) <= 2.2;
}

function advanceWorldMinutesWithFactions(minutes) {
  const prevDay = state.dayCount;
  state.totalMinutes += minutes;
  syncClockDerived();
  if (state.dayCount > prevDay) {
    stepFactions(state.dayCount - prevDay);
    renderFactionsDrawer();
  }
}

function sailToRoute(route) {
  if (state.inventory.gold < route.cost) {
    return { ok: false, msg: `Necesitás ${route.cost} 💰 para zarpar hacia ${route.name}` };
  }
  state.inventory.gold -= route.cost;
  advanceWorldMinutesWithFactions(route.hours * 60);

  const landing = findSafeLandingNear(route.lat, route.lon);
  state.anchoredShip = {
    routeId: route.id,
    routeName: route.name,
    lat: landing.lat,
    lon: landing.lon,
    oceanDx: landing.oceanDx,
    oceanDy: landing.oceanDy,
    cost: route.cost,
    hours: route.hours
  };
  sendMountBackToStable();
  state.localOrigin = { lat: landing.lat, lon: landing.lon };
  state.selected = { lat: landing.lat, lon: landing.lon };
  state.centerLat = landing.lat;
  state.centerLon = landing.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.coord = { lat: landing.lat, lon: landing.lon };
  state.campfire = null;
  state.lastBiome = landing.biome;

  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  syncLocalConvoys(true);

  ensurePlayerSkills(state.player);
  let discTxt = '';
  if (!state.player.visitedPorts.includes(route.id)) {
    state.player.visitedPorts.push(route.id);
    const lvlRes = grantXp(state.player, route.discoverXp);
    discTxt = ` (+${route.discoverXp} XP por descubrir ruta)`;
    if (lvlRes.leveledUp) {
      addLog(`¡Subiste al Nivel ${lvlRes.level}!`, 'look');
    }
  }

  closeNpcModal();
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = `Desembarcaste en ${route.name} (${landing.biome}) tras ${route.hours}h de viaje${discTxt}.`;
  spawnFloatingText(`⛵ ${route.name}`, '#38bdf8');
  addLog(msg, 'info');
  showToast(msg);
  return { ok: true, msg, closeModal: true };
}

function travelByCaravan(route) {
  if (state.inventory.gold < route.cost) {
    return { ok: false, msg: `Necesitás ${route.cost} 💰 para viajar en caravana hacia ${route.name}` };
  }
  state.inventory.gold -= route.cost;
  advanceWorldMinutesWithFactions(route.hours * 60);

  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: route.lat, lon: route.lon };
  state.selected = { lat: route.lat, lon: route.lon };
  state.centerLat = route.lat;
  state.centerLon = route.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.coord = { lat: route.lat, lon: route.lon };
  state.campfire = null;
  const landedTile = sampleLocalTile(route.lat, route.lon);
  state.lastBiome = landedTile ? landedTile.biome : 'Camino Real';

  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);

  ensurePlayerSkills(state.player);
  let discTxt = '';
  if (!state.player.visitedCaravans.includes(route.id)) {
    state.player.visitedCaravans.push(route.id);
    const lvlRes = grantXp(state.player, route.discoverXp);
    discTxt = ` (+${route.discoverXp} XP por descubrir ruta terrestre)`;
    if (lvlRes.leveledUp) {
      addLog(`¡Subiste al Nivel ${lvlRes.level}!`, 'look');
    }
  }

  closeNpcModal();
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = `Llegaste en caravana a ${route.name} (${route.km} km · ${route.hours}h)${discTxt}.`;
  spawnFloatingText(`🐴 ${route.name}`, '#f59e0b');
  addLog(msg, 'info');
  showToast(msg);
  return { ok: true, msg, closeModal: true };
}

/**
 * ¿Este tile frena a una caravana o a un barco? Además del terreno natural,
 * mira el layout del pueblo que cubre ese tile: muros, props (macizo rocoso,
 * carro estacionado, estante, mostrador…), casas enteras aunque la puerta sea
 * caminable, el muelle para las caravanas y todo el pueblo para los barcos.
 * En Lórien bloquea también las copas decorativas del bosque que lo rodea.
 */
function isConvoyTileBlocked(tx, ty, kind) {
  if (!state.localOrigin) return false;
  const coord = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, tx * TILE_METERS, -ty * TILE_METERS);
  const tile = sampleLocalTile(coord.lat, coord.lon);
  if (!isWalkableForConvoy(kind, tile)) return true;
  if (!state.showFactions) return false;
  const tl = getTownLayout(factionState.settlements, state.localOrigin, coord.lat, coord.lon, 0);
  if (!tl) return false;
  const tt = tl.tiles.get(`${tx},${ty}`);
  if (tt) {
    if (kind === 'ship') return true;
    if (!tt.walkable || tt.buildingId) return true;
    if (tt.floorType === 'pier') return true;
  } else if (kind !== 'ship' && tl.townType === 'elves' && !tl.isUnderground) {
    // Fuera de la rejilla del pueblo: el manto de copas del bosque es pared.
    // Adentro mandan las reglas del pueblo (las calles quedan transitables).
    const forest = getLorienForest(tl);
    if (forest && lorienForestIsObstacle(forest, tx, ty, tile)) return true;
  }
  return false;
}

function syncLocalConvoys(forceReset = false) {
  if (state.viewMode !== 'local') return;
  const active = getActiveConvoys(state.totalMinutes || 0, factionState.settlements);
  const existingMap = new Map((forceReset ? [] : state.localConvoys || []).map(c => [c.id, c]));
  const nextList = [];
  for (const c of active) {
    if (state.pinnedConvoyId && c.id === state.pinnedConvoyId) {
      const pinned = buildPinnedLocalConvoy(c, state.localOrigin, state.player.x, state.player.y, isConvoyTileBlocked);
      if (pinned) nextList.push(pinned);
      continue;
    }
    const prev = existingMap.get(c.id);
    if (prev && Math.hypot(prev.tx - state.player.x, prev.ty - state.player.y) <= 38) {
      prev.dir = c.dir;
      prev.etaHours = c.etaHours;
      prev.cargoLabel = c.cargoLabel;
      nextList.push(prev);
    } else {
      const built = buildLocalConvoyFromAtlas(c, state.localOrigin, isConvoyTileBlocked);
      if (built) nextList.push(built);
    }
  }
  state.pinnedConvoyId = null;
  state.localConvoys = nextList;
}

function getNearbyLocalConvoy() {
  if (state.viewMode !== 'local' || !Array.isArray(state.localConvoys)) return null;
  for (const lc of state.localConvoys) {
    if (Math.hypot(lc.tx - state.player.x, lc.ty - state.player.y) <= 2.8) return lc;
  }
  return null;
}

function getRepInfoForSettlement(settlement) {
  const factionId = settlement?.factionId || settlement?.townType || 'humans';
  ensurePlayerSkills(state.player);
  const rep = state.player.reputation?.[factionId] || 0;
  return { factionId, rep, rank: getReputationRank(rep) };
}

function adjustFactionRep(factionId, delta) {
  if (!factionId || !FACTION_DEFS[factionId] || !delta) return;
  ensurePlayerSkills(state.player);
  const prev = state.player.reputation[factionId] || 0;
  const prevRank = getReputationRank(prev);
  const next = Math.max(-100, Math.min(200, prev + delta));
  state.player.reputation[factionId] = next;
  const nextRank = getReputationRank(next);
  if (nextRank.label !== prevRank.label) {
    const fName = FACTION_DEFS[factionId]?.name || factionId;
    addLog(`⭐ Tu reputación con ${fName} ahora es ${nextRank.label} (${next}).`, 'look');
  }
}

function buyShopWithRep(itemId, baseCost, settlement, stockKey) {
  const { rank } = getRepInfoForSettlement(settlement);
  const adjCost = Math.max(1, Math.round(baseCost * rank.buyMult));
  return buyFromSettlementShop(state.inventory, itemId, adjCost, settlement, stockKey);
}

function sellShopWithRep(filterIds, settlement) {
  const { factionId, rank } = getRepInfoForSettlement(settlement);
  const res = sellResourcesToSettlement(state.inventory, filterIds, settlement, rank.sellMult);
  if (res.ok) {
    const repGain = res.count >= 5 ? 2 : 1;
    adjustFactionRep(factionId, repGain);
    res.msg += ` (+${repGain} Rep)`;
  }
  return res;
}

function deliverOrOfferCargoActions(settlement) {
  const actions = [];
  ensurePlayerSkills(state.player);
  const nowMin = state.totalMinutes || 0;
  let cargo = state.player.activeCargo;

  if (cargo && cargo.expiresAt && nowMin > cargo.expiresAt) {
    state.player.activeCargo = null;
    cargo = null;
    actions.push({
      label: '📦 Encargo anterior vencido (plazo de 72h superado)',
      run: () => ({ ok: false, msg: 'El contrato anterior expiró por demora. Podés tomar uno nuevo cuando esté disponible.' })
    });
  }

  if (cargo && settlement && cargo.toTownType === settlement.townType) {
    actions.push({
      label: `📦 Entregar ${cargo.cargoLabel} (+${cargo.rewardGold} 💰 +${cargo.rewardXp} XP)`,
      run: () => {
        state.inventory.gold += cargo.rewardGold;
        const lvlRes = grantXp(state.player, cargo.rewardXp);
        ensureQuestState(state.player).stats.cargoDelivered += 1;
        const destFaction = settlement.factionId || settlement.townType;
        adjustFactionRep(destFaction, 8);
        if (cargo.fromTownType && cargo.fromTownType !== destFaction) {
          adjustFactionRep(cargo.fromTownType, 4);
        }
        if (cargo.fromTownType) {
          state.player.cargoCooldowns[cargo.fromTownType] = nowMin + 24 * 60;
        }
        state.player.cargoCooldowns[settlement.townType] = nowMin + 12 * 60;
        state.player.activeCargo = null;
        if (lvlRes.leveledUp) addLog(`¡Subiste al Nivel ${lvlRes.level}!`, 'look');
        spawnFloatingText(`+${cargo.rewardGold} 💰 +8 Rep`, '#4ade80');
        persistGameQuietly();
        return { ok: true, msg: `Entregaste ${cargo.cargoLabel} en ${settlement.name} (+${cargo.rewardGold} 💰, +${cargo.rewardXp} XP, +8 Rep). Próximo despacho en 12–24h.` };
      }
    });
  } else if (!cargo && settlement && settlement.townType && settlement.townType !== 'orcs') {
    const cdUntil = state.player.cargoCooldowns?.[settlement.townType] || 0;
    if (cdUntil > nowMin) {
      const hLeft = Math.max(1, Math.ceil((cdUntil - nowMin) / 60));
      actions.push({
        label: `⏳ Próximo encargo comercial disponible en ${hLeft}h`,
        run: () => ({ ok: false, msg: `Los mercaderes de ${settlement.name} preparan el próximo envío (disponible en ${hLeft}h).` })
      });
    } else {
      const offer = getCargoOfferForTown(settlement.townType, factionState.settlements, nowMin);
      if (offer) {
        actions.push({
          label: `📦 Aceptar encargo (72h): ${offer.cargoLabel} → ${offer.toName} (+${offer.rewardGold} 💰)`,
          run: () => {
            state.player.activeCargo = offer;
            persistGameQuietly();
            return { ok: true, msg: `Aceptaste llevar ${offer.cargoLabel} hasta ${offer.toName} (plazo: 72h).` };
          }
        });
      }
    }
  } else if (cargo) {
    const hLeft = cargo.expiresAt ? Math.max(1, Math.ceil((cargo.expiresAt - nowMin) / 60)) : 72;
    actions.push({
      label: `📦 Carga activa: ${cargo.cargoLabel} → ${cargo.toName} (${hLeft}h rest.)`,
      run: () => ({ ok: true, msg: `Tenés un encargo activo hacia ${cargo.toName} (+${cargo.rewardGold} 💰, quedan ${hLeft}h).` })
    });
  }
  return actions;
}

function returnToPuertoAlba() {
  const puerto = factionState.settlements.find(st => st.isTown && st.townType === 'humans');
  if (!puerto) return { ok: false, msg: 'No se encontró Puerto Alba' };
  const cost = Math.max(5, Math.round((state.anchoredShip?.cost || 10) * 0.8));
  if (state.inventory.gold < cost) {
    return { ok: false, msg: `Necesitás ${cost} 💰 para el pasaje de regreso` };
  }
  const hours = state.anchoredShip?.hours || 16;
  state.inventory.gold -= cost;
  advanceWorldMinutesWithFactions(hours * 60);

  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: puerto.lat, lon: puerto.lon };
  state.selected = { lat: puerto.lat, lon: puerto.lon };
  state.centerLat = puerto.lat;
  state.centerLon = puerto.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.player.targetAnimalId = null;
  state.player.coord = { lat: puerto.lat, lon: puerto.lon };
  state.campfire = null;

  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);

  closeNpcModal();
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = `Regresaste a Puerto Alba tras ${hours}h de navegación.`;
  spawnFloatingText('⚓ Puerto Alba', '#38bdf8');
  addLog(msg, 'info');
  showToast(msg);
  return { ok: true, msg, closeModal: true };
}

function syncClockDerived() {
  state.worldMinutes = ((state.totalMinutes % 1440) + 1440) % 1440;
  state.dayCount = Math.floor(state.totalMinutes / 1440) + 1;
}

function persistGameQuietly() {
  if (spritePreviewEnabled) return;
  saveGameState(state, factionState);
}

let activeDrawer = null;
function toggleDrawer(id) {
  const panels = document.querySelectorAll('.drawer-panel');
  const btns = document.querySelectorAll('[data-drawer]');
  activeDrawer = activeDrawer === id ? null : id;
  panels.forEach(p => {
    const isOpen = p.id === activeDrawer;
    p.classList.toggle('open', isOpen);
    if (isOpen) p.scrollTop = 0;
  });
  btns.forEach(b => b.classList.toggle('active', b.dataset.drawer === activeDrawer));
}

function closeAllDrawers() {
  activeDrawer = null;
  document.querySelectorAll('.drawer-panel').forEach(p => p.classList.remove('open'));
  document.querySelectorAll('[data-drawer]').forEach(b => b.classList.remove('active'));
}

const eventLog = [];
function addLog(msg, type = 'info') {
  const utc = formatUtcTime(state.worldMinutes);
  eventLog.push({ utc, msg, type });
  if (eventLog.length > 20) eventLog.shift();
  const ticker = document.getElementById('logTickerText');
  if (ticker) ticker.textContent = `[${utc}] ${msg}`;
  const tickerBox = document.getElementById('logTicker');
  if (tickerBox) tickerBox.classList.toggle('warn', type === 'warn');
  const box = document.getElementById('logBox');
  if (!box) return;
  box.innerHTML = eventLog
    .map(e => `<div class="log-entry ${e.type}">[${e.utc}] ${e.msg}</div>`)
    .join('');
  box.scrollTop = box.scrollHeight;
}

function spawnFloatingText(text, color = '#fef08a', opts = null) {
  const combat = Boolean(opts && opts.combat);
  state.floatingTexts.push({
    text,
    color,
    createdAt: performance.now(),
    combat,
    jitterX: combat ? (Math.random() * 18 - 9) : 0
  });
  if (state.floatingTexts.length > 8) state.floatingTexts.shift();
}

/** Charco de sangre o cadáver temporal en el suelo del sector local */
function spawnGroundFx(tx, ty, opts = {}) {
  const kind = opts.kind || 'blood';
  const now = performance.now();
  const lifeMs = kind === 'corpse' ? 18000 : 4200;
  state.groundFx.push({
    tx,
    ty,
    kind,
    color: opts.color || 'rgba(153, 27, 27, 0.72)',
    label: opts.label || '',
    species: opts.species || '',
    createdAt: now,
    expiresAt: now + lifeMs,
    jitter: Math.random() * Math.PI * 2
  });
  if (state.groundFx.length > 48) state.groundFx.shift();
}

function spawnCombatGroundFx(res) {
  if (!res || typeof res.tx !== 'number') return;
  spawnGroundFx(res.tx, res.ty, {
    kind: 'blood',
    color: res.bloodColor,
    species: res.species
  });
  if (res.killed) {
    spawnGroundFx(res.tx, res.ty, {
      kind: 'corpse',
      color: res.bloodColor,
      label: res.name || '',
      species: res.species
    });
  }
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 2200);
}

let interactSettleTimer = null;
function scheduleSettleRender(delayMs = 130) {
  clearTimeout(interactSettleTimer);
  interactSettleTimer = setTimeout(() => {
    if (state.isInteracting) {
      state.isInteracting = false;
      render();
    }
  }, delayMs);
}

function render() {
  if (state.viewMode === 'atlas') {
    renderAtlas(canvas, ctx, state);
  } else {
    renderLocalSector(canvas, ctx, state, minimapCanvas);
  }
  updateHUD();
}

function updateHUD() {
  const lodLabel = document.getElementById('lodLabel');
  const lodDot = document.getElementById('lodDot');

  const activeCoord = state.viewMode === 'local' ? state.player.coord : state.selected;
  const solar = getSolarState(activeCoord.lat, activeCoord.lon, state.worldMinutes);
  document.getElementById('clockUtc').textContent = `D${state.dayCount} · ${solar.phaseIcon} ${solar.timeStr}`;
  document.getElementById('timeSlider').value = Math.floor(state.worldMinutes) % 1440;

  if (state.viewMode === 'local') {
    if (lodLabel) lodLabel.textContent = `Z:${state.player.zLevel} · ${state.player.steps} pasos`;
    if (lodDot) lodDot.style.background = '#38bdf8';
    const zsEl = document.getElementById('inspZoneSteps');
    if (zsEl) zsEl.textContent = `Z:${state.player.zLevel} · ${state.player.steps} pasos`;

    const { lat, lon } = state.player.coord;
    const tile = sampleLocalTile(lat, lon);
    const weather = getWeather(lat, lon, tile, state.worldMinutes, tile.elev);
    const effTemp = tile.tempC + (state.showDayNight ? solar.diurnalTempOffset : 0);

    document.getElementById('inspCoords').textContent = formatCoord(lat, lon, 4);
    document.getElementById('inspBiome').textContent = tile.biome;
    document.getElementById('inspElev').textContent = `${tile.meters >= 0 ? '+' : ''}${tile.meters} m (Z:${state.player.zLevel})`;
    document.getElementById('inspSector').textContent = getSectorId(lat, lon, 10);
    document.getElementById('inspClimate').textContent = `${effTemp}°C · ${weather.weatherIcon} ${weather.weatherLabel}`;
    document.getElementById('inspRegion').textContent = state.player.lastSlopeLabel;
    document.getElementById('scaleLine').style.width = `${Math.round(32 * state.localZoom * 3)}px`;
    document.getElementById('scaleText').textContent = `${TILE_METERS * 3} m`;

    document.getElementById('hpText').textContent = `${state.player.hp}/${state.player.maxHp}`;
    document.getElementById('hpFill').style.width = `${(state.player.hp / state.player.maxHp) * 100}%`;
    document.getElementById('manaText').textContent = `${state.player.mana}/${state.player.maxMana}`;
    document.getElementById('manaFill').style.width = `${(state.player.mana / state.player.maxMana) * 100}%`;
    const xpText = document.getElementById('xpText');
    const xpFill = document.getElementById('xpFill');
    if (xpText) xpText.textContent = `${state.player.xp}/${state.player.xpToNext}`;
    if (xpFill) xpFill.style.width = `${Math.min(100, (state.player.xp / state.player.xpToNext) * 100)}%`;
    updateTargetPill();
    updateZonePill();

    const realStam = state.realisticStamina || !FREE_EXPLORATION_MODE;
    if (!realStam) {
      document.getElementById('staminaText').textContent = 'Libre (∞)';
      document.getElementById('staminaFill').style.width = '100%';
    } else {
      document.getElementById('staminaText').textContent = `${state.player.stamina}/${state.player.maxStamina}`;
      document.getElementById('staminaFill').style.width = `${state.player.stamina}%`;
    }

    const hVal = Math.round(state.player.hunger ?? 100);
    const hMax = state.player.maxHunger ?? 100;
    const hText = document.getElementById('hungerText');
    const hFill = document.getElementById('hungerFill');
    if (hText) hText.textContent = hVal <= 0 ? '¡Hambriento! (0%)' : `${hVal}/${hMax}`;
    if (hFill) hFill.style.width = `${Math.max(0, Math.min(100, (hVal / hMax) * 100))}%`;

    const miniMana = document.getElementById('miniManaFill');
    if (miniMana) miniMana.style.width = `${Math.max(0, Math.min(100, (state.player.mana / state.player.maxMana) * 100))}%`;
    document.getElementById('miniHpFill').style.width = `${(state.player.hp / state.player.maxHp) * 100}%`;
    const miniHpText = document.getElementById('miniHpText');
    const miniManaText = document.getElementById('miniManaText');
    if (miniHpText) miniHpText.textContent = `${Math.round(state.player.hp)}/${state.player.maxHp}`;
    if (miniManaText) miniManaText.textContent = `${Math.round(state.player.mana)}/${state.player.maxMana}`;
    updatePoisonPill();
    updateMountPill();
    updateActionFab(tile);
    return;
  }

  if (state.zoom < 2.5) {
    lodLabel.textContent = `Mundo (${state.zoom.toFixed(1)}x)`;
    lodDot.style.background = '#34d399';
  } else if (state.zoom < 8) {
    lodLabel.textContent = `Región (${state.zoom.toFixed(1)}x)`;
    lodDot.style.background = '#facc15';
  } else {
    lodLabel.textContent = `Sector (${state.zoom.toFixed(1)}x)`;
    lodDot.style.background = '#38bdf8';
  }
  const zsAtlas = document.getElementById('inspZoneSteps');
  if (zsAtlas) zsAtlas.textContent = `Atlas ${state.zoom.toFixed(1)}x`;

  const { lat, lon } = state.selected;
  const cell = sampleWorld(lat, lon, 6, state.zoom);
  const weather = getWeather(lat, lon, cell, state.worldMinutes, cell.elev);
  const effTemp = cell.tempC + (state.showDayNight ? solar.diurnalTempOffset : 0);

  document.getElementById('inspCoords').textContent = formatCoord(lat, lon, 2);
  document.getElementById('inspBiome').textContent = cell.biome;
  document.getElementById('inspElev').textContent = `${cell.meters >= 0 ? '+' : ''}${cell.meters} m`;
  document.getElementById('inspSector').textContent = getSectorId(lat, lon, state.zoom);
  document.getElementById('inspClimate').textContent = `${effTemp}°C · ${weather.weatherIcon} ${weather.weatherLabel}`;

  let nearest = 'Mar Abierto';
  let bestDist = 1800;
  LANDMARKS.forEach(lm => {
    const d = haversineKm({ lat, lon }, lm);
    if (d < bestDist) {
      bestDist = d;
      nearest = lm.name;
    }
  });
  document.getElementById('inspRegion').textContent = nearest;

  const { lonSpan } = getViewSpan(canvas, state.zoom);
  const kmPerDegreeLon = (2 * Math.PI * EARTH_RADIUS_KM * Math.cos((state.centerLat * Math.PI) / 180)) / 360;
  const totalWidthKm = Math.max(1, lonSpan * Math.max(0.15, kmPerDegreeLon));
  const targetPx = 70;
  const rawKm = (targetPx / Math.max(1, canvas.width)) * totalWidthKm;
  const niceSteps = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000];
  const niceKm = niceSteps.find(s => s >= rawKm) || 10000;
  const barPx = Math.max(28, Math.min(120, (niceKm / totalWidthKm) * canvas.width));
  document.getElementById('scaleLine').style.width = `${Math.round(barPx)}px`;
  document.getElementById('scaleText').textContent = `${niceKm.toLocaleString('es-AR')} km`;
}

function enterLocalMode(preservePlayerPos = false) {
  state.viewMode = 'local';
  if (!preservePlayerPos) {
    state.compassTarget = null;
    state.localOrigin = { ...state.selected };
    const prev = state.player;
    const fresh = createPlayer(state.selected.lat, state.selected.lon);
    if (prev) {
      fresh.level = prev.level;
      fresh.xp = prev.xp;
      fresh.xpToNext = prev.xpToNext;
      fresh.maxHp = prev.maxHp;
      fresh.hp = Math.min(prev.maxHp, Math.max(1, prev.hp));
      fresh.maxMana = prev.maxMana;
      fresh.mana = prev.mana;
      fresh.steps = prev.steps || 0;
      fresh.respawnPoint = prev.respawnPoint || null;
      fresh.skills = prev.skills || fresh.skills;
      fresh.trades = prev.trades || fresh.trades;
      fresh.knownRecipes = prev.knownRecipes || fresh.knownRecipes;
      fresh.knownSpells = prev.knownSpells || fresh.knownSpells;
      fresh.weaponHotbars = prev.weaponHotbars ? JSON.parse(JSON.stringify(prev.weaponHotbars)) : fresh.weaponHotbars;
      fresh.radialSlots = prev.radialSlots ? { ...prev.radialSlots } : fresh.radialSlots;
      fresh.activeBuffs = prev.activeBuffs ? { ...prev.activeBuffs } : fresh.activeBuffs;
      fresh.activeCombatMode = prev.activeCombatMode || 'weapon';
      fresh.chaseMode = typeof prev.chaseMode === 'boolean' ? prev.chaseMode : true;
      fresh.fightStance = prev.fightStance === 'offensive' || prev.fightStance === 'defensive' ? prev.fightStance : 'balanced';
      fresh.autoAttack = false;
      fresh.hunger = typeof prev.hunger === 'number' ? prev.hunger : 100;
      fresh.maxHunger = prev.maxHunger || 100;
      fresh.visitedPorts = Array.isArray(prev.visitedPorts) ? [...prev.visitedPorts] : [];
      fresh.visitedCaravans = Array.isArray(prev.visitedCaravans) ? [...prev.visitedCaravans] : [];
      fresh.activeCargo = prev.activeCargo ? { ...prev.activeCargo } : null;
      fresh.cargoCooldowns = prev.cargoCooldowns ? { ...prev.cargoCooldowns } : {};
      fresh.reputation = prev.reputation ? { ...prev.reputation } : fresh.reputation;
      fresh.orcsSlain = prev.orcsSlain || 0;
      fresh.orcsClaimed = prev.orcsClaimed || 0;
      fresh.quests = prev.quests ? JSON.parse(JSON.stringify(prev.quests)) : fresh.quests;
      ensurePlayerSkills(fresh);
    }
    state.player = fresh;
  }
  const lmName = checkLandmarkDiscovery(state.player, state.player.coord.lat, state.player.coord.lon);
  if (lmName) {
    addLog(`🧭 Descubriste el punto emblemático: ${lmName}.`, 'look');
    renderQuestsDrawer();
  }
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  state.measuring = false;
  state.lookMode = false;
  state.isInteracting = false;
  closeAllDrawers();

  canvas.classList.add('local-mode');
  canvas.classList.remove('measuring');
  document.getElementById('btnMeasure').classList.add('hidden');
  document.getElementById('btnBookmarks').classList.add('hidden');
  document.getElementById('quickBar').classList.remove('open');
  document.getElementById('tabLayers').classList.add('hidden');
  document.getElementById('tabFactions').classList.add('hidden');
  resetLocalSettlements();
  resetTowns();
  document.getElementById('btnEnterLocal').classList.add('hidden');
  document.getElementById('btnWalkToSelected')?.classList.add('hidden');
  document.getElementById('actionFab').classList.remove('hidden');
  document.getElementById('attackFab').classList.remove('hidden');
  renderInventoryUI();
  document.getElementById('btnLook').classList.remove('hidden');
  document.getElementById('btnLook').classList.remove('active');
  document.getElementById('lodBadge')?.classList.add('hidden');
  document.getElementById('atlasTabStrip')?.classList.add('hidden');
  document.getElementById('rightMenuStack')?.classList.add('visible');
  document.getElementById('radialWheel')?.classList.add('visible');
  document.getElementById('spellBar')?.classList.add('visible');
  updateHotbarUI();
  document.getElementById('dpadCard').classList.add('visible');
  document.getElementById('vitalsPill').classList.add('visible');
  document.getElementById('logTicker').classList.add('visible');
  document.getElementById('minimapBox').classList.add('visible');
  document.getElementById('measureBanner').classList.remove('visible');

  const startTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
  state.lastBiome = startTile.biome;
  const townLayout = getActiveLayout();
  const nearSet = getLocalSettlementData(state.localOrigin, state.player.coord.lat, state.player.coord.lon);
  if (townLayout) {
    spawnFloatingText(`⚓ ${townLayout.town.name}`, '#38bdf8');
    const arrMsg = townLayout.townType === 'dwarves'
      ? `Llegaste a ${townLayout.town.name} (Ciudadela Enana). Bajá por las escaleras de piedra a las galerías subterráneas.`
      : townLayout.townType === 'elves'
        ? `Llegaste a ${townLayout.town.name} (Ciudadela Élfica estilo Ab'Dendriel). Explorá el Santuario, Herbolario y Arquería entre troncos vivos.`
        : townLayout.townType === 'orcs'
          ? `⚠️ Entraste a ${townLayout.town.name} (Fortaleza Orca). ¡Zona hostil! Preparate para combatir.`
        : `Llegaste a ${townLayout.town.name} (Ciudad Portuaria). Visitá el Templo, Depósito, Pociones, Taberna, Herrería y Muelle.`;
    addLog(arrMsg, townLayout.townType === 'orcs' ? 'warn' : 'info');
  } else if (nearSet) {
    const def = FACTION_DEFS[nearSet.settlement.factionId];
    spawnFloatingText(`${def.icon} ${nearSet.settlement.name}`, def.color);
    addLog(`Estás en ${nearSet.settlement.name} (${nearSet.settlement.level} de ${def.race}, ${nearSet.settlement.pop} hab.).`, 'info');
  } else {
    spawnFloatingText(`~ ${startTile.biome} ~`, '#4ade80');
  }
  addLog(describeTile(startTile), 'look');
  if (!preservePlayerPos) persistGameQuietly();
  render();
}

function exitLocalMode() {
  state.viewMode = 'atlas';
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.subFloor = 0;
  state.selected = { ...state.player.coord };
  state.centerLat = state.player.coord.lat;
  state.centerLon = state.player.coord.lon;
  state.isInteracting = false;
  closeAllDrawers();

  canvas.classList.remove('local-mode');
  document.getElementById('btnMeasure').classList.remove('hidden');
  document.getElementById('btnBookmarks').classList.remove('hidden');
  document.getElementById('tabLayers').classList.remove('hidden');
  document.getElementById('tabFactions').classList.remove('hidden');
  document.getElementById('btnEnterLocal').classList.remove('hidden');
  document.getElementById('btnWalkToSelected')?.classList.remove('hidden');
  document.getElementById('actionFab').classList.add('hidden');
  document.getElementById('attackFab').classList.add('hidden');
  closeNpcModal();
  document.getElementById('btnLook').classList.add('hidden');
  document.getElementById('lodBadge')?.classList.remove('hidden');
  document.getElementById('atlasTabStrip')?.classList.remove('hidden');
  document.getElementById('rightMenuStack')?.classList.remove('visible');
  document.getElementById('targetPill').classList.add('hidden');
  document.getElementById('radialWheel')?.classList.remove('visible');
  document.getElementById('spellBar')?.classList.remove('visible');
  document.getElementById('dpadCard').classList.remove('visible');
  document.getElementById('vitalsPill').classList.remove('visible');
  document.getElementById('logTicker').classList.remove('visible');
  document.getElementById('minimapBox').classList.remove('visible');
  persistGameQuietly();
  render();
}

function movePlayer(dx, dy, dir, silent = false) {
  if (state.viewMode !== 'local') return false;
  state.player.dir = dir;

  if ((state.realisticStamina || !FREE_EXPLORATION_MODE) && state.player.stamina <= 0) {
    state.player.lastStatus = 'Sin aguante — tocá Descansar (R)';
    state.player.walkTarget = null;
    if (silent) return false;
    addLog('Agotado. Tocá Estado → Descansar (o R).', 'warn');
    showToast('Sin aguante: descansá para seguir');
    render();
    return false;
  }

  const nx = state.player.x + dx;
  const ny = state.player.y + dy;
  const nextCoord = metersToLatLon(
    state.localOrigin.lat,
    state.localOrigin.lon,
    nx * TILE_METERS,
    -ny * TILE_METERS
  );

  const currTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
  const nextTile = sampleLocalTile(nextCoord.lat, nextCoord.lon);
  const townLayout = getActiveLayout();
  const currTownTile = townLayout ? townLayout.tiles.get(`${state.player.x},${state.player.y}`) : null;
  const nextTownTile = townLayout ? townLayout.tiles.get(`${nx},${ny}`) : null;
  const pierInfo = getAnchoredPierTiles(state.anchoredShip, state.localOrigin);
  const nextPierTile = pierInfo ? pierInfo.tiles.get(`${nx},${ny}`) : null;

  let step;
  if (nextPierTile && nextPierTile.isShip) {
    step = {
      allowed: false,
      cost: 0,
      zLevel: 7,
      slopeLabel: 'Velero anclado',
      status: 'Velero amarrado — tocá ⚓ para zarpar'
    };
  } else if (nextPierTile && nextPierTile.isPier) {
    step = {
      allowed: true,
      cost: 0,
      zLevel: 7,
      slopeLabel: 'Muelle costero',
      status: 'Paso firme'
    };
  } else if (nextTownTile) {
    if (!nextTownTile.walkable) {
      step = {
        allowed: false,
        cost: 0,
        zLevel: 7,
        slopeLabel: nextTownTile.townName,
        status: nextTownTile.wall
          ? 'Muro de piedra — rodeá hasta la puerta'
          : nextTownTile.prop === 'mountain_wall'
            ? 'Pared de montaña infranqueable — buscá el sendero'
            : nextTownTile.npc
              ? `${nextTownTile.npc.name} (${nextTownTile.npc.role}) atiende aquí`
              : 'Obstáculo interior'
      };
    } else {
      step = {
        allowed: true,
        cost: 0,
        zLevel: 7,
        slopeLabel: nextTownTile.buildingName || nextTownTile.townName,
        status: 'Paso firme'
      };
    }
  } else {
    const effectiveCurr = (currTownTile && currTownTile.walkable) ? { ...currTile, walkable: true } : currTile;
    step = evaluateStep(effectiveCurr, nextTile, state.inventory, state.realisticStamina);
  }

  state.player.lastSlopeLabel = step.slopeLabel;
  state.player.lastStatus = step.status;

  if (!step.allowed) {
    state.player.walkTarget = null;
    if (silent) return false;
    const now = performance.now();
    if (!state._lastBlockTextAt || now - state._lastBlockTextAt > 900) {
      state._lastBlockTextAt = now;
      spawnFloatingText(`⛔ ${step.status}`, '#fbbf24');
    }
    addLog(step.status, 'warn');
    showToast(step.status);
    render();
    return false;
  }

  state.player.renderFromX = state.player.x;
  state.player.renderFromY = state.player.y;
  state.player.moveAnimStart = performance.now();
  state.player.moveAnimMs = Math.round(150 * getMountSpeedMult(state));
  state.player.x = nx;
  state.player.y = ny;
  if (nextTownTile && nextTownTile.prop === 'stair_down') {
    state.player.subFloor = -1;
    state.player.walkTarget = null;
    resetTowns();
    spawnFloatingText('⬇️ Galerías (Z:6)', '#facc15');
    addLog(`Descendiste a las galerías subterráneas de ${nextTownTile.townName}.`, 'info');
  } else if (nextTownTile && nextTownTile.prop === 'stair_up') {
    state.player.subFloor = 0;
    state.player.walkTarget = null;
    resetTowns();
    spawnFloatingText('⬆️ Superficie', '#38bdf8');
    addLog(`Subiste a la superficie de ${nextTownTile.townName}.`, 'info');
  }
  state.player.steps += 1;
  state.player.zLevel = step.zLevel;
  // Al entrar a un edificio, un subterráneo o una zona cerrada se desmonta solo.
  if (isRidingMount(state)) {
    const rideCheck = canRideHere(state, townLayout);
    if (!rideCheck.ok) {
      state.mounts.riding = false;
      const dm = getActiveMount(state);
      if (dm) {
        const spot = findMountSpotNear(state, townLayout);
        dm.where = 'out';
        dm.tx = spot.tx;
        dm.ty = spot.ty;
      }
      if (!silent) {
        addLog(`${rideCheck.reason}. Te bajaste de la montura.`, 'info');
        showToast(`🐎 ${rideCheck.reason}`);
      }
    }
  }
  if (!nextTownTile) {
    const prevH = state.player.hunger ?? 100;
    const freezing = nextTile.tempC <= 2 && !hasColdProtection(state.inventory);
    const drain = (step.cost >= 4 ? 0.55 : 0.35) + (freezing ? 0.35 : 0);
    if (freezing && state.player.steps % 18 === 0) {
      addLog('🥶 Frío intenso: equipá Chaleco de Lobo o Capa Élfica para evitar desgaste extra.', 'warn');
    }
    state.player.hunger = Math.max(0, prevH - drain);
    if (prevH > 0 && state.player.hunger <= 0) {
      addLog('Tenés hambre (0%): comé algo para recuperar fuerza.', 'warn');
      showToast('¡Tenés hambre! Comé algo de tu mochila');
    }
  }
  if (state.realisticStamina || !FREE_EXPLORATION_MODE) {
    state.player.stamina = Math.max(0, state.player.stamina - step.cost);
  }
  state.player.coord = nextCoord;
  if (nextTownTile && nextTownTile.buildingName && (!currTownTile || currTownTile.buildingId !== nextTownTile.buildingId)) {
    spawnFloatingText(`🚪 ${nextTownTile.buildingName}`, '#fde047');
  } else if (!nextTownTile && nextTile.biome !== state.lastBiome) {
    state.lastBiome = nextTile.biome;
    spawnFloatingText(`~ ${nextTile.biome} ~`, '#4ade80');
  } else if ((state.realisticStamina || !FREE_EXPLORATION_MODE) && step.cost >= 4) {
    spawnFloatingText(`-${step.cost} ⚡`, '#fbbf24');
  }
  if (step.status !== 'Paso firme') {
    addLog(`${step.slopeLabel}: ${step.status}`, 'info');
  }
  render();
  return true;
}

function inspectTileAt(tx, ty) {
  const coord = metersToLatLon(
    state.localOrigin.lat,
    state.localOrigin.lon,
    tx * TILE_METERS,
    -ty * TILE_METERS
  );
  const tile = sampleLocalTile(coord.lat, coord.lon);
  state.player.lookTile = { tx, ty };

  const townLayout = getActiveLayout();
  const tTile = townLayout ? townLayout.tiles.get(`${tx},${ty}`) : null;
  if (tTile) {
    addLog(
      tTile.townType === 'labyrinth'
        ? describeEndgameTile(tTile, { claimed: Boolean(state.worldState.lootedChests && state.worldState.lootedChests.labyrinth_reward) })
        : describeTownTile(tTile),
      'look'
    );
    render();
    return;
  }

  const layout = state.showFactions
    ? getLocalSettlementData(state.localOrigin, state.player.coord.lat, state.player.coord.lon)
    : null;
  const npc = layout ? layout.villagers.find(v => v.tx === tx && v.ty === ty) : null;
  const struct = layout ? layout.structures.find(s => s.tx === tx && s.ty === ty) : null;
  const animal = state.showFauna
    ? getFaunaAt(state.localOrigin, state.player.x, state.player.y, tx, ty, townLayout)
    : null;

  let prefix = '';
  if (npc) {
    const def = FACTION_DEFS[npc.factionId];
    prefix = `Ves un ${npc.role.toLowerCase()} de ${def.race} (${npc.settlement.name}). `;
  } else if (struct) {
    const def = FACTION_DEFS[struct.factionId];
    const stName = struct.type === 'campfire' ? 'una fogata central' : `una vivienda de ${def.race}`;
    prefix = `Ves ${stName} de ${struct.settlement.name} (${struct.settlement.pop} hab.). `;
  } else if (animal) {
    prefix = `${describeFauna(animal)} `;
  }
  const desc = prefix + describeTile(tile);

  addLog(desc, 'look');
  render();
}

let isDragging = false;
let dragStart = { x: 0, y: 0 };
let camStart = { lat: 0, lon: 0 };
let moved = false;
const activePointers = new Map();
let pinchStartDist = 0;
let pinchStartZoom = 1;

function clampCamera() {
  state.zoom = Math.max(state.minZoom, Math.min(state.maxZoom, state.zoom));
  state.centerLat = Math.max(-85, Math.min(85, state.centerLat));
  state.centerLon = ((state.centerLon + 180) % 360 + 360) % 360 - 180;
}

canvas.addEventListener('contextmenu', e => {
  if (state.viewMode === 'local') {
    e.preventDefault();
    const { tx, ty } = screenToLocalTile(canvas, state, e.clientX, e.clientY);
    inspectTileAt(tx, ty);
  }
});

canvas.addEventListener('pointerdown', e => {
  if (state.viewMode === 'local') {
    if (e.button === 2) return;
    closeAllDrawers();
    const { tx, ty } = screenToLocalTile(canvas, state, e.clientX, e.clientY);
    if (state.lookMode) {
      inspectTileAt(tx, ty);
    } else {
      const pdTownLayout = getActiveLayout();
      const clickedAnimal = state.showFauna
        ? getFaunaAt(state.localOrigin, state.player.x, state.player.y, tx, ty, pdTownLayout)
        : null;
      if (clickedAnimal) {
        state.player.targetAnimalId = clickedAnimal.id;
        state.player.autoAttack = true;
        state.player.walkTarget = null;
        state.player.lookTile = null;
        showToast(`🎯 Objetivo: ${faunaName(clickedAnimal)}`);
        render();
      } else {
        state.compassTarget = null;
        state.player.walkTarget = { tx, ty };
        state.player.lookTile = null;
        render();
      }
    }
    return;
  }

  canvas.setPointerCapture(e.pointerId);
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 1) {
    isDragging = true;
    moved = false;
    dragStart = { x: e.clientX, y: e.clientY };
    camStart = { lat: state.centerLat, lon: state.centerLon };
    canvas.classList.add('dragging');
  } else if (activePointers.size === 2) {
    isDragging = false;
    state.isInteracting = true;
    const pts = Array.from(activePointers.values());
    pinchStartDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    pinchStartZoom = state.zoom;
  }
});

canvas.addEventListener('pointermove', e => {
  if (state.viewMode === 'local' || !activePointers.has(e.pointerId)) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

  if (activePointers.size === 2) {
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    if (pinchStartDist > 0) {
      state.isInteracting = true;
      state.zoom = pinchStartZoom * (dist / pinchStartDist);
      clampCamera();
      render();
    }
    return;
  }

  if (!isDragging) return;
  const dx = e.clientX - dragStart.x;
  const dy = e.clientY - dragStart.y;
  if (Math.hypot(dx, dy) > 4) {
    moved = true;
    state.isInteracting = true;
  }

  const { lonSpan, latSpan } = getViewSpan(canvas, state.zoom);
  const rect = canvas.getBoundingClientRect();
  state.centerLon = camStart.lon - (dx / rect.width) * lonSpan;
  state.centerLat = camStart.lat + (dy / rect.height) * latSpan;
  clampCamera();
  if (moved) render();
});

function endPointer(e) {
  if (state.viewMode === 'local') return;
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) pinchStartDist = 0;
  if (isDragging && !moved) {
    const pos = screenToLatLon(canvas, state, e.clientX, e.clientY);
    if (state.measuring) {
      handleMeasureClick(pos);
    } else {
      const rect = canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;
      const clickY = e.clientY - rect.top;
      const convoys = getActiveConvoys(state.totalMinutes || 0, factionState.settlements);
      const hitConvoy = convoys.find(c => {
        const sp = latLonToScreen(canvas, state, c.lat, c.lon);
        return Math.hypot(sp.x - clickX, sp.y - clickY) <= 15;
      });
      if (hitConvoy) {
        const icon = hitConvoy.kind === 'ship' ? '⛵' : '🐴';
        state.selected = { lat: hitConvoy.lat, lon: hitConvoy.lon };
        state.pinnedConvoyId = hitConvoy.id;
        showToast(`${icon} ${hitConvoy.fromName} → ${hitConvoy.toName} · ${hitConvoy.cargoLabel} (~${hitConvoy.etaHours}h) — tocá "Bajar al Sector" para aparecer al lado`);
        render();
        return;
      }
      state.pinnedConvoyId = null;
      const hitSettlement = factionState.settlements.find(s => {
        const sp = latLonToScreen(canvas, state, s.lat, s.lon);
        return Math.hypot(sp.x - clickX, sp.y - clickY) <= 16;
      });
      if (hitSettlement) {
        state.selected = { lat: hitSettlement.lat, lon: hitSettlement.lon };
        showToast(`📍 ${hitSettlement.name} seleccionado — tocá "Bajar al Sector"`);
        render();
        return;
      }
      state.selected = pos;
      render();
    }
  }
  if (activePointers.size === 0) {
    isDragging = false;
    canvas.classList.remove('dragging');
    if (state.isInteracting) {
      state.isInteracting = false;
      render();
    }
  }
}

canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  if (state.viewMode === 'local') {
    state.localZoom = Math.max(0.9, Math.min(2.8, state.localZoom * (e.deltaY < 0 ? 1.12 : 0.89)));
    render();
    return;
  }
  state.isInteracting = true;
  const factor = e.deltaY < 0 ? 1.22 : 0.82;
  const before = screenToLatLon(canvas, state, e.clientX, e.clientY);
  state.zoom *= factor;
  clampCamera();
  const after = screenToLatLon(canvas, state, e.clientX, e.clientY);
  state.centerLon += before.lon - after.lon;
  state.centerLat += before.lat - after.lat;
  clampCamera();
  render();
  scheduleSettleRender(140);
}, { passive: false });

function handleMeasureClick(pos) {
  const textEl = document.getElementById('measureText');
  if (!state.measureP1 || (state.measureP1 && state.measureP2)) {
    state.measureP1 = pos;
    state.measureP2 = null;
    textEl.textContent = `Origen: ${formatCoord(pos.lat, pos.lon)} → Toca destino`;
  } else {
    state.measureP2 = pos;
    const km = Math.round(haversineKm(state.measureP1, state.measureP2));
    const daysFoot = Math.max(1, Math.round(km / 30));
    const daysShip = Math.max(1, Math.round(km / 140));
    textEl.textContent = `${km.toLocaleString('es-AR')} km · ~${daysFoot}d a pie / ~${daysShip}d barco`;
  }
  render();
}

document.querySelectorAll('[data-drawer]').forEach(btn => {
  btn.addEventListener('click', () => toggleDrawer(btn.dataset.drawer));
});

const appearanceSelect = document.getElementById('appearanceSelect');
if (appearanceSelect) {
  appearanceSelect.addEventListener('change', () => {
    const appearance = appearanceSelect.value;
    if (!Object.keys(CHARACTER_APPEARANCES).includes(appearance)) {
      appearanceSelect.value = state.player.appearance || 'base';
      return;
    }
    state.player.appearance = appearance;
    persistGameQuietly();
    render();
    showToast(`Apariencia guardada: ${CHARACTER_APPEARANCES[appearance]}`);
  });
}

document.getElementById('logTicker').addEventListener('click', () => toggleDrawer('drawerLog'));



document.getElementById('btnEnterLocal').addEventListener('click', () => enterLocalMode(false));
document.getElementById('btnWalkToSelected')?.addEventListener('click', () => {
  if (!state.selected) return;
  state.compassTarget = { lat: state.selected.lat, lon: state.selected.lon };
  state.pinnedConvoyId = null;
  enterLocalMode(true);
  const km = haversineKm(state.player.coord, state.compassTarget);
  const distTxt = km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1)} km`;
  showToast(`🧭 Caminando hacia destino (${distTxt}) — tocá WASD o flechas para detener`);
});
document.getElementById('minimapBox')?.addEventListener('click', () => {
  if (state.viewMode !== 'local') return;
  exitLocalMode();
  showToast('🗺️ Marcá un punto en el mapa y tocá "🧭 Ir caminando" para caminar hacia allí');
});

document.getElementById('btnLook').addEventListener('click', () => {
  state.lookMode = !state.lookMode;
  document.getElementById('btnLook').classList.toggle('active', state.lookMode);
  showToast(state.lookMode ? 'Look activo: tocá un tile o animal para examinar' : 'Modo Caminar activo');
});

document.getElementById('btnRest').addEventListener('click', () => {
  restPlayer(state.player);
  spawnFloatingText('Descansado', '#34d399');
  addLog('Descansaste en el campamento.', 'info');
  render();
});

// Joystick analógico continuo (apretar una vez y deslizar el dedo)
const JOY_DEAD_ZONE = 9;      // zona muerta del centro (px)
const JOY_HOLD_DELAY = 280;   // demora antes de repetir mientras se mantiene apretado (ms)
const JOY_REPEAT_MS = 140;    // intervalo entre pasos al mantener (ms)
const JOY_CORNER_MIN = 0.35;  // peso mínimo del eje secundario para deslizar en una esquina
const JOY_DIR_VEC = { N: [0, -1], S: [0, 1], E: [1, 0], W: [-1, 0] };
const joyState = {
  active: false,
  pointerId: null,
  dx: 0,
  dy: 0,
  dir: null,        // dirección principal (4 ejes)
  altDir: null,     // dirección secundaria: se usa para deslizar si la principal está bloqueada
  altWeight: 0,     // fuerza del eje secundario respecto del principal
  nextStepAt: 0,    // próximo paso permitido mientras se mantiene
  blockedMsgAt: 0
};
const joyBase = document.getElementById('joystickBase');
const joyKnob = document.getElementById('joystickKnob');
function pickJoyDirs(dx, dy, prevDir) {
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const hDir = dx > 0 ? 'E' : 'W';
  const vDir = dy > 0 ? 'S' : 'N';
  // Histéresis: si ya veníamos empujando en un eje, el otro debe superarlo por un margen para cambiar.
  const margin = 5;
  let horiz;
  if (prevDir === 'E' || prevDir === 'W') horiz = ax + margin >= ay;
  else if (prevDir === 'N' || prevDir === 'S') horiz = ax >= ay + margin;
  else horiz = ax >= ay;
  const primary = horiz ? ax : ay;
  const secondary = horiz ? ay : ax;
  return { dir: horiz ? hDir : vDir, altDir: horiz ? vDir : hDir, weight: primary > 0 ? secondary / primary : 0 };
}
function updateJoystickFromEvent(e) {
  const rect = joyBase.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx;
  let dy = e.clientY - cy;
  const maxR = 30;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  joyKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;
  joyState.dx = dx;
  joyState.dy = dy;
  if (dist < JOY_DEAD_ZONE) {
    // Centro: no camina y se reinicia la demora (el próximo empuje vuelve a dar un paso seco).
    joyState.dir = null;
    joyState.altDir = null;
    joyState.altWeight = 0;
    joyState.nextStepAt = 0;
    return;
  }
  const prevDir = joyState.dir;
  const picked = pickJoyDirs(dx, dy, prevDir);
  joyState.dir = picked.dir;
  joyState.altDir = picked.altDir;
  joyState.altWeight = picked.weight;
  if (picked.dir !== prevDir) {
    // Empuje nuevo (o cambio de rumbo): un paso inmediato y recién después la demora de repetición.
    joyState.nextStepAt = performance.now() + JOY_HOLD_DELAY;
    stepWithJoystick();
  }
}
// Un paso del joystick: primero el eje principal; si está bloqueado y el empuje es diagonal, desliza por el libre.
function stepWithJoystick() {
  if (state.viewMode !== 'local' || !joyState.dir) return false;
  const tryDir = dir => {
    const v = JOY_DIR_VEC[dir];
    return movePlayer(v[0], v[1], dir, true);
  };
  if (tryDir(joyState.dir)) return true;
  if (joyState.altDir && joyState.altWeight >= JOY_CORNER_MIN && tryDir(joyState.altDir)) return true;
  // Bloqueado de verdad: aviso con el mismo throttling que el resto de los choques.
  const nowMs = performance.now();
  if (nowMs - joyState.blockedMsgAt > 900) {
    joyState.blockedMsgAt = nowMs;
    const v = JOY_DIR_VEC[joyState.dir];
    movePlayer(v[0], v[1], joyState.dir);
  }
  return false;
}
function resetJoystick() {
  joyState.active = false;
  joyState.pointerId = null;
  joyState.dx = 0;
  joyState.dy = 0;
  joyState.dir = null;
  joyState.altDir = null;
  joyState.altWeight = 0;
  joyState.nextStepAt = 0;
  joyBase.classList.remove('active');
  joyKnob.style.transform = 'translate(0px, 0px)';
}
joyBase.addEventListener('pointerdown', e => {
  e.preventDefault();
  e.stopPropagation();
  state.player.walkTarget = null;
  // Movimiento manual: cancelar autoataque para no volver solos al enemigo
  state.player.autoAttack = false;
  joyBase.setPointerCapture(e.pointerId);
  joyState.active = true;
  state.compassTarget = null;
  joyState.pointerId = e.pointerId;
  joyBase.classList.add('active');
  updateJoystickFromEvent(e);
});
joyBase.addEventListener('pointermove', e => {
  if (!joyState.active || e.pointerId !== joyState.pointerId) return;
  e.preventDefault();
  updateJoystickFromEvent(e);
});
joyBase.addEventListener('pointerup', e => {
  if (e.pointerId === joyState.pointerId) resetJoystick();
});
joyBase.addEventListener('pointercancel', e => {
  if (e.pointerId === joyState.pointerId) resetJoystick();
});
joyBase.addEventListener('lostpointercapture', e => {
  if (e.pointerId === joyState.pointerId) resetJoystick();
});

function renderInventoryUI() {
  const goldEl = document.getElementById('goldText');
  const equipEl = document.getElementById('equipText');
  const slotsEl = document.getElementById('equipSlots');
  const gridEl = document.getElementById('invGrid');
  const craftEl = document.getElementById('craftList');
  const lvlEl = document.getElementById('charLevelTitle');
  const inv = ensureInventorySlots(state.inventory);
  const appearanceSelect = document.getElementById('appearanceSelect');

  if (appearanceSelect) {
    appearanceSelect.value = CHARACTER_APPEARANCES[state.player.appearance]
      ? state.player.appearance
      : 'base';
  }

  if (lvlEl) lvlEl.textContent = `Explorador Nv.${state.player.level} · XP ${state.player.xp}/${state.player.xpToNext}`;
  if (goldEl) goldEl.textContent = `💰 ${inv.gold} oro`;

  ensurePlayerSkills(state.player);
  const atkDmg = getPlayerAttackDamage(state.player, inv);
  const poisonDefDown = getPoisonDefensePenalty(state.player);
  const defVal = getPlayerDefense(inv) + getShieldDefenseBonus(state.player, inv) + getStanceDefenseBonus(state.player, inv) - poisonDefDown;
  const templeName = state.player.respawnPoint ? state.player.respawnPoint.townName : 'Sin vincular';
  const armorWeight = getArmorWeight(inv);
  const weightSlowPct = Math.round((getArmorWeightSlow(inv) + getPoisonStepSlow(state.player)) * 100);
  const weightTxt = armorWeight > 0 ? ` · Peso: ${armorWeight} ⚖️ (-${weightSlowPct}% paso)` : '';
  const poisonTxt = getActivePoison(state.player) ? ` · 🧪 ${poisonStatusText(state.player)}` : '';
  const wpnPoison = getActiveWeaponPoison(state.player);
  const wpnPoisonTxt = wpnPoison ? ` · 🧴 Arma envenenada (${Math.ceil(wpnPoison.remainingMs / 1000)} s)` : '';
  if (equipEl) equipEl.textContent = `Ataque: ${atkDmg} ⚔️ · Defensa: ${defVal} 🛡️ (-${Math.round(getDefenseMitigation(defVal) * 100)}% daño)${weightTxt}${poisonTxt}${wpnPoisonTxt} · ⛪ ${templeName}`;

  const renderBarCard = (icon, name, lvl, xp, fillColor) => {
    const need = getSkillXpToNext(lvl);
    const pct = Math.max(0, Math.min(100, Math.round((xp / Math.max(1, need)) * 100)));
    return `<div class="skill-bar-card">
      <div class="skill-bar-head"><span>${icon} ${name}</span><strong>Nv.${lvl}</strong></div>
      <div class="stamina-bar-bg"><div class="stamina-bar-fill" style="width:${pct}%;background:${fillColor};"></div></div>
      <div class="skill-bar-sub">${xp}/${need} XP</div>
    </div>`;
  };

  const skillsEl = document.getElementById('skillsBox');
  if (skillsEl) {
    skillsEl.className = 'skills-box-bars';
    skillsEl.innerHTML = SKILL_DEFS.map(sd => {
      const sk = state.player.skills[sd.key] || { level: 1, xp: 0 };
      return renderBarCard(sd.icon, sd.name, sk.level, sk.xp, '#38bdf8');
    }).join('');
  }

  const tradesEl = document.getElementById('tradesBox');
  if (tradesEl) {
    tradesEl.className = 'skills-box-bars';
    tradesEl.style.gridTemplateColumns = '';
    tradesEl.style.marginTop = '6px';
    tradesEl.innerHTML = TRADE_DEFS.map(td => {
      const tr = state.player.trades[td.key] || { level: 1, xp: 0 };
      return renderBarCard(td.icon, td.name, tr.level, tr.xp, '#f59e0b');
    }).join('');
  }

  const spellsEl = document.getElementById('spellsBox');
  if (spellsEl) {
    const wType = getWeaponType(inv, ITEMS);
    const wMeta = WEAPON_TYPE_META[wType] || WEAPON_TYPE_META.unarmed;
    const avail = getAvailableAbilitiesForWeapon(state.player, inv, ITEMS);
    if (avail.length === 0) {
      spellsEl.innerHTML = `<div style="font-size:11px;color:#94a3b8;">Sin técnicas para <strong>${wMeta.icon} ${wMeta.label}</strong> aún. Hablá con maestros en los pueblos.</div>`;
    } else {
      spellsEl.innerHTML = avail.map(ab => {
        const costTxt = ab.manaCost > 0 ? `${ab.manaCost}✨` : ab.staminaCost > 0 ? `${ab.staminaCost}⚡` : '';
        return `<button class="btn spell-btn" data-char-ability="${ab.id}" title="${ab.desc}">${ab.icon} ${ab.name}${costTxt ? ` (${costTxt})` : ''}</button>`;
      }).join('');
      spellsEl.querySelectorAll('[data-char-ability]').forEach(b => {
        b.addEventListener('click', () => executeAbility(b.dataset.charAbility));
      });
    }
  }

  const slotHosts = [
    { el: document.getElementById('slotWeaponHost'), label: 'Arma', id: inv.equippedWeapon },
    { el: document.getElementById('slotShieldHost'), label: 'Escudo', id: inv.equippedShield },
    { el: document.getElementById('slotToolHost'), label: 'Herramienta', id: inv.equippedTool },
    { el: document.getElementById('slotHeadHost'), label: 'Casco', id: inv.equippedHead },
    { el: document.getElementById('slotArmorHost'), label: 'Armadura', id: inv.equippedArmor },
    { el: document.getElementById('slotLegsHost'), label: 'Pantalón', id: inv.equippedLegs },
    { el: document.getElementById('slotBootsHost'), label: 'Botas', id: inv.equippedBoots }
  ];
  slotHosts.forEach(s => {
    if (!s.el) return;
    const def = s.id ? ITEMS[s.id] : null;
    s.el.innerHTML = `<button class="equip-slot ${def ? 'filled' : ''}" style="width:100%;" data-unequip="${s.id || ''}" title="${def ? 'Tocá para guardar' : 'Slot vacío'}">
      <small>${s.label}</small>
      <span>${def ? `${def.icon} ${def.name}` : '— Vacío —'}</span>
    </button>`;
    const b = s.el.querySelector('[data-unequip]');
    if (b && b.dataset.unequip) {
      b.addEventListener('click', () => {
        const res = toggleEquipItem(inv, b.dataset.unequip);
        showToast(res.msg);
        renderInventoryUI();
        persistGameQuietly();
      });
    }
  });

  if (gridEl) {
    const entries = Object.entries(inv.bag).filter(([, qty]) => qty > 0);
    if (entries.length === 0) {
      gridEl.innerHTML = '<span class="inv-empty">Mochila vacía — usá ✋ en el campo</span>';
    } else {
      gridEl.innerHTML = entries
        .map(([id, qty]) => {
          const def = ITEMS[id];
          if (!def) return '';
          if (def.category === 'consumable') {
            const useTitle = `${def.name}${def.healHp ? ` (+${def.healHp} ❤️)` : ''}`;
            return `<button class="inv-slot usable" data-use-item="${id}" title="${useTitle}">
              <span class="inv-slot-qty">${qty}</span>
              <span class="inv-slot-icon">${def.icon}</span>
              <span class="inv-slot-name">${def.name}</span>
            </button>`;
          }
          if (def.category === 'weapon' || def.category === 'tool' || def.category === 'armor') {
            const isEq = inv.equippedWeapon === id || inv.equippedTool === id || inv.equippedArmor === id || inv.equippedHead === id || inv.equippedLegs === id || inv.equippedBoots === id || inv.equippedShield === id;
            return `<button class="inv-slot usable ${isEq ? 'equipped' : ''}" data-equip-item="${id}" title="${def.name}${isEq ? ' (Equipado)' : ' (Tocar para equipar)'}">
              ${isEq ? '<span class="inv-slot-eq">✓</span>' : ''}
              <span class="inv-slot-qty">${qty}</span>
              <span class="inv-slot-icon">${def.icon}</span>
              <span class="inv-slot-name">${def.name}</span>
            </button>`;
          }
          return `<button class="inv-slot" data-inspect-item="${id}" title="${def.name} ×${qty}">
            <span class="inv-slot-qty">${qty}</span>
            <span class="inv-slot-icon">${def.icon}</span>
            <span class="inv-slot-name">${def.name}</span>
          </button>`;
        })
        .join('');

      gridEl.querySelectorAll('[data-inspect-item]').forEach(btn => {
        btn.addEventListener('click', () => {
          const id = btn.dataset.inspectItem;
          const def = ITEMS[id];
          const qty = getItemCount(inv.bag, id);
          if (def) showToast(`${def.icon} ${def.name} ×${qty} — ${def.desc || 'Material'}`);
        });
      });

      gridEl.querySelectorAll('[data-use-item]').forEach(btn => {
        btn.addEventListener('click', () => {
          const res = consumeItem(inv, state.player, btn.dataset.useItem);
          showToast(res.msg);
          if (res.ok) {
            spawnFloatingText(res.msg, '#4ade80');
            addLog(res.msg, 'info');
          }
          renderInventoryUI();
          render();
        });
      });

      gridEl.querySelectorAll('[data-equip-item]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (btn.dataset.held === '1') { btn.dataset.held = ''; return; }
          const res = toggleEquipItem(inv, btn.dataset.equipItem);
          showToast(res.msg);
          renderInventoryUI();
          persistGameQuietly();
        });
      });

      gridEl.querySelectorAll('.inv-slot').forEach(slotBtn => {
        const itemId = slotBtn.dataset.equipItem || slotBtn.dataset.useItem || slotBtn.dataset.inspectItem;
        if (!itemId) return;
        let tmr = null;
        slotBtn.addEventListener('pointerdown', () => {
          slotBtn.dataset.held = '';
          tmr = setTimeout(() => {
            slotBtn.dataset.held = '1';
            openItemInspectModal(itemId);
          }, 450);
        });
        const cancelTmr = () => { if (tmr) { clearTimeout(tmr); tmr = null; } };
        slotBtn.addEventListener('pointerup', cancelTmr);
        slotBtn.addEventListener('pointerleave', cancelTmr);
        slotBtn.addEventListener('pointercancel', cancelTmr);
        slotBtn.addEventListener('contextmenu', (e) => {
          e.preventDefault();
          cancelTmr();
          openItemInspectModal(itemId);
        });
      });
    }
  }

  if (craftEl) {
    const known = state.player.knownRecipes || [];
    const filteredRecipes = CRAFT_RECIPES.filter(r => activeCraftCategory === 'all' || getRecipeCategory(r) === activeCraftCategory);
    craftEl.innerHTML = filteredRecipes
      .map(r => {
        const unlocked = known.includes(r.id);
        const owned = !r.repeatable && (getItemCount(inv.bag, r.id) > 0 || inv.equippedTool === r.id || inv.equippedArmor === r.id || inv.equippedHead === r.id || inv.equippedLegs === r.id || inv.equippedBoots === r.id || inv.equippedShield === r.id || inv.equippedWeapon === r.id);
        const costHtml = Object.entries(r.cost)
          .map(([mId, q]) => {
            const m = ITEMS[mId];
            const has = getItemCount(inv.bag, mId);
            const col = has >= q ? '#4ade80' : '#f87171';
            return `<span style="color:${col};">${m ? m.icon : ''} ${has}/${q}</span>`;
          })
          .join(' · ');
        const subText = unlocked ? `${r.desc} · ${costHtml}` : `🔒 ${r.teacherHint || 'Requiere maestro'}`;
        const btnLabel = !unlocked ? '🔒' : owned ? 'Listo' : 'Crear';
        return `<div class="craft-row">
          <div class="craft-meta">
            <strong>${r.icon} ${r.name}</strong>
            <span>${subText}</span>
          </div>
          <button class="btn ${unlocked && !owned ? 'btn-primary' : ''}" data-craft-id="${r.id}" ${!unlocked || owned ? 'disabled' : ''}>${btnLabel}</button>
        </div>`;
      })
      .join('');

    craftEl.querySelectorAll('[data-craft-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const res = craftRecipe(inv, btn.dataset.craftId, state.player);
        showToast(res.msg);
        addLog(res.msg, res.ok ? 'info' : 'warn');
        if (res.ok) persistGameQuietly();
        renderInventoryUI();
        render();
      });
    });
  }
  updateHotbarUI();
}

const FOOD_PRIORITY = ['estofado', 'pan', 'carne_asada', 'pescado_asado', 'bayas', 'carne', 'pescado_crudo'];
const POTION_PRIORITY = ['tonico_colmillo', 'nectar_elfico', 'pocion_vida'];
const abilityCooldowns = {};
let activePickerSlot = null;
let activeCraftCategory = 'all';
const WEAPON_CYCLE = ['espada_hierro', 'maza_hierro', 'maza_madera', 'hacha_orca', 'hacha_mano', 'pico_hierro', 'arco_elfico', 'arco_corto', 'vara_savia', 'baculo_elemental', 'baculo_igneo'];

function getBestConsumable(inv, list) {
  for (const id of list) {
    if (getItemCount(inv.bag, id) > 0) return id;
  }
  return null;
}

function getTotalConsumables(inv, list) {
  return list.reduce((sum, id) => sum + getItemCount(inv.bag, id), 0);
}

function updateHotbarUI() {
  const inv = state.inventory;
  ensurePlayerSkills(state.player);
  const rSlots = state.player.radialSlots || { food: null, potion: null, utility: 'campfire' };

  const foodChoice = rSlots.food;
  const foodCnt = foodChoice ? getItemCount(inv.bag, foodChoice) : getTotalConsumables(inv, FOOD_PRIORITY);
  const foodBtn = document.getElementById('hbFood');
  const foodIcon = document.getElementById('hbFoodIcon');
  const foodBadge = document.getElementById('hbFoodCount');
  if (foodBtn && foodBadge) {
    if (foodIcon) foodIcon.textContent = foodChoice && ITEMS[foodChoice] ? ITEMS[foodChoice].icon : '🍖';
    foodBadge.textContent = foodCnt;
    foodBtn.classList.toggle('empty-slot', foodCnt === 0 && !foodChoice);
  }

  const potChoice = rSlots.potion;
  const potCnt = potChoice ? getItemCount(inv.bag, potChoice) : getTotalConsumables(inv, POTION_PRIORITY);
  const potBtn = document.getElementById('hbPotion');
  const potIcon = document.getElementById('hbPotionIcon');
  const potBadge = document.getElementById('hbPotionCount');
  if (potBtn && potBadge) {
    if (potIcon) potIcon.textContent = potChoice && ITEMS[potChoice] ? ITEMS[potChoice].icon : '🧪';
    potBadge.textContent = potCnt;
    potBtn.classList.toggle('empty-slot', potCnt === 0 && !potChoice);
  }

  const utilChoice = rSlots.utility || 'campfire';
  const utilIcon = document.getElementById('hbCampfireIcon');
  const utilBadge = document.getElementById('hbCampfireCount');
  if (utilIcon && utilBadge) {
    if (utilChoice === 'campfire') {
      utilIcon.textContent = '🔥';
      utilBadge.classList.add('hidden');
    } else if (utilChoice === 'rest') {
      utilIcon.textContent = '🏕️';
      utilBadge.classList.add('hidden');
    } else if (ITEMS[utilChoice]) {
      utilIcon.textContent = ITEMS[utilChoice].icon;
      utilBadge.textContent = getItemCount(inv.bag, utilChoice);
      utilBadge.classList.remove('hidden');
    }
  }
  const wIcon = document.getElementById('hbWeaponIcon');
  if (wIcon) {
    const wDef = inv.equippedWeapon ? ITEMS[inv.equippedWeapon] : null;
    wIcon.textContent = wDef ? wDef.icon : '✊';
  }

  const wType = getWeaponType(inv, ITEMS);
  const slots = state.player.weaponHotbars[wType] || [null, null, null, null, null];
  const availIds = new Set(getAvailableAbilitiesForWeapon(state.player, inv, ITEMS).map(a => a.id));
  const now = performance.now();

  document.querySelectorAll('#spellBar [data-spell-slot]').forEach(btn => {
    const idx = Number(btn.dataset.spellSlot);
    const abId = slots[idx] && availIds.has(slots[idx]) ? slots[idx] : null;
    const ab = abId ? ABILITY_CATALOG[abId] : null;
    if (!ab) {
      btn.classList.add('empty-slot');
      btn.classList.remove('active', 'cooldown');
      if (btn.dataset.lastIcon !== '＋') { btn.innerHTML = '<span>＋</span>'; btn.dataset.lastIcon = '＋'; }
      btn.title = `Ranura ${idx + 1} libre — tocá para asignar habilidad`;
    } else {
      btn.classList.remove('empty-slot');
      if (btn.dataset.lastIcon !== ab.icon) { btn.innerHTML = `<span>${ab.icon}</span>`; btn.dataset.lastIcon = ab.icon; }
      const cdUntil = abilityCooldowns[ab.id] || 0;
      btn.classList.toggle('cooldown', now < cdUntil);
      btn.classList.remove('active');
      const costTxt = ab.manaCost > 0 ? `${ab.manaCost}✨` : ab.staminaCost > 0 ? `${ab.staminaCost}⚡` : '';
      btn.title = `${ab.name}${costTxt ? ` (${costTxt})` : ''} — mantener para cambiar`;
    }
  });
}

function quickConsumeFromHotbar(list, emptyMsg) {
  if (state.viewMode !== 'local') return;
  const id = getBestConsumable(state.inventory, list);
  if (!id) {
    showToast(emptyMsg);
    return;
  }
  const res = consumeItem(state.inventory, state.player, id);
  showToast(res.msg);
  if (res.ok) {
    spawnFloatingText(res.msg, '#4ade80');
    addLog(res.msg, 'info');
    persistGameQuietly();
  }
  renderInventoryUI();
  render();
}

function quickHealFromHotbar() {
  if (state.viewMode !== 'local') return;
  const hasHeal = (state.player.knownSpells || []).includes('curacion');
  if (!hasHeal) {
    showToast('Aprendé Curación Menor hablando con un Sacerdote en cualquier Templo (12 💰)');
    return;
  }
  if (state.player.mana < 10) {
    showToast('Necesitás 10 de Maná ✨');
    return;
  }
  if (state.player.hp >= state.player.maxHp) {
    showToast('Tu vida ya está al máximo');
    return;
  }
  const hAmt = getHealSpellAmount(state.player);
  state.player.mana -= 10;
  const healed = Math.min(hAmt, state.player.maxHp - state.player.hp);
  state.player.hp += healed;
  const skRes = grantSkillXp(state.player, 'nature', 6);
  spawnFloatingText(`+${healed} 💚`, '#4ade80');
  addLog(`Lanzaste Curación Menor (+${healed} ❤️).`, 'info');
  if (skRes.leveledUp) {
    spawnFloatingText(`🌿 ¡Mag. Natural Nv.${skRes.level}!`, '#4ade80');
    addLog(`¡Tu Magia Natural subió a Nivel ${skRes.level}! (+4 Maná máx.)`, 'look');
  }
  persistGameQuietly();
  renderInventoryUI();
  render();
}

function cycleEquippedWeapon() {
  if (state.viewMode !== 'local') return;
  const inv = state.inventory;
  const owned = WEAPON_CYCLE.filter(id => getItemCount(inv.bag, id) > 0 || inv.equippedWeapon === id);
  if (owned.length === 0) {
    showToast('No tenés armas en la mochila');
    return;
  }
  const idx = inv.equippedWeapon ? owned.indexOf(inv.equippedWeapon) : -1;
  const nextId = owned[(idx + 1) % owned.length];
  if (nextId === inv.equippedWeapon) {
    showToast(`Arma activa: ${ITEMS[nextId].name}`);
    return;
  }
  const res = toggleEquipItem(inv, nextId);
  showToast(res.msg);
  spawnFloatingText(`${ITEMS[nextId].icon} ${ITEMS[nextId].name}`, '#38bdf8');
  renderInventoryUI();
  render();
}

const npcModalEl = document.getElementById('npcModal');
function closeNpcModal() {
  if (npcModalEl) npcModalEl.classList.remove('open');
}

function openNpcModal(npc, feedback = null) {
  if (!npcModalEl) return;
  if (npc && npc.tx !== undefined && npc.ty !== undefined && state.player) {
    // Si estaba caminando dentro del puesto, se detiene en el tile más cercano y atiende.
    if (npc.walk) {
      if (npc.visualDx) npc.visualDx = Math.round(npc.visualDx);
      npc.visualDy = 0;
      npc.walkPhase = 'rest';
      npc.walkFrame = 0;
      npc.walkBob = 0;
    }
    npc.baseDir = npc.baseDir || 'S';
    const dx = state.player.x - npc.tx;
    const dy = state.player.y - npc.ty;
    let look = npc.dir || npc.baseDir;
    if (Math.abs(dx) > Math.abs(dy)) look = dx > 0 ? 'E' : 'W';
    else if (Math.abs(dy) > 0.001) look = dy > 0 ? 'S' : 'N';
    npc.dir = look;
    npc.talkUntil = performance.now() + 8000;
  }
  if (!feedback) {
    ensureQuestState(state.player).stats.npcsSpoken += 1;
    renderQuestsDrawer();
  }
  const titleEl = document.getElementById('npcModalTitle');
  const goldEl = document.getElementById('npcModalGold');
  const descEl = document.getElementById('npcModalDesc');
  const fbEl = document.getElementById('npcFeedback');
  const actionsEl = document.getElementById('npcModalActions');
  const depotEl = document.getElementById('npcDepotBox');

  titleEl.textContent = `${npc.name} — ${npc.role}`;
  goldEl.textContent = `💰 ${state.inventory.gold} oro`;

  if (fbEl) {
    if (feedback && feedback.msg) {
      fbEl.textContent = (feedback.ok ? '✅ ' : '⚠️ ') + feedback.msg;
      fbEl.classList.remove('hidden');
      fbEl.classList.toggle('warn', !feedback.ok);
    } else {
      fbEl.classList.add('hidden');
    }
  }

  const activeTownLayout = getActiveLayout();
  const settlement = activeTownLayout?.town || null;
  if (settlement) ensureSettlementEconomy(settlement, factionState.simDays);
  const ecoBadge = settlement ? getProsperityBadge(settlement) : null;
  const repInfo = getRepInfoForSettlement(settlement);
  const repModLabel = repInfo.rank.label !== 'Neutral' ? ` · Rep: ${repInfo.rank.label}` : '';
  const ecoLine = settlement
    ? ` (${ecoBadge.icon} ${ecoBadge.label} · 🪵${settlement.wood} 🪨${settlement.stone} 🍞${settlement.food} 🌿${settlement.herbs}${repModLabel})`
    : '';
  const stockTag = key => settlement ? ` [Stock: ${settlement.shopStock[key] ?? 0}]` : '';
  const priceTag = base => Math.max(1, Math.round(base * repInfo.rank.buyMult));

  let actions = [];
  depotEl.classList.add('hidden');

  if (npc.id === 'npc_banker') {
    const uInfo = settlement ? getUrbanTier(settlement) : null;
    const uTxt = uInfo ? ` Estado urbano: ${uInfo.label} (${uInfo.nextHint}).` : '';
    descEl.textContent = `Bienvenido al Banco de Puerto Alba. Puedo guardar tus materiales a salvo en tu Depósito.${uTxt}`;
    actions = [
      { label: '📥 Guardar materiales en Depósito', run: () => depositAllToDepot(state.inventory) },
      { label: '📤 Retirar todo del Depósito', run: () => withdrawAllFromDepot(state.inventory) }
    ];
    const depotEntries = Object.entries(state.inventory.depot).filter(([, q]) => q > 0);
    depotEl.classList.remove('hidden');
    depotEl.innerHTML = depotEntries.length
      ? `<strong>En Depósito:</strong> ` + depotEntries.map(([id, q]) => `${ITEMS[id]?.icon || ''} ${ITEMS[id]?.name || id} ×${q}`).join(' · ')
      : '<em>Tu Depósito está vacío.</em>';
  } else if (npc.id === 'npc_alchemist') {
    descEl.textContent = `Tengo pociones frescas, antídotos contra veneno y toxina para el arma; también enseño a prepararlos. Compro bayas, hongos, juncos, carne y aguijones de escorpión.${ecoLine}`;
    const alchIds = ['bayas', 'hongo', 'junco', 'carne', 'aguijon_escorpion'];
    const prev = getDynamicSellPreview(state.inventory, alchIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender hierbas / carne (sin stock)';
    actions = [
      { label: `🧪 Comprar Poción de Vida (+40 ❤️) — ${priceTag(10)} 💰${stockTag('pocion_vida')}`, run: () => buyShopWithRep('pocion_vida', 10, settlement, 'pocion_vida') },
      { label: `🔮 Comprar Báculo Elemental — ${priceTag(14)} 💰${stockTag('baculo_elemental')}`, run: () => buyShopWithRep('baculo_elemental', 14, settlement, 'baculo_elemental') },
      { label: `🌿 Comprar Vara de Savia — ${priceTag(12)} 💰${stockTag('vara_savia')}`, run: () => buyShopWithRep('vara_savia', 12, settlement, 'vara_savia') },
      { label: `💊 Comprar Antídoto (corta cualquier veneno) — ${priceTag(12)} 💰`, run: () => buyFromNpc(state.inventory, 'antidoto', priceTag(12)) },
      { label: `🧴 Comprar Toxina de Escorpión (baña tu arma 60 s) — ${priceTag(18)} 💰`, run: () => buyFromNpc(state.inventory, 'toxina_escorpion', priceTag(18)) },
      ...(!state.player.knownSpells?.includes('chispa') ? [{
        label: '⚡ Aprender Hechizo: Chispa Arcana (Báculo) — 10 💰',
        run: () => learnAbilityFromNpc('chispa', 10)
      }] : []),
      ...(!state.player.knownSpells?.includes('bola_fuego') ? [{
        label: '🔥 Aprender Hechizo: Bola de Fuego (Báculo) — 18 💰',
        run: () => learnAbilityFromNpc('bola_fuego', 18)
      }] : []),
      { label: sellLabel, run: () => sellShopWithRep(alchIds, settlement) }      ,
      ...(!state.player.knownRecipes?.includes('pocion_vida') ? [{
        label: '📖 Aprender Receta: Poción de Vida — 10 💰',
        run: () => {
          if (state.inventory.gold < 10) return { ok: false, msg: 'Necesitás 10 monedas de oro.' };
          state.inventory.gold -= 10;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('pocion_vida')) state.player.knownRecipes.push('pocion_vida');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : []),
      ...(!state.player.knownRecipes?.includes('antidoto') ? [{
        label: '📖 Aprender Receta: Antídoto — 8 💰',
        run: () => {
          if (state.inventory.gold < 8) return { ok: false, msg: 'Necesitás 8 monedas de oro.' };
          state.inventory.gold -= 8;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('antidoto')) state.player.knownRecipes.push('antidoto');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricar 💊 Antídoto desde 🔨 Crafteo.' };
        }
      }] : []),
      ...(!state.player.knownRecipes?.includes('toxina_escorpion') ? [{
        label: '📖 Aprender Receta: Toxina de Escorpión — 14 💰',
        run: () => {
          if (state.inventory.gold < 14) return { ok: false, msg: 'Necesitás 14 monedas de oro.' };
          state.inventory.gold -= 14;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('toxina_escorpion')) state.player.knownRecipes.push('toxina_escorpion');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricar 🧴 Toxina de Escorpión desde 🔨 Crafteo.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_smith') {
    descEl.textContent = `Acero y piedra bien templados. Compro madera, piedra y trofeos de caza.${ecoLine}`;
    const smithIds = ['madera', 'ramita', 'piedra', 'mineral_hierro', 'hierro_enano', 'piel_lobo', 'colmillo', 'pluma'];
    const prev = getDynamicSellPreview(state.inventory, smithIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender materiales / caza (sin stock)';
    actions = [
      { label: '🪓 Fabricar Hacha de Piedra (2🌿 + 2🪨)', run: () => craftStoneAxe(state.inventory) },
      { label: `⚔️ Comprar Espada de Hierro — ${priceTag(15)} 💰${stockTag('espada_hierro')}`, run: () => buyShopWithRep('espada_hierro', 15, settlement, 'espada_hierro') },
      { label: `🏹 Comprar Flechas (×10) — ${priceTag(6)} 💰`, run: () => buyArrowBundle(priceTag(6)) },
      { label: `🏏 Comprar Garrote de Roble — ${priceTag(7)} 💰${stockTag('maza_madera')}`, run: () => buyShopWithRep('maza_madera', 7, settlement, 'maza_madera') },
      { label: `🪓 Comprar Hacha de Mano — ${priceTag(8)} 💰${stockTag('hacha_mano')}`, run: () => buyShopWithRep('hacha_mano', 8, settlement, 'hacha_mano') },
      { label: `🧗 Comprar Cuerda y Crampones — ${priceTag(28)} 💰`, run: () => buyFromNpc(state.inventory, 'equipo_escalada', priceTag(28)) },
      ...(!state.player.knownSpells?.includes('corte_preciso') ? [{
        label: '⚔️ Aprender Técnica: Corte Preciso (Espada) — 10 💰',
        run: () => learnAbilityFromNpc('corte_preciso', 10)
      }] : []),
      ...(!state.player.knownSpells?.includes('estocada_relampago') ? [{
        label: '💨 Aprender Técnica: Estocada Veloz (Espada) — 18 💰',
        run: () => learnAbilityFromNpc('estocada_relampago', 18)
      }] : []),
      { label: sellLabel, run: () => sellShopWithRep(smithIds, settlement) }      ,
      ...(!state.player.knownRecipes?.includes('espada_hierro') ? [{
        label: '📖 Aprender Receta: Espada de Hierro — 14 💰',
        run: () => {
          if (state.inventory.gold < 14) return { ok: false, msg: 'Necesitás 14 monedas de oro.' };
          state.inventory.gold -= 14;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('espada_hierro')) state.player.knownRecipes.push('espada_hierro');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_priest') {
    const currHome = state.player.respawnPoint ? state.player.respawnPoint.townName : 'ninguno';
    descEl.textContent = `Que la luz te guíe, viajero. Tu punto de resurrección actual es: ${currHome}.`;
    actions = [
      {
        label: '⛪ Vincular alma al Templo de Puerto Alba',
        run: () => {
          const puerto = factionState.settlements.find(st => st.isTown);
          const coord = getTempleSpawnCoord(puerto) || { ...state.player.coord };
          state.player.respawnPoint = { townId: puerto ? puerto.id : 'puerto_alba', townName: puerto ? puerto.name : 'Puerto Alba', lat: coord.lat, lon: coord.lon };
          spawnFloatingText('⛪ Templo vinculado', '#fde047');
          return { ok: true, msg: `Tu alma quedó ligada al Templo de ${state.player.respawnPoint.townName}.` };
        }
      },
      {
        label: '✨ Pedir Bendición (+25 ❤️ gratis)',
        run: () => {
          if (state.player.hp >= state.player.maxHp) return { ok: false, msg: 'Ya tenés la salud al máximo.' };
          const healed = Math.min(25, state.player.maxHp - state.player.hp);
          state.player.hp += healed;
          spawnFloatingText(`+${healed} ❤️`, '#4ade80');
          return { ok: true, msg: `La bendición restauró ${healed} de vida.` };
        }
      }      ,
      ...(!state.player.knownSpells?.includes('curacion') ? [{
        label: '📖 Aprender Hechizo: Curación Menor — 12 💰',
        run: () => {
          if (state.inventory.gold < 12) return { ok: false, msg: 'Necesitás 12 monedas de oro.' };
          state.inventory.gold -= 12;
          ensurePlayerSkills(state.player);
          if (!state.player.knownSpells.includes('curacion')) state.player.knownSpells.push('curacion');
          return { ok: true, msg: '¡Aprendiste Curación Menor! Usala desde Equipo → 💚 Curar.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_innkeeper') {
    descEl.textContent = `¡Pasá a El Ancla! Tengo comida caliente y camas secas para recuperar fuerzas.${ecoLine}`;
    actions = [
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — ${priceTag(4)} 💰${stockTag('pan')}`, run: () => buyShopWithRep('pan', 4, settlement, 'pan') },
      { label: `🍲 Comprar Estofado de Puerto (+60 ❤️) — ${priceTag(12)} 💰${stockTag('estofado')}`, run: () => buyShopWithRep('estofado', 12, settlement, 'estofado') },
      {
        label: '🛏️ Descansar en la posada (100% ❤️⚡✨) — 5 💰',
        run: () => {
          if (state.inventory.gold < 5) return { ok: false, msg: 'Necesitás 5 monedas de oro.' };
          state.inventory.gold -= 5;
          state.player.hp = state.player.maxHp;
          state.player.mana = state.player.maxMana;
          state.player.stamina = state.player.maxStamina;
          spawnFloatingText('Descansado 100%', '#4ade80');
          return { ok: true, msg: 'Dormiste en la posada y recuperaste toda tu energía y salud.' };
        }
      }      ,
      ...(!state.player.knownRecipes?.includes('carne_asada') ? [{
        label: '📖 Aprender Receta: Carne Asada — 8 💰',
        run: () => {
          if (state.inventory.gold < 8) return { ok: false, msg: 'Necesitás 8 monedas de oro.' };
          state.inventory.gold -= 8;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('carne_asada')) state.player.knownRecipes.push('carne_asada');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_dwarf_priest') {
    const currHome = state.player.respawnPoint ? state.player.respawnPoint.townName : 'ninguno';
    descEl.textContent = `Que la roca eterna te proteja. Tu punto de resurrección actual es: ${currHome}.`;
    actions = [
      {
        label: '⛪ Vincular alma al Templo de Forja Alta',
        run: () => {
          const forja = factionState.settlements.find(st => st.townType === 'dwarves');
          const coord = getTempleSpawnCoord(forja) || { ...state.player.coord, subFloor: -1 };
          state.player.respawnPoint = {
            townId: forja ? forja.id : 'forja_alta',
            townName: forja ? forja.name : 'Forja Alta',
            lat: coord.lat,
            lon: coord.lon,
            subFloor: -1
          };
          spawnFloatingText('⛪ Templo vinculado', '#fde047');
          return { ok: true, msg: `Tu alma quedó ligada al Templo subterráneo de ${state.player.respawnPoint.townName}.` };
        }
      },
      {
        label: '✨ Pedir Bendición de la Roca (+25 ❤️ gratis)',
        run: () => {
          if (state.player.hp >= state.player.maxHp) return { ok: false, msg: 'Ya tenés la salud al máximo.' };
          const healed = Math.min(25, state.player.maxHp - state.player.hp);
          state.player.hp += healed;
          spawnFloatingText(`+${healed} ❤️`, '#4ade80');
          return { ok: true, msg: `La bendición restauró ${healed} de vida.` };
        }
      }      ,
      ...(!state.player.knownSpells?.includes('curacion') ? [{
        label: '📖 Aprender Hechizo: Curación Menor — 12 💰',
        run: () => {
          if (state.inventory.gold < 12) return { ok: false, msg: 'Necesitás 12 monedas de oro.' };
          state.inventory.gold -= 12;
          ensurePlayerSkills(state.player);
          if (!state.player.knownSpells.includes('curacion')) state.player.knownSpells.push('curacion');
          return { ok: true, msg: '¡Aprendiste Curación Menor! Usala desde Equipo → 💚 Curar.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_dwarf_smith') {
    descEl.textContent = `Acero de montaña forjado bajo tierra. Enseño el oficio de Herrería: fundir mineral en lingotes de hierro y acero enano, y forjar la armadura pesada de placas del tanque. Compro trofeos, piedras y metales.${ecoLine}`;
    const dSmithIds = ['madera', 'piedra', 'mineral_hierro', 'hierro_enano', 'piel_lobo', 'colmillo', 'hacha_orca'];
    const brokkHerreria = [
      { id: 'fundir_hierro', name: 'Fundir Lingote de Hierro', price: 6 },
      { id: 'fundir_acero_enano', name: 'Fundir Acero Enano', price: 12 },
      { id: 'coraza_placas', name: 'Coraza de Placas', price: 30 },
      { id: 'yelmo_placas', name: 'Yelmo de Placas', price: 20 },
      { id: 'grebas_placas', name: 'Grebas de Placas', price: 22 },
      { id: 'escudo_placas', name: 'Escudo de Placas', price: 20 }
    ];
    const prev = getDynamicSellPreview(state.inventory, dSmithIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender materiales / botín (sin stock)';
    actions = [
      { label: `🏏 Comprar Garrote de Roble — ${priceTag(7)} 💰${stockTag('maza_madera')}`, run: () => buyShopWithRep('maza_madera', 7, settlement, 'maza_madera') },
      { label: `🔨 Comprar Maza de Hierro (+8 🔨) — ${priceTag(18)} 💰${stockTag('maza_hierro')}`, run: () => buyShopWithRep('maza_hierro', 18, settlement, 'maza_hierro') },
      { label: `🪓 Comprar Hacha de Mano (+5 🪓) — ${priceTag(8)} 💰${stockTag('hacha_mano')}`, run: () => buyShopWithRep('hacha_mano', 8, settlement, 'hacha_mano') },
      { label: `⛏️ Comprar Pico de Hierro (+8 🔨) — ${priceTag(18)} 💰${stockTag('pico_hierro')}`, run: () => buyShopWithRep('pico_hierro', 18, settlement, 'pico_hierro') },
      ...(!state.player.knownRecipes?.includes('maza_hierro') ? [{
        label: '📖 Aprender Receta: Maza de Hierro — 14 💰',
        run: () => {
          if (state.inventory.gold < 14) return { ok: false, msg: 'Necesitás 14 monedas de oro.' };
          state.inventory.gold -= 14;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('maza_hierro')) state.player.knownRecipes.push('maza_hierro');
          return { ok: true, msg: '¡Receta aprendida! Ya podés forjar Maza de Hierro.' };
        }
      }] : []),
      ...(!state.player.knownSpells?.includes('golpe_demoledor') ? [{
        label: '💥 Aprender Técnica: Golpe Demoledor (Maza) — 12 💰',
        run: () => learnAbilityFromNpc('golpe_demoledor', 12)
      }] : []),
      ...(!state.player.knownSpells?.includes('temblor_yunque') ? [{
        label: '🌋 Aprender Técnica: Temblor de Yunque (Maza) — 20 💰',
        run: () => learnAbilityFromNpc('temblor_yunque', 20)
      }] : []),
      ...(!state.player.knownSpells?.includes('tajo_amplio') ? [{
        label: '🪓 Aprender Técnica: Tajo Amplio (Hacha) — 12 💰',
        run: () => learnAbilityFromNpc('tajo_amplio', 12)
      }] : []),
      ...(!state.player.knownSpells?.includes('furia_berserker') ? [{
        label: '🩸 Aprender Técnica: Furia de Hacha (Hacha) — 18 💰',
        run: () => learnAbilityFromNpc('furia_berserker', 18)
      }] : []),
      { label: `🪖 Comprar Casco Enano (+3 🛡️) — ${priceTag(28)} 💰${stockTag('casco_enano')}`, run: () => buyShopWithRep('casco_enano', 28, settlement, 'casco_enano') },
      { label: `🧗 Comprar Cuerda y Crampones — ${priceTag(28)} 💰`, run: () => buyFromNpc(state.inventory, 'equipo_escalada', priceTag(28)) },
      { label: sellLabel, run: () => sellShopWithRep(dSmithIds, settlement) }      ,
      ...(!state.player.knownRecipes?.includes('espada_hierro') ? [{
        label: '📖 Aprender Receta: Espada de Hierro — 14 💰',
        run: () => {
          if (state.inventory.gold < 14) return { ok: false, msg: 'Necesitás 14 monedas de oro.' };
          state.inventory.gold -= 14;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('espada_hierro')) state.player.knownRecipes.push('espada_hierro');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : []),
      ...brokkHerreria.filter(t => !state.player.knownRecipes?.includes(t.id)).map(t => ({
        label: `⚒️ Aprender Receta: ${t.name} — ${t.price} 💰`,
        run: () => {
          ensurePlayerSkills(state.player);
          if (state.player.knownRecipes.includes(t.id)) return { ok: false, msg: 'Ya conocés esa receta.' };
          if (state.inventory.gold < t.price) return { ok: false, msg: `Necesitás ${t.price} monedas de oro.` };
          state.inventory.gold -= t.price;
          state.player.knownRecipes.push(t.id);
          return { ok: true, msg: `¡Receta aprendida: ${t.name}! Ya podés fabricarla desde 🔨 Crafteo → ⚒️ Herrería.` };
        }
      }))
    ];
  } else if (npc.id === 'npc_dwarf_innkeeper') {
    descEl.textContent = `¡Bienvenido a la Taberna del Yunque! Cerveza negra y carne asada al calor de la forja.${ecoLine}`;
    actions = [
      { label: `🍺 Comprar Cerveza Enana (+35 ❤️) — ${priceTag(7)} 💰${stockTag('cerveza_enana')}`, run: () => buyShopWithRep('cerveza_enana', 7, settlement, 'cerveza_enana') },
      { label: `🍖 Comprar Carne Asada (+50 ❤️) — ${priceTag(10)} 💰${stockTag('carne_asada')}`, run: () => buyShopWithRep('carne_asada', 10, settlement, 'carne_asada') },
      {
        label: '🛏️ Descansar en la posada (100% ❤️⚡✨) — 6 💰',
        run: () => {
          if (state.inventory.gold < 6) return { ok: false, msg: 'Necesitás 6 monedas de oro.' };
          state.inventory.gold -= 6;
          state.player.hp = state.player.maxHp;
          state.player.mana = state.player.maxMana;
          state.player.stamina = state.player.maxStamina;
          spawnFloatingText('Descansado 100%', '#4ade80');
          return { ok: true, msg: 'Descansaste en Forja Alta y recuperaste toda tu salud y energía.' };
        }
      }      ,
      ...(!state.player.knownRecipes?.includes('carne_asada') ? [{
        label: '📖 Aprender Receta: Carne Asada — 8 💰',
        run: () => {
          if (state.inventory.gold < 8) return { ok: false, msg: 'Necesitás 8 monedas de oro.' };
          state.inventory.gold -= 8;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('carne_asada')) state.player.knownRecipes.push('carne_asada');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : [])
    ];
  } else if (npc.id === 'npc_elf_priest') {
    const currHome = state.player.respawnPoint ? state.player.respawnPoint.townName : 'ninguno';
    descEl.textContent = `Que la senda del bosque te guarde. Tu punto de resurrección actual es: ${currHome}.`;
    actions = [
      {
        label: '⛪ Vincular alma al Santuario de Lórien del Sur',
        run: () => {
          const lorien = factionState.settlements.find(st => st.townType === 'elves');
          const coord = getTempleSpawnCoord(lorien) || { ...state.player.coord, subFloor: 0 };
          state.player.respawnPoint = {
            townId: lorien ? lorien.id : 'lorien_sur',
            townName: lorien ? lorien.name : 'Lórien del Sur',
            lat: coord.lat,
            lon: coord.lon,
            subFloor: 0
          };
          spawnFloatingText('⛪ Santuario vinculado', '#86efac');
          return { ok: true, msg: `Tu alma quedó ligada al Santuario de ${state.player.respawnPoint.townName}.` };
        }
      },
      {
        label: '✨ Pedir Bendición Silvana (+25 ❤️ gratis)',
        run: () => {
          if (state.player.hp >= state.player.maxHp) return { ok: false, msg: 'Ya tenés la salud al máximo.' };
          const healed = Math.min(25, state.player.maxHp - state.player.hp);
          state.player.hp += healed;
          spawnFloatingText(`+${healed} ❤️`, '#4ade80');
          return { ok: true, msg: `La bendición élfica restauró ${healed} de vida.` };
        }
      }      ,
      ...(!state.player.knownSpells?.includes('curacion') ? [{
        label: '💚 Aprender Hechizo: Curación Menor (Vara) — 12 💰',
        run: () => learnAbilityFromNpc('curacion', 12)
      }] : []),
      ...(!state.player.knownSpells?.includes('piel_roble') ? [{
        label: '🌳 Aprender Hechizo: Piel de Roble (Vara) — 20 💰',
        run: () => learnAbilityFromNpc('piel_roble', 20)
      }] : [])
    ];
  } else if (npc.id === 'npc_elf_alchemist') {
    descEl.textContent = `Hierbas del bosque antiguo, néctar dorado y el oficio Textil: enseño a hilar algodón y lino, tejer telas y coser vestiduras de mago. Compro bayas, hongos, juncos, carne, algodón, lino y seda de araña.${ecoLine}`;
    const elfAlchIds = ['bayas', 'hongo', 'junco', 'carne', 'algodon', 'lino', 'seda_arana'];
    const sylvaTextil = [
      { id: 'fibra_algodon', name: 'Hilado de Algodón', price: 6 },
      { id: 'fibra_lino', name: 'Hilado de Lino', price: 6 },
      { id: 'tela_algodon', name: 'Tejido de Algodón', price: 10 },
      { id: 'tela_lino', name: 'Tejido de Lino', price: 10 },
      { id: 'tunica_lino', name: 'Túnica de Lino', price: 24 },
      { id: 'capucha_lino', name: 'Capucha de Lino', price: 16 },
      { id: 'pantalon_lino', name: 'Pantalón de Lino', price: 18 },
      { id: 'botas_lino', name: 'Botas de Lino', price: 14 }
    ];
    const prev = getDynamicSellPreview(state.inventory, elfAlchIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender hierbas / carne (sin stock)';
    actions = [
      { label: `🧪 Comprar Poción de Vida (+40 ❤️) — ${priceTag(10)} 💰${stockTag('pocion_vida')}`, run: () => buyShopWithRep('pocion_vida', 10, settlement, 'pocion_vida') },
      { label: `🍯 Comprar Néctar Élfico (+45 ❤️) — ${priceTag(11)} 💰${stockTag('nectar_elfico')}`, run: () => buyShopWithRep('nectar_elfico', 11, settlement, 'nectar_elfico') },
      { label: `🌿 Comprar Vara de Savia (Druida) — ${priceTag(12)} 💰${stockTag('vara_savia')}`, run: () => buyShopWithRep('vara_savia', 12, settlement, 'vara_savia') },
      { label: `💊 Comprar Antídoto (corta cualquier veneno) — ${priceTag(12)} 💰`, run: () => buyFromNpc(state.inventory, 'antidoto', priceTag(12)) },
      ...(!state.player.knownSpells?.includes('espinas_vivas') ? [{
        label: '🌿 Aprender Hechizo: Látigo de Espinas (Vara) — 14 💰',
        run: () => learnAbilityFromNpc('espinas_vivas', 14)
      }] : []),
      { label: sellLabel, run: () => sellShopWithRep(elfAlchIds, settlement) }      ,
      ...(!state.player.knownRecipes?.includes('pocion_vida') ? [{
        label: '📖 Aprender Receta: Poción de Vida — 10 💰',
        run: () => {
          if (state.inventory.gold < 10) return { ok: false, msg: 'Necesitás 10 monedas de oro.' };
          state.inventory.gold -= 10;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('pocion_vida')) state.player.knownRecipes.push('pocion_vida');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : []),
      ...sylvaTextil.filter(t => !state.player.knownRecipes?.includes(t.id)).map(t => ({
        label: `🧵 Aprender Receta: ${t.name} — ${t.price} 💰`,
        run: () => {
          ensurePlayerSkills(state.player);
          if (state.player.knownRecipes.includes(t.id)) return { ok: false, msg: 'Ya conocés esa receta.' };
          if (state.inventory.gold < t.price) return { ok: false, msg: `Necesitás ${t.price} monedas de oro.` };
          state.inventory.gold -= t.price;
          state.player.knownRecipes.push(t.id);
          return { ok: true, msg: `¡Receta aprendida: ${t.name}! Ya podés fabricarla desde 🔨 Crafteo → 🧵 Textil.` };
        }
      }))
    ];
  } else if (npc.id === 'npc_elf_smith') {
    descEl.textContent = `Arcos de madera viva, capas tejidas con hojas y el oficio Curtiembre: enseño a curtir pieles con corteza y a coser la armadura de cuero del arquero. Compro madera, juncos, pieles de lobo, jabalí, yacaré y oso, corteza y plumas.${ecoLine}`;
    const elfSmithIds = ['madera', 'ramita', 'junco', 'piel_lobo', 'piel_jabali', 'piel_yacare', 'piel_oso', 'corteza_tanino', 'pluma'];
    const faelarCurt = [
      { id: 'curtir_lobo', name: 'Curtir Piel de Lobo', price: 6 },
      { id: 'curtir_jabali', name: 'Curtir Piel de Jabalí', price: 6 },
      { id: 'curtir_yacare', name: 'Curtir Piel de Yacaré', price: 6 },
      { id: 'curtir_oso', name: 'Curtir Piel de Oso', price: 12 },
      { id: 'cuero_endurecido', name: 'Cuero Endurecido', price: 10 },
      { id: 'coleto_cuero', name: 'Coleto de Cuero', price: 26 },
      { id: 'capucha_cuero_ref', name: 'Capucha de Cuero Reforzada', price: 18 },
      { id: 'grebas_cuero', name: 'Grebas de Cuero', price: 20 },
      { id: 'botas_cuero_ref', name: 'Botas de Cuero Reforzadas', price: 16 }
    ];
    const prev = getDynamicSellPreview(state.inventory, elfSmithIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender materiales / caza (sin stock)';
    actions = [
      { label: `🏹 Comprar Flechas (×10) — ${priceTag(6)} 💰`, run: () => buyArrowBundle(priceTag(6)) },
      { label: `🏹 Comprar Arco Corto (+5 🏹) — ${priceTag(10)} 💰${stockTag('arco_corto')}`, run: () => buyShopWithRep('arco_corto', 10, settlement, 'arco_corto') },
      { label: `🏹 Comprar Arco Élfico (+9 🏹) — ${priceTag(22)} 💰${stockTag('arco_elfico')}`, run: () => buyShopWithRep('arco_elfico', 22, settlement, 'arco_elfico') },
      ...(!state.player.knownSpells?.includes('disparo_potente') ? [{
        label: '🎯 Aprender Técnica: Disparo Potente (Arco) — 12 💰',
        run: () => learnAbilityFromNpc('disparo_potente', 12)
      }] : []),
      ...(!state.player.knownSpells?.includes('lluvia_flechas') ? [{
        label: '🏹 Aprender Técnica: Lluvia de Flechas (Arco) — 20 💰',
        run: () => learnAbilityFromNpc('lluvia_flechas', 20)
      }] : []),
      { label: `🧝 Comprar Capa Élfica (+3 🛡️) — ${priceTag(26)} 💰${stockTag('capa_elfica')}`, run: () => buyShopWithRep('capa_elfica', 26, settlement, 'capa_elfica') },
      { label: sellLabel, run: () => sellShopWithRep(elfSmithIds, settlement) },
      ...faelarCurt.filter(t => !state.player.knownRecipes?.includes(t.id)).map(t => ({
        label: `🥾 Aprender Receta: ${t.name} — ${t.price} 💰`,
        run: () => {
          ensurePlayerSkills(state.player);
          if (state.player.knownRecipes.includes(t.id)) return { ok: false, msg: 'Ya conocés esa receta.' };
          if (state.inventory.gold < t.price) return { ok: false, msg: `Necesitás ${t.price} monedas de oro.` };
          state.inventory.gold -= t.price;
          state.player.knownRecipes.push(t.id);
          return { ok: true, msg: `¡Receta aprendida: ${t.name}! Ya podés fabricarla desde 🔨 Crafteo → 🥾 Curtiembre.` };
        }
      }))
    ];
  } else if (npc.id === 'npc_elf_innkeeper') {
    descEl.textContent = `¡Bienvenido a la Posada de la Copa! Hidromiel, pan élfico y reposo bajo las hojas.${ecoLine}`;
    actions = [
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — 4 💰${stockTag('pan')}`, run: () => buyFromSettlementShop(state.inventory, 'pan', 4, settlement, 'pan') },
      { label: `🍯 Comprar Néctar Élfico (+45 ❤️) — 11 💰${stockTag('nectar_elfico')}`, run: () => buyFromSettlementShop(state.inventory, 'nectar_elfico', 11, settlement, 'nectar_elfico') },
      {
        label: '🛏️ Descansar en la posada (100% ❤️⚡✨) — 5 💰',
        run: () => {
          if (state.inventory.gold < 5) return { ok: false, msg: 'Necesitás 5 monedas de oro.' };
          state.inventory.gold -= 5;
          state.player.hp = state.player.maxHp;
          state.player.mana = state.player.maxMana;
          state.player.stamina = state.player.maxStamina;
          spawnFloatingText('Descansado 100%', '#4ade80');
          return { ok: true, msg: 'Descansaste en la Posada de la Copa y recuperaste toda tu energía.' };
        }
      }
    ];
  } else if (npc.id === 'npc_orc_shaman') {
    const orcRep = state.player.reputation?.orcs ?? -50;
    if (orcRep < 0) {
      descEl.textContent = `Los tambores de guerra aún suenan contra los tuyos (Reputación Orcos: ${orcRep}). Ganate una tregua (≥ 0) para aprender magia elemental superior.`;
      actions = [];
    } else {
      descEl.textContent = `El fuego y el rayo obedecen a quien no teme la ceniza. Puedo iniciarte en los conjuros elementales avanzados.${ecoLine}`;
      actions = [
        { label: `🔥 Comprar Báculo de Brasas (incluye Bola de Fuego) — ${priceTag(30)} 💰${stockTag('baculo_igneo')}`, run: () => buyShopWithRep('baculo_igneo', 30, settlement, 'baculo_igneo') },
        ...(!state.player.knownSpells?.includes('bola_fuego') ? [{
          label: '🔥 Aprender Hechizo: Bola de Fuego (Báculo) — 16 💰',
          run: () => learnAbilityFromNpc('bola_fuego', 16)
        }] : []),
        ...(!state.player.knownSpells?.includes('rayo_tormenta') ? [{
          label: '🌩️ Aprender Hechizo: Rayo Arcano (Báculo) — 22 💰',
          run: () => learnAbilityFromNpc('rayo_tormenta', 22)
        }] : [])
      ];
    }
  } else if (npc.id === 'npc_merchant') {
    descEl.textContent = `¡Recién llegado al Mercado de Puerto Alba! Compro casi cualquier recurso y vendo provisiones de viaje.${ecoLine}`;
    const mIds = ['madera', 'ramita', 'piedra', 'mineral_hierro', 'hierro_enano', 'especias_qadim', 'perla_coral', 'bayas', 'hongo', 'junco', 'piel_lobo', 'pluma', 'colmillo'];
    const prev = getDynamicSellPreview(state.inventory, mIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender lote (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender recursos variados (sin stock)';
    actions = [
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — 4 💰${stockTag('pan')}`, run: () => buyFromSettlementShop(state.inventory, 'pan', 4, settlement, 'pan') },
      { label: `🧪 Comprar Poción de Vida (+40 ❤️) — 10 💰${stockTag('pocion_vida')}`, run: () => buyFromSettlementShop(state.inventory, 'pocion_vida', 10, settlement, 'pocion_vida') },
      { label: `🛡️ Comprar Escudo de Madera (+1 🛡️) — ${priceTag(16)} 💰${stockTag('escudo_madera')}`, run: () => buyShopWithRep('escudo_madera', 16, settlement, 'escudo_madera') },
      { label: sellLabel, run: () => sellShopWithRep(mIds, settlement) }
    ];
  } else if (npc.id === 'npc_fisherman') {
    descEl.textContent = 'Puesto de Pesca del Muelle: vendo cañas y cebos, compro todo lo que sacás del agua y enseño recetas de pesca y cocina.';
    const fishIds = ['pescado_crudo', 'sardina', 'trucha', 'carpa', 'bagre', 'espinoso', 'bacalao', 'anguila', 'salmon', 'cazon', 'dorado', 'lucio', 'pez_espada', 'pez_hielo', 'esturion', 'pez_luna', 'perla_coral', 'alga', 'botella_vieja', 'bota_vieja', 'lata_oxidada', 'anillo_perdido'];
    const prev = getDynamicSellPreview(state.inventory, fishIds, settlement, repInfo.rank.sellMult);
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender pesca y hallazgos (${prev.parts.join(', ')}) → +${prev.totalGold} 💰`
      : '💰 Vender pesca y hallazgos (sin stock)';
    const tomasRecipes = [
      { id: 'guiso_marinero', name: 'Guiso Marinero', price: 12 },
      { id: 'cebo_elfico', name: 'Cebo de Hierbas Élficas', price: 8 },
      { id: 'cana_reforzada', name: 'Caña Reforzada', price: 12 },
      { id: 'cana_elfica', name: 'Caña de Fibra Élfica', price: 35 }
    ];
    const alreadyHasRod = (id) => state.inventory.equippedTool === id || getItemCount(state.inventory.bag, id) > 0;
    actions = [
      ...(!alreadyHasRod('cana_pescar') ? [{ label: '🎣 Comprar Caña de Pescar — 6 💰', run: () => buyFromNpc(state.inventory, 'cana_pescar', 6) }] : []),
      ...(!alreadyHasRod('cana_reforzada') ? [{ label: '🎣 Comprar Caña Reforzada (menos fallos, ×1.35 raros, a veces doble) — 24 💰', run: () => buyFromNpc(state.inventory, 'cana_reforzada', 24) }] : []),
      ...(!alreadyHasRod('cana_elfica') ? [{ label: '🎣 Comprar Caña de Fibra Élfica (2 casillas, −18% fallos, ×1.8 raros) — 65 💰', run: () => buyFromNpc(state.inventory, 'cana_elfica', 65) }] : []),
      { label: `🪱 Comprar Cebo de Lombriz (menos fallos, ×1.25 raros) — ${priceTag(3)} 💰`, run: () => buyFromNpc(state.inventory, 'cebo_lombriz', priceTag(3)) },
      { label: `🛶 Comprar Balsa Portátil — ${priceTag(22)} 💰`, run: () => buyFromNpc(state.inventory, 'balsa_madera', priceTag(22)) },
      { label: sellLabel, run: () => sellShopWithRep(fishIds, settlement) },
      ...tomasRecipes.filter(t => !state.player.knownRecipes?.includes(t.id)).map(t => ({
        label: `📖 Aprender Receta: ${t.name} — ${t.price} 💰`,
        run: () => {
          ensurePlayerSkills(state.player);
          if (state.player.knownRecipes.includes(t.id)) return { ok: false, msg: 'Ya conocés esa receta.' };
          if (state.inventory.gold < t.price) return { ok: false, msg: `Necesitás ${t.price} monedas de oro.` };
          state.inventory.gold -= t.price;
          state.player.knownRecipes.push(t.id);
          return { ok: true, msg: `¡Receta aprendida: ${t.name}! Ya podés fabricarla desde 🔨 Crafteo → 🎣 Pesca.` };
        }
      }))
    ];
  } else if (npc.id === 'npc_stable') {
    ensureMountState(state);
    const horseSpec = MOUNT_SPECS.horse;
    const active = getActiveMount(state);
    const stored = getStoredMounts(state);
    const horses = state.mounts.owned.filter(m => m.kind === 'horse').length;
    descEl.textContent = `Caballeriza El Herradero: vendo caballos zaino ensillados (${horseSpec.price} 💰), guardo tu montura en el establo, la llamo cuando la necesitás y le instalo herraduras o manta. Las mejores monturas —caballo salvaje y camello— se doman en el campo con señuelos.`;
    actions = [
      {
        label: `${horses === 0 ? '🐎 Comprar Caballo zaino ensillado' : '🐎 Comprar otro Caballo zaino'} — ${horseSpec.price} 💰`,
        run: () => buyStableHorse(state, getActiveLayout())
      },
      // Montar desde el mismo mostrador: al comprar o llamar a la montura queda al lado y
      // el botón aparece acá, sin tener que buscarlo en la esquina ni en la píldora.
      ...(active && active.where === 'out' ? [{
        label: `🐎 Montar a ${active.name} ahora`,
        run: () => {
          const rc = canRideHere(state, getActiveLayout());
          if (!rc.ok) return { ok: false, msg: rc.reason };
          state.mounts.riding = true;
          active.where = 'ridden';
          active.tx = state.player.x;
          active.ty = state.player.y;
          const f = getMountSpeedFactor(state);
          spawnFloatingText(`🐎 ×${f.toFixed(2)}`, '#fbbf24');
          showToast(`🐎 Montado: ${active.name} · ×${f.toFixed(2)}`);
          addLog(`Montaste a ${active.name}: velocidad ×${f.toFixed(2)}.`, 'info');
          closeNpcModal();
          persistGameQuietly();
          renderInventoryUI();
          render();
          return { ok: true, msg: `Montaste a ${active.name}.`, closeModal: true };
        }
      }] : []),
      ...(active ? [{ label: `🏠 Guardar a ${active.name} en la caballeriza`, run: () => storeActiveMount(state) }] : []),
      ...stored.map(m => ({
        label: `📣 Llamar a ${m.name} (${describeMountUpgrades(m)})`,
        run: () => callMount(state, m.id, getActiveLayout())
      })),
      ...(active ? Object.keys(MOUNT_UPGRADES).filter(k => !active.upgrades[k]).map(k => ({
        label: `${MOUNT_UPGRADES[k].icon} Instalar ${MOUNT_UPGRADES[k].label} en ${active.name} (+${Math.round(MOUNT_UPGRADES[k].speedCut * 100)}% velocidad; necesitás el ítem en la mochila)`,
        run: () => applyMountUpgrade(state, k)
      })) : []),
      ...(!active && !stored.length ? [{
        label: '🐎 Ver precios y monturas',
        run: () => ({ ok: true, msg: `Caballo zaino ensillado: ${horseSpec.price} 💰, velocidad ×1.61. Se puede mejorar con herraduras (Herrería) y manta (Textil).` })
      }] : []),
      {
        label: '🪢 ¿Cómo se doman las criaturas salvajes?',
        run: () => ({
          ok: true,
          msg: 'Herí a un caballo salvaje (praderas y campos cerca de Puerto Alba) o a un camello (sabana/desierto) hasta que quede agotado (≈35% de vida) y usá el botón 🪢 con el Lazo de Cuero (Curtiembre) o el Cebo de Grano (Cocina) en la mochila. También necesitás una Montura de Cuero para ensillarlo. Si el señuelo falla, la criatura se zafa y recupera fuerzas.'
        })
      }
    ];
  } else if (npc.id === 'npc_elf_merchant') {
    descEl.textContent = `Pabellón Comercial Élfico: intercambiamos hierbas del claro, maderas nobles y provisiones.${ecoLine}`;
    const eMercIds = ['madera', 'ramita', 'bayas', 'hongo', 'junco', 'especias_qadim', 'perla_coral', 'piel_lobo', 'pluma'];
    const prev = getDynamicSellPreview(state.inventory, eMercIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender lote (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender recursos del bosque (sin stock)';
    actions = [
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — ${priceTag(4)} 💰${stockTag('pan')}`, run: () => buyShopWithRep('pan', 4, settlement, 'pan') },
      { label: `🍯 Comprar Néctar Élfico (+45 ❤️) — ${priceTag(11)} 💰${stockTag('nectar_elfico')}`, run: () => buyShopWithRep('nectar_elfico', 11, settlement, 'nectar_elfico') },
      { label: `🏹 Comprar Arco Élfico (+9 ⚔️) — ${priceTag(22)} 💰${stockTag('arco_elfico')}`, run: () => buyShopWithRep('arco_elfico', 22, settlement, 'arco_elfico') },
      { label: sellLabel, run: () => sellShopWithRep(eMercIds, settlement) }
    ];
  } else if (npc.id === 'npc_dwarf_merchant') {
    descEl.textContent = `Mercado de Mineral de Forja Alta: compramos piedra, metales y trofeos; vendemos equipo de montaña.${ecoLine}`;
    const dMercIds = ['piedra', 'mineral_hierro', 'hierro_enano', 'madera', 'piel_lobo', 'colmillo', 'carne', 'hacha_orca'];
    const prev = getDynamicSellPreview(state.inventory, dMercIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender lote (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender minerales / botín (sin stock)';
    actions = [
      { label: `🍺 Comprar Cerveza Enana (+35 ❤️) — ${priceTag(7)} 💰${stockTag('cerveza_enana')}`, run: () => buyShopWithRep('cerveza_enana', 7, settlement, 'cerveza_enana') },
      { label: `⛏️ Comprar Pico de Hierro (+8 ⚔️) — ${priceTag(18)} 💰${stockTag('pico_hierro')}`, run: () => buyShopWithRep('pico_hierro', 18, settlement, 'pico_hierro') },
      { label: `🪖 Comprar Casco Enano (+3 🛡️) — ${priceTag(28)} 💰${stockTag('casco_enano')}`, run: () => buyShopWithRep('casco_enano', 28, settlement, 'casco_enano') },
      { label: sellLabel, run: () => sellShopWithRep(dMercIds, settlement) }
    ];
  } else if (npc.id === 'npc_warden' || npc.id === 'npc_elf_warden' || npc.id === 'npc_dwarf_warden') {
    const fId = settlement?.factionId || (npc.id === 'npc_elf_warden' ? 'elves' : npc.id === 'npc_dwarf_warden' ? 'dwarves' : 'humans');
    const uInfo = settlement ? getUrbanTier(settlement) : { label: 'Ciudadela', nextHint: '' };
    const unclaimed = Math.max(0, (state.player.orcsSlain || 0) - (state.player.orcsClaimed || 0));
    descEl.textContent = `Comandancia de ${settlement?.name || 'la ciudad'} (${uInfo.label}). Reputación actual: ${repInfo.rank.label} (${repInfo.rep}).${ecoLine}`;
    actions = [
      {
        label: '🛡️ Informe de seguridad, diplomacia y crecimiento',
        run: () => ({
          ok: true,
          msg: `${settlement?.name || 'Ciudad'} (${uInfo.label}, ${settlement ? settlement.pop : 34} hab.). Relación con Krag-Mor: ${getDiplomacyStatus(fId, 'orcs')}. ${uInfo.nextHint}`
        })
      },
      {
        label: unclaimed > 0
          ? `⚔️ Cobrar recompensa por ${unclaimed} orco(s) (+${unclaimed * 6} 💰, +${unclaimed * 5} Rep)`
          : '⚔️ Recompensa por orcos (derrotá orcos en Krag-Mor o incursiones)',
        run: () => {
          const pending = Math.max(0, (state.player.orcsSlain || 0) - (state.player.orcsClaimed || 0));
          if (pending <= 0) return { ok: false, msg: 'No tenés bajas orcas pendientes de cobrar.' };
          const goldR = pending * 6;
          const repR = pending * 5;
          state.player.orcsClaimed = (state.player.orcsClaimed || 0) + pending;
          state.inventory.gold += goldR;
          adjustFactionRep(fId, repR);
          spawnFloatingText(`+${goldR} 💰 +${repR} Rep`, '#4ade80');
          return { ok: true, msg: `Cobraste recompensa por ${pending} orco(s): +${goldR} 💰 y +${repR} Rep con ${FACTION_DEFS[fId]?.name || fId}.` };
        }
      }
    ];
  } else if (npc.id === 'npc_captain') {
    descEl.textContent = 'El velero está listo en el muelle. Elegí destino o aceptá un encargo comercial marítimo.';
    actions = [
      ...deliverOrOfferCargoActions(settlement),
      ...SEA_ROUTES.map(r => {
        const visited = state.player.visitedPorts?.includes(r.id);
        return {
          label: `⛵ ${r.icon} ${r.name} (${r.hours}h · ${r.cost} 💰)${visited ? ' ✓' : ''}`,
          run: () => sailToRoute(r)
        };
      })
    ];
  } else if (npc.id === 'npc_caravan') {
    const routes = getCaravanRoutes(settlement?.townType || 'humans', factionState.settlements);
    descEl.textContent = 'Caravana terrestre lista para cruzar caminos del continente o transportar encargos comerciales entre ciudades.';
    actions = [
      ...deliverOrOfferCargoActions(settlement),
      ...routes.map(r => {
        const visited = state.player.visitedCaravans?.includes(r.id);
        const warnTag = r.isHostile ? ' [⚔️ Hostil]' : '';
        return {
          label: `🐴 ${r.icon} ${r.name}${warnTag} (${r.km} km · ${r.hours}h · ${r.cost} 💰)${visited ? ' ✓' : ''}`,
          run: () => travelByCaravan(r)
        };
      })
    ];
  } else if (npc.id === 'npc_convoy') {
    const lc = npc.convoy;
    const fare = Math.max(5, Math.round((lc?.etaHours || 8) * 0.7));
    descEl.textContent = `Convoy en marcha (${lc?.cargoLabel || 'Mercadería'}) rumbo a ${lc?.toName || 'destino'} (~${lc?.etaHours || 6}h restantes).`;
    const cIds = ['madera', 'piedra', 'piel_lobo', 'pescado_crudo', 'bayas'];
    const prev = getSellPreview(state.inventory, cIds);
    actions = [
      { label: '🍞 Comprar Pan de Trigo (+25 ❤️) — 5 💰', run: () => buyFromNpc(state.inventory, 'pan', 5) },
      { label: '🧪 Comprar Poción de Vida (+40 ❤️) — 11 💰', run: () => buyFromNpc(state.inventory, 'pocion_vida', 11) },
      {
        label: prev.totalGold > 0 ? `💰 Vender lote (${prev.parts.join(', ')}) → +${prev.totalGold} 💰` : '💰 Vender recursos (sin stock)',
        run: () => sellResourcesToNpc(state.inventory, cIds)
      },
      {
        label: `${lc?.kind === 'ship' ? '⛵' : '🐴'} Unirse al convoy rumbo a ${lc?.toName || 'destino'} (${lc?.etaHours || 6}h · ${fare} 💰)`,
        run: () => {
          if (!lc) return { ok: false, msg: 'Convoy fuera de alcance' };
          return travelByCaravan({
            id: lc.id,
            name: lc.toName,
            lat: lc.toLat,
            lon: lc.toLon,
            km: Math.round((lc.etaHours || 6) * 140),
            hours: lc.etaHours || 6,
            cost: fare,
            discoverXp: 25
          });
        }
      }
    ];
  } else if (npc.id === 'npc_anchored_ship') {
    const retCost = Math.max(5, Math.round((state.anchoredShip?.cost || 10) * 0.8));
    const retHours = state.anchoredShip?.hours || 16;
    descEl.textContent = `Tu velero está anclado frente a ${state.anchoredShip?.routeName || 'la costa'}. Podés zarpar de vuelta a Puerto Alba.`;
    actions = [
      {
        label: `⚓ Regresar a Puerto Alba (${retHours}h · ${retCost} 💰)`,
        run: () => returnToPuertoAlba()
      }
    ];
  }

  actionsEl.innerHTML = actions
    .map((a, i) => `<button class="btn npc-btn" data-npc-act="${i}"><span>${a.label}</span></button>`)
    .join('');

  actionsEl.querySelectorAll('[data-npc-act]').forEach(btn => {
    btn.addEventListener('click', () => {
      const act = actions[parseInt(btn.dataset.npcAct, 10)];
      const res = act.run();
      if (res && res.closeModal) return;
      addLog(`${npc.name}: ${res.msg}`, res.ok ? 'info' : 'warn');
      if (res.ok) {
        renderFactionsDrawer();
        persistGameQuietly();
      }
      renderInventoryUI();
      openNpcModal(npc, res);
    });
  });

  npcModalEl.classList.add('open');
}

function getFacedDelta(dir) {
  if (dir === 'N') return [0, -1];
  if (dir === 'S') return [0, 1];
  if (dir === 'E') return [1, 0];
  return [-1, 0];
}

function findNearbyNpc(townLayout) {
  if (!townLayout) return null;
  let nearestNpc = null;
  let bestDist = 2.25;
  for (const t of townLayout.tiles.values()) {
    if (!t.npc) continue;
    const d = Math.hypot(t.npc.tx - state.player.x, t.npc.ty - state.player.y);
    if (d <= bestDist) {
      bestDist = d;
      nearestNpc = t.npc;
    }
  }
  return nearestNpc;
}

function getTargetGatherTile(currTile) {
  const [fdx, fdy] = getFacedDelta(state.player.dir);
  // Caña de Fibra Élfica: el anzuelo llega a 2 casillas de frente.
  const rodDef = FISHING_RODS[getFishingRodId(state.inventory)];
  // Prioridad: tile actual → frente → (2º frente si la caña tiene alcance 2) → resto de adyacentes (incluye diagonales)
  const offsets = [
    [0, 0],
    [fdx, fdy],
    ...(rodDef && rodDef.alcance >= 2 ? [[fdx * 2, fdy * 2]] : []),
    [0, -1], [0, 1], [-1, 0], [1, 0],
    [-1, -1], [1, -1], [-1, 1], [1, 1]
  ];
  const isTargetable = tile => GATHERABLE_FEATURES.has(tile.feature) || isFishingWaterTile(tile);
  const seen = new Set();
  let fallback = currTile;
  for (const [dx, dy] of offsets) {
    const key = `${dx},${dy}`;
    if (seen.has(key)) continue;
    seen.add(key);
    let tile = currTile;
    if (dx !== 0 || dy !== 0) {
      const coord = metersToLatLon(
        state.localOrigin.lat,
        state.localOrigin.lon,
        (state.player.x + dx) * TILE_METERS,
        -(state.player.y + dy) * TILE_METERS
      );
      tile = sampleLocalTile(coord.lat, coord.lon);
    }
    if (!isTargetable(tile)) continue;
    const node = getNodeState(state.inventory, state.worldState, tile, state.totalMinutes);
    if (node && !node.depleted) return tile;
    if (fallback === currTile || !isTargetable(fallback)) fallback = tile;
  }
  return fallback;
}

function updateChaseButton() {
  const btn = document.getElementById('btnChase');
  if (!btn) return;
  const on = state.player.chaseMode !== false;
  btn.classList.toggle('on', on);
  btn.classList.toggle('off', !on);
  btn.setAttribute('title', on
    ? 'Seguir objetivo: ON — caminás hacia el enemigo al atacar'
    : 'Seguir objetivo: OFF — solo atacás en rango (ideal distancia)');
  btn.setAttribute('aria-pressed', on ? 'true' : 'false');
  btn.textContent = on ? '🔗' : '⛓️';
}

function updateStanceButton() {
  const btn = document.getElementById('btnStance');
  if (!btn) return;
  const st = getFightStance(state.player);
  btn.textContent = st.icon;
  btn.classList.remove('stance-offensive', 'stance-balanced', 'stance-defensive');
  btn.classList.add(`stance-${st.id}`);
  btn.setAttribute('title', `Estancia: ${st.label} — ${st.desc} (tocá para cambiar)`);
  btn.setAttribute('aria-label', `Estancia ${st.label}`);
}

/* ───────────────── Monturas: acciones de contexto (capturar, montar, desmontar, llamar) ───────────────── */
function dismountActiveMount(townLayout = null) {
  const m = getActiveMount(state);
  state.mounts.riding = false;
  if (!m) return null;
  const spot = findMountSpotNear(state, townLayout);
  m.where = 'out';
  m.tx = spot.tx;
  m.ty = spot.ty;
  return m;
}

/** Acción de montura disponible ahora mismo (o null). La usa el botón de acción y su ejecución. */
function getMountContextAction(townLayout = null) {
  if (state.viewMode !== 'local') return null;
  if (isRidingMount(state)) {
    const m = getActiveMount(state);
    return { kind: 'dismount', mount: m, icon: '🐎', title: `Desmontar a ${m.name}` };
  }
  // Captura: criatura montable, herida/agotada, con el señuelo en la mochila y a pocos pasos.
  const list = getVisibleFauna(state.localOrigin, state.player.x, state.player.y, townLayout);
  let best = null;
  let bestD = 4.6;
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (!a || a.hp <= 0) continue;
    const def = getCaptureDef(a.species);
    if (!def) continue;
    if (a.hp > a.maxHp * (def.hpMaxRatio || 0.35)) continue;
    if (getItemCount(state.inventory.bag, def.lure) <= 0) continue;
    const d = Math.hypot(a.tx - state.player.x, a.ty - state.player.y);
    if (d <= bestD) { bestD = d; best = { animal: a, def }; }
  }
  if (best) {
    const lureName = ITEMS[best.def.lure] ? ITEMS[best.def.lure].name : best.def.lure;
    const pct = Math.round(captureChance(best.animal, best.def) * 100);
    return { kind: 'capture', animal: best.animal, def: best.def, icon: '🪢', title: `Usar ${lureName} en ${faunaName(best.animal)} (${pct}% de captura)` };
  }
  const active = getActiveMount(state);
  if (active && active.where === 'out') {
    const d = Math.hypot(active.tx - state.player.x, active.ty - state.player.y);
    if (d <= 1.9) {
      const rc = canRideHere(state, townLayout);
      return { kind: 'mount', mount: active, icon: '🐎', title: rc.ok ? `Montar a ${active.name}` : rc.reason };
    }
  }
  if (!active) {
    const stored = getStoredMounts(state);
    if (stored.length) return { kind: 'call', mount: stored[0], icon: '📣', title: `Llamar a ${stored[0].name} desde la caballeriza` };
  }
  return null;
}

function performMountAction(act, townLayout = null) {
  if (!act) return;
  if (act.kind === 'dismount') {
    const m = dismountActiveMount(townLayout);
    addLog(`Te bajaste de ${m ? m.name : 'la montura'}.`, 'info');
    showToast('🐎 Desmontaste');
    persistGameQuietly();
    render();
    return;
  }
  if (act.kind === 'mount') {
    const rc = canRideHere(state, townLayout);
    if (!rc.ok) {
      addLog(rc.reason + '.', 'warn');
      showToast(`🐎 ${rc.reason}`);
      return;
    }
    state.mounts.riding = true;
    act.mount.where = 'ridden';
    act.mount.tx = state.player.x;
    act.mount.ty = state.player.y;
    const f = getMountSpeedFactor(state);
    spawnFloatingText(`🐎 ×${f.toFixed(2)}`, '#fbbf24');
    addLog(`Montaste a ${act.mount.name}: velocidad ×${f.toFixed(2)} (${describeMountUpgrades(act.mount)}).`, 'info');
    showToast(`🐎 Montado: ${act.mount.name} · ×${f.toFixed(2)}`);
    persistGameQuietly();
    render();
    return;
  }
  if (act.kind === 'call') {
    const rc = canRideHere(state, townLayout);
    if (!rc.ok) {
      addLog(rc.reason + '.', 'warn');
      showToast(`🐎 ${rc.reason}`);
      return;
    }
    const res = callMount(state, act.mount.id, townLayout);
    addLog(res.msg, res.ok ? 'info' : 'warn');
    showToast(res.msg);
    if (res.ok) persistGameQuietly();
    render();
    return;
  }
  if (act.kind === 'capture') {
    const a = act.animal;
    const def = act.def;
    const res = attemptCapture(state, a, def);
    if (res.ok && res.captured) {
      captureFaunaAnimal(a);
      if (res.mount) {
        const spot = findMountSpotNear(state, townLayout);
        res.mount.tx = spot.tx;
        res.mount.ty = spot.ty;
      }
      spawnFloatingText(`🪢 ¡${res.mount ? res.mount.name : 'Montura'} domado!`, '#fde047');
      addLog(res.msg, 'look');
      showToast(`¡Capturaste ${res.mount ? res.mount.name : 'la criatura'}!`);
    } else {
      // Falló el señuelo: la criatura se recompone (recupera vida) y sale disparada.
      a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round(a.maxHp * 0.3)));
      a.exhaustedAt = 0;
      if (a.hp > a.maxHp * (def.hpMaxRatio || 0.35)) {
        const nowF = performance.now();
        a.aiState = 'flee';
        a.fleeUntil = nowF + 4200;
        a.fleeIndex = 0;
        a.fleeFromX = state.player.x;
        a.fleeFromY = state.player.y;
        a.nextMoveAt = 0;
      }
      spawnFloatingText('💨 Se zafó', '#fbbf24');
      addLog(res.msg, 'warn');
      showToast('El señuelo falló: la criatura se zafó y recuperó fuerzas');
    }
    persistGameQuietly();
    renderInventoryUI();
    render();
  }
}

function updateActionFab(currTile) {
  const fab = document.getElementById('actionFab');
  const atkFab = document.getElementById('attackFab');
  if (!fab || state.viewMode !== 'local') return;

  updateChaseButton();
  updateStanceButton();

  if (atkFab) {
    const wt = getWeaponType(state.inventory, ITEMS);
    const isMagicWeapon = wt === 'arcane' || wt === 'nature';
    const isBow = !isMagicWeapon && wt === 'archery';
    atkFab.textContent = isMagicWeapon ? (wt === 'nature' ? '🌿' : '✨') : isBow ? '🏹' : wt === 'mace' ? '🔨' : wt === 'axe' ? '🪓' : '⚔️';
    const tBtnLayout = getActiveLayout();
    const softRange = Math.max(getPlayerAttackRange(state.inventory, state.player), 3.5);
    const enemy = findNearestTargetAnimal(state.localOrigin, state.player.x, state.player.y, softRange, tBtnLayout);
    atkFab.classList.toggle('target-ready', Boolean(enemy || state.player.targetAnimalId));
    atkFab.classList.toggle('auto-active', Boolean(state.player.autoAttack && state.player.targetAnimalId));
  }

  const townLayout = getActiveLayout();
  if (isNearAnchoredShip()) {
    fab.textContent = '⚓';
    fab.classList.add('npc-ready');
    fab.classList.remove('ready');
    return;
  }

  const npc = findNearbyNpc(townLayout);
  const target = getTargetGatherTile(currTile);
  const node = getNodeState(state.inventory, state.worldState, target, state.totalMinutes);
  const fishing = isFishingWaterTile(target);
  const rodId = getFishingRodId(state.inventory);
  const rodDef = rodId ? FISHING_RODS[rodId] : null;
  // En el muelle hay NPCs cerca (Tomás, Mareo): si estás frente al agua con caña y el NPC está a más de
  // 1.6 casillas, el botón pesca en vez de abrir el diálogo.
  const npcTooFarToTalk = npc && fishing && rodDef && !node.depleted
    && Math.hypot(npc.tx - state.player.x, npc.ty - state.player.y) > 1.6;
  if (npc && !npcTooFarToTalk) {
    fab.textContent = '💬';
    fab.classList.add('npc-ready');
    fab.classList.remove('ready');
    return;
  }
  const mountAct = getMountContextAction(townLayout);
  if (mountAct) {
    fab.textContent = mountAct.icon;
    fab.title = mountAct.title;
    fab.setAttribute('aria-label', mountAct.title);
    fab.classList.add('npc-ready');
    fab.classList.remove('ready');
    return;
  }

  fab.textContent = '✋';
  fab.classList.remove('npc-ready');
  const rodName = (rodId && ITEMS[rodId] && ITEMS[rodId].name) || 'caña de pescar';
  fab.textContent = fishing ? '🎣' : '✋';
  fab.title = fishing
    ? (node.depleted
      ? 'Punto de pesca agotado (regenera en 6 h de juego)'
      : rodDef
        ? `Pescar en ${FISHING_WATER_PHRASES[getFishingWaterType(target)] || 'el agua'} con ${rodName} · ${node.usesLeft} intento${node.usesLeft === 1 ? '' : 's'} en este punto${rodDef.alcance >= 2 ? ' · alcance 2' : ''}`
        : 'Necesitás una caña de pescar (Tomás, muelle de Puerto Alba)')
    : (node.depleted ? 'Recurso agotado' : 'Recolectar recurso');
  fab.setAttribute('aria-label', fab.title);
  fab.classList.toggle('ready', node.gatherable && !node.depleted && (!fishing || Boolean(rodDef)));
}

function updateTargetPill() {
  const pill = document.getElementById('targetPill');
  const txt = document.getElementById('targetText');
  if (!pill || !txt) return;
  if (state.viewMode !== 'local' || !state.player.targetAnimalId) {
    pill.classList.add('hidden');
    return;
  }
  const tPillLayout = getActiveLayout();
  const target = getAnimalById(state.localOrigin, state.player.x, state.player.y, state.player.targetAnimalId, tPillLayout);
  if (!target || Math.hypot(target.tx - state.player.x, target.ty - state.player.y) > 10) {
    state.player.targetAnimalId = null;
    state.player.autoAttack = false;
    pill.classList.add('hidden');
    return;
  }
  txt.textContent = `🎯 ${faunaName(target)} · ❤️ ${target.hp}/${target.maxHp}${state.player.autoAttack ? ' · ⚔️ Auto' : ''}${state.player.chaseMode ? ' · 🔗' : ''}`;
  pill.classList.remove('hidden');
}

// Píldora de zona: banda de nivel del lugar donde estás y aviso si es peligrosa para tu nivel.
let lastZoneKey = null;
let lastZoneWarnAt = -99999;
function updateZonePill() {
  const pill = document.getElementById('zonePill');
  const txt = document.getElementById('zoneText');
  if (!pill || !txt) return;
  if (state.viewMode !== 'local') {
    pill.classList.add('hidden');
    return;
  }
  const zone = getEndgameZoneAt(state.player.coord.lat, state.player.coord.lon) || getZoneAt(state.player.coord.lat, state.player.coord.lon);
  const threat = getZoneThreat(zone, state.player.level);
  txt.textContent = `${zone.icon} ${zone.label} · Nv.${zone.lo}–${zone.hi}${threat === 'danger' ? ' · ⚠️ Peligro' : ''}${isTestImmune() ? ' · 🛡️ Inmune' : ''}`;
  updateImmuneBadge();
  pill.style.borderColor = threat === 'danger' ? '#ef4444' : threat === 'calm' ? '#4ade80' : '#38bdf8';
  pill.style.color = threat === 'danger' ? '#fecaca' : threat === 'calm' ? '#bbf7d0' : '#e2e8f0';
  pill.style.background = threat === 'danger' ? 'rgba(127, 29, 29, 0.88)' : 'rgba(15,23,42,.86)';
  pill.classList.remove('hidden');
  if (zone.key !== lastZoneKey) {
    const prevKey = lastZoneKey;
    lastZoneKey = zone.key;
    const nowMs = performance.now();
    if (threat === 'danger' && nowMs - lastZoneWarnAt > 60000) {
      lastZoneWarnAt = nowMs;
      addLog(`⚠️ Zona peligrosa: ${zone.label} (Nv.${zone.lo}–${zone.hi}). Vos sos Nv.${state.player.level}: acá los bichos pegan fuerte.`, 'warn');
      showToast(`⚠️ Zona peligrosa: ${zone.label} · Nv.${zone.lo}–${zone.hi}`);
    } else if (threat === 'calm' && prevKey) {
      addLog(`🌿 Zona tranquila: ${zone.label} (Nv.${zone.lo}–${zone.hi}).`, 'info');
    }
  }
}

/** Píldora del HUD con el veneno activo: nombre, segundos restantes y debuffs. */
function updatePoisonPill() {
  const pill = document.getElementById('poisonPill');
  const txt = document.getElementById('poisonText');
  const miniHpFill = document.getElementById('miniHpFill');
  if (!pill || !txt) return;
  const active = state.viewMode === 'local' ? getActivePoison(state.player) : null;
  if (!active) {
    pill.classList.add('hidden');
    if (miniHpFill) miniHpFill.style.background = '#ef4444';
    return;
  }
  txt.textContent = `🧪 ${poisonStatusText(state.player)}`;
  pill.style.borderColor = active.color;
  pill.style.color = active.color;
  pill.classList.remove('hidden');
  // La barra de vida se tiñe del color del veneno mientras dura.
  if (miniHpFill) miniHpFill.style.background = active.color;
}

/** Píldora del HUD de la montura: montado (con ×velocidad), esperando cerca o guardada. */
function updateMountPill() {
  const pill = document.getElementById('mountPill');
  const txt = document.getElementById('mountText');
  if (!pill || !txt) return;
  const info = state.viewMode === 'local' ? mountStatusText(state) : null;
  if (!info) {
    pill.classList.add('hidden');
    return;
  }
  txt.textContent = info.text;
  pill.classList.remove('hidden');
  pill.classList.toggle('near', info.state === 'out');
  pill.classList.toggle('stored', info.state === 'stored');
  pill.title = info.state === 'riding' ? 'Montura: tocá para desmontar'
    : info.state === 'out' ? 'Montura esperando al lado: tocá para montar'
      : 'Montura guardada en la caballeriza: tocá para llamarla';
}
document.getElementById('mountPill')?.addEventListener('click', () => {
  if (state.viewMode !== 'local') return;
  const info = mountStatusText(state);
  if (!info) return;
  const townLayout = getActiveLayout();
  if (info.state === 'riding') {
    performMountAction({ kind: 'dismount', mount: info.mount }, townLayout);
  } else if (info.state === 'out') {
    performMountAction({ kind: 'mount', mount: info.mount }, townLayout);
  } else {
    performMountAction({ kind: 'call', mount: info.mount }, townLayout);
  }
});

function hasLineOfSight(x0, y0, x1, y1, townLayout) {
  let cx = x0;
  let cy = y0;
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  while (cx !== x1 || cy !== y1) {
    if (!(cx === x0 && cy === y0) && !(cx === x1 && cy === y1)) {
      if (townLayout) {
        const tt = townLayout.tiles.get(`${cx},${cy}`);
        if (tt && tt.wall) return false;
      }
      const { lat, lon } = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, cx * TILE_METERS, -cy * TILE_METERS);
      const tile = sampleLocalTile(lat, lon);
      if (tile && tile.elev > 0.56 && !tile.isAnomaly) return false;
    }
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; cx += sx; }
    if (e2 < dx) { err += dx; cy += sy; }
  }
  return true;
}

let lastPlayerAtkAt = 0;
function performAttackAction(isAuto = false) {
  state.compassTarget = null;
  if (state.viewMode !== 'local') return;
  const townLayoutAtk = getActiveLayout();
  const now = performance.now();
  const minDelay = isAuto ? 760 : 380;
  if (now - lastPlayerAtkAt < minDelay) return;

  const wtAtk = getWeaponType(state.inventory, ITEMS);
  // Vara/báculo: el ataque básico SIEMPRE es proyectil elemental a distancia (no hay modo "chispa")
  const isStaffBasic = wtAtk === 'arcane' || wtAtk === 'nature';
  const atkRange = getPlayerAttackRange(state.inventory, state.player);
  // Rango de “soft-target”: permite seleccionar enemigos a 2–3 casillas aunque el golpe melee sea más corto
  const acquireRange = Math.max(atkRange, 3.5);
  const isRanged = isStaffBasic || wtAtk === 'archery';

  let target = state.player.targetAnimalId
    ? getAnimalById(state.localOrigin, state.player.x, state.player.y, state.player.targetAnimalId, townLayoutAtk)
    : null;

  if (target) {
    const d = Math.hypot(target.tx - state.player.x, target.ty - state.player.y);
    const los = !isRanged || hasLineOfSight(state.player.x, state.player.y, target.tx, target.ty, townLayoutAtk);
    if (d > atkRange || !los) {
      // Fuera de rango: solo caminar hacia el objetivo si Seguir está activo
      if (state.player.chaseMode) {
        if (!isAuto) state.player.autoAttack = true;
        // No perseguir si el jugador está moviendo a mano (joystick/teclado)
        if (joyState.active && joyState.dir) return;
        const dx = target.tx - state.player.x;
        const dy = target.ty - state.player.y;
        if (Math.abs(dx) >= Math.abs(dy)) {
          movePlayer(dx > 0 ? 1 : -1, 0, dx > 0 ? 'E' : 'W');
        } else {
          movePlayer(0, dy > 0 ? 1 : -1, dy > 0 ? 'S' : 'N');
        }
      } else if (!isAuto) {
        state.player.autoAttack = true;
        showToast(isRanged ? 'Fuera de rango — mantené distancia o activá 🔗 Seguir' : 'Fuera de rango — acercate o activá 🔗 Seguir');
      }
      return;
    }
  } else {
    target = findNearestTargetAnimal(state.localOrigin, state.player.x, state.player.y, acquireRange, townLayoutAtk);
    if (target && isRanged && !hasLineOfSight(state.player.x, state.player.y, target.tx, target.ty, townLayoutAtk)) {
      target = null;
    }
    if (target) state.player.targetAnimalId = target.id;
    // Si quedó seleccionado pero fuera del rango de golpe, reentrar por el camino de chase/toast
    if (target) {
      const d0 = Math.hypot(target.tx - state.player.x, target.ty - state.player.y);
      const los0 = !isRanged || hasLineOfSight(state.player.x, state.player.y, target.tx, target.ty, townLayoutAtk);
      if (d0 > atkRange || !los0) {
        if (state.player.chaseMode) {
          if (!isAuto) state.player.autoAttack = true;
          if (joyState.active && joyState.dir) return;
          const dx = target.tx - state.player.x;
          const dy = target.ty - state.player.y;
          if (Math.abs(dx) >= Math.abs(dy)) {
            movePlayer(dx > 0 ? 1 : -1, 0, dx > 0 ? 'E' : 'W');
          } else {
            movePlayer(0, dy > 0 ? 1 : -1, dy > 0 ? 'S' : 'N');
          }
        } else if (!isAuto) {
          state.player.autoAttack = true;
          showToast(isRanged ? 'Objetivo marcado — fuera de rango de ataque' : 'Objetivo marcado — activá 🔗 Seguir o acercate');
        }
        return;
      }
    }
  }

  if (!target) {
    state.player.autoAttack = false;
    if (!isAuto) showToast(isRanged ? 'Tocá una criatura en rango (5 pasos)' : 'Tocá una criatura o acercate para atacar');
    return;
  }

  if (wtAtk === 'archery') {
    if (getItemCount(state.inventory.bag, 'flecha') < 1) {
      state.player.autoAttack = false;
      showToast('¡Sin 🏹 Flechas! Crafteá (🌿+🪨) o comprá con Faelar/Garen');
      return;
    }
    removeItem(state.inventory.bag, 'flecha', 1);
  }
  if (isStaffBasic) {
    if (state.player.mana < 2) {
      state.player.autoAttack = false;
      showToast('Sin Maná (2 ✨) para el ataque básico mágico');
      return;
    }
    state.player.mana -= 2;
  }
  lastPlayerAtkAt = now;
  if (!isAuto) state.player.autoAttack = true;

  let dmg = getPlayerAttackDamage(state.player, state.inventory);
  if (state.player.activeBuffs?.axeFury) {
    dmg = Math.round(dmg * 1.7);
    state.player.activeBuffs.axeFury = false;
    spawnFloatingText('🩸 ¡Furia!', '#f87171');
  }
  const res = damageAnimal(target, dmg, state.player.level);
  spawnCombatGroundFx(res);
  if (isStaffBasic && wtAtk === 'nature' && state.player.hp < state.player.maxHp) {
    const drain = Math.min(3, state.player.maxHp - state.player.hp);
    state.player.hp += drain;
    if (drain > 0) spawnFloatingText(`+${drain} 💚`, '#4ade80');
  }
  const wIdAtk = state.inventory.equippedWeapon;
  const staffColor = wtAtk === 'nature'
    ? '#4ade80'
    : wIdAtk === 'baculo_igneo'
      ? '#fb923c'
      : wtAtk === 'arcane'
        ? '#a855f7'
        : '#fde047';
  if (isRanged) {
    state.projectiles.push({
      x0: state.player.x,
      y0: state.player.y,
      x1: target.tx,
      y1: target.ty,
      color: isStaffBasic ? staffColor : '#fde047',
      createdAt: performance.now()
    });
  }
  const skKey = getWeaponSkillKey(state.inventory);
  if (skKey) {
    const skRes = grantSkillXp(state.player, skKey, 6);
    if (skRes.leveledUp) {
      const sDef = SKILL_DEFS.find(s => s.key === skKey);
      const sName = sDef ? sDef.name : skKey;
      spawnFloatingText(`⭐ ${sName} Nv.${skRes.level}`, '#38bdf8');
      addLog(`¡Tu disciplina de ${sName} subió a Nivel ${skRes.level}!`, 'look');
    }
  }
  const hitIcon = isStaffBasic ? (wtAtk === 'nature' ? '🌿' : '✨') : isRanged ? '🏹' : '⚔️';
  spawnFloatingText(`-${dmg} ${hitIcon}`, isStaffBasic ? staffColor : '#f87171', { combat: true });
  if (isStaffBasic) renderInventoryUI();

  if (!res.killed) {
    addLog(`Golpeaste a ${res.name} (-${dmg} ❤️, queda ${res.hp}/${res.maxHp}).`, 'info');
    // Toxina de escorpión en el arma: el golpe envenena a la criatura (se renueva, no se acumula).
    const wpn = getActiveWeaponPoison(state.player, now);
    if (wpn) {
      const cp = applyCreaturePoison(target, now);
      spawnFloatingText('🧴 Envenenado', '#4ade80');
      addLog(`🧴 La ${wpn.name.toLowerCase()} envenena a ${res.name} (${cp.renewed ? 'renovado' : '3 ❤️ cada 2 s durante 8 s'}).`, 'info');
    }
  } else {
    awardFaunaKill(res, target.id);
  }
  render();
}

function performContextAction() {
  if (state.viewMode !== 'local') return;

  const currTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
  const targetTile = getTargetGatherTile(currTile);
  const fishingAction = isFishingWaterTile(targetTile);
  const townLayout = getActiveLayout();

  if (isNearAnchoredShip()) {
    openNpcModal({ id: 'npc_anchored_ship', name: 'Velero Anclado', role: state.anchoredShip?.routeName || 'Costa' });
    return;
  }
  const nearConvoy = getNearbyLocalConvoy();
  if (nearConvoy) {
    openNpcModal({
      id: 'npc_convoy',
      name: nearConvoy.kind === 'ship' ? 'Navío Mercante' : 'Caravana en Ruta',
      role: `${nearConvoy.fromName} → ${nearConvoy.toName}`,
      convoy: nearConvoy
    });
    return;
  }
  // Montura o captura: si hay un NPC para hablar al lado, el diálogo tiene prioridad (como en el botón).
  const npcNearMount = townLayout ? findNearbyNpc(townLayout) : null;
  const npcNearTooFar = npcNearMount && fishingAction && getFishingRodId(state.inventory)
    && !getNodeState(state.inventory, state.worldState, targetTile, state.totalMinutes).depleted
    && Math.hypot(npcNearMount.tx - state.player.x, npcNearMount.ty - state.player.y) > 1.6;
  if (!(npcNearMount && !npcNearTooFar)) {
    const mountAct = getMountContextAction(townLayout);
    if (mountAct) {
      performMountAction(mountAct, townLayout);
      return;
    }
  }

  if (townLayout) {
    const nearestNpc = findNearbyNpc(townLayout);
    const npcTooFarToTalk = nearestNpc && fishingAction && getFishingRodId(state.inventory)
      && !getNodeState(state.inventory, state.worldState, targetTile, state.totalMinutes).depleted
      && Math.hypot(nearestNpc.tx - state.player.x, nearestNpc.ty - state.player.y) > 1.6;
    if (nearestNpc && !npcTooFarToTalk) {
      openNpcModal(nearestNpc);
      return;
    }
    const altarNearby = (() => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nt = townLayout.tiles.get(`${state.player.x + dx},${state.player.y + dy}`);
          if (nt && nt.prop === 'altar') return nt;
        }
      }
      return null;
    })();
    const mazeAltarNearby = townLayout.townType === 'labyrinth' ? (() => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nt = townLayout.tiles.get(`${state.player.x + dx},${state.player.y + dy}`);
          if (nt && nt.prop === 'maze_altar') return nt;
        }
      }
      return null;
    })() : null;
    if (mazeAltarNearby) {
      if (state.worldState.lootedChests.labyrinth_reward) {
        showToast('El Altar del Toro ya fue saqueado');
        return;
      }
      state.worldState.lootedChests.labyrinth_reward = true;
      state.inventory.gold += LABYRINTH_REWARD.gold;
      const lvlRes = grantXp(state.player, LABYRINTH_REWARD.xp);
      for (const it of LABYRINTH_REWARD.items) addItem(state.inventory.bag, it.id, it.qty);
      const names = LABYRINTH_REWARD.items.map(it => `${it.qty}× ${ITEMS[it.id] ? ITEMS[it.id].name : it.id}`).join(', ');
      spawnFloatingText(`👑 +${LABYRINTH_REWARD.gold} 💰 +${LABYRINTH_REWARD.xp} XP`, '#fde047');
      showToast(`Recompensa del Laberinto: +${LABYRINTH_REWARD.gold} oro, +${LABYRINTH_REWARD.xp} XP y ${names}`);
      addLog(`Reclamaste la Recompensa del Laberinto de Minotauros: +${LABYRINTH_REWARD.gold} oro, +${LABYRINTH_REWARD.xp} XP, ${names}.`, 'look');
      if (lvlRes && lvlRes.leveledUp) addLog(`¡Subiste al Nivel ${lvlRes.level}!`, 'look');
      persistGameQuietly();
      renderInventoryUI();
      render();
      return;
    }
    const orcChestNearby = townLayout.townType === 'orcs' ? (() => {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nt = townLayout.tiles.get(`${state.player.x + dx},${state.player.y + dy}`);
          if (nt && nt.prop === 'depot_box') return nt;
        }
      }
      return null;
    })() : null;
    if (orcChestNearby) {
      if (state.worldState.lootedChests.krag_mor) {
        showToast('El cofre de guerra ya fue saqueado');
        return;
      }
      state.worldState.lootedChests.krag_mor = true;
      state.inventory.gold += 25;
      addItem(state.inventory.bag, 'pocion_vida', 1);
      addItem(state.inventory.bag, 'carne_asada', 2);
      spawnFloatingText('+25 💰 +🧪 +2 🍖', '#fde047');
      showToast('Saqueaste el Cofre de Guerra Orco: +25 oro, Poción y 2 Carnes Asadas');
      addLog('Saqueaste el Cofre de Guerra de Krag-Mor (+25 oro, 1 Poción de Vida, 2 Carnes Asadas).', 'look');
      persistGameQuietly();
      renderInventoryUI();
      render();
      return;
    }
    if (altarNearby) {
      const coord = getTempleSpawnCoord(townLayout.town) || { ...state.player.coord };
      state.player.respawnPoint = {
        townId: townLayout.town.id,
        townName: townLayout.town.name,
        lat: coord.lat,
        lon: coord.lon,
        subFloor: coord.subFloor || 0
      };
      spawnFloatingText('⛪ Templo vinculado', '#fde047');
      showToast(`Resurrección vinculada a ${townLayout.town.name}`);
      addLog(`Vinculaste tu alma al Templo de ${townLayout.town.name}.`, 'info');
      persistGameQuietly();
      renderInventoryUI();
      render();
      return;
    }
    const currTown = townLayout.tiles.get(`${state.player.x},${state.player.y}`);
    if (currTown && currTown.floorType !== 'pier' && !fishingAction) {
      showToast('Acercate a un NPC o al Altar del Templo para interactuar');
      return;
    }
  }

  const res = gatherFromTile(state.inventory, state.worldState, targetTile, state.totalMinutes, state.player);
  if (res.fishing) {
    showToast(res.msg);
    spawnFloatingText(res.floatTxt || res.msg, res.color || '#fde047');
    if (res.outcome === 'fish') {
      ensureQuestState(state.player).stats.gatheredCount += 1;
      renderQuestsDrawer();
      addLog(res.msg, 'look');
    } else {
      addLog(res.msg, 'warn');
    }
    persistGameQuietly();
    renderInventoryUI();
    render();
    return;
  }
  if (res.ok) {
    ensureQuestState(state.player).stats.gatheredCount += 1;
    renderQuestsDrawer();
  }
  showToast(res.msg);
  if (res.ok) {
    spawnFloatingText(res.msg, '#fde047');
    addLog(`Recolectaste: ${res.msg}`, 'look');
    persistGameQuietly();
  } else {
    addLog(res.msg, 'warn');
  }
  renderInventoryUI();
  render();
}

document.getElementById('actionFab').addEventListener('click', performContextAction);
document.getElementById('attackFab').addEventListener('click', () => performAttackAction(false));
document.getElementById('btnChase')?.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  state.player.chaseMode = !state.player.chaseMode;
  updateChaseButton();
  showToast(state.player.chaseMode
    ? '🔗 Seguir ON — te acercás al objetivo al atacar'
    : '⛓️ Seguir OFF — solo atacás en rango');
  render();
});
document.getElementById('btnStance')?.addEventListener('click', e => {
  e.preventDefault();
  e.stopPropagation();
  const st = cycleFightStance(state.player);
  updateStanceButton();
  showToast(`${st.icon} Estancia ${st.label} — ${st.desc}`);
  renderInventoryUI();
  render();
});
document.getElementById('btnClearTarget').addEventListener('click', () => {
  state.player.targetAnimalId = null;
  state.player.autoAttack = false;
  render();
});
document.getElementById('btnCloseNpcModal').addEventListener('click', closeNpcModal);
npcModalEl.addEventListener('click', e => {
  if (e.target === npcModalEl) closeNpcModal();
});

window.addEventListener('keydown', e => {
  if (state.viewMode !== 'local') return;
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') { e.preventDefault(); state.player.walkTarget = null; state.compassTarget = null; state.player.autoAttack = false; movePlayer(0, -1, 'N'); }
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') { e.preventDefault(); state.player.walkTarget = null; state.compassTarget = null; state.player.autoAttack = false; movePlayer(0, 1, 'S'); }
  if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { e.preventDefault(); state.player.walkTarget = null; state.compassTarget = null; state.player.autoAttack = false; movePlayer(1, 0, 'E'); }
  if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { e.preventDefault(); state.player.walkTarget = null; state.compassTarget = null; state.player.autoAttack = false; movePlayer(-1, 0, 'W'); }
  if (e.key === 'r' || e.key === 'R' || e.key === ' ') { e.preventDefault(); restPlayer(state.player); addLog('Descansaste en el campamento.', 'info'); render(); }
  if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') { e.preventDefault(); performContextAction(); }
  if (e.key === 'f' || e.key === 'F') { e.preventDefault(); performAttackAction(); }
  if (e.key === '1') { e.preventDefault(); quickConsumeFromHotbar(FOOD_PRIORITY, 'Sin comida en la mochila'); }
  if (e.key === '2') { e.preventDefault(); quickConsumeFromHotbar(POTION_PRIORITY, 'Sin pociones en la mochila'); }
  if (e.key === '3') { e.preventDefault(); quickHealFromHotbar(); }
  if (e.key === 'q' || e.key === 'Q') { e.preventDefault(); cycleEquippedWeapon(); }
  if (e.key === 'Escape') { closeNpcModal(); }
});

document.querySelectorAll('#bagSubtabs .subtab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.subtab;
    document.querySelectorAll('#bagSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('#drawerBag .subtab-pane').forEach(p => p.classList.toggle('active', p.id === targetId));
  });
});



document.getElementById('hbWeapon')?.addEventListener('click', () => cycleEquippedWeapon());

document.querySelectorAll('#craftCatBar [data-craft-cat]').forEach(btn => {
  btn.addEventListener('click', () => {
    activeCraftCategory = btn.dataset.craftCat || 'all';
    document.querySelectorAll('#craftCatBar [data-craft-cat]').forEach(b => b.classList.toggle('active', b === btn));
    renderInventoryUI();
  });
});

function executeRadialSlot(slotKey) {
  if (state.viewMode !== 'local') return;
  ensurePlayerSkills(state.player);
  const choice = state.player.radialSlots?.[slotKey];
  if (slotKey === 'food') {
    if (choice) {
      if (getItemCount(state.inventory.bag, choice) <= 0) {
        openRadialPickerModal('food');
        return;
      }
      const res = consumeItem(state.inventory, state.player, choice);
      showToast(res.msg);
      if (res.ok) {
        spawnFloatingText(res.msg, '#4ade80');
        addLog(res.msg, 'info');
        persistGameQuietly();
      }
      renderInventoryUI();
      render();
      return;
    }
    quickConsumeFromHotbar(FOOD_PRIORITY, 'Sin comida en la mochila');
    return;
  }
  if (slotKey === 'potion') {
    if (choice) {
      if (getItemCount(state.inventory.bag, choice) <= 0) {
        openRadialPickerModal('potion');
        return;
      }
      const res = consumeItem(state.inventory, state.player, choice);
      showToast(res.msg);
      if (res.ok) {
        spawnFloatingText(res.msg, '#4ade80');
        addLog(res.msg, 'info');
        persistGameQuietly();
      }
      renderInventoryUI();
      render();
      return;
    }
    quickConsumeFromHotbar(POTION_PRIORITY, 'Sin pociones en la mochila');
    return;
  }
  if (slotKey === 'utility') {
    if (!choice || choice === 'campfire') {
      document.getElementById('btnCampfire')?.click();
    } else if (choice === 'rest') {
      document.getElementById('btnRest')?.click();
    } else if (ITEMS[choice]) {
      if (getItemCount(state.inventory.bag, choice) <= 0) {
        openRadialPickerModal('utility');
        return;
      }
      const res = consumeItem(state.inventory, state.player, choice);
      showToast(res.msg);
      if (res.ok) {
        spawnFloatingText(res.msg, '#4ade80');
        addLog(res.msg, 'info');
        persistGameQuietly();
      }
      renderInventoryUI();
      render();
    }
  }
}

function bindHoldableRadial(elId, slotKey) {
  const btn = document.getElementById(elId);
  if (!btn) return;
  let timer = null;
  let held = false;
  const start = () => {
    held = false;
    timer = setTimeout(() => {
      held = true;
      openRadialPickerModal(slotKey);
    }, 450);
  };
  const cancel = () => {
    if (timer) { clearTimeout(timer); timer = null; }
  };
  btn.addEventListener('pointerdown', start);
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointerleave', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    cancel();
    openRadialPickerModal(slotKey);
  });
  btn.addEventListener('click', () => {
    if (held) { held = false; return; }
    executeRadialSlot(slotKey);
  });
}

bindHoldableRadial('hbFood', 'food');
bindHoldableRadial('hbPotion', 'potion');
bindHoldableRadial('hbCampfire', 'utility');

const btnCamp = document.getElementById('btnCampfire');
if (btnCamp) {
  btnCamp.addEventListener('click', () => {
    if (state.viewMode !== 'local') {
      showToast('Bajá al sector para encender una fogata');
      return;
    }
    const tLayoutCamp = getActiveLayout();
    if (tLayoutCamp && tLayoutCamp.tiles.get(`${state.player.x},${state.player.y}`)) {
      showToast('Dentro de la ciudad usá Descansar o la Posada');
      return;
    }
    let usedWood = false;
    if (getItemCount(state.inventory.bag, 'madera') >= 1) {
      removeItem(state.inventory.bag, 'madera', 1);
      usedWood = true;
    } else if (getItemCount(state.inventory.bag, 'ramita') >= 2) {
      removeItem(state.inventory.bag, 'ramita', 2);
    } else {
      showToast('Necesitás 2 🌿 Ramitas o 1 🪵 Madera para encender fogata');
      return;
    }
    state.campfire = { tx: state.player.x, ty: state.player.y, expiresAt: performance.now() + 90000 };
    const heal = Math.min(20, state.player.maxHp - state.player.hp);
    state.player.hp += heal;
    state.player.mana = state.player.maxMana;
    spawnFloatingText('🔥 Fogata (+❤️ +✨)', '#fb923c');
    addLog(`Encendiste una fogata (${usedWood ? '1 🪵' : '2 🌿'}): +${heal} ❤️, Maná al 100% y fauna hostil ahuyentada.`, 'info');
    showToast('🔥 Fogata encendida (90s)');
    persistGameQuietly();
    renderInventoryUI();
    render();
  });
}

document.getElementById('btnPlayTime').addEventListener('click', () => {
  state.timePlaying = !state.timePlaying;
  const btn = document.getElementById('btnPlayTime');
  btn.classList.toggle('playing', state.timePlaying);
  btn.textContent = state.timePlaying ? '⏸' : '▶';
});

document.getElementById('timeSlider').addEventListener('input', e => {
  const val = parseInt(e.target.value, 10);
  const dayStart = Math.floor(state.totalMinutes / 1440) * 1440;
  state.totalMinutes = dayStart + val;
  syncClockDerived();
  render();
});

document.getElementById('btnMeasure').addEventListener('click', () => {
  state.measuring = !state.measuring;
  document.getElementById('btnMeasure').classList.toggle('active', state.measuring);
  document.getElementById('measureBanner').classList.toggle('visible', state.measuring);
  canvas.classList.toggle('measuring', state.measuring);
  if (state.measuring && !state.measureP1) {
    document.getElementById('measureText').textContent = 'Toca origen en el mapa...';
  }
});

document.getElementById('btnClearMeasure').addEventListener('click', () => {
  state.measureP1 = null;
  state.measureP2 = null;
  document.getElementById('measureText').textContent = 'Toca origen en el mapa...';
  render();
});

document.getElementById('btnBookmarks').addEventListener('click', () => {
  document.getElementById('quickBar').classList.toggle('open');
});

document.querySelectorAll('.chip').forEach(chip => {
  chip.addEventListener('click', () => {
    state.centerLat = parseFloat(chip.dataset.lat);
    state.centerLon = parseFloat(chip.dataset.lon);
    state.zoom = parseFloat(chip.dataset.zoom);
    state.selected = { lat: state.centerLat, lon: state.centerLon };
    document.getElementById('quickBar').classList.remove('open');
    clampCamera();
    render();
  });
});

document.querySelectorAll('.layer-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.layer-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.mode = btn.dataset.mode;
    render();
  });
});

document.getElementById('chkGrid').addEventListener('change', e => { state.showGrid = e.target.checked; render(); });
document.getElementById('chkRivers').addEventListener('change', e => { state.showRivers = e.target.checked; render(); });
document.getElementById('chkMarkers').addEventListener('change', e => { state.showMarkers = e.target.checked; render(); });
document.getElementById('chkDayNight').addEventListener('change', e => { state.showDayNight = e.target.checked; render(); });
document.getElementById('chkWeather').addEventListener('change', e => { state.showWeather = e.target.checked; render(); });
document.getElementById('chkWind').addEventListener('change', e => { state.showWind = e.target.checked; render(); });
document.getElementById('chkFauna').addEventListener('change', e => { state.showFauna = e.target.checked; render(); });
document.getElementById('chkRealStamina')?.addEventListener('change', e => {
  state.realisticStamina = !!e.target.checked;
  updateHudBars();
  showToast(state.realisticStamina ? '⚡ Energía realista activada' : '♾️ Exploración libre activada');
});
document.getElementById('chkFactions').addEventListener('change', e => { state.showFactions = e.target.checked; render(); });

const modal = document.getElementById('infoModal');
document.getElementById('btnInfo').addEventListener('click', () => modal.classList.add('open'));
document.getElementById('btnCloseModal').addEventListener('click', () => modal.classList.remove('open'));
modal.addEventListener('click', e => {
  if (e.target === modal) modal.classList.remove('open');
});

let animId = null;
let lastTick = 0;
let lastWalkStep = 0;
// Ventana de animación continua en la vista local: mientras haya caravanas, fauna o aldeanos moviéndose,
// se redibuja entre ticks (~30 fps) aunque el jugador esté quieto.
let localMotionUntil = 0;
let lastSmoothRender = 0;
let lastAutoSave = 0;
let lastManaRegen = 0;

let autoWalkQueue = [];
let autoWalkGoalKey = '';

function isAutoStepAllowed(fromTx, fromTy, toTx, toTy, townLayout, pierInfo) {
  const nextPier = pierInfo ? pierInfo.tiles.get(`${toTx},${toTy}`) : null;
  if (nextPier) return !!nextPier.isPier && !nextPier.isShip;

  const nextTown = townLayout ? townLayout.tiles.get(`${toTx},${toTy}`) : null;
  if (nextTown) return !!nextTown.walkable;

  const fromCoord = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, fromTx * TILE_METERS, -fromTy * TILE_METERS);
  const toCoord = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, toTx * TILE_METERS, -toTy * TILE_METERS);
  const currTile = sampleLocalTile(fromCoord.lat, fromCoord.lon);
  const nextTile = sampleLocalTile(toCoord.lat, toCoord.lon);
  const currTown = townLayout ? townLayout.tiles.get(`${fromTx},${fromTy}`) : null;
  const effectiveCurr = (currTown && currTown.walkable) ? { ...currTile, walkable: true } : currTile;
  return evaluateStep(effectiveCurr, nextTile, state.inventory, state.realisticStamina).allowed;
}

function findAutoPath(goalTx, goalTy, maxNodes = 480) {
  const sx = state.player.x;
  const sy = state.player.y;
  if (sx === goalTx && sy === goalTy) return [];

  const townLayout = getActiveLayout();
  const pierInfo = getAnchoredPierTiles(state.anchoredShip, state.localOrigin);

  const startKey = `${sx},${sy}`;
  const startH = Math.abs(goalTx - sx) + Math.abs(goalTy - sy);
  const open = [{ x: sx, y: sy, g: 0, h: startH, f: startH, key: startKey }];
  const cameFrom = new Map();
  const gScore = new Map([[startKey, 0]]);
  const closed = new Set();

  let bestNode = null;
  let bestH = startH;
  let expanded = 0;

  while (open.length > 0 && expanded < maxNodes) {
    let bestIdx = 0;
    for (let i = 1; i < open.length; i++) {
      if (open[i].f < open[bestIdx].f) bestIdx = i;
    }
    const cur = open.splice(bestIdx, 1)[0];
    if (closed.has(cur.key)) continue;
    closed.add(cur.key);
    expanded++;

    if (cur.x === goalTx && cur.y === goalTy) {
      bestNode = cur;
      break;
    }
    if (cur.g > 0 && cur.h < bestH) {
      bestH = cur.h;
      bestNode = cur;
    }

    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      const nKey = `${nx},${ny}`;
      if (closed.has(nKey)) continue;
      if (!isAutoStepAllowed(cur.x, cur.y, nx, ny, townLayout, pierInfo)) continue;

      const ng = cur.g + 1;
      const prevG = gScore.get(nKey);
      if (prevG === undefined || ng < prevG) {
        gScore.set(nKey, ng);
        cameFrom.set(nKey, cur);
        const nh = Math.abs(goalTx - nx) + Math.abs(goalTy - ny);
        open.push({ x: nx, y: ny, g: ng, h: nh, f: ng + nh, key: nKey });
      }
    }
  }

  if (!bestNode) return [];
  const path = [];
  let trace = bestNode;
  while (trace && trace.key !== startKey) {
    path.push({ tx: trace.x, ty: trace.y });
    trace = cameFrom.get(trace.key);
  }
  path.reverse();
  return path.slice(0, 18);
}

function stepAlongAutoGoal(goalTx, goalTy, goalKey) {
  if (autoWalkGoalKey !== goalKey || autoWalkQueue.length === 0) {
    autoWalkGoalKey = goalKey;
    autoWalkQueue = findAutoPath(goalTx, goalTy, 480);
  }
  if (autoWalkQueue.length === 0) return false;
  const next = autoWalkQueue.shift();
  const dx = next.tx - state.player.x;
  const dy = next.ty - state.player.y;
  if (Math.abs(dx) + Math.abs(dy) !== 1) {
    autoWalkQueue = [];
    return false;
  }
  const dir = dx > 0 ? 'E' : dx < 0 ? 'W' : dy > 0 ? 'S' : 'N';
  const ok = movePlayer(dx, dy, dir);
  if (!ok) {
    autoWalkQueue = [];
  }
  return ok;
}

/** Respawn en el templo tras caer en combate o por veneno (cura el veneno al despertar). */
function handlePlayerDeath(reason = 'combate') {
  // Nota: el respawn cambia de sector; el cadáver del jugador queda para una pasada futura
  const rp = state.player.respawnPoint;
  if (rp) {
  sendMountBackToStable();
    state.localOrigin = { lat: rp.lat, lon: rp.lon };
    state.player.coord = { lat: rp.lat, lon: rp.lon };
    state.player.subFloor = rp.subFloor || 0;
  } else {
    state.player.subFloor = 0;
    state.player.coord = { ...state.localOrigin };
  }
  state.player.x = 0;
  state.player.y = 0;
  state.player.walkTarget = null;
  state.player.targetAnimalId = null;
  state.player.hp = state.player.maxHp;
  state.player.stamina = state.player.maxStamina;
  state.player.poison = null;
  state.player.weaponPoison = null;
  // Al reaparecer en el templo se limpia la fauna de los chunks: los bichos que te
  // perseguían (o que estaban sembrados con las coordenadas viejas del origen) no
  // quedan junto al templo ni con aggro; se vuelven a generar lejos del casco urbano.
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  const destName = rp ? `el Templo de ${rp.townName}` : 'el punto inicial';
  spawnFloatingText('⛪ Despertaste en Templo', '#fde047');
  showToast(reason === 'veneno' ? `El veneno te tumbó — despertaste en ${destName}` : `Caíste en combate — despertaste en ${destName}`);
  addLog(reason === 'veneno'
    ? `☠️ El veneno te tumbó y despertaste recuperado en ${destName}.`
    : `Caíste en combate y despertaste recuperado en ${destName}.`, 'warn');
  renderInventoryUI();
}
/** Entrega XP, oro, botín y reputación por una criatura muerta (golpe directo o veneno). */
function awardFaunaKill(res, animalId = null) {
  if (!res || !res.killed) return;
  const parts = [`+${res.xp} XP`];
  if (res.goldDrop > 0) {
    state.inventory.gold += res.goldDrop;
    parts.push(`+${res.goldDrop} 💰`);
  }
  for (const item of res.lootItems) {
    addItem(state.inventory.bag, item.id, item.qty);
    const def = ITEMS[item.id];
    if (def) parts.push(`+${item.qty} ${def.icon} ${def.name}`);
  }
  if (!animalId || state.player.targetAnimalId === animalId) state.player.targetAnimalId = null;
  if (res.species === 'orc_warrior' || res.species === 'orc_shaman' || res.species === 'orc_warchief') {
    ensurePlayerSkills(state.player);
    state.player.orcsSlain = (state.player.orcsSlain || 0) + 1;
    if (res.species === 'orc_warchief') {
      ensureQuestState(state.player).stats.warchiefSlain += 1;
    }
    adjustFactionRep('humans', 3);
    adjustFactionRep('elves', 3);
    adjustFactionRep('dwarves', 3);
    adjustFactionRep('orcs', -5);
    parts.push('+3 Rep Aliada');
  } else if (res.species === 'wolf') {
    ensureQuestState(state.player).stats.wolvesSlain += 1;
  }
  renderQuestsDrawer();
  const lvlRes = grantXp(state.player, res.xp);
  const msg = `Derrotaste a ${res.name}: ${parts.join(', ')}`;
  addLog(msg, 'look');
  showToast(msg);
  if (lvlRes.leveledUp) {
    spawnFloatingText(`⭐ ¡Nivel ${lvlRes.level}!`, '#fde047');
    addLog(`¡Subiste al Nivel ${lvlRes.level}! (+15 HP máx. y más daño)`, 'look');
  }
  persistGameQuietly();
  renderInventoryUI();
}
function tick(now) {
  animId = requestAnimationFrame(tick);
  if (now - lastTick < 75) {
    if (state.viewMode === 'local') {
      // Un redibujo extra tras el paso garantiza que la pose neutra quede dibujada.
      const pMoving = typeof state.player.moveAnimStart === 'number' && (now - state.player.moveAnimStart) < (state.player.moveAnimMs || 150) + 90;
      const poisonActive = Boolean(state.player.poison && now < state.player.poison.expiresAt);
      const hasEffects = state.projectiles.length > 0 || state.floatingTexts.length > 0 || (state.groundFx && state.groundFx.length > 0) || poisonActive;
      if (pMoving || hasEffects || isCharacterLayerTransitionActive(state.player)) {
        render();
      } else if (now < localMotionUntil && now - lastSmoothRender >= 30) {
        // Redibujo fluido entre ticks: lo que se mueve solo (caravanas, fauna, aldeanos) avanza de a píxeles.
        lastSmoothRender = now;
        render();
      }
    }
    return;
  }
  lastTick = now;

  if (state.timePlaying) {
    const prevDay = state.dayCount;
    state.totalMinutes += state.viewMode === 'local' ? 0.18 : 1.5;
    syncClockDerived();
    if (state.dayCount > prevDay) {
      const added = stepFactions(state.dayCount - prevDay);
      renderFactionsDrawer();
      if (added > 0) {
        addLog(`Día ${state.dayCount}: surgió un nuevo asentamiento en el mundo.`, 'info');
      }
    }
  }

  if (state.campfire && now >= state.campfire.expiresAt) {
    state.campfire = null;
  }

  if (state.viewMode === 'local' && now - lastManaRegen >= 4500) {
    lastManaRegen = now;
    if ((state.player.hunger ?? 100) > 15 && state.player.mana < state.player.maxMana) {
      state.player.mana = Math.min(state.player.maxMana, state.player.mana + 1);
    }
  }

  if (now - lastAutoSave >= 10000) {
    lastAutoSave = now;
    persistGameQuietly();
  }

  let faunaMoved = false;
  let convoyMoved = false;
  if (state.viewMode === 'local') {
    if (Array.isArray(state.localConvoys) && state.localConvoys.length > 0) {
      for (const lc of state.localConvoys) {
        stepLocalConvoy(lc, 0.075, state.localOrigin, isConvoyTileBlocked);
        const cfx = typeof lc.fx === 'number' ? lc.fx : lc.tx;
        const cfy = typeof lc.fy === 'number' ? lc.fy : lc.ty;
        // Solo pide redibujo fluido si la caravana está a la vista.
        if (Math.abs(cfx - state.player.x) <= 11 && Math.abs(cfy - state.player.y) <= 16) {
          localMotionUntil = Math.max(localMotionUntil, now + 200);
        }
      }
      convoyMoved = true;
    }
    if (state.showFauna) {
      const tLayout = getActiveLayout();
      const inSafeTown = Boolean(tLayout && tLayout.isSafeZone && tLayout.tiles.get(`${state.player.x},${state.player.y}`));
      const solarFauna = getSolarState(state.player.coord.lat, state.player.coord.lon, state.worldMinutes);
      if (state.player.autoAttack && state.player.targetAnimalId) {
        performAttackAction(true);
      }
      const fRes = updateFauna(state, now, inSafeTown, tLayout, solarFauna.isNight);
      faunaMoved = fRes.anyMoved;
      if (fRes.anyMoved) localMotionUntil = Math.max(localMotionUntil, now + (fRes.animMs || 260) + 80);
      if (fRes.events && fRes.events.length) {
        for (const ev of fRes.events) {
          if (ev.type === 'poisonTick') {
            addLog(`🧪 El veneno hace efecto en ${ev.res.name} (-${ev.dmg} ❤️).`, 'info');
          } else if (ev.type === 'poisonKill') {
            addLog(`🧪 El veneno terminó con ${ev.res.name}.`, 'look');
            awardFaunaKill(ev.res, ev.animalId);
          } else if (ev.type === 'breath' && ev.hit && isTestImmune()) {
            // El golpe de área se registra en el bloque aoeHits de abajo (con o sin modo inmune).
          } else if (ev.type === 'breath' && ev.hit) {
            // Igual que arriba: el aviso ya lo da el bloque de hechizos de área.
          } else if (ev.log) addLog(ev.log, 'warn');
        }
      }
      // Hechizos de área de los dragones (llamarada, bola de fuego, aliento del anciano):
      // pegan en las casillas marcadas en el piso, una vez que el aviso termina.
      if (fRes.aoeHits && fRes.aoeHits.length) {
        const totalDefAoe = getPlayerDefense(state.inventory)
          + getShieldDefenseBonus(state.player, state.inventory)
          + getStanceDefenseBonus(state.player, state.inventory)
          - getPoisonDefensePenalty(state.player, now);
        for (const hit of fRes.aoeHits) {
          if (isTestImmune()) {
            spawnFloatingText(`🛡️ Inmune: ${hit.spell}`, '#a5b4fc', { combat: true });
            addLog(`🛡️ ${hit.name} lanzó ${hit.spell} sobre tu casilla, pero el modo inmune te protegió.`, 'info');
            faunaMoved = true;
            continue;
          }
          const netAoe = getIncomingDamage(hit.dmg, totalDefAoe);
          state.player.hp = Math.max(0, state.player.hp - netAoe);
          state.player.hurtFlashUntil = performance.now() + 260;
          spawnFloatingText(`-${netAoe} 🔥`, '#fb923c', { combat: true });
          addLog(`🔥 ${hit.name} te alcanzó con su ${hit.spell} (-${netAoe} ❤️).`, 'warn');
          faunaMoved = true;
          if (state.player.hp <= 0) {
            handlePlayerDeath('aliento');
            break;
          }
        }
      }
      if (fRes.playerHitDamage > 0 && isTestImmune()) {
        // Modo de prueba: el golpe se ve en el registro, pero no resta vida ni envenena.
        spawnFloatingText('🛡️ Inmune', '#a5b4fc', { combat: true });
        addLog(`🛡️ ${fRes.attackerName} te atacó, pero el modo inmune te protegió.`, 'info');
        faunaMoved = true;
      } else if (fRes.playerHitDamage > 0) {
        const totalDef = getPlayerDefense(state.inventory)
          + getShieldDefenseBonus(state.player, state.inventory)
          + getStanceDefenseBonus(state.player, state.inventory)
          - getPoisonDefensePenalty(state.player, now);
        const netDmg = getIncomingDamage(fRes.playerHitDamage, totalDef);
        if (state.inventory.equippedShield || state.inventory.equippedArmor === 'escudo_madera') {
          const shRes = grantSkillXp(state.player, 'shield', 5);
          if (shRes.leveledUp) addLog(`¡Tu disciplina de Escudo subió a Nivel ${shRes.level}!`, 'look');
        }
        state.player.hp = Math.max(0, state.player.hp - netDmg);
        state.player.hurtFlashUntil = performance.now() + 220;
        spawnFloatingText(`-${netDmg} ❤️`, '#ef4444', { combat: true });
        addLog(`${fRes.attackerName} te atacó (-${netDmg} ❤️).`, 'warn');
        faunaMoved = true;
        // Veneno del atacante (serpiente / araña / escorpión): una tirada por mordisco, sin acumularse.
        if (fRes.attackerPoison && state.player.hp > 0) {
          const pDef = POISONS[fRes.attackerPoison];
          if (pDef && Math.random() < pDef.chance) {
            const pRes = applyPoison(state.player, pDef.id, now, fRes.attackerName);
            if (pRes.applied && pRes.renewed) {
              spawnFloatingText(`${pDef.icon} ${pDef.name} renovado`, pDef.color);
              addLog(`🧪 ${fRes.attackerName} renovó tu ${pDef.name.toLowerCase()} (${Math.round(pDef.durationMs / 1000)} s más).`, 'warn');
            } else if (pRes.applied) {
              spawnFloatingText(`${pDef.icon} ¡Envenenado!`, pDef.color);
              const extra = `${pDef.defDown ? ` y -${pDef.defDown} 🛡️` : ''}${pDef.stepSlow ? ` y -${Math.round(pDef.stepSlow * 100)}% de paso` : ''}`;
              addLog(`🧪 ¡${fRes.attackerName} te envenenó! ${pDef.name}: ${describePoison(pDef)}${extra}.`, 'warn');
              if (pRes.upgraded) addLog(`☠️ El ${pDef.name.toLowerCase()} es más fuerte y reemplazó al veneno anterior.`, 'warn');
            } else if (pRes.ignored) {
              addLog(`🧪 El ${pDef.name.toLowerCase()} de ${fRes.attackerName} no te afecta: ya tenés un veneno más fuerte.`, 'info');
            }
            faunaMoved = true;
          }
        }
        if (state.player.hp <= 0) {
          handlePlayerDeath('combate');
        }
      }
    }
    // Veneno del jugador: ticks de daño, vencimiento y pausa junto a una fogata (no lo cura).
    const onCampfire = Boolean(state.campfire && now < state.campfire.expiresAt && state.player.x === state.campfire.tx && state.player.y === state.campfire.ty);
    const pEvent = tickPoison(state.player, now, { paused: onCampfire });
    if (pEvent) {
      if (pEvent.type === 'tick') {
        if (isTestImmune()) {
          // Modo de prueba: el veneno avanza su reloj, pero no resta vida.
          spawnFloatingText(`🛡️ Inmune: ${pEvent.name}`, '#a5b4fc');
          addLog(`🛡️ ${pEvent.name}: el modo inmune no te deja perder vida (quedan ${Math.max(1, Math.ceil(pEvent.remainingMs / 1000))} s).`, 'info');
          faunaMoved = true;
        } else {
          state.player.hp = Math.max(0, state.player.hp - pEvent.dmg);
          spawnFloatingText(`-${pEvent.dmg} 🧪`, '#4ade80', { combat: true });
          addLog(`🧪 ${pEvent.name}: -${pEvent.dmg} ❤️ (quedan ${Math.max(1, Math.ceil(pEvent.remainingMs / 1000))} s).`, 'warn');
          faunaMoved = true;
          if (state.player.hp <= 0) {
            handlePlayerDeath('veneno');
          }
        }
      } else if (pEvent.type === 'expired') {
        spawnFloatingText(`💧 ${pEvent.name} se disipó`, '#86efac');
        addLog(`💧 Se te pasó el ${pEvent.name.toLowerCase()}.`, 'info');
        faunaMoved = true;
      } else if (pEvent.type === 'paused') {
        addLog(`🔥 Junto a la fogata el ${pEvent.name.toLowerCase()} no te hace daño (la fogata lo calma, no lo cura: le quedan ${Math.max(1, Math.ceil(pEvent.remainingMs / 1000))} s).`, 'info');
        faunaMoved = true;
      }
    }
    if (state.showFactions) {
      if (updateVillagers(state, now)) {
        faunaMoved = true;
        localMotionUntil = Math.max(localMotionUntil, now + 320);
      }
      const tLayoutVill = getActiveLayout();
      const solarTown = getSolarState(state.player.coord.lat, state.player.coord.lon, state.worldMinutes);
      if (tLayoutVill) {
        if (updateTownVillagers(tLayoutVill, state.player, now, solarTown.isNight)) {
          faunaMoved = true;
          localMotionUntil = Math.max(localMotionUntil, now + 320);
        }
        if (updateTownNpcs(tLayoutVill, now, state.player)) {
          faunaMoved = true;
          localMotionUntil = Math.max(localMotionUntil, now + 220);
        }
      }
    }
  }

  let walkedThisTick = false;
  // Peso de la armadura pesada (Herrería): cada punto resta 1% a la cadencia de paso (tope 15%).
  // El veneno de araña suma un 12% de lentitud mientras está activo.
  const walkSlowMult = (1 + getArmorWeightSlow(state.inventory) + getPoisonStepSlow(state.player, now)) * getMountSpeedMult(state);
  if (state.viewMode === 'local' && joyState.active && joyState.dir && now >= joyState.nextStepAt) {
    // El primer paso de cada empuje se da al tocar; acá siguen las repeticiones tras la demora inicial.
    lastWalkStep = now;
    joyState.nextStepAt = now + Math.round(JOY_REPEAT_MS * walkSlowMult);
    walkedThisTick = stepWithJoystick();
  } else if (state.viewMode === 'local' && state.player.walkTarget && now - lastWalkStep > 160 * walkSlowMult) {
    lastWalkStep = now;
    const wt = state.player.walkTarget;
    if (wt.tx === state.player.x && wt.ty === state.player.y) {
      state.player.walkTarget = null;
      autoWalkQueue = [];
    } else {
      walkedThisTick = stepAlongAutoGoal(wt.tx, wt.ty, `walk:${wt.tx},${wt.ty}`);
      if (!walkedThisTick) {
        state.player.walkTarget = null;
        autoWalkQueue = [];
      }
    }
  } else if (state.viewMode === 'local' && state.compassTarget && now - lastWalkStep > 175 * walkSlowMult) {
    lastWalkStep = now;
    const distKm = haversineKm(state.player.coord, state.compassTarget);
    if (distKm <= 0.018) {
      state.compassTarget = null;
      autoWalkQueue = [];
      spawnFloatingText('🧭 ¡Llegaste a destino!', '#4ade80');
      showToast('Llegaste al punto marcado en el mapa.');
      render();
    } else {
      const dLatM = (state.compassTarget.lat - state.localOrigin.lat) * 111320;
      const dLonM = (state.compassTarget.lon - state.localOrigin.lon) * 111320 * Math.cos((state.localOrigin.lat * Math.PI) / 180);
      const goalTx = Math.round(dLonM / TILE_METERS);
      const goalTy = Math.round(-dLatM / TILE_METERS);
      walkedThisTick = stepAlongAutoGoal(goalTx, goalTy, `compass:${state.compassTarget.lat.toFixed(4)},${state.compassTarget.lon.toFixed(4)}`);
      if (!walkedThisTick) {
        state.compassTarget = null;
        autoWalkQueue = [];
        showToast('Sin salida directa por este lado — rumbo automático detenido.');
        render();
      }
    }
  }

  if (walkedThisTick) return;

  let localPrecipActive = false;
  if (state.viewMode === 'local' && state.showWeather) {
    const centerTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
    const w = getWeather(state.player.coord.lat, state.player.coord.lon, centerTile, state.worldMinutes, centerTile.elev);
    localPrecipActive = w.precipType !== 'none';
  }

  const needsAnim =
    state.timePlaying ||
    (state.viewMode === 'atlas' && state.showWind) ||
    (state.viewMode === 'local' && (faunaMoved || convoyMoved || state.floatingTexts.length > 0 || state.projectiles.length > 0 || (state.groundFx && state.groundFx.length > 0) || localPrecipActive));

  if (needsAnim && !isDragging && !state.isInteracting) {
    render();
  }
}

function resize() {
  canvas.width = viewport.clientWidth;
  canvas.height = viewport.clientHeight;
  render();
}

window.addEventListener('resize', resize);

function renderQuestsDrawer() {
  const bodyEl = document.getElementById('questsBody');
  if (!bodyEl) return;
  ensurePlayerSkills(state.player);
  ensureQuestState(state.player);
  const story = getCurrentStoryChapter(state.player);
  const sides = getSideContractsStatus(state.player, state.inventory);

  let storyHtml = '';
  if (story.finished) {
    storyHtml = `<div class="quest-card done">
      <div class="quest-head"><span>🏆 Campaña Completada</span><span style="color:#4ade80;">4/4</span></div>
      <div class="quest-desc">${story.progressText}</div>
    </div>`;
  } else {
    const ch = story.chapter;
    const targetTown = ch.targetTownType
      ? factionState.settlements.find(s => s.townType === ch.targetTownType)
      : null;
    storyHtml = `<div class="quest-card story">
      <div class="quest-head"><span>📖 Cap. ${ch.chapter}: ${ch.title}</span><span style="color:#facc15;">+${ch.rewardGold} 💰</span></div>
      <div class="quest-desc">${ch.desc}</div>
      <div class="quest-prog">${story.progressText}</div>
      <div class="quest-actions">
        ${story.canClaim ? '<button class="btn btn-primary" id="btnClaimStory" style="padding:3px 9px;min-height:26px;">🎁 Reclamar recompensa</button>' : ''}
        ${targetTown ? `<button class="btn" id="btnRouteStory" data-lat="${targetTown.lat}" data-lon="${targetTown.lon}" data-name="${targetTown.name}" style="padding:3px 9px;min-height:26px;">🧭 Rumbo a ${targetTown.name}</button>` : ''}
      </div>
    </div>`;
  }

  const sideHtml = sides
    .map(c => `<div class="quest-card ${c.completed ? 'done' : ''}">
      <div class="quest-head"><span>⚔️ ${c.title}</span><span style="color:${c.completed ? '#4ade80' : '#facc15'};">${c.completed ? '✓ Hecho' : `+${c.rewardGold} 💰`}</span></div>
      <div class="quest-desc">${c.desc}</div>
      <div class="quest-prog">${c.progressText}</div>
      ${c.canClaim ? `<div class="quest-actions"><button class="btn btn-primary btn-claim-side" data-qid="${c.id}" style="padding:3px 9px;min-height:26px;">🎁 Cobrar</button></div>` : ''}
    </div>`)
    .join('');

  bodyEl.innerHTML = `<div class="diplo-subtitle">Historia Principal</div>${storyHtml}<div class="diplo-subtitle" style="margin-top:4px;">Contratos Regionales</div>${sideHtml}`;

  const btnStory = document.getElementById('btnClaimStory');
  if (btnStory) {
    btnStory.addEventListener('click', () => {
      const r = claimStoryReward(state.player, state.inventory, grantXp, adjustFactionRep);
      addLog(r.msg, r.ok ? 'look' : 'warn');
      showToast(r.msg);
      renderInventoryUI();
      renderFactionsDrawer();
      renderQuestsDrawer();
      persistGameQuietly();
    });
  }

  const btnRoute = document.getElementById('btnRouteStory');
  if (btnRoute) {
    btnRoute.addEventListener('click', () => {
      const lat = parseFloat(btnRoute.dataset.lat);
      const lon = parseFloat(btnRoute.dataset.lon);
      const name = btnRoute.dataset.name;
      state.selected = { lat, lon };
      state.centerLat = lat;
      state.centerLon = lon;
      state.compassTarget = { lat, lon, label: name };
      closeAllDrawers();
      showToast(`🧭 Rumbo marcado hacia ${name}`);
      render();
    });
  }

  bodyEl.querySelectorAll('.btn-claim-side').forEach(btn => {
    btn.addEventListener('click', () => {
      const r = claimSideReward(btn.dataset.qid, state.player, state.inventory, grantXp, adjustFactionRep);
      addLog(r.msg, r.ok ? 'look' : 'warn');
      showToast(r.msg);
      renderInventoryUI();
      renderFactionsDrawer();
      renderQuestsDrawer();
      persistGameQuietly();
    });
  });
}

function renderFactionsDrawer() {
  const titleEl = document.getElementById('factionsTitle');
  const sumEl = document.getElementById('factionSummary');
  const diploEl = document.getElementById('diplomacyPanel');
  const listEl = document.getElementById('settlementList');
  if (!titleEl || !sumEl || !listEl) return;

  titleEl.textContent = `Facciones (Día ${factionState.simDays})`;
  sumEl.innerHTML = Object.values(FACTION_DEFS)
    .map(def => {
      const sets = factionState.settlements.filter(s => s.factionId === def.id);
      const pop = sets.reduce((acc, s) => acc + s.pop, 0);
      return `<div class="faction-pill" style="border-left:3px solid ${def.color};">
        <span>${def.icon} ${def.race}</span>
        <span style="color:${def.color};font-weight:700;">${sets.length} · ${pop}h</span>
      </div>`;
    })
    .join('');

  if (diploEl) {
    ensurePlayerSkills(state.player);
    const pairs = [
      ['humans', 'elves', '🧑–🧝'],
      ['humans', 'dwarves', '🧑–🧔'],
      ['elves', 'dwarves', '🧝–🧔'],
      ['humans', 'orcs', '⚔️ Krag-Mor']
    ];
    const relColor = st => (st === 'Alianza' ? '#4ade80' : st === 'Tregua' ? '#facc15' : '#f87171');
    const relHtml = pairs
      .map(([a, b, lbl]) => {
        const st = getDiplomacyStatus(a, b);
        return `<div class="diplo-chip"><span>${lbl}</span><strong style="color:${relColor(st)};">${st}</strong></div>`;
      })
      .join('');
    const repHtml = Object.values(FACTION_DEFS)
      .map(def => {
        const val = state.player.reputation?.[def.id] || 0;
        const rk = getReputationRank(val);
        return `<div class="diplo-chip"><span>${def.icon} ${def.race}</span><strong style="color:${rk.color};">${rk.label} (${val})</strong></div>`;
      })
      .join('');
    const evs = (factionState.events || []).slice(0, 4);
    const evHtml = evs.length
      ? evs.map(e => `<div>• <strong>D${e.day}:</strong> ${e.text}</div>`).join('')
      : '<div style="color:#64748b;">Sin eventos recientes. Simulá +30 días para ver cambios diplomáticos.</div>';
    diploEl.innerHTML = `
      <div class="diplo-subtitle">Diplomacia entre Facciones</div>
      <div class="diplo-grid">${relHtml}</div>
      <div class="diplo-subtitle">Tu Reputación</div>
      <div class="diplo-grid">${repHtml}</div>
      <div class="diplo-subtitle">Crónica Diplomática</div>
      <div class="diplo-events">${evHtml}</div>
    `;
  }

  listEl.innerHTML = factionState.settlements
    .map(s => {
      const def = FACTION_DEFS[s.factionId];
      ensureSettlementEconomy(s, factionState.simDays);
      const badge = getProsperityBadge(s);
      const lvlLabel = s.isTown ? getUrbanTier(s).label : s.level;
      return `<button class="settlement-item" data-sid="${s.id}">
        <span>${def.icon} <strong>${s.name}</strong> <small style="color:#94a3b8;">(${lvlLabel} · <span style="color:${badge.color};">${badge.icon} ${badge.label}</span>)</small><br><small style="color:#64748b;">🪵${s.wood} 🪨${s.stone} 🍞${s.food} 🌿${s.herbs}</small></span>
        <span style="color:${def.color};font-weight:700;">${s.pop} hab.</span>
      </button>`;
    })
    .join('');

  listEl.querySelectorAll('.settlement-item').forEach(btn => {
    btn.addEventListener('click', () => {
      const s = factionState.settlements.find(x => x.id === btn.dataset.sid);
      if (!s) return;
      state.centerLat = s.lat;
      state.centerLon = s.lon;
      state.selected = { lat: s.lat, lon: s.lon };
      state.zoom = Math.max(state.zoom, 6.5);
      clampCamera();
      closeAllDrawers();
      showToast(`Centrado en ${s.name} — tocá Bajar al Sector`);
      render();
    });
  });
}

document.getElementById('btnStepFactions').addEventListener('click', () => {
  state.totalMinutes += 30 * 1440;
  syncClockDerived();
  const added = stepFactions(30);
  resetTowns();
  resetFauna();
  renderFactionsDrawer();
  persistGameQuietly();
  showToast(added > 0 ? `+30 días (Día ${state.dayCount}): ¡${added} nuevo(s) asentamiento(s)!` : `+30 días simulados (Día ${state.dayCount})`);
  render();
});

document.getElementById('btnSeedSettlement').addEventListener('click', () => {
  const res = seedSettlementAt(state.selected.lat, state.selected.lon);
  renderFactionsDrawer();
  showToast(res.msg);
  render();
});

function bindDefaultPuertoRespawn() {
  const puertoInit = factionState.settlements.find(st => st.isTown);
  if (puertoInit) {
    const tCoord = getTempleSpawnCoord(puertoInit);
    state.player.respawnPoint = {
      townId: puertoInit.id,
      townName: puertoInit.name,
      lat: tCoord ? tCoord.lat : puertoInit.lat,
      lon: tCoord ? tCoord.lon : puertoInit.lon
    };
  }
}

function applySavedData(data) {
  state.totalMinutes = typeof data.time?.totalMinutes === 'number' ? data.time.totalMinutes : 840;
  syncClockDerived();
  if (data.localOrigin && typeof data.localOrigin.lat === 'number') {
    state.localOrigin = { lat: data.localOrigin.lat, lon: data.localOrigin.lon };
  }
  state.anchoredShip = data.anchoredShip ? { ...data.anchoredShip } : null;
  state.mounts = data.mounts && typeof data.mounts === 'object' ? JSON.parse(JSON.stringify(data.mounts)) : createMountState();
  ensureMountState(state);
  state.mounts.riding = false;
  const basePlayer = createPlayer(
    data.player?.coord?.lat ?? state.localOrigin.lat,
    data.player?.coord?.lon ?? state.localOrigin.lon
  );
  state.player = {
    ...basePlayer,
    ...data.player,
    coord: {
      lat: data.player?.coord?.lat ?? basePlayer.coord.lat,
      lon: data.player?.coord?.lon ?? basePlayer.coord.lon
    },
    walkTarget: null,
    lookTile: null,
    targetAnimalId: null
  };
  if (!Object.keys(CHARACTER_APPEARANCES).includes(state.player.appearance)) {
    state.player.appearance = 'base';
  }
  ensurePlayerSkills(state.player);
  const baseInv = createInventoryState();
  state.inventory = {
    ...baseInv,
    ...data.inventory,
    bag: { ...(data.inventory?.bag || {}) },
    depot: { ...(data.inventory?.depot || {}) }
  };
  const baseWs = createWorldState();
  state.worldState = {
    ...baseWs,
    nodes: { ...(data.worldState?.nodes || {}) },
    lootedChests: { ...(data.worldState?.lootedChests || {}) },
    deadFauna: { ...(data.worldState?.deadFauna || {}) }
  };
  if (data.factions && Array.isArray(data.factions.settlements) && data.factions.settlements.length > 0) {
    factionState.simDays = data.factions.simDays || state.dayCount;
    factionState.settlements = data.factions.settlements.map(s => ensureSettlementEconomy({ ...s }, factionState.simDays));
    if (data.factions.diplomacy && typeof data.factions.diplomacy === 'object') {
      factionState.diplomacy = { ...factionState.diplomacy, ...data.factions.diplomacy };
    }
    if (Array.isArray(data.factions.events)) {
      factionState.events = [...data.factions.events];
    }
  }
  if (data.viewMode === 'local') {
    state.selected = { ...state.localOrigin };
    state.centerLat = state.localOrigin.lat;
    state.centerLon = state.localOrigin.lon;
    enterLocalMode(true);
  }
}

document.getElementById('btnSaveGame').addEventListener('click', () => {
  if (spritePreviewEnabled) {
    showToast('Vista de prueba: la partida no se guarda');
    return;
  }
  const res = saveGameState(state, factionState);
  modal.classList.remove('open');
  showToast(res.ok ? 'Partida guardada ✅' : 'No se pudo guardar en este navegador');
});

let resetConfirmTimer = null;
let resetArmed = false;
document.getElementById('btnResetGame').addEventListener('click', () => {
  if (spritePreviewEnabled) {
    showToast('Vista de prueba: la partida no se modifica');
    return;
  }
  const btn = document.getElementById('btnResetGame');
  if (!resetArmed) {
    resetArmed = true;
    btn.textContent = '⚠️ ¿Confirmar borrado?';
    clearTimeout(resetConfirmTimer);
    resetConfirmTimer = setTimeout(() => {
      resetArmed = false;
      btn.textContent = '🗑️ Nueva Partida';
    }, 4000);
    return;
  }
  resetArmed = false;
  clearTimeout(resetConfirmTimer);
  btn.textContent = '🗑️ Nueva Partida';
  clearSavedGame();
  state.totalMinutes = 840;
  syncClockDerived();
  state.selected = { lat: -35.8, lon: -55.2 };
  state.centerLat = -35.8;
  state.centerLon = -58;
  state.zoom = 4.5;
  state.localOrigin = { lat: -35.8, lon: -55.2 };
  state.player = createPlayer(-35.8, -55.2);
  state.inventory = createInventoryState();
  state.worldState = createWorldState();
  state.anchoredShip = null;
  state.mounts = createMountState();
  state.campfire = null;
  initFactions();
  bindDefaultPuertoRespawn();
  if (state.viewMode === 'local') exitLocalMode();
  renderInventoryUI();
  renderFactionsDrawer();
  renderQuestsDrawer();
  modal.classList.remove('open');
  showToast('Nueva partida iniciada');
  render();
});

window.addEventListener('beforeunload', persistGameQuietly);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') persistGameQuietly();
});

initFactions();
bindDefaultPuertoRespawn();
const savedInit = spritePreviewEnabled ? { ok: false, reason: 'sprite-preview' } : loadGameState();
if (savedInit.ok) {
  applySavedData(savedInit.data);
  addLog(`Partida cargada (Día ${state.dayCount}).`, 'info');
} else if (savedInit.reason === 'incompatible') {
  showToast('Partida previa incompatible; se inició mundo nuevo');
}
if (spritePreviewEnabled) {
  enterLocalMode();
  state.player.x = 1;
  render();
}
renderFactionsDrawer();
renderQuestsDrawer();
buildTestPanel();
updateImmuneBadge();

resize();
if (animId) cancelAnimationFrame(animId);
animId = requestAnimationFrame(tick);



function learnAbilityFromNpc(abilityId, cost) {
  const ab = ABILITY_CATALOG[abilityId];
  if (!ab) return { ok: false, msg: 'Habilidad desconocida.' };
  if (state.inventory.gold < cost) return { ok: false, msg: `Necesitás ${cost} monedas de oro.` };
  ensurePlayerSkills(state.player);
  if (state.player.knownSpells.includes(abilityId)) {
    return { ok: false, msg: `Ya conocés ${ab.name}.` };
  }
  state.inventory.gold -= cost;
  state.player.knownSpells.push(abilityId);
  for (const wt of ab.weaponTypes) {
    const bar = state.player.weaponHotbars[wt];
    if (Array.isArray(bar) && !bar.includes(abilityId)) {
      const emptyIdx = bar.findIndex(x => !x);
      if (emptyIdx !== -1) bar[emptyIdx] = abilityId;
    }
  }
  renderInventoryUI();
  updateHotbarUI();
  return { ok: true, msg: `¡Aprendiste ${ab.icon} ${ab.name}! Asignala o usala desde la barra inferior.` };
}

function executeAbility(abilityId) {
  if (state.viewMode !== 'local') return;
  const ab = ABILITY_CATALOG[abilityId];
  if (!ab) return;
  ensurePlayerSkills(state.player);

  const now = performance.now();
  const cdUntil = abilityCooldowns[ab.id] || 0;
  if (now < cdUntil) {
    const rem = ((cdUntil - now) / 1000).toFixed(1);
    showToast(`${ab.icon} ${ab.name} en enfriamiento (${rem}s)`);
    return;
  }

  if (ab.kind === 'instant_heal') {
    quickHealFromHotbar();
    return;
  }

  if (ab.manaCost > 0 && state.player.mana < ab.manaCost) {
    showToast(`Necesitás ${ab.manaCost} de Maná ✨`);
    return;
  }
  if (ab.staminaCost > 0 && state.player.stamina < ab.staminaCost) {
    showToast(`Necesitás ${ab.staminaCost} de Energía ⚡`);
    return;
  }

  if (ab.kind === 'instant_buff_oak') {
    state.player.mana -= ab.manaCost;
    const nLvl = state.player.skills.nature?.level || 1;
    const heal = Math.min(12 + nLvl * 2, state.player.maxHp - state.player.hp);
    state.player.hp += heal;
    state.player.activeBuffs.oakSkinUntil = now + 20000;
    abilityCooldowns[ab.id] = now + ab.cooldownMs;
    const skRes = grantSkillXp(state.player, 'nature', 7);
    spawnFloatingText(`🌳 Piel de Roble${heal > 0 ? ` +${heal}❤️` : ''}`, '#4ade80');
    addLog(`Activaste Piel de Roble (+${heal} ❤️ y protección natural 20s).`, 'info');
    if (skRes.leveledUp) spawnFloatingText(`🌿 ¡Mag. Natural Nv.${skRes.level}!`, '#4ade80');
    persistGameQuietly();
    renderInventoryUI();
    render();
    return;
  }

  if (ab.kind === 'instant_fury') {
    state.player.stamina = Math.max(0, state.player.stamina - ab.staminaCost);
    state.player.activeBuffs.axeFury = true;
    abilityCooldowns[ab.id] = now + ab.cooldownMs;
    spawnFloatingText('🩸 Furia lista (+70%)', '#f87171');
    addLog('Preparaste Furia de Hacha para tu próximo golpe.', 'info');
    renderInventoryUI();
    render();
    return;
  }

  const townLayout = getActiveLayout();

  const isRangedSkill = ['instant_shot', 'instant_volley', 'instant_nature_shot', 'instant_fireball', 'instant_lightning', 'instant_spark'].includes(ab.kind);
  const maxRange = ab.kind === 'instant_dash' ? 2.6 : ab.kind === 'instant_aoe' ? 2.2 : isRangedSkill ? 5.2 : 1.85;

  const finishHit = (target, dmg, projColor = null) => {
    const res = damageAnimal(target, dmg, state.player.level);
    spawnCombatGroundFx(res);
    if (projColor) {
      state.projectiles.push({
        x0: state.player.x,
        y0: state.player.y,
        x1: target.tx,
        y1: target.ty,
        color: projColor,
        createdAt: performance.now()
      });
    }
    if (res.killed) {
      const xpGain = computeKillXp(target, state.player.level);
      grantXp(state.player, xpGain);
      if (state.player.targetAnimalId === target.id) state.player.targetAnimalId = null;
      addLog(`¡Derrotaste a ${faunaName(target)} con ${ab.name}! (+${xpGain} XP)`, 'info');
    }
    return res;
  };

  if (ab.kind === 'instant_aoe' || ab.kind === 'instant_volley') {
    const nearby = [];
    for (let i = 0; i < 3; i++) {
      const cand = findNearestTargetAnimal(state.localOrigin, state.player.x, state.player.y, maxRange, townLayout, nearby.map(a => a.id));
      if (!cand) break;
      nearby.push(cand);
    }
    if (nearby.length === 0) {
      showToast('No hay criaturas en alcance');
      return;
    }
    if (ab.kind === 'instant_volley') {
      const arrows = getItemCount(state.inventory.bag, 'flecha');
      if (arrows < 1) {
        showToast('¡Sin 🏹 Flechas! Crafteá (🌿+🪨) o comprá con Faelar/Garen');
        return;
      }
      const used = Math.min(arrows, nearby.length);
      nearby.length = used;
      removeItem(state.inventory.bag, 'flecha', used);
    }
    if (ab.kind === 'instant_shot') {
    if (getItemCount(state.inventory.bag, 'flecha') < 1) {
      showToast('¡Sin 🏹 Flechas! Crafteá (🌿+🪨) o comprá con Faelar/Garen');
      return;
    }
    removeItem(state.inventory.bag, 'flecha', 1);
  }
  if (ab.manaCost > 0) state.player.mana -= ab.manaCost;
    if (ab.staminaCost > 0) state.player.stamina = Math.max(0, state.player.stamina - ab.staminaCost);
    abilityCooldowns[ab.id] = now + ab.cooldownMs;
    const baseDmg = Math.round(getPlayerAttackDamage(state.player, state.inventory) * (ab.kind === 'instant_volley' ? 1.1 : 1.2));
    for (const t of nearby) {
      finishHit(t, baseDmg, ab.kind === 'instant_volley' ? '#fde047' : null);
    }
    const skRes = grantSkillXp(state.player, ab.skillKey, 7);
    spawnFloatingText(`${ab.icon} ${ab.name} ×${nearby.length}`, '#facc15');
    if (skRes.leveledUp) {
      const sDef = SKILL_DEFS.find(s => s.key === ab.skillKey);
      spawnFloatingText(`⭐ ${sDef ? sDef.name : ab.skillKey} Nv.${skRes.level}`, '#38bdf8');
    }
    persistGameQuietly();
    renderInventoryUI();
    render();
    return;
  }

  let target = state.player.targetAnimalId
    ? getAnimalById(state.localOrigin, state.player.x, state.player.y, state.player.targetAnimalId, townLayout)
    : null;
  if (!target || Math.hypot(target.tx - state.player.x, target.ty - state.player.y) > maxRange) {
    target = findNearestTargetAnimal(state.localOrigin, state.player.x, state.player.y, maxRange, townLayout);
    if (target) state.player.targetAnimalId = target.id;
  }
  if (!target) {
    showToast('Acercate o tocá una criatura en rango');
    return;
  }
  if (isRangedSkill && !hasLineOfSight(state.player.x, state.player.y, target.tx, target.ty, townLayout)) {
    showToast('Sin línea de visión hacia el objetivo');
    return;
  }

  if (ab.manaCost > 0) state.player.mana -= ab.manaCost;
  if (ab.staminaCost > 0) state.player.stamina = Math.max(0, state.player.stamina - ab.staminaCost);
  abilityCooldowns[ab.id] = now + ab.cooldownMs;

  let dmg = getPlayerAttackDamage(state.player, state.inventory);
  let projColor = null;
  if (ab.kind === 'instant_melee') dmg = Math.round(dmg * 1.4);
  else if (ab.kind === 'instant_dash') dmg = Math.round(dmg * 1.25);
  else if (ab.kind === 'instant_crush') dmg = Math.round(dmg * 1.55);
  else if (ab.kind === 'instant_shot') { dmg = Math.round(dmg * 1.5); projColor = '#fde047'; }
  else if (ab.kind === 'instant_nature_shot') {
    dmg = getSpellDamage(state.player, 'nature', getSpellPowerBonus(state.inventory)) + 3;
    projColor = '#4ade80';
    const heal = Math.min(6, state.player.maxHp - state.player.hp);
    state.player.hp += heal;
    if (heal > 0) spawnFloatingText(`+${heal} 💚`, '#4ade80');
  } else if (ab.kind === 'instant_spark') {
    dmg = getSpellDamage(state.player, 'arcane', getSpellPowerBonus(state.inventory)) + 2;
    projColor = '#38bdf8';
  } else if (ab.kind === 'instant_fireball') {
    dmg = getSpellDamage(state.player, 'arcane', getSpellPowerBonus(state.inventory)) + 5;
    projColor = '#fb923c';
  } else if (ab.kind === 'instant_lightning') {
    dmg = Math.round(getSpellDamage(state.player, 'arcane', getSpellPowerBonus(state.inventory)) * 1.55);
    projColor = '#38bdf8';
  }

  finishHit(target, dmg, projColor);

  const skRes = grantSkillXp(state.player, ab.skillKey, 7);
  spawnFloatingText(`${ab.icon} -${dmg}`, projColor || '#facc15', { combat: true });
  if (skRes.leveledUp) {
    const sDef = SKILL_DEFS.find(s => s.key === ab.skillKey);
    spawnFloatingText(`⭐ ${sDef ? sDef.name : ab.skillKey} Nv.${skRes.level}`, '#38bdf8');
    addLog(`¡Tu disciplina de ${sDef ? sDef.name : ab.skillKey} subió a Nivel ${skRes.level}!`, 'look');
  }
  persistGameQuietly();
  renderInventoryUI();
  render();
}

const spellPickerModal = document.getElementById('spellPickerModal');
function closeSpellPickerModal() {
  spellPickerModal?.classList.remove('open');
  activePickerSlot = null;
}
document.getElementById('btnCloseSpellPicker')?.addEventListener('click', closeSpellPickerModal);
spellPickerModal?.addEventListener('click', (e) => {
  if (e.target === spellPickerModal) closeSpellPickerModal();
});
document.getElementById('btnClearSpellSlot')?.addEventListener('click', () => {
  if (activePickerSlot === null) return;
  const wType = getWeaponType(state.inventory, ITEMS);
  ensurePlayerSkills(state.player);
  state.player.weaponHotbars[wType][activePickerSlot] = null;
  closeSpellPickerModal();
  updateHotbarUI();
  persistGameQuietly();
  showToast('Ranura liberada');
});

function openRadialPickerModal(slotKey) {
  if (!spellPickerModal) return;
  activePickerSlot = null;
  ensurePlayerSkills(state.player);
  const inv = state.inventory;
  const titleEl = document.getElementById('spellPickerTitle');
  const tagEl = document.getElementById('spellPickerWeaponTag');
  const descEl = document.getElementById('spellPickerDesc');
  const listEl = document.getElementById('spellPickerList');
  const clearBtn = document.getElementById('btnClearSpellSlot');
  if (clearBtn) clearBtn.style.display = 'none';

  const labels = {
    food: { title: 'Acceso Rápido: Comida', tag: '🍖 Alimento', desc: 'Elegí qué alimento usar con este botón (o Automático).' },
    potion: { title: 'Acceso Rápido: Pociones', tag: '🧪 Elixires', desc: 'Elegí qué poción o tónico usar con este botón (o Automático).' },
    utility: { title: 'Acceso Rápido: Utilidad', tag: '🔥 Campamento', desc: 'Elegí entre Fogata, Descansar o cualquier consumible de tu mochila.' }
  };
  const meta = labels[slotKey] || labels.utility;
  if (titleEl) titleEl.textContent = meta.title;
  if (tagEl) tagEl.textContent = meta.tag;
  if (descEl) descEl.textContent = meta.desc;

  const options = [];
  if (slotKey === 'food') {
    options.push({ id: null, icon: '🍖', name: 'Automático (mejor comida)', desc: 'Usa automáticamente la comida más nutritiva disponible' });
    for (const id of FOOD_PRIORITY) {
      const q = getItemCount(inv.bag, id);
      const def = ITEMS[id];
      if (def && q > 0) {
        options.push({ id, icon: def.icon, name: `${def.name} (×${q})`, desc: `+${def.healHp || 0} ❤️ · +${def.feedHunger || 0} 🍖` });
      }
    }
  } else if (slotKey === 'potion') {
    options.push({ id: null, icon: '🧪', name: 'Automático (mejor poción)', desc: 'Usa automáticamente la poción o tónico más potente' });
    for (const id of [...POTION_PRIORITY, 'cerveza_enana']) {
      const q = getItemCount(inv.bag, id);
      const def = ITEMS[id];
      if (def && q > 0) {
        options.push({ id, icon: def.icon, name: `${def.name} (×${q})`, desc: `+${def.healHp || 0} ❤️` });
      }
    }
  } else {
    options.push({ id: 'campfire', icon: '🔥', name: 'Encender Fogata', desc: 'Crea una fogata (2🌿 o 1🪵) para descansar y regenerar' });
    options.push({ id: 'rest', icon: '🏕️', name: 'Descansar', desc: 'Recupera energía y maná en campamento o posada' });
    for (const [id, q] of Object.entries(inv.bag)) {
      const def = ITEMS[id];
      if (def && def.category === 'consumable' && q > 0) {
        const cDesc = def.curePoison ? '🧪 Corta cualquier veneno al instante' : def.weaponPoison ? '🧴 Envenena tu arma 60 s' : `+${def.healHp || 0} ❤️${def.feedHunger ? ` · +${def.feedHunger} 🍖` : ''}`;
        options.push({ id, icon: def.icon, name: `${def.name} (×${q})`, desc: cDesc });
      }
    }
  }

  if (listEl) {
    listEl.innerHTML = options.map(opt => `
      <button class="spell-picker-item" data-pick-radial="${opt.id === null ? '__auto__' : opt.id}">
        <div class="spell-picker-icon">${opt.icon}</div>
        <div class="spell-picker-meta">
          <div class="spell-picker-name">${opt.name}</div>
          <div class="spell-picker-desc">${opt.desc}</div>
        </div>
      </button>
    `).join('');
    listEl.querySelectorAll('[data-pick-radial]').forEach(b => {
      b.addEventListener('click', () => {
        const val = b.dataset.pickRadial === '__auto__' ? null : b.dataset.pickRadial;
        state.player.radialSlots[slotKey] = val;
        closeSpellPickerModal();
        updateHotbarUI();
        persistGameQuietly();
        showToast('Botón rápido actualizado');
      });
    });
  }
  spellPickerModal.classList.add('open');
}

function openSpellPickerModal(slotIndex) {
  if (!spellPickerModal) return;
  activePickerSlot = slotIndex;
  ensurePlayerSkills(state.player);
  const wType = getWeaponType(state.inventory, ITEMS);
  const wMeta = WEAPON_TYPE_META[wType] || WEAPON_TYPE_META.unarmed;
  const wDef = state.inventory.equippedWeapon ? ITEMS[state.inventory.equippedWeapon] : null;
  const titleEl = document.getElementById('spellPickerTitle');
  const tagEl = document.getElementById('spellPickerWeaponTag');
  const descEl = document.getElementById('spellPickerDesc');
  const listEl = document.getElementById('spellPickerList');
  const clearBtn = document.getElementById('btnClearSpellSlot');

  if (titleEl) titleEl.textContent = `Ranura ${slotIndex + 1} — ${wMeta.label}`;
  if (tagEl) tagEl.textContent = wDef ? `${wDef.icon} ${wDef.name}` : '✊ Sin arma';
  if (descEl) {
    descEl.textContent = `Elegí qué habilidad o hechizo asignar para ${wMeta.label}. Cada tipo de arma guarda su propia barra.`;
  }

  const currentAssigned = state.player.weaponHotbars[wType]?.[slotIndex];
  if (clearBtn) clearBtn.style.display = currentAssigned ? 'inline-flex' : 'none';

  const avail = getAvailableAbilitiesForWeapon(state.player, state.inventory, ITEMS);
  if (listEl) {
    if (avail.length === 0) {
      const hints = Object.values(ABILITY_CATALOG)
        .filter(a => a.weaponTypes.includes(wType))
        .map(a => `• <strong>${a.icon} ${a.name}</strong>: ${a.teacherHint}`)
        .join('<br>');
      listEl.innerHTML = `<div class="spell-picker-empty">Todavía no aprendiste técnicas para <strong>${wMeta.label}</strong>.<br><br>${hints || 'Equipá un arma o visitá a un maestro en un pueblo.'}</div>`;
    } else {
      listEl.innerHTML = avail.map(ab => {
        const costTxt = ab.manaCost > 0 ? `${ab.manaCost} ✨ Maná` : ab.staminaCost > 0 ? `${ab.staminaCost} ⚡ Energía` : 'Sin costo';
        const estTxt = getAbilityEstimatedEffect(state.player, state.inventory, ab);
        const elemTxt = ab.element ? `<span class="spell-badge-weapon">${ab.element}</span>` : '';
        const badge = ab.fromWeapon ? '<span class="spell-badge-weapon">✨ Del arma</span>' : '';
        return `
          <button class="spell-picker-item" data-pick-ability="${ab.id}">
            <div class="spell-picker-icon">${ab.icon}</div>
            <div class="spell-picker-meta">
              <div class="spell-picker-name">${ab.name} ${elemTxt} ${badge}</div>
              <div class="spell-picker-desc">${ab.desc} · <strong>${estTxt}</strong> · ${costTxt}</div>
            </div>
          </button>
        `;
      }).join('');
      listEl.querySelectorAll('[data-pick-ability]').forEach(itemBtn => {
        itemBtn.addEventListener('click', () => {
          const pickedId = itemBtn.dataset.pickAbility;
          state.player.weaponHotbars[wType][slotIndex] = pickedId;
          const pickedAb = ABILITY_CATALOG[pickedId];
          closeSpellPickerModal();
          updateHotbarUI();
          persistGameQuietly();
          if (pickedAb) showToast(`Ranura ${slotIndex + 1}: ${pickedAb.icon} ${pickedAb.name}`);
        });
      });
    }
  }
  spellPickerModal.classList.add('open');
}

document.querySelectorAll('#spellBar [data-spell-slot]').forEach(btn => {
  const slotIdx = Number(btn.dataset.spellSlot);
  let holdTimer = null;
  let heldTriggered = false;

  const startHold = () => {
    heldTriggered = false;
    holdTimer = setTimeout(() => {
      heldTriggered = true;
      openSpellPickerModal(slotIdx);
    }, 450);
  };
  const cancelHold = () => {
    if (holdTimer) {
      clearTimeout(holdTimer);
      holdTimer = null;
    }
  };

  btn.addEventListener('pointerdown', startHold);
  btn.addEventListener('pointerup', cancelHold);
  btn.addEventListener('pointerleave', cancelHold);
  btn.addEventListener('pointercancel', cancelHold);
  btn.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    cancelHold();
    openSpellPickerModal(slotIdx);
  });
  btn.addEventListener('click', () => {
    if (heldTriggered) {
      heldTriggered = false;
      return;
    }
    ensurePlayerSkills(state.player);
    const wType = getWeaponType(state.inventory, ITEMS);
    const availIds = new Set(getAvailableAbilitiesForWeapon(state.player, state.inventory, ITEMS).map(a => a.id));
    const abId = state.player.weaponHotbars[wType]?.[slotIdx];
    if (!abId || !availIds.has(abId)) {
      openSpellPickerModal(slotIdx);
      return;
    }
    executeAbility(abId);
  });
});


function buyArrowBundle(cost) {
  if (state.inventory.gold < cost) return { ok: false, msg: `Te faltan ${cost - state.inventory.gold} de oro` };
  state.inventory.gold -= cost;
  addItem(state.inventory.bag, 'flecha', 10);
  renderInventoryUI();
  return { ok: true, msg: `Compraste 🏹 ×10 Flechas (-${cost} 💰)` };
}

function openItemInspectModal(itemId) {
  const def = ITEMS[itemId];
  if (!def || !spellPickerModal) return;
  activePickerSlot = null;
  const qty = getItemCount(state.inventory.bag, itemId);
  const titleEl = document.getElementById('spellPickerTitle');
  const tagEl = document.getElementById('spellPickerWeaponTag');
  const descEl = document.getElementById('spellPickerDesc');
  const listEl = document.getElementById('spellPickerList');
  const clearBtn = document.getElementById('btnClearSpellSlot');
  if (clearBtn) clearBtn.style.display = 'none';

  const catLabels = { weapon: 'Arma', armor: 'Equipo / Armadura', tool: 'Herramienta', consumable: 'Consumible', material: 'Material / Munición', resource: 'Recurso' };
  if (titleEl) titleEl.textContent = `${def.icon} ${def.name}`;
  if (tagEl) tagEl.textContent = `${catLabels[def.category] || 'Objeto'} · ×${qty}`;

  const stats = [];
  if (def.attackBonus) stats.push(`⚔️ +${def.attackBonus} Ataque`);
  if (def.defense) stats.push(`🛡️ +${def.defense} Defensa`);
  if (def.healHp) stats.push(`❤️ +${def.healHp} Vida`);
  if (def.feedHunger) stats.push(`🍖 +${def.feedHunger} Saciedad`);
  if (def.curePoison) stats.push('🧪 Corta cualquier veneno');
  if (def.weaponPoison) stats.push('🧴 Envenena el arma 60 s');
  if (def.usesAmmo) stats.push('🏹 Usa Flechas');
  if (def.basicSpellName) stats.push(`✨ Básico: ${def.basicSpellName} (2✨)`);
  if (def.sellPrice) stats.push(`💰 Valor: ${def.sellPrice}`);

  if (descEl) {
    descEl.innerHTML = `${def.desc || 'Objeto de exploración.'}${stats.length ? `<br><strong style="color:#facc15;">${stats.join(' · ')}</strong>` : ''}`;
  }

  if (listEl) {
    const btns = [];
    if (def.category === 'weapon' || def.category === 'armor' || def.category === 'tool') {
      btns.push(`<button class="spell-picker-item" id="btnInspectEquip"><div class="spell-picker-icon">🎒</div><div class="spell-picker-meta"><div class="spell-picker-name">Equipar / Guardar</div><div class="spell-picker-desc">Alternar en tu personaje</div></div></button>`);
    } else if (def.category === 'consumable') {
      btns.push(`<button class="spell-picker-item" id="btnInspectUse"><div class="spell-picker-icon">${def.icon}</div><div class="spell-picker-meta"><div class="spell-picker-name">Usar ahora</div><div class="spell-picker-desc">Consumir una unidad de la mochila</div></div></button>`);
    }
    listEl.innerHTML = btns.join('');
    document.getElementById('btnInspectEquip')?.addEventListener('click', () => {
      const res = toggleEquipItem(state.inventory, itemId);
      showToast(res.msg);
      closeSpellPickerModal();
      renderInventoryUI();
      render();
    });
    document.getElementById('btnInspectUse')?.addEventListener('click', () => {
      const res = consumeItem(state.inventory, state.player, itemId);
      showToast(res.msg);
      closeSpellPickerModal();
      renderInventoryUI();
      render();
    });
  }
  spellPickerModal.classList.add('open');
}
