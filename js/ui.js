// ui.js — 모달 창·카탈로그·도크 메뉴·튜토리얼·HUD·전역 바인딩


/* =========================================================================
   13. 모달 / 토스트 / 배너 / 뉴스
   ========================================================================= */
window.modalLocked = false;
let modalRefresher = null, modalOpenedAt = 0;
// 터치 기기에서 모달을 연 그 탭이 곧바로 카드를 눌러버리는 '고스트 클릭' 방지
$('modal-overlay').addEventListener('click', e => { if (performance.now() - modalOpenedAt < 400) { e.stopPropagation(); e.preventDefault(); } }, true);
function openModal(title, html, opts = {}) {
  if ($('modal-overlay').classList.contains('hidden')) modalOpenedAt = performance.now();
  $('modal-title').textContent = title;
  $('modal-body').innerHTML = html;
  $('modal-overlay').classList.remove('hidden');
  window.modalLocked = !!opts.locked;
  $('modal-close-btn').classList.toggle('hidden', !!opts.locked);
  modalRefresher = opts.refresh || null;
}
function closeModal() {
  $('modal-overlay').classList.add('hidden');
  window.modalLocked = false;
  modalRefresher = null;
}
let toastT = null;
function showToast(msg) {
  const el = $('toast-box');
  el.textContent = msg; el.classList.remove('hidden');
  el.classList.remove('anim-pop'); void el.offsetWidth; el.classList.add('anim-pop');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.add('hidden'), 2200);
}
let bannerT = null;
function showEventBanner(top, title, sub) {
  $('event-banner-top').textContent = top; $('event-banner-title').textContent = title; $('event-banner-sub').textContent = sub || '';
  const el = $('event-banner');
  el.classList.remove('hidden', 'anim-pop'); void el.offsetWidth; el.classList.add('anim-pop');
  clearTimeout(bannerT); bannerT = setTimeout(() => el.classList.add('hidden'), 3600);
}
/* 🔓 해금 팝업 — 새 시설·장식·손님·용병 직업이 열리면 게임을 잠깐 멈추고 보여 줌. [확인]을 누르면 닫히고 원래 배속으로
   (여러 개가 연달아 열리면 차례로 하나씩) */
const unlockQueue = [];
let unlockResume = null;   // 팝업을 띄우기 전 배속
const UNLOCK_KIND = { facility: '🏗️ 새 시설', decoration: '🌿 새 장식', guest: '👥 새 손님', class: '🗡️ 새 용병 직업' };
function syncSpeedButtons() { [0, 1, 2, 4].forEach(v => { const el = $('spd-' + v); if (el) el.classList.toggle('px-btn-gold', v === speed); }); }
function showUnlockPopup(items, reason) {
  if (window.BALANCE_SIM) return;   // 밸런스 시뮬레이션 중에는 멈추지 않음
  unlockQueue.push({ items, reason });
  if (unlockQueue.length === 1) openUnlockPopup();
}
function unlockCard({ kind, it }) {
  let info = '';
  if (kind === 'facility') {
    const lv = it.levels[0];
    info = `${it.width}칸 • 건설 ${fmt(it.buildCost)}G${it.interaction ? ` • 💰${lv.income}/회` : ''} • ✨${lv.charm}${it.guildStats ? ' • ' + guildStatText(it.guildStats) : ''}`;
  } else if (kind === 'decoration') info = `1칸 • ${fmt(it.buildCost)}G • 주변 8칸 시설 매력+${it.aura.charmAdd} 만족+${it.aura.satisfactionAdd}`;
  else if (kind === 'guest') info = `좋아하는 것: ${Object.entries(it.needs).sort((a, b) => b[1] - a[1]).map(([k]) => NEED_ICON[k] || k).join(' ')} • 지출 ×${it.spendMult}`;
  else if (kind === 'class') info = `공격 ×${it.bias.atk} · 방어 ×${it.bias.def} · 체력 ×${it.bias.hp}`;
  return `<div class="px-card p-2 flex gap-2 items-start"><div style="font-size:26px;line-height:1">${it.icon || '❔'}</div>
    <div class="flex-1 min-w-0"><div class="text-[10px] font-bold text-[#6b35a8]">${UNLOCK_KIND[kind]}</div><b>${it.name}</b>
    <div class="text-[10px] text-[#5c3626]">${info}</div><div class="text-[10px] leading-snug">${it.desc || ''}</div></div></div>`;
}
function openUnlockPopup() {
  const e = unlockQueue[0]; if (!e) return;
  if (unlockResume == null) unlockResume = speed;
  speed = 0; syncSpeedButtons();
  const where = e.items.some(x => x.kind === 'facility' || x.kind === 'decoration') ? '🏗️ 건설 카탈로그' : '📖 도감';
  $('unlock-popup-body').innerHTML = `${e.reason ? `<div class="px-card p-2 text-[11px] text-center">${e.reason}</div>` : ''}
    ${e.items.map(unlockCard).join('')}
    <div class="text-[10px] text-center text-[#5c3626]">⏸ 게임이 잠깐 멈췄어요 — ${where}에서 다시 볼 수 있어요${unlockQueue.length > 1 ? ` • 남은 알림 ${unlockQueue.length - 1}개` : ''}</div>`;
  $('unlock-popup').classList.remove('hidden');
  SoundFX.fanfare();
}
function confirmUnlock() {
  SoundFX.click();
  unlockQueue.shift();
  if (unlockQueue.length) { openUnlockPopup(); return; }
  $('unlock-popup').classList.add('hidden');
  if (speed === 0 && unlockResume != null) speed = unlockResume;
  unlockResume = null; syncSpeedButtons();
}
const unlockPopupOpen = () => !$('unlock-popup').classList.contains('hidden');
function clearUnlockPopups() { unlockQueue.length = 0; unlockResume = null; $('unlock-popup').classList.add('hidden'); }
const newsLog = [];
function pushNews(msg) {
  newsLog.unshift(msg); if (newsLog.length > 30) newsLog.pop();
  const el = $('news-ticker'); if (el) { el.textContent = msg; el.title = msg; }
}
const zoneName = id => (CONFIG_DATA.zones.find(z => z.id === id) || { name: id }).name;
const bar = (v, max, col) => `<div class="w-full h-2 rounded bg-[#c9b285] border border-[#241724] overflow-hidden"><div style="width:${clamp(v / max * 100, 0, 100)}%;background:${col}" class="h-full"></div></div>`;

/* 건설 카탈로그 */
let catalogTarget = null, catalogKind = 'facility';
function openBuildCatalog(kind, target) {
  if (mode) cancelInteractionMode();
  catalogKind = kind; catalogTarget = target || null;
  renderCatalog();
}
function catalogCard(kind, it) {
  const unlocked = isUnlocked(it);
  const built = it.unique && state.placements.some(p => p.defId === it.id);
  const afford = state.gold >= it.buildCost;
  const disabled = !unlocked || built;
  let stats = '', extra = '';
  if (kind === 'facility') {
    const lv = it.levels[0];
    stats = it.category === 'transit'
      ? `${it.transit.kind === 'teleporter' ? '전송진끼리 순간이동' : it.transit.kind === 'stairs' ? '바로 위층과 연결 · 시설과 겹치기 가능' : '같은 열로 위아래 연속 배치'} • 속도 ×${it.transit.speedMult}`
      : !it.interaction ? `${it.width}칸 • 🌼관상용 (손님 이용 없음) • ✨${lv.charm} • 유지 ${lv.upkeep}/일`
      : `${it.width}칸 • 💰${lv.income}/회 • ✨${lv.charm} • 유지 ${lv.upkeep}/일 • 👥${it.capacity}`;
    if (it.guildStats) extra += `<div class="text-[10px] text-[#3566b8] font-bold">길드 스탯 ${guildStatText(it.guildStats)}</div>`;
    if (it.floorAura) extra += `<div class="text-[10px] text-[#6b35a8]">🌟 같은 층 모든 시설: 매력+${it.floorAura.charmAdd || 0} 만족+${it.floorAura.satisfactionAdd || 0}${it.floorAura.incomeMult ? ` 수익×${it.floorAura.incomeMult}` : ''}</div>`;
    if (it.preferredZones.length) extra += `<div class="text-[10px] text-[#2f8243]">★ 선호: ${it.preferredZones.map(zoneName).join('·')}</div>`;
  } else {
    stats = `1칸 • ✨${it.charm} • 주변 8칸(상하좌우·대각선) 시설: 매력+${it.aura.charmAdd} 만족+${it.aura.satisfactionAdd}${it.aura.incomeMult > 1 ? ` 수익×${it.aura.incomeMult}` : ''}`;
  }
  return `<button class="px-card w-full text-left p-2 flex gap-2 items-start hover:brightness-105 ${disabled ? 'opacity-50' : ''}" ${disabled ? 'disabled' : ''} onclick="DG.chooseBuild('${kind}','${it.id}')">
    <div class="text-xl leading-none pt-0.5">${unlocked ? it.icon : '🔒'}</div>
    <div class="flex-1 min-w-0">
      <div class="flex items-center justify-between gap-1"><b class="truncate">${it.name}</b><span class="font-bold shrink-0 ${afford ? 'text-[#5c3626]' : 'text-[#b8323f]'}">${fmt(it.buildCost)}G</span></div>
      <div class="text-[10px] text-[#5c3626]">${stats}</div>
      <div class="text-[10px] leading-snug">${it.desc}</div>
      ${extra}
      ${!unlocked ? `<div class="text-[10px] font-bold text-[#b8323f]">${lockReason(it)}</div>` : ''}${built ? '<div class="text-[10px] font-bold text-[#8a5539]">이미 건설됨</div>' : ''}
    </div></button>`;
}
function renderCatalog() {
  const tabs = [['facility', '🏗️ 시설'], ['decoration', '🌿 장식'], ['transit', '🪜 이동']];
  let body = `<div class="flex gap-1">${tabs.map(([k, n]) => `<button class="px-btn ${k === catalogKind ? 'px-btn-gold' : ''} px-2 py-1 text-[11px] flex-1" onclick="DG.catalogTab('${k}')">${n}</button>`).join('')}</div>`;
  if (catalogTarget) body += `<div class="text-[10px] text-[#5c3626]">📍 ${floorLabel(catalogTarget.floor)} ${zoneOfFloor(catalogTarget.floor).name} — 선택하면 이 칸에 바로 짓습니다</div>`;
  else body += `<div class="text-[10px] text-[#5c3626]">💡 맵의 빈 칸(+)을 직접 눌러도 건설할 수 있어요 • 보유 ${fmt(state.gold)}G</div>`;
  // 잠긴 시설·장식은 목록에서 숨김 (개수만 알려줌)
  const lockedNote = n => n ? `<div class="px-card p-2 text-[10px] text-[#6b35a8]">🔒 아직 모르는 ${catalogKind === 'decoration' ? '장식' : '시설'} <b>${n}개</b> — ⚔️토벌 · 🎖️등급 상승 · 😊손님 만족 · 🧳가끔 들르는 떠돌이 상인에게서 해금돼요 (📖 도감에서 조건 확인)</div>` : '';
  if (catalogKind === 'facility') {
    const all = FACILITIES_DATA.facilities.filter(f => f.category !== 'transit');
    [[1, '1칸 소형'], [2, '2칸 표준'], [3, '3칸 랜드마크'], [4, '4칸 특수 시설']].forEach(([w, label]) => {
      const list = all.filter(f => f.width === w && isUnlocked(f));
      if (list.length) body += `<div class="font-bold text-[11px] pt-1">${label} (${list.length})</div><div class="grid sm:grid-cols-2 gap-1.5">${list.map(f => catalogCard('facility', f)).join('')}</div>`;
    });
    body += lockedNote(all.filter(f => !isUnlocked(f)).length);
  } else if (catalogKind === 'transit') {
    const all = FACILITIES_DATA.facilities.filter(f => f.category === 'transit');
    body += `<div class="px-card p-2 text-[10px]">🪜 <b>계단</b>은 내려갈 층에만 지으면 <b>바로 위층</b>과 연결돼요 (예: B1에 계단 1개 → 1F↔B1, 2F로 올라가려면 1F에 계단 1개 → 1F↔2F). 시설 위에 겹쳐 지을 수 있고, 배치 중 <b>R</b> 키로 좌우 반전!<br>🛗 <b>승강기</b>는 같은 열에 위아래로 이어 쌓아야 연결됩니다.</div>`;
    body += `<div class="grid sm:grid-cols-2 gap-1.5">${all.filter(isUnlocked).map(f => catalogCard('facility', f)).join('')}</div>`;
    body += lockedNote(all.filter(f => !isUnlocked(f)).length);
  } else {
    const all = DECORATIONS_DATA.decorations;
    body += `<div class="grid sm:grid-cols-2 gap-1.5">${all.filter(isUnlocked).map(d => catalogCard('decoration', d)).join('')}</div>`;
    body += lockedNote(all.filter(d => !isUnlocked(d)).length);
  }
  openModal('🏗️ 건설 카탈로그', body);
}
function chooseBuild(kind, id) {
  const it = itemOf(kind, id), w = itemWidth(kind, id);
  if (state.gold < it.buildCost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return; }
  closeModal();
  if (catalogTarget) {
    const t = catalogTarget;
    for (let c = t.col; c >= t.col - w + 1; c--) if (canPlace(w, t.floor, c, null, kind === 'facility' ? id : null)) { placeItem(kind, id, t.floor, c); catalogTarget = null; return; }
    showToast('↔️ 이 칸엔 공간이 부족해요 — 다른 위치를 클릭하세요');
  }
  catalogTarget = null;
  enterPlaceMode(kind, id);
}

/* 배치물 정보 */
function openPlacementInfo(uid) {
  const p = placementByUid(uid); if (!p) return;
  const st = layoutStats.perPlacement.get(uid);
  const zone = zoneOfFloor(p.floor);
  if (p.kind === 'decoration') {
    const d = DEC_MAP[p.defId];
    openModal(`${d.icon} ${d.name}`, `
      <div class="px-card p-2.5 space-y-1"><div class="text-[11px]">${d.desc}</div>
      <div>✨ 매력 ${st.charm} • ${floorLabel(p.floor)} ${zone.name}</div></div>
      <div class="flex gap-2"><button class="px-btn flex-1 py-1.5" onclick="DG.startMove(${uid})">🔄 이동 (${d.moveCost}G)</button>
      <button class="px-btn px-btn-red flex-1 py-1.5" onclick="DG.demolish(${uid})">🗑️ 철거 (+${refundOf(p)}G)</button></div>`);
    return;
  }
  const def = FAC_MAP[p.defId], lv = levelOf(p), next = def.levels[p.level];
  const users = occupantsOf(uid).length;
  const combos = st.combos.map(id => `<span class="inline-block px-1 rounded bg-[#d89eff] text-[#241724] text-[10px] font-bold mr-1">🔗${COMBO_MAP[id].name}</span>`).join('');
  const statFx = def.interaction && def.interaction.statEffects;
  const isT = def.category === 'transit';
  openModal(`${def.icon} ${def.name}${isT ? '' : ` Lv.${p.level}`}`, `
    <div class="px-card p-2.5 space-y-1.5">
      <div class="text-[11px]">${def.desc}</div>
      <div class="flex flex-wrap gap-1 text-[10px]">
        <span class="px-1 rounded" style="background:${zone.palette.badge}">${floorLabel(p.floor)} ${zone.name}</span>
        ${st.zoneMatch ? '<span class="px-1 rounded bg-[#7ed68e]">★ 선호 구역 보너스</span>' : ''}
        ${st.auras ? `<span class="px-1 rounded bg-[#ffc2de]">🌿 장식 오라 ×${st.auras}</span>` : ''}
        ${!st.reachable ? '<span class="px-1 rounded bg-[#ff7070] text-white">⚠️ 단절됨 (손님 접근 불가)</span>' : ''}
      </div>
      ${isT ? `<div>이동 속도 ×${def.transit.speedMult} • ${def.transit.kind === 'teleporter' ? '다른 전송진과 연결' : def.transit.kind === 'stairs' ? `${p.floor > 0 ? floorLabel(p.floor - 1) + '과 연결' : '⚠️ 맨 위층 계단은 연결할 위층이 없어요'}` : '같은 열 위아래 칸과 연결'}</div>` : `
      <div class="grid grid-cols-2 gap-x-2 gap-y-0.5">
        <div>💰 1회 수익 <b>${Math.round(lv.income * st.incomeMult)}G</b> <span class="text-[10px]">(×${st.incomeMult.toFixed(2)})</span></div>
        <div>✨ 매력 <b>${st.charm}</b></div>
        <div>🧾 유지비 <b>${lv.upkeep}G/일</b></div>
        <div>👥 이용 <b>${users}/${def.capacity}</b></div>
        <div>⏱️ 이용 시간 ${def.useDurationSec}초</div>
        <div>📈 누적 <b>${fmt(p.totalEarned || 0)}G</b></div>
      </div>
      ${statFx ? `<div class="text-[10px]">전속 모험가 단련: ATK+${statFx.atk} DEF+${statFx.def} HP+${statFx.hp} (×${st.statGainMult.toFixed(2)})</div>` : ''}
      ${def.guildStats ? (() => { const f = facGuildStats(p); return `<div class="text-[10px] text-[#3566b8] font-bold">길드 스탯 기여 ${guildStatText(Object.fromEntries(Object.entries(f.stats).map(([k, v]) => [k, Math.round(v)])))}${f.comboAdd ? ` <span class="text-[#b8781d]">(⭐콤보 +${f.comboAdd} 포함)</span>` : ''}${next ? ' (강화하면 더 올라요)' : ''}</div>`; })() : ''}
      ${def.floorAura ? `<div class="text-[10px] text-[#6b35a8]">🌟 같은 층(${floorLabel(p.floor)}) 모든 시설에 매력+${def.floorAura.charmAdd || 0} 만족+${def.floorAura.satisfactionAdd || 0}${def.floorAura.incomeMult ? ` 수익×${def.floorAura.incomeMult}` : ''}</div>` : ''}`}
      ${combos ? `<div>${combos}</div>` : ''}
    </div>
    <div class="flex gap-1.5">
      ${!isT && next && upgradeLockReason(p) ? `<div class="flex-1 text-center text-[11px] font-bold py-1.5 text-[#b8323f]">🔒 ${upgradeLockReason(p)}</div>` : !isT && next ? `<button class="px-btn px-btn-gold flex-1 py-1.5" ${state.gold < next.upgradeCost ? 'disabled' : ''} onclick="DG.upgrade(${uid})">⬆️ Lv.${p.level + 1} (${fmt(next.upgradeCost)}G)<div class="text-[9px] font-normal">수익 ${lv.income}→${next.income} • 매력 ${lv.charm}→${next.charm}</div></button>` : (!isT ? '<div class="flex-1 text-center text-[11px] font-bold py-1.5">⭐ 최대 레벨</div>' : '')}
      <button class="px-btn flex-1 py-1.5" onclick="DG.startMove(${uid})">🔄 이동 (${def.moveCost}G)</button>
      ${isStairs(p) ? `<button class="px-btn flex-1 py-1.5" onclick="DG.flipStairs(${uid})">↔️ 좌우 반전</button>` : ''}
      ${def.indestructible ? '' : `<button class="px-btn px-btn-red flex-1 py-1.5" onclick="DG.demolish(${uid})">🗑️ 철거 (+${refundOf(p)}G)</button>`}
    </div>
    ${stairsUnder(p).map(s => `<button class="px-btn w-full py-1 text-[11px]" onclick="DG.openPlacement(${s.uid})">🪜 이 시설과 겹친 계단 (${floorLabel(s.floor)} ${s.col - p.col + 1}번째 칸) 보기</button>`).join('')}`);
}
const stairsUnder = p => (isStairs(p) ? [] : state.placements.filter(s => isStairs(s) && s.floor === p.floor && s.col >= p.col && s.col < p.col + widthOf(p)));
function startMove(uid) {
  closeModal();
  const p = placementByUid(uid); if (!p) return;
  mode = { type: 'move', uid };
  $('dock-btn-move').classList.add('px-btn-gold');
  const it = itemOf(p.kind, p.defId);
  setBanner(`🔄 ${it.icon} ${it.name} — 새 위치를 클릭 (${it.moveCost}G)`);
}

/* 도크 모달 */
let partySel = new Set(), selExp = null, jsonView = 'facilities';
function openDockModal(kind) {
  if (mode) cancelInteractionMode();
  SoundFX.click();
  const R = { exclusive: renderExclusive, subjugation: renderSubjugation, synergy: renderSynergy, heroes: renderHeroes, ranking: renderRanking, devtools: renderDevtools, manage: renderManage }[kind];
  if (R) R();
}
const statLine = e => `⚔️공격 ${e.atk.toFixed(1)} • 🛡️방어 ${e.def.toFixed(1)} • ❤️체력 ${e.hp.toFixed(0)} • 🍀운 ${(e.luck || 0).toFixed(1)} • <b>전투력 ${powerOf(e)}</b>`;
function exclRow(e, actions, where) {
  const c = e.heroId ? { icon: HERO_MAP[e.heroId].icon, name: '영웅 용병' } : CLASS_MAP[e.cls];
  const state2 = where || (e.away ? '<span class="text-[#6b35a8]">⚔️ 원정 중</span>' : e.injured > 0 ? `<span class="text-[#b8323f]">🩹 요양 ${e.injured}일</span>` : '<span class="text-[#2f8243]">🏠 길드</span>');
  return `<div class="px-card p-2 flex items-center gap-2">
    <div class="text-lg">${c.icon}</div>
    <div class="flex-1 min-w-0"><div class="flex justify-between gap-1"><b class="truncate">${e.name} <span class="text-[10px] font-normal">${e.heroId ? c.name : ''}</span></b><span class="text-[10px] shrink-0">${state2}</span></div>
    <div class="text-[10px]">${statLine(e)}</div></div>
    ${actions || ''}</div>`;
}
let mercModalSig = '';
const mercSig = () => visitingMercs().map(a => a.id).join(',') + '|' + state.exclusives.length;
/* 🛡️ 용병단 창 — 탭: 소속 용병 · 방문 용병 · 직업 도감 / 목록에서 고르면 아래에 초상화 + 스탯창 */
let mercTab = 'roster', mercSel = null;   // mercSel: 'e:소속ID' 또는 'a:에이전트ID'
// 소속 용병의 겉모습 (게임 화면과 같은 도트)
function exclLook(e) {
  const a = agents.find(x => x.role === 'excl' && x.exclId === e.id);
  if (a) return Object.assign({}, agentLook(a), { ui: true, badge: false });
  let look;
  if (e.heroId) { const h = HERO_MAP[e.heroId]; look = { hat: h.hat, color: h.color, hi: h.hi, hair: h.hair, weapon: h.weapon, cape: h.cape, style: h.style ?? 1 }; }
  else { const c = CLASS_MAP[e.cls]; look = { hat: c.hat, cloth: e.cloth || null, color: c.color, hi: c.hi, hair: e.hair || PAL.walnut, weapon: e.weapon || c.weapon, style: e.style || 0 }; }
  return Object.assign(lookOpts(Object.assign({ role: 'excl', heroId: e.heroId || null, crown: !!e.heroId }, look)), { ui: true });
}
const mercStatusText = e => (e.away ? '⚔️ 원정 중' : e.injured > 0 ? `🩹 요양 ${e.injured}일` : '🏠 길드');
// 직업 성향 막대 (공격·방어·체력·운 배율)
const biasBars = b => [['⚔️공격', b.atk, '#d9534f'], ['🛡️방어', b.def, '#3f7fd0'], ['❤️체력', b.hp, '#52b867'], ['🍀운', b.luck || 1, '#e0a83a']]
  .map(([n, v, c]) => `<div class="text-[10px] flex justify-between"><span>${n}</span><span>×${v}</span></div>${bar(v, 1.5, c)}`).join('');
function mercListRow(key, icon, name, sub, right, selected) {
  return `<button class="px-card w-full text-left px-2 py-1 flex items-center gap-2 ${selected ? 'ring-2 ring-[#f2bd41]' : ''}" onclick="DG.mercSelect('${key}')">
    <span class="text-base">${icon}</span><span class="flex-1 min-w-0"><b class="truncate">${name}</b> <span class="text-[10px]">${sub}</span></span><span class="text-[10px] shrink-0">${right}</span></button>`;
}
function renderExclusive() {
  const full = regularExclCount() >= exclCapacity(), vis = visitingMercs();
  const heroOffer = agents.filter(a => a.role === 'hero' && state.heroes[a.heroId] && state.heroes[a.heroId].offer).map(a => {
    const h = HERO_MAP[a.heroId];
    return `<div class="px-card p-2 ring-2 ring-[#f2bd41] flex items-center gap-2"><div class="text-lg">${h.icon}</div><div class="flex-1 text-[11px]"><b>${h.name}</b> — 고용 제안 가능!<div class="text-[10px]">성공률 ${Math.round(heroHireChance(h) * 100)}% • ${fmt(heroHireCost(h))}G</div></div>
      <button class="px-btn px-btn-gold px-1.5 py-1 text-[10px]" ${state.gold < heroHireCost(h) ? 'disabled' : ''} onclick="DG.hireHero('${h.id}')">🤝 제안</button></div>`;
  }).join('');
  const clsUn = EXCL_CLASSES.filter(isUnlocked).length;
  const tabs = [['roster', `🛡️ 소속 ${regularExclCount()}/${exclCapacity()}`], ['visit', `🍺 방문 ${vis.length}`], ['classes', `📖 직업 ${clsUn}/${EXCL_CLASSES.length}`]];
  let body = '', detail = '', portrait = null;
  if (mercTab === 'roster') {
    const list = state.exclusives.slice().sort((x, y) => powerOf(y) - powerOf(x));
    if (!list.some(e => 'e:' + e.id === mercSel)) mercSel = list.length ? 'e:' + list[0].id : null;
    body = list.map(e => { const c = e.heroId ? { icon: HERO_MAP[e.heroId].icon, name: '영웅' } : CLASS_MAP[e.cls]; return mercListRow('e:' + e.id, c.icon, e.name, e.heroId ? c.name : '', `💪${powerOf(e)} · ${mercStatusText(e)}`, mercSel === 'e:' + e.id); }).join('')
      || '<div class="px-card p-2 text-[11px] text-[#5c3626]">아직 소속 용병이 없어요. [🍺 방문] 탭에서 길드에 들른 용병을 고용하세요.</div>';
    const e = mercSel && exclById(+mercSel.slice(2));
    if (e) {
      const c = e.heroId ? { icon: HERO_MAP[e.heroId].icon, name: '영웅 용병', desc: HERO_MAP[e.heroId].desc } : CLASS_MAP[e.cls];
      const a = agents.find(x => x.role === 'excl' && x.exclId === e.id);
      portrait = exclLook(e);
      detail = `<div class="px-card p-2 flex gap-2 items-start">${portraitCanvas()}<div class="flex-1 min-w-0 space-y-0.5">
          <div class="flex justify-between gap-1"><b>${e.name}</b><span class="text-[10px]">${mercStatusText(e)}</span></div>
          <div class="text-[10px] text-[#5c3626]">${c.icon} ${c.name} • 전투력 <b>${powerOf(e)}</b></div>
          <div class="text-[10px] leading-snug">${c.desc || ''}</div>
          ${classTraitHtml(exclCls(e))}${e.heroId ? heroSkillHtml(HERO_MAP[e.heroId]) : ''}</div></div>
        ${statBlock(e, 0, true)}
        ${gearBlock(e)}
        <div class="flex gap-1.5">${a ? `<button class="px-btn flex-1 py-1 text-[11px]" onclick="DG.focusAgent(${a.id})">📍 위치 보기</button>` : ''}
          ${e.heroId || e.away ? '' : `<button class="px-btn px-btn-red flex-1 py-1 text-[11px]" onclick="DG.dismiss(${e.id})" title="해고하면 장비도 함께 사라져요">해고</button>`}</div>`;
    }
  } else if (mercTab === 'visit') {
    if (!vis.some(a => 'a:' + a.id === mercSel)) mercSel = vis.length ? 'a:' + vis[0].id : null;
    body = vis.map(a => mercListRow('a:' + a.id, CLASS_MAP[a.merc.cls].icon, a.merc.name, '',`💪${powerOf(a.merc)} · ${fmt(a.merc.cost)}G`, mercSel === 'a:' + a.id)).join('')
      || `<div class="px-card p-2 text-[10px] text-[#5c3626]">지금 길드에 머무는 용병이 없어요. 용병은 수시로 찾아오며, 머리 위에 <b>🗡️파란 배지</b>가 있어요.</div>`;
    const a = mercSel && vis.find(x => 'a:' + x.id === mercSel);
    if (a) {
      const m = a.merc, c = CLASS_MAP[m.cls];
      portrait = Object.assign({}, agentLook(a), { ui: true, badge: false });
      detail = `<div class="px-card p-2 flex gap-2 items-start">${portraitCanvas()}<div class="flex-1 min-w-0 space-y-0.5">
          <div class="flex justify-between gap-1"><b>${m.name}</b><span class="text-[10px]">${a.leaving ? '🚪 떠나는 중' : `🍺 ${floorLabel(a.floor)}`}</span></div>
          <div class="text-[10px] text-[#5c3626]">${c.icon} ${c.name} • 고용비 ${fmt(m.cost)}G</div>
          ${satHtml(a.sat, '만족해서 떠나면 직업 해금에 반영')}</div></div>
        ${statBlock(m, 0, true)}
        <div class="flex gap-1.5"><button class="px-btn flex-1 py-1 text-[11px]" onclick="DG.focusAgent(${a.id})">📍 위치</button>
          <button class="px-btn px-btn-green flex-1 py-1 text-[11px]" ${full || state.gold < m.cost ? 'disabled' : ''} onclick="DG.hireMerc(${a.id})">🛡️ ${fmt(m.cost)}G 고용</button></div>
        ${full ? '<div class="text-[10px] text-[#b8323f]">⚠️ 정원이 가득 찼어요 (등급이 오르면 늘어나요)</div>' : ''}`;
    }
  } else {
    body = EXCL_CLASSES.map(c => {
      const un = isUnlocked(c), met = (state.mercLeft || {})[c.id] || 0, hp = mercHappyOf(c.id);
      const opens = EXCL_CLASSES.filter(x => x.unlock && x.unlock.type === 'mercSat' && x.unlock.cls === c.id && !isUnlocked(x));
      return `<div class="px-card p-2 space-y-1 ${un ? '' : 'opacity-60'}">
        <div class="flex justify-between"><b>${un ? c.icon + ' ' + c.name : '🔒 ???'}</b><span class="text-[10px]">${un ? '찾아옴' : '잠김'}</span></div>
        ${un ? `<div class="text-[10px] leading-snug">${c.desc || ''}</div>${biasBars(c.bias)}
          <div class="text-[10px]">만난 용병 ${met}명 • 😊 만족 ${hp >= 999 ? '-' : hp}명</div>
          ${opens.map(x => `<div class="text-[10px] text-[#6b35a8]">🔓 다음: ??? — ${lockReason(x)}</div>`).join('')}`
          : `<div class="text-[10px] font-bold text-[#b8323f]">${lockReason(c)}</div>`}</div>`;
    }).join('');
  }
  mercModalSig = mercSig();
  openModal('🛡️ 용병단', `
    <div class="text-[11px] px-card p-2">용병은 길드에 <b>머무는 동안만 고용</b>할 수 있어요. 고용한 용병은 시설에서 단련하고 <b>⚔️ 토벌</b>에 나섭니다. 새 직업의 용병은 지금 오는 용병을 <b>만족시키면</b> 찾아와요 (용병은 손님보다 만족도가 천천히 올라요).
    <div class="mt-1 text-[10px]">정원 <b>${regularExclCount()}/${exclCapacity()}</b> (등급이 오르면 증가, 영웅 별도) • 전투력 = ${powerFormula()}</div></div>
    ${heroOffer}
    <div class="flex gap-1">${tabs.map(([k, n]) => `<button class="px-btn ${k === mercTab ? 'px-btn-gold' : ''} px-2 py-1 text-[11px] flex-1" onclick="DG.mercTab('${k}')">${n}</button>`).join('')}</div>
    ${mercTab === 'classes' ? `<div class="grid sm:grid-cols-2 gap-1.5">${body}</div>` : `<div class="space-y-1">${body}</div>${detail ? `<div class="font-bold text-[11px] pt-1">📊 선택한 용병</div>${detail}` : ''}`}`, { refresh: renderExclusive });
  if (portrait) drawPortrait($('agent-portrait'), portrait);
}
/* 캐릭터 정보창 — 손님: 이름(직업)·좋아하는 것·이번 방문·만족도 / 용병·영웅·소속 용병: + 스탯창 토글 */
let agentStatsOpen = false;
const TAG_NAME = { rest: '♨️휴식', lodging: '🛏️숙박', combat: '⚔️전투', food: '🍖음식', equipment: '🗡️장비', landmark: '🏛️랜드마크', entertainment: '🎲오락', social: '🍻사교', nature: '🌿자연', intel: '📰정보', mana: '✨마법', luxury: '💎고급', alchemy: '🧪연금', training: '🏋️훈련', sanitation: '🚻위생', shop: '🛍️상점', basic: '기본', decor: '🌼장식', light: '🔥조명' };
const tagName = t => TAG_NAME[t] || t;
const needLabel = k => `${NEED_ICON[k] || ''}${(GAME_DATA.guests.needNames || {})[k] || k}`;
const portraitCanvas = () => '<canvas id="agent-portrait" width="46" height="46" class="rounded border-2 border-[#241724] bg-[#2f2338] shrink-0" style="image-rendering:pixelated;width:72px;height:72px"></canvas>';
function drawAgentPortrait(a) { drawPortrait($('agent-portrait'), Object.assign({}, agentLook(a), { ui: true, badge: false })); }
// ⚒️ 장비 칸 (용병단 → 소속 용병 상세)
function gearBlock(e) {
  const locked = state.tierIdx < tierIdxOf(GEAR.unlockRank), max = gearMax();
  const perText = s => Object.entries(s.per).map(([k, v]) => `${{ atk: '공격', def: '방어', hp: '체력', luck: '운' }[k]}+${v}`).join(' ');
  const rows = GEAR.slots.map(s => {
    const lv = gearLv(e, s.id), cost = gearCost(e, s.id), atMax = lv >= max;
    const btn = locked ? '' : lv >= 10 ? '<span class="text-[10px] font-bold">⭐ 최고</span>'
      : atMax ? `<span class="text-[10px] text-[#b8323f] font-bold">🔒 ${RANK_ORDER.find(r => (GEAR.maxByRank[r] || 0) > lv) || 'S'}등급</span>`
      : `<button class="px-btn px-btn-gold px-1.5 py-0.5 text-[10px] shrink-0" ${state.gold < cost ? 'disabled' : ''} onclick="DG.gearUp(${e.id},'${s.id}')">⚒️ +${lv + 1} ${fmt(cost)}G</button>`;
    return `<div class="flex items-center gap-1.5 text-[10px]">${gearIconHtml(e, s)}<span class="flex-1 min-w-0"><b>${gearName(e, s.id)}</b><span class="block text-[#5c3626]">단계마다 ${perText(s)}</span></span>${btn}</div>`;
  }).join('');
  return `<div class="px-card p-2 space-y-1"><div class="flex justify-between text-[11px] font-bold"><span class="flex items-center gap-1">${gearArtImg('icon_smithy', 18) || '⚒️'} 장비</span><span class="text-[10px] font-normal">${locked ? `🔒 협회 ${GEAR.unlockRank}등급부터` : `최대 +${max} (등급이 오르면 늘어요)${hasSmithy() ? ' · 🔨대장간 할인' : ''}`}</span></div>${rows}</div>`;
}
// 장비·숙소 그림 (data/gearart.js) — 없으면 이모지
const GEAR_ART = ((GAME_DATA.gearart || {}).img) || {};
function gearArtImg(key, size, style) {
  const src = GEAR_ART[key];
  return src ? `<img src="${src}" width="${size}" height="${size}" style="image-rendering:pixelated;flex-shrink:0;${style || ''}" alt="">` : '';
}
// 단계가 오를수록 테두리 빛: 강철(은빛) → 미스릴(하늘) → 오리하르콘(주황) → 전설(보라·금)
function gearTierFx(lv) {
  if (lv >= 9) return 'filter:drop-shadow(0 0 2px #c86bff) drop-shadow(0 0 1px #fff3a0)';
  if (lv >= 7) return 'filter:drop-shadow(0 0 2px #ffae2e)';
  if (lv >= 5) return 'filter:drop-shadow(0 0 2px #4fd8ff)';
  if (lv >= 3) return 'filter:brightness(1.12) drop-shadow(0 0 1px #ffffff)';
  return lv ? '' : 'opacity:.7';
}
function gearIconHtml(e, s) {
  const lv = gearLv(e, s.id), cls = gearCls(e);
  return gearArtImg(`${s.id}_${cls}`, 32, gearTierFx(lv)) || gearArtImg(`${s.id}_warrior`, 32, gearTierFx(lv)) || `<span class="text-base">${s.icon}</span>`;
}
function heroRoomImgHtml(lv) {
  const src = GEAR_ART['room_' + lv];
  return src ? `<img src="${src}" width="96" height="54" style="image-rendering:pixelated;flex-shrink:0;border:2px solid #3b2418;border-radius:2px" alt="">` : '<span class="text-base">🏠</span>';
}// 🏠 영웅 숙소 칸 (영웅 창 → 합류한 영웅)
function heroRoomBlock(h) {
  const lv = roomLv(h.id), cost = HROOM.costs[lv];
  const eff = lv ? `능력치 +${Math.round(lv * HROOM.statPct * 100)}% · ${h.likes.map(tagName).join('·')} 시설 수입 +${Math.round(lv * HROOM.likedIncomePct * 100)}%${lv >= 5 ? ` · 만족 +${HROOM.lv5SatBonus}` : ''}` : '아직 꾸미지 않았어요';
  return `<div class="px-card p-1.5 flex items-center gap-1.5 text-[10px]">${heroRoomImgHtml(lv)}<span class="flex-1 min-w-0"><b>${HROOM.names[lv] || 'Lv.' + lv} (Lv.${lv}/${HROOM.costs.length})</b><span class="block text-[#2f8243]">${eff}</span></span>
    ${cost == null ? '<span class="font-bold">⭐ 최고</span>' : `<button class="px-btn px-btn-gold px-1.5 py-0.5 text-[10px] shrink-0" ${state.gold < cost ? 'disabled' : ''} onclick="DG.heroRoom('${h.id}')">🏠 Lv.${lv + 1} ${fmt(cost)}G</button>`}</div>`;
}
// 스탯창 (접기/펼치기) — 막대는 전투력 기여도(스탯 × 가중치)
function statBlock(e, agentId, alwaysOpen) {
  const open = alwaysOpen || agentStatsOpen;
  // 실제 능력치 = 기본 + 장비·영웅 숙소 보너스 (보너스는 초록 글씨로 따로 표시)
  const s = effStats(e), b = bonusStats(e);
  const rows = [['⚔️ 공격', s.atk, POWER_W.atk, '#d9534f', b.atk], ['🛡️ 방어', s.def, POWER_W.def, '#3f7fd0', b.def], ['❤️ 체력', s.hp, POWER_W.hp, '#52b867', b.hp], ['🍀 운', s.luck || 0, POWER_W.luck, '#e0a83a', b.luck]];
  const btn = alwaysOpen ? '' : `<button class="px-btn w-full py-1 text-[11px]" onclick="DG.toggleAgentStats(${agentId})">📊 스탯 ${open ? '접기 ▲' : '보기 ▼'} • 전투력 <b>${powerOf(e)}</b></button>`;
  if (!open) return btn;
  const maxV = Math.max(1, ...rows.map(r => r[1] * r[2]));
  return btn + `<div class="px-card p-2 space-y-1">${rows.map(([n, v, w, c, bo]) => `<div class="text-[10px] flex justify-between"><span>${n} <b>${v.toFixed(1)}</b>${bo > 0.05 ? ` <span style="color:#2f8243">(+${bo.toFixed(1)})</span>` : ''}</span><span>×${w} = ${(v * w).toFixed(1)}</span></div>${bar(v * w, maxV, c)}`).join('')}
    <div class="text-[10px] text-[#5c3626]">전투력 = ${powerFormula()} = <b>${powerOf(e)}</b></div></div>`;
}
// 이번 방문: ✅ 채운 욕구 · ⏳ 남은 욕구 · ❌ 못 채운 욕구
function visitNeedsHtml(a) {
  const icons = list => list.map(k => NEED_ICON[k] || (k === 'any' ? '🎲' : '❔')).join(' ') || '-';
  const left = [...(a.targetUid && a.curNeed ? [a.curNeed] : []), ...a.needs];
  return `<div class="text-[10px]">이번 방문: ✅ ${icons(a.doneNeeds || [])} &nbsp;⏳ ${icons(left)}${(a.missNeeds || []).length ? ` &nbsp;❌ ${icons(a.missNeeds)}` : ''}</div>`;
}
function satHtml(sat, note) {
  const v = clamp(sat, 0, 100);
  return `<div class="text-[10px] flex justify-between"><span>만족도 <b style="color:${satColor(v)}">${satFace(v)} ${Math.round(v)}</b>/100</span><span class="text-[#6b35a8]">${note || ''}</span></div>${bar(v, 100, satColor(v))}`;
}
const whereHtml = a => (a.leaving ? '🚪 떠나는 중' : a.state === 'use' && a.targetUid && placementByUid(a.targetUid) ? `${FAC_MAP[placementByUid(a.targetUid).defId].icon} ${floorLabel(a.floor)} 이용 중` : `🚶 ${floorLabel(a.floor)}`);
function openAgentInfo(a) {
  if (a.role === 'peddler') { renderPeddler(); return; }
  if (a.role === 'guest' || a.role === 'merc') tutorialEvent('agentInfo');
  const head = (body) => `<div class="px-card p-2 flex gap-2 items-start">${portraitCanvas()}<div class="flex-1 min-w-0 space-y-1">${body}</div></div>`;
  const maxNote = a.maxed ? '💯 만족! (해금에 반영)' : '100이 되면 😊 만족 손님';
  if (a.role === 'guest') {
    const g = GUEST_MAP[a.typeId];
    const likes = Object.entries(g.needs).sort((x, y) => y[1] - x[1]).map(([k, w]) => `<span class="inline-block px-1 mr-1 rounded bg-[#f4e7c8] border border-[#c9b285]">${needLabel(k)} ${'★'.repeat(Math.min(4, w))}</span>`).join('');
    openModal(`${g.icon} ${a.name}`, head(`
        <div class="flex justify-between gap-1"><b>${a.name}</b><span class="text-[10px] shrink-0">${whereHtml(a)}</span></div>
        <div class="text-[10px] text-[#5c3626]">직업: ${g.icon} ${g.name} • 지출 ×${g.spendMult}</div>
        <div class="text-[10px] leading-snug">${g.desc || ''}</div>`)
      + `<div class="px-card p-2 space-y-1">
        <div class="text-[11px] font-bold">💗 좋아하는 것</div><div class="text-[10px] leading-relaxed">${likes}</div>
        ${visitNeedsHtml(a)}
        ${satHtml(a.sat, maxNote)}
        <div class="text-[10px] text-[#5c3626]">이 손님 유형: 방문 ${fmt(guestVisitsOf(g.id))} • 😊 만족 ${fmt(happyOf(g.id))}명</div></div>`);
    drawAgentPortrait(a);
    return;
  }
  if (a.role === 'merc' && a.merc) {
    const m = a.merc, c = CLASS_MAP[m.cls], full = regularExclCount() >= exclCapacity();
    openModal(`${c.icon} ${m.name} 용병`, head(`
        <div class="flex justify-between gap-1"><b>${m.name}</b><span class="text-[10px] shrink-0">${whereHtml(a)}</span></div>
        <div class="text-[10px] text-[#5c3626]">직업: ${c.icon} ${c.name} • 고용비 ${fmt(m.cost)}G</div>
        ${classTraitHtml(m.cls)}${visitNeedsHtml(a)}${satHtml(a.sat, maxNote)}`)
      + statBlock(m, a.id)
      + `<div class="text-[10px] px-card p-2">${full ? '⚠️ 용병단 정원이 가득 찼어요. 등급을 올리거나 소속 용병을 해고하세요.' : '길드를 떠나기 전에 고용하세요! 만족도 100(만족)이면 같은 직업의 영웅을 소개해 줄 수도 있어요.'}</div>
      <button class="px-btn px-btn-green w-full py-1.5" ${full || state.gold < m.cost ? 'disabled' : ''} onclick="DG.hireMerc(${a.id})">🛡️ ${fmt(m.cost)}G에 고용하기</button>`);
    drawAgentPortrait(a);
    return;
  }
  if (a.role === 'hero') {
    const h = HERO_MAP[a.heroId], hs = state.heroes[a.heroId], c = CLASS_MAP[h.cls];
    openModal(`${h.icon} ${h.name}`, head(`
        <div class="flex justify-between gap-1"><b>${h.name}</b><span class="text-[10px] shrink-0">${whereHtml(a)}</span></div>
        <div class="text-[10px] text-[#5c3626]">영웅 ${c ? c.icon + ' ' + c.name : ''} • 좋아하는 시설: ${h.likes.map(tagName).join(' · ')}</div>
        <div class="text-[10px] leading-snug">${h.desc}</div>
        ${heroSkillHtml(h)}
        ${satHtml(hs.sat, hs.offer ? '🤝 제안 가능' : '100이면 고용 제안')}`)
      + statBlock({ atk: h.stats.atk, def: h.stats.def, hp: h.stats.hp, luck: h.stats.luck }, a.id)
      + (hs.offer ? `<div class="text-[10px] px-card p-2">협상 성공률 <b>${Math.round(heroHireChance(h) * 100)}%</b> • 실패해도 골드는 들지 않지만 영웅이 떠납니다 (만족도 유지)</div>
        <button class="px-btn px-btn-gold w-full py-1.5" ${state.gold < heroHireCost(h) ? 'disabled' : ''} onclick="DG.hireHero('${h.id}')">🤝 ${fmt(heroHireCost(h))}G로 고용 제안</button>`
      : '<div class="text-[10px] px-card p-2">좋아하는 시설을 이용하게 해서 만족도 100을 채우면 고용을 제안할 수 있어요.</div>'));
    drawAgentPortrait(a);
    return;
  }
  if (a.role === 'excl') {
    const e = exclById(a.exclId); if (!e) return;
    const c = e.heroId ? { icon: HERO_MAP[e.heroId].icon, name: '영웅 용병' } : CLASS_MAP[e.cls];
    const st = e.away ? '⚔️ 원정 중' : e.injured > 0 ? `🩹 요양 ${e.injured}일` : whereHtml(a);
    openModal(`🛡️ ${e.name}`, head(`
        <div class="flex justify-between gap-1"><b>${e.name}</b><span class="text-[10px] shrink-0">${st}</span></div>
        <div class="text-[10px] text-[#5c3626]">소속 용병 • ${c.icon} ${c.name}</div>
        <div class="text-[10px]">길드 시설에서 단련하며 스탯이 올라요 (훈련·장비 시설은 공격·방어·체력, 오락·고급 시설은 운)</div>`)
      + statBlock(e, a.id));
    drawAgentPortrait(a);
  }
}
// 떠돌이 상인 좌판: 'merchant' 해금 시설 설계도 판매
function renderPeddler() {
  const a = peddlerAgent();
  if (!a) { closeModal(); showToast('🧳 상인이 이미 떠났어요'); return; }
  const items = a.stock.map(id => FAC_MAP[id]).filter(Boolean);
  const rows = items.map(f => {
    const price = f.unlock.price || 0;
    return `<div class="px-card p-2 flex items-center gap-2"><div class="text-xl">${f.icon}</div>
      <div class="flex-1 min-w-0"><b>${f.name}</b> <span class="text-[10px]">${f.width}칸 • 건설비 ${fmt(f.buildCost)}G</span><div class="text-[10px] leading-snug">${f.desc}</div></div>
      <button class="px-btn px-btn-gold px-1.5 py-1 text-[10px]" ${state.gold < price ? 'disabled' : ''} onclick="DG.buyPeddler('${f.id}')">설계도 구매<br>${fmt(price)}G</button></div>`;
  }).join('') || '<div class="px-card p-2 text-[11px]">오늘 가져온 설계도는 다 팔렸어! 다음에 또 들를게.</div>';
  // 📜 콤보 레시피: 이름만 공개, 사면 조합이 콤보 도감에 적힘
  const recs = (a.recipes || []).map(id => COMBO_MAP[id]).filter(Boolean).map(cb => {
    const price = recipePrice(cb);
    return `<div class="px-card p-2 flex items-center gap-2"><div class="text-xl">📜</div>
      <div class="flex-1 min-w-0"><b>콤보 레시피 「${cb.name}」</b><div class="text-[10px] leading-snug">${cb.description}</div><div class="text-[10px] text-[#2f8243]">수익 ×${cb.bonuses.incomeMult} • 매력 +${cb.bonuses.charmAdd} • 만족 +${cb.bonuses.satisfactionAdd}</div></div>
      <button class="px-btn px-btn-purple px-1.5 py-1 text-[10px]" ${state.gold < price ? 'disabled' : ''} onclick="DG.buyRecipe('${cb.id}')">레시피 구매<br>${fmt(price)}G</button></div>`;
  }).join('');
  openModal(`🧳 ${PEDDLER.name}의 좌판`, `<div class="px-card p-2 text-[11px]">"흐흐, 어디서도 못 구하는 시설 설계도와 비밀 조합법이라네." — 설계도를 사면 <b>건설 카탈로그</b>에 시설이, 📜레시피를 사면 <b>🔗 콤보 도감</b>에 조합이 적혀요. 상인은 <b>${Math.max(0, Math.ceil(a.stayLeft))}초</b> 뒤 떠납니다 (보유 ${fmt(state.gold)}G)<div class="text-[10px] text-[#6b35a8] mt-0.5">🎖️ 길드 등급이 오를수록 더 귀한 설계도·레시피를 가져와요 (지금 ${CONFIG_DATA.ranks[state.tierIdx].tier}등급용)</div></div>
    <div class="font-bold text-[11px]">🏗️ 시설 설계도</div>${rows}${recs ? `<div class="font-bold text-[11px] pt-1">📜 콤보 레시피</div>${recs}` : ''}`, { refresh: renderPeddler });
}
/* ⚔️ 토벌 창 — 위쪽 지역 탭 → 지도(입구에서 위로: 잡몹 → 중간 보스 → 보스) → 고른 단계의 토벌대 편성 */
let winEst = { key: '', p: 0 }, subjRestShown = false, subjRegion = null;
function stageWinRate(st, members) {
  const key = st.id + '|' + members.map(e => e.id + ':' + powerOf(e)).join(',') + '|' + gmBonus().partyPowerMult + '|' + staffEffect('powerMult');
  if (winEst.key !== key) winEst = { key, p: estimateWin(members, st.enemies, 60) };
  return winEst.p;
}
function enemyLine(st) {
  const n = {}; st.enemies.forEach(id => { n[id] = (n[id] || 0) + 1; });
  return Object.entries(n).map(([id, c]) => `${MON_MAP[id].icon}${MON_MAP[id].name}${c > 1 ? '×' + c : ''}`).join(' · ');
}
const SKILL_TXT = { aoe: '3번째 공격마다 전체 공격', power: '3번째 공격마다 강타' };
// 지도 위 단계 자리 (가로·세로 비율) — 아래 입구에서 위로 올라감
const MAP_NODES = [[0.5, 0.78], [0.27, 0.47], [0.66, 0.17]];
const mapBgCache = {};
function regionMapUrl(reg) {
  const im = battleArtImg('maps', reg.id); if (im) return im.src;
  if (mapBgCache[reg.id]) return mapBgCache[reg.id];
  const W = 160, H = 100, cv = newCanvas(W, H), c = cv.getContext('2d'), th = reg.theme;
  c.fillStyle = shade(th.ground, -0.08); c.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { const x = (i * 37 + (i >> 3)) % W, y = (i * 53 + (i * i) % 17) % H; c.fillStyle = shade(th.ground, ((i * 7) % 5 - 2) * 0.05); c.fillRect(x, y, 2 + (i % 3), 1 + (i % 2)); }
  c.fillStyle = shade(th.sky, -0.25); c.fillRect(0, 0, W, 6); c.fillStyle = shade(th.sky, 0.05); for (let x = 0; x < W; x += 8) c.fillRect(x, 5, 6, 2);
  const pts = [[W / 2, H + 2], ...MAP_NODES.map(([px, py]) => [px * W, py * H])];
  const nearPath = (x, y) => pts.some(([px, py]) => Math.hypot(px - x, py - y) < 14);
  for (let i = 0; i < 22; i++) {
    const x = (i * 61 + 11) % (W - 6), y = 10 + (i * 29) % (H - 18); if (nearPath(x, y)) continue;
    c.fillStyle = shade(th.ground, -0.4); c.fillRect(x, y + 4, 6, 2);
    c.fillStyle = i % 4 ? shade(th.ground, 0.22) : th.accent; c.fillRect(x + 1, y + 1, 4, 3); c.fillRect(x + 2, y, 2, 1);
  }
  for (let s = 0; s < pts.length - 1; s++) {
    const [x0, y0] = pts[s], [x1, y1] = pts[s + 1], n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 4);
    for (let i = 1; i < n; i++) { const q = i / n, x = x0 + (x1 - x0) * q + Math.sin(q * Math.PI) * 5, y = y0 + (y1 - y0) * q;
      c.fillStyle = shade(th.ground, -0.35); c.fillRect(Math.round(x) - 1, Math.round(y), 3, 2); c.fillStyle = shade(th.ground, 0.4); c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
  }
  return (mapBgCache[reg.id] = cv.toDataURL());
}
// 고른 단계 표시용 도트 노란 원 (20×20, 검은 테두리 + 노란 고리) — 한 번만 만들어 둠
let pixelRingCache = null;
function pixelRingUrl() {
  if (pixelRingCache) return pixelRingCache;
  const N = 20, cv = newCanvas(N, N), c = cv.getContext('2d'), m = (N - 1) / 2;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const d = Math.hypot(x - m, y - m);
    const col = d >= 9.3 ? null : d >= 8.3 ? '#241724' : d >= 6.6 ? (d < 7.4 && y < m ? '#ffe699' : '#f2bd41') : d >= 5.7 ? '#241724' : null;
    if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
  }
  return (pixelRingCache = cv.toDataURL());
}
// 지역을 열면 바로 다음에 할 단계를 골라 둠
function nextStageOf(reg) { return reg.stages.find(s => stageAvailable(s) && !state.cleared[s.id]) || [...reg.stages].reverse().find(stageAvailable) || null; }
function renderSubjugation() {
  const rest = state.expRest > 0, rr = EXP_CFG.repeatRewardMult;
  subjRestShown = rest;
  if (!subjRegion || !EXP_MAP[subjRegion]) subjRegion = (selExp && STAGE_REGION[selExp] ? STAGE_REGION[selExp].id : null) || ([...EXPEDITIONS_DATA].reverse().find(regionAvailable) || EXPEDITIONS_DATA[0]).id;
  const reg = EXP_MAP[subjRegion], rOk = regionAvailable(reg);
  if (selExp && (!STAGE_MAP[selExp] || STAGE_REGION[selExp] !== reg || !stageAvailable(STAGE_MAP[selExp]))) selExp = null;
  if (!selExp && rOk) { const nx = nextStageOf(reg); selExp = nx ? nx.id : null; }
  let html = rest ? `<div class="px-card p-2 text-[11px]">🏕️ 토벌대 재정비 중 — <b>${Math.ceil(state.expRest)}초</b> 뒤 다시 출정할 수 있어요</div>` : '';
  // 지역 탭
  html += `<div class="subj-tabs">${EXPEDITIONS_DATA.map(r => {
    const ok = regionAvailable(r), boss = MON_MAP[r.stages[r.stages.length - 1].enemies[0]];
    return `<button class="subj-tab ${r.id === subjRegion ? 'is-on' : ''} ${ok ? '' : 'is-locked'}" onclick="DG.subjRegion('${r.id}')">${state.cleared[r.id] ? '🏆' : ok ? boss.icon : '🔒'}<span>${r.name}</span></button>`;
  }).join('')}</div>`;
  // 지도
  const unl = [...reg.unlocksFac.map(id => FAC_MAP[id] && FAC_MAP[id].icon + FAC_MAP[id].name), ...reg.unlocksDec.map(id => DEC_MAP[id] && DEC_MAP[id].icon + DEC_MAP[id].name), ...reg.unlocksGuest.map(id => GUEST_MAP[id] && '👤' + GUEST_MAP[id].name)].filter(Boolean);
  const hasArt = !!battleArtImg('maps', reg.id);
  html += `<div class="subj-map ${hasArt ? 'has-art' : ''}" style="background-image:url(${regionMapUrl(reg)});--ring:url(${pixelRingUrl()})">
    <div class="subj-map-title">${reg.name}<small>📍${reg.floorLabel} · ${reg.reqTier}등급부터</small></div>
    ${reg.stages.map((st, i) => {
      const ok = stageAvailable(st), cnt = state.cleared[st.id] || 0, k = STAGE_KIND[st.kind];
      const icon = MON_MAP[st.kind === 'mob' ? st.enemies[0] : st.enemies.find(x => MON_MAP[x].size === st.kind)].icon;
      // 지도 그림이 있으면 그 그림의 빈터 자리(지역 mapNodes), 없으면 코드 지도 기본 자리
      const [x, y] = (battleArtImg('maps', reg.id) && reg.mapNodes && reg.mapNodes[i]) || MAP_NODES[i];
      return `<button class="subj-node kind-${st.kind} ${cnt ? 'is-done' : ok ? 'is-open' : 'is-locked'} ${selExp === st.id ? 'is-sel' : ''}" style="left:${x * 100}%;top:${y * 100}%" ${ok ? `onclick="DG.selectExp('${st.id}')"` : ''}>
        <span class="subj-node-ic">${ok ? icon : '🔒'}</span><span class="subj-node-lb">${hasArt && !ok ? '🔒 ' : ''}${k.label}${cnt ? ' ✅' : ''}<b>${st.name}</b></span></button>`;
    }).join('')}
    ${rOk ? '' : `<div class="subj-map-lock">🔒 ${stageLockText(reg.stages[0])}</div>`}
  </div>
  ${unl.length ? `<div class="text-[10px] text-[#6b35a8] px-1">${state.cleared[reg.id] ? '✅ 해금 완료' : '👑 보스 첫 토벌 시 해금'}: ${unl.join(', ')}</div>` : ''}`;
  // 고른 단계 + 편성
  const avail = state.exclusives.filter(e => !e.away && e.injured <= 0);
  partySel.forEach(id => { if (!avail.find(e => e.id === id)) partySel.delete(id); });
  [...partySel].slice(partyMaxOf(reg)).forEach(id => partySel.delete(id));   // 인원이 적은 지역으로 바꾸면 넘치는 대원은 빼기
  const members = [...partySel].map(exclById).filter(Boolean);
  if (selExp) {
    const st = STAGE_MAP[selExp], k = STAGE_KIND[st.kind], cnt = state.cleared[st.id] || 0;
    const pct = members.length ? Math.round(stageWinRate(st, members) * 100) : 0;
    const mons = [...new Set(st.enemies)].map(id => MON_MAP[id]);
    html += `<div class="px-card p-2 space-y-1">
      <div class="flex justify-between gap-1 items-center"><b>${k.icon} ${k.label} · ${st.name}</b><span class="text-[10px] shrink-0">보상 ${fmt(Math.round(st.rewardGold * (cnt ? rr.gold : 1)))}G ★${Math.round(st.rewardFame * (cnt ? rr.fame : 1))}${cnt ? ' (재토벌)' : ''}</span></div>
      <div class="text-[10px] leading-snug">${st.desc}</div>
      ${mons.map(m => { const n = st.enemies.filter(x => x === m.id).length; return `<div class="text-[10px]">${m.icon} <b>${m.name}</b>${n > 1 ? ' ×' + n : ''} — ⚔️${m.atk} 🛡️${m.def} ❤️${m.hp} ⏱️${m.spd}초${m.skill ? ` • ✨${m.skillName || ''} (${SKILL_TXT[m.skill]})` : ''}</div>`; }).join('')}
      <div class="text-[10px] font-bold pt-1">👥 토벌대 (최대 ${partyMaxOf(reg)}명${partyMaxOf(reg) > (EXP_CFG.partyMax || 3) ? ' 🆕' : ''} — 눌러서 넣고 빼기)</div>
      <div class="subj-party">${avail.length ? avail.sort((x, y) => powerOf(y) - powerOf(x)).map(e => {
        const cc = classCombat(exclCls(e)), on = partySel.has(e.id);
        return `<button class="subj-chip ${on ? 'is-on' : ''}" onclick="DG.toggleParty(${e.id})"><span>${e.heroId ? HERO_MAP[e.heroId].icon : CLASS_MAP[e.cls].icon}</span><b>${e.name}</b><small>💪${powerOf(e)}${cc.role ? ' · ' + cc.role : ''}</small></button>`;
      }).join('') : '<div class="text-[10px]">출전 가능한 용병이 없어요. 🛡️ 용병단에서 길드에 들른 용병을 고용하세요!</div>'}</div>
      <div class="text-[11px]">파티 전투력 <b>${partyPower(members)}</b> • 예상 승률 <b class="${pct >= 70 ? 'text-[#2f8243]' : 'text-[#b8323f]'}">${pct}%</b>${gmBonus().partyPowerMult > 1 ? ` <span class="text-[10px]">(길드장 +${Math.round((gmBonus().partyPowerMult - 1) * 100)}%)</span>` : ''}${staffEffect('powerMult') > 1 ? ` <span class="text-[10px]">(경비대장 +${Math.round((staffEffect('powerMult') - 1) * 100)}%)</span>` : ''}</div>
      ${bar(pct, 100, pct >= 70 ? '#52b867' : pct >= 40 ? '#e0a83a' : '#d9534f')}
      <div class="text-[10px]">🍀 행운(보상 +${Math.round((EXP_CFG.luckyBonus || 0.2) * 100)}%) ${Math.round(luckyChance(members) * 100)}% • 이기면 성장 ⚔️+${k.growth.atk} 🛡️+${k.growth.def} ❤️+${k.growth.hp}${cnt ? ' (재토벌은 ×' + (EXP_CFG.repeatGrowthMult ?? 0.1) + ')' : ''} • 쓰러지면 요양</div>
      <button class="px-btn px-btn-purple w-full py-1.5" ${partySel.size && !rest ? '' : 'disabled'} onclick="DG.depart()">${rest ? `🏕️ 재정비 중 (${Math.ceil(state.expRest)}초)` : '⚔️ 출정!'}</button></div>`;
  }
  openModal('⚔️ 미궁 토벌', html, { refresh: renderSubjugation });
}function renderSynergy() { openModal('🔗 콤보 시너지 도감', comboDexHtml()); }
function comboDexHtml() {
  const activeIds = new Set(layoutStats.active.map(a => a.combo.id));
  // 콤보 조건은 미공개 — 해당 시설을 실제로 지어 콤보가 처음 발동하면 공개됨
  const recipes = state.recipes || [];
  return `<div class="px-card p-2 text-[11px]">콤보 조건은 <b>비밀</b>입니다! 여러 시설을 이리저리 붙여 지어보세요. 조합이 맞으면 콤보가 발동하며 도감에 공개돼요. 발동 중 <b>${activeIds.size}</b> • 발견 <b>${state.discovered.length}/${COMBO_DATA.combos.length}</b> • 📜 레시피 <b>${recipes.filter(id => !state.discovered.includes(id)).length}</b>장
    <div class="text-[10px] text-[#6b35a8]">📜 레시피: 만족도 100을 찍은 손님이 가끔 알려 주거나, 🧳 떠돌이 상인에게 살 수 있어요 (📜 길드 의뢰 보상으로도 받아요)</div>
    <div class="text-[10px] text-[#8a5539]">💡 힌트: 시설을 지으면 손님들이 가끔 "○○ 옆에 △△ 있으면 좋겠다~" 하고 귀띔해요 (💡 표시 ${Object.keys(state.comboHints || {}).filter(id => !state.discovered.includes(id)).length}개)</div></div>
    <div class="grid sm:grid-cols-2 gap-1.5">${COMBO_DATA.combos.map((cb, i) => {
      const disc = state.discovered.includes(cb.id), act = activeIds.has(cb.id);
      const reqs = cb.rule.requires.map(r => r.kind === 'id' ? ((FAC_MAP[r.value] || DEC_MAP[r.value] || {}).icon || '?') + ((FAC_MAP[r.value] || DEC_MAP[r.value] || {}).name || r.value) : r.value === 'decor' ? '🌿장식물' : `[${tagName(r.value)} 시설]`).join(' + ');
      const zoneTxt = cb.rule.requiredZone ? ` • ${zoneName(cb.rule.requiredZone)}에서` : '';
      // 레시피로 알게 된 콤보: 조합 공개 (아직 발동 전)
      if (!disc && recipes.includes(cb.id)) return `<div class="px-card p-2 ring-2 ring-[#c28aff]"><b>📜 ${cb.name}</b> <span class="text-[10px]">레시피</span><div class="text-[10px] text-[#6b35a8]">[${comboRuleText(cb.rule)}] ${reqs}${zoneTxt}</div><div class="text-[10px]">${cb.description}</div><div class="text-[10px] text-[#2f8243]">수익 ×${cb.bonuses.incomeMult} • 매력 +${cb.bonuses.charmAdd} • 만족 +${cb.bonuses.satisfactionAdd}</div></div>`;
      // 💡 시설을 지을 때 들은 힌트 (이름은 감추고 힌트 문장만)
      if (!disc && state.comboHints && state.comboHints[cb.id] && !(meta.combos || []).includes(cb.id)) return `<div class="px-card p-2 ring-2 ring-[#f2bd41]"><b>💡 미발견 콤보 #${i + 1}</b> <span class="text-[10px]">힌트</span><div class="text-[10px] text-[#5c3626]">"${state.comboHints[cb.id]}"</div></div>`;
      // 미발견: 조건 비공개 — 단, 지난 회차에 찾은 콤보는 조합을 힌트로 보여줌
      if (!disc) return (meta.combos || []).includes(cb.id)
        ? `<div class="px-card p-2 opacity-80"><b>🔁 지난 회차의 기억 — ${cb.name}</b><div class="text-[10px] text-[#6b35a8]">[${comboRuleText(cb.rule)}] ${reqs}</div><div class="text-[10px] text-[#8a5539]">이번 회차에는 아직 발동하지 않았어요</div></div>`
        : `<div class="px-card p-2 opacity-70"><b>❓ 미발견 콤보 #${i + 1}</b><div class="text-[10px] text-[#8a5539]">조건 미공개 — 시설을 지어 직접 찾아보세요</div></div>`;
      const b = cb.bonuses;
      return `<div class="px-card p-2 ${act ? 'ring-2 ring-[#e0a91c]' : ''}"${act ? ' style="background:#ffe27a"' : ''}>
        <div class="flex justify-between gap-1"><b>${cb.name}</b><span class="text-[10px] shrink-0">${act ? '⭐발동' : '💤미발동'}</span></div>
        <div class="text-[10px] text-[#6b35a8]">[${comboRuleText(cb.rule)}] ${reqs}</div>
        <div class="text-[10px]">${cb.description}</div>
        <div class="text-[10px] text-[#2f8243]">수익 ×${b.incomeMult} • 매력 +${b.charmAdd} • 만족 +${b.satisfactionAdd}${b.statGainMult > 1 ? ` • 단련 ×${b.statGainMult}` : ''} • 🎖️ 길드 점수 +${fmt(comboScore(cb))}</div></div>`;
    }).join('')}</div>`;
}

/* 📖 도감: 손님 · 시설 · 콤보 */
let dexTab = 'guest';
const satColor = v => (v == null ? '#b8a888' : v >= SAT_CFG.happyAt ? '#52b867' : v < SAT_CFG.angryBelow ? '#d9534f' : '#e0a83a');
const satFace = v => (v == null ? '❔' : v >= SAT_CFG.happyAt ? '😊' : v < SAT_CFG.angryBelow ? '😠' : '🙂');
const FAC_CAT_NAME = { reception: '🏛️ 길드 본관', lodging: '🛏️ 숙박', rest: '♨️ 휴식', sanitation: '🚻 위생', shop: '🛍️ 상점', equipment: '🗡️ 장비', social: '🍻 사교', training: '⚔️ 훈련', mana: '🔮 마법', luxury: '💎 고급', transit: '🪜 이동' };
// 이 손님을 만족시키면 열리는 것들 (시설 · 장식 · 다른 손님)
function satUnlocksOf(guestId) {
  const all = [...FACILITIES_DATA.facilities, ...DECORATIONS_DATA.decorations, ...GUEST_TYPES];
  return all.filter(it => it.unlock && it.unlock.type === 'satisfaction' && it.unlock.guestId === guestId);
}
function guestDexHtml() {
  const unlocked = GUEST_TYPES.filter(isUnlocked).length, met = GUEST_TYPES.filter(g => guestVisitsOf(g.id) > 0).length;
  const avg = avgSat(), recent = state.satRecent;
  const globalNext = [...FACILITIES_DATA.facilities, ...DECORATIONS_DATA.decorations, ...GUEST_TYPES].filter(it => it.unlock && it.unlock.type === 'satisfaction' && !it.unlock.guestId && !isUnlocked(it));
  let html = `<div class="px-card p-2 text-[11px] space-y-1">
    <div class="text-[10px] text-[#5c3626]">욕구: ${Object.entries(GAME_DATA.guests.needNames || {}).map(([k, n]) => `${NEED_ICON[k] || ''}${n}`).join(' · ')}</div>
    <div>손님은 만족도 <b>${SAT_CFG.start}</b>에서 시작해 원하는 시설을 이용할수록 만족하고, 못 찾으면 실망해요. 만족도 <b>${SAT_CFG.happyAt}</b>을 채운 손님은 <b>😊 만족 손님</b>으로 기록되고, 일정 수를 채우면 <b>새 시설과 새 손님</b>이 해금돼요.</div>
    <div>만난 손님 <b>${met}/${GUEST_TYPES.length}</b> • 오는 손님 <b>${unlocked}</b>종 • 😊 만족 손님 <b>${fmt(happyTotal())}</b>명 / 다녀간 손님 ${fmt(leftTotal())}명</div>
    <div>평균 만족도 <b style="color:${satColor(avg)}">${avg == null ? '-' : Math.round(avg)}</b> • 최근 만족도 <b style="color:${satColor(recent)}">${recent == null ? '-' : Math.round(recent)}</b></div>
    ${globalNext.map(it => `<div class="text-[10px] text-[#6b35a8]">🔓 다음 목표: ${GUEST_TYPES.includes(it) ? '👥 새 손님' : '🏗️ 새 시설'} ??? — ${lockReason(it)}</div>`).join('')}
    <div class="text-[10px] text-[#5c3626]">💡 만족도를 올리려면: 욕구에 맞는 시설 늘리기 · 선호 구역에 짓기 · 장식 오라 · 콤보(만족 +) · 계단으로 모든 층 연결</div></div>`;
  html += `<div class="grid sm:grid-cols-2 gap-1.5">${GUEST_TYPES.map(g => {
    const un = isUnlocked(g), visits = guestVisitsOf(g.id), seen = visits > 0;
    if (!un && !seen) return `<div class="px-card p-2 opacity-50"><b>❓ 미지의 손님</b><div class="text-[10px] text-[#b8323f] font-bold">${lockReason(g)}</div></div>`;
    const av = avgSat(g.id), h = happyOf(g.id), left = leftOf(g.id);
    const needs = Object.entries(g.needs).sort((a, b) => b[1] - a[1]).map(([k, w]) => `${NEED_ICON[k] || k}${'•'.repeat(Math.min(4, w))}`).join(' ');
    const unlocks = satUnlocksOf(g.id).map(it => {
      const ok = isUnlocked(it);
      return `<div class="text-[10px] ${ok ? 'text-[#2f8243]' : 'text-[#6b35a8]'}">${ok ? '✅' : '🔒'} ${ok ? it.icon + ' ' + it.name : '??? (비밀)'} — 😊 ${Math.min(h, it.unlock.happy)}/${it.unlock.happy}명</div>`;
    }).join('');
    return `<div class="px-card p-2 space-y-0.5">
      <div class="flex justify-between gap-1"><b class="truncate">${g.icon || '👤'} ${g.name}</b><span class="text-[10px] shrink-0">${un ? (seen ? '🚶 단골' : '🆕 곧 방문') : '🔒 발길 끊김'}</span></div>
      <div class="text-[10px] leading-snug">${g.desc || ''}</div>
      <div class="text-[10px]">욕구: ${needs} • 지출 ×${g.spendMult}</div>
      <div class="text-[10px]">방문 ${fmt(visits)} • 😊 만족 ${fmt(h)}/${fmt(left)}명 • 평균 <b style="color:${satColor(av)}">${satFace(av)} ${av == null ? '-' : Math.round(av)}</b></div>
      ${bar(av || 0, 100, satColor(av))}
      ${unlocks ? `<div class="pt-1">${unlocks}</div>` : ''}
      ${!un ? `<div class="text-[10px] text-[#b8323f] font-bold">${lockReason(g)}</div>` : ''}</div>`;
  }).join('')}</div>`;
  return html;
}
function facilityDexHtml() {
  const all = [...FACILITIES_DATA.facilities.map(f => ['facility', f]), ...DECORATIONS_DATA.decorations.map(d => ['decoration', d])];
  const un = all.filter(([, it]) => isUnlocked(it)).length;
  const built = id => state.placements.filter(p => p.defId === id).length;
  const earned = id => state.placements.filter(p => p.defId === id).reduce((s, p) => s + (p.totalEarned || 0), 0);
  let html = `<div class="px-card p-2 text-[11px]">해금 <b>${un}/${all.length}</b> • 잠긴 항목은 해금 조건을 확인하세요 (⚔️토벌 · 🎖️등급 · 😊손님 만족 · 🧳떠돌이 상인)</div>`;
  const groups = {};
  all.forEach(([kind, it]) => { const k = kind === 'decoration' ? 'decoration' : it.category; (groups[k] = groups[k] || []).push([kind, it]); });
  Object.keys(groups).sort((a, b) => (a === 'decoration') - (b === 'decoration')).forEach(k => {
    const list = groups[k];
    html += `<div class="font-bold text-[11px] pt-1">${k === 'decoration' ? '🌿 장식' : FAC_CAT_NAME[k] || k} (${list.filter(([, it]) => isUnlocked(it)).length}/${list.length})</div><div class="grid sm:grid-cols-2 gap-1.5">`;
    html += list.map(([kind, it]) => {
      const ok = isUnlocked(it);
      if (!ok) return `<div class="px-card p-2 opacity-50"><b>🔒 ???</b> <span class="text-[10px]">${kind === 'facility' ? it.width + '칸' : '1칸'}</span><div class="text-[10px] text-[#b8323f] font-bold">${lockReason(it)}</div></div>`;
      let stat;
      if (kind === 'decoration') stat = `✨${it.charm} • 주변 8칸 매력+${it.aura.charmAdd} 만족+${it.aura.satisfactionAdd}`;
      else {
        const lv = it.levels[0], need = it.interaction && it.interaction.satisfiesNeed;
        stat = it.category === 'transit' ? `속도 ×${it.transit.speedMult}` : `${it.width}칸 • ${need ? (NEED_ICON[need] || need) + ' ' : '🌼관상 '}💰${lv.income} • ✨${lv.charm} • Lv.${it.levels.length}까지`;
        if (it.preferredZones.length) stat += ` • ★${it.preferredZones.map(zoneName).join('·')}`;
      }
      const n = built(it.id);
      return `<div class="px-card p-2 space-y-0.5">
        <div class="flex justify-between gap-1"><b class="truncate">${it.icon} ${it.name}</b><span class="text-[10px] shrink-0">${n ? `🏠 ${n}개` : '미건설'}</span></div>
        <div class="text-[10px] text-[#5c3626]">${stat}</div>
        <div class="text-[10px] leading-snug">${it.desc}</div>
        ${n && kind === 'facility' && it.category !== 'transit' ? `<div class="text-[10px] text-[#2f8243]">📈 누적 수익 ${fmt(earned(it.id))}G</div>` : ''}</div>`;
    }).join('') + '</div>';
  });
  return html;
}
function openDex(tab) {
  if (mode) cancelInteractionMode();
  if (tab) dexTab = tab;
  SoundFX.click();
  renderDex();
  tutorialEvent('dex');
}
function renderDex() {
  const gUn = GUEST_TYPES.filter(g => guestVisitsOf(g.id) > 0).length;
  const fAll = FACILITIES_DATA.facilities.length + DECORATIONS_DATA.decorations.length;
  const fUn = [...FACILITIES_DATA.facilities, ...DECORATIONS_DATA.decorations].filter(isUnlocked).length;
  const tabs = [['guest', `👥 손님 ${gUn}/${GUEST_TYPES.length}`], ['facility', `🏗️ 시설 ${fUn}/${fAll}`], ['combo', `🔗 콤보 ${state.discovered.length}/${COMBO_DATA.combos.length}`]];
  const head = `<div class="flex gap-1">${tabs.map(([k, n]) => `<button class="px-btn ${k === dexTab ? 'px-btn-gold' : ''} px-2 py-1 text-[11px] flex-1" onclick="DG.dexTab('${k}')">${n}</button>`).join('')}</div>`;
  const body = dexTab === 'facility' ? facilityDexHtml() : dexTab === 'combo' ? comboDexHtml() : guestDexHtml();
  openModal('📖 길드 도감', head + body, { refresh: renderDex });
}
function renderHeroes() {
  const busy = heroVisiting();
  const html = HEROES_DATA.map(h => {
    const hs = heroState(h.id);
    const rs = heroReqStatus(h);
    if (!heroInRun(h)) return `<div class="px-card p-2 opacity-50"><b>❓ 미지의 영웅</b><div class="text-[10px] font-bold text-[#6b35a8]">🔁 ${minRunOf(h.id)}회차부터 만날 수 있어요</div></div>`;
    const status = hs.joined ? '✅ 소속 합류' : hs.offer ? '🤝 고용 제안 가능!' : hs.visiting ? '🚶 방문 중' : hs.cooldown > 0 ? `💤 ${hs.cooldown}일 뒤 재방문` : rs.ok ? '📨 방문 대기' : '🔒 조건 미달';
    const facTxt = rs.facs.map(f => `${f.have >= f.need ? '✅' : '❌'} ${tagName(f.tag)} 시설 ${f.have}/${f.need}`).join(' • ');
    let action = '';
    if (hs.offer) action = `<button class="px-btn px-btn-gold w-full py-1 text-[11px]" ${state.gold < heroHireCost(h) ? 'disabled' : ''} onclick="DG.hireHero('${h.id}')">🤝 고용 제안 (${fmt(heroHireCost(h))}G • 성공률 ${Math.round(heroHireChance(h) * 100)}%)</button>`;
    else if (!hs.joined && !hs.visiting) action = `<button class="px-btn px-btn-purple w-full py-1 text-[11px]" ${state.inviteTickets <= 0 || busy ? 'disabled' : ''} onclick="DG.inviteHero('${h.id}')">🎟️ 초대장으로 지금 초대하기 ${busy ? '(다른 영웅 방문 중)' : ''}</button>`;
    return `<div class="px-card p-2 space-y-1 ${hs.joined ? 'ring-2 ring-[#f2bd41]' : hs.offer ? 'ring-2 ring-[#f087b5]' : ''}">
      <div class="flex gap-2 items-start"><canvas id="hero-pv-${h.id}" width="46" height="46" class="rounded border-2 border-[#241724] bg-[#2f2338] shrink-0" style="image-rendering:pixelated;width:56px;height:56px"></canvas>
      <div class="flex-1 min-w-0 space-y-0.5"><div class="flex justify-between gap-1"><b>${hs.met ? h.icon + ' ' + h.name : '❓ ' + h.name} <span class="text-[10px] font-normal">${CLASS_MAP[h.cls] ? CLASS_MAP[h.cls].icon + CLASS_MAP[h.cls].name : ''}</span></b><span class="text-[10px] font-bold shrink-0">${status}</span></div>
      <div class="text-[10px]">${h.desc}${hs.met ? '' : ' <span class="text-[#8a5539]">(아직 만나지 못함)</span>'}</div></div></div>
      ${heroSkillHtml(h)}
      <div class="text-[10px]">방문 조건: ${h.req.rank ? `${rs.rankOk ? '✅' : '❌'} 🎖️협회 ${h.req.rank}등급 • ` : ''}${rs.fameOk ? '✅' : '❌'} ★명성 ${fmt(state.fame)}/${fmt(h.req.fame)} • ${facTxt}</div>
      <div class="text-[10px]">만족도 ${Math.round(hs.sat)}/100 ${hs.sat >= 100 && !hs.joined ? '(최대 — 다음 방문 때 바로 제안 가능)' : ''}</div>${bar(hs.sat, 100, '#f087b5')}
      <div class="text-[10px]">능력치: ${hs.joined && state.exclusives.find(x => x.heroId === h.id) ? `<b>합류 후</b> 전투력 ${powerOf(state.exclusives.find(x => x.heroId === h.id))} (장비·숙소 포함)` : `${statLine({ atk: h.stats.atk, def: h.stats.def, hp: h.stats.hp, luck: h.stats.luck })} • 고용비 ${fmt(heroHireCost(h))}G`}</div>
      ${hs.joined ? heroRoomBlock(h) : ''}
      ${action}</div>`;
  }).join('');
  openModal('🌟 영웅 용병', `<div class="px-card p-2 text-[11px]">영웅 용병은 <b>원하는 시설 조건</b>을 갖추면 가끔 길드를 찾아옵니다 (🎟️초대장으로 바로 부를 수도 있어요). 좋아하는 시설을 이용하며 만족도가 오르고, <b>만족도 100</b>이 되면 머무는 동안 고용을 제안할 수 있어요. 협상이 결렬돼도 만족도는 유지됩니다.
    <div class="mt-1 font-bold">🎟️ 보유 초대장: ${state.inviteTickets}장 <span class="font-normal text-[10px]">(첫 토벌 클리어 · 4분기 종합 평가 5위 이내 · 협회 이벤트로 획득)</span></div></div>${html}`, { refresh: renderHeroes });
  // 영웅 초상화 — 아직 만나지 못한 영웅은 실루엣
  HEROES_DATA.forEach(h => {
    const cv = $('hero-pv-' + h.id); if (!cv) return;
    drawPortrait(cv, lookOpts({ role: 'hero', heroId: h.id, crown: true, ui: true }));
    if (!heroState(h.id).met) { const c = cv.getContext('2d'); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#120c18'; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = 'source-over'; }
  });
}
// 🏆 협회 랭킹 창 — 순위는 평소에 비공개, 지난 시상식에서 발표된 결과만 보여 줌 (state.lastEval, sim.js quarterEvaluation)
function renderRanking() {
  const tier = CONFIG_DATA.ranks[state.tierIdx], next = CONFIG_DATA.ranks[state.tierIdx + 1];
  const day = Math.floor(state.time), ne = nextEvalInfo(day), le = state.lastEval;
  const meRow = le && le.list.findIndex(r => r.me) + 1;
  const html = `<div class="px-card p-2 space-y-1">
      <div class="flex justify-between"><b>현재 ${tier.tier}등급 • 길드 점수 ${fmt(guildScore())}</b><span class="text-[10px]">${ne.label} D-${ne.left}</span></div>
      ${next ? `<div class="text-[10px]">다음 ${next.tier}등급: ${fmt(next.minScore)}점</div>${bar(guildScore() - tier.minScore, next.minScore - tier.minScore, '#f2bd41')}` : '<div class="text-[10px] font-bold">🏆 최고 등급 달성!</div>'}
      <div class="text-[10px] text-[#5c3626]">점수 = 명성×2 + 총 매력도 + 누적 수입 1% + 발동 콤보 + 보스 토벌 + 🌟영웅 전투력×${GS_CFG().heroPowerMult ?? 2} • 1·2·3분기 🛏️휴식 · 🛍️쇼핑 · ⚔️전투 시상식, 4분기 📜 종합 평가(순위 장려금)</div>
      <button class="px-btn px-btn-gold w-full py-1 text-[11px]" onclick="openRankGuide()">🎖️ 등급 기준 · 점수 내역 보기</button>
      <button class="px-btn px-btn-purple w-full py-1 text-[11px]" onclick="openRunReport()">📜 ${runNo()}회차 결산 · 🏛️ 유산${state.runCleared ? ' (클리어!)' : ''}</button></div>
    <div class="px-card p-2 text-[11px]">🤫 협회 순위는 <b>분기 시상식 때만 발표</b>돼요. 다음 발표: <b>${ne.label}</b> (D-${ne.left})</div>
    ${le ? `<div class="text-[11px] font-bold px-1">📜 지난 발표 — ${le.title} • 우리 길드 ${meRow}위</div>
    <div class="space-y-1">${le.list.map((r, i) => `<div class="px-card px-2 py-1 flex justify-between ${r.me ? 'ring-2 ring-[#f2bd41] font-bold' : ''}"><span>${i < 3 ? ['🥇', '🥈', '🥉'][i] : `${i + 1}.`} ${r.name}${r.me ? ' (우리)' : ''}</span><span>${fmt(r.v)}${le.unit === '점' ? '점' : ''}</span></div>`).join('')}</div>`
    : '<div class="px-card p-2 text-[11px] text-center text-[#8a5539]">아직 발표된 순위가 없어요. 첫 시상식을 기다려 주세요!</div>'}`;
  openModal('🏆 가랜드 성 길드 협회 랭킹', html, { refresh: renderRanking });
}
/* 🎖️ 길드 등급 기준 창 — 등급별 필요 점수 · 혜택, 지금 점수 내역 (HUD 등급 배지 · 랭킹 창에서 열림) */
function openRankGuide() {
  SoundFX.click();
  const sc = guildScore(), C = EVAL_CFG(), G = GS_CFG(), P = guildScoreParts();
  const parts = [
    ['★', `명성 ×${G.fameMult}`, `${fmt(Math.floor(state.fame))} × ${G.fameMult}`, P.fame, '의뢰 · 토벌 · 평가 · 손님 만족으로 올라요'],
    ['✨', '총 매력도', '', P.charm, '시설 · 장식 · 선호 구역 · 강화'],
    ['💰', `누적 수입 ${Math.round(G.incomeRate * 100)}%`, `${fmt(Math.floor(state.totalGold || 0))}G`, P.income, '시설 수입 · 팁 · 보상으로 번 돈'],
    ['🔗', '발동 콤보', `${layoutStats.active.length}개`, P.combo, `늦게 해금되는 시설 콤보일수록 높아요 (${fmt(G.comboByRank.F)} ~ ${fmt(G.comboByRank.S)}점, 3개짜리 ×${G.trioMult})`],
    ['⚔️', '보스 토벌', `${clearedCount()}곳`, P.boss, `지역 보스 첫 토벌: ${G.bossByRegion.map(fmt).join(' · ')}점`],
    ['🌟', `영웅 전투력 ×${G.heroPowerMult ?? 2}`, `${state.exclusives.filter(e => e.heroId).length}명 · 💪${fmt(heroPowerTotal())}`, P.hero, '합류한 영웅들의 전투력 합 — 단련·장비로 강해질수록 올라요']
  ];
  const maxP = Math.max(1, ...parts.map(p => p[3]));
  const rows = CONFIG_DATA.ranks.map((r, i) => {
    const now = i === state.tierIdx, done = i < state.tierIdx, left = r.minScore - sc;
    const st = done ? '✅' : now ? '▶ 지금' : left <= 0 ? '곧 승급' : `${fmt(left)}점 남음`;
    return `<tr class="${now ? 'bg-[#ffe699] font-bold' : done ? 'opacity-60' : ''}"><td class="py-0.5 px-1">${r.tier}</td><td class="text-right px-1">${fmt(r.minScore)}</td><td class="text-center px-1">${2 + i}명</td><td class="text-right px-1">${fmt(Math.round(r.prize * C.prizeMult))}G</td><td class="text-right px-1 text-[10px]">${st}</td></tr>`;
  }).join('');
  openModal('🎖️ 길드 등급 기준', `
    <div class="px-card p-2 text-[11px] space-y-0.5"><div class="flex justify-between"><b>지금 길드 점수</b><b>${fmt(sc)}점</b></div>
      ${parts.map(([ic, n, f, v, tip]) => `<div class="mt-1"><div class="flex justify-between"><span>${ic} ${n} <span class="text-[10px] text-[#8a5539]">${f}</span></span><b>${fmt(v)}</b></div>${bar(v, maxP, '#f2bd41')}<div class="text-[10px] text-[#5c3626]">${tip}</div></div>`).join('')}</div>
    <div class="px-card p-2"><table class="w-full text-[11px]"><thead><tr class="text-[10px] text-[#8a5539]"><th class="text-left px-1">등급</th><th class="text-right px-1">필요 점수</th><th class="px-1">용병단 정원</th><th class="text-right px-1">종합 평가 장려금</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>
    <div class="px-card p-2 text-[10px] leading-snug">• 점수가 다음 등급 기준을 넘으면 <b>그 즉시</b> 승급해요 (평가 날을 기다리지 않아요).<br>• 등급이 오르면 용병단 정원이 늘고, 더 강한 용병 · 손님이 찾아와요.<br>• <b>${C.everyDays}일마다(1년 4번) 분기 평가</b>: 1분기 🛏️휴식 · 2분기 🛍️쇼핑 · 3분기 ⚔️전투 부문 시상식 (라이벌 길드와 스탯 비교, 1~3위 상금 · 명성), <b>4분기 📜 종합 평가</b> = 협회 순위 장려금(위 표 + 순위 보너스) · 5위 안이면 영웅 초대장 · 1위면 🏆 종합 대상.</div>`, { refresh: openRankGuide });
}
/* 🏆 분기 평가 시상식 컷인 — 표지 → 부문별 수상 → (종합 대상) → 결과표
   그림: data/battleart.js cutins (eval_bg · award_rest · award_shop · award_combat · award_grand), 없으면 이모지·CSS 무대 */
let ceremony = null;
const cutinSrc = id => ((GAME_DATA.battleart || {}).cutins || {})[id];
const AWARD_EMOJI = { rest: '🛏️', shop: '🛍️', combat: '⚔️', grand: '🏆' };
function trophyHtml(id) {
  const src = cutinSrc('award_' + id);
  return src ? `<img src="${src}" class="award-trophy-img" alt="">` : `<div class="award-trophy-emoji"><span>🏆</span><b>${AWARD_EMOJI[id]}</b></div>`;
}
function showAwardCeremony(res) {
  if (!res) return;
  const pages = res.kind === 'total'
    ? [{ type: 'cover' }, ...res.awards.map(a => ({ type: 'award', a })), { type: 'rank' }, ...(res.grand ? [{ type: 'grand' }] : [])]
    : [{ type: 'cover' }, ...res.awards.map(a => ({ type: 'award', a }))];
  ceremony = { res, pages, i: 0, resume: speed };
  speed = 0; syncSpeedButtons();
  let el = $('award-cutin');
  if (!el) { el = document.createElement('div'); el.id = 'award-cutin'; el.className = 'award-cutin'; el.onclick = advanceCeremony; document.body.appendChild(el); }
  const bg = cutinSrc('eval_bg');
  el.style.backgroundImage = bg ? `url("${bg}")` : '';
  el.classList.toggle('has-bg', !!bg);
  el.classList.remove('hidden');
  drawCeremonyPage();
}
const evalTitle = res => res.kind === 'total' ? `${res.year}년 종합 평가` : `${res.year}년 ${res.quarter}분기 ${res.awards[0].ic}${res.awards[0].n} 부문 시상식`;
function drawCeremonyPage() {
  const { res, pages, i } = ceremony, p = pages[i], el = $('award-cutin');
  const medal = n => ['🥇', '🥈', '🥉'][n - 1] || `${n}위`;
  const podium = (top, val) => `<div class="award-podium">${top.map((x, n) => `<div class="award-pl pl-${n + 1} ${x.me ? 'is-me' : ''}"><span>${medal(n + 1)}</span><b>${x.name}</b><i>${fmt(val(x))}</i></div>`).join('')}</div>`;
  let body = '';
  if (p.type === 'cover') {
    const a = res.awards[0];
    body = res.kind === 'total'
      ? `<div class="award-kicker">가랜드 성 길드 관리 협회</div><div class="award-title">${res.year}년 종합 평가</div>
        <div class="award-big">${res.tier}등급 길드 • ${state.guildName}</div>
        <div class="award-line">1년 동안의 길드 점수로 협회 순위를 매깁니다</div>
`
      : `<div class="award-kicker">가랜드 성 길드 관리 협회</div><div class="award-title">${res.year}년 ${res.quarter}분기 시상식</div>
        ${trophyHtml(a.k)}<div class="award-big">${a.ic} ${a.n} 부문</div>
        <div class="award-line">길드 ${a.ic}${a.n} 스탯이 가장 높은 길드는?</div>`;
    SoundFX.fanfare();
  } else if (p.type === 'award') {
    const a = p.a, won = a.place <= 3;
    body = `<div class="award-kicker">${a.ic} ${a.n} 부문</div>${trophyHtml(a.k)}${podium(a.top, x => x.v)}
      <div class="award-big ${won ? 'is-win' : ''}">${won ? `${medal(a.place)} ${state.guildName} ${a.place}위 수상!` : `우리 길드 ${a.place}위 (${a.ic}${fmt(a.v)})`}</div>
      <div class="award-line">${won ? `상금 <b>+${fmt(a.gold)}G</b> • 명성 <b>+${a.fame}</b>` : `${a.n} 시설을 더 짓거나 강화하면 내년 ${res.quarter}분기에 노려볼 수 있어요`}</div>${a.unlock ? `<div class="award-line" style="color:#ffe066">🎁 1위 특전 — 고급 시설 해금: <b>${a.unlock.join(', ')}</b></div>` : ''}`;
    if (won) SoundFX.fanfare(); else SoundFX.click();
  } else if (p.type === 'rank') {
    body = `<div class="award-kicker">📜 협회 순위</div>${podium(res.top, x => x.score)}
      <div class="award-big ${res.pos <= 3 ? 'is-win' : ''}">${state.guildName} 협회 ${res.pos}위</div>
      <div class="award-line">순위 장려금 <b>+${fmt(res.prize)}G</b> • 명성 <b>+${res.fameGain}</b>${res.ticket ? ' • 🎟️ 영웅 초대장 +1' : ''}</div>`;
    SoundFX.fanfare();
  } else {
    body = `<div class="award-kicker">협회 1위 길드</div>${trophyHtml('grand')}<div class="award-title">🏆 종합 대상</div>
      <div class="award-big is-win">${state.guildName}</div><div class="award-line">상금 <b>+${fmt(res.grand.gold)}G</b> • 명성 <b>+${res.grand.fame}</b></div>`;
    SoundFX.fanfare();
  }
  el.innerHTML = `<div class="award-curtain l"></div><div class="award-curtain r"></div><div class="award-confetti"></div>
    <div class="award-card">${body}<div class="award-next">${i < pages.length - 1 ? '화면을 누르면 다음 ▶' : '화면을 누르면 결과표 ▶'} <span>${i + 1}/${pages.length}</span></div></div>`;
}
function advanceCeremony() {
  if (!ceremony) return;
  ceremony.i++;
  if (ceremony.i < ceremony.pages.length) { drawCeremonyPage(); return; }
  const { res, resume } = ceremony; ceremony = null;
  $('award-cutin').classList.add('hidden');
  if (speed === 0) speed = resume; syncSpeedButtons();
  const next = nextEvalInfo(Math.floor(state.time));
  openModal(`📜 ${evalTitle(res)} 결과`, `
    <div class="px-card p-3 text-center space-y-1">
      <div class="text-[11px] text-[#8a5539]">가랜드 성 길드 관리 협회 공문</div>
      <div class="text-lg font-bold">${res.tier}등급 • 협회 ${res.pos}위</div>
      <div>분기 매출 <b>${fmt(res.earned)}G</b> • 매력도 <b>${fmt(layoutStats.totalCharm)}</b> • 콤보 <b>${layoutStats.active.length}</b></div>
      ${res.awards.map(a => `<div>${a.ic} ${a.n} 부문 <b>${a.place}위</b> (${fmt(a.v)})${a.gold ? ` • +${fmt(a.gold)}G` : ''}${a.unlock ? `<br><b class="text-[#6b35a8]">🎁 고급 시설 해금: ${a.unlock.join(', ')}</b>` : ''}</div>`).join('')}
      ${res.kind === 'total' ? `<div>📜 협회 순위 장려금 +${fmt(res.prize)}G</div>` : ''}
      ${res.grand ? `<div class="font-bold text-[#6b35a8]">🏆 종합 대상 +${fmt(res.grand.gold)}G</div>` : ''}
      <div class="text-sm font-bold text-[#2f8243]">합계 +${fmt(res.gold)}G • 명성 +${res.fame}</div>
      ${res.ticket ? '<div class="text-[11px] font-bold text-[#6b35a8]">🎟️ 상위 5위 특전: 영웅 초대장 +1</div>' : ''}
      <div class="text-[10px] text-[#5c3626]">다음: ${next.label} (D-${next.left})</div>
    </div>
    <button class="px-btn px-btn-gold w-full py-1.5" onclick="closeModal()">확인</button>`);
  saveGame();
}
/* 🏛️ 길드 스탯 창 — 휴식·쇼핑·전투 합계와 많이 올려 주는 시설 */
function openGuildStats() {
  SoundFX.click();
  const gs = layoutStats.guild, lb = QUEST_CFG.guildStats.levelBonus ?? 0.25;
  const by = {}, comboAdd = {};
  state.placements.forEach(p => {
    const f = facGuildStats(p); if (!f) return;
    GUILD_STATS.forEach(([k]) => { const v = f.stats[k] || 0; if (v) ((by[k] = by[k] || {})[p.defId] = (by[k][p.defId] || 0) + v); if (v && f.comboAdd) comboAdd[k] = (comboAdd[k] || 0) + f.comboAdd; });
  });
  const maxV = Math.max(1, gs.rest, gs.shop, gs.combat, gs.fun || 0);
  const html = GUILD_STATS.map(([k, ic, n]) => {
    const top = Object.entries(by[k] || {}).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, v]) => `${FAC_MAP[id].icon}${FAC_MAP[id].name} ${Math.round(v)}`).join(' · ');
    const won = state.awardWins && state.awardWins[k];
    return `<div class="px-card p-2 space-y-1"><div class="flex justify-between"><b>${ic} ${n}</b><b>${fmt(gs[k] || 0)}</b></div>${bar(gs[k] || 0, maxV, k === 'rest' ? '#52b867' : k === 'shop' ? '#e0a83a' : k === 'fun' ? '#b8508a' : '#d9534f')}
      <div class="text-[10px]">${k === 'fun' ? '🎭 시상식 부문은 아니에요' : `🏆 ${k === 'rest' ? 1 : k === 'shop' ? 2 : 3}분기 시상식 부문`}${k === 'fun' ? '' : won ? ` • 🥇 1위 ${won}번 (고급 시설 해금됨)` : ' • 1위 하면 고급 시설 해금'}${k === 'fun' ? '' : ' — 순위는 시상식 날 발표돼요'}</div>
      <div class="text-[10px] text-[#5c3626]">${top || '아직 이 스탯을 올리는 시설이 없어요'}</div>${comboAdd[k] ? `<div class="text-[10px] text-[#b8781d]">⭐ 콤보 보너스 +${comboAdd[k]} 포함</div>` : ''}</div>`;
  }).join('');
  openModal('🏛️ 길드 스탯', `<div class="px-card p-2 text-[11px]">시설마다 <b>🛏️휴식 · 🛍️쇼핑 · ⚔️전투 · 🎭유희</b> 점수가 있어요. 지으면 길드 스탯이 오르고, 시설을 강화하면 레벨마다 <b>+${Math.round(lb * 100)}%</b>씩 더 올라요. ⭐콤보가 발동한 시설은 스탯이 한 종류면 <b>+${QUEST_CFG.guildStats.comboSingle ?? 2}</b>, 여러 종류면 각각 <b>+${QUEST_CFG.guildStats.comboMulti ?? 1}</b>. 📜 의뢰와 <b>분기 시상식</b>(1분기 휴식 · 2분기 쇼핑 · 3분기 전투, 라이벌 길드와 비교)에 쓰입니다. 🎭유희는 시상식 부문이 아니에요.</div>${html}`);
}
function integrityCheck() {
  const errs = [];
  const zoneIds = CONFIG_DATA.zones.map(z => z.id);
  const allTags = new Set([...FACILITIES_DATA.facilities.flatMap(f => f.tags), ...DECORATIONS_DATA.decorations.flatMap(d => d.tags)]);
  FACILITIES_DATA.facilities.forEach(f => {
    if (f.unlock.type === 'expedition' && !EXP_MAP[f.unlock.expeditionId]) errs.push(`시설 ${f.id}: 없는 토벌 ${f.unlock.expeditionId}`);
    if (f.unlock.type === 'guest' && !GUEST_MAP[f.unlock.guestId]) errs.push(`시설 ${f.id}: 없는 손님 ${f.unlock.guestId}`);
    if (f.unlock.type === 'merchant' && !(f.unlock.price > 0)) errs.push(`시설 ${f.id}: 상인 판매가(price) 없음`);
    if (f.unlock.type === 'satisfaction' && f.unlock.guestId && !GUEST_MAP[f.unlock.guestId]) errs.push(`시설 ${f.id}: 없는 손님 ${f.unlock.guestId}`);
    if (f.unlock.type === 'quest' && !(GAME_DATA.quests.quests || []).some(q => q.id === f.unlock.questId)) errs.push(`시설 ${f.id}: 없는 의뢰 ${f.unlock.questId}`);
    if (f.unlock.type === 'award' && !GUILD_STATS.some(s => s[0] === f.unlock.stat)) errs.push(`시설 ${f.id}: 없는 시상식 부문 ${f.unlock.stat}`);
    if (!['default', 'rank', 'expedition', 'guest', 'satisfaction', 'merchant', 'quest', 'award'].includes(f.unlock.type)) errs.push(`시설 ${f.id}: 알 수 없는 해금 방식 ${f.unlock.type}`);
    f.preferredZones.forEach(z => { if (!zoneIds.includes(z)) errs.push(`시설 ${f.id}: 없는 구역 ${z}`); });
    if (!f.levels.length) errs.push(`시설 ${f.id}: 레벨 데이터 없음`);
    if (f.capacity < 1) errs.push(`시설 ${f.id}: 정원 0`);
  });
  DECORATIONS_DATA.decorations.forEach(d => { if (d.unlock.type === 'expedition' && !EXP_MAP[d.unlock.expeditionId]) errs.push(`장식 ${d.id}: 없는 토벌 ${d.unlock.expeditionId}`); });
  EXPEDITIONS_DATA.forEach(ex => {
    ex.unlocksFac.forEach(id => { if (!FAC_MAP[id]) errs.push(`토벌 ${ex.id}: 없는 시설 ${id}`); });
    ex.unlocksDec.forEach(id => { if (!DEC_MAP[id]) errs.push(`토벌 ${ex.id}: 없는 장식 ${id}`); });
    ex.unlocksGuest.forEach(id => { if (!GUEST_MAP[id]) errs.push(`토벌 ${ex.id}: 없는 손님 ${id}`); });
  });
  COMBO_DATA.combos.forEach(cb => cb.rule.requires.forEach(r => {
    if (r.kind === 'id' && !FAC_MAP[r.value] && !DEC_MAP[r.value]) errs.push(`콤보 ${cb.id}: 없는 시설 ${r.value}`);
    if (r.kind === 'tag' && !allTags.has(r.value)) errs.push(`콤보 ${cb.id}: 없는 태그 ${r.value}`);
  }));
  Object.keys(ART.facilities || {}).forEach(id => { if (!FAC_MAP[id]) errs.push(`그림(art.js): 없는 시설 ${id}`); else if (!(ART.facilities[id] || {}).bg) errs.push(`그림(art.js): 시설 ${id}에 bg 경로 없음`); });
  Object.keys(ART.decorations || {}).forEach(id => { if (!DEC_MAP[id]) errs.push(`그림(art.js): 없는 장식 ${id}`); });
  ['rock', 'empty'].forEach(k => Object.keys(ART[k] || {}).forEach(id => { if (!CONFIG_DATA.zones.some(z => z.id === id)) errs.push(`그림(art.js): ${k}에 없는 구역 ${id}`); }));
  const charIds = new Set([(GAME_DATA.guests.peddler || {}).sprite, ...(GAME_DATA.guests.looks || []).map(l => l.sprite), ...EXCL_CLASSES.map(c => c.sprite), ...HEROES_DATA.map(h => h.sprite)]);
  Object.keys(ART.characters || {}).forEach(id => { if (!charIds.has(id)) errs.push(`그림(art.js): 쓰이지 않는 캐릭터 그림 id ${id}`); });
  HEROES_DATA.forEach(h => { if (h.cls && !CLASS_MAP[h.cls]) errs.push(`영웅 ${h.id}: 없는 직업 ${h.cls}`); });
  GUEST_TYPES.forEach(g => {
    const u = g.unlock || {};
    if (u.type === 'expedition' && !EXP_MAP[u.expeditionId]) errs.push(`손님 ${g.id}: 없는 토벌 ${u.expeditionId}`);
    if ((u.type === 'satisfaction' || u.type === 'guest') && u.guestId && !GUEST_MAP[u.guestId]) errs.push(`손님 ${g.id}: 없는 손님 ${u.guestId}`);
    (g.heroIntro || []).forEach(id => { if (!HERO_MAP[id]) errs.push(`손님 ${g.id}: 소개할 영웅 ${id} 없음`); });
    (g.bases || []).forEach(id => { if (!(GAME_DATA.charbase.bases || []).some(b => b.id === id)) errs.push(`손님 ${g.id}: 없는 도트 ${id}`); });
    Object.keys(g.needs || {}).forEach(n => { if (!NEED_ICON[n] && !n.startsWith('tag:')) errs.push(`손님 ${g.id}: 알 수 없는 욕구 ${n}`); });
  });
  GUEST_TYPES.forEach(g => (g.looks || []).forEach(l => { if (!(GAME_DATA.guests.looks || []).some(x => x.id === l)) errs.push(`손님 ${g.id}: 없는 겉모습 ${l}`); }));
  artImgs.forEach((im, src) => { if (im.failed) errs.push(`그림 파일 없음/읽기 실패: ${src}`); });
  HEROES_DATA.forEach(h => {
    (h.req.facilities || []).forEach(r => { if (!allTags.has(r.tag)) errs.push(`영웅 ${h.id}: 없는 시설 태그 ${r.tag}`); });
    h.likes.forEach(t => { if (!allTags.has(t)) errs.push(`영웅 ${h.id}: 없는 선호 태그 ${t}`); });
  });
  // 토벌: 단계·몬스터·도트
  const kinds = Object.keys(EXP_CFG.stageKinds || {}), seenStage = new Set();
  EXPEDITIONS_DATA.forEach(r => {
    if (!Array.isArray(r.stages) || !r.stages.length) errs.push(`토벌 ${r.id}: 단계 없음`);
    (r.stages || []).forEach(s => {
      if (seenStage.has(s.id) || EXP_MAP[s.id]) errs.push(`토벌 단계 id 중복: ${s.id}`); seenStage.add(s.id);
      if (!kinds.includes(s.kind)) errs.push(`토벌 ${s.id}: 알 수 없는 단계 ${s.kind}`);
      if (!s.enemies || !s.enemies.length || s.enemies.length > ENEMY_SLOTS.length) errs.push(`토벌 ${s.id}: 몬스터 수는 1~${ENEMY_SLOTS.length}`);
      (s.enemies || []).forEach(id => { if (!MON_MAP[id]) errs.push(`토벌 ${s.id}: 없는 몬스터 ${id}`); });
    });
  });
  Object.keys(EXP_CFG.classCombat || {}).length || errs.push('토벌: classCombat 없음');
  EXCL_CLASSES.forEach(c => { if (!EXP_CFG.classCombat[c.id]) errs.push(`토벌: 직업 ${c.id} 의 전투 방식(classCombat) 없음`); });
  MONSTERS_DATA.forEach(m => {
    if (!m.rows || !m.rows.length) { errs.push(`몬스터 ${m.id}: 도트 없음`); return; }
    if (m.keys.length !== m.pal.length) errs.push(`몬스터 ${m.id}: keys 와 pal 개수가 다름`);
    m.rows.forEach((row, y) => { if (row.length !== m.rows[0].length) errs.push(`몬스터 ${m.id}: ${y}번째 줄 길이가 다름`); [...row].forEach(ch => { if (ch !== '.' && !m.keys.includes(ch)) errs.push(`몬스터 ${m.id}: 팔레트에 없는 글자 ${ch}`); }); });
    if (m.skill && !['aoe', 'power'].includes(m.skill)) errs.push(`몬스터 ${m.id}: 알 수 없는 기술 ${m.skill}`);
  });
  return errs;
}
function renderDevtools() {
  const errs = integrityCheck();
  const views = { facilities: FACILITIES_DATA, decorations: DECORATIONS_DATA, combos: COMBO_DATA, expeditions: EXPEDITIONS_DATA, guests: GUEST_TYPES, classes: GAME_DATA.classes, heroes: HEROES_DATA, guildmasters: GM_TYPES, config: CONFIG_DATA, save: state };
  const html = `<div class="px-card p-2 space-y-1">
      <div class="font-bold">🧪 데이터 무결성 검사</div>
      <div class="text-[10px]">시설 ${FACILITIES_DATA.facilities.length} • 장식 ${DECORATIONS_DATA.decorations.length} • 콤보 ${COMBO_DATA.combos.length} • 토벌 ${EXPEDITIONS_DATA.length} • 손님 ${GUEST_TYPES.length} • 영웅 ${HEROES_DATA.length}</div>
      ${errs.length ? errs.map(e => `<div class="text-[10px] text-[#b8323f]">❌ ${e}</div>`).join('') : '<div class="text-[11px] font-bold text-[#2f8243]">✅ 모든 ID 참조가 정상입니다</div>'}</div>
    <div class="px-card p-2 space-y-1"><div class="font-bold">🛠️ 테스트 도구</div>
      <div class="flex flex-wrap gap-1">
        <button class="px-btn px-btn-gold px-2 py-0.5 text-[10px]" onclick="DG.cheat('gold')">+5,000G</button>
        <button class="px-btn px-btn-blue px-2 py-0.5 text-[10px]" onclick="DG.cheat('fame')">★+200</button>
        <button class="px-btn px-2 py-0.5 text-[10px]" onclick="DG.cheat('day')">하루 넘기기</button>
        <button class="px-btn px-btn-purple px-2 py-0.5 text-[10px]" onclick="DG.cheat('exp')">토벌 전부 클리어</button>
        <button class="px-btn px-btn-blue px-2 py-0.5 text-[10px]" onclick="DG.cheat('merc')">용병 부르기</button>
        <button class="px-btn px-btn-purple px-2 py-0.5 text-[10px]" onclick="DG.cheat('ticket')">🎟️ 초대장 +1</button>
        <button class="px-btn px-2 py-0.5 text-[10px]" onclick="DG.cheat('export')">💾 세이브 내보내기</button>
      </div></div>
    <div class="flex flex-wrap gap-1">${Object.keys(views).map(k => `<button class="px-btn ${k === jsonView ? 'px-btn-blue' : ''} px-1.5 py-0.5 text-[10px]" onclick="DG.jsonView('${k}')">${k}</button>`).join('')}</div>
    <pre class="json-view">${JSON.stringify(views[jsonView], null, 2).replace(/</g, '&lt;')}</pre>`;
  openModal('{} 데이터 스키마 & 개발 도구', html);
}
function openGuildMasterProfile() {
  SoundFX.click();
  const icons = ['⚔️', '🛡️', '🔮', '🏹', '👑', '🐉', '🍺', '💰'];
  const tier = CONFIG_DATA.ranks[state.tierIdx];
  const gt = GM_MAP[state.gmType];
  openModal('👤 길드장 프로필', `
    ${gt ? `<div class="px-card p-2.5 flex gap-2 items-start"><canvas id="gm-portrait" width="56" height="66" style="width:56px;height:66px" class="shrink-0"></canvas>
      <div class="flex-1"><div class="font-bold">${gt.icon} ${state.gmName} <span class="text-[10px] font-normal">— ${gt.name} 출신 길드장</span></div>
      <div class="text-[10px]">${gt.desc}</div><div class="text-[10px] text-[#2f8243] font-bold">${gt.perks.join(' • ')}</div></div></div>` : ''}
    <div class="px-card p-2.5 space-y-2">
      <label class="block text-[11px] font-bold">길드 이름
        <input id="gm-name" maxlength="12" value="${state.guildName.replace(/"/g, '&quot;')}" class="mt-0.5 w-full px-2 py-1 rounded border-2 border-[#241724] bg-white text-[#241724]" style="user-select:text"></label>
      <div class="text-[11px] font-bold">길드 문장</div>
      <div class="flex flex-wrap gap-1">${icons.map(ic => `<button class="px-btn ${ic === state.gmIcon ? 'px-btn-gold' : ''} px-2 py-1" onclick="DG.setIcon('${ic}')">${ic}</button>`).join('')}</div>
      <div class="grid grid-cols-2 gap-1 text-[11px]">
        <div>🎖️ ${tier.tier}등급${state.lastEval ? ` • 지난 발표 ${state.lastEval.list.findIndex(r => r.me) + 1}위` : ''}</div><div>📅 ${Math.floor(state.time) + 1}일차</div>
        <div>💰 누적 매출 ${fmt(state.totalGold)}G</div><div>👥 응대 ${fmt(state.guestsServed)}회</div>
        <div>🔗 발견 콤보 ${state.discovered.length}</div><div>⚔️ 토벌 ${clearedCount()}/${EXPEDITIONS_DATA.length}</div>
      </div></div>
    <button class="px-btn px-btn-gold w-full py-1.5" onclick="DG.saveProfile()">저장</button>
    <button class="px-btn w-full py-1.5" onclick="DG.saveCode()">💾 저장 코드 내보내기 · 불러오기</button>`);
  if (gt) drawPortrait($('gm-portrait'), gmLook(gt));
}
const gmLook = gt => ({ color: gt.color, hi: gt.hi, hair: gt.hair, style: gt.id === 'noble' ? 1 : gt.id === 'mercenary' ? 2 : 0, weapon: gt.id === 'mercenary' ? 'sword' : null, hat: gt.id === 'trader' ? 'bandana' : 'none', pack: gt.id === 'trader', cape: gt.id === 'noble' ? '#3b1f66' : null });
// 캔버스에 캐릭터를 2배로 크게 그림 (프로필·길드장 선택용)
function drawPortrait(cv, look) {
  if (!cv) return;
  const c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, cv.width, cv.height);
  const s = getSprite(Object.assign({ ui: true }, look), 0, 1), k = Math.max(1, Math.min(2, Math.floor(Math.min(cv.height / s.height, cv.width / s.width))));   // 도트마다 크기가 달라 가운데·바닥 맞춤
  c.drawImage(s, Math.round(cv.width / 2 - s.cx * k), cv.height - s.height * k, s.width * k, s.height * k);
}
function openResetConfirmModal() {
  openModal('🏠 타이틀로', `<div class="px-card p-2.5 text-[11px]">진행 상황을 저장하고 타이틀 화면으로 돌아갑니다. 타이틀에서 [불러오기]로 이어서 할 수 있어요.</div>
    <div class="flex gap-2"><button class="px-btn px-btn-gold flex-1 py-1.5" onclick="DG.toTitle()">저장하고 타이틀로</button><button class="px-btn flex-1 py-1.5" onclick="closeModal()">취소</button></div>`);
}

/* =========================================================================
   14. 튜토리얼 (협회 수습 서기 레온)
   ========================================================================= */
// 처음 하는 사람도 따라올 수 있게: 설명(btn) 단계와 직접 해 보기(wait) 단계를 섞음. wait 단계는 해내면 자동으로 넘어감
const TUT = [
  { text: '어서 오세요, 길드장님! 저는 협회 수습 서기 레온입니다. 이 미궁 길드를 대륙 최고의 S급 길드로 키우는 걸 도와드릴게요!', btn: '좋아요!' },
  { text: '이 게임은 길드에 시설을 지어 모험가 손님을 받고, 손님이 쓰는 돈과 명성으로 협회 등급(F → S)을 올리는 경영 게임이에요. 화면은 드래그로 이동, 두 손가락 벌리기(PC는 휠)로 확대할 수 있어요.', btn: '알겠어요' },
  { text: '먼저 시설을 지어요. 하단 [🏗️ 시설]을 누르거나 1F의 빈 칸(+)을 눌러 🍺 선술집이나 🎒 모험가 상점을 지어보세요. 손님이 이용할 때마다 돈이 들어와요!', wait: 'build', pulse: 'dock-btn-facility' },
  { text: '2F를 쓰려면 층을 이어야 해요! [🪜 이동]에서 나무 계단을 골라 1F에 하나 지으면 바로 위 2F와 연결돼요. (배치 중 [↔️ 좌우 반전] 버튼으로 방향을 바꿀 수 있어요)', wait: 'connect', pulse: 'dock-btn-transit' },
  { text: '좋아요! 이제 2F에 숙소를 지어 볼까요? [🏗️ 시설]에서 모험가 여관을 골라 2F 빈 칸에 지으세요. 2F~3F 생활 구역은 숙박 시설의 ★선호 구역이라 보너스가 붙어요!', wait: 'inn', pulse: 'dock-btn-facility' },
  { text: '길드를 돌아다니는 손님을 직접 눌러 보세요! 이름·직업과 💗좋아하는 것(욕구), 만족도를 볼 수 있어요. 머리 위 아이콘(🍺🛍️💤 등)은 지금 찾고 있는 시설이에요.', wait: 'agentInfo' },
  { text: '손님 만족도는 0에서 시작해 원하는 시설을 이용할 때마다 올라요. 100을 채우면 😊만족 손님! 만족 손님이 쌓이면 새 시설·새 손님이 해금돼요. 하단 [📖 도감]에서 다음 목표를 확인해 보세요.', wait: 'dex', pulse: 'dock-btn-dex' },
  { text: '길드가 좁아지면 넓혀요! 열린 칸 바로 옆, 맨 위층의 위(🏗️ 증축), 맨 아래층의 아래(⛏️ 굴착)를 누르면 공사할 수 있어요. 돈이 모이면 한 번 넓혀 보세요.', wait: 'dig' },
  { text: '손님 중 머리 위에 🗡️파란 배지가 있는 건 용병이에요. 머무는 동안 캐릭터를 누르거나 [🛡️ 용병단]에서 고용하세요!', wait: 'hire', pulse: 'dock-btn-exclusive' },
  { text: '고용한 용병은 길드 시설을 이용하며 저절로 강해져요. [⚔️ 토벌]에서 단계를 고르고 파티를 편성해 출정해 보세요! 지역 보스를 처음 쓰러뜨리면 새 시설이 열려요.', wait: 'expedition', pulse: 'dock-btn-subjugation' },
  { text: '기본은 끝이에요! 💡 앞으로 제가 협회와 손님들이 맡긴 📜길드 의뢰를 하나씩 가져올게요. 해결하면 보상이 나와요. 시설을 나란히 지으면 숨은 🔗콤보가, 구역에 맞게 지으면 ★보너스가 붙어요. 막히면 상단 [❓ 안내서]를 펼쳐 보세요. 건승을 빕니다!', btn: '시작하기' }
];
// 각 wait 단계를 이미 해냈는지 (해냈으면 자동으로 다음 단계)
const TUT_DONE = {
  build: () => state.placements.some(p => p.kind === 'facility' && !isTransit(p) && p.defId !== 'guild_reception'),
  connect: () => nav.reachFloors.has(GROUND - 1),
  inn: () => hasUpperLodging(),
  dig: () => !!state.tutDug,
  hire: () => state.exclusives.some(e => !e.heroId),
  expedition: () => Object.keys(state.cleared).length > 0
};
function tutorialSync() {
  let moved = false;
  while (state.tutorial >= 0 && state.tutorial < TUT.length) {
    const t = TUT[state.tutorial];
    if (!t.wait || !TUT_DONE[t.wait] || !TUT_DONE[t.wait]()) break;
    state.tutorial++; moved = true;
  }
  if (state.tutorial >= TUT.length) state.tutorial = -1;
  return moved;
}
function renderTutorial() {
  document.querySelectorAll('.tutorial-pulse').forEach(el => el.classList.remove('tutorial-pulse'));
  const box = $('tutorial-box');
  if (state.tutorial < 0 || state.tutorial >= TUT.length) {
    // 튜토리얼이 끝나면 같은 말풍선으로 레온이 새 의뢰를 가져옴 (js/quests.js)
    const q = typeof questPopupHead === 'function' ? questPopupHead() : null;
    box.classList.toggle('hidden', !q);
    if (q) {
      $('tut-step-badge').textContent = '📜 새 의뢰';
      $('tut-text').innerHTML = questOfferHtml(q);
      $('tut-action-btn').textContent = '맡을게요!'; $('tut-action-btn').disabled = false;
      $('tut-skip-btn').style.visibility = 'hidden';
    }
    return;
  }
  const t = TUT[state.tutorial];
  box.classList.remove('hidden');
  $('tut-skip-btn').style.visibility = '';
  $('tut-step-badge').textContent = `${state.tutorial + 1}/${TUT.length}`;
  $('tut-text').textContent = t.text;
  const btn = $('tut-action-btn');
  btn.textContent = t.btn || '진행 중...';
  btn.disabled = !t.btn;
  if (t.pulse && $(t.pulse)) {
    $(t.pulse).classList.add('tutorial-pulse');
    // 모바일: 가리키는 버튼이 닫힌 ☰ 메뉴 안에 있으면 메뉴 버튼을 깜빡임
    if ($('mob-menu').contains($(t.pulse)) && $('mob-menu').classList.contains('hidden')) $('mob-menu-btn').classList.add('tutorial-pulse');
  }
}
/* 📱 모바일 ☰ 메뉴 — 폭 640px 이하에서는 하단 도크 버튼들을 왼쪽 위 메뉴로 옮김 (버튼 id·배지는 그대로) */
const isMobileLayout = () => window.matchMedia('(max-width: 640px)').matches;
// ⏸ 팝업이 떠 있는 동안 게임 진행 멈춤: 모든 창(메뉴·도감·해금·영웅 제안 등) · 모바일 ☰ 메뉴 · 소리 조절 창 · 새 의뢰 알림
function popupPaused() {
  if (window.BALANCE_SIM || (typeof inTitle !== 'undefined' && inTitle)) return false;
  if (!$('modal-overlay').classList.contains('hidden')) return true;
  if (isMobileLayout() && !$('mob-menu').classList.contains('hidden')) return true;
  if ($('sound-pop')) return true;
  if (state.tutorial < 0 && state.questPopup && state.questPopup.length && !$('tutorial-box').classList.contains('hidden')) return true;
  return false;
}
function toggleMobMenu(open) {
  const m = $('mob-menu'), btn = $('mob-menu-btn');
  const show = typeof open === 'boolean' ? open : m.classList.contains('hidden');
  m.classList.toggle('hidden', !show);
  btn.textContent = show ? '✕ 닫기' : '☰ 메뉴';
  btn.setAttribute('aria-expanded', show ? 'true' : 'false');
  if (show) SoundFX.click();
  if (typeof renderTutorial === 'function' && state.tutorial >= 0) renderTutorial();   // 깜빡임 대상 다시 계산
}
function placeDock() {
  const row = $('dock-row'), target = isMobileLayout() ? $('mob-menu') : document.querySelector('footer');
  if (row && target && row.parentElement !== target) target.appendChild(row);
  if (!isMobileLayout()) toggleMobMenu(false);
}
// 메뉴에서 버튼을 고르면 닫기 · 게임 화면을 누르면 닫기
$('mob-menu').addEventListener('click', e => { if (e.target.closest('button')) toggleMobMenu(false); });
$('gameCanvas').addEventListener('pointerdown', () => { if (!$('mob-menu').classList.contains('hidden')) toggleMobMenu(false); });
window.addEventListener('resize', placeDock);
placeDock();
function tutorialEvent(ev) {
  if (state.tutorial < 0) return;
  const t = TUT[state.tutorial];
  if (t && t.wait === ev) { state.tutorial++; tutorialSync(); SoundFX.fanfare(); renderTutorial(); saveGame(); }
  else if (tutorialSync()) { renderTutorial(); saveGame(); }
}
function onTutorialActionClick() {
  SoundFX.click();
  if (state.tutorial < 0) { acceptQuestPopup(); return; }
  const t = TUT[state.tutorial];
  if (!t || !t.btn) return;
  state.tutorial++;
  if (state.tutorial >= TUT.length) state.tutorial = -1;
  tutorialSync();   // 이미 해낸 단계는 자동 통과
  renderTutorial();
  saveGame();
}
/* ❓ 길드 안내서 — 언제든 열어 보는 도움말 (처음 하는 사람용) */
const GUIDE = [
  { id: 'basics', t: '🏁 기본 흐름', h: `<ol class="space-y-1" style="list-style:decimal;padding-left:18px">
      <li><b>시설을 짓는다</b> — 빈 칸(+)을 누르거나 하단 [🏗️ 시설].</li>
      <li><b>손님이 찾아와</b> 원하는 시설을 이용하고 <b>돈(🪙)</b>과 <b>명성(★)</b>을 남겨요.</li>
      <li>돈으로 시설을 더 짓고, 강화하고(시설을 눌러 ⬆️), 길드를 넓혀요.</li>
      <li>명성·매력·콤보·토벌로 <b>길드 점수</b>가 오르면 <b>협회 등급</b>이 F → S로 올라가요. <b>S등급이 목표!</b></li>
      <li>등급이 오를수록 새 시설·손님·영웅·경영 기능이 열려요.</li></ol>` },
  { id: 'guests', t: '👥 손님과 욕구', h: `<div>손님마다 <b>좋아하는 것(욕구)</b>이 있어요. 손님을 눌러 확인하세요.</div>
      <div>${Object.entries(GAME_DATA.guests.needNames || {}).map(([k, n]) => `${NEED_ICON[k] || ''}${n}`).join(' · ')}</div>
      <div>머리 위 아이콘은 <b>지금 찾는 시설</b>이에요. 그런 시설이 없거나 갈 수 없으면(계단 미연결) 만족도가 떨어져요.</div>
      <div>💡 다양한 욕구를 채울 수 있게 여러 종류의 시설을 골고루 지으세요.</div>` },
  { id: 'sat', t: '😊 만족도와 해금', h: `<div>손님은 만족도 <b>${SAT_CFG.start}</b>에서 시작해 원하는 시설을 이용할 때마다 올라요. 장식·콤보·★선호 구역은 더 크게 올려 줘요. 원하는 시설이 없으면 떨어져요.</div>
      <div>만족도 <b>${SAT_CFG.happyAt}</b>을 채운 손님 = <b>😊 만족 손님</b>. 이 수가 쌓이면 <b>새 시설·새 손님</b>이 해금돼요 (📖 도감에서 조건 확인). 해금되면 게임이 잠깐 멈추고 알려 줘요.</div>
      <div>만족한 손님은 가끔 팁·용병 소개·새 손님 소개·설계도·📜콤보 레시피, 때로는 <b>🌟영웅 소개</b>까지 해 줘요.</div>` },
  { id: 'quest', t: '📜 의뢰와 길드 스탯', h: `<div>서기 레온이 협회와 손님들이 맡긴 <b>📜 길드 의뢰</b>를 며칠마다 하나씩 가져와요 (지금 길드 형편에 맞는 것 위주로, 무작위). 맡은 의뢰는 왼쪽 위 의뢰판에 ${QUEST_CFG.maxActive || 3}개까지 쌓여요. 달성하면 <b>[보상 받기]</b> — 골드·명성·초대장·📜레시피, 때로는 <b>4칸 특수 시설</b>이 열려요.</div>
      <div><b>길드 스탯</b>: 시설마다 🛏️휴식 · 🛍️쇼핑 · ⚔️전투 점수가 있어요 (예: 무기 상점 = 쇼핑+전투). 지으면 길드 스탯이 오르고, 강화하면 더 올라요. 의뢰와 1·2·3분기 시상식(휴식 · 쇼핑 · 전투)에 쓰여요 (상단 스탯 배지를 눌러 확인).</div>` },
  { id: 'build', t: '🏗️ 층과 공사', h: `<div>위에서부터 <b>6F~2F(지상)</b> · <b>1F(입구)</b> · <b>B1~B6(지하)</b>.</div>
      <div>🏗️ <b>증축</b>: 맨 위층의 바로 위 칸 · ⛏️ <b>굴착</b>: 맨 아래층의 바로 아래 칸 · 좌우 확장: 열린 칸 바로 옆.</div>
      <div>🪜 <b>계단</b>은 지은 층과 <b>바로 위층</b>을 이어요 (2F로 가려면 1F에, B1로 가려면 B1에). 연결되지 않은 층의 시설은 ⚠️ 단절 — 손님이 못 가요.</div>
      <div>🛗 승강기는 같은 열로 위아래 이어 쌓으면 더 빠르게 이동해요.</div>` },
  { id: 'combo', t: '🔗 콤보와 구역', h: `<div><b>콤보</b>: 특정 시설을 나란히·같은 층·위아래로 지으면 발동하는 숨은 보너스(수익·매력·만족). 조건은 비밀 — 직접 찾아보세요!</div>
      <div><b>구역</b>: 층마다 구역이 있어요 (지상 상권·생활·마탑·단련·심층). 시설의 <b>★선호 구역</b>에 지으면 수익·만족 보너스.</div>
      <div><b>장식</b>: 주변 8칸(상하좌우·대각선)에 걸친 시설에 매력·만족 오라를 줘요. 콤보도 대각선까지 맞닿으면 인접으로 쳐요.</div>` },
  { id: 'merc', t: '🛡️ 용병과 토벌', h: `<div>🗡️ 파란 배지 = 길드에 들른 <b>용병</b>. 머무는 동안만 고용할 수 있어요 (캐릭터 클릭 또는 [🛡️ 용병단]).</div>
      <div>고용한 용병은 시설을 이용하며 <b>자동으로 단련</b>돼요. 전투력 = ${powerFormula()}.</div>
      <div>[⚔️ 토벌]에서 최대 3명을 보내요 (4번째 지역 「지하 검투장」부터는 4명). <b>권장 전투력</b>을 넘길수록 성공 확률↑. 처음 클리어하면 새 시설이 열려요.</div>
      <div>새 직업의 용병은 지금 오는 용병을 <b>만족시키면</b> 찾아와요 ([🛡️ 용병단] → 📖 직업 탭).</div>` },
  { id: 'hero', t: '🌟 영웅', h: `<div>영웅은 <b>협회 등급 · 명성 · 좋아하는 시설</b> 조건을 채우면 가끔 길드를 찾아와요 ([🌟 영웅]에서 조건 확인).</div>
      <div>좋아하는 시설을 이용할수록 만족도가 오르고, <b>100</b>이 되면 머무는 동안 고용을 제안할 수 있어요. 실패해도 만족도는 유지돼요.</div>
      <div>🎟️ 초대장이나 만족도 100 손님의 소개로도 만날 수 있어요.</div>` },
  { id: 'manage', t: '👔 경영 (후반)', h: `<div>협회 <b>${MANAGE.unlockRank}등급</b>부터 [👔 경영]이 열려요.</div>
      <div><b>직원</b>: 매일 급여를 받는 대신 수입·만족도·손님 수·유지비·단련·토벌을 도와요.</div>
      <div><b>축제</b>: 큰돈을 들여 며칠간 손님을 크게 늘려요 (쿨타임 있음).</div>
      <div><b>시설 Lv.4·5</b>: 높은 등급이 되면 시설 정보 창에서 강화할 수 있어요.</div>` },
  { id: 'run', t: '🔁 회차', h: `<div><b>${RUNS.clearRank}등급</b>을 달성하면 회차 클리어! 계속 플레이하거나 다음 회차를 시작할 수 있어요.</div>
      <div>2회차부터: ⏩ 배속 해금 · 시작 자금 보너스 · 지난 회차 콤보 힌트 · 새 손님과 영웅 · 진 엔딩.</div>
      <div>🏆 랭킹 창 → [📜 회차 결산]: 클리어 후 회차를 마치면 기록(시상식 1위·종합 대상·보스·영웅·콤보·만족 손님)만큼 🎖️ 훈장을 받고, 훈장으로 🏛️ 유산(시작 자금·명성·수입·전투력·고용비·증축 권리)을 사서 다음 회차를 더 강하게 시작해요.</div>
      <div>💾 길드장 프로필(또는 타이틀 → 설정)의 [저장 코드]로 길드를 글자 코드·파일로 내보내고 다른 기기에서 불러올 수 있어요.</div>` }
];
let guideTopic = 'basics';
function openGuide(topic) {
  if (mode) cancelInteractionMode();
  if (topic) guideTopic = topic;
  SoundFX.click();
  const g = GUIDE.find(x => x.id === guideTopic) || GUIDE[0];
  openModal('📘 길드 안내서', `<div class="flex flex-wrap gap-1">${GUIDE.map(x => `<button class="px-btn ${x.id === g.id ? 'px-btn-gold' : ''} px-2 py-0.5 text-[10px]" onclick="DG.guide('${x.id}')">${x.t}</button>`).join('')}</div>
    <div class="px-card p-2.5 text-[11px] space-y-1.5 leading-relaxed"><div class="font-bold text-[12px]">${g.t}</div>${g.h}</div>
    ${state.tutorial < 0 ? '<button class="px-btn w-full py-1 text-[11px]" onclick="DG.restartTutorial()">🎓 튜토리얼 처음부터 다시 보기</button>' : ''}`);
}
function skipTutorial() { state.tutorial = -1; renderTutorial(); saveGame(); }
function drawLeonPortrait() {
  const c = $('leonPortrait').getContext('2d');
  c.imageSmoothingEnabled = false;
  c.clearRect(0, 0, 44, 44);
  rect(c, 0, 0, 44, 44, '#2f2338');
  // 캐릭터 도트(data/charbase.js 의 clerk)를 가슴 위까지 잘라 1.5배로 (도트 한 칸 = 3px)
  const bases = (GAME_DATA.charbase && GAME_DATA.charbase.bases) || [], bi = bases.findIndex(b => b.id === 'clerk');
  const look = { ui: true, base: bi >= 0 ? bi : null, seed: 'leon', hair: '#c97b3a', color: PAL.sapphireMid, pants: '#3a3550', weapon: 'scroll' };
  const s = getSprite(look, 0, 1);
  c.imageSmoothingEnabled = false;
  c.drawImage(s, 22 - s.cx * 1.5, 44 - (s.foot - 5) * 1.5, s.width * 1.5, s.height * 1.5);
}

/* =========================================================================
   15. HUD
   ========================================================================= */
function updateHUD() {
  $('hud-gold').textContent = `${fmt(state.gold)}G`;
  $('hud-gold').style.color = state.gold < 0 ? '#ff8080' : '';
  $('hud-fame').textContent = fmt(state.fame);
  $('hud-charm').textContent = fmt(layoutStats.totalCharm);
  $('hud-combo-count').textContent = layoutStats.active.length;
  const rs = typeof state.satRecent === 'number' ? state.satRecent : null;
  $('hud-sat-icon').textContent = satFace(rs);
  $('hud-sat').textContent = rs == null ? '-' : Math.round(rs);
  $('hud-sat').style.color = satColor(rs);
  $('hud-happy').textContent = fmt(happyTotal());
  const gs = layoutStats.guild || { rest: 0, shop: 0, combat: 0, fun: 0 };
  $('hud-gstat').textContent = `🛏️${fmt(gs.rest)} 🛍️${fmt(gs.shop)} ⚔️${fmt(gs.combat)} 🎭${fmt(gs.fun || 0)}`;
  renderQuestTracker();
  $('hud-guild-name').textContent = state.guildName;
  $('hud-gm-icon').textContent = state.gmIcon;
  $('hud-tier').textContent = `${RANK_ORDER[state.tierIdx]}등급 ⓘ`;
  const gt = GM_MAP[state.gmType];
  $('hud-gm-label').textContent = `${runNo() > 1 ? runNo() + '회차 • ' : ''}${gt ? gt.name + ' ' : ''}${state.gmName || '길드장'}`;   // 협회 순위는 시상식 때만 공개
  // 배속 버튼: 잠겨 있으면 🔒 표시
  const sl = !speedUnlocked();
  [2, 4].forEach(v => { const el = $('spd-' + v); el.textContent = (sl ? '🔒' : '') + v + '▶'; el.title = sl ? '1회차 클리어 후(2회차부터) 해금' : `${v}배속`; el.style.opacity = sl ? 0.55 : ''; });
  const un = layoutStats.unreachable.length;
  $('hud-unreach-badge').classList.toggle('hidden', un === 0);
  $('hud-unreach-count').textContent = un;
  const d = Math.floor(state.time), s = season();
  const hour = Math.floor((state.time % 1) * 24), minute = Math.floor(((state.time % 1) * 24 % 1) * 6) * 10;
  $('hud-season-icon').textContent = s.icon;
  $('hud-date').textContent = `${Math.floor(d / 360) + 1}년 ${Math.floor((d % 360) / 30) + 1}월 ${d % 30 + 1}일 (${s.name}) ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  { const ne = nextEvalInfo(d); $('hud-eval-d').textContent = `${ne.short} D-${ne.left}`; }
}
function updateDockBadges() {
  const vm = typeof visitingMercs === 'function' ? visitingMercs().length : 0;
  $('dock-excl-badge').textContent = `(${state.exclusives.length})${vm ? ` +${vm}🍺` : ''}`;
  const offer = HEROES_DATA.some(h => state.heroes[h.id] && state.heroes[h.id].offer);
  $('dock-hero-badge').textContent = `(${HEROES_DATA.filter(h => state.heroes[h.id] && state.heroes[h.id].joined).length}/${HEROES_DATA.length})${offer ? ' 🤝!' : ''}`;
  $('dock-btn-subjugation').textContent = state.expRest > 0 ? '⚔️ 토벌 (재정비)' : '⚔️ 토벌';
  // 떠돌이 상인 측면 탭: 와 있는 동안 남은 시간 표시
  const pa = typeof peddlerAgent === 'function' ? peddlerAgent() : null, here = !!(pa && pa.stayLeft > 0 && !inTitle);
  $('peddler-tab').classList.toggle('hidden', !here);
  if (here) { const s = Math.ceil(pa.stayLeft); $('peddler-tab-time').textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
  // 축제 배지
  const fest = festivalActive();
  $('festival-badge').classList.toggle('hidden', !fest || inTitle);
  if (fest) $('festival-badge').textContent = `🎉 축제 중 • ${Math.max(0, Math.ceil(state.festival.until - state.time))}일 남음`;
  $('dock-btn-manage').textContent = state.tierIdx >= tierIdxOf(MANAGE.unlockRank) ? '👔 경영' : `🔒 경영 (${MANAGE.unlockRank}등급)`;
}

/* =========================================================================
   16. 전역 바인딩 (HTML onclick)
   ========================================================================= */
const DG = {
  confirmDig() { if (pendingDig) doDig(pendingDig); },
  buyRight(k) { if (buyRight(k) && pendingDig) { const d = digInfo(pendingDig.floor, pendingDig.l); if (d) openDigConfirm(d); else closeModal(); } },
  catalogTab(k) { catalogKind = k; SoundFX.click(); renderCatalog(); },
  guide(id) { openGuide(id); },
  restartTutorial() { state.tutorial = 0; closeModal(); renderTutorial(); saveGame(); },
  gearUp(exclId, slot) { if (upgradeGear(exclId, slot)) { const b = $('modal-body'), st = b.scrollTop; renderExclusive(); b.scrollTop = st; } },
  heroRoom(heroId) { if (upgradeHeroRoom(heroId)) { const b = $('modal-body'), st = b.scrollTop; renderHeroes(); b.scrollTop = st; } },
  mercTab(k) { mercTab = k; mercSel = null; SoundFX.click(); renderExclusive(); },
  mercSelect(key) { mercSel = key; SoundFX.click(); const b = $('modal-body'), st = b.scrollTop; renderExclusive(); b.scrollTop = st; },
  hireStaff(id) { hireStaff(id); renderManage(); },
  fireStaff(id) { fireStaff(id); renderManage(); },
  startFestival() { startFestival(); renderManage(); },
  // 다음 회차: 같은 길드장·길드 이름으로 새로 시작 (회차 혜택은 newGame 에서 적용)
  nextRun() { closeModal(); DG.newGame(GM_MAP[state.gmType] ? state.gmType : GM_TYPES[0].id, state.gmName, state.guildName); hideTitle(); },
  finishRun() { finishRun(); },
  buyPerk(id, starting) { buyPerk(id); openLegacyShop(starting); },
  saveCode() { openSaveCode(); },
  openPeddler() { SoundFX.click(); if (mode) cancelInteractionMode(); renderPeddler(); },
  toggleAgentStats(agentId) {
    agentStatsOpen = !agentStatsOpen; SoundFX.click();
    const a = agents.find(x => x.id === agentId);
    if (a) openAgentInfo(a); else closeModal();
  },
  dexTab(k) { dexTab = k; SoundFX.click(); renderDex(); $('modal-body').scrollTop = 0; },
  chooseBuild, upgrade, demolish, startMove,
  flipStairs(uid) { flipStairs(uid); openPlacementInfo(uid); },
  openPlacement(uid) { SoundFX.click(); openPlacementInfo(uid); },
  hireMerc(agentId) {
    if (hireMercAgent(agentId)) { if (modalRefresher === renderExclusive) renderExclusive(); else closeModal(); }
  },
  hireHero(heroId) {
    const r = tryHireHero(heroId);
    if (r === null) return;
    closeModal();
  },
  inviteHero(heroId) { if (inviteHero(heroId)) renderHeroes(); },
  buyPeddler(id) { buyFromPeddler(id); renderPeddler(); },
  buyRecipe(id) { buyRecipeFromPeddler(id); renderPeddler(); },
  claimQuest(id) { claimQuest(id); },
  questFold() { questFold = !questFold; questSig = ''; SoundFX.click(); renderQuestTracker(); },
  questLog() { if (mode) cancelInteractionMode(); openQuestLog(); },
  focusAgent(agentId) {
    const a = agents.find(x => x.id === agentId);
    if (!a) return;
    closeModal();
    centerOn(Math.max(a.x, cellX(0)), a.y - 20);
    showToast('📍 여기 있어요! 캐릭터를 눌러 고용할 수 있어요');
  },
  dismiss(id) {
    const e = exclById(id); if (!e || e.away || e.heroId) return;
    state.exclusives.splice(state.exclusives.indexOf(e), 1);
    removeExclAgent(id);
    updateDockBadges(); saveGame(); renderExclusive();
  },
  selectExp(id) { selExp = id; SoundFX.click(); renderSubjugation(); },
  subjRegion(id) { subjRegion = id; selExp = null; SoundFX.click(); renderSubjugation(); },
  toggleParty(id) { if (partySel.has(id)) partySel.delete(id); else if (partySel.size < partyMaxOf(EXP_MAP[subjRegion])) partySel.add(id); renderSubjugation(); },
  depart() { if (selExp && partySel.size && startBattle(selExp, [...partySel])) { partySel.clear(); selExp = null; } },
  battleSpeed(v) { if (B) B.mul = v; [1, 2, 4].forEach(n => { const el = $('bspd-' + n); if (el) el.classList.toggle('px-btn-gold', n === v); }); },
  battleSkip() { if (B) battleSkipAll(); },
  battleClose() { SoundFX.click(); closeBattle(); },
  jsonView(k) { jsonView = k; renderDevtools(); },
  cheat(k) {
    if (k === 'gold') state.gold += 5000;
    if (k === 'fame') state.fame += 200;
    if (k === 'day') { state.time = Math.floor(state.time) + 1 + (state.time % 1); }
    if (k === 'exp') EXPEDITIONS_DATA.forEach(ex => { state.cleared[ex.id] = state.cleared[ex.id] || 1; ex.stages.forEach(s => { state.cleared[s.id] = state.cleared[s.id] || 1; }); });
    if (k === 'merc') spawnMerc();
    if (k === 'ticket') state.inviteTickets++;
    if (k === 'export') {
      try {
        const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
        const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'dungeon_guild_save.json'; a.click();
      } catch (e) { showToast('내보내기 실패'); }
      return;
    }
    recomputeLayout(); saveGame(); showToast('🛠️ 적용 완료'); renderDevtools();
  },
  setIcon(ic) { state.gmIcon = ic; openGuildMasterProfile(); },
  saveProfile() {
    const v = ($('gm-name').value || '').trim();
    if (v) state.guildName = v.slice(0, 12);
    staticDirty = true; saveGame(); closeModal(); updateHUD();
  },
  // 새 게임: 길드장 선택 결과로 상태를 새로 만듦 (title.js 에서 호출)
  newGame(gmType, gmName, guildName) {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ }
    state = newState();
    const gt = GM_MAP[gmType];
    state.gmType = gmType; state.gmIcon = gt.icon;
    state.gmName = (gmName || '').trim().slice(0, 10) || '길드장';
    state.guildName = (guildName || '').trim().slice(0, 12) || '미궁 길드';
    state.gold += gt.startGold || 0;
    // 회차: 지금까지 클리어한 횟수 + 1. 2회차부터 시작 자금 보너스
    state.run = meta.clears + 1;
    if (state.run >= 2) { state.gold += RUNS.ngGold; state.tutorial = -1; }   // 2회차부터는 튜토리얼 생략
    applyPerksToNewRun();   // 🏛️ 유산 (manage.js)
    if (!speedUnlocked() && gameSettings.speed > 1) gameSettings.speed = 1;
    state.muted = gameSettings.muted;
    if (!gameSettings.tutorial) state.tutorial = -1;
    agents.length = 0; particles.length = 0; floats.length = 0;
    closeModal(); cancelInteractionMode(); clearUnlockPopups(); questSig = '';
    mercTimer = MERC_VISIT.firstSpawnSec;
    boot(false);
    pushNews(`${gt.icon} ${gt.name} 출신 ${state.gmName}님이 가랜드 성 길드 관리 협회의 인가를 받아 「${state.guildName}」을(를) 개업했습니다!`);
    saveGame();
  },
  toTitle() { saveGame(); closeModal(); cancelInteractionMode(); if (unlockResume != null && speed === 0) speed = unlockResume; clearUnlockPopups(); showTitle(); }
};
Object.assign(window, {
  DG, closeModal, openModal, openGuildMasterProfile, openDockModal, focusFirstUnreachable, focusCameraZone, setZoom, setSpeed,
  toggleMute, toggleBgm, openSoundPanel, confirmPlacement, panStart, panStop, soundVol, soundVolDone, soundToggle, openResetConfirmModal, cancelInteractionMode, skipTutorial, onTutorialActionClick, openBuildCatalog, toggleMoveSelectMode, openDex, openGuide,
  confirmUnlock, openGuildStats, toggleMobMenu
});
