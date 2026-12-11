/* 첫 출강 묶음: lecturer/data.js 의 문구를 엔진 모양(engine/PACK.md)으로 엮는다. 문구는 data.js·more.js 에만 있다.
   이 모드만의 것: 통장(S.coin)이 핵심 자원. 달마다 강사료가 들어오고(성수기 많음, 비수기 거의 없음) 3.3%가 떼이고 고정 지출이 나간다. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var D = root.LECTURER_DATA || (isNode && require('./data.js'));
  var ENV = (isNode && process.env) || {};
  /* 통장 손잡이: 강사료와 고정 지출에 곱하는 값(시험용 LEC_PAY·LEC_FIX 로 바꿔 본다) */
  var PAYK = +ENV.LEC_PAY || 1, PAYK2 = +ENV.LEC_PAY2 || 1, FIXK = +ENV.LEC_FIX || 1, TASKCOIN = ENV.LEC_TC === undefined ? 1 : +ENV.LEC_TC, SKIPK = ENV.LEC_SK === undefined ? 0.5 : +ENV.LEC_SK;
  var K = root.PACKKIT || (isNode && require('../engine/packkit.js'));
  var T = Object.assign({}, K.T, D.T, {
    goalGood: '제대로 마친 일 {n}건',
    leaveNote: '이번 학기 남은 일감을 내려놓고 체력을 채워 다음 학기에 돌아옵니다. 그동안 강사료는 없고 고정 지출은 나갑니다.',
    keepReq: '담당자들과 이어 가는 사이', keepStu: '수강생들 사이의 평판',
    endRest1: '한 학기는 일감을 내려놓고 몸을 돌봤습니다.', endRestN: '일감을 {n}번 내려놓아 가며 여기까지 왔습니다.',
    endGoalsHigh: '해마다 세운 목표를 거의 다 이루었습니다.', endGoalsLow: '해마다 세운 목표는 자주 다음 해로 밀렸습니다.',
    endCoinHigh: '비수기에도 통장이 바닥난 적이 드물었습니다.', endCoinLow: '비수기마다 통장 잔액을 세며 겨울을 났습니다.',
    shopOff: '비수기까지 {n}달 · 달마다 고정 지출 {f}만 원', shopOffNow: '지금 비수기 · 달마다 고정 지출 {f}만 원',
    venueNew: '새로 출강할 곳이 생겼습니다', minusYears: '통장이 바닥난 해'
  }), B = Object.assign({}, D.BAL), ST = D.STAGES, PAY = D.PAY;
  function lv(S) { var v = S.res.skill, s = 1; B.stages.forEach(function (x, i) { if (v >= x) s = i + 1; }); return s; }
  function find(a, id) { for (var i = 0; a && i < a.length; i++) if (a[i].id === id) return a[i]; return null; }
  function r1(v) { return Math.round(v * 10) / 10; }

  var cards = D.CARDS.map(function (c) { var x = Object.assign({}, c); x.fromStage = K.fromYear(ST, c.from || 1); return x; });
  var NEED_NOW = {
    skillStage: function (S) { return lv(S) + T.stage; }, req: function (S) { return Math.round(S.res.req) + ''; },
    stu: function (S) { return Math.round(S.res.stu) + ''; }, coin: function (S) { return Math.round(S.coin || 0) + T.bankUnit; },
    venues: function (S) { return (S.cnt.venues || 0) + '곳'; }
  };
  var NEED_OK = {
    skillStage: function (S, v) { return lv(S) >= v; }, req: function (S, v) { return S.res.req >= v; }, stu: function (S, v) { return S.res.stu >= v; },
    coin: function (S, v) { return (S.coin || 0) >= v; }, venues: function (S, v) { return (S.cnt.venues || 0) >= v; }
  };
  function need(n) {
    if (!n) return null;
    var keys = Object.keys(n).filter(function (k) { return NEED_OK[k]; });
    return { text: n.text, now: function (S) { return keys.map(function (k) { return NEED_NOW[k](S); }).join(' · '); },
      ok: function (S) { return keys.every(function (k) { return NEED_OK[k](S, n[k]); }); } };
  }
  var TASK_KEYS = Object.keys(D.TASKS);
  var paths = D.FORK.paths.map(function (p) {
    var x = Object.assign({}, p), m = p.mod || {}, mod = { rate: {}, gainMul: {}, gain: m.gain || {} };
    if (m.skillRate) mod.gainMul.skill = m.skillRate;
    if (m.stuRate) mod.gainMul.stu = m.stuRate;
    if (m.reqRate) mod.gainMul.req = m.reqRate;
    TASK_KEYS.forEach(function (k) { if (m[k]) mod.rate[k] = m[k]; });
    x.mod = mod; x.payMul = m.payMul || 1;
    x.eff = K.clean(p.eff); x.risk = K.clean(p.risk); x.gainText = K.clean(p.gain); delete x.gain; delete x.real;
    x.need = need(p.need);
    x.events = K.timed(ST, p.events).map(function (e) { e.title = e.title || p.name; return e; });
    return x;
  });
  function stageYear(S) { return ST[S.si].year; }
  function optMod(o) { return { rate: o.mod || {}, gain: o.gainMod || {} }; }

  var P = {
    id: 'lecturer', save: 'jobtycoon.lecturer', T: Object.assign({}, T, { yearFmt: function (st) { return st.year + T.year; } }),
    TITLE: { title: T.title, sub: T.sub, question: T.question },
    CAL: { months: D.MONTHS, wpm: B.weeksPerMonth || 4, vac: D.SEASON.vac, sems: [{ at: 0 }, { at: 24 }] },
    RES: [
      { id: 'hp', name: T.hp, icon: 'hp', max: 100, start: 100, hp: true },
      { id: 'skill', name: T.skill, icon: 'skill', max: 999, start: 0, stages: B.stages },
      { id: 'req', name: T.req, icon: 'doc', max: 100, start: 50, carry: { base: B.reqBase, k: 1 - B.reqCarry } },
      { id: 'stu', name: T.stu, icon: 'kid', max: 100, start: 50, carry: { base: B.stuBase, k: 1 - B.stuCarry } }
    ],
    CNT: [{ id: 'classes', name: T.classes, icon: 'check', start: 0, unit: '회' }, { id: 'venues', name: T.venues, icon: 'flag', start: 1, unit: '곳' }],
    STAGES: ST,
    SKIP: function (a, b) { var s = D.SKIPS.filter(function (x) { return x.from === a.year && x.to === b.year; })[0]; return s ? s.text : ''; },
    BAL: {
      weekMs: B.weekMs, regen: B.regen, vacRegen: B.vacRegen, stageRegen: B.stageRegen, taskDue: 6,
      pendingStress: B.pendingStress * 1.5, rates: (function () { var r = {}; Object.keys(B.rates).forEach(function (k) { r[k] = B.rates[k] * 0.8; }); return r; })(), monthBusy: B.monthBusy,
      overlapFrom: 4, overlapRate: 0.15,
      sickWeeks: D.COLLAPSE.sickWeeks || 3, sickHp: B.sickHp, sickRegen: 14, sickCoin: D.COLLAPSE.sickCoin, leaveHp: B.leaveHp, leaveTo: 'sem', yearHp: 75, firstBusy: 1.4,
      rateMul: 0.45, rateCap: 0.3, pileAt: 2, overStress: 0, overSteps: [3, 7, 13, 21], autoWait: 1, autoGood: 70, drift: { ids: ['req', 'stu'], to: 60, rate: 0.03 },
      missMul: 1.5, cardMul: 1.05, slots: 3, tutFx: { hp: -3, skill: 2 },
      low: [{ res: 'req', below: B.lowReqAt, task: 'contact', add: B.lowReqRate }, { res: 'stu', below: B.lowStuAt, task: 'ask', add: B.lowReqRate }]
    },
    TASKS: (function () { // 할 일이 주는 돈은 TASKCOIN 배
      var t = JSON.parse(JSON.stringify(D.TASKS));
      Object.keys(t).forEach(function (k) { ['good', 'miss'].forEach(function (m) { if (t[k][m] && t[k][m].coin) t[k][m].coin = r1(t[k][m].coin * TASKCOIN); }); });
      return t;
    })(),
    TUTORIAL: D.TUTORIAL,
    CARDS: cards,
    UNLOCK: { cardsFirstSem: false },
    ASSIGN: { groups: [
      { id: 'role', label: T.role, opts: D.ROLES.map(function (o) { var x = Object.assign({}, o); x.mod = optMod(o); return x; }), first: D.ASSIGN_META.role.first, fromStage: K.fromYear(ST, D.ASSIGN_META.role.from), now: T.roleNow },
      { id: 'pay', label: T.payLabel, opts: D.PAYMODES.map(function (o) { var x = Object.assign({}, o); x.mod = optMod(o); return x; }), first: D.ASSIGN_META.pay.first, fromStage: K.fromYear(ST, D.ASSIGN_META.pay.from), now: T.payNow }
    ] },
    FLAGS: D.FLAGS,
    WARN_EVENTS: K.warn(D.WARN_EVENTS, ['role', 'pay']),
    DILEMMAS: K.timed(ST, D.DILEMMAS),
    EVENTS: K.timed(ST, D.EVENTS),
    CROSS: { stage: K.stageByYear(ST, D.FORK.year), week: 4, head: T.forkHead, body: T.forkBody, paths: paths },
    KNOWHOW: D.KNOWHOW.map(function (k) { return Object.assign({}, k); }).concat([K.slotKnow('plan4', '학기 계획표', '학기 카드를 네 가지까지 고를 수 있습니다.')]),
    BOOK: D.BOOK,
    LOW: D.LOW,
    coinMain: true, // 위 띠에 통장을 늘 보인다(휴대폰 포함)
    hooks: {}
  };

  /* ---------- 통장 ---------- */
  function stageKey(tab, S) { var id = ST[S.si].id; if (tab[id] !== undefined) return tab[id]; var best = null; ST.forEach(function (st, i) { if (i <= S.si && tab[st.id] !== undefined) best = tab[st.id]; }); return best || 0; }
  function payMul(S) {
    var r = find(D.ROLES, S.assign.role), pm = find(D.PAYMODES, S.assign.pay), p = S.path && find(paths, S.path);
    var tm = PAY.trustMul || [1, 1], t = Math.max(0, Math.min(1, (S.res.req || 0) / 100));
    return (r ? r.payMul * (1 - (r.fee || 0)) : 1) * (pm ? pm.payMul : 1) * (p ? p.payMul : 1) * (tm[0] + (tm[1] - tm[0]) * t);
  }
  /* 한 달 몫: 강사료(달 비율 × 대표 해 기준 × 짜임) − 3.3% − 고정 지출. 쉬는 학기(rest)면 강사료 없음. */
  function monthPay(S, m, noWork) {
    var gross = noWork ? 0 : r1(stageKey(PAY.base, S) * (S.si < 3 ? PAYK : PAYK2) * (PAY.months[m] || 0) * payMul(S));
    var net = r1(gross * (1 - PAY.tax)), fixed = r1(stageKey(PAY.fixed, S) * FIXK);
    return { gross: gross, net: net, fixed: fixed };
  }
  /* 강사료는 한 달 뒤에 들어온다(이번 달 일한 몫은 S.owed 에 두었다가 다음 달 말에). 고정 지출은 그달에 나간다. */
  function payday(S, A, m, noWork, quiet) {
    var now = monthPay(S, m, noWork), o = S.owed || { m: 0, gross: 0 };
    var gross = o.gross, net = r1(gross * (1 - PAY.tax)), fixed = now.fixed;
    S.owed = { m: m, gross: now.gross };
    A.fx({ coin: r1(net - fixed) });
    S.yr.in = r1((S.yr.in || 0) + net); S.yr.out = r1((S.yr.out || 0) + fixed);
    if (S.coin < S.yr.minCoin || S.yr.minCoin === undefined) S.yr.minCoin = S.coin;
    if (!quiet) {
      S.coinPops = [net, -fixed];
      if (net < fixed * 0.5) A.news(T.bankLowLine, 'warn');
      else A.news(T.bankLine.replace('{m}', o.m).replace('{gross}', gross).replace('{net}', net).replace('{fixed}', fixed), 'info');
    }
  }
  P.fixedNow = function (S) { return r1(stageKey(PAY.fixed, S) * FIXK); }; // 달마다 나가는 돈(시험기가 남겨 둘 몫을 셈)
  function isOff(m) { return D.SEASON.off.indexOf(m) >= 0; }

  P.DILEMMAS.forEach(function (d) { if (d.cond === undefined) delete d.cond; });
  var H = P.hooks;
  H.start = function (S) { S.coin = PAY.start || 0; S.cnt.venues = 1; };
  H.yearOpen = function (S) {
    S.yr.in = 0; S.yr.out = 0; S.yr.minCoin = S.coin; S.yrClasses = 0;
    if (S.si > 0) S.openLines.push([T.req, Math.round(S.res.req) + ' · ' + T.keepReq], [T.stu, Math.round(S.res.stu) + ' · ' + T.keepStu]);
  };
  H.tut = function (S, t, A) {
    if (t.id === 'teach') { S.cnt.classes++; S.yrClasses = (S.yrClasses || 0) + 1; }
    if (S.tut >= P.TUTORIAL.length && D.TUTORIAL_DONE) A.news(D.TUTORIAL_DONE, 'good');
  };
  /* 달마다: 마지막 주가 지나면 그달 강사료와 고정 지출. 쉬는 주에도 돈은 드나든다. */
  H.everyWeek = function (S, A) {
    if (S.w % P.CAL.wpm !== P.CAL.wpm - 1) return;
    payday(S, A, A.month(), S.yr.rest === 'sem' || S.yr.rest === true);
  };
  /* 일감을 내려놓은 동안 지나간 달: 강사료 없이 고정 지출만 */
  H.leaveWeeks = function (S, from, to, A) {
    for (var w = from; w < to; w++) if (w % P.CAL.wpm === P.CAL.wpm - 1) payday(S, A, D.MONTHS[Math.floor(w / P.CAL.wpm)], true, true);
  };
  H.task = function (S, t, mode, A) {
    if (t.k === 'prep' && mode === 'good') { S.cnt.classes++; S.yrClasses = (S.yrClasses || 0) + 1; }
    // 제안서를 제대로 내면 새로 출강할 곳이 생길 수 있다
    if (t.k === 'pitch' && mode === 'good' && A.rnd() < 0.35) { S.cnt.venues++; A.news(T.venueNew, 'good'); }
  };
  H.afterFx = function (S) { if (S.yr && S.coin < (S.yr.minCoin === undefined ? 1e9 : S.yr.minCoin)) S.yr.minCoin = S.coin; };
  // 짜임이 출강하는 곳 수를 정한다(이미 더 많이 다녀 봤으면 그대로)
  H.week = function (S) { var r = find(D.ROLES, S.assign.role); if (r && S.si > 0 && (S.cnt.venues || 0) < r.venues) S.cnt.venues = r.venues; };
  H.yearClose = function (S, A) {
    if (S.yr.rest === true) return;
    var r = B.classesPerYear, l = A.level(), add = Math.round(r[0] + (r[1] - r[0]) * Math.min(1, (l - 1) / 5));
    if (S.yr.rest === 'sem') add = Math.round(add / 2);
    S.cnt.classes += add; S.yrClasses = (S.yrClasses || 0) + add;
    if (S.yr.minus || S.yr.minCoin < 0) S.minusYears = (S.minusYears || 0) + 1;
  };
  H.skip = function (S, n, info, lines, habit, A) {
    var s = D.SKIPS.filter(function (x) { return x.from === info.from.year && x.to === info.to.year; })[0];
    if (!s) return;
    S.cnt.classes += s.classes || 0;
    var sc = s.fx && s.fx.coin ? Math.round(s.fx.coin * SKIPK) : 0; S.coin = r1(S.coin + sc);
    if (s.fx && s.fx.skill) S.res.skill += Math.round(s.fx.skill * (0.3 + (habit.care || 0.5) * 0.9));
    lines.push([T.classesSum, '+' + (s.classes || 0) + '회'], [T.bank, (sc ? '+' + sc : '0') + T.bankUnit]);
  };

  /* ---------- 편지 ---------- */
  function tired(S) { return S.yr.col > 0 || S.sickUsed || (S.yr.n && S.yr.hpSum / S.yr.n < 55); }
  var LET = [];
  Object.keys(D.LETTERS).forEach(function (grp) {
    var g = D.LETTERS[grp];
    if (Array.isArray(g)) { g.forEach(function (t) { LET.push({ text: t, ok: function (S) { return grp === 'tired' ? tired(S) : grp === 'money' ? (S.coin || 0) < 20 : true; } }); }); return; }
    ['high', 'mid', 'low'].forEach(function (band) {
      (g[band] || []).forEach(function (t) {
        LET.push({ text: t, ok: function (S) {
          var v = grp === 'stu' ? S.res.stu : S.res.req, b = v >= 62 ? 'high' : v >= 40 ? 'mid' : 'low';
          return b === band;
        } });
      });
    });
  });
  var TAGS = D.LETTER_TAGS || {};
  Object.keys(TAGS).forEach(function (tag) {
    (TAGS[tag] || []).forEach(function (t) {
      LET.push({ text: t, ok: function (S) {
        if (tag === 'tired') return tired(S);
        if (tag === 'poor') return (S.yr.minCoin || 0) < 10;
        if (tag === 'late') return stageYear(S) >= 10;
        if (tag === 'many') return (S.cnt.venues || 0) >= 3;
        return true;
      } });
    });
  });
  H.letter = function (S, A) { return { head: T.letter, text: K.letter(S, A, LET) }; };
  H.yearRows = function (S) {
    return [[T.skill, lv(S) + T.stage], [T.classesYear, (S.yr.rest === true ? 0 : S.yrClasses || 0) + '회'], [T.yearIn, r1(S.yr.in || 0) + T.bankUnit], [T.yearOut, r1(S.yr.out || 0) + T.bankUnit], [T.yearBank, r1(S.coin) + T.bankUnit], [T.venues, (S.cnt.venues || 1) + '곳']];
  };
  H.yearLine = function (S) {
    var r = find(D.ROLES, S.assign.role), p = find(D.PAYMODES, S.assign.pay);
    return S.yr.rest === true ? T.restYearMark : [r && S.si > 0 && r.name, p && S.si > 1 && p.name].filter(Boolean).join(' · ') || ST[S.si].name;
  };
  function pathEnd(S) { var p = S.path && find(paths, S.path); return p ? { title: D.TITLES[p.id] || '', text: p.ending } : null; }
  H.title = function (S) {
    var TT = D.TITLES;
    if (S.rests.length >= 3) return TT.rest;
    var pe = pathEnd(S); if (pe && pe.title) return pe.title;
    if (S.rests.length >= 2) return TT.rest; if (S.res.stu >= 70) return TT.stu; if (S.res.req >= 70) return TT.req; if (!S.minusYears && S.coin >= 100) return TT.coin; if (S.res.skill >= 300) return TT.skill; return TT.even;
  };
  H.endInfo = function (S) {
    var pe = pathEnd(S), L = [], g = S.hist.filter(function (h) { return h.goal === 'ok'; }).length, n = S.hist.length;
    if (!S.minusYears) L.push(T.endCoinHigh); else if (S.minusYears >= 3) L.push(T.endCoinLow);
    if (S.rests.length === 1) L.push(T.endRest1); else if (S.rests.length >= 2) L.push(T.endRestN.replace('{n}', S.rests.length));
    if (g >= n * 0.7) L.push(T.endGoalsHigh); else if (g < n * 0.35) L.push(T.endGoalsLow);
    return { head: T.endHead, text: pe ? pe.text : '', lines: L.slice(0, 2),
      rows: [[T.classesSum, S.cnt.classes + '회'], [T.venues, (S.cnt.venues || 1) + '곳'], [T.bank, r1(S.coin) + T.bankUnit], [T.minusYears, (S.minusYears || 0) + '번'], [T.restYears, S.rests.length + ''], [T.knowOwned, S.know.length + '장']] };
  };
  H.top = function () { return ['hp', 'skill', 'req', 'stu']; };
  H.growth = function (S) { return [[T.classesSum, S.cnt.classes + '회'], [T.venues, (S.cnt.venues || 1) + '곳'], [T.bank, r1(S.coin) + T.bankUnit], [T.minusYears, (S.minusYears || 0) + '번']]; };
  /* 가게 창의 한 줄: 비수기까지 몇 달, 고정 지출 */
  H.shopNote = function (S, A) {
    var w = Math.min(S.w, P.CAL.months.length * P.CAL.wpm - 1), mi = Math.floor(w / P.CAL.wpm), f = Math.round(stageKey(PAY.fixed, S) * FIXK);
    if (isOff(D.MONTHS[mi])) return T.shopOffNow.replace('{f}', f);
    for (var k = 1; k < 12; k++) if (isOff(D.MONTHS[(mi + k) % 12])) return T.shopOff.replace('{n}', k).replace('{f}', f);
    return '';
  };
  H.sceneState = function (S) {
    var sc = Object.assign({}, S.scene), y = stageYear(S);
    sc.stage = S.si; // 장면: 0~2 원룸, 3~5 공유 사무실, 6~ 교육 스튜디오
    sc.crowd = S.path === 'train' || S.path === 'firm' || (S.assign || {}).role === 'agency' ? 'adults' : 'kids'; // 어른 연수인지 아이들 반인지
    sc.year = y; sc.level = lv(S); sc.venues = S.cnt.venues || 1; sc.classes = S.cnt.classes;
    D.SCENE.forEach(function (o) {
      var w = o.when; if (!w) return;
      if ((w.task && (S.fired || {})['done:' + w.task]) || (w.venues && (S.cnt.venues || 0) >= w.venues) || (w.classes && S.cnt.classes >= w.classes) ||
        (w.year && y >= w.year) || (w.card && (S.cards || []).indexOf(w.card) >= 0) || (w.flag && (S.flags || {})[w.flag])) sc[o.id] = 1;
    });
    if (S.path) sc.path = S.path;
    return sc;
  };
  H.afterTask = null;
  var taskHook = H.task;
  H.task = function (S, t, mode, A) { S.fired['done:' + t.k] = 1; taskHook(S, t, mode, A); };

  /* ---------- 올해 목표 ---------- */
  function goalFrom(g) {
    var cur;
    if (g.kind === 'res') cur = function (S) { return S.res[g.id]; };
    else if (g.kind === 'stage') cur = lv;
    else if (g.kind === 'coin') cur = function (S) { return S.coin || 0; };
    else if (g.kind === 'good') cur = function (S) { return S.yr.good; };
    else if (g.kind === 'cnt') cur = function (S) { return S.cnt[g.id] || 0; };
    else cur = function () { return 0; };
    return { text: g.text, cur: cur, target: g.target, atEnd: g.kind === 'coin' };
  }
  /* 시험기로 맞춘 목표 수치(문구의 숫자도 함께 바꿈). 평범하게 하면 열에 일곱여덟 번 이루는 높이 */
  var GOAL_FIX = (function () { try { return JSON.parse(ENV.LEC_GOALS || 'null'); } catch (e) { return null; } })() || { y1: 62, y3: 75, y4: 12, y7: 72, y10: 100, y20: 82 };
  P.GOALS = {}; Object.keys(D.GOALS).forEach(function (k) {
    var g = Object.assign({}, D.GOALS[k]), t = GOAL_FIX[k];
    if (t !== undefined && t !== g.target) { g.text = g.text.replace(String(g.target), String(t)); g.target = t; }
    P.GOALS[k] = goalFrom(g);
  });
  P.yearTitle = function (st) { return st.year + T.year; };
  P.yearLabel = function (y) { return y + T.year; };
  /* 할 일마다 주인공이 걸어갈 자리(교구 챙기기는 집 상자 → 길 → 교실 문) */
  P.SPOT = { prep: 'home_desk', gear: ['home_box', 'road', 'class_door'], contact: 'home_desk', ask: 'class_side', bill: 'home_print', pitch: 'home_desk',
    notice: 'home_desk', apply: 'home_print', interview: ['road', 'class_door'], plan: 'home_desk', pack: ['home_box', 'road', 'class_door'], teach: 'class_front', renew: 'class_side' };

  // 4차: 지갑(=통장)·가게·사람·주말·행사 날·사진첩(내용은 LECTURER_MORE, 없으면 꺼짐). 사람 역할은 장면 역할 이름으로 맞춘다.
  var ROLE = { manager: 'manager', peer: 'mate', agency: 'senior', learner: 'student' };
  var MO = root.LECTURER_MORE || (isNode && (function () { try { return require('./more.js'); } catch (e) { return null; } })()) || null;
  if (MO && MO.PEOPLE) MO = Object.assign({}, MO, { PEOPLE: MO.PEOPLE.map(function (p) { return Object.assign({}, p, { role: ROLE[p.role] || p.role }); }) });
  P.MORE = MO;
  root.LECTURER_PACK = P;
  if (isNode) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
