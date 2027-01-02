import { ITEMS, addItem, getItemCount, getItemWeight, getCarryWeight, getCarryCapacityWithWeapon, canCarryWeight, carryFullMsg } from './inventory.js';

/**
 * Ciclo económico mínimo por asentamiento (v0.29).
 * Conecta reservas locales (madera, piedra, comida, hierbas, oro) con
 * consumo diario, producción por bioma, stock de tiendas y precios dinámicos.
 */

const BASE_SHOP_STOCK = {
  pocion_vida: 4,
  pan: 6,
  estofado: 3,
  espada_hierro: 2,
  flecha: 40,
  maza_madera: 2,
  maza_hierro: 2,
  hacha_mano: 2,
  arco_corto: 2,
  vara_savia: 2,
  baculo_elemental: 2,
  baculo_igneo: 1,
  pico_hierro: 2,
  casco_enano: 2,
  cerveza_enana: 4,
  carne_asada: 4,
  nectar_elfico: 4,
  arco_elfico: 2,
  capa_elfica: 2,
  escudo_madera: 2,
  /* Escalones de armas por nivel: Puerto Alba, Lórien y Forja Alta */
  hoja_corta: 2,
  hacha_hierro: 2,
  vara_lianas: 2,
  baculo_plata: 2,
  vara_musgo: 2,
  espada_acero_enano: 1,
  baculo_runico: 1,
  ballesta_enana: 1,
  espada_escama: 1,
  /* Materiales que vende el herrero de Puerto Alba (Garen): lingote para las recetas del escalón 1 */
  lingote_hierro: 3
};

export function computeProsperity(s) {
  const foodNeed = Math.max(4, Math.round((s.pop || 4) * 0.6));
  if ((s.food ?? 0) < foodNeed) return 'Escasez';
  if ((s.food ?? 0) >= foodNeed * 2.2 && (s.wood ?? 0) >= 18 && (s.stone ?? 0) >= 10) {
    return 'Próspero';
  }
  return 'Estable';
}

const URBAN_LABELS = {
  humans: ['Puerto Inicial', 'Puerto Comercial', 'Gran Ciudad Portuaria'],
  elves: ['Claro Inicial', 'Ciudadela del Bosque', 'Gran Santuario Élfico'],
  dwarves: ['Pórtico Enano', 'Ciudadela Minera', 'Gran Fortaleza Enana'],
  orcs: ['Campamento Orco', 'Bastión de Guerra', 'Gran Fortaleza Orca']
};

export function getUrbanTier(s) {
  const labels = URBAN_LABELS[s?.townType] || URBAN_LABELS.humans;
  if (!s) return { tier: 1, label: labels[0], nextHint: '' };
  const pop = s.pop || 0;
  const wood = s.wood || 0;
  const stone = s.stone || 0;
  const prosp = s.prosperity || computeProsperity(s);
  if (pop >= 34 && prosp === 'Próspero' && wood >= 100 && stone >= 70) {
    return { tier: 3, label: labels[2], nextHint: 'Máximo esplendor urbano alcanzado' };
  }
  if (pop >= 24 && prosp !== 'Escasez' && wood >= 70 && stone >= 45) {
    return { tier: 2, label: labels[1], nextHint: 'Siguiente: 34+ hab., Próspero, 🪵100 y 🪨70' };
  }
  return { tier: 1, label: labels[0], nextHint: 'Siguiente: 24+ hab., Estable/Próspero, 🪵70 y 🪨45' };
}

export function getProsperityBadge(s) {
  const p = s?.prosperity || computeProsperity(s || {});
  if (p === 'Próspero') return { label: 'Próspero', icon: '📈', color: '#4ade80' };
  if (p === 'Escasez') return { label: 'Escasez', icon: '⚠️', color: '#f87171' };
  return { label: 'Estable', icon: '⚖️', color: '#facc15' };
}

function computeRestockStock(s) {
  const p = s.prosperity || computeProsperity(s);
  const mult = p === 'Próspero' ? 1.5 : p === 'Escasez' ? 0.5 : 1.0;
  return {
    pocion_vida: Math.max(1, Math.round(BASE_SHOP_STOCK.pocion_vida * mult + Math.min(3, Math.floor((s.herbs || 0) / 15)))),
    pan: Math.max(2, Math.round(BASE_SHOP_STOCK.pan * mult + Math.min(4, Math.floor((s.food || 0) / 18)))),
    estofado: Math.max(1, Math.round(BASE_SHOP_STOCK.estofado * mult)),
    espada_hierro: Math.max(1, Math.round(BASE_SHOP_STOCK.espada_hierro * (p === 'Escasez' ? 0.5 : 1))),
    flecha: 40,
    maza_madera: Math.max(1, Math.round(BASE_SHOP_STOCK.maza_madera * mult)),
    maza_hierro: Math.max(1, Math.round(BASE_SHOP_STOCK.maza_hierro * mult)),
    hacha_mano: Math.max(1, Math.round(BASE_SHOP_STOCK.hacha_mano * mult)),
    arco_corto: Math.max(1, Math.round(BASE_SHOP_STOCK.arco_corto * mult)),
    vara_savia: Math.max(1, Math.round(BASE_SHOP_STOCK.vara_savia * mult)),
    baculo_elemental: Math.max(1, Math.round(BASE_SHOP_STOCK.baculo_elemental * mult)),
    baculo_igneo: 1,
    pico_hierro: Math.max(1, Math.round(BASE_SHOP_STOCK.pico_hierro * mult)),
    casco_enano: Math.max(1, Math.round(BASE_SHOP_STOCK.casco_enano * mult)),
    cerveza_enana: Math.max(1, Math.round(BASE_SHOP_STOCK.cerveza_enana * mult)),
    carne_asada: Math.max(1, Math.round(BASE_SHOP_STOCK.carne_asada * mult)),
    nectar_elfico: Math.max(1, Math.round(BASE_SHOP_STOCK.nectar_elfico * mult)),
    arco_elfico: Math.max(1, Math.round(BASE_SHOP_STOCK.arco_elfico * mult)),
    capa_elfica: Math.max(1, Math.round(BASE_SHOP_STOCK.capa_elfica * mult)),
    escudo_madera: Math.max(1, Math.round(BASE_SHOP_STOCK.escudo_madera * mult)),
    hoja_corta: Math.max(1, Math.round(BASE_SHOP_STOCK.hoja_corta * mult)),
    hacha_hierro: Math.max(1, Math.round(BASE_SHOP_STOCK.hacha_hierro * mult)),
    vara_lianas: Math.max(1, Math.round(BASE_SHOP_STOCK.vara_lianas * mult)),
    baculo_plata: Math.max(1, Math.round(BASE_SHOP_STOCK.baculo_plata * mult)),
    vara_musgo: Math.max(1, Math.round(BASE_SHOP_STOCK.vara_musgo * mult)),
    espada_acero_enano: Math.max(1, Math.round(BASE_SHOP_STOCK.espada_acero_enano * mult)),
    baculo_runico: Math.max(1, Math.round(BASE_SHOP_STOCK.baculo_runico * mult)),
    ballesta_enana: Math.max(1, Math.round(BASE_SHOP_STOCK.ballesta_enana * mult)),
    espada_escama: Math.max(1, Math.round(BASE_SHOP_STOCK.espada_escama * mult)),
    lingote_hierro: Math.max(1, Math.round(BASE_SHOP_STOCK.lingote_hierro * mult))
  };
}

export function restockSettlementShop(s) {
  s.shopStock = computeRestockStock(s);
}

export function ensureSettlementEconomy(s, simDays = 1) {
  if (!s) return s;
  if (typeof s.wood !== 'number') s.wood = 20;
  if (typeof s.stone !== 'number') s.stone = 12;
  if (typeof s.food !== 'number') s.food = 25;
  if (typeof s.herbs !== 'number') s.herbs = 12;
  if (typeof s.townGold !== 'number') s.townGold = 60 + (s.pop || 4) * 3;
  if (!s.prosperity) s.prosperity = computeProsperity(s);
  if (!s.shopStock || typeof s.shopStock !== 'object') {
    restockSettlementShop(s);
  } else {
    // Partidas viejas: completar las claves de stock que todavía no existían cuando se guardó la partida.
    let missing = false;
    for (const k of Object.keys(BASE_SHOP_STOCK)) {
      if (typeof s.shopStock[k] !== 'number') { missing = true; break; }
    }
    if (missing) {
      const fresh = computeRestockStock(s);
      for (const k of Object.keys(fresh)) {
        if (typeof s.shopStock[k] !== 'number') s.shopStock[k] = fresh[k];
      }
    }
  }
  if (typeof s.lastRestockDay !== 'number') s.lastRestockDay = simDays;
  return s;
}

export function stepSettlementEconomy(s, days = 1, simDays = 1) {
  ensureSettlementEconomy(s, simDays);
  const pop = Math.max(1, s.pop || 2);

  // Producción diaria según entorno y tamaño
  const isForest = /Bosque|Selva/i.test(s.biome || '');
  const isMountain = /Montaña|Taiga|Tundra/i.test(s.biome || '');
  const isCoastOrRiver = /Costa|Río|Estuario|Pradera|Pantano/i.test(s.biome || '');

  const prodFood = Math.max(1, Math.round(days * (0.32 * pop + (isCoastOrRiver ? 2.2 : 1.0))));
  const prodWood = Math.max(1, Math.round(days * (0.18 * pop + (isForest ? 2.5 : 0.6))));
  const prodStone = Math.max(0, Math.round(days * (0.10 * pop + (isMountain ? 2.2 : 0.3))));
  const prodHerbs = Math.max(0, Math.round(days * (0.12 * pop + (isForest ? 1.5 : 0.4))));

  // Consumo diario de alimento por población
  const consFood = Math.max(1, Math.round(days * pop * 0.28));

  s.food = Math.max(0, Math.min(250, s.food + prodFood - consFood));
  s.wood = Math.max(0, Math.min(250, s.wood + prodWood));
  s.stone = Math.max(0, Math.min(250, s.stone + prodStone));
  s.herbs = Math.max(0, Math.min(200, s.herbs + prodHerbs));
  s.townGold = Math.min(2000, s.townGold + Math.round(days * pop * 0.4));

  s.prosperity = computeProsperity(s);

  if (simDays - s.lastRestockDay >= 1) {
    restockSettlementShop(s);
    s.lastRestockDay = simDays;
  }
}

export function getSellMultiplierForItem(s, itemId) {
  if (!s) return { mult: 1, tag: '' };
  ensureSettlementEconomy(s);

  if ((itemId === 'bayas' || itemId === 'carne') && s.food < 18) {
    return { mult: 1.35, tag: '🔥 Demanda (+35%)' };
  }
  if ((itemId === 'hongo' || itemId === 'junco' || itemId === 'bayas') && s.herbs < 14) {
    return { mult: 1.25, tag: '🌿 Escasez (+25%)' };
  }
  if ((itemId === 'madera' || itemId === 'ramita') && s.wood < 18) {
    return { mult: 1.25, tag: '🪵 Demanda (+25%)' };
  }
  if ((itemId === 'piedra' || itemId === 'mineral_hierro' || itemId === 'hierro_enano') && s.stone < 14) {
    return { mult: 1.25, tag: '🪨 Demanda (+25%)' };
  }
  if (s.prosperity === 'Próspero') {
    return { mult: 1.1, tag: '📈 Próspero (+10%)' };
  }
  return { mult: 1, tag: '' };
}

export function getDynamicSellPreview(inv, filterIds, settlement, repMult = 1) {
  const parts = [];
  let totalGold = 0;
  const tags = new Set();
  for (const id of filterIds) {
    const qty = getItemCount(inv.bag, id);
    const def = ITEMS[id];
    if (qty > 0 && def) {
      const { mult, tag } = getSellMultiplierForItem(settlement, id);
      const unit = Math.max(1, Math.round(def.sellPrice * mult * repMult));
      const sub = qty * unit;
      totalGold += sub;
      parts.push(`${def.icon}×${qty} (${sub}💰)`);
      if (tag) tags.add(tag);
    }
  }
  return { totalGold, parts, bonusNotes: Array.from(tags) };
}

export function sellResourcesToSettlement(inv, filterIds, settlement, repMult = 1) {
  if (settlement) ensureSettlementEconomy(settlement);
  let totalGold = 0;
  let count = 0;
  for (const id of filterIds) {
    const qty = getItemCount(inv.bag, id);
    const def = ITEMS[id];
    if (qty > 0 && def && !def.noSell) {
      const { mult } = getSellMultiplierForItem(settlement, id);
      const unit = Math.max(1, Math.round(def.sellPrice * mult * repMult));
      totalGold += qty * unit;
      count += qty;
      delete inv.bag[id];

      if (settlement) {
        if (id === 'madera') settlement.wood = Math.min(250, settlement.wood + qty * 2);
        else if (id === 'ramita') settlement.wood = Math.min(250, settlement.wood + qty);
        else if (id === 'piedra' || id === 'mineral_hierro' || id === 'hierro_enano') settlement.stone = Math.min(250, settlement.stone + qty * 2);
        else if (id === 'bayas' || id === 'carne') settlement.food = Math.min(250, settlement.food + qty * 2);
        else if (id === 'hongo' || id === 'junco') settlement.herbs = Math.min(200, settlement.herbs + qty * 2);
      }
    }
  }
  if (count === 0) {
    return { ok: false, totalGold: 0, count: 0, msg: 'No tenés esos recursos para vender' };
  }
  inv.gold += totalGold;
  if (settlement) {
    settlement.townGold = Math.max(0, settlement.townGold - Math.min(settlement.townGold, Math.round(totalGold * 0.4)));
    settlement.prosperity = computeProsperity(settlement);
  }
  return { ok: true, totalGold, count, msg: `Vendiste ${count} objetos (+${totalGold} 💰) al pueblo` };
}

export function buyFromSettlementShop(inv, itemId, baseCost, settlement, stockKey, player = null) {
  const def = ITEMS[itemId];
  if (!def) return { ok: false, msg: 'Objeto inválido' };

  if (settlement) {
    ensureSettlementEconomy(settlement);
    const avail = settlement.shopStock[stockKey] ?? 0;
    if (avail <= 0) {
      return { ok: false, msg: `Sin stock de ${def.name} por hoy (repone mañana o vendiendo recursos)` };
    }
  }

  if (itemId === 'espada_hierro' && (inv.equippedWeapon === 'espada_hierro' || getItemCount(inv.bag, 'espada_hierro') > 0)) {
    return { ok: false, msg: 'Ya tenés una Espada de Hierro' };
  }
  if (itemId === 'hacha_piedra' && (inv.equippedTool === 'hacha_piedra' || getItemCount(inv.bag, 'hacha_piedra') > 0)) {
    return { ok: false, msg: 'Ya tenés un Hacha de Piedra' };
  }
  if (inv.gold < baseCost) {
    return { ok: false, msg: `Te faltan ${baseCost - inv.gold} de oro` };
  }
  if (!canCarryWeight(inv, player, getItemWeight(itemId))) {
    return { ok: false, overweight: true, msg: carryFullMsg(inv, player, getItemWeight(itemId), itemId) };
  }

  inv.gold -= baseCost;
  addItem(inv.bag, itemId, 1);
  let weaponNote = '';
  if (def.category === 'weapon') {
    // La capacidad depende del arma: si la nueva da menos tope y no entra lo que llevás, queda en la mochila.
    const capWithNew = getCarryCapacityWithWeapon(player, itemId);
    if (!player || getCarryWeight(inv) <= capWithNew) inv.equippedWeapon = itemId;
    else weaponNote = ` · queda en la mochila: con esa arma el tope baja a ${capWithNew} ⚖️ y llevás ${getCarryWeight(inv)} ⚖️`;
  }
  if (itemId === 'hacha_piedra') inv.equippedTool = 'hacha_piedra';

  if (settlement) {
    settlement.shopStock[stockKey] = Math.max(0, (settlement.shopStock[stockKey] || 1) - 1);
    settlement.townGold = Math.min(2000, settlement.townGold + baseCost);
    // Vender productos elaborados consume levemente insumos locales
    if (itemId === 'pan' || itemId === 'estofado' || itemId === 'carne_asada') {
      settlement.food = Math.max(0, settlement.food - 1);
    } else if (itemId === 'pocion_vida' || itemId === 'nectar_elfico') {
      settlement.herbs = Math.max(0, settlement.herbs - 1);
    } else if (itemId === 'espada_hierro' || itemId === 'pico_hierro') {
      settlement.stone = Math.max(0, settlement.stone - 1);
    }
    settlement.prosperity = computeProsperity(settlement);
  }

  return { ok: true, msg: `Compraste ${def.icon} ${def.name} (-${baseCost} 💰)${weaponNote}` };
}
