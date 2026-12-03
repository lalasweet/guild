// bake.js — 시설/장식/이동시설 도트 베이킹 + 시설별 애니메이션


/* =========================================================================
   3. 절차적 도트 베이킹 (배경 bg + 캐릭터를 가리는 전경 fg 2레이어)
   ========================================================================= */
function bakeRoom(ctx, fctx, w, h, id, level) {
  if (id === 'guild_reception') {
    bakeRoomBase(ctx, w, h, '#6b4a35', '#4a3122', '#a07a52', '#835f3e', level);
    // 협회 깃발 2개
    [8, 80].forEach(fx => {
      rect(ctx, fx + 3, 4, 2, 3, PAL.goldDk);
      outlinedBox(ctx, fx, 7, 8, 18, PAL.sapphireMid, PAL.sapphireHi);
      rect(ctx, fx + 3, 12, 2, 7, PAL.goldHi);
      rect(ctx, fx + 1, 22, 6, 2, PAL.goldMid);
    });
    // 의뢰 게시판 + 의뢰서
    outlinedBox(ctx, 24, 7, 48, 18, PAL.oakDk, PAL.oakLt);
    [[27, 10], [37, 9], [48, 11], [59, 9], [31, 17], [44, 17], [57, 17]].forEach(([x, y], i) => {
      rect(ctx, x, y, 8, 6, i % 2 ? PAL.parch : PAL.cream);
      rect(ctx, x + 1, y + 2, 5, 1, 'rgba(36,23,36,0.35)');
      rect(ctx, x + 3, y, 2, 1, PAL.rubyMid);
    });
    // 접수원 NPC
    rect(ctx, 43, 25, 12, 3, PAL.walnut);
    outlinedBox(ctx, 44, 26, 10, 9, PAL.skin, PAL.cream);
    rect(ctx, 44, 26, 10, 2, PAL.walnut);
    rect(ctx, 46, 30, 2, 2, PAL.ink); rect(ctx, 50, 30, 2, 2, PAL.ink);
    outlinedBox(ctx, 42, 34, 14, 10, PAL.sapphireMid, PAL.sapphireHi);
    // 전경 접수 카운터 + 종 + 깃펜 + 서류
    outlinedBox(fctx, 18, 35, 70, 10, PAL.oakMid, PAL.oakLt);
    rect(fctx, 20, 39, 66, 1, PAL.oakDk);
    outlinedBox(fctx, 28, 31, 7, 4, PAL.goldMid, PAL.goldHi);
    rect(fctx, 31, 30, 1, 1, PAL.goldHi);
    rect(fctx, 52, 29, 2, 4, PAL.goldHi); // 깃펜
    rect(fctx, 69, 31, 9, 3, PAL.parch); // 접수 서류
  } else if (id === 'inn') {
    bakeRoomBase(ctx, w, h, '#785740', '#543927', '#9c724d', '#825c3c', level);
    // 창문 + 커튼 + 벽등
    outlinedBox(ctx, 38, 10, 20, 14, PAL.sapphireDk, PAL.sapphireHi);
    rect(ctx, 47, 11, 2, 12, PAL.oakLt);
    rect(ctx, 39, 16, 18, 2, PAL.oakLt);
    rect(ctx, 37, 10, 4, 15, PAL.rubyMid);
    rect(ctx, 55, 10, 4, 15, PAL.rubyMid);
    // 침대 2개 (좌/우) + 베개 + 전경 이불
    [10, 56].forEach((bx, idx) => {
      outlinedBox(ctx, bx, 27, 30, 17, PAL.oakMid, PAL.oakLt);
      rect(ctx, bx + 2, 24, 4, 10, PAL.oakDk); // 헤드보드
      rect(ctx, bx + 5, 29, 7, 5, PAL.cream); // 베개
      rect(ctx, bx + 4, 34, 24, 9, PAL.parch); // 매트리스
      // 전경 이불 (캐릭터가 침대에 쏙 들어감)
      outlinedBox(fctx, bx + 9, 33, 20, 11, idx === 0 ? PAL.rubyMid : PAL.sapphireMid, idx === 0 ? PAL.rubyHi : PAL.sapphireHi);
      rect(fctx, bx + 9, 33, 4, 11, PAL.cream);
    });
  } else if (id === 'tavern') {
    bakeRoomBase(ctx, w, h, '#633c2e', '#45281f', '#8a5d3d', '#70492e', level);
    // 벽면 대형 술 진열장 & 맥주 통 2개
    outlinedBox(ctx, 8, 9, 52, 19, PAL.walnut, PAL.oakLt);
    const bottleCols = [PAL.emeraldHi, PAL.goldMid, PAL.rubyHi, PAL.sapphireHi, PAL.parch];
    for (let row = 0; row < 2; row++) {
      rect(ctx, 10, 17 + row * 8, 48, 2, PAL.oakDk);
      for (let i = 0; i < 9; i++) rect(ctx, 12 + i * 5, 12 + row * 8, 3, 5, bottleCols[(i + row * 2) % bottleCols.length]);
    }
    [66, 78].forEach(kx => {
      outlinedBox(ctx, kx, 16, 10, 16, PAL.oakMid, PAL.oakLt);
      rect(ctx, kx + 1, 20, 8, 2, PAL.goldDk);
      rect(ctx, kx + 1, 27, 8, 2, PAL.goldDk);
    });
    // 전경 바 카운터 & 맥주잔
    outlinedBox(fctx, 8, 35, 80, 10, PAL.oakDk, PAL.oakLt);
    for (let mx = 16; mx < 80; mx += 20) {
      rect(fctx, mx, 31, 5, 4, PAL.goldMid);
      rect(fctx, mx, 30, 5, 2, PAL.cream);
    }
  } else if (id === 'adventurer_shop') {
    bakeRoomBase(ctx, w, h, '#5e4b3c', '#423328', '#876b50', '#6e563f', level);
    // 배낭·밧줄·랜턴 진열 선반
    outlinedBox(ctx, 8, 10, 36, 18, PAL.oakDk, PAL.oakLt);
    rect(ctx, 11, 13, 8, 10, PAL.oakMid); // 가죽 배낭
    rect(ctx, 22, 13, 8, 8, PAL.parch); // 밧줄 타래
    rect(ctx, 33, 13, 7, 10, PAL.goldHi); // 랜턴
    outlinedBox(ctx, 52, 10, 36, 18, PAL.oakDk, PAL.oakLt);
    for (let i = 0; i < 6; i++) rect(ctx, 55 + i * 5, 13, 4, 6, i % 2 ? PAL.emeraldHi : PAL.rubyHi);
    outlinedBox(ctx, 10, 34, 76, 10, PAL.oakMid, PAL.oakLt);
  } else if (id === 'sword_dojo') {
    bakeRoomBase(ctx, w, h, '#69533e', '#4a3828', '#b08b5c', '#967449', level);
    // 검 거치대 + 족자
    outlinedBox(ctx, 38, 9, 20, 18, PAL.cream, '#fff');
    rect(ctx, 44, 13, 8, 10, PAL.ink);
    outlinedBox(ctx, 10, 15, 22, 16, PAL.oakDk, PAL.oakLt);
    for (let i = 0; i < 3; i++) rect(ctx, 12, 18 + i * 4, 18, 2, PAL.stoneLt);
    // 목인 허수아비 2개
    [20, 74].forEach(dx => {
      rect(ctx, dx - 1, 24, 3, 21, PAL.oakDk);
      outlinedBox(ctx, dx - 5, 22, 11, 12, PAL.parch, PAL.cream);
      rect(ctx, dx - 8, 27, 17, 2, PAL.oakMid);
    });
  } else if (id === 'archery_range') {
    bakeRoomBase(ctx, w, h, '#4d5a3a', '#36402a', '#a08660', '#86704e', level);
    // 우측 과녁 2개
    [62, 80].forEach(tx => {
      rect(ctx, tx + 5, 24, 2, 20, PAL.oakDk);
      outlinedBox(ctx, tx, 11, 12, 13, PAL.cream, '#ffffff');
      rect(ctx, tx + 2, 13, 8, 9, PAL.rubyMid);
      rect(ctx, tx + 4, 15, 4, 5, PAL.cream);
      rect(ctx, tx + 5, 16, 2, 3, PAL.rubyHi);
    });
    rect(ctx, 67, 15, 6, 1, PAL.oakDk); // 박힌 화살
    // 짚단 과녁
    outlinedBox(ctx, 66, 33, 24, 11, PAL.goldDk, PAL.goldHi);
    for (let i = 0; i < 4; i++) rect(ctx, 69 + i * 5, 35, 1, 8, PAL.goldMid);
    // 좌측 활 거치대
    outlinedBox(ctx, 6, 9, 18, 26, PAL.oakDk, PAL.oakLt);
    for (let i = 0; i < 3; i++) {
      rect(ctx, 9 + i * 5, 12, 1, 20, PAL.oakLt);
      rect(ctx, 11 + i * 5, 13, 1, 18, PAL.cream);
    }
    // 사로 라인
    rect(ctx, 28, 44, 34, 1, PAL.cream);
    // 전경 화살통
    outlinedBox(fctx, 28, 35, 7, 10, PAL.walnut, PAL.oakLt);
    rect(fctx, 29, 31, 1, 4, PAL.rubyHi); rect(fctx, 31, 32, 1, 3, PAL.goldHi); rect(fctx, 33, 31, 1, 4, PAL.emeraldHi);
  } else if (id === 'restroom') {
    bakeRoomBase(ctx, w, h, '#8fb3b8', '#6a8c91', '#d9d4c8', '#b8b2a5', level);
    ctx.globalAlpha = 0.28;
    for (let y = 8; y < 38; y += 6) rect(ctx, 2, y, w - 4, 1, '#ffffff');
    for (let x = 8; x < w - 2; x += 8) rect(ctx, x, 4, 1, 34, '#ffffff');
    ctx.globalAlpha = 1;
    // 거울 + 세면대
    outlinedBox(ctx, 5, 9, 13, 13, PAL.sapphireLt, '#ffffff');
    rect(ctx, 7, 11, 3, 3, '#ffffff');
    rect(ctx, 10, 26, 3, 3, PAL.stoneMid);
    outlinedBox(ctx, 4, 28, 15, 5, PAL.cream, '#ffffff');
    rect(ctx, 10, 33, 3, 12, PAL.stoneLt);
    // 칸막이 문 + 표지판
    outlinedBox(ctx, 22, 10, 22, 35, PAL.sapphireMid, PAL.sapphireHi);
    outlinedBox(ctx, 28, 14, 10, 8, PAL.cream, '#ffffff');
    rect(ctx, 30, 16, 2, 4, PAL.sapphireDk); rect(ctx, 34, 16, 2, 4, PAL.rubyMid);
    rect(ctx, 39, 28, 2, 3, PAL.goldHi);
    // 전경 문짝 하단 (발만 살짝 보이도록)
    outlinedBox(fctx, 22, 30, 22, 13, PAL.sapphireMid, PAL.sapphireHi);
  } else if (id === 'map_shop') {
    bakeRoomBase(ctx, w, h, '#6b5638', '#4a3b26', '#9c8058', '#80683f', level);
    // 벽면 대형 미궁 지도
    outlinedBox(ctx, 5, 7, 38, 20, PAL.parch, PAL.cream);
    rect(ctx, 9, 11, 11, 6, '#c9b285'); rect(ctx, 24, 13, 14, 9, '#c9b285');
    for (let i = 0; i < 6; i++) rect(ctx, 14 + i * 3, 18 + (i % 2), 2, 1, PAL.rubyDk);
    rect(ctx, 13, 20, 2, 2, PAL.rubyMid); rect(ctx, 33, 10, 2, 2, PAL.rubyMid);
    // 두루마리 통
    outlinedBox(ctx, 34, 31, 10, 14, PAL.oakDk, PAL.oakLt);
    [35, 38, 41].forEach(x => rect(ctx, x, 27, 2, 5, PAL.parch));
    // 전경 진열대 + 펼친 지도
    outlinedBox(fctx, 3, 36, 28, 9, PAL.oakMid, PAL.oakLt);
    rect(fctx, 6, 34, 9, 2, PAL.parch); rect(fctx, 18, 33, 10, 3, PAL.cream);
    rect(fctx, 21, 34, 3, 1, PAL.rubyMid);
  } else if (id === 'herb_shop') {
    bakeRoomBase(ctx, w, h, '#4f5e3c', '#37432a', '#8f7a55', '#75633f', level);
    // 천장 말린 약초 다발
    for (let x = 5; x < w - 6; x += 8) {
      rect(ctx, x + 1, 3, 1, 4, PAL.oakDk);
      outlinedBox(ctx, x, 6, 5, 7, PAL.emeraldMid, PAL.emeraldHi);
    }
    // 포션 선반
    outlinedBox(ctx, 5, 19, 38, 4, PAL.oakDk, PAL.oakLt);
    [PAL.rubyHi, PAL.emeraldHi, PAL.sapphireHi, PAL.goldHi, PAL.magicHi].forEach((c, i) => {
      rect(ctx, 8 + i * 7, 14, 4, 5, c);
      rect(ctx, 9 + i * 7, 12, 2, 2, PAL.cream);
    });
    // 절구
    outlinedBox(ctx, 32, 27, 10, 6, PAL.stoneMid, PAL.stoneLt);
    rect(ctx, 38, 23, 2, 5, PAL.oakLt);
    // 전경 카운터 + 약초 화분
    outlinedBox(fctx, 3, 35, 42, 10, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 8, 30, 8, 5, PAL.oakDk, PAL.oakLt);
    rect(fctx, 9, 26, 6, 4, PAL.emeraldHi); rect(fctx, 11, 25, 2, 2, PAL.rubyHi);
  } else if (id === 'bathhouse') {
    bakeRoomBase(ctx, w, h, '#7a8f99', '#566870', '#c9c2b0', '#aaa290', level);
    ctx.globalAlpha = 0.22;
    for (let y = 8; y < 36; y += 6) rect(ctx, 2, y, w - 4, 1, '#ffffff');
    ctx.globalAlpha = 1;
    // 벽화: 산과 노을
    outlinedBox(ctx, 28, 6, 40, 17, PAL.sapphireLt, '#ffffff');
    rect(ctx, 30, 18, 36, 4, PAL.sapphireMid);
    for (let i = 0; i < 9; i++) rect(ctx, 38 + i * 2, 17 - Math.min(i, 8 - i) * 2, 2, 2 + Math.min(i, 8 - i) * 2, PAL.sapphireDk);
    rect(ctx, 44, 9, 2, 2, '#ffffff'); rect(ctx, 58, 9, 4, 4, PAL.rubyHi);
    // 나무 대야 + 바가지
    outlinedBox(ctx, 5, 33, 10, 8, PAL.oakMid, PAL.oakLt);
    outlinedBox(ctx, 83, 36, 9, 5, PAL.oakLt, PAL.parch);
    // 전경 탕 (어깨까지 몸을 담금)
    outlinedBox(fctx, 14, 33, 68, 12, PAL.stoneMid, PAL.stoneLt);
    rect(fctx, 16, 34, 64, 5, PAL.sapphireMid);
    rect(fctx, 16, 34, 64, 1, PAL.sapphireHi);
    for (let x = 20; x < 78; x += 12) rect(fctx, x, 36, 4, 1, PAL.sapphireLt);
  } else if (id === 'weapon_shop') {
    bakeRoomBase(ctx, w, h, '#5e3f35', '#422a23', '#8a6a55', '#6e5240', level);
    // 좌측 화로
    outlinedBox(ctx, 6, 28, 22, 16, PAL.stoneDk, PAL.stoneMid);
    rect(ctx, 10, 32, 14, 7, PAL.rubyMid); rect(ctx, 12, 33, 10, 4, PAL.goldMid);
    rect(ctx, 12, 8, 10, 20, PAL.stoneDk); // 연통
    // 벽면 무기 거치대
    outlinedBox(ctx, 32, 7, 58, 22, PAL.walnut, PAL.oakLt);
    [38, 46, 54].forEach(x => {
      rect(ctx, x, 10, 2, 13, PAL.stoneLt); rect(ctx, x, 10, 1, 13, '#ffffff');
      rect(ctx, x - 2, 22, 6, 2, PAL.goldMid); rect(ctx, x, 24, 2, 4, PAL.oakDk);
    });
    rect(ctx, 66, 10, 2, 17, PAL.oakDk); outlinedBox(ctx, 61, 10, 7, 8, PAL.stoneLt, '#ffffff'); // 도끼
    rect(ctx, 80, 10, 2, 17, PAL.oakDk); rect(ctx, 79, 8, 4, 4, PAL.stoneLt); // 창
    // 전경 진열 카운터
    outlinedBox(fctx, 32, 36, 58, 9, PAL.oakMid, PAL.oakLt);
    rect(fctx, 38, 34, 11, 2, PAL.stoneLt); rect(fctx, 36, 34, 2, 2, PAL.goldMid);
    rect(fctx, 60, 34, 13, 2, PAL.stoneLt); rect(fctx, 58, 34, 2, 2, PAL.goldMid);
  } else if (id === 'armor_shop') {
    bakeRoomBase(ctx, w, h, '#4a4a5c', '#333342', '#857a6a', '#6b6255', level);
    // 갑옷 마네킹 2개
    [14, 34].forEach((mx, i) => {
      rect(ctx, mx + 5, 30, 2, 14, PAL.oakDk);
      rect(ctx, mx + 1, 43, 10, 2, PAL.oakDk);
      outlinedBox(ctx, mx, 14, 12, 16, i ? PAL.stoneLt : PAL.stoneMid, '#ffffff');
      rect(ctx, mx + 5, 16, 2, 12, i ? PAL.goldMid : PAL.rubyMid);
      outlinedBox(ctx, mx + 3, 7, 6, 7, PAL.stoneLt, '#ffffff');
      rect(ctx, mx + 4, 10, 4, 1, PAL.ink);
    });
    // 방패 벽걸이 3개
    [[56, PAL.rubyMid], [68, PAL.sapphireMid], [80, PAL.emeraldMid]].forEach(([x, c]) => {
      outlinedBox(ctx, x, 8, 10, 12, c, PAL.goldHi);
      rect(ctx, x + 4, 11, 2, 6, PAL.goldHi); rect(ctx, x + 2, 13, 6, 2, PAL.goldHi);
    });
    rect(ctx, 76, 22, 4, 4, PAL.goldHi); // 벽등
    // 전경 카운터 + 투구
    outlinedBox(fctx, 54, 36, 38, 9, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 62, 30, 10, 6, PAL.stoneMid, PAL.stoneLt);
    rect(fctx, 64, 33, 6, 1, PAL.ink);
  } else if (id === 'accessory_shop') {
    bakeRoomBase(ctx, w, h, '#4a2f52', '#331f3a', '#7a5a6e', '#634858', level);
    // 좌우 유리 진열장
    [6, 70].forEach(sx => {
      outlinedBox(ctx, sx, 11, 20, 32, PAL.sapphireDk, PAL.sapphireLt);
      for (let r = 0; r < 3; r++) {
        rect(ctx, sx + 2, 20 + r * 8, 16, 1, PAL.goldDk);
        [0, 1, 2].forEach(i => rect(ctx, sx + 4 + i * 5, 17 + r * 8, 2, 2, [PAL.rubyHi, PAL.goldHi, PAL.emeraldHi][(i + r) % 3]));
      }
    });
    // 벽면 벨벳 액자
    outlinedBox(ctx, 32, 10, 32, 14, PAL.rubyDk, PAL.goldHi);
    rect(ctx, 44, 14, 8, 6, PAL.magicHi);
    // 전경 쇼케이스
    outlinedBox(fctx, 30, 35, 36, 10, PAL.walnut, PAL.goldMid);
    rect(fctx, 32, 36, 32, 3, PAL.sapphireLt);
    rect(fctx, 38, 33, 3, 3, PAL.goldHi); rect(fctx, 47, 33, 3, 3, PAL.magicHi); rect(fctx, 56, 33, 3, 3, PAL.rubyHi);
  } else if (id === 'billiards') {
    bakeRoomBase(ctx, w, h, '#284539', '#1c3028', '#5e4030', '#4a3124', level);
    // 좌측 벽면 당구 큐대 거치대
    outlinedBox(ctx, 8, 10, 18, 22, PAL.walnut, PAL.oakLt);
    for (let i = 0; i < 4; i++) {
      rect(ctx, 11 + i * 4, 12, 2, 18, PAL.goldHi);
      rect(ctx, 11 + i * 4, 24, 2, 6, PAL.oakDk);
    }
    // 우측 점수 초크보드 & 액자
    outlinedBox(ctx, 68, 10, 20, 15, '#1d2b24', PAL.goldMid);
    rect(ctx, 71, 13, 6, 2, PAL.cream);
    rect(ctx, 71, 17, 12, 2, PAL.goldHi);
    rect(ctx, 71, 21, 9, 1, PAL.parch);
    // 천장 클래식 당구장 녹색 갓 펜던트 조명 2기
    [32, 60].forEach(lx => {
      rect(ctx, lx, 4, 2, 6, PAL.goldDk);
      outlinedBox(ctx, lx - 6, 10, 14, 5, PAL.emeraldDk, PAL.emeraldHi);
      rect(ctx, lx - 3, 15, 8, 2, PAL.goldHi);
    });
    // 중앙 클래식 에메랄드 그린 펠트 당구대 (전경 레이어에 그려 캐릭터가 테이블 뒤/옆에서 플레이!)
    rect(ctx, 19, 43, 58, 4, 'rgba(36,23,36,0.45)'); // 접지 그림자
    rect(fctx, 21, 39, 5, 8, PAL.walnut); // 다리 1
    rect(fctx, 70, 39, 5, 8, PAL.walnut); // 다리 2
    outlinedBox(fctx, 18, 32, 60, 10, PAL.oakDk, PAL.oakLt); // 목재 프레임
    rect(fctx, 21, 33, 54, 6, PAL.emeraldMid); // 펠트 면
    rect(fctx, 22, 34, 52, 4, PAL.emeraldHi);
    // 코너 포켓 4개
    rect(fctx, 20, 33, 2, 2, PAL.ink); rect(fctx, 74, 33, 2, 2, PAL.ink);
    rect(fctx, 20, 37, 2, 2, PAL.ink); rect(fctx, 74, 37, 2, 2, PAL.ink);
    // 당구공 (흰 수구 + 삼각 배열 컬러볼)
    rect(fctx, 28, 35, 2, 2, '#ffffff');
    rect(fctx, 56, 35, 2, 2, PAL.goldHi);
    rect(fctx, 59, 34, 2, 2, PAL.rubyHi);
    rect(fctx, 59, 36, 2, 2, PAL.sapphireHi);
    rect(fctx, 62, 35, 2, 2, PAL.ink);
    rect(fctx, 62, 33, 2, 2, PAL.magicHi);
  } else if (id === 'casino') {
    bakeRoomBase(ctx, w, h, '#541a2b', '#38101c', '#6e2236', '#521727', level);
    // 화려한 황금 네온 사인 ("777" 엠블럼)
    outlinedBox(ctx, 30, 7, 36, 12, PAL.ink, PAL.goldHi);
    rect(ctx, 34, 10, 6, 2, PAL.goldHi); rect(ctx, 38, 12, 2, 5, PAL.goldMid);
    rect(ctx, 45, 10, 6, 2, PAL.rubyHi); rect(ctx, 49, 12, 2, 5, PAL.rubyHi);
    rect(ctx, 56, 10, 6, 2, PAL.goldHi); rect(ctx, 60, 12, 2, 5, PAL.goldMid);
    // 우측 황금 슬롯머신 2대
    [67, 80].forEach((sx, idx) => {
      outlinedBox(ctx, sx, 20, 12, 24, idx === 0 ? PAL.rubyMid : PAL.magicMid, PAL.goldHi);
      rect(ctx, sx + 2, 24, 8, 6, PAL.cream); // 릴 창
      rect(ctx, sx + 3, 26, 2, 2, PAL.rubyMid);
      rect(ctx, sx + 6, 26, 2, 2, PAL.goldMid);
      rect(ctx, sx + 2, 32, 8, 3, PAL.goldMid); // 버튼 패널
      rect(ctx, sx + 12, 24, 2, 7, PAL.goldHi); // 레버
      rect(ctx, sx + 12, 22, 2, 2, PAL.rubyHi);
    });
    // 좌측 룰렛 휠 테이블
    outlinedBox(ctx, 7, 26, 22, 18, PAL.oakDk, PAL.goldMid);
    rect(ctx, 9, 28, 18, 9, PAL.emeraldDk);
    outlinedBox(ctx, 12, 29, 12, 7, PAL.rubyDk, PAL.goldHi);
    rect(ctx, 16, 31, 4, 3, PAL.goldHi);
    // 중앙 딜러 NPC (턱시도 + 나비넥타이)
    outlinedBox(ctx, 44, 28, 8, 7, PAL.ink, PAL.cream);
    rect(ctx, 47, 29, 2, 2, PAL.rubyHi);
    outlinedBox(ctx, 43, 20, 10, 9, PAL.skin, PAL.cream);
    rect(ctx, 43, 19, 10, 3, PAL.ink);
    rect(ctx, 45, 24, 2, 2, PAL.ink); rect(ctx, 49, 24, 2, 2, PAL.ink);
    // 전경 반원형 블랙잭/카드 테이블 + 칩 더미
    outlinedBox(fctx, 31, 34, 34, 11, PAL.walnut, PAL.goldMid);
    rect(fctx, 33, 35, 30, 6, PAL.emeraldMid);
    rect(fctx, 37, 36, 4, 4, PAL.cream); // 카드
    rect(fctx, 42, 37, 4, 3, PAL.cream);
    rect(fctx, 52, 36, 3, 4, PAL.rubyHi); // 칩 스택
    rect(fctx, 56, 37, 3, 3, PAL.sapphireHi);
    rect(fctx, 59, 36, 3, 4, PAL.goldHi);
  } else if (id === 'small_garden') {
    // 1칸 작은 정원 (48×54)
    bakeRoomBase(ctx, w, h, '#3d5c43', '#2b422f', '#8a8278', '#70685f', level);
    // 상단 나무 덩굴 아치 & 꽃송이
    rect(ctx, 6, 8, w - 12, 3, PAL.oakMid);
    rect(ctx, 8, 10, 4, 24, PAL.oakDk);
    rect(ctx, w - 12, 10, 4, 24, PAL.oakDk);
    for (let vx = 8; vx < w - 8; vx += 6) {
      rect(ctx, vx, 9, 4, 4, PAL.emeraldMid);
      rect(ctx, vx + 1, 10, 2, 2, vx % 12 === 0 ? PAL.rubyHi : PAL.goldHi);
    }
    // 좌측 작은 정원수 & 덤불
    rect(ctx, 13, 25, 4, 15, PAL.walnut);
    outlinedBox(ctx, 7, 15, 16, 12, PAL.emeraldMid, PAL.emeraldHi);
    rect(ctx, 10, 17, 2, 2, PAL.cream);
    rect(ctx, 17, 20, 2, 2, PAL.rubyHi);
    // 우측 작은 나무 벤치
    outlinedBox(ctx, 26, 29, 14, 5, PAL.oakMid, PAL.oakLt);
    outlinedBox(ctx, 25, 34, 16, 4, PAL.oakLt, PAL.parch);
    rect(ctx, 27, 38, 2, 5, PAL.oakDk);
    rect(ctx, 37, 38, 2, 5, PAL.oakDk);
    // 전경 화단 석조 테두리 & 만개한 꽃들
    outlinedBox(fctx, 6, 41, w - 12, 7, PAL.stoneMid, PAL.stoneLt);
    rect(fctx, 8, 39, w - 16, 4, PAL.emeraldDk);
    const fCols = [PAL.rubyHi, PAL.goldHi, PAL.cream, PAL.sapphireHi, PAL.magicHi];
    for (let i = 0; i < 6; i++) {
      rect(fctx, 9 + i * 5, 37 + (i % 2), 3, 3, fCols[i % fCols.length]);
    }
  } else if (id === 'campfire_lounge') {
    // 2칸 모닥불 쉼터 (96×54)
    bakeRoomBase(ctx, w, h, '#4f3930', '#382720', '#6e5a49', '#594839', level);
    // 중앙 석조 연기 후드
    outlinedBox(ctx, 35, 6, 26, 13, PAL.stoneDk, PAL.stoneMid);
    rect(ctx, 41, 4, 14, 4, PAL.stoneDk);
    // 좌측 장작 더미 선반
    outlinedBox(ctx, 8, 16, 18, 14, PAL.walnut, PAL.oakLt);
    for (let ly = 19; ly < 28; ly += 4) {
      for (let lx = 10; lx < 24; lx += 5) rect(ctx, lx, ly, 4, 3, PAL.oakMid);
    }
    // 우측 걸린 망토 & 배낭
    outlinedBox(ctx, 72, 13, 16, 17, PAL.oakDk, PAL.oakLt);
    rect(ctx, 75, 16, 5, 11, PAL.emeraldMid);
    rect(ctx, 82, 18, 4, 7, PAL.oakMid);
    // 좌우 통나무 벤치 2개
    outlinedBox(ctx, 10, 34, 22, 9, PAL.oakMid, PAL.oakLt);
    outlinedBox(ctx, 64, 34, 22, 9, PAL.oakMid, PAL.oakLt);
    // 전경 중앙 돌 모닥불 화덕 & 스튜 솥 삼각대
    rect(fctx, 36, 42, 24, 5, PAL.stoneDk);
    for (let sx = 37; sx < 58; sx += 4) rect(fctx, sx, 40, 3, 3, PAL.stoneLt);
    rect(fctx, 41, 38, 14, 3, PAL.walnut); // 장작
    rect(fctx, 43, 32, 10, 7, PAL.rubyHi); // 불꽃 외곽
    rect(fctx, 45, 34, 6, 5, PAL.goldHi);  // 불꽃 중심
    // 삼각대 & 걸린 스튜 냄비
    rect(fctx, 39, 25, 2, 16, PAL.ink);
    rect(fctx, 55, 25, 2, 16, PAL.ink);
    rect(fctx, 39, 25, 18, 2, PAL.ink);
    outlinedBox(fctx, 43, 28, 10, 6, PAL.stoneDk, PAL.stoneMid);
    rect(fctx, 45, 27, 6, 2, '#f29f41');
  } else if (id === 'bard_stage') {
    // 2칸 바드의 공연장 (96×54)
    bakeRoomBase(ctx, w, h, '#521d30', '#381220', '#875b39', '#6e472b', level);
    // 붉은 벨벳 무대 커튼 (상단 밸런스 + 좌우 드레이프)
    rect(ctx, 6, 6, w - 12, 6, PAL.rubyDk);
    for (let cx = 8; cx < w - 10; cx += 8) rect(ctx, cx, 11, 6, 2, PAL.goldHi);
    outlinedBox(ctx, 7, 10, 14, 26, PAL.rubyMid, PAL.rubyHi);
    outlinedBox(ctx, w - 21, 10, 14, 26, PAL.rubyMid, PAL.rubyHi);
    rect(ctx, 16, 24, 5, 2, PAL.goldHi);
    rect(ctx, w - 21, 24, 5, 2, PAL.goldHi);
    // 목재 무대 단상
    outlinedBox(ctx, 20, 32, 56, 7, PAL.oakMid, PAL.oakLt);
    // 황금 하프 (좌측 무대)
    rect(ctx, 25, 18, 2, 14, PAL.goldHi);
    rect(ctx, 25, 18, 8, 2, PAL.goldHi);
    rect(ctx, 31, 20, 2, 12, PAL.goldMid);
    for (let hx = 27; hx <= 30; hx++) rect(ctx, hx, 20, 1, 11, PAL.cream);
    // 상주 바드 NPC (깃털 모자 + 에메랄드 의상 + 류트)
    outlinedBox(ctx, 44, 23, 8, 9, PAL.emeraldMid, PAL.emeraldHi);
    outlinedBox(ctx, 43, 15, 10, 8, PAL.skin, PAL.cream);
    rect(ctx, 42, 13, 12, 3, PAL.emeraldDk); // 모자
    rect(ctx, 52, 10, 3, 4, PAL.rubyHi);      // 모자 깃털
    rect(ctx, 45, 19, 2, 2, PAL.ink); rect(ctx, 49, 19, 2, 2, PAL.ink);
    outlinedBox(ctx, 49, 25, 8, 5, PAL.oakLt, PAL.goldHi); // 류트
    // 우측 악보대
    rect(ctx, 65, 23, 2, 9, PAL.oakDk);
    outlinedBox(ctx, 62, 19, 8, 5, PAL.cream, '#ffffff');
    // 전경 무대 풋라이트 & 객석 촛불 테이블
    for (let lx = 24; lx <= 70; lx += 15) rect(fctx, lx, 37, 3, 2, PAL.goldHi);
    outlinedBox(fctx, 12, 40, 20, 7, PAL.walnut, PAL.oakLt);
    outlinedBox(fctx, 64, 40, 20, 7, PAL.walnut, PAL.oakLt);
    rect(fctx, 21, 37, 2, 3, PAL.cream); rect(fctx, 73, 37, 2, 3, PAL.cream);
  } else if (id === 'magic_library') {
    // 2칸 마법 도서관 (96×54)
    bakeRoomBase(ctx, w, h, '#2c274a', '#1d1933', '#5c4338', '#47332a', level);
    // 좌우 대형 고대 책장 2기
    const spineCols = [PAL.rubyMid, PAL.sapphireMid, PAL.emeraldMid, PAL.goldMid, PAL.magicMid, PAL.parch];
    [8, 62].forEach(bx => {
      outlinedBox(ctx, bx, 8, 26, 28, PAL.walnut, PAL.oakLt);
      for (let row = 0; row < 3; row++) {
        rect(ctx, bx + 2, 16 + row * 8, 22, 2, PAL.oakDk);
        for (let i = 0; i < 7; i++) {
          rect(ctx, bx + 2 + i * 3, 11 + row * 8, 2, 5, spineCols[(i + row * 3 + bx) % spineCols.length]);
        }
      }
    });
    // 책장 사다리
    rect(ctx, 28, 10, 2, 27, PAL.oakLt);
    rect(ctx, 33, 10, 2, 27, PAL.oakLt);
    for (let ry = 14; ry < 35; ry += 5) rect(ctx, 28, ry, 7, 1, PAL.oakLt);
    // 중앙 아치형 마법 스테인드글라스 창문
    outlinedBox(ctx, 39, 9, 18, 20, '#1e193d', PAL.magicHi);
    rect(ctx, 47, 11, 2, 16, PAL.goldHi);
    rect(ctx, 41, 17, 14, 2, PAL.goldHi);
    rect(ctx, 45, 15, 6, 6, PAL.sapphireHi);
    // 전경 오크 열람 테이블 + 펼쳐진 마도서 + 수정구
    outlinedBox(fctx, 26, 36, 44, 10, PAL.oakDk, PAL.oakLt);
    outlinedBox(fctx, 32, 33, 12, 5, PAL.cream, '#ffffff'); // 펼쳐진 마도서
    rect(fctx, 37, 33, 2, 5, PAL.oakMid);
    outlinedBox(fctx, 52, 31, 8, 7, PAL.magicMid, PAL.magicHi); // 수정구
    rect(fctx, 54, 37, 4, 2, PAL.goldMid);
  } else if (id === 'alchemy_workshop') {
    // 2칸 연금술 공방 (96×54)
    bakeRoomBase(ctx, w, h, '#3b4238', '#282e26', '#6e6863', '#59534f', level);
    // 벽면 연금진 차트 & 약초 건조대
    outlinedBox(ctx, 10, 9, 20, 15, PAL.parch, PAL.cream);
    rect(ctx, 16, 13, 8, 7, PAL.rubyDk);
    rect(ctx, 18, 15, 4, 3, PAL.goldMid);
    // 우측 시약 병 선반
    outlinedBox(ctx, 54, 9, 34, 19, PAL.oakDk, PAL.oakLt);
    const rCols = [PAL.emeraldHi, PAL.magicHi, PAL.rubyHi, PAL.goldHi, PAL.sapphireHi];
    for (let row = 0; row < 2; row++) {
      rect(ctx, 56, 17 + row * 8, 30, 2, PAL.walnut);
      for (let i = 0; i < 6; i++) rect(ctx, 57 + i * 5, 12 + row * 8, 3, 5, rCols[(i + row * 2) % rCols.length]);
    }
    // 중앙 좌측 대형 에메랄드 연금 가마솥 + 구리 증류관
    rect(ctx, 27, 40, 16, 4, PAL.rubyHi); // 화로 불씨
    rect(ctx, 30, 41, 10, 2, PAL.goldHi);
    outlinedBox(ctx, 24, 28, 22, 13, PAL.stoneDk, PAL.stoneMid);
    rect(ctx, 26, 28, 18, 4, PAL.emeraldHi); // 끓는 녹색 용액
    rect(ctx, 44, 22, 10, 2, PAL.goldMid);   // 구리 코일 파이프
    rect(ctx, 52, 22, 2, 12, PAL.goldMid);
    // 전경 연금 작업대 (황동 천칭 저울 + 플라스크)
    outlinedBox(fctx, 50, 35, 36, 10, PAL.oakMid, PAL.oakLt);
    rect(fctx, 64, 28, 2, 7, PAL.goldHi); // 천칭 기둥
    rect(fctx, 59, 29, 12, 2, PAL.goldHi);
    rect(fctx, 59, 32, 3, 2, PAL.goldMid); rect(fctx, 68, 32, 3, 2, PAL.goldMid);
    outlinedBox(fctx, 75, 29, 6, 7, PAL.emeraldMid, PAL.emeraldHi);
  } else if (id === 'potion_lab') {
    // 2칸 물약 연구소 (96×54)
    bakeRoomBase(ctx, w, h, '#2f4152', '#202d3a', '#8c949e', '#717982', level);
    // 좌측 대형 포션 진열 캐비닛 (HP/MP/엘릭서)
    outlinedBox(ctx, 8, 9, 28, 25, PAL.stoneMid, PAL.cream);
    for (let row = 0; row < 3; row++) {
      rect(ctx, 10, 16 + row * 7, 24, 1, PAL.stoneDk);
      const rowCol = row === 0 ? PAL.rubyHi : row === 1 ? PAL.sapphireHi : PAL.goldHi;
      for (let i = 0; i < 5; i++) {
        rect(ctx, 11 + i * 4, 12 + row * 7, 3, 4, rowCol);
        rect(ctx, 12 + i * 4, 11 + row * 7, 1, 1, PAL.cream);
      }
    }
    // 중앙~우측 유리 증류 장치 (루비 플라스크 -> 코일 -> 사파이어 수기)
    outlinedBox(ctx, 42, 10, 44, 22, '#1d2b38', PAL.sapphireLt || PAL.sapphireHi);
    outlinedBox(ctx, 47, 21, 9, 9, PAL.rubyMid, PAL.rubyHi);
    rect(ctx, 49, 30, 5, 2, PAL.sapphireHi); // 파란 알코올 램프 불꽃
    rect(ctx, 51, 14, 2, 7, PAL.cream);      // 유리관
    rect(ctx, 51, 14, 22, 2, PAL.cream);
    rect(ctx, 71, 14, 2, 7, PAL.cream);
    outlinedBox(ctx, 68, 21, 9, 9, PAL.sapphireMid, PAL.sapphireHi);
    // 전경 연구 실험대 & 시험관 랙
    outlinedBox(fctx, 20, 35, 62, 10, PAL.stoneMid, PAL.cream);
    const tubeCols = [PAL.rubyHi, PAL.goldHi, PAL.emeraldHi, PAL.sapphireHi, PAL.magicHi];
    outlinedBox(fctx, 28, 31, 22, 5, PAL.oakMid, PAL.oakLt);
    for (let i = 0; i < 5; i++) rect(fctx, 30 + i * 4, 28, 2, 6, tubeCols[i]);
    outlinedBox(fctx, 60, 29, 7, 7, PAL.magicMid, PAL.magicHi);
  } else if (id === 'blacksmith') {
    // 2칸 대장간 (96×54)
    bakeRoomBase(ctx, w, h, '#452c26', '#2e1c18', '#595252', '#453f3f', level);
    // 좌측 대형 벽돌 용광로 & 이글거리는 석탄 화덕
    outlinedBox(ctx, 8, 8, 26, 32, PAL.stoneDk, PAL.stoneMid);
    rect(ctx, 15, 4, 12, 6, PAL.stoneDk); // 굴뚝
    outlinedBox(ctx, 12, 22, 18, 12, '#24110f', PAL.rubyMid);
    rect(ctx, 14, 27, 14, 6, PAL.rubyHi);
    rect(ctx, 16, 29, 10, 4, PAL.goldHi);
    // 벽면 망치·집게·도검 거치대
    outlinedBox(ctx, 40, 10, 28, 17, PAL.walnut, PAL.oakLt);
    rect(ctx, 44, 13, 3, 11, PAL.stoneLt); rect(ctx, 42, 13, 7, 3, PAL.stoneDk); // 망치
    rect(ctx, 53, 12, 2, 13, PAL.stoneLt); rect(ctx, 50, 21, 8, 2, PAL.goldMid); // 장검
    rect(ctx, 61, 13, 2, 11, PAL.stoneLt); rect(ctx, 59, 14, 6, 4, PAL.stoneMid); // 도끼
    // 우측 담금질 물통 & 주괴 더미
    outlinedBox(ctx, 73, 25, 14, 16, PAL.oakMid, PAL.oakLt);
    rect(ctx, 75, 26, 10, 4, PAL.sapphireHi);
    rect(ctx, 74, 32, 12, 2, PAL.stoneDk);
    // 전경 중앙 대형 철제 모루 + 달궈진 검날
    outlinedBox(fctx, 42, 37, 16, 9, PAL.oakDk, PAL.oakMid); // 나무 받침
    outlinedBox(fctx, 39, 32, 22, 6, PAL.stoneDk, PAL.stoneLt); // 철 모루
    rect(fctx, 36, 33, 5, 3, PAL.stoneMid); // 모루 뿔
    rect(fctx, 44, 30, 12, 2, PAL.goldHi);  // 달궈진 쇠
  } else if (id === 'stable') {
    // 2칸 마굿간 (96×54)
    bakeRoomBase(ctx, w, h, '#6b4b32', '#4d3421', '#a88a54', '#8c7040', level);
    // 상단 행운의 편자 & 가죽 안장 선반
    rect(ctx, 46, 9, 4, 4, PAL.goldHi);
    outlinedBox(ctx, 71, 11, 17, 11, PAL.oakDk, PAL.oakLt);
    rect(ctx, 74, 13, 10, 7, PAL.walnut); // 가죽 안장
    // 우측 건초 더미 2단
    outlinedBox(ctx, 70, 29, 18, 12, PAL.goldMid, PAL.goldHi);
    rect(ctx, 72, 34, 14, 2, PAL.goldDk);
    outlinedBox(ctx, 74, 21, 12, 9, PAL.goldMid, PAL.goldHi);
    // 말 축사 2칸 & 고개 내민 도트 말 2마리 (갈색마 + 백마)
    [10, 39].forEach((sx, idx) => {
      outlinedBox(ctx, sx, 16, 25, 25, PAL.walnut, PAL.oakMid);
      rect(ctx, sx + 2, 18, 21, 13, '#2b1b14'); // 어두운 축사 내부
      const horseCol = idx === 0 ? '#9c5a33' : PAL.cream;
      const maneCol = idx === 0 ? PAL.ink : PAL.stoneLt;
      // 말 목 & 머리
      rect(ctx, sx + 8, 22, 8, 10, horseCol);
      outlinedBox(ctx, sx + 7, 18, 11, 7, horseCol, idx === 0 ? '#bd7346' : '#ffffff');
      rect(ctx, sx + 8, 16, 2, 3, horseCol); rect(ctx, sx + 14, 16, 2, 3, horseCol); // 귀
      rect(ctx, sx + 6, 18, 2, 8, maneCol); // 갈기
      rect(ctx, sx + 14, 20, 2, 2, PAL.ink); // 눈
    });
    // 전경 마굿간 반문(Half-door) 목책 & 물양동이
    outlinedBox(fctx, 9, 32, 27, 13, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 38, 32, 27, 13, PAL.oakMid, PAL.oakLt);
    rect(fctx, 11, 38, 23, 2, PAL.oakDk);
    rect(fctx, 40, 38, 23, 2, PAL.oakDk);
    outlinedBox(fctx, 68, 37, 8, 8, PAL.oakDk, PAL.sapphireHi); // 물통
  } else if (id === 'hero_memorial') {
    // 2칸 용사의 무덤(추모관) (96×54)
    bakeRoomBase(ctx, w, h, '#35384a', '#242636', '#9ea4b0', '#828894', level);
    // 좌우 아치형 스테인드글라스 창문
    [12, 74].forEach(wx => {
      outlinedBox(ctx, wx, 10, 10, 18, PAL.sapphireDk, PAL.sapphireHi);
      rect(ctx, wx + 4, 12, 2, 14, PAL.goldHi);
      rect(ctx, wx + 2, 17, 6, 2, PAL.goldHi);
    });
    // 중앙 대리석 기둥 & 선대 용사의 석관 + 수직 대검·문장 방패 기념비
    outlinedBox(ctx, 27, 8, 6, 30, PAL.stoneLt, PAL.cream);
    outlinedBox(ctx, 63, 8, 6, 30, PAL.stoneLt, PAL.cream);
    outlinedBox(ctx, 35, 29, 26, 11, PAL.stoneMid, PAL.cream); // 대리석 석관 단상
    rect(ctx, 38, 33, 20, 4, PAL.goldMid); // 금빛 명판
    // 기념비 뒤 빛나는 대검 & 방패
    rect(ctx, 47, 11, 2, 18, PAL.cream);
    rect(ctx, 43, 15, 10, 2, PAL.goldHi);
    outlinedBox(ctx, 44, 18, 8, 9, PAL.sapphireMid, PAL.goldHi);
    rect(ctx, 47, 20, 2, 5, PAL.goldHi);
    // 양옆 추모 촛대
    [18, 76].forEach(cx => {
      rect(ctx, cx, 30, 2, 10, PAL.goldDk);
      rect(ctx, cx - 2, 29, 6, 2, PAL.goldMid);
      rect(ctx, cx, 26, 2, 3, PAL.cream);
      rect(ctx, cx, 24, 2, 2, PAL.goldHi);
    });
    // 전경 대리석 헌화 난간 & 추모 꽃다발
    outlinedBox(fctx, 22, 39, 52, 7, PAL.stoneLt, PAL.cream);
    rect(fctx, 28, 36, 7, 4, PAL.emeraldMid);
    rect(fctx, 29, 35, 2, 2, PAL.cream); rect(fctx, 32, 36, 2, 2, PAL.sapphireHi);
    rect(fctx, 61, 36, 7, 4, PAL.emeraldMid);
    rect(fctx, 62, 35, 2, 2, PAL.cream); rect(fctx, 65, 36, 2, 2, PAL.goldHi);
  } else if (id === 'bounty_board') {
    // 1칸 현상금 게시판 (48×54)
    bakeRoomBase(ctx, w, h, '#5c4333', '#402e22', '#8a6b4f', '#70563e', level);
    // 대형 목재 수배 게시판 + 빨간 왁스 봉인 전단지들
    outlinedBox(ctx, 6, 9, w - 12, 26, PAL.walnut, PAL.oakLt);
    rect(ctx, 8, 11, w - 16, 22, PAL.oakMid);
    const posters = [[10, 13, 9, 10], [21, 12, 9, 11], [31, 14, 8, 9], [12, 24, 10, 8], [24, 24, 11, 8]];
    posters.forEach(([px0, py0, pw0, ph0], idx) => {
      rect(ctx, px0, py0, pw0, ph0, idx % 2 === 0 ? PAL.parch : PAL.cream);
      rect(ctx, px0 + 3, py0, 2, 2, PAL.rubyHi); // 붉은 핀/봉인
      rect(ctx, px0 + 2, py0 + 3, pw0 - 4, 3, PAL.ink); // 몬스터 실루엣
      rect(ctx, px0 + 2, py0 + 7, pw0 - 4, 1, PAL.goldDk); // 현상금 줄
    });
    // 하단 안내 선반 & 촛불
    outlinedBox(ctx, 9, 37, w - 18, 7, PAL.oakDk, PAL.oakLt);
    rect(ctx, 13, 34, 2, 3, PAL.cream); rect(ctx, 13, 32, 2, 2, PAL.goldHi);
    rect(ctx, 24, 35, 10, 3, PAL.parch);
  } else if (id === 'fortune_tent') {
    // 1칸 점술가 천막 (48×54)
    bakeRoomBase(ctx, w, h, '#2c1940', '#1d102b', '#4d2659', '#391b42', level);
    // 보라색 천막 커튼 & 황금 초승달·별 장식
    rect(ctx, 6, 6, w - 12, 7, PAL.magicMid);
    for (let sx = 8; sx < w - 10; sx += 7) rect(ctx, sx, 12, 4, 2, PAL.goldHi);
    outlinedBox(ctx, 6, 11, 8, 25, '#471f66', PAL.magicHi);
    outlinedBox(ctx, w - 14, 11, 8, 25, '#471f66', PAL.magicHi);
    rect(ctx, 21, 14, 6, 5, PAL.goldHi); // 초승달
    rect(ctx, 23, 15, 4, 3, '#2c1940');
    // 점술가 실루엣 (후드 로브)
    outlinedBox(ctx, 19, 21, 10, 12, '#3d1c59', PAL.magicHi);
    rect(ctx, 21, 24, 6, 5, PAL.ink);
    rect(ctx, 22, 26, 1, 1, PAL.goldHi); rect(ctx, 25, 26, 1, 1, PAL.goldHi);
    // 전경 벨벳 테이블 & 빛나는 수정구·타로 카드
    outlinedBox(fctx, 9, 34, w - 18, 12, PAL.rubyDk, PAL.goldMid);
    outlinedBox(fctx, 19, 27, 10, 9, PAL.sapphireMid, PAL.sapphireHi); // 수정구
    rect(fctx, 22, 29, 3, 2, '#ffffff');
    rect(fctx, 12, 35, 4, 3, PAL.cream); // 타로 카드
    rect(fctx, 32, 35, 4, 3, PAL.cream);
  } else if (id === 'skewer_stall') {
    // 1칸 꼬치 노점 (48×54)
    bakeRoomBase(ctx, w, h, '#594235', '#3d2c23', '#8c7a6b', '#736356', level);
    // 줄무늬 천막 차양 (빨강+크림)
    for (let ax = 6; ax < w - 6; ax += 6) {
      rect(ctx, ax, 8, 3, 8, PAL.rubyMid);
      rect(ctx, ax + 3, 8, 3, 8, PAL.cream);
    }
    rect(ctx, 6, 16, w - 12, 2, PAL.ink);
    // 상단 메뉴 팻말 & 상주 요리사 NPC
    outlinedBox(ctx, 14, 19, 20, 6, PAL.walnut, PAL.goldHi);
    rect(ctx, 17, 21, 14, 2, PAL.parch);
    outlinedBox(ctx, 19, 26, 10, 8, PAL.cream, '#ffffff'); // 앞치마
    rect(ctx, 20, 23, 8, 4, PAL.skin);
    // 전경 나무 포장마차 & 숯불 꼬치 그릴
    outlinedBox(fctx, 7, 33, w - 14, 13, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 10, 31, 20, 5, PAL.stoneDk, PAL.rubyHi); // 숯불 그릴
    for (let kx = 12; kx <= 26; kx += 4) {
      rect(fctx, kx, 29, 2, 5, PAL.goldHi); // 꼬치
      rect(fctx, kx, 30, 2, 3, PAL.rubyMid);
    }
    rect(fctx, 32, 31, 5, 4, PAL.goldMid); // 소스 통
  } else if (id === 'locker_room') {
    // 1칸 물품 보관소 (48×54)
    bakeRoomBase(ctx, w, h, '#4a5259', '#333a40', '#877968', '#6e6253', level);
    // 3×3 정돈된 철제/목재 보관함(라커)
    outlinedBox(ctx, 7, 9, w - 14, 31, PAL.walnut, PAL.oakLt);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 3; col++) {
        const lx = 9 + col * 10;
        const ly = 11 + row * 9;
        outlinedBox(ctx, lx, ly, 9, 8, (row + col) % 2 ? PAL.oakMid : PAL.stoneMid, PAL.parch);
        rect(ctx, lx + 2, ly + 2, 5, 2, PAL.goldHi); // 번호판
        rect(ctx, lx + 6, ly + 5, 2, 2, PAL.ink);    // 열쇠구멍
      }
    }
    // 하단 짐 놓는 벤치
    outlinedBox(ctx, 10, 41, w - 20, 5, PAL.oakLt, PAL.parch);
  } else if (id === 'luxury_inn') {
    // 2칸 고급 여관 스위트룸 (96×54)
    bakeRoomBase(ctx, w, h, '#692434', '#4a1723', '#a67b4d', '#8c643c', level);
    // 중앙 황금 샹들리에 & 아치형 발코니 창문
    rect(ctx, 47, 5, 2, 6, PAL.goldHi);
    outlinedBox(ctx, 39, 10, 18, 5, PAL.goldMid, PAL.goldHi);
    rect(ctx, 40, 9, 2, 2, PAL.cream); rect(ctx, 47, 9, 2, 2, PAL.cream); rect(ctx, 54, 9, 2, 2, PAL.cream);
    outlinedBox(ctx, 68, 10, 18, 16, PAL.sapphireDk, PAL.goldHi);
    rect(ctx, 67, 10, 4, 17, PAL.rubyMid); rect(ctx, 83, 10, 4, 17, PAL.rubyMid);
    // 좌측 왕실 4주식 캐노피 침대 (황금 기둥 + 벨벳 커튼)
    outlinedBox(ctx, 9, 13, 38, 5, PAL.rubyDk, PAL.goldHi); // 캐노피 천장
    rect(ctx, 10, 18, 3, 25, PAL.goldMid); rect(ctx, 43, 18, 3, 25, PAL.goldMid);
    rect(ctx, 13, 18, 4, 18, PAL.rubyMid); rect(ctx, 39, 18, 4, 18, PAL.rubyMid);
    outlinedBox(ctx, 12, 27, 32, 16, PAL.oakDk, PAL.goldHi);
    rect(ctx, 15, 29, 8, 5, PAL.cream); // 푹신한 베개
    rect(ctx, 24, 29, 8, 5, PAL.cream);
    // 우측 벽난로 + 안락 소파
    outlinedBox(ctx, 62, 28, 24, 15, PAL.stoneLt, PAL.cream);
    rect(ctx, 68, 34, 12, 8, PAL.ink);
    rect(ctx, 70, 37, 8, 5, PAL.rubyHi); rect(ctx, 72, 39, 4, 3, PAL.goldHi);
    // 전경 고급 이불 + 붉은 황금 테두리 카펫
    outlinedBox(fctx, 15, 33, 27, 11, PAL.rubyMid, PAL.goldHi);
    rect(fctx, 15, 33, 5, 11, PAL.cream);
    rect(fctx, 47, 41, 14, 5, PAL.rubyDk);
    rect(fctx, 49, 42, 10, 3, PAL.goldMid);
  } else if (id === 'guild_bank') {
    // 2칸 길드 은행 (96×54)
    bakeRoomBase(ctx, w, h, '#2c423a', '#1e2e28', '#c4bcad', '#a8a091', level);
    // 좌측 대형 원형 강철 금고 문 (Vault Door)
    outlinedBox(ctx, 9, 11, 24, 26, PAL.stoneDk, PAL.stoneLt);
    outlinedBox(ctx, 13, 15, 16, 18, PAL.stoneMid, PAL.cream);
    rect(ctx, 19, 18, 4, 12, PAL.goldHi); // 금고 휠 십자
    rect(ctx, 15, 22, 12, 4, PAL.goldHi);
    // 벽면 황금 천칭 문장 & 금괴 보관함
    outlinedBox(ctx, 40, 9, 20, 12, PAL.oakDk, PAL.goldHi);
    rect(ctx, 49, 11, 2, 7, PAL.goldHi);
    rect(ctx, 44, 13, 12, 2, PAL.goldHi);
    outlinedBox(ctx, 67, 11, 21, 18, PAL.stoneDk, PAL.goldMid);
    for (let gy = 14; gy <= 23; gy += 4) {
      for (let gx = 70; gx <= 81; gx += 6) rect(ctx, gx, gy, 5, 3, PAL.goldHi);
    }
    // 상주 은행원 NPC (정장 + 안경)
    outlinedBox(ctx, 46, 27, 9, 8, PAL.ink, PAL.cream);
    outlinedBox(ctx, 45, 19, 11, 8, PAL.skin, PAL.cream);
    rect(ctx, 45, 18, 11, 3, PAL.walnut);
    rect(ctx, 47, 23, 3, 2, PAL.sapphireHi); rect(ctx, 51, 23, 3, 2, PAL.sapphireHi);
    // 전경 황금 창살 대리석 카운터 & 금화 더미
    outlinedBox(fctx, 35, 34, 54, 11, PAL.oakDk, PAL.goldHi);
    for (let bx = 39; bx <= 84; bx += 6) rect(fctx, bx, 27, 2, 8, PAL.goldMid); // 창살
    rect(fctx, 37, 26, 50, 2, PAL.goldHi);
    rect(fctx, 62, 32, 7, 3, PAL.goldHi); // 쌓인 금화
  } else if (id === 'hot_spring') {
    // 2칸 천연 지하 온천 (96×54)
    bakeRoomBase(ctx, w, h, '#384a45', '#263330', '#706b66', '#595550', level);
    // 자연석 바위 배경 + 대나무 울타리 + 종이 등불 2개
    for (let bx = 8; bx < w - 8; bx += 5) rect(ctx, bx, 10, 3, 18, bx % 10 === 0 ? PAL.emeraldMid : PAL.emeraldDk);
    rect(ctx, 8, 14, w - 16, 2, PAL.oakLt);
    rect(ctx, 8, 22, w - 16, 2, PAL.oakLt);
    [18, 74].forEach(lx => {
      outlinedBox(ctx, lx, 11, 7, 10, PAL.cream, PAL.goldHi);
      rect(ctx, lx + 2, 14, 3, 4, PAL.rubyHi);
    });
    // 대나무 약수통(시시오도시) & 온천수 폭포
    outlinedBox(ctx, 38, 18, 20, 14, PAL.stoneMid, PAL.stoneLt);
    rect(ctx, 43, 21, 10, 3, PAL.emeraldHi); // 대나무 관
    rect(ctx, 47, 24, 3, 10, '#8ff0ff');     // 쏟아지는 온천수
    // 좌측 나무 물통 & 수건
    outlinedBox(ctx, 11, 31, 9, 7, PAL.oakLt, PAL.cream);
    rect(ctx, 12, 29, 6, 3, PAL.cream);
    // 전경 자연석 욕조 테두리 & 반투명 비취색 온천수
    outlinedBox(fctx, 16, 34, 68, 12, PAL.stoneDk, PAL.stoneLt);
    fctx.fillStyle = 'rgba(72, 209, 204, 0.72)';
    fctx.fillRect(19, 35, 62, 8);
    rect(fctx, 24, 37, 14, 2, 'rgba(255,255,255,0.65)');
    rect(fctx, 56, 39, 16, 2, 'rgba(255,255,255,0.65)');
  } else if (id === 'restaurant') {
    // 2칸 음식점 (96×54)
    bakeRoomBase(ctx, w, h, '#784e34', '#573723', '#a6825b', '#8c6c49', level);
    // 좌측 벽돌 피자/스테이크 화덕
    outlinedBox(ctx, 8, 12, 24, 28, PAL.rubyDk, PAL.stoneLt);
    rect(ctx, 14, 6, 12, 7, PAL.stoneDk); // 굴뚝
    outlinedBox(ctx, 12, 24, 16, 10, '#24110f', PAL.stoneMid);
    rect(ctx, 14, 28, 12, 5, PAL.rubyHi); rect(ctx, 16, 30, 8, 3, PAL.goldHi);
    // 상단 프라이팬·소시지 걸이 & 칠판 메뉴판
    rect(ctx, 36, 10, 50, 2, PAL.ink);
    [40, 48, 56].forEach(px0 => {
      rect(ctx, px0, 12, 2, 5, PAL.stoneMid);
      rect(ctx, px0 - 2, 16, 6, 4, PAL.stoneDk); // 팬
    });
    outlinedBox(ctx, 64, 12, 24, 13, '#1f2e24', PAL.oakLt);
    rect(ctx, 67, 15, 16, 2, PAL.cream); rect(ctx, 67, 19, 12, 2, PAL.goldHi);
    // 상주 셰프 NPC (하얀 요리사 모자)
    outlinedBox(ctx, 38, 25, 9, 9, PAL.cream, '#ffffff');
    outlinedBox(ctx, 38, 18, 9, 7, PAL.skin, PAL.cream);
    outlinedBox(ctx, 37, 12, 11, 7, '#ffffff', PAL.cream); // 셰프 모자
    // 전경 체크무늬 식탁 2개 + 김 나는 스테이크·스튜 접시
    [34, 63].forEach(tx => {
      outlinedBox(fctx, tx, 35, 24, 10, PAL.oakDk, PAL.oakLt);
      rect(fctx, tx + 2, 35, 20, 4, PAL.rubyMid); // 식탁보
      rect(fctx, tx + 5, 35, 4, 4, PAL.cream); rect(fctx, tx + 13, 35, 4, 4, PAL.cream);
      rect(fctx, tx + 6, 32, 10, 3, PAL.cream); // 접시
      rect(fctx, tx + 8, 31, 6, 2, PAL.oakMid); // 스테이크
    });
  } else if (id === 'appraisal_shop') {
    // 2칸 전리품 감정소 (96×54)
    bakeRoomBase(ctx, w, h, '#3a3452', '#262238', '#7d6854', '#635141', level);
    // 벽면 미확인 유물 진열장 (검·왕관·보석·석판)
    outlinedBox(ctx, 8, 9, 34, 21, PAL.walnut, PAL.goldMid);
    rect(ctx, 10, 19, 30, 2, PAL.oakDk);
    rect(ctx, 13, 12, 5, 6, PAL.goldHi);     // 황금 성배
    rect(ctx, 22, 13, 7, 5, PAL.magicHi);    // 고대 보석
    rect(ctx, 33, 12, 5, 6, PAL.sapphireHi); // 사파이어 유물
    rect(ctx, 14, 22, 10, 5, PAL.stoneLt);   // 고대 석판
    rect(ctx, 29, 22, 8, 5, PAL.rubyHi);     // 붉은 반지함
    // 우측 감정 서적 & 대형 돋보기 표식
    outlinedBox(ctx, 64, 9, 24, 18, PAL.oakDk, PAL.oakLt);
    outlinedBox(ctx, 70, 12, 11, 10, PAL.sapphireDk, PAL.goldHi);
    rect(ctx, 79, 20, 4, 5, PAL.goldMid);
    // 상주 감정사 NPC (단안경)
    outlinedBox(ctx, 46, 26, 9, 8, PAL.sapphireDk, PAL.goldHi);
    outlinedBox(ctx, 45, 18, 11, 8, PAL.skin, PAL.cream);
    rect(ctx, 45, 17, 11, 3, PAL.stoneLt);
    rect(ctx, 51, 22, 3, 2, PAL.goldHi); // 황금 단안경
    // 전경 감정 벨벳 데스크 & 빛나는 미확인 보물상자 + 돋보기
    outlinedBox(fctx, 16, 35, 66, 10, PAL.walnut, PAL.goldMid);
    rect(fctx, 20, 35, 58, 3, PAL.emeraldDk);
    outlinedBox(fctx, 24, 29, 14, 8, PAL.oakMid, PAL.goldHi); // 보물상자
    outlinedBox(fctx, 54, 30, 8, 6, PAL.magicMid, PAL.magicHi); // 빛나는 유물
  } else if (id === 'monster_butcher') {
    // 2칸 마물 소재점 (96×54)
    bakeRoomBase(ctx, w, h, '#593430', '#3d221f', '#8c8077', '#736860', level);
    // 천장 갈고리에 걸린 거대 드래곤 고기 & 햄
    rect(ctx, 8, 10, 54, 2, PAL.stoneDk);
    [14, 28, 44].forEach((mx, idx) => {
      rect(ctx, mx + 3, 12, 2, 4, PAL.stoneLt);
      outlinedBox(ctx, mx, 15, 9, 12, idx === 1 ? PAL.rubyDk : PAL.rubyMid, PAL.cream);
      rect(ctx, mx + 3, 20, 3, 3, PAL.cream); // 뼈 단면
    });
    // 우측 마물 소재 진열대 (슬라임 병 + 미노타우로스 뿔)
    outlinedBox(ctx, 64, 10, 24, 20, PAL.oakDk, PAL.oakLt);
    rect(ctx, 67, 13, 6, 7, PAL.sapphireHi); // 슬라임 젤리병
    rect(ctx, 76, 13, 6, 7, PAL.emeraldHi);  // 독액 병
    rect(ctx, 68, 23, 16, 4, PAL.cream);     // 거대 몬스터 뿔
    // 전경 두꺼운 정육 도마 + 식칼 + 손질된 고기
    outlinedBox(fctx, 12, 34, 34, 11, PAL.oakMid, PAL.parch);
    rect(fctx, 18, 32, 12, 4, PAL.rubyHi); // 손질 스테이크
    rect(fctx, 34, 28, 6, 6, PAL.stoneLt); // 정육 식칼
    rect(fctx, 35, 34, 2, 3, PAL.walnut);
    outlinedBox(fctx, 52, 35, 34, 10, PAL.oakDk, PAL.oakLt);
    rect(fctx, 56, 33, 8, 3, PAL.rubyMid); rect(fctx, 68, 33, 8, 3, PAL.goldHi);
  } else if (id === 'healing_chapel') {
    // 2칸 치유 성당 (96×54)
    bakeRoomBase(ctx, w, h, '#444a5e', '#2e3342', '#d4cfc5', '#b8b2a6', level);
    // 중앙 대형 아치형 성당 스테인드글라스 (황금 십자 광채)
    outlinedBox(ctx, 36, 8, 24, 22, PAL.sapphireDk, PAL.goldHi);
    rect(ctx, 46, 10, 4, 18, PAL.goldHi);
    rect(ctx, 40, 15, 16, 4, PAL.goldHi);
    // 좌우 성화 기둥 & 촛대
    [14, 74].forEach(cx => {
      outlinedBox(ctx, cx, 10, 8, 28, PAL.stoneLt, PAL.cream);
      rect(ctx, cx + 3, 28, 2, 6, PAL.cream);
      rect(ctx, cx + 3, 26, 2, 2, PAL.goldHi);
    });
    // 상주 성직자 NPC (순백 성직복)
    outlinedBox(ctx, 44, 28, 8, 8, PAL.cream, PAL.goldHi);
    outlinedBox(ctx, 43, 20, 10, 8, PAL.skin, PAL.cream);
    rect(ctx, 43, 19, 10, 3, PAL.goldMid);
    // 전경 대리석 제단 & 양옆 원목 기도 의자
    outlinedBox(fctx, 30, 35, 36, 10, PAL.stoneLt, PAL.cream);
    rect(fctx, 43, 35, 10, 10, PAL.sapphireMid); // 제단 보
    rect(fctx, 47, 37, 2, 6, PAL.goldHi);
    outlinedBox(fctx, 10, 39, 16, 7, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 70, 39, 16, 7, PAL.oakMid, PAL.oakLt);
  } else if (id === 'brewery') {
    // 2칸 지하 양조장 (96×54)
    bakeRoomBase(ctx, w, h, '#4f3328', '#362119', '#6e5c52', '#574840', level);
    // 대형 오크 숙성 통 3기 (2단 적재)
    [[10, 24], [32, 24], [21, 10]].forEach(([bx, by]) => {
      outlinedBox(ctx, bx, by, 18, 15, PAL.oakMid, PAL.oakLt);
      rect(ctx, bx + 1, by + 4, 16, 2, PAL.stoneDk);
      rect(ctx, bx + 1, by + 10, 16, 2, PAL.stoneDk);
      rect(ctx, bx + 8, by + 7, 3, 3, PAL.goldMid); // 마개/꼭지
    });
    // 우측 대형 구리 양조 증류 탱크 & 파이프
    outlinedBox(ctx, 60, 11, 24, 28, PAL.goldDk, PAL.goldHi);
    rect(ctx, 64, 15, 16, 12, PAL.goldMid);
    rect(ctx, 50, 18, 11, 2, PAL.goldMid); // 연결 구리관
    // 전경 시음 카운터 & 숙성 와인병·거품 맥주잔
    outlinedBox(fctx, 14, 36, 68, 9, PAL.walnut, PAL.oakLt);
    [22, 30, 38].forEach(wx => {
      rect(fctx, wx, 31, 4, 5, PAL.emeraldMid);
      rect(fctx, wx + 1, 29, 2, 2, PAL.rubyHi);
    });
    [56, 66].forEach(mx => {
      rect(fctx, mx, 32, 5, 4, PAL.goldMid);
      rect(fctx, mx, 31, 5, 2, PAL.cream);
    });
  } else if (id === 'grand_hall') {
    bakeRoomBase(ctx, w, h, '#6e3b2c', '#4d281e', '#a8784a', '#8a603a', level);
    // 길드 휘장 태피스트리 3장
    [16, 66, 116].forEach(tx => {
      outlinedBox(ctx, tx, 6, 12, 22, PAL.rubyMid, PAL.goldHi);
      rect(ctx, tx + 4, 11, 4, 7, PAL.goldHi);
      rect(ctx, tx + 2, 26, 8, 2, PAL.goldMid);
    });
    // 샹들리에 2기
    [42, 102].forEach(cx => {
      rect(ctx, cx - 1, 3, 2, 6, PAL.goldDk);
      outlinedBox(ctx, cx - 10, 9, 20, 5, PAL.goldMid, PAL.goldHi);
      [cx - 9, cx - 1, cx + 7].forEach(x => rect(ctx, x, 7, 2, 2, PAL.cream));
    });
    // 전경 긴 연회 테이블 + 요리
    outlinedBox(fctx, 10, 35, 124, 10, PAL.walnut, PAL.oakLt);
    rect(fctx, 12, 36, 120, 2, PAL.cream);
    for (let x = 18; x < 130; x += 16) {
      outlinedBox(fctx, x, 31, 8, 5, PAL.goldMid, PAL.goldHi);
      rect(fctx, x + 2, 29, 4, 2, (x / 16 | 0) % 2 ? PAL.rubyHi : PAL.emeraldHi);
    }
    outlinedBox(fctx, 65, 28, 14, 7, PAL.oakLt, PAL.goldHi); // 통구이
    rect(fctx, 63, 31, 18, 1, PAL.stoneLt);
  } else if (id === 'arena') {
    bakeRoomBase(ctx, w, h, '#4f3b32', '#3a2a23', '#cfa972', '#b38d59', level);
    // 콜로세움 석조 아치 관중석 & 붉은 챔피언 깃발
    for (let i = 0; i < 3; i++) {
      rect(ctx, 6, 11 + i * 5, w - 12, 4, i % 2 ? PAL.stoneMid : PAL.stoneDk);
    }
    // 작은 관중 실루엣 도트
    const crowdCols = [PAL.rubyHi, PAL.sapphireHi, PAL.goldHi, PAL.emeraldHi, PAL.parch];
    for (let cx = 14; cx < w - 14; cx += 9) {
      rect(ctx, cx, 12 + (cx % 2) * 5, 3, 3, crowdCols[(cx / 9 | 0) % crowdCols.length]);
    }
    [24, 72, 120].forEach(px => {
      outlinedBox(ctx, px - 4, 7, 8, 23, PAL.stoneLt, PAL.cream);
      outlinedBox(ctx, px - 3, 12, 6, 12, PAL.rubyMid, PAL.goldHi);
    });
    // 양옆 대형 화톳불 받침 (18, 122)
    [14, 124].forEach(fx => {
      outlinedBox(ctx, fx, 24, 8, 16, PAL.stoneDk, PAL.stoneLt);
      outlinedBox(ctx, fx - 2, 21, 12, 4, PAL.goldDk, PAL.goldHi);
      rect(ctx, fx + 1, 15, 6, 6, PAL.rubyHi);
      rect(ctx, fx + 2, 17, 4, 4, PAL.goldHi);
    });
    // 모래 경기장 중앙 결투 원형 라인 & 꽂힌 검·방패
    rect(ctx, 42, 45, 60, 4, '#a67f4c');
    rect(ctx, 48, 46, 48, 2, PAL.cream);
    rect(ctx, 71, 32, 2, 13, PAL.stoneLt); // 중앙 꽂힌 대검
    rect(ctx, 68, 35, 8, 2, PAL.goldMid);
    // 전경 투기장 철창 & 목책 울타리
    rect(fctx, 6, 37, w - 12, 2, PAL.goldDk);
    rect(fctx, 6, 43, w - 12, 2, PAL.oakMid);
    for (let px = 10; px < w - 10; px += 10) rect(fctx, px, 36, 2, 12, PAL.stoneDk);
  } else if (id === 'royal_lounge') {
    // 3칸 황실 귀빈 라운지 (144×54)
    bakeRoomBase(ctx, w, h, '#4d182b', '#330e1c', '#8c283e', '#6e1d2f', level);
    // 대형 황금 샹들리에 2기
    [40, 104].forEach(cx => {
      rect(ctx, cx - 1, 5, 2, 5, PAL.goldHi);
      outlinedBox(ctx, cx - 12, 9, 24, 6, PAL.goldMid, PAL.goldHi);
      rect(ctx, cx - 10, 8, 2, 2, PAL.cream); rect(ctx, cx - 1, 8, 2, 2, PAL.cream); rect(ctx, cx + 8, 8, 2, 2, PAL.cream);
    });
    // 중앙 황실 왕관 태피스트리 & 대리석 기둥 2기
    outlinedBox(ctx, 52, 8, 8, 32, PAL.stoneLt, PAL.cream);
    outlinedBox(ctx, 84, 8, 8, 32, PAL.stoneLt, PAL.cream);
    outlinedBox(ctx, 62, 10, 20, 24, PAL.sapphireDk, PAL.goldHi);
    rect(ctx, 66, 16, 12, 7, PAL.goldHi); // 왕관 문장
    rect(ctx, 68, 14, 2, 3, PAL.goldHi); rect(ctx, 71, 13, 2, 4, PAL.goldHi); rect(ctx, 74, 14, 2, 3, PAL.goldHi);
    // 좌우 벨벳 VIP 소파
    [10, 102].forEach(sx => {
      outlinedBox(ctx, sx, 25, 32, 14, PAL.rubyMid, PAL.goldHi);
      rect(ctx, sx + 3, 30, 26, 7, PAL.rubyHi);
    });
    // 전경 황금 샴페인 분수 & 귀빈 다과 테이블
    outlinedBox(fctx, 54, 34, 36, 12, PAL.walnut, PAL.goldHi);
    outlinedBox(fctx, 66, 25, 12, 10, PAL.goldMid, PAL.goldHi); // 샴페인 타워
    rect(fctx, 69, 22, 6, 4, PAL.cream);
    outlinedBox(fctx, 14, 37, 24, 9, PAL.oakDk, PAL.goldMid);
    outlinedBox(fctx, 106, 37, 24, 9, PAL.oakDk, PAL.goldMid);
    rect(fctx, 22, 34, 5, 3, PAL.goldHi); rect(fctx, 114, 34, 5, 3, PAL.goldHi);
  } else if (id === 'fitness_gym') {
    bakeRoomBase(ctx, w, h, '#5a4436', '#3d2c22', '#8a6a4a', '#6e5238', level);
    // 샌드백 2개 + 바벨 거치대 + 아령
    [14, 30].forEach(x => { rect(ctx, x + 3, 3, 2, 8, PAL.stoneDk); outlinedBox(ctx, x, 10, 8, 22, PAL.rubyDk || '#7a2a2a', PAL.rubyMid); });
    outlinedBox(ctx, 52, 24, 4, 20, PAL.stoneDk, PAL.stoneMid); outlinedBox(ctx, 82, 24, 4, 20, PAL.stoneDk, PAL.stoneMid);
    rect(ctx, 48, 26, 42, 2, PAL.stoneLt);
    outlinedBox(ctx, 50, 22, 4, 9, PAL.ink, PAL.stoneMid); outlinedBox(ctx, 84, 22, 4, 9, PAL.ink, PAL.stoneMid);
    [[60, 41], [70, 41]].forEach(([x, y]) => { rect(ctx, x, y, 7, 2, PAL.stoneMid); rect(ctx, x - 1, y - 1, 2, 4, PAL.ink); rect(ctx, x + 6, y - 1, 2, 4, PAL.ink); });
  } else if (id === 'monster_meat_shop') {
    bakeRoomBase(ctx, w, h, '#6b4a35', '#4a3122', '#9c724d', '#825c3c', level);
    // 갈고리에 걸린 고기 + 도마 카운터
    rect(ctx, 8, 6, 80, 2, PAL.stoneDk);
    [14, 28, 42, 56, 70].forEach((x, i) => { rect(ctx, x + 3, 8, 1, 4, PAL.stoneLt); outlinedBox(ctx, x, 12, 8, 12 + (i % 2) * 3, i % 2 ? '#c2584f' : '#a8433d', '#e8857a'); rect(ctx, x + 2, 14, 3, 2, PAL.cream); });
    outlinedBox(fctx, 16, 34, 64, 11, PAL.oakMid, PAL.oakLt);
    outlinedBox(fctx, 30, 30, 14, 4, PAL.stoneLt, PAL.cream); rect(fctx, 46, 29, 8, 2, PAL.stoneLt);
  } else if (id === 'pawnshop') {
    bakeRoomBase(ctx, w, h, '#4a3a2e', '#33271f', '#7a5a40', '#5e4530', level);
    // 잡동사니 선반 + 철창 카운터 + 금화
    outlinedBox(ctx, 8, 8, 34, 26, PAL.walnut, PAL.oakLt);
    [[11, 11, PAL.goldMid], [20, 12, PAL.stoneLt], [30, 11, PAL.rubyMid], [12, 22, PAL.sapphireMid], [22, 23, PAL.emeraldMid], [32, 22, PAL.goldHi]].forEach(([x, y, c]) => outlinedBox(ctx, x, y, 7, 7, c, PAL.cream));
    outlinedBox(fctx, 50, 32, 40, 13, PAL.oakDk, PAL.oakLt);
    for (let x = 52; x < 88; x += 5) rect(ctx, x, 14, 1, 18, PAL.stoneMid);
    rect(ctx, 50, 13, 40, 2, PAL.stoneMid);
    rect(fctx, 62, 30, 6, 2, PAL.goldHi); rect(fctx, 70, 30, 4, 2, PAL.goldHi);
  } else if (id === 'magic_training') {
    bakeRoomBase(ctx, w, h, '#2f2c4f', '#1f1d38', '#4f578c', '#3d4470', level);
    // 마법진 바닥 + 떠 있는 표적 + 결계 기둥
    outlinedBox(ctx, 24, 42, 48, 4, PAL.magicMid, PAL.magicHi || '#b28bff');
    [[60, 12], [76, 20]].forEach(([x, y]) => { outlinedBox(ctx, x, y, 12, 12, PAL.cream, PAL.parch); rect(ctx, x + 4, y + 4, 4, 4, PAL.rubyMid); });
    [8, 88].forEach(x => outlinedBox(ctx, x, 12, 5, 32, PAL.stoneMid, PAL.sapphireHi));
    rect(ctx, 30, 18, 3, 3, '#99b8ff'); rect(ctx, 40, 24, 2, 2, '#d89eff');
  } else if (id === 'massage_parlor') {
    bakeRoomBase(ctx, w, h, '#7a5a44', '#54402f', '#a07a52', '#835f3e', level);
    // 병풍 + 안마 침대 2개 + 수건 + 아로마 향
    outlinedBox(ctx, 40, 8, 16, 26, PAL.parch, PAL.cream); rect(ctx, 47, 8, 2, 26, PAL.oakLt);
    [8, 60].forEach(x => { outlinedBox(ctx, x, 32, 28, 6, PAL.cream, '#ffffff'); rect(ctx, x + 2, 38, 2, 6, PAL.oakDk); rect(ctx, x + 24, 38, 2, 6, PAL.oakDk); rect(ctx, x + 2, 30, 7, 3, PAL.emeraldHi || '#7ed68e'); });
    rect(ctx, 46, 38, 4, 6, PAL.goldMid); rect(ctx, 47, 33, 1, 4, 'rgba(255,255,255,0.5)');
  } else if (id === 'sauna') {
    bakeRoomBase(ctx, w, h, '#8a5a3a', '#5e3c26', '#a8714a', '#8a5539', level);
    // 나무 벤치 계단 + 달군 돌 화로 + 물바가지
    for (let x = 6; x < 90; x += 6) rect(ctx, x, 6, 1, 30, '#6e4529');
    outlinedBox(ctx, 6, 26, 56, 5, PAL.oakLt, PAL.cream); outlinedBox(ctx, 6, 35, 56, 5, PAL.oakLt, PAL.cream);
    outlinedBox(ctx, 70, 30, 20, 15, PAL.stoneDk, PAL.stoneMid);
    [[72, 27], [78, 26], [84, 27]].forEach(([x, y]) => outlinedBox(ctx, x, y, 6, 4, PAL.stoneMid, '#ff9666'));
    rect(ctx, 76, 12, 2, 8, 'rgba(255,255,255,0.35)'); rect(ctx, 82, 9, 2, 10, 'rgba(255,255,255,0.3)');
  } else if (id === 'messenger_lounge') {
    bakeRoomBase(ctx, w, h, '#6b4a35', '#4a3122', '#9c724d', '#825c3c', level);
    // 편지함 벽 + 비둘기 횃대 + 긴 의자 + 지도
    outlinedBox(ctx, 8, 8, 30, 22, PAL.walnut, PAL.oakLt);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) { rect(ctx, 11 + c * 7, 11 + r * 6, 5, 4, '#2c1a18'); if ((r + c) % 2) rect(ctx, 12 + c * 7, 12 + r * 6, 3, 2, PAL.parch); }
    rect(ctx, 50, 12, 30, 2, PAL.oakDk);
    [54, 64, 74].forEach(x => { outlinedBox(ctx, x, 7, 6, 5, '#e8e0d0', '#ffffff'); rect(ctx, x + 5, 8, 2, 1, PAL.goldMid); });
    outlinedBox(ctx, 46, 34, 44, 5, PAL.oakMid, PAL.oakLt); rect(ctx, 48, 39, 2, 5, PAL.oakDk); rect(ctx, 86, 39, 2, 5, PAL.oakDk);
  } else {
    bakeRoomBase(ctx, w, h, '#5c4033', '#3d2a22', '#8a6a4a', '#6e5238', level);
    // 아직 그림이 없는 시설: 시설 이모지를 벽에 크게 걸어 둠 (assets/art_src 그림이 들어오면 자동으로 대체)
    const def = typeof FAC_MAP !== 'undefined' && FAC_MAP[id];
    if (def && def.icon) {
      const n = Math.max(1, Math.round(w / 48)), size = Math.min(22, h - 30);
      ctx.save();
      ctx.font = `${size}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      for (let i = 0; i < Math.min(n, 3); i++) {
        const cx = n === 1 ? w / 2 : w * (i + 0.5) / Math.min(n, 3);
        ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillText(def.icon, cx + 1, 21);
        ctx.fillStyle = '#fff'; ctx.fillText(def.icon, cx, 20);
      }
      ctx.restore();
    }
  }
}

function bakeTransit(ctx, fctx, w, h, id) {
  if (id === 'wooden_stairs') {
    // 배경 없는 계단 (시설·빈 방 위에 겹쳐 그림) — 왼쪽 아래에서 오른쪽 위 천장 구멍으로
    const steps = 10;
    for (let i = 0; i < steps; i++) {
      const sx = 2 + i * 4, sy = 46 - (i + 1) * 5;
      rect(ctx, sx + 2, sy + 5, 10, 46 - sy - 5, 'rgba(36,23,36,0.35)'); // 계단 아래 그림자
      outlinedBox(ctx, sx, sy, 12, 6, PAL.oakMid, PAL.oakLt);
    }
    // 측판 + 난간
    for (let i = 0; i < 11; i++) rect(ctx, 4 + i * 4, 46 - i * 5, 4, 3, PAL.oakDk);
    for (let i = 0; i < 10; i += 3) rect(ctx, 6 + i * 4, 30 - i * 5, 2, 12, PAL.oakDk);
    for (let i = 0; i < 10; i++) rect(ctx, 6 + i * 4, 30 - i * 5, 5, 2, PAL.oakLt);
  } else if (id === 'pulley_elevator') {
    rect(ctx, 0, 0, w, h, '#1f1822');
    rect(ctx, 0, 0, 2, h, PAL.ink); rect(ctx, w - 2, 0, 2, h, PAL.ink);
    rect(ctx, 7, 0, 3, h, PAL.stoneMid); rect(ctx, 38, 0, 3, h, PAL.stoneMid);
    rect(ctx, 7, 0, 1, h, PAL.stoneLt); rect(ctx, 38, 0, 1, h, PAL.stoneLt);
    rect(ctx, 23, 0, 2, h, PAL.stoneDk);
    outlinedBox(ctx, 17, 2, 14, 6, PAL.goldDk, PAL.goldHi);
    rect(ctx, 0, h - 9, w, 9, '#3d3540'); rect(ctx, 0, h - 9, w, 2, PAL.stoneLt);
    // 전경: 황동 접이식 철창문
    rect(fctx, 4, 12, 40, 2, PAL.goldDk);
    for (let x = 6; x < 44; x += 6) rect(fctx, x, 14, 1, 31, 'rgba(184,120,29,0.7)');
  } else if (id === 'magic_teleporter') {
    bakeRoomBase(ctx, w, h, '#2c304f', '#1d2038', '#4f578c', '#3d4470', 1);
    [5, 39].forEach(x => {
      outlinedBox(ctx, x, 14, 5, 27, PAL.stoneDk, PAL.stoneLt);
      rect(ctx, x + 1, 19, 3, 2, PAL.magicHi); rect(ctx, x + 1, 29, 3, 2, PAL.magicHi);
    });
    outlinedBox(ctx, 9, 40, 30, 5, PAL.magicDk, PAL.magicHi);
    rect(ctx, 13, 41, 22, 2, PAL.magicMid);
  }
}

function bakeDecoration(ctx, w, h, id, zone) {
  const pz = zone.palette;
  bakeRoomBase(ctx, w, h, pz.wall, shade(pz.wall, -0.25), pz.trim, shade(pz.trim, -0.25), 1);
  if (id === 'potted_fern') {
    outlinedBox(ctx, 17, 34, 14, 11, PAL.rubyMid, PAL.rubyHi);
    rect(ctx, 16, 33, 16, 3, PAL.rubyDk);
    [[12, 22], [18, 16], [24, 12], [30, 18], [34, 24], [22, 22]].forEach(([x, y]) => outlinedBox(ctx, x, y, 6, 12, PAL.emeraldMid, PAL.emeraldHi));
  } else if (id === 'torch_sconce') {
    outlinedBox(ctx, 20, 22, 8, 4, PAL.stoneMid, PAL.stoneLt);
    rect(ctx, 23, 16, 2, 7, PAL.oakDk);
    outlinedBox(ctx, 21, 12, 6, 5, PAL.goldDk, PAL.goldMid);
    rect(ctx, 6, 38, 36, 2, 'rgba(255,196,110,0.25)');
  } else if (id === 'knight_armor') {
    rect(ctx, 14, 41, 20, 4, PAL.stoneDk);
    outlinedBox(ctx, 17, 18, 14, 16, PAL.stoneLt, '#ffffff');
    rect(ctx, 23, 20, 2, 12, PAL.rubyMid);
    outlinedBox(ctx, 19, 9, 10, 10, PAL.stoneLt, '#ffffff');
    rect(ctx, 21, 13, 6, 2, PAL.ink);
    rect(ctx, 23, 5, 2, 5, PAL.rubyHi);
    rect(ctx, 19, 34, 4, 8, PAL.stoneMid); rect(ctx, 25, 34, 4, 8, PAL.stoneMid);
    rect(ctx, 35, 8, 2, 34, PAL.oakDk); rect(ctx, 33, 6, 6, 4, PAL.stoneLt);
  } else if (id === 'fountain') {
    outlinedBox(ctx, 8, 35, 32, 10, PAL.stoneMid, PAL.stoneLt);
    rect(ctx, 10, 36, 28, 3, PAL.sapphireMid);
    outlinedBox(ctx, 21, 20, 6, 15, PAL.stoneMid, PAL.stoneLt);
    outlinedBox(ctx, 15, 18, 18, 4, PAL.stoneMid, PAL.stoneLt);
  } else if (id === 'mana_crystal_obelisk') {
    outlinedBox(ctx, 13, 39, 22, 6, PAL.stoneDk, PAL.stoneLt);
    outlinedBox(ctx, 18, 12, 12, 28, PAL.magicMid, PAL.magicHi);
    rect(ctx, 20, 8, 8, 5, PAL.magicHi);
    rect(ctx, 22, 5, 4, 4, PAL.cream);
    rect(ctx, 21, 16, 2, 18, PAL.cream);
    rect(ctx, 26, 20, 2, 10, PAL.magicDk);
  } else if (id === 'hero_statue') {
    outlinedBox(ctx, 10, 36, 28, 9, PAL.stoneMid, PAL.stoneLt);
    rect(ctx, 14, 38, 20, 2, PAL.goldMid);
    outlinedBox(ctx, 18, 16, 12, 20, PAL.stoneLt, '#ffffff');
    outlinedBox(ctx, 20, 8, 8, 8, PAL.stoneLt, '#ffffff');
    rect(ctx, 31, 4, 2, 22, PAL.stoneLt); rect(ctx, 29, 20, 6, 2, PAL.goldMid);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + ((1 << 24) + (f(r) << 16) + (f(g) << 8) + f(b)).toString(16).slice(1);
}

const bakeCache = new Map();
function newCanvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

/* 그림 파일 (data/art.js · tools/pixelizer.html 로 만든 PNG) — 불러오면 캐시를 비워 다시 그림 */
const ART = GAME_DATA.art || { facilities: {}, decorations: {} };
const artImgs = new Map();
function artImage(src) {
  if (!src) return null;
  let im = artImgs.get(src);
  if (!im) {
    im = new Image();
    im.onload = () => { bakeCache.clear(); if (typeof staticDirty !== 'undefined') staticDirty = true; };
    im.onerror = () => { im.failed = true; console.warn('그림 파일을 불러오지 못했어요 (코드 그림으로 대체):', src); };
    im.src = src;
    artImgs.set(src, im);
  }
  return im.complete && im.naturalWidth && !im.failed ? im : null;
}
const facArt = id => (ART.facilities || {})[id] || null;
const hasFacArt = id => { const a = facArt(id); return !!(a && artImage(a.bg)); };
// 시작할 때 미리 불러오기 시작
Object.values(ART.facilities || {}).forEach(a => { artImage(a.bg); artImage(a.fg); });
Object.values(ART.decorations || {}).forEach(src => artImage(src));
// 배경 그림: 하늘 먼 풍경(sky) · 구역별 암반 블록(rock) · 구역별 빈 방(empty)
artImage(ART.sky);
Object.values(ART.rock || {}).forEach(src => artImage(src));
Object.values(ART.empty || {}).forEach(src => artImage(src));
Object.values(ART.ground || {}).forEach(v => [].concat(v).forEach(src => artImage(src)));
Object.values(ART.characters || {}).forEach(src => artImage(src));
const rockArt = zoneId => artImage((ART.rock || {})[zoneId]);
const emptyArt = zoneId => artImage((ART.empty || {})[zoneId]);
// 하늘 먼 풍경: 낮 그림 + 밤용으로 어둡게 칠한 그림 (투명 부분은 그대로)
let skyBackdropCache = null;
function skyBackdrop() {
  const im = artImage(ART.sky);
  if (!im) return null;
  if (skyBackdropCache && skyBackdropCache.im === im) return skyBackdropCache;
  const w = im.naturalWidth, h = im.naturalHeight;
  const day = newCanvas(w, h), night = newCanvas(w, h);
  day.getContext('2d').drawImage(im, 0, 0);
  const n = night.getContext('2d');
  n.drawImage(im, 0, 0);
  n.globalCompositeOperation = 'source-atop';
  n.fillStyle = 'rgba(18,16,48,0.72)'; n.fillRect(0, 0, w, h);
  skyBackdropCache = { im, day, night, w, h };
  return skyBackdropCache;
}
const skipFacAnim = id => { const a = facArt(id); return !!(a && !a.keepAnim && artImage(a.bg)); };
const hasDecArt = id => !!artImage((ART.decorations || {})[id]);
function drawArt(ctx, im, w, h) { ctx.imageSmoothingEnabled = false; ctx.drawImage(im, 0, 0, w, h); }

function getBaked(defId, level) {
  const key = 'f:' + defId + '@' + level;
  if (bakeCache.has(key)) return bakeCache.get(key);
  const def = FAC_MAP[defId];
  const w = def.width * TILE_W, h = TILE_H;
  const bg = newCanvas(w, h), fg = newCanvas(w, h);
  const ctx = bg.getContext('2d'), fctx = fg.getContext('2d');
  const art = facArt(defId), bim = art && artImage(art.bg);
  if (bim) {
    drawArt(ctx, bim, w, h);
    const fim = artImage(art.fg);
    if (fim) drawArt(fctx, fim, w, h);
  } else if (def.category === 'transit') bakeTransit(ctx, fctx, w, h, defId);
  else bakeRoom(ctx, fctx, w, h, defId, level);
  const out = { bg, fg };
  bakeCache.set(key, out);
  return out;
}
function getBakedDecor(defId, zone) {
  const key = 'd:' + defId + '@' + zone.id;
  if (bakeCache.has(key)) return bakeCache.get(key);
  const bg = newCanvas(TILE_W, TILE_H);
  const dim = artImage((ART.decorations || {})[defId]);
  if (dim) {
    const c = bg.getContext('2d');
    c.drawImage(getBakedEmpty(zone).bg, 0, 0);
    drawArt(c, dim, TILE_W, TILE_H);
    const out = { bg, fg: null };
    bakeCache.set(key, out);
    return out;
  }
  bakeDecoration(bg.getContext('2d'), TILE_W, TILE_H, defId, zone);
  const out = { bg, fg: null };
  bakeCache.set(key, out);
  return out;
}
function getBakedEmpty(zone) {
  const key = 'e:' + zone.id;
  if (bakeCache.has(key)) return bakeCache.get(key);
  const c = newCanvas(TILE_W, TILE_H);
  const ctx = c.getContext('2d');
  const pz = zone.palette;
  const eim = emptyArt(zone.id);
  if (eim) { drawArt(ctx, eim, TILE_W, TILE_H); const out = { bg: c, fg: null }; bakeCache.set(key, out); return out; }
  rect(ctx, 0, 0, TILE_W, TILE_H, shade(pz.wall, -0.45));
  rect(ctx, 0, 3, TILE_W, TILE_H - 12, shade(pz.wall, -0.3));
  ctx.globalAlpha = 0.25;
  for (let y = 11; y < TILE_H - 14; y += 8) rect(ctx, 0, y, TILE_W, 1, shade(pz.wall, -0.6));
  ctx.globalAlpha = 1;
  rect(ctx, 0, TILE_H - 9, TILE_W, 9, shade(pz.trim, -0.45));
  rect(ctx, 0, TILE_H - 9, TILE_W, 1, shade(pz.trim, -0.15));
  rect(ctx, 0, 0, TILE_W, 3, PAL.ink);
  // 나무 지지대
  rect(ctx, 0, 3, 3, TILE_H - 12, shade(pz.trim, -0.35));
  const out = { bg: c, fg: null };
  bakeCache.set(key, out);
  return out;
}

// 시설별 애니메이션 오버레이 (원본 코드 보존)
function drawFacilityAnim(ctx, p, def, px, py) {
    if (p.defId === 'tavern') {
      // 선술집 맥주 거품 반짝임
      if (Math.floor(animTime * 3) % 2 === 0) rect(ctx, px + 17, py + 30, 2, 1, '#ffffff');
      const fl = Math.floor(animTime * 6) % 2;
      rect(ctx, px + 36 + fl * 20, py + 30, 2, 1, PAL.cream);
    } else if (p.defId === 'magic_teleporter') {
      const r = 6 + Math.floor(animTime * 6) % 6;
      ctx.strokeStyle = 'rgba(216,158,255,0.75)';
      ctx.lineWidth = 1;
      ctx.strokeRect(px + 24 - r * 1.5, py + 41 - r * 0.4, r * 3, r * 0.8);
      const gy = py + 38 - ((animTime * 14) % 24);
      rect(ctx, px + 16 + Math.round(Math.sin(animTime * 3) * 3), Math.round(gy), 2, 2, PAL.magicHi);
      rect(ctx, px + 30 + Math.round(Math.cos(animTime * 3) * 3), Math.round(gy + 8), 2, 2, PAL.cream);
    } else if (p.defId === 'bathhouse' || p.defId === 'hot_spring') {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < def.width; i++) {
        const sy = py + 28 - ((animTime * 10 + i * 7) % 14);
        ctx.fillRect(px + 20 + i * 38, Math.round(sy), 3, 2);
      }
    } else if (p.defId === 'casino') {
      // 카지노 777 네온 & 슬롯머신 릴 점멸
      const blink = Math.floor(animTime * 5) % 2 === 0;
      rect(ctx, px + 31, py + 8, 2, 2, blink ? PAL.goldHi : PAL.rubyHi);
      rect(ctx, px + 63, py + 8, 2, 2, blink ? PAL.rubyHi : PAL.goldHi);
      rect(ctx, px + 70, py + 26, 2, 2, blink ? PAL.rubyHi : PAL.emeraldHi);
      rect(ctx, px + 83, py + 26, 2, 2, blink ? PAL.goldHi : PAL.sapphireHi);
    } else if (p.defId === 'arena') {
      // 투기장 양옆 화톳불 불꽃 흔들림
      const fl = Math.floor(animTime * 9) % 3;
      [16, 126].forEach(fx => {
        rect(ctx, px + fx, py + 13 - fl, 4, 3, PAL.goldHi);
        rect(ctx, px + fx + 1, py + 11 - (fl % 2), 2, 2, PAL.cream);
      });
    } else if (p.defId === 'billiards') {
      // 당구장 펜던트 조명 아래 공 반짝임
      if (Math.floor(animTime * 3) % 2 === 0) {
        rect(ctx, px + 29, py + 35, 1, 1, PAL.goldHi);
        rect(ctx, px + 57, py + 34, 1, 1, PAL.cream);
      }
    } else if (p.defId === 'campfire_lounge') {
      // 모닥불 불꽃 일렁임 & 스튜 김
      const fl = Math.floor(animTime * 9) % 3;
      rect(ctx, px + 45, py + 31 - fl, 6, 3, PAL.goldHi);
      rect(ctx, px + 47, py + 29 - (fl % 2), 2, 2, PAL.cream);
      const steamY = py + 25 - ((animTime * 8) % 8);
      rect(ctx, px + 47 + Math.sin(animTime * 4) * 2, Math.round(steamY), 2, 2, 'rgba(255,245,214,0.55)');
    } else if (p.defId === 'bard_stage') {
      // 공연장 떠다니는 음표 도트
      const ny = py + 20 - ((animTime * 11) % 12);
      const nx = px + 54 + Math.sin(animTime * 4) * 5;
      rect(ctx, Math.round(nx), Math.round(ny), 2, 3, PAL.goldHi);
      rect(ctx, Math.round(nx) + 1, Math.round(ny), 2, 1, PAL.goldHi);
      const ny2 = py + 22 - (((animTime + 0.6) * 10) % 12);
      rect(ctx, Math.round(px + 36 + Math.cos(animTime * 3) * 4), Math.round(ny2), 2, 2, PAL.sapphireHi);
    } else if (p.defId === 'magic_library') {
      // 공중에 떠서 일렁이는 마도서
      const by = py + 22 + Math.round(Math.sin(animTime * 3.5) * 2);
      rect(ctx, px + 45, by, 6, 4, PAL.magicHi);
      rect(ctx, px + 46, by + 1, 4, 2, PAL.cream);
    } else if (p.defId === 'alchemy_workshop') {
      // 연금술 가마솥 에메랄드 거품
      const bub = (animTime * 12) % 10;
      rect(ctx, px + 31 + (Math.floor(animTime * 4) % 7), Math.round(py + 28 - bub), 2, 2, PAL.emeraldHi);
      rect(ctx, px + 36, Math.round(py + 29 - ((bub + 5) % 10)), 2, 2, PAL.cream);
    } else if (p.defId === 'potion_lab') {
      // 물약 연구소 증류관 거품 & 반짝임
      const pb = Math.floor(animTime * 6) % 2;
      rect(ctx, px + 50, py + 23 - pb * 2, 2, 2, PAL.cream);
      rect(ctx, px + 71, py + 23 - (1 - pb) * 2, 2, 2, PAL.cream);
    } else if (p.defId === 'blacksmith') {
      // 대장간 용광로 불꽃 & 모루 불티
      const fl = Math.floor(animTime * 10) % 3;
      rect(ctx, px + 16, py + 25 - fl, 10, 3, PAL.goldHi);
      if (fl === 0) {
        rect(ctx, px + 46 + (Math.floor(animTime * 7) % 6), py + 26, 2, 2, PAL.goldHi);
        rect(ctx, px + 52, py + 24, 1, 1, PAL.rubyHi);
      }
    } else if (p.defId === 'stable') {
      // 마굿간 말 고개 끄덕임 효과
      if (Math.floor(animTime * 2) % 2 === 0) {
        rect(ctx, px + 24, py + 20, 2, 1, PAL.cream);
        rect(ctx, px + 53, py + 20, 2, 1, PAL.goldHi);
      }
    } else if (p.defId === 'hero_memorial') {
      // 추모관 촛불 일렁임 & 푸른 영혼 반딧불이
      const fl = Math.floor(animTime * 7) % 2;
      rect(ctx, px + 18, py + 23 - fl, 2, 2, PAL.goldHi);
      rect(ctx, px + 76, py + 23 - (1 - fl), 2, 2, PAL.goldHi);
      const fx = px + 48 + Math.sin(animTime * 2.2) * 14;
      const fy = py + 18 + Math.cos(animTime * 2.8) * 6;
      rect(ctx, Math.round(fx), Math.round(fy), 2, 2, PAL.sapphireHi);
    } else if (p.defId === 'small_garden') {
      // 작은 정원 화단 위를 날아다니는 나비
      const bx = px + 24 + Math.sin(animTime * 3.2) * 12;
      const by = py + 28 + Math.cos(animTime * 5.0) * 5;
      const wing = Math.floor(animTime * 12) % 2;
      rect(ctx, Math.round(bx), Math.round(by), 2 + wing, 2, PAL.goldHi);
    } else if (p.defId === 'hot_spring') {
      // 천연 온천 김 & 대나무 약수 물방울
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (let i = 0; i < 3; i++) {
        const sy = py + 31 - ((animTime * 11 + i * 5) % 14);
        ctx.fillRect(px + 24 + i * 22 + Math.round(Math.sin(animTime * 3 + i) * 2), Math.round(sy), 3, 2);
      }
      if (Math.floor(animTime * 8) % 2 === 0) rect(ctx, px + 47, py + 33, 3, 2, '#ffffff');
    } else if (p.defId === 'restaurant') {
      // 화덕 불꽃 & 스테이크 접시 김
      const fl = Math.floor(animTime * 9) % 2;
      rect(ctx, px + 16, py + 27 - fl, 8, 3, PAL.goldHi);
      const sy = py + 30 - ((animTime * 9) % 8);
      rect(ctx, px + 44, Math.round(sy), 2, 2, 'rgba(255,245,214,0.6)');
      rect(ctx, px + 73, Math.round(py + 30 - (((animTime + 0.5) * 9) % 8)), 2, 2, 'rgba(255,245,214,0.6)');
    } else if (p.defId === 'luxury_inn') {
      // 고급 여관 벽난로 불꽃 & 샹들리에 반짝임
      const fl = Math.floor(animTime * 8) % 2;
      rect(ctx, px + 71, py + 36 - fl, 6, 3, PAL.goldHi);
      if (Math.floor(animTime * 4) % 2 === 0) rect(ctx, px + 47, py + 11, 2, 2, '#ffffff');
    } else if (p.defId === 'guild_bank') {
      // 금괴 & 금화 더미 반짝임
      if (Math.floor(animTime * 4) % 3 === 0) {
        rect(ctx, px + 72, py + 15, 2, 2, '#ffffff');
        rect(ctx, px + 65, py + 32, 2, 2, '#ffffff');
      }
    } else if (p.defId === 'appraisal_shop') {
      // 미확인 유물 마력 반짝임
      const sp = Math.floor(animTime * 6) % 2;
      rect(ctx, px + 56 + sp * 2, py + 29 - sp, 2, 2, PAL.cream);
      rect(ctx, px + 29, py + 28, 2, 2, sp ? PAL.goldHi : PAL.magicHi);
    } else if (p.defId === 'healing_chapel') {
      // 성당 촛불 & 성스러운 빛 알갱이
      const fl = Math.floor(animTime * 6) % 2;
      rect(ctx, px + 17, py + 25 - fl, 2, 2, PAL.goldHi);
      rect(ctx, px + 77, py + 25 - (1 - fl), 2, 2, PAL.goldHi);
      const gy = py + 28 - ((animTime * 7) % 14);
      rect(ctx, px + 47 + Math.round(Math.sin(animTime * 2) * 5), Math.round(gy), 2, 2, PAL.cream);
    } else if (p.defId === 'fortune_tent') {
      // 점술가 수정구 신비로운 광채 맥동
      const pulse = Math.floor(animTime * 5) % 2;
      rect(ctx, px + 22, py + 29, 4, 3, pulse ? '#ffffff' : PAL.magicHi);
    } else if (p.defId === 'skewer_stall') {
      // 꼬치 숯불 연기
      const sy = py + 28 - ((animTime * 10) % 10);
      rect(ctx, px + 18 + Math.round(Math.sin(animTime * 4) * 2), Math.round(sy), 2, 2, 'rgba(255,245,214,0.55)');
    } else if (p.defId === 'royal_lounge') {
      // 황실 귀빈 라운지 샹들리에 & 샴페인 분수 반짝임
      const sp = Math.floor(animTime * 6) % 3;
      rect(ctx, px + 39 + sp, py + 11, 2, 2, '#ffffff');
      rect(ctx, px + 103 - sp, py + 11, 2, 2, '#ffffff');
      rect(ctx, px + 71, py + 23 + (sp % 2) * 3, 2, 2, PAL.cream);
    }
}
