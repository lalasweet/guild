// main.js — 부팅 & 메인 루프


/* =========================================================================
   17. 부팅 & 메인 루프
   ========================================================================= */
function boot(tryLoad) {
  const loaded = tryLoad && loadGame();
  agents.length = 0;
  recomputeLayout({ silent: true });
  state.exclusives.forEach(e => { if (!e.away) spawnExclAgent(e); });
  const kept = loaded ? restoreAgents(state.savedAgents) : 0;   // 💾 저장할 때 머물던 손님·용병·상인
  mercTimer = MERC_VISIT.firstSpawnSec;
  resizeCanvas();
  cam.zoom = viewW < 640 ? 1.0 : 1.5;
  focusCameraZone('top');
  cam.y = Math.max(0, cam.y);
  updateZoomUI();
  speed = gameSettings.speed || 1;
  if (speed > 1 && !speedUnlocked()) speed = 1;   // 배속은 2회차부터
  [0, 1, 2, 4].forEach(v => $('spd-' + v).classList.toggle('px-btn-gold', v === speed));
  if (loaded) state.muted = gameSettings.muted;
  syncSoundButtons();
  updateHUD(); updateDockBadges(); renderTutorial();
  if (loaded) pushNews(`💾 ${state.guildName}의 저장 기록을 불러왔습니다. 어서 오세요, ${state.gmName || '길드장'}님!${kept ? ` (머물던 손님 ${kept}명이 그대로 있어요)` : ''}`);
}
// 테스트·디버그용 핸들 (콘솔에서 __dgs.state 확인 가능)
window.__dgs = { get state() { return state; }, cam, agents, get layout() { return layoutStats; }, get nav() { return nav; }, cellX, floorTop };
drawLeonPortrait();
document.addEventListener('pointerdown', () => SoundFX.unlock(), { once: true, capture: true });
// 시작은 항상 타이틀 화면. 저장이 있으면 뒤 배경으로 그 길드를 보여줌 (시간은 멈춤)
boot(true);
showTitle();
window.addEventListener('resize', resizeCanvas);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { staticDirty = true; });
// 타이틀에서 아직 길드장을 고르지 않은 새 상태는 저장하지 않음
const autoSave = () => { if (!inTitle || state.gmType) saveGame(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) autoSave(); });
window.addEventListener('beforeunload', autoSave);

// 지금 화면에 맞는 배경음 (data/music.js)
function musicForScene() {
  if (inTitle) return 'title';
  if (ceremony) return 'ceremony';
  if (B) return B.ended ? null : B.st.kind === 'boss' ? 'boss' : 'battle';   // 결과가 뜨면 승리·패배 음만
  return 'guild';
}
let last = performance.now(), hudT = 0, saveT = 0;
function frame(now) {
  const rdt = Math.min(0.05, (now - last) / 1000);
  last = now;
  Music.want(musicForScene());
  Ambience.update(rdt, !inTitle && !ceremony && !B);
  try {
    if (inTitle) {
      // 타이틀: 게임 시간은 멈추고 배경 카메라만 천천히 흐름
      updateTitle(rdt);
      cam.x += Math.sin(performance.now() / 4000) * 6 * rdt; clampCam();
      render();
    } else {
      update(rdt);
      render();
    }
  } catch (err) { console.error(err); }
  if (inTitle) { requestAnimationFrame(frame); return; }
  hudT += rdt; saveT += rdt;
  if (hudT > 0.25) {
    hudT = 0; updateHUD(); checkPromotion(); updateDockBadges();
    const open = !$('modal-overlay').classList.contains('hidden');
    if (open && modalRefresher === renderSubjugation && (state.expRest > 0 || subjRestShown)) {
      const body = $('modal-body'), st = body.scrollTop;
      renderSubjugation(); body.scrollTop = st;
    }
    // 용병단 창: 머무는 용병 목록이 바뀌면 자동 갱신
    if (open && modalRefresher === renderExclusive && mercSig() !== mercModalSig) {
      const body = $('modal-body'), st = body.scrollTop;
      renderExclusive(); body.scrollTop = st;
    }
  }
  // 떠돌이 상인 좌판: 상인이 떠나면 닫기
  if (hudT === 0 && !$('modal-overlay').classList.contains('hidden') && modalRefresher === renderPeddler && !(peddlerAgent() && peddlerAgent().stayLeft > 0)) { closeModal(); showToast('🧳 상인이 좌판을 걷었어요'); }
  if (saveT > 15) { saveT = 0; saveGame(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
