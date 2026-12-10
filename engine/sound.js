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
    page: function () { note(1200, 0, 0.02, 'square', 0.025); }
  };
  root.SFX = {
    play: function (k) { if (!on || !SONGS[k]) return; try { SONGS[k](); } catch (e) {} },
    get on() { return on; },
    set: function (v) { on = !!v; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) {} }
  };
})(typeof window !== 'undefined' ? window : globalThis);
