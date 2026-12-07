// core.js — 상수·게임 상태·저장·해금·그리드·길찾기·콤보 판정


/* =========================================================================
   2. 인덱스 & 상수
   ========================================================================= */
const G = CONFIG_DATA.grid;
const TILE_W = G.tileW, TILE_H = G.tileH, COLS = G.cols, FLOORS = G.floors;
const WORLD_W = G.leftMargin + COLS * TILE_W + G.rightMargin;
const WORLD_H = G.skyH + FLOORS * TILE_H + G.bottomMargin;
const FAC_MAP = {}; FACILITIES_DATA.facilities.forEach(f => { FAC_MAP[f.id] = f; });
// 하루 비용 배율 (data/config.js time.dayCostMult): 시설 유지비 · 직원 급여를 불러올 때 한 번 곱해 둠
(() => {
  const k = (CONFIG_DATA.time || {}).dayCostMult ?? 1;
  if (k === 1) return;
  const sc = v => (v > 0 ? Math.max(1, Math.round(v * k)) : v);
  FACILITIES_DATA.facilities.forEach(f => f.levels.forEach(l => { l.upkeep = sc(l.upkeep); }));
  ((GAME_DATA.manage || {}).staff || []).forEach(s => s.levels.forEach(l => { l.wage = sc(l.wage); }));
})();
const DEC_MAP = {}; DECORATIONS_DATA.decorations.forEach(d => { DEC_MAP[d.id] = d; });
const COMBO_MAP = {}; COMBO_DATA.combos.forEach(c => { COMBO_MAP[c.id] = c; });
const EXP_MAP = {}; EXPEDITIONS_DATA.forEach(e => { EXP_MAP[e.id] = e; });
const GUEST_MAP = {}; GUEST_TYPES.forEach(g => { GUEST_MAP[g.id] = g; });
const HERO_MAP = {}; HEROES_DATA.forEach(h => { HERO_MAP[h.id] = h; });
const CLASS_MAP = {}; EXCL_CLASSES.forEach(c => { CLASS_MAP[c.id] = c; });
const GM_MAP = {}; GM_TYPES.forEach(t => { GM_MAP[t.id] = t; });
const RANK_ORDER = CONFIG_DATA.ranks.map(r => r.tier);
const SAVE_KEY = 'dungeon_guild_story_save_v1';

const zoneOfFloor = f => CONFIG_DATA.zones.find(z => z.floors.includes(f)) || CONFIG_DATA.zones[0];
const cellX = c => G.leftMargin + c * TILE_W;
const floorTop = f => G.skyH + f * TILE_H;
const floorToPxY = f => floorTop(f) + 46;
const colToPxX = (c, w = 1) => cellX(c) + w * TILE_W / 2;
// 층 번호(f)는 위에서부터 0,1,2... — GROUND 층이 1F(입구), 그 위는 2F~, 그 아래는 B1~
const GROUND = G.groundFloor || 0;
const isAboveGround = f => f < GROUND;
// 튜토리얼: 2F 이상에 숙박 시설(여관 등)을 지었는지
const hasUpperLodging = () => state.placements.some(p => p.kind === 'facility' && isAboveGround(p.floor) && FAC_MAP[p.defId].tags.includes('lodging'));
const floorLabel = f => (f <= GROUND ? `${GROUND - f + 1}F` : 'B' + (f - GROUND));
const fmt = n => Math.floor(n).toLocaleString('ko-KR');
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const $ = id => document.getElementById(id);
const tierIdxOf = t => Math.max(0, RANK_ORDER.indexOf(t));

let animTime = 0;

/* =========================================================================
   4. 게임 상태 & 저장
   ========================================================================= */
function newState() {
  return {
    v: 1,
    guildName: '미궁 길드', gmIcon: '⚔️', gmType: null, gmName: '길드장',
    inviteTickets: 0,
    metGuests: {}, guestVisits: {}, bought: {}, seenUnlocks: null, peddlerDay: 0,
    gold: 1200, fame: 15, time: 8 / 24,
    layout: 2,
    open: Array.from({ length: FLOORS }, (_, f) => ((G.initialOpenFloors || [GROUND]).includes(f) ? { l: G.initialColLeft, r: G.initialColRight } : null)),
    placements: [{ uid: 1, kind: 'facility', defId: 'guild_reception', floor: GROUND, col: G.initialColLeft, level: 1, totalEarned: 0 }],
    guestHappy: {}, guestSatSum: {}, guestLeft: {}, seenGuests: null,
    run: 1, runCleared: false, trueEnd: false, playSec: 0, staff: {}, festival: null, heroRooms: {}, comboHints: {}, comboHintAt: -99,
    mercHappy: {}, mercLeft: {}, seenClasses: null,
    recipes: [], questClaimed: {}, questDoneAt: {},
    awardWins: {}, rights: { v: 0, h: 0 }, savedAgents: null,   // 🏆 부문별 1위 횟수 · 🏗️ 증축 권리 단계 · 저장된 손님
    questActive: [], questPopup: [], questNextAt: 0,   // 레온이 가져온(맡은) 의뢰 · 아직 안 본 팝업 · 다음 의뢰 날짜
    nextUid: 2,
    tierIdx: 0,
    discovered: [],
    cleared: {},
    expRest: 0,
    exclusives: [],
    nextExclId: 1,
    heroes: {},
    rivals: RIVALS_DATA.map(r => ({ name: r.name, score: 0, tier: r.tier })),
    halfYearGold: 0, totalGold: 0, guestsServed: 0,
    tutorial: 0,
    satV2: true,
    muted: false,
    lastDay: 0
  };
}
let state = newState();

let saveLocked = false;   // 💾 저장 코드를 불러온 직후 새로고침 전까지 덮어쓰지 않게
function saveGame() {
  if (saveLocked) return;
  try {
    if (typeof serializeAgents === 'function') state.savedAgents = serializeAgents();   // 💾 머무는 손님도 함께 (sim.js)
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch (e) { /* 저장 불가 환경 */ }
}
function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return false;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1 || !Array.isArray(s.placements)) return false;
    const base = newState();
    state = Object.assign(base, s);
    // 구버전 세이브(1F + 지하 11층) → 지상 6층 + 지하 6층: 층 번호를 GROUND 만큼 내리고, 범위를 벗어난 B7 이하는 건설비 환불
    if (s.layout !== 2) {
      const oldOpen = s.open || [];
      state.open = Array.from({ length: FLOORS }, (_, f) => (f >= GROUND && oldOpen[f - GROUND] ? oldOpen[f - GROUND] : null));
      let refund = 0;
      state.placements = state.placements.filter(p => {
        p.floor += GROUND;
        if (p.floor < FLOORS) return true;
        const it = p.kind === 'facility' ? FAC_MAP[p.defId] : DEC_MAP[p.defId];
        refund += it ? it.buildCost : 0;
        return false;
      });
      if (refund) state.gold += refund;
      state.layout = 2;
    }
    ['guestHappy', 'guestSatSum', 'guestLeft', 'mercHappy', 'mercLeft', 'questClaimed', 'questDoneAt'].forEach(k => { if (!state[k] || typeof state[k] !== 'object') state[k] = {}; });
    if (!Array.isArray(state.recipes)) state.recipes = [];
    ['questActive', 'questPopup'].forEach(k => { if (!Array.isArray(state[k])) state[k] = []; });
    if (typeof state.questNextAt !== 'number') state.questNextAt = 0;
    refreshRivals(Math.floor(state.time || 0), true);   // 라이벌 점수 공식(data/rivals.js)이 바뀌어도 지금 날짜 기준으로 맞춤
    // 만족도 개편(0에서 시작 · 100이면 만족) 전 세이브: 예전 기준 만족 손님 수는 그대로 두고 표시용 최근 만족도만 초기화
    if (!s.satV2) { state.satRecent = null; state.satV2 = true; }
    // 용병 직업 해금 도입 전 세이브: 이미 모든 직업을 만난 것으로 처리
    if (!s.mercHappy) EXCL_CLASSES.forEach(c => { state.mercHappy[c.id] = 999; });
    state.placements = state.placements.filter(p => (p.kind === 'facility' ? FAC_MAP[p.defId] : DEC_MAP[p.defId]));
    state.placements.forEach(p => { if (p.kind === 'facility') p.level = clamp(p.level | 0, 1, FAC_MAP[p.defId].levels.length); });
    if (!state.open[GROUND]) state.open[GROUND] = { l: G.initialColLeft, r: G.initialColRight };
    // 증축 권리 도입 전 세이브: 이미 넓힌 만큼의 권리는 가진 것으로
    if (!s.rights) {
      const extraF = state.open.filter(Boolean).length - (G.initialOpenFloors || [GROUND]).length;
      const maxW = Math.max(...state.open.filter(Boolean).map(o => o.r - o.l + 1));
      const hStep = ((CONFIG_DATA.rights || {}).hStep) || 2;
      state.rights = { v: Math.max(0, extraF), h: Math.max(0, Math.ceil((maxW - (G.initialColRight - G.initialColLeft + 1)) / hStep)) };
    }
    if (!state.awardWins || typeof state.awardWins !== 'object') state.awardWins = {};
    // 구버전 세이브 보정: 운 능력치 · 영웅 상태 필드
    state.exclusives.forEach(e => {
      e.away = false;
      if (e.cls === 'rogue') e.cls = 'fighter';   // 도적 → 격투가 (패치 11)
      if (!e.heroId && !e.cloth) e.cloth = pick(GAME_DATA.classes.clothColors || ['#c94a46']);
      if (typeof e.luck !== 'number') e.luck = e.heroId && HERO_MAP[e.heroId] ? HERO_MAP[e.heroId].stats.luck : Math.round(rand(4, 8));
      // 직업별 전용 도트 도입: 이름의 (남)/(여)를 지금 도트에 맞춤 (예: "전사(남) 3호")
      const nm = !e.heroId && typeof e.name === 'string' && e.name.match(/^(.+?)(\((?:남|여)\))?( \d+호)$/);
      if (nm && CLASS_MAP[e.cls] && typeof exclLook === 'function') e.name = mercLabel(e.cls, baseIdxOf(exclLook(e))) + nm[3];
    });
    Object.values(state.heroes).forEach(hs => { hs.visiting = false; hs.offer = false; if (typeof hs.cooldown !== 'number') hs.cooldown = 0; });
    if (state.gmType && !GM_MAP[state.gmType]) state.gmType = null;
    // 구버전 세이브: 이미 지어 둔 시설은 해금된 것으로 처리 (상인 구매·손님 방문 해금이 새로 생김)
    state.placements.forEach(p => {
      const u = p.kind === 'facility' && FAC_MAP[p.defId].unlock;
      if (u && u.type === 'merchant') state.bought[p.defId] = true;
      if (u && u.type === 'guest') { state.metGuests[u.guestId] = true; state.guestVisits[u.guestId] = Math.max(guestVisitsOf(u.guestId), u.visits || 1); }
    });
    // 방문 수 해금 도입 전 세이브: 이미 만난 손님은 예전처럼 해금된 상태 유지
    if (!state.guestVisits) state.guestVisits = {};
    Object.keys(state.metGuests || {}).forEach(id => { if (state.guestVisits[id] == null) state.guestVisits[id] = 999; });
    // 구버전 세이브: 시간제 원정 → 진행 중이던 원정은 취소하고 대원 복귀, 지역 클리어 → 세 단계 클리어로
    if (state.activeExp) { state.activeExp.party.forEach(id => { const e = exclById(id); if (e) e.away = false; }); delete state.activeExp; }
    if (typeof state.expRest !== 'number') state.expRest = 0;
    if (typeof migrateCleared === 'function') migrateCleared();
    return true;
  } catch (e) { return false; }
}

/* =========================================================================
   5. 해금 / 레벨 / 점수
   ========================================================================= */
// 손님 유형별 누적 방문 수 (guest 해금은 unlock.visits 번 찾아와야 열림)
const guestVisitsOf = id => (state.guestVisits && state.guestVisits[id]) || 0;
// 손님 만족도: 만족도 happyAt(기본 70) 이상으로 떠난 손님 수 (유형별 · 전체)
const SAT_CFG = Object.assign({ start: 50, useGain: 6, bonusRate: 0.4, missPenalty: 10, happyAt: 70, angryBelow: 40, faces: { happy: '😊', normal: '🙂', angry: '😠' } }, GAME_DATA.guests.satisfaction || {});
const happyOf = id => (state.guestHappy && state.guestHappy[id]) || 0;
const happyTotal = () => Object.values(state.guestHappy || {}).reduce((s, n) => s + n, 0);
// 용병 직업별: 만족한 채 떠났거나 고용된 용병 수 (직업 해금용)
const mercHappyOf = cls => (state.mercHappy && state.mercHappy[cls]) || 0;
const leftOf = id => (state.guestLeft && state.guestLeft[id]) || 0;
const leftTotal = () => Object.values(state.guestLeft || {}).reduce((s, n) => s + n, 0);
// 평균 만족도 (해당 유형 또는 전체, 떠난 손님 기준) — 기록이 없으면 null
function avgSat(id) {
  const sum = id ? (state.guestSatSum || {})[id] || 0 : Object.values(state.guestSatSum || {}).reduce((s, n) => s + n, 0);
  const n = id ? leftOf(id) : leftTotal();
  return n ? sum / n : null;
}
// 해금 방식: default(처음부터) · rank(협회 등급) · expedition(토벌 클리어) · guest(특정 손님 N번 방문)
//           · satisfaction(특정 손님/전체 손님을 N명 만족시킴) · merchant(떠돌이 상인에게 구매)
// 회차 전용 콘텐츠: data/manage.js 의 runs.minRun (예: legend → 2회차부터)
const minRunOf = id => (((GAME_DATA.manage || {}).runs || {}).minRun || {})[id] || 1;
function isUnlocked(item) {
  if ((state.run || 1) < minRunOf(item.id)) return false;
  const u = item.unlock || { type: 'default' };
  // 만족도 만점 손님의 소개로 미리 열린 손님·시설
  if (state.referred && (state.referred[(GUEST_MAP[item.id] === item ? 'guest:' : 'fac:') + item.id])) return true;
  if (u.type === 'rank') return state.tierIdx >= tierIdxOf(u.rank);
  if (u.type === 'expedition') return !!state.cleared[u.expeditionId];
  if (u.type === 'guest') return guestVisitsOf(u.guestId) >= (u.visits || 1);
  if (u.type === 'satisfaction') return (u.guestId ? happyOf(u.guestId) : happyTotal()) >= (u.happy || 1);
  if (u.type === 'mercSat') return mercHappyOf(u.cls) >= (u.happy || 1);
  if (u.type === 'merchant') return !!(state.bought && state.bought[item.id]);
  if (u.type === 'quest') return !!(state.questClaimed && state.questClaimed[u.questId]);
  if (u.type === 'award') return !!(state.awardWins && state.awardWins[u.stat]);
  return true;
}
function lockReason(item) {
  if ((state.run || 1) < minRunOf(item.id)) return `🔁 ${minRunOf(item.id)}회차부터 등장`;
  const u = item.unlock || {};
  if (u.type === 'award') { const s = GUILD_STATS.find(x => x[0] === u.stat) || ['', '🏆', u.stat]; return `🏆 분기 시상식 ${s[1]}${s[2]} 부문 1위 시 해금`; }
  if (u.type === 'merchant' && u.rank && state.tierIdx < tierIdxOf(u.rank)) return `🧳 떠돌이 상인이 협회 ${u.rank}등급 이상 길드에게 판매`;
  if (u.type === 'rank') return `협회 ${u.rank}등급 달성 시 해금`;
  if (u.type === 'expedition') return `토벌 「${EXP_MAP[u.expeditionId] ? EXP_MAP[u.expeditionId].name : u.expeditionId}」 보스 토벌 시 해금`;
  if (u.type === 'guest') {
    const nm = GUEST_MAP[u.guestId] ? GUEST_MAP[u.guestId].name : u.guestId, need = u.visits || 1;
    return need > 1 ? `손님 「${nm}」 ${need}번 방문 시 해금 (${Math.min(need, guestVisitsOf(u.guestId))}/${need})` : `손님 「${nm}」이(가) 처음 찾아오면 해금`;
  }
  if (u.type === 'satisfaction') {
    const need = u.happy || 1;
    if (!u.guestId) return `😊 손님 ${need}명 만족시키기 (${Math.min(need, happyTotal())}/${need})`;
    const g = GUEST_MAP[u.guestId], nm = g ? g.name : u.guestId;
    return `😊 「${nm}」 ${need}명 만족시키기 (${Math.min(need, happyOf(u.guestId))}/${need})${g && !isUnlocked(g) ? ' — 아직 오지 않는 손님' : ''}`;
  }
  if (u.type === 'mercSat') {
    const c = CLASS_MAP[u.cls], need = u.happy || 1;
    return `${c ? c.icon + ' ' + c.name : u.cls} 용병 ${need}명 만족시키기 (${Math.min(need, mercHappyOf(u.cls))}/${need})`;
  }
  if (u.type === 'merchant') return `떠돌이 상인에게 ${fmt(u.price || 0)}G에 구매`;
  if (u.type === 'quest') { const q = (GAME_DATA.quests.quests || []).find(x => x.id === u.questId); return `📜 의뢰 「${q ? q.title : u.questId}」 완료 보상`; }
  return '';
}
// ── 손님·용병 이름 = 직업명 (도트의 성별로 (남)/(여)) ──
const SEX_OF = (GAME_DATA.charbase && GAME_DATA.charbase.sex) || {};
const baseIdOf = bi => (bi != null && bi >= 0 && GAME_DATA.charbase.bases[bi] ? GAME_DATA.charbase.bases[bi].id : null);
const sexSuffix = bi => { const s = SEX_OF[baseIdOf(bi)]; return s === 'f' ? '(여)' : s === 'm' ? '(남)' : ''; };
// 손님: 도트별 이름(baseNames)이 있으면 그것, 아니면 손님 유형 이름. 여러 도트를 쓰는 유형만 성별 표시
function guestLabel(gt, bi) {
  const bid = baseIdOf(bi), own = (gt.baseNames || {})[bid];
  if (own) return own;
  return gt.name + ((gt.bases || []).length > 1 ? sexSuffix(bi) : '');
}
const mercLabel = (cls, bi) => ((CLASS_MAP[cls] || {}).name || '용병') + sexSuffix(bi);
const levelOf = p => { const lv = FAC_MAP[p.defId].levels; return lv[clamp(p.level, 1, lv.length) - 1]; };
const widthOf = p => (p.kind === 'decoration' ? 1 : FAC_MAP[p.defId].width);
const isTransit = p => p.kind === 'facility' && FAC_MAP[p.defId].category === 'transit';
const placementByUid = uid => state.placements.find(p => p.uid === uid);
const exclById = id => state.exclusives.find(e => e.id === id);
// 전투력 = 공격력×1.1 + 방어력×1 + 체력×1.1 + 운×1 (가중치는 data/config.js 의 powerWeights)
const POWER_W = Object.assign({ atk: 1.1, def: 1, hp: 1.1, luck: 1 }, CONFIG_DATA.powerWeights || {});
// 수입 배율 (data/config.js 의 economy)
const ECON = Object.assign({ facilityIncomeMult: 1, tipMult: 1 }, CONFIG_DATA.economy || {});
// 장비·영웅 숙소 보너스까지 더한 실제 능력치로 계산 (js/manage.js 의 effStats)
const powerOf = e => { const s = typeof effStats === 'function' ? effStats(e) : e; return Math.round(s.atk * POWER_W.atk + s.def * POWER_W.def + s.hp * POWER_W.hp + (s.luck || 0) * POWER_W.luck); };
const powerFormula = () => `공격×${POWER_W.atk} + 방어×${POWER_W.def} + 체력×${POWER_W.hp} + 운×${POWER_W.luck}`;
// 길드장 유형 보너스 (선택 전이면 보너스 없음)
const GM_NEUTRAL = { incomeMult: 1, hireCostMult: 1, partyPowerMult: 1, mercSpawnMult: 1, expRewardMult: 1, heroHireBonus: 0 };
// 🏛️ 유산 강화(이번 회차 시작 때 고정된 state.perks) — data/manage.js runs.perks
const PERKS = () => (GAME_DATA.manage.runs && GAME_DATA.manage.runs.perks) || [];
const perkValue = eff => PERKS().reduce((s, p) => s + (p.effect === eff ? ((state.perks || {})[p.id] || 0) * p.per : 0), 0);
const gmBonus = () => {
  const b = Object.assign({}, GM_NEUTRAL, state.gmType && GM_MAP[state.gmType] ? GM_MAP[state.gmType].bonus : {});
  if (state.perks) { b.incomeMult *= 1 + perkValue('income'); b.partyPowerMult *= 1 + perkValue('power'); b.hireCostMult *= Math.max(0.3, 1 - perkValue('hire')); }
  return b;
};
const hasSave = () => { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } };
// 보스까지 토벌한 지역 수 (state.cleared 에는 단계 id 도 함께 들어 있음)
const clearedCount = () => EXPEDITIONS_DATA.filter(r => state.cleared[r.id]).length;
/* 길드 점수 설정 (data/config.js 의 guildScore) */
const GS_CFG = () => Object.assign({ fameMult: 2, incomeRate: 0.01, comboByRank: { F: 40 }, trioMult: 1.5, bossByRegion: [] }, CONFIG_DATA.guildScore || {});
const RANK_IDX = t => Math.max(0, CONFIG_DATA.ranks.findIndex(r => r.tier === t));
// 콤보 점수: 재료 시설 중 가장 늦은 해금 등급 기준 (콤보에 score 가 있으면 그 값)
// 콤보 등급 = 재료 시설 중 가장 늦게 해금되는 등급 (0=F) — 점수 · 떠돌이 상인 레시피 판매 등급에 씀
function comboRankIdx(c) {
  let best = 0;
  (c.rule.requires || []).forEach(q => { const f = q.kind === 'id' && FAC_MAP[q.value]; if (f && f.unlock) best = Math.max(best, RANK_IDX(f.unlock.rank)); });
  return best;
}
function comboScore(c) {
  if (c.score != null) return c.score;
  const C = GS_CFG(), best = comboRankIdx(c);
  const base = C.comboByRank[CONFIG_DATA.ranks[best].tier] || 40;
  return Math.round(base * ((c.rule.requires || []).length >= 3 ? C.trioMult : 1));
}
const bossScoreOf = i => GS_CFG().bossByRegion[i] || 120;
function guildScoreParts() {
  const C = GS_CFG();
  return {
    fame: Math.floor(state.fame * C.fameMult),
    charm: layoutStats.totalCharm,
    income: Math.floor((state.totalGold || 0) * C.incomeRate),
    combo: layoutStats.active.reduce((s, a) => s + comboScore(a.combo), 0),
    boss: EXPEDITIONS_DATA.reduce((s, r, i) => s + (state.cleared[r.id] ? bossScoreOf(i) : 0), 0),
    hero: Math.floor(heroPowerTotal() * (C.heroPowerMult ?? 2))
  };
}
// 🌟 합류한 영웅들의 전투력 합 (장비·단련 포함)
const heroPowerTotal = () => (state.exclusives || []).filter(e => e.heroId).reduce((s, e) => s + powerOf(e), 0);
function guildScore() {
  const p = guildScoreParts();
  return Math.floor(p.fame + p.charm + p.income + p.combo + p.boss + p.hero);
}
// 라이벌 이름 앞에 수준 표시 (🌱초보 · ⚖️중수 · 👑고수)
const rivalLabel = r => { const t = ((GAME_DATA.rivals.tiers || {})[r.tier] || '').split(' ')[0]; return t ? t + ' ' + r.name : r.name; };
function rankingList() {
  const list = state.rivals.map(r => ({ name: rivalLabel(r), score: Math.floor(r.score), me: false }));
  list.push({ name: state.guildName, score: guildScore(), me: true });
  list.sort((a, b) => b.score - a.score);
  return list;
}
const myPosition = () => rankingList().findIndex(r => r.me) + 1;
/* 라이벌 길드 (data/rivals.js): 값 = 기준선(a × 일수^b) × 배율, 배율은 start → end 로 tau 일에 걸쳐 바뀜
   점수(협회 순위)와 부문 스탯(시상식)을 매일 갱신, ±jitter 흔들림
   fresh = true 면 흔들림 없이 공식값 (세이브 불러올 때 · 데이터에 없는 이름이면 목록을 새로 맞춤) */
const rivalRef = (k, day) => { const f = (GAME_DATA.rivals.ref || {})[k] || { a: 1, b: 1 }; return f.a * Math.pow(Math.max(1, day), f.b); };
const rivalMult = (d, day) => (d.end ?? 1) + ((d.start ?? 1) - (d.end ?? 1)) * Math.exp(-Math.max(0, day) / (d.tau || 300));
function refreshRivals(day, fresh) {
  const R = GAME_DATA.rivals, jit = R.jitter ?? 0.03;
  const names = RIVALS_DATA.map(r => r.name).join('|');
  if (!Array.isArray(state.rivals) || state.rivals.map(r => r.name).join('|') !== names) state.rivals = RIVALS_DATA.map(r => ({ name: r.name, score: 0 }));
  const shake = () => (fresh ? 1 : 1 + (Math.random() * 2 - 1) * jit);
  state.rivals.forEach((r, i) => {
    const d = RIVALS_DATA[i], m = rivalMult(d, day);
    r.tier = d.tier;
    r.score = Math.round(rivalRef('score', day) * m * shake());
    r.stats = {};
    GUILD_STATS.forEach(([k]) => { r.stats[k] = Math.round(rivalRef(k, day) * m * ((d.bias || {})[k] ?? 1) * shake()); });
  });
}
const exclCapacity = () => 2 + state.tierIdx;
const regularExclCount = () => state.exclusives.filter(e => !e.heroId).length;

/* =========================================================================
   6. 그리드 점유 / 내비게이션(계단·승강기·전송진) / 연결성
   ========================================================================= */
// 계단은 시설과 겹쳐 지을 수 있음 → 별도 층(occS)에 기록. 계단은 놓인 층과 '바로 위층'을 잇는다.
const isStairsDef = id => !!(FAC_MAP[id] && FAC_MAP[id].transit && FAC_MAP[id].transit.kind === 'stairs');
const isStairs = p => p.kind === 'facility' && isStairsDef(p.defId);
let occ = [], occS = [];
function buildOccupancy() {
  occ = Array.from({ length: FLOORS }, () => new Array(COLS).fill(null));
  occS = Array.from({ length: FLOORS }, () => new Array(COLS).fill(null));
  state.placements.forEach(p => {
    const grid = isStairs(p) ? occS : occ;
    for (let i = 0; i < widthOf(p); i++) if (grid[p.floor]) grid[p.floor][p.col + i] = p;
  });
}
// 계단을 이 칸에 놓을 수 없는 이유 (가능하면 '')
function stairsBlockReason(floor, col, ignoreUid) {
  if (floor === 0) return '맨 위층에는 계단을 지을 수 없어요 (계단은 바로 위층과 연결)';
  const up = state.open[floor - 1];
  if (!up || col < up.l || col > up.r) return '바로 위층의 같은 칸이 열려 있어야 해요';
  const q = occ[floor][col];
  if (q && isTransit(q)) return '승강기·전송진과는 겹칠 수 없어요';
  const s = occS[floor][col];
  if (s && s.uid !== ignoreUid) return '이미 계단이 있어요';
  return '';
}
function canPlace(w, floor, col, ignoreUid, defId) {
  const o = state.open[floor];
  if (!o || col < o.l || col + w - 1 > o.r) return false;
  if (defId && isStairsDef(defId)) return !stairsBlockReason(floor, col, ignoreUid);
  for (let i = 0; i < w; i++) {
    const q = occ[floor][col + i];
    if (q && q.uid !== ignoreUid) return false;
    // 승강기·전송진 위에는 계단이 있으면 안 됨
    if (defId && FAC_MAP[defId] && FAC_MAP[defId].category === 'transit' && occS[floor][col + i] && occS[floor][col + i].uid !== ignoreUid) return false;
  }
  return true;
}

let nav = { nodes: [], adj: [], reachFloors: new Set([GROUND]) };
function buildNav() {
  const nodes = [], stairLinks = [];
  state.placements.filter(isTransit).forEach(p => {
    const t = FAC_MAP[p.defId].transit, x = colToPxX(p.col, 1);
    // 계단: 아래 입구는 계단 발치, 위 출구는 위층 바닥 구멍 (그림처럼 왼쪽 아래 → 오른쪽 위, 반전이면 반대)
    const stairs = t.kind === 'stairs' && p.floor > 0, cx0 = cellX(p.col);
    const bottomX = stairs ? cx0 + (p.flip ? TILE_W - 6 : 6) : x, topX = cx0 + (p.flip ? 11 : TILE_W - 11);
    nodes.push({ p, floor: p.floor, col: p.col, x: bottomX, kind: t.kind, speed: t.speedMult });
    // 계단: 바로 위층에 출구 노드를 만들어 한 개만 지어도 위층과 연결
    if (stairs) {
      nodes.push({ p, floor: p.floor - 1, col: p.col, x: topX, kind: 'stairs', speed: t.speedMult, top: true });
      stairLinks.push([nodes.length - 2, nodes.length - 1]);
    }
  });
  const adj = nodes.map(() => []);
  const link = (i, j, cost, t) => { adj[i].push({ to: j, cost, t }); adj[j].push({ to: i, cost, t }); };
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const a = nodes[i], b = nodes[j];
      if (a.floor === b.floor) link(i, j, Math.abs(a.x - b.x), 'walk');
      else if (a.kind === 'teleporter' && b.kind === 'teleporter') link(i, j, 24, 'tele');
      else if (a.kind === 'elevator' && b.kind === 'elevator' && a.col === b.col && Math.abs(a.floor - b.floor) === 1) link(i, j, TILE_H * 1.3 / a.speed, 'vert');
    }
  }
  stairLinks.forEach(([i, j]) => link(i, j, TILE_H * 1.3 / nodes[i].speed, 'vert'));
  // 층 단위 도달 가능성 (1F 입구 기준 BFS)
  const reach = new Set([GROUND]);
  let changed = true;
  while (changed) {
    changed = false;
    nodes.forEach((n, i) => {
      if (!reach.has(n.floor)) return;
      adj[i].forEach(e => { const m = nodes[e.to]; if (e.t !== 'walk' && !reach.has(m.floor)) { reach.add(m.floor); changed = true; } });
    });
  }
  nav = { nodes, adj, reachFloors: reach };
}
function findPath(fromFloor, fromX, toFloor, toX) {
  if (fromFloor === toFloor) return [{ t: 'walk', floor: toFloor, x: toX }];
  const { nodes, adj } = nav;
  const N = nodes.length;
  if (!N) return null;
  const dist = new Array(N).fill(Infinity), prev = new Array(N).fill(-1), prevT = new Array(N).fill(null), done = new Array(N).fill(false);
  nodes.forEach((n, i) => { if (n.floor === fromFloor) dist[i] = Math.abs(n.x - fromX); });
  for (;;) {
    let u = -1;
    for (let i = 0; i < N; i++) if (!done[i] && dist[i] < Infinity && (u < 0 || dist[i] < dist[u])) u = i;
    if (u < 0) break;
    done[u] = true;
    adj[u].forEach(e => { const nd = dist[u] + e.cost; if (nd < dist[e.to]) { dist[e.to] = nd; prev[e.to] = u; prevT[e.to] = e.t; } });
  }
  let best = -1, bestCost = Infinity;
  nodes.forEach((n, i) => { if (n.floor === toFloor && dist[i] + Math.abs(n.x - toX) < bestCost) { best = i; bestCost = dist[i] + Math.abs(n.x - toX); } });
  if (best < 0) return null;
  const seq = [];
  for (let v = best; v >= 0; v = prev[v]) seq.unshift(v);
  const steps = [{ t: 'walk', floor: fromFloor, x: nodes[seq[0]].x }];
  for (let k = 1; k < seq.length; k++) {
    const u = nodes[seq[k - 1]], v = nodes[seq[k]], t = prevT[seq[k]];
    if (t === 'walk') steps.push({ t: 'walk', floor: v.floor, x: v.x });
    else if (t === 'tele') steps.push({ t: 'tele', floor: v.floor, x: v.x });
    else steps.push({ t: 'vert', floor: v.floor, x: v.x, speed: u.speed, kind: u.kind });
  }
  steps.push({ t: 'walk', floor: toFloor, x: toX });
  return steps;
}

/* =========================================================================
   7. 레이아웃 분석: 구역 보너스 · 장식 오라 · 콤보 · 매력도
   ========================================================================= */
let layoutStats = { perPlacement: new Map(), active: [], totalCharm: 0, unreachable: [], guild: { rest: 0, shop: 0, combat: 0, fun: 0 } };
/* 길드 스탯 (휴식 · 쇼핑 · 전투 · 유희) — 지은 시설의 guildStats 합계. 강화할수록 +levelBonus(기본 25%)씩
   평가·의뢰(퀘스트) 조건에 쓰임 (data/quests.js 의 guildStats 설정) */
const GUILD_STATS = [['rest', '🛏️', '휴식'], ['shop', '🛍️', '쇼핑'], ['combat', '⚔️', '전투'], ['fun', '🎭', '유희']];
// 시설 하나의 길드 스탯 기여 = 기본 × 강화 배율 + 🔗콤보 보너스 (per = 배치별 계산 결과, 없으면 layoutStats)
//   콤보가 하나라도 발동 중이면: 스탯이 한 종류뿐인 시설은 그 스탯 +comboSingle(2), 여러 종류면 각각 +comboMulti(1)
function facGuildStats(p, per) {
  const cfg = (GAME_DATA.quests || {}).guildStats || {}, lb = cfg.levelBonus ?? 0.25;
  const gs = p.kind === 'facility' && FAC_MAP[p.defId].guildStats; if (!gs) return null;
  const keys = GUILD_STATS.map(([k]) => k).filter(k => gs[k]), m = 1 + lb * (p.level - 1);
  const st = (per || layoutStats.perPlacement).get(p.uid), combo = !!(st && st.combos && st.combos.length);
  const add = combo ? (keys.length === 1 ? cfg.comboSingle ?? 2 : cfg.comboMulti ?? 1) : 0;
  const out = {}; keys.forEach(k => { out[k] = gs[k] * m + add; });
  return { stats: out, comboAdd: add };
}
function calcGuildStats(per) {
  const g = { rest: 0, shop: 0, combat: 0, fun: 0 };
  state.placements.forEach(p => {
    const f = facGuildStats(p, per); if (!f) return;
    GUILD_STATS.forEach(([k]) => { g[k] += f.stats[k] || 0; });
  });
  GUILD_STATS.forEach(([k]) => { g[k] = Math.round(g[k]); });
  return g;
}
const guildStatText = gs => GUILD_STATS.filter(([k]) => gs && gs[k]).map(([k, ic, n]) => `${ic}${n}+${gs[k]}`).join(' ');
const tagsOf = p => (p.kind === 'facility' ? FAC_MAP[p.defId].tags : DEC_MAP[p.defId].tags);
function matchReq(p, req) {
  if (req.kind === 'id') return p.defId === req.value;
  if (req.kind === 'tag') return tagsOf(p).includes(req.value);
  return false;
}
function assignReqs(ps, reqs) {
  // ps 중에서 reqs를 각각 서로 다른 배치에 매칭 (백트래킹)
  const used = new Array(ps.length).fill(false), chosen = [];
  const rec = i => {
    if (i === reqs.length) return true;
    for (let j = 0; j < ps.length; j++) {
      if (!used[j] && matchReq(ps[j], reqs[i])) {
        used[j] = true; chosen.push(ps[j]);
        if (rec(i + 1)) return true;
        used[j] = false; chosen.pop();
      }
    }
    return false;
  };
  return rec(0) ? chosen.slice() : null;
}
// 두 배치 사이 좌우 거리(칸): 같은 층에서 맞닿으면 0, 위아래 층에서 겹치면 음수, 대각선으로 맞닿으면 0. 두 층 이상 떨어지면 무한대
function comboGap(a, b) {
  if (Math.abs(a.floor - b.floor) > 1) return Infinity;
  return Math.max(b.col - (a.col + widthOf(a)), a.col - (b.col + widthOf(b)));
}
// 콤보 조건 이름 (도감 표시용) — 여유(reach)가 있으면 얼마나 떨어져도 되는지 덧붙임
const COMBO_TYPE_NAME = { adjacent_horizontal: '인접 (상하좌우·대각선)', adjacent_chain: '3개 이어 붙이기 (상하좌우·대각선)', same_floor: '같은 층', vertical_stack: '위아래 (대각선 포함)' };
function comboRuleText(rule) {
  const base = COMBO_TYPE_NAME[rule.type] || rule.type, r = rule.reach || 0;
  return !r || rule.type === 'same_floor' ? base : `${base} · 🔓${r}칸 떨어져도 OK`;
}
function evaluateCombos() {
  const res = [];
  const byFloor = Array.from({ length: FLOORS }, () => []);
  state.placements.forEach(p => { if (!isTransit(p)) byFloor[p.floor].push(p); });
  byFloor.forEach(arr => arr.sort((a, b) => a.col - b.col));
  COMBO_DATA.combos.forEach(cb => {
    const r = cb.rule, n = r.requires.length;
    const zoneOk = f => !r.requiredZone || zoneOfFloor(f).id === r.requiredZone;
    const reach = r.reach || 0;   // 🔓 여유 칸수 (data/combos.js 의 rule.reach) — 0이면 맞닿아야 함 (대각선 포함)
    if (r.type === 'adjacent_horizontal' || r.type === 'adjacent_chain') {
      // 8방향 인접: 같은 층 좌우, 바로 위아래, 대각선(위아래 층에서 좌우로 맞닿음) — 콤보 멤버들이 서로 이어져 있으면 발동
      const near = new Map(), seen = new Set();
      const nb = a => {
        if (!near.has(a.uid)) near.set(a.uid, [a.floor - 1, a.floor, a.floor + 1].filter(f => f >= 0 && f < FLOORS)
          .flatMap(f => byFloor[f]).filter(b => b !== a && comboGap(a, b) <= reach));
        return near.get(a.uid);
      };
      const grow = chosen => {
        if (chosen.length === n) {
          const key = chosen.map(p => p.uid).sort((x, y) => x - y).join(',');
          if (seen.has(key)) return; seen.add(key);
          if (chosen.every(p => zoneOk(p.floor)) && assignReqs(chosen, r.requires)) res.push({ combo: cb, members: chosen.map(p => p.uid), floor: chosen[0].floor });
          return;
        }
        // 지금까지 고른 멤버 중 누구와든 붙어 있는 시설을 하나 더 (3개짜리는 한 줄이 아니어도 ㄱ자·대각선으로 이어지면 OK)
        const cand = new Set(); chosen.forEach(p => nb(p).forEach(b => { if (!chosen.includes(b)) cand.add(b); }));
        cand.forEach(b => grow(chosen.concat([b])));
      };
      state.placements.forEach(a => { if (!isTransit(a) && r.requires.some(q => matchReq(a, q))) grow([a]); });
    } else if (r.type === 'same_floor') {
      for (let f = 0; f < FLOORS; f++) {
        if (!zoneOk(f)) continue;
        const got = assignReqs(byFloor[f], r.requires);
        if (got) res.push({ combo: cb, members: got.map(p => p.uid), floor: f });
      }
    } else if (r.type === 'vertical_stack') {
      // 바로 위아래 + 대각선(좌우로 맞닿음), reach 만큼 더 어긋나도 OK
      for (let f = 0; f + 1 < FLOORS; f++) {
        byFloor[f].forEach(a => byFloor[f + 1].forEach(b => {
          if (comboGap(a, b) <= reach && assignReqs([a, b], r.requires)) res.push({ combo: cb, members: [a.uid, b.uid], floor: f });
        }));
      }
    }
  });
  return res;
}

function recomputeLayout(opts = {}) {
  buildOccupancy();
  buildNav();
  const per = new Map();
  const roomSat = typeof heroRoomTagBonus === 'function' ? heroRoomTagBonus().sat : null;
  state.placements.forEach(p => {
    const zone = zoneOfFloor(p.floor);
    const st = { incomeMult: 1, charmAdd: 0, satisfactionAdd: 0, statGainMult: 1, zoneMatch: false, combos: [], reachable: nav.reachFloors.has(p.floor), auras: 0, charm: 0 };
    if (p.kind === 'facility') {
      const def = FAC_MAP[p.defId];
      if (def.zoneBonus && def.preferredZones.includes(zone.id)) {
        const zb = def.zoneBonus;
        st.zoneMatch = true;
        st.incomeMult *= zb.incomeMult; st.charmAdd += zb.charmAdd; st.satisfactionAdd += zb.satisfactionAdd; st.statGainMult *= zb.statGainMult;
      }
      // 구역 태그 보너스 (지상 상권 상점/사교 등)
      if (def.tags.some(t => zone.bonusTags.includes(t))) { st.incomeMult *= 1.05; st.satisfactionAdd += 2; }
      // 🏠 영웅 숙소 Lv.5: 그 영웅이 좋아하는 시설의 만족 보너스
      if (roomSat) def.tags.forEach(t => { st.satisfactionAdd += roomSat[t] || 0; });
    }
    per.set(p.uid, st);
  });
  // 장식 오라: 장식 주변 8칸(상하좌우 + 대각선)에 걸친 시설마다 한 번씩 보너스
  state.placements.filter(p => p.kind === 'decoration').forEach(d => {
    const au = DEC_MAP[d.defId].aura, hit = new Set();
    for (let df = -1; df <= 1; df++) for (let dc = -1; dc <= 1; dc++) {
      const f = d.floor + df, c = d.col + dc;
      if ((!df && !dc) || f < 0 || f >= FLOORS || c < 0 || c >= COLS) continue;
      const q = occ[f][c];
      if (!q || q.kind !== 'facility' || isTransit(q) || hit.has(q.uid)) continue;
      hit.add(q.uid);
      const s = per.get(q.uid);
      s.charmAdd += au.charmAdd || 0; s.satisfactionAdd += au.satisfactionAdd || 0;
      if (au.incomeMult) s.incomeMult *= au.incomeMult;
      s.auras++;
    }
  });
  // 특수 시설(4칸) 층 오라: 같은 층의 다른 시설 모두에 매력·만족 보너스 (facilities.js 의 floorAura)
  state.placements.filter(p => p.kind === 'facility' && FAC_MAP[p.defId].floorAura).forEach(sp => {
    const fa = FAC_MAP[sp.defId].floorAura;
    state.placements.forEach(q => {
      if (q === sp || q.floor !== sp.floor || q.kind !== 'facility' || isTransit(q)) return;
      const s = per.get(q.uid);
      s.charmAdd += fa.charmAdd || 0; s.satisfactionAdd += fa.satisfactionAdd || 0;
      if (fa.incomeMult) s.incomeMult *= fa.incomeMult;
    });
  });
  // 콤보: 가장 강한 수익 배율 + 추가 콤보당 +5%, 매력/만족 합산
  const active = evaluateCombos();
  active.forEach(a => a.members.forEach(uid => { const s = per.get(uid); if (s && !s.combos.includes(a.combo.id)) s.combos.push(a.combo.id); }));
  per.forEach(s => {
    if (!s.combos.length) return;
    const bs = s.combos.map(id => COMBO_MAP[id].bonuses);
    s.incomeMult *= Math.max(...bs.map(b => b.incomeMult)) + 0.05 * (bs.length - 1);
    s.charmAdd += bs.reduce((a, b) => a + b.charmAdd, 0);
    s.satisfactionAdd += bs.reduce((a, b) => a + b.satisfactionAdd, 0);
    s.statGainMult *= Math.max(...bs.map(b => b.statGainMult));
  });
  let charm = 0;
  const unreachable = [];
  state.placements.forEach(p => {
    const s = per.get(p.uid);
    const base = p.kind === 'facility' ? levelOf(p).charm : DEC_MAP[p.defId].charm;
    s.charm = base + s.charmAdd;
    if (!s.reachable) { s.charm = Math.round(s.charm * 0.3); if (p.kind === 'facility') unreachable.push(p.uid); }
    charm += s.charm;
  });
  layoutStats = { perPlacement: per, active, totalCharm: Math.round(charm), unreachable, guild: calcGuildStats(per) };
  // 신규 콤보 발견
  if (!opts.silent) {
    const seen = new Set();
    active.forEach(a => {
      if (state.discovered.includes(a.combo.id) || seen.has(a.combo.id)) return;
      seen.add(a.combo.id);
      state.discovered.push(a.combo.id);
      const rw = a.combo.discoveryReward || { gold: 0, fame: 0 };
      state.gold += rw.gold; state.fame += rw.fame;
      showEventBanner('🔗 NEW COMBO!', a.combo.name, `${a.combo.description} (+${rw.gold}G, ★+${rw.fame})`);
      pushNews(`🔗 신규 콤보 「${a.combo.name}」 발견! 협회에서 장려금 ${rw.gold}G를 지급했습니다.`);
      SoundFX.fanfare();
      const m = placementByUid(a.members[0]);
      if (m) spawnParticles(colToPxX(m.col, widthOf(m)), floorTop(m.floor) + 20, 24, [PAL.goldHi, PAL.magicHi, PAL.cream]);
    });
  } else {
    active.forEach(a => { if (!state.discovered.includes(a.combo.id)) state.discovered.push(a.combo.id); });
  }
  staticDirty = true;
  replanAgents();
  // 튜토리얼: 층 연결 · 2F 숙소 같은 단계는 배치가 바뀔 때 확인
  if (state.tutorial >= 0 && typeof tutorialSync === 'function' && tutorialSync()) { renderTutorial(); SoundFX.fanfare(); }
}
