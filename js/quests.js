// quests.js — 📜 길드 의뢰(퀘스트): 서기 레온이 며칠마다 의뢰를 하나씩 가져옴 (data/quests.js)
//   목록을 미리 보여 주지 않고, 받을 수 있는 의뢰 중 "곧 해낼 수 있는 것" 위주로 무작위 제시 → 말풍선 팝업(튜토리얼 상자 재사용)
//   맡은 의뢰는 화면 왼쪽 위 의뢰판에 최대 maxActive 개 · 달성하면 [보상 받기]


const QUEST_MAP = {}; QUESTS_DATA.forEach(q => { QUEST_MAP[q.id] = q; });
const questClaimed = id => !!(state.questClaimed && state.questClaimed[id]);
const facCount = tag => state.placements.filter(p => p.kind === 'facility' && !isTransit(p) && p.defId !== 'guild_reception' && (!tag || FAC_MAP[p.defId].tags.includes(tag))).length;

// 목표 종류별 진행도 { cur, need, text }
function questProgress(q) {
  const g = q.goal, n = g.value || 1;
  const gs = layoutStats.guild || { rest: 0, shop: 0, combat: 0 };
  const statName = k => (GUILD_STATS.find(s => s[0] === k) || [k, '', k]).slice(1).join('');
  switch (g.type) {
    case 'facilities': return { cur: facCount(g.tag), need: n, text: g.tag ? `${tagName(g.tag)} 시설 ${n}개 짓기` : `시설 ${n}개 짓기` };
    case 'build': return { cur: state.placements.filter(p => p.defId === g.id).length, need: n, text: `${FAC_MAP[g.id] ? FAC_MAP[g.id].icon + ' ' + FAC_MAP[g.id].name : g.id} ${n}개 짓기` };
    case 'stat': return { cur: gs[g.stat] || 0, need: n, text: `길드 ${statName(g.stat)} ${n} 달성` };
    case 'statAll': return { cur: Math.min(gs.rest, gs.shop, gs.combat), need: n, text: `길드 스탯 세 가지 모두 ${n} 이상` };
    case 'happy': return { cur: happyTotal(), need: n, text: `😊 만족 손님 ${fmt(n)}명` };
    case 'guestHappy': return { cur: happyOf(g.guestId), need: n, text: `${GUEST_MAP[g.guestId] ? GUEST_MAP[g.guestId].icon + ' ' + GUEST_MAP[g.guestId].name : g.guestId} ${n}명 만족시키기` };
    case 'guestTypes': return { cur: GUEST_TYPES.filter(isUnlocked).length, need: n, text: `찾아오는 손님 ${n}종` };
    case 'rank': return { cur: state.tierIdx, need: tierIdxOf(g.rank), text: `협회 ${g.rank}등급 달성` };
    case 'expedition': return { cur: state.cleared[g.id] ? 1 : 0, need: 1, text: `토벌 「${EXP_MAP[g.id] ? EXP_MAP[g.id].name : g.id}」 보스 토벌` };
    case 'combos': return { cur: state.discovered.length, need: n, text: `🔗 콤보 ${n}개 발견` };
    case 'floors': return { cur: state.open.filter(Boolean).length, need: n, text: `길드 ${n}개 층으로 넓히기` };
    case 'reach': return { cur: nav.reachFloors.size, need: n, text: `계단으로 ${n}개 층 연결하기` };
    case 'mercs': return { cur: regularExclCount(), need: n, text: `소속 용병 ${n}명` };
    case 'heroes': return { cur: HEROES_DATA.filter(h => state.heroes[h.id] && state.heroes[h.id].joined).length, need: n, text: `🌟 영웅 ${n}명 합류` };
    case 'level': return { cur: state.placements.filter(p => p.kind === 'facility' && !isTransit(p) && p.level >= g.level).length, need: n, text: `Lv.${g.level} 이상 시설 ${n}개` };
    case 'totalGold': return { cur: state.totalGold, need: n, text: `누적 수입 ${fmt(n)}G` };
    case 'charm': return { cur: layoutStats.totalCharm, need: n, text: `총 매력도 ${fmt(n)}` };
    case 'recipes': return { cur: (state.recipes || []).length, need: n, text: `📜 콤보 레시피 ${n}장 모으기` };
    default: return { cur: 0, need: 1, text: g.type };
  }
}
const questDone = q => { const p = questProgress(q); return p.cur >= p.need; };
// 받을 수 있는 의뢰: 아직 보상을 안 받았고, 등급 조건·앞 의뢰(after) 조건을 채운 것
const questOpen = q => !questClaimed(q.id) && (state.run || 1) >= (q.minRun || 1) && state.tierIdx >= tierIdxOf(q.rank || 'F') && (!q.after || questClaimed(q.after));
// 맡은(의뢰판에 올라온) 의뢰
const activeQuests = () => (state.questActive || []).map(id => QUEST_MAP[id]).filter(q => q && !questClaimed(q.id));

// 얼마나 가까운지 0~1 — 토벌은 그 지역 단계를 몇 개 깼는지(앞 지역 보스를 못 잡았으면 0)
function questNearness(q) {
  if (q.goal.type === 'expedition') {
    const r = EXP_MAP[q.goal.id]; if (!r) return 0;
    if (state.cleared[r.id]) return 1;
    const i = EXPEDITIONS_DATA.indexOf(r), prev = EXPEDITIONS_DATA[i - 1];
    if (prev && !state.cleared[prev.id]) return 0;
    if (r.reqTier && state.tierIdx < tierIdxOf(r.reqTier)) return 0;
    return 0.35 + 0.65 * r.stages.filter(s => state.cleared[s.id]).length / Math.max(1, r.stages.length);
  }
  const p = questProgress(q);
  return clamp(p.need > 0 ? p.cur / p.need : 1, 0, 1);
}
const randIn = ([a, b]) => a + Math.random() * (b - a);
// 새 의뢰 하나 고르기: 받을 수 있는 것 중 가까운 순 상위 pickTop 개에서 무작위 (너무 먼 의뢰는 의뢰판이 비었을 때만)
function pickQuestOffer() {
  const cfg = QUEST_CFG.offer || {}, act = state.questActive || [];
  const cands = QUESTS_DATA.filter(q => questOpen(q) && !act.includes(q.id)).map(q => ({ q, r: questNearness(q) }));
  let pool = cands.filter(c => c.r >= (cfg.nearRatio ?? 0.3));
  if (!pool.length && !act.length) pool = cands.filter(c => c.r > 0);
  if (!pool.length) return null;
  pool.sort((a, b) => b.r - a.r);
  return pick(pool.slice(0, cfg.pickTop || 3)).q;
}
// 레온이 의뢰를 가져옴 (튜토리얼이 끝난 뒤, 의뢰판에 빈자리가 있고 정해진 날이 되면)
function offerQuests() {
  if (state.tutorial >= 0 || (typeof inTitle !== 'undefined' && inTitle)) return;
  const cfg = QUEST_CFG.offer || {}, max = QUEST_CFG.maxActive || 3;
  state.questActive = activeQuests().map(q => q.id);
  if (state.questActive.length >= max || state.time < (state.questNextAt || 0)) return;
  const q = pickQuestOffer();
  if (!q) { state.questNextAt = state.time + 1; return; }
  state.questActive.push(q.id);
  (state.questPopup = state.questPopup || []).push(q.id);
  state.questNextAt = state.time + randIn(cfg.everyDays || [1.5, 3]);
  pushNews(`📋 레온: ${q.from || '협회'}의 새 의뢰 「${q.title}」 — 의뢰판에 올려 뒀어요!`);
  SoundFX.open();
  questSig = '';
  renderTutorial(); saveGame();
}
// 팝업으로 보여 줄 다음 의뢰 (이미 끝난 건 건너뜀)
function questPopupHead() {
  const act = activeQuests().map(q => q.id);
  state.questPopup = (state.questPopup || []).filter(id => act.includes(id));
  return state.questPopup.length ? QUEST_MAP[state.questPopup[0]] : null;
}
function questOfferHtml(q) {
  const p = questProgress(q), done = p.cur >= p.need;
  return `📨 <b>${q.from || '협회'}</b>의 의뢰가 들어왔어요!<br><b style="color:#5c3626">${q.icon || '📜'} 「${q.title}」</b><br>${q.desc || ''}
    <span style="display:block;margin-top:3px;font-size:10px;color:#5c3626">🎯 ${p.text}<br>🎁 ${rewardText(q)}${done ? '<br>✨ 벌써 해냈네요! 의뢰판에서 바로 보상을 받으세요.' : ''}</span>`;
}
function acceptQuestPopup() {
  if (state.questPopup && state.questPopup.length) state.questPopup.shift();
  renderTutorial(); saveGame();
}

// 보상 설명 — 이 의뢰로 열리는 시설(unlock.type "quest")도 함께 표시
function rewardText(q) {
  const r = q.reward || {}, out = [];
  if (r.gold) out.push(`🪙${fmt(r.gold)}G`);
  if (r.fame) out.push(`★${r.fame}`);
  if (r.tickets) out.push(`🎟️초대장 ${r.tickets}`);
  if (r.recipes) out.push(`📜레시피 ${r.recipes}`);
  FACILITIES_DATA.facilities.filter(f => f.unlock && f.unlock.type === 'quest' && f.unlock.questId === q.id).forEach(f => out.push(`🔓${f.icon}${f.name}`));
  return out.join(' · ');
}
// 달성 알림 (한 번만) — 보상은 의뢰판에서 직접 받기
function checkQuests() {
  if (!state.questDoneAt) state.questDoneAt = {};
  offerQuests();
  activeQuests().forEach(q => {
    if (state.questDoneAt[q.id] == null && questDone(q)) {
      state.questDoneAt[q.id] = Math.floor(state.time);
      showEventBanner('📜 의뢰 달성!', q.title, '왼쪽 위 의뢰판에서 [보상 받기]를 누르세요');
      pushNews(`📜 의뢰 「${q.title}」 달성! 의뢰판에서 보상을 받으세요.`);
      SoundFX.fanfare();
    }
  });
  renderQuestTracker();
}
function claimQuest(id) {
  const q = QUEST_MAP[id];
  if (!q || questClaimed(id) || !(state.questActive || []).includes(id) || !questDone(q)) return false;
  const r = q.reward || {};
  state.questClaimed[id] = true;
  state.questActive = state.questActive.filter(x => x !== id);
  // 자리가 비면 조금 뒤에 다음 의뢰
  const soon = state.time + randIn((QUEST_CFG.offer || {}).afterClaimDays || [0.5, 1.5]);
  state.questNextAt = (state.questNextAt || 0) <= state.time ? soon : Math.min(state.questNextAt, soon);
  if (r.gold) { state.gold += r.gold; state.totalGold += r.gold; }
  if (r.fame) state.fame += r.fame;
  if (r.tickets) state.inviteTickets += r.tickets;
  for (let i = 0; i < (r.recipes || 0); i++) { const c = recipeCands(); if (c.length) learnRecipe(pick(c).id); }
  SoundFX.coin(); SoundFX.fanfare();
  pushNews(`📜 의뢰 「${q.title}」 완료! 보상: ${rewardText(q)}`);
  showToast(`📜 「${q.title}」 보상 획득! ${rewardText(q)}`);
  // 의뢰 보상으로 열리는 특수 시설 등 → 해금 팝업
  checkNewUnlocks(`📜 의뢰 「${q.title}」 완료 보상`);
  questSig = '';
  renderQuestTracker();
  updateHUD(); saveGame();
  return true;
}

/* 의뢰판 (화면 왼쪽 위) — 목록 구성이 바뀔 때만 다시 만들고, 진행도는 제자리에서 갱신 (버튼 클릭이 끊기지 않게) */
let questSig = '', questFold = false;
function renderQuestTracker() {
  const box = $('quest-tracker'); if (!box) return;
  const hidden = typeof inTitle !== 'undefined' && inTitle;
  box.classList.toggle('hidden', !!hidden);
  if (hidden) return;
  const list = activeQuests();
  const doneN = QUESTS_DATA.filter(q => questClaimed(q.id)).length;
  const sig = (questFold ? 'F' : 'O') + list.map(q => q.id + (questDone(q) ? '!' : '')).join(',');
  if (sig !== questSig) {
    questSig = sig;
    const rows = questFold ? '' : list.map(q => {
      const done = questDone(q);
      return `<div class="qt-row${done ? ' qt-done' : ''}">
        <div class="qt-title">${q.icon || '📜'} ${q.title}</div>
        <div class="qt-goal" id="qt-goal-${q.id}"></div>
        <div class="qt-bar"><div id="qt-bar-${q.id}"></div></div>
        <div class="qt-foot"><span class="qt-reward">${rewardText(q)}</span>${done ? `<button class="px-btn px-btn-gold qt-claim" onclick="DG.claimQuest('${q.id}')">보상 받기</button>` : ''}</div></div>`;
    }).join('') || '<div class="qt-row">📋 맡은 의뢰가 없어요. 서기 레온이 곧 새 의뢰를 가져올 거예요.</div>';
    box.innerHTML = `<button class="qt-head" onclick="DG.questFold()">📜 길드 의뢰 <span>완료 ${doneN}</span><span class="qt-fold">${questFold ? '▼' : '▲'}</span></button>${rows}
      ${questFold ? '' : '<button class="qt-all" onclick="DG.questLog()">의뢰 기록 보기</button>'}`;
  }
  if (questFold) return;
  list.forEach(q => {
    const p = questProgress(q), g = $('qt-goal-' + q.id), b = $('qt-bar-' + q.id);
    const shown = q.goal.type === 'rank' ? `${RANK_ORDER[Math.min(p.cur, RANK_ORDER.length - 1)]}/${q.goal.rank}` : q.goal.type === 'expedition' ? (p.cur ? '완료' : '미완료') : `${fmt(Math.min(p.cur, p.need))}/${fmt(p.need)}`;
    if (g) g.textContent = `${p.text} (${shown})`;
    if (b) b.style.width = `${clamp(p.cur / p.need * 100, 0, 100)}%`;
  });
}
// 의뢰 기록 (맡은 것 · 끝낸 것만 — 앞으로 올 의뢰는 미리 보여 주지 않음)
function openQuestLog() {
  SoundFX.click();
  const row = q => {
    const claimed = questClaimed(q.id), p = questProgress(q);
    const st = claimed ? '✅ 완료' : p.cur >= p.need ? '🎁 보상 대기' : '⏳ 진행 중';
    return `<div class="px-card p-2 ${claimed ? 'opacity-60' : ''}"><div class="flex justify-between gap-1"><b>${q.icon || '📜'} ${q.title}</b><span class="text-[10px] shrink-0">${st}</span></div>
      <div class="text-[10px]">의뢰인: ${q.from || '협회'} — ${q.desc || ''}</div>
      <div class="text-[10px] text-[#5c3626]">목표: ${p.text} • 보상: ${rewardText(q)}</div></div>`;
  };
  const act = activeQuests(), done = QUESTS_DATA.filter(q => questClaimed(q.id));
  const ne = state.questNextAt > state.time ? Math.ceil(state.questNextAt - state.time) : 0;
  openModal('📜 길드 의뢰 기록', `<div class="px-card p-2 text-[11px]">협회와 손님들이 맡기는 <b>중간 목표</b>예요. 서기 레온이 며칠마다 지금 길드 형편에 맞는 의뢰를 하나씩 가져오고, 의뢰판(왼쪽 위)에 ${QUEST_CFG.maxActive || 3}개까지 쌓여요. 달성하면 <b>[보상 받기]</b>로 골드·명성·초대장·📜콤보 레시피, 때로는 <b>특수 시설</b>을 받아요.
    ${act.length < (QUEST_CFG.maxActive || 3) ? `<br>📋 다음 의뢰: ${ne ? `약 ${ne}일 뒤` : '곧'}` : ''}</div>
    <div class="font-bold text-[11px] mt-1">⏳ 맡은 의뢰 (${act.length}/${QUEST_CFG.maxActive || 3})</div><div class="space-y-1">${act.map(row).join('') || '<div class="px-card p-2 text-[10px]">없음</div>'}</div>
    <div class="font-bold text-[11px] mt-1">✅ 끝낸 의뢰 (${done.length})</div><div class="space-y-1">${done.map(row).join('') || '<div class="px-card p-2 text-[10px]">아직 없음</div>'}</div>`);
}
