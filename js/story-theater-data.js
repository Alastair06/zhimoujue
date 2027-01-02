// 《三国英雄传》全屏演义剧场场景配置库 (蜀汉传 18 章精配 · 魏吴群自动适配)

export const SHU_THEATER_SCENES = {
  1: {
    time: "公元184年 春",
    location: "涿郡 · 桃园",
    sceneTheme: "peach_garden",
    choices: [
      {
        id: "protect_villagers",
        title: "护民结阵",
        icon: "🛡️",
        effectLabel: "开局增援 2 名坚盾步兵",
        effect: { spawnUnits: [{ type: "infantry", count: 2, shield: 40 }] }
      },
      {
        id: "vanguard_charge",
        title: "义兵先登",
        icon: "⚔️",
        effectLabel: "全军攻击 +15%",
        effect: { atkBonus: 0.15 }
      }
    ]
  },
  2: {
    time: "公元190年 夏",
    location: "虎牢关前",
    sceneTheme: "hulao_pass",
    choices: [
      {
        id: "flank_cavalry",
        title: "铁骑掠阵",
        icon: "🐎",
        effectLabel: "开局增援 1 名骑兵 · 铜钱 +50",
        effect: { spawnUnits: [{ type: "cavalry", count: 1 }], gold: 50 }
      },
      {
        id: "steady_shield",
        title: "三英固守",
        icon: "🛡️",
        effectLabel: "城防 +400 · 全军防御 +8",
        effect: { castleHp: 400, defBonus: 8 }
      }
    ]
  },
  3: {
    time: "公元193年 冬",
    location: "北海城下",
    sceneTheme: "beihai_snow",
    choices: [
      {
        id: "volley_relief",
        title: "强弩解围",
        icon: "🏹",
        effectLabel: "开局增援 2 名弓手",
        effect: { spawnUnits: [{ type: "archer", count: 2 }] }
      },
      {
        id: "grain_aid",
        title: "借粮抚众",
        icon: "💰",
        effectLabel: "开局军饷 +120",
        effect: { gold: 120 }
      }
    ]
  },
  4: {
    time: "公元194年 夏",
    location: "徐州城郭",
    sceneTheme: "xuzhou_wall",
    choices: [
      {
        id: "fortify_xuzhou",
        title: "加固城墙",
        icon: "🏰",
        effectLabel: "城防 +600 · 防御 +6",
        effect: { castleHp: 600, defBonus: 6 }
      },
      {
        id: "rally_militia",
        title: "募民守城",
        icon: "🛡️",
        effectLabel: "开局增援 3 名步兵",
        effect: { spawnUnits: [{ type: "infantry", count: 3 }] }
      }
    ]
  },
  5: {
    time: "公元196年 秋",
    location: "小沛辕门",
    sceneTheme: "xiaopei_gate",
    choices: [
      {
        id: "arrow_truce",
        title: "严阵戒备",
        icon: "🏹",
        effectLabel: "全军攻击 +12% · 增援 1 弓手",
        effect: { atkBonus: 0.12, spawnUnits: [{ type: "archer", count: 1 }] }
      },
      {
        id: "diplomatic_gold",
        title: "厚礼周旋",
        icon: "💰",
        effectLabel: "军饷 +140 · 城防 +250",
        effect: { gold: 140, castleHp: 250 }
      }
    ]
  },
  6: {
    time: "公元199年 冬",
    location: "下邳 · 白门楼",
    sceneTheme: "xiapi_flood",
    choices: [
      {
        id: "flood_breach",
        title: "决水淹城",
        icon: "🌊",
        effectLabel: "敌营开局受损 350",
        effect: { enemyCastleDmg: 350 }
      },
      {
        id: "siege_engine",
        title: "重炮攻坚",
        icon: "🚜",
        effectLabel: "开局增援 1 架投石车",
        effect: { spawnUnits: [{ type: "catapult", count: 1 }] }
      }
    ]
  },
  7: {
    time: "公元200年 春",
    location: "白马坡前",
    sceneTheme: "hulao_pass",
    choices: [
      {
        id: "solo_duel",
        title: "单骑突阵",
        icon: "⚔️",
        effectLabel: "全军攻击 +18%",
        effect: { atkBonus: 0.18 }
      },
      {
        id: "swift_riders",
        title: "轻骑先登",
        icon: "🐎",
        effectLabel: "开局增援 2 名骑兵",
        effect: { spawnUnits: [{ type: "cavalry", count: 2 }] }
      }
    ]
  },
  8: {
    time: "公元200年 夏",
    location: "延津渡口",
    sceneTheme: "xiapi_flood",
    choices: [
      {
        id: "lure_supplies",
        title: "辎重诱敌",
        icon: "💰",
        effectLabel: "军饷 +150 · 敌营受损 200",
        effect: { gold: 150, enemyCastleDmg: 200 }
      },
      {
        id: "river_ambush",
        title: "渡口设伏",
        icon: "🏹",
        effectLabel: "开局增援 2 弓手 · 1 步兵",
        effect: { spawnUnits: [{ type: "archer", count: 2 }, { type: "infantry", count: 1 }] }
      }
    ]
  },
  9: {
    time: "公元207年 冬",
    location: "隆中草庐",
    sceneTheme: "longzhong_snow",
    choices: [
      {
        id: "fire_bowang",
        title: "博望伏火",
        icon: "🔥",
        effectLabel: "敌营受损 400 · 军饷 +80",
        effect: { enemyCastleDmg: 400, gold: 80 }
      },
      {
        id: "eight_formation",
        title: "八阵初演",
        icon: "🛡️",
        effectLabel: "全军防御 +10 · 城防 +350",
        effect: { defBonus: 10, castleHp: 350 }
      }
    ]
  },
  10: {
    time: "公元208年 秋",
    location: "当阳 · 长坂坡",
    sceneTheme: "changban_dust",
    choices: [
      {
        id: "escort_lord",
        title: "死战护主",
        icon: "🛡️",
        effectLabel: "城防 +650 · 步兵援军 +2",
        effect: { castleHp: 650, spawnUnits: [{ type: "infantry", count: 2, shield: 60 }] }
      },
      {
        id: "bridge_roar",
        title: "怒吼断桥",
        icon: "⚔️",
        effectLabel: "全军攻击 +16% · 骑兵 +1",
        effect: { atkBonus: 0.16, spawnUnits: [{ type: "cavalry", count: 1 }] }
      }
    ]
  },
  11: {
    time: "公元208年 冬",
    location: "赤壁江岸",
    sceneTheme: "chibi_fire",
    choices: [
      {
        id: "east_wind_fire",
        title: "借风纵火",
        icon: "🔥",
        effectLabel: "敌营重创 550 · 军饷 +100",
        effect: { enemyCastleDmg: 550, gold: 100 }
      },
      {
        id: "chain_defense",
        title: "连环守阵",
        icon: "🛡️",
        effectLabel: "城防 +500 · 全军防御 +10",
        effect: { castleHp: 500, defBonus: 10 }
      }
    ]
  },
  12: {
    time: "公元214年 夏",
    location: "西川 · 雒城",
    sceneTheme: "hulao_pass",
    choices: [
      {
        id: "siege_luocheng",
        title: "炮震险关",
        icon: "🚜",
        effectLabel: "开局增援 1 架投石车 · 攻击 +10%",
        effect: { spawnUnits: [{ type: "catapult", count: 1 }], atkBonus: 0.1 }
      },
      {
        id: "steady_advance",
        title: "稳扎稳打",
        icon: "💰",
        effectLabel: "军饷 +160 · 步兵 +2",
        effect: { gold: 160, spawnUnits: [{ type: "infantry", count: 2 }] }
      }
    ]
  },
  13: {
    time: "公元219年 春",
    location: "汉中 · 定军山",
    sceneTheme: "changban_dust",
    choices: [
      {
        id: "high_ground",
        title: "居高俯击",
        icon: "🏹",
        effectLabel: "全军攻击 +20%",
        effect: { atkBonus: 0.2 }
      },
      {
        id: "rush_camp",
        title: "猛冲敌垒",
        icon: "🐎",
        effectLabel: "开局增援 2 名骑兵 · 敌营 -250",
        effect: { spawnUnits: [{ type: "cavalry", count: 2 }], enemyCastleDmg: 250 }
      }
    ]
  },
  14: {
    time: "公元219年 秋",
    location: "襄樊 · 汉水",
    sceneTheme: "xiapi_flood",
    choices: [
      {
        id: "han_flood",
        title: "秋雨蓄水",
        icon: "🌊",
        effectLabel: "敌营开局受损 600",
        effect: { enemyCastleDmg: 600 }
      },
      {
        id: "guard_dike",
        title: "整军备战",
        icon: "🛡️",
        effectLabel: "城防 +550 · 军饷 +120",
        effect: { castleHp: 550, gold: 120 }
      }
    ]
  },
  15: {
    time: "公元222年 夏",
    location: "夷陵 · 白帝城",
    sceneTheme: "chibi_fire",
    choices: [
      {
        id: "douse_embers",
        title: "结营防火",
        icon: "🛡️",
        effectLabel: "全军防御 +12 · 城防 +600",
        effect: { defBonus: 12, castleHp: 600 }
      },
      {
        id: "last_charge",
        title: "誓死反击",
        icon: "⚔️",
        effectLabel: "全军攻击 +18% · 骑兵 +1",
        effect: { atkBonus: 0.18, spawnUnits: [{ type: "cavalry", count: 1 }] }
      }
    ]
  },
  16: {
    time: "公元225年 秋",
    location: "南中 · 瘴林",
    sceneTheme: "peach_garden",
    choices: [
      {
        id: "win_hearts",
        title: "攻心为上",
        icon: "💰",
        effectLabel: "军饷 +180 · 步兵 +2",
        effect: { gold: 180, spawnUnits: [{ type: "infantry", count: 2 }] }
      },
      {
        id: "rattan_fire",
        title: "火破藤甲",
        icon: "🔥",
        effectLabel: "敌营受损 500 · 弓手 +2",
        effect: { enemyCastleDmg: 500, spawnUnits: [{ type: "archer", count: 2 }] }
      }
    ]
  },
  17: {
    time: "公元228年 春",
    location: "祁山古道",
    sceneTheme: "beihai_snow",
    choices: [
      {
        id: "northern_push",
        title: "全军北伐",
        icon: "⚔️",
        effectLabel: "全军攻击 +18% · 投石车 +1",
        effect: { atkBonus: 0.18, spawnUnits: [{ type: "catapult", count: 1 }] }
      },
      {
        id: "wooden_ox",
        title: "木牛流马",
        icon: "💰",
        effectLabel: "军饷 +200 · 城防 +400",
        effect: { gold: 200, castleHp: 400 }
      }
    ]
  },
  18: {
    time: "公元234年 秋",
    location: "五丈原巅",
    sceneTheme: "wuzhang_autumn",
    choices: [
      {
        id: "seven_lamps",
        title: "七星续命",
        icon: "🕯️",
        effectLabel: "城防 +800 · 全军防御 +12",
        effect: { castleHp: 800, defBonus: 12 }
      },
      {
        id: "final_gambit",
        title: "秋风绝阵",
        icon: "⚔️",
        effectLabel: "全军攻击 +22% · 骑兵 +2",
        effect: { atkBonus: 0.22, spawnUnits: [{ type: "cavalry", count: 2 }] }
      }
    ]
  }
};

function inferFallbackTheme(chapter) {
  const key = String(chapter?.battlefieldTheme || '').toLowerCase();
  const text = `${chapter?.name || ''} ${chapter?.title || ''} ${chapter?.subtitle || ''}`;
  if (key.includes('snow') || text.includes('雪') || text.includes('冰') || text.includes('北')) return 'beihai_snow';
  if (key.includes('fire') || key.includes('volcano') || text.includes('火') || text.includes('赤壁') || text.includes('夷陵')) return 'chibi_fire';
  if (text.includes('水') || text.includes('江') || text.includes('渡') || text.includes('濡须')) return 'xiapi_flood';
  if (text.includes('桃') || text.includes('春') || text.includes('南中')) return 'peach_garden';
  if (text.includes('秋') || text.includes('五丈原') || text.includes('合肥')) return 'wuzhang_autumn';
  if (text.includes('关') || text.includes('山') || text.includes('定军')) return 'hulao_pass';
  return 'xuzhou_wall';
}

export function getTheaterSceneMeta(chapter, faction = 'shu') {
  if (faction === 'shu' && chapter && SHU_THEATER_SCENES[chapter.id]) {
    return SHU_THEATER_SCENES[chapter.id];
  }
  const sub = String(chapter?.subtitle || '');
  const parts = sub.split('·').map(s => s.trim()).filter(Boolean);
  const yearMatch = sub.match(/公元\s*\d+\s*年[^\s·]*/);
  return {
    time: yearMatch ? yearMatch[0].replace(/\s+/g, '') : (parts[0] || '汉末乱世'),
    location: chapter?.name || '烽火前线',
    sceneTheme: inferFallbackTheme(chapter),
    choices: null
  };
}
