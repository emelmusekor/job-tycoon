/* 연구자 모드 장면: 밤 골목 원룸. 낮에는 직장, 퇴근 뒤 대학원.
   세계 단위 16 = 바닥 한 칸(화면 32×16). 방은 X 0~128, Y 0~112(교실과 같은 넓이), 벽 높이 60. 땅은 Z −8.
   그림은 낮 색으로 그리고, 장면 위에 화면 후처리 조명을 덮는다(밴드 다섯 개, 4×4 디더, 팔레트 색으로만 되돌림).
   빛나는 색(E)은 조명에서 빠져 그대로 남는다. */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  var RW = 128, RD = 112, WH = 60, GZ = -8;
  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function smooth(x, y, s) {
    var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    var a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }
  function M(hl, top, left, right, line) { return { hl: hl, top: top, left: left, right: right, line: line }; }

  /* 이 모드에서 더한 색. E 는 스스로 빛나는 색(조명 후처리에서 그대로), X 는 어두운 따뜻한 중간색(조명 되돌림용) */
  var E = {
    lamp: '#fff4b8', lamp2: '#ffd45a', lamp3: '#f6a838',
    win: '#ffd870', win2: '#f2a24a', win3: '#fff0b0',
    scr: '#16336a', scr1: '#2f6cc4', scr2: '#8fd8ff', scrG: '#86f0a0', scrW: '#e8f4ff', scrR: '#ff6b5c', scrY: '#ffe27a',
    moon: '#fff6d2', moon2: '#e2d29a', star: '#dfe6ff',
    sky0: '#11163a', sky1: '#1a2252', sky2: '#26316a', sky3: '#3a3f78', city: '#0d1028', city1: '#161a3c',
    led: '#ff4b3a', ledG: '#7dff7a',
    store: '#eaf6ff', store1: '#b9dcf2', store2: '#7fb6dc', sign: '#46c8b6', sign1: '#2a8f86',
    ad: '#ffc0cc', ad1: '#9fd0ff', ad2: '#fff2c0'
  };
  var X = { warm0: '#3a2432', warm1: '#5c3a36', warm2: '#8c5a3e', dusk0: '#262a56', dusk1: '#363c6c', dusk2: '#4c5286', dusk3: '#686d9c', plum0: '#2e2644', plum1: '#45395c', rim: '#8e9ae0', rim0: '#5a66a8' };
  var EMIT = new Set(); Object.keys(E).forEach(function (k) { EMIT.add(ISO.hex(E[k])); });

  var MET = M(C.white, C.slate4, C.slate3, C.slate2, C.slate1);
  var WOOD = R.wood, DWOOD = R.darkwood;
  var LWOOD = M(C.sand3, C.wood4, C.wood3, C.wood2, C.wood0);
  var PAPER = M(C.white, C.white, C.cream, C.sand3, C.slate3);
  var BLACK = M(C.slate2, C.slate1, C.slate0, C.night0, '#0c0c18');
  var CONC = M(C.slate6, C.slate5, C.slate4, C.slate3, C.slate1);
  var cacheSpr = {};
  function once(key, fn) { return cacheSpr[key] || (cacheSpr[key] = fn()); }

  /* ============ 땅: 밤 골목 ============ */
  function asphalt(X, Y, x, y) {
    var n = smooth(X + 900, Y + 900, 26);
    if (n < 0.3) return C.slate1;
    if (hash(Math.floor(X / 3), Math.floor(Y / 3)) < 0.01) return C.slate3; // 드문 자갈
    return C.slate2;
  }
  function tile(X, Y, a, b) {
    if (((X % 16) + 16) % 16 === 0 && ((Y % 16) + 16) % 16 > 1) return b;   // 연석 줄눈만 드물게
    return a;
  }
  function groundAt(X, Y, x, y) {
    // 캠퍼스 잔디(뒤)
    if (Y < -94) {
      var g = smooth(X, Y, 30) < 0.45 ? C.leaf0 : C.leaf1;
      if (Math.abs(Y + 130) < 3 && X > -400) g = (X & 3) ? C.sand1 : C.sand0; // 캠퍼스 길
      return g;
    }
    // 캠퍼스 담장 아래 보도
    if (Y < -84) return tile(X, Y, C.slate3, C.slate4);
    // 오른쪽 마당(자갈)
    if (X > RW + 10 && Y < RD + 10) return smooth(X, Y, 14) < 0.4 ? C.sand0 : C.sand1;
    // 골목길(세로)
    if (X >= -90 && X < -50 && Y < RD + 28) {
      var c = asphalt(X, Y, x, y);
      if (X === -90 || X === -51) c = C.slate3;                           // 갓돌
      if ((X === -88 || X === -53) && (Y & 15) < 8) c = C.white;          // 가장자리 흰 선
      var mx = X + 70, my = Y - 20; if (mx * mx + my * my * 1.0 < 26) c = (mx * mx + my * my < 12) ? C.slate3 : C.slate1; // 맨홀
      var px = X + 64, py = Y - 84; if (px * px / 120 + py * py / 30 < 1) c = (Math.abs(px - py) < 1) ? E.win2 : C.blue0; // 물웅덩이
      return c;
    }
    // 앞 큰길(가로)
    if (Y >= RD + 28 && Y < RD + 78) {
      var c2 = asphalt(X, Y, x, y);
      if (Y === RD + 28 || Y === RD + 77) c2 = C.slate3;
      if (Y >= RD + 51 && Y <= RD + 52 && ((X + 400) % 20) < 11) c2 = C.amb2;      // 가운데 선
      if (X >= -88 && X < -52 && Y > RD + 31 && Y < RD + 74 && ((X + 200) % 8) < 4) c2 = C.slate5; // 건널목
      return c2;
    }
    // 큰길 건너편
    if (Y >= RD + 78) { if (Y < RD + 92) return tile(X, Y, C.slate3, C.slate4); return smooth(X, Y, 20) < 0.5 ? C.leaf0 : C.leaf1; }
    // 보도
    if (X < -90) return tile(X, Y, C.slate3, C.slate4);
    return tile(X, Y, C.slate4, C.slate3);
  }
  var SH = {};
  function shade(c) {
    var m = { }; m[C.slate4] = C.slate3; m[C.slate3] = C.slate2; m[C.slate2] = C.slate1; m[C.sand1] = C.sand0; m[C.sand2] = C.sand1; m[C.leaf1] = C.leaf0;
    return m[c] || c;
  }
  function ground(b, cx, cy) {
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var wx = x - cx, wy = y - cy + GZ;
      var Xw = Math.floor((wx + 2 * wy) / 2), Yw = Math.floor((2 * wy - wx) / 2);
      var c = seaGrass(groundAt(Xw, Yw, x, y), Xw, Yw);
      var dxr = Xw - (RW + 4), dyr = Yw - (RD + 4);
      if ((dxr >= 0 && dxr < 7 && Yw > -4 && Yw < RD + 10) || (dyr >= 0 && dyr < 7 && Xw > -4 && Xw < RW + 10)) {
        var dd = Math.min(dxr >= 0 && dxr < 7 ? dxr : 9, dyr >= 0 && dyr < 7 ? dyr : 9);
        if (dd < 4 || ((x + y) & 1)) c = shade(c);
      }
      b.px(x, y, c);
    }
  }

  /* ============ 방 ============ */
  var RUG = { x0: 42, x1: 100, y0: 40, y1: 86 };
  function floorPaint(u, v) {
    var Xf = u - 4, Yf = v - 4;
    if (Xf < 0 || Yf < 0) return C.slate4;
    // 깔개
    if (Xf >= RUG.x0 && Xf < RUG.x1 && Yf >= RUG.y0 && Yf < RUG.y1) {
      var rx = Xf - RUG.x0, ry = Yf - RUG.y0, W = RUG.x1 - RUG.x0, H = RUG.y1 - RUG.y0;
      if (rx === 0 || ry === 0 || rx === W - 1 || ry === H - 1) return C.red0;
      if (rx === 2 || ry === 2 || rx === W - 3 || ry === H - 3) return ((rx + ry) & 1) ? C.amb1 : C.red1;
      var e = Math.min(rx, ry, W - 1 - rx, H - 1 - ry);
      if (e === 5) return C.sand2;
      if (e === 6 && (rx + ry) % 4 === 0) return C.amb2;
      if (e > 8 && rx % 8 === 4 && ry % 8 === 4) return C.amb2;
      if (e > 8 && ((rx % 8 === 4 && (ry % 8 === 3 || ry % 8 === 5)) || (ry % 8 === 4 && (rx % 8 === 3 || rx % 8 === 5)))) return C.pink;
      return e < 5 ? C.red0 : C.red1;
    }
    // 현관 매트
    if (Xf >= 108 && Xf < 126 && Yf >= 98 && Yf < 110) { if (Xf === 108 || Xf === 125 || Yf === 98 || Yf === 109) return C.slate1; return (Yf & 1) ? C.slate2 : C.slate3; }
    var plank = Math.floor(Yf / 6), off = (plank * 29) % 48;
    if (Yf % 6 === 0) return C.wood1;
    if ((Xf + off) % 48 === 0) return C.wood1;
    var h = hash(Xf, Yf);
    if (h < 0.01) return C.wood1;
    if (h > 0.985) return C.wood4;
    var c = plank % 3 === 1 ? C.wood2 : C.wood3;
    if (plank % 3 === 2 && (Xf * 2 + Yf) % 15 === 0) return C.wood2;
    return c;
  }

  /* 벽 무늬. side 'R' 은 Y=−1 면(U = 세계 X), 'L' 은 X=−1 면(U = 세계 Y). reg 에 빛 나는 창 칸을 적는다. */
  function wallPaint(decals, side, shift, reg) {
    return function (face, u, v) {
      if (face === 'top') return null;
      var inner = (side === 'L' && face === 'right') || (side === 'R' && face === 'left');
      if (!inner) return null;
      var U = u + shift;
      for (var i = decals.length - 1; i >= 0; i--) {
        var d = decals[i]; if (d.side !== side) continue;
        if (U >= d.u && U < d.u + d.w && v >= d.v && v < d.v + d.h) {
          var c = d.fn(U - d.u, v - d.v, d.w, d.h);
          if (c) {
            if (c === E.win || c === E.win2 || c === E.win3) reg.push(side === 'R' ? { X: U, Y: -1, Z: v, c: c, g: d.u * 1000 + ((U - d.u) / 2 | 0) * 50 + (v / 3 | 0) } : { X: -1, Y: U, Z: v, c: c, g: 77 });
            return c;
          }
        }
      }
      if (v < 2) return C.wood0;
      if (v < 16) { if (v === 15) return C.wood4; if (v === 2) return C.wood1; if (U % 12 === 0) return C.wood1; if (U % 12 === 1) return C.wood4; return side === 'L' ? C.wood2 : C.wood3; }
      if (v === 16) return C.wood1;
      if (v > WH - 3) return side === 'L' ? X.dusk1 : X.dusk2;
      var base = side === 'L' ? X.dusk2 : X.dusk3, alt = side === 'L' ? X.dusk1 : X.dusk2;
      // 세로 줄무늬 벽지 + 작은 점
      if (U % 8 === 0) return alt;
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
  var SKY_B = [[0, 5, 8], [5, 9, 15], [9, 15, 6], [15, 19, 19], [19, 25, 10], [25, 28, 5], [28, 34, 12], [34, 37, 17], [37, 44, 8]];
  function windowView(u, v, W, H) { // u 0..W-1, v 0..H-1(아래가 0)
    var mid = W >> 1;
    if (u === mid || u === mid - 1) return u === mid ? C.slate4 : C.white;
    var gu = u, gv = v;
    // 도시 건물
    for (var i = 0; i < SKY_B.length; i++) {
      var bd = SKY_B[i];
      if (gu >= bd[0] && gu < bd[1] && gv < bd[2]) {
        if (SEASON === 'winter' && gv === bd[2] - 1) return C.slate5;
        if (gv === bd[2] - 1 && (gu === bd[0])) return E.sky1;
        var lu = gu - bd[0], cell = (lu % 2 === 1) && (gv % 3 === 1) && gv < bd[2] - 1 && gu < bd[1] - 1;
        if (cell) { var hh = hash(gu * 7 + i, gv); if (hh < 0.5) return hh < 0.12 ? E.win3 : hh < 0.32 ? E.win : E.win2; }
        if (i === 3 && gv === bd[2] - 1 && gu === bd[0] + 2) return E.led; // 옥상 빨간 불
        return i % 2 ? E.city : E.city1;
      }
    }
    // 하늘
    var mx = gu - 33, my = gv - (H - 7), md = mx * mx + my * my;
    if (md <= 10) { var cx = gu - 34.6, cy = gv - (H - 6.2); if (cx * cx + cy * cy <= 7) return E.sky0; return md >= 7 ? E.moon2 : E.moon; }
    if (hash(gu * 5, gv * 3) < 0.025 && gv > 10) return E.star;
    if (SEASON === 'winter' && hash(gu * 3 + 1, gv * 7) < 0.06) return C.slate5;
    if (SEASON === 'spring' && gv < 4 && hash(gu, gv * 3) < 0.3) return C.pink;
    if ((gu - gv + 99) % 19 === 0 && gv > 12) return E.sky2; // 유리 반사
    if (gv > H - 9) return E.sky0;
    if (gv > H - 12) return (gu + gv) & 1 ? E.sky0 : E.sky1;
    if (gv > 13) return E.sky1;
    if (gv > 10) return (gu + gv) & 1 ? E.sky1 : E.sky2;
    if (gv > 6) return E.sky2;
    return (gu + gv) & 1 ? E.sky2 : E.sky3;
  }
  function calendarFn(st) {
    return function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate3;
      if (v >= H - 4) return C.red2;
      if (v === H - 5) return C.slate4;
      var gu = u - 1, gv = H - 6 - v;
      if (gu % 2 === 0 && gv % 2 === 0 && gv < 9) {
        if (st.calendar && ((gu === 4 && gv === 2) || (gu === 8 && gv === 6))) return C.red1;
        if (gu === 2 && gv === 4) return C.red1; // 오늘
        if (st.calendar && gv < 4 && gu < 4) return C.slate2;
        return C.slate4;
      }
      if (st.calendar && gu >= 3 && gu <= 5 && gv >= 1 && gv <= 3 && !(gu === 4 && gv === 2)) return C.red2;
      return C.white;
    };
  }
  function decals(st) {
    var D = [];
    var L = function (u, v, w, h, fn) { D.push({ side: 'L', u: u, v: v, w: w, h: h, fn: fn }); };
    var Rr = function (u, v, w, h, fn) { D.push({ side: 'R', u: u, v: v, w: w, h: h, fn: fn }); };
    // ---- 오른쪽 벽(뒤): 창, 커튼, 시계, 화이트보드
    Rr(38, 22, 50, 34, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (u === 1 || v === H - 2) return C.white;
      if (u === W - 2 || v === 1) return C.slate4;
      return windowView(u - 2, v - 2, W - 4, H - 4);
    });
    [[32, 0], [86, 1]].forEach(function (cu) { // 커튼
      Rr(cu[0], 18, 8, 40, function (u, v, W, H) {
        var f = (u + (v > 30 ? 0 : (cu[1] ? 1 : 0))) % 3;
        if (v === 0) return C.plum;
        if (u === 0 || u === W - 1) return C.plum;
        if (v < 3 && u % 2) return C.plum;
        return f === 0 ? C.plum : f === 1 ? C.lilac : C.pink;
      });
    });
    Rr(30, 57, 68, 2, function (u, v) { if (u === 0 || u === 67) return C.amb1; return v ? C.slate4 : C.slate2; }); // 커튼 봉
    if (st.postit) [[40, 50, C.amb3], [44, 47, C.pink], [83, 50, C.mint]].forEach(function (p) { Rr(p[0], p[1], 3, 3, function (u, v) { return v === 2 && u < 2 ? C.white : p[2]; }); });
    // 시계
    Rr(98, 42, 13, 13, function (u, v) {
      var dx = u - 6, dy = v - 6, d = dx * dx + dy * dy;
      if (d > 38) return null;
      if (d >= 26) return d >= 32 ? C.night1 : (dx + dy < 0 ? C.amb3 : C.amb1);
      if ((u === 6 && (v === 11 || v === 1)) || (v === 6 && (u === 11 || u === 1))) return C.night1;
      return C.cream;
    });
    // 달력(오른쪽 벽)
    Rr(114, 22, 11, 16, calendarFn(st));
    // 작은 액자(왼쪽 벽 구석): 고양이 사진
    L(5, 30, 9, 11, framed(function (u, v, W, H) { if (v < 2) return C.leaf1; if (u > 1 && u < 4 && v > 1 && v < 5) return u === 2 && v === 3 ? C.night0 : C.amb2; if (u === 2 && v === 5) return C.amb2; return v > 4 ? C.blue3 : C.blue2; }, [C.night0, C.white, C.slate4]));
    if (st.whiteboard) Rr(88, 16, 24, 24, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (u === 1 || v === H - 2) return C.slate5;
      if (u === W - 2 || v === 1) return C.slate3;
      if (v === 2) return u % 6 === 2 ? C.red2 : u % 6 === 3 ? C.blue1 : C.slate4; // 아래 받침과 마커
      var gu = u - 2, gv = v - 3;
      // 상자 셋과 화살표
      var bx = [[1, 11, 5, 6], [8, 11, 5, 6], [4, 2, 7, 5]];
      for (var i = 0; i < bx.length; i++) { var q = bx[i]; if (gu >= q[0] && gu < q[0] + q[2] && gv >= q[1] && gv < q[1] + q[3]) { if (gu === q[0] || gu === q[0] + q[2] - 1 || gv === q[1] || gv === q[1] + q[3] - 1) return i === 2 ? C.red2 : C.blue1; if (gv === q[1] + 3 && gu > q[0] + 1 && gu < q[0] + q[2] - 2) return C.slate4; return null; } }
      if ((gu === 3 || gu === 10) && gv > 6 && gv < 11) return C.leaf1;
      if (gv === 7 && gu > 3 && gu < 10) return C.leaf1;
      if (gu > 14 && gu < 19 && gv > 3 && gv < 17 && gv % 3 === 0 && (gu + gv) % 5) return C.night2;
      if (gu > 14 && gu < 18 && gv === 17) return C.red2;
      return C.white;
    });
    // 콘센트·스위치
    [[24, 7], [96, 7]].forEach(function (p) { Rr(p[0], p[1], 3, 3, function (a, b) { return a === 1 && b === 1 ? C.slate3 : C.white; }); });
    Rr(30, 30, 3, 5, function (a, b) { return a === 1 && b > 0 && b < 4 ? (b === 3 ? C.slate4 : C.slate5) : C.white; });
    // ---- 왼쪽 벽: 달력, 포스터, 학위기, 코르크판(포스트잇), 명찰
    if (st.poster) L(16, 18, 14, 32, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (v >= H - 6) return v === H - 3 && u > 2 && u < W - 3 ? C.white : C.blue1;
      if (v >= H - 8) return u > 2 && u < W - 4 && u % 2 ? C.slate3 : C.white;
      if (v > 13 && v < H - 9 && u > 1 && u < 7) { var bh = [3, 6, 4, 8, 5][u - 2]; return (v - 14) < bh ? [C.red2, C.amb2, C.leaf2, C.blue2, C.red2][u - 2] : C.white; }
      if (v > 13 && v < H - 9 && u > 7 && u < W - 2) return (v % 2 === 0 && (u + v) % 6) ? C.slate4 : C.white;
      if (v > 2 && v < 12 && u > 1 && u < W - 2) { if (v % 2 === 0 && (u * 3 + v) % 7) return C.slate4; return C.white; }
      return C.white;
    });
    if (st.diploma) L(76, 47, 18, 12, framed(function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.cream;
      if (v === H - 3 && u > 3 && u < W - 4) return C.night2;
      if ((v === 5 || v === 3) && u > 2 && u < W - 3 && u % 3) return C.slate3;
      if (u >= W - 5 && u < W - 2 && v >= 1 && v < 4) return u === W - 4 && v === 2 ? C.amb3 : C.red1;
      return C.white;
    }, [C.wood0, C.amb2, C.amb1]));
    // 코르크판
    var notes = st.postit ? 22 : 4;
    L(68, 20, 36, 25, framed(function (u, v, W, H) {
      var c = hash(u * 3, v * 5) < 0.3 ? C.sand1 : C.sand2;
      if (hash(u + 9, v + 4) < 0.05) c = C.wood3;
      var hit = null;
      for (var i = 0; i < notes; i++) {
        var px = 1 + (i * 7) % 28, py = 1 + ((i * 11) % 16), w = 4 + (i % 2), h = 4;
        if (i === 1) { px = 17; py = 9; w = 6; h = 7; } // 사진
        if (u >= px && u < px + w && v >= py && v < py + h) {
          if (i === 1) { if (u === px || v === py || u === px + w - 1 || v === py + h - 1) hit = C.white; else hit = v < py + 3 ? C.leaf1 : (u + v) % 3 ? C.blue2 : C.blue3; }
          else {
            var col = [C.amb3, C.pink, C.mint, C.blue3, C.amb3, C.white, C.lilac][i % 7];
            if (v === py + h - 1 && u === px + 1) hit = C.red2; // 핀
            else if (v === py + 1 && u > px && u < px + w - 1 && (u + i) % 3) hit = C.slate3;
            else if (v === py && u === px + w - 1) hit = C.sand3;
            else hit = col;
          }
        }
      }
      if (hit) return hit;
      if (st.postit) { // 빨간 실
        if (Math.abs((u - 3) * 0.55 - (v - 4)) < 0.5 && u > 3 && u < 25) return C.red1;
        if (Math.abs((u - 5) * -0.5 - (v - 18)) < 0.5 && u > 5 && u < 31) return C.red1;
      }
      return c;
    }, [C.wood0, C.wood3, C.wood1]));
    // 학회 명찰(줄)
    var nb = st.badge || 0;
    if (nb) L(105, 24, 7, 26, function (u, v, W, H) {
      var i = Math.min(nb, 3);
      if (v === H - 1 && u > 0 && u < 6) return C.slate2;                          // 걸이
      for (var k = 0; k < i; k++) {
        var cx = 1 + k * 2, top = H - 2, cardTop = 9 - k * 2, col = [C.blue2, C.red2, C.leaf2][k];
        if (v <= cardTop && v > cardTop - 6 && u >= cx - 1 && u <= cx + 2 && u < W) { if (v === cardTop) return col; if (v === cardTop - 2 && u === cx) return C.skin1; return C.white; }
        if (v > cardTop && v < top && (u === cx || u === cx + 1) && ((u === cx) === ((v - k) % 4 < 2))) return col;
      }
      return null;
    });
    // 콘센트
    L(60, 7, 3, 3, function (a, b) { return a === 1 && b === 1 ? C.slate3 : C.white; });
    return D;
  }
  function roomSprite(st) {
    var P = new ISO.Painter(440), reg = [];
    P.box(-4, -4, GZ, RW + 8, RD + 8, -GZ, M(C.slate5, C.slate4, C.slate3, C.slate2, C.slate1), { paint: function (f, u, v) {
      if (f === 'top') return floorPaint(u, v);
      if (v === 5) return C.slate4; if (u % 16 === 0) return f === 'left' ? C.slate2 : C.slate1; return null;
    }, noHL: true });
    var ds = decals(st), WR = M(C.white, C.slate5, C.slate4, C.slate3, C.slate1);
    P.box(-4, -4, 0, RW + 8, 4, WH, WR, { paint: wallPaint(ds, 'R', -4, reg) });
    P.box(-4, 0, 0, 4, RD + 4, WH, WR, { paint: wallPaint(ds, 'L', 0, reg) });
    // 창턱
    P.box(36, -1, 21, 54, 3, 1, LWOOD);
    var s = P.sprite(); s.wins = reg; return s;
  }

  /* ============ 가구·물건 ============ */
  function deskSpr() { // 큰 책상 X 0~64, Y 0~22, 윗면 Z 14
    var P = new ISO.Painter(220);
    var drawer = function (f, u, v) {
      if (f === 'left') { if (v === 4 || v === 8) return C.wood0; if (v === 5 || v === 9) return C.wood4; if (u >= 4 && u <= 9 && (v === 2 || v === 6 || v === 10)) return u === 4 ? C.slate3 : C.slate5; if (u === 0) return C.wood2; }
      if (f === 'right' && v === 11) return C.wood1;
      return null;
    };
    P.box(14, 0, 1, 34, 2, 10, M(C.wood2, C.wood1, C.wood1, C.wood0, C.wood0), { noHL: true }); // 뒤판
    P.box(0, 0, 0, 14, 22, 12, LWOOD, { paint: drawer });
    P.box(49, 0, 0, 15, 22, 12, LWOOD, { paint: drawer });
    P.box(-1, -1, 12, 66, 24, 2, LWOOD, { paint: function (f, u, v) {
      if (f === 'top') { if (v % 6 === 3 && (u + v * 7) % 19 > 3) return C.wood3; if (v % 6 === 0 && (u * 3 + v) % 23 === 0) return C.wood3; }
      if (f === 'left' && v === 0) return C.wood2;
      return null;
    } });
    return P.sprite();
  }
  function chairSpr(part) {
    var P = new ISO.Painter(80);
    var SEAT = M(C.slate3, C.slate2, C.slate1, C.slate0, '#0c0c18');
    if (part === 'seat') {
      [[0, 5], [10, 5], [5, 0], [5, 10], [1, 1]].forEach(function (l) { P.box(l[0], l[1], 0, 2, 2, 1, BLACK, { noHL: true }); });
      P.box(5, 5, 1, 2, 2, 6, MET, { noHL: true });
      P.box(-1, 0, 7, 13, 12, 2, SEAT, { paint: function (f, u, v) { return f === 'top' && (u === 1 || v === 1) ? C.slate3 : null; } });
    } else {
      P.box(5, 0, 9, 2, 1, 2, MET, { noHL: true });
      P.box(-1, 0, 10, 13, 2, 3, SEAT, { paint: function (f, u, v) { return f === 'left' && v === 1 && u > 1 && u < 8 ? C.slate3 : null; } });
    }
    return P.sprite();
  }
  function booksDesk() { // 책상 위 책 더미 두 개
    var P = new ISO.Painter(80);
    var cols = [R.blue, R.red, R.cream, R.green, R.amber, R.plum, R.blue, R.red, R.cream];
    var z = 0;
    [[0, 0, 10, 13, 3], [1, 1, 8, 11, 3], [0, 2, 9, 11, 2], [1, 0, 8, 12, 3], [0, 1, 9, 11, 3], [2, 2, 7, 10, 2], [1, 1, 8, 11, 3], [0, 0, 9, 12, 2], [2, 1, 6, 9, 2]].forEach(function (b, i) {
      P.box(b[0], b[1], z, b[2], b[3], b[4], cols[i], { paint: function (f, u, v) { if (f === 'left' && i % 2 === 0 && u === b[2] - 2) return C.white; if (f === 'right' && v === b[4] - 1 && i !== 2) return C.cream; return null; } });
      z += b[4];
    });
    // 펼쳐 엎은 책
    P.box(0, 15, 0, 10, 7, 1, R.red); P.box(1, 15, 1, 4, 6, 1, PAPER, { paint: function (f, u, v) { return f === 'top' && v % 2 ? C.slate4 : null; } }); P.box(5, 15, 1, 4, 6, 1, PAPER, { paint: function (f, u, v) { return f === 'top' && v % 2 && u < 3 ? C.slate4 : null; } });
    P.box(3, 17, 2, 6, 1, 1, R.amber, { noHL: true }); // 형광펜
    return P.sprite();
  }
  function booksFloor() { // 바닥 책 무더기
    var P = new ISO.Painter(100);
    var cols = [R.green, R.cream, R.blue, R.red, R.amber, R.plum, R.cream, R.blue, R.red];
    var z = 0;
    [[0, 0, 11, 9, 3], [1, 0, 10, 8, 2], [0, 1, 11, 8, 3], [1, 1, 9, 7, 2], [0, 0, 10, 9, 3], [2, 1, 8, 7, 2], [1, 0, 9, 8, 3]].forEach(function (b, i) {
      P.box(b[0], b[1], z, b[2], b[3], b[4], cols[i], { paint: function (f, u, v) { if (f === 'right' && v === 1) return C.cream; if (f === 'left' && u === 1) return C.white; return null; } });
      z += b[4];
    });
    // 옆에 기댄 책 세 권
    P.box(12, 0, 0, 2, 8, 11, R.blue); P.box(14, 0, 0, 2, 8, 9, R.amber); P.box(16, 1, 0, 3, 7, 6, R.red);
    return P.sprite();
  }
  function lampSpr() {
    var P = new ISO.Painter(90);
    var SHADE = M(C.board3, C.board2, C.board1, C.board0, C.night0), BR = M(C.amb3, C.amb2, C.amb1, C.amb0, C.wood0);
    P.box(0, 0, 0, 8, 7, 2, BR, { paint: function (f, u, v) { return f === 'left' && u === 6 && v === 1 ? E.ledG : null; } });
    P.box(3, 2, 2, 2, 2, 20, BR, { noHL: true, paint: function (f, u, v) { return v === 10 ? C.amb0 : null; } });
    P.box(3, 3, 22, 2, 6, 2, BR, { noHL: true });            // 팔(앞으로)
    P.box(1, 7, 19, 9, 10, 5, SHADE, { paint: function (f, u, v) { if (f !== 'top' && v === 0) return C.board3; if (f !== 'top' && v === 4) return C.board1; if (f === 'top' && (u + v) % 5 === 0) return C.board3; return null; } });
    P.box(4, 10, 24, 3, 3, 1, BR);
    // 갓 아래 불빛
    for (var u = 0; u < 9; u++) for (var v = 0; v < 10; v++) { var d = Math.abs(u - 4) + Math.abs(v - 4.5); if (d < 5) P.dot(1 + u, 7 + v, 18, d < 2.5 ? E.lamp : d < 4 ? E.lamp2 : E.lamp3); }
    return P.sprite();
  }
  var LEAD_FACE = ['.kkkkkk.', 'kkkkkkkk', 'kssssssk', 'ksgssgsk', 'kssssssk', 'ksssmssk', '.kssssk.', 'bbbrrbbb', 'bbbbrbbb'];
  var ADV_FACE = ['..kkkkk.', '.kwwwwwk', 'kwssssswk', 'kgsgsgsk', 'kssssssk', 'kssmmssk', '.kssssk.', 'ccckkccc', 'ccccwccc'];
  function monitorSpr(st, frame) {
    var P = new ISO.Painter(110);
    P.box(7, 0, 0, 12, 6, 1, BLACK);
    P.box(12, 1, 1, 2, 2, 6, BLACK, { noHL: true });
    var call = frame === 'call' || frame === 'lead', FACE = frame === 'lead' ? LEAD_FACE : ADV_FACE;
    P.box(0, 2, 6, 25, 2, 18, BLACK, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (v === 1 && u === 21) return E.ledG;
      if (u < 2 || u > 22 || v < 3 || v > 16) return null;
      var su = Math.floor((u - 2) * 19 / 21), sv = Math.floor((v - 3) * 12 / 14); // 0..18, 0..11
      if (sv === 11) return su < 3 ? E.scrR : su > 15 ? E.scr1 : E.scr;         // 제목 줄
      if (call && su >= 10 && su < 18 && sv >= 1 && sv < 10) {                // 영상 통화 칸
        var r = FACE[9 - sv - (sv > 8 ? 0 : 0)] || '', ch = r[su - 10];
        var map = { k: E.city, w: E.scrW, s: '#f4c79e', g: E.city, m: '#d08a68', c: E.scr1, b: C.blue2, r: C.red2 };
        if (ch && ch !== '.') return map[ch] || E.scr; return E.scr1;
      }
      // 막대그래프와 산점도
      if (su < 9 && sv < 10) {
        if (sv === 0) return E.scr2;
        if (su === 0) return E.scr2;
        var bh = [0, 3, 5, 4, 7, 6, 8, 5, 9][su];
        if (su % 2 === 1 && sv <= bh) return su === 7 ? E.scrR : E.scrG;
        if (su % 2 === 0 && sv === bh + 1) return E.scrY;
        return E.scr;
      }
      if (su >= 10 && sv < 10) {
        if (sv === 0 || su === 10) return E.scr2;
        var lx = su - 10, ly = sv;
        if (Math.abs(ly - (1 + lx * 0.9)) < 0.5) return frame === 1 ? E.scrW : E.scrY; // 회귀선
        if (hash(su, sv) < 0.22 && Math.abs(ly - (1 + lx * 0.9)) < 3) return E.scrW;
        return E.scr;
      }
      if (sv === 10) return (su % 4 === 1 && frame === 1) ? E.scrW : E.scr1;
      return E.scr;
    } });
    // 메모 한 장
    P.dot(24, 4, 22, C.amb3); P.dot(24, 4, 21, C.amb3); P.dot(24, 4, 20, C.amb3); P.dot(24, 3, 21, C.amb3);
    return P.sprite();
  }
  function laptopSpr(mail, frame) {
    var P = new ISO.Painter(90);
    P.box(0, 3, 0, 16, 10, 1, MET, { paint: function (f, u, v) {
      if (f === 'top' && v > 0 && v < 6 && u > 0 && u < 15) return (u + v) % 2 ? C.slate3 : C.slate4;
      if (f === 'top' && v >= 7 && u > 5 && u < 10) return C.slate5;
      return null;
    } });
    P.box(0, 2, 1, 16, 1, 11, MET, { paint: function (f, u, v) {
      if (f !== 'left' || u < 1 || u > 14 || v < 1 || v > 9) return null;
      if (u === 13 || u === 14 || v === 9) return u === 14 ? E.scr1 : E.scr;
      var su = u - 1, sv = v - 1; // 0..11, 0..7
      if (mail) {
        if (sv === 7) return E.scr1;
        if (su < 3) return sv === 5 ? E.scrW : E.scr;
        if (sv === 5 && su > 3) return frame === 1 ? E.scrW : E.scrY;           // 고른 메일
        if (sv === 3 || sv === 1) return su % 3 ? E.scr2 : E.scr1;
        if (su >= 8 && su <= 10 && sv >= 2 && sv <= 4) return E.scrY;           // 봉투
        return E.scrW;
      }
      if (sv === 7) return E.scr1;
      if (su === 0 || su === 11) return E.scr2;
      if (sv % 2 === 0 && su > 1 && su < 10 && (su + sv * 3) % 7) return E.scr1;
      if (frame === 1 && sv === 2 && su === 7) return E.scr;
      return E.scrW;
    } });
    return P.sprite();
  }
  function msSpr() { // 원고 뭉치 두 무더기 + 집게
    var P = new ISO.Painter(70);
    for (var i = 0; i < 6; i++) P.box(i % 2, (i * 3) % 2, i, 8, 10, 1, PAPER, { noHL: i < 5, paint: function (f, u, v) { if (f === 'top' && v % 2 === 0 && u > 0 && u < 7 && (u + v) % 5) return C.slate4; return null; } });
    P.box(3, 0, 6, 2, 2, 1, BLACK, { noHL: true });
    for (var j = 0; j < 3; j++) P.box(10 + (j % 2), 2, j, 7, 9, 1, PAPER, { noHL: j < 2 });
    P.dot(13, 4, 3, C.blue1); P.dot(14, 4, 3, C.blue1);
    return P.sprite();
  }
  function reviewSpr() { // 빨간 줄 그은 심사서 + 빨간 펜
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 10, 8, 1, PAPER, { noHL: true, paint: function (f, u, v) {
      if (f !== 'top') return null;
      if (u === 0 || v === 0 || u === 9 || v === 7) return null;
      if (v % 2 === 1 && u > 0 && u < 9) { if ((v === 3 || v === 5) && u > 1 && u < 8) return C.red2; return (u + v) % 4 ? C.slate4 : C.white; }
      if (u === 8 && v === 2) return C.red2;
      return C.white;
    } });
    P.box(2, 9, 0, 9, 1, 1, R.red, { noHL: true }); P.dot(11, 9, 1, C.slate5);
    return P.sprite();
  }
  function mugSpr(steam) {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 4, 4, 5, M(C.white, C.white, C.cream, C.sand2, C.slate3), { paint: function (f, u, v) { if (f === 'left' && v === 2 && u === 1) return C.red2; return null; } });
    P.dot(1, 1, 5, C.wood0); P.dot(2, 1, 5, C.wood1); P.dot(1, 2, 5, C.wood1); P.dot(2, 2, 5, C.wood0);
    P.dot(4, 2, 3, C.cream); P.dot(5, 2, 3, C.sand2); P.dot(4, 2, 1, C.cream);
    return P.sprite();
  }
  function pensSpr() { // 연필꽂이 + 포스트잇 묶음
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 4, 4, 5, R.blue);
    P.box(1, 1, 5, 1, 1, 4, R.red, { noHL: true }); P.box(2, 1, 5, 1, 1, 5, R.amber, { noHL: true }); P.box(1, 2, 5, 1, 1, 3, MET, { noHL: true });
    P.box(5, 1, 0, 4, 4, 3, R.amber, { paint: function (f, u, v) { return f !== 'top' && v % 1 === 0 && v < 2 ? C.amb2 : null; } });
    return P.sprite();
  }
  function phoneSpr() {
    var P = new ISO.Painter(30);
    P.box(0, 0, 0, 3, 6, 1, BLACK, { paint: function (f, u, v) { return f === 'top' && u === 1 && v > 0 && v < 5 ? E.scr1 : null; } });
    return P.sprite();
  }
  function nameplate(st) {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 12, 3, 3, DWOOD, { paint: function (f, u, v) { if (f === 'left' && v > 0 && v < 3 && u > 0 && u < 11) return v === 1 && u % 2 ? C.amb1 : C.amb3; return null; } });
    return P.sprite();
  }
  function coatRack() {
    var P = new ISO.Painter(120);
    P.box(-3, -3, 0, 8, 8, 2, DWOOD);
    P.box(0, 0, 2, 2, 2, 44, DWOOD, { noHL: true });
    P.box(-2, 0, 44, 6, 2, 1, DWOOD, { noHL: true }); P.box(0, -2, 41, 2, 6, 1, DWOOD, { noHL: true });
    // 출근복: 흰 셔츠 위에 남색 재킷, 넥타이 — 화면에 바로 찍는 손그림
    var jacket = ISO.grid([
      '....kkkkkkk....',
      '...kbbkwwkbbk..',
      '..kbbbkwrwkbBk.',
      '.kbbbbkwrwkbBBk',
      '.kbbbbbkrkbbBBk',
      '.kbBbbbkrkbbBBk',
      '.kbBbbbkkkbbBBk',
      '.kbBbbbbbbbbBBk',
      '.kbBbybbbbbbBBk',
      '.kbBbbbbbbbbBBk',
      '.kbBbbbbbbbybBk',
      '.kbBbbbbbbbbBBk',
      '.kbBbbbbbbbbBBk',
      '..kkbbbbbbbBkk.',
      '....kkkkkkkk...'
    ], { k: C.night0, b: C.blue1, B: C.blue0, w: C.white, r: C.red1, y: C.slate5 });
    P.b.blit(jacket, P.ox - 9, P.oy - 44);
    // 사원증 줄과 카드
    var badge = ISO.grid(['l...l', '.l.l.', '..l..', '.kkk.', 'kwwwk', 'kwswk', 'kwwwk', 'kblbk', '.kkk.'], { l: C.blue2, k: C.night0, w: C.white, s: C.skin1, b: C.blue1 });
    P.b.blit(badge, P.ox + 3, P.oy - 42);
    // 목도리 하나
    P.b.blit(ISO.grid(['kk', 'rk', 'rk', 'Rk', 'rk', 'kk'], { k: C.red0, r: C.red2, R: C.pink }), P.ox - 1, P.oy - 40);
    return P.sprite();
  }
  function bagSpr() {
    var P = new ISO.Painter(50);
    var BG = M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0);
    P.box(0, 0, 0, 9, 4, 9, BG, { paint: function (f, u, v) { if (f === 'left' && v === 6) return C.slate1; if (f === 'left' && u === 4 && v === 5) return C.amb2; return null; } });
    P.box(2, 1, 9, 5, 2, 2, BG, { noHL: true, noTop: true });
    P.box(3, 1, 10, 3, 1, 1, BLACK, { noHL: true });
    return P.sprite();
  }
  function shelfSpr(fill) { // 왼쪽 벽 붙박이 책장: 앞면(+X) 보임. fill 0~4 칸 채움
    var P = new ISO.Painter(160);
    var spines = [C.red1, C.blue1, C.amb2, C.leaf1, C.plum, C.cream, C.blue2, C.red2, C.leaf2, C.amb1, C.lilac, C.slate4, C.white];
    var H = 46, Dp = 34;
    P.box(0, 0, 0, 10, Dp, H, DWOOD, { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u === 0 || u === Dp - 1 || v === 0 || v === H - 1 || v === 1) return C.wood1;
      var sh = Math.floor((v - 2) / 11), sv = (v - 2) % 11;
      if (sv === 0) return C.wood3;
      if (sv === 10) return C.wood2;
      var shelf = 3 - sh; // 위에서부터 0
      var filled = shelf < fill ? 1 : shelf === fill ? 0.35 : 0;
      var uu = u - 1, len = Dp - 2;
      if (uu > len * filled) return sv > 7 ? C.wood0 : C.wood1; // 빈 칸(안쪽 그늘)
      var idx = Math.floor(uu / 2) + sh * 17, col = spines[(idx * 7) % spines.length], tall = 6 + (idx * 5) % 4;
      if ((idx % 9) === 4) { // 서류 상자
        if (uu % 2 === 0 && Math.floor(uu / 2) % 9 === 4) {}
        return sv > 7 ? C.cream : sv === 5 ? C.slate3 : C.sand3;
      }
      if (sv > tall) return C.wood0;
      if (uu % 2 === 1 && sv === tall - 2) return C.white;
      if (uu % 2 === 1 && sv === 2 && idx % 3 === 0) return C.amb3;
      return col;
    } });
    // 맨 위에 올린 상자와 화분 받침
    P.box(1, 4, H, 8, 10, 6, M(C.sand3, C.sand2, C.sand1, C.sand0, C.wood0), { paint: function (f, u, v) { return f === 'right' && v === 3 && u > 2 && u < 7 ? C.wood0 : null; } });
    P.box(2, 20, H, 7, 9, 3, R.cream);
    return P.sprite();
  }
  function bedSpr() { // 머리는 왼쪽 벽(X=0) 쪽
    var P = new ISO.Painter(160);
    P.box(0, 0, 0, 44, 28, 7, DWOOD);
    P.box(0, 0, 7, 3, 28, 12, DWOOD, { paint: function (f, u, v) { return f === 'right' && v === 9 ? C.wood3 : null; } }); // 머리판
    P.box(3, 1, 7, 40, 26, 3, M(C.white, C.cream, C.sand3, C.sand2, C.slate3));            // 매트리스
    P.box(4, 4, 10, 8, 20, 3, M(C.white, C.white, C.cream, C.slate5, C.slate3), { paint: function (f, u, v) { return f === 'top' && u === 4 ? C.slate5 : null; } }); // 베개
    // 이불(구겨짐)
    P.box(14, 0, 10, 30, 28, 3, M(C.blue3, C.blue2, C.blue1, C.blue0, C.night0), { paint: function (f, u, v) {
      if (f === 'top') { var w = (u * 2 + v * 3) % 11; if (w === 0) return C.blue1; if (w === 1) return C.blue3; if (u < 3) return C.blue3; if ((u + v * 2) % 13 === 0) return C.white; }
      if (f === 'left' && v === 0) return C.blue0;
      return null;
    } });
    P.box(14, 2, 13, 6, 24, 1, M(C.blue3, C.blue3, C.blue2, C.blue1, C.night0)); // 접힌 이불 끝
    // 휴대전화(충전 중)
    P.box(22, 18, 13, 3, 5, 1, BLACK, { paint: function (f, u, v) { return f === 'top' && u === 1 && v > 0 && v < 4 ? E.scr1 : null; } });
    // 이불 위 책 한 권
    P.box(32, 6, 13, 6, 8, 1, R.amber);
    return P.sprite();
  }
  function cabinetSpr(thermos) { // 낮은 장 + 프린터 + 전기포트 + 머그
    var P = new ISO.Painter(130);
    P.box(0, 0, 0, 26, 14, 12, LWOOD, { paint: function (f, u, v) { if (f === 'left') { if (u === 13) return C.wood1; if ((u === 11 || u === 15) && v === 7) return C.slate5; if (v === 0) return C.wood1; } return null; } });
    // 프린터
    P.box(1, 1, 12, 15, 11, 6, M(C.white, C.slate5, C.slate4, C.slate3, C.slate1), { paint: function (f, u, v) {
      if (f === 'left' && v === 2 && u > 1 && u < 13) return C.slate2;
      if (f === 'top' && v > 7 && u > 10 && u < 14) return v === 9 && u === 12 ? E.ledG : C.slate3;
      return null;
    } });
    P.box(3, 9, 15, 10, 4, 1, PAPER, { noHL: true });                    // 나온 종이
    P.box(3, 2, 18, 10, 6, 1, PAPER, { noHL: true, paint: function (f, u, v) { return f === 'top' && v % 2 && u % 3 ? C.slate4 : null; } });
    // 전기포트
    P.box(18, 3, 12, 6, 6, 1, BLACK);
    P.box(18, 3, 13, 6, 6, 8, M(C.white, C.slate5, C.slate4, C.slate3, C.slate1), { paint: function (f, u, v) { if (f === 'left' && u === 1 && v > 1 && v < 6) return C.blue2; return null; } });
    P.box(19, 4, 21, 4, 4, 1, BLACK);
    P.dot(24, 8, 14, E.led);                                                 // 불 들어온 단추
    // 머그 둘(보온병 해에는 하나 더 + 보온병)
    P.box(19, 10, 12, 3, 3, 4, R.amber); P.dot(19, 10, 16, C.wood0);
    if (thermos) { P.box(23, 10, 12, 3, 3, 4, R.blue); P.box(14, 11, 18, 2, 2, 0, R.blue); P.box(0, 11, 12, 3, 3, 11, R.red, { paint: function (f, u, v) { return f !== 'top' && v === 8 ? C.slate4 : null; } }); }
    return P.sprite();
  }
  function rackSpr() { // 빨래 건조대
    var P = new ISO.Painter(110);
    [[0, 0], [0, 10], [28, 0], [28, 10]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 17, MET, { noHL: true }); });
    P.box(0, 0, 17, 29, 1, 1, MET, { noHL: true }); P.box(0, 10, 17, 29, 1, 1, MET, { noHL: true });
    var cl = [[2, 0, 7, 10, M(C.blue3, C.blue3, C.blue2, C.blue1, C.night0)], [10, 0, 5, 6, M(C.white, C.white, C.cream, C.slate5, C.slate3)], [16, 0, 8, 11, M(C.pink, C.pink, C.red2, C.red1, C.red0)], [25, 0, 2, 4, R.amber],
      [3, 10, 6, 7, M(C.white, C.white, C.slate5, C.slate4, C.slate2)], [11, 10, 9, 9, M(C.leaf3, C.leaf2, C.leaf1, C.leaf0, C.night0)], [22, 10, 3, 5, R.plum]];
    cl.forEach(function (c) { P.box(c[0], c[1], 17 - c[3], c[2], 1, c[3], c[4], { noHL: true, paint: function (f, u, v) { return v === c[3] - 1 ? c[4].hl : null; } }); });
    return P.sprite();
  }
  function fridgeSpr() { // 작은 냉장고 + 전자레인지(시계 불빛)
    var P = new ISO.Painter(90);
    var WH2 = M(C.white, C.slate6, C.slate5, C.slate4, C.slate2);
    P.box(0, 0, 0, 12, 12, 22, WH2, { paint: function (f, u, v) {
      if (f === 'left') { if (v === 13) return C.slate4; if (u === 10 && (v === 16 || v === 9)) return C.slate3; if (u > 2 && u < 5 && v > 15 && v < 19) return C.amb3; if (u > 5 && u < 8 && v > 4 && v < 8) return C.pink; if (u === 2 && v > 3 && v < 7) return C.blue3; }
      return null;
    } });
    P.box(0, 1, 22, 12, 10, 7, BLACK, { paint: function (f, u, v) {
      if (f === 'left') { if (u > 0 && u < 8 && v > 0 && v < 6) return (u + v) % 4 === 0 ? C.slate3 : C.slate1; if (u >= 9 && u <= 10 && v === 4) return E.scrG; if (u === 9 && v === 2) return C.slate3; }
      return null;
    } });
    P.box(2, 3, 29, 6, 5, 2, R.amber); // 위에 올린 컵라면 상자
    return P.sprite();
  }
  function cushionSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 9, 9, 2, M(C.amb3, C.amb2, C.amb1, C.amb0, C.wood0), { paint: function (f, u, v) { return f === 'top' && (u === 4 || v === 4) ? C.amb1 : null; } });
    return P.sprite();
  }
  function binSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 7, 7, 8, MET, { paint: function (f, u, v) { if (f !== 'top' && (u + v) % 2 === 0 && v > 0 && v < 7) return C.slate2; return null; } });
    P.box(1, 1, 8, 2, 2, 2, PAPER); P.box(3, 2, 8, 3, 3, 2, PAPER); P.box(2, 4, 9, 2, 2, 1, R.cream);
    return P.sprite();
  }
  function ballSpr(i) {
    var s = ISO.grid(i % 2 ? ['.kk.', 'kwck', 'kccl', '.ll.'] : ['.kkk.', 'kwwck', 'kwccl', '.lll.'], { k: C.slate3, w: C.white, c: C.cream, l: C.slate4 });
    s.ax = 2; s.ay = 3; return s;
  }
  function plantSpr() {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 8, 8, 9, M(C.white, C.cream, C.sand3, C.sand2, C.wood0), { paint: function (f, u, v) { return f !== 'top' && v === 7 ? C.sand1 : null; } });
    P.box(1, 1, 9, 6, 6, 1, R.soil, { noHL: true });
    var s = ISO.grid(['.....k.kk.......', '....kGkkGk..kk..', '..kkGgGkgGkkGGk.', '.kGGgkGgGGkGgGk.', 'kGgHGkgGgkGHGgk.', 'kgGGgGkgGkGgGgk.', '.kgkgGgkGgGgGk..', '..kkkgGgGgkkk...', '.kGGkkgkgkkGGk..', 'kGHgGkkgkkGgHGk.', '.kgGgk.k..kgGk..', '..kk...k...kk...', '.......k........'], { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 10 - s.h + 2);
    return P.sprite();
  }
  function offprintsSpr(n) {
    var P = new ISO.Painter(60);
    var z = 0;
    for (var i = 0; i < 2 + n * 3; i++) {
      var col = [C.blue1, C.red1, C.leaf1, C.plum][i % 4];
      P.box(i % 2, (i * 5) % 2, z, 8, 11, 1, PAPER, { noHL: true, paint: function (f, u, v) { if (f === 'top' && v > 7) return col; if (f !== 'top') return v === 0 && u % 3 === 0 ? col : null; return null; } });
      z += 1;
    }
    return P.sprite();
  }
  function shoesSpr() {
    var s = ISO.grid([
      '.kkk.....kkk..',
      'kwwwk...kbbbk.',
      'kwwwwk.kbbbbbk',
      'kssssk.kBBBBBk',
      '.kkkk...kkkkk.'
    ], { k: C.night0, w: C.white, s: C.slate4, b: C.wood1, B: C.wood0 });
    s.ax = 7; s.ay = 4; return s;
  }
  function boxSpr() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 9, 8, 7, M(C.sand3, C.sand2, C.sand1, C.sand0, C.wood0), { paint: function (f, u, v) { if (f === 'top' && v === 4) return C.amb3; if (f === 'left' && u > 1 && u < 5 && v > 1 && v < 4) return C.white; return null; } });
    return P.sprite();
  }

  /* ============ 바깥 ============ */
  var BRICK = M(C.sand2, C.red2, C.red1, C.red0, C.night0);
  function university() { // 뒤쪽 대학 본관 + 시계탑. 연구실 창 몇 개만 불
    var P = new ISO.Painter(820), reg = [];
    var STONE = M(C.slate5, C.sand2, C.sand1, C.sand0, C.night0);
    var winFace = function (x0, y0, z0, w, d, tall, seed) {
      return function (f, u, v) {
        if (f === 'top') return (u + v) % 7 === 0 ? C.slate2 : C.slate3;
        if (v < 4) return f === 'left' ? C.slate3 : C.slate2;
        if (v % 16 === 15) return f === 'left' ? C.sand2 : C.sand1;
        var fl = v % 16, col = u % 10;
        if (fl > 5 && fl < 13 && col > 2 && col < 8) {
          if (fl === 6) return C.slate4;
          var lit = hash((u / 10 | 0) * 13 + seed, (v / 16 | 0) * 7) < 0.24;
          if (lit) {
            var c = (col === 3 || fl === 12) ? E.win2 : E.win;
            var X = f === 'left' ? x0 + u : x0 + w - 1, Y = f === 'left' ? y0 + d - 1 : y0 + u;
            reg.push({ X: X, Y: Y, Z: z0 + v, c: c, g: seed * 1e4 + (u / 10 | 0) * 50 + (v / 16 | 0) });
            return c;
          }
          return (col + fl) % 5 === 0 ? C.blue1 : C.blue0;
        }
        return null;
      };
    };
    P.box(0, 0, 0, 380, 28, 66, STONE, { paint: winFace(0, 0, 0, 380, 28, 66, 3) });
    P.box(0, 0, 66, 380, 28, 3, M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0));
    // 옥상 기계실과 안테나, 간판 받침
    P.box(120, 4, 69, 40, 18, 10, M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0), { paint: function (f, u, v) { return f === 'left' && v > 3 && v < 7 && u % 6 < 3 ? C.slate1 : null; } });
    P.box(240, 8, 69, 3, 3, 22, MET, { noHL: true }); P.dot(241, 9, 91, E.led);
    P.box(40, 6, 69, 14, 14, 6, M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0));
    var s = P.sprite(); s.wins = reg; return s;
  }
  function villa() { // 골목 왼쪽 4층 빌라, 1층은 편의점. 앞면은 +X 쪽
    var P = new ISO.Painter(360), reg = [];
    var VW = M(C.white, C.cream, C.slate5, C.sand3, C.slate2);
    P.box(0, 0, 0, 40, 120, 58, VW, { paint: function (f, u, v) {
      if (f === 'top') return (u + v) % 9 === 0 ? C.slate4 : C.slate5;
      if (f === 'left') { if (v % 14 === 13) return C.slate4; if (v > 17 && (u % 14) > 4 && (u % 14) < 10 && (v % 14) > 3 && (v % 14) < 10) return C.blue0; return null; }
      // 앞면(right): u = Y 0..119
      if (v < 16) {
        if (u >= 56 && u < 116) { // 편의점 유리
          if (v === 15 || v === 14) return u % 2 ? E.sign : E.sign1;           // 간판 띠
          if (v === 13) return E.store2;
          if (u === 56 || u === 115 || u === 86 || v === 0) return C.slate2;
          if (u >= 76 && u < 86 && v < 12) return v === 11 || u === 76 ? C.slate2 : (u === 84 && v === 5) ? C.slate4 : E.store1; // 문
          if (v === 4 || v === 8) return E.store2;                               // 선반
          if (v > 0 && v < 12 && (v === 3 || v === 7 || v === 11)) { var k = hash(u, v) ; return k < 0.3 ? E.ad : k < 0.55 ? E.scrY : k < 0.8 ? E.ad1 : E.scrG; }
          return v > 10 ? E.store : E.store1;
        }
        if (u >= 10 && u < 24 && v < 12) return v === 11 || u === 10 || u === 23 ? C.slate2 : u === 17 ? C.slate2 : C.slate3; // 빌라 현관 문
        if (u >= 28 && u < 36 && v > 4 && v < 11) return (u + v) % 2 ? C.slate4 : C.slate3; // 우편함
        if (v === 0) return C.slate3;
        return null;
      }
      if (v % 14 === 1) return C.slate4;
      // 위층 창
      var fl = Math.floor((v - 16) / 14), fv = (v - 16) % 14, wi = Math.floor(u / 14), wu = u % 14;
      if (wu > 2 && wu < 12 && fv > 3 && fv < 12) {
        if (fv === 4) return C.slate3;
        var lit = hash(wi * 3 + 1, fl * 5 + 2) < 0.42;
        if (wu === 7) return lit ? E.win2 : C.slate3;
        if (lit) {
          var curtain = hash(wi, fl) < 0.5 && (wu === 3 || wu === 4 || wu === 11);
          var c = curtain ? E.win2 : (fv > 9 ? E.win3 : E.win);
          reg.push({ X: 39, Y: u, Z: v, c: c, g: 500 + wi * 10 + fl });
          return c;
        }
        return (wu + fv) % 6 === 0 ? C.blue1 : C.blue0;
      }
      if (wu === 1 && fv > 2 && fv < 7 && (wi + fl) % 3 === 0) return C.slate4;  // 실외기 자리
      return null;
    } });
    // 편의점 차양
    P.box(40, 56, 15, 4, 60, 1, M(C.leaf3, C.leaf2, C.leaf1, C.leaf0, C.night0), { paint: function (f, u, v) { return f === 'top' && u % 6 < 3 ? C.white : null; } });
    // 옥상: 물탱크와 난간
    P.box(4, 8, 58, 10, 10, 8, M(C.blue3, C.blue2, C.blue1, C.blue0, C.night0));
    P.box(0, 0, 58, 40, 1, 3, CONC); P.box(39, 0, 58, 1, 120, 3, CONC);
    P.box(20, 70, 58, 2, 2, 14, MET, { noHL: true }); P.box(16, 70, 70, 10, 1, 1, MET, { noHL: true });
    // 실외기
    [[40, 4, 30], [40, 46, 44], [40, 90, 30]].forEach(function (a) { P.box(a[0], a[1], a[2], 4, 8, 6, MET, { paint: function (f, u, v) { if (f === 'right' && (u - 4) * (u - 4) + (v - 3) * (v - 3) < 6) return C.slate2; return null; } }); });
    var s = P.sprite(); s.wins = reg; return s;
  }
  function streetLamp(dir) { // dir: 'X' 면 팔이 −X 로, 'Y' 면 +Y 로
    var P = new ISO.Painter(120);
    P.box(-1, -1, 0, 4, 4, 3, BLACK);
    P.box(0, 0, 3, 2, 2, 44, M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0), { noHL: true, paint: function (f, u, v) { return v === 20 ? C.slate4 : null; } });
    if (dir === 'X') { P.box(-8, 0, 45, 9, 2, 1, BLACK, { noHL: true }); P.box(-12, -1, 43, 6, 4, 3, BLACK); for (var i = 0; i < 5; i++) P.dot(-11 + i, 0 + (i & 1), 42, i % 2 ? E.lamp2 : E.lamp); }
    else { P.box(0, 1, 45, 2, 9, 1, BLACK, { noHL: true }); P.box(-1, 8, 43, 4, 6, 3, BLACK); for (var j = 0; j < 5; j++) P.dot(0 + (j & 1), 9 + j, 42, j % 2 ? E.lamp2 : E.lamp); }
    return P.sprite();
  }
  function pole() {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 3, 3, 64, CONC, { noHL: true, paint: function (f, u, v) { if (v === 18 || v === 19) return C.amb2; if (v > 8 && v < 16 && f === 'left') return v % 2 ? C.white : C.slate3; return null; } });
    P.box(-7, 0, 56, 17, 2, 2, DWOOD);
    P.box(-6, 0, 58, 1, 1, 1, C ? M(C.white, C.white, C.slate5, C.slate4, C.slate2) : null); P.box(8, 0, 58, 1, 1, 1, M(C.white, C.white, C.slate5, C.slate4, C.slate2));
    P.box(3, -1, 40, 5, 5, 9, MET, { paint: function (f, u, v) { return v === 2 ? C.slate3 : null; } });
    return P.sprite();
  }
  function busStop() { // 큰길 가 정류장, 열린 쪽 +Y
    var P = new ISO.Painter(140);
    var GL = M(C.blue3, C.blue3, C.blue2, C.blue1, C.slate2);
    P.box(0, 0, 0, 2, 2, 24, MET, { noHL: true }); P.box(30, 0, 0, 2, 2, 24, MET, { noHL: true });
    P.box(0, 0, 2, 32, 1, 20, GL, { noHL: true, paint: function (f, u, v) { if (f === 'left' && (u - v + 40) % 13 === 0) return C.white; if (v === 10) return C.slate3; return null; } });
    P.box(3, 2, 6, 24, 4, 1, LWOOD); [4, 25].forEach(function (x) { P.box(x, 3, 0, 1, 1, 6, MET, { noHL: true }); });
    // 광고판(빛)
    P.box(32, 0, 2, 2, 12, 20, BLACK, { paint: function (f, u, v) {
      if (f !== 'right' || u < 1 || u > 10 || v < 2 || v > 18) return null;
      if (v > 13) return E.ad2; if (v > 8) return (u + v) % 3 ? E.ad1 : E.scrW; if (u > 3 && u < 8 && v > 3) return E.ad;
      return E.ad2;
    } });
    P.box(-2, -2, 24, 38, 14, 2, M(C.slate5, C.slate4, C.slate3, C.slate2, C.night0));
    // 정류장 표지
    P.box(40, 8, 0, 1, 1, 30, MET, { noHL: true });
    var sign = ISO.grid(['.kkkk.', 'kbbbbk', 'kbwwbk', 'kbbbbk', '.kkkk.'], { k: C.night0, b: C.blue1, w: C.white });
    var p = ISO.proj(40, 8, 30); P.b.blit(sign, P.ox + p.x - 2, P.oy + p.y - 4);
    return P.sprite();
  }
  function postbox() {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 2, 2, 8, BLACK, { noHL: true });
    P.box(-2, -2, 8, 7, 7, 10, R.red, { paint: function (f, u, v) { if (f === 'right' && v === 7 && u > 1 && u < 6) return C.night0; if (f === 'left' && v === 4 && u > 1 && u < 5) return C.white; return null; } });
    P.box(-2, -2, 18, 7, 7, 1, R.red);
    return P.sprite();
  }
  function vending() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 7, 10, 22, M(C.red2, C.red1, C.red1, C.red0, C.night0), { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u > 0 && u < 9 && v > 9 && v < 20) { if (v % 3 === 0) return E.store2; return [E.ad, E.ad1, E.scrY, E.scrG, E.scrW][(u + (v / 3 | 0)) % 5]; }
      if (u > 1 && u < 8 && v > 2 && v < 6) return C.night0;
      if (u === 8 && v === 8) return E.ledG;
      return null;
    } });
    return P.sprite();
  }
  function treeSpr(big) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 3, 3, big ? 16 : 10, R.darkwood);
    var rows = ['.....kkkkk.....', '...kkGGgGGkk...', '..kGGgGHGgGGk..', '.kGgGHHGGGgGgk.', '.kGGGHGGgGHGgk.', 'kGgGGGGGgGGGgGk', 'kGGgGgGHGGgGGgk', 'kgGGGGgGGgGGGgk', 'kgggGGGGGGGggk.', '.kggggGGGgggk..', '..kkgggggggk...', '....kkkkkkk....'];
    var s = ISO.grid(rows, treeMap());
    var sc = big ? 2 : 1, top = big ? 14 : 8;
    for (var y = 0; y < s.h * sc; y++) for (var x = 0; x < s.w * sc; x++) {
      var c = s.d[Math.floor(y / sc) * s.w + Math.floor(x / sc)];
      if (c) P.b.d[(P.oy - top - s.h * sc + y) * P.b.w + P.ox - (s.w * sc >> 1) + x + 1] = c;
    }
    return P.sprite();
  }
  function campusWall() { // 캠퍼스 낮은 담 + 철책
    var P = new ISO.Painter(640);
    P.box(0, 0, 0, 420, 3, 5, BRICK, { paint: function (f, u, v) { return f === 'left' && (u + (v & 1) * 3) % 6 === 0 ? C.red0 : null; } });
    for (var i = 0; i < 420; i += 6) P.box(i, 1, 5, 1, 1, 7, BLACK, { noHL: true });
    P.box(0, 1, 11, 420, 1, 1, BLACK, { noHL: true });
    return P.sprite();
  }
  function bikeSpr() {
    var s = ISO.grid([
      '.......kk.....',
      '..kk....k.....',
      '...k...kk.....',
      '...kkkkkk.....',
      '.kkk...k.kkk..',
      'k...k.kkk...k.',
      'k.r.k..kk.r.k.',
      'k...k...k...k.',
      '.kkk.....kkk..'
    ], { k: C.slate1, r: C.slate4 });
    s.ax = 6; s.ay = 8; return s;
  }

  /* ============ 사람 ============ */
  var HEAD_F = ['.....kkkkkk.....', '....kjjhhhhk....', '...kjhhhhhhhk...', '..khhhhhhhhhHk..', '..khhhhhhhhhHk..', '..khHhhhhhHhHk..',
    '..kHshhshhssHk..', '..kSssssssssSk..', '..ksgegssgegsk..', '..kSssssssssSk..', '..kSsssmmsssSk..', '...kkSssssSkk...', '.....kSSSSk.....'];
  var HEAD_B = ['.....kkkkkk.....', '....kjjjhhhk....', '...kjjhhjhhhk...', '..khjhhhjhhhHk..', '..khhhhhhjhhHk..', '..khhjhhhhhHHk..',
    '..kHhhhhhhhHHk..', '.kshhhhhhhhHHsk.', '.kSHhhhhhhHHHSk.', '..kHHhhhhHHHHk..', '...kHHHHHHHHk...', '....kkSSSSkk....', '.....kSSSSk.....'];
  var BODY_F = ['...kkqcwwcCkk...', '..kqccwccwcCCk..', '.kqkccwccwcCkCk.', '.kqkccccccCCkCk.', '.kckcckkkkCCkCk.', '.kskccccccCCkSk.', '..kkccccccCCkk..'];
  var BODY_B = ['...kkCqqqqCkk...', '..kcCqqqqqqCCk..', '.kckcCqqqqCCkCk.', '.kckccCCCCCCkCk.', '.kckccccccCCkCk.', '.kSkccccccCCkSk.', '..kkccccccCCkk..'];
  var LEG_T = ['...kppppppPPk...', '...kpppkkPPPk...'];
  var LEGS = {
    s: ['...kppk..kPPk...', '...kppk..kPPk...', '..kwwwk..kwwWk..', '..kkkkk..kkkkk..'],
    a: ['...kppk..kPPk...', '..kwwwk..kPPk...', '..kkkkk.kwwWk...', '........kkkkk...'],
    b: ['...kppk..kPPk...', '...kppk.kwwWk...', '..kwwwk.kkkkk...', '..kkkkk.........']
  };
  var TYPE_A = ['...kkCqqqqCkk...', '..kcCqqqqqqCCk..', '.kccCcqqqqcCCCk.', 'kcckccccccCCkCCk', '.kk.kccccccCk.kk', '....kccccccCCk..', '...kkkkkkkkkkkk.'];
  var TYPE_B = ['...kkCqqqqCkk...', '..kcCqqqqqqCCk..', 'kcckcCqqqqcCkCCk', '.kk.kcccccCCk.kk', '....kccccccCCk..', '....kccccccCCk..', '...kkkkkkkkkkkk.'];
  function stretchRows() {
    var r = ['.k............k.', 'ksk..........kSk'];
    HEAD_B.forEach(function (row, i) {
      if (i === 0) r.push('kck..kkkkkk..kCk');
      else if (i === 1) r.push('kck.kjjhhhhk.kCk');
      else if (i === 2) r.push('kckkhjhhhhhhkkCk');
      else if (i <= 10) r.push('kc' + row.slice(2, 14) + 'Ck');
      else r.push('kck' + row.slice(3, 13) + 'kCk');
    });
    return r.concat(['.kkkkCqqqqCkkkk.', '..kcCqqqqqqCCk..', '..kccCCCCCCCCk..', '..kccccccccCCk..', '...kccccccCCk...', '...kkkkkkkkkkk..']);
  }
  var SLEEP = ['.....kkkkkk.....', '....kjjhhhhk....', '...khjhhhhhhk...', '.kkkhhhhhhhhHkk.', 'kcckhhhhhhhhHkCk', 'kcckHhhhhhhHHkCk', 'kcCkHHHHHHHHHkCk',
    '.kcCkqqqqqqkCCk.', '..kcCqqqqqqCCk..', '..kccCCCCCCCCk..', '..kccccccccCCk..', '...kkkkkkkkkkk..'];
  /* 앉아서 타자: 책상 쪽(화면 오른쪽 위)으로 돌린 3/4 옆모습. 얼굴·귀·안경·키보드 위 손이 보인다. 발까지 그린다. */
  var SIT_HEAD = [
    '....kkkkkk.......',
    '..kkjjjhhhkk.....',
    '.kjjhhhhhhhhk....',
    'kjhhhhhhhhhhhk...',
    'khhhhhhhhhhhhhk..',
    'khhhhhhhhhhjjhk..',
    'kHhhhhhhhhssssk..',
    'kHhhhhhSSsssssk..',
    'kHhhhhhSSsgegggk.',
    'kHHhhhhSSsgggsssk',
    '.kHHhhhhSssssssk.',
    '.kHHHhhhkSssmssk.',
    '..kHHHHkSssssk...',
    '...kkkkkSSSSkk...',
    '.......kSSSk.....'];
  var SIT_BODY_A = [
    '.....kkqqqqqqkk.......',
    '....kqcccccccqk.......',
    '...kqcccccccccck......',
    '...kcccccccccCckkkk...',
    '...kccccccccCcccccsk..',
    '...kcccccccCCkkkkkssk.',
    '...kCcccccCCk....kkk..',
    '...kkCCCCCCkpppppppk..',
    '....kkkkkkkpppppppPk..',
    '..........kkkkkkkpPk..',
    '................kpPk..',
    '................kpPk..',
    '...............kwwWk..',
    '...............kkkkk..'];
  var SIT_BODY_B = SIT_BODY_A.slice(0, 3).concat([
    '...kcccccccccCcccsk...',
    '...kccccccccCcckkssk..',
    '...kcccccccCCk...kkk..',
    '...kCcccccCCk.........']).concat(SIT_BODY_A.slice(7));
  function lay(layers, w, h) { // 글자 격자 겹치기
    var g = []; for (var y = 0; y < h; y++) g.push(new Array(w + 1).join('.').split(''));
    layers.forEach(function (L) { L.rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var ch = r[x]; if (ch === '.') continue; var X = x + L.dx, Y = y + L.dy; if (X >= 0 && Y >= 0 && X < w && Y < h) g[Y][X] = ch; } }); });
    return g.map(function (r) { return r.join(''); });
  }
  function sitRows(kind) {
    if (kind === 'A') return SIT_HEAD.concat(SIT_BODY_A);
    if (kind === 'B') return SIT_HEAD.concat(SIT_BODY_B);
    var body = SIT_BODY_A.slice(0, 3).concat(['...kcccccccccCck......', '...kccccccccCCck......', '...kcccccccCCk........', '...kCcccccCCk.........']).concat(SIT_BODY_A.slice(7));
    if (kind === 'S') { // 기지개: 두 팔을 머리 위로
      var arm = []; for (var i = 0; i < 21; i++) arm.push(i === 0 ? '.kk...............kk.' : i === 1 ? 'kssk.............kssk' : i < 19 ? 'kcck.............kcck' : '.kcck...........kcck.');
      return lay([{ rows: arm, dx: 0, dy: 0 }, { rows: SIT_HEAD, dx: 3, dy: 5 }, { rows: body, dx: 2, dy: 20 }], 24, 34);
    }
    // 엎드려 잠: 머리를 책상 쪽으로 숙임
    return lay([{ rows: body, dx: 0, dy: 8 }, { rows: ['......kkkkkkkk', '...kkcccccccccsk', '..kcccccccccccssk', '..kkkkkkkkkkkkkk'], dx: 4, dy: 9 }, { rows: SIT_HEAD.slice(0, 11), dx: 6, dy: 2 }], 24, 30);
  }
  var pcache = {};
  function anchor(s) { s.ax = 8; s.ay = s.h - 1; return s; }
  var ME_MAP = { k: '#0c0c18', h: C.wood1, H: C.wood0, j: C.wood2, s: C.skin2, S: C.skin1, m: C.skin0, e: C.night0, g: C.slate1,
    c: C.amb1, C: C.amb0, q: C.amb2, w: C.white, W: C.slate4, p: C.slate2, P: C.slate1 };
  /* 주인공: 겨자색 후드, 안경, 회색 바지, 흰 운동화. pose: front0/1/2, back0/1/2, typeA/typeB, stretch, sleep, stand */
  function me(pose) {
    if (pcache['m' + pose]) return pcache['m' + pose];
    var rows;
    var lg = pose.slice(-1) === '1' ? LEGS.a : pose.slice(-1) === '2' ? LEGS.b : LEGS.s;
    if (pose.indexOf('front') === 0) rows = HEAD_F.concat(BODY_F, LEG_T, lg);
    else if (pose.indexOf('back') === 0) rows = HEAD_B.concat(BODY_B, LEG_T, lg);
    else if (pose === 'typeA' || pose === 'typeB' || pose === 'stretch' || pose === 'sleep') {
      rows = sitRows(pose === 'typeA' ? 'A' : pose === 'typeB' ? 'B' : pose === 'stretch' ? 'S' : 'Z');
      var sp = ISO.grid(rows, ME_MAP); sp.ax = pose === 'stretch' ? 10 : pose === 'sleep' ? 8 : 8; sp.ay = sp.h - 1;
      return (pcache['m' + pose] = sp);
    }
    else rows = HEAD_F.concat(BODY_F, LEG_T, LEGS.s);
    return (pcache['m' + pose] = anchor(ISO.grid(rows, ME_MAP)));
  }
  /* 지도교수: 희끗한 머리, 안경, 갈색 재킷과 넥타이 */
  var ADV_HF = ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhHhhhhHk...', '..khhsssssshHk..', '..khsssssssshk..', '..kSssssssssSk..',
    '..ksgegssgegsk..', '..kSssssssssSk..', '..kSssmmmmssSk..', '...kSssssssSk...', '....kkSSSSkk....', '.....kSSSSk.....'];
  var ADV_HB = ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhHk...', '..khhhhhhhhhHk..', '..khhhhhhhhHHk..', '..kHhhhhhhhHHk..',
    '.kshhhhhhhhHHsk.', '.kSHhhhhhhHHHSk.', '..kHHhhhhHHHHk..', '...kHHHHHHHHk...', '....kkSSSSkk....', '.....kSSSSk.....'];
  var ADV_BF = ['...kkcwwwwCkk...', '..kccwwnwwcCCk..', '.kckccwnwcCCkCk.', '.kckcccnccCCkCk.', '.kckcccccCCCkCk.', '.kskcccccCCCkSk.', '..kkcccccCCCkk..'];
  var ADV_BB = ['...kkccccCCkk...', '..kccccccCCCCk..', '.kckcccccCCCkCk.', '.kckcccccCCCkCk.', '.kckcccccCCCkCk.', '.kSkcccccCCCkSk.', '..kkcccccCCCkk..'];
  var ADV_MAP = { k: '#0c0c18', h: C.slate5, H: C.slate4, s: C.skin2, S: C.skin1, m: C.skin0, e: C.night0, g: C.slate2,
    c: C.wood2, C: C.wood1, w: C.white, n: C.red1, p: C.night2, P: C.night1, W: C.wood0 };
  function advisor(pose) {
    if (pcache['a' + pose]) return pcache['a' + pose];
    var lg = pose.slice(-1) === '1' ? LEGS.a : pose.slice(-1) === '2' ? LEGS.b : LEGS.s;
    var map = Object.assign({}, ADV_MAP); map.w = C.white;
    var lgm = lg.map(function (r) { return r.replace(/w/g, 'W'); });
    var rows = pose.indexOf('back') === 0 ? ADV_HB.concat(ADV_BB, LEG_T, lgm) : ADV_HF.concat(ADV_BF, LEG_T, lgm);
    return (pcache['a' + pose] = anchor(ISO.grid(rows, map)));
  }
  /* 택배 기사: 모자, 조끼, 상자를 든 앞모습 */
  var COU_HF = ['................', '....kkkkkkk.....', '...kaaaaaaaAk...', '..kaaaaaaaaaAk..', '..kaaaaaaaaaAk..', '.kAAAAAAAAAAAk..', '..khssssssssHk..',
    '..kSsessssesSk..', '..kSsessssesSk..', '..kSssssssssSk..', '..kSsssmmsssSk..', '...kkSssssSkk...', '.....kSSSSk.....'];
  var COU_HB = ['................', '....kkkkkkk.....', '...kaaaaaaaAk...', '..kaaaaaaaaaAk..', '..kaaaaaaaaaAk..', '..kAAAAAAAAAAk..', '..khhhhhhhhHHk..',
    '.kshhhhhhhhHHsk.', '.kSHhhhhhhHHHSk.', '..kHHhhhhHHHHk..', '...kHHHHHHHHk...', '....kkSSSSkk....', '.....kSSSSk.....'];
  var COU_BOX = ['...kkcccccCkk...', '..kcccccccCCCk..', '.kkkkkkkkkkkkkk.', '.kbbbbtbbbbBBBk.', '.kbbbbtbbbbBBBk.', '.ksbbbtbbbbBBSk.', '.kkkkkkkkkkkkkk.'];
  var COU_BB = ['...kkccccCCkk...', '..kccccccCCCCk..', '.kckcvvvvCCCkCk.', '.kckcvvvvCCCkCk.', '.kckcccccCCCkCk.', '.kSkcccccCCCkSk.', '..kkcccccCCCkk..'];
  var COU_MAP = { k: '#0c0c18', a: C.leaf2, A: C.leaf1, h: C.wood1, H: C.wood0, s: C.skin2, S: C.skin1, m: C.skin0, e: C.night0,
    c: C.leaf2, C: C.leaf1, v: C.amb3, b: C.sand2, B: C.sand1, t: C.amb3, p: C.slate2, P: C.slate1, w: C.slate5, W: C.slate4 };
  function courier(pose) {
    if (pcache['c' + pose]) return pcache['c' + pose];
    var lg = pose.slice(-1) === '1' ? LEGS.a : pose.slice(-1) === '2' ? LEGS.b : LEGS.s;
    var rows = pose.indexOf('back') === 0 ? COU_HB.concat(COU_BB, LEG_T, lg) : COU_HF.concat(pose.indexOf('empty') >= 0 ? COU_BB : COU_BOX, LEG_T, lg);
    return (pcache['c' + pose] = anchor(ISO.grid(rows, COU_MAP)));
  }

  /* ============ 조명 ============ */
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  var BANDS = [
    { m: 0.42, t: '#131536', k: 0.42 },   // 0 바깥 어둠
    { m: 0.62, t: '#262a6a', k: 0.48 },   // 1 방 안 밤
    { m: 0.86, t: '#7a4632', k: 0.30 },   // 2 불빛 가장자리
    { m: 1.00, t: '#ffc66e', k: 0.20 },   // 3 불빛 한가운데
    { m: 0.72, t: '#3050a8', k: 0.38 },   // 4 찬 빛(모니터·달·편의점 가장자리)
    { m: 1.00, t: '#d6ecff', k: 0.12 }    // 5 편의점 앞 밝은 곳
  ];
  var QLIST = null;
  function qlist() {
    if (QLIST) return QLIST;
    QLIST = [];
    var add = function (h) { var v = ISO.hex(h); QLIST.push([v & 255, (v >> 8) & 255, (v >> 16) & 255, v]); };
    Object.keys(C).forEach(function (k) { add(C[k]); });
    Object.keys(X).forEach(function (k) { add(X[k]); });
    add('#0c0c18');
    return QLIST;
  }
  var MAPS = BANDS.map(function () { return new Map(); });
  function mapColor(v, band) {
    var B = BANDS[band], t = ISO.hex(B.t), k = B.k;
    var r = (v & 255) * B.m, g = ((v >> 8) & 255) * B.m, b = ((v >> 16) & 255) * B.m;
    var tr = t & 255, tg = (t >> 8) & 255, tb = (t >> 16) & 255;
    r += (tr - r) * k; g += (tg - g) * k; b += (tb - b) * k;
    var r0 = v & 255, g0 = (v >> 8) & 255, b0 = (v >> 16) & 255, lum = r0 * 0.3 + g0 * 0.55 + b0 * 0.15;
    if (band <= 1) { // 어두운 곳: 밝은 가장자리색은 달빛 받은 푸른 선, 외곽선은 가장 어두운 색으로 한 단 벌린다
      if (lum > 205) return ISO.hex(band === 1 ? X.rim : X.rim0);
      if (lum < 48) return ISO.hex('#08081a');
    }
    var L = qlist(), best = 0, bd = 1e9;
    for (var i = 0; i < L.length; i++) { var q = L[i], dr = q[0] - r, dg = q[1] - g, db = q[2] - b, d = 2 * dr * dr + 4 * dg * dg + 3 * db * db; if (d < bd) { bd = d; best = q[3]; } }
    return best;
  }
  function lightsFor(st, host) {
    var Ls = [];
    var add = function (X, Y, Z, r, i, kind, fy) { var p = host.screen(X, Y, Z); Ls.push({ x: p.x, y: p.y, r: r, i: i, kind: kind, fy: fy || 1 }); };
    if (st.lamp) {
      add(56, 24, 0, 70, 1.2, 'w', 2);        // 바닥 웅덩이
      add(48, 12, 32, 44, 1.0, 'w', 1.1);      // 책상과 벽
    } else add(60, 30, 0, 40, 0.35, 'w', 2);  // 스탠드 전: 천장 아닌 휴대전화 정도의 빛
    if (st.stats) add(66, 8, 22, 26, 0.8, 'c', 1.2);
    if (st.laptop) add(64, 16, 18, 18, 0.6, 'c', 1.2);
        add(62, 30, 18, 20, 1.3, 'w', 1);         // 스탠드 빛을 받은 주인공
    add(30, 92, 14, 10, 0.5, 'c', 1.2);         // 이불 위 휴대전화
    // 바깥
    add(-60, -80, GZ, 34, 0.9, 'w', 2); add(40, -80, GZ, 34, 0.9, 'w', 2);
    add(-50, 40, GZ, 64, 1.1, 'w', 2); add(-56, 38, 36, 20, 0.9, 'w', 1);
    add(30, RD + 34, GZ, 62, 1.05, 'w', 2); add(30, RD + 40, 36, 18, 0.9, 'w', 1);
    add(-80, 66, GZ, 60, 1.15, 's', 2); add(-86, 66, 4, 24, 0.8, 's', 1.4);
    add(-16, RD + 22, GZ, 30, 0.8, 'c', 2);
    add(-84, 108, GZ, 26, 0.7, 'c', 2);
    add(150, RD + 20, GZ, 56, 1.05, 'w', 2); add(-200, RD + 20, GZ, 56, 1.05, 'w', 2);
    add(40, RD + 100, GZ, 70, 0.9, 's', 2); add(-160, RD + 100, GZ, 60, 0.8, 's', 2); add(260, RD + 100, GZ, 60, 0.8, 's', 2);
    if (has(st, 'lamp')) { add(4, 62, has(st, 'shelf') ? 60 : 49, 30, 1.0, 'w', 1.2); add(10, 62, 0, 30, 0.7, 'w', 2); }
    if (has(st, 'monitor')) add(88, 4, 24, 16, 0.6, 'c', 1.2);
    return Ls;
  }
  function getLM(host) {
    var room = host.objs.room; if (!room) return null;
    var key = host.W + 'x' + host.H + '@' + host.cx + ',' + host.cy + '|' + host.sig;
    if (host._lm && host._lm.key === key) return host._lm;
    var W = host.W, H = host.H, band = new Uint8Array(W * H), mask = new Uint8Array(W * H);
    var spr = room.spr, p = host.screen(0, 0, 0), ox = p.x - spr.ax, oy = p.y - spr.ay;
    for (var j = 0; j < spr.h; j++) for (var i = 0; i < spr.w; i++) if (spr.d[j * spr.w + i]) { var x = ox + i, y = oy + j; if (x >= 0 && y >= 0 && x < W && y < H) mask[y * W + x] = 1; }
    var Ls = lightsFor(host.state || {}, host);
    /* 빛마다 또렷한 띠(밝음·중간), 경계는 등각 타원. 디더는 경계 ±1px 에만. 겹치면 큰 쪽을 쓴다(더하지 않음). */
    var TH = { w: [0.2, 0.52], c: [0.24, 9], s: [0.2, 0.55] };
    for (var y2 = 0; y2 < H; y2++) for (var x2 = 0; x2 < W; x2++) {
      var inside = mask[y2 * W + x2], best = { w: 0, c: 0, s: 0 }, grad = { w: 1, c: 1, s: 1 };
      for (var l = 0; l < Ls.length; l++) {
        var L = Ls[l], dx = x2 - L.x, dy = (y2 - L.y) * L.fy, d = Math.sqrt(dx * dx + dy * dy) / L.r;
        if (d >= 1) continue;
        var v = (1 - d) * L.i;
        if (v > best[L.kind]) { best[L.kind] = v; grad[L.kind] = L.i / L.r; }
      }
      var chk = (x2 + y2) & 1;
      var lvl = function (k) {
        var v = best[k], g = grad[k] * 1.1, t = TH[k], n = 0; if (!v) return 0;
        for (var q = 0; q < 2; q++) { var T = t[q]; if (v > T + g) n = q + 1; else if (v > T - g) { if (chk) n = q + 1; break; } else break; }
        return n;
      };
      var bd = inside ? 1 : 0, lw = lvl('w'), lc = lvl('c'), ls = lvl('s');
      if (ls === 2) bd = 5; else if (ls === 1 || lc >= 1) bd = 4;
      if (lw === 2) bd = 3; else if (lw === 1 && bd !== 5) bd = 2;
      band[y2 * W + x2] = bd;
    }
    host._lm = { key: key, band: band };
    return host._lm;
  }
  function applyLight(b, host) {
    var lm = getLM(host); if (!lm) return;
    var d = b.d, band = lm.band, n = d.length;
    for (var i = 0; i < n; i++) {
      var v = d[i]; if (!v || EMIT.has(v)) continue;
      var bd = band[i], m = MAPS[bd], r = m.get(v);
      if (r === undefined) { r = mapColor(v, bd); m.set(v, r); }
      d[i] = r;
    }
  }


  /* ============ 4차: 계절·꾸미기·행사 날·사람 ============ */
  var SEASON = null, DRESS = null;
  function seaGrass(c, Xw, Yw) {
    if (!SEASON) return c;
    if (SEASON === 'winter') return c === C.leaf0 ? C.slate4 : c === C.leaf1 ? C.slate5 : c;
    if (SEASON === 'fall') return c === C.leaf1 ? (hash(Xw >> 2, Yw >> 2) < 0.5 ? C.amb1 : C.wood2) : c === C.leaf0 ? C.wood1 : c;
    if (SEASON === 'summer') return c === C.leaf1 ? C.leaf0 : c;
    if (SEASON === 'spring') return c === C.leaf1 && hash(Xw, Yw) < 0.04 ? C.pink : c;
    return c;
  }
  function treeMap() {
    if (SEASON === 'spring') return { k: C.red1, g: C.leaf1, G: C.pink, H: C.white };
    if (SEASON === 'summer') return { k: C.night1, g: C.leaf0, G: C.leaf1, H: C.leaf2 };
    if (SEASON === 'fall') return { k: C.wood0, g: C.red1, G: C.amb1, H: C.amb2 };
    if (SEASON === 'winter') return { k: C.slate2, g: C.slate3, G: C.slate5, H: C.white };
    return { k: C.leaf0, g: C.leaf1, G: C.leaf2, H: C.leaf3 };
  }
  /* --- 꾸미기 물건 --- */
  var CAT = {
    sit: ['.k...k..', 'kak.kak.', 'kaaaaak.', 'kaeaeak.', 'kaapaak.', '.kaaak..', 'kaaaaakk', 'kaWaaaka', 'kaWWaaka', '.kkkkkk.'],
    sitT: ['.k...k..', 'kak.kak.', 'kaaaaak.', 'kaeaeak.', 'kaapaak.', '.kaaak.k', 'kaaaaaka', 'kaWaaak.', 'kaWWaak.', '.kkkkkk.'],
    curl: ['..........', '.k...k....', 'kak.kakkk.', 'kaaaaaaaak', 'kakakaaWak', '.kkkkkkkk.'],
    curlB: ['..........', '..........', '.k...kkk..', 'kakkkaaaak', 'kakakaaWak', '.kkkkkkkk.'],
    walkA: ['k...k.......', 'kak.kak.....', 'kaaaaakkkkk.', 'kaeaeaaaaaak', '.kaaaaaaaaak', '..kak..kak..', '..kk...kk...'],
    walkB: ['k...k.......', 'kak.kak.....', 'kaaaaakkkkk.', 'kaeaeaaaaaakk', '.kaaaaaaaaak.', '...kak.kak...', '...kk..kk....'],
    stretch: ['...........k.', '..........kak', 'kkkkkkkkk.kaa', 'kaaaaaaaakaea', 'kaWaaaaaaaaak', '.kaaa.kk.kak.', '.kk.......kk.']
  };
  function catSpr(pose, f) {
    var key = 'cat' + pose + (f || 0);
    return once(key, function () {
      var rows = CAT[pose] || CAT.sit;
      if (f && (pose === 'sit')) rows = CAT.sitT;
      var s = ISO.grid(rows, { k: C.night0, a: C.amb2, W: C.white, e: C.night0, p: C.pink });
      s.ax = s.w >> 1; s.ay = s.h - 1; return s;
    });
  }
  function catBed() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 10, 10, 2, M(C.pink, C.lilac, C.plum, C.night2, C.night0), { paint: function (f, u, v) { return f === 'top' && u > 1 && v > 1 && u < 8 && v < 8 ? ((u + v) % 4 === 0 ? C.white : C.pink) : null; } });
    return P.sprite();
  }
  var CAT_SPOTS = [{ X: 74, Y: 64, Z: 2, k: 'bed' }, { X: 26, Y: 92, Z: 10, k: 'mat' }, { X: 70, Y: 32, Z: 0, k: 'desk' }];
  function catObj() {
    var c = { id: 'deco_cat', X: 74, Y: 64, Z: 2, key: 74 + 64 + 2, plan: { i: 0, t0: 0, mode: 'sit', from: null } };
    c.sprite = function (now) {
      var pl = c.plan; if (!pl.t0) pl.t0 = now;
      var t = now - pl.t0, sp = CAT_SPOTS[pl.i];
      if (pl.mode === 'sit') {
        if (t > 9000) { pl.mode = 'stretch'; pl.t0 = now; }
        var lie = sp.k !== 'desk';
        return lie ? catSpr(Math.floor(now / 900) % 4 === 0 ? 'curlB' : 'curl') : catSpr('sit', Math.floor(now / 500) % 3 === 0 ? 1 : 0);
      }
      if (pl.mode === 'stretch') { if (t > 1400) { pl.mode = 'walk'; pl.t0 = now; pl.from = { X: c.X, Y: c.Y }; pl.i = (pl.i + 1) % CAT_SPOTS.length; } return catSpr('stretch'); }
      var to = CAT_SPOTS[pl.i], d = Math.hypot(to.X - pl.from.X, to.Y - pl.from.Y), k = Math.min(1, t * 0.02 / Math.max(1, d));
      c.X = Math.round(pl.from.X + (to.X - pl.from.X) * k); c.Y = Math.round(pl.from.Y + (to.Y - pl.from.Y) * k);
      c.Z = k < 1 ? 0 : to.Z; c.key = c.X + c.Y + 4;
      c.flip = (to.X - pl.from.X) - (to.Y - pl.from.Y) < 0;
      if (k >= 1) { pl.mode = 'sit'; pl.t0 = now; c.flip = false; }
      return catSpr(Math.floor(now / 160) % 2 ? 'walkA' : 'walkB');
    };
    c.shadow = [4, 1];
    return c;
  }
  function coffeeSpr() {
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 8, 8, 9, LWOOD);
    P.box(1, 1, 9, 6, 6, 9, BLACK, { paint: function (f, u, v) { if (f === 'left' && u > 1 && u < 4 && v > 1 && v < 4) return C.slate3; if (f === 'right' && v === 6 && u === 2) return E.led; return null; } });
    P.box(1, 1, 18, 6, 6, 2, M(C.slate3, C.slate2, C.slate1, C.slate0, C.night0));
    P.box(2, 5, 9, 3, 2, 2, M(C.white, C.cream, C.sand3, C.sand2, C.wood0)); P.dot(3, 6, 11, C.wood1);
    return P.sprite();
  }
  function monitor2() { // 세로로 세운 보조 모니터
    var P = new ISO.Painter(70);
    P.box(2, 0, 0, 7, 5, 1, BLACK); P.box(4, 1, 1, 2, 2, 5, BLACK, { noHL: true });
    P.box(0, 2, 6, 11, 2, 20, BLACK, { paint: function (f, u, v) {
      if (f !== 'left' || u < 1 || u > 9 || v < 2 || v > 18) return null;
      if (v === 18) return E.scr1;
      if ((v % 3 === 0) && u > 1 && u < 9 - (v % 2) * 2) return E.scrW;
      if (v > 12 && u > 1 && u < 5) return E.scr2;
      return E.scr;
    } });
    return P.sprite();
  }
  function keyboardSpr() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 15, 5, 2, BLACK, { paint: function (f, u, v) { if (f === 'top' && u > 0 && v > 0 && u < 14 && v < 4) return (u + v) % 2 ? C.slate3 : (u === 4 && v === 2) ? E.scrY : C.slate2; return null; } });
    return P.sprite();
  }
  function monsteraSpr() {
    var P = new ISO.Painter(110);
    P.box(0, 0, 0, 8, 8, 8, M(C.sand3, C.sand2, C.sand1, C.sand0, C.wood0), { paint: function (f, u, v) { return f !== 'top' && (v + u) % 4 === 0 ? C.sand0 : null; } });
    var s = ISO.grid([
      '......kkk.........', '....kkGGGk..kkk...', '...kGGgGkGk.kGGk..', '...kGgGGkGGkGgGGk.', '..kGgGkGGgkGgkGGk.', '..kGGGkGgGkGGkGgk.', 'kkkGgkGGgk.kGGGk..',
      'kGGGkGgGGk..kk.kk.', 'kgGgkGgk.kkk.kkGGk', '.kgGGkk.kGGGkGgGk.', '.kGgk..kGgkGGkGgk.', '..kk...kGGkgGGGk..', '......kkgkkk.kkk..', '.......k.k........', '......k...k.......'
    ], { k: C.leaf0, g: C.leaf1, G: C.leaf2 });
    P.b.blit(s, P.ox - (s.w >> 1) + 1, P.oy - 9 - s.h + 4);
    return P.sprite();
  }
  function moodLamp() {
    var s = ISO.grid(['..kkk..', '.kLlLk.', 'kLlllLk', 'kllllLk', '.kLlLk.', '..kbk..', '.kbbbk.'], { k: X.warm1, l: E.lamp2, L: E.lamp, b: C.wood1 });
    s.ax = 3; s.ay = 6; return s;
  }
  function shelfTop() {
    var P = new ISO.Painter(90);
    var spines = [C.amb2, C.blue1, C.red1, C.leaf1, C.cream, C.lilac];
    P.box(0, 0, 0, 10, 26, 11, DWOOD, { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u === 0 || u === 25 || v === 0 || v === 10) return C.wood1;
      if (v > 7) return C.wood0;
      return u % 5 === 0 ? C.wood0 : spines[(u + v * 0) % spines.length];
    } });
    return P.sprite();
  }
  function boardFn(u, v, W, H) {
    if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
    if (u === 1 || v === H - 2) return C.slate5;
    if (v === 1) return u % 5 === 1 ? C.red2 : u % 5 === 2 ? C.blue1 : C.slate4;
    if (v === H - 5 && u > 3 && u < W - 4) return C.night2;
    if (v === H - 8 && u > 3 && u < W - 8 && u % 4) return C.slate3;
    var cx = W >> 1, cy = 8, dx = u - cx, dy = v - cy;
    if (Math.abs(dx * dx / 16 + dy * dy / 9 - 1) < 0.25) return C.red2;
    if (v === cy && (u === 3 || u === W - 4)) return C.blue1;
    if ((u === 4 || u === W - 5) && v > 3 && v < 7) return C.blue1;
    return C.white;
  }
  function goodChair(part) {
    var P = new ISO.Painter(80), SEAT = M(C.blue3, C.blue2, C.blue1, C.blue0, '#0c0c18');
    if (part === 'seat') {
      [[0, 5], [10, 5], [5, 0], [5, 10], [1, 1]].forEach(function (l) { P.box(l[0], l[1], 0, 2, 2, 1, BLACK, { noHL: true }); });
      P.box(5, 5, 1, 2, 2, 6, MET, { noHL: true });
      P.box(-1, 0, 7, 13, 12, 2, SEAT, { paint: function (f, u, v) { return f === 'top' && (u === 1 || v === 1) ? C.blue3 : null; } });
      P.box(-1, 0, 9, 1, 12, 4, BLACK); P.box(11, 0, 9, 1, 12, 4, BLACK);
    } else {
      P.box(5, 0, 9, 2, 1, 2, MET, { noHL: true });
      P.box(-1, 0, 10, 13, 2, 10, SEAT, { paint: function (f, u, v) { return f === 'left' && (v === 3 || v === 4) && u > 2 && u < 10 ? C.pink : f === 'left' && u === 6 ? C.blue1 : null; } });
      P.box(2, 0, 20, 7, 2, 3, SEAT);
    }
    return P.sprite();
  }
  function headphoneSpr() {
    var s = ISO.grid(['.kkkkk.', 'k.....k', 'k.....k', 'rk...kr', 'RRk.kRR', '.kk.kk.'], { k: C.night0, r: C.red2, R: C.red1 });
    s.ax = 3; s.ay = 5; return s;
  }
  function blanketSpr() {
    var P = new ISO.Painter(60);
    P.box(0, 0, 0, 12, 10, 3, M(C.white, C.cream, C.pink, C.red1, C.red0), { paint: function (f, u, v) {
      if (f === 'top') return (u % 4 === 1 || v % 4 === 1) ? C.red2 : C.cream;
      return v === 1 ? C.red2 : null;
    } });
    return P.sprite();
  }
  function ramenShelf() {
    var P = new ISO.Painter(80);
    P.box(0, 0, 0, 8, 10, 1, LWOOD); P.box(0, 0, 7, 8, 10, 1, LWOOD); P.box(0, 0, 14, 8, 10, 1, LWOOD);
    P.box(0, 0, 0, 1, 1, 15, LWOOD, { noHL: true }); P.box(0, 9, 0, 1, 1, 15, LWOOD, { noHL: true });
    [[1, 1, R.red], [1, 4, R.amber], [1, 7, R.red], [4, 2, R.amber]].forEach(function (c) { P.box(c[0] + 2, c[1], 1, 3, 3, 4, c[2], { paint: function (f, u, v) { return f === 'top' ? C.white : v === 3 ? C.white : null; } }); });
    [[2, 1, R.blue], [2, 5, R.red]].forEach(function (c) { P.box(c[0] + 2, c[1], 8, 3, 3, 4, c[2], { paint: function (f, u, v) { return f === 'top' ? C.white : null; } }); });
    P.box(2, 3, 15, 4, 4, 5, MET, { paint: function (f, u, v) { return f === 'left' && v === 2 && u === 1 ? E.led : null; } }); P.box(3, 4, 20, 2, 2, 1, BLACK);
    return P.sprite();
  }
  var RDECO = {
    cat: { slot: '깔개 위 방석(고양이는 침대·책상 밑으로 옮겨 다님)', X: 70, Y: 60, key: 70 + 60 + 1 },
    coffee: { slot: '장 옆 작은 받침', X: 101, Y: 17, key: 101 + 17 + 8 },
    monitor: { slot: '책상 오른쪽', X: 84, Y: 0, Z: 14, key: 89.8 },
    keyboard: { slot: '책상 노트북 앞', X: 58, Y: 13, Z: 14, key: 87.4 },
    monstera: { slot: '책장과 침대 사이', X: 2, Y: 68, key: 2 + 68 + 8 },
    lamp: { slot: '책장 위', X: 4, Y: 60, Z: 46, key: 70 },
    shelf: { slot: '책장 위 한 칸', X: 0, Y: 34, Z: 46, key: 45 },
    board: { slot: '오른쪽 벽 구석', wall: ['R', 3, 22, 26, 22] },
    chair: { slot: '책상 의자(바꿔 놓음)' },
    headphone: { slot: '책상 위 스탠드 옆', X: 48, Y: 12, Z: 14, key: 87.2 },
    blanket: { slot: '침대 발치', X: 30, Y: 86, Z: 10, key: 30 + 86 + 30 },
    pot: { slot: '오른쪽 벽 끝 작은 선반', X: 116, Y: 40, key: 116 + 40 + 9 }
  };
  function rDecoSpr(id) {
    switch (id) {
      case 'cat': return catSpr('sit', 0);
      case 'coffee': return once('d_coffee', coffeeSpr);
      case 'monitor': return once('d_mon2', monitor2);
      case 'keyboard': return once('d_kb', keyboardSpr);
      case 'monstera': return once('d_mons', monsteraSpr);
      case 'lamp': return once('d_lamp', moodLamp);
      case 'shelf': return once('d_shelf', shelfTop);
      case 'board': return once('d_board', function () { var w = RDECO.board.wall; return ISO.wallItem('b', w[0], w[1], w[2], w[3], w[4], boardFn).spr; });
      case 'chair': return once('d_chairS', function () { return goodChair('seat'); });
      case 'headphone': return once('d_hp', headphoneSpr);
      case 'blanket': return once('d_blank', blanketSpr);
      case 'pot': return once('d_ramen', ramenShelf);
    }
    return null;
  }
  function has(st, id) { return (st.deco || []).indexOf(id) >= 0; }
  function rDecoObjects(st, o) {
    (st.deco || []).forEach(function (id) {
      var d = RDECO[id]; if (!d) return;
      if (id === 'chair') return; // 의자는 objects 에서 바꿔 놓음
      if (d.wall) { var w = d.wall, it = once('dw' + id, function () { return ISO.wallItem('deco_' + id, w[0], w[1], w[2], w[3], w[4], boardFn); }); var c = Object.assign({}, it); c.quiet = true; o.push(c); return; }
      if (id === 'cat') { o.push({ id: 'deco_catbed', spr: once('d_catbed', catBed), X: d.X, Y: d.Y, key: d.key }); o.push(catObj()); return; }
      var z = d.Z || 0;
      if (id === 'lamp' && has(st, 'shelf')) z += 11;
      var x = { id: 'deco_' + id, spr: rDecoSpr(id), X: d.X, Y: d.Y, Z: z, key: d.key };
      if (!z && id !== 'blanket') x.shadow = [5, 2];
      o.push(x);
    });
  }
  function decoIconR(id) {
    var spr = id === 'cat' ? catSpr('sit', 0) : rDecoSpr(id);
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
  /* --- 행사 날 --- */
  function posterBoard() { // 학회 포스터 판(이젤)
    var P = new ISO.Painter(110);
    P.box(0, 0, 0, 2, 2, 34, MET, { noHL: true }); P.box(0, 24, 0, 2, 2, 34, MET, { noHL: true });
    P.box(1, -1, 8, 1, 28, 28, M(C.white, C.slate5, C.white, C.cream, C.slate3), { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (v > 23) return u > 2 && u < 24 ? (v === 25 && u % 3 ? C.white : C.blue1) : C.blue1;
      if (u < 2 || u > 25 || v < 2) return C.cream;
      if (u < 13 && v > 12 && v < 22) { var bh = [3, 6, 4, 8, 5, 7, 2, 6, 4, 5, 3][u - 2] || 0; return (v - 13) < bh && u % 2 ? C.red2 : C.white; }
      if (u > 14 && v > 13 && v < 22 && hash(u, v) < 0.3) return C.blue2;
      if (v % 3 === 0) return u % 6 ? C.slate4 : C.white;
      return C.white;
    } });
    return P.sprite();
  }
  function suitcase() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 5, 9, 12, M(C.lilac, C.plum, C.night2, C.night1, C.night0), { paint: function (f, u, v) { return f !== 'top' && (u === 2 || u === 6) ? C.lilac : null; } });
    P.box(2, 3, 12, 1, 3, 3, BLACK, { noHL: true });
    return P.sprite();
  }
  function defenseTable() { // 심사 자리: 긴 탁자, 명패 셋, 물병
    var P = new ISO.Painter(130);
    [[0, 0], [0, 34], [8, 0], [8, 34]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 12, MET, { noHL: true }); });
    P.box(-1, -1, 12, 11, 38, 2, M(C.white, C.cream, C.slate5, C.slate4, C.slate2), { paint: function (f, u, v) { return f !== 'top' ? (u % 4 === 0 ? C.blue1 : C.blue2) : null; } });
    [4, 16, 28].forEach(function (Y, i) {
      P.box(7, Y, 14, 2, 6, 3, M(C.white, C.white, C.cream, C.sand3, C.slate3), { paint: function (f, u, v) { return f === 'right' && v === 1 && u > 0 && u < 5 ? C.night2 : null; } });
      P.box(3, Y + 1, 14, 2, 2, 5, M(C.blue3, C.blue3, C.blue2, C.blue1, C.slate2)); P.box(3, Y + 1, 19, 2, 2, 1, BLACK);
      P.box(2, Y + 3, 14, 4, 3, 1, PAPER);
    });
    return P.sprite();
  }
  function screenFn(u, v, W, H) { // 내려 건 발표 화면
    if (v === H - 1) return C.slate2;
    if (u === 0 || u === W - 1 || v === 0) return C.slate4;
    if (v > H - 5) return u > 2 && u < W - 3 && v === H - 3 ? C.night2 : C.white;
    if (u > 2 && u < 12 && v > 3 && v < H - 7) { var bh = [4, 7, 5, 9, 6, 10, 8, 3, 6][u - 3]; return (v - 4) < bh ? (u % 2 ? C.blue2 : C.blue1) : C.white; }
    if (u > 13 && u < W - 3 && v % 3 === 0 && v > 4 && v < H - 6) return C.slate3;
    return C.white;
  }
  function flowerSpr() {
    var s = ISO.grid(['.pwp.p.', 'pApwpAp', '.pwApw.', 'kkpwpkk', '.kgggk.', '..kgk..', '..kgk..', '..kkk..'], { p: C.pink, w: C.white, A: C.amb2, g: C.leaf1, k: C.cream });
    s.ax = 3; s.ay = 7; return s;
  }
  function tubeSpr() { var P = new ISO.Painter(40); P.box(0, 0, 0, 10, 2, 2, R.red, { paint: function (f, u, v) { return u === 0 || u === 9 ? C.amb2 : null; } }); return P.sprite(); }
  function rDressObjects(st, o) {
    if (!DRESS) return;
    var Q = function (id, spr, X, Y, Z, key, sh) { o.push({ id: 'dress_' + id, spr: spr, X: X, Y: Y, Z: Z, key: key, shadow: sh }); };
    if (DRESS === 'conf') { Q('poster', once('poster', posterBoard), 112, 30, 0, 112 + 30 + 20, [4, 10, 0, 8]); Q('case', once('case', suitcase), 106, 92, 0, 106 + 92 + 6, [4, 2]); }
    if (DRESS === 'defense') {
      Q('table', once('dtable', defenseTable), 90, 46, 0, 90 + 46 + 20, [8, 14, 2, 14]);
      var it = once('dscreen', function () { return ISO.wallItem('dress_screen', 'L', 64, 18, 42, 30, screenFn); }); var c = Object.assign({}, it); c.quiet = true; o.push(c);
    }
    if (DRESS === 'grad') { Q('flower', once('flower', flowerSpr), 36, 14, 14, 86.6); Q('tube', once('tube', tubeSpr), 34, 18, 14, 86.4); Q('flower2', once('flower', flowerSpr), 112, 96, 0, 112 + 96 + 2); }
  }
  /* --- 사람: 동기(peer), 어머니(family)는 걸어서, 지도교수(advisor)·팀장(lead)은 모니터 속 얼굴 --- */
  var PEER = { hair: C.night2, Hair: C.night0, cloth: C.leaf2, Cloth: C.leaf1, pants: C.blue1, Pants: C.blue0 };
  var MOM = { hair: C.night1, Hair: C.night0, cloth: C.pink, Cloth: C.red1, pants: C.slate3, Pants: C.slate2 };
  function foodBox() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 6, 5, 3, M(C.white, C.white, C.slate6, C.slate5, C.slate3), { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.amb2 : null; } });
    P.box(0, 0, 3, 6, 5, 3, M(C.white, C.white, C.slate6, C.slate5, C.slate3), { paint: function (f, u, v) { return f !== 'top' && v === 1 ? C.red2 : null; } });
    P.box(0, 0, 6, 6, 5, 1, R.blue);
    return P.sprite();
  }
  function screenActor(role) {
    var a = { role: role, X: 70, Y: 3, Z: 40, key: 90, hidden: true, spr: { w: 1, h: 1, d: new Uint32Array(1), ax: 0, ay: 0 }, step: function () {} };
    a.appear = function (host, on) {
      var st = host.state || {};
      if (on) { a.hidden = false; if (st.stats) { a.X = 70; a.Y = 3; a.Z = 40; host.face = role; } else { a.X = 32; a.Y = 18; a.Z = 18; } host.bubble(a, st.stats ? 'dots' : 'phone', 1800); }
      else { a.hidden = true; if (host.face === role) host.face = null; }
    };
    return a;
  }
  function personLook(c) { return function (p) { return PEOPLE.adult(c, p === 'sit' || p === 'type' ? 'front0' : p); }; }
  function rVisitor(role, host) {
    if (role === 'advisor' || role === 'lead') return screenActor(role);
    if (role !== 'peer' && role !== 'family') return null;
    var home = role === 'peer' ? { X: 100, Y: 90, pose: 'front0', flip: true } : { X: 116, Y: 100, pose: 'back0', flip: false };
    var w = new Walker({ X: home.X, Y: home.Y, pose: home.pose, speed: 0.03, look: personLook(role === 'peer' ? PEER : MOM) });
    w._home = { X: home.X, Y: home.Y, Z: 0, pose: home.pose, flip: home.flip, keyBias: 0.5 };
    w.onHome = function (a, h) {
      if (role === 'peer') { h.bubble(a, 'laugh', 1600); return; }
      h.bubble(a, 'heart', 1600);
      if (!h._food) { h._food = { X: 110, Y: 102, Z: 0, key: 110 + 102 + 3, spr: once('food', foodBox), step: function () {} }; h.actors.push(h._food); }
      setTimeout(function () { h.walkOut('family'); }, 2600);
    };
    return w;
  }

  /* --- 넓은 화면의 바깥: 이웃 건물·가게·차·나무 --- */
  function bldg(w, d, h, seed, kind) {
    var P = new ISO.Painter(Math.max(200, Math.round((w + d + h) * 2.4))), reg = [];
    var MAT = [M(C.slate5, C.sand2, C.sand1, C.sand0, C.night0), M(C.white, C.cream, C.slate5, C.sand3, C.slate2), M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0), M(C.pink, C.wood3, C.wood2, C.wood1, C.night0)][seed % 4];
    var SIGN = [E.sign, E.ad, E.ad1, E.ad2][seed % 4];
    P.box(0, 0, 0, w, d, h, MAT, { paint: function (f, u, v) {
      if (f === 'top') return (u + v) % 9 === 0 ? MAT.left : null;
      if (kind === 'shop' && v < 13) {
        if (v < 2) return C.slate2;
        if (v >= 10) return v === 10 ? MAT.line : SIGN;
        if (u % 9 === 0) return C.slate2;
        return v > 6 ? E.store : (u + v) % 5 === 0 ? E.store2 : E.store1;
      }
      if (v < 3) return MAT.right;
      var fl = (v - 3) % 12, col = u % 9;
      if (fl > 3 && fl < 10 && col > 1 && col < 7) {
        var lit = hash((u / 9 | 0) * 17 + seed * 31, ((v - 3) / 12 | 0) * 5 + (f === 'left' ? 0 : 3)) < 0.38;
        if (lit) {
          var c = (col === 2 || fl === 9) ? E.win2 : E.win;
          reg.push({ X: f === 'left' ? u : w - 1, Y: f === 'left' ? d - 1 : u, Z: v, c: c, g: seed * 1e4 + (f === 'left' ? 0 : 5000) + (u / 9 | 0) * 50 + ((v - 3) / 12 | 0) });
          return c;
        }
        return fl === 4 ? C.slate1 : C.night1;
      }
      if (fl === 0 && f === 'left') return MAT.right;
      return null;
    } });
    P.box(0, 0, h, w, d, 2, M(C.slate4, C.slate3, C.slate2, C.slate1, C.night0));
    if (h > 24) { P.box(4 + seed % 6, 3, h + 2, 6, 6, 6, MET); if (seed % 2) P.box(w - 10, d - 9, h + 2, 5, 5, 3, BLACK); }
    var sp = P.sprite(); sp.wins = reg; return sp;
  }
  function carSpr(seed) {
    var P = new ISO.Painter(80), col = [R.red, R.blue, M(C.white, C.slate6, C.slate5, C.slate4, C.slate2), R.amber][seed % 4];
    [[2, -1], [14, -1], [2, 9], [14, 9]].forEach(function (w) { P.box(w[0], w[1], 0, 4, 1, 3, BLACK); });
    P.box(0, 0, 2, 20, 9, 5, col);
    P.box(4, 1, 7, 11, 7, 4, col, { paint: function (f, u, v) { return f !== 'top' && v > 0 ? C.night1 : null; } });
    return P.sprite();
  }
  function worldR(Q) {
    // 큰길 건너편: 낮은 가게와 집들(방 바로 앞은 낮게)
    for (var X = -460, i = 0; X < 520; i++) {
      var w = 36 + (i * 13) % 22, front = (X + w / 2) - 220 > -170 && (X + w / 2) - 220 < 150, h = front ? 14 : 26 + (i * 7) % 3 * 12;
      (function (X, w, h, i, front) { Q('opp' + i, function () { return bldg(w, 22, h, i, front || i % 3 === 0 ? 'shop' : 'house'); }, X, RD + 100, null); })(X, w, h, i, front);
      X += w + 6 + (i % 3) * 4;
    }
    // 오른쪽 마당 너머 이웃 집, 주차한 차
    Q('nbA', function () { return bldg(46, 40, 38, 1, 'house'); }, RW + 50, -60, null);
    Q('nbB', function () { return bldg(40, 36, 26, 3, 'house'); }, RW + 120, 30, null);
    Q('carR1', function () { return carSpr(0); }, RW + 24, 44, [10, 3]);
    Q('carR2', function () { return carSpr(2); }, RW + 26, 64, [10, 3]);
    Q('nbC', function () { return bldg(50, 44, 30, 2, 'shop'); }, RW + 150, -50, null);
    Q('nbD', function () { return bldg(36, 30, 22, 0, 'house'); }, RW + 100, 84, null);
    Q('carR3', function () { return carSpr(1); }, RW + 70, 92, [10, 3]); Q('carR4', function () { return carSpr(3); }, RW + 180, 70, [10, 3]);
    [[RW + 60, 10], [RW + 200, 20], [RW + 160, 110]].forEach(function (t, k) { Q('treeY' + (k + 3), function () { return treeSpr(k !== 1); }, t[0], t[1], [12, 4]); });
    // 왼쪽 골목 안쪽 빌라들
    Q('vlB', function () { return bldg(44, 60, 50, 2, 'shop'); }, -260, -40, null);
    Q('vlC', function () { return bldg(40, 50, 38, 1, 'house'); }, -250, 50, null);
    Q('vlD', function () { return bldg(48, 40, 62, 0, 'house'); }, -330, -120, null);
    // 나무 더
    [[-150, -150], [200, -110], [260, -40], [300, 60], [-200, 150], [190, 130], [-40, -150], [330, -130]].forEach(function (t, k) { Q('treeW' + k, function () { return treeSpr(k % 2 === 0); }, t[0], t[1], k % 2 ? [7, 3] : [12, 4]); });
    Q('lampW1', function () { return streetLamp('Y'); }, 150, RD + 20, [3, 1]); Q('lampW2', function () { return streetLamp('Y'); }, -200, RD + 20, [3, 1]);
  }
  /* ============ 물건 목록 ============ */
  function okey(X, Y) { return (X < -4 || Y < -4) ? -2000 + X + Y : X + Y + 300; }
  /* st: books, lamp, laptop, postit, stats, ms, mail, review(안내 8단계) / shelf(0~4), thermos, whiteboard, poster, badge(0~3), calendar, plant, offprints(0~3), diploma, nameplate */
  function objects(st) {
    var o = [];
    var rkey = 'room' + ['postit', 'whiteboard', 'poster', 'calendar', 'diploma'].map(function (k) { return st[k] ? 1 : 0; }).join('') + (st.badge || 0) + (SEASON || '');
    o.push({ id: 'room', spr: once(rkey, function () { return roomSprite(st); }), X: 0, Y: 0, key: -999, quiet: true });
    var Q = function (id, fn, X, Y, sh, key) { o.push({ id: id, spr: once(id + (/^tree/.test(id) ? (SEASON || '') : ''), fn), X: X, Y: Y, Z: GZ, key: key !== undefined ? key : okey(X, Y), quiet: true, shadow: sh }); };
    // 바깥: 뒤에서 앞으로
    Q('univ', university, -210, -128, null, -5000);
    Q('treeU1', function () { return treeSpr(true); }, -120, -104, [12, 4], -4600);
    Q('treeU3', function () { return treeSpr(true); }, 150, -104, [12, 4], -4600);
    Q('cwall', campusWall, -300, -94, null, -4000);
    Q('clampA', function () { return streetLamp('Y'); }, -60, -90, [3, 1], -3900);
    Q('clampB', function () { return streetLamp('Y'); }, 40, -90, [3, 1], -3900);
    Q('treeB1', function () { return treeSpr(true); }, 104, -40, [12, 4]);
    Q('treeB2', function () { return treeSpr(false); }, 36, -46, [7, 3]);
    Q('villa', villa, -130, -20, null, -3000);
    Q('pole1', pole, -44, -34, [3, 1]);
    Q('lampA', function () { return streetLamp('X'); }, -46, 36, [3, 1]);
    Q('postbox', postbox, -18, 70, [4, 2]);
    Q('vending', vending, -98, 104, null, -1900);
    Q('bike', bikeSpr, -28, 100, null);
    Q('busstop', busStop, -56, RD + 12, null, 400);
    Q('lampB', function () { return streetLamp('Y'); }, 30, RD + 20, [3, 1], 600);
    Q('pole2', pole, -44, RD + 18, [3, 1], 350);
    Q('treeY', function () { return treeSpr(false); }, RW + 30, 20, [7, 3], 700);
    Q('treeY2', function () { return treeSpr(true); }, RW + 34, 76, [12, 4], 760);
    worldR(Q);
    // 방 안
    var I = function (id, spr, X, Y, Z, key, extra) { var x = { id: id, spr: spr, X: X, Y: Y, Z: Z || 0, key: key, quiet: true }; if (extra) Object.keys(extra).forEach(function (k) { x[k] = extra[k]; }); o.push(x); return x; };
    I('coat', once('coat', coatRack), 9, 9, 0, 18, { shadow: [5, 2] });
    I('bag', once('bag', bagSpr), 18, 14, 0, 34);
    I('shelf', once('shelf' + (st.shelf || 0), function () { return shelfSpr(st.shelf || 0); }), 0, 32, 0, 44);
    I('bed', once('bed', bedSpr), 0, 80, 0, 112);
    I('desk', once('desk', deskSpr), 30, 0, 0, 84, { shadow: [22, 5, 10, 8] });
    I('cab', once('cab' + (st.thermos ? 1 : 0), function () { return cabinetSpr(st.thermos); }), 98, 0, 0, 108);
    var gc = has(st, 'chair');
    I('chairS', gc ? once('d_chairS', function () { return goodChair('seat'); }) : once('chairS', function () { return chairSpr('seat'); }), 54, 25, 0, 86, { shadow: [8, 3, 0, 5] });
    I('chairB', gc ? once('d_chairB', function () { return goodChair('back'); }) : once('chairB', function () { return chairSpr('back'); }), 54, 37, 0, 96);
    I('bin', once('bin', binSpr), 96, 30, 0, 126, { shadow: [4, 2, 0, 3] });
    I('mug', once('mug', mugSpr), 75, 18, 14, 89);
    I('pens', once('pens', pensSpr), 82, 1, 14, 85.5);
    I('phone', once('phoneD', phoneSpr), 30, 16, 14, 86.2);
    I('shoes', once('shoes', shoesSpr), 116, 104, 0, 220);
    I('rack', once('rack', rackSpr), 62, 96, 0, 172, { shadow: [16, 4, -6, 8] });
    I('fridge', once('fridge', fridgeSpr), 114, 66, 0, 186, { shadow: [7, 3, 0, 8] });
    I('cushion', once('cushion', cushionSpr), 50, 88, 0, 142);
    [[30, 58], [104, 66], [86, 96], [24, 42]].forEach(function (b, i) { I('ball' + i, once('ball' + (i % 2), function () { return ballSpr(i); }), b[0], b[1], 0, b[0] + b[1]); });
    // 안내 8단계 물건
    if (st.books) { I('books', once('booksD', booksDesk), 31, 1, 14, 86); I('booksF', once('booksF', booksFloor), 16, 22, 0, 44, { shadow: [9, 3, 4, 3] }); }
    if (st.lamp) I('lamp', once('lamp', lampSpr), 43, 0, 14, 86.5);
    if (st.stats) I('stats', null, 54, 0, 14, 85, { sprite: function (now, host) {
      var f = host.face ? (host.face === 'lead' ? 'lead' : 'call') : host.call && now < host.call ? 'call' : (host.typing && (Math.floor(now / 260) % 3 === 0)) ? 1 : 0;
      return once('mon' + f, function () { return monitorSpr(st, f); });
    } });
    if (st.laptop) I('laptop', null, 57, 8, 14, 87, { sprite: function (now, host) {
      var f = host.typing && (Math.floor(now / 180) % 2) ? 1 : 0, m = st.mail ? 1 : 0;
      return once('lap' + m + f, function () { return laptopSpr(m, f); });
    } });
    if (st.ms) I('ms', once('ms', msSpr), 76, 9, 14, 88);
    if (st.review) I('review', once('review', reviewSpr), 84, 2, 14, 85.8);
    if (st.mail) I('envelope', once('env', function () { var s = ISO.grid(['kkkkkkk', 'kwkwkwk', 'kwwkwwk', 'kwwwwwk', 'kkkkkkk'], { k: C.slate2, w: C.white }); s.ax = 3; s.ay = 4; return s; }), 92, 18, 14, 89, { bob: function (now) { return (Math.floor(now / 400) % 2) ? -1 : 0; } });
    // 성장
    if (st.plant) I('plant', once('plant', plantSpr), 120, 18, 0, 140, { shadow: [5, 2] });
    if (st.offprints) I('offprints', once('off' + st.offprints, function () { return offprintsSpr(st.offprints); }), 16, 70, 0, 84, { shadow: [6, 2, 3, 3] });
    if (st.nameplate) I('nameplate', once('nameplate', nameplate), 44, 19, 14, 89.5);
    rDecoObjects(st, o);
    rDressObjects(st, o);
    return o;
  }
  function signature(st) { return JSON.stringify(st) + (SEASON || '') + (DRESS || ''); }

  /* ============ 덮개: 시계 바늘 → 조명 → 창 불 깜빡임·김·전선 ============ */
  function wallPt(host, X, Z) { return host.screen(X, -1, Z); }
  function over(b, host, now) {
    // 시계 바늘(밤 11시): 시침 11, 분침은 실제 시간 흐름으로 조금씩, 초침
    var cface = ISO.hex(C.cream);
    var hand = function (ang, len, col) {
      for (var s = 1; s <= len; s++) {
        var Xh = Math.round(104 + Math.sin(ang) * s), Zh = Math.round(48 + Math.cos(ang) * s), p = wallPt(host, Xh, Zh);
        if (b.get(p.x, p.y) === cface || col === C.red2) { if (b.get(p.x, p.y) === cface) b.px(p.x, p.y, col); }
      }
    };
    var sec = (now / 1000) % 60, min = (4 + now / 60000) % 60;
    hand(-Math.PI / 6 + min / 60 * Math.PI / 6, 3, C.night0);
    hand(min / 60 * Math.PI * 2, 4, C.night1);
    hand(sec / 60 * Math.PI * 2, 4, C.red2);
    if (!host.noLight) applyLight(b, host);
    // 전선(조명 뒤, 가장 어두운 색)
    var wire = '#0a0a16';
    [[-51, 49], [-35, 49]].forEach(function (w) {
      var a = host.screen(w[0], -30, 50 + GZ), c = host.screen(w[0], RD + 18, 50 + GZ), z = host.screen(w[0], -160, 50 + GZ), e = host.screen(w[0], RD + 160, 50 + GZ);
      [[z, a], [a, c], [c, e]].forEach(function (seg) {
        var p0 = seg[0], p1 = seg[1], n = Math.max(2, Math.abs(p1.x - p0.x));
        var prev = null;
        for (var i = 0; i <= n; i++) { var t = i / n, x = Math.round(p0.x + (p1.x - p0.x) * t), y = Math.round(p0.y + (p1.y - p0.y) * t + 7 * 4 * t * (1 - t)); if (prev) b.line(prev[0], prev[1], x, y, wire); prev = [x, y]; }
      });
    });
    // 창 불 하나씩 꺼짐·켜짐
    var off = host._off || (host._off = {});
    if (!host._nextWin || now > host._nextWin) {
      host._nextWin = now + 1400 + Math.random() * 1800;
      var all = [];
      Object.keys(host.objs).forEach(function (k) { var o = host.objs[k]; if (o.spr && o.spr.wins && o.spr.wins.length) all.push(o); });
      if (all.length) { var ob = all[(Math.random() * all.length) | 0], w0 = ob.spr.wins[(Math.random() * ob.spr.wins.length) | 0]; off[w0.g] = !off[w0.g]; }
    }
    Object.keys(host.objs).forEach(function (k) {
      var o = host.objs[k]; if (!o.spr || !o.spr.wins) return;
      var base = host.screen(o.X, o.Y, o.Z || 0);
      o.spr.wins.forEach(function (w) {
        if (!off[w.g]) return;
        var p = ISO.proj(w.X, w.Y, w.Z), x = base.x + p.x, y = base.y + p.y;
        if (b.get(x, y) === ISO.hex(w.c)) b.px(x, y, o.id === 'room' ? E.city1 : C.night1);
      });
    });
    // 머그 김
    var mp = host.screen(77, 20, 20);
    for (var k2 = 0; k2 < 4; k2++) {
      var t2 = (now / 700 + k2 * 0.25) % 1, yy = Math.round(mp.y - t2 * 9), xx = Math.round(mp.x + Math.sin(t2 * 6 + k2) * 1.5);
      if (t2 < 0.85) b.px(xx, yy, t2 < 0.4 ? C.slate5 : C.slate4);
    }
    // 포트 빨간 불 깜빡임
    if (Math.floor(now / 900) % 4 === 0) { var kp = host.screen(98 + 24, 8, 14); b.px(kp.x, kp.y, C.red0); }
  }

  /* ============ 자리 잡기 ============ */
  /* 방을 화면에 놓는 자리: 넓으면 왼쪽 패널(opt.padL)을 뺀 남은 자리 가운데(오른쪽 끝을 넘지 않게), 좁으면 가운데 */
  function place(W, H, opt) {
    var bottom = Math.floor((RW + RD + 8) / 2) - GZ;
    if (W >= 300) {
      var padL = (opt && opt.padL) || 0, mid = Math.round(padL + (W - padL) / 2 - (RW - RD) / 2);
      return { cx: Math.min(W - 6 - (RW + 8), mid), cy: Math.min(H - 8 - bottom, Math.round(H * 0.56 - 36)) };
    }
    var cy = H - 6 - bottom, top = WH + 14;               // 낮은 화면: 벽 위가 잘리면 위아래 가운데로
    if (cy - top < 0) cy = Math.round((H + top - bottom) / 2);
    return { cx: Math.round(W / 2 - (RW - RD) / 2), cy: cy };
  }

  var SEAT = { X: 60, Y: 31, Z: 0 };
  var DEF = {
    size: { w: 196, h: 196 }, place: place,
    panLimit: function (W) { return W >= 300 ? 0 : Math.max(0, Math.ceil((RW + RD + 16 - W) / 2) + 4); },
    ground: ground, objects: objects, signature: signature, over: over,
    seat: SEAT, kettleSpot: { X: 112, Y: 22 }, door: { X: 120, Y: 104 },
    room: { W: RW, D: RD, GZ: GZ, WH: WH }, alwaysNight: true,
    DECO: RDECO, decoIcon: decoIconR, decoSprite: rDecoSpr, visitor: rVisitor,
    E: E,
    parts: function () {
      return {
        '큰 책상': deskSpr(), '의자(앉는 판)': chairSpr('seat'), '의자(등받이)': chairSpr('back'),
        '책 더미(책상)': booksDesk(), '책 더미(바닥)': booksFloor(), '스탠드': lampSpr(),
        '통계 모니터': monitorSpr({}, 0), '통계 모니터(통화)': monitorSpr({}, 'call'), '노트북(원고)': laptopSpr(0, 0), '노트북(메일)': laptopSpr(1, 0),
        '원고 뭉치': msSpr(), '심사서': reviewSpr(), '머그': mugSpr(), '명패': nameplate(),
        '옷걸이(출근복·사원증)': coatRack(), '가방': bagSpr(), '책장(빈)': shelfSpr(0), '책장(반)': shelfSpr(2), '책장(꽉)': shelfSpr(4),
        '침대': bedSpr(), '장·프린터·포트': cabinetSpr(0), '장(보온병 해)': cabinetSpr(1), '휴지통': binSpr(), '빨래 건조대': rackSpr(), '냉장고·전자레인지': fridgeSpr(), '방석': cushionSpr(), '화분': plantSpr(),
        '별쇄본 1': offprintsSpr(1), '별쇄본 3': offprintsSpr(3), '신발': shoesSpr(), '택배 상자': boxSpr(),
        '가로등': streetLamp('X'), '전봇대': pole(), '버스 정류장': busStop(), '우체통': postbox(), '자판기': vending(), '자전거': bikeSpr(),
        '빌라·편의점': villa(), '대학 본관': university(), '나무': treeSpr(true),
        '방(처음)': roomSprite({}), '방(꽉 참)': roomSprite({ postit: 1, whiteboard: 1, poster: 1, calendar: 1, diploma: 1, badge: 3 })
      };
    },
    people: function () {
      var o = {};
      ['front0', 'front1', 'front2', 'back0', 'back1', 'back2', 'typeA', 'typeB', 'stretch', 'sleep'].forEach(function (p) { o['나 ' + p] = me(p); });
      ['front0', 'front1', 'back0'].forEach(function (p) { o['지도교수 ' + p] = advisor(p); });
      ['front0', 'front1', 'back0'].forEach(function (p) { o['택배 ' + p] = courier(p); });
      return o;
    },
    me: me, advisor: advisor, courier: courier
  };
  root.RESEARCHER_SCENE = DEF;

  /* ============ 장면 속 생활 ============ */
  DEF.populate = function (host, o) {
    o = o || {};
    host.actors = [];
    var P = new Walker({ X: SEAT.X, Y: SEAT.Y, pose: 'type', speed: 0.03, look: function (p, now) {
      var s = p === 'type' ? me(host.typing && (Math.floor(now / 150) % 2) ? 'typeB' : 'typeA') : me(p);
      return DRESS === 'grad' ? PEOPLE.withHat(s, 'g') : s;
    } });
    P.role = 'me';
    P.Z = SEAT.Z; P.keyBias = 0.5; P.updKey(); P.flip = false;
    host.actors.push(P); host.me = P; host.typing = true;
    host.plan = { mode: 'type', until: performance.now() + 5000 + Math.random() * 4000, n: 0 };
    // 골목을 지나는 사람
    var look = { hair: C.wood1, Hair: C.wood0, cloth: C.slate3, Cloth: C.slate2, pants: C.night2, Pants: C.night1 };
    var W1 = new Walker({ X: -72, Y: -70, pose: 'front0', speed: 0.018, look: function (p) { return PEOPLE.adult(look, p); } });
    W1.Z = GZ; W1.shadow = [5, 2]; W1.keyBias = -2000; W1.updKey(); W1.role = 'passer';
    var loopW = function () { W1.go(-72, RD + 40, function () { W1.go(90, RD + 46, function () { W1.X = -72; W1.Y = -70; W1.updKey(); setTimeout(loopW, 3000); }); }); };
    setTimeout(loopW, 600);
    W1.step = (function (orig) { return function (dt) { orig.call(this, dt); this.keyBias = this.Y > RD + 20 ? 400 : -2000; this.updKey(); }; })(W1.step);
    host.actors.push(W1);
    // 택배 기사(가끔)
    var K = new Walker({ X: -40, Y: RD + 60, pose: 'front0', speed: 0.035, look: function (p) { return courier(K.empty && p.indexOf('front') === 0 ? 'frontempty' + p.slice(-1) : p); } });
    K.hidden = true; K.Z = GZ; K.shadow = [5, 2]; K.role = 'courier'; host.actors.push(K); host.courier = K;
    ['advisor', 'lead', 'peer', 'family'].forEach(function (r) { var v = rVisitor(r, host); v.role = r; v.hidden = true; host.actors.push(v); });
    host._nextVisit = performance.now() + 60000 + Math.random() * 40000; host.face = null; host._food = null;
    K.step = (function (orig) { return function (dt) { orig.call(this, dt); var inRoom = this.X >= -2 && this.X <= RW + 2 && this.Y >= -2 && this.Y <= RD + 2; this.Z = inRoom ? 0 : GZ; this.shadow = inRoom ? null : [5, 2]; }; })(K.step);
    host._nextCourier = performance.now() + (o.courierAt || 7000);
    host._nextCall = performance.now() + (o.callAt || 9000);
    if (o.sleep) { P.pose = 'sleep'; host.typing = false; host.plan.mode = 'sleep'; host.plan.until = Infinity; }
  };
  DEF.setSeason = function (name, host) {
    SEASON = name || null;
    if (host) { host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state || {}); host._lm = null; }
  };
  DEF.setDress = function (id, host) { DRESS = id || null; if (host) { host.sig = ''; host.setState(host.state || {}); host._lm = null; } };
  DEF.life = function (host, now, dt) {
    host.actors.forEach(function (a) { if (!a.hidden) a.step(dt); });
    if (host._nextVisit && now > host._nextVisit && host.walkIn) { // 가끔 동기가 들르고, 드물게 어머니가 반찬을 두고 간다
      host._nextVisit = now + 70000 + Math.random() * 50000;
      var r = Math.random() < 0.7 ? 'peer' : 'family', v = host.actor(r);
      if (v && v.hidden && host.walkIn(r) && r === 'peer') setTimeout(function () { host.walkOut('peer'); }, 8000);
    }
    var P = host.me, pl = host.plan;
    if (P && pl && now > pl.until) {
      if (pl.mode === 'type') {
        pl.n++;
        if (pl.n % 3 === 0) { // 포트까지 걸어가 차를 따른다
          pl.mode = 'walk'; host.typing = false; P.Z = 0; P.updKey();
          P.go(SEAT.X + 6, SEAT.Y + 10, function () { P.go(DEF.kettleSpot.X, DEF.kettleSpot.Y, function () { P.pose = 'back0'; host.bubble(P, 'dots', 1500); pl.mode = 'pour'; pl.until = now + 2200; }); });
          pl.until = Infinity;
        } else { pl.mode = 'stretch'; P.pose = 'stretch'; host.typing = false; pl.until = now + 1500; }
      } else if (pl.mode === 'stretch') { pl.mode = 'type'; P.pose = 'type'; host.typing = true; pl.until = now + 6000 + Math.random() * 6000; if (Math.random() < 0.5) host.bubble(P, Math.random() < 0.5 ? 'doc' : 'note', 1600); }
      else if (pl.mode === 'pour') {
        pl.mode = 'walk'; pl.until = Infinity;
        P.go(SEAT.X + 6, SEAT.Y + 10, function () { P.go(SEAT.X, SEAT.Y, function () { P.Z = SEAT.Z; P.pose = 'type'; P.flip = false; P.updKey(); host.typing = true; pl.mode = 'type'; pl.until = performance.now() + 7000 + Math.random() * 5000; }); });
      }
    }
    // 영상 통화(모니터가 있을 때)
    if (host.state && host.state.stats && now > host._nextCall) {
      host._nextCall = now + 26000 + Math.random() * 10000; host.call = now + 5000;
      if (P && P.pose === 'type') host.bubble(P, 'phone', 1800);
    }
    // 택배
    var K = host.courier;
    if (K && K.hidden && now > host._nextCourier) {
      host._nextCourier = now + 60000 + Math.random() * 30000;
      K.hidden = false; K.empty = false; K.X = -40; K.Y = RD + 64; K.Z = GZ; K.updKey();
      K.go(118, RD + 30, function () { K.go(DEF.door.X, DEF.door.Y + 2, function () {
        K.empty = true; host.bubble(K, 'bang', 1400);
        if (!host._box) { host._box = { X: 122, Y: 96, Z: 0, key: 218, spr: once('box', boxSpr), step: function () {} }; host.actors.push(host._box); }
        setTimeout(function () { K.go(118, RD + 30, function () { K.go(180, RD + 40, function () { K.hidden = true; }); }); }, 1200);
      }); });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
