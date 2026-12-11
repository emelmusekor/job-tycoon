/* 첫 투고 묶음: researcher/data.js 의 문구를 엔진 모양(engine/PACK.md)으로 엮는다. 문구는 data.js 에만 있다. */
(function (root) {
  'use strict';
  var isNode = typeof module !== 'undefined' && module.exports;
  var D = root.FP_RESEARCHER || (isNode && require('./data.js'));
  var K = root.PACKKIT || (isNode && require('../engine/packkit.js'));
  var T = Object.assign({}, K.T, D.T, {
    semBody: '고른 만큼 이번 학기 주마다 체력이 더 듭니다. 세 장까지 고를 수 있습니다.',
    sick: '3주 쉬기', sickCount: '3주 쉼', skipGo: '다음 해로', sickNote: '본업과 수업을 3주 내려놓고 체력 50으로 돌아옵니다. 그사이 마감이 지난 일은 신뢰를 깎습니다. 한 해에 한 번만 쓸 수 있습니다.',
    leaveNote: '한 학기를 쉬고 체력을 채워 돌아옵니다. 올해 목표와 그 학기 진도가 멈춥니다.',
    leaveAfter: '한 학기 연구를 내려놓는다', leaveAfterNote: '한 학기 동안 연구를 쉬고 본업만 합니다. 올해 목표와 그 학기 진도가 멈춥니다.',
    goalSubmit: '원고 한 편 투고', goalPub: '논문 한 편 게재', pubUp: '게재 논문이 늘어 연구력이 크게 올랐습니다',
    keepAdv: '지도교수와 이어 가는 관계', keepJob: '같은 직장에서 이어 가는 평판',
    endJobHigh: '직장 사람들은 마지막까지 연구하는 동료로 기억했습니다.', endJobLow: '직장에서는 연구 때문에 자리를 자주 비운 사람으로 남았습니다.',
    endRest1: '한 학기는 연구를 내려놓고 쉬어 갔습니다.', endRestN: '학기를 {n}번 쉬어 가며 여기까지 왔습니다.',
    endGoalsHigh: '해마다 세운 목표를 거의 다 이루었습니다.', endGoalsLow: '해마다 세운 목표는 자주 다음 해로 밀렸습니다.'
  }), B = D.BAL;
  function find(a, id) { for (var i = 0; i < a.length; i++) if (a[i].id === id) return a[i]; return null; }

  /* 대표 해의 해 번호(세월 화면에서 건너뛴 해 수를 세는 데만 씀) */
  var YEARS = { m1: 1, m2: 2, d1: 3, d2: 4, comp: 5, thesis: 6, a1: 7, a3: 9, a5: 11, a10: 16 };
  var SHORT = { m1: '석사 1', m2: '석사 2', d1: '박사 1', d2: '박사 2', comp: '수료', thesis: '학위', a1: '+1', a3: '+3', a5: '+5', a10: '+10' };
  var ST = D.STAGES.map(function (s) { var x = Object.assign({}, s); x.year = YEARS[s.id] || 0; x.short = SHORT[s.id]; return x; });

  var STG = [0, 40, 110, 220, 370, 560];
  function lv(S) { var v = S.res.rs, s = 1; STG.forEach(function (x, i) { if (v >= x) s = i + 1; }); return s; }
  function grad(S) { return S.si >= K.stageIndex(ST, 'a1'); }
  var KMOD = {
    zotero: { cost: { reply: 0.7 } }, abstract5: { cost: { abstract: 0.7 } }, oneliner: { gain: { rs: 0.2 } },
    early: { dueTask: { mail: 1 } }, clockout: { regen: 0.6 }, pilot: { risk: 0.75 }, logbook: { rate: { survey: 0.85 } },
    vacplan: { vacRegen: 3 }, peer: { judge: 0.08 }, bossbrief: { cost: { report: 0.85 } }, template: { dueTask: { reply: 1 } },
    walk: { regen: 0.4, gain: { job: 0.05 } }
  };
  var CMOD = { group: { cost: { all: 0.85 } }, class: { rate: { seminar: 1.4 } }, conf: { rate: { abstract: 2.2 } }, reviewer: {}, teach: { rate: { mail: 1.2 } } };
  var FLAGS = { weakJournal: { rate: { reply: 1.2 } }, dataFlag: { rate: { survey: 1.2 } }, graduated: { rate: { mail: 0 } } };

  var WALL = { _m: null, master: function () {
    if (this._m) return this._m;
    var C = PAL.C;
    this._m = ISO.wallItem('w_master', 'L', 58, 46, 14, 11, ISO.framedFn(function (u, v, w, h) {
      if (v === h - 2 && u > 2 && u < w - 3) return C.slate3; if (v === 3 && u > 1 && u < w - 2) return C.slate4;
      if (u === w - 3 && v === 1) return C.red1; return C.cream; }, C.wood1, null));
    return this._m;
  } };
  var cards = D.CARDS.map(function (c) {
    var x = Object.assign({}, c);
    x.fromStage = (c.from || 1) - 1;
    if (c.sem) x.sem = c.sem - 1;
    if (c.course) x.untilStage = K.stageIndex(ST, 'd2');
    if (CMOD[c.id]) x.mod = CMOD[c.id];
    return x;
  });
  var NEED = {
    lecture: { text: T.pub + ' 2편', now: function (S) { return S.cnt.pub + '편'; }, ok: function (S) { return S.cnt.pub >= 2; } },
    tenure: { text: T.pub + ' 5편', now: function (S) { return S.cnt.pub + '편'; }, ok: function (S) { return S.cnt.pub >= 5; } },
    institute: { text: T.rs + ' 4' + (T.stage || '단계'), now: function (S) { return lv(S) + (T.stage || '단계'); }, ok: function (S) { return lv(S) >= 4; } }
  };
  var CR = D.CROSSROAD;
  var paths = CR.paths.map(function (p) {
    var x = Object.assign({}, p);
    x.mod = { gain: p.gain || {}, regen: -(p.cost || 0) * 0.5 };
    x.eff = K.clean(p.eff); x.risk = K.clean(p.risk); delete x.real;
    if (NEED[p.id]) x.need = NEED[p.id];
    x.events = (p.finals || []).map(function (f, i) { var e = Object.assign({}, f); e.stage = 'a10'; e.week = 12 + i * 20; e.title = e.title || p.name; return e; });
    return x;
  });
  function plan(id) { var o = find(D.PLANS, id); return o; }

  var P = {
    id: 'researcher', save: 'jobtycoon.researcher', T: T,
    TITLE: { title: T.title, sub: T.sub, question: T.question },
    CAL: { months: D.MONTHS, wpm: 4, vac: [8, 1], sems: [{ at: 0 }, { at: 24 }] },
    RES: [
      { id: 'hp', name: T.hp, icon: 'hp', max: 100, start: 100, hp: true },
      { id: 'rs', name: T.rs, icon: 'skill', max: 999, start: 0, stages: STG },
      { id: 'job', name: T.job, icon: 'doc', max: 100, start: 55 },
      { id: 'adv', name: T.adv, icon: 'par', max: 100, start: 50 }
    ],
    CNT: [{ id: 'pub', name: T.pub, icon: 'book', start: 0, unit: '편' }, { id: 'ms', name: '', start: 0 }, { id: 'degree', name: T.degree, start: 1 }],
    STAGES: ST,
    SKIP: function (a, b) { return D.YEARSKIP[a.id + '_' + b.id] || ''; },
    BAL: {
      weekMs: B.weekMs, regen: B.schoolRegen, vacRegen: 7, stageRegen: B.stageRegen, taskDue: 6,
      pendingStress: B.pendingStress * 1.5, rates: B.rates, monthBusy: B.monthBusy, overlapFrom: 4, overlapRate: 0.15,
      sickWeeks: 3, sickHp: 50, sickRegen: 12, leaveHp: B.leaveHp, leaveTo: 'sem', yearHp: 75, firstBusy: 1.4,
      rateMul: 0.4, rateCap: 0.32, pileAt: 2, overStress: 0, overSteps: [4, 8, 14, 22], autoWait: 1, autoGood: 50, drift: { ids: ['job', 'adv'], to: 60, rate: 0.03 },
      missMul: 1.5, cardMul: 0.9, slots: 3, tutFx: { hp: -3, rs: 1.5 },
      low: [{ res: 'job', below: B.chaosAt, task: 'report', add: B.chaosRate }, { res: 'adv', below: B.complainAt, task: 'mail', add: B.chaosRate }]
    },
    TASKS: D.TASKS,
    TUTORIAL: D.TUTORIAL,
    CARDS: cards,
    UNLOCK: { cardsFirstSem: false },
    ASSIGN: { groups: [
      { id: 'plan', label: T.plan, opts: D.PLANS, first: 'dom', fromStage: 1, now: T.planNow },
      { id: 'ask', label: T.ask, opts: D.ADVISOR_ASKS, first: 'none', fromStage: 1, now: T.askNow }
    ] },
    FLAGS: FLAGS,
    WARN_EVENTS: K.warn(D.WARN_EVENTS, ['plan', 'ask']),
    DILEMMAS: K.timed(ST, D.DILEMMAS),
    EVENTS: K.timed(ST, D.EVENTS),
    CROSS: { stage: CR.stage, week: K.w0(CR.week), head: T.crossHead, body: K.clean(T.crossBody), paths: paths },
    KNOWHOW: D.KNOWHOW.map(function (k) { var x = Object.assign({}, k); x.mod = KMOD[k.id] || {}; return x; }).concat([K.slotKnow('plan4', '연구 계획표', '학기 카드를 네 장까지 고를 수 있습니다.')]),
    BOOK: D.BOOK,
    hooks: {}
  };
  P.ASSIGN.groups.forEach(function (g) { g.opts = g.opts.map(function (o) { var x = Object.assign({}, o); x.mod = { rate: o.mod || {} }; return x; }); });
  // 학위를 받은 뒤에는 지도교수 부탁·학위논문 계획이 나오지 않습니다
  P.ASSIGN.groups[1].cond = function (S) { return !grad(S); };
  P.ASSIGN.groups[0].opts.forEach(function (o) { if (o.id === 'thesisfocus') o.ok = function (S) { return !grad(S); }; });
  P.DILEMMAS.forEach(function (d) { if (d.id === 'lastday') d.cond = function (S) { return S.path === 'tenure' || S.path === 'lecture'; }; });
  P.WARN_EVENTS.forEach(function (e) { if (e.group === 'ask') { var c = e.cond; e.cond = function (S) { return !grad(S) && S.assign.ask === e.opt; }; } });
  /* 고쳐 쓴 선택지: 당장의 분명한 이득, 대가는 뒤에 확률로 */
  function setChoice(id, i, c) { P.DILEMMAS.forEach(function (d) { if (d.id === id) d.choices[i] = c; }); }
  setChoice('author', 0, { label: '공저자로 넣는다', fx: { job: 8, hp: 2 },
    out: [{ p: 0.6, fx: {}, news: '그대로 지나갔습니다.' }, { p: 0.4, delay: 14, fx: { adv: -15, pub: -1, hp: -12 }, news: '학술지 편집위원회가 저자별 기여 내용을 요구했습니다. 그 논문의 투고를 철회했습니다.', flag: 'authorshipFlag' }] });
  setChoice('dup', 0, { label: '표현만 바꿔 다른 학술지에 낸다', fx: { pub: 1, rs: 4 },
    out: [{ p: 0.55, fx: {}, news: '두 번째 논문도 실렸습니다.' }, { p: 0.45, delay: 16, fx: { pub: -1, adv: -20, hp: -14 }, news: '유사도 검사에서 먼저 실린 논문과 겹친다는 지적이 나왔습니다. 조사 절차가 시작되었습니다.', flag: 'dupFlag' }] });
  setChoice('lowresp', 2, { label: '동료들의 중복 응답을 받는다', fx: { rs: 4, hp: 4 },
    out: [{ p: 0.5, fx: {}, news: '200건이 채워져 분석을 바로 시작했습니다.' }, { p: 0.5, delay: 12, fx: { adv: -12, rs: -8, hp: -10 }, news: '응답 기록이 겹친 것이 드러나 연구윤리 문제로 번졌습니다. 그 자료는 쓸 수 없게 되었습니다.', flag: 'dataFlag' }] });

  var H = P.hooks;
  H.start = function (S) { S.cnt.degree = ST[0].degree || 1; S.subs = 0; };
  H.yearOpen = function (S) {
    S.cnt.degree = ST[S.si].degree || S.cnt.degree; S.yrPub = S.cnt.pub; S.subs0 = S.subs || 0;
    if (grad(S)) { S.flags.graduated = true; if (S.assign.plan === 'thesisfocus') S.assign.plan = 'dom'; }
    if (S.si > 0) S.openLines.push([T.job, Math.round(S.res.job) + ' · ' + T.keepJob], grad(S) ? null : [T.adv, Math.round(S.res.adv) + ' · ' + T.keepAdv]);
    S.openLines = S.openLines.filter(Boolean);
  };
  H.afterFx = function (S, fx, A) {
    var seen = S.pubSeen || 0;
    if (S.cnt.pub > seen) { S.pubSeen = S.cnt.pub; S.res.rs = Math.min(999, S.res.rs + 24 * (S.cnt.pub - seen)); A.news(T.pubUp, 'good'); }
    else if (S.cnt.pub < seen) S.pubSeen = S.cnt.pub;
  };
  H.collapseText = function (S) { return grad(S) ? { leave: T.leaveAfter, leaveNote: T.leaveAfterNote } : null; };
  /* 원고가 다 차면 투고하고 판정을 받는다 */
  function submit(S, A) {
    S.cnt.ms = 0; S.subs++;
    var bonus = 0; S.know.forEach(function (k) { var m = KMOD[k]; if (m && m.judge) bonus += m.judge; });
    var lv = A.level(), r = A.rnd();
    var pAcc = 0.06 + lv * 0.02, pMin = 0.3 + lv * 0.04 + bonus, pMaj = 0.35;
    if (S.assign.plan === 'intl') { pAcc *= 0.6; pMin *= 0.7; }
    var j = r < pAcc ? 'accept' : r < pAcc + pMin ? 'minor' : r < pAcc + pMin + pMaj ? 'major' : 'reject';
    var J = find(D.JUDGE, j);
    A.fx(J.fx || {}); (J.spawn || []).forEach(function (k) { A.spawn(k); });
    A.news(J.name + ' · ' + J.text, j === 'reject' ? 'bad' : 'good');
    if (j === 'major') S.pendingPub = (S.pendingPub || 0) + 1;
    S.lastJudge = j;
  }
  H.week = function (S, A) {
    if ((S.cnt.ms || 0) >= 12) submit(S, A);
    if (S.pendingPub && S.w % 12 === 6) { S.pendingPub--; if (A.rnd() < 0.6) { A.fx({ pub: 1 }); A.news(find(D.JUDGE, 'minor').name, 'good'); } }
  };
  H.tut = function (S, t, A) { if (t.id === 'respond') { S.cnt.pub = Math.max(S.cnt.pub, 0); } };
  H.semEnd = function (S, i, A) {
    if (S.cards.indexOf('conf') >= 0) { S.scene.poster = 1; S.scene.badge = (S.scene.badge || 0) + 1; }
    if (S.cards.indexOf('grant') >= 0 && A.rnd() < 0.35 + A.level() * 0.05) { A.fx({ rs: 6 }); A.news(find(D.CARDS, 'grant').name, 'good'); }
  };
  H.custom = {};
  H.yearClose = function (S, A) {
    if (S.yr.rest || S.restSemThisYear) return;
  };
  function tired(S) { return S.yr.col > 0 || S.sickUsed || (S.yr.n && S.yr.hpSum / S.yr.n < 55); }
  function tagOk(t, S) {
    if (/지도교수/.test(t) && grad(S)) return false;
    if (/안색|혼자 다 하려고/.test(t)) return tired(S);
    if (/한 학기 쉬었는데요/.test(t)) return !grad(S);
    if (/심사자/.test(t)) return (S.subs || 0) > 0;
    return true;
  }
  var LET = [];
  ['high', 'mid', 'low'].forEach(function (g) {
    (D.LETTERS[g] || []).forEach(function (t) {
      LET.push({ text: t, ok: function (S) { var k = grad(S) ? S.res.job : (S.res.adv + S.res.job) / 2, band = k >= 62 ? 'high' : k >= 40 ? 'mid' : 'low'; return band === g && tagOk(t, S); } });
    });
  });
  H.letter = function (S, A) { return { head: T.letter, text: K.letter(S, A, LET) }; };
  H.yearRows = function (S) {
    return [[T.rs, lv(S) + (T.stage || '단계')], [T.taught, ((S.subs || 0) - (S.subs0 || 0)) + '편'], [T.pub, S.cnt.pub + '편'], [T.degree, T.degrees[S.cnt.degree] || '']];
  };
  H.yearLine = function (S) {
    var p = find(D.PLANS, S.assign.plan), a = find(D.ADVISOR_ASKS, S.assign.ask);
    return S.si === 0 ? ST[0].name : [p && p.name, a && a.name].filter(Boolean).join(' · ');
  };
  H.skip = function (S, n, info, lines, habit, A) {
    if (!n) return;
    var add = Math.max(0, Math.round(n * (0.4 + habit.care * 0.8)));
    if (add) A.fx({ pub: add });
    lines.push([T.pub, '+' + add + '편']);
  };
  function pathEnd(S) { var p = S.path && find(paths, S.path); return p ? { title: D.TITLES[p.id] || '', text: p.ending } : null; }
  H.title = function (S) {
    if (S.rests.length >= 3) return D.TITLES.rest;
    var pe = pathEnd(S); if (pe && pe.title) return pe.title;
    var TT = D.TITLES;
    if (S.rests.length >= 2) return TT.rest; if (S.cnt.pub >= 8) return TT.pub; if (S.res.job >= 70) return TT.job; if (S.res.adv >= 70) return TT.adv; return TT.even;
  };
  H.endInfo = function (S) {
    var pe = pathEnd(S);
    var L = [], g = S.hist.filter(function (h) { return h.goal === 'ok'; }).length, n = S.hist.length;
    if (S.res.job >= 65) L.push(T.endJobHigh); else if (S.res.job < 35) L.push(T.endJobLow);
    if (S.rests.length === 1) L.push(T.endRest1); else if (S.rests.length >= 2) L.push(T.endRestN.replace('{n}', S.rests.length));
    if (g >= n * 0.7) L.push(T.endGoalsHigh); else if (g < n * 0.35) L.push(T.endGoalsLow);
    return { head: T.endHead, text: pe ? pe.text : '', lines: L.slice(0, 2),
      rows: [[T.pub, S.cnt.pub + '편'], [T.degree, T.degrees[S.cnt.degree] || ''], [T.restYears, S.rests.length + ''], [T.sickCount, S.sickTotal + '번'], [T.knowOwned, S.know.length + '장']] };
  };
  H.top = function () { return ['hp', 'rs', 'job', 'adv', 'pub']; };
  H.growth = function (S) {
    return [[T.degree, T.degrees[S.cnt.degree] || ''], [T.pub, S.cnt.pub + '편'], [T.taughtSum, (S.subs || 0) + '편'], ['원고 진도', Math.min(12, Math.round(S.cnt.ms || 0)) + ' / 12']];
  };
  H.sceneState = function (S) {
    var sc = Object.assign({}, S.scene);
    sc.stage = lv(S); var v = S.res.rs;
    sc.pub = S.cnt.pub; sc.degree = S.cnt.degree; if (S.cnt.degree >= 5) sc.diploma = 1; if (S.path) sc.nameplate = S.path;
    if (S.rests.length) sc.plant = 1; if (S.si >= 1) sc.calendar = 1; if (S.yr && S.yr.cards.indexOf('group') >= 0) sc.whiteboard = 1;
    sc.shelf = Math.min(4, Math.floor(v / 40)); sc.offprints = S.cnt.pub;
    // 벽걸이(엔진 ISO.wallItem): 석사 학위기
    if (S.cnt.degree >= 3) sc.wall = [WALL.master()];
    return sc;
  };

  function gl(text, cur, target) { return { text: text, cur: cur, target: target }; }
  function pubY(S) { return S.cnt.pub - (S.yr.cnt0.pub || 0); }
  /* 신뢰가 바닥에 닿으면 오는 면담(한 해 한 번씩) */
  P.LOW = [
    { res: 'job', below: 20, title: '팀장님 면담',
      text: '팀장님이 따로 불렀습니다. 요즘 본업 일정이 자주 밀린다는 이야기가 나왔다고 합니다. 앞으로 어떻게 할지 정해 달라고 합니다.',
      choices: [{ label: '연구는 한 달 미루고 본업 일정부터 맞춘다', fx: { hp: -6, job: 20, rs: -3 } }, { label: '주간 보고를 직접 챙긴다', fx: { hp: -4, job: 10 } }] },
    { res: 'adv', below: 20, title: '지도교수님 면담',
      text: '지도교수님이 연구실로 오라고 하셨습니다. 연락이 뜸하다는 말씀입니다. 다음 학기 계획을 들고 오라고 하십니다.',
      choices: [{ label: '계획서를 새로 써서 찾아간다', fx: { hp: -6, adv: 20 } }, { label: '다음 주 세미나부터 빠지지 않는다', fx: { hp: -3, adv: 10 } }] }
  ];
  P.GOALS = {
    m1: gl(T.adv + ' 60', function (S) { return S.res.adv; }, 60),
    m2: gl(T.job + ' 62', function (S) { return S.res.job; }, 62),
    d1: gl(T.rs + ' 3' + (T.stage || '단계'), lv, 3),
    d2: gl(T.goalPub, pubY, 1),
    comp: gl(T.job + ' 60', function (S) { return S.res.job; }, 60),
    thesis: gl(T.rs + ' 4' + (T.stage || '단계'), lv, 4),
    a1: gl(T.adv + ' 68', function (S) { return S.res.adv; }, 68),
    a3: gl(T.job + ' 72', function (S) { return S.res.job; }, 72),
    a5: gl(T.rs + ' 5' + (T.stage || '단계'), lv, 5),
    a10: gl(T.job + ' 76', function (S) { return S.res.job; }, 76)
  };
  P.yearTitle = function (st) { return st.name; };
  P.yearLabel = function (y) { return y <= 6 ? (SHORT[ST.filter(function (s) { return s.year === y; }).map(function (s) { return s.id; })[0]] || '') : '+' + (y - 6); };
  // 4차: 지갑·가게·사람·주말·행사 날·사진첩(내용은 RESEARCHER_MORE, 없으면 꺼짐)
  P.MORE = root.RESEARCHER_MORE || null;
  root.RESEARCHER_PACK = P;
  if (isNode) module.exports = P;
})(typeof window !== 'undefined' ? window : globalThis);
