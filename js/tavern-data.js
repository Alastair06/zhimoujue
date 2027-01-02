// 《吞食三国传》三国酒馆战棋 · 50 名将酒馆元数据 / 双羁绊 / 8 路主公 / 战斗锦囊
import { SGS_GENERALS_50, SGS_BY_HERO_ID } from './sgs-generals-data.js';

export const TAVERN_ROLES = {
  huwei:   { key: 'huwei',   name: '虎卫', icon: '🛡️', thresholds: [2, 4, 6], desc: '开战获 20%/40%/65% 护盾' },
  xiaoqi:  { key: 'xiaoqi',  name: '骁骑', icon: '🐎', thresholds: [2, 4],    desc: '暴击 +25%/50% 并提速' },
  shenshe: { key: 'shenshe', name: '神射', icon: '🏹', thresholds: [2, 4],    desc: '攻速 +25%/55% 射程+1' },
  moushi:  { key: 'moushi',  name: '谋士', icon: '📜', thresholds: [2, 4],    desc: '初始怒气 +35/+70 技伤+25%/55%' },
  fuzuo:   { key: 'fuzuo',   name: '辅佐', icon: '🌿', thresholds: [2, 4],    desc: '全军每秒回血 3%/6%' }
};

export const TAVERN_FACTIONS = {
  wei: { key: 'wei', name: '魏', icon: '🔵', thresholds: [2, 4, 6], desc: '受击减伤 12%/24%/38%' },
  shu: { key: 'shu', name: '蜀', icon: '🟢', thresholds: [2, 4, 6], desc: '攻击 +15%/32%/55%' },
  wu:  { key: 'wu',  name: '吴', icon: '🔴', thresholds: [2, 4, 6], desc: '攻速 +18%/38%/65% 附火' },
  qun: { key: 'qun', name: '群', icon: '🟤', thresholds: [2, 4],    desc: '暴伤 +35%/75% 击杀回血' },
  god: { key: 'god', name: '神', icon: '🟡', thresholds: [1, 2, 3], desc: '神将全属性 +15%/35%/60%' }
};

// 全 50 位三国杀名将酒馆参数 (tier 1~5, role, 基础面板, 战吼/亡语/圣盾/成长, 怒气大招)
const UNIT_RAW = {
  // ===== 1 费 (11 将) =====
  xiahoudun:      { tier: 1, role: 'huwei',   hp: 210, atk: 24, range: 1.15, atkSpeed: 0.90, keyword: 'scaling',     kwLabel: '刚烈', kwDesc: '每回合结束 +15 血', ultName: '刚烈反震', ultDesc: '震伤面前敌人并自愈' },
  xuchu:          { tier: 1, role: 'huwei',   hp: 230, atk: 28, range: 1.15, atkSpeed: 0.80, keyword: 'battlecry',   kwLabel: '裸衣', kwDesc: '战吼：自身 +6 攻', ultName: '虎痴重锤', ultDesc: '砸击单体造成高伤' },
  caoren:         { tier: 1, role: 'huwei',   hp: 245, atk: 20, range: 1.15, atkSpeed: 0.85, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '据守铁壁', ultDesc: '再获一层圣盾' },
  liubei:         { tier: 1, role: 'fuzuo',   hp: 195, atk: 22, range: 1.20, atkSpeed: 0.95, keyword: 'battlecry',   kwLabel: '仁德', kwDesc: '战吼：友军 +15 血/+2 攻', ultName: '桃园恩泽', ultDesc: '治疗血最低友军' },
  zhangfei:       { tier: 1, role: 'huwei',   hp: 220, atk: 27, range: 1.20, atkSpeed: 0.95, keyword: 'battlecry',   kwLabel: '咆哮', kwDesc: '战吼：自身 +4 攻', ultName: '当阳怒吼', ultDesc: '晕眩最近敌人' },
  huangyueying:   { tier: 1, role: 'moushi',  hp: 165, atk: 26, range: 3.10, atkSpeed: 0.90, keyword: 'battlecry',   kwLabel: '集智', kwDesc: '战吼：+1 金币', ultName: '奇门木牛', ultDesc: '轰击敌方后排' },
  huanggai:       { tier: 1, role: 'huwei',   hp: 205, atk: 29, range: 1.20, atkSpeed: 0.95, keyword: 'deathrattle', kwLabel: '苦肉', kwDesc: '亡语：炸伤周围敌军', ultName: '苦肉猛击', ultDesc: '高伤突刺并溅射' },
  lvmeng:         { tier: 1, role: 'shenshe', hp: 180, atk: 25, range: 2.90, atkSpeed: 0.92, keyword: 'scaling',     kwLabel: '克己', kwDesc: '每回合结束 +2 攻/+12 血', ultName: '白衣渡江', ultDesc: '破甲连射两箭' },
  zhoutai:        { tier: 1, role: 'huwei',   hp: 235, atk: 23, range: 1.15, atkSpeed: 0.88, keyword: 'deathrattle', kwLabel: '不屈', kwDesc: '亡语：全队 +15 血', ultName: '血战不屈', ultDesc: '回复自身大量生命' },
  diaochan:       { tier: 1, role: 'fuzuo',   hp: 160, atk: 24, range: 2.80, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '离间', kwDesc: '战吼：随机友军 +3 攻', ultName: '闭月倾城', ultDesc: '魅惑并晕眩敌将' },
  huatuo:         { tier: 1, role: 'fuzuo',   hp: 175, atk: 19, range: 2.70, atkSpeed: 0.90, keyword: 'battlecry',   kwLabel: '急救', kwDesc: '战吼：全队 +12 血', ultName: '青囊妙手', ultDesc: '群疗我方全体' },

  // ===== 2 费 (11 将) =====
  zhangliao:      { tier: 2, role: 'xiaoqi',  hp: 255, atk: 34, range: 1.25, atkSpeed: 1.05, keyword: 'battlecry',   kwLabel: '突袭', kwDesc: '战吼：随机友军 +4 攻', ultName: '逍遥突骑', ultDesc: '冲锋穿透伤害' },
  guojia:         { tier: 2, role: 'moushi',  hp: 210, atk: 30, range: 3.10, atkSpeed: 0.92, keyword: 'deathrattle', kwLabel: '遗计', kwDesc: '亡语：全队获怒 +40', ultName: '天妒寒风', ultDesc: '冰冻敌方前排' },
  zhenji:         { tier: 2, role: 'moushi',  hp: 215, atk: 32, range: 3.00, atkSpeed: 1.00, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '洛神凌波', ultDesc: '连击两道水浪' },
  xiahouyuan:     { tier: 2, role: 'shenshe', hp: 205, atk: 38, range: 3.40, atkSpeed: 1.05, keyword: 'battlecry',   kwLabel: '神速', kwDesc: '战吼：自身 +5 攻', ultName: '虎步连矢', ultDesc: '速射目标三箭' },
  zhaoyun:        { tier: 2, role: 'xiaoqi',  hp: 270, atk: 35, range: 1.30, atkSpeed: 1.12, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '龙胆七进', ultDesc: '贯穿并自愈' },
  huangzhong:     { tier: 2, role: 'shenshe', hp: 210, atk: 40, range: 3.80, atkSpeed: 0.95, keyword: 'battlecry',   kwLabel: '烈弓', kwDesc: '战吼：自身 +4 攻', ultName: '百步穿杨', ultDesc: '必暴重箭' },
  weiyan:         { tier: 2, role: 'xiaoqi',  hp: 260, atk: 36, range: 1.25, atkSpeed: 1.02, keyword: 'scaling',     kwLabel: '狂骨', kwDesc: '每回合结束 +4 攻', ultName: '嗜血斩击', ultDesc: '吸血猛劈' },
  ganning:        { tier: 2, role: 'xiaoqi',  hp: 250, atk: 37, range: 1.25, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '奇袭', kwDesc: '战吼：破除敌盾预备', ultName: '百骑劫营', ultDesc: '暴击高伤' },
  daqiao:         { tier: 2, role: 'fuzuo',   hp: 210, atk: 27, range: 2.90, atkSpeed: 0.95, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '国色流离', ultDesc: '控住敌方主将' },
  xiaoqiao:       { tier: 2, role: 'fuzuo',   hp: 205, atk: 29, range: 2.90, atkSpeed: 0.98, keyword: 'deathrattle', kwLabel: '天香', kwDesc: '亡语：弹射伤害敌军', ultName: '红颜落雁', ultDesc: '群伤加护盾' },
  sunjian:        { tier: 2, role: 'huwei',   hp: 290, atk: 33, range: 1.20, atkSpeed: 0.95, keyword: 'scaling',     kwLabel: '英魂', kwDesc: '每回合结束全队 +10 血', ultName: '江东虎啸', ultDesc: '横扫前排敌军' },

  // ===== 3 费 (11 将) =====
  caocao:         { tier: 3, role: 'huwei',   hp: 340, atk: 42, range: 1.25, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '奸雄', kwDesc: '战吼：全魏将 +30 血/+4 攻', ultName: '魏武横槊', ultDesc: '震击全场并吸护盾' },
  xunyu:          { tier: 3, role: 'moushi',  hp: 260, atk: 40, range: 3.10, atkSpeed: 0.96, keyword: 'battlecry',   kwLabel: '驱虎', kwDesc: '战吼：全体友军 +25 血', ultName: '王佐节命', ultDesc: '回血并充能' },
  xuhuang:        { tier: 3, role: 'huwei',   hp: 350, atk: 44, range: 1.25, atkSpeed: 0.92, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '断粮重斧', ultDesc: '高伤并降低敌攻' },
  dianwei:        { tier: 3, role: 'huwei',   hp: 360, atk: 48, range: 1.15, atkSpeed: 0.95, keyword: 'deathrattle', kwLabel: '强袭', kwDesc: '亡语：爆发轰击周围', ultName: '古之恶来', ultDesc: '舍命重击' },
  guanyu:         { tier: 3, role: 'xiaoqi',  hp: 355, atk: 50, range: 1.35, atkSpeed: 1.00, keyword: 'battlecry',   kwLabel: '武圣', kwDesc: '战吼：自身 +8 攻', ultName: '青龙偃月', ultDesc: '直线龙芒破甲' },
  machao:         { tier: 3, role: 'xiaoqi',  hp: 335, atk: 52, range: 1.30, atkSpeed: 1.12, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '铁骑破阵', ultDesc: '突刺暴击击退' },
  pangtong:       { tier: 3, role: 'moushi',  hp: 255, atk: 43, range: 3.20, atkSpeed: 0.94, keyword: 'deathrattle', kwLabel: '涅槃', kwDesc: '亡语：全场敌军灼伤', ultName: '连环铁索', ultDesc: '连锁雷火伤三敌' },
  sunquan:        { tier: 3, role: 'fuzuo',   hp: 320, atk: 40, range: 1.30, atkSpeed: 1.00, keyword: 'battlecry',   kwLabel: '制衡', kwDesc: '战吼：+1 免费刷新', ultName: '坐断东南', ultDesc: '提升全队攻速' },
  sunshangxiang:  { tier: 3, role: 'shenshe', hp: 270, atk: 50, range: 3.60, atkSpeed: 1.10, keyword: 'scaling',     kwLabel: '枭姬', kwDesc: '每回合结束 +5 攻', ultName: '弓腰疾射', ultDesc: '扇形三矢齐发' },
  taishici:       { tier: 3, role: 'shenshe', hp: 310, atk: 47, range: 3.10, atkSpeed: 1.15, keyword: 'battlecry',   kwLabel: '天义', kwDesc: '战吼：自身 +6 攻/+20 血', ultName: '北海双射', ultDesc: '连射高伤箭' },
  yuanshao:       { tier: 3, role: 'shenshe', hp: 300, atk: 46, range: 3.40, atkSpeed: 0.96, keyword: 'battlecry',   kwLabel: '乱击', kwDesc: '战吼：全队 +4 攻', ultName: '万箭齐发', ultDesc: '箭雨轰击全场' },

  // ===== 4 费 (10 将) =====
  simayi:         { tier: 4, role: 'moushi',  hp: 340, atk: 52, range: 3.30, atkSpeed: 1.00, keyword: 'deathrattle', kwLabel: '鬼才', kwDesc: '亡语：雷击血最高敌军', ultName: '鹰视狼顾', ultDesc: '吸取怒气群伤' },
  zhugeliang:     { tier: 4, role: 'moushi',  hp: 320, atk: 50, range: 3.50, atkSpeed: 1.02, keyword: 'battlecry',   kwLabel: '观星', kwDesc: '战吼：全队获盾预备', ultName: '八阵天机', ultDesc: '群体轰击并回血' },
  wolong_zhugeliang: { tier: 4, role: 'moushi', hp: 330, atk: 55, range: 3.50, atkSpeed: 1.00, keyword: 'shield',   kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '火计焚营', ultDesc: '烈火灼烧敌阵' },
  menghuo:        { tier: 4, role: 'huwei',   hp: 460, atk: 56, range: 1.25, atkSpeed: 0.90, keyword: 'deathrattle', kwLabel: '再起', kwDesc: '亡语：治疗血最低友军', ultName: '南蛮巨力', ultDesc: '震退前排全体' },
  zhurong:        { tier: 4, role: 'shenshe', hp: 340, atk: 60, range: 3.30, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '烈刃', kwDesc: '战吼：全蜀将 +6 攻', ultName: '飞刀连掷', ultDesc: '炽焰飞刀弹射' },
  jiangwei:       { tier: 4, role: 'xiaoqi',  hp: 390, atk: 58, range: 1.30, atkSpeed: 1.10, keyword: 'scaling',     kwLabel: '志继', kwDesc: '每回合结束 +25 血/+5 攻', ultName: '幼麟破军', ultDesc: '连续突刺三击' },
  zhouyu:         { tier: 4, role: 'moushi',  hp: 330, atk: 58, range: 3.40, atkSpeed: 1.05, keyword: 'battlecry',   kwLabel: '英姿', kwDesc: '战吼：全吴将 +6 攻', ultName: '赤壁业火', ultDesc: '火烧敌方全体' },
  luxun:          { tier: 4, role: 'moushi',  hp: 325, atk: 56, range: 3.40, atkSpeed: 1.08, keyword: 'scaling',     kwLabel: '连营', kwDesc: '每回合结束 +6 攻', ultName: '火烧连营', ultDesc: '扩散灼烧' },
  sunce:          { tier: 4, role: 'xiaoqi',  hp: 410, atk: 62, range: 1.30, atkSpeed: 1.12, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '小霸王破', ultDesc: '霸王横扫晕眩' },
  jiaxu:          { tier: 4, role: 'moushi',  hp: 315, atk: 59, range: 3.30, atkSpeed: 1.02, keyword: 'deathrattle', kwLabel: '乱武', kwDesc: '亡语：毒伤全体敌军', ultName: '完杀帷幕', ultDesc: '斩杀残血目标' },

  // ===== 5 费 (7 将) =====
  lvbu:           { tier: 5, role: 'xiaoqi',  hp: 500, atk: 84, range: 1.40, atkSpeed: 1.15, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '无双鬼神', ultDesc: '方天横扫全场' },
  zhangjiao:      { tier: 5, role: 'moushi',  hp: 420, atk: 74, range: 3.50, atkSpeed: 1.00, keyword: 'deathrattle', kwLabel: '雷击', kwDesc: '亡语：天雷连劈两敌', ultName: '黄天雷劫', ultDesc: '落雷暴击全场' },
  shen_guanyu:    { tier: 5, role: 'xiaoqi',  hp: 530, atk: 82, range: 1.40, atkSpeed: 1.10, keyword: 'battlecry',   kwLabel: '武神', kwDesc: '战吼：全队 +8 攻/+40 血', ultName: '武魂梦魇', ultDesc: '破甲青龙暴斩' },
  shen_lvmeng:    { tier: 5, role: 'moushi',  hp: 430, atk: 76, range: 3.50, atkSpeed: 1.12, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害', ultName: '攻心涉猎', ultDesc: '群伤兼自愈' },
  shen_zhouyu:    { tier: 5, role: 'moushi',  hp: 440, atk: 80, range: 3.60, atkSpeed: 1.10, keyword: 'deathrattle', kwLabel: '琴音', kwDesc: '亡语：业火焚尽敌军', ultName: '业炎焚城', ultDesc: '毁灭烈火轰炸' },
  shen_zhugeliang:{ tier: 5, role: 'fuzuo',   hp: 450, atk: 72, range: 3.60, atkSpeed: 1.06, keyword: 'battlecry',   kwLabel: '七星', kwDesc: '战吼：全队获护盾/+30 血', ultName: '狂风大雾', ultDesc: '全队圣盾回春' },
  shen_lvbu:      { tier: 5, role: 'xiaoqi',  hp: 560, atk: 90, range: 1.45, atkSpeed: 1.18, keyword: 'scaling',     kwLabel: '神愤', kwDesc: '每回合结束 +10 攻/+40 血', ultName: '神愤无双', ultDesc: '毁灭旋风轰击' }
};

export const TAVERN_UNITS = Object.fromEntries(
  SGS_GENERALS_50.map(g => {
    const raw = UNIT_RAW[g.heroId] || {
      tier: 1, role: 'huwei', hp: 200, atk: 24, range: 1.2, atkSpeed: 0.95,
      keyword: 'scaling', kwLabel: '精锐', kwDesc: '每回合结束 +10 血',
      ultName: '猛将强袭', ultDesc: '重击敌军'
    };
    return [g.heroId, {
      id: g.heroId,
      name: g.name,
      camp: g.camp,
      faction: g.faction,
      avatar: g.pixelAvatar,
      isGod: Boolean(g.isGod),
      ...raw
    }];
  })
);

// 仅当某阶酒馆中已解锁名将不足 3 位时，自动补齐的基础兜底将（确保卡池可玩）
export const TAVERN_STARTER_FALLBACK_BY_TIER = {
  1: ['liubei', 'zhangfei', 'xiahoudun', 'huanggai'],
  2: ['zhaoyun', 'zhangliao', 'huangzhong', 'ganning'],
  3: ['guanyu', 'caocao', 'sunquan', 'yuanshao'],
  4: ['zhugeliang', 'zhouyu', 'simayi', 'sunce'],
  5: ['lvbu', 'zhangjiao', 'shen_guanyu']
};

// 8 路三国主公（开局三选一，30 血淘汰制）
export const TAVERN_LORDS = [
  { id: 'liubei',     name: '刘备',   title: '昭烈帝', camp: 'shu', hp: 30, powerName: '仁德', powerCost: 1, powerDesc: '随机友军 +20 血/+4 攻', avatar: 'assets/characters/liubei_128.webp' },
  { id: 'caocao',     name: '曹操',   title: '魏武帝', camp: 'wei', hp: 30, powerName: '奸雄', powerCost: 2, powerDesc: '招募 1 名当前阶随机将', avatar: 'assets/characters/caocao_128.webp' },
  { id: 'sunquan',    name: '孙权',   title: '吴大帝', camp: 'wu',  hp: 30, powerName: '制衡', powerCost: 0, powerDesc: '免费刷新 1 次酒馆', avatar: 'assets/characters/sunquan_128.webp' },
  { id: 'yuanshao',   name: '袁绍',   title: '河北王', camp: 'qun', hp: 30, powerName: '乱击', powerCost: 1, powerDesc: '下战开场齐射敌阵 35 伤', avatar: 'assets/characters/yuanshao_128.webp' },
  { id: 'zhugeliang', name: '诸葛亮', title: '卧龙相', camp: 'shu', hp: 30, powerName: '观星', powerCost: 1, powerDesc: '刷新并下回合 +1 金币', avatar: 'assets/characters/zhugeliang_128.png' },
  { id: 'lvbu',       name: '吕布',   title: '飞将军', camp: 'qun', hp: 30, powerName: '无双', powerCost: 2, powerDesc: '最高攻友军 +6 攻并获圣盾', avatar: 'assets/characters/lvbu_128.webp' },
  { id: 'sunce',      name: '孙策',   title: '小霸王', camp: 'wu',  hp: 30, powerName: '激昂', powerCost: 1, powerDesc: '下次购入武将 +30 血/+5 攻', avatar: 'assets/characters/sunce_128.webp' },
  { id: 'huatuo',     name: '华佗',   title: '神医',   camp: 'qun', hp: 30, powerName: '青囊', powerCost: 2, powerDesc: '主公回 2 血，前排 +30 血', avatar: 'assets/characters/huatuo_128.webp' }
];

// 战斗中可选手动施放的三国杀锦囊（每场随机发 2 张，不点亦可全自动）
export const TAVERN_HAND_CARDS = [
  { id: 'tao',      name: '桃',   icon: '🍑', desc: '全队回复 28% 生命' },
  { id: 'wuxie',    name: '无懈', icon: '🛡️', desc: '全队获圣盾与短暂减伤' },
  { id: 'tiesuo',   name: '铁索', icon: '⛓️', desc: '减速敌阵 4 秒并轻伤' },
  { id: 'huogong',  name: '火攻', icon: '🔥', desc: '轰击敌阵造成烈焰伤' },
  { id: 'shandian', name: '闪电', icon: '⚡', desc: '天雷劈击血最高敌将' }
];

// 三连发现中可抽取的大一统三国杀四槽位装备 ID
export const TAVERN_EQUIP_IDS = [
  'zhuge_liannu', 'qinggang_jian', 'hanbing_jian', 'guding_dao', 'guanshi_fu', 'zhuque_yushan',
  'bagua_zhen', 'tengjia', 'baiyin_shizi', 'renwang_dun',
  'chitu_ma', 'dawan', 'dilu_ma', 'zhuahuang'
];

export function getTavernUnitMeta(heroId) {
  return TAVERN_UNITS[heroId] || null;
}

export function getTavernRoleMeta(roleKey) {
  return TAVERN_ROLES[roleKey] || TAVERN_ROLES.huwei;
}

export function getTavernFactionMeta(campKey) {
  return TAVERN_FACTIONS[campKey] || TAVERN_FACTIONS.qun;
}
