(function (global) {
  'use strict';

  var YG = (global.YanyunGame = global.YanyunGame || {});

  // Chinese pentatonic scale (Gong, Shang, Jue, Zhi, Yu) in Hz
  var PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

  var ctx = null;

  function ensureContext() {
    if (YG.State && !YG.State.get().soundEnabled) return null;
    if (!ctx) {
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(function () {});
    }
    return ctx;
  }

  function playTone(freq, type, duration, gainPeak, delay, endFreq) {
    var ac = ensureContext();
    if (!ac) return;

    var t0 = ac.currentTime + (delay || 0);
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    }

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.14, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  function playNoiseBurst(duration, filterFreq, q, gainPeak, delay) {
    var ac = ensureContext();
    if (!ac) return;

    var t0 = ac.currentTime + (delay || 0);
    var sampleCount = Math.max(256, Math.floor(ac.sampleRate * duration));
    var buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    var channel = buffer.getChannelData(0);
    for (var i = 0; i < sampleCount; i++) {
      channel[i] = (Math.random() * 2 - 1) * Math.exp((-i / sampleCount) * 4);
    }

    var src = ac.createBufferSource();
    src.buffer = buffer;

    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 1800, t0);
    filter.Q.setValueAtTime(q || 1.2, t0);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(gainPeak || 0.12, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  function playSweepNoise(duration, startFreq, endFreq, q, gainPeak, delay) {
    var ac = ensureContext();
    if (!ac) return;

    var t0 = ac.currentTime + (delay || 0);
    var sampleCount = Math.max(256, Math.floor(ac.sampleRate * duration));
    var buffer = ac.createBuffer(1, sampleCount, ac.sampleRate);
    var channel = buffer.getChannelData(0);
    for (var i = 0; i < sampleCount; i++) {
      var env = Math.sin((Math.PI * i) / sampleCount);
      channel[i] = (Math.random() * 2 - 1) * env;
    }

    var src = ac.createBufferSource();
    src.buffer = buffer;

    var filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(Math.max(80, startFreq || 2600), t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(80, endFreq || 600), t0 + duration);
    filter.Q.setValueAtTime(q || 1.4, t0);

    var gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(gainPeak || 0.16, t0 + Math.min(0.025, duration * 0.2));
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(t0);
  }

  var AudioFX = {
    unlock: function () {
      ensureContext();
    },

    playUiClick: function () {
      playTone(587.33, 'triangle', 0.11, 0.08, 0, 523.25);
    },

    playTelegraph: function (attackType) {
      if (attackType === 'red') {
        playTone(987.77, 'sine', 0.18, 0.12, 0, 1174.66);
        playTone(1479.98, 'triangle', 0.14, 0.06, 0.02);
      } else if (attackType === 'gold') {
        playTone(392.0, 'triangle', 0.34, 0.16, 0, 329.63);
        playTone(783.99, 'sine', 0.28, 0.1, 0.03);
      } else {
        // Subtle wooden clapper
        playTone(460, 'triangle', 0.07, 0.08, 0, 290);
      }
    },

    playSwordSlash: function (intensity) {
      if (intensity === 'strong') {
        playSweepNoise(0.19, 4800, 650, 1.5, 0.2, 0);
        playTone(1760.0, 'sine', 0.22, 0.08, 0.01, 1240.0);
        playTone(1318.51, 'triangle', 0.16, 0.07, 0, 987.77);
      } else if (intensity === 'ultimate') {
        playSweepNoise(0.24, 5200, 520, 1.3, 0.22, 0);
        playSweepNoise(0.26, 4400, 420, 1.2, 0.18, 0.11);
      } else {
        playSweepNoise(0.14, 3200, 700, 1.4, 0.14, 0);
        playTone(1180.0, 'triangle', 0.1, 0.055, 0, 880.0);
      }
    },

    playParry: function (quality) {
      if (quality === 'perfect') {
        // Crisp layered metallic clash + sword air sweep + jade chime
        playSweepNoise(0.13, 3800, 1100, 1.6, 0.14, 0);
        playNoiseBurst(0.16, 3600, 1.8, 0.18, 0);
        playTone(1318.51, 'triangle', 0.28, 0.16, 0, 1046.5);
        playTone(1975.53, 'sine', 0.34, 0.11, 0.01, 1567.98);
        playTone(523.25, 'sine', 0.18, 0.1, 0);
      } else {
        playSweepNoise(0.1, 2800, 950, 1.4, 0.1, 0);
        playNoiseBurst(0.11, 2200, 1.4, 0.12, 0);
        playTone(783.99, 'triangle', 0.15, 0.11, 0, 659.25);
      }
    },

    playWhiff: function () {
      AudioFX.playSwordSlash('light');
    },

    playDodge: function (quality) {
      if (quality === 'perfect') {
        playSweepNoise(0.14, 620, 3100, 1.2, 0.2, 0);
        playSweepNoise(0.15, 2400, 750, 1.1, 0.13, 0.05);
        playTone(659.25, 'sine', 0.24, 0.12, 0, 1046.5);
        playTone(1318.51, 'triangle', 0.2, 0.08, 0.02);
      } else if (quality === 'empty') {
        playSweepNoise(0.11, 480, 1500, 1.0, 0.12, 0);
        playTone(330.0, 'sine', 0.08, 0.04, 0, 440.0);
      } else {
        playSweepNoise(0.16, 520, 2300, 1.1, 0.16, 0);
        playTone(440.0, 'sine', 0.14, 0.08, 0, 659.25);
      }
    },

    playFeint: function () {
      playTone(340, 'triangle', 0.06, 0.09, 0, 260);
      playTone(340, 'triangle', 0.06, 0.07, 0.075, 240);
    },

    playFanOpen: function () {
      playNoiseBurst(0.14, 2400, 1.0, 0.08, 0);
      playTone(587.33, 'sine', 0.24, 0.07, 0.02, 783.99);
    },

    playFanSnap: function () {
      playNoiseBurst(0.055, 3200, 2.4, 0.16, 0);
      playTone(880, 'triangle', 0.06, 0.12, 0, 520);
    },

    playGoldBreak: function () {
      playNoiseBurst(0.24, 650, 1.2, 0.24, 0);
      playTone(190, 'sawtooth', 0.26, 0.16, 0, 65);
      playTone(310, 'triangle', 0.18, 0.12, 0, 120);
    },

    playPunishRush: function () {
      playNoiseBurst(0.18, 2600, 1.4, 0.2, 0);
      playTone(880.0, 'sawtooth', 0.12, 0.1, 0, 1318.51);
      playTone(1318.51, 'triangle', 0.16, 0.12, 0.06, 1760.0);
    },

    playPhase2: function () {
      playNoiseBurst(0.55, 1100, 0.8, 0.22, 0);
      playTone(130.81, 'triangle', 0.9, 0.22, 0, 98.0);
      playTone(261.63, 'sine', 0.85, 0.14, 0.05, 329.63);
      playTone(392.0, 'triangle', 0.75, 0.11, 0.15);
    },

    playHurt: function () {
      playNoiseBurst(0.18, 420, 0.9, 0.2, 0);
      playTone(155, 'sawtooth', 0.22, 0.14, 0, 72);
    },

    playUltimate: function () {
      AudioFX.playSwordSlash('ultimate');
      playNoiseBurst(0.42, 1600, 0.7, 0.2, 0);
      playTone(261.63, 'triangle', 0.65, 0.18, 0, 130.81);
      playTone(523.25, 'sine', 0.55, 0.14, 0.06);
      playTone(783.99, 'sine', 0.65, 0.12, 0.12);
      playTone(1046.5, 'triangle', 0.75, 0.11, 0.18);
    },

    playVictory: function () {
      var notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 'triangle', 0.38, 0.11, i * 0.085);
      }
    },

    playSynthesizeStep: function (idx) {
      var note = PENTATONIC[idx % PENTATONIC.length];
      playTone(note, 'sine', 0.24, 0.11, 0);
      playTone(note * 2, 'triangle', 0.16, 0.04, 0.01);
    },

    playSynthesizeReveal: function () {
      var chord = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      for (var i = 0; i < chord.length; i++) {
        playTone(chord[i], 'sine', 0.95, 0.1, i * 0.035);
      }
      playNoiseBurst(0.28, 4200, 2.5, 0.08, 0.04);
    },

    playEquip: function () {
      playTone(659.25, 'sine', 0.22, 0.09, 0);
      playTone(880.0, 'triangle', 0.28, 0.08, 0.06);
    },

    playMirrorFlip: function () {
      playTone(1046.5, 'sine', 0.16, 0.12, 0, 1567.98);
      playTone(783.99, 'triangle', 0.18, 0.08, 0.02, 523.25);
    },

    playClashHit: function (step) {
      var note = PENTATONIC[(step + 3) % PENTATONIC.length];
      playSweepNoise(0.11, 4200, 900, 1.5, 0.14, 0);
      playNoiseBurst(0.12, 3400, 1.8, 0.16, 0);
      playTone(note, 'triangle', 0.24, 0.15, 0, note * 1.12);
      playTone(note * 2, 'sine', 0.2, 0.08, 0.01);
    },

    playBossUnlock: function () {
      playTone(196.0, 'triangle', 1.1, 0.18, 0, 146.83);
      var notes = [392.0, 523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone(notes[i], 'sine', 0.7, 0.1, i * 0.075);
      }
    }
  };

  YG.AudioFX = AudioFX;
})(window);
