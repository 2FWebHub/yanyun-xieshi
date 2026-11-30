(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function createAmbientParticle(theme, w, h, randomY) {
    var rises = theme === 'ember' || theme === 'dragon_mist' || theme === 'fox_fire' || theme === 'lotus_divine';
    var y = randomY ? Math.random() * h : rises ? h + 14 : -14;

    if (theme === 'bamboo') {
      return {
        theme: 'bamboo',
        x: Math.random() * (w + 60) - 20,
        y: y,
        vx: -0.45 - Math.random() * 0.65,
        vy: 0.65 + Math.random() * 0.75,
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        alpha: 0.45 + Math.random() * 0.4
      };
    }
    if (theme === 'snow') {
      return {
        theme: 'snow',
        x: Math.random() * w,
        y: y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: 0.55 + Math.random() * 0.85,
        size: 2.2 + Math.random() * 3.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.5 + Math.random() * 0.45
      };
    }
    if (theme === 'ember') {
      return {
        theme: 'ember',
        x: Math.random() * w,
        y: y,
        vx: (Math.random() - 0.5) * 0.6,
        vy: -0.7 - Math.random() * 1.1,
        size: 2 + Math.random() * 3.2,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.45
      };
    }
    if (theme === 'sakura_gold') {
      return {
        theme: 'sakura_gold',
        x: Math.random() * (w + 40) - 20,
        y: y,
        vx: -0.35 + Math.random() * 0.7,
        vy: 0.55 + Math.random() * 0.75,
        size: 4.5 + Math.random() * 4.5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.06,
        phase: Math.random() * Math.PI * 2,
        isGold: Math.random() > 0.72,
        alpha: 0.6 + Math.random() * 0.35
      };
    }
    if (theme === 'dragon_mist') {
      return {
        theme: 'dragon_mist',
        x: Math.random() * w,
        y: y,
        vx: (Math.random() - 0.5) * 0.45,
        vy: -0.55 - Math.random() * 0.9,
        size: 2.8 + Math.random() * 4.2,
        phase: Math.random() * Math.PI * 2,
        isGold: Math.random() > 0.75,
        alpha: 0.45 + Math.random() * 0.4
      };
    }
    if (theme === 'fox_fire') {
      return {
        theme: 'fox_fire',
        x: Math.random() * w,
        y: y,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -0.45 - Math.random() * 0.8,
        size: 4 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.6 + Math.random() * 0.35
      };
    }
    if (theme === 'starlight') {
      return {
        theme: 'starlight',
        x: Math.random() * w,
        y: randomY ? Math.random() * h : Math.random() * h,
        vx: (Math.random() - 0.5) * 0.2,
        vy: (Math.random() - 0.5) * 0.2,
        size: 3.5 + Math.random() * 4.5,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.55
      };
    }
    if (theme === 'phoenix_feather') {
      return {
        theme: 'phoenix_feather',
        x: Math.random() * (w + 40) - 20,
        y: y,
        vx: (Math.random() - 0.5) * 0.7,
        vy: 0.45 + Math.random() * 0.8,
        size: 6 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.05,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.65 + Math.random() * 0.35
      };
    }
    if (theme === 'lotus_divine') {
      return {
        theme: 'lotus_divine',
        x: Math.random() * w,
        y: y,
        vx: (Math.random() - 0.5) * 0.4,
        vy: -0.55 - Math.random() * 0.8,
        size: 5 + Math.random() * 4.5,
        rot: (Math.random() - 0.5) * 0.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.6 + Math.random() * 0.38
      };
    }
    // butterfly (xuanmo)
    return {
      theme: 'butterfly',
      x: Math.random() * w,
      y: randomY ? Math.random() * h : h * (0.2 + Math.random() * 0.7),
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.35 + Math.random() * 0.5),
      vy: (Math.random() - 0.5) * 0.4,
      size: 5 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.55 + Math.random() * 0.35
    };
  }

  function StageFX(canvas, options) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.opts = options || {};
    this.mode = this.opts.mode || 'battle';
    this.outfitId = this.opts.outfitId || 'qinghe';
    this.w = 600;
    this.h = 340;
    this.dpr = 1;
    this.running = false;
    this.rafId = 0;
    this.lastTs = 0;

    this.ambient = [];
    this.sparks = [];
    this.rings = [];
    this.slashes = [];
    this.popups = [];
    this.vignetteAlpha = 0;
    this.telegraph = null;
    this.sandstormActive = false;
    this.sandPhase = 0;
    this.rainMode = 'off';
    this.rainPhase = 0;
    this.taixuPhase2 = false;
    this.taixuPhase = 0;
    this.stunActive = false;
    this.stunPhase = 0;
    this.clashState = null;

    this.resize();
    this.resetAmbient();
  }

  StageFX.prototype.resize = function () {
    if (!this.canvas) return;
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(200, Math.round(rect.width || this.canvas.clientWidth || 600));
    var h = Math.max(160, Math.round(rect.height || this.canvas.clientHeight || 340));
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
  };

  StageFX.prototype.setOutfit = function (outfitId) {
    if (this.outfitId === outfitId) return;
    this.outfitId = outfitId;
    this.resetAmbient();
  };

  StageFX.prototype.resetAmbient = function () {
    var outfit = YG.getOutfit(this.outfitId);
    var count = (YG.isHighTierOutfit ? YG.isHighTierOutfit(outfit) : outfit.cost >= 6) ? 28 : this.mode === 'wardrobe' ? 22 : 18;
    this.ambient = [];
    for (var i = 0; i < count; i++) {
      this.ambient.push(createAmbientParticle(outfit.particleTheme, this.w, this.h, true));
    }
  };

  StageFX.prototype.setTelegraph = function (telegraph) {
    this.telegraph = telegraph;
  };

  StageFX.prototype.setSandstorm = function (active) {
    this.sandstormActive = Boolean(active);
  };

  StageFX.prototype.setRainMode = function (mode) {
    this.rainMode = mode || 'off';
  };

  StageFX.prototype.setTaixuPhase2 = function (active) {
    this.taixuPhase2 = Boolean(active);
  };

  StageFX.prototype.setClashState = function (state) {
    this.clashState = state;
  };

  StageFX.prototype.setStunState = function (active) {
    this.stunActive = Boolean(active);
  };

  StageFX.prototype.spawnMirrorFlipBurst = function () {
    var cx = this.w * 0.5;
    var cy = this.h * 0.49;
    this.rings.push({
      x: cx,
      y: cy,
      r: 22,
      maxR: 118,
      color: '#a78bfa',
      lineWidth: 4,
      life: 1,
      decay: 0.065
    });
    for (var i = 0; i < 16; i++) {
      var ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.2;
      var spd = 2.4 + Math.random() * 4.5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 2.5,
        color: i % 2 === 0 ? '#a78bfa' : '#f5cf6b',
        life: 1,
        decay: 0.045,
        ink: false
      });
    }
  };

  // 至臻神品「大日金蓮」專屬：每一擊皆綻放金蓮花瓣與神環（純視覺，不影響任何數值）
  StageFX.prototype.spawnSupremeBurst = function (cx, cy, kind) {
    var petals = kind === 'perfect' ? 12 : kind === 'dodge' ? 8 : kind === 'ultimate' ? 16 : 8;
    var baseSpd = kind === 'ultimate' ? 5.2 : 3.4;
    var rot = Math.random() * Math.PI;
    for (var i = 0; i < petals; i++) {
      var ang = rot + (Math.PI * 2 * i) / petals;
      var spd = baseSpd + (i % 2 === 0 ? 1.6 : 0);
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 4.2 + (i % 2 === 0 ? 2.2 : 0),
        color: i % 2 === 0 ? '#fffbe0' : '#f5c242',
        life: 1,
        decay: 0.02 + (i % 2) * 0.006,
        ink: false
      });
    }
    this.rings.push({
      x: cx,
      y: cy,
      r: 10,
      maxR: kind === 'ultimate' ? 190 : kind === 'perfect' ? 150 : 108,
      color: '#f5c242',
      lineWidth: 3.5,
      life: 1,
      decay: 0.03
    });
    this.rings.push({
      x: cx,
      y: cy,
      r: 6,
      maxR: kind === 'ultimate' ? 150 : kind === 'perfect' ? 118 : 84,
      color: '#288f8a',
      lineWidth: 2.2,
      life: 1,
      decay: 0.04
    });
    if (kind === 'perfect' || kind === 'ultimate') {
      this.slashes.push({
        x: cx,
        y: cy,
        radius: kind === 'ultimate' ? 150 : 105,
        angle: rot,
        colorA: '#fffbe0',
        colorB: '#e6a825',
        life: 1,
        decay: 0.05,
        width: 8
      });
    }
  };

  StageFX.prototype.spawnDodgeBurst = function (outfit) {
    var cx = this.w * 0.38;
    var cy = this.h * 0.56;
    var colorA = (outfit && outfit.slashColors && outfit.slashColors[0]) || '#c2fff8';
    if (outfit && outfit.id === 'tiansheng') this.spawnSupremeBurst(cx, cy, 'dodge');
    for (var i = 0; i < 20; i++) {
      var ang = Math.PI * 0.55 + (Math.random() - 0.5) * 1.4;
      var spd = 2.8 + Math.random() * 5.2;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.4,
        size: 2.2 + Math.random() * 3,
        color: i % 2 === 0 ? '#6ef2eb' : colorA,
        life: 1,
        decay: 0.036 + Math.random() * 0.02,
        ink: false
      });
    }
    this.rings.push({
      x: cx,
      y: cy,
      r: 12,
      maxR: 118,
      color: '#57dfd8',
      lineWidth: 3.5,
      life: 1,
      decay: 0.055
    });
  };

  StageFX.prototype.spawnPhaseTransition = function () {
    var cx = this.w * 0.58;
    var cy = this.h * 0.5;
    this.rings.push({
      x: cx,
      y: cy,
      r: 18,
      maxR: Math.max(this.w, this.h) * 0.65,
      color: '#d93829',
      lineWidth: 7,
      life: 1,
      decay: 0.028
    });
    this.rings.push({
      x: cx,
      y: cy,
      r: 10,
      maxR: Math.max(this.w, this.h) * 0.45,
      color: '#f5cf6b',
      lineWidth: 4,
      life: 1,
      decay: 0.032
    });
    for (var i = 0; i < 36; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2.5 + Math.random() * 7.5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 3.8,
        color: i % 3 === 0 ? '#d93829' : i % 2 === 0 ? '#f5cf6b' : '#c99b52',
        life: 1,
        decay: 0.02 + Math.random() * 0.015,
        ink: false
      });
    }
  };

  StageFX.prototype.spawnParryBurst = function (quality, outfit) {
    var cx = this.w * 0.49;
    var cy = this.h * 0.54;
    var count = quality === 'perfect' ? 26 : 14;
    var primary = quality === 'perfect' ? '#f5cf6b' : '#e8f4f2';
    var secondary = (outfit && outfit.slashColors && outfit.slashColors[1]) || '#c9372c';
    if (outfit && outfit.id === 'tiansheng') this.spawnSupremeBurst(cx, cy, quality === 'perfect' ? 'perfect' : 'good');

    for (var i = 0; i < count; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = (quality === 'perfect' ? 3.5 : 2.2) + Math.random() * 6.5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 0.8,
        size: 2 + Math.random() * 3.5,
        color: i % 3 === 0 ? secondary : primary,
        life: 1,
        decay: 0.032 + Math.random() * 0.025,
        ink: i % 5 === 0
      });
    }

    this.rings.push({
      x: cx,
      y: cy,
      r: 14,
      maxR: quality === 'perfect' ? 128 : 82,
      color: primary,
      lineWidth: quality === 'perfect' ? 4 : 2.5,
      life: 1,
      decay: 0.055
    });

    this.slashes.push({
      x: cx,
      y: cy,
      radius: quality === 'perfect' ? 115 : 85,
      angle: -0.45 + (Math.random() - 0.5) * 0.7,
      colorA: outfit ? outfit.slashColors[0] : '#ffffff',
      colorB: outfit ? outfit.slashColors[1] : '#4d8b8a',
      life: 1,
      decay: 0.075,
      width: quality === 'perfect' ? 14 : 9
    });
  };

  StageFX.prototype.spawnShowcaseSlash = function (outfit) {
    var cx = this.w * 0.52;
    var cy = this.h * 0.52;
    if (outfit && outfit.id === 'tiansheng') this.spawnSupremeBurst(cx, cy, 'perfect');
    this.slashes.push({
      x: cx,
      y: cy,
      radius: Math.min(this.w, this.h) * 0.34,
      angle: -0.55,
      colorA: outfit.slashColors[0],
      colorB: outfit.slashColors[1],
      life: 1,
      decay: 0.048,
      width: 15
    });
    var highTier = YG.isHighTierOutfit ? YG.isHighTierOutfit(outfit) : outfit.cost >= 6;
    if (highTier) {
      this.rings.push({
        x: cx,
        y: cy,
        r: 22,
        maxR: Math.min(this.w, this.h) * 0.44,
        color: outfit.palette.gold || '#f5cf6b',
        lineWidth: 4,
        life: 1,
        decay: 0.036
      });
    }
    var sparkCount = highTier ? 28 : 18;
    for (var i = 0; i < sparkCount; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 1.6 + Math.random() * 4.5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.2 + Math.random() * 3,
        color: i % 2 === 0 ? outfit.slashColors[0] : outfit.slashColors[1],
        life: 1,
        decay: 0.026 + Math.random() * 0.02,
        ink: false
      });
    }
  };

  StageFX.prototype.spawnUltimateSlash = function (outfit) {
    var cx = this.w * 0.56;
    var cy = this.h * 0.5;
    if (outfit && outfit.id === 'tiansheng') this.spawnSupremeBurst(cx, cy, 'ultimate');
    this.slashes.push({
      x: cx,
      y: cy,
      radius: Math.max(this.w, this.h) * 0.42,
      angle: -0.35,
      colorA: '#fff8dc',
      colorB: outfit ? outfit.slashColors[1] : '#d9a441',
      life: 1,
      decay: 0.032,
      width: 24
    });
    this.slashes.push({
      x: cx,
      y: cy,
      radius: Math.max(this.w, this.h) * 0.35,
      angle: 0.65,
      colorA: outfit ? outfit.slashColors[0] : '#e8f4f2',
      colorB: '#c9372c',
      life: 1,
      decay: 0.038,
      width: 18
    });
    this.rings.push({
      x: cx,
      y: cy,
      r: 20,
      maxR: Math.max(this.w, this.h) * 0.48,
      color: '#f5cf6b',
      lineWidth: 6,
      life: 1,
      decay: 0.035
    });
    for (var i = 0; i < 40; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 3 + Math.random() * 8.5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 2.5 + Math.random() * 4,
        color: i % 3 === 0 ? '#c9372c' : i % 2 === 0 ? '#f5cf6b' : '#ffffff',
        life: 1,
        decay: 0.022 + Math.random() * 0.018,
        ink: i % 4 === 0
      });
    }
  };

  StageFX.prototype.spawnHurtEffect = function () {
    this.vignetteAlpha = 0.72;
    var cx = this.w * 0.36;
    var cy = this.h * 0.54;
    for (var i = 0; i < 16; i++) {
      var ang = Math.random() * Math.PI * 2;
      var spd = 2 + Math.random() * 5;
      this.sparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        size: 3 + Math.random() * 4,
        color: i % 2 === 0 ? '#b82924' : '#26211e',
        life: 1,
        decay: 0.035,
        ink: true
      });
    }
  };

  StageFX.prototype.spawnPopup = function (text, subtext, color) {
    this.popups.push({
      text: text,
      subtext: subtext || '',
      color: color || '#26211e',
      x: this.w * 0.5,
      y: this.h * 0.34,
      vy: -0.75,
      life: 1,
      decay: 0.022
    });
  };

  StageFX.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    this.lastTs = performance.now();
    var self = this;
    function tick(now) {
      if (!self.running) return;
      var dt = Math.min(50, Math.max(8, now - self.lastTs));
      self.lastTs = now;
      self.update(dt / 16.67);
      self.draw();
      self.rafId = global.requestAnimationFrame(tick);
    }
    this.rafId = global.requestAnimationFrame(tick);
  };

  StageFX.prototype.stop = function () {
    this.running = false;
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  };

  StageFX.prototype.update = function (step) {
    var outfit = YG.getOutfit(this.outfitId);
    var theme = outfit.particleTheme;

    for (var i = 0; i < this.ambient.length; i++) {
      var p = this.ambient[i];
      if (p.theme === 'bamboo') {
        p.x += p.vx * step;
        p.y += p.vy * step;
        p.rot += p.vrot * step;
        if (p.y > this.h + 18 || p.x < -30) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      } else if (p.theme === 'snow') {
        p.phase += 0.04 * step;
        p.x += (p.vx + Math.sin(p.phase) * 0.35) * step;
        p.y += p.vy * step;
        if (p.y > this.h + 15) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      } else if (p.theme === 'ember') {
        p.phase += 0.06 * step;
        p.x += (p.vx + Math.sin(p.phase) * 0.4) * step;
        p.y += p.vy * step;
        if (p.y < -15) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      } else if (p.theme === 'sakura_gold' || p.theme === 'phoenix_feather') {
        p.phase += 0.05 * step;
        p.rot += p.vrot * step;
        p.x += (p.vx + Math.sin(p.phase) * 0.45) * step;
        p.y += p.vy * step;
        if (p.y > this.h + 20 || p.x < -30 || p.x > this.w + 30) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      } else if (p.theme === 'dragon_mist' || p.theme === 'fox_fire' || p.theme === 'lotus_divine') {
        p.phase += 0.06 * step;
        p.x += (p.vx + Math.sin(p.phase) * 0.4) * step;
        p.y += p.vy * step;
        if (p.y < -20) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      } else if (p.theme === 'starlight') {
        p.phase += 0.08 * step;
        p.x += p.vx * step;
        p.y += p.vy * step;
        if (p.x < 0) p.x = this.w;
        if (p.x > this.w) p.x = 0;
        if (p.y < 0) p.y = this.h;
        if (p.y > this.h) p.y = 0;
      } else {
        // butterfly
        p.phase += 0.14 * step;
        p.x += p.vx * step;
        p.y += (p.vy + Math.sin(p.phase * 0.35) * 0.35) * step;
        if (p.x < -20 || p.x > this.w + 20 || p.y < -20 || p.y > this.h + 20) {
          this.ambient[i] = createAmbientParticle(theme, this.w, this.h, false);
        }
      }
    }

    for (var s = this.sparks.length - 1; s >= 0; s--) {
      var sp = this.sparks[s];
      sp.x += sp.vx * step;
      sp.y += sp.vy * step;
      sp.vx *= 0.94;
      sp.vy *= 0.94;
      sp.life -= sp.decay * step;
      if (sp.life <= 0) this.sparks.splice(s, 1);
    }

    for (var r = this.rings.length - 1; r >= 0; r--) {
      var rg = this.rings[r];
      rg.r += (rg.maxR - rg.r) * 0.18 * step;
      rg.life -= rg.decay * step;
      if (rg.life <= 0) this.rings.splice(r, 1);
    }

    for (var sl = this.slashes.length - 1; sl >= 0; sl--) {
      var arc = this.slashes[sl];
      arc.life -= arc.decay * step;
      if (arc.life <= 0) this.slashes.splice(sl, 1);
    }

    for (var pp = this.popups.length - 1; pp >= 0; pp--) {
      var pop = this.popups[pp];
      pop.y += pop.vy * step;
      pop.life -= pop.decay * step;
      if (pop.life <= 0) this.popups.splice(pp, 1);
    }

    if (this.vignetteAlpha > 0) {
      this.vignetteAlpha = Math.max(0, this.vignetteAlpha - 0.03 * step);
    }

    if (this.sandstormActive) {
      this.sandPhase += 0.09 * step;
    }

    if (this.rainMode !== 'off') {
      this.rainPhase += 0.08 * step;
    }

    if (this.taixuPhase2) {
      this.taixuPhase += 0.04 * step;
    }

    if (this.stunActive) {
      this.stunPhase += 0.1 * step;
    }
  };

  StageFX.prototype.draw = function () {
    if (!this.ctx) return;
    var ctx = this.ctx;
    var w = this.w;
    var h = this.h;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // 1. Ambient theme particles
    for (var i = 0; i < this.ambient.length; i++) {
      var p = this.ambient[i];
      ctx.save();
      ctx.globalAlpha = p.alpha;
      if (p.theme === 'bamboo') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = '#4a7059';
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size * 1.3, p.size * 0.42, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'snow') {
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#8fd8f5';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'ember') {
        ctx.fillStyle = p.size > 3.6 ? '#ffdf85' : '#e65532';
        ctx.shadowColor = '#ff9838';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'sakura_gold') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.isGold ? '#f5cf6b' : '#ffa3c4';
        ctx.shadowColor = p.isGold ? '#ffd875' : '#e85d8c';
        ctx.shadowBlur = 6;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'dragon_mist') {
        ctx.fillStyle = p.isGold ? '#f0cf73' : '#9cf5ff';
        ctx.shadowColor = '#46b3c2';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'fox_fire') {
        var pulse = 0.8 + Math.sin(p.phase) * 0.25;
        ctx.fillStyle = '#e87ee8';
        ctx.shadowColor = '#c24bc9';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.4 * pulse, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.theme === 'starlight') {
        var twinkle = 0.45 + Math.abs(Math.sin(p.phase)) * 0.55;
        ctx.globalAlpha = p.alpha * twinkle;
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#ffe999';
        ctx.shadowColor = '#8c88ff';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.lineTo(p.size * 0.28, -p.size * 0.28);
        ctx.lineTo(p.size, 0);
        ctx.lineTo(p.size * 0.28, p.size * 0.28);
        ctx.lineTo(0, p.size);
        ctx.lineTo(-p.size * 0.28, p.size * 0.28);
        ctx.lineTo(-p.size, 0);
        ctx.lineTo(-p.size * 0.28, -p.size * 0.28);
        ctx.closePath();
        ctx.fill();
      } else if (p.theme === 'phoenix_feather') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = '#ff6b2b';
        ctx.shadowColor = '#ffd257';
        ctx.shadowBlur = 9;
        ctx.beginPath();
        ctx.moveTo(-p.size, 0);
        ctx.quadraticCurveTo(0, -p.size * 0.55, p.size, 0);
        ctx.quadraticCurveTo(0, p.size * 0.35, -p.size, 0);
        ctx.fill();
      } else if (p.theme === 'lotus_divine') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot + Math.sin(p.phase) * 0.15);
        ctx.fillStyle = '#f5c242';
        ctx.shadowColor = '#fff2b2';
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.moveTo(0, -p.size);
        ctx.quadraticCurveTo(p.size * 0.7, 0, 0, p.size);
        ctx.quadraticCurveTo(-p.size * 0.7, 0, 0, -p.size);
        ctx.fill();
      } else {
        // butterfly
        var flap = Math.abs(Math.sin(p.phase)) * 0.8 + 0.2;
        ctx.translate(p.x, p.y);
        ctx.fillStyle = '#9aaeff';
        ctx.shadowColor = '#667eff';
        ctx.shadowBlur = 7;
        ctx.beginPath();
        ctx.ellipse(-p.size * 0.45 * flap, -1, p.size * 0.65 * flap, p.size * 0.42, -0.3, 0, Math.PI * 2);
        ctx.ellipse(p.size * 0.45 * flap, -1, p.size * 0.65 * flap, p.size * 0.42, 0.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 1.5 Sandstorm streaks (Hexi Phase 2)
    if (this.sandstormActive) {
      ctx.save();
      ctx.fillStyle = 'rgba(184, 140, 78, 0.16)';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(214, 174, 108, 0.42)';
      ctx.lineWidth = 1.6;
      for (var st = 0; st < 16; st++) {
        var sx = ((st * 97 - this.sandPhase * 210) % (w + 180));
        if (sx < -140) sx += w + 180;
        var sy = (st * 53 + this.sandPhase * 28) % h;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - 68, sy + 14);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 1.5b Jiangnan Misty Rain & Apricot Petals
    if (this.rainMode !== 'off') {
      var isStorm = this.rainMode === 'storm';
      var streakCount = isStorm ? 34 : 18;
      var petalCount = isStorm ? 10 : 5;
      ctx.save();
      if (isStorm) {
        ctx.fillStyle = 'rgba(26, 62, 72, 0.14)';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.strokeStyle = isStorm ? 'rgba(130, 202, 206, 0.44)' : 'rgba(90, 146, 152, 0.28)';
      ctx.lineWidth = isStorm ? 1.5 : 1.1;
      for (var rn = 0; rn < streakCount; rn++) {
        var rx = ((rn * 79 - this.rainPhase * (isStorm ? 120 : 55)) % (w + 120));
        if (rx < -80) rx += w + 120;
        var ry = ((rn * 47 + this.rainPhase * (isStorm ? 340 : 210)) % (h + 60)) - 30;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - (isStorm ? 16 : 8), ry + (isStorm ? 34 : 22));
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(236, 160, 182, 0.65)';
      for (var pt = 0; pt < petalCount; pt++) {
        var px = ((pt * 149 - this.rainPhase * (isStorm ? 72 : 34)) % (w + 40));
        if (px < -20) px += w + 40;
        var py = ((pt * 67 + this.rainPhase * (isStorm ? 68 : 38)) % (h + 20)) - 10;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(this.rainPhase * 0.4 + pt);
        ctx.beginPath();
        ctx.ellipse(0, 0, 3.6, 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }

    // 1.6 Taixu Phase 2 Golden-Eclipse Ripples
    if (this.taixuPhase2) {
      ctx.save();
      ctx.fillStyle = 'rgba(34, 28, 66, 0.16)';
      ctx.fillRect(0, 0, w, h);
      for (var m = 0; m < 10; m++) {
        var mx = (m * 107 + Math.sin(this.taixuPhase + m) * 24) % w;
        var my = h - ((this.taixuPhase * 42 + m * 57) % h);
        ctx.fillStyle = m % 2 === 0 ? '#f5cf6b' : '#9c8fff';
        ctx.globalAlpha = 0.55;
        ctx.beginPath();
        ctx.arc(mx, my, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 2. Converging Telegraph Ring (Combat only)
    if (this.telegraph && this.telegraph.active) {
      var t = this.telegraph;
      var cx = w * 0.5;
      var cy = h * 0.49;
      var targetR = 34;
      var startR = 112;
      var curR = Math.max(12, startR - (startR - targetR) * t.progress);
      var ringColor =
        t.type === 'punish'
          ? t.allowRescueDodge ? '#19b5b0' : '#a61b1b'
          : t.type === 'red' ? '#d93829' : t.type === 'gold' ? '#e6a82e' : '#32424a';
      var isSweet = t.progress >= 0.86 && t.progress <= 1.15;
      var baseAlpha = this.sandstormActive ? 0.48 : this.rainMode === 'storm' ? 0.8 : 1;

      ctx.save();
      ctx.globalAlpha = baseAlpha;

      if (t.noRing) {
        if (t.progress < 0.38 || (t.mirrorFlipped && t.progress < 0.65)) {
          var glintColor =
            t.type === 'punish'
              ? t.allowRescueDodge ? '#19b5b0' : '#a61b1b'
              : t.type === 'red' ? '#d93829' : t.type === 'gold' ? '#f0b83a' : '#7a7267';
          ctx.fillStyle = glintColor;
          ctx.globalAlpha = 0.78 * baseAlpha;
          ctx.shadowColor = glintColor;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(cx, cy, t.type === 'punish' ? 16 : 13, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Mirror-pending violet outer shimmer
        if (t.mirrorPending) {
          ctx.save();
          ctx.strokeStyle = '#9b82ff';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 4]);
          ctx.shadowColor = '#8a6eff';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(cx, cy, curR + 9, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (t.tempo === 'slow') {
          ctx.save();
          ctx.strokeStyle = 'rgba(69, 152, 150, 0.72)';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 5]);
          ctx.beginPath();
          ctx.arc(cx, cy, curR + 7, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        // Target sweet-spot ring
        ctx.strokeStyle = isSweet ? ringColor : 'rgba(50, 44, 38, 0.25)';
        ctx.lineWidth = isSweet ? 3.5 : 2;
        ctx.setLineDash(isSweet ? [] : [5, 5]);
        ctx.beginPath();
        ctx.arc(cx, cy, targetR, 0, Math.PI * 2);
        ctx.stroke();

        // Shrinking timing ring
        ctx.setLineDash([]);
        ctx.strokeStyle = ringColor;
        ctx.lineWidth = t.type === 'punish' || t.feintPaused || t.mirrorFlipped ? 5.5 : isSweet ? 4.5 : 3;
        if (t.type !== 'normal' || t.feintPaused || t.mirrorFlipped) {
          ctx.shadowColor = t.feintPaused ? '#ffffff' : ringColor;
          ctx.shadowBlur = t.type === 'punish' || isSweet || t.feintPaused || t.mirrorFlipped ? 18 : 10;
        }
        ctx.beginPath();
        ctx.arc(cx, cy, curR, 0, Math.PI * 2);
        ctx.stroke();

        if (t.type === 'gold') {
          ctx.fillStyle = '#ffe58f';
          for (var d = 0; d < 4; d++) {
            var da = (Math.PI / 2) * d;
            var dx = cx + Math.cos(da) * curR;
            var dy = cy + Math.sin(da) * curR;
            ctx.beginPath();
            ctx.arc(dx, dy, 3.5, 0, Math.PI * 2);
            ctx.fill();
          }
        }

        if (t.type === 'red' || t.type === 'gold' || t.type === 'punish') {
          ctx.fillStyle = ringColor;
          ctx.globalAlpha = (0.3 + Math.min(0.6, t.progress * 0.45)) * baseAlpha;
          ctx.beginPath();
          ctx.arc(cx, cy, isSweet || t.type === 'punish' ? 15 : 10, 0, Math.PI * 2);
          ctx.fill();

          ctx.globalAlpha = 0.94 * baseAlpha;
          ctx.fillStyle = t.type === 'gold' ? '#fff7d1' : '#ffffff';
          ctx.font = '700 13px "Noto Serif TC", serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          var cueChar = t.type === 'punish' ? (t.allowRescueDodge ? '險' : '斬') : t.type === 'gold' ? '閃' : '卸';
          ctx.fillText(cueChar, cx, cy);
        }

        if (t.mirrorPending) {
          ctx.fillStyle = '#6c4fd6';
          ctx.font = '700 12px "Noto Serif TC", serif';
          ctx.textAlign = 'center';
          ctx.fillText('鏡', cx, cy - targetR - 12);
        } else if (t.tempo === 'slow' || t.tempo === 'snap') {
          ctx.fillStyle = t.tempo === 'slow' ? '#2c7875' : '#b86814';
          ctx.font = '700 12px "Noto Serif TC", serif';
          ctx.textAlign = 'center';
          var tempoChar = t.tempo === 'slow' ? '緩' : (t.chainStep ? '連' : '疾');
          ctx.fillText(tempoChar, cx, cy - targetR - 12);
        }
      }
      ctx.restore();
    }

    // 2.5 Mirror-Shatter Rapid Clash Hexagonal Shield
    if (this.clashState && this.clashState.active) {
      var cl = this.clashState;
      var ccx = w * 0.54;
      var ccy = h * 0.49;
      var shieldR = 54;
      ctx.save();

      // Countdown ring
      ctx.strokeStyle = 'rgba(201, 55, 44, 0.32)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(ccx, ccy, shieldR + 14, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = '#f5cf6b';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#f5cf6b';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(ccx, ccy, shieldR + 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.max(0, cl.ratio));
      ctx.stroke();

      // Hexagonal cracking mirror shield
      ctx.fillStyle = 'rgba(245, 207, 107, 0.24)';
      ctx.strokeStyle = '#ffd97d';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (var hx = 0; hx < 6; hx++) {
        var ha = (Math.PI / 3) * hx - Math.PI / 6;
        var hpx = ccx + Math.cos(ha) * shieldR;
        var hpy = ccy + Math.sin(ha) * shieldR;
        if (hx === 0) ctx.moveTo(hpx, hpy);
        else ctx.lineTo(hpx, hpy);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Cracks based on hits
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      for (var cr = 0; cr < cl.hits; cr++) {
        var ca = (Math.PI * 2 * cr) / cl.required;
        ctx.beginPath();
        ctx.moveTo(ccx, ccy);
        ctx.lineTo(ccx + Math.cos(ca) * (shieldR * 0.85), ccy + Math.sin(ca) * (shieldR * 0.85));
        ctx.stroke();
      }

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = '700 20px "Noto Serif TC", serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#26211e';
      ctx.strokeText('破鏡連斬 ' + cl.hits + '/' + cl.required, ccx, ccy);
      ctx.fillStyle = '#fff8dc';
      ctx.fillText('破鏡連斬 ' + cl.hits + '/' + cl.required, ccx, ccy);
      ctx.restore();
    }

    // 3. Shockwave rings
    for (var r = 0; r < this.rings.length; r++) {
      var rg = this.rings[r];
      ctx.save();
      ctx.globalAlpha = rg.life;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = rg.lineWidth * rg.life;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Crescent sword-slash arcs
    for (var sl = 0; sl < this.slashes.length; sl++) {
      var arc = this.slashes[sl];
      ctx.save();
      ctx.translate(arc.x, arc.y);
      ctx.rotate(arc.angle);
      ctx.globalAlpha = arc.life;
      var grad = ctx.createLinearGradient(-arc.radius, 0, arc.radius, 0);
      grad.addColorStop(0, arc.colorB);
      grad.addColorStop(0.55, arc.colorA);
      grad.addColorStop(1, '#ffffff');
      ctx.strokeStyle = grad;
      ctx.lineCap = 'round';
      ctx.lineWidth = arc.width * arc.life;
      ctx.shadowColor = arc.colorB;
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(0, 0, arc.radius, -Math.PI * 0.42, Math.PI * 0.42);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Sparks & Ink droplets
    for (var s = 0; s < this.sparks.length; s++) {
      var sp = this.sparks[s];
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color;
      if (!sp.ink) {
        ctx.shadowColor = sp.color;
        ctx.shadowBlur = 6;
      }
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size * (0.4 + sp.life * 0.6), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 6. Hurt Vignette
    if (this.vignetteAlpha > 0) {
      ctx.save();
      var vGrad = ctx.createRadialGradient(w * 0.5, h * 0.5, w * 0.2, w * 0.5, h * 0.5, w * 0.65);
      vGrad.addColorStop(0, 'rgba(180, 35, 30, 0)');
      vGrad.addColorStop(1, 'rgba(180, 35, 30, ' + this.vignetteAlpha * 0.5 + ')');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 6b. Stun stars orbiting heroine head
    if (this.stunActive) {
      var sx = w * 0.25;
      var sy = h * 0.34;
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 194, 66, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, sy, 28, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      for (var st = 0; st < 3; st++) {
        var angS = this.stunPhase + (Math.PI * 2 * st) / 3;
        var starX = sx + Math.cos(angS) * 28;
        var starY = sy + Math.sin(angS) * 8;
        ctx.fillStyle = st % 2 === 0 ? '#ffe066' : '#ff9f43';
        ctx.shadowColor = '#f59f00';
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(starX, starY, 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 7. Calligraphy popups
    for (var pp = 0; pp < this.popups.length; pp++) {
      var pop = this.popups[pp];
      ctx.save();
      ctx.globalAlpha = Math.min(1, pop.life * 1.4);
      ctx.textAlign = 'center';
      ctx.font = '700 22px "Noto Serif TC", "PingFang TC", "Microsoft JhengHei", serif';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(248, 244, 236, 0.92)';
      ctx.strokeText(pop.text, pop.x, pop.y);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, pop.x, pop.y);

      if (pop.subtext) {
        ctx.font = '700 13px "Noto Sans TC", "PingFang TC", sans-serif';
        ctx.strokeText(pop.subtext, pop.x, pop.y + 20);
        ctx.fillStyle = '#c9372c';
        ctx.fillText(pop.subtext, pop.x, pop.y + 20);
      }
      ctx.restore();
    }

    ctx.restore();
  };

  /* =========================================================
     RitualFX — 和鳴合竅 (10 裊裊之音 → 八音竅 + 八音鎖弦試煉)
     ========================================================= */
  function normalizeAngleDiff(a, b) {
    var twoPi = Math.PI * 2;
    var d = (((a - b) % twoPi) + twoPi) % twoPi;
    if (d > Math.PI) d -= twoPi;
    return d;
  }

  function RitualFX(canvas) {
    this.canvas = canvas;
    this.ctx = canvas ? canvas.getContext('2d') : null;
    this.w = 340;
    this.h = 340;
    this.dpr = 1;
    this.running = false;
    this.rafId = 0;
    this.angle = 0;
    this.previewCount = 0;
    this.mode = 'idle'; // 'idle' | 'synthesizing' | 'trial' | 'revealed'
    this.revealCount = 1;
    this.synthProgress = 0;
    this.flashAlpha = 0;
    this.burstSparks = [];
    this.lastStepPlayed = -1;
    this.onStepCb = null;
    this.onCompleteCb = null;
    this.trial = {
      active: false,
      total: 6,
      step: 0,
      results: [],
      needleAngle: -Math.PI / 2,
      needleSpeed: 2.1,
      needleDir: 1,
      targetAngle: Math.PI / 2,
      arcHalfWidth: 0.44,
      perfectHalfWidth: 0.21,
      popups: [],
      directionFlashMs: 0,
      onRound: null,
      onComplete: null
    };
    this.resize();
  }

  RitualFX.prototype.resize = function () {
    if (!this.canvas) return;
    var rect = this.canvas.getBoundingClientRect();
    var w = Math.max(220, Math.round(rect.width || this.canvas.clientWidth || 340));
    var h = Math.max(220, Math.round(rect.height || this.canvas.clientHeight || 340));
    var dpr = Math.min(2, global.devicePixelRatio || 1);
    this.w = w;
    this.h = h;
    this.dpr = dpr;
    if (this.canvas.width !== Math.round(w * dpr) || this.canvas.height !== Math.round(h * dpr)) {
      this.canvas.width = Math.round(w * dpr);
      this.canvas.height = Math.round(h * dpr);
    }
  };

  RitualFX.prototype.setPreviewCount = function (n) {
    this.previewCount = Math.max(0, Math.min(12, n || 0));
  };

  RitualFX.prototype.resetToIdle = function (count) {
    this.mode = 'idle';
    this.revealCount = 1;
    this.synthProgress = 0;
    this.flashAlpha = 0;
    this.trial.active = false;
    this.setPreviewCount(count);
  };

  RitualFX.prototype.triggerSynthesis = function (onStep, onComplete) {
    this.mode = 'synthesizing';
    this.revealCount = 1;
    this.synthProgress = 0;
    this.lastStepPlayed = -1;
    this.onStepCb = onStep || null;
    this.onCompleteCb = onComplete || null;
  };

  RitualFX.prototype.spawnTrialTarget = function () {
    var tr = this.trial;
    var step = tr.step;
    tr.needleSpeed = 2.1 + step * 0.29; // 2.1 -> 3.55 rad/s
    tr.arcHalfWidth = Math.max(0.28, 0.44 - step * 0.03);
    tr.perfectHalfWidth = tr.arcHalfWidth * 0.48;

    var reversed = false;
    if (step === 2 || step === 4) {
      tr.needleDir *= -1;
      tr.directionFlashMs = 750;
      reversed = true;
    }

    tr.targetAngle = tr.needleAngle + tr.needleDir * (2.15 + Math.random() * 1.45);
    return reversed;
  };

  RitualFX.prototype.startTrial = function (callbacks) {
    var cbs = callbacks || {};
    this.mode = 'trial';
    this.flashAlpha = 0;
    this.burstSparks = [];
    this.trial = {
      active: true,
      total: 6,
      step: 0,
      results: [],
      needleAngle: -Math.PI / 2,
      needleSpeed: 2.1,
      needleDir: 1,
      targetAngle: 0,
      arcHalfWidth: 0.44,
      perfectHalfWidth: 0.21,
      popups: [],
      directionFlashMs: 0,
      onRound: cbs.onRound || null,
      onComplete: cbs.onComplete || null
    };
    this.spawnTrialTarget();
  };

  RitualFX.prototype.cancelTrial = function (currentNiaoniao) {
    this.trial.active = false;
    this.resetToIdle(currentNiaoniao);
  };

  RitualFX.prototype.strikeTrial = function () {
    if (this.mode !== 'trial' || !this.trial.active) return null;
    var tr = this.trial;
    var diff = Math.abs(normalizeAngleDiff(tr.needleAngle, tr.targetAngle));
    var result = 'miss';
    var label = '偏音失手';
    var color = '#7a736b';

    if (diff <= tr.perfectHalfWidth) {
      result = 'perfect';
      label = '完美定音！';
      color = '#c9881c';
    } else if (diff <= tr.arcHalfWidth) {
      result = 'good';
      label = '上品鎖弦';
      color = '#2e7d7b';
    }

    tr.results.push(result);

    // Burst sparks at needle tip on resonance ring
    var cx = this.w * 0.5;
    var cy = this.h * 0.5;
    var orbitR = Math.min(this.w, this.h) * 0.34;
    var tipX = cx + Math.cos(tr.needleAngle) * orbitR;
    var tipY = cy + Math.sin(tr.needleAngle) * orbitR;
    var count = result === 'perfect' ? 20 : result === 'good' ? 12 : 6;
    for (var i = 0; i < count; i++) {
      var a = Math.random() * Math.PI * 2;
      var spd = 1.5 + Math.random() * 4.2;
      this.burstSparks.push({
        x: tipX,
        y: tipY,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        size: result === 'miss' ? 2 : 2.8 + Math.random() * 2.5,
        color: result === 'perfect' ? '#f5cf6b' : result === 'good' ? '#6ec8c4' : '#8a8278',
        life: 1
      });
    }

    tr.popups.push({
      text: label,
      color: color,
      x: cx,
      y: cy - 42,
      vy: -0.65,
      life: 1
    });

    tr.step += 1;

    if (tr.step < tr.total) {
      var reversedNext = this.spawnTrialTarget();
      if (tr.onRound) {
        tr.onRound(result, tr.step, reversedNext, tr.results.slice());
      }
      return result;
    }

    // Trial finished (6 strikes completed)
    tr.active = false;
    if (tr.onRound) {
      tr.onRound(result, tr.step, false, tr.results.slice());
    }

    var hits = 0;
    var perfects = 0;
    for (var r = 0; r < tr.results.length; r++) {
      if (tr.results[r] === 'perfect') {
        hits += 1;
        perfects += 1;
      } else if (tr.results[r] === 'good') {
        hits += 1;
      }
    }

    var tier = 'base';
    var bayinqiaoGain = 1;
    var refundNiaoniao = 0;
    if (hits === 6 && perfects >= 5) {
      tier = 'crit';
      bayinqiaoGain = 2;
    } else if (hits >= 4) {
      tier = 'upper';
      bayinqiaoGain = 1;
      refundNiaoniao = 2;
    }

    this.revealCount = bayinqiaoGain;
    this.mode = 'revealed';
    this.flashAlpha = 1;
    for (var k = 0; k < 42; k++) {
      var ang = (Math.PI * 2 * k) / 42 + Math.random() * 0.12;
      var s = 2.4 + Math.random() * 5.8;
      this.burstSparks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * s,
        vy: Math.sin(ang) * s,
        size: 2.8 + Math.random() * 3.6,
        color: '#f5cf6b',
        life: 1
      });
    }

    if (tr.onComplete) {
      tr.onComplete({
        tier: tier,
        hits: hits,
        perfects: perfects,
        bayinqiaoGain: bayinqiaoGain,
        refundNiaoniao: refundNiaoniao,
        results: tr.results.slice()
      });
    }
    return result;
  };

  RitualFX.prototype.start = function () {
    if (this.running) return;
    this.running = true;
    var lastTs = performance.now();
    var self = this;
    function tick(now) {
      if (!self.running) return;
      var dt = Math.min(50, Math.max(8, now - lastTs));
      lastTs = now;
      self.update(dt);
      self.draw();
      self.rafId = global.requestAnimationFrame(tick);
    }
    this.rafId = global.requestAnimationFrame(tick);
  };

  RitualFX.prototype.stop = function () {
    this.running = false;
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
  };

  RitualFX.prototype.update = function (dt) {
    var step = dt / 16.67;
    this.angle += (this.mode === 'synthesizing' ? 0.055 + this.synthProgress * 0.14 : 0.012) * step;

    if (this.mode === 'trial' && this.trial.active) {
      var tr = this.trial;
      tr.needleAngle += tr.needleSpeed * tr.needleDir * (dt / 1000);
      if (tr.directionFlashMs > 0) {
        tr.directionFlashMs = Math.max(0, tr.directionFlashMs - dt);
      }
      for (var p = tr.popups.length - 1; p >= 0; p--) {
        var pop = tr.popups[p];
        pop.y += pop.vy * step;
        pop.life -= 0.028 * step;
        if (pop.life <= 0) tr.popups.splice(p, 1);
      }
    }

    if (this.mode === 'synthesizing') {
      this.synthProgress += dt / 1500;
      var curStep = Math.min(9, Math.floor(this.synthProgress * 10));
      if (curStep > this.lastStepPlayed && curStep >= 0) {
        this.lastStepPlayed = curStep;
        if (this.onStepCb) this.onStepCb(curStep);
      }
      if (this.synthProgress >= 1) {
        this.revealCount = 1;
        this.mode = 'revealed';
        this.flashAlpha = 1;
        this.burstSparks = [];
        var cx = this.w * 0.5;
        var cy = this.h * 0.5;
        for (var i = 0; i < 36; i++) {
          var a = (Math.PI * 2 * i) / 36 + Math.random() * 0.15;
          var spd = 2.2 + Math.random() * 5.2;
          this.burstSparks.push({
            x: cx,
            y: cy,
            vx: Math.cos(a) * spd,
            vy: Math.sin(a) * spd,
            size: 2.5 + Math.random() * 3.5,
            color: '#f5cf6b',
            life: 1
          });
        }
        if (this.onCompleteCb) {
          this.onCompleteCb();
          this.onCompleteCb = null;
        }
      }
    }

    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - 0.03 * step);
    }

    for (var i = this.burstSparks.length - 1; i >= 0; i--) {
      var sp = this.burstSparks[i];
      sp.x += sp.vx * step;
      sp.y += sp.vy * step;
      sp.vx *= 0.95;
      sp.vy *= 0.95;
      sp.life -= 0.022 * step;
      if (sp.life <= 0) this.burstSparks.splice(i, 1);
    }
  };

  function drawGoldenOrb(ctx, ox, oy, radius) {
    var orbGrad = ctx.createRadialGradient(ox - radius * 0.28, oy - radius * 0.35, radius * 0.14, ox, oy, radius);
    orbGrad.addColorStop(0, '#ffffff');
    orbGrad.addColorStop(0.35, '#ffe89c');
    orbGrad.addColorStop(0.8, '#d99a26');
    orbGrad.addColorStop(1, '#8c5a0d');
    ctx.fillStyle = orbGrad;
    ctx.shadowColor = '#f5cf6b';
    ctx.shadowBlur = 20;
    ctx.beginPath();
    ctx.arc(ox, oy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  RitualFX.prototype.draw = function () {
    if (!this.ctx) return;
    var ctx = this.ctx;
    var w = this.w;
    var h = this.h;
    var cx = w * 0.5;
    var cy = h * 0.5;
    var orbitR = Math.min(w, h) * 0.34;

    ctx.save();
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    // Outer resonance compass rings
    ctx.save();
    ctx.strokeStyle = 'rgba(138, 114, 70, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR + 12, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = 'rgba(46, 74, 82, 0.3)';
    ctx.beginPath();
    ctx.arc(cx, cy, orbitR - 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    if (this.mode === 'idle' || this.mode === 'synthesizing') {
      var activeCount = this.mode === 'synthesizing' ? 12 : this.previewCount;
      var curOrbit = this.mode === 'synthesizing' ? orbitR * (1 - Math.pow(this.synthProgress, 1.5)) : orbitR;

      for (var i = 0; i < 12; i++) {
        var theta = this.angle + (Math.PI * 2 * i) / 12;
        var px = cx + Math.cos(theta) * curOrbit;
        var py = cy + Math.sin(theta) * curOrbit;
        var filled = i < activeCount;

        ctx.save();
        if (filled) {
          ctx.fillStyle = '#6ec8c4';
          ctx.shadowColor = '#f5cf6b';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(px, py, 9, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fff9df';
          ctx.beginPath();
          ctx.arc(px - 2.5, py - 2.5, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(120, 112, 98, 0.35)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(px, py, 7.5, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Center subtle seal when idle
      ctx.save();
      ctx.fillStyle = activeCount >= 12 ? 'rgba(217, 164, 65, 0.16)' : 'rgba(46, 74, 82, 0.08)';
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = activeCount >= 12 ? '#b88323' : '#6c655c';
      ctx.font = '700 16px "Noto Serif TC", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(this.mode === 'synthesizing' ? '合鳴中' : activeCount + ' / 12', cx, cy);
      ctx.restore();
    }

    if (this.mode === 'trial') {
      var tr = this.trial;

      // Main track ring
      ctx.save();
      ctx.strokeStyle = 'rgba(46, 74, 82, 0.22)';
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, 0, Math.PI * 2);
      ctx.stroke();

      // Target outer good arc
      ctx.strokeStyle = '#53b8b2';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#6ec8c4';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, tr.targetAngle - tr.arcHalfWidth, tr.targetAngle + tr.arcHalfWidth);
      ctx.stroke();

      // Target inner perfect golden arc
      ctx.strokeStyle = '#ffd666';
      ctx.lineWidth = 14;
      ctx.shadowColor = '#ffd666';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, tr.targetAngle - tr.perfectHalfWidth, tr.targetAngle + tr.perfectHalfWidth);
      ctx.stroke();
      ctx.restore();

      // Trailing glow behind rotating needle
      ctx.save();
      var trailSpan = 0.45 * tr.needleDir;
      ctx.strokeStyle = 'rgba(217, 154, 38, 0.45)';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(cx, cy, orbitR, tr.needleAngle - trailSpan, tr.needleAngle, tr.needleDir < 0);
      ctx.stroke();

      // Rotating pointer needle
      var tipX = cx + Math.cos(tr.needleAngle) * (orbitR + 8);
      var tipY = cy + Math.sin(tr.needleAngle) * (orbitR + 8);
      ctx.strokeStyle = '#c9372c';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tipX, tipY);
      ctx.stroke();

      ctx.fillStyle = '#fff8dc';
      ctx.strokeStyle = '#b52a20';
      ctx.lineWidth = 2.2;
      ctx.shadowColor = '#f5cf6b';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(tipX, tipY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 6 center progress petals
      for (var k = 0; k < tr.total; k++) {
        var pa = -Math.PI / 2 + (Math.PI * 2 * k) / tr.total;
        var px2 = cx + Math.cos(pa) * 38;
        var py2 = cy + Math.sin(pa) * 38;
        var res = tr.results[k];
        ctx.save();
        ctx.beginPath();
        ctx.arc(px2, py2, 6, 0, Math.PI * 2);
        if (res === 'perfect') {
          ctx.fillStyle = '#f5cf6b';
          ctx.shadowColor = '#f5cf6b';
          ctx.shadowBlur = 8;
          ctx.fill();
        } else if (res === 'good') {
          ctx.fillStyle = '#53b8b2';
          ctx.fill();
        } else if (res === 'miss') {
          ctx.fillStyle = '#8d857b';
          ctx.fill();
        } else {
          ctx.strokeStyle = k === tr.step ? '#c9372c' : 'rgba(110, 102, 92, 0.38)';
          ctx.lineWidth = k === tr.step ? 2.4 : 1.5;
          ctx.stroke();
        }
        ctx.restore();
      }

      // Center text (round + direction)
      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = tr.directionFlashMs > 0 ? '#c9372c' : '#2e4a52';
      ctx.font = '700 15px "Noto Serif TC", serif';
      ctx.fillText(tr.directionFlashMs > 0 ? '⇄ 逆轉！' : (tr.step + 1) + ' / ' + tr.total, cx, cy);
      ctx.restore();

      // Trial hit popups
      for (var pp = 0; pp < tr.popups.length; pp++) {
        var pop = tr.popups[pp];
        ctx.save();
        ctx.globalAlpha = Math.min(1, pop.life * 1.4);
        ctx.textAlign = 'center';
        ctx.font = '700 19px "Noto Serif TC", serif';
        ctx.lineWidth = 4;
        ctx.strokeStyle = 'rgba(250, 246, 236, 0.92)';
        ctx.strokeText(pop.text, pop.x, pop.y);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, pop.x, pop.y);
        ctx.restore();
      }
    }

    if (this.mode === 'revealed') {
      ctx.save();
      var glow = ctx.createRadialGradient(cx, cy, 6, cx, cy, 86);
      glow.addColorStop(0, 'rgba(255, 245, 196, 0.95)');
      glow.addColorStop(0.45, 'rgba(230, 184, 76, 0.48)');
      glow.addColorStop(1, 'rgba(230, 184, 76, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, 86, 0, Math.PI * 2);
      ctx.fill();

      // Rotating halo petals
      ctx.translate(cx, cy);
      ctx.rotate(this.angle * 0.6);
      ctx.strokeStyle = 'rgba(217, 164, 65, 0.65)';
      ctx.lineWidth = 1.6;
      for (var p = 0; p < 8; p++) {
        ctx.rotate(Math.PI / 4);
        ctx.beginPath();
        ctx.ellipse(0, -38, 6, 15, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.save();
      if (this.revealCount >= 2) {
        var spread = 30;
        var a1 = this.angle * 0.8;
        drawGoldenOrb(ctx, cx + Math.cos(a1) * spread, cy + Math.sin(a1) * spread, 22);
        drawGoldenOrb(ctx, cx - Math.cos(a1) * spread, cy - Math.sin(a1) * spread, 22);
      } else {
        drawGoldenOrb(ctx, cx, cy, 28);
      }
      ctx.restore();
    }

    for (var b = 0; b < this.burstSparks.length; b++) {
      var sp = this.burstSparks[b];
      ctx.save();
      ctx.globalAlpha = sp.life;
      ctx.fillStyle = sp.color || '#f5cf6b';
      ctx.shadowColor = sp.color || '#f5cf6b';
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(255, 248, 220, ' + this.flashAlpha * 0.78 + ')';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    ctx.restore();
  };

  YG.StageFX = StageFX;
  YG.RitualFX = RitualFX;
})(window);
