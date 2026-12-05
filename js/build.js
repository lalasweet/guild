// build.js — 건설·굴착·이동·철거 + 마우스/터치 입력


/* =========================================================================
   11. 건설 · 굴착 · 이동 · 철거
   ========================================================================= */
let mode = null;   // {type:'place', kind, defId} | {type:'moveSelect'} | {type:'move', uid}
let hover = null;
const itemOf = (kind, id) => (kind === 'facility' ? FAC_MAP[id] : DEC_MAP[id]);
const itemWidth = (kind, id) => (kind === 'facility' ? FAC_MAP[id].width : 1);

// 좌우 확장 비용은 1F에서 멀어질수록(위·아래 모두) 비싸짐
function horizontalDigCost(floor) { const ex = CONFIG_DATA.excavation; return ex.horizontalBaseCost + Math.abs(floor - GROUND) * ex.horizontalFloorStep; }
// 공사 종류 이름: 지상 2F~ = 증축, 1F = 부지 매입, 지하 = 굴착
const digVerb = floor => (isAboveGround(floor) ? '증축' : floor === GROUND ? '부지 매입' : '굴착');
const digIcon = floor => (isAboveGround(floor) ? '🏗️' : floor === GROUND ? '🏡' : '⛏️');
/* 🏗️ 증축 권리 (data/config.js rights) — v: 새 층(위·아래) 몇 개까지 · h: 층 너비를 몇 단계까지 넓힐 수 있는지 */
const RIGHTS = Object.assign({ vertical: [], horizontal: [], hStep: 2 }, CONFIG_DATA.rights || {});
const BASE_W = () => G.initialColRight - G.initialColLeft + 1;
const rightsOf = () => (state.rights = state.rights || { v: 0, h: 0 });
const extraFloors = () => state.open.filter(Boolean).length - (G.initialOpenFloors || [GROUND]).length;
const maxWidthNow = () => BASE_W() + rightsOf().h * RIGHTS.hStep;
const rightCost = k => (k === 'v' ? RIGHTS.vertical : RIGHTS.horizontal)[rightsOf()[k]];
const rightName = k => (k === 'v' ? '🏗️ 상하 증축 권리' : '↔️ 좌우 확장 권리');
function buyRight(k) {
  const c = rightCost(k);
  if (c == null) { showToast('더 살 수 있는 권리가 없어요'); return false; }
  if (state.gold < c) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= c; rightsOf()[k]++;
  SoundFX.fanfare();
  pushNews(`📜 협회에서 ${rightName(k)} ${rightsOf()[k]}단계를 샀습니다 (-${fmt(c)}G). ${k === 'v' ? `이제 새 층을 ${rightsOf().v}개까지 열 수 있어요.` : `이제 층 너비를 ${maxWidthNow()}칸까지 넓힐 수 있어요.`}`);
  saveGame();
  return true;
}
// 이 공사에 권리가 더 필요한지: 'v' · 'h' · null
function rightNeeded(di) {
  if (di.type === 'up' || di.type === 'down') return extraFloors() >= rightsOf().v ? 'v' : null;
  const o = state.open[di.floor];
  return Math.max(o.r, di.r) - Math.min(o.l, di.l) + 1 > maxWidthNow() ? 'h' : null;
}
function digInfo(floor, col) {
  const di = digInfoRaw(floor, col);
  if (di) di.needRight = rightNeeded(di);
  return di;
}
function digInfoRaw(floor, col) {
  const o = state.open[floor];
  // 지상층은 바로 아래층이 받치고 있는 칸까지만 넓히거나 올릴 수 있음
  const below = isAboveGround(floor) ? state.open[floor + 1] : null;
  const minL = below ? below.l : 0, maxR = below ? below.r : COLS - 1;
  if (o) {
    if (col < o.l && col >= o.l - 2) { const l = Math.max(0, minL, o.l - 2), r = o.l - 1; if (col >= l && l <= r) return { type: 'side', floor, l, r, cost: horizontalDigCost(floor) }; }
    if (col > o.r && col <= o.r + 2) { const l = o.r + 1, r = Math.min(COLS - 1, maxR, o.r + 2); if (col <= r && l <= r) return { type: 'side', floor, l, r, cost: horizontalDigCost(floor) }; }
    return null;
  }
  const cost = CONFIG_DATA.excavation.floorDigCosts[floor];
  if (!isAboveGround(floor)) {
    if (floor === deepestOpen() + 1 && col >= G.initialColLeft && col <= G.initialColRight) return { type: 'down', floor, l: G.initialColLeft, r: G.initialColRight, cost };
    return null;
  }
  if (below && floor === highestOpen() - 1) {
    const l = Math.max(G.initialColLeft, below.l), r = Math.min(G.initialColRight, below.r);
    if (l <= r && col >= l && col <= r) return { type: 'up', floor, l, r, cost };
  }
  return null;
}
function doDig(di) {
  if (rightNeeded(di)) { SoundFX.error(); showToast(`${rightName(rightNeeded(di))}를 먼저 사야 해요`); return; }
  if (state.gold < di.cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return; }
  state.gold -= di.cost;
  state.tutDug = true;   // 튜토리얼 '넓히기' 단계
  if (di.type === 'down' || di.type === 'up') state.open[di.floor] = { l: di.l, r: di.r };
  else { const o = state.open[di.floor]; o.l = Math.min(o.l, di.l); o.r = Math.max(o.r, di.r); }
  recomputeLayout();
  SoundFX.dig();
  for (let c = di.l; c <= di.r; c++) spawnParticles(colToPxX(c), floorTop(di.floor) + 30, 6, [zoneOfFloor(di.floor).palette.rockHi, PAL.stoneLt, PAL.oakLt]);
  const z = zoneOfFloor(di.floor);
  if (di.type === 'up') {
    showEventBanner('🏗️ 신규 층 증축!', `${floorLabel(di.floor)} • ${z.name}`, z.desc);
    pushNews(`🏗️ ${floorLabel(di.floor)} 증축 완료! 아래층에 계단을 지어 연결해야 손님이 올라올 수 있어요.`);
  } else if (di.type === 'down') {
    showEventBanner('⛏️ 신규 층 개방!', `${floorLabel(di.floor)} • ${z.name}`, z.desc);
    pushNews(`⛏️ ${floorLabel(di.floor)}층 굴착 완료! 계단이나 승강기로 연결해야 손님이 내려올 수 있어요.`);
  } else showToast(di.floor === GROUND ? '🏡 부지 매입 완료!' : `${digIcon(di.floor)} ${floorLabel(di.floor)} 확장 ${digVerb(di.floor)} 완료!`);
  closeModal();
  saveGame();
}
function openDigConfirm(di) {
  const z = zoneOfFloor(di.floor);
  const title = di.type === 'up' ? `🏗️ ${floorLabel(di.floor)} 증축` : di.type === 'down' ? `⛏️ ${floorLabel(di.floor)}층 굴착` : (di.floor === GROUND ? '🏡 지상 부지 매입' : `${digIcon(di.floor)} ${floorLabel(di.floor)} 좌우 확장`);
  openModal(title, `
    <div class="px-card p-2.5 space-y-1">
      <div class="font-bold">${z.name} <span class="text-[10px] px-1 rounded" style="background:${z.palette.badge}">${floorLabel(di.floor)}</span></div>
      <div class="text-[11px] text-[#5c3626]">${z.desc}</div>
      <div class="text-[11px]">${di.type === 'down' || di.type === 'up' ? `새 층을 개방합니다 (${di.r - di.l + 1}칸).` : `${di.r - di.l + 1}칸을 넓힙니다.`}</div>
      ${isAboveGround(di.floor) ? '<div class="text-[10px] text-[#8a5539]">🏗️ 지상층은 바로 아래층이 받치는 칸까지만 넓힐 수 있어요</div>' : ''}
      <div class="font-bold text-sm">공사비: ${fmt(di.cost)}G <span class="text-[10px] font-normal">(보유 ${fmt(state.gold)}G)</span></div>
    </div>
    ${rightsHtml(di)}
    <div class="flex gap-2"><button class="px-btn px-btn-gold flex-1 py-1.5" ${state.gold < di.cost || di.needRight ? 'disabled' : ''} onclick="DG.confirmDig()">${digIcon(di.floor)} ${digVerb(di.floor)}하기</button>
    <button class="px-btn flex-1 py-1.5" onclick="closeModal()">취소</button></div>`);
  pendingDig = di;
}
// 권리 안내 · 구매 버튼 (공사 확인 창)
function rightsHtml(di) {
  const r = rightsOf(), k = di.needRight || (di.type === 'side' ? 'h' : 'v'), c = rightCost(k);
  const now = k === 'v' ? `새 층 ${extraFloors()}/${r.v}개 사용` : `층 너비 최대 ${maxWidthNow()}칸 (처음 ${BASE_W()}칸)`;
  if (!di.needRight) return `<div class="text-[10px] text-[#5c3626] px-1">📜 ${rightName(k)} ${r[k]}단계 • ${now}</div>`;
  return `<div class="px-card p-2 space-y-1 ring-2 ring-[#e0a83a]"><div class="text-[11px] font-bold">📜 ${rightName(k)}가 필요해요</div>
    <div class="text-[10px]">${k === 'v' ? '새 층을 열려면 협회의 증축 허가(권리)를 먼저 사야 해요.' : `이 층은 지금 권리로는 ${maxWidthNow()}칸까지만 넓힐 수 있어요.`} 지금 ${r[k]}단계 • ${now}</div>
    ${c == null ? '<div class="text-[10px] font-bold">더 이상 살 수 있는 권리가 없어요</div>'
      : `<button class="px-btn px-btn-purple w-full py-1 text-[11px]" ${state.gold < c ? 'disabled' : ''} onclick="DG.buyRight('${k}')">📜 ${r[k] + 1}단계 권리 사기 — ${fmt(c)}G</button>`}</div>`;
}
let pendingDig = null;

function placeItem(kind, defId, floor, col) {
  const item = itemOf(kind, defId), w = itemWidth(kind, defId);
  if (!canPlace(w, floor, col, null, defId)) {
    SoundFX.error();
    const why = kind === 'facility' && isStairsDef(defId) && state.open[floor] ? stairsBlockReason(floor, col) : '';
    showToast('🚫 ' + (why || '이 위치에는 배치할 수 없어요')); return false;
  }
  if (state.gold < item.buildCost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  if (item.unique && state.placements.some(p => p.defId === defId)) { showToast('하나만 지을 수 있는 시설입니다'); return false; }
  state.gold -= item.buildCost;
  const p = { uid: state.nextUid++, kind, defId, floor, col, level: 1, totalEarned: 0 };
  if (kind === 'facility' && isStairsDef(defId) && mode && mode.flip) p.flip = true;
  state.placements.push(p);
  recomputeLayout();
  SoundFX.build();
  spawnParticles(cellX(col) + w * TILE_W / 2, floorTop(floor) + 40, 14, [PAL.goldHi, PAL.cream, PAL.oakLt]);
  addFloatingText(cellX(col) + w * TILE_W / 2, floorTop(floor) + 20, `-${item.buildCost}G`, PAL.rubyHi);
  if (kind === 'facility' && FAC_MAP[defId].category !== 'transit') tutorialEvent('build');
  comboHintOnBuild(p);   // 💡 이 시설이 들어가는 숨은 콤보 귀띔 (js/sim.js)
  const st = layoutStats.perPlacement.get(p.uid);
  if (st && st.zoneMatch) showToast(`✨ ${zoneOfFloor(floor).name} 선호 구역 보너스!`);
  if (st && !st.reachable && kind === 'facility' && !isTransit(p)) showToast('⚠️ 계단·승강기로 연결되지 않은 층이에요');
  saveGame();
  return true;
}
function moveItem(uid, floor, col) {
  const p = placementByUid(uid); if (!p) return false;
  const item = itemOf(p.kind, p.defId), w = widthOf(p);
  if (!canPlace(w, floor, col, uid, p.kind === 'facility' ? p.defId : null)) {
    SoundFX.error();
    const why = isStairs(p) && state.open[floor] ? stairsBlockReason(floor, col, uid) : '';
    showToast('🚫 ' + (why || '이 위치로 옮길 수 없어요')); return false;
  }
  if (state.gold < item.moveCost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= item.moveCost;
  p.floor = floor; p.col = col;
  occupantsOf(uid).forEach(a => { a.targetUid = null; a.state = 'walk'; decideNext(a); });
  recomputeLayout();
  SoundFX.build();
  addFloatingText(cellX(col) + w * TILE_W / 2, floorTop(floor) + 20, `이동 -${item.moveCost}G`, PAL.goldHi);
  saveGame();
  return true;
}
function refundOf(p) {
  const item = itemOf(p.kind, p.defId);
  let spent = item.buildCost;
  if (p.kind === 'facility') for (let l = 1; l < p.level; l++) spent += FAC_MAP[p.defId].levels[l].upgradeCost;
  return Math.floor(spent * 0.5);
}
function demolish(uid) {
  const p = placementByUid(uid); if (!p) return;
  if (p.kind === 'facility' && FAC_MAP[p.defId].indestructible) return;
  const refund = refundOf(p);
  state.gold += refund;
  state.placements.splice(state.placements.indexOf(p), 1);
  occupantsOf(uid).forEach(a => { a.targetUid = null; a.state = 'walk'; decideNext(a); });
  recomputeLayout();
  SoundFX.dig();
  showToast(`🗑️ 철거 완료 (+${refund}G 환급)`);
  closeModal();
  saveGame();
}
function upgrade(uid) {
  const p = placementByUid(uid); if (!p) return;
  const def = FAC_MAP[p.defId], next = def.levels[p.level];
  if (!next) return;
  const lock = upgradeLockReason(p);
  if (lock) { SoundFX.error(); showToast('🔒 ' + lock); return; }
  if (state.gold < next.upgradeCost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return; }
  state.gold -= next.upgradeCost;
  p.level++;
  recomputeLayout();
  SoundFX.levelup();
  spawnParticles(cellX(p.col) + def.width * TILE_W / 2, floorTop(p.floor) + 25, 22, [PAL.goldHi, PAL.cream]);
  showToast(`⬆️ ${def.name} Lv.${p.level} 강화 완료!`);
  openPlacementInfo(uid);
  saveGame();
}

function setBanner(text) {
  // 📱 터치: 손가락으로 끌어 위치를 고르고 ✅ 버튼으로 확정 · 화면 가장자리 화살표로 맵 이동
  if (text && placingMode() && touchUI()) text = text.replace('빈 칸을 누르세요', '손가락으로 끌어 옮기고 ✅').replace('새 위치를 클릭', '끌어 옮기고 ✅');
  const ok = $('banner-ok'); if (ok) { ok.classList.toggle('hidden', !(text && placingMode() && touchUI())); ok.textContent = mode && mode.type === 'move' ? '✅ 옮기기' : '✅ 설치'; }
  const pa = $('pan-arrows'); if (pa) pa.classList.toggle('hidden', !(text && placingMode()));
  document.body.classList.toggle('placing', !!(text && placingMode()));
  const fb = $('banner-flip');   // 계단 배치 중에만 ↔️ 좌우 반전 버튼 (모바일엔 R 키가 없으니까)
  if (fb) fb.classList.toggle('hidden', !(text && mode && mode.type === 'place' && mode.kind === 'facility' && isStairsDef(mode.defId)));
  if (!text) { $('placement-banner').classList.add('hidden'); return; }
  $('placement-banner-text').textContent = text;
  $('placement-banner').classList.remove('hidden');
}
function enterPlaceMode(kind, defId) {
  mode = { type: 'place', kind, defId, flip: false };
  if (touchUI()) { const c = screenToWorld(viewW / 2, viewH / 2); hover = cellAt(c.x, c.y); }   // 터치는 화면 가운데에 미리보기
  placeBanner();
}
function placeBanner() {
  const it = itemOf(mode.kind, mode.defId);
  const stairs = mode.kind === 'facility' && isStairsDef(mode.defId);
  setBanner(`🏗️ ${it.icon} ${it.name} 배치 — ${stairs ? `바로 위층과 연결돼요 (시설 위에도 OK) • 방향 ${mode.flip ? '반전' : '기본'}` : '빈 칸을 누르세요'} (${it.buildCost}G)`);
}
// 계단 좌우 반전: 배치 중이면 미리보기 방향, 이미 지은 계단이면 바로 뒤집기 (무료)
function flipStairs(uid) {
  if (uid) {
    const p = placementByUid(uid); if (!p || !isStairs(p)) return;
    p.flip = !p.flip; staticDirty = true; SoundFX.click(); saveGame();
    return;
  }
  if (mode && mode.type === 'place' && mode.kind === 'facility' && isStairsDef(mode.defId)) { mode.flip = !mode.flip; SoundFX.click(); }
}
// 계단 그림: 좌우 반전 지원 · 자기 칸 안에만 그림 (위층 바닥은 건드리지 않음)
const STAIRS_ALPHA = 0.6;
function drawStairs(c, p, b, alpha) {
  const x = cellX(p.col), y = floorTop(p.floor);
  // 계단 몸체는 반투명 (뒤쪽 방이 비쳐 보이게)
  c.globalAlpha = (alpha == null ? 1 : alpha) * STAIRS_ALPHA;
  if (p.flip) { c.save(); c.translate(x + TILE_W, y); c.scale(-1, 1); c.drawImage(b.bg, 0, 0); c.restore(); }
  else c.drawImage(b.bg, x, y);
  c.globalAlpha = 1;
}
function cancelInteractionMode() {
  mode = null;
  setBanner(null);
  $('dock-btn-move').classList.remove('px-btn-gold');
}
function toggleMoveSelectMode() {
  if (mode && (mode.type === 'moveSelect' || mode.type === 'move')) { cancelInteractionMode(); return; }
  mode = { type: 'moveSelect' };
  $('dock-btn-move').classList.add('px-btn-gold');
  setBanner('🔄 옮길 시설·장식을 클릭하세요');
}
function ghostCol(w, col, floor) {
  const o = state.open[floor];
  if (!o) return col;
  return clamp(col - Math.floor((w - 1) / 2), o.l, Math.max(o.l, o.r - w + 1));
}

function drawInteractionOverlay(c) {
  if (!hover) return;
  const { col, floor } = hover;
  const x = cellX(col), y = floorTop(floor);
  const pulse = 0.5 + Math.sin(animTime * 6) * 0.25;
  const ghost = (kind, id, uid, lvl, flip) => {
    const w = itemWidth(kind, id), gc = ghostCol(w, col, floor);
    const ok = canPlace(w, floor, gc, uid, kind === 'facility' ? id : null);
    const b = kind === 'facility' ? getBaked(id, lvl || 1) : getBakedDecor(id, zoneOfFloor(floor));
    if (kind === 'facility' && isStairsDef(id)) drawStairs(c, { col: gc, floor, flip }, b, 0.75);
    else { c.globalAlpha = 0.65; c.drawImage(b.bg, cellX(gc), y); if (b.fg) c.drawImage(b.fg, cellX(gc), y); c.globalAlpha = 1; }
    c.fillStyle = ok ? `rgba(111,214,127,${pulse * 0.35})` : `rgba(255,90,90,${pulse * 0.4})`;
    c.fillRect(cellX(gc), y, w * TILE_W, TILE_H);
    c.strokeStyle = ok ? PAL.emeraldHi : PAL.rubyHi; c.lineWidth = 2;
    c.strokeRect(cellX(gc) + 1, y + 1, w * TILE_W - 2, TILE_H - 2);
    if (kind === 'facility' && FAC_MAP[id].preferredZones.includes(zoneOfFloor(floor).id)) {
      c.font = `bold 8px ${FONT}`; c.textAlign = 'center'; c.fillStyle = PAL.goldHi; c.fillText('★선호 구역', cellX(gc) + w * TILE_W / 2, y + 10);
    }
  };
  if (mode && mode.type === 'place') { ghost(mode.kind, mode.defId, null, 1, mode.flip); return; }
  if (mode && mode.type === 'move') { const p = placementByUid(mode.uid); if (p) ghost(p.kind, p.defId, p.uid, p.level, p.flip); return; }
  const p = occ[floor] && (occ[floor][col] || occS[floor][col]);
  if (p) {
    c.strokeStyle = mode ? PAL.sapphireHi : PAL.goldHi; c.lineWidth = 2;
    c.strokeRect(cellX(p.col) + 1, floorTop(p.floor) + 1, widthOf(p) * TILE_W - 2, TILE_H - 2);
    return;
  }
  if (mode) return;
  const o = state.open[floor];
  if (o && col >= o.l && col <= o.r) {
    c.fillStyle = `rgba(255,245,214,${pulse * 0.18})`; c.fillRect(x, y, TILE_W, TILE_H);
    c.font = `bold 16px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = `rgba(255,230,153,${pulse + 0.2})`;
    c.fillText('+', x + TILE_W / 2, y + TILE_H / 2);
    return;
  }
  const di = digInfo(floor, col);
  if (di) {
    c.fillStyle = `rgba(255,230,153,${pulse * 0.25})`;
    c.fillRect(cellX(di.l), y, (di.r - di.l + 1) * TILE_W, TILE_H);
    c.strokeStyle = PAL.goldHi; c.setLineDash([4, 3]); c.lineWidth = 1;
    c.strokeRect(cellX(di.l) + 0.5, y + 0.5, (di.r - di.l + 1) * TILE_W - 1, TILE_H - 1); c.setLineDash([]);
    c.font = `bold 9px ${FONT}`; c.textAlign = 'center'; c.textBaseline = 'middle';
    const tx = cellX(di.l) + (di.r - di.l + 1) * TILE_W / 2;
    c.lineWidth = 3; c.strokeStyle = PAL.ink;
    const label = `${digIcon(floor)} ${fmt(di.cost)}G`;
    c.strokeText(label, tx, y + TILE_H / 2); c.fillStyle = state.gold >= di.cost ? PAL.goldHi : PAL.rubyHi; c.fillText(label, tx, y + TILE_H / 2);
  }
}

/* =========================================================================
   12. 입력 (드래그 패닝 · 휠/핀치 줌 · 클릭)
   ========================================================================= */
const pointers = new Map();
const placingMode = () => !!(mode && (mode.type === 'place' || mode.type === 'move'));
// 터치 화면인지 (휴대폰·태블릿) — 한 번이라도 손가락으로 누르면 터치로 봄
let lastTouch = false;
const touchUI = () => lastTouch || window.matchMedia('(pointer: coarse)').matches;
let drag = null, pinch = null;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
  if (e.pointerType === 'touch' && !lastTouch) { lastTouch = true; if (mode && placingMode()) setBanner($('placement-banner-text').textContent); }
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), zoom: cam.zoom };
    drag = null;
  } else drag = { sx: e.offsetX, sy: e.offsetY, cx: cam.x, cy: cam.y, z0: cam.zoom, zoom: e.ctrlKey || e.metaKey, moved: false, touch: e.pointerType !== 'mouse' };
});
canvas.addEventListener('pointermove', e => {
  const pt = pointers.get(e.pointerId);
  if (pt) { pt.x = e.offsetX; pt.y = e.offsetY; }
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, clamp(pinch.zoom * d / pinch.d, 0.6, 3));
    return;
  }
  if (drag) {
    const dx = e.offsetX - drag.sx, dy = e.offsetY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true;
    // 드래그 = 화면 이동 · Ctrl(맥은 ⌘)+드래그 = 확대/축소 (위로 끌면 확대, 처음 누른 곳 기준)
    if (drag.moved && drag.zoom) zoomAt(drag.sx, drag.sy, clamp(drag.z0 * Math.exp(-dy * 0.006), 0.6, 3));
    // 시설 설치·옮기기 중에는 화면 고정 — 마우스를 따라 고스트만 움직이고, 손을 뗀 칸에 설치
    else if (drag.moved && !placingMode()) { cam.x = drag.cx - dx / cam.zoom; cam.y = drag.cy - dy / cam.zoom; clampCam(); }
  }
  const w = screenToWorld(e.offsetX, e.offsetY);
  hover = cellAt(w.x, w.y);
});
const endPointer = e => {
  pointers.delete(e.pointerId);
  if (pinch) { if (pointers.size < 2) pinch = null; drag = null; return; }
  // 터치로 배치 중: 손을 떼도 바로 짓지 않음 — 미리보기만 그 칸에 두고 ✅ 버튼으로 확정
  if (drag && drag.touch && placingMode() && e.type === 'pointerup') {
    const w = screenToWorld(e.offsetX, e.offsetY), c = cellAt(w.x, w.y);
    if (c) hover = c;
    drag = null; return;
  }
  if (drag && (!drag.moved || placingMode() && !drag.zoom) && e.type === 'pointerup') {
    const w = screenToWorld(e.offsetX, e.offsetY);
    hover = cellAt(w.x, w.y);
    onWorldClick(w.x, w.y);
  }
  drag = null;
};
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', endPointer);
canvas.addEventListener('pointerleave', () => { if (!drag && !(placingMode() && touchUI())) hover = null; });
// ✅ 설치/옮기기 확정 (터치용 버튼)
function confirmPlacement() {
  if (!placingMode()) return;
  if (!hover) { showToast('👆 먼저 손가락으로 놓을 곳을 골라 주세요'); return; }
  onWorldClick(cellX(hover.col) + TILE_W / 2, floorTop(hover.floor) + TILE_H / 2);
}
// ◀▲▶▼ 화면 가장자리 화살표: 누르고 있는 동안 맵 이동 (배치 중에는 손가락이 시설을 옮기니까)
let panHold = null;
function panStart(dx, dy, ev) {
  if (ev) { ev.preventDefault(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch (e) { /* 무시 */ } }
  panStop();
  let t0 = performance.now(), held = 0;
  const step = now => {
    if (!panHold) return;
    const dt = Math.min(0.05, (now - t0) / 1000); t0 = now; held += dt;
    const sp = (held < 0.35 ? 260 : 520) / cam.zoom;   // 꾹 누르면 빨라짐
    cam.x += dx * sp * dt; cam.y += dy * sp * dt; clampCam();
    panHold.raf = requestAnimationFrame(step);
  };
  cam.x += dx * 24 / cam.zoom; cam.y += dy * 24 / cam.zoom; clampCam();   // 짧게 눌러도 조금은 움직임
  panHold = { raf: requestAnimationFrame(step) };
}
function panStop() { if (panHold) { cancelAnimationFrame(panHold.raf); panHold = null; } }
['pointerup', 'pointercancel'].forEach(ev => document.addEventListener(ev, panStop));
canvas.addEventListener('wheel', e => {
  e.preventDefault();
  zoomAt(e.offsetX, e.offsetY, clamp(cam.zoom * (e.deltaY < 0 ? 1.12 : 1 / 1.12), 0.6, 3));
}, { passive: false });
function zoomAt(sx, sy, z) {
  const w = screenToWorld(sx, sy);
  cam.zoom = z;
  cam.x = w.x - sx / z; cam.y = w.y - sy / z;
  clampCam();
  updateZoomUI();
}
function setZoom(z) { zoomAt(viewW / 2, viewH / 2, z); SoundFX.click(); }
function updateZoomUI() {
  [['zoom-1', 1], ['zoom-1.5', 1.5], ['zoom-2', 2]].forEach(([id, v]) => {
    const el = $(id); if (el) el.classList.toggle('px-btn-gold', Math.abs(cam.zoom - v) < 0.13);
  });
}
function setSpeed(s) {
  // 배속(2▶·4▶)은 1회차 클리어 후(2회차부터) 해금
  if (s > 1 && typeof speedUnlocked === 'function' && !speedUnlocked()) { SoundFX.error(); showToast('⏩ 배속은 1회차를 클리어하면(2회차부터) 해금돼요'); return; }
  speed = s;
  [0, 1, 2, 4].forEach(v => $('spd-' + v).classList.toggle('px-btn-gold', v === s));
  SoundFX.click();
}
// 🔊 효과음 · 🎵 배경음 켜기/끄기 (설정에 저장, 저장 기록과 무관)
function syncSoundButtons() {
  $('btn-mute').textContent = state.muted ? '🔇' : '🔊';
  $('btn-bgm').textContent = gameSettings.bgmMuted ? '🎵✕' : '🎵';
  $('btn-bgm').classList.toggle('px-btn-gold', !gameSettings.bgmMuted);
}
function toggleMute() { state.muted = gameSettings.muted = !state.muted; saveSettings(); Audio8.applyVolumes(); syncSoundButtons(); SoundFX.click(); saveGame(); }
function toggleBgm() { SoundFX.unlock(); gameSettings.bgmMuted = !gameSettings.bgmMuted; saveSettings(); Audio8.applyVolumes(); syncSoundButtons(); SoundFX.click(); }
// 🎵 버튼 → 소리 조절 창 (배경음·효과음 음량 막대 + 켜기/끄기). 바깥을 누르면 닫힘
function openSoundPanel() {
  SoundFX.unlock();
  let el = $('sound-pop');
  if (el) { el.remove(); return; }
  el = document.createElement('div');
  el.id = 'sound-pop'; el.className = 'px-parch';
  const r = $('btn-bgm').getBoundingClientRect();
  const w = 250, left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w));
  el.style.cssText = `position:fixed;z-index:60;top:${Math.round(r.bottom + 6)}px;left:${Math.round(left)}px;width:${w}px;padding:8px 10px;font-size:12px`;
  document.body.appendChild(el);
  renderSoundPanel();
  setTimeout(() => document.addEventListener('pointerdown', function off(ev) {
    const p = $('sound-pop');
    if (!p) { document.removeEventListener('pointerdown', off, true); return; }
    if (p.contains(ev.target) || ev.target.closest('#btn-bgm')) return;
    p.remove(); document.removeEventListener('pointerdown', off, true);
  }, true), 0);
}
function renderSoundPanel() {
  const el = $('sound-pop'); if (!el) return;
  const row = (mk, vk, label, ic) => {
    const off = mk === 'muted' ? state.muted : gameSettings[mk];
    return `<div style="display:flex;align-items:center;gap:6px;margin:4px 0">
      <span style="width:62px;font-weight:bold;white-space:nowrap">${ic} ${label}</span>
      <input type="range" min="0" max="100" step="5" value="${Math.round(gameSettings[vk] * 100)}" style="flex:1;min-width:0;accent-color:#d99a2b" ${off ? 'disabled' : ''}
        oninput="soundVol('${vk}', this.value)" onchange="soundVolDone('${vk}')">
      <span id="snd-${vk}" style="width:28px;text-align:right">${Math.round(gameSettings[vk] * 100)}</span>
      <button class="px-btn ${off ? '' : 'px-btn-gold'} px-1.5 py-0.5 text-[10px]" onclick="soundToggle('${mk}')">${off ? '🔇' : ic}</button></div>`;
  };
  el.innerHTML = `<div style="font-weight:bold;margin-bottom:2px">🎚️ 소리 조절</div>${row('bgmMuted', 'bgmVol', '배경음', '🎵')}${row('muted', 'sfxVol', '효과음', '🔊')}`;
}
function soundVol(k, v) {
  gameSettings[k] = v / 100; Audio8.applyVolumes();
  const n = $('snd-' + k); if (n) n.textContent = v;
}
function soundVolDone(k) { saveSettings(); if (k === 'sfxVol') SoundFX.coin(); }
function soundToggle(mk) { if (mk === 'muted') toggleMute(); else toggleBgm(); renderSoundPanel(); }
function focusCameraZone(z) {
  const rc = state.placements.find(p => p.defId === 'guild_reception');
  const midX = colToPxX(rc ? rc.col : 8, 2);
  if (z === 'top') centerOn(midX, floorTop(GROUND) + TILE_H / 2);
  else if (z === 'bottom') centerOn(midX, floorTop(deepestOpen()) + TILE_H / 2);
  else centerOn(WORLD_W / 2, (floorTop(highestOpen()) + floorTop(deepestOpen() + 1)) / 2);
}
function focusFirstUnreachable() {
  const p = placementByUid(layoutStats.unreachable[0]);
  if (!p) return;
  centerOn(cellX(p.col) + widthOf(p) * TILE_W / 2, floorTop(p.floor) + TILE_H / 2);
  showToast('⚠️ 이 층부터 1F까지 층마다 계단(바로 위층과 연결)이나 승강기를 이어 주세요');
}

function onWorldClick(wx, wy) {
  SoundFX.unlock();
  const cell = cellAt(wx, wy);
  if (mode && mode.type === 'place') {
    if (!cell) return;
    const w = itemWidth(mode.kind, mode.defId);
    const ok = placeItem(mode.kind, mode.defId, cell.floor, ghostCol(w, cell.col, cell.floor));
    if (ok && (mode.kind === 'facility' && FAC_MAP[mode.defId].category !== 'transit' || state.gold < itemOf(mode.kind, mode.defId).buildCost)) cancelInteractionMode();
    return;
  }
  if (mode && mode.type === 'moveSelect') {
    if (!cell) return;
    // 계단과 시설이 겹친 칸은 시설 우선 (겹친 계단은 시설 정보 창의 🪜 버튼에서 옮길 수 있음)
    const p = occ[cell.floor][cell.col] || occS[cell.floor][cell.col];
    if (p) { mode = { type: 'move', uid: p.uid }; hover = { col: p.col + Math.floor((widthOf(p) - 1) / 2), floor: p.floor }; const it = itemOf(p.kind, p.defId); setBanner(`🔄 ${it.icon} ${it.name} — 새 위치를 클릭 (${it.moveCost}G)`); SoundFX.click(); }
    return;
  }
  if (mode && mode.type === 'move') {
    if (!cell) return;
    const p = placementByUid(mode.uid);
    if (p && moveItem(p.uid, cell.floor, ghostCol(widthOf(p), cell.col, cell.floor))) { mode = { type: 'moveSelect' }; setBanner('🔄 옮길 시설·장식을 클릭하세요 (완료: 취소)'); }
    return;
  }
  // 캐릭터(용병·영웅·소속 용병) 클릭이 시설 클릭보다 우선
  const ag = agentAt(wx, wy);
  if (ag) { SoundFX.click(); openAgentInfo(ag); return; }
  if (!cell) return;
  const p = occ[cell.floor][cell.col] || occS[cell.floor][cell.col];
  if (p) { SoundFX.click(); openPlacementInfo(p.uid); return; }
  const o = state.open[cell.floor];
  if (o && cell.col >= o.l && cell.col <= o.r) { SoundFX.click(); openBuildCatalog('facility', cell); return; }
  const di = digInfo(cell.floor, cell.col);
  if (di) { SoundFX.click(); openDigConfirm(di); }
  else if (isAboveGround(cell.floor)) showToast('🏗️ 증축은 맨 위층 바로 위, 아래층이 받치는 칸에만 할 수 있어요');
  else if (cell.floor !== GROUND || !o) showToast('⛏️ 열려 있는 칸과 맞닿은 곳부터 굴착할 수 있어요');
}
document.addEventListener('keydown', e => {
  if (typeof inTitle !== 'undefined' && inTitle) return;
  // 🔓 해금 팝업이 열려 있으면 Enter·Space·Esc 는 [확인] (게임 재개는 팝업이 닫힐 때)
  if (typeof unlockPopupOpen === 'function' && unlockPopupOpen()) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') { e.preventDefault(); confirmUnlock(); }
    return;
  }
  if (e.key === 'Escape') { if (!$('modal-overlay').classList.contains('hidden')) { if (!window.modalLocked) closeModal(); } else cancelInteractionMode(); }
  if (e.target && e.target.tagName === 'INPUT') return;
  if (e.key === ' ') { setSpeed(speed === 0 ? 1 : 0); e.preventDefault(); }
  if (e.key === 'r' || e.key === 'R') { flipStairs(); if (mode && mode.type === 'place') placeBanner(); }   // PC 단축키 (화면에는 ↔️ 버튼)
});
