/* 잡 타이쿤 공용 규칙 엔진. 화면(DOM)을 모르고, 낱말·숫자는 모두 모드 묶음(P)에서 읽는다. node 에서도 돈다.
   묶음의 모양은 engine/PACK.md 에 한 쪽으로 적어 두었다. */
(function (root) {
  'use strict';

  /* ---------- 작은 도구 ---------- */
  function rnd(S) {
    S.rs = (S.rs + 0x6D2B79F5) | 0;
    var t = S.rs;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function pick(S, a) { return a[Math.floor(rnd(S) * a.length)]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function r1(v) { return Math.round(v * 10) / 10; }
  function find(arr, id) { for (var i = 0; arr && i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; }
  function copy(o) { return JSON.parse(JSON.stringify(o)); }
  function hpId(P) { for (var i = 0; i < P.RES.length; i++) if (P.RES[i].hp) return P.RES[i].id; return 'hp'; }
  function lvRes(P) { for (var i = 0; i < P.RES.length; i++) if (P.RES[i].stages) return P.RES[i]; return null; }
  function isRes(P, k) { return !!find(P.RES, k); }

  var WPY = function (P) { return P.CAL.months.length * P.CAL.wpm; };
  function month(P, w) { return P.CAL.months[Math.floor(w / P.CAL.wpm)]; }
  function isVac(P, w) { return (P.CAL.vac || []).indexOf(month(P, w)) >= 0; }
  function shiftOf(P, S) {
    var sh = P.CAL.shift; if (!sh) return null;
    var k = sh.cycle[S.w % sh.cycle.length];
    var o = sh.weeks[k]; return { id: k, name: o.name, cost: o.cost, regen: o.regen, night: !!o.night || k === 'night' };
  }
  function semIdx(P, w) { var s = 0; P.CAL.sems.forEach(function (x, i) { if (w >= x.at) s = i; }); return s; }
  function level(P, S) {
    var r = lvRes(P); if (!r) return 1;
    var v = S.res[r.id], s = 1;
    for (var i = 0; i < r.stages.length; i++) if (v >= r.stages[i]) s = i + 1;
    return s;
  }
  function stageOf(P, S) { return P.STAGES[S.si]; }

  /* ---------- 효과 묶기: 노하우·카드·배정·갈림길·깃발 ---------- */
  function mods(P, S) {
    var list = [];
    S.know.forEach(function (id) { var k = find(P.KNOWHOW, id); if (k && k.mod) list.push(k.mod); });
    if (!S.sick) S.cards.forEach(function (id) { var c = find(P.CARDS, id); if (c && c.mod) list.push(c.mod); });
    (P.ASSIGN.groups || []).forEach(function (g) { var o = find(g.opts, S.assign[g.id]); if (o && o.mod) list.push(o.mod); });
    if (S.path && P.CROSS) { var p = find(P.CROSS.paths, S.path); if (p && p.mod) list.push(p.mod); }
    Object.keys(S.flags).forEach(function (f) { if (P.FLAGS && P.FLAGS[f]) list.push(P.FLAGS[f]); });
    if (P.MORE && S.deco) S.deco.forEach(function (id) { var x = find(P.MORE.SHOP, id); if (x && x.mod) list.push(x.mod); }); // 방에 들인 물건
    var m = { slots: 0, rate: {}, cost: {}, regen: 0, vacRegen: 0, shiftRegen: {}, due: 0, risk: 1, gain: {}, gainMul: {}, goodBonus: {}, dueTask: {}, cardCost: {} };
    list.forEach(function (x) {
      Object.keys(x.rate || {}).forEach(function (k) { m.rate[k] = (m.rate[k] || 1) * x.rate[k]; });
      Object.keys(x.cost || {}).forEach(function (k) { m.cost[k] = (m.cost[k] || 1) * x.cost[k]; });
      Object.keys(x.gain || {}).forEach(function (k) { m.gain[k] = (m.gain[k] || 0) + x.gain[k]; });
      Object.keys(x.gainMul || {}).forEach(function (k) { m.gainMul[k] = (m.gainMul[k] || 1) * x.gainMul[k]; });
      Object.keys(x.shiftRegen || {}).forEach(function (k) { m.shiftRegen[k] = (m.shiftRegen[k] || 0) + x.shiftRegen[k]; });
      Object.keys(x.goodBonus || {}).forEach(function (k) { m.goodBonus[k] = x.goodBonus[k]; });
      Object.keys(x.cardCost || {}).forEach(function (k) { m.cardCost[k] = (m.cardCost[k] || 1) * x.cardCost[k]; });
      Object.keys(x.dueTask || {}).forEach(function (k) { m.dueTask[k] = (m.dueTask[k] || 0) + x.dueTask[k]; });
      m.slots += x.slots || 0;
      m.regen += x.regen || 0; m.vacRegen += x.vacRegen || 0; m.due += x.due || 0;
      if (x.risk) m.risk *= x.risk;
    });
    return m;
  }

  /* ---------- 상태 ---------- */
  function newGame(P, seed) {
    var S = {
      v: 2, pack: P.id, rs: (seed || (Date.now() & 0x7fffffff)) | 0, seed: seed || 0,
      si: 0, w: 0, res: {}, cnt: {}, tasks: [], tid: 0, tut: 0,
      cards: [], know: [], flags: {}, assign: {}, path: null,
      sick: 0, sickUsed: false, sickTotal: 0, rests: [], collapses: 0,
      fired: {}, queue: [], news: [], hist: [], yr: null, over: false, scene: {}, ended: false, later: [], used: {}
    };
    P.RES.forEach(function (r) { S.res[r.id] = r.start; });
    (P.CNT || []).forEach(function (c) { S.cnt[c.id] = c.start || 0; });
    fix(P, S);
    (P.ASSIGN.groups || []).forEach(function (g) { S.assign[g.id] = g.first || (g.opts[0] && g.opts[0].id); });
    if (P.hooks.start) P.hooks.start(S, api(P, S));
    yearOpen(P, S, true);
    return S;
  }
  /* 4차 상태: 지갑·물건·사진첩·주말 기록·사람 관계. 예전 저장에도 빈 값으로 채운다. */
  function fix(P, S) {
    if (typeof S.coin !== 'number') S.coin = 0;
    if (!S.deco) S.deco = []; if (!S.album) S.album = []; if (!S.track) S.track = {}; if (!S.rel) S.rel = {};
    if (!S.held) S.held = []; if (!S.arcLog) S.arcLog = {};
    return S;
  }
  function sidx(P, id) { for (var i = 0; i < P.STAGES.length; i++) if (P.STAGES[i].id === id) return i; return typeof id === 'number' ? id : 0; }
  /* 사진첩: 규칙 쪽은 밑 글과 날짜만 적고, 화면 쪽이 장면을 찍어 img 를 채운다(pend). */
  function photo(P, S, t, wide) {
    if (!t) return;
    S.album.push(wide ? { t: t, d: dateText(P, S), pend: 1, wide: 1 } : { t: t, d: dateText(P, S), pend: 1 });
    var withImg = S.album.filter(function (a) { return a.img || a.pend; });
    for (var i = 0; withImg.length > 24 && i < S.album.length; i++) if (S.album[i].img || S.album[i].pend) { delete S.album[i].img; delete S.album[i].pend; withImg.shift(); }
    S.albumNew = 1;
  }
  function shopList(P, S) {
    if (!P.MORE || !P.MORE.SHOP) return [];
    return P.MORE.SHOP.filter(function (x) { return sidx(P, x.fromStage || 0) <= S.si; });
  }
  function shopOpen(P, S) {
    if (S.si === 0 && S.tut < P.TUTORIAL.length) return false;
    return shopList(P, S).some(function (x) { return S.deco.indexOf(x.id) < 0 && x.price <= S.coin; });
  }
  function pushShop(P, S) { if (shopOpen(P, S) && quiet(P, S)) { S.defer = S.defer || []; if (!S.defer.some(function (q) { return q.kind === 'shop'; })) S.defer.push({ kind: 'shop' }); return; } if (shopOpen(P, S) && !S.queue.some(function (q) { return q.kind === 'shop'; })) S.queue.push({ kind: 'shop' }); }
  function buy(P, S, id) {
    var x = find(P.MORE && P.MORE.SHOP, id);
    if (!x || S.deco.indexOf(id) >= 0 || x.price > S.coin) return null;
    S.coin = r1(S.coin - x.price); S.deco.push(id);
    if (x.mod && x.mod.start) Object.keys(x.mod.start).forEach(function (r) { S.res[r] = clampRes(P, r, S.res[r] + x.mod.start[r]); });
    var pt = (P.MORE.PHOTO_TEXT && P.MORE.PHOTO_TEXT.deco) || '{name}';
    photo(P, S, pt.replace(/\{name\}\{(을|를|이|가|은|는|과|와|로|으로)\}/, function (m0, j) { return root.PACKKIT ? root.PACKKIT.josa(x.name, j) : x.name; }).replace('{name}', x.name));
    news(P, S, x.name, 'good');
    return x;
  }
  /* 쉬는 동안 오는 창(딜레마·시험·이야기 같은 것)은 돌아온 뒤로 미룬다 */
  var HOLD = ['dilemma', 'event', 'pathEvent', 'custom', 'low', 'arc', 'day', 'weekend', 'shop'];
  function hold(P, S) {
    if (!(S.sick > 0) || !S.queue.length) return;
    var keep = [];
    S.queue.forEach(function (q) { if (HOLD.indexOf(q.kind) >= 0 && !(q.kind === 'day' && q.step)) S.held.push(q); else keep.push(q); });
    S.queue = keep;
  }
  function yearOpen(P, S, first) {
    fix(P, S);
    S.calm = 0;
    S.w = 0; S.sickUsed = false; S.cards = []; S.cardsKey = null; S.later = []; S.openLines = [];
    S.yr = { good: 0, quick: 0, miss: 0, hpSum: 0, n: 0, gain: {}, cards: [], start: copy(S.res), cnt0: copy(S.cnt), goal: null, col: 0 };
    var m = mods(P, S);
    P.RES.forEach(function (r) {
      if (r.carry && !first) S.res[r.id] = r1(r.carry.base + (S.res[r.id] - r.carry.base) * r.carry.k);
    });
    S.know.forEach(function (id) { var k = find(P.KNOWHOW, id); if (k && k.mod && k.mod.start) Object.keys(k.mod.start).forEach(function (r) { S.res[r] = clampRes(P, r, S.res[r] + k.mod.start[r]); }); });
    if (!first && P.MORE) S.deco.forEach(function (id) { var x = find(P.MORE.SHOP, id); if (x && x.mod && x.mod.start) Object.keys(x.mod.start).forEach(function (r) { S.res[r] = clampRes(P, r, S.res[r] + x.mod.start[r]); }); });
    S.held = []; S.deferAt = 0; // 지난해에 못 낸 미룬 창은 새해 첫 주부터 이어서
    // 지갑: 한 해 몫을 반씩, 해 첫 주와 둘째 반기에 넣는다
    if (P.MORE && P.MORE.WALLET && P.MORE.WALLET.perYear) { S.yr.pay = Math.max(0, +P.MORE.WALLET.perYear(S, api(P, S)) || 0); S.coin = r1(S.coin + S.yr.pay / 2); S.yr.coinIn = S.yr.pay / 2; }
    if (P.hooks.yearOpen) P.hooks.yearOpen(S, api(P, S));
    S.yr.start = copy(S.res);
    // 해 첫 주: 배정 고르기 → 학기 카드
    var st = P.STAGES[S.si];
    var groups = (P.ASSIGN.groups || []).filter(function (g) { return groupOpen(P, S, g); });
    if (groups.length) S.queue.push({ kind: 'assign' });
    if (P.CROSS && st.id === P.CROSS.stage && !S.path && !P.CROSS.week) S.queue.push({ kind: 'cross' });
    if (!first) pushShop(P, S);
    if (cardsOpen(P, S, 0)) S.queue.push({ kind: 'cards', sem: 0 });
    news(P, S, st.name + ' · ' + (st.goal || ''), 'year');
  }
  function groupOpen(P, S, g) {
    if (g.cond && !g.cond(S)) return false;
    if (g.at) return g.at.indexOf(S.si) >= 0 || g.at.indexOf(P.STAGES[S.si].id) >= 0;
    return S.si >= (g.fromStage || 1);
  }
  function cardsOpen(P, S, sem) {
    if (S.si === 0 && P.UNLOCK.cardsFirstSem === false && sem === 0) return false;
    return availableCards(P, S, sem).length > 0;
  }
  function slots(P, S) { return (P.BAL.slots || 3) + mods(P, S).slots; }
  function tutOn(P, S) { return S.si === 0 && S.tut < P.TUTORIAL.length; }
  function tutWeeks(P) {
    if (P.TUT_WEEKS) return P.TUT_WEEKS;
    var v = P.CAL.vac || [];
    for (var w = 0; w < WPY(P); w++) if (v.indexOf(month(P, w)) >= 0) return w;
    return (P.CAL.sems[1] || { at: 24 }).at;
  }
  function availableCards(P, S, sem) {
    if (sem === undefined) sem = semIdx(P, S.w);
    var st = P.STAGES[S.si];
    return P.CARDS.filter(function (c) {
      if ((c.fromStage || 0) > S.si) return false;
      if (c.untilStage !== undefined && S.si > c.untilStage) return false;
      if (c.sem !== undefined && c.sem !== sem) return false;
      if (c.need && !c.need(S, st)) return false;
      return true;
    });
  }
  function clampRes(P, id, v) { var r = find(P.RES, id); if (!r) return v; return clamp(v, r.min || 0, r.max || 1e9); }

  function news(P, S, t, c) {
    if (!t) return;
    var st = P.STAGES[S.si];
    S.news.unshift({ d: dateText(P, S), t: t, c: c || '' });
    if (S.news.length > 40) S.news.length = 40;
  }
  function dateText(P, S) {
    var st = P.STAGES[S.si], w = Math.min(S.w, WPY(P) - 1), m = month(P, w); // 해 끝 창에서는 마지막 주로 보인다
    return (P.T.yearFmt ? P.T.yearFmt(st, S) : st.name) + ' · ' + m + (P.T.monthWord || '월') + ' ' + (w % P.CAL.wpm + 1) + (P.T.weekWord || '주');
  }

  /* ---------- 효과 적용 ---------- */
  function applyFx(P, S, fx, silent, out) {
    out = out || [];
    if (!fx) return out;
    Object.keys(fx).forEach(function (k) {
      var v = fx[k];
      if (k === 'spawn') { spawnList(P, S, [].concat(v)); return; }
      if (k === 'flag') { S.flags[v] = true; return; }
      if (typeof v !== 'number' || !v) return;
      if (k === 'coin') { S.coin = r1((S.coin || 0) + v); if (!P.coinMain) S.coin = Math.max(0, S.coin); else if (S.coin < 0 && S.yr) S.yr.minus = 1; out.push([k, v]); return; } // 통장 모드는 마이너스도 남는다
      if (isRes(P, k)) {
        var gm = mods(P, S).gainMul[k];
        if (v > 0 && gm) v = v * gm;
        S.res[k] = clampRes(P, k, S.res[k] + v);
      } else S.cnt[k] = r1((S.cnt[k] || 0) + v);
      out.push([k, v]);
    });
    if (P.hooks.afterFx) P.hooks.afterFx(S, fx, api(P, S));
    return out;
  }
  function spawn(P, S, type, title, big) {
    var t = P.TASKS[type]; if (!t) return;
    var m = mods(P, S);
    var due = P.BAL.taskDue + m.due + (m.dueTask[type] || 0);
    if (!title) {
      // 한 화면에 같은 제목이 둘 뜨지 않게
      var busy = S.tasks.map(function (x) { return x.title; });
      S.lastTitle = S.lastTitle || {};
      var free = t.titles.filter(function (x) { return busy.indexOf(x) < 0 && x !== S.lastTitle[type]; }); // 같은 종류에서 직전 제목은 다시 뽑지 않는다
      if (!free.length) return;
      title = pick(S, free);
    }
    if (S.lastTitle) S.lastTitle[type] = title;
    S.tasks.push({ id: ++S.tid, k: type, title: title, due: due, left: due, big: big ? 1 : 0 });
    if (S.dbg) { S.dbg.byW = S.dbg.byW || {}; S.dbg.byW[S.w] = (S.dbg.byW[S.w] || 0) + 1; }
  }
  /* 쓰러지면 손에 있던 일은 정리된다. 마감 지난 일은 신뢰를 깎고, 나머지는 동료가 맡되 신뢰가 조금 깎인다. 미뤄 둔 일도 사라진다. */
  function clearHand(P, S) {
    var hp = hpId(P);
    S.tasks.forEach(function (t) {
      var mf = copy(P.TASKS[t.k].miss || {}); delete mf[hp];
      Object.keys(mf).forEach(function (k) { if (typeof mf[k] === 'number') mf[k] = r1(mf[k] * (t.over ? 1 : 0.3)); });
      applyFx(P, S, mf);
    });
    S.tasks = [];
    S.later = (S.later || []).filter(function (x) { return !x.k; });
  }
  /* 한꺼번에 오는 일은 두 주 간격으로 나눠 온다. 화면에 이미 셋 이상이면 하나도 바로 오지 않는다. */
  function spawnList(P, S, list) {
    // 이번 주에 이미 하나 왔거나 화면에 셋 이상이면 뒤로 미룬다. 미룬 일끼리도 같은 주에 겹치지 않는다.
    list.forEach(function (k) {
      var at = Math.max(0, (S.calm || 0) - S.w);
      while (at < 12 && ((at === 0 && (S.tasks.length >= 3 || S.spw === S.w)) || S.later.some(function (x) { return x.k && x.at === S.w + at; }))) at++;
      if (!at) { spawn(P, S, k); S.spw = S.w; } else S.later.push({ at: S.w + at, k: k, big: 0 });
    });
  }
  /* 뒤에 오는 일: 빨리 넘긴 일의 뒤탈, 고른 선택의 늦은 대가 */
  function runLater(P, S) {
    var keep = [];
    (S.later || []).forEach(function (x) {
      if (x.at > S.w) { keep.push(x); return; }
      if (x.k && (S.tasks.length >= 3 || S.spw === S.w || S.w < (S.calm || 0))) { x.at = S.w + 1; keep.push(x); return; } // 화면이 차 있으면 한 주 뒤로
      if (x.k) { spawn(P, S, x.k, null, x.big !== 0); S.spw = S.w; }
      if (x.fx) applyFx(P, S, x.fx);
      if (x.flag) S.flags[x.flag] = true;
      if (x.news) news(P, S, x.news, 'bad');
    });
    S.later = keep;
  }
  /* 올해 목표 */
  function goalOf(P, S) { return P.GOALS ? P.GOALS[P.STAGES[S.si].id] || null : null; }
  function goalNow(P, S) { var g = goalOf(P, S); if (!g) return null; var A = api(P, S); return { text: g.text, cur: g.cur(S, A), target: g.target, state: S.yr.goal }; }
  function goalCheck(P, S) {
    var g = goalOf(P, S); if (!g || S.yr.goal || S.ended || tutOn(P, S) || S.yr.rest) return;
    if (g.atEnd && !S.yr.closed) return; // "해 넘기기" 목표는 해 끝에만 판정
    if (Math.round(g.cur(S, api(P, S))) < g.target) return; // 화면에 보이는 반올림 값으로 판정
    S.yr.goal = 'ok';
    var R = P.GOAL_REWARD || { hp: 12 }, hit = { text: g.text, fx: applyFx(P, S, R) };
    var pool = P.KNOWHOW.filter(function (k) { return S.know.indexOf(k.id) < 0; });
    if (pool.length && S.si < P.STAGES.length - 1) { var k = pool[Math.floor(rnd(S) * pool.length)]; S.know.push(k.id); hit.know = k.id; }
    S.goalHit = hit;
    news(P, S, (P.T.goalDone || '') + ' · ' + g.text, 'good');
    if (!S.fired.firstPhoto && P.MORE && P.MORE.PHOTO_TEXT) { S.fired.firstPhoto = 1; photo(P, S, P.MORE.PHOTO_TEXT.first); }
  }

  /* ---------- 한 주 ---------- */
  function tick(P, S) {
    hold(P, S);
    if (S.queue.length || S.ended || tutOn(P, S)) return false;
    var hp = hpId(P), m = mods(P, S), B = P.BAL, w = S.w, vac = isVac(P, w), sh = shiftOf(P, S);
    var st = P.STAGES[S.si];
    if (!S.sick) { releaseDefer(P, S); if (S.queue.length) return false; }
    if (S.sick > 0) {
      S.sick--; S.res[hp] = clampRes(P, hp, S.res[hp] + (B.sickRegen || 10));
      // 쉬는 동안에도 마감은 지나갑니다. 체력은 들지 않고 신뢰가 깎입니다.
      var kept = [];
      S.tasks.forEach(function (t) {
        if (t.over) return;
        t.left--;
        if (t.left >= 0) { kept.push(t); return; }
        var mf = copy(P.TASKS[t.k].miss || {}); delete mf[hp];
        Object.keys(mf).forEach(function (k) { if (typeof mf[k] === 'number') mf[k] = r1(mf[k] * 0.6); });
        applyFx(P, S, mf); S.yr.miss++;
        news(P, S, t.title + ' · ' + (P.T.missed || P.T.taskMissed || ''), 'bad');
      });
      S.tasks = kept;
      if (P.hooks.everyWeek) P.hooks.everyWeek(S, api(P, S));
      if (!S.sick) { S.res[hp] = B.sickHp; S.calm = S.w + 3; news(P, S, P.T.backFromSick || '', 'good'); S.queue = S.queue.concat(S.held || []); S.held = []; } // 돌아온 뒤 두 주는 새 일이 오지 않는다
      return advance(P, S);
    }
    // 회복과 소모
    var regen = vac ? (B.vacRegen + m.vacRegen) : (B.regen + m.regen);
    if (sh) regen = sh.regen + (m.shiftRegen[sh.id] || 0) + m.regen;
    regen += (B.stageRegen || 0) * (level(P, S) - 1);
    if (vac && P.hooks.vacFactor) regen *= P.hooks.vacFactor(S);
    if ((B.overStress || B.overSteps) && S.tasks.some(function (t) { return t.over; })) regen *= 0.5; // 마감 지난 일이 있으면 쉬어도 덜 풀린다
    var cc = vac ? 0 : cardCost(P, S, S.cards);
    if (sh && cc > 0) cc *= Math.max(0.6, sh.cost);
    S.tasks.forEach(function (t) { t.flash = 0; });
    var stress = 0; S.tasks.forEach(function (t) { if (t.over) { var st = B.overSteps || [B.overStress || 0]; stress += st[Math.min(t.overW || 0, st.length - 1)]; t.overW = (t.overW || 0) + 1; return; } var age = t.due - t.left; stress += (B.pendingStress || 0) * (1 + Math.pow(age, B.agePow || 1) / 2); }); // 마감 지난 일은 처리할 때까지 매주 무겁다 // 오래 묵힌 일일수록 더 무겁다
    S.res[hp] = clampRes(P, hp, S.res[hp] + regen - cc - stress);
    if (S.dbg) { S.dbg.regen += regen; S.dbg.cc += cc; S.dbg.stress += stress; S.dbg.wk++; }
    // 카드와 길의 주마다 얻는 것
    if (!vac) {
      var g = {};
      S.cards.forEach(function (id) { var c = find(P.CARDS, id); if (c && c.gain) Object.keys(c.gain).forEach(function (k) { g[k] = (g[k] || 0) + c.gain[k]; }); });
      Object.keys(m.gain).forEach(function (k) { g[k] = (g[k] || 0) + m.gain[k]; });
      Object.keys(g).forEach(function (k) {
        var v = g[k]; if (isRes(P, k) && v > 0 && m.gainMul[k]) v *= m.gainMul[k];
        if (k === 'coin') S.coin = r1((S.coin || 0) + v); // 부업·빚 같은 주마다 드나드는 돈
        else if (isRes(P, k)) S.res[k] = clampRes(P, k, S.res[k] + v); else S.cnt[k] = r1((S.cnt[k] || 0) + v);
        S.yr.gain[k] = (S.yr.gain[k] || 0) + v;
      });
    }
    // 신뢰는 오래 두면 가운데로 조금씩 돌아온다(바닥이나 천장에 몇 해씩 붙지 않게)
    if (B.drift) B.drift.ids.forEach(function (k) { S.res[k] = clampRes(P, k, S.res[k] + (B.drift.to - S.res[k]) * B.drift.rate); });
    // 할 일 생김
    var busy = (B.monthBusy && B.monthBusy[month(P, w)]) || 1;
    if (S.si === 0) busy *= (B.firstBusy || 0.7); // 첫 해 둘째 반기는 천천히
    if (sh && sh.cost === 0) busy *= 0.3;
    var ps = {}, sum = 0;
    Object.keys(B.rates).forEach(function (k) {
      var p = B.rates[k] * busy * (m.rate[k] || 1) * (B.rateMul || 1);
      (B.low || []).forEach(function (l) { if (l.task === k && S.res[l.res] < l.below) p += l.add * (B.rateMul || 1); });
      ps[k] = p; sum += p;
    });
    // 한 주에 생기는 일의 기대값에 윗선을 둔다(바쁜 달은 조금 더). 사람이 읽고 누를 틈을 남긴다.
    var cap = (B.rateCap || 9) * Math.min(1.15, busy);
    var sc = sum > cap ? cap / sum : 1;
    if (S.tasks.filter(function (t) { return !t.over; }).length >= (B.pileAt || 99)) sc *= 0.4; // 이미 많이 쌓였으면 덜 온다(마감 지난 일은 세지 않음)
    Object.keys(ps).forEach(function (k) { if ((S.spw === S.w && B.rateCap) || S.w < (S.calm || 0)) return; if (rnd(S) < ps[k] * sc) { spawn(P, S, k); S.spw = S.w; if (S.dbg) S.dbg.spawn++; } });
    // 마감
    runLater(P, S);
    S.tasks.forEach(function (t) { t.left--; });
    var keep = [];
    S.tasks.forEach(function (t) {
      if (t.over) { if (t.left > -(B.overKeep || 8)) keep.push(t); return; }
      if (t.left < 0) {
        if (B.overStress || B.overSteps) { t.over = 1; t.overW = 0; t.flash = 1; keep.push(t); }
        var T = P.TASKS[t.k], mf = copy(T.miss || {});
        if (t.big) Object.keys(mf).forEach(function (k) { if (typeof mf[k] === 'number') mf[k] = r1(mf[k] * 1.5); });
        if (B.missMul && typeof mf[hp] === 'number') mf[hp] = r1(mf[hp] * B.missMul);
        applyFx(P, S, mf); S.yr.miss++; if (S.dbg) { S.dbg.miss += -(mf[hp] || 0); S.dbg.nmiss++; }
        news(P, S, t.title + ' · ' + (P.T.missed || P.T.taskMissed || ''), 'bad');
      } else keep.push(t);
    });
    S.tasks = keep;
    S.yr.hpSum += S.res[hp]; S.yr.n++;
    // 정해진 주의 일들
    fireWeek(P, S);
    lowCheck(P, S);
    if (P.hooks.week) P.hooks.week(S, api(P, S));
    if (P.hooks.everyWeek) P.hooks.everyWeek(S, api(P, S)); // 쉬는 주에도 도는 일(달마다 드나드는 돈 같은 것)
    goalCheck(P, S);
    if (!S.sick && S.res[hp] <= 0 && !S.queue.some(function (q) { return q.kind === 'collapse'; })) S.queue.unshift({ kind: 'collapse' });
    return advance(P, S);
  }
  function advance(P, S) {
    S.w++;
    var sems = P.CAL.sems;
    for (var i = 1; i < sems.length; i++) if (S.w === sems[i].at) semesterTurn(P, S, i);
    if (S.w >= WPY(P)) pushYearEnd(P, S);
    return true;
  }
  function pushYearEnd(P, S) {
    if (S.yr.closed) return;
    S.yr.closed = 1;
    goalCheck(P, S);
    if (goalOf(P, S) && S.yr.goal !== 'ok') S.yr.goal = 'fail';
    if (S.yr.rest && goalOf(P, S)) S.yr.goal = 'fail';
    if (P.hooks.semEnd) P.hooks.semEnd(S, P.CAL.sems.length - 1, api(P, S));
    if (P.hooks.yearClose) P.hooks.yearClose(S, api(P, S));
    S.queue.push({ kind: 'yearEnd' });
  }
  function semesterTurn(P, S, i) {
    if (P.hooks.semEnd) P.hooks.semEnd(S, i - 1, api(P, S));
    if (S.yr.pay && !S.yr['pay' + i]) { S.yr['pay' + i] = 1; S.coin = r1(S.coin + S.yr.pay / 2); }
    // 첫 해 둘째 반기 첫 주: 새 학기 일이 바로 둘 들어온다(손을 떼면 방학 뒤 곧 쌓이기 시작하게)
    if (!S.sick && S.si === 0 && i === 1 && S.tut >= P.TUTORIAL.length && !S.fired.sem2Tasks) {
      S.fired.sem2Tasks = 1;
      var rk = Object.keys(P.TASKS).sort(function (a, b) { return (P.BAL.rates[b] || 0) - (P.BAL.rates[a] || 0); }).slice(0, P.BAL.sem2Tasks || 2);
      spawnList(P, S, rk);
    }
    if (S.cardsKey === S.si + ':' + i) return; // 이 반기 카드는 이미 골랐음
    S.cards = [];
    if (S.si === 0 && S.tut < P.TUTORIAL.length) {
      // 안내를 다 못 했으면 남은 단계는 저절로 지나가고 체력이 듭니다
      var left = P.TUTORIAL.length - S.tut;
      S.res[hpId(P)] = clampRes(P, hpId(P), S.res[hpId(P)] - left * 3);
      while (S.tut < P.TUTORIAL.length) tutStep(P, S, true);
    }
    if (!S.sick && S.tut >= P.TUTORIAL.length && S.fired.firstSem) pushShop(P, S);
    if (!S.sick && cardsOpen(P, S, i)) S.queue.push({ kind: 'cards', sem: i, first: S.si === 0 && i === 1 && !S.fired.firstSem });
    if (S.si === 0 && i === 1) S.fired.firstSem = true;
  }
  /* 신뢰가 바닥에 닿으면 그 자체가 사건이 된다(한 해 한 번씩) */
  function lowCheck(P, S) {
    if (S.yr.rest) return;
    (P.LOW || []).forEach(function (l) {
      var v = l.res === 'coin' ? (S.coin || 0) : S.res[l.res];
      if (v >= l.below || S.yr['low:' + l.res]) return;
      S.yr['low:' + l.res] = 1;
      S.queue.push({ kind: 'low', id: l.res });
    });
  }
  function weekMatch(P, S, x) {
    if (x.week !== S.w) return false;
    if (x.stage !== undefined) return x.stage === P.STAGES[S.si].id || x.stage === S.si;
    return false;
  }
  function fireWeek(P, S) {
    var st = P.STAGES[S.si];
    (P.DILEMMAS || []).forEach(function (d) {
      if (!S.fired['d:' + d.id] && weekMatch(P, S, d) && (!d.cond || d.cond(S))) { S.fired['d:' + d.id] = 1; S.queue.push({ kind: 'dilemma', id: d.id }); }
    });
    (P.EVENTS || []).forEach(function (e) {
      if (S.fired['e:' + e.id] || !weekMatch(P, S, e) || (e.cond && !e.cond(S))) return;
      S.fired['e:' + e.id] = 1;
      if (e.choices) S.queue.push({ kind: 'event', id: e.id });
      else { applyFx(P, S, e.fx); if (e.spawn) spawnList(P, S, e.spawn); if (e.flag) S.flags[e.flag] = true; news(P, S, e.text, 'event'); }
    });
    if (P.CROSS && st.id === P.CROSS.stage && !S.path && P.CROSS.week === S.w) S.queue.push({ kind: 'cross' });
    if (S.path && P.CROSS) {
      var p = find(P.CROSS.paths, S.path);
      (p.events || []).forEach(function (e) {
        if (S.fired['p:' + e.id] || !weekMatch(P, S, e)) return;
        S.fired['p:' + e.id] = 1; S.queue.push({ kind: 'pathEvent', id: e.id });
      });
    }
    fireMore(P, S);
    (P.WARN_EVENTS || []).forEach(function (e) {
      if (e.week !== S.w) return;
      if (e.cond ? !e.cond(S) : S.assign[e.group] !== e.opt) return;
      if (e.stages && e.stages.indexOf(st.id) < 0) return;
      if (S.fired['w:' + e.id + ':' + S.si]) return;
      S.fired['w:' + e.id + ':' + S.si] = 1;
      if (e.p !== undefined && rnd(S) >= e.p) { if (e.okText) news(P, S, e.okText, 'good'); return; }
      applyFx(P, S, e.fx); spawnList(P, S, e.spawn || []);
      news(P, S, (P.T.warnTag ? P.T.warnTag + ' · ' : '') + e.text, 'warn');
      S.lastWarn = e.id;
    });
  }

  /* 4차: 사람 이야기, 주말 한 컷, 행사 날 */
  function moreMatch(P, S, x) {
    if (x.week !== S.w) return false;
    if (x.stage === undefined || x.stage === null) return true;
    return x.stage === P.STAGES[S.si].id || x.stage === S.si;
  }
  /* 안내 중에 온 주말·이야기·행사·가게·둘째 딜레마는 S.defer 에 두었다가 안내가 끝난 뒤 그해 남은 주에 나눠 낸다 */
  function put(S, q, P) { if (S._tutNow || (P && q.kind === 'weekend' && quiet(P, S))) (S.defer = S.defer || []).push(q); else S.queue.push(q); }
  var QUIET = 13; // 안내가 끝난 뒤 이만큼의 주(1×로 30초쯤)는 체력을 채워 주는 창(주말·가게)을 내지 않는다
  function quiet(P, S) { return S.si === 0 && S.fired.tutEndW !== undefined && S.w < S.fired.tutEndW + QUIET; }
  function releaseDefer(P, S) {
    var d = S.defer; if (!d || !d.length) return;
    if (S.w < (S.deferAt || 0)) return;
    var qi = 0; if (quiet(P, S)) { while (qi < d.length && (d[qi].kind === 'weekend' || d[qi].kind === 'shop')) qi++; if (qi >= d.length) return; }
    var q = d.splice(qi, 1)[0];
    if (!(q.kind === 'shop' && S.queue.some(function (x) { return x.kind === 'shop'; }))) S.queue.push(q);
    S.deferAt = S.w + Math.max(2, Math.floor((WPY(P) - S.w) / (d.length + 1)));
  }
  function fireMore(P, S) {
    var M = P.MORE; if (!M || S.yr.rest) return;
    (M.ARCS || []).forEach(function (a) {
      if (S.fired['a:' + a.id] || !moreMatch(P, S, a) || (a.cond && !a.cond(S))) return;
      S.fired['a:' + a.id] = 1; put(S, { kind: 'arc', id: a.id });
    });
    (M.DAYS || []).forEach(function (d) {
      if (S.fired['y:' + d.id + ':' + S.si] || !moreMatch(P, S, d) || (d.cond && !d.cond(S)) || (P.hooks.dayOk && !P.hooks.dayOk(S, d))) return;
      S.fired['y:' + d.id + ':' + S.si] = 1; put(S, { kind: 'day', id: d.id, step: 0 });
    });
    var WK = M.WEEKEND;
    if (WK && (WK.weeks || []).indexOf(S.w) >= 0 && !S.fired['k:' + S.si + ':' + S.w]) {
      S.fired['k:' + S.si + ':' + S.w] = 1;
      var pool = WK.opts.map(function (o) { return o.id; }), pickd = [];
      while (pickd.length < Math.min(3, WK.opts.length)) { var i = Math.floor(rnd(S) * pool.length); pickd.push(pool.splice(i, 1)[0]); }
      put(S, { kind: 'weekend', opts: pickd }, P);
    }
  }
  function relDelta(P, c) {
    if (typeof c.rel === 'number') return c.rel;
    var hp = hpId(P), fx = c.fx || {}, d = 0, sum = 0;
    Object.keys(fx).forEach(function (k) { if (k !== hp && k !== 'coin' && typeof fx[k] === 'number') sum += fx[k]; });
    if (c.flag) d++;
    if ((fx[hp] || 0) < 0) d++;
    if (sum < 0) d--;
    return clamp(d, -1, 2);
  }
  function person(P, id) { return find(P.MORE && P.MORE.PEOPLE, id); }

  /* ---------- 카드 비용 ---------- */
  function cardCost(P, S, ids) {
    var B = P.BAL, pos = 0, neg = 0, n = 0, cm = mods(P, S).cardCost;
    ids.forEach(function (id) { var c = find(P.CARDS, id); if (!c) return; if (c.cost > 0) { pos += c.cost * (cm[id] || 1) * (B.cardMul || 1); n++; } else neg += c.cost; });
    var over = Math.max(0, n - B.overlapFrom + 1);
    return pos * (1 + B.overlapRate * over) + neg;
  }

  /* ---------- 손으로 하는 일 ---------- */
  function tutStep(P, S, auto) {
    var t = P.TUTORIAL[S.tut]; if (!t) return;
    var n = P.TUTORIAL.length, TW = tutWeeks(P), w0 = Math.floor(S.tut * TW / n), w1 = Math.floor((S.tut + 1) * TW / n);
    S.tut++;
    S.scene[t.scene || t.id] = 1;
    if (!auto) applyFx(P, S, P.BAL.tutFx || {});
    if (P.hooks.tut) P.hooks.tut(S, t, api(P, S));
    if (!auto && t.name) news(P, S, t.name + (P.T.tutDone ? ' · ' + P.T.tutDone : ''), '');
    // 누른 만큼 달력이 넘어갑니다. 안내 중에는 할 일이 쌓이지 않고 딜레마만 옵니다.
    if (!auto) for (var w = w0; w < w1; w++) {
      (P.DILEMMAS || []).forEach(function (d) {
        if (!S.fired['d:' + d.id] && weekMatch(P, S, d) && (!d.cond || d.cond(S))) {
          S.fired['d:' + d.id] = 1;
          if (!S.fired.tutDlg) { S.fired.tutDlg = 1; S.queue.push({ kind: 'dilemma', id: d.id }); } // 안내 중에는 첫 딜레마 하나만
          else (S.defer = S.defer || []).push({ kind: 'dilemma', id: d.id });
        }
      });
      S._tutNow = 1; fireMore(P, S); S._tutNow = 0;
      if (P.hooks.everyWeek) P.hooks.everyWeek(S, api(P, S));
      advance(P, S);
    }
    if (S.tut >= n && !S.fired.firstSem && S.si === 0) {
      S.fired.firstSem = true; S.fired.tutEndW = S.w;
      var si = Math.min(P.CAL.sems.length - 1, 1);
      if (shopOpen(P, S)) (S.defer = S.defer || []).push({ kind: 'shop' });
      if (S.defer && S.defer.length) S.deferAt = S.w + Math.max(2, Math.floor((WPY(P) - S.w) / (S.defer.length + 1)));
      if (cardsOpen(P, S, si)) S.queue.push({ kind: 'cards', sem: si, first: true });
      else S.queue.push({ kind: 'note', head: P.T.firstSemHead || P.T.firstHead, text: P.T.firstSemBody || P.T.firstBody, first: true });
    }
    return t;
  }
  function taskCost(P, S, t, mode) {
    var T = P.TASKS[t.k], m = mods(P, S), sh = shiftOf(P, S);
    var c = (T[mode].hp || 0) * (m.cost[t.k] || 1) * (m.cost.all || 1) * (t.big ? 1.5 : 1);
    if (sh) c *= Math.max(0.5, sh.cost);
    return r1(c);
  }
  function doTask(P, S, id, mode) {
    var t = null, i;
    for (i = 0; i < S.tasks.length; i++) if (S.tasks[i].id === id) { t = S.tasks[i]; break; }
    if (!t) return null;
    S.tasks.splice(i, 1);
    var T = P.TASKS[t.k], fx = copy(T[mode]), m = mods(P, S), res = [];
    var risk = fx.risk; delete fx.risk;
    if (t.over) { Object.keys(fx).forEach(function (k) { if (typeof fx[k] === 'number' && fx[k] > 0) delete fx[k]; }); risk = null; }
    fx.hp = taskCost(P, S, t, mode);
    if (hpId(P) !== 'hp') { fx[hpId(P)] = fx.hp; delete fx.hp; }
    if (mode === 'good' && m.goodBonus[t.k]) Object.keys(m.goodBonus[t.k]).forEach(function (k) { fx[k] = (fx[k] || 0) + m.goodBonus[t.k][k]; });
    res = applyFx(P, S, fx); if (S.dbg) { S.dbg.task += -(fx[hpId(P)] || 0); S.dbg.n++; if (t.big) S.dbg.big++; }
    S.yr[mode === 'good' ? 'good' : 'quick']++;
    var bad = null;
    if (risk && rnd(S) < risk.p * m.risk) {
      var rf = copy(risk); delete rf.p; delete rf.news;
      var sp = rf.spawn; delete rf.spawn;
      applyFx(P, S, rf, false, res);
      S.later.push({ at: S.w + 2 + Math.floor(rnd(S) * 3), k: sp || t.k, news: P.T.lateTask || '' });
      bad = risk.news || (t.title + ' · ' + (P.T.riskHit || ''));
      news(P, S, bad, 'bad');
    }
    if (P.hooks.task) P.hooks.task(S, t, mode, api(P, S));
    if (mode === 'good' && t.big) applyFx(P, S, T.good && Object.keys(T.good).reduce(function (o, k) { if (k !== 'hp' && typeof T.good[k] === 'number' && T.good[k] > 0) o[k] = T.good[k] * 0.5; return o; }, {}), false, res);
    goalCheck(P, S);
    if (!S.sick && S.res[hpId(P)] <= 0 && !S.queue.some(function (q) { return q.kind === 'collapse'; })) S.queue.unshift({ kind: 'collapse' });
    return { fx: res, bad: bad, task: t };
  }

  /* ---------- 창(대기열) ---------- */
  /* 자동 진행: 이번 주에 대신 처리할 할 일 하나. 온 지 autoWait 주가 지난 일 가운데 마감이 가까운 것부터.
     체력이 autoGood 이상이면 제대로, autoQuick 이상이면 빨리, 그 아래면 손대지 않는다. 고르는 창은 사람 몫이다. */
  function autoPick(P, S) {
    if (!S.auto || S.queue.length || S.ended || S.sick || tutOn(P, S)) return null;
    var B = P.BAL, wait = B.autoWait === undefined ? 1 : B.autoWait, hp = S.res[hpId(P)];
    var mode = hp >= (B.autoGood || 50) ? 'good' : hp >= (B.autoQuick || 25) ? 'quick' : null;
    if (!mode) return null;
    var c = S.tasks.filter(function (t) { return t.over || t.due - t.left > wait; }).sort(function (a, b) { return a.left - b.left || a.id - b.id; })[0];
    return c ? { id: c.id, mode: mode } : null;
  }
  function head(S) { return S.queue[0] || null; }
  function lookup(P, S, q) {
    if (q.kind === 'dilemma') return find(P.DILEMMAS, q.id);
    if (q.kind === 'event') return find(P.EVENTS, q.id);
    if (q.kind === 'pathEvent') return find(find(P.CROSS.paths, S.path).events, q.id);
    if (q.kind === 'custom') return P.hooks.custom[q.id].view(S, q.data, api(P, S));
    if (q.kind === 'low') return find((P.LOW || []).map(function (l) { l.id = l.res; return l; }), q.id);
    if (q.kind === 'note') return { title: q.head, text: q.text, choices: [{ label: P.T.ok || '', fx: {} }] };
    if (q.kind === 'arc') return find(P.MORE.ARCS, q.id);
    if (q.kind === 'day') { var dy = find(P.MORE.DAYS, q.id), sp = dy.steps[q.step || 0]; return { title: dy.name, tag: dy.name, text: sp.text, choices: sp.choices, day: dy, step: q.step || 0, last: (q.step || 0) >= dy.steps.length - 1 }; }
    if (q.kind === 'weekend') { var WK = P.MORE.WEEKEND; return { title: WK.head, choices: q.opts.map(function (id) { var o = find(WK.opts, id); return { label: o.name, fx: o.fx, icon: o.icon, id: o.id }; }) }; }
    return null;
  }
  function resolveOut(P, S, c) {
    var lines = [], res = [];
    applyFx(P, S, c.fx, false, res);
    if (c.flag) S.flags[c.flag] = true;
    if (c.spawn) spawnList(P, S, c.spawn);
    if (c.out) {
      var r = rnd(S), acc = 0, o = c.out[c.out.length - 1];
      for (var i = 0; i < c.out.length; i++) { acc += c.out[i].p; if (r < acc) { o = c.out[i]; break; } }
      if (o.delay) { S.later.push({ at: S.w + o.delay, fx: o.fx, flag: o.flag, news: o.news }); }
      else {
        applyFx(P, S, o.fx, false, res);
        if (o.flag) S.flags[o.flag] = true;
        if (o.spawn) spawnList(P, S, o.spawn);
        if (o.news) lines.push(o.news);
      }
    }
    return { fx: res, lines: lines };
  }
  /* 대기열 맨 앞 창에 답한다. a 는 창마다 다르다(고른 번호, 카드 목록, 배정 묶음 등). */
  function answer(P, S, a) {
    var q = S.queue.shift(); if (!q) return null;
    var A = api(P, S), r = { fx: [], lines: [] };
    if (q.kind === 'dilemma' || q.kind === 'event' || q.kind === 'pathEvent' || q.kind === 'low') {
      var d = lookup(P, S, q), c = (d.choices || [{ fx: d.fx, out: d.out }])[a || 0];
      if (d.title && q.kind !== 'event') news(P, S, d.title, 'event');
      r = resolveOut(P, S, c);
      r.lines.forEach(function (l) { news(P, S, l, 'event'); });
      if (P.hooks.dilemmaDone) P.hooks.dilemmaDone(S, d, a, A);
    } else if (q.kind === 'arc') {
      var ar = lookup(P, S, q), ac = ar.choices[a || 0];
      news(P, S, ar.title, 'event');
      r = resolveOut(P, S, ac);
      r.lines.forEach(function (l) { news(P, S, l, 'event'); });
      if (ac.note) news(P, S, ac.note, 'info');
      var who = ar.who, before = S.rel[who] === undefined ? 2 : S.rel[who];
      S.rel[who] = clamp(before + relDelta(P, ac), 0, 5);
      (S.arcLog[who] = S.arcLog[who] || []).push(ac.label);
      r.rel = { who: who, from: before, to: S.rel[who] };
      if (ar.photo) photo(P, S, ar.photo);
    } else if (q.kind === 'day') {
      var dv = lookup(P, S, q), dc = dv.choices[a || 0];
      r = resolveOut(P, S, dc);
      r.lines.forEach(function (l) { news(P, S, l, 'event'); });
      if (!dv.last) S.queue.unshift({ kind: 'day', id: q.id, step: dv.step + 1 });
      else { news(P, S, dv.day.news, 'good'); photo(P, S, dv.day.photo, true); r.dayEnd = dv.day.id; }
    } else if (q.kind === 'weekend') {
      var WK = P.MORE.WEEKEND, wo = find(WK.opts, q.opts[a || 0]);
      r = { fx: applyFx(P, S, wo.fx), lines: [] };
      S.track[wo.track] = (S.track[wo.track] || 0) + 1;
      var ln = wo.lines && wo.lines.length ? wo.lines[Math.floor(rnd(S) * wo.lines.length)] : wo.name;
      news(P, S, ln, 'info'); r.lines = [ln]; r.bubble = wo.bubble; r.weekend = wo.id;
    } else if (q.kind === 'shop') {
      (a || []).forEach(function (id) { buy(P, S, id); });
    } else if (q.kind === 'note') {
      r = { fx: [], lines: [] };
    } else if (q.kind === 'custom') {
      r = P.hooks.custom[q.id].choose(S, q.data, a, A) || r;
    } else if (q.kind === 'cards') {
      var ok = availableCards(P, S, q.sem).map(function (c) { return c.id; });
      S.cards = (a || []).filter(function (id) { return ok.indexOf(id) >= 0; }).slice(0, slots(P, S));
      S.cardsKey = S.si + ':' + q.sem;
      S.yr.cards = S.yr.cards.concat(S.cards);
    } else if (q.kind === 'assign') {
      Object.keys(a || {}).forEach(function (g) { S.assign[g] = a[g]; });
      (P.ASSIGN.groups || []).forEach(function (g) { var o = find(g.opts, S.assign[g.id]); if (o && o.gain && groupOpen(P, S, g)) applyFx(P, S, o.gain); });
    } else if (q.kind === 'cross') {
      var p = find(P.CROSS.paths, a);
      if (!p || (p.need && !p.need.ok(S))) { p = P.CROSS.paths.filter(function (x) { return !x.need || x.need.ok(S); })[0] || P.CROSS.paths[0]; a = p.id; } // 아무 길도 안 열렸으면 첫 길
      S.path = a;
      news(P, S, p.name, 'year');
      if (p.onPick) applyFx(P, S, p.onPick);
      if (P.hooks.cross) P.hooks.cross(S, p, A);
    } else if (q.kind === 'collapse' && S.sick > 0) {
      // 쉬는 중에 남아 있던 쓰러짐 창은 아무 일 없이 닫는다
    } else if (q.kind === 'collapse') {
      S.collapses++; S.yr.col++;
      S.res[hpId(P)] = 0;
      clearHand(P, S);
      if (a === 'sick' && !S.sickUsed) {
        S.sickUsed = true; S.sickTotal++; S.sick = P.BAL.sickWeeks; S.cards = [];
        if (P.BAL.sickCoin) applyFx(P, S, { coin: P.BAL.sickCoin }); // 대신 맡아 줄 사람에게 드는 돈
        news(P, S, P.T.sickNews || '', 'bad');
      } else {
        S.rests.push(S.si); S.res[hpId(P)] = P.BAL.leaveHp; S.cards = []; S.tasks = []; S.later = [];
        S.calm = S.w + 2;
        if (S.yr.rest !== true) S.yr.rest = P.BAL.leaveTo === 'sem' ? 'sem' : true;
        news(P, S, P.T.leaveNews || '', 'bad');
        if (P.BAL.leaveTo === 'sem') {
          var nx = P.CAL.sems.filter(function (s) { return s.at > S.w; })[0];
          if (P.hooks.leaveWeeks) P.hooks.leaveWeeks(S, S.w, nx ? nx.at : WPY(P), A);
          S.w = nx ? nx.at : WPY(P); S.calm = S.w + 2;
          S.restSem = (S.restSem || 0) + 1;
          if (nx) { S.queue = S.queue.filter(function (x) { return x.kind !== 'cards'; }); if (cardsOpen(P, S, P.CAL.sems.indexOf(nx))) S.queue.push({ kind: 'cards', sem: P.CAL.sems.indexOf(nx) }); }
          else pushYearEnd(P, S);
        } else {
          if (P.hooks.leaveWeeks) P.hooks.leaveWeeks(S, S.w, WPY(P), A);
          S.yr.rest = true; S.w = WPY(P);
          S.queue = S.queue.filter(function (x) { return x.kind !== 'dilemma' && x.kind !== 'cards'; });
          pushYearEnd(P, S);
        }
      }
    } else if (q.kind === 'yearEnd') {
      // a = 고른 노하우 id
      if (a && S.know.indexOf(a) < 0) S.know.push(a);
      S.hist.push({ si: S.si, rest: S.yr.rest === true, restSem: S.yr.rest === 'sem', line: yearLine(P, S), sick: S.sickUsed, goal: S.yr.goal, col: S.yr.col });
      if (S.si >= P.STAGES.length - 1) { S.ended = true; S.queue.unshift({ kind: 'ending' }); if (P.hooks.ending) P.hooks.ending(S, A); }
      else S.queue.unshift({ kind: 'skip', from: S.si, to: S.si + 1 });
    } else if (q.kind === 'skip') {
      var lines = skipYears(P, S, q.from, q.to);
      S.si = q.to; S.tasks = []; S.sick = 0;
      yearOpen(P, S, false);
      r.lines = lines.concat(S.openLines || []);
    } else if (q.kind === 'ending') {
      S.queue.unshift(q); // 결말은 닫히지 않는다
    }
    goalCheck(P, S);
    hold(P, S);
    if (!S.sick && S.res[hpId(P)] <= 0 && q.kind !== 'collapse' && q.kind !== 'skip' && !S.ended && !S.queue.some(function (x) { return x.kind === 'collapse'; })) S.queue.unshift({ kind: 'collapse' });
    return r;
  }

  function yearLine(P, S) { return P.hooks.yearLine ? P.hooks.yearLine(S) : ''; }

  /* ---------- 해 마침 정보(화면이 읽음) ---------- */
  function yearEndInfo(P, S) {
    var A = api(P, S);
    var rows = P.hooks.yearRows ? P.hooks.yearRows(S, A) : [];
    var letter = S.yr.rest === true ? (P.hooks.restLetter ? P.hooks.restLetter(S, A) : '') : P.hooks.letter ? P.hooks.letter(S, A) : '';
    var lastY = S.si >= P.STAGES.length - 1;
    if (lastY) S.yr.offer = [];
    if (!S.yr.offer) {
      var pool = P.KNOWHOW.filter(function (k) { return S.know.indexOf(k.id) < 0; }), offer = [];
      while (pool.length && offer.length < 3) offer.push(pool.splice(Math.floor(rnd(S) * pool.length), 1)[0].id);
      S.yr.offer = offer;
    }
    S.yr.offer = S.yr.offer.filter(function (id) { return S.know.indexOf(id) < 0; });
    var g = goalOf(P, S);
    return { rows: rows, letter: letter, offer: S.yr.offer, last: lastY, goal: g ? { text: g.text, ok: S.yr.goal === 'ok' } : null };
  }

  /* ---------- 대표 해 사이 세월 ---------- */
  function skipInfo(P, S, from, to) {
    var a = P.STAGES[from], b = P.STAGES[to];
    var gap = (b.year !== undefined && a.year !== undefined) ? (b.year - a.year - 1) : 0;
    return { from: a, to: b, gap: gap, text: (P.SKIP && P.SKIP(a, b)) || '' };
  }
  function skipYears(P, S, from, to) {
    var info = skipInfo(P, S, from, to), n = info.gap, lines = [];
    var lr = lvRes(P);
    if (n > 0) {
      // 직전 해의 습관으로 쌓이는 양을 셈
      var y = S.yr, tot = y.good + y.quick + y.miss || 1;
      var care = (y.good + 0.5 * y.quick) / tot;            // 제대로 한 비율
      var rest = y.rest || y.cards.indexOf((find(P.CARDS, 'rest') || {}).id) >= 0;
      if (lr) {
        var lv0 = level(P, S), yr0 = y.rest === true ? 0 : (S.res[lr.id] - y.start[lr.id]);
        var yearGain = Math.max(2, Math.min(yr0 * 0.35, P.BAL.skipCap || 14) + 3 * care);
        S.res[lr.id] = clampRes(P, lr.id, S.res[lr.id] + yearGain * n);
        var lv1 = level(P, S);
        lines.push([lr.name, lv1 > lv0 ? lv0 + (P.T.stage || '') + (P.T.from || '에서 ') + lv1 + (P.T.stage || '') + (P.T.to || '로') : lv1 + (P.T.stage || '')]);
      }
      if (P.hooks.skip) P.hooks.skip(S, n, info, lines, { care: care, rest: rest, avgHp: y.n ? y.hpSum / y.n : 50 }, api(P, S));
    } else if (P.hooks.skip) P.hooks.skip(S, 0, info, lines, {}, api(P, S));
    var hp = hpId(P);
    S.res[hp] = clampRes(P, hp, Math.max(S.res[hp], P.BAL.yearHp || 75));
    S.skipLines = lines;
    return lines;
  }

  /* ---------- 미리보기 문구 ---------- */
  function resName(P, k) { var r = find(P.RES, k); if (r) return r.name; var c = find(P.CNT || [], k); if (c) return c.name; if (k === 'coin' && P.MORE && P.MORE.WALLET) return P.MORE.WALLET.name || ''; return (P.T.names && P.T.names[k]) || ''; }
  function fxText(P, fx, sep) {
    if (!fx) return '';
    return Object.keys(fx).filter(function (k) { return typeof fx[k] === 'number' && fx[k] && resName(P, k); }).map(function (k) {
      var v = fx[k]; return resName(P, k) + ' ' + (v > 0 ? '+' : '−') + Math.abs(r1(v)) + (k === 'coin' && P.MORE && P.MORE.WALLET ? P.MORE.WALLET.unit || '' : '');
    }).join(sep || ' · ');
  }
  /* 선택지 아래 한 줄: 지금 받는 것 · 나중에 올 수 있는 것(확률). 같은 자원이 한 묶음 안에서 겹치지 않는다. */
  function choicePreview(P, c) {
    var parts = [];
    var a = fxText(P, c.fx, ', '); if (a) parts.push(a);
    if (c.out) {
      var now = [], later = [];
      c.out.slice().sort(function (x, y) { return y.p - x.p; }).forEach(function (x) {
        var t = fxText(P, x.fx, ', '); if (!t) return;
        var s = (x.p < 1 ? Math.round(x.p * 100) + '% ' : '') + t;
        (x.delay ? later : now).push(s);
      });
      if (now.length) parts.push(now.join(' / '));
      if (later.length) parts.push((P.T.laterWord || '나중에') + ' ' + later.join(' / '));
    }
    if (!parts.length && P.T.nothing) parts.push(P.T.nothing);
    if (c.note) parts.push(c.note);
    return parts.filter(Boolean).join(' · ');
  }

  /* ---------- 지난 기록용 ---------- */
  function summary(P, S) {
    var title = P.hooks.title ? P.hooks.title(S) : '';
    return { mode: P.id, title: title, path: S.path, rests: S.rests.length, sick: S.sickTotal, at: Date.now(), goals: goalCount(P, S) };
  }

  function goalCount(P, S) {
    var ok = S.hist.filter(function (h) { return h.goal === 'ok'; }).length, all = P.GOALS ? P.STAGES.filter(function (st) { return P.GOALS[st.id]; }).length : 0;
    return { ok: ok, all: all };
  }
  function api(P, S) {
    return {
      rnd: function () { return rnd(S); }, pick: function (a) { return pick(S, a); },
      news: function (t, c) { news(P, S, t, c); }, fx: function (fx) { return applyFx(P, S, fx); },
      spawn: function (k) { spawnList(P, S, [k]); }, queue: function (q, front) { if (front) S.queue.unshift(q); else S.queue.push(q); },
      level: function () { return level(P, S); }, month: function () { return month(P, S.w); }, stage: function () { return P.STAGES[S.si]; },
      later: function (x) { S.later.push(x); }, goals: function () { return goalCount(P, S); }, tutOn: function () { return tutOn(P, S); },
      shift: function () { return shiftOf(P, S); }, vac: function () { return isVac(P, S.w); }, mods: function () { return mods(P, S); },
      clamp: clamp, r1: r1, find: find, P: P, S: S
    };
  }

  var FPCore = {
    newGame: newGame, tick: tick, answer: answer, head: head, lookup: lookup, doTask: doTask, autoPick: autoPick, tutStep: tutStep,
    taskCost: taskCost, cardCost: cardCost, availableCards: availableCards, mods: mods, level: level, month: month,
    isVac: isVac, shiftOf: shiftOf, semIdx: semIdx, dateText: dateText, fxText: fxText, choicePreview: choicePreview,
    yearEndInfo: yearEndInfo, skipInfo: skipInfo, summary: summary, api: api, hpId: hpId, lvRes: lvRes, find: find,
    WPY: WPY, r1: r1, clamp: clamp, rnd: rnd, groupOpen: groupOpen, stageOf: stageOf, resName: resName,
    slots: slots, tutOn: tutOn, goalNow: goalNow, goalCount: goalCount, goalCheck: goalCheck,
    fix: fix, buy: buy, shopList: shopList, photo: photo, hold: hold, sidx: sidx, person: person
  };
  root.FPCore = FPCore;
  if (typeof module !== 'undefined' && module.exports) module.exports = FPCore;
})(typeof window !== 'undefined' ? window : globalThis);
