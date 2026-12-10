/* 첫 촬영 장면: 공장 캠퍼스 안, 뒷벽 두 면만 세운 클린룸 분석실.
   세계 단위 16 = 바닥 한 칸(화면 32×16). 방은 X 0~128, Y 0~112(8×7칸), 벽 높이 56. 땅은 Z −8.
   물건 키는 tem/data.js 의 SCENE id 를 그대로 쓴다. st = { intake:1, airshower:1, ... }.
   밤(야간조 주): TEM_SCENE.setNight(true, host) — 바깥 그림만 밤 팔레트로 바뀐다. 방 안은 늘 켜져 있다. */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  var RW = 128, RD = 112, WH = 56, GZ = -8;
  /* 팔레트에 없어 이 장면에만 더한 색: 클린룸 바닥·벽·장비 판 */
  var XC = {
    tile: '#b9c5d3', tileHi: '#d9e2ea', tileLo: '#8e9cb1', hole: '#76849d',
    wallL: '#cbd4de', wallR: '#e0e6ec', panel: '#d4dbe3'
  };
  var EQ = { hl: C.white, top: C.slate6, left: XC.panel, right: C.slate4, line: C.slate2 };   // 흰 장비 판
  var ST = { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 };    // 쇠
  var DK = R.dark;
  var NV = { hl: C.blue2, top: C.night3, left: C.night2, right: C.night1, line: C.night0 };   // 남색 띠
  var BL = { hl: C.blue3, top: C.blue2, left: C.blue1, right: C.blue0, line: C.night0 };

  function hash(x, y) { var h = (x * 374761393 + y * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function smooth(x, y, s) {
    var gx = Math.floor(x / s), gy = Math.floor(y / s), fx = x / s - gx, fy = y / s - gy;
    var a = hash(gx, gy), b = hash(gx + 1, gy), c = hash(gx, gy + 1), d = hash(gx + 1, gy + 1);
    return (a * (1 - fx) + b * fx) * (1 - fy) + (c * (1 - fx) + d * fx) * fy;
  }

  /* ---------- 바깥 팔레트: 낮·밤 두 벌, 이름으로만 참조 ---------- */
  var OUT = {
    day: {
      g0: C.leaf0, g1: C.leaf1, g2: C.leaf2, g3: C.leaf3, fl: C.amb3, fl2: C.white,
      asp: C.slate2, aspD: C.slate1, aspL: C.slate3, lnW: C.slate6, lnY: C.amb2,
      pv0: C.slate4, pv1: C.slate5, pvL: C.slate3, conc: C.slate5, concD: C.slate4, concL: C.slate6,
      bTop: C.slate3, bTopHi: C.slate4, bTopLn: C.slate2, bL: C.slate5, bR: C.slate4, bLine: C.slate1,
      seamL: C.slate4, seamR: C.slate3, base: C.slate2, frame: C.slate2, band: C.blue1,
      glass: C.blue1, glass2: C.blue2, glassD: C.blue0, roofEq: C.slate4,
      trunk: C.wood1, trunkD: C.wood0, lf0: C.leaf0, lf1: C.leaf1, lf2: C.leaf2, lf3: C.leaf3,
      bus: C.white, busS: C.slate5, busD: C.slate4, busBand: C.blue1, busWin: C.blue0, busWin2: C.blue2, lamp: C.slate6, red: C.red1
    },
    night: {
      g0: C.night0, g1: C.board0, g2: C.leaf0, g3: C.board1, fl: C.amb1, fl2: C.slate2,
      asp: C.night1, aspD: C.night0, aspL: C.night2, lnW: C.slate3, lnY: C.amb1,
      pv0: C.night2, pv1: C.night3, pvL: C.night1, conc: C.night2, concD: C.night1, concL: C.night3,
      bTop: C.night2, bTopHi: C.night3, bTopLn: C.night1, bL: C.night2, bR: C.night1, bLine: C.night0,
      seamL: C.night1, seamR: C.night0, base: C.night1, frame: C.night1, band: C.night0,
      glass: C.amb3, glass2: C.amb2, glassD: C.night0, roofEq: C.night2,
      trunk: C.night1, trunkD: C.night0, lf0: C.night0, lf1: C.board0, lf2: C.leaf0, lf3: C.board1,
      bus: C.slate3, busS: C.slate2, busD: C.night2, busBand: C.night1, busWin: C.amb3, busWin2: C.amb2, lamp: C.amb3, red: C.red2
    }
  };
  var DEF = {};
  DEF._night = false;
  function O() { return seaO(DEF._night ? OUT.night : OUT.day); }
  /* 밤 가로등 빛 웅덩이와 방에서 새어 나온 빛: 한 단 밝힌다 */
  var LIT = {};
  LIT[C.night0] = C.night1; LIT[C.board0] = C.leaf0; LIT[C.leaf0] = C.board1; LIT[C.board1] = C.board2;
  LIT[C.night1] = C.night2; LIT[C.night2] = C.night3; LIT[C.night3] = C.slate3; LIT[C.amb1] = C.amb2; LIT[C.slate3] = C.slate4;
  var SH = {};
  SH[C.leaf1] = C.leaf0; SH[C.leaf2] = C.leaf1; SH[C.leaf3] = C.leaf1; SH[C.leaf0] = C.night1; SH[C.amb3] = C.leaf1; SH[C.white] = C.leaf1;
  SH[C.slate2] = C.slate1; SH[C.slate3] = C.slate2; SH[C.slate4] = C.slate3; SH[C.slate5] = C.slate4; SH[C.slate6] = C.slate5; SH[C.slate1] = C.slate0;
  SH[C.night1] = C.night0; SH[C.board0] = C.night0; SH[C.night2] = C.night1; SH[C.night3] = C.night2; SH[C.board1] = C.board0;
  function shade(c) { return SH[c] || c; }

  /* ---------- 땅: 잔디, 큰길(앞), 샛길(왼쪽), 주차장, 뒤 마당 ---------- */
  var ROAD = { y0: RD + 28, y1: RD + 52 }, SIDE = { x0: -74, x1: -50 };
  var LAMPS = [[-40, RD + 22], [70, RD + 22], [180, RD + 22], [-46, 40], [150, 40]];
  var GRASS = [
    ['..........', '...l......', '..dl......', '.dd.....l.', '.......dl.', '......dd..', '..........', '..........'],
    ['..........', '......l...', '.....dl...', '....dd....', '..........', '.l........', 'dl........', '..........'],
    ['..........', '..........', '..l...l...', '.dl..dl...', 'dd..dd....', '..........', '........l.', '.......dd.'],
    ['..........', '..........', '..........', '....y.....', '...ywy....', '....y.....', '..........', '..........']
  ];
  function grassAt(o, x, y) {
    var tx = Math.floor(x / 10), ty = Math.floor(y / 8);
    var h = hash(tx + 11, ty + 7), v = h < 0.035 ? 3 : h < 0.4 ? 0 : h < 0.75 ? 1 : 2;
    var ch = GRASS[v][((y % 8) + 8) % 8][((x % 10) + 10) % 10];
    var sm = smooth(x + 40, y, 34), dark = sm < 0.28 || (sm < 0.32 && ((x + y) & 1));
    var base = dark ? o.g1 : o.g2;
    if (ch === 'd') return dark ? o.g0 : o.g1;
    if (ch === 'l') return o.g3;
    if (ch === 'y') return o.fl; if (ch === 'w') return o.fl2;
    return base;
  }
  function ground(b, cx, cy) {
    var o = O(), night = DEF._night;
    var lamps = LAMPS.map(function (l) { var p = ISO.proj(l[0], l[1], GZ); return { x: cx + p.x, y: cy + p.y }; });
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var wx = x - cx, wy = y - cy + GZ;
      var X = Math.floor((wx + 2 * wy) / 2), Y = Math.floor((2 * wy - wx) / 2);
      var c = grassAt(o, x, y);
      // 뒤 마당(공장 앞 콘크리트)
      if (Y < -84 && X > -340) {                                       // 공장 앞 콘크리트
        c = ((X >> 4) + (Y >> 4)) & 1 ? o.conc : o.concL;
        if ((X & 15) === 0 || (Y & 15) === 0) c = o.concD;
      }
      if (Y >= -70 && Y < -50 && X > -340) {                          // 뒤 작업 도로
        c = hash(X, Y) < 0.08 ? o.aspD : o.asp;
        if (Y === -60 && ((X >> 3) & 1)) c = o.lnW;
      }
      if (Y === -71 || Y === -50) c = o.pv1;
      // 주차장(샛길 왼쪽)
      if (X < SIDE.x0 - 4 && X > -146 && Y > -6 && Y < 78) {
        c = hash(X, Y) < 0.06 ? o.aspD : o.asp;
        if ((Y + 200) % 22 === 0 && X > -140) c = o.lnW;
        if (X === -144 || Y === -5 || Y === 77) c = o.pv1;
      }
      // 샛길
      if (X >= SIDE.x0 && X < SIDE.x1 && Y < ROAD.y1) {
        c = hash(X, Y) < 0.08 ? o.aspD : (hash(X + 3, Y) < 0.05 ? o.aspL : o.asp);
        if ((X === SIDE.x0 + 12) && ((Y >> 3) & 1) && Y < ROAD.y0) c = o.lnY;
        if (X === SIDE.x0 || X === SIDE.x1 - 1) c = o.lnW;
      }
      if ((X === SIDE.x0 - 1 || X === SIDE.x1) && Y < ROAD.y0) c = o.pv1;           // 연석
      // 큰길
      if (Y >= ROAD.y0 && Y < ROAD.y1) {
        c = hash(X, Y) < 0.08 ? o.aspD : (hash(X + 5, Y) < 0.05 ? o.aspL : o.asp);
        if (Y === ROAD.y0 + 12 && ((X >> 3) & 1) && !(X >= SIDE.x0 && X < SIDE.x1)) c = o.lnY;
        if ((Y === ROAD.y0 + 1 || Y === ROAD.y1 - 2) && !(X >= SIDE.x0 - 2 && X < SIDE.x1 + 2)) c = o.lnW;
        // 건널목
        if (X > 70 && X < 86 && Y > ROAD.y0 + 2 && Y < ROAD.y1 - 3 && ((Y >> 1) & 1)) c = o.lnW;
      }
      if (Y === ROAD.y0 - 1 || Y === ROAD.y1) c = o.pv1;
      // 넓은 화면: 큰길 건너 주차장·마당, 오른쪽 설비 마당
      if (Y > ROAD.y1 + 10 && Y < ROAD.y1 + 96 && X > -440 && X < -40) {
        c = hash(X, Y) < 0.06 ? o.aspD : o.asp;
        if (((X + 440) % 26 === 0 && ((Y - ROAD.y1 - 10) % 44) < 30) || (Y - ROAD.y1 - 10) % 44 === 40) c = o.lnW;
        if (X === -439 || X === -41 || Y === ROAD.y1 + 11 || Y === ROAD.y1 + 95) c = o.pv1;
      }
      if (Y > ROAD.y1 + 10 && Y < ROAD.y1 + 130 && X >= -20 && X < 340) {
        c = ((X >> 4) + (Y >> 4)) & 1 ? o.conc : o.concL;
        if ((X & 15) === 0 || (Y & 15) === 0) c = o.concD;
      }
      if (X > RW + 110 && X < 460 && Y > -60 && Y < ROAD.y0 - 8) {
        c = ((X >> 4) + (Y >> 4)) & 1 ? o.conc : o.concL;
        if ((X & 15) === 0 || (Y & 15) === 0) c = o.concD;
        if (Y > 30 && Y < 44) c = (X >> 3) & 1 ? o.lnY : o.asp;
      }
      // 보도(방과 큰길 사이, 샛길 옆)
      if ((Y >= RD + 6 && Y < ROAD.y0 - 1 && X > SIDE.x1) || (X > SIDE.x1 && X < -10 && Y > -24 && Y < ROAD.y0 && X < -40)) {
        c = (((X >> 3) + (Y >> 3)) & 1) ? o.pv0 : o.pv1;
        if ((X & 7) === 0 || (Y & 7) === 0) c = o.pvL;
      }
      // 방 그림자 (오른쪽·아래)
      var dxr = X - (RW + 4), dyr = Y - (RD + 4);
      if ((dxr >= 0 && dxr < 7 && Y > -4 && Y < RD + 10) || (dyr >= 0 && dyr < 7 && X > -4 && X < RW + 10)) {
        var dd = Math.min(dxr >= 0 && dxr < 7 ? dxr : 9, dyr >= 0 && dyr < 7 ? dyr : 9);
        if (dd < 4 || ((x + y) & 1)) c = shade(c);
      }
      if (night) {
        for (var i = 0; i < lamps.length; i++) {
          var ddx = x - lamps[i].x, ddy = (y - lamps[i].y) * 2, d2 = ddx * ddx + ddy * ddy;
          if (d2 < 420 || (d2 < 700 && ((x + y) & 1))) { c = LIT[c] || c; break; }
        }
        // 방 앞쪽으로 새는 빛
        if (Y >= RD + 4 && Y < RD + 14 && X > 0 && X < RW && (Y < RD + 9 || ((x + y) & 1))) c = LIT[c] || c;
      }
      b.px(x, y, c);
    }
  }

  /* ---------- 원통: 화면에서 직접 찍는다. 왼쪽 위 빛, 세로 띠 음영 ---------- */
  /* 밤에는 바깥 소품을 남색 쪽으로 한 번 덮는다(정수 단계) */
  function dim(spr, k) {
    if (!DEF._night) return spr;
    var b = new ISO.Buf(spr.w, spr.h); b.d.set(spr.d); b.tint(C.night1, k || 0.5);
    return { w: spr.w, h: spr.h, d: b.d, ax: spr.ax, ay: spr.ay };
  }
  function cyl(P, X, Y, Z, r, h, M, o) {
    o = o || {};
    var c = ISO.proj(X, Y, Z), rx = r, ry = Math.max(1, Math.round(r / 2));
    var E = [];
    for (var i = 0; i <= 2 * rx; i++) { var x = i - rx; E.push(Math.round(ry * Math.sqrt(Math.max(0, 1 - (x * x) / (rx * rx))))); }
    for (i = 0; i <= 2 * rx; i++) {
      var xx = i - rx, e = E[i], t = i / (2 * rx);
      for (var y = c.y - h + e; y <= c.y + e; y++) {
        var k = c.y + e - y, col;
        if (t < 0.14) col = M.top; else if (t < 0.27) col = M.hl; else if (t < 0.55) col = M.top;
        else if (t < 0.6) col = (y & 1) ? M.top : M.left; else if (t < 0.78) col = M.left;
        else if (t < 0.84) col = (y & 1) ? M.left : M.right; else col = M.right;
        if (o.paint) { var pc = o.paint(t, k, xx); if (pc) col = pc; }
        if (i === 0 || i === 2 * rx || y === c.y + e) col = M.line;
        P.px(c.x + xx, y, col);
      }
    }
    if (o.noTop) return c;
    for (i = 0; i <= 2 * rx; i++) {
      var x2 = i - rx, e2 = E[i];
      for (var y2 = c.y - h - e2; y2 <= c.y - h + e2; y2++) {
        var col2 = M.top;
        if (y2 === c.y - h - e2 || i === 0 || i === 2 * rx) col2 = M.line;
        else if (y2 === c.y - h + e2) col2 = i / (2 * rx) < 0.6 ? M.hl : M.top;
        else if (o.topPaint) { var tp = o.topPaint(x2, y2 - (c.y - h)); if (tp) col2 = tp; }
        P.px(c.x + x2, y2, col2);
      }
    }
    return c;
  }
  /* 화면 테 두른 사각(모니터 화면 등) 칠하기 도우미 */
  function screenPaint(face, fn, frame) {
    return function (f, u, v, W, H) {
      if (f !== face) return null;
      return fn(u, v);
    };
  }

  /* ---------- 화면 무늬(추상): 격자상, 회절 점, 층 단면, 그래프, 문서 ---------- */
  function scr(kind, u, v, W, H, k) {
    // u: 왼→오, v: 위→아래 (0부터)
    k = k || 0;
    if (kind === 'grid') {
      if (((u + k) % 3 === 1) && ((v + (k >> 1)) % 3 === 1)) return C.mint;
      if (((u + k) % 3 === 1) || ((v + (k >> 1)) % 3 === 1)) return C.board2;
      return C.board0;
    }
    if (kind === 'dots') {
      var cx = (W - 1) / 2, cy = (H - 1) / 2, dx = u - cx, dy = v - cy, d = Math.round(Math.sqrt(dx * dx + dy * dy * 1.2));
      if (d === 0) return C.white;
      if ((d === 2 + (k & 1) || d === 4 + (k & 1)) && ((u + v) & 1)) return C.mint;
      return C.board0;
    }
    if (kind === 'layers') {
      var band = Math.floor((v + (k % 2)) / 2), cols = [C.slate5, C.slate3, C.blue3, C.slate4, C.night3, C.slate5, C.slate2];
      var cc = cols[band % cols.length];
      if (u >= ((k * 2) % W) && u < ((k * 2) % W) + 2 && v > 1 && v < H - 1) return C.amb3;
      return cc;
    }
    if (kind === 'graph') {
      var yv = Math.round((H - 2) / 2 + Math.sin((u + k * 2) / 1.7) * (H - 3) / 2.6);
      if (v === yv) return C.mint;
      if (v === H - 1 || u === 0) return C.board2;
      return C.board0;
    }
    if (kind === 'doc') {
      if (v === 0) return C.blue1;
      if (u > 0 && u < W - 1 && v > 1 && (v % 2 === 0) && u < W - 1 - ((v * 3 + k) % 4)) return C.slate3;
      if (u > W - 5 && v > 1 && v < 5) return C.blue3;
      return C.white;
    }
    if (kind === 'cross') { // 단면 사진 + 노란 측정선
      var top = 2 + ((u + k) % 5 === 0 ? 1 : 0);
      if (v === 1 && u > 1 && u < W - 2) return C.amb2;
      if (u === 1 && v > 0 && v < H - 1) return C.amb2;
      if (u === W - 2 && v > 0 && v < H - 1) return C.amb2;
      if (v < top) return C.board0;
      if (v < top + 2) return C.slate5;
      if (v < top + 4) return ((u >> 1) & 1) ? C.slate3 : C.slate4;
      return (u + v) % 5 === 0 ? C.slate2 : C.slate1;
    }
    return C.board0;
  }
  /* 모니터: 얼굴이 +X(right) 또는 +Y(left). 화면 안은 scr(kind) */
  function monitor(P, x, y, z, along, h, face, kind, k, M) {
    M = M || DK;
    var w = face === 'left' ? along : 2, d = face === 'left' ? 2 : along;
    // 받침
    if (face === 'left') { P.box(x + (along >> 1) - 1, y, z, 3, 2, 1, M); P.box(x + (along >> 1), y, z + 1, 1, 1, 2, M, { noHL: true }); }
    else { P.box(x, y + (along >> 1) - 1, z, 2, 3, 1, M); P.box(x, y + (along >> 1), z + 1, 1, 1, 2, M, { noHL: true }); }
    P.box(x, y, z + 3, w, d, h, M, { paint: function (f, u, v) {
      if (f !== face) return null;
      var W = along - 2, H = h - 2, uu = u - 1, vv = H - 1 - (v - 1);
      if (uu < 0 || uu >= W || vv < 0 || vv >= H) return null;
      return scr(kind, uu, vv, W, H, k);
    } });
  }
  function stackLight(b, p, lx, ly, lz, now, ph) {
    var q = ISO.proj(lx, ly, lz), x = p.x + q.x, y = p.y + q.y;
    b.px(x, y, C.slate2); b.px(x, y - 1, C.slate2);
    var blink = Math.floor((now + (ph || 0)) / 520) % 2;
    var segs = [[C.leaf3, C.leaf1], [blink ? C.amb3 : C.amb1, C.amb0], [C.red1, C.red0]];
    for (var i = 0; i < 3; i++) {
      var yy = y - 3 - i * 3;
      b.px(x - 1, yy, segs[i][0]); b.px(x, yy, segs[i][0]); b.px(x + 1, yy, segs[i][1]);
      b.px(x - 1, yy - 1, segs[i][0]); b.px(x, yy - 1, i === 1 && blink ? C.white : segs[i][0]); b.px(x + 1, yy - 1, segs[i][1]);
      b.px(x - 1, yy + 1, C.slate2); b.px(x, yy + 1, C.slate3); b.px(x + 1, yy + 1, C.slate2);
    }
    b.px(x - 1, y - 12, C.slate2); b.px(x, y - 12, C.slate3); b.px(x + 1, y - 12, C.slate2);
    if (blink) { b.px(x - 2, y - 7, C.amb3); b.px(x + 2, y - 7, C.amb3); }
  }

  /* ---------- 방 ---------- */
  function inBand(X, Y, x0, y0, x1, y1, w) { // 사각 테두리 띠
    if (X < x0 || X >= x1 || Y < y0 || Y >= y1) return false;
    return X < x0 + w || X >= x1 - w || Y < y0 + w || Y >= y1 - w;
  }
  function floorPaint(st) {
    return function (face, u, v) {
      if (face !== 'top') {
        // 이중 바닥 받침 옆면: 환기 틈
        if (v === 5) return C.slate4;
        var m = u % 16; if (v > 1 && v < 4 && m > 4 && m < 12) return (m & 1) ? C.slate1 : C.slate2;
        return null;
      }
      var X = u - 4, Y = v - 4;
      if (X < 0 || Y < 0) return C.slate4;
      if (X >= RW || Y >= RD) return (X + Y) & 1 ? C.slate4 : C.slate5;
      // 노란 안전선
      if (inBand(X, Y, 38, 4, 76, 42, 2)) return C.amb2;
      if (inBand(X, Y, 38, 4, 76, 42, 3)) return C.amb1;
      if (X >= 21 && X < 33 && Y >= 82 && Y < 106) { if (X === 21 || X === 32 || Y === 82 || Y === 105) return C.blue0; return ((X - 21) % 4 === 0 || (Y - 82) % 6 === 0) ? C.blue1 : C.blue2; }   // 끈끈이 매트
      if (X >= 33 && X < 36 && Y >= 82 && Y < 106) return ((X + Y) >> 2) & 1 ? C.amb2 : C.slate1;   // 문 앞 빗금
      if ((Y === 74 || Y === 75) && X > 24 && X < RW - 2) return C.amb2;                             // 통로 선
      if ((Y === 98 || Y === 99) && X > 62 && X < RW - 2) return C.amb2;
      if (X >= 34 && X < 37 && Y >= 6 && Y < 40) return ((X + Y) >> 2) & 1 ? C.amb2 : C.slate1;       // 가공 장비 앞 빗금
      if (st.scope2 && inBand(X, Y, 92, 44, 124, 72, 2)) return C.amb2;
      if (st.autoMetro && inBand(X, Y, 100, 82, 126, 110, 1)) return C.amb2;
      // 구멍 뚫린 타일
      var tu = X & 15, tv = Y & 15, ti = X >> 4, tj = Y >> 4;
      if (tu === 0 || tv === 0) return XC.tileLo;
      if (tu === 1 || tv === 1) return XC.tileHi;
      var solid = (tj === 4 || tj === 5) && ti > 0 || hash(ti, tj) < 0.12;   // 통로는 막힌 타일
      if (!solid && tu > 2 && tu < 15 && tv > 2 && tv < 15 && (tu % 3 === 0) && (tv % 3 === 0)) return XC.hole;
      if (solid && hash(X, Y) < 0.02) return XC.tileHi;
      // 천장 불빛 반사 띠
      if (((X - Y + 600) % 64) < 2 && !solid) return XC.tileHi;
      return XC.tile;
    };
  }
  function framed(fn, fr) {
    fr = fr || [C.slate2, C.white, C.slate4];
    return function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return fr[0];
      if (u === 1 || v === H - 2) return fr[1];
      if (u === W - 2 || v === 1) return fr[2];
      return fn(u - 2, v - 2, W - 4, H - 4);
    };
  }
  function wallPaint(decals, side) {
    return function (face, u, v) {
      var inner = (side === 'L' && face === 'right') || (side === 'R' && face === 'left');
      if (face === 'top') return null;
      if (!inner) { // 바깥 마구리
        if (v < 3) return C.slate3; if (u % 8 === 0) return C.slate4; return C.slate5;
      }
      var U = side === 'R' ? u - 4 : u;
      for (var i = decals.length - 1; i >= 0; i--) {
        var d = decals[i]; if (d.side !== side) continue;
        if (U >= d.u && U < d.u + d.w && v >= d.v && v < d.v + d.h) { var c = d.fn(U - d.u, v - d.v, d.w, d.h); if (c) return c; }
      }
      if (v === 0) return C.slate2;
      if (v < 3) return v === 2 ? C.white : C.slate4;                // 걸레받이(스테인리스)
      if (v === 3) return C.slate4;
      // 위쪽 공기 필터 띠
      if (v >= WH - 9) {
        if (v === WH - 9 || v === WH - 1) return C.slate3;
        if (U % 16 === 0) return C.slate3;
        if (U % 16 === 13 && v === WH - 3) return C.mint;
        if (U % 16 === 1 || v === WH - 2) return C.white;
        return ((U + v) & 1) ? C.slate4 : C.slate5;
      }
      if (v === WH - 10) return C.white;
      if (v === WH - 11) return C.slate4;
      if (U % 16 === 0) return side === 'L' ? C.slate4 : C.slate5;     // 판 이음매
      if (U % 16 === 1) return C.white;
      if (v === 30) return side === 'L' ? C.slate5 : XC.panel;
      return side === 'L' ? XC.wallL : XC.wallR;
    };
  }
  function decals(st) {
    var D = [];
    var L = function (u, v, w, h, fn) { D.push({ side: 'L', u: u, v: v, w: w, h: h, fn: fn }); };
    var Rr = function (u, v, w, h, fn) { D.push({ side: 'R', u: u, v: v, w: w, h: h, fn: fn }); };
    // 교대표: 네 칸(주간 호박, 오후 파랑, 야간 남색, 휴무 초록)
    L(66, 22, 11, 18, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (v >= H - 3) return C.night2;
      var col = [C.amb2, C.blue2, C.night3, C.leaf2][Math.floor((u - 1) / 2.3) % 4];
      if (v % 3 === 0) return C.slate4;
      if ((u + v) % 4 === 0) return col;
      return C.white;
    });
    // 비상 샤워 표지 (초록 판, 흰 사람 모양 추상)
    L(56, 40, 9, 7, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.leaf0;
      if ((u === 4 && v > 1 && v < 5) || (v === 4 && u > 2 && u < 6) || (u === 4 && v === 5)) return C.white;
      if (v === 1 && (u === 3 || u === 5)) return C.blue3;
      return C.leaf1;
    });
    // 소화기 표지
    L(70, 12, 5, 7, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.red0; return v === 3 ? C.white : C.red2; });
    // 비상구 등 (초록)
    L(84, 46, 12, 5, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2; if ((u === 3 && v > 0) || (u === 7 && v === 2) || (v === 2 && u > 3 && u < 7)) return C.white; return C.leaf2; });
    // 디지털 시계 (오른벽)
    Rr(76, 40, 14, 6, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate2;
      if (v > 0 && v < H - 1 && [2, 3, 5, 6, 8, 10, 11].indexOf(u) >= 0 && (v !== 2 || u % 3 === 2)) return C.mint;
      return C.night0;
    });
    // 차압계(둥근 눈금판)
    L(58, 30, 7, 7, function (u, v, W, H) {
      var dx = u - 3, dy = v - 3, d = dx * dx + dy * dy;
      if (d > 10) return null; if (d > 6) return C.slate2;
      if ((u === 3 && v >= 3 && v <= 5) || (u === 4 && v === 5)) return C.red1;
      return C.white;
    });
    // 벽 전화
    Rr(118, 12, 5, 8, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate1; if (v > 4 && u > 0 && u < 4) return (u + v) % 2 ? C.slate3 : C.slate2; return C.slate3; });
    // 오른벽 판: 장비 사용 기록표
    Rr(2, 26, 10, 14, function (u, v, W, H) { if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.slate3; if (v === H - 2) return C.blue1; return v % 2 && u > 1 && u < W - 2 ? C.slate4 : C.white; });
    if (st.logboard) Rr(92, 24, 20, 16, framed(function (u, v, W, H) {
      if (v === H - 1) return C.slate4;
      var notes = [[1, 6, C.amb3], [6, 7, C.pink], [12, 3, C.blue3], [3, 1, C.leaf3], [10, 1, C.amb3]];
      for (var i = 0; i < notes.length; i++) { var n = notes[i]; if (u >= n[0] && u < n[0] + 4 && v >= n[1] && v < n[1] + 4) return (v === n[1] + 3) ? C.amb1 : n[2]; }
      if (v % 2 === 0 && u > 0 && u < W - 1 && (u + v) % 7 !== 0) return C.slate3;
      return C.white;
    }, [C.slate2, C.slate5, C.slate3]));
    if (st.certframe) Rr(114, 30, 11, 9, framed(function (u, v, W, H) {
      if (v === 0 && u > 1 && u < W - 2) return C.amb1;
      if (u === W - 2 && v === H - 2) return C.red2;
      return v % 2 && u > 0 && u < W - 1 ? C.slate4 : C.cream;
    }, [C.wood0, C.amb2, C.amb1]));
    if (st.plaque) Rr(113, 21, 13, 6, function (u, v, W, H) {
      if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood0;
      if (v === 2 && u > 2 && u < W - 3 && u % 2) return C.amb0;
      if (v === H - 2 || u === 1) return C.amb3;
      return C.amb2;
    });
    if (st.teamboard) L(38, 26, 16, 14, framed(function (u, v, W, H) {
      if (v === H - 1) return C.night2;
      var col = u < 3 ? [C.amb2, C.blue2, C.night3, C.leaf2][(v >> 1) % 4] : null;
      if (col && v < H - 1) return col;
      if (u > 3 && v % 2 === 0 && (u * 3 + v) % 5 !== 0) return C.slate3;
      return C.white;
    }, [C.slate2, C.slate5, C.slate3]));
    return D;
  }
  function roomSprite(st) {
    var P = new ISO.Painter(470);
    P.box(-4, -4, GZ, RW + 8, RD + 8, -GZ, { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 }, { paint: floorPaint(st), noHL: true });
    var ds = decals(st), WM = { hl: C.white, top: C.slate6, left: XC.wallR, right: XC.wallL, line: C.slate2 };
    P.box(-4, -4, 0, RW + 8, 4, WH, WM, { paint: wallPaint(ds, 'R') });
    P.box(-4, 0, 0, 4, RD + 4, WH, WM, { paint: wallPaint(ds, 'L') });
    // 벽 밑 배관 세 줄(오른벽)과 받침쇠
    var PB = { hl: C.blue3, top: C.blue2, left: C.blue1, right: C.blue0, line: C.blue0 };
    var PA = { hl: C.amb3, top: C.amb2, left: C.amb1, right: C.amb0, line: C.amb0 };
    var PS = { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate3 };
    P.box(4, 0, 6, RW - 4, 1, 1, PS, { noHL: true });
    P.box(4, 0, 9, RW - 4, 1, 1, PA, { noHL: true });
    P.box(4, 0, 12, RW - 4, 1, 1, PB, { noHL: true });
    for (var i = 8; i < RW; i += 20) P.box(i, 0, 5, 1, 2, 9, ST, { noHL: true });
    P.box(0, 4, 7, 1, 50, 1, PS, { noHL: true }); P.box(0, 4, 10, 1, 50, 1, PB, { noHL: true });
    // 케이블 덕트(두 벽 위쪽)
    var TR = { hl: C.white, top: C.slate4, left: C.slate5, right: C.slate4, line: C.slate2 };
    P.box(2, 0, 42, RW - 2, 5, 2, TR, { paint: function (f, u, v) { if (f === 'top') { if (v === 1) return C.night2; if (v === 2) return C.blue1; if (v === 3) return C.amb1; } return null; } });
    P.box(0, 2, 42, 5, RD - 36, 2, TR, { paint: function (f, u, v) { if (f === 'top') { if (u === 1) return C.night2; if (u === 2) return C.red1; if (u === 3) return C.blue1; } return null; } });
    for (i = 10; i < RW; i += 24) P.box(i, 0, 44, 1, 1, 4, ST, { noHL: true });
    return P.sprite();
  }

  /* ---------- 장비 ---------- */
  /* 현미경 기둥: 받침, 관찰부, 여러 마디 원통, 전자총, 옆에 고압선 */
  function column(k) {
    var P = new ISO.Painter(260), cx = 13, cy = 13;
    // 방진 받침(남색)
    P.box(0, 0, 0, 26, 26, 5, NV, { paint: function (f, u, v) { return f !== 'top' && v === 2 && u % 6 === 3 ? C.night3 : null; } });
    // 관찰부 몸통: 아래 어두운 띠, 위 흰 판
    P.box(1, 1, 5, 24, 24, 20, EQ, { paint: function (f, u, v) {
      if (v < 4) return f === 'left' ? C.slate3 : C.slate2;
      if (v === 4) return C.slate4;
      if (f === 'left') {
        if (u >= 6 && u <= 17 && v >= 8 && v <= 17) { // 관찰창(형광 화면)
          if (u === 6 || u === 17 || v === 8 || v === 17) return C.slate1;
          var dx = u - 11.5, dy = v - 12.5;
          if (dx * dx + dy * dy * 1.3 < 9) return (k + u + v) % 5 === 0 ? C.white : ((u + v) % 2 ? C.mint : C.leaf3);
          if (u === 7 || v === 16) return C.board2;
          return C.board0;
        }
        if (v === 6 && (u === 2 || u === 4)) return C.mint;
        if (v === 6 && u === 20) return k % 2 ? C.amb3 : C.amb1;
        if (u === 21 && v < 18 && v > 5) return C.slate4;
        if (v === 19) return C.slate4;
      }
      if (f === 'right') {
        if (v === 19) return C.slate3;
        if (u > 3 && u < 20 && v > 6 && v < 17 && (v % 3 === 0)) return C.slate3;     // 환기 틈
        if (u === 12) return C.slate4;
      }
      return null;
    } });
    P.box(0, 0, 25, 26, 26, 2, ST);
    // 카메라 상자(아래 앞쪽)
    P.box(9, 25, 5, 9, 3, 7, DK, { paint: function (f, u, v) { return f === 'left' && v === 4 && u > 1 && u < 7 ? C.blue2 : null; } });
    function ringed(z, r, h, M, band) {
      return cyl(P, cx, cy, z, r, h, M, { paint: function (t, kk) { if (band && kk >= band[0] && kk <= band[1]) return t < 0.27 ? NV.hl : t < 0.6 ? NV.top : t < 0.8 ? NV.left : NV.right; return null; } });
    }
    ringed(27, 11, 4, ST);
    ringed(31, 9, 10, EQ, [3, 5]);
    // 시편 막대 구멍(오른쪽으로 튀어나온 고니오미터)
    P.box(cx + 8, cy - 2, 33, 8, 5, 5, ST, { paint: function (f, u, v) { return f === 'right' ? (v === 2 ? C.slate2 : null) : null; } });
    P.box(cx + 16, cy - 1, 34, 3, 3, 3, DK);
    ringed(41, 10, 3, ST);
    ringed(44, 8, 11, EQ, [7, 8]);
    // 옆 검출기(왼쪽 앞으로)
    P.box(cx - 2, cy + 7, 46, 5, 8, 5, ST, { paint: function (f, u, v) { return f === 'left' ? (u === 1 ? C.slate2 : null) : null; } });
    P.box(cx - 1, cy + 14, 47, 3, 2, 3, DK);
    ringed(55, 9, 3, ST);
    ringed(58, 8, 10, EQ, [2, 3]);
    ringed(68, 9, 3, ST);
    ringed(71, 7, 7, ST);
    // 전자총 통(고압 탱크)
    ringed(78, 11, 3, DK);
    ringed(81, 10, 14, EQ, [10, 11]);
    cyl(P, cx, cy, 95, 8, 2, ST);
    cyl(P, cx, cy, 97, 5, 2, ST);
    cyl(P, cx, cy, 99, 2, 3, DK);
    // 고압선: 탱크 꼭대기에서 오른쪽 캐비닛 꼭대기로 굵게 늘어짐
    var a = ISO.proj(cx + 1, cy - 1, 101), b = ISO.proj(cx + 34, cy - 10, 56);
    for (var s = 0; s <= 80; s++) {
      var tt = s / 80, x = Math.round(a.x + (b.x - a.x) * tt), y = Math.round(a.y + (b.y - a.y) * tt - Math.sin(tt * Math.PI) * 10);
      P.px(x, y - 1, C.night0); P.px(x, y, C.night3); P.px(x, y + 1, C.night1); P.px(x, y + 2, C.night0);
    }
    return P.sprite();
  }
  /* 전원 캐비닛: 기둥 옆 키 큰 장 */
  function powerCab() {
    var P = new ISO.Painter(160);
    P.box(0, 0, 0, 14, 12, 50, EQ, { paint: function (f, u, v) {
      if (f === 'left') {
        if (u === 7) return C.slate4;
        if (v > 40 && v < 47 && u > 1 && u < 6) return (v === 41 || u === 2) ? C.slate3 : ((u + v) % 3 ? C.board1 : C.mint);   // 계기 창
        if (v > 40 && v < 47 && u > 8 && u < 13) { if (v === 44 && (u === 9 || u === 11)) return C.leaf3; if (v === 44 && u === 12) return C.red2; if (v === 42) return C.slate4; }
        if (v > 4 && v < 34 && v % 3 === 0 && u !== 7 && u > 0 && u < 13) return C.slate4;   // 환기 틈
        if (v === 37 && (u === 5 || u === 9)) return C.slate2;   // 손잡이
        if (v === 36 && (u === 5 || u === 9)) return C.slate2;
        if (v < 3) return C.slate3;
      }
      if (f === 'right') { if (v < 3) return C.slate2; if (u % 4 === 0 && v > 6 && v < 44) return C.slate3; }
      return null;
    } });
    P.box(-1, -1, 50, 16, 14, 2, ST);
    return P.sprite();
  }
  /* 시편 가공 장비: 큰 몸통, 진공 챔버, 세운 기둥과 기운 기둥, 조작 판, 팔 달린 모니터 */
  function fib(k) {
    var P = new ISO.Painter(220);
    P.box(0, 0, 0, 26, 22, 3, DK);
    P.box(0, 0, 3, 26, 22, 20, EQ, { paint: function (f, u, v) {
      if (f !== 'top' && v < 3) return f === 'left' ? C.slate3 : C.slate2;
      if (f !== 'top' && v === 3) return C.slate4;
      if (f === 'right') {
        if (u === 11) return C.slate4;
        if (v === 16) return C.slate4;
        if (u > 13 && u < 20 && v > 4 && v < 14 && v % 2 === 0) return C.slate4;
        if (u > 2 && u < 9 && v > 5 && v < 12) { if (v === 6 || v === 11 || u === 3 || u === 8) return C.slate3; return C.slate5; }
        if (v === 18 && (u === 3 || u === 5)) return C.mint;
      }
      if (f === 'left') {
        if (u === 12 || v === 16) return C.slate4;
        if (u > 2 && u < 10 && v > 3 && v < 14 && v % 3 === 0) return C.slate4;
        if (v === 18 && u > 14 && u < 23) return C.blue1;
        if (v === 19 && u > 14 && u < 23) return C.blue2;
      }
      return null;
    } });
    // 진공 챔버
    P.box(4, 3, 23, 15, 14, 11, ST, { paint: function (f, u, v) {
      if (f === 'right' && u > 4 && u < 10 && v > 3 && v < 8) { if (u === 5 || v === 7) return C.slate2; return (u + v) % 3 ? C.blue1 : C.blue3; }   // 들여다보는 창
      if (f === 'left' && v === 5 && u > 1 && u < 13) return C.slate3;
      if (f !== 'top' && (v === 1 || v === 9)) return C.slate3;
      return null;
    } });
    P.box(3, 2, 34, 17, 16, 2, ST);
    // 세운 전자 기둥
    cyl(P, 10, 9, 36, 4, 14, EQ, { paint: function (t, kk) { return kk === 4 || kk === 9 ? C.slate3 : null; } });
    cyl(P, 10, 9, 50, 5, 3, ST);
    // 기운 이온 기둥(오른쪽 위로 기울어짐)
    for (var i = 0; i < 6; i++) cyl(P, 14 + i * 1, 11 - i, 36 + i * 3, 3, 4, i === 2 ? NV : ST);
    cyl(P, 20, 5, 54, 4, 3, ST);
    cyl(P, 20, 5, 57, 2, 2, DK);
    // 가스 주입관
    P.box(17, 12, 36, 6, 2, 2, ST); P.box(22, 12, 36, 2, 2, 4, R.amber);
    // 펌프 상자(뒤)
    P.box(19, 1, 23, 6, 6, 7, DK, { paint: function (f, u, v) { return f === 'right' && v === 4 ? C.slate3 : null; } });
    // 조작 탁자 (+Y 쪽 붙음)
    P.box(0, 22, 0, 2, 2, 12, ST, { noHL: true }); P.box(16, 22, 0, 2, 2, 12, ST, { noHL: true }); P.box(0, 30, 0, 2, 2, 12, ST, { noHL: true }); P.box(16, 30, 0, 2, 2, 12, ST, { noHL: true });
    P.box(-1, 21, 12, 20, 12, 2, EQ);
    P.box(2, 24, 14, 8, 4, 1, DK, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });   // 자판
    P.box(12, 25, 14, 4, 4, 2, DK, { paint: function (f, u, v) { return f === 'top' ? ((u === 1 && v === 1) ? C.red2 : (u === 2 && v === 2 ? C.amb2 : null)) : null; } });  // 손잡이 판
    // 팔 달린 모니터
    P.box(1, 22, 14, 1, 1, 10, ST, { noHL: true });
    monitor(P, 1, 23, 20, 10, 8, 'right', ['layers', 'cross', 'grid', 'layers'][k % 4], k, DK);
    return P.sprite();
  }
  /* 조작 탁자와 모니터 세 대 (+X 쪽을 봄), 조작 판 두 개, 의자 */
  function consoleDesk(k) {
    var P = new ISO.Painter(180);
    P.box(0, 0, 0, 12, 32, 12, EQ, { paint: function (f, u, v) {
      if (f === 'right') { if (u === 10 || u === 21) return C.slate4; if (v === 9 && (u === 4 || u === 15 || u === 26)) return C.slate3; if (v < 2) return C.slate3; }
      if (f === 'left' && v < 2) return C.slate3;
      return null;
    } });
    P.box(-1, -1, 12, 15, 34, 2, { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 });
    monitor(P, 1, 1, 14, 10, 9, 'right', ['grid', 'dots', 'layers', 'grid'][k % 4], k);
    monitor(P, 1, 11, 14, 10, 9, 'right', ['dots', 'layers', 'grid', 'dots'][k % 4], k + 1);
    monitor(P, 1, 21, 14, 10, 9, 'right', ['graph', 'graph', 'cross', 'graph'][k % 4], k);
    // 조작 판(초점·방향 손잡이)
    [3, 22].forEach(function (y, i) {
      P.box(6, y, 14, 6, 7, 1, DK, { paint: function (f, u, v) {
        if (f !== 'top') return null;
        if ((u === 1 || u === 4) && (v === 1 || v === 4)) return i ? C.amb2 : C.slate4;
        if (u === 2 && v === 5) return C.mint;
        return null;
      } });
      P.box(8, y + 2, 15, 2, 2, 1, ST);
    });
    P.box(8, 12, 14, 4, 8, 1, DK, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });   // 자판
    P.box(10, 23, 18, 1, 1, 6, ST, { noHL: true }); // 작업등 기둥
    P.box(9, 22, 24, 3, 3, 1, ST);
    return P.sprite();
  }
  function stool(cl) {
    var P = new ISO.Painter(60);
    P.box(-2, -2, 0, 6, 6, 1, DK);
    P.box(1, 1, 1, 1, 1, 5, ST, { noHL: true });
    P.box(-1, -1, 6, 5, 5, 2, cl || NV);
    return P.sprite();
  }
  /* 시편 홀더 수레와 액체질소 통 */
  function holderCart() {
    var P = new ISO.Painter(140);
    [[0, 0], [14, 0], [0, 9], [14, 9]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 12, ST, { noHL: true }); });
    P.box(0, 0, 3, 15, 10, 1, ST);
    P.box(2, 2, 4, 5, 5, 4, DK, { paint: function (f, u, v) { return f === 'left' && v === 2 && u > 0 && u < 4 ? C.mint : null; } }); // 진공 펌프
    P.box(-1, -1, 12, 17, 12, 2, EQ);
    // 홀더 거치대와 홀더 막대 셋
    P.box(1, 1, 14, 13, 6, 3, DK, { paint: function (f, u, v) { return f === 'top' && v % 2 === 1 ? C.slate1 : null; } });
    [1, 3, 5].forEach(function (y, i) {
      P.box(2, y + 1, 17, 12, 1, 1, ST, { noHL: true });
      P.box(12, y + 1, 17, 2, 1, 1, i === 1 ? R.amber : R.blue, { noHL: true });
      P.box(0, y + 1, 17, 2, 1, 1, DK, { noHL: true });
    });
    // 시편 상자 작은 것
    P.box(3, 8, 14, 4, 3, 2, R.blue); P.box(8, 8, 14, 3, 3, 2, R.cream);
    // 액체질소 통
    cyl(P, 24, 6, 0, 6, 16, ST, { paint: function (t, kk) { return kk === 3 || kk === 12 ? C.slate3 : (kk === 8 && t > 0.3 && t < 0.5 ? C.blue1 : null); } });
    cyl(P, 24, 6, 16, 4, 2, ST);
    cyl(P, 24, 6, 18, 2, 2, DK);
    P.box(19, 2, 14, 1, 1, 5, DK, { noHL: true }); P.box(28, 9, 14, 1, 1, 5, DK, { noHL: true });
    return P.sprite();
  }
  /* 의뢰 접수대: 시료 상자 더미, 전표, 바구니 */
  function intakeDesk() {
    var P = new ISO.Painter(160);
    P.box(0, 0, 0, 30, 9, 13, EQ, { paint: function (f, u, v) {
      if (f === 'left') { if (v < 2) return C.slate3; if (u % 10 === 0) return C.slate4; if (v === 9 && u % 10 > 3 && u % 10 < 7) return C.slate3; if (v === 11) return C.slate5; }
      return null;
    } });
    P.box(-1, -1, 13, 32, 11, 2, { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 });
    // 상자 더미
    P.box(1, 1, 15, 7, 6, 5, R.blue, { paint: function (f, u, v) { return f === 'left' && v === 3 && u > 1 && u < 5 ? C.white : null; } });
    P.box(2, 1, 20, 5, 5, 4, R.cream, { paint: function (f, u, v) { return f === 'left' && v === 1 ? C.red2 : null; } });
    P.box(3, 2, 24, 3, 3, 2, R.blue);
    P.box(9, 2, 15, 5, 5, 3, ST, { paint: function (f, u, v) { return f === 'left' && v === 1 && u > 0 && u < 4 ? C.amb2 : null; } });
    P.box(9, 2, 18, 5, 5, 3, R.amber);
    // 전표 두 장 + 집게판
    P.box(16, 2, 15, 6, 6, 1, R.cream, { paint: function (f, u, v) { return f === 'top' && v % 2 === 0 && u > 0 && u < 5 ? C.slate4 : null; } });
    P.box(17, 3, 16, 5, 5, 1, { hl: C.white, top: C.white, left: C.cream, right: C.sand3, line: C.slate3 }, { paint: function (f, u, v) { return f === 'top' && v % 2 === 1 && u > 0 && u < 4 ? (v === 1 ? C.red2 : C.slate4) : null; } });
    P.box(24, 2, 15, 5, 6, 2, DK, { paint: function (f, u, v) { return f === 'top' && u === 2 && v === 2 ? C.red2 : null; } });   // 바코드 읽개
    P.box(24, 3, 17, 2, 2, 3, DK);
    return P.sprite();
  }
  /* 에어샤워 부스: 방 안쪽 문(+X)과 바깥 문(+Y), 바람 구멍, 상태등 */
  function airShower() {
    var P = new ISO.Painter(160);
    P.box(0, 0, 0, 20, 30, 44, EQ, { paint: function (f, u, v) {
      if (f === 'right') { // 방 안쪽 문
        if (u >= 6 && u <= 24 && v >= 2 && v <= 36) {
          if (u === 6 || u === 24 || v === 36) return C.slate2;
          if (u === 15) return C.slate3;
          if (u > 7 && u < 23 && v > 12 && v < 34 && u !== 15) { // 유리
            if (((u - v + 60) % 9) < 2) return C.white;
            return (u + v) % 7 === 0 ? C.blue2 : C.blue3;
          }
          if (v === 8 && (u === 13 || u === 17)) return C.slate2;   // 손잡이
          if (v === 2) return C.slate3;
          return C.slate5;
        }
        if (u > 1 && u < 5 && v > 6 && v < 38 && v % 3 === 0) return C.slate3;   // 바람 구멍 줄
        if (u > 25 && u < 29 && v > 6 && v < 38 && v % 3 === 0) return C.slate3;
        if (v === 40) return C.slate4;
      }
      if (f === 'left') { // 바깥쪽 문
        if (u >= 3 && u <= 17 && v >= 2 && v <= 36) {
          if (u === 3 || u === 17 || v === 36) return C.slate2;
          if (u > 4 && u < 16 && v > 12 && v < 34) { if (((u - v + 60) % 9) < 2) return C.white; return C.blue2; }
          if (v === 8 && u === 14) return C.slate2;
          return C.slate5;
        }
        if (v === 40) return C.slate4;
        if (v > 38 && v < 42 && u > 5 && u < 15) return v === 40 ? C.blue1 : C.slate4;
      }
      if (f === 'top') { if (u % 4 === 0 || v % 4 === 0) return C.slate4; return (u + v) % 2 ? C.slate5 : C.slate6; }
      return null;
    } });
    P.box(4, 6, 44, 12, 18, 3, ST, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 === 0 ? C.slate4 : null; } });   // 위 송풍기
    return P.sprite();
  }
  /* 비상 샤워(노란 관)와 눈 씻개, 소화기 */
  function emergency() {
    var P = new ISO.Painter(120);
    var YP = { hl: C.amb3, top: C.amb2, left: C.amb1, right: C.amb0, line: C.amb0 };
    P.box(1, 3, 0, 2, 2, 46, YP, { noHL: true });
    P.box(1, 3, 44, 6, 2, 2, YP);
    cyl(P, 8, 4, 38, 4, 2, ST);
    P.box(5, 3, 30, 1, 1, 8, ST, { noHL: true }); P.box(4, 3, 28, 3, 1, 2, R.green);   // 당김 손잡이
    P.box(2, 4, 20, 6, 4, 2, YP);   // 눈 씻개 그릇
    cyl(P, 5, 6, 22, 3, 1, { hl: C.white, top: C.blue3, left: C.slate4, right: C.slate3, line: C.amb0 });
    // 소화기
    cyl(P, 3, 14, 2, 2, 9, R.red, { paint: function (t, kk) { return kk === 6 ? C.white : null; } });
    P.box(2, 13, 13, 2, 2, 2, DK);
    return P.sprite();
  }
  /* 계측 화면: 벽 앞 좁은 책상과 큰 모니터 */
  function metroDesk(k) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 16, 10, 12, EQ, { paint: function (f, u, v) { if (f === 'left') { if (u === 8) return C.slate4; if (v === 9 && (u === 3 || u === 12)) return C.slate3; if (v < 2) return C.slate3; } return null; } });
    P.box(-1, -1, 12, 18, 12, 2, { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 });
    monitor(P, 1, 1, 14, 14, 11, 'left', ['cross', 'cross', 'graph', 'cross'][k % 4], k);
    P.box(3, 6, 14, 8, 3, 1, DK, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });
    P.box(12, 6, 14, 2, 3, 1, ST);
    return P.sprite();
  }
  /* 보고용 컴퓨터: 책상, 본체, 모니터, 프린터 */
  function reportDesk(k) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 2, 10, 12, EQ, { noHL: true }); P.box(13, 0, 0, 2, 10, 12, EQ, { noHL: true });
    P.box(-1, -1, 12, 17, 12, 2, { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 });
    P.box(3, 1, 0, 5, 8, 10, DK, { paint: function (f, u, v) { return f === 'left' && v === 7 && u === 1 ? C.mint : null; } });   // 본체
    monitor(P, 2, 1, 14, 10, 8, 'left', ['doc', 'doc', 'cross', 'doc'][k % 4], k);
    P.box(3, 7, 14, 7, 3, 1, DK, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });
    // 프린터
    P.box(10, 1, 14, 5, 6, 4, EQ, { paint: function (f, u, v) { return f === 'left' && v === 2 ? C.slate3 : null; } });
    P.box(11, 3, 18, 3, 3, 1, R.cream);
    // 서류 꽂이
    P.box(12, 7, 14, 3, 3, 2, R.blue);
    return P.sprite();
  }
  /* 질소 가스통 둘(벽에 사슬로 묶음) */
  function gasBottles() {
    var P = new ISO.Painter(100), GR = { hl: C.board3, top: C.board2, left: C.board1, right: C.board0, line: C.night0 };
    cyl(P, 3, 3, 0, 3, 26, GR, { paint: function (t, kk) { return kk === 20 ? C.white : null; } });
    cyl(P, 3, 3, 26, 2, 3, ST); cyl(P, 3, 3, 29, 1, 3, DK);
    P.box(0, 0, 17, 7, 1, 1, ST, { noHL: true });
    return P.sprite();
  }
  /* 공구 수레: 서랍 세 칸, 위에 공구 상자 */
  function toolCart() {
    var P = new ISO.Painter(90);
    [[0, 0], [9, 0], [0, 7], [9, 7]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 2, DK, { noHL: true }); });
    P.box(0, 0, 2, 10, 8, 12, EQ, { paint: function (f, u, v) {
      if (f === 'left') { if (v === 3 || v === 7 || v === 11) return C.slate3; if (u > 3 && u < 7 && (v === 5 || v === 9 || v === 1)) return C.slate2; }
      if (f === 'right' && (v === 3 || v === 7 || v === 11)) return C.slate4;
      return null;
    } });
    P.box(1, 1, 14, 6, 4, 3, R.red, { paint: function (f, u, v) { return f !== 'top' && v === 2 ? C.red0 : null; } });
    P.box(7, 5, 14, 2, 2, 4, ST);
    return P.sprite();
  }
  /* 철망 선반: 장갑·소모품 상자 */
  function wireRack() {
    var P = new ISO.Painter(120);
    [[0, 0], [9, 0], [0, 17], [9, 17]].forEach(function (l) { P.box(l[0], l[1], 0, 1, 1, 32, ST, { noHL: true }); });
    var cols = [R.blue, R.cream, { hl: C.white, top: C.lilac, left: C.plum, right: C.night2, line: C.night0 }, R.blue, R.amber, R.cream];
    [2, 12, 22, 32].forEach(function (z, i) {
      P.box(0, 0, z, 10, 18, 1, ST, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? C.slate3 : null; } });
      if (z < 32) for (var j = 0; j < 2; j++) { var bx = cols[(i * 3 + j) % cols.length]; P.box(1, 1 + j * 8, z + 1, 8, 7, 5 + ((i + j) % 2) * 2, bx, { paint: function (f, u, v) { return f === 'right' && v === 3 && u > 1 && u < 5 ? C.white : null; } }); }
    });
    return P.sprite();
  }
  function wasteBin() {
    var P = new ISO.Painter(40);
    cyl(P, 3, 3, 0, 3, 7, ST, { paint: function (t, kk) { return kk === 5 ? C.amb2 : null; } });
    return P.sprite();
  }
  /* 시편 보관함: 유리 앞판 습기 막는 장 */
  function shelfCab() {
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 8, 14, 26, EQ, { paint: function (f, u, v) {
      if (f === 'right') {
        if (u === 0 || u === 13 || v === 1 || v === 25) return C.slate3;
        if (v % 6 === 1) return C.slate4;
        var box = ((u >> 1) + (v / 6 | 0)) % 4;
        if (v % 6 < 4 && u % 3 !== 0) return [C.blue2, C.white, C.amb2, C.blue3][box];
        if (((u - v + 40) % 8) === 0) return C.white;
        return C.blue3;
      }
      return null;
    } });
    P.box(2, 4, 26, 4, 5, 2, DK, { paint: function (f, u, v) { return f === 'right' && u === 2 ? C.mint : null; } });   // 습도계
    return P.sprite();
  }
  /* 둘째 현미경: 조금 작은 기둥 */
  function scope2(k) {
    var P = new ISO.Painter(200), cx = 10, cy = 10;
    P.box(0, 0, 0, 20, 20, 4, DK);
    P.box(1, 1, 4, 18, 18, 14, EQ, { paint: function (f, u, v) {
      if (f === 'left' && u >= 5 && u <= 12 && v >= 5 && v <= 11) { if (u === 5 || u === 12 || v === 5 || v === 11) return C.slate2; return (u + v + k) % 4 ? C.board1 : C.mint; }
      if (f === 'right' && v > 4 && v < 12 && v % 3 === 0 && u > 2 && u < 16) return C.slate3;
      return null;
    } });
    cyl(P, cx, cy, 18, 8, 3, ST);
    cyl(P, cx, cy, 21, 7, 10, BL, { paint: function (t, kk) { return kk === 4 ? C.blue0 : null; } });
    cyl(P, cx, cy, 31, 7, 2, ST);
    cyl(P, cx, cy, 33, 6, 10, EQ, { paint: function (t, kk) { return kk === 5 ? C.slate3 : null; } });
    cyl(P, cx, cy, 43, 8, 10, EQ, { paint: function (t, kk) { return kk === 7 ? C.slate3 : null; } });
    cyl(P, cx, cy, 53, 5, 2, ST);
    P.box(cx + 6, cy - 2, 23, 6, 3, 3, ST);
    return P.sprite();
  }
  /* 자동 계측 장비: 상자형, 시료 넣는 문, 안쪽 팔이 보이는 창, 앞 화면 */
  function autoMetro(k) {
    var P = new ISO.Painter(170);
    P.box(0, 0, 0, 22, 20, 3, DK);
    P.box(0, 0, 3, 22, 20, 30, EQ, { paint: function (f, u, v) {
      if (f === 'left') {
        if (u > 2 && u < 19 && v > 14 && v < 26) { // 창
          if (u === 3 || u === 18 || v === 15 || v === 25) return C.slate2;
          if (v === 18 && u > 6 && u < 13) return C.slate4;   // 팔
          if (u === 7 && v > 18 && v < 23) return C.slate4;
          if (v === 17 && u > 12 && u < 16) return C.amb2;
          if (((u - v + 40) % 10) < 2) return C.white;
          return C.blue3;
        }
        if (u > 2 && u < 10 && v > 3 && v < 10) { if (v === 4 || u === 3 || u === 9) return C.slate3; return C.slate5; }  // 넣는 문
        if (v === 12) return C.slate4;
        if (u > 12 && u < 19 && v > 3 && v < 10) { var uu = u - 13, vv = 9 - v; return scr('graph', uu, vv, 6, 6, k); }
      }
      if (f === 'right' && v > 4 && v < 28 && v % 3 === 0 && u > 2 && u < 17) return C.slate4;
      return null;
    } });
    P.box(-1, -1, 33, 24, 22, 2, ST);
    P.box(16, 6, 35, 4, 4, 4, DK);
    return P.sprite();
  }
  /* 후배 자리: 작은 책상, 모니터, 책 */
  function juniorDesk(k) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 2, 9, 12, EQ, { noHL: true }); P.box(20, 0, 0, 2, 9, 12, EQ, { noHL: true });
    P.box(-1, -1, 12, 24, 11, 2, { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 });
    monitor(P, 4, 0, 14, 10, 8, 'left', ['doc', 'grid', 'doc', 'layers'][k % 4], k);
    P.box(15, 2, 14, 5, 6, 1, R.green); P.box(15, 2, 15, 5, 6, 1, R.amber); P.box(16, 3, 16, 3, 4, 1, R.cream);
    P.box(5, 6, 14, 7, 2, 1, DK);
    return P.sprite();
  }
  /* 휴게 의자: 낮은 긴 의자 둘과 물병 */
  function restChairs() {
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 2, 2, 6, ST, { noHL: true }); P.box(18, 0, 0, 2, 2, 6, ST, { noHL: true });
    P.box(-1, -1, 6, 22, 6, 2, NV);
    P.box(22, 2, 0, 5, 5, 8, EQ);
    cyl(P, 24, 4, 8, 1, 4, BL);
    return P.sprite();
  }
  /* 조 편성 보드·자격증 액자·명패는 벽 그림. 사내 강의 자리: 바퀴 달린 칠판 */
  function lectureBoard() {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 2, 8, 1, DK); P.box(20, 0, 0, 2, 8, 1, DK);
    P.box(0, 4, 1, 1, 1, 24, ST, { noHL: true }); P.box(21, 4, 1, 1, 1, 24, ST, { noHL: true });
    P.box(0, 3, 10, 22, 1, 16, EQ, { paint: function (f, u, v) {
      if (f !== 'left') return null;
      if (u === 0 || u === 21 || v === 0 || v === 15) return C.slate3;
      if (u > 2 && u < 10 && v > 3 && v < 12) { var dx = u - 6, dy = v - 7.5; return dx * dx + dy * dy < 9 ? ((u + v) % 2 ? C.blue2 : C.blue3) : C.white; }
      if (v % 3 === 0 && u > 11 && u < 19) return C.slate3;
      if (v === 13 && u > 11 && u < 17) return C.red2;
      return C.white;
    } });
    P.box(1, 3, 9, 20, 2, 1, ST);
    return P.sprite();
  }

  /* ---------- 바깥 ---------- */
  function tree(o, big) {
    var P = new ISO.Painter(140);
    P.box(0, 0, 0, 3, 3, big ? 14 : 9, { hl: o.trunk, top: o.trunk, left: o.trunk, right: o.trunkD, line: o.trunkD });
    var rows = ['....kkkkkk....', '..kkGGgGHGkk..', '.kGGgGHHGGgGk.', 'kGgGHHGGGgGgGk', 'kGGGHGGgGHGggk', 'kgGGGGGgGGGgGk', 'kGgGgGHGGgGggk', '.kgGGGgGGgGgk.', '.kgggGGGGgggk.', '..kkgggggggk..', '....kkkkkk....'];
    var s = ISO.grid(rows, { k: o.lf0, g: o.lf1, G: o.lf2, H: o.lf3 });
    var sc = big ? 2 : 1, top = big ? 12 : 7;
    for (var y = 0; y < s.h * sc; y++) for (var x = 0; x < s.w * sc; x++) {
      var c = s.d[Math.floor(y / sc) * s.w + Math.floor(x / sc)];
      if (c) P.b.d[(P.oy - top - s.h * sc + y) * P.b.w + P.ox - (s.w * sc >> 1) + x + 1] = c;
    }
    return P.sprite();
  }
  function pine(o) {
    var P = new ISO.Painter(100);
    P.box(0, 0, 0, 2, 2, 5, { hl: o.trunk, top: o.trunk, left: o.trunk, right: o.trunkD, line: o.trunkD });
    var rows = ['....k....', '...kGk...', '...kgk...', '..kGgGk..', '..kgGgk..', '.kGgHgGk.', '..kgGgk..', '.kGgGgGk.', 'kGgHgGggk', '.kgGgGgk.', 'kGgGgGgGk', 'kkgggggkk', '..kkkkk..'];
    var s = ISO.grid(rows, { k: o.lf0, g: o.lf1, G: o.lf2, H: o.lf3 });
    P.b.blit(s, P.ox - 4, P.oy - 4 - s.h);
    return P.sprite();
  }
  function lampPost(o) {
    var P = new ISO.Painter(90);
    P.box(-1, -1, 0, 3, 3, 2, ST);
    P.box(0, 0, 2, 1, 1, 30, { hl: C.slate4, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 }, { noHL: true });
    P.box(0, 0, 31, 6, 1, 1, ST, { noHL: true });
    P.box(4, -1, 29, 4, 3, 2, { hl: o.lamp, top: C.slate4, left: o.lamp, right: o.lamp, line: C.slate1 });
    return P.sprite();
  }
  function hedge(o, len, axis) {
    if (SEASON === 'spring') o = DEF._night ? OUT.night : OUT.day;   // 울타리 나무는 봄에도 초록
    var P = new ISO.Painter(300);
    var M = { hl: o.lf3, top: o.lf2, left: o.lf1, right: o.lf0, line: o.lf0 };
    var paint = function (f, u, v) { if (f === 'top' && hash(u, v) < 0.18) return o.lf3; if (f !== 'top' && hash(u * 3, v) < 0.2) return o.lf0; return null; };
    if (axis === 'X') P.box(0, 0, 0, len, 6, 5, M, { paint: paint }); else P.box(0, 0, 0, 6, len, 5, M, { paint: paint });
    return P.sprite();
  }
  function busStop(o) {
    var P = new ISO.Painter(120);
    P.box(0, 0, 0, 1, 1, 18, ST, { noHL: true }); P.box(20, 0, 0, 1, 1, 18, ST, { noHL: true });
    P.box(0, 0, 4, 21, 1, 12, { hl: C.white, top: C.blue3, left: C.blue3, right: C.blue2, line: C.slate3 }, { paint: function (f, u, v) { return f === 'left' && ((u - v + 30) % 8) < 1 ? C.white : null; } });
    P.box(4, 2, 0, 1, 1, 5, ST, { noHL: true }); P.box(16, 2, 0, 1, 1, 5, ST, { noHL: true });
    P.box(3, 1, 5, 15, 4, 1, R.wood);
    P.box(-2, -2, 18, 25, 9, 2, { hl: C.blue2, top: C.blue1, left: C.blue0, right: C.night1, line: C.night0 });
    P.box(23, 4, 0, 1, 1, 24, ST, { noHL: true });
    P.box(23, 3, 20, 1, 4, 5, { hl: o.lamp, top: C.white, left: C.blue1, right: C.white, line: C.night0 }, { paint: function (f, u, v) { return f === 'right' && v === 2 ? C.white : null; } });
    return P.sprite();
  }
  function bus(o) {
    var P = new ISO.Painter(160);
    var M = { hl: C.white, top: o.bus, left: o.bus, right: o.busS, line: C.slate2 };
    P.box(0, 0, 3, 46, 14, 16, M, { paint: function (f, u, v) {
      if (f === 'left') {
        if (v === 1 || v === 0) return o.busD;
        if (v === 5 || v === 6) return o.busBand;
        if (v > 8 && v < 14) { if (u % 7 === 0 || u === 1 || u > 42) return o.busS; return ((u - v + 40) % 9) < 1 ? C.white : (v === 13 ? o.busWin2 : o.busWin); }
        if (u > 38 && u < 43 && v > 1 && v < 9) return u === 39 ? o.busS : o.busWin;   // 문
      }
      if (f === 'right') {
        if (u > 1 && u < 12 && v > 7 && v < 14) return v === 13 ? o.busWin2 : o.busWin;  // 앞유리
        if (v === 3 && (u === 2 || u === 11)) return DEF._night ? C.amb3 : C.cream;      // 전조등
        if (v === 5 || v === 6) return o.busBand;
        if (v < 2) return o.busD;
      }
      if (f === 'top' && (u % 8 === 0)) return o.busS;
      return null;
    } });
    [[6, 13], [36, 13]].forEach(function (w) { P.box(w[0], w[1], 0, 5, 2, 5, R.dark); });
    P.box(14, 3, 19, 12, 8, 2, { hl: C.white, top: o.busS, left: o.busD, right: o.busD, line: C.slate2 });
    return P.sprite();
  }
  function car(o, col) {
    var P = new ISO.Painter(90);
    P.box(0, 0, 2, 12, 20, 5, col);
    P.box(1, 5, 7, 10, 10, 4, col, { paint: function (f, u, v) { return f !== 'top' && v > 0 ? (DEF._night ? C.night0 : C.blue1) : null; } });
    [[0, 3], [0, 15], [11, 3], [11, 15]].forEach(function (w) { P.box(w[0], w[1], 0, 1, 3, 3, R.dark, { noHL: true }); });
    return P.sprite();
  }
  function sign(o) {
    var P = new ISO.Painter(100);
    P.box(0, 0, 0, 4, 22, 3, { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 });
    P.box(1, 0, 3, 2, 22, 12, { hl: C.white, top: o.bTopHi, left: o.bL, right: o.bR, line: C.slate2 }, { paint: function (f, u, v) {
      if (f === 'right') { if (u > 2 && u < 7 && v > 3 && v < 9) return (u + v) % 3 === 0 ? C.blue2 : C.blue1; if (v === 6 && u > 8 && u < 19 && u % 3) return DEF._night ? C.slate4 : C.slate2; }
      return null;
    } });
    return P.sprite();
  }
  /* 공장 건물: 창 띠 두 줄, 판 이음매, 옥상 공조기·덕트·짧은 배기구·안테나. 굴뚝 없음. */
  function fab(o) {
    var P = new ISO.Painter(760);
    var L = 330, Dp = 50, Hh = 78;
    var M = { hl: o.bTopHi, top: o.bTop, left: o.bL, right: o.bR, line: o.bLine };
    function win(u, v, f) {
      var col = (u >> 3) + (f === 'left' ? 0 : 99), h = hash(col, v > 40 ? 1 : 2);
      if (DEF._night) return h < 0.25 ? C.night0 : (h < 0.7 ? o.glass : o.glass2);
      if (((u - v * 2 + 400) % 23) < 3) return C.white;
      return v % 4 === 0 ? o.glass2 : o.glass;
    }
    P.box(0, 0, 0, L, Dp, Hh, M, { paint: function (f, u, v) {
      if (f === 'top') { if (u % 30 === 0 || v % 25 === 0) return o.bTopLn; return null; }
      if (v < 4) return o.base;
      if (v >= Hh - 3) return f === 'left' ? o.bTopHi : o.bR;
      if (v >= 44 && v <= 58) { if (v === 44 || v === 58 || u % 8 === 0) return o.frame; return win(u, v, f); }
      if (v >= 16 && v <= 24) { if (v === 16 || v === 24 || u % 8 === 0) return o.frame; if (f === 'left' && u > 250 && u < 290) return null; return win(u, v, f); }
      if (v === 34 || v === 35) return o.band;
      if (f === 'left' && u > 252 && u < 286 && v < 15) { if (u === 253 || u === 285 || v === 14) return o.frame; return v % 2 ? o.seamR : o.bR; }   // 반입 셔터
      if (u % 16 === 0) return f === 'left' ? o.seamL : o.seamR;
      return null;
    } });
    var EQr = { hl: C.white, top: o.roofEq, left: o.bR, right: o.seamR, line: o.bLine };
    for (var i = 0; i < 4; i++) {
      var x0 = 20 + i * 78;
      P.box(x0, 8, Hh, 44, 18, 10, EQr, { paint: function (f, u, v) {
        if (f === 'top') return (u % 4 === 0) ? o.seamR : null;
        if (f === 'left' && v > 2 && v < 8 && u % 3 === 0) return o.seamR;
        return null;
      } });
      P.box(x0 + 44, 14, Hh + 3, 34, 5, 4, EQr);
      P.box(x0 + 8, 30, Hh, 4, 4, 9, EQr); P.box(x0 + 7, 29, Hh + 9, 6, 6, 1, EQr);
      P.box(x0 + 26, 32, Hh, 10, 8, 5, EQr, { paint: function (f, u, v) { return f === 'top' && (u + v) % 2 ? o.seamR : null; } });
    }
    P.box(300, 36, Hh, 1, 1, 24, EQr, { noHL: true });
    // 아래 부속 건물(앞)
    P.box(-40, Dp, 0, 70, 30, 30, M, { paint: function (f, u, v) {
      if (f === 'top') return null;
      if (v < 3) return o.base;
      if (v >= 12 && v <= 20) { if (v === 12 || v === 20 || u % 6 === 0) return o.frame; return win(u + 500, v + 30, f); }
      if (u % 12 === 0) return f === 'left' ? o.seamL : o.seamR;
      return null;
    } });
    // 연결 다리
    P.box(30, Dp + 8, 34, 40, 10, 10, M, { paint: function (f, u, v) { if (f !== 'top' && v > 2 && v < 8) return u % 4 === 0 ? o.frame : win(u, v + 40, f); return null; } });
    return P.sprite();
  }
  function annex(o) { // 왼쪽 뒤 낮은 설비동
    var P = new ISO.Painter(320);
    var M = { hl: o.bTopHi, top: o.bTop, left: o.bL, right: o.bR, line: o.bLine };
    P.box(0, 0, 0, 60, 110, 34, M, { paint: function (f, u, v) {
      if (f === 'top') return (u % 20 === 0 || v % 20 === 0) ? o.bTopLn : null;
      if (v < 3) return o.base;
      if (f === 'right' && v > 8 && v < 26 && u % 22 > 3 && u % 22 < 18) { if (v % 2) return o.seamR; return o.bR; }   // 환기 루버
      if (f === 'right' && v === 30) return DEF._night ? C.amb2 : o.band;
      if (u % 14 === 0) return f === 'left' ? o.seamL : o.seamR;
      return null;
    } });
    P.box(10, 20, 34, 30, 20, 6, { hl: C.white, top: o.roofEq, left: o.bR, right: o.seamR, line: o.bLine });
    return P.sprite();
  }

  /* ---------- 사람: 방진복 ---------- */
  var SH_F = ['.....kkkkkk.....', '....kwwaawwk....', '...kwwwwwwwWk...', '...kwwwwwwwWk...', '...kwkkkkkkWk...', '...kwsesseSWk...', '...kwmmmmmMWk...', '...kWwmmmMwWk...', '....kWwwwwWk....'];
  var SH_B = ['.....kkkkkk.....', '....kwwaawwk....', '...kwwwwwwwWk...', '...kwwwwwwwWk...', '...kwwwwwwWWk...', '...kwwwwwwWWk...', '...kWmwwwwmWk...', '...kWWwwwWWWk...', '....kWWWWWWk....'];
  var SB_F = ['...kkwwwzwwWkk..', '..kwwwwwzwwwWWk.', '..kaawwazwwwWWk.', '..kwwwwwzwwwWWk.', '..kwkwwwzwwWkWk.', '..kgkwwwzwwWkGk.', '..kkkwwwwwwWkkk.', '....kwwwwWWWk...', '....kwwwkWWWk...', '....kwwk.kWWk...'];
  var SB_B = ['...kkwwwwwwWkk..', '..kwwwwwwwwWWWk.', '..kaaaaaaaaaAAk.', '..kwwwwwwwwWWWk.', '..kwkwwwwwwWkWk.', '..kgkwwwwwWWkGk.', '..kkkwwwwwWWkkk.', '....kwwwwWWWk...', '....kwwwkWWWk...', '....kwwk.kWWk...'];
  var SLEG = {
    s: ['....kwwk.kWWk...', '...kbbbk.kbbBk..', '...kkkkk.kkkkk..'],
    a: ['....kwwk.kbbBk..', '...kbbbk.kkkkk..', '...kkkkk........'],
    b: ['...kbbbk.kWWk...', '...kkkkk.kbbBk..', '.........kkkkk..']
  };
  var SSIT = ['..kkwwwwwwwWWkk.', '.kwwkwwwwwwkWWk.', '.kaakaaaaaakAAk.', '.kwwkwwwwwwkWWk.', '..kkwwwwwwwWkk..', '...kWwwwwWWk....', '..kWWwwwwwWWWk..', '..kkkkkkkkkkkk..'];
  var SSIT2 = ['..kkwwwwwwwWWkk.', 'kwwkwwwwwwwwkWWk', 'kaakaaaaaaaakAAk', 'kwwkwwwwwwwwkWWk', '.kkkwwwwwwwwkkk.', '...kWwwwwWWk....', '..kWWwwwwwWWWk..', '..kkkkkkkkkkkk..'];
  var SBEND = ['...kkwwwzwwWkk..', '..kwwwwwzwwwWWk.', '..kaawwazwwwWWk.', '..kwwkggGGkwWWk.', '..kwwkhHHhkWWWk.', '.kwwwwkkkkwwWWWk', '.kwwwk....kwWWk.', 'kbbbk......kbbBk', 'kkkkk......kkkkk'];
  var ROLE = { hero: [C.amb2, C.amb1], crew: [C.blue2, C.blue1], junior: [C.leaf2, C.leaf1], leader: [C.red2, C.red1] };
  var pcache = {};
  function suit(role, pose) {
    var key = role + pose; if (pcache[key]) return pcache[key];
    var rc = ROLE[role] || ROLE.crew;
    var map = { k: C.night2, w: C.white, W: C.slate5, s: C.skin2, S: C.skin1, e: C.night0, m: C.blue3, M: C.blue2, z: C.slate4,
      a: rc[0], A: rc[1], g: C.lilac, G: C.plum, b: C.slate4, B: C.slate3, h: C.slate5, H: C.slate3 };
    var rows;
    if (pose === 'sit') rows = SH_B.concat(SSIT);
    else if (pose === 'sit2') rows = SH_B.slice(0, 8).concat(SSIT2);
    else if (pose === 'bend') rows = SH_F.slice(0, 4).concat(['...kwkkkkkkWk...', '...kwseesSSWk...']).concat(SH_F.slice(6)).concat(SBEND);
    else {
      var back = pose.indexOf('back') === 0, n = pose.slice(-1);
      rows = (back ? SH_B : SH_F).concat(back ? SB_B : SB_F, SLEG[n === '1' ? 'a' : n === '2' ? 'b' : 's']);
    }
    var s = ISO.grid(rows, map); s.ax = 8; s.ay = s.h - 1;
    return (pcache[key] = s);
  }
  var CLOTHES = {
    commuter: { hair: C.night2, Hair: C.night0, cloth: C.amb2, Cloth: C.amb1, pants: C.night2, Pants: C.night1 },  // 출퇴근하는 주인공
    requester: { hair: C.wood1, Hair: C.wood0, cloth: C.white, Cloth: C.slate5, pants: C.slate3, Pants: C.slate2 }    // 흰 가운 의뢰 부서
  };

  /* ---------- 물건 목록 ---------- */
  var cacheSpr = {};
  function once(key, fn) { return cacheSpr[key] || (cacheSpr[key] = fn()); }
  function anim(prefix, n, ms, fn) { // 시간에 따라 바뀌는 그림
    return function (now) { var k = Math.floor(now / ms) % n; return once(prefix + k, function () { return fn(k); }); };
  }

  /* ============ 4차: 계절·꾸미기·행사 날·사람 ============ */
  var SEASON = null, DRESS = null;
  function MM(hl, top, left, right, line) { return { hl: hl, top: top, left: left, right: right, line: line }; }
  var SEA = {
    day: {
      spring: { g3: C.pink, fl: C.pink, fl2: C.white, lf0: C.red1, lf1: C.pink, lf2: C.pink, lf3: C.white },
      summer: { g1: C.leaf0, g2: C.leaf1, g3: C.leaf2, lf0: C.night1, lf1: C.leaf0, lf2: C.leaf1, lf3: C.leaf2 },
      fall: { g1: C.wood2, g2: C.leaf1, g3: C.amb1, fl: C.red1, lf0: C.wood0, lf1: C.red1, lf2: C.amb1, lf3: C.amb2 },
      winter: { g0: C.slate4, g1: C.slate5, g2: C.white, g3: C.slate6, fl: C.slate5, fl2: C.white, lf0: C.slate2, lf1: C.slate4, lf2: C.slate6, lf3: C.white }
    },
    night: {
      spring: { g3: C.plum, fl: C.plum, lf1: C.plum, lf2: C.lilac, lf3: C.pink },
      summer: { lf1: C.night0, lf2: C.board0 },
      fall: { g3: C.wood1, lf1: C.wood0, lf2: C.red0, lf3: C.wood1 },
      winter: { g0: C.night2, g1: C.night3, g2: C.slate3, g3: C.slate4, fl: C.slate3, fl2: C.slate4, lf0: C.night1, lf1: C.night3, lf2: C.slate3, lf3: C.slate4 }
    }
  };
  var seaCache = {};
  function seaO(base) {
    if (!SEASON) return base;
    var k = (DEF._night ? 'n' : 'd') + SEASON;
    if (!seaCache[k]) { var o = Object.assign({}, base), m = SEA[DEF._night ? 'night' : 'day'][SEASON] || {}; Object.keys(m).forEach(function (x) { o[x] = m[x]; }); seaCache[k] = o; }
    return seaCache[k];
  }
  /* --- 꾸미기 물건 --- */
  function succulentSpr() {
    var P = new ISO.Painter(40);
    P.box(0, 0, 0, 4, 4, 3, MM(C.amb3, C.amb2, C.wood2, C.wood1, C.wood0));
    var s = ISO.grid(['.k.k.', 'kGkGk', 'kgGgk', '.kgk.'], { k: C.leaf0, g: C.leaf1, G: C.leaf3 });
    P.b.blit(s, P.ox - 2, P.oy - 6 - s.h + 1);
    return P.sprite();
  }
  function miniSpr() { // 책상 위 작은 현미경
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 6, 6, 1, DK);
    cyl(P, 3, 3, 1, 2, 7, EQ, { paint: function (t, kk) { return kk === 3 ? C.blue2 : null; } });
    cyl(P, 3, 3, 8, 1, 3, ST);
    return P.sprite();
  }
  function crewFn(u, v, W, H) { // 방진복 네 사람: 눈만 보인다
    if (u === 0 || v === 0 || u === W - 1 || v === H - 1) return C.wood1;
    if (u === 1 || v === H - 2) return C.amb3;
    var x = (u - 2) % 4, i = Math.floor((u - 2) / 4), hood = [C.amb2, C.blue2, C.leaf2, C.red2][i % 4];
    if (u - 2 >= 16) return C.blue3;
    if (v >= 2 && v <= 7) { if (x === 3) return C.blue3; if (v === 2) return hood; if (v === 4 && (x === 0 || x === 2)) return C.night0; if (v === 4) return C.skin2; return C.white; }
    return C.blue3;
  }
  function calFn(u, v, W, H) {
    if (u === 0 || u === W - 1 || v === 0 || v === H - 1) return C.slate2;
    if (v < 3) return C.blue1;
    var c = [C.amb3, C.blue3, C.night3, C.leaf3][Math.floor((v - 3) / 2) % 4];
    if (u === 3 && v === 7) return C.red2;
    if (((u === 2 || u === 4) && v === 7) || (u === 3 && (v === 6 || v === 8))) return C.red2;
    return (u + v) % 3 === 0 ? c : C.white;
  }
  function snackSpr() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 7, 5, 4, MM(C.cream, C.sand3, C.wood3, C.wood2, C.wood1), { paint: function (f, u, v) { return f === 'left' && v === 2 && u > 1 && u < 5 ? C.red2 : null; } });
    P.box(1, 1, 4, 2, 1, 2, R.red); P.box(3, 2, 4, 2, 1, 3, R.amber); P.box(5, 1, 4, 1, 2, 2, R.blue);
    return P.sprite();
  }
  function massagerSpr() {
    var s = ISO.grid(['kk.....kk', 'kpk...kpk', 'kppkkkppk', '.kpppppk.', '..kkkkk..'], { k: C.night1, p: C.lilac });
    s.ax = 4; s.ay = 4; return s;
  }
  function pillowSpr() {
    var s = ISO.grid(['.kk...kk.', 'kbbk.kbbk', 'kbBbkbBbk', '.kbbbbbk.', '..kkkkk..'], { k: C.blue0, b: C.blue2, B: C.blue3 });
    s.ax = 4; s.ay = 4; return s;
  }
  function radioSpr() {
    var P = new ISO.Painter(50);
    P.box(0, 0, 0, 4, 8, 5, R.red, { paint: function (f, u, v) { if (f === 'right' && u > 0 && u < 4 && v > 0 && v < 4) return (u + v) % 2 ? C.night1 : C.slate3; if (f === 'right' && u === 6 && v === 2) return C.amb3; return null; } });
    P.box(1, 1, 5, 1, 1, 6, ST, { noHL: true });
    return P.sprite();
  }
  function bearSpr() { // 방진복 입은 곰: 두건에 귀, 눈만
    var s = ISO.grid(['.kk...kk.', 'kwwkkkwwk', 'kwwwwwwwk', 'kwsesesWk', 'kwsssssWk', 'kwwwbwwWk', 'kwwwbwwWk', '.kwwwwWk.', 'kwWkkkWwk', 'kkk...kkk'], { k: C.slate2, w: C.white, W: C.slate5, s: C.wood2, e: C.night0, b: C.blue2 });
    s.ax = 4; s.ay = 9; return s;
  }
  function bootsSpr() {
    var P = new ISO.Painter(40);
    [0, 4].forEach(function (y) { P.box(0, y, 0, 6, 3, 2, MM(C.amb3, C.amb2, C.amb1, C.amb0, C.night0)); P.box(0, y, 2, 3, 3, 4, MM(C.slate4, C.slate3, C.slate2, C.slate1, C.night0)); });
    return P.sprite();
  }
  function bikeSpr() {
    var s = ISO.grid([
      '.......kk.......', '...kkk..k.......', '....k....kkkk...', '....kk..k...k...', '...k.kkkkkkk.k..', '..kkk.k...k..kk.',
      '.k...kkk.k..k..k', 'k..r..k.kk.k..r.k', 'k.rRr.k.k..k.rRr.k', 'k..r..k....k..r..k', '.k...k......k...k.', '..kkk........kkk..'
    ], { k: C.night1, r: C.slate4, R: C.red2 });
    s.ax = 8; s.ay = s.h - 1; return s;
  }
  function bikeTinted() { var s = bikeSpr(); return DEF._night ? dim(s, 0.3) : s; }
  function vendingSpr() {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 7, 11, 24, MM(C.blue3, C.blue2, C.blue1, C.blue0, C.night0), { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u > 0 && u < 10 && v > 10 && v < 22) { if (v % 4 === 2) return C.slate4; var col = [C.red2, C.amb2, C.white, C.leaf2, C.wood2][(u + Math.floor(v / 4)) % 5]; return (v % 4 === 0) ? C.slate5 : col; }
      if (u > 1 && u < 9 && v > 2 && v < 6) return C.night0;
      if (u === 9 && v === 8) return C.mint;
      return null;
    } });
    return DEF._night ? (function (s) { return s; })(P.sprite()) : P.sprite();
  }
  var MDECO = {
    succulent: { slot: '조작 탁자 오른끝', X: 25, Y: 68, Z: 14, key: 18 + 6 + 40 + 16.3 },
    mini: { slot: '공구 수레 위', X: 63, Y: 57, Z: 14, key: 56 + 5 + 56 + 4.2 },
    crewphoto: { slot: '왼쪽 벽 높은 곳', wall: ['L', 6, 42, 20, 11, crewFn] },
    snack: { slot: '휴게 의자 옆 작은 탁자', X: 87, Y: 103, Z: 8, key: 66 + 10 + 103 + 3.2 },
    massager: { slot: '휴게 의자 위', X: 80, Y: 104, Z: 8, key: 66 + 10 + 103 + 3.3 },
    bike: { slot: '방 밖 문 옆 보도', X: -6, Y: RD + 14, Z: GZ, key: -6 + RD + 14 + 1, out: true },
    bearsuit: { slot: '철망 선반 맨 위', X: 120, Y: 34, Z: 33, key: 118 + 5 + 22 + 9.2 },
    vending: { slot: '방 밖 오른쪽 잔디 가', X: RW + 8, Y: 36, Z: GZ, key: RW + 8 + 36 + 10, out: true },
    boots: { slot: '문 앞 바깥 매트', X: 24, Y: RD + 3, Z: GZ, key: 24 + RD + 3 + 1, out: true },
    pillow: { slot: '휴게 의자 위', X: 71, Y: 104, Z: 8, key: 66 + 10 + 103 + 3.25 },
    radio: { slot: '철망 선반 맨 위', X: 119, Y: 23, Z: 33, key: 118 + 5 + 22 + 9.1 },
    calendar: { slot: '오른쪽 벽 기록판 위', wall: ['R', 94, 43, 9, 12, calFn] }
  };
  function mDecoSpr(id) {
    var d = MDECO[id]; if (!d) return null;
    if (d.wall) return once('dw' + id, function () { var w = d.wall; return ISO.wallItem('d', w[0], w[1], w[2], w[3], w[4], w[5]).spr; });
    var F = { succulent: succulentSpr, mini: miniSpr, snack: snackSpr, massager: massagerSpr, bike: bikeSpr, bearsuit: bearSpr, vending: vendingSpr, boots: bootsSpr, pillow: pillowSpr, radio: radioSpr }[id];
    return once('d_' + id + (d.out && DEF._night ? 'n' : ''), function () { var s = F(); return d.out && DEF._night ? dim(s, 0.35) : s; });
  }
  function mDecoObjects(st, o) {
    (st.deco || []).forEach(function (id) {
      var d = MDECO[id]; if (!d) return;
      if (d.wall) { var w = d.wall, it = once('dwi' + id, function () { return ISO.wallItem('deco_' + id, w[0], w[1], w[2], w[3], w[4], w[5]); }); var c = Object.assign({}, it); c.quiet = true; o.push(c); return; }
      var x = { id: 'deco_' + id, spr: mDecoSpr(id), X: d.X, Y: d.Y, Z: d.Z || 0, key: d.key, quiet: true };
      if (d.Z === GZ || !d.Z) x.shadow = id === 'vending' ? [6, 3, 0, 1] : [4, 2];
      if (id === 'radio') { x.quiet = false; x.after = function (b, p, now) { if (Math.floor(now / 400) % 3 === 0) return; var k = Math.floor(now / 400) % 2; b.px(p.x + 6 + k, p.y - 14 - k, C.blue3); b.px(p.x + 8 + k, p.y - 16 - k * 2, C.amb3); }; }
      o.push(x);
    });
  }
  function decoIconM(id) {
    var spr = mDecoSpr(id), b = new ISO.Buf(24, 24);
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
  function auditSign() { // 세워 둔 점검 표지판
    var P = new ISO.Painter(70);
    P.box(0, 0, 0, 1, 1, 18, ST, { noHL: true }); P.box(0, 10, 0, 1, 1, 18, ST, { noHL: true });
    P.box(0, -1, 8, 1, 13, 12, MM(C.white, C.leaf2, C.leaf1, C.white, C.leaf0), { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u === 0 || u === 12 || v === 0 || v === 11) return C.leaf0;
      if ((u === 6 && v > 2 && v < 9) || (v === 6 && u > 2 && u < 10)) return C.white;
      return C.leaf1;
    } });
    return P.sprite();
  }
  function coneSpr() {
    var s = ISO.grid(['...k...', '..kok..', '..kwk..', '.kooOk.', '.kwwwk.', 'kooooOk', 'kkkkkkk'], { k: C.red0, o: C.amb1, O: C.red1, w: C.white });
    s.ax = 3; s.ay = 6; return s;
  }
  function bannerFnM(u, v, W, H) {
    if (v === 0 || v === H - 1) return C.amb2;
    if (u === 0 || u === W - 1) return C.red0;
    var t = (u * 7 + v * 3) % 11;
    if (v > 2 && v < H - 3 && u > 3 && u < W - 4 && (u % 6 !== 0) && t < 6) return C.white;
    if ((u === 2 || u === W - 3) && v === 3) return C.amb3;
    return C.red1;
  }
  function trophySpr() {
    var s = ISO.grid(['kkkkkkk', 'kYyyyAk', 'kYyyyAkk', '.kyyyAk.', '..kyAk..', '...kAk..', '..kyyAk.', '.kkkkkkk', '.kwwwwwk', '.kkkkkkk'], { k: C.amb0, y: C.amb3, Y: C.white, A: C.amb2, w: C.wood1 });
    s.ax = 4; s.ay = 9; return s;
  }
  function plaqueStand() { // 표창 패: 이젤 위 나무 판
    var P = new ISO.Painter(70);
    P.box(0, 2, 0, 2, 1, 12, LW, { noHL: true }); P.box(0, 10, 0, 2, 1, 12, LW, { noHL: true });
    P.box(1, 0, 8, 2, 14, 16, MM(C.amb3, C.wood2, C.wood1, C.wood2, C.wood0), { paint: function (f, u, v) {
      if (f !== 'right') return null;
      if (u < 2 || u > 11 || v < 2 || v > 13) return C.wood1;
      if (v === 11 && u > 3 && u < 10) return C.amb2;
      if ((v === 9 || v === 7) && u > 3 && u < 10 && u % 2) return C.wood1;
      if (v > 2 && v < 6 && u > 5 && u < 8) return C.amb3;
      return C.amb2;
    } });
    return P.sprite();
  }
  var LW = MM(C.wood3, C.wood2, C.wood1, C.wood0, C.night0);
  function bouquetSpr() {
    var s = ISO.grid(['.pwp.r.', 'pApwrAr', '.pwArw.', 'kkpwpkk', '.kgggk.', '..kgk..', '..kgk..', '..kkk..'], { p: C.pink, w: C.white, A: C.amb2, r: C.red2, g: C.leaf1, k: C.cream });
    s.ax = 3; s.ay = 7; return s;
  }
  function mDressObjects(st, o) {
    if (!DRESS) return;
    var Q = function (id, spr, X, Y, Z, key, sh) { o.push({ id: 'dress_' + id, spr: spr, X: X, Y: Y, Z: Z, key: key, shadow: sh, quiet: true }); };
    if (DRESS === 'audit') {
      Q('sign1', once('asign', auditSign), 4, RD + 6, GZ, 4 + RD + 12, [3, 6]);
      Q('cone1', once('acone', coneSpr), 26, RD + 12, GZ, 26 + RD + 13, [3, 1]); Q('cone2', once('acone', coneSpr), 48, RD + 12, GZ, 48 + RD + 13, [3, 1]);
      Q('sign2', once('asign', auditSign), 100, 64, 0, 100 + 70, [3, 6]);
    }
    if (DRESS === 'contest') {
      var it = once('cbanner', function () { return ISO.wallItem('dress_banner', 'R', 72, 47, 48, 8, bannerFnM); }); var c = Object.assign({}, it); c.quiet = true; o.push(c);
      Q('trophy', once('trophy', trophySpr), 116, 4, 14, 112 + 7 + 2 + 5.5);
    }
    if (DRESS === 'award') {
      Q('plaque', once('plaqueS', plaqueStand), 100, 64, 0, 100 + 74, [3, 7]);
      Q('flowers', once('bouq', bouquetSpr), 24, 46, 14, 18 + 6 + 40 + 16.4);
      Q('flowers2', once('bouq', bouquetSpr), 114, 6, 14, 112 + 7 + 2 + 5.6);
    }
  }
  function mVisitor(role, host) {
    var S = DEF.spots, w;
    if (role === 'requester') { w = new Walker({ X: S.counterOut.X, Y: S.counterOut.Y, pose: 'back0', speed: 0.025, look: adultLook(CLOTHES.requester) }); w.Z = GZ; w.shadow = [5, 2]; w._home = { X: S.counterOut.X, Y: S.counterOut.Y, Z: GZ, pose: 'back0', flip: true }; }
    else if (role === 'crew' || role === 'junior' || role === 'leader') {
      var h = role === 'junior' ? { X: 52, Y: 74 } : role === 'crew' ? S.fibFront : S.counterIn;
      w = new Walker({ X: h.X, Y: h.Y, pose: 'front0', speed: 0.03, look: suitLook(role) });
      w._home = { X: h.X, Y: h.Y, Z: 0, pose: role === 'crew' ? 'back0' : 'front0', flip: false };
    } else return null;
    w.role = role; w.onHome = function (a, hh) { hh.bubble(a, role === 'requester' ? 'doc' : 'dots', 1500); };
    return w;
  }
  /* --- 넓은 화면의 바깥: 식당동·저장 탱크·배관 다리·주차한 차·경비실 --- */
  function lowBldg(o, w, d, h, kind) {
    var P = new ISO.Painter(Math.max(160, Math.round((w + d + h) * 2.2)));
    var MT = { hl: C.white, top: o.bTop, left: o.bL, right: o.bR, line: o.bLine };
    P.box(0, 0, 0, w, d, h, MT, { paint: function (f, u, v) {
      if (f === 'top') return (u % 16 === 0 || v % 16 === 0) ? o.bTopLn : null;
      if (v < 2) return o.base;
      if (kind === 'cafe' && f === 'left' && v > 3 && v < 13 && u % 10 > 1) return v === 4 ? o.frame : (u + v) % 7 === 0 ? o.glass2 : o.glass;
      if (v === h - 4) return o.band;
      var fl = (v - 3) % 12, col = u % 8;
      if (kind !== 'tank' && fl > 4 && fl < 10 && col > 1 && col < 6) return fl === 5 ? o.frame : o.glass;
      return null;
    } });
    if (kind === 'cafe') { P.box(w - 14, 4, h, 8, 8, 6, ST); P.box(6, d - 12, h, 10, 8, 4, ST); }
    return dim(P.sprite(), 0.25);
  }
  function tankSpr(o, r, h) {
    var P = new ISO.Painter(Math.max(120, (r * 2 + h) * 2));
    var TK = { hl: C.white, top: C.slate6, left: o.bL, right: o.bR, line: o.bLine };
    cyl(P, r, r, 0, r, h, TK, { paint: function (t, kk) { return kk === Math.round(h * 0.7) || kk === Math.round(h * 0.7) + 1 ? C.blue1 : null; } });
    cyl(P, r, r, h, r - 2, 2, ST);
    P.box(r - 1, 2 * r - 1, 0, 1, 1, h + 4, ST, { noHL: true });
    return dim(P.sprite(), 0.25);
  }
  function pipeBridge(o, len) { // 동과 동 사이를 잇는 배관 다리
    var P = new ISO.Painter(len * 2 + 120);
    for (var x = 0; x <= len; x += 40) { P.box(x, 0, 0, 2, 2, 30, ST, { noHL: true }); P.box(x, -2, 30, 2, 8, 1, ST, { noHL: true }); }
    P.box(0, -2, 31, len + 2, 2, 2, { hl: C.white, top: C.slate6, left: o.bL, right: o.bR, line: o.bLine });
    P.box(0, 1, 31, len + 2, 2, 2, BL);
    P.box(0, 4, 31, len + 2, 2, 2, { hl: C.amb3, top: C.amb2, left: C.amb1, right: C.amb0, line: C.night0 });
    return dim(P.sprite(), 0.25);
  }
  function guardBooth(o) {
    var P = new ISO.Painter(90);
    P.box(0, 0, 0, 14, 12, 18, { hl: C.white, top: o.bTop, left: o.bL, right: o.bR, line: o.bLine }, { paint: function (f, u, v) { return f !== 'top' && v > 7 && v < 15 && u > 1 && u < 11 ? o.glass : null; } });
    P.box(-2, -2, 18, 18, 16, 2, NV);
    P.box(16, 4, 0, 60, 1, 1, { hl: C.white, top: C.red2, left: C.red1, right: C.white, line: C.red0 });
    P.box(16, 3, 9, 50, 2, 2, { hl: C.white, top: C.white, left: C.red1, right: C.white, line: C.red0 }, { paint: function (f, u, v) { return ((u / 6) | 0) % 2 ? C.white : C.red1; } });
    return dim(P.sprite(), 0.25);
  }
  var CARCOL = [R.blue, R.red, { hl: C.white, top: C.slate6, left: C.slate5, right: C.slate4, line: C.slate2 }, R.amber, { hl: C.slate4, top: C.slate3, left: C.slate2, right: C.slate1, line: C.night0 }];
  function worldM(Q, OO) {
    var y0 = ROAD.y1 + 10;
    // 큰길 건너 주차장: 차들
    for (var i = 0; i < 18; i++) {
      var col = i % 9, row = (i / 9) | 0;
      if (hash(i, 7) < 0.25) continue;
      (function (i, X, Y) { Q('pcar' + i, function () { return dim(car(OO, CARCOL[i % CARCOL.length])); }, X, Y, X + Y + 10, [8, 3]); })(i, -430 + col * 44 + (row ? 0 : 2), y0 + 6 + row * 44);
    }
    // 앞 마당: 식당동(낮게), 경비실과 차단기, 나무
    Q('cafe', function () { return lowBldg(OO, 110, 64, 26, 'cafe'); }, 70, y0 + 44, 70 + y0 + 44 + 60);
    Q('guard', function () { return guardBooth(OO); }, -36, y0 + 4, -36 + y0 + 14);
    [[20, y0 + 20, 1], [210, y0 + 30, 0], [250, y0 + 90, 1], [-10, y0 + 100, 0], [300, y0 + 4, 1]].forEach(function (t, k) { Q('ftree' + k, function () { return tree(OO, !!t[2]); }, t[0], t[1], t[0] + t[1] + 2, t[2] ? [12, 4] : [7, 3]); });
    // 오른쪽 설비 마당: 저장 탱크, 낮은 동
    Q('tank1', function () { return tankSpr(OO, 16, 46); }, RW + 130, -40, RW + 130 - 40 + 32);
    Q('tank2', function () { return tankSpr(OO, 12, 36); }, RW + 180, -30, RW + 180 - 30 + 24);
    Q('util', function () { return lowBldg(OO, 70, 50, 32, 'tank'); }, RW + 140, 60, RW + 140 + 60 + 60);
    Q('car9', function () { return dim(car(OO, CARCOL[2])); }, RW + 240, 20, RW + 240 + 30, [8, 3]);
    // 공장 동 앞 배관 다리(뒤 작업 도로 위)
    Q('pipe', function () { return pipeBridge(OO, 280); }, -40, -82, -1600);
    [[230, -20, 1], [RW + 100, 100, 0], [-200, y0 + 110, 1], [-120, y0 + 104, 0]].forEach(function (t, k) { Q('rtree' + k, function () { return t[2] ? tree(OO, true) : pine(OO); }, t[0], t[1], t[0] + t[1] + 2, t[2] ? [12, 4] : [5, 2]); });
  }
  var busObj = { X: -300 };
  function objects(st) {
    var o = [], n = DEF._night ? 'n' : 'd', OO = O();
    var rkey = 'room' + ['logboard', 'certframe', 'plaque', 'teamboard', 'scope2', 'autoMetro'].map(function (k) { return st[k] ? 1 : 0; }).join('');
    o.push({ id: 'room', spr: once(rkey, function () { return roomSprite(st); }), X: 0, Y: 0, key: -999, quiet: true });
    // 바깥
    var Q = function (id, fn, X, Y, key, sh) { o.push({ id: id, spr: once(id + n + (SEASON || ''), fn), X: X, Y: Y, Z: GZ, key: key, quiet: true, shadow: sh }); };
    Q('fab', function () { return fab(OO); }, -300, -140, -3000);
    Q('annex', function () { return annex(OO); }, -250, -40, -2500);
    Q('treeB1', function () { return tree(OO, true); }, -30, -40, -1500, [12, 4]);
    Q('treeB2', function () { return tree(OO, false); }, 60, -26, -1400, [7, 3]);
    Q('treeB3', function () { return tree(OO, true); }, 150, -30, -1300, [12, 4]);
    Q('pineL1', function () { return pine(OO); }, -36, 30, -1200, [5, 2]);
    Q('pineL2', function () { return pine(OO); }, -34, 60, -1150, [5, 2]);
    Q('treeL', function () { return tree(OO, true); }, -30, 92, -1100, [12, 4]);
    Q('hedgeL', function () { return hedge(OO, 90, 'Y'); }, -22, -10, -1000);
    Q('hedgeF', function () { return hedge(OO, 60, 'X'); }, 140, RD + 14, 290);
    Q('treeR', function () { return tree(OO, true); }, 156, 70, 240, [12, 4]);
    Q('treeR2', function () { return tree(OO, false); }, 176, 30, 220, [7, 3]);
    Q('pineR', function () { return pine(OO); }, 150, 104, 270, [5, 2]);
    Q('carA', function () { return dim(car(OO, R.blue)); }, -110, 10, -900, [8, 3]);
    Q('carB', function () { return dim(car(OO, { hl: C.white, top: C.slate6, left: C.slate5, right: C.slate4, line: C.slate2 })); }, -134, 34, -850, [8, 3]);
    Q('pineP1', function () { return pine(OO); }, -170, 10, -1240, [5, 2]);
    Q('pineP2', function () { return pine(OO); }, -166, 46, -1230, [5, 2]);
    Q('treeP', function () { return tree(OO, true); }, -176, 86, -1220, [12, 4]);
    Q('treeP2', function () { return tree(OO, false); }, -120, 96, -1210, [7, 3]);
    Q('pineP3', function () { return pine(OO); }, -96, 100, -1205, [5, 2]);
    Q('carC', function () { return dim(car(OO, R.red)); }, -110, 58, -800, [8, 3]);
    Q('sign', function () { return dim(sign(OO)); }, -44, RD - 30, -1050, [6, 2]);
    Q('stop', function () { return dim(busStop(OO), 0.3); }, -30, RD + 16, 120, [10, 3]);
    // 방 뒤·왼쪽(X<−4 이면서 앞길보다 뒤)에 선 것은 방보다 먼저 그린다
    LAMPS.forEach(function (l, i) { Q('lamp' + i, function () { return lampPost(OO); }, l[0], l[1], (l[0] < -4 && l[1] < RD) || l[1] < -4 ? -1100 : l[0] + l[1] + 2, [3, 1]); });
    o.push({ id: 'bus', X: -300, Y: ROAD.y0 + 2, Z: GZ, key: 0, quiet: true, shadow: [16, 4, 4, 2],
      sprite: function (now) {
        var per = 26000, t = (now % per) / per, X = Math.round(-420 + t * 760);
        this.X = X; this.key = X + ROAD.y0 + 30;
        return once('bus' + n + (SEASON || ''), function () { return bus(OO); });
      } });
    worldM(Q, OO);
    // 방 안: 늘 있는 것
    o.push({ id: 'emerg', spr: once('emerg', emergency), X: 0, Y: 54, key: 60, quiet: true });
    o.push({ id: 'gas', spr: once('gas', gasBottles), X: 87, Y: 3, key: 87 + 3 + 6, quiet: true, shadow: [4, 2, 0, 1] });
    o.push({ id: 'cart', spr: once('cart', toolCart), X: 56, Y: 56, key: 56 + 5 + 56 + 4, quiet: true, shadow: [8, 3, 1, 1] });
    o.push({ id: 'rack', spr: once('rack', wireRack), X: 118, Y: 22, key: 118 + 5 + 22 + 9, quiet: true, shadow: [6, 3, 0, 1] });
    o.push({ id: 'bin', spr: once('bin', wasteBin), X: 122, Y: 66, key: 122 + 66 + 6, quiet: true, shadow: [4, 2, 0, 1] });
    // 안내 8단계
    if (st.intake) o.push({ id: 'intake', spr: once('intake', intakeDesk), X: 30, Y: 100, key: 30 + 15 + 100 + 5, shadow: [16, 4, 2, 1] });
    if (st.airshower) o.push({ id: 'airshower', spr: once('airshower', airShower), X: 0, Y: 78, key: 10 + 78 + 15,
      after: function (b, p, now) { airWind(b, p, now); } });
    if (st.fib) o.push({ id: 'fib', X: 4, Y: 6, key: 4 + 13 + 6 + 16, shadow: [14, 5, 2, 2],
      sprite: anim('fib', 4, 3400, fib), after: function (b, p, now) { stackLight(b, p, 2, 2, 36, now, 0); } });
    if (st.holder) o.push({ id: 'holder', spr: once('holder', holderCart), X: 74, Y: 30, key: 74 + 14 + 30 + 6, shadow: [12, 4, 4, 1],
      after: function (b, p, now) { vapor(b, p, 24, 6, 21, now); } });
    if (st.column) {
      o.push({ id: 'column', X: 44, Y: 10, key: 44 + 12 + 10 + 12, shadow: [16, 6, 0, 2], sprite: anim('column', 4, 2600, column) });
      o.push({ id: 'colcab', spr: once('colcab', powerCab), X: 72, Y: 2, key: 72 + 7 + 2 + 6, after: function (b, p, now) { stackLight(b, p, 3, 3, 52, now, 260); } });
    }
    if (st.console) {
      o.push({ id: 'console', X: 18, Y: 40, key: 18 + 6 + 40 + 16, shadow: [12, 5, 2, 2], sprite: anim('console', 4, 2900, consoleDesk) });
      o.push({ id: 'stool', spr: once('stool', function () { return stool(NV); }), X: 38, Y: 54, key: 38 + 54 + 0.2, quiet: true });
    }
    if (st.metro) o.push({ id: 'metro', X: 95, Y: 2, key: 94 + 8 + 2 + 5, sprite: anim('metro', 4, 3700, metroDesk) });
    if (st.report) o.push({ id: 'report', X: 112, Y: 2, key: 112 + 7 + 2 + 5, sprite: anim('report', 4, 4100, reportDesk) });
    // 성장하며 놓이는 것 (logboard·certframe·plaque·teamboard 는 벽 그림)
    if (st.logboard) o.push({ id: 'logboard', spr: once('logpin', function () { var P = new ISO.Painter(40); P.box(0, 0, 0, 4, 1, 1, ST, { noHL: true }); return P.sprite(); }), X: 100, Y: 0, Z: 22, key: 100 });
    if (st.certframe) o.push({ id: 'certframe', spr: once('certpin', function () { var P = new ISO.Painter(30); P.dot(0, 0, 0, C.amb2); return P.sprite(); }), X: 119, Y: 0, Z: 40, key: 119 });
    if (st.teamboard) o.push({ id: 'teamboard', spr: once('teampin', function () { var P = new ISO.Painter(30); P.box(0, 0, 0, 1, 6, 1, ST, { noHL: true }); return P.sprite(); }), X: 0, Y: 42, Z: 24, key: 42 });
    if (st.plaque) o.push({ id: 'plaque', spr: once('plaqpin', function () { var P = new ISO.Painter(30); P.dot(0, 0, 0, C.amb3); return P.sprite(); }), X: 119, Y: 0, Z: 20, key: 119.5 });
    if (st.restchair) o.push({ id: 'restchair', spr: once('rest', restChairs), X: 66, Y: 103, key: 66 + 10 + 103 + 3, shadow: [12, 3, 2, 1] });
    if (st.shelf) o.push({ id: 'shelf', spr: once('shelf', shelfCab), X: 2, Y: 38, key: 2 + 4 + 38 + 7 });
    if (st.juniorDesk) {
      o.push({ id: 'juniorDesk', X: 40, Y: 80, key: 40 + 11 + 80 + 4, shadow: [12, 4, 2, 1], sprite: anim('junior', 4, 4400, juniorDesk) });
      o.push({ id: 'jstool', spr: once('jstool', function () { return stool(BL); }), X: 50, Y: 92, key: 50 + 92 + 0.2, quiet: true });
    }
    if (st.scope2) o.push({ id: 'scope2', X: 98, Y: 48, key: 98 + 10 + 48 + 10, shadow: [13, 5, 0, 2], sprite: anim('scope2', 4, 3000, scope2) });
    if (st.autoMetro) o.push({ id: 'autoMetro', X: 102, Y: 86, key: 102 + 11 + 86 + 10, shadow: [13, 5, 2, 2], sprite: anim('auto', 4, 2400, autoMetro),
      after: function (b, p, now) { stackLight(b, p, 18, 16, 37, now, 700); } });
    if (st.lecturewall) o.push({ id: 'lecturewall', spr: once('lecture', lectureBoard), X: 70, Y: 82, key: 70 + 11 + 82 + 4, shadow: [10, 2, 2, 1] });
    mDecoObjects(st, o);
    mDressObjects(st, o);
    return o;
  }
  /* 액체질소 김 */
  function vapor(b, p, lx, ly, lz, now) {
    var q = ISO.proj(lx, ly, lz), x0 = p.x + q.x, y0 = p.y + q.y;
    for (var i = 0; i < 7; i++) {
      var t = ((now / 110) + i * 4.3) % 22, y = Math.round(y0 - t);
      var x = Math.round(x0 + Math.sin((t + i * 3) / 3.2) * (1 + t / 8) + (i % 3) - 1);
      var c = t < 9 ? C.white : t < 16 ? C.blue3 : (((x + y) & 1) ? C.blue3 : 0);
      if (!c) continue;
      b.px(x, y, c); if (t < 12) b.px(x + 1, y, C.blue3);
    }
  }
  /* 에어샤워 바람: 몇 초마다 켜져 안쪽 문 유리에 흰 줄이 흐른다 */
  function airWind(b, p, now) {
    var on = (now % 9000) < 3600;
    var lamp = ISO.proj(20, 26, 40);
    b.px(p.x + lamp.x, p.y + lamp.y, on ? C.red2 : C.leaf3); b.px(p.x + lamp.x + 1, p.y + lamp.y, on ? C.red1 : C.leaf2);
    if (!on) return;
    for (var col = 0; col < 4; col++) {
      var Yw = 9 + col * 4, ph = (now / 45 + col * 9) % 22;
      for (var s = 0; s < 3; s++) {
        var v = 34 - Math.floor((ph + s * 7) % 22), q = ISO.proj(20, Yw, v);
        b.px(p.x + q.x, p.y + q.y, C.white); b.px(p.x + q.x, p.y + q.y + 1, C.white);
      }
    }
    // 위 송풍기에서 나오는 바람 표시
    var t = Math.floor(now / 120) % 3, top = ISO.proj(10, 15, 48);
    for (var i = 0; i < 3; i++) { var yy = p.y + top.y - 2 - i * 2 - t; b.px(p.x + top.x - 3 + i, yy, C.white); b.px(p.x + top.x - 2 + i, yy, C.blue3); }
  }
  function signature(st) { return JSON.stringify(st) + (DEF._night ? 'N' : 'D') + (SEASON || '') + (DRESS || ''); }

  function over(b, host, now) {
    // 공장 옥상 항공 장애등 (밤에 깜빡임)
    if (DEF._night && Math.floor(now / 700) % 2) {
      [[-300 + 300, -140 + 36, GZ + 102], [-300 + 10, -140 + 2, GZ + 78]].forEach(function (a) { var p = host.screen(a[0], a[1], a[2]); b.px(p.x, p.y, C.red2); b.px(p.x + 1, p.y, C.pink); });
    }
  }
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

  DEF.size = { w: 196, h: 196 };
  DEF.place = place;
  DEF.panLimit = function (W) { return W >= 300 ? 0 : Math.max(0, Math.ceil((RW + RD + 16 - W) / 2) + 4); };
  DEF.ground = ground; DEF.objects = objects; DEF.signature = signature; DEF.over = over;
  DEF.setNight = function (on, host) {
    DEF._night = !!on;
    if (host) { host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state); }
  };
  /* 사람이 서는 자리 */
  DEF.spots = {
    seat: { X: 38, Y: 54, Z: 8 }, consoleStand: { X: 40, Y: 52 }, fibFront: { X: 38, Y: 24 }, holderFront: { X: 80, Y: 46 },
    columnPort: { X: 72, Y: 26 }, metro: { X: 102, Y: 18 }, report: { X: 118, Y: 18 }, juniorSeat: { X: 50, Y: 92, Z: 8 },
    airIn: { X: 28, Y: 94 }, counterIn: { X: 44, Y: 94 }, counterOut: { X: 44, Y: RD + 10 }, door: { X: 10, Y: RD + 8 }
  };
  DEF.people = { suit: suit, clothes: CLOTHES, roles: Object.keys(ROLE) };
  DEF.room = { W: RW, D: RD, GZ: GZ, WH: WH };
  DEF.door = DEF.spots.door;
  DEF.DECO = MDECO; DEF.decoIcon = decoIconM; DEF.decoSprite = mDecoSpr; DEF.visitor = mVisitor;
  DEF.setSeason = function (name, host) {
    SEASON = name || null;
    if (host) { host.ground = new ISO.Buf(host.W, host.H); ground(host.ground, host.cx, host.cy); host.sig = ''; host.setState(host.state || {}); }
  };
  DEF.setDress = function (id, host) { DRESS = id || null; if (host) { host.sig = ''; host.setState(host.state || {}); } };
  DEF.parts = function () {
    var o = OUT.day, saved = DEF._night;
    DEF._night = false;
    var p = {
      '현미경 기둥': column(0), '전원 캐비닛': powerCab(), '시편 가공 장비': fib(0), '조작 탁자와 모니터': consoleDesk(0), '의자': stool(NV),
      '홀더 수레와 액체질소 통': holderCart(), '의뢰 접수대': intakeDesk(), '에어샤워 문': airShower(), '비상 샤워·소화기': emergency(),
      '계측 화면': metroDesk(0), '보고용 컴퓨터': reportDesk(0), '시편 보관함': shelfCab(), '가스통': gasBottles(), '공구 수레': toolCart(), '철망 선반': wireRack(), '휴지통': wasteBin(), '둘째 현미경': scope2(0), '자동 계측 장비': autoMetro(0),
      '후배 자리': juniorDesk(0), '휴게 의자': restChairs(), '사내 강의 자리': lectureBoard(),
      '나무': tree(o, true), '작은 나무': tree(o, false), '소나무': pine(o), '가로등': lampPost(o), '버스 정류장': busStop(o), '통근 버스': bus(o),
      '승용차': car(o, R.blue), '표지석': sign(o), '울타리 나무': hedge(o, 40, 'X'),
      '분석실(빈)': roomSprite({}), '분석실(벽 그림 전부)': roomSprite({ logboard: 1, certframe: 1, plaque: 1, teamboard: 1, scope2: 1, autoMetro: 1 }),
      '공장 건물': fab(o), '설비동': annex(o)
    };
    DEF._night = true;
    var on = OUT.night;
    p['통근 버스(밤)'] = bus(on); p['공장 건물(밤)'] = fab(on); p['나무(밤)'] = tree(on, true); p['가로등(밤)'] = lampPost(on);
    DEF._night = saved;
    return p;
  };
  root.TEM_SCENE = DEF;

  /* ---------- 장면 속 생활 ---------- */
  function suitLook(role) {
    return function (pose, now) {
      var s = pose === 'sit' ? suit(role, Math.floor(now / 640) % 3 === 2 ? 'sit2' : 'sit') : suit(role, pose);
      return DRESS === 'audit' ? PEOPLE.withHat(s, 'w') : s;
    };
  }
  function adultLook(c) { return function (pose) { return PEOPLE.adult(c, pose === 'sit' ? 'front0' : pose); }; }
  DEF.populate = function (host, o) {
    o = o || {}; var st = host.state || {}, S = DEF.spots;
    host.actors = [];
    var H = new Walker({ X: S.consoleStand.X, Y: S.consoleStand.Y, pose: 'back0', speed: 0.03, look: suitLook('hero') });
    if (st.console) { H.X = S.seat.X; H.Y = S.seat.Y; H.Z = S.seat.Z; H.pose = 'sit'; H.flip = false; H.keyBias = 0.6; }
    else { H.flip = true; }
    H.role = 'hero'; H.updKey(); host.actors.push(H); host.hero = H;
    if (st.fib) {
      var Cw = new Walker({ X: S.fibFront.X, Y: S.fibFront.Y, pose: 'back0', speed: 0.028, look: suitLook('crew') });
      Cw.role = 'crew'; Cw.flip = false; Cw.plan = 0; Cw.wait = 1500; host.actors.push(Cw); host.crew = Cw;
    }
    var Ld = new Walker({ X: st.metro ? S.metro.X : S.counterIn.X, Y: st.metro ? S.metro.Y : S.counterIn.Y, pose: st.metro ? 'back0' : 'front0', speed: 0.03, look: suitLook('leader') });
    Ld.role = 'leader'; Ld.flip = !st.metro ? false : true; host.actors.push(Ld); host.leader = Ld;
    if (st.juniorDesk) {
      var J = new Walker({ X: S.juniorSeat.X, Y: S.juniorSeat.Y, pose: 'sit', speed: 0.03, look: suitLook('junior') });
      J.Z = S.juniorSeat.Z; J.role = 'junior'; J.flip = true; J.keyBias = 0.6; J.updKey(); host.actors.push(J); host.junior = J;
    }
    if (st.intake) {
      var Rq = new Walker({ X: S.counterOut.X, Y: S.counterOut.Y, pose: 'back0', speed: 0.025, look: adultLook(CLOTHES.requester) });
      Rq.Z = GZ; Rq.flip = true; Rq.shadow = [5, 2]; Rq.role = 'requester'; host.actors.push(Rq); host.requester = Rq;
    }
    var Cm = new Walker({ X: -150, Y: RD + 20, pose: 'front0', speed: 0.03, look: adultLook(CLOTHES.commuter) });
    host._strollers = [[-160, ROAD.y1 + 40, 40, ROAD.y1 + 30, CLOTHES.commuter], [150, ROAD.y1 + 20, 260, ROAD.y1 + 70, CLOTHES.requester], [RW + 120, 20, RW + 230, 10, { hair: C.night1, Hair: C.night0, cloth: C.blue2, Cloth: C.blue1, pants: C.slate3, Pants: C.slate2 }]].map(function (r, i) {
      var w = new Walker({ X: r[0], Y: r[1], pose: 'front0', speed: 0.022, look: adultLook(r[4]) });
      w.Z = GZ; w.shadow = [5, 2]; w.role = 'stroll' + i; w.ends = r; w.leg = 0; w.wait = 1000 * i; host.actors.push(w); return w;
    });
    Cm.Z = GZ; Cm.shadow = [5, 2]; Cm.role = 'commuter'; Cm.keyBias = 40; Cm.Y = RD + 26; Cm.wait = o.commuteDelay || 800; host.actors.push(Cm); host.commuter = Cm;
  };
  var CREW_PLAN = [
    { to: 'fibFront', pose: 'back0', flip: false, wait: 3200, bubble: 'dots' },
    { to: 'holderFront', pose: 'bend', flip: false, wait: 2600 },
    { to: 'columnPort', pose: 'bend', flip: false, wait: 2400, bubble: 'star' },
    { to: 'consoleStand', pose: 'back0', flip: true, wait: 2000, near: true }
  ];
  DEF.life = function (host, now, dt) {
    var S = DEF.spots, st = host.state || {};
    host.actors.forEach(function (a) { if (a.wait > 0 && !a.target) a.wait -= dt; a.step(dt); });
    var cw = host.crew;
    if (cw && !cw.target && cw.wait <= 0) {
      cw.plan = (cw.plan + 1) % CREW_PLAN.length;
      var pl = CREW_PLAN[cw.plan];
      if (pl.to === 'holderFront' && !st.holder) pl = CREW_PLAN[0];
      if (pl.to === 'columnPort' && !st.column) pl = CREW_PLAN[0];
      var sp = S[pl.to], tx = sp.X + (pl.near ? 4 : 0), ty = sp.Y + (pl.near ? 6 : 0);
      cw.go(tx, ty, function () { cw.pose = pl.pose; cw.flip = pl.flip; cw.wait = pl.wait; if (pl.bubble) host.bubble(cw, pl.bubble, 1500); });
      cw.wait = 1e9;
    }
    (host._strollers || []).forEach(function (w) {
      if (w.target || w.wait > 0) return;
      w.leg = 1 - w.leg; var e = w.ends;
      w.go(w.leg ? e[2] : e[0], w.leg ? e[3] : e[1], function () { w.wait = 2500 + Math.random() * 3000; });
    });
    var cm = host.commuter;
    if (cm && !cm.target && cm.wait <= 0) {
      if (cm.hidden) { cm.hidden = false; cm.X = -170; cm.Y = RD + 26; }
      if (cm.X < 0) cm.go(S.door.X, RD + 26, function () { cm.go(S.door.X, S.door.Y, function () { cm.hidden = true; cm.wait = 7000; }); });
    }
    if (!host._nb || now > host._nb) {
      host._nb = now + 2600 + Math.random() * 2400;
      var pick = [host.hero, host.leader, host.requester, host.junior].filter(Boolean);
      var a = pick[Math.floor(Math.random() * pick.length)];
      var kinds = a === host.requester ? ['doc', 'ask', 'dots'] : a === host.hero ? ['dots', 'star', 'ask'] : ['note', 'doc', 'dots'];
      if (a) host.bubble(a, kinds[Math.floor(Math.random() * kinds.length)], 1600);
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
