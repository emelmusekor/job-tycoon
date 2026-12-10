/* 첫 출강 · 게임 문구와 숫자는 모두 이 파일에서 고칩니다. 전역 이름은 LECTURER_DATA 입니다.

   현미경 파일(tem/data.js)과 같은 키
     T, MONTHS, BAL, TASKS, TUTORIAL, TUTORIAL_DONE, SCENE, STAGES, SKIPS, CARDS, ROLES, WARN_EVENTS, KNOWHOW,
     DILEMMAS, EVENTS, FORK, COLLAPSE, LETTERS, TITLES, BOOK
   이 모드에서 빠진 키
     SHIFT(교대 근무), CREWS(조 편성), CERTS, DEGREES(자격증·학력)
   이 모드에서 바뀐 키
     CREWS -> PAYMODES   올해 수입 방식(수강료 방식 / 시급 방식). WARN_EVENTS 의 when 키는 role, pay
   이 모드에만 있는 키
     SEASON   성수기·비수기 달 이름표 (BAL.monthBusy 와 CAL.vac 은 pack 이 이 값을 씀)
     PAY      통장: 달마다 강사료가 들어오고(성수기 많음, 비수기 거의 없음), 3.3%가 떼이고, 고정 지출이 나감
     ASSIGN_META  올해 일감 짜임·수입 방식을 고르기 시작하는 연차와 처음 값
     GOALS    해마다 올해 목표(데이터만. 판정은 pack)
     FLAGS    고른 선택이 남기는 지속 효과(mod 낱말은 engine/PACK.md)
     LOW      바닥에 닿으면 오는 면담(신뢰 둘 + 통장)
   tem 과 모양이 다른 곳
     KNOWHOW[].mod, CARDS[].mod 를 이 파일에 적어 둠(tem 은 pack 안에 있음)
     FORK.paths[].need = { text, skillStage|req|stu|coin|venues } (판정 값만, 함수는 pack 이 만듦)
     ROLES[].venues(그 짜임일 때 출강하는 곳 수), ROLES[].payMul·fee, PAYMODES[].payMul

   수치 키 이름
     hp 체력, skill 강의력, req 담당자 신뢰, stu 수강생 반응, 기록 classes 진행한 수업, venues 출강한 곳, 통장은 S.coin(fx 키 coin, 만 원)

   주 번호는 이 파일에서 모두 1부터(한 해 48주, 3월 첫 주 = 1). 방학 달은 8월(21~24주)과 2월(45~48주).
   성수기 3~6월, 9~11월. 비수기 1~2월, 7~8월. 12월은 중간.
   회사·학교·사람 이름은 모두 지어낸 것입니다.
*/
(function (root) {
  var D = {};

  /* ---------- 화면 문구 ---------- */
  D.T = {
    title: '첫 출강',
    sub: '프리랜서 강사 1~20년차',
    question: '3월 첫 주, 처음 불러 준 학교 강의실에서 스무 해를 걸어갈 수 있을까요?',
    start: '시작하기',
    cont: '이어 하기',
    records: '지난 기록',
    noRecord: '',
    year: '년차',
    hp: '체력', skill: '강의력', req: '담당자 신뢰', stu: '수강생 반응',
    classes: '진행한 수업', venues: '출강한 곳', coin: '통장',
    speedPause: 'Ⅱ',
    nav: { room: '작업실', tasks: '할 일', growth: '성장', deep: '깊게 보기', book: '제도 도감' },
    taskGood: '제대로', taskQuick: '빨리',
    weeksLeft: '주 남음', overdue: '마감 지남',
    semHead: '이번 학기에 시간을 어디에 쓸까요',
    semBody: '고른 만큼 이번 반기 주마다 체력이 더 듭니다. 세 가지부터는 서로 겹쳐 더 지칩니다.',
    semDone: '이대로 갑니다',
    semCost: '이번 반기 주마다 체력',
    semOverlap: '겹침',
    semNow: '이번 반기',
    semNone: '고른 것 없음',
    firstHead: '첫 수업이 끝났습니다',
    firstBody: '공고에서 재계약까지 프리랜서 강사의 한 바퀴를 돌았습니다. 이제 일이 줄줄이 들어옵니다.',
    ok: '계속',
    next: '다음',
    offWeek: '방학',
    collapseHead: '목이 먼저 멈췄습니다',
    collapseBody: '수업 전날 밤, 목소리가 나오지 않습니다. 담당 선생님께 연락을 드려야 합니다.',
    sick: '대체 강사 구하고 쉬기', sickNote: '수업을 대신 맡아 줄 사람을 구하고 3주 쉽니다. 대체 강사에게 줄 돈이 통장에서 나갑니다. 한 해에 한 번만 쓸 수 있습니다.',
    sickUsed: '올해는 이미 쉬었습니다.',
    leave: '한 학기 일감 내려놓기', leaveNote: '남은 한 해 동안 일감을 내려놓고 체력을 채워 돌아옵니다. 그해 경력은 멈추고 통장에서 고정 지출만 나갑니다.',
    yearEndHead: '년차를 마쳤습니다',
    classesYear: '올해 진행한 수업', classesSum: '진행한 수업 누계',
    letter: '올해 받은 한마디',
    knowHead: '올해 얻은 노하우',
    knowBody: '한 장을 고르면 다음 해부터 계속 적용됩니다.',
    assignHead: '올해 일감을 어떻게 짤까요',
    assignBody: '3월 첫 주입니다. 고른 것에 따라 올해 이동 부담과 수입이 달라집니다.',
    role: '일감 짜임', payLabel: '수입 방식',
    fixedDuty: '이미 정해졌습니다',
    assignGo: '이렇게 짭니다',
    skipHead: '세월',
    skipGo: '다음 해로',
    forkHead: '10년차, 갈림길',
    forkBody: '지금까지 쌓은 것을 어디에 쓸지 정합니다. 어느 길이든 얻는 것과 치르는 것이 있습니다.',
    forkGo: '이 길로 갑니다',
    endHead: '스무 해를 마쳤습니다',
    newGame: '새 게임',
    restYears: '쉬어 간 해',
    sickCount: '대체 강사를 구한 횟수',
    stage: '단계',
    realTag: '실제 제도',
    warnTag: '예고했던 일',
    dilemmaPrefix: '',
    none: '없음',
    restYearMark: '쉬어 간 해',
    lockedTip: '',
    bookHead: '제도 도감',
    growthHead: '성장',
    tasksHead: '할 일',
    deepHead: '깊게 보기',
    taskDone: '제대로 처리', taskPassed: '빨리 넘김', taskMissed: '마감 놓침',
    knowOwned: '가진 노하우',
    roomItems: '작업실에 생긴 것',
    nextStage: '다음 단계까지',
    roleNow: '올해 일감 짜임', payNow: '올해 수입 방식',
    stars: '스무 해 기록',
    /* 통장 */
    bank: '통장', bankUnit: '만 원',
    bankIn: '강사료가 들어왔습니다', bankTax: '세금 3.3% 뗀 금액', bankOut: '고정 지출',
    bankLine: '{m}월 강사료 {gross}만 원, 3.3%를 뗀 {net}만 원이 들어왔습니다. 고정 지출 {fixed}만 원이 나갑니다.',
    bankLowLine: '이번 달은 수업이 거의 없어 들어온 돈이 얼마 되지 않습니다.',
    peak: '성수기', off: '비수기', mid: '보통',
    seasonNow: '이번 달',
    yearBank: '올해 통장', yearIn: '올해 들어온 돈', yearOut: '올해 나간 돈'
  };

  /* ---------- 달력 ---------- */
  D.MONTHS = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2];

  /* ---------- 성수기와 비수기 ---------- */
  D.SEASON = {
    peak: [3, 4, 5, 6, 9, 10, 11],
    off: [1, 2, 7, 8],
    vac: [8, 2],   // 일이 생기지 않는 달(CAL.vac)
    note: '학기 중에는 수업이 많고 방학에는 거의 없습니다. 방학에도 월세와 보험료는 나갑니다.'
  };

  /* ---------- 통장(만 원) ----------
     달마다: 세전 강사료 = base[대표 해] × months[달] × (담당자 신뢰 계수) × (올해 일감 짜임 payMul) × (올해 수입 방식 payMul)
             업체를 끼면 수수료 fee 만큼 덜 들어오고, 3.3%를 뗀 금액이 통장에 들어옵니다.
             고정 지출 fixed[대표 해]는 방학 달에도 같습니다. 신뢰 계수 = trustMul[0] + (trustMul[1]-trustMul[0]) × 신뢰/100 */
  D.PAY = {
    tax: 0.033,
    start: 30,
    months: { 3: 1, 4: 1, 5: 1, 6: 1, 7: 0.5, 8: 0.1, 9: 1, 10: 1, 11: 1, 12: 0.7, 1: 0.3, 2: 0.1 },
    trustMul: [0.9, 1.1],
    base:  { y1: 58, y2: 63, y3: 68, y4: 73, y5: 77, y7: 83, y10: 90, y15: 95, y20: 97 },
    fixed: { y1: 39, y2: 41, y3: 45, y4: 49, y5: 51, y7: 56, y10: 61, y15: 64, y20: 66 },
    fixedNote: '월세 몫, 교통비, 통신비, 건강보험료, 국민연금을 합친 돈입니다.',
    gross: function (stageId, month, trust, payMul, fee) {
      var P = D.PAY, t = P.trustMul[0] + (P.trustMul[1] - P.trustMul[0]) * Math.max(0, Math.min(100, trust)) / 100;
      return P.base[stageId] * P.months[month] * t * (payMul || 1) * (1 - (fee || 0));
    },
    net: function (stageId, month, trust, payMul, fee) { return D.PAY.gross(stageId, month, trust, payMul, fee) * (1 - D.PAY.tax); }
  };

  /* ---------- 숫자 균형 ---------- */
  D.BAL = {
    weekMs: { 1: 1200, 3: 400, 8: 150 },
    weeksPerMonth: 4,
    hpStart: 100,
    regen: 2.4,              // 수업 있는 달 주마다 저절로 돌아오는 체력
    vacRegen: 13,            // 방학 주마다 회복
    stageRegen: 0.25,
    taskDue: 5,
    pendingStress: 0.35,
    lowReqAt: 30,            // 담당자 신뢰가 이보다 낮으면 문의·재요청이 늘어남
    lowReqRate: 0.14,
    lowStuAt: 30,            // 수강생 반응이 이보다 낮으면 학부모·수강생 문의가 늘어남
    overlapFrom: 3,
    overlapRate: 0.4,
    reqCarry: 0.3, reqBase: 45,
    stuCarry: 0.5, stuBase: 50,
    classesPerYear: [30, 52],
    sickWeeks: 3, sickHp: 50,
    leaveHp: 100,
    stages: [0, 40, 110, 220, 370, 560],
    rates: { prep: 0.20, gear: 0.15, contact: 0.14, ask: 0.12, bill: 0.08, pitch: 0.10 },
    monthBusy: { 3: 1.3, 4: 1.1, 5: 1.0, 6: 1.1, 7: 0.6, 8: 0.3, 9: 1.3, 10: 1.1, 11: 1.0, 12: 0.7, 1: 0.5, 2: 0.3 }
  };
  D.COLLAPSE = {
    sickWeeks: 3,
    sickCoin: -6,
    leaveYearNote: '쉬어 간 해로 기록에 남습니다. 돌아올 때 담당자들은 연락처 그대로 있습니다.',
    backNews: '담당 선생님이 복귀 첫 주 시간표를 가볍게 짜 주었습니다.'
  };

  /* ---------- 할 일 ---------- */
  D.TASKS = {
    prep: {
      name: '수업 준비', icon: 'note',
      good: { hp: -6, stu: 2, skill: 0.6 }, quick: { hp: -2, risk: { p: 0.4, stu: -4, spawn: 'prep', news: '준비가 헐거워 수업 중간에 말이 막혔습니다.' } },
      miss: { hp: -9, stu: -6 },
      titles: ['이번 주 활동지 만들기', '새 단원 슬라이드 정리', '준비물 개수 세기', '지난 시간 복습 퀴즈 만들기', '결석한 아이 보충 자료', '발표 순서 정하기', '시험 기간 짧은 수업안']
    },
    gear: {
      name: '교구 챙기기·이동', icon: 'run',
      good: { hp: -5, req: 1, skill: 0.3 }, quick: { hp: -1.5, risk: { p: 0.35, hp: -4, stu: -2, news: '교구 하나를 두고 와서 수업이 십 분 늦게 시작했습니다.' } },
      miss: { hp: -8, req: -4 },
      titles: ['교구 상자 두 개 싣기', '건전지와 멀티탭 확인', '버스 환승 시간 맞추기', '노트북 충전기 챙기기', '화요일 학교 짐 정리', '비 오는 날 우산과 가방 포장']
    },
    contact: {
      name: '담당자 연락', icon: 'phone',
      good: { hp: -3, req: 3 }, quick: { hp: -1, risk: { p: 0.4, req: -4, news: '시간표를 잘못 알아 교실 문 앞에서 십 분을 서 있었습니다.' } },
      miss: { hp: -6, req: -7 },
      titles: ['다음 달 시간표 확인', '출강 확인서 제출', '교실 사용 요청', '결석 학생 명단 확인', '강사 연수 일정 문의', '행사 날 수업 변경 연락', '강사 인적 사항 서류']
    },
    ask: {
      name: '학부모·수강생 문의', icon: 'heart',
      good: { hp: -4, stu: 3 }, quick: { hp: -1, risk: { p: 0.4, stu: -4, news: '짧게 답한 것이 차갑게 읽혔다며 다시 연락이 왔습니다.' } },
      miss: { hp: -7, stu: -7 },
      titles: ['진도가 느리지 않느냐는 문의', '친구와 같은 반으로 바꿔 달라는 부탁', '준비물 가격 문의', '아이가 수업을 싫어한다는 얘기', '결석 보강 가능 여부', '수업 사진을 보내 달라는 부탁', '시험 기간 수업 단축 요청']
    },
    bill: {
      name: '청구·세금 서류', icon: 'doc',
      good: { hp: -4, coin: 2 }, quick: { hp: -1, risk: { p: 0.35, coin: -2, news: '출석부 한 칸이 비어 강사료 입금이 한 달 밀렸습니다.' } },
      miss: { hp: -7, coin: -4, req: -2 },
      titles: ['이번 달 출석부와 일지 정리', '강사료 청구서 쓰기', '입금 내역 확인', '영수증 모으기', '원천징수 영수증 요청', '업체 정산표 대조']
    },
    pitch: {
      name: '지원서·제안서', icon: 'inbox',
      good: { hp: -5, req: 1, coin: 5, skill: 0.3 }, quick: { hp: -1.5, risk: { p: 0.45, spawn: 'pitch', news: '서류가 반려되어 다시 내야 합니다.' } },
      miss: { hp: -8, req: -2, coin: -4 },
      titles: ['다음 학기 강사 모집 지원서', '프로그램 운영 제안서', '수업 계획서 한 장 요약', '새 기관에 보낼 소개 메일', '동료가 소개한 곳에 이력서 보내기', '여름 캠프 제안서', '강사 모집 공고 훑어보기']
    }
  };

  /* ---------- 첫 안내 8단계 (1년차 3월) ---------- */
  D.TUTORIAL = [
    { id: 'notice', icon: 'inbox', scene: 'notice', name: '공고 찾기', btn: '공고 찾기',
      what: '학교와 기관의 강사 모집 공고를 훑어 내가 맡을 수 있는 수업을 찾습니다.',
      why: '접수 기간이 일주일 안팎이라 놓치면 다음 학기를 기다립니다.' },
    { id: 'apply', icon: 'doc', scene: 'apply', name: '지원서와 수업 계획서', btn: '서류 내기',
      what: '이력서와 자기소개서, 프로그램 운영 계획서를 한 파일로 만들어 냅니다.',
      why: '서류를 통과해야 면접 자리에 앉을 수 있습니다.' },
    { id: 'interview', icon: 'seat', scene: 'interview', name: '면접', btn: '면접 보기',
      what: '어떤 수업을 어떻게 이끌지 말합니다. 아이들을 어떻게 대할지도 묻습니다.',
      why: '담당 선생님은 수업 실력과 함께 믿고 맡길 사람인지를 봅니다.' },
    { id: 'plan', icon: 'note', scene: 'plan', name: '교안 만들기', btn: '교안 만들기',
      what: '한 학기 수업을 주차별로 나누고 오늘 쓸 활동과 준비물을 적습니다.',
      why: '교안이 있으면 수업 중에 막혀도 다음 말이 나옵니다.' },
    { id: 'pack', icon: 'run', scene: 'pack', name: '교구 챙겨 이동', btn: '교구 챙기기',
      what: '교구와 노트북을 가방에 넣고 버스를 타고 학교까지 옮깁니다.',
      why: '하나라도 빠뜨리면 수업 한 시간이 통째로 흔들립니다.' },
    { id: 'teach', icon: 'board', scene: 'teach', name: '수업', btn: '수업하기',
      what: '출석을 부르고 준비한 활동을 이끌며 쏟아지는 질문에 답합니다.',
      why: '수업이 재미있어야 다음 주에도 자리가 찹니다.' },
    { id: 'bill', icon: 'check', scene: 'bill', name: '출석·일지와 강사료 청구', btn: '청구하기',
      what: '출석부와 수업 일지를 내고 이번 달 강사료를 청구합니다. 세금 3.3%를 뗀 돈이 통장에 들어옵니다.',
      why: '청구하지 않은 수업은 돈이 되지 않습니다.' },
    { id: 'renew', icon: 'heart', scene: 'renew', name: '만족도 조사와 재계약', btn: '재계약 받기',
      what: '학기말 만족도 조사와 수업 일지를 보고 다음 학기 계약 이야기가 오갑니다.',
      why: '재계약이 곧 다음 학기 일감입니다.' }
  ];
  D.TUTORIAL_DONE = '첫 수업이 끝났습니다.';

  /* ---------- 작업실과 강의실에 놓이는 물건 ---------- */
  D.SCENE = [
    { id: 'notice', name: '공고 보는 노트북', step: 'notice' },
    { id: 'apply', name: '서류 쌓인 책상', step: 'apply' },
    { id: 'interview', name: '면접 의자', step: 'interview' },
    { id: 'plan', name: '교안 만드는 책상', step: 'plan' },
    { id: 'pack', name: '교구 가방', step: 'pack' },
    { id: 'teach', name: '오늘의 강의실 스크린', step: 'teach' },
    { id: 'bill', name: '출석부와 청구서 서랍', step: 'bill' },
    { id: 'renew', name: '만족도 설문 판', step: 'renew' },
    { id: 'busstop', name: '버스 정류장' },
    { id: 'planboard', name: '교안 게시판', when: { task: 'prep', done: 1 } },
    { id: 'cartrack', name: '교구 수레 자리', when: { task: 'gear', done: 1 } },
    { id: 'namewall', name: '출강한 곳 명단 벽', when: { venues: 3 } },
    { id: 'shelf', name: '교재 책장', when: { classes: 60 } },
    { id: 'deskshare', name: '공유 사무실 자리', when: { year: 7 } },
    { id: 'groupboard', name: '강사 모임 보드', when: { card: 'meet' } },
    { id: 'studio', name: '작은 교육 스튜디오', when: { year: 15 } },
    { id: 'plaque', name: '우수 강사 패', when: { flag: 'awarded' } }
  ];

  /* ---------- 대표 해 ---------- */
  D.STAGES = [
    { id: 'y1', year: 1, name: '막 불려 나온 강사', goal: '첫 수업을 마치고 통장에 강사료가 들어오는 달을 맞습니다.',
      opens: ['안내 8단계', '할 일 여섯 가지와 통장', '학기 카드 네 가지'] },
    { id: 'y2', year: 2, name: '다음 학기를 받은 강사', goal: '재계약 면접을 넘고 담당 선생님의 이름을 익힙니다.',
      opens: ['올해 일감 짜임 고르기', '새 분야 공부 카드'] },
    { id: 'y3', year: 3, name: '학교가 둘이 된 강사', goal: '시간표가 겹치는 달에도 통장을 지킵니다.',
      opens: ['수입 방식 고르기', '강사 모임 카드', '5월 세금 신고'] },
    { id: 'y4', year: 4, name: '업체와 마주 앉은 강사', goal: '수수료 이야기와 교안 이야기에서 내 몫을 정합니다.',
      opens: ['업체 위탁 이야기', '교안 공유 요청'] },
    { id: 'y5', year: 5, name: '출강하는 곳이 늘어난 강사', goal: '학교 세 곳을 오가며 이동과 통장을 함께 돌립니다.',
      opens: ['시급제 전환 공문', '여름 방학 통장 지키기'] },
    { id: 'y7', year: 7, name: '이름이 불리는 강사', goal: '새 분야를 열고 보험까지 챙깁니다.',
      opens: ['콘텐츠 만들기 카드', '노무제공자 보험 안내'] },
    { id: 'y10', year: 10, name: '갈림길에 선 강사', goal: '지금까지 쌓은 것을 어디에 쓸지 정합니다.',
      opens: ['강의에 남는 길', '교재·콘텐츠를 쓰는 길', '강사를 기르는 길', '작은 교육 회사를 차리는 길'] },
    { id: 'y15', year: 15, name: '고른 길을 걷는 강사', goal: '고른 길의 일을 한 해 동안 해냅니다.',
      opens: ['길마다 다른 일', '새로 들어온 강사들'] },
    { id: 'y20', year: 20, name: '스무 해째 강사', goal: '마지막 한 해를 마무리하고 걸어온 길을 봅니다.',
      opens: ['마지막 해의 사건', '결말'] }
  ];

  D.SKIPS = [
    { from: 5, to: 7, text: '여섯 해째에는 공고에서 떨어진 학기가 한 번 있었고 비수기를 두 번 알뜰하게 났습니다. 수업 수백 시간이 일지에 남았습니다.', fx: { skill: 8, coin: 20 }, classes: 80 },
    { from: 7, to: 10, text: '세 해 동안 노트북이 한 번 바뀌었고 같은 모임 동료 둘이 다른 일을 찾아 떠났습니다. 새 학기 첫 수업의 떨림은 많이 줄었습니다.', fx: { skill: 12, coin: 40 }, classes: 110 },
    { from: 10, to: 15, text: '다섯 해가 학기와 방학, 공고와 재계약으로 지나갔습니다. 처음 가르친 아이들이 대학에 갔다는 소식이 들립니다.', fx: { skill: 15, coin: 70 }, classes: 200 },
    { from: 15, to: 20, text: '고른 길 위에서 다섯 해가 갔습니다. 처음 쓰던 교구 상자는 이제 수업에서 쓰이지 않고 창고에 놓여 있습니다.', fx: { skill: 12, coin: 70 }, classes: 200 }
  ];

  /* ---------- 학기 카드(반기 카드, 3월·9월) ---------- */
  D.CARDS = [
    { id: 'plan', name: '교안 다듬기', icon: 'note', cost: 1.4, from: 1,
      gain: { skill: 0.8 }, eff: '강의력 주마다 +0.8',
      risk: '수업 있는 주에는 퇴근이 늦어집니다' },
    { id: 'reach', name: '일감 넓히기', icon: 'door', cost: 1.5, from: 1,
      gain: { req: 0.2 }, mod: { rate: { pitch: 1.5 } }, eff: '지원서·제안서 일이 늘어 새 일감이 들어올 길이 열립니다',
      risk: '서류가 반려되면 쓴 시간이 남지 않습니다' },
    { id: 'sidejob', name: '부업', icon: 'hobong', cost: 1.7, from: 1,
      gain: { coin: 1.2 }, mod: { rate: { prep: 1.1 } }, eff: '통장 주마다 +1.2',
      risk: '체력이 더 들고 수업 준비 시간이 줄어듭니다' },
    { id: 'rest', name: '쉼', icon: 'rest', cost: -1.8, from: 1, rest: true,
      gain: { skill: -0.1 }, eff: '체력 주마다 +1.8',
      risk: '일감을 따는 일이 늦어집니다' },
    { id: 'study', name: '새 분야 공부', icon: 'cap', cost: 1.6, from: 2,
      gain: { skill: 0.4 }, mod: { goodBonus: { pitch: { coin: 2 } } }, eff: '지원서·제안서가 통과될 때 통장 +2',
      risk: '연수비와 공부 시간이 듭니다' },
    { id: 'meet', name: '강사 모임', icon: 'team', cost: 1.0, from: 3,
      gain: { req: 0.3, stu: 0.1 }, eff: '담당자 신뢰 주마다 +0.3',
      risk: '모임 뒤풀이 날은 다음 날 몸이 무겁습니다' },
    { id: 'content', name: '콘텐츠 만들기', icon: 'bulb', cost: 1.5, from: 7,
      gain: { stu: 0.3, skill: 0.2 }, eff: '수강생 반응 주마다 +0.3',
      risk: '쉬는 날 밤이 영상 편집으로 사라집니다' },
    { id: 'mentor', name: '후배 강사 돕기', icon: 'star', cost: 1.1, from: 10,
      gain: { req: 0.3, skill: 0.1 }, eff: '담당자 신뢰 주마다 +0.3',
      risk: '내 수업 준비 시간이 줄어듭니다' }
  ];

  /* ---------- 올해 일감 짜임, 수입 방식 (위험 예고) ---------- */
  /* payMul 은 한 달 강사료 배율, fee 는 업체가 떼는 비율, venues 는 이 짜임일 때 출강하는 곳 수 */
  D.ROLES = [
    { id: 'one', name: '한 학교 여러 반', venues: 1, payMul: 0.97, fee: 0,
      warn: '이동이 가볍고 담당 선생님과 가까워지지만 그 학교 한 곳에 수입이 걸립니다',
      mod: { gear: 0.6, contact: 0.8, prep: 1.1 }, gainMod: { req: 0.1 } },
    { id: 'many', name: '여러 학교 조금씩', venues: 3, payMul: 1.08, fee: 0,
      warn: '수입은 늘지만 교구 이동과 시간표 조율 일이 크게 늘어납니다',
      mod: { gear: 1.6, contact: 1.4, bill: 1.3 } },
    { id: 'agency', name: '업체 위탁 끼기', venues: 2, payMul: 1.2, fee: 0.12,
      warn: '일감은 업체가 가져다주지만 수수료가 떼이고 업체 양식이 늘어납니다',
      mod: { prep: 1.2, bill: 0.6, pitch: 0.5 } }
  ];
  D.PAYMODES = [
    { id: 'tuition', name: '수강료 방식', payMul: 1.03,
      warn: '신청 인원이 많으면 수입이 늘고 적으면 반이 문을 닫을 수 있습니다',
      mod: { ask: 1.4, pitch: 1.2 } },
    { id: 'hourly', name: '시급 방식', payMul: 0.96,
      warn: '수입은 일정하지만 늘어날 몫이 적고 방학에는 시간표가 줄어듭니다',
      mod: { bill: 1.2, contact: 1.1 }, gainMod: { coin: 0.05 } }
  ];
  D.ASSIGN_META = { role: { from: 2, first: 'one' }, pay: { from: 3, first: 'hourly' } };

  /* 예고했던 일이 실제로 올 때 (week 는 그해 1~48주) */
  D.WARN_EVENTS = [
    { id: 'one_more', when: { role: 'one', week: 7 }, text: '담당 선생님이 반을 하나 더 열자고 합니다. 같은 교실에서 준비할 것이 두 배로 늡니다.', spawn: ['prep', 'prep'], fx: { hp: -3 } },
    { id: 'one_head', when: { role: 'one', week: 35 }, p: 0.5, text: '교장 선생님이 바뀌어 외부 강사 운영 계획을 다시 본다고 합니다.', spawn: ['contact', 'pitch'], fx: { req: -2 }, okText: '새 교장 선생님이 수업을 둘러보고 고개를 끄덕였습니다.' },
    { id: 'many_clash', when: { role: 'many', week: 4 }, text: '두 학교의 시간표가 같은 수요일 오후에 겹쳤습니다.', spawn: ['contact', 'contact', 'gear'], fx: { hp: -3 } },
    { id: 'many_box', when: { role: 'many', week: 27 }, p: 0.6, text: '학교와 학교 사이 계단에서 교구 상자 하나가 터졌습니다.', spawn: ['gear', 'gear'], fx: { hp: -4, coin: -2 }, okText: '올해는 짐이 한 번도 터지지 않고 지나갔습니다.' },
    { id: 'agency_form', when: { role: 'agency', week: 10 }, text: '업체가 새 수업안 양식을 보냈습니다. 지금까지 쓴 교안을 전부 옮겨 써야 합니다.', spawn: ['prep', 'bill'], fx: { hp: -3 } },
    { id: 'agency_table', when: { role: 'agency', week: 33 }, p: 0.5, text: '업체 정산표에 내가 아는 숫자와 다른 칸이 있습니다.', spawn: ['bill', 'bill'], fx: { coin: -2 }, okText: '정산표와 일지가 정확히 맞았습니다.' },
    { id: 'tuition_low', when: { pay: 'tuition', week: 13 }, p: 0.6, text: '신청 인원이 모자라 한 반이 폐강 위기입니다.', spawn: ['ask', 'pitch'], fx: { coin: -4 }, okText: '신청이 넉넉해 모든 반이 문을 열었습니다.' },
    { id: 'tuition_peak', when: { pay: 'tuition', week: 29 }, text: '가을 학기 신청이 몰려 문의가 한꺼번에 들어옵니다.', spawn: ['ask', 'ask', 'ask'], fx: { hp: -3 } },
    { id: 'hourly_cut', when: { pay: 'hourly', week: 16 }, p: 0.5, text: '시험 기간이라 이번 달 수업이 두 번 줄었습니다. 시급제라 그만큼 강사료가 줄어듭니다.', spawn: ['bill'], fx: { coin: -3 }, okText: '시험 기간에도 수업이 빠지지 않았습니다.' },
    { id: 'hourly_slip', when: { pay: 'hourly', week: 37 }, text: '시간표 개편으로 수업 시간이 바뀌어 담당자와 일정을 다시 맞춥니다.', spawn: ['contact', 'contact'] }
  ];

  /* ---------- 노하우 ---------- */
  D.KNOWHOW = [
    { id: 'lessonset', name: '교안 한 벌', icon: 'note', text: '수업 준비에 드는 체력이 30% 줄어듭니다.', mod: { cost: { prep: 0.7 } } },
    { id: 'twobags', name: '가방 두 개', icon: 'run', text: '교구 챙기기·이동에 드는 체력이 30% 줄어듭니다.', mod: { cost: { gear: 0.7 } } },
    { id: 'mapfirst', name: '길 미리 보기', icon: 'flag', text: '교구 챙기기·이동 일이 25% 덜 생깁니다.', mod: { rate: { gear: 0.75 } } },
    { id: 'morningcall', name: '전화는 오전에', icon: 'phone', text: '담당자 연락 마감이 1주 늘어납니다.', mod: { dueTask: { contact: 1 } } },
    { id: 'faqpage', name: '자주 묻는 질문 한 장', icon: 'doc', text: '학부모·수강생 문의가 25% 덜 생깁니다.', mod: { rate: { ask: 0.75 } } },
    { id: 'billday', name: '청구는 말일에', icon: 'check', text: '강사료 청구에 드는 체력이 30% 줄어듭니다.', mod: { cost: { bill: 0.7 } } },
    { id: 'pitchform', name: '제안서 틀', icon: 'bulb', text: '지원서·제안서가 통과되면 통장 +2를 더 받습니다.', mod: { goodBonus: { pitch: { coin: 2 } } } },
    { id: 'restday', name: '쉬는 날 지키기', icon: 'sun', text: '주마다 체력이 0.3 더 돌아옵니다.', mod: { regen: 0.3 } },
    { id: 'thankcard', name: '감사 카드', icon: 'heart', text: '담당자 신뢰가 주마다 0.2씩 올라갑니다.', mod: { gain: { req: 0.2 } } },
    { id: 'icebreak', name: '첫 오 분 놀이', icon: 'star', text: '수강생 반응이 주마다 0.2씩 올라갑니다.', mod: { gain: { stu: 0.2 } } },
    { id: 'offsave', name: '비수기 적금', icon: 'medal', text: '방학 주마다 체력이 3 더 돌아옵니다.', mod: { vacRegen: 3 } },
    { id: 'sidecash', name: '용돈벌이 한 줄', icon: 'hobong', text: '통장이 주마다 0.4씩 늘어납니다.', mod: { gain: { coin: 0.4 } } }
  ];

  /* 고른 선택이 남기는 지속 효과 */
  D.FLAGS = {
    freeFavor: { gain: { req: 0.1 } },
    taxLate: {},
    borrowed: { gain: { coin: -0.3 } },
    insured: { gain: { coin: -0.15 } },
    insUp: { gain: { coin: -0.5 } },
    sharedPlan: { gain: { req: 0.1 } },
    hourlyIn: { gain: { coin: 0.1 } },
    bookIdea: { gain: { skill: 0.1 } },
    keepDoor: {},
    peerHelp: { gain: { stu: 0.05 } },
    awarded: {}
  };

  /* ---------- 올해 목표(판정은 pack) ----------
     kind: res(자원 값) | stage(강의력 단계) | coin(통장 잔액) | good(올해 제대로 마친 일 수) | cnt(기록 값) */
  D.GOALS = {
    y1: { text: '담당자 신뢰 60', kind: 'res', id: 'req', target: 60 },
    y2: { text: '강의력 2단계', kind: 'stage', target: 2 },
    y3: { text: '통장 40만 원 이상으로 해 넘기기', kind: 'coin', target: 40 },
    y4: { text: '제대로 마친 일 18건', kind: 'good', target: 18 },
    y5: { text: '출강한 곳 3곳', kind: 'cnt', id: 'venues', target: 3 },
    y7: { text: '수강생 반응 65', kind: 'res', id: 'stu', target: 65 },
    y10: { text: '통장 60만 원 이상으로 해 넘기기', kind: 'coin', target: 60 },
    y15: { text: '강의력 4단계', kind: 'stage', target: 4 },
    y20: { text: '담당자 신뢰 70', kind: 'res', id: 'req', target: 70 }
  };

  /* ---------- 현장의 딜레마 ---------- */
  /* fx: 바로 적용, out: 확률 갈래 [{p, fx, news, flag}], note: 결과 미리보기 끝에 붙는 한 줄 */
  D.DILEMMAS = [
    /* 1년차 */
    { id: 'freeask', year: 1, week: 14, tag: '부탁',
      title: '한 번만 무료로',
      text: '오 선생님이 학부모 공개 수업 날 특강을 한 번만 무료로 해 줄 수 있느냐고 묻습니다. 준비에 이틀이 듭니다.',
      choices: [
        { label: '기쁘게 한다', fx: { hp: -7 },
          out: [{ p: 0.7, fx: { req: 4, stu: 1 }, news: '특강이 끝나고 교장 선생님이 이름을 기억해 주었습니다.', flag: 'freeFavor' }, { p: 0.3, fx: { req: 1 }, news: '다음에도 무료로 부탁해도 되는 분위기가 되었습니다.' }] },
        { label: '강사료를 물어본다', fx: { hp: -2 },
          out: [{ p: 0.5, fx: { coin: 4, req: 1 }, news: '예산에서 사례비가 나왔습니다. 오 선생님이 애써 주었습니다.' }, { p: 0.5, fx: { req: -2 }, news: '예산이 없다는 답을 들었습니다. 분위기가 살짝 어색해졌습니다.' }] },
        { label: '이번에는 어렵다고 한다', fx: {},
          out: [{ p: 0.6, fx: {}, news: '다음에 다시 이야기하자고 했습니다.' }, { p: 0.4, fx: { req: -4 }, news: '다른 강사에게 부탁이 갔습니다. 소식이 한동안 뜸했습니다.' }] }
      ] },
    { id: 'bag', year: 1, week: 26, tag: '교구 운반',
      title: '무거운 교구 가방',
      text: '두 학교를 오가는 날, 교구 가방이 어깨를 누릅니다. 택시를 타면 오늘 강사료의 절반이 날아갑니다.',
      choices: [
        { label: '택시를 탄다', fx: { coin: -3, hp: 2 } },
        { label: '지하철로 간다', fx: { hp: -6 },
          out: [{ p: 0.8, fx: { skill: 0.5 }, news: '짐을 끌고도 시간에 맞췄습니다.' }, { p: 0.2, fx: { req: -3 }, news: '환승을 놓쳐 수업이 오 분 늦게 시작했습니다.' }] },
        { label: '교구를 반으로 줄인다', fx: { hp: -3 },
          out: [{ p: 0.6, fx: { stu: 2 }, news: '교구 없이 말로 하는 활동이 뜻밖에 잘 먹혔습니다.' }, { p: 0.4, fx: { stu: -3 }, news: '아이들이 교구가 없다며 시큰둥해했습니다.' }] }
      ] },
    { id: 'hoarse', year: 1, week: 36, tag: '아픈 날',
      title: '목이 잠긴 아침',
      text: '수업 한 시간 전, 목소리가 나오지 않습니다. 계약서에는 못 나올 때 강사가 대신할 사람을 구한다고 적혀 있습니다.',
      choices: [
        { label: '대체 강사를 구한다', fx: { coin: -4, hp: 3 },
          out: [{ p: 0.7, fx: { req: 1 }, news: '동료 강사가 수업을 맡아 주었습니다. 저녁에 커피를 사기로 했습니다.' }, { p: 0.3, fx: { req: -3 }, news: '연락이 닿는 사람이 없어 휴강 문자를 보냈습니다.' }] },
        { label: '쉰 목으로 나간다', fx: { hp: -8 },
          out: [{ p: 0.5, fx: { stu: 2 }, news: '손짓으로 하는 수업이 뜻밖에 웃겼습니다.' }, { p: 0.5, fx: { stu: -4, hp: -4 }, news: '뒷자리까지 목소리가 닿지 않았습니다.' }] },
        { label: '보강 날짜를 잡는다', fx: { hp: -3 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '다음 주에 보강을 하기로 정리되었습니다.' }, { p: 0.4, fx: { req: -2, stu: -2 }, news: '보강 날짜가 서로 맞지 않아 한 주가 비었습니다.' }] }
      ] },
    /* 2년차 */
    { id: 'fullclass', year: 2, week: 15, tag: '폐강',
      title: '모자란 신청 인원',
      text: '수강료로 운영되는 수업에 신청이 여덟 명뿐입니다. 한 명만 더 있으면 반이 유지된다는 말이 나옵니다.',
      choices: [
        { label: '전단을 돌린다', fx: { hp: -6 },
          out: [{ p: 0.5, fx: { coin: 5, stu: 1 }, news: '신청이 두 명 늘어 반이 유지되었습니다.' }, { p: 0.5, fx: { coin: -2 }, news: '전단은 교실 바닥에서 발견되었습니다.' }] },
        { label: '여덟 명으로 연다', fx: { coin: -3, stu: 2 }, note: '인원이 적어 한 명 한 명 챙기기는 쉬움' },
        { label: '다른 반과 합친다', fx: { hp: -2 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '학년이 다른 아이들이 섞여 뜻밖에 잘 어울렸습니다.' }, { p: 0.4, fx: { stu: -3 }, news: '수준 차이가 커서 수업 진행이 어려웠습니다.' }] }
      ] },
    { id: 'latetext', year: 2, week: 26, tag: '학부모',
      title: '밤 열한 시의 문자',
      text: '한 학부모가 밤 열한 시에 문자를 보냈습니다. 아이가 수업이 재미없다고 했다는 내용입니다.',
      choices: [
        { label: '바로 답장한다', fx: { hp: -3 },
          out: [{ p: 0.6, fx: { stu: 2 }, news: '학부모가 고맙다며 이모티콘을 보냈습니다.' }, { p: 0.4, fx: { hp: -4 }, news: '답장에 답장이 이어져 자정을 넘겼습니다.' }] },
        { label: '아침에 정중히 답한다', fx: { hp: -1 },
          out: [{ p: 0.7, fx: { stu: 1 }, news: '아침 답장에 학부모가 사과까지 했습니다.' }, { p: 0.3, fx: { stu: -2, req: -1 }, news: '학부모가 담당 선생님께 먼저 전화했습니다.' }] },
        { label: '아이를 먼저 만난다', fx: { hp: -4, skill: 1 },
          out: [{ p: 0.7, fx: { stu: 3 }, news: '아이는 친구 자리가 멀어서 그랬다고 했습니다. 자리를 바꿨습니다.' }, { p: 0.3, fx: {}, news: '아이는 별말 없이 웃기만 했습니다.' }] }
      ] },
    { id: 'renewal', year: 2, week: 38, tag: '재계약',
      real: '경기도교육청 2027학년도 초등 외부강사 공고(2026년 11월)는 이력서, 자기소개서, 운영 제안서를 받고 서류 뒤 면접으로 뽑았습니다. 계약 기간은 한 학년도(약 1년)였습니다.',
      title: '재계약 면접 자리',
      text: '다음 학년도 공고가 났습니다. 같은 학교여도 서류와 면접을 다시 거칩니다. 면접관이 올해 한 일을 묻습니다.',
      choices: [
        { label: '수강생 수를 말한다', fx: { hp: -3 },
          out: [{ p: 0.6, fx: { req: 3 }, news: '숫자가 분명해서 면접관이 메모를 했습니다.' }, { p: 0.4, fx: { req: -1 }, news: '수가 적은 반 이야기에 면접관 표정이 굳었습니다.' }] },
        { label: '아이들 변화 말하기', fx: { hp: -3 },
          out: [{ p: 0.6, fx: { req: 2, stu: 2 }, news: '발표를 처음 해 본 아이 이야기에 면접관이 웃었습니다.' }, { p: 0.4, fx: { req: 0 }, news: '구체적인 근거를 물었는데 대답이 막혔습니다.' }] },
        { label: '내년 계획 말하기', fx: { hp: -4 },
          out: [{ p: 0.5, fx: { req: 4 }, news: '새 단원 계획이 마음에 든다는 말을 들었습니다.' }, { p: 0.5, fx: { req: -2 }, news: '올해 이야기를 먼저 듣고 싶었다는 말이 돌아왔습니다.' }] }
      ] },
    /* 3년차 */
    { id: 'taxmay', year: 3, week: 11, tag: '세금',
      title: '5월의 신고 기간',
      text: '작년 강사료에서 미리 뗀 세금을 정산할 달입니다. 영수증과 입금 내역이 휴대폰 사진첩에 흩어져 있습니다.',
      choices: [
        { label: '직접 신고한다', fx: { hp: -6 },
          out: [{ p: 0.6, fx: { coin: 3, skill: 0.3 }, news: '환급이 조금 돌아왔습니다. 숫자 공부도 되었습니다.' }, { p: 0.4, fx: { hp: -3, coin: -1 }, news: '비용 항목을 빠뜨려 한 번 더 고쳤습니다.' }] },
        { label: '세무사에게 맡긴다', fx: { coin: -4, hp: -1 },
          out: [{ p: 0.8, fx: { coin: 2 }, news: '세무사가 놓칠 뻔한 항목을 찾아 주었습니다.' }, { p: 0.2, fx: {}, news: '환급액이 수수료와 비슷했습니다.' }] },
        { label: '다음 주로 미룬다', fx: {},
          out: [{ p: 0.5, fx: {}, news: '다음 주에 겨우 시간을 냈습니다.' }, { p: 0.5, fx: { coin: -5, hp: -3 }, news: '가산세 안내문이 우편함에 들어 있었습니다.', flag: 'taxLate' }] }
      ] },
    { id: 'clash', year: 3, week: 28, tag: '시간표',
      title: '겹친 수요일 세 시',
      text: '두 학교에서 같은 수요일 세 시에 수업을 달라고 합니다. 둘 다 이번 학기 가장 큰 수입원입니다.',
      choices: [
        { label: '시간 조정 부탁', fx: { hp: -3 },
          out: [{ p: 0.5, fx: { req: 2 }, news: '담당 선생님이 시간표를 한 칸 옮겨 주었습니다.' }, { p: 0.5, fx: { req: -3 }, news: '시간표 바꾸기가 어렵다는 답이 돌아왔습니다.' }] },
        { label: '빠듯하게 맞춘다', fx: { hp: -8 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '첫 수업을 오 분 일찍 끝내고 달려 시간에 맞췄습니다.' }, { p: 0.4, fx: { req: -3, stu: -3 }, news: '둘째 학교에서 십 분 늦게 시작했습니다.' }] },
        { label: '한 곳을 내려놓는다', fx: { coin: -8, hp: 2 }, note: '다음 학기 그 학교와는 연락이 뜸해질 수 있음' }
      ] },
    { id: 'healthbill', year: 3, week: 34, tag: '보험료',
      real: '직장에 소속되지 않은 지역가입자는 건강보험료를 전액 본인이 냅니다. 2026년 보건복지부가 정한 소득 부분 보험료율은 7.19%입니다.',
      title: '건강보험 고지서',
      text: '우편함에 건강보험료 고지서가 왔습니다. 지난달보다 두 칸 올랐습니다. 소득 신고가 늘었기 때문이라고 합니다.',
      choices: [
        { label: '그대로 납부한다', fx: { coin: -2 }, flag: 'insUp', note: '이달부터 고정 지출이 조금 늘어남' },
        { label: '공단에 묻는다', fx: { hp: -3 },
          out: [{ p: 0.5, fx: {}, news: '상담원이 계산 방법을 차근차근 설명해 주었습니다. 이유는 이해했습니다.' }, { p: 0.5, fx: { hp: -2, coin: -2 }, news: '통화 대기가 길었고 결과는 같았습니다.', flag: 'insUp' }] },
        { label: '나눠 낼 방법 찾기', fx: { hp: -1 },
          out: [{ p: 0.6, fx: { coin: -1 }, news: '이번 달 부담이 조금 줄었습니다.', flag: 'insUp' }, { p: 0.4, fx: { coin: -2 }, news: '방법이 없다는 답을 받았습니다.', flag: 'insUp' }] }
      ] },
    /* 4년차 */
    { id: 'agencycut', year: 4, week: 8, tag: '업체',
      real: '경기도교육청은 2024년 업체위탁 실무 가이드북을 따로 펴냈습니다. 학교와 강사가 직접 계약하는 개인위탁과 학교가 업체와 계약하는 업체위탁으로 나뉩니다.',
      title: '수수료 이야기',
      text: '업체 한 실장님이 다음 학기부터 수수료 비율을 올리겠다고 합니다. 대신 학교 한 곳을 더 소개해 준다고 합니다.',
      choices: [
        { label: '받고 새 학교를 맡는다', fx: { coin: -3, hp: -4 },
          out: [{ p: 0.6, fx: { req: 2 }, news: '새 학교는 교실이 넓고 담당 선생님이 친절했습니다.' }, { p: 0.4, fx: { hp: -3 }, news: '새 학교는 버스를 두 번 갈아타야 했습니다.' }] },
        { label: '수수료 조정을 부탁한다', fx: { hp: -2 },
          out: [{ p: 0.4, fx: { coin: 3 }, news: '비율을 조금 깎아 주었습니다.' }, { p: 0.6, fx: { req: -3 }, news: '다른 강사들은 말이 없다더라는 답이 돌아왔습니다.' }] },
        { label: '직접 계약을 찾는다', fx: { hp: -6 },
          out: [{ p: 0.5, fx: { coin: 4, req: 2 }, news: '학교 한 곳과 직접 계약을 맺었습니다.' }, { p: 0.5, fx: { coin: -4 }, news: '일감이 비어 한 달 수입이 줄었습니다.' }] }
      ] },
    { id: 'planask', year: 4, week: 26, tag: '교안',
      title: '교안을 통째로',
      text: '기관 담당자가 다음 학기 강사에게 넘기겠다며 교안 파일을 통째로 공유해 달라고 합니다. 만드는 데 두 달이 걸렸습니다.',
      choices: [
        { label: '파일을 준다', fx: { req: 3 },
          out: [{ p: 0.5, fx: {}, news: '교안은 새 강사의 첫 수업에 그대로 쓰였습니다.', flag: 'sharedPlan' }, { p: 0.5, fx: { req: 1 }, news: '새 강사가 고맙다는 인사를 보내왔습니다.' }] },
        { label: '요약본만 준다', fx: { hp: -2 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '요약본으로도 충분하다는 답을 받았습니다.' }, { p: 0.4, fx: { req: -2 }, news: '전체가 필요하다며 다시 연락이 왔습니다.' }] },
        { label: '따로 계약하자 한다', fx: { hp: -3 },
          out: [{ p: 0.4, fx: { coin: 6 }, news: '자료 이용료를 처음으로 받았습니다.' }, { p: 0.6, fx: { req: -4 }, news: '분위기가 굳었습니다. 담당자는 알아보겠다고만 했습니다.' }] }
      ] },
    { id: 'openrage', year: 4, week: 38, tag: '민원',
      title: '공개 수업 날의 목소리',
      text: '한 학부모가 공개 수업 중에 아이들이 보는 앞에서 목소리를 높였습니다. 수업 내용이 아이에게 맞지 않는다고 합니다.',
      choices: [
        { label: '멈추고 들어 본다', fx: { hp: -5 },
          out: [{ p: 0.6, fx: { stu: 2, req: 2 }, news: '끝까지 듣자 학부모의 목소리가 낮아졌습니다.' }, { p: 0.4, fx: { hp: -4, stu: -2 }, news: '이야기가 길어져 수업 시간이 절반이 되었습니다.' }] },
        { label: '담당 선생님을 부른다', fx: { hp: -1, req: -1 },
          out: [{ p: 0.7, fx: {}, news: '담당 선생님이 학부모를 밖으로 모셨습니다.' }, { p: 0.3, fx: { req: -2 }, news: '담당 선생님이 곤란한 표정을 지었습니다.' }] },
        { label: '끝나고 이야기한다', fx: { hp: -4 },
          out: [{ p: 0.5, fx: { stu: 1 }, news: '아이들은 수업을 끝까지 즐겼습니다. 학부모도 마지막에 사과했습니다.' }, { p: 0.5, fx: { stu: -3, req: -2 }, news: '학부모가 수업이 끝날 때까지 서서 지켜보았습니다.' }] }
      ] },
    /* 5년차 */
    { id: 'hourlyswitch', year: 5, week: 6, tag: '수강료',
      title: '시급제로 바뀐다는 공문',
      text: '학교가 방과후 수업을 시급제로 바꾼다고 알려 옵니다. 지난달 수강료 수입은 62만 원이었는데 시급 4만 원에 8시간이면 32만 원입니다.',
      choices: [
        { label: '시급제를 받아들인다', fx: { hp: -2 }, flag: 'hourlyIn', note: '수입은 줄지만 달마다 일정해짐' },
        { label: '시간을 늘려 달라 한다', fx: { hp: -3 },
          out: [{ p: 0.5, fx: { coin: 3, req: 1 }, news: '시간이 두 시간 늘어 수입 차이가 조금 줄었습니다.' }, { p: 0.5, fx: { req: -2 }, news: '시간표가 이미 짜여 있다는 답을 받았습니다.' }] },
        { label: '수강료 방식 학교 찾기', fx: { hp: -6 },
          out: [{ p: 0.5, fx: { coin: 3 }, news: '수강료 방식인 학교의 공고를 찾았습니다.' }, { p: 0.5, fx: { coin: -2 }, news: '지원서만 쓰고 연락은 오지 않았습니다.' }] }
      ] },
    { id: 'summergap', year: 5, week: 20, tag: '비수기',
      title: '여름 방학 통장',
      text: '8월이 다가옵니다. 수업은 거의 없는데 월세와 보험료는 그대로 나갑니다. 통장 잔액이 얇습니다.',
      choices: [
        { label: '단기 부업을 잡는다', fx: { hp: -6, coin: 6 } },
        { label: '모아 둔 돈으로 버틴다', fx: { coin: -5, hp: 3 } },
        { label: '가을 제안서 미리 쓰기', fx: { hp: -4 },
          out: [{ p: 0.6, fx: { coin: 2, req: 2 }, news: '가을 학기 수업 자리 하나가 일찍 확정되었습니다.' }, { p: 0.4, fx: {}, news: '쓴 제안서는 서랍에 들어갔습니다.' }] }
      ] },
    { id: 'sub', year: 5, week: 34, tag: '아픈 날',
      title: '대신 맡아 줄 사람',
      text: '수업이 세 개 겹친 주에 열이 납니다. 대체 강사를 구할 수 있는 사람은 한 명뿐인데 그 사람도 바쁩니다.',
      choices: [
        { label: '부탁한다', fx: { coin: -5, hp: 4 },
          out: [{ p: 0.7, fx: { req: 1 }, news: '동료가 하루 일정을 비워 수업을 맡아 주었습니다.', flag: 'peerHelp' }, { p: 0.3, fx: { req: -2 }, news: '동료가 거절해 한 수업이 휴강되었습니다.' }] },
        { label: '이틀 쉬고 보강한다', fx: { hp: -3 },
          out: [{ p: 0.6, fx: {}, news: '보강 날짜는 학교와 잘 맞았습니다.' }, { p: 0.4, fx: { stu: -3, req: -2 }, news: '보강이 맞지 않아 두 수업이 줄었습니다.' }] },
        { label: '열을 안고 나간다', fx: { hp: -10 },
          out: [{ p: 0.4, fx: { stu: 1 }, news: '마스크 뒤로 웃어 보이며 수업을 마쳤습니다.' }, { p: 0.6, fx: { hp: -6, stu: -3 }, news: '수업 도중 어지러워 앉아서 진행했습니다.' }] }
      ] },
    /* 7년차 */
    { id: 'newfield', year: 7, week: 14, tag: '새 분야',
      title: '새 수업 분야',
      text: '코딩 수업 강사가 부족하다는 말이 돌고 있습니다. 연수 신청비는 12만 원이고 석 달이 걸립니다. 내 분야와는 거리가 있습니다.',
      choices: [
        { label: '연수를 듣는다', fx: { coin: -12, hp: -5 },
          out: [{ p: 0.7, fx: { skill: 3, req: 1 }, news: '새 분야 수업을 맡을 자격이 생겼습니다.' }, { p: 0.3, fx: { skill: 1 }, news: '연수가 생각보다 입문 수준이었습니다.' }] },
        { label: '무료 영상으로 맛본다', fx: { hp: -3 },
          out: [{ p: 0.5, fx: { skill: 1 }, news: '영상 몇 개로 감을 잡았습니다.' }, { p: 0.5, fx: {}, news: '재미는 있었지만 수업 수준은 아니었습니다.' }] },
        { label: '지금 분야를 더 판다', fx: { hp: -2, skill: 1 } }
      ] },
    { id: 'insurance', year: 7, week: 30, tag: '보험',
      real: '방과후학교 강사는 2021년 7월부터 시행된 노무제공자 고용보험 적용 직종에 들어갔고 산재보험도 적용됩니다. 월 보수가 80만 원 미만이면 적용에서 빠지고 계약이 둘 이상이면 합산해 신청할 수 있습니다(2022년 1월부터).',
      title: '고용보험 안내문',
      text: '동료가 보험 이야기를 꺼냅니다. 가입하면 달마다 얼마씩 나가지만 일이 끊기거나 다쳤을 때 기댈 곳이 생긴다고 합니다.',
      choices: [
        { label: '가입 신청을 한다', fx: { coin: -2, hp: -2 }, flag: 'insured', note: '고정 지출이 조금 늘고 아플 때의 부담이 줄어듦' },
        { label: '다음 학기에 본다', fx: {} },
        { label: '동료와 같이 알아본다', fx: { hp: -2 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '모임 동료와 서류를 같이 챙겼습니다.', flag: 'insured' }, { p: 0.4, fx: {}, news: '내 월 보수는 기준에 못 미쳐 신청 대상이 되지 않았습니다.' }] }
      ] },
    { id: 'noextend', year: 7, week: 38, tag: '재계약',
      title: '점수는 좋았는데',
      text: '만족도 조사 점수는 학교에서 가장 높았다고 합니다. 그런데 다음 학년도 공고 결과에 내 이름이 없습니다.',
      choices: [
        { label: '이유를 정중히 묻는다', fx: { hp: -3 },
          out: [{ p: 0.5, fx: { req: 1, skill: 1 }, news: '새 과목 구성 때문이라는 설명과 함께 다음 기회를 약속받았습니다.' }, { p: 0.5, fx: { hp: -3 }, news: '학교 사정이라는 말만 돌아왔습니다.' }] },
        { label: '다른 학교 찾기', fx: { hp: -5, coin: -1 },
          out: [{ p: 0.6, fx: { coin: 4, req: 1 }, news: '이웃 학교 한 곳에서 면접 연락이 왔습니다.' }, { p: 0.4, fx: {}, news: '모집이 모두 끝난 학교뿐이었습니다.' }] },
        { label: '이번 학기는 쉬어 간다', fx: { hp: 8, coin: -10 } }
      ] },
    /* 10년차 */
    { id: 'bookoffer', year: 10, week: 12, tag: '출판',
      title: '교재 원고 제안',
      text: '출판사에서 수업 교안을 교재로 엮어 보지 않겠느냐고 연락이 왔습니다. 인세는 적지만 이름이 남습니다.',
      choices: [
        { label: '써 보겠다고 한다', fx: { hp: -7 },
          out: [{ p: 0.6, fx: { skill: 2, stu: 1 }, news: '목차를 짜자 오래 한 수업이 한눈에 보였습니다.', flag: 'bookIdea' }, { p: 0.4, fx: { hp: -3 }, news: '원고 일정이 수업과 겹쳐 밤샘이 늘었습니다.', flag: 'bookIdea' }] },
        { label: '조건부터 듣는다', fx: { hp: -2 },
          out: [{ p: 0.5, fx: { skill: 1 }, news: '출판 일정과 분량을 정확히 알게 되었습니다.' }, { p: 0.5, fx: {}, news: '조건이 나와 있는 것이 거의 없었습니다.' }] },
        { label: '아직 이르다고 한다', fx: {} }
      ] },
    { id: 'junior', year: 10, week: 26, tag: '후배',
      title: '강사 지망생의 부탁',
      text: '같은 모임의 지망생이 수업을 한 번만 따라다니며 배우게 해 달라고 합니다. 따라다니는 날은 내 준비 시간도 더 듭니다.',
      choices: [
        { label: '흔쾌히 승낙한다', fx: { hp: -5 },
          out: [{ p: 0.7, fx: { req: 2, stu: 1 }, news: '지망생이 수업 뒤 정리한 노트를 보내왔습니다. 내 수업이 정리된 느낌이었습니다.' }, { p: 0.3, fx: { stu: -2 }, news: '지망생이 수업 중 아이들에게 말을 걸어 흐름이 끊겼습니다.' }] },
        { label: '교안만 공유한다', fx: { hp: -1 },
          out: [{ p: 0.6, fx: { req: 1 }, news: '교안을 받아 간 지망생이 고맙다는 인사를 했습니다.' }, { p: 0.4, fx: {}, news: '교안만으로는 어렵다는 답이 돌아왔습니다.' }] },
        { label: '다음 학기에 하자', fx: {} }
      ] },
    { id: 'bigfirm', year: 10, week: 36, tag: '전속',
      title: '큰 업체의 전속 제안',
      text: '이름 있는 교육 업체가 전속 강사 계약을 제안합니다. 달마다 일정한 돈이 보장되지만 다른 곳에서는 수업을 못 합니다.',
      choices: [
        { label: '전속 계약을 한다', fx: { coin: 4, hp: -3 },
          out: [{ p: 0.6, fx: { req: 2 }, news: '달마다 들어오는 돈이 일정해져 마음이 편해졌습니다.' }, { p: 0.4, fx: { stu: -3 }, news: '업체 교재만 쓰게 되어 내 방식은 접어 두어야 했습니다.' }] },
        { label: '조건을 바꿔 달라 한다', fx: { hp: -3 },
          out: [{ p: 0.4, fx: { coin: 3, req: 2 }, news: '다른 곳 수업을 두 곳까지 허락받았습니다.' }, { p: 0.6, fx: { req: -1 }, news: '전속이 아니면 어렵다는 답이 왔습니다.' }] },
        { label: '정중히 거절한다', fx: {},
          out: [{ p: 0.7, fx: {}, news: '업체와 인사 정도는 이어 가기로 했습니다.' }, { p: 0.3, fx: { req: -2 }, news: '업체 쪽에서 더는 연락이 오지 않았습니다.' }] }
      ] },
    /* 15년차 */
    { id: 'lostbid', year: 15, week: 14, tag: '탈락',
      title: '공개채용 면접의 결과',
      text: '십오 년 넘게 수업한 학교에서 공개채용 면접을 다시 보았습니다. 서류 점수는 좋았다는데 이름이 발표 명단에 없습니다.',
      choices: [
        { label: '이유를 묻는다', fx: { hp: -3 },
          out: [{ p: 0.4, fx: { req: 1 }, news: '새 사람에게 기회를 주는 방침이라는 설명을 들었습니다.' }, { p: 0.6, fx: { hp: -3 }, news: '평가 내용은 공개할 수 없다는 답이 돌아왔습니다.' }] },
        { label: '다른 학교 찾기', fx: { hp: -6 },
          out: [{ p: 0.7, fx: { coin: 4, req: 1 }, news: '이웃 학교에서 경력을 높이 보며 면접에 불렀습니다.' }, { p: 0.3, fx: { coin: -3 }, news: '이번 학기 공고가 모두 끝나 있었습니다.' }] },
        { label: '인사로 마무리한다', fx: { hp: -2, stu: 2 }, note: '마지막 수업에서 아이들이 편지를 줌' }
      ] },
    { id: 'pricewar', year: 15, week: 26, tag: '단가',
      title: '더 낮은 단가',
      text: '젊은 강사가 같은 수업을 더 낮은 단가로 제안했다는 소문이 돕니다. 담당 선생님이 곤란한 얼굴로 단가 이야기를 꺼냅니다.',
      choices: [
        { label: '단가를 맞춘다', fx: { coin: -6, req: 2 } },
        { label: '차이를 보여 준다', fx: { hp: -5 },
          out: [{ p: 0.6, fx: { req: 3, stu: 2 }, news: '지난 학기 수업 자료를 보여 주자 담당 선생님이 설득되었습니다.' }, { p: 0.4, fx: { req: -3 }, news: '차이를 알아보기엔 단가가 너무 컸습니다.' }] },
        { label: '그 학교는 내려놓는다', fx: { coin: -8, hp: 3 } }
      ] },
    { id: 'schoolday', year: 15, week: 34, tag: '가족',
      title: '아이 학교 행사 날',
      text: '아이의 학교 공개 수업 날과 내 수업이 겹칩니다. 소속이 없으니 쉬겠다고 해도 눈치 볼 사람은 없습니다. 그런데 그날 수업은 재계약 평가 날입니다.',
      choices: [
        { label: '수업에 간다', fx: { req: 3, hp: -4 },
          out: [{ p: 0.6, fx: {}, news: '아이는 저녁에 사진을 보내 달라고만 했습니다.' }, { p: 0.4, fx: { hp: -3 }, news: '아이가 말없이 문을 닫고 들어갔습니다.' }] },
        { label: '아이 학교에 간다', fx: { hp: 4, req: -2 },
          out: [{ p: 0.7, fx: { stu: 1 }, news: '아이가 손을 흔드는 모습이 오래 남았습니다.' }, { p: 0.3, fx: { req: -2 }, news: '수업 평가 날 대신 온 동료가 내 이름을 말하지 못했습니다.' }] },
        { label: '평가 시간만 옮긴다', fx: { hp: -3 },
          out: [{ p: 0.5, fx: { req: 1 }, news: '평가 날이 이틀 뒤로 옮겨졌습니다.' }, { p: 0.5, fx: { req: -3 }, news: '일정을 옮기기 어렵다는 답을 들었습니다.' }] }
      ] },
    /* 20년차 */
    { id: 'lastbid', year: 20, week: 12, tag: '마지막',
      title: '새 학기 공고의 이름',
      text: '새 학기 공고에서 낯선 이름이 눈에 들어옵니다. 지난 학기 보조 강사였던 사람입니다. 내 자리를 이을 사람입니다.',
      choices: [
        { label: '추천서를 써 준다', fx: { hp: -3, req: 2 },
          out: [{ p: 0.8, fx: { stu: 2 }, news: '후배가 합격했다고 전화를 걸어 왔습니다.' }, { p: 0.2, fx: {}, news: '결과는 아쉬웠지만 후배가 다시 도전하기로 했습니다.' }] },
        { label: '나도 지원한다', fx: { hp: -5 },
          out: [{ p: 0.5, fx: { req: 2, coin: 3 }, news: '면접관이 경력을 먼저 알아보았습니다.' }, { p: 0.5, fx: { hp: -3 }, news: '결과는 다음 달에 나온다고 합니다.' }] },
        { label: '이번에는 지켜본다', fx: { hp: 1 } }
      ] },
    { id: 'thankyou', year: 20, week: 26, tag: '인사',
      title: '졸업생이 보낸 상자',
      text: '택배 상자가 도착했습니다. 처음 맡았던 반 아이가 성인이 되어 보낸 편지와 작은 상자입니다.',
      choices: [
        { label: '그 자리에서 연다', fx: { hp: 3, stu: 3 } },
        { label: '수업을 마치고 연다', fx: { hp: 1, stu: 2 } },
        { label: '답장을 먼저 쓴다', fx: { hp: -2, stu: 4 } }
      ] },
    { id: 'howlong', year: 20, week: 38, tag: '앞날',
      title: '몇 학기를 더 할까',
      text: '무릎이 시큰거리는 날이 늘었습니다. 새 학기 시간표는 그대로 오고 몇 해를 더 할지는 내가 정할 수 있습니다.',
      choices: [
        { label: '줄여서 오래 간다', fx: { coin: -4, hp: 5 } },
        { label: '지금 속도로 간다', fx: { hp: -4, coin: 3 } },
        { label: '수업 요일을 정한다', fx: { hp: -1 },
          out: [{ p: 0.6, fx: { req: 2 }, news: '요일을 정해 두자 담당 선생님들이 시간표를 맞춰 주었습니다.' }, { p: 0.4, fx: { req: -1 }, news: '요일을 정하자 맡을 수 있는 수업이 줄었습니다.' }] }
      ] }
  ];

  /* ---------- 연차 사건 ---------- */
  D.EVENTS = [
    { id: 'firstSchool', year: 1, week: 3, text: '3월 첫 수업 날, 교실 문 앞에서 숨을 한 번 고릅니다. 안에서 아이들 목소리가 들립니다.', fx: { hp: -4 }, spawn: ['prep'] },
    { id: 'firstPay', year: 1, week: 8, text: '첫 강사료가 통장에 들어왔습니다. 3.3%가 떼인 금액입니다. 생각보다 작은 숫자가 따뜻합니다.', fx: {}, spawn: ['bill'] },
    { id: 'secondSchool', year: 3, week: 3, text: '두 번째 학교에서 연락이 왔습니다. 첫 학교의 수요일 수업과 시간표를 맞춰 봐야 합니다.', fx: { hp: -3 }, spawn: ['contact', 'gear'] },
    { id: 'agencyIn', year: 5, week: 3, text: '한 실장님이 새 학기 명단을 보냅니다. 내 이름 옆에 학교 두 곳이 적혀 있습니다. 한 곳은 이름이 낯섭니다.', fx: {}, spawn: ['contact', 'pitch'] },
    { id: 'monthlyPeak', year: 7, week: 12, text: '새 분야 수업이 열린 뒤 처음으로 한 달에 수업이 스무 번을 넘었습니다.', fx: { hp: -4, skill: 1 }, spawn: ['prep', 'prep', 'bill'] }
  ];

  /* ---------- 10년차 갈림길 ---------- */
  D.FORK = {
    year: 10,
    paths: [
      { id: 'stay', name: '강의에 남는 길', icon: 'board',
        gain: '지금의 수업을 더 깊게 합니다. 강의력과 수강생 반응이 빨리 쌓입니다.',
        eff: '강의력·수강생 반응 쌓임 +30%, 일감은 지금 수준을 지킴',
        risk: '새 일감은 스스로 만들어야 하고 재계약 면접은 해마다 이어집니다.',
        real: '',
        need: { text: '강의력 3단계', skillStage: 3 },
        mod: { skillRate: 1.3, stuRate: 1.3, payMul: 1.0 },
        events: [
          { id: 'stay_new', year: 20, week: 14, text: '새 교장 선생님이 수업을 참관하고 싶다고 합니다. 열 해 넘게 하던 수업이라 준비할 것은 없습니다.',
            out: [{ p: 0.7, fx: { req: 4, stu: 2 }, news: '참관 뒤 교장 선생님이 다음 학년도 수업을 한 반 더 부탁했습니다.' }, { p: 0.3, fx: { hp: -3 }, news: '참관은 짧게 끝났고 별말이 없었습니다.' }] },
          { id: 'stay_kid', year: 20, week: 40, text: '처음 수업을 들었던 아이가 어른이 되어 교실 문 앞에 서 있습니다. 같은 학교에 교사로 왔다고 합니다.',
            out: [{ p: 0.7, fx: { stu: 5, hp: 3 }, news: '교무실에서 나란히 앉아 차 한 잔을 마셨습니다.', flag: 'awarded' }, { p: 0.3, fx: { stu: 2 }, news: '인사만 나누고 각자 교실로 갔습니다.' }] }
        ],
        ending: '스무 해째 3월, 오늘도 같은 강의실 문을 엽니다. 의자 높이를 맞추는 손이 눈보다 먼저 움직입니다. 아이들이 한 줄로 앉기를 기다리며 오늘 첫마디를 고릅니다.' },
      { id: 'write', name: '교재·콘텐츠를 쓰는 길', icon: 'book',
        gain: '수업을 책과 영상으로 엮습니다. 수업 밖에서도 수입이 생깁니다.',
        eff: '수강생 반응 쌓임 +20%, 통장이 주마다 조금씩 늘고 수업 준비 일이 늘어남',
        risk: '원고와 편집에 쉬는 날이 들어갑니다. 팔리는지는 나와 봐야 압니다.',
        real: '',
        need: { text: '수강생 반응 60', stu: 60 },
        mod: { skillRate: 1.2, stuRate: 1.2, prep: 1.2, gain: { coin: 0.5 }, payMul: 0.9 },
        events: [
          { id: 'write_draft', year: 20, week: 15, text: '출판사 편집자가 원고를 보더니 첫 장부터 다시 쓰자고 합니다. 이번 학기 수업과 마감이 겹칩니다.',
            out: [{ p: 0.6, fx: { skill: 4, hp: -6 }, news: '다시 쓴 첫 장이 훨씬 선명했습니다.' }, { p: 0.4, fx: { hp: -10, stu: -2 }, news: '밤샘이 이어져 수업에서 졸았습니다.' }] },
          { id: 'write_book', year: 20, week: 34, text: '책이 서점 진열대에 놓였습니다. 이름이 표지에 작게 박혀 있습니다.',
            out: [{ p: 0.5, fx: { stu: 5, coin: 6 }, news: '교실에서 책을 가져와 사인을 부탁하는 아이가 있었습니다.' }, { p: 0.5, fx: { coin: 1 }, news: '책은 조용히 서가에 꽂혔습니다. 그래도 내 이름이 있습니다.' }] }
        ],
        ending: '스무 해째 겨울, 책상 위에 내 책이 놓여 있습니다. 교실에서 쓰던 활동지가 책 한 권이 되었습니다. 오늘도 다음 쇄에 넣을 한 줄을 고칩니다.' },
      { id: 'train', name: '강사를 기르는 길', icon: 'team',
        gain: '수업을 가르치는 사람이 됩니다. 연수와 강사단을 이끌며 담당자 신뢰가 쌓입니다.',
        eff: '담당자 신뢰 쌓임 +40%, 내 수업 시간은 줄어듦',
        risk: '내 수업이 줄어 강의력이 더디게 오르고 후배의 실수도 내 몫이 됩니다.',
        real: '',
        need: { text: '담당자 신뢰 60', req: 60 },
        mod: { reqRate: 1.4, skillRate: 0.8, payMul: 0.9 },
        events: [
          { id: 'train_first', year: 20, week: 17, text: '신입 강사 연수 첫날, 스무 명이 앞에 앉아 있습니다. 모두 내가 처음 서던 날의 얼굴입니다.',
            out: [{ p: 0.7, fx: { req: 5, skill: 2 }, news: '연수가 끝나고 사람들이 질문을 들고 줄을 섰습니다.' }, { p: 0.3, fx: { hp: -5 }, news: '준비한 자료가 많아 시간이 모자랐습니다.' }] },
          { id: 'train_mistake', year: 20, week: 32, text: '내가 소개한 신입 강사가 수업 중에 사고를 쳤습니다. 학교에서 나에게 전화가 옵니다.',
            out: [{ p: 0.5, fx: { req: 2, hp: -4 }, news: '같이 학교에 찾아가 사과했고 신입 강사는 다시 기회를 얻었습니다.' }, { p: 0.5, fx: { req: -4, hp: -6 }, news: '학교는 신입 강사와 더 일하지 않기로 했습니다.' }] }
        ],
        ending: '스무 해째 가을, 내가 가르친 강사들이 학교마다 흩어져 수업합니다. 나는 연수 자료를 고치고 질문 전화를 받습니다. 오늘도 누군가의 첫 수업 교안을 같이 읽어 줍니다.' },
      { id: 'firm', name: '작은 교육 회사를 차리는 길', icon: 'flag',
        gain: '강사들과 교육 회사를 만들어 일감을 직접 받고 나눕니다.',
        eff: '통장이 크게 늘 수 있고 담당자 신뢰가 쌓이기 쉬움, 서류 일이 늘어남',
        risk: '고정 지출과 서류가 늘고 비수기에도 쉴 수 없습니다. 일감이 끊기면 통장이 먼저 흔들립니다.',
        real: '',
        need: { text: '통장 60만 원과 출강한 곳 3곳', coin: 60, venues: 3 },
        mod: { payMul: 1.25, bill: 1.4, pitch: 1.2, reqRate: 1.2 },
        events: [
          { id: 'firm_hire', year: 20, week: 18, text: '회사 직원으로 같이 일할 강사 세 명을 뽑아야 합니다. 월급날을 생각하면 어깨가 무겁습니다.',
            out: [{ p: 0.6, fx: { req: 3, coin: -4 }, news: '세 사람이 모두 일을 시작했고 첫 월급을 제날짜에 주었습니다.' }, { p: 0.4, fx: { coin: -8, hp: -4 }, news: '한 사람이 한 달 만에 그만두어 새로 뽑아야 합니다.' }] },
          { id: 'firm_lull', year: 20, week: 36, text: '여름이 지나고도 일감이 들어오지 않습니다. 직원들의 월급날은 돌아옵니다.',
            out: [{ p: 0.5, fx: { coin: -6, hp: -5 }, news: '모아 둔 돈에서 월급을 내고 새 제안서를 쓰기 시작했습니다.' }, { p: 0.5, fx: { coin: 5, req: 3 }, news: '오랜 담당자가 큰 수업 두 개를 먼저 맡겨 주었습니다.' }] }
        ],
        ending: '스무 해째에는 작은 사무실 문패에 내 이름이 있습니다. 직원들이 오가고 수업은 여러 학교에서 동시에 돕니다. 오늘도 월말 정산표를 열어 직원들 몫부터 확인합니다.' }
    ]
  };

  /* ---------- 신뢰가 바닥에 닿으면 오는 면담(한 해에 한 번씩) ---------- */
  D.LOW = [
    { res: 'req', below: 20, title: '담당 선생님의 전화',
      text: '담당 선생님이 시간표 확인 연락이 계속 늦는다며 전화를 했습니다. 교장 선생님도 알고 계신다고 합니다.',
      choices: [{ label: '직접 찾아가 사과한다', fx: { hp: -6, req: 18 } }, { label: '다음 달 일정표를 보낸다', fx: { hp: -3, req: 10 } }] },
    { res: 'stu', below: 20, title: '학부모 설명회',
      text: '수업 시간이 지루하다는 말이 여러 학부모에게서 나왔습니다. 담당 선생님이 설명회 자리를 만들어 줍니다.',
      choices: [{ label: '수업 영상을 보여 준다', fx: { hp: -5, stu: 18 } }, { label: '방식을 새로 바꾼다', fx: { hp: -3, stu: 10 } }] },
    { res: 'coin', below: 0, title: '통장 잔액이 마이너스',
      text: '월말 정산 알림에 잔액이 마이너스로 찍혔습니다. 다음 달 월세 날짜가 다가옵니다.',
      choices: [{ label: '부업을 늘린다', fx: { hp: -8, coin: 12 } }, { label: '가족에게 빌린다', fx: { hp: -2, coin: 15 }, flag: 'borrowed' }, { label: '일감을 급히 받는다', fx: { hp: -6, coin: 10, req: -3, stu: -2 } }] }
  ];

  /* ---------- 한 해 정리에 뜨는 한 줄 ---------- */
  /* 문장 끝 괄호가 보낸 사람. LETTER_TAGS 에 적힌 문장은 그 조건일 때만 뜹니다(tired, poor, rich, late, many). */
  D.LETTERS = {
    req: {
      high: ['이번 학기 시간표는 선생님 수업부터 넣었습니다. 아이들이 기다려요. (오 선생님)'],
      mid: ['시간표를 하루 일찍 보내 주셔서 편했습니다. (오 선생님)', '출강 확인서는 늘 제때 들어와서 고맙습니다. (한 실장님)'],
      low: ['출석부가 조금 늦게 왔네요. 다음에는 일찍 부탁드립니다. (학교 행정실)']
    },
    stu: {
      high: ['쌤 수업이 제일 재밌어요. 다음 학기에도 해 주세요. (서준)'],
      mid: ['아이가 집에 와서 오늘 배운 걸 자랑해요. (한 학부모)', '요즘 선생님 수업 이야기만 합니다. (한 학부모)'],
      low: ['수업이 조금 어렵다고 해요. 천천히 해 주세요. (한 학부모)']
    },
    peer: {
      high: ['네 교안 덕에 우리 반 분위기가 달라졌어. 고마워. (하린)'],
      mid: ['수업 사이에 밥은 챙겨 먹고 다녀. 모임에서 보자. (하린)', '버스 환승 시간 좀 알려 줘. 같은 길 같아. (하린)'],
      low: ['요즘 연락이 뜸하네. 괜찮은 거지? (하린)']
    },
    tired: {
      high: [], mid: [],
      low: ['목소리가 가라앉았어요. 물 한 잔 드시고 하세요. (오 선생님)', '요즘 얼굴이 많이 상하셨어요. 쉬엄쉬엄 하세요. (하린)']
    },
    money: {
      high: [], mid: [],
      low: ['이번 달은 정산이 조금 늦어집니다. 죄송합니다. (한 실장님)', '비수기에 수업을 줄이는 건 어쩔 수 없네요. 다음 학기에 뵙겠습니다. (오 선생님)']
    }
  };
  D.LETTER_TAGS = {
    tired: ['목소리가 가라앉았어요. 물 한 잔 드시고 하세요. (오 선생님)', '요즘 얼굴이 많이 상하셨어요. 쉬엄쉬엄 하세요. (하린)'],
    poor: ['이번 달은 정산이 조금 늦어집니다. 죄송합니다. (한 실장님)', '비수기에 수업을 줄이는 건 어쩔 수 없네요. 다음 학기에 뵙겠습니다. (오 선생님)'],
    late: ['처음 맡으셨던 반 아이가 대학에 갔다고 해요. 선생님 얘기를 하더라고요. (오 선생님)'],
    many: ['학교마다 선생님 이름을 아는 아이가 있다는 게 신기합니다. (한 실장님)']
  };
  D.LETTERS.req.mid.push('처음 맡으셨던 반 아이가 대학에 갔다고 해요. 선생님 얘기를 하더라고요. (오 선생님)');
  D.LETTERS.req.mid.push('학교마다 선생님 이름을 아는 아이가 있다는 게 신기합니다. (한 실장님)');

  /* ---------- 마지막 칭호 ---------- */
  D.TITLES = {
    skill: '수업 한 시간을 알차게 채우는 강사',
    req: '담당자들이 먼저 연락하는 강사',
    stu: '다음 학기도 신청받는 강사',
    coin: '통장을 지켜 낸 강사',
    rest: '쉬어 가며 스무 해를 채운 강사',
    even: '스무 해를 출강한 든든한 강사',
    stay: '같은 강의실 문을 스무 해 연 강사',
    write: '교재 한 권을 남긴 강사',
    train: '강사를 길러 낸 사람',
    firm: '작은 교육 회사의 대표'
  };

  /* ---------- 제도 도감 (확인된 것만, 연도·지역을 밝힘) ---------- */
  /* src: 출처 등급. 공식 = 교육청 공고·정부 발표·고시, 관행 = 세무 해설 같은 2차 자료 */
  D.BOOK = [
    { id: 'hire', src: '공식', title: '강사 모집 공고와 면접', body: '경기도교육청 초등학교 외부강사 공고(2027학년도, 2026년 11월)는 이력서, 자기소개서, 프로그램 운영 제안서를 받았습니다. 접수는 일주일 안팎이었고 서류에서 모집 인원의 두 배수를 고른 뒤 면접을 보았습니다. 확인한 공고 세 건 가운데 시범 강의를 요구한 곳은 없었습니다. 학교마다 서류와 방식은 다릅니다.' },
    { id: 'calendar', src: '공식', title: '한 해의 흐름', body: '경기도교육청 공고에서는 11월 말부터 12월 초에 다음 학년도 강사를 모집하고 계약은 3월에 시작했습니다. 학기 중 결원이 생기면 대체 강사 공고가 따로 납니다. 한 공고에서는 방학 중 수업 시간표가 학기 중과 다르게 따로 정해져 있었습니다. 방학 중에 수업이 없는 강좌의 수입이 어떻게 되는지는 확인하지 못했습니다.' },
    { id: 'contract', src: '공식', title: '계약 기간과 재계약', body: '확인한 경기도교육청 초등 공고 세 건의 계약 기간은 한 학년도(약 1년)였습니다. 서울시교육청 안내를 인용한 자료에 따르면 강사 선정 계획에는 재계약 기준이 들어가고 학교운영위원회 심의를 거칩니다. 오래 일했다고 재계약이 정해지지는 않습니다. 학교마다 공개채용 주기와 면접 항목이 다릅니다.' },
    { id: 'qual', src: '공식', title: '강사 자격', body: '서울시교육청 안내를 인용한 자료에 따르면 방과후 강사에게 교원자격은 필요하지 않고, 해당 분야 대학 졸업(예정)자나 기술 보유자, 지역 전문인력 같은 여러 항목 가운데 하나 이상을 채우면 응모할 수 있습니다. 응모 자격에 학력과 나이 제한을 두지 못합니다. 학교마다 세부 요건은 다릅니다.' },
    { id: 'modes', src: '공식', title: '개인위탁과 업체위탁', body: '방과후 수업을 맡기는 방식은 학교가 강사와 직접 계약하는 개인위탁과 학교가 업체와 계약하고 업체가 강사를 쓰는 업체위탁으로 나뉩니다. 경기도교육청은 2024년에 업체위탁 실무 가이드북을 따로 냈습니다. 업체가 떼는 수수료율은 공개된 기준을 확인하지 못했습니다.' },
    { id: 'pay', src: '공식', title: '강사료: 수강료 방식과 시급 방식', body: '수강료 방식은 학부모가 낸 수강료가 강사 수입이 되고, 시급 방식은 수업 시간에 단가를 곱해 받습니다. 교육부는 2024년 3월 설명자료에서 교원이 늘봄 강사로 일할 때 시간당 약 4만 원이라고 밝혔습니다. 경기도교육청 2027학년도 초등 공고 한 건은 주 1회 독서토론논술 강사에게 주당 12만 원(1시간 4만 원)을 예정했고, 예산 확정에 따라 달라질 수 있다고 적었습니다.' },
    { id: 'tax', src: '관행', title: '3.3%와 5월 신고', body: '세무 해설에서는 계속하고 반복하는 강의의 강사료에 소득세 3%와 지방소득세 0.3%를 합친 3.3%를 떼고 준다고 설명합니다. 다음 해 5월에 종합소득세를 신고해 정산하고 환급은 신고해야 확정됩니다. 일회성 특강은 다른 소득으로 보는 경우도 있습니다. 국세청 원문은 확인하지 못했으니 실제 신고 때는 국세청 안내를 확인해야 합니다.' },
    { id: 'health', src: '공식', title: '지역가입 건강보험', body: '직장에 소속되지 않은 사람은 지역가입자로 건강보험료를 전액 냅니다. 2026년 보건복지부가 정한 지역가입자 보험료는 소득월액의 7.19%에 재산 점수 값을 더해 매기고, 지역가입자의 월평균 보험료는 9만 242원입니다. 3.3%를 뗀 강사가 어떤 조건에서 지역가입자가 되는지는 확인하지 못했습니다.' },
    { id: 'pension', src: '공식', title: '국민연금 지역가입', body: '지역가입자는 국민연금 보험료를 전액 본인이 냅니다. 보험료율은 2025년까지 9%였고 2026년에 9.5%가 되었으며 해마다 0.5%포인트씩 올라 2033년에 13%가 됩니다. 기준소득월액은 2026년 7월부터 2027년 6월까지 하한 41만 원, 상한 659만 원입니다.' },
    { id: 'insure', src: '공식', title: '고용보험과 산재보험', body: '방과후학교 강사는 2021년 7월 시행된 노무제공자 고용보험 12개 직종에 들어갑니다. 월 보수가 80만 원 미만이면 적용에서 빠지지만 계약이 둘 이상이면 합산해 신청할 수 있습니다(2022년 1월부터). 산재보험도 적용됩니다. 현재 보험료율은 확인하지 못했습니다. 학교와 직접 계약한 강사에게는 퇴직금과 직장 4대보험이 일반적으로 해당하지 않습니다.' }
  ];

  root.LECTURER_DATA = D;
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof window !== 'undefined' ? window : globalThis);
