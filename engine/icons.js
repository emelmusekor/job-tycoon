/* 24×24 도트 아이콘. 모두 팔레트 색만 쓰고 왼쪽 위가 밝다. ICONS.get(name) → 스프라이트, ICONS.url(name, scale) → 그림 주소 */
(function (root) {
  'use strict';
  var C = PAL.C, R = PAL.R;
  function I() { return new ISO.Icon(24, 24); }
  function disc(ic, cx, cy, r, R2, line) {
    for (var y = -r - 1; y <= r + 1; y++) for (var x = -r - 1; x <= r + 1; x++) {
      var d = x * x + y * y;
      if (d <= r * r) {
        var lit = x + y < -r * 0.6 ? R2.hl : (x + y < r * 0.5 ? R2.top : R2.left);
        if (x + y > r * 0.9) lit = R2.right;
        ic.px(cx + x, cy + y, lit);
      } else if (d <= (r + 1) * (r + 1)) ic.px(cx + x, cy + y, line || R2.line);
    }
  }
  var KIDMAP = { k: C.wood0, h: C.wood1, H: C.wood0, s: C.skin2, S: C.skin1, e: C.night0, r: C.pink, m: C.skin0 };
  var KIDHEAD = ['.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..khHhhhhhhhHk..', '..kHssshhsssHk..', '..kSssssssssSk..', '..kssessssessk..', '..kssessssessk..', '..kSrssmmssrSk..', '...kSssssssSk...', '....kkkkkkkk....'];

  var D = {

    bolt: function (ic) { // 급한 일: 번개
      ic.rows(5, 1, ['......kkkk', '.....kAAk.', '....kAAk..', '...kAAk...', '..kAAAkkkk', '.kAAAAAAk.', 'kkkkAAAk..', '...kAAk...', '..kAak....', '..kak.....', '.kak......', '.kk.......'].map(function (r) { return r; }), { k: C.amb0, A: C.amb3, a: C.amb2 });
      ic.rows(5, 13, ['..........', '..........'], {});
    },
    inbox: function (ic) { // 의뢰 접수함
      ic.slab(3, 4, 14, 10, R.cream); ic.rect(6, 7, 8, 1, C.slate3).rect(6, 10, 6, 1, C.slate3);
      ic.slab(1, 12, 22, 10, R.slate); ic.rect(5, 14, 14, 2, C.slate1);
    },
    suit: function (ic) { // 방진복
      ic.slab(7, 1, 10, 9, R.cream); ic.rect(9, 4, 6, 3, C.blue1).rect(9, 4, 6, 1, C.blue2);
      ic.slab(4, 10, 16, 12, R.cream); ic.rect(11, 11, 2, 10, C.slate4); ic.rect(2, 11, 3, 8, C.slate5).rect(19, 11, 3, 8, C.slate4);
    },
    blade: function (ic) { // 시편 깎기: 이온빔과 얇은 조각
      ic.rect(11, 1, 3, 11, C.lilac).rect(12, 1, 1, 11, C.white);
      ic.slab(3, 12, 18, 9, R.slate); ic.rect(11, 12, 3, 9, C.night1); ic.rect(11, 12, 1, 9, C.blue3);
    },
    holder: function (ic) { // 시편 홀더
      ic.rect(2, 10, 14, 4, C.slate2).rect(2, 10, 14, 1, C.slate5); ic.slab(15, 8, 7, 8, R.metal || R.slate); disc(ic, 5, 12, 2, R.amber, C.amb0);
    },
    axis: function (ic) { // 결정 방향
      ic.line(12, 3, 12, 21, C.slate4); ic.line(3, 12, 21, 12, C.slate4); ic.line(5, 19, 19, 5, C.blue2);
      [[6, 6], [12, 6], [18, 6], [6, 12], [18, 12], [6, 18], [12, 18], [18, 18]].forEach(function (q) { ic.rect(q[0] - 1, q[1] - 1, 2, 2, C.amb2); });
      disc(ic, 12, 12, 2, R.red);
    },
    focus: function (ic) { // 초점
      disc(ic, 12, 12, 8, R.slate, C.night0); disc(ic, 12, 12, 5, R.blue, C.night0); disc(ic, 12, 12, 2, R.cream, C.night0);
      ic.rect(11, 0, 2, 3, C.amb2).rect(11, 21, 2, 3, C.amb2).rect(0, 11, 3, 2, C.amb2).rect(21, 11, 3, 2, C.amb2);
    },
    ruler: function (ic) { // 치수 재기
      ic.slab(1, 8, 22, 8, R.amber);
      for (var x = 3; x < 22; x += 3) ic.rect(x, 9, 1, x % 6 === 0 ? 4 : 2, C.amb0);
    },
    note: function (ic) { // 인수인계 일지
      ic.slab(4, 2, 16, 21, R.cream); ic.rect(4, 2, 16, 3, C.leaf1);
      [8, 11, 14, 17].forEach(function (y) { ic.rect(7, y, 10, 1, C.slate3); });
      ic.line(15, 20, 21, 14, C.blue1);
    },
    wrench: function (ic) { // 장비 점검
      ic.line(5, 19, 16, 8, C.slate4); ic.line(6, 19, 17, 8, C.slate3); ic.line(5, 18, 16, 7, C.slate5);
      disc(ic, 18, 6, 4, R.slate, C.night0); ic.rect(18, 2, 3, 4, C.night1);
      disc(ic, 5, 19, 2, R.slate, C.night0);
    },
    tag: function (ic) { // 이름표
      ic.slab(3, 6, 18, 12, R.cream); ic.rect(5, 9, 10, 1, C.night2).rect(5, 12, 8, 1, C.slate3); disc(ic, 17, 11, 2, R.red);
    },
    shield: function (ic) { // 안전
      ic.rows(2, 2, ['.kkkkkkkkkkkkkkkkk.', 'kGGGGGGGGgggggggggk', 'kGGGGGGGGgggggggggk', 'kGGGGGGGGgggggggggk', 'kGGGGGwwGgwwgggggk.', 'kGGGGGGwwwwggggggk.', '.kGGGGGGwwgggggggk.', '.kGGGGGGGggggggk...', '..kGGGGGGgggggk....', '...kGGGGGggggk.....', '....kGGGGgggk......', '.....kGGGggk.......', '......kGGgk........', '.......kkk.........'], { k: C.leaf0, G: C.leaf3, g: C.leaf2, w: C.white });
    },
    run: function (ic) { // 운동: 운동화
      ic.slab(3, 10, 14, 8, R.blue); ic.rect(3, 18, 19, 3, C.white); ic.rect(3, 20, 19, 1, C.slate4); ic.rect(16, 14, 6, 4, C.blue2);
      ic.rect(6, 12, 6, 1, C.white).rect(6, 14, 6, 1, C.white);
    },
    bulb: function (ic) { // 개선 제안
      disc(ic, 12, 9, 7, R.amber, C.amb0); ic.rect(9, 16, 6, 2, C.slate4).rect(9, 18, 6, 2, C.slate3).rect(10, 20, 4, 2, C.slate2);
      ic.rect(10, 6, 2, 2, C.white);
    },
    door: function (ic) { // 다른 회사로
      ic.slab(4, 2, 14, 20, R.wood); ic.rect(6, 4, 10, 7, C.wood3).rect(6, 13, 10, 7, C.wood3); disc(ic, 14, 12, 1, R.amber);
      ic.line(18, 12, 23, 12, C.leaf2); ic.line(21, 10, 23, 12, C.leaf2); ic.line(21, 14, 23, 12, C.leaf2);
    },
    room: function (ic) {
      ic.slab(1, 3, 22, 15, { hl: C.board3, top: C.board2, left: C.board1, right: C.board0, line: C.wood0 });
      ic.rect(2, 3, 20, 1, C.wood3).rect(1, 3, 1, 15, C.wood2);
      ic.rect(4, 7, 9, 1, C.cream).rect(4, 10, 12, 1, C.slate5).rect(4, 13, 6, 1, C.cream).rect(15, 13, 3, 1, C.amb3);
      ic.slab(2, 17, 20, 3, R.wood);
      ic.rect(4, 20, 2, 3, C.wood1).rect(18, 20, 2, 3, C.wood0);
    },
    tasks: function (ic) {
      ic.slab(4, 3, 16, 20, R.wood);
      ic.rect(6, 6, 12, 15, C.cream).rect(17, 6, 1, 15, C.sand2).rect(6, 20, 12, 1, C.sand2);
      ic.slab(8, 1, 8, 5, R.metal);
      [9, 13, 17].forEach(function (y, i) {
        ic.rect(10, y, 6, 1, C.slate3);
        ic.px(7, y, C.red1).px(8, y + 1, C.red1).px(9, y - 1, C.red1);
      });
    },
    growth: function (ic) {
      ic.rows(5, 2, ['......gg......', '.....gGGg.....', '.gg..gGg..gg..', 'gGGg.gGg.gGGg.', 'gGGGgggggGGGg.', '.gGGGGgGGGGg..', '..gggGGGggg...', '......gG......', '......gG......'], { g: C.leaf0, G: C.leaf2 });
      ic.px(7, 5, C.leaf3).px(16, 5, C.leaf3).px(11, 3, C.leaf3);
      ic.slab(5, 11, 14, 3, R.red);
      ic.rect(6, 14, 12, 8, C.red1).rect(6, 14, 2, 8, C.red2).rect(15, 14, 3, 8, C.red0).rect(6, 22, 12, 1, C.night0);
      ic.rect(5, 14, 1, 8, C.night0).rect(18, 14, 1, 8, C.night0);
    },
    deep: function (ic) {
      ic.rect(2, 21, 20, 1, C.slate2);
      [[3, 13, R.green], [8, 8, R.amber], [13, 15, R.blue]].forEach(function (b) { ic.slab(b[0], b[1], 5, 21 - b[1], b[2]); });
      disc(ic, 16, 8, 5, { hl: C.white, top: C.blue3, left: C.blue2, right: C.blue1, line: C.night1 });
      ic.px(14, 6, C.white).px(15, 6, C.white).px(14, 7, C.white);
      ic.line(20, 12, 22, 14, C.wood1).line(20, 13, 22, 15, C.wood0).line(21, 12, 23, 14, C.wood2);
    },
    book: function (ic) {
      ic.slab(3, 3, 18, 19, R.blue);
      ic.rect(18, 4, 2, 17, C.cream).rect(19, 5, 1, 15, C.sand2);
      ic.rect(6, 3, 2, 19, C.blue0);
      ic.slab(9, 8, 8, 5, R.amber);
      ic.rect(10, 15, 7, 1, C.blue3).rect(10, 17, 5, 1, C.blue2);
    },
    hp: function (ic) { // 보온병
      ic.slab(9, 1, 6, 5, R.metal);
      ic.rect(8, 6, 8, 1, C.slate2);
      ic.slab(7, 6, 10, 17, R.red);
      ic.rect(9, 8, 2, 12, C.pink).rect(8, 12, 8, 3, C.cream).rect(8, 14, 8, 1, C.sand2);
      ic.px(11, 13, C.red1).px(12, 13, C.red1);
    },
    skill: function (ic) { // 분필과 칠판 조각
      ic.slab(1, 9, 22, 13, R.board);
      ic.rect(4, 13, 8, 1, C.cream).rect(4, 16, 12, 1, C.slate5).rect(4, 19, 5, 1, C.cream);
      ic.line(12, 8, 20, 2, C.slate4).line(13, 8, 21, 2, C.white).line(13, 9, 21, 3, C.slate5).line(12, 9, 20, 3, C.cream);
      ic.px(20, 1, C.slate3).px(21, 1, C.slate3).px(22, 2, C.slate3).px(11, 9, C.slate3);
    },
    kid: function (ic) {
      ic.rows(4, 5, KIDHEAD, KIDMAP);
      ic.rect(8, 17, 8, 5, C.amb2).rect(7, 17, 1, 5, C.wood0).rect(16, 17, 1, 5, C.wood0).rect(13, 17, 3, 5, C.amb1).rect(8, 22, 8, 1, C.wood0);
      ic.rows(5, 1, ['.......kk.....', '......kRRk....', '.......kk.....'], { k: C.red0, R: C.red2 });
    },
    par: function (ic) { // 다이얼 전화기
      ic.rows(2, 2, ['..kkkkkkkkkkkkkkkk..', '.kRRRRRRRRRRRRRRrrk.', 'kRRkkkk.....kkkkrrrk', 'kkk...........kkkkk.'], { k: C.red0, R: C.red2, r: C.red1 });
      ic.slab(4, 9, 16, 13, R.red);
      disc(ic, 12, 15, 4, { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.red0 });
      ic.px(12, 15, C.night0).px(10, 13, C.slate3).px(14, 13, C.slate3).px(10, 17, C.slate3).px(14, 17, C.slate3);
    },
    hobong: function (ic) {
      disc(ic, 12, 12, 9, R.amber, C.amb0);
      disc(ic, 12, 12, 6, { hl: C.amb2, top: C.amb2, left: C.amb1, right: C.amb1, line: C.amb1 });
      ic.rows(8, 8, ['k.k.k.k.', 'k.k.k.k.', '.kkkkk..', 'kkkkkkkk', '.k...k..', '.k...k..'].map(function (r) { return r; }), { k: C.amb0 });
      ic.px(7, 6, C.white).px(6, 7, C.white);
    },
    doc: function (ic) {
      ic.slab(4, 2, 16, 21, R.cream);
      ic.rect(7, 6, 10, 1, C.night2).rect(7, 9, 8, 1, C.slate3).rect(7, 11, 10, 1, C.slate3).rect(7, 13, 6, 1, C.slate3);
      disc(ic, 15, 18, 3, R.red);
      ic.px(14, 17, C.white);
    },
    phone: function (ic) { D.par(ic); },
    heart: function (ic) {
      ic.rows(2, 4, ['...kkkk....kkkk...', '..kpPPRk..kRRRRk..', '.kpPRRRRkkRRRRRRk.', '.kPRRRRRRRRRRRRRrk', '.kRRRRRRRRRRRRRrrk', '.kRRRRRRRRRRRRrrrk', '..kRRRRRRRRRRrrk..', '...kRRRRRRRRrrk...', '....kRRRRRRrrk....', '.....kRRRRrrk.....', '......kRRrrk......', '.......kRrk.......', '........kk........'].map(function (r) { return r.slice(0, 18); }), { k: C.red0, R: C.red2, r: C.red1, P: C.pink, p: C.white });
    },
    seat: function (ic) {
      ic.slab(2, 6, 14, 4, R.wood); ic.rect(3, 10, 2, 10, C.wood1).rect(13, 10, 2, 10, C.wood0);
      ic.slab(12, 9, 10, 3, R.amber); ic.slab(18, 3, 4, 7, R.amber); ic.rect(13, 12, 2, 9, C.slate2).rect(19, 12, 2, 9, C.slate1);
    },
    rule: function (ic) {
      ic.slab(3, 2, 18, 21, R.cream);
      ic.rect(3, 2, 18, 3, C.red1).rect(4, 3, 16, 1, C.red2);
      [8, 12, 16].forEach(function (y) { ic.px(6, y, C.leaf1).px(7, y + 1, C.leaf1).px(8, y, C.leaf1).px(9, y - 1, C.leaf1); ic.rect(11, y, 7, 1, C.slate3); });
    },
    board: function (ic) { D.room(ic); },
    check: function (ic) {
      ic.slab(4, 2, 16, 21, R.cream);
      ic.rect(7, 6, 6, 1, C.slate3).rect(7, 9, 9, 1, C.slate3).rect(7, 16, 5, 1, C.slate3);
      ic.rows(8, 9, ['.rrrrr..', 'r.....r.', 'r.....r.', 'r.....r.', '.rrrrr..'], { r: C.red2 });
      ic.line(12, 19, 18, 13, C.red1);
    },
    cert: function (ic) {
      ic.slab(2, 4, 20, 15, R.cream); ic.rect(4, 6, 16, 11, C.cream); ic.rect(4, 6, 16, 1, C.amb1).rect(4, 16, 16, 1, C.amb1);
      ic.rect(7, 9, 10, 1, C.night2).rect(7, 12, 7, 1, C.slate3);
      disc(ic, 17, 17, 3, R.red); ic.rect(15, 20, 2, 3, C.red1).rect(18, 20, 2, 3, C.red0);
    },
    team: function (ic) {
      ic.rows(0, 4, KIDHEAD.slice(0, 11), { k: C.night0, h: C.night2, H: C.night0, s: C.skin2, S: C.skin1, e: C.night0, r: C.pink, m: C.skin0 });
      ic.rows(8, 7, KIDHEAD.slice(0, 11), { k: C.wood0, h: C.wood2, H: C.wood1, s: C.skin2, S: C.skin1, e: C.night0, r: C.pink, m: C.skin0 });
      ic.rect(2, 15, 9, 8, C.blue1).rect(2, 15, 9, 1, C.blue2).rect(10, 18, 10, 5, C.leaf1).rect(10, 18, 10, 1, C.leaf2);
    },
    rest: function (ic) { // 찻잔
      ic.rows(7, 1, ['.s..s.', 's..s..', '.s..s.', '..s..s'], { s: C.slate4 });
      ic.slab(4, 8, 13, 11, R.cream); ic.rect(5, 9, 11, 2, C.wood2).rect(5, 9, 11, 1, C.wood3);
      ic.rows(16, 10, ['kkk.', '..k.', '..k.', 'kkk.'], { k: C.sand1 });
      ic.slab(1, 19, 22, 3, R.slate);
    },
    medal: function (ic) {
      ic.rows(5, 1, ['kbbk..kRRk', '.kbbkkRRk.', '..kbbRRk..', '...kRbk...'], { k: C.night0, b: C.blue1, R: C.red1 });
      disc(ic, 12, 14, 7, R.amber, C.amb0); ic.rows(9, 11, ['..a..', '.aaa.', 'aaaaa', '.a.a.'], { a: C.amb3 });
    },
    cap: function (ic) {
      ic.rows(1, 5, ['..........kkkk..........', '.......kkkNNNNkkk.......', '....kkkNNNNNNNNNNkkk....', '.kkkNNNNNNNNNNNNNNNNkkk.', 'kNNNNNNNNNNNNNNNNNNNNNNk', '.kkkNNNNNNNNNNNNNNNNkkk.', '....kkknnnnnnnnnnkkk..a.', '.......knnnnnnnnk.....a.', '.......knnnnnnnnk....aaa', '........kkkkkkkk.....aaa'], { k: C.night0, N: C.night2, n: C.night1, a: C.amb2 });
      ic.px(11, 6, C.night3).px(12, 6, C.night3);
    },
    flag: function (ic) {
      ic.rect(4, 2, 2, 21, C.slate3).rect(4, 2, 1, 21, C.slate4);
      ic.slab(6, 3, 15, 10, R.blue); ic.rect(9, 6, 8, 1, C.blue3).rect(9, 9, 6, 1, C.blue3);
      ic.slab(2, 21, 7, 2, R.slate);
    },
    sun: function (ic) {
      disc(ic, 12, 12, 5, R.amber, C.amb1);
      [[12, 2], [12, 22], [2, 12], [22, 12], [5, 5], [19, 5], [5, 19], [19, 19]].forEach(function (p) { ic.rect(p[0] - 1, p[1] - 1, 2, 2, C.amb2); });
    },
    star: function (ic) {
      ic.rows(2, 2, ['.........k..........', '........kAk.........', '........kAk.........', '.......kAAak........', 'kkkkkkkkAAaakkkkkkk.', '.kAAAAAAAAaaaaaaak..', '..kkAAAAAAaaaaakk...', '....kAAAAAaaaak.....', '....kAAAAkaaaak.....', '...kAAAk..kaaak.....', '...kAk......kak.....', '..kk.........kk.....'], { k: C.amb0, A: C.amb3, a: C.amb2 });
    }
  };
  var spr = {};
  function get(name) {
    if (spr[name]) return spr[name];
    var ic = I(); (D[name] || D.doc)(ic);
    return (spr[name] = ic.sprite());
  }
  var urls = {};
  function url(name, scale) {
    var key = name + (scale || 1); if (urls[key]) return urls[key];
    return (urls[key] = ISO.toCanvas(get(name), scale || 1).toDataURL());
  }
  root.ICONS = { get: get, url: url, names: Object.keys(D) };
})(typeof window !== 'undefined' ? window : globalThis);
