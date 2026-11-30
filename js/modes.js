(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  // 無盡連破戰間心法：kind = timed(固定首領人數) / charge(一次性) / instant(立即生效)
  var RUSH_BUFFS = [
    {
      id: 'heal_up',
      name: '回春心法',
      tag: '立即生效',
      desc: '立即回復 2 顆氣血，並使最大氣血上限 +1（最高 5 顆，絕境一血詞條除外）。',
      kind: 'instant',
      duration: 0,
      repeatable: true
    },
    {
      id: 'iron_shield',
      name: '護身真氣',
      tag: '一次性',
      desc: '抵擋接下來 1 次失誤破防不受傷，並保留當前連破數，用完即消散。',
      kind: 'charge',
      duration: 0,
      repeatable: false
    },
    {
      id: 'slow_flow',
      name: '止水緩流',
      tag: '持續 2 位首領',
      desc: '接下來 2 位首領期間，敵人出招攻速減緩 15%。',
      kind: 'timed',
      duration: 2,
      repeatable: false
    },
    {
      id: 'wide_window',
      name: '心眼通明',
      tag: '持續 2 位首領',
      desc: '接下來 2 位首領期間，完美與普通卸勢、閃避的判定時機視窗各放寬 +18ms。',
      kind: 'timed',
      duration: 2,
      repeatable: false
    },
    {
      id: 'rescue_counter',
      name: '險中求勝',
      tag: '一次性',
      desc: '下一次「千鈞險避」成功時保留當前連破數，用完即消散。',
      kind: 'charge',
      duration: 0,
      repeatable: false
    },
    {
      id: 'vampiric_parry',
      name: '浴血回氣',
      tag: '持續 2 位首領',
      desc: '接下來 2 位首領期間，每累計 3 次「完美卸勢」或「極限閃避」，自動回復 1 顆氣血。',
      kind: 'timed',
      duration: 2,
      repeatable: false
    }
  ];

  var RUSH_BUFF_MAP = {};
  RUSH_BUFFS.forEach(function (b) {
    RUSH_BUFF_MAP[b.id] = b;
  });

  // 無盡連破：每局隨機「挑戰條件」，完成給一次性獎勵（每局上限 ENDLESS_CHALLENGE_CAP 次）
  var ENDLESS_CHALLENGES = [
    {
      id: 'perfect5',
      kind: 'perfect_streak',
      name: '連 5 完美',
      target: 5,
      reward: 1,
      desc: '連續 5 次完美防禦（完美卸勢或極限閃避）。'
    },
    {
      id: 'nohit6',
      kind: 'no_hit',
      name: '6 防不傷',
      target: 6,
      reward: 1,
      desc: '連續 6 次成功防禦且不受傷。'
    }
  ];

  var PRACTICE_DRILLS = [
    {
      id: 'mixed',
      name: '綜合節奏',
      desc: '普通、紅光、金光與頓拍虛招混合演練，即時顯示出手毫秒誤差。',
      stageId: 'stage1',
      patterns: [
        [{ type: 'normal', windupMs: 820, postureGain: 20 }],
        [{ type: 'red', windupMs: 800, postureGain: 25 }],
        [{ type: 'gold', windupMs: 920, postureGain: 28 }],
        [{ type: 'red', windupMs: 780, postureGain: 25, feint: true, feintPauseMs: 240 }]
      ]
    },
    {
      id: 'gold',
      name: '金光閃避',
      desc: '專練金光霸體破風瞬閃，找出最穩定的完美極限閃避時機。',
      stageId: 'stage1',
      patterns: [
        [{ type: 'gold', windupMs: 960, postureGain: 28 }],
        [{ type: 'gold', windupMs: 780, postureGain: 28 }],
        [
          { type: 'normal', windupMs: 740, postureGain: 18 },
          { type: 'gold', windupMs: 660, postureGain: 28 }
        ]
      ]
    },
    {
      id: 'feint',
      name: '頓拍虛招',
      desc: '專注看穿敵人蓄力頓拍停頓，避免太早搶按露出破綻。',
      stageId: 'stage2',
      patterns: [
        [{ type: 'normal', windupMs: 760, postureGain: 22, feint: true, feintPauseMs: 250 }],
        [{ type: 'red', windupMs: 720, postureGain: 25, feint: true, feintPauseMs: 240 }],
        [
          { type: 'normal', windupMs: 720, postureGain: 18 },
          { type: 'red', windupMs: 680, postureGain: 25, feint: true, feintPauseMs: 230 }
        ]
      ]
    },
    {
      id: 'jiangnan',
      name: '江南變拍',
      desc: '對練柳疏狂的「展扇緩拍」與「合扇疾踢」，熟悉快慢節奏反轉。',
      stageId: 'stage_jiangnan',
      patterns: [
        [
          { type: 'red', tempo: 'slow', kick: 'kick-1', windupMs: 920, postureGain: 24, chainGapMs: 110 },
          { type: 'normal', tempo: 'snap', kick: 'kick-2', windupMs: 450, postureGain: 18 }
        ],
        [
          { type: 'gold', tempo: 'slow', kick: 'kick-2', windupMs: 950, postureGain: 26, chainGapMs: 115 },
          { type: 'red', tempo: 'snap', kick: 'kick-1', windupMs: 490, postureGain: 24 }
        ],
        [
          { type: 'normal', tempo: 'snap', kick: 'kick-1', windupMs: 620, postureGain: 16, chainGapMs: 105 },
          { type: 'red', tempo: 'snap', kick: 'kick-2', windupMs: 470, postureGain: 24 }
        ]
      ]
    },
    {
      id: 'rescue',
      name: '看破險避',
      desc: '木樁會頻繁發動急襲，專練被看破突進瞬間按「極限閃避」保命！',
      stageId: 'stage2',
      patterns: [
        [{ type: 'rescue_drill', windupMs: 450 }],
        [{ type: 'red', windupMs: 760, postureGain: 24 }],
        [{ type: 'rescue_drill', windupMs: 430 }]
      ]
    }
  ];

  var ACHIEVEMENTS = [
    {
      id: 'first_blood',
      name: '初入清河',
      title: '清河試劍客',
      desc: '首次在「經典闖關」擊敗鐵衣武師。',
      rewardType: 'niaoniao',
      rewardAmount: 3
    },
    {
      id: 'kaifeng_clear',
      name: '酒肆驚鴻',
      title: '瓦肆破醉人',
      desc: '首次在「經典闖關」擊敗開封醉刀客。',
      rewardType: 'niaoniao',
      rewardAmount: 4
    },
    {
      id: 'jiangnan_clear',
      name: '煙雨聽扇',
      title: '畫舫聽扇客',
      desc: '首次在「經典闖關」擊敗江南柳疏狂。',
      rewardType: 'niaoniao',
      rewardAmount: 5
    },
    {
      id: 'hexi_clear',
      name: '破沙鎮關',
      title: '玉門破壁手',
      desc: '首次在「經典闖關」擊敗河西玄甲刀魁。',
      rewardType: 'bayinqiao',
      rewardAmount: 1
    },
    {
      id: 'flawless_win',
      name: '秋毫無犯',
      title: '心如止水',
      desc: '在任意「經典闖關」頭目戰中維持滿血零失誤取勝。',
      rewardType: 'niaoniao',
      rewardAmount: 6
    },
    {
      id: 'rescue_master',
      name: '千鈞鬼步',
      title: '千鈞身法使',
      desc: '累計成功觸發 5 次看破追擊時的「千鈞險避」。',
      rewardType: 'niaoniao',
      rewardAmount: 5
    },
    {
      id: 'gold_counter',
      name: '閃反連心',
      title: '金閃追魂者',
      desc: '累計觸發 5 次金光完美閃避後的「蓄勢增傷」卸勢。',
      rewardType: 'niaoniao',
      rewardAmount: 5
    },
    {
      id: 'one_hp_hero',
      name: '一血修羅',
      title: '絕境獨行客',
      desc: '勾選「絕境一血」詞條並通關任意經典關卡。',
      rewardType: 'bayinqiao',
      rewardAmount: 1
    },
    {
      id: 'rush_champion',
      name: '連破稱雄',
      title: '連斬江湖客',
      desc: '在「無盡連破」單場達成 12 次以上成功防禦。',
      rewardType: 'bayinqiao',
      rewardAmount: 1
    },
    {
      id: 'endless_25',
      name: '百刃無盡',
      title: '百刃宗師',
      desc: '在「無盡連破」單場達成 25 次以上成功防禦（或 20 連破）。',
      rewardType: 'niaoniao',
      rewardAmount: 6
    },
    {
      id: 'ritual_crit',
      name: '十音天選',
      title: '八音定弦師',
      desc: '於《八音鎖弦》旋轉定音試煉 6 段全完美暴擊雙倍出金。',
      rewardType: 'niaoniao',
      rewardAmount: 6
    },
    {
      id: 'wardrobe_5',
      name: '霓裳風華',
      title: '霓裳雅士',
      desc: '於霓裳衣櫥累積解鎖 5 套以上時裝。',
      rewardType: 'niaoniao',
      rewardAmount: 5
    }
  ];

  var ACHIEVEMENT_MAP = {};
  ACHIEVEMENTS.forEach(function (a) {
    ACHIEVEMENT_MAP[a.id] = a;
  });

  var DRILL_MAP = {};
  PRACTICE_DRILLS.forEach(function (d) {
    DRILL_MAP[d.id] = d;
  });

  YG.RUSH_BUFFS = RUSH_BUFFS;
  YG.ENDLESS_CHALLENGES = ENDLESS_CHALLENGES;
  YG.ENDLESS_CHALLENGE_CAP = 3;
  YG.ENDLESS_HITS_PER_BOSS = 6;
  YG.ENDLESS_MILESTONE_BOSSES = 4;
  YG.ENDLESS_MILESTONE_NIAO_CAP = 10;
  YG.getRushBuff = function (id) {
    return RUSH_BUFF_MAP[id] || null;
  };
  YG.PRACTICE_DRILLS = PRACTICE_DRILLS;
  YG.ACHIEVEMENTS = ACHIEVEMENTS;
  YG.ACHIEVEMENT_MAP = ACHIEVEMENT_MAP;

  YG.getAchievement = function (id) {
    return ACHIEVEMENT_MAP[id] || null;
  };

  YG.getPracticeDrill = function (id) {
    return DRILL_MAP[id] || PRACTICE_DRILLS[0];
  };

  YG.getTitleLabel = function (achievementId) {
    var item = ACHIEVEMENT_MAP[achievementId];
    return item ? item.title : '';
  };
})(window);
