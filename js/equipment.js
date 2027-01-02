// 《三国英雄传》全套名将装备库、1~5星升星与集市商店系统

// 碎片合成新装备的标准成本（攒满 20 枚同款碎片可直接合成出 1 星本体）
export const SYNTHESIS_SHARD_COST = 20;

// 三国杀大一统四槽位定义（武器 / 防具 / -1进攻马 / +1防御马）
export const EQUIPMENT_SLOTS = {
  weapon: { key: 'weapon', label: '武器', shortLabel: '武', icon: '🗡️' },
  armor: { key: 'armor', label: '防具', shortLabel: '防', icon: '🦺' },
  mount_off: { key: 'mount_off', label: '-1进攻马', shortLabel: '-1马', icon: '🐎' },
  mount_def: { key: 'mount_def', label: '+1防御马', shortLabel: '+1马', icon: '🦄' }
};

export const EQUIPMENT_DATABASE = [
  // ================= 🗡️ 神兵武器 (主加攻击、暴击、横扫特技) =================
  {
    id: "fangtian_huaji",
    name: "方天画戟",
    slot: "weapon",
    quality: "legendary",
    icon: "🔱",
    image: "assets/equipment/fangtian_huaji.webp",
    exclusiveHero: "lvbu",
    exclusiveHeroName: "战神吕布专属",
    sourceBoss: "lvbu",
    sourceChapter: 2,
    sourceDesc: "击败第2章/第6章 战神吕布必掉 / 珍宝集市",
    desc: "三国第一战神吕奉先随身神兵，双月牙金刃，威震天下！",
    starStats: {
      1: { atk: 25, desc: "初阶胚子：攻击力 +25" },
      2: { atk: 50, crit: 0.06, desc: "百炼锋芒：攻击力 +50，暴击率 +6%" },
      3: { atk: 90, crit: 0.10, skill: "pojun", skillName: "破军横扫", desc: "破军横扫：攻击力 +90，普攻 25% 几率打出 140° 范围斩击" },
      4: { atk: 140, crit: 0.16, skill: "pojun_plus", skillName: "狂涛破阵", desc: "狂涛破阵：攻击力 +140，横扫几率 35% 且击退敌军" },
      5: { atk: 210, crit: 0.25, critDmg: 0.5, skill: "guishenqi", skillName: "真·鬼神泣", desc: "真·鬼神泣：攻击力 +210，暴伤 +50%，每8秒自动挥出烈焰大旋风！" }
    }
  },
  {
    id: "qinglong_dao",
    name: "青龙偃月刀",
    slot: "weapon",
    quality: "legendary",
    icon: "🐉",
    image: "assets/equipment/qinglong_dao.webp",
    exclusiveHero: "guanyu",
    exclusiveHeroName: "武圣关羽专属",
    sourceBoss: "guanyu",
    sourceChapter: 7,
    sourceDesc: "第7章斩颜良掉落 / 珍宝集市",
    desc: "名曰冷艳锯，重八十二斤，温酒斩华雄，威震华夏！",
    starStats: {
      1: { atk: 28, desc: "初阶胚子：攻击力 +28" },
      2: { atk: 55, pierce: 0.2, desc: "青锋耀芒：攻击力 +55，无视目标 20% 护甲" },
      3: { atk: 95, pierce: 0.4, skill: "qinglong_slash", skillName: "青龙贯日", desc: "青龙贯日：攻击力 +95，普攻挥出碧绿龙形刀芒贯穿前排" },
      4: { atk: 150, pierce: 0.6, skill: "qinglong_slash_plus", skillName: "刀劈山河", desc: "刀劈山河：攻击力 +150，青龙刀芒伤害提升 50%" },
      5: { atk: 220, pierce: 1.0, skill: "wusheng_jianglin", skillName: "武圣降临", desc: "武圣降临：攻击力 +220，完全破甲，斩杀敌军时刷新冲锋！" }
    }
  },
  {
    id: "zhangba_shemao",
    name: "丈八蛇矛",
    slot: "weapon",
    quality: "epic",
    icon: "🐍",
    image: "assets/equipment/zhangba_shemao.webp",
    exclusiveHero: "zhangfei",
    exclusiveHeroName: "万人敌张飞专属",
    sourceBoss: "zhangfei",
    sourceChapter: 10,
    sourceDesc: "第10章长坂桥掉落 / 珍宝集市",
    desc: "一丈八尺点钢矛，矛尖弯曲如灵蛇吐信，当阳桥头喝退百万曹兵！",
    starStats: {
      1: { atk: 22, desc: "初阶胚子：攻击力 +22" },
      2: { atk: 45, stunChance: 0.1, desc: "雷霆重击：攻击力 +45，普攻 10% 几率眩晕 1 秒" },
      3: { atk: 80, stunChance: 0.2, skill: "yanren_nu", skillName: "燕人狂怒", desc: "燕人狂怒：攻击力 +80，生命低于50%时攻击力暴增 40%" },
      4: { atk: 130, stunChance: 0.3, skill: "yanren_nu_plus", skillName: "撼地狂澜", desc: "撼地狂澜：攻击力 +130，眩晕几率提升至 30%" },
      5: { atk: 190, stunChance: 0.4, skill: "dangyang_lei", skillName: "当阳惊雷", desc: "当阳惊雷：攻击力 +190，每次攻击带雷电震击，大范围退敌！" }
    }
  },
  {
    id: "longdan_qiang",
    name: "亮银龙胆枪",
    slot: "weapon",
    quality: "epic",
    icon: "⚡",
    image: "assets/equipment/longdan_qiang.webp",
    exclusiveHero: "zhaoyun",
    exclusiveHeroName: "大将赵云专属",
    sourceBoss: "zhaoyun",
    sourceChapter: 9,
    sourceDesc: "第9章长坂坡救主掉落 / 珍宝集市",
    desc: "百炼白银透龙枪，长坂坡单骑救主，子龙一身都是胆！",
    starStats: {
      1: { atk: 20, spdBonus: 0.1, desc: "初阶胚子：攻击力 +20，攻速 +10%" },
      2: { atk: 42, spdBonus: 0.15, desc: "银龙穿云：攻击力 +42，攻速 +15%" },
      3: { atk: 75, spdBonus: 0.25, skill: "qijin_qichu", skillName: "疾风龙刺", desc: "疾风龙刺：攻击力 +75，每次攻击附带连续突刺3次" },
      4: { atk: 120, spdBonus: 0.35, skill: "qijin_qichu_plus", skillName: "银龙破阵", desc: "银龙破阵：攻击力 +120，攻速 +35%，冲锋不可阻挡" },
      5: { atk: 180, spdBonus: 0.50, skill: "tianxiang_long", skillName: "天翔龙胆", desc: "天翔龙胆：攻击力 +180，攻速 +50%，击败敌将回血 30%！" }
    }
  },
  {
    id: "shuanggu_jian",
    name: "雌雄双股剑",
    slot: "weapon",
    quality: "epic",
    icon: "⚔️",
    image: "assets/equipment/shuanggu_jian.webp",
    exclusiveHero: "liubei",
    exclusiveHeroName: "主公刘备专属",
    sourceBoss: "liubei",
    sourceChapter: 5,
    sourceDesc: "第5章破纪灵掉落 / 珍宝集市",
    desc: "雌雄相随，仁德兼备，刘玄德起兵讨贼佩剑，双锋连击！",
    starStats: {
      1: { atk: 18, desc: "初阶：攻击力 +18" },
      2: { atk: 38, healOnKill: 20, desc: "仁德耀世：攻击力 +38，击杀敌兵回复 25 点生命" },
      3: { atk: 68, skill: "rende_jian", skillName: "仁义双锋", desc: "仁义双锋：攻击力 +68，在场时全军步兵攻击 +15%" },
      4: { atk: 110, desc: "帝道之威：攻击力 +110，击杀回血翻倍" },
      5: { atk: 165, skill: "zhaolie_tianxia", skillName: "昭烈帝皇斩", desc: "昭烈帝皇斩：攻击力 +165，每10秒爆发全屏光环强化全军攻击！" }
    }
  },
  {
    id: "baodiao_gong",
    name: "养由基宝雕弓",
    slot: "weapon",
    quality: "epic",
    icon: "🏹",
    image: "assets/equipment/baodiao_gong.webp",
    exclusiveHero: "huangzhong",
    exclusiveHeroName: "老将黄忠专属",
    sourceBoss: "huangzhong",
    sourceChapter: 13,
    sourceDesc: "第13章定军山斩夏侯渊掉落 / 珍宝集市",
    desc: "春秋楚将养由基百步穿杨之宝弓，百发百中，开合如惊雷！",
    starStats: {
      1: { atk: 22, rangeBonus: 40, desc: "初阶：攻击力 +22，射程 +40" },
      2: { atk: 45, rangeBonus: 70, crit: 0.12, desc: "落雁神准：攻击力 +45，射程 +70，暴击 +12%" },
      3: { atk: 85, rangeBonus: 100, crit: 0.20, skill: "chuanyun_gong", skillName: "贯日流星", desc: "贯日流星：攻击力 +85，射程 +100，箭矢穿透首个目标继续杀伤后排" },
      4: { atk: 135, rangeBonus: 130, crit: 0.28, desc: "百步神威：攻击力 +135，暴击 +28%" },
      5: { atk: 195, rangeBonus: 160, crit: 0.40, skill: "dingjun_shenyong", skillName: "定军神弓", desc: "定军神弓：攻击力 +195，暴击造成 250% 毁灭终极伤害！" }
    }
  },
  {
    id: "zhanjin_qiang",
    name: "虎头湛金枪",
    slot: "weapon",
    quality: "legendary",
    icon: "🔱",
    image: "assets/equipment/zhanjin_qiang.webp",
    exclusiveHero: "machao",
    exclusiveHeroName: "锦马超专属",
    sourceBoss: "machao",
    sourceChapter: 14,
    sourceDesc: "第14章潼关战曹操掉落 / 珍宝集市",
    desc: "镔铁精钢所铸，枪头为镏金虎头，乃西凉神威天将军锦马超神兵！",
    starStats: {
      1: { atk: 26, spdBonus: 0.15, desc: "初阶：攻击力 +26，攻速 +15%" },
      2: { atk: 52, spdBonus: 0.25, crit: 0.1, desc: "金锋烈影：攻击力 +52，移速 +0.3，暴击 +10%" },
      3: { atk: 90, spdBonus: 0.35, skill: "xiliang_kuangbiao", skillName: "西凉神威", desc: "西凉神威：攻击力 +90，骑兵冲阵践踏伤害提升 50%" },
      4: { atk: 145, spdBonus: 0.45, desc: "狮盔破阵：攻击力 +145，免疫减速" },
      5: { atk: 215, spdBonus: 0.60, skill: "shenwei_tianjiang", skillName: "神威天将", desc: "神威天将：攻击力 +215，冲锋时造成全线雷电穿刺震退！" }
    }
  },
  {
    id: "yitian_jian",
    name: "倚天青釭神剑",
    slot: "weapon",
    quality: "legendary",
    icon: "🗡️",
    image: "assets/equipment/yitian_jian.webp",
    exclusiveHero: null,
    exclusiveHeroName: "曹操随身 / 全员通用",
    sourceBoss: "caocao",
    sourceChapter: 18,
    sourceDesc: "第18章绝战曹操掉落 / 珍宝集市",
    desc: "拔剑出鞘，剑气冲霄！青釭削铁如泥，天下谁人可挡！",
    starStats: {
      1: { atk: 24, pierce: 0.15, desc: "初阶：攻击力 +24，破甲 +15%" },
      2: { atk: 50, pierce: 0.30, desc: "削铁如泥：攻击力 +50，破甲 +30%" },
      3: { atk: 88, pierce: 0.50, skill: "qingtian_bidi", skillName: "青釭破坚", desc: "青釭破坚：攻击力 +88，对城墙与坚盾造成 150% 穿甲伤害" },
      4: { atk: 140, pierce: 0.70, desc: "天下霸道：攻击力 +140，破甲 +70%" },
      5: { atk: 210, pierce: 1.00, skill: "yitian_zhenshi", skillName: "倚天镇世", desc: "倚天镇世：攻击力 +210，完全无视护甲，斩杀敌兵掠夺双倍铜钱！" }
    }
  },
  {
    id: "jingtiejian",
    name: "精钢破甲矛",
    slot: "weapon",
    quality: "common",
    icon: "🗡️",
    image: "assets/equipment/jingtiejian.webp",
    exclusiveHero: null,
    exclusiveHeroName: "全员通用",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝阁地摊 400 铜钱购买",
    desc: "官府军械司标准化打造的破甲硬矛，结实耐用，升星平易近人。",
    starStats: {
      1: { atk: 12, desc: "初阶：攻击力 +12" },
      2: { atk: 26, desc: "打磨：攻击力 +26" },
      3: { atk: 48, skill: "chuantou", skillName: "穿刺破盾", desc: "穿刺破盾：攻击力 +48，对坚盾兵额外伤害 +25%" },
      4: { atk: 75, desc: "百炼：攻击力 +75" },
      5: { atk: 110, skill: "gangjin", skillName: "精钢寒铁", desc: "精钢寒铁：攻击力 +110，全军步兵攻击 +15" }
    }
  },
  {
    id: "zhuge_liannu",
    name: "诸葛连弩",
    slot: "weapon",
    quality: "legendary",
    icon: "🏹",
    image: null,
    exclusiveHero: "zhugeliang",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "一息十矢，连杀不断！",
    starStats: {
      1: { atk: 18, spdBonus: 0.18, desc: "攻击 +18，攻速 +18%" },
      2: { atk: 36, spdBonus: 0.26, desc: "攻击 +36，攻速 +26%" },
      3: { atk: 62, spdBonus: 0.34, skill: "liannu", skillName: "连弩齐发", desc: "攻击 +62，攻速 +34%" },
      4: { atk: 98, spdBonus: 0.42, desc: "攻击 +98，攻速 +42%" },
      5: { atk: 145, spdBonus: 0.50, skill: "liannu_max", skillName: "万矢穿云", desc: "攻击 +145，攻速 +50%" }
    }
  },
  {
    id: "qinggang_jian",
    name: "青釭剑",
    slot: "weapon",
    quality: "epic",
    icon: "🗡️",
    image: null,
    exclusiveHero: "zhaoyun",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "无视防具，削铁如泥。",
    starStats: {
      1: { atk: 20, pierce: 0.25, desc: "攻击 +20，破甲 +25%" },
      2: { atk: 40, pierce: 0.40, desc: "攻击 +40，破甲 +40%" },
      3: { atk: 68, pierce: 0.55, skill: "qinggang", skillName: "无视护甲", desc: "攻击 +68，破甲 +55%" },
      4: { atk: 105, pierce: 0.72, desc: "攻击 +105，破甲 +72%" },
      5: { atk: 155, pierce: 0.90, skill: "qinggang_max", skillName: "绝锋破甲", desc: "攻击 +155，破甲 +90%" }
    }
  },
  {
    id: "hanbing_jian",
    name: "寒冰剑",
    slot: "weapon",
    quality: "epic",
    icon: "❄️",
    image: null,
    exclusiveHero: null,
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "寒气凝锋，减速封喉。",
    starStats: {
      1: { atk: 16, stunChance: 0.12, desc: "攻击 +16，12% 冰缓" },
      2: { atk: 34, stunChance: 0.18, desc: "攻击 +34，18% 冰缓" },
      3: { atk: 60, stunChance: 0.25, skill: "hanbing", skillName: "玄冰控场", desc: "攻击 +60，25% 冰缓" },
      4: { atk: 95, stunChance: 0.32, desc: "攻击 +95，32% 冰缓" },
      5: { atk: 140, stunChance: 0.40, skill: "hanbing_max", skillName: "冰封千里", desc: "攻击 +140，40% 冰封" }
    }
  },
  {
    id: "guding_dao",
    name: "古锭刀",
    slot: "weapon",
    quality: "common",
    icon: "🔪",
    image: null,
    exclusiveHero: "sunjian",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "孤军寡援，一刀断首。",
    starStats: {
      1: { atk: 16, crit: 0.08, desc: "攻击 +16，暴击 +8%" },
      2: { atk: 32, crit: 0.14, desc: "攻击 +32，暴击 +14%" },
      3: { atk: 56, crit: 0.20, skill: "guding", skillName: "绝斩", desc: "攻击 +56，暴击 +20%" },
      4: { atk: 88, crit: 0.26, desc: "攻击 +88，暴击 +26%" },
      5: { atk: 130, crit: 0.32, skill: "guding_max", skillName: "断魂刃", desc: "攻击 +130，暴击 +32%" }
    }
  },
  {
    id: "guanshi_fu",
    name: "贯石斧",
    slot: "weapon",
    quality: "common",
    icon: "🪓",
    image: null,
    exclusiveHero: "xuhuang",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "重斧开山，势不可挡。",
    starStats: {
      1: { atk: 22, pierce: 0.10, desc: "攻击 +22，破甲 +10%" },
      2: { atk: 44, pierce: 0.18, desc: "攻击 +44，破甲 +18%" },
      3: { atk: 74, pierce: 0.26, skill: "guanshi", skillName: "必中重劈", desc: "攻击 +74，破甲 +26%" },
      4: { atk: 112, pierce: 0.35, desc: "攻击 +112，破甲 +35%" },
      5: { atk: 162, pierce: 0.45, skill: "guanshi_max", skillName: "碎岩断岳", desc: "攻击 +162，破甲 +45%" }
    }
  },
  {
    id: "zhuque_yushan",
    name: "朱雀羽扇",
    slot: "weapon",
    quality: "legendary",
    icon: "🪶",
    image: null,
    exclusiveHero: "zhouyu",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "扇风起火，焚尽连营。",
    starStats: {
      1: { atk: 18, critDmg: 0.20, desc: "攻击 +18，暴伤 +20%" },
      2: { atk: 38, critDmg: 0.32, desc: "攻击 +38，暴伤 +32%" },
      3: { atk: 66, critDmg: 0.46, skill: "zhuque", skillName: "烈焰普攻", desc: "攻击 +66，暴伤 +46%" },
      4: { atk: 106, critDmg: 0.62, desc: "攻击 +106，暴伤 +62%" },
      5: { atk: 158, critDmg: 0.80, skill: "zhuque_max", skillName: "业火焚天", desc: "攻击 +158，暴伤 +80%" }
    }
  },

  // ================= 🛡️ 宝甲防具 (主加生命值、免伤、反伤特技) =================
  {
    id: "shoumian_kai",
    name: "兽面吞头连环铠",
    slot: "armor",
    quality: "legendary",
    icon: "🦺",
    image: "assets/equipment/shoumian_kai.webp",
    exclusiveHero: "lvbu",
    exclusiveHeroName: "战神吕布专属",
    sourceBoss: "lvbu",
    sourceChapter: 6,
    sourceDesc: "击败第6章 白门楼吕布必掉 / 珍宝集市",
    desc: "西凉神工融玄铁精金所铸，前胸兽面吞口，刀枪不入！",
    starStats: {
      1: { hp: 150, desc: "初阶胚子：生命值 +150" },
      2: { hp: 320, defRed: 0.15, desc: "重铠生辉：生命值 +320，受到所有伤害减免 15%" },
      3: { hp: 550, defRed: 0.25, skill: "fang_yu_bomb", skillName: "金锁辟火", desc: "金锁辟火：生命值 +550，受到箭矢与敌方火雷伤害减免 40%" },
      4: { hp: 850, defRed: 0.35, skill: "kuangbao_xue", skillName: "战神铁躯", desc: "战神铁躯：生命值 +850，免伤 35%，生命越低护甲越高" },
      5: { hp: 1300, defRed: 0.45, skill: "buxiu_zhanhun", skillName: "不朽战魂", desc: "不朽战魂：生命值 +1300，免死一次并获得 3 秒无敌霸体！" }
    }
  },
  {
    id: "tiebi_kai",
    name: "玄武铁壁重铠",
    slot: "armor",
    quality: "epic",
    icon: "🛡️",
    image: "assets/equipment/tiebi_kai.webp",
    exclusiveHero: "caoren",
    exclusiveHeroName: "曹仁 / 坚盾专属",
    sourceBoss: "caoren",
    sourceChapter: 4,
    sourceDesc: "击败第4章 曹仁必掉 / 珍宝集市",
    desc: "重达百斤的实心生铁板甲，曹子孝凭此铠挡下万千重箭！",
    starStats: {
      1: { hp: 120, desc: "初阶胚子：生命值 +120" },
      2: { hp: 260, reflect: 0.1, desc: "铁甲坚实：生命值 +260，反弹 10% 近战伤害" },
      3: { hp: 460, reflect: 0.25, skill: "tiebi_fanshang", skillName: "铁壁反刺", desc: "铁壁反刺：生命值 +460，受近战重击反弹 25% 真实伤害" },
      4: { hp: 720, reflect: 0.35, desc: "固若金汤：生命值 +720，反弹 35% 伤害" },
      5: { hp: 1100, reflect: 0.5, skill: "tongqiang_tiebi", skillName: "铜墙铁壁", desc: "铜墙铁壁：生命值 +1100，每受到 5 次攻击产生范围眩晕冲击波！" }
    }
  },
  {
    id: "mingguang_kai",
    name: "明光锁子甲",
    slot: "armor",
    quality: "common",
    icon: "🥋",
    image: "assets/equipment/mingguang_kai.webp",
    exclusiveHero: null,
    exclusiveHeroName: "全员通用",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝阁地摊 450 铜钱购买",
    desc: "大唐明光铠雏形，双镜高悬，军中精锐标准防具。",
    starStats: {
      1: { hp: 80, desc: "初阶：生命值 +80" },
      2: { hp: 180, desc: "加固：生命值 +180" },
      3: { hp: 320, skill: "guanghua", skillName: "镜面折射", desc: "镜面折射：生命值 +320，远程飞箭伤害减半" },
      4: { hp: 500, desc: "精制：生命值 +500" },
      5: { hp: 750, skill: "shiqi_huti", skillName: "明光浩荡", desc: "明光浩荡：生命值 +750，周围友军生命上限 +50" }
    }
  },
  {
    id: "bagua_zhen",
    name: "八卦阵",
    slot: "armor",
    quality: "legendary",
    icon: "☯️",
    image: null,
    exclusiveHero: "zhugeliang",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "阴阳流转，判红闪避。",
    starStats: {
      1: { hp: 110, dodge: 0.14, desc: "生命 +110，闪避 +14%" },
      2: { hp: 230, dodge: 0.20, desc: "生命 +230，闪避 +20%" },
      3: { hp: 390, dodge: 0.26, skill: "bagua", skillName: "判红避矢", desc: "生命 +390，闪避 +26%" },
      4: { hp: 610, dodge: 0.32, desc: "生命 +610，闪避 +32%" },
      5: { hp: 900, dodge: 0.38, skill: "bagua_max", skillName: "八阵玄机", desc: "生命 +900，闪避 +38%" }
    }
  },
  {
    id: "tengjia",
    name: "藤甲",
    slot: "armor",
    quality: "epic",
    icon: "🌿",
    image: null,
    exclusiveHero: "menghuo",
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "刀箭难伤，畏惧烈火。",
    starStats: {
      1: { hp: 130, defRed: 0.18, desc: "生命 +130，减伤 +18%" },
      2: { hp: 270, defRed: 0.26, desc: "生命 +270，减伤 +26%" },
      3: { hp: 460, defRed: 0.34, skill: "tengjia", skillName: "藤甲御矢", desc: "生命 +460，减伤 +34%" },
      4: { hp: 720, defRed: 0.42, desc: "生命 +720，减伤 +42%" },
      5: { hp: 1050, defRed: 0.50, skill: "tengjia_max", skillName: "南蛮重藤", desc: "生命 +1050，减伤 +50%" }
    }
  },
  {
    id: "baiyin_shizi",
    name: "白银狮子",
    slot: "armor",
    quality: "legendary",
    icon: "🦁",
    image: null,
    exclusiveHero: null,
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "单次受击上限封顶，危局回春。",
    starStats: {
      1: { hp: 140, defRed: 0.15, desc: "生命 +140，单伤封顶减伤" },
      2: { hp: 300, defRed: 0.22, desc: "生命 +300，减伤 +22%" },
      3: { hp: 520, defRed: 0.28, skill: "baiyin", skillName: "狮首护主", desc: "生命 +520，减伤 +28%" },
      4: { hp: 800, defRed: 0.34, desc: "生命 +800，减伤 +34%" },
      5: { hp: 1180, defRed: 0.40, skill: "baiyin_max", skillName: "银狮镇魄", desc: "生命 +1180，减伤 +40%" }
    }
  },
  {
    id: "renwang_dun",
    name: "仁王盾",
    slot: "armor",
    quality: "common",
    icon: "🛡️",
    image: null,
    exclusiveHero: null,
    exclusiveHeroName: "三国杀神装",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "固守阵线，反震近敌。",
    starStats: {
      1: { hp: 100, reflect: 0.08, desc: "生命 +100，反伤 +8%" },
      2: { hp: 220, reflect: 0.14, desc: "生命 +220，反伤 +14%" },
      3: { hp: 380, reflect: 0.20, skill: "renwang", skillName: "仁王坚盾", desc: "生命 +380，反伤 +20%" },
      4: { hp: 580, reflect: 0.28, desc: "生命 +580，反伤 +28%" },
      5: { hp: 860, reflect: 0.36, skill: "renwang_max", skillName: "金汤不动", desc: "生命 +860，反伤 +36%" }
    }
  },

  // ================= 🐎 -1 进攻马 (移速 / 射程 / 暴击 / 冲锋) =================
  {
    id: "chitu_ma",
    name: "赤兔神驹",
    slot: "mount_off",
    quality: "legendary",
    icon: "🐎",
    image: "assets/equipment/chitu_ma.webp",
    exclusiveHero: "lvbu",
    exclusiveHeroName: "战神吕布 / 关羽专属",
    sourceBoss: "lvbu",
    sourceChapter: 11,
    sourceDesc: "军备拍卖阁 60 金元宝 / 击败赤壁曹军掉落",
    desc: "奔腾千里荡尘埃，渡水登山紫雾开！人中吕布，马中赤兔！",
    starStats: {
      1: { speed: 0.4, desc: "初阶胚子：移动速度 +0.4" },
      2: { speed: 0.7, crit: 0.08, desc: "日行千里：移速 +0.7，冲锋暴击率 +8%" },
      3: { speed: 1.1, crit: 0.15, skill: "chitu_chongzhen", skillName: "飞将冲阵", desc: "飞将冲阵：移速 +1.1，出阵前 4 秒移速翻倍且完全免控！" },
      4: { speed: 1.5, crit: 0.22, desc: "赤焰追风：移速 +1.5，冲锋带火痕减速敌军" },
      5: { speed: 2.0, crit: 0.35, skill: "tianma_xingkong", skillName: "真·赤焰踏阵", desc: "真·赤焰踏阵：移速 +2.0，暴击 +35%，冲撞敌军直接造成 250 点烈火踏伤！" }
    }
  },
  {
    id: "dawan",
    name: "大宛",
    slot: "mount_off",
    quality: "epic",
    icon: "🐴",
    image: null,
    exclusiveHero: null,
    exclusiveHeroName: "三国杀 -1 马",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "西域良驹，射程延伸。",
    starStats: {
      1: { speed: 0.3, rangeBonus: 35, desc: "移速 +0.3，射程 +35" },
      2: { speed: 0.5, rangeBonus: 60, desc: "移速 +0.5，射程 +60" },
      3: { speed: 0.8, rangeBonus: 85, skill: "dawan", skillName: "追击射程", desc: "移速 +0.8，射程 +85" },
      4: { speed: 1.1, rangeBonus: 110, desc: "移速 +1.1，射程 +110" },
      5: { speed: 1.4, rangeBonus: 140, skill: "dawan_max", skillName: "千里奔射", desc: "移速 +1.4，射程 +140" }
    }
  },
  {
    id: "zixing",
    name: "紫骍",
    slot: "mount_off",
    quality: "common",
    icon: "⚡",
    image: null,
    exclusiveHero: null,
    exclusiveHeroName: "三国杀 -1 马",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "疾如电闪，锋锐暴击。",
    starStats: {
      1: { speed: 0.25, crit: 0.08, desc: "移速 +0.25，暴击 +8%" },
      2: { speed: 0.45, crit: 0.14, desc: "移速 +0.45，暴击 +14%" },
      3: { speed: 0.7, crit: 0.20, skill: "zixing", skillName: "电掣奇袭", desc: "移速 +0.7，暴击 +20%" },
      4: { speed: 1.0, crit: 0.26, desc: "移速 +1.0，暴击 +26%" },
      5: { speed: 1.3, crit: 0.34, skill: "zixing_max", skillName: "紫电破军", desc: "移速 +1.3，暴击 +34%" }
    }
  },
  {
    id: "huangbiao_ma",
    name: "西凉黄骠马",
    slot: "mount_off",
    quality: "common",
    icon: "🐴",
    image: "assets/equipment/huangbiao_ma.webp",
    exclusiveHero: null,
    exclusiveHeroName: "全员通用",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝阁地摊 380 铜钱购买",
    desc: "西凉边境骏马，脚力稳健耐旱，长途行军不可多得的好伙伴。",
    starStats: {
      1: { speed: 0.25, desc: "初阶：移动速度 +0.25" },
      2: { speed: 0.45, desc: "熟络：移动速度 +0.45" },
      3: { speed: 0.70, skill: "wenjian", skillName: "稳扎稳打", desc: "稳扎稳打：移速 +0.70，击退抗性 +50%" },
      4: { speed: 1.00, desc: "矫健：移动速度 +1.00" },
      5: { speed: 1.35, skill: "tuntian_zhu", skillName: "后勤奔驰", desc: "后勤奔驰：移速 +1.35，战局铜钱产速 +3/秒" }
    }
  },

  // ================= 🦄 +1 防御马 (闪避 / 生命 / 避祸) =================
  {
    id: "dilu_ma",
    name: "马中探花·的卢",
    slot: "mount_def",
    quality: "epic",
    icon: "🦄",
    image: "assets/equipment/dilu_ma.webp",
    exclusiveHero: "liubei",
    exclusiveHeroName: "主公刘备专属",
    sourceBoss: "liubei",
    sourceChapter: 8,
    sourceDesc: "军备集市 350 银两兑换",
    desc: "额生白点，一跃三丈跨过檀溪！刘玄德乘此宝马绝处逢生！",
    starStats: {
      1: { speed: 0.35, desc: "初阶胚子：移动速度 +0.35" },
      2: { speed: 0.6, dodge: 0.1, desc: "轻灵跃涧：移速 +0.6，闪避率 +10%" },
      3: { speed: 0.9, dodge: 0.2, skill: "tanxi_feiyue", skillName: "的卢飞溪", desc: "的卢飞溪：移速 +0.9，技能冷却时间缩短 20%，闪避 +20%" },
      4: { speed: 1.3, dodge: 0.3, desc: "神骏辟邪：移速 +1.3，闪避提升至 30%" },
      5: { speed: 1.8, dodge: 0.4, skill: "juedi_fengsheng", skillName: "绝处逢生", desc: "绝处逢生：受到致命伤时闪避并瞬移后撤 60 码恢复 20% 生命！" }
    }
  },
  {
    id: "jueying",
    name: "绝影",
    slot: "mount_def",
    quality: "common",
    icon: "🌑",
    image: null,
    exclusiveHero: "caocao",
    exclusiveHeroName: "三国杀 +1 马",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "奔行无影，化险为夷。",
    starStats: {
      1: { speed: 0.25, hp: 70, desc: "移速 +0.25，生命 +70" },
      2: { speed: 0.45, hp: 150, desc: "移速 +0.45，生命 +150" },
      3: { speed: 0.70, hp: 260, dodge: 0.12, skill: "jueying", skillName: "绝影抗控", desc: "移速 +0.7，生命 +260，闪避 +12%" },
      4: { speed: 0.95, hp: 400, dodge: 0.18, desc: "移速 +0.95，生命 +400，闪避 +18%" },
      5: { speed: 1.25, hp: 580, dodge: 0.24, skill: "jueying_max", skillName: "暗影疾驰", desc: "移速 +1.25，生命 +580，闪避 +24%" }
    }
  },
  {
    id: "zhuahuang",
    name: "爪黄飞电",
    slot: "mount_def",
    quality: "legendary",
    icon: "👑",
    image: null,
    exclusiveHero: "caocao",
    exclusiveHeroName: "三国杀 +1 马",
    sourceBoss: null,
    sourceChapter: 1,
    sourceDesc: "珍宝集市 / 无尽试炼 / 酒馆战棋",
    desc: "御赐龙驹，气度非凡。",
    starStats: {
      1: { speed: 0.35, hp: 90, dodge: 0.08, desc: "移速 +0.35，生命 +90，闪避 +8%" },
      2: { speed: 0.60, hp: 190, dodge: 0.14, desc: "移速 +0.6，生命 +190，闪避 +14%" },
      3: { speed: 0.90, hp: 330, dodge: 0.20, skill: "zhuahuang", skillName: "皇威御马", desc: "移速 +0.9，生命 +330，闪避 +20%" },
      4: { speed: 1.25, hp: 510, dodge: 0.26, desc: "移速 +1.25，生命 +510，闪避 +26%" },
      5: { speed: 1.65, hp: 740, dodge: 0.32, skill: "zhuahuang_max", skillName: "飞电龙骧", desc: "移速 +1.65，生命 +740，闪避 +32%" }
    }
  }
];

// 升星消耗标准表 (从 N-1 星 升到 N 星 所需材料)
export const STAR_UPGRADE_COSTS = {
  2: { shards: 10, copper: 500, silver: 0, goldIngots: 0 },
  3: { shards: 25, copper: 1200, silver: 100, goldIngots: 0 },
  4: { shards: 50, copper: 2500, silver: 250, goldIngots: 0 },
  5: { shards: 100, copper: 5000, silver: 500, goldIngots: 30 }
};

// 解析任意装备对应的标准四槽位（武器/防具/-1马/+1马）
export function resolveEquipSlot(equipId) {
  const base = EQUIPMENT_DATABASE.find(e => e.id === equipId);
  if (!base) return 'mount_off';
  return base.slot === 'mount' ? 'mount_off' : base.slot;
}

// 获取装备在特定星级的综合属性
export function getEquipmentData(equipId, star = 1) {
  const base = EQUIPMENT_DATABASE.find(e => e.id === equipId);
  if (!base) return null;
  const s = Math.max(1, Math.min(5, star));
  const stats = base.starStats[s] || base.starStats[1];
  return {
    ...base,
    currentStar: s,
    stats
  };
}

// 计算某位武将当前穿戴的所有装备累加属性（兼容四槽位与旧版 mount 键）
export function calculateHeroEquipBonuses(heroLoadout, playerInventory) {
  const result = {
    atk: 0,
    hp: 0,
    speed: 0,
    crit: 0,
    critDmg: 0,
    pierce: 0,
    defRed: 0,
    reflect: 0,
    dodge: 0,
    spdBonus: 0,
    rangeBonus: 0,
    stunChance: 0,
    healOnKill: 0,
    skills: []
  };

  if (!heroLoadout || !playerInventory) return result;

  const equipIds = [];
  ['weapon', 'armor', 'mount_off', 'mount_def'].forEach(slot => {
    const id = heroLoadout[slot];
    if (id) equipIds.push(id);
  });
  if (heroLoadout.mount && !equipIds.includes(heroLoadout.mount)) {
    const targetSlot = resolveEquipSlot(heroLoadout.mount);
    if (!heroLoadout[targetSlot]) equipIds.push(heroLoadout.mount);
  }

  equipIds.forEach(equipId => {
    if (equipId && playerInventory[equipId]) {
      const star = playerInventory[equipId].star || 1;
      const data = getEquipmentData(equipId, star);
      if (data && data.stats) {
        if (data.stats.atk) result.atk += data.stats.atk;
        if (data.stats.hp) result.hp += data.stats.hp;
        if (data.stats.speed) result.speed += data.stats.speed;
        if (data.stats.crit) result.crit += data.stats.crit;
        if (data.stats.critDmg) result.critDmg += data.stats.critDmg;
        if (data.stats.pierce) result.pierce += data.stats.pierce;
        if (data.stats.defRed) result.defRed += data.stats.defRed;
        if (data.stats.reflect) result.reflect += data.stats.reflect;
        if (data.stats.dodge) result.dodge += data.stats.dodge;
        if (data.stats.spdBonus) result.spdBonus += data.stats.spdBonus;
        if (data.stats.rangeBonus) result.rangeBonus += data.stats.rangeBonus;
        if (data.stats.stunChance) result.stunChance += data.stats.stunChance;
        if (data.stats.healOnKill) result.healOnKill += data.stats.healOnKill;
        if (data.stats.skill) {
          result.skills.push({
            id: data.stats.skill,
            name: data.stats.skillName || data.name,
            desc: data.stats.desc,
            equipId: data.id,
            equipName: data.name
          });
        }
      }
    }
  });

  return result;
}

// 珍宝阁货架生成器 (构建 14 件分类完善的名将神装与升星碎片货柜)
export function generateShopStock() {
  return [
    // --- 🗡️ 绝世神兵专区 (元宝/铜钱购买 1星本体) ---
    {
      id: "shop_fangtian_huaji",
      name: "方天画戟 (1星)",
      category: "weapon",
      type: "item",
      equipId: "fangtian_huaji",
      currency: "goldIngots",
      price: 60,
      exclusiveHero: "lvbu",
      exclusiveHeroName: "战神吕布专属",
      icon: "🔱",
      image: "assets/equipment/fangtian_huaji.webp",
      desc: "【战神神兵】天下无双吕奉先之刃，附带破军横扫与鬼神泣！"
    },
    {
      id: "shop_qinglong_dao",
      name: "青龙偃月刀 (1星)",
      category: "weapon",
      type: "item",
      equipId: "qinglong_dao",
      currency: "goldIngots",
      price: 50,
      exclusiveHero: "guanyu",
      exclusiveHeroName: "武圣关羽专属",
      icon: "🐉",
      image: "assets/equipment/qinglong_dao.webp",
      desc: "【武圣神装】八十二斤青龙偃月，无视护甲且斩出直线龙芒！"
    },
    {
      id: "shop_longdan_qiang",
      name: "亮银龙胆枪 (1星)",
      category: "weapon",
      type: "item",
      equipId: "longdan_qiang",
      currency: "goldIngots",
      price: 45,
      exclusiveHero: "zhaoyun",
      exclusiveHeroName: "大将赵云专属",
      icon: "⚡",
      image: "assets/equipment/longdan_qiang.webp",
      desc: "【常胜神枪】攻速疾风暴涨，七进七出突刺击退群敌！"
    },
    {
      id: "shop_zhangba_shemao",
      name: "丈八蛇矛 (1星)",
      category: "weapon",
      type: "item",
      equipId: "zhangba_shemao",
      currency: "goldIngots",
      price: 45,
      exclusiveHero: "zhangfei",
      exclusiveHeroName: "万人敌张飞专属",
      icon: "🐍",
      image: "assets/equipment/zhangba_shemao.webp",
      desc: "【燕人重矛】普攻带概率眩晕，残血狂暴攻击力飙升！"
    },
    {
      id: "shop_baodiao_gong",
      name: "养由基宝雕弓 (1星)",
      category: "weapon",
      type: "item",
      equipId: "baodiao_gong",
      currency: "goldIngots",
      price: 40,
      exclusiveHero: "huangzhong",
      exclusiveHeroName: "老将黄忠专属",
      icon: "🏹",
      image: "assets/equipment/baodiao_gong.webp",
      desc: "【百步神弓】射程 +40，暴击穿透敌军前排直轰后排！"
    },
    {
      id: "shop_jingtiejian",
      name: "精钢破甲矛 (1星)",
      category: "weapon",
      type: "item",
      equipId: "jingtiejian",
      currency: "copper",
      price: 400,
      exclusiveHero: null,
      exclusiveHeroName: "全员通用",
      icon: "🗡️",
      image: "assets/equipment/jingtiejian.webp",
      desc: "【平民利器】大汉标准化重矛，结实耐用对盾兵特攻！"
    },

    // --- 🦺 名将宝甲专区 ---
    {
      id: "shop_shoumian_kai",
      name: "兽面吞头连环铠 (1星)",
      category: "armor",
      type: "item",
      equipId: "shoumian_kai",
      currency: "goldIngots",
      price: 50,
      exclusiveHero: "lvbu",
      exclusiveHeroName: "战神吕布专属",
      icon: "🦺",
      image: "assets/equipment/shoumian_kai.webp",
      desc: "【战神重铠】巨额生命与免伤，免死一次并获无敌霸体！"
    },
    {
      id: "shop_tiebi_kai",
      name: "玄武铁壁重铠 (1星)",
      category: "armor",
      type: "item",
      equipId: "tiebi_kai",
      currency: "silver",
      price: 300,
      exclusiveHero: "caoren",
      exclusiveHeroName: "曹仁 / 坚盾专属",
      icon: "🛡️",
      image: "assets/equipment/tiebi_kai.webp",
      desc: "【反伤神甲】反弹近战重击，受击蓄力触发眩晕冲击波！"
    },
    {
      id: "shop_mingguangkai",
      name: "明光锁子甲 (1星)",
      category: "armor",
      type: "item",
      equipId: "mingguang_kai",
      currency: "copper",
      price: 450,
      exclusiveHero: null,
      exclusiveHeroName: "全员通用",
      icon: "🥋",
      image: "assets/equipment/mingguang_kai.webp",
      desc: "【军中精锐】双镜护胸，远程飞箭伤害大幅折减！"
    },

    // --- 🐎 -1进攻马 / +1防御马专区 ---
    {
      id: "shop_chitu_token",
      name: "赤兔神驹 (1星)",
      category: "mount_off",
      type: "item",
      equipId: "chitu_ma",
      currency: "goldIngots",
      price: 60,
      exclusiveHero: "lvbu",
      exclusiveHeroName: "-1进攻马",
      icon: "🐎",
      image: "assets/equipment/chitu_ma.webp",
      desc: "人中吕布，马中赤兔，移速暴击兼具。"
    },
    {
      id: "shop_dawan",
      name: "大宛 (1星)",
      category: "mount_off",
      type: "item",
      equipId: "dawan",
      currency: "silver",
      price: 320,
      exclusiveHero: null,
      exclusiveHeroName: "-1进攻马",
      icon: "🐴",
      image: null,
      desc: "西域良驹，移速与远程射程提升。"
    },
    {
      id: "shop_dilu_ma",
      name: "马中探花·的卢 (1星)",
      category: "mount_def",
      type: "item",
      equipId: "dilu_ma",
      currency: "silver",
      price: 350,
      exclusiveHero: "liubei",
      exclusiveHeroName: "+1防御马",
      icon: "🦄",
      image: "assets/equipment/dilu_ma.webp",
      desc: "一跃三丈，闪避与生存兼备。"
    },
    {
      id: "shop_jueying",
      name: "绝影 (1星)",
      category: "mount_def",
      type: "item",
      equipId: "jueying",
      currency: "copper",
      price: 420,
      exclusiveHero: "caocao",
      exclusiveHeroName: "+1防御马",
      icon: "🌑",
      image: null,
      desc: "奔行无影，移速与生命提升。"
    },
    {
      id: "shop_zhuahuang",
      name: "爪黄飞电 (1星)",
      category: "mount_def",
      type: "item",
      equipId: "zhuahuang",
      currency: "goldIngots",
      price: 55,
      exclusiveHero: "caocao",
      exclusiveHeroName: "+1防御马",
      icon: "👑",
      image: null,
      desc: "御赐龙驹，生命移速与闪避全面强化。"
    },
    {
      id: "shop_huangbiaoma",
      name: "西凉黄骠马 (1星)",
      category: "mount_off",
      type: "item",
      equipId: "huangbiao_ma",
      currency: "copper",
      price: 380,
      exclusiveHero: null,
      exclusiveHeroName: "-1进攻马",
      icon: "🐴",
      image: "assets/equipment/huangbiao_ma.webp",
      desc: "脚力稳健，行军提速。"
    },
    // --- 三国杀经典武器/防具补全 ---
    {
      id: "shop_zhuge_liannu",
      name: "诸葛连弩 (1星)",
      category: "weapon",
      type: "item",
      equipId: "zhuge_liannu",
      currency: "goldIngots",
      price: 55,
      exclusiveHero: "zhugeliang",
      exclusiveHeroName: "三国杀神装",
      icon: "🏹",
      image: null,
      desc: "一息十矢，大幅提高攻速。"
    },
    {
      id: "shop_bagua_zhen",
      name: "八卦阵 (1星)",
      category: "armor",
      type: "item",
      equipId: "bagua_zhen",
      currency: "goldIngots",
      price: 50,
      exclusiveHero: "zhugeliang",
      exclusiveHeroName: "三国杀神装",
      icon: "☯️",
      image: null,
      desc: "阴阳流转，判红闪避。"
    },
    {
      id: "shop_tengjia",
      name: "藤甲 (1星)",
      category: "armor",
      type: "item",
      equipId: "tengjia",
      currency: "silver",
      price: 320,
      exclusiveHero: "menghuo",
      exclusiveHeroName: "三国杀神装",
      icon: "🌿",
      image: null,
      desc: "刀箭难伤，常驻减伤。"
    },
    {
      id: "shop_baiyin_shizi",
      name: "白银狮子 (1星)",
      category: "armor",
      type: "item",
      equipId: "baiyin_shizi",
      currency: "goldIngots",
      price: 55,
      exclusiveHero: null,
      exclusiveHeroName: "三国杀神装",
      icon: "🦁",
      image: null,
      desc: "狮首护主，高额生命与减伤。"
    },

    // --- 🧩 升星碎片特惠专区 (可用银两/铜钱购买升星) ---
    {
      id: "shop_shard_fangtian",
      name: "方天画戟碎片 x5",
      category: "shard",
      type: "shard",
      equipId: "fangtian_huaji",
      count: 5,
      currency: "silver",
      price: 150,
      exclusiveHero: "lvbu",
      exclusiveHeroName: "战神吕布专属",
      icon: "🧩",
      image: "assets/equipment/shard_weapon.webp",
      desc: "【画戟升星材料】用于【方天画戟】升星打造，20片可合成本体！"
    },
    {
      id: "shop_shard_qinglong",
      name: "青龙偃月刀碎片 x5",
      category: "shard",
      type: "shard",
      equipId: "qinglong_dao",
      count: 5,
      currency: "silver",
      price: 130,
      exclusiveHero: "guanyu",
      exclusiveHeroName: "武圣关羽专属",
      icon: "🧩",
      image: "assets/equipment/shard_weapon.webp",
      desc: "【青龙升星材料】用于【青龙偃月刀】升星打造，20片可合成本体！"
    },
    {
      id: "shop_shard_longdan",
      name: "亮银龙胆枪碎片 x5",
      category: "shard",
      type: "shard",
      equipId: "longdan_qiang",
      count: 5,
      currency: "silver",
      price: 120,
      exclusiveHero: "zhaoyun",
      exclusiveHeroName: "大将赵云专属",
      icon: "🧩",
      image: "assets/equipment/shard_weapon.webp",
      desc: "【龙胆升星材料】用于【亮银龙胆枪】升星打造，20片可合成本体！"
    },
    {
      id: "shop_shard_shoumian",
      name: "兽面连环铠碎片 x5",
      category: "shard",
      type: "shard",
      equipId: "shoumian_kai",
      count: 5,
      currency: "silver",
      price: 120,
      exclusiveHero: "lvbu",
      exclusiveHeroName: "战神吕布专属",
      icon: "🧩",
      image: "assets/equipment/shard_armor.webp",
      desc: "【兽面升星材料】用于【兽面吞头连环铠】升星锻造，20片可合成本体！"
    },
    {
      id: "shop_shard_mingguang",
      name: "明光锁子甲碎片 x10",
      category: "shard",
      type: "shard",
      equipId: "mingguang_kai",
      count: 10,
      currency: "copper",
      price: 350,
      exclusiveHero: null,
      exclusiveHeroName: "全员通用",
      icon: "🧩",
      image: "assets/equipment/shard_armor.webp",
      desc: "【普及防具材料】消耗铜钱即可快速批量获得明光铠升星碎片！"
    }
  ];
}
