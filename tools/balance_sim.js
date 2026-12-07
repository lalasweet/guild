// balance_sim.js — 밸런스 시뮬레이터 (개발용, 게임에는 포함되지 않음)
// 쓰는 법: 로컬 서버(tools/serve.ps1)로 게임을 연 뒤 브라우저 콘솔에서
//   await import('/tools/balance_sim.js');  →  const r = await BalanceSim.run({ minutes: 180 });  console.table(r.rows)
// '보통 플레이어'를 흉내 내는 자동 플레이어로 실제 게임 루프(update)를 빠르게 돌려
// 실제 플레이 시간(분)마다 해금률 · 골드 · 등급 · 만족 손님 수를 기록합니다.
// ⚠️ 이 탭의 세이브는 건드리지 않도록 저장을 막습니다 (새로고침하면 원래대로).

const BalanceSim = (() => {
  const REAL_SEC_PER_DAY = () => CONFIG_DATA.time.realSecondsPerGameDay;
  const realMinutes = () => state.time * REAL_SEC_PER_DAY() / 60;
  const unlockables = () => [
    ...FACILITIES_DATA.facilities.filter(f => (f.unlock || {}).type !== 'default'),
    ...DECORATIONS_DATA.decorations.filter(d => (d.unlock || {}).type !== 'default'),
    ...GUEST_TYPES.filter(g => (g.unlock || {}).type !== 'default')
  ];
  const pct = list => Math.round(list.filter(isUnlocked).length / Math.max(1, list.length) * 100);

  // ── 자동 플레이어 ──
  const STAIR_COL = () => G.initialColLeft;
  function connectFloors() {
    for (let f = 0; f < FLOORS; f++) {
      if (!state.open[f] || nav.reachFloors.has(f)) continue;
      // 지하층은 그 층에, 지상층은 바로 아래층에 계단 (계단은 '바로 위층'과 연결)
      const at = f > GROUND ? f : f + 1, col = STAIR_COL();
      if (state.gold >= FAC_MAP.wooden_stairs.buildCost && canPlace(1, at, col, null, 'wooden_stairs')) placeItem('facility', 'wooden_stairs', at, col);
    }
  }
  function freeSpot(kind, id) {
    const w = kind === 'facility' ? FAC_MAP[id].width : 1, pref = kind === 'facility' ? FAC_MAP[id].preferredZones : [];
    let best = null;
    for (let f = 0; f < FLOORS; f++) {
      const o = state.open[f];
      if (!o || !nav.reachFloors.has(f)) continue;
      for (let c = o.l; c + w - 1 <= o.r; c++) {
        if (!canPlace(w, f, c, null, kind === 'facility' ? id : null)) continue;
        const sc = (pref.includes(zoneOfFloor(f).id) ? 10 : 0) - Math.abs(f - GROUND);
        if (!best || sc > best.sc) best = { f, c, sc };
      }
    }
    return best;
  }
  function expand() {
    // 가장 싼 공사부터: 좌우 확장 · 새 층(위/아래)
    const opts = [];
    for (let f = 0; f < FLOORS; f++) for (let c = 0; c < COLS; c++) { const di = digInfo(f, c); if (di) opts.push(di); }
    opts.sort((a, b) => a.cost - b.cost);
    // 🏗️ 증축 권리가 필요하면 (권리값 + 공사비)를 함께 따져서 권리부터 삼
    const total = d => d.cost + (d.needRight && typeof rightCost === 'function' ? (rightCost(d.needRight) ?? Infinity) : 0);
    opts.sort((a, b) => total(a) - total(b));
    const di = opts[0];
    if (di && state.gold >= total(di) + 300) {
      if (di.needRight) { if (!buyRight(di.needRight)) return false; spent.rights += 1; }
      const d2 = digInfo(di.floor, di.l);
      if (d2 && !d2.needRight) { doDig(d2); return true; }
    }
    return false;
  }
  const builtCount = id => state.placements.filter(p => p.defId === id).length;
  function build() {
    const cands = [
      ...FACILITIES_DATA.facilities.filter(f => f.category !== 'transit' && isUnlocked(f)).map(f => ['facility', f]),
      ...DECORATIONS_DATA.decorations.filter(isUnlocked).map(d => ['decoration', d])
    ].filter(([k, it]) => !(it.unique && builtCount(it.id)))
     // 아직 안 지은 종류 먼저, 그다음 수익 시설 2개째까지
     .map(([k, it]) => [k, it, builtCount(it.id)])
     .filter(([k, it, n]) => n === 0 || (k === 'facility' && it.interaction && n < 2 && state.gold > it.buildCost * 3))
     .sort((a, b) => a[2] - b[2] || a[1].buildCost - b[1].buildCost);
    for (const [kind, it] of cands) {
      if (state.gold < it.buildCost + 150) continue;
      const s = freeSpot(kind, it.id);
      if (s) { placeItem(kind, it.id, s.f, s.c); return true; }
      return expand();   // 지을 자리가 없으면 넓히기
    }
    return false;
  }
  function upgradeSome() {
    const ps = state.placements.filter(p => p.kind === 'facility' && !isTransit(p) && FAC_MAP[p.defId].levels[p.level] && !(typeof upgradeLockReason === 'function' && upgradeLockReason(p)));
    ps.sort((a, b) => levelOf(b).income - levelOf(a).income);
    for (const p of ps) { const nx = FAC_MAP[p.defId].levels[p.level]; if (state.gold > nx.upgradeCost * 2 + 1500) { upgrade(p.uid); return true; } }
    return false;
  }
  function mercsAndExpeditions() {
    visitingMercs().forEach(a => { if (regularExclCount() < exclCapacity() && a.merc.cost < state.gold * 0.35) hireMercAgent(a.id); });
    if (state.expRest > 0) return;
    const ready = state.exclusives.filter(e => !e.away && !(e.injured > 0)).sort((a, b) => powerOf(b) - powerOf(a));
    if (!ready.length) return;
    // 열린 단계 중 예상 승률 55% 이상: 아직 못 깬 단계를 먼저, 없으면 가장 깊은 단계를 다시 (지역마다 최대 인원만큼 센 순으로)
    const team = s => ready.slice(0, typeof partyMaxOf === 'function' ? partyMaxOf(STAGE_REGION[s.id]) : 3);
    const ok = Object.values(STAGE_MAP).filter(stageAvailable).filter(s => estimateWin(team(s), s.enemies, 16) >= 0.55);
    const st = ok.filter(s => !state.cleared[s.id]).pop() || ok.pop();
    if (st) startBattle(st.id, team(st).map(e => e.id));
  }
  function buyPeddler() {
    const a = peddlerAgent(); if (!a || !a.stock) return;
    a.stock.slice().forEach(id => { const f = FAC_MAP[id]; if (f && state.gold > (f.unlock.price || 0) * 1.5 + 500) buyFromPeddler(id); });
    (a.recipes || []).slice().forEach(id => { const cb = COMBO_MAP[id]; if (cb && state.gold > recipePrice(cb) * 3 + 1000) buyRecipeFromPeddler(id); });
  }
  // 후반 시스템: 여유 돈이 있으면 직원 고용·승급, 축제 개최
  function lateGame() {
    if (typeof MANAGE === 'undefined' || state.tierIdx < tierIdxOf(MANAGE.unlockRank)) return false;
    for (const id of ['accountant', 'host', 'promoter', 'janitor', 'captain', 'trainer']) {
      const s = STAFF_MAP[id], nx = s && s.levels[staffLv(id)];
      if (nx && state.tierIdx >= tierIdxOf(s.rank) && state.gold > nx.cost * 1.5 + 2000) { hireStaff(id); return true; }
    }
    if (state.tierIdx >= tierIdxOf(FEST.rank) && !festivalActive() && !festivalReadyIn() && state.gold > festivalCost() * 2) { startFestival(); return true; }
    // 🏠 영웅 숙소 · ⚒️ 장비: 가장 싼 것부터 (여유 돈이 있을 때)
    if (typeof upgradeHeroRoom === 'function') {
      const rooms = HEROES_DATA.filter(h => state.heroes[h.id] && state.heroes[h.id].joined && HROOM.costs[roomLv(h.id)] != null).sort((a, b) => HROOM.costs[roomLv(a.id)] - HROOM.costs[roomLv(b.id)]);
      if (rooms.length && state.gold > HROOM.costs[roomLv(rooms[0].id)] * 1.5 + 2000) { upgradeHeroRoom(rooms[0].id); spent.room += HROOM.costs[roomLv(rooms[0].id) - 1]; return true; }
      const gear = [];
      state.exclusives.forEach(e => GEAR.slots.forEach(s => { if (gearLv(e, s.id) < gearMax()) gear.push([e, s.id, gearCost(e, s.id)]); }));
      gear.sort((a, b) => a[2] - b[2]);
      if (gear.length && state.gold > gear[0][2] * 1.5 + 2000) { const c = gear[0][2]; if (upgradeGear(gear[0][0].id, gear[0][1])) spent.gear += c; return true; }
    }
    return false;
  }
  const spent = { gear: 0, room: 0, rights: 0 };
  // 영웅: 고용 제안이 뜨면 돈이 있을 때 제안 · 첫 방문/합류 시간 기록
  const heroLog = {};
  function heroes() {
    HEROES_DATA.forEach(h => {
      const hs = state.heroes[h.id]; if (!hs) return;
      const L = heroLog[h.id] = heroLog[h.id] || {};
      if (hs.met && L.visit == null) L.visit = Math.round(realMinutes());
      if (hs.joined && L.join == null) L.join = Math.round(realMinutes());
      if (hs.offer && !hs.joined && state.gold > heroHireCost(h) * 1.2) tryHireHero(h.id);
    });
  }
  // 📜 달성한 의뢰는 바로 보상 받기 (기록: 완료 시각)
  const questLog = {};
  function quests() {
    if (typeof activeQuests !== 'function') return;
    activeQuests().forEach(q => { if (questDone(q) && claimQuest(q.id)) questLog[q.id] = Math.round(realMinutes()); });
  }
  function think() {
    checkPromotion();
    quests();   // 실제 게임은 HUD 갱신 때 승급을 확인
    heroes();
    connectFloors();
    buyPeddler();
    mercsAndExpeditions();
    if (!build() && !lateGame()) upgradeSome();
    closeModal();
  }

  // ── 실행 ──
  async function run(opts = {}) {
    const maxMin = opts.minutes || 180, checkpoints = opts.checkpoints || [5, 10, 15, 20, 30, 45, 60, 90, 120, 150, 180, 210, 240, 300, 360, 420, 480].filter(m => m <= maxMin);
    window.saveGame = () => {};
    window.BALANCE_SIM = true;   // 해금 팝업(게임 일시정지) 끄기
    // 회차 기록(meta)도 실제 저장소에 쓰지 않음 — 끝나면 원래 값으로 되돌림
    window.saveMeta = () => {};
    const metaBackup = typeof meta !== 'undefined' ? JSON.parse(JSON.stringify(meta)) : null;
    state = newState(); state.gmType = opts.gmType || GAME_DATA.guildmasters.types[0].id; state.tutorial = -1; state.muted = true; state.run = opts.run || 1;
    agents.length = 0;
    boot(false); hideTitle(); setSpeed(1);
    Object.keys(heroLog).forEach(k => delete heroLog[k]); Object.keys(questLog).forEach(k => delete questLog[k]); spent.gear = 0; spent.room = 0; spent.rights = 0;
    // 🏆 시상식 결과 기록 (분 · 부문 · 순위)
    const evals = [], qe = window.quarterEvaluation;
    window.quarterEvaluation = d => { const r = qe(d); evals.push({ 분: Math.round(realMinutes()), 일: d, 부문: r.awards[0] ? r.awards[0].k : r.kind, 순위: r.awards[0] ? r.awards[0].place : null, 협회순위: r.kind === 'total' ? r.pos : null, 해금: r.awards[0] && r.awards[0].unlock ? r.awards[0].unlock.join(',') : '' }); return r; };
    let lodgeIn = 0; const ci = window.checkIn; if (ci) window.checkIn = (a, p) => { lodgeIn++; return ci(a, p); };
    const rows = [], DT = 0.1, rankAt = {}, classAt = {}, unlockAt = {}, stageAt = {};
    let next = 0, thinkT = 0, steps = 0;
    const list = unlockables();
    while (realMinutes() < maxMin) {
      update(DT); steps++;
      if ((thinkT -= DT) <= 0) {
        thinkT = 1.5; think();
        const r = RANK_ORDER[state.tierIdx]; if (rankAt[r] == null) rankAt[r] = Math.round(realMinutes());
        EXCL_CLASSES.forEach(c => { if (classAt[c.id] == null && isUnlocked(c)) classAt[c.id] = Math.round(realMinutes()); });
        list.forEach(x => { if (unlockAt[x.id] == null && isUnlocked(x)) unlockAt[x.id] = Math.round(realMinutes()); });
        Object.keys(STAGE_MAP).forEach(id => { if (stageAt[id] == null && state.cleared[id]) stageAt[id] = Math.round(realMinutes()); });
      }
      if (opts.stopAtClear && state.runCleared) break;
      if (next < checkpoints.length && realMinutes() >= checkpoints[next]) {
        rows.push({
          분: checkpoints[next], 일차: Math.floor(state.time), 해금: pct(list) + '%',
          시설: pct(list.filter(x => FAC_MAP[x.id] === x || DEC_MAP[x.id] === x)) + '%', 손님: pct(list.filter(x => GUEST_MAP[x.id] === x)) + '%',
          골드: Math.round(state.gold), 누적수입: Math.round(state.totalGold), 등급: RANK_ORDER[state.tierIdx], 점수: guildScore(), 순위: myPosition(), 명성: Math.round(state.fame), 매력: layoutStats.totalCharm, 스탯: `${layoutStats.guild.rest}/${layoutStats.guild.shop}/${layoutStats.guild.combat}`,
          만족손님: happyTotal(), 다녀간손님: leftTotal(), 평균만족: Math.round(avgSat() || 0), 지은시설: state.placements.filter(p => p.kind === 'facility' && !isTransit(p)).length,
          층: state.open.filter(Boolean).length, 토벌: clearedCount(), 토벌단계: Object.values(STAGE_MAP).filter(s => state.cleared[s.id]).length,
          토벌대: (() => { const p = state.exclusives.map(powerOf).sort((a, b) => b - a).slice(0, 3); return p.length ? Math.round(p.reduce((s, v) => s + v, 0) / p.length) : 0; })(), 용병: state.exclusives.length,
          의뢰: Object.keys(state.questClaimed || {}).length, 레시피: (state.recipes || []).length, 길드스탯: layoutStats.guild ? `휴${Math.round(layoutStats.guild.rest)}/쇼${Math.round(layoutStats.guild.shop)}/전${Math.round(layoutStats.guild.combat)}/유${Math.round(layoutStats.guild.fun || 0)}` : '',
          raw: { day: state.time, score: guildScore(), rest: layoutStats.guild.rest, shop: layoutStats.guild.shop, combat: layoutStats.guild.combat, fun: layoutStats.guild.fun || 0 }
        });
        if (opts.probe) rows[rows.length - 1].probe = opts.probe();   // 추가로 보고 싶은 값 (콘솔에서 함수로 넘김)
        next++;
      }
      if (steps % 400 === 0) await new Promise(r => setTimeout(r, 0));
    }
    setSpeed(0); window.BALANCE_SIM = false;
    window.quarterEvaluation = qe; if (ci) window.checkIn = ci;
    if (metaBackup) { Object.keys(meta).forEach(k => delete meta[k]); Object.assign(meta, metaBackup); }
    return { rows, evals, lodgeIn, rights: Object.assign({}, state.rights), rankAt, stageAt, spent: Object.assign({}, spent), heroes: Object.assign({}, heroLog), classAt: Object.assign({}, classAt), quests: Object.assign({}, questLog), unlockAt, staff: Object.assign({}, state.staff), festivals: state.festival ? 1 : 0 };
  }
  return { run };
})();
window.BalanceSim = BalanceSim;
export default BalanceSim;
