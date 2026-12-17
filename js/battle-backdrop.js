// 《吞食三国传》战场七大地形天幕、远景地貌与天气粒子渲染引擎

export function renderBattlefieldSky(battle, ctx, w, gTop) {
  const theme = battle.battlefieldTheme || 'plains';
  const skyGrad = ctx.createLinearGradient(0, 0, 0, gTop);

  if (theme === 'naval') {
    // 🔵 江东水战 · 烟波浩渺之江天水色
    skyGrad.addColorStop(0, "#082f49");
    skyGrad.addColorStop(0.35, "#0369a1");
    skyGrad.addColorStop(0.75, "#38bdf8");
    skyGrad.addColorStop(1, "#bae6fd");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 江天冷月银辉
    const moonX = w * 0.16, moonY = 56;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 14, moonX, moonY, 60);
    moonGlow.addColorStop(0, "rgba(224, 242, 254, 0.9)");
    moonGlow.addColorStop(0.4, "rgba(56, 189, 248, 0.25)");
    moonGlow.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 60, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#f0f9ff";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
    ctx.fill();

  } else if (theme === 'mountain') {
    // 🟣 崇山峻岭 · 落凤坡与定军山高山暮色
    skyGrad.addColorStop(0, "#1e1b4b");
    skyGrad.addColorStop(0.4, "#3730a3");
    skyGrad.addColorStop(0.75, "#818cf8");
    skyGrad.addColorStop(1, "#fed7aa");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 晚霞余晖残阳
    const sunX = w * 0.82, sunY = 70;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 50);
    sunGlow.addColorStop(0, "rgba(254, 215, 170, 0.95)");
    sunGlow.addColorStop(0.4, "rgba(249, 115, 22, 0.35)");
    sunGlow.addColorStop(1, "rgba(249, 115, 22, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 50, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fdba74";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 14, 0, Math.PI * 2);
    ctx.fill();

  } else if (theme === 'night_fire') {
    // 🔴 烽火夜战 · 宛城火海与下邳夜围
    skyGrad.addColorStop(0, "#030712");
    skyGrad.addColorStop(0.35, "#1e1b4b");
    skyGrad.addColorStop(0.7, "#7f1d1d");
    skyGrad.addColorStop(1, "#ea580c");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 夜空点点繁星
    ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
    const starSeed = [23, 78, 145, 220, 310, 420, 530, 640, 750, 860];
    starSeed.forEach((sx, idx) => {
      const sy = 15 + ((idx * 37) % 55);
      ctx.fillRect(sx % w, sy, 2, 2);
    });

    // 猩红血月
    const moonX = w * 0.85, moonY = 55;
    const moonGlow = ctx.createRadialGradient(moonX, moonY, 14, moonX, moonY, 58);
    moonGlow.addColorStop(0, "rgba(254, 202, 202, 0.95)");
    moonGlow.addColorStop(0.35, "rgba(239, 68, 68, 0.35)");
    moonGlow.addColorStop(1, "rgba(239, 68, 68, 0)");
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 58, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fca5a5";
    ctx.beginPath();
    ctx.arc(moonX, moonY, 16, 0, Math.PI * 2);
    ctx.fill();

  } else if (theme === 'snow') {
    // ❄️ 塞北雪原 · 凛冬风雪与寒白冻空
    skyGrad.addColorStop(0, "#1e293b");
    skyGrad.addColorStop(0.35, "#334155");
    skyGrad.addColorStop(0.7, "#64748b");
    skyGrad.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 寒冬惨白苍阳
    const sunX = w * 0.78, sunY = 55;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 50);
    sunGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
    sunGlow.addColorStop(0.4, "rgba(203, 213, 225, 0.35)");
    sunGlow.addColorStop(1, "rgba(203, 213, 225, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 50, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 14, 0, Math.PI * 2);
    ctx.fill();

  } else if (theme === 'volcano') {
    // 🌋 烈焰焦土 · 浓烟蔽日与熔岩赤空
    skyGrad.addColorStop(0, "#09090b");
    skyGrad.addColorStop(0.25, "#270707");
    skyGrad.addColorStop(0.65, "#7f1d1d");
    skyGrad.addColorStop(1, "#c2410c");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 火山滚滚火云
    const cloudGlow = ctx.createRadialGradient(w * 0.45, 50, 20, w * 0.45, 50, 140);
    cloudGlow.addColorStop(0, "rgba(249, 115, 22, 0.45)");
    cloudGlow.addColorStop(0.6, "rgba(127, 29, 29, 0.2)");
    cloudGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = cloudGlow;
    ctx.beginPath();
    ctx.arc(w * 0.45, 50, 140, 0, Math.PI * 2);
    ctx.fill();

  } else if (theme === 'desert') {
    // 🟡 西凉关陇 · 狂沙漫卷与大漠孤烟
    skyGrad.addColorStop(0, "#78350f");
    skyGrad.addColorStop(0.35, "#b45309");
    skyGrad.addColorStop(0.75, "#f59e0b");
    skyGrad.addColorStop(1, "#fef08a");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    // 大漠炙热巨日
    const sunX = w * 0.22, sunY = 65;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 15, sunX, sunY, 65);
    sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    sunGlow.addColorStop(0.4, "rgba(245, 158, 11, 0.35)");
    sunGlow.addColorStop(1, "rgba(245, 158, 11, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 65, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef9c3";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 18, 0, Math.PI * 2);
    ctx.fill();

  } else {
    // 🟢 中原原野 (默认)
    skyGrad.addColorStop(0, "#1d4ed8");
    skyGrad.addColorStop(0.4, "#38bdf8");
    skyGrad.addColorStop(0.8, "#bae6fd");
    skyGrad.addColorStop(1, "#fed7aa");
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, battle.canvas.height);

    const sunX = 85, sunY = 60;
    const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 55);
    sunGlow.addColorStop(0, "rgba(254, 240, 138, 0.95)");
    sunGlow.addColorStop(0.35, "rgba(251, 191, 36, 0.35)");
    sunGlow.addColorStop(1, "rgba(251, 191, 36, 0)");
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sunX, sunY, 55, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 16, 0, Math.PI * 2);
    ctx.fill();
  }

  if (battle._renderingBackdrop) return;

  // 绘制苍穹漂浮云雾
  const drawCloud = (cx, cy, scale, color = "rgba(255, 255, 255, 0.85)") => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(0, 6, 20, 0, Math.PI * 2);
    ctx.arc(18, 8, 16, 0, Math.PI * 2);
    ctx.arc(-18, 8, 16, 0, Math.PI * 2);
    ctx.arc(36, 12, 11, 0, Math.PI * 2);
    ctx.arc(-36, 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  const cloudBase = battle.cloudOffset || 0;
  const cloudColor = (theme === 'night_fire') ? "rgba(75, 85, 99, 0.55)" : (theme === 'desert' ? "rgba(253, 230, 138, 0.65)" : "rgba(255, 255, 255, 0.85)");
  drawCloud(((cloudBase * 0.45 + 180) % (w + 260)) - 130, 42, 0.95, cloudColor);
  drawCloud(((cloudBase * 0.3 + 520) % (w + 260)) - 130, 65, 0.8, cloudColor);
  drawCloud(((cloudBase * 0.2 + 860) % (w + 260)) - 130, 36, 1.15, cloudColor);

  // 苍穹南飞墨色归雁 (中原与水战主题专属)
  if (theme === 'plains' || theme === 'naval') {
    const wingAngle = Math.sin(battle.geeseWingTimer) * 0.45;
    ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
    battle.wildGeese.forEach(g => {
      const gx = battle.geeseFlockX + g.relX;
      const gy = battle.geeseFlockY + g.relY;
      if (gx > -20 && gx < w + 20) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(g.scale, g.scale);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-5, -5 - wingAngle * 6, -11, -3 - wingAngle * 8);
        ctx.quadraticCurveTo(-5, -2 - wingAngle * 3, 0, 1);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(5, -5 - wingAngle * 6, 11, -3 - wingAngle * 8);
        ctx.quadraticCurveTo(5, -2 - wingAngle * 3, 0, 1);
        ctx.fill();
        ctx.restore();
      }
    });
  }
}


export function renderBattlefieldFarScenery(battle, ctx, w, gTop) {
  const theme = battle.battlefieldTheme || 'plains';

  if (theme === 'naval') {
    // 🔵 江东水战 · 远江群山、泊锚战船楼橹与水墨帆影
    ctx.fillStyle = "#0e7490";
    ctx.beginPath();
    ctx.moveTo(0, gTop - 25);
    ctx.quadraticCurveTo(w * 0.2, gTop - 90, w * 0.42, gTop - 40);
    ctx.quadraticCurveTo(w * 0.65, gTop - 110, w * 0.88, gTop - 45);
    ctx.lineTo(w, gTop - 70);
    ctx.lineTo(w, gTop - 25);
    ctx.closePath();
    ctx.fill();

    // 近景江心连环艨艟楼船剪影 (古代战船桅杆帆影)
    const drawWarshipSilhouette = (bx, by, scale) => {
      ctx.save();
      ctx.translate(bx, by);
      ctx.scale(scale, scale);
      // 船体
      ctx.fillStyle = "#164e63";
      ctx.beginPath();
      ctx.moveTo(-35, 0); ctx.lineTo(-45, -12); ctx.lineTo(45, -12); ctx.lineTo(35, 0);
      ctx.closePath(); ctx.fill();
      // 楼橹
      ctx.fillRect(-15, -28, 30, 16);
      ctx.fillRect(-8, -38, 16, 10);
      // 主桅杆与船帆
      ctx.strokeStyle = "#083344";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(0, -60);
      ctx.moveTo(-16, -12); ctx.lineTo(-16, -48);
      ctx.stroke();
      // 军帆
      ctx.fillStyle = "rgba(207, 250, 254, 0.45)";
      ctx.beginPath();
      ctx.moveTo(0, -58); ctx.quadraticCurveTo(16, -42, 0, -26); ctx.fill();
      // 军旗
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(0, -60); ctx.lineTo(12, -56); ctx.lineTo(0, -52); ctx.fill();
      ctx.restore();
    };

    drawWarshipSilhouette(w * 0.28, gTop - 25, 0.75);
    drawWarshipSilhouette(w * 0.52, gTop - 20, 0.95);
    drawWarshipSilhouette(w * 0.76, gTop - 28, 0.7);

  } else if (theme === 'mountain') {
    // 🟣 崇山峻岭 · 落凤险峡、千仞悬崖与孤松险峰
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(0, gTop - 110);
    ctx.lineTo(w * 0.16, gTop - 180);
    ctx.lineTo(w * 0.32, gTop - 95);
    ctx.lineTo(w * 0.55, gTop - 195);
    ctx.lineTo(w * 0.74, gTop - 120);
    ctx.lineTo(w * 0.9, gTop - 175);
    ctx.lineTo(w, gTop - 105);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    // 近景落凤峡谷岩壁
    ctx.fillStyle = "#475569";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(0, gTop - 65);
    ctx.quadraticCurveTo(w * 0.25, gTop - 130, w * 0.45, gTop - 55);
    ctx.quadraticCurveTo(w * 0.7, gTop - 125, w, gTop - 60);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    // 悬崖峭壁绝顶孤松
    const drawCliffPine = (px, py, scale) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(scale, scale);
      ctx.strokeStyle = "#1c1917";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(12, -18, 4, -32);
      ctx.quadraticCurveTo(-6, -42, 10, -50);
      ctx.stroke();
      ctx.fillStyle = "#14532d";
      ctx.beginPath();
      ctx.arc(10, -50, 14, 0, Math.PI * 2);
      ctx.arc(-2, -38, 10, 0, Math.PI * 2);
      ctx.arc(20, -38, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    drawCliffPine(w * 0.16, gTop - 95, 0.85);
    drawCliffPine(w * 0.72, gTop - 90, 0.95);

  } else if (theme === 'night_fire') {
    // 🔴 烽火夜战 · 宛城火海、烽火连天残堡与浓烟烈焰
    ctx.fillStyle = "#450a0a";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(0, gTop - 75);
    ctx.lineTo(w * 0.22, gTop - 125);
    ctx.lineTo(w * 0.45, gTop - 80);
    ctx.lineTo(w * 0.68, gTop - 135);
    ctx.lineTo(w * 0.88, gTop - 85);
    ctx.lineTo(w, gTop - 110);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    // 远景燃烧的烽火箭楼与烈火
    const drawBurningTower = (tx, ty) => {
      ctx.save();
      ctx.translate(tx, ty);
      ctx.fillStyle = "#1c1917";
      ctx.fillRect(-8, -45, 16, 45);
      ctx.fillRect(-14, -50, 28, 8);
      const t = (battle.battleDurationFrames || 0) * 0.15;
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.moveTo(-10, -50);
      ctx.quadraticCurveTo(0, -68 + Math.sin(t) * 6, 10, -50);
      ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath();
      ctx.moveTo(-6, -50);
      ctx.quadraticCurveTo(0, -62 + Math.cos(t) * 4, 6, -50);
      ctx.fill();
      ctx.restore();
    };
    drawBurningTower(w * 0.35, gTop);
    drawBurningTower(w * 0.65, gTop);

  } else if (theme === 'snow') {
    // ❄️ 塞北雪原 · 积雪群峰与傲雪寒松
    ctx.fillStyle = "#334155";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(w * 0.18, gTop - 130);
    ctx.lineTo(w * 0.38, gTop - 70);
    ctx.lineTo(w * 0.62, gTop - 150);
    ctx.lineTo(w * 0.85, gTop - 85);
    ctx.lineTo(w, gTop - 120);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    // 白雪皑皑山尖积雪
    ctx.fillStyle = "#ffffff";
    const drawSnowCap = (px, py, wDelta) => {
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px - wDelta, py + 35);
      ctx.lineTo(px + wDelta, py + 35);
      ctx.closePath();
      ctx.fill();
    };
    drawSnowCap(w * 0.18, gTop - 130, 28);
    drawSnowCap(w * 0.62, gTop - 150, 36);
    drawSnowCap(w, gTop - 120, 25);

    // 傲雪寒松
    const drawSnowPine = (px, py) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.fillStyle = "#1e293b";
      ctx.fillRect(-2, -30, 4, 30);
      ctx.fillStyle = "#1e3a5f";
      ctx.beginPath();
      ctx.moveTo(0, -45); ctx.lineTo(-14, -25); ctx.lineTo(14, -25); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.moveTo(0, -45); ctx.lineTo(-8, -32); ctx.lineTo(8, -32); ctx.closePath(); ctx.fill();
      ctx.restore();
    };
    drawSnowPine(w * 0.28, gTop);
    drawSnowPine(w * 0.76, gTop);

  } else if (theme === 'volcano') {
    // 🌋 烈焰焦土 · 火山黑岩与喷薄熔岩脉
    ctx.fillStyle = "#18181b";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(w * 0.25, gTop - 145);
    ctx.lineTo(w * 0.5, gTop - 80);
    ctx.lineTo(w * 0.75, gTop - 160);
    ctx.lineTo(w, gTop - 95);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    // 火山喷涌熔岩脉
    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, gTop - 140); ctx.lineTo(w * 0.28, gTop - 90); ctx.lineTo(w * 0.32, gTop - 40);
    ctx.moveTo(w * 0.75, gTop - 155); ctx.lineTo(w * 0.72, gTop - 100); ctx.lineTo(w * 0.68, gTop - 35);
    ctx.stroke();
    ctx.shadowBlur = 0;

  } else if (theme === 'desert') {
    // 🟡 西凉关陇 · 漫天沙丘、汉代烽燧边塞与枯木胡杨
    ctx.fillStyle = "#b45309";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.quadraticCurveTo(w * 0.25, gTop - 110, w * 0.5, gTop - 45);
    ctx.quadraticCurveTo(w * 0.78, gTop - 120, w, gTop - 55);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    const drawDesertRampart = (rx, ry) => {
      ctx.save();
      ctx.translate(rx, ry);
      ctx.fillStyle = "#78350f";
      ctx.beginPath();
      ctx.moveTo(-22, 0); ctx.lineTo(-16, -42); ctx.lineTo(16, -42); ctx.lineTo(22, 0);
      ctx.closePath(); ctx.fill();
      ctx.fillRect(-14, -48, 6, 6); ctx.fillRect(8, -48, 6, 6);
      ctx.restore();
    };
    drawDesertRampart(w * 0.48, gTop);

    const drawDryPoplar = (px, py) => {
      ctx.save();
      ctx.translate(px, py);
      ctx.strokeStyle = "#451a03";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(-4, -28); ctx.lineTo(-14, -42);
      ctx.moveTo(-4, -28); ctx.lineTo(12, -40);
      ctx.stroke();
      ctx.restore();
    };
    drawDryPoplar(w * 0.2, gTop);
    drawDryPoplar(w * 0.82, gTop);

  } else {
    // 🟢 中原原野 · 双层青黛翠峦与水车磨坊 (默认)
    ctx.fillStyle = "#93c5fd";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.lineTo(0, gTop - 85);
    ctx.lineTo(w * 0.14, gTop - 145);
    ctx.lineTo(w * 0.28, gTop - 95);
    ctx.lineTo(w * 0.46, gTop - 160);
    ctx.lineTo(w * 0.64, gTop - 105);
    ctx.lineTo(w * 0.82, gTop - 150);
    ctx.lineTo(w, gTop - 90);
    ctx.lineTo(w, gTop);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#6ee7b7";
    ctx.beginPath();
    ctx.moveTo(0, gTop);
    ctx.quadraticCurveTo(w * 0.18, gTop - 80, w * 0.38, gTop - 45);
    ctx.quadraticCurveTo(w * 0.58, gTop - 95, w * 0.8, gTop - 50);
    ctx.quadraticCurveTo(w * 0.92, gTop - 75, w, gTop);
    ctx.closePath();
    ctx.fill();

    const millX = w * 0.5;
    const millY = gTop - 48;
    ctx.fillStyle = "#78350f";
    ctx.fillRect(millX - 5, millY, 10, 26);
    if (!battle._renderingBackdrop) {
      ctx.save();
      ctx.translate(millX, millY);
      ctx.rotate(battle.windmillAngle);
      ctx.strokeStyle = "#ca8a04";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(-16, 0); ctx.lineTo(16, 0);
      ctx.moveTo(0, -16); ctx.lineTo(0, 16);
      ctx.stroke();
      ctx.restore();
    }
  }
}


export function renderBattlefieldGround(battle, ctx, w, gTop) {
  const theme = battle.battlefieldTheme || 'plains';
  const bottomH = battle.canvas.height - gTop;

  if (theme === 'naval') {
    // 🔵 江东水战 · 连环战船宽厚战板与铁索浮桥
    const waveT = (battle.battleDurationFrames || 0) * 0.05;
    const waterGrad = ctx.createLinearGradient(0, gTop - 12, 0, battle.canvas.height);
    waterGrad.addColorStop(0, "#0369a1");
    waterGrad.addColorStop(0.5, "#0284c7");
    waterGrad.addColorStop(1, "#082f49");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, gTop - 10, w, bottomH + 10);

    // 江水翻涌浪花
    if (!battle._renderingBackdrop) {
      ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x < w; x += 30) {
        const wy = gTop - 6 + Math.sin(waveT + x * 0.04) * 3;
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // 连环战船厚重橡木战板 (Pontoon Warship Deck)
    const deckGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    deckGrad.addColorStop(0, "#78350f");
    deckGrad.addColorStop(0.3, "#92400e");
    deckGrad.addColorStop(1, "#451a03");
    ctx.fillStyle = deckGrad;
    ctx.fillRect(0, gTop, w, bottomH);

    // 船板拼缝与铜钉
    ctx.strokeStyle = "rgba(41, 30, 19, 0.7)";
    ctx.lineWidth = 2;
    for (let y = gTop + 10; y < battle.canvas.height; y += 14) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
    ctx.strokeStyle = "rgba(30, 20, 12, 0.5)";
    ctx.lineWidth = 1.5;
    for (let x = 40; x < w; x += 65) {
      ctx.beginPath(); ctx.moveTo(x, gTop); ctx.lineTo(x, battle.canvas.height); ctx.stroke();
    }

    // 连环粗大铁索
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 3.5;
    ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(0, gTop + 4); ctx.lineTo(w, gTop + 4); ctx.stroke();
    ctx.setLineDash([]);

    // 战船防护围栏
    ctx.fillStyle = "#b45309";
    for (let x = 15; x < w; x += 45) {
      ctx.fillRect(x, gTop - 5, 4, 8);
    }

  } else if (theme === 'mountain') {
    // 🟣 崇山峻岭 · 崎岖险隘岩道、碎石与险崖
    ctx.fillStyle = "#64748b";
    ctx.fillRect(0, gTop - 4, w, 8);

    const passGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    passGrad.addColorStop(0, "#57534e");
    passGrad.addColorStop(0.4, "#44403c");
    passGrad.addColorStop(1, "#292524");
    ctx.fillStyle = passGrad;
    ctx.fillRect(0, gTop + 4, w, bottomH - 4);

    ctx.strokeStyle = "rgba(28, 25, 23, 0.6)";
    ctx.lineWidth = 2;
    for (let x = 30; x < w; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, gTop + 8);
      ctx.lineTo(x + 18, gTop + 22);
      ctx.lineTo(x + 35, gTop + 14);
      ctx.stroke();
    }

    const drawRock = (rx, ry, rw, rh) => {
      ctx.fillStyle = "#78716c";
      ctx.beginPath(); ctx.ellipse(rx, ry, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
    };
    drawRock(180, gTop + 24, 8, 5);
    drawRock(360, gTop + 16, 6, 4);
    drawRock(w * 0.52, gTop + 28, 9, 6);
    drawRock(w * 0.75, gTop + 20, 7, 5);

  } else if (theme === 'night_fire') {
    // 🔴 烽火夜战 · 焦黑火海焦土与熔岩裂缝
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(0, gTop - 4, w, 6);

    const burntGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    burntGrad.addColorStop(0, "#292524");
    burntGrad.addColorStop(0.4, "#1c1917");
    burntGrad.addColorStop(1, "#0c0a09");
    ctx.fillStyle = burntGrad;
    ctx.fillRect(0, gTop + 2, w, bottomH - 2);

    ctx.strokeStyle = "rgba(239, 68, 68, 0.75)";
    ctx.lineWidth = 2.5;
    ctx.shadowColor = "#f97316";
    ctx.shadowBlur = 8;
    for (let x = 50; x < w; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, gTop + 10); ctx.lineTo(x + 22, gTop + 18); ctx.lineTo(x + 45, gTop + 12);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

    const drawGroundTorch = (tx, ty) => {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(tx - 2, ty - 22, 4, 22);
      ctx.fillStyle = "#ef4444";
      ctx.beginPath(); ctx.arc(tx, ty - 24, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#facc15";
      ctx.beginPath(); ctx.arc(tx, ty - 24, 2.5, 0, Math.PI * 2); ctx.fill();
    };
    drawGroundTorch(190, gTop + 12);
    drawGroundTorch(w * 0.5, gTop + 10);
    drawGroundTorch(w - 220, gTop + 12);

  } else if (theme === 'snow') {
    // ❄️ 塞北雪原 · 积雪厚冰地表与车辙冰纹
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, gTop - 5, w, 7);

    const snowGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    snowGrad.addColorStop(0, "#f1f5f9");
    snowGrad.addColorStop(0.35, "#e2e8f0");
    snowGrad.addColorStop(1, "#94a3b8");
    ctx.fillStyle = snowGrad;
    ctx.fillRect(0, gTop + 2, w, bottomH - 2);

    // 冰雪车辙印与冰晶反光
    ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
    ctx.lineWidth = 2;
    for (let y = gTop + 10; y < battle.canvas.height; y += 14) {
      ctx.beginPath();
      for (let x = 0; x < w; x += 35) {
        const sy = y + Math.sin(x * 0.08) * 2;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();
    }

  } else if (theme === 'volcano') {
    // 🌋 烈焰焦土 · 焦黑火山岩与熔岩翻涌地缝
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, gTop - 4, w, 6);

    const lavaGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    lavaGrad.addColorStop(0, "#1c1917");
    lavaGrad.addColorStop(0.4, "#09090b");
    lavaGrad.addColorStop(1, "#000000");
    ctx.fillStyle = lavaGrad;
    ctx.fillRect(0, gTop + 2, w, bottomH - 2);

    // 灼热熔岩地缝
    ctx.strokeStyle = "rgba(249, 115, 22, 0.85)";
    ctx.lineWidth = 3;
    ctx.shadowColor = "#ef4444";
    ctx.shadowBlur = 10;
    for (let x = 40; x < w; x += 110) {
      ctx.beginPath();
      ctx.moveTo(x, gTop + 10); ctx.lineTo(x + 24, gTop + 20); ctx.lineTo(x + 50, gTop + 12);
      ctx.stroke();
    }
    ctx.shadowBlur = 0;

  } else if (theme === 'desert') {
    // 🟡 西凉关陇 · 狂沙大漠古道与风蚀波纹
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(0, gTop - 4, w, 6);

    const sandGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    sandGrad.addColorStop(0, "#ca8a04");
    sandGrad.addColorStop(0.35, "#b45309");
    sandGrad.addColorStop(1, "#78350f");
    ctx.fillStyle = sandGrad;
    ctx.fillRect(0, gTop + 2, w, bottomH - 2);

    ctx.strokeStyle = "rgba(161, 98, 7, 0.55)";
    ctx.lineWidth = 2;
    for (let y = gTop + 10; y < battle.canvas.height; y += 12) {
      ctx.beginPath();
      for (let x = 0; x < w; x += 40) {
        const sy = y + Math.sin(x * 0.05) * 2;
        if (x === 0) ctx.moveTo(x, sy);
        else ctx.lineTo(x, sy);
      }
      ctx.stroke();
    }

  } else {
    // 🟢 中原原野 · 草坪路肩与军旅大道 (默认)
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(0, gTop - 6, w, 10);

    const roadGrad = ctx.createLinearGradient(0, gTop, 0, battle.canvas.height);
    roadGrad.addColorStop(0, "#ca8a04");
    roadGrad.addColorStop(0.35, "#a16207");
    roadGrad.addColorStop(1, "#713f12");
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, gTop + 4, w, bottomH - 4);

    // 车辙双印
    ctx.strokeStyle = "rgba(113, 63, 18, 0.45)";
    ctx.lineWidth = 3;
    ctx.setLineDash([18, 12]);
    ctx.beginPath();
    ctx.moveTo(0, gTop + 14); ctx.lineTo(w, gTop + 14);
    ctx.moveTo(0, gTop + 24); ctx.lineTo(w, gTop + 24);
    ctx.stroke();
    ctx.setLineDash([]);

    const drawGrassTuft = (gx, gy) => {
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, gy); ctx.lineTo(gx - 4, gy - 7);
      ctx.moveTo(gx, gy); ctx.lineTo(gx, gy - 9);
      ctx.moveTo(gx, gy); ctx.lineTo(gx + 4, gy - 7);
      ctx.stroke();
    };
    drawGrassTuft(140, gTop + 3);
    drawGrassTuft(320, gTop + 2);
    drawGrassTuft(w * 0.55, gTop + 3);
    drawGrassTuft(w * 0.78, gTop + 2);
    drawGrassTuft(w - 180, gTop + 3);

    if (battle._renderingBackdrop) return;
    const reedTime = (battle.battleDurationFrames || 0) * 0.04;
    const drawReedCluster = (rx, ry, count = 5, baseHeight = 26) => {
      for (let i = 0; i < count; i++) {
        const rPhase = i * 0.75 + rx * 0.02;
        const sway = Math.sin(reedTime + rPhase) * (5 + i * 1.2);
        const h = baseHeight + (i % 3) * 5;
        ctx.strokeStyle = (i % 2 === 0) ? "#65a30d" : "#84cc16";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx + (i - count / 2) * 4, ry);
        ctx.quadraticCurveTo(rx + (i - count / 2) * 4 + sway * 0.5, ry - h * 0.6, rx + (i - count / 2) * 4 + sway, ry - h);
        ctx.stroke();
        ctx.fillStyle = (i % 2 === 0) ? "#fef08a" : "#fef9c3";
        ctx.beginPath();
        ctx.ellipse(rx + (i - count / 2) * 4 + sway, ry - h, 2, 4.5, sway * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawReedCluster(120, gTop - 2, 5, 24);
    drawReedCluster(260, gTop - 3, 6, 26);
    drawReedCluster(w * 0.38, gTop - 2, 6, 28);
    drawReedCluster(w * 0.62, gTop - 3, 5, 25);
    drawReedCluster(w * 0.84, gTop - 4, 6, 27);
  }
}


export function renderBackdropAnimations(battle, ctx, w, gTop) {
  const theme = battle.battlefieldTheme || 'plains';
  // 1. 漂浮云雾与飞雁
  const cloudBase = battle.cloudOffset || 0;
  const cloudColor = (theme === 'night_fire') ? "rgba(75, 85, 99, 0.55)" : (theme === 'desert' ? "rgba(253, 230, 138, 0.65)" : "rgba(255, 255, 255, 0.85)");
  const drawCloud = (cx, cy, scale) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);
    ctx.fillStyle = cloudColor;
    ctx.beginPath();
    ctx.arc(0, 6, 20, 0, Math.PI * 2);
    ctx.arc(18, 8, 16, 0, Math.PI * 2);
    ctx.arc(-18, 8, 16, 0, Math.PI * 2);
    ctx.arc(36, 12, 11, 0, Math.PI * 2);
    ctx.arc(-36, 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };
  drawCloud(((cloudBase * 0.45 + 180) % (w + 260)) - 130, 42, 0.95);
  drawCloud(((cloudBase * 0.3 + 520) % (w + 260)) - 130, 65, 0.8);
  drawCloud(((cloudBase * 0.2 + 860) % (w + 260)) - 130, 36, 1.15);

  if (theme === 'plains' || theme === 'naval') {
    const wingAngle = Math.sin(battle.geeseWingTimer) * 0.45;
    ctx.fillStyle = "rgba(15, 23, 42, 0.65)";
    battle.wildGeese.forEach(g => {
      const gx = battle.geeseFlockX + g.relX;
      const gy = battle.geeseFlockY + g.relY;
      if (gx > -20 && gx < w + 20) {
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(g.scale, g.scale);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(-5, -5 - wingAngle * 6, -11, -3 - wingAngle * 8);
        ctx.quadraticCurveTo(-5, -2 - wingAngle * 3, 0, 1);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(5, -5 - wingAngle * 6, 11, -3 - wingAngle * 8);
        ctx.quadraticCurveTo(5, -2 - wingAngle * 3, 0, 1);
        ctx.fill();
        ctx.restore();
      }
    });
  }

  // 2. 主题前景动态元素（江浪/风车/芦苇）
  if (theme === 'naval') {
    const waveT = (battle.battleDurationFrames || 0) * 0.05;
    ctx.strokeStyle = "rgba(224, 242, 254, 0.45)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = 0; x < w; x += 30) {
      const wy = gTop - 6 + Math.sin(waveT + x * 0.04) * 3;
      if (x === 0) ctx.moveTo(x, wy);
      else ctx.lineTo(x, wy);
    }
    ctx.stroke();
  } else if (theme === 'plains') {
    const millX = w * 0.5;
    const millY = gTop - 48;
    ctx.save();
    ctx.translate(millX, millY);
    ctx.rotate(battle.windmillAngle);
    ctx.strokeStyle = "#ca8a04";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-16, 0); ctx.lineTo(16, 0);
    ctx.moveTo(0, -16); ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();

    const reedTime = (battle.battleDurationFrames || 0) * 0.04;
    const drawReedCluster = (rx, ry, count = 5, baseHeight = 26) => {
      for (let i = 0; i < count; i++) {
        const rPhase = i * 0.75 + rx * 0.02;
        const sway = Math.sin(reedTime + rPhase) * (5 + i * 1.2);
        const h = baseHeight + (i % 3) * 5;
        ctx.strokeStyle = (i % 2 === 0) ? "#65a30d" : "#84cc16";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(rx + (i - count / 2) * 4, ry);
        ctx.quadraticCurveTo(rx + (i - count / 2) * 4 + sway * 0.5, ry - h * 0.6, rx + (i - count / 2) * 4 + sway, ry - h);
        ctx.stroke();
        ctx.fillStyle = (i % 2 === 0) ? "#fef08a" : "#fef9c3";
        ctx.beginPath();
        ctx.ellipse(rx + (i - count / 2) * 4 + sway, ry - h, 2, 4.5, sway * 0.04, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    drawReedCluster(120, gTop - 2, 5, 24);
    drawReedCluster(260, gTop - 3, 6, 26);
    drawReedCluster(w * 0.38, gTop - 2, 6, 28);
    drawReedCluster(w * 0.62, gTop - 3, 5, 25);
    drawReedCluster(w * 0.84, gTop - 4, 6, 27);
  }
}


export function renderWeatherParticles(battle, ctx) {
  if (!battle.weatherParticles || battle.weatherParticles.length === 0) return;

  for (let i = 0; i < battle.weatherParticles.length; i++) {
    const p = battle.weatherParticles[i];
    if (p.type === 'ember') {
      ctx.fillStyle = "rgba(249, 115, 22, 0.3)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = p.color || "#ef4444";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'snow') {
      ctx.fillStyle = "rgba(147, 197, 253, 0.32)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * 1.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'mist') {
      ctx.fillStyle = "rgba(224, 242, 254, 0.28)";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.type === 'sand') {
      ctx.fillStyle = p.color || "#ca8a04";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size * 1.8, p.size * 0.6, (p.rot || 0) - Math.PI / 12, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.globalAlpha = p.alpha || 0.75;
      ctx.fillStyle = p.color || "#fbcfe8";
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.5, p.rot || 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

