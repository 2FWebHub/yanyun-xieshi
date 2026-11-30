(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  var RUSH_BUFFS = [
    {
      id: 'heal_up',
      name: '回春心法',
      tag: '氣血恢復',
      desc: '立即回復 2 顆氣血，並使最大氣血上限 +1（絕境一血詞條除外）。',
      repeatable: true
    },
    {
      id: 'posture_boost',
      name: '破軍劍意',
      tag: '架勢壓制',
      desc: '每次「一念卸勢」累積的敵人架勢值額外提升 28%。',
      repeatable: false
    },
    {
      id: 'counter_amp',
      name: '蓄勢雷霆',
      tag: '閃反爆發',
      desc: '金光完美閃避後的「蓄勢增傷」倍率提升至 1.85×。',
      repeatable: false
    },
    {
      id: 'wide_window',
      name: '心眼通明',
      tag: '判定強化',
      desc: '完美與普通卸勢、閃避的判定時機視窗各放寬 +18ms。',
      repeatable: false
    },
    {
      id: 'rescue_counter',
      name: '險中求勝',
      tag: '絕處反擊',
      desc: '看破追擊時達成「千鈞險避」保留當前連破數，並反扣敵人 18% 架勢。',
      repeatable: false
    },
    {
      id: 'vampiric_parry',
      name: '浴血回氣',
      tag: '續戰秘訣',
      desc: '連戰期間每累計達成 5 次「完美卸勢」或「極限閃避」，自動回復 1 顆氣血。',
      repeatable: false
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
      name: '連戰稱雄',
      title: '連斬江湖客',
      desc: '完成一輪完整的「車輪連戰」挑戰。',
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
