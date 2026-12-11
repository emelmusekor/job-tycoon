/* 첫 발령 묶음: teacher/data.js + data_late.js 의 문구를 엔진 모양(engine/PACK.md)으로 엮는다. 문구는 data 파일에만 있다. */
(function (root) {
  'use strict';
  var D = root.FP_DATA, K = root.PACKKIT;
  var isNode = typeof module !== 'undefined' && module.exports;
  if (!D && isNode) { D = require('./data.js'); root.FP_DATA = D; require('./data_late.js'); }
  if (!K && isNode) K = require('../engine/packkit.js');
  var T = Object.assign({}, K.T, D.T), B = Object.assign({}, D.BAL, { stages: [0, 36, 90, 160, 255, 370] }), ST = D.STAGES;
  function find(a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function sidx(id) { return K.stageIndex(ST, id); }

  /* ---------- 노하우가 실제로 하는 일 ---------- */
  var KMOD = {
    morning: { cost: { doc: 0.7 } }, notice: { rate: { parent: 0.75 } }, promise: { start: { kid: 10 } },
    kit: { cost: { prep: 0.7 } }, clockout: { regen: 0.6 }, messenger: { due: 1 }, notebook: { risk: 0.5 },
    vacplan: { vacRegen: 3 }, praise: { goodBonus: { guide: { kid: 2 } } },
    calendar: { due: 1 }, delegate: { cardCost: { head: 0.8, school: 0.8 } }, listenfirst: { goodBonus: { parent: { par: 2 } } },
    mentorlog: { gainMul: { staff: 1.3 } }, reportform: { cardCost: { contest: 0.75, rschool: 0.75, nat: 0.75 } },
    lessonbank: { cost: { prep: 0.6 } }, weekendoff: { regen: 0.8 }, yearphoto: { start: { kid: 5 } }
  };
  var CMOD = { team: { cost: { all: 0.85 } }, rschool: { rate: { doc: 1.3 } }, head: { rate: { doc: 1.3 } }, mentor: { regen: -0.2 } };
  var FLAGS = { recordHabit: { risk: 0.8 }, nightCalls: { rate: { parent: 1.15 } }, farSchool: { regen: -0.4 }, near: { regen: 0.3 } };

  var cards = D.CARDS.map(function (c) {
    var x = Object.assign({}, c);
    x.fromStage = K.fromYear(ST, c.from || 1);
    if (c.sem) x.sem = c.sem - 1;
    if (CMOD[c.id]) x.mod = CMOD[c.id];
    if (c.needResearch) x.need = function (S) { return S.assign.school === 'research' || !!S.flags.research; };
    if (c.path) x.need = function (S) { return S.path === c.path; };
    if (c.id === 'head') x.need = function (S) { return !!S.flags.head; };
    if (c.id === 'grad') x.untilStage = sidx('y5');
    if (c.id === 'phd') x.need = function (S) { return !!S.flags.gradStart || (S.cnt.master || 0) > 0; };
    return x;
  });

  /* ---------- 갈림길 입장 조건(모자라면 잠김) ---------- */
  function lv(S) { var v = S.res.skill, s = 1; B.stages.forEach(function (x, i) { if (v >= x) s = i + 1; }); return s; }
  var NEED = {
    master: { text: T.skill + ' 4' + T.stage, now: function (S) { return lv(S) + T.stage; }, ok: function (S) { return lv(S) >= 4; } },
    lead: { text: T.promo + ' 125', now: function (S) { return promo(S).total + ''; }, ok: function (S) { return promo(S).total >= 125; } },
    office: { text: (T.staff || '교직원 신뢰') + ' 60', now: function (S) { return Math.round(S.res.staff) + ''; }, ok: function (S) { return S.res.staff >= 60; } },
    write: { text: T.skill + ' 3' + T.stage + ' · 연구 실적', now: function (S) { return lv(S) + T.stage + ' · ' + (S.cnt.res || 0); }, ok: function (S) { return lv(S) >= 3 && (S.cnt.res || 0) > 0; } }
  };
  /* ---------- 갈림길 ---------- */
  var PA = D.PATHS_AT || { stage: 'y15', week: 5 };
  var paths = (D.PATHS || []).map(function (p) {
    var x = Object.assign({}, p);
    x.mod = { gain: p.gain || {}, regen: -(p.cost || 0) * 0.5 };
    x.eff = K.clean(p.eff); x.risk = K.clean(p.risk); delete x.real;
    if (NEED[p.id]) x.need = NEED[p.id];
    x.events = (p.finals || []).map(function (f, i) {
      var e = Object.assign({}, f); e.week = f.week ? K.w0(f.week) : (f.gateCheck ? 9 : 11 + i * 2); return e;
    });
    return x;
  });

  function promo(S) {
    var c = S.cnt, years = S.yearsWorked || 0;
    var career = Math.min(70, 3.5 * years);
    var ys = (S.perfYears || []).slice(-5).sort(function (a, b) { return b - a; }).slice(0, 3);
    var perf = ys.length ? ys.reduce(function (a, b) { return a + b; }, 0) / ys.length : 0;
    var train = Math.min(30, (c.qual ? 9 : 0) + Math.min(18, c.train || 0) + Math.min(3, c.res || 0));
    var bonus = Math.min(10, c.bonus || 0);
    return { career: career, perf: perf, train: train, bonus: bonus, total: Math.round((career + perf + train + bonus) * 10) / 10 };
  }
  function perfGrade(S) { var p = S.perfYears && S.perfYears[S.perfYears.length - 1] || 0; return p >= 88 ? 'S' : p >= 72 ? 'A' : 'B'; }

  var P = {
    id: 'teacher', save: 'jobtycoon.teacher', T: T,
    TITLE: { title: T.title, sub: T.sub, question: T.question },
    CAL: { months: D.MONTHS, wpm: 4, vac: [8, 1], sems: [{ at: 0 }, { at: 24 }] },
    RES: [
      { id: 'hp', name: T.hp, icon: 'hp', max: 100, start: 100, hp: true },
      { id: 'skill', name: T.skill, icon: 'skill', max: 999, start: 0, stages: B.stages },
      { id: 'kid', name: T.kid, icon: 'kid', max: 100, start: 50 },
      { id: 'par', name: T.par, icon: 'par', max: 100, start: 50 },
      { id: 'staff', name: T.staff || '교직원 신뢰', icon: 'team', max: 100, start: 50 }
    ],
    CNT: [
      { id: 'hobong', name: T.hobong, icon: 'growth', start: 9, unit: '호봉' }, { id: 'perf', name: '근무성적', start: 0 },
      { id: 'train', name: '연수', start: 0 }, { id: 'res', name: '연구실적', start: 0 }, { id: 'bonus', name: '가산점', start: 0 },
      { id: 'taught', name: T.taughtSum, start: 0 }
    ],
    STAGES: ST,
    SKIP: function (a, b) { return b.skip || ''; },
    BAL: {
      weekMs: B.weekMs, regen: B.schoolRegen, vacRegen: B.vacRegen, stageRegen: B.stageRegen, taskDue: 6,
      pendingStress: B.pendingStress * 1.2, rates: B.rates, monthBusy: B.monthBusy, overlapFrom: 4, overlapRate: 0.15,
      sickWeeks: 3, sickHp: 50, sickRegen: 12, leaveHp: B.leaveHp, leaveTo: 'year', yearHp: 75, firstBusy: 1.4,
      // 사람 속도(1× 한 주 2.5초)에 맞춘 값: 일은 한 주 0.32개 안팎, 한 주에 하나까지, 마감 지난 일은 처리할 때까지 매주 무겁다
      rateMul: 0.4, rateCap: 0.32, pileAt: 2, overStress: 0, overSteps: [4, 8, 14, 22], autoWait: 3, autoGood: 80, drift: { ids: ['kid', 'par', 'staff'], to: 60, rate: 0.03 },
      missMul: 1.5, cardMul: 0.9, slots: 3, tutFx: { hp: -3, skill: 2 },
      low: [{ res: 'kid', below: B.chaosAt, task: 'guide', add: B.chaosRate }, { res: 'par', below: B.complainAt, task: 'parent', add: B.chaosRate }]
    },
    TASKS: D.TASKS,
    TUTORIAL: D.TUTORIAL.map(function (t) { var x = Object.assign({}, t); x.scene = t.id === 'seat' ? 'desks' : t.id; return x; }),
    CARDS: cards,
    UNLOCK: { cardsFirstSem: false },
    ASSIGN: { groups: [
      { id: 'grade', label: T.grade, opts: D.GRADES, first: 'g4', fromStage: 1, now: T.gradeNow },
      { id: 'duty', label: T.duty, opts: D.DUTIES, first: 'broad', fromStage: 1, now: T.dutyNow,
        cond: function (S) { return !(S.si === 1 && (S.flags.dutyBroad || S.flags.dutyBroadPlus)); } },
      { id: 'school', label: T.schoolNow, opts: D.SCHOOLS, first: 'city', at: ['y5'], now: T.schoolNow, head: T.transferHead, body: T.transferBody }
    ] },
    FLAGS: FLAGS,
    WARN_EVENTS: K.warn(D.WARN_EVENTS, ['grade', 'duty', 'school'], function (w) {
      if (w.flag) return function (S) { return !!S.flags[w.flag]; };
      if (w.path) return function (S) { return S.path === w.path; };
    }),
    DILEMMAS: K.timed(ST, D.DILEMMAS).map(function (d) { if (d.path) d.cond = function (S) { return S.path === d.path; }; return d; }),
    EVENTS: [],
    CROSS: paths.length ? { stage: PA.stage, week: K.w0(PA.week), head: T.crossHead || '', paths: paths } : null,
    KNOWHOW: D.KNOWHOW.map(function (k) { var x = Object.assign({}, k); x.mod = KMOD[k.id] || {}; return x; }).concat([K.slotKnow('plan4', '한 학기 계획표', '학기 카드를 네 장까지 고를 수 있습니다.')]),
    BOOK: D.BOOK,
    hooks: {}
  };

  var H = P.hooks;
  H.start = function (S) { S.perfYears = S.perfYears || []; S.yearsWorked = S.yearsWorked || 0; };
  H.yearOpen = function (S, A) {
    var st = ST[S.si];
    if (S.si > 0) {
      // 해마다 새 학급과 새 학부모를 만납니다. 시작 신뢰는 수업력과 지난 평판에서 나옵니다.
      var L = lv(S), k0 = S.res.kid, p0 = S.res.par;
      S.res.kid = Math.round(A.clamp(40 + 3 * (L - 1) + 0.35 * (k0 - 50), 12, 78));
      S.res.par = Math.round(A.clamp(40 + 2 * (L - 1) + 0.45 * (p0 - 50), 12, 78));
      S.openLines.push([T.kid, S.res.kid + ' · ' + T.newClass], [T.par, S.res.par + ' · ' + T.newParents]);
      if (st.id === 'y5' || st.id === 'y11' || st.id === 'y20' || st.id === 'y30') {
        S.res.staff = Math.round(A.clamp(44 + 2 * L + 0.2 * (S.res.staff - 50), 30, 70));
        S.openLines.push([T.staff || '교직원 신뢰', S.res.staff + ' · ' + T.newSchool]);
      }
      A.news(T.newClass, 'year');
    }
    S.students = B.studentsMin + Math.floor(A.rnd() * (B.studentsMax - B.studentsMin + 1));
    S.perfStart = S.cnt.perf;
    if (S.si === 1 && (S.flags.dutyBroad || S.flags.dutyBroadPlus)) S.assign.duty = 'broad';
    // 갈림길 관문: 길에서 내려오는 경우
    if (S.path === 'office' && sidx(st.id) >= sidx('y25') && !S.flags.inspectorPass) { S.pathMiss = 'office'; S.path = 'stay'; A.news(find(paths, 'stay').name, 'year'); }
    if (S.path === 'master' && S.flags.masterDrop) { S.pathMiss = 'master'; S.path = 'stay'; }
    if (S.path === 'lead' && S.gate === 'miss') { S.pathMiss = 'lead'; S.path = 'stay'; }
  };
  H.tut = function (S, t) { if (t.id === 'prep') S.scene.board = 1; };
  H.task = function (S, t, mode) { if (mode === 'good' && t.k === 'prep') S.scene.board = Math.min(5, (S.scene.board || 0) + 1); };
  H.week = function (S, A) {
    var st = ST[S.si], Q = D.QUAL;
    if (st.year === Q.year && S.w === K.w0(Q.week) && !S.cnt.qual) {
      S.cnt.qual = 1; S.flags.qualSummer = true; A.news(Q.text, 'event'); S.qualReal = Q.real;
    }
    if (S.flags.qualSummer && S.w === 24) { S.flags.qualSummer = false; A.news(Q.doneText, 'good'); }
    if (S.path === 'lead' && st.year >= 20) {
      // 관문 판정은 사건 창에서
    }
  };
  H.vacFactor = function (S) {
    var f = 1;
    if (S.flags.qualSummer) f *= D.QUAL.vacFactor;
    if (S.yr.cards.indexOf('grad') >= 0 || S.yr.cards.indexOf('phd') >= 0) f *= 0.75;
    if (S.yr.cards.indexOf('lecture') >= 0) f *= 0.85;
    return f;
  };
  H.semEnd = function (S, i, A) {
    if (S.cards.indexOf('course') >= 0) { S.cnt.train = (S.cnt.train || 0) + 1.5; S.cnt.bonus = (S.cnt.bonus || 0) + 0.06; }
    if (S.cards.indexOf('circle') >= 0) S.cnt.train = (S.cnt.train || 0) + 0.8;
    if (S.cards.indexOf('grad') >= 0) { S.gradSem = (S.gradSem || 0) + 1; if (S.gradSem === 4) { S.cnt.master = 1; S.cnt.res = (S.cnt.res || 0) + 1.5; A.news('석사 학위를 받았습니다.', 'good'); } }
    if (S.cards.indexOf('phd') >= 0) { S.phdSem = (S.phdSem || 0) + 1; if (S.phdSem === 6) { S.cnt.res = (S.cnt.res || 0) + 3; A.news('박사 학위를 받았습니다.', 'good'); } }
  };
  H.custom = {};
  H.dilemmaDone = function (S, d, a, A) {
    if (d.gateCheck && S.path === 'lead') {
      var g = find(paths, 'lead').gate, t = promo(S).total;
      S.gate = t >= g.pass ? 'pass' : t >= g.late ? 'late' : 'miss';
      S.gateScore = t;
    }
  };
  H.yearClose = function (S, A) {
    var c = S.cnt, rest = S.yr.rest;
    if (!rest) {
      S.yearsWorked++;
      var gained = (c.perf || 0) - (S.perfStart || 0);
      var py = Math.max(50, Math.min(100, 72 + gained * 3 + (S.res.par - 50) * 0.15 + (S.res.kid - 50) * 0.1 - S.yr.miss * 1.5));
      S.perfYears.push(Math.round(py));
      c.taught = (c.taught || 0) + S.students;
      if (S.assign.school === 'rural') c.bonus = (c.bonus || 0) + 0.18;
      if (S.assign.school === 'research' && ST[S.si].year >= 5) c.bonus = Math.min((c.bonus || 0) + 0.216, 10);
      if (S.yr.cards.indexOf('contest') >= 0 && A.rnd() < 0.3 + S.res.skill / 400) { c.res = (c.res || 0) + (A.rnd() < 0.4 ? 1 : 0.5); A.news('연구대회에서 입상했습니다.', 'good'); }
      if (S.yr.cards.indexOf('nat') >= 0 && A.rnd() < 0.25 + S.res.skill / 600) { c.res = (c.res || 0) + 1.5; A.news('전국 연구대회에서 입상했습니다.', 'good'); }
    }
    if (!rest) c.hobong = Math.min(40, (c.hobong || 9) + 1);
  };
  /* 편지 꼬리표: 학급 신뢰 구간 + 문장에 맞는 조건 */
  function tired(S) { return S.yr.col > 0 || S.sickUsed || (S.yr.n && S.yr.hpSum / S.yr.n < 55); }
  function tagOk(t, S) {
    if (/피곤|목소리|쉬세요/.test(t)) return tired(S);
    if (/회의가 많|바쁘셔/.test(t)) return S.si >= sidx('y8') || S.yr.cards.length >= 2;
    if (/교대에 붙|십 년 만에|졸업하고/.test(t)) return ST[S.si].year >= 10;
    if (/인사해 주셔서/.test(t)) return S.res.kid >= 25;
    return true;
  }
  var LET = [];
  ['high', 'mid', 'low'].forEach(function (g) {
    (D.LETTERS[g] || []).forEach(function (t) {
      LET.push({ text: t, ok: function (S) { var k = S.res.kid, band = k >= 65 ? 'high' : k >= 40 ? 'mid' : 'low'; return band === g && tagOk(t, S); } });
    });
  });
  H.letter = function (S, A) { return { head: T.letter, text: K.letter(S, A, LET) }; };
  H.fill = function (t, S) { return String(t).replace('{grade}', perfGrade(S)); };
  H.yearRows = function (S) {
    var p = promo(S);
    return [
      [T.skill, lv(S) + T.stage], [T.taught, S.yr.rest ? '−' : S.students + '명'], [T.hobong, S.cnt.hobong + '호봉'],
      ['근무성적', S.yr.rest ? '−' : perfGrade(S)], [T.promo, p.total + ' / 210']
    ];
  };
  H.yearLine = function (S) {
    var g = find(D.GRADES, S.assign.grade), d = find(D.DUTIES, S.assign.duty);
    return S.yr.rest ? T.restYearMark : [g && g.name, d && d.name].filter(Boolean).join(' · ');
  };
  H.skip = function (S, n, info, lines, habit, A) {
    if (!n) return;
    var c = S.cnt;
    c.hobong = Math.min(40, c.hobong + n);
    var kids = n * 24; c.taught += kids;
    S.yearsWorked += n;
    var last = S.perfYears[S.perfYears.length - 1] || 75;
    for (var i = 0; i < n; i++) S.perfYears.push(Math.round(Math.max(55, Math.min(98, last + (habit.care - 0.6) * 10))));
    c.train = Math.min(18, (c.train || 0) + n * 1.2 * habit.care);
    if (S.flags.head) c.bonus = Math.min(10, (c.bonus || 0) + 0.32 * n);
    if (S.path === 'lead') c.bonus = Math.min(10, (c.bonus || 0) + 0.3 * n);
    lines.push([T.taughtSum, '+' + kids + '명'], [T.hobong, c.hobong + '호봉']);
    if (c.away) { lines.push([T.restYearMark, '1']); c.away = 0; }
    lines.push([T.promo, promo(S).total + ' / 210']);
  };
  function pathEnd(S) {
    var p = S.path && find(paths, S.path); if (!p) return null;
    var key = p.title, text = p.ending;
    if (S.path === 'lead' && S.gate === 'late') { key = 'end_lead_late'; text = p.endingLate || text; }
    if (S.pathMiss) { var m = find(paths, S.pathMiss); key = (m.title || '') + '_miss'; text = m.endingMiss || text; if (!D.TITLES[key]) key = p.title; }
    return { title: D.TITLES[key] || '', text: text };
  }
  H.title = function (S) {
    if (S.rests.length >= 3) return D.TITLES.rest;
    var pe = pathEnd(S); if (pe && pe.title) return pe.title;
    var r = S.res, TT = D.TITLES;
    if (S.rests.length >= 2) return TT.rest;
    if (r.kid >= 70) return TT.kid; if (r.par >= 70) return TT.par; if (r.skill >= 180) return TT.skill;
    if (promo(S).total >= 150) return TT.promo; return TT.even;
  };
  H.ending = function (S) {};
  function endLines(S) {
    var L = [], g = S.hist.filter(function (h) { return h.goal === 'ok'; }).length, n = S.hist.length;
    if (S.res.kid >= 65) L.push(T.endKidHigh); else if (S.res.kid < 35) L.push(T.endKidLow);
    if (S.rests.length === 1) L.push(T.endRest1); else if (S.rests.length >= 2) L.push(T.endRestN.replace('{n}', S.rests.length));
    if (g >= n * 0.7) L.push(T.endGoalsHigh); else if (g < n * 0.35) L.push(T.endGoalsLow);
    return L.slice(0, 2);
  }
  H.endInfo = function (S) {
    var pe = pathEnd(S), p = promo(S);
    return {
      head: T.endHead, text: pe ? pe.text : '', lines: endLines(S),
      rows: [[T.taughtSum, S.cnt.taught + '명'], [T.promo, p.total + ' / 210'], [T.hobong, S.cnt.hobong + '호봉'],
        [T.restYears, S.rests.length + ''], [T.sickCount, S.sickTotal + '번'], [T.knowOwned, S.know.length + '장']]
    };
  };
  H.top = function (S) {
    var t = ['hp', 'skill', 'kid', 'par'];
    t.push(S.si >= sidx('y8') ? 'staff' : 'hobong');
    return t;
  };
  H.growth = function (S) {
    var p = promo(S);
    return [
      [T.promo, p.total + ' / 210'], ['경력', p.career.toFixed(1) + ' / 70'], ['근무성적', p.perf.toFixed(1) + ' / 100'],
      ['연수', p.train.toFixed(1) + ' / 30'], ['가산점', p.bonus.toFixed(2) + ' / 10'],
      [S.cnt.qual ? T.oneGrade : T.twoGrade, ''], [T.taughtSum, S.cnt.taught + '명']
    ];
  };
  H.sceneState = function (S) {
    var sc = S.scene, lv = 1, v = S.res.skill;
    B.stages.forEach(function (x, i) { if (v >= x) lv = i + 1; });
    var y = ST[S.si] ? ST[S.si].year : 1, path = S.path;
    var plate = path === 'lead' ? (y >= 30 ? 'principal' : y >= 20 ? 'vice' : 'head') : path === 'master' && S.flags.masterOK ? 'master' : path === 'office' && S.flags.inspectorPass ? 'office' : S.flags.head ? 'head' : '';
    return { desks: sc.desks || 0, rule: sc.rule || 0, prep: sc.prep || 0, lesson: sc.lesson || 0, board: sc.board || 0, eval: sc.eval || 0,
      guide: sc.guide || 0, parent: sc.parent || 0, neis: sc.neis || 0, stage: lv, art: Math.max(0, Math.min(9, Math.floor((S.res.kid - 30) / 7))),
      // 중견 이후 교실 물건(teacher/scene.js 가 그림)
      year: y,
      frames: Math.min(6, Math.floor((S.yearsWorked || 0) / 5)),
      award: Math.min(4, Math.floor((S.cnt.res || 0) * 2)),
      smartboard: y >= 11 ? 1 : 0,
      shelf2: (S.cnt.master || S.flags.gradStart || S.flags.book || path === 'write') ? 1 : 0,
      nameplate: plate,
      anthology: path === 'stay' ? Math.min(4, Math.max(1, Math.floor((y - 15) / 4) + 1)) : 0,
      letterbox: y >= 20 ? 1 : 0,
      files: (S.flags.head || path === 'lead' || path === 'office') ? Math.min(3, 1 + Math.floor(Math.max(0, y - 8) / 8)) : 0 };
  };
  /* 해마다 하나씩, 숫자로 확인되는 목표 */
  function gl(text, cur, target) { return { text: text, cur: cur, target: target }; }
  function good(S) { return S.yr.good; }
  /* 신뢰가 바닥에 닿으면 오는 면담(한 해 한 번씩) */
  P.LOW = [
    { res: 'kid', below: 20, tag: T.kid, title: '아이들과 멀어진 교실',
      text: '요즘 아이들이 먼저 말을 걸지 않습니다. 쉬는 시간에도 교실이 조용합니다. 학년 부장님이 한번 이야기해 보자고 합니다.',
      choices: [{ label: '방과 후에 아이들과 한 명씩 이야기를 나눈다', fx: { hp: -8, kid: 18 } }, { label: '이번 주에 학급 놀이 시간을 하루 만든다', fx: { hp: -4, kid: 10 } }] },
    { res: 'par', below: 20, tag: T.par, title: '학부모 상담을 따로 잡자는 연락',
      text: '교감 선생님이 학부모 민원이 이어진다고 알려 주셨습니다. 상담 주간을 따로 잡아 보자고 하십니다.',
      choices: [{ label: '저녁 상담 주간을 연다', fx: { hp: -8, par: 18 } }, { label: '알림장에 한 주 소식을 꼬박꼬박 적는다', fx: { hp: -3, par: 9 } }] }
  ];
  P.GOALS = {
    y1: gl(T.kid + ' 58', function (S) { return S.res.kid; }, 58),
    y2: gl(T.par + ' 60', function (S) { return S.res.par; }, 60),
    y3: gl(T.goalGood.replace('{n}', 10), good, 10),
    y4: gl(T.par + ' 62', function (S) { return S.res.par; }, 62),
    y5: gl(T.kid + ' 70', function (S) { return S.res.kid; }, 70),
    y8: gl((T.staff || '교직원 신뢰') + ' 70', function (S) { return S.res.staff; }, 70),
    y11: gl(T.skill + ' 4' + T.stage, lv, 4),
    y15: gl(T.par + ' 64', function (S) { return S.res.par; }, 64),
    y20: gl(T.goalGood.replace('{n}', 11), good, 11),
    y25: gl(T.par + ' 72', function (S) { return S.res.par; }, 72),
    y30: gl(T.kid + ' 72', function (S) { return S.res.kid; }, 72),
    last: gl(T.skill + ' 6' + T.stage, lv, 6)
  };
  P.yearTitle = function (st) { return st.year + T.year; };
  P.yearLabel = function (y) { return y + T.year; };
  P.promo = promo;
  P.populate = function (S, fresh) { return { kids: S.scene.desks ? 12 : 0, entering: fresh ? 12 : 0, tx: 12, ty: 66 }; };
  P.SPOT = { doc: 'deskSpot', neis: 'deskSpot', eval: 'deskSpot', prep: 'deskSpot', parent: 'tableSpot', guide: 'boardSpot', lesson: 'boardSpot', rule: 'boardSpot', seat: 'boardSpot' };

  // 4차: 지갑·가게·사람·주말·행사 날·사진첩(내용은 TEACHER_MORE, 없으면 꺼짐)
  P.MORE = root.TEACHER_MORE || null;
  H.dayOk = function (S, d) { return d.dress !== 'grad' || S.assign.grade === 'g6'; }; // 졸업식은 6학년 담임인 해에만
  root.TEACHER_PACK = P;
  if (isNode) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
