/* 교사 모드 장면: 운동장 위에 뒷벽 두 면만 세운 교실.
   세계 단위 16 = 바닥 한 칸(화면 32×16). 방은 X 0~128, Y 0~112(8×7칸), 벽 높이 52. 땅은 Z −8. */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  var RW = 128, RD = 112, WH = 52, GZ = -8;
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function smooth(x, y, s) { // 부드러운 큰 얼룩
    var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    var a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }
  var MET = { hl: C.white, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 };

  /* ---------- 땅 ---------- */
  var GRASS = [
    ['..........', '...l......', '..dl......', '.dd.....l.', '.......dl.', '......dd..', '..........', '..........'],
    ['..........', '......l...', '.....dl...', '....dd....', '..........', '.l........', 'dl........', '..........'],
    ['..........', '..........', '..l...l...', '.dl..dl...', 'dd..dd....', '..........', '........l.', '.......dd.'],
    ['..........', '..........', '..........', '....y.....', '...ywy....', '....y.....', '..........', '..........']
  ];
  function grassAt(x, y) {
    var tx = Math.floor(x / 10), ty = Math.floor(y / 8);
    var h = hash(tx, ty), v = h < 0.04 ? 3 : h < 0.4 ? 0 : h < 0.75 ? 1 : 2;
    var ch = GRASS[v][((y % 8) + 8) % 8][((x % 10) + 10) % 10];
    var sm = smooth(x, y, 36), base = sm < 0.26 || (sm < 0.3 && ((x + y) & 1)) ? C.leaf1 : C.leaf2;
    if (ch === 'd') return base === C.leaf1 ? C.leaf0 : C.leaf1;
    if (ch === 'l') return C.leaf3;
    if (ch === 'y') return C.amb3; if (ch === 'w') return C.white;
    return base;
  }
  function sandAt(X, Y, x, y) {
    var n = smooth(X + 300, Y + 300, 28), c = C.sand2;
    if (n > 0.72) c = ((x + y) & 1) && n < 0.76 ? C.sand2 : C.sand3;
    else if (n < 0.24) c = ((x + y) & 1) && n > 0.2 ? C.sand2 : C.sand1;
    if (hash(x, y) < 0.012) c = C.sand1;
    // 발자국 두 줄
    if (Y > 150 && Y < 300 && (X & 15) === 3 && ((Y + (X >> 4) * 5) % 9 === 0)) c = C.sand1;
    // 줄 긋기 자국
    if (Math.abs((X - Y) - 150) < 1 && X > 150) c = C.sand1;
    return c;
  }
  function ground(b, cx, cy) {
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var wx = x - cx, wy = y - cy + GZ; // Z = GZ 평면
      var X = Math.floor((wx + 2 * wy) / 2), Y = Math.floor((2 * wy - wx) / 2);
      var c;
      if (X < -24 || Y < -24) c = grassAt(x, y);
      else c = sandAt(X, Y, x, y);
      // 길(보도블록)
      if (Y >= RD + 16 && Y < RD + 32 && X > -200 && X < RW + 20) { c = (((X >> 3) + (Y >> 3)) & 1) ? C.slate4 : C.slate5; if ((X & 7) === 0 || (Y & 7) === 0) c = C.slate3; }
      // 방 그림자 (오른쪽·아래)
      var dxr = X - (RW + 4), dyr = Y - (RD + 4);
      if ((dxr >= 0 && dxr < 7 && Y > -4 && Y < RD + 10) || (dyr >= 0 && dyr < 7 && X > -4 && X < RW + 10)) {
        var dd = Math.min(dxr >= 0 && dxr < 7 ? dxr : 9, dyr >= 0 && dyr < 7 ? dyr : 9);
        if (dd < 4 || ((x + y) & 1)) c = shade(c);
      }
      b.px(x, y, c);
    }
  }
  var SH = {};
  SH[C.sand1] = C.sand0; SH[C.sand2] = C.sand1; SH[C.sand3] = C.sand1; SH[C.slate4] = C.slate3; SH[C.slate5] = C.slate4; SH[C.slate3] = C.slate2;
  SH[C.leaf1] = C.leaf0; SH[C.leaf2] = C.leaf1; SH[C.leaf3] = C.leaf1; SH[C.leaf0] = C.night1;
  function shade(c) { return SH[c] || c; }

  /* ---------- 방 ---------- */
  function floorPaint(face, u, v) {
    if (face !== 'top') return null;
    var X = u - 4, Y = v - 4;
    if (X < 0 || Y < 0) return C.slate4;
    var plank = Math.floor(Y / 6), off = (plank * 23) % 44;
    if (Y % 6 === 0) return C.wood1;
    if ((X + off) % 44 === 0) return C.wood1;
    var h = hash(X, Y);
    if (h < 0.008) return C.wood0;
    if (h > 0.988) return C.wood4;
    if ((X * 3 + plank * 7) % 29 === 0 && Y % 6 === 3) return C.wood1; // 옹이
    var c = plank % 3 === 1 ? C.wood2 : C.wood3;
    if (plank % 3 === 2 && (X + Y) % 13 === 0) return C.wood2;
    return c;
  }
  function wallPaint(decals, side, x0) {
    return function (face, u, v) {
      var inner = (side === 'L' && face === 'right') || (side === 'R' && face === 'left');
      if (!inner) return null;
      var U = u + x0;
      for (var i = decals.length - 1; i >= 0; i--) {
        var d = decals[i]; if (d.side !== side) continue;
        if (U >= d.u && U < d.u + d.w && v >= d.v && v < d.v + d.h) { var c = d.fn(U - d.u, v - d.v, d.w, d.h); if (c) return c; }
      }
      if (v < 2) return C.wood0;                                  // 걸레받이
      if (v < 14) { if (v === 13) return C.wood4; if (v === 2) return C.wood1; if ((U % 10) === 0) return C.wood1; return side === 'L' ? C.wood2 : C.wood3; }
      if (v === 14) return C.wood1;
      if (v > WH - 3) return side === 'L' ? C.sand1 : C.sand2;     // 천장 쪽 그늘
      var base = side === 'L' ? C.sand2 : C.sand3;
      if (hash(U, v) < 0.015) return side === 'L' ? C.sand1 : C.sand2;
      return base;
    };
  }
  function framed(fn, fr) {
    fr = fr || [C.wood0, C.wood3, C.wood1];
    return function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return fr[0];
      if (u === 1 || v === H - 2) return fr[1];
      if (u === W - 2 || v === 1) return fr[2];
      return fn(u - 2, v - 2, W - 4, H - 4);
    };
  }
  function decals(st) {
    var D = [];
    var L = function (u, v, w, h, fn) { D.push({ side: 'L', u: u, v: v, w: w, h: h, fn: fn }); };
    var Rr = function (u, v, w, h, fn) { D.push({ side: 'R', u: u, v: v, w: w, h: h, fn: fn }); };
    // 칠판
    L(20, 16, 48, 27, framed(function (u, v, W, H) {
      var c = hash(u, v) < 0.05 ? C.board1 : C.board2;
      if (v === H - 1 || u === 0) c = C.board1;
      var n = st.board || 0, rows = [H - 5, H - 9, H - 13, H - 17], lens = [24, 30, 18, 26];
      for (var i = 0; i < Math.min(n, 4); i++) if (v === rows[i] && u > 3 && u < 3 + lens[i] && (u * 7 + i) % 6 !== 0) return i === 1 ? C.amb3 : C.cream;
      if (n >= 5 && u > 31 && u < 41 && v > 3 && v < 13) { var dx = u - 36, dy = v - 8, d = dx * dx + dy * dy * 2; if (d > 10 && d < 22) return C.slate5; }
      if (v === H - 2 && u > 2 && u < 12) return C.slate4;           // 날짜 칸
      if (u > W - 8 && v > 2 && v < H - 3 && v % 3 === 0) return C.slate3; // 오른쪽 알림 칸 줄
      if (u === W - 9) return C.board1;
      return c;
    }));
    L(20, 14, 48, 2, function (u, v) { if (v === 1) return C.wood3; if (u > 34 && u < 41) return v ? C.slate4 : C.slate2; if (u === 8 || u === 11 || u === 13) return C.white; return C.wood1; });
    // 급훈 액자
    L(32, 44, 24, 7, framed(function (u, v, W) { return (v === 1 && u > 1 && u < W - 2 && u % 3 !== 0) ? C.night2 : C.white; }, [C.wood0, C.amb2, C.amb1]));
    // 태극기 액자
    L(st.smartboard ? 3 : 6, st.smartboard ? 41 : 30, 12, 10, framed(function (u, v, W, H) {
      if ((u === 1 || u === W - 2) && (v === 1 || v === H - 2)) return C.night1;
      if (u >= 3 && u <= 4 && v >= 2 && v <= 3) return v === 3 ? C.red2 : C.blue1;
      return C.white;
    }, [C.wood0, C.amb2, C.amb1]));
    // 작품 게시판
    var art = st.art || 0, cols = [C.blue3, C.pink, C.amb3, C.leaf3, C.lilac, C.cream, C.white, C.blue3];
    L(72, 17, 22, 26, framed(function (u, v, W, H) {
      var c = hash(u, v) < 0.25 ? C.sand1 : C.sand2;
      if (v === H - 2 && u > 1 && u < W - 2) return C.red1; // 제목 띠
      for (var i = 0; i < art; i++) {
        var px = 1 + (i % 3) * 6, py = H - 10 - Math.floor(i / 3) * 8;
        if (u >= px && u < px + 5 && v >= py && v < py + 6) {
          if (u === px + 2 && v === py + 5) return C.red2;
          if ((u + v * 2 + i) % 5 === 0) return [C.red1, C.blue1, C.leaf1, C.amb1][i % 4];
          if (v === py && i % 2) return C.leaf2;
          return cols[i % cols.length];
        }
      }
      return c;
    }, [C.wood0, C.wood4, C.wood2]));
    // 달력
    L(97, 24, 10, 15, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (v >= H - 4) return C.red2;
      if (v < H - 5 && u > 0 && (u % 2 === 0) && (v % 2 === 1)) return (u === 6 && v === 5) ? C.red1 : C.slate3;
      return C.white;
    });
    // 스피커
    L(98, 43, 8, 6, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood0; return (u + v) % 2 ? C.wood1 : C.wood2; });
    // 콘센트
    [12, 78].forEach(function (u) { L(u, 6, 3, 3, function (a, b) { return a === 1 && b === 1 ? C.slate3 : C.white; }); });
    // 오른벽: 학급 약속
    if (st.rule) Rr(4, 24, 13, 17, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.sand1;
      if (v >= H - 4) return (u > 1 && u < W - 2 && v < H - 1) ? C.red2 : C.sand1;
      if ((v === H - 7 || v === H - 10 || v === H - 13) && u > 1 && u < W - 2) return u < 4 ? C.leaf1 : (u % 4 ? C.night2 : C.white);
      return C.white;
    });
    // 창 두 개
    [22, 62].forEach(function (u0) {
      Rr(u0, 21, 28, 25, function (u, v, W, H) {
        if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
        if (u === 1 || v === H - 2) return C.white;
        if (u === W - 2 || v === 1) return C.slate4;
        var mid = W >> 1; if (u === mid) return C.slate3; if (u === mid - 1) return C.slate5;
        if (v === 9) return C.slate4;
        var gu = u - 2, gv = v - 2;
        if (((gu - gv + 40) % 15 < 2) && gv > 4) return C.white;      // 유리 반사
        if (gv < 3) return hash(u + u0, v) < 0.5 ? C.sand1 : C.sand2;  // 창밖 운동장
        if (gv < 6) return hash(u + u0, v) < 0.6 ? C.leaf1 : C.leaf2;  // 나무
        return gv > 14 ? C.blue3 : C.blue2;
      });
      Rr(u0 - 1, 20, 30, 1, function () { return C.wood4; });
    });
    // 시간표
    Rr(94, 24, 11, 18, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.blue0;
      if (v >= H - 3) return C.blue1;
      if (u % 3 === 0 || v % 3 === 0) return C.slate4;
      return [C.white, C.cream, C.amb3, C.white, C.pink][((u / 3 | 0) + (v / 3 | 0)) % 5];
    });
    return D;
  }
  function roomSprite(st) {
    var P = new ISO.Painter(420);
    P.box(-4, -4, GZ, RW + 8, RD + 8, -GZ, { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 }, { paint: function (f, u, v) {
      if (f === 'top') return floorPaint(f, u, v);
      if (v === 5) return C.slate4; if (u % 16 === 0) return f === 'left' ? C.slate2 : C.slate1; return null;
    }, noHL: true });
    var ds = decals(st), WR = { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 };
    P.box(-4, -4, 0, RW + 8, 4, WH, WR, { paint: wallPaint(ds, 'R', 4) });
    P.box(-4, 0, 0, 4, RD + 4, WH, WR, { paint: wallPaint(ds, 'L', 0) });
    return P.sprite();
  }

  /* ---------- 가구 ---------- */
  function deskSpr() {
    var P = new ISO.Painter(80);
    [[0, 0], [9, 0], [0, 13], [9, 13]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 10, MET, { noHL: true }); });
    P.box(1, 1, 6, 8, 12, 3, R.slate, { paint: function (f, u, v) { return f === 'right' && v === 1 ? C.night1 : null; } });
    P.box(0, 0, 10, 10, 14, 2, R.wood, { paint: function (f, u, v) { if (f === 'top' && (u + v * 3) % 17 === 0) return C.wood2; return null; } });
    return P.sprite();
  }
  function deskStuff(i) { // 책상 위: 교과서·필통
    var P = new ISO.Painter(40);
    P.box(2, 3 + (i % 3), 0, 5, 4, 1, [R.blue, R.red, R.green, R.amber][i % 4]);
    if (i % 2) P.box(6, 8, 0, 2, 4, 1, R.plum);
    return P.sprite();
  }
  function chairSeat(cl) {
    var P = new ISO.Painter(60);
    [[0, 0], [7, 0], [0, 8], [7, 8]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 6, MET, { noHL: true }); });
    P.box(0, 0, 6, 8, 9, 2, cl);
    return P.sprite();
  }
  function chairBack(cl) {
    var P = new ISO.Painter(60);
    P.box(0, 1, 6, 1, 1, 9, MET, { noHL: true }); P.box(0, 7, 6, 1, 1, 9, MET, { noHL: true });
    P.box(0, 0, 11, 2, 9, 5, cl, { paint: function (f, u, v) { return f === 'right' && v === 3 && u > 1 && u < 7 ? cl.hl : null; } });
    return P.sprite();
  }
  function teacherDesk(st) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 18, 14, 12, R.wood, { paint: function (f, u, v) {
      if (f === 'right') { // 학생 쪽(+X)에서 보이는 면: 서랍 세 칸
        if (u > 8) { if (v === 3 || v === 7 || v === 11) return C.wood1; if (u === 11 && (v === 5 || v === 9 || v === 1)) return C.amb3; }
        if (u === 8) return C.wood1;
        if (u < 8 && v < 10 && u > 0) return C.wood1;
      }
      if (f === 'left' && v === 9) return C.wood2;
      return null;
    } });
    P.box(-1, -1, 12, 20, 16, 2, R.wood, { paint: function (f, u, v) { return f === 'top' && u > 4 && u < 13 && v > 3 && v < 12 ? (v === 4 || u === 5 ? C.board3 : C.board2) : null; } });
    if (st.prep) { P.box(13, 1, 14, 5, 4, 2, R.blue); P.box(13, 1, 16, 5, 4, 2, R.red); P.box(14, 1, 18, 4, 4, 1, R.amber); }
    if (st.eval) {
      P.box(3, 10, 14, 5, 4, 2, R.cream, { paint: function (f, u, v) { return f === 'top' && v === 2 && u > 0 && u < 4 ? C.red2 : null; } });
      P.box(3, 10, 16, 5, 4, 1, R.cream); P.box(10, 12, 14, 4, 1, 1, R.red);
    }
    if (st.neis) {
      P.box(1, 3, 14, 5, 6, 1, R.dark);
      P.box(3, 5, 15, 1, 2, 3, R.dark);
      P.box(1, 1, 17, 2, 11, 9, R.dark, { paint: function (f, u, v) {
        if (f === 'right' && u > 0 && u < 10 && v > 0 && v < 8) {
          if (v === 6 && u < 7) return C.mint; if (v === 4 && u < 9) return C.blue3; if (v === 2 && u < 5) return C.blue3;
          return (u + v) % 7 === 0 ? C.blue2 : C.blue1;
        }
        return null;
      } });
      P.box(7, 4, 14, 3, 7, 1, R.metal, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });
    }
    if (st.parent) {
      P.box(12, 9, 14, 5, 5, 2, R.red);
      P.box(12, 9, 16, 5, 1, 1, R.red); P.box(12, 13, 16, 5, 1, 1, R.red); P.box(13, 9, 17, 2, 5, 1, R.red);
      P.dot(15, 11, 16, C.cream);
    }
    P.box(8, 1, 14, 2, 2, 3, R.cream, { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.red1 : null; } });
    return P.sprite();
  }
  function lectern() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 9, 11, 15, R.wood, { paint: function (f, u, v) {
      if (f === 'right') { if (u === 1 || u === 9 || v === 2 || v === 13) return C.wood2; if (u > 2 && u < 8 && v > 8 && v < 12) return C.amb2; }
      if (f === 'left' && v === 13) return C.wood2;
      return null;
    } });
    P.box(-1, -1, 15, 11, 13, 2, R.wood);
    P.box(2, 2, 17, 4, 6, 1, R.cream, { paint: function (f, u, v) { return f === 'top' && u === 2 ? C.slate4 : null; } });
    return P.sprite();
  }
  function lockers() {
    var P = new ISO.Painter(160);
    var bags = [C.red1, C.blue1, C.leaf1, C.amb1, C.plum, null, C.red2, C.blue2, null, C.amb2, C.leaf2, C.lilac, C.pink, null, C.blue1, C.red1];
    P.box(0, 0, 0, 46, 10, 16, R.wood, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      var cu = u % 6, cv = v % 8;
      if (cu === 0 || cv === 0 || v === 15) return C.wood1;
      if (cv === 7) return C.wood4;
      var cell = Math.floor(u / 6) + Math.floor(v / 8) * 8, bag = bags[cell % 16];
      if (bag && cv < 5 && cu > 1 && cu < 5) return cv === 4 ? C.wood0 : (cv === 3 && cu === 2 ? C.white : bag);
      if (cu === 5 && cv === 6) return C.amb3; // 이름표
      return cv < 6 ? C.wood0 : C.wood1;
    } });
    return P.sprite();
  }
  function plant(kind) {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 5, 5, 5, kind === 1 ? R.blue : R.red, { paint: function (f, u, v) { return f !== 'top' && v === 4 ? (kind === 1 ? C.blue2 : C.red2) : null; } });
    P.box(1, 1, 5, 3, 3, 1, R.soil, { noHL: true });
    var leaves = kind === 2 ? ['..k..', '.kgk.', 'kgGgk', '.kGk.', 'kgGgk', '.kgk.', '..k..'] : kind === 3 ?
      ['...k.k....', '..kGkGk.k.', '.kgGgGkGk.', 'kgGHGgGgGk', 'kgGgGHgGgk', '.kgGgGgGk.', '..kkgggkk.', '....kk....'] :
      ['.k.k..k.', 'kgkgkkgk', 'kGgHggGk', '.kgGGgk.', 'kgGggGgk', '.kkgGkk.', '...kk...'];
    var s = ISO.grid(leaves, { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 6 - s.h + 2);
    return P.sprite();
  }
  function bigPlant() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 8, 8, 8, R.cream, { paint: function (f, u, v) { return f !== 'top' && (v === 6 || v === 2) ? C.amb1 : null; } });
    var s = ISO.grid(['....k..k....', '...kGk.kGk..', '..kgGkkGgk..', '.k.kgGGgk.k.', 'kGk.kgGk.kGk', 'kgGkkGgGkGgk', '.kgGgGHgGgk.', '..kgGgGgGk..', '.kGgGHgGgGk.', 'kgGkgGgGkGgk', '.kk.kgGgk.kk', '....kkkk....'], { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 9 - s.h + 3);
    return P.sprite();
  }
  function bookshelf(alt) {
    var P = new ISO.Painter(140);
    var spines = alt ? [C.blue1, C.night2, C.red1, C.leaf1, C.slate2, C.amb1, C.plum, C.blue0, C.red2, C.slate3, C.leaf0, C.amb2] : [C.red1, C.blue1, C.amb2, C.leaf1, C.plum, C.cream, C.blue2, C.red2, C.leaf2, C.amb1, C.lilac, C.slate3];
    var SW = alt ? 24 : 26;
    P.box(0, 0, 0, SW, 8, 22, alt ? R.wood : R.darkwood, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (u === 0 || u === SW - 1 || v === 0 || v === 21) return C.wood1;
      var sh = v % 7; if (sh === 0) return C.wood3;
      if (sh === 6) return C.wood0;
      var idx = Math.floor(u / 2) + Math.floor(v / 7) * 5, col = spines[idx % spines.length], tall = (alt ? 4 : 3) + (idx * 7) % 3;
      if (sh > tall) return C.wood0;
      if (alt && u % 2 === 0 && (sh === 3 || sh === 4)) return idx % 3 === 0 ? C.amb3 : C.cream; // 두꺼운 연구서 라벨
      if (u % 2 === 1 && sh === 2) return C.white;
      if (u % 2 === 0 && idx % 5 === 3) return C.wood0;
      return col;
    } });
    return P.sprite();
  }
  function cleanCab() {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 10, 8, 30, MET, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (u === 5) return C.slate2;
      if ((u === 3 || u === 7) && v > 13 && v < 18) return C.amb2;
      if (v > 22 && v < 28 && v % 2 === 0 && u > 0 && u < 10 && u !== 5) return C.slate2;
      if (u > 0 && u < 4 && v > 2 && v < 6) return C.blue2;
      return null;
    } });
    return P.sprite();
  }
  function broom() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 3, 2, 3, R.amber); P.box(1, 0, 3, 1, 1, 18, R.wood, { noHL: true });
    return P.sprite();
  }
  function bin() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 6, 6, 7, R.blue, { paint: function (f, u, v) { return f !== 'top' && v === 5 ? C.blue2 : null; } });
    P.box(1, 1, 7, 4, 4, 1, R.dark, { noHL: true, noLine: true });
    P.dot(2, 2, 8, C.white);
    return P.sprite();
  }
  function counselTable() {
    var P = new ISO.Painter(90);
    P.box(5, 5, 0, 2, 2, 9, MET, { noHL: true });
    P.box(0, 0, 9, 12, 12, 2, R.cream);
    P.box(3, 3, 11, 3, 4, 1, R.amber); P.box(7, 6, 11, 2, 2, 2, R.cream);
    [[-6, 3], [14, 3]].forEach(function (c) { P.box(c[0], c[1], 0, 1, 1, 5, MET, { noHL: true }); P.box(c[0], c[1], 5, 5, 6, 2, R.blue); });
    return P.sprite();
  }
  function mailbox() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 7, 6, 7, R.red, { paint: function (f, u, v) { if (f === 'left' && v === 5 && u > 1 && u < 6) return C.night0; if (f === 'left' && v === 2 && u > 2 && u < 5) return C.white; return null; } });
    P.box(0, 0, 7, 7, 6, 1, R.red);
    return P.sprite();
  }


  /* ---------- 후반 소품 ---------- */
  function photoFn(i) {
    var bg = [C.blue3, C.leaf3, C.sand2, C.pink, C.lilac, C.amb3][i % 6], cl = [C.red1, C.blue1, C.leaf1, C.amb2, C.plum, C.white];
    return framedFn2(function (u, v, w, h) {
      if (v <= 1) return cl[(u + i) % cl.length];
      if (v === 2) return (u + i) % 2 ? (i % 2 ? C.amb3 : C.pink) : cl[(u * 2 + i) % cl.length];
      return bg;
    }, [C.wood0, C.wood3][i % 2]);
  }
  function framedFn2(fn, fr) { return ISO.framedFn(fn, fr); }
  function awardFn(i) {
    var fr = i % 2 ? C.amb2 : C.wood1;
    return ISO.framedFn(function (u, v, w, h) {
      if (v === 1 && u > 0 && u < w - 1) return i % 2 ? C.blue1 : C.red2;                 // 도장·리본
      if (v === 2 && u === w >> 1) return C.red2;
      if (v >= h - 2) return C.slate3;
      if (v === h - 4 || v === h - 6) return u > 0 && u < w - 1 ? C.slate4 : C.white;
      if (v === 3) return u > 0 && u < w - 1 && u % 2 ? C.slate4 : C.white;
      return C.white;
    }, fr);
  }
  function smartFn(u, v, w, h) {
    if (u === 0 || v === 0 || u === w - 1 || v === h - 1) return C.slate1;
    if (u === 1 || v === 1 || u === w - 2 || v === h - 2) return C.slate4;
    if (v === 2 && u > 3 && u < w - 4) return C.slate2;                                  // 아래 받침 틀
    if (v === 3 || u === 2 || v === h - 3 || u === w - 3) return C.night0;
    var X = u - 3, Y = v - 4, W = w - 6, H = h - 8;
    if (Y >= H - 2) return u < w - 7 ? C.blue2 : C.red2;                                // 위쪽 메뉴 줄
    if (Y === 0 && X > 1 && X < 8) return C.mint;
    if (X > 1 && X < W - 2 && Y > 3 && Y < 8) return Y === 4 || X === 2 ? C.white : C.blue3;   // 사진
    if (X > 1 && X < W - 3 && (Y === 10 || Y === 12) && X % 5 !== 4) return C.cream;     // 글줄
    if (X + Y > W + 4) return C.blue1;
    return C.night1;
  }
  function plateSpr(kind) {
    var P = new ISO.Painter(40);
    var col = { head: R.amber, master: R.blue, vice: R.green, principal: R.red, office: R.metal }[kind] || R.amber;
    P.box(0, 0, 0, 8, 2, 5, col, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (v === 3 && u > 1 && u < 6 && u !== 4 + (kind === 'office' ? 1 : 0)) return C.cream;
      if (v === 2 && u > 2 && u < 7) return kind === 'principal' ? C.amb3 : C.white;
      if (v === 1 && u > 1 && u < 5) return C.cream;
      return null;
    } });
    return P.sprite();
  }
  var BCOL = [R.blue, R.red, R.green, R.amber, R.plum];
  function bookStack(n, seed) {
    var P = new ISO.Painter(40);
    for (var i = 0; i < n; i++) {
      var c = BCOL[(i + seed) % BCOL.length], ox = (i + seed) % 3 === 1 ? 1 : 0, oy = (i + seed) % 2;
      P.box(ox, oy, i * 2, 7, 5, 2, c, { paint: function (f, u, v) {
        if (f === 'left' && v === 0 && u > 2 && u < 5) return C.amb3;
        if (f === 'right') return v === 0 ? C.sand1 : C.cream;
        return null;
      } });
    }
    return P.sprite();
  }
  function letterBox() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 7, 6, 4, R.wood, { paint: function (f, u, v) {
      if (f === 'top') return u > 0 && u < 6 && v > 0 && v < 5 ? C.wood0 : null;
      if (f === 'left' && v === 2 && u > 1 && u < 5) return C.cream;
      return null;
    } });
    [[1, 5, C.cream], [3, 6, C.sand2], [5, 4, C.pink]].forEach(function (e, i) {
      P.box(e[0], 1, 4, 1, 4, e[1] - 2, { hl: C.white, top: C.white, left: e[2], right: C.cream, line: C.sand0 }, { paint: function (f, u, v) { return f === 'right' && u === 2 && v === e[1] - 4 ? (i === 1 ? C.blue2 : C.red2) : null; } });
    });
    return P.sprite();
  }
  function reportBox() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 10, 7, 6, R.cream, { paint: function (f, u, v) {
      if (f === 'left') { if (v === 4) return C.sand1; if (v < 4 && u > 2 && u < 8 && v > 0 && v < 3) return C.blue2; }
      if (f === 'right' && v === 4) return C.sand0;
      return null;
    } });
    return P.sprite();
  }
  function binders(n) {
    var P = new ISO.Painter(50);
    for (var i = 0; i < n; i++) P.box(i % 2, 0, i * 2, 9, 6, 2, [R.blue, R.red, R.green][i % 3], { paint: function (f, u, v) { return f === 'right' ? C.cream : (f === 'left' && v === 0 && u > 5 && u < 8 ? C.white : null); } });
    return P.sprite();
  }

  /* ---------- 운동장 소품 ---------- */
  function tree(big) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 3, 3, big ? 16 : 10, R.darkwood);
    var rows = ['.....kkkkk.....', '...kkGGgGGkk...', '..kGGgGHGgGGk..', '.kGgGHHGGGgGgk.', '.kGGGHGGgGHGgk.', 'kGgGGGGGgGGGgGk', 'kGGgGgGHGGgGGgk', 'kgGGGGgGGgGGGgk', 'kgggGGGGGGGggk.', '.kggggGGGgggk..', '..kkgggggggk...', '....kkkkkkk....'];
    var s = ISO.grid(rows, { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    var sc = big ? 2 : 1, top = big ? 14 : 8;
    for (var y = 0; y < s.h * sc; y++) for (var x = 0; x < s.w * sc; x++) {
      var c = s.d[Math.floor(y / sc) * s.w + Math.floor(x / sc)];
      if (c) P.b.d[(P.oy - top - s.h * sc + y) * P.b.w + P.ox - (s.w * sc >> 1) + x + 1] = c;
    }
    return P.sprite();
  }
  function bedSpr(w, d) {
    var P = new ISO.Painter(260);
    P.box(0, 0, 0, w, d, 4, R.slate, { paint: function (f, u, v) {
      if (f === 'top' && u > 0 && v > 0 && u < w - 1 && v < d - 1) {
        var h = hash(u * 3 + w, v * 5 + d);
        if (h < 0.1) return [C.red2, C.amb3, C.pink, C.white, C.lilac][Math.floor(h * 49) % 5];
        if (h < 0.55) return (u + v) % 3 ? C.leaf2 : C.leaf3;
        return h < 0.8 ? C.leaf1 : C.wood1;
      }
      return null;
    } });
    return P.sprite();
  }
  function fence(len, axis) {
    var P = new ISO.Painter(420);
    for (var i = 0; i <= len; i += 8) { if (axis === 'X') P.box(i, 0, 0, 2, 2, 12, R.cream); else P.box(0, i, 0, 2, 2, 12, R.cream); }
    if (axis === 'X') { P.box(0, 0, 9, len + 2, 1, 2, R.green); P.box(0, 0, 4, len + 2, 1, 2, R.green); }
    else { P.box(0, 0, 9, 1, len + 2, 2, R.green); P.box(0, 0, 4, 1, len + 2, 2, R.green); }
    return P.sprite();
  }
  function pillar(sign) {
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 7, 7, 24, R.slate, { paint: function (f, u, v) {
      if (sign && f === 'right' && v > 8 && v < 21 && u > 0 && u < 6) return v === 14 || v === 11 || v === 17 ? C.night2 : C.cream;
      if (f !== 'top' && (v === 4 || v === 5)) return C.slate2;
      return null;
    } });
    P.box(-1, -1, 24, 9, 9, 3, R.red);
    return P.sprite();
  }
  function bars() { // 철봉
    var P = new ISO.Painter(120);
    [0, 16, 32].forEach(function (y, i) { P.box(0, y, 0, 2, 2, 12 + i * 4, R.red); });
    P.box(0, 0, 11, 1, 17, 1, MET, { noHL: true }); P.box(0, 16, 15, 1, 17, 1, MET, { noHL: true });
    return P.sprite();
  }
  function flagpole() {
    var P = new ISO.Painter(160);
    P.box(-3, -3, 0, 7, 7, 3, R.slate);
    P.box(0, 0, 3, 1, 1, 56, MET, { noHL: true });
    var flag = ISO.grid(['kkkkkkkkkkk', 'kwwwwwwwwwk', 'kwkwwwwwkwk', 'kwwwwrwwwwk', 'kwwwrbwwwwk', 'kwwwwwwwwwk', 'kwkwwwwwkwk', 'kkkkkkkkkkk'], { k: C.slate3, w: C.white, r: C.red2, b: C.blue1 });
    P.b.blit(flag, P.ox + 1, P.oy - 58);
    return P.sprite();
  }
  function building() { // 본관: 뒤쪽을 채우는 3층 건물
    var P = new ISO.Painter(520);
    var Wd = { hl: C.white, top: C.slate4, left: C.cream, right: C.sand2, line: C.wood0 };
    P.box(0, 0, 0, 300, 30, 63, Wd, { paint: function (f, u, v) {
      if (f === 'top') return (u + v) % 9 === 0 ? C.slate3 : null;
      if (v < 3) return f === 'left' ? C.slate3 : C.slate2;
      if (v % 21 === 20) return f === 'left' ? C.sand2 : C.sand1;          // 층 띠
      var fl = v % 21, col = f === 'left' ? u % 18 : u % 12;
      if (fl > 6 && fl < 17 && col > 3 && col < (f === 'left' ? 16 : 10)) {
        if (fl === 7 || col === 4) return C.slate2;
        if (fl === 16) return C.white;
        if ((col + fl) % 7 === 0) return C.white;
        return fl > 12 ? C.blue2 : C.blue3;
      }
      if (f === 'left' && u > 200 && u < 228 && v < 18) { if (v === 17 || u === 97 || u === 123) return C.slate2; return u === 110 ? C.slate3 : C.blue1; } // 현관
      return null;
    } });
    P.box(200, 30, 18, 28, 8, 3, R.red); // 현관 차양
    P.box(0, 0, 63, 300, 30, 3, R.slate);
    return P.sprite();
  }
  function bench() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 2, 2, 5, R.slate); P.box(0, 14, 0, 2, 2, 5, R.slate);
    P.box(-1, -1, 5, 5, 18, 2, R.wood);
    return P.sprite();
  }

  /* ---------- 자리: 4줄 × 3열 = 12석 ---------- */
  var SEATS = [];
  [34, 56, 78, 100].forEach(function (x) { [20, 48, 76].forEach(function (y) { SEATS.push({ dx: x, dy: y }); }); });
  var LOOKS = [[0, 0], [1, 1], [2, 2], [3, 3], [1, 4], [0, 5], [3, 1], [2, 0], [0, 3], [1, 2], [2, 5], [3, 4]];

  var cacheSpr = {};
  function once(key, fn) { return cacheSpr[key] || (cacheSpr[key] = fn()); }

  /* st: { desks, rule, prep, lesson, board, eval, guide, parent, neis, stage(1~6), art } */
  function objects(st) {
    var o = [];
    var rkey = 'room' + (st.rule ? 1 : 0) + (st.board || 0) + (st.art || 0) + (st.smartboard ? 's' : '');
    o.push({ id: 'room', spr: once(rkey, function () { return roomSprite(st); }), X: 0, Y: 0, key: -999, quiet: true });
    // 바깥
    var Q = function (id, fn, X, Y, key, sh) { o.push({ id: id, spr: once(id, fn), X: X, Y: Y, Z: GZ, key: key, quiet: true, shadow: sh }); };
    Q('main', building, -262, -96, -3000);
    Q('flag', flagpole, -40, 30, -1900, [5, 2]);
    Q('treeA', function () { return tree(true); }, 60, -40, -1500, [12, 4]);
    Q('treeE', function () { return tree(false); }, -20, -52, -1500, [7, 3]);
    Q('treeB', function () { return tree(false); }, 120, -36, -1400, [7, 3]);
    Q('treeC', function () { return tree(true); }, -46, 40, -1450, [12, 4]);
    Q('treeD', function () { return tree(false); }, -40, 96, -1300, [7, 3]);
    Q('bedA', function () { return bedSpr(10, 80); }, RW + 12, 8, 150);
    Q('bedB', function () { return bedSpr(70, 10); }, 20, RD + 4, 150);
    Q('barsA', bars, RW + 40, 40, 220, [6, 2]);
    Q('bench', bench, RW + 24, 12, 130, [6, 2]);
    Q('fenceL', function () { return fence(150, 'Y'); }, -34, -40, -1600);
    Q('gateA', function () { return pillar(true); }, -38, RD + 8, 90, [6, 2]);
    Q('gateB', function () { return pillar(false); }, -38, RD + 34, 120, [6, 2]);
    Q('fenceF', function () { return fence(120, 'Y'); }, -34, RD + 44, 160);
    // 방 안
    o.push({ id: 'room_plant', spr: once('bigPlant', bigPlant), X: 3, Y: 3, key: 10, quiet: true, shadow: [5, 2] });
    o.push({ id: 'lockers', spr: once('lockers', lockers), X: 18, Y: 0, key: 46, quiet: true });
    o.push({ id: 'shelf', spr: once('shelf', bookshelf), X: 90, Y: 0, key: 105, quiet: !st.fresh, hidden: !(st.stage >= 3) });
    o.push({ id: 'cab', spr: once('cab', cleanCab), X: 117, Y: 1, key: 124, quiet: true });
    o.push({ id: 'broom', spr: once('broom', broom), X: 114, Y: 2, key: 118, quiet: true });
    o.push({ id: 'bin', spr: once('bin', bin), X: 120, Y: 60, key: 185, quiet: true, shadow: [4, 2] });
    if (st.lesson) o.push({ id: 'lectern', spr: once('lectern', lectern), X: 8, Y: 42, key: 63, shadow: [8, 3, 1, 0] });
    var tdk = 'tdesk' + (st.prep ? 1 : 0) + (st.eval ? 1 : 0) + (st.neis ? 1 : 0) + (st.parent ? 1 : 0);
    o.push({ id: 'tdesk', spr: once(tdk, function () { return teacherDesk(st); }), X: 4, Y: 88, key: 4 + 9 + 88 + 7, quiet: true, shadow: [12, 4, 1, 0] });
    if (st.stage >= 2) {
      o.push({ id: 'plantA', spr: once('plantA', function () { return plant(0); }), X: 22, Y: 2, Z: 16, key: 60 });
      o.push({ id: 'plantB', spr: once('plantB', function () { return plant(1); }), X: 52, Y: 2, Z: 16, key: 62 });
    }
    if (st.stage >= 4) o.push({ id: 'plantC', spr: once('plantC', function () { return plant(3); }), X: 37, Y: 2, Z: 16, key: 61 });
    if (st.guide) o.push({ id: 'mailbox', spr: once('mailbox', mailbox), X: 100, Y: 1, Z: st.stage >= 3 ? 22 : 0, key: 112 });
    if (st.parent) o.push({ id: 'ctable', spr: once('ctable', counselTable), X: 110, Y: 94, key: 214, shadow: [9, 3, 0, 0] });
    if (st.desks) for (var i = 0; i < SEATS.length; i++) {
      var s = SEATS[i], cl = [R.amber, R.blue, R.green, R.red][i % 4];
      o.push({ id: 'desk' + i, spr: once('desk', deskSpr), X: s.dx, Y: s.dy, key: s.dx + 5 + s.dy + 7, shadow: [9, 3, 2, 0] });
      if (st.prep) o.push({ id: 'stuff' + i, spr: once('stuff' + (i % 6), function () { return deskStuff(i); }), X: s.dx, Y: s.dy, Z: 12, key: s.dx + 5 + s.dy + 7.2, quiet: true });
      o.push({ id: 'seat' + i, spr: once('seat' + (i % 4), function () { return chairSeat(cl); }), X: s.dx + 11, Y: s.dy + 2, key: s.dx + s.dy + 16, quiet: true });
      o.push({ id: 'back' + i, spr: once('back' + (i % 4), function () { return chairBack(cl); }), X: s.dx + 18, Y: s.dy + 2, key: s.dx + s.dy + 27, quiet: true });
    }
    // 후반 물건
    var WI = function (id, side, u, v, w, h, fn) { var it = once('wi' + id, function () { return ISO.wallItem(id, side, u, v, w, h, fn); }); o.push(Object.assign({}, it)); };
    var FR = [['L', 21, 44], ['L', 58, 44], ['L', 67, 44], ['L', 76, 44], ['L', 85, 44], ['R', 51, 32]];
    for (var fi = 0; fi < Math.min(st.frames || 0, 6); fi++) WI('frame' + fi, FR[fi][0], FR[fi][1], FR[fi][2], 8, 7, photoFn(fi));
    var AW = [['R', 106, 41], ['R', 114, 41], ['R', 122, 41], ['R', 106, 31]];
    for (var ai = 0; ai < Math.min(st.award || 0, 4); ai++) WI('award' + ai, AW[ai][0], AW[ai][1], AW[ai][2], 6, 9, awardFn(ai));
    if (st.smartboard) WI('smartboard', 'L', 2, 18, 17, 22, smartFn);
    if (st.shelf2) o.push({ id: 'shelf2', spr: once('shelf2', function () { return bookshelf(true); }), X: 65, Y: 0, key: 78, shadow: [10, 3, 0, 0] });
    if (st.nameplate) o.push({ id: 'nameplate', spr: once('plate' + st.nameplate, function () { return plateSpr(st.nameplate); }), X: 12, Y: 101, Z: 14, key: 4 + 9 + 88 + 9 });
    var an = Math.min(st.anthology || 0, 4);
    if (an) o.push({ id: 'anthA', spr: once('anthA' + an, function () { return bookStack(an, 0); }), X: 28, Y: 2, Z: 16, key: 60.5 });
    if (an >= 3) o.push({ id: 'anthB', spr: once('anthB' + (an - 2), function () { return bookStack(an - 2, 2); }), X: 45, Y: 2, Z: 16, key: 61.5 });
    if (st.letterbox) o.push({ id: 'letterbox', spr: once('letterbox', letterBox), X: 108, Y: 1, Z: st.stage >= 3 ? 22 : 0, key: 112.5 });
    var fl = Math.min(st.files || 0, 3);
    if (fl) {
      var nb = fl === 3 ? 2 : 1;
      o.push({ id: 'repbox0', spr: once('repbox', reportBox), X: 6, Y: 104, key: 4 + 9 + 104 + 7, shadow: [8, 3, 0, 0] });
      if (nb > 1) o.push({ id: 'repbox1', spr: once('repbox', reportBox), X: 6, Y: 104, Z: 6, key: 4 + 9 + 104 + 7.2 });
      if (fl >= 2) o.push({ id: 'binders', spr: once('binders' + fl, function () { return binders(fl); }), X: 6, Y: 104, Z: nb * 6, key: 4 + 9 + 104 + 7.4 });
    }
    return o.filter(function (x) { return !x.hidden; });
  }
  function signature(st) { return JSON.stringify(st); }

  function over(b, host, now) {
    var p = host.screen(52, -1, 46);
    var s = ISO.grid(['..kkkk..', '.kwwwwk.', 'kwwwwwwk', 'kwwwwwwk', 'kwwwwwwk', 'kwwwwwwk', '.kwwwwk.', '..kkkk..'], { k: C.night1, w: C.white });
    b.blit(s, p.x - 4, p.y - 4);
    b.px(p.x - 3, p.y - 3, C.slate5);
    var a = ((now / 1000) % 60) / 60 * Math.PI * 2;
    b.px(p.x, p.y, C.night0); b.px(p.x - 1, p.y, C.night0); b.px(p.x - 1, p.y - 1, C.night0); b.px(p.x - 1, p.y - 2, C.night0);
    b.px(p.x + Math.round(Math.sin(a) * 2), p.y - Math.round(Math.cos(a) * 2), C.red2);
  }
  /* 방을 화면에 놓는 자리: 넓으면 오른쪽 아래, 좁으면 가운데 */
  function place(W, H) {
    var bottom = Math.floor((RW + RD + 8) / 2) - GZ;
    if (W >= 300) return { cx: W - 6 - (RW + 8), cy: H - 8 - bottom };
    return { cx: Math.round(W / 2 - (RW - RD) / 2), cy: H - 6 - bottom };
  }

  var DEF = {
    size: { w: 196, h: 196 }, place: place,
    panLimit: function (W) { return W >= 300 ? 0 : Math.max(0, Math.ceil((RW + RD + 16 - W) / 2) + 4); },
    ground: ground, objects: objects, signature: signature, over: over,
    seats: SEATS, looks: LOOKS,
    seatPos: function (i) { var s = SEATS[i]; return { X: s.dx + 13, Y: s.dy + 6, Z: 4 }; },
    door: { X: 60, Y: RD + 2 }, boardSpot: { X: 10, Y: 60 }, deskSpot: { X: 26, Y: 96 }, tableSpot: { X: 106, Y: 92 },
    parts: function () {
      return {
        '학생 책상': deskSpr(), '책상 위 책': deskStuff(1), '의자 앉는 판': chairSeat(R.amber), '의자 등받이': chairBack(R.blue),
        '교사 책상(빈)': teacherDesk({}), '교사 책상(컴퓨터·전화기)': teacherDesk({ prep: 1, eval: 1, neis: 1, parent: 1 }),
        '교탁': lectern(), '사물함': lockers(), '학급문고 책장': bookshelf(), '청소함': cleanCab(), '빗자루': broom(), '휴지통': bin(),
        '화분 1': plant(0), '화분 2': plant(1), '화분 3': plant(2), '화분 4': plant(3), '큰 화분': bigPlant(),
        '상담 탁자': counselTable(), '마음 우체통': mailbox(),
        '큰 나무': tree(true), '작은 나무': tree(false), '화단': bedSpr(40, 10), '울타리': fence(48, 'X'), '교문 기둥': pillar(true),
        '본관': building(), '철봉': bars(), '국기 게양대': flagpole(), '벤치': bench(),
        '교실(빈)': roomSprite({}), '교실(칠판·약속·작품)': roomSprite({ rule: 1, board: 5, art: 9 })
      };
    }
  };
  root.TEACHER_SCENE = DEF;

  /* ---------- 장면 속 생활 ---------- */
  DEF.populate = function (host, o) {
    o = o || {};
    host.actors = [];
    var T = new Walker({ X: o.tx || 12, Y: o.ty || 66, pose: o.tpose || 'front0', speed: 0.035, look: function (p) { return PEOPLE.teacher(p); } });
    T.role = 'teacher'; host.actors.push(T); host.teacher = T;
    host.kids = [];
    var n = o.kids === undefined ? SEATS.length : o.kids;
    for (var i = 0; i < n; i++) (function (i) {
      var lk = LOOKS[i % LOOKS.length], sp = DEF.seatPos(i);
      var k = new Walker({ X: sp.X, Y: sp.Y, pose: 'sit', speed: 0.03, look: function (p) { return PEOPLE.kid(lk[0], lk[1], p); } });
      k.seat = i; k.Z = sp.Z;
      if (o.entering && i >= n - o.entering) {
        var j = i - (n - o.entering);
        k.X = DEF.door.X + j * 9; k.Y = DEF.door.Y + 4 + (j % 2) * 3; k.Z = 0; k.pose = 'back0';
        setTimeout(function () {
          k.go(sp.X + 4, DEF.door.Y - 4 - j * 2, function () { k.go(sp.X, sp.Y, function () { k.Z = sp.Z; k.pose = 'sit'; k.updKey(); }); });
        }, (o.enterDelay || 300) + j * 900);
      }
      k.updKey();
      k.bob = function (now) { return k.pose === 'sit' && ((Math.floor(now / 260) + i * 7) % 23 === 0) ? -1 : 0; };
      host.actors.push(k); host.kids.push(k);
    })(i);
  };
  DEF.life = function (host, now, dt) {
    host.actors.forEach(function (a) { a.step(dt); });
    if (!host._nextBubble || now > host._nextBubble) {
      host._nextBubble = now + 1300 + Math.random() * 1500;
      var sitting = (host.kids || []).filter(function (k) { return k.pose === 'sit'; });
      if (sitting.length) {
        var k = sitting[Math.floor(Math.random() * sitting.length)];
        var kinds = host.mood === 'low' ? ['bang', 'zzz', 'ask', 'dots'] : ['note', 'heart', 'ask', 'star', 'dots', 'book'];
        host.bubble(k, kinds[Math.floor(Math.random() * kinds.length)], 1600);
      }
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
