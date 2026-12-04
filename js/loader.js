// loader.js — data/*.js 를 읽은 뒤 게임 스크립트를 순서대로 실행
// index.html 을 더블클릭해도 실행됩니다 (서버 불필요).
// 새 데이터 파일이나 JS 파일을 추가하면 아래 두 목록에 이름을 넣어 주세요.
// (tools/build.ps1 · tools/build.py 도 이 목록을 그대로 읽어 한 파일로 합칩니다)
(function () {
  'use strict';

  const DATA_FILES = ['config', 'facilities', 'combos', 'decorations', 'expeditions', 'guests', 'heroes', 'classes', 'rivals', 'chats', 'guildmasters', 'manage', 'quests', 'art', 'charbase', 'monsters', 'battleart', 'gearart', 'music'];
  const SCRIPT_FILES = ['js/data.js', 'js/pixel.js', 'js/core.js', 'js/bake.js', 'js/sprites.js', 'js/audio.js', 'js/sim.js', 'js/battle.js', 'js/manage.js', 'js/quests.js', 'js/render.js', 'js/build.js', 'js/ui.js', 'js/title.js', 'js/main.js'];

  window.GAME_DATA = {};
  let firstError = null;
  // 문법 오류는 onerror 로 잡히지 않아서 전역 에러로 파일명·줄 번호를 기록
  window.addEventListener('error', e => {
    if (!firstError && e.filename) firstError = `${e.filename.split('/').slice(-2).join('/')} ${e.lineno}번째 줄: ${e.message}`;
  });

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src + (window.GAME_VER ? '?v=' + window.GAME_VER : '');   // 버전이 바뀌면 휴대폰도 새 파일을 받음
      s.async = false;
      s.onload = resolve;
      s.onerror = () => reject(new Error(`${src} 파일을 찾을 수 없습니다`));
      document.body.appendChild(s);
    });
  }

  function showError(msg) {
    const box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#16101d;padding:16px';
    box.innerHTML = `<div style="max-width:560px;background:#f4e7c8;color:#241724;border:3px solid #241724;border-radius:6px;padding:16px;font-size:13px;line-height:1.6">
      <b style="font-size:15px">⚠️ 게임을 불러오지 못했어요</b><br><br>
      <code style="white-space:pre-wrap;word-break:break-all">${String(msg).replace(/</g, '&lt;')}</code><br><br>
      최근에 고친 파일을 확인하거나, 백업해 둔 같은 이름의 파일로 되돌려 보세요.<br>
      데이터 파일은 '=' 뒤가 순수 JSON이어야 해요 (마지막 항목 뒤 쉼표·주석 금지).</div>`;
    document.body.appendChild(box);
  }

  (async () => {
    try {
      for (const name of DATA_FILES) {
        await loadScript(`data/${name}.js`);
        if (!window.GAME_DATA[name]) throw new Error(firstError || `data/${name}.js 안에 GAME_DATA.${name} 가 없습니다`);
      }
      for (const src of SCRIPT_FILES) {
        await loadScript(src);
        if (firstError) throw new Error(firstError);
      }
    } catch (err) {
      console.error(err);
      showError(err.message || err);
    }
  })();
})();
