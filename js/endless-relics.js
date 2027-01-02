// 《三国英雄传》无尽试炼 · 三国杀神装与坐骑 6 格肉鸽构筑数据与纯函数

// 与武库大一统装备库 ID 对齐映射（坐骑 ID 兼容）
export const ENDLESS_TO_ARMORY_ID_MAP = {
  chitu: 'chitu_ma',
  dilu: 'dilu_ma'
};

export const ENDLESS_RELIC_SLOTS = {
  weapon: { key: 'weapon', label: '武器', shortLabel: '武', max: 2 },
  armor: { key: 'armor', label: '防具', shortLabel: '防', max: 2 },
  mount_off: { key: 'mount_off', label: '-1马', shortLabel: '-1', max: 1 },
  mount_def: { key: 'mount_def', label: '+1马', shortLabel: '+1', max: 1 }
};

export const TIER_META = {
  common: { label: '良', color: '#64748b' },
  rare: { label: '精', color: '#2563eb' },
  legend: { label: '神', color: '#d97706' }
};

export const ENDLESS_RELICS = [
  // ===== 武器 (7 件) =====
  {
    id: 'zhuge_liannu',
    slot: 'weapon',
    tier: 'legend',
    name: '诸葛连弩',
    icon: '🏹',
    maxLevel: 3,
    levels: {
      atkSpeedBonus: [0.18, 0.32, 0.48]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `全军攻速 +${Math.round(this.levels.atkSpeedBonus[i] * 100)}%`;
    }
  },
  {
    id: 'qinggang_jian',
    slot: 'weapon',
    tier: 'rare',
    name: '青釭剑',
    icon: '🗡️',
    maxLevel: 3,
    levels: {
      armorPierce: [0.30, 0.55, 0.85]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `无视护甲 ${Math.round(this.levels.armorPierce[i] * 100)}%`;
    }
  },
  {
    id: 'hanbing_jian',
    slot: 'weapon',
    tier: 'rare',
    name: '寒冰剑',
    icon: '❄️',
    maxLevel: 3,
    levels: {
      chillChance: [0.18, 0.30, 0.45],
      freezeOnMax: [false, false, true]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      const pct = Math.round(this.levels.chillChance[i] * 100);
      return this.levels.freezeOnMax[i] ? `${pct}% 减速并冰封` : `${pct}% 概率减速`;
    }
  },
  {
    id: 'guding_dao',
    slot: 'weapon',
    tier: 'common',
    name: '古锭刀',
    icon: '🔪',
    maxLevel: 3,
    levels: {
      executeBonus: [0.25, 0.45, 0.70]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `对半血敌伤 +${Math.round(this.levels.executeBonus[i] * 100)}%`;
    }
  },
  {
    id: 'zhangba_shemao',
    slot: 'weapon',
    tier: 'common',
    name: '丈八蛇矛',
    icon: '🔱',
    maxLevel: 3,
    levels: {
      meleeSplash: [0.25, 0.42, 0.60]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `近战溅射 ${Math.round(this.levels.meleeSplash[i] * 100)}%`;
    }
  },
  {
    id: 'guanshi_fu',
    slot: 'weapon',
    tier: 'common',
    name: '贯石斧',
    icon: '🪓',
    maxLevel: 3,
    levels: {
      atkPct: [0.14, 0.26, 0.40],
      knockbackPx: [6, 10, 14]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `攻击 +${Math.round(this.levels.atkPct[i] * 100)}% 击退`;
    }
  },
  {
    id: 'zhuque_yushan',
    slot: 'weapon',
    tier: 'legend',
    name: '朱雀羽扇',
    icon: '🪶',
    maxLevel: 3,
    levels: {
      fireBurnDmg: [12, 22, 34]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `普攻附火伤 +${this.levels.fireBurnDmg[i]}`;
    }
  },

  // ===== 防具 (4 件) =====
  {
    id: 'bagua_zhen',
    slot: 'armor',
    tier: 'legend',
    name: '八卦阵',
    icon: '☯️',
    maxLevel: 3,
    levels: {
      baguaChance: [0.16, 0.26, 0.36]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `${Math.round(this.levels.baguaChance[i] * 100)}% 判红闪避`;
    }
  },
  {
    id: 'tengjia',
    slot: 'armor',
    tier: 'rare',
    name: '藤甲',
    icon: '🌿',
    maxLevel: 3,
    levels: {
      tengjiaDR: [0.24, 0.38, 0.52],
      fireVuln: [0.20, 0.20, 0.20]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `普攻箭伤 -${Math.round(this.levels.tengjiaDR[i] * 100)}%`;
    }
  },
  {
    id: 'baiyin_shizi',
    slot: 'armor',
    tier: 'legend',
    name: '白银狮子',
    icon: '🦁',
    maxLevel: 3,
    levels: {
      maxHitCapRatio: [0.28, 0.22, 0.16],
      heroDeathCastleHeal: [100, 160, 220]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `单伤封顶 ${Math.round(this.levels.maxHitCapRatio[i] * 100)}%`;
    }
  },
  {
    id: 'renwang_dun',
    slot: 'armor',
    tier: 'common',
    name: '仁王盾',
    icon: '🛡️',
    maxLevel: 3,
    levels: {
      minionFlatBlock: [10, 18, 28]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `挡小兵伤 -${this.levels.minionFlatBlock[i]}`;
    }
  },

  // ===== 进攻马 -1 (3 件) =====
  {
    id: 'chitu',
    slot: 'mount_off',
    tier: 'legend',
    name: '赤兔',
    icon: '🐎',
    maxLevel: 3,
    levels: {
      moveSpeedBonus: [0.16, 0.28, 0.42]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `全军移速 +${Math.round(this.levels.moveSpeedBonus[i] * 100)}%`;
    }
  },
  {
    id: 'dawan',
    slot: 'mount_off',
    tier: 'rare',
    name: '大宛',
    icon: '🐴',
    maxLevel: 3,
    levels: {
      rangedRangeBonus: [40, 75, 110]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `远程射程 +${this.levels.rangedRangeBonus[i]}`;
    }
  },
  {
    id: 'zixing',
    slot: 'mount_off',
    tier: 'common',
    name: '紫骍',
    icon: '⚡',
    maxLevel: 3,
    levels: {
      critBonus: [0.10, 0.18, 0.28]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `全军暴击 +${Math.round(this.levels.critBonus[i] * 100)}%`;
    }
  },

  // ===== 防御马 +1 (3 件) =====
  {
    id: 'dilu',
    slot: 'mount_def',
    tier: 'rare',
    name: '的卢',
    icon: '🦄',
    maxLevel: 3,
    levels: {
      dodgeBonus: [0.08, 0.15, 0.22],
      castleDR: [0.15, 0.25, 0.35]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `闪避+${Math.round(this.levels.dodgeBonus[i] * 100)}% 城减伤`;
    }
  },
  {
    id: 'jueying',
    slot: 'mount_def',
    tier: 'common',
    name: '绝影',
    icon: '🌑',
    maxLevel: 3,
    levels: {
      stunResistBonus: [0.25, 0.45, 0.70],
      hpPct: [0.12, 0.22, 0.35]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `血+${Math.round(this.levels.hpPct[i] * 100)}% 抗控`;
    }
  },
  {
    id: 'zhuahuang',
    slot: 'mount_def',
    tier: 'legend',
    name: '爪黄飞电',
    icon: '👑',
    maxLevel: 3,
    levels: {
      goldRateBonus: [3, 6, 10],
      handRefillSpeed: [0.15, 0.25, 0.35]
    },
    shortDesc(lv = 1) {
      const i = Math.max(0, Math.min(2, lv - 1));
      return `饷+${this.levels.goldRateBonus[i]}/s 补牌+${Math.round(this.levels.handRefillSpeed[i] * 100)}%`;
    }
  }
];

export const SUPPLY_FALLBACK_RELIC = {
  id: '__supply__',
  slot: 'supply',
  tier: 'legend',
  name: '五谷丰登',
  icon: '🌾',
  maxLevel: 1,
  isSupplyFallback: true,
  shortDesc() {
    return '城血+350 军饷+180';
  }
};

export function createEmptyEndlessLoadout() {
  return {
    weapon: [],
    armor: [],
    mount_off: [],
    mount_def: []
  };
}

export function getEndlessRelicById(id) {
  if (id === SUPPLY_FALLBACK_RELIC.id) return SUPPLY_FALLBACK_RELIC;
  return ENDLESS_RELICS.find(r => r.id === id) || null;
}

export function findEquippedRelic(loadout, id) {
  if (!loadout || !id) return null;
  for (const slotKey of Object.keys(ENDLESS_RELIC_SLOTS)) {
    const arr = Array.isArray(loadout[slotKey]) ? loadout[slotKey] : [];
    const idx = arr.findIndex(item => item && item.id === id);
    if (idx >= 0) {
      return { slot: slotKey, index: idx, item: arr[idx] };
    }
  }
  return null;
}

function _shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function _buildChoiceDescriptor(loadout, relic) {
  const existing = findEquippedRelic(loadout, relic.id);
  const currentLevel = existing ? existing.item.level : 0;
  const nextLevel = Math.min(relic.maxLevel, currentLevel + 1);
  const isUpgrade = Boolean(existing);
  const slotArr = Array.isArray(loadout?.[relic.slot]) ? loadout[relic.slot] : [];
  const slotMax = ENDLESS_RELIC_SLOTS[relic.slot]?.max || 1;
  const needsReplace = !isUpgrade && slotArr.length >= slotMax;
  const existingInSlot = needsReplace
    ? slotArr.map((it, idx) => ({ idx, id: it.id, level: it.level, relic: getEndlessRelicById(it.id) }))
    : [];
  return {
    relic,
    currentLevel,
    nextLevel,
    isUpgrade,
    needsReplace,
    existingInSlot
  };
}

export function rollEndlessDraftChoices(loadout, { wave = 1, highTierOnly = false, excludeIds = [] } = {}) {
  const excl = new Set(Array.isArray(excludeIds) ? excludeIds : []);
  const eligibleAll = ENDLESS_RELICS.filter(r => {
    const eq = findEquippedRelic(loadout, r.id);
    return !eq || eq.item.level < r.maxLevel;
  });

  if (eligibleAll.length === 0) {
    return [{
      relic: SUPPLY_FALLBACK_RELIC,
      currentLevel: 0,
      nextLevel: 1,
      isUpgrade: false,
      needsReplace: false,
      existingInSlot: []
    }];
  }

  let pool = eligibleAll;
  if (highTierOnly) {
    const highPool = eligibleAll.filter(r => r.tier === 'rare' || r.tier === 'legend');
    if (highPool.length >= 3) {
      pool = highPool;
    } else if (highPool.length > 0) {
      const rest = eligibleAll.filter(r => r.tier === 'common');
      pool = [...highPool, ..._shuffle(rest)];
    }
  }

  const preferred = pool.filter(r => !excl.has(r.id));
  const picked = [];
  const pickFrom = (arr) => {
    const list = _shuffle(arr);
    for (const r of list) {
      if (picked.length >= 3) break;
      if (!picked.some(p => p.id === r.id)) picked.push(r);
    }
  };

  if (highTierOnly) {
    pickFrom(preferred.filter(r => r.tier === 'rare' || r.tier === 'legend'));
    pickFrom(preferred);
    pickFrom(pool.filter(r => r.tier === 'rare' || r.tier === 'legend'));
    pickFrom(eligibleAll);
  } else {
    // 常规波次适度偏向升级与未满槽新装，并保证波次越高神品率略升
    const weightHigh = wave >= 6 ? 1.25 : 1;
    const weighted = preferred.map(r => {
      let w = 1;
      if (findEquippedRelic(loadout, r.id)) w *= 1.35;
      if (r.tier === 'legend') w *= 0.85 * weightHigh;
      return { r, score: Math.random() * w };
    }).sort((a, b) => b.score - a.score).map(x => x.r);
    for (const r of weighted) {
      if (picked.length >= 3) break;
      picked.push(r);
    }
    pickFrom(pool);
    pickFrom(eligibleAll);
  }

  return picked.slice(0, 3).map(r => _buildChoiceDescriptor(loadout, r));
}

export function applyEndlessRelicPick(loadout, relicId, replaceIndex = -1) {
  const relic = getEndlessRelicById(relicId);
  if (!relic || relic.isSupplyFallback) return { ok: false, reason: 'invalid' };
  const slotKey = relic.slot;
  const slotCfg = ENDLESS_RELIC_SLOTS[slotKey];
  if (!slotCfg) return { ok: false, reason: 'slot' };
  if (!Array.isArray(loadout[slotKey])) loadout[slotKey] = [];
  const arr = loadout[slotKey];

  const existingIdx = arr.findIndex(it => it && it.id === relicId);
  if (existingIdx >= 0) {
    const item = arr[existingIdx];
    const oldLevel = item.level;
    item.level = Math.min(relic.maxLevel, item.level + 1);
    return { ok: true, action: 'upgrade', relic, oldLevel, newLevel: item.level };
  }

  if (arr.length < slotCfg.max) {
    arr.push({ id: relicId, level: 1 });
    return { ok: true, action: 'equip', relic, oldLevel: 0, newLevel: 1 };
  }

  const targetIdx = (slotCfg.max === 1) ? 0 : replaceIndex;
  if (targetIdx < 0 || targetIdx >= arr.length) {
    return { ok: false, reason: 'need_replace' };
  }
  const replacedItem = arr[targetIdx];
  const replacedRelic = getEndlessRelicById(replacedItem?.id);
  arr[targetIdx] = { id: relicId, level: 1 };
  return { ok: true, action: 'replace', relic, replacedRelic, newLevel: 1 };
}

export function aggregateEndlessRelics(loadout) {
  const buffs = {
    atkSpeedBonus: 0,
    armorPierce: 0,
    chillChance: 0,
    freezeOnMax: false,
    executeBonus: 0,
    meleeSplash: 0,
    atkPct: 0,
    knockbackPx: 0,
    fireBurnDmg: 0,
    baguaChance: 0,
    tengjiaDR: 0,
    fireVuln: 0,
    maxHitCapRatio: 0,
    heroDeathCastleHeal: 0,
    minionFlatBlock: 0,
    moveSpeedBonus: 0,
    rangedRangeBonus: 0,
    critBonus: 0,
    dodgeBonus: 0,
    castleDR: 0,
    stunResistBonus: 0,
    hpPct: 0,
    goldRateBonus: 0,
    handRefillSpeed: 0
  };
  if (!loadout) return buffs;

  const allItems = [
    ...(loadout.weapon || []),
    ...(loadout.armor || []),
    ...(loadout.mount_off || []),
    ...(loadout.mount_def || [])
  ];

  allItems.forEach(item => {
    if (!item) return;
    const relic = getEndlessRelicById(item.id);
    if (!relic || !relic.levels) return;
    const i = Math.max(0, Math.min(2, (item.level || 1) - 1));
    const lv = relic.levels;
    if (lv.atkSpeedBonus) buffs.atkSpeedBonus += lv.atkSpeedBonus[i];
    if (lv.armorPierce) buffs.armorPierce = Math.min(1, buffs.armorPierce + lv.armorPierce[i]);
    if (lv.chillChance) buffs.chillChance = Math.min(0.85, buffs.chillChance + lv.chillChance[i]);
    if (lv.freezeOnMax && lv.freezeOnMax[i]) buffs.freezeOnMax = true;
    if (lv.executeBonus) buffs.executeBonus += lv.executeBonus[i];
    if (lv.meleeSplash) buffs.meleeSplash += lv.meleeSplash[i];
    if (lv.atkPct) buffs.atkPct += lv.atkPct[i];
    if (lv.knockbackPx) buffs.knockbackPx = Math.max(buffs.knockbackPx, lv.knockbackPx[i]);
    if (lv.fireBurnDmg) buffs.fireBurnDmg += lv.fireBurnDmg[i];
    if (lv.baguaChance) buffs.baguaChance = Math.min(0.65, buffs.baguaChance + lv.baguaChance[i]);
    if (lv.tengjiaDR) buffs.tengjiaDR = Math.min(0.75, buffs.tengjiaDR + lv.tengjiaDR[i]);
    if (lv.fireVuln) buffs.fireVuln = Math.max(buffs.fireVuln, lv.fireVuln[i]);
    if (lv.maxHitCapRatio) {
      buffs.maxHitCapRatio = buffs.maxHitCapRatio > 0
        ? Math.min(buffs.maxHitCapRatio, lv.maxHitCapRatio[i])
        : lv.maxHitCapRatio[i];
    }
    if (lv.heroDeathCastleHeal) buffs.heroDeathCastleHeal += lv.heroDeathCastleHeal[i];
    if (lv.minionFlatBlock) buffs.minionFlatBlock += lv.minionFlatBlock[i];
    if (lv.moveSpeedBonus) buffs.moveSpeedBonus += lv.moveSpeedBonus[i];
    if (lv.rangedRangeBonus) buffs.rangedRangeBonus += lv.rangedRangeBonus[i];
    if (lv.critBonus) buffs.critBonus += lv.critBonus[i];
    if (lv.dodgeBonus) buffs.dodgeBonus += lv.dodgeBonus[i];
    if (lv.castleDR) buffs.castleDR = Math.min(0.65, buffs.castleDR + lv.castleDR[i]);
    if (lv.stunResistBonus) buffs.stunResistBonus += lv.stunResistBonus[i];
    if (lv.hpPct) buffs.hpPct += lv.hpPct[i];
    if (lv.goldRateBonus) buffs.goldRateBonus += lv.goldRateBonus[i];
    if (lv.handRefillSpeed) buffs.handRefillSpeed += lv.handRefillSpeed[i];
  });

  return buffs;
}

export function flattenEndlessLoadout(loadout) {
  const slots = [
    { slotKey: 'weapon', index: 0, shortLabel: '武' },
    { slotKey: 'weapon', index: 1, shortLabel: '武' },
    { slotKey: 'armor', index: 0, shortLabel: '防' },
    { slotKey: 'armor', index: 1, shortLabel: '防' },
    { slotKey: 'mount_off', index: 0, shortLabel: '-1' },
    { slotKey: 'mount_def', index: 0, shortLabel: '+1' }
  ];
  return slots.map(s => {
    const arr = Array.isArray(loadout?.[s.slotKey]) ? loadout[s.slotKey] : [];
    const item = arr[s.index] || null;
    const relic = item ? getEndlessRelicById(item.id) : null;
    return {
      ...s,
      item,
      relic,
      level: item ? item.level : 0
    };
  });
}
