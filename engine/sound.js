/* 8비트 효과음: 파일 없이 WebAudio 로 만든다. SFX.play('tap'|'good'|'bad'|'year'|'drop') */
(function (root) {
  'use strict';
  var ctx = null, KEY = 'jobtycoon.sound';
  var on = (function () { try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; } })();
  function ac() { if (!ctx) { var A = root.AudioContext || root.webkitAudioContext; if (!A) return null; ctx = new A(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  function note(f, t0, dur, type, vol, slide) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, c.currentTime + t0);
    if (slide) o.frequency.linearRampToValueAtTime(slide, c.currentTime + t0 + dur);
    g.gain.setValueAtTime(vol || 0.06, c.currentTime + t0);
    g.gain.setValueAtTime(0, c.currentTime + t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + 0.02);
  }
  var SONGS = {
    tap: function () { note(660, 0, 0.035, 'square', 0.045); },
    drop: function () { note(220, 0, 0.05, 'triangle', 0.08, 140); },
    good: function () { note(523, 0, 0.06); note(784, 0.07, 0.09); },
    bad: function () { note(311, 0, 0.09, 'square', 0.05); note(233, 0.1, 0.14, 'square', 0.05); },
    year: function () { [523, 659, 784, 1047].forEach(function (f, i) { note(f, i * 0.09, 0.08, 'square', 0.05); }); note(784, 0.4, 0.22, 'triangle', 0.06); },
    page: function () { note(1200, 0, 0.02, 'square', 0.025); },
    coin: function () { note(988, 0, 0.05, 'square', 0.045); note(1319, 0.06, 0.12, 'square', 0.045); },
    cam: function () { note(2400, 0, 0.015, 'square', 0.03); note(180, 0.03, 0.05, 'triangle', 0.07, 90); note(1800, 0.12, 0.02, 'square', 0.02); },
    soft: function () { note(523, 0, 0.05, 'square', 0.02); note(784, 0.06, 0.07, 'square', 0.02); }, // 자동으로 처리할 때 작게
    softQ: function () { note(440, 0, 0.05, 'triangle', 0.03); },
    weekend: function () { [392, 494, 587].forEach(function (f, i) { note(f, i * 0.08, 0.1, 'triangle', 0.07); }); }
  };
  root.SFX = {
    play: function (k) { if (!on || !SONGS[k]) return; try { SONGS[k](); } catch (e) {} },
    get on() { return on; },
    set: function (v) { on = !!v; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} }
  };
})(typeof window !== 'undefined' ? window : globalThis);
