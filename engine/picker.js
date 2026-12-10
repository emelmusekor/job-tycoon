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
    // 가로에 맞는 가장 큰 정수 배율. 세로가 넘치면 화면을 내려 본다(1.45배까지).
    var s = Math.max(1, Math.floor(W / bw));
    while (s > 1 && bh * s + top + 40 > H * 1.45) s--;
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
        a.style.left = s.x + 'px'; a.style.top = s.y + 'px';
        plates.appendChild(a);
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
