import * as THREE from './vendor/three.module.min.js';
import {
  buildTavernUnitMesh,
  animateTavernUnitMesh,
  disposeTavernUnitMesh,
  preloadKayKitPack
} from './tavern-3d-models.js';

const TILE_SIZE = 1.28;
const BOARD_COLS = 7;
const BOARD_ROWS = 2; // 炉石上下对峙：row 0 = 顶部红方(Z=-1.28)，row 1 = 底部蓝方(Z=+1.28)
const ROW_Z_TOP = -1.24;
const ROW_Z_BOT = 1.24;

const CAM_PRESETS = {
  iso: { pos: new THREE.Vector3(0, 8.6, 8.0), look: new THREE.Vector3(0, 0.1, 0.25), fov: 38 },
  low: { pos: new THREE.Vector3(0, 4.9, 9.6), look: new THREE.Vector3(0, 0.55, 0.20), fov: 38 }
};

function createSoftGlowTexture(innerRgba, midRgba) {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.45, midRgba);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// col ∈ 0..6，isEnemy 为 true 时落顶部红方行
function gridToWorld(col, rowOrEnemy = 0) {
  const isEnemy = rowOrEnemy === true;
  return {
    x: (Math.max(0, Math.min(6, col)) - 3.0) * TILE_SIZE,
    z: isEnemy ? ROW_Z_TOP : ROW_Z_BOT
  };
}

// 战斗坐标 x ∈ [0, 7]，y ∈ [0, 4]（红方 y≈0.95 在上，蓝方 y≈3.05 在下）
function simToWorld(ux, uy) {
  return {
    x: (ux - 3.5) * TILE_SIZE,
    z: (uy - 2.0) * 1.24
  };
}

// 程序化玄武岩纹理（免外部图片、零 404、离线秒开）
function createStoneTexture(baseHex, veinHex, seed = 1) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // 轻微石材斑驳
  let s = seed * 9301 + 49297;
  const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 420; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 4 + rand() * 22;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.09)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // 细石纹
  ctx.strokeStyle = veinHex;
  ctx.lineWidth = 1.2;
  for (let i = 0; i < 14; i++) {
    ctx.beginPath();
    let px = rand() * 256;
    let py = rand() * 256;
    ctx.moveTo(px, py);
    for (let k = 0; k < 4; k++) {
      px += (rand() - 0.5) * 48;
      py += (rand() - 0.5) * 48;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // 倒角框线
  ctx.strokeStyle = 'rgba(232, 195, 114, 0.22)';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 248, 248);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let s = 1777;
  const rand = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  for (let i = 0; i < 900; i++) {
    const v = Math.floor(100 + rand() * 60);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(rand() * 256, rand() * 256, 2 + rand() * 8, 2 + rand() * 8);
  }
  ctx.strokeStyle = '#383838';
  ctx.lineWidth = 10;
  ctx.strokeRect(2, 2, 252, 252);
  const tex = new THREE.CanvasTexture(c);
  return tex;
}

export class Tavern3DStage {
  constructor() {
    this.enabled = false;
    this.active = false;
    this.mode = 'prep';
    this.camMode = 'iso';

    this.viewportEl = null;
    this.canvasEl = null;
    this.hudLayerEl = null;
    this.callbacks = {};

    this.renderer = null;
    this.scene = null;
    this.camera = null;
    this.raycaster = new THREE.Raycaster();
    this.pointerNDC = new THREE.Vector2();
    this.parallax = { x: 0, y: 0 };
    this.camCurrentPos = CAM_PRESETS.iso.pos.clone();
    this.camCurrentLook = CAM_PRESETS.iso.look.clone();
    this.shakeTime = 0;
    this.shakeAmp = 0;

    this.tileMeshes = [];
    this.bluePickMeshes = [];
    this.hoverRim = null;
    this.selectRim = null;

    this.unitHandles = new Map(); // key -> { handle, sig, team, col, row, lastHp, lastRecoil, data }
    this.projectileMeshes = [];
    this.vfxItems = [];
    this.braziers = [];
    this.banners = [];
    this.emberPoints = null;
    this.emberBasePos = null;
    this.fireLights = [];
    this.flashLight = null;
    this.flashTimer = 0;

    this.hudNodes = new Map();
    this.floatNodes = [];
    this.lastMatchState = null;
    this.lastSelection = null;
    this.lastSim = null;

    this.rafId = null;
    this.lastTs = 0;
    this.elapsed = 0;
    this.resizeObs = null;
    this.boundPointerMove = null;
    this.boundClick = null;
    this.projVec = new THREE.Vector3();
  }

  init(viewportEl, canvasEl, hudLayerEl, callbacks = {}) {
    if (this.enabled) {
      this.resume();
      return true;
    }
    this.viewportEl = viewportEl;
    this.canvasEl = canvasEl;
    this.hudLayerEl = hudLayerEl;
    this.callbacks = callbacks;

    if (!canvasEl || !viewportEl) return false;

    // 静默探测 WebGL，避免无 GPU 环境触发 Three.js 控制台报错，无缝回退 2D 棋盘
    const glCtx = canvasEl.getContext('webgl2', { antialias: true, powerPreference: 'high-performance', alpha: false })
      || canvasEl.getContext('webgl', { antialias: true, powerPreference: 'high-performance', alpha: false });
    if (!glCtx) {
      this.enabled = false;
      return false;
    }

    try {
      this.renderer = new THREE.WebGLRenderer({
        canvas: canvasEl,
        context: glCtx,
        antialias: true,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch {
      this.enabled = false;
      return false;
    }

    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b101b);
    this.scene.fog = new THREE.FogExp2(0x0b101b, 0.024);

    const rect = viewportEl.getBoundingClientRect();
    const w = Math.max(320, rect.width || 960);
    const h = Math.max(180, rect.height || 440);
    this.camera = new THREE.PerspectiveCamera(CAM_PRESETS.iso.fov, w / h, 0.5, 65);
    this.camera.position.copy(CAM_PRESETS.iso.pos);
    this.camera.lookAt(CAM_PRESETS.iso.look);
    this.renderer.setSize(w, h, false);

    this._buildLights();
    this._buildBackdropAtmosphere();
    this._buildArenaTerrace();
    this._buildTiles();
    this._buildCornerBraziersAndBanners();
    this._buildEmberParticles();
    this._buildSelectionRims();
    preloadKayKitPack();

    this._bindEvents();
    this.enabled = true;
    this.active = true;
    this.lastTs = performance.now();
    this._startLoop();
    return true;
  }

  _buildLights() {
    // 冷暖反差三点布光 + 柔和阴影
    const hemi = new THREE.HemisphereLight(0xa4c8ff, 0x3b2619, 1.15);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff1d6, 2.15);
    key.position.set(-5.5, 13.5, 8.5);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 2;
    key.shadow.camera.far = 32;
    key.shadow.camera.left = -8.5;
    key.shadow.camera.right = 8.5;
    key.shadow.camera.top = 6.5;
    key.shadow.camera.bottom = -6.5;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x7cc4ff, 0.95);
    rim.position.set(7.5, 8.0, -9.0);
    this.scene.add(rim);

    // 前后烽火暖光
    const fireL = new THREE.PointLight(0xff8c38, 18, 12, 1.7);
    fireL.position.set(-5.8, 1.9, -2.5);
    const fireR = new THREE.PointLight(0xff772a, 18, 12, 1.7);
    fireR.position.set(5.8, 1.9, -2.5);
    this.scene.add(fireL, fireR);
    this.fireLights = [fireL, fireR];

    // 闪电/技能瞬时闪光灯
    this.flashLight = new THREE.PointLight(0xbae6fd, 0, 22, 1.2);
    this.flashLight.position.set(0, 6.0, 0);
    this.scene.add(this.flashLight);
  }

  _buildBackdropAtmosphere() {
    // 远景山影环绕与暮色光晕，制造浮空石台纵深
    const mistMat = new THREE.MeshBasicMaterial({ color: 0x162238, transparent: true, opacity: 0.42 });
    const peakGeo = new THREE.ConeGeometry(4.5, 9.5, 5);
    const peaks = [
      [-14, -4.5, -14, 1.2], [-7, -5.2, -16, 1.4], [0, -4.8, -18, 1.5],
      [8, -5.0, -16, 1.3], [15, -4.5, -14, 1.1]
    ];
    peaks.forEach(([x, y, z, s]) => {
      const m = new THREE.Mesh(peakGeo, mistMat);
      m.position.set(x, y, z);
      m.scale.set(s, s * 0.9, s);
      m.rotation.y = x * 0.2;
      this.scene.add(m);
    });

    // 战台底部柔和熔金径向微光（无硬矩形边界）
    const glowTex = createSoftGlowTexture('rgba(217, 119, 6, 0.34)', 'rgba(124, 45, 18, 0.16)');
    const glowDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 12),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    glowDisc.rotation.x = -Math.PI / 2;
    glowDisc.position.y = -1.48;
    this.scene.add(glowDisc);

    // 远景天际暗金月晕
    const skyHalo = new THREE.Mesh(
      new THREE.PlaneGeometry(24, 10),
      new THREE.MeshBasicMaterial({
        map: createSoftGlowTexture('rgba(56, 86, 138, 0.28)', 'rgba(20, 32, 58, 0.12)'),
        transparent: true, depthWrite: false
      })
    );
    skyHalo.position.set(0, 2.6, -15);
    this.scene.add(skyHalo);
  }

  _buildArenaTerrace() {
    const stoneTex = createStoneTexture('#1a202c', 'rgba(212,168,83,0.12)', 3);
    const bumpTex = createBumpTexture();
    const stoneMat = new THREE.MeshStandardMaterial({
      map: stoneTex, bumpMap: bumpTex, bumpScale: 0.05, roughness: 0.68, metalness: 0.22
    });
    const bronzeMat = new THREE.MeshStandardMaterial({
      color: 0xc2934b, roughness: 0.32, metalness: 0.85
    });
    const obsidianMat = new THREE.MeshStandardMaterial({
      color: 0x10141f, roughness: 0.48, metalness: 0.45
    });

    const boardW = BOARD_COLS * TILE_SIZE;
    const boardD = 4.25;

    // 上层主石台
    const deck = new THREE.Mesh(new THREE.BoxGeometry(boardW + 1.05, 0.48, boardD + 1.0), stoneMat);
    deck.position.y = -0.26;
    deck.receiveShadow = true;
    deck.castShadow = true;
    this.scene.add(deck);

    // 金色包边压条
    const trimFront = new THREE.Mesh(new THREE.BoxGeometry(boardW + 1.14, 0.09, 0.12), bronzeMat);
    trimFront.position.set(0, -0.02, (boardD + 0.96) / 2);
    const trimBack = trimFront.clone();
    trimBack.position.z = -(boardD + 0.96) / 2;
    const trimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.09, boardD + 1.06), bronzeMat);
    trimLeft.position.set(-(boardW + 1.02) / 2, -0.02, 0);
    const trimRight = trimLeft.clone();
    trimRight.position.x = (boardW + 1.02) / 2;
    this.scene.add(trimFront, trimBack, trimLeft, trimRight);

    // 下层浮空梯形基座
    const lowerBase = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.1, 0.95, boardD + 0.1), obsidianMat);
    lowerBase.position.y = -0.96;
    lowerBase.receiveShadow = true;
    this.scene.add(lowerBase);

    // 浮空石台前缘金角托架
    const bracketGeo = new THREE.BoxGeometry(0.55, 0.22, 0.22);
    [[-3.2, -0.28], [0, -0.28], [3.2, -0.28]].forEach(([x, y]) => {
      const b = new THREE.Mesh(bracketGeo, bronzeMat);
      b.position.set(x, y, (boardD + 1.08) / 2);
      this.scene.add(b);
    });

    // 中央水平熔金分界线（炉石上下对峙中线）
    const riverMat = new THREE.MeshStandardMaterial({
      color: 0xfde68a, emissive: 0xd97706, emissiveIntensity: 1.05, roughness: 0.25, metalness: 0.6
    });
    const riverBar = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.12, 0.04, 0.08), riverMat);
    riverBar.position.set(0, 0.022, 0);
    this.scene.add(riverBar);
  }

  _buildTiles() {
    const bumpTex = createBumpTexture();
    const blueLightTex = createStoneTexture('#1e314d', 'rgba(125,211,252,0.16)', 11);
    const blueDarkTex = createStoneTexture('#15243b', 'rgba(125,211,252,0.14)', 13);
    const redLightTex = createStoneTexture('#471f28', 'rgba(248,113,113,0.16)', 17);
    const redDarkTex = createStoneTexture('#33151d', 'rgba(248,113,113,0.14)', 19);

    const blueMats = [
      new THREE.MeshStandardMaterial({ map: blueLightTex, bumpMap: bumpTex, bumpScale: 0.03, roughness: 0.56, metalness: 0.22 }),
      new THREE.MeshStandardMaterial({ map: blueDarkTex, bumpMap: bumpTex, bumpScale: 0.03, roughness: 0.58, metalness: 0.22 })
    ];
    const redMats = [
      new THREE.MeshStandardMaterial({ map: redLightTex, bumpMap: bumpTex, bumpScale: 0.03, roughness: 0.56, metalness: 0.22 }),
      new THREE.MeshStandardMaterial({ map: redDarkTex, bumpMap: bumpTex, bumpScale: 0.03, roughness: 0.58, metalness: 0.22 })
    ];

    const tileGeo = new THREE.BoxGeometry(TILE_SIZE - 0.10, 0.08, 1.56);
    this.tileMeshes = [];
    this.bluePickMeshes = [];

    for (let r = 0; r < BOARD_ROWS; r++) {
      const isBlue = r === 1; // 底部为我方 1×7
      for (let c = 0; c < BOARD_COLS; c++) {
        const mat = (isBlue ? blueMats : redMats)[(c + r) % 2];
        const tile = new THREE.Mesh(tileGeo, mat);
        const pos = gridToWorld(c, !isBlue);
        tile.position.set(pos.x, -0.02, pos.z);
        tile.receiveShadow = true;
        tile.userData = { col: c, row: 0, isBlue };
        this.scene.add(tile);
        this.tileMeshes.push(tile);
        if (isBlue) this.bluePickMeshes.push(tile);
      }
    }
  }

  _buildCornerBraziersAndBanners() {
    const bronzeMat = new THREE.MeshStandardMaterial({ color: 0xb88b4a, roughness: 0.34, metalness: 0.85 });
    const stoneMat = new THREE.MeshStandardMaterial({ color: 0x1e2430, roughness: 0.72, metalness: 0.2 });
    const emberMat = new THREE.MeshStandardMaterial({
      color: 0xffedd5, emissive: 0xff5a1f, emissiveIntensity: 2.0, roughness: 0.4
    });

    const boardW = BOARD_COLS * TILE_SIZE;
    const boardD = 4.25;
    const corners = [
      [-boardW / 2 - 0.55, -boardD / 2 - 0.48],
      [boardW / 2 + 0.55, -boardD / 2 - 0.48],
      [-boardW / 2 - 0.55, boardD / 2 + 0.48],
      [boardW / 2 + 0.55, boardD / 2 + 0.48]
    ];

    this.braziers = corners.map(([x, z]) => {
      const grp = new THREE.Group();
      grp.position.set(x, 0, z);

      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.62, 8), stoneMat);
      pillar.position.y = 0.24;
      pillar.castShadow = true;
      grp.add(pillar);

      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.26, 8), bronzeMat);
      bowl.position.y = 0.62;
      bowl.castShadow = true;
      grp.add(bowl);

      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), emberMat);
      ember.scale.set(1, 0.48, 1);
      ember.position.y = 0.74;
      grp.add(ember);

      // 双层跳动火焰
      const flameOuter = new THREE.Mesh(
        new THREE.ConeGeometry(0.19, 0.58, 7),
        new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      flameOuter.position.y = 1.02;
      const flameInner = new THREE.Mesh(
        new THREE.ConeGeometry(0.10, 0.38, 6),
        new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.92, blending: THREE.AdditiveBlending, depthWrite: false })
      );
      flameInner.position.y = 0.94;
      grp.add(flameOuter, flameInner);

      this.scene.add(grp);
      return { flameOuter, flameInner, phase: Math.random() * 6.28 };
    });

    // 后沿 4 面飘扬战旗（左蓝右红）
    const poleGeo = new THREE.CylinderGeometry(0.032, 0.038, 2.3, 6);
    const clothGeo = new THREE.PlaneGeometry(0.58, 1.05, 1, 4);
    const bannerSpecs = [
      { x: -3.2, z: -boardD / 2 - 0.62, color: 0x1d4ed8 },
      { x: -1.6, z: -boardD / 2 - 0.62, color: 0x15803d },
      { x: 1.6, z: -boardD / 2 - 0.62, color: 0xb91c1c },
      { x: 3.2, z: -boardD / 2 - 0.62, color: 0x7f1d1d }
    ];
    this.banners = bannerSpecs.map((spec) => {
      const grp = new THREE.Group();
      grp.position.set(spec.x, 0, spec.z);
      const pole = new THREE.Mesh(poleGeo, bronzeMat);
      pole.position.y = 1.08;
      grp.add(pole);
      const spearTop = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 6), bronzeMat);
      spearTop.position.y = 2.32;
      grp.add(spearTop);
      const crossBar = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.04, 0.04), bronzeMat);
      crossBar.position.y = 2.02;
      grp.add(crossBar);

      const clothPivot = new THREE.Group();
      clothPivot.position.y = 2.00;
      const cloth = new THREE.Mesh(
        clothGeo,
        new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.62, metalness: 0.14, side: THREE.DoubleSide })
      );
      cloth.position.y = -0.53;
      const borderTrim = new THREE.Mesh(
        new THREE.BoxGeometry(0.60, 0.05, 0.02),
        bronzeMat
      );
      borderTrim.position.y = -1.03;
      clothPivot.add(cloth, borderTrim);
      grp.add(clothPivot);
      this.scene.add(grp);
      return { clothPivot, phase: Math.random() * 6.28 };
    });
  }

  _buildEmberParticles() {
    const count = 72;
    const pos = new Float32Array(count * 3);
    const base = [];
    for (let i = 0; i < count; i++) {
      const x = (Math.random() - 0.5) * 13.5;
      const y = 0.2 + Math.random() * 4.5;
      const z = (Math.random() - 0.5) * 6.5;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      base.push({ x, z, spd: 0.35 + Math.random() * 0.65, phase: Math.random() * 6.28 });
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const emberTex = createSoftGlowTexture('rgba(255, 240, 175, 1.0)', 'rgba(249, 115, 22, 0.55)');
    const mat = new THREE.PointsMaterial({
      map: emberTex, color: 0xffd27d, size: 0.19, transparent: true, opacity: 0.85,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    this.emberPoints = new THREE.Points(geo, mat);
    this.emberBasePos = base;
    this.scene.add(this.emberPoints);
  }

  _buildSelectionRims() {
    const rimGeo = new THREE.RingGeometry(0.49, 0.59, 4);
    this.hoverRim = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({ color: 0x7dd3fc, side: THREE.DoubleSide, transparent: true, opacity: 0.85 })
    );
    this.hoverRim.rotation.x = -Math.PI / 2;
    this.hoverRim.rotation.z = Math.PI / 4;
    this.hoverRim.scale.setScalar(1.16);
    this.hoverRim.position.y = 0.04;
    this.hoverRim.visible = false;
    this.scene.add(this.hoverRim);

    this.selectRim = new THREE.Mesh(
      rimGeo,
      new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
    );
    this.selectRim.rotation.x = -Math.PI / 2;
    this.selectRim.rotation.z = Math.PI / 4;
    this.selectRim.scale.setScalar(1.20);
    this.selectRim.position.y = 0.045;
    this.selectRim.visible = false;
    this.scene.add(this.selectRim);
  }

  _bindEvents() {
    this.resizeObs = new ResizeObserver(() => this._handleResize());
    this.resizeObs.observe(this.viewportEl);

    this.boundPointerMove = (ev) => {
      const rect = this.canvasEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      this.pointerNDC.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      this.pointerNDC.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
      this.parallax.x = this.pointerNDC.x * 0.42;
      this.parallax.y = this.pointerNDC.y * 0.24;

      if (this.mode !== 'prep') {
        this.hoverRim.visible = false;
        this.canvasEl.style.cursor = 'default';
        return;
      }
      const hit = this._raycastBlueTile();
      if (hit) {
        const wp = gridToWorld(hit.col, hit.row);
        this.hoverRim.position.set(wp.x, 0.04, wp.z);
        this.hoverRim.visible = true;
        this.canvasEl.style.cursor = 'pointer';
      } else {
        this.hoverRim.visible = false;
        this.canvasEl.style.cursor = 'default';
      }
    };

    this.boundClick = (ev) => {
      if (this.mode !== 'prep') return;
      const hit = this.pickCellAtClientPoint(ev.clientX, ev.clientY);
      if (hit && typeof this.callbacks.onTileClick === 'function') {
        this.callbacks.onTileClick(hit.col, hit.row);
      }
    };

    this.canvasEl.addEventListener('pointermove', this.boundPointerMove);
    this.canvasEl.addEventListener('click', this.boundClick);
  }

  _raycastBlueTile() {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.bluePickMeshes, false);
    if (hits.length > 0) {
      const ud = hits[0].object.userData;
      return { col: ud.col, row: ud.row };
    }
    return null;
  }

  pickCellAtClientPoint(clientX, clientY) {
    if (!this.enabled || !this.canvasEl || !this.camera) return null;
    const rect = this.canvasEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    return this._raycastBlueTile();
  }

  _handleResize() {
    if (!this.enabled || !this.viewportEl || !this.renderer || !this.camera) return;
    const rect = this.viewportEl.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;
    this.camera.aspect = rect.width / rect.height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(rect.width, rect.height, false);
  }

  setCameraMode(mode) {
    if (!CAM_PRESETS[mode]) return this.camMode;
    this.camMode = mode;
    return this.camMode;
  }

  toggleCameraMode() {
    this.camMode = this.camMode === 'iso' ? 'low' : 'iso';
    return this.camMode;
  }

  pause() {
    this.active = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  resume() {
    if (!this.enabled) return;
    if (!this.active) {
      this.active = true;
      this.lastTs = performance.now();
      this._handleResize();
      this._startLoop();
    }
  }

  _clearAllUnits() {
    for (const rec of this.unitHandles.values()) {
      disposeTavernUnitMesh(rec.handle);
      this.scene.remove(rec.handle.root);
    }
    this.unitHandles.clear();
    this._clearProjectiles();
    this._clearHudNodes();
  }

  _clearProjectiles() {
    this.projectileMeshes.forEach(m => this.scene.remove(m));
    this.projectileMeshes = [];
  }

  _clearHudNodes() {
    if (this.hudLayerEl) this.hudLayerEl.innerHTML = '';
    this.hudNodes.clear();
    this.floatNodes = [];
  }

  _ensureUnit(key, unit, isRed) {
    const sig = `${unit.heroId}_${unit.star}_${unit.hasShield ? 1 : 0}_${isRed ? 'r' : 'b'}`;
    const existing = this.unitHandles.get(key);
    if (existing && existing.sig === sig) {
      existing.data = unit;
      return existing;
    }
    if (existing) {
      disposeTavernUnitMesh(existing.handle);
      this.scene.remove(existing.handle.root);
    }
    const handle = buildTavernUnitMesh(unit, isRed);
    this.scene.add(handle.root);
    const rec = {
      handle, sig, team: isRed ? 'red' : 'blue',
      lastHp: unit.hp ?? unit.maxHp ?? 100,
      lastRecoil: 0,
      pendingAttack: false,
      data: unit,
      prevX: 0,
      prevZ: 0
    };
    this.unitHandles.set(key, rec);
    return rec;
  }

  syncPrep(matchState, selection = null) {
    if (!this.enabled || !matchState) return;
    this.mode = 'prep';
    this.lastMatchState = matchState;
    this.lastSelection = selection;
    this.lastSim = null;
    this._clearProjectiles();

    const aliveKeys = new Set();

    // 招兵期仅展示底部我方 1×7 阵地（上半战台陈列炉石酒馆商店卡牌）
    (matchState.board || []).forEach((e) => {
      const key = `prep_b_${e.unit.uid}`;
      aliveKeys.add(key);
      const rec = this._ensureUnit(key, e.unit, false);
      const wp = gridToWorld(e.col, false);
      rec.handle.root.position.set(wp.x, rec.handle.root.position.y, wp.z);
      rec.handle.root.rotation.y = 0.14; // 微朝镜头展现装备与面容
      rec.handle.root.visible = true;
      rec.isSelected = Boolean(selection?.type === 'board' && selection.col === e.col);
      rec.col = e.col; rec.row = 0;
    });

    // 移除多余模型（包括上一场战斗与敌方预览，招兵期上半区留给酒馆随从）
    for (const [key, rec] of this.unitHandles.entries()) {
      if (!aliveKeys.has(key)) {
        disposeTavernUnitMesh(rec.handle);
        this.scene.remove(rec.handle.root);
        this.unitHandles.delete(key);
      }
    }

    // 选中金框
    if (selection?.type === 'board') {
      const wp = gridToWorld(selection.col, false);
      this.selectRim.position.set(wp.x, 0.045, wp.z);
      this.selectRim.visible = true;
    } else {
      this.selectRim.visible = false;
    }
  }

  syncCombat(sim) {
    if (!this.enabled || !sim) return;
    if (this.mode !== 'combat') {
      this.mode = 'combat';
      this.hoverRim.visible = false;
      this.selectRim.visible = false;
      this._clearAllUnits();
    }
    this.lastSim = sim;

    const aliveKeys = new Set();
    sim.units.forEach((u) => {
      const key = `c_${u.uid}`;
      aliveKeys.add(key);
      const isTroopUnit = Boolean(u.isTroop) || u.heroId.startsWith('troop_') || u.heroId.startsWith('corps_');
      const rec = this._ensureUnit(key, {
        heroId: u.heroId, camp: u.camp, role: u.role, star: u.star,
        tier: u.tier || (u.heroId.startsWith('corps_') ? 2 : (isTroopUnit ? 1 : 3)), isTroop: isTroopUnit,
        hasShield: u.hasDivineShield, name: u.name, atk: u.atk, hp: u.hp, maxHp: u.maxHp,
        rage: u.rage, equips: u.equips
      }, u.team === 'red');

      const wp = simToWorld(u.x, u.y);
      const dx = wp.x - rec.prevX;
      const dz = wp.z - rec.prevZ;
      rec.moving = Math.hypot(dx, dz) > 0.008;
      rec.prevX = wp.x;
      rec.prevZ = wp.z;

      rec.handle.root.position.set(wp.x, 0, wp.z);

      // 朝向目标（简洁按最近存活敌军转向）
      const foes = sim.units.filter(f => f.team !== u.team && f.alive);
      if (foes.length > 0 && u.alive) {
        let best = foes[0], bd = Infinity;
        for (const f of foes) {
          const d = (f.x - u.x) ** 2 + (f.y - u.y) ** 2;
          if (d < bd) { bd = d; best = f; }
        }
        const fwp = simToWorld(best.x, best.y);
        rec.handle.root.rotation.y = Math.atan2(fwp.x - wp.x, fwp.z - wp.z);
      }

      // 受击闪白
      if (u.hp < rec.lastHp - 0.5) {
        rec.handle.hitFlashTimer = 0.16;
      }
      rec.lastHp = u.hp;

      // 挥刀剑气弧光 + 触发骨骼攻击动画
      if ((u.recoil || 0) > rec.lastRecoil + 0.35 && u.alive) {
        rec.pendingAttack = true;
        this._spawnSlashArc(wp.x, wp.z, rec.handle.root.rotation.y, u.team === 'blue' ? 0x7dd3fc : 0xf87171);
      }
      rec.lastRecoil = u.recoil || 0;
      rec.data = u;
    });

    for (const [key, rec] of this.unitHandles.entries()) {
      if (!aliveKeys.has(key)) {
        disposeTavernUnitMesh(rec.handle);
        this.scene.remove(rec.handle.root);
        this.unitHandles.delete(key);
      }
    }

    // 3D 发光飞行弹道
    this._clearProjectiles();
    (sim.projectiles || []).forEach((p) => {
      const t = 1 - Math.max(0, Math.min(1, p.life / Math.max(0.01, p.maxLife)));
      const s = simToWorld(p.x, p.y);
      const e = simToWorld(p.tx, p.ty);
      const px = s.x + (e.x - s.x) * t;
      const pz = s.z + (e.z - s.z) * t;
      const py = 0.95 + Math.sin(t * Math.PI) * 0.45;
      const bolt = new THREE.Mesh(
        new THREE.SphereGeometry(p.isCrit ? 0.14 : 0.10, 8, 8),
        new THREE.MeshBasicMaterial({ color: p.isCrit ? 0xfde047 : (p.color === '#1d4ed8' ? 0x38bdf8 : 0xf87171) })
      );
      bolt.position.set(px, py, pz);
      bolt.scale.set(1.5, 0.85, 0.85);
      this.scene.add(bolt);
      this.projectileMeshes.push(bolt);
    });
  }

  _spawnSlashArc(x, z, rotY, colorHex) {
    const geo = new THREE.RingGeometry(0.42, 0.78, 16, 1, -Math.PI * 0.42, Math.PI * 0.84);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.9,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x + Math.sin(rotY) * 0.35, 0.88, z + Math.cos(rotY) * 0.35);
    mesh.rotation.x = -Math.PI / 2;
    mesh.rotation.z = rotY - Math.PI / 2;
    this.scene.add(mesh);
    this.vfxItems.push({ mesh, mat, life: 0.24, maxLife: 0.24, type: 'slash' });
  }

  triggerTileBurst(col, row = 0, colorHex = 0xfbbf24) {
    if (!this.enabled) return;
    const wp = gridToWorld(col, false);
    const geo = new THREE.RingGeometry(0.28, 0.42, 24);
    const mat = new THREE.MeshBasicMaterial({
      color: colorHex, side: THREE.DoubleSide, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    });
    const ring = new THREE.Mesh(geo, mat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(wp.x, 0.08, wp.z);
    this.scene.add(ring);
    this.vfxItems.push({ mesh: ring, mat, life: 0.55, maxLife: 0.55, type: 'ring' });

    const beamGeo = new THREE.CylinderGeometry(0.18, 0.48, 2.2, 12, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: colorHex, transparent: true, opacity: 0.45,
      side: THREE.DoubleSide, blending: THREE.AdditiveBlending, depthWrite: false
    });
    const beam = new THREE.Mesh(beamGeo, beamMat);
    beam.position.set(wp.x, 1.1, wp.z);
    this.scene.add(beam);
    this.vfxItems.push({ mesh: beam, mat: beamMat, life: 0.52, maxLife: 0.52, type: 'pillar' });
  }

  triggerSpellVfx(cardId) {
    if (!this.enabled) return;
    if (cardId === 'huogong') {
      [[-2.2, ROW_Z_TOP], [0, ROW_Z_TOP], [2.2, ROW_Z_TOP]].forEach(([x, z]) => {
        const g = new THREE.ConeGeometry(0.65, 3.0, 10);
        const m = new THREE.MeshBasicMaterial({ color: 0xf97316, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false });
        const pillar = new THREE.Mesh(g, m);
        pillar.position.set(x, 1.4, z);
        this.scene.add(pillar);
        this.vfxItems.push({ mesh: pillar, mat: m, life: 0.72, maxLife: 0.72, type: 'pillar' });
      });
      this.flashLight.color.setHex(0xff772a);
      this.flashTimer = 0.35;
      this.shakeTime = 0.32; this.shakeAmp = 0.16;
    } else if (cardId === 'shandian') {
      const pts = [
        new THREE.Vector3(0.2, 6.2, ROW_Z_TOP), new THREE.Vector3(-0.3, 4.1, ROW_Z_TOP + 0.2),
        new THREE.Vector3(0.3, 2.5, ROW_Z_TOP - 0.1), new THREE.Vector3(0, 0.2, ROW_Z_TOP)
      ];
      const boltGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.12, 6, false);
      const boltMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe, transparent: true, opacity: 1.0, blending: THREE.AdditiveBlending });
      const bolt = new THREE.Mesh(boltGeo, boltMat);
      this.scene.add(bolt);
      this.vfxItems.push({ mesh: bolt, mat: boltMat, life: 0.38, maxLife: 0.38, type: 'pillar' });
      this.flashLight.color.setHex(0xbae6fd);
      this.flashTimer = 0.28;
      this.shakeTime = 0.28; this.shakeAmp = 0.18;
    } else if (cardId === 'tiesuo') {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.62, 24), new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      r.rotation.x = -Math.PI / 2; r.position.set(0, 0.12, ROW_Z_TOP);
      this.scene.add(r);
      this.vfxItems.push({ mesh: r, mat: r.material, life: 0.65, maxLife: 0.65, type: 'ringWide' });
    } else if (cardId === 'tao') {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.72, 24), new THREE.MeshBasicMaterial({ color: 0x4ade80, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      r.rotation.x = -Math.PI / 2; r.position.set(0, 0.12, ROW_Z_BOT);
      this.scene.add(r);
      this.vfxItems.push({ mesh: r, mat: r.material, life: 0.65, maxLife: 0.65, type: 'ringWide' });
    } else if (cardId === 'wuxie') {
      const r = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.76, 24), new THREE.MeshBasicMaterial({ color: 0xfde047, side: THREE.DoubleSide, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }));
      r.rotation.x = -Math.PI / 2; r.position.set(0, 0.15, ROW_Z_BOT);
      this.scene.add(r);
      this.vfxItems.push({ mesh: r, mat: r.material, life: 0.68, maxLife: 0.68, type: 'ringWide' });
    }
  }

  triggerLordHitVfx(targetSide = 'enemy') {
    if (!this.enabled) return;
    const targetZ = targetSide === 'enemy' ? -2.8 : 2.8;
    const r = new THREE.Mesh(
      new THREE.RingGeometry(0.35, 0.58, 24),
      new THREE.MeshBasicMaterial({
        color: targetSide === 'enemy' ? 0xfbbf24 : 0xef4444,
        side: THREE.DoubleSide, transparent: true, opacity: 0.95,
        blending: THREE.AdditiveBlending, depthWrite: false
      })
    );
    r.rotation.x = -Math.PI / 2;
    r.position.set(0, 0.25, targetZ);
    this.scene.add(r);
    this.vfxItems.push({ mesh: r, mat: r.material, life: 0.55, maxLife: 0.55, type: 'ringWide' });
    this.shakeTime = 0.26;
    this.shakeAmp = 0.16;
  }

  _startLoop() {
    if (this.rafId) return;
    const step = (now) => {
      if (!this.active || !this.enabled) { this.rafId = null; return; }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTs) / 1000));
      this.lastTs = now;
      this.elapsed += dt;

      this._updateScene(dt);
      this.renderer.render(this.scene, this.camera);
      this._updateHudProjection();

      this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  _updateScene(dt) {
    const t = this.elapsed;

    // 相机平滑插值 + 宽屏移动端自适应拉近 + 视差 + 震屏
    const preset = CAM_PRESETS[this.camMode] || CAM_PRESETS.iso;
    const aspect = this.camera?.aspect || 1.8;
    const zoomFactor = aspect > 2.35 ? 0.80 : (aspect > 2.05 ? 0.88 : 1.0);
    const targetPos = preset.pos.clone().multiplyScalar(zoomFactor);
    targetPos.x += this.parallax.x;
    targetPos.y += this.parallax.y;
    this.camCurrentPos.lerp(targetPos, Math.min(1, dt * 6.5));
    this.camCurrentLook.lerp(preset.look, Math.min(1, dt * 6.5));
    this.camera.position.copy(this.camCurrentPos);
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      this.camera.position.x += (Math.random() - 0.5) * this.shakeAmp;
      this.camera.position.y += (Math.random() - 0.5) * this.shakeAmp;
    }
    this.camera.lookAt(this.camCurrentLook);

    // 火焰跳动 & 战旗摆动 & 余烬上升
    this.braziers.forEach((b) => {
      const f = 0.88 + Math.sin(t * 14 + b.phase) * 0.14 + Math.cos(t * 23 + b.phase) * 0.08;
      b.flameOuter.scale.set(0.95 + Math.sin(t * 11 + b.phase) * 0.08, f, 0.95);
      b.flameInner.scale.set(1, 0.9 + Math.cos(t * 17 + b.phase) * 0.18, 1);
    });
    this.fireLights.forEach((fl, i) => {
      fl.intensity = 17 + Math.sin(t * 12 + i * 2.1) * 3.5;
    });
    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      this.flashLight.intensity = (this.flashTimer / 0.35) * 42;
    } else {
      this.flashLight.intensity = 0;
    }

    this.banners.forEach((bn) => {
      bn.clothPivot.rotation.x = 0.06 + Math.sin(t * 2.8 + bn.phase) * 0.08;
      bn.clothPivot.rotation.z = Math.cos(t * 1.9 + bn.phase) * 0.04;
    });

    if (this.emberPoints && this.emberBasePos) {
      const attr = this.emberPoints.geometry.getAttribute('position');
      for (let i = 0; i < this.emberBasePos.length; i++) {
        const b = this.emberBasePos[i];
        const y = ((t * b.spd + b.phase) % 4.5) + 0.2;
        attr.setXYZ(i, b.x + Math.sin(t * 1.5 + b.phase) * 0.22, y, b.z + Math.cos(t * 1.2 + b.phase) * 0.15);
      }
      attr.needsUpdate = true;
    }

    // 选中框呼吸
    if (this.selectRim?.visible) {
      const sc = 1.18 + Math.sin(t * 5.2) * 0.05;
      this.selectRim.scale.setScalar(sc);
    }

    // 棋子骨骼动画与底座特效
    for (const rec of this.unitHandles.values()) {
      const u = rec.data;
      const atkTrig = Boolean(rec.pendingAttack);
      rec.pendingAttack = false;
      animateTavernUnitMesh(rec.handle, {
        moving: this.mode === 'combat' ? Boolean(rec.moving) : false,
        attackTriggered: this.mode === 'combat' ? atkTrig : false,
        recoil: this.mode === 'combat' ? (u.recoil || 0) : 0,
        selected: this.mode === 'prep' ? Boolean(rec.isSelected) : false,
        alive: this.mode === 'combat' ? Boolean(u.alive) : true,
        hasShield: this.mode === 'combat' ? Boolean(u.hasDivineShield) : Boolean(u.hasShield)
      }, t, dt);
    }

    // 3D VFX 衰减
    for (let i = this.vfxItems.length - 1; i >= 0; i--) {
      const v = this.vfxItems[i];
      v.life -= dt;
      if (v.life <= 0) {
        this.scene.remove(v.mesh);
        v.mesh.geometry?.dispose();
        v.mat?.dispose();
        this.vfxItems.splice(i, 1);
        continue;
      }
      const p = 1 - v.life / v.maxLife;
      v.mat.opacity = (1 - p) * 0.92;
      if (v.type === 'ring') {
        v.mesh.scale.setScalar(1 + p * 1.9);
      } else if (v.type === 'ringWide') {
        v.mesh.scale.setScalar(1 + p * 4.2);
      } else if (v.type === 'slash') {
        v.mesh.scale.setScalar(0.85 + p * 0.55);
      } else if (v.type === 'pillar') {
        v.mesh.scale.set(1 + p * 0.4, 1 - p * 0.35, 1 + p * 0.4);
      }
    }
  }

  _projectToScreen(x, y, z) {
    const rect = this.viewportEl.getBoundingClientRect();
    this.projVec.set(x, y, z);
    this.projVec.project(this.camera);
    if (this.projVec.z > 1) return null;
    return {
      x: (this.projVec.x * 0.5 + 0.5) * rect.width,
      y: (-this.projVec.y * 0.5 + 0.5) * rect.height
    };
  }

  _updateHudProjection() {
    if (!this.hudLayerEl) return;
    const seen = new Set();

    for (const [key, rec] of this.unitHandles.entries()) {
      const u = rec.data;
      if (this.mode === 'combat' && !u.alive) continue;
      const headH = (u.star >= 3 ? 1.88 : (u.star === 2 ? 1.72 : 1.56));
      const p = this._projectToScreen(rec.handle.root.position.x, rec.handle.root.position.y + headH, rec.handle.root.position.z);
      if (!p) continue;

      seen.add(key);
      let node = this.hudNodes.get(key);
      if (!node) {
        node = document.createElement('div');
        node.className = 'hud3d-unit';
        node.innerHTML = `<div class="hud3d-top"></div><div class="hud3d-bar"><span class="hud3d-hp"></span></div><div class="hud3d-name"></div>`;
        this.hudLayerEl.appendChild(node);
        this.hudNodes.set(key, node);
      }

      const hpPct = this.mode === 'combat'
        ? Math.max(0, Math.min(100, Math.round((u.hp / Math.max(1, u.maxHp)) * 100)))
        : 100;
      const isEnemy = rec.team === 'red';
      node.classList.toggle('is-enemy', isEnemy);
      node.classList.toggle('is-gold', (u.star || 1) >= 2);
      node.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0) translate(-50%, -100%)`;

      const topEl = node.children[0];
      const starStr = '★'.repeat(Math.min(3, u.star || 1));
      if (topEl.textContent !== starStr) topEl.textContent = starStr;

      const hpEl = node.children[1].children[0];
      hpEl.style.width = `${hpPct}%`;

      const nameEl = node.children[2];
      const label = this.mode === 'prep' ? `${u.name} ${u.atk}` : `${u.name}`;
      if (nameEl.textContent !== label) nameEl.textContent = label;
    }

    for (const [key, node] of this.hudNodes.entries()) {
      if (!seen.has(key)) {
        node.remove();
        this.hudNodes.delete(key);
      }
    }

    // 飘字投影（战斗态）
    const floats = (this.mode === 'combat' && this.lastSim?.floatingTexts) ? this.lastSim.floatingTexts : [];
    while (this.floatNodes.length < floats.length) {
      const el = document.createElement('div');
      el.className = 'hud3d-float';
      this.hudLayerEl.appendChild(el);
      this.floatNodes.push(el);
    }
    this.floatNodes.forEach((el, idx) => {
      const ft = floats[idx];
      if (!ft) { el.style.display = 'none'; return; }
      const wp = simToWorld(ft.x, ft.y);
      const p = this._projectToScreen(wp.x, 1.95 + (1 - ft.life / Math.max(0.01, ft.maxLife)) * 0.75, wp.z);
      if (!p) { el.style.display = 'none'; return; }
      el.style.display = 'block';
      el.textContent = ft.text;
      el.style.color = ft.color === '#1c1917' ? '#fef3c7' : (ft.color === '#b91c1c' ? '#ff6b6b' : (ft.color === '#b45309' ? '#fde047' : ft.color));
      el.style.opacity = String(Math.max(0, Math.min(1, ft.life / Math.max(0.01, ft.maxLife) * 1.4)));
      el.style.transform = `translate3d(${Math.round(p.x)}px, ${Math.round(p.y)}px, 0) translate(-50%, -50%)`;
    });
  }
}
