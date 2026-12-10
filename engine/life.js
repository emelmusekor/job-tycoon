/* 계절과 날리는 것. LIFE.season(host, 'spring'|'summer'|'fall'|'winter'|null)
   - 장면 묶음의 setSeason(name, host) 를 불러 바깥 나무·잔디·창밖 색을 바꾸게 한다.
   - 봄 꽃잎, 가을 낙엽, 겨울 눈은 방 바닥 밖에만 떨어진다(방 뒤로 떨어지는 것은 방 그림에 가려진다).
   - 여름은 날리는 것 없이 나무 위에 매미 소리 표시가 가끔 뜬다.
   한 장면에 날리는 것은 60개 안. 그리는 곳은 SceneHost.frame 이 부른다(over 앞이라 밤 조명도 같이 받는다). */
(function (root) {
  'use strict';
  var C = PAL.C;
  var CONF = {
    spring: { n: 24, kind: 'petal' },
    summer: { n: 0, kind: null },
    fall: { n: 22, kind: 'leaf' },
    winter: { n: 52, kind: 'snow' }
  };
  function room(def) { var r = def.room || {}; return { W: r.W || 128, D: r.D || 112, GZ: r.GZ === undefined ? -8 : r.GZ }; }

  function season(host, name) {
    if (!CONF[name]) name = null;
    host.season = name; host._parts = []; host._plast = 0; host._buzz = null;
    if (host.def.setSeason) host.def.setSeason(name, host);
  }

  function spawn(host, p, first) {
    var r = room(host.def), W = host.W, H = host.H;
    for (var t = 0; t < 10; t++) {
      var sx = Math.random() * W, sy = Math.random() * (H + 30);
      var a = sx - host.cx, s2 = 2 * (sy - host.cy + r.GZ);
      var X = Math.round((a + s2) / 2), Y = Math.round((s2 - a) / 2);
      if (X > -10 && X < r.W + 10 && Y > -10 && Y < r.D + 10) continue;
      var k = CONF[host.season].kind;
      p.X = X; p.Y = Y; p.GZ = r.GZ;
      p.Z = r.GZ + (first ? Math.random() * 90 : 70 + Math.random() * 30);
      p.ph = Math.random() * 6.28; p.rest = 0; p.v = Math.random();
      if (k === 'snow') { p.vz = -(0.010 + p.v * 0.010); p.vx = 0.002; p.vy = -0.001; p.sw = 0.004; }
      else if (k === 'petal') { p.vz = -(0.008 + p.v * 0.006); p.vx = 0.006; p.vy = -0.003; p.sw = 0.010; }
      else { p.vz = -(0.012 + p.v * 0.008); p.vx = 0.004; p.vy = -0.002; p.sw = 0.014; }
      // 떨어지는 동안 옆으로 흐르는 만큼 되돌려 놓아 떨어지는 자리가 방 밖에 남게
      var fall = (p.Z - r.GZ) / -p.vz; p.X -= Math.round(p.vx * fall); p.Y -= Math.round(p.vy * fall);
      p.ok = true; return;
    }
    p.ok = false; p.rest = 400;
  }

  var M = null;
  function roomMask(host) {
    var room = host.objs && host.objs.room; if (!room || !room.spr) return null;
    var key = host.viewGen + '|' + host.sig;
    if (M && M.key === key && M.host === host) return M;
    var s = room.spr, p = host.screen(room.X, room.Y, room.Z || 0);
    M = { key: key, host: host, s: s, ox: p.x - s.ax, oy: p.y - s.ay };
    return M;
  }
  function hidden(m, x, y) {
    if (!m) return false;
    var i = x - m.ox, j = y - m.oy; if (i < 0 || j < 0 || i >= m.s.w || j >= m.s.h) return false;
    return !!m.s.d[j * m.s.w + i];
  }

  function draw(b, host, now) {
    var cf = CONF[host.season]; if (!cf) return;
    var dt = host._plast ? Math.min(60, now - host._plast) : 16; host._plast = now;
    var night = !!(host.def._night || host.night || host.def.alwaysNight);
    if (cf.kind) {
      var P = host._parts || (host._parts = []);
      while (P.length < cf.n) { var q = {}; spawn(host, q, true); P.push(q); }
      var m = roomMask(host), W = host.W, H = host.H;
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (p.rest > 0) { p.rest -= dt; if (p.rest <= 0) { spawn(host, p, false); } if (!p.ok) continue; }
        else {
          var sway = Math.sin(now / 520 + p.ph);
          p.Z += p.vz * dt; p.X += (p.vx + sway * p.sw) * dt; p.Y += (p.vy - sway * p.sw * 0.5) * dt;
          if (p.Z <= p.GZ) { p.Z = p.GZ; p.rest = cf.kind === 'snow' ? 1600 + Math.random() * 1600 : 1200 + Math.random() * 1800; }
        }
        var s = host.screen(Math.round(p.X), Math.round(p.Y), Math.round(p.Z)), x = s.x, y = s.y;
        if (x < -6 || x > W + 6 || y > H + 6) { spawn(host, p, false); continue; }
        var back = p.X < -4 || p.Y < -4;
        if (back && hidden(m, x, y)) continue;
        dot(b, cf.kind, x, y, p, now, night, p.rest > 0);
      }
    } else if (host.season === 'summer') buzz(b, host, now);
  }

  function dot(b, kind, x, y, p, now, night, lying) {
    var f = Math.floor(now / 220 + p.ph * 3) % 2;
    if (kind === 'snow') {
      var c = night ? C.slate5 : C.white;
      b.px(x, y, c);
      if (p.v > 0.6 && !lying) { b.px(x + 1, y, night ? C.slate4 : C.slate6); b.px(x, y + 1, night ? C.slate4 : C.slate6); }
      if (lying && p.rest < 400 && (x + y) & 1) b.px(x, y, night ? C.slate4 : C.slate5);
    } else if (kind === 'petal') {
      var pc = night ? C.lilac : C.pink, pw = night ? C.pink : C.white;
      if (lying) { b.px(x, y, pc); return; }
      if (f) { b.px(x, y, pc); b.px(x + 1, y, pc); b.px(x + 1, y - 1, pw); }
      else { b.px(x, y, pc); b.px(x, y + 1, pc); b.px(x - 1, y, pw); }
    } else {
      var LC = night ? [C.amb1, C.wood2, C.red1] : [C.amb2, C.red2, C.amb1, C.wood3];
      var lc = LC[Math.floor(p.v * LC.length)], ld = night ? C.wood1 : C.wood1;
      if (lying) { b.px(x, y, lc); b.px(x + 1, y, ld); return; }
      if (f) { b.px(x, y, lc); b.px(x + 1, y, lc); b.px(x + 2, y + 1, ld); b.px(x + 1, y + 1, ld); }
      else { b.px(x, y, lc); b.px(x, y + 1, lc); b.px(x + 1, y + 2, ld); }
    }
  }

  /* 여름: 나무 하나에서 매미 소리 표시(작은 호 세 겹)가 0.8초 뜬다 */
  function buzz(b, host, now) {
    if (!host._buzz || now > host._buzz.until + 1600 + Math.random() * 900) {
      var trees = []; Object.keys(host.objs).forEach(function (k) { if (/^tree/.test(k) && host.objs[k].spr) trees.push(host.objs[k]); });
      if (!trees.length) return;
      host._buzz = { o: trees[(Math.random() * trees.length) | 0], until: now + 800 };
    }
    var z = host._buzz; if (now > z.until) return;
    var o = z.o, s = host.screen(o.X, o.Y, o.Z || 0), x = s.x + 6, y = s.y - o.spr.ay + 5;
    var k = Math.floor(now / 140) % 2, c = C.white, d = C.night1;
    var arc = [[0, 0], [1, 1], [1, 2], [0, 3]];
    for (var n = 0; n < 3; n++) arc.forEach(function (a) {
      var xx = x + a[0] + n * 2 + k, yy = y + a[1] - n * (n === 1 ? 1 : 0);
      if (n === 2) { yy = y + a[1] + (a[1] === 0 ? -1 : a[1] === 3 ? 1 : 0); xx += a[0]; }
      b.px(xx + 1, yy + 1, d); b.px(xx, yy, c);
    });
  }

  root.LIFE = { season: season, draw: draw, room: room, kinds: Object.keys(CONF) };
})(typeof window !== 'undefined' ? window : globalThis);
