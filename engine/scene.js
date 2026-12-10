/* 장면 틀: 캔버스 크기·정수 배율, 땅, 물건·사람 깊이 정렬, 놓임 연출, 말풍선. 무엇을 그릴지는 모드의 장면 묶음(def)이 정한다. */
(function (root) {
  'use strict';
  function SceneHost(canvas, def, opt) {
    this.cv = canvas; this.def = def; this.opt = opt || {};
    this.ctx = canvas.getContext('2d');
    this.objs = {}; this.actors = []; this.bubbles = []; this.fx = []; this.pops = [];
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
    this.scale = s; this.opt.scale = s;
    this.W = Math.ceil(cssW / s); this.H = Math.ceil(cssH / s);
    // 왼쪽 패널(넓은 화면에서 장면 위에 떠 있는 것)이 가리는 폭: 장면 묶음의 place 가 방을 남은 자리 가운데에 놓도록
    this.opt.padL = 0;
    try {
      var lp = document.getElementById('left'), sv = document.getElementById('side');
      if (lp && getComputedStyle(lp).position === 'absolute') {
        var lr = lp.getBoundingClientRect(), pr = this.cv.parentNode.getBoundingClientRect();
        if (lr.top < pr.bottom - 40) this.opt.padL = Math.max(0, Math.round((lr.right - pr.left) / s));
      }
    } catch (e) {}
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
    var now = performance.now();
    this.bubbles.push({ a: actor, kind: kind, t0: now, until: now + (ms || 1600) });
  };
  /* 떠오르는 글자: 머리 위로 12px 떠올랐다 깜빡이며 사라진다. tone 'good'|'bad'|'coin'. 글자는 숫자·+-.%x 만 그린다. */
  SceneHost.prototype.pop = function (actor, text, tone) {
    if (!actor) return;
    var now = performance.now(), same = this.pops.filter(function (p) { return p.a === actor && now - p.t0 < 500; }).length;
    this.pops.push({ a: actor, text: String(text), tone: tone || 'good', t0: now + same * 260 });
    if (this.pops.length > 14) this.pops.shift();
  };
  SceneHost.prototype.actor = function (role) {
    for (var i = 0; i < this.actors.length; i++) if (this.actors[i].role === role) return this.actors[i];
    return null;
  };
  function roomOf(def) { var r = def.room || {}; return { W: r.W || 128, D: r.D || 112, GZ: r.GZ === undefined ? -8 : r.GZ }; }
  function doorOf(def) { return def.door || (def.spots && def.spots.door) || null; }
  /* 문으로 드나들기: 그 역할의 사람이 없으면 아무 일도 하지 않는다(모드 묶음이 visitor(role, host) 를 주면 손님을 만든다). */
  function homeOf(a) { return a._home || (a._home = { X: a.X, Y: a.Y, Z: a.Z || 0, pose: a.pose, flip: a.flip, keyBias: a.keyBias }); }
  function floorZ(def, a) { var r = roomOf(def), inside = a.X >= -2 && a.X <= r.W + 2 && a.Y >= -2 && a.Y <= r.D + 2; return inside ? 0 : r.GZ; }
  function busyWalk(host, a) {
    if (a._bw) return; a._bw = true;
    var orig = a.step;
    a.step = function (dt) { orig.call(this, dt); if (this.busy) { this.Z = floorZ(host.def, this); this.updKey(); } };
  }
  SceneHost.prototype.walkOut = function (role) {
    var a = this.actor(role), d = doorOf(this.def); if (!a || a.hidden || a._leaving) return false;
    if (a.appear) { a.appear(this, false); return true; }
    homeOf(a); busyWalk(this, a);
    if (!d) { a.hidden = true; return true; }
    a.busy = true; a._leaving = true; a._entering = false; a.Z = floorZ(this.def, a); a.keyBias = 0.5;
    a.go(d.X, d.Y, function () { a.go(d.X + (d.outX || 0), d.Y + (d.outY === undefined ? 16 : d.outY), function () { a.hidden = true; a.busy = false; a._leaving = false; }); });
    return true;
  };
  SceneHost.prototype.walkIn = function (role) {
    var a = this.actor(role), d = doorOf(this.def);
    if (!a && this.def.visitor) { a = this.def.visitor(role, this); if (a) { a.role = role; a.hidden = true; this.actors.push(a); } }
    if (!a || (!a.hidden && !a._leaving)) return false;
    if (a.appear) { a.appear(this, true); return true; }
    var h = homeOf(a); busyWalk(this, a);
    a.hidden = false; a.busy = true; a._leaving = false; a._entering = true; a.keyBias = 0.5;
    if (d) { a.X = d.X + (d.outX || 0); a.Y = d.Y + (d.outY === undefined ? 16 : d.outY); }
    a.Z = floorZ(this.def, a); a.updKey();
    var self = this, fin = function () {
      a.X = h.X; a.Y = h.Y; a.Z = h.Z; a.pose = h.pose; a.flip = h.flip; a.keyBias = h.keyBias; a.updKey(); a.busy = false; a._entering = false;
      if (a.onHome) a.onHome(a, self);
    };
    if (d) a.go(d.X, d.Y, function () { a.go(h.X, h.Y, fin); }); else a.go(h.X, h.Y, fin);
    return true;
  };
  /* 사진: 주인공 둘레를 잘라 w×h 로. 장면 픽셀이 이미 1배 도트라 배율 1(정수)로 자른다. 버퍼가 작으면 정수배로 줄인다. */
  SceneHost.prototype.snap = function (w, h) {
    w = w || 96; h = h || 72;
    this.frame();
    var b = this.buf, a = this.teacher || this.hero || this.me, p;
    if (a && !a.hidden) { p = this.screen(a.X, a.Y, a.Z || 0); p.y -= 8; }
    else p = this.screen(64, 56, 0);
    var k = 1; while (w * k > b.w * 1.6 && k > 1) k--;
    var cw = w * k, ch = h * k, x0 = Math.max(0, Math.min(b.w - cw, p.x - (cw >> 1))), y0 = Math.max(0, Math.min(b.h - ch, p.y - (ch >> 1)));
    var out = new ISO.Buf(w, h);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var sx = x0 + x * k, sy = y0 + y * k;
      out.d[y * w + x] = (sx < b.w && sy < b.h && sx >= 0 && sy >= 0) ? (b.d[sy * b.w + sx] | 0xFF000000) >>> 0 : ISO.hex(PAL.C.night0);
    }
    return out.toCanvas();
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
      if (o.walker) spr = lively(o, spr, now);
      if (!o.walker && !o.after) { var q0 = self.screen(o.X, o.Y, o.Z || 0), qx = q0.x - spr.ax, qy = q0.y - spr.ay; if (qx > b.w || qy > b.h + 12 || qx + spr.w < 0 || qy + spr.h < -12) return; }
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
    if (root.LIFE && this.season) LIFE.draw(b, this, now);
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
      var pop = now - (bb.t0 || bb.until - 1600) < 90 ? 2 : 0;
      b.blit(bs, p.x - 2, p.y - (spr ? spr.h : 20) - bs.h + 3 + pop);
      return true;
    });
    // 떠오르는 글자
    this.pops = this.pops.filter(function (pp) {
      var t = now - pp.t0; if (t > 1250) return false; if (t < 0) return true;
      var a = pp.a, spr = a.sprite ? a.sprite(now, self) : a.spr, p = self.screen(a.X, a.Y, a.Z || 0);
      if (t > 950 && Math.floor(t / 70) % 2) return true;
      var rise = Math.min(12, Math.floor(t / 45));
      drawText(b, pp.text, p.x, p.y - (spr ? spr.h : 20) - 4 - rise, pp.tone);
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
  var WALK = ['1', '0', '2', '0'];
  /* 살아 있는 사람: 서 있거나 앉아 있으면 가끔 숨(어깨 1px), 가끔 눈 깜빡임(한 프레임) */
  function lively(a, spr, now) {
    if (a.still) return spr;
    var ph = a._ph || (a._ph = 1 + ((Math.random() * 7000) | 0)), out = spr;
    if (!a.target && spr.cut && ((now + ph) % 2800) < 1100) out = breath(spr);
    if (((now + ph * 3) % 4300) < 120) out = blink(out);
    return out;
  }
  function breath(s) {
    if (s._br) return s._br;
    var c = s.cut, n = { w: s.w, h: s.h + 1, d: new Uint32Array(s.w * (s.h + 1)), ax: s.ax, ay: s.ay + 1 };
    n.d.set(s.d.subarray(0, (c + 1) * s.w), 0);
    n.d.set(s.d.subarray(c * s.w), (c + 1) * s.w);
    if (s.ay < s.h - 1) n.ay = s.ay + 1;
    return (s._br = n);
  }
  var EYE = null;
  function blink(s) {
    if (s._bl !== undefined) return s._bl || s;
    if (!EYE) EYE = { e: ISO.hex(PAL.C.night0), s2: ISO.hex(PAL.C.skin2), s1: ISO.hex(PAL.C.skin1), ok: [PAL.C.skin2, PAL.C.skin1, PAL.C.slate1, PAL.C.slate2].map(ISO.hex) };
    var w = s.w, d0 = s.d, d = new Uint32Array(d0), lim = Math.min(s.h - 1, 18), hit = 0;
    for (var y = 1; y < lim; y++) for (var x = 1; x < w - 1; x++) {
      var i = y * w + x; if (d0[i] !== EYE.e) continue;
      if (EYE.ok.indexOf(d0[i - 1]) < 0 || EYE.ok.indexOf(d0[i + 1]) < 0) continue;
      if (d0[i + w] === EYE.e) { d[i] = EYE.s2; hit++; }
      else if (d0[i - w] !== EYE.e) { d[i] = EYE.s1; hit++; }
    }
    s._bl = hit ? { w: s.w, h: s.h, d: d, ax: s.ax, ay: s.ay } : null;
    return s._bl || s;
  }
  /* 3×5 숫자 글꼴 */
  var FONT = {
    '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
    '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
    '+': '000010111010000', '-': '000000111000000', '.': '000000000000010', '%': '101001010100101', 'x': '000101010101000', '♥': '000101111111010'
  };
  var TONE = { good: ['leaf3', 'night0'], bad: ['pink', 'red0'], coin: ['amb3', 'amb0'] };
  function drawText(b, text, cx, y, tone) {
    var T = TONE[tone] || TONE.good, fill = ISO.hex(PAL.C[T[0]]), line = ISO.hex(PAL.C[T[1]]);
    var cols = [], x = 0;
    if (tone === 'coin') { ['01110', '11011', '10101', '11011', '01110'].forEach(function (r, j) { for (var i = 0; i < 5; i++) if (r[i] === '1') cols.push([x + i, j]); }); x += 6; }
    for (var k = 0; k < text.length; k++) {
      var g = FONT[text[k]]; if (!g) { x += 2; continue; }
      for (var j = 0; j < 5; j++) for (var i = 0; i < 3; i++) if (g[j * 3 + i] === '1') cols.push([x + i, j]);
      x += 4;
    }
    var w = x - 1, x0 = cx - (w >> 1), m = {};
    cols.forEach(function (c) { m[c[0] + ',' + c[1]] = 1; });
    cols.forEach(function (c) { for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) if (!m[(c[0] + dx) + ',' + (c[1] + dy)]) b.px(x0 + c[0] + dx, y + c[1] + dy, line); });
    cols.forEach(function (c) { b.px(x0 + c[0], y + c[1], fill); });
    if (tone === 'coin') { b.px(x0 + 1, y + 1, ISO.hex(PAL.C.white)); b.px(x0 + 2, y + 2, ISO.hex(PAL.C.amb1)); }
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
    if (this.target) pose = (this.dir || 'front') + WALK[Math.floor(now / 150) % 4];
    else pose = this.pose;
    return this.look(pose, now);
  };
  root.SceneHost = SceneHost; root.Walker = Walker;
})(typeof window !== 'undefined' ? window : globalThis);
