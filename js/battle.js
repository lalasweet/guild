/* =========================================================================
   ⚔️ 토벌 전투 — 지역(5) × 단계(잡몹·중간 보스·보스) 자동 전투
   - simulateBattle: 능력치로 전투를 끝까지 계산해 사건 목록(타임라인)을 만듦
   - startBattle: 결과를 바로 저장에 반영한 뒤, 전투 화면에서 타임라인을 재생 (게임은 멈춤)
   - 데이터: data/expeditions.js (지역·단계·직업별 전투 방식) · data/monsters.js (몬스터 능력치·도트)
   ========================================================================= */
const MON_MAP = {}; MONSTERS_DATA.forEach(m => { MON_MAP[m.id] = m; });
const STAGE_MAP = {}, STAGE_REGION = {};
EXPEDITIONS_DATA.forEach(r => r.stages.forEach(s => { STAGE_MAP[s.id] = s; STAGE_REGION[s.id] = r; }));
const STAGE_KIND = EXP_CFG.stageKinds;
const exclCls = e => (e.heroId ? (HERO_MAP[e.heroId] || {}).cls : e.cls) || 'warrior';
const exclWeapon = e => (e.heroId ? (HERO_MAP[e.heroId] || {}).weapon : e.weapon || (CLASS_MAP[e.cls] || {}).weapon) || 'sword';
// 단계의 적 세기 (전투력 공식과 같은 가중치로 몬스터 합산)
const stageThreat = st => st.enemies.reduce((s, id) => { const m = MON_MAP[id]; return s + m.atk * POWER_W.atk + m.def * POWER_W.def + m.hp * POWER_W.hp; }, 0);
const classCombat = cls => EXP_CFG.classCombat[cls] || EXP_CFG.classCombat.warrior;
// 토벌대 최대 인원 — 지역에 partyMax 가 있으면 그 값 (4번째 지역부터 4명), 없으면 기본 partyMax(3)
const partyMaxOf = reg => (reg && reg.partyMax) || EXP_CFG.partyMax || 3;

/* ── 열림 조건 ── */
/* 화면 표시용: 영웅 스킬 아이콘(assets\battle\skillicons\스킬id.png, 없으면 이모지) · 직업 특성 */
function skillIconHtml(sk, px = 16) {
  const src = ((GAME_DATA.battleart || {}).skillicons || {})[sk.id];
  return src ? `<img src="${src}" alt="" style="width:${px}px;height:${px}px;image-rendering:pixelated;display:inline-block;vertical-align:middle">` : sk.icon || '🌟';
}
function heroSkillHtml(h) {
  const sk = h && h.skill; if (!sk) return '';
  return `<div class="text-[10px] leading-snug px-1 py-0.5 rounded bg-[#fff3c4] border border-[#e0b84a]">${skillIconHtml(sk)} <b>고유 스킬 「${sk.name}」</b> <span class="text-[#8a5539]">(${sk.every || 4}번째 행동마다)</span><br>${sk.desc}</div>`;
}
function classTraitHtml(cls) {
  const cc = classCombat(cls);
  return cc.trait ? `<div class="text-[10px] leading-snug text-[#3f5a8a]">${cc.role} • <b>${cc.trait}</b></div>` : '';
}
function regionAvailable(r) {
  const i = EXPEDITIONS_DATA.indexOf(r);
  if (i > 0 && !state.cleared[EXPEDITIONS_DATA[i - 1].id]) return false;
  return state.tierIdx >= tierIdxOf(r.reqTier);
}
function stageAvailable(s) {
  const r = STAGE_REGION[s.id], i = r.stages.indexOf(s);
  return regionAvailable(r) && (i === 0 || !!state.cleared[r.stages[i - 1].id]);
}
function stageLockText(s) {
  const r = STAGE_REGION[s.id], ri = EXPEDITIONS_DATA.indexOf(r), i = r.stages.indexOf(s);
  if (ri > 0 && !state.cleared[EXPEDITIONS_DATA[ri - 1].id]) return `「${EXPEDITIONS_DATA[ri - 1].name}」 보스 토벌 필요`;
  if (state.tierIdx < tierIdxOf(r.reqTier)) return `협회 ${r.reqTier}등급 필요`;
  if (i > 0 && !state.cleared[r.stages[i - 1].id]) return `「${r.stages[i - 1].name}」 먼저 클리어`;
  return '';
}
// 구버전 세이브(지역 단위 토벌): 이미 깬 지역은 세 단계 모두 깬 것으로
function migrateCleared() {
  EXPEDITIONS_DATA.forEach(r => { if (state.cleared[r.id]) r.stages.forEach(s => { if (!state.cleared[s.id]) state.cleared[s.id] = 1; }); });
}

/* ── 자동 전투 계산 ── */
// 영웅 고유 스킬 (data/heroes.js 의 skill)
const heroSkill = e => (e && e.heroId && HERO_MAP[e.heroId] && HERO_MAP[e.heroId].skill) || null;
const HERO_SKILL_MAP = {}; HEROES_DATA.forEach(h => { if (h.skill) HERO_SKILL_MAP[h.skill.id] = Object.assign({ heroId: h.id }, h.skill); });
function battleUnits(party, enemyIds) {
  const mult = gmBonus().partyPowerMult * staffEffect('powerMult');
  const P = party.map((e, i) => {
    const s = effStats(e);   // ⚒️ 장비 · 🏠 영웅 숙소 보너스 포함
    const cls = exclCls(e), cc = classCombat(cls), hp = s.hp * mult;
    return { side: 0, slot: i, ref: e, name: e.name, cls, cc, weapon: exclWeapon(e), atk: s.atk * mult, def: s.def * mult, hp, maxHp: hp, luck: s.luck, interval: cc.interval, aggro: cc.aggro || 1, n: 0, hs: heroSkill(e), buffs: [] };
  });
  // ✚ 성직자 축복: 아군 전원 방어 (가장 높은 것 하나만)
  const aura = Math.max(1, ...P.map(u => u.cc.auraDef || 1));
  P.forEach(u => { u.def *= aura; });
  const E = enemyIds.map((id, i) => { const m = MON_MAP[id]; return { side: 1, slot: i, mon: m, name: m.name, atk: m.atk, def: m.def, hp: m.hp, maxHp: m.hp, luck: 0, interval: m.spd, skill: m.skill || null, n: 0, aggro: 1, buffs: [], cc: {} }; });
  return P.concat(E).map((u, k) => Object.assign(u, { k }));
}
// 시간제 버프 (kind: dmgTaken · atk · speed · aggro) — 지금 걸린 배율의 곱
let simT = 0;
const buffMult = (u, kind) => u.buffs.reduce((m, b) => (b.kind === kind && b.until > simT ? m * b.mult : m), 1);
const addBuff = (u, kind, mult, dur) => { u.buffs = u.buffs.filter(b => !(b.kind === kind && b.src === 'skill')); u.buffs.push({ kind, mult, until: simT + dur, src: 'skill' }); };
function battleHit(a, d, mult, pierce) {
  const cc = a.cc || {}, dc = d.cc || {};
  if (dc.dodge && Math.random() < dc.dodge) return { k: d.k, dmg: 0, miss: true, hp: d.hp };
  const atk = a.atk * buffMult(a, 'atk'), def = d.def * (1 - clamp((pierce != null ? pierce : cc.pierce) || 0, 0, 1));
  let dmg = atk * atk / (atk + def) * mult * rand(0.9, 1.1);
  const crit = Math.random() < clamp(a.luck * 0.008 + (cc.critAdd || 0), 0, 0.5);
  if (crit) dmg *= cc.critMult || 1.6;
  dmg *= (dc.guard || 1) * buffMult(d, 'dmgTaken');
  dmg = Math.max(1, Math.round(dmg));
  d.hp = Math.max(0, d.hp - dmg);
  return { k: d.k, dmg, crit, hp: d.hp };
}
function aggroPick(list) {
  const w = u => u.aggro * buffMult(u, 'aggro');
  let r = Math.random() * list.reduce((s, u) => s + w(u), 0);
  for (const u of list) { r -= w(u); if (r <= 0) return u; }
  return list[list.length - 1];
}
// 영웅 스킬 실행 → 사건 { type:'skill', sid, hits:[피해 {k,dmg} | 회복 {k,amt} | 버프 {k,buff}] }
function heroSkillAct(act, sk, t, U, foes, friends) {
  const e = { t, type: 'skill', sid: sk.id, src: act.k, hits: [] };
  const heal = (u, amt) => { amt = Math.round(amt); u.hp = Math.min(u.maxHp, u.hp + amt); e.hits.push({ k: u.k, amt, hp: u.hp }); };
  const healAll = () => friends.forEach(f => heal(f, act.atk * (sk.healAtk || 0) + f.maxHp * (sk.healMaxHp || 0)));
  const pick = () => sk.target === 'lowest' ? foes.reduce((a, b) => (b.hp < a.hp ? b : a)) : sk.target === 'strongest' ? foes.reduce((a, b) => (b.atk > a.atk ? b : a)) : foes[0];
  switch (sk.type) {
    case 'strike': {
      const tg = pick();
      const m = sk.mult * (sk.executeBelow && tg.hp / tg.maxHp <= sk.executeBelow ? sk.executeMult || 2 : 1);
      const h = battleHit(act, tg, m, sk.pierce); e.hits.push(h);
      if (sk.stun && tg.hp > 0) tg.next = Math.max(tg.next, t) + sk.stun;
      if (sk.lifesteal && h.dmg) heal(act, h.dmg * sk.lifesteal);
      break;
    }
    case 'aoe': foes.forEach(f => { e.hits.push(battleHit(act, f, sk.mult, sk.pierce)); if (sk.freeze && f.hp > 0) f.next = Math.max(f.next, t) + sk.freeze; }); break;
    case 'multi': for (let i = 0; i < sk.hits; i++) { const al = foes.filter(f => f.hp > 0); if (!al.length) break; e.hits.push(battleHit(act, al[Math.floor(Math.random() * al.length)], sk.mult, sk.pierce)); } break;
    case 'barrage': { const tg = foes[0]; for (let i = 0; i < sk.hits && tg.hp > 0; i++) e.hits.push(battleHit(act, tg, sk.mult, sk.pierce)); break; }
    case 'healAll': healAll(); break;
    case 'revive': {
      const dead = !act.revived && U.find(u => u.side === 0 && u.hp <= 0);
      if (dead) {
        act.revived = sk.once !== false;
        dead.hp = Math.round(dead.maxHp * (sk.hp || 0.5)); dead.next = t + dead.interval * 0.5;
        e.hits.push({ k: dead.k, amt: dead.hp, hp: dead.hp, revive: true });
      } else healAll();
      break;
    }
    case 'shield': friends.forEach(f => { addBuff(f, 'dmgTaken', 1 - sk.reduce, sk.dur); e.hits.push({ k: f.k, buff: true }); }); break;
    case 'rally': friends.forEach(f => { addBuff(f, 'atk', sk.atkMult, sk.dur); e.hits.push({ k: f.k, buff: true }); }); break;
    case 'haste': friends.forEach(f => { addBuff(f, 'speed', sk.speed, sk.dur); e.hits.push({ k: f.k, buff: true }); }); break;
    case 'taunt': addBuff(act, 'dmgTaken', sk.guard, sk.dur); addBuff(act, 'aggro', sk.aggro, sk.dur); e.hits.push({ k: act.k, buff: true }); break;
  }
  return e;
}
// 결과: { units, events:[{t,type:'atk'|'aoe'|'heal',src,skill,hits:[{k,dmg|amt,crit,hp}]}], win, time, timeout, ko:[용병 id] }
function simulateBattle(party, enemyIds) {
  const U = battleUnits(party, enemyIds), ev = [], maxT = EXP_CFG.maxBattleSec || 90;
  U.forEach(u => { u.next = u.interval * (u.side ? rand(0.5, 0.9) : rand(0.25, 0.6)); });
  const alive = s => U.filter(u => u.side === s && u.hp > 0);
  let t = 0, win = null;
  while (win === null) {
    const act = U.filter(u => u.hp > 0).reduce((a, b) => (b.next < a.next ? b : a));
    t = simT = act.next;
    if (t > maxT) { t = maxT; win = false; break; }
    act.next += act.interval * buffMult(act, 'speed');
    const foes = alive(1 - act.side), friends = alive(act.side);
    let e;
    if (act.side === 0) {
      const cc = act.cc;
      act.n++;
      const hurt = cc.healBelow ? friends.filter(f => f.hp / f.maxHp < cc.healBelow).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0] : null;
      if (act.hs && act.n % (act.hs.every || 4) === 0) e = heroSkillAct(act, act.hs, t, U, foes, friends);
      else if (hurt) {
        const amt = Math.round(act.atk * (cc.healAtk || 1) + hurt.maxHp * (cc.healMaxHp || 0));
        hurt.hp = Math.min(hurt.maxHp, hurt.hp + amt);
        e = { t, type: 'heal', src: act.k, hits: [{ k: hurt.k, amt, hp: hurt.hp }] };
      } else if (cc.aoe) e = { t, type: 'aoe', src: act.k, hits: foes.map(f => battleHit(act, f, cc.aoe)) };
      else {
        const tg = cc.target === 'lowest' ? foes.reduce((a, b) => (b.hp < a.hp ? b : a)) : foes[0];
        const fin = cc.finisherEvery && act.n % cc.finisherEvery === 0;   // 👊 격투가 마무리 강타
        e = { t, type: 'atk', skill: fin, src: act.k, hits: [battleHit(act, tg, (cc.mult || 1) * (fin ? cc.finisherMult : 1))] };
      }
    } else {
      act.n++;
      const sk = act.skill && act.n % 3 === 0 ? act.skill : null;
      if (sk === 'aoe') e = { t, type: 'aoe', skill: true, src: act.k, hits: foes.map(f => battleHit(act, f, 0.6)) };
      else e = { t, type: 'atk', skill: sk === 'power', src: act.k, hits: [battleHit(act, aggroPick(foes), sk === 'power' ? 1.7 : 1)] };
    }
    ev.push(e);
    if (!alive(1).length) win = true; else if (!alive(0).length) win = false;
  }
  return {
    units: U.map(u => ({ k: u.k, side: u.side, slot: u.slot, name: u.name, maxHp: u.maxHp, ref: u.ref || null, mon: u.mon || null, cls: u.cls || null, weapon: u.weapon || null, skill: u.skill || null })),
    events: ev, win, time: t, timeout: !win && t >= maxT, ko: U.filter(u => u.side === 0 && u.hp <= 0).map(u => u.ref.id)
  };
}
// 예상 승률 (n번 미리 싸워 봄)
function estimateWin(party, enemyIds, n = 40) {
  if (!party.length) return 0;
  let w = 0;
  for (let i = 0; i < n; i++) if (simulateBattle(party, enemyIds).win) w++;
  return w / n;
}

/* ── 결과 반영 (전투 화면을 열기 전에 바로 저장) ── */
function applyBattle(st, reg, party, sim) {
  const kind = STAGE_KIND[st.kind] || STAGE_KIND.mob, first = !state.cleared[st.id];
  const r = { win: sim.win, first, gold: 0, fame: 0, lucky: false, unlocks: [], regionFirst: false, growth: sim.win ? kind.growth : null, injured: [], timeout: sim.timeout };
  if (sim.win) {
    r.lucky = Math.random() < luckyChance(party);
    const rr = EXP_CFG.repeatRewardMult || { gold: 0.4, fame: 0.3 };
    const mult = gmBonus().expRewardMult * (r.lucky ? 1 + (EXP_CFG.luckyBonus || 0.2) : 1);
    r.gold = Math.round(st.rewardGold * (first ? 1 : rr.gold) * mult);
    r.fame = Math.round(st.rewardFame * (first ? 1 : rr.fame) * mult);
    state.cleared[st.id] = (state.cleared[st.id] || 0) + 1;
    if (st.kind === 'boss') {
      r.regionFirst = !state.cleared[reg.id];
      state.cleared[reg.id] = (state.cleared[reg.id] || 0) + 1;
    }
    // 성장: 나보다 센 적일수록 온전히(최대 ×1), 다시 깨면 repeatGrowthMult 배
    const g = kind.growth, per = stageThreat(st) / party.length, rep = first ? 1 : (EXP_CFG.repeatGrowthMult ?? 0.5);
    const fs = party.map(e => clamp((per / Math.max(1, powerOf(e))) ** 2, EXP_CFG.minGrowthMult ?? 0.05, 1) * rep);
    party.forEach((e, i) => { const f = fs[i]; e.atk += g.atk * f; e.def += g.def * f; e.hp += g.hp * f; e.luck = (e.luck || 0) + g.luck * f; });
    r.growthF = fs.reduce((s, f) => s + f, 0) / fs.length;
    if (r.regionFirst) {
      reg.unlocksFac.forEach(id => FAC_MAP[id] && r.unlocks.push(FAC_MAP[id].icon + FAC_MAP[id].name));
      reg.unlocksDec.forEach(id => DEC_MAP[id] && r.unlocks.push(DEC_MAP[id].icon + DEC_MAP[id].name));
      reg.unlocksGuest.forEach(id => GUEST_MAP[id] && r.unlocks.push('👤' + GUEST_MAP[id].name));
    }
  } else r.fame = Math.round(st.rewardFame * 0.1);
  state.gold += r.gold; state.totalGold += r.gold; state.fame += r.fame;
  party.forEach(e => {
    const ko = sim.ko.includes(e.id);
    if (!sim.win || ko) { e.injured = Math.max(e.injured || 0, sim.win ? 2 : 4); r.injured.push(e.name); }
  });
  state.expRest = EXP_CFG.restSec || 0;
  updateDockBadges();
  saveGame();
  return r;
}
// 배너·소식·해금 알림 (전투 화면을 닫은 뒤)
function announceBattle(st, reg, r) {
  const title = `${reg.name} · ${st.name}`;
  if (r.win) {
    showEventBanner(r.lucky ? '🍀 토벌 대성공!' : '⚔️ 토벌 성공!', title, `+${fmt(r.gold)}G ★+${r.fame}` + (r.lucky ? ' (행운 +20%)' : '') + (r.unlocks.length ? ` • 해금: ${r.unlocks.join(', ')}` : ''));
    pushNews(`🏆 토벌대가 「${title}」에서 승리했습니다!` + (r.unlocks.length ? ` 신규 해금: ${r.unlocks.join(', ')}` : ''));
    if (r.lucky) pushNews(`🍀 행운이 따랐습니다! 토벌 보상 +${Math.round((EXP_CFG.luckyBonus || 0.2) * 100)}%`);
    if (r.regionFirst) {
      checkNewUnlocks(`⚔️ 「${reg.name}」 보스 첫 토벌`);
      setTimeout(() => grantInvite(`「${reg.name}」 보스 첫 토벌 기념`), window.BALANCE_SIM ? 0 : 3800);
    }
  } else {
    showEventBanner('💀 토벌 실패...', title, `토벌대가 부상을 입고 후퇴했습니다. (4일 요양) ★+${r.fame}`);
    pushNews(`🩹 토벌대가 「${title}」에서 패퇴했습니다. 훈련으로 더 강해져서 다시 도전하세요.`);
  }
}
// 출정: 계산 → 반영 → 전투 화면 (밸런스 시뮬레이션은 화면 없이 바로)
function startBattle(stageId, partyIds) {
  const st = STAGE_MAP[stageId], reg = STAGE_REGION[stageId];
  if (!st || !stageAvailable(st) || state.expRest > 0 || battleOpen()) return null;
  const party = partyIds.map(exclById).filter(e => e && !e.away && e.injured <= 0).slice(0, partyMaxOf(reg));
  if (!party.length) return null;
  const sim = simulateBattle(party, st.enemies);
  const res = applyBattle(st, reg, party, sim);
  tutorialEvent('expedition');
  if (window.BALANCE_SIM) { announceBattle(st, reg, res); return res; }
  closeModal();
  SoundFX.march();
  openBattleScreen(st, reg, party, sim, res);
  return res;
}

/* =========================================================================
   전투 화면 — 420×236 도트 캔버스 (2배로 그림), 게임 시간은 멈춤
   ========================================================================= */
const BW = 320, BH = 180, BS = 2, BLEAD = 0.22;   // 전투 화면 크기(도트 칸) — 화면에는 약 440px 너비로 보임
let B = null, battleResume = null;
const battleOpen = () => !!B;
/* 그림 파일 (data/battleart.js · tools/embed_battle_art.ps1 로 넣음) — 있으면 그림, 없으면 코드 도트
   monsters[몬스터id] 왼쪽을 보는 몬스터 · backgrounds[지역id] 전투 배경 · maps[지역id] 토벌 지도 · fx[몬스터id] 기술 이펙트(가로로 이어 붙인 정사각형 프레임) */
const BART = GAME_DATA.battleart || {};
const battleArtImg = (kind, id) => artImage((BART[kind] || {})[id]);
Object.keys(BART).forEach(k => { if (BART[k] && typeof BART[k] === 'object') Object.values(BART[k]).forEach(src => artImage(src)); });   // 미리 불러 둠
// 그림 몬스터 크기(도트 칸 기준 키) — 그림이 크면 이 키에 맞춰 줄임
const MON_ART_H = { mob: 34, mid: 46, boss: 72 };
const monSprCache = {};
function monsterSprite(m, sc) {
  const im = battleArtImg('monsters', m.id);
  const key = m.id + '|' + sc + (im ? '|img' : '');
  if (monSprCache[key]) return monSprCache[key];
  if (im) {
    const k = Math.min(1, (m.artH || MON_ART_H[m.size] || 40) / im.naturalHeight);
    const cv = newCanvas(Math.round(im.naturalWidth * k), Math.round(im.naturalHeight * k)), c = cv.getContext('2d');
    c.imageSmoothingEnabled = false; c.drawImage(im, 0, 0, cv.width, cv.height);
    cv.cx = Math.floor(cv.width / 2); cv.foot = cv.height - 1;
    return (monSprCache[key] = cv);
  }
  const w = m.rows[0].length, h = m.rows.length;
  const cv = newCanvas(w * sc + 2, h * sc + 2), c = cv.getContext('2d');
  const each = f => m.rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch !== '.') f(x, y, ch); }));
  c.fillStyle = OUTLINE_INK;
  each((x, y) => { c.fillRect(x * sc, y * sc + 1, sc + 2, sc); c.fillRect(x * sc + 1, y * sc, sc, sc + 2); });
  each((x, y, ch) => { c.fillStyle = '#' + m.pal[m.keys.indexOf(ch)]; c.fillRect(x * sc + 1, y * sc + 1, sc, sc); });
  cv.cx = Math.floor(cv.width / 2); cv.foot = cv.height - 1;
  return (monSprCache[key] = cv);
}
function whiteOf(cv) {
  if (cv._white) return cv._white;
  const w = newCanvas(cv.width, cv.height), c = w.getContext('2d');
  c.drawImage(cv, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = '#ffffff'; c.fillRect(0, 0, w.width, w.height);
  return (cv._white = w);
}
// 토벌대 도트: 초상화 크기(2배) + 몬스터와 같은 1칸 테두리
const battleLook = e => Object.assign({}, exclLook(e), { ui: true, badge: false, outline: 1 });
const monScale = m => (m.size === 'boss' ? 3 : 2);
// 자리: 토벌대 왼쪽 · 몬스터 오른쪽 (0번이 맨 앞 = 근접 공격을 먼저 받음)
const PARTY_SLOTS = [[112, 144], [76, 116], [72, 170], [40, 144]];   // 4번째 자리는 맨 뒤 가운데
const ENEMY_SLOTS = [[208, 128], [250, 150], [214, 172]];
const BOSS_SLOT = [236, 160];

function battleBackground(reg) {
  const th = reg.theme || { sky: '#2a2a3a', ground: '#3d3d55', accent: '#f2bd41' };
  const cv = newCanvas(BW, BH), c = cv.getContext('2d'), horizon = Math.round(BH * 0.52);
  // 뒷벽: 돌벽돌
  c.fillStyle = shade(th.sky, -0.25); c.fillRect(0, 0, BW, horizon);
  for (let y = 0, row = 0; y < horizon; y += 12, row++) {
    for (let x = (row % 2) * -14; x < BW; x += 28) {
      c.fillStyle = shade(th.sky, ((x * 7 + y * 13) % 5) * 0.03 - 0.05); c.fillRect(x + 1, y + 1, 26, 10);
      c.fillStyle = shade(th.sky, 0.12); c.fillRect(x + 1, y + 1, 26, 1);
    }
  }
  // 벽 아래 그늘 + 지역 색 장식 (수정·횃불 느낌)
  const g = c.createLinearGradient(0, horizon - 40, 0, horizon); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)');
  c.fillStyle = g; c.fillRect(0, horizon - 40, BW, 40);
  for (let x = 26; x < BW; x += 74) {
    c.fillStyle = shade(th.accent, -0.35); c.fillRect(x, 44, 6, 14); c.fillRect(x - 1, 56, 8, 3);
    c.fillStyle = th.accent; c.fillRect(x + 1, 38, 4, 6); c.fillStyle = shade(th.accent, 0.45); c.fillRect(x + 2, 36, 2, 4);
    const glow = c.createRadialGradient(x + 3, 40, 1, x + 3, 40, 26); glow.addColorStop(0, th.accent + '55'); glow.addColorStop(1, th.accent + '00');
    c.fillStyle = glow; c.fillRect(x - 24, 14, 54, 54);
  }
  // 바닥 타일
  c.fillStyle = th.ground; c.fillRect(0, horizon, BW, BH - horizon);
  c.fillStyle = shade(th.ground, 0.18); c.fillRect(0, horizon, BW, 2);
  for (let y = horizon + 10, row = 0; y < BH; y += 14 + row * 2, row++) {
    c.fillStyle = shade(th.ground, -0.12); c.fillRect(0, y, BW, 1);
    for (let x = (row % 2) * 20; x < BW; x += 40 + row * 4) c.fillRect(x, y, 1, 14 + row * 2);
  }
  for (let i = 0; i < 26; i++) { const x = (i * 97) % BW, y = horizon + 8 + ((i * 53) % (BH - horizon - 12)); c.fillStyle = shade(th.ground, i % 2 ? 0.22 : -0.22); c.fillRect(x, y, 2 + (i % 3), 1); }
  return cv;
}

function openBattleScreen(st, reg, party, sim, res) {
  let el = $('battle-screen');
  if (!el) {
    el = document.createElement('div'); el.id = 'battle-screen';
    el.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:rgba(16,8,24,0.82)';
    el.innerHTML = `<div class="px-parch" style="width:min(460px,96vw);padding:6px">
      <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;flex-wrap:wrap">
        <div id="battle-title" style="flex:1;min-width:0;font-weight:bold;font-size:13px"></div>
        <button class="px-btn px-2 py-0.5 text-[11px]" id="bspd-1" onclick="DG.battleSpeed(1)">1×</button>
        <button class="px-btn px-2 py-0.5 text-[11px]" id="bspd-2" onclick="DG.battleSpeed(2)">2×</button>
        <button class="px-btn px-2 py-0.5 text-[11px]" id="bspd-4" onclick="DG.battleSpeed(4)">4×</button>
        <button class="px-btn px-btn-purple px-2 py-0.5 text-[11px]" id="battle-skip" onclick="DG.battleSkip()">⏭ 건너뛰기</button>
      </div>
      <div style="position:relative">
        <canvas id="battle-canvas" width="${BW * BS}" height="${BH * BS}" style="width:100%;display:block;image-rendering:pixelated;border:2px solid #241724;border-radius:4px"></canvas>
        <div id="battle-result" style="position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(16,8,24,0.55)"></div>
      </div></div>`;
    document.body.appendChild(el);
  }
  el.style.display = 'flex';
  $('battle-result').style.display = 'none';
  $('battle-skip').disabled = false;
  $('battle-title').textContent = `⚔️ ${reg.name} — ${(STAGE_KIND[st.kind] || {}).icon || ''} ${(STAGE_KIND[st.kind] || {}).label || ''} · ${st.name}`;
  const units = sim.units.map(u => {
    let x, y, cv;
    if (u.side === 0) {
      [x, y] = PARTY_SLOTS[u.slot];
      cv = getSprite(battleLook(u.ref), 0, 1);
    } else {
      [x, y] = u.mon.size === 'boss' ? BOSS_SLOT : ENEMY_SLOTS[u.slot];
      cv = monsterSprite(u.mon, monScale(u.mon));
    }
    return Object.assign({}, u, { x, y, cv, hp: u.maxHp, flash: -9, lunge: null, kb: -9, dead: null });
  });
  B = { st, reg, sim, res, units, bg: battleArtImg('backgrounds', reg.id) || battleBackground(reg), T: -0.6, mul: 1, pre: 0, idx: 0, fx: [], nums: [], ended: false, last: performance.now() };
  if (battleResume == null) battleResume = speed;
  speed = 0; syncSpeedButtons();
  DG.battleSpeed(1);
  requestAnimationFrame(battleFrame);
}
function closeBattle() {
  if (!B) return;
  const { st, reg, res } = B;
  B = null;
  $('battle-screen').style.display = 'none';
  if (speed === 0 && battleResume != null) speed = battleResume;
  battleResume = null; syncSpeedButtons();
  announceBattle(st, reg, res);
  updateDockBadges();
  renderSubjugation();
}

/* 재생: 사건 시각보다 BLEAD 초 먼저 달려들기/투사체 시작 → 시각에 맞춰 피해 적용 */
const unitAt = k => B.units[k];
const fwd = u => (u.side === 0 ? 1 : -1);
const isMelee = u => u.side === 1 || !['ranger', 'mage'].includes(u.cls);
const headY = u => u.y - u.cv.foot - 2;
const midY = u => u.y - Math.round(u.cv.foot * 0.5);
function startEvent(e) {
  const s = unitAt(e.src);
  if (e.type === 'heal') { B.fx.push({ type: 'raise', x: s.x, y: headY(s), t0: B.T, dur: BLEAD + 0.1 }); return; }
  if (e.type === 'skill') {   // 🌟 영웅 스킬: 이름 띄우기 + 기 모으기
    const sk = HERO_SKILL_MAP[e.sid] || {};
    B.fx.push({ type: 'callout', text: `${sk.icon || '🌟'} ${sk.name || ''}`, x: s.x, y: headY(s) - 10, t0: B.T, dur: 1.1, col: sk.col || '#ffe066' });
    B.fx.push({ type: 'charge', x: s.x, y: midY(s), t0: B.T, dur: BLEAD, col: sk.col });
    const dmgHits = e.hits.filter(h => h.dmg != null);
    if (dmgHits.length && isMelee(s) && new Set(dmgHits.map(h => h.k)).size === 1) {
      const tg = unitAt(dmgHits[0].k), gap = (tg.cv.width + s.cv.width) / 2 - 8;
      s.lunge = { t0: B.T, dx: tg.x - fwd(s) * gap - s.x, dy: tg.y - s.y + 1 };
    } else s.lunge = { t0: B.T, dx: dmgHits.length ? fwd(s) * 8 : 0, dy: dmgHits.length ? 0 : -4 };
    return;
  }
  // 근접: 대상 앞까지 달려들었다가 돌아옴 · 전체 공격: 제자리에서 내딛기 · 원거리: 살짝 뒤로 반동
  if (e.type === 'atk' && isMelee(s)) {
    const tg = unitAt(e.hits[0].k), gap = (tg.cv.width + s.cv.width) / 2 - 8;
    s.lunge = { t0: B.T, dx: tg.x - fwd(s) * gap - s.x, dy: tg.y - s.y + (s.side ? -1 : 1) };
  } else if (isMelee(s)) s.lunge = { t0: B.T, dx: fwd(s) * 14, dy: 0 };
  else s.lunge = { t0: B.T, dx: -fwd(s) * 3, dy: 0 };
  if (s.side === 0 && !isMelee(s)) {
    const pim = battleArtImg('fx', s.cls === 'mage' ? 'proj_orb' : 'proj_arrow');   // 그림 투사체 (없으면 코드 화살·마법구)
    e.hits.forEach((h, i) => {
      const tg = unitAt(h.k);
      B.fx.push({ type: pim ? 'projimg' : s.cls === 'mage' ? 'orb' : 'arrow', im: pim, x0: s.x + 10, y0: midY(s) - 4, x1: tg.x - 6, y1: midY(tg), t0: B.T + i * 0.03, dur: BLEAD - i * 0.03, arcH: s.cls === 'mage' ? 4 : 8 });
    });
  }
  if (s.side === 1 && e.type === 'aoe') B.fx.push({ type: 'charge', x: s.x, y: midY(s), t0: B.T, dur: BLEAD });
}
let battleSfxT = 0;
/* 토벌대 일반 공격 그림 이펙트 이름 (assets\battle\fx\이름.png — 없으면 코드 이펙트)
   atk_sword · atk_axe · atk_arrow · atk_magic · atk_mace · atk_fist · atk_fist_fin(격투가 4타 강타) */
function unitAtkFx(s, e) {
  if (s.cls === 'mage') return 'atk_magic';
  if (s.cls === 'ranger') return 'atk_arrow';
  if (s.weapon === 'mace') return 'atk_mace';
  if (s.weapon === 'fist') return e.skill ? 'atk_fist_fin' : 'atk_fist';
  if (s.weapon === 'axe') return 'atk_axe';
  return 'atk_sword';
}
// 영웅 스킬 맞는 순간: 그림 이펙트(assets\battle\fx\스킬id.png)가 있으면 그림, 없으면 코드 이펙트
function skillImpact(e, s, silent) {
  const sk = HERO_SKILL_MAP[e.sid] || {}, im = battleArtImg('fx', e.sid), col = sk.col || '#ffe066';
  const seen = new Set();
  e.hits.forEach((h, i) => {
    const tg = unitAt(h.k);
    if (h.hp != null) tg.hp = h.hp;
    if (h.revive) tg.dead = null;
    if (h.dmg != null && h.hp <= 0 && tg.dead == null) tg.dead = B.T;
    if (silent) return;
    const lag = Math.min(0.5, i * 0.06);
    if (h.miss) B.nums.push({ x: tg.x, y: headY(tg) - 4, t0: B.T, text: 'MISS', col: '#bcdcff' });
    else if (h.dmg != null) { tg.flash = B.T; tg.kb = B.T; B.nums.push({ x: tg.x + rand(-5, 5), y: headY(tg) - 4 - (i % 4) * 4, t0: B.T, text: String(h.dmg) + (h.crit ? '!' : ''), col: h.crit ? '#ffd84a' : col, big: true }); }
    else if (h.amt != null) B.nums.push({ x: tg.x, y: headY(tg) - 6, t0: B.T, text: (h.revive ? '부활 ' : '+') + h.amt, col: '#7affa0', big: h.revive });
    if (seen.has(h.k)) return;   // 같은 대상 이펙트는 한 번만 (연타는 숫자만)
    seen.add(h.k);
    const fx = { x: tg.x, y: h.buff || h.amt != null ? tg.y - Math.round(tg.cv.foot * 0.4) : midY(tg), t0: B.T + lag, dur: 0.5, dir: fwd(s), col };
    if (im) B.fx.push(Object.assign(fx, { type: 'img', im }));
    else if (h.amt != null) B.fx.push(Object.assign(fx, { type: 'heal', y: tg.y, dur: 0.8 }));
    else B.fx.push(Object.assign(fx, { type: sk.fx === 'impact' || sk.fx === 'blast' ? sk.fx : ['shield', 'freeze', 'wind', 'petal'].includes(sk.fx) ? sk.fx : sk.fx === 'fist' ? 'fist' : sk.fx === 'pierce' ? 'pierce' : sk.fx === 'bigslash' ? 'bigslash' : 'burst', dur: 0.45 }));
  });
  if (!silent) { if (e.hits.some(h => h.dmg)) SoundFX.crit(); else SoundFX.heal(); }
}
function impactEvent(e, silent) {
  const s = unitAt(e.src);
  if (e.type === 'skill') { skillImpact(e, s, silent); return; }
  e.hits.forEach(h => {
    const tg = unitAt(h.k);
    tg.hp = h.hp;
    if (h.miss) { if (!silent) B.nums.push({ x: tg.x, y: headY(tg) - 4, t0: B.T, text: 'MISS', col: '#bcdcff' }); return; }
    if (e.type === 'heal') {
      const him = battleArtImg('fx', 'heal_cleric');   // 성직자 치유 그림 (없으면 코드 십자 반짝이)
      if (!silent) { B.nums.push({ x: tg.x, y: headY(tg) - 6, t0: B.T, text: '+' + h.amt, col: '#7affa0' }); B.fx.push(him ? { type: 'img', im: him, x: tg.x, y: tg.y - Math.round(tg.cv.foot * 0.45), t0: B.T, dur: 0.6 } : { type: 'heal', x: tg.x, y: tg.y, t0: B.T, dur: 0.7 }); }
      return;
    }
    if (h.hp <= 0 && tg.dead == null) tg.dead = B.T;
    if (silent) return;
    tg.flash = B.T; tg.kb = B.T;
    B.nums.push({ x: tg.x + rand(-4, 4), y: headY(tg) - 4, t0: B.T, text: String(h.dmg) + (h.crit ? '!' : ''), col: h.crit ? '#ffd84a' : s.side ? '#ff8080' : '#ffffff', big: h.crit || e.skill });
    const fx = { x: tg.x - fwd(s) * 2, y: midY(tg), t0: B.T, dur: 0.22, dir: fwd(s) };
    const skIm = s.side === 1 && e.skill && battleArtImg('fx', s.mon.id);
    if (skIm) B.fx.push(Object.assign(fx, { type: 'img', im: skIm, x: tg.x, dur: 0.5 }));
    else if (s.side === 1) B.fx.push(Object.assign(fx, { type: e.type === 'aoe' ? 'blast' : e.skill ? 'bigslash' : 'claw' }));
    else if (battleArtImg('fx', unitAtkFx(s, e))) B.fx.push(Object.assign(fx, { type: 'img', im: battleArtImg('fx', unitAtkFx(s, e)), x: tg.x, dur: 0.36 }));
    else if (s.cls === 'mage') B.fx.push(Object.assign(fx, { type: 'burst', col: '#c08aff' }));
    else if (s.cls === 'ranger') B.fx.push(Object.assign(fx, { type: 'pierce' }));
    else B.fx.push(Object.assign(fx, { type: s.weapon === 'mace' ? 'impact' : s.weapon === 'fist' ? 'fist' : s.weapon === 'axe' ? 'axe' : 'slash' }));
  });
  if (!silent && s.side === 1 && e.type === 'aoe') B.fx.push({ type: 'shock', x: 92, y: 148, t0: B.T, dur: 0.45 });
  if (!silent && performance.now() - battleSfxT > 70) {
    battleSfxT = performance.now();
    if (e.type === 'heal') SoundFX.heal(); else if (s.side === 1) SoundFX.hurt(); else if (e.hits.some(h => h.crit)) SoundFX.crit(); else SoundFX.slash();
  }
}
function battleStep(dt) {
  B.T += dt * B.mul;
  const ev = B.sim.events;
  while (B.pre < ev.length && B.T >= ev[B.pre].t - BLEAD) startEvent(ev[B.pre++]);
  while (B.idx < ev.length && B.T >= ev[B.idx].t) impactEvent(ev[B.idx++], false);
  if (!B.ended && B.idx >= ev.length && B.T >= B.sim.time + 1.0) { B.ended = true; showBattleResult(); }
}
function battleSkipAll() {
  const ev = B.sim.events;
  while (B.idx < ev.length) impactEvent(ev[B.idx++], true);
  B.pre = ev.length; B.T = Math.max(B.T, B.sim.time + 1.0); B.fx = []; B.nums = [];
  B.units.forEach(u => { u.lunge = null; if (u.dead != null) u.dead = B.T - 9; });
  if (!B.ended) { B.ended = true; showBattleResult(); }
}
function showBattleResult() {
  const { st, reg, res, sim } = B;
  const g = res.growth;
  $('battle-skip').disabled = true;
  const box = $('battle-result');
  box.innerHTML = `<div class="px-parch anim-pop" style="padding:8px 12px;min-width:200px;max-width:94%;max-height:96%;overflow:auto;text-align:center;font-size:11px">
    <div style="font-size:17px;font-weight:bold;color:${res.win ? '#2f8243' : '#b8323f'}">${res.win ? (res.lucky ? '🍀 대승리!' : '🏆 승리!') : res.timeout ? '⌛ 시간 초과...' : '💀 패배...'}</div>
    <div style="font-size:11px;margin:2px 0 6px">${reg.name} · ${st.name} • ${sim.time.toFixed(1)}초</div>
    ${res.win ? `<div style="font-size:13px"><b>+${fmt(res.gold)}G</b> · <b>★+${res.fame}</b>${res.first ? ' <span style="color:#6b35a8">(첫 클리어)</span>' : ''}${res.lucky ? ' <span style="color:#2f8243">(행운 +20%)</span>' : ''}</div>
      <div style="font-size:11px;margin-top:4px">💪 토벌대 성장: ⚔️+${(g.atk * res.growthF).toFixed(1)} 🛡️+${(g.def * res.growthF).toFixed(1)} ❤️+${(g.hp * res.growthF).toFixed(1)} 🍀+${(g.luck * res.growthF).toFixed(1)}${res.growthF < 0.95 ? `<br><span style="color:#8a6a40">(${res.first ? '적이 약해서' : '다시 깬 단계라서'} 성장 ×${res.growthF.toFixed(2)})</span>` : ''}</div>` : `<div style="font-size:12px">★+${res.fame} • 훈련으로 더 강해져서 다시 도전해요</div>`}
    ${res.injured.length ? `<div style="font-size:11px;color:#b8323f;margin-top:4px">🩹 부상: ${res.injured.join(', ')} (${res.win ? 2 : 4}일 요양)</div>` : ''}
    ${res.unlocks.length ? `<div style="font-size:11px;color:#6b35a8;margin-top:4px">🔓 해금: ${res.unlocks.join(', ')}</div>` : ''}
    <button class="px-btn px-btn-gold" style="margin-top:10px;padding:4px 22px" onclick="DG.battleClose()">확인</button></div>`;
  box.style.display = 'flex';
  if (res.win) SoundFX.victory(); else SoundFX.defeat();
}

/* 그리기 */
const NO_OFF = { x: 0, y: 0, k: 0 };
function lungeOffset(u) {
  const l = u.lunge; if (!l) return NO_OFF;
  const p = B.T - l.t0, hold = 0.08, back = 0.24;
  if (p < 0) return NO_OFF;
  if (p > BLEAD + hold + back) { u.lunge = null; return NO_OFF; }
  const k = p < BLEAD ? 1 - (1 - p / BLEAD) * (1 - p / BLEAD) : p < BLEAD + hold ? 1 : 1 - (p - BLEAD - hold) / back;
  return { x: Math.round(l.dx * k), y: Math.round(l.dy * k), k };
}
function drawBattleUnit(c, u) {
  let a = 1, sink = 0;
  if (u.dead != null) { const p = (B.T - u.dead) / 0.5; if (p >= 1) return; a = 1 - p; sink = Math.round(p * 4); }
  const kb = B.T - u.kb < 0.15 ? Math.round(3 * (1 - (B.T - u.kb) / 0.15)) : 0;
  const lo = u._o || NO_OFF;
  const bob = u.side === 1 && u.dead == null ? Math.round(Math.sin(B.T * 4 + u.k * 1.7)) : 0;
  const x = u.x + lo.x - fwd(u) * kb, y = u.y + lo.y + sink + bob;
  const cv = u.side === 0 && Math.abs(lo.x) > 6 ? getSprite(battleLook(u.ref), Math.floor(B.T * 12) % 2 ? 1 : 3, 1) : u.cv;
  // 그림자
  c.globalAlpha = a * 0.3; c.fillStyle = '#100818';
  const sw = Math.max(10, Math.round(cv.width * 0.6));
  c.fillRect(Math.round(x - sw / 2), u.y + lo.y + 1, sw, 2); c.fillRect(Math.round(x - sw / 2) + 2, u.y + lo.y + 3, sw - 4, 1);
  c.globalAlpha = a;
  c.drawImage(B.T - u.flash < 0.1 ? whiteOf(cv) : cv, Math.round(x - cv.cx), Math.round(y - cv.foot));
  c.globalAlpha = 1;
}
function drawBattleBars(c, u) {
  if (u.dead != null && B.T - u.dead > 0.3) return;
  const o = u._o || NO_OFF, cx = u.x + o.x;
  const w = u.mon && u.mon.size === 'boss' ? 48 : 26, x = Math.round(cx - w / 2), y = Math.round(headY(u) + o.y - 4);
  c.fillStyle = '#241724'; c.fillRect(x - 1, y - 1, w + 2, 5);
  c.fillStyle = '#4a2a2a'; c.fillRect(x, y, w, 3);
  const r = clamp(u.hp / u.maxHp, 0, 1);
  c.fillStyle = u.side === 0 ? (r > 0.5 ? '#52b867' : r > 0.25 ? '#e0a83a' : '#d9534f') : '#d9534f';
  c.fillRect(x, y, Math.round(w * r), 3);
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(x, y, Math.round(w * r), 1);
  if (u.side === 0 || (u.mon && u.mon.size !== 'mob')) {
    c.font = 'bold 7px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
    c.fillStyle = '#100818'; c.fillText(u.name, cx + 0.6, y - 1.4); c.fillStyle = u.side ? '#ffd0d0' : '#fff7e2'; c.fillText(u.name, cx, y - 2);
  }
}
function drawBattleFx(c, f) {
  const p = (B.T - f.t0) / f.dur;
  if (p < 0) return true;
  if (p > 1) return false;
  c.save();
  const arc = (r, w, col, a0, a1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(f.x, f.y, r, a0, a1); c.stroke(); };
  switch (f.type) {
    case 'slash': case 'axe': case 'bigslash': {
      // 위에서 아래로 휘두르는 호 (진행에 따라 펼쳐짐)
      const big = f.type === 'bigslash', axe = f.type === 'axe';
      const r = big ? 20 : axe ? 15 : 13, d = f.dir, s0 = -1.3, sweep = 2.4 * Math.min(1, p * 1.8);
      c.globalAlpha = 1 - Math.max(0, p - 0.45) / 0.55;
      c.translate(f.x - d * r * 0.6, f.y); c.scale(d, 1); c.translate(-f.x, -f.y);
      arc(r, big ? 5 : axe ? 4 : 3, big ? '#ff5a5a' : axe ? '#ffb05a' : '#e8f4ff', s0, s0 + sweep);
      arc(r - 2, 1, '#ffffff', s0, s0 + sweep);
      break;
    }
    case 'impact': case 'blast': {
      const col = f.type === 'blast' ? '#ff8a3a' : '#ffe066', n = 8, r0 = 3 + p * 6, r1 = 7 + p * 12;
      c.globalAlpha = 1 - p; c.strokeStyle = col; c.lineWidth = 2;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + 0.3; c.beginPath(); c.moveTo(f.x + Math.cos(a) * r0, f.y + Math.sin(a) * r0); c.lineTo(f.x + Math.cos(a) * r1, f.y + Math.sin(a) * r1); c.stroke(); }
      break;
    }
    case 'fist': {
      c.globalAlpha = 1 - p; c.fillStyle = '#fff0c0';
      [[-3, -4, 0], [3, 3, 0.35]].forEach(([dx, dy, lag]) => { const q = clamp((p - lag) / 0.65, 0, 1); if (q <= 0) return; c.beginPath(); c.arc(f.x + dx, f.y + dy, 2 + q * 6, 0, Math.PI * 2); c.lineWidth = 2; c.strokeStyle = '#ffd84a'; c.stroke(); });
      break;
    }
    case 'claw': {
      c.globalAlpha = 1 - p; c.strokeStyle = '#ff5a5a'; c.lineWidth = 2;
      const len = 6 + p * 8;
      for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(f.x - 6 + i * 4, f.y - len / 2 - 2); c.lineTo(f.x + 2 + i * 4, f.y + len / 2); c.stroke(); }
      break;
    }
    case 'arrow': case 'orb': {
      const x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p - Math.sin(p * Math.PI) * (f.type === 'arrow' ? 8 : 4);
      if (f.type === 'arrow') {
        c.strokeStyle = '#8a5539'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x - 9, y + 1); c.lineTo(x, y); c.stroke();
        c.fillStyle = '#e8ecf4'; c.fillRect(x - 1, y - 1, 3, 2); c.fillStyle = '#f0f0e0'; c.fillRect(x - 10, y - 1, 2, 3);
      } else {
        const g = c.createRadialGradient(x, y, 0, x, y, 7); g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, '#c08aff'); g.addColorStop(1, 'rgba(155,90,255,0)');
        c.fillStyle = g; c.fillRect(x - 7, y - 7, 14, 14);
      }
      break;
    }
    case 'burst': case 'pierce': {
      c.globalAlpha = 1 - p;
      if (f.type === 'burst') { arc(4 + p * 12, 2, f.col, 0, Math.PI * 2); arc(2 + p * 6, 1, '#ffffff', 0, Math.PI * 2); }
      else { c.fillStyle = '#ffffff'; c.fillRect(f.x - 4 - p * 4, f.y, 8 + p * 8, 1); c.fillRect(f.x, f.y - 3 - p * 2, 1, 6 + p * 4); }
      break;
    }
    case 'projimg': {   // 그림 투사체: 포물선으로 날아가며 프레임 반복 (오른쪽을 보는 그림)
      const fh = f.im.naturalHeight, n = Math.max(1, Math.round(f.im.naturalWidth / fh)), i = Math.floor(p * n * 2) % n;
      const x = f.x0 + (f.x1 - f.x0) * p, y = f.y0 + (f.y1 - f.y0) * p - Math.sin(p * Math.PI) * (f.arcH || 6), sz = 24;
      c.imageSmoothingEnabled = false; c.drawImage(f.im, i * fh, 0, fh, fh, Math.round(x - sz / 2), Math.round(y - sz / 2), sz, sz);
      break;
    }
    case 'img': {   // 그림 이펙트: 가로로 이어 붙인 정사각형 프레임을 차례로
      const fh = f.im.naturalHeight, n = Math.max(1, Math.round(f.im.naturalWidth / fh)), i = Math.min(n - 1, Math.floor(p * n));
      c.imageSmoothingEnabled = false; c.drawImage(f.im, i * fh, 0, fh, fh, Math.round(f.x - fh / 2), Math.round(f.y - fh / 2), fh, fh);
      break;
    }
    case 'shock': {
      c.globalAlpha = 1 - p; c.strokeStyle = '#ff8a3a'; c.lineWidth = 3;
      c.beginPath(); c.ellipse(f.x, f.y, 16 + p * 64, 5 + p * 20, 0, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffe066'; c.lineWidth = 1; c.beginPath(); c.ellipse(f.x, f.y, 11 + p * 50, 3 + p * 15, 0, 0, Math.PI * 2); c.stroke();
      break;
    }
    case 'charge': {
      c.globalAlpha = 0.6 * Math.sin(p * Math.PI);
      const g = c.createRadialGradient(f.x, f.y, 2, f.x, f.y, 34); g.addColorStop(0, '#ffb05a'); g.addColorStop(1, 'rgba(255,90,60,0)');
      c.fillStyle = g; c.fillRect(f.x - 34, f.y - 34, 68, 68);
      break;
    }
    case 'callout': {   // 영웅 스킬 이름
      c.globalAlpha = p > 0.75 ? (1 - p) / 0.25 : 1;
      const y = f.y - Math.min(1, p * 6) * 4;
      c.font = 'bold 9px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'bottom';
      const w = c.measureText(f.text).width + 8;
      c.fillStyle = 'rgba(16,8,24,0.8)'; c.fillRect(Math.round(f.x - w / 2), Math.round(y - 11), Math.round(w), 12);
      c.fillStyle = f.col; c.fillRect(Math.round(f.x - w / 2), Math.round(y), Math.round(w), 1);
      c.fillStyle = '#fff7e2'; c.fillText(f.text, f.x, y - 1);
      break;
    }
    case 'shield': {   // 반투명 방패 막
      c.globalAlpha = 0.8 * (1 - p); c.strokeStyle = f.col; c.lineWidth = 2;
      c.beginPath(); c.ellipse(f.x, f.y, 10 + p * 4, 14 + p * 4, 0, 0, Math.PI * 2); c.stroke();
      c.globalAlpha = 0.25 * (1 - p); c.fillStyle = f.col; c.fill();
      break;
    }
    case 'freeze': {   // 얼음 결정
      c.globalAlpha = 1 - p; c.strokeStyle = f.col; c.lineWidth = 2;
      const r = 4 + p * 10;
      for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; c.beginPath(); c.moveTo(f.x, f.y); c.lineTo(f.x + Math.cos(a) * r, f.y + Math.sin(a) * r); c.stroke(); }
      c.fillStyle = '#ffffff'; c.fillRect(f.x - 1, f.y - 1, 3, 3);
      break;
    }
    case 'wind': case 'petal': {   // 바람 소용돌이 · 꽃잎
      c.globalAlpha = 1 - p; c.fillStyle = f.col; c.strokeStyle = f.col; c.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * Math.PI * 2 + p * 6, r = 6 + p * 10, x = f.x + Math.cos(a) * r, y = f.y + Math.sin(a) * r * 0.6 - p * 6;
        if (f.type === 'petal') c.fillRect(Math.round(x), Math.round(y), 2, 2);
        else { c.beginPath(); c.arc(f.x, f.y - p * 6, r, a, a + 0.8); c.stroke(); }
      }
      break;
    }
    case 'raise': { c.globalAlpha = Math.sin(p * Math.PI); c.fillStyle = '#c8ffd8'; c.fillRect(f.x - 1, f.y - 4 - p * 3, 3, 3); break; }
    case 'heal': {
      c.globalAlpha = 1 - p; c.fillStyle = '#7affa0';
      for (let i = 0; i < 5; i++) { const x = f.x - 10 + i * 5, y = f.y - 6 - ((p * 26 + i * 7) % 26); c.fillRect(x - 1, y, 3, 1); c.fillRect(x, y - 1, 1, 3); }
      break;
    }
  }
  c.restore();
  return true;
}
function drawBattle() {
  const cv = $('battle-canvas'); if (!cv) return;
  const c = cv.getContext('2d');
  c.setTransform(BS, 0, 0, BS, 0, 0); c.imageSmoothingEnabled = false;
  c.drawImage(B.bg, 0, 0, BW, BH);
  B.units.forEach(u => { u._o = lungeOffset(u); });
  [...B.units].sort((a, b) => a.y + a._o.y - (b.y + b._o.y)).forEach(u => drawBattleUnit(c, u));
  B.fx = B.fx.filter(f => drawBattleFx(c, f));
  B.units.forEach(u => drawBattleBars(c, u));
  c.textAlign = 'center'; c.textBaseline = 'middle';
  B.nums = B.nums.filter(n => {
    const p = (B.T - n.t0) / 0.8; if (p > 1) return false;
    const y = n.y - p * 14 - (p < 0.15 ? (0.15 - p) * 20 : 0);
    c.globalAlpha = p > 0.7 ? (1 - p) / 0.3 : 1;
    c.font = `bold ${n.big ? 11 : 8}px sans-serif`;
    c.fillStyle = '#100818'; [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => c.fillText(n.text, n.x + dx * 0.8, y + dy * 0.8));
    c.fillStyle = n.col; c.fillText(n.text, n.x, y);
    c.globalAlpha = 1;
    return true;
  });
  // 경과 시간
  c.font = 'bold 8px sans-serif'; c.textAlign = 'left'; c.textBaseline = 'top';
  c.fillStyle = 'rgba(16,8,24,0.55)'; c.fillRect(4, 4, 58, 12);
  c.fillStyle = '#fff7e2'; c.fillText(`⏱ ${Math.max(0, Math.min(B.T, B.sim.time)).toFixed(1)}초`, 8, 6);
}
function battleFrame(now) {
  if (!B) return;
  const dt = Math.min(0.05, (now - B.last) / 1000); B.last = now;
  try { battleStep(dt); drawBattle(); } catch (err) { console.error(err); }
  requestAnimationFrame(battleFrame);
}
