// title.js — 첫 화면(게임 시작 · 불러오기 · 설정) + 길드장 선임(유형 3종) + 설정 저장


const SETTINGS_KEY = 'dungeon_guild_story_settings';
const gameSettings = Object.assign({ muted: false, bgmMuted: false, sfxVol: 0.8, bgmVol: 0.5, tutorial: true, speed: 1 }, (() => {
  try { return JSON.parse(localStorage.getItem(SETTINGS_KEY)) || {}; } catch (e) { return {}; }
})());
function saveSettings() { try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(gameSettings)); } catch (e) { /* 저장 불가 환경 */ } }

let inTitle = true;
let titlePanel = 'main', gmPick = null;
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function showTitle() {
  inTitle = true;
  closeModal();
  $('title-screen').classList.remove('hidden');
  renderTitlePanel('main');
}
function hideTitle() {
  inTitle = false;
  $('title-screen').classList.add('hidden');
}

function renderTitlePanel(kind, opts = {}) {
  titlePanel = kind;
  const el = $('title-panel');
  if (kind === 'main') {
    const saved = hasSave();
    el.innerHTML = `
      <button class="px-btn px-btn-gold title-btn" onclick="TitleUI.start()">⚔️ 게임 시작</button>
      <button class="px-btn px-btn-blue title-btn" ${saved ? '' : 'disabled'} onclick="TitleUI.load()">📜 불러오기${saved ? '' : ' <span class="title-sub">(저장 없음)</span>'}</button>
      <button class="px-btn title-btn" onclick="TitleUI.settings()">⚙️ 설정</button>`;
  } else if (kind === 'overwrite') {
    el.innerHTML = `
      <div class="px-parch title-box">이미 저장된 길드가 있어요.<br>새로 시작하면 <b>기존 기록이 지워집니다.</b></div>
      <button class="px-btn px-btn-red title-btn" onclick="TitleUI.gmSelect()">새로 시작하기</button>
      <button class="px-btn title-btn" onclick="TitleUI.back()">돌아가기</button>`;
  } else if (kind === 'gm') {
    const legacy = !!opts.legacy;
    el.innerHTML = `
      <div class="px-parch title-box title-gm">
        <div class="title-h">👤 길드장 선임</div>
        <div class="title-desc">${legacy ? '이 저장 기록에는 길드장 정보가 없어요. 유형을 골라주세요 (진행 상황은 그대로 유지).' : '당신이 바로 새 길드의 길드장입니다. 어떤 과거를 가진 길드장인가요?'}</div>
        ${legacy ? '' : `<div class="title-inputs">
          <label>길드장 이름<input id="gm-input-name" maxlength="10" value="${esc(state.gmName && state.gmName !== '길드장' ? state.gmName : '')}" placeholder="길드장"></label>
          <label>길드 이름<input id="gm-input-guild" maxlength="12" value="" placeholder="미궁 길드"></label></div>`}
        <div class="title-gm-grid">${GM_TYPES.map(t => `
          <button class="px-card title-gm-card ${gmPick === t.id ? 'is-picked' : ''}" onclick="TitleUI.pick('${t.id}')">
            <canvas id="gm-pv-${t.id}" width="36" height="60"></canvas>
            <div class="title-gm-name">${t.icon} ${t.name}</div>
            <div class="title-gm-text">${t.desc}</div>
            <ul>${t.perks.map(p => `<li>${p}</li>`).join('')}</ul>
          </button>`).join('')}</div>
        <button class="px-btn px-btn-gold title-btn" ${gmPick ? '' : 'disabled'} onclick="TitleUI.confirmGm(${legacy})">${gmPick ? `${GM_MAP[gmPick].icon} ${GM_MAP[gmPick].name}(으)로 ${legacy ? '계속하기' : '길드 개업!'}` : '유형을 골라주세요'}</button>
        ${legacy ? '' : '<button class="px-btn title-btn" onclick="TitleUI.back()">돌아가기</button>'}
      </div>`;
    GM_TYPES.forEach(t => drawPortrait($('gm-pv-' + t.id), gmLook(t)));
  } else if (kind === 'settings') {
    const sp = gameSettings.speed;
    el.innerHTML = `
      <div class="px-parch title-box">
        <div class="title-h">⚙️ 설정</div>
        ${[['bgmMuted', 'bgmVol', '배경음', '🎵'], ['muted', 'sfxVol', '효과음', '🔊']].map(([mk, vk, label, ic]) => `
        <div class="title-row"><span>${label}</span><span class="title-vol">
          <input type="range" min="0" max="100" step="5" value="${Math.round(gameSettings[vk] * 100)}" ${gameSettings[mk] ? 'disabled' : ''} oninput="TitleUI.vol('${vk}', this.value)" onchange="TitleUI.volDone('${vk}')">
          <button class="px-btn ${gameSettings[mk] ? '' : 'px-btn-gold'}" onclick="TitleUI.toggle('${mk}')">${gameSettings[mk] ? '🔇 끔' : ic + ' 켬'}</button></span></div>`).join('')}
        <div class="title-row"><span>시작 배속</span><span>${speedUnlocked() ? [1, 2, 4].map(v => `<button class="px-btn ${sp === v ? 'px-btn-gold' : ''}" onclick="TitleUI.speed(${v})">${v}▶</button>`).join(' ') : '<span style="font-size:11px">🔒 1회차 클리어 후 해금</span>'}</span></div>
        <div class="title-row"><span>새 게임 튜토리얼</span><button class="px-btn ${gameSettings.tutorial ? 'px-btn-gold' : ''}" onclick="TitleUI.toggle('tutorial')">${gameSettings.tutorial ? '표시' : '생략'}</button></div>
        <div class="title-row"><span>저장 코드</span><button class="px-btn" onclick="TitleUI.code()">💾 내보내기 · 불러오기</button></div>
        <div class="title-row"><span>저장 데이터</span><button class="px-btn px-btn-red" ${hasSave() ? '' : 'disabled'} onclick="TitleUI.wipeAsk()">🗑️ 삭제</button></div>
      </div>
      <button class="px-btn title-btn" onclick="TitleUI.back()">돌아가기</button>`;
  } else if (kind === 'code') {
    SaveCodeUI.pending = null;
    el.innerHTML = `<div class="px-parch title-box space-y-1" style="text-align:left"><div class="title-h">💾 저장 코드</div>${saveCodeHtml()}</div>
      <button class="px-btn title-btn" onclick="TitleUI.settings()">돌아가기</button>`;
  } else if (kind === 'wipe') {
    el.innerHTML = `
      <div class="px-parch title-box">저장된 길드 기록을 <b>영구히 삭제</b>할까요?<br>되돌릴 수 없습니다.</div>
      <button class="px-btn px-btn-red title-btn" onclick="TitleUI.wipe()">삭제</button>
      <button class="px-btn title-btn" onclick="TitleUI.settings()">취소</button>`;
  }
}

const TitleUI = {
  start() { SoundFX.unlock(); SoundFX.click(); gmPick = null; if (hasSave()) renderTitlePanel('overwrite'); else renderTitlePanel('gm'); },
  gmSelect() { SoundFX.click(); gmPick = null; renderTitlePanel('gm'); },
  pick(id) {
    SoundFX.click();
    // 입력 중이던 이름 유지
    const n = $('gm-input-name'), g = $('gm-input-guild');
    const keep = { n: n ? n.value : '', g: g ? g.value : '' };
    gmPick = id;
    renderTitlePanel('gm', { legacy: titlePanelLegacy });
    if ($('gm-input-name')) $('gm-input-name').value = keep.n;
    if ($('gm-input-guild')) $('gm-input-guild').value = keep.g;
  },
  confirmGm(legacy) {
    if (!gmPick) return;
    SoundFX.fanfare();
    if (legacy) {
      state.gmType = gmPick; state.gmIcon = GM_MAP[gmPick].icon;
      titlePanelLegacy = false;
      saveGame(); hideTitle(); updateHUD();
      pushNews(`${GM_MAP[gmPick].icon} ${GM_MAP[gmPick].name} 출신 길드장으로 등록되었습니다.`);
      return;
    }
    DG.newGame(gmPick, $('gm-input-name').value, $('gm-input-guild').value);
    hideTitle();
  },
  load() {
    SoundFX.unlock(); SoundFX.click();
    agents.length = 0; particles.length = 0; floats.length = 0;
    boot(true);
    if (!state.gmType) { gmPick = null; titlePanelLegacy = true; renderTitlePanel('gm', { legacy: true }); return; }
    hideTitle();
  },
  settings() { SoundFX.click(); renderTitlePanel('settings'); },
  code() { SoundFX.click(); renderTitlePanel('code'); },
  back() { SoundFX.click(); renderTitlePanel('main'); },
  toggle(k) {
    SoundFX.unlock();
    gameSettings[k] = !gameSettings[k];
    if (k === 'muted') state.muted = gameSettings.muted;
    Audio8.applyVolumes(); syncSoundButtons();
    saveSettings(); SoundFX.click(); renderTitlePanel('settings');
  },
  // 음량 막대: 움직이는 동안 바로 반영, 놓으면 저장 (효과음은 놓을 때 한 번 들려줌)
  vol(k, v) { SoundFX.unlock(); gameSettings[k] = v / 100; Audio8.applyVolumes(); },
  volDone(k) { saveSettings(); if (k === 'sfxVol') SoundFX.coin(); },
  speed(v) { gameSettings.speed = v; saveSettings(); SoundFX.click(); renderTitlePanel('settings'); },
  wipeAsk() { SoundFX.click(); renderTitlePanel('wipe'); },
  wipe() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* noop */ }
    state = newState();
    agents.length = 0;
    boot(false);
    SoundFX.dig();
    renderTitlePanel('settings');
  }
};
let titlePanelLegacy = false;

/* ── 타이틀 도트 장면 (320×140, 해 질 녘 길드 앞 거리) — 게임 속 그림(하늘 풍경·지붕·시설·잔디·소품)을 그대로 써서 같은 그림체로 ── */
const titleCv = $('title-scene'), tctx = titleCv.getContext('2d');
const TW = 320, TH = 140, T_GROUND = 124;
const TITLE_WALKERS = [
  { look: { ui: true, seed: 'title-a', color: '#5fbf6f', hair: '#7a4a2e' }, speed: 16, off: 0 },
  { look: { ui: true, seed: 'title-b', color: '#3f7fd0', hair: '#e8e0d0', weapon: 'staff' }, speed: 12, off: 110 },
  { look: { ui: true, seed: 'title-c', color: '#c94a46', hair: '#3a2418', weapon: 'sword' }, speed: 19, off: 200 },
  { look: { ui: true, seed: 'title-d', color: '#e8e8f0', hair: '#f2bd41', weapon: 'sword', cape: '#3566b8', crown: true }, speed: 10, off: 290 }
];
let titleSkyCache = null;
// 하늘 풍경 그림에 노을빛을 입혀 한 번만 만들어 둠
function titleSky() {
  const im = artImage(ART.sky);
  if (!im || !im.naturalWidth) return null;
  if (titleSkyCache && titleSkyCache.im === im) return titleSkyCache.cv;
  const w = im.naturalWidth, h = im.naturalHeight, cv = newCanvas(w, h), c = cv.getContext('2d');
  c.drawImage(im, 0, 0);
  c.globalCompositeOperation = 'source-atop';
  const g = c.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(160,70,120,0.45)'); g.addColorStop(1, 'rgba(40,20,70,0.55)');
  c.fillStyle = g; c.fillRect(0, 0, w, h);
  titleSkyCache = { im, cv };
  return cv;
}
function drawTitleScene(t) {
  const c = tctx;
  c.imageSmoothingEnabled = false;
  // 하늘: 노을 띠 (계단식 그라데이션) + 별 + 달
  const bands = ['#1d1638', '#261b47', '#33215a', '#4a2c6a', '#6b3a78', '#934a76', '#bd5c6c', '#e07a5f', '#f59b62', '#ffbf75'];
  bands.forEach((col, i) => rect(c, 0, i * 10, TW, 10, col));
  rect(c, 0, 100, TW, 40, '#ffbf75');
  for (let i = 0; i < 30; i++) if ((Math.floor(t * 2) + i) % 7) rect(c, Math.floor(hash(i, 31) * TW), Math.floor(hash(i, 32) * 40), 1, 1, '#fff5d6');
  rect(c, 286, 12, 8, 10, '#fff1c4'); rect(c, 285, 13, 10, 8, '#fff1c4'); rect(c, 290, 13, 4, 3, '#ffe3a0'); rect(c, 288, 18, 2, 2, '#ffe3a0');
  // 먼 숲·산·성 (게임 하늘 그림)
  const sky = titleSky();
  if (sky) c.drawImage(sky, -24, T_GROUND - sky.height + 2);
  // 길드 건물: 시설 그림 두 칸 + 지붕
  const GA = ART.ground || {}, FA = ART.facilities || {};
  const rooms = ['tavern', 'guild_reception'].map(id => artImage((FA[id] || {}).bg)).filter(im => im && im.naturalWidth);
  const bw = rooms.reduce((s, im) => s + im.naturalWidth, 0), bx = Math.round((TW - bw) / 2), by = T_GROUND - 54;
  if (rooms.length) {
    rect(c, bx - 3, by - 2, bw + 6, 56, PAL.ink);
    let x = bx; rooms.forEach(im => { c.drawImage(im, x, by); x += im.naturalWidth; });
    rect(c, bx + rooms[0].naturalWidth - 1, by, 2, 54, '#3a2418');
    const rL = artImage(GA.roofL), rM = artImage(GA.roofM), rR = artImage(GA.roofR);
    if (rL && rM && rR && rM.naturalWidth) {
      const x0 = bx - 8, x1 = bx + bw + 8, ry = by - rM.naturalHeight + 2;
      c.save(); c.beginPath(); c.rect(x0 + rL.naturalWidth, ry, x1 - x0 - rL.naturalWidth - rR.naturalWidth, rM.naturalHeight); c.clip();
      for (let xx = x0 + rL.naturalWidth; xx < x1; xx += rM.naturalWidth) c.drawImage(rM, xx, ry);
      c.restore();
      c.drawImage(rL, x0, ry); c.drawImage(rR, x1 - rR.naturalWidth, ry);
      // 지붕 깃발 (펄럭임)
      const fx = bx + Math.round(bw / 2), fl = Math.floor(t * 4) % 2;
      rect(c, fx, ry - 14, 1, 15, PAL.ink);
      rect(c, fx + 1, ry - 14, 9, 5, PAL.sapphireMid); rect(c, fx + 10, ry - 13 + fl, 2, 3, PAL.sapphireMid); rect(c, fx + 3, ry - 13, 3, 2, PAL.goldHi);
    }
  }
  // 땅: 잔디 띠 + 흙길
  rect(c, 0, T_GROUND, TW, TH - T_GROUND, '#6b4a2e');
  for (let i = 0; i < 40; i++) rect(c, Math.floor(hash(i, 41) * TW), T_GROUND + 4 + Math.floor(hash(i, 42) * 12), 2, 1, '#57391f');
  const gim = artImage(GA.grass);
  if (gim && gim.naturalWidth) for (let x = 0; x < TW; x += gim.naturalWidth) c.drawImage(gim, x, T_GROUND - gim.naturalHeight + 3);
  else rect(c, 0, T_GROUND - 2, TW, 3, '#4f9a4a');
  // 길가 소품 (덤불·나무·팻말·상자)
  const lot = (GA.lot || []).map(artImage);
  [[1, 6], [0, 40], [2, 262], [3, 284]].forEach(([i, x]) => { const im = lot[i]; if (im && im.naturalWidth) c.drawImage(im, x, T_GROUND - im.naturalHeight + 1); });
  // 창문 불빛 번짐
  c.globalCompositeOperation = 'lighter';
  [[bx + bw / 2, by + 30, 60]].forEach(([x, y, r]) => {
    const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, 'rgba(255,190,100,0.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2);
  });
  c.globalCompositeOperation = 'source-over';
  // 길을 오가는 모험가들
  TITLE_WALKERS.forEach((w, i) => {
    const span = TW + 40;
    const x = ((t * w.speed + w.off) % span) - 20;
    const dir = i % 2 ? -1 : 1;
    const px = dir > 0 ? x : TW - x;
    drawCharacter(c, w.look, px, T_GROUND + 6, Math.floor(t * 8 + i) % 4, dir);
  });
}
let titleT = 0;
function updateTitle(rdt) {
  titleT += rdt;
  drawTitleScene(titleT);
}
Object.assign(window, { TitleUI, showTitle });
