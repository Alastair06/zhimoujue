// 《吞食三国传》曹操传式名将成长与兵种三阶转职系统 (Lv.1~30 + Lv.10一转 + Lv.20二转)

export const MAX_HERO_LEVEL = 30;
export const PROMOTE_T1_LEVEL = 10;
export const PROMOTE_T2_LEVEL = 20;

export const PROMOTE_T1_COST = { silver: 300, goldIngots: 0 };
export const PROMOTE_T2_COST = { silver: 600, goldIngots: 20 };

// 五大兵种职系三阶晋升表
export const CLASS_BRANCHES = {
  sovereign: [
    { name: "义从督尉", badge: "🌱", color: "#64748b", hpPct: 0, atkPct: 0, rangeBonus: 0, initialMorale: 0 },
    { name: "镇军牧伯", badge: "🥈", color: "#0284c7", hpPct: 0.12, atkPct: 0.12, rangeBonus: 0, initialMorale: 10 },
    { name: "九锡雄主", badge: "👑", color: "#d97706", hpPct: 0.25, atkPct: 0.25, rangeBonus: 15, initialMorale: 20 }
  ],
  infantry: [
    { name: "陷阵甲士", badge: "🛡️", color: "#64748b", hpPct: 0, atkPct: 0, rangeBonus: 0, initialMorale: 0 },
    { name: "虎卫重铠", badge: "🥈", color: "#059669", hpPct: 0.14, atkPct: 0.10, rangeBonus: 5, initialMorale: 8 },
    { name: "镇国武圣", badge: "👑", color: "#d97706", hpPct: 0.28, atkPct: 0.22, rangeBonus: 15, initialMorale: 18 }
  ],
  cavalry: [
    { name: "轻骑骁尉", badge: "🐎", color: "#64748b", hpPct: 0, atkPct: 0, rangeBonus: 0, initialMorale: 0 },
    { name: "虎豹突骑", badge: "🥈", color: "#2563eb", hpPct: 0.10, atkPct: 0.14, rangeBonus: 5, initialMorale: 10 },
    { name: "无双飞将", badge: "👑", color: "#dc2626", hpPct: 0.22, atkPct: 0.28, rangeBonus: 15, initialMorale: 20 }
  ],
  archer: [
    { name: "游击神射", badge: "🏹", color: "#64748b", hpPct: 0, atkPct: 0, rangeBonus: 0, initialMorale: 0 },
    { name: "穿云连弩", badge: "🥈", color: "#d97706", hpPct: 0.08, atkPct: 0.14, rangeBonus: 25, initialMorale: 8 },
    { name: "百步射雕手", badge: "👑", color: "#ea580c", hpPct: 0.18, atkPct: 0.28, rangeBonus: 50, initialMorale: 18 }
  ],
  strategist: [
    { name: "随军参佐", badge: "📜", color: "#64748b", hpPct: 0, atkPct: 0, rangeBonus: 0, initialMorale: 0 },
    { name: "奇佐都督", badge: "🥈", color: "#7c3aed", hpPct: 0.10, atkPct: 0.14, rangeBonus: 20, initialMorale: 12 },
    { name: "经天大都督", badge: "👑", color: "#4f46e5", hpPct: 0.20, atkPct: 0.28, rangeBonus: 40, initialMorale: 25 }
  ]
};

export const HERO_CLASS_MAP = {
  // 蜀汉
  liubei: "sovereign", guanyu: "infantry", zhangfei: "infantry", zhaoyun: "cavalry",
  zhugeliang: "strategist", pangtong: "strategist", huangzhong: "archer", machao: "cavalry",
  weiyan: "infantry", jiangwei: "cavalry",
  // 东吴
  sunquan: "sovereign", sunce: "cavalry", zhouyu: "strategist", lusu: "strategist",
  lvmeng: "infantry", luxun: "strategist", ganning: "cavalry", taishici: "archer",
  zhoutai: "infantry", huanggai: "infantry",
  // 曹魏
  caocao: "sovereign", simayi: "strategist", guojia: "strategist", xiahoudun: "infantry",
  xiahouyuan: "archer", zhangliao: "cavalry", caoren: "infantry", dianwei: "infantry",
  xuchu: "infantry", pangde: "cavalry",
  // 群雄
  lvbu: "cavalry", diaochan: "strategist", dongzhuo: "sovereign", yuanshao: "sovereign",
  yanliang: "infantry", wenchou: "cavalry", jiling: "infantry", zhangren: "archer",
  menghuo: "infantry", zhangjiao: "strategist",
  // 三国杀新增名将与神将
  zhenji: "strategist", huangyueying: "strategist", daqiao: "strategist",
  sunshangxiang: "archer", huatuo: "strategist", xiaoqiao: "strategist",
  xunyu: "strategist", wolong_zhugeliang: "strategist", xuhuang: "infantry",
  zhurong: "archer", sunjian: "infantry", jiaxu: "strategist",
  shen_guanyu: "infantry", shen_lvmeng: "strategist", shen_zhouyu: "strategist",
  shen_zhugeliang: "strategist", shen_lvbu: "cavalry"
};

export function getHeroBranch(heroId) {
  return HERO_CLASS_MAP[heroId] || "infantry";
}

export function getHeroClassInfo(heroId, tier = 0) {
  const branchKey = getHeroBranch(heroId);
  const list = CLASS_BRANCHES[branchKey] || CLASS_BRANCHES.infantry;
  const clampedTier = Math.max(0, Math.min(2, tier || 0));
  return { branchKey, tier: clampedTier, ...list[clampedTier] };
}

export function getExpToNextLevel(lv) {
  if (lv >= MAX_HERO_LEVEL) return 0;
  return 100 + (lv - 1) * 20;
}

export function normalizeHeroProgressRecord(rec) {
  const lv = (rec && typeof rec.lv === 'number' && !Number.isNaN(rec.lv))
    ? Math.max(1, Math.min(MAX_HERO_LEVEL, Math.floor(rec.lv)))
    : 1;
  const maxTierAllowed = lv >= PROMOTE_T2_LEVEL ? 2 : (lv >= PROMOTE_T1_LEVEL ? 1 : 0);
  const rawTier = (rec && typeof rec.tier === 'number' && !Number.isNaN(rec.tier)) ? Math.floor(rec.tier) : 0;
  return {
    lv,
    exp: (rec && typeof rec.exp === 'number' && !Number.isNaN(rec.exp)) ? Math.max(0, Math.floor(rec.exp)) : 0,
    tier: Math.max(0, Math.min(maxTierAllowed, rawTier)),
    kills: (rec && typeof rec.kills === 'number') ? Math.max(0, Math.floor(rec.kills)) : 0,
    deployments: (rec && typeof rec.deployments === 'number') ? Math.max(0, Math.floor(rec.deployments)) : 0
  };
}

export function getHeroGrowthBonuses(heroId, record) {
  const r = normalizeHeroProgressRecord(record);
  const lvMinusOne = r.lv - 1;
  const cls = getHeroClassInfo(heroId, r.tier);

  // 每级平滑成长（30 级基础 +450 HP / +72 ATK / +0.25 SPD / +9 DEF），再叠加一转/二转倍率
  const flatHp = lvMinusOne * 16;
  const flatAtk = Math.floor(lvMinusOne * 2.5);
  const flatSpeed = Number((Math.floor(lvMinusOne / 5) * 0.05).toFixed(2));
  const flatDefense = Math.floor(lvMinusOne / 3);

  return {
    lv: r.lv,
    exp: r.exp,
    nextExp: getExpToNextLevel(r.lv),
    tier: r.tier,
    className: cls.name,
    classBadge: cls.badge,
    classColor: cls.color,
    hp: flatHp,
    atk: flatAtk,
    speed: flatSpeed,
    defense: flatDefense,
    hpPct: cls.hpPct || 0,
    atkPct: cls.atkPct || 0,
    rangeBonus: cls.rangeBonus || 0,
    initialMorale: cls.initialMorale || 0
  };
}

export function grantHeroExp(saveData, heroId, amount, killsDelta = 0, deployedDelta = 0) {
  if (!saveData || !heroId) return null;
  if (!saveData.heroProgress) saveData.heroProgress = {};
  const rec = normalizeHeroProgressRecord(saveData.heroProgress[heroId]);
  const oldLv = rec.lv;

  rec.kills += Math.max(0, killsDelta);
  rec.deployments += Math.max(0, deployedDelta);

  let gain = Math.max(0, Math.floor(amount));
  while (gain > 0 && rec.lv < MAX_HERO_LEVEL) {
    const need = getExpToNextLevel(rec.lv);
    if (rec.exp + gain >= need) {
      gain -= (need - rec.exp);
      rec.lv++;
      rec.exp = 0;
    } else {
      rec.exp += gain;
      gain = 0;
    }
  }
  if (rec.lv >= MAX_HERO_LEVEL) {
    rec.exp = 0;
  }

  saveData.heroProgress[heroId] = rec;
  const canPromoteT1 = rec.lv >= PROMOTE_T1_LEVEL && rec.tier === 0;
  const canPromoteT2 = rec.lv >= PROMOTE_T2_LEVEL && rec.tier === 1;
  return {
    heroId,
    oldLv,
    newLv: rec.lv,
    leveledUp: rec.lv > oldLv,
    expGained: Math.max(0, Math.floor(amount)),
    tier: rec.tier,
    canPromote: canPromoteT1 || canPromoteT2,
    nextPromoteTier: canPromoteT1 ? 1 : (canPromoteT2 ? 2 : null)
  };
}

export function getPromoteRequirement(heroId, record) {
  const r = normalizeHeroProgressRecord(record);
  if (r.tier === 0) {
    return {
      targetTier: 1,
      reqLv: PROMOTE_T1_LEVEL,
      cost: PROMOTE_T1_COST,
      targetClass: getHeroClassInfo(heroId, 1)
    };
  }
  if (r.tier === 1) {
    return {
      targetTier: 2,
      reqLv: PROMOTE_T2_LEVEL,
      cost: PROMOTE_T2_COST,
      targetClass: getHeroClassInfo(heroId, 2)
    };
  }
  return null;
}

export function tryPromoteHero(saveData, heroId) {
  if (!saveData) return { ok: false, reason: "存档异常" };
  if (!saveData.heroProgress) saveData.heroProgress = {};
  const rec = normalizeHeroProgressRecord(saveData.heroProgress[heroId]);
  const req = getPromoteRequirement(heroId, rec);
  if (!req) return { ok: false, reason: "已达最高兵种阶位" };
  if (rec.lv < req.reqLv) {
    return { ok: false, reason: `需名将达到 Lv.${req.reqLv} 方可转职` };
  }
  if ((saveData.silver || 0) < req.cost.silver) {
    return { ok: false, reason: `银两不足（需 ${req.cost.silver} 🥈）` };
  }
  if ((saveData.goldIngots || 0) < req.cost.goldIngots) {
    return { ok: false, reason: `元宝不足（需 ${req.cost.goldIngots} 💰）` };
  }
  saveData.silver -= req.cost.silver;
  saveData.goldIngots -= req.cost.goldIngots;
  rec.tier = req.targetTier;
  saveData.heroProgress[heroId] = rec;
  return { ok: true, tier: rec.tier, newClass: req.targetClass };
}
