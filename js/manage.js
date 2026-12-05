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

/* ── 4. 회차 (엔딩 · 결산 · 🎖️ 훈장 · 🏛️ 유산 · 배속) — 회차 기록은 세이브와 따로 저장 ── */
const META_KEY = 'dungeon_guild_story_meta';
const meta = Object.assign({ clears: 0, trueEnd: false, combos: [], medals: 0, perks: {}, history: [] }, (() => { try { return JSON.parse(localStorage.getItem(META_KEY)) || {}; } catch (e) { return {}; } })());
if (!meta.perks) meta.perks = {};
if (!Array.isArray(meta.history)) meta.history = [];
function saveMeta() { try { localStorage.setItem(META_KEY, JSON.stringify(meta)); } catch (e) { /* 저장 불가 환경 */ } }
const runNo = () => state.run || 1;
const speedUnlocked = () => meta.clears >= 1 || runNo() >= RUNS.speedFromRun;
function playTimeText(sec) { const m = Math.floor((sec || 0) / 60); return m >= 60 ? `${Math.floor(m / 60)}시간 ${m % 60}분` : `${m}분`; }
const joinedHeroCount = () => HEROES_DATA.filter(h => state.heroes[h.id] && state.heroes[h.id].joined).length;
// 🎖️ 이번 회차 훈장 계산 (회차를 마칠 때 받음)
function runMedals() {
  const M = RUNS.medals || {}, items = [];
  const add = (label, n) => { if (n > 0) items.push([label, n]); };
  const awards = Object.keys(state.awardWins || {}).filter(k => state.awardWins[k] > 0).length;
  add(`🏆 ${RUNS.clearRank}등급 클리어`, state.runCleared ? M.clear || 0 : 0);
  add(`🥇 시상식 부문 1위 ${awards}개`, awards * (M.award || 0));
  add(`📜 종합 대상 ${state.grandWins || 0}번`, (state.grandWins || 0) * (M.grand || 0));
  add(`⚔️ 보스 토벌 ${clearedCount()}곳`, clearedCount() * (M.boss || 0));
  add(`🌟 영웅 ${joinedHeroCount()}명`, joinedHeroCount() * (M.hero || 0));
  add(`🔗 콤보 ${state.discovered.length}개`, Math.floor(state.discovered.length / (M.comboPer || 5)));
  add(`😊 만족 손님 ${fmt(happyTotal())}명`, Math.min(M.happyMax || 10, Math.floor(happyTotal() / (M.happyPer || 150))));
  add('🌟 진 엔딩', state.trueEnd ? M.trueEnd || 0 : 0);
  const total = items.reduce((s, x) => s + x[1], 0);
  const rating = ((RUNS.rating || []).find(r => total >= r[1]) || ['C'])[0];
  return { items, total, rating };
}
function runSummaryHtml() {
  const awards = Object.keys(state.awardWins || {}).filter(k => state.awardWins[k] > 0).length;
  return `<div class="grid grid-cols-2 gap-x-2 gap-y-0.5 text-[11px]">
    <div>⏱️ 플레이 <b>${playTimeText(state.playSec)}</b></div><div>📅 <b>${Math.floor(state.time)}</b>일차 (${Math.floor(state.time / 360) + 1}년 차)</div>
    <div>💰 누적 수입 <b>${fmt(state.totalGold)}G</b></div><div>😊 만족 손님 <b>${fmt(happyTotal())}</b>명</div>
    <div>👥 만난 손님 <b>${GUEST_TYPES.filter(g => guestVisitsOf(g.id) > 0).length}/${GUEST_TYPES.length}</b></div><div>🔗 콤보 <b>${state.discovered.length}/${COMBO_DATA.combos.length}</b></div>
    <div>🌟 영웅 <b>${joinedHeroCount()}/${HEROES_DATA.length}</b></div><div>⚔️ 토벌 <b>${clearedCount()}/${EXPEDITIONS_DATA.length}</b></div>
    <div>🥇 시상식 1위 <b>${awards}/3</b>부문</div><div>📜 종합 대상 <b>${state.grandWins || 0}</b>번</div></div>`;
}
const medalHtml = m => `<div class="space-y-0.5 text-[11px]">${m.items.map(([l, n]) => `<div class="flex justify-between"><span>${l}</span><b>🎖️ ${n}</b></div>`).join('') || '<div>아직 받을 훈장이 없어요</div>'}
  <div class="flex justify-between border-t border-[#8a5539] pt-0.5 font-bold"><span>합계 · 평점 ${m.rating}</span><span>🎖️ ${m.total}</span></div></div>`;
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
      <div class="px-card p-2 text-[11px] space-y-0.5"><b>🎖️ 지금 회차를 마치면 받을 훈장: ${runMedals().total}개</b>
        <div>계속 플레이하면서 🥇 시상식 1위(고급 시설) · 📜 종합 대상 · 보스 · 영웅을 더 모으면 훈장이 늘어요.</div>
        <div>훈장으로 🏛️ 유산(시작 자금 · 수입 · 전투력 · 증축 권리…)을 사서 다음 회차를 더 강하게 시작해요.</div>
        <div>⏩ 배속(2▶·4▶)은 지금부터 바로 쓸 수 있어요 · ✨ 2회차부터 새 손님 · 새 영웅 · 진 엔딩</div></div>
      <div class="flex gap-2"><button class="px-btn flex-1 py-1.5" onclick="closeModal()">계속 플레이</button>
      <button class="px-btn px-btn-gold flex-1 py-1.5" onclick="openRunReport()">📜 회차 결산 보기</button></div>`);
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
      <div class="px-card p-2 text-[11px] text-center">🎉 플레이해 주셔서 감사합니다! 진 엔딩 훈장 +${(RUNS.medals || {}).trueEnd || 0} — 길드 경영은 계속 이어서 즐길 수 있어요.</div>
      <button class="px-btn px-btn-gold w-full py-1.5" onclick="closeModal()">계속 플레이</button>`);
    pushNews(`🌟 진 엔딩 달성! ${state.guildName}의 이름이 대륙의 전설이 되었습니다.`);
  }
}
// 📜 회차 결산 창 (랭킹 창 · 클리어 창에서 열림) — 클리어 후에는 회차를 마치고 훈장을 받을 수 있음
function openRunReport() {
  SoundFX.click();
  const m = runMedals();
  const hist = meta.history.slice(-5).reverse();
  openModal(`📜 ${runNo()}회차 결산`, `
    <div class="px-card p-2 space-y-1"><div class="font-bold">「${state.guildName}」 ${RANK_ORDER[state.tierIdx]}등급${state.runCleared ? ' • 🏆 클리어' : ''}</div>${runSummaryHtml()}</div>
    <div class="px-card p-2"><div class="font-bold text-[11px] mb-0.5">🎖️ ${state.runCleared ? '지금 마치면 받을 훈장' : `훈장 (${RUNS.clearRank}등급 클리어 후 받을 수 있어요)`}</div>${medalHtml(m)}</div>
    <div class="px-card p-2 text-[11px]">🏛️ 가진 훈장 <b>🎖️ ${meta.medals}</b> • 유산은 다음 회차부터 적용돼요 <button class="px-btn px-btn-purple px-2 py-0.5 text-[10px]" onclick="openLegacyShop()">🏛️ 유산 보기</button></div>
    ${hist.length ? `<div class="px-card p-2 text-[10px] space-y-0.5"><b class="text-[11px]">📚 지난 회차 기록</b>${hist.map(h => `<div class="flex justify-between"><span>${h.run}회차 「${h.guild}」 ${h.rank}등급 · ${playTimeText(h.sec)}</span><b>평점 ${h.rating} · 🎖️${h.medals}</b></div>`).join('')}</div>` : ''}
    ${state.runCleared ? `<button class="px-btn px-btn-gold w-full py-1.5" onclick="DG.finishRun()">🎖️ 훈장 ${m.total}개 받고 이번 회차 마치기</button>
      <div class="text-[10px] text-center text-[#8a5539]">마치면 유산을 고른 뒤 ${runNo() + 1}회차가 새로 시작돼요 (이번 길드는 끝나요)</div>` : ''}`);
}
// 회차 마치기: 훈장 지급 · 기록 → 유산 상점(시작 버튼 포함)
function finishRun() {
  if (!state.runCleared || state.runFinished) return;
  const m = runMedals();
  state.runFinished = true;
  meta.medals = (meta.medals || 0) + m.total;
  meta.history.push({ run: runNo(), guild: state.guildName, rank: RANK_ORDER[state.tierIdx], sec: Math.round(state.playSec || 0), days: Math.floor(state.time), medals: m.total, rating: m.rating });
  meta.history = meta.history.slice(-20);
  saveMeta(); saveGame();
  SoundFX.fanfare();
  openLegacyShop(true);
}
// 🏛️ 유산 상점: 훈장으로 영구 강화 구매 (다음 회차부터)
function openLegacyShop(starting) {
  const cards = PERKS().map(p => {
    const lv = meta.perks[p.id] || 0, cost = p.cost[lv], max = lv >= p.cost.length;
    const val = n => p.effect === 'gold' ? `시작 자금 +${fmt(p.per * n)}G` : p.effect === 'fame' ? `시작 명성 +${p.per * n}` : p.effect === 'rights' ? `시작 증축 권리 층·넓히기 각 ${n}개` : `${p.effect === 'income' ? '수입' : p.effect === 'power' ? '토벌대 전투력' : '고용비'} ${p.effect === 'hire' ? '-' : '+'}${Math.round(p.per * n * 100)}%`;
    return `<div class="px-card p-2 space-y-1"><div class="flex justify-between"><b>${p.icon} ${p.name}</b><span class="text-[10px]">Lv.${lv}/${p.cost.length}</span></div>
      <div class="text-[10px]">${lv ? `지금: ${val(lv)}` : '아직 없음'}${max ? '' : ` → 다음: ${val(lv + 1)}`}</div>
      ${max ? '<div class="text-[10px] font-bold text-center">⭐ 최고 레벨</div>' : `<button class="px-btn px-btn-gold w-full py-1 text-[10px]" ${meta.medals < cost ? 'disabled' : ''} onclick="DG.buyPerk('${p.id}', ${!!starting})">🎖️ ${cost} 훈장으로 강화</button>`}</div>`;
  }).join('');
  openModal('🏛️ 길드의 유산', `
    <div class="px-card p-2 text-[11px]">가진 훈장 <b>🎖️ ${meta.medals}</b> • 유산은 <b>다음 회차 시작부터</b> 계속 적용돼요 (지금 진행 중인 회차에는 적용 안 됨).</div>
    <div class="grid sm:grid-cols-2 gap-1.5">${cards}</div>
    ${starting ? `<button class="px-btn px-btn-gold w-full py-1.5" onclick="DG.nextRun()">🔁 ${runNo() + 1}회차 시작</button>` : ''}`);
}
function buyPerk(id) {
  const p = PERKS().find(x => x.id === id); if (!p) return;
  const lv = meta.perks[id] || 0, cost = p.cost[lv];
  if (cost == null || meta.medals < cost) { SoundFX.error(); return; }
  meta.medals -= cost; meta.perks[id] = lv + 1; saveMeta(); SoundFX.coin();
}
// 새 회차 시작 때 유산 적용 (ui.js DG.newGame)
function applyPerksToNewRun() {
  state.perks = Object.assign({}, meta.perks);
  state.gold += Math.round(perkValue('gold'));
  state.fame += Math.round(perkValue('fame'));
  const r = Math.round(perkValue('rights'));
  if (r) state.rights = { v: (state.rights?.v || 0) + r, h: (state.rights?.h || 0) + r };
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

/* ── 6. 💾 저장 코드 (내보내기 · 불러오기) — 세이브 + 회차 기록(훈장·유산)을 글자 한 줄로 ── */
const b64FromBytes = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
const bytesFromB64 = b => Uint8Array.from(atob(b), c => c.charCodeAt(0));
async function makeSaveCode() {
  if (!inTitle) saveGame();
  saveMeta();
  if (!localStorage.getItem(SAVE_KEY)) throw new Error('저장된 길드가 없어요');
  const json = JSON.stringify({ v: 1, save: localStorage.getItem(SAVE_KEY), meta: localStorage.getItem(META_KEY) });
  const raw = new TextEncoder().encode(json);
  if (typeof CompressionStream === 'function') {
    const gz = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
    return 'DGS2.' + b64FromBytes(gz);
  }
  return 'DGS1.' + b64FromBytes(raw);
}
// 코드 → { save, meta, info } (틀리면 오류)
async function readSaveCode(code) {
  code = String(code || '').replace(/\s+/g, '');
  const m = code.match(/^DGS([12])\.(.+)$/);
  if (!m) throw new Error('저장 코드 형식이 아니에요 (DGS 로 시작해야 해요)');
  let bytes = bytesFromB64(m[2]);
  if (m[1] === '2') {
    if (typeof DecompressionStream !== 'function') throw new Error('이 브라우저는 압축 코드를 풀 수 없어요');
    bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  }
  const o = JSON.parse(new TextDecoder().decode(bytes));
  const s = o.save ? JSON.parse(o.save) : null;
  if (!s || typeof s.time !== 'number' || !Array.isArray(s.placements)) throw new Error('길드 저장 기록이 들어 있지 않아요');
  return { save: o.save, meta: o.meta, info: `「${s.guildName || '길드'}」 ${s.gmName || '길드장'} • ${(s.run || 1)}회차 • ${Math.floor(s.time) + 1}일차 • 누적 ${fmt(Math.floor(s.totalGold || 0))}G` };
}
function applySaveCode(r) {
  saveLocked = true;   // 새로고침 전에 자동 저장이 덮어쓰지 않게
  localStorage.setItem(SAVE_KEY, r.save);
  if (r.meta) localStorage.setItem(META_KEY, r.meta);
  setTimeout(() => location.reload(), 300);
}
const downloadText = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
const saveCodeFileName = () => `픽셀길드_${(state.guildName || 'save').replace(/[\\/:*?"<>|\s]/g, '')}_${Math.floor(state.time) + 1}일.txt`;
const SaveCodeUI = {
  pending: null,
  async make(outId) {
    try { const c = await makeSaveCode(); const el = $(outId); el.value = c; el.select(); SoundFX.coin(); } catch (e) { showToast(e.message || '코드를 만들지 못했어요'); }
  },
  copy(outId) {
    const el = $(outId); if (!el.value) return;
    el.select();
    (navigator.clipboard ? navigator.clipboard.writeText(el.value) : Promise.reject()).then(() => showToast('📋 복사했어요! 메모장 등에 붙여 넣어 보관하세요')).catch(() => { document.execCommand('copy'); showToast('📋 복사했어요'); });
  },
  async file() { try { downloadText(saveCodeFileName(), await makeSaveCode()); } catch (e) { showToast('파일로 저장하지 못했어요'); } },
  openFile(inId) {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.txt,text/plain';
    inp.onchange = () => { const f = inp.files[0]; if (!f) return; f.text().then(t => { $(inId).value = t.trim(); SaveCodeUI.check(inId); }); };
    inp.click();
  },
  async check(inId) {
    const box = $(inId + '-msg');
    try {
      SaveCodeUI.pending = await readSaveCode($(inId).value);
      box.innerHTML = `<div class="font-bold">✅ ${esc(SaveCodeUI.pending.info)}</div><div class="text-[#b8323f]">불러오면 <b>지금 이 브라우저의 길드가 이 기록으로 바뀌어요</b> (먼저 지금 길드를 내보내 두세요).</div>
        <button class="px-btn px-btn-red w-full py-1 mt-1" onclick="SaveCodeUI.apply()">📥 이 기록으로 불러오기</button>`;
    } catch (e) { SaveCodeUI.pending = null; box.innerHTML = `<span class="text-[#b8323f]">❌ ${esc(e.message || '코드가 올바르지 않아요')}</span>`; }
  },
  apply() { if (!SaveCodeUI.pending) return; SoundFX.fanfare(); showToast('📥 불러오는 중…'); applySaveCode(SaveCodeUI.pending); }
};
// 저장 코드 창 본문 (게임 안 모달 · 타이틀 설정 공용)
const saveCodeHtml = () => `
  <div class="px-card p-2 space-y-1 text-[11px]"><b>📤 내보내기</b>
    <div class="text-[10px]">길드 저장 기록 + 회차 기록(🎖️ 훈장 · 🏛️ 유산)을 글자 코드로 만들어요. 다른 브라우저·기기에서 불러오거나, 캐시를 지우기 전에 보관하세요.</div>
    <textarea id="sc-out" readonly rows="3" class="w-full text-[9px] px-1 rounded border-2 border-[#241724] bg-white text-[#241724]" style="user-select:text;word-break:break-all"></textarea>
    <div class="flex gap-1"><button class="px-btn px-btn-gold flex-1 py-1" onclick="SaveCodeUI.make('sc-out')">코드 만들기</button><button class="px-btn flex-1 py-1" onclick="SaveCodeUI.copy('sc-out')">📋 복사</button><button class="px-btn flex-1 py-1" onclick="SaveCodeUI.file()">💾 파일로</button></div></div>
  <div class="px-card p-2 space-y-1 text-[11px]"><b>📥 불러오기</b>
    <textarea id="sc-in" rows="3" placeholder="DGS2.… 코드를 붙여 넣으세요" class="w-full text-[9px] px-1 rounded border-2 border-[#241724] bg-white text-[#241724]" style="user-select:text;word-break:break-all" oninput="SaveCodeUI.pending=null;$('sc-in-msg').innerHTML=''"></textarea>
    <div class="flex gap-1"><button class="px-btn px-btn-gold flex-1 py-1" onclick="SaveCodeUI.check('sc-in')">코드 확인</button><button class="px-btn flex-1 py-1" onclick="SaveCodeUI.openFile('sc-in')">📂 파일 열기</button></div>
    <div id="sc-in-msg" class="text-[10px] space-y-0.5"></div></div>`;
function openSaveCode() { SoundFX.click(); SaveCodeUI.pending = null; openModal('💾 저장 코드', saveCodeHtml()); }
window.SaveCodeUI = SaveCodeUI;