// 《吞食三国传》多槽位本地存档与影子备份管理器
import { generateShopStock, resolveEquipSlot } from './equipment.js?v=20260904_1';
import { normalizeHeroProgressRecord } from './hero-progression.js';

// 本地存档管理器 (支持多槽位存档、跨设备代码导出导入、名将装备武库与碎片升星)
export class SaveManager {
  static KEY_PREFIX = "zhimoujue_save_slot_";
  static ACTIVE_SLOT_KEY = "zhimoujue_active_slot";
  static LEGACY_KEY = "zhimoujue_save_v5";

  static getActiveSlot() {
    try {
      return parseInt(localStorage.getItem(SaveManager.ACTIVE_SLOT_KEY) || "1", 10) || 1;
    } catch (e) {
      return 1;
    }
  }

  static setActiveSlot(slotId) {
    try {
      localStorage.setItem(SaveManager.ACTIVE_SLOT_KEY, String(slotId));
    } catch (e) {}
  }

  static getSlotKey(slotId) {
    return `${SaveManager.KEY_PREFIX}${slotId}`;
  }

  static load(slotId = null) {
    const targetSlot = slotId || SaveManager.getActiveSlot();
    const slotKey = SaveManager.getSlotKey(targetSlot);
    const backupKey = `${slotKey}_backup`;
    let raw = null;
    let recoveredFromBackup = false;

    const tryParseSave = (str) => {
      if (!str) return null;
      const parsed = JSON.parse(str);
      return (parsed && typeof parsed === "object" && !Array.isArray(parsed)) ? parsed : null;
    };

    try {
      let item = localStorage.getItem(slotKey);
      // 兼容旧版单一存档：若槽位1为空但存在旧版存档，自动平滑迁移至槽位1
      if (!item && targetSlot === 1) {
        const legacy = localStorage.getItem(SaveManager.LEGACY_KEY);
        if (legacy) {
          item = legacy;
          localStorage.setItem(slotKey, legacy);
        }
      }
      raw = tryParseSave(item);
      if (!raw && item) {
        // 主档 JSON 损坏，尝试从影子备份恢复，绝不静默归零
        const backupRaw = tryParseSave(localStorage.getItem(backupKey));
        if (backupRaw) {
          raw = backupRaw;
          recoveredFromBackup = true;
          console.warn("主存档损坏，已从影子备份自动恢复！");
        } else {
          // 保留损坏原文以防误覆盖排查
          try { localStorage.setItem(`${slotKey}_corrupted`, item); } catch (err) {}
          console.warn("Load save failed: main save corrupted and no valid backup.");
        }
      }
    } catch (e) {
      console.warn("Load save failed:", e);
      try {
        raw = tryParseSave(localStorage.getItem(backupKey));
        if (raw) recoveredFromBackup = true;
      } catch (err) {}
    }

    const defaultStars = {};
    for (let i = 1; i <= 18; i++) defaultStars[i] = 0;

    const validFactions = ['shu', 'wei', 'wu', 'qun'];
    const currentFaction = validFactions.includes(raw?.currentFaction) ? raw.currentFaction : 'shu';
    const factionProgress = {
      shu: (raw?.factionProgress?.shu) || raw?.unlockedChapter || 1,
      wei: (raw?.factionProgress?.wei) || 1,
      wu: (raw?.factionProgress?.wu) || 1,
      qun: (raw?.factionProgress?.qun) || 1
    };

    const factionChapterStars = {
      shu: { ...defaultStars, ...(raw?.factionChapterStars?.shu || raw?.chapterStars || {}) },
      wei: { ...(raw?.factionChapterStars?.wei || {}) },
      wu: { ...(raw?.factionChapterStars?.wu || {}) },
      qun: { ...(raw?.factionChapterStars?.qun || {}) }
    };

    const hasExplicitRecruited = Boolean(raw && Array.isArray(raw.recruitedHeroes));
    let recruited = hasExplicitRecruited
      ? [...new Set(raw.recruitedHeroes.filter(id => typeof id === 'string'))]
      : ["liubei", "guanyu", "zhangfei"];

    let jailed = (raw?.jailedHeroes && Array.isArray(raw.jailedHeroes))
      ? [...new Set(raw.jailedHeroes.filter(id => typeof id === 'string' && !recruited.includes(id)))]
      : [];

    const hasExplicitSelected = Boolean(raw && Array.isArray(raw.selectedHeroes));
    let selected = hasExplicitSelected
      ? raw.selectedHeroes.filter(h => recruited.includes(h)).slice(0, 3)
      : recruited.slice(0, 3);
    if (!hasExplicitSelected && selected.length === 0 && recruited.length > 0) {
      selected = recruited.slice(0, 3);
    }

    const normalized = {
      schemaVersion: 2,
      slotId: targetSlot,
      currentFaction: currentFaction,
      factionProgress: factionProgress,
      factionChapterStars: factionChapterStars,
      unlockedChapter: factionProgress[currentFaction] || 1,
      chapterStars: factionChapterStars[currentFaction] || defaultStars,
      copper: (raw && typeof raw.copper === 'number' && !Number.isNaN(raw.copper)) ? Math.max(0, raw.copper) : 1000,
      silver: (raw && typeof raw.silver === 'number' && !Number.isNaN(raw.silver)) ? Math.max(0, raw.silver) : 400,
      goldIngots: (raw && typeof raw.goldIngots === 'number' && !Number.isNaN(raw.goldIngots)) ? Math.max(0, raw.goldIngots) : 50,
      maxEndlessWave: (raw && typeof raw.maxEndlessWave === 'number' && !Number.isNaN(raw.maxEndlessWave)) ? Math.max(0, raw.maxEndlessWave) : 0,
      pvpScore: (raw?.pvpScore && typeof raw.pvpScore === 'object')
        ? {
            p1: Math.max(0, Math.floor(Number(raw.pvpScore.p1) || 0)),
            p2: Math.max(0, Math.floor(Number(raw.pvpScore.p2) || 0))
          }
        : { p1: 0, p2: 0 },
      bossRaid: (raw?.bossRaid && typeof raw.bossRaid === 'object')
        ? {
            dailyDate: typeof raw.bossRaid.dailyDate === 'string' ? raw.bossRaid.dailyDate : '',
            dailyCleared: Array.isArray(raw.bossRaid.dailyCleared) ? [...new Set(raw.bossRaid.dailyCleared.filter(k => typeof k === 'string'))] : [],
            bestMult: (raw.bossRaid.bestMult && typeof raw.bossRaid.bestMult === 'object') ? { ...raw.bossRaid.bestMult } : {},
            totalWins: Math.max(0, Math.floor(Number(raw.bossRaid.totalWins) || 0))
          }
        : { dailyDate: '', dailyCleared: [], bestMult: {}, totalWins: 0 },
      englishProgress: (raw?.englishProgress && typeof raw.englishProgress === 'object')
        ? {
            mode: raw.englishProgress.mode === 'en_first' ? 'en_first' : 'bilingual',
            masteredWords: Array.isArray(raw.englishProgress.masteredWords)
              ? [...new Set(raw.englishProgress.masteredWords.filter(w => typeof w === 'string' && w.trim()))]
              : [],
            quizClearedChapters: Array.isArray(raw.englishProgress.quizClearedChapters)
              ? [...new Set(raw.englishProgress.quizClearedChapters.map(n => Number(n)).filter(n => n >= 1 && n <= 18))]
              : []
          }
        : { mode: 'bilingual', masteredWords: [], quizClearedChapters: [] },
      recruitedHeroes: recruited,
      jailedHeroes: jailed,
      selectedHeroes: selected,
      upgrades: {
        infantryHp: 0,
        archerPower: 0,
        economyRate: 12,
        bombPower: 0,
        castleHp: 0,
        copperWallHp: 0,
        towerDmg: false,
        superCharm: false,
        armyDodgeRank: 0,
        armyStunResistRank: 0,
        armyCritRank: 0,
        armyLifestealRank: 0,
        armyDefenseRank: 0,
        ...(raw?.upgrades && typeof raw.upgrades === 'object' ? raw.upgrades : {})
      },
      seals: (() => {
        const u = (raw?.upgrades && typeof raw.upgrades === 'object') ? raw.upgrades : {};
        const clampSeal = (n) => Math.max(0, Math.min(10, Math.floor(Number(n) || 0)));
        if (raw?.seals && typeof raw.seals === 'object' && !Array.isArray(raw.seals)) {
          return {
            huwei: clampSeal(raw.seals.huwei),
            shenshe: clampSeal(raw.seals.shenshe),
            xiaoqi: clampSeal(raw.seals.xiaoqi),
            qice: clampSeal(raw.seals.qice),
            jiancheng: clampSeal(raw.seals.jiancheng)
          };
        }
        // 无损迁移旧版 14 项神工坊科技等级 -> 5 枚三国杀将印
        return {
          huwei: clampSeal(Math.max(
            Math.ceil((u.infantryHp || 0) / 35),
            (u.armyDefenseRank || 0) * 2,
            (u.armyStunResistRank || 0) * 2
          )),
          shenshe: clampSeal(Math.max(
            Math.ceil((u.archerPower || 0) / 4),
            (u.armyCritRank || 0) * 2,
            u.towerDmg ? 3 : 0
          )),
          xiaoqi: clampSeal(Math.max(
            (u.armyDodgeRank || 0) * 2,
            (u.armyLifestealRank || 0) * 2
          )),
          qice: clampSeal(Math.max(
            Math.ceil(Math.max(0, (u.economyRate || 12) - 12) / 2),
            Math.ceil((u.bombPower || 0) / 35)
          )),
          jiancheng: clampSeal(Math.ceil(((u.castleHp || 0) + (u.copperWallHp || 0)) / 380))
        };
      })(),
      tavernStats: (raw?.tavernStats && typeof raw.tavernStats === 'object')
        ? {
            games: Math.max(0, Math.floor(Number(raw.tavernStats.games) || 0)),
            wins: Math.max(0, Math.floor(Number(raw.tavernStats.wins) || 0)),
            top4: Math.max(0, Math.floor(Number(raw.tavernStats.top4) || 0)),
            bestRank: Math.max(0, Math.floor(Number(raw.tavernStats.bestRank) || 0))
          }
        : { games: 0, wins: 0, top4: 0, bestRank: 0 },
      inventory: (raw?.inventory && typeof raw.inventory === 'object') ? raw.inventory : {
        jingtiejian: { star: 1 },
        mingguang_kai: { star: 1 },
        huangbiao_ma: { star: 1 }
      },
      shards: (raw?.shards && typeof raw.shards === 'object') ? raw.shards : {
        fangtian_huaji: 0,
        shoumian_kai: 0,
        chitu_ma: 0,
        qinglong_dao: 0
      },
      generalEquip: (() => {
        const src = (raw?.generalEquip && typeof raw.generalEquip === 'object' && !Array.isArray(raw.generalEquip))
          ? raw.generalEquip
          : { liubei: { weapon: "jingtiejian", armor: "mingguang_kai", mount_off: "huangbiao_ma", mount_def: null } };
        const migrated = {};
        Object.keys(src).forEach(hId => {
          const entry = (src[hId] && typeof src[hId] === 'object') ? src[hId] : {};
          const next = {
            weapon: entry.weapon || null,
            armor: entry.armor || null,
            mount_off: entry.mount_off || null,
            mount_def: entry.mount_def || null
          };
          // 无损迁移旧版单坐骑槽 mount -> -1进攻马 / +1防御马
          if (entry.mount) {
            const targetSlot = resolveEquipSlot(entry.mount);
            if ((targetSlot === 'mount_off' || targetSlot === 'mount_def') && !next[targetSlot]) {
              next[targetSlot] = entry.mount;
            }
          }
          migrated[hId] = next;
        });
        return migrated;
      })(),
      shopStock: (raw?.shopStock && Array.isArray(raw.shopStock) && raw.shopStock.length > 0) ? raw.shopStock : generateShopStock(),
      claimedStarChests: (raw?.claimedStarChests && Array.isArray(raw.claimedStarChests)) ? [...raw.claimedStarChests] : [],
      dailyCheckinClaims: (raw?.dailyCheckinClaims && typeof raw.dailyCheckinClaims === 'object')
        ? {
            date: typeof raw.dailyCheckinClaims.date === 'string' ? raw.dailyCheckinClaims.date : '',
            claimed: Array.isArray(raw.dailyCheckinClaims.claimed) ? [...new Set(raw.dailyCheckinClaims.claimed.filter(k => typeof k === 'string'))] : []
          }
        : { date: '', claimed: [] },
      heroProgress: (() => {
        const map = {};
        if (raw?.heroProgress && typeof raw.heroProgress === 'object' && !Array.isArray(raw.heroProgress)) {
          Object.keys(raw.heroProgress).forEach(hId => {
            map[hId] = normalizeHeroProgressRecord(raw.heroProgress[hId]);
          });
        }
        return map;
      })(),
      lastSavedTime: typeof raw?.lastSavedTime === 'string' ? raw.lastSavedTime : new Date().toLocaleTimeString(),
      saveTimestamp: typeof raw?.saveTimestamp === 'number' ? raw.saveTimestamp : Date.now()
    };

    if (recoveredFromBackup) {
      normalized._recoveredFromBackup = true;
    }
    return normalized;
  }

  static save(state, slotId = null) {
    const targetSlot = slotId || state.slotId || SaveManager.getActiveSlot();
    const slotKey = SaveManager.getSlotKey(targetSlot);
    const backupKey = `${slotKey}_backup`;
    try {
      // 在覆盖前将上一份合法主档保留为影子备份
      const prevRaw = localStorage.getItem(slotKey);
      if (prevRaw) {
        try {
          const parsedPrev = JSON.parse(prevRaw);
          if (parsedPrev && typeof parsedPrev === "object") {
            localStorage.setItem(backupKey, prevRaw);
          }
        } catch (err) {}
      }

      state.schemaVersion = 2;
      state.slotId = targetSlot;
      state.lastSavedTime = new Date().toLocaleTimeString();
      state.saveTimestamp = Date.now();
      if (state.factionProgress && state.currentFaction) {
        state.unlockedChapter = state.factionProgress[state.currentFaction] || 1;
      }
      if (state.factionChapterStars && state.currentFaction) {
        state.chapterStars = state.factionChapterStars[state.currentFaction] || {};
      }
      const serialized = JSON.stringify(state);
      localStorage.setItem(slotKey, serialized);
      // 冗余一份至旧 KEY 保障老版本逻辑
      if (targetSlot === 1) {
        localStorage.setItem(SaveManager.LEGACY_KEY, serialized);
      }
      const timeEl = document.getElementById("archive-last-autosave-time");
      if (timeEl) timeEl.textContent = `最后保存：${state.lastSavedTime}`;
    } catch (e) {
      console.warn("Save failed:", e);
      if (typeof window !== "undefined" && typeof window.showToast === "function") {
        window.showToast("⚠️ 浏览器本地存储写入失败或空间已满，请及时导出存档码备份！", "error");
      }
    }
  }

  static getSlotInfo(slotId) {
    try {
      let item = localStorage.getItem(SaveManager.getSlotKey(slotId));
      if (!item && slotId === 1) {
        item = localStorage.getItem(SaveManager.LEGACY_KEY);
      }
      if (!item) return null;
      const data = JSON.parse(item);
      let stars = 0;
      if (data.factionChapterStars) {
        Object.values(data.factionChapterStars).forEach(fObj => {
          if (fObj) Object.values(fObj).forEach(s => stars += (s || 0));
        });
      } else if (data.chapterStars) {
        Object.values(data.chapterStars).forEach(s => stars += (s || 0));
      }
      return {
        slotId,
        exists: true,
        currentFaction: data.currentFaction || 'shu',
        chapter: data.unlockedChapter || 1,
        stars,
        copper: data.copper || 0,
        silver: data.silver || 0,
        goldIngots: data.goldIngots || 0,
        lastSavedTime: data.lastSavedTime || "未知时间"
      };
    } catch (e) {
      return null;
    }
  }

  static clearSlot(slotId) {
    try {
      const slotKey = SaveManager.getSlotKey(slotId);
      localStorage.removeItem(slotKey);
      localStorage.removeItem(`${slotKey}_backup`);
      localStorage.removeItem(`${slotKey}_corrupted`);
      if (slotId === 1) localStorage.removeItem(SaveManager.LEGACY_KEY);
    } catch (e) {}
  }

  static exportSaveCode(slotId = null) {
    const targetSlot = slotId || SaveManager.getActiveSlot();
    const data = SaveManager.load(targetSlot);
    return btoa(encodeURIComponent(JSON.stringify(data)));
  }

  static importSaveCode(codeStr, targetSlot = null) {
    try {
      const jsonStr = decodeURIComponent(atob(codeStr.trim()));
      const data = JSON.parse(jsonStr);
      if (!data || typeof data !== "object" || Array.isArray(data)) throw new Error("无效存档格式");
      const slot = targetSlot || SaveManager.getActiveSlot();
      data.slotId = slot;
      SaveManager.save(data, slot);
      return SaveManager.load(slot);
    } catch (e) {
      throw new Error("存档代码解析失败，请检查是否完整复制！");
    }
  }
}
