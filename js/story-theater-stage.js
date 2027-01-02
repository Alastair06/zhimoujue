// 《三国英雄传》全屏演义剧场动态 2D 实景舞台渲染器 (10 套历史场景主题 + 轻盈氛围粒子)

const SCENE_PALETTES = {
  peach_garden: {
    skyTop: '#241a24', skyMid: '#5a323b', skyBot: '#c9826c',
    moon: '#ffe9cf', moonR: 0.065, moonX: 0.78, moonY: 0.22,
    farMtn: '#3c2530', midMtn: '#2c1b24', ground: '#1d1518',
    accent: '#f9a8d4', mist: 'rgba(249, 180, 200, 0.14)',
    particle: 'petal', count: 36, silhouette: 'peach'
  },
  hulao_pass: {
    skyTop: '#161112', skyMid: '#4c2017', skyBot: '#9e4722',
    moon: '#f5b870', moonR: 0.07, moonX: 0.74, moonY: 0.24,
    farMtn: '#2e1612', midMtn: '#22100d', ground: '#140c0a',
    accent: '#fb923c', mist: 'rgba(220, 100, 50, 0.16)',
    particle: 'ember', count: 38, silhouette: 'gate'
  },
  beihai_snow: {
    skyTop: '#0d1522', skyMid: '#1f334a', skyBot: '#56708d',
    moon: '#e8f1ff', moonR: 0.058, moonX: 0.72, moonY: 0.2,
    farMtn: '#223244', midMtn: '#162130', ground: '#0f1722',
    accent: '#e2e8f0', mist: 'rgba(210, 228, 250, 0.16)',
    particle: 'snow', count: 48, silhouette: 'pine_city'
  },
  xuzhou_wall: {
    skyTop: '#141720', skyMid: '#2a3345', skyBot: '#6b6458',
    moon: '#f3dfb4', moonR: 0.06, moonX: 0.24, moonY: 0.22,
    farMtn: '#252936', midMtn: '#1b1f29', ground: '#121318',
    accent: '#facc15', mist: 'rgba(220, 195, 140, 0.10)',
    particle: 'dust', count: 28, silhouette: 'wall'
  },
  xiaopei_gate: {
    skyTop: '#1a1510', skyMid: '#4f3320', skyBot: '#a86b3a',
    moon: '#fde4a9', moonR: 0.062, moonX: 0.8, moonY: 0.26,
    farMtn: '#342218', midMtn: '#241812', ground: '#150e0a',
    accent: '#fbbf24', mist: 'rgba(235, 165, 85, 0.14)',
    particle: 'dust', count: 30, silhouette: 'banner_gate'
  },
  xiapi_flood: {
    skyTop: '#0b141c', skyMid: '#182b3a', skyBot: '#385769',
    moon: '#cbd5e1', moonR: 0.055, moonX: 0.68, moonY: 0.18,
    farMtn: '#14222e', midMtn: '#0d1720', ground: '#0a1622',
    accent: '#93c5fd', mist: 'rgba(130, 175, 210, 0.16)',
    particle: 'rain', count: 48, silhouette: 'river_city'
  },
  longzhong_snow: {
    skyTop: '#101820', skyMid: '#263a45', skyBot: '#69838c',
    moon: '#f1f5f9', moonR: 0.06, moonX: 0.76, moonY: 0.2,
    farMtn: '#24353d', midMtn: '#172329', ground: '#10181d',
    accent: '#e2e8f0', mist: 'rgba(215, 232, 238, 0.18)',
    particle: 'snow', count: 42, silhouette: 'cottage'
  },
  changban_dust: {
    skyTop: '#1e1610', skyMid: '#5c3c22', skyBot: '#b67d44',
    moon: '#ffdfa0', moonR: 0.068, moonX: 0.22, moonY: 0.24,
    farMtn: '#412b1b', midMtn: '#2e1e13', ground: '#1a110b',
    accent: '#fcd34d', mist: 'rgba(220, 165, 95, 0.18)',
    particle: 'dust', count: 40, silhouette: 'ridge'
  },
  chibi_fire: {
    skyTop: '#140c0c', skyMid: '#4f1812', skyBot: '#bd4418',
    moon: '#fdba74', moonR: 0.055, moonX: 0.25, moonY: 0.19,
    farMtn: '#2b100c', midMtn: '#1b0907', ground: '#120706',
    accent: '#f97316', mist: 'rgba(249, 115, 22, 0.20)',
    particle: 'ember', count: 50, silhouette: 'ships'
  },
  wuzhang_autumn: {
    skyTop: '#10101a', skyMid: '#2a2436', skyBot: '#7a5a4a',
    moon: '#f5e1b8', moonR: 0.072, moonX: 0.52, moonY: 0.22,
    farMtn: '#221d2b', midMtn: '#18141f', ground: '#110e15',
    accent: '#fbbf24', mist: 'rgba(235, 195, 130, 0.14)',
    particle: 'leaf', count: 36, silhouette: 'autumn_camp'
  }
};

export class StoryTheaterStage {
  constructor(canvas) {
    this.canvas = canvas || null;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
    this.themeName = 'peach_garden';
    this.rafId = null;
    this.running = false;
    this.particles = [];
    this.t = 0;
    this._onResize = () => this.resize();
  }

  setCanvas(canvas) {
    if (this.canvas === canvas && this.ctx) return;
    this.canvas = canvas;
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;
  }

  start(themeName = 'peach_garden') {
    this.themeName = SCENE_PALETTES[themeName] ? themeName : 'xuzhou_wall';
    if (!this.canvas || !this.ctx) return;
    this.resize();
    this._initParticles();
    if (this.running) return;
    this.running = true;
    window.addEventListener('resize', this._onResize);
    const loop = () => {
      if (!this.running) return;
      this.t += 0.016;
      this._draw();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('resize', this._onResize);
  }

  resize() {
    if (!this.canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = this.canvas.clientWidth || window.innerWidth || 1280;
    const h = this.canvas.clientHeight || window.innerHeight || 720;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
    this.w = w;
    this.h = h;
    this.dpr = dpr;
  }

  _initParticles() {
    const p = SCENE_PALETTES[this.themeName];
    this.particles = [];
    for (let i = 0; i < p.count; i++) {
      this.particles.push(this._makeParticle(p.particle, true));
    }
  }

  _makeParticle(kind, randomY = false) {
    const w = this.w || 1280;
    const h = this.h || 720;
    const base = {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : (kind === 'ember' ? h + 10 : -12),
      size: 2 + Math.random() * 4,
      speedY: 0.4 + Math.random() * 1.1,
      speedX: (Math.random() - 0.5) * 0.9,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.45 + Math.random() * 0.45
    };
    if (kind === 'rain') {
      base.size = 10 + Math.random() * 12;
      base.speedY = 7 + Math.random() * 4;
      base.speedX = -2.2;
      base.alpha = 0.28 + Math.random() * 0.3;
    } else if (kind === 'ember') {
      base.size = 1.8 + Math.random() * 3;
      base.speedY = -(0.8 + Math.random() * 1.8);
      base.speedX = (Math.random() - 0.5) * 1.1;
    } else if (kind === 'petal' || kind === 'leaf') {
      base.size = 4 + Math.random() * 4;
      base.speedY = 0.55 + Math.random() * 0.95;
      base.speedX = -0.6 + Math.random() * 0.5;
    } else if (kind === 'dust') {
      base.size = 1.6 + Math.random() * 2.5;
      base.speedY = (Math.random() - 0.5) * 0.25;
      base.speedX = -0.9 - Math.random() * 1.4;
      base.y = Math.random() * h;
      base.alpha = 0.25 + Math.random() * 0.35;
    }
    return base;
  }

  _draw() {
    const ctx = this.ctx;
    if (!ctx) return;
    const w = this.w;
    const h = this.h;
    const p = SCENE_PALETTES[this.themeName];

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, p.skyTop);
    sky.addColorStop(0.55, p.skyMid);
    sky.addColorStop(1, p.skyBot);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    // 2. Moon / Sun halo
    const mx = w * p.moonX;
    const my = h * p.moonY;
    const mr = Math.min(w, h) * p.moonR;
    const halo = ctx.createRadialGradient(mx, my, mr * 0.4, mx, my, mr * 4.2);
    halo.addColorStop(0, p.moon + 'cc');
    halo.addColorStop(0.35, p.moon + '33');
    halo.addColorStop(1, p.moon + '00');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = p.moon;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // 3. Soft drifting ink-wash mist clouds (radial gradient, no hard oval edges)
    for (let i = 0; i < 4; i++) {
      const cx = ((w * (0.18 + i * 0.28) + this.t * (5 + i * 1.8)) % (w + 460)) - 230;
      const cy = h * (0.26 + (i % 2) * 0.16);
      const rx = 210 + i * 26;
      const cg = ctx.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx);
      cg.addColorStop(0, p.mist);
      cg.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, 0.24);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(cx, cy, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 4. Ink-wash mountain layers
    this._drawMountain(ctx, w, h, h * 0.62, h * 0.16, 0.0032, 1.2, p.farMtn);
    this._drawMountain(ctx, w, h, h * 0.72, h * 0.12, 0.0046, 3.8, p.midMtn);

    // 5. Midground atmospheric mist band
    const mistG = ctx.createLinearGradient(0, h * 0.56, 0, h * 0.85);
    mistG.addColorStop(0, 'rgba(0,0,0,0)');
    mistG.addColorStop(0.5, p.mist);
    mistG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mistG;
    ctx.fillRect(0, h * 0.56, w, h * 0.29);

    // 6. Scene-specific silhouette props
    this._drawSilhouette(ctx, w, h, p);

    // 7. Ground stage strip
    const gy = h * 0.76;
    const gg = ctx.createLinearGradient(0, gy, 0, h);
    gg.addColorStop(0, p.ground);
    gg.addColorStop(1, '#090708');
    ctx.fillStyle = gg;
    ctx.fillRect(0, gy, w, h - gy);

    // River reflection shimmer for water/fire themes
    if (p.silhouette === 'ships' || p.silhouette === 'river_city') {
      ctx.save();
      for (let i = 0; i < 12; i++) {
        const ry = gy + 8 + i * ((h - gy) / 14);
        const rw = 40 + Math.sin(this.t * 2 + i * 1.4) * 28 + i * 12;
        ctx.fillStyle = p.silhouette === 'ships' ? 'rgba(249, 115, 22, 0.22)' : 'rgba(147, 197, 253, 0.16)';
        ctx.fillRect(mx - rw * 0.5, ry, rw, 2.5);
      }
      ctx.restore();
    }

    // Subtle antique gold horizon line
    ctx.strokeStyle = 'rgba(200, 160, 85, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();

    // 8. Atmospheric particles
    this._drawParticles(ctx, w, h, p);

    // 9. Soft vignette for crisp foreground contrast
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.45, Math.min(w, h) * 0.26, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(5,4,6,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    ctx.restore();
  }

  _drawMountain(ctx, w, h, baseY, amp, freq, seed, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 24) {
      const n = Math.sin(x * freq + seed) * 0.55 + Math.sin(x * freq * 2.1 + seed * 2.3) * 0.3 + Math.sin(x * freq * 0.45) * 0.15;
      ctx.lineTo(x, baseY - Math.abs(n) * amp);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  _drawSilhouette(ctx, w, h, p) {
    const gy = h * 0.76;
    ctx.save();
    ctx.fillStyle = '#0e0b0d';
    if (p.silhouette === 'peach') {
      // Organic twisted peach boughs framing both sides + soft blossom clusters
      const drawBough = (x0, y0, cx1, cy1, x1, y1, lw) => {
        ctx.strokeStyle = '#190f13';
        ctx.lineCap = 'round';
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(cx1, cy1, x1, y1);
        ctx.stroke();
      };
      drawBough(-18, gy + 8, w * 0.05, h * 0.50, w * 0.18, h * 0.26, 16);
      drawBough(w * 0.07, h * 0.45, w * 0.15, h * 0.40, w * 0.24, h * 0.34, 8);
      drawBough(w + 18, gy + 8, w * 0.95, h * 0.52, w * 0.82, h * 0.28, 16);
      drawBough(w * 0.93, h * 0.46, w * 0.84, h * 0.42, w * 0.76, h * 0.36, 8);

      const clusters = [
        [0.08, 0.34, 72], [0.16, 0.26, 62], [0.22, 0.34, 48], [0.04, 0.24, 58],
        [0.92, 0.35, 70], [0.84, 0.28, 60], [0.77, 0.36, 46], [0.96, 0.24, 56]
      ];
      clusters.forEach(([bx, by, r]) => {
        const bg = ctx.createRadialGradient(w * bx, h * by, r * 0.1, w * bx, h * by, r);
        bg.addColorStop(0, 'rgba(244, 154, 184, 0.36)');
        bg.addColorStop(0.55, 'rgba(218, 118, 154, 0.18)');
        bg.addColorStop(1, 'rgba(218, 118, 154, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(w * bx, h * by, r, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (p.silhouette === 'gate' || p.silhouette === 'banner_gate' || p.silhouette === 'wall' || p.silhouette === 'pine_city') {
      // Fortress wall silhouette with battlements and warm gate lanterns
      const wallTop = gy - h * 0.14;
      ctx.fillRect(0, wallTop + h * 0.04, w, h * 0.12);
      for (let x = 0; x < w; x += 36) {
        ctx.fillRect(x, wallTop + h * 0.02, 20, h * 0.03);
      }
      // Central watchtower
      const tw = Math.min(220, w * 0.22);
      const tx = w * 0.5 - tw * 0.5;
      ctx.fillRect(tx, wallTop - h * 0.05, tw, h * 0.2);
      // Curved eaves roof
      ctx.beginPath();
      ctx.moveTo(tx - 24, wallTop - h * 0.045);
      ctx.lineTo(tx + tw * 0.5, wallTop - h * 0.125);
      ctx.lineTo(tx + tw + 24, wallTop - h * 0.045);
      ctx.closePath();
      ctx.fill();
      // Warm lanterns
      const pulse = 0.7 + Math.sin(this.t * 3.1) * 0.18;
      ctx.fillStyle = `rgba(251, 191, 36, ${pulse})`;
      ctx.beginPath();
      ctx.arc(tx + 24, wallTop + h * 0.01, 5, 0, Math.PI * 2);
      ctx.arc(tx + tw - 24, wallTop + h * 0.01, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.silhouette === 'cottage') {
      // Thatched cottage in snow + warm paper window glow
      const cx = w * 0.5;
      const cw = 150;
      const ch = 64;
      ctx.fillStyle = '#141a20';
      ctx.fillRect(cx - cw * 0.42, gy - ch, cw * 0.84, ch);
      ctx.beginPath();
      ctx.moveTo(cx - cw * 0.58, gy - ch + 4);
      ctx.lineTo(cx, gy - ch - 44);
      ctx.lineTo(cx + cw * 0.58, gy - ch + 4);
      ctx.closePath();
      ctx.fill();
      // Warm candle window
      const glow = 0.75 + Math.sin(this.t * 2.4) * 0.12;
      ctx.fillStyle = `rgba(253, 210, 120, ${glow})`;
      ctx.fillRect(cx - 14, gy - 40, 28, 22);
      // Bamboo strokes on left/right
      ctx.strokeStyle = '#1a2a2e';
      ctx.lineWidth = 4;
      [0.08, 0.12, 0.88, 0.92].forEach(rx => {
        ctx.beginPath();
        ctx.moveTo(w * rx, gy);
        ctx.quadraticCurveTo(w * rx + Math.sin(this.t + rx * 10) * 6, h * 0.5, w * rx + 12, h * 0.25);
        ctx.stroke();
      });
    } else if (p.silhouette === 'ships') {
      // Burning warships silhouette on horizon
      [0.24, 0.48, 0.73].forEach((sx, i) => {
        const bx = w * sx + Math.sin(this.t * 0.8 + i) * 5;
        ctx.fillStyle = '#160908';
        ctx.fillRect(bx - 42, gy - 16, 84, 16);
        ctx.fillRect(bx - 3, gy - 72, 6, 56);
        ctx.beginPath();
        ctx.moveTo(bx + 2, gy - 68);
        ctx.lineTo(bx + 32, gy - 32);
        ctx.lineTo(bx + 2, gy - 26);
        ctx.closePath();
        ctx.fill();
        // Distant fire glow
        const fg = ctx.createRadialGradient(bx, gy - 28, 4, bx, gy - 28, 52);
        fg.addColorStop(0, 'rgba(251, 146, 60, 0.55)');
        fg.addColorStop(1, 'rgba(249, 115, 22, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(bx, gy - 28, 52, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (p.silhouette === 'autumn_camp') {
      // Military banners gently swaying in autumn wind
      [0.16, 0.34, 0.66, 0.84].forEach((bx, i) => {
        const x = w * bx;
        ctx.strokeStyle = '#1c1824';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(x, gy);
        ctx.lineTo(x, gy - 110);
        ctx.stroke();
        const sway = Math.sin(this.t * 2.2 + i * 1.1) * 14;
        ctx.fillStyle = i < 2 ? 'rgba(180, 50, 45, 0.65)' : 'rgba(55, 85, 130, 0.65)';
        ctx.beginPath();
        ctx.moveTo(x, gy - 108);
        ctx.lineTo(x + 36 + sway, gy - 96);
        ctx.lineTo(x + 28 + sway * 0.6, gy - 72);
        ctx.lineTo(x, gy - 76);
        ctx.closePath();
        ctx.fill();
      });
    } else if (p.silhouette === 'river_city') {
      ctx.fillStyle = '#0c1620';
      ctx.fillRect(w * 0.28, gy - 68, w * 0.44, 68);
      for (let x = w * 0.28; x < w * 0.72; x += 28) {
        ctx.fillRect(x, gy - 80, 16, 12);
      }
    }
    ctx.restore();
  }

  _drawParticles(ctx, w, h, p) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      pt.x += pt.speedX + (p.particle === 'petal' || p.particle === 'leaf' || p.particle === 'snow' ? Math.sin(this.t * 1.8 + pt.phase) * 0.45 : 0);
      pt.y += pt.speedY;
      if (pt.y > h + 20 || pt.y < -30 || pt.x < -30 || pt.x > w + 30) {
        this.particles[i] = this._makeParticle(p.particle, false);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = pt.alpha;
      if (p.particle === 'rain') {
        ctx.strokeStyle = p.accent;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y);
        ctx.lineTo(pt.x - 4, pt.y + pt.size);
        ctx.stroke();
      } else if (p.particle === 'petal' || p.particle === 'leaf') {
        ctx.translate(pt.x, pt.y);
        ctx.rotate(this.t * 1.5 + pt.phase);
        ctx.fillStyle = p.particle === 'petal' ? '#f9a8d4' : '#d97706';
        ctx.beginPath();
        ctx.ellipse(0, 0, pt.size, pt.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = p.accent;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}
