/* 사람 도트. 16폭 손 격자. 머리 4종 × 옷 6벌, 걷기 2프레임, 서기, 앉기(뒷모습). 발 가운데가 기준점. */
(function (root) {
  'use strict';
  var C = PAL.C;
  var H_FRONT = [
    [ // 0 짧은 머리
      '................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..khHhhhhhhhHk..',
      '..kHssshhsssHk..', '..kSssssssssSk..', '..kssessssessk..', '..kssessssessk..', '..kSrssmmssrSk..', '...kSssssssSk...', '....kkkkkkkk....'],
    [ // 1 단발
      '................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '.khhHhhhhhhhhHk.',
      '.khHssshhsssHhk.', '.khHssssssssHhk.', '.khHsessssesHhk.', '.khHsessssesHhk.', '.khHrssmmssrHhk.', '.kHhkSssssSkhHk.', '..kk.kkkkkk.kk..'],
    [ // 2 묶은 머리
      '................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhkk..', '..khhhhhhhhhHrk.', '..khHhhhhhhhHkhk',
      '..kHssshhsssHkHk', '..kSssssssssSkhk', '..kssessssesskHk', '..kssessssesskk.', '..kSrssmmssrSk..', '...kSssssssSk...', '....kkkkkkkk....'],
    [ // 3 삐죽 머리
      '.....k..k..k....', '....khkkhkkhk...', '...khhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhHk..', '..kHhhHhhHhhHk..',
      '..kHsHssHssHsk..', '..kSssssssssSk..', '..kssessssessk..', '..kssessssessk..', '..kSrssmmssrSk..', '...kSssssssSk...', '....kkkkkkkk....']
  ];
  var H_BACK = [
    ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..khhhhhhhhhHk..',
     '..khHhhhhhhhHk..', '..kHhhhhhhhHHk..', '..kHHhhhhhhHHk..', '..ksHHHHHHHHsk..', '...kSssssssSk...', '....kSssssSk....', '....kkkkkkkk....'],
    ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '.khhHhhhhhhhhHk.',
     '.khhhhhhhhhhhHk.', '.khHhhhhhhhhHHk.', '.khHhhhhhhhhHHk.', '.kHHhhhhhhhHHHk.', '.kHHHhhhhhHHHHk.', '..kHHHSssHHHk...', '...kkkkkkkkkk...'],
    ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..khhhhrrhhhHk..',
     '..khHhhHHhhhHk..', '..kHhhhHhhhHHk..', '..kHHhhHhhhHHk..', '..ksHHhHhHHHsk..', '...kSshHhsSk....', '....kSkhHkSk....', '....kkkhHkkk....'],
    ['.....k..k..k....', '....khkkhkkhk...', '...khhhhhhhhhk..', '..khhhhhhhhhhk..', '..khhhhhhhhhHk..', '..khHhhhhhhhHk..',
     '..kHhhhhhhhhHk..', '..kHhhhhhhhHHk..', '..kHHhhhhhhHHk..', '..ksHHHHHHHHsk..', '...kSssssssSk...', '....kSssssSk....', '....kkkkkkkk....']
  ];
  var B = {
    front0: ['....kwccccwk....', '...kcccccccCk...', '..kscccccccCsk..', '..kscccccccCsk..', '..kSkcccccCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '....kppk.kPPk...', '...kbbbk.kbbbk..', '...kkkkk.kkkkk..'],
    front1: ['....kwccccwk....', '...kcccccccCk...', '..kscccccccCsk..', '..kscccccccCsk..', '..kSkcccccCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '....kppk.kbbbk..', '...kbbbk.kkkkk..', '...kkkkk........'],
    front2: ['....kwccccwk....', '...kcccccccCk...', '..kscccccccCsk..', '..kscccccccCsk..', '..kSkcccccCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '...kbbbk.kPPk...', '...kkkkk.kbbbk..', '.........kkkkk..'],
    back0: ['....kcccccCk....', '...kcccccccCk...', '..kscccccccCsk..', '..ksccccCCCCsk..', '..kSkccCCCCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '....kppk.kPPk...', '...kbbbk.kbbbk..', '...kkkkk.kkkkk..'],
    back1: ['....kcccccCk....', '...kcccccccCk...', '..kscccccccCsk..', '..ksccccCCCCsk..', '..kSkccCCCCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '....kppk.kbbbk..', '...kbbbk.kkkkk..', '...kkkkk........'],
    back2: ['....kcccccCk....', '...kcccccccCk...', '..kscccccccCsk..', '..ksccccCCCCsk..', '..kSkccCCCCCkSk.', '...kkpppppPPkk..', '....kpppPPPPk...', '....kppkkkPPk...', '...kbbbk.kPPk...', '...kkkkk.kbbbk..', '.........kkkkk..'],
    sit: ['....kcccccCk....', '...kcccccccCk...', '..kccccccccCCk..', '..kCcccccccCCk..', '.kSkCCCCCCCCkSk.', '..kkkkkkkkkkkk..']
  };
  /* 어른 몸 (교사·학부모): 키가 크고 겉옷이 길다 */
  var TEACH_HEAD_F = ['......kkkk......', '.....khhhHk.....', '....kkHhHHkk....', '...khhhhhhhHk...', '..khhhhhhhhhHk..', '..khhhhhhhhhHk..',
    '..khHssshhhHHk..', '..kHsssssssHHk..', '..kHsessssesHk..', '..kHsessssesHk..', '..kHrssmmssrHk..', '...kSssssssSk...', '....kkSSSSkk....'];
  var TEACH_HEAD_B = ['......kkkk......', '.....khhhHk.....', '....kkHhHHkk....', '...khhhhhhhHk...', '..khhhhhhhhhHk..', '..khhhhhhhhhHk..',
    '..khHhhhhhhHHk..', '..kHhhhhhhhHHk..', '..kHHhhhhhHHHk..', '..kHHhhhhHHHHk..', '..ksHHHHHHHHsk..', '...kSSssssSSk...', '....kkSSSSkk....'];
  /* 어른 몸: 윗몸 + 다리. 교사는 카디건과 명찰(n·N), 학생보다 한 뼘 크다 */
  var UP_F = ['...kcccwwcccCk..', '..kcccwwwwccCCk.', '..kcnnwwwwccCCk.', '..kcNNcwwcccCCk.', '..kccccwwcccCCk.', '..kcccccwccCCCk.', '..kScccccccCCSk.', '..kkcccccccCCkk.'];
  var UP_B = ['...kccccccccCk..', '..kccccccccCCCk.', '..kccccccccCCCk.', '..kcccccccCCCCk.', '..kcccccccCCCCk.', '..kcccccccCCCCk.', '..kScccccCCCCSk.', '..kkccccCCCCCkk.'];
  var UP_W = ['...kccccccccCkSk', '..kccccccccCCkck', '..kccccccccCCkck', '..kcccccccCCCkk.', '..kcccccccCCCCk.', '..kcccccccCCCCk.', '..kSccccccCCCCk.', '..kkccccCCCCCkk.'];
  var LEG_TOP = ['...kppppppPPk...', '...kppppppPPk...', '...kppppppPPk...', '...kpppppPPPk...', '...kppppPPPPk...', '....kppkkPPk....', '....kppk.kPPk...'];
  var LEG = {
    s: ['....kppk.kPPk...', '...kbbbk.kbbbk..', '...kkkkk.kkkkk..'],
    a: ['....kppk.kbbbk..', '...kbbbk.kkkkk..', '...kkkkk........'],
    b: ['...kbbbk.kPPk...', '...kkkkk.kbbbk..', '.........kkkkk..']
  };
  var ADULT = {
    front0: UP_F.concat(LEG_TOP, LEG.s), front1: UP_F.concat(LEG_TOP, LEG.a), front2: UP_F.concat(LEG_TOP, LEG.b),
    back0: UP_B.concat(LEG_TOP, LEG.s), back1: UP_B.concat(LEG_TOP, LEG.a), back2: UP_B.concat(LEG_TOP, LEG.b),
    write: UP_W.concat(LEG_TOP, LEG.s),
    sit: UP_F.slice(0, 6).concat(['..kkkkkkkkkkkkk.'])
  };
  var PARENT_HEAD = ['................', '.....kkkkkk.....', '....khhhhhhk....', '...khhhhhhhhk...', '..khhhhhhhhhHk..', '..kHhhhhhhhhHk..',
    '..kHsssssssHHk..', '..kSssssssssSk..', '..kssessssessk..', '..kssessssessk..', '..kSssmmmmssSk..', '...kSsSSSSsSk...', '....kkkkkkkk....'];

  function baseMap(o) {
    return {
      k: o.k || C.wood0, h: o.h, H: o.H, s: C.skin2, S: C.skin1, e: C.night0, r: C.pink, m: C.skin0,
      c: o.c, C: o.C, w: C.white, p: o.p || C.blue1, P: o.P || C.blue0, b: o.b || C.wood1, g: C.night1, l: C.blue3
    };
  }
  var cache = {};
  function compose(head, body, map) { return ISO.grid(head.concat(body), map); }
  function anchor(s) { s.ax = 8; s.ay = s.h - 1; return s; }

  /* 학생: hair 0~3 (모양), cloth 0~5, pose front0/front1/front2/back0/back1/back2/sit */
  function kid(hair, cloth, pose) {
    var key = 'k' + hair + cloth + pose; if (cache[key]) return cache[key];
    var hc = PAL.HAIR[(hair + cloth) % 4], cc = PAL.CLOTH[cloth];
    var map = baseMap({ h: hc.h, H: hc.H, c: cc.c, C: cc.C, p: cloth % 2 ? C.slate2 : C.blue1, P: cloth % 2 ? C.slate1 : C.blue0 });
    var head = pose.indexOf('front') === 0 ? H_FRONT[hair] : H_BACK[hair];
    return (cache[key] = anchor(compose(head, B[pose], map)));
  }
  /* 교사: 머리를 틀어 올리고 안경, 초록 카디건, 빨간 목걸이 줄 */
  function teacher(pose) {
    var key = 't' + pose; if (cache[key]) return cache[key];
    var map = baseMap({ h: C.wood1, H: C.wood0, c: C.board3, C: C.board2, p: C.night2, P: C.night1, b: C.wood0, k: C.night0 });
    map.w = C.cream;
    var head = (pose.indexOf('back') === 0 || pose === 'write') ? TEACH_HEAD_B : TEACH_HEAD_F;
    map.n = C.white; map.N = C.blue1;
    return (cache[key] = anchor(compose(head, ADULT[pose], map)));
  }
  /* 학부모: 짧은 머리, 남색 겉옷 */
  function parent(pose) {
    var key = 'p' + pose; if (cache[key]) return cache[key];
    var map = baseMap({ h: C.wood1, H: C.wood0, c: C.night2, C: C.night1, p: C.slate3, P: C.slate2, b: C.night0, k: C.night0 });
    map.r = C.pink; map.w = C.white; map.n = C.white; map.N = C.slate4;
    return (cache[key] = anchor(compose(pose.indexOf('back') === 0 ? H_BACK[0] : PARENT_HEAD, ADULT[pose], map)));
  }

  /* 다른 모드용 어른: o = {hair, Hair, cloth, Cloth, pants, Pants} */
  function adult(o, pose) {
    var key = 'a' + JSON.stringify(o) + pose; if (cache[key]) return cache[key];
    var map = baseMap({ h: o.hair, H: o.Hair, c: o.cloth, C: o.Cloth, p: o.pants || C.slate2, P: o.Pants || C.slate1, k: C.night0 });
    map.n = o.cloth; map.N = o.Cloth;
    return (cache[key] = anchor(compose(pose.indexOf('back') === 0 ? H_BACK[0] : PARENT_HEAD, ADULT[pose], map)));
  }
  /* 말풍선 13×12 + 안 그림 */
  var BUB = ['.kkkkkkkkkkk.', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kwwwwwwwwwwwk', 'kWWWWWWWWWWWk', '.kkkkWWkkkkk.', '....kWk......', '.....k.......'];
  var BUB_IN = {
    heart: ['.rr.rr.', 'rRrrrrr', 'rrrrrrr', '.rrrrr.', '..rrr..', '...r...'],
    bang: ['...a...', '...a...', '...a...', '...A...', '.......', '...a...'],
    ask: ['..bbb..', '.b...b.', '....b..', '...b...', '.......', '...b...'],
    note: ['...gg..', '...g.g.', '...g...', '.ggg...', 'gGgg...', '.gg....'],
    zzz: ['.zzzz..', '...z...', '..z....', '.zzzz..', '....zz.', '....zz.'],
    phone: ['.kkkkk.', 'kPPPPPk', 'k.....k', '..kPk..', '.kPPPk.', '.kkkkk.'],
    dots: ['.......', '.......', '.k.k.k.', '.......', '.......', '.......'],
    star: ['...a...', '..aaa..', 'aaaaaaa', '.aaaaa.', '.aa.aa.', 'a.....a'],
    book: ['.......', 'bbb.bbb', 'bwb.bwb', 'bwb.bwb', 'bbbkbbb', '.......'],
    doc: ['.kkkk..', '.kwwkk.', '.kwwwk.', '.kbbbk.', '.kwwwk.', '.kkkkk.']
  };
  function bubble(kind) {
    var key = 'b' + kind; if (cache[key]) return cache[key];
    var map = { k: C.night1, w: C.white, W: C.slate5, r: C.red2, R: C.pink, a: C.amb1, A: C.amb2, b: C.blue1, g: C.board2, G: C.board3, z: C.night3, P: C.red1 };
    var s = ISO.grid(BUB, map);
    var inner = ISO.grid(BUB_IN[kind] || BUB_IN.dots, map);
    var b = new ISO.Buf(s.w, s.h); b.blit(s, 0, 0); b.blit(inner, 3, 2);
    return (cache[key] = { w: s.w, h: s.h, d: b.d, ax: 5, ay: 11 });
  }

  root.PEOPLE = { kid: kid, teacher: teacher, parent: parent, adult: adult, bubble: bubble, bubbleKinds: Object.keys(BUB_IN) };
})(typeof window !== 'undefined' ? window : globalThis);
