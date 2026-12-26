// 《吞食三国传》三国杀虚拟 52 张牌堆、10 大经典手牌及 3 槽动态补牌引擎
// 遵循 docs/DESIGN.md §5.2：单张费用 60~140 铜钱，打出后 4 秒自动补牌，
// 前期（1~3 关 / 无尽 1~2 波）解锁 5 张核心牌，中后期及 PvP 解锁全部 10 张。

export const SUITS = ['♥', '♦', '♠', '♣'];
export const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];
export const EARLY_CARD_IDS = ['tao', 'jiu', 'nanman', 'wanjian', 'shunshou'];
export const FULL_CARD_IDS = [
  'tao', 'jiu', 'nanman', 'wanjian', 'shunshou',
  'wuxie', 'tiesuo', 'lebusishu', 'huogong', 'shandian'
];
export const COUNTERABLE_PVP_CARDS = new Set([
  'nanman', 'wanjian', 'shunshou', 'tiesuo', 'lebusishu', 'huogong', 'shandian'
]);

export function isRedSuit(suit) {
  return suit === '♥' || suit === '♦';
}

let _shoe = [];

function _refillShoe() {
  const deck = [];
  for (const suit of SUITS) {
    for (const rank of RANKS) {
      deck.push({ suit, rank, isRed: isRedSuit(suit) });
    }
  }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = deck[i];
    deck[i] = deck[j];
    deck[j] = tmp;
  }
  _shoe = deck;
}

export function drawDeckCard() {
  if (_shoe.length === 0) _refillShoe();
  return _shoe.pop();
}

function drawBiasedSuitCard(suitBias) {
  const card = drawDeckCard();
  if (suitBias && Math.random() < 0.65) {
    return { suit: suitBias, rank: card.rank, isRed: isRedSuit(suitBias) };
  }
  return card;
}

export const SGS_CARDS = {
  tao: {
    id: 'tao',
    name: '桃',
    icon: '🍑',
    cost: 60,
    tier: 'early',
    kind: 'basic',
    suitBias: '♥',
    shortTag: '急救回血',
    execute({ app, battle, tacticalWindow, team = 'blue', isCoop = false }) {
      const isBlue = team === 'blue';
      const allies = isBlue ? battle.blueUnits : battle.redUnits;
      const allyCastle = isBlue ? battle.blueCastle : battle.redCastle;
      if (isBlue && tacticalWindow && tacticalWindow.type === 'rescue' && tacticalWindow.hero && !tacticalWindow.hero.isDead) {
        const hero = tacticalWindow.hero;
        const restore = Math.round(hero.maxHp * 0.35) + 60;
        hero.hp = Math.min(hero.maxHp, restore);
        hero._dyingPending = false;
        hero._lastRescueFrame = battle.battleDurationFrames || 0;
        hero.invulnerableTimer = 50;
        battle.addFloatingText(`🍑 【桃】绝处逢生 +${restore}`, hero.x, hero.y - 60, '#16a34a', 1.7);
        battle.spawnSpark(hero.x, hero.y - 25);
        app.clearTacticalWindow?.();
        return;
      }

      const alive = allies.filter(u => !u.isDead);
      if (alive.length === 0) {
        if (allyCastle && !allyCastle.isDead) {
          const healC = 120;
          allyCastle.hp = Math.min(allyCastle.maxHp, allyCastle.hp + healC);
          battle.addFloatingText(`🍑 要塞修缮 +${healC}`, allyCastle.x + (isBlue ? 50 : -50), battle.groundY - 95, '#16a34a', 1.5);
        }
        return;
      }
      const heroes = alive.filter(u => u.isHero).sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp));
      const targets = isCoop
        ? alive.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp)).slice(0, 2)
        : (heroes.length > 0
            ? [heroes[0]]
            : alive.sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp)).slice(0, 2));

      targets.forEach(u => {
        const heal = Math.round(u.maxHp * 0.35) + 60;
        u.hp = Math.min(u.maxHp, u.hp + heal);
        u._dyingPending = false;
        battle.addFloatingText(`🍑 +${heal}`, u.x, u.y - 50, '#16a34a', 1.5);
        battle.spawnSpark(u.x, u.y - 20);
      });

      if (isCoop && isBlue && allyCastle && !allyCastle.isDead) {
        const healC = 120;
        allyCastle.hp = Math.min(allyCastle.maxHp, allyCastle.hp + healC);
        battle.addFloatingText(`🍑 同舟修城 +${healC}`, allyCastle.x + 55, battle.groundY - 98, '#16a34a', 1.5);
      }
    }
  },

  jiu: {
    id: 'jiu',
    name: '酒',
    icon: '🍶',
    cost: 65,
    tier: 'early',
    kind: 'basic',
    suitBias: '♠',
    shortTag: '次击增伤',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const allies = isBlue ? battle.blueUnits : battle.redUnits;
      const alive = allies.filter(u => !u.isDead);
      const heroes = alive.filter(u => u.isHero);
      const targets = heroes.length > 0
        ? heroes
        : alive.sort((a, b) => (isBlue ? b.x - a.x : a.x - b.x)).slice(0, 3);
      targets.forEach(u => {
        u.jiuBuffTimer = 600;
        battle.addFloatingText('🍶 酒气沸腾', u.x, u.y - 54, '#f59e0b', 1.4);
      });
      if (targets.length === 0) {
        const fx = isBlue ? 180 : Math.max(180, battle.canvas.width - 180);
        battle.addFloatingText('🍶 豪饮壮行', fx, battle.groundY - 70, '#f59e0b', 1.3);
      }
    }
  },

  nanman: {
    id: 'nanman',
    name: '南蛮入侵',
    icon: '🐘',
    cost: 105,
    tier: 'early',
    kind: 'trick',
    suitBias: '♠',
    shortTag: '群攻击飞',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const dir = isBlue ? 1 : -1;
      battle.triggerScreenShake(14);
      const enemies = (isBlue ? battle.redUnits : battle.blueUnits).filter(u => !u.isDead);
      battle.addFloatingText('🐘 南蛮入侵', battle.canvas.width * 0.5, battle.groundY - 110, '#b45309', 1.8);
      enemies.forEach(e => {
        const cleanType = (e.type || '').replace(/_ch\d+$/, '');
        if (cleanType === 'menghuo') {
          battle.addFloatingText('🐘 祸首免疫', e.x, e.y - 50, '#15803d', 1.3);
          return;
        }
        if (cleanType === 'zhurong') {
          battle.addFloatingText('🔥 巨象免疫', e.x, e.y - 50, '#dc2626', 1.3);
          return;
        }
        e.takeDamage(110, battle, 'skill');
        e.vx = 6 * dir;
        e.vy = -4;
        e.isFlying = true;
      });
    }
  },

  wanjian: {
    id: 'wanjian',
    name: '万箭齐发',
    icon: '🏹',
    cost: 110,
    tier: 'early',
    kind: 'trick',
    suitBias: '♥',
    shortTag: '齐射穿甲',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      battle.triggerScreenShake(10);
      const enemies = (isBlue ? battle.redUnits : battle.blueUnits).filter(u => !u.isDead);
      battle.addFloatingText('🏹 万箭齐发', battle.canvas.width * 0.5, battle.groundY - 110, '#dc2626', 1.8);
      enemies.forEach(e => {
        e.takeDamage(95, battle, 'arrow', 0.25);
        battle.spawnSpark(e.x, e.y - 20);
      });
    }
  },

  shunshou: {
    id: 'shunshou',
    name: '顺手牵羊',
    icon: '✋',
    cost: 75,
    tier: 'early',
    kind: 'trick',
    suitBias: '♦',
    shortTag: '获钱破盾',
    execute({ battle, team = 'blue', onGoldDelta }) {
      const isBlue = team === 'blue';
      const goldFn = onGoldDelta || battle.onGoldDelta;
      goldFn?.(110);
      const enemies = (isBlue ? battle.redUnits : battle.blueUnits);
      const frontEnemy = enemies
        .filter(u => !u.isDead && (u.type || '').replace(/_ch\d+$/, '') !== 'luxun')
        .sort((a, b) => (isBlue ? a.x - b.x : b.x - a.x))[0];
      if (frontEnemy) {
        frontEnemy.shield = 0;
        frontEnemy.shunshouDebuffTimer = 360;
        battle.addFloatingText('✋ 破盾 +110', frontEnemy.x, frontEnemy.y - 56, '#d97706', 1.5);
      } else {
        const fx = isBlue ? 220 : Math.max(220, battle.canvas.width - 220);
        battle.addFloatingText('✋ 顺手牵羊 +110', fx, battle.groundY - 80, '#d97706', 1.5);
      }
    }
  },

  wuxie: {
    id: 'wuxie',
    name: '无懈可击',
    icon: '🛡️',
    cost: 80,
    tier: 'mid',
    kind: 'trick',
    suitBias: '♣',
    shortTag: '弹反护盾',
    execute({ app, battle, tacticalWindow, team = 'blue', onGoldDelta, pvpCounter = false, raidCounter = false }) {
      const isBlue = team === 'blue';
      const enemyTeam = isBlue ? 'red' : 'blue';
      const goldFn = onGoldDelta || battle.onGoldDelta;
      if (raidCounter) {
        battle.bombs = battle.bombs.filter(b => b.team !== enemyTeam);
        goldFn?.(30);
        battle.addFloatingText('🛡️ 无懈反制 +30铜', battle.canvas.width * 0.5, battle.groundY - 125, '#0284c7', 1.8);
        return;
      }
      if (pvpCounter) {
        battle.bombs = battle.bombs.filter(b => b.team !== enemyTeam);
        goldFn?.(25);
        battle.addFloatingText('🛡️ 【无懈可击】反制！+25', battle.canvas.width * 0.5, battle.groundY - 125, '#0284c7', 1.8);
        return;
      }
      if (isBlue && tacticalWindow && tacticalWindow.type === 'nullify') {
        const evt = tacticalWindow.evt;
        if (evt && typeof evt.cancelFn === 'function') {
          evt.cancelFn();
        }
        battle.bombs = battle.bombs.filter(b => b.team !== enemyTeam);
        goldFn?.(25);
        battle.addFloatingText('🛡️ 【无懈可击】破计！+25', battle.canvas.width * 0.45, battle.groundY - 120, '#0284c7', 1.8);
        app.clearTacticalWindow?.();
        return;
      }

      battle.bombs = battle.bombs.filter(b => b.team !== enemyTeam);
      battle.arrows = battle.arrows.filter(a => a.team !== enemyTeam);
      const allies = (isBlue ? battle.blueUnits : battle.redUnits)
        .filter(u => !u.isDead)
        .sort((a, b) => (isBlue ? b.x - a.x : a.x - b.x))
        .slice(0, 4);
      allies.forEach(u => {
        u.shield = (u.shield || 0) + 65;
        u.shieldTimer = Math.max(u.shieldTimer || 0, 360);
        battle.addFloatingText('🛡️ +65盾', u.x, u.y - 48, '#0284c7', 1.3);
      });
      const fx = isBlue ? 260 : Math.max(260, battle.canvas.width - 260);
      battle.addFloatingText('🛡️ 无懈护阵', fx, battle.groundY - 95, '#0284c7', 1.5);
    }
  },

  tiesuo: {
    id: 'tiesuo',
    name: '铁索连环',
    icon: '⛓️',
    cost: 85,
    tier: 'mid',
    kind: 'trick',
    suitBias: '♠',
    shortTag: '传导属性',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const targets = (isBlue ? battle.redUnits : battle.blueUnits)
        .filter(u => !u.isDead)
        .sort((a, b) => (isBlue ? a.x - b.x : b.x - a.x))
        .slice(0, 4);
      targets.forEach(e => {
        e.chainedTimer = 600;
        battle.addFloatingText('⛓️ 连环', e.x, e.y - 54, '#475569', 1.4);
        battle.spawnSpark(e.x, e.y - 20);
      });
      if (targets.length === 0) {
        const fx = isBlue ? 260 : Math.max(260, battle.canvas.width - 260);
        battle.addFloatingText('⛓️ 铁索待发', fx, battle.groundY - 80, '#475569', 1.3);
      }
    }
  },

  lebusishu: {
    id: 'lebusishu',
    name: '乐不思蜀',
    icon: '🎭',
    cost: 90,
    tier: 'mid',
    kind: 'delay',
    suitBias: '♥',
    shortTag: '判定定身',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const candidates = (isBlue ? battle.redUnits : battle.blueUnits)
        .filter(u => !u.isDead && (u.type || '').replace(/_ch\d+$/, '') !== 'luxun')
        .sort((a, b) => (b.isHero ? 1 : 0) - (a.isHero ? 1 : 0) || (isBlue ? a.x - b.x : b.x - a.x));
      const target = candidates[0];
      if (!target) {
        const fx = isBlue ? 260 : Math.max(260, battle.canvas.width - 260);
        battle.addFloatingText('🎭 敌阵空虚', fx, battle.groundY - 80, '#7c3aed', 1.3);
        return;
      }
      battle.triggerJudgment(
        target,
        '乐不思蜀',
        (c) => c.suit !== '♥',
        (card, passed) => {
          if (target.isDead) return;
          if (passed) {
            target.applyStun(210, battle);
            battle.addFloatingText(`🎭 乐不思蜀 (${card.suit}${card.rank})`, target.x, target.y - 62, '#7c3aed', 1.5);
          } else {
            battle.addFloatingText(`♥ 红桃豁免 (${card.suit}${card.rank})`, target.x, target.y - 62, '#16a34a', 1.3);
          }
        },
        { desiredPass: true, team }
      );
    }
  },

  huogong: {
    id: 'huogong',
    name: '火攻',
    icon: '🔥',
    cost: 95,
    tier: 'mid',
    kind: 'trick',
    suitBias: '♦',
    shortTag: '灼烧引爆',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const enemies = (isBlue ? battle.redUnits : battle.blueUnits)
        .filter(u => !u.isDead)
        .sort((a, b) => (isBlue ? a.x - b.x : b.x - a.x));
      if (enemies.length === 0) return;
      const anchor = enemies[0];
      battle.triggerScreenShake(12);
      battle.addFloatingText('🔥 火攻燎原', anchor.x, anchor.y - 72, '#ea580c', 1.7);
      enemies.forEach(e => {
        if (Math.abs(e.x - anchor.x) <= 155) {
          e.takeDamage(115, battle, 'fire');
          e.burnDmg = Math.max(e.burnDmg || 0, 24);
          e.burnTimer = Math.max(e.burnTimer || 0, 240);
        }
      });
    }
  },

  shandian: {
    id: 'shandian',
    name: '闪电',
    icon: '⚡',
    cost: 125,
    tier: 'mid',
    kind: 'delay',
    suitBias: '♠',
    shortTag: '判定雷击',
    execute({ battle, team = 'blue' }) {
      const isBlue = team === 'blue';
      const target = (isBlue ? battle.redUnits : battle.blueUnits)
        .filter(u => !u.isDead)
        .sort((a, b) => b.hp - a.hp)[0];
      if (!target) {
        const fx = isBlue ? 260 : Math.max(260, battle.canvas.width - 260);
        battle.addFloatingText('⚡ 天雷待落', fx, battle.groundY - 80, '#2563eb', 1.3);
        return;
      }
      battle.triggerJudgment(
        target,
        '闪电',
        (c) => c.suit === '♠' && ['2', '3', '4', '5', '6', '7', '8', '9'].includes(c.rank),
        (card, passed) => {
          if (target.isDead) return;
          if (passed) {
            battle.triggerScreenShake(20);
            target.takeDamage(280, battle, 'lightning');
            target.applyStun(90, battle);
            battle.addFloatingText(`⚡ 天雷落顶 -280`, target.x, target.y - 68, '#eab308', 1.8);
          } else {
            target.takeDamage(75, battle, 'lightning');
            battle.addFloatingText(`⚡ 余波震击 -75`, target.x, target.y - 60, '#38bdf8', 1.4);
          }
          battle.spawnSpark(target.x, target.y - 25);
        },
        { desiredPass: true, team }
      );
    }
  }
};

export class SgsHandManager {
  constructor(slotCount = 3, maxRefillMs = 4000) {
    this.slotCount = slotCount;
    this.poolIds = [...EARLY_CARD_IDS];
    this.maxRefillMs = maxRefillMs;
    this.slots = Array.from({ length: slotCount }, () => ({
      card: null,
      refillMs: 0,
      maxRefillMs: this.maxRefillMs
    }));
  }

  _rollCard(cardId) {
    const def = SGS_CARDS[cardId];
    if (!def) return null;
    const face = drawBiasedSuitCard(def.suitBias);
    return {
      id: def.id,
      name: def.name,
      icon: def.icon,
      cost: def.cost,
      kind: def.kind,
      shortTag: def.shortTag,
      suit: face.suit,
      rank: face.rank,
      isRed: face.isRed
    };
  }

  _pickRandomCardId(avoidDuplicates = true) {
    const existing = this.slots.map(s => s.card?.id).filter(Boolean);
    let candidates = this.poolIds;
    if (avoidDuplicates) {
      const filtered = this.poolIds.filter(id => !existing.includes(id));
      if (filtered.length > 0) candidates = filtered;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  init({ stageId = 1, isEndless = false, endlessWave = 1, isPvP = false } = {}) {
    const useFull = isPvP || (isEndless ? endlessWave >= 3 : Number(stageId) >= 4);
    this.poolIds = useFull ? [...FULL_CARD_IDS] : [...EARLY_CARD_IDS];
    this.slots = Array.from({ length: this.slotCount }, () => ({
      card: null,
      refillMs: 0,
      maxRefillMs: this.maxRefillMs
    }));
    for (let i = 0; i < this.slotCount; i++) {
      this.slots[i].card = this._rollCard(this._pickRandomCardId(true));
    }
  }

  expandToFullPool() {
    this.poolIds = [...FULL_CARD_IDS];
  }

  getEffectiveCost(cardId, battle, team = 'blue') {
    const def = SGS_CARDS[cardId];
    if (!def) return 999;
    let cost = def.cost;
    const allies = team === 'blue' ? battle?.blueUnits : battle?.redUnits;
    if (cardId === 'tao' && Array.isArray(allies)) {
      const hasHuatuo = allies.some(u => !u.isDead && (u.type || '').replace(/_ch\d+$/, '') === 'huatuo');
      if (hasHuatuo) cost = Math.max(45, cost - 15);
    }
    return cost;
  }

  tick(dtMs) {
    if (dtMs <= 0) return;
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (!slot.card) {
        slot.refillMs = Math.max(0, slot.refillMs - dtMs);
        if (slot.refillMs === 0) {
          slot.card = this._rollCard(this._pickRandomCardId(true));
        }
      }
    }
  }

  speedupRefill(deltaMs) {
    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      if (!slot.card && slot.refillMs > 0) {
        slot.refillMs = Math.max(0, slot.refillMs - deltaMs);
        if (slot.refillMs === 0) {
          slot.card = this._rollCard(this._pickRandomCardId(true));
        }
      }
    }
  }

  findSlotByCardId(cardId) {
    return this.slots.findIndex(s => s.card && s.card.id === cardId);
  }

  forceSlotCard(slotIdx, cardId) {
    if (slotIdx < 0 || slotIdx >= this.slots.length) return false;
    const card = this._rollCard(cardId);
    if (!card) return false;
    this.slots[slotIdx].card = card;
    this.slots[slotIdx].refillMs = 0;
    return true;
  }

  playSlot(slotIdx, { app, battle, team = 'blue', onGoldDelta = null, skipExecute = false, pvpCounter = false, raidCounter = false, isCoop = false, getGold = null, spendGold = null } = {}) {
    const slot = this.slots[slotIdx];
    if (!slot || !slot.card) return { ok: false, reason: 'empty' };
    const card = slot.card;
    const def = SGS_CARDS[card.id];
    if (!def) return { ok: false, reason: 'invalid' };
    const isBlue = team === 'blue';
    const cost = this.getEffectiveCost(card.id, battle, team);
    const curGold = typeof getGold === 'function' ? getGold() : (isBlue ? app.gold : app.enemyGold);
    if (curGold < cost) return { ok: false, reason: 'gold' };

    if (typeof spendGold === 'function') spendGold(cost);
    else if (isBlue) app.gold -= cost;
    else app.enemyGold -= cost;

    const tacticalWindow = isBlue ? (app.tacticalWindow || null) : null;
    const allies = isBlue ? battle?.blueUnits : battle?.redUnits;

    // 黄月英【集智】：使用非基本锦囊时加速己方手牌补牌
    if (card.kind !== 'basic' && Array.isArray(allies)) {
      const hasYueying = allies.some(u => !u.isDead && (u.type || '').replace(/_ch\d+$/, '') === 'huangyueying');
      if (hasYueying) {
        this.speedupRefill(1200);
        const fx = isBlue ? 180 : Math.max(180, battle.canvas.width - 180);
        battle.addFloatingText('⚙️ 集智加速', fx, battle.groundY - 95, '#16a34a', 1.2);
      }
    }

    if (!skipExecute) {
      def.execute({ app, battle, tacticalWindow, card, team, onGoldDelta, pvpCounter, raidCounter, isCoop });
    }

    slot.card = null;
    slot.refillMs = this.maxRefillMs;
    return { ok: true, card, cost };
  }
}
