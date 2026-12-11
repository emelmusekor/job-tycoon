/* 화면 틀 그리기. 낱말은 모두 부르는 쪽(모드 묶음)이 넘긴다. */
(function (root) {
  'use strict';
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function icon(name) { return '<img class="px" alt="" src="' + ICONS.url(name, 1) + '">'; }
  function sign(v) { return (v > 0 ? '+' : '−') + Math.abs(Math.round(v * 10) / 10); }

  var UI = { el: el, esc: esc, icon: icon, sign: sign };

  UI.build = function (host) {
    host.innerHTML = '';
    var app = el('div'); app.id = 'app';
    app.innerHTML =
      '<div id="top"><div class="when"></div><div id="stats"></div><div id="speed"></div></div>' +
      '<div id="mid"><div id="stage"><canvas id="scene"></canvas><div id="side" class="panel"></div><div id="toast"></div></div>' +
      '<div id="left"></div><div id="veil"></div><div id="dialog" class="panel"></div></div>' +
      '<div id="news"></div>';
    host.appendChild(app);
    UI.$ = function (id) { return document.getElementById(id); };
    return app;
  };

  /* 위 띠: when = {sub, text}, stats = [{id, icon, label, val, max, bar, fmt, bad}] */
  UI.top = function (when, stats, speed, lastSp, auto) {
    UI.$('top').querySelector('.when').innerHTML = (when.sub ? '<small>' + esc(when.sub) + '</small>' : '') + esc(when.text);
    var box = UI.$('stats'); box.innerHTML = '';
    stats.forEach(function (s) {
      var d = el('div', 'stat' + (s.bar ? ' hp' : '')); d.dataset.id = s.id; d.title = s.label;
      var h = icon(s.icon);
      if (s.bar) {
        var pct = Math.max(0, Math.min(100, s.val / s.max * 100)), cls = pct < 25 ? 'low' : pct < 50 ? 'mid' : '';
        h += '<span class="l">' + esc(s.label) + '</span><div class="bar"><i class="' + cls + '" style="width:' + pct + '%"></i><b style="left:25%"></b><b style="left:50%"></b><b style="left:75%"></b></div><span class="n' + (pct < 25 ? ' bad' : '') + '">' + Math.round(s.val) + '</span>';
      } else {
        h += '<span class="l">' + esc(s.label) + '</span><span class="n' + (s.bad ? ' bad' : '') + '">' + esc(s.fmt ? s.fmt(s.val) : Math.round(s.val)) + '</span>';
      }
      d.innerHTML = h; box.appendChild(d);
    });
    var sp = UI.$('speed'); sp.innerHTML = '';
    [['0', 'Ⅱ'], ['1', '1×'], ['3', '3×'], ['8', '8×']].forEach(function (x) {
      var b = el('button', 'btn dark' + (x[0] === '0' ? ' pause' : ' sp') + (String(speed) === x[0] ? ' on' : ''), x[1]); b.dataset.speed = x[0]; sp.appendChild(b);
    });
    // 휴대폰: 멈춤 하나와 ▶ 단추 하나. 흐르는 중에 누르면 1×→3×→8× 로 바뀌고, 멈춘 동안 누르면 멈추기 전 속도 그대로 다시 흐른다
    var ls = lastSp || 1, nx = { 1: 3, 3: 8, 8: 1 }[speed] || 1, c = el('button', 'btn dark cyc' + (speed > 0 ? ' on' : ''), '▶ ' + (speed > 0 ? speed : ls) + '×'); c.dataset.speed = String(speed > 0 ? nx : ls); sp.appendChild(c);
    // 자동 진행: 할 일 카드만 대신 처리한다. 켜면 호박색으로 채워지고 "자동 켬"
    if (auto) {
      var a = el('button', 'btn dark auto' + (auto.on ? ' on' : '') + (auto.blink ? ' blink' : ''), auto.on ? auto.onText : auto.text);
      a.dataset.auto = '1'; a.title = auto.text + ' (A)'; if (auto.off) a.disabled = true; sp.appendChild(a);
    }
  };
  /* 왼쪽 단추: [{id, icon, label, dot, on}] */
  UI.nav = function (items) {
    var s = UI.$('side'); s.innerHTML = '';
    items.forEach(function (it) {
      var b = el('button', 'nb btn dark' + (it.on ? ' on' : ''), icon(it.icon) + '<span>' + esc(it.label) + '</span>' + (it.dot ? '<i class="dot"></i>' : ''));
      b.dataset.nav = it.id; b.title = it.label; s.appendChild(b);
    });
  };
  /* 왼쪽 위 안내 카드 */
  UI.card = function (c) {
    var d = el('div', 'card panel' + (c.cls ? ' ' + c.cls : ''));
    d.innerHTML = '<div class="hd">' + (c.step ? '<span class="step">' + esc(c.step) + '</span>' : '') + esc(c.head) + '</div>' +
      '<div class="bd">' + (c.icons ? '<div class="icons">' + c.icons.map(function (n) { return '<img class="px" src="' + ICONS.url(n, 1) + '">'; }).join('') + '</div>' : '') +
      (c.what ? '<p>' + esc(c.what) + '</p>' : '') + (c.why ? '<p class="why">' + esc(c.why) + '</p>' : '') +
      (c.html || '') + (c.btn ? '<button class="btn pri" data-act="' + (c.act || '') + '">' + esc(c.btn) + '</button>' : '') + '</div>';
    return d;
  };
  /* 할 일 카드: {icon, kind, title, left(0~1), weeks, good, quick, goodCost, quickCost} */
  UI.task = function (t) {
    var d = el('div', 'task panel' + (t.left < 0.34 ? ' hot' : ''));
    var cls = t.left < 0.34 ? 'low' : t.left < 0.67 ? 'mid' : '';
    d.dataset.tid = t.id;
    d.innerHTML = '<div class="tr"><div class="ti">' + icon(t.icon) + '</div><div class="tx"><div class="k"><span class="kk">' + esc(t.kind) + ' · </span><span class="kw">' + esc(t.weeks) + '</span></div><div class="t">' + esc(t.title) + '</div>' +
      '<div class="due"><i class="' + cls + '" style="width:' + Math.round(t.left * 100) + '%"></i></div></div></div>' +
      '<div class="ac"><button class="btn good" data-task="' + t.id + '" data-mode="good">' + esc(t.good) + ' <small>' + esc(t.goodCost) + '</small></button>' +
      '<button class="btn dark" data-task="' + t.id + '" data-mode="quick">' + esc(t.quick) + ' <small>' + esc(t.quickCost) + '</small></button></div>';
    return d;
  };
  UI.left = function (nodes) { var l = UI.$('left'); l.innerHTML = ''; nodes.forEach(function (n) { l.appendChild(n); }); };
  UI.news = function (items) {
    UI.$('news').innerHTML = items.map(function (n) { return (n.d ? '<span class="d">' + esc(n.d) + '</span>' : '') + '<span class="' + (n.c || '') + '">' + esc(n.t) + '</span>'; }).join('<span class="d">·</span>');
  };
  /* 가운데 창: {title, tags:[{t, cls}], real, body, choices:[{label, pv}]} */
  UI.dialog = function (o) {
    var d = UI.$('dialog'), v = UI.$('veil');
    if (!o) { d.style.display = 'none'; v.style.display = 'none'; return; }
    d.innerHTML = '<div class="hd">' + esc(o.title) + '</div>' +
      (o.tags ? '<div class="tags">' + o.tags.map(function (t) { return '<span class="tag ' + (t.cls || '') + '">' + esc(t.t) + '</span>'; }).join('') + '</div>' : '') +
      '<div class="body">' + (o.body || '') + '</div>' + (o.real ? '<div class="realbox">' + esc(o.real) + '</div>' : '') +
      (o.choices ? '<div class="choices">' + o.choices.map(function (c, i) { return '<button class="choice" data-choice="' + i + '"><b>' + (i + 1) + '.</b>' + esc(c.label) + '<span class="pv">' + c.pv + '</span></button>'; }).join('') + '</div>' : '') +
      (o.foot || '');
    d.style.display = 'block'; v.style.display = 'block';
  };
  /* 미리보기 문구에 색: +는 초록, −는 빨강 */
  UI.pv = function (s) { return esc(s).replace(/([가-힣 ]+?) (\+[\d.]+)/g, '$1 <span class="up">$2</span>').replace(/([가-힣 ]+?) (−[\d.]+)/g, '$1 <span class="dn">$2</span>'); };
  /* 숫자 튀어오름: 위 띠의 해당 칸 위에 */
  UI.float = function (statId, v, cost) {
    var s = document.querySelector('.stat[data-id="' + statId + '"]'); if (!s) return;
    // 장면 칸 안에서만 뜬다(위 띠·소식 줄과 겹치지 않게): 가로는 그 수치 아래, 세로는 장면 칸 위쪽
    var r = s.getBoundingClientRect(), st = UI.$('stage'), a = st.getBoundingClientRect();
    var f = el('div', 'float ' + ((cost ? -v : v) >= 0 ? 'up' : 'dn'), sign(v));
    f.style.left = Math.max(4, Math.min(a.width - 60, r.right - a.left - 30)) + 'px'; f.style.top = Math.max(40, r.bottom - a.top + 30) + 'px';
    st.appendChild(f); setTimeout(function () { f.remove(); }, 1000);
  };
  UI.toast = function (t, ms) {
    var d = el('div', '', esc(t)); UI.$('toast').appendChild(d); setTimeout(function () { d.remove(); }, ms || 2600);
  };
  root.UI = UI;
})(typeof window !== 'undefined' ? window : globalThis);
