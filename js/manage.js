// manage.js — 후반 시스템: 시설 Lv.4~5 · 직원 · 축제 · 회차(엔딩 · 2회차 · 배속 해금)
// 숫자는 전부 data/manage.js 에서 조절합니다.


const MANAGE = GAME_DATA.manage;
const STAFF_MAP = {}; MANAGE.staff.forEach(s => { STAFF_MAP[s.id] = s; });
const FEST = MANAGE.festival;
const RUNS = MANAGE.runs;

/* ── 1. 시설 Lv.4·5 — Lv.3 수치에 배율을 곱해 자동 생성 (data/facilities.js 는 그대로) ── */
(MANAGE.highLevels || []).forEach(h => FACILITIES_DATA.facilities.forEach(f => {
  if (f.levels.length < 3 || f.levels.length !== h.level - 1) return;
  const b = f.levels[2];
  f.levels.push({
    level: h.level, rank: h.rank,
    upgradeCost: Math.round(b.upgradeCost * h.costX / 10) * 10,
    income: Math.round(b.income * h.incomeX), charm: Math.round(b.charm * h.charmX), upkeep: Math.round(b.upkeep * h.upkeepX)
  });
}));
// 다음 레벨로 강화할 수 없는 이유 (가능하면 '')
function upgradeLockReason(p) {
  const nx = FAC_MAP[p.defId].levels[p.level];
  if (nx && nx.rank && state.tierIdx < tierIdxOf(nx.rank)) return `협회 ${nx.rank}등급부터 Lv.${nx.level} 강화`;
  return '';
}

/* ── 1-2. ⚒️ 장비 공방 · 🏠 영웅 숙소 — 소속 용병·영웅의 추가 능력치 (전투·전투력에 더해짐) ── */
const GEAR = MANAGE.gear || { slots: [], maxByRank: {}, tiers: [], names: {}, growth: 1.5 };
const HROOM = MANAGE.heroRooms || { costs: [], statPct: 0, likedIncomePct: 0, lv5SatBonus: 0, names: [] };
const gearLv = (e, slot) => (e && e.gear && e.gear[slot]) || 0;
const gearMax = () => GEAR.maxByRank[RANK_ORDER[state.tierIdx]] || 0;
const hasSmithy = () => !!GEAR.smithyId && state.placements.some(p => p.defId === GEAR.smithyId);
// 다음 단계 비용 (대장간이 있으면 할인)
const gearCost = (e, slot) => {
  const s = GEAR.slots.find(x => x.id === slot);
  return Math.round(s.base * Math.pow(GEAR.growth, gearLv(e, slot)) * (hasSmithy() ? 1 - GEAR.smithyDiscount : 1) / 10) * 10;
};
const gearCls = e => (e.heroId ? (HERO_MAP[e.heroId] || {}).cls : e.cls) || 'warrior';
function gearName(e, slot) {
  const lv = gearLv(e, slot), s = GEAR.slots.find(x => x.id === slot);
  const base = ((GEAR.names[gearCls(e)] || {})[slot]) || s.name;
  return lv ? `${GEAR.tiers[lv] ? GEAR.tiers[lv] + ' ' : ''}${base} +${lv}` : `기본 ${base}`;
}
const roomLv = heroId => (state.heroRooms && state.heroRooms[heroId]) || 0;
// 장비 + 영웅 숙소로 붙는 능력치 (기본 능력치는 그대로 두고 따로 계산)
function bonusStats(e) {
  const b = { atk: 0, def: 0, hp: 0, luck: 0 };
  if (!e || !e.id) return b;   // 고용 전 용병 후보는 장비 없음
  GEAR.slots.forEach(s => { const lv = gearLv(e, s.id); Object.entries(s.per).forEach(([k, v]) => { b[k] += v * lv; }); });
  if (e.heroId) { const pct = roomLv(e.heroId) * HROOM.statPct; ['atk', 'def', 'hp', 'luck'].forEach(k => { b[k] += (e[k] || 0) * pct; }); }
  return b;
}
// 전투·전투력에 쓰는 실제 능력치
function effStats(e) {
  const b = bonusStats(e);
  return { atk: e.atk + b.atk, def: e.def + b.def, hp: e.hp + b.hp, luck: (e.luck || 0) + b.luck };
}
function upgradeGear(exclId, slot) {
  const e = exclById(exclId); if (!e) return false;
  if (state.tierIdx < tierIdxOf(GEAR.unlockRank)) { SoundFX.error(); showToast(`🔒 협회 ${GEAR.unlockRank}등급부터 장비를 강화할 수 있어요`); return false; }
  if (gearLv(e, slot) >= gearMax()) { SoundFX.error(); showToast('🔒 등급이 오르면 더 강화할 수 있어요'); return false; }
  const cost = gearCost(e, slot);
  if (state.gold < cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= cost;
  e.gear = e.gear || {}; e.gear[slot] = gearLv(e, slot) + 1;
  SoundFX.fanfare();
  showToast(`⚒️ ${e.name}의 ${gearName(e, slot)} 완성!`);
  saveGame();
  return true;
}
// 영웅 숙소: 좋아하는 태그별 수입 보너스 · Lv.5 만족 보너스 (합류한 영웅 기준)
function heroRoomTagBonus() {
  const inc = {}, sat = {};
  HEROES_DATA.forEach(h => {
    const lv = roomLv(h.id); if (!lv || !(state.heroes[h.id] && state.heroes[h.id].joined)) return;
    h.likes.forEach(t => { inc[t] = (inc[t] || 0) + lv * HROOM.likedIncomePct; if (lv >= 5) sat[t] = (sat[t] || 0) + HROOM.lv5SatBonus; });
  });
  return { inc, sat };
}
const heroRoomIncomeMult = tags => { const { inc } = heroRoomTagBonus(); return 1 + tags.reduce((s, t) => s + (inc[t] || 0), 0); };
function upgradeHeroRoom(heroId) {
  const h = HERO_MAP[heroId], lv = roomLv(heroId), cost = HROOM.costs[lv];
  if (!h || !(state.heroes[heroId] && state.heroes[heroId].joined)) { showToast('합류한 영웅만 숙소를 꾸밀 수 있어요'); return false; }
  if (cost == null) return false;
  if (state.gold < cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= cost;
  state.heroRooms = state.heroRooms || {}; state.heroRooms[heroId] = lv + 1;
  SoundFX.fanfare();
  showEventBanner('🏠 영웅 숙소 단장!', `${h.icon} ${h.name} — ${HROOM.names[lv + 1] || 'Lv.' + (lv + 1)}`, `능력치 +${Math.round((lv + 1) * HROOM.statPct * 100)}% · ${h.likes.map(t => (typeof tagName === 'function' ? tagName(t) : t)).join('·')} 시설 수입 +${Math.round((lv + 1) * HROOM.likedIncomePct * 100)}%${lv + 1 >= 5 ? ` · 만족 +${HROOM.lv5SatBonus}` : ''}`);
  recomputeLayout({ silent: true });
  saveGame();
  return true;
}

/* ── 2. 직원 ── */
const staffLv = id => (state.staff && state.staff[id]) || 0;
// 효과 합산: satStart 는 더하기, 나머지는 곱하기
function staffEffect(effect) {
  let v = effect === 'satStart' ? 0 : 1;
  MANAGE.staff.forEach(s => {
    const lv = staffLv(s.id);
    if (!lv || s.effect !== effect) return;
    const x = s.levels[lv - 1].value;
    v = effect === 'satStart' ? v + x : v * x;
  });
  return v;
}
const staffWages = () => MANAGE.staff.reduce((sum, s) => sum + (staffLv(s.id) ? s.levels[staffLv(s.id) - 1].wage : 0), 0);
const effectText = (effect, v) => ({
  satStart: `시작 만족도 +${v}`, incomeMult: `수입 +${Math.round((v - 1) * 100)}%`, spawnMult: `손님 도착 +${Math.round((v - 1) * 100)}% · 최대 손님 +${Math.round((v - 1) * 20)}`,
  upkeepMult: `유지비 -${Math.round((1 - v) * 100)}%`, trainMult: `용병 단련 +${Math.round((v - 1) * 100)}%`, powerMult: `토벌 전투력 +${Math.round((v - 1) * 100)}%`
}[effect] || effect);
function hireStaff(id) {
  const s = STAFF_MAP[id], lv = staffLv(id), nx = s && s.levels[lv];
  if (!s || !nx) return;
  if (state.tierIdx < tierIdxOf(s.rank)) { SoundFX.error(); showToast(`🔒 협회 ${s.rank}등급부터 고용할 수 있어요`); return; }
  if (state.gold < nx.cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return; }
  state.gold -= nx.cost;
  state.staff = state.staff || {}; state.staff[id] = lv + 1;
  SoundFX.fanfare();
  showToast(lv ? `${s.icon} ${s.name} Lv.${lv + 1} 승급!` : `${s.icon} ${s.name} 고용 완료!`);
  pushNews(`${s.icon} ${s.name}${lv ? ` Lv.${lv + 1}로 승급` : '을(를) 고용'} — ${effectText(s.effect, nx.value)} (하루 급여 ${fmt(nx.wage)}G)`);
  saveGame();
}
function fireStaff(id) {
  const s = STAFF_MAP[id]; if (!s || !staffLv(id)) return;
  state.staff[id] = 0;
  showToast(`${s.icon} ${s.name}을(를) 내보냈어요 (급여 중단)`);
  saveGame();
}

/* ── 3. 축제 ── */
const festivalActive = () => !!(state.festival && state.time < state.festival.until);
const festivalCost = () => FEST.baseCost + FEST.costPerTier * state.tierIdx;
const festivalReadyIn = () => (state.festival ? Math.max(0, Math.ceil(state.festival.until + FEST.cooldownDays - state.time)) : 0);
function startFestival() {
  if (state.tierIdx < tierIdxOf(FEST.rank)) { SoundFX.error(); showToast(`🔒 협회 ${FEST.rank}등급부터 열 수 있어요`); return; }
  if (festivalActive() || festivalReadyIn() > 0) { SoundFX.error(); showToast('🎉 아직 다음 축제를 준비 중이에요'); return; }
  const cost = festivalCost();
  if (state.gold < cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return; }
  state.gold -= cost;
  state.festival = { until: state.time + FEST.days, done: false };
  showEventBanner('🎉 길드 축제 개막!', `${FEST.days}일 동안 손님 ×${FEST.spawnMult}`, `시작 만족도 +${FEST.satStart} • 끝나면 명성 +${FEST.fameEnd}`);
  pushNews(`🎉 ${state.guildName} 축제가 열렸습니다! 온 도시의 모험가들이 몰려듭니다.`);
  SoundFX.fanfare();
  saveGame();
}
// 하루 경과 때 호출: 직원 급여 · 축제 종료
function manageNewDay() {
  const w = staffWages();
  if (w > 0) {
    state.gold -= w;
    const rc = state.placements.find(p => p.defId === 'guild_reception');
    if (rc) addFloatingText(colToPxX(rc.col, 2), floorTop(rc.floor) + 18, `급여 -${fmt(w)}G`, PAL.rubyHi);
  }
  if (state.festival && !state.festival.done && state.time >= state.festival.until) {
    state.festival.done = true;
    state.fame += FEST.fameEnd;
    pushNews(`🎊 축제가 성황리에 끝났습니다! 명성 +${FEST.fameEnd}`);
  }
}
// 손님·용병이 들어올 때 받는 시작 만족도 보너스
const arrivalSatBonus = () => staffEffect('satStart') + (festivalActive() ? FEST.satStart : 0);
const spawnRateMult = () => staffEffect('spawnMult') * (festivalActive() ? FEST.spawnMult : 1);
const guestCapAdd = () => Math.round((staffEffect('spawnMult') - 1) * 20) + (festivalActive() ? FEST.capAdd : 0);

/* ── 4. 회차 (엔딩 · 2회차 · 배속) — 회차 기록은 세이브와 따로 저장 ── */
const META_KEY = 'dungeon_guild_story_meta';
const meta = Object.assign({ clears: 0, trueEnd: false, combos: [] }, (() => { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } })());
function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) { /* 저장 불가 환경 */ } }
const runNo = () => state.run || 1;
const speedUnlocked = () => meta.clears >= 1 || runNo() >= RUNS.speedFromRun;
function playTimeText(sec) { const m = Math.floor((sec || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`; }
function runSummaryHtml() {
  const joined = HEROES_DATA.filter(h => state.heroes[h.id] && state.heroes[h.id].joined).length;
  return `<div class="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px]">
    <div>⏱️ 플레이 <b>${playTimeText(state.playSec)}</b></div><div>📅 <b>${Math.floor(state.time)}</b>일차</div>
    <div>💰 누적 수입 <b>${fmt(state.totalGold)}G</b></div><div>😊 만족 손님 <b>${fmt(happyTotal())}</b>명</div>
    <div>👥 만난 손님 <b>${GUEST_TYPES.filter(g => guestVisitsOf(g.id) > 0).length}/${GUEST_TYPES.length}</b></div><div>🔗 콤보 <b>${state.discovered.length}/${COMBO_DATA.combos.length}</b></div>
    <div>🌟 영웅 <b>${joined}/${HEROES_DATA.length}</b></div><div>⚔️ 토벌 <b>${clearedCount()}/${EXPEDITIONS_DATA.length}</b></div></div>`;
}
// 승급 확인 직후 호출: 회차 클리어 · 진 엔딩
function checkRunGoals() {
  if (RANK_ORDER[state.tierIdx] !== RUNS.clearRank) return;
  if (!state.runCleared) {
    state.runCleared = true;
    meta.clears = Math.max(meta.clears, runNo());
    meta.combos = [...new Set([...(meta.combos || []), ...state.discovered])];
    saveMeta(); saveGame();
    SoundFX.fanfare();
    openModal(`🏆 ${runNo()}회차 클리어!`, `
      <div class="px-card p-3 text-center space-y-1">
        <div class="text-[11px] text-[#8a5539]">가랜드 성 길드 관리 협회 공문</div>
        <div class="text-lg font-bold">「${state.guildName}」 ${RUNS.clearRank}등급 인가</div>
        <div class="text-[11px]">대륙 최고의 길드로 인정받았습니다! 하지만 심연 깊은 곳에는 아직 아무도 모르는 이야기가 남아 있는데…</div></div>
      <div class="px-card p-2">${runSummaryHtml()}</div>
      <div class="px-card p-2 text-[11px] space-y-0.5"><b>🔁 ${runNo() + 1}회차 혜택</b>
        <div>⏩ 배속(2▶·4▶) 해금 — 지금 이어서 플레이해도 쓸 수 있어요</div>
        <div>💰 시작 자금 +${fmt(RUNS.ngGold)}G · 🔗 지난 회차에 발견한 콤보는 도감에 힌트로 표시</div>
        <div>✨ 2회차부터: 새 손님 · 새 영웅 등장, 그리고 진 엔딩</div></div>
      <div class="flex gap-2"><button class="px-btn flex-1 py-1.5" onclick="closeModal()">계속 플레이</button>
      <button class="px-btn px-btn-gold flex-1 py-1.5" onclick="DG.nextRun()">🔁 ${runNo() + 1}회차 시작</button></div>`);
    pushNews(`🏆 ${state.guildName}이(가) ${RUNS.clearRank}등급 길드가 되었습니다! ${runNo()}회차 클리어!`);
    return;
  }
  if (runNo() >= 2 && !state.trueEnd && happyOf(RUNS.trueEndGuest) >= 1) {
    state.trueEnd = true; meta.trueEnd = true; saveMeta(); saveGame();
    const g = GUEST_MAP[RUNS.trueEndGuest];
    SoundFX.fanfare();
    openModal('🌟 진 엔딩', `
      <div class="px-card p-3 text-center space-y-1">
        <div class="text-lg font-bold">${g ? g.icon + ' ' + g.name : '전설'}의 축복</div>
        <div class="text-[11px]">"이 길드라면 내 마지막 모험담을 맡겨도 되겠군." — 대륙의 모든 미궁을 정복한 전설이 「${state.guildName}」에 머물기로 했습니다. 길드의 이름은 이제 전설이 되었습니다.</div></div>
      <div class="px-card p-2">${runSummaryHtml()}</div>
      <div class="px-card p-2 text-[11px] text-center">🎉 플레이해 주셔서 감사합니다! 길드 경영은 계속 이어서 즐길 수 있어요.</div>
      <button class="px-btn px-btn-gold w-full py-1.5" onclick="closeModal()">계속 플레이</button>`);
    pushNews(`🌟 진 엔딩 달성! ${state.guildName}의 이름이 대륙의 전설이 되었습니다.`);
  }
}

/* ── 5. 경영 창 (직원 · 축제) ── */
function renderManage() {
  if (state.tierIdx < tierIdxOf(MANAGE.unlockRank)) {
    openModal('👔 길드 경영', `<div class="px-card p-3 text-[11px]">🔒 협회 <b>${MANAGE.unlockRank}등급</b>이 되면 직원을 고용하고 축제를 열 수 있어요.<div class="mt-1">직원은 매일 급여를 받는 대신 수입·만족도·손님 수·유지비·용병 단련·토벌을 도와줍니다.</div></div>`);
    return;
  }
  const staffCards = MANAGE.staff.map(s => {
    const lv = staffLv(s.id), cur = lv ? s.levels[lv - 1] : null, nx = s.levels[lv], locked = state.tierIdx < tierIdxOf(s.rank);
    const btn = !nx ? '<div class="text-[10px] font-bold text-center">⭐ 최고 레벨</div>'
      : locked ? `<div class="text-[10px] font-bold text-[#b8323f]">🔒 ${s.rank}등급부터</div>`
      : `<button class="px-btn ${lv ? 'px-btn-gold' : 'px-btn-green'} w-full py-1 text-[10px]" ${state.gold < nx.cost ? 'disabled' : ''} onclick="DG.hireStaff('${s.id}')">${lv ? `⬆️ Lv.${lv + 1}` : '🤝 고용'} ${fmt(nx.cost)}G<div class="font-normal">${effectText(s.effect, nx.value)} · 급여 ${fmt(nx.wage)}G/일</div></button>`;
    return `<div class="px-card p-2 space-y-1 ${locked ? 'opacity-60' : ''}">
      <div class="flex justify-between gap-1"><b>${s.icon} ${s.name}</b><span class="text-[10px] shrink-0">${lv ? `Lv.${lv}/${s.levels.length}` : '미고용'}</span></div>
      <div class="text-[10px] leading-snug">${s.desc}</div>
      ${cur ? `<div class="text-[10px] text-[#2f8243]">현재: ${effectText(s.effect, cur.value)} · 급여 ${fmt(cur.wage)}G/일</div>` : ''}
      ${btn}${lv ? `<button class="text-[10px] underline text-[#8a5539]" onclick="DG.fireStaff('${s.id}')">내보내기 (급여 중단)</button>` : ''}</div>`;
  }).join('');
  const fLocked = state.tierIdx < tierIdxOf(FEST.rank), wait = festivalReadyIn();
  const festCard = `<div class="px-card p-2 space-y-1 ${fLocked ? 'opacity-60' : ''}">
    <div class="flex justify-between"><b>🎉 길드 축제</b><span class="text-[10px]">${festivalActive() ? `진행 중 (${Math.ceil(state.festival.until - state.time)}일 남음)` : wait ? `다음 축제까지 ${wait}일` : '개최 가능'}</span></div>
    <div class="text-[10px]">${FEST.days}일 동안 손님 도착 ×${FEST.spawnMult} · 최대 손님 +${FEST.capAdd} · 시작 만족도 +${FEST.satStart} · 끝나면 명성 +${FEST.fameEnd} (끝난 뒤 ${FEST.cooldownDays}일 준비 기간)</div>
    ${fLocked ? `<div class="text-[10px] font-bold text-[#b8323f]">🔒 ${FEST.rank}등급부터</div>`
      : `<button class="px-btn px-btn-purple w-full py-1 text-[11px]" ${festivalActive() || wait || state.gold < festivalCost() ? 'disabled' : ''} onclick="DG.startFestival()">🎉 축제 열기 (${fmt(festivalCost())}G)</button>`}</div>`;
  openModal('👔 길드 경영', `<div class="px-card p-2 text-[11px]">직원은 매일 급여를 받는 대신 길드를 도와줘요. 현재 하루 급여 합계 <b>${fmt(staffWages())}G</b> • 보유 ${fmt(state.gold)}G
      <div class="text-[10px] text-[#5c3626]">💡 시설 정보 창에서 B등급부터 Lv.4, A등급부터 Lv.5 강화 · [🛡️ 용병단]에서 ⚒️ 장비 강화(${GEAR.unlockRank}등급부터) · [🌟 영웅]에서 합류한 영웅의 🏠 숙소 꾸미기</div></div>
    ${festCard}
    <div class="font-bold text-[11px] pt-1">👥 직원</div><div class="grid sm:grid-cols-2 gap-1.5">${staffCards}</div>`, { refresh: renderManage });
}
