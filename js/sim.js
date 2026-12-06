// sim.js — 손님/전속/영웅 AI·토벌·하루 경과·메인 업데이트 (효과음·배경음은 audio.js)

/* =========================================================================
   9. 에이전트(손님·전속 모험가·영웅) 시뮬레이션
   ========================================================================= */
const agents = [];
// 겉모습: 머리 색 후보 · 모험가 옷 색 · 용병 옷 색 (data/guests.js · classes.js)
const HAIR_COLORS = ['#3a2418', '#7a4a2e', '#f2bd41', '#e8e0d0', '#b8323f', '#241724', '#c97b3a'];
const GUEST_LOOKS = GAME_DATA.guests.looks || [];
const GUEST_CLOTH = GAME_DATA.guests.clothColors || ['#5fbf6f'];
const MERC_CLOTH = GAME_DATA.classes.clothColors || ['#c94a46'];
function pickGuestLook(gt) {
  const pool = GUEST_LOOKS.filter(l => !gt.looks || gt.looks.includes(l.id));
  return pick(pool.length ? pool : GUEST_LOOKS.length ? GUEST_LOOKS : [{ id: 'none', hat: gt.hat, pack: gt.pack }]);
}
let agentSeq = 1;
function makeAgent(o) {
  return Object.assign({
    id: agentSeq++, role: 'guest', x: -14, floor: GROUND, y: floorToPxY(GROUND), steps: [], state: 'walk', dir: 1, bob: Math.random() * 6,
    alpha: 1, chatText: null, chatTimer: 0, needIcon: null, useTimer: 0, idleTimer: 0, targetUid: null, slot: 0, goal: null,
    needs: [], sat: SAT_CFG.start, leaving: false, teleT: 0, teled: false, vertKind: null, needsReplan: false
  }, o);
}
const occupantsOf = uid => agents.filter(a => a.targetUid === uid);
function freeSlot(p) {
  const cap = FAC_MAP[p.defId].capacity;
  const taken = new Set(occupantsOf(p.uid).map(a => a.slot));
  for (let i = 0; i < cap; i++) if (!taken.has(i)) return i;
  return -1;
}
function slotX(p, slot) {
  const def = FAC_MAP[p.defId];
  return cellX(p.col) + Math.round((slot + 0.5) * def.width * TILE_W / def.capacity);
}
function season() {
  const m = Math.floor((Math.floor(state.time) % 360) / 30) + 1;
  return CONFIG_DATA.time.seasons.find(s => s.months.includes(m));
}
function seasonMultFor(def) {
  const s = season().id, t = def.tags;
  if (s === 'summer' && def.interaction && def.interaction.satisfiesNeed === 'drink') return 1.15;
  if (s === 'winter' && (t.includes('lodging') || t.includes('rest'))) return 1.2;
  if (s === 'autumn' && (t.includes('training') || t.includes('equipment'))) return 1.1;
  return 1;
}

function pickFacility(a, need) {
  let best = null, bestScore = -Infinity;
  state.placements.forEach(p => {
    if (p.kind !== 'facility' || isTransit(p)) return;
    const def = FAC_MAP[p.defId];
    if (!def.interaction) return;
    const st = layoutStats.perPlacement.get(p.uid);
    if (!st || !st.reachable) return;
    if (need.startsWith('tag:')) { if (!def.tags.includes(need.slice(4))) return; }
    else if (need !== 'any' && def.interaction.satisfiesNeed !== need) return;
    if (freeSlot(p) < 0) return;
    let sc = st.charm / 25 + (st.zoneMatch ? 1.5 : 0) + st.combos.length * 1.2 + Math.random() * 3 - Math.abs(p.floor - a.floor) * 0.35;
    if (a.lastUid === p.uid) sc -= 4;
    if (a.role === 'excl') { const se = def.interaction.statEffects; sc += (se.atk + se.def + se.hp * 0.5) * 0.5; }
    if (a.typeId === 'noble' && def.tags.includes('luxury')) sc += 3;
    if (a.typeId === 'abyss_hunter' && zoneOfFloor(p.floor).id === 'abyss') sc += 3;
    if (sc > bestScore) { bestScore = sc; best = p; }
  });
  return best;
}
function goTo(a, p, need) {
  const slot = freeSlot(p);
  if (slot < 0) return false;
  const tx = slotX(p, slot);
  const steps = findPath(a.floor, a.x, p.floor, tx);
  if (!steps) return false;
  a.targetUid = p.uid; a.slot = slot; a.goal = { floor: p.floor, x: tx }; a.steps = steps; a.state = 'walk'; a.curNeed = need || null;
  // 머리 위 아이콘: 태그 욕구(🎲·🍖·✨ 등)면 그 아이콘, 아니면 시설이 채워 주는 욕구 아이콘
  a.needIcon = (need && NEED_ICON[need]) || NEED_ICON[FAC_MAP[p.defId].interaction.satisfiesNeed] || null;
  return true;
}
function wander(a) {
  const o = state.open[a.floor] || state.open[GROUND];
  const x = rand(cellX(o.l) + 10, cellX(o.r + 1) - 10);
  a.steps = [{ t: 'walk', floor: a.floor, x }]; a.goal = { floor: a.floor, x }; a.state = 'walk';
}
// 손님 만족도 등급: happy(만족) · normal · angry(불만)
const satGrade = sat => (sat >= SAT_CFG.happyAt ? 'happy' : sat < SAT_CFG.angryBelow ? 'angry' : 'normal');
function leave(a) {
  // 일반 손님은 떠나면서 만족도를 말풍선으로 알려 줌
  if (a.role === 'guest' && !a.leaving && a.x > 0) showBubble(a, SAT_CFG.faces[satGrade(a.sat)] || '', 2.6);
  a.leaving = true; a.targetUid = null; a.needIcon = null;
  const st = findPath(a.floor, a.x, GROUND, -24);
  if (!st) { a.remove = true; return; }
  a.steps = st; a.goal = { floor: GROUND, x: -24 }; a.state = 'walk';
}
function decideNext(a) {
  a.targetUid = null; a.needIcon = null;
  if (a.role === 'peddler') { if (a.stayLeft > 0 && state.open[GROUND]) { a.floor = GROUND; wander(a); } else leave(a); return; }
  if (a.role === 'excl') {
    if (!nav.reachFloors.has(a.floor) || !state.open[a.floor]) {
      // 고립됨 → 접수처로 귀환
      a.floor = GROUND; a.y = floorToPxY(GROUND); a.x = cellX(state.open[GROUND].l) + 20;
    }
    if (Math.random() < 0.8) {
      const t = pickFacility(a, pick(['train', 'train', 'train', 'shop', 'shop', 'bath', 'drink', 'sleep', 'quest']));
      if (t && goTo(a, t)) return;
    }
    wander(a);
    return;
  }
  while (a.needs.length) {
    const need = a.needs.shift();
    const t = pickFacility(a, need);
    if (t && goTo(a, t, need)) return;
    a.sat -= SAT_CFG.missPenalty;
    (a.missNeeds = a.missNeeds || []).push(need);
    if (Math.random() < 0.35 && a.x > 0) showBubble(a, '😞 ' + (NEED_ICON[need] || '') + ' 없나...');
  }
  // 🛎️ 묵는 손님: 할 일을 다 했으면 객실로 돌아가 체크아웃 시간까지 쉼 (방이 차 있으면 잠깐 돌아다님)
  if (a.lodging && !a.lodging.out) {
    const p = placementByUid(a.lodging.uid), st = p && layoutStats.perPlacement.get(p.uid);
    if (p && st && st.reachable) {
      if (goTo(a, p, 'lodge')) { a.needIcon = '💤'; return; }
      if (state.time < a.lodging.until) { wander(a); return; }
    }
    checkOut(a, p);
  }
  leave(a);
}
function onArrive(a) {
  if (a.leaving) { despawn(a); return; }
  if (a.targetUid) {
    const p = placementByUid(a.targetUid);
    if (!p) { decideNext(a); return; }
    a.state = 'use';
    a.useTimer = FAC_MAP[p.defId].useDurationSec * (a.role === 'excl' ? 1.3 : 1);
    // 🛎️ 객실: 체크아웃 시간까지 (최소 몇 초)
    if (a.curNeed === 'lodge' && a.lodging) a.useTimer = Math.max(3, (a.lodging.until - state.time) * CONFIG_DATA.time.realSecondsPerGameDay);
    a.needIcon = a.curNeed === 'lodge' ? '💤' : null;
    return;
  }
  a.state = 'idle'; a.idleTimer = rand(1.2, 3.5);
}
/* 🛎️ 숙박 (data/guests.js lodging) — 여관에 묵은 손님은 하루 더 머물며 돈을 더 쓰고, 나갈 때 숙박비 · 만족도 */
const LODGE = Object.assign({ days: 1, extraNeeds: 2, satIn: 10, satOut: 12, roomMult: 2, chance: 0.7 }, GAME_DATA.guests.lodging || {});
const isLodging = def => !!(def && def.interaction && def.interaction.satisfiesNeed === 'sleep' && def.tags.includes('lodging'));
let lodgeNewsT = -99;
function lodgeNews(text) { if (state.time - lodgeNewsT > 0.5) { lodgeNewsT = state.time; pushNews(text); } }
function checkIn(a, p) {
  const def = FAC_MAP[p.defId], gt = GUEST_MAP[a.typeId];
  a.lodging = { uid: p.uid, until: state.time + LODGE.days, name: def.name };
  a.sat = Math.min(100, a.sat + LODGE.satIn);
  // 하루 더 머무는 동안 채울 욕구 (그 손님 유형이 좋아하는 것 위주)
  const keys = gt ? Object.keys(gt.needs) : ['drink', 'shop', 'bath'];
  for (let i = 0; i < LODGE.extraNeeds; i++) a.needs.push(gt ? keys.sort((x, y) => gt.needs[y] * Math.random() - gt.needs[x] * Math.random())[0] : pick(keys));
  showBubble(a, '🛎️ 체크인! 하루 묵어 갈게요', 2.6);
  addFloatingText(a.x, a.y - Math.round(CHAR_H() * 0.6) - 12, `🛎️체크인`, PAL.sapphireHi);
  lodgeNews(`🛎️ ${agentName(a)} 손님이 ${def.icon}${def.name}에 체크인했어요 — 하루 더 머물며 길드를 즐깁니다.`);
}
function checkOut(a, p) {
  a.lodging.out = true;
  let fee = 0;
  if (p) {
    const def = FAC_MAP[p.defId], st = layoutStats.perPlacement.get(p.uid);
    fee = Math.round(levelOf(p).income * LODGE.roomMult * (st ? st.incomeMult : 1) * gmBonus().incomeMult * seasonMultFor(def) * staffEffect('incomeMult') * ECON.facilityIncomeMult);
    state.gold += fee; state.halfYearGold += fee; state.totalGold += fee;
    p.totalEarned = (p.totalEarned || 0) + fee;
  }
  a.sat = Math.min(100, a.sat + LODGE.satOut);
  showBubble(a, '🧳 체크아웃! 푹 쉬었어요', 2.6);
  addFloatingText(a.x, a.y - Math.round(CHAR_H() * 0.6), `🧳체크아웃${fee ? ` +${fee}G` : ''}`, PAL.goldHi);
  if (fee) SoundFX.coin();
  lodgeNews(`🧳 ${agentName(a)} 손님이 ${a.lodging.name}에서 체크아웃했어요${fee ? ` (숙박비 +${fmt(fee)}G)` : ''}.`);
  if ((a.role === 'guest' || a.role === 'merc') && a.sat >= 100 && !a.maxed) { a.maxed = true; satMaxReward(a); }
}
function finishUse(a) {
  const p = placementByUid(a.targetUid);
  if (a.curNeed === 'lodge') {   // 객실에서 하룻밤 → 체크아웃
    checkOut(a, p);
    a.lastUid = a.targetUid; a.targetUid = null; a.curNeed = null; a.state = 'walk';
    decideNext(a);
    return;
  }
  if (p) {
    const def = FAC_MAP[p.defId], st = layoutStats.perPlacement.get(p.uid), lv = levelOf(p);
    const fx = a.x, fy = a.y - Math.round(CHAR_H() * 0.6);
    if (a.role === 'guest' || a.role === 'hero' || a.role === 'merc') {
      const spend = a.role === 'hero' ? 1.6 : a.role === 'merc' ? MERC_VISIT.spendMult : GUEST_MAP[a.typeId].spendMult;
      // 만족도가 높을수록 지갑을 더 엶 (만족도 0 → ×0.85 · 100 → ×1.2)
      let earned = Math.round(lv.income * st.incomeMult * gmBonus().incomeMult * spend * seasonMultFor(def) * staffEffect('incomeMult') * ECON.facilityIncomeMult * heroRoomIncomeMult(def.tags) * rand(0.9, 1.1) * (0.85 + clamp(a.sat, 0, 100) * 0.0035));
      // 지하 카지노 잭팟 / 감정소 희귀 감정 / 길드 은행 이자 기믹
      let isJackpot = false, floatLabel = null, floatColor = PAL.goldHi;
      const it = def.interaction;
      if (it.jackpotChance && Math.random() < it.jackpotChance) {
        isJackpot = true; earned = Math.round(earned * 2);
        spawnParticles(fx, fy, 16, [PAL.goldHi, PAL.rubyHi, PAL.cream]); SoundFX.fanfare();
        floatLabel = `🎰JACKPOT +${earned}G!`; floatColor = PAL.rubyHi;
      } else if (it.appraisalChance && Math.random() < it.appraisalChance) {
        isJackpot = true; earned = Math.round(earned * 2.2);
        spawnParticles(fx, fy, 16, [PAL.magicHi, PAL.goldHi, PAL.cream]); SoundFX.fanfare();
        floatLabel = `🔍희귀유물 +${earned}G!`; floatColor = PAL.magicHi;
      } else if (it.bonusChance && Math.random() < it.bonusChance) {
        // 특수 시설 기믹 (예: 경매장 고가 낙찰) — facilities.js 의 bonusChance · bonusMult · bonusLabel
        isJackpot = true; earned = Math.round(earned * (it.bonusMult || 2));
        spawnParticles(fx, fy, 16, [PAL.goldHi, PAL.emeraldHi, PAL.cream]); SoundFX.fanfare();
        floatLabel = `${it.bonusLabel || def.icon + '대박'} +${earned}G!`; floatColor = PAL.goldHi;
      } else if (it.bankInterestRate) {
        const interest = Math.min(180, Math.max(8, Math.floor(Math.max(0, state.gold) * it.bankInterestRate)));
        earned += interest; SoundFX.coin();
        floatLabel = `🏦이자 +${earned}G`;
      } else SoundFX.coin();
      state.gold += earned; state.halfYearGold += earned; state.totalGold += earned;
      p.totalEarned = (p.totalEarned || 0) + earned;
      state.guestsServed++;
      state.fame += st.charm / 45 + (isJackpot ? 2 : 0);
      // 용병은 손님보다 만족도가 천천히 오름 (guests.js satisfaction.mercGainMult)
      a.sat = Math.min(100, a.sat + (SAT_CFG.useGain + st.satisfactionAdd * SAT_CFG.bonusRate) * (a.role === 'merc' ? (SAT_CFG.mercGainMult || 1) : 1));
      (a.doneNeeds = a.doneNeeds || []).push(a.curNeed || def.interaction.satisfiesNeed);
      // 소득 표시 왼쪽에 시설 아이콘 (예: 🍺+56G) — 잭팟·감정·이자는 자기 아이콘
      addFloatingText(fx, fy, floatLabel || `${def.icon}+${earned}G`, floatColor);
      if (a.role === 'hero') heroGain(a, def, st);
      // 만족도 만점(100)이 되면 한 번: 팁 · 시설 해금 · 새 손님/용병 소개 · (특정 손님·용병) 영웅 소개
      if ((a.role === 'guest' || a.role === 'merc') && a.sat >= 100 && !a.maxed) { a.maxed = true; satMaxReward(a); }
      if (a.role === 'guest' && !a.lodging && isLodging(def) && Math.random() < LODGE.chance) checkIn(a, p);
    } else if (a.role === 'excl') {
      const e = exclById(a.exclId);
      const se = def.interaction.statEffects;
      if (e && se) {
        const m = st.statGainMult * staffEffect('trainMult') * (CONFIG_DATA.trainRate ?? 0.1) * 100 / (100 + powerOf(e) * 0.5); // 강해질수록 성장 둔화 · 트레이너 보너스 (config.js → trainRate)
        e.atk += se.atk * m; e.def += se.def * m; e.hp += se.hp * m * 1.5;
        // 유흥·고급 시설은 운을 올려줌
        const luckUp = def.tags.some(t => t === 'entertainment' || t === 'luxury') ? 3 * m : 0.3 * m;
        e.luck = (e.luck || 0) + luckUp;
        const gain = Math.round((se.atk * POWER_W.atk + se.def * POWER_W.def + se.hp * 1.5 * POWER_W.hp + luckUp * POWER_W.luck) * m * 10) / 10;
        if (gain > 0) addFloatingText(fx, fy, `💪+${gain}`, PAL.sapphireHi);
      }
    }
  }
  a.lastUid = a.targetUid; a.targetUid = null; a.state = 'walk';
  decideNext(a);
}
function despawn(a) {
  if (a.role === 'guest' || a.role === 'merc') state.fame += Math.max(0, (a.sat - 40) / 20);
  if (a.role === 'guest' && a.typeId) recordGuestSatisfaction(a);
  if (a.role === 'merc' && a.merc) recordMercSatisfaction(a);
  if (a.role === 'peddler') pushNews(`🧳 ${PEDDLER.name}이(가) 다음 장터로 떠났습니다.`);
  if (a.role === 'merc' && a.merc) pushNews(`🚪 ${a.merc.name} 용병이 고용되지 않은 채 길드를 떠났습니다.`);
  if (a.role === 'hero' && state.heroes[a.heroId]) {
    const hs = state.heroes[a.heroId];
    if (hs.offer && !hs.joined) pushNews(`🌟 ${HERO_MAP[a.heroId].name}님이 떠났습니다. 만족도는 그대로이니 다음 방문 때 다시 제안할 수 있어요.`);
    hs.visiting = false; hs.offer = false; hs.cooldown = HERO_CFG.visitCooldownDays;
    updateDockBadges();
  }
  const i = agents.indexOf(a);
  if (i >= 0) agents.splice(i, 1);
}
/* 만족도 만점 보상 — 손님·용병이 머무는 중 만족도 100을 찍으면 한 번 발동
   1) 그 손님 유형(guests.js heroIntro)·용병 직업과 어울리는 영웅이 있으면 확률적으로 '영웅 소개'
   2) 아니면 가중치(satisfaction.maxReward.weights)로: 💰팁 · 🗡️용병 소개 · 👥새 손님 소개 · 🔓시설 해금 */
const MAX_REWARD = Object.assign({ heroChance: 0.35, weights: { tip: 40, merc: 20, guest: 20, facility: 20 } }, SAT_CFG.maxReward || {});
const agentName = a => (a.role === 'merc' && a.merc ? a.merc.name : a.name || (GUEST_MAP[a.typeId] || {}).name || '손님');
/* 📜 콤보 레시피 — 아직 발견·입수하지 않은 콤보의 조합을 미리 알려 줌 (만족 손님 보상 · 떠돌이 상인 판매) */
const recipeCands = () => COMBO_DATA.combos.filter(cb => !state.discovered.includes(cb.id) && !(state.recipes || []).includes(cb.id));
function learnRecipe(id) {
  if (!Array.isArray(state.recipes)) state.recipes = [];
  if (!state.recipes.includes(id)) state.recipes.push(id);
  SoundFX.fanfare();
}
/* 💡 콤보 힌트 — 시설·장식을 지으면, 그 시설이 들어가는 아직 못 찾은 콤보 하나를 같은 층 손님(없으면 레온)이 귀띔
   (짝 시설이 이미 해금된 콤보만 · 같은 콤보는 한 번만 · data/combos.js 의 hint 로 확률·간격 조절) */
const HINT_CFG = Object.assign({ chance: 0.75, cooldownDays: 0.5 }, COMBO_DATA.hint || {});
function reqInfo(r) {
  if (r.kind === 'id') { const it = FAC_MAP[r.value] || DEC_MAP[r.value]; return { icon: it ? it.icon : '❓', name: it ? it.name : r.value, ok: !!it && isUnlocked(it) }; }
  if (r.value === 'decor') return { icon: '🌿', name: '장식물', ok: true };
  if (r.value === 'light') return { icon: '🔥', name: '조명 장식', ok: true };
  return { icon: '', name: `${typeof tagName === 'function' ? tagName(r.value) : r.value} 시설`, ok: true };
}
const reqMatches = (r, defId) => (r.kind === 'id' ? r.value === defId : ((FAC_MAP[defId] || DEC_MAP[defId] || {}).tags || []).includes(r.value));
// 받침에 맞는 조사 (을/를 · 이/가 · 와/과) — 한글이 아니면 받침 없음으로
function josa(word, withB, withoutB) {
  const c = word.charCodeAt(word.length - 1);
  const hasB = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0;
  return word + (hasB ? withB : withoutB);
}
function comboHintText(cb, defId) {
  const me = FAC_MAP[defId] || DEC_MAP[defId];
  const others = cb.rule.requires.slice(); others.splice(others.findIndex(r => reqMatches(r, defId)), 1);
  const P = others.map(reqInfo), L = (x, b, nb) => `${x.icon ? x.icon + ' ' : ''}${josa(x.name, b, nb)}`;
  const t = cb.rule.type, loose = (cb.rule.reach || 0) > 0 && t !== 'same_floor';
  if (loose) {   // 🔓 여유 있는 콤보는 "딱 붙지 않아도 된다"는 뉘앙스로
    const h = comboHintText({ rule: Object.assign({}, cb.rule, { reach: 0 }) }, defId);
    return { long: h.long + (t === 'vertical_stack' ? ' 꼭 바로 위아래가 아니라 대각선이어도 괜찮을 것 같고요.' : ' 딱 붙어 있지 않아도, 가까이만 있으면 될 것 같아요.'), short: h.short };
  }
  if (t === 'adjacent_chain') return { long: `${me.icon} ${me.name} · ${L(P[0], '', '')} · ${L(P[1], '을', '를')} 한 줄로 나란히 붙여 두면 뭔가 일이 날 것 같아요!`, short: `${me.name}·${P[0].name}·${P[1].name} 나란히 있으면 좋겠다~` };
  if (t === 'same_floor') return { long: `${me.icon} ${josa(me.name, '과', '와')} 같은 층에 ${L(P[0], '이', '가')} 있으면 시너지가 날 것 같아요!`, short: `이 층에 ${P[0].name}도 있으면 좋겠다~` };
  if (t === 'vertical_stack') return { long: `${me.icon} ${me.name} 바로 위층이나 아래층에 ${L(P[0], '을', '를')} 두면 궁합이 좋겠는걸요?`, short: `${me.name} 위아래에 ${P[0].name} 있으면 좋겠다~` };
  return { long: `${me.icon} ${me.name} 바로 옆에 ${L(P[0], '이', '가')} 붙어 있으면 잘 어울릴 것 같아요!`, short: `${me.name} 옆에 ${P[0].name} 있으면 좋겠다~` };
}
function comboHintOnBuild(p) {
  if (!p || isTransit(p) || (typeof inTitle !== 'undefined' && inTitle)) return;
  state.comboHints = state.comboHints || {};
  if (state.time - (state.comboHintAt ?? -99) < HINT_CFG.cooldownDays || Math.random() > HINT_CFG.chance) return;
  const cands = COMBO_DATA.combos.filter(cb => !state.discovered.includes(cb.id) && !(state.recipes || []).includes(cb.id) && !state.comboHints[cb.id]
    && cb.rule.requires.some(r => reqMatches(r, p.defId))
    && cb.rule.requires.every(r => reqMatches(r, p.defId) || reqInfo(r).ok));
  if (!cands.length) return;
  const cb = pick(cands), tx = comboHintText(cb, p.defId);
  state.comboHints[cb.id] = tx.long; state.comboHintAt = state.time;
  // 같은 층에서 가장 가까운 손님이 말풍선으로 (없으면 레온 이름으로)
  const cx = colToPxX(p.col, widthOf(p));
  const sp = agents.filter(a => (a.role === 'guest' || a.role === 'merc') && a.floor === p.floor && a.x > 0).sort((a, b) => Math.abs(a.x - cx) - Math.abs(b.x - cx))[0];
  if (sp) showBubble(sp, '💡 ' + tx.short, 4.5);
  showEventBanner('💡 콤보 힌트', tx.long, `${sp ? `${agentName(sp)}의 귀띔` : '📋 레온의 귀띔'} — 🔗 콤보 도감에 적어 둘게요`);
  pushNews(`💡 ${sp ? agentName(sp) : '레온'}: "${tx.long}"`);
}
// 레시피 값: 기본값 + 발견 보상×2, 콤보 등급이 높을수록 비쌈 (F ×1 · 한 등급마다 +recipeRankPrice)
const recipePrice = cb => Math.round(((PEDDLER.recipePriceBase || 400) + (cb.discoveryReward ? cb.discoveryReward.gold : 0) * 2) * (1 + comboRankIdx(cb) * (PEDDLER.recipeRankPrice ?? 0.6)) / 10) * 10;
// 아직 잠긴 '만족 해금' 항목 중 이 손님 유형과 직접 이어진 것만 (예: 전사 → 견습 기사)
// (아무 손님이나 소개하면 후반에 해금이 한꺼번에 새어 나가서 막음)
function referralCands(list, typeId) {
  return list.filter(it => it.unlock && it.unlock.type === 'satisfaction' && !isUnlocked(it) && it.unlock.guestId && it.unlock.guestId === typeId);
}
function satMaxReward(a) {
  const name = agentName(a), gt = a.role === 'guest' ? GUEST_MAP[a.typeId] : null;
  const who = gt ? `${gt.icon} ${name}` : `🗡️ ${name} 용병`;
  showBubble(a, '💯 최고의 길드야!', 3);
  spawnParticles(a.x, a.y - CHAR_H(), 14, [PAL.goldHi, PAL.rubyHi, PAL.cream]);
  // 만족도 100 = 만족 손님이 되면서, 그중 일부(maxReward.chance)만 특별 보상
  if (Math.random() >= (MAX_REWARD.chance ?? 1)) return;
  // 영웅 소개: 손님은 데이터의 heroIntro, 용병은 같은 직업의 영웅
  const heroIds = gt ? gt.heroIntro || [] : HEROES_DATA.filter(h => a.merc && h.cls === a.merc.cls).map(h => h.id);
  const heroes = heroIds.map(id => HERO_MAP[id]).filter(h => h && heroInRun(h) && heroRankOk(h) && !heroState(h.id).joined && !heroState(h.id).visiting);
  if (heroes.length && !heroVisiting() && Math.random() < MAX_REWARD.heroChance) {
    const h = pick(heroes);
    showEventBanner('🌟 영웅 소개!', `${who} → ${h.icon} ${h.name}`, `"제가 아는 분을 소개해 드릴게요!" — 곧 길드를 찾아옵니다`);
    pushNews(`🌟 ${who}의 소개로 영웅 ${h.name}님이 길드를 찾아옵니다!`);
    SoundFX.fanfare();
    heroState(h.id).cooldown = 0;
    setTimeout(() => { if (!heroState(h.id).joined && !heroState(h.id).visiting) spawnHeroAgent(h); }, 2500);
    return;
  }
  const guestC = referralCands(GUEST_TYPES, a.typeId), facC = referralCands([...FACILITIES_DATA.facilities, ...DECORATIONS_DATA.decorations], a.typeId);
  const canMerc = visitingMercs().length < mercMaxVisiting() + 1;
  const recipeC = recipeCands();
  const opts = [['tip', MAX_REWARD.weights.tip], ['merc', canMerc ? MAX_REWARD.weights.merc : 0], ['guest', guestC.length ? MAX_REWARD.weights.guest : 0], ['facility', facC.length ? MAX_REWARD.weights.facility : 0], ['recipe', recipeC.length ? MAX_REWARD.weights.recipe || 0 : 0]];
  let r = Math.random() * opts.reduce((s, o) => s + o[1], 0), kind = 'tip';
  for (const [k, w] of opts) { r -= w; if (r <= 0) { kind = k; break; } }
  if (kind === 'recipe') {
    const cb = pick(recipeC);
    learnRecipe(cb.id);
    showEventBanner('📜 콤보 레시피 입수!', `${who} → 「${cb.name}」`, '"이렇게 붙여 지으면 좋던데요?" — 🔗 콤보 도감에서 조합을 확인하세요');
    pushNews(`📜 ${who}이(가) 콤보 레시피 「${cb.name}」를 알려 주었습니다!`);
  } else if (kind === 'merc') {
    const m = spawnMerc();
    showEventBanner('🗡️ 용병 소개!', `${who} → ${CLASS_MAP[m.merc.cls].icon} ${m.merc.name}`, '"실력 좋은 친구를 데려왔어!" — 머무는 동안 고용할 수 있어요');
    pushNews(`🗡️ ${who}의 소개로 ${m.merc.name} 용병이 찾아왔습니다!`);
  } else if (kind === 'guest') {
    const g = pick(guestC);
    state.referred = state.referred || {}; state.referred['guest:' + g.id] = true;
    checkNewUnlocks(`👥 ${who}의 소개 — "우리 길드 정말 좋아요, 친구들한테도 말할게요!"`);   // 해금 팝업 (게임 일시정지)
  } else if (kind === 'facility') {
    const f = pick(facC);
    state.referred = state.referred || {}; state.referred['fac:' + f.id] = true;
    checkNewUnlocks(`🔓 ${who}의 소개 — "이런 시설이 있으면 더 좋겠어요!"`);
  } else {
    const spend = gt ? gt.spendMult : MERC_VISIT.spendMult;
    const tip = Math.round((60 + 40 * state.tierIdx) * spend);
    state.gold += tip; state.halfYearGold += tip; state.totalGold += tip;
    addFloatingText(a.x, a.y - CHAR_H() - 10, `💝감사 팁 +${tip}G`, PAL.emeraldHi);
    pushNews(`💝 ${who}이(가) 너무 만족해서 감사 팁 ${tip}G를 남겼습니다!`);
    SoundFX.coin();
  }
  SoundFX.fanfare();
}
// 용병 직업별 만족 기록 (떠날 때 또는 고용될 때 한 번) → 새 직업 해금 확인
function recordMercSatisfaction(a) {
  if (a.mercRecorded || !a.merc) return;
  a.mercRecorded = true;
  const cls = a.merc.cls;
  state.mercLeft[cls] = (state.mercLeft[cls] || 0) + 1;
  if (clamp(a.sat, 0, 100) >= SAT_CFG.happyAt) {
    state.mercHappy[cls] = (state.mercHappy[cls] || 0) + 1;
    checkNewUnlocks(`🗡️ ${CLASS_MAP[cls].name} 용병을 만족시킨 덕분`);
  }
}
// 떠나는 손님의 만족도를 유형별로 기록 → 만족 해금(시설·새 손님) 확인
function recordGuestSatisfaction(a) {
  const id = a.typeId, sat = clamp(a.sat, 0, 100);
  state.guestLeft[id] = (state.guestLeft[id] || 0) + 1;
  state.guestSatSum[id] = (state.guestSatSum[id] || 0) + sat;
  // 최근 손님 만족도 (지수 이동 평균) — HUD 표시용
  state.satRecent = typeof state.satRecent === 'number' ? state.satRecent * 0.9 + sat * 0.1 : sat;
  if (sat >= SAT_CFG.happyAt) {
    state.guestHappy[id] = (state.guestHappy[id] || 0) + 1;
    checkNewUnlocks(`😊 ${GUEST_MAP[id] ? GUEST_MAP[id].name : '손님'} 손님을 만족시킨 덕분`);
  }
}
function replanAgents() {
  agents.forEach(a => {
    if (a.state === 'use') { if (a.targetUid && !placementByUid(a.targetUid)) { a.targetUid = null; decideNext(a); } return; }
    if (a.state !== 'walk') return;
    const cur = a.steps[0];
    if (cur && cur.t !== 'walk') { a.needsReplan = true; return; }
    replanOne(a);
  });
}
function replanOne(a) {
  a.needsReplan = false;
  if (a.targetUid) {
    const p = placementByUid(a.targetUid);
    if (!p || !layoutStats.perPlacement.get(p.uid).reachable) { decideNext(a); return; }
    const tx = slotX(p, a.slot);
    const st = findPath(a.floor, a.x, p.floor, tx);
    if (st) { a.steps = st; a.goal = { floor: p.floor, x: tx }; } else decideNext(a);
  } else if (a.leaving) {
    leave(a);
  } else if (a.goal) {
    if (a.goal.floor !== a.floor || !findPath(a.floor, a.x, a.goal.floor, a.goal.x)) decideNext(a);
  }
}
function updateAgent(a, dt) {
  if (a.role === 'peddler' && a.stayLeft > 0) {
    a.stayLeft -= dt;
    if (a.stayLeft <= 0) { showBubble(a, '👋 다음에 또 오지!', 2.5); if (a.state === 'idle') a.idleTimer = 0; }
  }
  if (a.chatTimer > 0) { a.chatTimer -= dt; if (a.chatTimer <= 0) a.chatText = null; }
  if (a.state === 'use') { a.useTimer -= dt; if (a.useTimer <= 0) finishUse(a); return; }
  if (a.state === 'idle') { a.idleTimer -= dt; if (a.idleTimer <= 0) decideNext(a); return; }
  const s = a.steps[0];
  if (!s) { onArrive(a); return; }
  if (s.t === 'walk') {
    a.y = floorToPxY(a.floor);
    const sp = 42 * dt, dx = s.x - a.x;
    if (Math.abs(dx) <= sp) { a.x = s.x; a.steps.shift(); if (a.needsReplan) replanOne(a); }
    else { a.x += Math.sign(dx) * sp; a.dir = Math.sign(dx); }
  } else if (s.t === 'vert') {
    const ty = floorToPxY(s.floor), sp = 36 * s.speed * dt, dy = ty - a.y;
    a.vertKind = s.kind;
    if (s.kind === 'stairs') {
      // 계단: 입구 → 출구를 비스듬히 걸어서 오르내림 (걷기 모습 유지)
      const dx = s.x - a.x, len = Math.hypot(dx, dy);
      if (Math.abs(dx) > 0.5) a.dir = Math.sign(dx);
      if (len <= sp) { a.x = s.x; a.y = ty; a.floor = s.floor; a.steps.shift(); a.vertKind = null; if (a.needsReplan) replanOne(a); }
      else { a.x += dx / len * sp; a.y += dy / len * sp; }
    } else if (Math.abs(dy) <= sp) { a.y = ty; a.floor = s.floor; a.steps.shift(); a.vertKind = null; if (a.needsReplan) replanOne(a); }
    else a.y += Math.sign(dy) * sp;
  } else if (s.t === 'tele') {
    a.teleT += dt;
    if (a.teleT < 0.35) a.alpha = 1 - a.teleT / 0.35;
    else if (!a.teled) {
      a.teled = true; a.floor = s.floor; a.x = s.x; a.y = floorToPxY(s.floor);
      spawnParticles(a.x, a.y - 8, 8, [PAL.magicHi, PAL.cream]);
    } else if (a.teleT < 0.7) a.alpha = (a.teleT - 0.35) / 0.35;
    else { a.alpha = 1; a.teleT = 0; a.teled = false; a.steps.shift(); if (a.needsReplan) replanOne(a); }
  }
}
function showBubble(a, text, t = 2.4) { a.chatText = text; a.chatTimer = t; }

/* 💾 머무는 손님·방문 용병·떠돌이 상인 저장 — 다시 불러오면 그 자리에서 하던 일을 이어 감
   (걷던 길·말풍선 같은 순간 상태는 빼고, 쓰던 시설 욕구는 다시 채우도록 앞에 넣어 둠) */
const SAVE_ROLES = ['guest', 'merc', 'peddler'];
const AGENT_SKIP = new Set(['id', 'steps', 'goal', 'targetUid', 'slot', 'state', 'useTimer', 'idleTimer', 'chatText', 'chatTimer', 'alpha', 'teleT', 'teled', 'vertKind', 'needsReplan', 'needIcon', 'y', 'remove', 'bob', 'curNeed', 'leaving']);
function serializeAgents() {
  return agents.filter(a => SAVE_ROLES.includes(a.role) && !a.leaving && !a.remove && a.x > 0).map(a => {
    const o = {};
    Object.keys(a).forEach(k => { if (!AGENT_SKIP.has(k) && typeof a[k] !== 'function') o[k] = a[k]; });
    if (a.targetUid && a.curNeed && a.curNeed !== 'lodge') o.needs = [a.curNeed, ...(a.needs || [])];
    return o;
  });
}
function restoreAgents(list) {
  if (!Array.isArray(list)) return 0;
  let n = 0;
  list.forEach(o => {
    if (!o || !SAVE_ROLES.includes(o.role)) return;
    if (o.role === 'peddler' && (peddlerAgent() || !(o.stayLeft > 0))) return;
    if (o.role === 'merc' && !o.merc) return;
    if (o.role === 'guest' && !GUEST_MAP[o.typeId]) return;
    const fl = state.open[o.floor] && nav.reachFloors.has(o.floor) ? o.floor : GROUND, op = state.open[fl];
    const x = clamp(o.x || 0, cellX(op.l) + 10, cellX(op.r + 1) - 10);
    agents.push(makeAgent(Object.assign({}, o, { floor: fl, x, y: floorToPxY(fl), needs: (o.needs || []).slice(), state: 'idle', idleTimer: rand(0.2, 1.5) })));
    n++;
  });
  return n;
}

function spawnGuest() {
  const sp = season().id;
  const pool = GUEST_TYPES.filter(isUnlocked);
  const wOf = g => g.weight * (g.id === 'rookie' && sp === 'spring' ? 1.6 : 1);
  let r = Math.random() * pool.reduce((s, g) => s + wOf(g), 0);
  let gt = pool[0];
  for (const g of pool) { r -= wOf(g); if (r <= 0) { gt = g; break; } }
  const keys = Object.keys(gt.needs), tot = keys.reduce((s, k) => s + gt.needs[k], 0);
  const needs = [];
  if (Math.random() < 0.5) needs.push('quest');
  // 한 번 방문에 채우려는 욕구 수 (guests.js satisfaction.minNeeds ~ maxNeeds)
  const nMin = SAT_CFG.minNeeds || 2, n = nMin + Math.floor(Math.random() * ((SAT_CFG.maxNeeds || 4) - nMin + 1));
  let guard = 0;
  while (needs.length < n && guard++ < 20) {
    let q = Math.random() * tot, k = keys[0];
    for (const kk of keys) { q -= gt.needs[kk]; if (q <= 0) { k = kk; break; } }
    if (needs[needs.length - 1] !== k) needs.push(k);
  }
  if (!state.guestVisits) state.guestVisits = {};
  const nVisit = state.guestVisits[gt.id] = (state.guestVisits[gt.id] || 0) + 1;
  if (!state.metGuests[gt.id]) { state.metGuests[gt.id] = true; checkNewUnlocks(`👤 ${gt.name} 첫 방문`); }
  else checkNewUnlocks(`👤 ${gt.name} ${nVisit}번째 방문`);
  const lk = pickGuestLook(gt);
  // 손님 유형 전용 도트(bases) · 옷 색(clothColors) · 머리 색(hairColors)이 있으면 그걸로
  const baseIds = (gt.bases || []).map(id => CB().bases.findIndex(b => b.id === id)).filter(i => i >= 0);
  const base = baseIds.length ? pick(baseIds) : null;
  // 이름 = 직업명 (예: 모험가(남) · 늑대 인간) — 사람 이름은 쓰지 않음
  const a = makeAgent({ role: 'guest', name: guestLabel(gt, base), visitNeeds: needs.slice(), typeId: gt.id, lookId: lk.id, sprite: lk.sprite, cloth: pick(gt.clothColors || GUEST_CLOTH), color: gt.color, hi: gt.hi, hair: pick(gt.hairColors || HAIR_COLORS), hat: lk.hat, pack: lk.pack, style: pick(lk.long ? [1, 3] : [0, 2]), base, needs, x: -14 });
  a.sat += arrivalSatBonus();   // 접객원 · 축제
  agents.push(a);
  decideNext(a);
  Ambience.guest();
}
// 용병 손님: 시설을 이용하며 돈을 쓰고, 머무는 동안 고용할 수 있음
const mercMaxVisiting = () => Math.floor(MERC_VISIT.maxVisiting + state.tierIdx * MERC_VISIT.maxPerTier);
const visitingMercs = () => agents.filter(a => a.role === 'merc' && a.merc);
function spawnMerc() {
  const m = genCandidate();
  const c = CLASS_MAP[m.cls];
  const needs = [];
  const n = MERC_VISIT.minNeeds + Math.floor(Math.random() * (MERC_VISIT.maxNeeds - MERC_VISIT.minNeeds + 1));
  const pool = ['train', 'train', 'drink', 'drink', 'shop', 'sleep', 'bath', 'quest'];
  while (needs.length < n) { const k = pick(pool); if (needs[needs.length - 1] !== k) needs.push(k); }
  const a = makeAgent({ role: 'merc', sat: SAT_CFG.start + arrivalSatBonus(), merc: m, sprite: c.sprite, cloth: m.cloth, hat: c.hat, color: c.color, hi: c.hi, hair: m.hair, style: m.style, weapon: m.weapon || c.weapon, needs, x: -14 });
  agents.push(a);
  decideNext(a);
  pushNews(`🗡️ ${c.icon} ${m.name} 용병(전투력 ${powerOf(m)})이 길드에 들렀습니다! 머무는 동안 고용할 수 있어요.`);
  SoundFX.arrive('merc');
  return a;
}
function hireMercAgent(agentId) {
  const a = agents.find(x => x.id === agentId && x.role === 'merc' && x.merc);
  if (!a) { showToast('이미 떠난 용병입니다'); return false; }
  const m = a.merc;
  if (regularExclCount() >= exclCapacity()) { SoundFX.error(); showToast('🛡️ 용병단 정원이 가득 찼어요'); return false; }
  if (state.gold < m.cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= m.cost;
  const e = { id: state.nextExclId++, name: m.name, cls: m.cls, atk: m.atk, def: m.def, hp: m.hp, luck: m.luck, hair: m.hair, style: m.style, cloth: m.cloth, weapon: m.weapon, injured: 0, away: false };
  e.name = `${m.name} ${e.id}호`;   // 같은 직업끼리 구분되게 번호
  state.exclusives.push(e);
  recordMercSatisfaction(a);   // 고용 순간의 만족도도 직업 해금에 반영
  a.role = 'excl'; a.exclId = e.id; a.merc = null; a.needs = []; a.leaving = false;
  if (a.state !== 'use') decideNext(a);
  SoundFX.fanfare();
  spawnParticles(a.x, a.y - 14, 16, [PAL.goldHi, PAL.cream, PAL.sapphireHi]);
  showToast(`🛡️ ${e.name} 고용 완료!`);
  pushNews(`🛡️ ${CLASS_MAP[e.cls].icon} ${e.name}이(가) 우리 길드 소속 용병으로 계약했습니다.`);
  tutorialEvent('hire');
  updateDockBadges(); saveGame();
  return true;
}
function spawnExclAgent(e) {
  const rc = state.placements.find(p => p.defId === 'guild_reception');
  const x = rc ? colToPxX(rc.col, 2) : cellX(state.open[GROUND].l) + 20;
  const floor = rc ? rc.floor : GROUND;
  let look;
  if (e.heroId) { const h = HERO_MAP[e.heroId]; look = { sprite: h.sprite, hat: h.hat, color: h.color, hi: h.hi, hair: h.hair, weapon: h.weapon, cape: h.cape, style: h.style ?? 1 }; }
  else { const c = CLASS_MAP[e.cls]; look = { sprite: c.sprite, hat: c.hat, cloth: e.cloth || null, color: c.color, hi: c.hi, hair: e.hair || PAL.walnut, weapon: e.weapon || c.weapon, style: e.style || 0 }; }
  const a = makeAgent(Object.assign({ role: 'excl', exclId: e.id, heroId: e.heroId || null, x, floor, y: floorToPxY(floor) }, look));
  if (!nav.reachFloors.has(floor)) { a.floor = GROUND; a.y = floorToPxY(GROUND); }
  agents.push(a);
  decideNext(a);
  return a;
}
function removeExclAgent(id) {
  const a = agents.find(x => x.role === 'excl' && x.exclId === id);
  if (a) agents.splice(agents.indexOf(a), 1);
}

/* 영웅 용병: 원하는 시설 조건을 갖추면 확률적으로 방문 (또는 초대장으로 초대)
   → 시설을 이용하며 만족도 상승 → 만족도 100이면 고용 협상 기회. 만족도는 유지되고 실패해도 다시 방문함 */
const heroState = id => state.heroes[id] || (state.heroes[id] = { sat: 0, joined: false, visiting: false, met: false, offer: false, cooldown: 0 });
const tagCount = tag => state.placements.filter(p => p.kind === 'facility' && !isTransit(p) && FAC_MAP[p.defId].tags.includes(tag)).length;
function heroReqStatus(h) {
  const facs = (h.req.facilities || []).map(r => ({ tag: r.tag, need: r.count, have: tagCount(r.tag) }));
  const rankOk = heroRankOk(h);
  return { rankOk, fameOk: state.fame >= h.req.fame, facs, ok: rankOk && state.fame >= h.req.fame && facs.every(f => f.have >= f.need) };
}
const heroReqMet = h => heroReqStatus(h).ok;
const heroInRun = h => (state.run || 1) >= minRunOf(h.id);   // 회차 전용 영웅
// 영웅마다 필요한 협회 등급 (소개·초대장도 이 등급 전에는 불가)
const heroRankOk = h => !h.req.rank || state.tierIdx >= tierIdxOf(h.req.rank);
const heroVisiting = () => agents.some(a => a.role === 'hero');
const heroHireChance = h => clamp(h.hireChance + state.tierIdx * 0.06 + gmBonus().heroHireBonus, 0.05, 0.95);
const heroHireCost = h => Math.round(h.hireCost * gmBonus().hireCostMult);
function heroGain(a, def, st) {
  const h = HERO_MAP[a.heroId], hs = state.heroes[a.heroId];
  if (!h || !hs || hs.joined) return;
  const liked = def.tags.some(t => h.likes.includes(t));
  const add = liked ? 12 + st.satisfactionAdd * 0.3 : 3;
  hs.sat = Math.min(100, hs.sat + add);
  addFloatingText(a.x, a.y - CHAR_H(),`${liked ? '💖' : '🙂'} +${Math.round(add)}`, PAL.rubyHi);
  if (hs.sat >= 100) heroOffer(a);
}
function heroOffer(a) {
  const h = HERO_MAP[a.heroId], hs = state.heroes[a.heroId];
  if (hs.offer || hs.joined) return;
  hs.offer = true;
  showBubble(a, '🤝 이 길드라면...!', 3.5);
  showEventBanner('🤝 영웅 고용 기회!', `${h.icon} ${h.name}`, '만족도 최대! 떠나기 전에 [🌟 영웅] 창이나 캐릭터를 눌러 고용을 제안하세요');
  pushNews(`🤝 ${h.name}님이 길드에 크게 만족했습니다! 머무는 동안 고용을 제안할 수 있어요.`);
  SoundFX.fanfare();
  // 협상할 시간을 주기 위해 체류 연장
  for (let i = 0; i < 3; i++) a.needs.push('tag:' + pick(h.likes));
  updateDockBadges();
}
function heroJoin(a) {
  const h = HERO_MAP[a.heroId], hs = state.heroes[a.heroId];
  hs.joined = true; hs.visiting = false; hs.offer = false;
  const e = { id: state.nextExclId++, name: h.name, cls: 'hero', heroId: h.id, atk: h.stats.atk, def: h.stats.def, hp: h.stats.hp, luck: h.stats.luck, injured: 0, away: false };
  state.exclusives.push(e);
  a.role = 'excl'; a.exclId = e.id; a.needs = []; a.leaving = false;
  if (a.state !== 'use') decideNext(a);
  showEventBanner('🌟 HERO JOINED!', `${h.icon} ${h.name} 합류!`, '영웅 용병이 길드 소속으로 계약했습니다!');
  pushNews(`🌟 전설의 영웅 ${h.name}님이 우리 길드의 소속 용병이 되었습니다!`);
  SoundFX.fanfare();
  spawnParticles(a.x, a.y - 10, 30, [PAL.goldHi, PAL.cream, PAL.magicHi]);
  updateDockBadges();
}
// 고용 협상: 골드는 성공했을 때만 지불. 실패하면 영웅은 떠나지만 만족도는 유지
function tryHireHero(heroId) {
  const h = HERO_MAP[heroId], hs = state.heroes[heroId];
  const a = agents.find(x => x.role === 'hero' && x.heroId === heroId);
  if (!h || !hs || !a || !hs.offer) { showToast('지금은 고용을 제안할 수 없어요'); return null; }
  const cost = heroHireCost(h);
  if (state.gold < cost) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return null; }
  if (Math.random() < heroHireChance(h)) {
    state.gold -= cost;
    heroJoin(a);
    saveGame();
    return true;
  }
  hs.offer = false;
  showBubble(a, '😔 아직은 때가 아닌 것 같군...', 3);
  showEventBanner('💬 협상 결렬', `${h.icon} ${h.name}`, '이번엔 거절당했어요. 만족도는 유지되니 다음 방문 때 다시 제안할 수 있습니다');
  pushNews(`💬 ${h.name}님과의 고용 협상이 결렬되었습니다. 다음 방문을 기약합니다.`);
  SoundFX.error();
  leave(a);
  saveGame();
  return false;
}
function spawnHeroAgent(h) {
  const hs = heroState(h.id);
  hs.visiting = true;
  if (!hs.met) { hs.met = true; showEventBanner('🌟 HERO VISIT', `${h.icon} ${h.name} 방문!`, h.desc); }
  pushNews(`🌟 영웅 용병 ${h.name}님이 길드를 둘러보러 왔습니다! (만족도 ${Math.round(hs.sat)}/100)`);
  const needs = [];
  for (let i = 0; i < 5; i++) needs.push('tag:' + pick(h.likes));
  needs.push('any');
  const a = makeAgent({ role: 'hero', heroId: h.id, sprite: h.sprite, hat: h.hat, color: h.color, hi: h.hi, hair: h.hair, weapon: h.weapon, cape: h.cape, style: h.style ?? 1, needs, sat: 80, x: -14 });
  agents.push(a);
  decideNext(a);
  if (hs.sat >= 100) setTimeout(() => { if (agents.includes(a) && a.role === 'hero') heroOffer(a); }, 1500);
  updateDockBadges();
  SoundFX.arrive('hero');
  return a;
}
function trySpawnHero() {
  if (heroVisiting()) return;
  const cands = HEROES_DATA.filter(h => {
    const hs = heroState(h.id);
    return !hs.joined && !hs.visiting && hs.cooldown <= 0 && heroReqMet(h) && heroInRun(h);
  });
  if (!cands.length || Math.random() > HERO_CFG.visitChance) return;
  spawnHeroAgent(pick(cands));
}
function inviteHero(heroId) {
  const h = HERO_MAP[heroId], hs = heroState(heroId);
  if (!h || hs.joined || hs.visiting) return false;
  if (!heroInRun(h)) { showToast(`🔁 ${minRunOf(h.id)}회차부터 만날 수 있는 영웅이에요`); return false; }
  if (!heroRankOk(h)) { showToast(`🎖️ 협회 ${h.req.rank}등급이 되어야 초대할 수 있어요`); return false; }
  if (state.inviteTickets <= 0) { showToast('🎟️ 초대장이 없어요'); return false; }
  if (heroVisiting()) { showToast('이미 다른 영웅이 방문 중이에요'); return false; }
  state.inviteTickets--;
  hs.cooldown = 0;
  spawnHeroAgent(h);
  SoundFX.fanfare();
  saveGame();
  return true;
}
function grantInvite(reason) {
  state.inviteTickets++;
  showEventBanner('🎟️ 영웅 초대장 획득!', reason, '[🌟 영웅] 창에서 원하는 영웅을 바로 초대할 수 있어요');
  pushNews(`🎟️ ${reason} — 영웅 초대장을 1장 얻었습니다! (보유 ${state.inviteTickets}장)`);
}

/* 용병 생성 (공격력·방어력·체력·운) */
function genCandidate() {
  // 해금된 직업 중에서만 (data/classes.js 의 unlock)
  const pool = EXCL_CLASSES.filter(isUnlocked), c = pick(pool.length ? pool : EXCL_CLASSES.slice(0, 1));
  const lvl = 1 + state.tierIdx * 0.35;
  const b = c.bias;
  const atk = Math.round(rand(8, 13) * b.atk * lvl), def = Math.round(rand(6, 10) * b.def * lvl), hp = Math.round(rand(40, 58) * b.hp * lvl);
  const luck = Math.round(rand(3, 9) * (b.luck || 1) * (1 + state.tierIdx * 0.15));
  const e = { id: 0, name: '', cls: c.id, atk, def, hp, luck, hair: pick(HAIR_COLORS), cloth: pick(MERC_CLOTH), style: Math.floor(Math.random() * 4), injured: 0, away: false };
  if (c.altWeapon && Math.random() < (c.altWeaponChance || 0)) e.weapon = c.altWeapon;   // 🪓 전사 30%는 도끼
  // 이름 = 직업명 + 도트 성별 (예: 전사(남)) — 도트는 머리·옷 조합으로 정해지므로 같은 계산으로 미리 구함
  e.name = mercLabel(c.id, baseIdxOf(lookOpts({ role: 'merc', cloth: e.cloth, color: c.color, hi: c.hi, hair: e.hair, style: e.style, hat: c.hat, weapon: e.weapon || c.weapon, sprite: c.sprite })));
  e.cost = Math.round((150 + powerOf(e) * 3) * gmBonus().hireCostMult);
  return e;
}

/* 토벌 — 실제 전투는 js/battle.js (지역 × 잡몹·중간 보스·보스 자동 전투). 여기는 파티 전투력 표시·행운 확률만 */
const partyPower = members => Math.round(members.reduce((s, e) => s + powerOf(e), 0) * gmBonus().partyPowerMult * staffEffect('powerMult'));
const luckyChance = members => clamp(members.reduce((s, e) => s + (e.luck || 0), 0) * 0.012, 0, 0.6);
const expAvailable = ex => regionAvailable(ex);

/* 해금 알림 — 등급·토벌·손님·상인 등 어떤 이유든 새로 지을 수 있게 된 시설/장식을 알려줌 */
const unlockables = () => [...FACILITIES_DATA.facilities, ...DECORATIONS_DATA.decorations];
// 새 손님 유형 해금 알림 (첫 확인 때는 기록만)
// 반환값: 새로 찾아오기 시작한 손님 이름 목록 (배너는 checkNewUnlocks 가 시설과 합쳐서 띄움)
function checkNewGuests(reason) {
  const now = GUEST_TYPES.filter(isUnlocked).map(g => g.id);
  if (!Array.isArray(state.seenGuests)) { state.seenGuests = now; return []; }
  const fresh = now.filter(id => !state.seenGuests.includes(id));
  if (!fresh.length) return [];
  state.seenGuests = now;
  const names = fresh.map(id => GUEST_MAP[id].icon + ' ' + GUEST_MAP[id].name);
  pushNews(`👥 새로운 손님이 찾아오기 시작했어요: ${names.join(', ')}${reason ? ` (${reason})` : ''}`);
  SoundFX.fanfare();
  return fresh.map(id => ({ kind: 'guest', it: GUEST_MAP[id] }));
}
// 새 용병 직업 해금 (반환: 이름 목록)
function checkNewClasses(reason) {
  const now = EXCL_CLASSES.filter(isUnlocked).map(c => c.id);
  if (!Array.isArray(state.seenClasses)) { state.seenClasses = now; return []; }
  const fresh = now.filter(id => !state.seenClasses.includes(id));
  if (!fresh.length) return [];
  state.seenClasses = now;
  const names = fresh.map(id => CLASS_MAP[id].icon + ' ' + CLASS_MAP[id].name + ' 용병');
  pushNews(`🗡️ 새로운 용병이 찾아오기 시작했어요: ${names.join(', ')}${reason ? ` (${reason})` : ''}`);
  SoundFX.fanfare();
  return fresh.map(id => ({ kind: 'class', it: CLASS_MAP[id] }));
}
// 새 시설·장식·손님·용병 직업이 열리면 → 게임을 잠깐 멈추고 해금 팝업 (확인을 누르면 다시 진행)
function checkNewUnlocks(reason) {
  const people = [...checkNewGuests(reason), ...checkNewClasses(reason)];
  const now = unlockables().filter(isUnlocked).map(it => it.id);
  let fresh = [];
  if (!Array.isArray(state.seenUnlocks)) state.seenUnlocks = now;
  else {
    const seen = new Set(state.seenUnlocks);
    fresh = now.filter(id => !seen.has(id));
    if (fresh.length) state.seenUnlocks = now;
  }
  const builds = fresh.map(id => (FAC_MAP[id] ? { kind: 'facility', it: FAC_MAP[id] } : { kind: 'decoration', it: DEC_MAP[id] }));
  if (builds.length) pushNews(`🔓 새로 지을 수 있게 됐어요: ${builds.map(b => b.it.icon + ' ' + b.it.name).join(', ')}${reason ? ` (${reason})` : ''}`);
  const all = [...builds, ...people];
  if (all.length) showUnlockPopup(all, reason);
  return fresh;
}
let unlockCheckT = 0;

/* 떠돌이 상인 — 가끔 찾아와 'merchant' 해금 시설을 판매 */
const PEDDLER = GAME_DATA.guests.peddler || { name: '떠돌이 상인', firstDay: 3, minGapDays: 3, chancePerDay: 0.3, staySec: 120, offerCount: 3 };
// 길드 등급에 맞는 설계도만 (unlock.rank 이하) · 레시피는 콤보 등급이 지금 등급 + recipeRankAhead 이하인 것만
const peddlerStock = () => FACILITIES_DATA.facilities.filter(f => f.unlock && f.unlock.type === 'merchant' && !state.bought[f.id] && state.tierIdx >= tierIdxOf(f.unlock.rank || 'F'));
const peddlerRecipes = () => recipeCands().filter(cb => comboRankIdx(cb) <= state.tierIdx + (PEDDLER.recipeRankAhead ?? 0));
const peddlerAgent = () => agents.find(a => a.role === 'peddler');
function spawnPeddler() {
  if (peddlerAgent()) return null;
  const stock = peddlerStock().sort(() => Math.random() - 0.5).slice(0, PEDDLER.offerCount || 3).map(f => f.id);
  // 콤보 레시피도 몇 장 가져옴 (아직 모르는 콤보 중에서)
  // 높은 등급 레시피를 먼저 (지금 등급에서 새로 열린 것 위주)
  const recipes = peddlerRecipes().sort((a, b) => comboRankIdx(b) - comboRankIdx(a) || Math.random() - 0.5).slice(0, PEDDLER.recipeCount ?? 2).map(cb => cb.id);
  if (!stock.length && !recipes.length) return null;
  const a = makeAgent({ role: 'peddler', sprite: PEDDLER.sprite, color: PEDDLER.color, hi: PEDDLER.hi, hair: PEDDLER.hair, hat: PEDDLER.hat, pack: PEDDLER.pack, style: 2, stock, recipes, stayLeft: PEDDLER.staySec, needs: [], x: -14 });
  agents.push(a);
  decideNext(a);
  state.peddlerDay = Math.floor(state.time);
  showEventBanner('🧳 떠돌이 상인 방문!', PEDDLER.name, '희귀한 시설 설계도와 📜콤보 레시피를 팔아요 — 왼쪽 [🧳 상인] 탭을 눌러 보세요');
  pushNews(`🧳 ${PEDDLER.name}이(가) 1층에 좌판을 폈습니다! 시설 설계도와 콤보 레시피를 살 수 있어요.`);
  SoundFX.arrive('peddler');
  return a;
}
function buyFromPeddler(id) {
  const a = peddlerAgent(), f = FAC_MAP[id];
  if (!a || !f || !a.stock.includes(id) || state.bought[id]) { showToast('지금은 살 수 없어요'); return false; }
  const price = f.unlock.price || 0;
  if (state.gold < price) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= price; state.bought[id] = true;
  a.stock = a.stock.filter(x => x !== id);
  showBubble(a, '🤝 좋은 거래였어!', 2.5);
  SoundFX.coin();
  checkNewUnlocks(`🧳 ${PEDDLER.name}에게서 구매`);
  saveGame();
  return true;
}
function buyRecipeFromPeddler(id) {
  const a = peddlerAgent(), cb = COMBO_MAP[id];
  if (!a || !cb || !(a.recipes || []).includes(id)) { showToast('지금은 살 수 없어요'); return false; }
  const price = recipePrice(cb);
  if (state.gold < price) { SoundFX.error(); showToast('🪙 골드가 부족합니다'); return false; }
  state.gold -= price;
  a.recipes = a.recipes.filter(x => x !== id);
  learnRecipe(id);
  showBubble(a, '📜 비밀 조합이라네!', 2.5);
  showToast(`📜 콤보 레시피 「${cb.name}」 입수 — 🔗 콤보 도감에서 확인`);
  pushNews(`📜 ${PEDDLER.name}에게서 콤보 레시피 「${cb.name}」를 샀습니다.`);
  saveGame();
  return true;
}

/* 하루 경과 */
function onNewDay(day) {
  if (day >= (PEDDLER.firstDay || 3) && day - (state.peddlerDay || 0) >= (PEDDLER.minGapDays || 3) && Math.random() < (PEDDLER.chancePerDay || 0.3)) spawnPeddler();
  let upkeep = 0;
  state.placements.forEach(p => { if (p.kind === 'facility') upkeep += levelOf(p).upkeep; });
  upkeep = Math.round(upkeep * staffEffect('upkeepMult'));   // 청소부
  state.gold -= upkeep;
  manageNewDay();   // 직원 급여 · 축제 종료
  if (upkeep > 0) {
    const rc = state.placements.find(p => p.defId === 'guild_reception');
    if (rc) addFloatingText(colToPxX(rc.col, 2), floorTop(rc.floor) + 6, `유지비 -${upkeep}G`, PAL.rubyHi);
  }
  if (state.gold < 0) pushNews('⚠️ 길드 금고가 적자입니다! 수익 시설을 늘리거나 유지비가 큰 시설을 정리하세요.');
  refreshRivals(day);   // 라이벌 길드 점수 (core.js · data/rivals.js)
  state.exclusives.forEach(e => { if (e.injured > 0) e.injured--; });
  Object.values(state.heroes).forEach(hs => { if (hs.cooldown > 0) hs.cooldown--; });
  trySpawnHero();
  // 이벤트: 협회에서 영웅 초대장이 도착 (이미 다 합류했으면 생략)
  if (day > 3 && Math.random() < HERO_CFG.inviteEventChance && HEROES_DATA.some(h => !heroState(h.id).joined)) grantInvite('협회 연회 초청장 도착');
  const prevSeason = CONFIG_DATA.time.seasons.find(s => s.months.includes(Math.floor(((day - 1) % 360) / 30) + 1));
  const s = season();
  if (prevSeason && prevSeason.id !== s.id) {
    showEventBanner(`${s.icon} 계절 변화`, `${s.name}이 찾아왔습니다`, s.charmNote);
    pushNews(`${s.icon} ${s.name} 시즌 — ${s.charmNote}`);
  }
  if (day > 0 && day % EVAL_CFG().everyDays === 0) quarterEvaluation(day);
  saveGame();
}
function checkPromotion() {
  const next = CONFIG_DATA.ranks[state.tierIdx + 1];
  if (next && guildScore() >= next.minScore) {
    state.tierIdx++;
    showEventBanner('🎖️ 등급 승급!', `협회 ${next.tier}등급 길드 인가`, `용병단 정원 ${exclCapacity()}명 • 더 강한 용병이 찾아옵니다`);
    pushNews(`🎖️ 가랜드 성 길드 관리 협회가 ${state.guildName}을(를) ${next.tier}등급으로 승급했습니다!`);
    SoundFX.fanfare();
    saveGame();
  }
  checkRunGoals();   // 회차 클리어 · 진 엔딩 (manage.js)
}
/* 📜 분기 평가 (data/config.js evaluation — 90일마다, 1년 4번)
   1분기 🛏️휴식 · 2분기 🛍️쇼핑 · 3분기 ⚔️전투 부문 시상식 (라이벌 길드와 그 길드 스탯 비교, 1~3위 상금·명성)
   4분기 📜 종합 평가 (협회 순위 장려금 · 명성 · 상위 5위 영웅 초대장, 협회 1위면 🏆 종합 대상)
   라이벌 스탯 = (라이벌 점수)^0.4 × rivalStatK × 길드마다 정해진 성향(0.6~1.5) */
const EVAL_CFG = () => Object.assign({ everyDays: 90, prizeMult: 2, rankBonusPerPlace: 60, rivalStatK: 0.75, awards: [{ gold: 1, fame: 15 }, { gold: 0.5, fame: 8 }, { gold: 0.2, fame: 4 }], grandGold: 2, grandFame: 40 }, CONFIG_DATA.evaluation || {});
const EVAL_ORDER = ['rest', 'shop', 'combat', 'total'];   // 1~4분기에 하는 평가
function rivalBias(name, k) { let h = 7; for (const ch of name + '/' + k) h = (h * 31 + ch.charCodeAt(0)) | 0; return 0.6 + ((h >>> 0) % 1000) / 1000 * 0.9; }
const rivalStat = (r, k) => (r.stats && r.stats[k] != null ? r.stats[k] : Math.round(Math.pow(Math.max(0, r.score), 0.4) * EVAL_CFG().rivalStatK * rivalBias(r.name, k)));
function awardStandings(k) {
  const list = state.rivals.map(r => ({ name: rivalLabel(r), v: rivalStat(r, k), me: false }));
  list.push({ name: state.guildName, v: Math.round((layoutStats.guild || {})[k] || 0), me: true });
  return list.sort((a, b) => b.v - a.v || (a.me ? -1 : b.me ? 1 : 0));   // 동점이면 우리 길드가 앞
}
const evalDaysLeft = day => { const n = EVAL_CFG().everyDays; return n - (day % n); };
// 평가 날(day)이 몇 분기인지 (1~4)
const quarterOfDay = day => Math.min(4, Math.max(1, Math.round((((day - 1) % 360) + 1) / EVAL_CFG().everyDays)));
// 다음 평가 이름 (HUD · 랭킹 창)
function nextEvalInfo(day) {
  const left = evalDaysLeft(day), q = quarterOfDay(day + left), k = EVAL_ORDER[q - 1];
  const st = GUILD_STATS.find(s => s[0] === k);
  return { left, q, k, label: st ? `${st[1]}${st[2]} 시상식` : '📜 종합 평가', short: st ? `${st[1]} 시상식` : '📜 종합 평가' };
}
function quarterEvaluation(day) {
  const C = EVAL_CFG();
  const d = day || Math.floor(state.time), quarter = quarterOfDay(d), kind = EVAL_ORDER[quarter - 1];
  const pos = myPosition();
  const tier = CONFIG_DATA.ranks[state.tierIdx];
  const earned = state.halfYearGold;   // 저장 호환을 위해 이름은 그대로 — 지난 평가 이후 매출
  state.halfYearGold = 0;
  const res = { year: Math.floor((d - 1) / 360) + 1, quarter, kind, tier: tier.tier, pos, earned, prize: 0, fameGain: 0, awards: [], grand: null, ticket: false, gold: 0, fame: 0 };
  // 부문 시상식: 1~3분기 휴식·쇼핑·전투, 4분기는 📜 종합 평가만 (🎭 유희는 시상 없음)
  if (kind !== 'total') {
  const [k, ic, n] = GUILD_STATS.find(s => s[0] === kind);
  const list = awardStandings(k), place = list.findIndex(x => x.me) + 1, rw = C.awards[place - 1];
  res.awards = [{ k, ic, n, top: list.slice(0, 3), place, v: list[place - 1].v, gold: rw ? Math.round(tier.prize * rw.gold) : 0, fame: rw ? rw.fame : 0 }];
  // 🏆 부문 1위 → 그 부문 고급 시설 해금 (facilities.js unlock.type 'award')
  if (place === 1) {
    if (!state.awardWins) state.awardWins = {};
    const first = !state.awardWins[k];
    state.awardWins[k] = (state.awardWins[k] || 0) + 1;
    const prem = FACILITIES_DATA.facilities.filter(f => f.unlock && f.unlock.type === 'award' && f.unlock.stat === k);
    if (first && prem.length) res.awards[0].unlock = prem.map(f => f.icon + ' ' + f.name);
  }
  }
  if (kind === 'total') {
    // 4분기 종합 평가
    res.prize = Math.round((tier.prize + Math.max(0, 11 - pos) * C.rankBonusPerPlace) * C.prizeMult);
    res.fameGain = Math.round(Math.max(5, 30 - pos * 2) * C.prizeMult);
    res.grand = pos === 1 ? { gold: Math.round(tier.prize * C.grandGold), fame: C.grandFame } : null;
    if (res.grand) state.grandWins = (state.grandWins || 0) + 1;   // 🎖️ 회차 결산 훈장
    res.ticket = pos <= 5;
    res.top = rankingList().slice(0, 3);
  }
  res.gold = res.prize + res.awards.reduce((s, a) => s + a.gold, 0) + (res.grand ? res.grand.gold : 0);
  res.fame = res.fameGain + res.awards.reduce((s, a) => s + a.fame, 0) + (res.grand ? res.grand.fame : 0);
  state.gold += res.gold; state.totalGold += res.gold; state.fame += res.fame;
  if (res.ticket) state.inviteTickets++;
  const a = res.awards[0];
  // 협회 순위는 평소에 공개하지 않고, 시상식 때 발표된 결과만 남겨 둠 (🏆 랭킹 창에서 다시 보기)
  state.lastEval = kind === 'total'
    ? { title: `${res.year}년 📜 종합 평가`, day: d, unit: '점', list: rankingList().map(r => ({ name: r.name, v: r.score, me: r.me })) }
    : { title: `${res.year}년 ${quarter}분기 ${res.awards[0].ic}${res.awards[0].n} 시상식`, day: d, unit: res.awards[0].n, list: awardStandings(res.awards[0].k).map(r => ({ name: r.name, v: r.v, me: r.me })) };
  if (a) pushNews(`🏆 ${res.year}년 ${quarter}분기 ${a.ic}${a.n} 시상식: 우리 길드 ${a.place}위${a.gold ? ` (+${fmt(a.gold)}G)` : ''}`);
  if (kind === 'total') pushNews(`📜 ${res.year}년 종합 평가: 협회 ${pos}위${res.grand ? ' • 🏆 종합 대상' : ''} (+${fmt(res.gold)}G)`);
  if (a && a.unlock) { pushNews(`🏆 ${a.n} 부문 1위 기념! 고급 시설 설계도를 받았습니다: ${a.unlock.join(', ')}`); checkNewUnlocks(`🏆 ${a.n} 부문 시상식 1위`); }
  if (window.BALANCE_SIM) return res;
  showAwardCeremony(res);   // js/ui.js — 시상식 컷인 → 결과표
  return res;
}

/* 사교 이벤트 (원본 로직 계승) */
let tavernChatTimer = 5.0;
function updateSocial(dt) {
  tavernChatTimer -= dt;
  if (tavernChatTimer > 0) return;
  tavernChatTimer = 5.0;
  const sz = season();
  state.placements.filter(p => p.kind === 'facility' && FAC_MAP[p.defId].interaction && FAC_MAP[p.defId].interaction.social).forEach(room => {
    const inside = agents.filter(a => a.targetUid === room.uid && a.state === 'use');
    if (inside.length < 2) return;
    const guestsIn = inside.filter(a => a.role !== 'excl');
    const speaker = pick(inside);
    const pool = SOCIAL_CHATS[room.defId] || TAVERN_CHAT;
    showBubble(speaker, pick(pool), 2.6);
    if (!guestsIn.length) return;
    const baseTip = { royal_lounge: 48, casino: 35, arena: 32, bard_stage: 26, restaurant: 22, grand_hall: 30 }[room.defId] || 18;
    const tip = Math.round((baseTip + room.level * 12) * (sz.id === 'summer' ? 1.15 : 1.0) * gmBonus().incomeMult * ECON.tipMult);
    state.gold += tip; state.halfYearGold += tip; state.totalGold += tip;
    room.totalEarned = (room.totalEarned || 0) + tip;
    const tag = { royal_lounge: '👑VIP팁', arena: '⚔️관중', billiards: '🎱내기', casino: '🎲베팅', bard_stage: '🎵앵콜' }[room.defId] || '🍻팁';
    if (['arena', 'bard_stage', 'royal_lounge'].includes(room.defId)) spawnParticles(speaker.x, speaker.y - 14, 10, [PAL.goldHi, PAL.rubyHi, PAL.cream]);
    addFloatingText(speaker.x, speaker.y - 30, `${tag} +${tip}G`, PAL.emeraldHi);
  });
}

/* 파티클 & 떠오르는 텍스트 */
const particles = [], floats = [];
function spawnParticles(x, y, n, cols) {
  for (let i = 0; i < n; i++) particles.push({ x, y, vx: rand(-40, 40), vy: rand(-70, -20), life: rand(0.6, 1.1), c: pick(cols) });
}
function addFloatingText(x, y, text, color) {
  if (floats.length > 60) floats.shift();
  floats.push({ x, y, text, color, life: 1.5 });
}

/* 메인 업데이트 */
let speed = 1, spawnTimer = 2, mercTimer = MERC_VISIT.firstSpawnSec;
function update(rdt) {
  // 팝업(창·메뉴·새 의뢰)이 떠 있으면 게임 시간 멈춤 — 토벌 재정비 시간만 계속 흐름
  const paused = typeof popupPaused === 'function' && popupPaused();
  const dt = paused ? 0 : rdt * speed;
  if (paused && speed > 0 && state.expRest > 0) state.expRest = Math.max(0, state.expRest - rdt * speed);
  state.playSec = (state.playSec || 0) + rdt;   // 실제 플레이 시간 (엔딩 화면 표시용)
  animTime += dt;
  particles.forEach(p => { p.x += p.vx * rdt; p.y += p.vy * rdt; p.vy += 140 * rdt; p.life -= rdt; });
  for (let i = particles.length - 1; i >= 0; i--) if (particles[i].life <= 0) particles.splice(i, 1);
  floats.forEach(f => { f.y -= 14 * rdt; f.life -= rdt; });
  for (let i = floats.length - 1; i >= 0; i--) if (floats[i].life <= 0) floats.splice(i, 1);
  if (dt <= 0) return;

  state.time += dt / CONFIG_DATA.time.realSecondsPerGameDay;
  const d = Math.floor(state.time);
  if (d > state.lastDay) { for (let k = state.lastDay + 1; k <= d; k++) onNewDay(k); state.lastDay = d; }
  if ((unlockCheckT -= rdt) <= 0) { unlockCheckT = 1; checkNewUnlocks(); checkQuests(); }

  const guests = agents.filter(a => a.role === 'guest').length;
  const facCount = state.placements.filter(p => p.kind === 'facility' && !isTransit(p)).length;
  // 손님 도착 속도·최대 인원은 data/config.js 의 guestFlow 로 조절
  const GF = CONFIG_DATA.guestFlow || { baseSec: 14, minSec: 2.4, charmPerStep: 450, tierBonus: 0.06, maxBase: 4, maxPerFacility: 2, maxCap: 40 };
  const maxGuests = Math.min(GF.maxCap, GF.maxBase + facCount * GF.maxPerFacility) + guestCapAdd();   // 홍보 담당 · 축제는 상한도 늘림
  spawnTimer -= dt;
  if (spawnTimer <= 0) {
    const hour = (state.time % 1) * 24;
    const nightMult = hour < 6 ? 0.45 : hour > 22 ? 0.7 : 1;
    spawnTimer = Math.max(GF.minSec, GF.baseSec / (1 + layoutStats.totalCharm / GF.charmPerStep) / season().guestRateMult / (1 + state.tierIdx * GF.tierBonus) / nightMult / spawnRateMult()) * rand(0.7, 1.3);
    if (guests < maxGuests) spawnGuest();
  }
  mercTimer -= dt;
  if (mercTimer <= 0) {
    mercTimer = MERC_VISIT.spawnSec / gmBonus().mercSpawnMult * rand(0.7, 1.3);
    if (visitingMercs().length < mercMaxVisiting()) spawnMerc();
  }
  agents.slice().forEach(a => { updateAgent(a, dt); if (a.remove) despawn(a); });
  updateSocial(dt);
  if (state.expRest > 0) state.expRest = Math.max(0, state.expRest - dt);   // 토벌 후 재정비 시간
}
