(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function CombatGame(refs, callbacks) {
    this.refs = refs; // { arenaEl, heroineEl, bossEl, fx }
    this.callbacks = callbacks || {};

    this.stage = YG.getStage('stage1');
    this.state = 'idle'; // 'idle' | 'intro' | 'fighting' | 'execute_ready' | 'executing' | 'victory' | 'defeat'
    this.modifiers = {
      noRing: false,
      strict: false,
      oneHp: false
    };

    this.phase = 1;
    this.postureMax = 100;
    this.maxHp = 5;
    this.hp = 5;
    this.posture = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.score = 0;

    this.hitStopMs = 0;
    this.whiffLockUntil = 0;
    this.lastSuccessDefenseTs = 0;
    this.punishMode = 'none'; // 'none' | 'rescue' | 'doomed'
    this.counterBoost = false;
    this.drunkMs = 0;
    this.msSinceGoodDefense = 0;
    this.lastDecayEmit = 0;
    this.volleyStep = 0;
    this.wasChainedAttack = false;
    this.clashHits = 0;
    this.clashRequired = 0;
    this.clashTimerMs = 0;
    this.clashTotalMs = 2600;

    this.activeAttack = null;
    this.attackQueue = [];
    this.restTimerMs = 0;
    this.lastPatternIdx = -1;

    this.rafId = 0;
    this.lastTs = 0;
    this.timers = [];
  }

  CombatGame.prototype.setModifiers = function (mods) {
    this.modifiers = {
      noRing: Boolean(mods && mods.noRing),
      strict: Boolean(mods && mods.strict),
      oneHp: Boolean(mods && mods.oneHp)
    };
    if (this.state === 'idle') {
      this.maxHp = this.modifiers.oneHp ? 1 : 5;
      this.hp = this.maxHp;
      this.emitHud();
    }
  };

  CombatGame.prototype.getRewardMultiplier = function () {
    var m = 1;
    if (this.modifiers.noRing) m *= 1.5;
    if (this.modifiers.strict) m *= 1.4;
    if (this.modifiers.oneHp) m *= 2.0;
    return Math.round(m * 10) / 10;
  };

  CombatGame.prototype.getActiveTags = function () {
    var tags = [];
    if (this.phase === 2) {
      var phase2Label =
        this.stage && this.stage.id === 'stage_jiangnan'
          ? '二階・煙雨疾影'
          : this.stage && this.stage.id === 'stage4'
            ? '二階・太虛倒影'
            : '二階段・狂暴';
      tags.push({ text: phase2Label, cls: 'is-danger' });
    }
    if (this.counterBoost) tags.push({ text: '蓄勢增傷', cls: 'is-mod' });
    if (this.drunkMs > 0) tags.push({ text: '微醺晃動', cls: 'is-warn' });
    if (this.modifiers.noRing) tags.push({ text: '無環心眼', cls: 'is-mod' });
    if (this.modifiers.strict) tags.push({ text: '嚴苛判定', cls: 'is-mod' });
    if (this.modifiers.oneHp) tags.push({ text: '絕境一血', cls: 'is-danger' });
    return tags;
  };

  CombatGame.prototype.clearTimers = function () {
    for (var i = 0; i < this.timers.length; i++) {
      clearTimeout(this.timers[i]);
    }
    this.timers = [];
  };

  CombatGame.prototype.setTimer = function (fn, ms) {
    var t = setTimeout(fn, ms);
    this.timers.push(t);
    return t;
  };

  CombatGame.prototype.clearDebuffs = function () {
    this.drunkMs = 0;
    this.punishMode = 'none';
    this.counterBoost = false;
    if (this.refs.arenaEl) {
      this.refs.arenaEl.classList.remove('is-drunk', 'is-sandstorm', 'is-taixu-phase2', 'is-rain-phase2');
    }
    if (this.refs.bossEl) {
      this.refs.bossEl.dataset.fan = 'open';
    }
    if (this.refs.fx) {
      this.refs.fx.setSandstorm(false);
      this.refs.fx.setRainMode(this.stage && this.stage.arenaTheme === 'jiangnan' ? 'light' : 'off');
      this.refs.fx.setTaixuPhase2(false);
      this.refs.fx.setClashState(null);
    }
  };

  CombatGame.prototype.setStage = function (stageId) {
    this.stop();
    this.stage = YG.getStage(stageId);
    this.phase = 1;
    this.postureMax = this.stage.postureMax;
    this.maxHp = this.modifiers.oneHp ? 1 : 5;
    this.hp = this.maxHp;
    this.posture = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.score = 0;
    this.msSinceGoodDefense = 0;
    this.state = 'idle';
    this.clearDebuffs();
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_');
    YG.setBossState(this.refs.bossEl, 'idle');
    YG.setChibiState(this.refs.heroineEl, 'idle');
    this.emitHud();
    this.emitStateChange();
  };

  CombatGame.prototype.startMatch = function () {
    this.clearTimers();
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }

    this.clearDebuffs();
    this.phase = 1;
    this.postureMax = this.stage.postureMax;
    this.maxHp = this.modifiers.oneHp ? 1 : 5;
    this.hp = this.maxHp;
    this.posture = 0;
    this.combo = 0;
    this.maxCombo = 0;
    this.perfectCount = 0;
    this.goodCount = 0;
    this.missCount = 0;
    this.score = 0;
    this.hitStopMs = 0;
    this.whiffLockUntil = 0;
    this.lastSuccessDefenseTs = 0;
    this.punishMode = 'none';
    this.counterBoost = false;
    this.msSinceGoodDefense = 0;
    this.activeAttack = null;
    this.attackQueue = [];
    this.wasChainedAttack = false;
    this.restTimerMs = 650;
    this.lastPatternIdx = -1;

    this.state = 'intro';
    if (this.refs.fx) {
      this.refs.fx.setRainMode(this.stage.arenaTheme === 'jiangnan' ? 'light' : 'off');
      this.refs.fx.setTelegraph(null);
      this.refs.fx.spawnPopup(this.stage.name, '接招・紅卸金閃', '#2e4a52');
    }
    YG.setBossState(this.refs.bossEl, 'idle');
    YG.setChibiState(this.refs.heroineEl, 'idle');
    this.emitHud();
    this.emitStateChange();

    var self = this;
    this.setTimer(function () {
      if (self.state !== 'intro') return;
      self.state = 'fighting';
      self.emitStateChange();
      self.lastTs = performance.now();
      self.loop();
    }, 750);
  };

  CombatGame.prototype.stop = function () {
    this.clearTimers();
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.activeAttack = null;
    this.clearDebuffs();
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    if (this.state === 'intro' || this.state === 'fighting' || this.state === 'execute_ready' || this.state === 'clash' || this.state === 'executing') {
      this.state = 'idle';
      this.emitStateChange();
    }
  };

  CombatGame.prototype.loop = function () {
    var self = this;
    function tick(now) {
      if (self.state !== 'fighting' && self.state !== 'execute_ready' && self.state !== 'clash') {
        self.rafId = 0;
        return;
      }
      var dt = Math.min(50, Math.max(0, now - self.lastTs));
      self.lastTs = now;
      self.update(dt);
      self.rafId = global.requestAnimationFrame(tick);
    }
    this.rafId = global.requestAnimationFrame(tick);
  };

  CombatGame.prototype.pickNextPattern = function () {
    var list = (this.phase === 2 && this.stage.phase2Patterns) ? this.stage.phase2Patterns : this.stage.patterns;
    var idx = Math.floor(Math.random() * list.length);
    if (list.length > 1 && idx === this.lastPatternIdx) {
      idx = (idx + 1) % list.length;
    }
    this.lastPatternIdx = idx;
    var pattern = list[idx];
    for (var i = 0; i < pattern.length; i++) {
      this.attackQueue.push(Object.assign({}, pattern[i]));
    }
  };

  CombatGame.prototype.beginNextAttack = function () {
    if (this.attackQueue.length === 0) {
      this.volleyStep = 0;
      this.pickNextPattern();
    }
    var next = this.attackQueue.shift();
    var speedMult = (this.phase === 2 && this.stage.phase2SpeedMult) ? this.stage.phase2SpeedMult : 1;
    var windupMs = Math.round(next.windupMs / speedMult);
    var feint = Boolean(next.feint);
    var pauseDur = feint ? Math.round((next.feintPauseMs || 250) / speedMult) : 0;
    var pauseStart = feint ? Math.round(windupMs * 0.56) : 0;
    var impactMs = windupMs + pauseDur;
    var volley = Boolean(next.volley);
    var chainStep = Boolean(this.wasChainedAttack);
    this.wasChainedAttack = false;

    this.activeAttack = {
      type: next.type,
      tempo: next.tempo || null,
      kick: next.kick || null,
      chainGapMs: next.chainGapMs || 0,
      chainStep: chainStep,
      mirrorTo: next.mirrorTo || null,
      mirrorFlipped: false,
      volley: volley,
      windupMs: windupMs,
      impactMs: impactMs,
      feint: feint,
      pauseStart: pauseStart,
      pauseDur: pauseDur,
      feintSoundPlayed: false,
      postureGain: next.postureGain,
      elapsedMs: 0,
      resolved: false
    };

    if (this.refs.bossEl) {
      this.refs.bossEl.dataset.fan = next.tempo === 'snap' ? 'closed' : 'open';
    }
    if (next.tempo === 'snap' && YG.AudioFX.playFanSnap) {
      YG.AudioFX.playFanSnap();
    } else if (next.tempo === 'slow' && YG.AudioFX.playFanOpen) {
      YG.AudioFX.playFanOpen();
    }

    if (volley) {
      YG.AudioFX.playSynthesizeStep(this.volleyStep + 2);
      this.volleyStep += 1;
    } else {
      this.volleyStep = 0;
      YG.AudioFX.playTelegraph(next.type);
    }
    YG.setBossState(this.refs.bossEl, 'windup-' + next.type, impactMs + 160);
  };

  CombatGame.prototype.update = function (dt) {
    if (this.drunkMs > 0) {
      this.drunkMs = Math.max(0, this.drunkMs - dt);
      if (this.drunkMs === 0) {
        if (this.refs.arenaEl) this.refs.arenaEl.classList.remove('is-drunk');
        this.emitHud();
      }
    }

    if (this.state === 'clash') {
      if (this.refs.fx) this.refs.fx.setTelegraph(null);
      this.clashTimerMs = Math.max(0, this.clashTimerMs - dt);
      if (this.refs.fx) {
        this.refs.fx.setClashState({
          active: true,
          hits: this.clashHits,
          required: this.clashRequired,
          ratio: this.clashTimerMs / Math.max(1, this.clashTotalMs)
        });
      }
      if (this.clashTimerMs <= 0) {
        // Repel back to 72% posture without instant death
        this.state = 'fighting';
        this.posture = Math.round(this.postureMax * 0.72);
        this.msSinceGoodDefense = 0;
        this.restTimerMs = 550;
        if (this.refs.fx) {
          this.refs.fx.setClashState(null);
          this.refs.fx.spawnPopup('鏡盾反震！', '破鏡未竟', '#c9372c');
        }
        YG.AudioFX.playHurt();
        YG.setBossState(this.refs.bossEl, 'idle');
        this.triggerArenaShake(true);
        this.emitHud();
        this.emitStateChange();
      }
      return;
    }

    if (this.state === 'execute_ready') {
      if (this.refs.fx) this.refs.fx.setTelegraph(null);
      return;
    }

    if (this.hitStopMs > 0) {
      this.hitStopMs = Math.max(0, this.hitStopMs - dt);
      return;
    }

    // Posture decay when passive for > 2.2s
    this.msSinceGoodDefense += dt;
    var decayRate = this.stage.postureDecayPerSec || 0;
    if (decayRate > 0 && this.msSinceGoodDefense > 2200 && this.posture > 0) {
      this.posture = Math.max(0, this.posture - decayRate * (dt / 1000));
      var now = performance.now();
      if (now - this.lastDecayEmit > 120) {
        this.lastDecayEmit = now;
        this.emitHud();
      }
    }

    if (!this.activeAttack) {
      this.restTimerMs -= dt;
      if (this.restTimerMs <= 0) {
        this.beginNextAttack();
      }
      if (this.refs.fx) this.refs.fx.setTelegraph(null);
      return;
    }

    this.activeAttack.elapsedMs += dt;
    var atk = this.activeAttack;
    var prog = this.getAttackProgress(atk);
    var visualProgress = prog.visualProgress;
    var feintPaused = prog.feintPaused;

    if (atk.feint && feintPaused && !atk.feintSoundPlayed) {
      atk.feintSoundPlayed = true;
      YG.AudioFX.playFeint();
    }

    // Mirror-flip attack (心鏡易色): switches Red <-> Gold at 44% progress
    if (atk.type !== 'punish' && atk.mirrorTo && !atk.mirrorFlipped && visualProgress >= 0.44) {
      atk.type = atk.mirrorTo;
      atk.mirrorFlipped = true;
      YG.AudioFX.playMirrorFlip();
      YG.setBossState(this.refs.bossEl, 'windup-' + atk.type, Math.max(160, atk.impactMs - atk.elapsedMs + 140));
      if (this.refs.fx) {
        this.refs.fx.spawnMirrorFlipBurst();
        this.refs.fx.spawnPopup('心鏡易色！', atk.type === 'gold' ? '轉金・速閃' : '轉紅・速卸', '#7c62e3');
      }
    }

    if (this.refs.fx) {
      this.refs.fx.setTelegraph({
        active: !atk.resolved,
        type: atk.type,
        tempo: atk.tempo || null,
        chainStep: Boolean(atk.chainStep),
        allowRescueDodge: atk.allowRescueDodge,
        progress: visualProgress,
        feintPaused: feintPaused,
        mirrorPending: Boolean(atk.type !== 'punish' && atk.mirrorTo && !atk.mirrorFlipped),
        mirrorFlipped: atk.mirrorFlipped,
        noRing: this.modifiers.noRing
      });
    }

    var missDeadline =
      atk.type === 'punish'
        ? atk.impactMs + (this.modifiers.strict ? 45 : 60)
        : atk.impactMs + (this.modifiers.strict ? 130 : 185);
    if (!atk.resolved && atk.elapsedMs > missDeadline) {
      atk.resolved = true;
      if (atk.type === 'punish') {
        var msg = atk.allowRescueDodge ? '破綻受創！' : '身法露綻被斬！';
        this.punishMode = 'none';
        this.handlePlayerHit(msg);
      } else {
        this.handlePlayerHit();
      }
    }
  };

  CombatGame.prototype.getAttackProgress = function (atk) {
    if (!atk) return { visualProgress: 0, feintPaused: false };
    if (!atk.feint) {
      var u = atk.elapsedMs / Math.max(1, atk.impactMs);
      var shaped = u;
      if (atk.tempo === 'slow') {
        shaped = u <= 1 ? Math.pow(u, 1.62) : u;
      } else if (atk.tempo === 'snap') {
        shaped = u <= 1 ? Math.pow(u, 0.86) : u;
      }
      return {
        visualProgress: shaped,
        feintPaused: false
      };
    }
    if (atk.elapsedMs < atk.pauseStart) {
      return {
        visualProgress: (atk.elapsedMs / Math.max(1, atk.pauseStart)) * 0.56,
        feintPaused: false
      };
    }
    if (atk.elapsedMs < atk.pauseStart + atk.pauseDur) {
      return {
        visualProgress: 0.56,
        feintPaused: true
      };
    }
    var remainingTime = atk.impactMs - (atk.pauseStart + atk.pauseDur);
    var afterPause = atk.elapsedMs - (atk.pauseStart + atk.pauseDur);
    return {
      visualProgress: 0.56 + (afterPause / Math.max(1, remainingTime)) * 0.44,
      feintPaused: false
    };
  };

  CombatGame.prototype.startPunishRush = function (source) {
    this.hitStopMs = 0;
    this.whiffLockUntil = 0;
    if (source === 'parry_whiff') {
      this.activeAttack = {
        type: 'punish',
        allowRescueDodge: true,
        windupMs: 420,
        impactMs: 420,
        elapsedMs: 0,
        resolved: false,
        postureGain: 0
      };
      this.punishMode = 'rescue';
      YG.AudioFX.playPunishRush();
      YG.setChibiState(this.refs.heroineEl, 'exposed', 460);
      YG.setBossState(this.refs.bossEl, 'punish-rush', 460);
      if (this.refs.fx) {
        this.refs.fx.spawnPopup('看破追擊！', '速按閃避救命！', '#c9372c');
      }
    } else {
      this.activeAttack = {
        type: 'punish',
        allowRescueDodge: false,
        windupMs: 320,
        impactMs: 320,
        elapsedMs: 0,
        resolved: false,
        postureGain: 0
      };
      this.punishMode = 'doomed';
      YG.AudioFX.playPunishRush();
      YG.setChibiState(this.refs.heroineEl, 'exposed', 380);
      YG.setBossState(this.refs.bossEl, 'punish-rush', 380);
      if (this.refs.fx) {
        this.refs.fx.spawnPopup('身法露綻！', '避無可避！', '#c9372c');
      }
    }
    this.emitHud();
  };

  CombatGame.prototype.finishCurrentAttack = function () {
    var chainGap = this.activeAttack && this.activeAttack.chainGapMs ? this.activeAttack.chainGapMs : 0;
    this.activeAttack = null;
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    var speedMult = (this.phase === 2 && this.stage.phase2SpeedMult) ? this.stage.phase2SpeedMult : 1;
    if (this.attackQueue.length > 0) {
      if (chainGap > 0) {
        this.restTimerMs = Math.round(chainGap / speedMult);
        this.wasChainedAttack = true;
      } else {
        this.restTimerMs = Math.round(170 / speedMult);
      }
    } else {
      var range = this.stage.restBetweenPatternsMs;
      var baseRest = range[0] + Math.random() * (range[1] - range[0]);
      this.restTimerMs = Math.round(baseRest / speedMult);
    }
  };

  CombatGame.prototype.triggerArenaShake = function (heavy) {
    var el = this.refs.arenaEl;
    if (!el) return;
    el.classList.remove('shake-light', 'shake-heavy');
    void el.offsetWidth;
    el.classList.add(heavy ? 'shake-heavy' : 'shake-light');
  };

  CombatGame.prototype.handlePlayerHit = function (customMsg) {
    this.hp = Math.max(0, this.hp - 1);
    this.combo = 0;
    this.counterBoost = false;
    this.missCount += 1;
    this.posture = Math.max(0, this.posture - 8);

    if (this.stage.drunkOnHit && this.refs.arenaEl) {
      this.drunkMs = 3200;
      this.refs.arenaEl.classList.add('is-drunk');
    }

    var atkState = (this.activeAttack && this.activeAttack.kick) ? this.activeAttack.kick : 'attack';
    YG.AudioFX.playHurt();
    YG.setChibiState(this.refs.heroineEl, 'hurt', 450);
    YG.setBossState(this.refs.bossEl, atkState, 360);
    if (this.refs.fx) {
      this.refs.fx.spawnHurtEffect();
      this.refs.fx.spawnPopup(customMsg || '破防受創', this.stage.drunkOnHit ? '酒氣微醺！' : '', '#c9372c');
    }
    this.triggerArenaShake(true);
    this.emitHud();

    if (this.hp <= 0) {
      this.finishDefeat();
      return;
    }
    this.finishCurrentAttack();
  };

  CombatGame.prototype.getWindows = function () {
    return {
      perfectWin: this.modifiers.strict ? 60 : 95,
      goodWin: this.modifiers.strict ? 120 : 185,
      whiffLockMs: this.modifiers.strict ? 320 : 220
    };
  };

  CombatGame.prototype.handleClashStrike = function (outfit) {
    this.clashHits += 1;
    this.score += 120;
    YG.AudioFX.playClashHit(this.clashHits);
    YG.setChibiState(this.refs.heroineEl, 'slash', 150);
    if (this.refs.fx) {
      this.refs.fx.spawnParryBurst('perfect', outfit);
    }
    this.triggerArenaShake(false);

    if (this.clashHits >= this.clashRequired) {
      if (this.refs.fx) this.refs.fx.setClashState(null);
      this.triggerExecution(outfit);
    }
  };

  CombatGame.prototype.parry = function () {
    var now = performance.now();
    var outfit = YG.getOutfit(YG.State.get().equippedOutfit);

    if (this.state === 'clash') {
      this.handleClashStrike(outfit);
      return;
    }
    if (this.state === 'execute_ready') {
      this.triggerExecution(outfit);
      return;
    }
    if (this.state !== 'fighting') return;
    if (now < this.whiffLockUntil) return;

    var win = this.getWindows();
    var atk = this.activeAttack;

    // During punish rush, parry is locked out completely
    if (atk && !atk.resolved && atk.type === 'punish') {
      return;
    }

    // Anti-inertia guard within 140ms of previous successful defense
    if (now - this.lastSuccessDefenseTs < 140) {
      if (!atk || atk.resolved || Math.abs(atk.elapsedMs - atk.impactMs) > win.goodWin) {
        return;
      }
    }

    if (!atk || atk.resolved) {
      YG.AudioFX.playWhiff();
      YG.setChibiState(this.refs.heroineEl, 'parry', 180);
      this.whiffLockUntil = now + win.whiffLockMs;
      if (this.refs.fx) this.refs.fx.spawnPopup('空振', '', '#7a736b');
      return;
    }

    var delta = atk.elapsedMs - atk.impactMs;
    var absDelta = Math.abs(delta);
    var prog = this.getAttackProgress(atk);

    // Gold attacks are unblockable! Pressing parry near impact shatters guard; early triggers punish rush
    if (atk.type === 'gold') {
      if (absDelta <= win.goodWin + 50 || atk.elapsedMs >= atk.impactMs - win.goodWin - 50) {
        atk.resolved = true;
        YG.AudioFX.playGoldBreak();
        this.handlePlayerHit('金光不可卸勢！');
      } else if (prog.visualProgress >= 0.25 || prog.feintPaused) {
        this.startPunishRush('parry_whiff');
      } else {
        YG.AudioFX.playWhiff();
        YG.setChibiState(this.refs.heroineEl, 'parry', 180);
        this.whiffLockUntil = now + win.whiffLockMs;
        if (this.refs.fx) this.refs.fx.spawnPopup('金光須閃避！', '', '#d98218');
      }
      return;
    }

    if (absDelta <= win.perfectWin) {
      atk.resolved = true;
      this.lastSuccessDefenseTs = now;
      this.hitStopMs = 75;
      this.msSinceGoodDefense = 0;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.perfectCount += 1;

      var boosted = this.counterBoost;
      this.counterBoost = false;
      var mult = (atk.type === 'red' ? 1.35 : 1.15) * (boosted ? 1.35 : 1);
      this.posture = Math.min(this.postureMax, this.posture + atk.postureGain * mult);
      this.score += Math.round((150 + this.combo * 25) * (atk.type === 'normal' ? 1 : 1.35) * (boosted ? 1.2 : 1));

      YG.AudioFX.playParry('perfect');
      YG.setChibiState(this.refs.heroineEl, 'slash', 320);
      YG.setBossState(this.refs.bossEl, 'staggered', 360);
      if (this.refs.fx) {
        this.refs.fx.spawnParryBurst('perfect', outfit);
        var perfSub = boosted
          ? (this.combo > 1 ? this.combo + ' 連破・順勢破勢！' : '順勢破勢！')
          : (this.combo > 1 ? this.combo + ' 連破' : '');
        this.refs.fx.spawnPopup('完美卸勢', perfSub, '#c9881c');
      }
      this.triggerArenaShake(false);
      this.emitHud();
      this.checkPostureBreak();
    } else if (absDelta <= win.goodWin) {
      atk.resolved = true;
      this.lastSuccessDefenseTs = now;
      this.hitStopMs = 40;
      this.msSinceGoodDefense = 0;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.goodCount += 1;

      var goodBoosted = this.counterBoost;
      this.counterBoost = false;
      this.posture = Math.min(this.postureMax, this.posture + atk.postureGain * 0.78 * (goodBoosted ? 1.35 : 1));
      this.score += 90 + this.combo * 15;

      YG.AudioFX.playParry('good');
      YG.setChibiState(this.refs.heroineEl, 'parry', 260);
      YG.setBossState(this.refs.bossEl, 'staggered', 260);
      if (this.refs.fx) {
        this.refs.fx.spawnParryBurst('good', outfit);
        this.refs.fx.spawnPopup('卸勢', goodBoosted ? '順勢破勢！' : '', '#2e4a52');
      }
      this.emitHud();
      this.checkPostureBreak();
    } else if (prog.visualProgress >= 0.25 || prog.feintPaused) {
      this.startPunishRush('parry_whiff');
    } else {
      YG.AudioFX.playWhiff();
      YG.setChibiState(this.refs.heroineEl, 'parry', 180);
      this.whiffLockUntil = now + win.whiffLockMs;
      if (this.refs.fx) this.refs.fx.spawnPopup('出招過早', '', '#7a736b');
    }
  };

  CombatGame.prototype.dodge = function () {
    var now = performance.now();
    var outfit = YG.getOutfit(YG.State.get().equippedOutfit);

    if (this.state === 'clash') {
      this.handleClashStrike(outfit);
      return;
    }
    if (this.state === 'execute_ready') {
      this.triggerExecution(outfit);
      return;
    }
    if (this.state !== 'fighting') return;
    if (now < this.whiffLockUntil) return;

    var win = this.getWindows();
    var atk = this.activeAttack;

    // Handle emergency rescue dodge during Boss punish rush
    if (atk && !atk.resolved && atk.type === 'punish') {
      if (!atk.allowRescueDodge) return;
      var rescueDelta = atk.elapsedMs - atk.impactMs;
      var earlyWin = this.modifiers.strict ? 90 : 130;
      var lateWin = this.modifiers.strict ? 45 : 60;
      if (rescueDelta >= -earlyWin && rescueDelta <= lateWin) {
        atk.resolved = true;
        this.punishMode = 'none';
        this.lastSuccessDefenseTs = now;
        this.hitStopMs = 55;
        this.combo = 0; // survival only: resets combo, zero posture gain
        YG.AudioFX.playDodge('perfect');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 380);
        YG.setBossState(this.refs.bossEl, 'attack', 320);
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup('千鈞險避！', '化險為夷・連破歸零', '#1f8f8c');
        }
        this.emitHud();
        this.finishCurrentAttack();
      } else if (rescueDelta < -earlyWin) {
        atk.allowRescueDodge = false;
        this.punishMode = 'doomed';
        YG.AudioFX.playDodge('empty');
        if (this.refs.fx) {
          this.refs.fx.spawnPopup('險避過早！', '', '#c9372c');
        }
        this.emitHud();
      }
      return;
    }

    // Anti-inertia guard within 140ms of previous successful defense
    if (now - this.lastSuccessDefenseTs < 140) {
      if (!atk || atk.resolved || Math.abs(atk.elapsedMs - atk.impactMs) > win.goodWin) {
        return;
      }
    }

    if (!atk || atk.resolved) {
      YG.AudioFX.playDodge('empty');
      YG.setChibiState(this.refs.heroineEl, 'dodge', 240);
      this.whiffLockUntil = now + win.whiffLockMs;
      if (this.refs.fx) this.refs.fx.spawnPopup('空閃', '', '#7a736b');
      return;
    }

    var delta = atk.elapsedMs - atk.impactMs;
    var absDelta = Math.abs(delta);
    var prog = this.getAttackProgress(atk);

    if (atk.type === 'gold') {
      if (absDelta <= win.perfectWin + 15) {
        atk.resolved = true;
        this.lastSuccessDefenseTs = now;
        this.hitStopMs = 75;
        this.msSinceGoodDefense = 0;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.perfectCount += 1;
        this.counterBoost = true;
        this.score += Math.round((190 + this.combo * 30) * 1.3);

        YG.AudioFX.playDodge('perfect');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 380);
        if (atk.kick) {
          YG.setBossState(this.refs.bossEl, atk.kick, 320);
        }
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup('極限閃避！', '下擊卸勢破勢↑', '#1f8f8c');
        }
        this.emitHud();
        this.finishCurrentAttack();
      } else if (absDelta <= win.goodWin + 15) {
        atk.resolved = true;
        this.lastSuccessDefenseTs = now;
        this.hitStopMs = 35;
        this.msSinceGoodDefense = 0;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.goodCount += 1;
        this.score += 110 + this.combo * 15;

        YG.AudioFX.playDodge('good');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 320);
        if (atk.kick) {
          YG.setBossState(this.refs.bossEl, atk.kick, 300);
        }
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup('閃身避過', '', '#2e7d7b');
        }
        this.emitHud();
        this.finishCurrentAttack();
      } else if (prog.visualProgress >= 0.25 || prog.feintPaused) {
        this.startPunishRush('dodge_whiff');
      } else {
        YG.AudioFX.playDodge('empty');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 220);
        this.whiffLockUntil = now + win.whiffLockMs;
        if (this.refs.fx) this.refs.fx.spawnPopup('閃避過早', '', '#7a736b');
      }
      return;
    }

    // Dodging normal/red attacks avoids damage safely without reducing enemy posture
    if (absDelta <= win.goodWin) {
      atk.resolved = true;
      this.lastSuccessDefenseTs = now;
      this.msSinceGoodDefense = 0;
      this.combo += 1;
      this.maxCombo = Math.max(this.maxCombo, this.combo);
      this.goodCount += 1;
      this.score += 65 + this.combo * 10;

      YG.AudioFX.playDodge('good');
      YG.setChibiState(this.refs.heroineEl, 'dodge', 300);
      if (atk.kick) {
        YG.setBossState(this.refs.bossEl, atk.kick, 300);
      }
      if (this.refs.fx) {
        this.refs.fx.spawnDodgeBurst(outfit);
        this.refs.fx.spawnPopup('身法閃避', '', '#2e4a52');
      }
      this.emitHud();
      this.finishCurrentAttack();
    } else if (prog.visualProgress >= 0.25 || prog.feintPaused) {
      this.startPunishRush('dodge_whiff');
    } else {
      YG.AudioFX.playDodge('empty');
      YG.setChibiState(this.refs.heroineEl, 'dodge', 220);
      this.whiffLockUntil = now + win.whiffLockMs;
      if (this.refs.fx) this.refs.fx.spawnPopup('閃避過早', '', '#7a736b');
    }
  };

  CombatGame.prototype.checkPostureBreak = function () {
    if (this.posture >= this.postureMax) {
      this.activeAttack = null;
      this.attackQueue = [];
      if (this.phase >= (this.stage.phases || 1) && this.stage.clashRequired > 0) {
        this.state = 'clash';
        this.clashHits = 0;
        this.clashRequired = this.stage.clashRequired;
        this.clashTotalMs = 2600;
        this.clashTimerMs = 2600;
        if (this.refs.fx) {
          this.refs.fx.setTelegraph(null);
          this.refs.fx.spawnPopup('無相鏡盾！', '狂按卸勢或閃避 5 次破鏡！', '#c9372c');
        }
        YG.setBossState(this.refs.bossEl, 'broken', 0);
        this.emitStateChange();
        return;
      }

      this.state = 'execute_ready';
      if (this.refs.fx) {
        this.refs.fx.setTelegraph(null);
        this.refs.fx.spawnPopup('架勢已破！', '按下卸勢或閃避斬殺', '#c9372c');
      }
      YG.setBossState(this.refs.bossEl, 'broken', 0);
      this.emitStateChange();
    } else {
      this.finishCurrentAttack();
    }
  };

  CombatGame.prototype.triggerExecution = function (outfit) {
    this.state = 'executing';
    this.score += 500 + this.hp * 80;
    if (this.refs.fx) {
      this.refs.fx.setTelegraph(null);
      this.refs.fx.spawnUltimateSlash(outfit);
    }
    YG.AudioFX.playUltimate();
    YG.setChibiState(this.refs.heroineEl, 'ultimate', 950);
    this.triggerArenaShake(true);

    var self = this;

    // Transition to Phase 2 if boss has a second phase
    if (this.phase === 1 && this.stage.phases >= 2) {
      if (this.refs.fx) {
        var p1Sub =
          self.stage.id === 'stage4'
            ? '太虛心鏡碎裂重組'
            : self.stage.id === 'stage_jiangnan'
              ? '公子收扇・煙雨驟起'
              : '統領怒火重燃';
        this.refs.fx.spawnPopup('一階破勢！', p1Sub, '#c9372c');
      }
      YG.setBossState(this.refs.bossEl, 'staggered', 850);
      this.emitHud();
      this.emitStateChange();

      this.setTimer(function () {
        if (self.state !== 'executing') return;
        self.phase = 2;
        self.posture = 0;
        self.postureMax = self.stage.phase2PostureMax || self.stage.postureMax;
        if (!self.modifiers.oneHp && self.hp < self.maxHp) {
          self.hp += 1;
        }
        self.msSinceGoodDefense = 0;
        self.restTimerMs = 700;
        self.lastPatternIdx = -1;

        YG.AudioFX.playPhase2();
        if (self.stage.sandstormPhase2) {
          if (self.refs.arenaEl) self.refs.arenaEl.classList.add('is-sandstorm');
          if (self.refs.fx) self.refs.fx.setSandstorm(true);
        }
        if (self.stage.rainPhase2) {
          if (self.refs.arenaEl) self.refs.arenaEl.classList.add('is-rain-phase2');
          if (self.refs.fx) self.refs.fx.setRainMode('storm');
        }
        if (self.stage.id === 'stage4') {
          if (self.refs.arenaEl) self.refs.arenaEl.classList.add('is-taixu-phase2');
          if (self.refs.fx) self.refs.fx.setTaixuPhase2(true);
        }
        if (self.refs.fx) {
          self.refs.fx.spawnPhaseTransition();
          var p2Title =
            self.stage.id === 'stage4'
              ? '二階・太虛倒影！'
              : self.stage.id === 'stage_jiangnan'
                ? '二階・煙雨疾影！'
                : '二階段・玉門狂暴！';
          var p2Sub =
            self.stage.id === 'stage4'
              ? '心鏡易色・萬象歸一'
              : self.stage.id === 'stage_jiangnan'
                ? '合扇急雨・凌波連踢'
                : '沙暴蔽目・連斬壓境';
          self.refs.fx.spawnPopup(p2Title, p2Sub, '#c9372c');
        }
        YG.setBossState(self.refs.bossEl, 'idle');
        self.state = 'fighting';
        self.emitHud();
        self.emitStateChange();
        self.lastTs = performance.now();
        self.loop();
      }, 900);
      return;
    }

    if (this.refs.fx) {
      this.refs.fx.spawnPopup('一念破勢', '處決成功！', '#c9881c');
    }
    YG.setBossState(this.refs.bossEl, 'defeated', 1300);
    this.emitHud();
    this.emitStateChange();

    this.setTimer(function () {
      self.finishVictory();
    }, 950);
  };

  CombatGame.prototype.computeGrade = function () {
    var totalHits = this.perfectCount + this.goodCount + this.missCount;
    var perfectRatio = totalHits > 0 ? this.perfectCount / totalHits : 1;
    if (this.modifiers.oneHp && this.hp >= 1) return '甲';
    if (this.hp >= 4 && perfectRatio >= 0.65) return '甲';
    if (this.hp >= 2 && perfectRatio >= 0.35) return '乙';
    return '丙';
  };

  CombatGame.prototype.finishVictory = function () {
    this.state = 'victory';
    this.clearDebuffs();
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    var grade = this.computeGrade();
    var mult = this.getRewardMultiplier();
    var rewardInfo = YG.State.recordStageClear(this.stage.id, this.score, grade, mult);
    YG.AudioFX.playVictory();
    YG.setChibiState(this.refs.heroineEl, 'victory', 1800);
    this.emitStateChange();

    if (this.callbacks.onVictory) {
      this.callbacks.onVictory({
        stage: this.stage,
        grade: grade,
        score: this.score,
        maxCombo: this.maxCombo,
        perfectCount: this.perfectCount,
        goodCount: this.goodCount,
        missCount: this.missCount,
        hpLeft: this.hp,
        rewardInfo: rewardInfo
      });
    }
  };

  CombatGame.prototype.finishDefeat = function () {
    this.state = 'defeat';
    this.activeAttack = null;
    this.clearDebuffs();
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    this.emitStateChange();
    if (this.callbacks.onDefeat) {
      this.callbacks.onDefeat({
        stage: this.stage,
        score: this.score,
        maxCombo: this.maxCombo
      });
    }
  };

  CombatGame.prototype.emitHud = function () {
    if (this.callbacks.onHud) {
      this.callbacks.onHud({
        hp: this.hp,
        maxHp: this.maxHp,
        posture: this.posture,
        postureMax: this.postureMax,
        combo: this.combo,
        score: this.score,
        phase: this.phase,
        punishMode: this.punishMode,
        tags: this.getActiveTags(),
        stage: this.stage
      });
    }
  };

  CombatGame.prototype.emitStateChange = function () {
    if (this.callbacks.onStateChange) {
      this.callbacks.onStateChange(this.state, this.stage);
    }
  };

  YG.CombatGame = CombatGame;
})(window);
