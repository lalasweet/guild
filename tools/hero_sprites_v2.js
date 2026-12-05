// hero_sprites_v2.js — 원래 영웅 도트(data/charbase.js, 18×20)를 그대로 바탕으로 1.2배 다듬기 (도구용)
// 브라우저 콘솔에서 불러오면 window.HERO_V2 = { hero_id: { note, cx, keys, pal, rows } }
//  1) 눈 두 칸 열을 한 번씩 복제 → 눈 2×2 · 얼굴·몸 폭 +2 (18 → 20)
//  2) 몸통 두 줄(15·18줄) 복제 → 키 +2 (20 → 22, 일반 캐릭터 18줄의 약 1.2배)
//  3) 눈 위쪽 오른칸에 눈빛(흰색) · 영웅별 손질(PATCH)
(function () {
  const BASES = GAME_DATA.charbase.bases.filter(b => b.hero);
  const out = {};
  // 영웅별 손질: P(y, x, 'str') — 새 좌표(20×22) 기준, '_' = 그대로
  const PATCH = {
    // 아르투스: 이마 → 앞머리, 금테 견갑
    hero_artus(P) {
      P(9, 7, 'hHhhHhhH'); P(10, 7, 'H'); P(10, 10, 'H'); P(10, 13, 'H');
      // 견갑: 어깨 바깥으로 둥글게 (가슴 7~11칸은 그대로)
      P(14, 4, 'mmM'); P(14, 12, 'mmM');
      P(15, 3, 'mmmM'); P(15, 12, 'mmmM');
      P(16, 3, 'gggG'); P(16, 12, 'gggG');
    },
    // 아멜리아: 이마 → 앞머리
    hero_amelia(P) {
      P(9, 7, 'hHhhHhhH'); P(10, 7, 'H'); P(10, 10, 'H'); P(10, 13, 'H');
    }
  };
  // 셀레네: 더 어두운 녹색 (후드 r/R · 망토 c/C/q)
  const RECOLOR = { hero_selene: { r: '36604a', R: '1f3d2c', c: '2e5444', C: '1e382c', q: '13241c' } };
  BASES.forEach(b => {
    let rows = b.rows.slice();
    const ey = rows.findIndex((r, y) => (r.match(/e/g) || []).length === 2 && rows[y + 1] && (rows[y + 1].match(/e/g) || []).length === 2);
    const ex = [...rows[ey]].map((c, x) => (c === 'e' ? x : -1)).filter(x => x >= 0);
    // 1) 눈 열 복제 (뒤쪽부터)
    [...ex].reverse().forEach(c => { rows = rows.map(r => r.slice(0, c + 1) + r[c] + r.slice(c + 1)); });
    // 발: 눈 열 복제로 한쪽 발만 넓어지지 않게 — 원래 발 줄 가운데에 빈칸 2개
    const feet = b.rows[b.rows.length - 1], mid = Math.round(b.cx + 0.5);
    rows[rows.length - 1] = feet.slice(0, mid) + '..' + feet.slice(mid);
    // 2) 몸통 줄 복제 (뒤쪽부터)
    [18, 15].forEach(y => { rows.splice(y + 1, 0, rows[y]); });
    const g = rows.map(r => [...r]);
    const P = (y, x, s) => { for (let i = 0; i < s.length; i++) { if (s[i] !== '_' && g[y] && x + i < g[y].length) g[y][x + i] = s[i]; } };
    // 3) 눈은 원래처럼 1칸 세로줄: 바깥쪽 복제 칸을 피부색으로
    const e0 = ex[0], e1 = ex[1] + 1;   // 복제 후 왼눈 e0·e0+1, 오른눈 e1·e1+1
    const skin = g[ey][e0 + 2];
    [e0, e1 + 1].forEach(x => { g[ey][x] = skin; g[ey + 1][x] = skin; });
    if (PATCH[b.hero]) PATCH[b.hero](P);
    const keys = b.keys + 'i', pal = b.pal.concat('ffffff');
    const rc = RECOLOR[b.hero]; if (rc) Object.keys(rc).forEach(k => { const i = keys.indexOf(k); if (i >= 0) pal[i] = rc[k]; });
    out[b.hero] = { note: b.note, cx: b.cx + 1, keys, pal, rows: g.map(r => r.join('')), ey, ex };
  });
  window.HERO_V2 = out;
})();
