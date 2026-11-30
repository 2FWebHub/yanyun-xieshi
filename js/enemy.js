(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function buildBossSvg(stageId, p) {
    if (stageId === 'stage4') {
      // 太虛心鏡・無相金身 (Hidden Boss)
      var rays = [];
      for (var r = 0; r < 10; r++) {
        var deg = r * 36;
        rays.push('<polygon points="130,36 138,62 122,62" fill="' + (r % 2 === 0 ? '#f5c242' : '#7368d9') + '" stroke="#26211e" stroke-width="1.2" transform="rotate(' + deg + ' 130 144)"/>');
      }
      return [
        '<svg class="boss-svg boss-stage4" viewBox="-20 -10 300 340" width="100%" height="100%" aria-label="無相金尊">',
        '  <defs>',
        '    <linearGradient id="' + p + 'robe" x1="0" y1="0" x2="1" y2="1">',
        '      <stop offset="0%" stop-color="#221f3d"/>',
        '      <stop offset="100%" stop-color="#0f0e1c"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'mask" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#fff8e6"/>',
        '      <stop offset="100%" stop-color="#d6c294"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'blade" x1="0" y1="0" x2="1" y2="0">',
        '      <stop offset="0%" stop-color="#ffe89c"/>',
        '      <stop offset="50%" stop-color="#ffffff"/>',
        '      <stop offset="100%" stop-color="#7c6be6"/>',
        '    </linearGradient>',
        '  </defs>',
        '  <ellipse cx="132" cy="294" rx="48" ry="8" fill="#181326" opacity="0.24"/>',
        '  <g class="boss-rig">',
        '    <!-- Rotating Shattered Mirror Mandala Halo -->',
        '    <g class="boss-halo-spin" style="transform-origin: 130px 144px;">',
        '      <circle cx="130" cy="144" r="98" fill="none" stroke="#f5c242" stroke-width="3" stroke-dasharray="16 8"/>',
        '      <circle cx="130" cy="144" r="82" fill="none" stroke="#8578ff" stroke-width="1.8"/>',
        rays.join('\n'),
        '    </g>',
        '    <!-- Flowing Astral Sleeves & Celestial Robe -->',
        '    <path d="M90,162 C64,194 58,244 74,266 Q130,278 188,266 C202,240 194,192 170,162 Z" fill="url(#' + p + 'robe)" stroke="#f5c242" stroke-width="1.8"/>',
        '    <path d="M98,176 L130,218 L162,176" fill="none" stroke="#f5c242" stroke-width="2.4"/>',
        '    <path d="M84,244 Q130,262 176,244" fill="none" stroke="#8578ff" stroke-width="2"/>',
        '    <!-- Gold Mirror Sash -->',
        '    <rect x="96" y="202" width="68" height="12" rx="4" fill="#d99a26" stroke="#26211e" stroke-width="1.6"/>',
        '    <circle cx="130" cy="208" r="7" fill="#fff8d6" stroke="#26211e" stroke-width="1.5"/>',
        '    <!-- Faceless Cracked Ivory-Gold Mirror Mask -->',
        '    <ellipse cx="130" cy="112" rx="36" ry="42" fill="url(#' + p + 'mask)" stroke="#26211e" stroke-width="2.2"/>',
        '    <!-- Crown & Horns -->',
        '    <path d="M94,94 Q130,50 166,94 L152,74 L130,44 L108,74 Z" fill="#f5c242" stroke="#26211e" stroke-width="1.8"/>',
        '    <!-- Mask Crack & Glowing Crimson-Gold Third Eye Seal -->',
        '    <path d="M130,74 L124,96 L134,114 L128,142" fill="none" stroke="#3b2f24" stroke-width="1.6" opacity="0.65"/>',
        '    <path d="M130,90 L137,112 L130,134 L123,112 Z" fill="#d93829" stroke="#f5c242" stroke-width="1.4"/>',
        '    <circle cx="130" cy="112" r="4" fill="#fff8dc"/>',
        '    <!-- Twin Floating Gilded Spirit Blades -->',
        '    <g class="boss-weapon-arm">',
        '      <g transform="translate(66, 198) rotate(24)">',
        '        <rect x="-2.5" y="0" width="5" height="14" rx="2" fill="#2c2422" stroke="#f5c242" stroke-width="1.2"/>',
        '        <path d="M-9,-2 L0,-8 L9,-2 L4,3 L-4,3 Z" fill="#f5c242" stroke="#26211e" stroke-width="1.2"/>',
        '        <path d="M-4,-2 L-3,-86 L0,-102 L3,-86 L4,-2 Z" fill="url(#' + p + 'blade)" stroke="#26211e" stroke-width="1.5"/>',
        '      </g>',
        '      <g transform="translate(46, 218) rotate(36)">',
        '        <rect x="-2" y="0" width="4" height="12" rx="2" fill="#2c2422" stroke="#8578ff" stroke-width="1.2"/>',
        '        <path d="M-3,-2 L-2,-72 L0,-86 L2,-72 L3,-2 Z" fill="url(#' + p + 'blade)" stroke="#26211e" stroke-width="1.4"/>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>'
      ].join('\n');
    }

    if (stageId === 'stage_jiangnan') {
      // 江南煙雨・柳疏狂 (Handsome Folding-Fan Gentleman & Leg Master)
      return [
        '<svg class="boss-svg boss-stage-jiangnan" viewBox="-15 -5 290 330" width="100%" height="100%" aria-label="柳疏狂">',
        '  <defs>',
        '    <linearGradient id="' + p + 'robe" x1="0" y1="0" x2="0.4" y2="1">',
        '      <stop offset="0%" stop-color="#f5f7f6"/>',
        '      <stop offset="55%" stop-color="#4e8088"/>',
        '      <stop offset="100%" stop-color="#1e3740"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#fde8da"/>',
        '      <stop offset="100%" stop-color="#efd0be"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'fan" x1="0" y1="0" x2="1" y2="1">',
        '      <stop offset="0%" stop-color="#fffdf6"/>',
        '      <stop offset="100%" stop-color="#d7e6df"/>',
        '    </linearGradient>',
        '  </defs>',
        '  <ellipse cx="132" cy="292" rx="48" ry="9" fill="#1b2c32" opacity="0.22"/>',
        '  <g class="boss-rig">',
        '    <!-- Back flowing hair & celadon ribbon tails -->',
        '    <path d="M138,118 C166,134 176,178 168,214 C154,200 144,174 138,146 Z" fill="#1b1c24" stroke="#26211e" stroke-width="1.6"/>',
        '    <path d="M136,68 C168,78 184,104 190,132" fill="none" stroke="#53a4a0" stroke-width="4" stroke-linecap="round"/>',
        '    <path d="M134,72 C160,86 172,112 174,142" fill="none" stroke="#a6dbd7" stroke-width="2.4" stroke-linecap="round"/>',
        '    <!-- Standing back leg -->',
        '    <g class="boss-stand-leg">',
        '      <rect x="138" y="242" width="14" height="40" rx="5" fill="#1f282e" stroke="#26211e" stroke-width="1.8"/>',
        '      <path d="M134,276 L154,276 Q156,286 138,286 Z" fill="#171e24" stroke="#26211e" stroke-width="1.6"/>',
        '    </g>',
        '    <!-- Articulated kicking front leg & wind arc -->',
        '    <g class="boss-kick-leg">',
        '      <path d="M104,234 L124,234 L122,276 L102,276 Z" fill="#212d34" stroke="#26211e" stroke-width="1.8"/>',
        '      <path d="M90,276 L122,270 L122,285 Q102,288 88,284 Z" fill="#182128" stroke="#d4b46a" stroke-width="1.5"/>',
        '      <path class="boss-kick-arc" d="M56,192 Q22,232 48,274 Q36,236 74,206 Z" fill="#b8f5ef" stroke="#47a8a2" stroke-width="1.4" opacity="0"/>',
        '    </g>',
        '    <!-- Ivory-celadon flowing scholar robe -->',
        '    <path d="M94,160 L166,160 L172,246 Q130,256 88,244 Z" fill="url(#' + p + 'robe)" stroke="#26211e" stroke-width="2.1"/>',
        '    <path d="M104,160 L130,202 L156,160" fill="#fbfcf9" stroke="#26211e" stroke-width="1.6"/>',
        '    <path d="M112,162 L130,192 L148,162" fill="none" stroke="#d4b46a" stroke-width="1.8"/>',
        '    <!-- Celadon sash & jade pendant tassel -->',
        '    <rect x="92" y="198" width="76" height="12" rx="4" fill="#3a7d7c" stroke="#26211e" stroke-width="1.6"/>',
        '    <circle cx="136" cy="204" r="5.5" fill="#dff8f3" stroke="#d4b46a" stroke-width="1.5"/>',
        '    <path d="M136,210 L133,240 M139,210 L142,236" stroke="#85cfc8" stroke-width="2" stroke-linecap="round"/>',
        '    <!-- Head -->',
        '    <circle cx="130" cy="114" r="37" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.1"/>',
        '    <!-- High topknot & white jade crown -->',
        '    <path d="M92,108 C92,70 112,64 130,64 C148,64 168,70 168,108 L158,92 Q130,84 102,92 Z" fill="#1b1c24" stroke="#26211e" stroke-width="2"/>',
        '    <path d="M94,94 L90,126 M166,94 L170,124" stroke="#1b1c24" stroke-width="5" stroke-linecap="round"/>',
        '    <circle cx="130" cy="59" r="12" fill="#1b1c24" stroke="#26211e" stroke-width="1.8"/>',
        '    <path d="M117,64 L122,49 L130,54 L138,49 L143,64 Z" fill="#f7fcfb" stroke="#53a4a0" stroke-width="1.6"/>',
        '    <circle cx="130" cy="57" r="2.8" fill="#d4b46a"/>',
        '    <!-- Handsome phoenix eyes & composed smirk -->',
        '    <path d="M101,105 Q111,100 120,106" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round"/>',
        '    <path d="M140,106 Q149,100 159,105" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round"/>',
        '    <ellipse cx="110" cy="113" rx="4.2" ry="3.2" fill="#1e242b"/>',
        '    <circle cx="109" cy="112" r="1.4" fill="#ffffff"/>',
        '    <ellipse cx="150" cy="113" rx="4.2" ry="3.2" fill="#1e242b"/>',
        '    <circle cx="149" cy="112" r="1.4" fill="#ffffff"/>',
        '    <path d="M124,132 Q132,135 139,130" fill="none" stroke="#8a5248" stroke-width="2" stroke-linecap="round"/>',
        '    <!-- Folding Fan Arm (Open/Closed toggled by data-fan) -->',
        '    <g class="boss-weapon-arm">',
        '      <path d="M100,170 C80,180 72,196 80,210 L94,206 C90,196 96,184 108,176 Z" fill="#f5f7f6" stroke="#26211e" stroke-width="1.8"/>',
        '      <circle cx="84" cy="206" r="6.5" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.6"/>',
        '      <!-- Open Folding Fan -->',
        '      <g class="boss-fan-open" transform="translate(80, 202) rotate(-18)">',
        '        <path d="M0,0 L-42,-30 A52,52 0 0,1 30,-42 Z" fill="url(#' + p + 'fan)" stroke="#26211e" stroke-width="1.6"/>',
        '        <path d="M-32,-22 A42,42 0 0,1 22,-32" fill="none" stroke="#d4b46a" stroke-width="2"/>',
        '        <path d="M-18,-18 Q-6,-32 6,-22 Q12,-28 18,-26" fill="none" stroke="#3a7d7c" stroke-width="2" stroke-linecap="round"/>',
        '        <line x1="0" y1="0" x2="-28" y2="-20" stroke="#7a5b3e" stroke-width="1.2"/>',
        '        <line x1="0" y1="0" x2="-14" y2="-28" stroke="#7a5b3e" stroke-width="1.2"/>',
        '        <line x1="0" y1="0" x2="2" y2="-32" stroke="#7a5b3e" stroke-width="1.2"/>',
        '        <line x1="0" y1="0" x2="18" y2="-26" stroke="#7a5b3e" stroke-width="1.2"/>',
        '        <circle cx="0" cy="0" r="3" fill="#d4b46a" stroke="#26211e" stroke-width="1.2"/>',
        '      </g>',
        '      <!-- Closed Folding Fan Baton -->',
        '      <g class="boss-fan-closed" transform="translate(82, 204) rotate(22)">',
        '        <rect x="-3" y="-56" width="6" height="58" rx="2.5" fill="#2c2420" stroke="#d4b46a" stroke-width="1.4"/>',
        '        <line x1="0" y1="-50" x2="0" y2="-8" stroke="#fff9e6" stroke-width="1.4"/>',
        '        <circle cx="0" cy="1" r="3" fill="#d4b46a"/>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>'
      ].join('\n');
    }

    if (stageId === 'stage2') {
      // 開封瓦肆・醉刀客
      return [
        '<svg class="boss-svg boss-stage2" viewBox="0 0 260 320" width="100%" height="100%" aria-label="醉刀客">',
        '  <defs>',
        '    <linearGradient id="' + p + 'robe" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#5a4c6e"/>',
        '      <stop offset="100%" stop-color="#2c2438"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#f7dac6"/>',
        '      <stop offset="100%" stop-color="#e5bfa6"/>',
        '    </linearGradient>',
        '  </defs>',
        '  <ellipse cx="132" cy="292" rx="50" ry="10" fill="#1e1b18" opacity="0.2"/>',
        '  <g class="boss-rig">',
        '    <!-- Wine gourd at waist -->',
        '    <ellipse cx="174" cy="212" rx="12" ry="14" fill="#d99b38" stroke="#26211e" stroke-width="2"/>',
        '    <ellipse cx="176" cy="194" rx="8" ry="9" fill="#e5af52" stroke="#26211e" stroke-width="1.8"/>',
        '    <path d="M168,200 L182,200" stroke="#c9372c" stroke-width="3"/>',
        '    <!-- Legs -->',
        '    <rect x="108" y="246" width="14" height="36" rx="4" fill="#2b2633" stroke="#26211e" stroke-width="1.8"/>',
        '    <rect x="140" y="246" width="14" height="36" rx="4" fill="#2b2633" stroke="#26211e" stroke-width="1.8"/>',
        '    <!-- Robe torso -->',
        '    <path d="M92,162 L170,162 L178,254 Q130,264 86,254 Z" fill="url(#' + p + 'robe)" stroke="#26211e" stroke-width="2.2"/>',
        '    <path d="M116,162 L138,196 M146,162 L120,198" stroke="#d4b46a" stroke-width="2.5"/>',
        '    <rect x="92" y="202" width="78" height="14" rx="4" fill="#9c2c24" stroke="#26211e" stroke-width="1.8"/>',
        '    <!-- Head -->',
        '    <circle cx="130" cy="112" r="40" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.2"/>',
        '    <!-- Rosy drunk cheeks -->',
        '    <ellipse cx="106" cy="122" rx="9" ry="5" fill="#e86a5e" opacity="0.55"/>',
        '    <ellipse cx="150" cy="122" rx="9" ry="5" fill="#e86a5e" opacity="0.55"/>',
        '    <!-- Half-lidded sharp eyes -->',
        '    <path d="M100,108 L118,112" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
        '    <circle cx="110" cy="115" r="4" fill="#26211e"/>',
        '    <path d="M140,112 L158,108" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
        '    <circle cx="148" cy="115" r="4" fill="#26211e"/>',
        '    <path d="M118,134 Q128,129 138,135" fill="none" stroke="#63352f" stroke-width="2.2" stroke-linecap="round"/>',
        '    <!-- Tilted straw hat -->',
        '    <g transform="rotate(11 130 78)">',
        '      <path d="M68,84 Q130,36 194,84 Q130,96 68,84 Z" fill="#c79e59" stroke="#26211e" stroke-width="2.2"/>',
        '      <path d="M92,76 Q130,52 168,76" fill="none" stroke="#856330" stroke-width="1.6"/>',
        '    </g>',
        '    <!-- Arm & Curved Saber facing left -->',
        '    <g class="boss-weapon-arm">',
        '      <path d="M98,172 C76,184 68,202 74,218 L88,218 C86,204 92,192 106,184 Z" fill="url(#' + p + 'robe)" stroke="#26211e" stroke-width="2"/>',
        '      <circle cx="78" cy="216" r="7" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.8"/>',
        '      <g transform="translate(76, 214) rotate(28)">',
        '        <rect x="-3" y="0" width="6" height="18" rx="2" fill="#3a231c" stroke="#26211e" stroke-width="1.4"/>',
        '        <rect x="-10" y="-4" width="20" height="5" rx="2" fill="#d9a441" stroke="#26211e" stroke-width="1.4"/>',
        '        <path d="M-4,-4 C-8,-44 -12,-82 -2,-106 C10,-86 8,-44 4,-4 Z" fill="#d9e2ec" stroke="#26211e" stroke-width="1.8"/>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>'
      ].join('\n');
    }

    if (stageId === 'stage3') {
      // 河西玉門・玄甲刀魁
      return [
        '<svg class="boss-svg boss-stage3" viewBox="0 0 260 320" width="100%" height="100%" aria-label="玄甲刀魁">',
        '  <defs>',
        '    <linearGradient id="' + p + 'armor" x1="0" y1="0" x2="1" y2="1">',
        '      <stop offset="0%" stop-color="#3b404d"/>',
        '      <stop offset="100%" stop-color="#171920"/>',
        '    </linearGradient>',
        '    <linearGradient id="' + p + 'cape" x1="0" y1="0" x2="0" y2="1">',
        '      <stop offset="0%" stop-color="#9e2420"/>',
        '      <stop offset="100%" stop-color="#4d1110"/>',
        '    </linearGradient>',
        '  </defs>',
        '  <ellipse cx="132" cy="292" rx="54" ry="10" fill="#1e1b18" opacity="0.24"/>',
        '  <g class="boss-rig">',
        '    <!-- Flowing war cape -->',
        '    <path d="M138,158 L208,268 Q166,282 114,264 Z" fill="url(#' + p + 'cape)" stroke="#26211e" stroke-width="2"/>',
        '    <!-- Armored boots -->',
        '    <rect x="104" y="246" width="16" height="38" rx="4" fill="#1d1f26" stroke="#26211e" stroke-width="2"/>',
        '    <rect x="142" y="246" width="16" height="38" rx="4" fill="#1d1f26" stroke="#26211e" stroke-width="2"/>',
        '    <!-- Heavy armor torso -->',
        '    <path d="M86,158 L174,158 L170,250 Q130,258 90,250 Z" fill="url(#' + p + 'armor)" stroke="#26211e" stroke-width="2.2"/>',
        '    <path d="M96,174 L164,174 L156,210 L104,210 Z" fill="#2a2e38" stroke="#d4a347" stroke-width="2"/>',
        '    <circle cx="130" cy="192" r="9" fill="#d4a347" stroke="#26211e" stroke-width="1.6"/>',
        '    <!-- Spiked pauldrons -->',
        '    <path d="M74,166 Q92,146 112,162 L106,184 L74,180 Z" fill="#2c303b" stroke="#d4a347" stroke-width="2"/>',
        '    <path d="M186,166 Q168,146 148,162 L154,184 L186,180 Z" fill="#2c303b" stroke="#d4a347" stroke-width="2"/>',
        '    <!-- Helmeted Head -->',
        '    <circle cx="130" cy="112" r="38" fill="#d9b79c" stroke="#26211e" stroke-width="2.2"/>',
        '    <!-- Dark Iron Helmet + Gold Plume -->',
        '    <path d="M86,110 C86,66 114,56 130,56 C146,56 174,66 174,110 L164,96 L130,104 L96,96 Z" fill="url(#' + p + 'armor)" stroke="#26211e" stroke-width="2.2"/>',
        '    <path d="M130,34 L138,58 L122,58 Z" fill="#c9372c" stroke="#d4a347" stroke-width="1.6"/>',
        '    <!-- Fierce glowing eyes -->',
        '    <path d="M98,110 L118,116" stroke="#26211e" stroke-width="3.2" stroke-linecap="round"/>',
        '    <ellipse cx="109" cy="118" rx="4.5" ry="3" fill="#ff5a36"/>',
        '    <path d="M162,110 L142,116" stroke="#26211e" stroke-width="3.2" stroke-linecap="round"/>',
        '    <ellipse cx="151" cy="118" rx="4.5" ry="3" fill="#ff5a36"/>',
        '    <!-- Scowl -->',
        '    <path d="M118,136 Q130,130 142,136" fill="none" stroke="#4f2a24" stroke-width="2.4" stroke-linecap="round"/>',
        '    <!-- Long Modao pole-blade -->',
        '    <g class="boss-weapon-arm">',
        '      <circle cx="78" cy="212" r="8" fill="#2a2e38" stroke="#d4a347" stroke-width="1.8"/>',
        '      <g transform="translate(76, 212) rotate(22)">',
        '        <rect x="-3" y="-10" width="6" height="72" rx="2" fill="#3a2820" stroke="#26211e" stroke-width="1.5"/>',
        '        <rect x="-9" y="-14" width="18" height="6" rx="2" fill="#d4a347" stroke="#26211e" stroke-width="1.4"/>',
        '        <path d="M-5,-14 L-6,-116 L4,-134 L8,-110 L5,-14 Z" fill="#cfd6e3" stroke="#26211e" stroke-width="1.8"/>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>'
      ].join('\n');
    }

    // Default: stage1 — 清河竹林・鐵衣武師
    return [
      '<svg class="boss-svg boss-stage1" viewBox="0 0 260 320" width="100%" height="100%" aria-label="鐵衣武師">',
      '  <defs>',
      '    <linearGradient id="' + p + 'tunic" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#5d6864"/>',
      '      <stop offset="100%" stop-color="#2b3330"/>',
      '    </linearGradient>',
      '    <linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#f2cfb6"/>',
      '      <stop offset="100%" stop-color="#dfb193"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <ellipse cx="132" cy="292" rx="50" ry="10" fill="#1e1b18" opacity="0.2"/>',
      '  <g class="boss-rig">',
      '    <!-- Boots -->',
      '    <rect x="106" y="246" width="15" height="36" rx="4" fill="#2a2826" stroke="#26211e" stroke-width="1.8"/>',
      '    <rect x="139" y="246" width="15" height="36" rx="4" fill="#2a2826" stroke="#26211e" stroke-width="1.8"/>',
      '    <!-- Martial Guard Outfit -->',
      '    <path d="M90,162 L170,162 L174,250 Q130,260 86,250 Z" fill="url(#' + p + 'tunic)" stroke="#26211e" stroke-width="2.2"/>',
      '    <!-- Iron shoulder plates -->',
      '    <path d="M80,168 Q96,152 112,166 L108,184 L80,180 Z" fill="#6f787d" stroke="#26211e" stroke-width="1.8"/>',
      '    <path d="M180,168 Q164,152 148,166 L152,184 L180,180 Z" fill="#6f787d" stroke="#26211e" stroke-width="1.8"/>',
      '    <rect x="90" y="200" width="80" height="14" rx="4" fill="#4f3b2c" stroke="#26211e" stroke-width="1.8"/>',
      '    <!-- Head -->',
      '    <circle cx="130" cy="114" r="39" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.2"/>',
      '    <!-- Topknot & Red Headband -->',
      '    <circle cx="130" cy="64" r="12" fill="#232024" stroke="#26211e" stroke-width="1.8"/>',
      '    <path d="M90,104 C90,72 110,68 130,68 C150,68 170,72 170,104 L156,92 L104,92 Z" fill="#232024" stroke="#26211e" stroke-width="2"/>',
      '    <rect x="90" y="88" width="80" height="10" rx="3" fill="#b8342b" stroke="#26211e" stroke-width="1.6"/>',
      '    <!-- Determined eyes -->',
      '    <path d="M100,108 L118,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '    <circle cx="110" cy="116" r="4.5" fill="#26211e"/>',
      '    <circle cx="109" cy="114.5" r="1.5" fill="#ffffff"/>',
      '    <path d="M160,108 L142,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '    <circle cx="150" cy="116" r="4.5" fill="#26211e"/>',
      '    <circle cx="149" cy="114.5" r="1.5" fill="#ffffff"/>',
      '    <!-- Short goatee & mouth -->',
      '    <path d="M120,134 Q130,130 140,134" fill="none" stroke="#5c362c" stroke-width="2.2" stroke-linecap="round"/>',
      '    <path d="M124,145 L136,145 L130,156 Z" fill="#232024"/>',
      '    <!-- Heavy broadsword -->',
      '    <g class="boss-weapon-arm">',
      '      <path d="M98,174 C76,184 68,204 76,220 L90,218 C88,204 94,192 106,184 Z" fill="url(#' + p + 'tunic)" stroke="#26211e" stroke-width="2"/>',
      '      <circle cx="80" cy="216" r="7" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.8"/>',
      '      <g transform="translate(76, 214) rotate(26)">',
      '        <rect x="-3" y="0" width="6" height="16" rx="2" fill="#3a2820" stroke="#26211e" stroke-width="1.4"/>',
      '        <rect x="-11" y="-4" width="22" height="5" rx="2" fill="#8b9499" stroke="#26211e" stroke-width="1.4"/>',
      '        <path d="M-6,-4 L-8,-92 L2,-106 L8,-86 L6,-4 Z" fill="#bcc4cc" stroke="#26211e" stroke-width="1.8"/>',
      '      </g>',
      '    </g>',
      '  </g>',
      '</svg>'
    ].join('\n');
  }

  var bossStateTimers = new WeakMap();

  function buildStage1TwinSvg(p) {
    return [
      '<svg class="boss-svg boss-stage1 boss-stage1-twin" viewBox="-25 0 330 320" width="100%" height="100%" aria-label="鐵衣雙師">',
      '  <defs>',
      '    <linearGradient id="' + p + 'tunic" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#5d6864"/>',
      '      <stop offset="100%" stop-color="#2b3330"/>',
      '    </linearGradient>',
      '    <linearGradient id="' + p + 'allyTunic" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#3c526b"/>',
      '      <stop offset="100%" stop-color="#1d2738"/>',
      '    </linearGradient>',
      '    <linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#f2cfb6"/>',
      '      <stop offset="100%" stop-color="#dfb193"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <!-- Second Leaping-In Ally Martial Master (Back-Right) -->',
      '  <g transform="translate(74, -4) scale(0.88)">',
      '    <ellipse cx="132" cy="292" rx="46" ry="9" fill="#1e1b18" opacity="0.2"/>',
      '    <g class="boss-ally-rig">',
      '      <rect x="106" y="246" width="15" height="36" rx="4" fill="#1d212b" stroke="#26211e" stroke-width="1.8"/>',
      '      <rect x="139" y="246" width="15" height="36" rx="4" fill="#1d212b" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M90,162 L170,162 L174,250 Q130,260 86,250 Z" fill="url(#' + p + 'allyTunic)" stroke="#26211e" stroke-width="2.2"/>',
      '      <path d="M80,168 Q96,152 112,166 L108,184 L80,180 Z" fill="#5e6b82" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M180,168 Q164,152 148,166 L152,184 L180,180 Z" fill="#5e6b82" stroke="#26211e" stroke-width="1.8"/>',
      '      <rect x="90" y="200" width="80" height="14" rx="4" fill="#2e4a52" stroke="#26211e" stroke-width="1.8"/>',
      '      <circle cx="130" cy="114" r="39" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.2"/>',
      '      <circle cx="130" cy="64" r="12" fill="#1c2029" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M90,104 C90,72 110,68 130,68 C150,68 170,72 170,104 L156,92 L104,92 Z" fill="#1c2029" stroke="#26211e" stroke-width="2"/>',
      '      <rect x="90" y="88" width="80" height="10" rx="3" fill="#2c8480" stroke="#26211e" stroke-width="1.6"/>',
      '      <path d="M100,108 L118,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '      <circle cx="110" cy="116" r="4.5" fill="#26211e"/>',
      '      <circle cx="109" cy="114.5" r="1.5" fill="#ffffff"/>',
      '      <path d="M160,108 L142,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '      <circle cx="150" cy="116" r="4.5" fill="#26211e"/>',
      '      <circle cx="149" cy="114.5" r="1.5" fill="#ffffff"/>',
      '      <path d="M120,134 Q130,130 140,134" fill="none" stroke="#5c362c" stroke-width="2.2" stroke-linecap="round"/>',
      '      <g class="boss-ally-weapon-arm">',
      '        <path d="M98,174 C76,184 68,204 76,220 L90,218 C88,204 94,192 106,184 Z" fill="url(#' + p + 'allyTunic)" stroke="#26211e" stroke-width="2"/>',
      '        <circle cx="80" cy="216" r="7" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.8"/>',
      '        <g transform="translate(76, 214) rotate(28)">',
      '          <rect x="-2.5" y="-12" width="5" height="92" rx="2" fill="#4f3524" stroke="#26211e" stroke-width="1.4"/>',
      '          <path d="M-7,-90 L0,-116 L7,-90 L3,-84 L-3,-84 Z" fill="#d9e4ee" stroke="#26211e" stroke-width="1.6"/>',
      '          <path d="M-3,-84 Q-12,-72 -6,-62" fill="none" stroke="#c9372c" stroke-width="2.4" stroke-linecap="round"/>',
      '        </g>',
      '      </g>',
      '    </g>',
      '  </g>',
      '  <!-- Main Iron Martial Master (Front-Left) -->',
      '  <g transform="translate(-18, 8) scale(0.92)">',
      '    <ellipse cx="132" cy="292" rx="50" ry="10" fill="#1e1b18" opacity="0.22"/>',
      '    <g class="boss-rig">',
      '      <rect x="106" y="246" width="15" height="36" rx="4" fill="#2a2826" stroke="#26211e" stroke-width="1.8"/>',
      '      <rect x="139" y="246" width="15" height="36" rx="4" fill="#2a2826" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M90,162 L170,162 L174,250 Q130,260 86,250 Z" fill="url(#' + p + 'tunic)" stroke="#26211e" stroke-width="2.2"/>',
      '      <path d="M80,168 Q96,152 112,166 L108,184 L80,180 Z" fill="#6f787d" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M180,168 Q164,152 148,166 L152,184 L180,180 Z" fill="#6f787d" stroke="#26211e" stroke-width="1.8"/>',
      '      <rect x="90" y="200" width="80" height="14" rx="4" fill="#4f3b2c" stroke="#26211e" stroke-width="1.8"/>',
      '      <circle cx="130" cy="114" r="39" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.2"/>',
      '      <circle cx="130" cy="64" r="12" fill="#232024" stroke="#26211e" stroke-width="1.8"/>',
      '      <path d="M90,104 C90,72 110,68 130,68 C150,68 170,72 170,104 L156,92 L104,92 Z" fill="#232024" stroke="#26211e" stroke-width="2"/>',
      '      <rect x="90" y="88" width="80" height="10" rx="3" fill="#b8342b" stroke="#26211e" stroke-width="1.6"/>',
      '      <path d="M100,108 L118,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '      <circle cx="110" cy="116" r="4.5" fill="#26211e"/>',
      '      <circle cx="109" cy="114.5" r="1.5" fill="#ffffff"/>',
      '      <path d="M160,108 L142,113" stroke="#26211e" stroke-width="3" stroke-linecap="round"/>',
      '      <circle cx="150" cy="116" r="4.5" fill="#26211e"/>',
      '      <circle cx="149" cy="114.5" r="1.5" fill="#ffffff"/>',
      '      <path d="M120,134 Q130,130 140,134" fill="none" stroke="#5c362c" stroke-width="2.2" stroke-linecap="round"/>',
      '      <path d="M124,145 L136,145 L130,156 Z" fill="#232024"/>',
      '      <g class="boss-weapon-arm">',
      '        <path d="M98,174 C76,184 68,204 76,220 L90,218 C88,204 94,192 106,184 Z" fill="url(#' + p + 'tunic)" stroke="#26211e" stroke-width="2"/>',
      '        <circle cx="80" cy="216" r="7" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.8"/>',
      '        <g transform="translate(76, 214) rotate(26)">',
      '          <rect x="-3" y="0" width="6" height="16" rx="2" fill="#3a2820" stroke="#26211e" stroke-width="1.4"/>',
      '          <rect x="-11" y="-4" width="22" height="5" rx="2" fill="#8b9499" stroke="#26211e" stroke-width="1.4"/>',
      '          <path d="M-6,-4 L-8,-92 L2,-106 L8,-86 L6,-4 Z" fill="#bcc4cc" stroke="#26211e" stroke-width="1.8"/>',
      '        </g>',
      '      </g>',
      '    </g>',
      '  </g>',
      '</svg>'
    ].join('\n');
  }

  function buildStage2DrunkPhase2Svg(p) {
    return [
      '<svg class="boss-svg boss-stage2 boss-stage2-phase2" viewBox="0 0 260 320" width="100%" height="100%" aria-label="飲醉狂刀">',
      '  <defs>',
      '    <linearGradient id="' + p + 'robe" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#6b2538"/>',
      '      <stop offset="100%" stop-color="#29121e"/>',
      '    </linearGradient>',
      '    <linearGradient id="' + p + 'skin" x1="0" y1="0" x2="0" y2="1">',
      '      <stop offset="0%" stop-color="#f8cbb8"/>',
      '      <stop offset="100%" stop-color="#e89c84"/>',
      '    </linearGradient>',
      '    <linearGradient id="' + p + 'madBlade" x1="0" y1="0" x2="1" y2="0">',
      '      <stop offset="0%" stop-color="#ff9d47"/>',
      '      <stop offset="50%" stop-color="#fff0c2"/>',
      '      <stop offset="100%" stop-color="#d93829"/>',
      '    </linearGradient>',
      '  </defs>',
      '  <ellipse cx="132" cy="292" rx="52" ry="10" fill="#2e0f12" opacity="0.28"/>',
      '  <g class="boss-rig">',
      '    <!-- Uncorked overflowing wine gourd & rising fumes -->',
      '    <circle cx="186" cy="176" r="5" fill="#ffd970" opacity="0.72"/>',
      '    <circle cx="195" cy="160" r="3.8" fill="#ffb84d" opacity="0.64"/>',
      '    <circle cx="178" cy="152" r="3" fill="#ffe89c" opacity="0.6"/>',
      '    <ellipse cx="174" cy="212" rx="13" ry="15" fill="#e69b2e" stroke="#26211e" stroke-width="2"/>',
      '    <ellipse cx="176" cy="194" rx="8" ry="9" fill="#f7be4f" stroke="#26211e" stroke-width="1.8"/>',
      '    <path d="M168,200 L182,200" stroke="#e03a26" stroke-width="3.2"/>',
      '    <rect x="108" y="246" width="14" height="36" rx="4" fill="#261722" stroke="#26211e" stroke-width="1.8"/>',
      '    <rect x="140" y="246" width="14" height="36" rx="4" fill="#261722" stroke="#26211e" stroke-width="1.8"/>',
      '    <path d="M92,162 L170,162 L178,254 Q130,264 86,254 Z" fill="url(#' + p + 'robe)" stroke="#26211e" stroke-width="2.2"/>',
      '    <path d="M116,162 L138,196 M146,162 L120,198" stroke="#f5c242" stroke-width="2.6"/>',
      '    <rect x="92" y="202" width="78" height="14" rx="4" fill="#d93829" stroke="#26211e" stroke-width="1.8"/>',
      '    <circle cx="130" cy="112" r="40" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="2.2"/>',
      '    <ellipse cx="106" cy="122" rx="11" ry="6" fill="#e6392e" opacity="0.72"/>',
      '    <ellipse cx="150" cy="122" rx="11" ry="6" fill="#e6392e" opacity="0.72"/>',
      '    <!-- Glowing crazed drunk eyes -->',
      '    <path d="M98,106 L118,112" stroke="#26211e" stroke-width="3.2" stroke-linecap="round"/>',
      '    <circle cx="110" cy="115" r="4.5" fill="#ff4726"/>',
      '    <circle cx="110" cy="115" r="1.8" fill="#fff2b2"/>',
      '    <path d="M140,112 L160,106" stroke="#26211e" stroke-width="3.2" stroke-linecap="round"/>',
      '    <circle cx="148" cy="115" r="4.5" fill="#ff4726"/>',
      '    <circle cx="148" cy="115" r="1.8" fill="#fff2b2"/>',
      '    <path d="M117,133 Q128,140 139,132" fill="none" stroke="#6e1e18" stroke-width="2.4" stroke-linecap="round"/>',
      '    <g transform="rotate(15 130 78)">',
      '      <path d="M68,84 Q130,36 194,84 Q130,96 68,84 Z" fill="#b87e35" stroke="#26211e" stroke-width="2.2"/>',
      '      <path d="M92,76 Q130,52 168,76" fill="none" stroke="#6e471a" stroke-width="1.6"/>',
      '    </g>',
      '    <g class="boss-weapon-arm">',
      '      <path d="M98,172 C76,184 68,202 74,218 L88,218 C86,204 92,192 106,184 Z" fill="url(#' + p + 'robe)" stroke="#26211e" stroke-width="2"/>',
      '      <circle cx="78" cy="216" r="7" fill="url(#' + p + 'skin)" stroke="#26211e" stroke-width="1.8"/>',
      '      <g transform="translate(76, 214) rotate(28)">',
      '        <rect x="-3" y="0" width="6" height="18" rx="2" fill="#3a231c" stroke="#26211e" stroke-width="1.4"/>',
      '        <rect x="-10" y="-4" width="20" height="5" rx="2" fill="#f5c242" stroke="#26211e" stroke-width="1.4"/>',
      '        <path d="M-4,-4 C-8,-44 -12,-82 -2,-108 C10,-86 8,-44 4,-4 Z" fill="url(#' + p + 'madBlade)" stroke="#26211e" stroke-width="1.8"/>',
      '      </g>',
      '    </g>',
      '  </g>',
      '</svg>'
    ].join('\n');
  }

  function renderChibiBoss(container, stageId, idPrefix, options) {
    if (!container) return;
    var p = idPrefix || 'boss_';
    var opts = options || {};
    var id = stageId || 'stage1';
    var phase = opts.phase || 1;

    if (id === 'stage1' && phase === 2) {
      container.innerHTML = buildStage1TwinSvg(p);
      container.dataset.phase = '2';
    } else if (id === 'stage2' && phase === 2) {
      container.innerHTML = buildStage2DrunkPhase2Svg(p);
      container.dataset.phase = '2';
    } else if (id === 'stage4' && phase === 1 && YG.buildHeroineSvg) {
      var snap = YG.State ? YG.State.get() : null;
      var outfitId = opts.outfitId || (snap ? snap.equippedOutfit : 'qinghe');
      var hatEnabled = typeof opts.hatEnabled === 'boolean' ? opts.hatEnabled : (snap ? snap.hatEnabled : true);
      container.innerHTML = YG.buildHeroineSvg(outfitId, {
        idPrefix: p + 'shadow_',
        hatEnabled: hatEnabled,
        shadowBoss: true
      });
      container.dataset.hat = hatEnabled ? 'on' : 'off';
      container.dataset.phase = '1';
    } else {
      container.innerHTML = buildBossSvg(id, p);
      container.dataset.phase = String(phase);
    }

    container.dataset.stage = id;
    container.dataset.fan = 'open';
    container.dataset.attacker = 'main';
    if (!container.dataset.state) {
      container.dataset.state = 'idle';
    }
  }

  function setBossState(container, stateName, durationMs) {
    if (!container) return;
    var prev = bossStateTimers.get(container);
    if (prev) {
      clearTimeout(prev);
      bossStateTimers.delete(container);
    }

    container.dataset.state = 'idle';
    void container.offsetWidth;
    container.dataset.state = stateName;

    if (durationMs && durationMs > 0) {
      var t = setTimeout(function () {
        if (container.dataset.state === stateName) {
          container.dataset.state = 'idle';
        }
      }, durationMs);
      bossStateTimers.set(container, t);
    }
  }

  YG.renderChibiBoss = renderChibiBoss;
  YG.setBossState = setBossState;
})(window);
