/* 모드 고르기 화면의 작은 디오라마 세 개. 각 모드 장면의 씨앗. DIORAMAS.이름(켜짐) → 스프라이트 */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  var MET = { hl: C.white, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 };

  function base(P, W, D, groundFn, side) {
    P.box(-10, -10, -12, W + 20, D + 20, 12, side, { paint: function (f, u, v) {
      if (f === 'top') return groundFn(u - 10, v - 10);
      if (v < 3) return side.right; // 흙층 아래 어둡게
      if (v > 9) return f === 'left' ? side.top : side.left;
      return null;
    }, noHL: false });
  }
  function walls(P, W, D, H, ramp, paintL, paintR) {
    P.box(-3, -3, 0, W + 3, 3, H, ramp, { paint: function (f, u, v) { return f === 'left' ? paintR(u - 3, v) : null; } });
    P.box(-3, 0, 0, 3, D, H, ramp, { paint: function (f, u, v) { return f === 'right' ? paintL(u, v) : null; } });
  }
  function blitPerson(P, spr, X, Y, Z) { P.blit(spr, X, Y, Z || 0); }

  function teacher(on) {
    var P = new ISO.Painter(240), W = 56, D = 46;
    base(P, W, D, function (x, y) {
      if (x >= 0 && y >= 0 && x < W && y < D) { if (y % 5 === 0) return C.wood1; return (Math.floor(y / 5) % 2) ? C.wood3 : C.wood2; }
      var h = hash(x + 50, y + 50); return h < 0.1 ? C.sand1 : h > 0.94 ? C.sand3 : C.sand2;
    }, { hl: C.sand3, top: C.sand2, left: C.sand1, right: C.wood1, line: C.wood0 });
    walls(P, W, D, 34, { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 },
      function (u, v) { // 왼벽: 칠판
        if (v < 2) return C.wood0; if (v < 9) return v === 8 ? C.wood4 : C.wood2;
        if (u >= 8 && u < 38 && v >= 13 && v < 29) {
          if (u === 8 || u === 37 || v === 13 || v === 28) return C.wood1;
          if ((v === 23 && u > 11 && u < 26) || (v === 19 && u > 11 && u < 32 && u % 4)) return C.cream;
          return hash(u, v) < 0.07 ? C.board1 : C.board2;
        }
        return C.sand2;
      },
      function (u, v) { // 오른벽: 창
        if (v < 2) return C.wood0; if (v < 9) return v === 8 ? C.wood4 : C.wood3;
        if (u >= 12 && u < 44 && v >= 14 && v < 30) {
          if (u === 12 || u === 43 || v === 14 || v === 29 || u === 28) return C.slate2;
          if ((u - v + 60) % 11 < 2) return C.white;
          return v > 22 ? C.blue2 : C.blue3;
        }
        return C.sand3;
      });
    // 책상 넷, 교사 책상
    [[14, 14], [14, 30], [32, 14], [32, 30]].forEach(function (p, i) {
      P.box(p[0], p[1], 0, 1, 1, 8, MET, { noHL: true }); P.box(p[0] + 7, p[1] + 9, 0, 1, 1, 8, MET, { noHL: true });
      P.box(p[0], p[1], 8, 8, 10, 2, R.wood);
      P.box(p[0] + 9, p[1] + 2, 0, 6, 6, 5, [R.amber, R.blue, R.green, R.red][i]);
    });
    P.box(2, 34, 0, 12, 10, 9, R.wood); P.box(4, 36, 9, 2, 6, 6, R.dark);
    if (on) {
      blitPerson(P, PEOPLE.kid(0, 1, 'sit'), 26, 19, 4); blitPerson(P, PEOPLE.kid(1, 3, 'sit'), 44, 35, 4);
      blitPerson(P, PEOPLE.kid(2, 2, 'sit'), 44, 19, 4); blitPerson(P, PEOPLE.teacher('front0'), 8, 24, 0);
    }
    var s = P.sprite(); if (!on) dark(s); return s;
  }

  function researcher(on) {
    var P = new ISO.Painter(240), W = 50, D = 42;
    base(P, W, D, function (x, y) {
      if (x >= 0 && y >= 0 && x < W && y < D) { if ((x + y) % 8 === 0) return C.plum; return (Math.floor(x / 4) + Math.floor(y / 4)) % 2 ? C.night2 : C.night1; }
      var h = hash(x, y); return h < 0.2 ? C.leaf0 : C.leaf1;
    }, { hl: C.leaf2, top: C.leaf1, left: C.leaf0, right: C.night1, line: C.night0 });
    walls(P, W, D, 32, R.night,
      function (u, v) { // 왼벽: 책장 그림자와 달력
        if (v < 2) return C.night0;
        if (u >= 6 && u < 14 && v >= 16 && v < 26) return v === 25 ? C.red1 : (u + v) % 3 ? C.cream : C.slate4;
        return hash(u, v) < 0.05 ? C.night1 : C.night2;
      },
      function (u, v) { // 오른벽: 밤 창, 달
        if (v < 2) return C.night0;
        if (u >= 14 && u < 38 && v >= 12 && v < 28) {
          if (u === 14 || u === 37 || v === 12 || v === 27 || u === 26) return C.night0;
          if (u > 29 && u < 34 && v > 20 && v < 25) return C.amb3;
          if (hash(u, v) < 0.05) return C.white;
          return C.night0;
        }
        return hash(u, v) < 0.05 ? C.night1 : C.night2;
      });
    // 책상, 스탠드, 노트북, 종이 더미, 책장
    P.box(14, 2, 0, 26, 12, 12, R.darkwood);
    P.box(16, 4, 12, 8, 6, 1, R.cream); P.box(17, 4, 13, 6, 1, 5, R.dark, { paint: function (f, u, v) { return f === 'left' && u > 0 && u < 5 && v > 0 && v < 4 ? (on ? (v === 2 ? C.mint : C.blue2) : C.night1) : null; } });
    P.box(30, 3, 12, 6, 6, 3, R.cream); P.box(30, 3, 15, 6, 6, 2, R.cream);
    P.box(36, 4, 12, 2, 2, 10, R.dark); P.box(33, 3, 22, 5, 4, 3, R.amber);
    P.box(2, 2, 0, 8, 8, 28, R.darkwood, { paint: function (f, u, v) { if (f !== 'left') return null; if (v % 7 === 0) return C.wood3; return [C.red1, C.blue1, C.cream, C.amb1, C.leaf1, C.plum][(u + Math.floor(v / 7)) % 6]; } });
    P.box(36, 26, 0, 14, 16, 6, R.plum); P.box(36, 26, 6, 4, 16, 3, R.cream);
    P.box(24, 20, 0, 7, 7, 6, R.slate);
    if (on) {
      // 스탠드 불빛: 책상 위 노란 점 흩기
      for (var x = 18; x < 40; x++) for (var y = 2; y < 14; y++) { var d = (x - 34) * (x - 34) + (y - 6) * (y - 6); if (d < 60 && hash(x, y) < 0.5) P.dot(x, y, 13, d < 25 ? C.amb3 : C.amb2); }
      P.blit(PEOPLE.teacher('back0'), 27, 18, 4);
    }
    var s = P.sprite(); if (!on) dark(s); return s;
  }

  function fab(on) {
    var P = new ISO.Painter(260), W = 56, D = 46;
    base(P, W, D, function (x, y) {
      if (x >= 0 && y >= 0 && x < W && y < D) {
        if ((x === 20 || x === 21) && y > 4) return C.amb2;
        if ((x % 8 === 0) || (y % 8 === 0)) return C.slate4;
        return hash(x, y) < 0.05 ? C.slate4 : C.slate5;
      }
      return hash(x, y) < 0.1 ? C.slate2 : C.slate3;
    }, { hl: C.slate4, top: C.slate3, left: C.slate2, right: C.slate1, line: C.slate0 });
    walls(P, W, D, 36, R.metal,
      function (u, v) { if (v < 2) return C.slate2; if (v % 9 === 0) return C.slate4; if (u % 12 === 0) return C.slate4; return C.slate5; },
      function (u, v) {
        if (v < 2) return C.slate2;
        if (u >= 30 && u < 50 && v >= 16 && v < 28) { if (u === 30 || u === 49 || v === 16 || v === 27) return C.slate2; return C.amb3; }
        if (v === 30) return C.amb2; if (u % 12 === 0) return C.slate4; return C.slate5;
      });
    // 전자현미경 기둥
    P.box(4, 4, 0, 16, 16, 6, R.slate);
    P.box(8, 8, 6, 8, 8, 10, MET);
    P.box(9, 9, 16, 6, 6, 10, MET, { paint: function (f, u, v) { return v % 3 === 0 ? C.slate3 : null; } });
    P.box(10, 10, 26, 4, 4, 6, MET);
    P.box(9, 9, 32, 6, 6, 2, R.blue);
    // 모니터 책상
    P.box(28, 4, 0, 22, 10, 10, R.metal);
    [30, 40].forEach(function (x) {
      P.box(x, 6, 10, 8, 2, 8, R.dark, { paint: function (f, u, v) { if (f === 'left' && u > 0 && u < 7 && v > 0 && v < 7) { if (!on) return C.night1; if ((u + v * 2) % 5 === 0) return C.leaf3; return v % 2 ? C.mint : C.leaf2; } return null; } });
    });
    // 노란 안전선 기둥
    P.box(26, 30, 0, 2, 2, 10, R.amber); P.box(42, 30, 0, 2, 2, 10, R.amber); P.box(26, 30, 8, 18, 1, 1, R.amber);
    if (on) {
      var suit = ISO.grid(['....kkkkkkk.....', '...kwwwwwwwk....', '..kwwwwwwwwwk...', '..kwwbbbbbbwk...', '..kwbllllllbk...', '..kwbllllllbk...', '..kwwbbbbbbwk...', '..kwwwwwwwwwk...', '...kwwwwwwwk....', '..kwwwwwwwwwk...', '.kwwwwwwwwwwwk..', '.kwwwwwwwwwwwk..', '.kswwwwwwwwwsk..', '..kkwwwwwwwkk...', '...kwwwkwwwk....', '...kwwwkwwwk....', '...kwwwkwwwk....', '..kbbbbkbbbbk...', '..kkkkkkkkkkk...'], { k: C.slate2, w: C.white, b: C.blue1, l: C.blue3, s: C.slate5 });
      suit.ax = 7; suit.ay = suit.h - 1;
      P.blit(suit, 36, 22, 0);
    }
    var s = P.sprite(); if (!on) dark(s); return s;
  }
  function dark(s) {
    var b = new ISO.Buf(s.w, s.h); b.d.set(s.d); b.tint(C.night0, 0.62); s.d = b.d;
  }
  root.DIORAMAS = { teacher: teacher, researcher: researcher, fab: fab };

  /* 강사(4차 추가): 원룸 작업실. 왼벽엔 강의 화면, 오른벽엔 창과 일정표, 책상·프린터·교구 상자, 앞 보도엔 버스 정류장 표지. 주인공이 수레를 끈다. */
  function lecturer(on) {
    var P = new ISO.Painter(240), W = 56, D = 46;
    base(P, W, D, function (x, y) {
      if (x >= 0 && y >= 0 && x < W && y < D) { if (x % 8 === 0) return C.wood3; return (Math.floor(x / 8) % 3 === 1) ? C.wood3 : C.wood4; }
      if (y >= D + 2 && y < D + 9) { if ((x & 3) === 0 || (y & 3) === 0) return C.slate3; return ((x >> 2) + (y >> 2)) & 1 ? C.slate4 : C.slate5; }
      var h = hash(x + 90, y + 20); return h < 0.15 ? C.leaf1 : C.leaf2;
    }, { hl: C.leaf3, top: C.leaf2, left: C.leaf1, right: C.leaf0, line: C.night0 });
    walls(P, W, D, 32, { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.wood0 },
      function (u, v) { // 왼벽: 강의 화면
        if (v < 2) return C.white;
        if (u >= 6 && u < 34 && v >= 12 && v < 28) {
          if (u === 6 || u === 33 || v === 12 || v === 27) return C.slate2;
          if (v > 23) return u < 30 ? '#2f7d77' : C.red2;
          if (u > 8 && u < 20 && v > 14 && v < 22) { var c = (u - 9) >> 2; return v - 15 < [3, 6, 4][c] ? [C.blue2, C.amb2, C.leaf2][c] : C.white; }
          if (u > 22 && u < 31 && v % 3 === 0) return C.slate4;
          return on ? C.white : C.slate5;
        }
        return (u + (v >> 2)) % 6 === 0 && v % 4 === 1 ? C.pink : C.sand3;
      },
      function (u, v) { // 오른벽: 창, 일정표
        if (v < 2) return C.white;
        if (u >= 6 && u < 26 && v >= 14 && v < 28) {
          if (u === 6 || u === 25 || v === 14 || v === 27 || u === 16) return C.slate2;
          if (u < 9 || u > 22) return (u + v) % 3 ? C.pink : C.cream;
          if ((u - v + 60) % 11 < 2) return C.white;
          return v > 21 ? C.blue2 : C.blue3;
        }
        if (u >= 32 && u < 44 && v >= 14 && v < 26) {
          if (u === 32 || u === 43 || v === 14 || v === 25) return C.slate2;
          if (v > 22) return '#2f7d77';
          if (u % 3 === 0 || v % 3 === 0) return C.slate5;
          return hash(u, v) < 0.35 ? [C.red2, C.amb2, C.blue2, C.leaf2][(u + v) % 4] : C.white;
        }
        return C.cream;
      });
    // 책상과 노트북, 프린터
    [[16, 1], [35, 1], [16, 9], [35, 9]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 10, MET, { noHL: true }); });
    P.box(16, 0, 10, 20, 10, 2, R.wood);
    P.box(22, 2, 12, 8, 5, 1, R.dark);
    P.box(22, 1, 13, 8, 1, 6, R.dark, { paint: function (f, u, v) { if (f === 'left' && u > 0 && u < 7 && v > 0 && v < 5) return on ? (v === 3 ? C.mint : C.blue2) : C.night1; return null; } });
    P.box(31, 2, 12, 3, 3, 4, { hl: C.blue3, top: '#5cb8a3', left: '#2f7d77', right: '#1e4b4d', line: C.night0 });
    P.box(40, 0, 0, 11, 9, 8, { hl: C.white, top: C.white, left: C.slate6, right: C.slate5, line: C.slate3 });
    P.box(41, 1, 8, 9, 7, 4, R.dark, { paint: function (f, u, v) { return f === 'right' && v === 2 && u === 2 ? C.mint : null; } });
    if (on) P.box(42, 8, 9, 5, 4, 1, { hl: C.white, top: C.white, left: C.cream, right: C.sand3, line: C.slate3 });
    // 교구 상자 더미
    var BX = R.sand;
    P.box(2, 22, 0, 12, 9, 8, BX, { paint: function (f, u, v) { return f === 'left' && v === 5 && u > 1 && u < 5 ? C.red2 : null; } });
    P.box(2, 32, 0, 12, 9, 7, BX, { paint: function (f, u, v) { return f === 'left' && v === 4 && u > 1 && u < 5 ? C.blue2 : null; } });
    P.box(3, 23, 8, 10, 8, 6, BX, { paint: function (f, u, v) { return f === 'left' && v === 3 && u > 1 && u < 5 ? C.leaf2 : null; } });
    // 수레와 정류장 표지
    P.box(W + 4, D + 4, -1, 2, 2, 26, R.dark, { noHL: true });
    P.box(W + 3, D + 3, 20, 4, 3, 7, { hl: C.blue3, top: '#5cb8a3', left: '#2f7d77', right: '#1e4b4d', line: C.night0 }, { paint: function (f, u, v) { return f === 'left' && v > 1 && v < 5 && u > 0 && u < 3 ? C.amb2 : null; } });
    if (on) {
      P.blit(PEOPLE.adult({ hair: C.night2, Hair: C.night0, cloth: C.red2, Cloth: C.red1, pants: C.night2, Pants: C.night1 }, 'back1'), 28, 26, 0);
    }
    // 수레(주인공 뒤를 따라온다)
    P.box(30, 34, 2, 9, 7, 1, MET); P.box(31, 34, 3, 7, 7, 6, BX, { paint: function (f, u, v) { return f === 'left' && v === 3 && u > 2 && u < 5 ? C.red2 : null; } });
    P.box(32, 35, 9, 5, 5, 3, R.blue);
    P.box(31, 40, 0, 2, 1, 2, R.dark); P.box(37, 40, 0, 2, 1, 2, R.dark); P.box(34, 33, 2, 1, 1, 12, MET, { noHL: true });
    var s = P.sprite(); if (!on) dark(s); return s;
  }
  root.DIORAMAS.lecturer = lecturer;
})(typeof window !== 'undefined' ? window : globalThis);
