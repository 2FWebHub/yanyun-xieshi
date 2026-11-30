(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function UIController() {
    this.activeTab = 'battle';
    this.previewOutfitId = 'qinghe';
    this.isSynthesizing = false;
    this.isTrialActive = false;

    this.battleFx = null;
    this.wardrobeFx = null;
    this.ritualFx = null;
    this.combat = null;
  }

  UIController.prototype.init = function () {
    this.cacheDom();
    this.bindEvents();

    var snap = YG.State.load();
    this.previewOutfitId = snap.equippedOutfit;

    // Initialize Canvas VFX engines
    this.battleFx = new YG.StageFX(this.dom.battleCanvas, {
      mode: 'battle',
      outfitId: snap.equippedOutfit
    });
    this.battleFx.start();

    this.wardrobeFx = new YG.StageFX(this.dom.wardrobeCanvas, {
      mode: 'wardrobe',
      outfitId: this.previewOutfitId
    });

    this.ritualFx = new YG.RitualFX(this.dom.ritualCanvas);
    this.ritualFx.setPreviewCount(snap.niaoniao);

    // Initialize Combat engine
    var self = this;
    this.combat = new YG.CombatGame(
      {
        arenaEl: this.dom.arena,
        heroineEl: this.dom.battleHeroine,
        bossEl: this.dom.battleBoss,
        fx: this.battleFx
      },
      {
        onHud: function (hud) {
          self.renderCombatHud(hud);
        },
        onStateChange: function (state, stage) {
          self.renderCombatOverlay(state, stage);
        },
        onVictory: function (summary) {
          self.renderVictoryOverlay(summary);
        },
        onRushBuffOffer: function (offerData) {
          self.renderRushBuffOffer(offerData);
        },
        onEndlessFinish: function (summary) {
          self.renderEndlessFinish(summary);
        },
        onPracticeTiming: function (stats) {
          self.renderPracticeTiming(stats);
        },
        onCombatEvent: function (eventName, payload) {
          self.handleCombatAchievementEvent(eventName, payload);
        },
        onDefeat: function (summary) {
          self.renderDefeatOverlay(summary);
        }
      }
    );

    // Subscribe to state updates
    YG.State.subscribe(function (nextSnap) {
      self.syncFromState(nextSnap);
    });

    this.combat.setStage('stage1');
    this.renderPracticeDrillBar();
    this.updateModeVisibility();
    this.syncFromState(snap);
    this.renderStageSelector(snap);
  };

  UIController.prototype.cacheDom = function () {
    this.dom = {
      navTabs: document.querySelectorAll('.nav-tab'),
      tabPanels: document.querySelectorAll('.tab-panel'),
      toastBanner: document.getElementById('toast-banner'),
      navRitualDot: document.getElementById('nav-ritual-dot'),
      navWardrobeDot: document.getElementById('nav-wardrobe-dot'),
      navAchieveDot: document.getElementById('nav-achieve-dot'),

      pillNiaoniao: document.getElementById('pill-niaoniao'),
      hudNiaoniao: document.getElementById('hud-niaoniao'),
      hudBayinqiao: document.getElementById('hud-bayinqiao'),
      soundToggleBtn: document.getElementById('sound-toggle-btn'),
      soundToggleLabel: document.getElementById('sound-toggle-label'),

      modePills: document.querySelectorAll('.mode-pill'),
      practiceDrillBar: document.getElementById('practice-drill-bar'),
      practiceTimingHud: document.getElementById('practice-timing-hud'),
      practiceTimingText: document.getElementById('practice-timing-text'),
      practiceStopBtn: document.getElementById('practice-stop-btn'),
      stageSelector: document.getElementById('stage-selector'),
      battlePlayerTitle: document.getElementById('battle-player-title'),
      battlePlayerOutfitName: document.getElementById('battle-player-outfit-name'),
      hudCombo: document.getElementById('hud-combo'),
      hudHearts: document.getElementById('hud-hearts'),
      hudStatusTags: document.getElementById('hud-status-tags'),
      hudScore: document.getElementById('hud-score'),
      hudBossTitle: document.getElementById('hud-boss-title'),
      hudBossName: document.getElementById('hud-boss-name'),
      hudPostureFill: document.getElementById('hud-posture-fill'),
      hudPostureNum: document.getElementById('hud-posture-num'),

      arena: document.getElementById('battle-arena'),
      battleHeroine: document.getElementById('battle-heroine'),
      battleBoss: document.getElementById('battle-boss'),
      battleCanvas: document.getElementById('battle-fx-canvas'),
      battleOverlay: document.getElementById('battle-overlay'),

      overlayIdle: document.getElementById('overlay-idle'),
      overlayStageBadge: document.getElementById('overlay-stage-badge'),
      overlayBossTitle: document.getElementById('overlay-boss-title'),
      overlayStageDesc: document.getElementById('overlay-stage-desc'),
      modifierPanel: document.getElementById('modifier-panel'),
      startBattleBtn: document.getElementById('start-battle-btn'),

      overlayRushBuff: document.getElementById('overlay-rush-buff'),
      rushBuffProgress: document.getElementById('rush-buff-progress'),
      rushBuffDesc: document.getElementById('rush-buff-desc'),
      rushBuffGrid: document.getElementById('rush-buff-grid'),

      overlayVictory: document.getElementById('overlay-victory'),
      victoryGrade: document.getElementById('victory-grade'),
      victoryTitle: document.getElementById('victory-title'),
      vicScoreLabel: document.getElementById('vic-score-label'),
      vicComboLabel: document.getElementById('vic-combo-label'),
      vicPerfectLabel: document.getElementById('vic-perfect-label'),
      vicScore: document.getElementById('vic-score'),
      vicCombo: document.getElementById('vic-combo'),
      vicPerfect: document.getElementById('vic-perfect'),
      vicReward: document.getElementById('vic-reward'),
      vicRewardDetail: document.getElementById('vic-reward-detail'),
      retryVictoryBtn: document.getElementById('retry-victory-btn'),
      gotoRitualBtn: document.getElementById('goto-ritual-btn'),
      gotoWardrobeBtn: document.getElementById('goto-wardrobe-btn'),

      overlayDefeat: document.getElementById('overlay-defeat'),
      defeatDesc: document.getElementById('defeat-desc'),
      retryDefeatBtn: document.getElementById('retry-defeat-btn'),

      // Achievements
      achCountVal: document.getElementById('ach-count-val'),
      achEquippedTitle: document.getElementById('ach-equipped-title'),
      achEndlessBest: document.getElementById('ach-endless-best'),
      achievementsGrid: document.getElementById('achievements-grid'),

      parryBtn: document.getElementById('parry-btn'),
      parryBtnLabel: document.getElementById('parry-btn-label'),
      dodgeBtn: document.getElementById('dodge-btn'),
      dodgeBtnLabel: document.getElementById('dodge-btn-label'),
      modChips: document.querySelectorAll('.mod-chip'),
      modifierMultBadge: document.getElementById('modifier-mult-badge'),

      // Ritual
      ritualCanvas: document.getElementById('ritual-canvas'),
      ritualSlots: document.getElementById('ritual-slots'),
      ritualNiaoniaoCount: document.getElementById('ritual-niaoniao-count'),
      ritualBayinqiaoCount: document.getElementById('ritual-bayinqiao-count'),
      trialStartBtn: document.getElementById('trial-start-btn'),
      trialHudBar: document.getElementById('trial-hud-bar'),
      trialStrikeBtn: document.getElementById('trial-strike-btn'),
      synthesizeBtn: document.getElementById('synthesize-btn'),
      ritualStatusMsg: document.getElementById('ritual-status-msg'),
      resetProgressBtn: document.getElementById('reset-progress-btn'),

      // Wardrobe
      wardrobeStage: document.getElementById('wardrobe-stage'),
      wardrobePrevBtn: document.getElementById('wardrobe-prev-btn'),
      wardrobeNextBtn: document.getElementById('wardrobe-next-btn'),
      wardrobeIndexBadge: document.getElementById('wardrobe-index-badge'),
      wardrobeCanvas: document.getElementById('wardrobe-fx-canvas'),
      wardrobeHeroine: document.getElementById('wardrobe-heroine'),
      btnDemoSlash: document.getElementById('btn-demo-slash'),
      btnDemoParry: document.getElementById('btn-demo-parry'),
      btnDemoTwirl: document.getElementById('btn-demo-twirl'),
      btnToggleHat: document.getElementById('btn-toggle-hat'),
      wardrobePreviewTag: document.getElementById('wardrobe-preview-tag'),
      wardrobePreviewName: document.getElementById('wardrobe-preview-name'),
      wardrobePreviewWeapon: document.getElementById('wardrobe-preview-weapon'),
      wardrobePreviewLore: document.getElementById('wardrobe-preview-lore'),
      wardrobeActionBtn: document.getElementById('wardrobe-action-btn'),
      wardrobeBayinVal: document.getElementById('wardrobe-bayin-val'),
      wardrobeGrid: document.getElementById('wardrobe-grid')
    };
  };

  UIController.prototype.bindEvents = function () {
    var self = this;

    this.dom.navTabs.forEach(function (tabBtn) {
      tabBtn.addEventListener('click', function () {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        self.switchTab(tabBtn.dataset.tab);
      });
    });

    if (this.dom.modePills) {
      this.dom.modePills.forEach(function (pill) {
        pill.addEventListener('click', function () {
          YG.AudioFX.unlock();
          YG.AudioFX.playUiClick();
          self.combat.setMode(pill.dataset.mode);
          self.updateModeVisibility();
          self.renderStageSelector(YG.State.get());
        });
      });
    }

    if (this.dom.practiceStopBtn) {
      this.dom.practiceStopBtn.addEventListener('pointerdown', function (e) {
        e.stopPropagation();
      });
      this.dom.practiceStopBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        self.combat.stop();
      });
    }

    this.dom.soundToggleBtn.addEventListener('click', function () {
      var cur = YG.State.get().soundEnabled;
      YG.State.setSoundEnabled(!cur);
      if (!cur) {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
      }
    });

    this.dom.startBattleBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      YG.AudioFX.unlock();
      YG.AudioFX.playUiClick();
      self.combat.startMatch();
    });

    this.dom.retryVictoryBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      YG.AudioFX.unlock();
      YG.AudioFX.playUiClick();
      self.combat.startMatch();
    });

    this.dom.retryDefeatBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      YG.AudioFX.unlock();
      YG.AudioFX.playUiClick();
      self.combat.startMatch();
    });

    this.dom.gotoRitualBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      YG.AudioFX.playUiClick();
      self.switchTab('ritual');
    });

    this.dom.gotoWardrobeBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      YG.AudioFX.playUiClick();
      self.switchTab('wardrobe');
    });

    // Parry & Dodge triggers
    this.dom.parryBtn.addEventListener('pointerdown', function (e) {
      e.preventDefault();
      YG.AudioFX.unlock();
      self.combat.parry();
    });

    if (this.dom.dodgeBtn) {
      this.dom.dodgeBtn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        YG.AudioFX.unlock();
        self.combat.dodge();
      });
    }

    // Challenge modifier toggles
    this.dom.modChips.forEach(function (chip) {
      chip.addEventListener('click', function (e) {
        e.stopPropagation();
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        chip.classList.toggle('is-active');
        var mods = { noRing: false, strict: false, oneHp: false };
        self.dom.modChips.forEach(function (c) {
          if (c.classList.contains('is-active')) {
            mods[c.dataset.mod] = true;
          }
        });
        self.combat.setModifiers(mods);
        if (self.dom.modifierMultBadge) {
          var mult = self.combat.getRewardMultiplier();
          self.dom.modifierMultBadge.textContent = '獎勵倍率：×' + mult.toFixed(1);
          self.dom.modifierMultBadge.classList.toggle('is-boosted', mult > 1);
        }
      });
    });

    this.dom.arena.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.practice-timing-hud')) return;
      if (e.target.closest('.arena-overlay') && self.dom.battleOverlay.classList.contains('is-visible')) {
        return;
      }
      YG.AudioFX.unlock();
      self.combat.parry();
    });

    // Keyboard shortcuts (battle + ritual trial)
    global.addEventListener('keydown', function (e) {
      if (e.repeat) return;
      if (self.activeTab === 'battle') {
        if (e.code === 'Space' || e.code === 'KeyJ' || e.code === 'Enter') {
          if (self.combat.state === 'fighting' || self.combat.state === 'execute_ready' || self.combat.state === 'clash') {
            e.preventDefault();
            YG.AudioFX.unlock();
            self.combat.parry();
          }
        } else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') {
          if (self.combat.state === 'fighting' || self.combat.state === 'execute_ready' || self.combat.state === 'clash') {
            e.preventDefault();
            YG.AudioFX.unlock();
            self.combat.dodge();
          }
        }
      } else if (self.activeTab === 'ritual' && self.isTrialActive) {
        if (e.code === 'Space' || e.code === 'Enter' || e.code === 'KeyJ') {
          e.preventDefault();
          YG.AudioFX.unlock();
          self.ritualFx.strikeTrial();
        }
      }
    });

    // Ritual events
    if (this.dom.trialStartBtn) {
      this.dom.trialStartBtn.addEventListener('click', function () {
        self.handleStartTrial();
      });
    }

    if (this.dom.trialStrikeBtn) {
      this.dom.trialStrikeBtn.addEventListener('pointerdown', function (e) {
        e.preventDefault();
        if (!self.isTrialActive) return;
        YG.AudioFX.unlock();
        self.ritualFx.strikeTrial();
      });
    }

    this.dom.ritualCanvas.addEventListener('pointerdown', function (e) {
      if (!self.isTrialActive) return;
      e.preventDefault();
      YG.AudioFX.unlock();
      self.ritualFx.strikeTrial();
    });

    this.dom.synthesizeBtn.addEventListener('click', function () {
      self.handleSynthesize();
    });

    this.dom.resetProgressBtn.addEventListener('click', function () {
      YG.AudioFX.playUiClick();
      var snap = YG.State.resetProgress();
      self.previewOutfitId = snap.equippedOutfit;
      self.ritualFx.resetToIdle(0);
      if (self.combat && self.combat.stage.isHiddenBoss) {
        self.combat.setStage('stage1');
        self.renderStageSelector(YG.State.get());
      }
      self.dom.ritualStatusMsg.textContent = '進度已重設回初始狀態。';
    });

    // Wardrobe showcase pose actions
    this.dom.btnDemoSlash.addEventListener('click', function () {
      YG.AudioFX.unlock();
      YG.AudioFX.playSwordSlash('strong');
      YG.setChibiState(self.dom.wardrobeHeroine, 'slash', 360);
      self.wardrobeFx.spawnShowcaseSlash(YG.getOutfit(self.previewOutfitId));
    });

    this.dom.btnDemoParry.addEventListener('click', function () {
      YG.AudioFX.unlock();
      YG.AudioFX.playParry('good');
      YG.setChibiState(self.dom.wardrobeHeroine, 'parry', 420);
    });

    this.dom.btnDemoTwirl.addEventListener('click', function () {
      YG.AudioFX.unlock();
      YG.AudioFX.playEquip();
      YG.setChibiState(self.dom.wardrobeHeroine, 'twirl', 740);
    });

    this.dom.btnToggleHat.addEventListener('click', function () {
      YG.AudioFX.unlock();
      YG.AudioFX.playUiClick();
      YG.State.toggleHat();
    });

    this.dom.wardrobeActionBtn.addEventListener('click', function () {
      self.handleWardrobeAction();
    });

    if (this.dom.wardrobePrevBtn) {
      this.dom.wardrobePrevBtn.addEventListener('click', function () {
        self.stepWardrobeOutfit(-1);
      });
    }

    if (this.dom.wardrobeNextBtn) {
      this.dom.wardrobeNextBtn.addEventListener('click', function () {
        self.stepWardrobeOutfit(1);
      });
    }

    if (this.dom.wardrobeStage) {
      var swipeStartX = 0;
      var swipeStartY = 0;
      var swipeActive = false;

      this.dom.wardrobeStage.addEventListener('touchstart', function (e) {
        if (!e.touches || e.touches.length !== 1) return;
        if (e.target && e.target.closest && e.target.closest('button')) return;
        swipeStartX = e.touches[0].clientX;
        swipeStartY = e.touches[0].clientY;
        swipeActive = true;
      }, { passive: true });

      this.dom.wardrobeStage.addEventListener('touchend', function (e) {
        if (!swipeActive) return;
        swipeActive = false;
        if (!e.changedTouches || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - swipeStartX;
        var dy = e.changedTouches[0].clientY - swipeStartY;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          self.stepWardrobeOutfit(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    global.addEventListener('resize', function () {
      if (self.battleFx) self.battleFx.resize();
      if (self.wardrobeFx) self.wardrobeFx.resize();
      if (self.ritualFx) self.ritualFx.resize();
    });
  };

  UIController.prototype.switchTab = function (tabName) {
    if (this.activeTab === tabName) return;

    // Pause combat or cancel trial if leaving tab mid-action
    if (this.activeTab === 'battle' && tabName !== 'battle') {
      this.combat.stop();
    }
    if (this.activeTab === 'ritual' && tabName !== 'ritual' && this.isTrialActive) {
      this.isTrialActive = false;
      this.ritualFx.cancelTrial(YG.State.get().niaoniao);
      this.hideTrialControls();
    }

    this.activeTab = tabName;

    this.dom.navTabs.forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.tab === tabName);
    });

    this.dom.tabPanels.forEach(function (panel) {
      var match = panel.id === 'tab-' + tabName;
      panel.hidden = !match;
      panel.classList.toggle('is-active', match);
    });

    if (tabName === 'battle') {
      this.wardrobeFx.stop();
      this.ritualFx.stop();
      this.battleFx.resize();
      this.battleFx.start();
    } else if (tabName === 'ritual') {
      this.battleFx.stop();
      this.wardrobeFx.stop();
      this.ritualFx.resize();
      if (!this.isSynthesizing) {
        this.ritualFx.resetToIdle(YG.State.get().niaoniao);
      }
      this.ritualFx.start();
    } else if (tabName === 'wardrobe') {
      this.battleFx.stop();
      this.ritualFx.stop();
      this.wardrobeFx.resize();
      this.wardrobeFx.start();
      this.renderWardrobe(YG.State.get());
    } else if (tabName === 'achievements') {
      this.battleFx.stop();
      this.wardrobeFx.stop();
      this.ritualFx.stop();
      this.renderAchievements(YG.State.get());
    }
  };

  UIController.prototype.updateModeVisibility = function () {
    var mode = this.combat ? this.combat.mode : 'classic';
    if (this.dom.modePills) {
      this.dom.modePills.forEach(function (pill) {
        pill.classList.toggle('is-active', pill.dataset.mode === mode);
      });
    }
    if (this.dom.stageSelector) {
      this.dom.stageSelector.hidden = mode !== 'classic';
    }
    if (this.dom.practiceDrillBar) {
      this.dom.practiceDrillBar.hidden = mode !== 'practice';
    }
  };

  UIController.prototype.renderPracticeDrillBar = function () {
    var bar = this.dom.practiceDrillBar;
    if (!bar || !YG.PRACTICE_DRILLS) return;
    var self = this;
    var curDrill = this.combat ? this.combat.practiceDrill : 'mixed';
    bar.innerHTML = YG.PRACTICE_DRILLS.map(function (d) {
      return '<button type="button" class="drill-chip' + (d.id === curDrill ? ' is-active' : '') + '" data-drill="' + d.id + '" title="' + d.desc + '">' + d.name + '</button>';
    }).join('');
    bar.querySelectorAll('.drill-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        self.combat.setPracticeDrill(btn.dataset.drill);
        self.renderPracticeDrillBar();
      });
    });
  };

  UIController.prototype.renderPracticeTiming = function (stats) {
    if (!this.dom.practiceTimingText) return;
    var avg = stats.attempts > 0 ? Math.round(stats.totalAbsMs / stats.attempts) : 0;
    var deltaStr = stats.lastDelta === null
      ? stats.lastLabel
      : (stats.lastDelta === 0
        ? '±0ms 完全同步！'
        : stats.lastDelta < 0
          ? '偏早 ' + Math.abs(stats.lastDelta) + 'ms'
          : '偏晚 +' + stats.lastDelta + 'ms');
    this.dom.practiceTimingText.textContent =
      (stats.lastLabel ? stats.lastLabel + '：' : '') + deltaStr + ' ｜ 平均誤差 ' + avg + 'ms（' + stats.attempts + ' 回）';
  };

  UIController.prototype.syncFromState = function (snap) {
    this.dom.hudNiaoniao.textContent = String(snap.niaoniao);
    this.dom.hudBayinqiao.textContent = String(snap.bayinqiao);
    this.dom.pillNiaoniao.classList.toggle('is-ready', snap.niaoniao >= YG.SYNTH_COST);
    this.dom.soundToggleLabel.textContent = snap.soundEnabled ? '音律：開' : '音律：關';

    var canSynth = snap.niaoniao >= YG.SYNTH_COST;
    var lowestLockedCost = Infinity;
    YG.OUTFITS.forEach(function (o) {
      if (snap.unlockedOutfits.indexOf(o.id) === -1 && o.cost < lowestLockedCost) {
        lowestLockedCost = o.cost;
      }
    });
    this.dom.navRitualDot.hidden = !canSynth;
    this.dom.navWardrobeDot.hidden = !(snap.bayinqiao >= lowestLockedCost);
    var hasUnclaimedAch = (snap.unlockedAchievements || []).some(function (id) {
      return (snap.claimedAchievements || []).indexOf(id) === -1;
    });
    if (this.dom.navAchieveDot) {
      this.dom.navAchieveDot.hidden = !hasUnclaimedAch;
    }

    // Update Battle Heroine, Title & FX
    var equipped = YG.getOutfit(snap.equippedOutfit);
    this.dom.battlePlayerOutfitName.textContent = '少東家・' + equipped.name;
    if (this.dom.battlePlayerTitle) {
      var titleLabel = snap.equippedTitle && YG.getTitleLabel ? YG.getTitleLabel(snap.equippedTitle) : '';
      this.dom.battlePlayerTitle.textContent = titleLabel ? '【' + titleLabel + '】' : '';
      this.dom.battlePlayerTitle.hidden = !titleLabel;
    }
    YG.renderChibiHeroine(this.dom.battleHeroine, equipped.id, {
      idPrefix: 'battle_hero_',
      hatEnabled: snap.hatEnabled
    });
    if (this.combat && this.combat.stage && this.combat.stage.id === 'stage4' && this.combat.phase === 1 && this.combat.state === 'idle') {
      YG.renderChibiBoss(this.dom.battleBoss, 'stage4', 'battle_boss_', {
        phase: 1,
        outfitId: equipped.id,
        hatEnabled: snap.hatEnabled
      });
    }
    if (this.battleFx) {
      this.battleFx.setOutfit(equipped.id);
    }

    // Update Stage selector cleared tags
    this.renderStageSelector(snap);

    // Update Ritual view
    this.renderRitualView(snap);

    // Update Wardrobe view
    this.renderWardrobe(snap);

    // Update Achievements view
    this.renderAchievements(snap);
  };

  UIController.prototype.showToast = function (msg) {
    if (!this.dom.toastBanner) return;
    var el = this.dom.toastBanner;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 4500);
  };

  UIController.prototype.renderStageSelector = function (snap) {
    var self = this;
    var curStageId = this.combat ? this.combat.stage.id : 'stage1';
    this.dom.stageSelector.innerHTML = YG.STAGES.map(function (st) {
      var locked = Boolean(st.isHiddenBoss && YG.State.isHiddenBossUnlocked && !YG.State.isHiddenBossUnlocked(snap));
      var active = !locked && st.id === curStageId;
      var cleared = snap.clearedStages.indexOf(st.id) !== -1;
      var stars = '★'.repeat(st.stars) + '☆'.repeat(Math.max(0, 3 - st.stars));

      if (locked) {
        return [
          '<button type="button" class="stage-pill is-hidden-locked" data-stage-id="' + st.id + '" data-locked="true">',
          '  <div>',
          '    <div class="stage-pill-title">？？？・隱藏宗師</div>',
          '    <div class="stage-pill-sub">機緣未至・封印猶存</div>',
          '  </div>',
          '  <div class="stage-pill-meta">',
          '    <span class="stage-stars">★★★★</span>',
          '    <span class="stage-clear-tag">尚未解封</span>',
          '  </div>',
          '</button>'
        ].join('');
      }

      return [
        '<button type="button" class="stage-pill' + (st.isHiddenBoss ? ' is-hidden-boss' : '') + (active ? ' is-active' : '') + '" data-stage-id="' + st.id + '">',
        '  <div>',
        '    <div class="stage-pill-title">' + st.name + '・' + st.bossName + '</div>',
        '    <div class="stage-pill-sub">通關獎勵 +' + st.baseReward + ' 裊裊之音' + (cleared ? '' : '（首通 +' + st.firstClearBonus + '）') + '</div>',
        '  </div>',
        '  <div class="stage-pill-meta">',
        '    <span class="stage-stars">' + stars + '</span>',
        cleared ? '<span class="stage-clear-tag">已首通</span>' : '<span class="stage-clear-tag">' + (st.isHiddenBoss ? '隱藏降臨' : '未首通') + '</span>',
        '  </div>',
        '</button>'
      ].join('');
    }).join('');

    this.dom.stageSelector.querySelectorAll('.stage-pill').forEach(function (btn) {
      btn.addEventListener('click', function () {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        if (btn.dataset.locked === 'true') {
          self.showToast('太虛心鏡封印猶存，似乎仍欠缺某種稀世機緣…');
          return;
        }
        self.combat.setStage(btn.dataset.stageId);
        self.renderStageSelector(YG.State.get());
      });
    });
  };

  UIController.prototype.renderCombatHud = function (hud) {
    this.dom.hudScore.textContent = String(hud.score);
    var isP2 = hud.phase === 2 && hud.stage.phase2BossName;
    this.dom.hudBossName.textContent = isP2 ? hud.stage.phase2BossName : hud.stage.bossName;
    this.dom.hudBossTitle.textContent = isP2 ? hud.stage.phase2BossTitle : hud.stage.bossTitle;
    this.dom.arena.dataset.arena = hud.stage.arenaTheme;

    if (hud.combo > 1) {
      this.dom.hudCombo.hidden = false;
      this.dom.hudCombo.textContent = hud.combo + ' 連破';
    } else {
      this.dom.hudCombo.hidden = true;
    }

    var heartsHtml = [];
    for (var i = 0; i < hud.maxHp; i++) {
      heartsHtml.push('<span class="heart-pip' + (i >= hud.hp ? ' is-empty' : '') + '"></span>');
    }
    this.dom.hudHearts.innerHTML = heartsHtml.join('');

    if (this.dom.hudStatusTags) {
      var tags = hud.tags || [];
      this.dom.hudStatusTags.innerHTML = tags.map(function (t) {
        return '<span class="status-pill ' + t.cls + '">' + t.text + '</span>';
      }).join('');
    }

    var pct = Math.min(100, Math.round((hud.posture / hud.postureMax) * 100));
    this.dom.hudPostureFill.style.width = pct + '%';
    this.dom.hudPostureNum.textContent = pct + '%';

    if (this.combat && this.combat.state === 'fighting') {
      if (hud.punishMode === 'rescue') {
        this.dom.parryBtn.classList.add('is-locked');
        this.dom.parryBtnLabel.textContent = '露綻鎖死';
        if (this.dom.dodgeBtn) this.dom.dodgeBtn.classList.remove('is-locked');
        if (this.dom.dodgeBtn) this.dom.dodgeBtn.classList.add('is-rescue');
        if (this.dom.dodgeBtnLabel) this.dom.dodgeBtnLabel.textContent = '險避救命！';
      } else if (hud.punishMode === 'doomed') {
        this.dom.parryBtn.classList.add('is-locked');
        this.dom.parryBtnLabel.textContent = '露綻鎖死';
        if (this.dom.dodgeBtn) {
          this.dom.dodgeBtn.classList.remove('is-rescue');
          this.dom.dodgeBtn.classList.add('is-locked');
        }
        if (this.dom.dodgeBtnLabel) this.dom.dodgeBtnLabel.textContent = '身法露綻';
      } else {
        this.dom.parryBtn.classList.remove('is-locked');
        this.dom.parryBtnLabel.textContent = '一念卸勢';
        if (this.dom.dodgeBtn) this.dom.dodgeBtn.classList.remove('is-rescue', 'is-locked');
        if (this.dom.dodgeBtnLabel) this.dom.dodgeBtnLabel.textContent = '極限閃避';
      }
    }
  };

  UIController.prototype.renderCombatOverlay = function (state, stage) {
    var mode = this.combat ? this.combat.mode : 'classic';
    this.dom.overlayIdle.hidden = state !== 'idle';
    if (this.dom.overlayRushBuff) {
      this.dom.overlayRushBuff.hidden = state !== 'rush_buff';
    }
    this.dom.overlayVictory.hidden = state !== 'victory';
    this.dom.overlayDefeat.hidden = state !== 'defeat';

    if (this.dom.practiceTimingHud) {
      this.dom.practiceTimingHud.hidden = !(mode === 'practice' && (state === 'fighting' || state === 'intro'));
      if (state === 'intro' && this.dom.practiceTimingText) {
        this.dom.practiceTimingText.textContent = '待敵出招・即時顯示毫秒誤差';
      }
    }

    if (this.dom.modifierPanel) {
      this.dom.modifierPanel.hidden = mode === 'practice' || mode === 'endless';
    }

    if (state === 'idle') {
      if (mode === 'rush') {
        var total = this.combat ? this.combat.getAvailableStageIds().length : 4;
        this.dom.overlayStageBadge.textContent = '肉鴿連戰・' + total + ' 關車輪試劍';
        this.dom.overlayBossTitle.textContent = '江湖連戰・車輪試劍';
        this.dom.overlayStageDesc.textContent = '氣血跨關繼承！每勝一場可從「三張江湖秘技」中擇一強化流派，一路連挑群雄直取首勝豐賞！';
        this.dom.startBattleBtn.textContent = '開啟連戰';
      } else if (mode === 'endless') {
        this.dom.overlayStageBadge.textContent = '無盡生存・百刃修羅';
        this.dom.overlayBossTitle.textContent = '無盡連破・極限試煉';
        this.dom.overlayStageDesc.textContent =
          '3 顆氣血踏入無盡幻陣！每擋 6 招擊退 1 位首領並輪換強敵提速；每擊退 4 位首領發放獎勵並三選一心法（持續型以首領人數計算），每 6 招結算 1 枚裊裊之音，另有隨機挑戰可得額外獎勵！';
        this.dom.startBattleBtn.textContent = '踏入修羅陣';
      } else if (mode === 'practice') {
        var drill = YG.getPracticeDrill ? YG.getPracticeDrill(this.combat.practiceDrill) : null;
        this.dom.overlayStageBadge.textContent = '木樁特訓・不死身演武';
        this.dom.overlayBossTitle.textContent = '毫秒特訓・' + (drill ? drill.name : '綜合節奏');
        this.dom.overlayStageDesc.textContent = drill ? drill.desc : '不會陣亡，每次出手即時顯示毫秒誤差。';
        this.dom.startBattleBtn.textContent = '開始特訓';
      } else {
        this.dom.overlayStageBadge.textContent = stage.name + '・' + stage.difficulty;
        this.dom.overlayBossTitle.textContent = '挑戰・' + stage.bossName;
        this.dom.overlayStageDesc.textContent = stage.desc;
        this.dom.startBattleBtn.textContent = '拔劍迎敵';
      }
      this.dom.battleOverlay.classList.add('is-visible');
    } else if (state === 'victory' || state === 'defeat' || state === 'rush_buff') {
      this.dom.battleOverlay.classList.add('is-visible');
    } else {
      this.dom.battleOverlay.classList.remove('is-visible');
    }

    this.dom.parryBtn.classList.remove('is-locked');
    if (this.dom.dodgeBtn) this.dom.dodgeBtn.classList.remove('is-rescue', 'is-locked');
    if (this.dom.dodgeBtnLabel) this.dom.dodgeBtnLabel.textContent = '極限閃避';

    if (state === 'execute_ready') {
      this.dom.parryBtn.classList.add('is-execute');
      this.dom.parryBtnLabel.textContent = '一念破勢・斬殺！';
    } else if (state === 'clash') {
      this.dom.parryBtn.classList.add('is-execute');
      this.dom.parryBtnLabel.textContent = '狂按破鏡連斬！';
    } else {
      this.dom.parryBtn.classList.remove('is-execute');
      this.dom.parryBtnLabel.textContent = '一念卸勢';
    }
  };

  UIController.prototype.renderRushBuffOffer = function (offerData) {
    if (!this.dom.rushBuffGrid) return;
    var self = this;
    this.dom.rushBuffProgress.textContent = '無盡里程碑・已擊退 ' + offerData.bossesDefeated + ' 位首領';
    var noteText = offerData.notes && offerData.notes.length ? '（' + offerData.notes.join('、') + '）' : '';
    this.dom.rushBuffDesc.textContent = '擇一道心法繼續迎戰' + noteText + '：持續型心法依「擊退首領人數」計算，一次性心法觸發即消散。';

    this.dom.rushBuffGrid.innerHTML = offerData.options.map(function (b) {
      return [
        '<button type="button" class="rush-buff-card" data-buff-id="' + b.id + '">',
        '  <span class="rush-buff-tag">' + b.tag + '</span>',
        '  <strong class="rush-buff-name">' + b.name + '</strong>',
        '  <span class="rush-buff-copy">' + b.desc + '</span>',
        '</button>'
      ].join('');
    }).join('');

    this.dom.rushBuffGrid.querySelectorAll('.rush-buff-card').forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.stopPropagation();
        YG.AudioFX.unlock();
        YG.AudioFX.playEquip();
        self.combat.applyEndlessBuffAndResume(card.dataset.buffId);
      });
    });
  };

  UIController.prototype.renderVictoryOverlay = function (summary) {
    var r = summary.rewardInfo;
    this.dom.victoryGrade.textContent = summary.grade;
    if (this.dom.vicScoreLabel) this.dom.vicScoreLabel.textContent = '戰意積分';
    if (this.dom.vicComboLabel) this.dom.vicComboLabel.textContent = '最高連破';
    if (this.dom.vicPerfectLabel) this.dom.vicPerfectLabel.textContent = '完美卸勢';
    this.dom.vicScore.textContent = String(summary.score);
    this.dom.vicCombo.textContent = String(summary.maxCombo);
    this.dom.vicPerfect.textContent = String(summary.perfectCount);

    if (summary.mode === 'rush') {
      if (this.dom.victoryTitle) this.dom.victoryTitle.textContent = '車輪試劍・稱雄勝出！';
      this.dom.vicReward.textContent = '+' + r.reward + ' 裊裊之音';
      this.dom.vicRewardDetail.textContent =
        '連破 ' + r.defeatedCount + ' 關' + (r.rewardMult > 1 ? ' ｜ 詞條 ×' + r.rewardMult.toFixed(1) : '') + '（目前共 ' + r.totalNiaoniao + ' 枚）';
    } else {
      if (this.dom.victoryTitle) this.dom.victoryTitle.textContent = '一念破勢・勝出！';
      this.dom.vicReward.textContent = '+' + r.reward + ' 裊裊之音';
      var parts = ['基礎 +' + r.baseReward];
      if (r.gradeBonus > 0) parts.push(summary.grade + '等 +' + r.gradeBonus);
      if (r.firstBonus > 0) parts.push('首通 +' + r.firstBonus);
      if (r.rewardMult > 1) parts.push('詞條倍率 ×' + r.rewardMult.toFixed(1));
      if (r.clearGift > 0) parts.push('🎁 豪華通關禮包 +' + r.clearGift);
      this.dom.vicRewardDetail.textContent = parts.join(' ｜ ') + '（目前共 ' + r.totalNiaoniao + ' 枚）';
      if (r.clearGift > 0) {
        this.dom.vicReward.textContent = '+' + (r.reward + r.clearGift) + ' 裊裊之音';
        this.showToast('🎁 首次通過 4 關江湖試煉！獲得豪華通關禮包：' + r.clearGift + ' 枚裊裊之音');
      }
    }

    this.dom.gotoRitualBtn.textContent = r.totalNiaoniao >= YG.SYNTH_COST ? '集滿 ' + YG.SYNTH_COST + ' 枚！前往合成八音竅' : '前往和鳴合竅';
  };

  UIController.prototype.renderEndlessFinish = function (summary) {
    var r = summary.rewardInfo;
    var rank = summary.totalDefenses >= 40 ? '神' : summary.totalDefenses >= 25 ? '甲' : summary.totalDefenses >= 12 ? '乙' : '丙';
    this.dom.victoryGrade.textContent = rank;
    if (this.dom.victoryTitle) this.dom.victoryTitle.textContent = '無盡修羅・戰績結算';
    if (this.dom.vicScoreLabel) this.dom.vicScoreLabel.textContent = '擊退首領 / 破招';
    if (this.dom.vicComboLabel) this.dom.vicComboLabel.textContent = '最高連破';
    if (this.dom.vicPerfectLabel) this.dom.vicPerfectLabel.textContent = '戰意積分';
    this.dom.vicScore.textContent = (summary.bossesDefeated || 0) + '人 / ' + summary.totalDefenses + '招';
    this.dom.vicCombo.textContent = String(summary.maxCombo);
    this.dom.vicPerfect.textContent = String(summary.score);

    this.dom.vicReward.textContent = '+' + r.reward + ' 裊裊之音';
    this.dom.vicRewardDetail.textContent =
      '每 6 次成功防禦獲 1 枚裊裊（目前共 ' + r.totalNiaoniao + ' 枚）；局內里程碑與挑戰獎勵已即時入帳';
    this.dom.gotoRitualBtn.textContent = r.totalNiaoniao >= YG.SYNTH_COST ? '集滿 ' + YG.SYNTH_COST + ' 枚！前往合成八音竅' : '前往和鳴合竅';
  };

  UIController.prototype.renderDefeatOverlay = function (summary) {
    if (!this.dom.defeatDesc) return;
    if (summary && summary.mode === 'rush' && summary.rewardInfo) {
      var r = summary.rewardInfo;
      this.dom.defeatDesc.textContent =
        '本次連破 ' + r.defeatedCount + ' / ' + r.totalStages + ' 關，仍獲得 +' + r.reward + ' 枚裊裊之音安慰獎（目前共 ' + r.totalNiaoniao + ' 枚）。';
    } else {
      this.dom.defeatDesc.textContent = '刀劍無眼，抓準預警圈縮至中心的一瞬出劍卸勢即可破敵。';
    }
  };

  UIController.prototype.renderRitualView = function (snap) {
    this.dom.ritualNiaoniaoCount.textContent = snap.niaoniao + ' / ' + YG.SYNTH_COST;
    this.dom.ritualBayinqiaoCount.textContent = String(snap.bayinqiao);

    var filledCount = Math.min(YG.SYNTH_COST, snap.niaoniao);
    var slotsHtml = [];
    for (var i = 0; i < YG.SYNTH_COST; i++) {
      slotsHtml.push('<span class="ritual-slot-pip' + (i < filledCount ? ' is-filled' : '') + '"></span>');
    }
    this.dom.ritualSlots.innerHTML = slotsHtml.join('');

    if (!this.isSynthesizing && !this.isTrialActive) {
      this.ritualFx.setPreviewCount(snap.niaoniao);
      var ready = snap.niaoniao >= YG.SYNTH_COST;
      this.dom.synthesizeBtn.disabled = !ready;
      if (this.dom.trialStartBtn) {
        this.dom.trialStartBtn.disabled = !ready;
      }

      if (ready && this.dom.ritualStatusMsg.textContent.indexOf('八音竅') === -1 && this.dom.ritualStatusMsg.textContent.indexOf('試煉') === -1) {
        this.dom.ritualStatusMsg.textContent = '已集滿 ' + YG.SYNTH_COST + ' 枚裊裊之音！可選「天音試煉」拚雙倍，或點「穩健合鳴」直接合成。';
      }
    }
  };

  UIController.prototype.hideTrialControls = function () {
    if (this.dom.trialHudBar) this.dom.trialHudBar.hidden = true;
    if (this.dom.trialStrikeBtn) this.dom.trialStrikeBtn.hidden = true;
    if (this.dom.ritualCanvas) this.dom.ritualCanvas.classList.remove('is-trial-active');
  };

  UIController.prototype.handleStartTrial = function () {
    if (this.isSynthesizing || this.isTrialActive) return;
    var snap = YG.State.get();
    if (snap.niaoniao < YG.SYNTH_COST) return;

    var self = this;
    YG.AudioFX.unlock();
    YG.AudioFX.playUiClick();

    this.isTrialActive = true;
    if (this.dom.trialStartBtn) this.dom.trialStartBtn.disabled = true;
    this.dom.synthesizeBtn.disabled = true;
    if (this.dom.trialHudBar) {
      this.dom.trialHudBar.hidden = false;
      this.dom.trialHudBar.textContent = '定音進度：1 / 6｜完美 0';
    }
    if (this.dom.trialStrikeBtn) this.dom.trialStrikeBtn.hidden = false;
    this.dom.ritualCanvas.classList.add('is-trial-active');
    this.dom.ritualStatusMsg.textContent = '指針掃過鎏金音弧時按下「定音鎖弦」（Space 或點擊陣盤）！';

    this.ritualFx.startTrial({
      onRound: function (result, completedStep, reversedNext, results) {
        if (result === 'perfect') {
          YG.AudioFX.playSynthesizeStep(completedStep + 2);
          YG.AudioFX.playParry('perfect');
        } else if (result === 'good') {
          YG.AudioFX.playSynthesizeStep(completedStep);
        } else {
          YG.AudioFX.playWhiff();
        }

        var perfects = results.filter(function (r) { return r === 'perfect'; }).length;
        if (self.dom.trialHudBar && completedStep < 6) {
          self.dom.trialHudBar.textContent =
            '定音進度：' + (completedStep + 1) + ' / 6｜完美 ' + perfects + (reversedNext ? '（⇄ 逆轉！）' : '');
        }
      },
      onComplete: function (summary) {
        self.isTrialActive = false;
        self.hideTrialControls();
        YG.State.synthesizeWithResult(summary.bayinqiaoGain, summary.refundNiaoniao);
        YG.AudioFX.playSynthesizeReveal();
        if (summary.tier === 'crit') {
          YG.AudioFX.playVictory();
          self.dom.ritualStatusMsg.textContent =
            '✨ 天籟雙鳴！（6 全中・完美 ' + summary.perfects + '）暴擊獲得「八音竅」×2！';
          self.grantAchievement('ritual_crit');
        } else if (summary.tier === 'upper') {
          self.dom.ritualStatusMsg.textContent =
            '🎵 上品共鳴！（命中 ' + summary.hits + '/6）獲得「八音竅」×1 ＋ 返還 2 枚裊裊之音！';
        } else {
          self.dom.ritualStatusMsg.textContent =
            '🛡️ 穩健保底（命中 ' + summary.hits + '/6）：仍成功凝練「八音竅」×1！';
        }
        self.renderRitualView(YG.State.get());
      }
    });
  };

  UIController.prototype.handleSynthesize = function () {
    if (this.isSynthesizing || this.isTrialActive) return;
    var snap = YG.State.get();
    if (snap.niaoniao < YG.SYNTH_COST) return;

    var self = this;
    YG.AudioFX.unlock();
    this.isSynthesizing = true;
    this.dom.synthesizeBtn.disabled = true;
    if (this.dom.trialStartBtn) this.dom.trialStartBtn.disabled = true;
    this.dom.ritualStatusMsg.textContent = '十音穩健和鳴匯聚中…';

    this.ritualFx.triggerSynthesis(
      function (stepIdx) {
        YG.AudioFX.playSynthesizeStep(stepIdx);
      },
      function () {
        YG.State.synthesizeBayinqiao();
        YG.AudioFX.playSynthesizeReveal();
        self.isSynthesizing = false;
        var updated = YG.State.get();
        self.dom.ritualStatusMsg.textContent = '出金成功！已凝練「八音竅」×1（目前共 ' + updated.bayinqiao + ' 顆），快去霓裳衣櫥兌換新衣！';
        self.renderRitualView(updated);
      }
    );
  };

  UIController.prototype.stepWardrobeOutfit = function (delta) {
    var outfits = YG.OUTFITS || [];
    if (!outfits.length) return;
    var currentIdx = -1;
    for (var i = 0; i < outfits.length; i++) {
      if (outfits[i].id === this.previewOutfitId) {
        currentIdx = i;
        break;
      }
    }
    if (currentIdx === -1) currentIdx = 0;
    var nextIdx = (currentIdx + delta + outfits.length) % outfits.length;
    YG.AudioFX.unlock();
    YG.AudioFX.playUiClick();
    this.previewOutfitId = outfits[nextIdx].id;
    this.renderWardrobe(YG.State.get(), { centerActive: true });
    YG.setChibiState(this.dom.wardrobeHeroine, 'twirl', 680);
  };

  UIController.prototype.scrollWardrobeActiveCard = function (forceCenter) {
    var grid = this.dom.wardrobeGrid;
    if (!grid) return;
    var activeCard = grid.querySelector('.outfit-card.is-previewing');
    if (!activeCard) return;

    if (grid.scrollWidth > grid.clientWidth + 4) {
      var cardLeft = activeCard.offsetLeft;
      var cardRight = cardLeft + activeCard.offsetWidth;
      var viewLeft = grid.scrollLeft;
      var viewRight = viewLeft + grid.clientWidth;
      if (forceCenter || cardLeft < viewLeft + 8 || cardRight > viewRight - 8) {
        var targetLeft = Math.max(0, cardLeft - (grid.clientWidth - activeCard.offsetWidth) / 2);
        grid.scrollTo({ left: targetLeft, behavior: 'smooth' });
      }
    } else if (grid.scrollHeight > grid.clientHeight + 4) {
      var cardTop = activeCard.offsetTop;
      var cardBottom = cardTop + activeCard.offsetHeight;
      var viewTop = grid.scrollTop;
      var viewBottom = viewTop + grid.clientHeight;
      if (cardTop < viewTop + 6 || cardBottom > viewBottom - 6) {
        var targetTop = Math.max(0, cardTop - (grid.clientHeight - activeCard.offsetHeight) / 2);
        grid.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    }
  };

  UIController.prototype.renderWardrobe = function (snap, options) {
    var self = this;
    this.dom.wardrobeBayinVal.textContent = String(snap.bayinqiao);

    var preview = YG.getOutfit(this.previewOutfitId);
    var unlocked = snap.unlockedOutfits.indexOf(preview.id) !== -1;
    var equipped = snap.equippedOutfit === preview.id;

    var outfits = YG.OUTFITS || [];
    var previewIdx = 0;
    for (var idx = 0; idx < outfits.length; idx++) {
      if (outfits[idx].id === preview.id) {
        previewIdx = idx;
        break;
      }
    }
    if (this.dom.wardrobeIndexBadge) {
      this.dom.wardrobeIndexBadge.textContent = (previewIdx + 1) + ' / ' + outfits.length;
    }

    YG.renderChibiHeroine(this.dom.wardrobeHeroine, preview.id, {
      idPrefix: 'wardrobe_hero_',
      hatEnabled: snap.hatEnabled
    });
    if (this.wardrobeFx) {
      this.wardrobeFx.setOutfit(preview.id);
    }

    this.dom.wardrobePreviewTag.className = 'detail-tag ' + (preview.rarityClass || '');
    this.dom.wardrobePreviewTag.textContent = (preview.rarity || preview.tag) + (equipped ? '・目前著裝' : unlocked ? '・已擁有' : '・' + preview.cost + ' 八音竅');
    this.dom.wardrobePreviewName.textContent = preview.name;
    this.dom.wardrobePreviewWeapon.textContent = '佩劍：' + preview.weaponName;
    this.dom.wardrobePreviewLore.textContent = preview.lore;

    // Hat toggle only for xuanmo
    if (preview.supportsHatToggle) {
      this.dom.btnToggleHat.hidden = false;
      this.dom.btnToggleHat.textContent = snap.hatEnabled ? '取下斗笠' : '戴上斗笠';
    } else {
      this.dom.btnToggleHat.hidden = true;
    }

    if (equipped) {
      this.dom.wardrobeActionBtn.disabled = true;
      this.dom.wardrobeActionBtn.textContent = '已著裝此套服飾';
    } else if (unlocked) {
      this.dom.wardrobeActionBtn.disabled = false;
      this.dom.wardrobeActionBtn.textContent = '著裝出戰';
    } else if (snap.bayinqiao >= preview.cost) {
      this.dom.wardrobeActionBtn.disabled = false;
      this.dom.wardrobeActionBtn.textContent = '以 ' + preview.cost + ' 顆八音竅兌換並著裝';
    } else {
      this.dom.wardrobeActionBtn.disabled = true;
      this.dom.wardrobeActionBtn.textContent = '需 ' + preview.cost + ' 顆八音竅（尚缺 ' + (preview.cost - snap.bayinqiao) + ' 顆）';
    }

    var prevScrollLeft = this.dom.wardrobeGrid.scrollLeft;
    var prevScrollTop = this.dom.wardrobeGrid.scrollTop;

    this.dom.wardrobeGrid.innerHTML = YG.OUTFITS.map(function (o) {
      var isUnlocked = snap.unlockedOutfits.indexOf(o.id) !== -1;
      var isEquipped = snap.equippedOutfit === o.id;
      var isPreview = preview.id === o.id;
      var statusClass = isEquipped ? 'is-equipped' : isUnlocked ? 'is-owned' : 'is-locked';
      var statusText = isEquipped ? '已裝備' : isUnlocked ? '已擁有' : o.cost + ' 八音竅';
      var swatches = o.swatches.map(function (hex) {
        return '<span class="swatch-dot" style="background:' + hex + '"></span>';
      }).join('');

      return [
        '<div class="outfit-card ' + (o.rarityClass || '') + (isPreview ? ' is-previewing' : '') + '" data-outfit-id="' + o.id + '">',
        '  <div class="outfit-card-top">',
        '    <div class="outfit-title-wrap">',
        '      <span class="rarity-badge ' + (o.rarityClass || '') + '">' + (o.rarity || o.tag) + '</span>',
        '      <span class="outfit-card-name">' + o.name + '</span>',
        '    </div>',
        '    <span class="outfit-status-pill ' + statusClass + '">' + statusText + '</span>',
        '  </div>',
        '  <div class="outfit-card-sub">' + o.subtitle + '</div>',
        '  <div class="swatch-row">' + swatches + '<span class="swatch-weapon">' + o.weaponName + '</span></div>',
        '</div>'
      ].join('');
    }).join('');

    this.dom.wardrobeGrid.scrollLeft = prevScrollLeft;
    this.dom.wardrobeGrid.scrollTop = prevScrollTop;

    this.dom.wardrobeGrid.querySelectorAll('.outfit-card').forEach(function (card) {
      card.addEventListener('click', function () {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        self.previewOutfitId = card.dataset.outfitId;
        self.renderWardrobe(YG.State.get(), { centerActive: true });
        YG.setChibiState(self.dom.wardrobeHeroine, 'twirl', 680);
      });
    });

    global.requestAnimationFrame(function () {
      self.scrollWardrobeActiveCard(Boolean(options && options.centerActive));
    });
  };

  UIController.prototype.handleWardrobeAction = function () {
    var snap = YG.State.get();
    var id = this.previewOutfitId;
    var unlocked = snap.unlockedOutfits.indexOf(id) !== -1;

    YG.AudioFX.unlock();
    if (unlocked) {
      YG.State.equipOutfit(id);
      YG.AudioFX.playEquip();
      YG.setChibiState(this.dom.wardrobeHeroine, 'victory', 900);
    } else {
      var wasHiddenUnlocked = YG.State.isHiddenBossUnlocked(snap);
      var res = YG.State.unlockOutfit(id);
      if (res.ok) {
        var postSnap = YG.State.get();
        if (!wasHiddenUnlocked && YG.State.isHiddenBossUnlocked(postSnap)) {
          YG.AudioFX.playBossUnlock();
          this.showToast('✨ 隱藏宗師已解封！「太虛心鏡・蝕影少東家」已在江湖試煉現身！');
        } else {
          YG.AudioFX.playSynthesizeReveal();
        }
        if (postSnap.unlockedOutfits.length >= 5) {
          this.grantAchievement('wardrobe_5');
        }
        YG.setChibiState(this.dom.wardrobeHeroine, 'slash', 450);
        this.wardrobeFx.spawnShowcaseSlash(YG.getOutfit(id));
      }
    }
  };

  UIController.prototype.grantAchievement = function (id) {
    var ach = YG.State.unlockAchievement(id);
    if (ach) {
      this.showToast('🏆 解鎖成就「' + ach.name + '」！可至風華成就領獎與佩戴稱號【' + ach.title + '】');
    }
  };

  UIController.prototype.handleCombatAchievementEvent = function (eventName, payload) {
    if (eventName === 'rescue_success') {
      var rCount = YG.State.incrementStat('rescueCount', 1);
      if (rCount >= 5) this.grantAchievement('rescue_master');
    } else if (eventName === 'boosted_parry') {
      var bCount = YG.State.incrementStat('boostedParryCount', 1);
      if (bCount >= 5) this.grantAchievement('gold_counter');
    } else if (eventName === 'stage_victory') {
      if (payload.stageId === 'stage1') this.grantAchievement('first_blood');
      if (payload.stageId === 'stage2') this.grantAchievement('kaifeng_clear');
      if (payload.stageId === 'stage_jiangnan') this.grantAchievement('jiangnan_clear');
      if (payload.stageId === 'stage3') this.grantAchievement('hexi_clear');
      if (payload.missCount === 0 && payload.hpLeft >= payload.maxHp) {
        this.grantAchievement('flawless_win');
      }
      if (payload.oneHp && payload.hpLeft >= 1) {
        this.grantAchievement('one_hp_hero');
      }
    } else if (eventName === 'endless_finish') {
      if (payload.totalDefenses >= 12) {
        this.grantAchievement('rush_champion');
      }
      if (payload.totalDefenses >= 25 || payload.maxCombo >= 20) {
        this.grantAchievement('endless_25');
      }
    }
  };

  UIController.prototype.renderAchievements = function (snap) {
    if (!this.dom.achievementsGrid || !YG.ACHIEVEMENTS) return;
    var self = this;
    var unlocked = snap.unlockedAchievements || [];
    var claimed = snap.claimedAchievements || [];
    var stats = snap.stats || {};

    if (this.dom.achCountVal) {
      this.dom.achCountVal.textContent = unlocked.length + ' / ' + YG.ACHIEVEMENTS.length;
    }
    if (this.dom.achEquippedTitle) {
      var equippedLabel = snap.equippedTitle && YG.getTitleLabel ? YG.getTitleLabel(snap.equippedTitle) : '';
      this.dom.achEquippedTitle.textContent = equippedLabel ? '【' + equippedLabel + '】' : '未佩戴';
    }
    if (this.dom.achEndlessBest) {
      this.dom.achEndlessBest.textContent = (stats.bestEndlessDefenses || 0) + ' 破 / ' + (stats.bestEndlessStreak || 0) + ' 連';
    }

    this.dom.achievementsGrid.innerHTML = YG.ACHIEVEMENTS.map(function (ach) {
      var isUnlocked = unlocked.indexOf(ach.id) !== -1;
      var isClaimed = claimed.indexOf(ach.id) !== -1;
      var isTitleEquipped = snap.equippedTitle === ach.id;
      var rewardLabel = ach.rewardAmount + ' ' + (ach.rewardType === 'bayinqiao' ? '八音竅' : '裊裊之音');

      var actionHtml = '';
      if (!isUnlocked) {
        actionHtml = '<span class="ach-status-pill is-locked">未達成</span>';
      } else if (!isClaimed) {
        actionHtml = '<button type="button" class="btn-primary btn-ach-claim" data-ach-id="' + ach.id + '">領取 ' + rewardLabel + '</button>';
      } else {
        actionHtml = '<button type="button" class="btn-chip btn-ach-title' + (isTitleEquipped ? ' is-accent' : '') + '" data-ach-id="' + ach.id + '">' + (isTitleEquipped ? '卸下稱號' : '佩戴稱號') + '</button>';
      }

      return [
        '<article class="achievement-card' + (isUnlocked ? ' is-unlocked' : '') + (isTitleEquipped ? ' is-equipped' : '') + '">',
        '  <div class="ach-top">',
        '    <div>',
        '      <h3 class="ach-name">' + ach.name + '</h3>',
        '      <span class="ach-title-tag">稱號：【' + ach.title + '】</span>',
        '    </div>',
        '    <span class="ach-reward-pill">獎勵 +' + rewardLabel + '</span>',
        '  </div>',
        '  <p class="ach-desc">' + ach.desc + '</p>',
        '  <div class="ach-actions">' + actionHtml + '</div>',
        '</article>'
      ].join('');
    }).join('');

    this.dom.achievementsGrid.querySelectorAll('.btn-ach-claim').forEach(function (btn) {
      btn.addEventListener('click', function () {
        YG.AudioFX.unlock();
        var res = YG.State.claimAchievement(btn.dataset.achId);
        if (res.ok) {
          YG.AudioFX.playSynthesizeReveal();
          var label = res.achievement.rewardAmount + ' ' + (res.achievement.rewardType === 'bayinqiao' ? '八音竅' : '裊裊之音');
          self.showToast('🎁 已領取成就「' + res.achievement.name + '」獎勵 +' + label + '！');
        }
      });
    });

    this.dom.achievementsGrid.querySelectorAll('.btn-ach-title').forEach(function (btn) {
      btn.addEventListener('click', function () {
        YG.AudioFX.unlock();
        YG.AudioFX.playUiClick();
        YG.State.equipTitle(btn.dataset.achId);
      });
    });
  };

  YG.UI = new UIController();
})(window);
