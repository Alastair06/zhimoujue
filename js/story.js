// 《三国英雄传》四大势力专属历史战役剧本库 (蜀汉传 · 曹魏传 · 东吴传 · 群雄传)
import { FACTION_INFOS, WEI_CHAPTERS, WU_CHAPTERS, QUN_CHAPTERS } from './campaigns-data.js?v=20261002_1';
import { SGS_GENERALS_50 } from './sgs-generals-data.js';
import { getChapterEnglishData, speakEnglishText } from './story-english-data.js';
import { getTheaterSceneMeta } from './story-theater-data.js';
import { StoryTheaterStage } from './story-theater-stage.js';

export const STORY_CHAPTERS = [
  // ================= 📜 卷一~卷三：桃园 · 群星 · 草莽 (公元184年 ~ 199年) =================
  {
    id: 1,
    era: 1,
    volumeTag: "卷一 · 桃园",
    epigraph: "桃林风起，一双草鞋问天下。",
    name: "桃园初战",
    title: "【第一章】桃园结义 · 草鞋起兵破黄巾",
    subtitle: "公元184年 · 刘备买茶遇乱，与关张桃园结盟护乡里",
    objective: { type: "destroy_castle", label: "攻城破寨", desc: "击溃黄巾贼寨大营！" },
    recruitHeroId: "zhangjiao",
    recruitHeroIds: ["zhangjiao"],
    enemyName: "黄巾渠帅程远志",
    enemyTitle: "黄巾山寨大营",
    enemyAvatar: "assets/generals/chenyuanzhi_128.webp",
    castleHp: 1300,
    enemyGoldRate: 12,
    rewardSilver: 200,
    rewardGoldIngot: 25,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "yiyidailao"],
    briefing: {
      enemyType: "黄巾乱民、草寇长弓手",
      strategyTip: "黄巾初起，贼兵散乱！派【坚盾步兵】列阵在前举盾御矢，关羽张飞率后排齐射；若敌军猬集成群，可引机关烈火雷【定点轰炸破其阵脚】！",
      recommendedUnits: ["infantry", "archer", "bomb"]
    },
    introDialogs: [
      { speaker: "刘备", avatar: "👑", role: "卖鞋青年", text: "攒钱给老母买的洛阳茶，也被乱兵打翻在泥里了。", side: "left" },
      { speaker: "关羽", avatar: "🐉", role: "逃亡义士", text: "世道倾颓，百姓无处容身。兄长既心怀怜悯，关某愿相随。", side: "left" },
      { speaker: "张飞", avatar: "🐯", role: "涿郡屠户", text: "桃林里话已说定，今日先替乡亲们扫平眼前这股乱兵！", side: "left" },
      { speaker: "程远志", avatar: "assets/generals/chenyuanzhi_128.webp", role: "黄巾渠帅", text: "苍天已死，黄天当立！三个草野之徒也敢拦路？", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "二哥这一刀真利索，乱兵一眨眼全散了！", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "义军之首", text: "这只是乱世的开头。路还很长，我们把乡亲们护稳再往前走。", side: "left" }
    ]
  },
  {
    id: 2,
    era: 1,
    volumeTag: "卷二 · 群星",
    epigraph: "虎牢风烟里，孤影照方天。",
    name: "虎牢雄关",
    title: "【第二章】虎牢关前 · 三英并力战吕布",
    subtitle: "公元190年 · 十八路诸侯止步关前，三兄弟联手迎战飞将",
    objective: { type: "assassinate_boss", targetBossType: "lvbu_ch2", targetBossName: "飞将吕布", label: "斩将夺旗", desc: "阵前击败天下第一飞将吕布！" },
    recruitHeroId: "diaochan",
    recruitHeroIds: ["diaochan"],
    enemyName: "天下第一飞将吕布",
    enemyTitle: "西凉雄关重镇",
    enemyAvatar: "assets/generals/lvbu_128.png",
    castleHp: 1800,
    enemyGoldRate: 14,
    rewardSilver: 250,
    rewardGoldIngot: 30,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "西凉精锐铁骑、飞将吕布",
      strategyTip: "人中吕布，马中赤兔！吕布武艺盖世狂暴霸体。对吕布使用【💃 倾城妙策】可令其瞬间心碎 -25 陷入魅惑！兄弟三人合力破关！",
      recommendedUnits: ["cavalry", "meirenji", "guanyu", "catapult"]
    },
    introDialogs: [
      { speaker: "吕布", avatar: "assets/generals/lvbu_128.png", role: "孤勇飞将", text: "满营诸侯只会推诿观望。天下虽大，谁敢独自面对我？", side: "right" },
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "俺不看别人脸色，来会会你这把方天画戟！", side: "left" },
      { speaker: "关羽", avatar: "🐉", role: "义勇之士", text: "此人勇冠群雄，不可轻敌。三弟，我来接你左翼！", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "义军之首", text: "名位微薄又何妨，兄弟并肩，便敢站在天下群星之前。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "吕布", avatar: "assets/generals/lvbu_128.png", role: "孤勇飞将", text: "三个无名小卒竟能挡我锋芒……有趣，我记住你们了。", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "义军之首", text: "关前夕阳如血，天下英雄从此再不是书里的名字了。", side: "left" }
    ]
  },
  {
    id: 3,
    era: 1,
    volumeTag: "卷三 · 草莽",
    epigraph: "一城孤灯冷，万里赴信约。",
    name: "北海解围",
    title: "【第三章】北海解围 · 太史慈千里求援",
    subtitle: "公元193年 · 北海孤城被围，太史慈单骑冲阵来请玄德",
    objective: { type: "destroy_castle", label: "解围突围", desc: "击溃黄巾围城大寨！" },
    recruitHeroId: "taishici",
    recruitHeroIds: ["taishici"],
    enemyName: "黄巾大帅管亥",
    enemyTitle: "北海围城大营",
    enemyAvatar: "assets/generals/zhangjiao_128.webp",
    castleHp: 2000,
    enemyGoldRate: 14,
    rewardSilver: 280,
    rewardGoldIngot: 30,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "黄巾重装悍匪、密集弓弩营",
      strategyTip: "管亥大军重重围困！派出【坚盾步兵】在前方顶住密集箭雨，关羽斩杀敌方前锋，迅速击溃敌阵！",
      recommendedUnits: ["infantry", "guanyu", "cavalry"]
    },
    introDialogs: [
      { speaker: "太史慈", avatar: "assets/generals/taishici_128.webp", role: "东莱义士", text: "孔融大人善待我老母，今北海危急，我单骑突围只为求一份援手。", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "平原相", text: "孔北海既看重玄德，便是我等失职。二弟三弟，立刻整兵东行！", side: "left" },
      { speaker: "管亥", avatar: "assets/generals/zhangjiao_128.webp", role: "黄巾大帅", text: "外头来的是平原小相？正好一并困死在城下！", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "关羽", avatar: "🐉", role: "美髯公", text: "管亥已除，北海城门重新打开了。", side: "left" },
      { speaker: "孔融", avatar: "📜", role: "北海太守", text: "玄德之名不虚，乱世里还肯守着仁义二字的人不多了。", side: "left" }
    ]
  },
  {
    id: 4,
    era: 1,
    volumeTag: "卷三 · 草莽",
    epigraph: "不争一城印，只护满城民。",
    name: "徐州救援",
    title: "【第四章】徐州救援 · 陶谦三让徐州牧",
    subtitle: "公元194年 · 曹军南逼徐州，刘备为护百姓孤军入城",
    objective: { type: "defend_time", targetTimeSeconds: 70, label: "据险固守", desc: "坚守徐州要塞 70 秒！" },
    recruitHeroId: "xiahoudun",
    recruitHeroIds: ["xiahoudun"],
    enemyName: "曹魏先锋曹仁",
    enemyTitle: "曹营前线坚垒",
    enemyAvatar: "assets/generals/caoren_128.webp",
    castleHp: 2200,
    enemyGoldRate: 15,
    rewardSilver: 300,
    rewardGoldIngot: 35,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "曹魏重甲先锋、铁壁阵型",
      strategyTip: "曹仁大军连续波次冲阵！前排以【坚盾步兵】吸收伤害，【重甲铁骑】与张飞紧密配合，坚守 70 秒即可退敌！",
      recommendedUnits: ["catapult", "zhangfei", "infantry"]
    },
    introDialogs: [
      { speaker: "陶谦", avatar: "📜", role: "徐州牧", text: "曹公怒火难平，城中老弱无辜，恳请玄德公代老朽守这一方水土。", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "平原相", text: "我非为官印而来，只是不能看满城百姓受屠戮。", side: "left" },
      { speaker: "曹仁", avatar: "assets/generals/caoren_128.webp", role: "曹军先锋", text: "明公军令如山，凡挡我兵锋者，一并击破！", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "陶谦", avatar: "📜", role: "徐州牧", text: "百姓只认玄德公。这枚州牧大印，莫再推辞了。", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "徐州牧", text: "既接此印，从此徐州风雨，我便独自担在肩上。", side: "left" }
    ]
  },
  {
    id: 5,
    era: 1,
    volumeTag: "卷三 · 草莽",
    epigraph: "一箭定风波，孤城暂得安。",
    name: "辕门射戟",
    title: "【第五章】辕门射戟 · 淮南兵压小沛城",
    subtitle: "公元196年 · 袁术遣纪灵攻刘备，吕布辕门一箭解困局",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_jiling", targetBossName: "淮南大将纪灵", label: "阵前破敌", desc: "阵前斩杀淮南大将纪灵！" },
    recruitHeroId: "jiling",
    recruitHeroIds: ["jiling"],
    enemyName: "淮南大将纪灵",
    enemyTitle: "袁术十万大军",
    enemyAvatar: "assets/generals/jiling_128.webp",
    castleHp: 2400,
    enemyGoldRate: 15,
    rewardSilver: 320,
    rewardGoldIngot: 35,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "淮南精锐重步兵、三尖刀亲卫队",
      strategyTip: "纪灵亲自督战！以【重甲铁骑】疾速冲撞撕裂其防线，关羽张飞集火直取纪灵首级！",
      recommendedUnits: ["cavalry", "bomb", "guanyu"]
    },
    introDialogs: [
      { speaker: "纪灵", avatar: "assets/generals/jiling_128.webp", role: "淮南上将", text: "奉袁公路主公之令，今日小沛城下，必擒刘玄德！", side: "right" },
      { speaker: "吕布", avatar: "assets/generals/lvbu_128.png", role: "徐州之主", text: "我不喜欺人太甚。百五十步外那根画戟小枝，我一箭定输赢。", side: "left" },
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "少啰嗦，箭射归箭射，俺的蛇矛也随时奉陪！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "纪灵", avatar: "assets/generals/jiling_128.webp", role: "淮南上将", text: "画戟小枝竟应声而落……撤兵回淮南！", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "左将军", text: "吕奉先虽善变，今日这一箭，倒救了小沛满城人。", side: "left" }
    ]
  },
  {
    id: 6,
    era: 1,
    volumeTag: "卷三 · 草莽",
    epigraph: "白门秋雨落，飞将独归尘。",
    name: "白门终战",
    title: "【第六章】白门落幕 · 下邳水淹战飞将",
    subtitle: "公元199年 · 下邳被围三月，孤傲飞将在白门楼迎来终局",
    objective: { type: "assassinate_boss", targetBossType: "lvbu", targetBossName: "战神狂暴吕布", label: "决战斩首", desc: "彻底击溃战神狂暴吕布！" },
    recruitHeroId: "dongzhuo",
    recruitHeroIds: ["dongzhuo","lvbu"],
    enemyName: "战神狂暴吕布",
    enemyTitle: "下邳坚固要塞",
    enemyAvatar: "assets/generals/lvbu_128.png",
    castleHp: 2700,
    enemyGoldRate: 16,
    rewardSilver: 350,
    rewardGoldIngot: 40,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "并州狼骑、狂暴飞将吕布",
      strategyTip: "吕布背水一战极具破坏力。必须以【💃 倾城妙策】控制其心碎 -25，刘关张合力集火阵斩吕布！",
      recommendedUnits: ["meirenji", "guanyu", "zhangfei", "catapult"]
    },
    introDialogs: [
      { speaker: "吕布", avatar: "assets/generals/lvbu_128.png", role: "孤勇飞将", text: "水淹了城池，却淹不了我一身傲骨。来吧，再战一场！", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "左将军", text: "奉先，你一生无人可信，也无人敢信你。", side: "left" },
      { speaker: "关羽", avatar: "🐉", role: "美髯公", text: "敬你是条汉子，关某自会全力出刀，送你一程。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "吕布", avatar: "assets/generals/lvbu_128.png", role: "孤勇飞将", text: "若早知乱世只认人心……罢了，画戟就留给这片风沙吧。", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "左将军", text: "草莽的时代过去了。眼前真正的大山，是曹孟德。", side: "left" }
    ]
  },

  // ================= 📜 卷四~卷七：臣道 · 孔明 · 赤壁 · 望蜀 (公元200年 ~ 219年) =================
  {
    id: 7,
    era: 2,
    volumeTag: "卷四 · 臣道",
    epigraph: "一盏温酒意，两份忠义难。",
    name: "白马斩将",
    title: "【第七章】白马坡前 · 云长还恩斩颜良",
    subtitle: "公元200年 · 关羽身在曹营心怀兄长，白马坡单骑报旧恩",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_yanliang", targetBossName: "河北名将颜良", label: "万军斩首", desc: "策马突刺诛杀颜良！" },
    recruitHeroId: "yanliang",
    recruitHeroIds: ["yanliang"],
    enemyName: "河北名将颜良",
    enemyTitle: "袁绍先锋大营",
    enemyAvatar: "assets/generals/yanliang_128.webp",
    castleHp: 2800,
    enemyGoldRate: 16,
    rewardSilver: 360,
    rewardGoldIngot: 40,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "河北重装精兵、大戟士大阵",
      strategyTip: "颜良麾下大戟士防御极高！派出【武圣关羽】释放青龙偃月斩 100% 破甲，万军丛中直取敌将首级！",
      recommendedUnits: ["guanyu", "infantry", "cavalry"]
    },
    introDialogs: [
      { speaker: "颜良", avatar: "assets/generals/yanliang_128.webp", role: "河北名将", text: "河北精兵列阵在此，曹军无人敢出寨迎战吗？", side: "right" },
      { speaker: "关羽", avatar: "🐉", role: "汉寿亭侯", text: "曹公厚待我，无功不可骤离。此战斩将，便算还清这段恩情。", side: "left" },
      { speaker: "曹操", avatar: "assets/generals/caocao_128.webp", role: "汉室司空", text: "云长真国士也。可惜他眼里，始终只有桃园里的故人。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "关羽", avatar: "🐉", role: "汉寿亭侯", text: "酒尚温，敌将已落马。大哥，你在河北安好吗？", side: "left" },
      { speaker: "曹操", avatar: "assets/generals/caocao_128.webp", role: "汉室司空", text: "好一把青龙刀！只怕留得住他的人，留不住他的心。", side: "left" }
    ]
  },
  {
    id: 8,
    era: 2,
    volumeTag: "卷四 · 臣道",
    epigraph: "金印封书案，千里寻故兄。",
    name: "延津诛将",
    title: "【第八章】延津渡口 · 孤刀再破文丑军",
    subtitle: "公元200年 · 延津渡口再立大功，关羽封金挂印毅然北去",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_wenchou", targetBossName: "河北名将文丑", label: "渡口斩首", desc: "飞马斩落文丑！" },
    recruitHeroId: "wenchou",
    recruitHeroIds: ["wenchou","yuanshao"],
    enemyName: "河北名将文丑",
    enemyTitle: "延津渡口大寨",
    enemyAvatar: "assets/generals/wenchou_128.webp",
    castleHp: 2900,
    enemyGoldRate: 16,
    rewardSilver: 380,
    rewardGoldIngot: 40,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "河北疾速骑兵队、渡口弓弩手",
      strategyTip: "文丑骑兵突击迅猛！前排以【坚盾步兵】吸收伤害，【重甲铁骑】与关羽形成合围夹击！",
      recommendedUnits: ["guanyu", "infantry", "cavalry"]
    },
    introDialogs: [
      { speaker: "文丑", avatar: "assets/generals/wenchou_128.webp", role: "河北名将", text: "颜良兄长死于你手，今天渡口之上，决不放你过河！", side: "right" },
      { speaker: "关羽", avatar: "🐉", role: "汉寿亭侯", text: "兄长既有了音讯，此战之后，关某便辞去高爵，千里寻兄。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "关羽", avatar: "🐉", role: "汉寿亭侯", text: "赏赐尽封库中，唯赤兔与故袍随行。桃园之约，终生不负。", side: "left" },
      { speaker: "曹操", avatar: "assets/generals/caocao_128.webp", role: "汉室司空", text: "不必追了。天下各为其主，能遇此等义士，也算孤的幸事。", side: "left" }
    ]
  },
  {
    id: 9,
    era: 2,
    volumeTag: "卷五 · 孔明",
    epigraph: "雪霁隆中暖，青衫初入世。",
    name: "新野初捷",
    title: "【第九章】三顾茅庐 · 博望坡初试兵锋",
    subtitle: "公元207年 · 刘备三访隆中得卧龙，孔明出山初破曹仁阵",
    objective: { type: "destroy_castle", label: "破阵攻坚", desc: "攻破八门金锁大阵中军！" },
    recruitHeroId: "zhugeliang",
    recruitHeroIds: ["zhugeliang","pangtong"],
    enemyName: "征南将军曹仁",
    enemyTitle: "曹魏八门金锁大阵",
    enemyAvatar: "assets/generals/caoren_128.webp",
    castleHp: 3000,
    enemyGoldRate: 16,
    rewardSilver: 400,
    rewardGoldIngot: 45,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "meirenji"],
    briefing: {
      enemyType: "八门金锁阵精锐、重甲铁卫",
      strategyTip: "曹仁摆下八门金锁阵！军师指点：从东南生门杀入，往正西景门杀出，阵法自破！",
      recommendedUnits: ["guanyu", "zhangfei", "bomb"]
    },
    introDialogs: [
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "隆中青衫", text: "主公三顾草庐，亮既离开桑田，便愿陪主公走完这条险路。", side: "left" },
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "文绉绉的读书人，打起仗来真能比俺的蛇矛还管用？", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "卧龙军师", text: "曹仁自恃阵法严密。今夜火光一亮，请翼德看真切些。", side: "left" },
      { speaker: "曹仁", avatar: "assets/generals/caoren_128.webp", role: "征南将军", text: "小小新野也敢出城迎击？看我八门金锁如何锁死刘备！", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "服了服了！军师这一把羽扇，比十万精兵还利害！", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "卧龙军师", text: "小胜不足喜。曹操亲率大军南下的日子，就要到了。", side: "left" }
    ]
  },
  {
    id: 10,
    era: 2,
    volumeTag: "卷五 · 孔明",
    epigraph: "孤枪穿千骑，长桥镇百里。",
    name: "长坂救主",
    title: "【第十章】长坂坡前 · 子龙单骑护幼主",
    subtitle: "公元208年 · 携民渡江逢铁骑追击，赵云怀抱幼主七进七出",
    objective: { type: "defend_time", targetTimeSeconds: 75, label: "断后掩护", desc: "抵御曹魏精锐追击 75 秒！" },
    recruitHeroId: "zhaoyun",
    recruitHeroIds: ["zhaoyun","zhangliao"],
    enemyName: "曹魏五千虎豹骑",
    enemyTitle: "曹营先锋大寨",
    enemyAvatar: "assets/generals/zhangliao_128.webp",
    castleHp: 3200,
    enemyGoldRate: 17,
    rewardSilver: 420,
    rewardGoldIngot: 45,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "meirenji", "jinchan"],
    briefing: {
      enemyType: "曹魏精锐虎豹骑、重装冲锋队",
      strategyTip: "长坂坡危急！赵子龙将军自带【七进七出 · 龙枪突刺】群体击飞；配合投石车与坚盾坚守 75 秒抵挡追兵！",
      recommendedUnits: ["zhaoyun", "infantry", "bomb"]
    },
    introDialogs: [
      { speaker: "刘备", avatar: "👑", role: "左将军", text: "百姓不肯抛下我，我又怎能抛下百姓独逃！哪怕走得慢些。", side: "left" },
      { speaker: "赵云", avatar: "assets/generals/zhaoyun_128.png", role: "常山赵云", text: "主公先护乡民过河，夫人与公子，子龙拼死也带回来！", side: "left" },
      { speaker: "张飞", avatar: "🐯", role: "燕人悍将", text: "长坂桥只有俺一人，谁敢跨过这声雷吼？", side: "left" },
      { speaker: "曹纯", avatar: "assets/generals/cavalry_128.webp", role: "虎豹骑统领", text: "白袍孤将就在阵中，骑兵合围，莫放他突出去！", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "刘备", avatar: "👑", role: "左将军", text: "为了这襁褓一孩，险些折我一员良将……子龙，幸苦你了。", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "卧龙军师", text: "人心还在，旗便不会倒。去江东，借那一阵风。", side: "left" }
    ]
  },
  {
    id: 11,
    era: 2,
    volumeTag: "卷六 · 赤壁",
    epigraph: "大江横槊夜，东风一夜燃。",
    name: "赤壁鏖战",
    title: "【第十一章】赤壁鏖战 · 南屏东风定三分",
    subtitle: "公元208年冬 · 孙刘联军迎战大江北师，火光照亮三国黎明",
    objective: { type: "destroy_castle", label: "水陆大捷", desc: "火烧赤壁攻克曹军连环水寨！" },
    recruitHeroId: "zhouyu",
    recruitHeroIds: ["zhouyu","sunce","ganning","huanggai"],
    enemyName: "曹操八十万水陆大军",
    enemyTitle: "赤壁连环水寨",
    enemyAvatar: "assets/generals/caocao_128.webp",
    castleHp: 3500,
    enemyGoldRate: 18,
    rewardSilver: 450,
    rewardGoldIngot: 50,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "zhuge_ult", "meirenji", "caochuan", "jinchan"],
    briefing: {
      enemyType: "水陆重装步兵、巨型铁甲战船",
      strategyTip: "曹军战船铁锁连环！积攒军费施放【🔥 诸葛火风】，东南狂风呼啸而起，全屏烈焰焚烧连环寨，瞬间重创全场敌军！",
      recommendedUnits: ["zhuge_ult", "catapult", "cavalry"]
    },
    introDialogs: [
      { speaker: "曹操", avatar: "assets/generals/caocao_128.webp", role: "汉室丞相", text: "月明星稀，乌鹊南飞。此江一渡，天下何人再与孤争锋？", side: "right" },
      { speaker: "周瑜", avatar: "assets/generals/zhouyu_128.webp", role: "东吴大都督", text: "江南水土养出了傲骨，岂容北军铁索锁住长江！", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "卧龙军师", text: "大江潮汐将转，今夜这阵东南风，只替天下人留出三分天地。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "周瑜", avatar: "assets/generals/zhouyu_128.webp", role: "东吴大都督", text: "火影照彻百里江面……孔明，你我看透的事终究太相像。", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "卧龙军师", text: "曹公败而不绝，鼎足之势，自今夜才真正开始。", side: "left" }
    ]
  },
  {
    id: 12,
    era: 2,
    volumeTag: "卷七 · 望蜀",
    epigraph: "入蜀山川险，凤雏落长坡。",
    name: "西川入蜀",
    title: "【第十二章】西川入蜀 · 险关血战定益州",
    subtitle: "公元214年 · 庞统陨落落凤坡，刘备强忍悲痛亲取雒城",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_zhangren", targetBossName: "西川名将张任", label: "险关斩将", desc: "击溃西川名将张任！" },
    recruitHeroId: "machao",
    recruitHeroIds: ["machao","zhangren"],
    enemyName: "西川名将张任",
    enemyTitle: "雒城险要关隘",
    enemyAvatar: "assets/generals/zhangren_128.webp",
    castleHp: 3600,
    enemyGoldRate: 18,
    rewardSilver: 460,
    rewardGoldIngot: 50,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "zhuge_ult", "meirenji", "shengdong", "caochuan"],
    briefing: {
      enemyType: "蜀道险隘守军、连弩强弓营",
      strategyTip: "张任善于设伏。以【大将赵云】突前破阵，【投石巨车】远距离轰破雒城险关！",
      recommendedUnits: ["zhaoyun", "catapult", "infantry"]
    },
    introDialogs: [
      { speaker: "张任", avatar: "assets/generals/zhangren_128.webp", role: "益州宿将", text: "蜀道千丈只守一主，既射落凤雏，也不容外军越此一步。", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "益州牧", text: "士元为我折翼在此，此恨难平。然不可滥杀西川百姓。", side: "left" },
      { speaker: "赵云", avatar: "assets/generals/zhaoyun_128.png", role: "常胜将军", text: "敬张将军忠义，却不得不请将军放下长弩！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "张任", avatar: "assets/generals/zhangren_128.webp", role: "益州宿将", text: "老臣力竭……但愿新主真能善待益州这片山水。", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "益州牧", text: "厚葬张将军。蜀汉终于有了安身立命的家园。", side: "left" }
    ]
  },
  {
    id: 13,
    era: 2,
    volumeTag: "卷七 · 望蜀",
    epigraph: "白发张满弓，定军山风烈。",
    name: "定军扬威",
    title: "【第十三章】定军扬威 · 老将黄忠取汉中",
    subtitle: "公元219年 · 汉中咽喉之战，老将黄忠抢占高地力斩夏侯渊",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_xiahouyuan", targetBossName: "征西将军夏侯渊", label: "居高射斩", desc: "居高临下射斩夏侯渊！" },
    recruitHeroId: "huangzhong",
    recruitHeroIds: ["huangzhong","xiahouyuan","xuchu"],
    enemyName: "征西将军夏侯渊",
    enemyTitle: "定军山天险堡垒",
    enemyAvatar: "assets/generals/xiahouyuan_128.webp",
    castleHp: 3800,
    enemyGoldRate: 18,
    rewardSilver: 480,
    rewardGoldIngot: 55,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "qinzei", "shengdong"],
    briefing: {
      enemyType: "定军山精锐弓箭营、重甲虎卫",
      strategyTip: "【🏹 老将黄忠】领命出战！黄忠将军拥有 360 超远距离狙击射程，在山头以逸待劳，配合投石巨车轰破要塞！",
      recommendedUnits: ["huangzhong", "catapult", "zhaoyun"]
    },
    introDialogs: [
      { speaker: "夏侯渊", avatar: "assets/generals/xiahouyuan_128.webp", role: "征西将军", text: "疾行千里是我长处。定军山险，蜀军老卒也敢来夺营？", side: "right" },
      { speaker: "黄忠", avatar: "assets/generals/huangzhong_128.webp", role: "老将黄忠", text: "鬓毛虽白，弯弓的手稳得很。山头日头正好，且看我一箭！", side: "left" },
      { speaker: "法正", avatar: "📜", role: "蜀汉军师", text: "趁敌阵未稳，自高处俯冲而下，一鼓可定汉中！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "黄忠", avatar: "assets/generals/huangzhong_128.webp", role: "老将黄忠", text: "汉中门户已开！老夫总算不负主公器重。", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "汉中王", text: "得汉中而蜀境稳固，北望中原的路，从此亮了。", side: "left" }
    ]
  },
  {
    id: 14,
    era: 2,
    volumeTag: "卷七 · 望蜀",
    epigraph: "秋涛漫襄樊，傲骨暗生霜。",
    name: "威震华夏",
    title: "【第十四章】水淹七军 · 襄樊秋雨震华夏",
    subtitle: "公元219年 · 汉江暴涨淹没七军，云长威名达于极盛",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_pangde", targetBossName: "白马将军庞德", label: "水淹七军", desc: "生擒并击破白马将军庞德！" },
    recruitHeroId: "weiyan",
    recruitHeroIds: ["weiyan","dianwei","pangde"],
    enemyName: "魏将庞德 · 于禁",
    enemyTitle: "樊城曹魏大营",
    enemyAvatar: "assets/generals/pangde_128.webp",
    castleHp: 4000,
    enemyGoldRate: 19,
    rewardSilver: 500,
    rewardGoldIngot: 55,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "mantian", "caochuan"],
    briefing: {
      enemyType: "曹魏七军重装铠甲军、抬棺死士",
      strategyTip: "庞德抬棺死战。利用【武圣关羽】青龙偃月刀大范围破甲斩，配合全军推进一举瓦解樊城曹军！",
      recommendedUnits: ["guanyu", "zhaoyun", "catapult"]
    },
    introDialogs: [
      { speaker: "庞德", avatar: "assets/generals/pangde_128.webp", role: "白马将军", text: "抬棺出征，原就没打算回头。关云长，亮刀吧！", side: "right" },
      { speaker: "关羽", avatar: "🐉", role: "前将军", text: "天助汉江秋水涨，今日水淹七军，让中原再听一遍蜀旗猎猎！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "关羽", avatar: "🐉", role: "前将军", text: "七军已没，中原震动。只是江水太冷，背后风声好像紧了些。", side: "left" },
      { speaker: "刘备", avatar: "👑", role: "汉中王", text: "二弟，千万小心东吴。胜到极处，往往最险。", side: "left" }
    ]
  },

  // ================= 📜 卷八~卷十：图南 · 出师 · 五丈原 (公元221年 ~ 234年) =================
  {
    id: 15,
    era: 3,
    volumeTag: "卷八 · 图南",
    epigraph: "连营燃暮色，托孤白帝城。",
    name: "猇亭激战",
    title: "【第十五章】猇亭余烬 · 白帝城头托孤臣",
    subtitle: "公元222年 · 刘备为义出师夷陵遇火，白帝城把大业托付孔明",
    objective: { type: "destroy_castle", label: "水陆激战", desc: "突破东吴水陆连环阵营！" },
    recruitHeroId: "sunquan",
    recruitHeroIds: ["sunquan","luxun","lvmeng","zhoutai","lusu"],
    enemyName: "东吴大都督陆逊",
    enemyTitle: "东吴火攻水陆大阵",
    enemyAvatar: "assets/generals/luxun_128.webp",
    castleHp: 4200,
    enemyGoldRate: 19,
    rewardSilver: 520,
    rewardGoldIngot: 60,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "chenhuo", "jinchan"],
    briefing: {
      enemyType: "东吴火羽神射营、艨艟突击队",
      strategyTip: "陆逊善用火攻！前排以【坚盾步兵】吸收箭矢，【大将赵云】单骑救驾冲锋突入敌阵！",
      recommendedUnits: ["zhaoyun", "infantry", "bomb"]
    },
    introDialogs: [
      { speaker: "陆逊", avatar: "assets/generals/luxun_128.webp", role: "东吴都督", text: "蜀军连营七百里入密林，晚风一起，便再无退路。", side: "right" },
      { speaker: "刘备", avatar: "👑", role: "昭烈皇帝", text: "二弟三弟先去了，若我不来，桃园之誓便成了空话。", side: "left" },
      { speaker: "赵云", avatar: "assets/generals/zhaoyun_128.png", role: "常胜将军", text: "主公保重龙体，臣护您杀出火海，退守白帝城！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "刘备", avatar: "👑", role: "昭烈皇帝", text: "孔明……若嗣子可辅则辅之。这一生能得二弟三弟与你，值了。", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "臣敢不竭股肱之力，效忠贞之节，继之以死。", side: "left" }
    ]
  },
  {
    id: 16,
    era: 3,
    volumeTag: "卷八 · 图南",
    epigraph: "攻心胜攻城，南雾化春风。",
    name: "平定南蛮",
    title: "【第十六章】七擒孟获 · 攻心平定南中地",
    subtitle: "公元225年 · 孔明深入瘴疠南中，七擒七纵以德服蛮王",
    objective: { type: "assassinate_boss", targetBossType: "enemy_boss_menghuo", targetBossName: "南蛮大王孟获", label: "七擒七纵", desc: "阵前生擒蛮王孟获！" },
    recruitHeroId: "jiangwei",
    recruitHeroIds: ["jiangwei","menghuo"],
    enemyName: "南蛮大王孟获",
    enemyTitle: "南蛮藤甲象兵大寨",
    enemyAvatar: "assets/generals/menghuo_128.webp",
    castleHp: 4400,
    enemyGoldRate: 20,
    rewardSilver: 550,
    rewardGoldIngot: 60,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "qinzei", "chenhuo"],
    briefing: {
      enemyType: "南蛮藤甲军、巨象冲撞战阵",
      strategyTip: "藤甲兵刀枪不入唯独怕火！使用【🔥 诸葛火风】全屏烈焰焚烧藤甲，再以赵云冲破象兵大营！",
      recommendedUnits: ["zhuge_ult", "zhaoyun", "catapult"]
    },
    introDialogs: [
      { speaker: "孟获", avatar: "assets/generals/menghuo_128.webp", role: "南蛮大王", text: "山高林密，藤甲如铁，蜀军连路都找不着，凭什么让我低头！", side: "right" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "我不缺赢你一场，要的是北伐之时，南方百姓不再流血。", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "孟获", avatar: "assets/generals/menghuo_128.webp", role: "南蛮大王", text: "七次放归，我心服了。往后南中，再不背离蜀汉。", side: "right" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "后顾无忧了。回成都，上表北伐。", side: "left" }
    ]
  },
  {
    id: 17,
    era: 3,
    volumeTag: "卷九 · 出师",
    epigraph: "一纸出师表，明知难亦行。",
    name: "祁山六出",
    title: "【第十七章】出师北伐 · 祁山风雪踏征途",
    subtitle: "公元228年 · 孔明呈上出师表，孤身扛起先帝遗愿六出祁山",
    objective: { type: "defend_time", targetTimeSeconds: 80, label: "据险固守", desc: "扼守祁山要塞 80 秒！" },
    recruitHeroId: "simayi",
    recruitHeroIds: ["simayi","guojia","caoren"],
    enemyName: "魏大将军曹真",
    enemyTitle: "祁山防线重镇",
    enemyAvatar: "assets/generals/caoren_128.webp",
    castleHp: 4600,
    enemyGoldRate: 20,
    rewardSilver: 580,
    rewardGoldIngot: 65,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "shengdong", "yiyidailao"],
    briefing: {
      enemyType: "曹魏精锐禁卫虎卫军、重型连弩投石车",
      strategyTip: "祁山天险坚固！利用【老将黄忠】百步穿杨狙击敌方守将，配合【投石巨车】轰碎其重重工事！",
      recommendedUnits: ["huangzhong", "catapult", "zhaoyun"]
    },
    introDialogs: [
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "先帝托我孤重，哪怕明知难为，这北伐一步也必须走出去。", side: "left" },
      { speaker: "姜维", avatar: "assets/generals/jiangwei_128.webp", role: "青年将领", text: "丞相一片赤诚，姜维愿接过这盏灯，随军护阵！", side: "left" },
      { speaker: "曹真", avatar: "assets/generals/caoren_128.webp", role: "魏大将军", text: "陇右寒风刺骨，看蜀军粮道能撑得了几天！", side: "right" }
    ],
    victoryDialogs: [
      { speaker: "赵云", avatar: "assets/generals/zhaoyun_128.png", role: "镇东将军", text: "祁山营垒已稳。丞相鬓角添白，仍夜夜灯火不灭。", side: "left" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "蜀汉气节不灭，便不算负了先帝与桃园旧人。", side: "left" }
    ]
  },
  {
    id: 18,
    era: 3,
    volumeTag: "卷十 · 五丈原",
    epigraph: "秋风五丈原，孤星照千古。",
    name: "五丈终决",
    title: "【第十八章】五丈原巅 · 秋风孤星对仲达",
    subtitle: "公元234年 · 孔明与司马懿最后对峙，大江东去余音长",
    objective: { type: "destroy_castle", label: "天下一统", desc: "攻破渭水终极铁壁大营！" },
    recruitHeroId: "caocao",
    recruitHeroIds: ["caocao"],
    enemyName: "曹魏太尉司马懿",
    enemyTitle: "渭水终极铁壁大营",
    enemyAvatar: "assets/generals/simayi_128.webp",
    castleHp: 5000,
    enemyGoldRate: 22,
    rewardSilver: 650,
    rewardGoldIngot: 80,
    allowedGeneralCards: ["liubei", "guanyu", "zhangfei", "zhaoyun", "huangzhong", "zhuge_ult", "meirenji", "jinchan", "caochuan", "shengdong", "paizhuan", "yiyidailao", "qinzei", "chenhuo", "mantian"],
    briefing: {
      enemyType: "魏军终极铁甲禁卫军、连环滚石陷阱、神机重炮",
      strategyTip: "终极巅峰决战！司马懿坚壁清野全科技加持！全名将配合【诸葛火风】与【神兵装备】，砸破渭水大营，完成天下一统！",
      recommendedUnits: ["zhaoyun", "guanyu", "zhuge_ult", "catapult", "cavalry"]
    },
    introDialogs: [
      { speaker: "司马懿", avatar: "assets/generals/simayi_128.webp", role: "曹魏太尉", text: "诸葛公劳心至斯，何必与岁月相争？我只需等风停。", side: "right" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "事虽由天，人却不可不做。秋风吹起，便再陪仲达走一局。", side: "left" },
      { speaker: "姜维", avatar: "assets/generals/jiangwei_128.webp", role: "蜀汉中护军", text: "全军整肃旗鼓，不负丞相一生心血！", side: "left" }
    ],
    victoryDialogs: [
      { speaker: "司马懿", avatar: "assets/generals/simayi_128.webp", role: "曹魏太尉", text: "蜀阵整然退去……诸葛孔明，真天下奇才也。", side: "right" },
      { speaker: "诸葛亮", avatar: "assets/generals/zhugeliang_128.png", role: "蜀汉丞相", text: "星落秋原，山河依旧。桃园那一缕春风，终究吹进了青史。", side: "left" }
    ]
  }
];

// 四大势力专属历史战役总库 (四大阵营独立编年史)
export const FACTION_CAMPAIGNS = {
  shu: STORY_CHAPTERS,
  wei: WEI_CHAPTERS,
  wu: WU_CHAPTERS,
  qun: QUN_CHAPTERS
};

export { FACTION_INFOS };

// 名将图鉴档案库 (四大阵营 · 40大名将全景收录)
// 名将图鉴档案库 (三国杀 50 将 + 兵械图鉴)
export const GENERALS_ARCHIVE = [
  {
    "id": "caocao",
    "sgsId": "sgs_01",
    "name": "曹操",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "魏武帝 · 标准版",
    "icon": "👑",
    "image": "assets/generals/caocao_128.webp",
    "cost": 250,
    "hp": 680,
    "atk": 65,
    "speed": "稳健 (1.1)",
    "range": "近战 (50)",
    "feature": "【奸雄】当你受到伤害后，你可以获得造成此伤害的牌。 【护驾】主公技，当你需要使用或打出闪时，你可以令其他魏势力角色选择是否打出一张闪。",
    "counter": "魏势力 · 标准版 · 4血",
    "story": "曹操在官渡之战以少胜多击败袁绍，奠定了曹魏统一北方的基础。",
    "skills": [
      {
        "name": "奸雄",
        "desc": "当你受到伤害后，你可以获得造成此伤害的牌。"
      },
      {
        "name": "护驾",
        "desc": "主公技，当你需要使用或打出闪时，你可以令其他魏势力角色选择是否打出一张闪。"
      }
    ],
    "quotes": [
      "宁教我负天下人，休教天下人负我！",
      "来人，护驾！"
    ]
  },
  {
    "id": "simayi",
    "sgsId": "sgs_02",
    "name": "司马懿",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "狼顾之鬼 · 标准版",
    "icon": "🦅",
    "image": "assets/generals/simayi_128.webp",
    "cost": 240,
    "hp": 620,
    "atk": 72,
    "speed": "稳健 (1.1)",
    "range": "远程 (280)",
    "feature": "【反馈】当你受到伤害后，你可以获得伤害来源的一张牌。 【鬼才】当一名角色的判定牌生效前，你可以打出一张手牌代替之。",
    "counter": "魏势力 · 标准版 · 3血",
    "story": "司马懿善于隐忍等待时机，在五丈原长期坚守拖垮了诸葛亮的北伐。",
    "skills": [
      {
        "name": "反馈",
        "desc": "当你受到伤害后，你可以获得伤害来源的一张牌。"
      },
      {
        "name": "鬼才",
        "desc": "当一名角色的判定牌生效前，你可以打出一张手牌代替之。"
      }
    ],
    "quotes": [
      "天命？哈哈哈哈！",
      "出来混，迟早要还的。"
    ]
  },
  {
    "id": "xiahoudun",
    "sgsId": "sgs_03",
    "name": "夏侯惇",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "独眼的罗刹 · 标准版",
    "icon": "👁️",
    "image": "assets/generals/xiahoudun_128.webp",
    "cost": 200,
    "hp": 580,
    "atk": 64,
    "speed": "稳健 (1.2)",
    "range": "近战 (48)",
    "feature": "【刚烈】当你受到伤害后，你可以进行判定：若结果不为红桃，伤害来源须弃置两张手牌，否则受到1点伤害。",
    "counter": "魏势力 · 标准版 · 4血",
    "story": "相传夏侯惇在战场上被流矢射中左眼，忍痛拔箭并连眼珠咽下，继续奋战。",
    "skills": [
      {
        "name": "刚烈",
        "desc": "当你受到伤害后，你可以进行判定：若结果不为红桃，伤害来源须弃置两张手牌，否则受到1点伤害。"
      }
    ],
    "quotes": [
      "鼠辈，竟敢伤我！",
      "以彼之道，还施彼身！"
    ]
  },
  {
    "id": "zhangliao",
    "sgsId": "sgs_04",
    "name": "张辽",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "前将军 · 标准版",
    "icon": "⚡",
    "image": "assets/generals/zhangliao_128.webp",
    "cost": 215,
    "hp": 550,
    "atk": 68,
    "speed": "迅捷 (1.6)",
    "range": "近战 (50)",
    "feature": "【突袭】摸牌阶段，你可以改为获得至多两名其他角色的各一张手牌。",
    "counter": "魏势力 · 标准版 · 4血",
    "story": "逍遥津之战中，张辽仅率八百勇士冲阵破敌，威震江东，留下“张辽止啼”的典故。",
    "skills": [
      {
        "name": "突袭",
        "desc": "摸牌阶段，你可以改为获得至多两名其他角色的各一张手牌。"
      }
    ],
    "quotes": [
      "没想到吧！",
      "想走？没那么容易！"
    ]
  },
  {
    "id": "xuchu",
    "sgsId": "sgs_05",
    "name": "许褚",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "虎痴 · 标准版",
    "icon": "🔨",
    "image": "assets/generals/xuchu_128.webp",
    "cost": 205,
    "hp": 630,
    "atk": 70,
    "speed": "稳健 (1.1)",
    "range": "近战 (45)",
    "feature": "【裸衣】摸牌阶段，你可以少摸一张牌；本回合你使用杀或决斗造成伤害时，此伤害+1。",
    "counter": "魏势力 · 标准版 · 4血",
    "story": "许褚力大无穷，渭南之战中与马超单挑，激战中脱去铠甲赤膊上阵。",
    "skills": [
      {
        "name": "裸衣",
        "desc": "摸牌阶段，你可以少摸一张牌；本回合你使用杀或决斗造成伤害时，此伤害+1。"
      }
    ],
    "quotes": [
      "脱！",
      "谁来与我大战三百回合！"
    ]
  },
  {
    "id": "guojia",
    "sgsId": "sgs_06",
    "name": "郭嘉",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "早终的先知 · 标准版",
    "icon": "🔮",
    "image": "assets/generals/guojia_128.webp",
    "cost": 205,
    "hp": 380,
    "atk": 74,
    "speed": "稳健 (1)",
    "range": "远程 (270)",
    "feature": "【天妒】当你的判定牌生效后，你可以获得此牌。 【遗计】当你每受到1点伤害后，你可以观看牌堆顶的两张牌，然后将其分配给任意角色。",
    "counter": "魏势力 · 标准版 · 3血",
    "story": "郭嘉提出著名的“十胜十败”论，为曹操定下远征乌桓的奇策，可惜三十八岁病逝。",
    "skills": [
      {
        "name": "天妒",
        "desc": "当你的判定牌生效后，你可以获得此牌。"
      },
      {
        "name": "遗计",
        "desc": "当你每受到1点伤害后，你可以观看牌堆顶的两张牌，然后将其分配给任意角色。"
      }
    ],
    "quotes": [
      "罢了。",
      "就这样吧。"
    ]
  },
  {
    "id": "zhenji",
    "sgsId": "sgs_07",
    "name": "甄姬",
    "camp": "wei",
    "faction": "魏",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "薄幸的美人 · 标准版",
    "icon": "❄️",
    "image": "assets/generals/zhenji_128.webp",
    "cost": 190,
    "hp": 400,
    "atk": 64,
    "speed": "稳健 (1.1)",
    "range": "远程 (250)",
    "feature": "【倾国】你可以将一张黑色手牌当闪使用或打出。 【洛神】准备阶段，你可以进行判定：若结果为黑色，你获得此牌并可重复此流程。",
    "counter": "魏势力 · 标准版 · 3血",
    "story": "曹植千古名篇《洛神赋》中的凌波仙子，常被后人认为是以甄姬为原型创作。",
    "skills": [
      {
        "name": "倾国",
        "desc": "你可以将一张黑色手牌当闪使用或打出。"
      },
      {
        "name": "洛神",
        "desc": "准备阶段，你可以进行判定：若结果为黑色，你获得此牌并可重复此流程。"
      }
    ],
    "quotes": [
      "仿佛兮若轻云之蔽月。",
      "飘飖兮若流风之回雪。"
    ]
  },
  {
    "id": "liubei",
    "sgsId": "sgs_08",
    "name": "刘备",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "乱世的枭雄 · 标准版",
    "icon": "👑",
    "image": "assets/generals/liubei_128.png",
    "cost": 180,
    "hp": 450,
    "atk": 48,
    "speed": "稳健 (1.1)",
    "range": "近战 (45)",
    "feature": "【仁德】出牌阶段，你可以将任意张手牌交给其他角色；若你本回合以此法给出至少两张牌，你回复1点体力。 【激将】主公技，当你需要使用或打出杀时，你可以令其他蜀势力角色选择是否打出一张杀。",
    "counter": "蜀势力 · 标准版 · 4血",
    "story": "刘备三顾茅庐诚心请出诸葛亮，又常以仁义礼贤下士，赢得众多英才追随。",
    "skills": [
      {
        "name": "仁德",
        "desc": "出牌阶段，你可以将任意张手牌交给其他角色；若你本回合以此法给出至少两张牌，你回复1点体力。"
      },
      {
        "name": "激将",
        "desc": "主公技，当你需要使用或打出杀时，你可以令其他蜀势力角色选择是否打出一张杀。"
      }
    ],
    "quotes": [
      "以德服人！",
      "唯有仁德，方能得人心。"
    ]
  },
  {
    "id": "guanyu",
    "sgsId": "sgs_09",
    "name": "关羽",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "美髯公 · 标准版",
    "icon": "🐉",
    "image": "assets/generals/guanyu_128.png",
    "cost": 210,
    "hp": 580,
    "atk": 70,
    "speed": "迅捷 (1.3)",
    "range": "近战 (55)",
    "feature": "【武圣】你可以将一张红色牌当杀使用或打出。",
    "counter": "蜀势力 · 标准版 · 4血",
    "story": "关羽在白马之战中策马刺杀颜良于万众之中，后世尊其为忠义之士“武圣”。",
    "skills": [
      {
        "name": "武圣",
        "desc": "你可以将一张红色牌当杀使用或打出。"
      }
    ],
    "quotes": [
      "观尔乃插标卖首！",
      "看尔乃土鸡瓦犬。"
    ]
  },
  {
    "id": "zhangfei",
    "sgsId": "sgs_10",
    "name": "张飞",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "万夫不当 · 标准版",
    "icon": "🐯",
    "image": "assets/generals/zhangfei_128.png",
    "cost": 195,
    "hp": 540,
    "atk": 65,
    "speed": "迅捷 (1.4)",
    "range": "近战 (50)",
    "feature": "【咆哮】锁定技，你使用杀无次数限制。",
    "counter": "蜀势力 · 标准版 · 4血",
    "story": "长坂坡一战，张飞率二十骑据水断桥，横矛怒吼吓退曹军数千追兵。",
    "skills": [
      {
        "name": "咆哮",
        "desc": "锁定技，你使用杀无次数限制。"
      }
    ],
    "quotes": [
      "啊！",
      "燕人张飞在此！"
    ]
  },
  {
    "id": "zhugeliang",
    "sgsId": "sgs_11",
    "name": "诸葛亮",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "迟暮的丞相 · 标准版",
    "icon": "🪶",
    "image": "assets/generals/zhugeliang_128.png",
    "cost": 220,
    "hp": 420,
    "atk": 75,
    "speed": "稳健 (1)",
    "range": "远程 (280)",
    "feature": "【观星】准备阶段，你可以观看牌堆顶的至多五张牌，将其中任意张置于牌堆顶，其余置于牌堆底。 【空城】锁定技，若你没有手牌，你不能成为杀或决斗的目标。",
    "counter": "蜀势力 · 标准版 · 3血",
    "story": "诸葛亮在《隆中对》中未出茅庐便预见天下三分大势，一生鞠躬尽瘁辅助蜀汉。",
    "skills": [
      {
        "name": "观星",
        "desc": "准备阶段，你可以观看牌堆顶的至多五张牌，将其中任意张置于牌堆顶，其余置于牌堆底。"
      },
      {
        "name": "空城",
        "desc": "锁定技，若你没有手牌，你不能成为杀或决斗的目标。"
      }
    ],
    "quotes": [
      "观今夜天象，知天下大事。",
      "知天易，逆天难。"
    ]
  },
  {
    "id": "zhaoyun",
    "sgsId": "sgs_12",
    "name": "赵云",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "少年将军 · 标准版",
    "icon": "⚡",
    "image": "assets/generals/zhaoyun_128.png",
    "cost": 200,
    "hp": 500,
    "atk": 60,
    "speed": "迅捷 (1.5)",
    "range": "近战 (50)",
    "feature": "【龙胆】你可以将杀当闪、将闪当杀使用或打出。",
    "counter": "蜀势力 · 标准版 · 4血",
    "story": "赵云在长坂坡乱军中单骑护回幼主刘禅及甘夫人，刘备赞其“一身都是胆”。",
    "skills": [
      {
        "name": "龙胆",
        "desc": "你可以将杀当闪、将闪当杀使用或打出。"
      }
    ],
    "quotes": [
      "能进能退，乃真正法器！",
      "吾乃常山赵子龙也！"
    ]
  },
  {
    "id": "machao",
    "sgsId": "sgs_13",
    "name": "马超",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "一骑当千 · 标准版",
    "icon": "🐎",
    "image": "assets/generals/machao_128.webp",
    "cost": 215,
    "hp": 520,
    "atk": 68,
    "speed": "疾速 (2.4)",
    "range": "近战 (50)",
    "feature": "【马术】锁定技，你计算与其他角色的距离-1。 【铁骑】当你使用杀指定目标后，你可以进行判定：若结果为红色，该角色不能使用闪响应此杀。",
    "counter": "蜀势力 · 标准版 · 4血",
    "story": "马超统率西凉铁骑勇猛无敌，潼关之战中曾杀得曹操割须弃袍仓皇撤退。",
    "skills": [
      {
        "name": "马术",
        "desc": "锁定技，你计算与其他角色的距离-1。"
      },
      {
        "name": "铁骑",
        "desc": "当你使用杀指定目标后，你可以进行判定：若结果为红色，该角色不能使用闪响应此杀。"
      }
    ],
    "quotes": [
      "全军突击！",
      "杀！"
    ]
  },
  {
    "id": "huangyueying",
    "sgsId": "sgs_14",
    "name": "黄月英",
    "camp": "shu",
    "faction": "蜀",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "归隐的杰女 · 标准版",
    "icon": "⚙️",
    "image": "assets/generals/huangyueying_128.webp",
    "cost": 195,
    "hp": 390,
    "atk": 66,
    "speed": "稳健 (1)",
    "range": "远程 (265)",
    "feature": "【集智】当你使用一张非延时锦囊牌时，你可以摸一张牌。 【奇才】锁定技，你使用锦囊牌无距离限制。",
    "counter": "蜀势力 · 标准版 · 3血",
    "story": "黄月英是诸葛亮之妻，传说她精通天文地理与机关巧术，是难得的才女。",
    "skills": [
      {
        "name": "集智",
        "desc": "当你使用一张非延时锦囊牌时，你可以摸一张牌。"
      },
      {
        "name": "奇才",
        "desc": "锁定技，你使用锦囊牌无距离限制。"
      }
    ],
    "quotes": [
      "哼！",
      "哼哼！"
    ]
  },
  {
    "id": "sunquan",
    "sgsId": "sgs_15",
    "name": "孙权",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "年轻的贤君 · 标准版",
    "icon": "👑",
    "image": "assets/generals/sunquan_128.webp",
    "cost": 200,
    "hp": 520,
    "atk": 50,
    "speed": "稳健 (1.1)",
    "range": "近战 (45)",
    "feature": "【制衡】出牌阶段限一次，你可以弃置任意张牌，然后摸等量的牌。 【救援】主公技，锁定技，其他吴势力角色对你使用桃时，你额外回复1点体力。",
    "counter": "吴势力 · 标准版 · 4血",
    "story": "孙权十九岁接掌江东，善于任用周瑜、鲁肃、陆逊等良将，连曹操也叹“生子当如孙仲谋”。",
    "skills": [
      {
        "name": "制衡",
        "desc": "出牌阶段限一次，你可以弃置任意张牌，然后摸等量的牌。"
      },
      {
        "name": "救援",
        "desc": "主公技，锁定技，其他吴势力角色对你使用桃时，你额外回复1点体力。"
      }
    ],
    "quotes": [
      "容我三思。",
      "且慢！"
    ]
  },
  {
    "id": "ganning",
    "sgsId": "sgs_16",
    "name": "甘宁",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "锦帆游侠 · 标准版",
    "icon": "🏹",
    "image": "assets/generals/ganning_128.webp",
    "cost": 205,
    "hp": 510,
    "atk": 68,
    "speed": "疾速 (2.1)",
    "range": "近战 (45)",
    "feature": "【奇袭】你可以将一张黑色牌当过河拆桥使用。",
    "counter": "吴势力 · 标准版 · 4血",
    "story": "甘宁曾率百名精骑夜袭曹营大获全胜，孙权赞他“孟德有张辽，孤有兴霸”。",
    "skills": [
      {
        "name": "奇袭",
        "desc": "你可以将一张黑色牌当过河拆桥使用。"
      }
    ],
    "quotes": [
      "接招吧！",
      "你的牌太多啦！"
    ]
  },
  {
    "id": "lvmeng",
    "sgsId": "sgs_17",
    "name": "吕蒙",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "白衣渡江 · 标准版",
    "icon": "⚔️",
    "image": "assets/generals/lvmeng_128.webp",
    "cost": 195,
    "hp": 500,
    "atk": 60,
    "speed": "稳健 (1.2)",
    "range": "近战 (48)",
    "feature": "【克己】若你未于出牌阶段内使用或打出过杀，你可以跳过弃牌阶段。",
    "counter": "吴势力 · 标准版 · 4血",
    "story": "吕蒙听从孙权劝学发奋读书，令鲁肃惊叹“士别三日，即更刮目相待”。",
    "skills": [
      {
        "name": "克己",
        "desc": "若你未于出牌阶段内使用或打出过杀，你可以跳过弃牌阶段。"
      }
    ],
    "quotes": [
      "留得青山在，不怕没柴烧。",
      "不是不报，时候未到。"
    ]
  },
  {
    "id": "huanggai",
    "sgsId": "sgs_18",
    "name": "黄盖",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "轻身为国 · 标准版",
    "icon": "⚓",
    "image": "assets/generals/huanggai_128.webp",
    "cost": 170,
    "hp": 520,
    "atk": 50,
    "speed": "稳健 (1.2)",
    "range": "近战 (45)",
    "feature": "【苦肉】出牌阶段，你可以失去1点体力，然后摸两张牌。",
    "counter": "吴势力 · 标准版 · 4血",
    "story": "赤壁之战前，黄盖向周瑜献火攻之计，率领装满柴草的蒙冲斗舰诈降火烧曹船。",
    "skills": [
      {
        "name": "苦肉",
        "desc": "出牌阶段，你可以失去1点体力，然后摸两张牌。"
      }
    ],
    "quotes": [
      "请鞭挞我吧，公瑾！",
      "赴汤蹈火，在所不辞！"
    ]
  },
  {
    "id": "zhouyu",
    "sgsId": "sgs_19",
    "name": "周瑜",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "大都督 · 标准版",
    "icon": "🔥",
    "image": "assets/generals/zhouyu_128.webp",
    "cost": 230,
    "hp": 440,
    "atk": 78,
    "speed": "稳健 (1)",
    "range": "远程 (270)",
    "feature": "【英姿】摸牌阶段，你可以额外摸一张牌。 【反间】出牌阶段限一次，你可以令一名其他角色选择一种花色并获得你的一张手牌，若猜错则受1点伤害。",
    "counter": "吴势力 · 标准版 · 3血",
    "story": "周瑜风度翩翩、精通音律，年仅三十四岁便指挥赤壁之战大破曹操大军。",
    "skills": [
      {
        "name": "英姿",
        "desc": "摸牌阶段，你可以额外摸一张牌。"
      },
      {
        "name": "反间",
        "desc": "出牌阶段限一次，你可以令一名其他角色选择一种花色并获得你的一张手牌，若猜错则受1点伤害。"
      }
    ],
    "quotes": [
      "哈哈哈哈！",
      "挣扎吧，在血和暗的深渊里！"
    ]
  },
  {
    "id": "daqiao",
    "sgsId": "sgs_20",
    "name": "大乔",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "矜持之花 · 标准版",
    "icon": "🌸",
    "image": "assets/generals/daqiao_128.webp",
    "cost": 185,
    "hp": 390,
    "atk": 52,
    "speed": "稳健 (1.1)",
    "range": "远程 (250)",
    "feature": "【国色】你可以将一张方块牌当乐不思蜀使用。 【流离】当你成为杀的目标时，你可以弃置一张牌并将此杀转移给攻击范围内的一名其他角色。",
    "counter": "吴势力 · 标准版 · 3血",
    "story": "大乔是江东乔公长女，嫁给小霸王孙策，与妹妹小乔并称为“江东二乔”。",
    "skills": [
      {
        "name": "国色",
        "desc": "你可以将一张方块牌当乐不思蜀使用。"
      },
      {
        "name": "流离",
        "desc": "当你成为杀的目标时，你可以弃置一张牌并将此杀转移给攻击范围内的一名其他角色。"
      }
    ],
    "quotes": [
      "请休息吧。",
      "你累了。"
    ]
  },
  {
    "id": "luxun",
    "sgsId": "sgs_21",
    "name": "陆逊",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "儒生雄才 · 标准版",
    "icon": "🪶",
    "image": "assets/generals/luxun_128.webp",
    "cost": 210,
    "hp": 460,
    "atk": 66,
    "speed": "稳健 (1.1)",
    "range": "远程 (260)",
    "feature": "【谦逊】锁定技，你不能成为顺手牵羊和乐不思蜀的目标。 【连营】当你失去最后一张手牌时，你可以摸一张牌。",
    "counter": "吴势力 · 标准版 · 3血",
    "story": "陆逊在夷陵之战中以书生之姿执掌大军，火烧连营大破刘备主力。",
    "skills": [
      {
        "name": "谦逊",
        "desc": "锁定技，你不能成为顺手牵羊和乐不思蜀的目标。"
      },
      {
        "name": "连营",
        "desc": "当你失去最后一张手牌时，你可以摸一张牌。"
      }
    ],
    "quotes": [
      "牌不是万能的，但没牌是万万不能的。",
      "旧的不去，新的不来。"
    ]
  },
  {
    "id": "sunshangxiang",
    "sgsId": "sgs_22",
    "name": "孙尚香",
    "camp": "wu",
    "faction": "吴",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "弓腰姬 · 标准版",
    "icon": "🏹",
    "image": "assets/generals/sunshangxiang_128.webp",
    "cost": 200,
    "hp": 430,
    "atk": 62,
    "speed": "迅捷 (1.4)",
    "range": "远程 (290)",
    "feature": "【结姻】出牌阶段限一次，你可以弃置两张手牌，令你与一名已受伤男性角色各回复1点体力。 【枭姬】当你失去装备区里的一张牌时，你可以摸两张牌。",
    "counter": "吴势力 · 标准版 · 3血",
    "story": "孙尚香是孙权之妹，性情刚烈飒爽，身边侍女百余人皆执刀侍立。",
    "skills": [
      {
        "name": "结姻",
        "desc": "出牌阶段限一次，你可以弃置两张手牌，令你与一名已受伤男性角色各回复1点体力。"
      },
      {
        "name": "枭姬",
        "desc": "当你失去装备区里的一张牌时，你可以摸两张牌。"
      }
    ],
    "quotes": [
      "夫君，身体要紧。",
      "哼，你可别小瞧我！"
    ]
  },
  {
    "id": "huatuo",
    "sgsId": "sgs_23",
    "name": "华佗",
    "camp": "qun",
    "faction": "群",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "神医 · 标准版",
    "icon": "💊",
    "image": "assets/generals/huatuo_128.webp",
    "cost": 180,
    "hp": 420,
    "atk": 40,
    "speed": "稳健 (1)",
    "range": "远程 (240)",
    "feature": "【急救】你的回合外，你可以将一张红色牌当桃使用。 【青囊】出牌阶段限一次，你可以弃置一张手牌，令一名角色回复1点体力。",
    "counter": "群势力 · 标准版 · 3血",
    "story": "华佗是东汉末年著名医学家，创制“麻沸散”和健身操“五禽戏”。",
    "skills": [
      {
        "name": "急救",
        "desc": "你的回合外，你可以将一张红色牌当桃使用。"
      },
      {
        "name": "青囊",
        "desc": "出牌阶段限一次，你可以弃置一张手牌，令一名角色回复1点体力。"
      }
    ],
    "quotes": [
      "别紧张，头有点晕是正常的。",
      "早睡早起，方能养生。"
    ]
  },
  {
    "id": "lvbu",
    "sgsId": "sgs_24",
    "name": "吕布",
    "camp": "qun",
    "faction": "群",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "武的化身 · 标准版",
    "icon": "🐯",
    "image": "assets/generals/lvbu_128.png",
    "cost": 260,
    "hp": 750,
    "atk": 90,
    "speed": "迅捷 (1.6)",
    "range": "近战 (60)",
    "feature": "【无双】锁定技，你使用的杀须连续使用两张闪才能抵消；与你决斗的角色每次须连续打出两张杀。",
    "counter": "群势力 · 标准版 · 4血",
    "story": "吕布骑赤兔马、使方天画戟，辕门射戟一箭定胜负，被誉为“飞将”。",
    "skills": [
      {
        "name": "无双",
        "desc": "锁定技，你使用的杀须连续使用两张闪才能抵消；与你决斗的角色每次须连续打出两张杀。"
      }
    ],
    "quotes": [
      "谁能挡我！",
      "神挡杀神，佛挡杀佛！"
    ]
  },
  {
    "id": "diaochan",
    "sgsId": "sgs_25",
    "name": "貂蝉",
    "camp": "qun",
    "faction": "群",
    "pack": "标准版",
    "packShort": "标",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "绝世的舞姬 · 标准版",
    "icon": "💃",
    "image": "assets/generals/diaochan_128.webp",
    "cost": 165,
    "hp": 360,
    "atk": 35,
    "speed": "稳健 (1.2)",
    "range": "远程 (240)",
    "feature": "【离间】出牌阶段限一次，你可以弃置一张牌，令两名其他男性角色决斗。 【闭月】结束阶段，你可以摸一张牌。",
    "counter": "群势力 · 标准版 · 3血",
    "story": "《三国演义》中貂蝉以连环计巧施离间，成功瓦解了董卓和吕布。",
    "skills": [
      {
        "name": "离间",
        "desc": "出牌阶段限一次，你可以弃置一张牌，令两名其他男性角色决斗。"
      },
      {
        "name": "闭月",
        "desc": "结束阶段，你可以摸一张牌。"
      }
    ],
    "quotes": [
      "夫君，你要替妾身做主啊。",
      "失礼了。"
    ]
  },
  {
    "id": "xiahouyuan",
    "sgsId": "sgs_26",
    "name": "夏侯渊",
    "camp": "wei",
    "faction": "魏",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "疾行的猎豹 · 风",
    "icon": "🏹",
    "image": "assets/generals/xiahouyuan_128.webp",
    "cost": 195,
    "hp": 480,
    "atk": 60,
    "speed": "疾速 (1.8)",
    "range": "远程 (300)",
    "feature": "【神速】你可以跳过判定阶段和摸牌阶段，或跳过出牌阶段并弃置一张装备牌，视为使用一张无距离限制的杀。",
    "counter": "魏势力 · 风 · 4血",
    "story": "夏侯渊治军以快速奔袭著称，军中传言“典军校尉夏侯渊，三日五百，六日一千”。",
    "skills": [
      {
        "name": "神速",
        "desc": "你可以跳过判定阶段和摸牌阶段，或跳过出牌阶段并弃置一张装备牌，视为使用一张无距离限制的杀。"
      }
    ],
    "quotes": [
      "吾善于千里袭人！",
      "取汝首级，犹如探囊取物！"
    ]
  },
  {
    "id": "caoren",
    "sgsId": "sgs_27",
    "name": "曹仁",
    "camp": "wei",
    "faction": "魏",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "大将军 · 风",
    "icon": "🛡️",
    "image": "assets/generals/caoren_128.webp",
    "cost": 190,
    "hp": 620,
    "atk": 52,
    "speed": "稳健 (1)",
    "range": "近战 (40)",
    "feature": "【据守】结束阶段，你可以摸三张牌，然后将你的武将牌翻面。",
    "counter": "魏势力 · 风 · 4血",
    "story": "曹仁善守城池，南郡和樊城之战中顶住周瑜、关羽猛攻，堪称曹魏第一守将。",
    "skills": [
      {
        "name": "据守",
        "desc": "结束阶段，你可以摸三张牌，然后将你的武将牌翻面。"
      }
    ],
    "quotes": [
      "我先休息一会儿。",
      "尽管来吧！"
    ]
  },
  {
    "id": "huangzhong",
    "sgsId": "sgs_28",
    "name": "黄忠",
    "camp": "shu",
    "faction": "蜀",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "老当益壮 · 风",
    "icon": "🏹",
    "image": "assets/generals/huangzhong_128.webp",
    "cost": 185,
    "hp": 380,
    "atk": 55,
    "speed": "稳健 (1)",
    "range": "远程 (360)",
    "feature": "【烈弓】出牌阶段，当你使用杀指定目标后，若目标手牌数不小于你的体力值或不大于你的攻击范围，此杀不可闪避。",
    "counter": "蜀势力 · 风 · 4血",
    "story": "定军山之战中，年迈的黄忠居高临下冲阵，一举斩杀曹魏名将夏侯渊。",
    "skills": [
      {
        "name": "烈弓",
        "desc": "出牌阶段，当你使用杀指定目标后，若目标手牌数不小于你的体力值或不大于你的攻击范围，此杀不可闪避。"
      }
    ],
    "quotes": [
      "百步穿杨！",
      "中！"
    ]
  },
  {
    "id": "weiyan",
    "sgsId": "sgs_29",
    "name": "魏延",
    "camp": "shu",
    "faction": "蜀",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "嗜血的独狼 · 风",
    "icon": "⚖️",
    "image": "assets/generals/weiyan_128.webp",
    "cost": 190,
    "hp": 560,
    "atk": 62,
    "speed": "稳健 (1.2)",
    "range": "近战 (45)",
    "feature": "【狂骨】锁定技，当你对距离1以内的角色造成1点伤害后，你回复1点体力。",
    "counter": "蜀势力 · 风 · 4血",
    "story": "魏延镇守汉中十年稳如泰山，北伐时曾提出著名的“子午谷奇谋”。",
    "skills": [
      {
        "name": "狂骨",
        "desc": "锁定技，当你对距离1以内的角色造成1点伤害后，你回复1点体力。"
      }
    ],
    "quotes": [
      "我会怕你吗？",
      "真是美味啊！"
    ]
  },
  {
    "id": "xiaoqiao",
    "sgsId": "sgs_30",
    "name": "小乔",
    "camp": "wu",
    "faction": "吴",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "矫情之花 · 风",
    "icon": "🌺",
    "image": "assets/generals/xiaoqiao_128.webp",
    "cost": 185,
    "hp": 380,
    "atk": 56,
    "speed": "稳健 (1.2)",
    "range": "远程 (250)",
    "feature": "【天香】当你受到伤害时，你可以弃置一张红桃手牌并转移给一名其他角色，令其摸X张牌（X为其已损失体力值）。 【红颜】锁定技，你的黑桃牌视为红桃牌。",
    "counter": "吴势力 · 风 · 3血",
    "story": "小乔嫁给大都督周瑜，诗句“铜雀春深锁二乔”让她的名字流传千年。",
    "skills": [
      {
        "name": "天香",
        "desc": "当你受到伤害时，你可以弃置一张红桃手牌并转移给一名其他角色，令其摸X张牌（X为其已损失体力值）。"
      },
      {
        "name": "红颜",
        "desc": "锁定技，你的黑桃牌视为红桃牌。"
      }
    ],
    "quotes": [
      "替我挡着！",
      "接着哦！"
    ]
  },
  {
    "id": "zhoutai",
    "sgsId": "sgs_31",
    "name": "周泰",
    "camp": "wu",
    "faction": "吴",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "历战之躯 · 风",
    "icon": "🛡️",
    "image": "assets/generals/zhoutai_128.webp",
    "cost": 190,
    "hp": 600,
    "atk": 54,
    "speed": "稳健 (1.1)",
    "range": "近战 (45)",
    "feature": "【不屈】当你处于濒死状态时，你可以亮出牌堆顶的一张牌置于武将牌上，若点数均不同则不进入濒死。",
    "counter": "吴势力 · 风 · 4血",
    "story": "周泰在宣城之战为护孙权身受十二处重伤，孙权在酒宴上亲自指着他的伤疤致敬。",
    "skills": [
      {
        "name": "不屈",
        "desc": "当你处于濒死状态时，你可以亮出牌堆顶的一张牌置于武将牌上，若点数均不同则不进入濒死。"
      }
    ],
    "quotes": [
      "还不够！",
      "我绝不会倒下！"
    ]
  },
  {
    "id": "zhangjiao",
    "sgsId": "sgs_32",
    "name": "张角",
    "camp": "qun",
    "faction": "群",
    "pack": "风",
    "packShort": "风",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "天公将军 · 风",
    "icon": "⚡",
    "image": "assets/generals/zhangjiao_128.webp",
    "cost": 190,
    "hp": 400,
    "atk": 70,
    "speed": "稳健 (1)",
    "range": "远程 (270)",
    "feature": "【雷击】当你使用或打出闪时，你可以令一名角色进行判定：若结果为黑桃，你对其造成2点雷电伤害。 【鬼道】当一名角色的判定牌生效前，你可以打出一张黑色牌替换之。",
    "counter": "群势力 · 风 · 3血",
    "story": "张角是东汉末年黄巾起义领袖，以“太平道”在民间广布符水并聚集大批追随者。",
    "skills": [
      {
        "name": "雷击",
        "desc": "当你使用或打出闪时，你可以令一名角色进行判定：若结果为黑桃，你对其造成2点雷电伤害。"
      },
      {
        "name": "鬼道",
        "desc": "当一名角色的判定牌生效前，你可以打出一张黑色牌替换之。"
      }
    ],
    "quotes": [
      "以我之真气，合天地之造化！",
      "苍天已死，黄天当立！"
    ]
  },
  {
    "id": "dianwei",
    "sgsId": "sgs_33",
    "name": "典韦",
    "camp": "wei",
    "faction": "魏",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "古之恶来 · 火",
    "icon": "🪓",
    "image": "assets/generals/dianwei_128.webp",
    "cost": 210,
    "hp": 610,
    "atk": 72,
    "speed": "稳健 (1.2)",
    "range": "近战 (45)",
    "feature": "【强袭】出牌阶段限一次，你可以失去1点体力或弃置一张武器牌，对攻击范围内一名角色造成1点伤害。",
    "counter": "魏势力 · 火 · 4血",
    "story": "宛城之战中，典韦手持双铁戟死守营门，掩护曹操脱险直到力竭阵亡。",
    "skills": [
      {
        "name": "强袭",
        "desc": "出牌阶段限一次，你可以失去1点体力或弃置一张武器牌，对攻击范围内一名角色造成1点伤害。"
      }
    ],
    "quotes": [
      "吃我一戟！",
      "看我三步之内，取你小命！"
    ]
  },
  {
    "id": "xunyu",
    "sgsId": "sgs_34",
    "name": "荀彧",
    "camp": "wei",
    "faction": "魏",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "王佐之才 · 火",
    "icon": "📜",
    "image": "assets/generals/xunyu_128.webp",
    "cost": 205,
    "hp": 410,
    "atk": 68,
    "speed": "稳健 (1)",
    "range": "远程 (270)",
    "feature": "【驱虎】出牌阶段限一次，你可以与一名体力值大于你的角色拼点：若赢，其对攻击范围内另一名角色造成1点伤害。 【节命】当你每受到1点伤害后，你可以令一名角色将手牌补至体力上限（至多五张）。",
    "counter": "魏势力 · 火 · 3血",
    "story": "荀彧是曹操首席谋臣，力主“挟天子以令诸侯”，被誉为“吾之子房”。",
    "skills": [
      {
        "name": "驱虎",
        "desc": "出牌阶段限一次，你可以与一名体力值大于你的角色拼点：若赢，其对攻击范围内另一名角色造成1点伤害。"
      },
      {
        "name": "节命",
        "desc": "当你每受到1点伤害后，你可以令一名角色将手牌补至体力上限（至多五张）。"
      }
    ],
    "quotes": [
      "秉忠贞之志，守谦退之节。",
      "此乃驱虎吞狼之计。"
    ]
  },
  {
    "id": "pangtong",
    "sgsId": "sgs_35",
    "name": "庞统",
    "camp": "shu",
    "faction": "蜀",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "凤雏 · 火",
    "icon": "🕊️",
    "image": "assets/generals/pangtong_128.webp",
    "cost": 190,
    "hp": 390,
    "atk": 50,
    "speed": "稳健 (0.9)",
    "range": "远程 (260)",
    "feature": "【连环】你可以将一张梅花手牌当铁索连环使用或重铸。 【涅槃】限定技，当你处于濒死状态时，你可以弃置所有牌并复原武将牌，摸三张牌并将体力回复至3点。",
    "counter": "蜀势力 · 火 · 3血",
    "story": "庞统号称“凤雏”，与“卧龙”诸葛亮齐名，在赤壁之战前为东吴献上连环计。",
    "skills": [
      {
        "name": "连环",
        "desc": "你可以将一张梅花手牌当铁索连环使用或重铸。"
      },
      {
        "name": "涅槃",
        "desc": "限定技，当你处于濒死状态时，你可以弃置所有牌并复原武将牌，摸三张牌并将体力回复至3点。"
      }
    ],
    "quotes": [
      "伤一指，不如断一臂！",
      "凤雏岂是浪得虚名！"
    ]
  },
  {
    "id": "wolong_zhugeliang",
    "sgsId": "sgs_36",
    "name": "卧龙诸葛亮",
    "camp": "shu",
    "faction": "蜀",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "卧龙 · 火",
    "icon": "🔥",
    "image": "assets/generals/zhugeliang_128.png",
    "cost": 225,
    "hp": 430,
    "atk": 76,
    "speed": "稳健 (1.1)",
    "range": "远程 (280)",
    "feature": "【八阵】锁定技，若你的装备区里没有防具牌，你视为装备着八卦阵。 【火计】你可以将一张红色手牌当火攻使用。 【看破】你可以将一张黑色手牌当无懈可击使用。",
    "counter": "蜀势力 · 火 · 3血",
    "story": "青年诸葛亮隐居隆中躬耕读史，常自比管仲、乐毅，等待明主而出山。",
    "skills": [
      {
        "name": "八阵",
        "desc": "锁定技，若你的装备区里没有防具牌，你视为装备着八卦阵。"
      },
      {
        "name": "火计",
        "desc": "你可以将一张红色手牌当火攻使用。"
      },
      {
        "name": "看破",
        "desc": "你可以将一张黑色手牌当无懈可击使用。"
      }
    ],
    "quotes": [
      "雕虫小技！",
      "你的计谋被我看破了。"
    ]
  },
  {
    "id": "taishici",
    "sgsId": "sgs_37",
    "name": "太史慈",
    "camp": "wu",
    "faction": "吴",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "笃烈之士 · 火",
    "icon": "🏹",
    "image": "assets/generals/taishici_128.webp",
    "cost": 175,
    "hp": 440,
    "atk": 52,
    "speed": "稳健 (1.1)",
    "range": "远程 (250)",
    "feature": "【天义】出牌阶段限一次，你可以与一名角色拼点：若赢，本回合你使用杀无距离限制、可多选1目标且多使用1张。",
    "counter": "吴势力 · 火 · 4血",
    "story": "太史慈在神亭岭与孙策酣战难分高下，后归顺孙策，临终叹“丈夫生世，当带三尺之剑”。",
    "skills": [
      {
        "name": "天义",
        "desc": "出牌阶段限一次，你可以与一名角色拼点：若赢，本回合你使用杀无距离限制、可多选1目标且多使用1张。"
      }
    ],
    "quotes": [
      "我当以信义为先！",
      "请助我一臂之力！"
    ]
  },
  {
    "id": "yuanshao",
    "sgsId": "sgs_38",
    "name": "袁绍",
    "camp": "qun",
    "faction": "群",
    "pack": "火",
    "packShort": "火",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "高贵的名门 · 火",
    "icon": "👑",
    "image": "assets/generals/yuanshao_128.webp",
    "cost": 190,
    "hp": 530,
    "atk": 50,
    "speed": "稳健 (1)",
    "range": "近战 (48)",
    "feature": "【乱击】出牌阶段，你可以将两张花色相同的手牌当万箭齐发使用。",
    "counter": "群势力 · 火 · 4血",
    "story": "袁绍出身“四世三公”豪门，曾任关东讨董盟主，一度雄踞河北四州。",
    "skills": [
      {
        "name": "乱击",
        "desc": "出牌阶段，你可以将两张花色相同的手牌当万箭齐发使用。"
      }
    ],
    "quotes": [
      "弓箭手，准备放箭！",
      "全都去死吧！"
    ]
  },
  {
    "id": "xuhuang",
    "sgsId": "sgs_39",
    "name": "徐晃",
    "camp": "wei",
    "faction": "魏",
    "pack": "林",
    "packShort": "林",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "周亚夫之风 · 林",
    "icon": "🪓",
    "image": "assets/generals/xuhuang_128.webp",
    "cost": 200,
    "hp": 570,
    "atk": 64,
    "speed": "稳健 (1.2)",
    "range": "近战 (50)",
    "feature": "【断粮】你可以将一张黑色基本牌或黑色装备牌当兵粮寸断使用；你对距离2以内的角色使用兵粮寸断无距离限制。",
    "counter": "魏势力 · 林 · 4血",
    "story": "徐晃治军严明，在官渡和樊城之战屡立战功，曹操夸他有汉代名将“周亚夫之风”。",
    "skills": [
      {
        "name": "断粮",
        "desc": "你可以将一张黑色基本牌或黑色装备牌当兵粮寸断使用；你对距离2以内的角色使用兵粮寸断无距离限制。"
      }
    ],
    "quotes": [
      "人是铁，饭是钢！",
      "截其粮道，敌必自乱！"
    ]
  },
  {
    "id": "menghuo",
    "sgsId": "sgs_40",
    "name": "孟获",
    "camp": "shu",
    "faction": "蜀",
    "pack": "林",
    "packShort": "林",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "南蛮王 · 林",
    "icon": "🐘",
    "image": "assets/generals/menghuo_128.webp",
    "cost": 210,
    "hp": 760,
    "atk": 54,
    "speed": "稳健 (0.9)",
    "range": "近战 (48)",
    "feature": "【祸首】锁定技，南蛮入侵对你无效；你是南蛮入侵造成伤害的来源。 【再起】摸牌阶段，若你已受伤，你可以改为亮出牌堆顶的X张牌（X为你已损失体力值），每有一张红桃你回复1点体力，获得其余牌。",
    "counter": "蜀势力 · 林 · 4血",
    "story": "诸葛亮南征时对孟获“七擒七纵”，最终让他心悦诚服发誓不再反叛。",
    "skills": [
      {
        "name": "祸首",
        "desc": "锁定技，南蛮入侵对你无效；你是南蛮入侵造成伤害的来源。"
      },
      {
        "name": "再起",
        "desc": "摸牌阶段，若你已受伤，你可以改为亮出牌堆顶的X张牌（X为你已损失体力值），每有一张红桃你回复1点体力，获得其余牌。"
      }
    ],
    "quotes": [
      "七纵七擒，岂能不服！",
      "起来，再战！"
    ]
  },
  {
    "id": "zhurong",
    "sgsId": "sgs_41",
    "name": "祝融",
    "camp": "shu",
    "faction": "蜀",
    "pack": "林",
    "packShort": "林",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "野性的女王 · 林",
    "icon": "🔥",
    "image": "assets/generals/zhurong_128.webp",
    "cost": 195,
    "hp": 480,
    "atk": 64,
    "speed": "迅捷 (1.4)",
    "range": "远程 (230)",
    "feature": "【巨象】锁定技，南蛮入侵对你无效；其他角色使用的南蛮入侵结算完毕后，你可以获得之。 【烈刃】当你使用杀对目标造成伤害后，你可以与其拼点：若赢，你获得其一张牌。",
    "counter": "蜀势力 · 林 · 4血",
    "story": "《三国演义》中祝融是南蛮王孟获之妻，善使飞刀，是书中唯一上阵活捉蜀将的女将。",
    "skills": [
      {
        "name": "巨象",
        "desc": "锁定技，南蛮入侵对你无效；其他角色使用的南蛮入侵结算完毕后，你可以获得之。"
      },
      {
        "name": "烈刃",
        "desc": "当你使用杀对目标造成伤害后，你可以与其拼点：若赢，你获得其一张牌。"
      }
    ],
    "quotes": [
      "尝尝我飞刀的厉害！",
      "大象，听我号令！"
    ]
  },
  {
    "id": "sunjian",
    "sgsId": "sgs_42",
    "name": "孙坚",
    "camp": "wu",
    "faction": "吴",
    "pack": "林",
    "packShort": "林",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "江东猛虎 · 林",
    "icon": "🐯",
    "image": "assets/generals/sunjian_128.webp",
    "cost": 215,
    "hp": 600,
    "atk": 68,
    "speed": "迅捷 (1.3)",
    "range": "近战 (50)",
    "feature": "【英魂】准备阶段，若你已受伤，你可以令一名其他角色摸1张牌弃X张牌，或摸X张牌弃1张牌（X为你已损失体力值）。",
    "counter": "吴势力 · 林 · 4血",
    "story": "孙坚是孙策、孙权之父，讨伐董卓时英勇先锋率先攻入洛阳，威震天下。",
    "skills": [
      {
        "name": "英魂",
        "desc": "准备阶段，若你已受伤，你可以令一名其他角色摸1张牌弃X张牌，或摸X张牌弃1张牌（X为你已损失体力值）。"
      }
    ],
    "quotes": [
      "以吾魂魄，保佑吾儿之基业。",
      "不杀此獠，誓不为人！"
    ]
  },
  {
    "id": "jiaxu",
    "sgsId": "sgs_43",
    "name": "贾诩",
    "camp": "qun",
    "faction": "群",
    "pack": "林",
    "packShort": "林",
    "isGod": false,
    "maxHpMagatama": 3,
    "title": "冷酷的毒士 · 林",
    "icon": "🕷️",
    "image": "assets/generals/jiaxu_128.webp",
    "cost": 210,
    "hp": 400,
    "atk": 74,
    "speed": "稳健 (1)",
    "range": "远程 (270)",
    "feature": "【完杀】锁定技，你的回合内，只有你和处于濒死状态的角色才能使用桃。 【乱武】限定技，出牌阶段，你可以令所有其他角色依次对距离最近的另一名角色使用一张杀，否则失去1点体力。 【帷幕】锁定技，你不能成为黑色锦囊牌的目标。",
    "counter": "群势力 · 林 · 3血",
    "story": "贾诩足智多谋又极为低调自保，一生历经董卓、张绣、曹操三主而得以善终。",
    "skills": [
      {
        "name": "完杀",
        "desc": "锁定技，你的回合内，只有你和处于濒死状态的角色才能使用桃。"
      },
      {
        "name": "乱武",
        "desc": "限定技，出牌阶段，你可以令所有其他角色依次对距离最近的另一名角色使用一张杀，否则失去1点体力。"
      },
      {
        "name": "帷幕",
        "desc": "锁定技，你不能成为黑色锦囊牌的目标。"
      }
    ],
    "quotes": [
      "哭喊吧，哀求吧，挣扎吧，然后死吧！",
      "此计伤天和，但有用！"
    ]
  },
  {
    "id": "jiangwei",
    "sgsId": "sgs_44",
    "name": "姜维",
    "camp": "shu",
    "faction": "蜀",
    "pack": "山",
    "packShort": "山",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "龙的衣钵 · 山",
    "icon": "⚔️",
    "image": "assets/generals/jiangwei_128.webp",
    "cost": 205,
    "hp": 510,
    "atk": 58,
    "speed": "迅捷 (1.3)",
    "range": "近战 (50)",
    "feature": "【挑衅】出牌阶段限一次，你可以令一名攻击范围内包含你的角色选择对你使用一张杀，否则你弃置其一张牌。 【志继】觉醒技，准备阶段，若你没有手牌，你回复1点体力或摸两张牌，减1点体力上限并获得观星。",
    "counter": "蜀势力 · 山 · 4血",
    "story": "姜维原本是曹魏将领，受到诸葛亮器重归蜀后继承遗志，先后九次北伐中原。",
    "skills": [
      {
        "name": "挑衅",
        "desc": "出牌阶段限一次，你可以令一名攻击范围内包含你的角色选择对你使用一张杀，否则你弃置其一张牌。"
      },
      {
        "name": "志继",
        "desc": "觉醒技，准备阶段，若你没有手牌，你回复1点体力或摸两张牌，减1点体力上限并获得观星。"
      }
    ],
    "quotes": [
      "汝等小儿，可敢杀我！",
      "先帝之志，臣必竭力继之！"
    ]
  },
  {
    "id": "sunce",
    "sgsId": "sgs_45",
    "name": "孙策",
    "camp": "wu",
    "faction": "吴",
    "pack": "山",
    "packShort": "山",
    "isGod": false,
    "maxHpMagatama": 4,
    "title": "江东的小霸王 · 山",
    "icon": "🐯",
    "image": "assets/generals/sunce_128.webp",
    "cost": 220,
    "hp": 560,
    "atk": 72,
    "speed": "疾速 (2)",
    "range": "近战 (50)",
    "feature": "【激昂】每当你使用或成为决斗或红色杀的目标后，你可以摸一张牌。 【魂姿】觉醒技，准备阶段，若你的体力值为1，你减1点体力上限并获得英姿和英魂。",
    "counter": "吴势力 · 山 · 4血",
    "story": "孙策年轻气盛、用兵如神，仅用数年时间便以三千兵马平定江东六郡。",
    "skills": [
      {
        "name": "激昂",
        "desc": "每当你使用或成为决斗或红色杀的目标后，你可以摸一张牌。"
      },
      {
        "name": "魂姿",
        "desc": "觉醒技，准备阶段，若你的体力值为1，你减1点体力上限并获得英姿和英魂。"
      }
    ],
    "quotes": [
      "吾乃江东小霸王孙伯符！",
      "父亲在上，魂佑江东！"
    ]
  },
  {
    "id": "shen_guanyu",
    "sgsId": "sgs_god_10",
    "name": "神关羽",
    "camp": "god",
    "faction": "神",
    "pack": "神",
    "packShort": "神",
    "isGod": true,
    "maxHpMagatama": 5,
    "title": "鬼神再临 · 神",
    "icon": "✨",
    "image": "assets/generals/guanyu_128.png",
    "cost": 270,
    "hp": 780,
    "atk": 92,
    "speed": "迅捷 (1.5)",
    "range": "近战 (58)",
    "feature": "【武神】锁定技，你的红桃手牌均视为杀；你使用红桃杀无距离限制。 【武魂】锁定技，当你每受到1点伤害后，伤害来源获得一枚“梦魇”标记；你死亡时，标记最多的角色须判定，非桃或桃园结义则立即死亡。",
    "counter": "神势力 · 神 · 5血",
    "story": "里程碑第 10 位神将：民间感念关羽忠义千秋，将其尊奉为护佑一方的武圣神明。",
    "skills": [
      {
        "name": "武神",
        "desc": "锁定技，你的红桃手牌均视为杀；你使用红桃杀无距离限制。"
      },
      {
        "name": "武魂",
        "desc": "锁定技，当你每受到1点伤害后，伤害来源获得一枚“梦魇”标记；你死亡时，标记最多的角色须判定，非桃或桃园结义则立即死亡。"
      }
    ],
    "quotes": [
      "还不速速领死！",
      "拿命来！"
    ]
  },
  {
    "id": "shen_lvmeng",
    "sgsId": "sgs_god_20",
    "name": "神吕蒙",
    "camp": "god",
    "faction": "神",
    "pack": "神",
    "packShort": "神",
    "isGod": true,
    "maxHpMagatama": 3,
    "title": "圣光之国士 · 神",
    "icon": "✨",
    "image": "assets/generals/lvmeng_128.webp",
    "cost": 260,
    "hp": 620,
    "atk": 80,
    "speed": "迅捷 (1.3)",
    "range": "远程 (260)",
    "feature": "【涉猎】摸牌阶段，你可以改为亮出牌堆顶五张牌，获得其中每种花色的牌各一张。 【攻心】出牌阶段限一次，你可以观看一名其他角色的手牌，然后可展示并弃置其中一张红桃牌或置于牌堆顶。",
    "counter": "神势力 · 神 · 3血",
    "story": "里程碑第 20 位神将：典出《三国志》吕蒙发奋博览群书，以智取胜白衣渡江夺取荆州。",
    "skills": [
      {
        "name": "涉猎",
        "desc": "摸牌阶段，你可以改为亮出牌堆顶五张牌，获得其中每种花色的牌各一张。"
      },
      {
        "name": "攻心",
        "desc": "出牌阶段限一次，你可以观看一名其他角色的手牌，然后可展示并弃置其中一张红桃牌或置于牌堆顶。"
      }
    ],
    "quotes": [
      "攻城为下，攻心为上。",
      "什么都瞒不过我的眼睛。"
    ]
  },
  {
    "id": "shen_zhouyu",
    "sgsId": "sgs_god_30",
    "name": "神周瑜",
    "camp": "god",
    "faction": "神",
    "pack": "神",
    "packShort": "神",
    "isGod": true,
    "maxHpMagatama": 4,
    "title": "赤壁的火神 · 神",
    "icon": "🔥",
    "image": "assets/generals/zhouyu_128.webp",
    "cost": 275,
    "hp": 660,
    "atk": 94,
    "speed": "稳健 (1.2)",
    "range": "远程 (285)",
    "feature": "【琴音】弃牌阶段结束时，若你于此阶段内弃置过至少两张手牌，你可以令所有角色各回复或失去1点体力。 【业炎】限定技，出牌阶段，你可以对至多三名角色分配至多3点火焰伤害（对单人分配超过1点须弃置四张不同花色手牌并失去3点体力）。",
    "counter": "神势力 · 神 · 4血",
    "story": "里程碑第 30 位神将：周瑜“曲有误，周郎顾”精通音律，赤壁一把大火成为千古传奇。",
    "skills": [
      {
        "name": "琴音",
        "desc": "弃牌阶段结束时，若你于此阶段内弃置过至少两张手牌，你可以令所有角色各回复或失去1点体力。"
      },
      {
        "name": "业炎",
        "desc": "限定技，出牌阶段，你可以对至多三名角色分配至多3点火焰伤害（对单人分配超过1点须弃置四张不同花色手牌并失去3点体力）。"
      }
    ],
    "quotes": [
      "聆听吧，这献给你的镇魂曲！",
      "让这熊熊业火，焚尽一切吧！"
    ]
  },
  {
    "id": "shen_zhugeliang",
    "sgsId": "sgs_god_40",
    "name": "神诸葛亮",
    "camp": "god",
    "faction": "神",
    "pack": "神",
    "packShort": "神",
    "isGod": true,
    "maxHpMagatama": 3,
    "title": "赤壁的妖术师 · 神",
    "icon": "🌟",
    "image": "assets/generals/zhugeliang_128.png",
    "cost": 275,
    "hp": 600,
    "atk": 90,
    "speed": "稳健 (1.2)",
    "range": "远程 (295)",
    "feature": "【七星】游戏开始时，你额外发七张牌扣置在武将牌上作“星”；摸牌阶段结束时，你可以用任意张手牌交换等量的“星”。 【狂风】结束阶段，你可以移去一枚“星”并选择一名角色：直到你下回合开始，其受到火焰伤害时伤害+1。 【大雾】结束阶段，你可以移去任意枚“星”并选择等量角色：直到你下回合开始，其受到非雷电伤害时防止之。",
    "counter": "神势力 · 神 · 3血",
    "story": "里程碑第 40 位神将：呼应《三国演义》中诸葛亮借东风、草船借箭呼风唤雾的神机妙算。",
    "skills": [
      {
        "name": "七星",
        "desc": "游戏开始时，你额外发七张牌扣置在武将牌上作“星”；摸牌阶段结束时，你可以用任意张手牌交换等量的“星”。"
      },
      {
        "name": "狂风",
        "desc": "结束阶段，你可以移去一枚“星”并选择一名角色：直到你下回合开始，其受到火焰伤害时伤害+1。"
      },
      {
        "name": "大雾",
        "desc": "结束阶段，你可以移去任意枚“星”并选择等量角色：直到你下回合开始，其受到非雷电伤害时防止之。"
      }
    ],
    "quotes": [
      "今夜星光灿烂，必是天意！",
      "起风了！"
    ]
  },
  {
    "id": "shen_lvbu",
    "sgsId": "sgs_god_50",
    "name": "神吕布",
    "camp": "god",
    "faction": "神",
    "pack": "神",
    "packShort": "神",
    "isGod": true,
    "maxHpMagatama": 5,
    "title": "修罗之道 · 神",
    "icon": "👹",
    "image": "assets/generals/lvbu_128.png",
    "cost": 290,
    "hp": 880,
    "atk": 108,
    "speed": "疾速 (1.8)",
    "range": "近战 (64)",
    "feature": "【狂暴】锁定技，游戏开始时你获得2枚“暴怒”标记；当你每造成或受到1点伤害后，你获得1枚“暴怒”标记。 【无谋】锁定技，当你使用一张非延时锦囊牌时，你须弃置1枚“暴怒”标记或失去1点体力。 【无前】出牌阶段，你可以弃置2枚“暴怒”标记，令你获得无双且一名角色防具无效直到回合结束。 【神愤】出牌阶段限一次，你可以弃置6枚“暴怒”标记，令所有其他角色各受1点伤害、弃置所有装备并弃置四张手牌，然后你翻面。",
    "counter": "神势力 · 神 · 5血",
    "story": "里程碑第 50 位终极神将：恭喜集齐全部 50 位三国名将，见证一段完整的坚持之旅。",
    "skills": [
      {
        "name": "狂暴",
        "desc": "锁定技，游戏开始时你获得2枚“暴怒”标记；当你每造成或受到1点伤害后，你获得1枚“暴怒”标记。"
      },
      {
        "name": "无谋",
        "desc": "锁定技，当你使用一张非延时锦囊牌时，你须弃置1枚“暴怒”标记或失去1点体力。"
      },
      {
        "name": "无前",
        "desc": "出牌阶段，你可以弃置2枚“暴怒”标记，令你获得无双且一名角色防具无效直到回合结束。"
      },
      {
        "name": "神愤",
        "desc": "出牌阶段限一次，你可以弃置6枚“暴怒”标记，令所有其他角色各受1点伤害、弃置所有装备并弃置四张手牌，然后你翻面。"
      }
    ],
    "quotes": [
      "这才是真正的无双！",
      "凡人们，颤抖吧！"
    ]
  },
  {
    id: "infantry",
    name: "坚盾步兵",
    title: "铜墙铁壁 · 前排肉盾",
    icon: "🛡️",
    cost: 50,
    hp: 130,
    atk: 18,
    speed: "中等 (1.1)",
    range: "近战 (35)",
    feature: "举盾防御：受到远程飞箭伤害减免 50%",
    counter: "克制弓手，被骑兵冲锋击飞",
    story: "手持精铁圆盾与短剑的小战士，纪律严明，是保护后排的核心基石！"
  },
  {
    id: "archer",
    name: "连弩弓手",
    title: "百步穿杨 · 高抛输出",
    icon: "🏹",
    cost: 75,
    hp: 75,
    atk: 15,
    speed: "平稳 (0.9)",
    range: "超远 (240)",
    feature: "穿甲箭矢：对重甲骑兵额外造成 25% 穿甲伤害",
    counter: "克制重骑兵，被近战步兵突脸",
    story: "汉军神射手，擅长高抛弧线射击，箭如雨下，提供强大火力！"
  },
  {
    id: "cavalry",
    name: "重甲铁骑",
    title: "千军破阵 · 疾速冲撞",
    icon: "🐎",
    cost: 120,
    hp: 190,
    atk: 35,
    speed: "疾速 (2.2)",
    range: "冲锋 (45)",
    feature: "破阵冲撞：冲锋击中步兵时附带击退与浮空效果",
    counter: "克制步兵阵线，被集火弓箭穿甲克制",
    story: "身披重铠的骑兵，战马飞驰如电，撕裂敌军防线的王牌利刃！"
  },
  {
    id: "catapult",
    name: "投石巨车",
    title: "攻城天降 · 巨石破寨",
    icon: "🚜",
    cost: 160,
    hp: 240,
    atk: 60,
    speed: "缓慢 (0.7)",
    range: "极远 (340)",
    feature: "攻城重创：投掷巨石对敌方城池要塞造成 150% 伤害，地面溅射伤害",
    counter: "攻城摧寨神器，近战防御脆弱需步兵保护",
    story: "三国重型攻城器械，木质齿轮杠杆高抛巨大滚石，落地山崩地裂！"
  },
  {
    id: "meirenji",
    name: "美人计",
    title: "败战之计 · 惊鸿魅惑",
    icon: "💃",
    cost: 110,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全屏",
    feature: "魅惑全场敌军 10 秒；对吕布/猛将造成 25 点心碎真伤，普通小兵 8 点 (CD: 30s)",
    counter: "克制敌方强力突进与战神武将",
    story: "败战计第三十一计，以柔克刚，令战神吕布瞬间化作春风细雨！"
  },
  {
    id: "zhuge_ult",
    name: "借东风",
    title: "胜战之计 · 火攻烈风",
    icon: "🔥",
    cost: 150,
    hp: 0,
    atk: 95,
    speed: "-",
    range: "全屏",
    feature: "诸葛借东南烈火狂风，全屏大轰炸造成 95 点毁灭伤害 (CD: 45s)",
    counter: "克制敌方大批密集兵海",
    story: "卧龙诸葛孔明登坛借东风，火烧赤壁，谈笑间樯橹灰飞烟灭！"
  },
  {
    id: "jinchan",
    name: "金蝉脱壳",
    title: "混战之计 · 金光护体",
    icon: "🪙",
    cost: 120,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全军",
    feature: "我方全军瞬间获得 3.5 秒金光无敌并回血 60 点 (CD: 35s)",
    counter: "挽救危局与残血突击",
    story: "混战计第二十一计，脱身避险，转危为安！"
  },
  {
    id: "caochuan",
    name: "草船借箭",
    title: "敌战之计 · 借力化饷",
    icon: "🏹",
    cost: 80,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全场",
    feature: "清空场上敌方全部飞箭，并转化为 150 战局铜钱 (CD: 30s)",
    counter: "克制敌方密集弓箭雨并快速致富",
    story: "敌战计第七计，草船借箭，谈笑之间借曹军十万箭矢为己用！"
  },
  {
    id: "shengdong",
    name: "声东击西",
    title: "胜战之计 · 调虎离山",
    icon: "📢",
    cost: 100,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "敌后排",
    feature: "使敌方后排弓手与投石车陷入眩晕混乱 8 秒 (CD: 28s)",
    counter: "克制敌方远程后排与攻城器械",
    story: "胜战计第六计，虚张声势，使敌方首尾难顾！"
  },
  {
    id: "paizhuan",
    name: "抛砖引玉",
    title: "敌战之计 · 巨石陷阱",
    icon: "🪨",
    cost: 95,
    hp: 0,
    atk: 130,
    speed: "-",
    range: "战场中央",
    feature: "在战场中央召唤巨型落石陷阱砸伤 130 点并击飞冲锋敌军 (CD: 22s)",
    counter: "克制敌方中路冲锋骑兵",
    story: "敌战计第十七计，设伏诱敌，落石重创！"
  },
  {
    id: "yiyidailao",
    name: "以逸待劳",
    title: "胜战之计 · 固守结阵",
    icon: "🛡️",
    cost: 90,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全军",
    feature: "全军立盾固守结阵，受到所有伤害降低 70%，持续 8 秒 (CD: 25s)",
    counter: "硬抗敌方猛烈攻势与高爆发伤害",
    story: "胜战计第四计，以静制动，待敌疲惫而击之！"
  },
  {
    id: "qinzei",
    name: "擒贼擒王",
    title: "攻战之计 · 九天神雷",
    icon: "⚡",
    cost: 130,
    hp: 0,
    atk: 220,
    speed: "-",
    range: "锁定敌将",
    feature: "天降神雷精准劈向敌方最强主将，造成 220 点真实破甲重创 (CD: 40s)",
    counter: "定点斩杀敌方王牌主将",
    story: "攻战计第十八计，摧其坚，夺其魁，以解其体！"
  },
  {
    id: "chenhuo",
    name: "趁火打劫",
    title: "胜战之计 · 军费暴涨",
    icon: "🥁",
    cost: 85,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全场",
    feature: "12 秒内击败敌军掉落 3 倍铜钱，军费暴涨 (CD: 25s)",
    counter: "在顺风或清怪时快速积累巨大经济优势",
    story: "胜战计第五计，乘敌之隙，速取军资！"
  },
  {
    id: "mantian",
    name: "瞒天过海",
    title: "胜战之计 · 迷雾隐蔽",
    icon: "🌫️",
    cost: 100,
    hp: 0,
    atk: 0,
    speed: "-",
    range: "全军",
    feature: "全屏升起大雾迷阵，全军闪避敌方所有远程飞箭，持续 10 秒 (CD: 35s)",
    counter: "克制敌方漫天箭雨与城防箭塔",
    story: "胜战计第一计，大雾迷江，神机莫测！"
  }
];

export class StoryManager {
  constructor() {
    this.currentChapterIndex = 0;
    this.currentDialogList = [];
    this.dialogStep = 0;
    this.isShowing = false;
    this.onFinishCallback = null;
    this.lastStepTime = 0;
    this.currentFaction = 'shu';
    this.isIntroContext = true;
    this.englishMode = 'bilingual';
    this.englishVisible = false;
    this.quizSolvedThisIntro = false;
    this.currentQuizState = null;
    this.cnRevealedForStep = false;
    this.onWordMastered = null;
    this.onQuizSolved = null;
    this.onEnglishModeChange = null;
    this.theaterStage = new StoryTheaterStage(null);
    this.currentTheaterMeta = null;
    this.titleCardActive = false;
    this._titleCardTimer = null;
    this._titleCardFadeTimer = null;
    this.inChoicePhase = false;
    this.selectedChoice = null;
    this.leftActor = null;
    this.rightActor = null;
    this._speakerAvatarMap = null;
  }

  _getSpeakerAvatarMap() {
    if (this._speakerAvatarMap) return this._speakerAvatarMap;
    const map = {
      "程远志": "assets/generals/chenyuanzhi_128.webp",
      "管亥": "assets/generals/zhangjiao_128.webp",
      "纪灵": "assets/generals/jiling_128.webp",
      "颜良": "assets/generals/yanliang_128.webp",
      "文丑": "assets/generals/wenchou_128.webp",
      "张任": "assets/generals/zhangren_128.webp",
      "夏侯渊": "assets/generals/xiahouyuan_128.webp",
      "庞德": "assets/generals/pangde_128.webp",
      "曹纯": "assets/generals/cavalry_128.webp",
      "曹真": "assets/generals/caoren_128.webp",
      "曹仁": "assets/generals/caoren_128.webp",
      "太史慈": "assets/generals/taishici_128.webp",
      "陆逊": "assets/generals/luxun_128.webp",
      "周瑜": "assets/generals/zhouyu_128.webp",
      "孟获": "assets/generals/menghuo_128.webp",
      "姜维": "assets/generals/jiangwei_128.webp"
    };
    if (Array.isArray(SGS_GENERALS_50)) {
      SGS_GENERALS_50.forEach(g => {
        if (g && g.name && g.pixelAvatar && !map[g.name]) {
          map[g.name] = g.pixelAvatar;
        }
      });
    }
    this._speakerAvatarMap = map;
    return map;
  }

  _resolveAvatarSrc(item) {
    if (!item) return null;
    const map = this._getSpeakerAvatarMap();
    if (item.image) return item.image;
    if (map[item.speaker]) return map[item.speaker];
    if (item.avatar && (item.avatar.endsWith('.png') || item.avatar.endsWith('.webp') || item.avatar.includes('/'))) {
      return item.avatar;
    }
    return null;
  }

  cacheDom() {
    this.modalEl = document.getElementById("story-dialog-modal");
    this.canvasEl = document.getElementById("story-theater-canvas");
    this.titleCardEl = document.getElementById("story-title-card");
    this.tcVolumeEl = document.getElementById("story-tc-volume");
    this.tcTimePlaceEl = document.getElementById("story-tc-timeplace");
    this.tcEpigraphEl = document.getElementById("story-tc-epigraph");
    this.tpTimeEl = document.getElementById("story-tp-time");
    this.tpLocEl = document.getElementById("story-tp-loc");
    this.btnEnToggleEl = document.getElementById("btn-story-en-toggle");
    this.actorLeftEl = document.getElementById("story-actor-left");
    this.actorLeftSpriteEl = document.getElementById("story-actor-left-sprite");
    this.actorLeftNameEl = document.getElementById("story-actor-left-name");
    this.actorRightEl = document.getElementById("story-actor-right");
    this.actorRightSpriteEl = document.getElementById("story-actor-right-sprite");
    this.actorRightNameEl = document.getElementById("story-actor-right-name");
    this.choicePanelEl = document.getElementById("story-choice-panel");
    this.choiceGridEl = document.getElementById("story-choice-grid");
    this.speakerEl = document.getElementById("story-speaker-name");
    this.roleEl = document.getElementById("story-speaker-role");
    this.avatarEl = document.getElementById("story-speaker-avatar");
    this.textEl = document.getElementById("story-dialog-text");
    this.dialogCardEl = document.getElementById("story-card-box");
    this.stepBadgeEl = document.getElementById("story-step-badge");
    this.volumeBarEl = document.getElementById("story-volume-bar");
    this.volumeTagEl = document.getElementById("story-volume-tag");
    this.epigraphEl = document.getElementById("story-epigraph-text");
    this.enToolsEl = document.getElementById("story-en-tools");
    this.btnSpeakEl = document.getElementById("btn-story-speak");
    this.btnModeEl = document.getElementById("btn-story-en-mode");
    this.enLineEl = document.getElementById("story-en-line");
    this.wordPopoverEl = document.getElementById("story-word-popover");
    this.quizBoxEl = document.getElementById("story-quiz-box");
    this.quizOptionsEl = document.getElementById("story-quiz-options");
    this.quizFeedbackEl = document.getElementById("story-quiz-feedback");
    if (this.canvasEl) this.theaterStage.setCanvas(this.canvasEl);
  }

  getCurrentChapter(faction = 'shu') {
    const list = FACTION_CAMPAIGNS[faction] || FACTION_CAMPAIGNS.shu;
    return list[this.currentChapterIndex] || list[0];
  }

  _clearTitleCardTimers() {
    if (this._titleCardTimer) {
      clearTimeout(this._titleCardTimer);
      this._titleCardTimer = null;
    }
    if (this._titleCardFadeTimer) {
      clearTimeout(this._titleCardFadeTimer);
      this._titleCardFadeTimer = null;
    }
  }

  _seedActors() {
    this.leftActor = this.currentDialogList.find(d => d.side !== 'right') || null;
    this.rightActor = this.currentDialogList.find(d => d.side === 'right') || null;
  }

  _renderActors(activeItem) {
    const fillSide = (el, spriteEl, nameEl, actor, isActive) => {
      if (!el || !spriteEl || !nameEl) return;
      if (!actor) {
        el.classList.remove('is-present', 'is-speaking');
        spriteEl.innerHTML = '';
        nameEl.textContent = '';
        return;
      }
      el.classList.add('is-present');
      el.classList.toggle('is-speaking', Boolean(isActive));
      const src = this._resolveAvatarSrc(actor);
      if (src) {
        const curImg = spriteEl.querySelector('img');
        if (!curImg || curImg.getAttribute('src') !== src) {
          spriteEl.innerHTML = `<img src="${src}" alt="${this._escapeHtml(actor.speaker)}" class="story-actor-sprite-img" />`;
        }
      } else {
        spriteEl.innerHTML = `<span class="story-actor-emoji">${this._escapeHtml(actor.avatar || '⚔️')}</span>`;
      }
      nameEl.textContent = actor.speaker || '';
    };

    if (activeItem) {
      if (activeItem.side === 'right') this.rightActor = activeItem;
      else this.leftActor = activeItem;
    }
    const leftActive = Boolean(activeItem && activeItem.side !== 'right');
    const rightActive = Boolean(activeItem && activeItem.side === 'right');
    fillSide(this.actorLeftEl, this.actorLeftSpriteEl, this.actorLeftNameEl, this.leftActor, leftActive);
    fillSide(this.actorRightEl, this.actorRightSpriteEl, this.actorRightNameEl, this.rightActor, rightActive);
  }

  _showTitleCard() {
    if (!this.titleCardEl) return;
    const ch = this.currentChapter;
    const meta = this.currentTheaterMeta || {};
    if (this.tcVolumeEl) this.tcVolumeEl.textContent = ch?.volumeTag || ch?.name || '三国演义';
    if (this.tcTimePlaceEl) this.tcTimePlaceEl.textContent = `${meta.time || ''} · ${meta.location || ''}`.replace(/^\s*·\s*|\s*·\s*$/g, '');
    if (this.tcEpigraphEl) this.tcEpigraphEl.textContent = ch?.epigraph || ch?.subtitle || '';
    this.titleCardEl.classList.remove('hidden', 'is-fading');
    this.titleCardActive = true;
    this._clearTitleCardTimers();
    this._titleCardTimer = setTimeout(() => {
      this.dismissTitleCard();
    }, 1150);
  }

  dismissTitleCard() {
    if (!this.titleCardActive) return;
    this._clearTitleCardTimers();
    this.titleCardActive = false;
    if (!this.titleCardEl) return;
    this.titleCardEl.classList.add('is-fading');
    this._titleCardFadeTimer = setTimeout(() => {
      if (this.titleCardEl) {
        this.titleCardEl.classList.add('hidden');
        this.titleCardEl.classList.remove('is-fading');
      }
    }, 320);
  }

  _hideTitleCardImmediate() {
    this._clearTitleCardTimers();
    this.titleCardActive = false;
    if (this.titleCardEl) {
      this.titleCardEl.classList.add('hidden');
      this.titleCardEl.classList.remove('is-fading');
    }
  }

  _applyTheaterHeader() {
    const meta = this.currentTheaterMeta || {};
    if (this.tpTimeEl) this.tpTimeEl.textContent = meta.time || '汉末乱世';
    if (this.tpLocEl) this.tpLocEl.textContent = meta.location || (this.currentChapter?.name || '烽火前线');
  }

  playChapterIntro(chapterId, onFinish, faction = 'shu') {
    this.cacheDom();
    const list = FACTION_CAMPAIGNS[faction] || FACTION_CAMPAIGNS.shu;
    const chapter = list.find(c => c.id === chapterId) || list[0];
    this.currentFaction = faction;
    this.currentChapter = chapter;
    this.currentChapterIndex = list.indexOf(chapter);
    this.currentDialogList = chapter.introDialogs || [];
    this.currentTheaterMeta = getTheaterSceneMeta(chapter, faction);
    this.isIntroContext = true;
    this.quizSolvedThisIntro = false;
    this.currentQuizState = null;
    this.cnRevealedForStep = false;
    this.inChoicePhase = false;
    this.selectedChoice = null;
    this.dialogStep = 0;
    this.onFinishCallback = onFinish;
    this._seedActors();

    if (this.currentDialogList.length > 0) {
      this.showDialog({ showTitleCard: true });
    } else if (onFinish) {
      onFinish({ quizBonus: false, storyChoice: null });
    }
  }

  playChapterVictory(chapterId, onFinish, faction = 'shu') {
    this.cacheDom();
    const list = FACTION_CAMPAIGNS[faction] || FACTION_CAMPAIGNS.shu;
    const chapter = list.find(c => c.id === chapterId) || list[0];
    this.currentFaction = faction;
    this.currentChapter = chapter;
    this.currentChapterIndex = list.indexOf(chapter);
    this.currentDialogList = chapter.victoryDialogs || [];
    this.currentTheaterMeta = getTheaterSceneMeta(chapter, faction);
    this.isIntroContext = false;
    this.quizSolvedThisIntro = false;
    this.currentQuizState = null;
    this.cnRevealedForStep = false;
    this.inChoicePhase = false;
    this.selectedChoice = null;
    this.dialogStep = 0;
    this.onFinishCallback = onFinish;
    this._seedActors();

    if (this.currentDialogList.length > 0) {
      this.showDialog({ showTitleCard: false });
    } else if (onFinish) {
      onFinish({ quizBonus: false, storyChoice: null });
    }
  }

  isAwaitingQuiz() {
    return Boolean(this.englishVisible && this.currentQuizState && !this.currentQuizState.solved);
  }

  toggleEnglishVisible() {
    this.englishVisible = !this.englishVisible;
    this.renderCurrentStep();
  }

  enterChoicePhase() {
    const choices = this.currentTheaterMeta?.choices;
    if (!Array.isArray(choices) || choices.length !== 2) {
      this.closeDialog();
      return;
    }
    this.inChoicePhase = true;
    this.cacheDom();
    if (this.dialogCardEl) this.dialogCardEl.classList.add('hidden');
    if (this.choicePanelEl && this.choiceGridEl) {
      this.choicePanelEl.classList.remove('hidden');
      this.choiceGridEl.innerHTML = '';
      choices.forEach(ch => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'story-choice-card';
        btn.innerHTML = `
          <div class="story-choice-head"><span>${this._escapeHtml(ch.icon || '⚔️')}</span><span>${this._escapeHtml(ch.title)}</span></div>
          <div class="story-choice-effect">${this._escapeHtml(ch.effectLabel || '')}</div>
        `;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.selectChoice(ch);
        });
        this.choiceGridEl.appendChild(btn);
      });
    }
  }

  selectChoice(choice) {
    if (!this.isShowing) return;
    this.selectedChoice = choice || null;
    this.inChoicePhase = false;
    this.closeDialog();
  }

  getCurrentEnSentence() {
    const enData = getChapterEnglishData(this.currentChapter?.id, this.currentFaction);
    if (!enData) return '';
    const list = this.isIntroContext ? enData.introEn : enData.victoryEn;
    return (list && list[this.dialogStep]) ? list[this.dialogStep] : '';
  }

  speakCurrentLine() {
    const en = this.getCurrentEnSentence();
    if (en) speakEnglishText(en);
  }

  toggleEnglishMode() {
    this.englishMode = this.englishMode === 'en_first' ? 'bilingual' : 'en_first';
    this.cnRevealedForStep = false;
    if (typeof this.onEnglishModeChange === 'function') this.onEnglishModeChange(this.englishMode);
    this.renderCurrentStep();
  }

  revealCurrentCn() {
    this.cnRevealedForStep = true;
    this._syncCnVisibility();
  }

  _syncCnVisibility() {
    if (!this.textEl) return;
    const enData = getChapterEnglishData(this.currentChapter?.id, this.currentFaction);
    const shouldMask = Boolean(this.englishVisible && enData && this.englishMode === 'en_first' && !this.cnRevealedForStep);
    this.textEl.classList.toggle('is-cn-masked', shouldMask);
    if (shouldMask) {
      this.textEl.title = '点击展开中文';
    } else {
      this.textEl.removeAttribute('title');
    }
  }

  _escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  _renderEnglishLine(enData, enSentence, hideAnswerWord = '') {
    if (!this.enLineEl) return;
    const wordsMap = new Map();
    (enData.words || []).forEach(w => {
      if (w && w.word) wordsMap.set(w.word.toLowerCase(), w);
    });

    const esc = (s) => this._escapeHtml(s);
    const tokens = enSentence.split(/(\b[A-Za-z]+\b)/);
    let blankReplaced = false;
    const html = tokens.map(tok => {
      if (!tok) return '';
      if (hideAnswerWord && !blankReplaced && tok.toLowerCase() === hideAnswerWord.toLowerCase()) {
        blankReplaced = true;
        return `<span class="story-quiz-blank">_____</span>`;
      }
      const meta = wordsMap.get(tok.toLowerCase());
      if (meta && !hideAnswerWord) {
        return `<button type="button" class="story-word-chip" data-word="${esc(meta.word)}">${esc(tok)}</button>`;
      }
      if (meta && hideAnswerWord && tok.toLowerCase() !== hideAnswerWord.toLowerCase()) {
        return `<button type="button" class="story-word-chip" data-word="${esc(meta.word)}">${esc(tok)}</button>`;
      }
      return esc(tok);
    }).join('');
    this.enLineEl.innerHTML = html;

    this.enLineEl.querySelectorAll('.story-word-chip').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const key = (btn.dataset.word || '').toLowerCase();
        const meta = wordsMap.get(key);
        if (!meta) return;
        speakEnglishText(meta.word);
        if (this.wordPopoverEl) {
          this.wordPopoverEl.textContent = `${meta.word}  ${meta.ipa} · ${meta.zh}`;
          this.wordPopoverEl.classList.remove('hidden');
        }
        if (typeof this.onWordMastered === 'function') this.onWordMastered(meta.word);
      });
    });
  }

  _renderQuizBox(enData, enSentence) {
    if (!this.quizBoxEl || !this.quizOptionsEl || !this.quizFeedbackEl) return;
    const q = enData.quiz;
    const st = this.currentQuizState;
    this.quizBoxEl.classList.remove('hidden');
    if (st.solved) {
      this.quizOptionsEl.innerHTML = '';
      this.quizFeedbackEl.textContent = '✨ 答对！本关开局军饷 +60';
      this.quizFeedbackEl.className = 'story-quiz-feedback is-solved';
      return;
    }

    this.quizFeedbackEl.textContent = '听音补全关键词 · 开局 +60铜';
    this.quizFeedbackEl.className = 'story-quiz-feedback';
    const orderKey = q.options.join('|');
    if (!st.displayOptions || st.orderKey !== orderKey) {
      const opts = [...q.options];
      for (let i = opts.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [opts[i], opts[j]] = [opts[j], opts[i]];
      }
      st.displayOptions = opts;
      st.orderKey = orderKey;
    }

    this.quizOptionsEl.innerHTML = '';
    st.displayOptions.forEach(opt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-quiz-opt';
      if (st.wrongTried.has(opt)) {
        btn.classList.add('is-wrong');
      }
      btn.textContent = opt;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (st.solved) return;
        if (opt.toLowerCase() === q.answer.toLowerCase()) {
          st.solved = true;
          this.quizSolvedThisIntro = true;
          speakEnglishText(q.answer);
          if (typeof this.onWordMastered === 'function') this.onWordMastered(q.answer);
          if (typeof this.onQuizSolved === 'function') this.onQuizSolved(this.currentChapter.id, q.answer);
          this._renderEnglishLine(enData, enSentence, '');
          this._renderQuizBox(enData, enSentence);
        } else {
          st.wrongTried.add(opt);
          btn.classList.add('is-wrong');
          this.quizFeedbackEl.textContent = '再听一遍试试';
          speakEnglishText(enSentence);
        }
      });
      this.quizOptionsEl.appendChild(btn);
    });
  }

  showDialog(opts = {}) {
    this.isShowing = true;
    this.cacheDom();
    if (this.dialogCardEl) this.dialogCardEl.classList.remove('hidden');
    if (this.choicePanelEl) this.choicePanelEl.classList.add('hidden');
    this._applyTheaterHeader();
    if (this.modalEl) {
      this.modalEl.classList.add("open");
      this.modalEl.style.display = "flex";
      this.modalEl.style.opacity = "1";
      this.modalEl.style.pointerEvents = "auto";
    }
    if (this.canvasEl) {
      this.theaterStage.setCanvas(this.canvasEl);
      this.theaterStage.start(this.currentTheaterMeta?.sceneTheme || 'xuzhou_wall');
    }
    if (opts.showTitleCard) {
      this._showTitleCard();
    } else {
      this._hideTitleCardImmediate();
    }
    this.renderCurrentStep();
  }

  renderCurrentStep() {
    try {
      this.cacheDom();
      if (this.dialogStep >= this.currentDialogList.length) {
        if (this.isIntroContext && Array.isArray(this.currentTheaterMeta?.choices) && this.currentTheaterMeta.choices.length === 2) {
          this.enterChoicePhase();
        } else {
          this.closeDialog();
        }
        return;
      }

      const item = this.currentDialogList[this.dialogStep];
      this._renderActors(item);
      if (this.speakerEl) this.speakerEl.textContent = item.speaker;
      if (this.roleEl) this.roleEl.textContent = `【${item.role}】`;

      if (this.volumeBarEl) {
        const ch = this.currentChapter;
        if (ch && ch.volumeTag) {
          this.volumeBarEl.classList.remove("hidden");
          if (this.volumeTagEl) this.volumeTagEl.textContent = ch.volumeTag;
          if (this.epigraphEl) this.epigraphEl.textContent = ch.epigraph || '';
        } else {
          this.volumeBarEl.classList.add("hidden");
        }
      }

      if (this.avatarEl) {
        const avatarSrc = this._resolveAvatarSrc(item);
        if (avatarSrc) {
          this.avatarEl.innerHTML = `<img src="${avatarSrc}" alt="${this._escapeHtml(item.speaker)}" class="dialogue-pixel-avatar" />`;
        } else {
          this.avatarEl.textContent = item.avatar || '⚔️';
        }
      }

      if (this.textEl) this.textEl.textContent = item.text || '';
      if (this.stepBadgeEl) this.stepBadgeEl.textContent = `${this.dialogStep + 1} / ${this.currentDialogList.length}`;
      if (this.wordPopoverEl) this.wordPopoverEl.classList.add('hidden');

      const enData = getChapterEnglishData(this.currentChapter?.id, this.currentFaction);
      const enSentence = enData ? ((this.isIntroContext ? enData.introEn : enData.victoryEn)?.[this.dialogStep] || '') : '';
      const hasEnglish = Boolean(enData && enSentence);

      if (this.btnEnToggleEl) {
        this.btnEnToggleEl.classList.toggle('hidden', !hasEnglish);
        this.btnEnToggleEl.classList.toggle('is-active', Boolean(hasEnglish && this.englishVisible));
      }
      if (this.btnSpeakEl) {
        this.btnSpeakEl.classList.toggle('hidden', !(hasEnglish && this.englishVisible));
      }

      if (hasEnglish && this.englishVisible) {
        if (this.enToolsEl) this.enToolsEl.classList.remove('hidden');
        if (this.btnModeEl) this.btnModeEl.textContent = this.englishMode === 'en_first' ? '先英' : '双语';
        if (this.enLineEl) this.enLineEl.classList.remove('hidden');
        const isQuizStep = Boolean(this.isIntroContext && enData.quiz && enData.quiz.dialogIndex === this.dialogStep);
        if (isQuizStep && !this.quizSolvedThisIntro) {
          if (!this.currentQuizState || this.currentQuizState.step !== this.dialogStep) {
            this.currentQuizState = { step: this.dialogStep, answer: enData.quiz.answer, solved: false, wrongTried: new Set(), displayOptions: null, orderKey: '' };
          }
          this._renderEnglishLine(enData, enSentence, this.currentQuizState.solved ? '' : enData.quiz.answer);
          this._renderQuizBox(enData, enSentence);
          speakEnglishText(enSentence);
        } else {
          this.currentQuizState = null;
          if (this.quizBoxEl) this.quizBoxEl.classList.add('hidden');
          this._renderEnglishLine(enData, enSentence, '');
        }
      } else {
        this.currentQuizState = null;
        if (this.enToolsEl) this.enToolsEl.classList.add('hidden');
        if (this.enLineEl) this.enLineEl.classList.add('hidden');
        if (this.quizBoxEl) this.quizBoxEl.classList.add('hidden');
      }
      this._syncCnVisibility();

      if (this.dialogCardEl) {
        if (item.side === 'right') {
          this.dialogCardEl.classList.add("enemy-speaker");
        } else {
          this.dialogCardEl.classList.remove("enemy-speaker");
        }
      }
    } catch (err) {
      console.error("renderCurrentStep error:", err);
      this.closeDialog();
    }
  }

  nextStep() {
    const now = Date.now();
    if (this.lastStepTime && now - this.lastStepTime < 180) return;
    this.lastStepTime = now;

    if (!this.isShowing) return;
    if (this.titleCardActive) {
      this.dismissTitleCard();
      return;
    }
    if (this.inChoicePhase) return;
    this.cnRevealedForStep = false;
    this.dialogStep++;
    if (this.dialogStep >= this.currentDialogList.length) {
      if (this.isIntroContext && Array.isArray(this.currentTheaterMeta?.choices) && this.currentTheaterMeta.choices.length === 2) {
        this.enterChoicePhase();
      } else {
        this.closeDialog();
      }
    } else {
      this.renderCurrentStep();
    }
  }

  skipDialog() {
    const now = Date.now();
    if (this.lastStepTime && now - this.lastStepTime < 180) return;
    this.lastStepTime = now;

    if (!this.isShowing) return;
    this.closeDialog();
  }

  closeDialog() {
    this.isShowing = false;
    this.inChoicePhase = false;
    this.currentQuizState = null;
    this._hideTitleCardImmediate();
    this.theaterStage.stop();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }
    this.cacheDom();
    if (this.choicePanelEl) this.choicePanelEl.classList.add('hidden');
    if (this.dialogCardEl) this.dialogCardEl.classList.remove('hidden');
    if (this.modalEl) {
      this.modalEl.classList.remove("open");
      this.modalEl.style.display = "none";
      this.modalEl.style.opacity = "0";
      this.modalEl.style.pointerEvents = "none";
    }
    if (this.onFinishCallback) {
      const cb = this.onFinishCallback;
      const meta = {
        quizBonus: Boolean(this.quizSolvedThisIntro),
        storyChoice: this.selectedChoice || null
      };
      this.onFinishCallback = null;
      this.quizSolvedThisIntro = false;
      this.selectedChoice = null;
      try {
        cb(meta);
      } catch (e) {
        console.error("onFinishCallback error:", e);
        // 兜底保障：若回调因任何异常中断，强制唤起战斗结算弹窗，杜绝画面冻结卡死
        document.getElementById("battle-result-modal")?.classList.add("open");
      }
    }
  }
}

// 战役击败生擒 · 名将归降收编条件表 (战功星级/钱粮/礼聘要求)
export const RECRUIT_CONDITIONS = {
  // === 初始三英不设招募（刘备、关羽、张飞为初始大将）===

  // --- 🟢 蜀汉 (7 位可招降名将) ---
  zhugeliang: {
    id: "zhugeliang",
    name: "卧龙诸葛亮",
    title: "神机妙算 · 鞠躬尽瘁",
    avatar: "assets/generals/zhugeliang_128.png",
    capturedInChapter: [9],
    desc: "当世谋圣，八卦奇门风火法术，超远攻击全场迟缓与范围法术轰炸！",
    dialogue: "“草庐三顾动天地，隆中定策分三国！亮愿随明主出山，兴复汉室！”",
    conditions: {
      minStars: 15,
      silverCost: 300,
      goldIngotsCost: 25
    }
  },
  pangtong: {
    id: "pangtong",
    name: "凤雏庞统",
    title: "士元连环 · 绝代智谋",
    avatar: "assets/generals/pangtong_128.webp",
    capturedInChapter: [9],
    desc: "凤雏先生，铁锁连环古卷引爆连锁伤害，法术传导打击全屏敌军！",
    dialogue: "“卧龙既出，凤雏安能久伏！统愿献连环妙计，定鼎天下！”",
    conditions: {
      minStars: 18,
      silverCost: 280,
      goldIngotsCost: 25
    }
  },
  zhaoyun: {
    id: "zhaoyun",
    name: "大将赵云",
    title: "常胜将军 · 浑身是胆",
    avatar: "assets/generals/zhaoyun_128.png",
    capturedInChapter: [10],
    desc: "常山赵子龙，白马银枪，七进七出长枪横扫群攻突刺破阵！",
    dialogue: "“血战长坂单骑返，幼主平安！子龙愿为主公赴汤蹈火，在所不辞！”",
    conditions: {
      minStars: 12,
      silverCost: 200
    }
  },
  machao: {
    id: "machao",
    name: "锦马超",
    title: "神威天将 · 铁骑狂飙",
    avatar: "assets/generals/machao_128.webp",
    capturedInChapter: [12],
    desc: "西凉神威天将军，极速铁骑践踏撕裂敌军防线与后排！",
    dialogue: "“西凉男儿血性在，誓随明主讨曹贼！西凉铁骑任凭主公驱遣！”",
    conditions: {
      minStars: 20,
      silverCost: 320,
      goldIngotsCost: 20
    }
  },
  huangzhong: {
    id: "huangzhong",
    name: "老将黄忠",
    title: "老当益壮 · 宝雕穿杨",
    avatar: "assets/generals/huangzhong_128.webp",
    capturedInChapter: [13],
    desc: "五虎老将，超远距离精准狙杀，定点狙杀敌方后排高威胁单位！",
    dialogue: "“老夫虽过六旬，手中宝弓大刀未老！定助主公扫平天下逆贼！”",
    conditions: {
      minStars: 22,
      copperCost: 1000,
      silverCost: 280
    }
  },
  weiyan: {
    id: "weiyan",
    name: "狂骨魏延",
    title: "嗜血狂战 · 勇冠三军",
    avatar: "assets/generals/weiyan_128.webp",
    capturedInChapter: [14],
    desc: "嗜血反击，受到伤害狂暴吸血反攻，最强前排持久绞肉猛将！",
    dialogue: "“魏延得主公破格提拔重用，誓以一身武艺效死汉中，死而后已！”",
    conditions: {
      minStars: 24,
      silverCost: 260
    }
  },
  jiangwei: {
    id: "jiangwei",
    name: "幼麟姜维",
    title: "九伐中原 · 文武双全",
    avatar: "assets/generals/jiangwei_128.webp",
    capturedInChapter: [16],
    desc: "丞相传人，文武双全麒麟破阵，攻防一体大幅强化附近友军！",
    dialogue: "“良禽择木而栖，得蒙恩师相授兵法，维定承相公遗志，克复中原！”",
    conditions: {
      minStars: 28,
      silverCost: 350,
      goldIngotsCost: 35
    }
  },

  // --- 🔵 东吴 (10 位可招降名将) ---
  taishici: {
    id: "taishici",
    name: "太史慈",
    title: "信义笃烈 · 双戟神射",
    avatar: "assets/generals/taishici_128.webp",
    capturedInChapter: [3],
    desc: "东莱名将，双戟神射快速连发五连穿云箭，中距离高频物理压制！",
    dialogue: "“久慕使君仁德布于四海，北海蒙救，慈愿鞍前马后随使君征伐！”",
    conditions: {
      minStars: 6,
      copperCost: 600,
      silverCost: 100
    }
  },
  sunce: {
    id: "sunce",
    name: "小霸王孙策",
    title: "江东霸王 · 勇冠江淮",
    avatar: "assets/generals/sunce_128.webp",
    capturedInChapter: [11],
    desc: "江东小霸王，虎头湛金枪开局自带巨额金光护盾，极速冲撞撕裂战线！",
    dialogue: "“小霸王策在此！江东儿郎愿与使君义结金兰，提枪并战天下！”",
    conditions: {
      minStars: 20,
      silverCost: 320,
      goldIngotsCost: 25
    }
  },
  zhouyu: {
    id: "zhouyu",
    name: "美周郎周瑜",
    title: "赤壁都督 · 火羽烈焰",
    avatar: "assets/generals/zhouyu_128.webp",
    capturedInChapter: [11],
    desc: "东吴大都督，白羽折扇点燃全场烈焰，附带大范围持续灼烧与击退！",
    dialogue: "“谈笑间樯橹灰飞烟灭！公瑾愿为主公运筹帷幄，烈火燎原！”",
    conditions: {
      minStars: 20,
      silverCost: 320,
      goldIngotsCost: 25
    }
  },
  ganning: {
    id: "ganning",
    name: "锦帆甘宁",
    title: "锦帆夜袭 · 游侠豪气",
    avatar: "assets/generals/ganning_128.webp",
    capturedInChapter: [11],
    desc: "锦帆游侠，腰悬铜铃双刀狂暴旋风，移速极快且暴击吸血！",
    dialogue: "“百翎锦帆、铜铃响动！甘兴霸百骑劫营，愿做主公破敌利刃！”",
    conditions: {
      minStars: 20,
      silverCost: 250,
      goldIngotsCost: 20
    }
  },
  huanggai: {
    id: "huanggai",
    name: "赤壁黄盖",
    title: "苦肉死战 · 赤胆忠心",
    avatar: "assets/generals/huanggai_128.webp",
    capturedInChapter: [11],
    desc: "东吴宿将，铁鞭猛击阵亡时爆发烈焰火海，引燃周围全数敌兵！",
    dialogue: "“老夫赤胆忠心，愿效苦肉冲阵，为主公焚尽顽敌！”",
    conditions: {
      minStars: 20,
      copperCost: 900,
      silverCost: 200
    }
  },
  sunquan: {
    id: "sunquan",
    name: "东吴大帝孙权",
    title: "江东之主 · 帝王威仪",
    avatar: "assets/generals/sunquan_128.webp",
    capturedInChapter: [15],
    desc: "东吴开国皇帝，辟邪宝剑号令水陆大军，全场士兵护甲与移速大幅提升！",
    dialogue: "“生子当如孙仲谋！权愿举江东六郡八十一州之众，与使君同舟共济！”",
    conditions: {
      minStars: 28,
      silverCost: 350,
      goldIngotsCost: 30
    }
  },
  luxun: {
    id: "luxun",
    name: "儒将陆逊",
    title: "业火连营 · 白面都督",
    avatar: "assets/generals/luxun_128.webp",
    capturedInChapter: [15],
    desc: "年轻都督，业火连营剑气引爆敌阵，对密集步兵战线造成毁灭打击！",
    dialogue: "“书生都督陆伯言，愿施连营深谋，为主公经略中原！”",
    conditions: {
      minStars: 28,
      silverCost: 300,
      goldIngotsCost: 25
    }
  },
  lvmeng: {
    id: "lvmeng",
    name: "虎威吕蒙",
    title: "白衣渡江 · 刮目相看",
    avatar: "assets/generals/lvmeng_128.webp",
    capturedInChapter: [15],
    desc: "智勇双全，白衣短枪擅长偷袭敌方军械要害，额外增加攻城器械伤害！",
    dialogue: "“士别三日当刮目相待！蒙虽武人，亦知大义，愿听主公差遣！”",
    conditions: {
      minStars: 28,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },
  zhoutai: {
    id: "zhoutai",
    name: "浴血周泰",
    title: "百战创痕 · 不屈铁壁",
    avatar: "assets/generals/zhoutai_128.webp",
    capturedInChapter: [15],
    desc: "身负数十战创，血量越低防御越高，终极肉盾守护友方后排！",
    dialogue: "“身上战创数十处，皆是勇武之证！周泰愿为主公血战到底！”",
    conditions: {
      minStars: 28,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },
  lusu: {
    id: "lusu",
    name: "谋主鲁肃",
    title: "榻上长策 · 忠厚长者",
    avatar: "assets/generals/lusu_128.webp",
    capturedInChapter: [15],
    desc: "东吴谋主，运筹帷幄稳固后方经济，提升战场军饷自然增长速率！",
    dialogue: "“指囷相赠、榻上陈策。肃愿以天下大势佐助明主！”",
    conditions: {
      minStars: 28,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },

  // --- 🔴 曹魏 (10 位可招降名将) ---
  xiahoudun: {
    id: "xiahoudun",
    name: "独眼夏侯惇",
    title: "拔矢啖睛 · 刚烈破阵",
    avatar: "assets/generals/xiahoudun_128.webp",
    capturedInChapter: [4],
    desc: "曹魏元勋大将，刚烈厚背重刀，重度霸体免伤与高伤破甲突进！",
    dialogue: "“拔矢啖睛何所惧！惇佩服玄德公仁义，愿效犬马之力！”",
    conditions: {
      minStars: 8,
      silverCost: 200,
      goldIngotsCost: 15
    }
  },
  zhangliao: {
    id: "zhangliao",
    name: "名将张辽",
    title: "逍遥破阵 · 威震江东",
    avatar: "assets/generals/zhangliao_128.webp",
    capturedInChapter: [10],
    desc: "古今良将召虎，突进斩将撕裂阵型，攻击附带紫电穿透范围伤害！",
    dialogue: "“张辽一生唯敬真正英雄！使君仁厚重义，辽愿为先锋破阵！”",
    conditions: {
      minStars: 18,
      silverCost: 280,
      goldIngotsCost: 20
    }
  },
  xiahouyuan: {
    id: "xiahouyuan",
    name: "神速夏侯渊",
    title: "虎步关右 · 神速奇袭",
    avatar: "assets/generals/xiahouyuan_128.webp",
    capturedInChapter: [13],
    desc: "曹魏神速大将，超快移速与宝雕强弓，疾速游走风筝压制敌方后排！",
    dialogue: "“虎步关右、三日五百！渊愿引雕弓精骑为主公奔袭四方！”",
    conditions: {
      minStars: 24,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },
  xuchu: {
    id: "xuchu",
    name: "虎痴许褚",
    title: "虎痴撼地 · 镔铁巨锤",
    avatar: "assets/generals/xuchu_128.webp",
    capturedInChapter: [13],
    desc: "曹魏护卫统领，镔铁八棱锤重击地面引发范围震荡眩晕！",
    dialogue: "“俺虎痴认准主公了！谁敢伤主公，先问过俺手中八棱巨锤！”",
    conditions: {
      minStars: 24,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },
  dianwei: {
    id: "dianwei",
    name: "古之恶来典韦",
    title: "古之恶来 · 双铁大戟",
    avatar: "assets/generals/dianwei_128.webp",
    capturedInChapter: [14],
    desc: "绝顶悍将，双铁大戟血战八方，残血时免伤率飙升至 50% 死战不退！",
    dialogue: "“古之恶来在此！双铁戟立地生风，至死守护主公大营！”",
    conditions: {
      minStars: 26,
      silverCost: 280,
      goldIngotsCost: 25
    }
  },
  pangde: {
    id: "pangde",
    name: "白马庞德",
    title: "抬棺死战 · 白马义勇",
    avatar: "assets/generals/pangde_128.webp",
    capturedInChapter: [14],
    desc: "抬棺勇将，重铠白马重刃连续斩击，阵亡时自爆战意鼓舞全军！",
    dialogue: "“白马庞德誓死如归！明主在前，愿提重刀横扫千军！”",
    conditions: {
      minStars: 26,
      silverCost: 260,
      goldIngotsCost: 20
    }
  },
  simayi: {
    id: "simayi",
    name: "冢虎司马懿",
    title: "狼顾鹰视 · 奇谋深藏",
    avatar: "assets/generals/simayi_128.webp",
    capturedInChapter: [17],
    desc: "当世冢虎，幽紫黑雾压制敌方全屏计策，迟缓敌方全军出征节奏！",
    dialogue: "“深沟高垒待天时，鹰视狼顾识真主。懿愿竭尽谋算，平定乱世！”",
    conditions: {
      minStars: 32,
      silverCost: 400,
      goldIngotsCost: 35
    }
  },
  guojia: {
    id: "guojia",
    name: "鬼才郭嘉",
    title: "十胜十败 · 算无遗策",
    avatar: "assets/generals/guojia_128.webp",
    capturedInChapter: [17],
    desc: "魏军第一谋主，遗策奇谋令己方全员计策冷却时间大幅缩短！",
    dialogue: "“十胜十败算无遗策！奉孝愿随明主观沧海、定神州！”",
    conditions: {
      minStars: 32,
      silverCost: 350,
      goldIngotsCost: 30
    }
  },
  caoren: {
    id: "caoren",
    name: "征南曹仁",
    title: "天人将军 · 金锁铁壁",
    avatar: "assets/generals/caoren_128.webp",
    capturedInChapter: [17],
    desc: "八门金锁阵主创，金锁重盾守护城池大营，令友方要塞受创减少 25%！",
    dialogue: "“曹子孝铁壁坚城镇守八方，愿固主公千秋基业！”",
    conditions: {
      minStars: 32,
      silverCost: 320,
      goldIngotsCost: 25
    }
  },
  caocao: {
    id: "caocao",
    name: "魏武帝曹操",
    title: "治世能臣 · 乱世奸雄",
    avatar: "assets/generals/caocao_128.webp",
    capturedInChapter: [18],
    desc: "倚天神剑号令千军，自带霸者威压，降低敌军全员防御与移速！",
    dialogue: "“生子当如孙仲谋，天下英雄唯使君与操耳！今日归降，与玄德共谋大业！”",
    conditions: {
      minStars: 30,
      silverCost: 500,
      goldIngotsCost: 40
    }
  },

  // --- 🟡 群雄 (10 位可招降名将) ---
  zhangjiao: {
    id: "zhangjiao",
    name: "天师张角",
    title: "大贤良师 · 太平天师",
    avatar: "assets/generals/zhangjiao_128.webp",
    capturedInChapter: [1],
    desc: "太平道教主，呼风唤雨引落雷电，超远距离大范围法术轰炸！",
    dialogue: "“苍天已逝，黄天未成……公乃仁德之主，张角愿以天术佐之！”",
    conditions: {
      minStars: 3,
      copperCost: 400,
      silverCost: 60
    }
  },
  diaochan: {
    id: "diaochan",
    name: "绝世貂蝉",
    title: "闭月绝色 · 连环倾城",
    avatar: "assets/generals/diaochan_128.webp",
    capturedInChapter: [2],
    desc: "四大美女之一，连环折扇施放倾城魅惑，削弱敌方心智与攻击！",
    dialogue: "“妾身红颜飘零，蒙使君不弃，愿借倾城月色化干戈助大业！”",
    conditions: {
      minStars: 4,
      silverCost: 80,
      goldIngotsCost: 10
    }
  },
  jiling: {
    id: "jiling",
    name: "上将纪灵",
    title: "三尖两刃 · 勇冠淮南",
    avatar: "assets/generals/jiling_128.webp",
    capturedInChapter: [5],
    desc: "淮南第一大将，五十斤三尖两刃刀大开大合，击退重骑兵与步兵战阵！",
    dialogue: "“三尖两刃刀甘拜下风！纪灵愿追随明主！”",
    conditions: {
      minStars: 10,
      copperCost: 700,
      silverCost: 120
    }
  },
  dongzhuo: {
    id: "dongzhuo",
    name: "西凉董卓",
    title: "西凉魔王 · 倒行逆施",
    avatar: "assets/generals/dongzhuo_128.webp",
    capturedInChapter: [6],
    desc: "西凉重铠暴君，超厚血量绞肉战车，斩杀敌兵掠夺为自身临时护盾！",
    dialogue: "“本相虽败，豪气犹存！使君果有雄才，卓愿率西凉铁甲听令！”",
    conditions: {
      minStars: 12,
      silverCost: 260,
      goldIngotsCost: 25
    }
  },
  lvbu: {
    id: "lvbu",
    name: "战神吕布",
    title: "天下无双 · 飞将吕奉先",
    avatar: "assets/generals/lvbu_128.png",
    capturedInChapter: [2, 6],
    desc: "天下第一武将，手持方天画戟，残血狂暴霸体，方天乱舞范围横扫！",
    dialogue: "“方天画戟重归鞘，天下谁人是英雄！主公若不弃，布愿效犬马之劳！”",
    conditions: {
      minStars: 6,
      silverCost: 260,
      goldIngotsCost: 30
    }
  },
  yanliang: {
    id: "yanliang",
    name: "名将颜良",
    title: "大戟破阵 · 勇冠河北",
    avatar: "assets/generals/yanliang_128.webp",
    capturedInChapter: [7],
    desc: "河北四庭柱之首，手持重型长钺狂暴横扫，对前排坚盾兵种高额破防！",
    dialogue: "“河北名将颜良在此，败军之将愿执大戟随使君冲锋陷阵！”",
    conditions: {
      minStars: 14,
      silverCost: 220,
      goldIngotsCost: 15
    }
  },
  wenchou: {
    id: "wenchou",
    name: "名将文丑",
    title: "铁骑狂突 · 威震延津",
    avatar: "assets/generals/wenchou_128.webp",
    capturedInChapter: [8],
    desc: "河北无双悍将，策马执矛连续冲刺穿阵，强力击退沿途敌军！",
    dialogue: "“文丑愿与颜良兄长一同归降，誓死效忠主公！”",
    conditions: {
      minStars: 16,
      silverCost: 220,
      goldIngotsCost: 15
    }
  },
  yuanshao: {
    id: "yuanshao",
    name: "本初袁绍",
    title: "四世三公 · 河北盟主",
    avatar: "assets/generals/yuanshao_128.webp",
    capturedInChapter: [8],
    desc: "十八路诸侯盟主，手持思召宝剑，开局赋予己方弓手超远射程压制！",
    dialogue: "“四世三公名门之后，今日方知玄德真英雄也！绍愿同心共扶汉室！”",
    conditions: {
      minStars: 16,
      silverCost: 300,
      goldIngotsCost: 30
    }
  },
  zhangren: {
    id: "zhangren",
    name: "忠节张任",
    title: "落凤神射 · 忠勇无双",
    avatar: "assets/generals/zhangren_128.webp",
    capturedInChapter: [12],
    desc: "西川名将，落凤坡设伏铁胎重弩连射，对骑兵单位造成双倍伤害！",
    dialogue: "“忠臣感使君厚德！张任愿保益州太平，为天下苍生尽忠！”",
    conditions: {
      minStars: 22,
      silverCost: 240,
      goldIngotsCost: 15
    }
  },
  menghuo: {
    id: "menghuo",
    name: "蛮王孟获",
    title: "南蛮大王 · 百兽统御",
    avatar: "assets/generals/menghuo_128.webp",
    capturedInChapter: [16],
    desc: "南蛮蛮王，巨象冲撞横扫千军，自带藤甲护盾抵挡大量物理穿刺！",
    dialogue: "“丞相仁义七擒七纵，孟获心服口服！南中万民永世归附！”",
    conditions: {
      minStars: 30,
      silverCost: 300,
      goldIngotsCost: 25
    }
  }
};
