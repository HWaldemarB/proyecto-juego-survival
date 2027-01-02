import { EARTH_RADIUS_KM, FREE_EXPLORATION_MODE, LANDMARKS, TILE_METERS } from './config.js';
import { formatCoord, getSectorId, haversineKm, metersToLatLon } from './coords.js';
import { isOpenWaterTile, sampleLocalTile, sampleWorld } from './worldGen.js';
import { SEA_ROUTES, findSafeLandingNear, getAnchoredPierTiles } from './seaRoutes.js';
import { getCaravanRoutes } from './caravans.js';
import { buildLocalConvoyFromAtlas, buildPinnedLocalConvoy, getActiveConvoys, getCargoOfferForTown, isWalkableForConvoy, stepLocalConvoy } from './regionalTrade.js';
import { createWorldState } from './worldState.js';
import { SAVE_KEY, buildSavePayload, clearSavedGame, isStorageAvailable, loadGameState, readStoredItem, removeStoredItem, saveGameState, writeStoredItem } from './storage.js';
import { consumeImportDone, decodeSaveCode, encodeSaveCode, markImportDone, normalizeCodeText, scanSaveTokens, summarizeSavePayload, TRANSFER_PREFIX } from './saveTransfer.js';
import { buyFromSettlementShop, ensureSettlementEconomy, getDynamicSellPreview, getProsperityBadge, getUrbanTier, sellResourcesToSettlement } from './economy.js';
import { getViewSpan, latLonToScreen, renderAtlas, screenToLatLon } from './atlasRenderer.js';
import { renderLocalSector, screenToLocalTile } from './localRenderer.js';
import { isCharacterLayerTransitionActive } from './spriteVariants.js';
import { formatUtcTime, getSolarState } from './timeSystem.js';
import { getWeather } from './weather.js';
import { ABILITY_CATALOG, SKILL_DEFS, TRADE_DEFS, WEAPON_TYPE_META, createPlayer, cycleFightStance, describeTile, ensurePlayerSkills, evaluateStep, metersToZLevel, getAvailableAbilitiesForWeapon, getFightStance, getHealSpellAmount, hasColdProtection, getPlayerAttackDamage, getPlayerAttackRange, getShieldDefenseBonus, getStanceDefenseBonus, getSkillXpToNext, getSpellDamage, getWeaponSkillKey, getAbilityEstimatedEffect, getWeaponType, grantSkillXp, grantXp, restPlayer, getDefenseMitigation, getIncomingDamage } from './player.js';
import { FAUNA_SPECIES, captureChanceInfo, captureFaunaAnimal, computeKillXp, damageAnimal, describeFauna, faunaName, findNearestTargetAnimal, getAnimalById, getFaunaAt, getVisibleFauna, resetFauna, setFaunaTownProvider, setFaunaWorldProvider, spawnFaunaNear, updateFauna } from './fauna.js';
import {
  MOUNT_SPECS,
  MOUNT_UPGRADES,
  applyMountUpgrade,
  attemptCapture,
  buyStableHorse,
  callMount,
  canRideHere,
  describeCaptureChance,
  createMountState,
  describeMountUpgrades,
  ensureMountState,
  findMountSpotNear,
  getActiveMount,
  getCallableMounts,
  getCaptureDef,
  getCorralMounts,
  getDenMounts,
  getLagunaMounts,
  getMountSpeedFactor,
  getMountFactorFor,
  getMountById,
  getMountStoreDest,
  stableMountOnTravel,
  getMountSpeedMult,
  getStoredMounts,
  isRidingMount,
  isSwimMount,
  isMountainMountBiome,
  hasMountainBonus,
  hasForestBonus,
  mountTerrainOf,
  offerNectar,
  describeMountSpeed,
  mountStatusText,
  isMountSpooked,
  spookMount,
  spookSecondsLeft,
  BLACKWOLF_SPOOK_MS,
  isClimbMount,
  normalizeCorralMounts,
  saddleHatchling,
  sendCorralMountsToStable,
  sendDenMountsToStable,
  sendLagunaMountsToStable,
  storeActiveMount
} from './mounts.js';
import { getZoneAt, getZoneThreat, setZoneSettlementsProvider } from './zones.js';
import { getNamedLakePhrase } from './lakes.js';
import { getHuntingGroundForZone } from './hunting.js';
import { MOUNT_SITES, createMountHints, ensureMountHints, foundMountSites, getMountSiteForZone, isMountSiteAsked, isMountSiteFound, markAllMountSitesAsked, markMountSiteAsked, markMountSiteFound, mountSiteById, mountSiteHint, sanitizeMountHints } from './mountSites.js';
import {
  BASE_CHEST_SLOTS,
  BASE_CHEST_STACK,
  BASE_INTERACT_RANGE,
  BASE_STONE_MAX_CHARGES,
  BASE_STONE_RECHARGE_MINUTES,
  BASE_TENT_OFFSET,
  BASE_CHEST_OFFSET,
  baseChestDeposit,
  baseChestUsed,
  baseChestWithdraw,
  createBaseState,
  getBaseBlockingAt,
  getBaseStoneCharges,
  getBaseStoneRechargeLeft,
  getReturnStoneCharges,
  getReturnStoneRechargeLeft,
  getBaseTiles,
  isBaseBuilt,
  rechargeBaseStone,
  rechargeReturnStone,
  sanitizeBaseState,
  spendBaseStoneCharge,
  spendReturnStoneCharge,
  validateBaseSpot
} from './base.js';
import {
  ISLAND_ARRIVAL,
  ISLAND_ANCHOR,
  ISLAND_CENTER,
  ISLAND_CHEST_SLOTS,
  ISLAND_CROPS,
  ISLAND_CROP_STAGE_NAMES,
  ISLAND_FURNITURE,
  ISLAND_CORRAL_CAPACITY,
  ISLAND_INTERACT_RANGE,
  ISLAND_LAT,
  ISLAND_LON,
  ISLAND_MATERIALS,
  ISLAND_STATION_TRADES,
  ISLAND_TROPHY_IDS,
  ISLAND_TROPHY_NAMES,
  ISLAND_TROPHY_SLOTS,
  ISLAND_TOOLS,
  ISLAND_DEN_CAPACITY,
  ISLAND_LAGUNA_CAPACITY,
  ISLAND_HABITAT_CAPACITY,
  ISLAND_HATCHLINGS,
  ISLAND_HATCHLING_STAGE_NAMES,
  createIslandState,
  describeIslandTile,
  findIslandRespawnSpot,
  getIslandCell,
  getIslandLayout,
  getIslandTileOf,
  isIslandBuildable,
  isIslandPlantable,
  islandBuild,
  islandCanPay,
  islandChestDeposit,
  islandCorralOf,
  islandDenOf,
  islandLagunaOf,
  islandHabitatUsed,
  islandHatchlingHabitat,
  islandHatchlingStage,
  islandHatchlingsIn,
  islandPlaceHatchling,
  islandChestUsed,
  islandChestWithdraw,
  islandCost,
  islandDemolish,
  islandHangTrophy,
  islandHarvestPlant,
  islandPlantAt,
  islandPlantSeed,
  islandPlantStageOf,
  islandTrophyCount,
  islandUnhangTrophy,
  sanitizeIslandState
} from './island.js';
import { drawTrophyHook, drawTrophyShadow, drawTrophySprite, drawTrophyWallBackdrop } from './trophyArt.js';
import { itemIconHtml } from './itemArt.js';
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
  buyFromNpc as buyFromNpcRaw,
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
  getArmorWeightSlow,
  getItemWeight,
  getCarryCapacity,
  getCarryWeight,
  getCarryRoom,
  canCarryWeight,
  carryLoadText,
  carryFullMsg,
  getWeaponCarryBonus,
  getWeaponCarryBonusById,
  carryBonusText,
  weaponSwapBlockedMsg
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
  base: createBaseState(),
  island: createIslandState(),
  // Pistas de las monturas especiales: qué monturas ya te contaron cómo llegar y qué
  // lugares descubriste (marcados en el minimapa).
  hints: createMountHints(),
  // Modo construcción de la isla: qué herramienta y material están elegidos y qué casilla se apunta.
  buildMode: false,
  buildTool: 'floor',
  buildSeed: null,
  buildMat: 0,
  buildTarget: null,
  buildTargetOk: true,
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
  return getIslandLayout(state.island, origin, lat, lon, sub, state.totalMinutes)
    || getTownLayout(factionState.settlements, origin, lat, lon, sub)
    || getEndgameLayout(origin, lat, lon, sub);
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
      writeStoredItem(TEST_MODE_KEY, testImmune ? '1' : '0');
    } else {
      testImmune = readStoredItem(TEST_MODE_KEY) === '1';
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
  writeStoredItem(TEST_MODE_KEY, testImmune ? '1' : '0');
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

  // Rutas de expedición (lagos del noreste): desembarcan en una orilla fija,
  // con el muelle y el velero anclado entrando al agua del lago.
  const landing = route.inland
    ? {
        lat: route.lat,
        lon: route.lon,
        biome: (sampleLocalTile(route.lat, route.lon) || {}).biome || 'Lagos del Noreste',
        oceanDx: route.oceanDx ?? 0,
        oceanDy: route.oceanDy ?? -1
      }
    : findSafeLandingNear(route.lat, route.lon);
  state.anchoredShip = {
    routeId: route.id,
    routeName: route.name,
    lat: landing.lat,
    lon: landing.lon,
    oceanDx: landing.oceanDx,
    oceanDy: landing.oceanDy,
    cost: route.cost,
    hours: route.hours,
    inland: Boolean(route.inland)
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
  if (route.inland) {
    addLog('💧 Los cuellilargos viven en este lago: herí uno con un arma a distancia (arco o báculo) desde la orilla y, cuando quede agotado, usá el lazo de cuero (✋) para domarlo. En la orilla hay juncos y agua dulce para pescar.', 'info');
  }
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
  return buyFromSettlementShop(state.inventory, itemId, adjCost, settlement, stockKey, state.player);
}
/* Compra en mostrador: siempre con la capacidad de carga del jugador. */
function buyFromNpc(inv, itemId, cost) {
  return buyFromNpcRaw(inv, itemId, cost, state.player);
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

let saveSuspended = false; // true mientras se importa una partida (evita que el autoguardado pise el código importado)
function persistGameQuietly() {
  // Sin almacenamiento (vista previa en iframe sandbox) no hay nada que guardar: se sale en silencio.
  if (spritePreviewEnabled || saveSuspended || !isStorageAvailable()) return;
  saveGameState(state, factionState);
}
/* ───────────── Vista previa / sandbox (sin localStorage) ─────────────
   Si el tótem se abre dentro de un iframe sandbox sin «allow-same-origin» (o con el
   almacenamiento bloqueado), el juego anda igual pero todo queda en memoria: no se
   guarda entre recargas. Se avisa una vez con un toast y queda una línea discreta
   en los paneles de Info y Exportar/Importar. */
const PREVIEW_NOTICE_TEXT = 'Estás en una vista previa: acá no se guarda la partida. Abrí el tótem en el navegador (GitHub Pages) para conservar tu personaje.';
let previewNoticeToastShown = false;
function updatePreviewNotices() {
  const hide = isStorageAvailable();
  for (const id of ['previewNotice', 'previewNoticeInfo']) {
    const el = document.getElementById(id);
    if (el) el.classList.toggle('hidden', hide);
  }
}
function announcePreviewModeOnce() {
  if (isStorageAvailable()) return;
  updatePreviewNotices();
  if (previewNoticeToastShown) return;
  previewNoticeToastShown = true;
  // Pequeña espera para que el aviso no se pise con el de carga/importación.
  setTimeout(() => {
    showToast('👀 ' + PREVIEW_NOTICE_TEXT, 5200);
    addLog('Estás en una vista previa (iframe sandbox): el juego funciona en memoria y la partida no se guarda al cerrar. Abrí el tótem en el navegador para conservar tu personaje.', 'warn');
  }, 700);
}
let activeDrawer = null;
function toggleDrawer(id) {
  const panels = document.querySelectorAll('.drawer-panel');
  const btns = document.querySelectorAll('[data-drawer]');
  activeDrawer = activeDrawer === id ? null : id;
  if (activeDrawer !== 'drawerBag') activeStation = null;
  panels.forEach(p => {
    const isOpen = p.id === activeDrawer;
    p.classList.toggle('open', isOpen);
    if (isOpen) p.scrollTop = 0;
  });
  btns.forEach(b => b.classList.toggle('active', b.dataset.drawer === activeDrawer));
  if (activeDrawer === 'drawerBag' && !activeStation) renderInventoryUI();
}
function closeAllDrawers() {
  activeDrawer = null;
  activeStation = null;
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
function showToast(msg, ms = 2200) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), ms);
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
    updateBuildButton();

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
  state.buildMode = false;
  state.buildTarget = null;
  updateBuildButton();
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

/* ¿El jugador está sobre agua abierta (mar, océano o lago interior)? Solo se llega
   ahí nadando con el cuellilargo manso. */
function playerOnOpenWater() {
  if (state.viewMode !== 'local' || !state.player || !state.player.coord) return false;
  if (!isOpenWaterTile(sampleLocalTile(state.player.coord.lat, state.player.coord.lon))) return false;
  // Sobre un muelle, un barco anclado o cualquier piso de pueblo no está "en el agua".
  const layout = getActiveLayout();
  const tt = layout && layout.tiles ? layout.tiles.get(`${state.player.x},${state.player.y}`) : null;
  if (tt && tt.walkable) return false;
  const pier = getAnchoredPierTiles(state.anchoredShip, state.localOrigin);
  if (pier && pier.tiles.has(`${state.player.x},${state.player.y}`)) return false;
  return true;
}
/* ¿El jugador está en un bioma de montaña (Alta Montaña, Estepa Fría, Tundra) donde
   el Oso de las Cumbres corre a ×1.80? */
function playerOnMountainForMount() {
  if (state.viewMode !== 'local' || !state.player || !state.player.coord) return false;
  return isMountainMountBiome(sampleLocalTile(state.player.coord.lat, state.player.coord.lon).biome);
}
/* Terreno de ventaja de la montura donde está parado el jugador: 'mountain' (Oso de
   las Cumbres, Cabra montesa), 'forest' (Ciervo blanco) o null (tierra firme común). */
function playerMountTerrain() {
  if (state.viewMode !== 'local' || !state.player || !state.player.coord) return null;
  return mountTerrainOf(sampleLocalTile(state.player.coord.lat, state.player.coord.lon).biome);
}
/* ¿Está montando una montura que nada (el cuellilargo manso)? */
function isRidingSwimMount() {
  if (!isRidingMount(state)) return false;
  const m = getActiveMount(state);
  return Boolean(m && isSwimMount(m));
}
/* Aviso cuando se intenta desmontar, guardar o cambiar de montura en medio del agua. */
function warnCannotLeaveWater() {
  const msg = 'Estás en el agua: no podés desmontar ni guardar la montura acá. Nadá hasta la orilla con el cuellilargo.';
  spawnFloatingText('🌊 Nadá hasta la orilla', '#38bdf8');
  addLog(msg, 'warn');
  showToast('🌊 Nadá hasta la orilla para desmontar');
  return msg;
}

/* ── Cabra montesa: roca alta y radio de 3 pasos ──────────────────────────────
   La roca alta es la que pide 🧗 Cuerda y Crampones (elev > 0.54, sin sendero ni
   anomalía). Montando a la cabra se sube sin equipo. Si te bajás ahí, la cabra
   queda clavada en la roca y solo podés moverte por las casillas a 3 pasos o menos
   de ella (para minar, recolectar o pelear); para pasar a otra cumbre hay que
   volver a montarla. Bajando a las casillas de abajo no pide nada: nunca te traba. */
const CLIMB_MOUNT_RADIUS = 3;
function tileIsHighRock(tile) {
  return Boolean(tile && tile.elev > 0.54 && !tile.isAnomaly && !tile.isPass && tile.feature !== 'cliff_wall');
}
function playerOnHighRock() {
  if (state.viewMode !== 'local' || !state.player || !state.player.coord) return false;
  return tileIsHighRock(sampleLocalTile(state.player.coord.lat, state.player.coord.lon));
}
function isRidingClimbMount() {
  if (!isRidingMount(state)) return false;
  const m = getActiveMount(state);
  return Boolean(m && isClimbMount(m));
}
/* La cabra montesa activa, a pie y clavada en la roca alta (o null). */
function climbMountParkedOnRock() {
  if (state.viewMode !== 'local' || !state.player) return null;
  const m = getActiveMount(state);
  if (!m || !isClimbMount(m) || m.where !== 'out' || state.mounts.riding || m.tx == null || m.ty == null) return null;
  const c = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, m.tx * TILE_METERS, -m.ty * TILE_METERS);
  return tileIsHighRock(sampleLocalTile(c.lat, c.lon)) ? m : null;
}
/* Regla de la roca alta con la cabra clavada: null si no aplica; si aplica, el paso
   permitido (dentro de 3 pasos de la cabra) o bloqueado (te alejás demasiado). */
function climbMountRockStep(parkedGoat, currTile, nextTile, nx, ny) {
  if (!parkedGoat || !tileIsHighRock(nextTile)) return null;
  const dGoat = Math.abs(parkedGoat.tx - nx) + Math.abs(parkedGoat.ty - ny);
  if (dGoat > CLIMB_MOUNT_RADIUS) {
    return {
      allowed: false,
      cost: 0,
      zLevel: metersToZLevel(currTile.meters),
      slopeLabel: `Roca alta (${nextTile.meters} m)`,
      status: 'La cabra montesa te queda lejos — volvé a 3 pasos de ella para seguir por la roca'
    };
  }
  return {
    allowed: true,
    cost: 1,
    zLevel: metersToZLevel(nextTile.meters),
    slopeLabel: `Roca alta (${nextTile.meters} m)`,
    status: 'Trepando la roca junto a la cabra montesa'
  };
}
/* ¿La cabra montesa te cubre para recolectar/minar en roca alta (montada o a 3 pasos)? */
function climbMountNearPlayer() {
  if (isRidingClimbMount()) return true;
  const m = climbMountParkedOnRock();
  if (!m) return false;
  return Math.abs(m.tx - state.player.x) + Math.abs(m.ty - state.player.y) <= CLIMB_MOUNT_RADIUS;
}
function warnClimbMountOnRock() {
  const msg = 'En roca alta no podés guardar la cabra ni llamar a otra montura: volvé a montarla (o bajá al sendero) primero.';
  spawnFloatingText('🐐 Roca alta: volvé a montarla', '#fbbf24');
  addLog(msg, 'warn');
  showToast('🐐 En roca alta: volvé a montarla para bajar');
  return msg;
}
/* ¿Estás en roca alta con la cabra montesa activa? Entonces no se guarda ni se llama a otra. */
function climbMountBlocksStore() {
  if (!playerOnHighRock()) return false;
  const active = getActiveMount(state);
  return Boolean(active && isClimbMount(active));
}
/* En roca alta con la cabra clavada al lado, el botón ✋ prioriza picar/recolectar (para volver a montar está la píldora 🐐). */
function climbMountGatherTarget() {
  if (state.viewMode !== 'local' || isRidingMount(state) || !playerOnHighRock()) return null;
  if (!climbMountParkedOnRock()) return null;
  const currTile = sampleLocalTile(state.player.coord.lat, state.player.coord.lon);
  const target = getTargetGatherTile(currTile);
  if (!target || isFishingWaterTile(target)) return null;
  const node = getNodeState(state.inventory, state.worldState, target, state.totalMinutes);
  if (!node.gatherable || node.depleted) return null;
  return target;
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
  const baseBlock = getBaseBlockingAt(state.base, state.localOrigin, nx, ny);
  if (baseBlock) {
    step = {
      allowed: false,
      cost: 0,
      zLevel: 7,
      slopeLabel: 'Campamento',
      status: baseBlock.label
    };
  } else if (nextPierTile && nextPierTile.isShip) {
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
  } else if (isRidingSwimMount() && isOpenWaterTile(nextTile)) {
    // El cuellilargo manso nada en cualquier agua: lagos y mar abierto (no hace falta
    // balsa ni barco). En tierra sigue con las reglas de siempre.
    step = {
      allowed: true,
      cost: 0,
      zLevel: 7,
      slopeLabel: nextTile.isLake ? 'Lago (nadando)' : 'Mar abierto (nadando)',
      status: 'Nadando con el cuellilargo manso'
    };
  } else {
    const effectiveCurr = (currTownTile && currTownTile.walkable) ? { ...currTile, walkable: true } : currTile;
    const rockStep = climbMountRockStep(isRidingMount(state) ? null : climbMountParkedOnRock(), currTile, nextTile, nx, ny);
    step = rockStep || evaluateStep(effectiveCurr, nextTile, state.inventory, state.realisticStamina, isRidingClimbMount() ? { climbMount: true } : null);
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
  // Velocidad de animación: nadando (agua abierta de verdad) ×1.90, en tierra ×0.85 si es nadadora.
  const nextIsOpenWater = isOpenWaterTile(nextTile) && !nextTownTile && !nextPierTile;
  state.player.moveAnimMs = Math.round(150 * getMountSpeedMult(state, nextIsOpenWater, mountTerrainOf(nextTile.biome)));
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
      tTile.island
        ? describeIslandTile(tTile)
        : tTile.townType === 'labyrinth'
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
    if (state.buildMode) {
      const bLayout = getActiveLayout();
      if (bLayout && bLayout.island) {
        const lx = tx - bLayout.anchorTx;
        const ly = ty - bLayout.anchorTy;
        state.buildTarget = { tx, ty };
        const bTool = state.buildTool || 'floor';
        state.buildTargetOk = bTool === 'demolish'
          ? Boolean(getIslandCell(state.island, lx, ly) || islandPlantAt(state.island, lx, ly))
          : bTool === 'plant'
            ? (isIslandPlantable(state.island, lx, ly) && (Number(state.inventory.bag[buildSeedItem()]) || 0) > 0)
            : (isIslandBuildable(state.island, lx, ly) && islandCanPay(state.inventory.bag, buildToolCost(bTool)));
        tryBuildAt(lx, ly);
        return;
      }
    }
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
  const stationBanner = document.getElementById('craftStationBanner');
  const lvlEl = document.getElementById('charLevelTitle');
  const inv = ensureInventorySlots(state.inventory);
  if (stationBanner) {
    if (activeStation && ISLAND_STATION_TRADES[activeStation]) {
      const f = ISLAND_FURNITURE[activeStation];
      stationBanner.textContent = `🏠 Estás en tu ${f.name}: +5 % de material extra en recetas de ${f.tradeName}`;
      stationBanner.classList.remove('hidden');
    } else {
      stationBanner.classList.add('hidden');
      stationBanner.textContent = '';
    }
  }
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
  const weightSlowPct = Math.round((getArmorWeightSlow(inv) + getPoisonStepSlow(state.player)) * 100);
  const carryW = getCarryWeight(inv);
  const carryCap = getCarryCapacity(state.player, inv);
  const carryBonus = getWeaponCarryBonus(inv);
  const weightTxt = ` · Carga: ${carryW}/${carryCap} ⚖️${carryBonusText(inv)}${weightSlowPct > 0 ? ` · Armadura: -${weightSlowPct}% paso` : ''}`;
  const poisonTxt = getActivePoison(state.player) ? ` · 🧪 ${poisonStatusText(state.player)}` : '';
  const wpnPoison = getActiveWeaponPoison(state.player);
  const wpnPoisonTxt = wpnPoison ? ` · 🧴 Arma envenenada (${Math.ceil(wpnPoison.remainingMs / 1000)} s)` : '';
  if (equipEl) equipEl.textContent = `Ataque: ${atkDmg} ⚔️ · Defensa: ${defVal} 🛡️ (-${Math.round(getDefenseMitigation(defVal) * 100)}% daño)${weightTxt}${poisonTxt}${wpnPoisonTxt} · ⛪ ${templeName}`;

  // Barra de carga de la mochila (capacidad tipo Tibia).
  const bagLoadEl = document.getElementById('bagLoad');
  if (bagLoadEl) {
    const loadRatio = carryW / Math.max(1, carryCap);
    const loadPct = Math.min(100, Math.round(loadRatio * 100));
    const loadFull = carryW >= carryCap;
    bagLoadEl.classList.toggle('near', !loadFull && loadRatio >= 0.8);
    bagLoadEl.classList.toggle('full', loadFull);
    const loadTextEl = document.getElementById('bagLoadText');
    if (loadTextEl) loadTextEl.textContent = `${carryW} / ${carryCap} ⚖️${carryBonusText(inv)}`;
    const loadFillEl = document.getElementById('bagLoadFill');
    if (loadFillEl) loadFillEl.style.width = `${loadPct}%`;
    const loadHintEl = document.getElementById('bagLoadHint');
    if (loadHintEl) {
      loadHintEl.textContent = loadFull
        ? `🎒 Mochila llena: no podés recoger, comprar ni retirar más hasta vender o guardar algo.${carryBonus < 90 ? ' Un arma cuerpo a cuerpo (espada, hacha o maza) te da +90 ⚖️ de capacidad; el arco +40.' : ''}`
        : loadRatio >= 0.8
          ? 'Estás cerca del tope de carga: vendé o guardá algo en el baúl o el Depósito.'
          : 'Cada ítem pesa. La capacidad depende del arma equipada: espada, hacha o maza +90 ⚖️ · arco +40 ⚖️ · vara o báculo +0.';
    }
  }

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
      <span>${def ? `${itemIconHtml(s.id, def.icon, 'equip-slot-icon')} ${def.name}` : '— Vacío —'}</span>
    </button>`;
    const b = s.el.querySelector('[data-unequip]');
    if (b && b.dataset.unequip) {
      b.addEventListener('click', () => {
        const res = toggleEquipItem(inv, b.dataset.unequip, state.player);
        showToast(res.msg);
        if (!res.ok && res.overweight) addLog(res.msg, 'warn');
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
          if (def.category === 'consumable' || def.useAction) {
            const useTitle = def.useAction === 'build_base'
              ? 'Ver el estado del campamento o armarlo acá'
              : def.useAction === 'return_stone'
                ? 'Volver al campamento (gasta 1 carga)'
                : `${def.name}${def.healHp ? ` (+${def.healHp} ❤️)` : ''}`;
            return `<button class="inv-slot usable" data-use-item="${id}" title="${useTitle} · ⚖️ ${getItemWeight(id)}">
              <span class="inv-slot-qty">${qty}</span>
              ${itemIconHtml(id, def.icon, 'inv-slot-icon')}
              <span class="inv-slot-name">${def.name}</span>
            </button>`;
          }
          if (def.category === 'weapon' || def.category === 'tool' || def.category === 'armor') {
            const isEq = inv.equippedWeapon === id || inv.equippedTool === id || inv.equippedArmor === id || inv.equippedHead === id || inv.equippedLegs === id || inv.equippedBoots === id || inv.equippedShield === id;
            const wBonusTip = def.category === 'weapon' ? ` · Carga +${getWeaponCarryBonusById(id)} ⚖️` : '';
            return `<button class="inv-slot usable ${isEq ? 'equipped' : ''}" data-equip-item="${id}" title="${def.name}${isEq ? ' (Equipado)' : ' (Tocar para equipar)'} · ⚖️ ${getItemWeight(id)}${wBonusTip}">
              ${isEq ? '<span class="inv-slot-eq">✓</span>' : ''}
              <span class="inv-slot-qty">${qty}</span>
              ${itemIconHtml(id, def.icon, 'inv-slot-icon')}
              <span class="inv-slot-name">${def.name}</span>
            </button>`;
          }
          return `<button class="inv-slot" data-inspect-item="${id}" title="${def.name} ×${qty} · ⚖️ ${getItemWeight(id)}">
            <span class="inv-slot-qty">${qty}</span>
            ${itemIconHtml(id, def.icon, 'inv-slot-icon')}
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
          const usedDef = ITEMS[btn.dataset.useItem];
          if (usedDef && usedDef.useAction === 'build_base') { openBaseModal(); return; }
          if (usedDef && usedDef.useAction === 'return_stone') { useReturnStone(); return; }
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
          const res = toggleEquipItem(inv, btn.dataset.equipItem, state.player);
          showToast(res.msg);
          if (!res.ok && res.overweight) addLog(res.msg, 'warn');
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
        const res = craftRecipe(inv, btn.dataset.craftId, state.player, activeStation ? { stationTrade: activeStation && ISLAND_STATION_TRADES[activeStation] } : null);
        showToast(res.msg);
        addLog(res.msg, res.ok ? 'info' : 'warn');
        if (res.ok) persistGameQuietly();
        const bagDrawerEl = document.getElementById('drawerBag');
        const prevScroll = bagDrawerEl ? bagDrawerEl.scrollTop : 0;
        renderInventoryUI();
        if (bagDrawerEl) bagDrawerEl.scrollTop = prevScroll;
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
let activeStation = null;
const WEAPON_CYCLE = ['espada_hierro', 'hoja_corta', 'maza_hierro', 'maza_madera', 'hacha_orca', 'hacha_mano', 'hacha_hierro', 'pico_hierro', 'arco_elfico', 'arco_corto', 'ballesta_enana', 'vara_savia', 'vara_lianas', 'vara_musgo', 'baculo_elemental', 'baculo_plata', 'baculo_igneo', 'baculo_runico', 'hacha_laberinto', 'hacha_acero_enano', 'martillo_enano', 'espada_acero_enano', 'espada_escama', 'maza_dragon', 'arco_dragon', 'baculo_dragon'];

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
    // El botón de arma del HUD muestra el sprite propio si lo tiene (si no, el emoji de siempre).
    const wKey = wDef ? inv.equippedWeapon : 'none';
    if (wIcon.dataset.artKey !== wKey) {
      wIcon.dataset.artKey = wKey;
      wIcon.innerHTML = wDef ? itemIconHtml(inv.equippedWeapon, wDef.icon, 'hb-weapon-icon') : '✊';
    }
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
  const res = toggleEquipItem(inv, nextId, state.player);
  showToast(res.msg);
  if (!res.ok) {
    if (res.overweight) addLog(res.msg, 'warn');
    return;
  }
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
  // La isla propia tiene su propio layout pero no es un asentamiento con economía.
  const settlement = activeTownLayout?.town && activeTownLayout.townType !== 'island' ? activeTownLayout.town : null;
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

  if (npc.id === 'npc_barquero') {
    if (isOnIsland()) {
      descEl.textContent = '¿Ya te volvés? Te cruzo al muelle de Puerto Alba. Cuando quieras estar de nuevo en tu isla, te espero en el muelle o usá tu 🧿 piedra de retorno desde cualquier lugar. También te traje semillas y retoños del continente para el huerto: plantalos con 🔨 → 🌱 Plantar y crecen con los días de juego.';
      actions = [
        { label: '⛵ Volver a Puerto Alba', run: () => { travelFromIsland(); return { ok: true, closeModal: true }; } },
        { label: '🌱 Comprar Semilla de Algodón — 8 💰', run: () => buyFromNpc(state.inventory, 'semilla_algodon', 8) },
        { label: '🌱 Comprar Semilla de Lino — 8 💰', run: () => buyFromNpc(state.inventory, 'semilla_lino', 8) },
        { label: '🌱 Comprar Semilla de Bayas — 6 💰', run: () => buyFromNpc(state.inventory, 'semilla_bayas', 6) },
        { label: '🌱 Comprar Semilla de Junco — 6 💰', run: () => buyFromNpc(state.inventory, 'semilla_junco', 6) },
        { label: '🌳 Comprar Retoño de Árbol — 16 💰', run: () => buyFromNpc(state.inventory, 'retono_arbol', 16) }
      ];
    } else {
      const visited = Boolean(state.island && state.island.visited);
      descEl.textContent = visited
        ? '¿Volvemos a tu isla? Te cruzo en un momento. También podés usar tu 🧿 piedra de retorno desde cualquier lugar y te deja en el muelle de la isla.'
        : '¿Querés tu propia isla? Es un pedazo de tierra en alta mar con muelle, playa, pasto y una cabañita de madera para agrandar a tu gusto. Te cruzo gratis y queda como tu refugio: desde ahí volvés conmigo o con una 🧿 piedra de retorno.';
      actions = [
        { label: visited ? '⛵ Ir a mi isla' : '⛵ Ir a conocer mi isla', run: () => { travelToIsland('boat'); return { ok: true, closeModal: true }; } }
      ];
    }
  } else if (npc.id === 'npc_banker') {
    const uInfo = settlement ? getUrbanTier(settlement) : null;
    const uTxt = uInfo ? ` Estado urbano: ${uInfo.label} (${uInfo.nextHint}).` : '';
    descEl.textContent = `Bienvenido al Banco de Puerto Alba. Abrí tu Depósito para ver el cofre y la mochila uno al lado del otro: tocás un ítem y pasa al otro lado, o lo arrastrás.${uTxt}`;
    actions = [
      { label: '🗄️ Abrir mi Depósito (cofre y mochila)', run: () => { openStorageModal('depot'); return { ok: true, closeModal: true }; } },
      { label: '📥 Guardar materiales en Depósito', run: () => depositAllToDepot(state.inventory) },
      { label: '📤 Retirar todo del Depósito', run: () => withdrawAllFromDepot(state.inventory, state.player) }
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
    descEl.textContent = `Acero y piedra bien templados. Forjo las armas de hierro de Puerto Alba: hoja corta, hacha de hierro, espada y flechas, y vendo lingotes de hierro para tus recetas. Compro madera, piedra y trofeos de caza.${ecoLine}`;
    const smithIds = ['madera', 'ramita', 'piedra', 'mineral_hierro', 'hierro_enano', 'piel_lobo', 'colmillo', 'pluma'];
    const prev = getDynamicSellPreview(state.inventory, smithIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender materiales / caza (sin stock)';
    actions = [
      { label: '🪓 Fabricar Hacha de Piedra (2🌿 + 2🪨)', run: () => craftStoneAxe(state.inventory) },
      { label: `⚔️ Comprar Espada de Hierro (+7 ⚔️) — ${priceTag(15)} 💰${stockTag('espada_hierro')}`, run: () => buyShopWithRep('espada_hierro', 15, settlement, 'espada_hierro') },
      { label: `🗡️ Comprar Hoja Corta (+4 ⚔️) — ${priceTag(10)} 💰${stockTag('hoja_corta')}`, run: () => buyShopWithRep('hoja_corta', 10, settlement, 'hoja_corta') },
      { label: `🪓 Comprar Hacha de Hierro (+7 🪓) — ${priceTag(16)} 💰${stockTag('hacha_hierro')}`, run: () => buyShopWithRep('hacha_hierro', 16, settlement, 'hacha_hierro') },
      { label: `🔩 Comprar Lingote de Hierro — ${priceTag(11)} 💰${stockTag('lingote_hierro')}`, run: () => buyShopWithRep('lingote_hierro', 11, settlement, 'lingote_hierro') },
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
      }] : []),
      ...(!state.player.knownRecipes?.includes('hoja_corta') ? [{
        label: '📖 Aprender Receta: Hoja Corta — 8 💰',
        run: () => {
          if (state.inventory.gold < 8) return { ok: false, msg: 'Necesitás 8 monedas de oro.' };
          state.inventory.gold -= 8;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('hoja_corta')) state.player.knownRecipes.push('hoja_corta');
          return { ok: true, msg: '¡Receta aprendida! Ya podés fabricarla desde 🔨 Crafteo.' };
        }
      }] : []),
      ...(!state.player.knownRecipes?.includes('hacha_hierro') ? [{
        label: '📖 Aprender Receta: Hacha de Hierro — 16 💰',
        run: () => {
          if (state.inventory.gold < 16) return { ok: false, msg: 'Necesitás 16 monedas de oro.' };
          state.inventory.gold -= 16;
          ensurePlayerSkills(state.player);
          if (!state.player.knownRecipes.includes('hacha_hierro')) state.player.knownRecipes.push('hacha_hierro');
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
    descEl.textContent = `Acero de montaña forjado bajo tierra. Enseño el oficio de Herrería: fundir mineral en lingotes de hierro y acero enano, forjar la armadura pesada de placas del tanque (coraza, yelmo, grebas, botas y escudo) y sus armas pesadas de acero enano: hacha y martillo de guerra, espada de acero enano, ballesta enana y el báculo rúnico. Al final, las placas y las armas de Escama de Dragón (espada de escamas y mazo de dragón, con escamas de la Montaña de Dragones). Compro trofeos, piedras y metales.${ecoLine}`;
    const dSmithIds = ['madera', 'piedra', 'mineral_hierro', 'hierro_enano', 'piel_lobo', 'colmillo', 'hacha_orca'];
    const brokkHerreria = [
      { id: 'fundir_hierro', name: 'Fundir Lingote de Hierro', price: 6 },
      { id: 'fundir_acero_enano', name: 'Fundir Acero Enano', price: 12 },
      { id: 'coraza_placas', name: 'Coraza de Placas', price: 30 },
      { id: 'yelmo_placas', name: 'Yelmo de Placas', price: 20 },
      { id: 'grebas_placas', name: 'Grebas de Placas', price: 22 },
      { id: 'escudo_placas', name: 'Escudo de Placas', price: 20 },
      { id: 'botas_placas', name: 'Botas de Placas', price: 18 },
      { id: 'coraza_escama', name: 'Coraza de Escama de Dragón', price: 84 },
      { id: 'yelmo_escama', name: 'Yelmo de Escama de Dragón', price: 56 },
      { id: 'grebas_escama', name: 'Grebas de Escama de Dragón', price: 60 },
      { id: 'escudo_escama', name: 'Escudo de Escama de Dragón', price: 56 },
      { id: 'botas_escama', name: 'Botas de Escama de Dragón', price: 48 },
      { id: 'hacha_acero_enano', name: 'Hacha de Acero Enano', price: 34 },
      { id: 'martillo_enano', name: 'Martillo de Guerra Enano', price: 38 },
      { id: 'espada_acero_enano', name: 'Espada de Acero Enano', price: 32 },
      { id: 'baculo_runico', name: 'Báculo Rúnico', price: 32 },
      { id: 'ballesta_enana', name: 'Ballesta Enana', price: 36 },
      { id: 'espada_escama', name: 'Espada de Escamas de Dragón', price: 64 },
      { id: 'maza_dragon', name: 'Mazo de Dragón', price: 66 }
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
      { label: `⚔️ Comprar Espada de Acero Enano (+10 ⚔️) — ${priceTag(110)} 💰${stockTag('espada_acero_enano')}`, run: () => buyShopWithRep('espada_acero_enano', 110, settlement, 'espada_acero_enano') },
      { label: `🔮 Comprar Báculo Rúnico (+10 ✨) — ${priceTag(110)} 💰${stockTag('baculo_runico')}`, run: () => buyShopWithRep('baculo_runico', 110, settlement, 'baculo_runico') },
      { label: `🏹 Comprar Ballesta Enana (+11 🏹) — ${priceTag(120)} 💰${stockTag('ballesta_enana')}`, run: () => buyShopWithRep('ballesta_enana', 120, settlement, 'ballesta_enana') },
      { label: `⚔️ Comprar Espada de Escamas de Dragón (+15 ⚔️) — ${priceTag(190)} 💰${stockTag('espada_escama')}`, run: () => buyShopWithRep('espada_escama', 190, settlement, 'espada_escama') },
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
    descEl.textContent = `Hierbas del bosque antiguo, néctar dorado, varas de druida y báculos de mago, y el oficio Textil: enseño a hilar algodón y lino, tejer telas y coser vestiduras de mago, hasta el set de Seda de Araña, el Manto de Escama de Dragón y el Báculo de Dragón. Compro bayas, hongos, juncos, carne, algodón, lino y seda de araña.${ecoLine}`;
    const elfAlchIds = ['bayas', 'hongo', 'junco', 'carne', 'algodon', 'lino', 'seda_arana'];
    const sylvaTextil = [
      { id: 'fibra_algodon', name: 'Hilado de Algodón', price: 6 },
      { id: 'fibra_lino', name: 'Hilado de Lino', price: 6 },
      { id: 'tela_algodon', name: 'Tejido de Algodón', price: 10 },
      { id: 'tela_lino', name: 'Tejido de Lino', price: 10 },
      { id: 'tunica_lino', name: 'Túnica de Lino', price: 24 },
      { id: 'capucha_lino', name: 'Capucha de Lino', price: 16 },
      { id: 'pantalon_lino', name: 'Pantalón de Lino', price: 18 },
      { id: 'botas_lino', name: 'Botas de Lino', price: 14 },
      { id: 'tunica_seda', name: 'Túnica de Seda de Araña', price: 40 },
      { id: 'capucha_seda', name: 'Capucha de Seda de Araña', price: 28 },
      { id: 'pantalon_seda', name: 'Pantalón de Seda de Araña', price: 32 },
      { id: 'botas_seda', name: 'Botas de Seda de Araña', price: 24 },
      { id: 'tunica_escama', name: 'Manto de Escama de Dragón', price: 76 },
      { id: 'capucha_escama', name: 'Capucha de Escama de Dragón', price: 52 },
      { id: 'pantalon_escama', name: 'Pantalón de Escama de Dragón', price: 58 },
      { id: 'botas_escama_tela', name: 'Botas de Tela de Escama de Dragón', price: 46 }
    ];
    const sylvaArmas = [
      { id: 'vara_lianas', name: 'Vara de Lianas', price: 16 },
      { id: 'baculo_plata', name: 'Báculo de Hoja de Plata', price: 18 },
      { id: 'vara_musgo', name: 'Vara de Musgo', price: 24 },
      { id: 'baculo_dragon', name: 'Báculo de Dragón', price: 58 }
    ];
    const prev = getDynamicSellPreview(state.inventory, elfAlchIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender hierbas / carne (sin stock)';
    actions = [
      { label: `🧪 Comprar Poción de Vida (+40 ❤️) — ${priceTag(10)} 💰${stockTag('pocion_vida')}`, run: () => buyShopWithRep('pocion_vida', 10, settlement, 'pocion_vida') },
      { label: `🍯 Comprar Néctar Élfico (+45 ❤️) — ${priceTag(11)} 💰${stockTag('nectar_elfico')}`, run: () => buyShopWithRep('nectar_elfico', 11, settlement, 'nectar_elfico') },
      { label: `🌿 Comprar Vara de Savia (Druida, +3 🌿) — ${priceTag(12)} 💰${stockTag('vara_savia')}`, run: () => buyShopWithRep('vara_savia', 12, settlement, 'vara_savia') },
      { label: `🌿 Comprar Vara de Lianas (Druida, +7 🌿) — ${priceTag(22)} 💰${stockTag('vara_lianas')}`, run: () => buyShopWithRep('vara_lianas', 22, settlement, 'vara_lianas') },
      { label: `🔮 Comprar Báculo de Hoja de Plata (Mago, +7 ✨) — ${priceTag(24)} 💰${stockTag('baculo_plata')}`, run: () => buyShopWithRep('baculo_plata', 24, settlement, 'baculo_plata') },
      { label: `🌿 Comprar Vara de Musgo (Druida, +10 🌿) — ${priceTag(30)} 💰${stockTag('vara_musgo')}`, run: () => buyShopWithRep('vara_musgo', 30, settlement, 'vara_musgo') },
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
      })),
      ...sylvaArmas.filter(t => !state.player.knownRecipes?.includes(t.id)).map(t => ({
        label: `🌿 Aprender Receta: ${t.name} — ${t.price} 💰`,
        run: () => {
          ensurePlayerSkills(state.player);
          if (state.player.knownRecipes.includes(t.id)) return { ok: false, msg: 'Ya conocés esa receta.' };
          if (state.inventory.gold < t.price) return { ok: false, msg: `Necesitás ${t.price} monedas de oro.` };
          state.inventory.gold -= t.price;
          state.player.knownRecipes.push(t.id);
          return { ok: true, msg: `¡Receta aprendida: ${t.name}! Ya podés fabricarla desde 🔨 Crafteo → 🧪 Alquimia.` };
        }
      }))
    ];
  } else if (npc.id === 'npc_elf_smith') {
    descEl.textContent = `Arcos de madera viva, capas tejidas con hojas y el oficio Curtiembre: enseño a curtir pieles con corteza y a coser la armadura de cuero del arquero, hasta el set de Cuero de Oso, el Cuero de Dragón y el Arco de Dragón. Compro madera, juncos, pieles de lobo, jabalí, yacaré y oso, corteza y plumas.${ecoLine}`;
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
      { id: 'botas_cuero_ref', name: 'Botas de Cuero Reforzadas', price: 16 },
      { id: 'coleto_oso', name: 'Coleto de Cuero de Oso', price: 44 },
      { id: 'capucha_oso', name: 'Capucha de Cuero de Oso', price: 26 },
      { id: 'grebas_oso', name: 'Grebas de Cuero de Oso', price: 32 },
      { id: 'botas_oso', name: 'Botas de Cuero de Oso', price: 24 },
      { id: 'coleto_escama', name: 'Coleto de Cuero de Dragón', price: 80 },
      { id: 'capucha_escama_cuero', name: 'Capucha de Cuero de Dragón', price: 52 },
      { id: 'grebas_escama_cuero', name: 'Grebas de Cuero de Dragón', price: 58 },
      { id: 'botas_escama_cuero', name: 'Botas de Cuero de Dragón', price: 46 },
      { id: 'arco_dragon', name: 'Arco de Dragón', price: 60 }
    ];
    const prev = getDynamicSellPreview(state.inventory, elfSmithIds, settlement, repInfo.rank.sellMult);
    const bonusTxt = prev.bonusNotes.length ? ` [${prev.bonusNotes.join(', ')}]` : '';
    const sellLabel = prev.totalGold > 0
      ? `💰 Vender (${prev.parts.join(', ')}) → +${prev.totalGold} 💰${bonusTxt}`
      : '💰 Vender materiales / caza (sin stock)';
    actions = [
      { label: `🏹 Comprar Flechas (×10) — ${priceTag(6)} 💰`, run: () => buyArrowBundle(priceTag(6)) },
      { label: `🏹 Comprar Arco Corto (+5 🏹) — ${priceTag(10)} 💰${stockTag('arco_corto')}`, run: () => buyShopWithRep('arco_corto', 10, settlement, 'arco_corto') },
      { label: `🏹 Comprar Arco Élfico (+10 🏹) — ${priceTag(22)} 💰${stockTag('arco_elfico')}`, run: () => buyShopWithRep('arco_elfico', 22, settlement, 'arco_elfico') },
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
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — 4 💰${stockTag('pan')}`, run: () => buyFromSettlementShop(state.inventory, 'pan', 4, settlement, 'pan', state.player) },
      { label: `🍯 Comprar Néctar Élfico (+45 ❤️) — 11 💰${stockTag('nectar_elfico')}`, run: () => buyFromSettlementShop(state.inventory, 'nectar_elfico', 11, settlement, 'nectar_elfico', state.player) },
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
      { label: `🍞 Comprar Pan de Trigo (+25 ❤️) — 4 💰${stockTag('pan')}`, run: () => buyFromSettlementShop(state.inventory, 'pan', 4, settlement, 'pan', state.player) },
      { label: `🧪 Comprar Poción de Vida (+40 ❤️) — 10 💰${stockTag('pocion_vida')}`, run: () => buyFromSettlementShop(state.inventory, 'pocion_vida', 10, settlement, 'pocion_vida', state.player) },
      { label: `🛡️ Comprar Escudo de Madera (+1 🛡️) — ${priceTag(16)} 💰${stockTag('escudo_madera')}`, run: () => buyShopWithRep('escudo_madera', 16, settlement, 'escudo_madera') },
      { label: `🏹 Comprar Arco Corto (+5 🏹) — ${priceTag(10)} 💰${stockTag('arco_corto')}`, run: () => buyShopWithRep('arco_corto', 10, settlement, 'arco_corto') },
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
    const stored = getCallableMounts(state);
    const horses = state.mounts.owned.filter(m => m.kind === 'horse').length;
    descEl.textContent = `Caballeriza El Herradero: vendo caballos zaino ensillados (${horseSpec.price} 💰), guardo tu montura en el establo, la llamo cuando la necesitás y le instalo herraduras o manta. Las mejores monturas —caballo salvaje, camello y araña gigante— se doman en el campo con señuelos. De las especiales (🐺 lobo negro, 🐻 oso de las cumbres, 🐐 cabra montesa y 🦌 ciervo blanco) no vendo ninguna: cada una vive en un solo lugar del mundo. Preguntame y te digo cómo llegar.`;
    actions = [
      {
        label: `${horses === 0 ? '🐎 Comprar Caballo zaino ensillado' : '🐎 Comprar otro Caballo zaino'} — ${horseSpec.price} 💰`,
        run: () => buyStableHorse(state, getActiveLayout())
      },
      // Pistas de las monturas especiales (hoja de ruta, sección C, punto 13): al preguntar,
      // Ramón cuenta dónde vive cada una y queda anotado en 🐎 Monturas.
      {
        label: '🗺️ Preguntar por las monturas especiales (dónde vive cada una)',
        run: () => {
          const fresh = markAllMountSitesAsked(state);
          const lines = MOUNT_SITES.map(site => `${site.icon} ${site.name}: ${mountSiteHint(site)}`).join('\n\n');
          if (fresh.length) {
            addLog(`🗺️ Ramón te contó cómo llegar a ${fresh.length === 1 ? 'la montura especial' : `las ${fresh.length} monturas especiales`}.`, 'info');
            persistGameQuietly();
          }
          return { ok: true, msg: `«${lines}»\n\nCada lugar queda marcado en tu minimapa cuando llegás.` };
        }
      },
      // Montar desde el mismo mostrador: al comprar o llamar a la montura queda al lado y
      // el botón aparece acá, sin tener que buscarlo en la esquina ni en la píldora.
      ...(active && active.where === 'out' ? [{
        label: `🐎 Montar a ${active.name} ahora`,
        run: () => {
          if (isMountSpooked(active)) return { ok: false, msg: `${active.name} está agitado: esperá ${spookSecondsLeft(active)} s para volver a montarlo.` };
          const rc = canRideHere(state, getActiveLayout());
          if (!rc.ok) return { ok: false, msg: rc.reason };
          state.mounts.riding = true;
          active.where = 'ridden';
          active.tx = state.player.x;
          active.ty = state.player.y;
          const f = getMountSpeedFactor(state, playerOnOpenWater(), playerMountTerrain());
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
      ...(active ? [{ label: `🏠 Guardar a ${active.name} en ${getMountStoreDest(state, active).dest === 'corral' ? 'tu corral de pasto' : getMountStoreDest(state, active).dest === 'den' ? 'tu criadero' : getMountStoreDest(state, active).dest === 'laguna' ? 'tu laguna' : 'la caballeriza'}`, run: () => storeActiveMount(state) }] : []),
      ...stored.map(m => ({
        label: active
          ? `🔄 Cambiar a ${m.name} (${describeMountUpgrades(m)}) — ${m.where === 'corral' ? 'lo saca de tu corral' : m.where === 'den' ? 'lo saca de tu criadero' : m.where === 'laguna' ? 'lo saca de tu laguna' : 'sale de la caballeriza'} y guarda a ${active.name}`
          : `${m.where === 'corral' ? '🏝️' : m.where === 'laguna' ? '💧' : m.where === 'den' ? '🕸️' : '📣'} Llamar a ${m.name} (${describeMountUpgrades(m)})${m.where === 'corral' ? ' desde tu corral de pasto' : m.where === 'laguna' ? ' desde tu laguna' : m.where === 'den' ? ' desde tu criadero' : ''}`,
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
          msg: 'Herí a un caballo salvaje (praderas y campos cerca de Puerto Alba), a un camello (sabana/desierto), a una araña gigante (bosques oscuros y cuevas) a un lobo negro (claro escondido de la taiga, junto al Lago Negro), a un oso de las cumbres (cubil de Pico de Hierro), a una cabra montesa (Risco de la Cabra, roca alta al norte de Forja Alta) o a un ciervo blanco (Claro del Ciervo Blanco, al final del sendero que sale de la orilla sur del Lago Espejo, en Lórien: es arisco, se cansa de tanto correr y se doma con Néctar Élfico) hasta que quede agotado (≈35% de vida) y usá el botón 🪢 con el Lazo de Cuero (Curtiembre) o el Cebo de Grano (Cocina) en la mochila. También necesitás una Montura de Cuero para ensillarlo. El porcentaje se ve sobre la criatura y antes de gastar el señuelo. Si el señuelo falla, la criatura se zafa y recupera fuerzas, pero cada fallo sobre la misma criatura suma +10% al próximo intento (hasta 95%). Si no sabés dónde vive una montura especial, preguntame: te doy la pista y cuando llegás al lugar queda marcado en tu minimapa.'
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
      { label: `🏹 Comprar Arco Élfico (+10 ⚔️) — ${priceTag(22)} 💰${stockTag('arco_elfico')}`, run: () => buyShopWithRep('arco_elfico', 22, settlement, 'arco_elfico') },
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
          label: `⛵ ${r.icon} ${r.name}${r.inland ? ' · expedición' : ''} (${r.hours}h · ${r.cost} 💰)${visited ? ' ✓' : ''}`,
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
    descEl.textContent = state.anchoredShip?.inland
      ? `Tu velero está anclado en la orilla de ${state.anchoredShip?.routeName || 'el lago'}. Podés zarpar de vuelta a Puerto Alba.`
      : `Tu velero está anclado frente a ${state.anchoredShip?.routeName || 'la costa'}. Podés zarpar de vuelta a Puerto Alba.`;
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
/* Dónde queda clavada la cabra montesa al bajarte en roca alta: en la roca de al lado
   (si hay) o en tu misma casilla. Desde ahí podés moverte a 3 pasos a su alrededor. */
function findClimbRockParkSpot() {
  const px = state.player.x;
  const py = state.player.y;
  const offs = [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  for (const [dx, dy] of offs) {
    const c = metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, (px + dx) * TILE_METERS, -(py + dy) * TILE_METERS);
    const t = sampleLocalTile(c.lat, c.lon);
    if (tileIsHighRock(t) && t.walkable) return { tx: px + dx, ty: py + dy };
  }
  return { tx: px, ty: py };
}
function dismountActiveMount(townLayout = null) {
  const m = getActiveMount(state);
  const onRock = isClimbMount(m) && playerOnHighRock();
  state.mounts.riding = false;
  if (!m) return null;
  const spot = onRock ? findClimbRockParkSpot() : findMountSpotNear(state, townLayout);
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
    if (isSwimMount(m) && playerOnOpenWater()) {
      return { kind: 'dismount', mount: m, icon: '🌊', title: `Nadando con ${m.name} — en el agua no se desmonta: nadá hasta la orilla` };
    }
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
    const hasLure = getItemCount(state.inventory.bag, def.lure) > 0;
    const hasNectar = !!(def.nectar && getItemCount(state.inventory.bag, def.nectar) > 0);
    if (!hasLure && !hasNectar) continue;
    const d = Math.hypot(a.tx - state.player.x, a.ty - state.player.y);
    if (d <= bestD) { bestD = d; best = { animal: a, def, hasLure }; }
  }
  if (best) {
    const lureName = ITEMS[best.def.lure] ? ITEMS[best.def.lure].name : best.def.lure;
    const nectarName = best.def.nectar && ITEMS[best.def.nectar] ? ITEMS[best.def.nectar].name : best.def.nectar;
    const info = captureChanceInfo(best.animal, best.def);
    const title = best.hasLure
      ? `Usar ${lureName} en ${faunaName(best.animal)} — ${describeCaptureChance(info)} de captura`
      : `Ofrecer ${nectarName} a ${faunaName(best.animal)} — ${describeCaptureChance(info)} de captura`;
    return { kind: 'capture', animal: best.animal, def: best.def, icon: '🪢', title, pct: info.pct, nectar: best.def.nectar || null };
  }
  const active = getActiveMount(state);
  if (active && active.where === 'out') {
    const d = Math.hypot(active.tx - state.player.x, active.ty - state.player.y);
    // En roca alta la cabra montesa te espera clavada donde la dejaste: se vuelve a montar desde cualquier casilla del radio (3 pasos).
    const reach = (isClimbMount(active) && playerOnHighRock()) ? 3.1 : 1.9;
    if (d <= reach) {
      const rc = canRideHere(state, townLayout);
      if (isMountSpooked(active)) {
        return { kind: 'mount', mount: active, icon: '🐺', title: `${active.name} está agitado: esperá ${spookSecondsLeft(active)} s para volver a montarlo` };
      }
      return { kind: 'mount', mount: active, icon: '🐎', title: rc.ok ? `Montar a ${active.name}` : rc.reason };
    }
  }
  if (!active) {
    const stored = getCallableMounts(state);
    if (stored.length) return { kind: 'call', mount: stored[0], icon: '📣', title: `Llamar a ${stored[0].name} ${stored[0].where === 'corral' ? 'desde tu corral de pasto' : stored[0].where === 'den' ? 'desde tu criadero' : stored[0].where === 'laguna' ? 'desde tu laguna' : 'desde la caballeriza'}` };
  }
  return null;
}

function performMountAction(act, townLayout = null) {
  if (!act) return;
  if (act.kind === 'dismount') {
    if (playerOnOpenWater()) {
      warnCannotLeaveWater();
      return;
    }
    const m = dismountActiveMount(townLayout);
    addLog(`Te bajaste de ${m ? m.name : 'la montura'}.`, 'info');
    showToast('🐎 Desmontaste');
    persistGameQuietly();
    render();
    return;
  }
  if (act.kind === 'mount') {
    if (isMountSpooked(act.mount)) {
      const msg = `🐺 ${act.mount.name} está agitado: esperá ${spookSecondsLeft(act.mount)} s para volver a montarlo.`;
      addLog(msg, 'warn');
      showToast(msg);
      return;
    }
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
    const f = getMountSpeedFactor(state, false, playerMountTerrain());
    spawnFloatingText(`🐎 ×${f.toFixed(2)}`, '#fbbf24');
    addLog(`Montaste a ${act.mount.name}: velocidad ×${f.toFixed(2)} (${describeMountUpgrades(act.mount)}).`, 'info');
    showToast(`🐎 Montado: ${act.mount.name} · ×${f.toFixed(2)}`);
    persistGameQuietly();
    render();
    return;
  }
  if (act.kind === 'call') {
    if (climbMountBlocksStore()) {
      warnClimbMountOnRock();
      return;
    }
    if (playerOnOpenWater()) {
      const msg = 'Estás en el agua: no podés cambiar de montura acá. Seguí con el cuellilargo hasta la orilla.';
      addLog(msg, 'warn');
      showToast('🌊 Nadá hasta la orilla para cambiar de montura');
      return;
    }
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
    if (act.def.nectar) { openTameModal(act.animal); return; }
    performCaptureAttempt(act.animal, act.def, townLayout);
  }
}

/* Intenta la captura con el señuelo (lazo de cuero) y la montura de cuero. Devuelve el resultado. */
function performCaptureAttempt(a, def, townLayout = null) {
  {
    const res = attemptCapture(state, a, def);
    if (res.ok && res.captured) {
      captureFaunaAnimal(a);
      if (res.mount) {
        const spot = findMountSpotNear(state, townLayout);
        res.mount.tx = spot.tx;
        res.mount.ty = spot.ty;
      }
      spawnFloatingText(`🪢 ¡${res.mount ? res.mount.name : 'Montura'}!`, '#fde047');
      addLog(res.msg, 'look');
      showToast(`¡Capturaste ${res.mount ? res.mount.name : 'la criatura'}!`);
    } else {
      // Falló el señuelo: la criatura se recompone (recupera vida) y sale disparada.
      a.hp = Math.min(a.maxHp, a.hp + Math.max(1, Math.round(a.maxHp * 0.3)));
      a.exhaustedAt = 0;
      a.exhausted = false;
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
      showToast(`El señuelo falló (${res.pct}%): se zafó, pero el próximo intento tiene más chance (${res.nextInfo ? res.nextInfo.pct : res.pct}%)`);
    }
    persistGameQuietly();
    renderInventoryUI();
    render();
    return res;
  }
}

/* ---------- Doma de criaturas ariscas (Ciervo blanco): ofrecer Néctar Élfico y tirar el lazo ---------- */
let tameAnimal = null;
function openTameModal(animal) {
  const el = document.getElementById('tameModal');
  if (!el) return;
  tameAnimal = animal;
  document.querySelectorAll('.modal-backdrop.open').forEach(o => o.classList.remove('open'));
  el.classList.add('open');
  renderTameModal();
}
function closeTameModal() {
  const el = document.getElementById('tameModal');
  if (el) el.classList.remove('open');
  tameAnimal = null;
}
function renderTameModal() {
  const a = tameAnimal;
  if (!a || a.hp <= 0) { closeTameModal(); return; }
  const def = getCaptureDef(a.species);
  if (!def || !def.nectar) { closeTameModal(); return; }
  const titleEl = document.getElementById('tameTitle');
  const hintEl = document.getElementById('tameHint');
  const statusEl = document.getElementById('tameStatus');
  const chanceEl = document.getElementById('tameChance');
  const btnLure = document.getElementById('btnTameLure');
  const btnNectar = document.getElementById('btnTameNectar');
  if (!statusEl || !chanceEl || !btnLure || !btnNectar) return;
  const name = faunaName(a);
  const info = captureChanceInfo(a, def);
  const lureDef = ITEMS[def.lure];
  const lureName = lureDef ? lureDef.name : def.lure;
  const mountDef = ITEMS[def.mountItem];
  const mountName = mountDef ? mountDef.name : def.mountItem;
  const nectarDef = ITEMS[def.nectar];
  const nectarName = nectarDef ? nectarDef.name : def.nectar;
  const lures = getItemCount(state.inventory.bag, def.lure);
  const mounts = getItemCount(state.inventory.bag, def.mountItem);
  const nectars = getItemCount(state.inventory.bag, def.nectar);
  const maxN = Math.max(1, Math.floor(def.nectarMax || 0));
  const offered = Math.min(maxN, Math.max(0, Math.floor(a.nectarOffered || 0)));
  const ratio = a.maxHp > 0 ? a.hp / a.maxHp : 0;
  const exhausted = !!(a.exhausted || ratio <= (def.exhaustedRatio || 0.3) + 1e-9);
  const pctLure = Math.round((def.baseChance || 0.2) * 100);
  const pctNectar = Math.round((def.nectarBonus || 0) * 100);
  const pctHp = Math.round((def.hpBonus || 0) * (1 - ratio) * 100);
  if (titleEl) titleEl.textContent = `🦌 Domar al ${name}`;
  if (hintEl) hintEl.textContent = `Seguilo hasta que se canse: agotado se deja acercar. Ofrecele ${nectarName} para ganar su confianza y, cuando esté listo, tirale el ${lureName}.`;
  statusEl.innerHTML = `
    <div class="base-line"><strong>${exhausted ? '😮‍💨 Está agotado' : '🏃 Todavía está fresco'}</strong> — vida ${Math.max(0, Math.round(a.hp))}/${Math.round(a.maxHp)} (${Math.round(ratio * 100)} %)</div>
    <div class="base-line">${exhausted ? 'Es el momento de acercarse: ya no puede huir.' : 'Corrélo hasta que baje al 30 % de su vida para poder tirarle el lazo.'}</div>
    <div class="base-line">🍯 ${nectarName}: ${nectars} en la mochila · confianza ${offered}/${maxN}</div>
    <div class="base-line">🪢 ${lureName}: ${lures} · 🐎 ${mountName}: ${mounts}</div>`;
  chanceEl.innerHTML = `<strong>${describeCaptureChance(info)}</strong>
    <div class="tame-break">Cada néctar suma +${pctNectar} % · tope 95 %${info.capped ? ' (alcanzado)' : ''}</div>`;
  btnNectar.textContent = `🍯 Ofrecer ${nectarName} (+${pctNectar} %)`;
  const nectarBlocked = nectars <= 0 ? `Sin ${nectarName} en la mochila (se compra en Lórien)` : (offered >= maxN ? 'Ya está saciado: no quiere más néctar' : '');
  btnNectar.disabled = !exhausted || !!nectarBlocked;
  btnNectar.title = nectarBlocked || (exhausted ? '' : 'Primero agotalo');
  const lureBlocked = lures <= 0 ? `Necesitás ${lureName}` : (mounts <= 0 ? `Necesitás ${mountName}` : '');
  btnLure.disabled = !exhausted || !!lureBlocked;
  btnLure.title = lureBlocked || (exhausted ? '' : 'Primero agotalo');
  if (!exhausted) {
    chanceEl.innerHTML += `<div class="tame-break">⚠️ Solo se puede intentar cuando está agotado.</div>`;
  } else if (lureBlocked) {
    chanceEl.innerHTML += `<div class="tame-break">⚠️ ${lureBlocked} para tirarle el lazo.</div>`;
  }
}
document.getElementById('btnTameLure')?.addEventListener('click', () => {
  const a = tameAnimal;
  if (!a) return;
  const def = getCaptureDef(a.species);
  if (!def) return;
  performCaptureAttempt(a, def, getActiveLayout());
  closeTameModal();
});
document.getElementById('btnTameNectar')?.addEventListener('click', () => {
  const a = tameAnimal;
  if (!a) return;
  const def = getCaptureDef(a.species);
  if (!def) return;
  const res = offerNectar(state, a, def);
  addLog(res.msg, res.ok ? 'look' : 'warn');
  showToast(res.ok ? `🍯 ${res.offered}/${res.max} néctar · ${res.info ? res.info.pct : 0}% de captura` : res.msg);
  if (res.ok) {
    spawnFloatingText(`🍯 +${Math.round((def.nectarBonus || 0) * 100)}%`, '#fde047');
    persistGameQuietly();
    renderInventoryUI();
    render();
  }
  renderTameModal();
});
document.getElementById('btnCloseTame')?.addEventListener('click', () => closeTameModal());
document.getElementById('tameModal')?.addEventListener('click', (e) => { if (e.target === e.currentTarget) closeTameModal(); });

/* ---------- Base propia — Fase 1: campamento (carpa, fogata y baúl) + piedra de retorno ---------- */
function basePlaceCoords(tx, ty) {
  return metersToLatLon(state.localOrigin.lat, state.localOrigin.lon, tx * TILE_METERS, -ty * TILE_METERS);
}
// Distancia del jugador al baúl o a la fogata del campamento (Infinity si no hay base).
function getBaseDistanceTo(kind) {
  const tiles = getBaseTiles(state.base, state.localOrigin);
  if (!tiles) return Infinity;
  const t = tiles[kind] || tiles.fire;
  return Math.hypot(t.tx - state.player.x, t.ty - state.player.y);
}
// ¿Se puede armar el campamento en la casilla donde está parado el jugador?
function getBasePlaceCheck() {
  const px = Math.round(state.player.x);
  const py = Math.round(state.player.y);
  const tiles = [
    { tx: px, ty: py },
    { tx: px + BASE_TENT_OFFSET.dx, ty: py + BASE_TENT_OFFSET.dy },
    { tx: px + BASE_CHEST_OFFSET.dx, ty: py + BASE_CHEST_OFFSET.dy }
  ];
  const layout = state.viewMode === 'local' ? getActiveLayout() : null;
  const pierInfo = getAnchoredPierTiles(state.anchoredShip, state.localOrigin);
  const settlement = getLocalSettlementData(state.localOrigin, state.player.coord.lat, state.player.coord.lon);
  const structSet = new Set(settlement ? settlement.structures.map(s => `${s.tx},${s.ty}`) : []);
  let inTown = false, inEndgame = false, pierNear = false, onStructure = false;
  const infoTiles = tiles.map(t => {
    const c = basePlaceCoords(t.tx, t.ty);
    const key = `${t.tx},${t.ty}`;
    if (layout && layout.tiles.get(key)) inTown = true;
    if (structSet.has(key)) onStructure = true;
    if (pierInfo && pierInfo.tiles.get(key)) pierNear = true;
    if (getEndgameZoneAt(c.lat, c.lon)) inEndgame = true;
    const tile = sampleLocalTile(c.lat, c.lon);
    return { tx: t.tx, ty: t.ty, walkable: tile.walkable, feature: tile.feature };
  });
  let reason = validateBaseSpot({
    viewMode: state.viewMode,
    subFloor: state.player.subFloor || 0,
    inTown,
    inEndgame,
    pierNear,
    tiles: infoTiles
  });
  if (!reason && onStructure) reason = 'Hay construcciones de una aldea acá: buscá un lugar libre en el campo';
  return { reason, tiles: infoTiles };
}
function getBaseContextAction(townLayout = null) {
  if (state.viewMode !== 'local') return null;
  if (isRidingMount(state)) return null;
  if ((state.player.subFloor || 0) !== 0) return null;
  if (townLayout && townLayout.island) return null;
  if (isBaseBuilt(state.base)) {
    const dChest = getBaseDistanceTo('chest');
    const dFire = getBaseDistanceTo('fire');
    if (dChest <= BASE_INTERACT_RANGE && dChest <= dFire) {
      return { kind: 'chest', icon: '🧰', title: 'Abrir el baúl del campamento' };
    }
    if (dFire <= BASE_INTERACT_RANGE) {
      const charges = getReturnStoneCharges(state.base.stone, state.totalMinutes, islandStoneActive());
      return { kind: 'campfire', icon: '🏕️', title: `Fogata del campamento: recargar la piedra de retorno (${charges}/${BASE_STONE_MAX_CHARGES})` };
    }
    return null;
  }
  if (getItemCount(state.inventory.bag, 'kit_campamento') > 0 && !getBasePlaceCheck().reason) {
    return { kind: 'build', icon: '🏕️', title: 'Armar el campamento acá (carpa, fogata y baúl)' };
  }
  return null;
}
function performBaseAction(act) {
  if (!act) return;
  if (act.kind === 'build') { tryBuildBaseHere(); return; }
  if (act.kind === 'chest') { openStorageModal('base'); return; }
  if (act.kind === 'campfire') {
    const res = rechargeReturnStone(state.base.stone, state.totalMinutes, islandStoneActive(), 'Todavía no tenés campamento');
    showToast(res.msg);
    addLog(res.msg, 'info');
    spawnFloatingText('🧿 Piedra de retorno', '#fbbf24');
    persistGameQuietly();
    openBaseModal();
    render();
  }
}
function tryBuildBaseHere() {
  if (state.viewMode !== 'local') {
    showToast('Entrá al campo (vista local) para armar el campamento');
    return false;
  }
  if (getItemCount(state.inventory.bag, 'kit_campamento') <= 0) {
    showToast('Necesitás un 🏕️ Kit de Campamento (Crafteo → 🏕️ Base)');
    return false;
  }
  if (isBaseBuilt(state.base) && baseChestUsed(state.base) > 0) {
    showToast('Vaciá el baúl antes de mover el campamento');
    return false;
  }
  const check = getBasePlaceCheck();
  if (check.reason) {
    showToast(check.reason);
    addLog(check.reason, 'warn');
    return false;
  }
  const px = Math.round(state.player.x);
  const py = Math.round(state.player.y);
  const c = basePlaceCoords(px, py);
  const moving = isBaseBuilt(state.base);
  state.base.built = true;
  state.base.lat = c.lat;
  state.base.lon = c.lon;
  state.base.day = state.dayCount || 1;
  removeItem(state.inventory.bag, 'kit_campamento', 1);
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = moving
    ? '🏕️ Campamento movido acá (carpa, fogata y baúl)'
    : '🏕️ ¡Campamento armado! Carpa al norte, fogata en tu casilla y baúl a la derecha';
  showToast(msg);
  addLog(`${msg}. Con ✋ abrís el baúl o tocás la fogata para recargar la piedra de retorno.`, 'info');
  spawnFloatingText('🏕️ Campamento', '#fbbf24');
  return true;
}
// Viaje con la piedra de retorno: gasta 1 carga y te deja en la fogata del campamento.
function travelToBase() {
  if (!isBaseBuilt(state.base)) {
    showToast('Todavía no tenés campamento');
    return false;
  }
  const spend = spendBaseStoneCharge(state.base, state.totalMinutes);
  if (!spend.ok) {
    showToast(spend.msg);
    addLog(spend.msg, 'warn');
    return false;
  }
  ensureLocalViewUI();
  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: state.base.lat, lon: state.base.lon };
  state.selected = { lat: state.base.lat, lon: state.base.lon };
  state.centerLat = state.base.lat;
  state.centerLon = state.base.lon;
  state.player.x = 0;
  state.player.y = 0;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.autoAttack = false;
  state.player.lookTile = null;
  state.player.coord = { lat: state.base.lat, lon: state.base.lon };
  // Llegada: junto a la fogata (sudoeste, para que el cartel del nombre no tape la fogata; si no, al sur).
  for (const [ax, ay] of [[-1, 1], [0, 1], [1, 1]]) {
    const arriveC = basePlaceCoords(ax, ay);
    const arriveTile = sampleLocalTile(arriveC.lat, arriveC.lon);
    if (arriveTile.walkable && arriveTile.feature === 'none') {
      state.player.x = ax;
      state.player.y = ay;
      state.player.coord = { lat: arriveC.lat, lon: arriveC.lon };
      break;
    }
  }
  state.campfire = null;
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
  const msg = `🧿 La piedra de retorno te llevó al campamento (quedan ${spend.charges}/${BASE_STONE_MAX_CHARGES} cargas)`;
  spawnFloatingText('🏕️ Campamento', '#fbbf24');
  addLog(msg + '.', 'info');
  showToast(msg);
  return true;
}
function useReturnStone() {
  // Si ya tenés isla propia, la piedra de retorno pasa a apuntar a la isla.
  if (state.island && state.island.visited) {
    if (isOnIsland()) {
      showToast('Ya estás en tu isla');
      return false;
    }
    const ok = travelToIsland('stone');
    if (ok) closeBaseModal();
    return ok;
  }
  if (!isBaseBuilt(state.base)) {
    showToast('Todavía no tenés isla ni campamento: la piedra de retorno no tiene a dónde llevarte');
    return false;
  }
  if (state.viewMode === 'local' && Math.min(getBaseDistanceTo('fire'), getBaseDistanceTo('chest')) <= 2.5) {
    showToast('Ya estás en el campamento');
    return false;
  }
  const ok = travelToBase();
  if (ok) closeBaseModal();
  return ok;
}

/* ───────────── Isla propia (hoja de ruta, sección D) ───────────── */
function isOnIsland() {
  if (state.viewMode !== 'local') return false;
  return Boolean(getIslandLayout(state.island, state.localOrigin, state.player.coord.lat, state.player.coord.lon, state.player.subFloor || 0, state.totalMinutes));
}
// La piedra de retorno sirve si hay campamento o isla (una vez visitada).
function islandStoneActive() {
  return isBaseBuilt(state.base) || Boolean(state.island && state.island.visited);
}
// Casilla de la isla (lx, ly) → tile relativo al centro de la isla + lat/lon del mundo.
function islandCoords(lx, ly) {
  const tx = lx - ISLAND_ANCHOR.lx;
  const ty = ly - ISLAND_ANCHOR.ly;
  const c = metersToLatLon(ISLAND_LAT, ISLAND_LON, tx * TILE_METERS, -ty * TILE_METERS);
  return { tx, ty, lat: c.lat, lon: c.lon };
}
function placePlayerOnIsland(lx, ly) {
  const c = islandCoords(lx, ly);
  state.player.x = c.tx;
  state.player.y = c.ty;
  state.player.coord = { lat: c.lat, lon: c.lon };
}
// Muelle de Puerto Alba, al lado de Néstor (el barquero).
function getPuertoDockSpot() {
  const puerto = factionState.settlements.find(st => st.id === 'puerto_alba') || factionState.settlements.find(st => st.name === 'Puerto Alba');
  if (!puerto) return null;
  const origin = { lat: puerto.lat, lon: puerto.lon };
  const layout = getTownLayout(factionState.settlements, origin, puerto.lat, puerto.lon, 0);
  if (!layout) return null;
  const tx = layout.anchorTx + 24;
  const ty = layout.anchorTy + 11;
  const c = metersToLatLon(origin.lat, origin.lon, tx * TILE_METERS, -ty * TILE_METERS);
  return { lat: c.lat, lon: c.lon };
}
// Viaje a la isla: en barco con Néstor ('boat') o con la piedra de retorno ('stone', gasta 1 carga).
function travelToIsland(entry = 'boat') {
  if (isOnIsland()) {
    showToast('Ya estás en tu isla');
    return false;
  }
  let spend = null;
  if (entry === 'stone') {
    spend = spendReturnStoneCharge(state.base.stone, state.totalMinutes, true, 'la isla');
    if (!spend.ok) {
      showToast(spend.msg);
      addLog(spend.msg, 'warn');
      return false;
    }
  }
  const firstVisit = !state.island.visited;
  state.island.visited = true;
  ensureLocalViewUI();
  state.anchoredShip = null;
  sendMountBackToStable();
  state.localOrigin = { lat: ISLAND_LAT, lon: ISLAND_LON };
  state.selected = { lat: ISLAND_LAT, lon: ISLAND_LON };
  state.centerLat = ISLAND_LAT;
  state.centerLon = ISLAND_LON;
  state.player.subFloor = 0;
  state.player.walkTarget = null;
  state.compassTarget = null;
  state.player.targetAnimalId = null;
  state.player.autoAttack = false;
  state.player.lookTile = null;
  state.buildMode = false;
  state.buildTarget = null;
  placePlayerOnIsland(ISLAND_ARRIVAL.lx, ISLAND_ARRIVAL.ly);
  state.campfire = null;
  state.lastBiome = sampleLocalTile(state.player.coord.lat, state.player.coord.lon).biome;
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  closeNpcModal();
  lastZoneKey = null;
  let giftTxt = '';
  if (firstVisit && getItemCount(state.inventory.bag, 'piedra_retorno') <= 0) {
    addItem(state.inventory.bag, 'piedra_retorno', 1);
    giftTxt = ' Néstor te regaló una 🧿 piedra de retorno: desde ahora te trae de vuelta a la isla.';
  }
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = entry === 'stone'
    ? `🧿 La piedra de retorno te llevó a tu isla (quedan ${spend.charges}/${BASE_STONE_MAX_CHARGES} cargas)`
    : '⛵ Néstor te cruzó a tu isla';
  spawnFloatingText('🏝️ Tu isla', '#38bdf8');
  addLog(msg + '.' + giftTxt + (firstVisit ? ' Tocá 🔨 Construir para levantar tu casa.' : ''), 'info');
  showToast(firstVisit ? msg + ' · ¡ya es tuya!' : msg);
  return true;
}
// Vuelta en barco desde la isla al muelle de Puerto Alba.
function travelFromIsland() {
  const spot = getPuertoDockSpot();
  if (!spot) {
    showToast('No encontré el muelle de Puerto Alba');
    return false;
  }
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
  state.buildMode = false;
  state.buildTarget = null;
  state.campfire = null;
  state.lastBiome = sampleLocalTile(spot.lat, spot.lon).biome;
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  syncLocalConvoys(true);
  closeNpcModal();
  lastZoneKey = null;
  persistGameQuietly();
  renderInventoryUI();
  render();
  const msg = '⛵ Néstor te dejó en el muelle de Puerto Alba';
  spawnFloatingText('⛵ Puerto Alba', '#38bdf8');
  addLog(msg + '.', 'info');
  showToast(msg);
  return true;
}
/* Acción contextual de la isla: fogata (recargar piedra), baúl o cama (reaparición). */
function getIslandContextAction(townLayout = null) {
  if (state.viewMode !== 'local') return null;
  if (isRidingMount(state)) return null;
  if ((state.player.subFloor || 0) !== 0) return null;
  if (!townLayout || !townLayout.island) return null;
  const px = Math.round(state.player.x);
  const py = Math.round(state.player.y);
  let best = null;
  let bestD = Infinity;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const t = townLayout.tiles.get(`${px + dx},${py + dy}`);
      if (!t || (!t.islandProp && !t.islandPlant && !t.islandCorral && !t.islandDen && !t.islandLaguna)) continue;
      const d = Math.hypot(t.tx - state.player.x, t.ty - state.player.y);
      if (d > ISLAND_INTERACT_RANGE || d >= bestD) continue;
      if (t.islandLaguna) {
        const n = (t.islandLagunaMounts || []).length;
        const h = (t.islandLagunaHatch || []).length;
        const inLaguna = t.islandLaguna === 'w4';
        best = {
          kind: 'island_laguna',
          icon: '💧',
          title: inLaguna
            ? `Laguna (${n}/${ISLAND_LAGUNA_CAPACITY}${h ? ` · ${h} cría${h === 1 ? '' : 's'}` : ''}): abrir 🐎 Monturas`
            : 'Laguna: abrir 🐎 Monturas (guardá tu cuellilargo o poné crías)'
        };
      } else if (t.islandDen) {
        const n = (t.islandDenMounts || []).length;
        const h = (t.islandDenHatch || []).length;
        const inDen = t.islandDen === 'c';
        best = {
          kind: 'island_den',
          icon: '🕸️',
          title: inDen
            ? `Criadero (${n}/${ISLAND_HABITAT_CAPACITY}${h ? ` · ${h} cría${h === 1 ? '' : 's'}` : ''}): abrir 🐎 Monturas`
            : 'Criadero: abrir 🐎 Monturas (guardá tu araña o poné crías)'
        };
      } else if (t.islandCorral) {
        const n = (t.islandCorralMounts || []).length;
        const h = (t.islandCorralHatch || []).length;
        const inCorral = t.islandCorral === 'c';
        best = {
          kind: 'island_corral',
          icon: '🐴',
          title: inCorral
            ? `Corral de pasto (${n}/${ISLAND_CORRAL_CAPACITY}${h ? ` · ${h} cría${h === 1 ? '' : 's'}` : ''}): abrir 🐎 Monturas`
            : 'Corral de pasto: abrir 🐎 Monturas (guardá o llamá a tus monturas)'
        };
      } else if (t.islandPlant && !t.islandProp) {
        const crop = ISLAND_CROPS[t.islandPlant.k];
        if (!crop) continue;
        const st = t.islandPlant.stage;
        best = st >= 2
          ? { kind: 'island_harvest', lx: t.lx, ly: t.ly, icon: '🌾', title: `Cosechar ${crop.name.toLowerCase()} (maduro)` }
          : { kind: 'island_plant_info', lx: t.lx, ly: t.ly, icon: crop.icon, title: `${crop.name} ${ISLAND_CROP_STAGE_NAMES[st]}: todavía crece` };
      } else if (t.islandProp === 'fire') {
        const charges = getReturnStoneCharges(state.base.stone, state.totalMinutes, true);
        best = { kind: 'island_fire', icon: '🔥', title: `Fogata de tu isla: recargar la piedra de retorno (${charges}/${BASE_STONE_MAX_CHARGES})` };
      } else if (t.islandProp === 'chest') {
        best = { kind: 'island_chest', icon: '🧰', title: 'Abrir el baúl de tu isla' };
      } else if (t.islandProp === 'bed') {
        const linked = Boolean(state.player.respawnPoint && state.player.respawnPoint.townId === 'isla_propia');
        best = { kind: 'island_bed', icon: '🛏️', title: linked ? 'Cama de tu isla (ya reaparecés acá)' : 'Dormir en tu cama: reaparecer en la isla' };
      } else if (t.islandProp === 'forge' || t.islandProp === 'loom' || t.islandProp === 'tannery') {
        const f = ISLAND_FURNITURE[t.islandProp];
        best = { kind: 'island_station', station: t.islandProp, trade: f.trade, icon: f.icon, title: `${f.name} de tu isla: fabricar en ${f.tradeName} (estación propia: +5 % de material extra)` };
      } else {
        continue;
      }
      bestD = d;
    }
  }
  return best;
}
function performIslandAction(act) {
  if (!act) return;
  if (act.kind === 'island_harvest') {
    const res = islandHarvestPlant(state.island, state.inventory.bag, act.lx, act.ly, state.totalMinutes);
    if (res.msg) { showToast(res.msg); addLog(res.msg, res.ok ? 'info' : 'look'); }
    if (res.ok) {
      spawnFloatingText('🌾 Cosechado', '#a3e635');
      const gotTxt = (res.got || []).map(([id, q]) => `+${q} ${(ITEMS[id] && ITEMS[id].icon) || '📦'} ${(ITEMS[id] && ITEMS[id].name) || id}`).join(' · ');
      if (gotTxt) addLog(`Obtuviste ${gotTxt}.`, 'info');
      persistGameQuietly();
      renderInventoryUI();
      renderBuildPanel();
    }
    render();
    return;
  }
  if (act.kind === 'island_plant_info') {
    const p = islandPlantAt(state.island, act.lx, act.ly);
    const crop = p ? ISLAND_CROPS[p.k] : null;
    if (crop) {
      const st = islandPlantStageOf(p, state.totalMinutes);
      const leftTxt = st.daysLeft < 1 ? `${st.daysLeft.toFixed(1)} días` : `${Math.ceil(st.daysLeft)} día${Math.ceil(st.daysLeft) === 1 ? '' : 's'}`;
      const msg = `${crop.icon} ${crop.name}: ${ISLAND_CROP_STAGE_NAMES[st.stage]} · madura en ${leftTxt}`;
      showToast(msg);
      addLog(msg + '.', 'look');
    }
    return;
  }
  if (act.kind === 'island_chest') { openStorageModal('island'); return; }
  if (act.kind === 'island_station') { openIslandStation(act.station); return; }
  if (act.kind === 'island_corral') { openMountModal(); return; }
  if (act.kind === 'island_den') { openMountModal(); return; }
  if (act.kind === 'island_laguna') { openMountModal(); return; }
  if (act.kind === 'island_fire') {
    const res = rechargeReturnStone(state.base.stone, state.totalMinutes, true, 'Todavía no tenés fogata en la isla');
    showToast(res.msg);
    addLog(res.msg, 'info');
    if (res.ok !== false) spawnFloatingText('🔥 Piedra de retorno', '#fbbf24');
    persistGameQuietly();
    renderInventoryUI();
    render();
    return;
  }
  if (act.kind === 'island_bed') {
    state.player.respawnPoint = { townId: 'isla_propia', townName: 'Tu isla', lat: ISLAND_LAT, lon: ISLAND_LON, subFloor: 0 };
    spawnFloatingText('🛏️ Isla vinculada', '#fde047');
    showToast('Reaparición vinculada a tu isla: si caés, despertás en la cama');
    addLog('Dormiste en la cama de tu isla: desde ahora, si caés en combate o por veneno, despertás acá.', 'info');
    persistGameQuietly();
    renderInventoryUI();
    render();
  }
}
// Abre la Mochila en la pestaña Crafteo, filtrada al oficio de la estación que tocaste (forja/telar/curtiembre).
function openIslandStation(station) {
  const trade = ISLAND_STATION_TRADES[station];
  const f = ISLAND_FURNITURE[station];
  if (!trade || !f) return;
  closeAllDrawers();
  activeStation = station;
  activeCraftCategory = trade;
  const drawer = document.getElementById('drawerBag');
  if (drawer) {
    drawer.classList.add('open');
    drawer.scrollTop = 0;
  }
  activeDrawer = 'drawerBag';
  document.querySelectorAll('[data-drawer]').forEach(b => b.classList.toggle('active', b.dataset.drawer === 'drawerBag'));
  document.querySelectorAll('#bagSubtabs .subtab-btn').forEach(b => b.classList.toggle('active', b.dataset.subtab === 'subBagCraft'));
  document.querySelectorAll('#drawerBag .subtab-pane').forEach(p => p.classList.toggle('active', p.id === 'subBagCraft'));
  document.querySelectorAll('#craftCatBar [data-craft-cat]').forEach(b => b.classList.toggle('active', b.dataset.craftCat === trade));
  renderInventoryUI();
  spawnFloatingText(`${f.icon} ${f.name}`, '#fbbf24');
  showToast(`${f.icon} ${f.name}: Crafteo de ${f.tradeName} (estación propia: +5 % de material extra)`);
}
/* ───────────── Modo construcción de la isla ───────────── */
const BUILD_TOOL_HELP = {
  floor: 'Piso: tocá una casilla dorada para poner el piso del material elegido. El piso se puede mejorar a piedra o piedra enana.',
  wall: 'Pared: necesita piso en la casilla. La pared solo sube al material del piso que ya tenés ahí.',
  door: 'Puerta: va sobre un piso. Una habitación cerrada siempre necesita una puerta al exterior.',
  window: 'Ventana: va sobre un piso y deja entrar luz; también cuenta como pared.',
  fire: 'Fogata (podés armar una propia, además de la de la cabaña): recarga la piedra de retorno. Va sobre piso libre.',
  chest: 'Baúl (uno propio, además del de la cabaña): 24 espacios, 99 por ítem. Va sobre piso libre.',
  bed: 'Cama (una propia, además de la de la cabaña): si caés, despertás acá. Va sobre piso libre.',
  forge: 'Forja (una propia): fabricás recetas de Herrería tocándola con ✋ y sale 5 % de material extra. Va sobre piso libre.',
  loom: 'Telar (uno propio): tejés recetas de Textil tocándolo con ✋ y sale 5 % de material extra. Va sobre piso libre.',
  tannery: 'Curtiembre (una propia): curtís recetas de Curtiembre tocándola con ✋ y sale 5 % de material extra. Va sobre piso libre.',
  corral: 'Corral de pasto (uno solo): cerco de madera de 3×3 sobre pasto libre del claro, con comedero, bebedero y heno. Va directo sobre el pasto (no necesita piso). Ahí guardás tus monturas herbívoras y sus crías desde 🐎 Monturas.',
  den: 'Criadero (uno solo): 3×3 de piedra oscura con reja, nido, redes y huesos, para monturas NO herbívoras (araña gigante) y sus crías. Va sobre pasto libre del claro (no necesita piso).',
  laguna: 'Laguna (una sola): pileta de 4×4 de agua mansa con orilla de piedras y juncos, para monturas ACUÁTICAS (cuellilargo manso) y sus crías. Va sobre pasto libre del claro (no necesita piso): tocá la casilla de la esquina de arriba a la izquierda.',
  plant: 'Plantar: elegí una semilla o retoño y tocá una casilla de pasto libre (sin piso, muro ni árbol del lugar). Crecen con los días de juego (brote → joven → maduro): con ✋ cosechás las maduras.',
  demolish: 'Demoler: tocá una pieza para sacarla y recuperar el 75 % de lo que costó. También arranca plantas del huerto.'
};
// Semillas del huerto: cuántas hay en la mochila y cuál está elegida en la paleta.
function buildSeedCount(bag) {
  let n = 0;
  for (const k of Object.keys(ISLAND_CROPS)) n += Math.floor(Number(bag[ISLAND_CROPS[k].seed]) || 0);
  return n;
}
function buildSeedItem() {
  const c = ISLAND_CROPS[state.buildSeed];
  return c ? c.seed : null;
}
function buildCostLabel(cost) {
  return Object.entries(cost || {}).map(([id, q]) => `${(ITEMS[id] && ITEMS[id].icon) || '📦'}${q}`).join(' ');
}
function buildToolCost(tool) {
  if (tool === 'demolish') return null;
  if (ISLAND_FURNITURE[tool]) return ISLAND_FURNITURE[tool].cost;
  return islandCost(tool, state.buildMat);
}
function updateBuildButton() {
  const btn = document.getElementById('btnBuild');
  if (!btn) return;
  const show = state.viewMode === 'local' && isOnIsland();
  btn.classList.toggle('hidden', !show);
  btn.classList.toggle('active', Boolean(state.buildMode && show));
  document.getElementById('btnTrophies')?.classList.toggle('hidden', !show);
  const on = Boolean(state.buildMode && show);
  document.getElementById('buildPanel')?.classList.toggle('hidden', !on);
  document.body.classList.toggle('build-mode', on);
}
function setBuildMode(on) {
  const next = Boolean(on) && state.viewMode === 'local' && isOnIsland();
  if (next === Boolean(state.buildMode)) { updateBuildButton(); return; }
  state.buildMode = next;
  state.buildTarget = null;
  state.player.walkTarget = null;
  if (next) closeAllDrawers();
  updateBuildButton();
  if (next) renderBuildPanel();
  showToast(next ? '🔨 Modo construcción: elegí una pieza y tocá una casilla dorada' : 'Saliste del modo construcción');
  render();
}
function setBuildTool(id) {
  if (!ISLAND_TOOLS.some(t => t.id === id)) return;
  state.buildTool = id;
  renderBuildPanel();
  render();
}
function setBuildMat(lv) {
  state.buildMat = Math.max(0, Math.min(2, Math.floor(Number(lv) || 0)));
  renderBuildPanel();
  render();
}
function setBuildSeed(k) {
  if (!ISLAND_CROPS[k]) return;
  state.buildSeed = k;
  renderBuildPanel();
  render();
}
function renderBuildPanel() {
  const panel = document.getElementById('buildPanel');
  if (!panel) return;
  const matsEl = document.getElementById('buildMats');
  const toolsEl = document.getElementById('buildTools');
  const helpEl = document.getElementById('buildHelp');
  const countEl = document.getElementById('buildCount');
  const bag = state.inventory.bag;
  if (matsEl) {
    matsEl.innerHTML = ISLAND_MATERIALS.map(m => `<button type="button" class="build-mat${state.buildMat === m.level ? ' active' : ''}" data-build-mat="${m.level}" aria-pressed="${state.buildMat === m.level ? 'true' : 'false'}">${m.icon} ${m.name}</button>`).join('');
  }
  if (toolsEl) {
    toolsEl.innerHTML = ISLAND_TOOLS.map(t => {
      const isPlant = t.id === 'plant';
      const cost = isPlant ? null : buildToolCost(t.id);
      const seedTotal = isPlant ? buildSeedCount(bag) : 0;
      const afford = t.id === 'demolish' ? true : (isPlant ? seedTotal > 0 : islandCanPay(bag, cost));
      const costTxt = t.id === 'demolish' ? '↩ 75%' : (isPlant ? `${seedTotal} 🌱` : buildCostLabel(cost));
      return `<button type="button" class="build-tool${state.buildTool === t.id ? ' active' : ''}${afford ? '' : ' cant'}" data-build-tool="${t.id}" aria-pressed="${state.buildTool === t.id ? 'true' : 'false'}" title="${t.name}">
        <span class="build-tool-icon">${t.icon}</span>
        <span class="build-tool-name">${t.name}</span>
        <span class="build-tool-cost">${costTxt}</span>
      </button>`;
    }).join('');
  }
  const seedsEl = document.getElementById('buildSeeds');
  if (seedsEl) {
    const showSeeds = state.buildTool === 'plant';
    seedsEl.classList.toggle('hidden', !showSeeds);
    if (showSeeds) {
      const keys = Object.keys(ISLAND_CROPS);
      if (!state.buildSeed || !ISLAND_CROPS[state.buildSeed]) {
        state.buildSeed = keys.find(k => (Number(bag[ISLAND_CROPS[k].seed]) || 0) > 0) || keys[0];
      }
      seedsEl.innerHTML = keys.map(k => {
        const c = ISLAND_CROPS[k];
        const n = Math.floor(Number(bag[c.seed]) || 0);
        const sel = state.buildSeed === k;
        const dTxt = c.days === 1 ? '1 día' : `${c.days} días`;
        const dShort = `${String(c.days).replace('.', ',')} d`;
        return `<button type="button" class="build-tool${sel ? ' active' : ''}${n > 0 ? '' : ' cant'}" data-build-seed="${k}" aria-pressed="${sel ? 'true' : 'false'}" title="${c.name} (madura en ${dTxt})">
          <span class="build-tool-icon">${c.icon}</span>
          <span class="build-tool-name">${c.short || c.name}</span>
          <span class="build-tool-cost">${n} · ${dShort}</span>
        </button>`;
      }).join('');
    }
  }
  if (countEl) countEl.textContent = `🪵${getItemCount(bag, 'madera')} 🪨${getItemCount(bag, 'piedra')} ⛓️${getItemCount(bag, 'acero_enano')} 🧵${getItemCount(bag, 'tela_algodon')}`;
  if (helpEl) helpEl.textContent = BUILD_TOOL_HELP[state.buildTool] || '';
}
// Tocar una casilla de la isla en modo construcción: coloca o demuele y cobra de la mochila.
function tryBuildAt(lx, ly) {
  if (!state.island || !state.island.visited) return;
  const tool = state.buildTool || 'floor';
  // El corral y el criadero ocupan 3×3 no caminables y la laguna 4×4: si el jugador está
  // adentro quedaría encerrado (o parado en el agua). Se mide en casillas de la isla.
  if ((tool === 'corral' || tool === 'den' || tool === 'laguna') && (state.player.subFloor || 0) === 0) {
    const bLayout = getActiveLayout();
    if (bLayout && bLayout.island) {
      const plx = state.player.x - bLayout.anchorTx, ply = state.player.y - bLayout.anchorTy;
      const ptx = Math.floor(plx), pty = Math.floor(ply);
      if (tool === 'laguna') {
        if (ptx >= lx && ptx <= lx + 3 && pty >= ly && pty <= ly + 3) {
          const msg = 'Salí de esas 4×4 casillas para cavar la laguna: si no, quedarías en el agua';
          showToast(msg);
          addLog(msg + '.', 'warn');
          return;
        }
      } else if (Math.abs(ptx - lx) <= 1 && Math.abs(pty - ly) <= 1) {
        const msg = tool === 'den'
          ? 'Salí de esas 3×3 casillas para armar el criadero: si no, quedarías encerrado adentro'
          : 'Salí de esas 3×3 casillas para armar el corral: si no, quedarías encerrado adentro';
        showToast(msg);
        addLog(msg + '.', 'warn');
        return;
      }
    }
  }
  const res = tool === 'demolish'
    ? islandDemolish(state.island, state.inventory.bag, lx, ly)
    : tool === 'plant'
      ? islandPlantSeed(state.island, state.inventory.bag, lx, ly, buildSeedItem(), state.totalMinutes)
      : islandBuild(state.island, state.inventory.bag, lx, ly, tool, state.buildMat);
  if (res && res.msg) {
    showToast(res.msg);
    addLog(res.msg, res.ok ? 'look' : 'warn');
  }
  if (res && res.ok) {
    if (res.removedCorral) {
      const back = sendCorralMountsToStable(state);
      if (back.moved) addLog(`${back.names.join(', ')} ${back.moved === 1 ? 'vuelve' : 'vuelven'} a la caballeriza de Ramón.`, 'info');
    }
    if (res.removedDen) {
      const backDen = sendDenMountsToStable(state);
      if (backDen.moved) addLog(`${backDen.names.join(', ')} ${backDen.moved === 1 ? 'vuelve' : 'vuelven'} a la caballeriza de Ramón.`, 'info');
    }
    if (res.removedLaguna) {
      const backLag = sendLagunaMountsToStable(state);
      if (backLag.moved) addLog(`${backLag.names.join(', ')} ${backLag.moved === 1 ? 'vuelve' : 'vuelven'} a la caballeriza de Ramón.`, 'info');
    }
    spawnFloatingText(tool === 'demolish' ? '⛏️ Demolido' : tool === 'plant' ? '🌱 Plantado' : tool === 'corral' ? '🐴 Corral armado' : tool === 'den' ? '🕸️ Criadero armado' : tool === 'laguna' ? '💧 Laguna cavada' : '🔨 Colocado', tool === 'plant' ? '#a3e635' : tool === 'laguna' ? '#7dd3fc' : '#fde047');
    persistGameQuietly();
    renderInventoryUI();
    renderBuildPanel();
  }
  render();
}
const buildPanelEl = document.getElementById('buildPanel');
if (buildPanelEl) {
  buildPanelEl.addEventListener('click', (e) => {
    const t = e.target && e.target.closest ? e.target.closest('[data-build-tool],[data-build-mat],[data-build-seed],#btnCloseBuild') : null;
    if (!t) return;
    if (t.id === 'btnCloseBuild') { setBuildMode(false); return; }
    if (t.dataset.buildTool) { setBuildTool(t.dataset.buildTool); return; }
    if (t.dataset.buildSeed) { setBuildSeed(t.dataset.buildSeed); return; }
    if (t.dataset.buildMat !== undefined) { setBuildMat(t.dataset.buildMat); }
  });
}
document.getElementById('btnBuild')?.addEventListener('click', () => setBuildMode(!state.buildMode));
function openBaseModal() {
  const el = document.getElementById('baseModal');
  if (!el) return;
  modal.classList.remove('open');
  el.classList.add('open');
  renderBaseModal();
}
function closeBaseModal() {
  const el = document.getElementById('baseModal');
  if (el) el.classList.remove('open');
}
function renderBaseModal() {
  const statusEl = document.getElementById('baseStatus');
  const actionsEl = document.getElementById('baseActions');
  if (!statusEl || !actionsEl) return;
  const inv = state.inventory;
  const built = isBaseBuilt(state.base);
  const kitCount = getItemCount(inv.bag, 'kit_campamento');
  if (!built) {
    const check = getBasePlaceCheck();
    const canBuild = !check.reason && kitCount > 0;
    statusEl.innerHTML = `
      <div class="base-line"><strong>📍 Todavía no tenés campamento.</strong></div>
      <div class="base-line">Estás en ${formatCoord(state.player.coord.lat, state.player.coord.lon, 3)}.</div>
      <div class="base-line ${check.reason ? 'warn' : 'ok'}">${check.reason ? '⛔ ' + check.reason : '✅ Acá se puede armar: carpa al norte, fogata en tu casilla y baúl a la derecha.'}</div>
      <div class="base-line">🏕️ Kits de campamento en la mochila: <strong>${kitCount}</strong>${kitCount === 0 ? ' · se fabrica en Crafteo → 🏕️ Base (madera, tela, cuero y piedra)' : ''}</div>`;
    actionsEl.innerHTML = `<button class="btn btn-primary" data-base-act="build" ${canBuild ? '' : 'disabled'}>🏕️ Armar campamento acá</button>`;
    return;
  }
  const charges = getReturnStoneCharges(state.base.stone, state.totalMinutes, islandStoneActive());
  const left = getReturnStoneRechargeLeft(state.base.stone, state.totalMinutes, islandStoneActive());
  const leftTxt = left > 0 ? ` · próxima carga en ${Math.floor(left / 60)} h ${left % 60} min` : '';
  const used = baseChestUsed(state.base);
  const dChest = getBaseDistanceTo('chest');
  const nearChest = state.viewMode === 'local' && dChest <= BASE_INTERACT_RANGE;
  const nearFire = state.viewMode === 'local' && getBaseDistanceTo('fire') <= BASE_INTERACT_RANGE;
  const atCamp = state.viewMode === 'local' && Math.min(dChest, getBaseDistanceTo('fire')) <= 2.5;
  const check = getBasePlaceCheck();
  const canMove = kitCount > 0 && used === 0 && !check.reason && !atCamp;
  const moveWhy = check.reason || (used > 0 ? 'Vaciá el baúl primero' : kitCount <= 0 ? 'Necesitás otro kit de campamento' : atCamp ? 'Ya estás en el campamento' : 'Mueve el campamento a tu casilla');
  statusEl.innerHTML = `
    <div class="base-line"><strong>📍 Campamento armado</strong> en ${formatCoord(state.base.lat, state.base.lon, 3)} · Día ${state.base.day}</div>
    <div class="base-line">🧰 Baúl: <strong>${used}/${BASE_CHEST_SLOTS}</strong> espacios usados${nearChest ? ' · estás al lado' : ''}</div>
    <div class="base-line">🧿 Piedra de retorno: <strong>${charges}/${BASE_STONE_MAX_CHARGES}</strong> cargas${leftTxt}${nearFire ? ' · podés recargarla en la fogata' : ''}</div>
    <div class="base-line">🏕️ Kits de campamento en la mochila: <strong>${kitCount}</strong>${kitCount > 0 && used > 0 ? ' (vaciá el baúl para mover el campamento)' : ''}</div>`;
  const buttons = [];
  buttons.push(`<button class="btn btn-primary" data-base-act="open-chest" ${nearChest ? '' : 'disabled'} title="${nearChest ? 'Abre el baúl y la mochila uno al lado del otro' : 'Acercate al baúl del campamento'}">🧰 Abrir baúl</button>`);
  buttons.push(`<button class="btn" data-base-act="return" ${charges > 0 && !atCamp ? '' : 'disabled'} title="${charges > 0 ? 'Gasta 1 carga de la piedra de retorno' : 'La piedra está descargada'}">🧿 ${state.island && state.island.visited ? 'Volver a la isla' : 'Volver a la base'} (1 carga)</button>`);
  buttons.push(`<button class="btn" data-base-act="recharge" ${nearFire ? '' : 'disabled'} title="${nearFire ? 'Recarga total de la piedra en la fogata' : 'Tocá la fogata del campamento'}">🔥 Recargar piedra</button>`);
  buttons.push(`<button class="btn" data-base-act="move" ${canMove ? '' : 'disabled'} title="${moveWhy}">🏕️ Mover campamento acá</button>`);
  actionsEl.innerHTML = buttons.join('');
}
const baseModalEl = document.getElementById('baseModal');
if (baseModalEl) {
  baseModalEl.addEventListener('click', (e) => {
    if (e.target === baseModalEl) { closeBaseModal(); return; }
    const btn = e.target && e.target.closest ? e.target.closest('[data-base-act]') : null;
    if (!btn || btn.disabled) return;
    const act = btn.dataset.baseAct;
    if (act === 'build' || act === 'move') {
      tryBuildBaseHere();
      renderBaseModal();
      return;
    }
    if (act === 'open-chest') { openStorageModal('base'); return; }
    if (act === 'return') { closeBaseModal(); useReturnStone(); return; }
    if (act === 'recharge') {
      const res = rechargeReturnStone(state.base.stone, state.totalMinutes, islandStoneActive(), 'Todavía no tenés campamento');
      showToast(res.msg);
      addLog(res.msg, 'info');
      persistGameQuietly();
      renderBaseModal();
    }
  });
}
document.getElementById('btnCloseBase')?.addEventListener('click', closeBaseModal);
document.getElementById('btnBaseChar')?.addEventListener('click', openBaseModal);

/* ---------- Pantalla 🐎 Monturas: elegir cuál usar sin pasar por Ramón (llamar con silbido, montar, desmontar, guardar) ---------- */
const MOUNT_KIND_ICON = { horse: '🐎', wildhorse: '🐴', camel: '🐫', spider: '🕷️', cuellilargo: '🐉', blackwolf: '🐺', peakbear: '🐻', mountaingoat: '🐐', whitehart: '🦌' };
function mountWhereLabel(m) {
  if (m.where === 'ridden') return 'Montada';
  if (m.where === 'out') {
    const d = state.viewMode === 'local' ? Math.hypot(m.tx - state.player.x, m.ty - state.player.y) : 99;
    return d <= 1.9 ? 'Cerca, a tu lado' : `Cerca, a ${Math.round(d)} casillas`;
  }
  if (m.where === 'corral') return 'En tu corral';
  if (m.where === 'den') return 'En tu criadero';
  if (m.where === 'laguna') return 'En tu laguna';
  return 'Guardada';
}
function openMountModal() {
  const el = document.getElementById('mountModal');
  if (!el) return;
  document.querySelectorAll('.modal-backdrop.open').forEach(o => o.classList.remove('open'));
  el.classList.add('open');
  renderMountModal();
}
function closeMountModal() {
  const el = document.getElementById('mountModal');
  if (el) el.classList.remove('open');
}
function renderMountModal() {
  const statusEl = document.getElementById('mountStatusLine');
  const listEl = document.getElementById('mountList');
  if (!statusEl || !listEl) return;
  ensureMountState(state);
  const owned = state.mounts.owned;
  const active = getActiveMount(state);
  const riding = isRidingMount(state);
  const rc = canRideHere(state, getActiveLayout());
  const rideWarn = rc.ok ? '' : ` · ⛔ ${rc.reason}`;
  const onWater = playerOnOpenWater();
  const mountTerrain = playerMountTerrain();
  const onMountain = mountTerrain === 'mountain';
  const corral = islandCorralOf(state.island);
  const corralMounts = getCorralMounts(state);
  const corralHatch = islandHatchlingsIn(state.island, 'corral');
  const den = islandDenOf(state.island);
  const denMounts = getDenMounts(state);
  const denHatch = islandHatchlingsIn(state.island, 'den');
  const laguna = islandLagunaOf(state.island);
  const lagunaMounts = getLagunaMounts(state);
  const lagunaHatch = islandHatchlingsIn(state.island, 'laguna');
  // 🐣 Crías: las que viven en un hábitat (crecen con los días de juego) y las que
  // esperan en la mochila para poner en el corral o el criadero.
  const hatchCards = [];
  const habitats = [
    { key: 'corral', label: 'Corral de pasto', icon: '🏝️', list: corralHatch, built: !!corral },
    { key: 'den', label: 'Criadero', icon: '🕸️', list: denHatch, built: !!den },
    { key: 'laguna', label: 'Laguna', icon: '💧', list: lagunaHatch, built: !!laguna }
  ];
  for (const hb of habitats) {
    for (const h of hb.list) {
      const def = ISLAND_HATCHLINGS[h.k];
      if (!def) continue;
      const st = islandHatchlingStage(h, state.totalMinutes);
      const stageName = ISLAND_HATCHLING_STAGE_NAMES[st.stage] || 'cría';
      const pct = Math.round(st.pct * 100);
      const meta = st.stage >= 2
        ? '✅ Adulta: ensillala y pasa a ser una montura usable.'
        : `Crecimiento ${pct} % · faltan ${Math.max(1, Math.ceil(st.daysLeft - 0.001))} día${Math.max(1, Math.ceil(st.daysLeft - 0.001)) === 1 ? '' : 's'} de juego`;
      const btn = st.stage >= 2
        ? `<div class="mount-btns"><button class="btn btn-primary" data-hatch-act="saddle" data-hatch-id="${h.id}" title="Ensillar a ${def.name} adulta">🐎 Ensillar</button></div>`
        : '';
      hatchCards.push(`<div class="mount-item is-hatch">
        <div class="mount-head"><span class="mount-name">${def.icon} ${def.name} <small>(${stageName})</small></span><span class="mount-badge hatch">${hb.icon} ${hb.label}</span></div>
        <div class="mount-meta">${meta}</div>${btn}
      </div>`);
    }
  }
  for (const key of Object.keys(ISLAND_HATCHLINGS)) {
    const def = ISLAND_HATCHLINGS[key];
    const n = getItemCount(state.inventory.bag, def.item);
    if (n <= 0) continue;
    const hab = islandHatchlingHabitat(key);
    const habBuilt = hab === 'corral' ? !!corral : hab === 'laguna' ? !!laguna : !!den;
    const habName = hab === 'corral' ? 'corral de pasto' : hab === 'laguna' ? 'laguna' : 'criadero';
    const habShort = hab === 'corral' ? 'el corral' : hab === 'laguna' ? 'la laguna' : 'el criadero';
    const habIcon = hab === 'corral' ? '🐴 Corral' : hab === 'laguna' ? '💧 Laguna' : '🕸️ Criadero';
    const used = islandHabitatUsed(state, hab);
    const full = used >= ISLAND_HABITAT_CAPACITY;
    const why = !habBuilt
      ? `Necesitás ${hab === 'laguna' ? 'una' : 'un'} ${habName} en tu isla (🔨 Construir → ${habIcon})`
      : full ? `La ${habName} está llena (${ISLAND_HABITAT_CAPACITY}/${ISLAND_HABITAT_CAPACITY})`.replace('La criadero', 'El criadero').replace('La corral', 'El corral') : `Poner la cría en ${habShort}`;
    const canPlace = habBuilt && !full;
    hatchCards.push(`<div class="mount-item is-hatch">
      <div class="mount-head"><span class="mount-name">${def.icon} ${def.name} ×${n}</span><span class="mount-badge hatch">🎒 Mochila</span></div>
      <div class="mount-meta">${hab === 'corral' ? 'Herbívora: va al corral de pasto.' : hab === 'laguna' ? 'Acuática: va a la laguna artificial.' : 'No herbívora: va al criadero.'} Crece con los días de juego y de adulta se ensilla.</div>
      <div class="mount-btns"><button class="btn btn-primary" data-hatch-act="place" data-hatch-item="${def.item}" ${canPlace ? '' : 'disabled'} title="${why}">${canPlace ? `🐣 Poner en ${habShort}` : `⛔ ${why}`}</button></div>
    </div>`);
  }
  const hatchHtml = hatchCards.length ? `<div class="mount-section">🐣 Crías</div>` + hatchCards.join('') : '';
  // 🗺️ Pistas de las monturas especiales (hoja de ruta, sección C, punto 13): cada tarjeta es
  // un lugar del mundo. Si todavía no preguntaste, se ofrece el botón para preguntar; al
  // preguntar se revela la pista; y cuando pisás el lugar queda descubierto y marcado en el
  // minimapa. Vale para las cuatro monturas especiales y para las que se sumen a MOUNT_SITES.
  ensureMountHints(state);
  const hintCards = MOUNT_SITES.map(site => {
    const asked = isMountSiteAsked(state, site);
    const found = isMountSiteFound(state, site);
    const badge = found
      ? '<span class="mount-badge found">📍 Descubierto</span>'
      : asked
        ? '<span class="mount-badge searching">🔎 Buscando</span>'
        : '<span class="mount-badge unknown">❓ Sin pista</span>';
    const body = found
      ? `<div class="hint-text">${mountSiteHint(site)}</div>
      <div class="mount-meta">📍 Ya encontraste el lugar: queda marcado en el minimapa (la cruz blanca con el punto de color). Si te alejás, una punta en el borde del minimapa te marca hacia dónde queda.</div>`
      : asked
        ? `<div class="hint-text">${mountSiteHint(site)}</div>
      <div class="mount-meta">🔎 Cuando pises el lugar, el aviso te lo confirma y queda marcado en el minimapa.</div>`
        : `<div class="mount-meta">Todavía nadie te contó dónde vive ${site.mountArticle} ${site.mountName.toLowerCase()}.</div>
      <div class="mount-btns"><button class="btn btn-primary" data-hint-ask="${site.id}" title="Preguntar dónde queda ${site.name}">🗺️ Preguntar por ${site.mountArticle} ${site.mountName.toLowerCase()}</button></div>`;
    return `<div class="mount-item hint-item ${found ? 'is-found' : asked ? 'is-asked' : 'is-unknown'}">
      <div class="mount-head"><span class="mount-name">${site.icon} ${site.name}</span>${badge}</div>
      <div class="mount-meta">Montura: ${site.mountName} · ${site.region}</div>
      ${body}
    </div>`;
  }).join('');
  const hintsHtml = `<div class="mount-section">🗺️ Monturas especiales · cómo llegar</div>` + hintCards;
  if (!owned.length) {
    statusEl.innerHTML = `
      <div class="base-line"><strong>🚶 Todavía no tenés monturas.</strong></div>
      <div class="base-line">Comprá un 🐎 Caballo zaino a Ramón, en el establo de Puerto Alba (120 💰), o domá un caballo salvaje, un camello, una araña gigante o un cuellilargo del lago con señuelos. El 🐺 lobo negro solo se encuentra en su claro escondido de la taiga, junto al Lago Negro, el 🐻 oso de las cumbres en su cubil de la Alta Montaña, al nordeste de Pico de Hierro, la 🐐 cabra montesa en el Risco de la Cabra, en la roca alta al norte de Forja Alta, y el 🦌 ciervo blanco en su claro escondido de Lórien, al final del sendero que sale de la orilla del Lago Espejo.</div>
      <div class="base-line">🪢 Captura: cada intento fallido sobre la misma criatura suma +10 % al siguiente (tope 95 %).</div>`;
    listEl.innerHTML = hatchHtml + hintsHtml;
    return;
  }
  let head;
  if (riding) {
    const f = getMountSpeedFactor(state, onWater, onMountain);
    const swimTxt = isSwimMount(active) ? (onWater ? ' · 🌊 nadando' : ' · 🏞️ en tierra, se arrastra') : (isClimbMount(active) ? (onMountain ? ' · 🐐 ⛰️ en la montaña' : ' · 🐐 trepadora') : (hasMountainBonus(active) && onMountain ? ' · ⛰️ en la montaña' : (hasForestBonus(active) ? (mountTerrain === 'forest' ? ' · 🌲 en el bosque' : ' · 🦌 en tierra firme') : '')));
    head = `<div class="base-line"><strong>🐎 Estás montando a ${active.name}</strong> · Vel. ×${f.toFixed(2)}${swimTxt}${rideWarn}</div>`;
    if (isSwimMount(active) && onWater) {
      head += `<div class="base-line">🌊 Estás en el agua: nadá hasta la orilla para desmontar, guardarlo o cambiar de montura.</div>`;
    }
  } else if (active) {
    head = `<div class="base-line"><strong>🚶 Estás a pie.</strong> ${active.name} te espera ${mountWhereLabel(active).toLowerCase()}.${rideWarn ? `<span class="base-line warn">${rideWarn}</span>` : ''}</div>`;
  } else {
    head = `<div class="base-line"><strong>🚶 Estás a pie.</strong> Todas tus monturas están guardadas: silbá para llamar a una.${rideWarn ? `<span class="base-line warn">${rideWarn}</span>` : ''}</div>`;
  }
  const storedCount = owned.filter(m => m.where === 'stable' || m.where === 'corral' || m.where === 'den' || m.where === 'laguna').length;
  const corralLine = corral
    ? `<div class="base-line">🏝️ Corral de pasto: ${corralMounts.length}/${ISLAND_CORRAL_CAPACITY}${corralMounts.length ? ' · ' + corralMounts.map(m => `${MOUNT_KIND_ICON[m.kind] || '🐎'} ${m.name}`).join(', ') : ' (vacío: guardá una montura herbívora y se queda pastando ahí)'}${corralHatch.length ? ` · 🐣 ${corralHatch.length} cría${corralHatch.length === 1 ? '' : 's'}` : ''}</div>`
    : `<div class="base-line">🏝️ Sin corral de pasto en tu isla: armalo con 🔨 Construir → 🐴 Corral. Sin corral, las monturas herbívoras que guardes vuelven a la caballeriza de Ramón.</div>`;
  const denLine = den
    ? `<div class="base-line">🕸️ Criadero: ${denMounts.length}/${ISLAND_HABITAT_CAPACITY}${denMounts.length ? ' · ' + denMounts.map(m => `${MOUNT_KIND_ICON[m.kind] || '🕷️'} ${m.name}`).join(', ') : ' (vacío: guardá una araña gigante y se queda ahí)'}${denHatch.length ? ` · 🐣 ${denHatch.length} cría${denHatch.length === 1 ? '' : 's'}` : ''}</div>`
    : `<div class="base-line">🕸️ Sin criadero en tu isla: armalo con 🔨 Construir → 🕸️ Criadero. Sin criadero, las monturas no herbívoras (araña gigante, lobo negro, oso de las cumbres, cabra montesa) que guardes vuelven a la caballeriza de Ramón.</div>`;
  const lagunaLine = laguna
    ? `<div class="base-line">💧 Laguna: ${lagunaMounts.length}/${ISLAND_LAGUNA_CAPACITY}${lagunaMounts.length ? ' · ' + lagunaMounts.map(m => `${MOUNT_KIND_ICON[m.kind] || '🐉'} ${m.name}`).join(', ') : ' (vacía: guardá un cuellilargo manso y se queda nadando ahí)'}${lagunaHatch.length ? ` · 🐣 ${lagunaHatch.length} cría${lagunaHatch.length === 1 ? '' : 's'}` : ''}</div>`
    : `<div class="base-line">💧 Sin laguna en tu isla: cavala con 🔨 Construir → 💧 Laguna. Sin laguna, las monturas acuáticas (cuellilargo manso) que guardes vuelven a la caballeriza de Ramón.</div>`;
  statusEl.innerHTML = head + `<div class="base-line">${owned.length} montura${owned.length === 1 ? '' : 's'} en total · ${storedCount} guardada${storedCount === 1 ? '' : 's'}</div>` + corralLine + denLine + lagunaLine + `<div class="base-line">🪢 Captura: cada intento fallido sobre la misma criatura suma +10 % al siguiente (tope 95 %).</div>`;
  listEl.innerHTML = hatchHtml + owned.map(m => {
    const factorTxt = describeMountSpeed(m, mountTerrain);
    const icon = MOUNT_KIND_ICON[m.kind] || '🐎';
    const where = mountWhereLabel(m);
    const badgeClass = m.where === 'ridden' ? 'riding' : m.where === 'out' ? 'out' : m.where === 'corral' ? 'corral' : m.where === 'den' ? 'den' : m.where === 'laguna' ? 'laguna' : 'stored';
    const btns = [];
    // Destino al guardar: corral de pasto (herbívoras) o criadero (no herbívoras) si hay lugar; si no, caballeriza.
    const destInfo = (m.where === 'out' || m.where === 'ridden') ? getMountStoreDest(state, m) : null;
    // En roca alta con la cabra montesa no se guarda la montura: hay que volver a montarla (o bajar al sendero).
    const rockStoreBlock = playerOnHighRock() && active && isClimbMount(active) && (m.where === 'out' || m.where === 'ridden');
    const storeTitle = destInfo && destInfo.dest === 'corral'
      ? `Mandar a ${m.name} a tu corral de pasto en la isla`
      : destInfo && destInfo.dest === 'den'
        ? `Mandar a ${m.name} a tu criadero en la isla`
        : destInfo && destInfo.dest === 'laguna'
          ? `Mandar a ${m.name} a tu laguna en la isla`
          : `Mandar a ${m.name} de vuelta a la caballeriza de Ramón`;
    if (m.where === 'stable' || m.where === 'corral' || m.where === 'den' || m.where === 'laguna') {
      // Cambiar de montura es un solo toque: si hay otra afuera o montada, se guarda
      // esa y viene la elegida (callMount se encarga del cambio).
      const rockBlock = playerOnHighRock() && active && isClimbMount(active);
      const canCall = rc.ok && !onWater && !rockBlock;
      const swap = Boolean(active);
      const fromTxt = m.where === 'corral' ? 'desde tu corral de pasto' : m.where === 'den' ? 'desde tu criadero' : m.where === 'laguna' ? 'desde tu laguna' : 'desde la caballeriza';
      const why = onWater ? 'Estás en el agua: nadá hasta la orilla para cambiar de montura' : !rc.ok ? rc.reason : rockBlock ? `Estás en roca alta: volvé a montar a ${active.name} para cambiar de montura` : (swap ? `Guarda a ${active.name} y llama a ${m.name}` : `Llamar a ${m.name} ${fromTxt}`);
      btns.push(`<button class="btn btn-primary" data-mount-act="call" data-mount-id="${m.id}" ${canCall ? '' : 'disabled'} title="${why}">${swap ? '🔄 Cambiar a esta' : '📣 Llamar'}</button>`);
    }
    if (m.where === 'out') {
      const d = state.viewMode === 'local' ? Math.hypot(m.tx - state.player.x, m.ty - state.player.y) : 99;
      const spooked = isMountSpooked(m);
      const canMount = rc.ok && d <= 3.5 && !spooked;
      const why = spooked ? `${m.name} está agitado: esperá ${spookSecondsLeft(m)} s para volver a montarlo` : !rc.ok ? rc.reason : (d > 3.5 ? `Está a ${Math.round(d)} casillas: acercate, o guardala y llamala de nuevo` : `Montar a ${m.name}`);
      btns.push(`<button class="btn btn-primary" data-mount-act="mount" data-mount-id="${m.id}" ${canMount ? '' : 'disabled'} title="${why}">🐎 Montar</button>`);
      btns.push(`<button class="btn" data-mount-act="store" data-mount-id="${m.id}" ${rockStoreBlock ? 'disabled' : ''} title="${rockStoreBlock ? `Estás en roca alta: volvé a montar a ${m.name} para poder guardarla` : storeTitle}">🏠 Guardar</button>`);
    }
    if (m.where === 'ridden') {
      btns.push(`<button class="btn" data-mount-act="dismount" data-mount-id="${m.id}" ${onWater ? 'disabled' : ''} title="${onWater ? 'Estás en el agua: nadá hasta la orilla para desmontar' : `Bajarte de ${m.name}`}">🦶 Desmontar</button>`);
      btns.push(`<button class="btn" data-mount-act="store" data-mount-id="${m.id}" ${(onWater || rockStoreBlock) ? 'disabled' : ''} title="${onWater ? 'Estás en el agua: nadá hasta la orilla para guardarlo' : rockStoreBlock ? `Estás en roca alta: volvé a montar a ${m.name} para poder guardarla` : storeTitle}">🏠 Guardar</button>`);
    }
    let storeNote = '';
    if (destInfo && destInfo.reason === 'no-corral') {
      storeNote = `<div class="mount-meta">🏝️ Necesitás un corral en tu isla para guardar a ${m.name} ahí: armalo con 🔨 → 🐴 Corral. Por ahora va a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.reason === 'no-den') {
      storeNote = `<div class="mount-meta">🕸️ Necesitás un criadero en tu isla para guardar a ${m.name} ahí: armalo con 🔨 → 🕸️ Criadero. Por ahora va a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.reason === 'no-herbivore') {
      storeNote = `<div class="mount-meta">🕸️ ${m.name} no es herbívora: necesita un criadero en tu isla (🔨 → 🕸️ Criadero). Por ahora vuelve a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.reason === 'full') {
      storeNote = `<div class="mount-meta">🏝️ Tu corral de pasto ya tiene ${ISLAND_CORRAL_CAPACITY} lugares ocupados (monturas y crías): ${m.name} va a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.reason === 'full-den') {
      storeNote = `<div class="mount-meta">🕸️ Tu criadero ya tiene ${ISLAND_HABITAT_CAPACITY} lugares ocupados (monturas y crías): ${m.name} va a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.dest === 'corral') {
      storeNote = `<div class="mount-meta">🏝️ Al guardarla, ${m.name} se queda pastando en tu corral de pasto.</div>`;
    } else if (destInfo && destInfo.dest === 'den') {
      storeNote = `<div class="mount-meta">🕸️ Al guardarla, ${m.name} se queda en tu criadero de la isla.</div>`;
    } else if (destInfo && destInfo.reason === 'no-laguna') {
      storeNote = `<div class="mount-meta">💧 Necesitás una laguna en tu isla para guardar a ${m.name} ahí: cavala con 🔨 → 💧 Laguna (es acuática). Por ahora vuelve a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.reason === 'full-laguna') {
      storeNote = `<div class="mount-meta">💧 Tu laguna ya tiene ${ISLAND_LAGUNA_CAPACITY} lugares ocupados (monturas y crías): ${m.name} va a la caballeriza de Ramón.</div>`;
    } else if (destInfo && destInfo.dest === 'laguna') {
      storeNote = `<div class="mount-meta">💧 Al guardarlo, ${m.name} se queda nadando en tu laguna de la isla.</div>`;
    }
    if (isSwimMount(m)) {
      storeNote += `<div class="mount-meta">🌊 Nada en cualquier agua: lagos, mar abierto y océano (×${getMountFactorFor(m, true).toFixed(2)}), y sale a la orilla donde quieras. En tierra se arrastra (×${getMountFactorFor(m, false).toFixed(2)}): conviene bajarse. Para viajar lejos y rápido sigue estando el barco.</div>`;
    }
    if (m.kind === 'peakbear') {
      storeNote += `<div class="mount-meta">🐻 Fuerte en tierra firme (×${getMountFactorFor(m, false, false).toFixed(2)}) y el amo de la montaña: en Alta Montaña, Estepa Fría y Tundra acelera a ×${getMountFactorFor(m, false, true).toFixed(2)}. No herbívoro: va al criadero. No se encabrita. Se doma con lazo de cuero en el Cubil del Oso de las Cumbres (Pico de Hierro).</div>`;
    }
    if (m.kind === 'mountaingoat') {
      storeNote += `<div class="mount-meta">🐐 Trepadora: sube la roca alta (la que pide 🧗 Cuerda y Crampones) sin equipo y en Alta Montaña, Estepa Fría y Tundra corre a ×${getMountFactorFor(m, false, true).toFixed(2)} (×${getMountFactorFor(m, false, false).toFixed(2)} en tierra firme). No herbívora: va al criadero. Se doma con lazo de cuero en el Risco de la Cabra, en la roca alta al norte de Forja Alta.</div>`;
      if (playerOnHighRock() && !riding) {
        storeNote += `<div class="mount-meta">⛰️ Estás en roca alta: ${m.name} queda clavada donde la dejaste y solo podés moverte por las casillas a 3 pasos o menos de ella. Volvé a montarla para pasar a otra cumbre.</div>`;
      }
    }
    if (m.kind === 'whitehart') {
      storeNote += `<div class="mount-meta">🦌 El más rápido entre los árboles: ×${getMountFactorFor(m, false, false).toFixed(2)} en tierra firme y ×${getMountFactorFor(m, false, 'forest').toFixed(2)} en el bosque (Bosque Estacional, Templado, Húmedo, Selva Tropical y Taiga Boreal). Herbívoro: la cría y la montura van al corral de pasto. Se doma agotado con el Lazo de Cuero y la Montura de Cuero (base 20 %, sube con la compasión y con cada Néctar Élfico que le ofrecés, tope 95 %). No lo vende Ramón.</div>`;
    }
    if (m.kind === 'blackwolf') {
      storeNote += `<div class="mount-meta">🐺 El más rápido en tierra (×${getMountFactorFor(m, false).toFixed(2)}). No herbívoro: va al criadero. Si lo lastiman mientras lo montás, se agota y te obliga a bajar: queda agitado ${Math.round(BLACKWOLF_SPOOK_MS / 1000)} s sin dejarse montar.</div>`;
      if (isMountSpooked(m)) {
        storeNote += `<div class="mount-meta">⏳ Agitado ahora mismo: faltan ${spookSecondsLeft(m)} s para poder montarlo de nuevo.</div>`;
      }
    }
    return `<div class="mount-item ${m.where === 'ridden' ? 'is-riding' : m.where === 'out' ? 'is-out' : m.where === 'corral' ? 'is-corral' : m.where === 'den' ? 'is-den' : m.where === 'laguna' ? 'is-laguna' : ''}">
      <div class="mount-head"><span class="mount-name">${icon} ${m.name}</span><span class="mount-badge ${badgeClass}">${where}</span></div>
      <div class="mount-meta">Vel. ${factorTxt} · Mejoras: ${describeMountUpgrades(m)}</div>${storeNote}
      <div class="mount-btns">${btns.join('')}</div>
    </div>`;
  }).join('') + hintsHtml;
}
document.getElementById('mountModal')?.addEventListener('click', (e) => {
  if (e.target === e.currentTarget) { closeMountModal(); return; }
  const hintBtn = e.target.closest('[data-hint-ask]');
  if (hintBtn && !hintBtn.disabled) {
    const site = mountSiteById(hintBtn.dataset.hintAsk);
    if (site && markMountSiteAsked(state, site)) {
      showToast(`🗺️ Pista: ${site.name}`);
      addLog(`🗺️ Pista de ${site.name}: ${mountSiteHint(site)}`, 'info');
      persistGameQuietly();
    }
    // La lista se vuelve a dibujar con la pista: se conserva el scroll para no saltar al tope.
    const listEl = document.getElementById('mountList');
    const keepScroll = listEl ? listEl.scrollTop : 0;
    renderMountModal();
    if (listEl) listEl.scrollTop = keepScroll;
    return;
  }
  const hbtn = e.target.closest('[data-hatch-act]');
  if (hbtn && !hbtn.disabled) {
    if (hbtn.dataset.hatchAct === 'saddle') {
      const res = saddleHatchling(state, hbtn.dataset.hatchId);
      showToast(res.msg);
      addLog(res.msg, res.ok ? 'look' : 'warn');
      if (res.ok) { spawnFloatingText('🎉 ¡Cría adulta!', '#fde047'); persistGameQuietly(); renderInventoryUI(); render(); }
    } else if (hbtn.dataset.hatchAct === 'place') {
      const res = islandPlaceHatchling(state, hbtn.dataset.hatchItem);
      showToast(res.msg);
      addLog(res.msg, res.ok ? 'info' : 'warn');
      if (res.ok) { spawnFloatingText('🐣 Cría en el hábitat', '#a3e635'); persistGameQuietly(); renderInventoryUI(); renderBuildPanel(); render(); }
    }
    renderMountModal();
    return;
  }
  const btn = e.target.closest('[data-mount-act]');
  if (!btn || btn.disabled) return;
  const act = btn.dataset.mountAct;
  const m = getMountById(state, btn.dataset.mountId);
  if (!m) return;
  const layout = getActiveLayout();
  if (act === 'call') {
    performMountAction({ kind: 'call', mount: m }, layout);
  } else if (act === 'mount') {
    performMountAction({ kind: 'mount', mount: m }, layout);
  } else if (act === 'dismount') {
    performMountAction({ kind: 'dismount', mount: m }, layout);
  } else if (act === 'store') {
    if (playerOnOpenWater()) {
      warnCannotLeaveWater();
      renderMountModal();
      return;
    }
    if (climbMountBlocksStore()) {
      warnClimbMountOnRock();
      renderMountModal();
      return;
    }
    const res = storeActiveMount(state);
    showToast(res.msg);
    addLog(res.msg, res.ok ? 'info' : 'warn');
    if (res.ok) persistGameQuietly();
    render();
  }
  renderMountModal();
});
document.getElementById('btnCloseMount')?.addEventListener('click', closeMountModal);
document.getElementById('btnMountChar')?.addEventListener('click', openMountModal);
document.getElementById('btnMountBag')?.addEventListener('click', openMountModal);

/* ---------- Cofres y depósito: dos paneles con grilla (contenedor ↔ mochila) ----------
   Sirve para el baúl del campamento (12 espacios, 99 por ítem) y para el Depósito
   compartido del banco (sin límite). Tocar un ítem lo pasa al otro lado (según el modo
   «Todo» o «De a 1»); mantener presionado y arrastrarlo hasta el otro panel lo pasa
   entero. Los dos paneles entran lado a lado en pantallas de 390 px. */
const STORAGE_DEFS = {
  base: {
    title: '🧰 Baúl del campamento',
    containerTitle: '🧰 Baúl',
    bagTitle: '🎒 Mochila',
    hint: 'Tocá un ítem para pasarlo al otro lado. Mantené presionado y arrastralo hasta el otro panel para pasarlo entero.',
    foot: 'El baúl tiene 12 espacios y hasta 99 por ítem. Se guarda con la partida y viaja al exportar/importar.'
  },
  island: {
    title: '🧰 Baúl de tu isla',
    containerTitle: '🧰 Baúl',
    bagTitle: '🎒 Mochila',
    hint: 'Tocá un ítem para pasarlo al otro lado. Mantené presionado y arrastralo hasta el otro panel para pasarlo entero.',
    foot: 'El baúl de tu isla tiene 24 espacios y hasta 99 por ítem. Se guarda con la partida y viaja al exportar/importar.'
  },
  depot: {
    title: '🏦 Depósito compartido',
    containerTitle: '🏦 Depósito',
    bagTitle: '🎒 Mochila',
    hint: 'Tocá un ítem para pasarlo al otro lado. Mantené presionado y arrastralo hasta el otro panel para pasarlo entero.',
    foot: 'El Depósito del banco es compartido entre tus pueblos y no tiene límite de espacios.'
  }
};
const storageUi = { kind: null, mode: 'all', suppressClickUntil: 0 };
let storageDrag = null;

function storageItemName(id) {
  const def = ITEMS[id];
  return (def && def.name) || id;
}
function storageSortEntries(obj) {
  return Object.entries(obj || {})
    .filter(([, q]) => q > 0)
    .sort((a, b) => storageItemName(a[0]).localeCompare(storageItemName(b[0]), 'es'));
}
function storageContainerData() {
  if (storageUi.kind === 'base') {
    if (!state.base || !state.base.chest || !state.base.chest.items) return { items: {}, slots: BASE_CHEST_SLOTS };
    return { items: state.base.chest.items, slots: BASE_CHEST_SLOTS };
  }
  if (storageUi.kind === 'island') {
    if (!state.island) state.island = createIslandState();
    if (!state.island.chest || typeof state.island.chest.items !== 'object' || !state.island.chest.items) state.island.chest = { items: {} };
    return { items: state.island.chest.items, slots: ISLAND_CHEST_SLOTS };
  }
  if (!state.inventory.depot || typeof state.inventory.depot !== 'object') state.inventory.depot = {};
  return { items: state.inventory.depot, slots: 0 };
}
function storageTileHtml(side, id, q) {
  const def = ITEMS[id] || { icon: '📦', name: id };
  const name = def.name || id;
  const wTxt = getItemWeight(id) > 0 ? ` · ⚖️ ${getItemWeight(id)}` : '';
  return `<button type="button" class="storage-tile" data-storage-side="${side}" data-storage-item="${id}" title="${name} ×${q}${wTxt} · tocá para pasarlo al otro lado; mantené y arrastrá hasta el otro panel">
    ${itemIconHtml(id, def.icon || '📦', 'storage-tile-icon')}
    <span class="storage-tile-qty">${q}</span>
    <span class="storage-tile-name">${name}</span>
  </button>`;
}
function openStorageModal(kind) {
  if (!STORAGE_DEFS[kind]) return;
  storageUi.kind = kind;
  document.querySelectorAll('.modal-backdrop.open').forEach(o => o.classList.remove('open'));
  const el = document.getElementById('storageModal');
  if (!el) return;
  el.classList.add('open');
  renderStorageModal();
}
function closeStorageModal() {
  const el = document.getElementById('storageModal');
  if (el) el.classList.remove('open');
  cleanupStorageDrag();
  storageUi.kind = null;
}
function renderStorageModal() {
  const el = document.getElementById('storageModal');
  if (!el || !storageUi.kind) return;
  const def = STORAGE_DEFS[storageUi.kind];
  const cont = storageContainerData();
  const contEntries = storageSortEntries(cont.items);
  const bagEntries = storageSortEntries(state.inventory.bag);
  const titleEl = document.getElementById('storageTitle');
  const hintEl = document.getElementById('storageHint');
  const footEl = document.getElementById('storageFootHint');
  const countEl = document.getElementById('storageCount');
  const cTitleEl = document.getElementById('storageContainerTitle');
  const bTitleEl = document.getElementById('storageBagTitle');
  const cGrid = document.getElementById('storageContainerGrid');
  const bGrid = document.getElementById('storageBagGrid');
  if (!cGrid || !bGrid) return;
  if (titleEl) titleEl.textContent = def.title;
  if (hintEl) hintEl.textContent = def.hint;
  if (footEl) footEl.textContent = def.foot;
  if (cTitleEl) cTitleEl.textContent = def.containerTitle;
  if (bTitleEl) bTitleEl.textContent = def.bagTitle;
  if (countEl) {
    countEl.textContent = cont.slots
      ? `${contEntries.length}/${cont.slots} espacios`
      : `${contEntries.length} tipo${contEntries.length === 1 ? '' : 's'} guardado${contEntries.length === 1 ? '' : 's'}`;
  }
  let cHtml = contEntries.map(([id, q]) => storageTileHtml('container', id, q)).join('');
  if (cont.slots) {
    for (let i = contEntries.length; i < cont.slots; i++) cHtml += '<div class="storage-tile is-empty" aria-hidden="true"></div>';
  } else if (!contEntries.length) {
    cHtml = '<div class="storage-empty">Vacío</div>';
  }
  cGrid.innerHTML = cHtml;
  bGrid.innerHTML = bagEntries.length
    ? bagEntries.map(([id, q]) => storageTileHtml('bag', id, q)).join('')
    : '<div class="storage-empty">Mochila vacía</div>';
  const bagLoadMini = document.getElementById('storageBagLoad');
  if (bagLoadMini) {
    const w = getCarryWeight(state.inventory);
    const cap = getCarryCapacity(state.player, state.inventory);
    const ratio = w / Math.max(1, cap);
    const full = w >= cap;
    bagLoadMini.textContent = `⚖️ ${w} / ${cap}${carryBonusText(state.inventory)}`;
    bagLoadMini.classList.toggle('near', !full && ratio >= 0.8);
    bagLoadMini.classList.toggle('full', full);
  }
  el.querySelectorAll('[data-storage-mode]').forEach(b => {
    const on = b.dataset.storageMode === storageUi.mode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
/* Pasa un ítem de un panel al otro. side = panel de origen ('bag' o 'container'). */
function storageContainerCount(itemId) {
  const data = storageContainerData();
  return Math.floor((data.items && data.items[itemId]) || 0);
}
/* Pasa un ítem de un panel al otro. side = panel de origen ('bag' o 'container').
   Al retirar hacia la mochila se respeta la capacidad de carga: si no entra todo,
   se pasa solo lo que cabe y se avisa. */
function storageMove(side, itemId, all) {
  const inv = state.inventory;
  const withdrawing = side !== 'bag';
  const wUnit = getItemWeight(itemId);
  const fit = wUnit > 0 ? Math.floor(getCarryRoom(inv, state.player) / wUnit) : 1000000;
  if (withdrawing && fit <= 0) {
    return { ok: false, moved: 0, overweight: true, msg: carryFullMsg(inv, state.player, wUnit, itemId) };
  }
  const qty = all ? Math.min(1000000, fit) : 1;
  let res;
  if (storageUi.kind === 'base') {
    res = side === 'bag'
      ? baseChestDeposit(state.base, inv.bag, itemId, qty)
      : baseChestWithdraw(state.base, inv.bag, itemId, qty);
    if (res.ok) {
      const tail = res.msg.includes('(') ? ' ' + res.msg.slice(res.msg.indexOf('(')) : '';
      res.msg = (side === 'bag'
        ? `Guardaste ${res.moved}× ${storageItemName(itemId)} en el baúl`
        : `Sacaste ${res.moved}× ${storageItemName(itemId)} del baúl`) + tail;
    }
  } else if (storageUi.kind === 'island') {
    if (!state.island) state.island = createIslandState();
    res = side === 'bag'
      ? islandChestDeposit(state.island, inv.bag, itemId, qty)
      : islandChestWithdraw(state.island, inv.bag, itemId, qty);
    if (res.ok) {
      const tail = res.msg && res.msg.includes('(') ? ' ' + res.msg.slice(res.msg.indexOf('(')) : '';
      res.msg = (side === 'bag'
        ? `Guardaste ${res.moved}× ${storageItemName(itemId)} en el baúl de tu isla`
        : `Sacaste ${res.moved}× ${storageItemName(itemId)} del baúl de tu isla`) + tail;
    }
  } else {
    if (!inv.depot || typeof inv.depot !== 'object') inv.depot = {};
    const name = storageItemName(itemId);
    if (side === 'bag') {
      const have = Math.floor(inv.bag[itemId] || 0);
      if (have <= 0) return { ok: false, moved: 0, msg: 'No tenés ese ítem en la mochila' };
      const moved = Math.min(all ? have : 1, have);
      inv.bag[itemId] = have - moved;
      if (inv.bag[itemId] <= 0) delete inv.bag[itemId];
      inv.depot[itemId] = Math.floor(inv.depot[itemId] || 0) + moved;
      const types = storageSortEntries(inv.depot).length;
      res = { ok: true, moved, msg: `Guardaste ${moved}× ${name} en el Depósito (${types} tipo${types === 1 ? '' : 's'})` };
    } else {
      const have = Math.floor(inv.depot[itemId] || 0);
      if (have <= 0) return { ok: false, moved: 0, msg: 'Ese ítem no está en el Depósito' };
      const moved = Math.min(all ? have : 1, have, fit);
      if (moved <= 0) return { ok: false, moved: 0, overweight: true, msg: carryFullMsg(inv, state.player, wUnit, itemId) };
      inv.depot[itemId] = have - moved;
      if (inv.depot[itemId] <= 0) delete inv.depot[itemId];
      inv.bag[itemId] = Math.floor(inv.bag[itemId] || 0) + moved;
      res = { ok: true, moved, msg: `Retiraste ${moved}× ${name} del Depósito` };
    }
  }
  if (res.ok && withdrawing && all && storageContainerCount(itemId) > 0) {
    res.msg += ` · la mochila se llenó (${carryLoadText(inv, state.player)})`;
  }
  return res;
}
function storageDoMove(side, itemId, all) {
  if (!storageUi.kind || !itemId) return;
  const res = storageMove(side, itemId, all);
  if (res.ok) {
    persistGameQuietly();
    renderInventoryUI();
    render();
  }
  if (res.msg) showToast(res.msg);
  renderStorageModal();
}
/* --- Arrastre con el dedo o el mouse: fantasma que sigue al puntero y panel resaltado --- */
function storageTileFromEvent(e) {
  return e.target && e.target.closest ? e.target.closest('#storageModal .storage-tile[data-storage-item]') : null;
}
function cleanupStorageDrag() {
  if (!storageDrag) return;
  if (storageDrag.ghost && storageDrag.ghost.parentNode) storageDrag.ghost.parentNode.removeChild(storageDrag.ghost);
  if (storageDrag.tile) storageDrag.tile.classList.remove('is-source');
  document.body.classList.remove('storage-dragging');
  document.querySelectorAll('#storageModal .storage-panel').forEach(p => p.classList.remove('drop-target', 'drop-source'));
  storageDrag = null;
}
function startStorageGhost() {
  const drag = storageDrag;
  if (!drag || drag.dragging) return;
  drag.dragging = true;
  const tile = drag.tile;
  const ghost = tile.cloneNode(true);
  ghost.classList.add('storage-ghost');
  ghost.removeAttribute('data-storage-item');
  ghost.removeAttribute('data-storage-side');
  ghost.removeAttribute('title');
  ghost.style.width = `${tile.offsetWidth}px`;
  ghost.style.height = `${tile.offsetHeight}px`;
  ghost.style.left = `${drag.x}px`;
  ghost.style.top = `${drag.y}px`;
  document.body.appendChild(ghost);
  drag.ghost = ghost;
  tile.classList.add('is-source');
  document.body.classList.add('storage-dragging');
  const src = document.querySelector(`#storageModal .storage-panel[data-storage-panel="${drag.side}"]`);
  if (src) src.classList.add('drop-source');
}
function updateStorageDropTarget(x, y) {
  if (!storageDrag) return;
  const under = document.elementFromPoint(x, y);
  const panel = under && under.closest ? under.closest('#storageModal [data-storage-panel]') : null;
  const targetSide = panel ? panel.dataset.storagePanel : null;
  document.querySelectorAll('#storageModal .storage-panel').forEach(p => {
    p.classList.toggle('drop-target', Boolean(targetSide && p.dataset.storagePanel === targetSide && targetSide !== storageDrag.side));
  });
}
const storageModalEl = document.getElementById('storageModal');
if (storageModalEl) {
  storageModalEl.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const tile = storageTileFromEvent(e);
    if (!tile) return;
    storageDrag = {
      pointerId: e.pointerId,
      itemId: tile.dataset.storageItem,
      side: tile.dataset.storageSide,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      tile,
      dragging: false,
      ghost: null
    };
  });
  storageModalEl.addEventListener('pointermove', (e) => {
    if (!storageDrag || e.pointerId !== storageDrag.pointerId) return;
    storageDrag.x = e.clientX;
    storageDrag.y = e.clientY;
    if (!storageDrag.dragging) {
      if (Math.hypot(e.clientX - storageDrag.startX, e.clientY - storageDrag.startY) < 9) return;
      startStorageGhost();
    }
    if (storageDrag.ghost) {
      storageDrag.ghost.style.left = `${e.clientX}px`;
      storageDrag.ghost.style.top = `${e.clientY}px`;
    }
    updateStorageDropTarget(e.clientX, e.clientY);
    if (e.cancelable) e.preventDefault();
  });
  storageModalEl.addEventListener('pointerup', (e) => {
    if (!storageDrag || e.pointerId !== storageDrag.pointerId) return;
    const drag = storageDrag;
    if (!drag.dragging) { cleanupStorageDrag(); return; }
    storageUi.suppressClickUntil = performance.now() + 450;
    const under = document.elementFromPoint(e.clientX, e.clientY);
    const panel = under && under.closest ? under.closest('#storageModal [data-storage-panel]') : null;
    const target = panel ? panel.dataset.storagePanel : null;
    cleanupStorageDrag();
    if (target && target !== drag.side) storageDoMove(drag.side, drag.itemId, true);
  });
  storageModalEl.addEventListener('pointercancel', (e) => {
    if (!storageDrag || e.pointerId !== storageDrag.pointerId) return;
    if (storageDrag.dragging) storageUi.suppressClickUntil = performance.now() + 450;
    cleanupStorageDrag();
  });
  storageModalEl.addEventListener('click', (e) => {
    if (e.target === storageModalEl) { closeStorageModal(); return; }
    if (performance.now() < storageUi.suppressClickUntil) return;
    const modeBtn = e.target && e.target.closest ? e.target.closest('[data-storage-mode]') : null;
    if (modeBtn) {
      storageUi.mode = modeBtn.dataset.storageMode === 'one' ? 'one' : 'all';
      renderStorageModal();
      return;
    }
    const tile = storageTileFromEvent(e);
    if (tile) storageDoMove(tile.dataset.storageSide, tile.dataset.storageItem, storageUi.mode !== 'one');
  });
}
document.getElementById('btnCloseStorage')?.addEventListener('click', closeStorageModal);
/* ───────────── Pared de trofeos de la isla (fase 3) ─────────────
   Ocho huecos en la pared de la casa: se cuelga un trofeo de la mochila y se
   descuelga para que vuelva. Los trofeos no se venden ni se pierden. */
const trophyUi = { picking: null };
function openTrophyModal() {
  const el = document.getElementById('trophyModal');
  if (!el) return;
  if (state.buildMode) setBuildMode(false);
  closeAllDrawers();
  document.querySelectorAll('.modal-backdrop.open').forEach(o => o.classList.remove('open'));
  trophyUi.picking = null;
  el.classList.add('open');
  renderTrophyModal();
}
function closeTrophyModal() {
  const el = document.getElementById('trophyModal');
  if (el) el.classList.remove('open');
  trophyUi.picking = null;
}
function trophyBagEntries() {
  const bag = state.inventory.bag || {};
  return ISLAND_TROPHY_IDS.filter(id => (Math.floor(Number(bag[id])) || 0) > 0);
}
function drawTrophySlotCanvas(cv, id) {
  if (!cv) return;
  const c = cv.getContext('2d');
  c.clearRect(0, 0, cv.width, cv.height);
  if (id) {
    drawTrophyShadow(c, 6, 8, 84);
    drawTrophySprite(c, id, -2, -2, 100);
  } else {
    drawTrophyHook(c, 0, 0, cv.width);
  }
}
function renderTrophyModal() {
  const el = document.getElementById('trophyModal');
  if (!el) return;
  if (!state.island) state.island = createIslandState();
  const isl = state.island;
  if (!Array.isArray(isl.trophies)) isl.trophies = new Array(ISLAND_TROPHY_SLOTS).fill(null);
  const wall = document.getElementById('trophyWallCanvas');
  if (wall) {
    const c = wall.getContext('2d');
    c.clearRect(0, 0, wall.width, wall.height);
    drawTrophyWallBackdrop(c, wall.width, wall.height);
  }
  document.querySelectorAll('#trophySlots [data-trophy-slot]').forEach(btn => {
    const i = Number(btn.dataset.trophySlot);
    const id = isl.trophies[i] || null;
    btn.classList.toggle('filled', Boolean(id));
    btn.classList.toggle('picking', trophyUi.picking === i);
    btn.title = id
      ? `${ISLAND_TROPHY_NAMES[id] || id} · tocá para descolgar`
      : `Hueco ${i + 1} vacío · tocá para colgar un trofeo`;
    btn.setAttribute('aria-label', btn.title);
    drawTrophySlotCanvas(btn.querySelector('canvas'), id);
  });
  const picker = document.getElementById('trophyPicker');
  const list = document.getElementById('trophyPickerList');
  const title = document.getElementById('trophyPickerTitle');
  if (picker && list) {
    const open = trophyUi.picking !== null;
    picker.classList.toggle('hidden', !open);
    if (open) {
      const entries = trophyBagEntries();
      if (title) title.textContent = `Elegí qué colgar en el hueco ${trophyUi.picking + 1}`;
      if (entries.length === 0) {
        list.innerHTML = '<span class="trophy-pick-empty">No tenés trofeos en la mochila: los sueltan los jefes (Vaelthar, el Rey Minotauro, Grommash).</span>';
      } else {
        list.innerHTML = entries.map(id => {
          const def = ITEMS[id] || {};
          const q = Math.floor(Number(state.inventory.bag[id]) || 0);
          return `<button type="button" class="trophy-pick" data-trophy-pick="${id}">${def.icon || '🏆'} ${def.name || id} <small>×${q}</small></button>`;
        }).join('');
      }
    }
  }
  const bagInfo = document.getElementById('trophyBagInfo');
  if (bagInfo) {
    const entries = trophyBagEntries();
    const bagTxt = entries.length
      ? entries.map(id => `${(ITEMS[id] || {}).icon || '🏆'} ${ISLAND_TROPHY_NAMES[id] || id} ×${Math.floor(Number(state.inventory.bag[id]) || 0)}`).join(' · ')
      : 'ninguno';
    bagInfo.innerHTML = `<strong>🎒 En la mochila:</strong> ${bagTxt}<br><strong>🏠 Colgados en la pared:</strong> ${islandTrophyCount(isl)}/${ISLAND_TROPHY_SLOTS}`;
  }
}
const trophyModalEl = document.getElementById('trophyModal');
if (trophyModalEl) {
  trophyModalEl.addEventListener('click', (e) => {
    if (e.target === trophyModalEl) { closeTrophyModal(); return; }
    const slotBtn = e.target && e.target.closest ? e.target.closest('[data-trophy-slot]') : null;
    if (slotBtn) {
      const i = Number(slotBtn.dataset.trophySlot);
      const isl = state.island;
      if (!isl || !Array.isArray(isl.trophies)) return;
      if (isl.trophies[i]) {
        const res = islandUnhangTrophy(isl, state.inventory.bag, i);
        if (res.ok) {
          showToast(`🏆 ${res.msg}`);
          addLog(`🏆 Descolgaste ${ISLAND_TROPHY_NAMES[res.itemId] || res.itemId} de la pared: volvió a tu mochila.`, 'info');
          trophyUi.picking = null;
          renderInventoryUI();
          persistGameQuietly();
          renderTrophyModal();
          render();
        } else showToast(res.msg);
      } else {
        trophyUi.picking = trophyUi.picking === i ? null : i;
        renderTrophyModal();
      }
      return;
    }
    const pick = e.target && e.target.closest ? e.target.closest('[data-trophy-pick]') : null;
    if (pick && trophyUi.picking !== null) {
      const res = islandHangTrophy(state.island, state.inventory.bag, trophyUi.picking, pick.dataset.trophyPick);
      if (res.ok) {
        showToast(`🏆 ${res.msg}`);
        addLog(`🏆 Colgaste ${ISLAND_TROPHY_NAMES[res.itemId] || res.itemId} en la pared de tu casa.`, 'info');
        trophyUi.picking = null;
        renderInventoryUI();
        persistGameQuietly();
        renderTrophyModal();
        render();
      } else showToast(res.msg);
    }
  });
}
document.getElementById('btnCloseTrophy')?.addEventListener('click', closeTrophyModal);
document.getElementById('btnTrophyPickerCancel')?.addEventListener('click', () => { trophyUi.picking = null; renderTrophyModal(); });
document.getElementById('btnTrophies')?.addEventListener('click', openTrophyModal);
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
  const baseAct = getBaseContextAction(townLayout);
  if (baseAct) {
    fab.textContent = baseAct.icon;
    fab.title = baseAct.title;
    fab.setAttribute('aria-label', baseAct.title);
    fab.classList.add('npc-ready');
    fab.classList.remove('ready');
    return;
  }
  const islandAct = getIslandContextAction(townLayout);
  if (islandAct) {
    fab.textContent = islandAct.icon;
    fab.title = islandAct.title;
    fab.setAttribute('aria-label', islandAct.title);
    fab.classList.add('npc-ready');
    fab.classList.remove('ready');
    return;
  }
  const mountAct = getMountContextAction(townLayout);
  if (mountAct && !climbMountGatherTarget()) {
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
        ? `Pescar en ${getNamedLakePhrase(target && target.namedLake) || FISHING_WATER_PHRASES[getFishingWaterType(target)] || 'el agua'} con ${rodName} · ${node.usesLeft} intento${node.usesLeft === 1 ? '' : 's'} en este punto${rodDef.alcance >= 2 ? ' · alcance 2' : ''}`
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
  let capTxt = '';
  const capDef = getCaptureDef(target.species);
  if (capDef && target.hp > 0 && target.hp <= target.maxHp * (capDef.hpMaxRatio || 0.35)) {
    const ci = captureChanceInfo(target, capDef);
    capTxt = ` · 🪢 ${ci.pct}%${ci.fails > 0 ? ` (+${ci.compPct}%)` : ''}`;
  }
  txt.textContent = `🎯 ${faunaName(target)} · ❤️ ${target.hp}/${target.maxHp}${capTxt}${state.player.autoAttack ? ' · ⚔️ Auto' : ''}${state.player.chaseMode ? ' · 🔗' : ''}`;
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
  if (isOnIsland()) {
    txt.textContent = `🏝️ Tu isla · refugio seguro${isTestImmune() ? ' · 🛡️ Inmune' : ''}`;
    updateImmuneBadge();
    pill.style.borderColor = '#4ade80';
    pill.style.color = '#bbf7d0';
    pill.style.background = 'rgba(15,23,42,.86)';
    pill.classList.remove('hidden');
    lastZoneKey = 'isla_propia';
    return;
  }
  const zone = getEndgameZoneAt(state.player.coord.lat, state.player.coord.lon) || getZoneAt(state.player.coord.lat, state.player.coord.lon);
  const threat = getZoneThreat(zone, state.player.level);
  // Coto de caza (sección C, punto 12): frontera de cada pueblo y bosques profundos.
  const coto = getHuntingGroundForZone(zone, sampleLocalTile(state.player.coord.lat, state.player.coord.lon));
  const zoneKey = zone.key + (coto ? '|' + coto.id : '');
  txt.textContent = `${zone.icon} ${zone.label} · Nv.${zone.lo}–${zone.hi}${coto ? ' · 🎯 Coto de caza' : ''}${threat === 'danger' ? ' · ⚠️ Peligro' : ''}${isTestImmune() ? ' · 🛡️ Inmune' : ''}`;
  updateImmuneBadge();
  pill.style.borderColor = threat === 'danger' ? '#ef4444' : threat === 'calm' ? '#4ade80' : '#38bdf8';
  pill.style.color = threat === 'danger' ? '#fecaca' : threat === 'calm' ? '#bbf7d0' : '#e2e8f0';
  pill.style.background = threat === 'danger' ? 'rgba(127, 29, 29, 0.88)' : 'rgba(15,23,42,.86)';
  pill.classList.remove('hidden');
  if (zoneKey !== lastZoneKey) {
    const prevKey = lastZoneKey;
    lastZoneKey = zoneKey;
    const nowMs = performance.now();
    if (zone.lakeId && zone.lakeTagline) {
      addLog(`🏞️ Llegaste a ${zone.label}. ${zone.lakeTagline}`, 'info');
      showToast(`🏞️ ${zone.label}`);
    } else if (zone.gladeId && zone.gladeTagline) {
      addLog(`🐺 Llegaste al ${zone.label}. ${zone.gladeTagline}`, 'info');
      showToast(`🐺 ${zone.label}`);
    } else if (zone.cubilId && zone.cubilTagline) {
      addLog(`🐻 Llegaste al ${zone.label}. ${zone.cubilTagline}`, 'info');
      showToast(`🐻 ${zone.label}`);
    } else if (zone.riscoId && zone.riscoTagline) {
      addLog(`🐐 Llegaste al ${zone.label}. ${zone.riscoTagline}`, 'info');
      showToast(`🐐 ${zone.label}`);
    } else if (zone.hartId && zone.hartTagline) {
      addLog(`🦌 Llegaste al ${zone.label}. ${zone.hartTagline}`, 'info');
      showToast(`🦌 ${zone.label}`);
    }
    if (threat === 'danger' && nowMs - lastZoneWarnAt > 60000) {
      lastZoneWarnAt = nowMs;
      addLog(`⚠️ Zona peligrosa: ${zone.label} (Nv.${zone.lo}–${zone.hi}). Vos sos Nv.${state.player.level}: acá los bichos pegan fuerte.`, 'warn');
      showToast(`⚠️ Zona peligrosa: ${zone.label} · Nv.${zone.lo}–${zone.hi}`);
    } else if (threat === 'calm' && prevKey && !zone.lakeId && !zone.gladeId && !zone.cubilId && !zone.riscoId && !zone.hartId) {
      addLog(`🌿 Zona tranquila: ${zone.label} (Nv.${zone.lo}–${zone.hi}).`, 'info');
    }
    if (coto) {
      addLog(`🎯 ${coto.name}: coto de caza, acá hay más bichos y vuelven antes.`, 'info');
      if (threat !== 'danger') showToast(`🎯 ${coto.name}`);
    }
    // Pistas de monturas especiales (sección C, punto 13): al pisar el lugar queda
    // descubierto y marcado en el minimapa (el minimapa lo dibuja desde `state.hints.found`).
    const site = getMountSiteForZone(zone);
    if (site && markMountSiteFound(state, site)) {
      addLog(`📍 Descubriste ${site.article} ${site.name}: ${site.mountArticle} ${site.mountName.toLowerCase()} vive acá y el lugar quedó marcado en el minimapa.`, 'info');
      showToast(`📍 ${site.name} · marcado en el minimapa`);
      persistGameQuietly();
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
  const info = state.viewMode === 'local' ? mountStatusText(state, playerOnOpenWater(), playerMountTerrain()) : null;
  if (!info) {
    pill.classList.add('hidden');
    return;
  }
  const parkedRock = info.state === 'out' && playerOnHighRock() ? climbMountParkedOnRock() : null;
  txt.textContent = parkedRock
    ? `🐐 ${info.mount.name} · en roca alta: movete a 3 pasos o menos de ella · tocá para montar`
    : info.text;
  pill.classList.remove('hidden');
  pill.classList.toggle('near', info.state === 'out');
  pill.classList.toggle('stored', info.state === 'stored');
  pill.title = info.state === 'riding'
    ? (info.onWater ? 'Nadando en el agua: no se puede desmontar — nadá hasta la orilla' : 'Montura: tocá para desmontar')
    : info.state === 'out' ? 'Montura esperando al lado: tocá para montar'
      : 'Montura guardada en la caballeriza: tocá para llamarla';
}
document.getElementById('mountPill')?.addEventListener('click', () => {
  if (state.viewMode !== 'local') return;
  const info = mountStatusText(state, playerOnOpenWater(), playerMountTerrain());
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
  // Campamento propio: baúl, fogata o armar campamento. Si hay un NPC al lado, el diálogo manda.
  const npcNearBase = townLayout ? findNearbyNpc(townLayout) : null;
  if (!npcNearBase) {
    const baseAct = getBaseContextAction(townLayout);
    if (baseAct) {
      performBaseAction(baseAct);
      return;
    }
    const islandAct = getIslandContextAction(townLayout);
    if (islandAct) {
      performIslandAction(islandAct);
      return;
    }
  }
  // Montura o captura: si hay un NPC para hablar al lado, el diálogo tiene prioridad (como en el botón).
  const npcNearMount = townLayout ? findNearbyNpc(townLayout) : null;
  const npcNearTooFar = npcNearMount && fishingAction && getFishingRodId(state.inventory)
    && !getNodeState(state.inventory, state.worldState, targetTile, state.totalMinutes).depleted
    && Math.hypot(npcNearMount.tx - state.player.x, npcNearMount.ty - state.player.y) > 1.6;
  if (!(npcNearMount && !npcNearTooFar)) {
    const mountAct = getMountContextAction(townLayout);
    if (mountAct && !climbMountGatherTarget()) {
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
    if (townLayout.island) {
      showToast('Acercate a Néstor, a la fogata, al baúl o a la cama · tocá 🔨 para construir');
      return;
    }
    if (currTown && currTown.floorType !== 'pier' && !fishingAction) {
      showToast('Acercate a un NPC o al Altar del Templo para interactuar');
      return;
    }
  }

  const res = gatherFromTile(state.inventory, state.worldState, targetTile, state.totalMinutes, state.player, { climbMountNear: climbMountNearPlayer() });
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
    activeStation = null;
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
  // Montando al cuellilargo se puede tocar el mapa y nadar hasta allá (mar, océano, lagos).
  if (isRidingSwimMount() && isOpenWaterTile(nextTile)) return true;
  const currTown = townLayout ? townLayout.tiles.get(`${fromTx},${fromTy}`) : null;
  const effectiveCurr = (currTown && currTown.walkable) ? { ...currTile, walkable: true } : currTile;
  const rockStep = climbMountRockStep(isRidingMount(state) ? null : climbMountParkedOnRock(), currTile, nextTile, toTx, toTy);
  if (rockStep) return rockStep.allowed;
  return evaluateStep(effectiveCurr, nextTile, state.inventory, state.realisticStamina, isRidingClimbMount() ? { climbMount: true } : null).allowed;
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
// Lobo negro (y cualquier montura con spooksWhenHurt): si recibe daño estando montado,
// se encabrita, te obliga a bajar y queda agitado unos segundos sin dejarse montar.
function spookRidingMountOnHurt() {
  if (state.viewMode !== 'local' || !state.mounts || !state.mounts.riding) return false;
  const m = getActiveMount(state);
  if (!m) return false;
  const spec = MOUNT_SPECS[m.kind];
  if (!spec || !spec.spooksWhenHurt) return false;
  dismountActiveMount(getActiveLayout());
  spookMount(m);
  const secs = spookSecondsLeft(m);
  spawnFloatingText('🐺 ¡Se encabritó!', '#fca5a5', { combat: true });
  addLog(`🐺 ${m.name} recibió el golpe, se encabritó y te obligó a bajar. Queda agitado ${secs} s: esperá para volver a montarlo.`, 'warn');
  showToast(`🐺 ¡${m.name} se encabritó! Te bajó · agitado ${secs} s`);
  return true;
}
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
  const islandRp = Boolean(rp && rp.townId === 'isla_propia');
  if (islandRp) {
    // Despertar en la cama de la isla: casilla libre junto a la cama (o el muelle si no hay cama).
    const spot = findIslandRespawnSpot(state.island);
    placePlayerOnIsland(spot.lx, spot.ly);
    state.buildMode = false;
    state.buildTarget = null;
  }
  // Al reaparecer en el templo se limpia la fauna de los chunks: los bichos que te
  // perseguían (o que estaban sembrados con las coordenadas viejas del origen) no
  // quedan junto al templo ni con aggro; se vuelven a generar lejos del casco urbano.
  resetFauna();
  resetTowns();
  resetLocalSettlements();
  const destName = rp ? (islandRp ? 'tu isla' : `el Templo de ${rp.townName}`) : 'el punto inicial';
  spawnFloatingText(islandRp ? '🏝️ Despertaste en tu isla' : '⛪ Despertaste en Templo', '#fde047');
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
  let gotCria = null;
  for (const item of res.lootItems) {
    addItem(state.inventory.bag, item.id, item.qty);
    const def = ITEMS[item.id];
    if (def) parts.push(`+${item.qty} ${def.icon} ${def.name}`);
    if (item.id.indexOf('cria_') === 0 && def) gotCria = def;
  }
  if (!animalId || state.player.targetAnimalId === animalId) state.player.targetAnimalId = null;
  if (res.lootItems && res.lootItems.length && getCarryWeight(state.inventory) > getCarryCapacity(state.player, state.inventory)) {
    addLog(`⚠️ Mochila sobrecargada: llevás ${carryLoadText(state.inventory, state.player)}. No podés recoger, comprar ni retirar más hasta vender o guardar algo.`, 'warn');
  }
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
  if (gotCria) {
    spawnFloatingText(`🐣 ¡${gotCria.name}!`, '#fde047');
    addLog(`🐣 ¡Cayó una cría (${gotCria.name})! Llevala a tu isla y ponela en el hábitat desde 🐎 Monturas: crece con los días de juego y de adulta se ensilla.`, 'look');
  }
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
          if (state.player.hp > 0) spookRidingMountOnHurt();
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
        if (state.player.hp > 0) spookRidingMountOnHurt();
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
          if (state.player.hp > 0) spookRidingMountOnHurt();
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
  // Montando al cuellilargo, la cadencia depende del terreno: ×1.90 nadando y ×0.85 en tierra.
  const walkSlowMult = (1 + getArmorWeightSlow(state.inventory) + getPoisonStepSlow(state.player, now)) * getMountSpeedMult(state, isRidingSwimMount() && playerOnOpenWater(), playerMountTerrain());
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
  const mountsRawJson = data.mounts && typeof data.mounts === 'object' ? JSON.stringify(data.mounts) : '';
  state.mounts = data.mounts && typeof data.mounts === 'object' ? JSON.parse(JSON.stringify(data.mounts)) : createMountState();
  ensureMountState(state);
  // Base propia: los guardados viejos sin `base` arrancan sin campamento.
  state.base = sanitizeBaseState(data.base);
  // Isla propia: los guardados viejos sin `island` arrancan sin isla visitada.
  state.island = sanitizeIslandState(data.island);
  // Pistas de monturas especiales: los guardados viejos sin `hints` arrancan sin pistas.
  state.hints = sanitizeMountHints(data.hints);
  // Corral de pasto: si el guardado trae monturas en el corral sin corral (o de más), se normaliza.
  normalizeCorralMounts(state);
  state.buildMode = false;
  state.buildTool = 'floor';
  state.buildSeed = null;
  state.buildMat = 0;
  state.buildTarget = null;
  state.buildTargetOk = true;
  state.mounts.riding = false;
  // Si el guardado viejo traía más de una montura afuera, ensureMountState dejó solo la
  // activa y se persiste ya normalizado (así no vuelve a aparecer la montura vieja).
  const mountsNormalized = mountsRawJson !== JSON.stringify(state.mounts);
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
  // Si la partida se guardó nadando con el cuellilargo manso en un lago o en el mar,
  // al cargar se sigue montando: si no, quedarías parado sobre el agua sin la montura.
  if (isOpenWaterTile(sampleLocalTile(state.player.coord.lat, state.player.coord.lon))) {
    const swimmer = state.mounts.owned.find(m => m && m.id === state.mounts.activeId && isSwimMount(m))
      // Solo una montura que estaba fuera (o montada): las guardadas en la laguna, el corral,
      // el criadero o la caballeriza no se sacan de su hábitat al cargar (la isla se dibuja
      // sobre tiles de mar, así que el chequeo de agua también da verdadero ahí).
      || state.mounts.owned.find(m => m && isSwimMount(m) && (m.where === 'out' || m.where === 'ridden'));
    if (swimmer) {
      swimmer.where = 'ridden';
      swimmer.tx = state.player.x;
      swimmer.ty = state.player.y;
      state.mounts.activeId = swimmer.id;
      state.mounts.riding = true;
    }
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
  if (mountsNormalized) persistGameQuietly();
}

document.getElementById('btnSaveGame').addEventListener('click', () => {
  if (spritePreviewEnabled) {
    showToast('Vista de prueba: la partida no se guarda');
    return;
  }
  const res = saveGameState(state, factionState);
  modal.classList.remove('open');
  showToast(res.ok
    ? 'Partida guardada ✅'
    : (res.reason === 'unavailable' ? '👀 Vista previa: acá no se guarda la partida (sigue en memoria)' : 'No se pudo guardar en este navegador'));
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
  state.base = createBaseState();
  state.island = createIslandState();
  state.hints = createMountHints();
  state.buildMode = false;
  state.buildTarget = null;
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

/* ---------- Exportar / Importar partida (llevar el personaje de un tótem a otro) ---------- */
const transferModal = document.getElementById('transferModal');
const exportCodeEl = document.getElementById('exportCode');
const exportMetaEl = document.getElementById('exportMeta');
const importCodeEl = document.getElementById('importCode');
const importFeedbackEl = document.getElementById('importFeedback');
const btnDoExport = document.getElementById('btnDoExport');
const btnCopyCode = document.getElementById('btnCopyCode');
const btnShareCode = document.getElementById('btnShareCode');
const btnDownloadCode = document.getElementById('btnDownloadCode');
const btnDoImport = document.getElementById('btnDoImport');
const btnSelectCode = document.getElementById('btnSelectCode');
const exportCountEl = document.getElementById('exportCount');
const importDetectEl = document.getElementById('importDetect');
let exportedCode = '';
let exportedSummary = null;
let lastExportMetaText = '';
let importArmedPayload = null;

function describeTransferSummary(s) {
  if (!s) return 'partida';
  return `${s.name} · Nv.${s.level} · Día ${s.day} · ${s.gold} monedas · ${s.bagCount} ítems en la mochila · ${s.mounts} montura(s)`;
}

function setImportFeedback(kind, text) {
  importFeedbackEl.className = 'transfer-feedback' + (kind ? ' ' + kind : '') + (text ? '' : ' hidden');
  importFeedbackEl.textContent = text || '';
}

// El cuadro del código exportado crece hasta mostrarlo entero: así se puede seleccionar a mano
// en el celular sin pelear con un scroll interno de 150 px (donde se copiaba solo un pedazo).
function fitExportCodeHeight() {
  if (!exportCodeEl.value) { exportCodeEl.style.height = ''; return; }
  exportCodeEl.style.height = 'auto';
  const h = exportCodeEl.scrollHeight;
  exportCodeEl.style.height = Math.max(60, h + 4) + 'px';
}

function setImportDetect(kind, text) {
  importDetectEl.className = 'transfer-count' + (kind ? ' ' + kind : '') + (text ? '' : ' hidden');
  importDetectEl.textContent = text || '';
}

// Aviso en vivo debajo del cuadro de importar: dice si el texto ya parece un código completo,
// o si llegó cortado y cuántos caracteres faltan, antes de tocar «Importar partida».
function updateImportDetect() {
  const raw = importCodeEl.value;
  if (!raw || !raw.trim()) { setImportDetect('', ''); return; }
  if (raw.length > 400000) { setImportDetect('warn', 'El texto es muy largo para ser un código de partida.'); return; }
  const tokens = scanSaveTokens(raw);
  if (!tokens.length) {
    if (/atlasrpg/i.test(normalizeCodeText(raw))) setImportDetect('warn', `⚠️ Vi «ATLASRPG» pero el código está incompleto o tiene caracteres raros. Copialo de nuevo entero (empieza con ${TRANSFER_PREFIX}:).`);
    else setImportDetect('warn', `Todavía no veo un código de partida (tiene que empezar con ${TRANSFER_PREFIX}:).`);
    return;
  }
  let exact = null;
  let cut = null;
  let extra = null;
  let bad = null;
  let lower = null;
  for (const tok of tokens) {
    const m = /^ATLASRPG([12]):([A-Za-z]):([0-9a-fA-F]{8}):(?:([0-9]{1,9}):)?([A-Za-z0-9_-]+)$/i.exec(tok);
    if (!m) { if (!bad) bad = tok; continue; }
    const body = m[5];
    if (body.length > 40 && body === body.toLowerCase() && /[a-z]/.test(body)) { if (!lower) lower = tok; continue; }
    if (m[4] != null) {
      const expected = Number(m[4]);
      if (body.length === expected) { exact = { v: m[1], len: body.length }; break; }
      if (body.length < expected) { if (!cut || expected - body.length < cut.missing) cut = { have: body.length, expected, missing: expected - body.length }; }
      else if (!extra || body.length - expected < extra.over) extra = { have: body.length, expected, over: body.length - expected };
    } else if (body.length % 4 === 1) {
      // Código v1 (sin largo): solo se puede avisar si el largo no es múltiplo de 4.
      if (!cut) cut = { have: body.length, expected: null, missing: null };
    } else {
      exact = { v: m[1], len: body.length }; break;
    }
  }
  const fmt = (n) => n.toLocaleString('es-AR');
  if (exact) {
    setImportDetect('ok', `✅ Código completo: ${fmt(exact.len)} caracteres de datos${exact.v === '1' ? ' (formato viejo ATLASRPG1)' : ''}. Tocá «Importar partida» para validarlo.`);
    return;
  }
  if (cut) {
    if (cut.expected != null) setImportDetect('warn', `⚠️ Parece cortado: tiene ${fmt(cut.have)} de ${fmt(cut.expected)} caracteres de datos, faltan ${fmt(cut.missing)}. Copiá el código de nuevo, completo.`);
    else setImportDetect('warn', `⚠️ Parece cortado: tiene ${fmt(cut.have)} caracteres de datos y el final quedó incompleto.`);
    return;
  }
  if (extra) { setImportDetect('warn', `⚠️ Parece que sobran ${fmt(extra.over)} caracteres (tiene ${fmt(extra.have)} de ${fmt(extra.expected)}). Revisá que no esté pegado dos veces.`); return; }
  if (lower) { setImportDetect('warn', '⚠️ El código se pasó todo a minúsculas y así no se puede leer: copialo de nuevo sin retocarlo (no lo escribas a mano).'); return; }
  if (bad) { setImportDetect('warn', `⚠️ El código está incompleto o tiene caracteres raros (${fmt(bad.length)} caracteres seguidos). Copialo de nuevo entero.`); return; }
  setImportDetect('warn', `No veo todavía un código de partida (empieza con ${TRANSFER_PREFIX}:).`);
}

function disarmImport() {
  importArmedPayload = null;
  btnDoImport.classList.remove('armed');
  btnDoImport.textContent = 'Importar partida';
}

function openTransferModal() {
  modal.classList.remove('open');
  transferModal.classList.add('open');
  if (typeof navigator.share !== 'function') btnShareCode.classList.add('hidden');
  if (exportedCode) requestAnimationFrame(fitExportCodeHeight);
}

function closeTransferModal() {
  transferModal.classList.remove('open');
  disarmImport();
  setImportFeedback('', '');
}

document.getElementById('btnExportGame')?.addEventListener('click', openTransferModal);
document.getElementById('btnImportGame')?.addEventListener('click', openTransferModal);
document.getElementById('btnTransferChar')?.addEventListener('click', openTransferModal);
document.getElementById('btnCloseTransfer').addEventListener('click', closeTransferModal);
transferModal.addEventListener('click', (e) => { if (e.target === transferModal) closeTransferModal(); });

btnDoExport.addEventListener('click', async () => {
  if (spritePreviewEnabled) {
    showToast('Vista de prueba: la partida no se exporta');
    return;
  }
  btnDoExport.disabled = true;
  btnDoExport.textContent = 'Generando…';
  try {
    // 1) Primero guardamos la partida actual en este navegador.
    const saved = saveGameState(state, factionState);
    const payload = buildSavePayload(state, factionState);
    const res = await encodeSaveCode(payload);
    if (!res.ok) {
      exportMetaEl.textContent = '❌ ' + res.error;
      return;
    }
    exportedCode = res.code;
    exportedSummary = summarizeSavePayload(payload);
    exportCodeEl.value = res.code;
    fitExportCodeHeight();
    btnCopyCode.disabled = false;
    btnDownloadCode.disabled = false;
    btnSelectCode.disabled = false;
    if (typeof navigator.share === 'function') btnShareCode.disabled = false;
    const kb = (res.chars / 1024).toFixed(1);
    exportCountEl.className = 'transfer-count ok';
    exportCountEl.textContent = `${res.chars.toLocaleString('es-AR')} caracteres · el cuadro lo muestra entero`;
    exportMetaEl.textContent = `✅ ${describeTransferSummary(exportedSummary)} · código de ${res.chars.toLocaleString('es-AR')} caracteres (${kb} KB, ${res.packed ? 'comprimido' : 'sin comprimir'}). Copialo entero: empieza con ${TRANSFER_PREFIX}: y termina donde termina el cuadro.`
      + (saved.ok ? '' : (isStorageAvailable()
        ? ' (No se pudo guardar en este navegador, pero el código se generó igual.)'
        : ' (Vista previa sin guardado: el código sale de tu partida en memoria; no se conserva al cerrar la vista previa.)'));
    lastExportMetaText = exportMetaEl.textContent;
  } catch (err) {
    exportMetaEl.textContent = '❌ No se pudo exportar: ' + String(err && err.message ? err.message : err);
  } finally {
    btnDoExport.disabled = false;
    btnDoExport.textContent = 'Generar código';
  }
});

btnCopyCode.addEventListener('click', async () => {
  if (!exportedCode) return;
  let ok = false;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(exportedCode);
      ok = true;
    }
  } catch (err) {
    ok = false;
  }
  if (!ok) {
    try {
      exportCodeEl.focus();
      exportCodeEl.select();
      exportCodeEl.setSelectionRange(0, exportedCode.length);
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
  }
  if (ok) {
    showToast('Código copiado ✅ Pegalo en el otro tótem');
    if (exportedCode) {
      exportCountEl.className = 'transfer-count ok';
      exportCountEl.textContent = `${exportedCode.length.toLocaleString('es-AR')} caracteres copiados ✅`;
    }
  } else {
    showToast('No se pudo copiar solo: usá «🔍 Seleccionar todo» y «Copiar»');
    exportMetaEl.textContent = (lastExportMetaText ? lastExportMetaText + ' ' : '')
      + '⚠️ Este navegador no dejó copiar con el botón: tocá «🔍 Seleccionar todo», mantené apretado el texto seleccionado y elegí «Copiar» en el menú.';
  }
});

// Seleccionar el código entero de un toque (para copiar a mano desde el menú del celular).
btnSelectCode.addEventListener('click', () => {
  if (!exportedCode) return;
  try {
    exportCodeEl.scrollIntoView({ block: 'nearest' });
    exportCodeEl.focus({ preventScroll: true });
    exportCodeEl.select();
    exportCodeEl.setSelectionRange(0, exportedCode.length);
  } catch (err) { /* nada */ }
  showToast('Código seleccionado ✅ Mantené apretado el texto y tocá «Copiar» (o usá 📋 Copiar)');
});

// Al tocar el cuadro del código exportado, seleccionarlo entero (cómodo en el celular).
exportCodeEl.addEventListener('click', () => {
  if (!exportCodeEl.value) return;
  try { exportCodeEl.select(); } catch (err) { /* nada */ }
});
window.addEventListener('resize', () => { if (exportedCode) fitExportCodeHeight(); });

btnShareCode.addEventListener('click', async () => {
  if (!exportedCode || typeof navigator.share !== 'function') return;
  try {
    await navigator.share({ title: 'Partida de Atlas RPG', text: exportedCode });
  } catch (err) {
    if (err && err.name === 'AbortError') return;
    showToast('No se pudo compartir; usá «Copiar» o «Archivo».');
  }
});

btnDownloadCode.addEventListener('click', () => {
  if (!exportedCode) return;
  try {
    const s = exportedSummary || {};
    const slug = String(s.name || 'explorador').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'explorador';
    const blob = new Blob([exportedCode + '\n'], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `atlas-partida-${slug}-nv${s.level || 1}-dia${s.day || 1}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    showToast('Archivo de partida descargado ⬇️');
  } catch (err) {
    showToast('No se pudo descargar el archivo en este navegador; usá «Copiar».');
  }
});

document.getElementById('btnPasteCode').addEventListener('click', async () => {
  try {
    if (!navigator.clipboard || !navigator.clipboard.readText) throw new Error('sin portapapeles');
    const txt = await navigator.clipboard.readText();
    if (!txt || !txt.trim()) {
      setImportFeedback('warn', 'El portapapeles está vacío.');
      return;
    }
    importCodeEl.value = txt.trim();
    disarmImport();
    updateImportDetect();
    setImportFeedback('warn', 'Código pegado. Tocá «Importar partida» para revisarlo.');
  } catch (err) {
    setImportFeedback('warn', 'El navegador no dejó leer el portapapeles. Mantené apretado el cuadro de arriba y tocá «Pegar» ahí.');
  }
});

document.getElementById('importFile').addEventListener('change', async (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    const txt = await file.text();
    importCodeEl.value = String(txt || '').trim();
    disarmImport();
    updateImportDetect();
    setImportFeedback('warn', `Archivo «${file.name}» cargado. Tocá «Importar partida» para revisarlo.`);
  } catch (err) {
    setImportFeedback('err', 'No se pudo leer el archivo.');
  }
  e.target.value = '';
});

importCodeEl.addEventListener('input', () => {
  if (importArmedPayload) disarmImport();
  setImportFeedback('', '');
  updateImportDetect();
});

btnDoImport.addEventListener('click', async () => {
  if (spritePreviewEnabled) {
    showToast('Vista de prueba: la partida no se importa');
    return;
  }
  if (importArmedPayload) {
    const importedPayload = importArmedPayload;
    const importedSummary = summarizeSavePayload(importedPayload);
    // Vista previa (iframe sandbox / sin localStorage): no hay dónde guardar. En vez de fallar,
    // se aplica la partida directo en memoria con el mismo camino de la carga normal.
    if (!isStorageAvailable()) {
      saveSuspended = true;
      try {
        consumeImportDone();
        applySavedData(importedPayload);
        closeTransferModal();
        renderInventoryUI();
        renderFactionsDrawer();
        renderQuestsDrawer();
        render();
        updatePreviewNotices();
        setImportFeedback('warn', `✅ Partida importada en esta vista previa: ${importedSummary.name} · Nv.${importedSummary.level} · Día ${importedSummary.day}. Se aplicó en memoria, pero acá no se guarda: se pierde al cerrar la vista previa. Abrí el tótem en el navegador (GitHub Pages) para conservarla.`);
        showToast(`Partida importada en la vista previa ✅ ${importedSummary.name} · Nv.${importedSummary.level} · Día ${importedSummary.day} (no se conserva al cerrar)`, 5200);
        addLog(`Partida importada en memoria (vista previa sin guardado): ${importedSummary.name} Nv.${importedSummary.level}, Día ${importedSummary.day}, ${importedSummary.gold} monedas.`, 'warn');
      } catch (err) {
        setImportFeedback('err', 'No se pudo aplicar la partida en esta vista previa: ' + String(err && err.message ? err.message : err));
      } finally {
        saveSuspended = false;
      }
      return;
    }
    // Modo normal: reemplazar la partida de este tótem y recargar con ella.
    try {
      // Evita que el autoguardado (beforeunload / visibilitychange) pise la partida importada.
      saveSuspended = true;
      writeStoredItem(SAVE_KEY, JSON.stringify(importedPayload));
      markImportDone(importedSummary);
      showToast('Partida importada ✅ Recargando…');
      location.reload();
      // Respaldo: si el navegador no recarga (por ejemplo si el tótem se abrió como archivo suelto),
      // se aplica la partida en el lugar con el mismo camino que usa la carga normal.
      setTimeout(() => {
        try {
          consumeImportDone();
          applySavedData(importedPayload);
          saveSuspended = false;
          closeTransferModal();
          renderInventoryUI();
          renderFactionsDrawer();
          renderQuestsDrawer();
          render();
          showToast(`Partida importada ✅ ${importedSummary.name} · Nv.${importedSummary.level} · Día ${importedSummary.day}`);
          addLog(`Partida importada: ${importedSummary.name} Nv.${importedSummary.level}, Día ${importedSummary.day}, ${importedSummary.gold} monedas.`, 'info');
        } catch (err) {
          saveSuspended = false;
        }
      }, 1500);
    } catch (err) {
      saveSuspended = false;
      setImportFeedback('err', 'No se pudo guardar la partida importada en este navegador: ' + String(err && err.message ? err.message : err));
    }
    return;
  }
  btnDoImport.disabled = true;
  const res = await decodeSaveCode(importCodeEl.value);
  btnDoImport.disabled = false;
  if (!res.ok) {
    disarmImport();
    setImportFeedback('err', '❌ ' + res.error);
    return;
  }
  importArmedPayload = res.payload;
  btnDoImport.classList.add('armed');
  btnDoImport.textContent = '⚠️ Reemplazar mi partida con esta';
  setImportFeedback('warn', `✅ Código válido: ${describeTransferSummary(res.summary)}. Al confirmar se reemplaza la partida actual de este tótem. Tocá «⚠️ Reemplazar mi partida con esta» para cargarla.`);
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
const justImported = consumeImportDone();
if (justImported) {
  showToast(`Partida importada ✅ ${justImported.name || 'Explorador'} · Nv.${justImported.level || 1} · Día ${justImported.day || 1}`);
  addLog(`Partida importada: ${justImported.name || 'Explorador'} Nv.${justImported.level || 1}, Día ${justImported.day || 1}, ${justImported.gold || 0} monedas.`, 'info');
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
updatePreviewNotices();
announcePreviewModeOnce();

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
  if (tagEl) tagEl.innerHTML = wDef ? `${itemIconHtml(state.inventory.equippedWeapon, wDef.icon, 'spell-picker-weapon-art')} ${wDef.name}` : '✊ Sin arma';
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

  const catLabels = { weapon: 'Arma', armor: 'Equipo / Armadura', tool: 'Herramienta', consumable: 'Consumible', material: 'Material / Munición', resource: 'Recurso', trophy: 'Trofeo de la isla' };
  if (titleEl) titleEl.textContent = `${def.icon} ${def.name}`;
  if (tagEl) tagEl.textContent = `${catLabels[def.category] || 'Objeto'} · ×${qty}`;

  const stats = [];
  if (def.attackBonus) stats.push(`⚔️ +${def.attackBonus} Ataque`);
  if (def.defense) stats.push(`🛡️ +${def.defense} Defensa`);
  if (getItemWeight(itemId) > 0) stats.push(`⚖️ Pesa ${getItemWeight(itemId)}`);
  if (def.category === 'weapon') {
    const wBonus = getWeaponCarryBonusById(itemId);
    stats.push(wBonus > 0 ? `🎒 Carga +${wBonus} ⚖️ al equiparla` : '🎒 Sin bono de carga al equiparla');
  }
  if (def.healHp) stats.push(`❤️ +${def.healHp} Vida`);
  if (def.feedHunger) stats.push(`🍖 +${def.feedHunger} Saciedad`);
  if (def.curePoison) stats.push('🧪 Corta cualquier veneno');
  if (def.weaponPoison) stats.push('🧴 Envenena el arma 60 s');
  if (def.usesAmmo) stats.push('🏹 Usa Flechas');
  if (def.basicSpellName) stats.push(`✨ Básico: ${def.basicSpellName} (2✨)`);
  if (def.trophy) stats.push('🏆 Trofeo: colgalo en la pared de tu isla (no se vende)');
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
      const res = toggleEquipItem(state.inventory, itemId, state.player);
      showToast(res.msg);
      if (!res.ok && res.overweight) addLog(res.msg, 'warn');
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
