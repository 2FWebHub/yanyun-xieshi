(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});
  var STORAGE_KEY = 'yanyun_xieshi_v1';
  var SYNTH_COST = 12;
  var CLEAR_GIFT_AMOUNT = 10;
  var CLEAR_GIFT_STAGES = ['stage1', 'stage2', 'stage_jiangnan', 'stage3'];
  YG.SYNTH_COST = SYNTH_COST;
  YG.CLEAR_GIFT_AMOUNT = CLEAR_GIFT_AMOUNT;
  YG.CLEAR_GIFT_STAGES = CLEAR_GIFT_STAGES;

  function defaultStats() {
    return {
      rescueCount: 0,
      boostedParryCount: 0,
      bestRushStage: 0,
      rushClears: 0,
      bestEndlessStreak: 0,
      bestEndlessDefenses: 0
    };
  }

  function defaultData() {
    return {
      niaoniao: 0,
      bayinqiao: 0,
      unlockedOutfits: ['qinghe'],
      equippedOutfit: 'qinghe',
      hatEnabled: true,
      clearedStages: [],
      bestScores: {},
      soundEnabled: true,
      unlockedAchievements: [],
      claimedAchievements: [],
      equippedTitle: '',
      clearGiftClaimed: false,
      stats: defaultStats()
    };
  }

  var listeners = [];
  var data = defaultData();

  function cloneState() {
    return {
      niaoniao: data.niaoniao,
      bayinqiao: data.bayinqiao,
      unlockedOutfits: data.unlockedOutfits.slice(),
      equippedOutfit: data.equippedOutfit,
      hatEnabled: data.hatEnabled,
      clearedStages: data.clearedStages.slice(),
      bestScores: Object.assign({}, data.bestScores),
      soundEnabled: data.soundEnabled,
      unlockedAchievements: data.unlockedAchievements.slice(),
      claimedAchievements: data.claimedAchievements.slice(),
      equippedTitle: data.equippedTitle,
      clearGiftClaimed: data.clearGiftClaimed,
      stats: Object.assign({}, data.stats)
    };
  }

  function notify(reason) {
    var snapshot = cloneState();
    for (var i = 0; i < listeners.length; i++) {
      try {
        listeners[i](snapshot, reason);
      } catch (e) {
        // ignore listener errors
      }
    }
  }

  function sanitize(raw) {
    var base = defaultData();
    if (!raw || typeof raw !== 'object') return base;

    base.niaoniao = typeof raw.niaoniao === 'number' && raw.niaoniao >= 0 ? Math.floor(raw.niaoniao) : 0;
    base.bayinqiao = typeof raw.bayinqiao === 'number' && raw.bayinqiao >= 0 ? Math.floor(raw.bayinqiao) : 0;

    if (Array.isArray(raw.unlockedOutfits)) {
      var valid = raw.unlockedOutfits.filter(function (id) {
        return Boolean(YG.OUTFIT_MAP && YG.OUTFIT_MAP[id]);
      });
      if (valid.indexOf('qinghe') === -1) valid.unshift('qinghe');
      base.unlockedOutfits = Array.from(new Set(valid));
    }

    if (raw.equippedOutfit && base.unlockedOutfits.indexOf(raw.equippedOutfit) !== -1) {
      base.equippedOutfit = raw.equippedOutfit;
    }

    base.hatEnabled = typeof raw.hatEnabled === 'boolean' ? raw.hatEnabled : true;

    if (Array.isArray(raw.clearedStages)) {
      base.clearedStages = Array.from(new Set(raw.clearedStages));
    }

    if (raw.bestScores && typeof raw.bestScores === 'object') {
      base.bestScores = Object.assign({}, raw.bestScores);
    }

    base.soundEnabled = typeof raw.soundEnabled === 'boolean' ? raw.soundEnabled : true;

    if (Array.isArray(raw.unlockedAchievements)) {
      base.unlockedAchievements = Array.from(new Set(raw.unlockedAchievements.filter(function (id) {
        return !YG.ACHIEVEMENT_MAP || Boolean(YG.ACHIEVEMENT_MAP[id]);
      })));
    }
    if (Array.isArray(raw.claimedAchievements)) {
      base.claimedAchievements = Array.from(new Set(raw.claimedAchievements.filter(function (id) {
        return base.unlockedAchievements.indexOf(id) !== -1;
      })));
    }
    if (typeof raw.equippedTitle === 'string' && base.unlockedAchievements.indexOf(raw.equippedTitle) !== -1) {
      base.equippedTitle = raw.equippedTitle;
    }
    base.clearGiftClaimed = raw.clearGiftClaimed === true;
    if (raw.stats && typeof raw.stats === 'object') {
      var st = defaultStats();
      Object.keys(st).forEach(function (k) {
        if (typeof raw.stats[k] === 'number' && raw.stats[k] >= 0) {
          st[k] = Math.floor(raw.stats[k]);
        }
      });
      base.stats = st;
    }
    return base;
  }

  var State = {
    load: function () {
      try {
        var raw = global.localStorage.getItem(STORAGE_KEY);
        if (raw) {
          data = sanitize(JSON.parse(raw));
        } else {
          data = defaultData();
        }
      } catch (e) {
        data = defaultData();
      }
      notify('load');
      return cloneState();
    },

    save: function () {
      try {
        global.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      } catch (e) {
        // ignore storage quota errors
      }
    },

    get: function () {
      return cloneState();
    },

    subscribe: function (fn) {
      if (typeof fn === 'function') listeners.push(fn);
      return function () {
        listeners = listeners.filter(function (f) {
          return f !== fn;
        });
      };
    },

    addNiaoniao: function (amount) {
      var add = Math.max(0, Math.floor(amount || 0));
      if (!add) return data.niaoniao;
      data.niaoniao += add;
      this.save();
      notify('niaoniao');
      return data.niaoniao;
    },

    canSynthesize: function () {
      return data.niaoniao >= SYNTH_COST;
    },

    synthesizeWithResult: function (bayinqiaoGain, refundNiaoniao) {
      if (data.niaoniao < SYNTH_COST) return { ok: false, reason: 'insufficient_niaoniao' };
      var gain = Math.max(1, Math.floor(bayinqiaoGain || 1));
      var refund = Math.max(0, Math.floor(refundNiaoniao || 0));
      data.niaoniao = data.niaoniao - SYNTH_COST + refund;
      data.bayinqiao += gain;
      this.save();
      notify('synthesize');
      return {
        ok: true,
        bayinqiaoGain: gain,
        refundNiaoniao: refund
      };
    },

    synthesizeBayinqiao: function () {
      return this.synthesizeWithResult(1, 0).ok;
    },

    isOutfitUnlocked: function (id) {
      return data.unlockedOutfits.indexOf(id) !== -1;
    },

    isHiddenBossUnlocked: function (snapOverride) {
      var unlocked = (snapOverride && snapOverride.unlockedOutfits) || data.unlockedOutfits || [];
      var tiers = {};
      for (var i = 0; i < unlocked.length; i++) {
        var o = YG.OUTFIT_MAP && YG.OUTFIT_MAP[unlocked[i]];
        if (o && o.rarityClass) tiers[o.rarityClass] = true;
      }
      if (tiers['tier-supreme']) return true;
      return Boolean(
        tiers['tier-common'] &&
          tiers['tier-epic'] &&
          tiers['tier-lux'] &&
          tiers['tier-immortal']
      );
    },

    unlockOutfit: function (id) {
      var outfit = YG.OUTFIT_MAP[id];
      if (!outfit) return { ok: false, reason: 'invalid' };
      if (this.isOutfitUnlocked(id)) {
        return { ok: false, reason: 'already_unlocked' };
      }
      if (data.bayinqiao < outfit.cost) {
        return { ok: false, reason: 'insufficient_bayinqiao' };
      }
      data.bayinqiao -= outfit.cost;
      data.unlockedOutfits.push(id);
      data.equippedOutfit = id;
      this.save();
      notify('unlock');
      return { ok: true, outfit: outfit };
    },

    equipOutfit: function (id) {
      if (!this.isOutfitUnlocked(id)) return false;
      data.equippedOutfit = id;
      this.save();
      notify('equip');
      return true;
    },

    toggleHat: function () {
      data.hatEnabled = !data.hatEnabled;
      this.save();
      notify('hat');
      return data.hatEnabled;
    },

    setSoundEnabled: function (enabled) {
      data.soundEnabled = Boolean(enabled);
      this.save();
      notify('sound');
      return data.soundEnabled;
    },

    isStageCleared: function (stageId) {
      return data.clearedStages.indexOf(stageId) !== -1;
    },

    recordStageClear: function (stageId, score, grade, rewardMult) {
      var stage = YG.getStage(stageId);
      var firstClear = data.clearedStages.indexOf(stageId) === -1;
      if (firstClear) {
        data.clearedStages.push(stageId);
      }

      var gradeBonus = grade === '甲' ? 2 : grade === '乙' ? 1 : 0;
      var firstBonus = firstClear ? stage.firstClearBonus : 0;
      var mult = typeof rewardMult === 'number' && rewardMult >= 1 ? rewardMult : 1;
      var rawTotal = stage.baseReward + gradeBonus + firstBonus;
      var reward = Math.round(rawTotal * mult);

      var prevBest = data.bestScores[stageId] || 0;
      if (score > prevBest) {
        data.bestScores[stageId] = score;
      }

      data.niaoniao += reward;

      var clearGift = 0;
      if (!data.clearGiftClaimed && CLEAR_GIFT_STAGES.every(function (id) {
        return data.clearedStages.indexOf(id) !== -1;
      })) {
        data.clearGiftClaimed = true;
        data.niaoniao += CLEAR_GIFT_AMOUNT;
        clearGift = CLEAR_GIFT_AMOUNT;
      }

      this.save();
      notify('stage_clear');

      return {
        clearGift: clearGift,
        reward: reward,
        baseReward: stage.baseReward,
        gradeBonus: gradeBonus,
        firstBonus: firstBonus,
        firstClear: firstClear,
        rewardMult: mult,
        totalNiaoniao: data.niaoniao
      };
    },

    resetProgress: function () {
      data = defaultData();
      this.save();
      notify('reset');
      return cloneState();
    },

    incrementStat: function (key, delta) {
      if (!data.stats || typeof data.stats[key] !== 'number') return 0;
      data.stats[key] += Math.max(0, Math.floor(delta || 1));
      this.save();
      notify('stats');
      return data.stats[key];
    },

    recordMaxStat: function (key, val) {
      if (!data.stats || typeof data.stats[key] !== 'number') return 0;
      var num = Math.max(0, Math.floor(val || 0));
      if (num > data.stats[key]) {
        data.stats[key] = num;
        this.save();
        notify('stats');
      }
      return data.stats[key];
    },

    unlockAchievement: function (id) {
      var ach = YG.getAchievement ? YG.getAchievement(id) : null;
      if (!ach) return null;
      if (data.unlockedAchievements.indexOf(id) !== -1) return null;
      data.unlockedAchievements.push(id);
      this.save();
      notify('achievement_unlock');
      return ach;
    },

    claimAchievement: function (id) {
      var ach = YG.getAchievement ? YG.getAchievement(id) : null;
      if (!ach) return { ok: false, reason: 'invalid' };
      if (data.unlockedAchievements.indexOf(id) === -1) return { ok: false, reason: 'locked' };
      if (data.claimedAchievements.indexOf(id) !== -1) return { ok: false, reason: 'claimed' };
      data.claimedAchievements.push(id);
      if (ach.rewardType === 'bayinqiao') {
        data.bayinqiao += ach.rewardAmount;
      } else {
        data.niaoniao += ach.rewardAmount;
      }
      this.save();
      notify('achievement_claim');
      return { ok: true, achievement: ach };
    },

    equipTitle: function (id) {
      if (!id || data.equippedTitle === id) {
        data.equippedTitle = '';
      } else if (data.unlockedAchievements.indexOf(id) !== -1) {
        data.equippedTitle = id;
      } else {
        return false;
      }
      this.save();
      notify('title');
      return true;
    },

    recordRushResult: function (defeatedCount, totalStages, score, cleared, rewardMult) {
      var prevRushClears = data.stats.rushClears || 0;
      if (defeatedCount > (data.stats.bestRushStage || 0)) {
        data.stats.bestRushStage = defeatedCount;
      }
      if (cleared) {
        data.stats.rushClears = prevRushClears + 1;
      }
      var mult = typeof rewardMult === 'number' && rewardMult >= 1 ? rewardMult : 1;
      var base = cleared ? 18 + (prevRushClears === 0 ? 6 : 0) : defeatedCount * 3;
      var reward = Math.round(base * mult);
      if (score > (data.bestScores.rush || 0)) {
        data.bestScores.rush = score;
      }
      data.niaoniao += reward;
      this.save();
      notify('rush_finish');
      return {
        reward: reward,
        cleared: Boolean(cleared),
        defeatedCount: defeatedCount,
        totalStages: totalStages,
        rewardMult: mult,
        totalNiaoniao: data.niaoniao
      };
    },

    recordEndlessResult: function (maxStreak, totalDefenses, score) {
      if (maxStreak > (data.stats.bestEndlessStreak || 0)) {
        data.stats.bestEndlessStreak = maxStreak;
      }
      if (totalDefenses > (data.stats.bestEndlessDefenses || 0)) {
        data.stats.bestEndlessDefenses = totalDefenses;
      }
      if (score > (data.bestScores.endless || 0)) {
        data.bestScores.endless = score;
      }
      var reward = totalDefenses >= 6 ? Math.floor(totalDefenses / 6) : 0;
      if (reward > 0) {
        data.niaoniao += reward;
      }
      this.save();
      notify('endless_finish');
      return {
        reward: reward,
        maxStreak: maxStreak,
        totalDefenses: totalDefenses,
        score: score,
        totalNiaoniao: data.niaoniao
      };
    }
  };

  YG.State = State;
})(window);
