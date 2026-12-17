// 《吞食三国传》40 大名将元数据、武庙官阶与势力星级宝箱配置

export const HERO_META = {
  // ================= 🟢 蜀汉 (10) =================
  liubei: { id: "liubei", name: "主公刘备", camp: "shu", avatar: "assets/generals/liubei_128.png", btnId: "btn-spawn-liubei", overlayId: "deployed-liubei", cost: 180, job: "蜀汉先主", shout: "仁义定天下！全军随我冲锋！", color: "#16a34a" },
  guanyu: { id: "guanyu", name: "武圣关羽", camp: "shu", avatar: "assets/generals/guanyu_128.png", btnId: "btn-spawn-guanyu", overlayId: "deployed-guanyu", cost: 210, job: "五虎上将", shout: "青龙偃月，看关某取敌将首级！", color: "#16a34a" },
  zhangfei: { id: "zhangfei", name: "万人敌张飞", camp: "shu", avatar: "assets/generals/zhangfei_128.png", btnId: "btn-spawn-zhangfei", overlayId: "deployed-zhangfei", cost: 195, job: "燕人狂勇", shout: "燕人张翼德在此！谁敢与我决一死战！", color: "#b45309" },
  zhaoyun: { id: "zhaoyun", name: "常胜赵云", camp: "shu", avatar: "assets/generals/zhaoyun_128.png", btnId: "btn-spawn-zhaoyun", overlayId: "deployed-zhaoyun", cost: 200, job: "常山赵子龙", shout: "龙枪如龙，七进七出！子龙来也！", color: "#0284c7" },
  zhugeliang: { id: "zhugeliang", name: "卧龙诸葛亮", camp: "shu", avatar: "assets/generals/zhugeliang_128.png", btnId: "btn-spawn-zhugeliang", overlayId: "deployed-zhugeliang", cost: 220, job: "当世谋圣", shout: "草庐三分运筹帷幄，借天地造化破敌！", color: "#2563eb" },
  pangtong: { id: "pangtong", name: "凤雏庞统", camp: "shu", avatar: "assets/generals/pangtong_128.webp", btnId: "btn-spawn-pangtong", overlayId: "deployed-pangtong", cost: 190, job: "经达纬策", shout: "妙策环生，铁锁连环！破敌就在此时！", color: "#7c3aed" },
  huangzhong: { id: "huangzhong", name: "老将黄忠", camp: "shu", avatar: "assets/generals/huangzhong_128.webp", btnId: "btn-spawn-huangzhong", overlayId: "deployed-huangzhong", cost: 185, job: "宝雕穿杨", shout: "老将虽老，宝雕神弓不老！看箭！", color: "#b45309" },
  machao: { id: "machao", name: "锦马超", camp: "shu", avatar: "assets/generals/machao_128.webp", btnId: "btn-spawn-machao", overlayId: "deployed-machao", cost: 215, job: "神威天将", shout: "西凉锦马超在此！踏破敌阵！", color: "#ea580c" },
  weiyan: { id: "weiyan", name: "狂骨魏延", camp: "shu", avatar: "assets/generals/weiyan_128.webp", btnId: "btn-spawn-weiyan", overlayId: "deployed-weiyan", cost: 190, job: "嗜血狂将", shout: "义阳魏文长在此！狂骨嗜血破敌！", color: "#059669" },
  jiangwei: { id: "jiangwei", name: "幼麟姜维", camp: "shu", avatar: "assets/generals/jiangwei_128.webp", btnId: "btn-spawn-jiangwei", overlayId: "deployed-jiangwei", cost: 205, job: "天水幼麟", shout: "天水姜伯约在此！文武双全破阵！", color: "#0284c7" },

  // ================= 🔵 东吴 (10) =================
  sunquan: { id: "sunquan", name: "东吴大帝孙权", camp: "wu", avatar: "assets/generals/sunquan_128.webp", btnId: "btn-spawn-sunquan", overlayId: "deployed-sunquan", cost: 200, job: "坐断东南", shout: "生子当如孙仲谋！江东将士随孤破敌！", color: "#0284c7" },
  sunce: { id: "sunce", name: "小霸王孙策", camp: "wu", avatar: "assets/generals/sunce_128.webp", btnId: "btn-spawn-sunce", overlayId: "deployed-sunce", cost: 220, job: "勇冠三军", shout: "江东小霸王在此！霸王枪出，所向披靡！", color: "#0284c7" },
  zhouyu: { id: "zhouyu", name: "美周郎周瑜", camp: "wu", avatar: "assets/generals/zhouyu_128.webp", btnId: "btn-spawn-zhouyu", overlayId: "deployed-zhouyu", cost: 230, job: "赤壁都督", shout: "谈笑间樯橹灰飞烟灭！东风既起，烈火燎原！", color: "#ef4444" },
  lusu: { id: "lusu", name: "谋主鲁肃", camp: "wu", avatar: "assets/generals/lusu_128.webp", btnId: "btn-spawn-lusu", overlayId: "deployed-lusu", cost: 180, job: "榻上经纬", shout: "合纵连横，保境安民！将士们坚守阵线！", color: "#0284c7" },
  lvmeng: { id: "lvmeng", name: "虎威吕蒙", camp: "wu", avatar: "assets/generals/lvmeng_128.webp", btnId: "btn-spawn-lvmeng", overlayId: "deployed-lvmeng", cost: 195, job: "白衣渡江", shout: "士别三日当刮目相待！渡江突刺，斩！", color: "#0891b2" },
  luxun: { id: "luxun", name: "儒将陆逊", camp: "wu", avatar: "assets/generals/luxun_128.webp", btnId: "btn-spawn-luxun", overlayId: "deployed-luxun", cost: 210, job: "白面都督", shout: "后发制人，火烧连营！看我妙策定江山！", color: "#f97316" },
  ganning: { id: "ganning", name: "锦帆甘宁", camp: "wu", avatar: "assets/generals/ganning_128.webp", btnId: "btn-spawn-ganning", overlayId: "deployed-ganning", cost: 205, job: "百骑游侠", shout: "锦帆甘兴霸在此！百骑劫营，取敌首级！", color: "#06b6d4" },
  taishici: { id: "taishici", name: "太史慈", camp: "wu", avatar: "assets/generals/taishici_128.webp", btnId: "btn-spawn-taishici", overlayId: "deployed-taishici", cost: 175, job: "东莱名将", shout: "大丈夫生于乱世，当带三尺之剑立不世之功！", color: "#0891b2" },
  zhoutai: { id: "zhoutai", name: "浴血周泰", camp: "wu", avatar: "assets/generals/zhoutai_128.webp", btnId: "btn-spawn-zhoutai", overlayId: "deployed-zhoutai", cost: 190, job: "舍生不屈", shout: "身被数十创犹死战！休想伤我军中半步！", color: "#b45309" },
  huanggai: { id: "huanggai", name: "赤壁黄盖", camp: "wu", avatar: "assets/generals/huanggai_128.webp", btnId: "btn-spawn-huanggai", overlayId: "deployed-huanggai", cost: 170, job: "苦肉先登", shout: "火船敢死，先登破寨！烈火听我号令！", color: "#ea580c" },

  // ================= 🔴 曹魏 (10) =================
  caocao: { id: "caocao", name: "魏武帝曹操", camp: "wei", avatar: "assets/generals/caocao_128.webp", btnId: "btn-spawn-caocao", overlayId: "deployed-caocao", cost: 250, job: "乱世雄主", shout: "宁教我负天下人！倚天既出，谁与争锋！", color: "#7e22ce" },
  simayi: { id: "simayi", name: "冢虎司马懿", camp: "wei", avatar: "assets/generals/simayi_128.webp", btnId: "btn-spawn-simayi", overlayId: "deployed-simayi", cost: 240, job: "鹰视狼顾", shout: "得时无怠，天道幽微！雷霆听我号令！", color: "#475569" },
  guojia: { id: "guojia", name: "鬼才郭嘉", camp: "wei", avatar: "assets/generals/guojia_128.webp", btnId: "btn-spawn-guojia", overlayId: "deployed-guojia", cost: 205, job: "天妒奇佐", shout: "十胜十败，破敌如探囊取物！算无遗策！", color: "#9333ea" },
  xiahoudun: { id: "xiahoudun", name: "独眼夏侯惇", camp: "wei", avatar: "assets/generals/xiahoudun_128.webp", btnId: "btn-spawn-xiahoudun", overlayId: "deployed-xiahoudun", cost: 200, job: "刚烈开国", shout: "拔矢啖睛，勇不可当！夏侯元让在此！", color: "#7e22ce" },
  xiahouyuan: { id: "xiahouyuan", name: "神速夏侯渊", camp: "wei", avatar: "assets/generals/xiahouyuan_128.webp", btnId: "btn-spawn-xiahouyuan", overlayId: "deployed-xiahouyuan", cost: 195, job: "虎步关右", shout: "三日五百，六日一千！千里奔袭看箭！", color: "#a855f7" },
  zhangliao: { id: "zhangliao", name: "名将张辽", camp: "wei", avatar: "assets/generals/zhangliao_128.webp", btnId: "btn-spawn-zhangliao", overlayId: "deployed-zhangliao", cost: 215, job: "古之召虎", shout: "威震逍遥津！张文远在此，破阵突击！", color: "#6b21a8" },
  caoren: { id: "caoren", name: "征南曹仁", camp: "wei", avatar: "assets/generals/caoren_128.webp", btnId: "btn-spawn-caoren", overlayId: "deployed-caoren", cost: 190, job: "金锁铁壁", shout: "八门金锁固若金汤！休想踏过防线！", color: "#581c87" },
  dianwei: { id: "dianwei", name: "古之恶来典韦", camp: "wei", avatar: "assets/generals/dianwei_128.webp", btnId: "btn-spawn-dianwei", overlayId: "deployed-dianwei", cost: 210, job: "舍命死卫", shout: "古之恶来典韦在此！双铁戟出，谁敢上前！", color: "#831843" },
  xuchu: { id: "xuchu", name: "虎痴许褚", camp: "wei", avatar: "assets/generals/xuchu_128.webp", btnId: "btn-spawn-xuchu", overlayId: "deployed-xuchu", cost: 205, job: "虎侯破山", shout: "虎痴许褚在此！裸衣死战，巨锤撼地！", color: "#701a75" },
  pangde: { id: "pangde", name: "白马庞德", camp: "wei", avatar: "assets/generals/pangde_128.webp", btnId: "btn-spawn-pangde", overlayId: "deployed-pangde", cost: 195, job: "抬棺决死", shout: "抬棺决死，白马陷阵！决不后退半步！", color: "#6b21a8" },

  // ================= 🟡 群雄 (10) =================
  lvbu: { id: "lvbu", name: "战神吕布", camp: "qun", avatar: "assets/generals/lvbu_128.png", btnId: "btn-spawn-lvbu", overlayId: "deployed-lvbu", cost: 260, job: "天下无双", shout: "无双战神吕布出阵！方天画戟，谁敢撄锋！", color: "#dc2626" },
  diaochan: { id: "diaochan", name: "绝世貂蝉", camp: "qun", avatar: "assets/generals/diaochan_128.webp", btnId: "btn-spawn-diaochan", overlayId: "deployed-diaochan", cost: 165, job: "连环倾城", shout: "妾身薄命，愿借倾城月色化干戈！", color: "#ec4899" },
  dongzhuo: { id: "dongzhuo", name: "西凉董卓", camp: "qun", avatar: "assets/generals/dongzhuo_128.webp", btnId: "btn-spawn-dongzhuo", overlayId: "deployed-dongzhuo", cost: 220, job: "西凉魔王", shout: "顺我者昌，逆我者亡！西凉铁甲碾碎敌军！", color: "#991b1b" },
  yuanshao: { id: "yuanshao", name: "本初袁绍", camp: "qun", avatar: "assets/generals/yuanshao_128.webp", btnId: "btn-spawn-yuanshao", overlayId: "deployed-yuanshao", cost: 190, job: "河北盟主", shout: "四世三公号令天下！全军弓弩齐射！", color: "#c2410c" },
  yanliang: { id: "yanliang", name: "名将颜良", camp: "qun", avatar: "assets/generals/yanliang_128.webp", btnId: "btn-spawn-yanliang", overlayId: "deployed-yanliang", cost: 190, job: "河北先锋", shout: "河北名将颜良在此！重刀破甲斩将！", color: "#ea580c" },
  wenchou: { id: "wenchou", name: "名将文丑", camp: "qun", avatar: "assets/generals/wenchou_128.webp", btnId: "btn-spawn-wenchou", overlayId: "deployed-wenchou", cost: 190, job: "铁骑狂突", shout: "河北文丑在此！万军阵中取敌首级！", color: "#d97706" },
  jiling: { id: "jiling", name: "上将纪灵", camp: "qun", avatar: "assets/generals/jiling_128.webp", btnId: "btn-spawn-jiling", overlayId: "deployed-jiling", cost: 175, job: "淮南第一", shout: "谁敢挡我五十斤三尖两刃刀！全军冲阵！", color: "#b45309" },
  zhangren: { id: "zhangren", name: "忠节张任", camp: "qun", avatar: "assets/generals/zhangren_128.webp", btnId: "btn-spawn-zhangren", overlayId: "deployed-zhangren", cost: 185, job: "西川枪王", shout: "忠臣不事二主！伏弩齐发，绝不归降！", color: "#d97706" },
  menghuo: { id: "menghuo", name: "蛮王孟获", camp: "qun", avatar: "assets/generals/menghuo_128.webp", btnId: "btn-spawn-menghuo", overlayId: "deployed-menghuo", cost: 210, job: "南中霸主", shout: "南蛮战象冲锋！让你们尝尝蛮王神力！", color: "#15803d" },
  zhangjiao: { id: "zhangjiao", name: "天师张角", camp: "qun", avatar: "assets/generals/zhangjiao_128.webp", btnId: "btn-spawn-zhangjiao", overlayId: "deployed-zhangjiao", cost: 190, job: "大贤良师", shout: "苍天已死，黄天当立！岁在甲子，天下大吉！", color: "#eab308" }
};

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

if (typeof window !== 'undefined') {
  window.MILITARY_RANKS = MILITARY_RANKS;
  window.getMilitaryRank = getMilitaryRank;
  window.FACTION_STAR_CHESTS = FACTION_STAR_CHESTS;
}

