/* 잡 타이쿤 · 모드 고르기: 세 모드의 장면(교실·밤의 방·분석실)을 한 동네에 길로 잇는다.
   MODES = [{id, def(장면 묶음), state(불 켜진 상태), at{X,Y}, href, name, sub, plate}]  낱말은 부르는 쪽이 넘긴다. */
(function (root) {
  'use strict';
  var C = PAL.C;
  function hs(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function smooth(x, y, s) { var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    return (hs(gx, gy) * (1 - fx) + hs(gx + 1, gy) * fx) * (1 - fy) + (hs(gx, gy + 1) * (1 - fx) + hs(gx + 1, gy + 1) * fx) * fy; }
  var HX = {}; function hx(c) { return HX[c] || (HX[c] = ISO.hex(c)); }

  /* 길: 세계 좌표의 직사각형들 */
  function inR(X, Y, r) { return X >= r[0] && X < r[0] + r[2] && Y >= r[1] && Y < r[1] + r[3]; }

  function Town(cv, modes, opt) {
    this.cv = cv; this.modes = modes; this.opt = opt; this.ctx = cv.getContext('2d');
    this.walkers = []; this.t0 = performance.now();
    var self = this;
    modes.forEach(function (m) {
      m.host = { state: m.state, actors: [], bubbles: [], fx: [], screen: function () { return { x: 0, y: 0 }; }, bubble: function () {}, puff: function () {}, W: 400, H: 300, cx: 0, cy: 0 };
      m.objs = m.def.objects(m.state).filter(function (o) { return !o.hidden && o.key >= -999 && o.X > -12 && o.X < 140 && o.Y > -12 && o.Y < 124; });
      try { if (m.def.populate) m.def.populate(m.host, m.pop || {}); } catch (e) { m.host.actors = []; }
    });
    this.layout();
  }
  Town.prototype.layout = function () {
    var W = innerWidth, H = innerHeight, narrow = W < 640;
    this.narrow = narrow;
    var at = narrow ? this.opt.stack : this.opt.tri;
    this.modes.forEach(function (m, i) { m.at = at[i]; });
    // 그림 범위
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9;
    this.modes.forEach(function (m) {
      var a = m.at;
      minx = Math.min(minx, a.X - a.Y - 112 - 8); maxx = Math.max(maxx, a.X + 128 - a.Y + 8);
      miny = Math.min(miny, (a.X + a.Y) / 2 - 64); maxy = Math.max(maxy, (a.X + a.Y + 240) / 2 + 44);
    });
    var top = narrow ? 150 : 96, bw = maxx - minx, bh = maxy - miny;
    // 가로에 맞는 가장 큰 정수 배율. 넓은 화면(1200 이상)은 건물이 한 화면에 다 들어오게, 그보다 좁으면 1.45배까지 내려 본다.
    var s = Math.max(1, Math.floor(W / bw)), room = W >= 1200 ? H : H * 1.45;
    while (s > 1 && bh * s + top + 40 > room) s--;
    this.scale = s;
    var t = top / s;
    this.W = Math.ceil(W / s); this.H = Math.max(Math.ceil(H / s), Math.ceil(bh + t + 40 / s));
    this.cv.width = this.W; this.cv.height = this.H;
    this.cv.style.width = this.W * s + 'px'; this.cv.style.height = this.H * s + 'px';
    this.cx = Math.round((this.W - bw) / 2 - minx);
    this.cy = Math.round(t + Math.max(0, (this.H - t - bh - 40 / s) / 2) - miny);
    this.buf = new ISO.Buf(this.W, this.H);
    this.img = this.ctx.createImageData(this.W, this.H);
    this.roads();
    this.ground = new ISO.Buf(this.W, this.H); this.paintGround();
    this.spawnWalkers();
  };
  Town.prototype.scr = function (X, Y, Z) { return { x: this.cx + X - Y, y: this.cy + Math.floor((X + Y) / 2) - (Z || 0) }; };
  Town.prototype.roads = function () {
    var R = [], P = [], ms = this.modes, maxXY = 0;
    ms.forEach(function (m) { maxXY = Math.max(maxXY, m.at.Y + 112); });
    // 큰길: 맨 앞 방보다 앞쪽, X 방향
    var ry = maxXY + 26;
    this.road = [-400, ry, 1400, 30];
    R.push(this.road);
    this.walk = [-400, ry - 10, 1400, 10];
    P.push(this.walk, [-400, ry + 30, 1400, 8]);
    // 방마다 문 앞에서 큰길까지 골목
    ms.forEach(function (m) { P.push([m.at.X + 52, m.at.Y + 114, 16, ry - 10 - (m.at.Y + 114)]); P.push([m.at.X - 6, m.at.Y + 114, 140, 10]); });
    this.R = R; this.P = P;
  };
  Town.prototype.paintGround = function () {
    var b = this.ground, self = this;
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var sx = x - self.cx, sy = y - self.cy, X = sy + sx / 2, Y = sy - sx / 2, c;
      var road = false, path = false;
      for (var i = 0; i < self.R.length; i++) if (inR(X, Y, self.R[i])) road = true;
      if (!road) for (var j = 0; j < self.P.length; j++) if (inR(X, Y, self.P[j])) path = true;
      if (road) {
        var r = self.road, v = Y - r[1];
        c = (v < 1 || v >= r[3] - 1) ? C.slate3 : (Math.abs(v - r[3] / 2) < 1 && (Math.floor(X / 12) % 2 === 0)) ? C.amb2 : (hs(x, y) < 0.06 ? C.slate2 : C.slate1);
      } else if (path) {
        var gx = Math.floor(X / 8), gy = Math.floor(Y / 8);
        c = ((X % 8 + 8) % 8 < 1 || (Y % 8 + 8) % 8 < 1) ? C.sand1 : ((gx + gy) % 2 ? C.sand3 : C.sand2);
      } else {
        var n = smooth(X, Y, 16), d = hs(x, y);
        c = n < 0.15 ? C.leaf1 : C.leaf2;
        if (n > 0.84 && d < 0.5) c = C.leaf3;
        if (d < 0.025) c = n > 0.5 ? C.leaf3 : C.leaf1;
        if (d > 0.996) c = hs(y, x) < 0.5 ? C.white : C.amb3;
      }
      b.d[y * b.w + x] = hx(c);
    }
    // 큰길 가 나무와 가로등
    var tree = this.opt.tree, lamp = this.opt.lamp;
    this.props = [];
    for (var X = -300; X < 900; X += 96) {
      if (tree) this.props.push({ spr: tree, X: X + (hs(X, 7) * 30 | 0), Y: this.road[1] + 52, Z: 0 });
      if (lamp) this.props.push({ spr: lamp, X: X + 48, Y: this.walk[1] + 2, Z: 0 });
    }
    this.fill();
  };
  /* ---- 빈 잔디 채우기(A): 방·길·이름표를 비켜 나무·덤불·벤치·꽃밭·주차한 차·노는 아이 ---- */
  var FILLS = {};
  function fillSpr(k) {
    if (FILLS[k]) return FILLS[k];
    var P = new ISO.Painter(80), R = PAL.R, s;
    if (k === 'bush') {
      s = ISO.grid(['.....kkkkk.......', '...kkGGHGGkk.kk..', '..kGGHHGGgGGkGGk.', '.kGgGGGGgGGgGHGGk', 'kGGGgGGGGGgGGGgGk', 'kgGGGgGGgGGGgGggk', '.kggGGggGGgggGgk.', '..kkggggggggkkk..', '....kkkkkkkk.....'], { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
      s.ax = 8; s.ay = 8;
    } else if (k === 'bench') {
      P.box(0, 0, 0, 1, 1, 3, R.dark, { noHL: true }); P.box(14, 0, 0, 1, 1, 3, R.dark, { noHL: true });
      P.box(-1, 0, 3, 17, 4, 1, R.wood); P.box(-1, 0, 4, 17, 1, 4, R.wood);
      s = P.sprite();
    } else if (k.indexOf('car') === 0) {
      var col = [R.blue, R.red, { hl: C.white, top: C.slate6, left: C.slate5, right: C.slate4, line: C.slate2 }, R.amber][+k.slice(3) % 4];
      [[2, -1], [14, -1], [2, 9], [14, 9]].forEach(function (w) { P.box(w[0], w[1], 0, 4, 1, 3, R.dark); });
      P.box(0, 0, 2, 20, 9, 5, col);
      P.box(4, 1, 7, 11, 7, 4, col, { paint: function (f, u, v) { return f !== 'top' && v > 0 ? C.blue1 : null; } });
      s = P.sprite();
    } else if (k === 'picnic') {
      [[0, 0], [12, 0], [0, 10], [12, 10]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 6, R.dark, { noHL: true }); });
      P.box(-1, -1, 6, 15, 13, 1, R.wood);
      P.box(2, 2, 7, 4, 3, 2, { hl: C.white, top: C.white, left: C.cream, right: C.sand3, line: C.slate3 });
      P.box(8, 5, 7, 2, 2, 4, R.red);
      s = P.sprite();
    } else if (k === 'ball') {
      s = ISO.grid(['.kk.', 'kwkw', 'wkwk', '.kk.'], { k: C.night1, w: C.white }); s.ax = 2; s.ay = 3;
    } else if (k === 'kite') {
      s = ISO.grid(['...r...', '..rRr..', '.rRRRr.', 'rRRyRRr', '.rRRRr.', '..rRr..', '...k...', '....k..', '...k...', '....k..', '...k...'], { r: C.red1, R: C.red2, y: C.amb3, k: C.slate4 }); s.ax = 3; s.ay = s.h - 1 + 30;
    }
    return (FILLS[k] = s);
  }
  Town.prototype.fill = function () {
    var self = this, b = this.ground, boxes = [], polys = [];
    this.modes.forEach(function (m) { // 방 모양(바닥 마름모 + 뒤 두 벽 높이) 둘레를 조금 넓혀 비킨다
      var a = m.at, g = 8, L = self.scr(a.X - g, a.Y + 112 + g), Bk = self.scr(a.X - g, a.Y - g), Rt = self.scr(a.X + 128 + g, a.Y - g), F = self.scr(a.X + 128 + g, a.Y + 112 + g), up = 72;
      polys.push([[L.x, L.y - up], [Bk.x, Bk.y - up], [Rt.x, Rt.y - up], [Rt.x, Rt.y], [F.x, F.y + 4], [L.x, L.y]]);
      boxes.push([F.x - 60, F.y - 6, F.x + 20, F.y + 30]);   // 이름표 자리
    });
    function inPoly(x, y, P) {
      var c = false;
      for (var i = 0, j = P.length - 1; i < P.length; j = i++) if (((P[i][1] > y) !== (P[j][1] > y)) && (x < (P[j][0] - P[i][0]) * (y - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0])) c = !c;
      return c;
    }
    var top = (this.narrow ? 150 : 96) / this.scale;
    function freeBox(x0, y0, x1, y1) {
      if (y0 < top) return false;
      for (var i = 0; i < boxes.length; i++) { var q = boxes[i]; if (x1 > q[0] && x0 < q[2] && y1 > q[1] && y0 < q[3]) return false; }
      for (var k = 0; k < polys.length; k++) {
        var P = polys[k];
        for (var sy = 0; sy <= 4; sy++) for (var sx = 0; sx <= 4; sx++) if (inPoly(x0 + (x1 - x0) * sx / 4, y0 + (y1 - y0) * sy / 4, P)) return false;
        for (var v = 0; v < P.length; v++) if (P[v][0] > x0 && P[v][0] < x1 && P[v][1] > y0 && P[v][1] < y1) return false;
      }
      return true;
    }
    function onGrass(X, Y, m) {
      var all = self.R.concat(self.P);
      for (var i = 0; i < all.length; i++) { var r = all[i]; if (X > r[0] - m && X < r[0] + r[2] + m && Y > r[1] - m && Y < r[1] + r[3] + m) return false; }
      return true;
    }
    function put(spr, X, Y, pad) {
      var p = self.scr(X, Y, 0), x0 = p.x - spr.ax, y0 = p.y - spr.ay;
      if (x0 + spr.w < 0 || x0 > self.W || y0 > self.H || y0 + spr.h < 0) return false;
      if (!freeBox(x0 - (pad || 0), y0 - (pad || 0), x0 + spr.w + (pad || 0), y0 + spr.h + (pad || 0))) return false;
      boxes.push([x0, y0, x0 + spr.w, y0 + spr.h]);
      self.props.push({ spr: spr, X: X, Y: Y, Z: 0 });
      return true;
    }
    function flowers(X, Y) { // 땅에 꽃밭(마름모)
      for (var j = -6; j <= 6; j++) for (var i = -6; i <= 6; i++) {
        if (Math.abs(i) + Math.abs(j) > 7) continue;
        var p = self.scr(X + i, Y + j, 0); if (p.x < 0 || p.y < 0 || p.x >= b.w || p.y >= b.h) continue;
        var e = Math.abs(i) + Math.abs(j) === 7, h = hs(X + i, Y + j);
        b.d[p.y * b.w + p.x] = hx(e ? C.wood1 : h < 0.25 ? C.pink : h < 0.4 ? C.amb3 : h < 0.5 ? C.white : C.leaf1);
      }
    }
    var span = 1600;
    // 큰길 가 주차 칸: 길 건너편
    var ry = this.road[1] + 30 + 10;
    for (var X = -380, n = 0; X < 1100; X += 30, n++) if (hs(X, 11) < 0.35 && onGrass(X, ry + 6, 2)) put(fillSpr('car' + n), X, ry + 6, 0);
    // 격자로 훑으며 채운다
    for (var gY = -700; gY < span; gY += 34) for (var gX = -800; gX < span; gX += 34) {
      var jx = (hs(gX, gY) * 16 | 0) - 8, jy = (hs(gY, gX) * 16 | 0) - 8, X = gX + jx, Y = gY + jy, h = hs(gX + 3, gY + 5);
      if (!onGrass(X, Y, 10)) continue;
      var p = this.scr(X, Y, 0); if (p.x < -40 || p.x > this.W + 40 || p.y < -20 || p.y > this.H + 60) continue;
      if (h < 0.36) { if (this.opt.tree) put(this.opt.tree, X, Y, 2); }
      else if (h < 0.52) put(fillSpr('bush'), X, Y, 1);
      else if (h < 0.61) { if (freeBox(p.x - 14, p.y - 8, p.x + 14, p.y + 8)) { flowers(X, Y); boxes.push([p.x - 14, p.y - 8, p.x + 14, p.y + 8]); } }
      else if (h < 0.67) { if (put(fillSpr('bench'), X, Y, 2) && hs(X, 1) < 0.6) put(PEOPLE.adult({ hair: C.wood1, Hair: C.wood0, cloth: [C.pink, C.blue2, C.amb2][(X >> 3) % 3 & 3] || C.pink, Cloth: C.slate2, pants: C.night2, Pants: C.night1 }, 'front0'), X - 5, Y + 4, 0); }
      else if (h < 0.71) put(fillSpr('picnic'), X, Y, 2);
      else if (h < 0.75) { // 공 차는 아이 둘
        if (put(fillSpr('ball'), X, Y, 12)) { put(PEOPLE.kid(1, 2, 'front1'), X - 10, Y - 4, 0); put(PEOPLE.kid(2, 4, 'back1'), X + 10, Y + 6, 0); }
      }
      else if (h < 0.78) { if (put(PEOPLE.kid(3, 0, 'back0'), X + 2, Y + 2, 2)) put(fillSpr('kite'), X, Y, 0); }
    }
  };
  Town.prototype.spawnWalkers = function () {
    var self = this; this.walkers = [];
    var looks = [
      { hair: C.wood1, Hair: C.wood0, cloth: C.blue2, Cloth: C.blue1, pants: C.night2, Pants: C.night1 },
      { hair: C.night2, Hair: C.night1, cloth: C.red2, Cloth: C.red1, pants: C.slate2, Pants: C.slate1 },
      { hair: C.wood2, Hair: C.wood1, cloth: C.leaf2, Cloth: C.leaf1, pants: C.night2, Pants: C.night1 },
      { hair: C.slate4, Hair: C.slate3, cloth: C.amb2, Cloth: C.amb1, pants: C.wood1, Pants: C.wood0 }
    ];
    var wy = this.walk[1] + 4;
    for (var i = 0; i < 6; i++) (function (i) {
      var kid = i % 3 === 2, lk = looks[i % looks.length];
      var w = new Walker({ X: -200 + i * 140, Y: wy + (i % 2) * 2, pose: 'front0', speed: kid ? 0.022 : 0.016,
        look: function (p) { return kid ? PEOPLE.kid(i % 4, i % 6, p) : PEOPLE.adult(lk, p); } });
      var go = function () { var to = w.X < 300 ? 820 : -260; w.go(to, w.Y, function () { setTimeout(go, 400 + hs(i, 3) * 2000); }); };
      setTimeout(go, i * 300);
      self.walkers.push(w);
    })(i);
    // 골목을 오가는 사람: 방 문 앞 ↔ 큰길
    this.modes.forEach(function (m, i) {
      var w = new Walker({ X: m.at.X + 60, Y: m.at.Y + 118, pose: 'front0', speed: 0.014, look: function (p) { return PEOPLE.adult(looks[(i + 1) % 4], p); } });
      var a = { X: m.at.X + 60, Y: m.at.Y + 118 }, b2 = { X: m.at.X + 60, Y: wy };
      var go = function () { w.go(b2.X, b2.Y, function () { setTimeout(function () { w.go(a.X, a.Y, function () { setTimeout(go, 1500); }); }, 1200); }); };
      setTimeout(go, 800 + i * 700);
      self.walkers.push(w);
    });
    // 버스
    this.bus = { X: -500, Y: this.road[1] + 4, spr: this.opt.bus };
  };
  Town.prototype.shadow = function (x, y, rx, ry) {
    var b = this.buf;
    for (var j = -ry; j <= ry; j++) for (var i = -rx; i <= rx; i++) {
      if ((i * i) / (rx * rx) + (j * j) / (ry * ry) > 1) continue;
      var X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) continue;
      var n = Y * b.w + X, v = b.d[n], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255;
      b.d[n] = (0xFF000000 | (((bl * 0.62 + 15) | 0) << 16) | (((g * 0.62 + 11) | 0) << 8) | ((r * 0.62 + 15) | 0)) >>> 0;
    }
  };
  Town.prototype.frame = function (now, dt) {
    var b = this.buf, self = this;
    b.d.set(this.ground.d);
    this.modes.forEach(function (m) {
      var ox = m.at.X, oy = m.at.Y, list = m.objs.slice();
      try { if (m.def.life) m.def.life(m.host, now, dt); } catch (e) {}
      m.host.actors.forEach(function (a) { if (!a.hidden && a.X > -8 && a.X < 136 && a.Y > -8 && a.Y < 120) list.push(a); });
      list.sort(function (p, q) { return p.key - q.key; });
      list.forEach(function (o) {
        var spr; try { spr = o.sprite ? o.sprite(now, m.host) : o.spr; } catch (e) { spr = null; }
        if (!spr) return;
        var p = self.scr(ox + o.X, oy + o.Y, o.Z || 0);
        if (o.shadow) self.shadow(p.x + (o.shadow[2] || 0), p.y + (o.shadow[3] || 0), o.shadow[0], o.shadow[1]);
        b.blit(spr, p.x - spr.ax, p.y - spr.ay + (o.bob ? o.bob(now) : 0), o.flip);
      });
    });
    var front = this.walkers.slice();
    this.props.forEach(function (pr) { front.push({ spr: pr.spr, X: pr.X, Y: pr.Y, key: pr.X + pr.Y, prop: true }); });
    // 버스
    var bus = this.bus; bus.X += dt * 0.05; if (bus.X > 1000) bus.X = -600;
    if (bus.spr) front.push({ spr: bus.spr, X: bus.X, Y: bus.Y, key: bus.X + bus.Y + 20, bus: true });
    front.forEach(function (w) { if (w.step) { w.step(dt); w.key = w.X + w.Y; } });
    front.sort(function (p, q) { return p.key - q.key; });
    front.forEach(function (w) {
      var spr = w.sprite ? w.sprite(now) : w.spr; if (!spr) return;
      var p = self.scr(w.X, w.Y, 0);
      if (w.walker) self.shadow(p.x, p.y, 5, 2); else if (w.bus) self.shadow(p.x - 4, p.y + 6, 30, 8);
      b.blit(spr, p.x - spr.ax, p.y - spr.ay, w.flip);
    });
    new Uint32Array(this.img.data.buffer).set(b.d);
    this.ctx.putImageData(this.img, 0, 0);
  };
  /* 방 화면 자리(이름표·누르기용): 바닥 한가운데 */
  Town.prototype.spot = function (m) { var p = this.scr(m.at.X + 64, m.at.Y + 56, 0); return { x: p.x * this.scale, y: p.y * this.scale }; };
  Town.prototype.plateAt = function (m) { var p = this.scr(m.at.X + 64, m.at.Y + 56, 0), q = this.scr(m.at.X + 128, m.at.Y + 112, 0); return { x: p.x * this.scale, y: (q.y + 6) * this.scale }; };

  function busSprite() {
    var P = new ISO.Painter(90), R = PAL.R;
    P.box(0, 0, 0, 64, 18, 22, R.amber, { paint: function (f, u, v) {
      if (f === 'left' && v > 10 && v < 18 && u % 10 > 1) return C.blue2;
      if (f === 'left' && v > 3 && v < 6) return C.red1;
      if (f === 'right' && v > 10 && v < 18 && u > 3 && u < 15) return C.blue3;
      return null; } });
    [[8, 18], [52, 18]].forEach(function (q) { P.box(q[0], q[1] - 1, -1, 6, 2, 5, R.dark); });
    return P.sprite();
  }

  function draw(host, cfg) {
    var M = cfg.modes;
    host.innerHTML = '<div id="pick"><canvas id="town"></canvas>' +
      '<div class="ptop"><h1 class="stair" aria-label="' + cfg.title + '">' + cfg.title.split('').map(function (ch, i) {
        return '<span style="transform:translateY(' + (-0.1429 * i).toFixed(4) + 'em)">' + (ch === ' ' ? '&nbsp;' : ch) + '</span>'; }).join('') + '</h1>' +
      '<p class="pq">' + cfg.question + '</p></div>' +
      '<div class="plates"></div>' +
      (cfg.records && cfg.records.length ? '<div class="precs panel"><b>' + cfg.recordsHead + '</b>' + cfg.records.map(function (r) { return '<div>' + r + '</div>'; }).join('') + '</div>' : '') + '</div>';
    var cv = host.querySelector('#town');
    var town = new Town(cv, M, { tri: cfg.tri, stack: cfg.stack, tree: cfg.tree, lamp: cfg.lamp, bus: busSprite() });
    var plates = host.querySelector('.plates');
    function place() {
      plates.innerHTML = '';
      M.forEach(function (m) {
        var s = town.plateAt(m), a = document.createElement('a');
        a.className = 'plate panel'; a.href = m.href;
        a.innerHTML = '<b>' + m.name + '</b><span>' + m.sub + '</span>';
        plates.appendChild(a);
        var z = parseFloat(getComputedStyle(a).zoom) || 1; // 큰 화면에서 이름표를 키우면(zoom) 자리 값도 같이 커지므로 나눠 둔다
        a.style.left = s.x / z + 'px'; a.style.top = s.y / z + 'px';
      });
    }
    place();
    cv.addEventListener('click', function (e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, best = null, bd = 1e9;
      M.forEach(function (m) { var s = town.spot(m), d = (s.x - x) * (s.x - x) + (s.y - y) * (s.y - y); if (d < bd) { bd = d; best = m; } });
      if (best && bd < Math.pow(150 * town.scale, 2)) location.href = best.href;
    });
    var last = performance.now(), acc = 0;
    function loop(now) { var dt = Math.min(80, now - last); last = now; acc += dt; if (acc > 40) { town.frame(now, acc); acc = 0; } requestAnimationFrame(loop); }
    requestAnimationFrame(loop);
    var tm; addEventListener('resize', function () { clearTimeout(tm); tm = setTimeout(function () { town.layout(); place(); }, 150); });
    root.__town = town;
  }
  root.PICKER = { draw: draw };
})(typeof window !== 'undefined' ? window : globalThis);
