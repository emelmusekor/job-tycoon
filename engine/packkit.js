/* 모드 묶음을 엔진 모양으로 맞추는 공용 도구. 낱말은 다루지 않고 키와 모양만 바꾼다. */
(function (root) {
  'use strict';
  var K = {};
  /* 연차(year)로 적힌 것을 대표 해 id 로. 그 해가 대표 해에 없으면 null */
  K.stageByYear = function (STAGES, y) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].year === y) return STAGES[i].id; return null; };
  /* 연차 기준 from → 처음 열리는 대표 해 번호 */
  K.fromYear = function (STAGES, y) { for (var i = 0; i < STAGES.length; i++) if ((STAGES[i].year || 0) >= y) return i; return STAGES.length; };
  K.stageIndex = function (STAGES, id) { for (var i = 0; i < STAGES.length; i++) if (STAGES[i].id === id) return i; return -1; };
  /* 데이터의 주(1부터)를 엔진의 주(0부터)로 */
  K.w0 = function (w) { return Math.max(0, (w || 1) - 1); };
  /* 딜레마·사건: year 나 stage 가 적힌 것 → stage id 와 0부터 세는 week */
  K.timed = function (STAGES, list) {
    var out = [];
    (list || []).forEach(function (d) {
      var x = Object.assign({}, d);
      if (x.stage === undefined && x.year !== undefined) x.stage = K.stageByYear(STAGES, x.year);
      else if (typeof x.stage === 'number') x.stage = K.stageByYear(STAGES, x.stage);
      if (x.stage === null) return; // 대표 해가 아닌 해의 일은 건너뜀
      x.week = K.w0(x.week);
      out.push(x);
    });
    return out;
  };
  /* 예고 사건: when:{그룹키: 옵션, week} → {group, opt, week} 또는 cond */
  K.warn = function (list, groupKeys, extra) {
    return (list || []).map(function (e) {
      var x = Object.assign({}, e), w = e.when || {};
      x.week = K.w0(w.week);
      groupKeys.forEach(function (g) { if (w[g] !== undefined) { x.group = g; x.opt = w[g]; } });
      if (extra) { var c = extra(w); if (c) x.cond = c; }
      return x;
    });
  };
  /* 편지 한 줄: list = [{text, ok(S)}]. 지금 상태에 맞는 줄 가운데 아직 안 쓴 것만 고르고, 다 쓰면 다시 돌립니다. */
  K.letter = function (S, A, list, key) {
    key = key || 'letter';
    S.used = S.used || {}; var used = S.used[key] = S.used[key] || [];
    var fit = list.filter(function (x) { return !x.ok || x.ok(S); });
    if (!fit.length) return '';
    var fresh = fit.filter(function (x) { return used.indexOf(x.text) < 0; });
    if (!fresh.length) { fit.forEach(function (x) { var i = used.indexOf(x.text); if (i >= 0) used.splice(i, 1); }); fresh = fit; }
    var x = fresh[Math.floor(A.rnd() * fresh.length)];
    used.push(x.text);
    return x.text;
  };
  /* 게임 화면에 쓰지 않는 해명 문장을 걸러 냅니다(도감에는 그대로 둠) */
  var NOPE = /확인하지 못|확인되지 않|공개된 자료가 적|정하지 않습니다|얻는 것과 (잃는|놓치는|치르는) 것|게임 속 점수 기준|게임 속 점수 계산/;
  K.clean = function (t) {
    if (!t) return t;
    var parts = String(t).split(/(?<=\.)\s+/);
    return parts.filter(function (x) { return !NOPE.test(x); }).join(' ');
  };
  /* 을/를 */
  /* 받침에 맞는 조사: K.josa('학위 뒤 1년', '으로') → '학위 뒤 1년으로'. 숫자로 끝나면 읽는 소리로 판단 */
  var NUMJ = { '0': 1, '1': 8, '2': 0, '3': 1, '4': 0, '5': 0, '6': 1, '7': 8, '8': 8, '9': 0 }; // 0 없음, 1 있음, 8 ㄹ
  function jong(w) {
    w = String(w).replace(/[\s)\]'"」』.]+$/, '');
    var ch = w.charAt(w.length - 1), c = w.charCodeAt(w.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) { var j = (c - 0xAC00) % 28; return j === 0 ? 0 : j === 8 ? 8 : 1; }
    if (/[0-9]/.test(ch)) return NUMJ[ch];
    return 0;
  }
  K.jong = jong;
  K.josa = function (w, j) {
    var t = jong(w), pair = { '을': ['을', '를'], '를': ['을', '를'], '이': ['이', '가'], '가': ['이', '가'], '은': ['은', '는'], '는': ['은', '는'], '과': ['과', '와'], '와': ['과', '와'], '으로': ['으로', '로'], '로': ['으로', '로'], '이다': ['이다', '다'] }[j];
    if (!pair) return w + j;
    if (pair[0] === '으로') return w + (t === 1 ? '으로' : '로');
    return w + (t ? pair[0] : pair[1]);
  };
  K.eul = function (w) { var c = String(w).charCodeAt(String(w).length - 1); if (c < 0xAC00 || c > 0xD7A3) return /[0-9]$/.test(w) ? (/[136780]$/.test(w) ? '을' : '를') : '를'; return (c - 0xAC00) % 28 ? '을' : '를'; };
  /* 세 모드가 같이 쓰는 화면 낱말(모드 data 의 T 가 같은 키를 가지면 그쪽이 이김) */
  K.T = {
    tutDone: '마쳤습니다', goalHead: '올해 목표', goalOk: '이룸', goalFail: '못 이룸', goalDone: '올해 목표를 이루었습니다', goalBonus: '노하우 한 장을 더 얻었습니다',
    lateTask: '빨리 넘긴 일이 더 큰 일이 되어 돌아왔습니다.', laterWord: '나중에', bigTag: '다시 온 일',
    goodHint: '체력이 더 들고 신뢰나 실력이 오릅니다.', quickHint: '체력이 덜 들지만 오르는 것이 없고, 가끔 더 큰 일이 되어 돌아옵니다.',
    from: '에서 ', to: '로', slots: '칸', locked: '잠김', needNow: '지금', grade: '등급', goalsSum: '이룬 목표', yearWord: '해'
  };
  K.slotKnow = function (id, name, text) { return { id: id, name: name, icon: 'flag', text: text, mod: { slots: 1 } }; };
  root.PACKKIT = K;
  if (typeof module !== 'undefined' && module.exports) module.exports = K;
})(typeof window !== 'undefined' ? window : globalThis);
