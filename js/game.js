(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function CombatGame(refs, callbacks) {
    this.refs = refs; // { arenaEl, heroineEl, bossEl, fx }
    this.callbacks = callbacks || {};

    this.stage = YG.getStage('stage1');
    this.mode = 'classic'; // 'classic' | 'rush' | 'endless' | 'practice'
    this.practiceDrill = 'mixed';
    this.rushStages = [];
    this.rushIndex = 0;
    this.rushBuffs = [];
    this.rushPerfectCountSinceHeal = 0;
    this.endlessStages = [];
    this.endlessStageIdx = 0;
    this.endlessDefenses = 0;
    this.endlessBossesDefeated = 0;
    this.practiceStats = { attempts: 0, totalAbsMs: 0, lastDelta: null, lastLabel: '' };
    this.state = 'idle'; // 'idle' | 'intro' | 'fighting' | 'execute_ready' | 'clash' | 'executing' | 'rush_buff' | 'victory' | 'defeat'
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
    this.stunMs = 0;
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
    if (this.mode === 'rush') {
      tags.push({ text: '連戰 ' + (this.rushIndex + 1) + '/' + Math.max(1, this.rushStages.length), cls: 'is-mod' });
    } else if (this.mode === 'endless') {
      var spd = this.getSpeedMultiplier();
      tags.push({ text: '無盡 ' + this.endlessBossesDefeated + '人・×' + spd.toFixed(2), cls: 'is-warn' });
      var timers = this.buffTimers || {};
      this.rushBuffs.forEach(function (bid) {
        var bd = YG.getRushBuff ? YG.getRushBuff(bid) : null;
        if (!bd) return;
        var left = timers[bid];
        tags.push({
          text: bd.name + (bd.kind === 'charge' ? '・一次' : '・剩' + left + '人'),
          cls: 'is-mod'
        });
      });
      var ch = this.endlessChallenge;
      if (ch) {
        tags.push({ text: '挑戰・' + ch.name + ' ' + (this.endlessChallengeProgress || 0) + '/' + ch.target, cls: 'is-mod' });
      }
    } else if (this.mode === 'practice') {
      var dr = YG.getPracticeDrill ? YG.getPracticeDrill(this.practiceDrill) : null;
      tags.push({ text: '特訓・' + (dr ? dr.name : '綜合'), cls: 'is-mod' });
    }
    if (this.phase === 2) {
      var phase2Label =
        this.stage && this.stage.id === 'stage1'
          ? '二階・雙師合擊'
          : this.stage && this.stage.id === 'stage2'
            ? '二階・飲醉狂刀'
            : this.stage && this.stage.id === 'stage_jiangnan'
              ? '二階・煙雨疾影'
              : this.stage && this.stage.id === 'stage4'
                ? '二階・無相金尊'
                : '二階段・狂暴';
      tags.push({ text: phase2Label, cls: 'is-danger' });
    }
    if (this.counterBoost) {
      tags.push({ text: '蓄勢增傷', cls: 'is-mod' });
    }
    if (this.stunMs > 0) tags.push({ text: '暈眩中', cls: 'is-danger' });
    if (this.drunkMs > 0) tags.push({ text: '微醺晃動', cls: 'is-warn' });
    if (this.modifiers.noRing) tags.push({ text: '無環心眼', cls: 'is-mod' });
    if (this.modifiers.strict) tags.push({ text: '嚴苛判定', cls: 'is-mod' });
    if (this.modifiers.oneHp) tags.push({ text: '絕境一血', cls: 'is-danger' });
    return tags;
  };

  CombatGame.prototype.hasRushBuff = function (id) {
    return (this.mode === 'rush' || this.mode === 'endless') && this.rushBuffs.indexOf(id) !== -1;
  };

  CombatGame.prototype.resetEndlessRun = function () {
    this.rushBuffs = [];
    this.buffTimers = {};
    this.rushPerfectCountSinceHeal = 0;
    this.endlessBossesDefeated = 0;
    this.endlessMilestoneCount = 0;
    this.endlessBonusNiao = 0;
    this.endlessChallenge = null;
    this.endlessChallengeDone = 0;
    this.endlessChallengeProgress = 0;
    this.endlessNoHitCount = 0;
    this.endlessMilestonePending = false;
    this.pickEndlessChallenge();
  };

  CombatGame.prototype.pickEndlessChallenge = function () {
    var done = this.endlessChallengeDone || 0;
    if (done >= (YG.ENDLESS_CHALLENGE_CAP || 3)) {
      this.endlessChallenge = null;
      return;
    }
    var list = YG.ENDLESS_CHALLENGES || [];
    if (!list.length) {
      this.endlessChallenge = null;
      return;
    }
    var prevId = this.endlessChallenge ? this.endlessChallenge.id : '';
    var pool = list.filter(function (c) { return c.id !== prevId; });
    if (!pool.length) pool = list;
    this.endlessChallenge = pool[Math.floor(Math.random() * pool.length)];
    this.endlessChallengeProgress = 0;
  };

  CombatGame.prototype.trackEndlessChallenge = function (perfect) {
    this.endlessNoHitCount = (this.endlessNoHitCount || 0) + 1;
    var ch = this.endlessChallenge;
    if (!ch) return;
    if (ch.kind === 'perfect_streak') {
      this.endlessChallengeProgress = perfect ? this.endlessChallengeProgress + 1 : 0;
    } else if (ch.kind === 'no_hit') {
      this.endlessChallengeProgress = this.endlessNoHitCount;
    }
    if (this.endlessChallengeProgress >= ch.target) {
      this.endlessChallengeDone += 1;
      YG.State.addNiaoniao(ch.reward || 1);
      this.emitCombatEvent('endless_challenge', { id: ch.id });
      if (this.refs.fx) {
        this.refs.fx.spawnPopup('挑戰達成：' + ch.name, '+' + (ch.reward || 1) + ' 裊裊之音', '#c9881c');
      }
      this.pickEndlessChallenge();
    }
  };

  CombatGame.prototype.tickEndlessBuffs = function () {
    var timers = this.buffTimers || {};
    var self = this;
    Object.keys(timers).forEach(function (id) {
      var def = YG.getRushBuff ? YG.getRushBuff(id) : null;
      if (!def || def.kind !== 'timed') return;
      timers[id] -= 1;
      if (timers[id] <= 0) {
        delete timers[id];
        self.rushBuffs = self.rushBuffs.filter(function (b) { return b !== id; });
        if (id === 'vampiric_parry') {
          self.rushPerfectCountSinceHeal = 0;
        }
        if (self.refs.fx) self.refs.fx.spawnPopup('心法結束', def.name, '#7a736b');
      }
    });
  };

  CombatGame.prototype.emitCombatEvent = function (eventName, payload) {
    if (this.callbacks.onCombatEvent) {
      this.callbacks.onCombatEvent(eventName, payload || {});
    }
  };

  CombatGame.prototype.getAvailableStageIds = function () {
    var list = ['stage1', 'stage2', 'stage_jiangnan', 'stage3'];
    if (YG.State && YG.State.isHiddenBossUnlocked()) {
      list.push('stage4');
    }
    return list;
  };

  CombatGame.prototype.setMode = function (mode) {
    var nextMode = (mode === 'endless' || mode === 'practice') ? mode : 'classic';
    this.mode = nextMode;
    this.rushBuffs = [];
    this.rushIndex = 0;
    this.endlessDefenses = 0;
    this.endlessBossesDefeated = 0;
    this.practiceStats = { attempts: 0, totalAbsMs: 0, lastDelta: null, lastLabel: '' };
    var targetStage = this.stage ? this.stage.id : 'stage1';
    if (nextMode === 'rush' || nextMode === 'endless') {
      targetStage = 'stage1';
    } else if (nextMode === 'practice' && YG.getPracticeDrill) {
      targetStage = YG.getPracticeDrill(this.practiceDrill).stageId;
    }
    this.setStage(targetStage);
  };

  CombatGame.prototype.setPracticeDrill = function (drillId) {
    this.practiceDrill = drillId || 'mixed';
    if (this.mode === 'practice' && YG.getPracticeDrill) {
      this.setStage(YG.getPracticeDrill(this.practiceDrill).stageId);
    }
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
    this.stunMs = 0;
    this.punishMode = 'none';
    this.counterBoost = false;
    if (this.refs.arenaEl) {
      this.refs.arenaEl.classList.remove('is-drunk', 'is-drunk-phase2', 'is-stunned', 'is-sandstorm', 'is-taixu-phase2', 'is-rain-phase2');
    }
    if (this.refs.heroineEl) {
      this.refs.heroineEl.classList.remove('is-stunned');
    }
    if (this.refs.bossEl) {
      this.refs.bossEl.dataset.fan = 'open';
      this.refs.bossEl.dataset.attacker = 'main';
    }
    if (this.refs.fx) {
      this.refs.fx.setSandstorm(false);
      this.refs.fx.setRainMode(this.stage && this.stage.arenaTheme === 'jiangnan' ? 'light' : 'off');
      this.refs.fx.setTaixuPhase2(false);
      this.refs.fx.setStunState(false);
      this.refs.fx.setClashState(null);
    }
  };

  CombatGame.prototype.getSpeedMultiplier = function () {
    if (this.mode === 'endless') {
      var spd = Math.min(1.65, 1 + Math.floor(this.endlessDefenses / 5) * 0.06);
      if (this.hasRushBuff('slow_flow')) spd = Math.max(0.75, spd * 0.85);
      return spd;
    }
    return (this.phase === 2 && this.stage.phase2SpeedMult) ? this.stage.phase2SpeedMult : 1;
  };

  CombatGame.prototype.setStage = function (stageId) {
    this.stop();
    this.stage = YG.getStage(stageId);
    this.phase = 1;
    this.postureMax = this.mode === 'endless' ? (YG.ENDLESS_HITS_PER_BOSS || 6) : this.mode === 'practice' ? 9999 : this.stage.postureMax;
    this.maxHp = this.modifiers.oneHp ? 1 : (this.mode === 'endless' ? 3 : 5);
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
    YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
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

    if (this.mode === 'rush') {
      this.rushStages = this.getAvailableStageIds();
      this.rushIndex = 0;
      this.rushBuffs = [];
      this.rushPerfectCountSinceHeal = 0;
      this.stage = YG.getStage(this.rushStages[0]);
      YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
    } else if (this.mode === 'endless') {
      this.endlessStages = this.getAvailableStageIds();
      this.endlessStageIdx = 0;
      this.endlessDefenses = 0;
      this.resetEndlessRun();
      this.stage = YG.getStage(this.endlessStages[0]);
      YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
    } else if (this.mode === 'practice' && YG.getPracticeDrill) {
      var drill = YG.getPracticeDrill(this.practiceDrill);
      this.stage = YG.getStage(drill.stageId);
      this.practiceStats = { attempts: 0, totalAbsMs: 0, lastDelta: null, lastLabel: '' };
      YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
    } else {
      YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
    }

    this.clearDebuffs();
    this.phase = 1;
    this.postureMax = this.mode === 'endless' ? (YG.ENDLESS_HITS_PER_BOSS || 6) : this.mode === 'practice' ? 9999 : this.stage.postureMax;
    this.maxHp = this.modifiers.oneHp ? 1 : (this.mode === 'endless' ? 3 : 5);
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
      var introTitle =
        this.mode === 'rush'
          ? '車輪連戰・第一陣'
          : this.mode === 'endless'
            ? '無盡連破・百刃修羅'
            : this.mode === 'practice'
              ? '木樁特訓・' + (YG.getPracticeDrill ? YG.getPracticeDrill(this.practiceDrill).name : '綜合')
              : this.stage.name;
      var introSub =
        this.mode === 'rush'
          ? this.stage.name + '・' + this.stage.bossName
          : this.mode === 'endless'
            ? '連防升級・極限生存'
            : this.mode === 'practice'
              ? '不死身演練・毫秒回饋'
              : '接招・紅卸金閃';
      this.refs.fx.spawnPopup(introTitle, introSub, '#2e4a52');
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
    if (this.state === 'intro' || this.state === 'fighting' || this.state === 'execute_ready' || this.state === 'clash' || this.state === 'executing' || this.state === 'rush_buff') {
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
    var list;
    if (this.mode === 'practice' && YG.getPracticeDrill) {
      list = YG.getPracticeDrill(this.practiceDrill).patterns;
    } else {
      list = (this.phase === 2 && this.stage.phase2Patterns) ? this.stage.phase2Patterns : this.stage.patterns;
    }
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
    if (next.type === 'rescue_drill') {
      this.startPunishRush('parry_whiff');
      return;
    }
    var speedMult = this.getSpeedMultiplier();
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
      attacker: next.attacker || 'main',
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
      this.refs.bossEl.dataset.attacker = next.attacker || 'main';
    }
    if (next.attacker === 'both' && this.refs.fx) {
      this.refs.fx.spawnPopup('雙師合擊！', '', '#c9372c');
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
    if (this.stunMs > 0) {
      this.stunMs = Math.max(0, this.stunMs - dt);
      if (this.stunMs === 0) {
        if (this.refs.arenaEl) this.refs.arenaEl.classList.remove('is-stunned');
        if (this.refs.heroineEl) this.refs.heroineEl.classList.remove('is-stunned');
        if (this.refs.fx) this.refs.fx.setStunState(false);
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

    // Posture decay when passive for > 2.2s (classic and rush only)
    this.msSinceGoodDefense += dt;
    var decayRate = (this.mode === 'endless' || this.mode === 'practice') ? 0 : (this.stage.postureDecayPerSec || 0);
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
    var speedMult = this.getSpeedMultiplier();
    if (this.attackQueue.length > 0) {
      if (chainGap > 0) {
        this.restTimerMs = Math.round(chainGap / speedMult);
        this.wasChainedAttack = true;
      } else {
        this.restTimerMs = Math.round(170 / speedMult);
      }
    } else {
      var range = this.mode === 'practice'
        ? [520, 760]
        : this.mode === 'endless'
          ? [380, 560]
          : this.stage.restBetweenPatternsMs;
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

  CombatGame.prototype.recordPracticeTiming = function (deltaMs, outcomeLabel) {
    if (this.mode !== 'practice') return '';
    var rounded = Math.round(deltaMs);
    this.practiceStats.attempts += 1;
    this.practiceStats.totalAbsMs += Math.abs(rounded);
    this.practiceStats.lastDelta = rounded;
    this.practiceStats.lastLabel = outcomeLabel || '';
    if (this.callbacks.onPracticeTiming) {
      this.callbacks.onPracticeTiming(Object.assign({}, this.practiceStats));
    }
    if (rounded === 0) return '±0ms 完全同步！';
    return rounded < 0 ? '偏早 ' + Math.abs(rounded) + 'ms' : '偏晚 +' + rounded + 'ms';
  };

  CombatGame.prototype.recordRushPerfectProgress = function () {
    if (this.mode !== 'endless' || !this.hasRushBuff('vampiric_parry')) return;
    this.rushPerfectCountSinceHeal += 1;
    if (this.rushPerfectCountSinceHeal >= 3) {
      this.rushPerfectCountSinceHeal = 0;
      if (!this.modifiers.oneHp && this.hp < this.maxHp) {
        this.hp += 1;
        if (this.refs.fx) {
          this.refs.fx.spawnPopup('浴血回氣！', '氣血 +1', '#2e7d7b');
        }
        this.emitHud();
      }
    }
  };

  CombatGame.prototype.handleEndlessDefense = function (perfect) {
    this.endlessDefenses += 1;
    var hitsPerBoss = YG.ENDLESS_HITS_PER_BOSS || 6;
    this.postureMax = hitsPerBoss;
    var step = this.endlessDefenses % hitsPerBoss;
    this.posture = step === 0 ? hitsPerBoss : step;

    this.trackEndlessChallenge(Boolean(perfect));

    if (step === 0 && this.endlessStages.length > 0) {
      this.endlessBossesDefeated += 1;
      this.tickEndlessBuffs();
      this.endlessStageIdx = (this.endlessStageIdx + 1) % this.endlessStages.length;
      this.stage = YG.getStage(this.endlessStages[this.endlessStageIdx]);
      this.attackQueue = [];
      YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
      YG.setBossState(this.refs.bossEl, 'idle');
      if (this.refs.fx) {
        this.refs.fx.setRainMode(this.stage.arenaTheme === 'jiangnan' ? 'light' : 'off');
        this.refs.fx.spawnPhaseTransition();
        var nextSpd = this.getSpeedMultiplier();
        this.refs.fx.spawnPopup(
          '擊退首領！（已破 ' + this.endlessBossesDefeated + ' 人）',
          this.stage.bossName + '（×' + nextSpd.toFixed(2) + '）',
          '#7c62e3'
        );
      }
      YG.AudioFX.playPhase2();

      var everyBosses = YG.ENDLESS_MILESTONE_BOSSES || 4;
      if (this.endlessBossesDefeated % everyBosses === 0 && !this.endlessMilestonePending) {
        this.endlessMilestonePending = true;
        this.attackQueue = [];
        this.restTimerMs = Math.max(this.restTimerMs, 1100);
        var self = this;
        this.setTimer(function () {
          self.openEndlessMilestone();
        }, 420);
      }
    }
    this.emitHud();
    this.finishCurrentAttack();
  };

  CombatGame.prototype.openEndlessMilestone = function () {
    this.endlessMilestonePending = false;
    if (this.state !== 'fighting' || this.mode !== 'endless') return;
    var bosses = this.endlessBossesDefeated;
    var notes = [];

    if ((this.endlessBonusNiao || 0) < (YG.ENDLESS_MILESTONE_NIAO_CAP || 10)) {
      YG.State.addNiaoniao(2);
      this.endlessBonusNiao = (this.endlessBonusNiao || 0) + 2;
      notes.push('里程碑獎勵 +2 裊裊之音');
    }
    if (bosses % 8 === 0 && !this.modifiers.oneHp && this.hp < this.maxHp) {
      this.hp += 1;
      notes.push('氣血 +1');
    }

    this.state = 'rush_buff';
    this.clearDebuffs();
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    YG.AudioFX.playVictory();
    this.emitHud();
    this.emitStateChange();
    if (this.callbacks.onRushBuffOffer) {
      this.callbacks.onRushBuffOffer({
        mode: 'endless',
        options: this.getRushBuffOffers(),
        bossesDefeated: bosses,
        totalDefenses: this.endlessDefenses,
        notes: notes
      });
    }
  };

  CombatGame.prototype.applyEndlessBuffAndResume = function (buffId) {
    if (this.state !== 'rush_buff' || this.mode !== 'endless') return;
    var def = buffId && YG.getRushBuff ? YG.getRushBuff(buffId) : null;
    if (def) {
      if (def.kind === 'instant') {
        if (!this.modifiers.oneHp) {
          if (this.maxHp < 5) this.maxHp += 1;
          this.hp = Math.min(this.maxHp, this.hp + 2);
        }
      } else {
        if (this.rushBuffs.indexOf(buffId) === -1) this.rushBuffs.push(buffId);
        this.buffTimers = this.buffTimers || {};
        this.buffTimers[buffId] = def.kind === 'charge' ? 1 : def.duration;
        if (buffId === 'vampiric_parry') {
          this.rushPerfectCountSinceHeal = 0;
        }
      }
      if (this.refs.fx) {
        this.refs.fx.spawnPopup('習得心法', def.name, '#7c62e3');
      }
    }
    this.state = 'fighting';
    this.activeAttack = null;
    this.attackQueue = [];
    this.restTimerMs = 800;
    this.lastTs = performance.now();
    this.emitHud();
    this.emitStateChange();
    this.loop();
  };

  CombatGame.prototype.consumeBuffCharge = function (id) {
    if (this.mode !== 'endless' || !this.buffTimers || !(id in this.buffTimers)) return;
    delete this.buffTimers[id];
    this.rushBuffs = this.rushBuffs.filter(function (b) { return b !== id; });
  };

  CombatGame.prototype.getRushBuffOffers = function () {
    var pool = (YG.RUSH_BUFFS || []).filter(function (b) {
      return b.repeatable || this.rushBuffs.indexOf(b.id) === -1;
    }, this);
    if (pool.length < 3) {
      pool = (YG.RUSH_BUFFS || []).slice();
    }
    var copy = pool.slice();
    for (var i = copy.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, 3);
  };

  CombatGame.prototype.applyRushBuffAndContinue = function (buffId) {
    if (this.state !== 'rush_buff') return;
    if (buffId) {
      this.rushBuffs.push(buffId);
    }
    if (buffId === 'heal_up' && !this.modifiers.oneHp) {
      this.maxHp += 1;
      this.hp = Math.min(this.maxHp, this.hp + 2);
    } else if (!this.modifiers.oneHp && this.hp < this.maxHp) {
      this.hp += 1;
    }

    this.rushIndex += 1;
    this.stage = YG.getStage(this.rushStages[this.rushIndex]);
    this.clearDebuffs();
    this.phase = 1;
    this.posture = 0;
    this.postureMax = this.stage.postureMax;
    this.activeAttack = null;
    this.attackQueue = [];
    this.wasChainedAttack = false;
    this.restTimerMs = 680;
    this.lastPatternIdx = -1;

    YG.renderChibiBoss(this.refs.bossEl, this.stage.id, 'battle_boss_', { phase: 1 });
    YG.setBossState(this.refs.bossEl, 'idle');
    YG.setChibiState(this.refs.heroineEl, 'idle');

    this.state = 'intro';
    if (this.refs.fx) {
      this.refs.fx.setRainMode(this.stage.arenaTheme === 'jiangnan' ? 'light' : 'off');
      this.refs.fx.setTelegraph(null);
      this.refs.fx.spawnPopup('第 ' + (this.rushIndex + 1) + ' 陣・' + this.stage.bossName, this.stage.name, '#2e4a52');
    }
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

  CombatGame.prototype.handlePlayerHit = function (customMsg) {
    if (this.mode === 'practice') {
      this.combo = 0;
      this.counterBoost = false;
      this.missCount += 1;
      var atkStateP = (this.activeAttack && this.activeAttack.kick) ? this.activeAttack.kick : 'attack';
      YG.AudioFX.playHurt();
      YG.setChibiState(this.refs.heroineEl, 'hurt', 320);
      YG.setBossState(this.refs.bossEl, atkStateP, 320);
      if (this.callbacks.onPracticeTiming) {
        this.practiceStats.attempts += 1;
        this.practiceStats.lastDelta = null;
        this.practiceStats.lastLabel = customMsg || '未及反應';
        this.callbacks.onPracticeTiming(Object.assign({}, this.practiceStats));
      }
      if (this.refs.fx) {
        this.refs.fx.spawnHurtEffect();
        this.refs.fx.spawnPopup(customMsg || '失手受招', '不死木樁演練中', '#c9372c');
      }
      this.triggerArenaShake(false);
      this.emitHud();
      this.finishCurrentAttack();
      return;
    }

    if (this.mode === 'endless' && this.hasRushBuff('iron_shield')) {
      this.consumeBuffCharge('iron_shield');
      var shieldOutfit = YG.getOutfit(YG.State.get().equippedOutfit);
      var shieldAtkState = (this.activeAttack && this.activeAttack.kick) ? this.activeAttack.kick : 'attack';
      YG.AudioFX.playParry('good');
      YG.setChibiState(this.refs.heroineEl, 'parry', 300);
      YG.setBossState(this.refs.bossEl, shieldAtkState, 320);
      if (this.refs.fx) {
        this.refs.fx.spawnParryBurst('good', shieldOutfit);
        this.refs.fx.spawnPopup('護身真氣！', '抵擋失誤・連破保留', '#2e7d7b');
      }
      this.triggerArenaShake(false);
      this.emitHud();
      this.finishCurrentAttack();
      return;
    }

    this.hp = Math.max(0, this.hp - 1);
    this.combo = 0;
    this.counterBoost = false;
    this.endlessNoHitCount = 0;
    if (this.endlessChallenge) {
      this.endlessChallengeProgress = 0;
    }
    this.missCount += 1;
    this.posture = Math.max(0, this.posture - 8);

    var applyStun = Boolean(this.stage.stunOnHitPhase2 && this.phase === 2);
    if (applyStun) {
      this.stunMs = 1500;
      this.whiffLockUntil = performance.now() + 520;
      this.drunkMs = 3600;
      if (this.refs.arenaEl) {
        this.refs.arenaEl.classList.add('is-drunk', 'is-stunned');
      }
      if (this.refs.heroineEl) {
        this.refs.heroineEl.classList.add('is-stunned');
      }
      if (this.refs.fx) {
        this.refs.fx.setStunState(true);
      }
    } else if (this.stage.drunkOnHit && this.refs.arenaEl) {
      this.drunkMs = 3200;
      this.refs.arenaEl.classList.add('is-drunk');
    }

    var atkState = (this.activeAttack && this.activeAttack.kick) ? this.activeAttack.kick : 'attack';
    YG.AudioFX.playHurt();
    YG.setChibiState(this.refs.heroineEl, 'hurt', 450);
    YG.setBossState(this.refs.bossEl, atkState, 360);
    if (this.refs.fx) {
      this.refs.fx.spawnHurtEffect();
      var hitSub = applyStun ? '醉刀暈眩！' : (this.stage.drunkOnHit ? '酒氣微醺！' : '');
      this.refs.fx.spawnPopup(customMsg || '破防受創', hitSub, '#c9372c');
    }
    this.triggerArenaShake(true);
    this.emitHud();

    if (this.hp <= 0) {
      this.finishDefeat();
      return;
    }
    this.finishCurrentAttack();
    if (applyStun) {
      this.restTimerMs = Math.max(this.restTimerMs, 420);
    }
  };

  CombatGame.prototype.getWindows = function () {
    var extra = this.hasRushBuff('wide_window') ? 18 : 0;
    return {
      perfectWin: (this.modifiers.strict ? 60 : 95) + extra,
      goodWin: (this.modifiers.strict ? 120 : 185) + extra,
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
      var boostMult = boosted ? 1.35 : 1;
      var mult = (atk.type === 'red' ? 1.35 : 1.15) * boostMult;
      this.posture = Math.min(this.postureMax, this.posture + atk.postureGain * mult);
      this.score += Math.round((150 + this.combo * 25) * (atk.type === 'normal' ? 1 : 1.35) * (boosted ? 1.2 : 1));
      if (boosted) {
        this.emitCombatEvent('boosted_parry', { stageId: this.stage.id });
      }
      var perfTiming = this.recordPracticeTiming(delta, '完美卸勢');

      YG.AudioFX.playParry('perfect');
      YG.setChibiState(this.refs.heroineEl, 'slash', 320);
      YG.setBossState(this.refs.bossEl, 'staggered', 360);
      if (this.refs.fx) {
        this.refs.fx.spawnParryBurst('perfect', outfit);
        var perfSub = perfTiming
          ? perfTiming
          : boosted
            ? (this.combo > 1 ? this.combo + ' 連破・順勢破勢！' : '順勢破勢！')
            : (this.combo > 1 ? this.combo + ' 連破' : '');
        this.refs.fx.spawnPopup('完美卸勢', perfSub, '#c9881c');
      }
      this.triggerArenaShake(false);
      this.recordRushPerfectProgress();
      this.emitHud();
      if (this.mode === 'endless') {
        this.handleEndlessDefense(true);
      } else if (this.mode === 'practice') {
        this.finishCurrentAttack();
      } else {
        this.checkPostureBreak();
      }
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
      var goodBoostMult = goodBoosted ? 1.35 : 1;
      this.posture = Math.min(this.postureMax, this.posture + atk.postureGain * 0.78 * goodBoostMult);
      this.score += 90 + this.combo * 15;
      if (goodBoosted) {
        this.emitCombatEvent('boosted_parry', { stageId: this.stage.id });
      }
      var goodTiming = this.recordPracticeTiming(delta, '卸勢');

      YG.AudioFX.playParry('good');
      YG.setChibiState(this.refs.heroineEl, 'parry', 260);
      YG.setBossState(this.refs.bossEl, 'staggered', 260);
      if (this.refs.fx) {
        this.refs.fx.spawnParryBurst('good', outfit);
        this.refs.fx.spawnPopup('卸勢', goodTiming || (goodBoosted ? '順勢破勢！' : ''), '#2e4a52');
      }
      this.emitHud();
      if (this.mode === 'endless') {
        this.handleEndlessDefense();
      } else if (this.mode === 'practice') {
        this.finishCurrentAttack();
      } else {
        this.checkPostureBreak();
      }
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
        var hasRescueCounter = this.hasRushBuff('rescue_counter');
        if (hasRescueCounter) {
          this.consumeBuffCharge('rescue_counter');
        }
        if (hasRescueCounter) {
          this.combo += 1;
          this.maxCombo = Math.max(this.maxCombo, this.combo);
          if (this.mode !== 'endless') {
            this.posture = Math.min(this.postureMax, this.posture + this.postureMax * 0.18);
          }
        } else {
          this.combo = 0; // survival only: resets combo, zero posture gain
        }
        this.emitCombatEvent('rescue_success', { stageId: this.stage.id });
        var rescueTiming = this.recordPracticeTiming(rescueDelta, '千鈞險避');

        YG.AudioFX.playDodge('perfect');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 380);
        YG.setBossState(this.refs.bossEl, 'attack', 320);
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup(
            hasRescueCounter ? '險中求勝！' : '千鈞險避！',
            rescueTiming || (hasRescueCounter ? '連破保留・反破架勢' : '化險為夷・連破歸零'),
            '#1f8f8c'
          );
        }
        this.emitHud();
        if (hasRescueCounter && this.mode !== 'endless') {
          this.checkPostureBreak();
        } else {
          this.finishCurrentAttack();
        }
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
        var goldPerfTiming = this.recordPracticeTiming(delta, '極限閃避');

        YG.AudioFX.playDodge('perfect');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 380);
        if (atk.kick) {
          YG.setBossState(this.refs.bossEl, atk.kick, 320);
        }
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup('極限閃避！', goldPerfTiming || '下擊卸勢破勢↑', '#1f8f8c');
        }
        this.recordRushPerfectProgress();
        this.emitHud();
        if (this.mode === 'endless') {
          this.handleEndlessDefense(true);
        } else {
          this.finishCurrentAttack();
        }
      } else if (absDelta <= win.goodWin + 15) {
        atk.resolved = true;
        this.lastSuccessDefenseTs = now;
        this.hitStopMs = 35;
        this.msSinceGoodDefense = 0;
        this.combo += 1;
        this.maxCombo = Math.max(this.maxCombo, this.combo);
        this.goodCount += 1;
        this.score += 110 + this.combo * 15;
        var goldGoodTiming = this.recordPracticeTiming(delta, '閃身避過');

        YG.AudioFX.playDodge('good');
        YG.setChibiState(this.refs.heroineEl, 'dodge', 320);
        if (atk.kick) {
          YG.setBossState(this.refs.bossEl, atk.kick, 300);
        }
        if (this.refs.fx) {
          this.refs.fx.spawnDodgeBurst(outfit);
          this.refs.fx.spawnPopup('閃身避過', goldGoodTiming, '#2e7d7b');
        }
        this.emitHud();
        if (this.mode === 'endless') {
          this.handleEndlessDefense();
        } else {
          this.finishCurrentAttack();
        }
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
      var normDodgeTiming = this.recordPracticeTiming(delta, '身法閃避');

      YG.AudioFX.playDodge('good');
      YG.setChibiState(this.refs.heroineEl, 'dodge', 300);
      if (atk.kick) {
        YG.setBossState(this.refs.bossEl, atk.kick, 300);
      }
      if (this.refs.fx) {
        this.refs.fx.spawnDodgeBurst(outfit);
        this.refs.fx.spawnPopup('身法閃避', normDodgeTiming, '#2e4a52');
      }
      this.emitHud();
      if (this.mode === 'endless') {
        this.handleEndlessDefense();
      } else {
        this.finishCurrentAttack();
      }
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
          self.stage.id === 'stage1'
            ? '同門助陣・鐵衣雙師躍入'
            : self.stage.id === 'stage2'
              ? '醉刀客仰頭狂飲！'
              : self.stage.id === 'stage4'
                ? '心魔碎裂・金尊現世'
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
        if (self.stage.id === 'stage1') {
          YG.renderChibiBoss(self.refs.bossEl, 'stage1', 'battle_boss_', { phase: 2 });
        }
        if (self.stage.id === 'stage2') {
          if (self.refs.arenaEl) self.refs.arenaEl.classList.add('is-drunk-phase2');
          YG.renderChibiBoss(self.refs.bossEl, 'stage2', 'battle_boss_', { phase: 2 });
        }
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
          YG.renderChibiBoss(self.refs.bossEl, 'stage4', 'battle_boss_', { phase: 2 });
        }
        if (self.refs.fx) {
          self.refs.fx.spawnPhaseTransition();
          var p2Title =
            self.stage.id === 'stage1'
              ? '二階・鐵衣雙師！'
              : self.stage.id === 'stage2'
                ? '二階・飲醉狂刀！'
                : self.stage.id === 'stage4'
                  ? '二階・無相金尊！'
                  : self.stage.id === 'stage_jiangnan'
                    ? '二階・煙雨疾影！'
                    : '二階段・玉門狂暴！';
          var p2Sub =
            self.stage.id === 'stage1'
              ? '時間差夾擊・雙師合擊'
              : self.stage.id === 'stage2'
                ? '每擊皆附暈眩效果'
                : self.stage.id === 'stage4'
                  ? '破鏡本相・萬象歸一'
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

    if (this.mode === 'rush' && this.rushIndex < this.rushStages.length - 1) {
      this.setTimer(function () {
        self.state = 'rush_buff';
        self.clearDebuffs();
        if (self.rafId) {
          global.cancelAnimationFrame(self.rafId);
          self.rafId = 0;
        }
        YG.AudioFX.playVictory();
        self.emitStateChange();
        if (self.callbacks.onRushBuffOffer) {
          self.callbacks.onRushBuffOffer({
            options: self.getRushBuffOffers(),
            defeatedCount: self.rushIndex + 1,
            totalStages: self.rushStages.length,
            defeatedStage: self.stage,
            nextStage: YG.getStage(self.rushStages[self.rushIndex + 1])
          });
        }
      }, 900);
      return;
    }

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
    YG.AudioFX.playVictory();
    YG.setChibiState(this.refs.heroineEl, 'victory', 1800);
    this.emitStateChange();

    if (this.mode === 'rush') {
      var rushInfo = YG.State.recordRushResult(this.rushStages.length, this.rushStages.length, this.score, true, mult);
      this.emitCombatEvent('rush_victory', {
        totalStages: this.rushStages.length,
        oneHp: this.modifiers.oneHp
      });
      if (this.callbacks.onVictory) {
        this.callbacks.onVictory({
          mode: 'rush',
          stage: this.stage,
          grade: grade,
          score: this.score,
          maxCombo: this.maxCombo,
          perfectCount: this.perfectCount,
          goodCount: this.goodCount,
          missCount: this.missCount,
          hpLeft: this.hp,
          rewardInfo: rushInfo
        });
      }
      return;
    }

    var rewardInfo = YG.State.recordStageClear(this.stage.id, this.score, grade, mult);
    this.emitCombatEvent('stage_victory', {
      stageId: this.stage.id,
      hpLeft: this.hp,
      maxHp: this.maxHp,
      missCount: this.missCount,
      oneHp: this.modifiers.oneHp
    });

    if (this.callbacks.onVictory) {
      this.callbacks.onVictory({
        mode: 'classic',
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
    var mult = this.getRewardMultiplier();
    this.clearDebuffs();
    if (this.refs.fx) this.refs.fx.setTelegraph(null);
    if (this.rafId) {
      global.cancelAnimationFrame(this.rafId);
      this.rafId = 0;
    }

    if (this.mode === 'endless') {
      var endlessInfo = YG.State.recordEndlessResult(this.maxCombo, this.endlessDefenses, this.score);
      this.emitCombatEvent('endless_finish', {
        maxCombo: this.maxCombo,
        totalDefenses: this.endlessDefenses
      });
      this.state = 'victory';
      this.emitStateChange();
      if (this.callbacks.onEndlessFinish) {
        this.callbacks.onEndlessFinish({
          mode: 'endless',
          score: this.score,
          maxCombo: this.maxCombo,
          perfectCount: this.perfectCount,
          bossesDefeated: this.endlessBossesDefeated,
          totalDefenses: this.endlessDefenses,
          rewardInfo: endlessInfo
        });
      }
      return;
    }

    var rushDefeatReward = this.mode === 'rush'
      ? YG.State.recordRushResult(this.rushIndex, this.rushStages.length, this.score, false, mult)
      : null;

    this.emitStateChange();
    if (this.callbacks.onDefeat) {
      this.callbacks.onDefeat({
        mode: this.mode,
        stage: this.stage,
        score: this.score,
        maxCombo: this.maxCombo,
        rewardInfo: rushDefeatReward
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
