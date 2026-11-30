(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  var OUTFITS = [
    {
      id: 'qinghe',
      name: '清河初行',
      subtitle: '江湖少東家・初始勁裝',
      tag: '初始預設',
      rarity: '凡品・初始',
      rarityClass: 'tier-common',
      cost: 0,
      weaponName: '青鋒劍',
      particleTheme: 'bamboo',
      slashColors: ['#e8f4f2', '#4d8b8a'],
      palette: {
        primary: '#f4efe6',
        secondary: '#2e4a52',
        accent: '#c9372c',
        hair: '#1f1d24',
        gold: '#8aa89c'
      },
      swatches: ['#f4efe6', '#2e4a52', '#c9372c'],
      lore: '初出清河竹林時所著的俐落短打。高束馬尾繫著朱紅髮帶，月白交領配深青褶裙，腰懸一枚素雅青玉，步履輕盈無拘。',
      supportsHatToggle: false
    },
    {
      id: 'suyue',
      name: '素月流霜',
      subtitle: '絕品仙姿・冰弦素雪',
      tag: '八音竅兌換',
      rarity: '絕品',
      rarityClass: 'tier-epic',
      cost: 2,
      weaponName: '霜華劍',
      particleTheme: 'snow',
      slashColors: ['#e0f7ff', '#5cb8e4'],
      palette: {
        primary: '#dceff7',
        secondary: '#7eb8cf',
        accent: '#a9e2f5',
        hair: '#eef3f8',
        gold: '#b8dce8'
      },
      swatches: ['#eef3f8', '#dceff7', '#7eb8cf'],
      lore: '一襲月白漸層冰青廣袖流仙裙，銀白長髮斜插琉璃冰晶簪，半透寒紗雙飄帶隨劍氣翻飛，出招間碎雪紛落。',
      supportsHatToggle: false
    },
    {
      id: 'chiyan',
      name: '赤焰霓裳',
      subtitle: '河西敦煌・朱砂鎏金',
      tag: '八音竅兌換',
      rarity: '絕品',
      rarityClass: 'tier-epic',
      cost: 2,
      weaponName: '赤霄劍',
      particleTheme: 'ember',
      slashColors: ['#ffdf85', '#d93829'],
      palette: {
        primary: '#b82924',
        secondary: '#d9a441',
        accent: '#ffcf5c',
        hair: '#241a1c',
        gold: '#e6b84c'
      },
      swatches: ['#b82924', '#d9a441', '#241a1c'],
      lore: '採河西飛天意象織就的朱砂短襖與不對稱赤裙，雙螺髻垂落鎏金步搖，金色飛天披帛淩空舒捲，烈焰星火逐風而起。',
      supportsHatToggle: false
    },
    {
      id: 'xuanmo',
      name: '玄墨幽蘭',
      subtitle: '夜行鶴影・水墨俠裝',
      tag: '八音竅兌換',
      rarity: '絕品',
      rarityClass: 'tier-epic',
      cost: 2,
      weaponName: '幽蘭墨劍',
      particleTheme: 'butterfly',
      slashColors: ['#8fa8ff', '#202430'],
      palette: {
        primary: '#1f2330',
        secondary: '#374469',
        accent: '#a799ff',
        hair: '#171820',
        gold: '#d4b46a'
      },
      swatches: ['#1f2330', '#374469', '#d4b46a'],
      lore: '玄黑漸層深靛鶴紋大氅搭配燙金腰封，輕紗竹編斗笠半遮眉眼，紫金流蘇輕晃，揮劍時墨痕殘影化作幽藍微光蝶。',
      supportsHatToggle: true
    },
    {
      id: 'huajian',
      name: '百花朝鳳',
      subtitle: '盛唐牡丹・繁花金闕',
      tag: '華品典藏',
      rarity: '華品',
      rarityClass: 'tier-lux',
      cost: 4,
      weaponName: '花影神劍',
      particleTheme: 'sakura_gold',
      slashColors: ['#ffd6e7', '#e85d8c'],
      palette: {
        primary: '#f7c5d8',
        secondary: '#c43b68',
        accent: '#ff9ec0',
        hair: '#874356',
        gold: '#f0c76e'
      },
      swatches: ['#f7c5d8', '#c43b68', '#f0c76e'],
      lore: '玫瑰香檳金長髮戴牡丹花冠與垂珠步搖，層疊桃紅鎏金宮廷百褶裙擺，身後浮現旋轉的繁花金環，劍落之處落英金粉繽紛。',
      supportsHatToggle: false
    },
    {
      id: 'canghai',
      name: '滄海龍吟',
      subtitle: '碧海蒼龍・琉璃龍角',
      tag: '華品典藏',
      rarity: '華品',
      rarityClass: 'tier-lux',
      cost: 4,
      weaponName: '龍淵靈劍',
      particleTheme: 'dragon_mist',
      slashColors: ['#b8f6ff', '#1e88a8'],
      palette: {
        primary: '#1d5b79',
        secondary: '#46b3c2',
        accent: '#9cf5ff',
        hair: '#1b3554',
        gold: '#e5c675'
      },
      swatches: ['#1d5b79', '#46b3c2', '#9cf5ff'],
      lore: '深海湛藍漸層碧波髮絲，額生晶瑩剔透的琉璃龍角與珍珠水冠，海浪層袖綴以金鱗邊飾，一條半透明水龍靈影盤繞身後護駕。',
      supportsHatToggle: false
    },
    {
      id: 'qingqiu',
      name: '青丘千歲',
      subtitle: '九尾靈狐・妖嬈仙韻',
      tag: '仙品秘藏',
      rarity: '仙品',
      rarityClass: 'tier-immortal',
      cost: 6,
      weaponName: '青丘靈刃',
      particleTheme: 'fox_fire',
      slashColors: ['#f8d2ff', '#c24bc9'],
      palette: {
        primary: '#fbf6fc',
        secondary: '#b83d6a',
        accent: '#ea9cff',
        hair: '#dcd2eb',
        gold: '#f0c869'
      },
      swatches: ['#dcd2eb', '#b83d6a', '#ea9cff'],
      lore: '銀紫長髮間探出毛茸茸青丘狐耳與金鈴，額間點綴緋紅狐印，肩披雪白狐裘圍領，身後九條蓬鬆流光狐尾如扇綻放，伴隨紫櫻狐火飛舞。',
      supportsHatToggle: false
    },
    {
      id: 'xinghe',
      name: '星河天諭',
      subtitle: '紫微星輪・漫天星辰',
      tag: '仙品秘藏',
      rarity: '仙品',
      rarityClass: 'tier-immortal',
      cost: 6,
      weaponName: '摘星聖劍',
      particleTheme: 'starlight',
      slashColors: ['#fff2b8', '#5e5ce6'],
      palette: {
        primary: '#1d1e42',
        secondary: '#4b49a8',
        accent: '#ffe999',
        hair: '#191a3d',
        gold: '#f5cf6b'
      },
      swatches: ['#1d1e42', '#4b49a8', '#ffe999'],
      lore: '子夜星輝漸層長髮綴滿微光星點，頭戴新月星辰冠冕，星圖大氅鋪陳銀漢星軌，背後懸浮緩緩運轉的紫微渾天金星輪，輝煌奪目。',
      supportsHatToggle: false
    },
    {
      id: 'fenghuang',
      name: '浴火鳳鳴',
      subtitle: '九尾金鳳・熾焰女帝',
      tag: '神品絕世',
      rarity: '神品',
      rarityClass: 'tier-mythic',
      cost: 8,
      weaponName: '焚天鳳羽劍',
      particleTheme: 'phoenix_feather',
      slashColors: ['#fff0a6', '#e63917'],
      palette: {
        primary: '#8f1712',
        secondary: '#261416',
        accent: '#ff9233',
        hair: '#691212',
        gold: '#ffd257'
      },
      swatches: ['#8f1712', '#261416', '#ffd257'],
      lore: '赤焰溶金長髮配九尾金鳳紅寶珠冠，玄赤鳳紋霞帔氣場如帝臨世，身後展開一雙層層熾燃的巨大烈焰鳳翼，羽翼輕振間焚盡千軍。',
      supportsHatToggle: false
    },
    {
      id: 'tiansheng',
      name: '大日金蓮',
      subtitle: '敦煌飛天・無量神環',
      tag: '至臻神品',
      rarity: '至臻神品',
      rarityClass: 'tier-supreme',
      cost: 12,
      weaponName: '無量金蓮聖劍',
      particleTheme: 'lotus_divine',
      slashColors: ['#fffbe0', '#e6a825'],
      palette: {
        primary: '#fff7e6',
        secondary: '#288f8a',
        accent: '#e0422b',
        hair: '#f2d488',
        gold: '#f5c242'
      },
      swatches: ['#fff7e6', '#288f8a', '#f5c242'],
      lore: '香檳金長髮配多層敦煌寶相花金冠與眉心神印，象牙青碧朱金三重飛天飄帶凌空纏繞，背後十二瓣大日金蓮曼荼羅神環流轉生輝，神性滿溢。',
      supportsHatToggle: false
    }
  ];

  var OUTFIT_MAP = {};
  OUTFITS.forEach(function (o) {
    OUTFIT_MAP[o.id] = o;
  });

  var STAGES = [
    {
      id: 'stage1',
      name: '清河竹林',
      bossName: '鐵衣武師',
      bossTitle: '清河守關教頭',
      phase2BossName: '鐵衣雙師',
      phase2BossTitle: '清河聯手雙教頭',
      difficulty: '初入江湖',
      stars: 1,
      baseReward: 3,
      firstClearBonus: 3,
      postureMax: 115,
      phase2PostureMax: 145,
      phase2SpeedMult: 1.08,
      postureDecayPerSec: 5.5,
      phases: 2,
      drunkOnHit: false,
      sandstormPhase2: false,
      arenaTheme: 'qinghe',
      desc: '竹影婆娑，武師招式快慢多變；二階更有同門武師躍入助陣，施展時間差夾擊與雙師合擊！',
      patterns: [
        [{ type: 'normal', windupMs: 780, postureGain: 20 }],
        [{ type: 'red', windupMs: 810, postureGain: 30 }],
        [{ type: 'gold', windupMs: 920, postureGain: 32 }],
        [
          { type: 'normal', windupMs: 900, postureGain: 20, chainGapMs: 135 },
          { type: 'normal', windupMs: 510, postureGain: 22 }
        ],
        [
          { type: 'normal', windupMs: 580, postureGain: 18, chainGapMs: 145 },
          { type: 'red', windupMs: 860, postureGain: 30 }
        ]
      ],
      phase2Patterns: [
        [
          { type: 'normal', attacker: 'main', windupMs: 840, postureGain: 18, chainGapMs: 115 },
          { type: 'red', attacker: 'ally', windupMs: 500, postureGain: 26 }
        ],
        [
          { type: 'gold', attacker: 'main', windupMs: 860, postureGain: 28, chainGapMs: 125 },
          { type: 'normal', attacker: 'ally', windupMs: 520, postureGain: 20 }
        ],
        [
          { type: 'normal', attacker: 'ally', windupMs: 560, postureGain: 18, chainGapMs: 130 },
          { type: 'red', attacker: 'main', windupMs: 740, postureGain: 28, feint: true, feintPauseMs: 210 }
        ],
        [{ type: 'red', attacker: 'both', windupMs: 800, postureGain: 34 }],
        [{ type: 'gold', attacker: 'both', windupMs: 900, postureGain: 34 }],
        [
          { type: 'normal', attacker: 'main', windupMs: 640, postureGain: 16, chainGapMs: 120 },
          { type: 'normal', attacker: 'ally', windupMs: 520, postureGain: 18, chainGapMs: 130 },
          { type: 'red', attacker: 'both', windupMs: 720, postureGain: 30 }
        ]
      ],
      restBetweenPatternsMs: [660, 890]
    },
    {
      id: 'stage2',
      name: '開封瓦肆',
      bossName: '醉刀客',
      bossTitle: '長街醉飲浪人',
      phase2BossName: '飲醉狂刀',
      phase2BossTitle: '酣飲入魔・狂醉浪客',
      difficulty: '虛實快慢',
      stars: 2,
      baseReward: 4,
      firstClearBonus: 3,
      postureMax: 170,
      phase2PostureMax: 205,
      phase2SpeedMult: 1.12,
      postureDecayPerSec: 9,
      phases: 2,
      drunkOnHit: true,
      stunOnHitPhase2: true,
      sandstormPhase2: false,
      arenaTheme: 'kaifeng',
      desc: '醉步虛實難測！含「頓拍虛招」與微醺干擾；二階「飲醉狂刀」每擊皆附帶暈眩效果！',
      patterns: [
        [
          { type: 'normal', windupMs: 605, postureGain: 16 },
          { type: 'red', windupMs: 480, postureGain: 26 }
        ],
        [{ type: 'gold', windupMs: 755, postureGain: 34 }],
        [{ type: 'normal', windupMs: 630, postureGain: 25, feint: true, feintPauseMs: 205 }],
        [
          { type: 'normal', windupMs: 630, postureGain: 18 },
          { type: 'gold', windupMs: 570, postureGain: 28 }
        ],
        [{ type: 'red', windupMs: 585, postureGain: 27, feint: true, feintPauseMs: 195 }],
        [
          { type: 'red', windupMs: 575, postureGain: 24, feint: true, feintPauseMs: 195 },
          { type: 'normal', windupMs: 445, postureGain: 18 }
        ]
      ],
      phase2Patterns: [
        [
          { type: 'normal', windupMs: 560, postureGain: 16, chainGapMs: 120 },
          { type: 'red', windupMs: 490, postureGain: 24, feint: true, feintPauseMs: 185 }
        ],
        [
          { type: 'gold', windupMs: 700, postureGain: 30, chainGapMs: 130 },
          { type: 'red', windupMs: 510, postureGain: 26 }
        ],
        [
          { type: 'red', windupMs: 560, postureGain: 24, feint: true, feintPauseMs: 190, chainGapMs: 120 },
          { type: 'normal', windupMs: 430, postureGain: 18 },
          { type: 'gold', windupMs: 560, postureGain: 28 }
        ],
        [
          { type: 'normal', windupMs: 540, postureGain: 16, chainGapMs: 110 },
          { type: 'normal', windupMs: 420, postureGain: 18, chainGapMs: 120 },
          { type: 'red', windupMs: 540, postureGain: 26, feint: true, feintPauseMs: 185 }
        ],
        [{ type: 'gold', windupMs: 680, postureGain: 28, feint: true, feintPauseMs: 195 }]
      ],
      restBetweenPatternsMs: [485, 685]
    },
    {
      id: 'stage_jiangnan',
      name: '江南煙雨',
      bossName: '柳疏狂',
      bossTitle: '煙雨畫舫・折扇公子',
      difficulty: '雙階變拍',
      stars: 3,
      baseReward: 5,
      firstClearBonus: 3,
      postureMax: 164,
      phase2PostureMax: 203,
      phase2SpeedMult: 1.20,
      postureDecayPerSec: 10.5,
      phases: 2,
      drunkOnHit: false,
      sandstormPhase2: false,
      rainPhase2: true,
      arenaTheme: 'jiangnan',
      desc: '畫舫煙雨中的瀟灑公子！以摺扇開合變換快慢節奏，專精「展扇緩拍」、「合扇疾踢」與連綿踢擊，二階段將迎來煙雨疾影！',
      patterns: [
        [
          { type: 'normal', tempo: 'snap', kick: 'kick-1', windupMs: 610, postureGain: 15, chainGapMs: 105 },
          { type: 'red', tempo: 'snap', kick: 'kick-2', windupMs: 470, postureGain: 24 }
        ],
        [
          { type: 'red', tempo: 'slow', kick: 'kick-1', windupMs: 900, postureGain: 25, chainGapMs: 100 },
          { type: 'normal', tempo: 'snap', kick: 'kick-2', windupMs: 430, postureGain: 19 }
        ],
        [
          { type: 'red', tempo: 'snap', kick: 'kick-1', windupMs: 595, postureGain: 21, chainGapMs: 115 },
          { type: 'gold', tempo: 'snap', kick: 'kick-2', windupMs: 575, postureGain: 27 }
        ],
        [
          { type: 'gold', tempo: 'slow', kick: 'kick-2', windupMs: 935, postureGain: 27, chainGapMs: 110 },
          { type: 'red', tempo: 'snap', kick: 'kick-1', windupMs: 480, postureGain: 25 }
        ],
        [
          { type: 'normal', tempo: 'slow', feint: true, feintPauseMs: 210, kick: 'kick-1', windupMs: 710, postureGain: 19, chainGapMs: 105 },
          { type: 'red', tempo: 'snap', kick: 'kick-2', windupMs: 470, postureGain: 25 }
        ]
      ],
      phase2Patterns: [
        [
          { type: 'normal', tempo: 'snap', kick: 'kick-1', windupMs: 540, postureGain: 15, chainGapMs: 92 },
          { type: 'red', tempo: 'snap', kick: 'kick-2', windupMs: 435, postureGain: 24 }
        ],
        [
          { type: 'red', tempo: 'slow', kick: 'kick-1', windupMs: 865, postureGain: 23, chainGapMs: 105 },
          { type: 'gold', tempo: 'snap', kick: 'kick-2', windupMs: 540, postureGain: 27, chainGapMs: 102 },
          { type: 'red', tempo: 'snap', kick: 'kick-1', windupMs: 455, postureGain: 25 }
        ],
        [
          { type: 'gold', tempo: 'snap', kick: 'kick-1', windupMs: 595, postureGain: 27, chainGapMs: 110 },
          { type: 'red', tempo: 'slow', feint: true, feintPauseMs: 205, kick: 'kick-2', windupMs: 770, postureGain: 27 }
        ],
        [
          { type: 'normal', tempo: 'snap', kick: 'kick-1', windupMs: 545, postureGain: 14, chainGapMs: 92 },
          { type: 'normal', tempo: 'snap', kick: 'kick-2', windupMs: 415, postureGain: 15, chainGapMs: 92 },
          { type: 'gold', tempo: 'snap', kick: 'kick-1', windupMs: 545, postureGain: 27 }
        ],
        [
          { type: 'gold', tempo: 'slow', kick: 'kick-2', windupMs: 895, postureGain: 27, chainGapMs: 105 },
          { type: 'normal', tempo: 'snap', kick: 'kick-1', windupMs: 405, postureGain: 16, chainGapMs: 96 },
          { type: 'red', tempo: 'snap', kick: 'kick-2', windupMs: 455, postureGain: 25 }
        ],
        [
          { type: 'red', tempo: 'slow', feint: true, feintPauseMs: 205, kick: 'kick-1', windupMs: 735, postureGain: 23, chainGapMs: 105 },
          { type: 'gold', tempo: 'snap', kick: 'kick-2', windupMs: 545, postureGain: 27 }
        ]
      ],
      restBetweenPatternsMs: [480, 680]
    },
    {
      id: 'stage3',
      name: '河西玉門',
      bossName: '玄甲刀魁',
      bossTitle: '關外鐵壁統領',
      difficulty: '雙階絕境',
      stars: 3,
      baseReward: 5,
      firstClearBonus: 3,
      postureMax: 180,
      phase2PostureMax: 222,
      phase2SpeedMult: 1.26,
      postureDecayPerSec: 12,
      phases: 2,
      drunkOnHit: false,
      sandstormPhase2: true,
      arenaTheme: 'hexi',
      desc: '統領坐擁雙階段！首次破勢後進入「玉門沙暴狂暴」，預警環變淡且連斬疾如暴雨！',
      patterns: [
        [
          { type: 'normal', windupMs: 620, postureGain: 14 },
          { type: 'normal', windupMs: 430, postureGain: 16 },
          { type: 'red', windupMs: 520, postureGain: 24 }
        ],
        [
          { type: 'gold', windupMs: 760, postureGain: 30 },
          { type: 'red', windupMs: 480, postureGain: 24 }
        ],
        [
          { type: 'red', windupMs: 660, postureGain: 26, feint: true, feintPauseMs: 220 },
          { type: 'gold', windupMs: 580, postureGain: 28 }
        ],
        [
          { type: 'normal', windupMs: 580, postureGain: 14 },
          { type: 'normal', windupMs: 400, postureGain: 16 },
          { type: 'gold', windupMs: 540, postureGain: 26 }
        ]
      ],
      phase2Patterns: [
        [
          { type: 'normal', windupMs: 560, postureGain: 14 },
          { type: 'red', windupMs: 430, postureGain: 22 },
          { type: 'gold', windupMs: 520, postureGain: 28 }
        ],
        [
          { type: 'gold', windupMs: 680, postureGain: 26 },
          { type: 'normal', windupMs: 410, postureGain: 16 },
          { type: 'red', windupMs: 460, postureGain: 24, feint: true, feintPauseMs: 200 }
        ],
        [
          { type: 'normal', windupMs: 520, postureGain: 14 },
          { type: 'normal', windupMs: 380, postureGain: 15 },
          { type: 'normal', windupMs: 380, postureGain: 16 },
          { type: 'red', windupMs: 440, postureGain: 24 }
        ],
        [
          { type: 'red', windupMs: 580, postureGain: 24, feint: true, feintPauseMs: 210 },
          { type: 'gold', windupMs: 560, postureGain: 28 },
          { type: 'red', windupMs: 450, postureGain: 24 }
        ],
        [
          { type: 'gold', windupMs: 660, postureGain: 26 },
          { type: 'red', windupMs: 440, postureGain: 22 },
          { type: 'normal', windupMs: 390, postureGain: 16 },
          { type: 'gold', windupMs: 540, postureGain: 28 }
        ]
      ],
      restBetweenPatternsMs: [420, 620]
    },
    {
      id: 'stage4',
      name: '太虛心鏡',
      bossName: '蝕影少東家',
      bossTitle: '心魔倒影',
      phase2BossName: '無相金尊',
      phase2BossTitle: '破鏡本相',
      difficulty: '隱藏宗師',
      stars: 4,
      isHiddenBoss: true,
      baseReward: 8,
      firstClearBonus: 6,
      postureMax: 175,
      phase2PostureMax: 215,
      phase2SpeedMult: 1.2,
      postureDecayPerSec: 11,
      phases: 2,
      drunkOnHit: false,
      sandstormPhase2: false,
      arenaTheme: 'taixu',
      clashRequired: 5,
      desc: '太虛幻境中悄然顯現的雙階心魔試煉！一階直面「蝕影少東家」黑化心魔，破勢後碎鏡顯現「無相金尊」本相，迎戰心鏡易色與破鏡 5 連斬！',
      patterns: [
        [
          { type: 'normal', windupMs: 640, postureGain: 16, volley: true },
          { type: 'normal', windupMs: 460, postureGain: 18, volley: true },
          { type: 'red', windupMs: 520, postureGain: 26, volley: true }
        ],
        [
          { type: 'red', mirrorTo: 'gold', windupMs: 980, postureGain: 34 }
        ],
        [
          { type: 'gold', mirrorTo: 'red', windupMs: 960, postureGain: 34 }
        ],
        [
          { type: 'red', windupMs: 740, postureGain: 28, feint: true, feintPauseMs: 240 },
          { type: 'gold', windupMs: 680, postureGain: 32 }
        ]
      ],
      phase2Patterns: [
        [
          { type: 'normal', windupMs: 580, postureGain: 15, volley: true },
          { type: 'red', windupMs: 440, postureGain: 22, volley: true },
          { type: 'normal', windupMs: 440, postureGain: 16, volley: true },
          { type: 'gold', windupMs: 560, postureGain: 30, volley: true }
        ],
        [
          { type: 'red', mirrorTo: 'gold', windupMs: 880, postureGain: 32 },
          { type: 'gold', mirrorTo: 'red', windupMs: 840, postureGain: 32 }
        ],
        [
          { type: 'gold', windupMs: 760, postureGain: 28, feint: true, feintPauseMs: 220 },
          { type: 'red', mirrorTo: 'gold', windupMs: 820, postureGain: 32 }
        ],
        [
          { type: 'normal', windupMs: 540, postureGain: 14, volley: true },
          { type: 'normal', windupMs: 410, postureGain: 16, volley: true },
          { type: 'red', windupMs: 500, postureGain: 26, feint: true, feintPauseMs: 210, volley: true }
        ]
      ],
      restBetweenPatternsMs: [460, 680]
    }
  ];

  var STAGE_MAP = {};
  STAGES.forEach(function (s) {
    STAGE_MAP[s.id] = s;
  });

  YG.OUTFITS = OUTFITS;
  YG.OUTFIT_MAP = OUTFIT_MAP;
  YG.STAGES = STAGES;
  YG.STAGE_MAP = STAGE_MAP;

  YG.getOutfit = function (id) {
    return OUTFIT_MAP[id] || OUTFIT_MAP.qinghe;
  };

  YG.getStage = function (id) {
    return STAGE_MAP[id] || STAGE_MAP.stage1;
  };

  YG.isHighTierOutfit = function (outfit) {
    return Boolean(
      outfit &&
        (outfit.rarityClass === 'tier-immortal' ||
          outfit.rarityClass === 'tier-mythic' ||
          outfit.rarityClass === 'tier-supreme')
    );
  };
})(window);
