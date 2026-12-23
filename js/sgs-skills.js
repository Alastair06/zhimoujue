// 《吞食三国传》三国杀 50 将专属被动、翻面判定及统一无双技映射模块
// 与 sgs-generals-data.js 1:1 对齐，所有主动绝技均遵循前锋范围与近距破城平衡规范。

import { SGS_GENERALS_50 } from './sgs-generals-data.js';

function getFrontlineEnemies(hero, battle, radius = 250) {
  const enemies = hero.team === 'blue' ? battle.redUnits : battle.blueUnits;
  return enemies.filter(e => !e.isDead && Math.abs(e.x - hero.x) <= radius);
}

function damageCastleIfClose(hero, battle, dmg = 45) {
  const enemyCastle = hero.team === 'blue' ? battle.redCastle : battle.blueCastle;
  if (enemyCastle && !enemyCastle.isDead && Math.abs(enemyCastle.x - hero.x) <= 130) {
    enemyCastle.takeDamage(dmg, battle);
    battle.addFloatingText(`💥 破阵冲击 -${dmg}`, enemyCastle.x + (hero.team === 'blue' ? -25 : 25), battle.groundY - 70, '#f59e0b', 1.4);
  }
}

function cleanHeroKey(type) {
  return String(type || '').replace(/_ch\d+$/, '');
}

function getAllies(unit, battle) {
  return unit.team === 'blue' ? battle.blueUnits : battle.redUnits;
}

function getEnemies(unit, battle) {
  return unit.team === 'blue' ? battle.redUnits : battle.blueUnits;
}

function applyFrontlineAoE(hero, battle, radius, dmg, opts = {}) {
  const targets = getFrontlineEnemies(hero, battle, radius);
  targets.forEach(e => {
    e.takeDamage(dmg, battle, opts.dmgType || 'skill', opts.pierce || 0, hero);
    if (opts.stunFrames) e.applyStun?.(opts.stunFrames, battle);
    if (opts.burnDmg) {
      e.burnDmg = Math.max(e.burnDmg || 0, opts.burnDmg);
      e.burnTimer = Math.max(e.burnTimer || 0, opts.burnFrames || 240);
    }
    if (opts.chainFrames) e.chainedTimer = Math.max(e.chainedTimer || 0, opts.chainFrames);
    if (opts.knockVx) {
      e.vx = hero.team === 'blue' ? opts.knockVx : -opts.knockVx;
      e.vy = opts.knockVy || -4;
      e.isFlying = true;
    }
  });
  if (opts.castleDmg) damageCastleIfClose(hero, battle, opts.castleDmg);
  return targets.length;
}

function healAllies(hero, battle, radius, ratio, shieldAdd = 0, flatHeal = 25) {
  const allies = getAllies(hero, battle);
  allies.forEach(u => {
    if (!u.isDead && Math.abs(u.x - hero.x) <= radius) {
      const h = Math.round(u.maxHp * ratio) + flatHeal;
      u.hp = Math.min(u.maxHp, u.hp + h);
      if (shieldAdd > 0) {
        u.shield = (u.shield || 0) + shieldAdd;
        u.shieldTimer = Math.max(u.shieldTimer || 0, 300);
      }
      battle.addFloatingText(`+${h}`, u.x, u.y - 46, '#16a34a', 1.2);
    }
  });
}

// 统一构造全部 50 名三国杀名将及神将的怒气绝技
const UNIFIED_ULT_CONFIGS = {
  // 魏 (12)
  caocao:     { name: '奸雄 · 护驾定鼎', color: '#1d4ed8', fn: (h, b) => { healAllies(h, b, 280, 0.14, 70); applyFrontlineAoE(h, b, 230, 105, { castleDmg: 45, knockVx: 5 }); } },
  simayi:     { name: '鬼才 · 反馈天命', color: '#4338ca', fn: (h, b) => { b.onHandRefillBoost?.(1800); applyFrontlineAoE(h, b, 270, 125, { dmgType: 'lightning', stunFrames: 90, castleDmg: 40 }); } },
  xiahoudun:  { name: '刚烈 · 拔矢啖睛', color: '#1e40af', fn: (h, b) => { h.shield = (h.shield || 0) + 120; applyFrontlineAoE(h, b, 240, 125, { pierce: 0.4, knockVx: 7, castleDmg: 45 }); } },
  zhangliao:  { name: '突袭 · 逍遥破阵', color: '#2563eb', fn: (h, b) => { b.onGoldDelta?.(60); h.applyTimedBuff?.('haste', 1.45, 180); applyFrontlineAoE(h, b, 260, 130, { knockVx: 7, castleDmg: 45 }); } },
  xuchu:      { name: '裸衣 · 虎痴重击', color: '#1d4ed8', fn: (h, b) => { h.jiuBuffTimer = 600; applyFrontlineAoE(h, b, 220, 145, { pierce: 0.35, knockVx: 8, castleDmg: 55 }); } },
  guojia:     { name: '遗计 · 天妒奇策', color: '#3b82f6', fn: (h, b) => { b.onHandRefillBoost?.(2400); healAllies(h, b, 300, 0.12, 85); applyFrontlineAoE(h, b, 250, 95, { dmgType: 'lightning' }); } },
  zhenji:     { name: '洛神 · 倾国凌波', color: '#60a5fa', fn: (h, b) => { h.invulnerableTimer = 120; applyFrontlineAoE(h, b, 260, 120, { stunFrames: 85, castleDmg: 40 }); b.triggerJudgment?.(h, '洛神', c => !c.isRed, (c, ok) => { if (ok) b.onHandRefillBoost?.(1800); }, { desiredPass: true, team: h.team }); } },
  xiahouyuan: { name: '神速 · 千里奔袭', color: '#0284c7', fn: (h, b) => { applyFrontlineAoE(h, b, 340, 125, { dmgType: 'arrow', pierce: 0.35, castleDmg: 45 }); } },
  caoren:     { name: '据守 · 八门金锁', color: '#1e3a8a', fn: (h, b) => { healAllies(h, b, 260, 0.16, 130); h.defenseStanceTimer = 300; } },
  dianwei:    { name: '强袭 · 双戟死卫', color: '#7f1d1d', fn: (h, b) => { applyFrontlineAoE(h, b, 230, 150, { dmgType: 'true_damage', knockVx: 6, castleDmg: 50 }); } },
  xunyu:      { name: '驱虎 · 节命天策', color: '#2563eb', fn: (h, b) => { b.onHandRefillBoost?.(1500); healAllies(h, b, 280, 0.15, 65); applyFrontlineAoE(h, b, 270, 115, { stunFrames: 75 }); } },
  xuhuang:    { name: '断粮 · 截道破阵', color: '#334155', fn: (h, b) => { const es = getFrontlineEnemies(h, b, 250); es.forEach(e => { e.duanliangTimer = 360; e.takeDamage(120, b, 'skill'); }); damageCastleIfClose(h, b, 45); } },

  // 蜀 (14)
  liubei:            { name: '仁德 · 激将兴汉', color: '#15803d', fn: (h, b) => { healAllies(h, b, 320, 0.25, 70); if (b.blueCastle && !b.blueCastle.isDead) b.blueCastle.hp = Math.min(b.blueCastle.maxHp, b.blueCastle.hp + Math.floor(b.blueCastle.maxHp * 0.12)); } },
  guanyu:            { name: '武圣 · 青龙斩', color: '#16a34a', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'guanyu', x: h.x, y: h.y, direction: 1, heroName: '关羽' }); applyFrontlineAoE(h, b, 260, 140, { pierce: 0.6, knockVx: 7, castleDmg: 50 }); } },
  zhangfei:          { name: '咆哮 · 燕人怒', color: '#ea580c', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'zhangfei', x: h.x, y: h.y, direction: 1, heroName: '张飞' }); applyFrontlineAoE(h, b, 240, 110, { stunFrames: 120, knockVx: 6, castleDmg: 45 }); } },
  zhugeliang:        { name: '观星 · 空城天雷', color: '#2563eb', fn: (h, b) => { b.onHandRefillBoost?.(2000); applyFrontlineAoE(h, b, 280, 135, { dmgType: 'lightning', stunFrames: 110, castleDmg: 50 }); } },
  zhaoyun:           { name: '龙胆 · 七进七出', color: '#0ea5e9', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'zhaoyun', x: h.x, y: h.y, direction: 1, heroName: '赵云' }); h.invulnerableTimer = 150; applyFrontlineAoE(h, b, 250, 130, { knockVx: 7, castleDmg: 45 }); } },
  machao:            { name: '铁骑 · 西凉神威', color: '#0284c7', fn: (h, b) => { applyFrontlineAoE(h, b, 260, 125, { pierce: 0.5, knockVx: 8, stunFrames: 60, castleDmg: 48 }); } },
  huangyueying:      { name: '集智 · 奇才连弩', color: '#059669', fn: (h, b) => { b.onHandRefillBoost?.(3200); applyFrontlineAoE(h, b, 300, 115, { dmgType: 'arrow', pierce: 0.3, castleDmg: 40 }); } },
  huangzhong:        { name: '烈弓 · 百步穿杨', color: '#d97706', fn: (h, b) => { const es = getEnemies(h, b).filter(e => !e.isDead && Math.abs(e.x - h.x) <= 380).sort((a, b2) => b2.hp - a.hp); es.slice(0, 2).forEach(e => e.takeDamage(165, b, 'arrow', 0.85, h)); damageCastleIfClose(h, b, 50); } },
  weiyan:            { name: '狂骨 · 嗜血奇袭', color: '#047857', fn: (h, b) => { const cnt = applyFrontlineAoE(h, b, 230, 130, { knockVx: 5, castleDmg: 45 }); if (cnt > 0) h.hp = Math.min(h.maxHp, h.hp + cnt * 45); } },
  pangtong:          { name: '连环 · 涅槃凤炎', color: '#7c3aed', fn: (h, b) => { applyFrontlineAoE(h, b, 270, 105, { dmgType: 'fire', chainFrames: 600, burnDmg: 20, burnFrames: 240, castleDmg: 40 }); } },
  wolong_zhugeliang: { name: '火计 · 八阵看破', color: '#10b981', fn: (h, b) => { b.bombs = b.bombs.filter(m => m.team !== 'red'); applyFrontlineAoE(h, b, 280, 125, { dmgType: 'fire', burnDmg: 24, burnFrames: 240, castleDmg: 45 }); } },
  menghuo:           { name: '祸首 · 再起蛮象', color: '#15803d', fn: (h, b) => { h.hp = Math.min(h.maxHp, h.hp + Math.round(h.maxHp * 0.2)); applyFrontlineAoE(h, b, 240, 115, { knockVx: 8, stunFrames: 75, castleDmg: 50 }); } },
  zhurong:           { name: '烈刃 · 巨象焚阵', color: '#dc2626', fn: (h, b) => { b.onGoldDelta?.(55); applyFrontlineAoE(h, b, 270, 125, { dmgType: 'fire', burnDmg: 18, burnFrames: 240, castleDmg: 45 }); } },
  jiangwei:          { name: '挑衅 · 志继北伐', color: '#0284c7', fn: (h, b) => { b.onHandRefillBoost?.(1600); applyFrontlineAoE(h, b, 260, 125, { pierce: 0.35, knockVx: 6, castleDmg: 45 }); } },

  // 吴 (13)
  sunquan:       { name: '制衡 · 救援江东', color: '#b91c1c', fn: (h, b) => { b.onHandRefillBoost?.(2600); healAllies(h, b, 280, 0.16, 65); } },
  ganning:       { name: '奇袭 · 百骑劫营', color: '#0891b2', fn: (h, b) => { const es = getFrontlineEnemies(h, b, 260); es.forEach(e => { e.shield = 0; e.takeDamage(125, b, 'skill'); }); damageCastleIfClose(h, b, 45); } },
  lvmeng:        { name: '克己 · 白衣渡江', color: '#0e7490', fn: (h, b) => { h.shield = (h.shield || 0) + 120; applyFrontlineAoE(h, b, 250, 130, { pierce: 0.45, castleDmg: 45 }); } },
  huanggai:      { name: '苦肉 · 火船先登', color: '#ea580c', fn: (h, b) => { h.hp = Math.max(20, h.hp - Math.round(h.maxHp * 0.12)); b.onHandRefillBoost?.(2200); applyFrontlineAoE(h, b, 260, 145, { dmgType: 'fire', burnDmg: 26, burnFrames: 240, castleDmg: 60 }); } },
  zhouyu:        { name: '英姿 · 反间烈焰', color: '#dc2626', fn: (h, b) => { b.onHandRefillBoost?.(1600); applyFrontlineAoE(h, b, 290, 135, { dmgType: 'fire', burnDmg: 25, burnFrames: 240, castleDmg: 50 }); } },
  daqiao:        { name: '国色 · 流离芳华', color: '#e11d48', fn: (h, b) => { const es = getFrontlineEnemies(h, b, 270); es.slice(0, 2).forEach(e => e.applyStun?.(180, b)); applyFrontlineAoE(h, b, 260, 95, { dmgType: 'skill' }); } },
  luxun:         { name: '谦逊 · 连营火海', color: '#f97316', fn: (h, b) => { b.onHandRefillBoost?.(2000); applyFrontlineAoE(h, b, 280, 125, { dmgType: 'fire', burnDmg: 24, burnFrames: 240, chainFrames: 420, castleDmg: 45 }); } },
  sunshangxiang: { name: '枭姬 · 弓腰齐射', color: '#dc2626', fn: (h, b) => { healAllies(h, b, 220, 0.12, 40); applyFrontlineAoE(h, b, 300, 130, { dmgType: 'arrow', pierce: 0.3, castleDmg: 40 }); } },
  xiaoqiao:      { name: '天香 · 红颜渡厄', color: '#0ea5e9', fn: (h, b) => { h.shield = (h.shield || 0) + 95; applyFrontlineAoE(h, b, 260, 125, { dmgType: 'true_damage' }); } },
  zhoutai:       { name: '不屈 · 血战死守', color: '#b45309', fn: (h, b) => { h.invulnerableTimer = 150; h.shield = (h.shield || 0) + 120; applyFrontlineAoE(h, b, 220, 100, { knockVx: 5 }); } },
  taishici:      { name: '天义 · 笃烈双矢', color: '#0284c7', fn: (h, b) => { applyFrontlineAoE(h, b, 320, 140, { dmgType: 'arrow', pierce: 0.4, castleDmg: 45 }); } },
  sunjian:       { name: '英魂 · 古锭裂空', color: '#b91c1c', fn: (h, b) => { healAllies(h, b, 260, 0.14, 70); applyFrontlineAoE(h, b, 250, 140, { pierce: 0.45, knockVx: 7, castleDmg: 50 }); } },
  sunce:         { name: '激昂 · 魂姿破浪', color: '#ef4444', fn: (h, b) => { h.shield = (h.shield || 0) + 100; applyFrontlineAoE(h, b, 250, 135, { knockVx: 7, stunFrames: 60, castleDmg: 50 }); } },

  // 群 (6)
  huatuo:    { name: '青囊 · 济世悬壶', color: '#0d9488', fn: (h, b) => { healAllies(h, b, 380, 0.34, 80, 55); } },
  lvbu:      { name: '无双 · 方天裂阵', color: '#dc2626', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'lvbu', x: h.x, y: h.y, direction: 1, heroName: '吕布' }); h.ultBerserkTimer = 360; applyFrontlineAoE(h, b, 270, 155, { pierce: 0.5, knockVx: 8, castleDmg: 55 }); } },
  diaochan:  { name: '离间 · 闭月倾城', color: '#ec4899', fn: (h, b) => { b.onHandRefillBoost?.(1400); const es = getFrontlineEnemies(h, b, 280); es.forEach(e => { e.charmedTimer = 240; e.takeDamage(90, b, 'true_damage'); }); } },
  zhangjiao: { name: '雷击 · 鬼道天雷', color: '#eab308', fn: (h, b) => { applyFrontlineAoE(h, b, 290, 140, { dmgType: 'lightning', stunFrames: 110, castleDmg: 45 }); } },
  yuanshao:  { name: '乱击 · 万箭覆阵', color: '#ca8a04', fn: (h, b) => { applyFrontlineAoE(h, b, 340, 120, { dmgType: 'arrow', pierce: 0.25, castleDmg: 40 }); } },
  jiaxu:     { name: '乱武 · 完杀帷幕', color: '#581c87', fn: (h, b) => { h.invulnerableTimer = 100; applyFrontlineAoE(h, b, 280, 145, { dmgType: 'true_damage', stunFrames: 60, castleDmg: 40 }); } },

  // 神 (5)
  shen_guanyu:     { name: '武神 · 武魂降世', color: '#d97706', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'guanyu', x: h.x, y: h.y, direction: 1, heroName: '神关羽' }); h.invulnerableTimer = 90; applyFrontlineAoE(h, b, 280, 165, { pierce: 0.85, knockVx: 8, castleDmg: 60 }); } },
  shen_lvmeng:     { name: '攻心 · 涉猎破势', color: '#eab308', fn: (h, b) => { b.onHandRefillBoost?.(3000); applyFrontlineAoE(h, b, 290, 150, { dmgType: 'true_damage', stunFrames: 90, castleDmg: 45 }); } },
  shen_zhouyu:     { name: '业炎 · 琴音焚江', color: '#ea580c', fn: (h, b) => { applyFrontlineAoE(h, b, 300, 160, { dmgType: 'fire', burnDmg: 30, burnFrames: 300, chainFrames: 600, castleDmg: 60 }); } },
  shen_zhugeliang: { name: '狂风 · 七星大雾', color: '#ca8a04', fn: (h, b) => { healAllies(h, b, 320, 0.14, 120); applyFrontlineAoE(h, b, 300, 145, { dmgType: 'fire', burnDmg: 26, burnFrames: 300, castleDmg: 50 }); } },
  shen_lvbu:       { name: '神愤 · 无前修罗', color: '#b45309', fn: (h, b) => { b.triggerInkWashSlash?.({ type: 'lvbu', x: h.x, y: h.y, direction: 1, heroName: '神吕布' }); h.ultBerserkTimer = 420; applyFrontlineAoE(h, b, 300, 175, { pierce: 0.75, knockVx: 9, stunFrames: 75, castleDmg: 65 }); } }
};

export const SGS_ULTIMATES_50 = Object.fromEntries(
  SGS_GENERALS_50.map(g => {
    const cfg = UNIFIED_ULT_CONFIGS[g.heroId];
    const shout = (g.quotes && g.quotes[0]) || `${g.name}在此！`;
    return [
      g.heroId,
      {
        name: cfg ? cfg.name : `${g.skills[0]?.name || '无双'}`,
        shout,
        color: cfg ? cfg.color : g.color,
        soundType: 'stratagem',
        execute: (hero, battle) => {
          battle.triggerScreenShake(16);
          if (cfg && typeof cfg.fn === 'function') cfg.fn(hero, battle);
        }
      }
    ];
  })
);

// 改判钩子：司马懿【鬼才】/ 张角【鬼道】（每 6 秒限触发一次）
export function tryModifyJudgment(battle, targetUnit, desiredPass, initialCard, team = 'blue') {
  const allies = team === 'blue' ? battle.blueUnits : battle.redUnits;
  const now = battle.battleDurationFrames || 0;
  const modifier = allies.find(u => {
    if (u.isDead) return false;
    const k = cleanHeroKey(u.type);
    if (k !== 'simayi' && k !== 'zhangjiao') return false;
    return (now - (u._lastModifyJudgeFrame || -9999)) >= 360;
  });
  if (!modifier) return null;
  modifier._lastModifyJudgeFrame = now;
  const modKey = cleanHeroKey(modifier.type);
  const newCard = desiredPass
    ? { suit: '♠', rank: '5', isRed: false }
    : { suit: '♥', rank: 'A', isRed: true };
  return {
    modified: true,
    byName: modKey === 'simayi' ? '司马懿' : '张角',
    skillName: modKey === 'simayi' ? '鬼才' : '鬼道',
    newCard
  };
}

// 周期性被动（每秒错峰触发一次）
export function onSgsUnitPeriodic(unit, battle) {
  if (!unit.isHero || unit.isDead) return;
  const k = cleanHeroKey(unit.type);
  const tickSec = Math.floor((unit.lifetime || 0) / 60);

  if (k === 'zhenji' && tickSec > 0 && tickSec % 9 === 0) {
    battle.triggerJudgment(
      unit,
      '洛神',
      (c) => !c.isRed,
      (card, passed) => {
        if (unit.isDead) return;
        if (passed) {
          unit.addRage?.(18);
          unit.shield = (unit.shield || 0) + 45;
          battle.onHandRefillBoost?.(1000);
          battle.addFloatingText('❄️ 洛神护体', unit.x, unit.y - 54, '#60a5fa', 1.3);
        }
      },
      { desiredPass: true, team: unit.team }
    );
  } else if (k === 'huatuo' && tickSec > 0 && tickSec % 7 === 0) {
    const wounded = getAllies(unit, battle)
      .filter(u => !u.isDead && u.hp < u.maxHp)
      .sort((a, b) => (a.hp / a.maxHp) - (b.hp / b.maxHp))[0];
    if (wounded) {
      const heal = 48;
      wounded.hp = Math.min(wounded.maxHp, wounded.hp + heal);
      battle.addFloatingText(`💊 青囊 +${heal}`, wounded.x, wounded.y - 48, '#0d9488', 1.2);
    }
  } else if (k === 'liubei' && tickSec > 0 && tickSec % 10 === 0) {
    healAllies(unit, battle, 240, 0.06, 0, 12);
  } else if (k === 'zhugeliang' && tickSec > 0 && tickSec % 10 === 0 && unit.team === 'blue') {
    battle.onHandRefillBoost?.(900);
    battle.addFloatingText('🪶 观星', unit.x, unit.y - 50, '#2563eb', 1.1);
  } else if (k === 'sunquan' && tickSec > 0 && tickSec % 11 === 0 && unit.team === 'blue') {
    battle.onHandRefillBoost?.(1000);
    battle.addFloatingText('⚖️ 制衡', unit.x, unit.y - 50, '#b91c1c', 1.1);
  } else if (k === 'diaochan' && tickSec > 0 && tickSec % 9 === 0) {
    unit.addRage?.(10);
    unit.shield = (unit.shield || 0) + 30;
  } else if (k === 'caoren' && tickSec > 0 && tickSec % 12 === 0) {
    unit.shield = (unit.shield || 0) + 55;
    unit.shieldTimer = Math.max(unit.shieldTimer || 0, 300);
  } else if (k === 'shen_lvmeng' && tickSec > 0 && tickSec % 10 === 0 && unit.team === 'blue') {
    battle.onHandRefillBoost?.(1300);
    battle.onGoldDelta?.(15);
  } else if (k === 'shen_zhouyu' && tickSec > 0 && tickSec % 10 === 0) {
    const front = getFrontlineEnemies(unit, battle, 200)[0];
    if (front) {
      front.takeDamage(35, battle, 'fire');
      battle.addFloatingText('🔥 琴音', front.x, front.y - 46, '#ea580c', 1.2);
    }
  } else if (k === 'shen_zhugeliang' && tickSec > 0 && tickSec % 11 === 0) {
    unit.shield = (unit.shield || 0) + 60;
    unit.shieldTimer = Math.max(unit.shieldTimer || 0, 240);
  } else if (k === 'daqiao' && tickSec > 0 && tickSec % 12 === 0) {
    const front = getFrontlineEnemies(unit, battle, 240)[0];
    if (front && cleanHeroKey(front.type) !== 'luxun') {
      battle.triggerJudgment(
        front,
        '国色',
        (c) => c.suit !== '♥',
        (card, ok) => {
          if (ok && !front.isDead) front.applyStun?.(90, battle);
        },
        { desiredPass: true, team: unit.team }
      );
    }
  } else if (k === 'menghuo' && tickSec > 0 && tickSec % 10 === 0 && unit.hp < unit.maxHp) {
    unit.hp = Math.min(unit.maxHp, unit.hp + 45);
  } else if (k === 'lvmeng' && tickSec > 0 && tickSec % 12 === 0) {
    unit.shield = (unit.shield || 0) + 40;
  } else if (k === 'luxun' && tickSec > 0 && tickSec % 11 === 0 && unit.team === 'blue') {
    battle.onHandRefillBoost?.(800);
  } else if (k === 'sunce' && !unit._hunziDone && unit.hp > 0 && unit.hp <= unit.maxHp * 0.35) {
    unit._hunziDone = true;
    unit.atk = Math.round(unit.atk * 1.18);
    unit.shield = (unit.shield || 0) + 90;
    battle.addFloatingText('🔥 魂姿觉醒', unit.x, unit.y - 58, '#ef4444', 1.4);
  } else if (k === 'jiangwei' && !unit._zhijiDone && unit.hp > 0 && unit.hp <= unit.maxHp * 0.35) {
    unit._zhijiDone = true;
    unit.hp = Math.min(unit.maxHp, unit.hp + 120);
    battle.onHandRefillBoost?.(1400);
    battle.addFloatingText('⚔️ 志继觉醒', unit.x, unit.y - 58, '#0284c7', 1.4);
  } else if (k === 'sunjian' && tickSec > 0 && tickSec % 11 === 0 && unit.hp < unit.maxHp * 0.7) {
    unit.addRage?.(12);
    unit.shield = (unit.shield || 0) + 35;
  }
}

// 普攻被动钩子
export function onSgsUnitAttack(attacker, target, battle, damage) {
  if (!attacker || !attacker.isHero) return { bonusDamage: 0, extraHits: 0, pierceBonus: 0 };
  const k = cleanHeroKey(attacker.type);
  let bonusDamage = 0;
  let extraHits = 0;
  let pierceBonus = 0;

  if (k === 'guanyu') pierceBonus += 0.35;
  else if (k === 'shen_guanyu') pierceBonus += 0.65;
  else if (k === 'zhangfei' && (attacker.lifetime || 0) % 3 === 0) extraHits += 1;
  else if (k === 'xuchu') bonusDamage += Math.round(damage * 0.25);
  else if (k === 'lvbu' || k === 'shen_lvbu') pierceBonus += 0.25;
  else if (k === 'huangzhong') pierceBonus += 0.4;
  else if (k === 'weiyan' && !target.isDead && Math.abs(target.x - attacker.x) < 100) {
    attacker.hp = Math.min(attacker.maxHp, attacker.hp + Math.min(28, Math.round(damage * 0.22)));
  } else if (k === 'machao' && ((battle.battleDurationFrames || 0) - (attacker._lastTieqiFrame || -9999) >= 300)) {
    attacker._lastTieqiFrame = battle.battleDurationFrames || 0;
    battle.triggerJudgment(
      attacker,
      '铁骑',
      (c) => c.isRed,
      (card, ok) => {
        if (ok && target && !target.isDead) {
          target.takeDamage(Math.round(attacker.atk * 0.5), battle, 'true_damage');
          battle.addFloatingText('🐎 铁骑必中', target.x, target.y - 52, '#dc2626', 1.2);
        }
      },
      { desiredPass: true, team: attacker.team }
    );
  } else if (k === 'ganning' && target.shield > 0) {
    target.shield = 0;
    battle.addFloatingText('🛡️ 奇袭破盾', target.x, target.y - 46, '#0891b2', 1.2);
  } else if (k === 'xuhuang' && !target.isDead) {
    target.duanliangTimer = Math.max(target.duanliangTimer || 0, 180);
  } else if (k === 'zhangliao' && attacker.team === 'blue' && ((battle.battleDurationFrames || 0) - (attacker._lastTuxiFrame || -9999) >= 420)) {
    attacker._lastTuxiFrame = battle.battleDurationFrames || 0;
    battle.onGoldDelta?.(15);
    battle.addFloatingText('⚡ 突袭 +15🪙', attacker.x, attacker.y - 48, '#2563eb', 1.1);
  } else if (k === 'zhurong' && !target.isDead && ((battle.battleDurationFrames || 0) - (attacker._lastLierenFrame || -9999) >= 360)) {
    attacker._lastLierenFrame = battle.battleDurationFrames || 0;
    bonusDamage += 22;
    battle.onGoldDelta?.(10);
  } else if (k === 'jiaxu') {
    bonusDamage += 12;
  }

  return { bonusDamage, extraHits, pierceBonus };
}

// 受击被动与判定钩子
export function onSgsUnitDamaged(unit, attacker, battle, finalDmg, attackType) {
  if (!unit || !unit.isHero || unit.isDead) return { negated: false, modifiedDmg: finalDmg };
  if (attackType === 'reflect' || attackType === 'chain_sgs' || attackType === 'shared') {
    return { negated: false, modifiedDmg: finalDmg };
  }
  const k = cleanHeroKey(unit.type);
  const now = battle.battleDurationFrames || 0;
  let modifiedDmg = finalDmg;

  // 贾诩【帷幕】免疫非普攻锦囊伤
  if (k === 'jiaxu' && (attackType === 'bomb' || attackType === 'lightning')) {
    modifiedDmg = Math.max(2, Math.round(modifiedDmg * 0.45));
  }

  // 卧龙诸葛亮【八阵】判定减免
  if (k === 'wolong_zhugeliang' && attackType === 'arrow' && (now - (unit._lastBazhenFrame || -9999) >= 240)) {
    unit._lastBazhenFrame = now;
    battle.triggerJudgment(
      unit,
      '八阵',
      (c) => c.isRed,
      (card, ok) => {
        if (ok && !unit.isDead) {
          unit.shield = (unit.shield || 0) + 45;
          battle.addFloatingText('☯ 八阵化解', unit.x, unit.y - 52, '#10b981', 1.2);
        }
      },
      { desiredPass: true, team: unit.team }
    );
  }

  // 夏侯惇【刚烈】受击翻牌反震
  if (k === 'xiahoudun' && attacker && !attacker.isDead && (now - (unit._lastGanglieFrame || -9999) >= 300)) {
    unit._lastGanglieFrame = now;
    battle.triggerJudgment(
      unit,
      '刚烈',
      (c) => c.suit !== '♥',
      (card, ok) => {
        if (ok && !attacker.isDead) {
          attacker.takeDamage(55, battle, 'reflect');
          battle.addFloatingText('👁️ 刚烈 -55', attacker.x, attacker.y - 52, '#1d4ed8', 1.3);
        }
      },
      { desiredPass: true, team: unit.team }
    );
  }

  // 张角【雷击】受击翻牌落雷
  if (k === 'zhangjiao' && attacker && !attacker.isDead && (now - (unit._lastLeijiFrame || -9999) >= 360)) {
    unit._lastLeijiFrame = now;
    battle.triggerJudgment(
      unit,
      '雷击',
      (c) => c.suit === '♠' || !c.isRed,
      (card, ok) => {
        if (ok && !attacker.isDead) {
          attacker.takeDamage(75, battle, 'lightning');
          battle.addFloatingText('⚡ 雷击 -75', attacker.x, attacker.y - 54, '#eab308', 1.4);
        }
      },
      { desiredPass: true, team: unit.team }
    );
  }

  // 郭嘉【遗计】/ 荀彧【节命】受击加速手牌补牌
  if ((k === 'guojia' || k === 'xunyu') && unit.team === 'blue' && (now - (unit._lastCardBoostFrame || -9999) >= 240)) {
    unit._lastCardBoostFrame = now;
    battle.onHandRefillBoost?.(850);
  }

  // 曹操【奸雄】/ 司马懿【反馈】受击少量回铜/回怒
  if (k === 'caocao' && unit.team === 'blue' && (now - (unit._lastJianxiongFrame || -9999) >= 240)) {
    unit._lastJianxiongFrame = now;
    unit.addRage?.(8);
    battle.onGoldDelta?.(10);
  }
  if (k === 'simayi' && unit.team === 'blue' && (now - (unit._lastFankuiFrame || -9999) >= 240)) {
    unit._lastFankuiFrame = now;
    unit.addRage?.(6);
  }

  // 小乔【天香】概率转移伤害给近处敌军
  if (k === 'xiaoqiao' && (now - (unit._lastTianxiangFrame || -9999) >= 360)) {
    const enemy = getEnemies(unit, battle).find(e => !e.isDead && Math.abs(e.x - unit.x) <= 220);
    if (enemy) {
      unit._lastTianxiangFrame = now;
      const bounce = Math.round(modifiedDmg * 0.5);
      modifiedDmg = Math.max(2, modifiedDmg - bounce);
      enemy.takeDamage(bounce, battle, 'reflect');
      battle.addFloatingText('🌺 天香转移', unit.x, unit.y - 50, '#0ea5e9', 1.2);
    }
  }

  return { negated: false, modifiedDmg };
}

// 濒死被动：周泰【不屈】、庞统【涅槃】
export function trySgsCheatDeath(unit, battle) {
  if (!unit.isHero) return false;
  const k = cleanHeroKey(unit.type);
  if (k === 'zhoutai' && !unit._buquUsed) {
    unit._buquUsed = true;
    unit.hp = Math.round(unit.maxHp * 0.25);
    unit.invulnerableTimer = 120;
    battle.addFloatingText('🛡️ 【不屈】死战', unit.x, unit.y - 58, '#b45309', 1.6);
    return true;
  }
  if (k === 'pangtong' && !unit._niepanUsed) {
    unit._niepanUsed = true;
    unit.hp = Math.round(unit.maxHp * 0.6);
    unit.invulnerableTimer = 90;
    battle.addFloatingText('🔥 【涅槃】重生', unit.x, unit.y - 58, '#7c3aed', 1.6);
    return true;
  }
  return false;
}

// 阵亡被动：神关羽【武魂】复仇判定
export function onSgsUnitDeath(unit, attacker, battle) {
  if (!unit || !unit.isHero) return;
  const k = cleanHeroKey(unit.type);
  if (k === 'shen_guanyu' && attacker && !attacker.isDead) {
    battle.triggerJudgment(
      attacker,
      '武魂',
      (c) => c.suit !== '♥',
      (card, ok) => {
        if (ok && !attacker.isDead) {
          attacker.takeDamage(260, battle, 'true_damage');
          battle.addFloatingText('✨ 武魂复仇 -260', attacker.x, attacker.y - 60, '#d97706', 1.7);
        }
      },
      { desiredPass: true, team: unit.team }
    );
  }
}
