/* 프리랜서 강사 「첫 출강」 장면: 한 화면에 두 곳과 그 사이 길.
   오른쪽 위 = 오늘의 강의실(교실 한 칸 → 연수실 → 큰 강의장), 왼쪽 아래 = 집 겸 작업실(원룸 → 공유 사무실 자리 → 작은 교육 스튜디오).
   세계 단위 16 = 바닥 한 칸(화면 32×16). 강의실 X 0~104, Y 0~88(벽 48). 집 X 0~88, Y 156~228(벽 40).
   보도 Y 92~108, 찻길 108~136, 보도 136~152. 땅 Z −8.
   깊이: Y<92 는 0대, Y<152 는 5000대, 그 밖은 10000대에 X+Y 를 더한다(긴 버스가 집 벽 뒤로 지나가도 맞게).
   밤(setNight): 방 안은 불이 켜진 그대로, 바깥만 팔레트에서 한 칸씩 어둡게 하고 가로등 둘레는 낮 색으로 남긴다. */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  /* 이 모드에서만 쓰는 청록 세 톤(버스·부스·스튜디오) */
  var TL = { t0: '#1e4b4d', t1: '#2f7d77', t2: '#5cb8a3' };
  var TEAL = { hl: C.blue3, top: TL.t2, left: TL.t1, right: TL.t0, line: C.night0 };
  var MET = { hl: C.white, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 };
  var WHITE = { hl: C.white, top: C.white, left: C.slate6, right: C.slate5, line: C.slate3 };
  var PAPER = { hl: C.white, top: C.white, left: C.cream, right: C.sand3, line: C.slate3 };
  var BOX = R.sand;

  var RW = 104, RD = 88, WH = 48, GZ = -8;
  var HY = 156, HW = 88, HD = 72, HWH = 40;
  var SA = 92, RO0 = 108, RO1 = 136, SB = 152;
  var CW0 = 116, CW1 = 132, CWX = 124;
  var STOPX = -46, WALK_A = 102, WALK_B = 145;
  var BB = { x0: -236, x1: 110, y0: -56, y1: 168 };

  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function smooth(x, y, s) {
    var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    var a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }
  function band(Y) { return Y < SA ? 0 : Y < SB ? 5000 : 10000; }
  function PS(w, d, h) { return Math.ceil(Math.max(2 * Math.max(w, d) + 24, (w + d) / 0.6 + 24, (h + 30) / 0.7 + 8)); }
  var DEF = {};

  /* ---------- 밤 색: 팔레트 안에서 한 칸씩 어둡게 ---------- */
  var NM = {};
  [[C.white, C.slate4], [C.cream, C.slate3], [C.slate6, C.slate4], [C.slate5, C.slate3], [C.slate4, C.slate2], [C.slate3, C.slate1], [C.slate2, C.slate1], [C.slate1, C.slate0], [C.slate0, C.night0],
    [C.wood4, C.wood2], [C.wood3, C.wood1], [C.wood2, C.wood1], [C.wood1, C.wood0], [C.wood0, C.night0],
    [C.leaf3, C.leaf1], [C.leaf2, C.leaf0], [C.leaf1, C.leaf0], [C.leaf0, C.night0],
    [C.sand3, C.sand1], [C.sand2, C.sand0], [C.sand1, C.wood1], [C.sand0, C.wood0],
    [C.red2, C.red1], [C.red1, C.red0], [C.red0, C.night0], [C.pink, C.red1],
    [C.amb3, C.amb3], [C.amb2, C.amb1], [C.amb1, C.amb0], [C.amb0, C.wood0],
    [C.blue3, C.blue1], [C.blue2, C.night2], [C.blue1, C.blue0], [C.blue0, C.night0],
    [C.skin2, C.skin1], [C.skin1, C.skin0], [C.skin0, C.wood0],
    [C.plum, C.night1], [C.lilac, C.plum], [C.night3, C.night2], [C.night2, C.night1], [C.night1, C.night0],
    [C.board3, C.board1], [C.board2, C.board1], [C.board1, C.board0], [C.board0, C.night0],
    [TL.t2, TL.t1], [TL.t1, TL.t0], [TL.t0, C.night0], [C.mint, C.mint]
  ].forEach(function (p) { NM[p[0]] = p[1]; });
  var NMH = null;
  function nightMap(s) {
    if (!s) return s;
    if (s._nt) return s._nt;
    if (!NMH) { NMH = {}; Object.keys(NM).forEach(function (k) { NMH[ISO.hex(k)] = ISO.hex(NM[k]); }); }
    var d = new Uint32Array(s.d.length);
    for (var i = 0; i < d.length; i++) { var v = s.d[i]; d[i] = v ? (NMH[v] || v) : 0; }
    s._nt = { w: s.w, h: s.h, d: d, ax: s.ax, ay: s.ay, cut: s.cut };
    return s._nt;
  }

  var SC = {};
  function once(key, fn) { return SC[key] || (SC[key] = fn()); }
  function seasonName() { return DEF._season || 'summer'; }
  /* 바깥 그림: 계절·밤마다 따로 만든다 */
  function outer(key, fn) {
    var se = seasonName(), nt = !!DEF._night, k = key + '|' + se + (nt ? 'N' : 'D');
    if (!SC[k]) { var s = fn(se, nt); SC[k] = nt ? nightMap(s) : s; }
    return SC[k];
  }

  /* ---------- 땅 ---------- */
  var GR = {
    spring: { base: C.leaf2, dark: C.leaf1, light: C.leaf3, dot: C.pink, dot2: C.white },
    summer: { base: C.leaf1, dark: C.leaf0, light: C.leaf2, dot: C.leaf3, dot2: C.leaf2 },
    fall: { base: C.leaf1, dark: C.leaf0, light: C.amb2, dot: C.red2, dot2: C.amb1 },
    winter: { base: C.white, dark: C.slate5, light: C.slate6, dot: C.slate5, dot2: C.slate6 }
  };
  var STREET_TREES = [[-380, 96], [-300, 96], [-220, 96], [-140, 96], [-82, 96], [172, 96], [252, 96], [332, 96], [412, 96],
    [-340, 141], [-260, 141], [-180, 141], [-104, 141], [-30, 141], [204, 141], [284, 141], [364, 141]];
  var LAMPS = [[-340, 96], [-180, 96], [4, 96], [212, 96], [372, 96], [-300, 140], [-140, 140], [110, 140], [244, 140], [404, 140]];
  function grassAt(X, Y, x, y, g) {
    var sm = smooth(X + 900, Y + 900, 30);
    var c = sm < 0.3 || (sm < 0.34 && ((x + y) & 1)) ? g.dark : g.base;
    // 풀 포기: 10×8 칸마다 하나, 칸 안 자리는 칸마다 다르다
    var cx = Math.floor(x / 10), cy = Math.floor(y / 8), hc = hash(cx, cy), lx = x - cx * 10, ly = y - cy * 8;
    var ox = 2 + Math.floor(hc * 6), oy = 2 + Math.floor(hash(cy, cx) * 4), dx = lx - ox, dy = ly - oy;
    if (hc < 0.55) {
      if ((dx === 1 && dy === 0) || (dx === 1 && dy === 1)) c = g.light;
      else if ((dx === 0 && dy === 1) || (dx === 0 && dy === 2) || (dx === 1 && dy === 2)) c = c === g.dark ? g.dark : g.dark;
    } else if (hc > 0.93 && dx === 0 && dy === 0) c = g.dot;
    else if (hc > 0.88 && hc <= 0.93 && dx === 0 && dy === 0) c = g.dot2;
    var h = hash(x, y);
    if (g === GR.fall && sm > 0.7 && h < 0.3) c = ((x + y) & 1) ? C.amb1 : C.sand1;
    return c;
  }
  function paver(X, Y, alt) {
    var bx = X >> 3, by = Y >> 3;
    if ((X & 7) === 0 || (Y & 7) === 0) return C.slate3;
    if (alt) return ((bx + by) & 1) ? C.sand2 : C.sand3;
    return ((bx + by) & 1) ? C.slate4 : C.slate5;
  }
  function groundAt(X, Y, x, y, se) {
    var g = GR[se] || GR.summer, win = se === 'winter', c;
    // 찻길
    if (Y >= RO0 && Y < RO1) {
      var hs = hash(x, y);
      c = hs < 0.06 ? C.slate1 : hs > 0.97 ? C.slate3 : C.slate2;
      if (Y === RO0 || Y === RO1 - 1) c = C.slate3;
      if (Y === RO0 + 2 || Y === RO1 - 3) c = C.slate5;
      if ((Y === 121 || Y === 122) && ((X >> 3) & 3) < 2) c = C.amb2;
      if (X >= CW0 && X < CW1 && Y > RO0 + 3 && Y < RO1 - 4) c = (((X - CW0) >> 2) & 1) ? c : C.slate6;
      if (X >= STOPX - 6 && X < STOPX + 46 && Y > RO0 + 3 && Y <= 121 && (Y === 121 || ((X + Y) % 8 === 0))) c = C.amb1; // 버스 서는 칸
      if (win && (Y < RO0 + 4 || Y > RO1 - 5) && hs < 0.5) c = hs < 0.25 ? C.white : C.slate5;
      return c;
    }
    // 보도
    if ((Y >= SA && Y < RO0) || (Y >= RO1 && Y < SB)) {
      if (Y === RO0 - 1 || Y === RO1) return C.slate3;   // 경계석
      if (Y === RO0 - 2 || Y === RO1 + 1) return C.slate5;
      for (var i = 0; i < STREET_TREES.length; i++) {
        var t = STREET_TREES[i];
        if (Math.abs(X - t[0]) < 5 && Math.abs(Y - t[1]) < 4) return (Math.abs(X - t[0]) === 4 || Math.abs(Y - t[1]) === 3) ? C.slate2 : (win ? C.white : (hash(X, Y) < 0.5 ? C.wood1 : C.wood2));
      }
      if (X >= CW0 - 2 && X < CW1 + 2 && ((Y >= RO0 - 6 && Y < RO0 - 2) || (Y > RO1 + 1 && Y <= RO1 + 5))) return ((X + Y) & 1) ? C.amb2 : C.amb1; // 점자 블록
      c = paver(X, Y, Y < RO0);
      if (win && smooth(X, Y, 14) > 0.55) c = ((x + y) & 1) ? C.white : C.slate6;
      return c;
    }
    // 강의실 쪽 (뒤)
    if (Y < SA) {
      if (X > RW + 10 && X < 540 && Y > -70) {                // 운동장
        var n = smooth(X + 300, Y + 300, 26);
        c = n > 0.7 ? C.sand3 : n < 0.25 ? C.sand1 : C.sand2;
        if (hash(x, y) < 0.012) c = C.sand1;
        if (win && n > 0.45) c = ((x + y) & 1) ? C.white : C.slate6;
        if (Y > 80) c = win ? C.white : C.leaf1;               // 울타리 밑 풀
        return c;
      }
      if (X >= -8 && X <= RW + 10 && Y >= -10) return paver(X, Y, true); // 강의실 둘레
      if (X < -8 && Y > 20) { c = paver(X, Y, true); if (win && hash(X >> 2, Y >> 2) < 0.4) c = C.white; return c; } // 가게 앞
      if (Y > -60 && Y < -44 && X > -40 && X < 280) return paver(X, Y, false); // 학교 안 길
      return grassAt(X, Y, x, y, g);
    }
    // 집 쪽 (앞)
    if (X >= -8 && X <= HW + 16 && Y >= SB && Y <= HY + HD + 8) return paver(X, Y, false);
    if (X > HW + 16 && X < 140 && Y >= SB && Y < 236) return paver(X, Y, false);
    if (Y >= 244 && Y < 262) {                                  // 골목
      c = hash(x, y) < 0.05 ? C.slate1 : C.slate2;
      if (Y === 244 || Y === 261) c = C.slate3;
      if (win && hash(x, y) < 0.4) c = C.slate5;
      return c;
    }
    if (X >= -214 && X < -106 && Y >= SB + 4 && Y < 240) {     // 주차장
      c = C.slate3;
      if (((X + 214) % 22 === 0) && Y > 162 && Y < 232) c = C.slate5;
      if (Y === 197) c = C.slate5;
      if (win && hash(x, y) < 0.3) c = C.white;
      return c;
    }
    return grassAt(X, Y, x, y, g);
  }
  function lampLight(X, Y) {
    var best = 9999;
    for (var i = 0; i < LAMPS.length; i++) { var dx = X - LAMPS[i][0], dy = Y - LAMPS[i][1]; var d = dx * dx + dy * dy * 1.4; if (d < best) best = d; }
    // 편의점 앞, 강의실 앞, 집 문 앞
    if (X > 196 && X < 236 && Y > 164 && Y < 206) best = Math.min(best, 100);
    if (X > -6 && X < 110 && Y > 92 && Y < 104) best = Math.min(best, 260);
    if (X > 88 && X < 110 && Y > 200 && Y < 230) best = Math.min(best, 150);
    return best;
  }
  function ground(b, cx, cy) {
    var se = seasonName(), nt = !!DEF._night;
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var wx = x - cx, wy = y - cy + GZ;
      var X = Math.floor((wx + 2 * wy) / 2), Y = Math.floor((2 * wy - wx) / 2);
      var c = groundAt(X, Y, x, y, se);
      // 건물 그림자(강의실·집 오른쪽 아래)
      if ((X > RW + 4 && X < RW + 11 && Y > -4 && Y < RD + 8) || (Y > RD + 4 && Y < RD + 9 && X > -4 && X < RW + 8) ||
        (X > HW + 4 && X < HW + 10 && Y > HY - 4 && Y < HY + HD + 8) || (Y > HY + HD + 4 && Y < HY + HD + 9 && X > -4 && X < HW + 8)) {
        if ((x + y) & 1 || Y > RD + 4) c = NM[c] || c;
      }
      if (nt) {
        var l = lampLight(X, Y);
        if (l > 330 || (l > 200 && ((x + y) & 1))) c = NM[c] || c;
      }
      b.px(x, y, c);
    }
  }

  /* ---------- 바깥 물건 ---------- */
  var CANOPY = ['......kkkk......', '....kkGGGGkk....', '...kGGHGGgGGk...', '..kGHHGGGGgGGk..', '.kGGHGGGGGgGgGk.', '.kGGGGGgGGGGgGk.', 'kGgGGGGGGGgGGgGk', 'kGGGgGGGGGGGgGgk', 'kgGGGGgGGGgGGGgk', '.kgGGgGGGGGgGgk.', '.kggGGGgGgGggk..', '..kkgggggggkk...', '....kkkkkkk.....'];
  var BARE = ['...k....k...k...', '.k.k..k.k..k..k.', '..kk.k..kk.k.k..', '...kk.k.k.kk.k..', '.k..kkk.kkk..k..', '..k..kkkkk..k...', '...kk.kkk.kk....', '......kkk.......', '.......k........'];
  function treeSpr(big, se, v) {
    var P = new ISO.Painter(160), sc = big ? 2 : 1, trunk = big ? 14 : 9;
    P.box(0, 0, 0, 3, 3, trunk, R.darkwood);
    var rows = se === 'winter' ? BARE : CANOPY, map;
    if (se === 'spring') map = v % 2 ? { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 } : { k: C.red1, g: C.pink, G: C.pink, H: C.white };
    else if (se === 'fall') map = v % 2 ? { k: C.amb0, g: C.amb1, G: C.amb2, H: C.amb3 } : { k: C.red0, g: C.red1, G: C.red2, H: C.amb2 };
    else if (se === 'winter') map = { k: C.wood1 };
    else map = { k: C.night1, g: C.leaf0, G: C.leaf1, H: C.leaf2 };
    var s = ISO.grid(rows, map), top = trunk - (se === 'winter' ? 1 : 2), W = s.w * sc, H = s.h * sc;
    var x0 = P.ox - (W >> 1) + 1, y0 = P.oy - top - H;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var c = s.d[Math.floor(y / sc) * s.w + Math.floor(x / sc)]; if (!c) continue;
      if (se === 'spring' && v % 2 && c === ISO.hex(C.leaf2) && hash(x + v, y) < 0.08) c = ISO.hex(C.pink);
      P.b.d[(y0 + y) * P.b.w + x0 + x] = c;
    }
    if (se === 'winter') { // 가지 위 눈
      for (var yy = 1; yy < H; yy++) for (var xx = 0; xx < W; xx++) {
        var i = (y0 + yy) * P.b.w + x0 + xx;
        if (P.b.d[i] && !P.b.d[i - P.b.w] && hash(xx + v * 3, yy) < 0.55) P.b.d[i - P.b.w] = ISO.hex(C.white);
      }
    }
    return P.sprite();
  }
  function lampSpr(se, nt) {
    var P = new ISO.Painter(90);
    P.box(-1, -1, 0, 3, 3, 3, R.dark);
    P.box(0, 0, 3, 1, 1, 34, R.dark, { noHL: true });
    P.box(0, 0, 36, 1, 7, 1, R.dark, { noHL: true });
    P.box(-1, 5, 34, 3, 4, 2, R.dark, { paint: function (f, u, v) { return f !== 'top' && v === 0 ? (nt ? C.amb3 : C.cream) : null; } });
    if (se === 'winter') P.box(-1, 5, 36, 3, 4, 1, WHITE);
    return P.sprite();
  }
  function busStopSpr(se, nt) {
    var P = new ISO.Painter(120);
    [[0, 0], [25, 0], [0, 7], [25, 7]].forEach(function (p) { P.box(p[0], p[1], 0, 1, 1, 22, R.dark, { noHL: true }); });
    P.box(1, 0, 2, 24, 1, 18, { hl: C.white, top: C.blue3, left: C.blue3, right: C.blue2, line: C.slate2 }, { paint: function (f, u, v) {
      if (f === 'left' && (u - v + 40) % 11 < 2) return C.white;
      if (f === 'left' && u > 15 && u < 22 && v > 6 && v < 16) return v === 15 ? TL.t1 : (v % 3 === 0 ? [C.red2, C.amb2, TL.t2][u % 3] : C.white); // 노선도
      return nt && f === 'left' ? C.blue1 : null;
    } });
    P.box(3, 2, 5, 18, 4, 1, R.wood); P.box(4, 2, 0, 1, 1, 5, R.dark); P.box(19, 2, 0, 1, 1, 5, R.dark);
    P.box(-2, -1, 22, 30, 10, 2, TEAL, { paint: function (f, u, v) { if (f === 'top' && se === 'winter') return C.white; if (f === 'left' && v === 0 && nt) return C.amb3; return null; } });
    P.box(26, 7, 22, 3, 2, 8, TEAL); // 정류장 표지
    P.box(25, 7, 30, 5, 2, 5, WHITE, { paint: function (f, u, v) { return f === 'left' && v > 0 && v < 4 && u > 0 && u < 4 ? (v === 2 ? TL.t1 : C.amb2) : null; } });
    return P.sprite();
  }
  function busSpr(nt, door) {
    var P = new ISO.Painter(150), body = { hl: C.blue3, top: C.slate5, left: TL.t2, right: TL.t1, line: C.night0 };
    [[5, 0], [5, 10], [36, 0], [36, 10]].forEach(function (p) { P.box(p[0], p[1], 0, 4, 1, 4, R.dark); });
    P.box(0, 0, 2, 46, 11, 17, body, { paint: function (f, u, v) {
      if (f === 'left') {
        if (v < 2) return C.slate2;
        if (v === 4) return C.amb2;
        if (u >= 9 && u < 14 && v < 14) return door ? (nt ? C.amb3 : C.night1) : (u === 11 ? C.slate2 : C.blue1); // 문
        if (v >= 8 && v < 15 && u > 1 && u < 44 && u % 7 !== 0) { if (nt) return v === 8 ? C.amb2 : C.amb3; return (u + v) % 9 === 0 ? C.white : (v > 12 ? C.blue3 : C.blue2); }
        if (v === 16) return C.white;
      }
      if (f === 'right') {
        if (v >= 8 && v < 15 && u > 0 && u < 10) return nt ? C.night1 : ((u + v) % 6 === 0 ? C.white : C.blue2);
        if (v === 3 && (u === 1 || u === 9)) return nt ? C.white : C.amb3;
        if (v === 16 && u > 2 && u < 8) return C.amb3; // 행선지 칸
      }
      return null;
    } });
    P.box(14, 2, 19, 12, 7, 3, MET);
    return P.sprite();
  }
  function carSpr(col, nt) {
    var P = new ISO.Painter(80);
    [[3, 0], [3, 8], [15, 0], [15, 8]].forEach(function (p) { P.box(p[0], p[1], 0, 3, 1, 3, R.dark); });
    P.box(0, 0, 2, 22, 9, 5, col, { paint: function (f, u, v) { if (f === 'right' && v === 2 && (u === 1 || u === 7)) return nt ? C.white : C.amb3; if (f === 'left' && u === 0 && v === 2) return C.red2; return null; } });
    P.box(5, 1, 7, 11, 7, 4, col, { paint: function (f, u, v) { if (f !== 'top' && v < 3 && u > 0) return nt ? C.night1 : (u % 5 === 0 ? col.left : C.blue3); return null; } });
    return P.sprite();
  }
  function fenceSpr(len, se) {
    var P = new ISO.Painter(PS(len, 4, 20)), G = { hl: C.leaf3, top: C.leaf2, left: C.leaf1, right: C.leaf0, line: C.night0 };
    for (var i = 0; i <= len; i += 8) P.box(i, 0, 0, 1, 1, 14, G, { noHL: true });
    P.box(0, 0, 13, len + 1, 1, 1, G, { noHL: true }); P.box(0, 0, 6, len + 1, 1, 1, G, { noHL: true });
    for (var j = 0; j < len; j += 2) P.box(j, 0, 7, 1, 1, 6, { hl: C.leaf2, top: C.leaf2, left: C.leaf1, right: C.leaf1, line: C.leaf1 }, { noHL: true, noLine: true });
    if (se === 'winter') P.box(0, 0, 14, len + 1, 1, 1, WHITE, { noHL: true });
    return P.sprite();
  }
  function gateSpr(se) {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 6, 6, 22, R.red, { paint: function (f, u, v) { if (f !== 'top' && (v === 3 || v === 4)) return C.red1; if (f === 'left' && v > 9 && v < 18 && u > 0 && u < 5) return v % 3 === 0 ? C.night2 : C.cream; return null; } });
    P.box(-1, -1, 22, 8, 8, 2, se === 'winter' ? WHITE : R.slate);
    return P.sprite();
  }
  function signalSpr(nt) {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 1, 1, 24, R.dark, { noHL: true });
    P.box(-1, -1, 18, 3, 2, 9, R.dark, { paint: function (f, u, v) { if (f === 'left' && u === 1) { if (v === 6 || v === 7) return C.red1; if (v === 2 || v === 3) return C.mint; } return null; } });
    return P.sprite();
  }
  function postboxSpr() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 6, 6, 10, R.red, { paint: function (f, u, v) { if (f === 'left' && v === 7 && u > 0 && u < 5) return C.night0; if (f === 'left' && v === 3 && u > 1 && u < 4) return C.white; return null; } });
    P.box(0, 0, 10, 6, 6, 1, R.red);
    return P.sprite();
  }
  function binSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 5, 5, 8, MET, { paint: function (f, u, v) { return f !== 'top' && v === 6 ? C.leaf2 : null; } });
    return P.sprite();
  }
  function benchSpr(se) {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 1, 1, 5, R.dark); P.box(0, 12, 0, 1, 1, 5, R.dark);
    P.box(-2, -1, 5, 5, 15, 2, se === 'winter' ? WHITE : R.wood);
    return P.sprite();
  }
  function slideSpr() {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 1, 1, 18, R.red); P.box(6, 0, 0, 1, 1, 18, R.red); P.box(0, 6, 0, 1, 1, 18, R.red); P.box(6, 6, 0, 1, 1, 18, R.red);
    P.box(0, 0, 18, 7, 7, 2, R.amber);
    for (var i = 0; i < 10; i++) P.box(7 + i * 2, 1, 16 - i * 2, 2, 5, 2, R.blue, { noHL: i > 0 });
    P.box(-1, 0, 20, 9, 7, 6, R.red, { noTop: true, paint: function (f, u, v) { return v > 1 && v < 5 && u > 1 && u < 6 ? C.night0 : null; } });
    return P.sprite();
  }
  function flowerBed(len, se) {
    var P = new ISO.Painter(PS(len, 8, 10));
    P.box(0, 0, 0, len, 7, 3, R.slate, { paint: function (f, u, v) {
      if (f === 'top' && u > 0 && v > 0 && u < len - 1 && v < 6) {
        if (se === 'winter') return hash(u, v) < 0.3 ? C.slate5 : C.white;
        var h = hash(u * 3 + len, v * 5);
        if (h < 0.14) return se === 'fall' ? [C.amb2, C.red2, C.amb3][Math.floor(h * 21) % 3] : [C.red2, C.amb3, C.pink, C.white, C.lilac][Math.floor(h * 35) % 5];
        return h < 0.6 ? (se === 'fall' ? C.leaf0 : C.leaf1) : C.leaf2;
      }
      return null;
    } });
    return P.sprite();
  }
  function parasolSpr(se) {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 8, 8, 6, WHITE); P.box(3, 3, 6, 1, 1, 12, R.dark, { noHL: true });
    P.box(-4, -4, 18, 16, 16, 2, R.red, { paint: function (f, u, v) { if (f === 'top') return se === 'winter' ? C.white : (((u >> 2) + (v >> 2)) & 1 ? C.red2 : C.white); return ((u >> 2) & 1) ? C.red1 : C.cream; } });
    [[-5, 2], [10, 2]].forEach(function (p) { P.box(p[0], p[1], 0, 3, 3, 4, R.blue); });
    return P.sprite();
  }
  function vendSpr(nt) {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 7, 6, 18, R.red, { paint: function (f, u, v) {
      if (f === 'left' && u > 0 && u < 6) { if (v > 9 && v < 16) return (u + v) % 2 ? (nt ? C.amb3 : C.white) : [C.blue2, C.leaf2, C.amb2, C.pink][(u + (v >> 1)) % 4]; if (v === 5) return C.night0; }
      return null;
    } });
    return P.sprite();
  }
  /* 건물: o = {w, d, h, ramp, fl, seed, store:'L'|'R', sign, apt, roof} */
  function bldgSpr(o, se, nt) {
    var P = new ISO.Painter(PS(o.w, o.d, o.h + 20)), fl = o.fl || 18, ramp = o.ramp;
    P.box(0, 0, 0, o.w, o.d, o.h, ramp, { paint: function (f, u, v) {
      if (f === 'top') {
        if (u < 2 || v < 2 || u >= o.w - 2 || v >= o.d - 2) return se === 'winter' ? C.slate6 : ramp.left;
        if (se === 'winter') return hash(u, v) < 0.08 ? C.slate6 : C.white;
        return hash(u + o.seed, v) < 0.05 ? C.slate3 : (o.roofC || C.slate4);
      }
      var L = f === 'left', len = L ? o.w : o.d;
      if (v < 2) return C.slate2;
      var fi = Math.floor(v / fl), fv = v % fl;
      if (fi === 0 && o.store === (L ? 'L' : 'R')) {
        if (fv >= fl - 4) { if (fv > fl - 4 && fv < fl - 1 && u > 3 && u < len - 4 && ((u >> 1) % 3) && ((u * 7 + fv) % 5)) return C.cream; return o.sign || C.red2; }
        if (fv === fl - 5) return C.slate2;
        if (u < 2 || u >= len - 2) return null;
        var dx = Math.floor(len * 0.42);
        if (u >= dx && u < dx + 6) return fv < fl - 6 ? (nt ? C.amb3 : (u === dx + 3 ? C.slate2 : C.blue1)) : C.slate2;
        if (fv < 3) return C.slate3;
        if (nt) return fv % 4 === 0 ? C.amb2 : C.amb3;
        if (fv > 4 && fv < 9 && (u % 4 === 1)) return [C.red2, C.amb2, C.leaf2, C.blue2][(u >> 2) % 4]; // 진열대
        return (u - fv + 99) % 9 < 2 ? C.white : (fv > 8 ? C.blue3 : C.blue2);
      }
      if (fv === 0 && fi > 0) return L ? ramp.top : ramp.right;
      var cu = u % 10;
      if (fv >= 5 && fv < fl - 3 && cu >= 3 && cu < 8 && u > 2 && u < len - 3) {
        if (o.apt && fv === 6) return C.slate5;
        if (nt) { var lit = hash(Math.floor(u / 10) + o.seed * 7 + (L ? 0 : 50), fi + o.seed) < 0.5; return lit ? (fv >= fl - 5 ? C.amb2 : C.amb3) : C.night1; }
        if (fv === 5) return C.slate3;
        return (cu + fv) % 6 === 0 ? C.white : (fv > (fl >> 1) + 1 ? C.blue3 : C.blue2);
      }
      if (o.sideSign && !L && fv > 4 && u >= o.d - 5 && u < o.d - 2 && fi >= 1) return fi % 2 ? o.sideSign : C.cream; // 세로 간판
      return null;
    } });
    if (o.store === 'L') P.box(2, o.d, fl - 7, o.w - 4, 4, 2, ramp, { paint: function (f, u) { return ((u >> 1) & 1) ? C.white : (o.awn || C.red2); } });
    if (o.store === 'R') P.box(o.w, 2, fl - 7, 4, o.d - 4, 2, ramp, { paint: function (f, u, v) { return (((f === 'top' ? v : u) >> 1) & 1) ? C.white : (o.awn || C.red2); } });
    if (o.tank) P.box(4, 4, o.h, 8, 8, 7, se === 'winter' ? WHITE : MET, { paint: function (f, u, v) { return f !== 'top' && v === 4 ? C.slate3 : null; } });
    if (o.ac) P.box(o.w - 12, 3, o.h, 6, 5, 4, MET);
    // 옥상: 계단실, 실외기, 난간
    if (o.h > 34 && !o.flatRoof) {
      var sx = 6 + Math.floor(hash(o.seed, 1) * Math.max(1, o.w - 26)), sy = Math.max(2, o.d - 14);
      P.box(sx, sy, o.h, 12, 9, 9, o.ramp, { paint: function (f, u, v) { if (f === 'top') return se === 'winter' ? C.white : C.slate3; if (f === 'left' && u > 3 && u < 8 && v < 7) return v === 6 ? C.slate2 : (nt ? C.amb3 : C.slate1); return null; } });
      for (var ai = 0; ai < 2 + (o.w > 90 ? 2 : 0); ai++) P.box(4 + ai * 12 + Math.floor(hash(o.seed, ai) * 6), 2 + (ai % 2) * 6, o.h, 6, 4, 4, MET, { paint: function (f, u, v) { return f === 'left' && v === 2 && u > 0 && u < 5 ? C.slate2 : null; } });
    }
    if (o.roofSign) P.box(6, (o.d >> 1) - 2, o.h, o.w - 12, 3, 8, { hl: C.white, top: C.slate4, left: o.roofSign, right: C.slate2, line: C.night0 }, { paint: function (f, u, v) {
      if (f === 'left' && v > 1 && v < 6 && u > 2 && u < o.w - 15 && (u % 5) && ((u * 3 + v) % 4)) return nt ? C.amb3 : C.white;
      if (f === 'left' && u > o.w - 15 && u < o.w - 13 && v > 1 && v < 6) return C.amb3;
      return null;
    } });
    return P.sprite();
  }
  function houseSpr(o, se, nt) {
    var P = new ISO.Painter(PS(o.w, o.d, o.h + o.d)), roof = o.roof || R.red;
    P.box(0, 0, 0, o.w, o.d, o.h, o.ramp, { paint: function (f, u, v) {
      if (f === 'top') return null;
      if (v < 2) return C.slate2;
      var len = f === 'left' ? o.w : o.d;
      if (v > 5 && v < o.h - 4 && (u % 12) > 3 && (u % 12) < 9 && u < len - 3) return nt ? (hash(u >> 3, o.seed) < 0.6 ? C.amb3 : C.night1) : (v === 6 ? C.slate3 : ((u + v) % 5 === 0 ? C.white : C.blue3));
      return null;
    } });
    var k = Math.ceil(o.d / 2);
    for (var i = 0; i < k; i++) P.box(-1, -1 + i, o.h + i, o.w + 2, o.d + 2 - 2 * i, 1, roof, { noHL: true, paint: function (f) { return se === 'winter' && f === 'top' ? C.white : null; } });
    return P.sprite();
  }

  /* 바깥 배치(세계 좌표, 땅 높이) */
  var WALLB = { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 };
  var BRICK = { hl: C.pink, top: C.red2, left: C.red1, right: C.red0, line: C.night0 };
  var GREYB = { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate1 };
  var BLUEB = { hl: C.blue3, top: C.slate5, left: C.blue3, right: C.blue2, line: C.night1 };
  var CREAMB = { hl: C.white, top: C.sand3, left: C.cream, right: C.sand3, line: C.sand0 };
  var BUILD = [
    // 강의실 뒤: 학교 본관·별관, 먼 아파트
    { id: 'far1', X: -470, Y: -150, k: -4200, o: { w: 90, d: 40, h: 128, ramp: GREYB, fl: 16, seed: 1, apt: 1, tank: 1 } },
    { id: 'far2', X: -330, Y: -200, k: -4300, o: { w: 100, d: 40, h: 150, ramp: CREAMB, fl: 16, seed: 2, apt: 1, tank: 1 } },
    { id: 'far3', X: -170, Y: -250, k: -4400, o: { w: 110, d: 40, h: 160, ramp: GREYB, fl: 16, seed: 3, apt: 1, ac: 1 } },
    { id: 'far4', X: 10, Y: -280, k: -4500, o: { w: 120, d: 40, h: 170, ramp: CREAMB, fl: 16, seed: 4, apt: 1, tank: 1 } },
    { id: 'far5', X: 170, Y: -240, k: -4400, o: { w: 100, d: 40, h: 140, ramp: GREYB, fl: 16, seed: 5, apt: 1 } },
    { id: 'school', X: -176, Y: -112, k: -3000, o: { w: 210, d: 38, h: 64, ramp: WALLB, fl: 21, seed: 6, tank: 1, ac: 1 } },
    { id: 'gym', X: 60, Y: -150, k: -3050, o: { w: 120, d: 50, h: 44, ramp: CREAMB, fl: 44, seed: 17, roofC: C.blue2 } },
    { id: 'annex', X: -340, Y: -84, k: -3100, o: { w: 110, d: 44, h: 56, ramp: BLUEB, fl: 18, seed: 7, ac: 1, sideSign: C.amb2 } },
    // 강의실 왼쪽: 길가 가게들
        { id: 'shop2', X: -164, Y: 30, k: -2510, o: { w: 58, d: 52, h: 54, ramp: BRICK, fl: 18, seed: 9, store: 'L', sign: TL.t1, awn: TL.t2, sideSign: C.blue2 } },
    { id: 'shop3', X: -244, Y: 34, k: -2520, o: { w: 72, d: 48, h: 70, ramp: GREYB, fl: 17, seed: 10, store: 'L', sign: C.red1, awn: C.red2, sideSign: C.amb2 } },
    { id: 'shop4', X: -330, Y: 40, k: -2530, o: { w: 78, d: 42, h: 40, ramp: CREAMB, fl: 20, seed: 11, store: 'L', sign: C.blue1, awn: C.blue2 } },
    { id: 'shop5', X: -440, Y: 30, k: -2540, o: { w: 100, d: 52, h: 88, ramp: BLUEB, fl: 17, seed: 12, store: 'L', sign: C.plum, awn: C.lilac } },
    // 집 쪽
    { id: 'villa', X: -100, Y: 168, k: 8000, o: { w: 76, d: 62, h: 40, ramp: BRICK, fl: 20, seed: 13, tank: 1 } },
    { id: 'villa2', X: -330, Y: 168, k: 7990, o: { w: 96, d: 64, h: 50, ramp: CREAMB, fl: 16, seed: 14, apt: 1 } },
    { id: 'store', X: 150, Y: 164, k: 10000 + 314, o: { w: 50, d: 40, h: 30, ramp: WHITE, fl: 22, seed: 15, store: 'R', sign: TL.t1, awn: TL.t2, roofC: C.slate4, roofSign: TL.t1, ac: 1 } },
    { id: 'apt', X: 262, Y: 166, k: 10000 + 360 + 216 - 40, o: { w: 100, d: 50, h: 96, ramp: GREYB, fl: 16, seed: 16, apt: 1, tank: 1 } }
  ];
  var HOUSES = [
    { id: 'h1', X: -60, Y: 278, o: { w: 50, d: 34, h: 20, ramp: CREAMB, seed: 21, roof: R.blue } },
    { id: 'h2', X: 14, Y: 274, o: { w: 56, d: 36, h: 24, ramp: WALLB, seed: 22, roof: R.red } },
    { id: 'h3', X: 96, Y: 278, o: { w: 50, d: 34, h: 20, ramp: CREAMB, seed: 23, roof: TEAL } },
    { id: 'h4', X: 170, Y: 274, o: { w: 60, d: 36, h: 26, ramp: BRICK, seed: 24, roof: R.slate } },
    { id: 'h5', X: -140, Y: 280, o: { w: 50, d: 34, h: 20, ramp: WALLB, seed: 25, roof: R.amber } },
    { id: 'h6', X: -230, Y: 272, o: { w: 60, d: 40, h: 24, ramp: CREAMB, seed: 26, roof: R.red } },
    { id: 'h7', X: -120, Y: 340, o: { w: 56, d: 36, h: 22, ramp: BRICK, seed: 27, roof: R.slate } },
    { id: 'h8', X: -36, Y: 338, o: { w: 50, d: 34, h: 20, ramp: WALLB, seed: 28, roof: R.blue } },
    { id: 'h9', X: -300, Y: 330, o: { w: 60, d: 36, h: 24, ramp: CREAMB, seed: 29, roof: TEAL } },
    { id: 'h10', X: -210, Y: 344, o: { w: 50, d: 34, h: 20, ramp: WALLB, seed: 30, roof: R.red } }
  ];
  var YARD_TREES = [[150, 34, 1], [214, -6, 0], [290, 44, 1], [360, 0, 0], [430, 50, 1], [-30, -30, 0], [66, -40, 1], [126, -36, 0], [-150, 248, 1], [124, 236, 0], [-60, 250, 0], [250, 250, 1], [-260, 252, 0], [-420, 180, 1], [-380, 260, 0], [-200, -30, 1], [-300, -20, 0], [520, 20, 1]];
  function outside(o) {
    var Q = function (id, fn, X, Y, key, sh, extra) { var it = { id: id, spr: outer(id, fn), X: X, Y: Y, Z: GZ, key: key, quiet: true, shadow: sh }; if (extra) Object.assign(it, extra); o.push(it); };
    BUILD.forEach(function (b) { Q(b.id, function (se, nt) { return bldgSpr(b.o, se, nt); }, b.X, b.Y, b.k); });
    HOUSES.forEach(function (h) { Q(h.id, function (se, nt) { return houseSpr(h.o, se, nt); }, h.X, h.Y, 10000 + h.X + h.Y + 40); });
    YARD_TREES.forEach(function (t, i) { var behind = t[1] < SA && (t[0] < 0 || t[1] < 0) && t[0] < RW + 20; Q('treeY' + i, function (se) { return treeSpr(!!t[2], se, i); }, t[0], t[1], (behind ? -1500 : band(t[1])) + t[0] + t[1] + 3, t[2] ? [11, 4] : [7, 3]); });
    STREET_TREES.forEach(function (t, i) { Q('treeS' + i, function (se) { return treeSpr(i % 3 === 0, se, i + 1); }, t[0] - 1, t[1] - 1, band(t[1]) + t[0] + t[1] + 3, [8, 3]); });
    LAMPS.forEach(function (l, i) { Q('lamp' + i, lampSpr, l[0], l[1] - 5, band(l[1]) + l[0] + l[1] + 1, [3, 1]); });
    Q('stop', busStopSpr, STOPX, 92, 5000 + STOPX + 92 + 10, null);
    Q('stopbin', function () { return binSpr(); }, STOPX - 8, 96, 5000 + STOPX + 90, [3, 1]);
    Q('postbox', function () { return postboxSpr(); }, 186, 141, 5000 + 186 + 144, [4, 2]);
    Q('sigA', function (se, nt) { return signalSpr(nt); }, CW0 - 4, 104, 5000 + CW0 + 100, [2, 1]);
    Q('sigB', function (se, nt) { return signalSpr(nt); }, CW1 + 2, 139, 5000 + CW1 + 141, [2, 1]);
    for (var f = 0; f < 4; f++) Q('fence' + f, function (se) { return fenceSpr(100, se); }, 120 + f * 102, 87, 4000 + f, null);
    Q('gateA', gateSpr, 108, 84, 4000 - 1, [5, 2]);
    Q('fenceL', function (se) { return fenceSpr(100, se); }, -460, 87, 3990, null);
    Q('slide', slideSpr, 250, 56, 250 + 56 + 10, [10, 3]);
    Q('benchY', benchSpr, 186, 66, 186 + 66 + 8, [6, 2]);
    Q('bedA', function (se) { return flowerBed(90, se); }, 4, -26, -1600, null);
    Q('bedB', function (se) { return flowerBed(60, se); }, 152, 76, 152 + 76 + 30, null);
    Q('bedC', function (se) { return flowerBed(50, se); }, -4, 238, 10000 + 236 + 20, null);
    Q('parkTree', function (se) { return treeSpr(true, se, 7); }, -64, 52, -2400, [11, 4]);
    Q('parkBed', function (se) { return flowerBed(40, se); }, -96, 76, -2390, null);
    Q('parkBench', benchSpr, -40, 64, -2380, [6, 2]);
    Q('parasol', parasolSpr, 214, 178, 10000 + 214 + 186, [9, 3]);
    Q('vend', function (se, nt) { return vendSpr(nt); }, 206, 166, 10000 + 206 + 170, [4, 2]);
    Q('carP1', function (se, nt) { return carSpr(R.blue, nt); }, -204, 172, 10000 - 1900, [10, 4]);
    Q('carP2', function (se, nt) { return carSpr(WHITE, nt); }, -182, 206, 10000 - 1890, [10, 4]);
    Q('carP3', function (se, nt) { return carSpr(R.red, nt); }, -40, 248, 10000 - 40 + 248, [10, 4]);
  }

  /* ---------- 강의실 ---------- */
  function tierOf(st) { var s = st && st.stage || 0; return s >= 6 ? 2 : s >= 3 ? 1 : 0; }
  function crowdOf(st) { return st && st.crowd === 'adults' ? 'adults' : 'kids'; }
  function hasDeco(st, id) { return !!(st && st.deco && st.deco.indexOf(id) >= 0); }

  function slideFn(crowd, tier) {
    return function (u, v, W, H) {
      if (v >= H - 4) return v === H - 4 ? C.slate5 : (u < W - 3 ? TL.t1 : C.red2);                  // 제목 띠
      if (crowd === 'kids') {
        var cx = (W * 0.33) | 0, cy = (H * 0.45) | 0, dx = u - cx, dy = v - cy;
        if (Math.abs(dx) < 6 && dy > -6 && dy < 4) return (Math.abs(dx) === 5 || dy === -5 || dy === 3) ? C.night1 : (dy === 0 && (dx === -2 || dx === 2) ? C.night0 : C.slate4); // 로봇 머리
        if (Math.abs(dx) < 1 && dy >= 4 && dy < 7) return C.slate3;
        if (dx === 0 && dy === -7) return C.red2;
        if (u > W * 0.6 && u < W - 3 && v > 3 && v < H - 7) { var r = (v - 4) % 4; return r === 0 ? [C.red2, C.amb2, C.leaf2, C.blue2][((v - 4) >> 2) % 4] : (r === 1 && u < W - 6 ? C.slate4 : C.white); }
        return C.white;
      }
      // 어른: 막대 그래프와 글줄
      if (u > 2 && u < W * 0.55 && v > 2 && v < H - 6) {
        var col = Math.floor((u - 3) / 4), hgt = [5, 9, 7, 12, 10, 14][col % 6];
        if ((u - 3) % 4 < 3 && v - 3 < hgt) return col === 5 ? C.amb2 : C.blue2;
        if (v === 3) return C.slate3;
        return C.white;
      }
      if (u > W * 0.6 && u < W - 3 && v > 3 && v < H - 7 && (v % 3 === 0)) return u < W * 0.6 + 2 ? C.amb2 : C.slate4;
      return C.white;
    };
  }
  function screenFrame(fn) {
    return function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (v === H - 2) return C.slate4;
      return fn(u - 1, v - 1, W - 2, H - 3);
    };
  }
  function windowFn(se, nt, curtain) {
    var sky = nt ? C.night1 : C.blue3, sky2 = nt ? C.night2 : C.blue2;
    var tr = se === 'spring' ? C.pink : se === 'fall' ? C.amb2 : se === 'winter' ? C.white : C.leaf2;
    return function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (u === 1 || v === H - 2) return C.white;
      if (u === W - 2 || v === 1) return C.slate4;
      if (curtain && (u < 4 || u > W - 5)) return (u + v) % 3 ? curtain : C.cream;
      var mid = W >> 1; if (u === mid) return C.slate3;
      if (v === 2) return C.white; // 창틀 아래
      var gu = u - 2, gv = v - 3;
      if (nt && hash(u, v) < 0.03) return C.white;
      if (((gu - gv + 40) % 13 < 2) && gv > 4) return nt ? C.night2 : C.white;
      if (gv < 3) return hash(u, v) < 0.5 ? (se === 'winter' ? C.slate6 : C.leaf1) : (se === 'winter' ? C.white : C.leaf2);
      if (gv < 6 && (u % 9) > 2) return tr;
      return gv > H - 10 ? sky : sky2;
    };
  }
  function clockFn(u, v, W, H) {
    var dx = u - 3, dy = v - 3, d = dx * dx + dy * dy;
    if (d > 12) return null; if (d > 7) return C.night1;
    if ((dx === 0 && dy >= 0 && dy < 3) || (dy === 0 && dx > 0 && dx < 2)) return C.night0;
    return C.white;
  }
  function decals(side, tier, crowd, st) {
    var D = [], se = seasonName(), nt = !!DEF._night;
    var A = function (u, v, w, h, fn) { D.push({ u: u, v: v, w: w, h: h, fn: fn }); };
    if (side === 'L') {
      if (tier === 0) {
        A(10, 16, 52, 26, function (u, v, W, H) { // 칠판
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood0;
          if (u === 1 || v === H - 2) return C.wood3;
          var c = hash(u, v) < 0.05 ? C.board1 : C.board2;
          if (v === 2) return C.wood2;
          if (v === H - 6 && u > 4 && u < 22 && u % 5) return C.cream;
          if (v === H - 10 && u > 4 && u < 28 && (u * 3) % 7) return C.amb3;
          if (v === H - 14 && u > 4 && u < 18) return C.cream;
          var dx = u - 38, dy = v - 13; if (Math.abs(dx) < 5 && dy > -4 && dy < 5 && (Math.abs(dx) === 4 || dy === -3 || dy === 4)) return C.cream; // 분필 로봇
          if (dy === 0 && (dx === -2 || dx === 2)) return C.cream;
          if (crowd === 'adults' && u > 30 && u < 48 && v === 6) return C.pink;
          return c;
        });
        A(18, 30, 22, 14, screenFrame(slideFn(crowd, tier))); // 내려 쓰는 화면
        A(66, 30, 16, 12, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1; return [C.pink, C.amb3, C.blue3, C.leaf3][((u >> 2) + (v >> 2)) % 4]; });
        A(50, 44, 7, 7, clockFn);
      } else if (tier === 1) {
        A(6, 12, 54, 32, screenFrame(slideFn(crowd, tier)));
        A(64, 16, 24, 18, function (u, v, W, H) {
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate3;
          if (v === 1) return C.slate4;
          if (v === H - 4 && u > 2 && u < 16) return C.blue1;
          if (v === H - 7 && u > 2 && u < 12) return C.red1;
          if (v === H - 10 && u > 2 && u < 19 && u % 4) return C.slate3;
          return C.white;
        });
        A(72, 38, 7, 7, clockFn);
      } else {
        A(4, 12, 72, 34, screenFrame(slideFn(crowd, tier)));
        [0, 77].forEach(function (u0) { A(u0, 20, 5, 14, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.night0; return (v % 4 === 2 && u === 2) ? C.slate3 : C.slate1; }); });
      }
    } else {
      if (tier === 0) {
        [14, 52].forEach(function (u0) { A(u0, 18, 30, 24, windowFn(se, nt)); });
        A(86, 18, 14, 18, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1; var c = hash(u, v) < 0.25 ? C.sand1 : C.sand2; if (u > 1 && u < 6 && v > 8 && v < 15) return C.white; if (u > 7 && u < 12 && v > 3 && v < 10) return C.pink; if (u > 2 && u < 10 && v > 1 && v < 5) return C.blue3; return c; });
      } else if (tier === 1) {
        [10, 48].forEach(function (u0) { A(u0, 16, 32, 26, windowFn(se, nt)); });
        A(86, 20, 12, 16, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate3; if (v > H - 6) return TL.t1; if (v > 3 && v < 9 && u > 2 && u < 9) return C.amb2; return C.white; });
      } else {
        [10, 40, 70].forEach(function (u0) { A(u0, 10, 22, 34, windowFn(se, nt, C.red1)); });
      }
      if (DEF._dress === 'award' || DEF._dress === 'open' || DEF._dress === 'camp') {
        var bc = DEF._dress === 'award' ? C.red1 : DEF._dress === 'camp' ? TL.t1 : C.blue1;
        A(24, 44 - (tier === 2 ? 0 : 1), 60, 4, function (u, v, W, H) { if (u === 0 || u === W - 1) return C.amb2; if (v === 1 || v === 2) { if (u > 6 && u < W - 6 && (u * 5 + v * 3) % 4) return C.cream; } return bc; });
      }
    }
    return D;
  }
  function wallPaint(D, side, tier) {
    return function (face, u, v) {
      var inner = (side === 'L' && face === 'right') || (side === 'R' && face === 'left');
      if (!inner) return null;
      var U = side === 'R' ? u - 4 : u;
      for (var i = D.length - 1; i >= 0; i--) { var d = D[i]; if (U >= d.u && U < d.u + d.w && v >= d.v && v < d.v + d.h) { var c = d.fn(U - d.u, v - d.v, d.w, d.h); if (c) return c; } }
      if (tier === 0) {
        if (v < 2) return C.wood0;
        if (v < 12) { if (v === 11) return C.wood4; if (v === 2) return C.wood1; if (U % 10 === 0) return C.wood1; return side === 'L' ? C.wood2 : C.wood3; }
        if (v === 12) return C.wood1;
        if (v > WH - 3) return side === 'L' ? C.sand1 : C.sand2;
        return hash(U, v) < 0.015 ? (side === 'L' ? C.sand1 : C.sand2) : (side === 'L' ? C.sand2 : C.sand3);
      }
      if (tier === 1) {
        if (v < 3) return C.slate3;
        if (v > WH - 3) return side === 'L' ? C.slate4 : C.slate5;
        if (v === 10) return C.slate5;
        return side === 'L' ? C.slate5 : C.slate6;
      }
      if (v < 3) return C.night0;
      if (v < 16) { if (U % 8 === 0 || v === 15) return C.wood0; return side === 'L' ? C.wood1 : C.wood2; }
      if (v > WH - 3) return C.night1;
      if (U % 12 === 0) return C.night1;
      return side === 'L' ? C.plum : C.lilac;
    };
  }
  function classFloor(tier) {
    return function (f, u, v) {
      if (f !== 'top') { if (v === 5) return C.slate4; if (u % 16 === 0) return f === 'left' ? C.slate2 : C.slate1; return null; }
      var X = u - 4, Y = v - 4;
      if (X < 0 || Y < 0) return C.slate4;
      if (tier === 0) {
        var plank = Math.floor(Y / 6), off = (plank * 23) % 44;
        if (Y % 6 === 0 || (X + off) % 44 === 0) return C.wood1;
        var h = hash(X, Y); if (h < 0.008) return C.wood0; if (h > 0.988) return C.wood4;
        return plank % 3 === 1 ? C.wood2 : C.wood3;
      }
      if (tier === 1) { if ((X & 7) === 0 || (Y & 7) === 0) return C.slate3; return (((X >> 3) + (Y >> 3)) & 1) ? C.slate4 : C.slate5; }
      if (Y > 42 && Y < 46) return C.red1; // 가운데 통로
      return (((X >> 2) + (Y >> 2)) & 1) ? C.night2 : C.night3;
    };
  }
  function classShell(tier, crowd, st) {
    var P = new ISO.Painter(440);
    P.box(-4, -4, GZ, RW + 8, RD + 8, -GZ, { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 }, { paint: classFloor(tier), noHL: true });
    var WR = tier === 2 ? { hl: C.wood3, top: C.wood1, left: C.wood1, right: C.wood0, line: C.night0 } : tier === 1 ? { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 } : { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 };
    P.box(-4, -4, 0, RW + 8, 4, WH, WR, { paint: wallPaint(decals('R', tier, crowd, st), 'R', tier) });
    P.box(-4, 0, 0, 4, RD + 4, WH, WR, { paint: wallPaint(decals('L', tier, crowd, st), 'L', tier) });
    return P.sprite();
  }

  /* 강의실 가구 */
  function deskSpr(kind) {
    var P = new ISO.Painter(90);
    if (kind === 0) {
      [[0, 0], [8, 0], [0, 11], [8, 11]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 10, MET, { noHL: true }); });
      P.box(1, 1, 6, 7, 10, 3, R.slate);
      P.box(0, 0, 10, 9, 12, 2, R.wood);
    } else if (kind === 1) {
      [[0, 0], [8, 0], [0, 25], [8, 25]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 10, MET, { noHL: true }); });
      P.box(0, 0, 10, 9, 26, 2, WHITE);
    } else {
      P.box(0, 0, 0, 9, 28, 10, R.darkwood, { paint: function (f, u, v) { return f === 'right' && v === 8 ? C.wood2 : null; } });
      P.box(-1, -1, 10, 10, 30, 2, R.wood);
    }
    return P.sprite();
  }
  function seatSpr(col, back) {
    var P = new ISO.Painter(60);
    if (back) { P.box(0, 1, 6, 1, 1, 9, MET, { noHL: true }); P.box(0, 6, 6, 1, 1, 9, MET, { noHL: true }); P.box(0, 0, 10, 2, 8, 6, col); }
    else { [[0, 0], [6, 0], [0, 7], [6, 7]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 6, MET, { noHL: true }); }); P.box(0, 0, 6, 7, 8, 2, col); }
    return P.sprite();
  }
  function deskStuff(crowd, i) {
    var P = new ISO.Painter(40);
    if (crowd === 'kids') {
      P.box(1, 2, 0, 5, 5, 1, PAPER);
      var cs = [R.red, R.blue, R.amber, R.green];
      P.box(2, 3 + (i % 2), 1, 2, 2, 2, cs[i % 4]); P.box(4, 4, 1, 2, 2, 1, cs[(i + 1) % 4]);
      if (i % 3 === 0) P.box(2, 8, 0, 4, 3, 1, R.dark, { paint: function (f, u, v) { return f === 'top' ? (u + v) % 2 ? C.blue2 : C.blue3 : null; } });
    } else {
      P.box(1, 2, 0, 6, 5, 1, PAPER, { paint: function (f, u, v) { return f === 'top' && v % 2 === 0 && u > 0 && u < 5 ? C.slate4 : null; } });
      if (i % 2) P.box(3, 8, 0, 2, 2, 4, WHITE, { paint: function (f, u, v) { return f !== 'top' && v === 2 ? C.amb2 : null; } });
      else P.box(2, 8, 0, 5, 4, 1, R.dark, { paint: function (f, u, v) { return f === 'top' ? C.slate2 : null; } });
    }
    return P.sprite();
  }
  function tDesk(tier) {
    var P = new ISO.Painter(110);
    if (tier === 0) {
      P.box(0, 0, 0, 12, 18, 11, R.wood, { paint: function (f, u, v) { if (f === 'right' && u > 8 && (v === 3 || v === 7)) return C.wood1; if (f === 'right' && u === 11 && v === 5) return C.amb3; return null; } });
      P.box(-1, -1, 11, 14, 20, 2, R.wood);
      P.box(2, 2, 13, 6, 4, 3, R.blue); P.box(2, 2, 16, 6, 4, 1, R.red);
    } else if (tier === 1) {
      P.box(0, 0, 0, 9, 10, 15, WHITE, { paint: function (f, u, v) { return f === 'right' && v > 4 && v < 12 && u > 1 && u < 8 ? TL.t2 : null; } });
      P.box(-1, -1, 15, 11, 12, 2, WHITE);
    } else {
      P.box(0, 0, 0, 10, 12, 16, R.darkwood, { paint: function (f, u, v) { if (f === 'right' && v > 6 && v < 13 && u > 2 && u < 9) return v === 9 ? C.amb3 : C.amb2; return null; } });
      P.box(-1, -1, 16, 12, 14, 2, R.wood);
    }
    return P.sprite();
  }
  function stageSpr() {
    var P = new ISO.Painter(260);
    P.box(0, 0, 0, 24, RD, 6, R.wood, { paint: function (f, u, v) { if (f === 'top') return (u % 6 === 0) ? C.wood2 : null; if (f === 'right' && v === 4) return C.wood4; return null; } });
    return P.sprite();
  }
  function cabinetSpr(len, tier) {
    var P = new ISO.Painter(PS(len, 8, 20));
    var ramp = tier === 1 ? WHITE : R.wood;
    P.box(0, 0, 0, len, 8, 10, ramp, { paint: function (f, u, v) { if (f === 'left') { if (u % 12 === 0) return ramp.right; if (v === 6 && u % 12 === 6) return C.slate3; } return null; } });
    for (var i = 0; i < len - 8; i += 9) {
      var c = [R.blue, R.red, R.green, R.amber, R.plum][(i / 9) % 5];
      if ((i / 9) % 3 === 1) P.box(i + 2, 2, 10, 3, 3, 4, c); else P.box(i + 2, 1, 10, 5, 5, 2 + (i % 3), c);
    }
    return P.sprite();
  }
  function potSpr(big) {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 6, 6, 6, R.cream, { paint: function (f, u, v) { return f !== 'top' && v === 4 ? C.amb1 : null; } });
    var s = ISO.grid(big ? ['...k..k....', '..kGk.kGk..', '.kgGkkGgk..', 'k.kgGGgk.k.', 'kGk.kgGk.kG', 'kgGkkGgGkGk', '.kgGgGHgGk.', '..kgGgGgk..', '...kkkkk...'] : ['.k.k..k.', 'kgkgkkgk', 'kGgHggGk', '.kgGGgk.', '..kkkk..'], { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 7 - s.h + 2);
    return P.sprite();
  }

  /* ---------- 집 ---------- */
  function homeFloor(tier) {
    return function (f, u, v) {
      if (f !== 'top') { if (v === 5) return C.slate4; if (u % 16 === 0) return f === 'left' ? C.slate2 : C.slate1; return null; }
      var X = u - 4, Y = v - 4;
      if (X < 0 || Y < 0) return C.slate4;
      if (X >= 72 && Y >= 46 && Y < 70) return (((X >> 2) + (Y >> 2)) & 1) ? C.slate5 : C.slate6;  // 현관
      if (X === 71 && Y >= 46 && Y < 70) return C.slate3;
      if (tier === 0) {
        if (X > 28 && X < 64 && Y > 24 && Y < 46) { var r = (Y + X) % 6; return r < 2 ? C.pink : r < 4 ? C.cream : C.white; } // 둥근 깔개 대신 줄무늬 깔개
        if (X % 8 === 0) return C.wood3;
        var h = hash(X, Y); if (h < 0.01) return C.wood2;
        return ((X >> 3) % 3 === 1) ? C.wood3 : C.wood4;
      }
      if (tier === 1) { if ((X & 7) === 0 || (Y & 7) === 0) return C.slate3; return (((X >> 3) * 3 + (Y >> 3)) % 4 === 0) ? C.slate3 : (((X >> 3) + (Y >> 3)) & 1 ? C.slate4 : C.slate5); }
      var hb = ((X >> 2) + (Y >> 3)) & 1;                                                // 헤링본 비슷한 나무
      if ((X + (hb ? 0 : 2)) % 4 === 0) return C.wood1;
      return hb ? C.wood2 : C.wood3;
    };
  }
  function homeDecals(side, tier, st) {
    var D = [], se = seasonName(), nt = !!DEF._night;
    var A = function (u, v, w, h, fn) { D.push({ u: u, v: v, w: w, h: h, fn: fn }); };
    if (side === 'R') {
      if (tier === 0) {
        A(24, 18, 26, 18, windowFn(se, nt, C.pink));
        A(56, 22, 9, 12, function (u, v, W, H) { // 작은 벽 달력
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
          if (v >= H - 3) return C.red2;
          if (v < H - 4 && u % 2 === 1 && v % 2 === 1) return (u + v) % 6 === 0 ? C.red1 : C.slate3;
          return C.white;
        });
        A(72, 30, 7, 7, clockFn);
      } else if (tier === 1) {
        A(6, 12, 80, 26, function (u, v, W, H) { // 큰 창과 도시
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1 || u % 20 === 0) return C.slate2;
          if (v === 1) return C.slate4;
          var bh = [10, 16, 8, 19, 13, 7, 15, 11][Math.floor(u / 10) % 8];
          if (v < bh && v > 1) return nt ? ((u % 3 === 1 && v % 3 === 1 && hash(u, v) < 0.6) ? C.amb3 : C.night1) : ((u % 3 === 1 && v % 3 === 1) ? C.blue3 : C.slate4);
          if (((u - v + 60) % 17 < 2)) return nt ? C.night2 : C.white;
          return nt ? C.night2 : (v > H - 8 ? C.blue3 : C.blue2);
        });
      } else {
        A(6, 20, 18, 16, function (u, v, W, H) { // 스튜디오 표지(글자 없는 그림)
          var dx = u - 6, dy = v - 8, d = dx * dx + dy * dy;
          if (d < 26) return d < 10 ? C.amb2 : TL.t1;
          if (u > 12 && u < 17 && v > 3 && v < 13) return (v % 3) ? C.night2 : C.white;
          return null;
        });
        A(28, 14, 30, 22, windowFn(se, nt, TL.t2));
        A(62, 16, 22, 20, function (u, v, W, H) { // 타공판
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1;
          if (u > 2 && u < 6 && v > 4 && v < 14) return C.red2;
          if (u > 8 && u < 12 && v > 8 && v < 16) return C.blue2;
          if (u > 14 && u < 19 && v > 3 && v < 8) return C.amb2;
          return ((u + v) % 3 === 0) ? C.sand1 : C.sand3;
        });
      }
    } else {
      if (tier === 0) {
        A(4, 30, 16, 4, function (u, v) { return v === 0 ? C.wood1 : (u % 4 === 1 ? [C.red1, C.blue1, C.amb2, C.leaf1][(u >> 2) % 4] : C.wood2); }); // 벽 선반의 책
        A(44, 32, 8, 6, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1; return C.blue3; }); // 거울
      } else if (tier === 1) {
        A(4, 16, 26, 16, function (u, v, W, H) { // 코르크 게시판
          if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1;
          if (u > 2 && u < 8 && v > 8 && v < 14) return C.white; if (u > 10 && u < 15 && v > 3 && v < 9) return C.amb3; if (u > 17 && u < 23 && v > 7 && v < 13) return C.pink;
          return hash(u, v) < 0.3 ? C.sand1 : C.sand2;
        });
      } else {
        A(0, 0, 40, HWH, function (u, v) { return (u % 10 === 0) ? C.plum : null; });
      }
    }
    return D;
  }
  function homeWallPaint(D, side, tier) {
    return function (face, u, v) {
      var inner = (side === 'L' && face === 'right') || (side === 'R' && face === 'left');
      if (!inner) return null;
      var U = side === 'R' ? u - 4 : u;
      for (var i = D.length - 1; i >= 0; i--) { var d = D[i]; if (U >= d.u && U < d.u + d.w && v >= d.v && v < d.v + d.h) { var c = d.fn(U - d.u, v - d.v, d.w, d.h); if (c) return c; } }
      if (tier === 0) {
        if (v < 2) return C.white; if (v === 2) return C.slate4;
        if (v > HWH - 3) return side === 'L' ? C.sand2 : C.sand3;
        if ((U + (v >> 2)) % 6 === 0 && v % 4 === 1) return side === 'L' ? C.pink : C.sand2;
        return side === 'L' ? C.sand3 : C.cream;
      }
      if (tier === 1) {
        if (v < 3) return C.slate2;
        if (v > HWH - 3) return C.slate4;
        if (side === 'L' && v > 12 && U > 34 && U % 18 === 0) return C.slate4;
        return side === 'L' ? C.slate5 : C.slate6;
      }
      if (v < 2) return C.wood1;
      if (side === 'L' && U < 40) return (U % 10 === 0) ? C.plum : C.lilac;
      return side === 'L' ? C.cream : C.white;
    };
  }
  function homeShell(tier, st) {
    var P = new ISO.Painter(420);
    P.box(-4, -4, GZ, HW + 8, HD + 8, -GZ, { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 }, { paint: homeFloor(tier), noHL: true });
    var WR = tier === 1 ? { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 } : tier === 2 ? WHITE : { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 };
    P.box(-4, -4, 0, HW + 8, 4, HWH, WR, { paint: homeWallPaint(homeDecals('R', tier, st), 'R', tier) });
    P.box(-4, 0, 0, 4, HD + 4, HWH, WR, { paint: homeWallPaint(homeDecals('L', tier, st), 'L', tier) });
    return P.sprite();
  }
  function bedSpr() {
    var P = new ISO.Painter(110);
    P.box(0, 0, 0, 22, 36, 5, R.wood);
    P.box(1, 1, 5, 20, 34, 3, PAPER);
    P.box(1, 13, 8, 20, 22, 2, R.blue, { paint: function (f, u, v) { if (f === 'top') return ((u + v) % 6 < 2) ? C.blue3 : (v === 0 ? C.blue3 : null); return null; } });
    P.box(4, 2, 8, 14, 7, 3, WHITE);
    P.box(-1, -1, 0, 24, 2, 12, R.wood);
    return P.sprite();
  }
  function homeDesk(tier) {
    var P = new ISO.Painter(110), top = tier === 0 ? R.wood : tier === 1 ? WHITE : R.darkwood, len = tier === 2 ? 28 : 24;
    [[0, 0], [len - 1, 0], [0, 11], [len - 1, 11]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 12, MET, { noHL: true }); });
    if (tier !== 1) P.box(len - 8, 1, 4, 7, 10, 8, top, { paint: function (f, u, v) { return f === 'left' && v === 4 && u > 1 && u < 5 ? C.slate3 : null; } });
    P.box(0, 0, 12, len, 12, 2, top);
    // 책상 위
    P.box(1, 1, 14, 3, 3, 1, R.dark); P.box(2, 2, 15, 1, 1, 6, R.dark, { noHL: true }); P.box(1, 3, 20, 4, 3, 2, R.amber); // 스탠드
    if (tier === 0) { P.box(len - 6, 1, 14, 5, 6, 4, PAPER, { paint: function (f, u, v) { return f === 'left' && v % 2 ? C.slate5 : null; } }); }
    else {
      P.box(8, 0, 14, 10, 2, 1, R.dark);
      P.box(8, 0, 15, 10, 1, 9, R.dark, { paint: function (f, u, v) { if (f === 'left' && u > 0 && u < 9 && v > 0 && v < 8) { if (v === 6 && u < 6) return C.mint; if (v === 4 && u < 8) return C.blue3; return (u + v) % 5 === 0 ? C.blue2 : C.blue1; } return null; } });
      if (tier === 2) P.box(19, 0, 15, 8, 1, 8, R.dark, { paint: function (f, u, v) { if (f === 'left' && u > 0 && u < 7 && v > 0 && v < 7) return v > 3 ? TL.t2 : C.amb3; return null; } });
      P.box(9, 4, 14, 8, 3, 1, MET);
    }
    return P.sprite();
  }
  function chairSpr(tier, back) {
    var P = new ISO.Painter(60), col = tier === 0 ? R.red : tier === 1 ? R.dark : TEAL;
    if (back) { P.box(0, 0, 6, 1, 1, 6, MET, { noHL: true }); P.box(-1, 0, 11, 9, 2, 7, col); }
    else { P.box(3, 3, 0, 2, 2, 6, MET, { noHL: true }); P.box(0, 0, 6, 8, 7, 2, col); }
    return P.sprite();
  }
  function laptopSpr(fancy, frame) {
    var P = new ISO.Painter(50), body = fancy ? MET : R.dark;
    P.box(0, 0, 0, 9, 6, 1, body, { paint: function (f, u, v) { return f === 'top' && v > 1 && v < 5 && u > 0 && u < 8 && (u + v) % 2 ? (fancy ? C.slate5 : C.slate2) : null; } });
    P.box(0, 0, 1, 9, 1, 7, body, { paint: function (f, u, v) {
      if (f !== 'left' || u < 1 || u > 7 || v < 1 || v > 5) return null;
      if (fancy) { if (v === 5) return C.white; if (v === 3 && u < 6) return frame ? C.amb3 : C.blue3; return (u + v) % 4 === 0 ? TL.t2 : C.blue2; }
      if (v === 4 && u === 2 + (frame || 0) * 2) return C.white;
      return (u + v) % 3 === 0 ? C.blue1 : C.night2;
    } });
    if (fancy) P.dot(4, 0, 8, C.white);
    return P.sprite();
  }
  /* 프린터: k = 종이가 나온 정도(0~4) */
  function printerSpr(tier, k) {
    var P = new ISO.Painter(90);
    if (tier === 0) {
      P.box(0, 0, 0, 12, 10, 9, WHITE, { paint: function (f, u, v) { if (f === 'left' && v === 6 && u > 1 && u < 10) return C.slate5; if (f === 'left' && v === 3 && u === 9) return C.slate3; return null; } });
      P.box(1, 1, 9, 10, 8, 5, R.dark, { paint: function (f, u, v) { if (f === 'top' && v < 3) return C.slate1; if (f === 'right' && v === 3 && u === 2) return C.mint; return null; } });
      P.box(2, 0, 14, 8, 2, 3, PAPER);
      if (k > 0) P.box(3, 8, 10, 6, Math.min(4, k + 1), 1, PAPER, { paint: function (f, u, v) { return f === 'top' && v === 1 && u > 0 && u < 5 ? C.slate4 : null; } });
    } else if (tier === 1) {
      P.box(0, 0, 0, 14, 11, 12, WHITE, { paint: function (f, u, v) { if (f === 'left' && (v === 4 || v === 8) && u > 1) return C.slate5; if (f === 'left' && v === 6 && u === 2) return C.slate3; return null; } });
      P.box(0, 0, 12, 14, 11, 4, R.slate, { paint: function (f, u, v) { if (f === 'top' && u > 8 && v < 4) return u === 10 && v === 1 ? C.mint : C.night2; return null; } });
      P.box(1, 1, 16, 10, 8, 1, MET);
      if (k > 0) P.box(3, 11, 9, 8, Math.min(5, k + 1), 1, PAPER);
    } else {
      P.box(0, 0, 0, 2, 2, 12, R.dark); P.box(14, 0, 0, 2, 2, 12, R.dark);
      P.box(-1, 0, 12, 18, 8, 6, R.dark, { paint: function (f, u, v) { if (f === 'left' && v === 2 && u > 1 && u < 16) return C.slate1; if (f === 'top' && u > 13 && v < 3) return C.mint; return null; } });
      if (k > 0) P.box(1, 8, 13, 14, Math.min(6, k + 2), 1, PAPER, { paint: function (f, u, v) { return f === 'top' && (u + v) % 5 === 0 ? [C.red2, C.blue2, C.amb2][(u >> 2) % 3] : null; } });
    }
    return P.sprite();
  }
  function fridgeSpr() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 14, 11, 20, WHITE, { paint: function (f, u, v) { if (f === 'left') { if (v === 13) return C.slate5; if (u === 11 && (v === 9 || v === 16)) return C.slate3; if (u === 4 && v === 17) return C.red2; if (u === 7 && v === 15) return C.amb2; if (u === 3 && v === 10) return C.leaf2; } return null; } });
    P.box(1, 1, 20, 12, 9, 6, R.dark, { paint: function (f, u, v) { if (f === 'left' && u > 1 && u < 8 && v > 0 && v < 5) return C.night1; if (f === 'left' && u === 10 && v === 3) return C.mint; return null; } });
    P.box(3, 3, 26, 4, 4, 3, R.red, { paint: function (f, u, v) { return f === 'top' ? C.red1 : null; } }); // 주전자
    return P.sprite();
  }
  function rackSpr(frame) {
    var P = new ISO.Painter(90);
    [[0, 0], [0, 5], [26, 0], [26, 5]].forEach(function (p) { P.box(p[0], p[1], 0, 1, 1, 18, MET, { noHL: true }); });
    P.box(0, 0, 18, 27, 1, 1, MET, { noHL: true }); P.box(0, 5, 18, 27, 1, 1, MET, { noHL: true });
    var sw = frame ? 1 : 0;
    // 수건, 티셔츠, 양말 세 켤레
    P.box(2, 0, 9, 7, 1, 9, R.red, { paint: function (f, u, v) { return f === 'top' ? null : ((v % 3 === 0) ? C.white : null); } });
    P.box(11, 5, 8, 8, 1, 10, R.blue, { paint: function (f, u, v) { return (v > 6 && (u < 2 || u > 5)) ? null : null; } });
    [[16, 0, R.amber], [19, 0, R.green], [22, 5, { hl: C.white, top: C.white, left: C.white, right: C.slate5, line: C.slate3 }], [24, 5, R.amber]].forEach(function (s, i) {
      var dz = (i + sw) % 2;
      P.box(s[0], s[1], 13 - dz, 1, 1, 5, s[2], { noHL: true });
      P.box(s[0], s[1], 13 - dz, 2, 1, 1, s[2], { noHL: true });
    });
    return P.sprite();
  }
  function kitPileSpr(n) {
    var P = new ISO.Painter(90);
    var tape = [C.red2, C.blue2, C.leaf2, C.amb2];
    var put = function (x, y, z, w, d, h, i) {
      P.box(x, y, z, w, d, h, BOX, { paint: function (f, u, v) {
        if (f === 'top' && u === (w >> 1)) return C.sand1;
        if (f === 'left' && v === h - 3 && u > 1 && u < 5) return tape[i % 4];
        if (f === 'left' && v === h - 4 && u > 1 && u < 5) return C.white;
        return null;
      } });
    };
    put(0, 0, 0, 14, 10, 8, 0); put(1, 11, 0, 13, 10, 7, 1);
    if (n > 1) put(1, 1, 8, 12, 9, 7, 2);
    if (n > 2) put(2, 12, 7, 11, 8, 6, 3);
    if (n > 3) { // 위에 뚜껑 열린 상자와 블록
      P.box(2, 2, 15, 10, 7, 4, BOX, { noTop: true });
      P.box(3, 3, 16, 8, 5, 1, R.dark, { noLine: true, noHL: true });
      P.box(4, 3, 17, 2, 2, 3, R.red); P.box(7, 4, 17, 2, 2, 4, R.blue); P.box(5, 6, 17, 2, 2, 2, R.amber);
    }
    return P.sprite();
  }
  function carrierSpr(fancy) {
    var P = new ISO.Painter(60);
    if (fancy) {
      P.box(0, 0, 0, 8, 6, 14, TEAL, { paint: function (f, u, v) { if (f !== 'top' && (u === 2 || u === 5) && v > 1 && v < 13) return TL.t0; return null; } });
      P.box(2, 2, 14, 1, 1, 4, MET, { noHL: true }); P.box(5, 2, 14, 1, 1, 4, MET, { noHL: true }); P.box(2, 2, 18, 4, 1, 1, MET, { noHL: true });
      P.box(0, 5, -1, 1, 1, 1, R.dark); P.box(7, 5, -1, 1, 1, 1, R.dark);
    } else {
      P.box(0, 0, 0, 7, 5, 11, R.plum, { paint: function (f, u, v) { if (f === 'left' && v === 6) return C.lilac; if (f === 'left' && u === 3 && v > 1 && v < 5) return C.amb2; return null; } });
      P.box(3, 2, 11, 1, 1, 3, R.dark, { noHL: true });
    }
    return P.sprite();
  }
  function cartSpr(axis) {
    var P = new ISO.Painter(60);
    if (axis === 'X') {
      P.box(0, 0, 2, 10, 7, 1, MET);
      P.box(1, 0, 3, 8, 7, 6, BOX, { paint: function (f, u, v) { return f === 'left' && v === 3 && u > 2 && u < 6 ? C.red2 : null; } });
      P.box(2, 1, 9, 6, 5, 3, R.blue);
      P.box(-1, 3, 2, 1, 1, 12, MET, { noHL: true });
      P.box(0, 0, 0, 2, 1, 2, R.dark); P.box(8, 0, 0, 2, 1, 2, R.dark); P.box(0, 6, 0, 2, 1, 2, R.dark); P.box(8, 6, 0, 2, 1, 2, R.dark);
    } else {
      P.box(0, 0, 2, 7, 10, 1, MET);
      P.box(0, 1, 3, 7, 8, 6, BOX, { paint: function (f, u, v) { return f === 'right' && v === 3 && u > 2 && u < 6 ? C.red2 : null; } });
      P.box(1, 2, 9, 5, 6, 3, R.blue);
      P.box(3, -1, 2, 1, 1, 12, MET, { noHL: true });
      P.box(0, 0, 0, 1, 2, 2, R.dark); P.box(6, 0, 0, 1, 2, 2, R.dark); P.box(0, 8, 0, 1, 2, 2, R.dark); P.box(6, 8, 0, 1, 2, 2, R.dark);
    }
    return P.sprite();
  }
  function lockerSpr() {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 16, 10, 28, MET, { paint: function (f, u, v) { if (f === 'left') { if (u === 8) return C.slate3; if (v === 14) return C.slate3; if ((u === 6 || u === 10) && (v === 8 || v === 21)) return C.slate2; if (u === 3 && v === 24) return C.amb2; } return null; } });
    P.box(2, 1, 28, 11, 8, 6, BOX, { paint: function (f, u, v) { return f === 'left' && v === 3 && u > 3 && u < 7 ? C.leaf2 : null; } });
    return P.sprite();
  }
  function waterSpr() {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 8, 8, 16, WHITE, { paint: function (f, u, v) { if (f === 'right' && v === 10 && (u === 2 || u === 5)) return u === 2 ? C.red2 : C.blue2; if (f === 'right' && v > 4 && v < 8 && u > 1 && u < 7) return C.slate4; return null; } });
    P.box(1, 1, 16, 6, 6, 7, R.blue, { paint: function (f, u, v) { return f !== 'top' && (v + u) % 4 === 0 ? C.blue3 : null; } });
    return P.sprite();
  }
  function sharedTable() {
    var P = new ISO.Painter(120);
    [[0, 0], [35, 0], [0, 11], [35, 11]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 12, MET, { noHL: true }); });
    P.box(0, 0, 12, 36, 12, 2, WHITE);
    P.box(14, 1, 14, 10, 1, 8, R.dark, { paint: function (f, u, v) { return f === 'left' && v === 4 && u === 5 ? C.slate3 : null; } }); // 맞은편 모니터 뒤
    P.box(17, 1, 14, 4, 3, 1, R.dark);
    P.box(3, 6, 14, 7, 5, 1, MET); P.box(3, 5, 15, 7, 1, 5, MET, { paint: function (f, u, v) { return f === 'left' ? C.slate4 : null; } });
    P.box(28, 5, 14, 2, 2, 3, WHITE, { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.amb2 : null; } });
    P.box(30, 2, 14, 4, 6, 1, PAPER);
    return P.sprite();
  }
  function coatRack() {
    var P = new ISO.Painter(60);
    P.box(-2, -2, 0, 5, 5, 1, R.dark); P.box(0, 0, 1, 1, 1, 28, R.wood, { noHL: true });
    P.box(-1, 0, 16, 2, 4, 12, R.amber, { paint: function (f, u, v) { return f === 'right' && v === 10 ? C.amb1 : null; } });
    P.box(1, -1, 10, 3, 2, 8, R.plum);
    return P.sprite();
  }
  function kitShelf(len, axis) {
    var P = new ISO.Painter(PS(len, 10, 40)), bins = [C.red2, C.blue2, C.amb2, C.leaf2, C.lilac, TL.t2];
    var w = axis === 'Y' ? 9 : len, d = axis === 'Y' ? len : 9;
    P.box(0, 0, 0, w, d, 30, MET, { paint: function (f, u, v) {
      var front = axis === 'Y' ? f === 'right' : f === 'left';
      if (!front) return null;
      var sh = v % 10; if (sh === 0 || sh === 9) return C.slate3;
      if (u === 0 || u === len - 1) return C.slate3;
      var bi = Math.floor(u / 6) + Math.floor(v / 10) * 3;
      if (u % 6 === 0) return C.slate2;
      if (sh > 6) return C.slate2;
      if (sh === 4 && u % 6 === 3) return C.white;
      return bins[bi % bins.length];
    } });
    return P.sprite();
  }
  function workTable() {
    var P = new ISO.Painter(110);
    [[0, 0], [31, 0], [0, 13], [31, 13]].forEach(function (l) { P.box(l[0], l[1], 0, 2, 2, 11, R.dark); });
    P.box(0, 0, 11, 33, 15, 2, R.wood);
    P.box(3, 3, 13, 7, 6, 3, R.blue); P.box(4, 4, 16, 2, 2, 2, R.red); P.box(12, 4, 13, 5, 5, 1, R.dark, { paint: function (f, u, v) { return f === 'top' ? ((u + v) % 2 ? C.mint : C.slate2) : null; } });
    P.box(20, 2, 13, 4, 4, 4, R.amber); P.box(26, 8, 13, 5, 4, 2, R.green); P.box(14, 10, 13, 6, 3, 1, PAPER);
    return P.sprite();
  }
  function tripodSpr() {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 1, 1, 16, R.dark, { noHL: true }); P.box(-3, 2, 0, 1, 1, 12, R.dark, { noHL: true }); P.box(3, 2, 0, 1, 1, 12, R.dark, { noHL: true });
    P.box(-2, -1, 16, 5, 4, 4, R.dark, { paint: function (f, u, v) { return f === 'right' && u > 0 && u < 3 && v > 0 && v < 3 ? C.blue2 : null; } });
    P.dot(2, 2, 19, C.red2);
    return P.sprite();
  }
  function shoeMat() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 10, 14, 1, R.green, { paint: function (f, u, v) { return f === 'top' && (u + v) % 3 === 0 ? C.leaf1 : null; } });
    P.box(2, 2, 1, 2, 4, 2, R.dark); P.box(5, 3, 1, 2, 4, 2, R.dark);  // 낡은 운동화 한 켤레
    return P.sprite();
  }

  /* ---------- 산 물건(DECO) ---------- */
  var DECO = {
    cart: { slot: 'home_door' }, laptop: { slot: 'home_desk' }, beam: { slot: 'class_table' }, kit: { slot: 'class_side' },
    mic: { slot: 'class_front' }, planner: { slot: 'home_wall' }, mug: { slot: 'home_desk' }, plant: { slot: 'home_desk' },
    shoes: { slot: 'home_door' }, sticker: { slot: 'home_wall' }, carrier: { slot: 'home_floor' }, lightstand: { slot: 'home_side' }
  };
  function beamSpr(on) {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 7, 6, 4, WHITE, { paint: function (f, u, v) { if (f === 'right' && u > 1 && u < 4 && v > 0 && v < 3) return on ? C.amb3 : C.slate2; if (f === 'top' && u > 4) return C.slate4; return null; } });
    return P.sprite();
  }
  function kitCart() {
    var P = new ISO.Painter(80);
    [[0, 0], [9, 0], [0, 13], [9, 13]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 2, R.dark); });
    P.box(0, 0, 2, 10, 14, 1, MET); P.box(0, 0, 9, 10, 14, 1, MET);
    [[0, 0], [9, 0], [0, 13], [9, 13]].forEach(function (l) { P.box(l[0], l[1], 2, 1, 1, 8, MET, { noHL: true }); });
    var cs = [R.red, R.blue, R.amber, R.green];
    for (var i = 0; i < 4; i++) P.box(1 + (i % 2) * 4, 1 + Math.floor(i / 2) * 6, 10, 4, 5, 3 + (i % 2), cs[i], { paint: function (f, u, v) { return f === 'left' && v === 1 && u === 1 ? C.white : null; } });
    for (var j = 0; j < 3; j++) P.box(1 + j * 3, 2, 3, 3, 10, 4, cs[(j + 1) % 4]);
    return P.sprite();
  }
  function micSpr() {
    var P = new ISO.Painter(60);
    P.box(-2, -2, 0, 5, 5, 1, R.dark); P.box(0, 0, 1, 1, 1, 18, MET, { noHL: true });
    P.box(-1, 0, 19, 2, 3, 3, R.dark, { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.slate3 : null; } });
    P.box(-1, -1, 19, 1, 1, 1, R.red);
    return P.sprite();
  }
  function mugSpr(frame) {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 3, 3, 5, TEAL, { paint: function (f, u, v) { return f !== 'top' && v === 3 ? C.white : null; } });
    P.box(0, 0, 5, 3, 3, 1, MET);
    if (frame !== undefined) { P.dot(1 + frame, 1, 8, C.white); P.dot(1, 1 + frame, 10, C.slate6); }
    return P.sprite();
  }
  function plantSpr(size) {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 4, 4, 4, R.amber, { paint: function (f, u, v) { return f !== 'top' && v === 3 ? C.amb3 : null; } });
    var rows = size > 1 ? ['.k.k.k.', 'kGkgkGk', 'kgGHGgk', '.kGgGk.', 'kgGkGgk', '.kgGgk.', '..kgk..'] : size > 0 ? ['.k.k.', 'kGkGk', 'kgHgk', '.kgk.'] : ['.k.', 'kGk', '.k.'];
    var s = ISO.grid(rows, { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 5 - s.h + 1);
    return P.sprite();
  }
  function shoesSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 2, 5, 2, R.amber, { paint: function (f, u, v) { return f === 'top' && v < 2 ? C.amb3 : null; } });
    P.box(3, 1, 0, 2, 5, 2, R.amber, { paint: function (f, u, v) { return f === 'top' && v < 2 ? C.amb3 : null; } });
    return P.sprite();
  }
  function lightSpr(nt) {
    var P = new ISO.Painter(70);
    P.box(-3, 0, 0, 1, 1, 1, R.dark); P.box(3, 0, 0, 1, 1, 1, R.dark); P.box(0, 3, 0, 1, 1, 1, R.dark);
    P.box(0, 0, 1, 1, 1, 22, R.dark, { noHL: true });
    P.box(-3, -2, 22, 7, 4, 7, R.dark, { paint: function (f, u, v) { if (f === 'right' || f === 'left') { if (u > 0 && v > 0 && v < 6 && (f === 'left' ? u < 6 : u < 3)) return C.white; } return null; } });
    return P.sprite();
  }
  function plannerFn(u, v, W, H) { // 벽 일정표: 칸마다 색 자석
    if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
    if (v >= H - 3) return TL.t1;
    if (u % 3 === 0 || v % 3 === 0) return C.slate5;
    var h = hash(u >> 1, v >> 1);
    if (h < 0.35) return [C.red2, C.amb2, C.blue2, C.leaf2, C.pink][Math.floor(h * 14) % 5];
    return C.white;
  }
  function stickerFn(u, v, W, H) { // 강의 평가 스티커판
    if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1;
    if (v >= H - 3) return C.amb2;
    var cu = (u - 1) % 3, cv = (v - 1) % 3;
    if (cu < 2 && cv < 2) { var i = ((u - 1) / 3 | 0) + ((v - 1) / 3 | 0) * 5; return i % 4 === 3 ? C.slate5 : [C.amb3, C.pink, C.leaf3][i % 3]; }
    return C.cream;
  }

  /* ---------- 자리(SPOT) ---------- */
  var SP = {
    home_desk: { X: 38, Y: HY + 17, Z: 5, pose: 'sit', flip: true },
    home_print: { X: 59, Y: HY + 16, pose: 'back0', flip: true },
    home_box: { X: 25, Y: HY + 56, pose: 'back0', flip: false },
    home_rest: { X: 12, Y: HY + 24, Z: 7, pose: 'sitf', flip: false },
    home_door: { X: 80, Y: HY + 58, pose: 'front0', flip: false },
    road: { X: STOPX + 30, Y: WALK_A, pose: 'front0', flip: true },
    booth: { X: 58, Y: 100, pose: 'front0', flip: true },
    class_front: { X: 16, Y: 44, pose: 'front0', flip: false },
    class_side: { X: 70, Y: 31, pose: 'front0', flip: true },
    class_door: { X: 94, Y: RD - 6, pose: 'back0', flip: false },
    door: { X: 94, Y: RD - 6, pose: 'back0', flip: false }
  };
  var WP = { hin: { X: 80, Y: HY + 58 }, hout: { X: 100, Y: HY + 58 }, cin: { X: 94, Y: RD - 6 }, cout: { X: 94, Y: WALK_A } };
  var CLASS_SPOTS = [
    { front: [16, 44, 0], side: [70, 31], table: [4, 66] },
    { front: [17, 44, 0], side: [52, 43], table: [5, 62] },
    { front: [13, 44, 6], side: [52, 45], table: [6, 58] }
  ];
  function setTierSpots(tier) {
    var c = CLASS_SPOTS[tier];
    SP.class_front.X = c.front[0]; SP.class_front.Y = c.front[1]; SP.class_front.Z = c.front[2];
    SP.class_side.X = c.side[0]; SP.class_side.Y = c.side[1];
  }
  var SEATS = [
    [[34, 12], [34, 40], [34, 68], [64, 12], [64, 40], [64, 68]].map(function (d) { return { dx: d[0], dy: d[1], kind: 0, sx: d[0] + 13, sy: d[1] + 6 }; }),
    [], []
  ];
  [[34, 8], [34, 52], [64, 8], [64, 52]].forEach(function (d) { SEATS[1].push({ dx: d[0], dy: d[1], kind: 1, sx: d[0] + 13, sy: d[1] + 6, t: 1 }); SEATS[1].push({ dx: d[0], dy: d[1], kind: 1, sx: d[0] + 13, sy: d[1] + 19 }); });
  [[32, 6], [32, 52], [54, 6], [54, 52], [76, 6], [76, 52]].forEach(function (d) { SEATS[2].push({ dx: d[0], dy: d[1], kind: 2, sx: d[0] + 13, sy: d[1] + 7, t: 1 }); SEATS[2].push({ dx: d[0], dy: d[1], kind: 2, sx: d[0] + 13, sy: d[1] + 21 }); });

  /* ---------- 물건 목록 ---------- */
  function objects(st) {
    st = st || {};
    var o = [], tier = tierOf(st), crowd = crowdOf(st), dress = DEF._dress, se = seasonName(), nt = !!DEF._night;
    setTierSpots(tier);
    DEF._tier = tier;
    var show = function (k) { return st[k] !== false && st[k] !== 0; };
    var dk = (dress || '') + '|' + se + '|' + (nt ? 1 : 0);
    o.push({ id: 'room', spr: once('class' + tier + crowd + dk, function () { return classShell(tier, crowd, st); }), X: 0, Y: 0, key: -999, quiet: true });
    o.push({ id: 'home', spr: once('home' + tier + se + (nt ? 1 : 0), function () { return homeShell(tier, st); }), X: 0, Y: HY, key: 10000 - 999, quiet: true });
    outside(o);
    var A = function (id, spr, X, Y, Z, key, extra) { var it = { id: id, spr: spr, X: X, Y: Y, Z: Z || 0, key: key, quiet: !st.fresh }; if (extra) Object.assign(it, extra); o.push(it); return it; };
    var K = function (X, Y, add) { return band(Y) + X + Y + (add || 0); };
    /* 강의실 */
    var ct = CLASS_SPOTS[tier].table;
    if (tier === 2) A('stage', once('stage', stageSpr), 0, 0, 0, K(0, 0, 10), { quiet: true });
    if (tier === 0) A('cab', once('cab0', function () { return cabinetSpr(60, 0); }), 20, 0, 0, K(20, 0, 30), { quiet: true });
    if (tier === 1) A('cab', once('cab1', function () { return cabinetSpr(40, 1); }), 40, 0, 0, K(40, 0, 25), { quiet: true });
    if (show('screen')) A('tdesk', once('tdesk' + tier, function () { return tDesk(tier); }), ct[0], ct[1], tier === 2 ? 6 : 0, K(ct[0], ct[1], 14));
    if (show('desks')) SEATS[tier].forEach(function (s, i) {
      if (s.t !== 0 && (s.kind === 0 || s.t)) A('desk' + i, once('desk' + s.kind, function () { return deskSpr(s.kind); }), s.dx, s.dy, 0, K(s.dx, s.dy, s.kind === 0 ? 11 : 18), { shadow: [9, 3, 2, 0] });
      A('stuff' + i, once('stuff' + crowd + (i % 6), function () { return deskStuff(crowd, i); }), s.dx + 1, s.sy - 6, s.kind === 2 ? 12 : 12, K(s.dx, s.sy, 6), { quiet: true });
      var cl = tier === 2 ? R.red : tier === 1 ? R.blue : [R.amber, R.blue, R.green, R.red][i % 4];
      A('seat' + i, once('seat' + tier + (i % 4), function () { return seatSpr(cl, false); }), s.sx - 3, s.sy - 4, 0, K(s.sx - 3, s.sy - 4, 7), { quiet: true });
      A('back' + i, once('back' + tier + (i % 4), function () { return seatSpr(cl, true); }), s.sx + 4, s.sy - 4, 0, K(s.sx + 4, s.sy - 4, 12), { quiet: true });
    });
    A('cpot', once('cpot', function () { return potSpr(true); }), 96, 2, 0, K(96, 2, 6), { quiet: true, shadow: [5, 2] });
    if (tier === 2) { A('spot1', once('pot2', function () { return potSpr(false); }), 4, 2, 6, K(4, 2, 4), { quiet: true }); A('spot2', once('pot2', function () { return potSpr(false); }), 4, 80, 6, K(4, 80, 4), { quiet: true }); }
    // 강의실 산 물건
    if (hasDeco(st, 'beam')) A('d_beam', null, ct[0] + 3, ct[1] + 4, (tier === 2 ? 6 : 0) + (tier === 0 ? 13 : tier === 1 ? 17 : 18), K(ct[0], ct[1], 15), { sprite: function (now, host) { var h = host.hero; return once('beam' + (h && inClass(h) ? 1 : 0), function () { return beamSpr(!!(h && inClass(h))); }); } });
    if (hasDeco(st, 'kit')) A('d_kit', once('kitcart', kitCart), 86, 4, 0, K(86, 4, 12), { shadow: [8, 3, 0, 0] });
    if (hasDeco(st, 'mic')) A('d_mic', once('mic', micSpr), SP.class_front.X + 6, SP.class_front.Y - 14, SP.class_front.Z || 0, K(SP.class_front.X + 6, SP.class_front.Y - 14, 2), { shadow: [3, 1] });
    /* 집 */
    var hy = HY;
    if (tier === 0) {
      A('bed', once('bed', bedSpr), 0, hy + 2, 0, K(0, hy + 2, 28), { quiet: true });
      if (show('fridge')) A('fridge', once('fridge', fridgeSpr), 70, hy, 0, K(70, hy, 13), { quiet: true });
      A('rack', null, 34, hy + 44, 0, K(34, hy + 44, 14), { quiet: true, sprite: function (now) { return once('rack' + (Math.floor(now / 700) % 2), function () { return rackSpr(Math.floor(now / 700) % 2); }); }, shadow: [12, 3, 2, 2] });
    } else if (tier === 1) {
      A('water', once('water', waterSpr), 2, hy + 4, 0, K(2, hy + 4, 8), { quiet: true, shadow: [4, 2] });
      A('bigpot', once('bigpot', function () { return potSpr(true); }), 4, hy + 22, 0, K(4, hy + 22, 4), { quiet: true, shadow: [5, 2] });
      A('locker', once('locker', lockerSpr), 70, hy, 0, K(70, hy, 13), { quiet: true });
      A('shared', once('shared', sharedTable), 28, hy + 30, 0, K(28, hy + 30, 24), { quiet: true, shadow: [18, 4, 0, 2] });
      A('coat', once('coat', coatRack), 84, hy + 38, 0, K(84, hy + 38, 2), { quiet: true });
    } else {
      A('shelfL', once('shelfL', function () { return kitShelf(34, 'Y'); }), 0, hy + 4, 0, K(0, hy + 4, 20), { quiet: true });
      A('shelfR', once('shelfR', function () { return kitShelf(18, 'X'); }), 68, hy, 0, K(68, hy, 13), { quiet: true });
      A('work', once('work', workTable), 30, hy + 30, 0, K(30, hy + 30, 24), { quiet: true, shadow: [18, 5, 0, 2] });
      A('tripod', once('tripod', tripodSpr), 20, hy + 68, 0, K(20, hy + 68, 2), { quiet: true });
    }
    if (show('desk')) {
      A('hdesk', once('hdesk' + tier, function () { return homeDesk(tier); }), tier === 2 ? 22 : 26, hy, 0, K(26, hy, 18), { quiet: true });
      A('chair', once('chair' + tier, function () { return chairSpr(tier, false); }), 34, hy + 13, 0, K(34, hy + 13, 7), { quiet: true });
      A('chairB', once('chairB' + tier, function () { return chairSpr(tier, true); }), 34, hy + 20, 0, K(34, hy + 20, 6), { quiet: true });
      var lap = hasDeco(st, 'laptop');
      if (tier === 0 || lap) A('laptop', null, tier === 0 ? 35 : 42, hy + 2, 14, K(36, hy + 2, 12), { sprite: function (now, host) { var h = host.hero, on = h && h._at === 'home_desk' ? Math.floor(now / 260) % 3 : 0; return once('lap' + (lap ? 1 : 0) + on, function () { return laptopSpr(lap, on); }); } });
    }
    if (show('print')) A('printer', null, 52, hy, tier === 0 ? 0 : 0, K(52, hy, 13), { sprite: function (now, host) {
      var t = now - (host._printT || -1e9), k = t < 0 ? 0 : t < 2600 ? 1 + Math.floor(t / 520) : 0;
      if (k > 4) k = 4; if (!k && host._printed) k = 1;
      return once('prn' + tier + k, function () { return printerSpr(tier, k); });
    } });
    if (show('kit')) A('kits', once('kits' + tier, function () { return kitPileSpr(tier === 2 ? 2 : tier === 1 ? 4 : 3 + ((st.stage || 0) >= 1 ? 1 : 0)); }), 2, hy + 44, 0, K(2, hy + 44, 18), { quiet: true });
    A('mat', once('mat', shoeMat), 75, hy + 50, 0, K(75, hy + 50, 1), { quiet: true });
    // 집 산 물건
    if (hasDeco(st, 'carrier')) A('d_carrier', once('carrierN', function () { return carrierSpr(true); }), 78, hy + 26, 0, K(78, hy + 26, 6), { shadow: [5, 2], sprite: function (now, host) { return carryHidden(host, 'carrier') ? null : once('carrierN', function () { return carrierSpr(true); }); } });
    else A('carrier', once('carrierO', function () { return carrierSpr(false); }), 78, hy + 26, 0, K(78, hy + 26, 6), { quiet: true, shadow: [4, 2] });
    if (hasDeco(st, 'cart')) A('d_cart', null, 74, hy + 62, 0, K(74, hy + 62, 6), { shadow: [6, 2], sprite: function (now, host) { return carryHidden(host, 'cart') ? null : once('cartX', function () { return cartSpr('X'); }); } });
    if (hasDeco(st, 'mug')) A('d_mug', null, 29, hy + 7, 14, K(29, hy + 7, 13), { sprite: function (now) { var f = Math.floor(now / 400) % 2; return once('mug' + f, function () { return mugSpr(f); }); } });
    if (hasDeco(st, 'plant')) { var ps = Math.min(2, Math.floor((st.stage || 0) / 3)); A('d_plant', once('plant' + ps, function () { return plantSpr(ps); }), tier === 2 ? 47 : 45, hy + 7, 14, K(46, hy + 7, 13)); }
    if (hasDeco(st, 'shoes')) A('d_shoes', once('shoes', shoesSpr), 82, hy + 54, 1, K(82, hy + 54, 3));
    if (hasDeco(st, 'lightstand')) A('d_light', once('lightst', function () { return lightSpr(); }), 66, hy + 26, 0, K(66, hy + 26, 3), { shadow: [4, 2] });
    var WI = function (id, side, u, v, w, h, fn) { var it = once('wi' + id + tier, function () { return ISO.wallItem(id, side, u, v, w, h, fn); }); o.push({ id: id, spr: it.spr, X: it.X, Y: it.Y + hy, Z: it.Z, key: 10000 - 990 + u * 0.01 }); };
    if (hasDeco(st, 'planner')) WI('d_planner', 'L', 42, 16, 20, 15, plannerFn);
    if (hasDeco(st, 'sticker')) WI('d_sticker', 'L', 4, 18, 16, 11, stickerFn);
    /* 행사 날 */
    if (dress) dressObjects(o, dress, tier, A, K);
    return o;
  }
  function carryHidden(host, what) { var h = host && host.hero; return !!(h && host._carry === what && host._follow && !host._follow.hidden); }

  /* 행사 날 물건 */
  function balloonSpr(frame, cols) {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 2, 2, 2, R.dark);
    cols.forEach(function (c, i) {
      var dx = (i - 1) * 3, z = 20 + (i === 1 ? 4 : 0) + ((frame + i) % 2);
      P.box(dx, 0, 2, 1, 1, z - 2, { hl: C.slate5, top: C.slate5, left: C.slate5, right: C.slate4, line: C.slate4 }, { noHL: true, noLine: true });
      P.box(dx - 1, -1, z, 3, 3, 4, c);
    });
    return P.sprite();
  }
  function boothSpr() {
    var P = new ISO.Painter(110);
    P.box(0, 0, 0, 30, 8, 10, TEAL, { paint: function (f, u, v) { if (f === 'left' && v < 8 && v > 1 && u % 10 > 2 && u % 10 < 8) return v === 4 ? C.amb3 : C.white; return null; } });
    P.box(0, 0, 10, 30, 8, 1, WHITE);
    for (var i = 0; i < 4; i++) P.box(3 + i * 6, 2, 11, 4, 3, 1 + (i % 2), i % 2 ? R.amber : PAPER);
    return P.sprite();
  }
  function boothBack() { // 부스 뒤 큰 판: 청록 바탕에 책·블록 그림(글자 없음)
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 1, 1, 34, R.dark, { noHL: true }); P.box(40, 0, 0, 1, 1, 34, R.dark, { noHL: true });
    P.box(1, 0, 8, 39, 1, 26, TEAL, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (v > 20 && v < 24 && u > 3 && u < 35 && (u % 4)) return C.white;
      var dx = u - 10, dy = v - 10; if (dx * dx + dy * dy < 30) return dx * dx + dy * dy < 12 ? C.amb3 : C.amb2;
      if (u > 18 && u < 34 && v > 5 && v < 16) { var c = ((u - 19) >> 2) + ((v - 6) >> 2) * 4; return (u - 19) % 4 === 3 || (v - 6) % 4 === 3 ? TL.t1 : [C.red2, C.blue3, C.leaf3, C.amb3, C.pink][c % 5]; }
      if (v === 2 || v === 3) return TL.t0;
      return null;
    } });
    return P.sprite();
  }
  function bannerStand(col) {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 1, 1, 30, R.dark, { noHL: true }); P.box(12, 0, 0, 1, 1, 30, R.dark, { noHL: true });
    P.box(1, 0, 10, 11, 1, 20, col, { paint: function (f, u, v) { if (f === 'left') { if (v > 14 && v < 18 && u > 1 && u < 10) return C.white; if (v > 4 && v < 12 && u > 2 && u < 9) return (u + v) % 3 ? C.amb3 : C.white; } return null; } });
    return P.sprite();
  }
  function wreathSpr(col) {
    var P = new ISO.Painter(70);
    P.box(-2, 0, 0, 1, 1, 14, R.wood, { noHL: true }); P.box(2, 0, 0, 1, 1, 14, R.wood, { noHL: true }); P.box(0, 3, 0, 1, 1, 14, R.wood, { noHL: true });
    var s = ISO.grid(['...kkkkk...', '..kpwpwpk..', '.kpwprpwpk.', 'kwprrrrrpwk', 'kpwrryrrwpk', 'kwprrrrrpwk', '.kpwprpwpk.', '..kpwpwpk..', '...kkgkk...', '....kgk....', '.....l.....', '.....l.....', '.....l.....'], { k: C.leaf0, p: C.pink, w: C.white, r: col, y: C.amb3, g: C.leaf1, l: C.white });
    P.b.blit(s, P.ox - (s.w >> 1), P.oy - 14 - s.h + 4);
    return P.sprite();
  }
  function plaqueSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 6, 3, 1, R.darkwood); P.box(1, 1, 1, 4, 1, 7, R.amber, { paint: function (f, u, v) { return f === 'left' && v > 1 && v < 5 && u > 0 && u < 3 ? C.cream : null; } });
    return P.sprite();
  }
  function tentSpr(se) {
    var P = new ISO.Painter(90);
    for (var i = 0; i < 8; i++) P.box(i, 0, 0, 20 - 2 * i, 14, 1 + (i === 7 ? 0 : 0), i % 2 ? R.amber : R.red, { noHL: true });
    var s = ISO.grid(['......kk......', '.....kaak.....', '....kaaaak....', '...kaaraaak...', '..kaaarraaak..', '.kaaaarrraaak.', 'kaaaaakkaaaaak', 'kkkkkkkkkkkkkk'], { k: C.amb0, a: se === 'winter' ? C.amb3 : C.amb2, r: C.night1 });
    var Q = new ISO.Painter(70); Q.b.blit(s, Q.ox - 7, Q.oy - s.h + 1);
    return Q.sprite();
  }
  function dressObjects(o, dress, tier, A, K) {
    if (dress === 'open') {
      A('x_tripod', once('tripod', tripodSpr), RW - 6, RD - 10, tier === 2 ? 0 : 0, K(RW - 6, RD - 10, 3), { shadow: [4, 2] });
      A('x_sign', once('bannerB', function () { return bannerStand(C.blue1); }), 104, 94, GZ, K(104, 94, 2), { shadow: [6, 2] });
    } else if (dress === 'expo') {
      A('x_back', once('boothBack', boothBack), 22, 92, GZ, K(22, 92, 1), {});
      A('x_booth', once('booth', boothSpr), 26, 95, GZ, K(26, 95, 18), { shadow: [16, 4, 0, 2] });
      A('x_banA', once('bannerT', function () { return bannerStand(TL.t1); }), 12, 93, GZ, K(12, 93, 1), {});
      A('x_banB', once('bannerA', function () { return bannerStand(C.amb1); }), 104, 94, GZ, K(104, 94, 2), {});
      A('x_ball', null, 70, 95, GZ, K(70, 95, 2), { sprite: function (now) { var f = Math.floor(now / 500) % 2; return outerCache('ball' + f, function () { return balloonSpr(f, [R.red, R.amber, TEAL]); }); } });
    } else if (dress === 'camp') {
      A('x_tent', outer('tent', tentSpr), 168, 38, GZ, K(168, 38, 16), { shadow: [14, 4] });
      A('x_tent2', outer('tent2', tentSpr), 214, 58, GZ, K(214, 58, 16), { shadow: [14, 4] });
    } else if (dress === 'award') {
      A('x_wreathA', once('wreathR', function () { return wreathSpr(C.red2); }), 84, 96, GZ, K(84, 96, 2), { shadow: [4, 2] });
      A('x_wreathB', once('wreathB', function () { return wreathSpr(C.amb2); }), 106, 95, GZ, K(106, 95, 2), { shadow: [4, 2] });
      var ct = CLASS_SPOTS[tier].table;
      A('x_banStage', once('bannerR', function () { return bannerStand(C.red1); }), 3, 16, tier === 2 ? 6 : 0, K(3, 16, 1), {});
      A('x_wreathC', once('wreathR', function () { return wreathSpr(C.red2); }), 6, 76, tier === 2 ? 6 : 0, K(6, 76, 2), {});
      A('x_plaque', once('plaque', plaqueSpr), ct[0] + 4, ct[1] + 3, (tier === 2 ? 6 : 0) + (tier === 0 ? 13 : tier === 1 ? 17 : 18), K(ct[0], ct[1], 16));
    }
  }
  function outerCache(k, fn) { var key = k + (DEF._night ? 'N' : 'D'); if (!SC[key]) { var s = fn(); SC[key] = DEF._night ? nightMap(s) : s; } return SC[key]; }

  function signature(st) { return JSON.stringify(st || {}) + '|' + seasonName() + (DEF._night ? 'N' : 'D') + (DEF._dress || ''); }

  /* ---------- 위에 그리기: 만국기, 꽃가루, 밤 불빛 ---------- */
  function flagLine(b, host, a, z0, now) {
    var cols = [C.red2, C.amb2, C.blue2, C.leaf2, C.white, C.pink], n = 0;
    for (var t = 0; t <= 1.0001; t += 0.02) {
      var X = a[0] + (a[2] - a[0]) * t, Y = a[1] + (a[3] - a[1]) * t, Z = z0 - Math.sin(t * Math.PI) * 7;
      var p = host.screen(Math.round(X), Math.round(Y), Math.round(Z));
      b.px(p.x, p.y, C.night1);
      if (n % 3 === 0 && t > 0.02 && t < 0.98) {
        var c = cols[(n / 3) % cols.length], sw = Math.floor(now / 300 + n) % 2;
        b.px(p.x, p.y + 1, c); b.px(p.x + 1, p.y + 1, c); b.px(p.x, p.y + 2, c); b.px(p.x + 1, p.y + 2 + sw, c); b.px(p.x, p.y + 3, c);
      }
      n++;
    }
  }
  function over(b, host, now) {
    var dress = DEF._dress;
    if (dress === 'camp') {
      flagLine(b, host, [0, 6, RW, 6], 46, now); flagLine(b, host, [0, 40, RW, 40], 44, now); flagLine(b, host, [0, 76, RW, 76], 42, now);
    }
    if (dress === 'award') {
      for (var i = 0; i < 26; i++) {
        var ph = hash(i, 7), X = 8 + Math.floor(hash(i, 3) * 90), Y = 6 + Math.floor(hash(i, 5) * 78);
        var Z = 46 - ((now / 30 + ph * 400) % 46);
        var p = host.screen(X + Math.round(Math.sin(now / 300 + i) * 2), Y, Math.round(Z));
        b.px(p.x, p.y, [C.red2, C.amb3, C.pink, C.blue3, C.leaf3][i % 5]);
      }
    }
    if (DEF._night) {
      LAMPS.forEach(function (l) { var p = host.screen(l[0], l[1] - 5 + 6, GZ + 34); b.px(p.x, p.y, C.amb3); b.px(p.x - 1, p.y + 1, C.amb3); b.px(p.x + 1, p.y + 1, C.white); });
    }
  }

  /* ---------- 화면에 놓기 ---------- */
  function panelRight(W, opt) {
    var sc = (opt && (opt.maxScale || opt.minScale)) || 2, css = W * sc;
    if (css < 720) return 0;
    var ui = css >= 2400 ? 2 : css >= 1600 ? 1.5 : 1;
    return Math.ceil(540 * ui / sc);
  }
  function tooSmall(W, H) { return W < (BB.x1 - BB.x0) + 8 || H < (BB.y1 - BB.y0) + 8; }
  function camFor(W, H, pt) {
    var cx = Math.round(W / 2 - (pt.X - pt.Y)), cy = Math.round(H * 0.62 - ((pt.X + pt.Y) / 2 + (pt.Z || 0) - 8));
    var a = W - 6 - BB.x1, bmax = 6 - BB.x0; cx = Math.max(Math.min(a, bmax), Math.min(Math.max(a, bmax), cx));
    var c = H - 6 - BB.y1, d = 6 - BB.y0; cy = Math.max(Math.min(c, d), Math.min(Math.max(c, d), cy));
    return { cx: cx, cy: cy };
  }
  function place(W, H, opt) {
    if (tooSmall(W, H)) return camFor(W, H, DEF._focusPt || SP.home_desk);
    var pr = panelRight(W, opt), bw = BB.x1 - BB.x0, bh = BB.y1 - BB.y0, free = W - pr, cx, cy;
    if (free >= bw + 12) cx = Math.round(pr + (free - bw) / 2 - BB.x0);
    else cx = W - 6 - BB.x1;
    if (cx + BB.x0 < pr) cy = H - 20 - BB.y1;
    else cy = Math.round((H - bh) / 2 - BB.y0 + Math.min(16, Math.max(0, (H - bh) / 5)));
    return { cx: cx, cy: cy };
  }
  /* 작은 화면: 주인공이 있는 쪽으로 시점이 천천히 옮겨 간다 */
  function follow(host) {
    if (!tooSmall(host.W, host.H)) { host._cam = null; return; }
    var h = host.hero; if (!h) return;
    DEF._focusPt = { X: h.X, Y: h.Y, Z: h.Z || 0 };
    var t = camFor(host.W, host.H, DEF._focusPt);
    var sx = host.cx + h.X - h.Y, sy = host.cy + (h.X + h.Y) / 2;
    var out = sx < host.W * 0.28 || sx > host.W * 0.72 || sy < host.H * 0.3 || sy > host.H * 0.86;
    if (!host._camMove && !out) return;
    var dx = t.cx - host.cx, dy = t.cy - host.cy;
    if (Math.abs(dx) <= 1 && Math.abs(dy) <= 1) { host._camMove = false; return; }
    host._camMove = true;
    var st = function (d) { return d === 0 ? 0 : (d > 0 ? 1 : -1) * Math.max(1, Math.round(Math.abs(d) / 9)); };
    host.cx += st(dx); host.cy += st(dy);
    host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy);
    host.viewGen = (host.viewGen || 0) + 1;
  }

  /* ---------- 사람 ---------- */
  var HERO = { hair: C.night2, Hair: C.night0, cloth: C.red2, Cloth: C.red1, pants: C.night2, Pants: C.night1 };
  var HF = ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhyHk..', '.khhHhhhhhhyyHk.', '.khHssshhsssHhk.', '.khHssssssssHhk.', '.khHsessssesHhk.', '.khHsessssesHhk.', '.khHrssmmssrHhk.', '.kHhkSssssSkhHk.', '..kk.kkkkkk.kk..'];
  var HB = ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhyHk..', '.khhHhhhhhhyyHk.', '.khhhhhhhhhhhHk.', '.khHhhhhhhhhHHk.', '.khHhhhhhhhhHHk.', '.kHHhhhhhhhHHHk.', '.kHHHhhhhhHHHHk.', '..kHHHSssHHHk...', '...kkkkkkkkkk...'];
  var HMAP = { k: C.night0, h: C.night2, H: C.night1, s: C.skin2, S: C.skin1, e: C.night0, r: C.pink, m: C.skin0, y: C.amb2 };
  var PC = {};
  function withHead(body, rows) {
    var h = ISO.grid(rows, HMAP), s = { w: body.w, h: body.h, d: new Uint32Array(body.d), ax: body.ax, ay: body.ay, cut: body.cut };
    for (var y = 0; y < 13 && y < s.h; y++) for (var x = 0; x < s.w; x++) s.d[y * s.w + x] = h.d[y * h.w + x] || 0;
    return s;
  }
  function sitCrop(spr) {
    var keep = (spr.cut || 13) + 8, w = spr.w, s = { w: w, h: keep + 1, d: new Uint32Array(w * (keep + 1)), ax: spr.ax, ay: keep, cut: spr.cut };
    s.d.set(spr.d.subarray(0, keep * w));
    var line = ISO.hex(C.night0);
    for (var x = 0; x < w; x++) if (s.d[(keep - 1) * w + x]) s.d[keep * w + x] = line;
    return s;
  }
  function raised(spr) {
    if (spr._up) return spr._up;
    var add = 6, w = spr.w, H = spr.h + add, s = { w: w, h: H, d: new Uint32Array(w * H), ax: spr.ax, ay: spr.ay + add, cut: (spr.cut || 13) + add };
    s.d.set(spr.d, add * w);
    var k = ISO.hex(C.night0), sk = ISO.hex(C.skin2), x0 = 14;
    for (var y = 0; y < add + 13; y++) { s.d[y * w + x0] = y < 3 ? sk : (y < add + 12 ? sk : s.d[y * w + x0]); if (y < add + 11) { if (!s.d[y * w + x0 + 1] || y < add) s.d[y * w + x0 + 1] = k; if (y < add) s.d[y * w + x0 - 1] = k; } }
    s.d[0 * w + x0] = k; s.d[1 * w + x0 - 1] = k; s.d[1 * w + x0] = sk; s.d[2 * w + x0] = sk;
    spr._up = s;
    return s;
  }
  function heroSpr(pose) {
    if (PC[pose]) return PC[pose];
    var s;
    if (pose === 'sit') s = sitCrop(withHead(PEOPLE.adult(HERO, 'back0'), HB));
    else if (pose === 'sitf') s = withHead(PEOPLE.adult(HERO, 'sit'), HF);
    else s = withHead(PEOPLE.adult(HERO, pose), pose.indexOf('back') === 0 || pose === 'write' ? HB : HF);
    return (PC[pose] = s);
  }
  var KIDLOOK = [[0, 0], [1, 1], [2, 2], [3, 3], [1, 4], [0, 5], [3, 1], [2, 0], [0, 3], [1, 2], [2, 5], [3, 4]];
  var ADLOOK = [
    { hair: C.wood1, Hair: C.wood0, cloth: C.blue2, Cloth: C.blue1 }, { hair: C.night2, Hair: C.night0, cloth: C.cream, Cloth: C.sand2 },
    { hair: C.slate2, Hair: C.slate1, cloth: C.leaf2, Cloth: C.leaf1 }, { hair: C.wood2, Hair: C.wood1, cloth: C.lilac, Cloth: C.plum },
    { hair: C.night2, Hair: C.night1, cloth: C.amb2, Cloth: C.amb1 }, { hair: C.wood1, Hair: C.wood0, cloth: C.slate4, Cloth: C.slate3 },
    { hair: C.slate4, Hair: C.slate3, cloth: C.pink, Cloth: C.red1 }, { hair: C.night1, Hair: C.night0, cloth: TL.t2, Cloth: TL.t1 }
  ];
  var MANAGER = { hair: C.night2, Hair: C.night0, cloth: C.night3, Cloth: C.night2, pants: C.night1, Pants: C.night0 };
  var SENIOR = { hair: C.slate4, Hair: C.slate3, cloth: C.plum, Cloth: C.night2, pants: C.slate2, Pants: C.slate1 };
  var MATE1 = { hair: C.wood2, Hair: C.wood1, cloth: C.leaf2, Cloth: C.leaf1, pants: C.slate3, Pants: C.slate2 };
  var MATE2 = { hair: C.night2, Hair: C.night0, cloth: TL.t2, Cloth: TL.t1, pants: C.night2, Pants: C.night1 };
  function inRect(X, Y, x0, y0, w, d) { return X >= x0 - 2 && X <= x0 + w + 2 && Y >= y0 - 2 && Y <= y0 + d + 2; }
  function regionOf(X, Y) { return inRect(X, Y, 0, HY, HW, HD) ? 'home' : inRect(X, Y, 0, 0, RW, RD) ? 'class' : 'out'; }
  function inClass(a) { return regionOf(a.X, a.Y) === 'class'; }
  function zAt(X, Y) {
    var r = regionOf(X, Y);
    if (r === 'class') return (DEF._tier === 2 && X < 24) ? 6 : 0;
    if (r === 'home') return 0;
    return GZ;
  }
  function bandKey() { this.key = band(this.Y) + this.X + this.Y + (this.keyBias === undefined ? 0.5 : this.keyBias); }
  function mk(o) {
    var w = new Walker(o);
    w.updKey = bandKey; if (o.Z !== undefined) w.Z = o.Z; w.updKey();
    return w;
  }
  /* 바깥에 있으면 밤색으로 */
  function nightLook(fn) { return function (pose, now) { var s = fn.call(this, pose, now); return DEF._night && regionOf(this.X, this.Y) === 'out' ? nightMap(s) : s; }; }
  function adultLook(o) { return nightLook(function (p) { return PEOPLE.adult(o, p === 'sit' ? 'sit' : p); }); }

  /* 길찾기: 집·강의실·바깥 사이는 문과 건널목을 지난다 */
  function route(a, X, Y) {
    var ra = regionOf(a.X, a.Y), rb = regionOf(X, Y), pts = [];
    if (ra === rb && ra !== 'out') return [[X, Y]];
    var sideOf = function (r, y) { return r === 'home' ? 'B' : r === 'class' ? 'A' : (y > 122 ? 'B' : 'A'); };
    var s0 = sideOf(ra, a.Y), s1 = sideOf(rb, Y), wy = function (s) { return s === 'B' ? WALK_B : WALK_A; };
    if (ra === 'home') { pts.push([WP.hin.X, WP.hin.Y], [WP.hout.X, WP.hout.Y], [WP.hout.X, WALK_B]); }
    else if (ra === 'class') { pts.push([WP.cin.X, WP.cin.Y], [WP.cout.X, WP.cout.Y]); }
    else pts.push([a.X, wy(s0)]);
    if (s0 !== s1) { pts.push([CWX, wy(s0)], [CWX, wy(s1)]); }
    if (rb === 'home') pts.push([WP.hout.X, WALK_B], [WP.hout.X, WP.hout.Y], [WP.hin.X, WP.hin.Y]);
    else if (rb === 'class') pts.push([WP.cout.X, WP.cout.Y], [WP.cin.X, WP.cin.Y]);
    else pts.push([X, wy(s1)]);
    pts.push([X, Y]);
    return pts;
  }
  function spotAt(X, Y) { for (var k in SP) if (Math.abs(SP[k].X - X) < 1 && Math.abs(SP[k].Y - Y) < 1 && k !== 'door') return k; return null; }
  function arrive(h, key) {
    var sp = SP[key]; if (!sp) return;
    h._at = key;
    h.pose = sp.pose; h.flip = sp.flip; if (sp.Z !== undefined) { h.Z = sp.Z; h._zLock = true; }
    h.updKey();
  }
  function routedGo(h, host) {
    var base = Walker.prototype.go;
    h.go = function (X, Y, cb, internal) {
      if (!internal) { h._ext = performance.now(); h._seq = null; h.speed = h._speed0; }
      h._at = null; h._zLock = false;
      var pts = route(h, X, Y), i = 0, me = this;
      h._trip = regionOf(h.X, h.Y) !== regionOf(X, Y);
      var next = function () {
        if (i >= pts.length) {
          h._trip = false;
          var k = spotAt(X, Y);
          if (cb) cb(h);
          if (k && !internal) arrive(h, k);
          return;
        }
        var p = pts[i++]; base.call(me, p[0], p[1], next);
      };
      next();
    };
  }

  DEF.populate = function (host, o) {
    o = o || {};
    host._popO = o;
    var st = host.state || {}, tier = tierOf(st), crowd = o.crowd || crowdOf(st), dress = DEF._dress;
    setTierSpots(tier); DEF._tier = tier;
    var keep = host.hero && host.actors && host.actors.indexOf(host.hero) >= 0 ? host.hero : null;
    host.actors = [];
    // 주인공
    var H = keep;
    if (!H) {
      var s0 = SP[o.at] || SP.home_desk;
      H = mk({ X: s0.X, Y: s0.Y, pose: s0.pose, speed: 0.034, look: function (p) { var s = heroSpr(p); return DEF._night && regionOf(this.X, this.Y) === 'out' ? nightMap(s) : s; } });
      H._speed0 = 0.034; H.role = 'hero'; H.autoZ = true;
      routedGo(H, host);
      arrive(H, o.at && SP[o.at] ? o.at : 'home_desk');
      H.after = function (b, p, now, hst) { heroAfter(b, p, now, hst, H); };
      H._plan = 0; H._until = performance.now() + 2500;
    }
    host.actors.push(H); host.hero = H; host.teacher = H;
    // 끄는 수레·캐리어
    var F = { X: H.X, Y: H.Y + 6, Z: H.Z, key: 0, hidden: true, follower: true, shadow: [4, 2],
      sprite: function () { var c = host._carry; if (c === 'cart') return nightIf(once('cart' + F.axis, function () { return cartSpr(F.axis); }), F); if (c === 'carrier') return nightIf(once('carrierN', function () { return carrierSpr(true); }), F); return null; },
      axis: 'Y', updKey: bandKey };
    F.updKey(); host.actors.push(F); host._follow = F; host._trail = [];
    // 수강생
    host.kids = [];
    var seats = SEATS[tier], n = Math.min(seats.length, o.students === undefined ? seats.length : o.students);
    var cap = dress === 'camp' ? 'y' : null;
    for (var i = 0; i < n; i++) (function (i) {
      var s = seats[i], look;
      if (crowd === 'adults') { var al = ADLOOK[i % ADLOOK.length]; look = function () { var sp = sitCrop(PEOPLE.adult(al, 'back0')); return this._raise > performance.now() ? raised(sp) : sp; }; }
      else { var kl = KIDLOOK[(i + tier) % KIDLOOK.length]; look = function () { var sp = PEOPLE.kid(kl[0], kl[1], 'sit', cap); return this._raise > performance.now() ? raised(sp) : sp; }; }
      var lk = look;
      if (crowd === 'adults') { var cache = {}; lk = function (p, now) { return look.call(this, p, now); }; }
      var k = mk({ X: s.sx, Y: s.sy, pose: 'sit', speed: 0.03, look: lk, Z: 4 });
      k.seat = i; k._raise = 0;
      if (i === 0) k.role = 'student';
      if (o.entering) { k.hidden = true; setTimeout(function () { k.hidden = false; }, 300 + i * 260); }
      k.bob = function (now) { return ((Math.floor(now / 260) + i * 7) % 23 === 0) ? -1 : 0; };
      host.actors.push(k); host.kids.push(k);
    })(i);
    // 담당자: 강의실 뒤(오른쪽)에 서서 본다
    var M = mk({ X: RW - 4, Y: RD - 22, pose: 'back0', speed: 0.028, look: adultLook(MANAGER) });
    M.role = 'manager'; M.flip = false; M.autoZ = true;
    M.after = function (b, p) { var c = M.flip ? -6 : 3; b.rect(p.x + c, p.y - 15, 4, 5, C.wood2); b.rect(p.x + c + 1, p.y - 14, 2, 3, C.white); b.px(p.x + c + 1, p.y - 16, C.slate3); };
    host.actors.push(M); host.manager = M;
    // 동료(공유 사무실 이웃 / 스튜디오 직원)
    if (tier >= 1) {
      var T = tier === 1 ? mk({ X: 46, Y: HY + 26, pose: 'sit', speed: 0.028, look: adultLook(MATE1), Z: 4 }) : mk({ X: 46, Y: HY + 50, pose: 'back0', speed: 0.028, look: adultLook(MATE2) });
      T.role = 'mate'; T.flip = tier === 2; if (tier === 2) T.autoZ = true;
      if (tier === 1) T.after = function (b, p) { b.px(p.x - 5, p.y - 21, C.night0); b.px(p.x + 4, p.y - 21, C.night0); b.rect(p.x - 4, p.y - 26, 8, 1, C.night1); }; // 헤드폰
      host.actors.push(T); host.mate = T;
    } else host.mate = null;
    // 선배 강사: 정류장에서 버스를 기다린다
    var Sn = mk({ X: STOPX + 18, Y: WALK_A + 3, pose: 'front0', speed: 0.03, look: adultLook(SENIOR) });
    Sn.role = 'senior'; Sn.flip = true; Sn.Z = GZ; Sn.autoZ = true;
    Sn.after = function (b, p) { b.rect(p.x + (Sn.flip ? -7 : 4), p.y - 9, 3, 4, C.wood1); };
    host.actors.push(Sn); host.senior = Sn;
    // 지나가는 사람
    host.passers = [];
    [[-520, WALK_A + 2, 440, 0], [440, WALK_B + 3, -520, 3], [300, WALK_A + 3, -520, 5]].forEach(function (pp, j) {
      var kid = j === 2;
      var lk = kid ? nightLook(function (p) { return PEOPLE.kid(2, 3, p); }) : adultLook(ADLOOK[(j * 3 + 1) % ADLOOK.length]);
      var w = mk({ X: pp[0] + j * 140, Y: pp[1], pose: 'front0', speed: kid ? 0.03 : 0.022, look: lk });
      w.Z = GZ; w.from = pp[0]; w.to = pp[2]; w.autoZ = true; w.wait = 400 + j * 1800;
      host.actors.push(w); host.passers.push(w);
    });
    // 버스와 차
    host.bus = host.bus || { X: -560, Y: 110, mode: 'drive', t: 0, speed: 0.05 };
    host.car = host.car || { X: 500, Y: 124, speed: 0.07 };
    var BUS = { X: host.bus.X, Y: 110, Z: GZ, key: 0, vehicle: true, sprite: function () { return outerCache('bus' + (host.bus.mode === 'stop' ? 1 : 0), function () { return busSpr(!!DEF._night, host.bus.mode === 'stop'); }); } };
    var CAR = { X: host.car.X, Y: 124, Z: GZ, key: 0, vehicle: true, sprite: function () { return outerCache('car', function () { return carSpr(R.amber, !!DEF._night); }); } };
    host.actors.push(BUS, CAR); host._busO = BUS; host._carO = CAR;
    // 행사 날 사람들
    dressPeople(host, dress, tier);
    host._lpk = popKey(st);
  };
  function nightIf(s, a) { return DEF._night && regionOf(a.X, a.Y) === 'out' ? nightMap(s) : s; }
  function dressPeople(host, dress, tier) {
    host.extras = [];
    var add = function (w) { host.actors.push(w); host.extras.push(w); return w; };
    if (dress === 'open') {
      [[RW - 3, 14], [RW - 3, 34], [RW - 3, 54]].forEach(function (p, i) {
        var w = add(mk({ X: p[0], Y: p[1], pose: 'back0', speed: 0.03, look: adultLook(ADLOOK[(i * 2 + 1) % ADLOOK.length]) }));
        w.flip = false; w.autoZ = true;
      });
    } else if (dress === 'expo') {
      [[34, 107, 0], [48, 107, 4], [20, 106, 6]].forEach(function (p, i) {
        var w = add(mk({ X: p[0], Y: p[1], pose: 'back0', speed: 0.03, look: i === 2 ? nightLook(function (q) { return PEOPLE.kid(1, 4, q); }) : adultLook(ADLOOK[p[2]]) }));
        w.flip = true; w.Z = GZ; w.autoZ = true;
      });
    } else if (dress === 'camp') {
      for (var i = 0; i < 7; i++) (function (i) {
        var kl = KIDLOOK[(i + 5) % KIDLOOK.length];
        var w = add(mk({ X: RW - 4 - (i % 2) * 6, Y: 8 + i * 11, pose: 'back0', speed: 0.03, look: function (p) { return PEOPLE.kid(kl[0], kl[1], p, 'y'); } }));
        w.flip = false; w.autoZ = true; w.bob = function (now) { return ((Math.floor(now / 200) + i * 5) % 9 === 0) ? -2 : 0; };
      })(i);
    } else if (dress === 'award') {
      [[RW - 3, 20], [RW - 3, 44]].forEach(function (p, i) { var w = add(mk({ X: p[0], Y: p[1], pose: 'back0', speed: 0.03, look: adultLook(ADLOOK[i + 4]) })); w.flip = false; w.autoZ = true; });
    }
  }
  function popKey(st) { return tierOf(st) + '|' + crowdOf(st) + '|' + (DEF._dress || ''); }
  function repop(host) {
    var o = Object.assign({}, host._popO || {}); delete o.entering;
    DEF.populate(host, o);
  }

  /* 주인공 손에 든 것: 가방(물건 없을 때), 헤드셋 마이크, 꽃다발 */
  function heroAfter(b, p, now, host, h) {
    var r = regionOf(h.X, h.Y), nt = DEF._night && r === 'out';
    var col = function (c) { return nt ? (NM[c] || c) : c; };
    if (host._carry === 'bag' && r !== 'home' && h.pose !== 'sit') {
      var bx = p.x + (h.flip ? -8 : 4), by = p.y - 13;
      b.rect(bx, by, 5, 6, col(C.night0)); b.rect(bx + 1, by + 1, 3, 4, col(TL.t1)); b.px(bx + 2, by + 2, col(C.amb3));
      b.rect(bx + 1, by - 3, 3, 1, col(C.night0)); b.px(bx, by - 2, col(C.night0)); b.px(bx + 4, by - 2, col(C.night0));
      b.rect(bx + 1, by - 2, 3, 2, col(C.sand2)); // 상자 모서리가 삐죽
    }
    if (host._mic && r === 'class') { var mx = p.x + (h.flip ? -4 : 3); b.px(mx, p.y - 26, C.night0); b.px(mx + (h.flip ? -1 : 1), p.y - 25, C.night0); b.px(mx + (h.flip ? -2 : 2), p.y - 24, C.slate3); }
    if (DEF._dress === 'award' && r === 'class') {
      var fx = p.x + (h.flip ? -9 : 3), fy = p.y - 19;
      var fl = ISO.grid(['.prp.', 'pwywp', 'rpwpr', '.gkg.', '..g..', '..g..'], { p: C.pink, r: C.red2, w: C.white, y: C.amb3, g: C.leaf1, k: C.leaf0 });
      b.blit(fl, fx, fy);
    }
  }

  /* ---------- 장면 속 생활 ---------- */
  var PLAN = ['home_desk', 'home_print', 'home_box', 'go_class', 'class_front', 'class_side', 'class_front', 'go_home'];
  function heroBrain(host, now) {
    var h = host.hero; if (!h || h.busy || h.hidden) return;
    if (h.target) return;
    if (h._seq === 'bus') return;
    if (h._ext && now - h._ext < 9000) return;
    if (h._ext) { h._ext = 0; h._plan = regionOf(h.X, h.Y) === 'class' ? 4 : regionOf(h.X, h.Y) === 'home' ? 0 : 3; h._until = 0; }
    if (now < (h._until || 0)) return;
    // 쉬는 중(체력 바닥): 집 침대 쪽에서 잔다
    if (host._zz && now < host._zz + 2500) {
      if (h._at !== 'home_rest') goSpot(host, h, 'home_rest', 4000);
      else h._until = now + 3000;
      return;
    }
    var dress = DEF._dress, step;
    if (dress === 'open' || dress === 'camp' || dress === 'award') {
      if (regionOf(h.X, h.Y) !== 'class') step = 'go_class';
      else step = h._at === 'class_front' && dress !== 'award' ? 'class_side' : 'class_front';
    } else if (dress === 'expo') {
      step = h._at === 'booth' ? 'class_front' : 'booth';
    } else {
      step = PLAN[h._plan % PLAN.length]; h._plan++;
      // 단계에 맞지 않는 자리는 건너뛴다
      if ((step === 'class_front' || step === 'class_side') && regionOf(h.X, h.Y) !== 'class') step = 'go_class';
      if ((step === 'home_desk' || step === 'home_print' || step === 'home_box') && regionOf(h.X, h.Y) !== 'home') step = 'go_home';
    }
    if (step === 'go_class') {
      if (regionOf(h.X, h.Y) === 'home' && !host._busGagDone && Math.random() < 0.5) { busGag(host, h, now); return; }
      host._busGagDone = false;
      goSpot(host, h, 'class_front', 6000); h._plan = 5; return;
    }
    if (step === 'go_home') { goSpot(host, h, 'home_desk', 6000); h._plan = 1; return; }
    var wait = { home_desk: 6500, home_print: 3600, home_box: 3000, class_front: 7000, class_side: 3800, booth: 6000 }[step] || 4000;
    goSpot(host, h, step, wait);
  }
  function goSpot(host, h, key, wait) {
    var sp = SP[key];
    h.go(sp.X, sp.Y, function () {
      arrive(h, key);
      h._until = performance.now() + wait;
      if (key === 'home_print') { host._printT = performance.now() + 300; host._printed = true; setTimeout(function () { host.bubble(h, 'doc', 1300); }, 1400); }
      if (key === 'home_desk' && Math.random() < 0.6) host.bubble(h, Math.random() < 0.5 ? 'idea' : 'dots', 1400);
      if (key === 'home_box') host.bubble(h, 'star', 1200);
      if (key === 'class_front') host.bubble(h, Math.random() < 0.5 ? 'music' : 'idea', 1400);
      if (key === 'class_side') { var k = nearest(host.kids, h); if (k) host.bubble(k, 'heart', 1500); }
      if (key === 'home_rest') host.bubble(h, 'sleepy', 1500);
    }, true);
  }
  function nearest(list, a) { var best = null, bd = 1e9; (list || []).forEach(function (k) { if (k.hidden) return; var d = Math.abs(k.X - a.X) + Math.abs(k.Y - a.Y); if (d < bd) { bd = d; best = k; } }); return best; }
  /* 버스 놓치기: 정류장으로 가는 사이 버스가 먼저 왔다 떠나고, 주인공이 뛰다가 멈춘다 */
  function busGag(host, h, now) {
    h._seq = 'bus'; host._busGagDone = true;
    var bus = host.bus, stopAt = STOPX - 8;
    var pts = route(h, SP.road.X, SP.road.Y), len = 0, px = h.X, py = h.Y;
    pts.forEach(function (q) { len += Math.sqrt((q[0] - px) * (q[0] - px) + (q[1] - py) * (q[1] - py)); px = q[0]; py = q[1]; });
    var tArr = Math.max(1500, len / h.speed - 2600);
    if (bus.mode !== 'stop') { bus.mode = 'drive'; bus.X = stopAt - bus.speed * tArr; bus.gag = true; }
    h.go(SP.road.X, SP.road.Y, function () {
      if (bus.X < stopAt + 4 && bus.mode !== 'drive') { // 아직 서 있으면 그냥 놓친 척 없이 지나간다
        h._seq = null; goSpot(host, h, 'class_front', 6000); h._plan = 5; return;
      }
      host.bubble(h, 'bang', 700);
      h.speed = h._speed0 * 2.4;
      h.go(Math.min(h.X + 60, Math.max(h.X + 34, bus.X + 10)), WALK_A, function () {
        h.speed = h._speed0; h.pose = 'front0'; h.flip = true;
        host.bubble(h, 'sweat', 1500);
        setTimeout(function () { host.bubble(h, 'cry', 1200); }, 1500);
        setTimeout(function () { h._seq = null; goSpot(host, h, 'class_front', 6000); h._plan = 5; }, 2800);
      }, true);
    }, true);
  }
  function vehicles(host, now, dt) {
    var bus = host.bus, stopAt = STOPX - 8;
    if (bus.mode === 'drive') {
      var before = bus.X; bus.X += bus.speed * dt;
      if (before < stopAt && bus.X >= stopAt) { bus.X = stopAt; bus.mode = 'stop'; bus.t = now + (bus.gag ? 900 : 2400); }
      if (bus.X > 820) { bus.mode = 'gap'; bus.t = now + 3000 + Math.random() * 5000; bus.gag = false; }
    } else if (bus.mode === 'stop') { if (now > bus.t) { bus.mode = 'drive'; bus.X += 1; } }
    else if (bus.mode === 'gap') { if (now > bus.t) { bus.mode = 'drive'; bus.X = -600; } }
    var B = host._busO; if (B) { B.X = Math.round(bus.X); B.hidden = bus.mode === 'gap'; B.key = 5000 + B.X + 23 + 110 + 6; }
    var car = host.car; car.X -= car.speed * dt; if (car.X < -640) car.X = 760 + Math.random() * 400;
    var Cc = host._carO; if (Cc) { Cc.X = Math.round(car.X); Cc.key = 5000 + Cc.X + 11 + 124 + 4; }
  }
  function passers(host, now, dt) {
    (host.passers || []).forEach(function (w) {
      if (w.target) return;
      if (w.wait > 0) return;
      if (Math.abs(w.X - w.to) < 2) { w.hidden = true; w.X = w.from; w.wait = 2000 + Math.random() * 6000; return; }
      w.hidden = false; Walker.prototype.go.call(w, w.to, w.Y);
    });
  }
  function classLife(host, now) {
    var h = host.hero, teaching = h && h._at === 'class_front' && !h.target;
    if (!host._nk || now > host._nk) {
      host._nk = now + (teaching ? 900 + Math.random() * 1100 : 2400 + Math.random() * 2600);
      var ks = (host.kids || []).filter(function (k) { return !k.hidden; });
      if (ks.length) {
        var k = ks[Math.floor(Math.random() * ks.length)];
        if (teaching) { k._raise = now + 1500; if (Math.random() < 0.45) host.bubble(k, Math.random() < 0.5 ? 'idea' : 'ask', 1300); }
        else host.bubble(k, ['dots', 'note', 'zzz', 'laugh'][Math.floor(Math.random() * 4)], 1500);
      }
      var ex = (host.extras || []).filter(function (e) { return !e.hidden; });
      if (ex.length && Math.random() < 0.5) {
        var e = ex[Math.floor(Math.random() * ex.length)];
        host.bubble(e, DEF._dress === 'award' ? 'heart' : DEF._dress === 'open' ? 'doc' : DEF._dress === 'camp' ? 'laugh' : 'ask', 1400);
      }
    }
    if (!host._nm || now > host._nm) {
      host._nm = now + 3200 + Math.random() * 3000;
      var pick = [host.manager, host.mate, host.senior].filter(function (a) { return a && !a.hidden; });
      if (pick.length) {
        var a = pick[Math.floor(Math.random() * pick.length)];
        var kinds = a === host.manager ? (teaching ? ['heart', 'doc', 'star'] : ['doc', 'phone']) : a === host.mate ? ['music', 'dots', 'idea'] : ['phone', 'dots', 'note'];
        host.bubble(a, kinds[Math.floor(Math.random() * kinds.length)], 1500);
      }
    }
  }
  function trail(host) {
    var h = host.hero, F = host._follow; if (!h || !F) return;
    var st = host.state || {};
    host._carry = hasDeco(st, 'cart') ? 'cart' : hasDeco(st, 'carrier') ? 'carrier' : 'bag';
    host._mic = hasDeco(st, 'mic');
    var r = regionOf(h.X, h.Y);
    if (host._carry === 'bag' || (r === 'home' && !h._trip)) { F.hidden = true; host._trail = []; F.X = h.X; F.Y = h.Y; return; }
    var T = host._trail, last = T[T.length - 1];
    if (!last || Math.abs(last.X - h.X) + Math.abs(last.Y - h.Y) > 0.6) { T.push({ X: h.X, Y: h.Y }); if (T.length > 80) T.shift(); }
    if (F.hidden) { F.hidden = false; F.X = h.X; F.Y = h.Y + 1; }
    // 지나온 길에서 7만큼 뒤
    var need = 8, acc = 0, px = h.X, py = h.Y, tx = F.X, ty = F.Y;
    for (var i = T.length - 1; i >= 0; i--) {
      var d = Math.abs(T[i].X - px) + Math.abs(T[i].Y - py);
      if (acc + d >= need) { var k = (need - acc) / (d || 1); tx = px + (T[i].X - px) * k; ty = py + (T[i].Y - py) * k; break; }
      acc += d; px = T[i].X; py = T[i].Y;
    }
    if (h.target) { var dx = h.X - tx, dy = h.Y - ty; if (Math.abs(dx) + Math.abs(dy) > 0.5) F.axis = Math.abs(dx) > Math.abs(dy) ? 'X' : 'Y'; F.X = tx; F.Y = ty; }
    F.Z = zAt(F.X, F.Y); F.updKey();
  }

  DEF.life = function (host, now, dt) {
    var st = host.state || {};
    if (host._lpk !== undefined && host._lpk !== popKey(st)) repop(host);
    (host.actors || []).forEach(function (a) {
      if (a.wait > 0 && !a.target) a.wait -= dt;
      if (a.step && a.walker) a.step(dt);
      if (a.autoZ && !a._zLock && !(a.pose === 'sit' && !a.target)) a.Z = zAt(a.X, a.Y);
      if (a.walker) a.updKey();
    });
    var h = host.hero;
    if (h && h.target) h._zLock = false;
    heroBrain(host, now);
    vehicles(host, now, dt);
    passers(host, now, dt);
    classLife(host, now);
    trail(host);
    follow(host);
  };

  /* ---------- 밖에서 부르는 것 ---------- */
  DEF.setNight = function (on, host) {
    DEF._night = !!on;
    if (host) { host.night = false; host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state); }
  };
  DEF.setSeason = function (name, host) {
    DEF._season = name && GR[name] ? name : null;
    if (host) { host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state); }
  };
  DEF.setDress = function (id, host) {
    DEF._dress = id || null;
    if (host) { host.sig = ''; host.setState(host.state); if (host.hero) { host.hero._until = 0; host.hero._ext = 0; } }
  };
  DEF.onView = function (host) {
    if (tooSmall(host.W, host.H) && host.hero) {
      var t = camFor(host.W, host.H, { X: host.hero.X, Y: host.hero.Y, Z: host.hero.Z || 0 });
      if (t.cx !== host.cx || t.cy !== host.cy) { host.cx = t.cx; host.cy = t.cy; host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); }
    }
  };
  DEF.decoIcon = function (id) {
    var b = new ISO.Buf(24, 24), s;
    var put = function (s) {
      if (!s) return;
      if (s.w <= 11 && s.h <= 11) { // 작은 것은 두 배로
        var x1 = (24 - s.w * 2) >> 1, y1 = (24 - s.h * 2) >> 1;
        for (var yy = 0; yy < s.h * 2; yy++) for (var xx = 0; xx < s.w * 2; xx++) { var cc = s.d[(yy >> 1) * s.w + (xx >> 1)]; if (cc) b.d[(y1 + yy) * 24 + x1 + xx] = cc; }
        return;
      }
      var k = (s.w > 22 || s.h > 22) ? 2 : 1, w = Math.ceil(s.w / k), h = Math.ceil(s.h / k), x0 = (24 - w) >> 1, y0 = (24 - h) >> 1;
      for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
        var c = 0;
        for (var j = 0; j < k && !c; j++) for (var i = 0; i < k && !c; i++) { var sx = x * k + i, sy = y * k + j; if (sx < s.w && sy < s.h) c = s.d[sy * s.w + sx]; }
        if (c) b.d[(y0 + y) * 24 + x0 + x] = c;
      }
    };
    var flat = function (fn, w, h) { var x0 = (24 - w) >> 1, y0 = (24 - h) >> 1; for (var v = 0; v < h; v++) for (var u = 0; u < w; u++) { var c = fn(u, h - 1 - v, w, h); if (c) b.px(x0 + u, y0 + v, c); } };
    switch (id) {
      case 'cart': put(cartSpr('X')); break;
      case 'laptop': put(laptopSpr(true, 1)); break;
      case 'beam': put(beamSpr(true)); break;
      case 'kit': put(kitCart()); break;
      case 'mic': put(ISO.grid(['..kkkk..', '.kSssSk.', '.ksSSsk.', '.kSssSk.', '..kkkk..', '..kddk..', '..kddk..', '..kdrk..', '..kddk..', '...kk...'], { k: C.night0, s: C.slate4, S: C.slate5, d: C.night2, r: C.red2 })); break;
      case 'planner': flat(plannerFn, 20, 15); break;
      case 'mug': put(mugSpr(0)); break;
      case 'plant': put(plantSpr(2)); break;
      case 'shoes': put(shoesSpr()); break;
      case 'sticker': flat(stickerFn, 18, 13); break;
      case 'carrier': put(carrierSpr(true)); break;
      case 'lightstand': put(ISO.grid(['kkkkkkkk', 'kwwwwwwk', 'kwwwwwwk', 'kwwwwwwk', 'kkkkkkkk', '...kk...', '...kk...', '...kk...', '..k..k..', '.k....k.', 'k......k'], { k: C.night0, w: C.white })); break;
      default: put(kitPileSpr(1));
    }
    return b.toCanvas();
  };

  DEF.size = { w: 200, h: 180 };
  DEF.place = place;
  DEF.panLimit = function () { return 0; };
  DEF.ground = ground; DEF.objects = objects; DEF.signature = signature; DEF.over = over;
  DEF.room = { W: RW, D: HY + HD, GZ: GZ };
  DEF.door = { X: 94, Y: RD + 2, outY: 12 };
  DEF.spots = SP;
  Object.keys(SP).forEach(function (k) { DEF[k] = SP[k]; });
  DEF.DECO = DECO;
  DEF.dressIds = ['open', 'expo', 'camp', 'award'];
  DEF.roles = ['hero', 'student', 'manager', 'mate', 'senior'];
  DEF.seats = SEATS;
  DEF.parts = function () {
    return {
      '집 원룸': homeShell(0, {}), '공유 사무실': homeShell(1, {}), '스튜디오': homeShell(2, {}),
      '교실 한 칸': classShell(0, 'kids', {}), '연수실': classShell(1, 'adults', {}), '큰 강의장': classShell(2, 'adults', {}),
      '침대': bedSpr(), '책상 0': homeDesk(0), '책상 1': homeDesk(1), '책상 2': homeDesk(2), '프린터 0': printerSpr(0, 3), '복합기': printerSpr(1, 3), '대형 프린터': printerSpr(2, 3),
      '냉장고': fridgeSpr(), '건조대': rackSpr(0), '교구 상자': kitPileSpr(4), '캐리어(낡음)': carrierSpr(false), '캐리어(새것)': carrierSpr(true), '수레': cartSpr('X'),
      '사물함': lockerSpr(), '정수기': waterSpr(), '공유 책상': sharedTable(), '교구 선반': kitShelf(34, 'Y'), '작업대': workTable(),
      '버스': busSpr(false, false), '정류장': busStopSpr('summer', false), '가로등': lampSpr('summer', false), '부스': boothSpr(), '화환': wreathSpr(C.red2), '텐트': tentSpr('summer')
    };
  };
  root.LECTURER_SCENE = DEF;
})(typeof window !== 'undefined' ? window : globalThis);
