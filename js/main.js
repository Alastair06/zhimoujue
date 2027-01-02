import { BattleWorld } from './game-engine.js?v=20261003_1';
import { sound } from './audio.js?v=20260904_1';
import { StoryManager, STORY_CHAPTERS, FACTION_CAMPAIGNS, FACTION_INFOS, GENERALS_ARCHIVE } from './story.js?v=20261002_1';
import { 
  EQUIPMENT_DATABASE, 
  STAR_UPGRADE_COSTS, 
  SYNTHESIS_SHARD_COST,
  getEquipmentData, 
  calculateHeroEquipBonuses, 
  generateShopStock 
} from './equipment.js?v=20260904_1';
import { 
  CAMP_META, 
  HERO_CAMP_MAP, 
  calculateActiveSynergies, 
  aggregateSynergyBuffs 
} from './synergy.js?v=20261001_1';
import {
  MAX_HERO_LEVEL,
  PROMOTE_T1_LEVEL,
  PROMOTE_T2_LEVEL,
  getHeroGrowthBonuses,
  grantHeroExp,
  normalizeHeroProgressRecord,
  getPromoteRequirement,
  tryPromoteHero
} from './hero-progression.js';

// 全局 40 大名将元数据表 (四大阵营各10人，支持战前编队选择至多 3 人，严格单实例上阵)
import {
  HERO_META,
  MILITARY_RANKS,
  getMilitaryRank,
  FACTION_STAR_CHESTS,
  GENERAL_SEALS_CONFIG,
  getSealUpgradeCost
} from './ui-meta.js';
import {
  getTavernUnitMeta,
  getTavernSpellMeta,
  getTavernRoleMeta,
  getTavernFactionMeta,
  getTavernDifficultyMeta
} from './tavern-data.js';
import {
  TavernMatchState
} from './tavern-engine.js';
import { SaveManager } from './save-manager.js';
import { sgsSync, getLocalDateStr } from './sgs-sync.js';
import { SgsHandManager, SGS_CARDS, COUNTERABLE_PVP_CARDS } from './sgs-cards.js';
import {
  BOSS_RAID_LANDLORDS,
  BOSS_RAID_MULTIPLIERS,
  getBossRaidLandlord,
  getBossRaidMultiplier,
  getLocalDateKey
} from './boss-raid-data.js';
import {
  ENDLESS_RELIC_SLOTS,
  TIER_META,
  createEmptyEndlessLoadout,
  rollEndlessDraftChoices,
  applyEndlessRelicPick,
  aggregateEndlessRelics,
  flattenEndlessLoadout,
  getEndlessRelicById
} from './endless-relics.js';
import {
  getAllStoryEnglishWords,
  TOTAL_STORY_ENGLISH_WORDS,
  speakEnglishText
} from './story-english-data.js';
import { SGS_BY_HERO_ID } from './sgs-generals-data.js';
import {
  getFactionStyle,
  clearFactionClasses,
  applyFactionClasses,
  renderSgsTopBarHtml,
  renderSgsSkillChipsHtml,
  renderSgsSkillCardsHtml,
  hydrateSgsPortrait
} from './sgs-card-ui.js';
export { HERO_META, MILITARY_RANKS, getMilitaryRank, FACTION_STAR_CHESTS, SaveManager, sgsSync, SGS_CARDS };

// 全局悬浮 Toast 提示体系
export function showToast(msg, type = "success") {
  const container = document.getElementById("game-toast-container");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = `game-toast ${type === 'error' ? 'toast-error' : (type === 'info' ? 'toast-info' : '')}`;
  const icon = type === 'error' ? '❌' : (type === 'info' ? 'ℹ️' : '✨');
  toast.innerHTML = `<span>${icon}</span><span>${msg}</span>`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateY(-16px) scale(0.9)";
    setTimeout(() => toast.remove(), 300);
  }, 2400);
}

if (typeof window !== 'undefined') window.showToast = showToast;


class PushWarGameApp {
  constructor() {
    this.canvas = document.getElementById("game-canvas");
    this.battle = new BattleWorld(this.canvas);
    this.story = new StoryManager();
    this._battleTimers = [];
    this.battleSpeed = 1;
    this.isBattlePaused = false;
    this._tickAccumulator = 0;
    this._lastFrameTime = 0;
    this._hudVals = {};

    // 战前铜钱军策投资状态
    this.prebattleInvest = {
      extraGold: false,
      fastFarm: false,
      startCatapult: false
    };

    // 挂载全局句柄，支持内联 HTML 快速调用
    window.gameApp = this;
    window.HERO_META = HERO_META;
    window.GENERALS_ARCHIVE = GENERALS_ARCHIVE;
    window.STORY_CHAPTERS = STORY_CHAPTERS;
    window.FACTION_CAMPAIGNS = FACTION_CAMPAIGNS;
    window.FACTION_INFOS = FACTION_INFOS;
    this.heroMeta = HERO_META;
    window.storyNext = (e) => {
      if (e) {
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
        if (typeof e.preventDefault === 'function') e.preventDefault();
      }
      sound.playCoin();
      this.story.nextStep();
    };
    window.storySkip = (e) => {
      if (e) {
        if (typeof e.stopPropagation === 'function') e.stopPropagation();
        if (typeof e.preventDefault === 'function') e.preventDefault();
      }
      this.story.skipDialog();
    };

    // 加载本地存档并按家庭打卡同步状态裁剪可出战名将
    this.saveData = SaveManager.load();
    this.currentFaction = this.saveData.currentFaction || 'shu';
    this.applySgsSyncToSaveData({ save: false });

    this.currentStageId = 1;
    this.currentEra = 1; // 当前选中的纪元: 1(1~6章), 2(7~14章), 3(15~18章)
    this.gameState = "idle"; // 'idle', 'story', 'battling', 'result'
    this.currentView = "title"; // 'title', 'map', 'battle', 'workshop', 'equipment', 'gallery'

    // 战局内铜钱即时经济
    this.gold = 220;
    this.goldRate = this.saveData.upgrades.economyRate || 12;

    this.enemyGold = 220;
    this.enemyGoldRate = 12;
    this.goldTimer = 0;
    this.aiHeroSpawned = false;
    this.aimMouseX = null;

    // 敌方智能出兵冷却与决策状态
    this.enemySpawnCooldownTimer = 0;
    this.enemyRotationIndex = 0;
    this.playerSpawnHistory = [];
    this.enemyTargetSpawnPlan = null;
    this.enemyPlanWaitTicks = 0;
    this.aiTacticCooldown = 0;

    // 📜 三十六计锦囊冷却时间与计时器
    this.stratagemCD = {
      meirenji: 0,
      zhuge_ult: 0,
      jinchan: 0,
      caochuan: 0,
      shengdong: 0,
      paizhuan: 0,
      yiyidailao: 0,
      qinzei: 0,
      chenhuo: 0,
      mantian: 0
    };
    this.bombCD = 0;
    this.bombMaxCD = 6;
    this.sgsHand = new SgsHandManager(3, 4000);
    this.pvpHands = {
      blue: new SgsHandManager(2, 5000),
      red: new SgsHandManager(2, 5000)
    };
    this.pvpConfig = {
      p1Heroes: ['guanyu', 'liubei'],
      p2Heroes: ['zhangfei', 'caocao'],
      terrain: 'random',
      handicap: false,
      activePicker: 'p1'
    };
    this.pvpPendingTricks = [];
    this._pvpHandDirtyKeys = { blue: ['', ''], red: ['', ''] };
    this.isBossRaidMode = false;
    this.isCoopRaidMode = false;
    this.coopP2Gold = 220;
    this.coopP2GoldRate = 12;
    this.bossRaidConfig = {
      mode: 'solo',
      bossId: 'shen_lvbu',
      mult: 1,
      p1Heroes: ['guanyu', 'liubei'],
      p2Heroes: ['zhangfei', 'caocao'],
      activePicker: 'p1'
    };
    this.raidState = {
      phase2Triggered: false,
      bahuTimerMs: 0,
      bossRespawnTimerMs: 0,
      tongzhouCooldownMs: 0,
      castleEmergencyTriggered: false
    };
    this.raidPendingTricks = [];
    this.endlessLoadout = createEmptyEndlessLoadout();
    this.endlessRelicBuffs = aggregateEndlessRelics(this.endlessLoadout);
    this.isEndlessDraftOpen = false;
    this.endlessDraftState = null;
    this.wordbookEraFilter = 'all';
    if (!this.saveData.englishProgress || typeof this.saveData.englishProgress !== 'object') {
      this.saveData.englishProgress = { mode: 'bilingual', masteredWords: [], quizClearedChapters: [] };
    }
    this.story.englishMode = this.saveData.englishProgress.mode || 'bilingual';
    this.story.onEnglishModeChange = (mode) => {
      this.saveData.englishProgress.mode = mode;
      SaveManager.save(this.saveData);
    };
    this.story.onWordMastered = (word) => this.recordMasteredEnglishWord(word);
    this.story.onQuizSolved = (chapterId, word) => this.recordEnglishQuizCleared(chapterId, word);
    this.tacticalWindow = null;
    this._sgsHandDirtyKeys = ['', '', ''];
    if (this.battle) {
      this.battle.onGoldDelta = (delta) => {
        this.gold = Math.max(0, Math.round(this.gold + delta));
      };
      this.battle.onHandRefillBoost = (ms) => {
        this.sgsHand.speedupRefill(ms);
      };
      this.battle.onRescueWindowTrigger = (hero) => this.tryOpenRescueWindow(hero);
      this.battle.onNullifyWindowTrigger = (evt) => this.tryOpenNullifyWindow(evt);
    }

    this.stratagemMaxCD = {
      meirenji: 30,
      zhuge_ult: 45,
      jinchan: 35,
      caochuan: 30,
      shengdong: 28,
      paizhuan: 22,
      yiyidailao: 25,
      qinzei: 40,
      chenhuo: 25,
      mantian: 35
    };

    this.stratagemCost = {
      meirenji: 110,
      zhuge_ult: 150,
      jinchan: 120,
      caochuan: 80,
      shengdong: 100,
      paizhuan: 95,
      yiyidailao: 90,
      qinzei: 130,
      chenhuo: 85,
      mantian: 100
    };

    // 军资武库交互状态
    this.selectedHeroForEquip = "guanyu";
    this.selectedEquipForForge = "fangtian_huaji";
    this.pickingSlot = null;
    this.currentArmoryTab = "heroes"; // heroes | forge | shop
    this.pendingRankPromotion = null;
  }

  init() {
    try { this.applyUpgradesToBattle(); } catch(e) { console.error(e); }
    try { this.bindGlobalEvents(); } catch(e) { console.error(e); }
    try { this.bindWorkshopEvents(); } catch(e) { console.error(e); }
    try { this.bindArmoryEvents(); } catch(e) { console.error(e); }
    try { this.bindTavernEvents(); } catch(e) { console.error(e); }
    try { this.bindStoryEvents(); } catch(e) { console.error(e); }
    try { this.bindGalleryEvents(); } catch(e) { console.error(e); }
    try { this.bindFactionTabs(); } catch(e) { console.error(e); }
    try { this.bindEraTabs(); } catch(e) { console.error(e); }
    try { this.bindArchiveEvents(); } catch(e) { console.error(e); }
    try { this.bindRankAndChestEvents(); } catch(e) { console.error(e); }
    try { this.bindPvPSetupEvents(); } catch(e) { console.error(e); }
    try { this.bindBossRaidEvents(); } catch(e) { console.error(e); }
    try { this.bindEndlessDraftEvents(); } catch(e) { console.error(e); }
    try { this.bindWordbookEvents(); } catch(e) { console.error(e); }

    this.switchView("title");
    this.updateCheckinNotifyUI();
    sgsSync.autoSyncOnStartup().then((res) => {
      if (res) this.refreshAfterSgsSyncChange();
    }).catch(() => {});

    // 自动补发保护：仅依据蜀汉进度，若已破蜀汉第2章虎牢关但武库暂无方天画戟，自动补发 1 星方天画戟入库并保存！
    const shuProg = this.saveData?.factionProgress?.shu || 1;
    if (this.saveData && shuProg >= 2 && (!this.saveData.inventory || !this.saveData.inventory["fangtian_huaji"])) {
      if (!this.saveData.inventory) this.saveData.inventory = {};
      this.saveData.inventory["fangtian_huaji"] = { star: 1 };
      SaveManager.save(this.saveData);
      setTimeout(() => {
        showToast("🎁 检测到主公已破虎牢关，战神神兵【方天画戟 (1星)】已补发入库！", "success");
      }, 1200);
    }

    if (this.saveData?._recoveredFromBackup) {
      delete this.saveData._recoveredFromBackup;
      setTimeout(() => {
        showToast("🛡️ 主存档检测到异常，已自动从影子备份恢复您的历史战绩！", "info");
      }, 800);
    }

    // 启动游戏定步长物理与渲染循环
    requestAnimationFrame((ts) => this.loop(ts));
  }

  getFactionChapters(faction = this.currentFaction) {
    return FACTION_CAMPAIGNS[faction] || FACTION_CAMPAIGNS.shu;
  }

  getCurrentChapterConfig(stageId, faction = this.currentFaction) {
    const list = this.getFactionChapters(faction);
    return list.find(c => c.id === stageId) || list[0];
  }

  bindFactionTabs() {
    ['shu', 'wei', 'wu', 'qun'].forEach(f => {
      document.getElementById(`btn-faction-${f}`)?.addEventListener("click", () => {
        if (this.currentFaction === f) return;
        this.currentFaction = f;
        this.saveData.currentFaction = f;
        this.currentEra = 1;
        sound.playCoin();
        SaveManager.save(this.saveData);
        this.renderCampaignMap();
      });
    });
  }

  bindEraTabs() {
    [1, 2, 3].forEach(era => {
      document.getElementById(`btn-era-${era}`)?.addEventListener("click", () => {
        this.currentEra = era;
        sound.playCoin();
        [1, 2, 3].forEach(e => {
          const tab = document.getElementById(`btn-era-${e}`);
          if (tab) {
            if (e === era) tab.classList.add("active");
            else tab.classList.remove("active");
          }
        });
        this.renderCampaignMap();
      });
    });
  }

  bindGalleryEvents() {
    // 图鉴交互已经在 renderGalleryView 中绑定动态事件
  }

  // 绑定军机总督府存档事件
  bindArchiveEvents() {
    this.bindSgsSyncEvents();
    // 打开弹窗入口
    document.getElementById("btn-menu-archive")?.addEventListener("click", () => this.openArchiveModal());
    document.getElementById("btn-map-to-archive")?.addEventListener("click", () => this.openArchiveModal());

    // 关闭弹窗
    document.getElementById("btn-archive-close")?.addEventListener("click", () => {
      document.getElementById("modal-archive-manager")?.classList.remove("open");
    });

    // 导出存档代码并复制
    document.getElementById("btn-archive-export")?.addEventListener("click", () => {
      try {
        const code = SaveManager.exportSaveCode();
        const area = document.getElementById("archive-code-area");
        if (area) area.value = code;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            showToast("📋 存档代码已成功复制到系统剪贴板！");
          }).catch(() => {
            showToast("📋 存档代码已生成，请长按文本框复制！");
          });
        } else {
          showToast("📋 存档代码已生成，请长按文本框复制！");
        }
      } catch (err) {
        showToast("导出存档失败：" + err.message, "error");
      }
    });

    // 导入存档代码
    document.getElementById("btn-archive-import")?.addEventListener("click", () => {
      const area = document.getElementById("archive-code-area");
      const code = area?.value?.trim();
      if (!code) {
        showToast("请先在文本框中粘贴存档代码！", "error");
        return;
      }
      try {
        const loaded = SaveManager.importSaveCode(code);
        this.saveData = loaded;
        this.currentFaction = this.saveData.currentFaction || 'shu';
        this.applyUpgradesToBattle();
        this.updateTitleScreen();
        this.renderCampaignMap();
        this.openArchiveModal();
        sound.playVictory();
        showToast("📥 存档代码恢复成功！已切换为主公进度！");
      } catch (err) {
        showToast("导入失败：代码格式无效或损坏！", "error");
      }
    });

    // 清空重置当前槽位
    document.getElementById("btn-archive-reset-all")?.addEventListener("click", () => {
      const activeSlot = SaveManager.getActiveSlot();
      if (confirm(`⚠️ 危险操作提示：\n\n确定要清空重置【存档位 ${activeSlot}】的全部进度吗？\n所有战役进度与装备将被归零，主公需重新启程！`)) {
        SaveManager.clearSlot(activeSlot);
        this.saveData = SaveManager.load(activeSlot);
        this.currentFaction = this.saveData.currentFaction || 'shu';
        this.applyUpgradesToBattle();
        this.updateTitleScreen();
        this.renderCampaignMap();
        this.renderArchiveSlots();
        sound.playDrum();
        showToast(`🔄 存档位 ${activeSlot} 已成功重置，恭迎主公再战天下！`);
      }
    });
  }

  openArchiveModal() {
    const modal = document.getElementById("modal-archive-manager");
    if (!modal) return;
    modal.classList.add("open");

    const curSlot = SaveManager.getActiveSlot();
    const tag = document.getElementById("archive-current-slot-tag");
    if (tag) tag.textContent = `存档位 ${curSlot}`;

    const timeEl = document.getElementById("archive-last-autosave-time");
    if (timeEl) timeEl.textContent = `最后保存：${this.saveData.lastSavedTime || "刚刚"}`;

    this.renderArchiveSlots();
  }

  renderArchiveSlots() {
    const listEl = document.getElementById("archive-slots-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const activeSlot = SaveManager.getActiveSlot();

    [1, 2, 3].forEach(slotId => {
      const info = SaveManager.getSlotInfo(slotId);
      const isActive = slotId === activeSlot;
      const card = document.createElement("div");
      card.className = `archive-slot-card ${isActive ? 'active-slot' : ''}`;

      let chapterTitle = "第 1 章 · 桃园结义";
      const slotFaction = info?.currentFaction || 'shu';
      const slotFactionList = FACTION_CAMPAIGNS[slotFaction] || FACTION_CAMPAIGNS.shu;
      if (info && info.chapter && slotFactionList[info.chapter - 1]) {
        chapterTitle = slotFactionList[info.chapter - 1].title;
      }

      card.innerHTML = `
        <div style="flex:1;">
          <div style="display:flex; align-items:center; gap:8px; margin-bottom:4px;">
            <strong style="color:#1e293b; font-size:1.05rem;">💾 存档位 ${slotId}</strong>
            ${isActive ? '<span class="slot-badge-active">当前活跃</span>' : ''}
          </div>
          ${info ? `
            <div style="font-size:0.9rem; color:#475569; margin-bottom:2px;">
              <span>🚩 进度：<strong>${chapterTitle}</strong></span>
              <span style="margin-left:10px; color:#d97706;">⭐ 战功: ${info.stars} / 132</span>
            </div>
            <div style="font-size:0.85rem; color:#64748b;">
              <span>🪙 ${info.copper}</span>
              <span style="margin-left:8px;">🥈 ${info.silver}</span>
              <span style="margin-left:8px;">💰 ${info.goldIngots}</span>
              <span style="margin-left:12px; color:#94a3b8;">🕒 ${info.lastSavedTime}</span>
            </div>
          ` : `
            <div style="font-size:0.85rem; color:#94a3b8; font-style:italic;">📭 空白未占用存档位</div>
          `}
        </div>
        <div style="display:flex; gap:8px; align-items:center;">
          ${!isActive && info ? `
            <button class="btn-archive-op btn-archive-load" data-action="load" data-slot="${slotId}">📂 载入此档</button>
          ` : ''}
          <button class="btn-archive-op btn-archive-save" data-action="save" data-slot="${slotId}">💾 覆盖保存</button>
          ${info ? `
            <button class="btn-archive-op btn-archive-delete" data-action="delete" data-slot="${slotId}">🗑️ 清空</button>
          ` : ''}
        </div>
      `;

      card.querySelector('[data-action="load"]')?.addEventListener("click", () => {
        SaveManager.setActiveSlot(slotId);
        this.saveData = SaveManager.load(slotId);
        this.currentFaction = this.saveData.currentFaction || 'shu';
        this.applyUpgradesToBattle();
        this.updateTitleScreen();
        this.renderCampaignMap();
        sound.playVictory();
        showToast(`📂 成功切换并载入【存档位 ${slotId}】！`);
        this.openArchiveModal();
      });

      card.querySelector('[data-action="save"]')?.addEventListener("click", () => {
        SaveManager.save(this.saveData, slotId);
        if (!isActive) SaveManager.setActiveSlot(slotId);
        sound.playCoin();
        showToast(`💾 进度已成功保存至【存档位 ${slotId}】！`);
        this.openArchiveModal();
      });

      card.querySelector('[data-action="delete"]')?.addEventListener("click", () => {
        if (confirm(`确定要清空【存档位 ${slotId}】的数据吗？`)) {
          SaveManager.clearSlot(slotId);
          if (slotId === activeSlot) {
            this.saveData = SaveManager.load(slotId);
            this.currentFaction = this.saveData.currentFaction || 'shu';
            this.applyUpgradesToBattle();
            this.updateTitleScreen();
            this.renderCampaignMap();
          }
          showToast(`🗑️ 存档位 ${slotId} 已清空！`);
          this.renderArchiveSlots();
        }
      });

      listEl.appendChild(card);
    });
  }

  // ================= 🏛️ 武庙官阶与章节星级宝箱交互方法 =================
  bindRankAndChestEvents() {
    document.getElementById("title-player-rank")?.addEventListener("click", () => this.openMilitaryRankModal());
    document.getElementById("btn-title-stars")?.addEventListener("click", () => this.openMilitaryRankModal());
    document.getElementById("btn-map-rank")?.addEventListener("click", () => this.openMilitaryRankModal());
    document.getElementById("btn-close-rank-modal")?.addEventListener("click", () => this.closeMilitaryRankModal());
    document.getElementById("btn-promo-confirm")?.addEventListener("click", () => this.closeRankPromotionModal());
    document.getElementById("btn-promo-close-corner")?.addEventListener("click", () => this.closeRankPromotionModal());
    document.getElementById("btn-chest-reward-confirm")?.addEventListener("click", () => this.closeChestRewardModal());
    document.getElementById("btn-chest-close-corner")?.addEventListener("click", () => this.closeChestRewardModal());

    // 点击遮罩背景关闭弹窗
    const promoModal = document.getElementById("modal-rank-promotion");
    promoModal?.addEventListener("click", (e) => {
      if (e.target === promoModal) this.closeRankPromotionModal();
    });
    const chestModal = document.getElementById("modal-star-chest-reward");
    chestModal?.addEventListener("click", (e) => {
      if (e.target === chestModal) this.closeChestRewardModal();
    });
    const rankModal = document.getElementById("modal-military-rank");
    rankModal?.addEventListener("click", (e) => {
      if (e.target === rankModal) this.closeMilitaryRankModal();
    });

    // 键盘 Esc / Enter 快捷操作
    window.addEventListener("keydown", (e) => {
      if (promoModal && !promoModal.classList.contains("hidden")) {
        if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          this.closeRankPromotionModal();
          return;
        }
      }
      if (chestModal && !chestModal.classList.contains("hidden")) {
        if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          this.closeChestRewardModal();
          return;
        }
      }
      if (rankModal && !rankModal.classList.contains("hidden")) {
        if (e.code === "Escape") {
          e.preventDefault();
          this.closeMilitaryRankModal();
          return;
        }
      }
    });
  }

  // 渲染当前势力章节满星宝箱行
  renderFactionStarChests() {
    const container = document.getElementById("faction-chest-row");
    if (!container) return;
    container.innerHTML = "";

    const faction = this.currentFaction || 'shu';
    const chests = FACTION_STAR_CHESTS[faction] || FACTION_STAR_CHESTS.shu;
    const currentFactionStars = (this.saveData.factionChapterStars && this.saveData.factionChapterStars[faction]) || {};
    let totalFactionStars = 0;
    Object.values(currentFactionStars).forEach(s => totalFactionStars += (s || 0));

    const claimedList = this.saveData.claimedStarChests || [];

    chests.forEach(chest => {
      const isClaimed = claimedList.includes(chest.id);
      const canClaim = !isClaimed && (totalFactionStars >= chest.stars);
      const progressRatio = Math.min(1.0, totalFactionStars / chest.stars);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = `star-chest-pill ${isClaimed ? 'claimed' : (canClaim ? 'can-claim' : '')}`;
      pill.title = `${chest.name} (${totalFactionStars}/${chest.stars}⭐) ${chest.desc || ''}`;
      pill.textContent = isClaimed ? `✓ ${chest.stars}⭐` : (canClaim ? `🎁 ${chest.stars}⭐` : `🔒 ${chest.stars}⭐`);

      if (canClaim) {
        pill.addEventListener("click", (e) => {
          e.stopPropagation();
          this.claimFactionStarChest(chest);
        });
      } else if (!isClaimed) {
        pill.addEventListener("click", (e) => {
          e.stopPropagation();
          showToast(`需 ${chest.stars}⭐（当前 ${totalFactionStars}⭐）`, "info");
        });
      }

      container.appendChild(pill);
    });
  }

  // 领取势力星级宝箱奖励
  claimFactionStarChest(chest) {
    if (!this.saveData.claimedStarChests) this.saveData.claimedStarChests = [];
    if (this.saveData.claimedStarChests.includes(chest.id)) return;

    this.saveData.claimedStarChests.push(chest.id);

    // 奖励发放
    this.saveData.copper = (this.saveData.copper || 0) + chest.copper;
    this.saveData.silver = (this.saveData.silver || 0) + chest.silver;
    this.saveData.goldIngots = (this.saveData.goldIngots || 0) + chest.goldIngots;

    let lootItems = [
      { icon: "🪙", text: `铜钱 +${chest.copper}` },
      { icon: "🥈", text: `白银 +${chest.silver}` },
      { icon: "💰", text: `元宝 +${chest.goldIngots}` }
    ];

    if (chest.equipReward) {
      const eq = EQUIPMENT_DATABASE.find(e => e.id === chest.equipReward) || EQUIPMENT_DATABASE[0];
      if (!this.saveData.inventory[chest.equipReward]) {
        this.saveData.inventory[chest.equipReward] = { star: 1 };
        lootItems.push({ icon: eq.icon || "⚔️", text: `宝器【${eq.name}】已造册入武库！`, isEpic: true });
      } else {
        const shards = 8;
        this.saveData.shards[chest.equipReward] = (this.saveData.shards[chest.equipReward] || 0) + shards;
        lootItems.push({ icon: "🧩", text: `【${eq.name}】锻造残卷 +${shards}！`, isEpic: true });
      }
    }

    if (chest.shardReward) {
      const eqId = chest.shardReward.equipId;
      const count = chest.shardReward.count;
      const eq = EQUIPMENT_DATABASE.find(e => e.id === eqId) || EQUIPMENT_DATABASE[0];
      this.saveData.shards[eqId] = (this.saveData.shards[eqId] || 0) + count;
      lootItems.push({ icon: "🧩", text: `【${eq.name}】兵符残印 +${count}！`, isEpic: true });
    }

    SaveManager.save(this.saveData);
    sound.playChestOpen();

    this.openChestRewardModal(chest.name, lootItems);
    this.renderCampaignMap();
  }

  openChestRewardModal(chestName, items) {
    const modal = document.getElementById("modal-star-chest-reward");
    if (!modal) return;
    const titleEl = document.getElementById("chest-reward-title");
    if (titleEl) titleEl.textContent = `【${chestName}】开匣犒赏！`;
    const grid = document.getElementById("chest-reward-items-grid");
    if (grid) {
      grid.innerHTML = items.map(item => `
        <div class="chest-item-pill ${item.isEpic ? 'item-epic' : ''}">
          <span style="font-size:1.3rem;">${item.icon}</span>
          <span>${item.text}</span>
        </div>
      `).join('');
    }
    modal.classList.remove("hidden");
  }

  closeChestRewardModal() {
    document.getElementById("modal-star-chest-reward")?.classList.add("hidden");
  }

  // 打开武庙官阶封侯录
  openMilitaryRankModal() {
    const modal = document.getElementById("modal-military-rank");
    if (!modal) return;
    sound.playCoin();

    const totalStars = this.calculateTotalStars();
    const { curRank, nextRank, progressRatio } = getMilitaryRank(totalStars);

    document.getElementById("cur-rank-emblem").textContent = curRank.icon;
    document.getElementById("cur-rank-title").textContent = curRank.name;
    document.getElementById("cur-rank-motto").textContent = `“${curRank.motto}”`;
    document.getElementById("cur-rank-perks").innerHTML = `
      <span class="rank-perk-badge">⚔️ 全军攻击 +${Math.round(curRank.atkBonus * 100)}%</span>
      <span class="rank-perk-badge">🛡️ 全军基础护甲 +${curRank.defBonus}</span>
    `;

    document.getElementById("rank-total-stars-val").textContent = totalStars;
    document.getElementById("rank-next-need-label").textContent = nextRank 
      ? `下一阶【${nextRank.name.split(' · ')[1] || nextRank.name}】需 ${nextRank.minStars}⭐` 
      : '已达天下兵马大将军最高极阶！';
    document.getElementById("rank-progress-bar-fill").style.width = `${Math.floor(progressRatio * 100)}%`;

    // 渲染天梯阶梯
    const ladderEl = document.getElementById("rank-ladder-scroll");
    if (ladderEl) {
      ladderEl.innerHTML = MILITARY_RANKS.map(r => {
        const isUnlocked = totalStars >= r.minStars;
        const isCurrent = curRank.rank === r.rank;
        return `
          <div class="rank-item-card ${isUnlocked ? 'unlocked' : ''} ${isCurrent ? 'current' : ''}">
            <div class="rank-item-left">
              <span class="rank-item-icon">${r.icon}</span>
              <div class="rank-item-info">
                <div class="rank-item-name">${r.name}</div>
                <div class="rank-item-perk">${r.buffDesc} · 解锁需 ${r.minStars}⭐</div>
              </div>
            </div>
            <div class="rank-item-status-tag ${isCurrent ? 'tag-cur' : (isUnlocked ? 'tag-done' : 'tag-lock')}">
              ${isCurrent ? '当前官职' : (isUnlocked ? '已受敕封 √' : '未解锁 🔒')}
            </div>
          </div>
        `;
      }).join('');
    }

    modal.classList.remove("hidden");
  }

  closeMilitaryRankModal() {
    document.getElementById("modal-military-rank")?.classList.add("hidden");
  }

  // 打开加官晋爵仪式弹窗
  openRankPromotionModal(newRank) {
    const modal = document.getElementById("modal-rank-promotion");
    if (!modal) return;
    sound.playRankUp();

    document.getElementById("promo-rank-icon").textContent = newRank.icon;
    document.getElementById("promo-rank-name").textContent = newRank.name;
    document.getElementById("promo-rank-motto").textContent = `“${newRank.motto}”`;
    document.getElementById("promo-rank-buff").innerHTML = `
      <span>⚔️ 全军攻击加成提升至: <strong>+${Math.round(newRank.atkBonus * 100)}%</strong></span>
      <span>🛡️ 全军基础护甲提升至: <strong>+${newRank.defBonus}</strong></span>
    `;

    modal.classList.remove("hidden");
  }

  closeRankPromotionModal() {
    document.getElementById("modal-rank-promotion")?.classList.add("hidden");
    this.updateTitleScreen();
    this.renderCampaignMap();
  }

  // 同步将印馆五大将印、旧档兼容加成与名将四槽神装到战场实例
  applyUpgradesToBattle() {
    const s = this.saveData.seals || { huwei: 0, shenshe: 0, xiaoqi: 0, qice: 0, jiancheng: 0 };
    const u = this.saveData.upgrades || {};

    this.battle.upgrades.infantryHp = Math.max((s.huwei || 0) * 35, u.infantryHp || 0);
    this.battle.upgrades.armyDefense = Math.max((s.huwei || 0) * 4, (u.armyDefenseRank || 0) * 8);
    this.battle.upgrades.stunResist = Math.max((s.huwei || 0) * 0.04, (u.armyStunResistRank || 0) * 0.08);

    this.battle.upgrades.archerPower = Math.max((s.shenshe || 0) * 4, u.archerPower || 0);
    this.battle.upgrades.critRate = Math.max((s.shenshe || 0) * 0.02, (u.armyCritRank || 0) * 0.035);
    this.battle.upgrades.towerDmg = ((s.shenshe || 0) >= 3) || Boolean(u.towerDmg);

    this.battle.upgrades.dodgeRate = Math.max((s.xiaoqi || 0) * 0.018, (u.armyDodgeRank || 0) * 0.03);
    this.battle.upgrades.lifestealRate = Math.max((s.xiaoqi || 0) * 0.018, (u.armyLifestealRank || 0) * 0.03);

    this.goldRate = Math.max(12 + (s.qice || 0) * 2, u.economyRate || 12);
    this.battle.upgrades.bombPower = Math.max((s.qice || 0) * 35, u.bombPower || 0);

    this.battle.upgrades.castleHp = Math.max((s.jiancheng || 0) * 380, (u.castleHp || 0) + (u.copperWallHp || 0));
    this.battle.upgrades.superCharm = Boolean(u.superCharm);

    // 遍历计算全 50 大名将当前穿戴四槽装备属性与等级转职成长
    this.battle.heroEquipBonuses = {};
    this.battle.heroGrowthBonuses = {};
    const heroProgressMap = this.saveData.heroProgress || {};
    Object.keys(HERO_META).forEach(hId => {
      const loadout = this.saveData.generalEquip[hId];
      this.battle.heroEquipBonuses[hId] = calculateHeroEquipBonuses(loadout, this.saveData.inventory);
      this.battle.heroGrowthBonuses[hId] = getHeroGrowthBonuses(hId, heroProgressMap[hId]);
    });
  }

  // 页面状态机切换
  switchView(viewName) {
    this.currentView = viewName;

    const views = {
      title: document.getElementById("view-title-screen"),
      map: document.getElementById("view-campaign-map"),
      battle: document.getElementById("view-battle-screen"),
      workshop: document.getElementById("view-workshop-screen"),
      armory: document.getElementById("view-armory-screen"),
      gallery: document.getElementById("view-gallery-screen"),
      tavern: document.getElementById("view-tavern-screen")
    };

    Object.keys(views).forEach(k => {
      if (views[k]) {
        if (k === viewName) views[k].classList.remove("hidden");
        else views[k].classList.add("hidden");
      }
    });

    if (viewName !== "tavern") {
      this.stopTavernCombatLoop?.();
    }

    if (viewName !== "battle") {
      this.isPvPMode = false;
      this.isBossRaidMode = false;
      this.isCoopRaidMode = false;
      this.isEndlessDraftOpen = false;
      this.endlessDraftState = null;
      document.getElementById('endless-draft-modal')?.classList.remove("open");
      document.getElementById('endless-relic-bar')?.classList.add("hidden");
      document.querySelector('.bottom-control-deck')?.classList.remove("hidden");
      const pvpDockEl = document.getElementById('pvp-control-dock');
      if (pvpDockEl) {
        pvpDockEl.classList.add("hidden");
        pvpDockEl.classList.remove("is-coop-mode");
      }
      document.getElementById('pvp-p1-dock-gold')?.classList.add("hidden");
      document.getElementById('pvp-p2-dock-gold')?.classList.add("hidden");
      const p1Tag = document.getElementById('pvp-p1-tag');
      const p2Tag = document.getElementById('pvp-p2-tag');
      const divTxt = document.getElementById('pvp-dock-divider-text');
      if (p1Tag) p1Tag.textContent = "P1 蓝方";
      if (p2Tag) p2Tag.textContent = "P2 红方";
      if (divTxt) divTxt.textContent = "VS";
    }

    if (viewName === "title") {
      this.updateTitleScreen();
    } else if (viewName === "map") {
      this.renderCampaignMap();
    } else if (viewName === "workshop") {
      this.renderWorkshopView();
    } else if (viewName === "armory") {
      this.renderArmoryView();
    } else if (viewName === "gallery") {
      this.renderGalleryView();
    } else if (viewName === "battle") {
      this.battle.resize();
    }
  }

  calculateTotalStars() {
    let totalStars = 0;
    if (this.saveData.factionChapterStars) {
      ['shu', 'wei', 'wu', 'qun'].forEach(f => {
        const fObj = this.saveData.factionChapterStars[f];
        if (fObj) Object.values(fObj).forEach(s => totalStars += (s || 0));
      });
    } else {
      Object.values(this.saveData.chapterStars || {}).forEach(s => totalStars += (s || 0));
    }
    return totalStars;
  }

  // 更新主菜单战绩与武庙官阶
  updateTitleScreen() {
    const totalStars = this.calculateTotalStars();
    const rankInfo = getMilitaryRank(totalStars);
    
    const starEl = document.getElementById("title-total-stars");
    if (starEl) starEl.textContent = totalStars;

    const copperEl = document.getElementById("title-total-copper");
    if (copperEl) copperEl.textContent = this.saveData.copper || 0;

    const silverEl = document.getElementById("title-total-silver");
    if (silverEl) silverEl.textContent = this.saveData.silver;

    const goldIngotEl = document.getElementById("title-total-gold-ingot");
    if (goldIngotEl) goldIngotEl.textContent = this.saveData.goldIngots;

    const rankEl = document.getElementById("title-player-rank");
    if (rankEl) {
      const shortRank = rankInfo.curRank.name.split(' · ')[1] || rankInfo.curRank.name;
      rankEl.textContent = shortRank;
      rankEl.title = `${rankInfo.curRank.name}\n${rankInfo.curRank.buffDesc}`;
    }

    this.updateBossRaidNotifyUI();
  }

  // 渲染战役世界大地图 (支持四大势力专属传记切换与纪元过滤)
  renderCampaignMap() {
    const grid = document.getElementById("campaign-chapters-grid");
    if (!grid) return;

    const totalStars = this.calculateTotalStars();
    const rankInfo = getMilitaryRank(totalStars);

    const mapRankIcon = document.getElementById("map-rank-icon");
    if (mapRankIcon) mapRankIcon.textContent = rankInfo.curRank.icon;
    const mapRankDisplay = document.getElementById("map-rank-display");
    if (mapRankDisplay) mapRankDisplay.textContent = rankInfo.curRank.name.split(' · ')[1] || rankInfo.curRank.name;
    const mapRankBtn = document.getElementById("btn-map-rank");
    if (mapRankBtn) mapRankBtn.title = `武庙官阶: ${rankInfo.curRank.name}\n${rankInfo.curRank.buffDesc}\n点击查看封侯录`;

    const mapCopperEl = document.getElementById("map-copper-display");
    if (mapCopperEl) mapCopperEl.textContent = this.saveData.copper || 0;

    document.getElementById("map-silver-display").textContent = this.saveData.silver;
    document.getElementById("map-gold-ingot-display").textContent = this.saveData.goldIngots;
    const bestTag = document.getElementById("map-endless-best-tag");
    if (bestTag) bestTag.textContent = `最佳: ${this.saveData.maxEndlessWave || 0}波`;
    this.updateMapWordbookCount();
    grid.innerHTML = "";

    // 渲染当前势力章节满星宝箱
    this.renderFactionStarChests();

    // 激活势力选项卡
    ['shu', 'wei', 'wu', 'qun'].forEach(f => {
      const btn = document.getElementById(`btn-faction-${f}`);
      if (btn) {
        if (f === this.currentFaction) btn.classList.add("active");
        else btn.classList.remove("active");
      }
    });

    // 更新势力横幅与誓词
    const factionMeta = FACTION_INFOS[this.currentFaction] || FACTION_INFOS.shu;
    const bannerEl = document.getElementById("faction-banner");
    if (bannerEl) bannerEl.style.background = factionMeta.bgGradient;
    const badgeEl = document.getElementById("faction-banner-badge");
    if (badgeEl) badgeEl.textContent = `${factionMeta.badge} · ${factionMeta.subtitle.split(' · ')[0]}`;
    const quoteEl = document.getElementById("faction-banner-quote");
    if (quoteEl) quoteEl.textContent = factionMeta.quote;
    const buffEl = document.getElementById("faction-banner-buff");
    if (buffEl) buffEl.textContent = `⚔️ ${factionMeta.buffDesc}`;

    const chapters = this.getFactionChapters();
    const currentProgress = (this.saveData.factionProgress && this.saveData.factionProgress[this.currentFaction]) || 1;
    const currentFactionStars = (this.saveData.factionChapterStars && this.saveData.factionChapterStars[this.currentFaction]) || {};
    let totalFactionStars = 0;
    Object.values(currentFactionStars).forEach(s => totalFactionStars += (s || 0));

    const progEl = document.getElementById("faction-progress-num");
    if (progEl) progEl.textContent = `${Math.min(currentProgress, chapters.length)}/${chapters.length}`;
    const starEl = document.getElementById("faction-stars-num");
    if (starEl) starEl.textContent = `${totalFactionStars}⭐`;

    const eraTabBar = document.getElementById("era-tab-bar");
    let displayChapters = chapters;
    if (this.currentFaction === 'shu') {
      if (eraTabBar) eraTabBar.style.display = "flex";
      displayChapters = chapters.filter(ch => ch.era === this.currentEra);
    } else {
      if (eraTabBar) eraTabBar.style.display = "none";
      displayChapters = chapters;
    }

    const CHAPTER_BOSS_DROP = {
      shu: {
        1: "jingtiejian", 2: "fangtian_huaji", 3: "baodiao_gong", 4: "tiebi_kai",
        5: "shuanggu_jian", 6: "shoumian_kai", 7: "qinglong_dao", 8: "dilu_ma",
        9: "longdan_qiang", 10: "zhangba_shemao", 11: "chitu_ma", 12: "zhanjin_qiang",
        13: "baodiao_gong", 14: "qinglong_dao", 15: "shoumian_kai", 16: "longdan_qiang",
        17: "tiebi_kai", 18: "yitian_jian"
      },
      wei: {
        1: "jingtiejian", 2: "tiebi_kai", 3: "fangtian_huaji", 4: "shoumian_kai",
        5: "qinglong_dao", 6: "baodiao_gong", 7: "zhanjin_qiang", 8: "dilu_ma",
        9: "yitian_jian"
      },
      wu: {
        1: "jingtiejian", 2: "baodiao_gong", 3: "tiebi_kai", 4: "shoumian_kai",
        5: "chitu_ma", 6: "longdan_qiang", 7: "shuanggu_jian", 8: "qinglong_dao",
        9: "yitian_jian"
      },
      qun: {
        1: "jingtiejian", 2: "tiebi_kai", 3: "fangtian_huaji", 4: "baodiao_gong",
        5: "shuanggu_jian", 6: "zhanjin_qiang", 7: "chitu_ma", 8: "yitian_jian"
      }
    };
    const factionDropMap = CHAPTER_BOSS_DROP[this.currentFaction] || CHAPTER_BOSS_DROP.shu;

    displayChapters.forEach(ch => {
      const isUnlocked = ch.id <= currentProgress;
      const stars = currentFactionStars[ch.id] || 0;

      let starStr = "";
      for (let i = 0; i < 3; i++) {
        starStr += i < stars ? "⭐" : "⚪";
      }

      const isThreeStars = (stars === 3);
      const card = document.createElement("div");
      card.className = `chapter-map-card ${isUnlocked ? '' : 'locked'} ${isThreeStars ? 'three-stars-cleared' : ''}`;
      const isAvatarImg = ch.enemyAvatar && (ch.enemyAvatar.endsWith('.png') || ch.enemyAvatar.includes('/'));
      const chapterAvatarHtml = isAvatarImg 
        ? `<img src="${ch.enemyAvatar}" class="chapter-avatar-pixel-img" alt="${ch.enemyName}" />` 
        : ch.enemyAvatar;

      const dropEquipId = factionDropMap[ch.id];
      const dropEquip = dropEquipId ? EQUIPMENT_DATABASE.find(e => e.id === dropEquipId) : null;
      const isEquipOwned = dropEquipId ? !!this.saveData.inventory[dropEquipId] : false;
      const dropHintText = dropEquip
        ? (isEquipOwned ? `${dropEquip.name} ×2-5` : dropEquip.name)
        : `🥈${ch.rewardSilver}`;

      const btnLabel = isUnlocked ? (stars > 0 ? '再战' : '出征') : '🔒';
      const shortName = (ch.title.split(" · ")[1] || ch.name || ch.title).trim();

      const volShort = ch.volumeTag ? (ch.volumeTag.split(" · ")[1] || "") : "";
      const chapterTagText = volShort ? `第${ch.id}章 · ${volShort}` : `第${ch.id}章`;
      card.innerHTML = `
        <div class="chapter-card-top">
          <div class="chapter-avatar">${chapterAvatarHtml}</div>
          <div class="chapter-card-info">
            <div class="chapter-num-tag">${chapterTagText}</div>
            <div class="chapter-name-title">${shortName}</div>
          </div>
        </div>
        <div class="chapter-stars-row">${starStr}</div>
        <div class="chapter-card-bottom">
          <span class="chapter-reward-tag" style="background:${isEquipOwned ? '#f0fdf4' : '#fffbeb'}; color:${isEquipOwned ? '#166534' : '#92400e'}; border:1px solid ${isEquipOwned ? '#bbf7d0' : '#fde68a'}; font-size:0.8125rem; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; max-width:165px;">
            ${dropHintText}
          </span>
          <button class="btn-enter-stage">${btnLabel}</button>
        </div>
      `;

      if (isUnlocked) {
        card.addEventListener("click", () => {
          sound.playCoin();
          this.openPreBattleModal(ch.id);
        });
      }

      grid.appendChild(card);
    });
  }

  // 打开战前军情布阵弹窗 (支持铜钱战前投资、战役目标展示与名将出征编队至多3人)
  openPreBattleModal(stageId) {
    this.currentStageId = stageId;
    let ch;
    if (stageId === 'endless') {
      const best = this.saveData.maxEndlessWave || 0;
      ch = {
        id: 'endless',
        title: "🏯 铜雀演武 · 终局试炼",
        subtitle: "车轮血战 · 抵御各路诸侯无穷狂潮！",
        enemyAvatar: "🏯",
        enemyName: "诸侯联军",
        castleHp: 3000,
        briefing: {
          enemyType: "三国诸侯精锐与四方名将",
          strategyTip: "每 3 波必出敌军绝世神将！请合理搭配 3 人羁绊与神兵全力坚守！"
        },
        objective: {
          type: "endless",
          label: "铜雀演武",
          desc: `抵御无尽敌潮！历史最佳纪录: ${best} 波`
        }
      };
    } else {
      ch = this.getCurrentChapterConfig(stageId);
    }

    const preTitleEl = document.getElementById("pre-stage-title");
    if (preTitleEl) preTitleEl.textContent = ch.title;
    const preSubEl = document.getElementById("pre-stage-sub");
    if (preSubEl) preSubEl.textContent = ch.subtitle;

    const preAvatarEl = document.getElementById("pre-stage-avatar");
    if (ch.enemyAvatar && (ch.enemyAvatar.endsWith('.png') || ch.enemyAvatar.includes('/'))) {
      preAvatarEl.innerHTML = `<img src="${ch.enemyAvatar}" class="pre-stage-avatar-pixel-img" alt="${ch.enemyName}" />`;
    } else {
      preAvatarEl.textContent = ch.enemyAvatar;
    }
    const preEnemyHpEl = document.getElementById("pre-enemy-hp-badge");
    if (preEnemyHpEl) preEnemyHpEl.textContent = stageId === 'endless' ? `最佳 ${this.saveData.maxEndlessWave || 0} 波` : `敌寨 ${ch.castleHp}`;
    const preEnemyTypesEl = document.getElementById("pre-enemy-types");
    if (preEnemyTypesEl) preEnemyTypesEl.textContent = ch.briefing.enemyType;
    const preTipEl = document.getElementById("pre-strategy-tip");
    if (preTipEl) preTipEl.textContent = ch.briefing.strategyTip;

    // 渲染战役多元目标与名将出征编队
    this.renderPreBattleObjectiveAndSquad(ch);

    // 渲染可用铜钱并绑定战前投资复选框
    const copperEl = document.getElementById("pre-invest-copper-display");
    if (copperEl) copperEl.textContent = this.saveData.copper;

    const chkGold = document.getElementById("chk-invest-gold");
    const chkFarm = document.getElementById("chk-invest-farm");
    const chkCatapult = document.getElementById("chk-invest-catapult");

    if (chkGold) chkGold.checked = this.prebattleInvest.extraGold;
    if (chkFarm) chkFarm.checked = this.prebattleInvest.fastFarm;
    if (chkCatapult) chkCatapult.checked = this.prebattleInvest.startCatapult;

    if (chkGold) chkGold.onchange = () => this.prebattleInvest.extraGold = chkGold.checked;
    if (chkFarm) chkFarm.onchange = () => this.prebattleInvest.fastFarm = chkFarm.checked;
    if (chkCatapult) chkCatapult.onchange = () => this.prebattleInvest.startCatapult = chkCatapult.checked;

    document.getElementById("prebattle-modal")?.classList.add("open");
  }

  // 渲染战役目标卡片与名将出征编队
  renderPreBattleObjectiveAndSquad(ch) {
    const obj = ch.objective || { type: "destroy_castle", label: "攻城破寨", desc: "击溃敌方要塞！" };

    const iconEl = document.getElementById("pre-obj-icon");
    const badgeEl = document.getElementById("pre-obj-badge");
    const titleEl = document.getElementById("pre-obj-title");
    const descEl = document.getElementById("pre-obj-desc");

    if (iconEl) {
      iconEl.textContent = obj.type === 'assassinate_boss' ? '🎯' : (obj.type === 'defend_time' ? '⏳' : '🏰');
    }
    if (badgeEl) {
      badgeEl.textContent = obj.label || "战役目标";
      badgeEl.style.background = obj.type === 'assassinate_boss' ? '#dc2626' : (obj.type === 'defend_time' ? '#d97706' : '#2563eb');
    }
    if (titleEl) titleEl.textContent = obj.label || "攻城破寨";
    if (descEl) descEl.textContent = obj.desc || "击溃敌方要塞！";

    this.renderPreBattleSquadUI();
  }

  // 将家庭打卡只读同步状态严格映射到可出战名将清单（零付费招募）
  applySgsSyncToSaveData(options = { save: true }) {
    const playableIds = sgsSync.getPlayableHeroIds();
    this.saveData.recruitedHeroes = playableIds;
    this.saveData.jailedHeroes = [];
    const prevSelected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
    let nextSelected = prevSelected.filter(id => playableIds.includes(id)).slice(0, 3);
    if (nextSelected.length === 0 && playableIds.length > 0) {
      nextSelected = playableIds.slice(0, 3);
    }
    this.saveData.selectedHeroes = nextSelected;
    if (options.save !== false) {
      SaveManager.save(this.saveData);
    }
    this.updateCheckinNotifyUI();
  }

  getTodayClaimedList() {
    const todayStr = getLocalDateStr();
    const rec = this.saveData.dailyCheckinClaims;
    if (!rec || rec.date !== todayStr) {
      return [];
    }
    return Array.isArray(rec.claimed) ? rec.claimed : [];
  }

  getDailyCheckinRewardDefs() {
    return [
      { key: 'sport', icon: '🏃', title: '运动', rewardText: '+300铜 +60银', apply: () => {
        this.saveData.copper = (this.saveData.copper || 0) + 300;
        this.saveData.silver = (this.saveData.silver || 0) + 60;
      }},
      { key: 'eng', icon: '📖', title: '英语', rewardText: '+300铜 +120经验', apply: () => {
        this.saveData.copper = (this.saveData.copper || 0) + 300;
        (this.saveData.selectedHeroes || []).forEach(hId => grantHeroExp(this.saveData, hId, 120, 0, 0));
      }},
      { key: 'math', icon: '📐', title: '数学', rewardText: '+80银 +4碎片', apply: () => {
        this.saveData.silver = (this.saveData.silver || 0) + 80;
        const pool = EQUIPMENT_DATABASE.filter(e => e && e.id);
        const pick = pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
        if (pick) {
          this.saveData.shards = this.saveData.shards || {};
          this.saveData.shards[pick.id] = (this.saveData.shards[pick.id] || 0) + 4;
          return `${pick.name}碎片 ×4`;
        }
        return '';
      }},
      { key: 'study', icon: '✍️', title: '共学', rewardText: '+250铜 +15元宝', apply: () => {
        this.saveData.copper = (this.saveData.copper || 0) + 250;
        this.saveData.goldIngots = (this.saveData.goldIngots || 0) + 15;
      }}
    ];
  }

  getClaimableCheckinKeys() {
    const today = sgsSync.getTodayKimiCheckin();
    const claimed = this.getTodayClaimedList();
    const keys = [];
    ['sport', 'eng', 'math', 'study'].forEach(k => {
      if (today[k] && !claimed.includes(k)) keys.push(k);
    });
    if (today.allDone && !claimed.includes('all')) keys.push('all');
    return keys;
  }

  claimCheckinReward(targetKey) {
    const todayStr = getLocalDateStr();
    const today = sgsSync.getTodayKimiCheckin();
    if (!this.saveData.dailyCheckinClaims || this.saveData.dailyCheckinClaims.date !== todayStr) {
      this.saveData.dailyCheckinClaims = { date: todayStr, claimed: [] };
    }
    const claimed = this.saveData.dailyCheckinClaims.claimed;
    const defs = this.getDailyCheckinRewardDefs();
    const toClaim = targetKey === 'ALL' ? this.getClaimableCheckinKeys() : [targetKey];
    let grantedCount = 0;
    const notes = [];

    toClaim.forEach(k => {
      if (claimed.includes(k)) return;
      if (k === 'all') {
        if (!today.allDone) return;
        this.saveData.goldIngots = (this.saveData.goldIngots || 0) + 20;
        (this.saveData.selectedHeroes || []).forEach(hId => grantHeroExp(this.saveData, hId, 150, 0, 0));
        claimed.push('all');
        grantedCount += 1;
        notes.push('全勤 +20元宝');
        return;
      }
      if (!today[k]) return;
      const def = defs.find(d => d.key === k);
      if (!def) return;
      const extra = def.apply();
      claimed.push(k);
      grantedCount += 1;
      notes.push(extra ? `${def.title}(${extra})` : def.title);
    });

    if (grantedCount === 0) return false;
    SaveManager.save(this.saveData);
    this.applyUpgradesToBattle();
    sound.playVictory();
    showToast(`已领：${notes.join('、')}`);
    this.updateTitleScreen();
    this.updateCheckinNotifyUI();
    this.updateSgsSyncModalUI();
    return true;
  }

  updateCheckinNotifyUI() {
    const dot = document.getElementById("menu-checkin-dot");
    const claimable = this.getClaimableCheckinKeys();
    if (dot) dot.classList.toggle("hidden", claimable.length === 0);

    const labelEl = document.getElementById("menu-sgs-sync-text");
    if (labelEl) {
      labelEl.textContent = "每日打卡";
    }

    const preBadge = document.getElementById("pre-checkin-buff-badge");
    if (preBadge) {
      const buff = sgsSync.getTodayBattleBuffs();
      if (buff.summaryTags.length > 0) {
        preBadge.textContent = `打卡 ${buff.summaryTags.join(' · ')}`;
        preBadge.classList.remove("hidden");
      } else {
        preBadge.textContent = "";
        preBadge.classList.add("hidden");
      }
    }
  }

  updateSgsSyncModalUI(extraMessage = null, isError = false) {
    const st = sgsSync.getState();
    const today = sgsSync.getTodayKimiCheckin();
    const buff = sgsSync.getTodayBattleBuffs();
    const claimed = this.getTodayClaimedList();
    const claimable = this.getClaimableCheckinKeys();

    const repoInput = document.getElementById("sgs-sync-repo");
    const branchInput = document.getElementById("sgs-sync-branch");
    const tokenInput = document.getElementById("sgs-sync-token");
    const statusEl = document.getElementById("sgs-sync-status");
    const detailsEl = document.getElementById("sgs-sync-settings-details");

    if (repoInput) repoInput.value = st.repo || "Alastair06/family-checkin-data";
    if (branchInput) branchInput.value = st.branch || "main";
    if (tokenInput) tokenInput.value = st.token || "";

    if (detailsEl && this._checkinDetailsTouched !== true) {
      detailsEl.open = !sgsSync.isSynced() && !sgsSync.hasSharedConfig() && !st.token;
    }

    if (statusEl) {
      if (extraMessage) {
        statusEl.textContent = extraMessage;
      } else if (st.mode === "synced") {
        statusEl.textContent = st.configSource === "shared" ? `同源 ${st.unlockedHeroIds.length}/50` : `已同步 ${st.unlockedHeroIds.length}/50`;
      } else if (sgsSync.hasSharedConfig()) {
        statusEl.textContent = "已探测同源";
      } else {
        statusEl.textContent = "访客";
      }
      statusEl.style.background = isError ? "#fef2f2" : (st.mode === "synced" ? "#f0fdf4" : "#fffbeb");
      statusEl.style.borderColor = isError ? "#fca5a5" : (st.mode === "synced" ? "#86efac" : "#fde68a");
      statusEl.style.color = isError ? "#b91c1c" : (st.mode === "synced" ? "#166534" : "#92400e");
    }

    const cardsGrid = document.getElementById("checkin-cards-grid");
    if (cardsGrid) {
      cardsGrid.innerHTML = "";
      this.getDailyCheckinRewardDefs().forEach(def => {
        const done = Boolean(today[def.key]);
        const isClaimed = claimed.includes(def.key);
        const canClaim = done && !isClaimed;
        const card = document.createElement("div");
        card.className = `checkin-item-card ${isClaimed ? 'is-claimed' : (canClaim ? 'is-claimable' : '')}`;
        card.innerHTML = `
          <div class="checkin-item-left">
            <span class="checkin-item-icon">${def.icon}</span>
            <div style="min-width:0;">
              <div class="checkin-item-title">${def.title}</div>
              <div class="checkin-item-reward">${def.rewardText}</div>
            </div>
          </div>
          <button type="button" class="checkin-claim-btn ${isClaimed ? 'is-done' : (canClaim ? '' : 'is-locked')}" ${canClaim ? '' : 'disabled'}>
            ${isClaimed ? '已领 ✓' : (canClaim ? '领取' : '未打卡')}
          </button>
        `;
        if (canClaim) {
          card.querySelector("button")?.addEventListener("click", () => this.claimCheckinReward(def.key));
        }
        cardsGrid.appendChild(card);
      });
    }

    const tagsEl = document.getElementById("checkin-buff-tags");
    if (tagsEl) {
      const tags = [];
      if (buff.streak > 0) tags.push(`连签 ${buff.streak} 天`);
      buff.summaryTags.forEach(t => tags.push(t));
      if (today.allDone) {
        tags.push(claimed.includes('all') ? '全勤已领' : '全勤 +20元宝');
      } else {
        tags.push(`今日 ${today.doneCount}/4`);
      }
      tagsEl.innerHTML = tags.map(t => `<span class="checkin-tag">${t}</span>`).join('');
    }

    const claimAllBtn = document.getElementById("btn-checkin-claim-all");
    if (claimAllBtn) {
      const hasAny = claimable.length > 0;
      claimAllBtn.disabled = !hasAny;
      claimAllBtn.classList.toggle("is-locked", !hasAny);
      claimAllBtn.textContent = hasAny ? `全部领取 (${claimable.length})` : (today.allDone && claimed.includes('all') ? '已全领 ✓' : '全部领取');
    }
  }

  openSgsSyncModal() {
    this._checkinDetailsTouched = false;
    this.updateSgsSyncModalUI();
    document.getElementById("modal-sgs-sync")?.classList.add("open");
  }

  refreshAfterSgsSyncChange() {
    this.applySgsSyncToSaveData({ save: true });
    this.updateSgsSyncModalUI();
    if (this.currentView === "gallery") {
      this.renderGalleryView();
    }
    if (document.getElementById("prebattle-modal")?.classList.contains("open")) {
      this.renderPreBattleSquadUI();
    }
  }

  bindSgsSyncEvents() {
    const openBtns = ["btn-menu-sgs-sync", "btn-prebattle-sgs-sync", "btn-gallery-sgs-sync"];
    openBtns.forEach(id => {
      document.getElementById(id)?.addEventListener("click", () => {
        sound.playCoin();
        this.openSgsSyncModal();
      });
    });

    document.getElementById("btn-checkin-claim-all")?.addEventListener("click", () => {
      this.claimCheckinReward('ALL');
    });

    document.getElementById("sgs-sync-settings-details")?.addEventListener("toggle", () => {
      this._checkinDetailsTouched = true;
    });

    document.getElementById("btn-sgs-sync-close")?.addEventListener("click", () => {
      document.getElementById("modal-sgs-sync")?.classList.remove("open");
    });
    document.getElementById("modal-sgs-sync")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "modal-sgs-sync") {
        e.currentTarget.classList.remove("open");
      }
    });

    document.getElementById("btn-sgs-sync-now")?.addEventListener("click", async () => {
      const repo = document.getElementById("sgs-sync-repo")?.value?.trim() || "Alastair06/family-checkin-data";
      const branch = document.getElementById("sgs-sync-branch")?.value?.trim() || "main";
      const token = document.getElementById("sgs-sync-token")?.value?.trim() || "";
      const syncBtn = document.getElementById("btn-sgs-sync-now");
      if (syncBtn) syncBtn.disabled = true;
      this.updateSgsSyncModalUI("同步中...", false);
      try {
        const next = await sgsSync.syncNow({ repo, branch, token });
        this.refreshAfterSgsSyncChange();
        sound.playVictory();
        showToast(`已同步 ${next.unlockedHeroIds.length}/50 名将`);
      } catch (err) {
        this.updateSgsSyncModalUI(err?.message || "同步失败", true);
        showToast(err?.message || "同步失败", "error");
      } finally {
        if (syncBtn) syncBtn.disabled = false;
      }
    });

    document.getElementById("btn-sgs-sync-guest")?.addEventListener("click", () => {
      sgsSync.switchToGuestMode();
      this.refreshAfterSgsSyncChange();
      sound.playCoin();
      showToast("已切访客", "info");
    });

    document.getElementById("btn-sgs-sync-clear-cache")?.addEventListener("click", async () => {
      await sgsSync.clearPortraitCache();
      this.updateSgsSyncModalUI("已清缓存", false);
      if (this.currentView === "gallery") this.renderGalleryList();
      showToast("已清缓存", "info");
    });
  }

  renderPreBattleSquadUI() {
    this.applySgsSyncToSaveData({ save: false });
    const selected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
    const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];

    const pill = document.getElementById("squad-counter-pill");
    if (pill) {
      pill.textContent = `${selected.length} / 3`;
      pill.style.background = selected.length === 3 ? '#dbeafe' : '#fef3c7';
      pill.style.color = selected.length === 3 ? '#1e40af' : '#b45309';
    }

    // 渲染 3 大出战槽位
    const slotsEl = document.getElementById("pre-squad-slots");
    if (slotsEl) {
      slotsEl.innerHTML = "";
      for (let i = 0; i < 3; i++) {
        const heroId = selected[i];
        const slotCard = document.createElement("div");
        slotCard.className = `squad-slot-card ${heroId ? "occupied" : "empty"}`;

        if (heroId && HERO_META[heroId]) {
          const meta = HERO_META[heroId];
          const sgs = SGS_BY_HERO_ID[heroId];
          const camp = sgs?.camp || meta.camp || HERO_CAMP_MAP[heroId] || 'shu';
          const g = getHeroGrowthBonuses(heroId, this.saveData.heroProgress?.[heroId]);
          slotCard.classList.add('sgs-framed', getFactionStyle(camp).cls);
          slotCard.title = "点击换下";
          slotCard.innerHTML = `
            <div class="sgs-card-topbar">${renderSgsTopBarHtml(sgs, { compact: true })}</div>
            <img src="${meta.avatar}" alt="${meta.name}" class="squad-slot-avatar" />
            <div class="squad-slot-name">${meta.name}</div>
            <div style="font-size:0.8125rem; color:#0284c7; font-weight:800; margin-top:1px;">Lv.${g.lv}</div>
          `;
          const slotImg = slotCard.querySelector('.squad-slot-avatar');
          if (slotImg) hydrateSgsPortrait(slotImg, heroId, sgsSync);
          slotCard.onclick = () => {
            if (this.saveData.selectedHeroes.length <= 1) {
              showToast("至少需派遣 1 员大将领军！", "error");
              return;
            }
            this.saveData.selectedHeroes = this.saveData.selectedHeroes.filter(h => h !== heroId);
            SaveManager.save(this.saveData);
            sound.playCoin();
            this.renderPreBattleSquadUI();
          };
        } else {
          slotCard.innerHTML = `
            <div class="squad-slot-empty-title">➕ 待遣大将</div>
          `;
        }
        slotsEl.appendChild(slotCard);
      }
    }

    // 实时计算当前编队激活的羁绊与总军饷耗资
    const activeSynergies = calculateActiveSynergies(selected);
    const totalCost = selected.reduce((sum, hId) => sum + (HERO_META[hId]?.cost || 0), 0);

    const costPill = document.getElementById("pre-squad-cost-pill");
    if (costPill) {
      costPill.textContent = `${totalCost} 铜`;
    }

    const synSection = document.getElementById("pre-squad-synergies-section");
    const synEl = document.getElementById("pre-squad-synergies");
    if (synSection) synSection.classList.toggle("hidden", activeSynergies.length === 0);
    if (synEl) {
      synEl.innerHTML = "";
      activeSynergies.forEach(syn => {
        const badge = document.createElement("div");
        badge.className = `synergy-pill-badge ${syn.category}`;
        badge.title = syn.desc;
        const cleanBonus = (syn.shortBonus || syn.desc || '').split(/[，,]/)[0];
        badge.innerHTML = `
          <span>${syn.icon}</span>
          <strong>${syn.name}</strong>
          <span class="synergy-short-desc">${cleanBonus}</span>
        `;
        synEl.appendChild(badge);
      });
    }

    // 绑定阵营分类筛选按钮
    const filterCamp = this.rosterCampFilter || 'all';
    const filterBtns = document.querySelectorAll(".roster-camp-btn");
    filterBtns.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.camp === filterCamp);
      btn.onclick = (e) => {
        this.rosterCampFilter = e.currentTarget.dataset.camp;
        this.renderPreBattleSquadUI();
      };
    });

    // 渲染主公麾下名将名册 (支持按阵营过滤与显示阵营标签)
    const rosterEl = document.getElementById("pre-squad-roster");
    if (rosterEl) {
      rosterEl.innerHTML = "";
      const displayList = recruited.filter(heroId => {
        if (filterCamp === 'all') return true;
        const camp = HERO_META[heroId]?.camp || HERO_CAMP_MAP[heroId] || 'shu';
        return camp === filterCamp;
      });

      if (displayList.length === 0) {
        if (recruited.length === 0 && sgsSync.isSynced()) {
          rosterEl.innerHTML = `<span style="font-size:0.875rem; color:#92400e; padding:6px;">当前打卡解锁 0 将，本战可派遣步兵、弓手、铁骑、投石车出征，前往打卡即可解锁名将。</span>`;
        } else {
          rosterEl.innerHTML = `<span style="font-size:0.8125rem; color:#94a3b8; padding:4px;">暂无待命武将</span>`;
        }
      }

      displayList.forEach(heroId => {
        const meta = HERO_META[heroId];
        if (!meta) return;
        const sgs = SGS_BY_HERO_ID[heroId];
        const isSelected = selected.includes(heroId);
        const camp = sgs?.camp || meta.camp || HERO_CAMP_MAP[heroId] || 'shu';
        const fStyle = getFactionStyle(camp);
        const g = getHeroGrowthBonuses(heroId, this.saveData.heroProgress?.[heroId]);
        const tierTag = g.tier >= 2 ? '👑' : (g.tier === 1 ? '🥈' : '');

        const pillBtn = document.createElement("div");
        pillBtn.className = `squad-roster-pill sgs-framed ${fStyle.cls} ${isSelected ? "active" : ""}`;
        pillBtn.innerHTML = `
          <img src="${meta.avatar}" alt="${meta.name}" class="squad-roster-pill-img" />
          <span class="squad-roster-pill-name">${meta.name}</span>
        `;

        pillBtn.onclick = () => {
          if (isSelected) {
            if (this.saveData.selectedHeroes.length <= 1) {
              showToast("至少需派遣 1 员大将领军！", "error");
              return;
            }
            this.saveData.selectedHeroes = this.saveData.selectedHeroes.filter(h => h !== heroId);
            SaveManager.save(this.saveData);
            sound.playCoin();
            this.renderPreBattleSquadUI();
          } else {
            if (this.saveData.selectedHeroes.length >= 3) {
              showToast("出战名将已满 3 员，请先换下大将！", "error");
              return;
            }
            this.saveData.selectedHeroes.push(heroId);
            SaveManager.save(this.saveData);
            sound.playCoin();
            this.renderPreBattleSquadUI();
          }
        };

        rosterEl.appendChild(pillBtn);
      });
    }
  }

  addBattleTimer(fn, delayMs) {
    const id = setTimeout(() => {
      this._battleTimers = (this._battleTimers || []).filter(t => t !== id);
      if (this.currentView === "battle" && this.battle && !this.battle.isGameOver) {
        fn();
      }
    }, delayMs);
    if (!this._battleTimers) this._battleTimers = [];
    this._battleTimers.push(id);
    return id;
  }

  clearBattleTimers() {
    if (this._battleTimers && this._battleTimers.length > 0) {
      this._battleTimers.forEach(id => clearTimeout(id));
      this._battleTimers = [];
    }
  }

  // 正式开启关卡战役
  startStage(stageId) {
    this.clearBattleTimers();
    document.getElementById("prebattle-modal")?.classList.remove("open");
    document.getElementById("battle-result-modal")?.classList.remove("open");
    const storyModalEl = document.getElementById("story-dialog-modal");
    if (storyModalEl) {
      storyModalEl.classList.remove("open");
      storyModalEl.style.display = "none";
      storyModalEl.style.opacity = "0";
      storyModalEl.style.pointerEvents = "none";
    }
    if (this.story) {
      this.story.isShowing = false;
      this.story.onFinishCallback = null;
    }

    this.currentStageId = stageId;
    this.switchView("battle");

    // 开启战歌循环 BGM
    sound.startBgm();

    const isPvP = stageId === 'pvp';
    this.isPvPMode = isPvP;
    const isBossRaid = stageId === 'boss_raid';
    this.isBossRaidMode = isBossRaid;
    const isCoopRaid = isBossRaid && this.bossRaidConfig.mode === 'coop';
    this.isCoopRaidMode = isCoopRaid;
    const raidLandlord = isBossRaid ? getBossRaidLandlord(this.bossRaidConfig.bossId) : null;
    const raidMultCfg = isBossRaid ? getBossRaidMultiplier(this.bossRaidConfig.mult) : null;
    const isEndless = stageId === 'endless';
    this.isEndlessMode = isEndless;
    let ch;

    if (isPvP) {
      ch = {
        id: 'pvp',
        castleHp: 2500,
        enemyGoldRate: 12,
        enemyName: "魏武雄狮 (P2)",
        enemyTitle: "右翼大营",
        allowedGeneralCards: ['guanyu', 'zhaoyun', 'lvbu', 'caocao'],
        objective: { type: 'destroy_castle', label: '双雄会盟', desc: '【P1 蓝方 vs P2 红方】击破对方要塞即可大捷！' }
      };
    } else if (isBossRaid) {
      this.raidState = {
        phase2Triggered: false,
        bahuTimerMs: raidLandlord.bahuIntervalMs,
        bossRespawnTimerMs: 0,
        tongzhouCooldownMs: 0,
        castleEmergencyTriggered: false
      };
      this.raidPendingTricks = [];
      ch = {
        id: 'boss_raid',
        castleHp: Math.round(raidLandlord.baseCastleHp * raidMultCfg.hpScale),
        enemyGoldRate: 13 + raidMultCfg.goldRateBonus,
        enemyName: `${raidLandlord.name} (${raidMultCfg.label})`,
        enemyTitle: raidLandlord.title,
        battlefieldTheme: raidLandlord.terrain,
        battlefieldWeather: raidLandlord.weather,
        allowedGeneralCards: [...Object.keys(HERO_META)],
        objective: { type: 'destroy_castle', label: '讨伐魔将', desc: `击败${raidLandlord.name}` }
      };
    } else if (isEndless) {
      this.endlessWave = 1;
      this.endlessWaveTimer = 0;
      ch = {
        id: 'endless',
        castleHp: 3200,
        enemyGoldRate: 12,
        enemyName: "诸侯联军",
        enemyTitle: "第 1 波狂潮",
        allowedGeneralCards: [...Object.keys(HERO_META), 'meirenji', 'zhuge_ult', 'jinchan', 'caochuan', 'shengdong', 'paizhuan', 'yiyidailao', 'qinzei', 'chenhuo', 'mantian'],
        objective: { type: 'endless', label: '铜雀演武', desc: '抵御无穷敌潮，守卫要塞！' }
      };
    } else {
      ch = this.getCurrentChapterConfig(stageId);
    }
    this.enemyGoldRate = ch.enemyGoldRate || 12;

    // 同步单人养成加成（PvP 下保持基础公平数值，避免工坊/等级/装备干扰双人对决）
    if (!isPvP) {
      this.applyUpgradesToBattle();
    } else if (this.battle) {
      this.battle.heroEquipBonuses = {};
      this.battle.heroGrowthBonuses = {};
      this.battle.rankBuff = { atkBonus: 0, defBonus: 0 };
      this.battle.upgrades = {
        infantryHp: 0, archerPower: 0, bombPower: 0, castleHp: 0,
        towerDmg: false, superCharm: false, dodgeRate: 0, stunResist: 0,
        critRate: 0, lifestealRate: 0, armyDefense: 0
      };
    }

    // 结算并应用战前铜钱投资特权（仅限非 PvP，且消费后立即归零以防重开连扣）
    let investCost = 0;
    let extraStartGold = 0;
    let extraFarmRate = 0;
    let spawnStartCatapult = false;

    if (!isPvP) {
      if (this.prebattleInvest.extraGold && this.saveData.copper >= (investCost + 150)) {
        investCost += 150;
        extraStartGold = 150;
      }
      if (this.prebattleInvest.fastFarm && this.saveData.copper >= (investCost + 120)) {
        investCost += 120;
        extraFarmRate = 6;
      }
      if (this.prebattleInvest.startCatapult && this.saveData.copper >= (investCost + 180)) {
        investCost += 180;
        spawnStartCatapult = true;
      }
      if (investCost > 0) {
        this.saveData.copper -= investCost;
        SaveManager.save(this.saveData);
      }
    }
    this.prebattleInvest = { extraGold: false, fastFarm: false, startCatapult: false };

    const bottomDeck = document.querySelector('.bottom-control-deck');
    const pvpDock = document.getElementById('pvp-control-dock');
    const p1DockGold = document.getElementById('pvp-p1-dock-gold');
    const p2DockGold = document.getElementById('pvp-p2-dock-gold');
    const p1TagEl = document.getElementById('pvp-p1-tag');
    const p2TagEl = document.getElementById('pvp-p2-tag');
    const divTxtEl = document.getElementById('pvp-dock-divider-text');
    const checkinBuff = !isPvP ? sgsSync.getTodayBattleBuffs() : { armyHpMult: 0, startGoldBonus: 0, expMult: 1 };
    if (isPvP) {
      bottomDeck?.classList.add('hidden');
      pvpDock?.classList.remove('hidden');
      pvpDock?.classList.remove('is-coop-mode');
      p1DockGold?.classList.add('hidden');
      p2DockGold?.classList.add('hidden');
      if (p1TagEl) p1TagEl.textContent = "P1 蓝方";
      if (p2TagEl) p2TagEl.textContent = "P2 红方";
      if (divTxtEl) divTxtEl.textContent = "VS";
      this.gold = 180;
      this.enemyGold = 180;
      this.goldRate = this.pvpConfig.handicap ? 13.8 : 12;
      this.enemyGoldRate = 12;
      const stageBadge = document.getElementById('stage-badge');
      if (stageBadge) stageBadge.textContent = "P1 蓝方";
      const enemyTitle = document.getElementById('enemy-title-text');
      if (enemyTitle) enemyTitle.textContent = "P2 红方";
      const enemySub = document.getElementById('enemy-sub-text');
      if (enemySub) enemySub.textContent = this.pvpConfig.handicap ? "公平产速" : "对阵大营";
    } else if (isCoopRaid) {
      bottomDeck?.classList.add('hidden');
      pvpDock?.classList.remove('hidden');
      pvpDock?.classList.add('is-coop-mode');
      p1DockGold?.classList.remove('hidden');
      p2DockGold?.classList.remove('hidden');
      if (p1TagEl) p1TagEl.textContent = "P1 农民";
      if (p2TagEl) p2TagEl.textContent = "P2 农民";
      if (divTxtEl) divTxtEl.textContent = "合力";
      const baseRate = this.saveData.upgrades.economyRate || 12;
      this.gold = 220 + checkinBuff.startGoldBonus;
      this.goldRate = baseRate;
      this.coopP2Gold = 220 + checkinBuff.startGoldBonus;
      this.coopP2GoldRate = baseRate;
      this.enemyGold = 220;
    } else {
      bottomDeck?.classList.remove('hidden');
      pvpDock?.classList.add('hidden');
      pvpDock?.classList.remove('is-coop-mode');
      p1DockGold?.classList.add('hidden');
      p2DockGold?.classList.add('hidden');
      this.gold = 220 + extraStartGold + checkinBuff.startGoldBonus;
      this.goldRate = (this.saveData.upgrades.economyRate || 12) + extraFarmRate;
      this.enemyGold = 220;
    }
    this.goldTimer = 0;
    this.enemySpawnCooldownTimer = 0;
    this.enemyBombTimer = 0;
    this.aimMouseX = null;
    this.pendingRankPromotion = null;
    this.isBattlePaused = false;
    this._tickAccumulator = 0;
    this._lastFrameTime = 0;
    this._hudVals = {};
    const pauseTextEl = document.getElementById("btn-pause-text");
    if (pauseTextEl) pauseTextEl.textContent = "⏸️";
    const speedTextEl = document.getElementById("btn-speed-text");
    if (speedTextEl) speedTextEl.textContent = `${this.battleSpeed || 1}x`;
    this.aiHeroSpawned = false;
    this.aiUnitsSpawnedCount = 0;
    this.playerSpawnHistory = [];
    this.enemyTargetSpawnPlan = null;
    this.enemyPlanWaitTicks = 0;
    this.aiTacticCooldown = 0;

    // 重置所有计谋 CD 与炸药冷却
    Object.keys(this.stratagemCD).forEach(k => this.stratagemCD[k] = 0);
    this.bombCD = 0;

    // 传入战役目标系统、PvP 公平模式、讨伐魔将模式与每日打卡生命加成
    if (this.battle.setPvPMode) {
      this.battle.setPvPMode(isPvP);
    }
    if (this.battle.setBossRaidMode) {
      this.battle.setBossRaidMode(isBossRaid);
    }
    this.battle.init(isPvP ? 2200 : ch.castleHp, stageId, ch.objective);
    if (isEndless) {
      this.endlessLoadout = createEmptyEndlessLoadout();
      this.endlessRelicBuffs = aggregateEndlessRelics(this.endlessLoadout);
      this.isEndlessDraftOpen = false;
      this.endlessDraftState = null;
      document.getElementById('endless-draft-modal')?.classList.remove('open');
      this.battle.setEndlessRelics?.(this.endlessRelicBuffs);
      document.getElementById('endless-relic-bar')?.classList.remove('hidden');
      this.renderEndlessRelicBar();
    } else {
      this.isEndlessDraftOpen = false;
      this.endlessDraftState = null;
      document.getElementById('endless-draft-modal')?.classList.remove('open');
      this.battle.setEndlessRelics?.(null);
      document.getElementById('endless-relic-bar')?.classList.add('hidden');
    }
    if (this.battle.setCheckinBuff) {
      this.battle.setCheckinBuff({ armyHpMult: isPvP ? 0 : checkinBuff.armyHpMult });
    }
    if (isCoopRaid) {
      this.battle.onBlueHeroDeath = (deadUnit) => this.handleCoopBlueHeroDeath(deadUnit);
    }

    // 注入战前编队激活的羁绊与平衡数值
    const selected = isCoopRaid
      ? [...new Set([...(this.bossRaidConfig.p1Heroes || []), ...(this.bossRaidConfig.p2Heroes || [])])]
      : (Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : []);
    const activeSynergies = calculateActiveSynergies(selected);
    const synergyBuffs = aggregateSynergyBuffs(activeSynergies);
    if (this.battle && this.battle.setSynergies) {
      this.battle.setSynergies(activeSynergies, synergyBuffs, this);
    }
    if (!isPvP && synergyBuffs && synergyBuffs.enemyInitialDelaySeconds > 0) {
      this.enemySpawnCooldownTimer = Math.round(synergyBuffs.enemyInitialDelaySeconds * 60);
    }

    // 注入武庙官阶全军攻击与护甲属性加成
    const currentTotalStars = this.calculateTotalStars();
    const rankInfo = getMilitaryRank(currentTotalStars);
    if (this.battle && this.battle.setRankBuff) {
      this.battle.setRankBuff({ atkBonus: rankInfo.curRank.atkBonus, defBonus: rankInfo.curRank.defBonus });
    }

    // 自动映射历史战役多元地形与动态天气 (plains, naval, mountain, night_fire, desert, snow, volcano)
    let battlefieldTheme = ch.battlefieldTheme || '';
    let battlefieldWeather = ch.battlefieldWeather || '';

    if (!battlefieldTheme) {
      const fullText = `${ch.name || ''} ${ch.title || ''} ${ch.subtitle || ''} ${ch.enemyName || ''} ${ch.enemyTitle || ''} ${ch.id || ''} ${ch.desc || ''}`;
      if (/雪|冬|塞北|冰|白狼山|冻|霜/.test(fullText) || ch.id === 17) {
        battlefieldTheme = 'snow';
        battlefieldWeather = 'snow';
      } else if (/火山|熔岩|火海|焦土|乌巢|宛城|火烧|下邳|夷陵|猇亭|新野/.test(fullText) || ch.id === 6 || ch.id === 15) {
        battlefieldTheme = 'volcano';
        battlefieldWeather = 'fire_embers';
      } else if (/赤壁|濡须|渡江|水淹|水战|江夏|柴桑|津|白帝|渡口/.test(fullText) || ch.id === 8 || ch.id === 11 || ch.id === 14) {
        battlefieldTheme = 'naval';
        battlefieldWeather = 'mist';
      } else if (/落凤|定军|祁山|街亭|山|险|栈道|剑门|斜谷|南中|五丈原|关/.test(fullText) || ch.id === 2 || ch.id === 13 || ch.id === 18) {
        battlefieldTheme = 'mountain';
        battlefieldWeather = 'wind';
      } else if (/西凉|马超|潼关|渭水|凉州|荒|界桥|白马|大漠|沙|辕门/.test(fullText) || ch.id === 5) {
        battlefieldTheme = 'desert';
        battlefieldWeather = 'sand';
      } else {
        battlefieldTheme = 'plains';
        battlefieldWeather = 'sunny';
      }
    }
    if (isEndless) {
      const endlessTerrains = ['plains', 'snow', 'naval', 'desert', 'volcano', 'mountain'];
      const waveIdx = Math.floor(((this.endlessWave || 1) - 1) / 3) % endlessTerrains.length;
      battlefieldTheme = endlessTerrains[waveIdx];
      battlefieldWeather = battlefieldTheme === 'snow' ? 'snow' : (battlefieldTheme === 'volcano' ? 'fire_embers' : (battlefieldTheme === 'naval' ? 'mist' : (battlefieldTheme === 'desert' ? 'sand' : 'sunny')));
    }

    if (isPvP) {
      const pool = ['plains', 'snow', 'volcano', 'naval', 'desert'];
      const chosen = this.pvpConfig.terrain && this.pvpConfig.terrain !== 'random'
        ? this.pvpConfig.terrain
        : pool[Math.floor(Math.random() * pool.length)];
      battlefieldTheme = chosen;
      battlefieldWeather = chosen === 'snow' ? 'snow' : (chosen === 'volcano' ? 'fire_embers' : (chosen === 'naval' ? 'mist' : (chosen === 'desert' ? 'sand' : 'sunny')));
    }
    this.battle.setBattlefieldTheme(battlefieldTheme, battlefieldWeather);

    // 更新 HUD 战场天时地形徽章与悬浮提示
    const terrainBadge = document.getElementById("hud-terrain-badge");
    const tCfg = this.battle.terrainConfig;
    if (terrainBadge && tCfg) {
      terrainBadge.textContent = tCfg.tag;
      terrainBadge.title = tCfg.desc;
      this.addBattleTimer(() => {
        this.battle.addFloatingText(`🗺️【天时地利】${tCfg.desc}`, this.canvas.width * 0.5, this.battle.groundY - 110, "#facc15", 2.2);
      }, 500);
    }

    // 初始化战役目标 HUD 悬浮指示条
    const objBadge = document.getElementById("hud-obj-badge");
    const objDesc = document.getElementById("hud-obj-desc");
    const objStatus = document.getElementById("hud-obj-status");
    if (objBadge && ch.objective) {
      objBadge.textContent = ch.objective.label || "战役目标";
      objBadge.style.background = ch.objective.type === 'assassinate_boss' ? '#dc2626' : (ch.objective.type === 'defend_time' ? '#d97706' : (isEndless ? '#b45309' : '#2563eb'));
      objDesc.textContent = ch.objective.desc || "击溃敌方要塞！";
      objStatus.textContent = isEndless ? "坚守波次: 1" : (ch.objective.type === 'defend_time' ? `坚守: ${ch.objective.targetTimeSeconds}s` : (ch.objective.type === 'assassinate_boss' ? '敌帅存活' : '要塞完好'));
    }

    if (spawnStartCatapult) {
      this.battle.spawnUnit("catapult", "blue");
      this.battle.addFloatingText("战前重金投石巨车领衔出阵！", 150, this.battle.groundY - 50, "#0284c7", 1.5);
    }

    document.getElementById("stage-badge").textContent = isPvP
      ? "P1 蓝方"
      : (isBossRaid ? (isCoopRaid ? "合力讨伐" : "讨伐魔将") : (isEndless ? "铜雀演武" : ("第 " + stageId + " 章")));
    document.getElementById("enemy-title-text").textContent = isPvP ? "P2 红方" : ch.enemyName;
    document.getElementById("enemy-sub-text").textContent = isPvP ? (this.pvpConfig.handicap ? "公平产速" : "对阵大营") : ch.enemyTitle;

    // 动态调整底部卡片可见性 (名将严格展示所选编队，至多3人) + 初始化三国杀手牌
    this.tacticalWindow = null;
    this.pvpPendingTricks = [];
    this._pvpHandDirtyKeys = { blue: ['', ''], red: ['', ''] };
    if (isPvP) {
      this.pvpHands.blue.init({ stageId: 'pvp', isPvP: true });
      this.pvpHands.red.init({ stageId: 'pvp', isPvP: true });
      this.syncPvPHeroButtonsUI();
      const objStatus = document.getElementById("hud-obj-status");
      if (objStatus) objStatus.textContent = "双人对决";
    } else if (isCoopRaid) {
      this.pvpHands.blue.init({ stageId: 'boss_raid', isPvP: true });
      this.pvpHands.red.init({ stageId: 'boss_raid', isPvP: true });
      this.syncPvPHeroButtonsUI(this.bossRaidConfig.p1Heroes, this.bossRaidConfig.p2Heroes);
      const objStatus = document.getElementById("hud-obj-status");
      if (objStatus) objStatus.textContent = "一阶 · 跋扈";
    } else {
      this.sgsHand.init({
        stageId,
        isEndless: Boolean(isEndless),
        endlessWave: this.endlessWave || 1,
        isPvP: isBossRaid
      });
      if (isBossRaid) {
        const objStatus = document.getElementById("hud-obj-status");
        if (objStatus) objStatus.textContent = "一阶 · 跋扈";
      }
    }
    this._sgsHandDirtyKeys = ['', '', ''];
    this.updateBattleDeckVisibility(ch.allowedGeneralCards || []);

    if (isPvP) {
      this.gameState = "battling";
      this.battle.addFloatingText("⚔️ 双雄会盟 · 同屏死战！两军对垒，冲锋破寨！", this.canvas.width * 0.5, this.battle.groundY - 100, "#f59e0b", 2.2);
    } else if (isBossRaid) {
      this.gameState = "battling";
      this.battle.addFloatingText(`👹 讨伐【${raidLandlord.name}】${raidMultCfg.label} · 开战！`, this.canvas.width * 0.5, this.battle.groundY - 105, raidLandlord.accent, 2.1);
      this.addBattleTimer(() => {
        if (this.gameState === "battling" && this.isBossRaidMode) {
          this.battle.spawnRaidLandlord(raidLandlord, raidMultCfg);
        }
      }, 1500);
    } else if (isEndless) {
      this.gameState = "battling";
      this.battle.addFloatingText("⚔️ 铜雀演武正式开阵！万军出击！", this.canvas.width * 0.5, this.battle.groundY - 100, "#f59e0b", 2.2);
    } else {
      // 启动关前剧情对话
      this.gameState = "story";
      this.story.playChapterIntro(stageId, (meta) => {
        this.resumeBattle(meta);
      }, this.currentFaction);
    }
  }

  // 根据当前编队与章节历史解锁状态控制底部卡片可用性 (英雄严格限制为出战编队所选至多3人)
  updateBattleDeckVisibility(allowedStratagems) {
    const selected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
    const container = document.querySelector(".deck-scroll-container");

    // 英雄卡牌：隐藏所有卡牌，动态为选中的 3 员大将创建/展示卡牌
    Object.keys(HERO_META).forEach(heroKey => {
      const meta = HERO_META[heroKey];
      const btn = document.getElementById(meta.btnId);
      if (btn) btn.style.display = "none";
    });

    selected.forEach(heroKey => {
      const meta = HERO_META[heroKey];
      if (!meta) return;
      const heroCamp = HERO_CAMP_MAP[heroKey];
      const isFactionMatch = (this.currentFaction && heroCamp === this.currentFaction);
      const actualCost = isFactionMatch ? Math.max(50, meta.cost - 15) : meta.cost;

      let btn = document.getElementById(meta.btnId);
      if (!btn && container) {
        btn = document.createElement("button");
        btn.className = "spawn-card-btn special-hero";
        btn.id = meta.btnId;
        btn.title = `${meta.name}，${meta.job}`;
        btn.innerHTML = `
          <span class="card-icon"><img src="${meta.avatar}" alt="${meta.name}" class="card-pixel-img" /></span>
          <span class="card-name">${meta.name}</span>
          <span class="card-cost-badge"><img src="assets/ui/coin_copper.webp" class="ui-icon-nano" /> ${actualCost}${isFactionMatch ? '🔥' : ''}</span>
          <div class="hero-deployed-overlay" id="${meta.overlayId}"><span class="hero-deployed-badge">⚔️ 阵中</span><span class="hero-deployed-text">限出一员</span></div>
        `;
        const divider = document.getElementById("sgs-hand-divider");
        if (divider) container.insertBefore(btn, divider);
        else container.appendChild(btn);
      }

      if (btn) {
        btn.onclick = () => {
          if (this.gameState !== "battling") return;
          if (this.battle.isHeroAlive(heroKey, "blue")) {
            const heroUnit = this.battle.blueUnits.find(u => !u.isDead && (u.type === heroKey || u.type.startsWith(heroKey)));
            if (heroUnit && heroUnit.canCastUltimate()) {
              heroUnit.castUltimate(this.battle);
              return;
            }
            if (heroUnit && heroUnit.ultimateCooldown > 0) {
              sound.playDrum();
              const cdSec = Math.ceil(heroUnit.ultimateCooldown / 60);
              this.battle.addFloatingText(`⚠️【${meta.name}】正在回气调息（余 ${cdSec} 秒）！`, 140, this.battle.groundY - 50, "#f59e0b", 1.8);
              return;
            }
            sound.playDrum();
            this.battle.addFloatingText(`⚠️【${meta.name}】正在阵中奋战，怒气蓄力中！`, 140, this.battle.groundY - 50, "#ef4444", 1.8);
            return;
          }
          if (this.gold >= actualCost) {
            this.gold -= actualCost;
            this.recordPlayerSpawn("hero");
            const spawnedUnit = this.battle.spawnUnit(heroKey, "blue");
            if (spawnedUnit && isFactionMatch) {
              spawnedUnit.attackSpeedBuff = (spawnedUnit.attackSpeedBuff || 1) * 1.1;
              spawnedUnit.isFactionBuffed = true;
            }
            sound.playHeroDeploy(meta);
            this.battle.addFloatingText(meta.shout, 140, this.battle.groundY - 50, meta.color || "#0284c7", 1.6);
            if (isFactionMatch) {
              this.battle.addFloatingText(`🔥 本阵将士亲征！士气高昂攻速+10%！`, 140, this.battle.groundY - 80, "#22c55e", 1.8);
            }
          }
        };

        const badge = btn.querySelector(".card-cost-badge");
        if (badge) badge.innerHTML = `<img src="assets/ui/coin_copper.webp" class="ui-icon-nano" /> ${actualCost}${isFactionMatch ? '🔥' : ''}`;
        btn.style.display = "flex";
        btn.style.opacity = "1";
      }
    });
  }

  tryOpenRescueWindow(hero) {
    if (this.tacticalWindow || this.isPvPMode) return false;
    const slotIdx = this.sgsHand.findSlotByCardId('tao');
    if (slotIdx === -1) return false;
    this.tacticalWindow = {
      type: 'rescue',
      slotIdx,
      hero,
      remainingMs: 1500,
      totalMs: 1500
    };
    sound.playDrum();
    return true;
  }

  tryOpenNullifyWindow(evt) {
    if (this.tacticalWindow || this.isPvPMode) return false;
    const slotIdx = this.sgsHand.findSlotByCardId('wuxie');
    if (slotIdx === -1) return false;
    this.tacticalWindow = {
      type: 'nullify',
      slotIdx,
      evt,
      remainingMs: 1500,
      totalMs: 1500
    };
    sound.playDrum();
    return true;
  }

  clearTacticalWindow() {
    this.tacticalWindow = null;
  }

  playSgsHandSlot(slotIdx) {
    if (this.gameState !== 'battling' || this.isPvPMode || this.isCoopRaidMode) return false;
    const slot = this.sgsHand.slots[slotIdx];
    const isRaidCounter = Boolean(
      this.isBossRaidMode &&
      slot && slot.card && slot.card.id === 'wuxie' &&
      this.raidPendingTricks.length > 0
    );
    const res = this.sgsHand.playSlot(slotIdx, {
      app: this,
      battle: this.battle,
      raidCounter: isRaidCounter,
      onGoldDelta: (delta) => {
        this.gold = Math.max(0, Math.round(this.gold + delta));
      }
    });
    if (res.ok) {
      if (isRaidCounter) {
        const canceled = this.raidPendingTricks.shift();
        sound.playUpgrade();
        if (canceled) {
          this.battle.addFloatingText(`🛡️ 破除【${canceled.card.name}】`, this.canvas.width * 0.5, this.battle.groundY - 150, '#0284c7', 1.7);
        }
      } else {
        sound.playStratagem();
      }
      this._sgsHandDirtyKeys[slotIdx] = '';
      this.syncHUD();
      return true;
    }
    if (res.reason === 'gold') {
      showToast('铜钱不足，无法打出此牌', 'error');
    }
    return false;
  }

  resumeBattle(meta = null) {
    this.gameState = "battling";
    if (this.battle) {
      this.battle.storyChoiceBuff = { atkBonus: 0, defBonus: 0 };
    }
    if (meta && meta.quizBonus) {
      this.gold = Math.round((this.gold || 0) + 60);
      this.battle.addFloatingText("📖 双语助阵 · 开局军饷 +60", this.canvas.width * 0.5, this.battle.groundY - 110, "#15803d", 1.8);
    }
    if (meta && meta.storyChoice && meta.storyChoice.effect) {
      const chChoice = meta.storyChoice;
      const ef = chChoice.effect;
      if (ef.gold) {
        this.gold = Math.round((this.gold || 0) + ef.gold);
      }
      if (this.battle) {
        if (ef.atkBonus) this.battle.storyChoiceBuff.atkBonus += ef.atkBonus;
        if (ef.defBonus) this.battle.storyChoiceBuff.defBonus += ef.defBonus;
        if (ef.castleHp && this.battle.blueCastle) {
          this.battle.blueCastle.maxHp += ef.castleHp;
          this.battle.blueCastle.hp += ef.castleHp;
        }
        if (ef.enemyCastleDmg && this.battle.redCastle) {
          this.battle.redCastle.hp = Math.max(100, this.battle.redCastle.hp - ef.enemyCastleDmg);
          this.battle.addFloatingText(`🔥 -${ef.enemyCastleDmg}`, this.battle.redCastle.x, this.battle.groundY - 108, "#f97316", 2.0);
        }
        if (Array.isArray(ef.spawnUnits)) {
          ef.spawnUnits.forEach((su) => {
            const count = Math.max(1, Number(su.count) || 1);
            for (let i = 0; i < count; i++) {
              const u = this.battle.spawnUnit(su.type, 'blue');
              if (u) {
                u.x += i * 26;
                if (su.shield) {
                  u.shield = (u.shield || 0) + su.shield;
                  u.shieldTimer = Math.max(u.shieldTimer || 0, 600);
                }
              }
            }
          });
        }
        this.battle.addFloatingText(`📜 ${chChoice.title} · ${chChoice.effectLabel}`, this.canvas.width * 0.5, this.battle.groundY - 210, "#facc15", 1.75);
      }
    }
    this._hudVals = {};
    this.syncHUD();
    sound.playDrum();
    const ch = this.getCurrentChapterConfig(this.currentStageId);
    this.battle.addFloatingText("⚔️ " + ch.title + " 开战！", this.canvas.width * 0.5, this.battle.groundY - 70, "#dc2626", 1.8);
  }

  updateMapWordbookCount() {
    const el = document.getElementById("map-wordbook-count");
    if (!el) return;
    const mastered = Array.isArray(this.saveData.englishProgress?.masteredWords)
      ? this.saveData.englishProgress.masteredWords.length
      : 0;
    el.textContent = `${mastered}/${TOTAL_STORY_ENGLISH_WORDS}`;
  }

  recordMasteredEnglishWord(word) {
    if (!word) return;
    if (!this.saveData.englishProgress) {
      this.saveData.englishProgress = { mode: 'bilingual', masteredWords: [], quizClearedChapters: [] };
    }
    const clean = String(word).trim().toLowerCase();
    if (!clean) return;
    if (!this.saveData.englishProgress.masteredWords.includes(clean)) {
      this.saveData.englishProgress.masteredWords.push(clean);
      SaveManager.save(this.saveData);
      this.updateMapWordbookCount();
    }
  }

  recordEnglishQuizCleared(chapterId, word) {
    this.recordMasteredEnglishWord(word);
    if (!this.saveData.englishProgress) {
      this.saveData.englishProgress = { mode: 'bilingual', masteredWords: [], quizClearedChapters: [] };
    }
    const cid = Number(chapterId);
    if (cid >= 1 && cid <= 18 && !this.saveData.englishProgress.quizClearedChapters.includes(cid)) {
      this.saveData.englishProgress.quizClearedChapters.push(cid);
      SaveManager.save(this.saveData);
    }
  }

  openWordbookModal() {
    this.renderWordbookModal();
    document.getElementById("modal-wordbook")?.classList.add("open");
  }

  renderWordbookModal() {
    const grid = document.getElementById("wordbook-grid");
    const pill = document.getElementById("wordbook-progress-pill");
    if (!grid) return;
    const masteredSet = new Set((this.saveData.englishProgress?.masteredWords || []).map(w => w.toLowerCase()));
    const shuProg = (this.saveData.factionProgress && this.saveData.factionProgress.shu) || 1;
    if (pill) pill.textContent = `已掌握 ${masteredSet.size}/${TOTAL_STORY_ENGLISH_WORDS}`;

    document.querySelectorAll("#wordbook-filter-tabs .pvp-opt-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.era === String(this.wordbookEraFilter));
    });

    const allWords = getAllStoryEnglishWords();
    const filtered = this.wordbookEraFilter === 'all'
      ? allWords
      : allWords.filter(w => String(w.era) === String(this.wordbookEraFilter));

    grid.innerHTML = "";
    filtered.forEach(item => {
      const unlocked = item.chapterId <= shuProg;
      const isMastered = masteredSet.has(item.word.toLowerCase());
      const card = document.createElement("div");
      card.className = `wordbook-card ${unlocked ? (isMastered ? 'is-mastered' : '') : 'is-locked'}`;
      if (!unlocked) {
        card.innerHTML = `
          <div class="wordbook-card-top">
            <span class="wordbook-ipa">第${item.chapterId}章 · ${item.volumeTag.split(' · ')[1] || ''}</span>
            <span class="wordbook-ipa">🔒 待解锁</span>
          </div>
          <div class="wordbook-zh">解锁第 ${item.chapterId} 章后收录</div>
        `;
      } else {
        card.innerHTML = `
          <div class="wordbook-card-top">
            <div>
              <span class="wordbook-word">${item.word}</span>
              <span class="wordbook-ipa">${item.ipa}</span>
            </div>
            <div style="display:inline-flex; align-items:center; gap:5px;">
              ${isMastered ? '<span class="wordbook-mastered-tag">已掌握</span>' : ''}
              <button type="button" class="wordbook-speak-btn">🔊</button>
            </div>
          </div>
          <div class="wordbook-zh">${item.zh} · <span class="wordbook-ipa">${item.volumeTag}</span></div>
          <div class="wordbook-example">${item.exampleEn}</div>
        `;
        card.querySelector(".wordbook-speak-btn")?.addEventListener("click", () => {
          speakEnglishText(item.word);
          this.recordMasteredEnglishWord(item.word);
          this.renderWordbookModal();
        });
        card.querySelector(".wordbook-example")?.addEventListener("click", () => {
          speakEnglishText(item.exampleEn);
        });
      }
      grid.appendChild(card);
    });
  }

  bindWordbookEvents() {
    document.getElementById("btn-map-wordbook")?.addEventListener("click", () => {
      sound.playCoin();
      this.openWordbookModal();
    });
    const closeWb = () => document.getElementById("modal-wordbook")?.classList.remove("open");
    document.getElementById("btn-wordbook-close")?.addEventListener("click", closeWb);
    document.getElementById("modal-wordbook")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "modal-wordbook") closeWb();
    });
    document.querySelectorAll("#wordbook-filter-tabs .pvp-opt-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        this.wordbookEraFilter = btn.dataset.era || 'all';
        sound.playCoin();
        this.renderWordbookModal();
      });
    });
  }

  // 绑定剧情对话事件
  bindStoryEvents() {
    const handleNext = (e) => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      sound.playCoin();
      this.story.nextStep();
    };

    const handleSkip = (e) => {
      if (e && typeof e.stopPropagation === 'function') e.stopPropagation();
      this.story.skipDialog();
    };

    document.getElementById("btn-story-en-toggle")?.addEventListener("click", (e) => {
      e.stopPropagation();
      sound.playCoin();
      this.story.toggleEnglishVisible();
    });
    document.getElementById("story-title-card")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.story.dismissTitleCard();
    });
    document.getElementById("btn-story-speak")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.story.speakCurrentLine();
    });
    document.getElementById("btn-story-en-mode")?.addEventListener("click", (e) => {
      e.stopPropagation();
      this.story.toggleEnglishMode();
    });
    document.getElementById("story-dialog-text")?.addEventListener("click", (e) => {
      const el = e.currentTarget;
      if (el && el.classList.contains("is-cn-masked")) {
        e.stopPropagation();
        this.story.revealCurrentCn();
      }
    });

    const btnNext = document.getElementById("btn-story-next");
    if (btnNext) {
      btnNext.addEventListener("click", handleNext);
      btnNext.addEventListener("touchend", handleNext);
    }

    const btnSkip = document.getElementById("btn-story-skip");
    if (btnSkip) {
      btnSkip.addEventListener("click", handleSkip);
      btnSkip.addEventListener("touchend", handleSkip);
    }

    const btnCloseCorner = document.getElementById("btn-story-close-corner");
    if (btnCloseCorner) {
      btnCloseCorner.addEventListener("click", handleSkip);
      btnCloseCorner.addEventListener("touchend", handleSkip);
    }

    // 点击卡片主体区域推进（排除双语交互控件与未完成的补词题）
    const cardBox = document.getElementById("story-card-box");
    if (cardBox) {
      cardBox.addEventListener("click", (e) => {
        if (e.target && e.target.closest('button, .story-word-chip, .story-en-tools, .story-quiz-box, .story-word-popover, .is-cn-masked')) return;
        if (this.story && (this.story.isAwaitingQuiz() || this.story.inChoicePhase)) return;
        handleNext(e);
      });
    }

    // 点击遮罩区域推进（未完成补词题或二选一抉择时不误跳）
    const storyModal = document.getElementById("story-dialog-modal");
    if (storyModal) {
      storyModal.addEventListener("click", (e) => {
        if (e.target && e.target.closest('#story-choice-panel, #story-theater-topbar, #story-title-card')) return;
        if (this.story && (this.story.isAwaitingQuiz() || this.story.inChoicePhase || this.story.titleCardActive)) return;
        if (e.target === storyModal || e.target.id === 'story-actors-stage') {
          handleNext(e);
        }
      });
    }

    // 键盘支持（无论处于战前story还是战后result状态，只要剧情对话正显示，空格/回车推进，Esc跳过）
    window.addEventListener("keydown", (e) => {
      if (this.story && this.story.isShowing) {
        if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          handleNext();
        } else if (e.code === "Escape") {
          e.preventDefault();
          handleSkip();
        }
      }
    });
  }

  // 开启双雄会盟 · 同屏对决
  getPvPSelectablePool() {
    this.applySgsSyncToSaveData({ save: false });
    const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
    const pool = [...new Set(recruited.filter(id => Boolean(HERO_META[id])))];
    const fallback = ['liubei', 'guanyu', 'zhangfei', 'caocao'];
    for (const id of fallback) {
      if (pool.length >= 4) break;
      if (!pool.includes(id) && HERO_META[id]) pool.push(id);
    }
    return pool;
  }

  openPvPSetupModal() {
    const pool = this.getPvPSelectablePool();
    // 保留有效且互斥的选择，不足时自动补足 2v2
    const p1 = (this.pvpConfig.p1Heroes || []).filter(id => pool.includes(id)).slice(0, 2);
    const p2 = (this.pvpConfig.p2Heroes || []).filter(id => pool.includes(id) && !p1.includes(id)).slice(0, 2);
    const used = new Set([...p1, ...p2]);
    for (const id of pool) {
      if (p1.length < 2 && !used.has(id)) { p1.push(id); used.add(id); }
    }
    for (const id of pool) {
      if (p2.length < 2 && !used.has(id)) { p2.push(id); used.add(id); }
    }
    this.pvpConfig.p1Heroes = p1;
    this.pvpConfig.p2Heroes = p2;
    this.pvpConfig.activePicker = 'p1';
    this.renderPvPSetupModal();
    document.getElementById("pvp-setup-modal")?.classList.add("open");
  }

  randomizePvPDraft() {
    const pool = [...this.getPvPSelectablePool()];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.pvpConfig.p1Heroes = pool.slice(0, 2);
    this.pvpConfig.p2Heroes = pool.slice(2, 4);
    sound.playCoin();
    this.renderPvPSetupModal();
  }

  renderPvPSetupModal() {
    const pool = this.getPvPSelectablePool();
    const score = this.saveData.pvpScore || { p1: 0, p2: 0 };
    const scoreEl = document.getElementById("pvp-setup-score");
    if (scoreEl) scoreEl.textContent = `蓝方 ${score.p1} : ${score.p2} 红方`;

    const sideP1 = document.getElementById("pvp-draft-side-p1");
    const sideP2 = document.getElementById("pvp-draft-side-p2");
    if (sideP1) sideP1.classList.toggle("active", this.pvpConfig.activePicker === 'p1');
    if (sideP2) sideP2.classList.toggle("active", this.pvpConfig.activePicker === 'p2');

    const hintEl = document.getElementById("pvp-picker-hint");
    if (hintEl) hintEl.textContent = this.pvpConfig.activePicker === 'p1' ? '正在为 P1 蓝方选将' : '正在为 P2 红方选将';

    const renderSlots = (containerId, ids, sideKey) => {
      const el = document.getElementById(containerId);
      if (!el) return;
      el.innerHTML = "";
      for (let i = 0; i < 2; i++) {
        const hId = ids[i];
        const meta = hId ? HERO_META[hId] : null;
        const slot = document.createElement("div");
        slot.className = `pvp-draft-slot ${meta ? 'filled' : ''}`;
        if (meta) {
          slot.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>`;
          slot.title = "点击移出";
          slot.addEventListener("click", (e) => {
            e.stopPropagation();
            this.pvpConfig[sideKey] = this.pvpConfig[sideKey].filter(id => id !== hId);
            this.pvpConfig.activePicker = sideKey === 'p1Heroes' ? 'p1' : 'p2';
            sound.playCoin();
            this.renderPvPSetupModal();
          });
        } else {
          slot.textContent = "待选";
        }
        el.appendChild(slot);
      }
    };
    renderSlots("pvp-p1-slots", this.pvpConfig.p1Heroes, "p1Heroes");
    renderSlots("pvp-p2-slots", this.pvpConfig.p2Heroes, "p2Heroes");

    const poolEl = document.getElementById("pvp-hero-pool");
    if (poolEl) {
      poolEl.innerHTML = "";
      const active = this.pvpConfig.activePicker;
      pool.forEach(hId => {
        const meta = HERO_META[hId];
        if (!meta) return;
        const sgs = SGS_BY_HERO_ID[hId];
        const inP1 = this.pvpConfig.p1Heroes.includes(hId);
        const inP2 = this.pvpConfig.p2Heroes.includes(hId);
        const lockedForActive = (active === 'p1' && inP2) || (active === 'p2' && inP1);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `pvp-pool-pill ${inP1 ? 'picked-p1' : (inP2 ? 'picked-p2' : '')} ${lockedForActive ? 'locked-by-other' : ''}`;
        if (sgs) btn.classList.add(getFactionStyle(sgs.camp).cls);
        btn.disabled = lockedForActive;
        const tagHtml = inP1 ? `<span class="pvp-pool-tag p1">P1</span>` : (inP2 ? `<span class="pvp-pool-tag p2">P2</span>` : '');
        btn.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>${tagHtml}`;
        btn.addEventListener("click", () => {
          const ownKey = active === 'p1' ? 'p1Heroes' : 'p2Heroes';
          const otherKey = active === 'p1' ? 'p2Heroes' : 'p1Heroes';
          if (this.pvpConfig[otherKey].includes(hId)) return;
          if (this.pvpConfig[ownKey].includes(hId)) {
            this.pvpConfig[ownKey] = this.pvpConfig[ownKey].filter(id => id !== hId);
          } else if (this.pvpConfig[ownKey].length < 2) {
            this.pvpConfig[ownKey].push(hId);
            if (active === 'p1' && this.pvpConfig.p1Heroes.length === 2 && this.pvpConfig.p2Heroes.length < 2) {
              this.pvpConfig.activePicker = 'p2';
            }
          } else {
            this.pvpConfig[ownKey][1] = hId;
          }
          sound.playCoin();
          this.renderPvPSetupModal();
        });
        poolEl.appendChild(btn);
      });
    }

    document.querySelectorAll("#pvp-terrain-bar .pvp-opt-pill").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.terrain === this.pvpConfig.terrain);
    });

    const handicapBtn = document.getElementById("btn-pvp-handicap");
    if (handicapBtn) {
      handicapBtn.classList.toggle("active", Boolean(this.pvpConfig.handicap));
      handicapBtn.textContent = this.pvpConfig.handicap ? "P1 +15%军饷" : "公平";
    }

    const startBtn = document.getElementById("btn-pvp-setup-start");
    if (startBtn) {
      startBtn.disabled = !(this.pvpConfig.p1Heroes.length === 2 && this.pvpConfig.p2Heroes.length === 2);
    }
  }

  bindPvPSetupEvents() {
    document.getElementById("pvp-draft-side-p1")?.addEventListener("click", () => {
      this.pvpConfig.activePicker = 'p1';
      this.renderPvPSetupModal();
    });
    document.getElementById("pvp-draft-side-p2")?.addEventListener("click", () => {
      this.pvpConfig.activePicker = 'p2';
      this.renderPvPSetupModal();
    });
    document.getElementById("btn-pvp-random")?.addEventListener("click", () => this.randomizePvPDraft());
    document.querySelectorAll("#pvp-terrain-bar .pvp-opt-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        this.pvpConfig.terrain = btn.dataset.terrain || 'random';
        sound.playCoin();
        this.renderPvPSetupModal();
      });
    });
    document.getElementById("btn-pvp-handicap")?.addEventListener("click", () => {
      this.pvpConfig.handicap = !this.pvpConfig.handicap;
      sound.playCoin();
      this.renderPvPSetupModal();
    });
    document.getElementById("btn-pvp-score-reset")?.addEventListener("click", () => {
      this.saveData.pvpScore = { p1: 0, p2: 0 };
      SaveManager.save(this.saveData);
      sound.playCoin();
      this.renderPvPSetupModal();
    });
    const closeSetup = () => document.getElementById("pvp-setup-modal")?.classList.remove("open");
    document.getElementById("btn-pvp-setup-close")?.addEventListener("click", closeSetup);
    document.getElementById("btn-pvp-setup-cancel")?.addEventListener("click", closeSetup);
    document.getElementById("pvp-setup-modal")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "pvp-setup-modal") closeSetup();
    });
    document.getElementById("btn-pvp-setup-start")?.addEventListener("click", () => {
      if (this.pvpConfig.p1Heroes.length !== 2 || this.pvpConfig.p2Heroes.length !== 2) {
        showToast("双方各需选 2 名武将", "error");
        return;
      }
      closeSetup();
      this.startPvP();
    });
  }

  syncPvPHeroButtonsUI(p1List = null, p2List = null) {
    const syncSide = (prefix, heroes) => {
      for (let i = 0; i < 2; i++) {
        const hId = heroes[i];
        const meta = hId ? HERO_META[hId] : null;
        if (!meta) continue;
        const img = document.getElementById(`pvp-${prefix}-hero-${i}-img`);
        const name = document.getElementById(`pvp-${prefix}-hero-${i}-name`);
        const cost = document.getElementById(`pvp-${prefix}-hero-${i}-cost`);
        if (img && meta.avatar) img.src = meta.avatar;
        if (name) name.textContent = meta.name;
        if (cost) cost.textContent = meta.cost || 180;
      }
    };
    syncSide('p1', p1List || this.pvpConfig.p1Heroes);
    syncSide('p2', p2List || this.pvpConfig.p2Heroes);
  }

  getDockHeroId(side, idx) {
    const cfg = this.isCoopRaidMode ? this.bossRaidConfig : this.pvpConfig;
    const list = side === 'p1' ? cfg.p1Heroes : cfg.p2Heroes;
    return list ? list[idx] : null;
  }

  getBossRaidClearedToday() {
    if (!this.saveData.bossRaid || typeof this.saveData.bossRaid !== 'object') {
      this.saveData.bossRaid = { dailyDate: '', dailyCleared: [], bestMult: {}, totalWins: 0 };
    }
    const today = getLocalDateKey();
    if (this.saveData.bossRaid.dailyDate !== today) {
      return [];
    }
    return Array.isArray(this.saveData.bossRaid.dailyCleared) ? this.saveData.bossRaid.dailyCleared : [];
  }

  updateBossRaidNotifyUI() {
    const dot = document.getElementById("menu-boss-raid-dot");
    if (!dot) return;
    const cleared = this.getBossRaidClearedToday();
    dot.classList.toggle("hidden", cleared.length >= BOSS_RAID_LANDLORDS.length);
  }

  openBossRaidModal() {
    const pool = this.getPvPSelectablePool();
    const p1 = (this.bossRaidConfig.p1Heroes || []).filter(id => pool.includes(id)).slice(0, 2);
    const p2 = (this.bossRaidConfig.p2Heroes || []).filter(id => pool.includes(id) && !p1.includes(id)).slice(0, 2);
    const used = new Set([...p1, ...p2]);
    for (const id of pool) {
      if (p1.length < 2 && !used.has(id)) { p1.push(id); used.add(id); }
    }
    for (const id of pool) {
      if (p2.length < 2 && !used.has(id)) { p2.push(id); used.add(id); }
    }
    this.bossRaidConfig.p1Heroes = p1;
    this.bossRaidConfig.p2Heroes = p2;
    this.bossRaidConfig.activePicker = 'p1';
    this.renderBossRaidModal();
    document.getElementById("boss-raid-modal")?.classList.add("open");
  }

  randomizeCoopRaidDraft() {
    const pool = [...this.getPvPSelectablePool()];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    this.bossRaidConfig.p1Heroes = pool.slice(0, 2);
    this.bossRaidConfig.p2Heroes = pool.slice(2, 4);
    sound.playCoin();
    this.renderBossRaidModal();
  }

  renderBossRaidModal() {
    const pool = this.getPvPSelectablePool();
    const cleared = this.getBossRaidClearedToday();
    const bestMult = this.saveData.bossRaid?.bestMult || {};
    const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
    const multCfg = getBossRaidMultiplier(this.bossRaidConfig.mult);
    const isCoop = this.bossRaidConfig.mode === 'coop';

    const dailyBadge = document.getElementById("raid-daily-badge");
    if (dailyBadge) dailyBadge.textContent = `今日首胜 ${cleared.length}/${BOSS_RAID_LANDLORDS.length}`;

    document.getElementById("btn-raid-mode-solo")?.classList.toggle("active", !isCoop);
    document.getElementById("btn-raid-mode-coop")?.classList.toggle("active", isCoop);

    const bossGrid = document.getElementById("raid-boss-grid");
    if (bossGrid) {
      bossGrid.innerHTML = "";
      BOSS_RAID_LANDLORDS.forEach(b => {
        const isCleared = cleared.includes(b.id);
        const best = bestMult[b.id] || 0;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `raid-boss-card ${b.id === landlord.id ? 'active' : ''}`;
        card.style.setProperty('--boss-accent', b.accent);
        const statusHtml = isCleared
          ? `<span class="raid-boss-clear-dot is-cleared">已胜</span>`
          : `<span class="raid-boss-clear-dot is-fresh">首胜</span>`;
        const bestHtml = best > 0 ? `<span class="raid-boss-tag">${best}倍</span>` : '';
        card.innerHTML = `
          ${statusHtml}
          <img class="raid-boss-avatar" src="${b.avatar}" alt="${b.name}" />
          <span class="raid-boss-name">${b.name}</span>
          <div class="raid-boss-meta">
            <span class="raid-boss-tag">${b.terrainTag}</span>
            ${bestHtml}
          </div>
        `;
        card.addEventListener("click", () => {
          this.bossRaidConfig.bossId = b.id;
          sound.playCoin();
          this.renderBossRaidModal();
        });
        bossGrid.appendChild(card);
      });
    }

    document.querySelectorAll("#raid-mult-pills .pvp-opt-pill").forEach(btn => {
      btn.classList.toggle("active", Number(btn.dataset.mult) === multCfg.mult);
    });

    const isFreshFirstWin = !cleared.includes(landlord.id);
    const reward = isFreshFirstWin ? multCfg.firstWin : multCfg.repeatWin;
    const rewardEl = document.getElementById("raid-reward-summary");
    if (rewardEl) {
      const ingotPart = reward.goldIngots > 0 ? ` +${reward.goldIngots}元宝` : '';
      rewardEl.textContent = `${isFreshFirstWin ? '首胜' : '常规'} +${reward.copper}铜 +${reward.silver}银${ingotPart}`;
    }

    const buffTag = document.getElementById("raid-checkin-buff-tag");
    if (buffTag) {
      const cb = sgsSync.getTodayBattleBuffs();
      const parts = [];
      if (cb.armyHpMult > 0) parts.push(`血+${Math.round(cb.armyHpMult * 100)}%`);
      if (cb.startGoldBonus > 0) parts.push(`饷+${cb.startGoldBonus}`);
      if (cb.expMult > 1) parts.push(`经×${cb.expMult}`);
      if (parts.length > 0) {
        buffTag.textContent = `打卡 ${parts.join(' ')}`;
        buffTag.classList.remove("hidden");
      } else {
        buffTag.classList.add("hidden");
      }
    }

    document.getElementById("raid-draft-solo")?.classList.toggle("hidden", isCoop);
    document.getElementById("raid-draft-coop")?.classList.toggle("hidden", !isCoop);
    document.getElementById("btn-raid-random")?.classList.toggle("hidden", !isCoop);

    const hintEl = document.getElementById("raid-picker-hint");
    if (!isCoop) {
      if (hintEl) hintEl.textContent = "点击下方武将加入或替换出战";
      const soloSlots = document.getElementById("raid-solo-slots");
      const selected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
      if (soloSlots) {
        soloSlots.innerHTML = "";
        for (let i = 0; i < 3; i++) {
          const hId = selected[i];
          const meta = hId ? HERO_META[hId] : null;
          const slot = document.createElement("div");
          slot.className = `pvp-draft-slot ${meta ? 'filled' : ''}`;
          if (meta) {
            slot.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>`;
            slot.title = "点击移出";
            slot.addEventListener("click", () => {
              this.saveData.selectedHeroes = this.saveData.selectedHeroes.filter(id => id !== hId);
              SaveManager.save(this.saveData);
              sound.playCoin();
              this.renderBossRaidModal();
            });
          } else {
            slot.textContent = "待选";
          }
          soloSlots.appendChild(slot);
        }
      }
    } else {
      const sideP1 = document.getElementById("raid-draft-side-p1");
      const sideP2 = document.getElementById("raid-draft-side-p2");
      sideP1?.classList.toggle("active", this.bossRaidConfig.activePicker === 'p1');
      sideP2?.classList.toggle("active", this.bossRaidConfig.activePicker === 'p2');
      if (hintEl) hintEl.textContent = this.bossRaidConfig.activePicker === 'p1' ? '正在为 P1 农民选将' : '正在为 P2 农民选将';

      const renderCoopSlots = (containerId, ids, sideKey) => {
        const el = document.getElementById(containerId);
        if (!el) return;
        el.innerHTML = "";
        for (let i = 0; i < 2; i++) {
          const hId = ids[i];
          const meta = hId ? HERO_META[hId] : null;
          const slot = document.createElement("div");
          slot.className = `pvp-draft-slot ${meta ? 'filled' : ''}`;
          if (meta) {
            slot.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>`;
            slot.addEventListener("click", (e) => {
              e.stopPropagation();
              this.bossRaidConfig[sideKey] = this.bossRaidConfig[sideKey].filter(id => id !== hId);
              this.bossRaidConfig.activePicker = sideKey === 'p1Heroes' ? 'p1' : 'p2';
              sound.playCoin();
              this.renderBossRaidModal();
            });
          } else {
            slot.textContent = "待选";
          }
          el.appendChild(slot);
        }
      };
      renderCoopSlots("raid-p1-slots", this.bossRaidConfig.p1Heroes, "p1Heroes");
      renderCoopSlots("raid-p2-slots", this.bossRaidConfig.p2Heroes, "p2Heroes");
    }

    const poolEl = document.getElementById("raid-hero-pool");
    if (poolEl) {
      poolEl.innerHTML = "";
      const soloSelected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
      pool.forEach(hId => {
        const meta = HERO_META[hId];
        if (!meta) return;
        const sgs = SGS_BY_HERO_ID[hId];
        const btn = document.createElement("button");
        btn.type = "button";
        if (!isCoop) {
          const inSolo = soloSelected.includes(hId);
          btn.className = `pvp-pool-pill ${inSolo ? 'picked-p1' : ''}`;
          if (sgs) btn.classList.add(getFactionStyle(sgs.camp).cls);
          const tagHtml = inSolo ? `<span class="pvp-pool-tag p1">出战</span>` : '';
          btn.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>${tagHtml}`;
          btn.addEventListener("click", () => {
            const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
            if (!recruited.includes(hId) && soloSelected.length >= 3) return;
            let next = [...soloSelected];
            if (next.includes(hId)) {
              if (next.length <= 1) return;
              next = next.filter(id => id !== hId);
            } else if (next.length < 3) {
              next.push(hId);
            } else {
              next[2] = hId;
            }
            this.saveData.selectedHeroes = next;
            SaveManager.save(this.saveData);
            sound.playCoin();
            this.renderBossRaidModal();
          });
        } else {
          const active = this.bossRaidConfig.activePicker;
          const inP1 = this.bossRaidConfig.p1Heroes.includes(hId);
          const inP2 = this.bossRaidConfig.p2Heroes.includes(hId);
          const locked = (active === 'p1' && inP2) || (active === 'p2' && inP1);
          btn.className = `pvp-pool-pill ${inP1 ? 'picked-p1' : (inP2 ? 'picked-coop-p2' : '')} ${locked ? 'locked-by-other' : ''}`;
          if (sgs) btn.classList.add(getFactionStyle(sgs.camp).cls);
          btn.disabled = locked;
          const tagHtml = inP1 ? `<span class="pvp-pool-tag p1">P1</span>` : (inP2 ? `<span class="pvp-pool-tag coop-p2">P2</span>` : '');
          btn.innerHTML = `<img src="${meta.avatar}" alt="${meta.name}" /><span>${meta.name}</span>${tagHtml}`;
          btn.addEventListener("click", () => {
            const ownKey = active === 'p1' ? 'p1Heroes' : 'p2Heroes';
            const otherKey = active === 'p1' ? 'p2Heroes' : 'p1Heroes';
            if (this.bossRaidConfig[otherKey].includes(hId)) return;
            if (this.bossRaidConfig[ownKey].includes(hId)) {
              this.bossRaidConfig[ownKey] = this.bossRaidConfig[ownKey].filter(id => id !== hId);
            } else if (this.bossRaidConfig[ownKey].length < 2) {
              this.bossRaidConfig[ownKey].push(hId);
              if (active === 'p1' && this.bossRaidConfig.p1Heroes.length === 2 && this.bossRaidConfig.p2Heroes.length < 2) {
                this.bossRaidConfig.activePicker = 'p2';
              }
            } else {
              this.bossRaidConfig[ownKey][1] = hId;
            }
            sound.playCoin();
            this.renderBossRaidModal();
          });
        }
        poolEl.appendChild(btn);
      });
    }

    const startBtn = document.getElementById("btn-raid-start");
    if (startBtn) {
      const ready = isCoop
        ? (this.bossRaidConfig.p1Heroes.length === 2 && this.bossRaidConfig.p2Heroes.length === 2)
        : ((this.saveData.selectedHeroes || []).length >= 1);
      startBtn.disabled = !ready;
    }
  }

  bindBossRaidEvents() {
    document.getElementById("btn-raid-mode-solo")?.addEventListener("click", () => {
      this.bossRaidConfig.mode = 'solo';
      sound.playCoin();
      this.renderBossRaidModal();
    });
    document.getElementById("btn-raid-mode-coop")?.addEventListener("click", () => {
      this.bossRaidConfig.mode = 'coop';
      sound.playCoin();
      this.renderBossRaidModal();
    });
    document.querySelectorAll("#raid-mult-pills .pvp-opt-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        this.bossRaidConfig.mult = Number(btn.dataset.mult) || 1;
        sound.playCoin();
        this.renderBossRaidModal();
      });
    });
    document.getElementById("raid-draft-side-p1")?.addEventListener("click", () => {
      this.bossRaidConfig.activePicker = 'p1';
      this.renderBossRaidModal();
    });
    document.getElementById("raid-draft-side-p2")?.addEventListener("click", () => {
      this.bossRaidConfig.activePicker = 'p2';
      this.renderBossRaidModal();
    });
    document.getElementById("btn-raid-random")?.addEventListener("click", () => this.randomizeCoopRaidDraft());

    const closeModal = () => document.getElementById("boss-raid-modal")?.classList.remove("open");
    document.getElementById("btn-raid-close")?.addEventListener("click", closeModal);
    document.getElementById("btn-raid-cancel")?.addEventListener("click", closeModal);
    document.getElementById("boss-raid-modal")?.addEventListener("click", (e) => {
      if (e.target && e.target.id === "boss-raid-modal") closeModal();
    });
    document.getElementById("btn-raid-start")?.addEventListener("click", () => {
      if (this.bossRaidConfig.mode === 'coop') {
        if (this.bossRaidConfig.p1Heroes.length !== 2 || this.bossRaidConfig.p2Heroes.length !== 2) {
          showToast("双方农民各需选 2 名武将", "error");
          return;
        }
      } else if (!(this.saveData.selectedHeroes || []).length) {
        showToast("请至少选择 1 名出战武将", "error");
        return;
      }
      closeModal();
      this.startBossRaid();
    });
  }

  startBossRaid() {
    sound.playDrum();
    this.startStage('boss_raid');
  }

  handleCoopBlueHeroDeath(deadUnit) {
    if (!this.isCoopRaidMode || !deadUnit || !this.raidState) return;
    if ((this.raidState.tongzhouCooldownMs || 0) > 0) return;
    const clean = (deadUnit.type || '').replace(/_ch\d+$/, '');
    const isP1Hero = (this.bossRaidConfig.p1Heroes || []).includes(clean);
    const isP2Hero = (this.bossRaidConfig.p2Heroes || []).includes(clean);
    if (!isP1Hero && !isP2Hero) return;

    this.raidState.tongzhouCooldownMs = 8000;
    if (isP1Hero) {
      this.coopP2Gold = Math.round(this.coopP2Gold + 50);
      this.pvpHands.red.speedupRefill(2200);
      this.battle.addFloatingText("🤝 同舟共济 · P2 +50铜", this.canvas.width * 0.42, this.battle.groundY - 120, '#0f766e', 1.7);
    } else {
      this.gold = Math.round(this.gold + 50);
      this.pvpHands.blue.speedupRefill(2200);
      this.battle.addFloatingText("🤝 同舟共济 · P1 +50铜", this.canvas.width * 0.42, this.battle.groundY - 120, '#0284c7', 1.7);
    }
    sound.playUpgrade();
  }

  updateBossRaidAI() {
    if (!this.isBossRaidMode || !this.battle || this.battle.isGameOver) return;
    const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
    const multCfg = getBossRaidMultiplier(this.bossRaidConfig.mult);
    const redCastle = this.battle.redCastle;
    const blueCastle = this.battle.blueCastle;
    const boss = this.battle.bossRaidBossUnit;

    // 二阶段「飞扬」狂暴检测：红城或魔将本体血量 <= 50%
    if (!this.raidState.phase2Triggered) {
      const castleLow = redCastle && !redCastle.isDead && (redCastle.hp / redCastle.maxHp) <= 0.5;
      const bossLow = boss && !boss.isDead && (boss.hp / boss.maxHp) <= 0.5;
      if (castleLow || bossLow) {
        this.raidState.phase2Triggered = true;
        this.enemyGoldRate = Math.round(this.enemyGoldRate * 1.3);
        this.battle.triggerLandlordFeiyang(landlord);
        landlord.escortWave.forEach((unitType, idx) => {
          this.addBattleTimer(() => {
            if (this.gameState === "battling" && this.isBossRaidMode) {
              this.battle.spawnUnit(unitType, 'red');
            }
          }, idx * 280);
        });
        const objStatus = this._getHudEl("hud-obj-status");
        if (objStatus) {
          objStatus.textContent = "二阶 · 飞扬";
          objStatus.style.color = "#dc2626";
          this._hudVals._objText = "二阶 · 飞扬";
          this._hudVals._objColor = "#dc2626";
        }
      }
    }

    // 父子合力主城危急「同舟共济」（一次性双人各 +50 铜钱并速补手牌）
    if (this.isCoopRaidMode && !this.raidState.castleEmergencyTriggered && blueCastle && !blueCastle.isDead && (blueCastle.hp / blueCastle.maxHp) <= 0.4) {
      this.raidState.castleEmergencyTriggered = true;
      this.gold = Math.round(this.gold + 50);
      this.coopP2Gold = Math.round(this.coopP2Gold + 50);
      this.pvpHands.blue.speedupRefill(2600);
      this.pvpHands.red.speedupRefill(2600);
      this.battle.addFloatingText("🤝 同舟共济 · 全军补给 +50铜", this.canvas.width * 0.35, this.battle.groundY - 135, '#0f766e', 1.8);
      sound.playHeroHorn();
    }

    // 魔将本体阵亡且红城未破：18 秒后重新返场
    if (boss && boss.isDead && redCastle && !redCastle.isDead) {
      this.raidState.bossRespawnTimerMs = (this.raidState.bossRespawnTimerMs || 0) + (1000 / 60);
      if (this.raidState.bossRespawnTimerMs >= 18000) {
        this.raidState.bossRespawnTimerMs = 0;
        this.battle.bossRaidBossUnit = null;
        this.battle.spawnRaidLandlord(landlord, multCfg, 0.65);
      }
    }

    // 常规护卫兵出兵节奏
    if (this.enemySpawnCooldownTimer > 0) {
      this.enemySpawnCooldownTimer--;
      return;
    }
    const pool = [
      { type: 'infantry', cost: 50 },
      { type: 'archer', cost: 75 },
      { type: 'cavalry', cost: 120 },
      { type: 'catapult', cost: 160 }
    ];
    const escortPref = landlord.escortWave[Math.floor(Math.random() * landlord.escortWave.length)];
    const chosen = Math.random() < 0.55
      ? (pool.find(p => p.type === escortPref) || pool[0])
      : pool[Math.floor(Math.random() * pool.length)];
    if (this.enemyGold >= chosen.cost) {
      this.enemyGold -= chosen.cost;
      this.battle.spawnUnit(chosen.type, 'red');
      const baseCd = this.raidState.phase2Triggered ? 95 : 130;
      this.enemySpawnCooldownTimer = baseCd + Math.floor(Math.random() * 40);
    }
  }

  startPvP() {
    sound.playDrum();
    this.startStage('pvp');
  }

  playPvPCard(team, slotIdx) {
    if (this.gameState !== "battling" || (!this.isPvPMode && !this.isCoopRaidMode)) return { ok: false, reason: 'state' };
    const hand = this.pvpHands[team];
    if (!hand) return { ok: false, reason: 'hand' };
    const slot = hand.slots[slotIdx];
    if (!slot || !slot.card) return { ok: false, reason: 'empty' };

    const card = slot.card;
    const isP1 = team === 'blue';

    // 父子合力讨伐模式：P1 与 P2 均为蓝方农民，但各自独立扣减与返还军饷
    if (this.isCoopRaidMode) {
      const getGold = () => (isP1 ? this.gold : this.coopP2Gold);
      const spendGold = (cost) => {
        if (isP1) this.gold = Math.max(0, this.gold - cost);
        else this.coopP2Gold = Math.max(0, this.coopP2Gold - cost);
      };
      const onGoldDelta = (delta) => {
        if (isP1) this.gold = Math.max(0, Math.round(this.gold + delta));
        else this.coopP2Gold = Math.max(0, Math.round(this.coopP2Gold + delta));
      };
      const isRaidCounter = card.id === 'wuxie' && this.raidPendingTricks.length > 0;
      const res = hand.playSlot(slotIdx, {
        app: this,
        battle: this.battle,
        team: 'blue',
        isCoop: true,
        raidCounter: isRaidCounter,
        getGold,
        spendGold,
        onGoldDelta
      });
      if (res.ok) {
        if (isRaidCounter) {
          const canceled = this.raidPendingTricks.shift();
          sound.playUpgrade();
          if (canceled) {
            this.battle.addFloatingText(`🛡️ ${isP1 ? 'P1' : 'P2'} 破除【${canceled.card.name}】`, this.canvas.width * 0.5, this.battle.groundY - 150, '#0284c7', 1.7);
          }
          return { ok: true, countered: canceled?.card?.id };
        }
        sound.playCoin();
      }
      return res;
    }

    const isBlue = team === 'blue';
    const enemyTeam = isBlue ? 'red' : 'blue';
    const onGoldDelta = (delta) => {
      if (isBlue) this.gold = Math.max(0, Math.round(this.gold + delta));
      else this.enemyGold = Math.max(0, Math.round(this.enemyGold + delta));
    };

    // 1. 优先判定是否正在反制对方飞行中的锦囊
    if (card.id === 'wuxie') {
      const targetIdx = this.pvpPendingTricks.findIndex(t => t.defenderTeam === team);
      if (targetIdx >= 0) {
        const res = hand.playSlot(slotIdx, { app: this, battle: this.battle, team, onGoldDelta, pvpCounter: true });
        if (res.ok) {
          const canceled = this.pvpPendingTricks.splice(targetIdx, 1)[0];
          sound.playUpgrade();
          this.battle.addFloatingText(`🛡️ 反制【${canceled.card.name}】`, this.canvas.width * 0.5, this.battle.groundY - 150, '#0284c7', 1.7);
          return { ok: true, countered: canceled.card.id };
        }
        return res;
      }
    }

    // 2. 进攻/控制类锦囊进入 1.5s 实时飞行反制窗口
    if (COUNTERABLE_PVP_CARDS.has(card.id)) {
      const res = hand.playSlot(slotIdx, { app: this, battle: this.battle, team, onGoldDelta, skipExecute: true });
      if (res.ok) {
        sound.playHeroHorn();
        this.pvpPendingTricks.push({
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          casterTeam: team,
          defenderTeam: enemyTeam,
          card: res.card,
          remainingMs: 1500,
          maxMs: 1500
        });
        return { ok: true, pending: true, card: res.card };
      }
      return res;
    }

    // 3. 基本牌（桃/酒）或主动护盾无懈立刻结算
    const res = hand.playSlot(slotIdx, { app: this, battle: this.battle, team, onGoldDelta });
    if (res.ok) sound.playCoin();
    return res;
  }

  // 双人对决 / 父子合力专属出兵调度
  spawnPvPUnit(team, type, cost) {
    if (this.gameState !== "battling" || (!this.isPvPMode && !this.isCoopRaidMode)) return;
    if (!type) return;
    const isP1 = team === 'blue';

    if (this.isCoopRaidMode) {
      if (this.battle.isHeroType(type) && this.battle.isHeroAlive(type, 'blue')) {
        const heroUnit = this.battle.blueUnits.find(u => !u.isDead && (u.type === type || u.type.startsWith(type)));
        if (heroUnit && heroUnit.canCastUltimate()) {
          heroUnit.castUltimate(this.battle);
        }
        return;
      }
      const curGold = isP1 ? this.gold : this.coopP2Gold;
      if (curGold < cost) return;
      if (isP1) this.gold -= cost;
      else this.coopP2Gold -= cost;
      const unit = this.battle.spawnUnit(type, 'blue');
      if (unit) {
        if (this.battle.isHeroType(type)) sound.playHeroHorn();
        else sound.playSpawn(type);
      }
      return;
    }

    const isBlue = team === 'blue';
    const curGold = isBlue ? this.gold : this.enemyGold;
    if (curGold < cost) return;

    if (this.battle.isHeroType(type) && this.battle.isHeroAlive(type, team)) {
      return;
    }

    if (isBlue) this.gold -= cost;
    else this.enemyGold -= cost;

    const unit = this.battle.spawnUnit(type, team);
    if (unit) {
      if (this.battle.isHeroType(type)) sound.playHeroHorn();
      else sound.playSpawn(type);
    }
  }

  // 释放锦囊计谋 (执行严格 CD 与军费扣减)
  castStratagem(id, fn) {
    if (this.gameState !== "battling") return;
    const cost = this.stratagemCost[id] || 100;
    const currentCD = this.stratagemCD[id] || 0;

    if (this.gold >= cost && currentCD <= 0) {
      this.gold -= cost;
      this.stratagemCD[id] = this.stratagemMaxCD[id] || 30;
      fn();
    }
  }

  // 绑定全局导航与出兵事件
  bindGlobalEvents() {
    window.addEventListener("resize", () => {
      this.battle.resize();
    });

    // 主菜单按钮
    document.getElementById("btn-menu-campaign")?.addEventListener("click", () => {
      sound.playDrum();
      this.switchView("map");
    });

    // 双人对决入口（打开选将弹窗）
    document.getElementById("btn-menu-pvp")?.addEventListener("click", () => {
      sound.playDrum();
      this.openPvPSetupModal();
    });

    // 讨伐魔将（斗地主）入口
    document.getElementById("btn-menu-tavern")?.addEventListener("click", () => {
      sound.playDrum();
      this.openTavernMode();
    });
    document.getElementById("btn-menu-boss-raid")?.addEventListener("click", () => {
      sound.playDrum();
      this.openBossRaidModal();
    });

    // PWA 离线指南弹窗绑定
    document.getElementById("btn-menu-pwa-install")?.addEventListener("click", () => {
      sound.playDrum();
      document.getElementById("modal-pwa-guide")?.classList.remove("hidden");
    });
    document.getElementById("btn-close-pwa-guide")?.addEventListener("click", () => {
      document.getElementById("modal-pwa-guide")?.classList.add("hidden");
    });

    // 铜雀演武 · 无尽试炼入口绑定
    document.getElementById("btn-menu-endless")?.addEventListener("click", () => {
      sound.playDrum();
      this.openPreBattleModal('endless');
    });
    document.getElementById("btn-map-endless")?.addEventListener("click", () => {
      sound.playDrum();
      this.openPreBattleModal('endless');
    });

    // PvP 双人操作盘多指 pointerdown 绑定（兼容 iPad 同屏点触与桌面鼠标）
    const bindPvPPointer = (id, handler) => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener("pointerdown", (e) => {
        if (btn.disabled) return;
        e.preventDefault();
        handler();
      });
    };

    const pvpTroopBtns = [
      { id: "pvp-btn-p1-infantry", team: "blue", type: "infantry", cost: 50 },
      { id: "pvp-btn-p1-archer", team: "blue", type: "archer", cost: 75 },
      { id: "pvp-btn-p1-cavalry", team: "blue", type: "cavalry", cost: 120 },
      { id: "pvp-btn-p1-catapult", team: "blue", type: "catapult", cost: 160 },
      { id: "pvp-btn-p2-infantry", team: "red", type: "infantry", cost: 50 },
      { id: "pvp-btn-p2-archer", team: "red", type: "archer", cost: 75 },
      { id: "pvp-btn-p2-cavalry", team: "red", type: "cavalry", cost: 120 },
      { id: "pvp-btn-p2-catapult", team: "red", type: "catapult", cost: 160 }
    ];
    pvpTroopBtns.forEach(item => {
      bindPvPPointer(item.id, () => this.spawnPvPUnit(item.team, item.type, item.cost));
    });

    bindPvPPointer("pvp-btn-p1-hero-0", () => { const id = this.getDockHeroId('p1', 0); if (id) this.spawnPvPUnit("blue", id, HERO_META[id]?.cost || 180); });
    bindPvPPointer("pvp-btn-p1-hero-1", () => { const id = this.getDockHeroId('p1', 1); if (id) this.spawnPvPUnit("blue", id, HERO_META[id]?.cost || 180); });
    bindPvPPointer("pvp-btn-p2-hero-0", () => { const id = this.getDockHeroId('p2', 0); if (id) this.spawnPvPUnit("red", id, HERO_META[id]?.cost || 180); });
    bindPvPPointer("pvp-btn-p2-hero-1", () => { const id = this.getDockHeroId('p2', 1); if (id) this.spawnPvPUnit("red", id, HERO_META[id]?.cost || 180); });

    bindPvPPointer("pvp-btn-p1-card-0", () => this.playPvPCard("blue", 0));
    bindPvPPointer("pvp-btn-p1-card-1", () => this.playPvPCard("blue", 1));
    bindPvPPointer("pvp-btn-p2-card-0", () => this.playPvPCard("red", 0));
    bindPvPPointer("pvp-btn-p2-card-1", () => this.playPvPCard("red", 1));

    // 战歌 BGM 开关
    document.getElementById("btn-bgm-toggle")?.addEventListener("click", () => {
      const playing = sound.toggleBgm();
      const textEl = document.getElementById("btn-bgm-text");
      if (textEl) textEl.textContent = playing ? "🎵 开" : "🔇 关";
    });

    // 战场快捷按键操控 (单人模式 1~7，双人模式 P1: 1~4/Q/W, P2: 7~0/O/P/小键盘)
    window.addEventListener("keydown", (e) => {
      if (this.gameState !== "battling") return;
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

      if (this.isPvPMode || this.isCoopRaidMode) {
        // P1 蓝方/农民按键: 1~4 出兵, Q W 出将, E R 出手牌
        if (e.code === "Digit1") this.spawnPvPUnit("blue", "infantry", 50);
        else if (e.code === "Digit2") this.spawnPvPUnit("blue", "archer", 75);
        else if (e.code === "Digit3") this.spawnPvPUnit("blue", "cavalry", 120);
        else if (e.code === "Digit4") this.spawnPvPUnit("blue", "catapult", 160);
        else if (e.code === "KeyQ") { const id = this.getDockHeroId('p1', 0); if (id) this.spawnPvPUnit("blue", id, HERO_META[id]?.cost || 180); }
        else if (e.code === "KeyW") { const id = this.getDockHeroId('p1', 1); if (id) this.spawnPvPUnit("blue", id, HERO_META[id]?.cost || 180); }
        else if (e.code === "KeyE") this.playPvPCard("blue", 0);
        else if (e.code === "KeyR") this.playPvPCard("blue", 1);

        // P2 红方/农民按键: 7~0 出兵, O P 出将, K L / [ ] 出手牌
        else if (e.code === "Digit7" || e.code === "Numpad1") this.spawnPvPUnit("red", "infantry", 50);
        else if (e.code === "Digit8" || e.code === "Numpad2") this.spawnPvPUnit("red", "archer", 75);
        else if (e.code === "Digit9" || e.code === "Numpad3") this.spawnPvPUnit("red", "cavalry", 120);
        else if (e.code === "Digit0" || e.code === "Numpad4") this.spawnPvPUnit("red", "catapult", 160);
        else if (e.code === "KeyO" || e.code === "Numpad5") { const id = this.getDockHeroId('p2', 0); if (id) this.spawnPvPUnit("red", id, HERO_META[id]?.cost || 180); }
        else if (e.code === "KeyP" || e.code === "Numpad6") { const id = this.getDockHeroId('p2', 1); if (id) this.spawnPvPUnit("red", id, HERO_META[id]?.cost || 180); }
        else if (e.code === "KeyK" || e.code === "BracketLeft") this.playPvPCard("red", 0);
        else if (e.code === "KeyL" || e.code === "BracketRight") this.playPvPCard("red", 1);
        return;
      }

      const selected = Array.isArray(this.saveData.selectedHeroes) ? this.saveData.selectedHeroes : [];
      if (e.code === "Digit1" || e.code === "Numpad1") {
        if (selected[0]) {
          const meta = HERO_META[selected[0]];
          if (meta) document.getElementById(meta.btnId)?.click();
        }
      } else if (e.code === "Digit2" || e.code === "Numpad2") {
        if (selected[1]) {
          const meta = HERO_META[selected[1]];
          if (meta) document.getElementById(meta.btnId)?.click();
        }
      } else if (e.code === "Digit3" || e.code === "Numpad3") {
        if (selected[2]) {
          const meta = HERO_META[selected[2]];
          if (meta) document.getElementById(meta.btnId)?.click();
        }
      } else if (e.code === "Digit4" || e.code === "Numpad4") {
        document.getElementById("btn-spawn-infantry")?.click();
      } else if (e.code === "Digit5" || e.code === "Numpad5") {
        document.getElementById("btn-spawn-archer")?.click();
      } else if (e.code === "Digit6" || e.code === "Numpad6") {
        document.getElementById("btn-spawn-cavalry")?.click();
      } else if (e.code === "Digit7" || e.code === "Numpad7") {
        document.getElementById("btn-spawn-catapult")?.click();
      } else if (e.code === "KeyQ") {
        this.playSgsHandSlot(0);
      } else if (e.code === "KeyW") {
        this.playSgsHandSlot(1);
      } else if (e.code === "KeyE") {
        this.playSgsHandSlot(2);
      }
    });

    // 移动端横屏引导忽略按钮
    document.getElementById("btn-dismiss-orientation-tip")?.addEventListener("click", () => {
      document.body.classList.add("dismiss-orientation-tip");
    });

    document.getElementById("btn-menu-workshop")?.addEventListener("click", () => {
      sound.playCoin();
      this.switchView("workshop");
    });

    document.getElementById("btn-menu-armory")?.addEventListener("click", () => {
      sound.playCoin();
      this.switchView("armory");
    });

    document.getElementById("btn-map-to-armory")?.addEventListener("click", () => {
      sound.playCoin();
      this.switchView("armory");
    });

    document.getElementById("btn-menu-gallery")?.addEventListener("click", () => {
      sound.playCoin();
      this.switchView("gallery");
    });

    const syncSoundButtonsUI = () => {
      const titleSoundText = document.getElementById("title-sound-text");
      if (titleSoundText) titleSoundText.textContent = sound.enabled ? "音效开" : "音效关";
      const hudSoundLabel = document.getElementById("hud-sound-label");
      if (hudSoundLabel) hudSoundLabel.textContent = sound.enabled ? "音效" : "静音";
      const soundBtn = document.getElementById("btn-sound-toggle");
      if (soundBtn) soundBtn.classList.toggle("muted", !sound.enabled);
    };

    const toggleAllAudio = () => {
      sound.enabled = !sound.enabled;
      if (!sound.enabled) {
        sound.stopBgm();
        if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
      } else if (this.currentView === "battle" && this.gameState === "battling") {
        sound.startBgm();
      }
      syncSoundButtonsUI();
    };

    document.getElementById("btn-menu-sound")?.addEventListener("click", toggleAllAudio);
    document.getElementById("btn-sound-toggle")?.addEventListener("click", toggleAllAudio);

    document.getElementById("btn-battle-pause")?.addEventListener("click", () => {
      if (this.gameState !== "battling") return;
      this.isBattlePaused = !this.isBattlePaused;
      this._tickAccumulator = 0;
      const pauseTextEl = document.getElementById("btn-pause-text");
      if (pauseTextEl) pauseTextEl.textContent = this.isBattlePaused ? "▶️" : "⏸️";
      sound.playCoin();
    });

    document.getElementById("btn-battle-speed")?.addEventListener("click", () => {
      this.battleSpeed = this.battleSpeed === 1 ? 2 : 1;
      const speedTextEl = document.getElementById("btn-speed-text");
      if (speedTextEl) speedTextEl.textContent = `${this.battleSpeed}x`;
      sound.playCoin();
    });

    // 各页面返回按钮
    document.getElementById("btn-map-back")?.addEventListener("click", () => this.switchView("title"));
    document.getElementById("btn-workshop-back")?.addEventListener("click", () => this.switchView("title"));
    document.getElementById("btn-armory-back")?.addEventListener("click", () => this.switchView("title"));
    document.getElementById("btn-gallery-back")?.addEventListener("click", () => this.switchView("title"));
    document.getElementById("btn-battle-quit-map")?.addEventListener("click", () => {
      this.clearBattleTimers();
      sound.stopBgm();
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try { window.speechSynthesis.cancel(); } catch (e) {}
      }
      this.gameState = "idle";
      this.switchView("map");
    });

    // 结算面板操作
    const handleCloseResultModal = () => {
      document.getElementById("battle-result-modal")?.classList.remove("open");
      if (this.pendingRankPromotion) {
        const promo = this.pendingRankPromotion;
        this.pendingRankPromotion = null;
        this.openRankPromotionModal(promo);
      }
    };

    // 结算面板前往武库
    document.getElementById("btn-res-to-armory")?.addEventListener("click", () => {
      handleCloseResultModal();
      this.switchView("armory");
    });

    // 结算面板再次挑战刷专属碎片（PvP 复用为「选将」，讨伐魔将复用为「换魔将」）
    document.getElementById("btn-res-farm-again")?.addEventListener("click", () => {
      handleCloseResultModal();
      sound.playCoin();
      if (this.isPvPMode) {
        this.switchView("title");
        this.openPvPSetupModal();
        return;
      }
      if (this.isBossRaidMode) {
        this.switchView("title");
        this.openBossRaidModal();
        return;
      }
      this.startStage(this.currentStageId);
    });

    // 绝世神兵爆落弹窗操作
    const closeEpicLoot = () => {
      document.getElementById("modal-epic-loot")?.classList.remove("open");
      document.getElementById("battle-result-modal")?.classList.add("open");
    };
    document.getElementById("btn-epic-loot-goto-armory")?.addEventListener("click", () => {
      document.getElementById("modal-epic-loot")?.classList.remove("open");
      this.switchView("armory");
    });
    document.getElementById("btn-epic-loot-close")?.addEventListener("click", closeEpicLoot);
    document.getElementById("btn-epic-loot-close-corner")?.addEventListener("click", closeEpicLoot);
    const modalEpicLoot = document.getElementById("modal-epic-loot");
    modalEpicLoot?.addEventListener("click", (e) => {
      if (e.target === modalEpicLoot) closeEpicLoot();
    });

    // 战前布阵弹窗
    const prebattleModal = document.getElementById("prebattle-modal");
    const closePrebattle = () => {
      prebattleModal?.classList.remove("open");
    };

    document.getElementById("btn-prebattle-cancel")?.addEventListener("click", closePrebattle);
    document.getElementById("btn-prebattle-close-corner")?.addEventListener("click", closePrebattle);

    prebattleModal?.addEventListener("click", (e) => {
      if (e.target === prebattleModal) {
        closePrebattle();
      }
    });

    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape" || e.key === "Esc") {
        if (prebattleModal && prebattleModal.classList.contains("open")) {
          closePrebattle();
        }
      }
    });

    document.getElementById("btn-prebattle-start")?.addEventListener("click", () => {
      this.startStage(this.currentStageId);
    });

    // 鼠标移动与定点扔炸弹
    this.canvas.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.aimMouseX = e.clientX - rect.left;
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.aimMouseX = null;
    });

    this.canvas.addEventListener("click", (e) => {
      if (this.gameState !== "battling") return;

      const rect = this.canvas.getBoundingClientRect();
      const clickX = e.clientX - rect.left;

      if (clickX >= 100 && this.gold >= 90) {
        this.gold -= 90;
        this.battle.throwBombTo(clickX);
      }
    });

    // 基础兵种与器械 (并记录近期出兵战术供敌方 AI 侦测反制)
    document.getElementById("btn-spawn-infantry")?.addEventListener("click", () => {
      if (this.gameState === "battling" && this.gold >= 50) {
        this.gold -= 50;
        this.recordPlayerSpawn("infantry");
        this.battle.spawnUnit("infantry", "blue");
        sound.playDrum();
      }
    });

    document.getElementById("btn-spawn-archer")?.addEventListener("click", () => {
      if (this.gameState === "battling" && this.gold >= 75) {
        this.gold -= 75;
        this.recordPlayerSpawn("archer");
        this.battle.spawnUnit("archer", "blue");
        sound.playCoin();
      }
    });

    document.getElementById("btn-spawn-cavalry")?.addEventListener("click", () => {
      if (this.gameState === "battling" && this.gold >= 120) {
        this.gold -= 120;
        this.recordPlayerSpawn("cavalry");
        this.battle.spawnUnit("cavalry", "blue");
        sound.playDrum();
      }
    });

    document.getElementById("btn-spawn-catapult")?.addEventListener("click", () => {
      if (this.gameState === "battling" && this.gold >= 160) {
        this.gold -= 160;
        this.recordPlayerSpawn("catapult");
        this.battle.spawnUnit("catapult", "blue");
        sound.playDrum();
        this.battle.addFloatingText("🚜 投石巨车出击！超远滚石轰击！", 120, this.battle.groundY - 50, "#b45309", 1.4);
      }
    });

    document.getElementById("btn-throw-bomb")?.addEventListener("click", () => {
      if (this.gameState !== "battling") return;
      if (this.bombCD > 0) {
        sound.playDrum();
        this.battle.addFloatingText(`⏳ 火雷装填中 (${this.bombCD}s)`, 140, this.battle.groundY - 50, "#f59e0b", 1.3);
        return;
      }
      if (this.gold >= 90) {
        this.gold -= 90;
        this.bombCD = this.bombMaxCD || 6;
        const targetX = this.aimMouseX && this.aimMouseX >= 120 ? this.aimMouseX : this.canvas.width * 0.65;
        this.battle.throwBombTo(targetX);
      }
    });

    // 动态名将召唤与绝技点击统一由 updateBattleDeckVisibility 按选中编队绑定，此处不再重复绑定以免双重触发

    // 三国杀 3 槽动态手牌点击绑定
    [0, 1, 2].forEach(idx => {
      document.getElementById(`btn-sgs-card-${idx}`)?.addEventListener("click", () => {
        this.playSgsHandSlot(idx);
      });
    });

    // 结算面板返回地图/关闭/下一关/重战路由（统一单一监听，不再被 PvP/无尽覆写 onclick）
    const returnToMap = () => {
      handleCloseResultModal();
      this.switchView((this.isPvPMode || this.isBossRaidMode) ? "title" : "map");
    };

    document.getElementById("btn-res-return-map")?.addEventListener("click", returnToMap);
    document.getElementById("btn-result-close-corner")?.addEventListener("click", returnToMap);

    const resultModal = document.getElementById("battle-result-modal");
    resultModal?.addEventListener("click", (e) => {
      if (e.target === resultModal) returnToMap();
    });

    document.getElementById("btn-res-to-workshop")?.addEventListener("click", () => {
      handleCloseResultModal();
      this.switchView("workshop");
    });

    document.getElementById("btn-res-next-stage")?.addEventListener("click", () => {
      handleCloseResultModal();
      if (this.isPvPMode || this.isBossRaidMode) {
        this.switchView("title");
        return;
      }
      if (this.isEndlessMode) {
        this.startStage('endless');
        return;
      }
      const currentFactionChapters = this.getFactionChapters();
      if (this.currentStageId < currentFactionChapters.length) {
        this.openPreBattleModal(this.currentStageId + 1);
      } else {
        this.switchView("map");
      }
    });

    document.getElementById("btn-res-retry-battle")?.addEventListener("click", () => {
      handleCloseResultModal();
      if (this.isPvPMode) {
        this.startPvP();
        return;
      }
      if (this.isBossRaidMode) {
        this.startBossRaid();
        return;
      }
      this.startStage(this.currentStageId);
    });

    // 键盘快捷监听：神兵爆落与结算弹窗（Esc退出到地图，Enter/Space快捷推进）
    window.addEventListener("keydown", (e) => {
      const epicLootModal = document.getElementById("modal-epic-loot");
      if (epicLootModal && epicLootModal.classList.contains("open")) {
        if (e.code === "Escape" || e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          closeEpicLoot();
          return;
        }
      }

      const resModal = document.getElementById("battle-result-modal");
      if (resModal && resModal.classList.contains("open")) {
        if (e.code === "Escape") {
          e.preventDefault();
          returnToMap();
          return;
        }
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          const nextBtn = document.getElementById("btn-res-next-stage");
          const retryBtn = document.getElementById("btn-res-retry-battle");
          if (nextBtn && !nextBtn.classList.contains("hidden")) {
            nextBtn.click();
          } else if (retryBtn && !retryBtn.classList.contains("hidden")) {
            retryBtn.click();
          }
          return;
        }
      }
    });
  }

  // 渲染将印馆（五大三国杀将印 + 钱庄银两兑换）
  renderWorkshopView() {
    const copperEl = document.getElementById("workshop-copper-display");
    if (copperEl) copperEl.textContent = this.saveData.copper || 0;
    const silverEl = document.getElementById("workshop-silver-display");
    if (silverEl) silverEl.textContent = this.saveData.silver || 0;

    if (!this.saveData.seals) {
      this.saveData.seals = { huwei: 0, shenshe: 0, xiaoqi: 0, qice: 0, jiancheng: 0 };
    }

    const copper = this.saveData.copper || 0;
    const silver = this.saveData.silver || 0;

    const btnEx100 = document.getElementById("btn-copper-exchange-100");
    const btnEx260 = document.getElementById("btn-copper-exchange-260");
    if (btnEx100) {
      btnEx100.disabled = copper < 500;
      btnEx100.textContent = copper >= 500 ? "500 铜" : "不足";
    }
    if (btnEx260) {
      btnEx260.disabled = copper < 1200;
      btnEx260.textContent = copper >= 1200 ? "1200 铜" : "不足";
    }

    const gridEl = document.getElementById("workshop-seals-grid");
    if (!gridEl) return;
    gridEl.innerHTML = "";

    GENERAL_SEALS_CONFIG.forEach(seal => {
      const lv = Math.max(0, Math.min(seal.maxLevel, Number(this.saveData.seals[seal.id]) || 0));
      const isMax = lv >= seal.maxLevel;
      const costSilver = isMax ? 0 : getSealUpgradeCost(lv);
      const canSilver = !isMax && silver >= costSilver;
      const deficit = Math.max(0, costSilver - silver);
      const neededCopper = deficit * 5;
      const canAuto = !isMax && !canSilver && copper >= neededCopper;

      const card = document.createElement("div");
      card.className = "shop-item-card seal-item-card";
      card.id = `card-seal-${seal.id}`;

      let btnLabel = "满级";
      let btnCls = "btn-buy-upgrade btn-upgrade-maxed";
      let disabledAttr = "disabled";
      if (!isMax) {
        if (canSilver) {
          btnLabel = `${costSilver} 银`;
          btnCls = "btn-buy-upgrade";
          disabledAttr = "";
        } else if (canAuto) {
          btnLabel = `补 ${neededCopper} 铜`;
          btnCls = "btn-buy-upgrade btn-upgrade-autoconvert";
          disabledAttr = "";
        } else {
          btnLabel = "不足";
          btnCls = "btn-buy-upgrade";
          disabledAttr = "disabled";
        }
      }

      card.innerHTML = `
        <div class="shop-item-icon seal-icon-stamp">${seal.icon}</div>
        <div class="shop-item-name">${seal.name}</div>
        <div class="seal-lv-badge">Lv.${lv}/${seal.maxLevel}</div>
        <div class="shop-item-desc seal-stat-desc">${seal.statText(lv)}</div>
        <button type="button" class="${btnCls}" data-seal-id="${seal.id}" ${disabledAttr}>${btnLabel}</button>
      `;

      const btn = card.querySelector("button");
      if (btn && !isMax) {
        btn.addEventListener("click", () => {
          this.upgradeGeneralSeal(seal.id);
        });
      }

      gridEl.appendChild(card);
    });
  }

  upgradeGeneralSeal(sealId) {
    const seal = GENERAL_SEALS_CONFIG.find(s => s.id === sealId);
    if (!seal) return;
    if (!this.saveData.seals) {
      this.saveData.seals = { huwei: 0, shenshe: 0, xiaoqi: 0, qice: 0, jiancheng: 0 };
    }
    const lv = Math.max(0, Math.min(seal.maxLevel, Number(this.saveData.seals[sealId]) || 0));
    if (lv >= seal.maxLevel) return;

    const costSilver = getSealUpgradeCost(lv);
    const silver = this.saveData.silver || 0;
    const copper = this.saveData.copper || 0;

    if (silver >= costSilver) {
      this.saveData.silver -= costSilver;
      this.saveData.seals[sealId] = lv + 1;
      SaveManager.save(this.saveData);
      this.applyUpgradesToBattle();
      sound.playCoin();
      showToast(`${seal.name} 升至 Lv.${lv + 1}`);
      this.renderWorkshopView();
      return;
    }

    const neededCopper = (costSilver - silver) * 5;
    if (copper >= neededCopper) {
      this.saveData.silver = 0;
      this.saveData.copper -= neededCopper;
      this.saveData.seals[sealId] = lv + 1;
      SaveManager.save(this.saveData);
      this.applyUpgradesToBattle();
      sound.playCoin();
      showToast(`${seal.name} 升至 Lv.${lv + 1}（铜钱补差）`);
      this.renderWorkshopView();
      return;
    }

    showToast("银两与铜钱不足", "error");
  }

  // 绑定将印馆钱庄兑换事件
  bindWorkshopEvents() {
    const buyWithCopper = (cost, fn, tip) => {
      if ((this.saveData.copper || 0) >= cost) {
        this.saveData.copper -= cost;
        fn();
        SaveManager.save(this.saveData);
        this.applyUpgradesToBattle();
        sound.playCoin();
        if (tip) showToast(tip);
        this.renderWorkshopView();
      } else {
        showToast(`铜钱不足 ${cost}`, "error");
      }
    };

    document.getElementById("btn-copper-exchange-100")?.addEventListener("click", () => {
      buyWithCopper(500, () => {
        this.saveData.silver = (this.saveData.silver || 0) + 100;
      }, "兑换 100 银两");
    });

    document.getElementById("btn-copper-exchange-260")?.addEventListener("click", () => {
      buyWithCopper(1200, () => {
        this.saveData.silver = (this.saveData.silver || 0) + 260;
      }, "兑换 260 银两");
    });
  }

  // 绑定军资武库事件
  bindArmoryEvents() {
    // Tab 切换
    const tabs = [
      { id: "btn-armory-tab-heroes", tab: "heroes" },
      { id: "btn-armory-tab-forge", tab: "forge" },
      { id: "btn-armory-tab-shop", tab: "shop" }
    ];
    tabs.forEach(t => {
      document.getElementById(t.id)?.addEventListener("click", () => {
        this.currentArmoryTab = t.tab;
        sound.playCoin();
        tabs.forEach(item => {
          const btn = document.getElementById(item.id);
          if (btn) {
            if (item.tab === t.tab) btn.classList.add("active");
            else btn.classList.remove("active");
          }
        });
        this.renderArmoryView();
      });
    });

    // 装备四槽位更换按钮（武器 / 防具 / -1进攻马 / +1防御马）
    document.getElementById("btn-change-weapon")?.addEventListener("click", () => this.openEquipPicker("weapon"));
    document.getElementById("btn-change-armor")?.addEventListener("click", () => this.openEquipPicker("armor"));
    document.getElementById("btn-change-mount_off")?.addEventListener("click", () => this.openEquipPicker("mount_off"));
    document.getElementById("btn-change-mount_def")?.addEventListener("click", () => this.openEquipPicker("mount_def"));

    // 关闭装配弹窗
    document.getElementById("btn-picker-close")?.addEventListener("click", () => {
      document.getElementById("modal-equip-picker")?.classList.remove("open");
    });

    // 升星打造 / 碎片合成统一单一按钮监听
    document.getElementById("btn-forge-upgrade-star")?.addEventListener("click", () => {
      if (!this.selectedEquipForForge) return;
      const isOwned = !!(this.saveData.inventory && this.saveData.inventory[this.selectedEquipForForge]);
      if (isOwned) {
        this.upgradeEquipStar(this.selectedEquipForForge);
      } else {
        this.synthesizeEquip(this.selectedEquipForForge);
      }
    });

    // 刷新集市按钮
    document.getElementById("btn-shop-refresh")?.addEventListener("click", () => {
      this.refreshShopStock();
    });
  }

  // 渲染军资武库界面
  renderArmoryView() {
    document.getElementById("armory-copper-display").textContent = this.saveData.copper || 0;
    document.getElementById("armory-silver-display").textContent = this.saveData.silver || 0;
    document.getElementById("armory-gold-ingot-display").textContent = this.saveData.goldIngots || 0;

    const panels = {
      heroes: document.getElementById("panel-armory-heroes"),
      forge: document.getElementById("panel-armory-forge"),
      shop: document.getElementById("panel-armory-shop")
    };

    Object.keys(panels).forEach(k => {
      if (panels[k]) {
        if (k === this.currentArmoryTab) panels[k].classList.remove("hidden");
        else panels[k].classList.add("hidden");
      }
    });

    if (this.currentArmoryTab === "heroes") {
      this.renderHeroLoadoutView();
    } else if (this.currentArmoryTab === "forge") {
      this.renderForgeView();
    } else if (this.currentArmoryTab === "shop") {
      this.renderShopView();
    }
  }

  // 1. 渲染名将配装武库（仅展示 50 名三国杀名将，已解锁优先）
  renderHeroLoadoutView() {
    const nav = document.getElementById("hero-equip-nav");
    if (!nav) return;
    nav.innerHTML = "";

    const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
    const sgsHeroes = GENERALS_ARCHIVE.filter(g => Boolean(SGS_BY_HERO_ID[g.id]));
    const orderedHeroes = [
      ...sgsHeroes.filter(g => recruited.includes(g.id)),
      ...sgsHeroes.filter(g => !recruited.includes(g.id))
    ];
    if (!SGS_BY_HERO_ID[this.selectedHeroForEquip] || (!this._armoryHeroManualPick && recruited.length > 0 && !recruited.includes(this.selectedHeroForEquip))) {
      this.selectedHeroForEquip = orderedHeroes[0].id;
    }

    orderedHeroes.forEach(gen => {
      const sgs = SGS_BY_HERO_ID[gen.id];
      const fStyle = getFactionStyle(sgs?.camp || gen.camp);
      const isUnlocked = recruited.includes(gen.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `hero-nav-sgs-btn ${fStyle.cls} ${gen.id === this.selectedHeroForEquip ? 'active' : ''} ${isUnlocked ? '' : 'is-sgs-locked'}`;
      const tabIconHtml = gen.image ? `<img src="${gen.image}" alt="" style="width:22px; height:22px; object-fit:contain; image-rendering:pixelated; vertical-align:middle;" />` : gen.icon;
      btn.innerHTML = `<span class="sgs-faction-seal is-compact">${sgs?.faction || fStyle.label}</span><span>${tabIconHtml}</span><span>${gen.name}${isUnlocked ? '' : ' 🔒'}</span>`;
      btn.addEventListener("click", () => {
        this.selectedHeroForEquip = gen.id;
        this._armoryHeroManualPick = true;
        sound.playCoin();
        this.renderHeroLoadoutView();
      });
      nav.appendChild(btn);
    });

    const currentHero = orderedHeroes.find(g => g.id === this.selectedHeroForEquip) || orderedHeroes[0];
    if (!currentHero) return;
    const currentSgs = SGS_BY_HERO_ID[currentHero.id];
    const currentUnlocked = recruited.includes(currentHero.id);
    const armoryCard = document.getElementById("armory-hero-card-left");
    if (armoryCard && currentSgs) applyFactionClasses(armoryCard, currentSgs.camp, !currentUnlocked);
    const armoryTopbar = document.getElementById("armory-sgs-topbar");
    if (armoryTopbar && currentSgs) armoryTopbar.innerHTML = renderSgsTopBarHtml(currentSgs);
    const armorySkills = document.getElementById("armory-skill-chips");
    if (armorySkills && currentSgs) armorySkills.innerHTML = renderSgsSkillChipsHtml(currentSgs, 2);

    const loadout = this.saveData.generalEquip[currentHero.id] || { weapon: null, armor: null, mount_off: null, mount_def: null };
    const bonus = calculateHeroEquipBonuses(loadout, this.saveData.inventory);
    const growth = getHeroGrowthBonuses(currentHero.id, this.saveData.heroProgress?.[currentHero.id]);
    const promoReq = getPromoteRequirement(currentHero.id, this.saveData.heroProgress?.[currentHero.id]);

    const baseHp = typeof currentHero.hp === 'number' ? currentHero.hp : (parseInt(currentHero.hp) || 500);
    const baseAtk = typeof currentHero.atk === 'number' ? currentHero.atk : (parseInt(currentHero.atk) || 50);
    const baseSpeed = parseFloat(String(currentHero.speed).replace(/[^0-9.]/g, '')) || 1.2;

    const totalHp = Math.round((baseHp + growth.hp) * (1 + growth.hpPct)) + bonus.hp;
    const totalAtk = Math.round((baseAtk + growth.atk) * (1 + growth.atkPct)) + bonus.atk;
    const totalSpeed = Number((baseSpeed + growth.speed + bonus.speed).toFixed(2));
    const bonusHpVal = totalHp - baseHp;
    const bonusAtkVal = totalAtk - baseAtk;
    const bonusSpdVal = Number((growth.speed + bonus.speed).toFixed(2));

    const heroCurrentAvatarEl = document.getElementById("hero-current-avatar");
    if (currentHero.image) {
      heroCurrentAvatarEl.innerHTML = `<img src="${currentHero.image}" alt="${currentHero.name}" class="hero-current-pixel-img" />`;
      const armImg = heroCurrentAvatarEl.querySelector('img');
      if (armImg) hydrateSgsPortrait(armImg, currentHero.id, sgsSync);
    } else {
      heroCurrentAvatarEl.textContent = currentHero.icon;
    }
    document.getElementById("hero-current-name").textContent = currentHero.name;
    const heroTitleEl = document.getElementById("hero-current-title");
    if (heroTitleEl) heroTitleEl.textContent = currentHero.title;

    const classBadgeEl = document.getElementById("hero-class-badge");
    if (classBadgeEl) {
      classBadgeEl.textContent = `${growth.classBadge} Lv.${growth.lv} · ${growth.className}`;
      classBadgeEl.style.color = growth.classColor;
    }
    const expTextEl = document.getElementById("hero-exp-text");
    const expFillEl = document.getElementById("hero-exp-fill");
    if (expTextEl && expFillEl) {
      if (growth.lv >= MAX_HERO_LEVEL) {
        expTextEl.textContent = "MAX";
        expFillEl.style.width = "100%";
      } else {
        expTextEl.textContent = `${growth.exp} / ${growth.nextExp}`;
        expFillEl.style.width = `${Math.min(100, Math.round((growth.exp / Math.max(1, growth.nextExp)) * 100))}%`;
      }
    }

    const drillBtn = document.getElementById("btn-hero-drill");
    if (drillBtn) {
      const canDrill = growth.lv < MAX_HERO_LEVEL && (this.saveData.copper || 0) >= 300;
      drillBtn.disabled = growth.lv >= MAX_HERO_LEVEL;
      drillBtn.innerHTML = growth.lv >= MAX_HERO_LEVEL ? "已满级" : `<img src="assets/ui/coin_copper.webp" class="ui-icon-nano" alt="" />300 演练`;
      drillBtn.style.opacity = canDrill || growth.lv >= MAX_HERO_LEVEL ? "1" : "0.65";
      drillBtn.onclick = () => {
        if (growth.lv >= MAX_HERO_LEVEL) return;
        if ((this.saveData.copper || 0) < 300) {
          showToast("铜钱不足（需 300 🪙）", "error");
          return;
        }
        this.saveData.copper -= 300;
        const r = grantHeroExp(this.saveData, currentHero.id, 80, 0, 0);
        SaveManager.save(this.saveData);
        this.applyUpgradesToBattle();
        sound.playCoin();
        if (r?.leveledUp) showToast(`【${currentHero.name}】升至 Lv.${r.newLv}！`, "success");
        this.renderArmoryView();
      };
    }

    const promoteBtn = document.getElementById("btn-hero-promote");
    if (promoteBtn) {
      if (!promoReq) {
        promoteBtn.disabled = true;
        promoteBtn.textContent = "👑 已满阶";
      } else {
        const lvReady = growth.lv >= promoReq.reqLv;
        const costText = promoReq.cost.goldIngots > 0
          ? `🥈${promoReq.cost.silver}+💰${promoReq.cost.goldIngots}`
          : `🥈${promoReq.cost.silver}`;
        promoteBtn.disabled = false;
        promoteBtn.textContent = lvReady ? `转职(${costText})` : `Lv.${promoReq.reqLv} 转职`;
        promoteBtn.style.opacity = lvReady ? "1" : "0.65";
        promoteBtn.onclick = () => {
          const res = tryPromoteHero(this.saveData, currentHero.id);
          if (!res.ok) {
            showToast(res.reason, "error");
            return;
          }
          SaveManager.save(this.saveData);
          this.applyUpgradesToBattle();
          sound.playUpgrade();
          showToast(`【${currentHero.name}】转职进阶：${res.newClass.name}！`, "success");
          this.renderArmoryView();
        };
      }
    }

    document.getElementById("hero-attr-hp").textContent = totalHp;
    document.getElementById("hero-bonus-hp").textContent = bonusHpVal > 0 ? `(+${bonusHpVal})` : `(+0)`;

    document.getElementById("hero-attr-atk").textContent = totalAtk;
    document.getElementById("hero-bonus-atk").textContent = bonusAtkVal > 0 ? `(+${bonusAtkVal})` : `(+0)`;

    document.getElementById("hero-attr-speed").textContent = totalSpeed.toFixed(2);
    document.getElementById("hero-bonus-speed").textContent = bonusSpdVal > 0 ? `(+${bonusSpdVal.toFixed(2)})` : `(+0)`;

    const skillsRow = document.getElementById("hero-skills-summary-row");
    const skillsSummaryEl = document.getElementById("hero-skills-summary");
    if (bonus.skills.length > 0) {
      if (skillsRow) skillsRow.classList.remove("hidden");
      if (skillsSummaryEl) skillsSummaryEl.textContent = bonus.skills.map(s => s.name).join("、");
    } else {
      if (skillsRow) skillsRow.classList.add("hidden");
      if (skillsSummaryEl) skillsSummaryEl.textContent = "";
    }

    const updateSlot = (slotKey, defaultIcon, defaultTitle) => {
      const equipId = loadout[slotKey];
      const iconEl = document.getElementById(`slot-icon-${slotKey}`);
      const nameEl = document.getElementById(`slot-name-${slotKey}`);
      const starEl = document.getElementById(`slot-star-${slotKey}`);
      const descEl = document.getElementById(`slot-desc-${slotKey}`);

      if (equipId && this.saveData.inventory[equipId]) {
        const star = this.saveData.inventory[equipId].star || 1;
        const data = getEquipmentData(equipId, star);
        if (iconEl) {
          if (data && data.image) {
            iconEl.innerHTML = `<img src="${data.image}" alt="${data.name}" class="equip-slot-pixel-img" />`;
          } else {
            iconEl.textContent = data ? data.icon : defaultIcon;
          }
        }
        if (nameEl) nameEl.textContent = `${data.name}`;
        if (starEl) starEl.textContent = "⭐".repeat(star);
        if (descEl) descEl.textContent = data.stats.desc;
      } else {
        if (iconEl) iconEl.textContent = defaultIcon;
        if (nameEl) nameEl.textContent = `${defaultTitle} · 空`;
        if (starEl) starEl.textContent = "";
        if (descEl) descEl.textContent = "";
      }
    };

    updateSlot("weapon", "🗡️", "武器");
    updateSlot("armor", "🦺", "防具");
    updateSlot("mount_off", "🐎", "-1进攻马");
    updateSlot("mount_def", "🦄", "+1防御马");
  }

  // 打开装配选择浮层
  openEquipPicker(slot) {
    this.pickingSlot = slot;
    const titleMap = {
      weapon: "选择武器",
      armor: "选择防具",
      mount_off: "选择 -1 进攻马",
      mount_def: "选择 +1 防御马"
    };
    document.getElementById("picker-modal-title").textContent = titleMap[slot] || "装配装备";

    const container = document.getElementById("picker-items-container");
    if (!container) return;
    container.innerHTML = "";

    // 选项 1: 卸下当前装备
    const unequipBtn = document.createElement("div");
    unequipBtn.className = "shop-item-card";
    unequipBtn.style.cssText = "display:flex; align-items:center; justify-content:space-between; padding:10px 14px; cursor:pointer; background:#f8fafc; border:1px solid #cbd5e1;";
    unequipBtn.innerHTML = `
      <div style="display:flex; align-items:center; gap:10px;">
        <span style="font-size:1.8rem;">🚫</span>
        <div>
          <strong style="color:#ef4444;">卸下当前槽位装备</strong>
          <div style="font-size:0.875rem; color:#64748b;">空置该装备槽</div>
        </div>
      </div>
      <button class="btn-sub-action" style="padding:4px 10px;">确认卸下</button>
    `;
    unequipBtn.addEventListener("click", () => {
      this.equipItemToHero(this.selectedHeroForEquip, slot, null);
      document.getElementById("modal-equip-picker")?.classList.remove("open");
    });
    container.appendChild(unequipBtn);

    // 筛选出属于该槽位的已拥有装备
    const available = EQUIPMENT_DATABASE.filter(e => e.slot === slot && this.saveData.inventory[e.id]);

    if (available.length === 0) {
      const tip = document.createElement("div");
      tip.style.cssText = "padding:20px; text-align:center; color:#94a3b8; font-size:0.9rem;";
      tip.textContent = "背包中暂无可用的该类装备，前往【珍宝集市】或挑战关卡 Boss 夺取吧！";
      container.appendChild(tip);
    } else {
      available.forEach(item => {
        const star = this.saveData.inventory[item.id]?.star || 1;
        const data = getEquipmentData(item.id, star);
        const card = document.createElement("div");
        card.className = "shop-item-card";
        card.style.cssText = "display:flex; align-items:center; justify-content:space-between; padding:10px 14px; cursor:pointer; background:#ffffff; border:2px solid #e2e8f0;";
        const iconHtml = (data && data.image)
          ? `<img src="${data.image}" class="equip-pixel-icon" style="width:40px; height:40px;">`
          : `<span style="font-size:2rem;">${data ? data.icon : '⚔️'}</span>`;
        card.innerHTML = `
          <div style="display:flex; align-items:center; gap:12px;">
            ${iconHtml}
            <div>
              <div style="display:flex; align-items:center; gap:6px;">
                <strong style="color:#1e293b;">${data.name}</strong>
                <span style="color:#f59e0b; font-size:0.85rem;">${"⭐".repeat(star)}</span>
              </div>
              <div style="font-size:0.875rem; color:#16a34a;">${data.stats.desc}</div>
            </div>
          </div>
          <button class="btn-buy-upgrade" style="padding:6px 14px; font-size:0.85rem; background:#16a34a; border-color:#15803d;">装配上阵</button>
        `;
        card.addEventListener("click", () => {
          this.equipItemToHero(this.selectedHeroForEquip, slot, item.id);
          document.getElementById("modal-equip-picker")?.classList.remove("open");
        });
        container.appendChild(card);
      });
    }

    document.getElementById("modal-equip-picker")?.classList.add("open");
  }

  equipItemToHero(heroId, slot, equipId) {
    if (!this.saveData.generalEquip[heroId]) {
      this.saveData.generalEquip[heroId] = { weapon: null, armor: null, mount_off: null, mount_def: null };
    }
    this.saveData.generalEquip[heroId][slot] = equipId;
    SaveManager.save(this.saveData);
    this.applyUpgradesToBattle();
    sound.playCoin();
    this.renderHeroLoadoutView();
  }

  // 2. 渲染神兵铸造升星台 (支持全品类装备碎片全景展示、20碎片合成本体与1~5星突破)
  renderForgeView() {
    const listEl = document.getElementById("forge-equip-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    if (!this.selectedEquipForForge) {
      this.selectedEquipForForge = "fangtian_huaji";
    }

    EQUIPMENT_DATABASE.forEach(eq => {
      const isOwned = !!this.saveData.inventory[eq.id];
      const star = isOwned ? (this.saveData.inventory[eq.id].star || 1) : 0;
      const shards = this.saveData.shards[eq.id] || 0;
      const nextCost = isOwned ? STAR_UPGRADE_COSTS[star + 1] : null;
      const canUp = isOwned && nextCost && shards >= nextCost.shards;
      const canSynth = !isOwned && shards >= SYNTHESIS_SHARD_COST;

      const itemCard = document.createElement("div");
      itemCard.style.cssText = `display:flex; align-items:center; justify-content:space-between; padding:7px 9px; border-radius:8px; border:1.5px solid ${eq.id === this.selectedEquipForForge ? '#d97706' : '#e6dec9'}; background:${eq.id === this.selectedEquipForForge ? '#fffbeb' : '#fdfbf7'}; cursor:pointer; opacity:${isOwned ? '1' : '0.8'};`;
      
      const itemIconHtml = eq.image 
        ? `<img src="${eq.image}" class="equip-pixel-icon" style="width:32px; height:32px; ${isOwned ? '' : 'filter: grayscale(80%);'}">` 
        : `<span style="font-size:1.5rem;">${eq.icon}</span>`;

      const heroBadge = eq.exclusiveHeroName 
        ? `<span style="font-size:0.8125rem; color:#92400e; background:#fef3c7; padding:1px 5px; border-radius:4px; margin-left:4px; font-weight:700; white-space:nowrap; flex-shrink:0;">${eq.exclusiveHeroName.replace(/专属$/, '')}</span>` 
        : '';

      let statusBadge = "";
      if (isOwned) {
        statusBadge = canUp ? '<span style="background:#dc2626; color:#fff; font-size:0.8125rem; padding:1px 6px; border-radius:999px; white-space:nowrap;">升星</span>' : `<span style="font-size:0.8125rem; color:#8c7d62; white-space:nowrap;">${shards}片</span>`;
      } else {
        statusBadge = canSynth 
          ? `<span style="background:#059669; color:#fff; font-size:0.8125rem; padding:1px 6px; border-radius:999px; font-weight:800; white-space:nowrap;">合成</span>` 
          : `<span style="font-size:0.8125rem; color:#8c7d62; white-space:nowrap;">${shards}/20</span>`;
      }

      itemCard.innerHTML = `
        <div style="display:flex; align-items:center; gap:8px; min-width:0; flex:1;">
          ${itemIconHtml}
          <div style="min-width:0;">
            <div style="font-weight:800; font-size:0.875rem; color:${isOwned ? '#1c1917' : '#8c7d62'}; display:flex; align-items:center; flex-wrap:wrap; gap:2px;">
              <span style="white-space:nowrap;">${eq.name}</span>${heroBadge}
            </div>
            <div style="color:#d97706; font-size:0.8125rem;">${isOwned ? "⭐".repeat(star) : ''}</div>
          </div>
        </div>
        <div style="flex-shrink:0;">
          ${statusBadge}
        </div>
      `;
      itemCard.addEventListener("click", () => {
        this.selectedEquipForForge = eq.id;
        sound.playCoin();
        this.renderForgeView();
      });
      listEl.appendChild(itemCard);
    });

    // 渲染右侧选中的装备升星 / 碎片合成详情
    const curEquip = EQUIPMENT_DATABASE.find(e => e.id === this.selectedEquipForForge) || EQUIPMENT_DATABASE[0];
    const isOwned = !!this.saveData.inventory[curEquip.id];
    const curStar = isOwned ? (this.saveData.inventory[curEquip.id]?.star || 1) : 0;
    const shards = this.saveData.shards[curEquip.id] || 0;

    const forgeIconEl = document.getElementById("forge-item-icon");
    if (forgeIconEl) {
      if (curEquip && curEquip.image) {
        forgeIconEl.innerHTML = `<img src="${curEquip.image}" alt="${curEquip.name}" class="forge-item-pixel-img" style="${isOwned ? '' : 'filter: grayscale(80%);'}" />`;
      } else {
        forgeIconEl.textContent = curEquip ? curEquip.icon : '🔱';
      }
    }
    document.getElementById("forge-item-name").textContent = `${curEquip.name} ${curEquip.exclusiveHeroName ? '【' + curEquip.exclusiveHeroName + '】' : ''}`;
    
    let starStr = "";
    if (isOwned) {
      for (let i = 1; i <= 5; i++) starStr += (i <= curStar ? "⭐ " : "⚪ ");
    } else {
      starStr = "未解锁";
    }
    document.getElementById("forge-item-stars").textContent = starStr;

    const upBtn = document.getElementById("btn-forge-upgrade-star");

    if (!isOwned) {
      document.getElementById("forge-current-stats").textContent = curEquip.starStats[1].desc;
      document.getElementById("forge-next-stats").textContent = `20 碎片合成`;
      document.getElementById("forge-next-skill").textContent = curEquip.sourceDesc || "";
      document.getElementById("forge-shard-count").textContent = `${shards} / ${SYNTHESIS_SHARD_COST}`;
      const pct = Math.min(100, Math.floor((shards / SYNTHESIS_SHARD_COST) * 100));
      document.getElementById("forge-shard-progress").style.width = `${pct}%`;
      document.getElementById("forge-cost-summary").textContent = `20 碎片`;

      const canSynth = shards >= SYNTHESIS_SHARD_COST;
      if (upBtn) {
        upBtn.disabled = !canSynth;
        upBtn.style.background = canSynth ? "#059669" : "#e6dec9";
        upBtn.style.color = canSynth ? "#ffffff" : "#8c7d62";
        upBtn.style.cursor = canSynth ? "pointer" : "not-allowed";
        upBtn.textContent = canSynth ? `合成` : `差 ${SYNTHESIS_SHARD_COST - shards} 片`;
      }
      return;
    }

    const curData = getEquipmentData(curEquip.id, curStar);
    document.getElementById("forge-current-stats").textContent = curData.stats.desc;

    if (curStar >= 5) {
      document.getElementById("forge-next-stats").textContent = "已满星";
      document.getElementById("forge-next-skill").textContent = "";
      document.getElementById("forge-shard-count").textContent = `${shards}`;
      document.getElementById("forge-shard-progress").style.width = "100%";
      document.getElementById("forge-cost-summary").textContent = "MAX";
      if (upBtn) {
        upBtn.disabled = true;
        upBtn.style.background = "#e6dec9";
        upBtn.style.color = "#8c7d62";
        upBtn.style.cursor = "not-allowed";
        upBtn.textContent = "满星";
      }
    } else {
      const nextCost = STAR_UPGRADE_COSTS[curStar + 1];
      const nextData = getEquipmentData(curEquip.id, curStar + 1);
      document.getElementById("forge-next-stats").textContent = `${curStar + 1}星 · ${nextData.stats.desc}`;
      document.getElementById("forge-next-skill").textContent = nextData.stats.skillName ? `觉醒【${nextData.stats.skillName}】` : "";

      document.getElementById("forge-shard-count").textContent = `${shards} / ${nextCost.shards}`;
      const pct = Math.min(100, Math.floor((shards / nextCost.shards) * 100));
      document.getElementById("forge-shard-progress").style.width = `${pct}%`;

      const parts = [`${nextCost.copper}铜`];
      if (nextCost.silver > 0) parts.push(`${nextCost.silver}银`);
      if (nextCost.goldIngots > 0) parts.push(`${nextCost.goldIngots}元宝`);
      document.getElementById("forge-cost-summary").textContent = parts.join(' + ');

      const canAfford = shards >= nextCost.shards && 
                        (this.saveData.copper || 0) >= nextCost.copper && 
                        (this.saveData.silver || 0) >= nextCost.silver && 
                        (this.saveData.goldIngots || 0) >= nextCost.goldIngots;

      if (upBtn) {
        upBtn.disabled = !canAfford;
        upBtn.style.background = canAfford ? "#b45309" : "#e6dec9";
        upBtn.style.color = canAfford ? "#fdfbf7" : "#8c7d62";
        upBtn.style.cursor = canAfford ? "pointer" : "not-allowed";
        upBtn.textContent = canAfford ? `升至 ${curStar + 1} 星` : `差 ${Math.max(0, nextCost.shards - shards)} 片`;
      }
    }
  }

  // 碎片合成新神装
  synthesizeEquip(equipId) {
    const shards = this.saveData.shards[equipId] || 0;
    if (shards < SYNTHESIS_SHARD_COST) {
      showToast(`碎片不足 ${SYNTHESIS_SHARD_COST} 枚，无法合成！`, "error");
      return;
    }
    if (this.saveData.inventory[equipId]) {
      showToast("主公武库已拥有该神装！", "warning");
      return;
    }

    this.saveData.shards[equipId] -= SYNTHESIS_SHARD_COST;
    this.saveData.inventory[equipId] = { star: 1 };
    SaveManager.save(this.saveData);
    sound.playVictory();
    
    const eq = EQUIPMENT_DATABASE.find(e => e.id === equipId);
    showToast(`🎉 恭喜主公！消耗 20 枚碎片，成功打造绝世神装【${eq?.name || equipId} (1星)】！已收入武库！`);
    
    this.applyUpgradesToBattle();
    this.renderArmoryView();
  }

  // 升星操作
  upgradeEquipStar(equipId) {
    const curStar = this.saveData.inventory[equipId]?.star || 1;
    if (curStar >= 5) return;
    const cost = STAR_UPGRADE_COSTS[curStar + 1];
    const shards = this.saveData.shards[equipId] || 0;

    if (shards >= cost.shards && 
        (this.saveData.copper || 0) >= cost.copper && 
        (this.saveData.silver || 0) >= cost.silver && 
        (this.saveData.goldIngots || 0) >= cost.goldIngots) {
      
      this.saveData.shards[equipId] -= cost.shards;
      this.saveData.copper -= cost.copper;
      this.saveData.silver -= cost.silver;
      this.saveData.goldIngots -= cost.goldIngots;
      this.saveData.inventory[equipId].star = curStar + 1;

      SaveManager.save(this.saveData);
      this.applyUpgradesToBattle();
      sound.playVictory();
      this.renderArmoryView();
    }
  }

  // 3. 渲染珍宝集市 (支持名将专属标识、碎片储备展示、货币余额提示、铜钱智能补齐银两与重复折算提示)
  renderShopView() {
    const grid = document.getElementById("armory-shop-grid");
    if (!grid) return;
    grid.innerHTML = "";

    if (!this.saveData.shopStock || this.saveData.shopStock.length === 0) {
      this.saveData.shopStock = generateShopStock();
    }
    const stock = this.saveData.shopStock;

    stock.forEach(item => {
      const card = document.createElement("div");
      card.className = "shop-item-card";
      card.style.cssText = "background:var(--ink-1); border:1.5px solid var(--ink-4); border-radius:12px; padding:12px; display:flex; flex-direction:column; justify-content:space-between; text-align:left; box-shadow:none;";

      const currencyImg = { copper: "assets/ui/coin_copper.webp", silver: "assets/ui/coin_silver.webp", goldIngots: "assets/ui/coin_gold.webp" }[item.currency] || "assets/ui/coin_copper.webp";
      const currencyUnit = { copper: "铜", silver: "银", goldIngots: "元宝" }[item.currency] || "铜";
      const playerBalance = this.saveData[item.currency] || 0;
      const isOwned = item.type === "item" && !!this.saveData.inventory[item.equipId];
      const currentShards = this.saveData.shards[item.equipId] || 0;
      
      let canBuy = playerBalance >= item.price;
      let autoConvertMode = false;
      let neededCopper = 0;

      if (!canBuy && item.currency === "silver") {
        const deficit = item.price - playerBalance;
        neededCopper = deficit * 5;
        if ((this.saveData.copper || 0) >= neededCopper) {
          canBuy = true;
          autoConvertMode = true;
        }
      }

      let btnText = `${item.price} ${currencyUnit}`;
      if (autoConvertMode) {
        btnText = `补 ${neededCopper} 铜`;
      } else if (!canBuy) {
        btnText = `不足`;
      }

      const heroTag = item.exclusiveHeroName 
        ? `<span style="font-size:0.8125rem; background:#fee2e2; color:#b91c1c; padding:1px 6px; border-radius:6px; font-weight:700; white-space:nowrap; flex-shrink:0;">${item.exclusiveHeroName.replace(/专属$/, '')}</span>`
        : '';

      const itemImg = item.image || (item.equipId && EQUIPMENT_DATABASE.find(e => e.id === item.equipId)?.image) || (item.type === 'shard' ? (EQUIPMENT_DATABASE.find(e => e.id === item.equipId)?.slot === 'armor' ? 'assets/equipment/shard_armor.webp' : 'assets/equipment/shard_weapon.webp') : null);
      const iconHtml = itemImg 
        ? `<div style="width:44px; height:44px; background:var(--ink-2); border:1px solid var(--ink-4); border-radius:8px; display:flex; align-items:center; justify-content:center; flex-shrink:0;"><img src="${itemImg}" class="equip-pixel-icon" style="width:34px; height:34px;"></div>`
        : `<span style="font-size:1.8rem; background:var(--ink-2); padding:4px 8px; border-radius:8px;">${item.icon}</span>`;

      card.innerHTML = `
        <div>
          <div style="display:flex; align-items:center; gap:10px; margin-bottom:6px;">
            ${iconHtml}
            <div style="flex:1; min-width:0;">
              <div style="display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap;">
                <strong style="color:var(--ink-12); font-size:0.95rem; white-space:nowrap;">${item.name}</strong>
              </div>
              <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap; margin-top:2px;">
                <span style="color:#b45309; font-size:0.875rem; font-weight:800; display:inline-flex; align-items:center; gap:3px; white-space:nowrap;"><img src="${currencyImg}" class="ui-icon-xs" alt="" />${item.price}</span>
                ${heroTag}${isOwned ? '<span style="font-size:0.8125rem; background:#fef3c7; color:#92400e; padding:1px 6px; border-radius:6px; font-weight:700; white-space:nowrap;">已拥有</span>' : ''}
              </div>
            </div>
          </div>
          <div style="color:var(--ink-8); font-size:0.875rem; line-height:1.4;">${item.desc}</div>
          ${item.type === 'shard' ? `<div style="font-size:0.8125rem; color:#0284c7; margin-top:4px; font-weight:700;">储备 ${currentShards} / 20</div>` : ''}
        </div>
        <button class="btn-buy-upgrade ${autoConvertMode ? 'btn-upgrade-autoconvert' : 'btn-copper-tone'}" style="margin-top:10px; padding:7px; font-size:0.875rem;" ${canBuy ? '' : 'disabled'}>
          ${btnText}
        </button>
      `;

      card.querySelector("button")?.addEventListener("click", () => {
        this.buyShopItem(item, autoConvertMode, neededCopper);
      });

      grid.appendChild(card);
    });
  }

  buyShopItem(item, autoConvertMode = false, neededCopper = 0) {
    const playerBalance = this.saveData[item.currency] || 0;
    if (autoConvertMode) {
      this.saveData.silver = 0;
      this.saveData.copper -= neededCopper;
    } else {
      if (playerBalance < item.price) {
        showToast("国库余额不足，无法购买！", "error");
        return;
      }
      this.saveData[item.currency] -= item.price;
    }

    if (item.type === "item") {
      if (!this.saveData.inventory[item.equipId]) {
        this.saveData.inventory[item.equipId] = { star: 1 };
        showToast(`🎉 成功斩获绝世神装【${item.name}】！已收入武库，可立即前往装配！`);
      } else {
        // 若已拥有则折算为 15 枚升星碎片
        this.saveData.shards[item.equipId] = (this.saveData.shards[item.equipId] || 0) + 15;
        const total = this.saveData.shards[item.equipId];
        showToast(`🎉 购得重复装备，已自动折算为 15 枚【${item.name}】专属升星碎片！(当前储备: ${total}片)`);
      }
    } else if (item.type === "shard") {
      this.saveData.shards[item.equipId] = (this.saveData.shards[item.equipId] || 0) + item.count;
      const total = this.saveData.shards[item.equipId];
      showToast(`🎉 成功购得【${item.name}】！碎片 +${item.count} (当前武库储备: ${total}片，20片可在铸造台合成)`);
    }

    SaveManager.save(this.saveData);
    this.applyUpgradesToBattle();
    sound.playCoin();
    this.renderArmoryView();
  }

  refreshShopStock() {
    if ((this.saveData.copper || 0) >= 100) {
      this.saveData.copper -= 100;
      this.saveData.shopStock = generateShopStock();
      SaveManager.save(this.saveData);
      sound.playCoin();
      showToast("🔄 集市货架已成功刷新！");
      this.renderArmoryView();
    } else {
      showToast("国库铜钱不足 100，无法刷新货架！", "error");
    }
  }

  // 渲染名将录与兵种图鉴
  renderGalleryView() {
    const listEl = document.getElementById("gallery-sidebar-list");
    if (!listEl) return;

    if (!this.galleryFilterCamp) {
      this.galleryFilterCamp = 'all';
    }

    // 重新从本地存储加载最新存档并同步打卡解锁名单
    this.saveData = SaveManager.load();
    this.applySgsSyncToSaveData({ save: false });

    this.updateGalleryCountPill();

    // 绑定五势力阵营标签点击事件
    const filterColors = {
      all: '#2563eb', wei: '#1d4ed8', shu: '#15803d', wu: '#b91c1c', qun: '#44403c', god: '#b45309', other: '#2563eb'
    };
    const filterBtns = document.querySelectorAll(".gal-camp-btn");
    filterBtns.forEach(btn => {
      btn.onclick = (e) => {
        e.stopPropagation();
        filterBtns.forEach(b => {
          b.classList.remove("active");
          b.style.background = "";
          b.style.color = "";
        });
        btn.classList.add("active");
        const cKey = btn.dataset.galCamp || 'all';
        btn.style.background = filterColors[cKey] || '#2563eb';
        btn.style.color = "#ffffff";
        this.galleryFilterCamp = cKey;
        this.updateGalleryCountPill();
        this.renderGalleryList();
      };
    });

    this.renderGalleryList();
  }

  // 动态更新右上角真实收录统计 (三国杀 50 将真实收录统计)
  updateGalleryCountPill() {
    const pill = document.getElementById("gal-total-count-pill");
    if (!pill) return;
    const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
    const namedGenerals = GENERALS_ARCHIVE.filter(g => g.camp && ['shu', 'wei', 'wu', 'qun', 'god'].includes(g.camp));
    const recruitedGeneralsCount = recruited.filter(id => namedGenerals.some(g => g.id === id)).length;

    if (this.galleryFilterCamp === 'other') {
      pill.textContent = `兵械 14`;
    } else {
      pill.textContent = `${recruitedGeneralsCount} / ${namedGenerals.length || 50}`;
    }
  }

  renderGalleryList() {
    const listEl = document.getElementById("gallery-sidebar-list");
    if (!listEl) return;

    const camp = this.galleryFilterCamp || 'all';
    const filtered = GENERALS_ARCHIVE.filter(gen => {
      if (camp === 'all') return true;
      if (camp === 'other') return !gen.camp || gen.camp === 'soldier' || gen.camp === 'neutral';
      return gen.camp === camp;
    });

    const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
    const jailed = [];

    listEl.innerHTML = "";
    filtered.forEach((gen, idx) => {
      const isNamedGeneral = Boolean(gen.camp && ['shu', 'wei', 'wu', 'qun', 'god'].includes(gen.camp));
      const isRecruited = isNamedGeneral ? recruited.includes(gen.id) : true;
      const isJailed = false;

      const sgs = SGS_BY_HERO_ID[gen.id];
      const fStyle = sgs ? getFactionStyle(sgs.camp) : null;
      const card = document.createElement("div");
      card.className = `gal-nav-card ${sgs ? `sgs-framed ${fStyle.cls}` : ''} ${isRecruited ? 'is-recruited' : 'is-locked'} ${idx === 0 ? 'active' : ''}`;
      const iconHtml = gen.image ? `<img src="${gen.image}" class="gal-nav-img" alt="${gen.name}" />` : gen.icon;

      const gInfo = (isNamedGeneral && isRecruited)
        ? getHeroGrowthBonuses(gen.id, this.saveData.heroProgress?.[gen.id])
        : null;
      const tMeta = isNamedGeneral ? getTavernUnitMeta(gen.id) : null;
      const roleMeta = tMeta ? getTavernRoleMeta(tMeta.role) : null;
      const tavernChip = (tMeta && roleMeta) ? `<span class="gal-tavern-pill">${tMeta.tier}费·${roleMeta.name}</span>` : '';
      const lvChip = gInfo ? ` <span style="color:#0284c7; font-weight:700; font-size:0.8125rem;">Lv.${gInfo.lv}</span>` : '';
      const lockMark = (isNamedGeneral && !isRecruited) ? `<span style="color:#8c7d62; font-size:0.8125rem;" aria-label="未解锁">🔒</span>` : '';

      card.innerHTML = `
        <span class="gal-nav-icon">${iconHtml}</span>
        <div style="flex:1; min-width:0; display:flex; justify-content:space-between; align-items:center; gap:4px;">
          <div style="min-width:0;">
            <div class="gal-nav-name" style="display:flex; align-items:center; gap:4px; min-width:0;"><span>${gen.name}</span>${lvChip}</div>
            ${tavernChip}
          </div>
          ${lockMark}
        </div>
      `;

      card.addEventListener("click", () => {
        document.querySelectorAll(".gal-nav-card").forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        this.selectGalleryItem(gen);
      });

      listEl.appendChild(card);
    });

    if (filtered.length > 0) {
      this.selectGalleryItem(filtered[0]);
    }
  }

  selectGalleryItem(gen) {
    if (typeof gen === 'string') {
      gen = GENERALS_ARCHIVE.find(g => g.id === gen) || { id: gen };
    } else if (gen && !gen.name && gen.id) {
      gen = GENERALS_ARCHIVE.find(g => g.id === gen.id) || gen;
    }
    this._activeGalleryHeroId = gen.id;
    const sgs = SGS_BY_HERO_ID[gen.id] || null;
    const isNamedGen = Boolean(gen.camp && ['shu', 'wei', 'wu', 'qun', 'god'].includes(gen.camp));
    const recruitedList = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
    const isRecruitedNow = isNamedGen ? recruitedList.includes(gen.id) : true;

    const detailPanel = document.getElementById("gallery-detail-panel");
    const topbarEl = document.getElementById("gal-sgs-topbar");
    const skillChipsEl = document.getElementById("gal-skill-chips");
    const quoteBoxEl = document.getElementById("gal-quote-box");

    if (sgs) {
      applyFactionClasses(detailPanel, sgs.camp, !isRecruitedNow);
      if (topbarEl) {
        topbarEl.classList.remove("hidden");
        topbarEl.innerHTML = renderSgsTopBarHtml(sgs);
      }
      if (skillChipsEl) skillChipsEl.innerHTML = renderSgsSkillChipsHtml(sgs, 3);
      if (quoteBoxEl) {
        const quote = sgs.quotes?.[0];
        if (quote) {
          quoteBoxEl.textContent = `“${quote}”`;
          quoteBoxEl.classList.remove("hidden");
        } else {
          quoteBoxEl.classList.add("hidden");
        }
      }
    } else {
      clearFactionClasses(detailPanel);
      if (topbarEl) {
        topbarEl.classList.add("hidden");
        topbarEl.innerHTML = "";
      }
      if (skillChipsEl) skillChipsEl.innerHTML = "";
      if (quoteBoxEl) {
        quoteBoxEl.classList.add("hidden");
        quoteBoxEl.textContent = "";
      }
    }

    const galAvatarEl = document.getElementById("gal-avatar");
    galAvatarEl.classList.toggle("sgs-portrait-frame", Boolean(sgs));
    if (gen.image) {
      const lockRibbon = (sgs && !isRecruitedNow) ? `<span class="sgs-lock-ribbon">未解锁</span>` : '';
      galAvatarEl.innerHTML = `<img src="${gen.image}" alt="${gen.name}" class="gal-avatar-pixel-img" />${lockRibbon}`;
      const galImg = galAvatarEl.querySelector('img');
      if (galImg && sgs && isRecruitedNow) {
        hydrateSgsPortrait(galImg, gen.id, sgsSync);
      }
    } else {
      galAvatarEl.textContent = gen.icon;
    }

    document.getElementById("gal-name").textContent = gen.name;
    document.getElementById("gal-title").textContent = gen.title;
    document.getElementById("gal-cost").textContent = `${gen.cost} 铜`;

    const galGrowth = isNamedGen ? getHeroGrowthBonuses(gen.id, this.saveData.heroProgress?.[gen.id]) : null;
    const galTavern = isNamedGen ? getTavernUnitMeta(gen.id) : null;
    const galRole = galTavern ? getTavernRoleMeta(galTavern.role) : null;
    const galGrowthEl = document.getElementById("gal-growth-line");
    if (galGrowthEl) {
      const parts = [];
      if (galGrowth) parts.push(`Lv.${galGrowth.lv} · ${galGrowth.className}`);
      if (galTavern && galRole) parts.push(`酒馆 ${galTavern.tier}费 · ${galRole.name} · ${galTavern.kwLabel}`);
      galGrowthEl.textContent = parts.join(" · ");
    }

    const gBaseHp = typeof gen.hp === 'number' ? gen.hp : (parseInt(gen.hp) || 0);
    const gBaseAtk = typeof gen.atk === 'number' ? gen.atk : (parseInt(gen.atk) || 0);
    document.getElementById("gal-hp").textContent = galGrowth && gBaseHp > 0 ? Math.round((gBaseHp + galGrowth.hp) * (1 + galGrowth.hpPct)) : gen.hp;
    document.getElementById("gal-atk").textContent = galGrowth && gBaseAtk > 0 ? Math.round((gBaseAtk + galGrowth.atk) * (1 + galGrowth.atkPct)) : gen.atk;
    document.getElementById("gal-range").textContent = gen.range;
    document.getElementById("gal-speed").textContent = gen.speed;

    const featureEl = document.getElementById("gal-feature");
    if (featureEl) {
      if (sgs) featureEl.innerHTML = renderSgsSkillCardsHtml(sgs);
      else featureEl.textContent = gen.feature;
    }
    const galCounterEl = document.getElementById("gal-counter");
    if (galCounterEl) galCounterEl.textContent = gen.counter;
    const galStoryEl = document.getElementById("gal-story");
    if (galStoryEl) galStoryEl.textContent = gen.story;

    const actionBar = document.getElementById("gal-action-bar");
    const statusText = document.getElementById("gal-recruit-status-text");
    const recruitBtn = document.getElementById("btn-gal-recruit");
    if (statusText && recruitBtn) {
      const recruited = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : [];
      const isNamedGeneral = Boolean(gen.camp && ['shu', 'wei', 'wu', 'qun', 'god'].includes(gen.camp));
      const isRecruited = isNamedGeneral ? recruited.includes(gen.id) : true;

      if (!isNamedGeneral || isRecruited) {
        if (actionBar) actionBar.classList.add("hidden");
        statusText.innerHTML = "";
        recruitBtn.style.display = "none";
      } else {
        if (actionBar) actionBar.classList.remove("hidden");
        statusText.innerHTML = `<span style="color:#92400e; font-size:0.875rem;">🔒 未解锁</span>`;
        recruitBtn.style.display = "inline-flex";
        recruitBtn.textContent = "同步";
        recruitBtn.onclick = () => this.openSgsSyncModal();
      }
    }
  }

  // 记录玩家出兵战术历史供敌方 AI 实时侦测
  recordPlayerSpawn(type) {
    if (!this.playerSpawnHistory) this.playerSpawnHistory = [];
    this.playerSpawnHistory.push({ type, time: Date.now() });
    if (this.playerSpawnHistory.length > 8) {
      this.playerSpawnHistory.shift();
    }
  }

  // 无尽试炼升波：递增敌方产速、每 3 波轮换战场天时地形并随机遣三国神将压阵
  advanceEndlessWave(fromCastleBreak = false) {
    this.endlessWaveTimer = 0;
    this.endlessWave = (this.endlessWave || 1) + 1;
    if (this.endlessWave >= 3 && this.sgsHand) {
      this.sgsHand.expandToFullPool();
    }
    this.aiHeroSpawned = false;
    this.enemyGoldRate = 12 + Math.min(26, Math.floor(this.endlessWave * 2));

    sound.playDrum();
    if (!fromCastleBreak) {
      this.battle.addFloatingText(`🌊 第 ${this.endlessWave} 波敌军狂潮来袭！`, this.canvas.width * 0.65, this.battle.groundY - 100, "#ef4444", 2.2);
    }

    const subEl = document.getElementById("enemy-sub-text");
    if (subEl) subEl.textContent = `第 ${this.endlessWave} 波狂潮`;
    const statusEl = document.getElementById("hud-obj-status");
    if (statusEl) statusEl.textContent = `🌊 坚守波次: ${this.endlessWave}`;

    // 每 3 波切换天时地形与天气，并遣出随机名将
    if (this.endlessWave % 3 === 1 || fromCastleBreak) {
      const endlessTerrains = ['plains', 'snow', 'naval', 'desert', 'volcano', 'mountain'];
      const waveIdx = Math.floor((this.endlessWave - 1) / 3) % endlessTerrains.length;
      const nextTheme = endlessTerrains[waveIdx];
      const nextWeather = nextTheme === 'snow' ? 'snow' : (nextTheme === 'volcano' ? 'fire_embers' : (nextTheme === 'naval' ? 'mist' : (nextTheme === 'desert' ? 'sand' : 'sunny')));
      if (this.battle.battlefieldTheme !== nextTheme) {
        this.battle.setBattlefieldTheme(nextTheme, nextWeather);
        const terrainBadge = document.getElementById("hud-terrain-badge");
        const tCfg = this.battle.terrainConfig;
        if (terrainBadge && tCfg) {
          terrainBadge.textContent = tCfg.tag;
          terrainBadge.title = tCfg.desc;
          this.battle.addFloatingText(`🗺️【天时变换】${tCfg.desc}`, this.canvas.width * 0.5, this.battle.groundY - 135, "#facc15", 1.8);
        }
      }
    }

    if (this.endlessWave % 3 === 0) {
      const bossList = Object.keys(HERO_META);
      const randHeroId = bossList[Math.floor(Math.random() * bossList.length)];
      const randHeroMeta = HERO_META[randHeroId];
      this.addBattleTimer(() => {
        if (this.gameState !== "battling") return;
        this.battle.spawnUnit(randHeroId, "red");
        sound.playHeroDeploy(randHeroMeta);
        this.battle.addFloatingText(`👑 演武大将【${randHeroMeta.name}】亲率精锐冲阵！`, this.canvas.width - 200, this.battle.groundY - 70, randHeroMeta.color, 1.8);
      }, 800);
    }

    // 肉鸽三选一触发：破寨夺旗必出高品阶（与偶数波合并，单次升波最多 1 次）
    if (fromCastleBreak) {
      this.openEndlessDraft({ highTierOnly: true, reason: '破寨夺旗 · 高阶神装' });
    } else if (this.endlessWave % 2 === 0) {
      this.openEndlessDraft({ highTierOnly: false, reason: '过关斩将 · 三选一' });
    }
  }

  bindEndlessDraftEvents() {
    document.getElementById('btn-endless-reroll')?.addEventListener('click', () => {
      this.rerollEndlessDraft();
    });
    document.getElementById('btn-endless-replace-cancel')?.addEventListener('click', () => {
      if (!this.endlessDraftState) return;
      this.endlessDraftState.pendingReplaceRelicId = null;
      this.renderEndlessDraftModal();
    });
  }

  renderEndlessRelicBar() {
    const bar = document.getElementById('endless-relic-bar');
    if (!bar) return;
    const flat = flattenEndlessLoadout(this.endlessLoadout);
    bar.innerHTML = '';
    flat.forEach((slot, idx) => {
      if (idx === 2 || idx === 4) {
        const sep = document.createElement('span');
        sep.className = 'endless-relic-sep';
        bar.appendChild(sep);
      }
      const btn = document.createElement('button');
      btn.type = 'button';
      if (slot.relic) {
        btn.className = `endless-relic-slot filled tier-${slot.relic.tier}`;
        btn.title = `${slot.relic.name} Lv.${slot.level} · ${slot.relic.shortDesc(slot.level)}`;
        btn.innerHTML = `<span class="relic-slot-icon">${slot.relic.icon}</span><span class="relic-slot-lv">${slot.level}</span>`;
        btn.addEventListener('click', () => {
          showToast(`${slot.relic.icon} ${slot.relic.name} Lv.${slot.level} · ${slot.relic.shortDesc(slot.level)}`, 'info');
        });
      } else {
        btn.className = 'endless-relic-slot';
        btn.title = `${slot.shortLabel} 空槽`;
        btn.textContent = slot.shortLabel;
      }
      bar.appendChild(btn);
    });
  }

  openEndlessDraft({ highTierOnly = false, reason = '过关斩将 · 三选一' } = {}) {
    if (!this.isEndlessMode || this.gameState !== 'battling') return;
    const choices = rollEndlessDraftChoices(this.endlessLoadout, {
      wave: this.endlessWave || 1,
      highTierOnly
    });
    this.isEndlessDraftOpen = true;
    this.endlessDraftState = {
      highTierOnly,
      reason,
      rerollsLeft: 1,
      choices,
      pendingReplaceRelicId: null
    };
    this.renderEndlessDraftModal();
    document.getElementById('endless-draft-modal')?.classList.add('open');
  }

  rerollEndlessDraft() {
    const st = this.endlessDraftState;
    if (!st || st.rerollsLeft <= 0) return;
    const excludeIds = (st.choices || []).map(c => c.relic.id);
    st.rerollsLeft -= 1;
    st.pendingReplaceRelicId = null;
    st.choices = rollEndlessDraftChoices(this.endlessLoadout, {
      wave: this.endlessWave || 1,
      highTierOnly: st.highTierOnly,
      excludeIds
    });
    sound.playCoin();
    this.renderEndlessDraftModal();
  }

  renderEndlessDraftModal() {
    const st = this.endlessDraftState;
    if (!st) return;
    const titleEl = document.getElementById('endless-draft-title');
    if (titleEl) titleEl.textContent = st.reason || '过关斩将 · 三选一';
    const badgeEl = document.getElementById('endless-draft-wave-badge');
    if (badgeEl) badgeEl.textContent = `第 ${this.endlessWave || 1} 波`;

    const cardsEl = document.getElementById('endless-draft-cards');
    if (cardsEl) {
      cardsEl.innerHTML = '';
      st.choices.forEach(choice => {
        const r = choice.relic;
        const tierInfo = TIER_META[r.tier] || TIER_META.common;
        const slotInfo = ENDLESS_RELIC_SLOTS[r.slot];
        const card = document.createElement('button');
        card.type = 'button';
        card.className = `endless-draft-card tier-${r.tier} ${st.pendingReplaceRelicId === r.id ? 'is-selected' : ''}`;
        let actionCls = '';
        let actionTxt = r.isSupplyFallback ? '立即领取' : '新装';
        if (choice.isUpgrade) {
          actionCls = 'is-upgrade';
          actionTxt = `升至 Lv.${choice.nextLevel}`;
        } else if (choice.needsReplace) {
          actionCls = 'is-replace';
          actionTxt = slotInfo?.max === 1 && choice.existingInSlot[0]?.relic
            ? `替换 ${choice.existingInSlot[0].relic.name}`
            : '替换旧装';
        }
        const desc = r.isSupplyFallback ? r.shortDesc(1) : r.shortDesc(choice.nextLevel);
        const slotLabel = slotInfo ? slotInfo.label : '补给';
        card.innerHTML = `
          <div class="draft-card-top">
            <span class="draft-tier-pill tier-${r.tier}">${tierInfo.label}</span>
            <span class="draft-slot-pill">${slotLabel}</span>
          </div>
          <div class="draft-card-icon">${r.icon}</div>
          <div class="draft-card-name">${r.name}</div>
          <div class="draft-card-desc">${desc}</div>
          <span class="draft-card-action ${actionCls}">${actionTxt}</span>
        `;
        card.addEventListener('click', () => {
          if (r.isSupplyFallback) {
            this.selectEndlessDraftRelic(r.id);
            return;
          }
          if (choice.needsReplace && slotInfo?.max > 1) {
            st.pendingReplaceRelicId = r.id;
            sound.playCoin();
            this.renderEndlessDraftModal();
            return;
          }
          this.selectEndlessDraftRelic(r.id, choice.needsReplace ? 0 : -1);
        });
        cardsEl.appendChild(card);
      });
    }

    const replaceBar = document.getElementById('endless-replace-bar');
    const replaceBtns = document.getElementById('endless-replace-btns');
    const replaceLabel = document.getElementById('endless-replace-label');
    if (replaceBar && replaceBtns) {
      const pendingChoice = st.pendingReplaceRelicId
        ? st.choices.find(c => c.relic.id === st.pendingReplaceRelicId)
        : null;
      if (pendingChoice && pendingChoice.needsReplace && pendingChoice.existingInSlot.length > 0) {
        replaceBar.classList.remove('hidden');
        if (replaceLabel) replaceLabel.textContent = `用 ${pendingChoice.relic.name} 替换：`;
        replaceBtns.innerHTML = '';
        pendingChoice.existingInSlot.forEach(ex => {
          if (!ex.relic) return;
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'endless-replace-btn';
          b.textContent = `${ex.relic.icon} ${ex.relic.name} Lv.${ex.level}`;
          b.addEventListener('click', () => {
            this.selectEndlessDraftRelic(pendingChoice.relic.id, ex.idx);
          });
          replaceBtns.appendChild(b);
        });
      } else {
        replaceBar.classList.add('hidden');
      }
    }

    const loadoutEl = document.getElementById('endless-draft-loadout');
    if (loadoutEl) {
      loadoutEl.innerHTML = '';
      flattenEndlessLoadout(this.endlessLoadout).forEach(s => {
        const chip = document.createElement('span');
        if (s.relic) {
          chip.className = `endless-mini-slot filled tier-${s.relic.tier}`;
          chip.textContent = `${s.relic.icon} Lv.${s.level}`;
        } else {
          chip.className = 'endless-mini-slot';
          chip.textContent = s.shortLabel;
        }
        loadoutEl.appendChild(chip);
      });
    }

    const rerollBtn = document.getElementById('btn-endless-reroll');
    if (rerollBtn) {
      rerollBtn.disabled = st.rerollsLeft <= 0;
      rerollBtn.textContent = `🎲 制衡 (${st.rerollsLeft}/1)`;
    }
  }

  selectEndlessDraftRelic(relicId, replaceIndex = -1) {
    if (!this.isEndlessDraftOpen) return;
    if (relicId === '__supply__') {
      if (this.battle?.blueCastle && !this.battle.blueCastle.isDead) {
        this.battle.blueCastle.hp = Math.min(this.battle.blueCastle.maxHp, this.battle.blueCastle.hp + 350);
      }
      this.gold = Math.round((this.gold || 0) + 180);
      this.battle?.addFloatingText('🌾 五谷丰登 · 城+350 饷+180', this.canvas.width * 0.42, this.battle.groundY - 120, '#16a34a', 1.8);
    } else {
      const res = applyEndlessRelicPick(this.endlessLoadout, relicId, replaceIndex);
      if (!res.ok) return;
      this.endlessRelicBuffs = aggregateEndlessRelics(this.endlessLoadout);
      this.battle?.setEndlessRelics(this.endlessRelicBuffs);
      this.renderEndlessRelicBar();
      const tip = res.action === 'upgrade'
        ? `${res.relic.icon} ${res.relic.name} 升至 Lv.${res.newLevel}`
        : (res.action === 'replace'
          ? `${res.relic.icon} 换装 ${res.relic.name}`
          : `${res.relic.icon} 获得 ${res.relic.name}`);
      this.battle?.addFloatingText(tip, this.canvas.width * 0.42, this.battle.groundY - 120, '#facc15', 1.8);
    }

    sound.playUpgrade();
    this.isEndlessDraftOpen = false;
    this.endlessDraftState = null;
    this._lastFrameTime = 0;
    this._tickAccumulator = 0;
    document.getElementById('endless-draft-modal')?.classList.remove('open');
  }

  // 敌方智能 AI 出兵决策 (战场感知 + 兵种克制 + 智能蓄费 + 全18章历史大将出战)
  updateEnemyAI() {
    if (this.gameState !== "battling") return;

    // 出兵决策冷却控制 (避免高频每帧扣款送死，形成清晰波次)
    if (this.enemySpawnCooldownTimer > 0) {
      this.enemySpawnCooldownTimer--;
      return;
    }

    // 1. 四大势力 44 关专属历史敌帅配置（精确对齐每关 enemyName 与 assassinate_boss 目标）
    const FACTION_ENEMY_BOSS_MAP = {
      shu: {
        1: { type: "enemy_boss_chenyuanzhi", name: "程远志", cost: 160, yell: "🦹 黄巾渠帅程远志领兵杀到！踏平涿郡！", color: "#ca8a04" },
        2: { type: "lvbu_ch2", name: "飞将吕布", cost: 220, yell: "🐯 关东诸侯尽皆鼠辈，谁敢上前与我一战？！", color: "#dc2626" },
        3: { type: "enemy_boss_guanhai", name: "管亥", cost: 170, yell: "🦹 黄巾大帅管亥在此！受死吧！", color: "#ca8a04" },
        4: { type: "enemy_boss_caoren", name: "曹仁", cost: 190, yell: "🛡️ 曹子孝在此！铁壁防御坚不可摧！", color: "#2563eb" },
        5: { type: "enemy_boss_jiling", name: "纪灵", cost: 180, yell: "⚔️ 淮南大将纪灵来也！三尖两刃刀破阵！", color: "#b91c1c" },
        6: { type: "lvbu", name: "战神狂暴吕布", cost: 230, yell: "🐯 白门楼下，天下无双吕奉先决死一战！", color: "#dc2626" },
        7: { type: "enemy_boss_yanliang", name: "颜良", cost: 190, yell: "⚔️ 河北名将颜良在此！谁敢插标卖首！", color: "#7f1d1d" },
        8: { type: "enemy_boss_wenchou", name: "文丑", cost: 190, yell: "⚔️ 河北名将文丑飞马杀到！报仇雪恨！", color: "#7f1d1d" },
        9: { type: "enemy_boss_caoren", name: "曹仁", cost: 200, yell: "🛡️ 八门金锁大阵起！看诸葛如何破阵！", color: "#2563eb" },
        10: { type: "enemy_boss_caochun", name: "曹纯", cost: 210, yell: "🐎 虎豹骑统领曹纯引五千铁骑急行突袭！", color: "#1e293b" },
        11: { type: "enemy_boss_caocao", name: "曹操", cost: 240, yell: "👑 丞相曹操督师八十万大军！顺我者昌！", color: "#991b1b" },
        12: { type: "enemy_boss_zhangren", name: "张任", cost: 190, yell: "🛡️ 西川名将张任在此！蜀道险关休想前进一步！", color: "#047857" },
        13: { type: "enemy_boss_xiahouyuan", name: "夏侯渊", cost: 210, yell: "🏹 征西将军妙才夏侯渊在此！定军天险必胜！", color: "#b45309" },
        14: { type: "enemy_boss_pangde", name: "庞德", cost: 220, yell: "⚔️ 白马将军庞德抬棺死战！誓斩关羽！", color: "#475569" },
        15: { type: "enemy_boss_luxun", name: "陆逊", cost: 210, yell: "🔥 东吴大都督陆逊传令：火箭齐发，火烧连营！", color: "#ea580c" },
        16: { type: "enemy_boss_menghuo", name: "孟获", cost: 250, yell: "🐘 南蛮蛮王孟获率藤甲巨象军团冲锋！", color: "#78350f" },
        17: { type: "enemy_boss_caozhen", name: "曹真", cost: 230, yell: "🛡️ 魏大将军曹真统帅祁山重装虎卫军！", color: "#1e293b" },
        18: { type: "enemy_boss_simayi", name: "司马懿", cost: 260, yell: "🐺 太尉司马仲达在此！深沟高垒，决一雌雄！", color: "#581c87" }
      },
      wei: {
        1: { type: "enemy_boss_huaxiong", name: "华雄", cost: 165, yell: "🪓 西凉骁将华雄在此！何人敢出城一战？！", color: "#b91c1c" },
        2: { type: "enemy_boss_zhangjiao", name: "大贤良师张角", cost: 185, yell: "⚡ 苍天已死，黄天当立！太平妖术迎战！", color: "#eab308" },
        3: { type: "lvbu", name: "飞将吕布", cost: 225, yell: "🐯 曹阿瞒安敢犯我濮阳？！尝尝方天画戟！", color: "#dc2626" },
        4: { type: "enemy_boss_zhangxiu", name: "张绣", cost: 195, yell: "⚔️ 北地枪王张绣在此！宛城休想留活口！", color: "#7f1d1d" },
        5: { type: "enemy_boss_wenchou", name: "名将文丑", cost: 205, yell: "⚔️ 河北名将文丑引军来战！白马延津决高下！", color: "#b45309" },
        6: { type: "enemy_boss_yuanshao", name: "大将军袁绍", cost: 220, yell: "👑 吾乃四世三公袁本初！官渡倾尽精锐碾压曹军！", color: "#ca8a04" },
        7: { type: "enemy_boss_machao", name: "神威马超", cost: 225, yell: "🐎 西凉锦马超杀到！曹操割须弃袍受死！", color: "#0284c7" },
        8: { type: "enemy_boss_sunquan", name: "东吴大帝孙权", cost: 240, yell: "👑 紫髯碧眼坐断东南！十万江东兵临合肥！", color: "#1d4ed8" },
        9: { type: "enemy_boss_zhugeliang", name: "卧龙诸葛亮", cost: 255, yell: "🪶 汉丞相诸葛孔明北伐祁山！司马懿可敢出战？！", color: "#16a34a" }
      },
      wu: {
        1: { type: "enemy_boss_huangzu", name: "黄祖", cost: 165, yell: "🏹 荆州守将黄祖凭江布防！江东竖子休想渡江！", color: "#475569" },
        2: { type: "enemy_boss_taishici", name: "名将太史慈", cost: 185, yell: "🏹 东莱太史子义在此！大丈夫当带三尺剑立功！", color: "#0284c7" },
        3: { type: "enemy_boss_jiling", name: "名将纪灵", cost: 195, yell: "⚔️ 仲氏上将纪灵率淮南铁军阻击孙策！", color: "#b91c1c" },
        4: { type: "enemy_boss_huangzu", name: "宿敌黄祖", cost: 205, yell: "🛡️ 江夏水寨固若金汤！万弩齐发射杀吴兵！", color: "#475569" },
        5: { type: "enemy_boss_caocao", name: "魏武曹操", cost: 230, yell: "👑 孤率八十万水陆雄师下江南！顺我者昌！", color: "#991b1b" },
        6: { type: "enemy_boss_caoren", name: "征南大将军曹仁", cost: 220, yell: "🛡️ 征南将军曹仁固守南郡！寸土不让！", color: "#2563eb" },
        7: { type: "enemy_boss_caocao", name: "魏公曹操", cost: 235, yell: "👑 濡须口再起兵锋！看谁能撼动曹魏铁阵！", color: "#991b1b" },
        8: { type: "enemy_boss_guanyu", name: "武圣关羽", cost: 245, yell: "🐉 关云长威震华夏！江东鼠辈焉敢偷袭荆州？！", color: "#16a34a" },
        9: { type: "enemy_boss_liubei", name: "昭烈帝刘备", cost: 255, yell: "👑 朕亲率蜀汉七十万大军东征！誓报弟仇！", color: "#15803d" }
      },
      qun: {
        1: { type: "enemy_boss_luzhi", name: "汉中郎将卢植", cost: 165, yell: "🛡️ 北中郎将卢植奉天子诏讨伐黄巾叛逆！", color: "#2563eb" },
        2: { type: "enemy_boss_yuanshao", name: "司隶校尉袁绍", cost: 185, yell: "⚔️ 董卓祸乱朝纲！袁本初誓诛国贼！", color: "#ca8a04" },
        3: { type: "enemy_boss_yuanshao", name: "盟主袁绍", cost: 205, yell: "👑 十八路诸侯会盟虎牢！齐心合围讨伐董卓！", color: "#ca8a04" },
        4: { type: "enemy_boss_caochun", name: "白马骁将", cost: 210, yell: "🐎 白马义从冲阵而来！界桥一决雌雄！", color: "#475569" },
        5: { type: "enemy_boss_liubei", name: "徐州牧刘备", cost: 220, yell: "👑 袁公路僭号称尊！刘备率徐州义军讨逆！", color: "#16a34a" },
        6: { type: "enemy_boss_pangtong", name: "凤雏庞统", cost: 225, yell: "🕊️ 军师庞统率西川先锋强行突进落凤坡！", color: "#7c3aed" },
        7: { type: "enemy_boss_caocao", name: "司空曹操", cost: 240, yell: "👑 吕布已成瓮中之鳖！全军合围下邳！", color: "#991b1b" },
        8: { type: "enemy_boss_zhugeliang", name: "武乡侯诸葛亮", cost: 255, yell: "🪶 诸葛孔明挥师南征！蛮王孟获何不早降？！", color: "#16a34a" }
      }
    };

    // 无尽试炼波次狂潮与敌帅刷新
    if (this.isEndlessMode) {
      this.endlessWaveTimer = (this.endlessWaveTimer || 0) + 1;
      // 约 22 秒 (1320 帧) 自动提升波次
      if (this.endlessWaveTimer >= 1320) {
        this.advanceEndlessWave(false);
      }
    }

    let currentBoss;
    if (this.isEndlessMode) {
      currentBoss = {
        type: "lvbu",
        name: "战神狂暴吕布",
        cost: 230,
        yell: "🔥 谁能挡我！天下无双引万军破寨！",
        color: "#dc2626"
      };
    } else {
      const factionMap = FACTION_ENEMY_BOSS_MAP[this.currentFaction] || FACTION_ENEMY_BOSS_MAP.shu;
      currentBoss = factionMap[this.currentStageId] || factionMap[1];
    }

    // 2. 战场实时态势感知 (蓝方活体与近期出兵记录)
    const aliveBlue = this.battle.blueUnits.filter(u => !u.isDead);
    const blueInfantryCount = aliveBlue.filter(u => u.type === 'infantry').length;
    const blueArcherCount = aliveBlue.filter(u => u.type === 'archer').length;
    const blueCavalryCount = aliveBlue.filter(u => u.type === 'cavalry').length;
    const blueCatapultCount = aliveBlue.filter(u => u.type === 'catapult').length;
    const blueHeroCount = aliveBlue.filter(u => u.isHero || !['infantry', 'archer', 'cavalry', 'catapult'].includes(u.type)).length;

    // 玩家近期出兵战术倾向
    const recentHistory = (this.playerSpawnHistory || []).slice(-4);
    const recentInfantryCount = recentHistory.filter(h => h.type === 'infantry').length;
    const recentArcherCount = recentHistory.filter(h => h.type === 'archer').length;
    const recentCavalryCount = recentHistory.filter(h => h.type === 'cavalry').length;

    // 3. 紧急防守判定：若蓝方已逼近我方城门 (< 220px)，且AI资金达到 50，先出盾兵急救
    const enemyCastleX = this.canvas.width;
    const isUrgent = aliveBlue.some(u => u.x > enemyCastleX - 220);
    if (isUrgent && this.enemyGold >= 50 && (!this.enemyTargetSpawnPlan || this.enemyTargetSpawnPlan.cost > 100)) {
      this.enemyGold -= 50;
      this.battle.spawnUnit("infantry", "red");
      this.enemySpawnCooldownTimer = 65;
      return;
    }

    // 4. 动态制定或刷新出兵计划
    if (!this.enemyTargetSpawnPlan || (this.enemyPlanWaitTicks && this.enemyPlanWaitTicks > 300)) {
      this.enemyPlanWaitTicks = 0;

      // 敌方名将出阵把控 (防止开局几秒直接送人头秒杀通关)
      const battleDurationSec = (this.battle.battleDurationFrames || 0) / 60;
      const redCastleDamaged = this.battle.redCastle && (this.battle.redCastle.hp <= this.battle.redCastle.maxHp * 0.85);
      const isBossReadyToSpawn = !this.aiHeroSpawned && (battleDurationSec >= 20 || redCastleDamaged || (this.aiUnitsSpawnedCount || 0) >= 3);

      // 基础动态出兵权重
      let weights = {
        infantry: 25,
        archer: 25,
        cavalry: 25,
        catapult: 20,
        boss: (isBossReadyToSpawn && this.enemyGold >= currentBoss.cost * 0.75) ? 40 : 0
      };

      const now = Date.now();
      const canAnnounceTactic = !this.aiTacticCooldown || (now - this.aiTacticCooldown > 6500);

      // 🎯 策略A：玩家连出坚盾步兵或场上盾兵成群 (>= 2)
      // 盾兵格挡 50% 飞箭伤害，弓箭彻底无效！调遣重甲铁骑（1.3倍践踏增伤+击退破阵）与投石巨车（范围重击）强行破阵！
      if (blueInfantryCount >= 2 || recentInfantryCount >= 2) {
        weights.cavalry = 85;  // 首选重装铁骑践踏
        weights.catapult = 65; // 次选巨石轰炸聚集盾阵
        weights.archer = 0;    // 绝不出弓箭给盾兵送人头刮痧
        weights.infantry = 15; // 少量护卫

        if (canAnnounceTactic) {
          this.aiTacticCooldown = now;
          this.battle.addFloatingText("⚠️ 敌军军师识破铁盾阵！调遣【重骑&投石】强行破阵！", this.canvas.width * 0.65, this.battle.groundY - 90, "#ef4444", 1.6);
        }
      }
      // 🎯 策略B：玩家连出重甲骑兵 (>= 2)
      // 骑兵冲锋速度极快，弓手穿甲对其造成 1.25 倍额外暴伤，辅以坚盾步兵构筑拒马防线！
      else if (blueCavalryCount >= 2 || recentCavalryCount >= 2) {
        weights.archer = 85;   // 弓手穿甲克制骑兵
        weights.infantry = 60; // 盾兵抗线阻滞冲锋
        weights.cavalry = 10;
        weights.catapult = 20;

        if (canAnnounceTactic) {
          this.aiTacticCooldown = now;
          this.battle.addFloatingText("⚠️ 敌军军师察觉铁骑冲锋！布下【强弓连弩&拒马盾】阻击！", this.canvas.width * 0.65, this.battle.groundY - 90, "#f59e0b", 1.6);
        }
      }
      // 🎯 策略C：玩家连出弓箭手 (>= 2)
      // 弓手脆皮怕贴脸，调派移速超快的重甲骑兵快速切入后排，或坚盾步兵顶箭推进！
      else if (blueArcherCount >= 2 || recentArcherCount >= 2) {
        weights.cavalry = 80;  // 疾速切入后排
        weights.infantry = 60; // 50% 格挡吸收箭雨
        weights.archer = 10;
        weights.catapult = 25;

        if (canAnnounceTactic) {
          this.aiTacticCooldown = now;
          this.battle.addFloatingText("⚠️ 敌军针对远程飞矢！调派【突击铁骑】疾速突袭！", this.canvas.width * 0.65, this.battle.groundY - 90, "#3b82f6", 1.6);
        }
      }
      // 🎯 策略D：名将压境 (敌帅出阵时机成熟时迎战)
      if (blueHeroCount >= 1 && isBossReadyToSpawn) {
        weights.boss = 95;     // 敌大将出阵时机成熟，亲自迎战
        weights.cavalry += 30;
        weights.catapult += 30;

        if (canAnnounceTactic) {
          this.aiTacticCooldown = now;
          this.battle.addFloatingText(`⚠️ 战况胶着！敌帅【${currentBoss.name}】亲率精锐督战出征！`, this.canvas.width * 0.65, this.battle.groundY - 90, "#9333ea", 1.6);
        }
      }

      // 根据权重轮盘随机抽取决定目标出兵计划
      const candidateList = [
        { type: "archer", cost: 75, weight: weights.archer, desc: "🏹 连弩弓手" },
        { type: "cavalry", cost: 120, weight: weights.cavalry, desc: "🐎 重甲铁骑" },
        { type: "infantry", cost: 50, weight: weights.infantry, desc: "🛡️ 坚盾步兵" },
        { type: "catapult", cost: 160, weight: weights.catapult, desc: "🚜 投石巨车" },
        { type: "boss", cost: currentBoss.cost, weight: weights.boss, desc: `👑 敌将 · ${currentBoss.name}` }
      ].filter(c => c.weight > 0);

      const totalWeight = candidateList.reduce((sum, c) => sum + c.weight, 0);
      let randVal = Math.random() * totalWeight;
      let chosen = candidateList[0];
      for (const cand of candidateList) {
        if (randVal < cand.weight) {
          chosen = cand;
          break;
        }
        randVal -= cand.weight;
      }

      this.enemyTargetSpawnPlan = chosen;
    }

    // 5. 智能蓄费与按计划出击 (军费未足时严格保留，杜绝低价兵种抢占军费)
    const currentPlan = this.enemyTargetSpawnPlan;
    this.enemyPlanWaitTicks = (this.enemyPlanWaitTicks || 0) + 1;

    if (this.enemyGold >= currentPlan.cost) {
      this.enemyGold -= currentPlan.cost;
      this.enemyTargetSpawnPlan = null;
      this.enemyPlanWaitTicks = 0;

      if (currentPlan.type === "boss") {
        this.aiHeroSpawned = true;
        this.aiUnitsSpawnedCount = (this.aiUnitsSpawnedCount || 0) + 1;
        this.battle.spawnUnit(currentBoss.type, "red");
        sound.playDrum();
        this.battle.addFloatingText(currentBoss.yell, this.canvas.width - 240, this.battle.groundY - 65, currentBoss.color, 1.6);
        if (currentBoss.type === "lvbu_ch2") {
          this.addBattleTimer(() => {
            this.battle.addFloatingText("⚠️ 战神凶猛！速用【💃 倾城妙策】魅惑克制！", this.canvas.width * 0.72, this.battle.groundY - 100, "#f59e0b", 1.8);
          }, 800);
        }
        this.enemySpawnCooldownTimer = 150 + Math.floor(Math.random() * 50);
      } else {
        this.aiUnitsSpawnedCount = (this.aiUnitsSpawnedCount || 0) + 1;
        this.battle.spawnUnit(currentPlan.type, "red");
        this.enemySpawnCooldownTimer = 100 + Math.floor(Math.random() * 45);
      }
    }
    // 蓄费等待中：绝不提前乱花军费！

    // 6. 敌方战术【轰天霹雳火雷】双向博弈机制 (定时向我方前锋阵地投掷火雷)
    this.enemyBombTimer = (this.enemyBombTimer || 0) + 1;
    if (this.enemyBombTimer >= 840) { // 约 14 秒一次
      this.enemyBombTimer = 0;
      const blueFrontline = this.battle.blueUnits.filter(u => !u.isDead);
      if (blueFrontline.length > 0) {
        const targetX = blueFrontline[0].x + (Math.random() - 0.5) * 30;
        this.battle.throwEnemyBombTo(targetX);
      }
    }
  }

  // 单步 60Hz 固定时间步长仿真推进（帧率无关）
  stepBattleTick() {
    if (this.gameState !== "battling" || this.isBattlePaused) return;
    this.goldTimer++;
    if (this.goldTimer % 60 === 0) {
      let extraEquipGold = 0;
      if (this.battle && this.battle.blueUnits) {
        const hasTuntian = this.battle.blueUnits.some(
          u => !u.isDead && u.equipSkills && u.equipSkills.some(s => s.id === 'tuntian_zhu')
        );
        if (hasTuntian) extraEquipGold += 3;
      }
      const endlessGoldBonus = this.isEndlessMode ? (this.endlessRelicBuffs?.goldRateBonus || 0) : 0;
      this.gold += this.goldRate + extraEquipGold + endlessGoldBonus;
      if (this.isCoopRaidMode) {
        this.coopP2Gold += this.coopP2GoldRate + extraEquipGold;
      }
      this.enemyGold += this.enemyGoldRate;

      // 每秒递减计谋与定点炸药 CD
      Object.keys(this.stratagemCD).forEach(k => {
        if (this.stratagemCD[k] > 0) this.stratagemCD[k]--;
      });
      if (this.bombCD > 0) this.bombCD--;
    }

    if (this.isBossRaidMode) {
      this.updateBossRaidAI();
    } else if (!this.isPvPMode) {
      this.updateEnemyAI();
    }
    this.battle.update();

    if (this.battle.isGameOver) {
      this.handleGameOver();
    }
  }

  // 主循环（固定步长 dt 累加器：兼容 60Hz / 120Hz / 144Hz 屏幕及 1x/2x 倍速）
  loop(timestamp = 0) {
    try {
      const now = timestamp || performance.now();
      if (!this._lastFrameTime) this._lastFrameTime = now;
      const rawDt = Math.min(0.1, Math.max(0, (now - this._lastFrameTime) / 1000));
      this._lastFrameTime = now;

      if (this.gameState === "battling" && !this.isBattlePaused && !this.isEndlessDraftOpen) {
        if (this.tacticalWindow) {
          this.tacticalWindow.remainingMs -= rawDt * 1000;
          if (this.tacticalWindow.remainingMs <= 0) {
            const win = this.tacticalWindow;
            this.tacticalWindow = null;
            if (win.type === 'rescue' && win.hero && !win.hero.isDead && win.hero._dyingPending) {
              win.hero.forceFinalizeDeath?.(this.battle);
            }
          }
        }
        const slowMult = this.tacticalWindow ? 0.35 : 1;
        const speedMult = (this.battleSpeed || 1) * slowMult;
        if (this.isPvPMode || this.isCoopRaidMode) {
          const dtMs = rawDt * 1000 * speedMult;
          this.pvpHands.blue.tick(dtMs);
          this.pvpHands.red.tick(dtMs);
          if (this.isPvPMode && this.pvpPendingTricks.length > 0) {
            for (let i = this.pvpPendingTricks.length - 1; i >= 0; i--) {
              const t = this.pvpPendingTricks[i];
              t.remainingMs -= rawDt * 1000;
              if (t.remainingMs <= 0) {
                this.pvpPendingTricks.splice(i, 1);
                const def = SGS_CARDS[t.card.id];
                const casterBlue = t.casterTeam === 'blue';
                if (def) {
                  def.execute({
                    app: this,
                    battle: this.battle,
                    team: t.casterTeam,
                    card: t.card,
                    onGoldDelta: (delta) => {
                      if (casterBlue) this.gold = Math.max(0, Math.round(this.gold + delta));
                      else this.enemyGold = Math.max(0, Math.round(this.enemyGold + delta));
                    }
                  });
                }
              }
            }
          }
        } else {
          const refillMult = (this.isEndlessMode && this.endlessRelicBuffs?.handRefillSpeed > 0)
            ? (1 + this.endlessRelicBuffs.handRefillSpeed)
            : 1;
          this.sgsHand.tick(rawDt * 1000 * speedMult * refillMult);
        }

        // 讨伐魔将：地主「跋扈」飞牌计时、同舟共济冷却与 1.5s 反制窗口结算
        if (this.isBossRaidMode) {
          const dtMs = rawDt * 1000 * speedMult;
          if (this.raidState.tongzhouCooldownMs > 0) {
            this.raidState.tongzhouCooldownMs = Math.max(0, this.raidState.tongzhouCooldownMs - dtMs);
          }
          this.raidState.bahuTimerMs -= dtMs;
          if (this.raidState.bahuTimerMs <= 0) {
            const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
            const interval = this.raidState.phase2Triggered ? Math.round(landlord.bahuIntervalMs * 0.75) : landlord.bahuIntervalMs;
            this.raidState.bahuTimerMs = interval;
            const pickId = landlord.bahuCards[Math.floor(Math.random() * landlord.bahuCards.length)];
            const cardDef = SGS_CARDS[pickId];
            if (cardDef) {
              this.raidPendingTricks.push({
                id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                card: cardDef,
                remainingMs: 1500,
                maxMs: 1500
              });
              sound.playHeroHorn();
              this.battle.addFloatingText(`👹 跋扈 · ${cardDef.name}`, this.canvas.width * 0.55, this.battle.groundY - 125, landlord.accent, 1.6);
            }
            landlord.escortWave.slice(0, 2).forEach((uType, idx) => {
              this.addBattleTimer(() => {
                if (this.gameState === "battling" && this.isBossRaidMode) {
                  this.battle.spawnUnit(uType, 'red');
                }
              }, idx * 240);
            });
          }
          if (this.raidPendingTricks.length > 0) {
            for (let i = this.raidPendingTricks.length - 1; i >= 0; i--) {
              const t = this.raidPendingTricks[i];
              t.remainingMs -= rawDt * 1000;
              if (t.remainingMs <= 0) {
                this.raidPendingTricks.splice(i, 1);
                if (SGS_CARDS[t.card.id]) {
                  SGS_CARDS[t.card.id].execute({ app: this, battle: this.battle, team: 'red', card: t.card });
                }
              }
            }
          }
        }
        const FIXED_DT = 1 / 60;
        this._tickAccumulator += rawDt * speedMult;
        let steps = 0;
        while (this._tickAccumulator >= FIXED_DT && steps < 6) {
          this.stepBattleTick();
          this._tickAccumulator -= FIXED_DT;
          steps++;
          if (this.gameState !== "battling" || this.isEndlessDraftOpen) break;
        }
      } else {
        this._tickAccumulator = 0;
      }

      if (this.currentView === "battle") {
        this.syncHUD();
        this.battle.draw(this.aimMouseX);
      }
    } catch (e) {
      console.error("Game loop error:", e);
    }

    requestAnimationFrame((ts) => this.loop(ts));
  }

  _getHudEl(id) {
    if (!this._hudEls) this._hudEls = {};
    let el = this._hudEls[id];
    if (!el || !el.isConnected) {
      el = document.getElementById(id);
      if (el) this._hudEls[id] = el;
    }
    return el;
  }

  _setHudText(id, val) {
    if (!this._hudVals) this._hudVals = {};
    if (this._hudVals[id] === val) return;
    const el = this._getHudEl(id);
    if (el) {
      el.textContent = val;
      this._hudVals[id] = val;
    }
  }

  syncHUD() {
    const endlessGoldBonus = this.isEndlessMode ? (this.endlessRelicBuffs?.goldRateBonus || 0) : 0;
    const shownGoldRate = Number(this.goldRate || 12) + endlessGoldBonus;
    this._setHudText("gold-display", String(Math.floor(this.gold || 0)));
    this._setHudText("gold-rate-text", `(+${shownGoldRate.toFixed(shownGoldRate % 1 ? 1 : 0)}/秒)`);
    this._setHudText("enemy-gold-display", String(Math.floor(this.enemyGold || 0)));
    this._setHudText("enemy-gold-rate-text", `(+${Number(this.enemyGoldRate || 12).toFixed((this.enemyGoldRate || 0) % 1 ? 1 : 0)}/秒)`);

    if (this.battle.blueCastle && this.battle.redCastle) {
      if (!this._hudVals) this._hudVals = {};
      const blueRatio = (Math.max(0, this.battle.blueCastle.hp / this.battle.blueCastle.maxHp) * 100).toFixed(2) + "%";
      const redRatio = (Math.max(0, this.battle.redCastle.hp / this.battle.redCastle.maxHp) * 100).toFixed(2) + "%";

      if (this._hudVals._blueBarW !== blueRatio) {
        const blueBar = this._getHudEl("blue-castle-hp");
        if (blueBar) blueBar.style.width = blueRatio;
        this._hudVals._blueBarW = blueRatio;
      }
      if (this._hudVals._redBarW !== redRatio) {
        const redBar = this._getHudEl("red-castle-hp");
        if (redBar) redBar.style.width = redRatio;
        this._hudVals._redBarW = redRatio;
      }
    }

    if (this.isPvPMode || this.isCoopRaidMode) {
      const isCoop = Boolean(this.isCoopRaidMode);
      const p1H0 = this.getDockHeroId('p1', 0);
      const p1H1 = this.getDockHeroId('p1', 1);
      const p2H0 = this.getDockHeroId('p2', 0);
      const p2H1 = this.getDockHeroId('p2', 1);
      if (isCoop) {
        this._setHudText("pvp-p1-dock-gold", `${Math.floor(this.gold || 0)}铜`);
        this._setHudText("pvp-p2-dock-gold", `${Math.floor(this.coopP2Gold || 0)}铜`);
      }
      const pvpCardConfigs = [
        { id: "pvp-btn-p1-infantry", cost: 50, side: "p1", hero: null },
        { id: "pvp-btn-p1-archer", cost: 75, side: "p1", hero: null },
        { id: "pvp-btn-p1-cavalry", cost: 120, side: "p1", hero: null },
        { id: "pvp-btn-p1-catapult", cost: 160, side: "p1", hero: null },
        { id: "pvp-btn-p1-hero-0", cost: HERO_META[p1H0]?.cost || 180, side: "p1", hero: p1H0 },
        { id: "pvp-btn-p1-hero-1", cost: HERO_META[p1H1]?.cost || 180, side: "p1", hero: p1H1 },

        { id: "pvp-btn-p2-infantry", cost: 50, side: "p2", hero: null },
        { id: "pvp-btn-p2-archer", cost: 75, side: "p2", hero: null },
        { id: "pvp-btn-p2-cavalry", cost: 120, side: "p2", hero: null },
        { id: "pvp-btn-p2-catapult", cost: 160, side: "p2", hero: null },
        { id: "pvp-btn-p2-hero-0", cost: HERO_META[p2H0]?.cost || 180, side: "p2", hero: p2H0 },
        { id: "pvp-btn-p2-hero-1", cost: HERO_META[p2H1]?.cost || 180, side: "p2", hero: p2H1 }
      ];

      pvpCardConfigs.forEach(item => {
        const btn = this._getHudEl(item.id);
        if (!btn) return;
        const curGold = item.side === "p1" ? this.gold : (isCoop ? this.coopP2Gold : this.enemyGold);
        const heroTeam = isCoop ? "blue" : (item.side === "p1" ? "blue" : "red");
        let canSpawn = (this.gameState === "battling") && (curGold >= item.cost);
        let ultReady = false;
        if (item.hero && this.battle.isHeroAlive(item.hero, heroTeam)) {
          if (isCoop) {
            const heroUnit = this.battle.blueUnits.find(u => !u.isDead && (u.type === item.hero || u.type.startsWith(item.hero)));
            ultReady = Boolean(heroUnit && heroUnit.canCastUltimate());
            canSpawn = (this.gameState === "battling") && ultReady;
          } else {
            canSpawn = false;
          }
        }
        if (btn.disabled !== !canSpawn) btn.disabled = !canSpawn;
        if (item.hero) btn.classList.toggle("is-ult-ready", ultReady);
      });

      const bannerEl = this._getHudEl("sgs-tactical-banner");
      if (bannerEl) {
        if (isCoop && this.raidPendingTricks.length > 0) {
          const latest = this.raidPendingTricks[this.raidPendingTricks.length - 1];
          const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
          const sec = Math.max(0, latest.remainingMs / 1000).toFixed(1);
          const anyWuxie = this.pvpHands.blue.slots.some(s => s.card && s.card.id === 'wuxie') ||
            this.pvpHands.red.slots.some(s => s.card && s.card.id === 'wuxie');
          const text = `👹 【${landlord.name}】跋扈·${latest.card.name} (${sec}s)${anyWuxie ? ' · 快点无懈!' : ''}`;
          bannerEl.classList.remove("hidden");
          bannerEl.classList.add("is-nullify");
          if (this._hudVals._pvpBanner !== text) {
            bannerEl.textContent = text;
            this._hudVals._pvpBanner = text;
          }
        } else if (!isCoop && this.pvpPendingTricks.length > 0) {
          const latest = this.pvpPendingTricks[this.pvpPendingTricks.length - 1];
          const sec = Math.max(0, latest.remainingMs / 1000).toFixed(1);
          const casterLabel = latest.casterTeam === 'blue' ? '🟦 蓝方' : '🟥 红方';
          const defHasWuxie = this.pvpHands[latest.defenderTeam].slots.some(s => s.card && s.card.id === 'wuxie');
          const text = `${casterLabel}【${latest.card.name}】(${sec}s)${defHasWuxie ? ' · 快点无懈!' : ''}`;
          bannerEl.classList.remove("hidden");
          bannerEl.classList.add("is-nullify");
          if (this._hudVals._pvpBanner !== text) {
            bannerEl.textContent = text;
            this._hudVals._pvpBanner = text;
          }
        } else if (!bannerEl.classList.contains("hidden")) {
          bannerEl.classList.add("hidden");
          this._hudVals._pvpBanner = "";
        }
      }

      ['blue', 'red'].forEach(team => {
        const prefix = team === 'blue' ? 'p1' : 'p2';
        const hand = this.pvpHands[team];
        const curGold = team === 'blue' ? this.gold : (isCoop ? this.coopP2Gold : this.enemyGold);
        const needCounter = isCoop
          ? (this.raidPendingTricks.length > 0)
          : this.pvpPendingTricks.some(t => t.defenderTeam === team);
        for (let i = 0; i < 2; i++) {
          const slot = hand.slots[i];
          const btn = this._getHudEl(`pvp-btn-${prefix}-card-${i}`);
          if (!btn) continue;
          const cornerEl = this._getHudEl(`pvp-${prefix}-card-${i}-corner`);
          const iconEl = this._getHudEl(`pvp-${prefix}-card-${i}-icon`);
          const nameEl = this._getHudEl(`pvp-${prefix}-card-${i}-name`);
          const costEl = this._getHudEl(`pvp-${prefix}-card-${i}-cost`);
          const refillEl = this._getHudEl(`pvp-${prefix}-card-${i}-refill`);
          if (slot.card) {
            const effCost = hand.getEffectiveCost(slot.card.id, this.battle, isCoop ? 'blue' : team);
            const isCounter = needCounter && slot.card.id === 'wuxie';
            const key = `c:${slot.card.id}:${slot.card.suit}${slot.card.rank}:${effCost}:${isCounter ? 1 : 0}`;
            if (this._pvpHandDirtyKeys[team][i] !== key) {
              this._pvpHandDirtyKeys[team][i] = key;
              if (cornerEl) {
                cornerEl.textContent = `${slot.card.suit}${slot.card.rank}`;
                cornerEl.classList.toggle("suit-red", Boolean(slot.card.isRed));
                cornerEl.classList.toggle("suit-black", !slot.card.isRed);
              }
              if (iconEl) iconEl.textContent = slot.card.icon;
              if (nameEl) nameEl.textContent = slot.card.name.slice(0, 2);
              if (costEl) costEl.textContent = effCost;
              btn.classList.toggle("pulse-counter", isCounter);
            }
            if (refillEl && refillEl.classList.contains("active")) refillEl.classList.remove("active");
            const dis = this.gameState !== "battling" || curGold < effCost;
            if (btn.disabled !== dis) btn.disabled = dis;
          } else {
            const sec = Math.max(0.1, slot.refillMs / 1000).toFixed(1);
            if (refillEl) {
              refillEl.classList.add("active");
              const tEl = refillEl._cdTextEl || (refillEl._cdTextEl = refillEl.querySelector(".cd-text"));
              if (tEl) tEl.textContent = `${sec}s`;
            }
            btn.classList.remove("pulse-counter");
            if (!btn.disabled) btn.disabled = true;
          }
        }
      });
      if (isCoop) {
        const objStatus = this._getHudEl("hud-obj-status");
        if (objStatus) {
          const phaseTxt = this.raidState.phase2Triggered ? "二阶 · 飞扬" : "一阶 · 跋扈";
          const phaseColor = this.raidState.phase2Triggered ? "#dc2626" : "#f59e0b";
          if (this._hudVals._objText !== phaseTxt) {
            objStatus.textContent = phaseTxt;
            this._hudVals._objText = phaseTxt;
          }
          if (this._hudVals._objColor !== phaseColor) {
            objStatus.style.color = phaseColor;
            this._hudVals._objColor = phaseColor;
          }
        }
      }
      return;
    }

    const isBattling = this.gameState === "battling";
    const setBtn = (id, cost) => {
      const btn = this._getHudEl(id);
      const dis = !isBattling || this.gold < cost;
      if (btn && btn.disabled !== dis) btn.disabled = dis;
    };

    setBtn("btn-spawn-infantry", 50);
    setBtn("btn-spawn-archer", 75);
    setBtn("btn-spawn-cavalry", 120);
    setBtn("btn-spawn-catapult", 160);
    {
      const bombBtn = this._getHudEl("btn-throw-bomb");
      const bombDis = !isBattling || this.gold < 90 || this.bombCD > 0;
      if (bombBtn && bombBtn.disabled !== bombDis) bombBtn.disabled = bombDis;
      const bombOverlay = this._getHudEl("cd-bomb");
      if (bombOverlay) {
        const textEl = bombOverlay._cdTextEl || (bombOverlay._cdTextEl = bombOverlay.querySelector(".cd-text"));
        const cdKey = String(this.bombCD || 0);
        if (bombOverlay.dataset.lastCd !== cdKey) {
          bombOverlay.dataset.lastCd = cdKey;
          if (this.bombCD > 0) {
            bombOverlay.classList.add("active");
            if (textEl) textEl.textContent = this.bombCD + "s";
          } else {
            bombOverlay.classList.remove("active");
            if (textEl) textEl.textContent = "";
          }
        }
      }
    }

    // 仅遍历当前编队名将卡（至多3名），结合缓存节点与脏值比对刷新状态
    const activeHeroKeys = Array.isArray(this.saveData?.selectedHeroes) ? this.saveData.selectedHeroes : [];
    activeHeroKeys.forEach(heroType => {
      const meta = HERO_META[heroType];
      if (!meta) return;
      const btn = this._getHudEl(meta.btnId);
      if (!btn || btn.style.display === "none") return;
      const isFactionMatch = (this.currentFaction && HERO_CAMP_MAP[heroType] === this.currentFaction);
      const actualCost = isFactionMatch ? Math.max(50, meta.cost - 15) : meta.cost;
      const isAlive = this.battle && this.battle.isHeroAlive && this.battle.isHeroAlive(heroType, "blue");
      const overlay = this._getHudEl(meta.overlayId);

      if (isAlive) {
        const heroUnit = this.battle.blueUnits.find(u => !u.isDead && (u.type === heroType || u.type.startsWith(heroType)));
        const canUlt = heroUnit && heroUnit.canCastUltimate();
        if (canUlt) {
          if (btn.disabled) btn.disabled = false;
          if (!btn.classList.contains("ultimate-ready")) btn.classList.add("ultimate-ready");
          if (btn.classList.contains("hero-deployed")) btn.classList.remove("hero-deployed");
          if (overlay && overlay.dataset.hudState !== "ready") {
            overlay.dataset.hudState = "ready";
            overlay.classList.add("active");
            overlay.innerHTML = `<span class="hero-deployed-badge ult-ready-badge">🔥 绝技就绪</span><span class="hero-deployed-text ult-ready-text">点击释放！</span>`;
          }
        } else {
          if (!btn.disabled) btn.disabled = true;
          if (btn.classList.contains("ultimate-ready")) btn.classList.remove("ultimate-ready");
          if (!btn.classList.contains("hero-deployed")) btn.classList.add("hero-deployed");
          if (overlay) {
            if (heroUnit && heroUnit.ultimateCooldown > 0) {
              const cdSec = Math.ceil(heroUnit.ultimateCooldown / 60);
              const stateKey = `cd:${cdSec}`;
              if (overlay.dataset.hudState !== stateKey) {
                overlay.dataset.hudState = stateKey;
                overlay.classList.add("active");
                overlay.innerHTML = `<span class="hero-deployed-badge">⌛ 调息</span><span class="hero-deployed-text">${cdSec}秒</span>`;
              }
            } else {
              const ragePct = heroUnit ? Math.floor((heroUnit.rage / heroUnit.maxRage) * 100) : 0;
              const stateKey = `rage:${ragePct}`;
              if (overlay.dataset.hudState !== stateKey) {
                overlay.dataset.hudState = stateKey;
                overlay.classList.add("active");
                overlay.innerHTML = `<span class="hero-deployed-badge">⚔️ 阵中</span><span class="hero-deployed-text">怒气 ${ragePct}%</span>`;
              }
            }
          }
        }
      } else {
        if (btn.classList.contains("hero-deployed")) btn.classList.remove("hero-deployed");
        if (btn.classList.contains("ultimate-ready")) btn.classList.remove("ultimate-ready");
        if (overlay && overlay.dataset.hudState !== "idle") {
          overlay.dataset.hudState = "idle";
          overlay.classList.remove("active");
          overlay.innerHTML = `<span class="hero-deployed-badge">⚔️ 阵中</span><span class="hero-deployed-text">限出一员</span>`;
        }
        const dis = !isBattling || this.gold < actualCost;
        if (btn.disabled !== dis) btn.disabled = dis;
      }
    });

    // 战役目标悬浮状态实时同步（脏值比对）
    if (this.battle && this.battle.objective) {
      const objStatus = this._getHudEl("hud-obj-status");
      if (objStatus) {
        let nextText = "";
        let nextColor = "";
        if (this.isBossRaidMode) {
          nextText = this.raidState.phase2Triggered ? "二阶 · 飞扬" : "一阶 · 跋扈";
          nextColor = this.raidState.phase2Triggered ? "#dc2626" : "#f59e0b";
        } else if (this.battle.objective.type === 'endless') {
          nextText = `🌊 坚守波次: ${this.endlessWave || 1}`;
          nextColor = '#f59e0b';
        } else if (this.battle.objective.type === 'defend_time') {
          const sec = Math.max(0, Math.ceil(this.battle.defendFramesLeft / 60));
          nextText = `⏱️ 坚守: ${sec}s`;
          nextColor = sec <= 10 ? '#ef4444' : '#22c55e';
        } else if (this.battle.objective.type === 'assassinate_boss') {
          if (this.battle.targetBossUnit) {
            if (this.battle.targetBossUnit.isDead) {
              nextText = `🎯 敌帅已诛！`;
              nextColor = '#22c55e';
            } else {
              nextText = `⚔️ 敌帅: ${this.battle.targetBossUnit.hp}/${this.battle.targetBossUnit.maxHp}`;
              nextColor = '#ef4444';
            }
          } else {
            nextText = `⚔️ 待帅出阵`;
            nextColor = '#f59e0b';
          }
        } else {
          const rHp = Math.floor(this.battle.redCastle ? this.battle.redCastle.hp : 0);
          nextText = `🏰 要塞: ${rHp}`;
          nextColor = '#38bdf8';
        }
        if (this._hudVals._objText !== nextText) {
          objStatus.textContent = nextText;
          this._hudVals._objText = nextText;
        }
        if (this._hudVals._objColor !== nextColor) {
          objStatus.style.color = nextColor;
          this._hudVals._objColor = nextColor;
        }
      }
    }

    // 三国杀 3 槽动态手牌 & 1.5s 0.35x 慢动作急救/无懈横幅刷新
    const bannerEl = this._getHudEl("sgs-tactical-banner");
    if (bannerEl) {
      if (this.tacticalWindow) {
        const secLeft = Math.max(0, this.tacticalWindow.remainingMs / 1000).toFixed(1);
        const isRescue = this.tacticalWindow.type === 'rescue';
        const heroName = isRescue ? (this.tacticalWindow.hero?.bossName || this.battle.getHeroName(this.tacticalWindow.hero?.type)) : '';
        const text = isRescue
          ? `🍑 ${heroName}濒死！快出【桃】(${secLeft}s)`
          : `🛡️ ${this.tacticalWindow.evt?.sourceName || '敌计来袭'}！可出【无懈可击】(${secLeft}s)`;
        bannerEl.classList.remove("hidden");
        bannerEl.classList.toggle("is-nullify", !isRescue);
        if (this._hudVals._tacticalBanner !== text) {
          bannerEl.textContent = text;
          this._hudVals._tacticalBanner = text;
        }
      } else if (this.isBossRaidMode && this.raidPendingTricks.length > 0) {
        const latest = this.raidPendingTricks[this.raidPendingTricks.length - 1];
        const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
        const secLeft = Math.max(0, latest.remainingMs / 1000).toFixed(1);
        const hasWuxie = this.sgsHand.slots.some(s => s.card && s.card.id === 'wuxie');
        const text = `👹 【${landlord.name}】跋扈·${latest.card.name} (${secLeft}s)${hasWuxie ? ' · 快点无懈!' : ''}`;
        bannerEl.classList.remove("hidden");
        bannerEl.classList.add("is-nullify");
        if (this._hudVals._tacticalBanner !== text) {
          bannerEl.textContent = text;
          this._hudVals._tacticalBanner = text;
        }
      } else if (!bannerEl.classList.contains("hidden")) {
        bannerEl.classList.add("hidden");
        this._hudVals._tacticalBanner = "";
      }
    }

    if (this.sgsHand) {
      for (let i = 0; i < 3; i++) {
        const slot = this.sgsHand.slots[i];
        const btn = this._getHudEl(`btn-sgs-card-${i}`);
        if (!btn) continue;
        const cornerEl = this._getHudEl(`sgs-card-corner-${i}`);
        const iconEl = this._getHudEl(`sgs-card-icon-${i}`);
        const nameEl = this._getHudEl(`sgs-card-name-${i}`);
        const costEl = this._getHudEl(`sgs-card-cost-${i}`);
        const refillEl = this._getHudEl(`sgs-card-refill-${i}`);

        if (slot.card) {
          const effCost = this.sgsHand.getEffectiveCost(slot.card.id, this.battle);
          const isPulseRescue = Boolean(this.tacticalWindow && this.tacticalWindow.type === 'rescue' && slot.card.id === 'tao');
          const isPulseNullify = Boolean(
            (this.tacticalWindow && this.tacticalWindow.type === 'nullify' && slot.card.id === 'wuxie') ||
            (this.isBossRaidMode && this.raidPendingTricks.length > 0 && slot.card.id === 'wuxie')
          );
          const key = `c:${slot.card.id}:${slot.card.suit}${slot.card.rank}:${effCost}:${isPulseRescue ? 1 : 0}:${isPulseNullify ? 1 : 0}`;
          if (this._sgsHandDirtyKeys[i] !== key) {
            this._sgsHandDirtyKeys[i] = key;
            if (cornerEl) {
              cornerEl.textContent = `${slot.card.suit}${slot.card.rank}`;
              cornerEl.classList.toggle("suit-red", Boolean(slot.card.isRed));
              cornerEl.classList.toggle("suit-black", !slot.card.isRed);
            }
            if (iconEl) iconEl.textContent = slot.card.icon;
            if (nameEl) nameEl.textContent = slot.card.name;
            if (costEl) costEl.innerHTML = `<img src="assets/ui/coin_copper.webp" class="ui-icon-nano" alt="" />${effCost}`;
            btn.title = `${slot.card.name}（${slot.card.shortTag}）`;
            btn.classList.toggle("pulse-rescue", isPulseRescue);
            btn.classList.toggle("pulse-nullify", isPulseNullify);
            if (refillEl) refillEl.classList.remove("active");
          }
          const dis = !isBattling || this.gold < effCost;
          if (btn.disabled !== dis) btn.disabled = dis;
        } else {
          const sec = Math.max(0.1, slot.refillMs / 1000).toFixed(1);
          const key = `r:${sec}`;
          if (this._sgsHandDirtyKeys[i] !== key) {
            this._sgsHandDirtyKeys[i] = key;
            btn.classList.remove("pulse-rescue", "pulse-nullify");
            if (refillEl) {
              refillEl.classList.add("active");
              const tEl = refillEl._cdTextEl || (refillEl._cdTextEl = refillEl.querySelector(".cd-text"));
              if (tEl) tEl.textContent = `${sec}s`;
            }
          }
          if (!btn.disabled) btn.disabled = true;
        }
      }
    }
  }

  // 战后结算参战名将实战经验、升级与转职解锁提醒
  settleBattleHeroExp(baseStageExp = 40, extraParticipants = null) {
    if (this.isPvPMode) return [];
    const selected = Array.isArray(extraParticipants) ? extraParticipants : (this.saveData.selectedHeroes || []);
    const expMap = this.battle?.heroBattleExp || {};
    const killMap = this.battle?.heroBattleKills || {};
    const deployMap = this.battle?.heroBattleDeployed || {};

    const expMult = sgsSync.getTodayBattleBuffs().expMult || 1;
    const participantIds = [...new Set([...selected, ...Object.keys(expMap)])].filter(id => HERO_META[id]);
    const results = [];
    participantIds.forEach(hId => {
      const combatExp = expMap[hId] || 0;
      const squadShare = selected.includes(hId) ? baseStageExp : Math.floor(baseStageExp * 0.4);
      const totalGain = Math.round((combatExp + squadShare) * expMult);
      if (totalGain <= 0) return;
      const res = grantHeroExp(this.saveData, hId, totalGain, killMap[hId] || 0, deployMap[hId] ? 1 : 0);
      if (res) results.push(res);
    });

    const expRow = document.getElementById("res-hero-exp-row");
    const expTextEl = document.getElementById("res-hero-exp-text");
    if (expRow && expTextEl && results.length > 0) {
      expRow.classList.remove("hidden");
      expTextEl.textContent = results.map(r => {
        const name = HERO_META[r.heroId]?.name || r.heroId;
        const lvStr = r.leveledUp ? `Lv.${r.oldLv}→Lv.${r.newLv}✨` : `Lv.${r.newLv}`;
        const promoStr = r.canPromote ? `[可${r.nextPromoteTier === 1 ? '一转' : '二转'}]` : '';
        return `${name} ${lvStr}(+${r.expGained})${promoStr}`;
      }).join(" ｜ ");
    }
    return results;
  }

  // 战斗结束结算处理 (发放银两与金元宝)
  handleGameOver() {
    this.gameState = "result";
    this.clearBattleTimers();
    sound.stopBgm();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try { window.speechSynthesis.cancel(); } catch (e) {}
    }

    try {
      const mapBtn = document.getElementById("btn-res-return-map");
      const equipRow = document.getElementById("res-loot-equip-row");
      const starRow = document.getElementById("result-star-row");
      const armoryBtn = document.getElementById("btn-res-to-armory");
      const workshopBtn = document.getElementById("btn-res-to-workshop");

      // 先恢复常规可见性（避免上一局 PvP/无尽隐藏后残留）
      const defaultStatLbls = document.querySelectorAll("#battle-result-modal .res-stat-item .stat-lbl");
      if (defaultStatLbls[0]) defaultStatLbls[0].innerHTML = `<img src="assets/ui/coin_copper.webp" class="ui-icon-xs" alt="铜钱" />铜钱`;
      if (defaultStatLbls[1]) defaultStatLbls[1].innerHTML = `<img src="assets/ui/coin_silver.webp" class="ui-icon-xs" alt="银两" />银两`;
      if (defaultStatLbls[2]) defaultStatLbls[2].innerHTML = `<img src="assets/ui/coin_gold.webp" class="ui-icon-xs" alt="元宝" />元宝`;
      if (defaultStatLbls[3]) defaultStatLbls[3].textContent = "城防";
      if (mapBtn) mapBtn.style.display = "";
      if (equipRow) equipRow.style.display = "flex";
      document.getElementById("res-hero-exp-row")?.classList.add("hidden");
      document.getElementById("res-endless-relics-row")?.classList.add("hidden");
      if (starRow) starRow.classList.remove("hidden");
      if (armoryBtn) armoryBtn.classList.remove("hidden");
      if (workshopBtn) workshopBtn.classList.remove("hidden");

      // 双人同屏对决【双雄会盟 · 同屏对决】专属结算
      if (this.isPvPMode) {
        const p1Won = (this.battle.redCastle && this.battle.redCastle.hp <= 0);
        if (!this.saveData.pvpScore) this.saveData.pvpScore = { p1: 0, p2: 0 };
        if (p1Won) this.saveData.pvpScore.p1 += 1;
        else this.saveData.pvpScore.p2 += 1;
        SaveManager.save(this.saveData);

        const modalBox = document.getElementById("result-dialog-box");
        const banner = document.getElementById("result-icon-banner");
        const title = document.getElementById("result-title");
        const nextBtn = document.getElementById("btn-res-next-stage");
        const retryBtn = document.getElementById("btn-res-retry-battle");
        const draftBtn = document.getElementById("btn-res-farm-again");

        sound.playVictory();
        modalBox?.classList.remove("defeat");
        
        if (banner) banner.textContent = p1Won ? "🟦 🏆" : "🟥 🏆";
        if (title) title.textContent = p1Won ? "蓝方胜" : "红方胜";

        if (starRow) starRow.classList.add("hidden");
        const starLabel = document.getElementById("result-star-label");
        if (starLabel) starLabel.textContent = `战绩 蓝方 ${this.saveData.pvpScore.p1} : ${this.saveData.pvpScore.p2} 红方`;

        const conditionsEl = document.getElementById("result-star-conditions");
        if (conditionsEl) conditionsEl.innerHTML = "";
        document.getElementById("result-three-star-bonus")?.classList.add("hidden");

        const resStatLabels = document.querySelectorAll("#battle-result-modal .res-stat-item .stat-lbl");
        if (resStatLabels[0]) resStatLabels[0].textContent = "蓝方余血";
        if (resStatLabels[1]) resStatLabels[1].textContent = "红方余血";
        if (resStatLabels[2]) resStatLabels[2].textContent = "用时";
        if (resStatLabels[3]) resStatLabels[3].textContent = "胜方";
        const lootCopperEl = document.getElementById("res-loot-copper");
        if (lootCopperEl) lootCopperEl.textContent = `${Math.max(0, Math.floor(this.battle.blueCastle?.hp || 0))}`;
        const lootSilverEl = document.getElementById("res-loot-silver");
        if (lootSilverEl) lootSilverEl.textContent = `${Math.max(0, Math.floor(this.battle.redCastle?.hp || 0))}`;
        const lootGoldEl = document.getElementById("res-loot-gold-ingot");
        if (lootGoldEl) lootGoldEl.textContent = `${Math.floor(this.battle.battleDurationFrames / 60)}s`;
        const castleHpEl = document.getElementById("res-castle-hp");
        if (castleHpEl) castleHpEl.textContent = p1Won ? "P1" : "P2";

        if (equipRow) equipRow.style.display = "none";
        if (armoryBtn) armoryBtn.classList.add("hidden");
        if (workshopBtn) workshopBtn.classList.add("hidden");

        if (retryBtn) {
          retryBtn.classList.remove("hidden");
          retryBtn.textContent = "再战";
        }
        if (draftBtn) {
          draftBtn.classList.remove("hidden");
          draftBtn.textContent = "选将";
        }
        if (nextBtn) {
          nextBtn.classList.remove("hidden");
          nextBtn.textContent = "主菜单";
        }
        if (mapBtn) mapBtn.style.display = "none";

        document.getElementById("battle-result-modal")?.classList.add("open");
        return;
      }

      // 讨伐魔将（斗地主）专属结算
      if (this.isBossRaidMode) {
        const isWin = this.battle.winner === 'blue';
        const landlord = getBossRaidLandlord(this.bossRaidConfig.bossId);
        const multCfg = getBossRaidMultiplier(this.bossRaidConfig.mult);
        const today = getLocalDateKey();
        if (!this.saveData.bossRaid || typeof this.saveData.bossRaid !== 'object') {
          this.saveData.bossRaid = { dailyDate: today, dailyCleared: [], bestMult: {}, totalWins: 0 };
        }
        if (this.saveData.bossRaid.dailyDate !== today) {
          this.saveData.bossRaid.dailyDate = today;
          this.saveData.bossRaid.dailyCleared = [];
        }
        const alreadyClearedToday = this.saveData.bossRaid.dailyCleared.includes(landlord.id);
        const isFirstWin = isWin && !alreadyClearedToday;
        const rewardTable = isFirstWin ? multCfg.firstWin : multCfg.repeatWin;
        const participants = this.isCoopRaidMode
          ? [...new Set([...(this.bossRaidConfig.p1Heroes || []), ...(this.bossRaidConfig.p2Heroes || [])])]
          : (this.saveData.selectedHeroes || []);

        let copperEarned = 0;
        let silverEarned = 0;
        let goldEarned = 0;
        if (isWin) {
          copperEarned = rewardTable.copper + (this.battle.totalCopperEarned || 0);
          silverEarned = rewardTable.silver;
          goldEarned = rewardTable.goldIngots;
          this.saveData.copper = (this.saveData.copper || 0) + copperEarned;
          this.saveData.silver = (this.saveData.silver || 0) + silverEarned;
          this.saveData.goldIngots = (this.saveData.goldIngots || 0) + goldEarned;
          if (!this.saveData.bossRaid.dailyCleared.includes(landlord.id)) {
            this.saveData.bossRaid.dailyCleared.push(landlord.id);
          }
          const prevBest = Number(this.saveData.bossRaid.bestMult[landlord.id] || 0);
          if (multCfg.mult > prevBest) this.saveData.bossRaid.bestMult[landlord.id] = multCfg.mult;
          this.saveData.bossRaid.totalWins = (this.saveData.bossRaid.totalWins || 0) + 1;
          this.settleBattleHeroExp(rewardTable.exp, participants);
        } else {
          copperEarned = Math.floor((this.battle.totalCopperEarned || 0) * 0.5);
          this.saveData.copper = (this.saveData.copper || 0) + copperEarned;
          this.settleBattleHeroExp(Math.floor(multCfg.repeatWin.exp * 0.4), participants);
        }
        SaveManager.save(this.saveData);
        this.updateBossRaidNotifyUI();

        const modalBox = document.getElementById("result-dialog-box");
        const banner = document.getElementById("result-icon-banner");
        const title = document.getElementById("result-title");
        const nextBtn = document.getElementById("btn-res-next-stage");
        const retryBtn = document.getElementById("btn-res-retry-battle");
        const switchBtn = document.getElementById("btn-res-farm-again");

        if (isWin) {
          sound.playVictory();
          modalBox?.classList.remove("defeat");
          if (banner) banner.textContent = "🏆";
          if (title) title.textContent = `讨伐${landlord.name}成功`;
        } else {
          sound.playDrum();
          modalBox?.classList.add("defeat");
          if (banner) banner.textContent = "⚔️";
          if (title) title.textContent = "讨伐失利";
        }

        if (starRow) starRow.classList.add("hidden");
        const starLabel = document.getElementById("result-star-label");
        if (starLabel) {
          starLabel.textContent = isWin
            ? `${this.isCoopRaidMode ? '父子合力' : '单人讨伐'} · ${multCfg.label}${isFirstWin ? ' · 今日首胜' : ''}`
            : `${landlord.name} · ${multCfg.label} · 整军再战`;
        }
        const conditionsEl = document.getElementById("result-star-conditions");
        if (conditionsEl) conditionsEl.innerHTML = "";
        document.getElementById("result-three-star-bonus")?.classList.add("hidden");

        document.getElementById("res-loot-copper").textContent = `+${copperEarned}`;
        document.getElementById("res-loot-silver").textContent = `+${silverEarned}`;
        document.getElementById("res-loot-gold-ingot").textContent = `+${goldEarned}`;
        const hpPct = this.battle.blueCastle ? Math.max(0, Math.round((this.battle.blueCastle.hp / this.battle.blueCastle.maxHp) * 100)) : 0;
        document.getElementById("res-castle-hp").textContent = `${hpPct}%`;
        if (equipRow) equipRow.style.display = "none";
        if (mapBtn) mapBtn.style.display = "none";

        if (retryBtn) {
          retryBtn.classList.remove("hidden");
          retryBtn.textContent = isWin ? "再战" : "重来";
        }
        if (switchBtn) {
          switchBtn.classList.remove("hidden");
          switchBtn.textContent = "换魔将";
        }
        if (nextBtn) {
          nextBtn.classList.remove("hidden");
          nextBtn.textContent = "主菜单";
        }
        document.getElementById("battle-result-modal")?.classList.add("open");
        return;
      }

      // 终局挑战【铜雀演武 · 无尽试炼】专属结算
      if (this.isEndlessMode) {
        const waves = this.endlessWave || 1;
        const best = Math.max(this.saveData.maxEndlessWave || 0, waves);
        this.saveData.maxEndlessWave = best;

        const copperReward = waves * 180 + (this.battle.totalCopperEarned || 0);
        const silverReward = waves * 35;
        const goldReward = Math.floor(waves / 3) * 15;

        this.saveData.copper = (this.saveData.copper || 0) + copperReward;
        this.saveData.silver = (this.saveData.silver || 0) + silverReward;
        this.saveData.goldIngots = (this.saveData.goldIngots || 0) + goldReward;
        this.settleBattleHeroExp(waves * 25);
        SaveManager.save(this.saveData);

        const modalBox = document.getElementById("result-dialog-box");
        const banner = document.getElementById("result-icon-banner");
        const title = document.getElementById("result-title");
        const nextBtn = document.getElementById("btn-res-next-stage");
        const retryBtn = document.getElementById("btn-res-retry-battle");

        sound.playVictory();
        modalBox?.classList.remove("defeat");
        if (banner) banner.textContent = "🏆";
        if (title) title.textContent = "无尽试炼结算";

        if (starRow) starRow.classList.add("hidden");
        const starLabel = document.getElementById("result-star-label");
        if (starLabel) starLabel.textContent = `🏯 铜雀演武 · 成功坚守 ${waves} 波！(历史纪录: ${best} 波)`;
        const conditionsEl = document.getElementById("result-star-conditions");
        if (conditionsEl) conditionsEl.innerHTML = "";
        document.getElementById("result-three-star-bonus")?.classList.add("hidden");

        const lootCopperEl = document.getElementById("res-loot-copper");
        if (lootCopperEl) lootCopperEl.textContent = `+${copperReward}`;
        document.getElementById("res-loot-silver").textContent = `+${silverReward}`;
        document.getElementById("res-loot-gold-ingot").textContent = `+${goldReward}`;
        document.getElementById("res-castle-hp").textContent = `${waves} 波`;

        if (equipRow && document.getElementById("res-loot-equip")) {
          if (waves >= 5) {
            equipRow.style.display = "flex";
            document.getElementById("res-loot-equip").textContent = "🎁 演武宝匣";
          } else {
            equipRow.style.display = "none";
          }
        }

        const relicsRow = document.getElementById("res-endless-relics-row");
        const relicsList = document.getElementById("res-endless-relics-list");
        const equippedRelics = flattenEndlessLoadout(this.endlessLoadout).filter(s => Boolean(s.relic));
        if (relicsRow && relicsList && equippedRelics.length > 0) {
          relicsList.innerHTML = equippedRelics.map(s =>
            `<span class="res-endless-relic-pill">${s.relic.icon} ${s.relic.name} Lv.${s.level}</span>`
          ).join('');
          relicsRow.classList.remove("hidden");
        }

        if (nextBtn) {
          nextBtn.classList.remove("hidden");
          nextBtn.textContent = "再战一轮 ⚔️";
        }
        if (retryBtn) retryBtn.classList.add("hidden");
        document.getElementById("btn-res-farm-again")?.classList.add("hidden");

        document.getElementById("battle-result-modal")?.classList.add("open");
        return;
      }

      const isWin = this.battle.winner === 'blue';
      const ch = this.getCurrentChapterConfig(this.currentStageId);

      const modalBox = document.getElementById("result-dialog-box");
      const banner = document.getElementById("result-icon-banner");
      const title = document.getElementById("result-title");
      const nextBtn = document.getElementById("btn-res-next-stage");
      const retryBtn = document.getElementById("btn-res-retry-battle");
      if (nextBtn) nextBtn.textContent = "🚩 进军下一战役";
      if (retryBtn) retryBtn.textContent = "🔄 重整旗鼓 · 再次挑战！";

      if (isWin) {
        sound.playVictory();
        modalBox?.classList.remove("defeat");
        if (banner) banner.textContent = "🎉";
        if (title) title.textContent = "大 获 全 胜！";

        // 记录历史总星数与历史官阶
        const oldTotalStars = this.calculateTotalStars();
        const oldRank = getMilitaryRank(oldTotalStars).curRank;

        // 详尽三星判定与数据
        const starDetails = this.battle.calculateStarDetails();
        const stars = starDetails.stars;

        if (!this.saveData.factionChapterStars) this.saveData.factionChapterStars = { shu: {}, wei: {}, wu: {}, qun: {} };
        if (!this.saveData.factionChapterStars[this.currentFaction]) this.saveData.factionChapterStars[this.currentFaction] = {};
        const prevStars = this.saveData.factionChapterStars[this.currentFaction][this.currentStageId] || 0;
        if (stars > prevStars) {
          this.saveData.factionChapterStars[this.currentFaction][this.currentStageId] = stars;
        }
        this.saveData.chapterStars = this.saveData.factionChapterStars[this.currentFaction];

        // 杀敌战功铜钱全额沉淀 + 固定过关军赏 + 战局结余 25% 折算（上限 250，杜绝拖延刷钱）+ 三星 +50%
        const earnedFromKills = this.battle.totalCopperEarned || 0;
        const clearBounty = 120 + this.currentStageId * 25;
        const surplusSettlement = Math.min(250, Math.floor(Math.max(0, this.gold) * 0.25));
        const baseCopper = earnedFromKills + clearBounty + surplusSettlement;
        const isThreeStar = (stars === 3);
        const bonusCopper = isThreeStar ? Math.floor(baseCopper * 0.5) : 0;
        const totalBattleCopper = baseCopper + bonusCopper;

        this.saveData.copper = (this.saveData.copper || 0) + totalBattleCopper;
        this.saveData.silver = (this.saveData.silver || 0) + (ch.rewardSilver || 0);
        this.saveData.goldIngots = (this.saveData.goldIngots || 0) + (ch.rewardGoldIngot || 0);

        const currentFactionChapters = this.getFactionChapters();
        if (!this.saveData.factionProgress) this.saveData.factionProgress = { shu: 1, wei: 1, wu: 1, qun: 1 };
        const currentProg = this.saveData.factionProgress[this.currentFaction] || 1;
        if (this.currentStageId === currentProg && currentProg < currentFactionChapters.length) {
          this.saveData.factionProgress[this.currentFaction]++;
        }
        this.saveData.unlockedChapter = this.saveData.factionProgress[this.currentFaction];

        // 检查官阶晋升
        const newTotalStars = this.calculateTotalStars();
        const newRank = getMilitaryRank(newTotalStars).curRank;
        if (newRank.rank > oldRank.rank) {
          this.pendingRankPromotion = newRank;
        }

        // 动态星级卡槽逐个点亮与清脆音效
        const starSlots = [
          document.getElementById("res-star-slot-1"),
          document.getElementById("res-star-slot-2"),
          document.getElementById("res-star-slot-3")
        ];
        starSlots.forEach((slot, idx) => {
          if (!slot) return;
          slot.classList.remove("earned");
          if (idx < stars) {
            setTimeout(() => {
              slot.classList.add("earned");
              sound.playStarChime(idx);
            }, 220 + idx * 300);
          }
        });

        const starLabel = document.getElementById("result-star-label");
        if (starLabel) {
          const starLabels = ["", "一星通关", "二星大捷", "⭐⭐⭐ 三星全胜！"];
          starLabel.textContent = starLabels[stars] || "大获全胜！";
        }

        // 渲染三星达成条件清单
        const conditionsContainer = document.getElementById("result-star-conditions");
        if (conditionsContainer) {
          conditionsContainer.innerHTML = (starDetails.conditions || []).map(c => `
            <div class="result-cond-row ${c.achieved ? 'achieved' : 'failed'}">
              <div class="cond-title-group">
                <span>${c.achieved ? '✅' : '⚪'}</span>
                <span>${c.title}</span>
              </div>
              <span class="cond-desc-tag">${c.desc}</span>
            </div>
          `).join('');
        }

        // 满星犒赏横幅展示
        const bonusBanner = document.getElementById("result-three-star-bonus");
        const bonusText = document.getElementById("res-three-star-bonus-text");
        if (bonusBanner) {
          if (isThreeStar) {
            bonusBanner.classList.remove("hidden");
            if (bonusText) bonusText.textContent = `满星奖励：铜钱 +${bonusCopper} 🪙 (+50%)`;
          } else {
            bonusBanner.classList.add("hidden");
          }
        }

        const lootCopperEl = document.getElementById("res-loot-copper");
        if (lootCopperEl) lootCopperEl.textContent = `+${totalBattleCopper} 🪙${isThreeStar ? ' (+50%)' : ''}`;

        document.getElementById("res-loot-silver").textContent = "+" + (ch.rewardSilver || 0) + " 🥈";
        document.getElementById("res-loot-gold-ingot").textContent = "+" + (ch.rewardGoldIngot || 0) + " 💰";
        document.getElementById("res-castle-hp").textContent = Math.floor((this.battle.blueCastle.hp / this.battle.blueCastle.maxHp) * 100) + "%";

        // 四大势力专属 Boss 战利品装备与专属碎片掉落全映射表
        const CHAPTER_BOSS_DROP = {
          shu: {
            1: "jingtiejian", 2: "fangtian_huaji", 3: "baodiao_gong", 4: "tiebi_kai",
            5: "shuanggu_jian", 6: "shoumian_kai", 7: "qinglong_dao", 8: "dilu_ma",
            9: "longdan_qiang", 10: "zhangba_shemao", 11: "chitu_ma", 12: "zhanjin_qiang",
            13: "baodiao_gong", 14: "qinglong_dao", 15: "shoumian_kai", 16: "longdan_qiang",
            17: "tiebi_kai", 18: "yitian_jian"
          },
          wei: {
            1: "jingtiejian", 2: "tiebi_kai", 3: "fangtian_huaji", 4: "shoumian_kai",
            5: "qinglong_dao", 6: "baodiao_gong", 7: "zhanjin_qiang", 8: "dilu_ma",
            9: "yitian_jian"
          },
          wu: {
            1: "jingtiejian", 2: "baodiao_gong", 3: "tiebi_kai", 4: "shoumian_kai",
            5: "chitu_ma", 6: "longdan_qiang", 7: "shuanggu_jian", 8: "qinglong_dao",
            9: "yitian_jian"
          },
          qun: {
            1: "jingtiejian", 2: "tiebi_kai", 3: "fangtian_huaji", 4: "baodiao_gong",
            5: "shuanggu_jian", 6: "zhanjin_qiang", 7: "chitu_ma", 8: "yitian_jian"
          }
        };

        const factionDropMap = CHAPTER_BOSS_DROP[this.currentFaction] || CHAPTER_BOSS_DROP.shu;
        const targetEquipId = factionDropMap[this.currentStageId] || "mingguang_kai";
        const equipMeta = EQUIPMENT_DATABASE.find(e => e.id === targetEquipId) || EQUIPMENT_DATABASE[0];
        let firstEpicLoot = null;
        let dropLootText = "无";

        if (!this.saveData.inventory) this.saveData.inventory = {};
        if (!this.saveData.shards) this.saveData.shards = {};

        if (!this.saveData.inventory[targetEquipId]) {
          // 首次击败该关 Boss，必定斩获 1 星神兵/宝甲本体！
          this.saveData.inventory[targetEquipId] = { star: 1 };
          firstEpicLoot = equipMeta;
          dropLootText = `获得装备：【${equipMeta.name}】 (1星)`;
        } else {
          // 重复挑战该战役名将，必定获得 2~5 枚专属升星碎片；若三星通关额外特赏 +2 枚！
          let dropShards = 2 + Math.floor(Math.random() * 4); // 2~5 枚
          if (isThreeStar) dropShards += 2;
          this.saveData.shards[targetEquipId] = (this.saveData.shards[targetEquipId] || 0) + dropShards;
          const totalShards = this.saveData.shards[targetEquipId];
          dropLootText = `【${equipMeta.name}】残卷 +${dropShards} (现有: ${totalShards})`;
        }

        SaveManager.save(this.saveData);

        const expSummary = this.settleBattleHeroExp(40 + this.currentStageId * 6 + (isThreeStar ? 15 : 0));
        SaveManager.save(this.saveData);

        const resEquipEl = document.getElementById("res-loot-equip");
        if (resEquipEl) resEquipEl.textContent = dropLootText;

        nextBtn?.classList.remove("hidden");
        retryBtn?.classList.add("hidden");
        document.getElementById("btn-res-farm-again")?.classList.remove("hidden");

        // 先播放关后胜利剧情对话，随后弹出神兵大奖或结算面板（取消战后付费招降弹窗）
        this.story.playChapterVictory(this.currentStageId, () => {
          try {
            if (firstEpicLoot) {
              const lootIconEl = document.getElementById("epic-loot-icon");
              if (lootIconEl) {
                if (firstEpicLoot.image) {
                  lootIconEl.innerHTML = `<img src="${firstEpicLoot.image}" alt="${firstEpicLoot.name}" class="epic-loot-pixel-img" />`;
                } else {
                  lootIconEl.textContent = firstEpicLoot.icon || "🔱";
                }
              }
              document.getElementById("epic-loot-name").textContent = `【${firstEpicLoot.name} (1星)】`;
              document.getElementById("epic-loot-desc").textContent = `已存入武库，可随时穿戴`;
              document.getElementById("epic-loot-stat").textContent = `⚔️ ${firstEpicLoot.starStats?.[1]?.desc || firstEpicLoot.desc || '攻击加成'}`;
              document.getElementById("modal-epic-loot")?.classList.add("open");
            } else {
              document.getElementById("battle-result-modal")?.classList.add("open");
            }
          } catch (lootErr) {
            console.error("Victory loot flow error:", lootErr);
            document.getElementById("battle-result-modal")?.classList.add("open");
          }
        }, this.currentFaction);
      } else {
        modalBox?.classList.add("defeat");
        if (banner) banner.textContent = "😭";
        if (title) title.textContent = "战 役 失 利！";

        if (starRow) starRow.classList.add("hidden");
        document.getElementById("result-star-label").textContent = "⚪ ⚪ ⚪  战局失利，重整旗鼓再战！";

        // 隐藏满星奖励横幅
        document.getElementById("result-three-star-bonus")?.classList.add("hidden");

        // 渲染战败条件指示
        const conditionsContainer = document.getElementById("result-star-conditions");
        if (conditionsContainer) {
          conditionsContainer.innerHTML = `
            <div class="result-cond-row failed">
              <div class="cond-title-group"><span>⚪</span><span>攻克敌营</span></div>
              <span class="cond-desc-tag">敌营未破</span>
            </div>
            <div class="result-cond-row failed">
              <div class="cond-title-group"><span>⚪</span><span>本营完好</span></div>
              <span class="cond-desc-tag">要塞失守</span>
            </div>
          `;
        }

        // 战败亦真实保留本场杀敌掠夺的铜钱并存盘
        const defeatCopper = this.battle.totalCopperEarned || 0;
        if (defeatCopper > 0) {
          this.saveData.copper = (this.saveData.copper || 0) + defeatCopper;
        }
        this.settleBattleHeroExp(18);
        SaveManager.save(this.saveData);

        const lootCopperEl = document.getElementById("res-loot-copper");
        if (lootCopperEl) lootCopperEl.textContent = `+${defeatCopper} 🪙`;

        document.getElementById("res-loot-silver").textContent = "+0 🥈";
        document.getElementById("res-loot-gold-ingot").textContent = "+0 💰";
        document.getElementById("res-castle-hp").textContent = "0%";

        const resEquipEl = document.getElementById("res-loot-equip");
        if (resEquipEl) resEquipEl.textContent = "无";

        nextBtn?.classList.add("hidden");
        retryBtn?.classList.remove("hidden");
        document.getElementById("btn-res-farm-again")?.classList.add("hidden");

        document.getElementById("battle-result-modal")?.classList.add("open");
      }
    } catch (criticalErr) {
      console.error("Critical handleGameOver error:", criticalErr);
      document.getElementById("battle-result-modal")?.classList.add("open");
    }
  }

  // ================= 🍺 三国酒馆战棋 · 8 路诸侯吃鸡 =================
  bindTavernEvents() {
    this.tavernMatch = null;
    this.tavernCombat = null;
    this.tavernRafId = null;
    this.tavernSpeed = 1;
    this.tavernSelection = null; // { type: 'bench'|'board'|'bag', idx?, col?, row? }
    this.tavernImgCache = {};
    this.tavernArenaImg = new Image();
    this.tavernArenaImg.src = "assets/ui/tavern_arena_sgs.webp";
    this.tavernDifficulty = "standard";

    document.querySelectorAll("#tavern-diff-tabs .tavern-diff-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const diff = btn.dataset.diff || "standard";
        this.tavernDifficulty = diff;
        document.querySelectorAll("#tavern-diff-tabs .tavern-diff-btn").forEach(b => {
          b.classList.toggle("is-active", b.dataset.diff === diff);
        });
        if (this.tavernMatch) this.tavernMatch.setDifficulty(diff);
      });
    });

    document.getElementById("btn-tavern-quit")?.addEventListener("click", () => {
      this.stopTavernCombatLoop();
      this.tavernMatch = null;
      this.tavernSelection = null;
      this.switchView("title");
    });

    document.getElementById("btn-tavern-lord-cancel")?.addEventListener("click", () => {
      document.getElementById("modal-tavern-lord-pick")?.classList.remove("open");
    });

    document.getElementById("btn-tavern-speed")?.addEventListener("click", () => {
      this.tavernSpeed = this.tavernSpeed === 1 ? 2 : 1;
      const btn = document.getElementById("btn-tavern-speed");
      if (btn) btn.textContent = `${this.tavernSpeed}x`;
    });

    document.getElementById("btn-tavern-roll")?.addEventListener("click", () => {
      if (!this.tavernMatch) return;
      const res = this.tavernMatch.rollShop();
      if (!res.ok) { showToast(res.reason || "金币不足", "error"); return; }
      sound.playCoin();
      this.tavernSelection = null;
      this.renderTavernView();
    });

    document.getElementById("btn-tavern-freeze")?.addEventListener("click", () => {
      if (!this.tavernMatch) return;
      const frozen = this.tavernMatch.toggleFreeze();
      showToast(frozen ? "已冻结商店" : "已取消冻结");
      this.renderTavernView();
    });

    document.getElementById("btn-tavern-upgrade")?.addEventListener("click", () => {
      if (!this.tavernMatch) return;
      const res = this.tavernMatch.upgradeTier();
      if (!res.ok) { showToast(res.reason || "无法升本", "error"); return; }
      sound.playUpgrade();
      showToast(`酒馆升至 ★${res.tier}`);
      this.renderTavernView();
    });

    document.getElementById("btn-tavern-hero-power")?.addEventListener("click", () => {
      if (!this.tavernMatch) return;
      const res = this.tavernMatch.useHeroPower();
      if (!res.ok) { showToast(res.reason || "无法施放", "error"); return; }
      sound.playCoin();
      if (res.text) showToast(res.text);
      this.renderTavernView();
      this.checkTavernDiscoverModal();
    });

    document.getElementById("btn-tavern-sell")?.addEventListener("click", () => {
      if (!this.tavernMatch || !this.tavernSelection) return;
      const sel = this.tavernSelection;
      if (sel.type !== "bench" && sel.type !== "board") return;
      const res = this.tavernMatch.sellUnit(sel.type, sel.type === "bench" ? sel.idx : { col: sel.col, row: sel.row });
      if (!res.ok) return;
      sound.playCoin();
      this.tavernSelection = null;
      this.renderTavernView();
    });

    document.getElementById("btn-tavern-fight")?.addEventListener("click", () => {
      this.startTavernCombat();
    });

    document.getElementById("btn-tavern-result-home")?.addEventListener("click", () => {
      document.getElementById("modal-tavern-result")?.classList.remove("open");
      this.stopTavernCombatLoop();
      this.tavernMatch = null;
      this.switchView("title");
    });

    document.getElementById("btn-tavern-result-again")?.addEventListener("click", () => {
      document.getElementById("modal-tavern-result")?.classList.remove("open");
      this.openTavernMode();
    });
  }

  _preloadTavernSprite(heroId, src) {
    if (!heroId || !src || this.tavernImgCache[heroId]) return;
    const img = new Image();
    img.src = src;
    this.tavernImgCache[heroId] = img;
  }

  openTavernMode() {
    try {
      this.stopTavernCombatLoop();
      this.saveData = SaveManager.load();
      this.applySgsSyncToSaveData({ save: false });
      const unlocked = Array.isArray(this.saveData.recruitedHeroes) ? this.saveData.recruitedHeroes : ["liubei", "guanyu", "zhangfei"];
      const dailyBuffs = sgsSync.getTodayBattleBuffs ? sgsSync.getTodayBattleBuffs() : null;
      this.tavernMatch = new TavernMatchState({ unlockedHeroIds: unlocked, checkinBuffs: dailyBuffs, difficulty: this.tavernDifficulty || "standard" });
      this.tavernSelection = null;
      this.renderTavernLordPicker();
      const modal = document.getElementById("modal-tavern-lord-pick");
      if (!modal) {
        showToast("酒馆弹窗缺失，请刷新页面", "error");
        return;
      }
      modal.classList.add("open");
    } catch (err) {
      console.error("openTavernMode failed:", err);
      showToast("三国酒馆加载异常，请强制刷新", "error");
    }
  }

  renderTavernLordPicker() {
    if (!this.tavernMatch) return;
    const badge = document.getElementById("tavern-pool-badge");
    if (badge) badge.textContent = `已解锁 ${this.tavernMatch.unlockedCount}/50`;

    const grid = document.getElementById("tavern-lord-cards");
    if (!grid) return;
    grid.innerHTML = "";
    this.tavernMatch.lordChoices.forEach(lord => {
      const fMeta = getTavernFactionMeta(lord.camp);
      const card = document.createElement("button");
      card.type = "button";
      card.className = "tavern-pick-card";
      card.innerHTML = `
        <img src="${lord.avatar}" alt="${lord.name}" />
        <div class="tavern-pick-name">${fMeta.name} · ${lord.name}</div>
        <div class="tavern-shop-meta">❤ ${lord.hp} · 🛡 ${lord.armor ?? 7}甲 · ${lord.powerName}（${lord.powerCost}金）</div>
        <div class="tavern-pick-desc">${lord.powerDesc}</div>
      `;
      card.addEventListener("click", () => {
        document.getElementById("modal-tavern-lord-pick")?.classList.remove("open");
        this.tavernMatch.pickLord(lord.id);
        this.switchView("tavern");
        this.renderTavernView();
      });
      grid.appendChild(card);
    });
  }

  stopTavernCombatLoop() {
    if (this.tavernRafId) {
      cancelAnimationFrame(this.tavernRafId);
      this.tavernRafId = null;
    }
    this.tavernCombat = null;
  }

  checkTavernDiscoverModal() {
    const modal = document.getElementById("modal-tavern-discover");
    if (!modal || !this.tavernMatch) return;
    const prompt = this.tavernMatch.pendingDiscovers[0];
    if (!prompt) {
      modal.classList.remove("open");
      return;
    }

    const cardsEl = document.getElementById("tavern-discover-cards");
    if (!cardsEl) return;
    cardsEl.innerHTML = "";
    prompt.choices.forEach((choice, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tavern-pick-card";
      if (choice.type === "equip") {
        btn.innerHTML = `
          <div style="font-size:2.4rem; line-height:1;">${choice.equip?.icon || "⚔️"}</div>
          <div class="tavern-pick-name">${choice.equip?.name || "神装"}</div>
          <div class="tavern-shop-meta">三国杀装备</div>
          <div class="tavern-pick-desc">${choice.equip?.stats?.desc || ""}</div>
        `;
      } else {
        const m = choice.meta;
        const r = getTavernRoleMeta(m.role);
        btn.innerHTML = `
          <img src="${m.avatar}" alt="${m.name}" />
          <div class="tavern-pick-name">${m.name}</div>
          <div class="tavern-shop-meta">${m.tier}费 · ${m.faction} · ${r.name}</div>
          <div class="tavern-pick-desc">${m.kwLabel}：${m.kwDesc}</div>
        `;
      }
      btn.addEventListener("click", () => {
        const res = this.tavernMatch.pickDiscoverChoice(idx);
        if (!res.ok) { showToast(res.reason || "无法领取", "error"); return; }
        sound.playUpgrade();
        this.renderTavernView();
        this.checkTavernDiscoverModal();
      });
      cardsEl.appendChild(btn);
    });
    modal.classList.add("open");
  }

  renderTavernView() {
    const m = this.tavernMatch;
    if (!m) return;
    const human = m.getPlayer();
    const opp = m.getOpponent();
    const isCombat = m.phase === "combat";

    document.getElementById("tavern-keeper-bar")?.classList.toggle("hidden", isCombat);
    document.getElementById("tavern-shop-overlay")?.classList.toggle("hidden", isCombat);
    document.getElementById("tavern-enemy-lord-bar")?.classList.toggle("hidden", !isCombat);
    document.getElementById("tavern-bench-row")?.classList.toggle("hidden", isCombat);
    document.getElementById("tavern-hand-cards")?.classList.toggle("hidden", !isCombat);
    document.getElementById("tavern-prep-stage")?.classList.toggle("hidden", isCombat);
    document.getElementById("tavern-combat-stage")?.classList.toggle("hidden", !isCombat);

    const roundPill = document.getElementById("tavern-round-pill");
    if (roundPill) roundPill.textContent = `第 ${m.round} 回合 · ${isCombat ? "激战" : "招兵"}`;
    const diffPill = document.getElementById("tavern-diff-pill");
    if (diffPill) diffPill.textContent = getTavernDifficultyMeta(m.difficulty).name;
    const capPill = document.getElementById("tavern-cap-pill");
    if (capPill) {
      const cap = m.getDamageCap();
      capPill.textContent = cap >= 999 ? "决赛无上限" : `伤限 ${cap}`;
    }
    const goldPill = document.getElementById("tavern-gold-pill");
    if (goldPill) goldPill.textContent = `${m.gold}/${m.maxGold}`;
    const goldPips = document.getElementById("tavern-gold-pips");
    if (goldPips) {
      const totalPips = Math.max(m.maxGold, m.gold, 3);
      goldPips.innerHTML = Array.from({ length: Math.min(10, totalPips) }, (_, i) =>
        `<span class="gold-pip ${i < m.gold ? "is-lit" : ""}"></span>`
      ).join("");
    }
    const tierPill = document.getElementById("tavern-tier-pill");
    if (tierPill) tierPill.textContent = `酒馆 ★${m.tavernTier}`;
    const boardPill = document.getElementById("tavern-board-count-pill");
    if (boardPill) boardPill.textContent = `阵 ${m.board.length}/${m.getMaxBoardSize()}`;
    const checkinPill = document.getElementById("tavern-checkin-pill");
    if (checkinPill) checkinPill.classList.toggle("hidden", !m.checkinPerkActive);

    // 顶部敌方主公徽章（开战期替换掌柜）
    const enemyBar = document.getElementById("tavern-enemy-lord-bar");
    if (enemyBar && opp) {
      enemyBar.classList.toggle("is-ghost", Boolean(m.isGhostMatch));
      enemyBar.innerHTML = `
        <img class="enemy-lord-avatar" src="${opp.avatar}" alt="${opp.name}" />
        <span class="enemy-lord-name">${opp.name} ★${opp.tavernTier}</span>
        ${m.isGhostMatch ? `<span class="enemy-ghost-badge">幽灵</span>` : ""}
        <span class="lord-stat-hp">❤${opp.hp}</span>
        ${opp.armor > 0 ? `<span class="lord-stat-armor">🛡${opp.armor}</span>` : ""}
      `;
    }

    const evPill = document.getElementById("tavern-event-pill");
    if (evPill) {
      evPill.textContent = m.lastEventText || "";
      evPill.classList.toggle("hidden", !m.lastEventText);
    }

    // 左侧：自走棋羁绊图腾柱
    const synBar = document.getElementById("tavern-synergy-bar");
    if (synBar) {
      const { list } = m.getActiveSynergies();
      synBar.innerHTML = list.length === 0
        ? `<div class="tavern-syn-empty">上阵激活<br>羁绊</div>`
        : list.map(s => `
          <div class="tavern-syn-totem ${s.activeTier >= 2 ? "is-gold" : (s.activeTier === 1 ? "is-active" : "")}" title="${s.desc}">
            <span class="syn-totem-hex">${s.icon}</span>
            <div class="syn-totem-info">
              <div class="syn-totem-name">${s.name}</div>
              <div class="syn-totem-count">${s.count}${s.nextThreshold ? `/${s.nextThreshold}` : " MAX"}</div>
            </div>
          </div>
        `).join("");
    }

    // 右侧：8 路诸侯血量战榜（带血条与 VS 标识）
    const lbEl = document.getElementById("tavern-leaderboard");
    if (lbEl) {
      lbEl.innerHTML = "";
      m.getLeaderboard().forEach(p => {
        const isOpp = p.id === m.currentOpponentId && p.alive;
        const hpPct = Math.max(0, Math.min(100, Math.round((p.hp / Math.max(1, p.maxHp || 30)) * 100)));
        const row = document.createElement("div");
        row.className = `tavern-lb-row ${p.isHuman ? "is-me" : ""} ${isOpp ? "is-opp" : ""} ${!p.alive ? "is-dead" : ""}`;
        row.innerHTML = `
          <img class="tavern-lb-avatar" src="${p.avatar}" alt="${p.name}" />
          <div class="tavern-lb-body">
            <div class="tavern-lb-top">
              <span class="tavern-lb-name">${p.name}</span>
              ${isOpp ? `<span class="tavern-vs-tag">${m.isGhostMatch ? "鬼" : "VS"}</span>` : ""}
              <span class="tavern-lb-hp">${p.alive ? p.hp : `#${p.rank}`}</span>
            </div>
            <div class="tavern-lb-hpbar"><span style="width:${p.alive ? hpPct : 0}%"></span></div>
            <div class="tavern-lb-sub"><span>★${p.tavernTier}</span>${p.alive && p.armor > 0 ? `<span class="lb-armor-badge">🛡${p.armor}</span>` : ""}${p.lastTribe ? `<span>${p.lastTribe}</span>` : ""}</div>
          </div>
        `;
        lbEl.appendChild(row);
      });
    }

    // 主公信息与操作按钮（炉石圆盘带血/甲）
    if (human) {
      const chip = document.getElementById("tavern-lord-chip");
      if (chip) chip.innerHTML = `<img src="${human.avatar}" alt="${human.name}" /><span>${human.name}</span><span class="lord-stat-hp">❤${human.hp}</span>${human.armor > 0 ? `<span class="lord-stat-armor">🛡${human.armor}</span>` : ""}`;
      const powerBtn = document.getElementById("btn-tavern-hero-power");
      if (powerBtn) {
        powerBtn.textContent = `${human.powerName} ${human.powerCost}金`;
        powerBtn.title = human.powerDesc;
        powerBtn.disabled = isCombat || m.powerUsed || m.gold < human.powerCost;
      }
    }

    const upBtn = document.getElementById("btn-tavern-upgrade");
    if (upBtn) {
      if (m.tavernTier >= 5) {
        upBtn.textContent = "已满阶";
        upBtn.disabled = true;
      } else {
        upBtn.textContent = `升本 ${m.upgradeCost}金`;
        upBtn.disabled = m.gold < m.upgradeCost;
      }
    }

    const rollBtn = document.getElementById("btn-tavern-roll");
    if (rollBtn) {
      rollBtn.textContent = m.freeRolls > 0 ? `免费刷(${m.freeRolls})` : "刷新 1金";
      rollBtn.disabled = m.freeRolls <= 0 && m.gold < 1;
    }

    const freezeBtn = document.getElementById("btn-tavern-freeze");
    if (freezeBtn) {
      freezeBtn.textContent = m.shopFrozen ? "已冻结" : "冻结";
      freezeBtn.classList.toggle("is-frozen", m.shopFrozen);
    }

    const fightBtn = document.getElementById("btn-tavern-fight");
    if (fightBtn) {
      fightBtn.disabled = m.phase !== "prep";
    }

    const oppLbl = document.getElementById("tavern-opp-label");
    if (oppLbl) oppLbl.textContent = opp ? `对手 · ${opp.name} (★${opp.tavernTier})` : "敌阵预览";

    this.renderTavernBoard();
    this.renderTavernItemBag();
    this.renderTavernShop();
    this.renderTavernBench();

    const sellBtn = document.getElementById("btn-tavern-sell");
    if (sellBtn) {
      const sel = this.tavernSelection;
      let selUnit = null;
      if (sel?.type === "bench") selUnit = m.bench[sel.idx];
      if (sel?.type === "board") selUnit = m.board.find(e => e.col === sel.col && e.row === sel.row)?.unit;
      if (selUnit) {
        const refund = Math.max(1, selUnit.star) + (Number(selUnit.sellBonus) || 0);
        sellBtn.textContent = `遣散 +${refund}金`;
        sellBtn.classList.remove("hidden");
      } else {
        sellBtn.classList.add("hidden");
      }
    }
  }

  _buildTavernUnitHtml(unit, isRed = false) {
    this._preloadTavernSprite(unit.heroId, unit.avatar);
    const stars = `<span class="piece-stars ${unit.star >= 2 ? "is-gold" : ""}">${"★".repeat(unit.star)}</span>`;
    const shield = unit.hasShield ? `<span class="piece-shield-ring" aria-hidden="true"></span>` : "";
    const eqIcons = (unit.equips || []).map(id => `<span class="piece-eq-pip">${getEquipmentData(id, 2)?.icon || "⚔️"}</span>`).join("");
    return `
      <div class="tavern-piece star-${unit.star} ${isRed ? "is-enemy" : "is-ally"}">
        <div class="piece-hud">
          ${stars}
          <div class="piece-hpbar"><span></span></div>
        </div>
        <div class="piece-stage">
          <div class="piece-pedestal"></div>
          ${shield}
          <img src="${unit.avatar}" alt="${unit.name}" draggable="false" />
          ${eqIcons ? `<div class="piece-eq-row">${eqIcons}</div>` : ""}
        </div>
        <div class="piece-nameplate">${unit.name}<em>${unit.atk}</em></div>
      </div>
    `;
  }

  renderTavernBoard() {
    const m = this.tavernMatch;
    if (!m) return;
    const blueGrid = document.getElementById("tavern-grid-blue");
    const redGrid = document.getElementById("tavern-grid-red");

    if (blueGrid) {
      blueGrid.classList.toggle("has-selection", Boolean(this.tavernSelection));
      blueGrid.innerHTML = "";
      for (let c = 0; c < 7; c++) {
        const entry = m.board.find(e => e.col === c);
        const isSel = this.tavernSelection?.type === "board" && this.tavernSelection.col === c;
        const cell = document.createElement("div");
        cell.className = `tavern-cell ${c % 2 === 0 ? "is-alt" : ""} ${entry ? "has-unit" : ""} ${entry?.unit?.star >= 2 ? "is-golden" : ""} ${isSel ? "is-selected" : ""}`;
        cell.dataset.col = String(c);
        cell.dataset.row = "0";
        if (entry) {
          cell.innerHTML = this._buildTavernUnitHtml(entry.unit, false);
          cell.draggable = true;
          cell.addEventListener("dragstart", (ev) => {
            this.tavernSelection = { type: "board", col: c, row: 0 };
            cell.classList.add("is-dragging");
            if (ev.dataTransfer) {
              ev.dataTransfer.effectAllowed = "move";
              ev.dataTransfer.setData("text/plain", `board:${c}`);
            }
          });
          cell.addEventListener("dragend", () => {
            cell.classList.remove("is-dragging");
          });
        }
        cell.addEventListener("dragover", (ev) => {
          ev.preventDefault();
          cell.classList.add("is-drop-hover");
        });
        cell.addEventListener("dragleave", () => {
          cell.classList.remove("is-drop-hover");
        });
        cell.addEventListener("drop", (ev) => {
          ev.preventDefault();
          cell.classList.remove("is-drop-hover");
          this._handleTavernBoardCellAction(c, 0);
        });
        cell.addEventListener("click", () => this._handleTavernBoardCellAction(c, 0));
        blueGrid.appendChild(cell);
      }
    }

    if (redGrid) {
      redGrid.innerHTML = "";
      const oppBoard = m.getOpponent()?.board || [];
      for (let c = 0; c < 7; c++) {
        const entry = oppBoard.find(e => e.col === c);
        const cell = document.createElement("div");
        cell.className = `tavern-cell is-red ${c % 2 === 0 ? "is-alt" : ""} ${entry ? "has-unit" : ""}`;
        if (entry) cell.innerHTML = this._buildTavernUnitHtml(entry.unit, true);
        redGrid.appendChild(cell);
      }
    }
  }

  _handleTavernBoardCellAction(col, row) {
    const m = this.tavernMatch;
    if (!m || m.phase !== "prep") return;
    const sel = this.tavernSelection;
    const existing = m.board.find(e => e.col === col && e.row === row);

    if (sel?.type === "bag") {
      if (!existing) { showToast("请选择已有武将", "error"); return; }
      const res = m.equipItemFromBag(sel.idx, "board", { col, row });
      if (!res.ok) { showToast(res.reason || "无法装配", "error"); return; }
      sound.playUpgrade();
      this.tavernSelection = null;
      this.renderTavernView();
      return;
    }

    if (sel?.type === "bench") {
      const res = m.deployFromBench(sel.idx, col, row);
      if (!res.ok) { showToast(res.reason || "已达上阵上限", "error"); return; }
      sound.playCoin();
      this.tavern3D?.triggerTileBurst(col, row, 0x38bdf8);
      this.tavernSelection = null;
      this.renderTavernView();
      return;
    }

    if (sel?.type === "board") {
      if (sel.col === col && sel.row === row) {
        this.tavernSelection = null;
      } else {
        m.moveBoardUnit(sel.col, sel.row, col, row);
        sound.playCoin();
        this.tavern3D?.triggerTileBurst(col, row, 0x7dd3fc);
        this.tavernSelection = null;
      }
      this.renderTavernView();
      return;
    }

    if (existing) {
      this.tavernSelection = { type: "board", col, row };
      this.renderTavernView();
    }
  }

  renderTavernItemBag() {
    const m = this.tavernMatch;
    const bagEl = document.getElementById("tavern-item-bag");
    if (!m || !bagEl) return;
    if (m.itemBag.length === 0) {
      bagEl.classList.add("is-empty");
      bagEl.innerHTML = `<span class="tavern-bag-empty">装备行囊：三连发现获三国杀神装</span>`;
      return;
    }
    bagEl.classList.remove("is-empty");
    bagEl.innerHTML = "";
    m.itemBag.forEach((eqId, idx) => {
      const data = getEquipmentData(eqId, 2);
      const isSel = this.tavernSelection?.type === "bag" && this.tavernSelection.idx === idx;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `tavern-bag-item ${isSel ? "is-selected" : ""}`;
      btn.textContent = `${data?.icon || "⚔️"} ${data?.name || eqId}`;
      btn.title = data?.stats?.desc || "";
      btn.addEventListener("click", () => {
        this.tavernSelection = isSel ? null : { type: "bag", idx };
        this.renderTavernView();
      });
      bagEl.appendChild(btn);
    });
  }

  renderTavernShop() {
    const m = this.tavernMatch;
    const shopEl = document.getElementById("tavern-shop-row");
    if (!m || !shopEl) return;
    shopEl.innerHTML = "";

    const ownedCounts = {};
    m.board.forEach(e => {
      if (e.unit.star === 1) ownedCounts[e.unit.heroId] = (ownedCounts[e.unit.heroId] || 0) + 1;
    });
    m.bench.forEach(u => {
      if (u && u.star === 1) ownedCounts[u.heroId] = (ownedCounts[u.heroId] || 0) + 1;
    });

    m.shop.forEach((offer, idx) => {
      if (offer.isSpell) {
        const spell = getTavernSpellMeta(offer.spellId);
        if (!spell) return;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `tavern-shop-card is-spell-card ${offer.sold ? "is-sold" : ""} ${m.shopFrozen ? "is-frozen" : ""}`;
        card.innerHTML = `
          <div class="shop-card-top">
            <span class="shop-faction-pill is-spell-pill">锦囊</span>
            <span class="shop-cost-coin">${offer.cost}</span>
          </div>
          <div class="shop-portrait-stage is-spell-stage">
            <span class="shop-spell-icon" aria-hidden="true">${spell.icon}</span>
          </div>
          <div class="shop-card-foot">
            <div class="shop-name-row">
              <span class="tavern-unit-name">${spell.name}</span>
            </div>
            <div class="shop-meta-row">
              <span class="shop-spell-desc">${spell.desc}</span>
            </div>
          </div>
        `;
        card.addEventListener("click", () => {
          const sel = this.tavernSelection;
          let targetUnit = null;
          if (sel?.type === "board") targetUnit = m.board.find(e => e.col === sel.col && e.row === sel.row)?.unit || null;
          else if (sel?.type === "bench") targetUnit = m.bench[sel.idx] || null;
          const res = m.buyShopCard(idx, targetUnit);
          if (!res.ok) { showToast(res.reason || "无法施放", "error"); return; }
          sound.playUpgrade();
          showToast(m.lastEventText || `使用 ${spell.name}`);
          this.renderTavernView();
          this.checkTavernDiscoverModal();
        });
        shopEl.appendChild(card);
        return;
      }

      const meta = getTavernUnitMeta(offer.heroId);
      if (!meta) return;
      this._preloadTavernSprite(meta.id, meta.avatar);
      const rMeta = getTavernRoleMeta(meta.role);
      const owned = ownedCounts[offer.heroId] || 0;
      const hintBadge = owned >= 2
        ? `<span class="shop-hint-badge is-triple">可三连</span>`
        : (owned === 1 ? `<span class="shop-hint-badge is-pair">凑对</span>` : (meta.isTroop ? `<span class="shop-hint-badge is-troop">${meta.tier === 2 ? '精' : '兵'}</span>` : ""));

      const card = document.createElement("button");
      card.type = "button";
      card.className = `tavern-shop-card tier-${meta.tier} camp-${meta.camp} ${offer.sold ? "is-sold" : ""} ${m.shopFrozen ? "is-frozen" : ""} ${owned >= 2 ? "is-triple-ready" : ""}`;
      card.innerHTML = `
        <div class="shop-card-top">
          <span class="shop-faction-pill camp-${meta.camp}">${meta.faction}</span>
          ${hintBadge}
          <span class="shop-cost-coin">${offer.cost}</span>
        </div>
        <div class="shop-portrait-stage">
          <img src="${meta.avatar}" alt="${meta.name}" />
        </div>
        <div class="shop-card-foot">
          <div class="shop-name-row">
            <span class="tavern-unit-name">${meta.name}</span>
            <span class="shop-role-tag">${rMeta.name}</span>
          </div>
          <div class="shop-meta-row">
            <span class="shop-kw-tag">${meta.kwLabel}</span>
            <span class="tavern-unit-stats">${meta.atk}/${meta.hp}</span>
          </div>
        </div>
      `;
      card.addEventListener("click", () => {
        const res = m.buyShopCard(idx);
        if (!res.ok) { showToast(res.reason || "无法招募", "error"); return; }
        sound.playCoin();
        if (res.merged) {
          showToast(`三连金卡：${res.unit.name}！`);
          const me = m.board.find(e => e.unit.uid === res.unit.uid);
          if (me) this.tavern3D?.triggerTileBurst(me.col, me.row, 0xfde047);
        }
        this.tavernSelection = null;
        this.renderTavernView();
        this.checkTavernDiscoverModal();
      });
      shopEl.appendChild(card);
    });
  }

  renderTavernBench() {
    const m = this.tavernMatch;
    const benchEl = document.getElementById("tavern-bench-row");
    if (!m || !benchEl) return;
    benchEl.innerHTML = "";
    m.bench.forEach((unit, idx) => {
      const isSel = this.tavernSelection?.type === "bench" && this.tavernSelection.idx === idx;
      const slot = document.createElement("div");
      slot.className = `tavern-bench-slot ${unit ? "has-unit" : ""} ${unit?.star >= 2 ? "is-golden" : ""} ${isSel ? "is-selected" : ""}`;
      if (unit) {
        this._preloadTavernSprite(unit.heroId, unit.avatar);
        slot.innerHTML = `<img src="${unit.avatar}" alt="${unit.name}" draggable="false" /><span>${"★".repeat(unit.star > 1 ? unit.star : 0)}${unit.name}</span>`;
        slot.draggable = true;
        slot.addEventListener("dragstart", () => {
          this.tavernSelection = { type: "bench", idx };
        });
      }
      slot.addEventListener("dragover", (ev) => ev.preventDefault());
      slot.addEventListener("drop", (ev) => {
        ev.preventDefault();
        this._handleTavernBenchAction(idx);
      });
      slot.addEventListener("click", () => this._handleTavernBenchAction(idx));
      benchEl.appendChild(slot);
    });
  }

  _handleTavernBenchAction(idx) {
    const m = this.tavernMatch;
    if (!m || m.phase !== "prep") return;
    const sel = this.tavernSelection;
    const occupant = m.bench[idx];

    if (sel?.type === "bag") {
      if (!occupant) { showToast("请选择已有武将", "error"); return; }
      const res = m.equipItemFromBag(sel.idx, "bench", idx);
      if (!res.ok) { showToast(res.reason || "无法装配", "error"); return; }
      sound.playUpgrade();
      this.tavernSelection = null;
      this.renderTavernView();
      return;
    }

    if (sel?.type === "board") {
      m.returnToBench(sel.col, sel.row, idx);
      sound.playCoin();
      this.tavernSelection = null;
      this.renderTavernView();
      return;
    }

    if (sel?.type === "bench") {
      if (sel.idx === idx) {
        this.tavernSelection = null;
      } else {
        const tmp = m.bench[sel.idx];
        m.bench[sel.idx] = m.bench[idx];
        m.bench[idx] = tmp;
        this.tavernSelection = null;
      }
      this.renderTavernView();
      return;
    }

    if (occupant) {
      this.tavernSelection = { type: "bench", idx };
      this.renderTavernView();
    }
  }

  startTavernCombat() {
    if (!this.tavernMatch || this.tavernMatch.phase !== "prep") return;
    this.tavernSelection = null;
    if (this.tavernMatch.board.length === 0 && !this.tavernMatch.bench.some(Boolean)) {
      showToast("空阵迎战，本回合直接结算伤害");
    }
    const sim = this.tavernMatch.beginCombat();
    if (!sim) return;
    this.tavernCombat = sim;
    this.renderTavernView();
    this.renderTavernHandCards();

    const canvas = document.getElementById("tavern-board-canvas");
    if (canvas) {
      const box = canvas.parentElement?.getBoundingClientRect();
      if (box && box.width > 120 && box.height > 80) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = Math.round(box.width * dpr);
        canvas.height = Math.round(box.height * dpr);
      }
    }
    const ctx = canvas ? canvas.getContext("2d") : null;
    let lastTs = performance.now();

    const tick = (now) => {
      if (!this.tavernCombat || this.currentView !== "tavern") return;
      const dt = Math.min(0.05, (now - lastTs) / 1000) * this.tavernSpeed;
      lastTs = now;
      this.tavernCombat.update(dt);
      if (ctx && canvas) {
        this.tavernCombat.render(ctx, canvas.width, canvas.height, this.tavernImgCache, this.tavernArenaImg);
      }
      if (this.tavernCombat.finished) {
        const doneSim = this.tavernCombat;
        this.tavernCombat = null;
        this.tavernRafId = null;
        setTimeout(() => this.finishTavernCombat(doneSim), 380);
        return;
      }
      this.tavernRafId = requestAnimationFrame(tick);
    };
    this.tavernRafId = requestAnimationFrame(tick);
  }

  renderTavernHandCards() {
    const dock = document.getElementById("tavern-hand-cards");
    if (!dock || !this.tavernCombat) return;
    dock.innerHTML = "";
    this.tavernCombat.handCards.forEach((card, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tavern-hand-card";
      btn.disabled = Boolean(card.used);
      btn.innerHTML = `<span>${card.icon} ${card.name}</span><span style="font-weight:700;">${card.desc}</span>`;
      btn.addEventListener("click", () => {
        if (!this.tavernCombat) return;
        const res = this.tavernCombat.castHandCard(idx);
        if (res.ok) {
          sound.playDrum();
          this.tavern3D?.triggerSpellVfx(card.id);
          this.renderTavernHandCards();
        }
      });
      dock.appendChild(btn);
    });
  }

  finishTavernCombat(sim) {
    if (!this.tavernMatch) return;
    const outcome = this.tavernMatch.resolveCombatOutcome({
      winner: sim.winner,
      survivingStars: sim.survivingStars
    });

    if (sim.winner === "blue") this.tavern3D?.triggerLordHitVfx("enemy");
    else if (sim.winner === "red") this.tavern3D?.triggerLordHitVfx("player");

    if (outcome.ended) {
      const r = outcome.rewards;
      this.saveData.copper = (this.saveData.copper || 0) + (r?.copper || 0);
      this.saveData.silver = (this.saveData.silver || 0) + (r?.silver || 0);
      if (!this.saveData.tavernStats) {
        this.saveData.tavernStats = { games: 0, wins: 0, top4: 0, bestRank: 0 };
      }
      this.saveData.tavernStats.games += 1;
      if (outcome.rank === 1) this.saveData.tavernStats.wins += 1;
      if (outcome.rank <= 4) this.saveData.tavernStats.top4 += 1;
      if (!this.saveData.tavernStats.bestRank || outcome.rank < this.saveData.tavernStats.bestRank) {
        this.saveData.tavernStats.bestRank = outcome.rank;
      }
      (r?.heroes || []).forEach(hId => {
        grantHeroExp(this.saveData, hId, r.heroExp || 40, 0, 0);
      });
      SaveManager.save(this.saveData);
      this.showTavernResultModal(outcome);
      return;
    }

    const s = outcome.summary;
    if (s) {
      if (s.winner === "blue") showToast(`胜 ${s.oppName} · 造成 ${s.dmg} 伤`);
      else if (s.winner === "red") showToast(`负于 ${s.oppName} · 扣 ${s.dmg} 血`, "error");
      else showToast(`与 ${s.oppName} 战平`);
    }
    this.tavernMatch.startPrepRound();
    this.renderTavernView();
    this.checkTavernDiscoverModal();
  }

  showTavernResultModal(outcome) {
    const rankEl = document.getElementById("tavern-result-rank");
    const titleEl = document.getElementById("tavern-result-title");
    const statsEl = document.getElementById("tavern-result-stats");
    const boardEl = document.getElementById("tavern-result-board");

    if (rankEl) rankEl.textContent = `第 ${outcome.rank} 名`;
    if (titleEl) titleEl.textContent = outcome.rank === 1 ? "天下归一" : (outcome.rank <= 4 ? "群雄争锋" : "整军再战");
    if (statsEl) {
      statsEl.innerHTML = `
        <span class="tavern-pill">回合 ${this.tavernMatch?.round || 1}</span>
        <span class="tavern-pill is-gold">铜 +${outcome.rewards?.copper || 0}</span>
        <span class="tavern-pill is-tier">银 +${outcome.rewards?.silver || 0}</span>
      `;
    }
    if (boardEl) {
      boardEl.innerHTML = (this.tavernMatch?.board || []).map(e => {
        return `<span class="tavern-syn-chip is-active">${e.unit.name} ${"★".repeat(e.unit.star)}</span>`;
      }).join("");
    }
    document.getElementById("modal-tavern-result")?.classList.add("open");
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const app = new PushWarGameApp();
  window.gameApp = app;
  window.game = app;
  app.init();
});
