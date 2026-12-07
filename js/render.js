// render.js — 카메라·하늘·지층·캐릭터·조명 렌더링


/* =========================================================================
   10. 렌더링 (카메라 · 정적 레이어 캐시 · 하늘 · 에이전트 · 전경 · 조명)
   ========================================================================= */
const canvas = $('gameCanvas');
const ctx = canvas.getContext('2d');
const wrapper = $('canvas-wrapper');
const cam = { x: 0, y: 0, zoom: 1.5 };
let dpr = 1, viewW = 0, viewH = 0;
const staticCanvas = newCanvas(WORLD_W, WORLD_H);
const sctx = staticCanvas.getContext('2d');
let staticDirty = true;
const FONT = '"Galmuri11", "Galmuri9", monospace';

function resizeCanvas() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  viewW = wrapper.clientWidth; viewH = wrapper.clientHeight;
  canvas.width = Math.round(viewW * dpr); canvas.height = Math.round(viewH * dpr);
  clampCam();
}
function clampCam() {
  const vw = viewW / cam.zoom, vh = viewH / cam.zoom;
  cam.x = vw >= WORLD_W ? (WORLD_W - vw) / 2 : clamp(cam.x, 0, WORLD_W - vw);
  cam.y = vh >= WORLD_H ? (WORLD_H - vh) / 2 : clamp(cam.y, 0, WORLD_H - vh);
}
function centerOn(wx, wy) { cam.x = wx - viewW / cam.zoom / 2; cam.y = wy - viewH / cam.zoom / 2; clampCam(); }
const screenToWorld = (sx, sy) => ({ x: cam.x + sx / cam.zoom, y: cam.y + sy / cam.zoom });
function cellAt(wx, wy) {
  const col = Math.floor((wx - G.leftMargin) / TILE_W), floor = Math.floor((wy - G.skyH) / TILE_H);
  if (col < 0 || col >= COLS || floor < 0 || floor >= FLOORS) return null;
  return { col, floor };
}
function hash(a, b, c = 0) { let h = (a * 374761393 + b * 668265263 + c * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
// 가장 깊이 판 지하층 / 가장 높이 올린 지상층 (둘 다 없으면 1F)
const deepestOpen = () => { let d = GROUND; for (let f = GROUND; f < FLOORS; f++) if (state.open[f]) d = f; return d; };
const highestOpen = () => { let h = GROUND; for (let f = GROUND; f >= 0; f--) { if (state.open[f]) h = f; else break; } return h; };
const groundLineY = () => floorTop(GROUND + 1);

function rebuildStatic() {
  staticDirty = false;
  const c = sctx;
  c.clearRect(0, 0, WORLD_W, WORLD_H);
  c.imageSmoothingEnabled = false;
  const groundY = groundLineY();
  // 지하 암반층 (구역 팔레트) — 지상층(1F 포함)은 하늘이 비치도록 비워 둠
  for (let f = GROUND + 1; f < FLOORS; f++) {
    const pz = zoneOfFloor(f).palette, y = floorTop(f);
    rect(c, 0, y, WORLD_W, TILE_H, pz.rock);
    for (let i = 0; i < 70; i++) {
      const hx = hash(f, i, 1) * WORLD_W, hy = y + hash(f, i, 2) * TILE_H;
      rect(c, Math.floor(hx), Math.floor(hy), 2 + Math.floor(hash(f, i, 3) * 3), 2, hash(f, i, 4) > 0.5 ? pz.rockHi : shade(pz.rock, -0.25));
    }
    if (zoneOfFloor(f).id === 'training') for (let i = 0; i < 10; i++) rect(c, Math.floor(hash(f, i, 9) * WORLD_W), y + 8 + Math.floor(hash(f, i, 8) * 36), 3, 2, '#c9a27a');
    if (zoneOfFloor(f).id === 'mana') for (let i = 0; i < 12; i++) rect(c, Math.floor(hash(f, i, 7) * WORLD_W), y + 6 + Math.floor(hash(f, i, 6) * 40), 2, 3, '#8fd0ff');
    if (zoneOfFloor(f).id === 'abyss') for (let i = 0; i < 12; i++) rect(c, Math.floor(hash(f, i, 5) * WORLD_W), y + 6 + Math.floor(hash(f, i, 5.5) * 40), 2, 2, '#d89eff');
    // 암반 그림이 있으면 칸마다 블록으로 깔기 (좌우 뒤집기를 섞어 반복 티를 줄임)
    const rim = rockArt(zoneOfFloor(f).id);
    if (rim) {
      c.imageSmoothingEnabled = false;
      for (let x = cellX(0) - Math.ceil(G.leftMargin / TILE_W) * TILE_W, k = 0; x < WORLD_W; x += TILE_W, k++) {
        if (hash(f, k, 21) > 0.5) { c.save(); c.translate(x + TILE_W, y); c.scale(-1, 1); c.drawImage(rim, 0, 0, TILE_W, TILE_H); c.restore(); }
        else c.drawImage(rim, x, y, TILE_W, TILE_H);
      }
      // 방이 돋보이도록 암반은 살짝 어둡게
      rect(c, 0, y, WORLD_W, TILE_H, 'rgba(18,10,22,0.38)');
    }
  }
  // 최하층 기반암
  rect(c, 0, floorTop(FLOORS), WORLD_W, G.bottomMargin, '#0f0a14');
  for (let i = 0; i < 40; i++) rect(c, Math.floor(hash(99, i) * WORLD_W), floorTop(FLOORS) + Math.floor(hash(98, i) * G.bottomMargin), 4, 2, '#1d1426');
  // 지표면 (잔디 + 흙길) — 그림(ground.grass)이 있으면 가로로 반복
  const GA = ART.ground || {}, gim = artImage(GA.grass);
  if (gim) {
    c.imageSmoothingEnabled = false;
    for (let x = 0, k = 0; x < WORLD_W; x += gim.naturalWidth, k++) c.drawImage(gim, x, groundY - gim.naturalHeight + 3);
  } else {
    rect(c, 0, groundY - 6, WORLD_W, 6, '#6b4a2e');
    rect(c, 0, groundY - 8, WORLD_W, 3, '#4f9a4a');
    for (let x = 0; x < WORLD_W; x += 5) rect(c, x, groundY - 10 + (x % 3), 2, 2, '#6fd67f');
    rect(c, 0, groundY - 3, WORLD_W, 1, '#4a3122');
  }
  rect(c, 0, groundY, WORLD_W, 3, 'rgba(0,0,0,0.35)');
  const lotIms = (GA.lot || []).map(artImage).filter(Boolean);

  for (let f = 0; f < FLOORS; f++) {
    const o = state.open[f], zone = zoneOfFloor(f), y = floorTop(f);
    for (let col = 0; col < COLS; col++) {
      const x = cellX(col), inOpen = o && col >= o.l && col <= o.r;
      if (inOpen) { if (!occ[f][col]) c.drawImage(getBakedEmpty(zone).bg, x, y); continue; }
      if (isAboveGround(f)) {
        // 지상 2F~: 하늘이 비치는 빈 공간. 증축 가능한 칸에만 흐릿한 나무 비계를 표시
        if (digInfo(f, col)) {
          const sc = 'rgba(201,162,106,0.45)';
          rect(c, x + 5, y + 4, 2, TILE_H - 4, sc); rect(c, x + TILE_W - 7, y + 4, 2, TILE_H - 4, sc);
          rect(c, x + 5, y + 16, TILE_W - 10, 2, sc); rect(c, x + 5, y + 36, TILE_W - 10, 2, sc);
          for (let k = 0; k < 4; k++) rect(c, x + 9 + k * 8, y + 18 + (k % 2) * 4, 2, 2, sc);
        }
        continue;
      }
      if (f === GROUND) {
        // 미매입 부지: 그림(ground.lot 여러 장 중 하나, 일부 칸은 비움) 또는 나무 말뚝 & 팻말
        if (lotIms.length) {
          if (hash(col, 0, 13) > 0.35) { const im = lotIms[Math.floor(hash(col, 0, 14) * lotIms.length)]; c.drawImage(im, x + Math.round((TILE_W - im.naturalWidth) / 2), y + TILE_H - im.naturalHeight - 6); }
          continue;
        }
        if (hash(col, 0, 11) > 0.55) { rect(c, x + 20, y + 30, 3, 14, PAL.oakDk); outlinedBox(c, x + 12, y + 26, 19, 8, PAL.parch, PAL.cream); rect(c, x + 15, y + 29, 13, 1, PAL.rubyMid); }
        else if (hash(col, 0, 12) > 0.4) { outlinedBox(c, x + 8, y + 34, 14, 10, PAL.emeraldMid, PAL.emeraldHi); outlinedBox(c, x + 24, y + 38, 10, 6, PAL.emeraldDk, PAL.emeraldMid); }
        continue;
      }
      // 굴착 가능한 경계면은 균열 표시
      const pz = zone.palette;
      if (!rockArt(zone.id)) { rect(c, x, y, TILE_W, 1, shade(pz.rock, -0.3)); rect(c, x, y, 1, TILE_H, shade(pz.rock, -0.3)); }
      const frontier = (o && (col === o.l - 1 || col === o.r + 1)) || (!o && f === deepestOpen() + 1 && col >= G.initialColLeft && col <= G.initialColRight);
      if (frontier) {
        rect(c, x + 14, y + 16, 2, 10, shade(pz.rock, -0.45)); rect(c, x + 16, y + 25, 8, 2, shade(pz.rock, -0.45)); rect(c, x + 26, y + 26, 2, 9, shade(pz.rock, -0.45));
        rect(c, x + 30, y + 12, 3, 2, pz.rockHi);
      }
    }
  }
  // 배치물 배경 레이어
  state.placements.forEach(p => {
    if (isStairs(p)) return;
    const x = cellX(p.col), y = floorTop(p.floor);
    const b = p.kind === 'facility' ? getBaked(p.defId, p.level) : getBakedDecor(p.defId, zoneOfFloor(p.floor));
    c.drawImage(b.bg, x, y);
  });
  // 계단은 시설 위에 겹쳐 그림 (좌우 반전 + 위층 출구)
  state.placements.forEach(p => { if (isStairs(p)) drawStairs(c, p, getBaked(p.defId, 1)); });
  // 지상 건물의 처마: 위층이 덮지 않는 구간마다 납작한 처마를 얹음
  for (let f = highestOpen() + 1; f <= GROUND; f++) {
    const o = state.open[f], up = state.open[f - 1];
    if (!o) continue;
    for (let col = o.l; col <= o.r; col++) {
      if (up && col >= up.l && col <= up.r) continue;
      const x = cellX(col), y = floorTop(f);
      rect(c, x - 2, y - 7, TILE_W + 4, 5, '#a33a35'); rect(c, x - 2, y - 8, TILE_W + 4, 1, '#c95a4f'); rect(c, x - 2, y - 2, TILE_W + 4, 2, PAL.ink);
    }
  }
  // 최상층 지붕 & 간판
  const topF = highestOpen(), o0 = state.open[topF];
  const rx0 = cellX(o0.l) - 8, rx1 = cellX(o0.r + 1) + 8, ry = floorTop(topF);
  const rL = artImage(GA.roofL), rM = artImage(GA.roofM), rR = artImage(GA.roofR), sgn = artImage(GA.sign);
  if (rL && rM && rR) {
    // 지붕 그림: 왼쪽 끝 + 가운데 반복 + 오른쪽 끝 (아랫변을 1F 천장에 맞춤)
    const rh = rM.naturalHeight;
    c.save(); c.beginPath(); c.rect(rx0 + rL.naturalWidth, 0, Math.max(0, rx1 - rx0 - rL.naturalWidth - rR.naturalWidth), ry + 2); c.clip();
    for (let x = rx0 + rL.naturalWidth; x < rx1; x += rM.naturalWidth) c.drawImage(rM, x, ry - rh + 2);
    c.restore();
    c.drawImage(rL, rx0, ry - rL.naturalHeight + 2); c.drawImage(rR, rx1 - rR.naturalWidth, ry - rR.naturalHeight + 2);
  } else {
    for (let i = 0; i < 4; i++) rect(c, rx0 + i * 3, ry - 18 + i * 4, rx1 - rx0 - i * 6, 4, i % 2 ? '#8c2f2f' : '#a33a35');
    rect(c, rx0, ry - 3, rx1 - rx0, 3, PAL.ink);
  }
  const sx = (rx0 + rx1) / 2;
  if (sgn) c.drawImage(sgn, Math.round(sx - sgn.naturalWidth / 2), Math.round(ry - 26 - sgn.naturalHeight / 2));
  else outlinedBox(c, sx - 46, ry - 34, 92, 15, PAL.oakDk, PAL.oakLt);
  // 간판 글씨·층 라벨·구역 이름은 drawWorldLabels() 가 화면 해상도로 따로 그림 (여기서 그리면 확대할 때 글자가 깨짐)
  // 층 경계 들보
  for (let f = 0; f < FLOORS; f++) {
    const o = state.open[f]; if (!o) continue;
    rect(c, cellX(o.l) - 3, floorTop(f + 1) - 1, (o.r - o.l + 1) * TILE_W + 6, 2, PAL.ink);
    rect(c, cellX(o.l) - 3, floorTop(f), 3, TILE_H, PAL.ink);
    rect(c, cellX(o.r + 1), floorTop(f), 3, TILE_H, PAL.ink);
  }
  // 좌측 층 라벨 + 우측 구역 라벨
  c.textAlign = 'center'; c.textBaseline = 'middle';
  for (let f = 0; f < FLOORS; f++) {
    const z = zoneOfFloor(f), y = floorTop(f) + TILE_H / 2;
    outlinedBox(c, 10, y - 9, 42, 18, state.open[f] ? '#2c1a18' : '#1a1218', z.palette.badge);
  }
  CONFIG_DATA.zones.forEach(z => {
    const y0 = floorTop(z.floors[0]), y1 = floorTop(z.floors[z.floors.length - 1] + 1);
    const x = cellX(COLS) + 8;
    rect(c, x, y0 + 4, 3, y1 - y0 - 8, z.palette.badge);
  });
}
// 지붕 간판 글씨 · 좌측 층 라벨 · 우측 구역 이름 — 메인 캔버스(화면 해상도)에 그려서 확대해도 또렷하게
// 🔗 콤보 발동 시설 오른쪽 위 노란 도트 별 (테두리 + 반짝임)
const COMBO_STAR = ['....#....', '...###...', '#########', '.#######.', '..#####..', '.##...##.', '.#.....#.'];
function drawComboStar(c, x, y) {
  const shine = Math.floor(animTime * 2) % 2;
  const each = fn => COMBO_STAR.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] === '#') fn(i, j); });
  each((i, j) => { rect(c, x + i - 1, y + j, 3, 1, PAL.ink); rect(c, x + i, y + j - 1, 1, 3, PAL.ink); });   // 테두리
  each((i, j) => rect(c, x + i, y + j, 1, 1, j >= 4 ? PAL.goldDk : PAL.goldMid));                          // 몸통 (아래쪽은 그늘)
  rect(c, x + 4, y + 1, 1, 2, shine ? '#ffffff' : PAL.goldHi); rect(c, x + 2, y + 2, 2, 1, PAL.goldHi);   // 하이라이트
}
function drawWorldLabels(c) {
  c.textBaseline = 'middle';
  const topF = highestOpen(), o0 = state.open[topF];
  if (o0) {
    const sx = (cellX(o0.l) - 8 + cellX(o0.r + 1) + 8) / 2, ry = floorTop(topF);
    c.font = `bold 9px ${FONT}`; c.textAlign = 'center';
    // 간판 그림은 위 4줄이 고리라서 판자 가운데가 그림 가운데보다 2칸 아래 → 글씨도 그만큼 내림 (+한글이 살짝 떠 보여 0.5칸 더)
    c.fillStyle = PAL.goldHi; c.fillText(state.guildName.slice(0, 12), sx, ry - 23.5);
  }
  c.textAlign = 'center'; c.font = `bold 10px ${FONT}`;
  for (let f = 0; f < FLOORS; f++) {
    const z = zoneOfFloor(f), y = floorTop(f) + TILE_H / 2;
    c.fillStyle = state.open[f] ? z.palette.badge : '#6b5a6e';
    c.fillText(floorLabel(f), 31, y + 1);
    if (!nav.reachFloors.has(f) && state.open[f] && f !== GROUND) { c.fillStyle = PAL.rubyHi; c.fillText('!', 56, y); }
  }
  c.font = `bold 9px ${FONT}`; c.textAlign = 'left';
  CONFIG_DATA.zones.forEach(z => {
    const y0 = floorTop(z.floors[0]), y1 = floorTop(z.floors[z.floors.length - 1] + 1), x = cellX(COLS) + 8;
    c.fillStyle = z.palette.badge;
    const words = z.name.split(' ');
    words.forEach((wd, i) => c.fillText(wd, x + 8, (y0 + y1) / 2 - (words.length - 1) * 6 + i * 12));
  });
}

const SKY_KEYS = [[0, '#0f1030', '#231a45'], [5, '#2a2350', '#6b4a7a'], [7, '#7ec8ff', '#ffd9a8'], [12, '#5fb8ff', '#c4ecff'], [17, '#6fa8e0', '#ffc48a'], [19, '#4a3470', '#ff8a5c'], [21, '#141336', '#2e2150'], [24, '#0f1030', '#231a45']];
function lerpHex(a, b, t) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
  const ch = s => [(s >> 16) & 255, (s >> 8) & 255, s & 255];
  const A = ch(pa), B = ch(pb);
  return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`;
}
// 초승달 도트 (둥근 원에서 오른쪽 위로 비킨 원을 빼서 만든 모양 — 하늘색 사각형으로 가리지 않음)
let moonSprite = null;
function drawMoon(c, cx, cy) {
  if (!moonSprite) {
    const R = 7, S = R * 2 + 4, cv = newCanvas(S, S), m = cv.getContext('2d');
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const dx = x - S / 2 + 0.5, dy = y - S / 2 + 0.5;
      const inMoon = dx * dx + dy * dy <= R * R;
      const ex = dx - 4, ey = dy + 2.5, inCut = ex * ex + ey * ey <= (R - 0.5) * (R - 0.5);
      if (inMoon && !inCut) {
        const edge = (dx * dx + dy * dy > (R - 1.2) * (R - 1.2)) || (ex * ex + ey * ey < (R + 0.7) * (R + 0.7));
        rect(m, x, y, 1, 1, edge ? '#c9b8ff' : '#fff7e2');
      }
    }
    rect(m, S / 2 - 4, S / 2 + 1, 2, 2, '#e8dcc8'); rect(m, S / 2 - 3, S / 2 - 3, 1, 1, '#e8dcc8');
    moonSprite = cv;
  }
  c.fillStyle = 'rgba(233,221,255,0.12)'; c.beginPath(); c.arc(cx, cy, 13, 0, Math.PI * 2); c.fill();
  c.drawImage(moonSprite, Math.round(cx - moonSprite.width / 2), Math.round(cy - moonSprite.height / 2));
}
function drawSky(c) {
  const hour = (state.time % 1) * 24;
  let k = 0; while (k < SKY_KEYS.length - 2 && SKY_KEYS[k + 1][0] <= hour) k++;
  const [h0, t0, b0] = SKY_KEYS[k], [h1, t1, b1] = SKY_KEYS[k + 1];
  const t = (hour - h0) / (h1 - h0);
  // 하늘은 지면(1F 바닥)까지 — 지상 2F~6F 건물 뒤로도 하늘이 보임
  const H = groundLineY();
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, lerpHex(t0, t1, t)); g.addColorStop(1, lerpHex(b0, b1, t));
  c.fillStyle = g; c.fillRect(0, 0, WORLD_W, H);
  const night = hour < 5.5 || hour > 20;
  if (night) for (let i = 0; i < 90; i++) if ((Math.floor(animTime * 2) + i) % 9) rect(c, Math.floor(hash(i, 7) * WORLD_W), Math.floor(hash(i, 8) * (H - 60)), 1, 1, '#fff5d6');
  // 해 / 달
  const dayT = (hour - 6) / 12;
  if (dayT > 0 && dayT < 1) {
    const sx = 40 + dayT * (WORLD_W - 80), sy = 70 - Math.sin(dayT * Math.PI) * 58;
    rect(c, sx - 7, sy - 7, 14, 14, '#ffe699'); rect(c, sx - 5, sy - 9, 10, 18, '#ffe699'); rect(c, sx - 9, sy - 5, 18, 10, '#ffe699'); rect(c, sx - 4, sy - 4, 5, 5, '#fff7e2');
  } else {
    const nt = ((hour + 6) % 24) / 12;
    const sx = Math.round(40 + nt * (WORLD_W - 80)), sy = Math.round(70 - Math.sin(nt * Math.PI) * 54);
    drawMoon(c, sx, sy);
  }
  // 구름
  for (let i = 0; i < 9; i++) {
    const cx = ((hash(i, 3) * WORLD_W + animTime * (4 + i)) % (WORLD_W + 120)) - 60, cy = 12 + hash(i, 4) * Math.max(40, H - 140);
    c.fillStyle = night ? 'rgba(80,70,120,0.5)' : 'rgba(255,255,255,0.85)';
    c.fillRect(cx, cy, 34, 7); c.fillRect(cx + 6, cy - 4, 18, 5); c.fillRect(cx + 20, cy - 2, 10, 4);
  }
  // 먼 풍경 그림이 있으면 그것을 (좌우 뒤집어 이어 붙여 이음매를 맞춤), 밤에는 어두운 판과 섞음
  const bd = skyBackdrop();
  if (bd) {
    const nightK = clamp(hour < 12 ? (6.5 - hour) / 1.5 : (hour - 18.5) / 1.5, 0, 1);
    const by = H - 8 - bd.h;
    c.imageSmoothingEnabled = false;
    [[bd.day, 1 - nightK], [bd.night, nightK]].forEach(([img, a]) => {
      if (a <= 0) return;
      c.globalAlpha = a;
      for (let x = 0, k = 0; x < WORLD_W; x += bd.w, k++) {
        if (k % 2) { c.save(); c.translate(x + bd.w, by); c.scale(-1, 1); c.drawImage(img, 0, 0); c.restore(); }
        else c.drawImage(img, x, by);
      }
    });
    c.globalAlpha = 1;
    return;
  }
  // 먼 산 & 가랜드 성 실루엣
  const hc = night ? '#1d1838' : '#6a8fb0';
  for (let x = 0; x < WORLD_W; x += 4) { const hh = 18 + Math.sin(x * 0.012) * 10 + Math.sin(x * 0.037) * 5; rect(c, x, H - 10 - hh, 4, hh, hc); }
  const kx = WORLD_W - 70, ky = H - 10;
  const cc = night ? '#141030' : '#55708c';
  rect(c, kx, ky - 40, 40, 40, cc); rect(c, kx - 8, ky - 54, 12, 54, cc); rect(c, kx + 36, ky - 50, 12, 50, cc); rect(c, kx + 14, ky - 62, 12, 22, cc);
  for (let i = 0; i < 4; i++) rect(c, kx - 8 + i * 4, ky - 58, 2, 4, cc);
  rect(c, kx + 19, ky - 72, 2, 10, cc); rect(c, kx + 21, ky - 72, 7, 4, PAL.rubyMid);
  if (night) { rect(c, kx + 6, ky - 28, 3, 4, '#ffcf70'); rect(c, kx + 26, ky - 22, 3, 4, '#ffcf70'); rect(c, kx + 18, ky - 50, 3, 4, '#ffcf70'); }
}

// 승강기 탑승: 밧줄에 매달린 나무 우리가 캐릭터와 함께 오르내림 (front=true 면 앞 창살만)
// 캐릭터 키(CHAR_H)에 맞춘 크기 — 캐릭터 도트 배율이 바뀌면 함께 바뀜
const CHAR_H = () => 16 * ((GAME_DATA.charbase && GAME_DATA.charbase.scale) || 2) + 2 * ((GAME_DATA.charbase && GAME_DATA.charbase.outline) || 0);
function drawLiftCage(c, x, fy, front) {
  const H = CHAR_H() + 4, W = Math.max(14, Math.round(H * 0.72)), top = fy - H, L = x - Math.floor(W / 2);
  if (!front) {
    // 밧줄: 우리가 있는 층 천장(또는 위층 천장)까지
    let f = 0; while (f < FLOORS - 1 && floorTop(f + 1) <= top) f++;
    const ropeTop = Math.min(floorTop(f), top - 2);
    rect(c, L + 3, ropeTop, 1, top - ropeTop, '#c9a26a'); rect(c, L + W - 4, ropeTop, 1, top - ropeTop, '#c9a26a');
    rect(c, L + 2, top + 3, W - 4, fy - top - 3, 'rgba(28,16,14,0.55)');           // 우리 안쪽 그늘
    rect(c, L, top + 3, 2, fy - top - 3, PAL.oakDk); rect(c, L + W - 2, top + 3, 2, fy - top - 3, PAL.oakDk);   // 기둥
    outlinedBox(c, L - 1, top, W + 2, 4, PAL.oakDk, PAL.oakMid);                    // 윗보
    rect(c, L + 2, top - 1, 3, 1, PAL.stoneMid); rect(c, L + W - 5, top - 1, 3, 1, PAL.stoneMid);   // 고리
  } else {
    const bars = Math.max(2, Math.floor((W - 6) / 4));
    for (let i = 0; i < bars; i++) rect(c, L + 3 + Math.round((i + 0.5) * (W - 6) / bars), top + 4, 1, fy - top - 4, 'rgba(74,44,31,0.9)');   // 앞 창살
    const rail = fy - Math.round(H * 0.42);
    rect(c, L + 2, rail, W - 4, 2, PAL.oakMid); rect(c, L + 2, rail, W - 4, 1, PAL.oakLt);              // 가로대
    outlinedBox(c, L - 1, fy, W + 2, 4, PAL.oakDk, PAL.oakMid);                                           // 발판
  }
}
function drawAgent(c, a) {
  if (a.x < -12) return;
  let fy = Math.round(a.y);
  const ox = Math.round(a.x) - 4;
  if (a.state === 'use' && a.targetUid) {
    const p = placementByUid(a.targetUid);
    const vs = p && FAC_MAP[p.defId].interaction ? FAC_MAP[p.defId].interaction.visualState : '';
    if (vs === 'sleeping') fy -= Math.round(CHAR_H() / 9); else if (vs === 'bathing') fy -= Math.round(CHAR_H() / 7);
  }
  const moving = a.state === 'walk' && a.steps.length && (a.steps[0].t === 'walk' || a.vertKind === 'stairs');
  const frame = moving ? Math.floor(animTime * 8 + a.bob) % 4 : 0;
  const lift = a.vertKind === 'elevator';
  if (lift) drawLiftCage(c, Math.round(a.x), fy, false);
  c.globalAlpha = a.alpha;
  drawCharacter(c, agentLook(a), a.x, fy, frame, a.dir, a.state !== 'use' && !lift);
  c.globalAlpha = 1;
  if (lift) drawLiftCage(c, Math.round(a.x), fy, true);
  // 고용 가능 표시: 용병(파란 칼 배지) · 고용 제안 가능한 영웅(금색 하트 배지)
  if (a.role === 'peddler' && !a.chatText && a.stayLeft > 0) {
    // 떠돌이 상인: 금화 주머니 배지
    const by = fy - CHAR_H() - 6 + (Math.floor(animTime * 3) % 2), bx = Math.round(a.x) - 4;
    outlinedBox(c, bx, by, 9, 9, PAL.magicMid, PAL.magicHi);
    rect(c, bx + 3, by + 2, 3, 1, PAL.goldHi); rect(c, bx + 2, by + 3, 5, 4, PAL.goldMid); rect(c, bx + 3, by + 4, 1, 1, PAL.goldHi);
  }
  const hireable = a.role === 'merc' || (a.role === 'hero' && state.heroes[a.heroId] && state.heroes[a.heroId].offer);
  if (hireable && !a.chatText) {
    const by = fy - CHAR_H() - 4 + (Math.floor(animTime * 3) % 2), bx = Math.round(a.x) - 4;
    if (a.role === 'merc') {
      outlinedBox(c, bx, by, 9, 9, PAL.sapphireMid, PAL.sapphireHi);
      rect(c, bx + 4, by + 2, 1, 4, PAL.cream); rect(c, bx + 3, by + 5, 3, 1, PAL.goldHi); rect(c, bx + 4, by + 6, 1, 1, PAL.oakLt);
    } else {
      outlinedBox(c, bx, by, 9, 9, PAL.goldMid, PAL.goldHi);
      rect(c, bx + 2, by + 3, 2, 2, PAL.rubyMid); rect(c, bx + 5, by + 3, 2, 2, PAL.rubyMid); rect(c, bx + 3, by + 5, 3, 1, PAL.rubyMid); rect(c, bx + 4, by + 6, 1, 1, PAL.rubyMid);
    }
  }
}
// 클릭 판정용: 월드 좌표 근처의 캐릭터 (손님·용병·영웅·소속 용병·상인)
// 고용 가능한 용병·영웅·상인은 판정을 넉넉하게, 손님·소속 용병은 몸 크기만큼만 (시설 클릭을 너무 가리지 않게)
function agentAt(wx, wy) {
  let best = null, bd = Infinity;
  const ch = CHAR_H();
  agents.forEach(a => {
    if (a.x < 0 || a.alpha < 0.5) return;
    const vip = a.role === 'merc' || a.role === 'hero' || a.role === 'peddler';
    const rx = vip ? Math.max(7, ch * 0.25) : Math.max(5, ch * 0.22), ry = vip ? Math.max(11, ch * 0.45) : ch * 0.5;
    const dx = Math.abs(wx - a.x), dy = (a.y - ch * 0.45) - wy;
    const d = dx + Math.abs(dy) - (vip ? 4 : 0);
    if (dx <= rx && Math.abs(dy) <= ry && d < bd) { bd = d; best = a; }
  });
  return best;
}
function drawBubbles(c, a) {
  if (a.x < -12) return;
  const top = Math.round(a.y) - CHAR_H() + 6;
  if (a.chatText) {
    c.font = `8px ${FONT}`;
    const w = Math.ceil(c.measureText(a.chatText).width) + 6;
    const bx = Math.round(clamp(a.x - w / 2, 2, WORLD_W - w - 2));
    outlinedBox(c, bx, top - 13, w, 11, PAL.parch, PAL.cream);
    rect(c, Math.round(a.x) - 1, top - 3, 3, 2, PAL.ink);
    c.fillStyle = PAL.ink; c.textAlign = 'left'; c.textBaseline = 'middle';
    c.fillText(a.chatText, bx + 3, top - 7);
  } else if (a.needIcon && a.state === 'walk') {
    c.font = `8px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(a.needIcon, Math.round(a.x), top - 4);
  }
}
function drawLights(c) {
  const hour = (state.time % 1) * 24;
  const night = hour < 6 || hour > 19;
  c.globalCompositeOperation = 'lighter';
  state.placements.forEach(p => {
    if (p.kind !== 'facility') return;
    const ls = FAC_MAP[p.defId].render.lightSources || [];
    const baseA = p.floor <= GROUND && !night ? 0.08 : 0.17;
    ls.forEach(l => {
      const x = cellX(p.col) + l.x, y = floorTop(p.floor) + l.y;
      const fl = 1 + Math.sin(animTime * 5 + p.uid) * 0.06;
      const g = c.createRadialGradient(x, y, 1, x, y, l.radius * 1.4 * fl);
      g.addColorStop(0, `rgba(${LIGHT_COLORS[l.color] || LIGHT_COLORS.warm},${baseA})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.fillRect(x - l.radius * 1.5, y - l.radius * 1.5, l.radius * 3, l.radius * 3);
    });
  });
  state.placements.forEach(p => {
    if (p.kind !== 'decoration' || !['torch_sconce', 'mana_crystal_obelisk'].includes(p.defId)) return;
    const x = cellX(p.col) + 24, y = floorTop(p.floor) + (p.defId === 'torch_sconce' ? 12 : 20);
    const g = c.createRadialGradient(x, y, 1, x, y, 30);
    g.addColorStop(0, p.defId === 'torch_sconce' ? 'rgba(255,196,110,0.25)' : 'rgba(200,140,255,0.25)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - 32, y - 32, 64, 64);
  });
  c.globalCompositeOperation = 'source-over';
  if (night) { c.fillStyle = 'rgba(10,8,40,0.28)'; c.fillRect(0, 0, WORLD_W, groundLineY()); }
}
function drawDecorAnim(c, p) {
  const px = cellX(p.col), py = floorTop(p.floor);
  if (p.defId === 'torch_sconce') {
    const fl = Math.floor(animTime * 9) % 3;
    rect(c, px + 22, py + 8 - fl, 4, 4, PAL.goldHi); rect(c, px + 23, py + 6 - fl, 2, 2, PAL.cream); rect(c, px + 21, py + 10, 6, 2, PAL.rubyHi);
  } else if (p.defId === 'fountain') {
    const t = (animTime * 14) % 12;
    rect(c, px + 23, py + 10, 2, 8, PAL.sapphireLt);
    rect(c, px + 14 - t / 3, py + 20 + t, 2, 2, PAL.sapphireHi); rect(c, px + 32 + t / 3, py + 20 + t, 2, 2, PAL.sapphireHi);
  } else if (p.defId === 'mana_crystal_obelisk') {
    const by = Math.round(Math.sin(animTime * 3) * 2);
    rect(c, px + 10, py + 18 + by, 2, 2, PAL.magicHi); rect(c, px + 36, py + 24 - by, 2, 2, PAL.cream);
  } else if (p.defId === 'potted_fern' && Math.floor(animTime * 2) % 4 === 0) {
    rect(c, px + 25, py + 12, 2, 2, PAL.emeraldHi);
  }
}

function render() {
  if (staticDirty) rebuildStatic();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#16101d'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const s = dpr * cam.zoom;
  ctx.setTransform(s, 0, 0, s, -cam.x * s, -cam.y * s);
  ctx.imageSmoothingEnabled = false;
  drawSky(ctx);
  ctx.drawImage(staticCanvas, 0, 0);
  drawWorldLabels(ctx);
  // 이용 중인 에이전트 (전경 뒤)
  agents.forEach(a => { if (a.state === 'use') drawAgent(ctx, a); });
  // 전경 레이어 + 시설 애니메이션 + 배지
  state.placements.forEach(p => {
    const px = cellX(p.col), py = floorTop(p.floor);
    if (p.kind === 'decoration') { if (!hasDecArt(p.defId)) drawDecorAnim(ctx, p); return; }
    const def = FAC_MAP[p.defId], b = getBaked(p.defId, p.level);
    if (def.render.hasForegroundLayer || def.category !== 'transit' || facArt(p.defId)) ctx.drawImage(b.fg, px, py);
    if (!skipFacAnim(p.defId)) drawFacilityAnim(ctx, p, def, px, py);
    const syn = layoutStats.perPlacement.get(p.uid);
    if (!syn) return;
    if (def.category !== 'transit' && p.level > 1) for (let i = 0; i < p.level; i++) { rect(ctx, px + 4 + i * 5, py + 6, 4, 4, PAL.ink); rect(ctx, px + 5 + i * 5, py + 7, 2, 2, PAL.goldHi); }
    if (syn.combos.length) drawComboStar(ctx, px + def.width * TILE_W - 14, py + 4);
    if (!syn.reachable && def.category !== 'transit') {
      ctx.fillStyle = 'rgba(30,0,10,0.45)'; ctx.fillRect(px, py, def.width * TILE_W, TILE_H);
      if (Math.floor(animTime * 2) % 2 === 0) {
        outlinedBox(ctx, px + def.width * TILE_W / 2 - 9, py + 14, 18, 16, PAL.rubyMid, PAL.rubyHi);
        ctx.font = `bold 11px ${FONT}`; ctx.fillStyle = PAL.cream; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('!', px + def.width * TILE_W / 2, py + 23);
      }
    }
  });
  // 이동 중 에이전트
  agents.forEach(a => { if (a.state !== 'use') drawAgent(ctx, a); });
  drawLights(ctx);
  drawInteractionOverlay(ctx);
  agents.forEach(a => drawBubbles(ctx, a));
  particles.forEach(p => { ctx.globalAlpha = clamp(p.life, 0, 1); rect(ctx, Math.round(p.x), Math.round(p.y), 2, 2, p.c); });
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `bold 9px ${FONT}`;
  floats.forEach(f => {
    ctx.globalAlpha = clamp(f.life / 0.6, 0, 1);
    ctx.lineWidth = 3; ctx.strokeStyle = PAL.ink; ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
  });
  ctx.globalAlpha = 1;
}
