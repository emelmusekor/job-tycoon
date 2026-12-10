/* 첫 투고 · 4차에 더한 내용(지갑·물건·사람·주말·행사 날). 문구와 숫자는 이 파일에서 고칩니다. 전역 RESEARCHER_MORE.
 * 주 번호는 pack.js 와 같은 0부터 센 주(3월 첫 주 = 0). 한 해 48주, 방학은 8월(20~23)과 1월(40~43).
 * role: advisor(지도교수님), peer(같이 입학한 동기), lead(회사 팀장님), family(집의 어머니). 현재 장면에는 이 사람들이 없다. */
(function (root) {
  var isNode = typeof module !== 'undefined' && module.exports;
  function O(p, fx, news, extra) { var o = { p: p, fx: fx, news: news }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function C(label, fx, out, extra) { var c = { label: label, fx: fx }; if (out) c.out = out; if (extra) for (var k in extra) c[k] = extra[k]; return c; }
  function days(list) { var r = []; list.forEach(function (d) { d.stages.forEach(function (st) { var x = {}; for (var k in d) x[k] = d[k]; delete x.stages; x.id = d.id + '_' + st; x.stage = st; r.push(x); }); }); return r; }

  var M = {};

  M.WALLET = {
    name: '지갑', unit: '만 원',
    perYear: function (S) { var i = (S && S.si) || 0; return Math.round((i <= 5 ? 6 + Math.min(i, 5) : 14 + Math.min(i - 6, 4) * 2) * 0.8); },
    note: '월급에서 등록금과 교통비를 내고 나면 남는 돈이 많지 않습니다.'
  };

  M.SHOP = [
    { id: 'pot', name: '전기포트와 컵라면 선반', price: 3, fromStage: 'm1', line: '야식 메뉴가 세 가지에서 아홉 가지가 됐습니다.', eff: '주마다 체력 +0.15', mod: { regen: 0.15 } },
    { id: 'blanket', name: '무릎 담요', price: 4, fromStage: 'm1', line: '발끝부터 따뜻해지면 글이 한 줄 더 나옵니다.', eff: '방학 주마다 체력 +2', mod: { vacRegen: 2 } },
    { id: 'lamp', name: '무드등', price: 5, fromStage: 'm1', line: '천장 불은 끄고 이것만 켜 두는 밤.', eff: '본업 보고서에 드는 체력 8% 줄어듦', mod: { cost: { report: 0.92 } } },
    { id: 'keyboard', name: '기계식 키보드', price: 9, fromStage: 'm2', line: '소리가 커서 가족 몰래는 못 씁니다.', eff: '학회 초록에 드는 체력 10% 줄어듦', mod: { cost: { abstract: 0.9 } } },
    { id: 'monstera', name: '몬스테라', price: 8, fromStage: 'm2', line: '잎이 하나 펴질 때마다 메일을 한 번 더 읽습니다.', eff: '빨리 처리할 때 위험 8% 줄어듦', mod: { risk: 0.92 } },
    { id: 'shelf', name: '책장 한 칸 더', price: 10, fromStage: 'm2', line: '바닥에 쌓은 책 탑이 무너지기 전에.', eff: '연구력 주마다 +0.08', mod: { gain: { rs: 0.08 } } },
    { id: 'monitor', name: '보조 모니터', price: 18, fromStage: 'd1', line: '논문 두 편을 나란히 놓고 읽는 사치.', eff: '수업 발제에 드는 체력 10% 줄어듦', mod: { cost: { seminar: 0.9 } } },
    { id: 'coffee', name: '커피 머신', price: 15, fromStage: 'd1', line: '메일 첫 줄이 또렷해지는 아침 한 잔.', eff: '지도교수 메일을 제대로 하면 지도교수 신뢰 +1', mod: { goodBonus: { mail: { adv: 1 } } } },
    { id: 'headphone', name: '헤드폰', price: 14, fromStage: 'd1', line: '옆집 공사 소리가 사라졌습니다.', eff: '심사 답변서에 드는 체력 10% 줄어듦', mod: { cost: { reply: 0.9 } } },
    { id: 'board', name: '화이트보드', price: 12, fromStage: 'd2', line: '연구 질문을 크게 쓰니 덜 막막합니다.', eff: '자료 수집을 제대로 하면 연구력 +0.5', mod: { goodBonus: { survey: { rs: 0.5 } } } },
    { id: 'chair', name: '좋은 의자', price: 30, fromStage: 'd2', line: '허리가 투표해서 정했습니다.', eff: '주마다 체력 +0.25', mod: { regen: 0.25 } },
    { id: 'cat', name: '따라온 고양이와 방석', price: 20, fromStage: 'comp', line: '화상 회의에 꼬리가 나온 날, 팀장님이 먼저 웃었습니다.', eff: '본업 신뢰 주마다 +0.1', mod: { gain: { job: 0.1 } } }
  ];

  M.PEOPLE = [
    { id: 'advisor', role: 'advisor', name: '지도교수님', line: '빨간 펜이 빠르고 점심은 느린 분.' },
    { id: 'peer', role: 'peer', name: '하준', line: '같은 날 입학한 동기. 수업 뒤 카페의 단골.' },
    { id: 'lead', role: 'lead', name: '팀장님', line: '회사에서 일정을 정하는 분. 컵라면을 말없이 두고 가는 분이기도 합니다.' },
    { id: 'mother', role: 'family', name: '어머니', line: '논문은 모르지만 불 켜진 방은 아시는 분.' }
  ];

  M.ARCS = [
    /* 지도교수님 */
    { id: 'advisor1', who: 'advisor', stage: 'm1', week: 16, tag: '지도교수님', title: '첫 면담', bubble: 'sweat',
      text: '지도교수님 연구실에서 첫 면담입니다. 관심 주제를 물으시는데 아직 한 줄도 정리하지 못했습니다.',
      choices: [
        C('직장 경험을 꺼낸다', { hp: -2, rs: 1 }, [O(0.6, { adv: 3 }, '현장 이야기가 재미있다며 메모하셨습니다.'), O(0.4, {}, '주제로 좁히려면 더 읽어 오라고 하셨습니다.')]),
        C('읽은 논문을 말한다', { hp: -3, rs: 2, adv: 1 }),
        C('모르겠다고 말한다', { hp: 1, adv: -1 }, null, { note: '교수님이 책 세 권을 적어 주심', flag: 'advisor_honest' })
      ] },
    { id: 'advisor2', who: 'advisor', stage: 'd2', week: 26, tag: '지도교수님', title: '빨간 줄 가득한 초고', bubble: 'cry',
      text: '지도교수님이 초고에 빨간 줄을 가득 그어 돌려주셨습니다. 맨 윗줄에 처음부터 다시라고 적혀 있습니다.',
      choices: [
        C('바로 찾아간다', { hp: -4, adv: 3, rs: 1 }),
        C('고쳐서 보낸다', { hp: -7, rs: 3 }, [O(0.6, { adv: 2 }, '다음 주 메일에 이번엔 읽을 만하다고 적혀 있었습니다.'), O(0.4, { adv: -1 }, '답장이 열흘 걸렸습니다.')]),
        C('이유를 메일로 묻는다', { hp: -1 }, [O(0.5, { adv: 1 }, '길게 답장을 주셨습니다.'), O(0.5, { adv: -3 }, '직접 와서 말하라는 한 줄이 왔습니다.')])
      ] },
    { id: 'advisor3', who: 'advisor', stage: 'a3', week: 22, tag: '지도교수님', title: '뒤풀이 자리의 한마디', bubble: 'idea',
      photo: '지도교수님과 나란히 선 학회장',
      text: '학회 뒤풀이에서 지도교수님이 공동 연구를 제안하십니다. 내 이름이 맨 앞이 될지는 아직 모릅니다.',
      choices: [
        C('공동 연구를 한다', { hp: -5, rs: 3, adv: 3 }),
        C('내 주제를 먼저 쓴다', { hp: -3, rs: 2, adv: -2 }),
        C('역할부터 묻는다', { hp: -1, adv: 1 }, [O(0.6, { rs: 2 }, '제1저자를 맡기로 정리했습니다.'), O(0.4, { adv: -1 }, '교수님이 조금 웃으며 맥주잔을 드셨습니다.')])
      ] },
    /* 하준 */
    { id: 'peer1', who: 'peer', stage: 'm2', week: 6, tag: '동기', title: '목요일 스터디', bubble: 'music',
      text: '같은 날 입학한 하준이 목요일 수업 뒤 스터디를 하자고 합니다. 장소는 늘 가는 카페입니다.',
      choices: [
        C('같이 한다', { hp: -3, rs: 2, adv: 1 }, null, { flag: 'peer_study' }),
        C('격주로 하자고 한다', { hp: -1, rs: 1 }),
        C('혼자 하겠다고 한다', { hp: 1, rs: -1 })
      ] },
    { id: 'peer2', who: 'peer', stage: 'd1', week: 26, tag: '동기', title: '겹친 주제', bubble: 'sweat',
      text: '하준이 쓰고 있는 주제가 내 연구와 겹칩니다. 하준은 먼저 투고하겠다고 합니다.',
      choices: [
        C('같이 쓰자고 한다', { hp: -4, rs: 2 }, [O(0.5, { adv: 1 }, '두 주제를 합치니 더 단단해졌습니다.'), O(0.5, { adv: 0 }, '저자 순서를 두고 한 주 동안 답이 없었습니다.')]),
        C('내 방향을 좁힌다', { hp: -6, rs: 3 }),
        C('교수님께 말씀드린다', { hp: -1, adv: 2 }, [O(0.6, { rs: 1 }, '두 사람에게 서로 다른 각도를 주셨습니다.'), O(0.4, { adv: -2 }, '그건 둘이 정리할 일이라는 답이 왔습니다.')])
      ] },
    { id: 'peer3', who: 'peer', stage: 'a1', week: 20, tag: '동기', title: '그만둘까 봐', bubble: 'cry',
      photo: '하준과 마지막으로 마신 카페 커피',
      text: '하준이 조용히 말합니다. 논문 안 쓰고 끝내도 될 것 같다고. 커피잔을 한참 쳐다봅니다.',
      choices: [
        C('끝까지 들어 준다', { hp: -3, adv: 1 }),
        C('같이 써 보자고 한다', { hp: -5, rs: 2 }, [O(0.5, { rs: 1 }, '다음 주부터 매주 한 쪽씩 보내기로 했습니다.'), O(0.5, {}, '하준은 생각해 보겠다고만 했습니다.')]),
        C('나도 지친다고 말한다', { hp: 1 })
      ] },
    /* 팀장님 */
    { id: 'lead1', who: 'lead', stage: 'm2', week: 26, tag: '팀장님', title: '앞당겨진 마감', bubble: 'sweat',
      text: '팀장님이 월말 마감 일정을 하루 앞당겨 달라고 합니다. 수업 발제 전날입니다.',
      choices: [
        C('일정을 맞춰 드린다', { hp: -6, job: 3, rs: -1 }),
        C('발제 사정을 말한다', { job: -1 }, [O(0.6, { job: 1 }, '팀장님이 이틀만 맞춰 보자고 하셨습니다.'), O(0.4, { job: -3 }, '그건 개인 일정이라고 선을 그으셨습니다.')]),
        C('동료와 나눈다', { hp: -2, job: -1 })
      ] },
    { id: 'lead2', who: 'lead', stage: 'd2', week: 14, tag: '팀장님', title: '컵라면 한 개', bubble: 'ask',
      text: '야근한 밤, 팀장님이 말없이 컵라면을 내 책상에 두고 가셨습니다. 포스트잇에 올해 평가 면담 때 논문 얘기 꺼내도 되냐고 적혀 있습니다.',
      choices: [
        C('꺼내도 된다고 한다', { hp: -2, job: 1 }, [O(0.6, { job: 3 }, '면담 시간에 팀장님이 내 논문 제목을 물으셨습니다.'), O(0.4, { job: -2 }, '평가 면담이 논문 이야기로 길어졌습니다.')]),
        C('조용히 둔다', { hp: 1 }),
        C('내가 직접 말한다', { hp: -3, job: 2 })
      ] },
    { id: 'lead3', who: 'lead', stage: 'a5', week: 14, tag: '팀장님', title: '팀을 맡는다면', bubble: 'idea',
      photo: '팀장님과 마주 앉은 회의실',
      text: '팀장님이 내년 팀 이야기를 합니다. 팀을 맡아 달라고 하십니다. 그러면 논문 쓸 시간이 줄어듭니다.',
      choices: [
        C('맡는다', { hp: -5, job: 4, rs: -2 }),
        C('연구 시간을 말한다', { job: -1, rs: 1 }, [O(0.5, { job: 1 }, '주 하루는 비워 주겠다고 하셨습니다.'), O(0.5, { job: -2 }, '고민해 보자는 말씀으로 끝났습니다.')]),
        C('1년 미룬다', { hp: 2, job: -2 })
      ] },
    /* 어머니 */
    { id: 'mother1', who: 'mother', stage: 'd1', week: 34, tag: '어머니', title: '깎은 사과', bubble: 'heart',
      text: '밤 열두 시, 어머니가 방문 앞에 깎은 사과를 두고 가셨습니다. 논문 이야기는 아직 모르십니다.',
      choices: [
        C('같이 먹으며 설명한다', { hp: 2, rs: 1 }, null, { flag: 'mother_know' }),
        C('고맙다 하고 닫는다', { hp: 1 }),
        C('사과 들고 나간다', { hp: 3 }, [O(0.6, { rs: 1 }, '베란다에서 사과를 나눠 먹으며 별을 봤습니다.'), O(0.4, {}, '베란다는 추워서 금방 들어왔습니다.')])
      ] },
    { id: 'mother2', who: 'mother', stage: 'comp', week: 28, tag: '어머니', title: '명절의 질문', bubble: 'angry',
      text: '명절에 친척이 논문은 언제 끝나냐고 묻습니다. 어머니가 대신 대답하려다 나를 봅니다.',
      choices: [
        C('내가 직접 답한다', { hp: -2, rs: 1 }),
        C('웃고 넘긴다', { hp: 1 }),
        C('어머니 손을 잡는다', { hp: 2 }, null, { note: '어머니가 괜히 접시를 옮기셨습니다' })
      ] },
    { id: 'mother3', who: 'mother', stage: 'a1', week: 34, tag: '어머니', title: '거실 벽의 학위기', bubble: 'cam',
      photo: '거실 벽에 걸린 학위기',
      text: '어머니 생신에 학위기를 가져갔습니다. 어머니가 거실에 걸고 싶다고 하십니다. 액자는 이미 사 두셨답니다.',
      choices: [
        C('걸어 드린다', { hp: 3, coin: -2 }),
        C('서재에 둔다', { hp: 1 }),
        C('사진만 찍는다', { hp: 2 })
      ] }
  ];

  M.WEEKEND = {
    weeks: [8, 18, 30, 40], head: '이번 주말',
    opts: [
      { id: 'nap', name: '하루 종일 자기', icon: 'rest', track: 'rest', fx: { hp: 8 }, bubble: 'sleepy',
        lines: ['일어나 보니 해가 졌습니다.', '메일함은 열지 않았습니다. 자랑스럽습니다.', '꿈에서도 심사자 2가 나왔습니다.'] },
      { id: 'run', name: '아침 달리기', icon: 'run', track: 'hobby', fx: { hp: 4, rs: 1 }, bubble: 'music',
        lines: ['한강 변 세 바퀴째에 연구 질문 하나가 떠올랐습니다.', '노래 한 곡을 두 번 들으며 뛰었습니다.', '신발 끈이 두 번 풀렸지만 기록은 나쁘지 않았습니다.'] },
      { id: 'niece', name: '조카와 도서관', icon: 'heart', track: 'people', fx: { hp: 3, job: 1 }, bubble: 'laugh',
        lines: ['조카가 내 논문보다 두꺼운 책을 골랐습니다.', '조용히 하라는 말을 다섯 번 들었습니다.', '그림책 한 권을 세 번 읽어 줬습니다.'] },
      { id: 'beer', name: '하준과 맥주', icon: 'team', track: 'people', fx: { hp: 3 }, bubble: 'laugh',
        lines: ['논문 얘기는 한 시간 만에 끝났습니다. 나머지는 다 수다였습니다.', '둘 다 아무도 가고 싶지 않은 날이었습니다.', '집에 와서 보니 영수증이 길었습니다.'] },
      { id: 'cafe', name: '카페 정독', icon: 'book', track: 'learn', fx: { rs: 2, hp: -2 }, bubble: 'idea',
        lines: ['논문 한 편에 형광펜을 세 색깔로 썼습니다.', '옆자리 대학생이 내 노트북 화면을 흘끗 봤습니다.', '아이스 아메리카노가 녹아서 물이 됐습니다.'] },
      { id: 'bake', name: '빵 굽기', icon: 'star', track: 'hobby', fx: { hp: 5 }, bubble: 'heart',
        lines: ['반죽을 치대는 동안 아무 생각이 안 났습니다.', '첫 빵은 돌 같았고 두 번째는 먹을 만했습니다.', '집 안이 빵 냄새로 가득 찼습니다.'] }
    ]
  };

  M.HOBBY_END = {
    hobby: '일요일 아침마다 뛰던 길은 학위를 받은 뒤에도 같은 코스였습니다.',
    people: '카페 구석 자리에는 지금도 같은 사람들이 앉아 있습니다.',
    learn: '카페에서 읽던 논문 더미가 어느새 연구 노트가 되었습니다.',
    rest: '자다가 얻은 시간이 이 길을 이어 줬습니다.'
  };

  M.DAYS = [].concat(
    days([
      { id: 'conf1', stages: ['d1', 'a1', 'a5'], week: 32, name: '학회 발표', dress: 'conf', photo: '학회장 포스터 앞에서', news: '학회 발표를 마쳤습니다. 명함 세 장을 받았습니다.',
        steps: [
          { text: '학회 발표 십 분 전, 앞 발표가 시간을 넘겼습니다. 내 시간이 줄어들 수 있습니다.',
            choices: [C('핵심 슬라이드만 남긴다', { hp: -2, rs: 1 }), C('원래대로 한다', { hp: -3 }, [O(0.5, { rs: 2 }, '마지막 슬라이드에서 종이 울렸지만 질문이 이어졌습니다.'), O(0.5, { rs: -1 }, '시간에 쫓겨 결론을 말하지 못했습니다.')]), C('좌장께 여쭌다', { hp: -1 })] },
          { text: '질문 시간, 앞줄에서 손이 올라옵니다. 내 방법이 맞는지 따지는 말투입니다.',
            choices: [C('차분히 답한다', { hp: -3, rs: 2 }), C('한계라고 인정한다', { rs: 1, adv: 1 }), C('나중에 따로 말하자고', { hp: -1 })] }
        ] },
      { id: 'conf2', stages: ['d2', 'a3'], week: 32, name: '학회 포스터', dress: 'conf', photo: '포스터 판 앞에서 한 장', news: '포스터 세션이 끝났습니다. 커피 쿠폰도 얻었습니다.',
        steps: [
          { text: '포스터 세션, 한 시간 동안 아무도 내 포스터 앞에 오지 않습니다.',
            choices: [C('옆 포스터를 본다', { rs: 1 }), C('먼저 말을 건다', { hp: -3, rs: 2 }), C('명함을 정리한다', { hp: 1 })] },
          { text: '한 연구자가 오래 서서 읽다가 질문을 던집니다. 공동 연구 이야기가 나올 듯합니다.',
            choices: [C('연락처를 주고받는다', { hp: -2, rs: 2 }), C('조심스레 거리를 둔다', { rs: 1 })] }
        ] },
      { id: 'defense', stages: ['thesis'], week: 38, name: '발표 리허설', dress: 'defense', photo: '빈 심사 자리에서 혼자 한 번 더', news: '리허설이 끝났습니다. 슬라이드 순서를 세 번 바꿨습니다.',
        steps: [
          { text: '빈 심사 자리에서 리허설을 합니다. 발표가 사십 분인데 삼십오 분에 끝났습니다.',
            choices: [C('설명을 보탠다', { hp: -3, rs: 1 }), C('시간을 남겨 둔다', { hp: 1 })] },
          { text: '예상 질문을 정리하다 보니 가장 약한 부분이 보입니다.',
            choices: [C('지금 보강한다', { hp: -6, rs: 3 }), C('교수님께 여쭌다', { hp: -2, adv: 2 }), C('한계로 쓴다', { rs: 1 })] },
          { text: '전날 밤, 어머니가 도시락을 싸 두셨습니다.',
            choices: [C('일찍 잔다', { hp: 6 }), C('한 번 더 본다', { hp: -3, rs: 1 })] }
        ] },
      { id: 'grad', stages: ['a1'], week: 3, name: '학위 수여식', dress: 'grad', photo: '학사모를 쓰고 한 장', news: '학위 수여식을 마쳤습니다. 가운이 생각보다 무거웠습니다.',
        steps: [
          { text: '학위 수여식 아침, 가운이 어깨에 낯설게 얹힙니다. 팀장님이 휴가를 내라고 하셨습니다.',
            choices: [C('가족과 간다', { hp: 4 }), C('혼자 조용히 간다', { hp: 2 }), C('단톡방에 올린다', { job: 2 })] },
          { text: '식이 끝난 뒤 학사모를 던지려는 순간, 사진사가 하나 둘 셋을 외칩니다.',
            choices: [C('높이 던진다', { hp: 2 }), C('조심히 던진다', { hp: 1 }), C('한 번 더 던진다', { hp: 3 })] }
        ] }
    ])
  );

  M.PHOTO_TEXT = { first: '첫 성공을 찍은 날', deco: '{name}{을} 들인 날' };

  root.RESEARCHER_MORE = M;
  if (isNode) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
