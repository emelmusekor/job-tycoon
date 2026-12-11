# 모드 묶음 약속 (잡 타이쿤 엔진)

한 모드는 폴더 하나입니다. `data.js`(문구와 숫자, 모드 작업자가 고침) → `pack.js`(엔진 모양으로 엮기) → `scene.js`(장면) → `index.html` 순서로 불러옵니다. 엔진(`engine/`)에는 모드 낱말이 없습니다.

## pack.js 가 내놓는 것 (전역 `XXX_PACK`, node 에서는 module.exports)

| 키 | 모양 |
|---|---|
| `id`, `save` | 모드 이름, localStorage 저장 키(모드마다 다름) |
| `T` | 화면 문구. 엔진이 읽는 키: start cont records stage ok next taskGood taskQuick weeksLeft overdue missed/taskMissed semHead semBody semDone semCost semOverlap semNow firstSemHead/firstHead firstSemBody/firstBody vacation collapseHead collapseBody sick sickNote sickUsed leave leaveNote yearEndHead knowHead knowBody assignHead assignBody assignGo skipGo crossHead/forkHead crossBody/forkBody forkGo pathNow newGame restYearMark sickCount knowOwned realTag nav{room,growth,deep,book} + 고를 수 있는 `yearFmt(stage)` |
| `TITLE` | {title, sub, question} 처음 화면 |
| `CAL` | {months[12], wpm 4, vac[방학 달], sems[{at: 주}], shift?} shift = {cycle[주 이름], weeks{이름:{name, cost, regen}}}. 한 해 = months×wpm 주 |
| `RES` | [{id, name, icon, max, start, hp?, stages?[단계 문턱], carry?{k, base}}] 자원. hp 하나, stages 하나(성장 단계), carry 는 해가 바뀔 때 base 쪽으로 당김 |
| `CNT` | [{id, name, icon, start, unit}] 쌓이는 기록. fx 키가 RES 에 없으면 여기에 더해짐 |
| `STAGES` | [{id, year, short?, name, goal, opens[]}] 대표 해. 이 해들만 플레이하고 사이는 "세월" 화면 |
| `SKIP(a, b)` | 대표 해 a→b 사이 세월 문구 |
| `BAL` | weekMs{1,3,8}, regen, vacRegen, stageRegen, taskDue, pendingStress, rates{할일:확률}, monthBusy{달:배율}, overlapFrom, overlapRate, sickWeeks, sickHp, sickRegen, leaveHp, leaveTo('year'\|'sem'), yearHp, tutBusy, tutStress, tutFx, low[{res, below, task, add}] |
| `TASKS` | {id: {name, icon, titles[], good{fx}, quick{fx, risk{p, spawn, news, fx}}, miss{fx}}} |
| `TUTORIAL` | 8단계 [{id, icon, scene(장면 키), name, btn, what, why}] |
| `CARDS` | [{id, name, icon, cost(주마다 체력, 음수는 쉼), gain{주마다}, mod, fromStage, untilStage?, sem?(0부터), rest?, need(S)?, eff, risk}] |
| `ASSIGN.groups` | [{id, label, now, opts[{id, name, warn, real?, mod, gain?}], first, fromStage \| at[대표 해 id], cond(S)?, head?, body?}] 해 첫 주에 고름 |
| `WARN_EVENTS` | [{id, week(0부터), group+opt 또는 cond(S), p?, text, okText?, fx, spawn[]}] 예고했던 일 |
| `DILEMMAS`, `EVENTS` | [{id, stage(대표 해 id), week(0부터), tag, title, text, real?, cond(S)?, choices[{label, fx, out[{p, fx, news, flag}], flag, note}]}] choices 없는 EVENTS 는 소식 한 줄 |
| `CROSS` | {stage, week, head, body, note, paths[{id, name, icon, eff, risk, real, mod, events[딜레마 모양], ending}]} 갈림길 |
| `KNOWHOW` | [{id, name, icon, text, mod}] |
| `FLAGS` | {깃발 이름: mod} 고른 선택이 남긴 지속 효과 |
| `BOOK` | [{title, body}] 제도 도감 |
| `populate(S, fresh)`, `SPOT{일:장면 자리 키}`, `night(S)` | 장면 연결(없어도 됨) |

**mod 낱말**: rate{할일:배율}, cost{할일 또는 all:배율}, cardCost{카드:배율}, regen, vacRegen, shiftRegen{주 이름:+}, due, dueTask{할일:+}, risk(빨리 위험 배율), gain{자원:주마다}, gainMul{자원:배율}, goodBonus{할일:{fx}}, start{자원:해 첫 주 +}.

**hooks** (모두 고를 수 있음): start, yearOpen, week, tut, task, semEnd, yearClose, vacFactor, afterFx, dilemmaDone, cross, skip(S, 건너뛴 해 수, info, lines, 습관, api), yearRows, yearLine, letter → {head, text}, title, endInfo → {head, text, note, rows}, top → [위 띠 id], growth → [[이름, 값]], sceneState → 장면 상태, custom{창 이름: {view, choose}}.

**2차에 더한 것**
- `GOALS{단계 id: {text, cur(S,A), target}}`: 올해 목표. 이루면 `GOAL_REWARD`(기본 {hp:12})와 노하우 한 장, 못 이루거나 휴직한 해는 실패로 적힘.
- `CROSS.paths[].need = {text, now(S), ok(S)}`: 갈림길 입장 조건. 모자라면 잠김과 이유가 보임.
- BAL: `slots`(학기 카드 칸, 기본 3, 노하우 `{slots:1}`로 +1), `cardMul`, `missMul`(마감 놓침 체력 배율), `firstBusy`(첫 해 할 일 배율), `sickWeeks`, `sickHp`, `tutFx`(안내 한 단계 효과), `overlapFrom`, `overlapRate`.
- 선택지 결과 `delay: 주` → `S.later` 에 넣었다가 그 주에 적용. 빨리 처리의 뒤탈도 `S.later` 로 큰 할 일이 됨.
- `actorsShown(S)→{역할:보임}`, hooks `collapseText(S)`, `fill(text)`({grade} 같은 자리 채우기), `yearTitle(S, i)`, `yearLabel(i)`.
- 장면 상태 `wall: [ISO.wallItem(id, 'L'|'R', u, v, w, h, fn)]` 는 엔진이 방 물건과 함께 놓음. `ISO.framedFn(fn, 틀색, 안틀색)` 으로 액자.
- `PACKKIT.letter`(조건 꼬리표, 다 쓸 때까지 반복 없음), `PACKKIT.clean`(화면 문구에서 해명 문장 빼기), `PACKKIT.T`(공통 낱말).

**3차(사람 속도)에 더한 것**
- 시간: 1× 한 주 2.5초, 3× 0.8초, 8× 0.3초(main.js WEEK_MS, 묶음의 weekMs 보다 우선). 일 없는 방학 주는 0.4배 시간. 빨리 감기 중 새 일·창이 오면 1×(더보기에서 끄기, localStorage `jobtycoon.slow`).
- BAL: `rateMul`(일 생김 배율), `rateCap`(한 주 기대값 윗선), `pileAt`(쌓인 일이 이만큼이면 생김 0.4배), `overStress`(마감 지난 일이 남아 있는 동안 주마다 체력, 0이면 마감 지나면 사라짐), `overKeep`(마감 지난 일이 남는 주), `agePow`, `drift{ids, to, rate}`(신뢰가 가운데로 돌아오는 정도). 한 주에 생기는 일은 하나까지, 묶음으로 오는 일은 주를 나눠 온다.
- `P.LOW = [{res, below, title, text, choices}]`: 신뢰가 바닥이면 한 해 한 번 오는 면담 창(kind 'low').
- 선택지 미리보기는 "지금 · 나중에 n% …"로 나뉜다. hooks `restLetter`(쉬어 간 해의 편지, 없으면 편지 없음).
- `PACKKIT.josa(낱말, '로'|'을'|'이'|'은'|'과')` 받침 맞춤. `JOB.boot({pack, scene, src})` 는 load 뒤 시작하고 빠진 스크립트를 다시 불러온다.

**4차(휴대폰·더 길게·볼거리)에 더한 것**
- 시간: 1× 한 주 2.25초(3× 0.75, 8× 0.28), 일 없는 방학 주는 0.7배. 한 해 약 105초(창 빼고).
- `P.MORE = XXX_MORE`(more.js, 없으면 기능 꺼짐): WALLET·SHOP·PEOPLE·ARCS·WEEKEND·HOBBY_END·DAYS·PHOTO_TEXT. more.js 의 week 는 0부터.
- 지갑: `WALLET.perYear(S)` 를 해 첫 주와 둘째 반기에 반씩 `S.coin` 에 넣음. fx 키 `coin`. 반기 첫 주에 살 수 있는 물건이 있으면 가게 창(kind 'shop')이 학기 카드 앞에 옴. 산 물건 `S.deco[]` 의 `mod` 는 노하우와 같이 늘 켜짐(`start` 는 산 날과 해마다).
- 사람 이야기 kind 'arc'(딜레마 모양, 사람 이름·관계 0~5 `S.rel`, 고른 것 `S.arcLog`). 관계 변화는 선택지 `rel` 이 있으면 그 값, 없으면 flag +1, 체력을 쓰면 +1, 신뢰를 깎으면 −1(−1~+2).
- 주말 kind 'weekend'(WEEKEND.weeks 의 주, opts 중 셋), `S.track[track]++`, 결말에 가장 많이 고른 것의 HOBBY_END 한 줄.
- 행사 날 kind 'day'(stage 없으면 해마다, `hooks.dayOk(S, d)` 로 거를 수 있음. 교사는 grad 를 6학년 담임만). 걸음마다 창 하나, 첫 걸음에 `DEF.setDress(id)`, 끝에 사진 뒤 `setDress(null)`.
- 사진첩 `S.album[{t, d, img}]`: 규칙 쪽은 밑 글만 적고(pend) 화면이 `host.snap(96,72)` 로 찍음. img 는 24장까지(넘으면 오래된 것부터 img 만 지움). 첫 목표 이룸·물건 들인 날·행사 날 끝·사진 있는 이야기.
- 쉬는 중에 오는 창(딜레마·사건·시험 같은 custom·이야기·행사·주말·가게)은 `S.held` 에 두었다가 돌아오면 띄움.
- 화면: 폭 720 미만은 휴대폰 짜임(위 띠 두 줄, 장면, 아래 카드, 아래 아이콘 줄, 창은 아래에서 올라오는 판). 폭 1600 이상 장면 3배·UI 1.5배, 2400 이상 4배·2배. 지금 누를 것 하나만 `.glow`(확인 단추는 `.btn.pri`).
- 장면에 넘기는 상태: `state.deco`(산 물건), 계절 `DEF.setSeason(name, host)`(달로 정함). 쓰는 host 기능: `bubble`, `pop`, `actor(role)`, `walkIn/walkOut`, `snap`, `DEF.decoIcon(id)`. 없으면 조용히 건너뜀.

## scene.js 가 내놓는 것 (전역 `XXX_SCENE`)

`size{w,h}`, `place(W,H)→{cx,cy}`, `panLimit(W)`, `ground(buf,cx,cy)`, `objects(state)→[{id, spr|sprite(now,host), X, Y, Z, key, shadow?, quiet?}]`, `signature(state)`, `over?(buf,host,now)`, `under?`, `populate(host,o)`, `life(host,now,dt)`, `setNight?(on,host)`, `onView?(host)`(화면 크기·끌기로 시점이 바뀔 때, `host.viewGen` 도 1씩 오름).
엔진은 걷는 사람 중 Z≤0 이고 `shadow` 가 없는 사람에게 그림자를 그립니다. 방 밖 사람은 Z 를 땅 높이(음수)로 두면 됩니다.

## 통장 모드 (첫 출강에서 처음 씀, 다른 모드도 켜면 됨)

- `P.coinMain = true` 이면 통장(S.coin)이 핵심 자원입니다. 마이너스로 내려갈 수 있고(지갑 모드는 0에서 멈춤), 휴대폰 위 띠에도 보이며, 마이너스면 붉게 보입니다.
- fx·gain 의 `coin` 은 통장에 바로 더합니다(부업 카드 `gain.coin`, 빚 flag 의 `gain.coin` 음수 포함). 선택지 아래 줄에 `통장 +12만 원` 처럼 단위와 함께 나옵니다.
- `hooks.everyWeek(S,A)` 는 쉬는 주·안내 주에도 매주 돕니다(달마다 드나드는 돈). `hooks.leaveWeeks(S,from,to,A)` 는 일감을 내려놓아 건너뛴 주들에 대해 한 번 불립니다.
- 쓰러짐: `BAL.sickCoin`(음수)이 있으면 "대신 맡아 줄 사람을 구하고 쉬기"를 고를 때 통장에서 나갑니다. `BAL.leaveTo:'sem'` 이면 내려놓기는 이번 학기 끝까지.
- `LOW` 에 `res:'coin', below:0` 을 두면 통장이 마이너스일 때 면담 창이 한 해 한 번 옵니다.
- 목표 `atEnd:true` 는 해 끝에만 판정합니다("해 넘기기" 목표).
- `hooks.shopNote(S)` 가 돌려준 한 줄이 가게 창 지갑 아래에 나옵니다(예: 비수기까지 n달).
- `S.coinPops = [들어온 돈, 나간 돈(음수)]` 을 두면 주인공 머리 위에 두 번 나눠 띄웁니다.
- 갈림길에서 열린 길이 하나도 없으면 첫 길은 열어 둡니다(엔진·화면 모두).
- `P.SPOT[할 일 종류]` 는 자리 이름 하나 또는 목록입니다. 목록이면 차례로 걸어갑니다(집 상자 → 길 → 교실 문). 자리는 `DEF[이름]` 이나 `DEF.spots[이름]`. 걷는 동안 `actor._ext` 에 시각을 적어 장면이 스스로 걷게 하는 모드는 잠시 멈춥니다.
- 막 산 물건 id 는 `state.fresh` 로 장면에 갑니다.

## 안내 앞뒤 창 순서 (5차)

- 안내 중에는 처음 오는 딜레마 하나만 뜹니다. 그 밖의 딜레마·주말·이야기·행사 날·가게는 `S.defer` 에 두었다가 안내가 끝난 뒤 그해 남은 주에 고르게 나눠 냅니다.
- 안내가 끝난 뒤 13주(1×로 30초쯤)는 체력을 채워 주는 창(주말·가게)을 내지 않습니다. 손을 뗀 사람에게 덤이 되지 않게.
- 첫 해 둘째 반기 첫 주에는 가장 자주 오는 할 일 두 가지가 바로 들어옵니다(`BAL.sem2Tasks` 로 개수).
- 휴대폰 장면 칸 높이는 main.js `fitPhone` 이 아래 카드 높이에 맞춰 화면의 30~75% 사이로 정합니다. 화면 높이는 `innerHeight`(CSS `--appH`).
- 가게에서 사면 창을 1초쯤 걷고 방을 보여 준 뒤 찰칵 사진을 찍습니다. 행사 날 사진은 넓게(176×132) 찍습니다.

## 자동 진행 (6차)
- 위 띠의 "자동" 단추(키 A)는 할 일 카드만 대신 처리합니다. 고르는 창은 사람이 고르고, 창이 뜨면 시간은 멈춥니다. 상태는 S.auto 로 저장합니다.
- 한 주에 하나, 온 지 BAL.autoWait 주가 지난 일 가운데 마감이 가까운 것부터. 체력 BAL.autoGood 이상이면 제대로, BAL.autoQuick(기본 25) 이상이면 빨리, 그 아래면 두고 봅니다(core.autoPick).
- 자동을 켠 판이 손으로 하는 판보다 목표를 조금 덜 이루도록 모드마다 맞춥니다(tools/sim.js 의 "자동 켬"). 지금 값: 교사 3주·80, 연구원 1주·50, 분석실 3주·70, 강사 1주·70.
