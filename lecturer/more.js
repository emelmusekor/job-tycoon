/* 첫 출강 · 4차에 더한 내용(통장·물건·사람·주말·행사 날). 문구와 숫자는 이 파일에서 고칩니다. 전역 LECTURER_MORE.
 * 주 번호는 pack.js 와 같은 0부터 센 주(3월 첫 주 = 0). 한 해 48주, 방학은 8월(20~23)과 2월(44~47).
 * role 은 장면 속 자리 키: manager(담당 선생님), peer(같이 시작한 강사 동료), agency(업체 실장님), learner(수업에서 만난 아이).
 * 지갑은 통장과 같은 것입니다(S.coin). 달마다 들어오는 강사료와 고정 지출은 data.js 의 PAY 를 따릅니다.
 * 학교·업체·사람 이름은 모두 지어낸 것입니다. */
(function (root) {
  var isNode = typeof module !== 'undefined' && module.exports;
  function O(p, fx, news, extra) { var o = { p: p, fx: fx, news: news }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function C(label, fx, out, extra) { var c = { label: label, fx: fx }; if (out) c.out = out; if (extra) for (var k in extra) c[k] = extra[k]; return c; }
  function days(list) { var r = []; list.forEach(function (d) { d.stages.forEach(function (st) { var x = {}; for (var k in d) x[k] = d[k]; delete x.stages; x.id = d.id + '_' + st; x.stage = st; r.push(x); }); }); return r; }

  var M = {};

  M.WALLET = {
    name: '통장', unit: '만 원',
    perYear: function (S) { var i = (S && S.si) || 0; if (S && S.flags && S.flags.taxLate) return 0; return Math.round(2 + Math.min(i, 8) * 1.1); },
    note: '달마다 강사료가 들어오고 월세 몫과 보험료가 나갑니다. 5월 신고 뒤 미리 뗀 세금이 조금 돌아옵니다.'
  };

  M.SHOP = [
    { id: 'plant', name: '책상 화분', price: 3, fromStage: 'y1', line: '물을 주는 일이 하루에 한 번 쉬는 시간입니다.', eff: '주마다 체력 +0.15', mod: { regen: 0.15 } },
    { id: 'mug', name: '텀블러', price: 4, fromStage: 'y1', line: '수업 사이 목을 적시는 물 한 모금.', eff: '학부모·수강생 문의에 드는 체력 8% 줄어듦', mod: { cost: { ask: 0.92 } } },
    { id: 'planner', name: '벽 달력 일정표', price: 5, fromStage: 'y1', line: '학교마다 색깔 스티커를 붙여 놓았습니다.', eff: '담당자 연락 마감 +1주', mod: { dueTask: { contact: 1 } } },
    { id: 'shoes', name: '편한 구두', price: 9, fromStage: 'y2', line: '하루에 계단을 사백 칸 오르내립니다.', eff: '교구 챙기기·이동 일이 8% 덜 생김', mod: { rate: { gear: 0.92 } } },
    { id: 'cart', name: '접이식 수레', price: 14, fromStage: 'y2', line: '펼치면 교구 상자 세 개가 얌전히 앉습니다.', eff: '교구 챙기기·이동에 드는 체력 15% 줄어듦', mod: { cost: { gear: 0.85 } } },
    { id: 'sticker', name: '강의 평가 스티커판', price: 6, fromStage: 'y2', line: '수업 끝나고 별 하나씩 붙이고 나갑니다.', eff: '해 첫 주 수강생 반응 +4', mod: { start: { stu: 4 } } },
    { id: 'kit', name: '교구 상자 세트', price: 20, fromStage: 'y3', line: '칸마다 이름표가 붙은 제대로 된 상자.', eff: '수강생 반응 주마다 +0.12', mod: { gain: { stu: 0.12 } } },
    { id: 'mic', name: '무선 마이크', price: 18, fromStage: 'y3', line: '뒷줄까지 닿는 목소리를 큰 힘 없이.', eff: '주마다 체력 +0.2', mod: { regen: 0.2 } },
    { id: 'carrier', name: '튼튼한 캐리어', price: 24, fromStage: 'y4', line: '계단 모서리에도 바퀴가 끄떡없습니다.', eff: '빨리 넘길 때 생기는 위험 15% 줄어듦', mod: { risk: 0.85 } },
    { id: 'laptop', name: '새 노트북', price: 36, fromStage: 'y5', line: '슬라이드가 한 번에 열리는 기쁨.', eff: '수업 준비에 드는 체력 10% 줄어듦', mod: { cost: { prep: 0.9 } } },
    { id: 'beam', name: '휴대용 빔', price: 32, fromStage: 'y7', line: '낡은 교실 벽도 스크린이 됩니다.', eff: '강의력 주마다 +0.12', mod: { gain: { skill: 0.12 } } },
    { id: 'lightstand', name: '촬영 조명', price: 28, fromStage: 'y10', line: '영상 속 내 얼굴이 처음으로 환합니다.', eff: '해 첫 주 담당자 신뢰 +4', mod: { start: { req: 4 } } }
  ];

  M.PEOPLE = [
    { id: 'oh', role: 'manager', name: '오 선생님', line: '처음 불러 준 학교의 방과후 담당. 시간표는 늘 하루 일찍 줍니다.' },
    { id: 'harin', role: 'peer', name: '하린', line: '같이 시작한 강사 동료. 환승 시간표를 서로 돌려 봅니다.' },
    { id: 'han', role: 'agency', name: '한 실장님', line: '업체 실장. 전화는 짧고 명함은 두껍습니다.' },
    { id: 'seojun', role: 'learner', name: '서준', line: '맨 앞자리에 앉는 아이. 질문은 늘 세 개입니다.' }
  ];

  M.ARCS = [
    /* 오 선생님 */
    { id: 'oh1', who: 'oh', stage: 'y1', week: 16, tag: '담당 선생님', title: '교실 열쇠', bubble: 'idea',
      text: '오 선생님이 교실 열쇠를 내 손에 쥐여 줍니다. 수업 전에 와서 책상을 옮겨도 된다고 합니다.',
      choices: [
        C('책상은 내가 옮긴다', { hp: -3, req: 2 }),
        C('열쇠를 감사히 받는다', { req: 1 }),
        C('규칙을 여쭤본다', { hp: -1, req: 2, skill: 1 })
      ] },
    { id: 'oh2', who: 'oh', stage: 'y5', week: 11, tag: '담당 선생님', title: '전근 소식', bubble: 'cry',
      text: '오 선생님이 다음 학기에 다른 학교로 옮긴다고 합니다. 새 담당 선생님이 누구일지는 아직 모릅니다.',
      choices: [
        C('인계 메일을 쓴다', { hp: -3, req: 3 }),
        C('새 학교 소개 부탁', { hp: -2 }, [O(0.6, { req: 2, coin: 3 }, '새 학교 공고를 미리 알려 주었습니다.'), O(0.4, {}, '행정실을 먼저 거쳐야 한다고 합니다.')]),
        C('웃으며 보낸다', { hp: 1, req: 1 })
      ] },
    { id: 'oh3', who: 'oh', stage: 'y15', week: 29, tag: '담당 선생님', title: '복도에서 만난 교감', bubble: 'heart',
      photo: '오 선생님과 처음 만난 교실 앞',
      text: '교감이 된 오 선생님이 복도에서 먼저 손을 흔듭니다. 처음 열쇠를 받던 날이 떠오릅니다.',
      choices: [
        C('차 한 잔 하자고 한다', { hp: -1, req: 3 }),
        C('열쇠고리를 꺼내 보인다', { req: 3, stu: 1 }),
        C('인사만 하고 간다', { req: 1 })
      ] },
    /* 하린 */
    { id: 'harin1', who: 'harin', stage: 'y2', week: 10, tag: '동료', title: '같은 공고 한 자리', bubble: 'sweat',
      text: '하린도 이번 공고에 지원했다고 합니다. 모집은 한 자리입니다. 같이 시작한 사이라 말이 어렵습니다.',
      choices: [
        C('서류를 서로 봐 준다', { hp: -3, req: 1 }, null, { flag: 'peerHelp' }),
        C('말없이 각자 낸다', { hp: -1 }),
        C('다른 곳을 찾아본다', { hp: -4 }, [O(0.5, { coin: 3, req: 1 }, '다른 학교 공고에서 면접 연락이 왔습니다.'), O(0.5, {}, '공고가 이미 마감된 곳뿐이었습니다.')])
      ] },
    { id: 'harin2', who: 'harin', stage: 'y7', week: 16, tag: '동료', title: '하린의 소식', bubble: 'ask',
      text: '하린이 업체 소속 강사로 들어간다고 합니다. 안정이 필요해서라고 합니다. 모임에서 한참을 말없이 앉아 있었습니다.',
      choices: [
        C('같이 밥을 먹는다', { coin: -2, hp: 1, req: 1 }),
        C('업체 얘기를 묻는다', { hp: -2 }, [O(0.7, { req: 1, skill: 1 }, '정산 날짜와 수수료 구조를 알게 되었습니다.'), O(0.3, {}, '하린도 아직 잘 모른다며 웃었습니다.')]),
        C('소식만 듣고 넘긴다', {})
      ] },
    { id: 'harin3', who: 'harin', stage: 'y20', week: 7, tag: '동료', title: '스무 번째 송년회', bubble: 'laugh',
      photo: '하린과 모임 송년회에서 찍은 한 장',
      text: '강사 모임 송년회입니다. 하린이 첫 해 지원서를 들고 와 같이 웃습니다. 둘 다 이름 철자가 틀려 있습니다.',
      choices: [
        C('건배사를 한다', { hp: 1, stu: 2 }),
        C('옛 서류를 읽는다', { hp: -1, skill: 1, stu: 1 }),
        C('다음 모임을 약속한다', { req: 2, hp: 1 })
      ] },
    /* 한 실장님 */
    { id: 'han1', who: 'han', stage: 'y3', week: 19, tag: '업체', title: '두꺼운 명함', bubble: 'note',
      text: '한 실장님이 업체 소속 강사 연수에 와 보라고 합니다. 연수가 끝나면 학교 두 곳이 기다린다고 합니다.',
      choices: [
        C('연수에 간다', { hp: -4, req: 2, skill: 1 }),
        C('조건부터 묻는다', { hp: -1 }, [O(0.6, { req: 1 }, '수수료와 정산일을 서류로 받았습니다.'), O(0.4, {}, '자세한 조건은 연수에서 알려 준다고 합니다.')]),
        C('직접 계약부터 한다', { hp: -2 })
      ] },
    { id: 'han2', who: 'han', stage: 'y10', week: 17, tag: '업체', title: '강사단 책임자', bubble: 'ask',
      text: '한 실장님이 지점을 낸다며 강사단 책임자를 맡아 달라고 합니다. 수당은 있지만 강사들의 불만도 같이 받게 됩니다.',
      choices: [
        C('맡는다', { hp: -5, req: 3, coin: 3 }),
        C('수당 대신 일감 요청', { hp: -2 }, [O(0.5, { req: 2, coin: 4 }, '학교 두 곳의 수업을 더 받았습니다.'), O(0.5, { req: -1 }, '일감은 아직 정해진 것이 없다고 합니다.')]),
        C('정중히 거절한다', { req: -1, hp: 1 })
      ] },
    { id: 'han3', who: 'han', stage: 'y15', week: 19, tag: '업체', title: '명함 상자', bubble: 'heart',
      photo: '한 실장님이 건넨 마지막 명함 상자',
      text: '한 실장님이 업체를 정리한다며 명함 상자를 건넵니다. 열다섯 해 동안 거래한 학교 목록이 그 안에 있습니다.',
      choices: [
        C('목록을 받아 잇는다', { hp: -3, coin: 4, req: 2 }),
        C('고마웠다고 인사한다', { hp: 1, req: 3 }),
        C('넘기는 걸 돕는다', { hp: -3, stu: 1, req: 2 })
      ] },
    /* 서준 */
    { id: 'seojun1', who: 'seojun', stage: 'y2', week: 33, tag: '수강생', title: '질문이 열 개', bubble: 'ask',
      text: '서준이는 맨 앞자리에 앉아 매번 질문을 세 개씩 합니다. 오늘은 열 개입니다. 수업이 십 분 밀렸습니다.',
      choices: [
        C('하나씩 답한다', { hp: -3, stu: 2 }),
        C('쉬는 시간에 답한다', { hp: -2, stu: 1 }),
        C('칠판에 질문 칸', { hp: -2, stu: 1, skill: 1 })
      ] },
    { id: 'seojun2', who: 'seojun', stage: 'y7', week: 25, tag: '수강생', title: '고학년이 된 서준', bubble: 'idea',
      text: '서준이가 후배들 앞에서 설명을 도와줍니다. 말투가 내 말투와 꼭 닮았습니다.',
      choices: [
        C('조교 역할을 맡긴다', { hp: -1, stu: 3 }),
        C('웃으며 지켜본다', { hp: 1, stu: 2 }),
        C('말투를 슬쩍 고쳐 준다', { stu: 1, skill: 1 })
      ] },
    { id: 'seojun3', who: 'seojun', stage: 'y20', week: 19, tag: '수강생', title: '보조 강사 지원서', bubble: 'star',
      photo: '서준이 보낸 보조 강사 지원서',
      text: '서준이 대학생이 되어 보조 강사 지원서를 보냈습니다. 자기소개 칸에 첫 수업 때 맨 앞자리였다고 적었습니다.',
      choices: [
        C('면접관을 자청한다', { hp: -3, stu: 3, req: 1 }),
        C('추천서를 써 준다', { hp: -2, stu: 2, req: 2 }),
        C('수업을 같이 해 본다', { hp: -4, stu: 4, skill: 1 })
      ] }
  ];

  M.WEEKEND = {
    weeks: [8, 18, 30, 40], head: '이번 주말',
    opts: [
      { id: 'sleep', name: '푹 자기', icon: 'rest', track: 'rest', fx: { hp: 8 }, bubble: 'sleepy',
        lines: ['알람을 끄고 두 번 더 잤습니다.', '수업 없는 토요일은 해가 높이 뜬 뒤에야 시작했습니다.', '꿈에서도 출석을 부르고 있었습니다.'] },
      { id: 'walk', name: '산책과 카페', icon: 'sun', track: 'hobby', fx: { hp: 5, coin: -1 }, bubble: 'music',
        lines: ['카페 구석 자리에서 교안 대신 소설책을 폈습니다.', '공원 벤치에서 오리 네 마리를 세었습니다.', '이어폰을 끼고 걷다 한 정거장 지나쳤습니다.'] },
      { id: 'bake', name: '쿠키 굽기', icon: 'star', track: 'hobby', fx: { hp: 4, coin: -1 }, bubble: 'laugh',
        lines: ['오븐에서 꺼낸 쿠키는 별 모양인데 조금 탔습니다.', '반죽을 밀다가 수업에 쓸 활동이 떠올랐습니다.', '한 판이 남아 옆집 문고리에 걸어 두었습니다.'] },
      { id: 'meetup', name: '강사 모임', icon: 'team', track: 'people', fx: { hp: 2, req: 1, coin: -1 }, bubble: 'laugh',
        lines: ['모임에서 교구 장터가 열렸습니다. 수레 하나를 사 왔습니다.', '다들 목이 쉰 이야기를 하며 웃었습니다.', '옆 사람의 수업 비법을 냅킨에 받아 적었습니다.'] },
      { id: 'family', name: '가족 밥상', icon: 'heart', track: 'people', fx: { hp: 5, coin: -1 }, bubble: 'heart',
        lines: ['엄마가 수업은 잘 되느냐고 세 번 물었습니다.', '조카가 내 교구 가방을 들고 선생님 놀이를 했습니다.', '밥그릇이 비기도 전에 반찬이 다시 올라왔습니다.'] },
      { id: 'course', name: '온라인 강의', icon: 'cap', track: 'learn', fx: { skill: 2, hp: -3 }, bubble: 'idea',
        lines: ['배속으로 듣다가 필요한 부분에서 멈췄습니다.', '노트에 쓴 한 줄이 다음 주 수업의 첫 활동이 되었습니다.', '졸다가 눈을 뜨니 영상이 끝나 있었습니다.'] }
    ]
  };

  M.HOBBY_END = {
    hobby: '쉬는 날마다 굽던 쿠키는 이제 수업이 끝나면 아이들에게 나눠 주는 간식이 되었습니다.',
    people: '강사 모임과 가족 밥상이 있어 일이 끊긴 달에도 전화할 사람이 있었습니다.',
    learn: '주말에 들은 강의 노트가 서랍 하나를 채웠고 후배 강사가 가끔 빌려 갑니다.',
    rest: '푹 자고 일어난 날들이 쌓여 스무 해가 되었습니다.'
  };

  M.DAYS = [].concat(
    days([
      { id: 'open1', stages: ['y3'], week: 11, name: '공개 수업', dress: 'open', photo: '공개 수업 날, 뒷줄에 선 학부모들', news: '공개 수업이 끝났습니다. 뒷줄 학부모 한 분이 박수를 쳤습니다.',
        steps: [
          { text: '공개 수업 날, 교실 뒤에 학부모와 담당 선생님이 서 있습니다. 평소보다 아이들이 조용합니다.',
            choices: [C('평소처럼 시작한다', { skill: 1 }), C('농담을 던진다', { stu: 1 }, [O(0.7, { stu: 2 }, '긴장이 풀려 아이들이 손을 들기 시작했습니다.'), O(0.3, { stu: -1 }, '농담이 허공에 떴습니다.')]), C('인사부터 시킨다', { req: 1 })] },
          { text: '활동 중 한 아이가 엉뚱한 답을 크게 말했습니다. 교실 뒤에서 웃음이 터집니다.',
            choices: [C('같이 웃는다', { stu: 2 }), C('왜 그랬는지 묻는다', { skill: 1, stu: 1 }), C('다음 질문으로 넘어간다', { req: 1 })] }
        ] },
      { id: 'open2', stages: ['y4', 'y15'], week: 11, name: '공개 수업', dress: 'open', photo: '칠판에 환영 글씨가 적힌 교실', news: '공개 수업이 끝났습니다. 칠판의 틀린 글자는 끝까지 그대로 두었습니다.',
        steps: [
          { text: '공개 수업 날 아침, 칠판에 아이들이 큰 글씨로 환영 문구를 써 놓았습니다. 맞춤법이 하나 틀렸습니다.',
            choices: [C('그대로 둔다', { stu: 2 }), C('같이 고쳐 본다', { skill: 1, stu: 1 }), C('조용히 지운다', { hp: -1 })] },
          { text: '수업이 끝나고 한 학부모가 질문이 있다며 남았습니다. 다음 일정까지 십 분입니다.',
            choices: [C('십 분을 내어 듣는다', { hp: -2, stu: 2, req: 1 }), C('연락처를 받아 둔다', { hp: -1, stu: 1 }), C('다음에 이야기하자 한다', { req: -1 })] }
        ] },
      { id: 'open3', stages: ['y10', 'y20'], week: 10, name: '공개 수업', dress: 'open', photo: '지망생들이 뒷줄에서 지켜본 수업', news: '공개 수업이 끝났습니다. 지망생들이 노트를 빽빽이 채웠습니다.',
        steps: [
          { text: '공개 수업에 강사 지망생들이 참관합니다. 내 수업이 누군가의 첫 견본이 되는 날입니다.',
            choices: [C('평소 모습 그대로 한다', { skill: 1 }), C('설명을 곁들이며 한다', { hp: -3, req: 2 }), C('아이들을 앞에 세운다', { stu: 2 })] },
          { text: '질의 시간에 한 지망생이 수업이 왜 이렇게 편안하냐고 묻습니다.',
            choices: [C('준비한 시간이라 답한다', { skill: 1, req: 1 }), C('아이들 덕이라 말한다', { stu: 2 }), C('비밀이라 웃는다', { hp: 1 })] }
        ] },
      { id: 'expo1', stages: ['y2', 'y5'], week: 29, name: '교육 박람회', dress: 'expo', photo: '박람회 부스에 교구를 펼쳐 놓고', news: '박람회가 끝났습니다. 명함 열두 장과 상자 하나가 늘었습니다.',
        steps: [
          { text: '교육 박람회 첫날, 작은 부스 한 칸을 빌렸습니다. 지나가는 사람들이 교구를 슬쩍 만져 봅니다.',
            choices: [C('직접 체험을 시킨다', { hp: -3, req: 1 }), C('전단을 건넨다', { hp: -1 }), C('부스에 앉아 기다린다', { hp: 1 }, [O(0.5, { req: 1 }, '한 학교 담당자가 먼저 말을 걸었습니다.'), O(0.5, {}, '반나절 동안 구경만 받았습니다.')])] },
          { text: '오후에 한 학교 담당자가 부스 앞에 멈춥니다. 명함을 건네며 다음 학기 이야기를 꺼냅니다.',
            choices: [C('수업 시연을 보여 준다', { hp: -3, req: 3 }), C('명함을 교환한다', { req: 2 }), C('제안서를 보내겠다 한다', { hp: -1, req: 1 })] }
        ] },
      { id: 'expo2', stages: ['y7'], week: 31, name: '교육 박람회', dress: 'expo', photo: '두 칸으로 늘어난 박람회 부스', news: '박람회가 끝났습니다. 옆 부스 직원이 내 설명서를 한 부 가져갔습니다.',
        steps: [
          { text: '이번 박람회에서는 부스가 두 칸으로 늘었습니다. 옆 부스는 큰 교구 회사입니다.',
            choices: [C('옆 부스에 인사한다', { req: 1 }), C('내 부스에 집중한다', { hp: -2, req: 1 }), C('교구 시연을 크게 한다', { hp: -3, stu: 1 })] },
          { text: '큰 회사 직원이 내 교구를 사진으로 찍어 갑니다. 메일이 곧 올 것 같습니다.',
            choices: [C('이름을 알려 준다', { req: 1 }), C('설명서를 건넨다', { hp: -1, req: 2 }), C('웃으며 지켜본다', {})] }
        ] },
      { id: 'camp1', stages: ['y3', 'y5', 'y15'], week: 21, name: '방학 캠프', dress: 'camp', photo: '캠프 마지막 날 단체 사진', news: '방학 캠프가 끝났습니다. 아이들 얼굴이 조금 탔습니다.',
        steps: [
          { text: '방학 캠프 첫날, 낯선 아이들 서른 명이 강당에 앉아 있습니다. 이름표를 보고 이름을 외워야 합니다.',
            choices: [C('게임으로 이름을 외운다', { hp: -3, stu: 2 }), C('이름표를 보며 부른다', { hp: -1, stu: 1 }), C('보조 강사에게 맡긴다', { hp: 1 })] },
          { text: '점심시간에 아이 하나가 도시락을 놓고 왔다며 웁니다.',
            choices: [C('내 도시락을 나눈다', { hp: -1, stu: 3 }), C('매점에 같이 간다', { coin: -1, stu: 2 }), C('담당 선생님께 연락한다', { req: 1 })] }
        ] },
      { id: 'camp2', stages: ['y2', 'y4'], week: 22, name: '방학 캠프', dress: 'camp', photo: '비 오는 날 강당 한가운데에서', news: '방학 캠프가 끝났습니다. 롤링 페이퍼에 삐뚤빼뚤한 글씨가 가득합니다.',
        steps: [
          { text: '캠프 이틀째, 비가 와서 야외 활동이 취소되었습니다. 실내 활동을 다시 짜야 합니다.',
            choices: [C('즉석 게임을 만든다', { hp: -3, stu: 2, skill: 1 }), C('영상을 같이 본다', { stu: 1 }), C('낮잠 시간을 늘린다', { hp: 1, stu: 1 })] },
          { text: '캠프 마지막 날, 아이들이 롤링 페이퍼를 건넵니다. 맨 아래 글씨가 삐뚤빼뚤합니다.',
            choices: [C('그 자리에서 읽는다', { hp: 2, stu: 3 }), C('집에 가서 읽는다', { hp: 1, stu: 2 }), C('한 줄씩 같이 읽는다', { stu: 3 })] }
        ] },
      { id: 'award1', stages: ['y7', 'y10'], week: 42, name: '우수 강사 표창', dress: 'award', photo: '표창장을 든 채 한 장', news: '우수 강사 표창을 받았습니다. 종이가 생각보다 두꺼웠습니다.',
        steps: [
          { text: '연말 표창식에서 이름이 불립니다. 앞으로 나가는데 구두 굽 소리가 유난히 큽니다.',
            choices: [C('고개 숙여 받는다', { hp: 1 }), C('손을 흔들며 걷는다', { stu: 1 }), C('웃음이 터진다', { hp: 2 })] },
          { text: '기념 사진을 찍자니 담당 선생님들이 줄지어 섭니다. 한 선생님이 어깨를 툭 칩니다.',
            choices: [C('가운데에 선다', { req: 2 }), C('옆에 선다', { req: 1, hp: 1 }), C('사진을 찍어 준다', { req: 2, stu: 1 })] }
        ] },
      { id: 'award2', stages: ['y20'], week: 42, name: '스무 해 감사패', dress: 'award', photo: '스무 해 감사패와 함께', news: '스무 해 감사패를 받았습니다. 객석에 낯익은 얼굴이 여럿이었습니다.',
        steps: [
          { text: '스무 해째 연말, 감사패 수여식입니다. 객석에 처음 맡았던 반 아이들이 어른이 되어 앉아 있습니다.',
            choices: [C('손을 흔든다', { hp: 2, stu: 3 }), C('하늘을 올려다본다', { hp: 3 }), C('소감을 짧게 준비한다', { req: 3 })] },
          { text: '소감 순서입니다. 준비해 온 쪽지는 주머니에 두고 왔습니다.',
            choices: [C('아이들 이름을 부른다', { stu: 4, hp: 1 }), C('감사하다고만 한다', { req: 2 }), C('웃으며 넘어간다', { hp: 2 })] }
        ] }
    ])
  );

  M.PHOTO_TEXT = { first: '첫 수업을 마친 날', deco: '{name}{을} 들인 날' };

  root.LECTURER_MORE = M;
  if (isNode) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
