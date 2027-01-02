// 《三国英雄传》三国酒馆战棋引擎 · 炉石 1×7 上下对峙 + 科学难度/护甲/伤限/防连撞/幽灵机制
import {
  TAVERN_ROLES,
  TAVERN_FACTIONS,
  TAVERN_UNITS,
  TAVERN_TROOP_IDS_BY_TIER,
  TAVERN_SPELLS,
  TAVERN_STARTER_FALLBACK_BY_TIER,
  TAVERN_LORDS,
  TAVERN_HAND_CARDS,
  TAVERN_EQUIP_IDS,
  TAVERN_DIFFICULTIES,
  getTavernUnitMeta,
  getTavernSpellMeta,
  getTavernRoleMeta,
  getTavernFactionMeta,
  getTavernDifficultyMeta
} from './tavern-data.js';
import { getEquipmentData } from './equipment.js';

const BENCH_SIZE = 6;
const BOARD_COLS = 7;
const BOARD_ROWS = 1;
const AI_STYLES = ['tempo', 'curve', 'fast', 'greed'];
const TIER_UPGRADE_BASE_COST = { 1: 4, 2: 6, 3: 7, 4: 9, 5: 0 };
const SHOP_SIZE_BY_TIER = { 1: 3, 2: 4, 3: 4, 4: 5, 5: 5 };

function applyLordDamage(player, rawDmg) {
  if (!player) return { total: 0, armorLost: 0, hpLost: 0 };
  const dmg = Math.max(0, Math.round(rawDmg));
  const curArmor = Math.max(0, Number(player.armor) || 0);
  const armorLost = Math.min(curArmor, dmg);
  const hpLost = Math.max(0, dmg - armorLost);
  player.armor = curArmor - armorLost;
  player.hp = Math.max(0, player.hp - hpLost);
  return { total: dmg, armorLost, hpLost };
}

function shuffle(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickRandom(arr) {
  if (!Array.isArray(arr) || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)];
}

function cloneEquipSummary(equipId) {
  const data = getEquipmentData(equipId, 2);
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    icon: data.icon,
    slot: data.slot,
    stats: { ...data.stats }
  };
}

let _uidSeq = 1;
function nextUid() {
  return `tu_${_uidSeq++}`;
}

export function createTavernUnitInstance(heroId, star = 1, extra = {}) {
  const meta = getTavernUnitMeta(heroId) || TAVERN_UNITS.liubei;
  const starMult = star === 1 ? 1 : (star === 2 ? 1.9 : 3.2);
  const baseHp = Math.round(meta.hp * starMult);
  const baseAtk = Math.round(meta.atk * starMult);
  const bonusHp = Number(extra.bonusHp) || 0;
  const bonusAtk = Number(extra.bonusAtk) || 0;
  const displayName = (star >= 2 && meta.upgradedName) ? meta.upgradedName : meta.name;
  return {
    uid: extra.uid || nextUid(),
    heroId: meta.id,
    name: displayName,
    camp: meta.camp,
    faction: meta.faction,
    role: meta.role,
    tier: meta.tier,
    avatar: meta.avatar,
    isTroop: Boolean(meta.isTroop),
    sellBonus: Number(meta.sellBonus) || 0,
    aura: meta.aura || null,
    star,
    baseHp,
    baseAtk,
    bonusHp,
    bonusAtk,
    maxHp: baseHp + bonusHp,
    atk: baseAtk + bonusAtk,
    range: meta.range,
    atkSpeed: meta.atkSpeed,
    keyword: meta.keyword,
    kwLabel: meta.kwLabel,
    kwDesc: meta.kwDesc,
    ultName: meta.ultName,
    hasShield: Boolean(extra.hasShield ?? (meta.keyword === 'shield')),
    battlecryUsed: Boolean(extra.battlecryUsed),
    equips: Array.isArray(extra.equips) ? [...extra.equips] : []
  };
}

export function recalcUnitStats(unit) {
  if (!unit) return unit;
  const meta = getTavernUnitMeta(unit.heroId);
  const starMult = unit.star === 1 ? 1 : (unit.star === 2 ? 1.9 : 3.2);
  unit.baseHp = Math.round((meta?.hp || 200) * starMult);
  unit.baseAtk = Math.round((meta?.atk || 24) * starMult);
  let eqHp = 0;
  let eqAtk = 0;
  for (const eqId of (unit.equips || [])) {
    const eq = getEquipmentData(eqId, 2);
    if (eq?.stats?.hp) eqHp += Math.round(eq.stats.hp * 0.45);
    if (eq?.stats?.atk) eqAtk += Math.round(eq.stats.atk * 0.45);
  }
  unit.maxHp = unit.baseHp + (unit.bonusHp || 0) + eqHp;
  unit.atk = unit.baseAtk + (unit.bonusAtk || 0) + eqAtk;
  return unit;
}

export function computeActiveSynergies(units = []) {
  const uniqueByHero = new Map();
  for (const u of units) {
    if (u && u.heroId && !uniqueByHero.has(u.heroId)) {
      uniqueByHero.set(u.heroId, u);
    }
  }
  const factionCounts = {};
  const roleCounts = {};
  for (const u of uniqueByHero.values()) {
    factionCounts[u.camp] = (factionCounts[u.camp] || 0) + 1;
    roleCounts[u.role] = (roleCounts[u.role] || 0) + 1;
  }

  const list = [];
  const activeTierOf = (count, thresholds) => {
    let tier = 0;
    for (let i = 0; i < thresholds.length; i++) {
      if (count >= thresholds[i]) tier = i + 1;
    }
    return tier;
  };
  const nextThresholdOf = (count, thresholds) => thresholds.find(t => count < t) || null;

  Object.values(TAVERN_FACTIONS).forEach(f => {
    const count = factionCounts[f.key] || 0;
    if (count <= 0) return;
    const activeTier = activeTierOf(count, f.thresholds);
    list.push({
      key: `faction_${f.key}`,
      id: f.key,
      type: 'faction',
      name: f.name,
      icon: f.icon,
      count,
      activeTier,
      nextThreshold: nextThresholdOf(count, f.thresholds),
      thresholds: f.thresholds,
      desc: f.desc
    });
  });

  Object.values(TAVERN_ROLES).forEach(r => {
    const count = roleCounts[r.key] || 0;
    if (count <= 0) return;
    const activeTier = activeTierOf(count, r.thresholds);
    list.push({
      key: `role_${r.key}`,
      id: r.key,
      type: 'role',
      name: r.name,
      icon: r.icon,
      count,
      activeTier,
      nextThreshold: nextThresholdOf(count, r.thresholds),
      thresholds: r.thresholds,
      desc: r.desc
    });
  });

  list.sort((a, b) => (b.activeTier - a.activeTier) || (b.count - a.count));

  const buffs = {
    weiDR: 0,
    shuAtkPct: 0,
    wuSpeedPct: 0,
    wuFireDmg: 0,
    qunCritDmg: 0,
    qunKillHeal: 0,
    godAllPct: 0,
    huweiShieldPct: 0,
    xiaoqiCrit: 0,
    shensheSpeedPct: 0,
    shensheRange: 0,
    moushiRage: 0,
    moushiUltPct: 0,
    fuzuoRegenPct: 0
  };

  for (const s of list) {
    if (s.activeTier <= 0) continue;
    const i = s.activeTier - 1;
    if (s.id === 'wei') buffs.weiDR = [0.12, 0.24, 0.38][i] || 0.38;
    if (s.id === 'shu') buffs.shuAtkPct = [0.15, 0.32, 0.55][i] || 0.55;
    if (s.id === 'wu') { buffs.wuSpeedPct = [0.18, 0.38, 0.65][i] || 0.65; buffs.wuFireDmg = [8, 16, 26][i] || 26; }
    if (s.id === 'qun') { buffs.qunCritDmg = [0.35, 0.75][i] || 0.75; buffs.qunKillHeal = [0.14, 0.22][i] || 0.22; }
    if (s.id === 'god') buffs.godAllPct = [0.15, 0.35, 0.60][i] || 0.60;
    if (s.id === 'huwei') buffs.huweiShieldPct = [0.20, 0.40, 0.65][i] || 0.65;
    if (s.id === 'xiaoqi') buffs.xiaoqiCrit = [0.25, 0.50][i] || 0.50;
    if (s.id === 'shenshe') { buffs.shensheSpeedPct = [0.25, 0.55][i] || 0.55; buffs.shensheRange = 0.8; }
    if (s.id === 'moushi') { buffs.moushiRage = [35, 70][i] || 70; buffs.moushiUltPct = [0.25, 0.55][i] || 0.55; }
    if (s.id === 'fuzuo') buffs.fuzuoRegenPct = [0.03, 0.06][i] || 0.06;
  }

  return { list, buffs };
}

export class TavernMatchState {
  constructor({ unlockedHeroIds = [], checkinBuffs = null, difficulty = 'standard' } = {}) {
    this.phase = 'lord_pick'; // lord_pick | prep | combat | ended
    this.difficulty = TAVERN_DIFFICULTIES[difficulty] ? difficulty : 'standard';
    this.diffMeta = getTavernDifficultyMeta(this.difficulty);
    this.round = 0;
    this.gold = 3;
    this.maxGold = 3;
    this.bonusNextGold = 0;
    this.tavernTier = 1;
    this.upgradeCost = TIER_UPGRADE_BASE_COST[1];
    this.freeRolls = 0;
    this.shopFrozen = false;
    this.shop = [];
    this.board = []; // [{ col (0..6), row (0), unit }]
    this.bench = new Array(BENCH_SIZE).fill(null);
    this.itemBag = []; // [equipId, ...]
    this.pendingDiscovers = []; // [{ id, choices }]
    this.nextCombatVolley = 0;
    this.nextBuyBuff = false;
    this.powerUsed = false;
    this.lastEventText = '';
    this.lastCombatSummary = null;
    this.finalRank = 0;
    this.rewards = null;
    this.deployedHeroHistory = new Set();
    this.lastOpponentId = null;
    this.isGhostMatch = false;
    this.lastGhostBoard = [];

    // 每日打卡正向加成
    const cb = checkinBuffs || {};
    this.checkinPerkActive = Boolean(cb.sport || cb.eng || cb.math || cb.study || (Array.isArray(cb.tags) && cb.tags.length > 0));
    if (this.checkinPerkActive) {
      this.freeRolls = 1;
    }

    // 炉石酒馆式卡池：★1/★2 全员开放三国小兵与精锐兵团；★3~★5 严格绑定 Kimi 已解锁 50 名将
    const validUnlocked = [...new Set((unlockedHeroIds || []).filter(id => Boolean(TAVERN_UNITS[id] && !TAVERN_UNITS[id].isTroop)))];
    this.unlockedCount = validUnlocked.length;
    this.poolByTier = {
      1: [...TAVERN_TROOP_IDS_BY_TIER[1]],
      2: [...TAVERN_TROOP_IDS_BY_TIER[2]],
      3: [],
      4: [],
      5: []
    };
    this.fallbackUsedTiers = [];
    for (let t = 3; t <= 5; t++) {
      const fromUnlocked = validUnlocked.filter(id => TAVERN_UNITS[id].tier === t);
      const tierPool = [...fromUnlocked];
      if (tierPool.length < 3) {
        const fb = TAVERN_STARTER_FALLBACK_BY_TIER[t] || [];
        let usedFb = false;
        for (const id of fb) {
          if (tierPool.length >= 3) break;
          if (!tierPool.includes(id)) {
            tierPool.push(id);
            usedFb = true;
          }
        }
        if (usedFb) this.fallbackUsedTiers.push(t);
      }
      this.poolByTier[t] = tierPool;
    }

    this.lordChoices = shuffle(TAVERN_LORDS).slice(0, 3);
    this.players = [];
    this.playerId = null;
    this.currentOpponentId = null;
    this.elimOrder = [];
  }

  getPlayer() {
    return this.players.find(p => p.id === this.playerId) || null;
  }

  getOpponent() {
    return this.players.find(p => p.id === this.currentOpponentId) || null;
  }

  setDifficulty(diffId) {
    this.difficulty = TAVERN_DIFFICULTIES[diffId] ? diffId : 'standard';
    this.diffMeta = getTavernDifficultyMeta(this.difficulty);
    return this.diffMeta;
  }

  getDamageCap() {
    const aliveCount = this.players.filter(p => p.alive).length;
    const caps = this.diffMeta?.dmgCaps || [5, 10, 15, 999];
    if (aliveCount <= 2) return caps[3] ?? 999;
    if (this.round <= 3) return caps[0] ?? 5;
    if (aliveCount >= 5) return caps[1] ?? 10;
    return caps[2] ?? 15;
  }

  getMaxBoardSize() {
    return 7;
  }

  getActiveSynergies() {
    return computeActiveSynergies(this.board.map(e => e.unit));
  }

  getLeaderboard() {
    const alive = this.players.filter(p => p.alive).sort((a, b) => (b.hp + (b.armor || 0)) - (a.hp + (a.armor || 0)) || b.tavernTier - a.tavernTier);
    const dead = this.players.filter(p => !p.alive).sort((a, b) => (a.rank || 99) - (b.rank || 99));
    return [...alive, ...dead];
  }

  pickLord(lordId) {
    const chosen = TAVERN_LORDS.find(l => l.id === lordId) || this.lordChoices[0];
    this.playerId = chosen.id;
    const others = shuffle(TAVERN_LORDS.filter(l => l.id !== chosen.id)).slice(0, 7);
    this.players = [
      {
        id: chosen.id,
        name: chosen.name,
        title: chosen.title,
        camp: chosen.camp,
        avatar: chosen.avatar,
        hp: 30,
        maxHp: 30,
        armor: chosen.armor ?? 7,
        maxArmor: chosen.armor ?? 7,
        tavernTier: 1,
        alive: true,
        isHuman: true,
        aiStyle: 'human',
        streak: 0,
        lastTribe: '',
        powerName: chosen.powerName,
        powerCost: chosen.powerCost,
        powerDesc: chosen.powerDesc,
        wins: 0,
        board: [],
        rank: 0
      },
      ...others.map((l, idx) => ({
        id: l.id,
        name: l.name,
        title: l.title,
        camp: l.camp,
        avatar: l.avatar,
        hp: 30,
        maxHp: 30,
        armor: l.armor ?? 7,
        maxArmor: l.armor ?? 7,
        tavernTier: 1,
        alive: true,
        isHuman: false,
        aiStyle: AI_STYLES[idx % AI_STYLES.length],
        streak: 0,
        lastTribe: '',
        powerName: l.powerName,
        powerCost: l.powerCost,
        powerDesc: l.powerDesc,
        wins: 0,
        board: [],
        rank: 0
      }))
    ];
    this.lastOpponentId = null;
    this.isGhostMatch = false;
    this.phase = 'prep';
    this.startPrepRound();
    return chosen;
  }

  _buildCandidatePool(maxTier) {
    const list = [];
    for (let t = 1; t <= maxTier; t++) {
      const weight = Math.max(1, 6 - (maxTier - t));
      const ids = this.poolByTier[t] || [];
      for (const id of ids) {
        for (let k = 0; k < weight; k++) list.push(id);
      }
    }
    return list.length > 0 ? list : this.poolByTier[1];
  }

  _generateShopOffers(tier) {
    const size = SHOP_SIZE_BY_TIER[tier] || 4;
    const pool = this._buildCandidatePool(tier);
    const offers = [];
    for (let i = 0; i < size; i++) {
      const heroId = pickRandom(pool);
      const meta = getTavernUnitMeta(heroId);
      if (meta && !meta.isToken) {
        offers.push({
          offerId: nextUid(),
          heroId: meta.id,
          cost: 3,
          sold: false
        });
      }
    }
    // 固定附带 1 张炉石风格「酒馆锦囊」（1~2 金补残金、做节奏、养核心）
    const spellPool = TAVERN_SPELLS.filter(s => s.minTier <= tier);
    const pickedSpell = pickRandom(spellPool);
    if (pickedSpell) {
      offers.push({
        offerId: nextUid(),
        isSpell: true,
        spellId: pickedSpell.id,
        cost: pickedSpell.cost,
        sold: false
      });
    }
    return offers;
  }

  // 炉石科学金币预算模拟：严格按每回合 3→10 金分配升本与招兵，4 种 AI 性格分化节奏
  _updateAiBoards() {
    const r = Math.max(1, this.round);
    const statScale = this.diffMeta?.statScale ?? 1.0;
    const starScale = this.diffMeta?.starScale ?? 1.0;

    for (const p of this.players) {
      if (p.isHuman || !p.alive) continue;
      const style = p.aiStyle || 'curve';

      let tier = 1;
      let count = 1;
      let star2Prob = 0;
      let star3Prob = 0;

      if (r === 1) {
        tier = 1;
        count = 1;
      } else if (r === 2) {
        if (style === 'tempo') { tier = 1; count = 2; }
        else { tier = 2; count = 1; }
      } else if (r === 3) {
        tier = style === 'tempo' ? 1 : 2;
        count = (style === 'tempo' || (style === 'curve' && Math.random() < 0.45)) ? 3 : 2;
      } else if (r === 4) {
        tier = 2;
        count = style === 'fast' ? 3 : 4;
        star2Prob = 0.08 * starScale;
      } else if (r === 5) {
        tier = (style === 'fast' || style === 'greed') ? 3 : 2;
        count = (style === 'fast' || style === 'greed') ? 4 : 5;
        star2Prob = 0.14 * starScale;
      } else if (r === 6) {
        tier = 3;
        count = style === 'greed' ? 5 : 6;
        star2Prob = 0.20 * starScale;
      } else if (r === 7) {
        tier = (style === 'fast' || style === 'greed') ? 4 : 3;
        count = 6;
        star2Prob = 0.26 * starScale;
      } else {
        tier = Math.min(5, 3 + Math.floor((r - 5) / 2));
        if (style === 'fast') tier = Math.min(5, tier + 1);
        count = r >= 9 ? 7 : 6;
        star2Prob = Math.min(0.48, (0.28 + (r - 8) * 0.04) * starScale);
        star3Prob = r >= 10 ? Math.min(0.28, 0.12 * starScale) : 0;
      }

      p.tavernTier = tier;
      const pool = this._buildCandidatePool(r === 2 && tier === 2 ? 1 : tier);
      const rawUnits = [];
      for (let i = 0; i < count; i++) {
        const heroId = pickRandom(pool);
        const star = (star3Prob > 0 && Math.random() < star3Prob) ? 3 : ((star2Prob > 0 && Math.random() < star2Prob) ? 2 : 1);
        const unit = createTavernUnitInstance(heroId, star, r >= 3 ? {
          bonusHp: Math.round((r - 2) * 4 * statScale),
          bonusAtk: Math.floor((r - 2) * 0.9 * statScale)
        } : {});
        if (r >= 3 && statScale !== 1.0) {
          unit.baseHp = Math.max(40, Math.round(unit.baseHp * statScale));
          unit.baseAtk = Math.max(8, Math.round(unit.baseAtk * statScale));
          recalcUnitStats(unit);
        }
        if (r >= 5 && star >= 2 && Math.random() < 0.35 * starScale) {
          unit.equips.push(pickRandom(TAVERN_EQUIP_IDS));
          recalcUnitStats(unit);
        }
        rawUnits.push(unit);
        // R1 募兵什长有概率带出 1 个 1/1 民兵衍生物（忠实模拟战吼）
        if (r === 1 && heroId === 'troop_shizhang' && rawUnits.length < 2) {
          rawUnits.push(createTavernUnitInstance('troop_minbing', 1));
        }
      }

      // 虎卫嘲讽放最左前排，远程谋士/神射靠右保护
      rawUnits.sort((a, b) => {
        const score = (u) => (u.role === 'huwei' ? 0 : (u.role === 'xiaoqi' ? 1 : 2));
        return score(a) - score(b);
      });

      p.board = rawUnits.slice(0, BOARD_COLS).map((unit, col) => ({ col, row: 0, unit }));

      // 统计主势力标识供左栏战榜侦察
      const campCount = {};
      rawUnits.forEach(u => { campCount[u.camp] = (campCount[u.camp] || 0) + 1; });
      const topCamp = Object.entries(campCount).sort((a, b) => b[1] - a[1])[0];
      p.lastTribe = topCamp ? `${getTavernFactionMeta(topCamp[0]).name}${topCamp[1]}` : '';
    }
  }

  startPrepRound() {
    this.round += 1;
    this.phase = 'prep';
    const baseMax = Math.min(10, 2 + this.round);
    const checkinBonus = (this.round === 1 && this.checkinPerkActive) ? 1 : 0;
    this.maxGold = Math.min(10, baseMax + checkinBonus);
    this.gold = Math.min(12, this.maxGold + this.bonusNextGold);
    this.bonusNextGold = 0;
    this.powerUsed = false;

    if (this.round > 1 && this.tavernTier < 5) {
      this.upgradeCost = Math.max(0, this.upgradeCost - 1);
    }

    if (this.shopFrozen) {
      this.shopFrozen = false;
      // 保留冻结商品，仅补齐已售空位
      if (this.shop.length === 0) this.shop = this._generateShopOffers(this.tavernTier);
    } else {
      this.shop = this._generateShopOffers(this.tavernTier);
    }

    // 触发每回合结束成长词条 (scaling)，在场有「孙权/陆逊」时触发两次
    if (this.round > 1) {
      const hasDoubleScaling = this.board.some(e => e.unit.aura === 'double_scaling');
      const times = hasDoubleScaling ? 2 : 1;
      for (let t = 0; t < times; t++) {
        for (const e of this.board) {
          const u = e.unit;
          if (u.keyword === 'scaling') {
            if (u.heroId === 'troop_daodun') u.bonusHp += 12;
            else if (u.heroId === 'troop_huangjin') { u.bonusAtk += 2; u.bonusHp += 10; }
            else if (u.heroId === 'corps_wudang') u.bonusAtk += 4;
            else if (u.heroId === 'xiahoudun') u.bonusHp += 22;
            else if (u.heroId === 'lvmeng') { u.bonusAtk += 4; u.bonusHp += 18; }
            else if (u.heroId === 'weiyan') u.bonusAtk += 5;
            else if (u.heroId === 'sunjian') {
              this.board.forEach(x => { x.unit.bonusHp += 14; recalcUnitStats(x.unit); });
            } else if (u.heroId === 'sunshangxiang') u.bonusAtk += 7;
            else if (u.heroId === 'jiangwei') { u.bonusHp += 28; u.bonusAtk += 6; }
            else if (u.heroId === 'luxun') u.bonusAtk += 6;
            else if (u.heroId === 'shen_lvbu') { u.bonusAtk += 12; u.bonusHp += 45; }
            else u.bonusHp += 12;
            recalcUnitStats(u);
          }
        }
      }
    }

    this._updateAiBoards();
    this.isGhostMatch = false;
    const aliveAis = this.players.filter(p => !p.isHuman && p.alive);
    const deadAis = this.players.filter(p => !p.isHuman && !p.alive && p.board && p.board.length > 0);
    const human = this.getPlayer();
    const totalAlive = this.players.filter(p => p.alive).length;
    const sortedAlive = [...this.players.filter(p => p.alive)].sort((a, b) => a.hp - b.hp);
    const humanInBottomHalf = human && sortedAlive.indexOf(human) < Math.ceil(totalAlive / 2);

    // 奇数存活时：下游玩家 35% 几率轮空打幽灵（炉石残影机制）
    if (totalAlive % 2 === 1 && deadAis.length > 0 && humanInBottomHalf && Math.random() < 0.35) {
      const ghost = pickRandom(deadAis);
      this.currentOpponentId = ghost.id;
      this.isGhostMatch = true;
      this.lastGhostBoard = ghost.board;
    } else if (aliveAis.length > 0) {
      // 防连撞保护：存活 AI >= 2 时排除上一回合对手
      const candidates = aliveAis.length >= 2
        ? aliveAis.filter(p => p.id !== this.lastOpponentId)
        : aliveAis;
      this.currentOpponentId = pickRandom(candidates.length > 0 ? candidates : aliveAis).id;
    }
    this.syncHumanBoardRef();
  }

  syncHumanBoardRef() {
    const human = this.getPlayer();
    if (human) {
      human.tavernTier = this.tavernTier;
      human.board = this.board;
    }
  }

  _firstEmptyBenchIdx() {
    return this.bench.findIndex(slot => slot === null);
  }

  _allOwnedEntriesByHero(heroId, star) {
    const res = [];
    this.board.forEach((e, idx) => {
      if (e.unit.heroId === heroId && e.unit.star === star) {
        res.push({ loc: 'board', idx, col: e.col, row: e.row, unit: e.unit });
      }
    });
    this.bench.forEach((u, idx) => {
      if (u && u.heroId === heroId && u.star === star) {
        res.push({ loc: 'bench', idx, unit: u });
      }
    });
    return res;
  }

  buyShopCard(shopIdx, selectedTarget = null) {
    if (this.phase !== 'prep') return { ok: false, reason: '非备战阶段' };
    const offer = this.shop[shopIdx];
    if (!offer || offer.sold) return { ok: false, reason: '已售出' };
    if (this.gold < offer.cost) return { ok: false, reason: '金币不足' };

    // 炉石风格「酒馆锦囊」购买逻辑
    if (offer.isSpell) {
      const spell = getTavernSpellMeta(offer.spellId);
      if (!spell) return { ok: false, reason: '无效锦囊' };
      const allUnits = [...this.board.map(e => e.unit), ...this.bench.filter(Boolean)];
      const pickTarget = () => selectedTarget || this.board[0]?.unit || this.bench.find(Boolean) || null;

      if (spell.id === 'spell_kaojun') {
        const t = pickTarget();
        if (!t) return { ok: false, reason: '请先招募友军' };
        t.bonusAtk += 4; t.bonusHp += 25; recalcUnitStats(t);
        this.lastEventText = `${spell.name}：${t.name} +4攻/+25血`;
      } else if (spell.id === 'spell_tuntian') {
        this.bonusNextGold += 1;
        this.lastEventText = `${spell.name}：下回合 +1 金`;
      } else if (spell.id === 'spell_shunshou') {
        this.freeRolls += 1;
        const t = pickRandom(allUnits);
        if (t) { t.bonusHp += 18; recalcUnitStats(t); }
        this.lastEventText = `${spell.name}：+1 免费刷新`;
      } else if (spell.id === 'spell_wuzhong') {
        const emptySlot = this._firstEmptyBenchIdx();
        if (emptySlot === -1) return { ok: false, reason: '备战席已满' };
        const pool = this.poolByTier[this.tavernTier] || this.poolByTier[1];
        const u = createTavernUnitInstance(pickRandom(pool), 1);
        this.bench[emptySlot] = u;
        this.checkAndApplyTriples(u.heroId);
        this.lastEventText = `${spell.name}：获 ${u.name}`;
      } else if (spell.id === 'spell_huxinjing') {
        const t = pickTarget();
        if (!t) return { ok: false, reason: '请先招募友军' };
        t.hasShield = true;
        this.lastEventText = `${spell.name}：${t.name} 获圣盾`;
      } else if (spell.id === 'spell_jiedao') {
        if (this.board.length === 0) return { ok: false, reason: '请先上阵友军' };
        this.board.forEach(e => { e.unit.bonusAtk += 5; e.unit.bonusHp += 25; recalcUnitStats(e.unit); });
        this.lastEventText = `${spell.name}：全队 +5攻/+25血`;
      }

      this.gold -= offer.cost;
      offer.sold = true;
      return { ok: true, isSpell: true, spell };
    }

    // 允许在备战席满但能直接凑成三连时购买
    const sameCopies = this._allOwnedEntriesByHero(offer.heroId, 1);
    const emptyIdx = this._firstEmptyBenchIdx();
    if (emptyIdx === -1 && sameCopies.length < 2) {
      return { ok: false, reason: '备战席已满' };
    }

    this.gold -= offer.cost;
    offer.sold = true;
    const unit = createTavernUnitInstance(offer.heroId, 1, this.nextBuyBuff ? { bonusHp: 30, bonusAtk: 5 } : {});
    this.nextBuyBuff = false;

    if (emptyIdx !== -1) {
      this.bench[emptyIdx] = unit;
    } else {
      // 暂存等待三连立即合走
      this.bench.push(unit);
    }

    const merged = this.checkAndApplyTriples(offer.heroId);
    if (this.bench.length > BENCH_SIZE) {
      this.bench.length = BENCH_SIZE;
    }
    this.lastEventText = merged ? `三连金卡：${unit.name}！` : `招募 ${unit.name}`;
    return { ok: true, unit, merged };
  }

  checkAndApplyTriples(heroId) {
    let anyMerged = false;
    for (const star of [1, 2]) {
      const copies = this._allOwnedEntriesByHero(heroId, star);
      if (copies.length >= 3) {
        const picked = copies.slice(0, 3);
        const anchorBoard = picked.find(p => p.loc === 'board');
        let sumBonusHp = 0;
        let sumBonusAtk = 0;
        let shield = false;
        const equips = [];
        for (const c of picked) {
          sumBonusHp += (c.unit.bonusHp || 0);
          sumBonusAtk += (c.unit.bonusAtk || 0);
          if (c.unit.hasShield) shield = true;
          for (const eq of (c.unit.equips || [])) {
            if (equips.length < 2 && !equips.includes(eq)) equips.push(eq);
          }
        }
        // 移除旧的 3 张（按倒序移除数组索引）
        const boardIdxs = picked.filter(p => p.loc === 'board').map(p => p.idx).sort((a, b) => b - a);
        const benchIdxs = picked.filter(p => p.loc === 'bench').map(p => p.idx).sort((a, b) => b - a);
        for (const bi of boardIdxs) this.board.splice(bi, 1);
        for (const si of benchIdxs) {
          if (si < BENCH_SIZE) this.bench[si] = null;
          else this.bench.splice(si, 1);
        }

        const golden = createTavernUnitInstance(heroId, star + 1, {
          bonusHp: sumBonusHp,
          bonusAtk: sumBonusAtk,
          hasShield: shield,
          battlecryUsed: true,
          equips
        });
        recalcUnitStats(golden);

        if (anchorBoard) {
          this.board.push({ col: anchorBoard.col, row: anchorBoard.row, unit: golden });
        } else {
          const emptySlot = this._firstEmptyBenchIdx();
          if (emptySlot !== -1) this.bench[emptySlot] = golden;
          else this.bench[0] = golden;
        }

        this._pushTripleDiscover(golden.tier);
        anyMerged = true;
        this.syncHumanBoardRef();
      }
    }
    return anyMerged;
  }

  _pushTripleDiscover(mergedTier) {
    const targetTier = Math.min(5, Math.max(this.tavernTier + 1, mergedTier + 1));
    const heroCandidates = shuffle(this.poolByTier[targetTier] || this.poolByTier[Math.min(5, this.tavernTier)] || []);
    const heroA = heroCandidates[0] || 'zhugeliang';
    const heroB = heroCandidates[1] || heroCandidates[0] || 'zhouyu';
    const eqId = pickRandom(TAVERN_EQUIP_IDS);
    const eqInfo = cloneEquipSummary(eqId);

    this.pendingDiscovers.push({
      id: nextUid(),
      choices: [
        { type: 'hero', heroId: heroA, meta: getTavernUnitMeta(heroA) },
        { type: 'hero', heroId: heroB, meta: getTavernUnitMeta(heroB) },
        { type: 'equip', equipId: eqId, equip: eqInfo }
      ]
    });
  }

  pickDiscoverChoice(choiceIdx) {
    const prompt = this.pendingDiscovers[0];
    if (!prompt) return { ok: false, reason: '无待发现奖励' };
    const choice = prompt.choices[choiceIdx];
    if (!choice) return { ok: false, reason: '无效选项' };

    if (choice.type === 'equip') {
      this.itemBag.push(choice.equipId);
      this.pendingDiscovers.shift();
      this.lastEventText = `获得装备 ${choice.equip?.name || ''}`;
      return { ok: true, choice };
    }

    const emptySlot = this._firstEmptyBenchIdx();
    if (emptySlot === -1) {
      return { ok: false, reason: '备战席已满，请先出售或上阵 1 名武将' };
    }
    const unit = createTavernUnitInstance(choice.heroId, 1);
    this.bench[emptySlot] = unit;
    this.pendingDiscovers.shift();
    this.checkAndApplyTriples(choice.heroId);
    this.lastEventText = `发现 ${unit.name}`;
    return { ok: true, choice, unit };
  }

  sellUnit(source, ref) {
    if (this.phase !== 'prep') return { ok: false, reason: '非备战阶段' };
    let unit = null;
    if (source === 'bench') {
      unit = this.bench[ref];
      if (!unit) return { ok: false, reason: '空槽位' };
      this.bench[ref] = null;
    } else if (source === 'board') {
      let idx = this.board.findIndex(e => e.col === ref.col && e.row === ref.row);
      if (idx === -1) idx = this.board.findIndex(e => e.col === ref.col);
      if (idx === -1) return { ok: false, reason: '空棋格' };
      unit = this.board[idx].unit;
      this.board.splice(idx, 1);
    }
    if (!unit) return { ok: false, reason: '无效单位' };
    // 卸下装备退回行囊
    for (const eq of (unit.equips || [])) this.itemBag.push(eq);
    const refund = Math.max(1, unit.star) + (Number(unit.sellBonus) || 0);
    if (unit.heroId === 'corps_qingzhou') {
      this.board.forEach(e => { e.unit.bonusHp += 15; recalcUnitStats(e.unit); });
    }
    this.gold += refund;
    this.syncHumanBoardRef();
    this.lastEventText = `遣散 ${unit.name} +${refund}金`;
    return { ok: true, refund, unit };
  }

  rollShop() {
    if (this.phase !== 'prep') return { ok: false, reason: '非备战阶段' };
    if (this.freeRolls > 0) {
      this.freeRolls -= 1;
    } else {
      if (this.gold < 1) return { ok: false, reason: '金币不足' };
      this.gold -= 1;
    }
    this.shopFrozen = false;
    this.shop = this._generateShopOffers(this.tavernTier);
    return { ok: true };
  }

  toggleFreeze() {
    this.shopFrozen = !this.shopFrozen;
    return this.shopFrozen;
  }

  upgradeTier() {
    if (this.phase !== 'prep') return { ok: false, reason: '非备战阶段' };
    if (this.tavernTier >= 5) return { ok: false, reason: '已满阶' };
    if (this.gold < this.upgradeCost) return { ok: false, reason: '金币不足' };
    this.gold -= this.upgradeCost;
    this.tavernTier += 1;
    this.upgradeCost = TIER_UPGRADE_BASE_COST[this.tavernTier] || 0;
    this.syncHumanBoardRef();
    this.lastEventText = `酒馆升至 ★${this.tavernTier}`;
    return { ok: true, tier: this.tavernTier };
  }

  useHeroPower() {
    if (this.phase !== 'prep') return { ok: false, reason: '非备战阶段' };
    const human = this.getPlayer();
    if (!human || this.powerUsed) return { ok: false, reason: '本回合已用' };
    if (this.gold < human.powerCost) return { ok: false, reason: '金币不足' };

    const allUnits = [...this.board.map(e => e.unit), ...this.bench.filter(Boolean)];
    if (human.id === 'liubei') {
      if (allUnits.length === 0) return { ok: false, reason: '暂无武将' };
      const u = pickRandom(allUnits);
      u.bonusHp += 20; u.bonusAtk += 4; recalcUnitStats(u);
      this.lastEventText = `仁德：${u.name} +20血/+4攻`;
    } else if (human.id === 'caocao') {
      const slot = this._firstEmptyBenchIdx();
      if (slot === -1) return { ok: false, reason: '备战席已满' };
      const pool = this._buildCandidatePool(this.tavernTier);
      const u = createTavernUnitInstance(pickRandom(pool), 1);
      this.bench[slot] = u;
      this.checkAndApplyTriples(u.heroId);
      this.lastEventText = `奸雄：获 ${u.name}`;
    } else if (human.id === 'sunquan') {
      this.shopFrozen = false;
      this.shop = this._generateShopOffers(this.tavernTier);
      this.lastEventText = `制衡：刷新酒馆`;
    } else if (human.id === 'yuanshao') {
      this.nextCombatVolley += 35;
      this.lastEventText = `乱击：开战齐射 35 伤`;
    } else if (human.id === 'zhugeliang') {
      this.shopFrozen = false;
      this.shop = this._generateShopOffers(Math.min(5, this.tavernTier + 1));
      this.bonusNextGold += 1;
      this.lastEventText = `观星：高阶刷新，下回合+1金`;
    } else if (human.id === 'lvbu') {
      if (allUnits.length === 0) return { ok: false, reason: '暂无武将' };
      allUnits.sort((a, b) => b.atk - a.atk);
      allUnits[0].bonusAtk += 6;
      allUnits[0].hasShield = true;
      recalcUnitStats(allUnits[0]);
      this.lastEventText = `无双：${allUnits[0].name} +6攻圣盾`;
    } else if (human.id === 'sunce') {
      this.nextBuyBuff = true;
      this.lastEventText = `激昂：下次招募 +30血/+5攻`;
    } else if (human.id === 'huatuo') {
      human.hp = Math.min(human.maxHp, human.hp + 2);
      if (this.board.length > 0) {
        this.board[0].unit.bonusHp += 30;
        recalcUnitStats(this.board[0].unit);
      }
      this.lastEventText = `青囊：主公回 2 血`;
    }

    this.gold -= human.powerCost;
    this.powerUsed = true;
    return { ok: true, text: this.lastEventText };
  }

  _triggerBattlecryIfNeeded(unit) {
    if (!unit || unit.battlecryUsed || unit.keyword !== 'battlecry') return;
    unit.battlecryUsed = true;
    const allies = this.board.map(e => e.unit);
    // 诸葛亮「观星·双吼」：在场时我方战吼触发两次
    const hasDoubleBc = this.board.some(e => e.unit.aura === 'double_battlecry');
    const times = hasDoubleBc ? 2 : 1;

    for (let t = 0; t < times; t++) {
      if (unit.heroId === 'troop_shizhang') {
        const emptySlot = this._firstEmptyBenchIdx();
        if (emptySlot !== -1) {
          this.bench[emptySlot] = createTavernUnitInstance('troop_minbing', 1);
          this.lastEventText = `募兵：添 1 义勇民兵`;
        }
      } else if (unit.heroId === 'troop_gongshou') {
        unit.bonusAtk += 3; recalcUnitStats(unit);
        this.lastEventText = `齐射：+3 攻`;
      } else if (unit.heroId === 'troop_qingqi') {
        const target = pickRandom(allies.filter(a => a.uid !== unit.uid)) || unit;
        target.bonusAtk += 3; recalcUnitStats(target);
        this.lastEventText = `疾袭：${target.name} +3攻`;
      } else if (unit.heroId === 'troop_yiguan') {
        const target = pickRandom(allies.filter(a => a.uid !== unit.uid)) || unit;
        target.bonusHp += 20; target.bonusAtk += 2; recalcUnitStats(target);
        this.lastEventText = `敷药：${target.name} +20血`;
      } else if (unit.heroId === 'corps_hubao') {
        allies.filter(a => a.role === 'xiaoqi').forEach(a => { a.bonusAtk += 4; recalcUnitStats(a); });
        this.lastEventText = `铁骑：骁骑 +4攻`;
      } else if (unit.heroId === 'corps_baima') {
        allies.filter(a => a.role === 'shenshe').forEach(a => { a.bonusAtk += 4; recalcUnitStats(a); });
        this.lastEventText = `飞矢：神射 +4攻`;
      } else if (unit.heroId === 'corps_muliao') {
        this.freeRolls += 1;
        this.lastEventText = `献策：+1 免费刷新`;
      } else if (unit.heroId === 'huangyueying') {
        this.gold += 1;
        this.lastEventText = `集智：+1 金币`;
      } else if (unit.heroId === 'sunquan') {
        this.freeRolls += 1;
        this.lastEventText = `制衡：+1 免费刷新`;
      } else if (unit.heroId === 'caocao') {
        allies.filter(a => a.camp === 'wei').forEach(a => { a.bonusHp += 35; a.bonusAtk += 5; recalcUnitStats(a); });
        this.lastEventText = `奸雄：魏将强化`;
      } else if (unit.heroId === 'zhurong') {
        allies.filter(a => a.camp === 'shu').forEach(a => { a.bonusAtk += 7; recalcUnitStats(a); });
        this.lastEventText = `烈刃：蜀将 +7攻`;
      } else if (unit.heroId === 'zhouyu') {
        allies.filter(a => a.camp === 'wu').forEach(a => { a.bonusAtk += 7; recalcUnitStats(a); });
        this.lastEventText = `英姿：吴将 +7攻`;
      } else if (unit.heroId === 'huatuo' || unit.heroId === 'xunyu' || unit.heroId === 'yuanshao' || unit.heroId === 'shen_guanyu' || unit.heroId === 'shen_zhugeliang') {
        const hpAdd = unit.heroId === 'shen_guanyu' ? 45 : (unit.heroId === 'shen_zhugeliang' ? 35 : (unit.heroId === 'xunyu' ? 30 : (unit.heroId === 'huatuo' ? 24 : 0)));
        const atkAdd = unit.heroId === 'shen_guanyu' ? 10 : (unit.heroId === 'yuanshao' ? 6 : 0);
        allies.forEach(a => {
          a.bonusHp += hpAdd;
          a.bonusAtk += atkAdd;
          if (unit.heroId === 'shen_zhugeliang' || unit.heroId === 'zhugeliang') a.hasShield = true;
          recalcUnitStats(a);
        });
        this.lastEventText = `${unit.kwLabel}：全队增益`;
      } else {
        unit.bonusAtk += 6;
        unit.bonusHp += 20;
        recalcUnitStats(unit);
        this.lastEventText = `${unit.kwLabel}：战吼触发${times > 1 ? '×2' : ''}`;
      }
    }
  }

  deployFromBench(benchIdx, col, row = 0) {
    if (this.phase !== 'prep') return { ok: false };
    const unit = this.bench[benchIdx];
    if (!unit) return { ok: false };
    const targetCol = Math.max(0, Math.min(BOARD_COLS - 1, col));
    const targetRow = 0;
    const occIdx = this.board.findIndex(e => e.col === targetCol);
    if (occIdx !== -1) {
      const old = this.board[occIdx].unit;
      this.board[occIdx].unit = unit;
      this.board[occIdx].row = targetRow;
      this.bench[benchIdx] = old;
      this._triggerBattlecryIfNeeded(unit);
      this.deployedHeroHistory.add(unit.heroId);
      this.syncHumanBoardRef();
      return { ok: true, swapped: true };
    }
    if (this.board.length >= this.getMaxBoardSize()) {
      return { ok: false, reason: `上阵上限 ${this.getMaxBoardSize()} 人` };
    }
    this.bench[benchIdx] = null;
    this.board.push({ col: targetCol, row: targetRow, unit });
    this._triggerBattlecryIfNeeded(unit);
    this.deployedHeroHistory.add(unit.heroId);
    this.syncHumanBoardRef();
    return { ok: true };
  }

  moveBoardUnit(fromCol, fromRow, toCol, toRow = 0) {
    const srcCol = Math.max(0, Math.min(BOARD_COLS - 1, fromCol));
    const dstCol = Math.max(0, Math.min(BOARD_COLS - 1, toCol));
    if (srcCol === dstCol) return { ok: true };
    const aIdx = this.board.findIndex(e => e.col === srcCol);
    if (aIdx === -1) return { ok: false };
    const bIdx = this.board.findIndex(e => e.col === dstCol);
    if (bIdx !== -1) {
      const tmp = this.board[aIdx].unit;
      this.board[aIdx].unit = this.board[bIdx].unit;
      this.board[bIdx].unit = tmp;
    } else {
      this.board[aIdx].col = dstCol;
      this.board[aIdx].row = 0;
    }
    this.syncHumanBoardRef();
    return { ok: true };
  }

  returnToBench(col, row = 0, targetBenchIdx = -1) {
    let bIdx = this.board.findIndex(e => e.col === col && e.row === row);
    if (bIdx === -1) bIdx = this.board.findIndex(e => e.col === col);
    if (bIdx === -1) return { ok: false };
    const dest = targetBenchIdx >= 0 ? targetBenchIdx : this._firstEmptyBenchIdx();
    if (dest < 0 || dest >= BENCH_SIZE) return { ok: false, reason: '备战席已满' };
    const moving = this.board[bIdx].unit;
    if (this.bench[dest]) {
      this.board[bIdx].unit = this.bench[dest];
      this.bench[dest] = moving;
      this._triggerBattlecryIfNeeded(this.board[bIdx].unit);
    } else {
      this.bench[dest] = moving;
      this.board.splice(bIdx, 1);
    }
    this.syncHumanBoardRef();
    return { ok: true };
  }

  equipItemFromBag(bagIdx, targetType, ref) {
    const equipId = this.itemBag[bagIdx];
    if (!equipId) return { ok: false, reason: '无装备' };
    let unit = null;
    if (targetType === 'board') {
      unit = this.board.find(e => e.col === ref.col && e.row === ref.row)?.unit
        || this.board.find(e => e.col === ref.col)?.unit;
    } else {
      unit = this.bench[ref];
    }
    if (!unit) return { ok: false, reason: '请选择武将' };
    if (unit.equips.length >= 2) return { ok: false, reason: '每人最多 2 件' };
    unit.equips.push(equipId);
    recalcUnitStats(unit);
    this.itemBag.splice(bagIdx, 1);
    const eq = getEquipmentData(equipId, 2);
    this.lastEventText = `${unit.name} 佩 ${eq?.name || equipId}`;
    return { ok: true, unit, equip: eq };
  }

  autoFillBoard() {
    while (this.board.length < this.getMaxBoardSize()) {
      const nextBench = this.bench.findIndex(Boolean);
      if (nextBench === -1) break;
      const unit = this.bench[nextBench];
      const isRanged = (unit.range || 1.2) > 2;
      const cols = isRanged ? [6, 5, 4, 3, 2, 1, 0] : [0, 1, 2, 3, 4, 5, 6];
      const freeCol = cols.find(c => !this.board.some(e => e.col === c));
      if (freeCol === undefined) break;
      this.deployFromBench(nextBench, freeCol, 0);
    }
  }

  beginCombat() {
    this.autoFillBoard();
    this.syncHumanBoardRef();
    const human = this.getPlayer();
    const opp = this.getOpponent();
    if (!opp) return null;
    this.phase = 'combat';
    const sim = new TavernCombatSim({
      blueBoard: this.board,
      redBoard: opp.board,
      blueSynergy: computeActiveSynergies(this.board.map(e => e.unit)),
      redSynergy: computeActiveSynergies(opp.board.map(e => e.unit)),
      openingVolley: this.nextCombatVolley
    });
    this.nextCombatVolley = 0;
    return sim;
  }

  resolveCombatOutcome({ winner, survivingStars }) {
    const human = this.getPlayer();
    const opp = this.getOpponent();
    const aliveBefore = this.players.filter(p => p.alive).length;
    const dmgCap = this.getDamageCap();
    let dmg = 0;
    let armorLost = 0;

    if (winner === 'blue' && opp) {
      if (!this.isGhostMatch) {
        const raw = this.tavernTier + Math.max(1, survivingStars);
        dmg = Math.min(raw, dmgCap);
        const res = applyLordDamage(opp, dmg);
        armorLost = res.armorLost;
      }
      human.wins += 1;
      human.streak = human.streak >= 0 ? human.streak + 1 : 1;
    } else if (winner === 'red' && opp) {
      const raw = opp.tavernTier + Math.max(1, survivingStars);
      dmg = Math.min(raw, dmgCap);
      const res = applyLordDamage(human, dmg);
      armorLost = res.armorLost;
      opp.wins += 1;
      human.streak = human.streak <= 0 ? human.streak - 1 : -1;
    } else {
      human.streak = 0;
    }
    this.lastOpponentId = opp?.id || this.lastOpponentId;

    // 同时结算其他 AI 诸侯互打，均遵守阶段伤限与护甲吸收
    const otherAis = shuffle(this.players.filter(p => !p.isHuman && p.alive && p.id !== opp?.id));
    for (let i = 0; i + 1 < otherAis.length; i += 2) {
      const a = otherAis[i];
      const b = otherAis[i + 1];
      const aPow = a.board.reduce((s, e) => s + e.unit.atk * 2 + e.unit.maxHp * 0.25, 0) * (0.85 + Math.random() * 0.3);
      const bPow = b.board.reduce((s, e) => s + e.unit.atk * 2 + e.unit.maxHp * 0.25, 0) * (0.85 + Math.random() * 0.3);
      const loser = aPow >= bPow ? b : a;
      const winLord = aPow >= bPow ? a : b;
      const rawAi = winLord.tavernTier + Math.max(1, Math.min(5, Math.round(this.round * 0.55)));
      applyLordDamage(loser, Math.min(rawAi, dmgCap));
      winLord.wins += 1;
    }

    // 登记本回合淘汰名次
    const newlyDead = this.players.filter(p => p.alive && p.hp <= 0);
    if (newlyDead.length > 0) {
      let nextRank = aliveBefore;
      for (const deadP of newlyDead) {
        deadP.alive = false;
        deadP.rank = nextRank;
        this.elimOrder.push(deadP.id);
        nextRank -= 1;
      }
    }

    this.lastCombatSummary = {
      winner,
      dmg,
      armorLost,
      dmgCap,
      isGhost: Boolean(this.isGhostMatch),
      oppName: opp?.name || '诸侯',
      round: this.round
    };

    const aliveNow = this.players.filter(p => p.alive);
    if (!human.alive || aliveNow.length <= 1) {
      this.phase = 'ended';
      this.finalRank = human.alive ? 1 : (human.rank || aliveNow.length + 1);
      human.rank = this.finalRank;
      const copper = 120 + this.round * 30 + (this.finalRank <= 4 ? 150 : 0) + (this.finalRank === 1 ? 300 : 0);
      const silver = this.finalRank <= 4 ? (5 - this.finalRank) * 30 : 15;
      this.rewards = {
        copper,
        silver,
        heroExp: 40 + (this.finalRank === 1 ? 40 : 0),
        heroes: [...this.deployedHeroHistory]
      };
      return { ended: true, rank: this.finalRank, rewards: this.rewards, summary: this.lastCombatSummary };
    }

    return { ended: false, summary: this.lastCombatSummary };
  }
}

// ================= 8×3 全自动实时战斗模拟器 =================
export class TavernCombatSim {
  constructor({ blueBoard = [], redBoard = [], blueSynergy = null, redSynergy = null, openingVolley = 0 }) {
    this.time = 0;
    this.finished = false;
    this.winner = null;
    this.survivingStars = 0;
    this.projectiles = [];
    this.floatingTexts = [];
    this.fxBurst = [];
    this.units = [];

    // 随机发放 2 张可选三国杀锦囊（不点也可 100% 自动打完）
    this.handCards = shuffle(TAVERN_HAND_CARDS).slice(0, 2).map(c => ({ ...c, used: false }));

    const bBuff = blueSynergy?.buffs || {};
    const rBuff = redSynergy?.buffs || {};
    this.blueRegenPct = bBuff.fuzuoRegenPct || 0;
    this.redRegenPct = rBuff.fuzuoRegenPct || 0;

    const spawn = (entry, team, synBuff, slotIdx = 0) => {
      const src = entry.unit;
      // 炉石 1×7 上下对峙：拉开初始纵深（红方 y=0.58 在上，蓝方 y=3.42 在下），左→右排位 (x ∈ 0.5..6.5)
      const colSlot = Math.max(0, Math.min(6, Number.isFinite(entry.col) ? entry.col : slotIdx));
      const x = colSlot + 0.5;
      const y = team === 'blue' ? 3.42 : 0.58;
      const godMult = src.camp === 'god' ? (1 + (synBuff.godAllPct || 0)) : 1;
      const maxHp = Math.round(src.maxHp * godMult);
      let atk = Math.round(src.atk * godMult * (src.camp === 'shu' ? (1 + (synBuff.shuAtkPct || 0)) : 1));
      let atkSpeed = src.atkSpeed * (src.camp === 'wu' ? (1 + (synBuff.wuSpeedPct || 0)) : 1) * (src.role === 'shenshe' ? (1 + (synBuff.shensheSpeedPct || 0)) : 1);
      let range = src.range + (src.role === 'shenshe' ? (synBuff.shensheRange || 0) : 0);
      let crit = src.role === 'xiaoqi' ? (synBuff.xiaoqiCrit || 0) : 0.06;
      let critDmg = 1.65 + (src.camp === 'qun' ? (synBuff.qunCritDmg || 0) : 0);
      let dr = src.camp === 'wei' ? (synBuff.weiDR || 0) : 0;
      let dodge = 0;
      let pierce = 0;
      let burnDmg = src.camp === 'wu' ? (synBuff.wuFireDmg || 0) : 0;
      let maxHitCap = 0;
      let executeBonus = 0;
      let cleave = false;
      let chill = false;

      for (const eqId of (src.equips || [])) {
        if (eqId === 'zhuge_liannu') atkSpeed *= 1.35;
        if (eqId === 'bagua_zhen') dodge += 0.22;
        if (eqId === 'dilu_ma') dodge += 0.16;
        if (eqId === 'tengjia') dr = Math.min(0.65, dr + 0.25);
        if (eqId === 'baiyin_shizi') maxHitCap = 0.28;
        if (eqId === 'qinggang_jian') pierce = 0.55;
        if (eqId === 'guding_dao') executeBonus = 0.35;
        if (eqId === 'zhuque_yushan') burnDmg += 18;
        if (eqId === 'chitu_ma') { crit += 0.20; atkSpeed *= 1.15; }
        if (eqId === 'dawan') range += 1.0;
        if (eqId === 'hanbing_jian') chill = true;
        if (eqId === 'fangtian_huaji' || eqId === 'guanshi_fu') cleave = true;
      }

      const shieldHp = src.role === 'huwei' ? Math.round(maxHp * (synBuff.huweiShieldPct || 0)) : 0;
      return {
        uid: `${team}_${src.uid}`,
        team,
        heroId: src.heroId,
        name: src.name,
        camp: src.camp,
        role: src.role,
        avatar: src.avatar,
        star: src.star,
        x, y,
        hp: maxHp,
        maxHp,
        shieldHp,
        hasDivineShield: Boolean(src.hasShield),
        atk,
        atkSpeed,
        range,
        crit: Math.min(0.85, crit),
        critDmg,
        dr,
        dodge: Math.min(0.5, dodge),
        pierce,
        burnDmg,
        maxHitCap,
        executeBonus,
        cleave,
        chill,
        killHealPct: src.camp === 'qun' ? (synBuff.qunKillHeal || 0) : 0,
        ultPct: src.role === 'moushi' ? (synBuff.moushiUltPct || 0) : 0,
        rage: src.role === 'moushi' ? (synBuff.moushiRage || 0) : 0,
        atkCd: 0.14 + colSlot * 0.08,
        slowTimer: 0,
        stunTimer: 0,
        recoil: 0,
        keyword: src.keyword,
        aura: src.aura || null,
        ultName: src.ultName,
        equips: src.equips || [],
        alive: true
      };
    };

    blueBoard.forEach((e, idx) => this.units.push(spawn(e, 'blue', bBuff, idx)));
    redBoard.forEach((e, idx) => this.units.push(spawn(e, 'red', rBuff, idx)));

    // 袁绍·乱击开场箭雨
    if (openingVolley > 0) {
      this.units.filter(u => u.team === 'red').forEach(u => {
        this._dealDamage(null, u, openingVolley, { isSkill: true, label: '乱击' });
      });
    }
  }

  _addFloat(x, y, text, color = '#1c1917', size = 14) {
    this.floatingTexts.push({ x, y, text, color, size, life: 0.85, maxLife: 0.85 });
  }

  castHandCard(slotIdx) {
    if (this.finished) return { ok: false };
    const card = this.handCards[slotIdx];
    if (!card || card.used) return { ok: false };
    card.used = true;

    const allies = this.units.filter(u => u.team === 'blue' && u.alive);
    const enemies = this.units.filter(u => u.team === 'red' && u.alive);

    if (card.id === 'tao') {
      allies.forEach(u => {
        const heal = Math.round(u.maxHp * 0.28);
        u.hp = Math.min(u.maxHp, u.hp + heal);
        this._addFloat(u.x, u.y - 0.3, `+${heal}`, '#15803d', 15);
      });
    } else if (card.id === 'wuxie') {
      allies.forEach(u => {
        u.hasDivineShield = true;
        u.shieldHp += Math.round(u.maxHp * 0.12);
        this._addFloat(u.x, u.y - 0.3, '无懈盾', '#1d4ed8', 14);
      });
    } else if (card.id === 'tiesuo') {
      enemies.forEach(u => {
        u.slowTimer = Math.max(u.slowTimer, 4.0);
        this._dealDamage(null, u, 28, { isSkill: true, label: '铁索' });
      });
    } else if (card.id === 'huogong') {
      enemies.forEach(u => {
        this._dealDamage(null, u, 52, { isSkill: true, label: '火攻' });
      });
    } else if (card.id === 'shandian' && enemies.length > 0) {
      enemies.sort((a, b) => b.hp - a.hp);
      this._dealDamage(null, enemies[0], 115, { isSkill: true, label: '⚡天雷' });
      enemies[0].stunTimer = Math.max(enemies[0].stunTimer, 1.0);
    }

    this.fxBurst.push({ x: 4, y: 1.5, life: 0.45, maxLife: 0.45, color: card.id === 'tao' ? '#15803d' : '#d97706' });
    this._checkFinish();
    return { ok: true, card };
  }

  _dealDamage(attacker, target, rawAmount, opts = {}) {
    if (!target || !target.alive) return 0;
    if (!opts.isFatigue && !opts.isSkill && Math.random() < target.dodge) {
      this._addFloat(target.x, target.y - 0.25, '闪', '#0284c7', 14);
      return 0;
    }
    if (!opts.isFatigue && target.hasDivineShield) {
      target.hasDivineShield = false;
      this._addFloat(target.x, target.y - 0.25, '破盾', '#d97706', 14);
      return 0;
    }

    let dmg = Math.max(1, rawAmount);
    if (!opts.isFatigue) {
      const effDR = target.dr * (1 - (attacker?.pierce || 0));
      dmg *= (1 - Math.max(0, effDR));
      if (attacker?.executeBonus && target.hp < target.maxHp * 0.5) {
        dmg *= (1 + attacker.executeBonus);
      }
      if (target.maxHitCap > 0) {
        dmg = Math.min(dmg, Math.max(12, Math.round(target.maxHp * target.maxHitCap)));
      }
    }
    dmg = Math.max(1, Math.round(dmg));

    if (target.shieldHp > 0 && !opts.isFatigue) {
      const absorb = Math.min(target.shieldHp, dmg);
      target.shieldHp -= absorb;
      dmg -= absorb;
    }
    if (dmg > 0) {
      target.hp -= dmg;
      target.rage = Math.min(100, target.rage + 10);
      const col = opts.isCrit ? '#b91c1c' : (opts.isSkill ? '#b45309' : '#1c1917');
      this._addFloat(target.x + (Math.random() - 0.5) * 0.15, target.y - 0.28, opts.label ? `${opts.label}-${dmg}` : (opts.isCrit ? `暴${dmg}` : `-${dmg}`), col, opts.isCrit ? 16 : 13);
    }

    if (target.hp <= 0 && target.alive) {
      target.alive = false;
      target.hp = 0;
      if (attacker && attacker.killHealPct > 0 && attacker.alive) {
        const heal = Math.round(attacker.maxHp * attacker.killHealPct);
        attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
        this._addFloat(attacker.x, attacker.y - 0.35, `+${heal}`, '#15803d', 13);
      }
      if (target.keyword === 'deathrattle') {
        const oppTeam = target.team === 'blue' ? 'red' : 'blue';
        const foes = this.units.filter(u => u.team === oppTeam && u.alive);
        const allies = this.units.filter(u => u.team === target.team && u.alive);
        // 司马懿/庞统「双亡」光环：在场时我方亡语效果翻倍
        const hasDoubleDr = allies.some(a => a.aura === 'double_deathrattle');
        const mult = hasDoubleDr ? 2 : 1;
        if (target.heroId === 'zhoutai' || target.heroId === 'menghuo' || target.heroId === 'corps_tengjia') {
          const heal = (target.heroId === 'corps_tengjia' ? 45 : 35) * mult;
          allies.forEach(a => { a.hp = Math.min(a.maxHp, a.hp + heal); this._addFloat(a.x, a.y - 0.2, `+${heal}`, '#15803d', 13); });
        } else if (target.heroId === 'guojia') {
          allies.forEach(a => { a.rage = Math.min(100, a.rage + 40 * mult); });
        } else if (foes.length > 0) {
          const base = target.heroId === 'troop_huoyou' ? 32 : 48;
          foes.slice(0, 2).forEach(f => this._dealDamage(null, f, base * target.star * mult, { isSkill: true, label: mult > 1 ? '双亡' : '亡语' }));
        }
      }
    }
    return dmg;
  }

  _castUltimate(u, target) {
    u.rage = 0;
    const mult = 1 + (u.ultPct || 0);
    const foes = this.units.filter(e => e.team !== u.team && e.alive);
    const allies = this.units.filter(a => a.team === u.team && a.alive);
    this._addFloat(u.x, u.y - 0.45, u.ultName, '#92400e', 14);
    if (u.role === 'fuzuo') {
      allies.forEach(a => {
        const h = Math.round(u.atk * 1.6 * mult);
        a.hp = Math.min(a.maxHp, a.hp + h);
        this._addFloat(a.x, a.y - 0.2, `+${h}`, '#15803d', 13);
      });
    } else if (u.role === 'moushi') {
      foes.slice(0, 3).forEach(f => this._dealDamage(u, f, u.atk * 1.55 * mult, { isSkill: true }));
    } else if (u.heroId === 'caoren') {
      u.hasDivineShield = true;
      u.shieldHp += Math.round(u.maxHp * 0.2);
    } else {
      this._dealDamage(u, target, u.atk * 2.1 * mult, { isSkill: true, isCrit: true });
      if (foes.length > 1) {
        foes.filter(f => f.uid !== target.uid).slice(0, 1).forEach(f => this._dealDamage(u, f, u.atk * 1.1 * mult, { isSkill: true }));
      }
    }
  }

  _checkFinish() {
    const blues = this.units.filter(u => u.team === 'blue' && u.alive);
    const reds = this.units.filter(u => u.team === 'red' && u.alive);
    if (blues.length === 0 || reds.length === 0) {
      this.finished = true;
      if (blues.length > 0 && reds.length === 0) {
        this.winner = 'blue';
        this.survivingStars = blues.reduce((s, u) => s + u.star, 0);
      } else if (reds.length > 0 && blues.length === 0) {
        this.winner = 'red';
        this.survivingStars = reds.reduce((s, u) => s + u.star, 0);
      } else {
        this.winner = 'draw';
        this.survivingStars = 0;
      }
    }
  }

  update(dt) {
    if (this.finished) return;
    const step = Math.min(0.05, Math.max(0.001, dt));
    this.time += step;

    // 辅佐每秒回血
    if (this.blueRegenPct > 0) {
      this.units.filter(u => u.team === 'blue' && u.alive).forEach(u => {
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * this.blueRegenPct * step);
      });
    }
    if (this.redRegenPct > 0) {
      this.units.filter(u => u.team === 'red' && u.alive).forEach(u => {
        u.hp = Math.min(u.maxHp, u.hp + u.maxHp * this.redRegenPct * step);
      });
    }

    // 26 秒后加速结算防止僵局
    if (this.time > 26) {
      const tickDmg = Math.round(18 + (this.time - 26) * 14) * step * 2.5;
      this.units.filter(u => u.alive).forEach(u => {
        u.hp -= tickDmg;
        if (u.hp <= 0) { u.alive = false; u.hp = 0; }
      });
    }

    // 开战 0.45s 对峙亮相：两军先隔楚河列阵，再冲锋交战（空阵则直接判负不拖延）
    if (this.time < 0.45) {
      this._checkFinish();
      return;
    }

    for (const u of this.units) {
      if (!u.alive) continue;
      if (u.recoil > 0) u.recoil = Math.max(0, u.recoil - step * 4);
      if (u.slowTimer > 0) u.slowTimer = Math.max(0, u.slowTimer - step);
      if (u.stunTimer > 0) { u.stunTimer = Math.max(0, u.stunTimer - step); continue; }

      const foes = this.units.filter(e => e.team !== u.team && e.alive);
      if (foes.length === 0) continue;

      // 虎卫嘲讽优先：敌方存在存活虎卫时，优先攻击虎卫
      const tauntFoes = foes.filter(f => f.role === 'huwei');
      const poolFoes = tauntFoes.length > 0 ? tauntFoes : foes;

      let target = poolFoes[0];
      let bestDist = Infinity;
      for (const f of poolFoes) {
        const d = Math.hypot(f.x - u.x, f.y - u.y);
        if (d < bestDist) { bestDist = d; target = f; }
      }

      const spdMult = u.slowTimer > 0 ? 0.55 : 1;
      if (bestDist > u.range) {
        const moveSpd = (u.role === 'xiaoqi' ? 1.55 : 1.15) * spdMult;
        const dx = (target.x - u.x) / Math.max(0.01, bestDist);
        const dy = (target.y - u.y) / Math.max(0.01, bestDist);
        u.x = Math.max(0.4, Math.min(6.6, u.x + dx * moveSpd * step));
        u.y = Math.max(0.42, Math.min(3.58, u.y + dy * moveSpd * step));
      } else {
        u.atkCd -= step * spdMult;
        if (u.atkCd <= 0) {
          u.atkCd = 1 / Math.max(0.4, u.atkSpeed);
          u.recoil = 1;
          if (u.rage >= 100) {
            this._castUltimate(u, target);
          } else {
            u.rage = Math.min(100, u.rage + 22);
            const isCrit = Math.random() < u.crit;
            const dmg = u.atk * (isCrit ? u.critDmg : 1) + (u.burnDmg || 0);
            if (u.range > 1.8) {
              this.projectiles.push({
                x: u.x, y: u.y, tx: target.x, ty: target.y,
                target, attacker: u, dmg, isCrit,
                color: u.team === 'blue' ? '#1d4ed8' : '#b91c1c',
                life: 0.16, maxLife: 0.16
              });
            } else {
              this._dealDamage(u, target, dmg, { isCrit });
              if (u.chill) target.slowTimer = Math.max(target.slowTimer, 1.5);
              if (u.cleave) {
                foes.filter(f => f.uid !== target.uid && Math.hypot(f.x - target.x, f.y - target.y) < 1.3)
                  .slice(0, 2)
                  .forEach(f => this._dealDamage(u, f, dmg * 0.45, {}));
              }
            }
          }
        }
      }
    }

    // 弹道更新
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= step;
      if (p.life <= 0) {
        if (p.target?.alive) {
          this._dealDamage(p.attacker, p.target, p.dmg, { isCrit: p.isCrit });
          if (p.attacker?.chill) p.target.slowTimer = Math.max(p.target.slowTimer, 1.5);
        }
        this.projectiles.splice(i, 1);
      }
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.life -= step;
      ft.y -= step * 0.45;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }

    for (let i = this.fxBurst.length - 1; i >= 0; i--) {
      this.fxBurst[i].life -= step;
      if (this.fxBurst[i].life <= 0) this.fxBurst.splice(i, 1);
    }

    this._checkFinish();
  }

  render(ctx, width, height, imgCache = {}, arenaBgImg = null) {
    if (!ctx || width <= 0 || height <= 0) return;
    ctx.clearRect(0, 0, width, height);

    // 暗黑石台战台底图（DOTA 自走棋质感）
    if (arenaBgImg && arenaBgImg.complete && arenaBgImg.naturalWidth > 0) {
      const iw = arenaBgImg.naturalWidth;
      const ih = arenaBgImg.naturalHeight;
      const scale = Math.max(width / iw, height / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(arenaBgImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
      ctx.fillStyle = 'rgba(8, 11, 18, 0.42)';
      ctx.fillRect(0, 0, width, height);
    } else {
      const grad = ctx.createRadialGradient(width / 2, height * 0.45, 40, width / 2, height / 2, width * 0.65);
      grad.addColorStop(0, '#1b2434');
      grad.addColorStop(1, '#090d14');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    const padX = Math.round(width * 0.045);
    const padY = Math.round(height * 0.09);
    const boardW = width - padX * 2;
    const boardH = height - padY * 2;
    const cellW = boardW / 7;
    const cellH = boardH / 2;

    // 棋盘石框外投影与铜边
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 22;
    ctx.fillStyle = 'rgba(10, 14, 22, 0.72)';
    ctx.fillRect(padX - 6, padY - 6, boardW + 12, boardH + 12);
    ctx.restore();
    ctx.strokeStyle = 'rgba(212, 168, 83, 0.58)';
    ctx.lineWidth = 2;
    ctx.strokeRect(padX - 4, padY - 4, boardW + 8, boardH + 8);

    // 7×2 炉石上下对峙战格（上红下蓝）
    for (let r = 0; r < 2; r++) {
      const isBlue = r === 1;
      for (let c = 0; c < 7; c++) {
        const alt = (c + r) % 2 === 0;
        const tx = padX + c * cellW;
        const ty = padY + r * cellH;
        ctx.fillStyle = isBlue
          ? (alt ? 'rgba(26, 48, 82, 0.44)' : 'rgba(18, 34, 60, 0.46)')
          : (alt ? 'rgba(78, 24, 30, 0.42)' : 'rgba(54, 17, 22, 0.44)');
        ctx.fillRect(tx + 2, ty + 2, cellW - 4, cellH - 4);
        ctx.strokeStyle = isBlue ? 'rgba(125, 180, 255, 0.24)' : 'rgba(248, 130, 130, 0.24)';
        ctx.lineWidth = 1;
        ctx.strokeRect(tx + 2, ty + 2, cellW - 4, cellH - 4);
      }
    }

    // 中央水平熔金分界线
    ctx.save();
    ctx.strokeStyle = '#d4a853';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = 'rgba(243, 211, 138, 0.7)';
    ctx.shadowBlur = 10;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(padX - 2, padY + boardH / 2);
    ctx.lineTo(padX + boardW + 2, padY + boardH / 2);
    ctx.stroke();
    ctx.restore();

    // 锦囊全屏光晕
    for (const fx of this.fxBurst) {
      const a = Math.max(0, fx.life / fx.maxLife) * 0.34;
      ctx.fillStyle = fx.color;
      ctx.globalAlpha = a;
      ctx.fillRect(padX, padY, boardW, boardH);
      ctx.globalAlpha = 1;
    }

    // 渲染 2D 回退棋子
    const radius = Math.max(20, Math.min(cellW, cellH) * 0.35);
    const drawList = this.units.filter(u => u.alive).sort((a, b) => a.y - b.y);
    for (const u of drawList) {
      const px = padX + (u.x / 7) * boardW;
      const py = padY + (u.y / 4) * boardH + (u.team === 'blue' ? -u.recoil * 6 : u.recoil * 6);
      const baseY = py + radius * 0.62;

      // 地面深影
      ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
      ctx.beginPath();
      ctx.ellipse(px, baseY + 4, radius * 0.96, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // 发光棋子底座圆盘（金星外环）
      ctx.save();
      const ringColor = u.star >= 2 ? '#f59e0b' : (u.team === 'blue' ? '#38bdf8' : '#f87171');
      ctx.fillStyle = u.team === 'blue' ? 'rgba(18, 42, 74, 0.9)' : 'rgba(72, 18, 26, 0.9)';
      ctx.strokeStyle = ringColor;
      ctx.lineWidth = u.star >= 2 ? 3 : 2.2;
      ctx.shadowColor = ringColor;
      ctx.shadowBlur = u.star >= 2 ? 14 : 8;
      ctx.beginPath();
      ctx.ellipse(px, baseY, radius * 0.86, radius * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 圣盾金罩
      if (u.hasDivineShield) {
        ctx.save();
        ctx.strokeStyle = 'rgba(253, 224, 71, 0.88)';
        ctx.lineWidth = 2.6;
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(px, py - 2, radius * 0.98, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 英雄立绘（放大立于底座上）
      const img = imgCache[u.heroId];
      const spriteSize = radius * 2.18;
      if (img && img.complete && img.naturalWidth > 0) {
        ctx.save();
        if (u.team === 'red') {
          ctx.translate(px * 2, 0);
          ctx.scale(-1, 1);
        }
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(img, px - spriteSize / 2, baseY - spriteSize + 8, spriteSize, spriteSize);
        ctx.restore();
      } else {
        ctx.fillStyle = '#f3d38a';
        ctx.font = `900 ${Math.round(radius * 0.78)}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(u.name.slice(0, 1), px, py);
      }

      // 顶部星级与血蓝条（DOTA 自走棋风格）
      const barW = Math.max(52, radius * 2.25);
      const barX = px - barW / 2;
      const barY = baseY - spriteSize - 8;

      ctx.fillStyle = u.star >= 3 ? '#fef08a' : (u.star === 2 ? '#fbbf24' : '#e2e8f0');
      ctx.font = `900 12px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090c12';
      ctx.lineWidth = 3;
      const starsStr = '★'.repeat(u.star);
      ctx.strokeText(starsStr, px, barY - 4);
      ctx.fillText(starsStr, px, barY - 4);

      ctx.fillStyle = 'rgba(9, 12, 18, 0.9)';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, 12);
      const hpRatio = Math.max(0, Math.min(1, u.hp / Math.max(1, u.maxHp)));
      ctx.fillStyle = u.team === 'blue' ? '#22c55e' : '#ef4444';
      ctx.fillRect(barX, barY, barW * hpRatio, 6);
      if (u.shieldHp > 0) {
        const sRatio = Math.min(1, u.shieldHp / Math.max(1, u.maxHp));
        ctx.fillStyle = '#fde047';
        ctx.fillRect(barX, barY, barW * sRatio, 3);
      }
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(barX, barY + 7, barW, 3);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(barX, barY + 7, barW * Math.min(1, u.rage / 100), 3);
    }

    // 发光能量弹道
    for (const p of this.projectiles) {
      const t = 1 - p.life / p.maxLife;
      const x = padX + ((p.x + (p.tx - p.x) * t) / 7) * boardW;
      const y = padY + ((p.y + (p.ty - p.y) * t) / 4) * boardH;
      ctx.save();
      ctx.fillStyle = p.team === 'blue' ? '#7dd3fc' : '#fca5a5';
      ctx.shadowColor = p.team === 'blue' ? '#38bdf8' : '#ef4444';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 飘字（深黑描边高亮金/红/绿）
    for (const ft of this.floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = `900 ${ft.size + 1}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.strokeStyle = '#090c12';
      ctx.lineWidth = 4;
      const tx = padX + (ft.x / 7) * boardW;
      const ty = padY + (ft.y / 4) * boardH;
      const brightColor = ft.color === '#1c1917' ? '#f7f1e1'
        : ft.color === '#b91c1c' ? '#fb7185'
        : ft.color === '#15803d' ? '#4ade80'
        : '#fde68a';
      ctx.strokeText(ft.text, tx, ty);
      ctx.fillStyle = brightColor;
      ctx.fillText(ft.text, tx, ty);
    }
    ctx.globalAlpha = 1;
  }
}
