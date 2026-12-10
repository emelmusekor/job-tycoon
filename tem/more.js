/* 첫 촬영 · 4차에 더한 내용(지갑·물건·사람·주말·행사 날). 문구와 숫자는 이 파일에서 고칩니다. 전역 TEM_MORE.
 * 주 번호는 pack.js 와 같은 0부터 센 주(1월 첫 주 = 0). 한 해 48주, 방학 없음.
 * role 은 장면 속 자리 키: leader(조장), crew(같이 입사한 조원), requester(의뢰 부서 엔지니어), junior(후배, 4년차부터).
 * 회사는 가상의 한울반도체이고 장비 모델명과 수치는 쓰지 않았습니다. */
(function (root) {
  var isNode = typeof module !== 'undefined' && module.exports;
  function O(p, fx, news, extra) { var o = { p: p, fx: fx, news: news }; if (extra) for (var k in extra) o[k] = extra[k]; return o; }
  function C(label, fx, out, extra) { var c = { label: label, fx: fx }; if (out) c.out = out; if (extra) for (var k in extra) c[k] = extra[k]; return c; }
  function days(list) { var r = []; list.forEach(function (d) { d.stages.forEach(function (st) { var x = {}; for (var k in d) x[k] = d[k]; delete x.stages; x.id = d.id + '_' + st; x.stage = st; r.push(x); }); }); return r; }

  var M = {};

  M.WALLET = {
    name: '지갑', unit: '만 원',
    perYear: function (S) { var i = (S && S.si) || 0; return Math.round(8 + Math.min(i, 9) * 0.6); },
    note: '교대 수당이 붙은 월급에서 월세와 밥값을 내고 남은 돈입니다.'
  };

  M.SHOP = [
    { id: 'succulent', name: '책상 다육이', price: 3, fromStage: 'y1', line: '물은 한 달에 한 번. 나보다 관리가 쉽습니다.', eff: '주마다 체력 +0.15', mod: { regen: 0.15 } },
    { id: 'snack', name: '간식 상자', price: 5, fromStage: 'y1', line: '야간조 새벽 세 시에 손이 먼저 갑니다.', eff: '조원 신뢰 주마다 +0.1', mod: { gain: { crew: 0.1 } } },
    { id: 'calendar', name: '교대 달력', price: 4, fromStage: 'y1', line: '다음 휴무 주에 동그라미를 쳐 둡니다.', eff: '야간조 주 체력 회복 +0.5', mod: { shiftRegen: { night: 0.5 } } },
    { id: 'boots', name: '새 안전화', price: 10, fromStage: 'y2', line: '발이 편하면 안전 교육도 덜 졸립니다.', eff: '안전 교육에 드는 체력 10% 줄어듦', mod: { cost: { safety: 0.9 } } },
    { id: 'pillow', name: '목베개', price: 6, fromStage: 'y2', line: '오후조 끝나고 지하철에서 쓰러지지 않게.', eff: '오후조 주 체력 회복 +0.4', mod: { shiftRegen: { aft: 0.4 } } },
    { id: 'massager', name: '목 안마기', price: 18, fromStage: 'y3', line: '현미경 앞에서 굽은 목에게 주는 선물.', eff: '주마다 체력 +0.25', mod: { regen: 0.25 } },
    { id: 'radio', name: '휴게 자리 라디오', price: 10, fromStage: 'y3', line: '주파수는 조원들이 투표로 정했습니다.', eff: '인수인계 일지에 드는 체력 10% 줄어듦', mod: { cost: { handover: 0.9 } } },
    { id: 'mini', name: '현미경 미니어처', price: 9, fromStage: 'y4', line: '책상 위에서 진짜 현미경을 올려다봅니다.', eff: '숙련 주마다 +0.1', mod: { gain: { skill: 0.1 } } },
    { id: 'crewphoto', name: '조 단체 사진', price: 7, fromStage: 'y4', line: '다들 방진복이라 누가 누군지 눈만 봅니다.', eff: '해 첫 주 조원 신뢰 +4', mod: { start: { crew: 4 } } },
    { id: 'bike', name: '통근 자전거', price: 28, fromStage: 'y5', line: '출근길 이십 분이 머리를 맑게 합니다.', eff: '급한 분석 의뢰에 드는 체력 8% 줄어듦', mod: { cost: { urgent: 0.92 } } },
    { id: 'vending', name: '캔커피 자판기', price: 25, fromStage: 'y5', line: '의뢰 부서 사람들이 이 앞에서 먼저 말을 겁니다.', eff: '의뢰 부서 신뢰 주마다 +0.1', mod: { gain: { req: 0.1 } } },
    { id: 'bearsuit', name: '방진복 입은 곰 인형', price: 16, fromStage: 'y7', line: '두건까지 완벽하게 갖춰 입었습니다.', eff: '시편 다시 깎기가 8% 덜 생김', mod: { rate: { redo: 0.92 } } }
  ];

  M.PEOPLE = [
    { id: 'leader', role: 'leader', name: '조장님', line: '조 일정을 짜는 분. 칭찬은 짧고 확인은 깁니다.' },
    { id: 'jaemin', role: 'crew', name: '재민', line: '같은 날 입사한 동기. 문제집은 늘 같이 봅니다.' },
    { id: 'seoyeon', role: 'requester', name: '이서연 님', line: '사진을 가장 꼼꼼하게 보는 의뢰 부서 엔지니어.' },
    { id: 'minsu', role: 'junior', name: '정민수 씨', line: '4년차에 들어온 후배. 홀더를 두 손으로 듭니다.' }
  ];

  M.ARCS = [
    /* 조장님 */
    { id: 'leader1', who: 'leader', stage: 'y1', week: 15, tag: '조장님', title: '흐린 사진 한 장', bubble: 'sweat',
      text: '조장님이 내 사진을 한참 보다 말합니다. 초점이 좀 흐리네. 다시 찍을 시간은 한 번뿐입니다.',
      choices: [
        C('다시 찍는다', { hp: -4, skill: 2 }),
        C('이대로 보고한다', { skill: -1 }, [O(0.5, { req: 1 }, '문제없이 넘어갔습니다.'), O(0.5, { req: -3, crew: -1 }, '의뢰 부서에서 다시 찍어 달라는 연락이 왔습니다.')]),
        C('방법을 여쭌다', { hp: -2, crew: 2, skill: 1 })
      ] },
    { id: 'leader2', who: 'leader', stage: 'y3', week: 22, tag: '조장님', title: '미뤄진 휴무', bubble: 'angry',
      text: '조장님이 내 휴무 주를 다음 달로 미뤘습니다. 이유는 말씀이 없습니다.',
      choices: [
        C('이유를 묻는다', { hp: -2 }, [O(0.6, { crew: 2 }, '사람이 모자라서였습니다. 다음 달엔 이틀을 더 주겠다고 하셨습니다.'), O(0.4, { crew: -3 }, '그건 조에서 정하는 일이라고만 하셨습니다.')]),
        C('말없이 받는다', { hp: -4 }),
        C('재민에게 털어놓는다', { hp: 1, crew: 1 }, null, { note: '국밥 한 그릇이 위로가 됨' })
      ] },
    { id: 'leader3', who: 'leader', stage: 'y7', week: 22, tag: '조장님', title: '열쇠 꾸러미', bubble: 'heart',
      photo: '조장님과 마지막으로 찍은 조 사진',
      text: '조장님이 교육 담당으로 옮기게 됐다며 후임 조장으로 나를 추천해도 되겠느냐고 묻습니다.',
      choices: [
        C('추천해 달라고 한다', { hp: -4, crew: 3, skill: 1 }),
        C('아직 이르다고 한다', { hp: 1, crew: 1 }),
        C('다음 기회에', { crew: -1, hp: 2 }, null, { note: '조장님이 "그럴 줄 알았다"며 웃으심' })
      ] },
    /* 재민 */
    { id: 'jaemin1', who: 'jaemin', stage: 'y2', week: 15, tag: '동기', title: '문제집 한 권', bubble: 'book',
      text: '재민이 기능사 시험을 같이 준비하자고 합니다. 문제집은 한 권뿐입니다.',
      choices: [
        C('나눠 쓴다', { hp: -2, crew: 2, skill: 1 }, null, { flag: 'jaemin_study' }),
        C('내 것을 산다', { coin: -2, skill: 1 }),
        C('모의고사만 같이', { hp: -1, crew: 1 })
      ] },
    { id: 'jaemin2', who: 'jaemin', stage: 'y5', week: 22, tag: '동기', title: '먼저 붙은 동기', bubble: 'dots',
      text: '재민이 기사 시험에 먼저 붙었습니다. 나는 한 번 떨어졌습니다. 재민이 눈을 피합니다.',
      choices: [
        C('먼저 축하한다', { hp: -2, crew: 3 }),
        C('모른 척한다', { hp: 1, crew: -2 }),
        C('공부법을 묻는다', { hp: -3, skill: 2 }, [O(0.7, { crew: 2 }, '재민이 정리해 둔 오답 노트를 통째로 줬습니다.'), O(0.3, {}, '재민이 쑥스러워서 대충 말했습니다.')])
      ] },
    { id: 'jaemin3', who: 'jaemin', stage: 'y10', week: 22, tag: '동기', title: '다른 라인으로', bubble: 'cry',
      photo: '재민과 마지막으로 먹은 아침 국밥',
      text: '재민이 다른 라인으로 옮긴다고 합니다. 입사 날부터 같은 조였습니다.',
      choices: [
        C('아침 국밥을 산다', { coin: -2, crew: 3, hp: 2 }),
        C('문자만 보낸다', { hp: 1, crew: -1 }),
        C('휴무 날 낚시를 간다', { hp: -3, crew: 4 })
      ] },
    /* 이서연 님 */
    { id: 'seoyeon1', who: 'seoyeon', stage: 'y3', week: 31, tag: '의뢰 부서', title: '이상한 사진', bubble: 'ask',
      text: '이서연 님이 전화로 사진이 좀 이상하다며 다시 찍어 줄 수 있느냐고 묻습니다.',
      choices: [
        C('다시 찍는다', { hp: -4, req: 3 }),
        C('설명을 드린다', { skill: 1 }, [O(0.5, { req: 2 }, '고개를 끄덕이며 이해하셨습니다.'), O(0.5, { req: -3 }, '데이터를 믿기 어렵다는 말이 돌아왔습니다.')]),
        C('화면을 같이 보자 한다', { hp: -2, req: 2, skill: 1 })
      ] },
    { id: 'seoyeon2', who: 'seoyeon', stage: 'y7', week: 31, tag: '의뢰 부서', title: '발표 자료 속 사진', bubble: 'idea',
      text: '이서연 님이 내 사진을 발표 자료에 넣겠다며 어떤 조건으로 찍었는지 묻습니다.',
      choices: [
        C('조건을 알려 준다', { hp: -2, req: 3, skill: 1 }),
        C('일지 번호만 알려 준다', { req: 1 }),
        C('발표 연습을 도와준다', { hp: -4, req: 4 }, null, { flag: 'seoyeon_talk' })
      ] },
    { id: 'seoyeon3', who: 'seoyeon', stage: 'y20', week: 31, tag: '의뢰 부서', title: '현미경 앞의 팀장님', bubble: 'cam',
      photo: '서연 님이 현미경 앞에 처음 앉은 날',
      text: '이서연 님이 팀장이 되어 처음으로 분석실에 내려왔습니다. 현미경 앞에 앉아 보고 싶다고 합니다.',
      choices: [
        C('앉게 해 드린다', { hp: -2, req: 3 }),
        C('수칙부터 안내한다', { skill: 1, req: 1 }),
        C('찍는 걸 보여 준다', { hp: -3, req: 2, skill: 1 })
      ] },
    /* 정민수 씨 */
    { id: 'minsu1', who: 'minsu', stage: 'y4', week: 28, tag: '후배', title: '떨어뜨린 홀더', bubble: 'sweat',
      text: '민수 씨가 시편 홀더를 떨어뜨렸습니다. 다행히 비어 있었습니다. 얼굴이 하얗게 질렸습니다.',
      choices: [
        C('괜찮다고 한다', { crew: 2 }),
        C('규정을 짚어 준다', { skill: 1, crew: -1 }),
        C('내 실수담을 한다', { hp: -1, crew: 3 })
      ] },
    { id: 'minsu2', who: 'minsu', stage: 'y7', week: 13, tag: '후배', title: '혼자 찍은 첫 사진', bubble: 'star',
      text: '민수 씨가 처음 혼자 찍은 사진을 보여 줍니다. 구도는 좋은데 시편이 조금 두껍습니다.',
      choices: [
        C('칭찬부터 한다', { hp: -1, crew: 3 }),
        C('두께부터 짚는다', { hp: -1, skill: 1, crew: -1 }),
        C('같이 다시 깎는다', { hp: -5, crew: 3, skill: 1 })
      ] },
    { id: 'minsu3', who: 'minsu', stage: 'y10', week: 28, tag: '후배', title: '책상 위 메모', bubble: 'heart',
      photo: '민수 씨가 남긴 메모 한 장',
      text: '민수 씨가 다른 라인으로 옮겼습니다. 내 책상 모니터에 메모가 붙어 있습니다. 선배가 가르쳐 준 대로 합니다.',
      choices: [
        C('답장을 쓴다', { hp: -1, crew: 3 }),
        C('같이 밥을 먹는다', { coin: -2, crew: 3, hp: 2 }),
        C('메모만 붙여 둔다', { hp: 1 })
      ] }
  ];

  M.WEEKEND = {
    weeks: [8, 18, 30, 40], head: '이번 주말',
    opts: [
      { id: 'sleep', name: '잠으로 보충', icon: 'rest', track: 'rest', fx: { hp: 8 }, bubble: 'sleepy',
        lines: ['커튼을 치고 해가 두 번 지나갔습니다.', '야간조 뒤 첫 휴무는 자는 데 다 썼습니다.', '꿈에서도 현미경 초점을 맞추고 있었습니다.'] },
      { id: 'fish', name: '낚시', icon: 'sun', track: 'hobby', fx: { hp: 5 }, bubble: 'music',
        lines: ['찌는 한 번도 움직이지 않았지만 도시락은 맛있었습니다.', '옆자리 아저씨가 세 마리를 낚는 동안 구름을 셌습니다.', '붕어는 못 잡았고 햇볕은 잡았습니다.'] },
      { id: 'futsal', name: '동네 풋살', icon: 'run', track: 'hobby', fx: { hp: 3, crew: 1 }, bubble: 'laugh',
        lines: ['골키퍼를 보다가 공이 얼굴에 맞았습니다.', '유니폼이 형광 노랑이라 모두 같은 팀처럼 보였습니다.', '다음 날 종아리가 쌍둥이처럼 아팠습니다.'] },
      { id: 'baseball', name: '야구 직관', icon: 'team', track: 'people', fx: { hp: 4, crew: 1 }, bubble: 'laugh',
        lines: ['응원가를 따라 부르다 목이 쉬었습니다.', '치킨을 시키니 점수가 났습니다.', '경기는 졌고 맥주는 이겼습니다.'] },
      { id: 'home', name: '본가에서 밥', icon: 'heart', track: 'people', fx: { hp: 5, coin: -1 }, bubble: 'heart',
        lines: ['엄마가 얼굴이 야위었다며 갈비찜을 두 번 줬습니다.', '현관에 내 슬리퍼가 그대로 있었습니다.', '아빠는 말없이 카트에 라면을 담았습니다.'] },
      { id: 'cert', name: '자격증 스터디', icon: 'cert', track: 'learn', fx: { skill: 2, hp: -3 }, bubble: 'idea',
        lines: ['기출 오답이 많은 문제를 형광펜으로 칠했습니다.', '스터디 카페에서 꾸벅꾸벅 졸다 앞 사람의 헛기침에 깼습니다.', '모의고사 점수가 지난주보다 두 칸 올랐습니다.'] }
    ]
  };

  M.HOBBY_END = {
    hobby: '쉬는 날마다 펴던 낚시 의자를 이제 후배에게 내밀고 있습니다.',
    people: '직관 때 만난 사람들과는 해마다 같은 구역에 앉았습니다.',
    learn: '스터디 노트는 서랍 하나를 채웠고 후배가 가끔 빌려 갑니다.',
    rest: '잘 자고 일어난 날들이 쌓여 스물다섯 해가 되었습니다.'
  };

  M.DAYS = [].concat(
    days([
      { id: 'audit1', stages: ['y1', 'y4', 'y10', 'y20'], week: 12, name: '안전 점검', dress: 'audit', photo: '점검 표지판 옆에서 안전모를 쓰고', news: '안전 점검을 마쳤습니다. 지적은 두 개, 칭찬은 하나였습니다.',
        steps: [
          { text: '안전 점검 날 아침, 점검표를 든 안전팀이 들어옵니다. 액체질소 통 뚜껑이 어제부터 살짝 헐거웠습니다.',
            choices: [C('바로 조이고 적는다', { hp: -1, skill: 1 }), C('점검자께 먼저 말한다', { crew: 1, req: 1 }), C('끝나길 기다린다', {}, [O(0.5, {}, '그냥 지나갔습니다.'), O(0.5, { crew: -3, skill: -1 }, '점검자가 먼저 발견했습니다.')])] },
          { text: '점검자가 방진복 입는 순서를 물어봅니다. 두건부터인지 장갑부터인지 갑자기 헷갈립니다.',
            choices: [C('손으로 해 보인다', { skill: 1 }), C('매뉴얼을 펼친다', { hp: -1, crew: 1 }), C('후배에게 시킨다', { crew: 1 })] }
        ] },
      { id: 'audit2', stages: ['y2', 'y5', 'y15', 'y25'], week: 12, name: '안전 점검', dress: 'audit', photo: '안전모를 쓴 조원들', news: '점검이 끝나고 안전팀이 간식 쪽으로 눈길을 줬습니다.',
        steps: [
          { text: '점검 중 한 조원이 안전모를 의자에 걸어 두었다가 지적을 받았습니다.',
            choices: [C('같이 변명해 준다', { crew: 2, skill: -1 }), C('조용히 눈감는다', {}), C('조 규칙을 정한다', { hp: -2, crew: 1, skill: 1 })] },
          { text: '점검자가 비상 샤워 위치를 눈을 감고 말해 보라고 합니다.',
            choices: [C('자신 있게 답한다', { skill: 1 }, [O(0.7, { crew: 1 }, '정확했습니다. 점검자가 고개를 끄덕였습니다.'), O(0.3, { skill: -1 }, '왼쪽과 오른쪽이 바뀌었습니다.')]), C('같이 걸어서 보여 준다', { hp: -1, crew: 1 })] }
        ] },
      { id: 'audit3', stages: ['y3', 'y7'], week: 12, name: '안전 점검', dress: 'audit', photo: '점검 날 분석실 문 앞에서', news: '점검 결과가 붙었습니다. 분석실은 작은 글씨로 두 줄이었습니다.',
        steps: [
          { text: '점검자가 시편 보관함을 열어 봅니다. 라벨이 하나 닳아서 잘 안 보입니다.',
            choices: [C('지금 새로 쓴다', { hp: -1, skill: 1 }), C('일지와 맞춰 본다', { hp: -2, crew: 1 }), C('내일 고친다고 말한다', { crew: -1 })] },
          { text: '점검이 끝나고 안전팀이 한마디 남깁니다. 분석실은 늘 조용해서 좋다고.',
            choices: [C('감사하다고 한다', { crew: 1 }), C('속은 시끄럽다 웃는다', { hp: 1 })] }
        ] },
      { id: 'contest1', stages: ['y7'], week: 36, name: '기술 경연', dress: 'contest', photo: '경연 현수막 앞에서', news: '사내 기술 경연이 끝났습니다. 심사 위원의 질문이 날카로웠습니다.',
        steps: [
          { text: '사내 기술 경연에 조 대표로 나가게 됐습니다. 발표 주제를 정해야 합니다.',
            choices: [C('시편 가공 요령', { hp: -3, skill: 2 }), C('인수인계 개선', { hp: -3, crew: 3 }), C('의뢰 부서 협업', { hp: -3, req: 3 })] },
          { text: '발표 중 심사 위원이 손을 듭니다. 질문이 내 일을 정확히 짚습니다.',
            choices: [C('솔직히 모른다고 한다', { skill: 1 }), C('경험으로 답한다', { hp: -2, skill: 2 }), C('조원에게 넘긴다', { crew: 2 })] }
        ] },
      { id: 'contest2', stages: ['y10', 'y15'], week: 36, name: '기술 경연', dress: 'contest', photo: '경연 무대 뒤 조원들', news: '경연 결과는 다음 주에 나옵니다. 조원들은 이미 축하할 준비를 합니다.',
        steps: [
          { text: '이번 경연은 후배와 함께 나갑니다. 발표를 누가 맡을지 정해야 합니다.',
            choices: [C('후배에게 맡긴다', { hp: 1, crew: 3 }), C('내가 한다', { hp: -3, skill: 2 }), C('나눠서 한다', { hp: -2, crew: 2, skill: 1 })] },
          { text: '결과 발표 전 대기실, 모두 말이 없습니다.',
            choices: [C('농담을 던진다', { crew: 2 }), C('조용히 기다린다', { hp: 1 }), C('간식을 돌린다', { coin: -1, crew: 3 })] }
        ] },
      { id: 'award1', stages: ['y20'], week: 44, name: '표창', dress: 'award', photo: '표창 패를 들고 한 장', news: '표창을 받았습니다. 패가 생각보다 무거웠습니다.',
        steps: [
          { text: '연말 표창식, 이름이 불립니다. 단상까지 걷는 길이 유난히 깁니다.',
            choices: [C('고개 숙여 인사한다', { hp: 1 }), C('조원들을 돌아본다', { crew: 3 }), C('웃으며 걷는다', { hp: 2 })] },
          { text: '소감을 말하라고 합니다. 준비한 말이 한 줄도 떠오르지 않습니다.',
            choices: [C('조원 이름을 부른다', { crew: 4, hp: 1 }), C('감사하다고만 한다', {}), C('웃어 넘긴다', { hp: 2 })] }
        ] },
      { id: 'award2', stages: ['y25'], week: 44, name: '표창', dress: 'award', photo: '꽃다발과 패를 들고', news: '스물다섯 해째 연말, 꽃다발을 받았습니다.',
        steps: [
          { text: '스물다섯 해를 채운 해의 표창식입니다. 단상 아래 후배들이 휴대폰을 들고 있습니다.',
            choices: [C('손을 흔든다', { crew: 3 }), C('고개만 숙인다', { hp: 1 })] },
          { text: '식이 끝나고 후배가 꽃다발을 내밉니다. 처음 만난 날 홀더를 떨어뜨리던 그 후배입니다.',
            choices: [C('꽃다발을 안는다', { hp: 3, crew: 4 }), C('홀더를 떠올리며 웃는다', { hp: 2, crew: 3 })] }
        ] }
    ])
  );

  M.PHOTO_TEXT = { first: '첫 성공을 찍은 날', deco: '{name}{을} 들인 날' };

  root.TEM_MORE = M;
  if (isNode) module.exports = M;
})(typeof window !== 'undefined' ? window : globalThis);
