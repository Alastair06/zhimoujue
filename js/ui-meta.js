// 《三国英雄传》三国杀 50 大名将元数据、武庙官阶与势力星级宝箱配置
import { SGS_GENERALS_50 } from './sgs-generals-data.js';

export const HERO_META = Object.fromEntries(
  SGS_GENERALS_50.map(g => [
    g.heroId,
    {
      id: g.heroId,
      sgsId: g.sgsId,
      name: g.name,
      title: g.title,
      camp: g.camp,
      faction: g.faction,
      pack: g.pack,
      packShort: g.packShort,
      isGod: g.isGod,
      maxHpMagatama: g.maxHpMagatama,
      avatar: g.pixelAvatar,
      spriteKey: g.spriteKey,
      btnId: `btn-spawn-${g.heroId}`,
      overlayId: `deployed-${g.heroId}`,
      cost: g.cost,
      job: g.title,
      shout: (g.quotes && g.quotes[0]) || `${g.name}在此！`,
      color: g.color,
      skills: g.skills
    }
  ])
);

// ================= 🏛️ 武庙官阶荣誉谱 (8 阶官爵天梯与全军战力加成) =================
export const MILITARY_RANKS = [
  { rank: 1, name: "从九品 · 义从伍长", minStars: 0, icon: "🎖️", buffDesc: "全军攻击 +0%, 护甲 +0", atkBonus: 0.00, defBonus: 0, motto: "裹粮从征，初试锋芒于行阵之间。" },
  { rank: 2, name: "正九品 · 破贼什长", minStars: 10, icon: "🎖️", buffDesc: "全军攻击 +2%, 护甲 +1", atkBonus: 0.02, defBonus: 1, motto: "斩将搴旗，破贼立功。" },
  { rank: 3, name: "从八品 · 别部司马", minStars: 25, icon: "🏅", buffDesc: "全军攻击 +4%, 护甲 +2", atkBonus: 0.04, defBonus: 2, motto: "引军偏师，分定诸郡。" },
  { rank: 4, name: "正八品 · 抚军都尉", minStars: 45, icon: "🏅", buffDesc: "全军攻击 +6%, 护甲 +3", atkBonus: 0.06, defBonus: 3, motto: "抚驭士马，严明军令，绥靖戎行。" },
  { rank: 5, name: "从七品 · 折冲校尉", minStars: 70, icon: "🎖️", buffDesc: "全军攻击 +8%, 护甲 +4", atkBonus: 0.08, defBonus: 4, motto: "折冲千里，勇冠三军。" },
  { rank: 6, name: "正七品 · 偏将军", minStars: 95, icon: "👑", buffDesc: "全军攻击 +10%, 护甲 +5", atkBonus: 0.10, defBonus: 5, motto: "受命前驱，扫荡群凶。" },
  { rank: 7, name: "从六品 · 镇军将军", minStars: 115, icon: "👑", buffDesc: "全军攻击 +12%, 护甲 +6", atkBonus: 0.12, defBonus: 6, motto: "受脤出征，威震疆宇，克定祸乱。" },
  { rank: 8, name: "正一品 · 天下大将军", minStars: 128, icon: "⚔️", buffDesc: "全军攻击 +15%, 护甲 +8", atkBonus: 0.15, defBonus: 8, motto: "节制天下诸军，秉钺总戎，位极人臣！" }
];

export function getMilitaryRank(totalStars) {
  let curRank = MILITARY_RANKS[0];
  let nextRank = null;
  for (let i = 0; i < MILITARY_RANKS.length; i++) {
    if (totalStars >= MILITARY_RANKS[i].minStars) {
      curRank = MILITARY_RANKS[i];
      nextRank = MILITARY_RANKS[i + 1] || null;
    } else {
      if (!nextRank) nextRank = MILITARY_RANKS[i];
      break;
    }
  }
  const progressRatio = nextRank 
    ? Math.min(1, Math.max(0, (totalStars - curRank.minStars) / (nextRank.minStars - curRank.minStars)))
    : 1.0;
  return { curRank, nextRank, progressRatio, totalStars };
}

// ================= 🎁 四大势力章节满星宝箱配置表 =================
export const FACTION_STAR_CHESTS = {
  shu: [
    { id: "shu_15", stars: 15, name: "涿鹿初捷 · 犒军锦匣", copper: 1500, silver: 300, goldIngots: 30, equipReward: "tiebi_kai", shardReward: null, desc: "赐铜钱千五百、白银三百两、元宝三十铤，颁玄甲【铁壁重铠】！" },
    { id: "shu_35", stars: 35, name: "威震华夏 · 赐爵赐印", copper: 4000, silver: 800, goldIngots: 80, equipReward: null, shardReward: { equipId: "qinglong_dao", name: "青龙偃月刀", count: 8 }, desc: "赐铜钱四千、白银八百两、元宝八十铤，拔赐【青龙偃月刀】残卷x8！" },
    { id: "shu_50", stars: 50, name: "汉中称王 · 御赐王库金匮", copper: 10000, silver: 2000, goldIngots: 200, equipReward: "yitian_jian", shardReward: null, desc: "赐铜钱万贯、白银两千两、元宝两百铤，特赐绝世神兵【倚天剑】！" }
  ],
  wei: [
    { id: "wei_8", stars: 8, name: "陈留义兵 · 奉檄颁赏", copper: 1200, silver: 250, goldIngots: 25, equipReward: "jingtiejian", shardReward: null, desc: "赐铜钱千二百、白银二百五十两、元宝二十五铤，赐配【精铁剑】！" },
    { id: "wei_18", stars: 18, name: "官渡定鼎 · 孟德犒功匣", copper: 3500, silver: 700, goldIngots: 70, equipReward: null, shardReward: { equipId: "fangtian_huaji", name: "方天画戟", count: 8 }, desc: "赐铜钱三千五百、白银七百两、元宝七十铤，授【方天画戟】残印x8！" },
    { id: "wei_25", stars: 25, name: "九锡魏王 · 封疆重器", copper: 8000, silver: 1600, goldIngots: 160, equipReward: "chitu_ma", shardReward: null, desc: "赐铜钱八千、白银千六百两、元宝百六十铤，御赐名驹【赤兔神驹】！" }
  ],
  wu: [
    { id: "wu_8", stars: 8, name: "经略江东 · 拔萃策勋匣", copper: 1200, silver: 250, goldIngots: 25, equipReward: "baodiao_gong", shardReward: null, desc: "赐铜钱千二百、白银二百五十两、元宝二十五铤，颁神弓【宝雕金弓】！" },
    { id: "wu_18", stars: 18, name: "赤壁风云 · 都督犒军匣", copper: 3500, silver: 700, goldIngots: 70, equipReward: null, shardReward: { equipId: "shoumian_kai", name: "兽面吞云铠", count: 8 }, desc: "赐铜钱三千五百、白银七百两、元宝七十铤，赏【兽面吞云铠】秘卷x8！" },
    { id: "wu_25", stars: 25, name: "鼎立江东 · 至尊御赐金匮", copper: 8000, silver: 1600, goldIngots: 160, equipReward: "yitian_jian", shardReward: null, desc: "赐铜钱八千、白银千六百两、元宝百六十铤，特赐至宝神兵【倚天剑】！" }
  ],
  qun: [
    { id: "qun_6", stars: 6, name: "风云初动 · 戡乱赏金", copper: 1000, silver: 200, goldIngots: 20, equipReward: "tiebi_kai", shardReward: null, desc: "赐铜钱千文、白银两百两、元宝二十铤，赏赐精铠【铁壁重铠】！" },
    { id: "qun_15", stars: 15, name: "诸侯逐鹿 · 霸府封赏", copper: 3000, silver: 600, goldIngots: 60, equipReward: null, shardReward: { equipId: "zhanjin_qiang", name: "湛金虎头枪", count: 8 }, desc: "赐铜钱三千、白银六百两、元宝六十铤，颁赐【湛金虎头枪】兵符x8！" },
    { id: "qun_22", stars: 22, name: "裂土分疆 · 问鼎秘匮", copper: 7000, silver: 1400, goldIngots: 140, equipReward: "dilu_ma", shardReward: null, desc: "赐铜钱七千、白银千四百两、元宝百四十铤，赐极品名骏【的卢神骏】！" }
  ]
};

// ================= 🔖 三国杀将印馆 · 五大将印配置 =================
export const GENERAL_SEALS_CONFIG = [
  {
    id: "huwei",
    name: "虎卫印",
    icon: "🛡️",
    maxLevel: 10,
    statText: (lv) => `步血+${lv * 35} · 防+${lv * 4} · 抗控+${lv * 4}%`
  },
  {
    id: "shenshe",
    name: "神射印",
    icon: "🏹",
    maxLevel: 10,
    statText: (lv) => `弓攻+${lv * 4} · 暴+${lv * 2}%${lv >= 3 ? " · 箭塔" : " · 3级箭塔"}`
  },
  {
    id: "xiaoqi",
    name: "骁骑印",
    icon: "🐎",
    maxLevel: 10,
    statText: (lv) => `闪避+${(lv * 1.8).toFixed(1)}% · 吸血+${(lv * 1.8).toFixed(1)}%`
  },
  {
    id: "qice",
    name: "奇策印",
    icon: "📜",
    maxLevel: 10,
    statText: (lv) => `产速+${lv * 2}/s · 火雷+${lv * 35}`
  },
  {
    id: "jiancheng",
    name: "坚城印",
    icon: "🏰",
    maxLevel: 10,
    statText: (lv) => `城墙上限 +${lv * 380}`
  }
];

export function getSealUpgradeCost(currentLevel) {
  return 100 + Math.max(0, Number(currentLevel) || 0) * 35;
}

if (typeof window !== 'undefined') {
  window.MILITARY_RANKS = MILITARY_RANKS;
  window.getMilitaryRank = getMilitaryRank;
  window.FACTION_STAR_CHESTS = FACTION_STAR_CHESTS;
  window.GENERAL_SEALS_CONFIG = GENERAL_SEALS_CONFIG;
}

