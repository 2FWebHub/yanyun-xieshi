(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  function getHairBottomColor(id) {
    switch (id) {
      case 'suyue': return '#c9dde8';
      case 'chiyan': return '#3a2224';
      case 'huajian': return '#f0c497';
      case 'canghai': return '#5fd3e6';
      case 'qingqiu': return '#f2dff5';
      case 'xinghe': return '#5b4ca8';
      case 'fenghuang': return '#f29f38';
      case 'tiansheng': return '#fff8e2';
      default: return '#323645';
    }
  }

  function getSkirtBottomColor(id) {
    switch (id) {
      case 'suyue': return '#5e99b5';
      case 'chiyan': return '#7a1715';
      case 'huajian': return '#7a1c3f';
      case 'canghai': return '#163d5c';
      case 'qingqiu': return '#6e1d3f';
      case 'xinghe': return '#191a40';
      case 'fenghuang': return '#1c0c0e';
      case 'tiansheng': return '#185457';
      default: return '#18242c';
    }
  }

  function buildDefs(p, outfit) {
    var hairTop = outfit.palette.hair;
    var hairBot = getHairBottomColor(outfit.id);
    var prim = outfit.palette.primary;
    var sec = outfit.palette.secondary;
    var acc = outfit.palette.accent;
    var gold = outfit.palette.gold;

    return [
      '<defs>',
      '  <linearGradient id="' + p + 'skinGrad" x1="0" y1="0" x2="0" y2="1">',
      '    <stop offset="0%" stop-color="#fff4ea"/>',
      '    <stop offset="100%" stop-color="#f7dfd0"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'hairGrad" x1="0" y1="0" x2="0.2" y2="1">',
      '    <stop offset="0%" stop-color="' + hairTop + '"/>',
      '    <stop offset="100%" stop-color="' + hairBot + '"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'topGrad" x1="0" y1="0" x2="1" y2="1">',
      '    <stop offset="0%" stop-color="' + prim + '"/>',
      '    <stop offset="100%" stop-color="' + (outfit.id === 'qinghe' ? '#e3dcd0' : sec) + '"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'skirtGrad" x1="0" y1="0" x2="0" y2="1">',
      '    <stop offset="0%" stop-color="' + sec + '"/>',
      '    <stop offset="100%" stop-color="' + getSkirtBottomColor(outfit.id) + '"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'ribbonGrad" x1="0" y1="0" x2="1" y2="1">',
      '    <stop offset="0%" stop-color="' + acc + '" stop-opacity="0.9"/>',
      '    <stop offset="100%" stop-color="' + gold + '" stop-opacity="0.72"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'bladeGrad" x1="0" y1="0" x2="1" y2="0">',
      '    <stop offset="0%" stop-color="' + (outfit.id === 'xuanmo' ? '#495270' : '#d5e4ea') + '"/>',
      '    <stop offset="50%" stop-color="#ffffff"/>',
      '    <stop offset="100%" stop-color="' + outfit.slashColors[1] + '"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'hatGrad" x1="0" y1="0" x2="0" y2="1">',
      '    <stop offset="0%" stop-color="#8b6f47"/>',
      '    <stop offset="65%" stop-color="#5a452b"/>',
      '    <stop offset="100%" stop-color="#3a2c1c"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'veilGrad" x1="0" y1="0" x2="0" y2="1">',
      '    <stop offset="0%" stop-color="#1d2233" stop-opacity="0.52"/>',
      '    <stop offset="100%" stop-color="#4e5d8c" stop-opacity="0.1"/>',
      '  </linearGradient>',
      '  <radialGradient id="' + p + 'blushGrad" cx="0.5" cy="0.5" r="0.5">',
      '    <stop offset="0%" stop-color="#f28d85" stop-opacity="0.55"/>',
      '    <stop offset="100%" stop-color="#f28d85" stop-opacity="0"/>',
      '  </radialGradient>',
      '  <!-- Luxury Aura / Wing / Tail / Halo Gradients -->',
      '  <linearGradient id="' + p + 'wingGrad" x1="0" y1="0" x2="1" y2="1">',
      '    <stop offset="0%" stop-color="#ffef9e"/>',
      '    <stop offset="42%" stop-color="#f55c2a"/>',
      '    <stop offset="100%" stop-color="#7d1212"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'tailGrad" x1="0" y1="1" x2="0.4" y2="0">',
      '    <stop offset="0%" stop-color="#ffffff"/>',
      '    <stop offset="65%" stop-color="#f6d9f7"/>',
      '    <stop offset="100%" stop-color="#d67cd4"/>',
      '  </linearGradient>',
      '  <linearGradient id="' + p + 'dragonGrad" x1="0" y1="0" x2="1" y2="1">',
      '    <stop offset="0%" stop-color="#b8f9ff" stop-opacity="0.88"/>',
      '    <stop offset="55%" stop-color="#47b3cc" stop-opacity="0.72"/>',
      '    <stop offset="100%" stop-color="#1b5980" stop-opacity="0.55"/>',
      '  </linearGradient>',
      '  <radialGradient id="' + p + 'haloGrad" cx="0.5" cy="0.5" r="0.5">',
      '    <stop offset="0%" stop-color="' + gold + '" stop-opacity="0.45"/>',
      '    <stop offset="60%" stop-color="' + acc + '" stop-opacity="0.18"/>',
      '    <stop offset="100%" stop-color="' + acc + '" stop-opacity="0"/>',
      '  </radialGradient>',
      '  <filter id="' + p + 'shadowInk" color-interpolation-filters="sRGB">',
      '    <feColorMatrix type="matrix" values="0.22 0.08 0.08 0 0.02  0.04 0.14 0.08 0 0.01  0.10 0.08 0.30 0 0.06  0 0 0 1 0"/>',
      '  </filter>',
      '  <radialGradient id="' + p + 'demonAura" cx="0.5" cy="0.5" r="0.5">',
      '    <stop offset="0%" stop-color="#7c3aed" stop-opacity="0.38"/>',
      '    <stop offset="55%" stop-color="#be123c" stop-opacity="0.22"/>',
      '    <stop offset="100%" stop-color="#13091f" stop-opacity="0"/>',
      '  </radialGradient>',
      '</defs>'
    ].join('\n');
  }

  function buildGrandAura(p, outfit) {
    if (outfit.id === 'huajian') {
      // Peony floral gold wreath halo
      var petals = [];
      for (var i = 0; i < 8; i++) {
        var deg = i * 45;
        petals.push(
          '<g transform="rotate(' + deg + ' 126 155)">',
          '  <circle cx="126" cy="48" r="11" fill="#ffa3c4" stroke="#c43b68" stroke-width="1.3" opacity="0.9"/>',
          '  <circle cx="126" cy="48" r="5" fill="#ffe999"/>',
          '</g>'
        );
      }
      return [
        '<g class="chibi-grand-aura">',
        '  <circle cx="126" cy="155" r="112" fill="url(#' + p + 'haloGrad)"/>',
        '  <g class="chibi-aura-spin" style="transform-origin: 126px 155px;">',
        '    <circle cx="126" cy="155" r="106" fill="none" stroke="#f0c76e" stroke-width="3" stroke-dasharray="10 6"/>',
        '    <circle cx="126" cy="155" r="95" fill="none" stroke="#ff9ec0" stroke-width="1.8" opacity="0.75"/>',
        petals.join('\n'),
        '  </g>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'canghai') {
      // Coiling translucent water dragon spirit aura
      return [
        '<g class="chibi-grand-aura chibi-aura-float">',
        '  <circle cx="126" cy="155" r="116" fill="url(#' + p + 'haloGrad)"/>',
        '  <!-- Coiling Dragon Body -->',
        '  <path d="M22,226 C-12,174 10,82 78,42 C136,8 214,32 246,96 C272,148 256,222 204,252 C178,266 190,234 214,204 C236,174 232,102 184,74 C132,44 64,68 42,126 C26,168 38,202 58,224 Z" fill="url(#' + p + 'dragonGrad)" stroke="#1b5980" stroke-width="1.6"/>',
        '  <!-- Dragon Spine Scales -->',
        '  <path d="M36,136 L22,124 L38,116 L26,100 L46,96 L38,78 L60,78 L58,60 L78,64" fill="none" stroke="#e5c675" stroke-width="2.2" stroke-linejoin="round"/>',
        '  <!-- Dragon Head upper left -->',
        '  <g transform="translate(28, 224) rotate(-25)">',
        '    <path d="M0,0 C-14,-14 -18,-30 -4,-38 C8,-44 26,-34 28,-18 C28,-6 14,6 0,0 Z" fill="#6ce0f2" stroke="#164261" stroke-width="1.8"/>',
        '    <path d="M-2,-34 L-12,-54 M12,-36 L14,-56" stroke="#e5c675" stroke-width="2.6" stroke-linecap="round"/>',
        '    <circle cx="6" cy="-22" r="3.5" fill="#fff8c9"/>',
        '  </g>',
        '  <!-- Luminous Water Pearl -->',
        '  <circle cx="230" cy="84" r="10" fill="#d9fbff" stroke="#e5c675" stroke-width="2"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'qingqiu') {
      // 9 Fanned Fluffy Fox Tails
      var angles = [-68, -51, -34, -17, 0, 17, 34, 51, 68];
      var tails = [];
      for (var t = 0; t < angles.length; t++) {
        var a = angles[t];
        var len = t % 2 === 0 ? 154 : 142;
        tails.push(
          '<g transform="rotate(' + a + ' 126 226)">',
          '  <path d="M126,226 C104,190 98,' + (226 - len * 0.65) + ' 126,' + (226 - len) + ' C154,' + (226 - len * 0.65) + ' 148,190 126,226 Z" fill="url(#' + p + 'tailGrad)" stroke="#9e5aa8" stroke-width="1.5"/>',
          '  <path d="M118,' + (226 - len * 0.8) + ' Q126,' + (226 - len) + ' 134,' + (226 - len * 0.8) + '" fill="#e87ee8" opacity="0.6"/>',
          '</g>'
        );
      }
      return [
        '<g class="chibi-grand-aura chibi-tails-sway" style="transform-origin: 126px 226px;">',
        '  <circle cx="126" cy="155" r="118" fill="url(#' + p + 'haloGrad)"/>',
        tails.join('\n'),
        '  <!-- Fox-fire Wisps -->',
        '  <circle cx="24" cy="112" r="8" fill="#ea9cff" opacity="0.85"/>',
        '  <circle cx="228" cy="108" r="8" fill="#ea9cff" opacity="0.85"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'xinghe') {
      // Rotating Celestial Astrolabe Ring
      var ticks = [];
      for (var k = 0; k < 12; k++) {
        var ka = k * 30;
        ticks.push(
          '<g transform="rotate(' + ka + ' 126 150)">',
          '  <line x1="126" y1="22" x2="126" y2="34" stroke="#ffe999" stroke-width="2.4"/>',
          '  <circle cx="126" cy="40" r="3.2" fill="#ffe999"/>',
          '</g>'
        );
      }
      return [
        '<g class="chibi-grand-aura">',
        '  <circle cx="126" cy="150" r="128" fill="url(#' + p + 'haloGrad)"/>',
        '  <g class="chibi-aura-spin" style="transform-origin: 126px 150px;">',
        '    <circle cx="126" cy="150" r="124" fill="none" stroke="#f5cf6b" stroke-width="3"/>',
        '    <circle cx="126" cy="150" r="106" fill="none" stroke="#9ea4ff" stroke-width="2" stroke-dasharray="6 6"/>',
        '    <polygon points="126,28 230,210 22,210" fill="none" stroke="#f5cf6b" stroke-width="1.4" opacity="0.55"/>',
        '    <polygon points="126,272 230,90 22,90" fill="none" stroke="#9ea4ff" stroke-width="1.4" opacity="0.55"/>',
        ticks.join('\n'),
        '    <!-- Glowing Crescent & Star Nodes -->',
        '    <path d="M24,142 A14,14 0 1,0 38,162 A10,10 0 1,1 24,142 Z" fill="#ffe999"/>',
        '    <polygon points="228,136 232,147 243,150 232,153 228,164 224,153 213,150 224,147" fill="#ffe999"/>',
        '  </g>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'fenghuang') {
      // Massive Blazing Phoenix Wings
      return [
        '<g class="chibi-grand-aura">',
        '  <circle cx="126" cy="158" r="128" fill="url(#' + p + 'haloGrad)"/>',
        '  <!-- Left Wing -->',
        '  <g class="chibi-wing-left" style="transform-origin: 108px 176px;">',
        '    <path d="M108,176 C64,132 10,80 -28,62 C-14,102 6,128 38,144 C4,142 -24,126 -34,116 C-16,148 16,166 54,170 C18,180 -6,174 -20,168 C4,194 42,202 88,194 Z" fill="url(#' + p + 'wingGrad)" stroke="#4d0d0d" stroke-width="1.8" stroke-linejoin="round"/>',
        '    <path d="M98,176 C60,144 26,112 2,98 C16,126 38,146 72,162 Z" fill="#ffd257" opacity="0.82"/>',
        '  </g>',
        '  <!-- Right Wing -->',
        '  <g class="chibi-wing-right" style="transform-origin: 144px 176px;">',
        '    <path d="M144,176 C188,132 242,80 280,62 C266,102 246,128 214,144 C248,142 276,126 286,116 C268,148 236,166 198,170 C234,180 258,174 272,168 C248,194 210,202 164,194 Z" fill="url(#' + p + 'wingGrad)" stroke="#4d0d0d" stroke-width="1.8" stroke-linejoin="round"/>',
        '    <path d="M154,176 C192,144 226,112 250,98 C236,126 214,146 180,162 Z" fill="#ffd257" opacity="0.82"/>',
        '  </g>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'tiansheng') {
      // Colossal 12-Petal Dunhuang Lotus Mandala Halo
      var lotusPetals = [];
      for (var lp = 0; lp < 12; lp++) {
        var ldeg = lp * 30;
        lotusPetals.push(
          '<g transform="rotate(' + ldeg + ' 126 148)">',
          '  <path d="M126,14 L142,46 Q126,56 110,46 Z" fill="' + (lp % 2 === 0 ? '#f5c242' : '#288f8a') + '" stroke="#7d4c0c" stroke-width="1.4" opacity="0.92"/>',
          '  <circle cx="126" cy="24" r="3" fill="#fffbe0"/>',
          '</g>'
        );
      }
      return [
        '<g class="chibi-grand-aura">',
        '  <circle cx="126" cy="148" r="138" fill="url(#' + p + 'haloGrad)"/>',
        '  <g class="chibi-aura-spin" style="transform-origin: 126px 148px;">',
        '    <circle cx="126" cy="148" r="128" fill="none" stroke="#f5c242" stroke-width="4"/>',
        '    <circle cx="126" cy="148" r="112" fill="none" stroke="#e0422b" stroke-width="2" stroke-dasharray="12 5"/>',
        '    <circle cx="126" cy="148" r="96" fill="none" stroke="#288f8a" stroke-width="2"/>',
        lotusPetals.join('\n'),
        '  </g>',
        '  <!-- Inner Sacred Sun Disc -->',
        '  <circle cx="126" cy="116" r="56" fill="#fff4c2" opacity="0.55" stroke="#e6a825" stroke-width="2"/>',
        '</g>'
      ].join('\n');
    }

    return '';
  }

  function buildBackLayers(p, outfit) {
    var html = [];
    html.push(buildGrandAura(p, outfit));

    // Flowing celestial ribbons / back cloak
    if (outfit.id === 'suyue') {
      html.push(
        '<g class="chibi-ribbon-sway">',
        '  <path d="M98,176 C56,160 32,202 44,254 C52,276 68,268 70,244 C72,218 82,200 104,196 Z" fill="url(#' + p + 'ribbonGrad)" stroke="#5b90a8" stroke-width="1.2" opacity="0.82"/>',
        '  <path d="M148,174 C186,154 214,192 198,246 C190,268 176,258 176,236 C176,214 166,196 146,192 Z" fill="url(#' + p + 'ribbonGrad)" stroke="#5b90a8" stroke-width="1.2" opacity="0.72"/>',
        '</g>'
      );
    } else if (outfit.id === 'chiyan' || outfit.id === 'huajian' || outfit.id === 'canghai') {
      html.push(
        '<g class="chibi-ribbon-sway">',
        '  <path d="M88,170 C40,118 14,174 34,242 C44,274 70,268 68,238 C64,198 76,184 102,190 Z" fill="url(#' + p + 'ribbonGrad)" stroke="' + outfit.palette.gold + '" stroke-width="1.4"/>',
        '  <path d="M150,168 C196,120 226,174 206,242 C194,274 172,262 176,232 C180,196 168,184 146,188 Z" fill="url(#' + p + 'ribbonGrad)" stroke="' + outfit.palette.gold + '" stroke-width="1.4"/>',
        '</g>'
      );
    } else if (outfit.id === 'tiansheng') {
      // Triple oversized looping Feitian golden ribbons
      html.push(
        '<g class="chibi-ribbon-sway">',
        '  <path d="M86,170 C24,96 -14,158 14,246 C26,282 58,274 56,238 C52,196 68,182 100,190 Z" fill="url(#' + p + 'ribbonGrad)" stroke="#a86d11" stroke-width="1.6"/>',
        '  <path d="M154,168 C218,96 258,158 230,246 C218,282 186,274 190,238 C194,196 178,182 146,190 Z" fill="url(#' + p + 'ribbonGrad)" stroke="#a86d11" stroke-width="1.6"/>',
        '  <path d="M90,192 C40,218 22,262 46,284 C68,298 84,272 78,248 Z" fill="#288f8a" opacity="0.72" stroke="#f5c242" stroke-width="1.4"/>',
        '</g>'
      );
    } else if (outfit.id === 'xuanmo' || outfit.id === 'xinghe' || outfit.id === 'fenghuang') {
      var cloakFill = outfit.id === 'xinghe' ? '#141538' : outfit.id === 'fenghuang' ? '#4a0d0d' : '#181b26';
      var cloakBorder = outfit.id === 'xinghe' ? '#f5cf6b' : outfit.id === 'fenghuang' ? '#ffd257' : '#2f3954';
      html.push(
        '<g class="chibi-ribbon-sway">',
        '  <path d="M86,168 L52,282 Q126,296 196,278 L164,168 Z" fill="' + cloakFill + '" stroke="' + cloakBorder + '" stroke-width="2"/>',
        '  <path d="M68,256 Q100,242 126,260 Q152,240 182,256" fill="none" stroke="' + cloakBorder + '" stroke-width="1.8" opacity="0.78"/>',
        '</g>'
      );
    }

    // Back hair
    if (outfit.id === 'qinghe') {
      html.push(
        '<g class="chibi-hair-sway">',
        '  <path d="M106,68 C62,62 34,114 48,166 C56,186 72,186 76,162 C80,136 86,106 112,92 Z" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="2" stroke-linejoin="round"/>',
        '  <path d="M62,116 Q54,142 62,164" fill="none" stroke="#423d4c" stroke-width="1.6" stroke-linecap="round"/>',
        '  <path d="M104,76 C84,96 78,128 84,152" fill="none" stroke="#c9372c" stroke-width="4.5" stroke-linecap="round"/>',
        '  <path d="M104,76 C94,100 94,130 100,148" fill="none" stroke="#a6261d" stroke-width="3.5" stroke-linecap="round"/>',
        '</g>'
      );
    } else if (outfit.id === 'suyue' || outfit.id === 'huajian' || outfit.id === 'canghai' || outfit.id === 'qingqiu' || outfit.id === 'xinghe' || outfit.id === 'fenghuang' || outfit.id === 'tiansheng') {
      var hairStroke = outfit.id === 'suyue' ? '#70899c' : outfit.id === 'tiansheng' ? '#b88628' : '#26211e';
      html.push(
        '<g class="chibi-hair-sway">',
        '  <path d="M80,92 C60,144 58,224 72,276 Q126,290 176,270 C188,216 184,142 168,92 Z" fill="url(#' + p + 'hairGrad)" stroke="' + hairStroke + '" stroke-width="1.8" stroke-linejoin="round"/>',
        outfit.id === 'xinghe'
          ? '  <circle cx="82" cy="196" r="2.2" fill="#ffe999"/><circle cx="166" cy="212" r="2.5" fill="#ffe999"/><circle cx="94" cy="248" r="2" fill="#ffffff"/>'
          : '',
        '</g>'
      );
    } else if (outfit.id === 'chiyan') {
      html.push(
        '<g class="chibi-hair-sway">',
        '  <path d="M84,104 C72,146 72,200 84,232 Q126,242 166,232 C176,196 174,142 166,104 Z" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.8"/>',
        '</g>'
      );
    } else {
      html.push(
        '<g class="chibi-hair-sway">',
        '  <path d="M82,98 C68,148 70,214 82,254 Q126,266 168,254 C178,208 176,144 166,98 Z" fill="url(#' + p + 'hairGrad)" stroke="#12131a" stroke-width="1.8"/>',
        '</g>'
      );
    }

    return html.join('\n');
  }

  function buildBodyAndOutfit(p, outfit) {
    var html = [];
    var gold = outfit.palette.gold;
    var acc = outfit.palette.accent;

    // Back arm
    html.push(
      '<g class="chibi-arm-back">',
      '  <path d="M100,174 C82,188 74,208 82,222 L94,218 C92,204 98,190 108,182 Z" fill="url(#' + p + 'topGrad)" stroke="#26211e" stroke-width="1.8" stroke-linejoin="round"/>',
      '  <circle cx="87" cy="221" r="6" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="1.6"/>',
      '</g>'
    );

    // Legs & boots
    var bootColor = outfit.id === 'suyue' ? '#d8edf5' : outfit.id === 'chiyan' || outfit.id === 'fenghuang' ? '#631817' : outfit.id === 'tiansheng' ? '#f5ecd8' : '#232630';
    var bootTrim = outfit.id === 'suyue' ? '#70adc7' : gold;
    html.push(
      '<g class="chibi-legs">',
      '  <rect x="108" y="250" width="12" height="28" rx="4" fill="#f3e6da" stroke="#26211e" stroke-width="1.6"/>',
      '  <rect x="132" y="250" width="12" height="28" rx="4" fill="#f3e6da" stroke="#26211e" stroke-width="1.6"/>',
      '  <path d="M105,268 L122,268 L123,286 Q112,291 101,286 Z" fill="' + bootColor + '" stroke="#26211e" stroke-width="1.8" stroke-linejoin="round"/>',
      '  <path d="M130,268 L147,268 L153,286 Q142,291 130,286 Z" fill="' + bootColor + '" stroke="#26211e" stroke-width="1.8" stroke-linejoin="round"/>',
      '  <line x1="106" y1="272" x2="121" y2="272" stroke="' + bootTrim + '" stroke-width="2"/>',
      '  <line x1="131" y1="272" x2="146" y2="272" stroke="' + bootTrim + '" stroke-width="2"/>',
      '</g>'
    );

    // Skirt / Lower garment
    if (outfit.id === 'qinghe') {
      html.push(
        '<g class="chibi-skirt">',
        '  <path d="M98,210 L154,210 L168,260 Q126,269 84,260 Z" fill="url(#' + p + 'skirtGrad)" stroke="#26211e" stroke-width="2" stroke-linejoin="round"/>',
        '  <line x1="112" y1="214" x2="104" y2="260" stroke="#1b2d33" stroke-width="1.5"/>',
        '  <line x1="140" y1="214" x2="148" y2="260" stroke="#1b2d33" stroke-width="1.5"/>',
        '  <path d="M116,210 L136,210 L142,262 L110,262 Z" fill="#f2ece1" stroke="#26211e" stroke-width="1.6"/>',
        '</g>'
      );
    } else if (outfit.id === 'suyue') {
      html.push(
        '<g class="chibi-skirt">',
        '  <path d="M98,208 L154,208 L174,268 Q126,278 78,268 Z" fill="url(#' + p + 'skirtGrad)" stroke="#3e6a80" stroke-width="1.8" stroke-linejoin="round"/>',
        '  <path d="M108,210 Q126,252 146,210 L156,269 Q126,275 96,269 Z" fill="#eef7fb" opacity="0.72"/>',
        '  <path d="M84,256 Q126,268 168,256" fill="none" stroke="#c8ecfa" stroke-width="1.8"/>',
        '</g>'
      );
    } else if (outfit.id === 'chiyan') {
      html.push(
        '<g class="chibi-skirt">',
        '  <path d="M98,208 L154,208 L176,266 Q142,256 122,268 Q100,256 80,262 Z" fill="url(#' + p + 'skirtGrad)" stroke="#26211e" stroke-width="1.8" stroke-linejoin="round"/>',
        '  <path d="M86,252 Q108,244 126,258 Q146,244 170,256" fill="none" stroke="#e6b84c" stroke-width="2.2"/>',
        '  <path d="M118,210 L134,210 L146,264 L112,260 Z" fill="#d9a441" opacity="0.88" stroke="#26211e" stroke-width="1.4"/>',
        '</g>'
      );
    } else if (outfit.id === 'xuanmo') {
      html.push(
        '<g class="chibi-skirt">',
        '  <path d="M98,208 L154,208 L168,265 Q126,274 84,265 Z" fill="url(#' + p + 'skirtGrad)" stroke="#151822" stroke-width="1.8" stroke-linejoin="round"/>',
        '  <path d="M114,212 L138,212 L144,264 L108,264 Z" fill="#2c3552" stroke="#151822" stroke-width="1.4"/>',
        '  <path d="M114,236 Q128,228 140,242" fill="none" stroke="#d4b46a" stroke-width="1.6"/>',
        '</g>'
      );
    } else {
      // Multi-tiered grand court / celestial skirt for the 6 luxury outfits
      html.push(
        '<g class="chibi-skirt">',
        '  <path d="M94,208 L158,208 L186,272 Q126,284 66,272 Z" fill="url(#' + p + 'skirtGrad)" stroke="#26211e" stroke-width="1.9" stroke-linejoin="round"/>',
        '  <!-- Ornate layered overskirt -->',
        '  <path d="M98,208 Q126,238 154,208 L172,248 Q126,260 80,248 Z" fill="' + outfit.palette.primary + '" opacity="0.88" stroke="' + gold + '" stroke-width="1.6"/>',
        '  <path d="M72,260 Q126,274 180,260" fill="none" stroke="' + gold + '" stroke-width="2.6"/>',
        '  <path d="M116,210 L136,210 L144,274 L108,274 Z" fill="' + gold + '" opacity="0.85" stroke="#26211e" stroke-width="1.3"/>',
        '</g>'
      );
    }

    // Upper torso with cross-collar + luxury fur/phoenix shawl when applicable
    html.push(
      '<g class="chibi-torso">',
      '  <path d="M100,164 Q126,158 152,164 L154,212 L98,212 Z" fill="url(#' + p + 'topGrad)" stroke="#26211e" stroke-width="2" stroke-linejoin="round"/>',
      '  <path d="M114,162 L134,194" stroke="#26211e" stroke-width="1.8" stroke-linecap="round"/>',
      '  <path d="M138,162 L118,194" stroke="' + acc + '" stroke-width="2.4" stroke-linecap="round"/>',
      outfit.id === 'qingqiu'
        ? '  <!-- Plush white fox-fur shoulder stole -->\n  <path d="M88,164 Q108,154 126,168 Q144,154 164,164 Q170,178 156,184 Q126,178 96,184 Q82,178 88,164 Z" fill="#ffffff" stroke="#b38eb8" stroke-width="1.6"/>'
        : '',
      outfit.id === 'fenghuang' || outfit.id === 'tiansheng'
        ? '  <!-- Imperial gold cloud collar -->\n  <path d="M94,162 Q126,184 158,162 L152,176 Q126,192 100,176 Z" fill="' + gold + '" stroke="#592e08" stroke-width="1.4"/>'
        : '',
      '  <!-- Waist sash -->',
      '  <rect x="97" y="198" width="58" height="14" rx="4" fill="' + (outfit.id === 'qinghe' ? '#243c44' : outfit.id === 'suyue' ? '#5897b3' : '#26181c') + '" stroke="#26211e" stroke-width="1.8"/>',
      '  <rect x="99" y="201" width="54" height="3.5" fill="' + gold + '" opacity="0.92"/>',
      '  <circle cx="110" cy="214" r="5" fill="' + acc + '" stroke="#26211e" stroke-width="1.4"/>',
      '  <path d="M110,219 L106,236 M110,219 L114,236" stroke="' + gold + '" stroke-width="1.8" stroke-linecap="round"/>',
      '</g>'
    );

    return html.join('\n');
  }

  function getEyeColor(id) {
    switch (id) {
      case 'suyue': return '#4f8db5';
      case 'chiyan': return '#9e2e29';
      case 'xuanmo': return '#4d5b99';
      case 'huajian': return '#c94b79';
      case 'canghai': return '#1a8ca8';
      case 'qingqiu': return '#b84ec9';
      case 'xinghe': return '#5b59d6';
      case 'fenghuang': return '#d9411e';
      case 'tiansheng': return '#c9881c';
      default: return '#3d3330';
    }
  }

  function buildHeadAndFace(p, outfit) {
    var eyeColor = getEyeColor(outfit.id);
    var eyeHighlight = outfit.id === 'suyue' || outfit.id === 'canghai' ? '#dff8ff' : '#ffffff';

    return [
      '<g class="chibi-head-group">',
      '  <rect x="119" y="148" width="14" height="18" rx="6" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="1.8"/>',
      '  <circle cx="84" cy="116" r="8" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="1.8"/>',
      '  <circle cx="168" cy="116" r="8" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="1.8"/>',
      '  <path d="M84,108 C84,74 104,64 126,64 C148,64 168,74 168,108 C168,138 148,154 126,154 C104,154 84,138 84,108 Z" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="2.1"/>',
      '  <ellipse cx="99" cy="126" rx="10" ry="5.5" fill="url(#' + p + 'blushGrad)"/>',
      '  <ellipse cx="153" cy="126" rx="10" ry="5.5" fill="url(#' + p + 'blushGrad)"/>',
      '  <path d="M97,99 Q107,95 115,99" fill="none" stroke="' + outfit.palette.hair + '" stroke-width="2.1" stroke-linecap="round"/>',
      '  <path d="M137,99 Q145,95 155,99" fill="none" stroke="' + outfit.palette.hair + '" stroke-width="2.1" stroke-linecap="round"/>',
      '  <g class="chibi-eyes-open">',
      '    <ellipse cx="107" cy="114" rx="8.2" ry="9.5" fill="#ffffff" stroke="#26211e" stroke-width="1.8"/>',
      '    <ellipse cx="108" cy="114.5" rx="6" ry="7.6" fill="' + eyeColor + '"/>',
      '    <circle cx="108" cy="115" r="3" fill="#18151a"/>',
      '    <circle cx="105.5" cy="110.5" r="2.6" fill="' + eyeHighlight + '"/>',
      '    <circle cx="111" cy="118.5" r="1.2" fill="' + eyeHighlight + '"/>',
      '    <path d="M97,108 Q107,102 117,109" fill="none" stroke="#26211e" stroke-width="2.6" stroke-linecap="round"/>',
      '    <ellipse cx="145" cy="114" rx="8.2" ry="9.5" fill="#ffffff" stroke="#26211e" stroke-width="1.8"/>',
      '    <ellipse cx="144" cy="114.5" rx="6" ry="7.6" fill="' + eyeColor + '"/>',
      '    <circle cx="144" cy="115" r="3" fill="#18151a"/>',
      '    <circle cx="141.5" cy="110.5" r="2.6" fill="' + eyeHighlight + '"/>',
      '    <circle cx="147" cy="118.5" r="1.2" fill="' + eyeHighlight + '"/>',
      '    <path d="M135,109 Q145,102 155,108" fill="none" stroke="#26211e" stroke-width="2.6" stroke-linecap="round"/>',
      '  </g>',
      '  <g class="chibi-eyes-blink">',
      '    <path d="M98,115 Q107,120 116,115" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round"/>',
      '    <path d="M136,115 Q145,120 154,115" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round"/>',
      '  </g>',
      '  <g class="chibi-eyes-hurt">',
      '    <path d="M99,109 L113,115 L99,120" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
      '    <path d="M153,109 L139,115 L153,120" fill="none" stroke="#26211e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
      '  </g>',
      '  <path class="chibi-mouth-normal" d="M121,134 Q126,138 131,134" fill="none" stroke="#8f4a43" stroke-width="2" stroke-linecap="round"/>',
      '  <path class="chibi-mouth-hurt" d="M121,138 Q126,132 131,138" fill="none" stroke="#8f4a43" stroke-width="2" stroke-linecap="round"/>',
      '  <!-- Front Bangs & Side Locks -->',
      '  <path d="M82,110 C78,74 102,54 126,54 C152,54 174,74 170,110 C166,92 158,82 150,78 C144,92 136,100 128,104 C124,94 120,86 114,80 C106,92 98,100 90,104 C88,92 86,98 82,110 Z" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.9" stroke-linejoin="round"/>',
      '  <path d="M84,102 C78,124 82,148 92,158 C92,140 90,122 92,106 Z" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.5"/>',
      '  <path d="M168,102 C174,124 170,148 160,158 C160,140 162,122 160,106 Z" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.5"/>',
      buildHeadpiece(p, outfit),
      '</g>'
    ].join('\n');
  }

  function buildHeadpiece(p, outfit) {
    if (outfit.id === 'qinghe') {
      return [
        '<g class="chibi-headpiece">',
        '  <ellipse cx="108" cy="64" rx="11" ry="8" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.8"/>',
        '  <rect x="98" y="64" width="16" height="7" rx="3" fill="#c9372c" stroke="#26211e" stroke-width="1.4" transform="rotate(-18 106 67)"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'suyue') {
      return [
        '<g class="chibi-headpiece">',
        '  <polygon points="126,42 132,54 126,62 120,54" fill="#c8f1ff" stroke="#4d8da8" stroke-width="1.4"/>',
        '  <polygon points="116,49 121,57 115,62 111,55" fill="#9bd8f0" stroke="#4d8da8" stroke-width="1.2"/>',
        '  <polygon points="136,49 141,55 137,62 131,57" fill="#9bd8f0" stroke="#4d8da8" stroke-width="1.2"/>',
        '  <line x1="88" y1="68" x2="162" y2="54" stroke="#d8f4ff" stroke-width="2.6" stroke-linecap="round"/>',
        '  <circle cx="88" cy="68" r="4.5" fill="#82cce8" stroke="#4d8da8" stroke-width="1.2"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'chiyan') {
      return [
        '<g class="chibi-headpiece">',
        '  <circle cx="92" cy="62" r="14" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.9"/>',
        '  <circle cx="160" cy="62" r="14" fill="url(#' + p + 'hairGrad)" stroke="#26211e" stroke-width="1.9"/>',
        '  <path d="M80,62 Q92,48 104,62" fill="none" stroke="#e6b84c" stroke-width="3" stroke-linecap="round"/>',
        '  <path d="M148,62 Q160,48 172,62" fill="none" stroke="#e6b84c" stroke-width="3" stroke-linecap="round"/>',
        '  <line x1="82" y1="74" x2="78" y2="96" stroke="#e6b84c" stroke-width="2"/>',
        '  <circle cx="78" cy="98" r="3" fill="#d93829"/>',
        '  <line x1="170" y1="74" x2="174" y2="96" stroke="#e6b84c" stroke-width="2"/>',
        '  <circle cx="174" cy="98" r="3" fill="#d93829"/>',
        '  <path d="M126,80 L129,87 L126,91 L123,87 Z" fill="#d93829"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'xuanmo') {
      return [
        '<g class="chibi-headpiece">',
        '  <circle cx="126" cy="54" r="10" fill="url(#' + p + 'hairGrad)" stroke="#151822" stroke-width="1.6"/>',
        '  <circle cx="126" cy="54" r="4" fill="#d4b46a"/>',
        '  <g class="chibi-hat-group">',
        '    <path d="M62,74 L56,144 Q126,158 196,144 L190,74 Z" fill="url(#' + p + 'veilGrad)"/>',
        '    <path d="M52,78 Q126,30 200,78 Q126,92 52,78 Z" fill="url(#' + p + 'hatGrad)" stroke="#26211e" stroke-width="2" stroke-linejoin="round"/>',
        '    <path d="M74,70 Q126,44 178,70" fill="none" stroke="#b39362" stroke-width="1.3" opacity="0.7"/>',
        '    <path d="M96,61 Q126,48 156,61" fill="none" stroke="#b39362" stroke-width="1.3" opacity="0.7"/>',
        '    <line x1="178" y1="80" x2="182" y2="114" stroke="#a799ff" stroke-width="2.2"/>',
        '    <circle cx="182" cy="116" r="3.5" fill="#d4b46a"/>',
        '  </g>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'huajian') {
      return [
        '<g class="chibi-headpiece">',
        '  <!-- Peony Blossom Crown -->',
        '  <path d="M96,58 Q126,38 156,58" fill="none" stroke="#f0c76e" stroke-width="4" stroke-linecap="round"/>',
        '  <circle cx="126" cy="48" r="11" fill="#ff9ec0" stroke="#c43b68" stroke-width="1.6"/>',
        '  <circle cx="126" cy="48" r="5" fill="#ffe999"/>',
        '  <circle cx="106" cy="54" r="8" fill="#ffc4d9" stroke="#c43b68" stroke-width="1.4"/>',
        '  <circle cx="146" cy="54" r="8" fill="#ffc4d9" stroke="#c43b68" stroke-width="1.4"/>',
        '  <line x1="90" y1="64" x2="86" y2="96" stroke="#f0c76e" stroke-width="2"/>',
        '  <circle cx="86" cy="98" r="3.5" fill="#ffffff" stroke="#c43b68" stroke-width="1"/>',
        '  <line x1="162" y1="64" x2="166" y2="96" stroke="#f0c76e" stroke-width="2"/>',
        '  <circle cx="166" cy="98" r="3.5" fill="#ffffff" stroke="#c43b68" stroke-width="1"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'canghai') {
      return [
        '<g class="chibi-headpiece">',
        '  <!-- Translucent Crystal Dragon Horns -->',
        '  <path d="M98,64 C84,42 74,26 84,12 C92,26 98,42 108,58 Z" fill="#9cf5ff" stroke="#1b5980" stroke-width="1.6"/>',
        '  <path d="M154,64 C168,42 178,26 168,12 C160,26 154,42 144,58 Z" fill="#9cf5ff" stroke="#1b5980" stroke-width="1.6"/>',
        '  <path d="M88,36 L78,30 M164,36 L174,30" stroke="#e5c675" stroke-width="2.2" stroke-linecap="round"/>',
        '  <!-- Pearl Water Crown -->',
        '  <path d="M108,56 Q126,42 144,56" fill="none" stroke="#e5c675" stroke-width="3"/>',
        '  <circle cx="126" cy="48" r="6" fill="#d9fbff" stroke="#1b5980" stroke-width="1.4"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'qingqiu') {
      return [
        '<g class="chibi-headpiece">',
        '  <!-- Fluffy Fox Ears + Gold Bells -->',
        '  <path d="M84,74 L74,24 L112,56 Z" fill="#ffffff" stroke="#9e5aa8" stroke-width="1.8" stroke-linejoin="round"/>',
        '  <path d="M86,66 L80,34 L104,56 Z" fill="#ffb8dc"/>',
        '  <path d="M168,74 L178,24 L140,56 Z" fill="#ffffff" stroke="#9e5aa8" stroke-width="1.8" stroke-linejoin="round"/>',
        '  <path d="M166,66 L172,34 L148,56 Z" fill="#ffb8dc"/>',
        '  <circle cx="88" cy="70" r="4" fill="#f0c869" stroke="#26211e" stroke-width="1.2"/>',
        '  <circle cx="164" cy="70" r="4" fill="#f0c869" stroke="#26211e" stroke-width="1.2"/>',
        '  <!-- Crimson Forehead Fox Mark -->',
        '  <path d="M126,78 L130,86 L126,92 L122,86 Z" fill="#d93860"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'xinghe') {
      return [
        '<g class="chibi-headpiece">',
        '  <!-- Golden Crescent Moon Star Diadem -->',
        '  <path d="M98,58 Q126,44 154,58" fill="none" stroke="#f5cf6b" stroke-width="3.2"/>',
        '  <path d="M118,38 A11,11 0 1,0 134,38 A8,8 0 1,1 118,38 Z" fill="#ffe999" stroke="#7d5812" stroke-width="1.2"/>',
        '  <polygon points="126,34 128,40 134,42 128,44 126,50 124,44 118,42 124,40" fill="#ffffff"/>',
        '  <circle cx="102" cy="54" r="3" fill="#ffe999"/>',
        '  <circle cx="150" cy="54" r="3" fill="#ffe999"/>',
        '</g>'
      ].join('\n');
    }

    if (outfit.id === 'fenghuang') {
      return [
        '<g class="chibi-headpiece">',
        '  <!-- Towering Imperial Phoenix Crown -->',
        '  <path d="M90,62 Q126,34 162,62 Z" fill="#ffd257" stroke="#592e08" stroke-width="1.8"/>',
        '  <path d="M126,18 L134,44 L126,52 L118,44 Z" fill="#ff5e2b" stroke="#ffd257" stroke-width="1.5"/>',
        '  <path d="M104,34 L114,52 L100,54 Z" fill="#ffd257" stroke="#592e08" stroke-width="1.2"/>',
        '  <path d="M148,34 L138,52 L152,54 Z" fill="#ffd257" stroke="#592e08" stroke-width="1.2"/>',
        '  <circle cx="126" cy="48" r="5" fill="#e62e25" stroke="#ffd257" stroke-width="1.4"/>',
        '  <line x1="88" y1="64" x2="84" y2="104" stroke="#ffd257" stroke-width="2.2"/>',
        '  <circle cx="84" cy="106" r="3.5" fill="#e62e25"/>',
        '  <line x1="164" y1="64" x2="168" y2="104" stroke="#ffd257" stroke-width="2.2"/>',
        '  <circle cx="168" cy="106" r="3.5" fill="#e62e25"/>',
        '  <!-- Crimson Imperial Forehead Mark -->',
        '  <path d="M126,77 L131,84 L126,90 L121,84 Z" fill="#e62e25"/>',
        '</g>'
      ].join('\n');
    }

    // tiansheng: Multi-tiered Dunhuang Treasure Lotus Crown
    return [
      '<g class="chibi-headpiece">',
      '  <path d="M88,62 Q126,28 164,62 Z" fill="#f5c242" stroke="#7d4c0c" stroke-width="1.8"/>',
      '  <path d="M126,14 L135,38 L126,48 L117,38 Z" fill="#288f8a" stroke="#f5c242" stroke-width="1.6"/>',
      '  <circle cx="106" cy="46" r="6" fill="#e0422b" stroke="#f5c242" stroke-width="1.4"/>',
      '  <circle cx="146" cy="46" r="6" fill="#e0422b" stroke="#f5c242" stroke-width="1.4"/>',
      '  <circle cx="126" cy="46" r="6.5" fill="#fff8d6" stroke="#7d4c0c" stroke-width="1.4"/>',
      '  <!-- Golden Sun Forehead Seal -->',
      '  <circle cx="126" cy="83" r="4.5" fill="#f5c242" stroke="#c9372c" stroke-width="1.2"/>',
      '</g>'
    ].join('\n');
  }

  function buildFrontArmAndWeapon(p, outfit, armClass) {
    var guardColor = outfit.palette.gold;
    var gemColor = outfit.palette.accent;
    var ornateWingGuard = YG.isHighTierOutfit ? YG.isHighTierOutfit(outfit) : outfit.cost >= 6;
    var cls = armClass || 'chibi-arm-weapon';

    return [
      '<g class="' + cls + '">',
      '  <path d="M144,170 C162,182 170,200 166,214 L152,216 C152,202 146,190 138,182 Z" fill="url(#' + p + 'topGrad)" stroke="#26211e" stroke-width="1.9" stroke-linejoin="round"/>',
      '  <circle cx="162" cy="214" r="6.5" fill="url(#' + p + 'skinGrad)" stroke="#26211e" stroke-width="1.7"/>',
      '  <g class="chibi-sword" transform="translate(164, 212) rotate(-32)">',
      '    <circle cx="0" cy="18" r="4.2" fill="' + guardColor + '" stroke="#26211e" stroke-width="1.4"/>',
      '    <rect x="-2.5" y="2" width="5" height="15" rx="2" fill="#2c2422" stroke="#26211e" stroke-width="1.2"/>',
      ornateWingGuard
        ? '    <path d="M-16,4 Q-8,-8 0,-4 Q8,-8 16,4 L8,8 L-8,8 Z" fill="' + guardColor + '" stroke="#26211e" stroke-width="1.4"/>'
        : '    <path d="M-11,2 L0,-4 L11,2 L6,6 L-6,6 Z" fill="' + guardColor + '" stroke="#26211e" stroke-width="1.4"/>',
      '    <circle cx="0" cy="1" r="3" fill="' + gemColor + '"/>',
      '    <path d="M-4,-2 L-3,-92 L0,-108 L3,-92 L4,-2 Z" fill="url(#' + p + 'bladeGrad)" stroke="#26211e" stroke-width="1.4" stroke-linejoin="round"/>',
      '    <line x1="0" y1="-6" x2="0" y2="-90" stroke="#ffffff" stroke-width="1.2" opacity="0.88"/>',
      '  </g>',
      '</g>'
    ].join('\n');
  }

  var blinkTimers = new WeakMap();
  var stateTimers = new WeakMap();

  function buildHeroineSvg(outfitId, options) {
    var opts = options || {};
    var p = opts.idPrefix || 'chibi_';
    var outfit = YG.getOutfit(outfitId);

    if (opts.shadowBoss) {
      return [
        '<svg class="boss-svg boss-stage4-shadow outfit-' + outfit.id + '" viewBox="-45 -25 350 360" width="100%" height="100%" aria-label="蝕影少東家">',
        buildDefs(p, outfit),
        '  <ellipse cx="128" cy="292" rx="50" ry="9" fill="#13091f" opacity="0.34"/>',
        '  <g class="boss-rig">',
        '    <circle cx="126" cy="150" r="118" fill="url(#' + p + 'demonAura)"/>',
        '    <g class="boss-halo-spin" style="transform-origin: 126px 150px;">',
        '      <circle cx="126" cy="150" r="96" fill="none" stroke="#8b5cf6" stroke-width="2.2" stroke-dasharray="14 8" opacity="0.72"/>',
        '      <circle cx="126" cy="150" r="82" fill="none" stroke="#e11d48" stroke-width="1.6" stroke-dasharray="6 10" opacity="0.65"/>',
        '    </g>',
        '    <g transform="translate(252, 0) scale(-1, 1)">',
        '      <g filter="url(#' + p + 'shadowInk)">',
        buildBackLayers(p, outfit),
        buildBodyAndOutfit(p, outfit),
        buildHeadAndFace(p, outfit),
        buildFrontArmAndWeapon(p, outfit, 'chibi-arm-weapon boss-weapon-arm'),
        '      </g>',
        '      <g class="shadow-demon-eyes">',
        '        <circle cx="108" cy="115" r="7.5" fill="#e11d48" opacity="0.45"/>',
        '        <circle cx="144" cy="115" r="7.5" fill="#e11d48" opacity="0.45"/>',
        '        <ellipse cx="108" cy="115" rx="4.2" ry="3.2" fill="#ff2a4b"/>',
        '        <ellipse cx="144" cy="115" rx="4.2" ry="3.2" fill="#ff2a4b"/>',
        '        <circle cx="108" cy="115" r="1.6" fill="#fff0f3"/>',
        '        <circle cx="144" cy="115" r="1.6" fill="#fff0f3"/>',
        '      </g>',
        '    </g>',
        '  </g>',
        '</svg>'
      ].join('\n');
    }

    return [
      '<svg class="chibi-svg outfit-' + outfit.id + '" viewBox="-45 -25 350 360" width="100%" height="100%" aria-label="' + outfit.name + ' 女俠">',
      buildDefs(p, outfit),
      '  <ellipse cx="128" cy="292" rx="48" ry="9" fill="#1e1b18" opacity="0.18"/>',
      '  <g class="chibi-rig">',
      buildBackLayers(p, outfit),
      buildBodyAndOutfit(p, outfit),
      buildHeadAndFace(p, outfit),
      buildFrontArmAndWeapon(p, outfit),
      '  </g>',
      '</svg>'
    ].join('\n');
  }

  function renderChibiHeroine(container, outfitId, options) {
    if (!container) return;
    var opts = options || {};
    var hatEnabled = typeof opts.hatEnabled === 'boolean' ? opts.hatEnabled : true;
    var outfit = YG.getOutfit(outfitId);

    container.innerHTML = buildHeroineSvg(outfitId, opts);
    container.dataset.outfit = outfit.id;
    container.dataset.hat = hatEnabled ? 'on' : 'off';
    if (!container.dataset.state) {
      container.dataset.state = 'idle';
    }

    startChibiBlink(container);
  }

  function startChibiBlink(container) {
    var existing = blinkTimers.get(container);
    if (existing) {
      clearInterval(existing);
    }
    var timer = setInterval(function () {
      if (!container.isConnected) {
        clearInterval(timer);
        return;
      }
      if (container.dataset.state === 'hurt') return;
      container.classList.add('is-blinking');
      setTimeout(function () {
        container.classList.remove('is-blinking');
      }, 150);
    }, 3400 + Math.floor(Math.random() * 1400));
    blinkTimers.set(container, timer);
  }

  function setChibiState(container, stateName, durationMs) {
    if (!container) return;
    var prevTimer = stateTimers.get(container);
    if (prevTimer) {
      clearTimeout(prevTimer);
      stateTimers.delete(container);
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
      stateTimers.set(container, t);
    }
  }

  YG.buildHeroineSvg = buildHeroineSvg;
  YG.renderChibiHeroine = renderChibiHeroine;
  YG.setChibiState = setChibiState;
})(window);
