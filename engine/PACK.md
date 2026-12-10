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

## scene.js 가 내놓는 것 (전역 `XXX_SCENE`)

`size{w,h}`, `place(W,H)→{cx,cy}`, `panLimit(W)`, `ground(buf,cx,cy)`, `objects(state)→[{id, spr|sprite(now,host), X, Y, Z, key, shadow?, quiet?}]`, `signature(state)`, `over?(buf,host,now)`, `under?`, `populate(host,o)`, `life(host,now,dt)`, `setNight?(on,host)`, `onView?(host)`(화면 크기·끌기로 시점이 바뀔 때, `host.viewGen` 도 1씩 오름).
엔진은 걷는 사람 중 Z≤0 이고 `shadow` 가 없는 사람에게 그림자를 그립니다. 방 밖 사람은 Z 를 땅 높이(음수)로 두면 됩니다.
