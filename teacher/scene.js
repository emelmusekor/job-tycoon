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
  var SEASON = null, DRESS = null; // 4차: 계절('spring'|'summer'|'fall'|'winter'), 행사 날(sports|trip|fest|grad)
  /* 계절 땅 색: 기본(null)은 예전 그대로 */
  var SEA = {
    summer: {}, fall: {}, winter: {}
  };
  SEA.summer[C.leaf3] = C.leaf2; SEA.summer[C.leaf2] = C.leaf1; SEA.summer[C.leaf1] = C.leaf0;
  SEA.winter[C.leaf3] = C.white; SEA.winter[C.leaf2] = C.white; SEA.winter[C.leaf1] = C.slate6; SEA.winter[C.leaf0] = C.slate5; SEA.winter[C.amb3] = C.white;
  SEA.winter[C.sand3] = C.white; SEA.winter[C.sand2] = C.slate6; SEA.winter[C.sand1] = C.slate5; SEA.winter[C.sand0] = C.slate4;
  function seaGround(c, x, y) {
    if (!SEASON) return c;
    if (SEASON === 'fall') {
      if (c === C.leaf2) return ((x * 3 + y * 5) % 7 < 3) || hash(x >> 3, y >> 2) < 0.3 ? C.sand1 : C.leaf1;
      if (c === C.leaf3) return C.amb2;
      if (c === C.leaf0) return C.wood1;
      return c;
    }
    if (SEASON === 'spring') { if (c === C.amb3 && (x + y) % 3 === 0) return C.pink; return c; }
    var m = SEA[SEASON]; return (m && m[c]) || c;
  }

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
      var tk = trackAt(X, Y);
      if (tk === 1) c = C.white; else if (tk === 2) c = ((x + y) & 1) && hash(x, y) < 0.3 ? C.sand2 : C.sand1; else if (tk === 3) c = grassAt(x, y);
      else if (X < -24 || Y < -24 || Y > RD + 120 || X > 330) c = grassAt(x, y);
      else c = sandAt(X, Y, x, y);
      if (SEASON === 'spring' && (X < -24 || Y < -24) && hash(x * 7, y * 3) < 0.006) c = (x & 1) ? C.pink : C.white;
      c = seaGround(c, x, y);
      if (SEASON === 'winter' && !(X < -24 || Y < -24) && hash(x, y * 5) < 0.04) c = C.sand2;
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
  SH[C.white] = C.slate5; SH[C.slate6] = C.slate5; SH[C.amb2] = C.amb1; SH[C.pink] = C.red1; SH[C.wood1] = C.wood0;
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
    if (plank % 3 === 2 && (X + Y) % 13 === 0) c = C.wood2;
    if (SEASON === 'summer' || SEASON === 'spring') { // 창빛: 두 창에서 바닥으로 기울어 떨어지는 밝은 판
      var lim = SEASON === 'summer' ? 34 : 22;
      for (var wi = 0; wi < 2; wi++) {
        var a0 = (wi ? 62 : 22) + Y * 0.5, a1 = a0 + 26;
        if (Y > 2 && Y < lim && X > a0 && X < a1) {
          var edge = Y >= lim - 2 || X < a0 + 1.5 || X > a1 - 1.5;
          if (edge && (X + Y) & 1) return c;
          return c === C.wood2 ? C.wood3 : C.wood4;
        }
      }
    }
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
        var hh = hash(u + u0, v);
        if (SEASON === 'winter') {
          if (gv < 3) return hh < 0.5 ? C.slate6 : C.white;
          if (gv < 6) return hh < 0.5 ? C.slate4 : C.slate6;
          if (hash(u * 3 + u0, v * 7) < 0.07) return C.white;               // 창밖 눈
          return gv > 14 ? C.slate5 : C.blue3;
        }
        if (gv < 3) return hh < 0.5 ? C.sand1 : C.sand2;  // 창밖 운동장
        if (SEASON === 'fall' && gv < 6) return hh < 0.4 ? C.amb1 : hh < 0.75 ? C.amb2 : C.red1;
        if (SEASON === 'spring' && gv < 6) return hh < 0.3 ? C.pink : hh < 0.65 ? C.leaf2 : C.white;
        if (SEASON === 'summer' && gv < 6) return hh < 0.6 ? C.leaf0 : C.leaf1;
        if (gv < 6) return hh < 0.6 ? C.leaf1 : C.leaf2;  // 나무
        if (SEASON === 'summer') return gv > 14 ? C.blue2 : C.blue1;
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
    var TM = { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 };
    if (SEASON === 'spring') TM = { k: C.red1, g: C.leaf1, G: C.pink, H: C.white };
    if (SEASON === 'summer') TM = { k: C.night1, g: C.leaf0, G: C.leaf1, H: C.leaf2 };
    if (SEASON === 'fall') TM = { k: C.wood0, g: C.red1, G: C.amb1, H: C.amb2 };
    if (SEASON === 'winter') TM = { k: C.slate3, g: C.slate4, G: C.slate5, H: C.white };
    if (SEASON === 'spring') rows = rows.map(function (r, j) { return r.replace(/[gH]/g, function (ch, i) { return ch === 'g' && (i * 5 + j * 3) % 4 ? 'G' : ch; }); });
    var s = ISO.grid(rows, TM);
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
        if (SEASON === 'winter') return h < 0.6 ? C.white : h < 0.85 ? C.slate6 : C.slate5;
        if (SEASON === 'fall') return h < 0.15 ? C.amb2 : h < 0.5 ? C.wood2 : h < 0.8 ? C.amb1 : C.wood1;
        if (h < (SEASON === 'spring' || SEASON === 'summer' ? 0.2 : 0.1)) return (SEASON === 'spring' ? [C.pink, C.white, C.pink, C.amb3, C.lilac] : [C.red2, C.amb3, C.pink, C.white, C.lilac])[Math.floor(h * 49) % 5];
        if (h < 0.55) return SEASON === 'summer' ? ((u + v) % 3 ? C.leaf1 : C.leaf2) : (u + v) % 3 ? C.leaf2 : C.leaf3;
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
    P.box(0, 0, 63, 300, 30, 3, SEASON === 'winter' ? { hl: C.white, top: C.white, left: C.slate5, right: C.slate4, line: C.slate3 } : R.slate);
    return P.sprite();
  }
  /* ---------- 4차: 넓은 화면의 바깥 세상(운동장 트랙·골대·놀이터·급식실·체육관·쉼터·텃밭·나무) ---------- */
  var TRACK = { X: 236, Y: 24, rx: 70, ry: 46 };
  function trackAt(X, Y) { // 0 밖, 1 선, 2 트랙 흙, 3 안쪽 마당
    var dx = (X - TRACK.X) / TRACK.rx, dy = (Y - TRACK.Y) / TRACK.ry, d = Math.sqrt(dx * dx + dy * dy);
    if (d > 1.04) return 0;
    if (Math.abs(d - 1.0) < 0.018 || Math.abs(d - 0.86) < 0.02 || Math.abs(d - 0.93) < 0.014) return 1;
    if (d > 0.86) return 2;
    if (Math.abs(X - TRACK.X) < 0.8 || Math.abs(Math.sqrt((X - TRACK.X) * (X - TRACK.X) + (Y - TRACK.Y) * (Y - TRACK.Y) * 2.4) - 16) < 0.8) return 1;
    return 3;
  }
  var KEEP = [ // 나무를 심지 않는 곳
    [-40, -40, RW + 80, RD + 80], [-290, -104, 340, 44], [-330, RD + 8, 460, 42], [40, -184, 140, 80], [-150, -6, 90, 100], [-410, -50, 110, 80], [TRACK.X - 100, TRACK.Y - 70, 200, 140], [-20, 150, 120, 110]
  ];
  function kept(X, Y) { for (var i = 0; i < KEEP.length; i++) { var k = KEEP[i]; if (X > k[0] && X < k[0] + k[2] && Y > k[1] && Y < k[1] + k[3]) return true; } return false; }
  function goalSpr() {
    var P = new ISO.Painter(80);
    for (var Y = 0; Y <= 16; Y++) for (var Z = 0; Z <= 10; Z++) if ((Y + Z) % 2 === 0) P.dot(-6, Y, Z, C.slate5);
    for (var X = -6; X <= 0; X++) for (var Z2 = 0; Z2 <= 10; Z2++) if ((X + Z2) % 2 === 0) { P.dot(X, 0, Z2, C.slate5); P.dot(X, 16, Z2, C.slate5); }
    for (var X3 = -6; X3 <= 0; X3++) for (var Y3 = 0; Y3 <= 16; Y3++) if ((X3 + Y3) % 2 === 0) P.dot(X3, Y3, 10, C.white);
    P.box(0, 0, 0, 1, 1, 11, R.metal, { noHL: true }); P.box(0, 16, 0, 1, 1, 11, R.metal, { noHL: true });
    P.box(0, 0, 11, 1, 17, 1, R.metal, { noHL: true });
    return P.sprite();
  }
  function slideSpr() {
    var P = new ISO.Painter(120);
    [[0, 0], [7, 0], [0, 7], [7, 7]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 14, R.red, { noHL: true }); });
    for (var z = 2; z < 14; z += 3) P.box(-1, 1, z, 1, 6, 1, R.amber, { noHL: true });
    P.box(0, 0, 12, 8, 8, 2, R.amber);
    P.box(0, 0, 14, 8, 1, 4, R.red); P.box(7, 0, 14, 1, 8, 4, R.red);
    for (var i = 0; i < 16; i++) for (var x = 0; x < 8; x++) {
      var z = Math.max(1, 12 - Math.round(i * 0.85));
      P.dot(x, 8 + i, z, x === 0 || x === 7 ? C.blue1 : x === 1 ? C.blue3 : C.blue2);
      if (x === 0 || x === 7) P.dot(x, 8 + i, z + 1, C.blue1);
      if (x === 0) P.dot(x, 8 + i, z - 1, C.blue0);
    }
    return P.sprite();
  }
  function swingSpr(f) {
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 2, 2, 20, R.red); P.box(0, 30, 0, 2, 2, 20, R.red); P.box(4, 0, 0, 1, 1, 18, R.red, { noHL: true }); P.box(4, 30, 0, 1, 1, 18, R.red, { noHL: true });
    P.box(0, 0, 20, 2, 32, 2, R.red);
    [9, 21].forEach(function (Y, i) {
      var sw = (f + i) % 2 ? 2 : -1;
      for (var z = 6; z < 20; z += 2) { P.dot(1 + Math.round(sw * (20 - z) / 14), Y, z, C.slate3); P.dot(1 + Math.round(sw * (20 - z) / 14), Y + 4, z, C.slate3); }
      P.box(sw, Y, 5, 3, 5, 1, R.amber);
    });
    return P.sprite();
  }
  function hallSpr(kind) { // kind 'cafe' 급식실, 'gym' 체육관
    var P = new ISO.Painter(kind === 'gym' ? 300 : 260), W = kind === 'gym' ? 96 : 84, D = kind === 'gym' ? 60 : 36, H = kind === 'gym' ? 34 : 22;
    var M = { hl: C.white, top: C.slate4, left: C.cream, right: C.sand2, line: C.wood0 };
    P.box(0, 0, 0, W, D, H, M, { paint: function (f, u, v) {
      if (v < 2) return f === 'left' ? C.slate3 : C.slate2;
      if (kind === 'gym') {
        if (v > H - 9 && v < H - 3 && (u % 8) > 1) return v === H - 4 ? C.white : C.blue2;
        if (f === 'left' && u > 40 && u < 56 && v < 16) return u === 48 ? C.slate3 : v === 15 ? C.slate2 : C.blue1;
        if (v === 18) return f === 'left' ? C.blue2 : C.blue1;
        return null;
      }
      if (v > 6 && v < 16 && (u % 10) > 2) return v === 7 ? C.slate3 : (u + v) % 9 === 0 ? C.white : C.blue3;
      if (f === 'left' && u > 70 && u < 80 && v < 14) return u === 75 ? C.slate3 : C.slate2;
      if (f === 'left' && v === 18 && u > 6 && u < 30) return u % 3 ? C.amb2 : C.amb1;
      return null;
    } });
    if (kind === 'gym') {
      var RF = SEASON === 'winter' ? { hl: C.white, top: C.white, left: C.slate5, right: C.slate4, line: C.slate3 } : R.blue;
      P.box(0, 0, H, W, D, 3, RF); P.box(0, 6, H + 3, W, D - 12, 3, RF); P.box(0, 16, H + 6, W, D - 32, 3, RF);
    } else {
      P.box(-2, -2, H, W + 4, D + 4, 2, SEASON === 'winter' ? { hl: C.white, top: C.white, left: C.slate5, right: C.slate4, line: C.slate3 } : R.red);
      P.box(60, 10, H + 2, 6, 6, 8, R.metal);
    }
    return P.sprite();
  }
  function pergolaSpr() { // 등나무 쉼터와 긴 의자
    var P = new ISO.Painter(140);
    [[0, 0], [30, 0], [0, 20], [30, 20]].forEach(function (l) { P.box(l[0], l[1], 0, 2, 2, 20, R.wood); });
    P.box(6, 4, 0, 20, 4, 4, R.wood); P.box(6, 14, 0, 20, 4, 4, R.wood);
    var LF = SEASON === 'winter' ? [C.slate5, C.white] : SEASON === 'fall' ? [C.amb1, C.amb2] : SEASON === 'summer' ? [C.leaf1, C.leaf0] : [C.leaf2, C.lilac];
    for (var X = -2; X < 34; X++) for (var Y = -2; Y < 24; Y++) {
      var h = hash(X * 3, Y * 7);
      if (X % 4 === 0 || Y % 6 === 0) P.dot(X, Y, 21, C.wood1);
      else if (h < 0.55) P.dot(X, Y, 22, h < 0.12 ? LF[1] : LF[0]);
      if (SEASON !== 'winter' && SEASON !== 'fall' && h < 0.05 && Y > 0) { P.dot(X, Y + 1, 20, C.lilac); P.dot(X, Y + 1, 19, C.plum); }
    }
    return P.sprite();
  }
  function gardenSpr() { // 학교 텃밭 세 고랑
    var P = new ISO.Painter(140);
    for (var i = 0; i < 3; i++) P.box(0, i * 12, 0, 44, 8, 3, R.wood, { paint: function (f, u, v) {
      if (f !== 'top') return null;
      if (u === 0 || v === 0 || u === 43 || v === 7) return C.wood2;
      if (SEASON === 'winter') return (u + v) % 3 ? C.white : C.slate6;
      if (v % 3 === 1 && u % 4 === 1) return SEASON === 'fall' ? C.amb2 : (u + i) % 3 ? C.leaf2 : C.leaf3;
      if (v % 3 === 1 && u % 4 === 2 && SEASON !== 'fall') return C.leaf1;
      return C.wood1;
    } });
    return P.sprite();
  }
  function sandboxSpr() { // 모래놀이터 테두리와 양동이
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 36, 2, 3, R.amber); P.box(0, 26, 0, 36, 2, 3, R.amber); P.box(0, 2, 0, 2, 24, 3, R.amber); P.box(34, 2, 0, 2, 24, 3, R.amber);
    P.box(12, 10, 0, 3, 3, 3, R.red); P.box(22, 16, 0, 5, 4, 2, R.blue);
    return P.sprite();
  }
  function worldObjects(o, Q) {
    Q('goalA', goalSpr, TRACK.X - 50, TRACK.Y - 8, 300 + TRACK.X + TRACK.Y - 60, null);
    Q('goalB', function () { var s = goalSpr(), n = { w: s.w, h: s.h, d: new Uint32Array(s.w * s.h), ax: s.w - 1 - s.ax, ay: s.ay }; for (var y = 0; y < s.h; y++) for (var x = 0; x < s.w; x++) n.d[y * s.w + x] = s.d[y * s.w + s.w - 1 - x]; return n; }, TRACK.X + 48, TRACK.Y - 8, 300 + TRACK.X + TRACK.Y + 40, null);
    Q('slide', slideSpr, 20, 180, 300 + 200, [9, 3, 4, 4]);
    o.push({ id: 'swing', X: 60, Y: 166, Z: GZ, key: 300 + 226, quiet: true, shadow: [10, 4, 0, 14], sprite: function (now) { var f = Math.floor(now / 600) % 2; return once('swing' + f + (SEASON || ''), function () { return swingSpr(f); }); } });
    Q('cafe', function () { return hallSpr('cafe'); }, 48, -176, -3200, null);
    Q('gym', function () { return hallSpr('gym'); }, -400, -40, -2600, null);
    Q('pergola', pergolaSpr, -120, 10, -1700, null);
    Q('garden', gardenSpr, -130, 52, -1650, null);
    Q('benchT', bench, TRACK.X - 30, TRACK.Y + 54, 300 + TRACK.X + TRACK.Y + 30, [6, 2]);
    Q('sandbox', sandboxSpr, 96, 170, 300 + 96 + 170, null);
    // 잔디에 흩어 심은 나무
    for (var gx = -560; gx <= 760; gx += 34) for (var gy = -520; gy <= 640; gy += 34) {
      var h = hash(gx + 9000, gy + 7000), X = gx + Math.round((hash(gx, gy) - 0.5) * 20), Y = gy + Math.round((hash(gy, gx) - 0.5) * 20);
      var grass = X < -24 || Y < -24, edge = X > 340 || Y > RD + 128;
      if (!(grass || edge) || kept(X, Y)) continue;
      if (h > (grass ? 0.42 : 0.3)) continue;
      var big = h < 0.16, key = Y < -100 && X < 60 ? -3500 + X + Y : (X < -4 || Y < -4) ? -2400 + X + Y : 300 + X + Y;
      o.push({ id: 'wt' + gx + '_' + gy, spr: once((big ? 'wtB' : 'wtS') + (SEASON || ''), (function (b) { return function () { return tree(b); }; })(big)), X: X, Y: Y, Z: GZ, key: key, quiet: true, shadow: big ? [12, 4] : [7, 3] });
    }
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

  /* ---------- 4차: 꾸미기 물건(가게) ---------- */
  var CLAY = { hl: C.sand3, top: C.wood3, left: C.wood2, right: C.wood1, line: C.wood0 };
  function potSpr(lv) { // 창가 화분: 0 새싹, 1 잎, 2 해바라기
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 5, 5, 5, CLAY, { paint: function (f, u, v) { return f !== 'top' && v === 3 ? C.cream : null; } });
    P.box(1, 1, 5, 3, 3, 1, R.soil, { noHL: true });
    var rows = lv === 0 ? ['.k.k.', 'kGkGk', '.kgk.', '..k..'] : lv === 1 ?
      ['..k.k..', '.kGkGk.', 'kGgkgGk', '.kgGgk.', 'kGgkgGk', '.kkgkk.', '...k...'] :
      ['..KKK..', '.KAaAK.', 'KAaoaAK', 'KaoooaK', 'KAaoaAK', '.KAaAK.', '..KKK..', '...g...', '.kGg...', 'kGgg...', '.kkggk.', '...gGGk', '...gkk.', '...g...', '..kgk..'];
    var s = ISO.grid(rows, { k: C.leaf0, g: C.leaf1, G: C.leaf2, K: C.amb0, a: C.amb2, A: C.amb3, o: C.wood1 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 6 - s.h + 2);
    return P.sprite();
  }
  function tankSpr(f) { // 구피 어항: 받침장 위 어항, 물고기 두 마리와 물방울
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 7, 11, 8, R.wood, { paint: function (fc, u, v) { return fc === 'right' && v === 4 ? C.wood1 : fc === 'right' && u === 5 && v === 6 ? C.amb3 : null; } });
    var GL = { hl: C.white, top: C.blue3, left: C.blue1, right: C.blue2, line: C.slate3 };
    var A = [2, 3, 4, 5, 6, 7, 8, 8, 7, 6, 5, 4, 3, 2][f % 14], dA = (f % 14) < 7 ? 1 : -1;
    var B = [8, 7, 6, 5, 4, 3, 2, 2, 3, 4, 5, 6, 7, 8][(f + 5) % 14], dB = ((f + 5) % 14) < 7 ? -1 : 1;
    P.box(0, 0, 8, 7, 11, 8, GL, { paint: function (fc, u, v) {
      if (fc === 'top') return (u + v) % 6 === 0 ? C.white : C.blue3;
      if (v === 0) return (u + v) % 2 ? C.sand2 : C.sand1;
      if (v === 7) return C.blue3;
      if (fc === 'right' && v === 6) return C.blue3;
      if (fc === 'right') {
        if ((u === 1 || u === 2) && v < 5 && (u + v) % 2 === 1) return C.leaf2;
        if (u === 1 && v < 4) return C.leaf1;
        if ((v === 4 || v === 5) && u === A) return v === 5 ? C.amb3 : C.amb2; if (v === 4 && (u === A - dA || u === A - 2 * dA)) return u === A - dA ? C.amb2 : C.red2;
        if ((v === 2 || v === 3) && u === B) return v === 3 ? C.white : C.pink; if (v === 2 && (u === B - dB || u === B - 2 * dB)) return u === B - dB ? C.pink : C.lilac;
        if (u === 8 && v === 1 + (f % 6)) return C.white;
      }
      if (fc === 'left' && u === 3 && v === 1 + ((f + 3) % 6)) return C.white;
      return null;
    } });
    return P.sprite();
  }
  function lowShelf(kind) { // 학급문고(books) / 보드게임 선반(games): 왼쪽 벽에 붙고 앞면(+X)이 보인다
    var P = new ISO.Painter(80), D = kind === 'books' ? 12 : 9, H = kind === 'books' ? 12 : 10;
    var spines = [C.red2, C.blue2, C.amb2, C.leaf2, C.lilac, C.cream, C.blue1, C.pink, C.leaf1, C.amb1];
    P.box(0, 0, 0, 6, D, H, R.wood, { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u === 0 || u === D - 1 || v === 0 || v === H - 1) return C.wood1;
      if (kind === 'books') {
        if (v === 6) return C.wood3;
        var sh = v < 6 ? v : v - 6, tall = 3 + (u * 7 + (v < 6 ? 0 : 3)) % 2;
        if (sh > tall) return C.wood0;
        if (sh === 2 && u % 3 === 1) return C.white;
        return spines[(u + (v < 6 ? 0 : 4)) % spines.length];
      }
      if (v === 5) return C.wood3;
      var lay = v < 5 ? Math.floor((v - 1) / 2) : 2 + Math.floor((v - 6) / 2), col = [C.red2, C.blue2, C.leaf2, C.amb2][lay % 4];
      if (u > D - 3 - lay % 2) return C.wood0;
      if ((v === 2 || v === 7) && u === 2) return C.white;
      return col;
    } });
    if (kind === 'games') { P.box(2, 3, H, 2, 2, 2, R.cream, { paint: function (f, u, v) { return f === 'top' ? C.white : null; } }); P.dot(3, 4, H + 2, C.night0); P.dot(2, 4, H + 1, C.night0); }
    else { P.box(1, 2, H, 4, 5, 1, R.blue); P.box(1, 3, H + 1, 4, 4, 1, R.amber); }
    return P.sprite();
  }
  function printerSpr() {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 6, 8, 8, R.slate, { paint: function (f, u, v) { return f === 'right' && v === 4 ? C.slate2 : null; } });
    P.box(0, 1, 8, 6, 6, 4, R.metal, { paint: function (f, u, v) {
      if (f === 'top' && u > 0 && u < 5 && v === 1) return C.slate2;
      if (f === 'right' && v === 1 && u > 0 && u < 5) return C.slate2;
      if (f === 'right' && v === 3 && u === 4) return C.mint;
      return null;
    } });
    P.box(5, 2, 9, 3, 4, 1, R.cream, { paint: function (f, u, v) { return f === 'top' && v === 1 && u > 0 ? C.slate4 : null; } });
    return P.sprite();
  }
  function rugSpr(small) {
    var P = new ISO.Painter(small ? 60 : 120), W = small ? 14 : 30, D = small ? 8 : 14;
    P.box(0, 0, 0, W, D, 1, { hl: C.cream, top: C.cream, left: C.red1, right: C.red0, line: C.red0 }, { noHL: true, paint: function (f, u, v) {
      if (f !== 'top') return null;
      if (u === 0 || v === 0 || u === W - 1 || v === D - 1) return C.red1;
      if (u === 1 || v === 1 || u === W - 2 || v === D - 2) return (u + v) % 2 ? C.white : C.pink;
      return (Math.floor(u / 3) + Math.floor(v / 3)) % 2 ? C.cream : C.sand3;
    } });
    P.box(2, 2, 1, 5, 5, 2, R.amber, { paint: function (f, u, v) { return f === 'top' && u === 2 && v === 2 ? C.white : null; } });
    if (!small) P.box(W - 8, D - 7, 1, 5, 5, 2, R.blue, { paint: function (f, u, v) { return f === 'top' && u === 2 && v === 2 ? C.white : null; } });
    return P.sprite();
  }
  function teaCart() { // 전기 주전자와 머그를 올린 작은 수레
    var P = new ISO.Painter(70);
    [[0, 0], [6, 0], [0, 9], [6, 9]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 12, MET, { noHL: true }); });
    P.box(0, 0, 4, 7, 10, 1, R.wood); P.box(0, 0, 11, 7, 10, 1, R.wood);
    P.box(1, 2, 5, 5, 4, 3, R.amber, { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.amb3 : null; } });
    P.box(2, 1, 12, 3, 3, 5, R.metal, { paint: function (f, u, v) { return f !== 'top' && v === 0 ? C.slate3 : f === 'right' && v === 3 && u === 1 ? C.red2 : null; } });
    P.box(2, 2, 17, 2, 2, 1, R.dark);
    P.box(2, 6, 12, 2, 2, 2, R.red); P.box(4, 7, 12, 2, 2, 2, R.blue);
    P.dot(3, 6, 14, C.wood1);
    return P.sprite();
  }
  function kettleTop() { // 책장 위에 올린 주전자와 머그
    var P = new ISO.Painter(50);
    P.box(2, 1, 0, 3, 3, 5, R.metal, { paint: function (f, u, v) { return f !== 'top' && v === 0 ? C.slate3 : f === 'right' && v === 3 && u === 1 ? C.red2 : null; } });
    P.box(2, 2, 5, 2, 2, 1, R.dark);
    P.box(2, 6, 0, 2, 2, 2, R.red); P.box(5, 6, 0, 2, 2, 2, R.blue);
    return P.sprite();
  }
  function comfyChair() { // 허리 쿠션 의자: 등받이가 +X 쪽, 분홍 쿠션
    var P = new ISO.Painter(70);
    [[0, 4], [4, 0], [8, 4], [4, 8]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 1, R.dark, { noHL: true }); });
    P.box(4, 4, 1, 1, 1, 5, MET, { noHL: true });
    P.box(0, 0, 6, 9, 9, 2, R.slate);
    P.box(8, 0, 8, 2, 9, 11, R.slate, { paint: function (f, u, v) { return f === 'right' && v === 9 ? C.slate4 : null; } });
    P.box(6, 2, 9, 2, 5, 4, R.red, { paint: function (f, u, v) { return f === 'top' ? C.pink : (v === 2 && u % 2 ? C.pink : null); } });
    return P.sprite();
  }
  var BEAR = ['.kkk.....kkk.', 'kbpbk...kbpbk', 'kbbbkkkkkbbbk', '.kbbbbbbbbbk.', 'kbbbbbbbbbbbk', 'kbbebbbbbebbk', 'kbbbbsssbbbbk', '.kbbsbnbsbbk.', '..kkbsssbkk..', '..krRrkrRrk..', '.kbbbrRrbbbk.', 'kbbkbBBBbkbbk', 'kbbkBBBBBkbbk', 'kbbkBBBBBkbbk', '.kssbbbbbssk.', '.kkkkkkkkkkk.'];
  function bearSpr(f, suit) {
    var rows = BEAR.slice();
    if (f) rows[5] = 'kbbkbbbbbkbbk'; // 깜빡
    var s = ISO.grid(rows, { k: C.wood0, b: C.wood3, B: C.sand3, s: C.sand3, p: C.pink, e: C.night0, n: C.night0, r: suit ? C.blue2 : C.red2, R: suit ? C.blue1 : C.red1 });
    s.ax = 6; s.ay = 15; return s;
  }
  function stickerFn(u, v, w, h) {
    if (u === 0 || v === 0 || u === w - 1 || v === h - 1) return (u === 0 || u === w - 1) && (v === 0 || v === h - 1) ? C.red2 : C.slate4;
    if (v >= h - 3) return v === h - 2 && u > 1 && u < w - 2 && u % 2 ? C.white : C.red2;
    if (v % 2 === 1 && v < h - 3) {
      if (u === 1) return C.slate3;
      var r = (v - 1) / 2, n = [5, 3, 6, 4, 2, 5][r % 6];
      if (u >= 3 && u < 3 + n) return [C.amb2, C.pink, C.leaf2, C.blue2][(u + r) % 4];
    }
    return C.white;
  }
  function photosFn(u, v, w, h) {
    var sag = Math.round(Math.sin(Math.PI * u / (w - 1)) * 2), sv = h - 1 - sag;
    if (v === sv) return C.wood1;
    var P = [1, 6, 11, 15], cols = [C.blue3, C.pink, C.leaf3, C.amb3];
    for (var i = 0; i < 4; i++) {
      var pu = u - P[i], top = h - 2 - Math.round(Math.sin(Math.PI * (P[i] + 1.5) / (w - 1)) * 2);
      if (pu < 0 || pu > 3) continue;
      var pv = top - v; if (pv < 0 || pv > 5) continue;
      if (pv === 0 && (pu === 1 || pu === 2)) return C.amb2;
      if (pv >= 1 && pv <= 3 && pu >= 1 && pu <= 2) return pv === 2 && pu === (i % 2 ? 1 : 2) ? C.skin2 : cols[i];
      return C.white;
    }
    return null;
  }
  var UKE = ['.kkk.', '.kak.', '..n..', '..n..', '..n..', '..n..', '..n..', '.kbk.', 'kbbbk', 'kbobk', '.kbk.', 'kbbbk', 'kbBbk', 'kbbbk', 'kbsbk', '.kkk.'];
  function ukeFn(u, v, w, h) {
    var ch = (UKE[h - 1 - v] || '')[u];
    return { k: C.wood0, a: C.wood2, n: C.wood1, b: C.wood3, B: C.wood4, o: C.night0, s: C.night1 }[ch] || null;
  }
  /* 놓는 자리(빈 바닥·벽만 골랐다). wall 은 벽 그림. */
  var DECO = {
    pot: { slot: '사물함 위 창가', X: 58, Y: 2, Z: 16, key: 63 },
    fish: { slot: '오른쪽 앞 받침장', X: 121, Y: 66, key: 121 + 7 + 66 + 11 },
    books: { slot: '왼쪽 벽 아래', X: 0, Y: 66, key: 6 + 66 + 12 },
    games: { slot: '왼쪽 벽 아래(교사 책상 옆)', X: 0, Y: 78, key: 6 + 78 + 9 },
    printer: { slot: '칠판 옆', X: 0, Y: 55, key: 6 + 55 + 8 },
    rug: { slot: '교실 앞 빈 바닥', X: 66, Y: 95, key: 66 + 95 + 1 },
    stickers: { slot: '칠판 오른쪽', wall: ['L', 52, 22, 11, 15] },
    photos: { slot: '오른쪽 벽 위', wall: ['R', 1, 42, 20, 9] },
    kettle: { slot: '둘째 창 아래(책장이 있으면 그 위)', X: 74, Y: 1, key: 74 + 7 + 1 + 10 },
    cushion: { slot: '교사 책상 앞', X: 24, Y: 102, key: 24 + 10 + 102 + 9 },
    uke: { slot: '왼쪽 벽 끝', wall: ['L', 107, 18, 5, 16] },
    bear: { slot: '매트 끝', X: 94, Y: 103, key: 94 + 103 + 3 }
  };
  function growLv(st) {
    if (st.grow !== undefined && st.grow !== null) return Math.max(0, Math.min(2, st.grow | 0));
    var y = st.year || st.stage || 1;
    return y <= 1 ? 0 : y <= 3 ? 1 : 2;
  }
  function decoSpr(id, st) {
    st = st || {};
    switch (id) {
      case 'pot': var lv = growLv(st); return once('d_pot' + lv, function () { return potSpr(lv); });
      case 'books': case 'games': return once('d_' + id, function () { return lowShelf(id); });
      case 'printer': return once('d_printer', printerSpr);
      case 'rug': return once('d_rug', function () { return rugSpr(false); });
      case 'kettle': return once('d_kettle', teaCart);
      case 'cushion': return once('d_chair', comfyChair);
      case 'bear': return once('d_bear0', function () { return bearSpr(0); });
      case 'fish': return once('d_fish0', function () { return tankSpr(0); });
    }
    var d = DECO[id]; if (d && d.wall) return once('d_w' + id, function () { var w = d.wall; return ISO.wallItem(id, w[0], w[1], w[2], w[3], w[4], { stickers: stickerFn, photos: photosFn, uke: ukeFn }[id]).spr; });
    return null;
  }
  function decoObjects(st, o) {
    var list = st.deco || []; if (!list.length) return;
    list.forEach(function (id) {
      var d = DECO[id]; if (!d) return;
      if (d.wall) {
        var w = d.wall, it = once('dw' + id, function () { return ISO.wallItem('deco_' + id, w[0], w[1], w[2], w[3], w[4], { stickers: stickerFn, photos: photosFn, uke: ukeFn }[id]); });
        o.push(Object.assign({}, it)); return;
      }
      var x = { id: 'deco_' + id, X: d.X, Y: d.Y, Z: d.Z || 0, key: d.key };
      if (id === 'fish') x.sprite = function (now) { var f = Math.floor(now / 240) % 14; return once('d_fish' + f, function () { return tankSpr(f); }); };
      else if (id === 'bear') x.sprite = function (now) { var f = (now % 5200) < 140 ? 1 : 0; return once('d_bear' + f, function () { return bearSpr(f); }); };
      else if (id === 'kettle' && st.shelf2) { x.spr = once('d_kettleTop', kettleTop); x.Z = 22; x.X = 72; x.key = 79; }
      else x.spr = decoSpr(id, st);
      if (id === 'rug') { x.quiet = false; }
      else if (!d.Z) x.shadow = id === 'bear' ? [4, 1] : null;
      o.push(x);
    });
  }
  function decoIcon(id) {
    var spr = id === 'rug' ? once('d_rugS', function () { return rugSpr(true); }) : decoSpr(id, { grow: 2 });
    return iconOf(spr);
  }
  /* 24×24 아이콘: 들어가면 가운데, 크면 정수배로 줄임(가장 가까운 점) */
  function iconOf(spr) {
    var b = new ISO.Buf(24, 24);
    if (spr) {
      var bx0 = spr.w, by0 = spr.h, bx1 = -1, by1 = -1;
      for (var yy = 0; yy < spr.h; yy++) for (var xx = 0; xx < spr.w; xx++) if (spr.d[yy * spr.w + xx]) { if (xx < bx0) bx0 = xx; if (xx > bx1) bx1 = xx; if (yy < by0) by0 = yy; if (yy > by1) by1 = yy; }
      var bw = bx1 - bx0 + 1, bh = by1 - by0 + 1, up = Math.max(bw, bh) <= 11 ? 2 : 1, k = Math.max(1, Math.ceil(Math.max(bw, bh) / 24));
      var w = up > 1 ? bw * up : Math.floor(bw / k), h = up > 1 ? bh * up : Math.floor(bh / k), x0 = (24 - w) >> 1, y0 = (24 - h) >> 1;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var c = spr.d[(by0 + (up > 1 ? (y / up | 0) : y * k)) * spr.w + bx0 + (up > 1 ? (x / up | 0) : x * k)]; if (c) b.d[(y0 + y) * 24 + x0 + x] = c; }
    }
    return b.toCanvas();
  }

  /* ---------- 4차: 행사 날 ---------- */
  function busSpr() { // 현장체험 버스: 앞이 +X
    var P = new ISO.Painter(220);
    var BM = { hl: C.white, top: C.slate5, left: C.cream, right: C.sand3, line: C.slate2 };
    [[6, 12], [36, 12], [6, -1], [36, -1]].forEach(function (w) { P.box(w[0], w[1], 0, 6, 2, 5, R.dark); });
    P.box(0, 0, 3, 50, 13, 17, BM, { paint: function (f, u, v) {
      if (f === 'top') return (u > 16 && u < 28 && v > 3 && v < 10) ? (u === 17 || v === 4 ? C.slate3 : C.slate4) : null;
      if (f === 'left') {
        if (v === 4 || v === 5) return C.blue1;
        if (v === 6) return C.amb2;
        if (u >= 40 && u <= 44 && v < 14) return v > 7 ? C.blue2 : C.slate3;
        if (v >= 8 && v <= 13 && u > 1 && u < 39) return (u % 6 === 1) ? C.slate3 : v === 13 ? C.blue3 : (u + v) % 7 === 0 ? C.white : C.blue2;
      }
      if (f === 'right') {
        if (v >= 8 && v <= 14 && u > 0 && u < 12) return v === 14 || u === 1 ? C.slate3 : (u + v) % 5 === 0 ? C.white : C.blue3;
        if (v === 2 && (u === 2 || u === 10)) return C.amb3;
        if (v === 4 || v === 5) return C.blue1;
      }
      return null;
    } });
    // 창 안 노란 모자 아이들
    [6, 12, 18, 24, 30].forEach(function (u, i) { P.dot(u, 13, 3 + 10, i % 2 ? C.amb2 : C.amb3); P.dot(u + 1, 13, 3 + 10, C.amb1); });
    return P.sprite();
  }
  function tentSpr() { // 운동회 천막
    var P = new ISO.Painter(140);
    [[0, 0], [22, 0], [0, 14], [22, 14]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 16, MET, { noHL: true }); });
    P.box(4, 4, 0, 14, 7, 7, R.cream, { paint: function (f, u, v) { return f === 'top' && u % 4 === 1 && v === 3 ? C.blue2 : null; } });
    P.box(-1, -1, 16, 25, 17, 2, { hl: C.white, top: C.white, left: C.blue2, right: C.blue1, line: C.blue0 }, { paint: function (f, u, v) {
      if (f === 'top') return Math.floor(u / 4) % 2 ? C.blue2 : C.white;
      return Math.floor(u / 4) % 2 ? C.blue2 : C.white;
    } });
    return P.sprite();
  }
  function stageSpr() { // 학예회 무대: 칠판 앞 낮은 단, 붉은 천
    var P = new ISO.Painter(160);
    P.box(0, 0, 0, 16, 42, 4, { hl: C.wood4, top: C.wood3, left: C.red1, right: C.red1, line: C.wood0 }, { paint: function (f, u, v) {
      if (f === 'top') return v % 6 === 0 ? C.wood2 : null;
      if (v === 3) return C.amb2;
      return u % 3 === 0 ? C.red0 : C.red1;
    } });
    return P.sprite();
  }
  function balloons(f, seed) {
    var b = new ISO.Buf(18, 34), cols = [[C.red2, C.red1], [C.amb2, C.amb1], [C.blue2, C.blue1], [C.pink, C.red1], [C.leaf2, C.leaf1]];
    var B = [[4, 4], [11, 3], [8, 10]];
    B.forEach(function (q, i) {
      var cx = q[0], cy = q[1] + ((f + i) % 2), c = cols[(i + seed) % cols.length];
      for (var y = -3; y <= 3; y++) for (var x = -3; x <= 3; x++) {
        var d = (x * x) / 7.5 + (y * y) / 11; if (d > 1) continue;
        var edge = (x * x) / 3.5 + (y * y) / 6 > 1 && d > 0.55;
        b.px(cx + x, cy + y, edge ? c[1] : c[0]);
      }
      b.px(cx - 1, cy - 2, C.white); b.px(cx, cy + 4, c[1]);
      b.line(cx, cy + 5, 8, 31, C.slate3);
    });
    b.rect(7, 31, 3, 2, C.slate2);
    return { w: b.w, h: b.h, d: b.d, ax: 8, ay: 32 };
  }
  function garlandFn(u, v, w, h) {
    var seg = u % 16, sag = Math.round(Math.sin(Math.PI * seg / 16) * 2), cv = h - 2 - sag;
    var col = [C.red2, C.amb2, C.leaf2, C.blue2, C.pink][Math.floor(u / 2) % 5];
    if (v === cv) return col;
    if (v === cv - 1 && u % 2 === 0) return col;
    if (v === cv + 1 && u % 2 === 1) return col;
    return null;
  }
  function bannerFn(u, v, w, h) {
    if (v === 0 || v === h - 1) return C.red2;
    if (u === 0 || u === w - 1) return C.red1;
    if (v === 1 || v === h - 2) return C.amb3;
    var g = (u - 4) % 7; if (u > 3 && u < w - 4 && g < 5 && v >= 2 && v <= h - 3) {
      var k = (Math.floor((u - 4) / 7) * 5 + g * 3 + v) % 4;
      if (g === 0 || g === 4 || v === 3 || (k === 0 && g === 2)) return C.night2;
    }
    return C.cream;
  }
  function wreathSpr() { // 축하 화환: 받침 다리 + 둥근 꽃 + 띠
    var P = new ISO.Painter(100);
    P.box(0, 0, 0, 1, 1, 22, R.wood, { noHL: true }); P.box(0, 8, 0, 1, 1, 22, R.wood, { noHL: true }); P.box(-5, 4, 0, 1, 1, 18, R.wood, { noHL: true });
    var s = ISO.grid([
      '...kkkkk...', '.kkpwpapkk.', 'kpapwpwpapk', 'kwpk...kpwk', 'kpak...kapk', 'kpwk...kwpk', 'kapk.r.kpak', '.kpwkrkwpk.', '..kkkrkkk..', '.....w.....', '.....w.....', '.....w.....'],
      { k: C.leaf1, p: C.pink, w: C.white, a: C.amb2, r: C.red2 });
    P.b.blit(s, P.ox - 5 - 4, P.oy - 34);
    return P.sprite();
  }
  function bouquetSpr() {
    var s = ISO.grid(['.pwp.', 'papwp', '.pwp.', '..g..', '.kgk.'], { p: C.pink, w: C.white, a: C.amb2, g: C.leaf1, k: C.cream });
    s.ax = 2; s.ay = 4; return s;
  }
  function dressObjects(st, o) {
    if (!DRESS) return;
    var Q = function (id, spr, X, Y, Z, key, extra) { var x = { id: 'dress_' + id, spr: spr, X: X, Y: Y, Z: Z, key: key }; if (extra) Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); o.push(x); };
    var WI = function (id, side, u, v, w, h, fn) { var it = once('dr' + id, function () { return ISO.wallItem('dress_' + id, side, u, v, w, h, fn); }); var c = Object.assign({}, it); c.quiet = true; o.push(c); };
    if (DRESS === 'sports') {
      Q('tent', once('tent', tentSpr), RW + 30, 82, GZ, 300, { shadow: [16, 5, 2, 4] });
    }
    if (DRESS === 'trip') Q('bus', once('bus', busSpr), -70, RD + 18, GZ, 120, { shadow: [26, 6, 4, 3] });
    if (DRESS === 'fest') {
      Q('stage', once('stage', stageSpr), 0, 14, 0, 30, { quiet: true });
      [[2, 4, 0], [3, 70, 2], [124, 4, 1], [124, 106, 3]].forEach(function (q, i) {
        o.push({ id: 'dress_bal' + i, X: q[0], Y: q[1], Z: 0, key: q[0] + q[1] + 3, sprite: function (now) { var f = Math.floor(now / 520 + i) % 2; return once('bal' + q[2] + f, function () { return balloons(f, q[2]); }); } });
      });
      WI('garR', 'R', 0, 46, RW, 6, garlandFn); WI('garL', 'L', 0, 45, RD, 6, garlandFn);
    }
    if (DRESS === 'grad') {
      WI('banner', 'L', 21, 44, 47, 8, bannerFn);
      Q('wreath', once('wreath', wreathSpr), 34, RD + 14, GZ, 150, { shadow: [5, 2] });
      if (st.desks) for (var i = 0; i < SEATS.length; i += 2) Q('bq' + i, once('bouquet', bouquetSpr), SEATS[i].dx + 3, SEATS[i].dy + 9, 12, SEATS[i].dx + 5 + SEATS[i].dy + 7.3, { quiet: true });
      Q('bqT', once('bouquet', bouquetSpr), 6, 96, 14, 4 + 9 + 88 + 7.5, { quiet: true });
    }
  }
  /* 운동회 만국기: 줄 위에 작은 두 색 깃발 */
  function flagLine(b, host, a, c, sag) {
    var p0 = host.screen(a[0], a[1], a[2]), p1 = host.screen(c[0], c[1], c[2]), n = Math.max(2, Math.abs(p1.x - p0.x) + Math.abs(p1.y - p0.y) / 2 | 0);
    var cols = [[C.red2, C.white], [C.blue2, C.amb3], [C.leaf2, C.white], [C.amb2, C.red1], [C.lilac, C.white], [C.white, C.blue1]], prev = null;
    for (var i = 0; i <= n; i++) {
      var t = i / n, x = Math.round(p0.x + (p1.x - p0.x) * t), y = Math.round(p0.y + (p1.y - p0.y) * t + sag * 4 * t * (1 - t));
      if (prev) b.line(prev[0], prev[1], x, y, C.slate2);
      prev = [x, y];
      if (i % 5 === 2 && i < n - 1) {
        var cc = cols[(i / 5 | 0) % cols.length];
        b.rect(x - 1, y + 1, 4, 2, cc[0]); b.rect(x - 1, y + 3, 4, 1, cc[1]); b.px(x, y + 4, cc[1]); b.px(x + 1, y + 4, cc[0]);
      }
    }
  }
  function dressOver(b, host, now) {
    if (DRESS !== 'sports') return;
    flagLine(b, host, [-40, 30, GZ + 58], [0, 0, WH + 6], 6);
    flagLine(b, host, [0, 0, WH + 6], [RW, 0, WH + 2], 8);
    flagLine(b, host, [0, 0, WH + 6], [0, RD, WH + 2], 8);
    flagLine(b, host, [-40, 30, GZ + 58], [-38, RD + 8, GZ + 27], 5);
  }
  /* 학예회 날: 아이 셋이 무대에 선다 */
  var STAGE_SPOT = [{ X: 8, Y: 24 }, { X: 8, Y: 34 }, { X: 8, Y: 44 }];
  function dressPeople(host) {
    var kids = host.kids || [];
    kids.forEach(function (k, i) {
      var onStage = DRESS === 'fest' && i < 3;
      if (onStage && !k._stage) {
        k._stage = true; k.Z = 0; var sp = STAGE_SPOT[i];
        k.go(sp.X + 14, sp.Y, function () { k.X = sp.X; k.Y = sp.Y; k.Z = 4; k.pose = 'front0'; k.flip = i === 1; k.updKey(); });
      } else if (!onStage && k._stage) {
        k._stage = false; var s = DEF.seatPos(k.seat); k.Z = 0;
        k.go(s.X + 4, s.Y, function () { k.go(s.X, s.Y, function () { k.Z = s.Z; k.pose = 'sit'; k.updKey(); }); });
      }
    });
  }
  function kidCap(i) { return DRESS === 'sports' ? (i % 2 ? 'b' : 'r') : DRESS === 'trip' ? 'y' : DRESS === 'grad' ? 'g' : undefined; }

  /* st: { desks, rule, prep, lesson, board, eval, guide, parent, neis, stage(1~6), art } */
  function objects(st) {
    var o = [];
    var rkey = 'room' + (st.rule ? 1 : 0) + (st.board || 0) + (st.art || 0) + (st.smartboard ? 's' : '') + (SEASON || '');
    o.push({ id: 'room', spr: once(rkey, function () { return roomSprite(st); }), X: 0, Y: 0, key: -999, quiet: true });
    // 바깥
    var Q = function (id, fn, X, Y, key, sh) { o.push({ id: id, spr: once(id + (SEASON || ''), fn), X: X, Y: Y, Z: GZ, key: key, quiet: true, shadow: sh }); };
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
    worldObjects(o, Q);
    // 방 안
    o.push({ id: 'room_plant', spr: once('bigPlant', bigPlant), X: 3, Y: 3, key: 10, quiet: true, shadow: [5, 2] });
    o.push({ id: 'lockers', spr: once('lockers', lockers), X: 18, Y: 0, key: 46, quiet: true });
    o.push({ id: 'shelf', spr: once('shelf', bookshelf), X: 90, Y: 0, key: 105, quiet: !st.fresh, hidden: !(st.stage >= 3) });
    o.push({ id: 'cab', spr: once('cab', cleanCab), X: 117, Y: 1, key: 124, quiet: true });
    o.push({ id: 'broom', spr: once('broom', broom), X: 114, Y: 2, key: 118, quiet: true });
    o.push({ id: 'bin', spr: once('bin', bin), X: 120, Y: 60, key: 185, quiet: true, shadow: [4, 2] });
    if (st.lesson && DRESS !== 'fest') o.push({ id: 'lectern', spr: once('lectern', lectern), X: 8, Y: 42, key: 63, shadow: [8, 3, 1, 0] });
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
    decoObjects(st, o);
    dressObjects(st, o);
    return o.filter(function (x) { return !x.hidden; });
  }
  function signature(st) { return JSON.stringify(st) + (SEASON || '') + (DRESS || ''); }

  function over(b, host, now) {
    var p = host.screen(52, -1, 46);
    var s = ISO.grid(['..kkkk..', '.kwwwwk.', 'kwwwwwwk', 'kwwwwwwk', 'kwwwwwwk', 'kwwwwwwk', '.kwwwwk.', '..kkkk..'], { k: C.night1, w: C.white });
    b.blit(s, p.x - 4, p.y - 4);
    b.px(p.x - 3, p.y - 3, C.slate5);
    var a = ((now / 1000) % 60) / 60 * Math.PI * 2;
    b.px(p.x, p.y, C.night0); b.px(p.x - 1, p.y, C.night0); b.px(p.x - 1, p.y - 1, C.night0); b.px(p.x - 1, p.y - 2, C.night0);
    b.px(p.x + Math.round(Math.sin(a) * 2), p.y - Math.round(Math.cos(a) * 2), C.red2);
    dressOver(b, host, now);
  }
  /* 방을 화면에 놓는 자리: 넓으면 왼쪽 패널(opt.padL)을 뺀 남은 자리 가운데(오른쪽 끝을 넘지 않게), 좁으면 가운데 */
  function place(W, H, opt) {
    var bottom = Math.floor((RW + RD + 8) / 2) - GZ;
    if (W >= 300) {
      var padL = (opt && opt.padL) || 0, mid = Math.round(padL + (W - padL) / 2 - (RW - RD) / 2);
      return { cx: Math.min(W - 6 - (RW + 8), mid), cy: Math.min(H - 8 - bottom, Math.round(H * 0.56 - 36)) };
    }
    return { cx: Math.round(W / 2 - (RW - RD) / 2), cy: H - 6 - bottom };
  }

  var DEF = {
    size: { w: 196, h: 196 }, place: place,
    panLimit: function (W) { return W >= 300 ? 0 : Math.max(0, Math.ceil((RW + RD + 16 - W) / 2) + 4); },
    ground: ground, objects: objects, signature: signature, over: over,
    seats: SEATS, looks: LOOKS,
    seatPos: function (i) { var s = SEATS[i]; return { X: s.dx + 13, Y: s.dy + 6, Z: 4 }; },
    room: { W: RW, D: RD, GZ: GZ, WH: WH },
    DECO: DECO, decoIcon: decoIcon, decoSprite: decoSpr,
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
      var k = new Walker({ X: sp.X, Y: sp.Y, pose: 'sit', speed: 0.03, look: function (p) { return PEOPLE.kid(lk[0], lk[1], p, kidCap(i)); } });
      k.seat = i; k.Z = sp.Z; k.role = i === KID_STORY ? 'kid' : 'kid' + i;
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
    // 가끔 드나드는 어른: 옆 반 선배(senior), 교감(vice). 처음엔 숨어 있다가 walkIn 으로 들어온다.
    ['senior', 'vice'].forEach(function (r) { var v = DEF.visitor(r, host); v.role = r; v.hidden = true; host.actors.push(v); });
    host._nextVisit = performance.now() + 40000 + Math.random() * 30000;
    outsiders(host);
    if (DRESS) dressPeople(host);
  };
  /* 바깥 사람들: 트랙을 도는 아이, 등굣길 아이, 그네 타는 아이(넓은 화면에서 보임) */
  function outsiders(host) {
    for (var i = 0; i < 4; i++) (function (i) {
      var lk = LOOKS[(i * 5 + 2) % LOOKS.length];
      var r = new Walker({ X: TRACK.X, Y: TRACK.Y, speed: 0.045 + i * 0.006, look: function (p) { return PEOPLE.kid(lk[0], lk[1], p, DRESS === 'sports' ? (i % 2 ? 'b' : 'r') : undefined); } });
      r.Z = GZ; r.keyBias = 300; r.noBlink = true; var a = i * 1.6;
      var lap = function () { a += 0.35; r.go(TRACK.X + Math.cos(a) * (TRACK.rx * 0.93), TRACK.Y + Math.sin(a) * (TRACK.ry * 0.93), lap); };
      r.X = TRACK.X + Math.cos(a) * TRACK.rx * 0.93; r.Y = TRACK.Y + Math.sin(a) * TRACK.ry * 0.93; r.updKey(); lap();
      host.actors.push(r);
    })(i);
    for (var j = 0; j < 3; j++) (function (j) {
      var lk = LOOKS[(j * 3 + 7) % LOOKS.length], y = RD + 20 + (j % 2) * 6;
      var w = new Walker({ X: -330 - j * 40, Y: y, speed: 0.02, look: function (p) { return PEOPLE.kid(lk[0], lk[1], p, DRESS === 'trip' ? 'y' : undefined); } });
      w.Z = GZ; w.keyBias = 10; w.updKey();
      var go = function () { w.go(-10, y, function () { w.hidden = true; setTimeout(function () { w.X = -340; w.hidden = false; w.updKey(); go(); }, 2000 + j * 1500); }); };
      go(); host.actors.push(w);
    })(j);
    var sw = new Walker({ X: 61, Y: 175, speed: 0.02, look: function (p) { return PEOPLE.kid(2, 3, 'sit'); } });
    sw.Z = GZ + 6; sw.keyBias = 300.5; sw.updKey(); sw.still = false; sw.noShadow = true;
    sw.bob = function (now) { return Math.floor(now / 600) % 2 ? 0 : -1; };
    host.actors.push(sw);
  }
  var KID_STORY = 4; // 이야기의 그 아이: 둘째 줄 가운데, 단발·보라 옷
  var VIS = {
    senior: { look: { hair: C.night1, Hair: C.night0, cloth: C.lilac, Cloth: C.plum, pants: C.slate2, Pants: C.slate1 }, home: { X: 50, Y: 104, pose: 'back0', flip: false }, say: 'laugh' },
    vice: { look: { hair: C.slate4, Hair: C.slate3, cloth: C.night2, Cloth: C.night1, pants: C.night2, Pants: C.night1 }, home: { X: 66, Y: 108, pose: 'back0', flip: true }, say: 'dots' },
    parent: { home: { X: 100, Y: 98, pose: 'back0', flip: true }, say: 'ask' },
    colleague: { look: { hair: C.wood2, Hair: C.wood1, cloth: C.amb2, Cloth: C.amb1, pants: C.slate2, Pants: C.slate1 }, home: { X: 44, Y: 104, pose: 'back0', flip: false }, say: 'note' }
  };
  /* 손님: 역할마다 옷과 서는 자리. host.walkIn(role) 이 부른다. */
  DEF.visitor = function (role, host) {
    var v = VIS[role]; if (!v) return null;
    var look = role === 'parent' ? function (p) { return PEOPLE.parent(p === 'sit' ? 'front0' : p); } : function (p) { return PEOPLE.adult(v.look, p === 'sit' ? 'front0' : p); };
    var w = new Walker({ X: v.home.X, Y: v.home.Y, pose: v.home.pose, speed: 0.03, look: look });
    w._home = { X: v.home.X, Y: v.home.Y, Z: 0, pose: v.home.pose, flip: v.home.flip, keyBias: 0.5 };
    w.onHome = function (a, h) { h.bubble(a, v.say, 1500); };
    return w;
  };
  DEF.setSeason = function (name, host) {
    SEASON = name || null;
    if (host) { host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state || {}); }
  };
  DEF.setDress = function (id, host) {
    DRESS = id || null;
    if (host) { host.sig = ''; host.setState(host.state || {}); dressPeople(host); }
  };
  DEF.life = function (host, now, dt) {
    host.actors.forEach(function (a) { a.step(dt); });
    if (host._nextVisit && now > host._nextVisit && host.walkIn) { // 가끔 선배나 교감이 들렀다 간다
      host._nextVisit = now + 50000 + Math.random() * 40000;
      var r = Math.random() < 0.6 ? 'senior' : 'vice', v = host.actor(r);
      if (v && v.hidden && host.walkIn(r)) setTimeout(function () { host.walkOut(r); }, 7000);
    }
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
