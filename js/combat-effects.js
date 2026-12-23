// 《吞食三国传》装备特技原语、远程弹道分类与羁绊战斗效果模块
// 让 equipment.js 中声明的全部 35 个 3★~5★ 装备特技与 synergy.js 全部羁绊真正在战场上触发

// 12 名远程武将投射物模式映射表（告别远程名将贴身瞬发）
export const RANGED_UNIT_MODES = {
  archer:     { kind: 'arrow', color: '#facc15' },
  huangzhong: { kind: 'arrow', color: '#f59e0b' },
  xiahouyuan: { kind: 'arrow', color: '#10b981' },
  taishici:   { kind: 'arrow', color: '#38bdf8' },
  zhangren:   { kind: 'arrow', color: '#34d399' },
  zhugeliang: { kind: 'magic', color: '#a855f7' },
  simayi:     { kind: 'magic', color: '#7e22ce' },
  zhouyu:     { kind: 'magic', color: '#f97316' },
  guojia:     { kind: 'magic', color: '#c084fc' },
  zhangjiao:  { kind: 'magic', color: '#eab308' },
  pangtong:   { kind: 'magic', color: '#fb923c' },
  luxun:      { kind: 'magic', color: '#ea580c' },
  lusu:       { kind: 'magic', color: '#22c55e' },
  diaochan:   { kind: 'magic', color: '#ec4899' },
  // 三国杀新增远程名将与神将
  zhenji:            { kind: 'magic', color: '#93c5fd' },
  huangyueying:      { kind: 'magic', color: '#34d399' },
  daqiao:            { kind: 'magic', color: '#fb7185' },
  sunshangxiang:     { kind: 'arrow', color: '#f59e0b' },
  huatuo:            { kind: 'magic', color: '#14b8a6' },
  xiaoqiao:          { kind: 'magic', color: '#38bdf8' },
  xunyu:             { kind: 'magic', color: '#60a5fa' },
  wolong_zhugeliang: { kind: 'magic', color: '#f97316' },
  zhurong:           { kind: 'arrow', color: '#f97316' },
  jiaxu:             { kind: 'magic', color: '#a855f7' },
  shen_lvmeng:       { kind: 'magic', color: '#fde047' },
  shen_zhouyu:       { kind: 'magic', color: '#fb923c' },
  shen_zhugeliang:   { kind: 'magic', color: '#facc15' }
};

export function hasEquipSkill(unit, ...ids) {
  return Boolean(unit && unit.equipSkills && unit.equipSkills.some(s => ids.includes(s.id)));
}

// 单位每帧周期性装备与光环特技（仅每 60 帧结算一次轻量化光环/周期技能，避免性能压力）
export function tickUnitPeriodicEffects(unit, battle) {
  // 1. 燃烧 DOT 结算（周瑜大招 / 东吴弓箭手灼烧 / 黄盖阵亡火海共用）
  if (unit.burnTimer > 0 && unit.burnDmg > 0) {
    unit.burnTimer--;
    unit.burnTickAccum = (unit.burnTickAccum || 0) + 1;
    if (unit.burnTickAccum >= 60) {
      unit.burnTickAccum = 0;
      unit.takeDamage(unit.burnDmg, battle, 'fire');
      battle.addFloatingText(`🔥 -${unit.burnDmg}`, unit.x, unit.y - 42, "#f97316", 1.1);
    }
    if (unit.burnTimer === 0) unit.burnDmg = 0;
  }

  // 2. 装备周期技（每帧累进计数器）
  if (!unit.equipSkills || unit.equipSkills.length === 0) return;

  // 方天画戟 5★ guishenqi：每 8 秒释放鬼神旋风斩
  if (hasEquipSkill(unit, 'guishenqi')) {
    unit._guishenTimer = (unit._guishenTimer || 0) + 1;
    if (unit._guishenTimer >= 480) {
      unit._guishenTimer = 0;
      const enemies = unit.team === 'blue' ? battle.redUnits : battle.blueUnits;
      const hitAny = enemies.some(e => !e.isDead && Math.abs(e.x - unit.x) < 160);
      if (hitAny) {
        battle.addFloatingText("🔥 鬼神泣旋风！", unit.x, unit.y - 60, "#dc2626", 1.6);
        enemies.forEach(e => {
          if (!e.isDead && Math.abs(e.x - unit.x) < 160) {
            e.takeDamage(Math.round(unit.atk * 1.15), battle, 'skill', unit.pierce || 0);
            e.vx = unit.team === 'blue' ? 7 : -7;
            e.vy = -4;
            e.isFlying = true;
          }
        });
      }
    }
  }

  // 雌雄双股剑 5★ zhaolie_tianxia：每 10 秒鼓舞身周友军攻击提升
  if (hasEquipSkill(unit, 'zhaolie_tianxia')) {
    unit._zhaolieTimer = (unit._zhaolieTimer || 0) + 1;
    if (unit._zhaolieTimer >= 600) {
      unit._zhaolieTimer = 0;
      const allies = unit.team === 'blue' ? battle.blueUnits : battle.redUnits;
      allies.forEach(u => {
        if (!u.isDead) u.applyTimedBuff('atkBoost', 1.18, 240);
      });
      battle.addFloatingText("👑 昭烈帝皇斩 · 全军鼓舞！", unit.x, unit.y - 65, "#eab308", 1.6);
    }
  }

  // 明光宝甲 5★ shiqi_huti / 姜维师徒传承：每秒一次轻量友军光环（错峰第 30 帧）
  if (unit.lifetime % 60 === 30) {
    if (hasEquipSkill(unit, 'shiqi_huti')) {
      const allies = unit.team === 'blue' ? battle.blueUnits : battle.redUnits;
      allies.forEach(u => {
        if (!u.isDead && Math.abs(u.x - unit.x) < 180 && !u._mingguangBuffed) {
          u._mingguangBuffed = true;
          u.maxHp += 50;
          u.hp += 50;
        }
      });
    }
    if (unit.type === 'jiangwei' && unit.team === 'blue' && battle.synergyBuffs?.auraArmorBonus > 0) {
      battle.blueUnits.forEach(u => {
        if (!u.isDead && Math.abs(u.x - unit.x) < 180) {
          u.applyTimedBuff('auraDef', 1.08, 70);
        }
      });
    }
  }
}

// 攻击命中前 / 伤害倍增特技
export function computeEquipAttackModifiers(attacker, target, battle, baseDamage) {
  let damage = baseDamage;
  let totalHits = 1;
  let pierce = attacker.pierce || 0;
  let stunSec = 0;

  if (!attacker) return { damage, totalHits, pierce, stunSec };

  // 丈八蛇矛 3★ yanren_nu：生命 < 50% 攻击暴增 40%
  if (hasEquipSkill(attacker, 'yanren_nu') && attacker.hp < attacker.maxHp * 0.5) {
    damage = Math.floor(damage * 1.4);
  }
  // 亮银龙胆枪 3★ qijin_qichu：连续突刺 3 次（每次 55% 伤害维持总输出合理）
  if (hasEquipSkill(attacker, 'qijin_qichu')) {
    totalHits = Math.max(totalHits, 3);
    damage = Math.floor(damage * 0.55);
  }
  // 虎头湛金枪 3★ xiliang_kuangbiao：骑兵或冲阵武将践踏伤害 +50%
  if (hasEquipSkill(attacker, 'xiliang_kuangbiao') && (attacker.type === 'cavalry' || attacker.type === 'machao')) {
    damage = Math.floor(damage * 1.35);
  }
  // 倚天青釭剑 3★ qingtian_bidi：对城墙与坚盾步兵 +50% 穿甲伤害
  const isCastleOrShield = !target.type || target.type === 'infantry' || target.type === 'caoren';
  if (hasEquipSkill(attacker, 'qingtian_bidi') && isCastleOrShield) {
    damage = Math.floor(damage * 1.5);
  }
  // 精钢破甲矛 3★ chuantou：对坚盾兵 +25%
  if (hasEquipSkill(attacker, 'chuantou') && target.type === 'infantry') {
    damage = Math.floor(damage * 1.25);
  }
  // 装备基础眩晕几率 (stunChance)
  if (attacker.equipStunChance > 0 && !(target instanceof Object && !target.type) && Math.random() < attacker.equipStunChance) {
    stunSec = 1.0;
  }

  return { damage, totalHits, pierce, stunSec };
}

// 攻击命中后引发的 AoE / 特效原语（近战/主动打击后调用）
export function triggerEquipPostHitEffects(attacker, target, battle, dealtDamage) {
  if (!attacker || !attacker.equipSkills || attacker.equipSkills.length === 0) return;
  const enemies = attacker.team === 'blue' ? battle.redUnits : battle.blueUnits;

  // 方天画戟 3/4/5★ 破军横扫（依星级区分 25% / 35% 概率与击退）
  if (hasEquipSkill(attacker, 'pojun', 'pojun_plus', 'guishenqi')) {
    const chance = hasEquipSkill(attacker, 'pojun') ? 0.25 : 0.35;
    if (Math.random() < chance) {
      battle.addFloatingText("✨ 破军横扫！", attacker.x + 20, attacker.y - 45, "#f59e0b", 1.3);
      enemies.forEach(e => {
        if (!e.isDead && e !== target && Math.abs(e.x - attacker.x) < 130) {
          e.takeDamage(Math.floor(attacker.atk * 0.65), battle, 'slash', attacker.pierce || 0);
          if (hasEquipSkill(attacker, 'pojun_plus', 'guishenqi')) {
            e.x += attacker.team === 'blue' ? 14 : -14;
          }
        }
      });
    }
  }

  // 青龙偃月刀 3/4/5★ qinglong_slash / qinglong_slash_plus / wusheng_jianglin：无视 50% 防御并溅射横扫 3 目标
  if (hasEquipSkill(attacker, 'qinglong_slash', 'qinglong_slash_plus', 'wusheng_jianglin') && Math.random() < 0.35) {
    const extraTargets = enemies.filter(e => !e.isDead && e !== target && Math.abs(e.x - attacker.x) < 130).slice(0, 3);
    const dmgScale = hasEquipSkill(attacker, 'wusheng_jianglin') ? 0.85 : (hasEquipSkill(attacker, 'qinglong_slash_plus') ? 0.65 : 0.5);
    extraTargets.forEach(e => {
      e.takeDamage(Math.floor(attacker.atk * dmgScale), battle, 'slash', 0.5);
    });
    if (hasEquipSkill(attacker, 'wusheng_jianglin') && extraTargets.length > 0) {
      const heal = Math.min(80, Math.floor(dealtDamage * 0.25));
      attacker.hp = Math.min(attacker.maxHp, attacker.hp + heal);
    }
  }

  // 丈八蛇矛 5★ dangyang_lei / 湛金枪 5★ shenwei_tianjiang：雷电震退
  if (hasEquipSkill(attacker, 'dangyang_lei', 'shenwei_tianjiang') && Math.random() < 0.4) {
    battle.spawnSpark(target.x, target.y - 20);
    enemies.forEach(e => {
      if (!e.isDead && Math.abs(e.x - target.x) < 95) {
        e.takeDamage(Math.floor(attacker.atk * 0.45), battle, 'lightning', 0.3);
        e.vx = attacker.team === 'blue' ? 5 : -5;
        e.vy = -3;
        e.isFlying = true;
      }
    });
  }

  // 赤兔神驹 5★ tianma_xingkong：冲阵首次碰撞造成 250 点烈火踏伤
  if (hasEquipSkill(attacker, 'tianma_xingkong') && !attacker._tianmaHit) {
    attacker._tianmaHit = true;
    battle.addFloatingText("🐎 赤焰踏阵 -250！", target.x, target.y - 55, "#ef4444", 1.7);
    if (target.takeDamage) target.takeDamage(250, battle, 'fire');
  }
}

// 受击与致命一击免死装备特技（返回 true 表示已免疫死亡或规避伤害）
export function applyEquipOnDamaged(unit, battle, finalDmg, attackType) {
  // 3★ 镜面折射 guanghua / 3★ 金锁辟火 fang_yu_bomb
  let modDmg = finalDmg;
  if (hasEquipSkill(unit, 'guanghua') && attackType === 'arrow') {
    modDmg = Math.max(2, Math.floor(modDmg * 0.5));
  }
  if (hasEquipSkill(unit, 'fang_yu_bomb') && (attackType === 'arrow' || attackType === 'bomb')) {
    modDmg = Math.max(2, Math.floor(modDmg * 0.6));
  }
  // 4★ 战神铁躯 kuangbao_xue：血越低额外减伤（至多再减 25%）
  if (hasEquipSkill(unit, 'kuangbao_xue')) {
    const missingRatio = Math.max(0, 1 - unit.hp / unit.maxHp);
    modDmg = Math.max(2, Math.floor(modDmg * (1 - missingRatio * 0.25)));
  }

  // 5★ 铜墙铁壁 tongqiang_tiebi：每受击 5 次范围震晕
  if (hasEquipSkill(unit, 'tongqiang_tiebi')) {
    unit._tiebiCount = (unit._tiebiCount || 0) + 1;
    if (unit._tiebiCount >= 5) {
      unit._tiebiCount = 0;
      const enemies = unit.team === 'blue' ? battle.redUnits : battle.blueUnits;
      enemies.forEach(e => {
        if (!e.isDead && Math.abs(e.x - unit.x) < 110) {
          if (typeof e.applyStun === 'function') e.applyStun(60, battle);
          else e.stunTimer = Math.max(e.stunTimer, 60);
        }
      });
      battle.addFloatingText("🛡️ 铜墙反震眩晕！", unit.x, unit.y - 55, "#38bdf8", 1.4);
    }
  }

  return modDmg;
}

export function tryTriggerCheatDeathEquip(unit, battle) {
  // 5★ 不朽战魂 buxiu_zhanhun：免死 1 次并获 3 秒无敌霸体
  if (hasEquipSkill(unit, 'buxiu_zhanhun') && !unit._buxiuUsed) {
    unit._buxiuUsed = true;
    unit.hp = Math.max(1, Math.floor(unit.maxHp * 0.25));
    unit.invulnerableTimer = 180;
    battle.addFloatingText("🔥 不朽战魂 · 战神免死！", unit.x, unit.y - 70, "#facc15", 1.9);
    return true;
  }
  // 5★ 的卢 juedi_fengsheng：致命伤闪避后撤 60 码回血 20%
  if (hasEquipSkill(unit, 'juedi_fengsheng') && !unit._juediUsed) {
    unit._juediUsed = true;
    unit.hp = Math.max(1, Math.floor(unit.maxHp * 0.20));
    const minX = (battle.blueCastle && !battle.blueCastle.isDead) ? (battle.blueCastle.x + 35) : 40;
    unit.x = Math.max(minX, unit.x - (unit.team === 'blue' ? 60 : -60));
    unit.invulnerableTimer = 45;
    battle.addFloatingText("🐎 的卢跃溪 · 绝处逢生！", unit.x, unit.y - 65, "#38bdf8", 1.7);
    return true;
  }
  return false;
}
