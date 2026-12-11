/* 잡 타이쿤 화면 연결: 규칙 엔진(FPCore) + 모드 묶음(P) + 장면 묶음(DEF) 을 한 화면으로 묶는다.
   모드 낱말은 모두 P.T 에서 읽고, 여기에는 어느 모드에도 쓰는 말(소리, 닫기 같은 것)만 둔다. */
(function (root) {
  'use strict';
  var E = { otherJob: '다른 직업 해 보기', home: '잡 타이쿤', more: '더보기', sound: '소리', on: '켜짐', off: '꺼짐', close: '닫기',
    restart: '새로 시작', toTitle: '처음 화면', week: '주', confirmNew: '지금 판을 지우고 새로 시작합니다', sickNow: '쉬는 중', more2: '그 밖에',
    timeline: '걸어온 길', records: '쌓인 기록', skipYears: '해가 지났습니다', perWeek: '주마다', none: '없음',
    goalHead: '올해 목표', goalOk: '이룸', goalFail: '못 이룸', slots: '고른 칸', locked: '잠김', need: '필요', now: '지금', grade: '목표 달성',
    done: '마쳤습니다', from: '에서', to: '로', slow: '일이 오면 1×로', auto: '자동', autoOn: '자동 켬', nearLimit: '한계가 가깝습니다',
    navDeep: '기록', navBook: '도감', album: '사진첩', albumEmpty: '아직 찍은 사진이 없습니다.', shopHead: '가게', shopDone: '다 봤습니다',
    owned: '들임', locked2: '아직', relUp: '사이가 가까워졌습니다', relDown: '사이가 조금 멀어졌습니다', rel: '관계', people: '함께한 사람들',
    prev: '앞', next: '뒤', deco: '방에 들인 것', wallet: '지갑' };
  var lastSp = 1, P, DEF, S, host, speed = 1, acc = 0, last = 0, sheet = null, pickBuf = null, sel = null, opts = {};
  var C = root.FPCore;
  // 소리 파일이 불리지 않아도 게임은 멈추지 않는다.
  if (!root.SFX) root.SFX = { on: false, play: function () {}, set: function () {} };
  var SFX = root.SFX;
  // 1×에서 한 주 2.25초(한 해 약 105초). 모드 묶음의 weekMs 보다 이것이 우선한다.
  var WEEK_MS = { 1: 2250, 3: 750, 8: 280 };
  function toggleAuto() { if (!S || S.ended || C.tutOn(P, S)) return; S.auto = S.auto ? 0 : 1; save(); top(); }
  function slowOn() { try { return localStorage.getItem('jobtycoon.slow') !== '0'; } catch (e) { return true; } }
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return UI.esc(s == null ? '' : s); }
  function ic(n) { return ICONS.names.indexOf(n) >= 0 ? n : 'star'; }
  function icon(n) { return UI.icon(ic(n)); }
  function save() { try { if (S && !S.ended) localStorage.setItem(P.save, JSON.stringify(S)); } catch (e) {} }
  function load() { try { var s = JSON.parse(localStorage.getItem(P.save) || 'null'); return s && s.v === 2 ? C.fix(P, s) : null; } catch (e) { return null; } }
  function records() { try { return JSON.parse(localStorage.getItem('jobtycoon.records') || '[]'); } catch (e) { return []; } }
  function T(k) { return P.T[k] || ''; }
  function josa(w, j) { return root.PACKKIT ? PACKKIT.josa(w, j) : w + j; }
  function eul(w) { return josa(w, '을').slice(String(w).length); }
  function yTitle(st) { return P.yearTitle ? P.yearTitle(st) : st.name; }
  function yLabel(y, st) { return P.yearLabel ? P.yearLabel(y) : (st ? st.name : y + T('year')); }
  function cl(t) { return t && root.PACKKIT ? PACKKIT.clean(t) : t; }
  function fill(t) { return P.hooks.fill && S ? P.hooks.fill(t, S) : t; }
  function stageName(i) { return P.STAGES[i].name; }

  /* ---------- 시작 ---------- */
  function run(o) {
    opts = o; P = o.pack; DEF = o.scene;
    UI.build(o.mount);
    var app = $('app');
    app.insertAdjacentHTML('beforeend', '<div id="full"></div>');
    $('stage').insertAdjacentHTML('beforeend', '<button id="pan" class="btn dark" title="◎">◎</button>');
    var so = o.sceneOpt || {}; sizeClass(so);
    document.body.classList.toggle('coinMain', !!P.coinMain); // 통장이 핵심인 모드는 휴대폰 위 띠에도 통장을 보인다
    host = new SceneHost($('scene'), DEF, so);
    function re() { lastStageH = 0; fitPhone(); sizeClass(host.opt); host.resize(); centerHero(); panBtn(); }
    addEventListener('resize', re);
    if (root.ResizeObserver) { var rt; new ResizeObserver(function () { clearTimeout(rt); rt = setTimeout(re, 60); }).observe($('stage')); }
    bind();
    requestAnimationFrame(loop);
    title();
  }
  /* 화면 크기별 짜임: 휴대폰(폭 720 미만)은 장면 2배(3배는 방의 1/3만 보이고 위아래가 잘린다), PC 는 2배, 폭 1600 이상 3배·UI 1.5배, 2400 이상 4배·UI 2배 */
  function phone() { return innerWidth < 720; }
  function sizeClass(so) {
    var w = innerWidth, sc = phone() ? 2 : w >= 2400 ? 4 : w >= 1600 ? 3 : 2;
    so.minScale = so.maxScale = sc;
    document.body.classList.toggle('ui15', w >= 1600 && w < 2400);
    document.body.classList.toggle('ui2', w >= 2400);
  }
  /* 휴대폰에서는 장면을 주인공 가운데로 맞춘다(끌어서 둘러보기는 그대로) */
  var userPan = 0;
  function centerHero() {
    if (!phone() || !host || !host.canPan() || performance.now() - userPan < 8000) return;
    var me = host.teacher || host.hero || host.me; if (!me) return;
    var lim = DEF.panLimit(host.W), p0 = host.pan || 0;
    var want = Math.max(-lim, Math.min(lim, Math.round(host.W / 2 + p0 - host.screen(me.X, me.Y, 0).x)));
    if (want !== (host.pan || 0)) { host.pan = want; host.resize(); }
  }
  function panBtn() { $('pan').style.display = host.canPan() ? 'block' : 'none'; }

  function title() {
    S = null; speed = 0;
    var sv = load(), rec = records().filter(function (r) { return r.mode === P.id; }).slice(-4).reverse();
    var full = {}; P.TUTORIAL.forEach(function (t) { full[t.scene || t.id] = 1; });
    var fake = { scene: full, res: blankRes(), cnt: {}, w: 0, si: 0, yr: null, fired: {}, flags: {}, rests: [], know: [], path: null };
    host.setState(P.hooks.sceneState ? P.hooks.sceneState(fake) : {});
    if (DEF.populate) DEF.populate(host, P.populate ? P.populate(fake, false) : {});
    $('full').innerHTML = '<div class="titlebox panel">' +
      '<div class="tt">' + esc(P.TITLE.title) + '</div><div class="ts">' + esc(P.TITLE.sub) + '</div>' +
      '<p class="tq">' + esc(P.TITLE.question) + '</p>' +
      '<div class="tb"><button class="btn pri" data-go="new">' + esc(T('start')) + '</button>' +
      (sv ? '<button class="btn dark" data-go="cont">' + esc(T('cont')) + '<small>' + esc(C.dateText(P, sv)) + '</small></button>' : '') + '</div>' +
      (rec.length ? '<div class="trec"><b>' + esc(T('records')) + '</b>' + rec.map(function (r) { return '<div>' + esc(r.title) + (r.date ? ' <small>' + esc(r.date) + '</small>' : '') + '</div>'; }).join('') + '</div>' : '') +
      '<a class="back" href="' + (opts.home || '../index.html') + '">' + E.home + '</a></div>';
    $('full').className = 'on dim';
    top(); leftPanel(); newsBar(); glow();
  }
  function blankRes() { var r = {}; P.RES.forEach(function (x) { r[x.id] = x.start; }); return r; }
  function begin(cont) {
    S = cont ? load() : C.newGame(P, (Date.now() & 0x7fffffff) | 1);
    if (!S) S = C.newGame(P, (Date.now() & 0x7fffffff) | 1);
    $('full').className = ''; $('full').innerHTML = '';
    speed = 1; last = performance.now(); acc = 0;
    host.sigReady = false; host.shown = {};
    syncScene(true);
    if (DEF.populate) DEF.populate(host, P.populate ? P.populate(S, false) : {});
    userPan = 0; centerHero(); panBtn();
    render(); save();
    SFX.play('tap');
  }

  /* ---------- 흐름 ---------- */
  function loop(now) {
    var dt = Math.min(100, now - last); last = now;
    if (S) {
      if (S.sick > 0 && C.hold) C.hold(P, S);
      var q = C.head(S);
      if (q) { if (!sheet && $('full').className.indexOf('on') < 0 && (!openKind || openKind !== q.kind + (q.id || '') + S.queue.length)) showQueue(); }
      else if (!S.ended && !sheet && speed > 0 && !C.tutOn(P, S)) {
        acc += dt;
        var ms = (WEEK_MS[speed] || WEEK_MS[1]) * (C.isVac(P, S.w) && !S.tasks.length ? 0.7 : 1); // 일이 없는 방학 주는 조금 빨리 지나간다
        if (acc >= ms) { acc = 0; step(); }
      }
    }
    if (DEF.life) DEF.life(host, now, dt);
    host.frame();
    requestAnimationFrame(loop);
  }
  var urgent = -1, openKind = null, shownAt = 0, shook = {}, hpFlash = 0, limUntil = 0;
  function step() {
    var hp0 = S.res[C.hpId(P)], n0 = S.news.length && S.news[0], tid0 = S.tid, coin0 = S.coin || 0;
    C.tick(P, S);
    // 빨리 감기 중에 새 일이나 창이 오면 1×로 돌아온다
    if (speed > 1 && slowOn() && !S.auto && (S.tid !== tid0 || S.queue.length)) { speed = 1; acc = 0; } // 자동을 켜 두면 창이 뜰 때만 멈춘다
    var hp1 = S.res[C.hpId(P)];
    if (hp1 - hp0 <= -5) UI.float(C.hpId(P), hp1 - hp0);
    if (hp1 - hp0 <= -8) hpFlash = performance.now() + 900; // 빠르게 줄면 체력 막대가 붉게 깜빡인다
    if (S.tasks.some(function (t) { return t.flash; })) { SFX.play('bad'); bub(hero(), Math.random() < 0.5 ? 'cry' : 'angry', 1400); }
    if (S.coinPops) { // 통장 모드: 들어온 돈과 나간 돈을 따로 띄운다
      var cp = S.coinPops; S.coinPops = null;
      if (cp[0] > 0) { pop(hero(), '+' + C.r1(cp[0]), 'coin'); SFX.play('coin'); }
      if (cp[1] < 0) setTimeout(function () { pop(hero(), '' + C.r1(cp[1]), 'coin'); }, 650);
    } else if (S.coin > coin0) { pop(hero(), '+' + C.r1(S.coin - coin0), 'coin'); SFX.play('coin'); }
    if (hp1 < 25 && hp1 > 0 && !S.yr.lowWarn) { // 한계가 가까우면 한 번 1×로 돌아오고 알린다
      S.yr.lowWarn = 1; speed = 1; acc = 0; limUntil = performance.now() + 5000;
      S.news.unshift({ d: C.dateText(P, S), t: E.nearLimit, c: 'warn' }); SFX.play('bad');
    }
    if (S.news[0] !== n0 && S.news[0] && S.news[0].c === 'bad') SFX.play('bad');
    syncScene();
    render(); goalHit();
    if (S.w % 4 === 0) save();
    autoStep();
  }
  /* 자동 진행: 이번 주에 처리할 일 하나를 골라, 그 카드의 단추가 눌리는 모습을 보인 뒤 사람이 누를 때와 같이 처리한다 */
  var autoBusy = 0, autoBlink = 0;
  function autoStep() {
    if (!S || autoBusy) return;
    var a = C.autoPick(P, S); if (!a) return;
    var btn = document.querySelector('#left .task[data-tid="' + a.id + '"] .btn[data-mode="' + a.mode + '"]');
    if (btn) { btn.classList.add('press'); btn.closest('.task').classList.add('pressed'); }
    autoBusy = a.id;
    setTimeout(function () {
      autoBusy = 0;
      if (!S || C.head(S) || !S.tasks.some(function (t) { return t.id === a.id; })) return; // 그 사이 창이 떴으면 다음 주로
      doTask(a.id, a.mode, true);
    }, Math.min(420, (WEEK_MS[speed] || WEEK_MS[1]) * 0.6));
  }
  function goalHit() {
    if (!S || !S.goalHit) return;
    var h = S.goalHit; S.goalHit = null;
    SFX.play('year');
    UI.toast(T('goalDone') + ' · ' + h.text, 3600);
    if (h.know) { var k = C.find(P.KNOWHOW, h.know); UI.toast(T('goalBonus') + ' · ' + k.name, 3600); }
    (h.fx || []).forEach(function (f) { UI.float(f[0], f[1]); });
    render();
  }
  function syncScene(quiet) {
    if (!S) return;
    var st = P.hooks.sceneState ? P.hooks.sceneState(S) : {};
    if (S.deco) st.deco = S.deco.slice();
    if (S.freshDeco) st.fresh = S.freshDeco; // 막 들인 물건
    host.setState(st);
    var sea = seasonOf(C.month(P, Math.min(S.w, C.WPY(P) - 1)));
    if (DEF.setSeason && host._season !== sea) { host._season = sea; try { DEF.setSeason(sea, host); } catch (e) {} }
    var nt = !!(P.night && P.night(S));
    if (DEF.setNight) { if (DEF._night !== nt) DEF.setNight(nt, host); }
    else host.night = nt;
    host.mood = S.res[C.hpId(P)] < 30 ? 'low' : '';
    // 장면 속 사람: 모드가 정한 조건(예: 기다리는 의뢰가 있을 때만 창구에 사람)
    if (P.actorsShown) { var sh = P.actorsShown(S); host.actors.forEach(function (a) { if (a.role && sh[a.role] !== undefined) a.hidden = !sh[a.role]; }); }
    // 쉬는 동안 주인공은 자리에서 잠듭니다
    var me = host.teacher || host.hero || host.me;
    if (me) {
      me.hidden = false;
      if (S.sick > 0) {
        if (!host._zz || performance.now() > host._zz) { host._zz = performance.now() + 1400; host.bubble(me, 'zzz', 1300); }
      } else host._sickWalk = 0;
    }
  }

  /* ---------- 그리기 ---------- */
  function render() { snapPending(); top(); leftPanel(); newsBar(); glow(); fitPhone(); }
  /* 휴대폰 세로 짜임: 화면 높이는 실제 보이는 높이(innerHeight). 장면 칸은 아래 카드가 다 보이도록 30~75% 사이에서 정한다.
     카드가 많으면 장면을 줄여 맨 아래 단추 자리를 지키고, 일이 없으면 장면을 키워 빈 곳을 없앤다. */
  var lastStageH = 0;
  function fitPhone() {
    var H = innerHeight;
    document.documentElement.style.setProperty('--appH', H + 'px');
    if (!phone()) { if (lastStageH) { lastStageH = 0; document.documentElement.style.removeProperty('--stageH'); } return; }
    var mid = $('mid'), left = $('left'); if (!mid || !left) return;
    var cs = getComputedStyle(left), content = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), gap = parseFloat(cs.rowGap) || 0, kids = left.children;
    for (var i = 0; i < kids.length; i++) content += kids[i].offsetHeight + (i ? gap : 0);
    var want = Math.round(Math.max(H * 0.3, Math.min(H * 0.75, mid.clientHeight - content)));
    if (Math.abs(want - lastStageH) < 6) return;
    lastStageH = want; document.documentElement.style.setProperty('--stageH', want + 'px');
  }
  /* 지금 눌러야 하는 것 하나만 빛난다: 창의 확인 단추 > 안내 단추 > 가장 새 할 일의 "제대로" */
  function glow() {
    document.querySelectorAll('.glow').forEach(function (x) { x.classList.remove('glow'); });
    var dv = $('dialog').style.display === 'block', fv = $('full').className.indexOf('on') >= 0, t = null;
    if (fv) t = $('full').querySelector('.btn.pri:not([disabled])');
    else if (dv) t = $('dialog').querySelector('.btn.pri:not([disabled])');
    else {
      t = document.querySelector('#left [data-act="tut"]');
      if (!t) t = document.querySelector('#left .task[data-tid="' + urgent + '"] .btn.good');
    }
    if (t) t.classList.add('glow');
  }
  function top() {
    var ids = S && P.hooks.top ? P.hooks.top(S) : P.RES.map(function (r) { return r.id; });
    // 휴대폰 위 띠는 자원만 두고 누계(호봉·게재 수 같은 것)는 성장 창으로 보낸다. 그 자리에 지갑(통장)
    if (phone() && P.MORE && P.MORE.WALLET) ids = ids.filter(function (id) { return C.find(P.RES, id); });
    var src = S || { res: blankRes(), cnt: {} };
    var stats = ids.map(function (id) {
      var r = C.find(P.RES, id);
      if (r) {
        if (r.hp) return { id: id, icon: r.icon, label: r.name, val: src.res[id], max: r.max, bar: true };
        if (r.stages) return { id: id, icon: r.icon, label: r.name, val: S ? C.level(P, S) : 1, fmt: function (v) { return v + T('stage'); } };
        return { id: id, icon: r.icon, label: r.name, val: src.res[id], bad: src.res[id] < 30 };
      }
      var c = C.find(P.CNT, id) || { name: id };
      return { id: id, icon: c.icon || 'star', label: c.name, val: (src.cnt[id] || 0), fmt: function (v) { return Math.round(v) + (c.unit || ''); } };
    }).map(function (s) { s.icon = ic(s.icon); return s; });
    if (S && P.MORE && P.MORE.WALLET) stats.push({ id: 'coin', icon: 'hobong', label: P.MORE.WALLET.name || E.wallet, val: S.coin || 0, bad: P.coinMain && S.coin < 0, fmt: function (v) { var u = P.MORE.WALLET.unit || ''; return phone() ? Math.round(v) + u.replace(/\s*원$/, '') : C.r1(v) + u; } });
    var when = S ? whenText() : { text: P.TITLE.title };
    var tutNow = !S || C.tutOn(P, S);
    if (S && !tutNow && S.tasks.length && !S.fired.autoHint) { S.fired.autoHint = 1; autoBlink = performance.now() + 1700; } // 안내 뒤 첫 할 일이 오면 한 번 반짝
    UI.top(when, stats, speed, lastSp, { on: !!(S && S.auto), off: tutNow, blink: performance.now() < autoBlink, text: E.auto, onText: E.autoOn });
    var hpEl = document.querySelector('#stats .stat.hp');
    if (hpEl && performance.now() < hpFlash) hpEl.classList.add('flash');
    if (hpEl && performance.now() < limUntil) hpEl.insertAdjacentHTML('beforeend', '<em class="lim">' + esc(E.nearLimit) + '</em>');
    // 위 띠가 두 줄로 넘치면 이름을 접고 아이콘과 숫자만 남긴다(모바일 제외)
    var tp = $('top'); tp.classList.remove('compact');
    if (innerWidth > 600 && tp.scrollHeight > 52) tp.classList.add('compact');
    var ns = P.T.navShort || {}, ph = phone();
    UI.nav([
      { id: 'room', icon: 'room', label: P.T.nav.room, on: !sheet },
      { id: 'growth', icon: 'growth', label: ns.growth || P.T.nav.growth, on: sheet === 'growth' },
      { id: 'deep', icon: 'deep', label: ph ? (ns.deep || E.navDeep) : P.T.nav.deep, on: sheet === 'deep' },
      { id: 'book', icon: 'book', label: ph ? (ns.book || E.navBook) : P.T.nav.book, on: sheet === 'book' },
      { id: 'album', icon: ic('photo') === 'photo' ? 'photo' : 'star', label: E.album, on: sheet === 'album', dot: S && S.albumNew },
      { id: 'more', icon: 'rule', label: E.more, on: sheet === 'more' }
    ]);
  }
  function whenText() {
    var sub = '';
    var sh = C.shiftOf(P, S); if (sh) sub = sh.name;
    else if (C.isVac(P, Math.min(S.w, C.WPY(P) - 1))) sub = T('vacation');
    if (S.sick) sub = E.sickNow;
    return { sub: sub, text: C.dateText(P, S) };
  }
  function newsBar() { UI.news(S ? S.news.slice(0, 3) : []); }
  function leftPanel() {
    if (!S) { UI.left([]); return; }
    var nodes = [];
    if (S.si === 0 && S.tut < P.TUTORIAL.length) {
      var t = P.TUTORIAL[S.tut];
      nodes.push(UI.card({ step: (S.tut + 1) + '/' + P.TUTORIAL.length, head: t.name, icons: [ic(t.icon)], what: t.what, why: t.why, btn: t.btn, act: 'tut' }));
    }
    var g = C.goalNow(P, S);
    if (g && !C.tutOn(P, S)) {
      var pct = Math.max(0, Math.min(1, g.cur / g.target));
      nodes.push(UI.card({ cls: 'goalc', head: E.goalHead, html: '<p class="goal' + (g.state === 'ok' ? ' ok' : '') + '">' + esc(g.text) + (g.state === 'ok' ? ' · ' + E.goalOk : '') + '</p><div class="gbar"><i style="width:' + (g.state === 'ok' ? 100 : Math.round(pct * 100)) + '%"></i>' + (g.state === 'ok' ? '' : '<span>' + Math.round(Math.min(g.cur, g.target)) + ' / ' + g.target + '</span>') + '</div>' }));
    }
    if (S.sick) nodes.push(UI.card({ head: E.sickNow, what: S.sick + E.week }));
    if (S.cards.length) {
      var cost = C.cardCost(P, S, S.cards);
      nodes.push(UI.card({ head: T('semNow'), html: '<p>' + S.cards.map(function (id) { return esc(C.find(P.CARDS, id).name); }).join(' · ') + '</p><p class="why">' + esc(T('semCost')) + ' ' + (cost > 0 ? '−' : '+') + Math.abs(C.r1(cost)) + '</p>' }));
    }
    var ts = S.tasks.slice().sort(function (a, b) { return a.left - b.left || a.id - b.id; });
    urgent = ts.length ? ts[0].id : -1;
    var shown = ts.slice(0, 6);
    if (phone()) shown.reverse(); // 휴대폰: 가장 급한 일이 엄지 가까이(맨 아래)
    shown.forEach(function (t) {
      var K = P.TASKS[t.k];
      var node = UI.task({ id: t.id, icon: ic(K.icon), kind: (t.big ? T('bigTag') + ' · ' : '') + K.name, title: t.title, left: Math.max(0, (t.left + 1) / (t.due + 1)),
        weeks: t.over ? T('overdue') : Math.max(1, t.left + 1) + T('weeksLeft'), good: T('taskGood'), quick: T('taskQuick'),
        goodCost: '−' + Math.abs(C.taskCost(P, S, t, 'good')), quickCost: '−' + Math.abs(C.taskCost(P, S, t, 'quick')) });
      if (t.big) node.classList.add('big');
      if (t.over) { node.classList.add('over'); if (!shook[t.id]) { shook[t.id] = 1; node.classList.add('shake'); } }
      if (!S.fired.hint && nodes.filter(function (n) { return n.classList && n.classList.contains('task'); }).length === 0) {
        node.insertAdjacentHTML('beforeend', '<p class="hint"><b>' + esc(T('taskGood')) + '</b> ' + esc(T('goodHint')) + '<br><b>' + esc(T('taskQuick')) + '</b> ' + esc(T('quickHint')) + '</p>');
        node.classList.add('hinted');
      }
      nodes.push(node);
    });
    if (ts.length > 6) { var m = document.createElement('div'); m.className = 'moretasks'; m.textContent = E.more2 + ' ' + (ts.length - 6); if (phone()) nodes.splice(nodes.length - shown.length, 0, m); else nodes.push(m); }
    UI.left(nodes);
    if (phone()) { var L = $('left'); L.scrollTop = L.scrollHeight; }
  }

  /* ---------- 손으로 하는 일 ---------- */
  function floats(before) {
    P.RES.forEach(function (r) { var d = S.res[r.id] - before.res[r.id]; if (Math.abs(d) >= 0.5) UI.float(r.id, r.stages ? d : d); });
    Object.keys(S.cnt).forEach(function (k) { var d = S.cnt[k] - (before.cnt[k] || 0); if (Math.abs(d) >= 0.5 && document.querySelector('.stat[data-id="' + k + '"]')) UI.float(k, d); });
  }
  function snap() { return { res: JSON.parse(JSON.stringify(S.res)), cnt: JSON.parse(JSON.stringify(S.cnt)) }; }
  function doTut() {
    var b = snap(), t = C.tutStep(P, S);
    if (!t) return;
    SFX.play('drop');
    syncScene();
    if (DEF.populate && P.populate && t.scene === 'desks') DEF.populate(host, P.populate(S, true));
    else if (DEF.populate && !P.populate) DEF.populate(host, {});
    if (host.teacher && P.SPOT && P.SPOT[t.id]) walkTo(P.SPOT[t.id]);
    render(); floats(b); save();
  }
  /* 할 일 자리로 걷기. key 는 자리 이름 하나 또는 차례로 거칠 자리 목록(집 → 길 → 교실처럼). 자리는 DEF[key] 나 DEF.spots[key] */
  function walkTo(key, kind) {
    var keys = [].concat(key), tch = host.teacher; if (!tch) return;
    function leg(i) {
      var sp = DEF[keys[i]] || (DEF.spots && DEF.spots[keys[i]]); if (!sp) return;
      tch._ext = performance.now(); // 장면이 스스로 걷게 하는 모드는 잠시 멈춘다
      tch.go(sp.X, sp.Y, function () {
        tch._at = keys[i];
        if (i + 1 < keys.length) return leg(i + 1);
        tch.pose = 'front0'; tch._ext = performance.now(); bub(tch, kind || 'note', 1300);
      }, true);
    }
    leg(0);
  }
  function hero() { return host.teacher || host.hero || host.me || host.actors[0] || null; }
  function bub(a, kind, ms) { if (!a) return; try { host.bubble(a, kind, ms || 1300); } catch (e) {} }
  function pop(a, text, tone) { if (!a || !host.pop) return; try { host.pop(a, text, tone); } catch (e) {} }
  /* 이야기 속 사람: 장면에 그 역할의 사람이 있으면 그 사람, 없으면 주인공 */
  function roleActor(role) {
    var a = null;
    if (host.actor) { try { a = host.actor(role); } catch (e) { a = null; } }
    if (!a) host.actors.forEach(function (x) { if (!a && x.role === role && !x.hidden) a = x; });
    return a || hero();
  }
  /* 사진첩: 규칙 쪽이 적어 둔 사진(pend)을 지금 장면으로 찍는다 */
  /* 산 물건: 가게 창을 잠깐 걷고 방(주인공 쪽)으로 시점을 옮겨 물건이 놓이는 모습을 보여 준 뒤 사진을 찍고 가게로 돌아온다 */
  function peekBuy(it) {
    var dl = $('dialog'); dl.classList.add('peek'); document.body.classList.add('peeking');
    userPan = 0; centerHero(true);
    UI.toast(it.name, 2400);
    setTimeout(function () { snapPending(); save(); dl.classList.remove('peek'); document.body.classList.remove('peeking'); }, 1100);
  }
  function snapPending() {
    if (!S || !S.album) return;
    var any = false;
    S.album.forEach(function (a) {
      if (!a.pend) return;
      delete a.pend; any = true;
      if (host.snap) { try { a.img = (a.wide ? host.snap(176, 132) : host.snap(96, 72)).toDataURL('image/png'); } catch (e) {} } // 행사 날은 넓게 찍어 버스·만국기가 들어오게
    });
    if (any) { SFX.play('cam'); bub(hero(), 'cam', 1200); }
  }
  /* 계절: 달에 맞춰 장면에 알린다 */
  function seasonOf(m) { return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'fall' : 'winter'; }
  function doTask(id, mode, soft) {
    var b = snap(), r = C.doTask(P, S, id, mode);
    if (!r) return;
    S.fired.hint = 1;
    SFX.play(r.bad ? 'bad' : soft ? (mode === 'good' ? 'soft' : 'softQ') : 'good');
    if (r.bad) UI.toast(r.bad);
    // 머리 위: 제대로는 하트·별과 "+2", 빨리는 땀·점, 뒤탈은 울상
    var kind = r.bad ? 'cry' : mode === 'good' ? (r.task.id % 2 ? 'heart' : 'star') : (r.task.id % 2 ? 'sweat' : 'dots');
    if (P.SPOT && P.SPOT[r.task.k] && host.teacher) walkTo(P.SPOT[r.task.k], kind);
    else bub(hero(), kind, 1300);
    var best = 0; (r.fx || []).forEach(function (f) { if (f[0] !== C.hpId(P) && f[0] !== 'coin' && f[1] > best) best = f[1]; });
    if (mode === 'good' && best >= 0.5) pop(hero(), '+' + C.r1(best), 'good');
    syncScene(); render(); floats(b); save(); goalHit();
  }

  /* ---------- 창 ---------- */
  function showQueue() {
    var q = C.head(S); if (!q) return;
    openKind = q.kind + (q.id || '') + S.queue.length;
    sel = null; shownAt = performance.now();
    var fn = VIEWS[q.kind] || VIEWS.choice;
    fn(q);
    glow();
  }
  function closeDialog() { UI.dialog(null); $('dialog').className = 'panel'; openKind = null; }
  function answer(a, after) {
    var b = snap(), q = C.head(S);
    var r = C.answer(P, S, a);
    closeDialog();
    $('full').className = ''; $('full').innerHTML = '';
    if (r && r.lines && r.lines.length && q.kind !== 'skip') { r.lines.forEach(function (l) { UI.toast(l, 3600); }); }
    if (r && r.rel) {
      var pp = C.person(P, r.rel.who), ra = roleActor(pp && pp.role);
      if (r.rel.to !== r.rel.from) { UI.toast((pp ? pp.name + ' · ' : '') + (r.rel.to > r.rel.from ? E.relUp : E.relDown), 3200); bub(ra, r.rel.to > r.rel.from ? 'heart' : 'sweat', 1600); }
      if (walked && host.walkOut) { try { host.walkOut(walked); } catch (e) {} }
      walked = null;
    }
    if (r && r.bubble) bub(hero(), r.bubble, 1800);
    if (q && q.kind === 'weekend') SFX.play('weekend');
    syncScene(); render(); floats(b); save(); goalHit();
    if (r && r.dayEnd && DEF.setDress) { try { DEF.setDress(null, host); } catch (e) {} }
    if (after) after(r);
  }
  function choicesHtml(list) {
    return '<div class="choices">' + list.map(function (c, i) {
      return '<button class="choice' + (c.off ? ' off' : '') + '" data-choice="' + i + '"' + (c.off ? ' disabled' : '') + '><b>' + (i + 1) + '.</b>' + esc(c.label) + '<span class="pv">' + (c.pv || '') + '</span></button>';
    }).join('') + '</div>';
  }
  var VIEWS = {}, walked = null;
  function hearts(n) { var h = '<span class="relbar">'; for (var i = 0; i < 5; i++) h += '<i class="' + (i < n ? 'on' : '') + '"></i>'; return h + '</span>'; }
  /* 사람 이야기: 딜레마와 같은 창에 이름·말풍선·관계 */
  VIEWS.arc = function (q) {
    var d = C.lookup(P, S, q), pp = C.person(P, d.who) || { name: '', role: '' }, rel = S.rel[d.who] === undefined ? 2 : S.rel[d.who];
    var ch = d.choices.map(function (c) { return { label: c.label, pv: UI.pv(C.choicePreview(P, c)) }; });
    var body = '<div class="who"><div class="face">' + esc(String(pp.name).slice(0, 1)) + '</div><div class="say"><span class="nm">' + esc(pp.name) + hearts(rel) + '</span>' + esc(fill(d.text)) + '</div></div>';
    UI.dialog({ title: d.title, tags: [{ t: d.tag || pp.name, cls: 'kind' }], body: body, choices: ch });
    $('dialog').className = 'panel dlg story';
    var a = roleActor(pp.role);
    if (a === hero() && host.walkIn && pp.role) { try { host.walkIn(pp.role); walked = pp.role; a = roleActor(pp.role); } catch (e) {} }
    bub(a, d.bubble || 'dots', 2400);
    SFX.play('page');
  };
  /* 행사 날: 장면이 그날 모습으로 바뀌고 두세 번 고른다 */
  VIEWS.day = function (q) {
    var d = C.lookup(P, S, q);
    if (d.step === 0 && DEF.setDress) { try { DEF.setDress(d.day.dress, host); } catch (e) {} }
    var ch = d.choices.map(function (c) { return { label: c.label, pv: UI.pv(C.choicePreview(P, c)) }; });
    UI.dialog({ title: d.title, tags: [{ t: (d.step + 1) + ' / ' + d.day.steps.length, cls: 'kind' }], body: '<p>' + esc(fill(d.text)) + '</p>', choices: ch });
    $('dialog').className = 'panel dlg day';
    if (d.step === 0) SFX.play('year'); else SFX.play('page');
  };
  /* 주말 한 컷: 셋 중 하나 */
  VIEWS.weekend = function (q) {
    var d = C.lookup(P, S, q);
    var ch = d.choices.map(function (c) { return { label: c.label, pv: UI.pv(C.choicePreview(P, c)) }; });
    UI.dialog({ title: d.title, body: '', choices: ch });
    $('dialog').querySelectorAll('.choice').forEach(function (b, i) { var o = d.choices[i]; b.querySelector('b').insertAdjacentHTML('afterend', icon(o.icon)); });
    $('dialog').className = 'panel dlg weekend';
    SFX.play('weekend');
  };
  /* 가게: 산 물건은 방에 놓인다 */
  /* 물건 그림: 실제로 그려진 칸만 잘라 box 칸에 꽉 차게 정수 배로 키운다(작은 화분도 점으로 안 보이게) */
  function fitIcon(src, box) {
    var w = src.width, h = src.height, d;
    try { d = src.getContext('2d').getImageData(0, 0, w, h).data; } catch (e) { return src; }
    var x0 = w, y0 = h, x1 = -1, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return src;
    var cw = x1 - x0 + 1, ch = y1 - y0 + 1, pad = 4, k = Math.max(1, Math.floor((box - pad * 2) / Math.max(cw, ch)));
    var out = document.createElement('canvas'); out.width = box; out.height = box;
    var g = out.getContext('2d'); g.imageSmoothingEnabled = false;
    g.drawImage(src, x0, y0, cw, ch, Math.floor((box - cw * k) / 2), Math.floor((box - ch * k) / 2), cw * k, ch * k);
    out.style.width = box + 'px'; out.style.height = box + 'px';
    return out;
  }
  VIEWS.shop = function () {
    var M = P.MORE, W = M.WALLET || {};
    function draw() {
      var list = C.shopList(P, S).slice().sort(function (a, b) { return a.price - b.price; });
      var html = '<div class="wallet">' + icon('hobong') + '<b>' + esc(W.name || E.wallet) + ' ' + C.r1(S.coin) + esc(W.unit || '') + '</b></div>' +
        (W.note ? '<p class="dim">' + esc(W.note) + '</p>' : '') + (P.hooks.shopNote ? '<p class="dim">' + esc(P.hooks.shopNote(S) || '') + '</p>' : '') + '<div class="shop">' + list.map(function (x) {
          var own = S.deco.indexOf(x.id) >= 0, poor = !own && x.price > S.coin;
          return '<button class="si' + (own ? ' own' : '') + (poor ? ' poor' : '') + '" data-buy="' + x.id + '"' + (own ? ' disabled' : '') + '><span class="ph" data-ico="' + x.id + '"></span><span class="sx"><b>' + esc(x.name) + '</b><span>' + esc(x.eff) + '</span><em>' + esc(x.line) + '</em></span><span class="pr">' + (own ? E.owned : x.price + esc(W.unit || '')) + '</span></button>';
        }).join('') + '</div><div class="foot"><span></span><button class="btn pri" data-shop="done">' + esc(E.shopDone) + '</button></div>';
      UI.dialog({ title: (M.SHOP_HEAD || E.shopHead), tags: [{ t: stageName(S.si), cls: 'kind' }], body: html });
      $('dialog').className = 'panel dlg wide shopdlg';
      if (DEF.decoIcon) $('dialog').querySelectorAll('[data-ico]').forEach(function (el) { try { var c = DEF.decoIcon(el.dataset.ico); if (c) { c = fitIcon(c, phone() ? 56 : 72); c.className = 'ph'; el.replaceWith(c); } } catch (e) {} });
      glow();
    }
    VIEWS._shopDraw = draw; draw();
    SFX.play('page');
  };
  VIEWS.choice = function (q) {
    var d = C.lookup(P, S, q);
    var tags = [];
    if (d.tag) tags.push({ t: d.tag, cls: 'kind' });
    if (q.kind === 'pathEvent') tags.push({ t: (C.find(P.CROSS.paths, S.path) || {}).name, cls: 'kind' });
    var real = cl(d.real);
    if (real) tags.push({ t: T('realTag'), cls: 'real' });
    var ch = (d.choices || [{ label: T('ok'), fx: d.fx, out: d.out }]).map(function (c) { return { label: c.label, pv: UI.pv(C.choicePreview(P, c)) }; });
    UI.dialog({ title: d.title || stageName(S.si), tags: tags, real: real, body: '<p>' + esc(fill(d.text)) + '</p>', choices: ch });
    $('dialog').className = 'panel dlg' + (q.kind === 'note' ? ' note' : '');
    if (q.kind === 'note') { $('dialog').querySelectorAll('.pv').forEach(function (x) { x.remove(); }); SFX.play(q.first ? 'year' : 'good'); }
    else SFX.play('page');
  };
  VIEWS.collapse = function () {
    var ct = (P.hooks.collapseText && P.hooks.collapseText(S)) || {};
    var ch = [
      { label: T('sick'), pv: esc(S.sickUsed ? T('sickUsed') : T('sickNote')), off: S.sickUsed },
      { label: ct.leave || T('leave'), pv: esc(ct.leaveNote || T('leaveNote')) }
    ];
    UI.dialog({ title: T('collapseHead'), body: '<p>' + esc(T('collapseBody')) + '</p>' });
    $('dialog').insertAdjacentHTML('beforeend', choicesHtml(ch).replace('class="choices"', 'class="choices" data-kind="collapse"'));
    $('dialog').className = 'panel dlg fall';
    SFX.play('bad');
  };
  VIEWS.assign = function () {
    var groups = P.ASSIGN.groups.filter(function (g) { return C.groupOpen(P, S, g); });
    sel = {}; groups.forEach(function (g) { sel[g.id] = S.assign[g.id] || g.opts[0].id; });
    var special = groups.filter(function (g) { return g.head; })[0];
    function draw() {
      var html = '<p>' + esc(special ? special.body : T('assignBody')) + '</p>' + groups.map(function (g) {
        return '<div class="grp"><div class="gl">' + esc(g.label) + '</div><div class="opts">' + g.opts.filter(function (o) { return !o.ok || o.ok(S); }).map(function (o) {
          return '<button class="opt' + (sel[g.id] === o.id ? ' on' : '') + '" data-g="' + g.id + '" data-o="' + o.id + '"><b>' + esc(o.name) + '</b><span>' + esc(o.warn || '') + '</span>' + (cl(o.real) ? '<i>' + esc(cl(o.real)) + '</i>' : '') + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '<div class="foot"><button class="btn pri" data-assign="go">' + esc(T('assignGo')) + '</button></div>';
      UI.dialog({ title: special ? special.head : T('assignHead'), tags: [{ t: stageName(S.si), cls: 'kind' }], body: html });
      $('dialog').className = 'panel dlg wide';
    }
    VIEWS._assignDraw = draw; draw();
  };
  VIEWS.cards = function (q) {
    var av = C.availableCards(P, S, q.sem), max = C.slots(P, S);
    sel = [];
    var first = q.first;
    VIEWS._cardsMax = max;
    function draw() {
      var cost = C.cardCost(P, S, sel), n = sel.filter(function (id) { return C.find(P.CARDS, id).cost > 0; }).length;
      var over = Math.max(0, n - P.BAL.overlapFrom + 1);
      var slotsHtml = '<span class="slots">' + E.slots + ' ' + Array.apply(null, Array(max)).map(function (x, i) { return '<i class="' + (i < sel.length ? 'on' : '') + '"></i>'; }).join('') + '</span>';
      var intro = first ? '<p class="lead">' + esc(T('firstSemBody') || T('firstBody')) + '</p>' : '';
      var html = intro + '<p>' + esc(T('semBody')) + '</p><div class="cgrid">' + av.map(function (c) {
        var on = sel.indexOf(c.id) >= 0;
        return '<button class="cc' + (on ? ' on' : '') + (c.rest ? ' rest' : '') + (!on && sel.length >= max ? ' full' : '') + '" data-card="' + c.id + '">' + icon(c.icon) + '<b>' + esc(c.name) + '</b>' +
          '<span class="co">' + (c.cost > 0 ? '−' : '+') + Math.abs(c.cost) + ' / ' + E.week + '</span><span class="ef">' + esc(c.eff) + '</span><span class="rk">' + esc(c.risk) + '</span></button>';
      }).join('') + '</div><div class="foot">' + slotsHtml + '<span class="sum">' + esc(T('semCost')) + ' <b class="' + (cost > 0 ? 'dn' : 'up') + '">' + (cost > 0 ? '−' : '+') + Math.abs(C.r1(cost)) + '</b>' +
        (over ? ' · ' + esc(T('semOverlap')) + ' +' + Math.round(over * P.BAL.overlapRate * 100) + '%' : '') + '</span><button class="btn pri" data-cards="go">' + esc(T('semDone')) + '</button></div>';
      UI.dialog({ title: first ? (T('firstSemHead') || T('firstHead')) : T('semHead'), tags: [{ t: stageName(S.si), cls: 'kind' }], body: html });
      $('dialog').className = 'panel dlg wide cardsdlg';
      if (first && !VIEWS._firstPlayed) { VIEWS._firstPlayed = 1; SFX.play('year'); }
    }
    VIEWS._cardsDraw = draw; draw();
  };
  VIEWS.yearEnd = function () {
    var y = C.yearEndInfo(P, S), st = P.STAGES[S.si], yt = yTitle(st);
    var head = yt + eul(yt) + ' ' + E.done;
    if (y.goal) y.rows = [[E.goalHead, y.goal.text + ' · ' + (y.goal.ok ? E.goalOk : E.goalFail)]].concat(y.rows);
    var rows = '<div class="rows">' + y.rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>';
    var letter = y.letter && y.letter.text ? '<div class="letter"><small>' + esc(y.letter.head) + '</small>' + esc(y.letter.text) + '</div>' : '';
    var know = y.offer.length ? '<div class="kh"><b>' + esc(T('knowHead')) + '</b><span>' + esc(T('knowBody')) + '</span></div><div class="kgrid">' + y.offer.map(function (id) {
      var k = C.find(P.KNOWHOW, id); return '<button class="kc" data-know="' + id + '">' + icon(k.icon) + '<b>' + esc(k.name) + '</b><span>' + esc(k.text) + '</span></button>';
    }).join('') + '</div>' : '<div class="foot"><button class="btn pri" data-know="">' + esc(T('next')) + '</button></div>';
    UI.dialog({ title: head, tags: S.yr.rest ? [{ t: T('restYearMark'), cls: 'kind' }] : null, body: rows.replace('<div><span>' + esc(E.goalHead), '<div class="g' + (y.goal && y.goal.ok ? ' ok' : ' no') + '"><span>' + esc(E.goalHead)) + letter + know });
    $('dialog').className = 'panel dlg wide yend';
    SFX.play('year');
  };
  VIEWS.skip = function (q) {
    var info = C.skipInfo(P, S, q.from, q.to);
    var r = C.answer(P, S, null);
    openKind = null;
    var lines = (r && r.lines) || [];
    if (!S.auto) speed = 1; // 자동을 켜 두면 빨리 감기를 그대로 둔다
    var pages = [], a = info.from.year || 0, b = info.to.year || 0;
    for (var y = a + 1; y <= b; y++) pages.push(y);
    if (pages.length > 8) pages = pages.slice(0, 3).concat(pages.slice(-5));
    $('full').className = 'on';
    $('full').innerHTML = '<div class="skipbox"><div class="cal"><div class="ring"></div><div class="pg" id="calpg">' + esc(yLabel(a, info.from)) + '</div></div>' +
      '<div class="sk"><div class="arrow">' + esc(yTitle(info.from)) + E.from + '<br><b>' + esc(yTitle(info.to)) + '</b>' + josa(yTitle(info.to), '로').slice(yTitle(info.to).length) + '</div>' +
      (info.text ? '<p>' + esc(info.text) + '</p>' : '') +
      (lines.length ? '<div class="rows">' + lines.slice(0, 5).map(function (l) { return '<div><span>' + esc(l[0]) + '</span><b>' + esc(l[1]) + '</b></div>'; }).join('') + '</div>' : '') +
      '<p class="goal">' + esc(info.to.goal || '') + '</p><button class="btn pri" data-skip="go">' + esc(T('skipGo') || T('next')) + '</button></div></div>';
    var pg = $('calpg'), i = 0, labels = pages.map(function (y) { return yLabel(y, y === b ? info.to : null); });
    if (!labels.length) labels.push(yLabel(b, info.to));
    var final = labels[labels.length - 1];
    function flip() {
      if (!pg.isConnected) return;
      pg.textContent = labels[i]; pg.classList.remove('flip'); void pg.offsetWidth; pg.classList.add('flip');
      SFX.play('page');
      if (++i < labels.length) setTimeout(flip, 240); else setTimeout(function () { if (pg.isConnected) pg.textContent = final; }, 240);
    }
    setTimeout(flip, 200);
    syncScene();
    if (DEF.populate) DEF.populate(host, P.populate ? P.populate(S, false) : {});
    render(); save();
  };
  VIEWS.cross = function () {
    var CR = P.CROSS;
    function draw() {
      var none = !CR.paths.some(function (p) { return !p.need || p.need.ok(S); }); // 아무 길도 안 열리면 첫 길은 열어 둔다
      $('full').className = 'on';
      $('full').innerHTML = '<div class="crossbox panel"><div class="hd">' + esc(CR.head || T('crossHead') || T('forkHead')) + '</div><p>' + esc(cl(CR.body || T('crossBody') || T('forkBody'))) + '</p><div class="pgrid">' +
        CR.paths.map(function (p, i) {
          var lock = p.need && !p.need.ok(S) && !(none && i === 0);
          return '<button class="pc' + (sel === p.id ? ' on' : '') + (lock ? ' lock' : '') + '" data-path="' + p.id + '"' + (lock ? ' disabled' : '') + '>' + icon(p.icon) + '<b>' + esc(p.name) + '</b>' +
            '<span class="ef">' + esc([p.gainText, p.eff].filter(Boolean).join(' ')) + '</span><span class="rk">' + esc(p.risk) + '</span>' +
            (p.need ? '<em class="need' + (lock ? ' no' : '') + '">' + (lock ? E.locked + ' · ' : '') + esc(p.need.text) + ' ' + E.need + ' · ' + E.now + ' ' + esc(p.need.now(S)) + '</em>' : '') + '</button>';
        }).join('') + '</div><div class="foot"><span></span><button class="btn pri" data-cross="go"' + (sel ? '' : ' disabled') + '>' + esc(T('forkGo') || T('assignGo')) + '</button></div></div>';
    }
    VIEWS._crossDraw = draw; draw();
  };
  VIEWS.ending = function () {
    var info = P.hooks.endInfo(S), ttl = P.hooks.title(S), path = S.path && C.find(P.CROSS.paths, S.path);
    if (!S.recorded) {
      S.recorded = true;
      var rec = records(), d = new Date();
      var gq = C.goalCount(P, S);
      rec.push({ mode: P.id, modeName: P.TITLE.title, title: ttl, goals: gq.ok + '/' + gq.all, path: path ? path.name : '', date: d.getFullYear() + '.' + (d.getMonth() + 1) + '.' + d.getDate() });
      try { localStorage.setItem('jobtycoon.records', JSON.stringify(rec.slice(-30))); localStorage.removeItem(P.save); } catch (e) {}
    }
    var tl = '<div class="tl">' + P.STAGES.map(function (st, i) {
      var h = S.hist.filter(function (x) { return x.si === i; })[0] || {};
      var cls = (h.rest || S.rests.indexOf(i) >= 0) ? 'rest' : h.sick ? 'sick' : '';
      var isCross = P.CROSS && st.id === P.CROSS.stage;
      return '<div class="tc ' + cls + (isCross ? ' x' : '') + '" title="' + esc(h.line || '') + '"><i></i><span>' + esc(st.short || st.year || st.name) + '</span></div>';
    }).join('') + '</div>';
    $('full').className = 'on';
    flipAt = 0;
    var gc = C.goalCount(P, S), stars = gc.all ? Math.round(gc.ok / gc.all * 5) : 0;
    $('full').innerHTML = '<div class="endbox panel"><div class="hd">' + esc(info.head) + '</div>' +
      '<div class="ttl">' + esc(ttl) + '</div>' +
      '<div class="grade" title="' + gc.ok + ' / ' + gc.all + '">' + (stars ? '★★★★★'.slice(0, stars) + '<s>' + '★★★★★'.slice(0, 5 - stars) + '</s>' : '') + '<span>' + E.grade + ' ' + gc.ok + ' / ' + gc.all + '</span></div>' +
      (path ? '<div class="pathn">' + icon(path.icon) + esc(path.name) + '</div>' : '') +
      (info.text ? '<p>' + esc(info.text) + '</p>' : '') + ((info.lines || []).length ? '<p class="more">' + info.lines.map(esc).join(' ') + '</p>' : '') +
      '<div class="sec">' + E.timeline + '</div>' + tl +
      '<div class="legend"><span class="rest"><i></i>' + esc(T('restYearMark')) + '</span><span class="sick"><i></i>' + esc(T('sickCount')) + '</span></div>' +
      '<div class="sec">' + E.records + '</div><div class="rows">' + info.rows.map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') + '</div>' +
      (P.MORE && P.MORE.PEOPLE ? '<div class="sec">' + E.people + '</div>' + peopleRows() : '') +
      (hobbyLine() ? '<p class="more">' + esc(hobbyLine()) + '</p>' : '') +
      ((S.album || []).length ? '<div class="sec">' + E.album + '</div>' + flipper() : '') +
      '<div class="foot"><button class="btn pri" data-end="new">' + esc(T('newGame')) + '</button><a class="btn dark" href="' + (opts.home || '../index.html') + '">' + E.otherJob + '</a></div></div>';
    SFX.play('year');
  };

  /* ---------- 사진첩 ---------- */
  var flipAt = 0;
  function pola(a) { return '<div class="pola">' + (a.img ? '<img alt="" src="' + a.img + '">' : '<div class="blank"></div>') + '<b>' + esc(a.t) + '</b><small>' + esc(a.d || '') + '</small></div>'; }
  function albumHtml() { var al = (S && S.album) || []; return al.length ? '<div class="album">' + al.slice().reverse().map(pola).join('') + '</div>' : '<p class="album-empty">' + esc(E.albumEmpty) + '</p>'; }
  function flipper() {
    var al = (S && S.album) || []; if (!al.length) return '<div id="flipbox"></div>';
    return '<div class="flipper" id="flipbox">' + pola(al[flipAt]) + '<div class="nav2"><button class="btn dark" data-flip="-1"' + (flipAt ? '' : ' disabled') + '>' + E.prev + '</button><span class="dim">' + (flipAt + 1) + ' / ' + al.length + '</span><button class="btn dark" data-flip="1"' + (flipAt < al.length - 1 ? '' : ' disabled') + '>' + E.next + '</button></div></div>';
  }
  function hobbyLine() {
    var H = P.MORE && P.MORE.HOBBY_END; if (!H || !S.track) return '';
    var best = null; Object.keys(S.track).forEach(function (k) { if (H[k] && (!best || S.track[k] > S.track[best])) best = k; });
    return best ? H[best] : '';
  }
  function peopleRows() {
    if (!P.MORE || !P.MORE.PEOPLE) return '';
    return '<div class="rows">' + P.MORE.PEOPLE.map(function (pp) {
      var r = S.rel[pp.id], log = (S.arcLog || {})[pp.id] || [];
      return '<div><span>' + esc(pp.name) + (r === undefined ? '' : hearts(r)) + '</span><b>' + esc(log.length ? log[log.length - 1] : pp.line) + '</b></div>';
    }).join('') + '</div>';
  }

  /* ---------- 옆 창(성장·깊게 보기·도감·더보기) ---------- */
  function openSheet(id) {
    if (!S && id !== 'book' && id !== 'more') return;
    if (sheet === id || id === 'room') { sheet = null; UI.dialog(null); top(); return; }
    if (C.head(S || { queue: [] })) return;
    sheet = id;
    var html = '';
    if (id === 'growth') {
      html = '<div class="rows">' + P.RES.map(function (r) {
        var v = r.stages ? C.level(P, S) + T('stage') + ' <small>(' + Math.round(S.res[r.id]) + ')</small>' : Math.round(S.res[r.id]);
        return '<div><span>' + esc(r.name) + '</span><b>' + v + '</b></div>';
      }).join('') + (P.hooks.growth ? P.hooks.growth(S).map(function (r) { return '<div><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>'; }).join('') : '') + '</div>' +
        '<div class="sec">' + esc(T('knowOwned')) + '</div>' + (S.know.length ? '<div class="kgrid small">' + S.know.map(function (k) { var x = C.find(P.KNOWHOW, k); return '<div class="kc">' + icon(x.icon) + '<b>' + esc(x.name) + '</b><span>' + esc(x.text) + '</span></div>'; }).join('') + '</div>' : '<p class="dim">' + esc(T('none')) + '</p>');
    } else if (id === 'deep') {
      var gs = P.ASSIGN.groups.map(function (g) { var o = C.find(g.opts, S.assign[g.id]); return o ? '<div><span>' + esc(g.now || g.label) + '</span><b>' + esc(o.name) + '</b></div><p class="dim">' + esc(o.warn || '') + '</p>' : ''; }).join('');
      var pth = S.path ? C.find(P.CROSS.paths, S.path) : null;
      html = '<div class="rows">' + gs + (pth ? '<div><span>' + esc(T('pathNow') || P.CROSS.head || '') + '</span><b>' + esc(pth.name) + '</b></div><p class="dim">' + esc(pth.risk) + '</p>' : '') + '</div>' +
        '<div class="sec">' + E.timeline + '</div><div class="rows">' + S.hist.map(function (h) { return '<div><span>' + esc(stageName(h.si)) + '</span><b>' + esc(h.line) + '</b></div>'; }).join('') +
        '<div><span>' + esc(stageName(S.si)) + '</span><b>' + esc(P.hooks.yearLine ? P.hooks.yearLine(S) : '') + '</b></div></div>' +
        '<div class="sec">' + esc(P.STAGES[S.si].name) + '</div><p>' + esc(P.STAGES[S.si].goal || '') + '</p><p class="dim">' + esc((P.STAGES[S.si].opens || []).join(' · ')) + '</p>';
    } else if (id === 'album') {
      S.albumNew = 0;
      html = albumHtml();
    } else if (id === 'book') {
      html = P.BOOK.map(function (b) { return '<details><summary>' + esc(b.title) + '</summary><p>' + esc(b.body) + '</p></details>'; }).join('');
    } else if (id === 'more') {
      html = '<div class="morebox"><button class="btn dark" data-more="sound">' + E.sound + ' · ' + (SFX.on ? E.on : E.off) + '</button>' +
        '<button class="btn dark" data-more="slow">' + E.slow + ' · ' + (slowOn() ? E.on : E.off) + '</button>' +
        '<button class="btn dark" data-more="title">' + E.toTitle + '</button>' +
        '<a class="btn dark" href="' + (opts.home || '../index.html') + '">' + E.home + '</a></div>';
    }
    if (id === 'growth' && P.MORE) {
      var W = P.MORE.WALLET || {};
      html += '<div class="sec">' + esc(W.name || E.wallet) + ' · ' + C.r1(S.coin || 0) + esc(W.unit || '') + '</div>' +
        '<div class="sec">' + E.deco + '</div><p>' + (S.deco.length ? S.deco.map(function (id) { var x = C.find(P.MORE.SHOP, id); return esc(x ? x.name : id); }).join(' · ') : '<span class="dim">' + esc(T('none') || E.none) + '</span>') + '</p>' +
        '<div class="sec">' + E.people + '</div>' + peopleRows();
    }
    var titles = { album: E.album, growth: P.T.growthHead || P.T.nav.growth, deep: P.T.deepHead || P.T.nav.deep, book: P.T.bookHead || P.T.nav.book, more: E.more };
    UI.dialog({ title: titles[id], body: html, foot: '<div class="foot"><button class="btn dark" data-sheet="close">' + E.close + '</button></div>' });
    $('dialog').className = 'panel dlg wide sheet';
    top();
  }

  /* ---------- 입력 ---------- */
  function bind() {
    document.addEventListener('click', function (e) {
      var t = e.target.closest('button, a'); if (!t) return;
      var d = t.dataset;
      if (t.tagName === 'BUTTON') SFX.play('tap');
      if (d.go) return begin(d.go === 'cont');
      if (d.speed !== undefined) { if (speed > 0) lastSp = speed; speed = +d.speed; if (speed > 0) lastSp = speed; acc = 0; top(); return; } // 멈추기 전 속도를 기억
      if (d.auto) return toggleAuto();
      if (d.nav) return openSheet(d.nav);
      if (d.sheet) { sheet = null; UI.dialog(null); top(); return; }
      if (d.more === 'sound') { SFX.set(!SFX.on); sheet = null; openSheet('more'); return; }
      if (d.more === 'slow') { try { localStorage.setItem('jobtycoon.slow', slowOn() ? '0' : '1'); } catch (e) {} sheet = null; openSheet('more'); return; }
      if (d.more === 'title') { sheet = null; UI.dialog(null); save(); title(); return; }
      if (d.act === 'tut') return doTut();
      if (d.task) return doTask(+d.task, d.mode);
      if (!S) return;
      var q = C.head(S);
      // 창이 뜬 직후 0.6초는 누름을 받지 않는다(할 일을 누르던 손이 잘못 고르지 않게)
      if (d.choice !== undefined && q && !sheet && performance.now() - shownAt < 600) return;
      if (d.choice !== undefined && q && !sheet) {
        if (q.kind === 'collapse') return answer(+d.choice === 0 ? 'sick' : 'leave');
        return answer(+d.choice);
      }
      if (d.g && sel) { sel[d.g] = d.o; VIEWS._assignDraw(); glow(); return; }
      if (d.assign) return answer(sel);
      if (d.card) { var i = sel.indexOf(d.card); if (i >= 0) sel.splice(i, 1); else if (sel.length < (VIEWS._cardsMax || 3)) sel.push(d.card); else { SFX.play('bad'); return; } VIEWS._cardsDraw(); glow(); return; }
      if (d.cards) return answer(sel.slice());
      if (d.know !== undefined) return answer(d.know || null);
      if (d.buy && performance.now() - shownAt < 600) return;
      if (d.buy) { var it = C.buy(P, S, d.buy); if (it) { S.freshDeco = it.id; SFX.play('coin'); pop(hero(), '-' + it.price, 'coin'); syncScene(); save(); VIEWS._shopDraw(); peekBuy(it); return; } SFX.play('bad'); VIEWS._shopDraw(); return; }
      if (d.shop) return answer(null);
      if (d.flip !== undefined) { flipAt = Math.max(0, Math.min((S.album || []).length - 1, flipAt + (+d.flip))); var fb = $('flipbox'); if (fb) fb.outerHTML = flipper(); return; }
      if (d.skip) { $('full').className = ''; $('full').innerHTML = ''; openKind = null; render(); return; }
      if (d.path) { sel = d.path; VIEWS._crossDraw(); glow(); return; }
      if (d.cross && sel) return answer(sel);
      if (d.end === 'new') { S = null; $('full').className = ''; return begin(false); }
    });
    $('pan').addEventListener('click', function () { host.resetPan(); userPan = 0; centerHero(); });
    $('scene').addEventListener('pointerdown', function () { userPan = performance.now(); });
    document.addEventListener('keydown', function (e) {
      if (e.target.tagName === 'INPUT') return;
      if (e.key === ' ') { e.preventDefault(); speed = speed ? 0 : 1; top(); }
      if ((e.key === 'a' || e.key === 'A') && !e.ctrlKey && !e.metaKey && !e.altKey) toggleAuto();
      if (S && C.head(S) && /^[1-4]$/.test(e.key)) { var b = document.querySelector('#dialog [data-choice="' + (+e.key - 1) + '"]'); if (b && !b.disabled) b.click(); }
    });
  }

  /* 장면·묶음 스크립트가 다 불린 뒤에 시작한다. 빠진 것이 있으면 다시 불러 본다. */
  function boot(o) {
    var tries = 0;
    function ready() { return root[o.pack] && root[o.scene]; }
    function go() {
      if (ready()) return run({ mount: o.mount || document.getElementById('root'), pack: root[o.pack], scene: root[o.scene], home: o.home, sceneOpt: o.sceneOpt });
      if (tries++ > 5) return;
      // 빠진 것만, 앞에서부터 차례로 다시 불러온다(묶음은 자료 뒤에)
      var miss = (o.src || []).filter(function (f) { return !root[f[0]]; });
      (function next(i) {
        if (i >= miss.length) return setTimeout(go, 200);
        var s = document.createElement('script'); s.src = miss[i][1] + '?r=' + tries;
        s.onload = s.onerror = function () { next(i + 1); };
        document.body.appendChild(s);
      })(0);
    }
    if (document.readyState === 'complete') go(); else addEventListener('load', go);
  }
  root.JOB = { run: run, boot: boot, get S() { return S; }, get P() { return P; }, step: function () { step(); }, render: function () { closeDialog(); syncScene(); render(); }, host: function () { return host; } };
})(typeof window !== 'undefined' ? window : globalThis);
