import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';
import * as SkeletonUtils from './vendor/SkeletonUtils.js';

// ================= .glb 精细模型注册与预加载 =================
const KAYKIT_URLS = {
  Knight: 'assets/models/kaykit/Knight.glb',
  Barbarian: 'assets/models/kaykit/Barbarian.glb',
  Mage: 'assets/models/kaykit/Mage.glb',
  Rogue: 'assets/models/kaykit/Rogue.glb',
  Rogue_Hooded: 'assets/models/kaykit/Rogue_Hooded.glb'
};

const customGlbRegistry = new Map();
const glbCache = new Map();     // key -> { scene, animations, height, minY }
const glbLoading = new Map();   // key -> Promise
let sharedGltfLoader = null;
let kaykitPreloadPromise = null;

function getLoader() {
  if (!sharedGltfLoader) sharedGltfLoader = new GLTFLoader();
  return sharedGltfLoader;
}

export function registerTavernGlbModel(heroId, url) {
  if (!heroId || !url) return;
  customGlbRegistry.set(heroId, url);
  glbCache.delete(`custom:${heroId}`);
}

export function preloadTavernGlbModels(urlMap = {}) {
  Object.entries(urlMap).forEach(([heroId, url]) => registerTavernGlbModel(heroId, url));
  return Promise.all(Object.keys(urlMap).map(id => _loadTemplate(`custom:${id}`, customGlbRegistry.get(id))));
}

export function preloadKayKitPack() {
  if (kaykitPreloadPromise) return kaykitPreloadPromise;
  kaykitPreloadPromise = Promise.all(
    Object.entries(KAYKIT_URLS).map(([name, url]) => _loadTemplate(`kaykit:${name}`, url))
  );
  return kaykitPreloadPromise;
}

export function isKayKitLoaded() {
  return Object.keys(KAYKIT_URLS).every(name => glbCache.has(`kaykit:${name}`));
}

export function getKayKitLoadedCount() {
  return Object.keys(KAYKIT_URLS).filter(name => glbCache.has(`kaykit:${name}`)).length;
}

function _loadTemplate(cacheKey, url) {
  if (!url) return Promise.resolve(null);
  if (glbCache.has(cacheKey)) return Promise.resolve(glbCache.get(cacheKey));
  if (glbLoading.has(cacheKey)) return glbLoading.get(cacheKey);

  const p = new Promise((resolve) => {
    getLoader().load(
      url,
      (gltf) => {
        const scene = gltf?.scene;
        if (!scene) { glbLoading.delete(cacheKey); resolve(null); return; }
        // 统一测量静止姿态包围盒高度（用主身体部位避免隐藏武器撑大包围盒）
        scene.updateMatrixWorld(true);
        const box = new THREE.Box3();
        let foundBody = false;
        scene.traverse((child) => {
          if (!child.isMesh) return;
          child.castShadow = true;
          child.receiveShadow = true;
          if (/body|head|leg|arm/i.test(child.name)) {
            box.expandByObject(child);
            foundBody = true;
          }
        });
        if (!foundBody) box.setFromObject(scene);
        const size = new THREE.Vector3();
        box.getSize(size);
        const tpl = {
          scene,
          animations: gltf.animations || [],
          height: Math.max(0.5, size.y),
          minY: Number.isFinite(box.min.y) ? box.min.y : 0
        };
        glbCache.set(cacheKey, tpl);
        glbLoading.delete(cacheKey);
        resolve(tpl);
      },
      undefined,
      () => {
        glbLoading.delete(cacheKey);
        resolve(null);
      }
    );
  });
  glbLoading.set(cacheKey, p);
  return p;
}

// ================= 势力配色与角色武器配装映射 =================
const CAMP_COLORS = {
  wei: { ring: 0x3b82f6, accent: 0x60a5fa },
  shu: { ring: 0x22c55e, accent: 0x4ade80 },
  wu:  { ring: 0xef4444, accent: 0xf87171 },
  qun: { ring: 0xd6c29f, accent: 0xe7d9be },
  god: { ring: 0xf59e0b, accent: 0xfde047 }
};

export function resolveKayKitLoadout(unit) {
  const id = unit.heroId || '';
  const role = unit.role || 'huwei';
  const tier = Number(unit.tier) || (unit.isTroop ? 1 : 3);
  const isTroop = Boolean(unit.isTroop);

  // 女将：无兜帽游侠（双刀舞姬或强弩女将）
  if (['sunshangxiang', 'huangyueying', 'zhurong'].includes(id)) {
    return { archetype: 'Rogue', right: '2H_Crossbow', left: null, cape: true, attackClip: '1H_Ranged_Shoot' };
  }
  if (['diaochan', 'daqiao', 'xiaoqiao', 'zhenji', 'caiwenji'].includes(id)) {
    return { archetype: 'Rogue', right: 'Knife', left: 'Knife_Offhand', cape: true, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }

  // 传奇重斧猛将（吕布/张飞/孟获/董卓/颜良/文丑）
  if (['lvbu', 'shen_lvbu', 'zhangfei', 'menghuo', 'dongzhuo', 'yanliang', 'wenchou'].includes(id)) {
    return { archetype: 'Barbarian', right: '2H_Axe', left: null, hat: true, cape: true, attackClip: '2H_Melee_Attack_Spin' };
  }
  // 双斧狂战
  if (['dianwei', 'xuchu', 'corps_danyang'].includes(id)) {
    return { archetype: 'Barbarian', right: '1H_Axe', left: '1H_Axe_Offhand', hat: true, cape: !isTroop || tier >= 2, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }
  // 理财辎重兵（举酒杯+圆盾）
  if (id === 'troop_zizhong') {
    return { archetype: 'Barbarian', right: 'Mug', left: 'Barbarian_Round_Shield', hat: false, cape: false, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }
  // 斧盾步卒
  if (['troop_huangjin', 'troop_shizhang', 'corps_qingzhou', 'troop_minbing'].includes(id)) {
    return { archetype: 'Barbarian', right: '1H_Axe', left: 'Barbarian_Round_Shield', hat: tier >= 2, cape: tier >= 2, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }

  // 谋士大军师（双手法杖 + 翻开典籍）
  if (['zhugeliang', 'wolong_zhugeliang', 'shen_zhugeliang', 'simayi', 'shen_simayi', 'pangtong', 'zhouyu'].includes(id)) {
    return { archetype: 'Mage', right: '2H_Staff', left: 'Spellbook_open', hat: true, cape: true, attackClip: 'Spellcast_Shoot' };
  }
  if (['huatuo', 'guojia', 'xunyu', 'jiaxu', 'lusu', 'luxun', 'troop_yiguan', 'corps_muliao'].includes(id) || role === 'moushi') {
    if (id === 'troop_huoyou') {
      return { archetype: 'Rogue_Hooded', right: 'Throwable', left: null, cape: false, attackClip: '1H_Ranged_Shoot' };
    }
    return { archetype: 'Mage', right: '1H_Wand', left: 'Spellbook', hat: !isTroop, cape: !isTroop || tier >= 2, attackClip: 'Spellcast_Shoot' };
  }

  // 远程神射 / 斥候轻骑（兜帽游侠）
  if (['corps_wudang', 'huangzhong', 'taishici', 'xiahouyuan'].includes(id)) {
    return { archetype: 'Rogue_Hooded', right: '2H_Crossbow', left: null, cape: true, attackClip: '1H_Ranged_Shoot' };
  }
  if (id === 'troop_gongshou') {
    return { archetype: 'Rogue_Hooded', right: '1H_Crossbow', left: null, cape: false, attackClip: '1H_Ranged_Shoot' };
  }
  if (id === 'troop_huoyou') {
    return { archetype: 'Rogue_Hooded', right: 'Throwable', left: null, cape: false, attackClip: '1H_Ranged_Shoot' };
  }
  if (['troop_qingqi', 'ganning'].includes(id)) {
    return { archetype: 'Rogue_Hooded', right: 'Knife', left: 'Knife_Offhand', cape: !isTroop, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }
  if (role === 'shenshe') {
    return { archetype: 'Rogue_Hooded', right: '2H_Crossbow', left: null, cape: !isTroop || tier >= 2, attackClip: '1H_Ranged_Shoot' };
  }

  // 骑士系（重剑传奇 / 双剑刘备 / 盾剑虎卫）
  if (['guanyu', 'shen_guanyu', 'zhaoyun', 'shen_zhaoyun', 'machao', 'zhangliao', 'sunce'].includes(id)) {
    return { archetype: 'Knight', right: '2H_Sword', left: null, helmet: true, cape: true, attackClip: '2H_Melee_Attack_Spin' };
  }
  if (id === 'liubei') {
    return { archetype: 'Knight', right: '1H_Sword', left: '1H_Sword_Offhand', helmet: false, cape: true, attackClip: '1H_Melee_Attack_Slice_Diagonal' };
  }
  if (['corps_tengjia', 'corps_hubao', 'caocao', 'shen_caocao', 'sunquan'].includes(id)) {
    return {
      archetype: 'Knight',
      right: '1H_Sword',
      left: id === 'caocao' || id === 'shen_caocao' || id === 'sunquan' ? 'Badge_Shield' : 'Spike_Shield',
      helmet: true,
      cape: true,
      attackClip: '1H_Melee_Attack_Slice_Diagonal'
    };
  }
  if (role === 'xiaoqi') {
    return { archetype: 'Knight', right: '2H_Sword', left: null, helmet: true, cape: !isTroop || tier >= 2, attackClip: '2H_Melee_Attack_Spin' };
  }
  if (role === 'fuzuo') {
    return { archetype: 'Mage', right: '1H_Wand', left: 'Spellbook', hat: !isTroop, cape: !isTroop, attackClip: 'Spellcast_Shoot' };
  }

  return {
    archetype: 'Knight',
    right: '1H_Sword',
    left: 'Rectangle_Shield',
    helmet: true,
    cape: !isTroop || tier >= 2,
    attackClip: '1H_Melee_Attack_Slice_Diagonal'
  };
}

// 关键步骤：先隐藏 handslot.l / handslot.r 内所有默认重叠武器，再精确亮出当前配装
function _applyLoadout(scene, loadout) {
  scene.traverse((obj) => {
    if (obj.name === 'handslot.l') {
      obj.children.forEach((c) => {
        c.visible = Boolean(loadout.left && c.name === loadout.left);
      });
    } else if (obj.name === 'handslot.r') {
      obj.children.forEach((c) => {
        c.visible = Boolean(loadout.right && c.name === loadout.right);
      });
    } else if (obj.name === 'Knight_Helmet') {
      obj.visible = loadout.helmet !== false;
    } else if (obj.name === 'Barbarian_Hat' || obj.name === 'Mage_Hat') {
      obj.visible = loadout.hat !== false;
    } else if (obj.name.endsWith('_Cape')) {
      obj.visible = Boolean(loadout.cape);
    }
  });
}

// ================= 共享几何体缓存与底座 =================
const geoCache = new Map();
function g(key, factory) {
  if (!geoCache.has(key)) geoCache.set(key, factory());
  return geoCache.get(key);
}

const matCache = new Map();
function sharedMat(key, factory) {
  if (!matCache.has(key)) matCache.set(key, factory());
  return matCache.get(key);
}

function getBaseMats() {
  return {
    obsidian: sharedMat('obsidian', () => new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.42, metalness: 0.55 })),
    bronze: sharedMat('bronze', () => new THREE.MeshStandardMaterial({ color: 0xb88b4a, roughness: 0.34, metalness: 0.82 })),
    gold: sharedMat('gold', () => new THREE.MeshStandardMaterial({ color: 0xe6bc62, roughness: 0.24, metalness: 0.90 })),
    glowBlade: sharedMat('glowBlade', () => new THREE.MeshStandardMaterial({
      color: 0xfff3c4, emissive: 0xf59e0b, emissiveIntensity: 0.9, roughness: 0.2, metalness: 0.85
    }))
  };
}

function buildPedestal(unit, campCfg, baseMats) {
  const ped = new THREE.Group();
  const baseMesh = new THREE.Mesh(g('pedBase', () => new THREE.CylinderGeometry(0.47, 0.53, 0.12, 8)), unit.star >= 2 ? baseMats.bronze : baseMats.obsidian);
  baseMesh.position.y = 0.06;
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  ped.add(baseMesh);

  const rimMesh = new THREE.Mesh(g('pedRim', () => new THREE.CylinderGeometry(0.44, 0.46, 0.045, 8)), unit.star >= 2 ? baseMats.gold : baseMats.bronze);
  rimMesh.position.y = 0.142;
  rimMesh.receiveShadow = true;
  ped.add(rimMesh);

  const topMesh = new THREE.Mesh(g('pedTop', () => new THREE.CylinderGeometry(0.40, 0.42, 0.036, 16)), baseMats.obsidian);
  topMesh.position.y = 0.172;
  topMesh.receiveShadow = true;
  ped.add(topMesh);

  const ringColor = unit.star >= 3 ? 0xfef08a : (unit.star === 2 ? 0xfbbf24 : campCfg.ring);
  const ringMat = new THREE.MeshStandardMaterial({
    color: ringColor,
    emissive: ringColor,
    emissiveIntensity: unit.star >= 2 ? 1.4 : 0.9,
    roughness: 0.22,
    metalness: 0.4
  });
  const ring = new THREE.Mesh(g('pedGlowRing', () => new THREE.TorusGeometry(0.48, 0.024, 8, 24)), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.125;
  ped.add(ring);

  let starRing = null;
  if (unit.star >= 2) {
    starRing = new THREE.Group();
    starRing.position.y = 0.22;
    const orbit = new THREE.Mesh(g('starOrbit', () => new THREE.TorusGeometry(0.55, 0.015, 6, 32)), ringMat);
    orbit.rotation.x = Math.PI / 2;
    starRing.add(orbit);
    const gemGeo = g('starGem', () => new THREE.OctahedronGeometry(0.055, 0));
    for (let i = 0; i < unit.star; i++) {
      const ang = (i / unit.star) * Math.PI * 2;
      const gem = new THREE.Mesh(gemGeo, baseMats.glowBlade);
      gem.position.set(Math.cos(ang) * 0.55, 0.02, Math.sin(ang) * 0.55);
      starRing.add(gem);
    }
    ped.add(starRing);
  }

  return { group: ped, topY: 0.19, starRing };
}

function _mountSkinnedTemplate(handle, tpl, unit, loadout, applyLoadoutFlag = true) {
  const cloned = SkeletonUtils.clone(tpl.scene);
  const tier = Number(unit.tier) || (unit.isTroop ? 1 : 3);
  const targetHeight = unit.isTroop ? 1.18 : (tier >= 5 ? 1.44 : 1.32);
  const scale = targetHeight / Math.max(0.4, tpl.height);
  cloned.scale.setScalar(scale);
  cloned.position.set(0, -tpl.minY * scale, 0);

  if (applyLoadoutFlag) {
    _applyLoadout(cloned, loadout);
  }

  // 每单位克隆轻量材质实例（共享 atlas texture 零显存膨胀）以支持独立受击闪白
  const materials = [];
  cloned.traverse((child) => {
    if (!child.isMesh) return;
    child.castShadow = true;
    child.receiveShadow = true;
    if (child.material) {
      const srcMat = Array.isArray(child.material) ? child.material[0] : child.material;
      const mat = srcMat.clone();
      if (mat.emissive) mat.emissive.setHex(0x000000);
      mat.emissiveIntensity = 0;
      child.material = mat;
      materials.push(mat);
    }
  });

  // 清除占位体并挂载正式骨骼角色
  while (handle.modelHolder.children.length > 0) {
    handle.modelHolder.remove(handle.modelHolder.children[0]);
  }
  handle.modelHolder.add(cloned);
  handle.materials = materials;
  handle.isKayKitLoaded = true;

  // 绑定 AnimationMixer 骨骼动画
  if (tpl.animations && tpl.animations.length > 0) {
    const mixer = new THREE.AnimationMixer(cloned);
    const actions = {};
    const mapClip = (alias, clipName) => {
      const clip = THREE.AnimationClip.findByName(tpl.animations, clipName);
      if (!clip) return;
      const act = mixer.clipAction(clip);
      actions[alias] = act;
      if (alias === 'attack' || alias === 'hit' || alias === 'death' || alias === 'cheer') {
        act.setLoop(THREE.LoopOnce, 1);
        act.clampWhenFinished = alias === 'death';
      }
    };
    mapClip('idle', 'Idle');
    mapClip('run', 'Running_A');
    mapClip('attack', loadout?.attackClip || '1H_Melee_Attack_Slice_Diagonal');
    mapClip('hit', 'Hit_A');
    mapClip('death', 'Death_A');
    mapClip('cheer', 'Cheer');

    if (actions.idle) {
      actions.idle.reset().play();
      actions.idle.time = Math.random() * Math.max(0.1, actions.idle.getClip().duration);
    }
    handle.mixer = mixer;
    handle.actions = actions;
    handle.currentAnim = 'idle';
    handle.attackLockTimer = 0;
  }
}

function _playAnim(handle, name, opts = {}) {
  if (!handle.mixer || !handle.actions) return;
  const next = handle.actions[name];
  if (!next) return;
  const { fade = 0.14, timeScale = 1.0, forceRestart = false } = opts;
  if (handle.currentAnim === name && !forceRestart) return;

  const prev = handle.actions[handle.currentAnim];
  next.enabled = true;
  next.setEffectiveTimeScale(timeScale);
  next.setEffectiveWeight(1);
  if (forceRestart || name === 'attack' || name === 'death' || name === 'hit') {
    next.reset();
  }
  if (prev && prev !== next) {
    prev.fadeOut(fade);
  }
  next.fadeIn(fade).play();
  handle.currentAnim = name;
}

// ================= 对外构建接口 =================
export function buildTavernUnitMesh(unit, isRed = false) {
  const heroId = unit.heroId || 'troop_daodun';
  const campCfg = CAMP_COLORS[unit.camp] || CAMP_COLORS.qun;
  const baseMats = getBaseMats();
  const isGod = unit.camp === 'god' || (unit.tier || 0) >= 5;
  const loadout = resolveKayKitLoadout(unit);

  const root = new THREE.Group();
  const starScale = unit.star >= 3 ? 1.24 : (unit.star === 2 ? 1.12 : 1.0);
  root.scale.setScalar(starScale);

  // 1. 底座
  const ped = buildPedestal(unit, campCfg, baseMats);
  root.add(ped.group);

  // 2. 轻透圣盾护罩 + 金色赤道细环
  let shieldDome = null;
  if (unit.hasShield) {
    shieldDome = new THREE.Mesh(
      g('shieldDome', () => new THREE.SphereGeometry(0.64, 18, 14)),
      sharedMat('shieldDomeMat', () => new THREE.MeshStandardMaterial({
        color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35,
        transparent: true, opacity: 0.13, roughness: 0.10, metalness: 0.25, depthWrite: false
      }))
    );
    shieldDome.position.y = 0.78;
    const eqRing = new THREE.Mesh(
      g('shieldEqRing', () => new THREE.TorusGeometry(0.65, 0.016, 6, 32)),
      sharedMat('shieldEqMat', () => new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.72 }))
    );
    eqRing.rotation.x = Math.PI / 2;
    const tiltRing = eqRing.clone();
    tiltRing.rotation.x = Math.PI * 0.34;
    tiltRing.rotation.y = 0.45;
    shieldDome.add(eqRing, tiltRing);
    root.add(shieldDome);
  }

  // 3. 神将 / 诸葛亮金色背光轮
  let halo = null;
  if (isGod || heroId === 'zhugeliang' || heroId === 'shen_zhugeliang') {
    halo = new THREE.Group();
    halo.position.set(0, 0.96, -0.34);
    const hRing = new THREE.Mesh(
      g('haloRing', () => new THREE.TorusGeometry(0.38, 0.022, 6, 24)),
      sharedMat('haloMat', () => new THREE.MeshStandardMaterial({
        color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4, roughness: 0.2, metalness: 0.8
      }))
    );
    halo.add(hRing);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(g('haloTick', () => new THREE.BoxGeometry(0.026, 0.10, 0.015)), baseMats.glowBlade);
      tick.position.set(Math.cos(a) * 0.44, Math.sin(a) * 0.44, 0);
      tick.rotation.z = a + Math.PI / 2;
      halo.add(tick);
    }
    root.add(halo);
  }

  const modelHolder = new THREE.Group();
  modelHolder.position.y = ped.topY;
  root.add(modelHolder);

  const handle = {
    root,
    modelHolder,
    bodyGroup: modelHolder,
    shieldDome,
    halo,
    starRing: ped.starRing,
    materials: [],
    mixer: null,
    actions: null,
    currentAnim: 'idle',
    attackLockTimer: 0,
    hitFlashTimer: 0,
    deathPlayed: false,
    deathElapsed: 0,
    isKayKitLoaded: false,
    isMounted: false,
    isRed,
    loadout,
    phase: Math.random() * Math.PI * 2
  };

  // 4. 优先挂载外部自定义三国 .glb，其次使用已缓存的 CC0 KayKit .glb
  const customKey = `custom:${heroId}`;
  const kaykitKey = `kaykit:${loadout.archetype}`;

  if (customGlbRegistry.has(heroId)) {
    const cached = glbCache.get(customKey);
    if (cached) {
      _mountSkinnedTemplate(handle, cached, unit, loadout, false);
    } else {
      _loadTemplate(customKey, customGlbRegistry.get(heroId)).then((tpl) => {
        if (tpl && modelHolder.parent) _mountSkinnedTemplate(handle, tpl, unit, loadout, false);
      });
    }
  } else {
    const cached = glbCache.get(kaykitKey);
    if (cached) {
      _mountSkinnedTemplate(handle, cached, unit, loadout, true);
    } else {
      // 极短加载期轻量底座光柱占位，就绪即无感替换为完整 KayKit 骨骼角色
      const stub = new THREE.Mesh(
        g('stubGeo', () => new THREE.CylinderGeometry(0.18, 0.24, 0.72, 10)),
        sharedMat('stubMat', () => new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, transparent: true, opacity: 0.55 }))
      );
      stub.position.y = 0.36;
      modelHolder.add(stub);
      _loadTemplate(kaykitKey, KAYKIT_URLS[loadout.archetype]).then((tpl) => {
        if (tpl && modelHolder.parent) _mountSkinnedTemplate(handle, tpl, unit, loadout, true);
      });
    }
  }

  return handle;
}

// ================= 每帧骨骼动画与底座特效驱动 =================
export function animateTavernUnitMesh(handle, opts, time, dt) {
  if (!handle) return;
  const {
    moving = false,
    attackTriggered = false,
    recoil = 0,
    selected = false,
    alive = true,
    hasShield = false
  } = opts || {};
  const ph = time + (handle.phase || 0);

  if (handle.mixer) {
    handle.mixer.update(dt);

    if (!alive) {
      if (!handle.deathPlayed) {
        handle.deathPlayed = true;
        handle.deathElapsed = 0;
        _playAnim(handle, 'death', { fade: 0.08, timeScale: 1.25, forceRestart: true });
      }
      handle.deathElapsed += dt;
      // 倒地播完后轻微保留片刻再隐藏
      handle.root.visible = handle.deathElapsed < 1.05;
    } else {
      handle.root.visible = true;
      handle.deathPlayed = false;
      handle.deathElapsed = 0;

      if (handle.attackLockTimer > 0) {
        handle.attackLockTimer = Math.max(0, handle.attackLockTimer - dt);
      }

      if (attackTriggered || (recoil > 0.82 && handle.attackLockTimer <= 0)) {
        _playAnim(handle, 'attack', { fade: 0.08, timeScale: 1.45, forceRestart: true });
        handle.attackLockTimer = 0.42;
      } else if (handle.attackLockTimer <= 0) {
        if (moving) {
          _playAnim(handle, 'run', { fade: 0.14, timeScale: 1.25 });
        } else {
          _playAnim(handle, 'idle', { fade: 0.16, timeScale: 1.0 });
        }
      }
    }
  } else {
    handle.root.visible = Boolean(alive);
  }

  // 星环 / 背光轮 / 圣盾旋转
  if (handle.starRing) handle.starRing.rotation.y += dt * 1.4;
  if (handle.halo) handle.halo.rotation.z += dt * 0.9;
  if (handle.shieldDome) {
    handle.shieldDome.visible = Boolean(hasShield) && Boolean(alive);
    handle.shieldDome.rotation.y += dt * 0.95;
    handle.shieldDome.rotation.x = Math.sin(ph * 1.4) * 0.06;
  }

  // 选中轻抬悬浮
  const targetRootY = (selected && alive) ? 0.34 + Math.sin(ph * 5.0) * 0.05 : 0;
  handle.root.position.y += (targetRootY - handle.root.position.y) * Math.min(1, dt * 14);

  // 受击高光闪白
  if (handle.hitFlashTimer > 0) {
    handle.hitFlashTimer = Math.max(0, handle.hitFlashTimer - dt);
    const k = Math.min(1, handle.hitFlashTimer * 6.5);
    handle.materials.forEach((m) => {
      if (m.emissive) {
        m.emissive.setHex(0xffeedd);
        m.emissiveIntensity = k * 0.72;
      }
    });
  } else {
    handle.materials.forEach((m) => {
      if (m.emissive && m.emissiveIntensity > 0) {
        m.emissiveIntensity = 0;
      }
    });
  }
}

export function disposeTavernUnitMesh(handle) {
  if (!handle) return;
  if (handle.mixer) {
    handle.mixer.stopAllAction();
    handle.mixer = null;
  }
  handle.materials.forEach((m) => m.dispose?.());
  handle.materials = [];
}
