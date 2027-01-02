import * as THREE from './vendor/three.module.min.js';
import { GLTFLoader } from './vendor/GLTFLoader.js';

// ================= .glb 精细模型热替换槽位 =================
const glbRegistry = new Map();
const glbTemplateCache = new Map();
const glbLoadingMap = new Map();
let sharedGltfLoader = null;

export function registerTavernGlbModel(heroId, url) {
  if (!heroId || !url) return;
  glbRegistry.set(heroId, url);
  glbTemplateCache.delete(heroId);
}

export function preloadTavernGlbModels(urlMap = {}) {
  Object.entries(urlMap).forEach(([heroId, url]) => registerTavernGlbModel(heroId, url));
  return Promise.all(Object.keys(urlMap).map(id => _loadGlbTemplate(id)));
}

function _loadGlbTemplate(heroId) {
  const url = glbRegistry.get(heroId);
  if (!url) return Promise.resolve(null);
  if (glbTemplateCache.has(heroId)) return Promise.resolve(glbTemplateCache.get(heroId));
  if (glbLoadingMap.has(heroId)) return glbLoadingMap.get(heroId);
  if (!sharedGltfLoader) sharedGltfLoader = new GLTFLoader();

  const p = new Promise((resolve) => {
    sharedGltfLoader.load(
      url,
      (gltf) => {
        const scene = gltf?.scene;
        if (!scene) { glbLoadingMap.delete(heroId); resolve(null); return; }
        // 统一归一化到标准棋子高度 ~1.45 世界单位，脚底贴合 y=0
        const box = new THREE.Box3().setFromObject(scene);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);
        const scale = 1.45 / Math.max(0.01, size.y);
        scene.scale.setScalar(scale);
        scene.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
        scene.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        glbTemplateCache.set(heroId, scene);
        glbLoadingMap.delete(heroId);
        resolve(scene);
      },
      undefined,
      () => {
        glbLoadingMap.delete(heroId);
        resolve(null);
      }
    );
  });
  glbLoadingMap.set(heroId, p);
  return p;
}

// ================= 势力与名将视觉配置 =================
const CAMP_COLORS = {
  wei: { primary: 0x2563eb, dark: 0x172554, trim: 0x93c5fd, ring: 0x3b82f6, cape: 0x1d4ed8 },
  shu: { primary: 0x16a34a, dark: 0x143322, trim: 0x86efac, ring: 0x22c55e, cape: 0x15803d },
  wu:  { primary: 0xc22727, dark: 0x3b1114, trim: 0xfca5a5, ring: 0xef4444, cape: 0x991b1b },
  qun: { primary: 0x8a7558, dark: 0x2b241d, trim: 0xe6d4b5, ring: 0xd6c29f, cape: 0x574836 },
  god: { primary: 0xd97706, dark: 0x2c1b06, trim: 0xfde68a, ring: 0xf59e0b, cape: 0x7c2d12 }
};

const MOUNTED_HEROES = new Set([
  'lvbu', 'shen_lvbu', 'guanyu', 'shen_guanyu', 'zhaoyun', 'shen_zhaoyun',
  'caocao', 'shen_caocao', 'machao', 'zhangliao', 'sunce', 'xiahouyuan',
  'xiahoudun', 'wenchou', 'yanliang', 'corps_hubao', 'corps_danyang', 'troop_qingqi'
]);

const FEMALE_HEROES = new Set([
  'diaochan', 'daqiao', 'xiaoqiao', 'zhenji', 'sunshangxiang', 'huangyueying', 'zhurong', 'caiwenji'
]);

const LONG_BEARD_HEROES = new Set([
  'guanyu', 'shen_guanyu', 'huangzhong', 'simayi', 'shen_simayi', 'liubei', 'caocao', 'shen_caocao', 'yuanshao', 'dongzhuo'
]);

// ================= 共享几何体缓存（避免内存泄漏） =================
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

function makeTube(key, points, radius, tubularSegments = 16, radialSegments = 8) {
  return g(key, () => {
    const curve = new THREE.CatmullRomCurve3(points.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    return new THREE.TubeGeometry(curve, tubularSegments, radius, radialSegments, false);
  });
}

// 共享金属/皮革/皮肤 PBR 材质
function getBaseMats() {
  return {
    obsidian: sharedMat('obsidian', () => new THREE.MeshStandardMaterial({ color: 0x161a24, roughness: 0.42, metalness: 0.55 })),
    bronze: sharedMat('bronze', () => new THREE.MeshStandardMaterial({ color: 0xb88b4a, roughness: 0.34, metalness: 0.82 })),
    gold: sharedMat('gold', () => new THREE.MeshStandardMaterial({ color: 0xe6bc62, roughness: 0.24, metalness: 0.90 })),
    steel: sharedMat('steel', () => new THREE.MeshStandardMaterial({ color: 0xd0d8e4, roughness: 0.22, metalness: 0.92 })),
    darkIron: sharedMat('darkIron', () => new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.38, metalness: 0.84 })),
    wood: sharedMat('wood', () => new THREE.MeshStandardMaterial({ color: 0x5c3d24, roughness: 0.78, metalness: 0.08 })),
    leather: sharedMat('leather', () => new THREE.MeshStandardMaterial({ color: 0x3b281c, roughness: 0.72, metalness: 0.12 })),
    skinStd: sharedMat('skinStd', () => new THREE.MeshStandardMaterial({ color: 0xe8c19e, roughness: 0.62, metalness: 0.04 })),
    skinRed: sharedMat('skinRed', () => new THREE.MeshStandardMaterial({ color: 0xbe3d32, roughness: 0.56, metalness: 0.05 })),
    skinDark: sharedMat('skinDark', () => new THREE.MeshStandardMaterial({ color: 0x9b6b4f, roughness: 0.64, metalness: 0.04 })),
    skinFair: sharedMat('skinFair', () => new THREE.MeshStandardMaterial({ color: 0xf4dac6, roughness: 0.58, metalness: 0.03 })),
    hairBlack: sharedMat('hairBlack', () => new THREE.MeshStandardMaterial({ color: 0x17171a, roughness: 0.72, metalness: 0.12 })),
    crimson: sharedMat('crimson', () => new THREE.MeshStandardMaterial({ color: 0xb91c1c, roughness: 0.42, metalness: 0.25 })),
    whiteSilk: sharedMat('whiteSilk', () => new THREE.MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.60, metalness: 0.06 })),
    rattan: sharedMat('rattan', () => new THREE.MeshStandardMaterial({ color: 0x9f7136, roughness: 0.74, metalness: 0.14 })),
    eye: sharedMat('eye', () => new THREE.MeshStandardMaterial({ color: 0x111216, roughness: 0.25, metalness: 0.1 })),
    glowBlade: sharedMat('glowBlade', () => new THREE.MeshStandardMaterial({
      color: 0xfff3c4, emissive: 0xf59e0b, emissiveIntensity: 0.75, roughness: 0.2, metalness: 0.9
    }))
  };
}

function getHorseCoatMat(heroId) {
  if (heroId === 'lvbu' || heroId === 'shen_lvbu' || heroId === 'guanyu' || heroId === 'shen_guanyu') {
    return sharedMat('horseRed', () => new THREE.MeshStandardMaterial({ color: 0x8e2420, roughness: 0.52, metalness: 0.15 }));
  }
  if (heroId === 'zhaoyun' || heroId === 'shen_zhaoyun' || heroId === 'liubei' || heroId === 'machao') {
    return sharedMat('horseWhite', () => new THREE.MeshStandardMaterial({ color: 0xe6e2da, roughness: 0.54, metalness: 0.10 }));
  }
  if (heroId === 'caocao' || heroId === 'shen_caocao' || heroId === 'zhangliao' || heroId === 'corps_hubao') {
    return sharedMat('horseBlack', () => new THREE.MeshStandardMaterial({ color: 0x242830, roughness: 0.48, metalness: 0.22 }));
  }
  return sharedMat('horseBay', () => new THREE.MeshStandardMaterial({ color: 0x6b4426, roughness: 0.58, metalness: 0.10 }));
}

// ================= 八角玄武岩鎏金底座 =================
function buildPedestal(unit, campCfg, baseMats, isMounted) {
  const ped = new THREE.Group();
  const s = isMounted ? 1.12 : 1.0;

  const baseGeo = g('pedBase', () => new THREE.CylinderGeometry(0.46, 0.52, 0.13, 8));
  const baseMesh = new THREE.Mesh(baseGeo, unit.star >= 2 ? baseMats.bronze : baseMats.obsidian);
  baseMesh.position.y = 0.065;
  baseMesh.scale.set(s, 1, s);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  ped.add(baseMesh);

  const rimGeo = g('pedRim', () => new THREE.CylinderGeometry(0.43, 0.45, 0.05, 8));
  const rimMesh = new THREE.Mesh(rimGeo, unit.star >= 2 ? baseMats.gold : baseMats.bronze);
  rimMesh.position.y = 0.155;
  rimMesh.scale.set(s, 1, s);
  rimMesh.receiveShadow = true;
  ped.add(rimMesh);

  const topGeo = g('pedTop', () => new THREE.CylinderGeometry(0.39, 0.41, 0.04, 16));
  const topMesh = new THREE.Mesh(topGeo, baseMats.obsidian);
  topMesh.position.y = 0.185;
  topMesh.scale.set(s, 1, s);
  topMesh.receiveShadow = true;
  ped.add(topMesh);

  // 势力发光环
  const ringColor = unit.star >= 3 ? 0xfef08a : (unit.star === 2 ? 0xfbbf24 : campCfg.ring);
  const ringMat = new THREE.MeshStandardMaterial({
    color: ringColor,
    emissive: ringColor,
    emissiveIntensity: unit.star >= 2 ? 1.35 : 0.85,
    roughness: 0.2,
    metalness: 0.4
  });
  const ringGeo = g('pedGlowRing', () => new THREE.TorusGeometry(0.47, 0.024, 8, 24));
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.135;
  ring.scale.set(s, s, 1);
  ped.add(ring);

  // 2★/3★ 金星环绕光环
  let starRing = null;
  if (unit.star >= 2) {
    starRing = new THREE.Group();
    starRing.position.y = 0.24;
    const orbitGeo = g('starOrbit', () => new THREE.TorusGeometry(0.54 * s, 0.015, 6, 32));
    const orbit = new THREE.Mesh(orbitGeo, ringMat);
    orbit.rotation.x = Math.PI / 2;
    starRing.add(orbit);

    const gemGeo = g('starGem', () => new THREE.OctahedronGeometry(0.055, 0));
    for (let i = 0; i < unit.star; i++) {
      const ang = (i / unit.star) * Math.PI * 2;
      const gem = new THREE.Mesh(gemGeo, baseMats.glowBlade);
      gem.position.set(Math.cos(ang) * 0.54 * s, 0.02, Math.sin(ang) * 0.54 * s);
      starRing.add(gem);
    }
    ped.add(starRing);
  }

  return { group: ped, topY: 0.205, starRing, ringMat };
}

// ================= 精细 3D 战马建模（四肢可动） =================
function buildWarhorse(heroId, campCfg, baseMats, armorMat) {
  const horse = new THREE.Group();
  const coatMat = getHorseCoatMat(heroId);

  // 躯干
  const torso = new THREE.Mesh(g('horseTorso', () => new THREE.CapsuleGeometry(0.18, 0.44, 6, 12)), coatMat);
  torso.rotation.x = Math.PI / 2;
  torso.position.set(0, 0.44, 0.0);
  torso.castShadow = true;
  horse.add(torso);

  // 战马马甲/马鞍布（势力色 + 金边）
  const saddleCloth = new THREE.Mesh(g('horseCloth', () => new THREE.BoxGeometry(0.39, 0.22, 0.36)), armorMat);
  saddleCloth.position.set(0, 0.47, -0.02);
  saddleCloth.castShadow = true;
  horse.add(saddleCloth);

  const trimStrip = new THREE.Mesh(g('horseClothTrim', () => new THREE.BoxGeometry(0.41, 0.035, 0.38)), baseMats.gold);
  trimStrip.position.set(0, 0.37, -0.02);
  horse.add(trimStrip);

  // 胸前护甲（当胸金铠）
  const chestPlate = new THREE.Mesh(g('horseChest', () => new THREE.SphereGeometry(0.175, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.65)), baseMats.bronze);
  chestPlate.rotation.x = Math.PI * 0.48;
  chestPlate.position.set(0, 0.45, 0.25);
  chestPlate.castShadow = true;
  horse.add(chestPlate);

  // 鞍座
  const saddle = new THREE.Mesh(g('horseSaddle', () => new THREE.BoxGeometry(0.24, 0.07, 0.22)), baseMats.leather);
  saddle.position.set(0, 0.60, -0.03);
  horse.add(saddle);

  // 昂扬马颈
  const neck = new THREE.Mesh(g('horseNeck', () => new THREE.CylinderGeometry(0.085, 0.135, 0.36, 10)), coatMat);
  neck.position.set(0, 0.63, 0.29);
  neck.rotation.x = Math.PI * 0.22;
  neck.castShadow = true;
  horse.add(neck);

  // 鬃毛脊线
  const mane = new THREE.Mesh(g('horseMane', () => new THREE.BoxGeometry(0.035, 0.30, 0.08)), baseMats.hairBlack);
  mane.position.set(0, 0.65, 0.21);
  mane.rotation.x = Math.PI * 0.22;
  horse.add(mane);

  // 马首 + 吻部 + 双耳 + 额甲
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.78, 0.40);
  headGroup.rotation.x = 0.28;
  const skull = new THREE.Mesh(g('horseSkull', () => new THREE.BoxGeometry(0.13, 0.14, 0.22)), coatMat);
  skull.castShadow = true;
  headGroup.add(skull);

  const muzzle = new THREE.Mesh(g('horseMuzzle', () => new THREE.BoxGeometry(0.10, 0.10, 0.13)), coatMat);
  muzzle.position.set(0, -0.02, 0.15);
  headGroup.add(muzzle);

  const chamfron = new THREE.Mesh(g('horseChamfron', () => new THREE.BoxGeometry(0.06, 0.10, 0.18)), baseMats.gold);
  chamfron.position.set(0, 0.045, 0.06);
  headGroup.add(chamfron);

  const earGeo = g('horseEar', () => new THREE.ConeGeometry(0.025, 0.07, 6));
  const earL = new THREE.Mesh(earGeo, coatMat);
  earL.position.set(0.042, 0.10, -0.06);
  const earR = earL.clone();
  earR.position.x = -0.042;
  headGroup.add(earL, earR);
  horse.add(headGroup);

  // 飘扬马尾
  const tailGeo = makeTube('horseTail', [[0, 0.49, -0.32], [0, 0.42, -0.44], [0, 0.24, -0.48]], 0.042, 10, 6);
  const tail = new THREE.Mesh(tailGeo, baseMats.hairBlack);
  tail.castShadow = true;
  horse.add(tail);

  // 四条可动马腿
  const legUpperGeo = g('horseLegU', () => new THREE.CylinderGeometry(0.048, 0.036, 0.34, 8));
  const hoofGeo = g('horseHoof', () => new THREE.CylinderGeometry(0.038, 0.046, 0.06, 8));
  const legPositions = [
    [-0.11, 0.34, 0.20],  // 前右
    [0.11, 0.34, 0.20],   // 前左
    [-0.11, 0.34, -0.20], // 后右
    [0.11, 0.34, -0.20]   // 后左
  ];
  const horseLegs = legPositions.map(([x, y, z]) => {
    const pivot = new THREE.Group();
    pivot.position.set(x, y, z);
    const leg = new THREE.Mesh(legUpperGeo, coatMat);
    leg.position.y = -0.17;
    leg.castShadow = true;
    pivot.add(leg);
    const hoof = new THREE.Mesh(hoofGeo, baseMats.darkIron);
    hoof.position.y = -0.32;
    pivot.add(hoof);
    horse.add(pivot);
    return pivot;
  });

  return { group: horse, horseLegs, saddleY: 0.56 };
}

// ================= 武将武器库（辨识度极高的剪影） =================
function buildWeaponAndOffhand(unit, rightArm, leftArm, baseMats, armorMat, campCfg) {
  const id = unit.heroId || '';
  const role = unit.role || 'huwei';
  const isGod = unit.camp === 'god' || unit.tier >= 5;
  const bladeMat = isGod ? baseMats.glowBlade : baseMats.steel;
  let weaponMesh = null;

  if (id === 'guanyu' || id === 'shen_guanyu') {
    // 青龙偃月刀
    const w = new THREE.Group();
    const pole = new THREE.Mesh(g('poleLong', () => new THREE.CylinderGeometry(0.022, 0.022, 1.38, 8)), sharedMat('jadePole', () => new THREE.MeshStandardMaterial({ color: 0x165b33, roughness: 0.38, metalness: 0.45 })));
    pole.position.set(0, 0.22, 0.08);
    w.add(pole);
    const collar = new THREE.Mesh(g('guanCollar', () => new THREE.CylinderGeometry(0.045, 0.032, 0.09, 8)), baseMats.gold);
    collar.position.set(0, 0.68, 0.08);
    w.add(collar);
    const blade = new THREE.Mesh(makeTube('guanBlade', [[0, 0.70, 0.08], [0, 0.88, 0.17], [0, 1.06, 0.13], [0, 1.16, 0.02]], 0.045, 12, 6), bladeMat);
    blade.scale.set(0.32, 1, 1.18);
    blade.castShadow = true;
    w.add(blade);
    w.position.set(0, -0.18, 0.14);
    w.rotation.x = Math.PI * 0.22;
    rightArm.add(w);
    weaponMesh = w;
  } else if (id === 'lvbu' || id === 'shen_lvbu') {
    // 方天画戟
    const w = new THREE.Group();
    const pole = new THREE.Mesh(g('poleHalberd', () => new THREE.CylinderGeometry(0.022, 0.022, 1.48, 8)), baseMats.obsidian);
    pole.position.set(0, 0.26, 0.08);
    w.add(pole);
    const spear = new THREE.Mesh(g('halberdTip', () => new THREE.ConeGeometry(0.048, 0.34, 6)), baseMats.glowBlade);
    spear.position.set(0, 1.14, 0.08);
    w.add(spear);
    const cresL = new THREE.Mesh(makeTube('halberdCres', [[0, 0.86, 0.08], [0, 0.90, 0.22], [0, 1.06, 0.24]], 0.03, 10, 6), baseMats.crimson);
    cresL.scale.set(0.35, 1, 1);
    const cresR = cresL.clone();
    cresR.rotation.y = Math.PI;
    cresR.position.z = 0.16;
    const tassel = new THREE.Mesh(g('tassel', () => new THREE.ConeGeometry(0.055, 0.18, 8)), baseMats.crimson);
    tassel.rotation.x = Math.PI;
    tassel.position.set(0, 0.78, 0.08);
    w.add(cresL, cresR, tassel);
    w.position.set(0, -0.18, 0.15);
    w.rotation.x = Math.PI * 0.22;
    rightArm.add(w);
    weaponMesh = w;
  } else if (id === 'zhaoyun' || id === 'shen_zhaoyun' || id === 'machao') {
    // 龙胆亮银枪
    const w = new THREE.Group();
    const pole = new THREE.Mesh(g('poleSpear', () => new THREE.CylinderGeometry(0.02, 0.02, 1.44, 8)), baseMats.steel);
    pole.position.set(0, 0.25, 0.08);
    w.add(pole);
    const tip = new THREE.Mesh(g('spearTip', () => new THREE.ConeGeometry(0.045, 0.32, 6)), bladeMat);
    tip.position.set(0, 1.08, 0.08);
    w.add(tip);
    const tassel = new THREE.Mesh(g('spearTassel', () => new THREE.ConeGeometry(0.05, 0.16, 8)), baseMats.whiteSilk);
    tassel.rotation.x = Math.PI;
    tassel.position.set(0, 0.86, 0.08);
    w.add(tassel);
    w.position.set(0, -0.16, 0.16);
    w.rotation.x = Math.PI * 0.34;
    rightArm.add(w);
    weaponMesh = w;
  } else if (id === 'zhangfei') {
    // 丈八蛇矛
    const w = new THREE.Group();
    const pole = new THREE.Mesh(g('poleSnake', () => new THREE.CylinderGeometry(0.024, 0.024, 1.32, 8)), baseMats.darkIron);
    pole.position.set(0, 0.20, 0.08);
    w.add(pole);
    const snake = new THREE.Mesh(makeTube('snakeBlade', [[0, 0.78, 0.08], [0.045, 0.90, 0.08], [-0.045, 1.02, 0.08], [0, 1.18, 0.08]], 0.028, 14, 6), baseMats.steel);
    w.add(snake);
    w.position.set(0, -0.16, 0.15);
    w.rotation.x = Math.PI * 0.26;
    rightArm.add(w);
    weaponMesh = w;
  } else if (id === 'zhugeliang' || id === 'wolong_zhugeliang' || id === 'shen_zhugeliang' || role === 'moushi') {
    // 白羽扇
    const fan = new THREE.Group();
    const handle = new THREE.Mesh(g('fanHandle', () => new THREE.CylinderGeometry(0.016, 0.016, 0.26, 6)), baseMats.gold);
    fan.add(handle);
    const featherGeo = g('fanBlade', () => new THREE.BoxGeometry(0.075, 0.28, 0.016));
    for (let i = -2; i <= 2; i++) {
      const f = new THREE.Mesh(featherGeo, baseMats.whiteSilk);
      f.position.set(i * 0.042, 0.22 - Math.abs(i) * 0.018, 0);
      f.rotation.z = -i * 0.18;
      fan.add(f);
    }
    fan.position.set(0, -0.12, 0.20);
    fan.rotation.x = Math.PI * 0.28;
    rightArm.add(fan);
    weaponMesh = fan;
  } else if (role === 'shenshe') {
    // 反曲硬弓 + 羽箭
    const bow = new THREE.Group();
    const arc = new THREE.Mesh(makeTube('bowArc', [[0, -0.34, -0.04], [0, -0.18, 0.14], [0, 0, 0.20], [0, 0.18, 0.14], [0, 0.34, -0.04]], 0.022, 14, 6), baseMats.bronze);
    bow.add(arc);
    const stringMesh = new THREE.Mesh(g('bowStr', () => new THREE.CylinderGeometry(0.006, 0.006, 0.66, 4)), baseMats.whiteSilk);
    stringMesh.position.set(0, 0, -0.03);
    bow.add(stringMesh);
    bow.position.set(0, -0.08, 0.22);
    leftArm.add(bow);
    // 右手持箭
    const arrow = new THREE.Mesh(g('arrowShaft', () => new THREE.CylinderGeometry(0.01, 0.01, 0.56, 6)), baseMats.gold);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, -0.12, 0.22);
    rightArm.add(arrow);
    weaponMesh = arrow;
  } else if (id === 'liubei') {
    // 双股剑
    const makeSword = () => {
      const sw = new THREE.Group();
      const guard = new THREE.Mesh(g('swordGuard', () => new THREE.BoxGeometry(0.14, 0.035, 0.05)), baseMats.gold);
      const blade = new THREE.Mesh(g('swordBlade', () => new THREE.BoxGeometry(0.048, 0.56, 0.018)), bladeMat);
      blade.position.y = 0.30;
      sw.add(guard, blade);
      return sw;
    };
    const s1 = makeSword();
    s1.position.set(0, -0.14, 0.16);
    s1.rotation.x = Math.PI * 0.30;
    const s2 = makeSword();
    s2.position.set(0, -0.14, 0.16);
    s2.rotation.x = Math.PI * 0.30;
    rightArm.add(s1);
    leftArm.add(s2);
    weaponMesh = s1;
  } else if (role === 'huwei') {
    // 重型八角盾 + 环首刀
    const dao = new THREE.Group();
    const guard = new THREE.Mesh(g('daoGuard', () => new THREE.BoxGeometry(0.12, 0.03, 0.06)), baseMats.bronze);
    const blade = new THREE.Mesh(g('daoBlade', () => new THREE.BoxGeometry(0.052, 0.52, 0.022)), bladeMat);
    blade.position.y = 0.28;
    blade.castShadow = true;
    dao.add(guard, blade);
    dao.position.set(0, -0.14, 0.16);
    dao.rotation.x = Math.PI * 0.28;
    rightArm.add(dao);
    weaponMesh = dao;

    const shield = new THREE.Group();
    const plate = new THREE.Mesh(g('shieldPlate', () => new THREE.CylinderGeometry(0.24, 0.22, 0.05, 8)), armorMat);
    plate.rotation.x = Math.PI / 2;
    plate.castShadow = true;
    const rim = new THREE.Mesh(g('shieldRim', () => new THREE.TorusGeometry(0.23, 0.024, 6, 8)), baseMats.gold);
    const boss = new THREE.Mesh(g('shieldBoss', () => new THREE.SphereGeometry(0.07, 8, 8)), baseMats.bronze);
    boss.position.z = 0.035;
    shield.add(plate, rim, boss);
    shield.position.set(0.06, -0.08, 0.22);
    shield.rotation.y = 0.35;
    leftArm.add(shield);
  } else {
    // 佩剑 / 礼杖（曹操 / 辅佐 / 骑兵通用）
    const sw = new THREE.Group();
    const guard = new THREE.Mesh(g('genGuard', () => new THREE.BoxGeometry(0.15, 0.04, 0.06)), baseMats.gold);
    const blade = new THREE.Mesh(g('genBlade', () => new THREE.BoxGeometry(0.052, 0.62, 0.02)), bladeMat);
    blade.position.y = 0.33;
    blade.castShadow = true;
    sw.add(guard, blade);
    sw.position.set(0, -0.15, 0.16);
    sw.rotation.x = Math.PI * 0.28;
    rightArm.add(sw);
    weaponMesh = sw;
  }

  return weaponMesh;
}

// ================= 构建完整 3D PBR 棋子（含 .glb 热替换钩子） =================
export function buildTavernUnitMesh(unit, isRed = false) {
  const heroId = unit.heroId || 'troop_daodun';
  const campCfg = CAMP_COLORS[unit.camp] || CAMP_COLORS.qun;
  const baseMats = getBaseMats();
  const isMounted = MOUNTED_HEROES.has(heroId) || unit.role === 'xiaoqi';
  const isFemale = FEMALE_HEROES.has(heroId);
  const isTroop = Boolean(unit.isTroop);
  const isGod = unit.camp === 'god' || unit.tier >= 5;

  const root = new THREE.Group();
  const starScale = unit.star >= 3 ? 1.24 : (unit.star === 2 ? 1.12 : 1.0);
  root.scale.setScalar(starScale);

  // 每单位独立可受击闪光材质
  const primaryColor = heroId === 'corps_tengjia' ? 0x9f7136
    : (heroId === 'corps_hubao' ? 0x262c38 : (isTroop && unit.tier === 1 ? 0x5c6475 : campCfg.primary));
  const armorMat = new THREE.MeshStandardMaterial({
    color: primaryColor,
    roughness: isTroop ? 0.52 : 0.36,
    metalness: unit.role === 'moushi' || isFemale ? 0.18 : 0.58
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: isGod ? 0xfde047 : (unit.tier >= 3 ? 0xd4a853 : 0x9ca3af),
    roughness: 0.28,
    metalness: 0.85
  });
  const capeMat = new THREE.MeshStandardMaterial({
    color: campCfg.cape,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide
  });

  const materials = [armorMat, trimMat, capeMat];

  // 1. 底座
  const ped = buildPedestal(unit, campCfg, baseMats, isMounted);
  root.add(ped.group);

  // 2. 圣盾水晶护罩（轻透流光罩 + 金色赤道细环，清晰透出内部 3D 名将剪影）
  let shieldDome = null;
  if (unit.hasShield) {
    shieldDome = new THREE.Mesh(
      g('shieldDome', () => new THREE.SphereGeometry(0.64, 18, 14)),
      sharedMat('shieldDomeMat', () => new THREE.MeshStandardMaterial({
        color: 0xbae6fd, emissive: 0x38bdf8, emissiveIntensity: 0.35,
        transparent: true, opacity: 0.13, roughness: 0.10, metalness: 0.25, depthWrite: false
      }))
    );
    shieldDome.position.y = isMounted ? 0.90 : 0.74;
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

  // 3. 若已注册外部 .glb 精细模型，优先挂载
  if (glbRegistry.has(heroId)) {
    const glbHolder = new THREE.Group();
    glbHolder.position.y = ped.topY;
    root.add(glbHolder);
    const cached = glbTemplateCache.get(heroId);
    if (cached) {
      glbHolder.add(cached.clone(true));
    } else {
      _loadGlbTemplate(heroId).then((tpl) => {
        if (tpl && glbHolder.parent) glbHolder.add(tpl.clone(true));
      });
    }
    return {
      root, bodyGroup: glbHolder, rightArm: null, leftArm: null, cape: null,
      mount: null, horseLegs: [], shieldDome, halo: null, starRing: ped.starRing,
      weaponMesh: null, materials, hitFlashTimer: 0, baseY: ped.topY, isMounted: false,
      isRed
    };
  }

  // 4. 战马坐骑（骑兵与名将专属）
  let mount = null;
  let horseLegs = [];
  let riderBaseY = ped.topY;
  if (isMounted) {
    const h = buildWarhorse(heroId, campCfg, baseMats, armorMat);
    h.group.position.y = ped.topY - 0.02;
    root.add(h.group);
    mount = h.group;
    horseLegs = h.horseLegs;
    riderBaseY = ped.topY + h.saddleY - 0.04;
  }

  // 5. 武将躯干与装备
  const bodyGroup = new THREE.Group();
  bodyGroup.position.y = riderBaseY;
  const riderScale = isMounted ? 0.88 : 1.0;
  bodyGroup.scale.setScalar(riderScale);
  root.add(bodyGroup);

  // 下摆战裙 / 腿甲
  if (isMounted) {
    const legL = new THREE.Mesh(g('riderLeg', () => new THREE.CylinderGeometry(0.06, 0.048, 0.28, 8)), baseMats.obsidian);
    legL.position.set(0.16, 0.02, 0.02);
    legL.rotation.z = 0.28;
    const legR = legL.clone();
    legR.position.x = -0.16;
    legR.rotation.z = -0.28;
    bodyGroup.add(legL, legR);
  } else {
    const skirtGeo = isFemale
      ? g('skirtSilk', () => new THREE.CylinderGeometry(0.15, 0.29, 0.42, 12))
      : g('skirtArmor', () => new THREE.CylinderGeometry(0.18, 0.26, 0.36, 8));
    const skirt = new THREE.Mesh(skirtGeo, armorMat);
    skirt.position.y = 0.20;
    skirt.castShadow = true;
    skirt.receiveShadow = true;
    bodyGroup.add(skirt);

    const hem = new THREE.Mesh(g('skirtHem', () => new THREE.CylinderGeometry(0.265, 0.275, 0.045, 8)), trimMat);
    hem.position.y = 0.05;
    bodyGroup.add(hem);
  }

  // 胸甲 / 汉服上身
  const chestGeo = isFemale
    ? g('chestFemale', () => new THREE.CylinderGeometry(0.15, 0.13, 0.34, 10))
    : g('chestArmor', () => new THREE.CylinderGeometry(0.21, 0.17, 0.38, 8));
  const chest = new THREE.Mesh(chestGeo, armorMat);
  chest.position.y = isMounted ? 0.26 : 0.50;
  chest.castShadow = true;
  bodyGroup.add(chest);

  const belt = new THREE.Mesh(g('belt', () => new THREE.CylinderGeometry(0.195, 0.195, 0.06, 10)), trimMat);
  belt.position.y = isMounted ? 0.10 : 0.35;
  bodyGroup.add(belt);

  // 护心镜胸章
  const mirror = new THREE.Mesh(g('breastMirror', () => new THREE.SphereGeometry(0.068, 8, 8)), baseMats.gold);
  mirror.scale.set(1, 1, 0.45);
  mirror.position.set(0, isMounted ? 0.30 : 0.54, 0.185);
  bodyGroup.add(mirror);

  // 肩甲
  const shoulderY = isMounted ? 0.40 : 0.64;
  if (!isFemale) {
    const pauldronGeo = g('pauldron', () => new THREE.SphereGeometry(0.115, 8, 8, 0, Math.PI * 2, 0, Math.PI * 0.6));
    const pL = new THREE.Mesh(pauldronGeo, trimMat);
    pL.position.set(0.23, shoulderY + 0.02, 0);
    pL.rotation.z = -0.35;
    const pR = pL.clone();
    pR.position.x = -0.23;
    pR.rotation.z = 0.35;
    bodyGroup.add(pL, pR);
  }

  // 双臂（右臂挂武器，左臂挂盾/弓/双剑）
  const armGeo = g('armCyl', () => new THREE.CylinderGeometry(0.055, 0.048, 0.28, 8));
  const handGeo = g('handSph', () => new THREE.SphereGeometry(0.048, 8, 8));

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.24, shoulderY, 0.02);
  const rLimb = new THREE.Mesh(armGeo, armorMat);
  rLimb.position.y = -0.12;
  rLimb.castShadow = true;
  const rHand = new THREE.Mesh(handGeo, isFemale ? baseMats.skinFair : baseMats.skinStd);
  rHand.position.set(0, -0.25, 0.04);
  rightArm.add(rLimb, rHand);
  bodyGroup.add(rightArm);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.24, shoulderY, 0.02);
  const lLimb = new THREE.Mesh(armGeo, armorMat);
  lLimb.position.y = -0.12;
  lLimb.castShadow = true;
  const lHand = new THREE.Mesh(handGeo, isFemale ? baseMats.skinFair : baseMats.skinStd);
  lHand.position.set(0, -0.25, 0.04);
  leftArm.add(lLimb, lHand);
  bodyGroup.add(leftArm);

  // 头部与面容辨识
  const headY = isMounted ? 0.56 : 0.82;
  const skinMat = (heroId === 'guanyu' || heroId === 'shen_guanyu') ? baseMats.skinRed
    : (heroId === 'zhangfei' ? baseMats.skinDark : (isFemale ? baseMats.skinFair : baseMats.skinStd));
  const head = new THREE.Mesh(g('headSph', () => new THREE.SphereGeometry(0.145, 14, 12)), skinMat);
  head.position.y = headY;
  head.castShadow = true;
  bodyGroup.add(head);

  // 双眼
  const eyeGeo = g('eyeDot', () => new THREE.SphereGeometry(0.017, 6, 6));
  const eyeL = new THREE.Mesh(eyeGeo, baseMats.eye);
  eyeL.position.set(0.052, headY + 0.012, 0.132);
  const eyeR = eyeL.clone();
  eyeR.position.x = -0.052;
  bodyGroup.add(eyeL, eyeR);

  // 胡须特色
  if (heroId === 'guanyu' || heroId === 'shen_guanyu') {
    const beard = new THREE.Mesh(g('guanBeard', () => new THREE.ConeGeometry(0.075, 0.34, 8)), baseMats.hairBlack);
    beard.rotation.x = Math.PI - 0.12;
    beard.position.set(0, headY - 0.20, 0.11);
    bodyGroup.add(beard);
  } else if (heroId === 'zhangfei') {
    const beard = new THREE.Mesh(g('zhangBeard', () => new THREE.BoxGeometry(0.19, 0.16, 0.09)), baseMats.hairBlack);
    beard.position.set(0, headY - 0.09, 0.11);
    bodyGroup.add(beard);
  } else if (LONG_BEARD_HEROES.has(heroId)) {
    const beard = new THREE.Mesh(g('stdBeard', () => new THREE.ConeGeometry(0.048, 0.18, 6)), baseMats.hairBlack);
    beard.rotation.x = Math.PI;
    beard.position.set(0, headY - 0.14, 0.11);
    bodyGroup.add(beard);
  }

  // 头盔 / 冠冕 / 发髻
  if (heroId === 'lvbu' || heroId === 'shen_lvbu') {
    // 紫金冠 + 双翎雉鸡尾
    const crown = new THREE.Mesh(g('lvbuCrown', () => new THREE.CylinderGeometry(0.12, 0.145, 0.12, 8)), baseMats.gold);
    crown.position.y = headY + 0.12;
    bodyGroup.add(crown);
    const plumeL = new THREE.Mesh(makeTube('lvbuPlumeL', [[0.06, 0, -0.02], [0.22, 0.32, -0.22], [0.34, 0.44, -0.58]], 0.018, 14, 6), baseMats.crimson);
    plumeL.position.y = headY + 0.16;
    const plumeR = new THREE.Mesh(makeTube('lvbuPlumeR', [[-0.06, 0, -0.02], [-0.22, 0.32, -0.22], [-0.34, 0.44, -0.58]], 0.018, 14, 6), baseMats.crimson);
    plumeR.position.y = headY + 0.16;
    bodyGroup.add(plumeL, plumeR);
  } else if (heroId === 'zhugeliang' || heroId === 'wolong_zhugeliang' || heroId === 'shen_zhugeliang') {
    // 汉代纶巾
    const cap = new THREE.Mesh(g('zhugeCap', () => new THREE.CylinderGeometry(0.115, 0.148, 0.18, 8)), sharedMat('capBlue', () => new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.1 })));
    cap.position.y = headY + 0.14;
    const capBand = new THREE.Mesh(g('capBand', () => new THREE.TorusGeometry(0.145, 0.018, 6, 16)), baseMats.gold);
    capBand.rotation.x = Math.PI / 2;
    capBand.position.y = headY + 0.07;
    bodyGroup.add(cap, capBand);
  } else if (heroId === 'guanyu' || heroId === 'shen_guanyu') {
    const wrap = new THREE.Mesh(g('guanWrap', () => new THREE.CylinderGeometry(0.138, 0.15, 0.13, 10)), sharedMat('guanGreen', () => new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.58, metalness: 0.15 })));
    wrap.position.y = headY + 0.10;
    const pin = new THREE.Mesh(g('guanPin', () => new THREE.BoxGeometry(0.08, 0.05, 0.03)), baseMats.gold);
    pin.position.set(0, headY + 0.11, 0.14);
    bodyGroup.add(wrap, pin);
  } else if (isFemale) {
    // 鬓发金钗
    const bun = new THREE.Mesh(g('hairBun', () => new THREE.SphereGeometry(0.115, 10, 8)), baseMats.hairBlack);
    bun.position.set(0, headY + 0.10, -0.04);
    const tiara = new THREE.Mesh(g('tiara', () => new THREE.TorusGeometry(0.13, 0.018, 6, 14, Math.PI)), baseMats.gold);
    tiara.position.set(0, headY + 0.11, 0.05);
    tiara.rotation.x = -0.35;
    bodyGroup.add(bun, tiara);
  } else if (heroId === 'corps_tengjia') {
    const helm = new THREE.Mesh(g('rattanHelm', () => new THREE.ConeGeometry(0.19, 0.22, 8)), baseMats.rattan);
    helm.position.y = headY + 0.13;
    bodyGroup.add(helm);
  } else if (isTroop && unit.tier === 1) {
    const helm = new THREE.Mesh(g('troopHelm', () => new THREE.ConeGeometry(0.165, 0.16, 10)), baseMats.darkIron);
    helm.position.y = headY + 0.11;
    const brim = new THREE.Mesh(g('troopBrim', () => new THREE.CylinderGeometry(0.175, 0.185, 0.035, 10)), baseMats.bronze);
    brim.position.y = headY + 0.06;
    bodyGroup.add(helm, brim);
  } else {
    // 将军鎏金冠盔 + 红缨
    const helm = new THREE.Mesh(g('genHelm', () => new THREE.SphereGeometry(0.155, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56)), trimMat);
    helm.position.y = headY + 0.04;
    const spike = new THREE.Mesh(g('helmSpike', () => new THREE.ConeGeometry(0.035, 0.16, 6)), baseMats.gold);
    spike.position.y = headY + 0.22;
    const tuft = new THREE.Mesh(g('helmTuft', () => new THREE.SphereGeometry(0.055, 8, 6)), baseMats.crimson);
    tuft.position.set(0, headY + 0.22, -0.05);
    bodyGroup.add(helm, spike, tuft);
  }

  // 披风（T3~T5 名将及精锐）
  let cape = null;
  if (!isTroop || unit.tier >= 2) {
    cape = new THREE.Group();
    cape.position.set(0, shoulderY + 0.02, -0.17);
    const mantle = new THREE.Mesh(g('capePlane', () => new THREE.BoxGeometry(0.36, 0.54, 0.028)), capeMat);
    mantle.position.set(0, -0.26, -0.04);
    mantle.rotation.x = 0.24;
    mantle.castShadow = true;
    cape.add(mantle);
    bodyGroup.add(cape);
  }

  // 神将 / 诸葛亮背光轮
  let halo = null;
  if (isGod || heroId === 'zhugeliang' || heroId === 'shen_zhugeliang') {
    halo = new THREE.Group();
    halo.position.set(0, headY - 0.12, -0.24);
    const hRing = new THREE.Mesh(
      g('haloRing', () => new THREE.TorusGeometry(0.36, 0.02, 6, 24)),
      sharedMat('haloMat', () => new THREE.MeshStandardMaterial({
        color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 1.4, roughness: 0.2, metalness: 0.8
      }))
    );
    halo.add(hRing);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const tick = new THREE.Mesh(g('haloTick', () => new THREE.BoxGeometry(0.025, 0.09, 0.015)), baseMats.glowBlade);
      tick.position.set(Math.cos(a) * 0.41, Math.sin(a) * 0.41, 0);
      tick.rotation.z = a + Math.PI / 2;
      halo.add(tick);
    }
    bodyGroup.add(halo);
  }

  // 武器与副手
  const weaponMesh = buildWeaponAndOffhand(unit, rightArm, leftArm, baseMats, armorMat, campCfg);

  return {
    root,
    bodyGroup,
    rightArm,
    leftArm,
    cape,
    mount,
    horseLegs,
    shieldDome,
    halo,
    starRing: ped.starRing,
    weaponMesh,
    materials,
    hitFlashTimer: 0,
    baseY: riderBaseY,
    isMounted,
    isRed,
    phase: Math.random() * Math.PI * 2
  };
}

// ================= 每帧 3D 骨骼级程序动画 =================
export function animateTavernUnitMesh(handle, opts, time, dt) {
  if (!handle) return;
  const { moving = false, recoil = 0, selected = false, alive = true, hasShield = false } = opts || {};
  const ph = time + (handle.phase || 0);

  // 呼吸起伏 & 选中浮起
  const breath = Math.sin(ph * 3.1) * 0.022;
  const gallopBob = moving ? Math.abs(Math.sin(ph * 13.5)) * (handle.isMounted ? 0.09 : 0.05) : 0;
  handle.bodyGroup.position.y = handle.baseY + breath + gallopBob;

  if (handle.mount) {
    handle.mount.position.y = 0.185 + (moving ? Math.abs(Math.sin(ph * 13.5)) * 0.065 : Math.sin(ph * 2.2) * 0.012);
    handle.mount.rotation.x = moving ? Math.sin(ph * 13.5) * 0.09 : 0;
  }

  // 四足奔腾
  if (handle.horseLegs && handle.horseLegs.length === 4) {
    const swing = moving ? Math.sin(ph * 14.0) * 0.58 : 0;
    handle.horseLegs[0].rotation.x = swing;
    handle.horseLegs[1].rotation.x = -swing;
    handle.horseLegs[2].rotation.x = -swing * 0.9;
    handle.horseLegs[3].rotation.x = swing * 0.9;
  }

  // 披风飘动
  if (handle.cape) {
    handle.cape.rotation.x = (moving ? 0.42 : 0.12) + Math.sin(ph * 4.4) * 0.10;
  }

  // 挥砍 / 出招动作
  if (handle.rightArm) {
    if (recoil > 0.02) {
      handle.rightArm.rotation.x = -0.95 * Math.sin(recoil * Math.PI);
    } else {
      handle.rightArm.rotation.x = Math.sin(ph * 2.6) * 0.06;
    }
  }
  if (handle.leftArm && moving) {
    handle.leftArm.rotation.x = Math.sin(ph * 10.0) * 0.22;
  } else if (handle.leftArm) {
    handle.leftArm.rotation.x = -Math.sin(ph * 2.6) * 0.04;
  }

  // 星环 / 背光轮 / 圣盾旋转
  if (handle.starRing) handle.starRing.rotation.y += dt * 1.4;
  if (handle.halo) handle.halo.rotation.z += dt * 0.9;
  if (handle.shieldDome) {
    handle.shieldDome.visible = Boolean(hasShield);
    handle.shieldDome.rotation.y += dt * 0.95;
    handle.shieldDome.rotation.x = Math.sin(ph * 1.4) * 0.06;
  }

  // 选中轻抬悬浮
  const targetRootY = selected ? 0.34 + Math.sin(ph * 5.0) * 0.05 : 0;
  handle.root.position.y += (targetRootY - handle.root.position.y) * Math.min(1, dt * 14);

  // 受击高光闪白
  if (handle.hitFlashTimer > 0) {
    handle.hitFlashTimer = Math.max(0, handle.hitFlashTimer - dt);
    const k = Math.min(1, handle.hitFlashTimer * 6.5);
    handle.materials.forEach(m => {
      if (m.emissive) {
        m.emissive.setHex(0xffeedd);
        m.emissiveIntensity = k * 0.85;
      }
    });
  } else {
    handle.materials.forEach(m => {
      if (m.emissive && m.emissiveIntensity > 0) {
        m.emissiveIntensity = 0;
      }
    });
  }

  // 阵亡缩小淡隐
  if (!alive) {
    handle.root.visible = false;
  }
}
