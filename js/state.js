(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});
  var STORAGE_KEY = 'yanyun_xieshi_v1';

  function defaultData() {
    return {
      niaoniao: 0,
      bayinqiao: 0,
      unlockedOutfits: ['qinghe'],
      equippedOutfit: 'qinghe',
      hatEnabled: true,
      clearedStages: [],
      bestScores: {},
      soundEnabled: true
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
      soundEnabled: data.soundEnabled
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
      return data.niaoniao >= 10;
    },

    synthesizeWithResult: function (bayinqiaoGain, refundNiaoniao) {
      if (data.niaoniao < 10) return { ok: false, reason: 'insufficient_niaoniao' };
      var gain = Math.max(1, Math.floor(bayinqiaoGain || 1));
      var refund = Math.max(0, Math.floor(refundNiaoniao || 0));
      data.niaoniao = data.niaoniao - 10 + refund;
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

      var gradeBonus = grade === '甲' ? 3 : grade === '乙' ? 1 : 0;
      var firstBonus = firstClear ? stage.firstClearBonus : 0;
      var mult = typeof rewardMult === 'number' && rewardMult >= 1 ? rewardMult : 1;
      var rawTotal = stage.baseReward + gradeBonus + firstBonus;
      var reward = Math.round(rawTotal * mult);

      var prevBest = data.bestScores[stageId] || 0;
      if (score > prevBest) {
        data.bestScores[stageId] = score;
      }

      data.niaoniao += reward;
      this.save();
      notify('stage_clear');

      return {
        reward: reward,
        baseReward: stage.baseReward,
        gradeBonus: gradeBonus,
        firstBonus: firstBonus,
        firstClear: firstClear,
        rewardMult: mult,
        totalNiaoniao: data.niaoniao
      };
    },

    grantDemoPack: function () {
      data.niaoniao += 10;
      this.save();
      notify('demo_pack');
      return data.niaoniao;
    },

    grantLuxuryDemoPack: function () {
      data.bayinqiao += 5;
      this.save();
      notify('luxury_demo_pack');
      return data.bayinqiao;
    },

    resetProgress: function () {
      data = defaultData();
      this.save();
      notify('reset');
      return cloneState();
    }
  };

  YG.State = State;
})(window);
