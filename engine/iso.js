/* 등각 도트 그리기 도구. 2:1 등각, 바닥 한 칸 = 세계 16단위 = 화면 32×16. 모든 좌표는 정수. */
(function (root) {
  'use strict';
  var cache = {};
  function hex(h) {
    if (h === null || h === undefined) return 0;
    if (typeof h === 'number') return h;
    var v = cache[h]; if (v !== undefined) return v;
    var n = parseInt(h.slice(1), 16);
    v = (0xFF000000 | ((n & 0xFF) << 16) | (n & 0xFF00) | ((n >> 16) & 0xFF)) >>> 0;
    cache[h] = v; return v;
  }

  /* 픽셀 판 */
  function Buf(w, h) { this.w = w; this.h = h; this.d = new Uint32Array(w * h); }
  Buf.prototype.px = function (x, y, c) {
    x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = hex(c);
  };
  Buf.prototype.get = function (x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.d[y * this.w + x]; };
  Buf.prototype.rect = function (x, y, w, h, c) { for (var j = 0; j < h; j++) for (var i = 0; i < w; i++) this.px(x + i, y + j, c); };
  Buf.prototype.line = function (x0, y0, x1, y1, c) {
    var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  };
  Buf.prototype.clear = function (c) { this.d.fill(c ? hex(c) : 0); };
  Buf.prototype.blit = function (s, x, y, flip, alphaMask) {
    if (!s) return;
    x |= 0; y |= 0;
    for (var j = 0; j < s.h; j++) {
      var ty = y + j; if (ty < 0 || ty >= this.h) continue;
      for (var i = 0; i < s.w; i++) {
        var tx = x + i; if (tx < 0 || tx >= this.w) continue;
        var c = s.d[j * s.w + (flip ? s.w - 1 - i : i)];
        if (c) this.d[ty * this.w + tx] = alphaMask ? hex(alphaMask) : c;
      }
    }
  };
  /* 반투명 덮기(밤·그늘): 정해진 색과 섞되 단계는 정수 */
  Buf.prototype.tint = function (c, k) {
    var t = hex(c), tr = t & 255, tg = (t >> 8) & 255, tb = (t >> 16) & 255;
    for (var i = 0; i < this.d.length; i++) {
      var v = this.d[i]; if (!v) continue;
      var r = v & 255, g = (v >> 8) & 255, b = (v >> 16) & 255;
      r = (r + (tr - r) * k) | 0; g = (g + (tg - g) * k) | 0; b = (b + (tb - b) * k) | 0;
      this.d[i] = (0xFF000000 | (b << 16) | (g << 8) | r) >>> 0;
    }
  };
  Buf.prototype.toCanvas = function (cv) {
    cv = cv || document.createElement('canvas');
    if (cv.width !== this.w) cv.width = this.w;
    if (cv.height !== this.h) cv.height = this.h;
    var ctx = cv.getContext('2d');
    var img = ctx.createImageData(this.w, this.h);
    new Uint32Array(img.data.buffer).set(this.d);
    ctx.putImageData(img, 0, 0);
    return cv;
  };

  function proj(X, Y, Z) { return { x: X - Y, y: Math.floor((X + Y) / 2) - Z }; }

  /* 세계 좌표로 그리는 화판. 다 그리면 sprite() 로 잘라 낸다. */
  function Painter(size) {
    size = size || 400;
    this.b = new Buf(size, size); this.ox = size >> 1; this.oy = (size * 0.7) | 0;
  }
  Painter.prototype.px = function (sx, sy, c) { this.b.px(this.ox + sx, this.oy + sy, c); };
  Painter.prototype.dot = function (X, Y, Z, c) { var p = proj(X, Y, Z); this.px(p.x, p.y, c); };
  Painter.prototype.blit = function (spr, X, Y, Z, flip) {
    var p = proj(X, Y, Z); this.b.blit(spr, this.ox + p.x - (spr.ax || 0), this.oy + p.y - (spr.ay || 0), flip);
  };
  /* 등각 상자. R = {hl, top, left, right, line}. o.paint(face, u, v) 가 색을 주면 그 색으로 찍는다. */
  Painter.prototype.box = function (x, y, z, w, d, h, R, o) {
    o = o || {};
    var x0 = x - (y + d - 1) - 1, x1 = (x + w - 1) - y + 1;
    var y0 = Math.floor((x + y) / 2) - z - h - 1, y1 = Math.floor((x + w + y + d) / 2) - z + 1;
    var W = x1 - x0 + 1, H = y1 - y0 + 1;
    var face = new Uint8Array(W * H), col = new Array(W * H);
    var self = this;
    function put(sx, sy, f, u, v) {
      var i = (sy - y0) * W + (sx - x0); if (i < 0 || i >= face.length) return;
      face[i] = f;
      var c = o.paint ? o.paint(f === 1 ? 'top' : f === 2 ? 'left' : 'right', u, v) : null;
      col[i] = c || (f === 1 ? R.top : f === 2 ? R.left : R.right);
    }
    var X, Y, k;
    if (h > 0) {
      for (Y = y; Y < y + d; Y++) for (k = 0; k < h; k++) put(x + w - 1 - Y, Math.floor((x + w - 1 + Y) / 2) - z - k, 3, Y - y, k);
      for (X = x; X < x + w; X++) for (k = 0; k < h; k++) put(X - (y + d - 1), Math.floor((X + y + d - 1) / 2) - z - k, 2, X - x, k);
    }
    if (!o.noTop) for (X = x; X < x + w; X++) for (Y = y; Y < y + d; Y++) put(X - Y, Math.floor((X + Y) / 2) - z - h, 1, X - x, Y - y);
    for (var j = 0; j < H; j++) for (var i = 0; i < W; i++) {
      var n = j * W + i, f = face[n]; if (!f) continue;
      var c = col[n];
      var edge = (i === 0 || !face[n - 1]) || (i === W - 1 || !face[n + 1]) || (j === 0 || !face[n - W]) || (j === H - 1 || !face[n + W]);
      if (edge && !o.noLine) c = R.line;
      else if (f === 1 && !o.noHL && j < H - 1 && face[n + W] > 1) c = R.hl;
      else if (f === 1 && !o.noHL && (i === 0 || face[n - 1] !== 1) ) c = c;
      self.px(x0 + i, y0 + j, c);
    }
  };
  /* 바닥처럼 화면 픽셀마다 세계 좌표로 되돌려 무늬를 찍는 판 (Z 고정) */
  Painter.prototype.plane = function (x, y, z, w, d, fn) {
    for (var X = x; X < x + w; X++) for (var Y = y; Y < y + d; Y++) {
      var c = fn(X - x, Y - y); if (c) this.dot(X, Y, z, c);
    }
  };
  /* 벽 무늬: 'L' 은 X=x 면(왼쪽 뒷벽 안쪽), 'R' 은 Y=y 면(오른쪽 뒷벽 안쪽). u 는 벽을 따라, v 는 위로. */
  Painter.prototype.wall = function (side, at, u0, v0, w, h, fn) {
    for (var u = 0; u < w; u++) for (var v = 0; v < h; v++) {
      var c = fn(u, v, w, h); if (!c) continue;
      if (side === 'L') this.dot(at, u0 + u, v0 + v, c);
      else this.dot(u0 + u, at, v0 + v, c);
    }
  };
  Painter.prototype.sprite = function () {
    var b = this.b, minx = b.w, miny = b.h, maxx = -1, maxy = -1;
    for (var j = 0; j < b.h; j++) for (var i = 0; i < b.w; i++) if (b.d[j * b.w + i]) {
      if (i < minx) minx = i; if (i > maxx) maxx = i; if (j < miny) miny = j; if (j > maxy) maxy = j;
    }
    if (maxx < 0) return { w: 1, h: 1, d: new Uint32Array(1), ax: 0, ay: 0 };
    var w = maxx - minx + 1, h = maxy - miny + 1, s = { w: w, h: h, d: new Uint32Array(w * h), ax: this.ox - minx, ay: this.oy - miny };
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) s.d[y * w + x] = b.d[(y + miny) * b.w + x + minx];
    return s;
  };

  /* 벽에 거는 물건(정식 방법): 방 그림과 따로 그려 방 바로 위·바닥 물건 아래 깊이에 놓는다.
     side 'L' = X=0 면(왼쪽 뒷벽 안쪽, u 는 Y 방향), 'R' = Y=0 면(오른쪽 뒷벽 안쪽, u 는 X 방향).
     u·v 는 벽 위 자리(v 는 바닥에서 위로), fn(u, v, w, h) 가 색을 준다(없으면 빈칸). */
  function wallItem(id, side, u, v, w, h, fn) {
    var P = new Painter(Math.max(64, (w + h) * 3));
    P.wall(side, 0, 0, 0, w, h, fn);
    return { id: id, spr: P.sprite(), X: side === 'L' ? 0 : u, Y: side === 'L' ? u : 0, Z: v, key: -990 + u * 0.01, wall: side };
  }
  /* 액자 틀을 두른 그림: fn 은 틀 안쪽 좌표를 받는다 */
  function framedFn(fn, frame, mat) {
    return function (u, v, w, h) {
      if (u === 0 || v === 0 || u === w - 1 || v === h - 1) return frame;
      if (mat && (u === 1 || v === 1 || u === w - 2 || v === h - 2)) return mat;
      var m = mat ? 2 : 1;
      return fn(u - m, v - m, w - 2 * m, h - 2 * m);
    };
  }
  /* 글자 격자 → 스프라이트. map: 글자 → 색. '.' 은 빈칸 */
  function grid(rows, map, ax, ay) {
    var h = rows.length, w = 0;
    rows.forEach(function (r) { if (r.length > w) w = r.length; });
    var s = { w: w, h: h, d: new Uint32Array(w * h), ax: ax || 0, ay: ay || 0 };
    for (var y = 0; y < h; y++) for (var x = 0; x < rows[y].length; x++) {
      var ch = rows[y][x]; if (ch === '.' || ch === ' ') continue;
      var c = map[ch]; if (c) s.d[y * w + x] = hex(c);
    }
    return s;
  }
  /* 스프라이트를 캔버스로(아이콘·보기 화면용) */
  function toCanvas(s, scale) {
    scale = scale || 1;
    var b = new Buf(s.w, s.h); b.blit(s, 0, 0);
    var c = b.toCanvas();
    if (scale === 1) return c;
    var o = document.createElement('canvas'); o.width = s.w * scale; o.height = s.h * scale;
    var x = o.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  /* 아이콘용 작은 화판: 2D 픽셀 사각형에 테두리·밝은 선·어두운 선 */
  function Icon(w, h) { this.b = new Buf(w || 24, h || 24); }
  Icon.prototype.px = function (x, y, c) { this.b.px(x, y, c); return this; };
  Icon.prototype.rect = function (x, y, w, h, c) { this.b.rect(x, y, w, h, c); return this; };
  Icon.prototype.line = function (a, b, c, d, col) { this.b.line(a, b, c, d, col); return this; };
  Icon.prototype.slab = function (x, y, w, h, R) {
    this.b.rect(x, y, w, h, R.line);
    this.b.rect(x + 1, y + 1, w - 2, h - 2, R.left);
    this.b.rect(x + 1, y + 1, w - 2, 1, R.hl); this.b.rect(x + 1, y + 1, 1, h - 2, R.top);
    this.b.rect(x + 1, y + h - 2, w - 2, 1, R.right); this.b.rect(x + w - 2, y + 2, 1, h - 3, R.right);
    return this;
  };
  Icon.prototype.rows = function (x, y, rows, map) { this.b.blit(grid(rows, map), x, y); return this; };
  Icon.prototype.sprite = function () { return { w: this.b.w, h: this.b.h, d: this.b.d, ax: 0, ay: 0 }; };

  root.ISO = { hex: hex, Buf: Buf, Painter: Painter, proj: proj, grid: grid, toCanvas: toCanvas, Icon: Icon, wallItem: wallItem, framedFn: framedFn };
})(typeof window !== 'undefined' ? window : globalThis);
