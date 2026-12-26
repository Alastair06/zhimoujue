// 《吞食三国传》讨伐魔将（斗地主）地主配置与倍率数据

export const BOSS_RAID_LANDLORDS = [
  {
    id: 'shen_lvbu',
    heroId: 'lvbu',
    name: '神吕布',
    title: '魔神降临',
    terrain: 'volcano',
    weather: 'fire_embers',
    terrainTag: '火山',
    baseCastleHp: 2600,
    baseBossHp: 1650,
    baseBossAtk: 105,
    bahuIntervalMs: 15000,
    bahuCards: ['nanman', 'wanjian', 'huogong'],
    escortWave: ['cavalry', 'infantry'],
    feiyangShout: '神愤爆发！众生伏诛！',
    accent: '#dc2626',
    avatar: 'assets/generals/lvbu_128.png'
  },
  {
    id: 'shen_guanyu',
    heroId: 'guanyu',
    name: '神关羽',
    title: '鬼神再临',
    terrain: 'naval',
    weather: 'mist',
    terrainTag: '赤壁',
    baseCastleHp: 2500,
    baseBossHp: 1550,
    baseBossAtk: 98,
    bahuIntervalMs: 16000,
    bahuCards: ['nanman', 'lebusishu', 'wanjian'],
    escortWave: ['cavalry', 'archer'],
    feiyangShout: '武神降世！青龙破阵！',
    accent: '#15803d',
    avatar: 'assets/generals/guanyu_128.png'
  },
  {
    id: 'shen_zhouyu',
    heroId: 'zhouyu',
    name: '神周瑜',
    title: '赤壁火神',
    terrain: 'volcano',
    weather: 'fire_embers',
    terrainTag: '火山',
    baseCastleHp: 2450,
    baseBossHp: 1400,
    baseBossAtk: 92,
    bahuIntervalMs: 14000,
    bahuCards: ['tiesuo', 'huogong', 'wanjian'],
    escortWave: ['archer', 'infantry'],
    feiyangShout: '业炎焚天！连环俱灭！',
    accent: '#ea580c',
    avatar: 'assets/generals/zhouyu_128.webp'
  },
  {
    id: 'shen_zhugeliang',
    heroId: 'zhugeliang',
    name: '神诸葛亮',
    title: '七星天命',
    terrain: 'snow',
    weather: 'snow',
    terrainTag: '雪地',
    baseCastleHp: 2500,
    baseBossHp: 1450,
    baseBossAtk: 90,
    bahuIntervalMs: 15000,
    bahuCards: ['shandian', 'lebusishu', 'tiesuo'],
    escortWave: ['archer', 'catapult'],
    feiyangShout: '狂风大雾！天雷降罚！',
    accent: '#2563eb',
    avatar: 'assets/generals/zhugeliang_128.png'
  },
  {
    id: 'zhangjiao',
    heroId: 'zhangjiao',
    name: '魔张角',
    title: '天公雷劫',
    terrain: 'desert',
    weather: 'sand',
    terrainTag: '大漠',
    baseCastleHp: 2400,
    baseBossHp: 1380,
    baseBossAtk: 88,
    bahuIntervalMs: 13000,
    bahuCards: ['shandian', 'nanman', 'wanjian'],
    escortWave: ['infantry', 'infantry', 'archer'],
    feiyangShout: '苍天已死！黄巾雷劫！',
    accent: '#b45309',
    avatar: 'assets/generals/zhangjiao_128.webp'
  }
];

export const BOSS_RAID_MULTIPLIERS = {
  1: {
    mult: 1,
    hpScale: 1.0,
    atkScale: 1.0,
    goldRateBonus: 0,
    label: '1倍',
    firstWin: { copper: 420, silver: 120, goldIngots: 15, exp: 90 },
    repeatWin: { copper: 160, silver: 40, goldIngots: 0, exp: 45 }
  },
  2: {
    mult: 2,
    hpScale: 1.38,
    atkScale: 1.22,
    goldRateBonus: 3,
    label: '2倍',
    firstWin: { copper: 630, silver: 180, goldIngots: 25, exp: 135 },
    repeatWin: { copper: 240, silver: 60, goldIngots: 5, exp: 70 }
  },
  3: {
    mult: 3,
    hpScale: 1.8,
    atkScale: 1.45,
    goldRateBonus: 6,
    label: '3倍',
    firstWin: { copper: 920, silver: 260, goldIngots: 40, exp: 200 },
    repeatWin: { copper: 350, silver: 90, goldIngots: 10, exp: 100 }
  }
};

export function getBossRaidLandlord(id) {
  return BOSS_RAID_LANDLORDS.find(b => b.id === id) || BOSS_RAID_LANDLORDS[0];
}

export function getBossRaidMultiplier(mult) {
  const key = Number(mult);
  return BOSS_RAID_MULTIPLIERS[key] || BOSS_RAID_MULTIPLIERS[1];
}

export function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
