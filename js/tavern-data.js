// 《三国英雄传》三国酒馆战棋 · 炉石酒馆节奏（1~2本小兵精锐 / 3~5本50名将 / 酒馆锦囊）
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

const FACTION_LABEL_MAP = { wei: '魏', shu: '蜀', wu: '吴', qun: '群', god: '神' };

// ================= 1~2 本三国小兵与精锐兵团（人人可用，炉石起兵节奏） =================
export const TAVERN_TROOPS = {
  // ===== 1 本：基础小兵 + 理财兵 (8 种) =====
  troop_daodun:   { id: 'troop_daodun',   name: '刀盾新兵',   upgradedName: '陷阵盾卫', camp: 'shu', tier: 1, role: 'huwei',   hp: 165, atk: 18, range: 1.15, atkSpeed: 0.90, keyword: 'scaling',     kwLabel: '坚盾', kwDesc: '每回合结束 +12 血',     ultName: '举盾猛撞', ultDesc: '震伤面前敌人', avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  troop_gongshou: { id: 'troop_gongshou', name: '乡勇弓手',   upgradedName: '神臂弓兵', camp: 'shu', tier: 1, role: 'shenshe', hp: 125, atk: 22, range: 3.20, atkSpeed: 0.95, keyword: 'battlecry',   kwLabel: '齐射', kwDesc: '战吼：自身 +3 攻',      ultName: '连矢齐发', ultDesc: '双箭射敌',     avatar: 'assets/generals/archer_128.webp',   isTroop: true },
  troop_qingqi:   { id: 'troop_qingqi',   name: '斥候轻骑',   upgradedName: '突袭轻骑', camp: 'wei', tier: 1, role: 'xiaoqi',  hp: 140, atk: 23, range: 1.25, atkSpeed: 1.05, keyword: 'battlecry',   kwLabel: '疾袭', kwDesc: '战吼：随机友军 +3 攻',  ultName: '奔袭斩击', ultDesc: '突刺高伤',     avatar: 'assets/generals/cavalry_128.webp',  isTroop: true },
  troop_zizhong:  { id: 'troop_zizhong',  name: '粮草辎重兵', upgradedName: '精锐辎重', camp: 'wei', tier: 1, role: 'fuzuo',   hp: 120, atk: 15, range: 1.20, atkSpeed: 0.90, keyword: 'economy',     kwLabel: '理财', kwDesc: '遣散额外 +1 金(共2金)', sellBonus: 1, ultName: '鼓舞士气', ultDesc: '激励全队', avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  troop_shizhang: { id: 'troop_shizhang', name: '募兵什长',   upgradedName: '征募都尉', camp: 'wu',  tier: 1, role: 'huwei',   hp: 135, atk: 16, range: 1.20, atkSpeed: 0.92, keyword: 'battlecry',   kwLabel: '募兵', kwDesc: '战吼：备战席添 1 民兵', ultName: '号令新兵', ultDesc: '重击前排',     avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  troop_yiguan:   { id: 'troop_yiguan',   name: '随军医官',   upgradedName: '军中圣手', camp: 'qun', tier: 1, role: 'fuzuo',   hp: 130, atk: 14, range: 2.70, atkSpeed: 0.90, keyword: 'battlecry',   kwLabel: '敷药', kwDesc: '战吼：友军 +20 血/+2 攻', ultName: '包扎急救', ultDesc: '群疗友军',    avatar: 'assets/generals/archer_128.webp',   isTroop: true },
  troop_huoyou:   { id: 'troop_huoyou',   name: '火油投兵',   upgradedName: '猛火营兵', camp: 'wu',  tier: 1, role: 'moushi',  hp: 120, atk: 21, range: 3.00, atkSpeed: 0.90, keyword: 'deathrattle', kwLabel: '火油', kwDesc: '亡语：烈焰炸伤敌军',    ultName: '火罐投掷', ultDesc: '灼烧敌军',     avatar: 'assets/generals/archer_128.webp',   isTroop: true },
  troop_huangjin: { id: 'troop_huangjin', name: '黄巾力士',   upgradedName: '黄天悍卒', camp: 'qun', tier: 1, role: 'huwei',   hp: 155, atk: 19, range: 1.15, atkSpeed: 0.92, keyword: 'scaling',     kwLabel: '聚众', kwDesc: '每回合结束 +2 攻/+10 血', ultName: '狂力重劈', ultDesc: '力劈敌军',    avatar: 'assets/generals/infantry_128.webp', isTroop: true },

  // ===== 衍生物 Token（不进商店，仅由募兵什长战吼召唤） =====
  troop_minbing:  { id: 'troop_minbing',  name: '义勇民兵',   upgradedName: '义勇壮士', camp: 'qun', tier: 1, role: 'huwei',   hp: 90,  atk: 12, range: 1.15, atkSpeed: 0.90, keyword: 'economy',     kwLabel: '民兵', kwDesc: '可打工或遣散换 1 金',   ultName: '奋勇向前', ultDesc: '轻击敌军',     avatar: 'assets/generals/infantry_128.webp', isTroop: true, isToken: true },

  // ===== 2 本：精锐兵团 (8 种) =====
  corps_xianzhen: { id: 'corps_xianzhen', name: '陷阵营',   upgradedName: '金甲陷阵', camp: 'qun', tier: 2, role: 'huwei',   hp: 255, atk: 28, range: 1.20, atkSpeed: 0.94, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',         ultName: '破阵坚壁', ultDesc: '强攻并自守',   avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  corps_hubao:    { id: 'corps_hubao',    name: '虎豹骑',   upgradedName: '神威虎豹', camp: 'wei', tier: 2, role: 'xiaoqi',  hp: 225, atk: 35, range: 1.30, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '铁骑', kwDesc: '战吼：全体骁骑 +4 攻', ultName: '虎豹践踏', ultDesc: '暴击突刺',     avatar: 'assets/generals/cavalry_128.webp',  isTroop: true },
  corps_baima:    { id: 'corps_baima',    name: '白马义从', upgradedName: '塞北白马', camp: 'qun', tier: 2, role: 'shenshe', hp: 195, atk: 36, range: 3.40, atkSpeed: 1.05, keyword: 'battlecry',   kwLabel: '飞矢', kwDesc: '战吼：全体神射 +4 攻', ultName: '疾风箭雨', ultDesc: '穿甲射击',     avatar: 'assets/generals/cavalry_128.webp',  isTroop: true },
  corps_tengjia:  { id: 'corps_tengjia',  name: '藤甲精兵', upgradedName: '南蛮藤甲', camp: 'shu', tier: 2, role: 'huwei',   hp: 270, atk: 24, range: 1.15, atkSpeed: 0.88, keyword: 'deathrattle', kwLabel: '厚藤', kwDesc: '亡语：全队回复 45 血', ultName: '重甲撞击', ultDesc: '稳健强击',     avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  corps_wudang:   { id: 'corps_wudang',   name: '无当飞军', upgradedName: '南中飞军', camp: 'shu', tier: 2, role: 'shenshe', hp: 190, atk: 34, range: 3.50, atkSpeed: 1.02, keyword: 'scaling',     kwLabel: '游击', kwDesc: '每回合结束 +4 攻',     ultName: '毒弩破甲', ultDesc: '穿透连射',     avatar: 'assets/generals/archer_128.webp',   isTroop: true },
  corps_qingzhou: { id: 'corps_qingzhou', name: '青州兵',   upgradedName: '精锐青州', camp: 'wei', tier: 2, role: 'huwei',   hp: 245, atk: 30, range: 1.20, atkSpeed: 0.96, keyword: 'economy',     kwLabel: '屯粮', kwDesc: '遣散返 2 金并全队+15血', sellBonus: 1, ultName: '青州锐击', ultDesc: '刚猛斩击', avatar: 'assets/generals/infantry_128.webp', isTroop: true },
  corps_danyang:  { id: 'corps_danyang',  name: '丹阳精兵', upgradedName: '江东丹阳', camp: 'wu',  tier: 2, role: 'xiaoqi',  hp: 230, atk: 33, range: 1.25, atkSpeed: 1.06, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',         ultName: '丹阳突阵', ultDesc: '疾斩敌军',     avatar: 'assets/generals/cavalry_128.webp',  isTroop: true },
  corps_muliao:   { id: 'corps_muliao',   name: '军师幕僚', upgradedName: '经略谋臣', camp: 'wu',  tier: 2, role: 'moushi',  hp: 185, atk: 31, range: 3.10, atkSpeed: 0.96, keyword: 'battlecry',   kwLabel: '献策', kwDesc: '战吼：+1 免费刷新',     ultName: '奇谋齐发', ultDesc: '群伤谋击',     avatar: 'assets/generals/archer_128.webp',   isTroop: true }
};

export const TAVERN_TROOP_IDS_BY_TIER = {
  1: ['troop_daodun', 'troop_gongshou', 'troop_qingqi', 'troop_zizhong', 'troop_shizhang', 'troop_yiguan', 'troop_huoyou', 'troop_huangjin'],
  2: ['corps_xianzhen', 'corps_hubao', 'corps_baima', 'corps_tengjia', 'corps_wudang', 'corps_qingzhou', 'corps_danyang', 'corps_muliao']
};

// ================= 3~5 本：全 50 位三国杀名将（3本中坚 / 4本核心引擎 / 5本神将） =================
const UNIT_RAW = {
  // ===== 3 费名将 (24 将) =====
  xiahoudun:      { tier: 3, role: 'huwei',   hp: 320, atk: 38, range: 1.15, atkSpeed: 0.92, keyword: 'scaling',     kwLabel: '刚烈', kwDesc: '每回合结束 +22 血',      ultName: '刚烈反震', ultDesc: '震伤面前敌人并自愈' },
  xuchu:          { tier: 3, role: 'huwei',   hp: 335, atk: 44, range: 1.15, atkSpeed: 0.85, keyword: 'battlecry',   kwLabel: '裸衣', kwDesc: '战吼：自身 +8 攻',       ultName: '虎痴重锤', ultDesc: '砸击单体造成高伤' },
  caoren:         { tier: 3, role: 'huwei',   hp: 345, atk: 36, range: 1.15, atkSpeed: 0.88, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',           ultName: '据守铁壁', ultDesc: '再获一层圣盾' },
  liubei:         { tier: 3, role: 'fuzuo',   hp: 295, atk: 36, range: 1.20, atkSpeed: 0.96, keyword: 'battlecry',   kwLabel: '仁德', kwDesc: '战吼：友军 +25 血/+4 攻', ultName: '桃园恩泽', ultDesc: '治疗血最低友军' },
  zhangfei:       { tier: 3, role: 'huwei',   hp: 325, atk: 45, range: 1.20, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '咆哮', kwDesc: '战吼：自身 +7 攻',       ultName: '当阳怒吼', ultDesc: '晕眩最近敌人' },
  huangyueying:   { tier: 3, role: 'moushi',  hp: 260, atk: 40, range: 3.20, atkSpeed: 0.94, keyword: 'battlecry',   kwLabel: '集智', kwDesc: '战吼：+1 金币',          ultName: '奇门木牛', ultDesc: '轰击敌方后排' },
  huanggai:       { tier: 3, role: 'huwei',   hp: 310, atk: 43, range: 1.20, atkSpeed: 0.96, keyword: 'deathrattle', kwLabel: '苦肉', kwDesc: '亡语：炸伤周围敌军',     ultName: '苦肉猛击', ultDesc: '高伤突刺并溅射' },
  lvmeng:         { tier: 3, role: 'shenshe', hp: 275, atk: 41, range: 3.10, atkSpeed: 0.96, keyword: 'scaling',     kwLabel: '克己', kwDesc: '每回合结束 +4 攻/+18 血', ultName: '白衣渡江', ultDesc: '破甲连射两箭' },
  zhoutai:        { tier: 3, role: 'huwei',   hp: 340, atk: 37, range: 1.15, atkSpeed: 0.90, keyword: 'deathrattle', kwLabel: '不屈', kwDesc: '亡语：全队 +35 血',      ultName: '血战不屈', ultDesc: '回复自身大量生命' },
  diaochan:       { tier: 3, role: 'fuzuo',   hp: 255, atk: 38, range: 2.90, atkSpeed: 1.00, keyword: 'battlecry',   kwLabel: '离间', kwDesc: '战吼：随机友军 +6 攻',   ultName: '闭月倾城', ultDesc: '魅惑并晕眩敌将' },
  huatuo:         { tier: 3, role: 'fuzuo',   hp: 270, atk: 36, range: 2.80, atkSpeed: 0.92, keyword: 'battlecry',   kwLabel: '急救', kwDesc: '战吼：全队 +24 血',      ultName: '青囊妙手', ultDesc: '群疗我方全体' },
  zhangliao:      { tier: 3, role: 'xiaoqi',  hp: 300, atk: 44, range: 1.25, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '突袭', kwDesc: '战吼：随机友军 +6 攻',   ultName: '逍遥突骑', ultDesc: '冲锋穿透伤害' },
  guojia:         { tier: 3, role: 'moushi',  hp: 265, atk: 39, range: 3.20, atkSpeed: 0.95, keyword: 'deathrattle', kwLabel: '遗计', kwDesc: '亡语：全队获怒 +40',     ultName: '天妒寒风', ultDesc: '冰冻敌方前排' },
  zhenji:         { tier: 3, role: 'moushi',  hp: 270, atk: 41, range: 3.10, atkSpeed: 1.02, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',           ultName: '洛神凌波', ultDesc: '连击两道水浪' },
  xiahouyuan:     { tier: 3, role: 'shenshe', hp: 265, atk: 47, range: 3.50, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '神速', kwDesc: '战吼：自身 +7 攻',       ultName: '虎步连矢', ultDesc: '速射目标三箭' },
  zhaoyun:        { tier: 3, role: 'xiaoqi',  hp: 315, atk: 44, range: 1.30, atkSpeed: 1.14, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',           ultName: '龙胆七进', ultDesc: '贯穿并自愈' },
  huangzhong:     { tier: 3, role: 'shenshe', hp: 265, atk: 49, range: 3.80, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '烈弓', kwDesc: '战吼：自身 +6 攻',       ultName: '百步穿杨', ultDesc: '必暴重箭' },
  weiyan:         { tier: 3, role: 'xiaoqi',  hp: 310, atk: 45, range: 1.25, atkSpeed: 1.05, keyword: 'scaling',     kwLabel: '狂骨', kwDesc: '每回合结束 +5 攻',       ultName: '嗜血斩击', ultDesc: '吸血猛劈' },
  ganning:        { tier: 3, role: 'xiaoqi',  hp: 300, atk: 46, range: 1.25, atkSpeed: 1.10, keyword: 'battlecry',   kwLabel: '奇袭', kwDesc: '战吼：破除敌盾预备',     ultName: '百骑劫营', ultDesc: '暴击高伤' },
  daqiao:         { tier: 3, role: 'fuzuo',   hp: 265, atk: 37, range: 3.00, atkSpeed: 0.96, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',           ultName: '国色流离', ultDesc: '控住敌方主将' },
  xiaoqiao:       { tier: 3, role: 'fuzuo',   hp: 260, atk: 38, range: 3.00, atkSpeed: 1.00, keyword: 'deathrattle', kwLabel: '天香', kwDesc: '亡语：弹射伤害敌军',     ultName: '红颜落雁', ultDesc: '群伤加护盾' },
  sunjian:        { tier: 3, role: 'huwei',   hp: 330, atk: 42, range: 1.20, atkSpeed: 0.96, keyword: 'scaling',     kwLabel: '英魂', kwDesc: '每回合结束全队 +14 血',  ultName: '江东虎啸', ultDesc: '横扫前排敌军' },
  xuhuang:        { tier: 3, role: 'huwei',   hp: 340, atk: 44, range: 1.25, atkSpeed: 0.94, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',           ultName: '断粮重斧', ultDesc: '高伤并降低敌攻' },
  taishici:       { tier: 3, role: 'shenshe', hp: 300, atk: 50, range: 3.20, atkSpeed: 1.15, keyword: 'battlecry',   kwLabel: '天义', kwDesc: '战吼：自身 +7 攻/+20 血', ultName: '北海双射', ultDesc: '连射高伤箭' },

  // ===== 4 费名将 · 流派核心引擎 (19 将) =====
  caocao:         { tier: 4, role: 'huwei',   hp: 405, atk: 54, range: 1.25, atkSpeed: 1.00, keyword: 'battlecry',   kwLabel: '奸雄',     kwDesc: '战吼：全魏将 +35 血/+5 攻',   ultName: '魏武横槊', ultDesc: '震击全场并吸护盾' },
  xunyu:          { tier: 4, role: 'moushi',  hp: 345, atk: 52, range: 3.20, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '驱虎',     kwDesc: '战吼：全体友军 +30 血',       ultName: '王佐节命', ultDesc: '回血并充能' },
  dianwei:        { tier: 4, role: 'huwei',   hp: 420, atk: 58, range: 1.15, atkSpeed: 0.96, keyword: 'deathrattle', kwLabel: '强袭',     kwDesc: '亡语：爆发轰击周围',         ultName: '古之恶来', ultDesc: '舍命重击' },
  guanyu:         { tier: 4, role: 'xiaoqi',  hp: 410, atk: 62, range: 1.35, atkSpeed: 1.04, keyword: 'battlecry',   kwLabel: '武圣',     kwDesc: '战吼：自身 +10 攻',          ultName: '青龙偃月', ultDesc: '直线龙芒破甲' },
  machao:         { tier: 4, role: 'xiaoqi',  hp: 395, atk: 63, range: 1.30, atkSpeed: 1.14, keyword: 'shield',      kwLabel: '圣盾',     kwDesc: '免疫首次伤害',               ultName: '铁骑破阵', ultDesc: '突刺暴击击退' },
  pangtong:       { tier: 4, role: 'moushi',  hp: 340, atk: 54, range: 3.30, atkSpeed: 0.96, keyword: 'deathrattle', aura: 'double_deathrattle', kwLabel: '连环·双亡', kwDesc: '在场时我方亡语效果翻倍', ultName: '连环铁索', ultDesc: '连锁雷火伤三敌' },
  sunquan:        { tier: 4, role: 'fuzuo',   hp: 380, atk: 52, range: 1.30, atkSpeed: 1.02, keyword: 'battlecry',   aura: 'double_scaling',     kwLabel: '制衡·双长', kwDesc: '在场时回合末成长触发两次', ultName: '坐断东南', ultDesc: '提升全队攻速' },
  sunshangxiang:  { tier: 4, role: 'shenshe', hp: 350, atk: 62, range: 3.60, atkSpeed: 1.12, keyword: 'scaling',     kwLabel: '枭姬',     kwDesc: '每回合结束 +7 攻',           ultName: '弓腰疾射', ultDesc: '扇形三矢齐发' },
  yuanshao:       { tier: 4, role: 'shenshe', hp: 365, atk: 58, range: 3.50, atkSpeed: 0.98, keyword: 'battlecry',   kwLabel: '乱击',     kwDesc: '战吼：全队 +6 攻',           ultName: '万箭齐发', ultDesc: '箭雨轰击全场' },
  simayi:         { tier: 4, role: 'moushi',  hp: 365, atk: 56, range: 3.40, atkSpeed: 1.02, keyword: 'deathrattle', aura: 'double_deathrattle', kwLabel: '鬼才·双亡', kwDesc: '在场时我方亡语效果翻倍', ultName: '鹰视狼顾', ultDesc: '吸取怒气群伤' },
  zhugeliang:     { tier: 4, role: 'moushi',  hp: 360, atk: 54, range: 3.50, atkSpeed: 1.04, keyword: 'battlecry',   aura: 'double_battlecry',   kwLabel: '观星·双吼', kwDesc: '在场时我方战吼触发两次', ultName: '八阵天机', ultDesc: '群体轰击并回血' },
  wolong_zhugeliang: { tier: 4, role: 'moushi', hp: 365, atk: 60, range: 3.50, atkSpeed: 1.02, keyword: 'shield',   kwLabel: '圣盾',     kwDesc: '免疫首次伤害',               ultName: '火计焚营', ultDesc: '烈火灼烧敌阵' },
  menghuo:        { tier: 4, role: 'huwei',   hp: 470, atk: 58, range: 1.25, atkSpeed: 0.92, keyword: 'deathrattle', kwLabel: '再起',     kwDesc: '亡语：治疗血最低友军',       ultName: '南蛮巨力', ultDesc: '震退前排全体' },
  zhurong:        { tier: 4, role: 'shenshe', hp: 360, atk: 66, range: 3.40, atkSpeed: 1.10, keyword: 'battlecry',   kwLabel: '烈刃',     kwDesc: '战吼：全蜀将 +7 攻',         ultName: '飞刀连掷', ultDesc: '炽焰飞刀弹射' },
  jiangwei:       { tier: 4, role: 'xiaoqi',  hp: 410, atk: 62, range: 1.30, atkSpeed: 1.12, keyword: 'scaling',     kwLabel: '志继',     kwDesc: '每回合结束 +28 血/+6 攻',    ultName: '幼麟破军', ultDesc: '连续突刺三击' },
  zhouyu:         { tier: 4, role: 'moushi',  hp: 360, atk: 62, range: 3.50, atkSpeed: 1.06, keyword: 'battlecry',   kwLabel: '英姿',     kwDesc: '战吼：全吴将 +7 攻',         ultName: '赤壁业火', ultDesc: '火烧敌方全体' },
  luxun:          { tier: 4, role: 'moushi',  hp: 355, atk: 60, range: 3.50, atkSpeed: 1.08, keyword: 'scaling',     aura: 'double_scaling',     kwLabel: '连营·双长', kwDesc: '在场时回合末成长触发两次', ultName: '火烧连营', ultDesc: '扩散灼烧' },
  sunce:          { tier: 4, role: 'xiaoqi',  hp: 430, atk: 66, range: 1.30, atkSpeed: 1.14, keyword: 'shield',      kwLabel: '圣盾',     kwDesc: '免疫首次伤害',               ultName: '小霸王破', ultDesc: '霸王横扫晕眩' },
  jiaxu:          { tier: 4, role: 'moushi',  hp: 345, atk: 64, range: 3.40, atkSpeed: 1.04, keyword: 'deathrattle', kwLabel: '乱武',     kwDesc: '亡语：毒伤全体敌军',         ultName: '完杀帷幕', ultDesc: '斩杀残血目标' },

  // ===== 5 费神将 (7 将) =====
  lvbu:           { tier: 5, role: 'xiaoqi',  hp: 530, atk: 88, range: 1.40, atkSpeed: 1.16, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',             ultName: '无双鬼神', ultDesc: '方天横扫全场' },
  zhangjiao:      { tier: 5, role: 'moushi',  hp: 460, atk: 78, range: 3.50, atkSpeed: 1.04, keyword: 'deathrattle', kwLabel: '雷击', kwDesc: '亡语：天雷连劈两敌',       ultName: '黄天雷劫', ultDesc: '落雷暴击全场' },
  shen_guanyu:    { tier: 5, role: 'xiaoqi',  hp: 560, atk: 86, range: 1.40, atkSpeed: 1.12, keyword: 'battlecry',   kwLabel: '武神', kwDesc: '战吼：全队 +10 攻/+45 血', ultName: '武魂梦魇', ultDesc: '破甲青龙暴斩' },
  shen_lvmeng:    { tier: 5, role: 'moushi',  hp: 470, atk: 80, range: 3.50, atkSpeed: 1.14, keyword: 'shield',      kwLabel: '圣盾', kwDesc: '免疫首次伤害',             ultName: '攻心涉猎', ultDesc: '群伤兼自愈' },
  shen_zhouyu:    { tier: 5, role: 'moushi',  hp: 480, atk: 84, range: 3.60, atkSpeed: 1.12, keyword: 'deathrattle', kwLabel: '琴音', kwDesc: '亡语：业火焚尽敌军',       ultName: '业炎焚城', ultDesc: '毁灭烈火轰炸' },
  shen_zhugeliang:{ tier: 5, role: 'fuzuo',   hp: 490, atk: 78, range: 3.60, atkSpeed: 1.08, keyword: 'battlecry',   kwLabel: '七星', kwDesc: '战吼：全队获护盾/+35 血',  ultName: '狂风大雾', ultDesc: '全队圣盾回春' },
  shen_lvbu:      { tier: 5, role: 'xiaoqi',  hp: 600, atk: 96, range: 1.45, atkSpeed: 1.18, keyword: 'scaling',     kwLabel: '神愤', kwDesc: '每回合结束 +12 攻/+45 血', ultName: '神愤无双', ultDesc: '毁灭旋风轰击' }
};

const GENERAL_UNITS = Object.fromEntries(
  SGS_GENERALS_50.map(g => {
    const raw = UNIT_RAW[g.heroId] || {
      tier: 3, role: 'huwei', hp: 290, atk: 38, range: 1.2, atkSpeed: 0.96,
      keyword: 'scaling', kwLabel: '精锐', kwDesc: '每回合结束 +15 血',
      ultName: '猛将强袭', ultDesc: '重击敌军'
    };
    return [g.heroId, {
      id: g.heroId,
      name: g.name,
      camp: g.camp,
      faction: g.faction,
      avatar: g.pixelAvatar,
      isGod: Boolean(g.isGod),
      isTroop: false,
      ...raw
    }];
  })
);

const TROOP_UNITS_NORMALIZED = Object.fromEntries(
  Object.values(TAVERN_TROOPS).map(t => [t.id, {
    ...t,
    faction: FACTION_LABEL_MAP[t.camp] || '群',
    isGod: false,
    isTroop: true
  }])
);

export const TAVERN_UNITS = {
  ...TROOP_UNITS_NORMALIZED,
  ...GENERAL_UNITS
};

// 3~5 本兜底名将（仅当某阶已解锁名将不足 3 位时补齐）
export const TAVERN_STARTER_FALLBACK_BY_TIER = {
  1: TAVERN_TROOP_IDS_BY_TIER[1],
  2: TAVERN_TROOP_IDS_BY_TIER[2],
  3: ['liubei', 'zhangfei', 'zhaoyun', 'xiahoudun'],
  4: ['guanyu', 'caocao', 'sunquan', 'zhugeliang'],
  5: ['lvbu', 'zhangjiao', 'shen_guanyu']
};

// 炉石风格「酒馆锦囊」（1~2 金补残金、做节奏、养核心）
export const TAVERN_SPELLS = [
  { id: 'spell_kaojun',    name: '犒军酒',   cost: 1, minTier: 1, icon: '🍷', desc: '1友军 +4攻/+25血' },
  { id: 'spell_tuntian',   name: '屯田令',   cost: 1, minTier: 1, icon: '🌾', desc: '下回合 +1 金币' },
  { id: 'spell_shunshou',  name: '顺手牵羊', cost: 1, minTier: 1, icon: '🎴', desc: '+1免费刷 · +18血' },
  { id: 'spell_wuzhong',   name: '无中生有', cost: 2, minTier: 2, icon: '📜', desc: '随机获 1 张本阶牌' },
  { id: 'spell_huxinjing', name: '护心镜',   cost: 2, minTier: 2, icon: '🛡️', desc: '1友军永久获圣盾' },
  { id: 'spell_jiedao',    name: '借刀杀人', cost: 2, minTier: 3, icon: '⚔️', desc: '全队 +5攻/+25血' }
];

// 科学难度三档（新兵演武 / 群雄逐鹿 / 绝世无双）
export const TAVERN_DIFFICULTIES = {
  rookie: {
    id: 'rookie',
    name: '新兵演武',
    desc: '温和节奏 · 适合练阵',
    statScale: 0.84,
    starScale: 0.65,
    dmgCaps: [5, 8, 12, 999]
  },
  standard: {
    id: 'standard',
    name: '群雄逐鹿',
    desc: '标准炉石预算曲线',
    statScale: 1.00,
    starScale: 1.00,
    dmgCaps: [5, 10, 15, 999]
  },
  master: {
    id: 'master',
    name: '绝世无双',
    desc: '高强度博弈 · 严苛后期',
    statScale: 1.14,
    starScale: 1.30,
    dmgCaps: [5, 12, 15, 999]
  }
};

// 8 路三国主公（开局三选一，30 血 + 平衡护甲淘汰制，头像直读 SGS_BY_HERO_ID）
export const TAVERN_LORDS = [
  { id: 'liubei',     name: '刘备',   title: '昭烈帝', camp: 'shu', hp: 30, armor: 9,  powerName: '仁德', powerCost: 1, powerDesc: '随机友军 +20 血/+4 攻' },
  { id: 'caocao',     name: '曹操',   title: '魏武帝', camp: 'wei', hp: 30, armor: 7,  powerName: '奸雄', powerCost: 2, powerDesc: '招募 1 名当前阶随机牌' },
  { id: 'sunquan',    name: '孙权',   title: '吴大帝', camp: 'wu',  hp: 30, armor: 5,  powerName: '制衡', powerCost: 0, powerDesc: '免费刷新 1 次酒馆' },
  { id: 'yuanshao',   name: '袁绍',   title: '河北王', camp: 'qun', hp: 30, armor: 10, powerName: '乱击', powerCost: 1, powerDesc: '下战开场齐射敌阵 35 伤' },
  { id: 'zhugeliang', name: '诸葛亮', title: '卧龙相', camp: 'shu', hp: 30, armor: 5,  powerName: '观星', powerCost: 1, powerDesc: '刷新并下回合 +1 金币' },
  { id: 'lvbu',       name: '吕布',   title: '飞将军', camp: 'qun', hp: 30, armor: 7,  powerName: '无双', powerCost: 2, powerDesc: '最高攻友军 +6 攻并获圣盾' },
  { id: 'sunce',      name: '孙策',   title: '小霸王', camp: 'wu',  hp: 30, armor: 9,  powerName: '激昂', powerCost: 1, powerDesc: '下次购入单位 +30 血/+5 攻' },
  { id: 'huatuo',     name: '华佗',   title: '神医',   camp: 'qun', hp: 30, armor: 12, powerName: '青囊', powerCost: 2, powerDesc: '主公回 2 血，前排 +30 血' }
].map(l => ({
  ...l,
  avatar: SGS_BY_HERO_ID[l.id]?.pixelAvatar || `assets/generals/${l.id}_128.webp`
}));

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

export function getTavernSpellMeta(spellId) {
  return TAVERN_SPELLS.find(s => s.id === spellId) || null;
}

export function getTavernRoleMeta(roleKey) {
  return TAVERN_ROLES[roleKey] || TAVERN_ROLES.huwei;
}

export function getTavernFactionMeta(campKey) {
  return TAVERN_FACTIONS[campKey] || TAVERN_FACTIONS.qun;
}

export function getTavernDifficultyMeta(diffId) {
  return TAVERN_DIFFICULTIES[diffId] || TAVERN_DIFFICULTIES.standard;
}
