/* 잡 타이쿤 공용 팔레트. 세 모드가 이 색만 쓴다. 광원은 왼쪽 위, 그림자 쪽은 푸른·보라로 옮긴다. */
(function (root) {
  var C = {
    // 밤·남색 (연구자의 방)
    night0: '#16162a', night1: '#25284a', night2: '#363d72', night3: '#5260a0',
    // 청회색 (패널·분석실·벽)
    slate0: '#22262f', slate1: '#2b313a', slate2: '#454e5e', slate3: '#6b7688', slate4: '#9aa5b4', slate5: '#c9d1d6', slate6: '#e7ece9',
    // 종이·글자
    cream: '#f1ecdd', white: '#fffbea',
    // 나무
    wood0: '#3e2226', wood1: '#673a2e', wood2: '#8f5638', wood3: '#b97a48', wood4: '#e0aa66',
    // 칠판 초록
    board0: '#0f2a2a', board1: '#1b4638', board2: '#2b6249', board3: '#4a8a5c',
    // 잎
    leaf0: '#1c3d36', leaf1: '#2c6e3e', leaf2: '#55a845', leaf3: '#a6d85a',
    // 모래·흙
    sand0: '#7a5a42', sand1: '#ab8a5e', sand2: '#d2b27c', sand3: '#ecd6a2',
    // 빨강·분홍
    red0: '#4e1830', red1: '#a52f3c', red2: '#e0583e', pink: '#ef9aa8',
    // 호박색
    amb0: '#6e3a1a', amb1: '#c07a16', amb2: '#f5b21a', amb3: '#ffe27a',
    // 파랑·유리
    blue0: '#1d2b5a', blue1: '#3559a6', blue2: '#64a0dc', blue3: '#bfe6f2',
    // 피부
    skin0: '#7c3f3a', skin1: '#d08a68', skin2: '#f4c79e',
    // 보라·형광
    plum: '#5c3a78', lilac: '#9a7ac8', mint: '#7dfa82'
  };
  /* 덩어리 재질: hl(윗면 가장자리) top(윗면) left(왼면) right(오른면) line(외곽선) */
  var R = {
    wood:   { hl: C.wood4, top: C.wood3, left: C.wood2, right: C.wood1, line: C.wood0 },
    darkwood: { hl: C.wood3, top: C.wood2, left: C.wood1, right: C.wood0, line: C.night0 },
    wall:   { hl: C.white, top: C.cream, left: C.slate5, right: C.slate4, line: C.slate3 },
    slate:  { hl: C.slate5, top: C.slate4, left: C.slate3, right: C.slate2, line: C.slate1 },
    metal:  { hl: C.white, top: C.slate5, left: C.slate4, right: C.slate3, line: C.slate2 },
    dark:   { hl: C.slate3, top: C.slate2, left: C.slate1, right: C.slate0, line: C.night0 },
    green:  { hl: C.leaf3, top: C.leaf2, left: C.leaf1, right: C.leaf0, line: C.night0 },
    board:  { hl: C.board3, top: C.board2, left: C.board1, right: C.board0, line: C.night0 },
    red:    { hl: C.pink, top: C.red2, left: C.red1, right: C.red0, line: C.night0 },
    amber:  { hl: C.amb3, top: C.amb2, left: C.amb1, right: C.amb0, line: C.wood0 },
    blue:   { hl: C.blue3, top: C.blue2, left: C.blue1, right: C.blue0, line: C.night0 },
    sand:   { hl: C.sand3, top: C.sand2, left: C.sand1, right: C.sand0, line: C.wood0 },
    soil:   { hl: C.wood3, top: C.wood2, left: C.wood1, right: C.wood0, line: C.night0 },
    night:  { hl: C.night3, top: C.night2, left: C.night1, right: C.night0, line: '#0c0c18' },
    cream:  { hl: C.white, top: C.cream, left: C.sand3, right: C.sand2, line: C.sand0 },
    plum:   { hl: C.lilac, top: C.plum, left: C.night2, right: C.night1, line: C.night0 }
  };
  /* 옷 색 6벌, 머리 색 4벌 (사람 그리기용) */
  var CLOTH = [
    { c: C.red2, C: C.red1 }, { c: C.blue2, C: C.blue1 }, { c: C.leaf2, C: C.leaf1 },
    { c: C.amb2, C: C.amb1 }, { c: C.lilac, C: C.plum }, { c: C.pink, C: C.red1 }
  ];
  var HAIR = [
    { h: C.wood1, H: C.wood0 }, { h: C.night2, H: C.night0 }, { h: C.wood2, H: C.wood1 }, { h: C.slate1, H: C.night0 }
  ];
  root.PAL = { C: C, R: R, CLOTH: CLOTH, HAIR: HAIR };
})(typeof window !== 'undefined' ? window : globalThis);
