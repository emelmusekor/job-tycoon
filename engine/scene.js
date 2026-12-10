/* 장면 틀: 캔버스 크기·정수 배율, 땅, 물건·사람 깊이 정렬, 놓임 연출, 말풍선. 무엇을 그릴지는 모드의 장면 묶음(def)이 정한다. */
(function (root) {
  'use strict';
  function SceneHost(canvas, def, opt) {
    this.cv = canvas; this.def = def; this.opt = opt || {};
    this.ctx = canvas.getContext('2d');
    this.objs = {}; this.actors = []; this.bubbles = []; this.fx = [];
    this.sig = ''; this.t0 = performance.now(); this.state = {};
    this.shown = {};
    this.resize();
    var self = this, sx = null, p0 = 0;
    canvas.addEventListener('pointerdown', function (e) { sx = e.clientX; p0 = self.pan || 0; });
    addEventListener('pointerup', function () { sx = null; });
    addEventListener('pointermove', function (e) {
      if (sx === null) return;
      var lim = self.def.panLimit ? self.def.panLimit(self.W) : 0; if (!lim) return;
      self.pan = Math.max(-lim, Math.min(lim, Math.round(p0 + (e.clientX - sx) / self.scale)));
      var pl = self.def.place(self.W, self.H, self.opt); self.cx = pl.cx + self.pan;
      self.ground = new ISO.Buf(self.W, self.H); self.def.ground(self.ground, self.cx, self.cy);
      self.viewGen = (self.viewGen || 0) + 1; if (self.def.onView) self.def.onView(self);
    });
  }
  SceneHost.prototype.resize = function () {
    var r = this.cv.parentNode.getBoundingClientRect();
    var cssW = Math.max(200, r.width | 0), cssH = Math.max(160, r.height | 0);
    var need = this.def.size; // {w, h} 방이 들어갈 최소 논리 크기
    var s = Math.floor(Math.min(cssW / need.w, cssH / need.h));
    s = Math.max(this.opt.minScale || 2, Math.min(this.opt.maxScale || 3, s));
    this.scale = s;
    this.W = Math.ceil(cssW / s); this.H = Math.ceil(cssH / s);
    this.cv.width = this.W; this.cv.height = this.H;
    this.cv.style.width = (this.W * s) + 'px'; this.cv.style.height = (this.H * s) + 'px';
    this.buf = new ISO.Buf(this.W, this.H);
    var pl = this.def.place(this.W, this.H, this.opt);
    this.cx = pl.cx + (this.pan || 0); this.cy = pl.cy;
    this.ground = new ISO.Buf(this.W, this.H);
    if (this.def.ground) this.def.ground(this.ground, this.cx, this.cy);
    this.img = this.ctx.createImageData(this.W, this.H);
    this.viewGen = (this.viewGen || 0) + 1; if (this.def.onView) this.def.onView(this);
  };
  /* 상태가 바뀌면 물건 목록을 다시 만든다. 새로 보이는 물건은 툭 떨어진다. */
  SceneHost.prototype.setState = function (st) {
    this.state = st;
    // 모드 묶음이 st.wall 로 넘긴 벽걸이 물건(ISO.wallItem 모양)도 같이 놓는다
    var wall = (st && st.wall) || [];
    var sig = this.def.signature(st) + '|' + wall.map(function (w) { return w.id; }).join(',');
    if (sig === this.sig) return;
    this.sig = sig;
    var list = this.def.objects(st).concat(wall), next = {}, now = performance.now(), self = this;
    list.forEach(function (o) {
      next[o.id] = o;
      if (self.sigReady && !self.shown[o.id] && !o.quiet) { o.drop = now; }
      else if (self.objs[o.id] && self.objs[o.id].drop) o.drop = self.objs[o.id].drop;
      self.shown[o.id] = true;
    });
    this.objs = next; this.sigReady = true;
  };
  SceneHost.prototype.screen = function (X, Y, Z) { var p = ISO.proj(X, Y, Z || 0); return { x: this.cx + p.x, y: this.cy + p.y }; };
  SceneHost.prototype.bubble = function (actor, kind, ms) {
    this.bubbles = this.bubbles.filter(function (b) { return b.a !== actor; });
    this.bubbles.push({ a: actor, kind: kind, until: performance.now() + (ms || 1600) });
  };
  SceneHost.prototype.puff = function (X, Y) { this.fx.push({ X: X, Y: Y, t: performance.now() }); };
  SceneHost.prototype.frame = function () {
    var now = performance.now(), b = this.buf, self = this;
    b.d.set(this.ground.d);
    if (this.def.under) this.def.under(b, this, now);
    var draw = [];
    Object.keys(this.objs).forEach(function (k) { draw.push(self.objs[k]); });
    this.actors.forEach(function (a) { if (!a.hidden) draw.push(a); });
    draw.sort(function (a, b) { return a.key - b.key; });
    draw.forEach(function (o) {
      var spr = o.sprite ? o.sprite(now, self) : o.spr; if (!spr) return;
      var p = self.screen(o.X, o.Y, o.Z || 0), dy = 0;
      if (o.drop) {
        var f = Math.floor((now - o.drop) / 70);
        dy = f === 0 ? -10 : f === 1 ? -4 : f === 2 ? 1 : 0;
        if (f === 2 && !o.puffed) { o.puffed = true; self.puff(o.X, o.Y); }
        if (f > 3) o.drop = 0;
      }
      if (o.bob) dy += o.bob(now);
      if (o.shadow && !o.drop) shadow(b, p.x + (o.shadow[2] || 0), p.y + (o.shadow[3] || 0), o.shadow[0], o.shadow[1]);
      else if (o.walker && (o.Z || 0) <= 0 && !o.noShadow) shadow(b, p.x, p.y, 5, 2);
      b.blit(spr, p.x - spr.ax, p.y - spr.ay + dy, o.flip);
      if (o.after) o.after(b, p, now, self);
    });
    if (this.def.over) this.def.over(b, this, now);
    // 먼지
    this.fx = this.fx.filter(function (f) {
      var k = (now - f.t) / 60 | 0; if (k > 5) return false;
      var p = self.screen(f.X, f.Y, 0);
      var c = PAL.C.sand3;
      [[-6, 0], [6, 0], [-3, 2], [4, 2], [0, 3]].forEach(function (d, i) { b.px(p.x + d[0] * (1 + k * 0.4), p.y + d[1] - (k >> 1), i % 2 ? PAL.C.cream : c); });
      return true;
    });
    // 말풍선
    this.bubbles = this.bubbles.filter(function (bb) {
      if (now > bb.until) return false;
      var a = bb.a, spr = a.sprite ? a.sprite(now, self) : a.spr, p = self.screen(a.X, a.Y, a.Z || 0);
      var bs = PEOPLE.bubble(bb.kind);
      var pop = now - (bb.until - 1600) < 90 ? 2 : 0;
      b.blit(bs, p.x - 2, p.y - (spr ? spr.h : 20) - bs.h + 3 + pop);
      return true;
    });
    if (this.night) nightTone(b);
    new Uint32Array(this.img.data.buffer).set(b.d);
    this.ctx.putImageData(this.img, 0, 0);
  };
  /* 밤: 모든 픽셀을 남색 쪽으로 두 단 내린다(밝은 창·화면은 조금 덜) */
  function nightTone(b) {
    var d = b.d;
    for (var n = 0; n < d.length; n++) {
      var v = d[n], r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255;
      var lum = (r * 3 + g * 4 + bl) >> 3, k = lum > 215 ? 0.85 : 0.5;
      d[n] = (0xFF000000 | (((bl * k + 46 * (1 - k)) | 0) << 16) | (((g * k + 22 * (1 - k)) | 0) << 8) | ((r * k + 30 * (1 - k)) | 0)) >>> 0;
    }
  }
  SceneHost.prototype.resetPan = function () {
    this.pan = 0; var pl = this.def.place(this.W, this.H, this.opt); this.cx = pl.cx;
    this.ground = new ISO.Buf(this.W, this.H); if (this.def.ground) this.def.ground(this.ground, this.cx, this.cy);
    this.viewGen = (this.viewGen || 0) + 1; if (this.def.onView) this.def.onView(this);
  };
  SceneHost.prototype.canPan = function () { return this.def.panLimit ? this.def.panLimit(this.W) > 0 : false; };
  /* 바닥 그림자: 정수 타원 안을 그늘색 쪽으로 한 단 내린다 */
  function shadow(b, x, y, rx, ry) {
    var t = ISO.hex(PAL.C.wood0), sh = ISO.hex(PAL.C.night1);
    for (var j = -ry; j <= ry; j++) for (var i = -rx; i <= rx; i++) {
      if ((i * i) / (rx * rx) + (j * j) / (ry * ry) > 1) continue;
      var X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) continue;
      var n = Y * b.w + X, v = b.d[n];
      var r = v & 255, g = (v >> 8) & 255, bl = (v >> 16) & 255;
      b.d[n] = (0xFF000000 | (((bl * 0.62 + 40 * 0.38) | 0) << 16) | (((g * 0.62 + 28 * 0.38) | 0) << 8) | ((r * 0.62 + 40 * 0.38) | 0)) >>> 0;
    }
  }
  /* 걷는 사람: frames = {f0, f1, f2, b0, b1, b2} 함수, 목표로 곧게 걷는다 */
  function Walker(o) {
    this.X = o.X; this.Y = o.Y; this.Z = 0; this.kind = o.kind; this.pose = o.pose || 'front0';
    this.target = null; this.speed = o.speed || 0.03; this.key = 0; this.look = o.look; this.onArrive = null; this.sitAt = null;
    this.walker = true;
    this.updKey();
  }
  Walker.prototype.updKey = function () { this.key = this.X + this.Y + (this.keyBias || 0.5); };
  Walker.prototype.go = function (X, Y, cb) { this.target = { X: X, Y: Y }; this.onArrive = cb || null; this.sitting = false; };
  Walker.prototype.step = function (dt) {
    if (!this.target) return;
    var dx = this.target.X - this.X, dy = this.target.Y - this.Y, d = Math.sqrt(dx * dx + dy * dy);
    var mv = this.speed * dt;
    if (d <= mv) { this.X = this.target.X; this.Y = this.target.Y; this.target = null; this.updKey(); var cb = this.onArrive; this.onArrive = null; if (cb) cb(this); return; }
    this.X += dx / d * mv; this.Y += dy / d * mv;
    // 화면에서 아래로 가면 앞모습, 위로 가면 뒷모습. 왼쪽으로 가면 뒤집는다.
    var sx = dx - dy, sy = dx + dy;
    this.dir = sy >= 0 ? 'front' : 'back';
    this.flip = this.dir === 'front' ? sx < 0 : sx > 0;
    this.updKey();
  };
  Walker.prototype.sprite = function (now) {
    var pose;
    if (this.target) pose = (this.dir || 'front') + (Math.floor(now / 180) % 2 ? '1' : '2');
    else pose = this.pose;
    return this.look(pose, now);
  };
  root.SceneHost = SceneHost; root.Walker = Walker;
})(typeof window !== 'undefined' ? window : globalThis);
