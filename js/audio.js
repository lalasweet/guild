// audio.js — WebAudio 칩튠: 효과음(SoundFX) + 배경음(Music, 악보는 data/music.js)
// 소리 출력: 효과음 버스(sfxVol) · 배경음 버스(bgmVol) → 스피커. 음량·끄기는 설정(gameSettings)에 저장.


/* ── 공용 오디오 장치 ── */
const Audio8 = (() => {
  let ac = null, gesture = false, sfxBus = null, bgmBus = null, noiseBuf = null;
  const waves = {};
  function ensure() {
    if (!gesture) return null;
    if (!ac) {
      try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; return null; }
      sfxBus = ac.createGain(); sfxBus.connect(ac.destination);
      bgmBus = ac.createGain(); bgmBus.connect(ac.destination);
      applyVolumes();
    }
    if (ac.state === 'suspended' && !document.hidden) ac.resume();
    return ac;
  }
  const cfg = () => (typeof gameSettings !== 'undefined' ? gameSettings : {});
  function applyVolumes() {
    if (!ac) return;
    const s = cfg(), t = ac.currentTime;
    sfxBus.gain.setTargetAtTime(s.muted ? 0 : (s.sfxVol ?? 0.8), t, 0.03);
    bgmBus.gain.setTargetAtTime(s.bgmMuted ? 0 : (s.bgmVol ?? 0.5) * 0.9, t, 0.08);
  }
  // 펄스파(듀티 12.5% · 25%) — 패미컴풍 음색
  function pulse(duty) {
    if (waves[duty]) return waves[duty];
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let k = 1; k < n; k++) im[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
    return (waves[duty] = ac.createPeriodicWave(re, im));
  }
  function noise() {
    if (noiseBuf) return noiseBuf;
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return noiseBuf;
  }
  // 📱 아이폰 무음 스위치(벨소리 끔)를 켜도 소리가 나게 — 오디오 세션을 '재생(playback)' 으로
  //  · iOS 17 이상: navigator.audioSession.type = 'playback'
  //  · 그 아래: 소리 없는 <audio> 를 반복 재생하면 세션이 '재생' 으로 바뀜 (첫 터치 때 시작)
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* 지원 안 함 */ }
  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let keepAlive = null;
  function silentWavUrl() {
    const n = 8000, buf = new ArrayBuffer(44 + n), v = new DataView(buf);
    const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
    str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVE'); str(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    str(36, 'data'); v.setUint32(40, n, true);
    for (let i = 0; i < n; i++) v.setUint8(44 + i, 128);
    return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
  }
  function startKeepAlive() {
    if (!isIOS || navigator.audioSession) return;
    if (!keepAlive) {
      try {
        keepAlive = document.createElement('audio');
        keepAlive.src = silentWavUrl(); keepAlive.loop = true; keepAlive.setAttribute('playsinline', ''); keepAlive.setAttribute('x-webkit-airplay', 'deny');
      } catch (e) { keepAlive = null; return; }
    }
    if (keepAlive.paused && !document.hidden) keepAlive.play().catch(() => { /* 다음 터치 때 다시 */ });
  }
  // 아이폰은 touchend/click 때만 재생을 허락할 때가 있어서, 손을 뗄 때마다 한 번 더 확인
  ['touchend', 'click'].forEach(ev => document.addEventListener(ev, () => {
    gesture = true; startKeepAlive();
    if (ac && ac.state !== 'running' && !document.hidden) ac.resume();
  }, { capture: true, passive: true }));
  // 탭을 숨기면 소리를 멈추고, 돌아오면 다시 재생
  document.addEventListener('visibilitychange', () => {
    if (keepAlive) { if (document.hidden) keepAlive.pause(); else if (gesture) keepAlive.play().catch(() => {}); }
    if (!ac) return;
    if (document.hidden) ac.suspend(); else if (gesture) ac.resume();
  });
  return {
    unlock() { gesture = true; startKeepAlive(); return ensure(); },
    ensure, applyVolumes, pulse, noise,
    get ac() { return ac; }, get sfx() { return sfxBus; }, get bgm() { return bgmBus; }
  };
})();

/* ── 음 하나 / 소음 하나 (효과음·배경음 공용) ── */
function synthTone(bus, freq, t, dur, type, vol, opt = {}) {
  const a = Audio8.ac;
  const o = a.createOscillator(), g = a.createGain();
  if (type === 'p12' || type === 'p25') o.setPeriodicWave(Audio8.pulse(type === 'p12' ? 0.125 : 0.25));
  else o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (opt.slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * opt.slide), t + dur);
  if (opt.vib) {   // 긴 음에 살짝 떨림
    const l = a.createOscillator(), lg = a.createGain();
    l.frequency.value = 5.5; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(freq * 0.006, t + Math.min(0.3, dur));
    l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.05);
  }
  const atk = opt.atk ?? 0.005, sus = opt.sus ?? 0.0001;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + atk);
  if (opt.sus) { g.gain.exponentialRampToValueAtTime(vol * sus, t + Math.min(dur, 0.12)); g.gain.setValueAtTime(vol * sus, t + dur * 0.92); }
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.03);
}
function synthNoise(bus, t, dur, vol, hp, lp) {
  const a = Audio8.ac;
  const s = a.createBufferSource(), g = a.createGain(), f = a.createBiquadFilter();
  s.buffer = Audio8.noise();
  f.type = hp ? 'highpass' : 'lowpass'; f.frequency.value = hp || lp || 1000;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(bus); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
}

/* =========================================================================
   8. 효과음 (WebAudio 칩튠)
   ========================================================================= */
const SoundFX = (() => {
  let lastCoin = 0;
  function tone(freq, dur, type = 'square', vol = 0.05, delay = 0, opt) {
    if (state.muted) return;
    const a = Audio8.ensure(); if (!a) return;
    synthTone(Audio8.sfx, freq, a.currentTime + delay, dur, type, vol, opt);
  }
  function hiss(dur, vol, hp, lp, delay = 0) {
    if (state.muted) return;
    const a = Audio8.ensure(); if (!a) return;
    synthNoise(Audio8.sfx, a.currentTime + delay, dur, vol, hp, lp);
  }
  const seq = (notes, step, type, vol) => notes.forEach((f, i) => f && tone(f, step * 1.6, type, vol, i * step));
  return {
    unlock() { const a = Audio8.unlock(); Music.kick(); return a; },
    coin() { const n = performance.now(); if (n - lastCoin < 140) return; lastCoin = n; tone(988, 0.05, 'p25', 0.04); tone(1319, 0.09, 'p25', 0.035, 0.045); },
    fanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'p25', 0.055, i * 0.09)); tone(262, 0.36, 'triangle', 0.07, 0.27); },
    click() { tone(660, 0.035, 'p12', 0.04); },
    open() { tone(523, 0.05, 'p12', 0.035); tone(784, 0.07, 'p12', 0.03, 0.04); },
    build() { hiss(0.05, 0.05, 0, 900); tone(220, 0.08, 'square', 0.05); tone(330, 0.09, 'square', 0.045, 0.07); tone(440, 0.1, 'triangle', 0.05, 0.14); hiss(0.05, 0.04, 0, 900, 0.14); },
    dig() { hiss(0.18, 0.08, 0, 600); tone(110, 0.12, 'sawtooth', 0.05); tone(82, 0.14, 'sawtooth', 0.05, 0.1); hiss(0.14, 0.06, 0, 400, 0.12); },
    error() { tone(196, 0.08, 'square', 0.045); tone(147, 0.16, 'square', 0.045, 0.08); },
    march() { [392, 392, 523].forEach((f, i) => tone(f, 0.12, 'p25', 0.05, i * 0.12)); hiss(0.08, 0.05, 2000, 0, 0.24); },
    slash() { hiss(0.07, 0.06, 3000); tone(880, 0.05, 'sawtooth', 0.025, 0, { slide: 0.5 }); },
    crit() { hiss(0.12, 0.08, 1500); tone(1320, 0.1, 'p25', 0.04, 0, { slide: 0.4 }); tone(660, 0.12, 'square', 0.035, 0.04, { slide: 0.5 }); },
    hurt() { tone(160, 0.1, 'square', 0.04, 0, { slide: 0.5 }); hiss(0.08, 0.05, 0, 1200, 0.02); },
    heal() { tone(784, 0.07, 'triangle', 0.04); tone(988, 0.07, 'triangle', 0.035, 0.06); tone(1319, 0.12, 'triangle', 0.035, 0.12); },
    victory() { seq([523, 523, 523, 659, 0, 784, 1047], 0.09, 'p25', 0.055); tone(1047, 0.5, 'p25', 0.05, 0.63, { vib: true }); tone(131, 0.9, 'triangle', 0.08, 0.27); },
    defeat() { seq([392, 370, 349, 330], 0.18, 'p25', 0.045); tone(98, 0.8, 'triangle', 0.07, 0.36); },
    levelup() { seq([523, 659, 784, 1047, 1319], 0.06, 'p12', 0.045); },
    // 특별한 손님 도착: hero 영웅(반짝 화음) · peddler 떠돌이 상인(방울) · merc 용병(갑옷 철컥)
    arrive(kind) {
      if (window.BALANCE_SIM) return;
      if (kind === 'hero') { seq([784, 988, 1175, 1568], 0.07, 'p12', 0.04); tone(1568, 0.6, 'sine', 0.02, 0.28, { vib: true }); }
      else if (kind === 'peddler') { [0, 0.12, 0.24].forEach((d, i) => { tone(1760 + i * 120, 0.12, 'sine', 0.025, d); tone(2637 + i * 150, 0.08, 'sine', 0.012, d); }); }
      else { hiss(0.05, 0.04, 2500); tone(520, 0.06, 'square', 0.02); tone(740, 0.05, 'square', 0.015, 0.05); }
    }
  };
})();

/* =========================================================================
   환경음 — 카메라가 보는 구역에 따라 바뀌는 은은한 소리 (효과음 음량을 따름)
   · 바탕 소리: 걸러 낸 잡음(웅성임·바람·동굴 울림)을 계속 깔고 구역마다 음색만 바꿈
   · 띄엄띄엄: 지상 상권 동전·새소리/밤 귀뚜라미 · 생활 구역 장작 · 마탑 반짝임 · 단련장 쇠 소리 · 심층 물방울
   ========================================================================= */
const Ambience = (() => {
  // 구역별 바탕 소리 (필터 종류·주파수·음량) · 띄엄띄엄 소리 간격(초)
  const ZONES = {
    ground:   { type: 'bandpass', f: 520,  q: 0.7, vol: 0.022, every: [1.2, 3.5] },
    living:   { type: 'lowpass',  f: 380,  q: 0.5, vol: 0.016, every: [0.5, 2.2] },
    mana:     { type: 'bandpass', f: 2400, q: 2.0, vol: 0.010, every: [0.9, 2.8] },
    training: { type: 'lowpass',  f: 260,  q: 0.6, vol: 0.020, every: [1.6, 4.5] },
    abyss:    { type: 'lowpass',  f: 160,  q: 1.2, vol: 0.024, every: [1.4, 4.0], drone: 55 }
  };
  let bed = null, zoneId = null, wait = 1, guestT = 0;
  function makeBed(a) {
    const src = a.createBufferSource(); src.buffer = Audio8.noise(); src.loop = true;
    const f = a.createBiquadFilter(), g = a.createGain();
    g.gain.value = 0;
    src.connect(f); f.connect(g); g.connect(Audio8.sfx); src.start();
    const o = a.createOscillator(), og = a.createGain();   // 심층 저음 울림
    o.type = 'sine'; o.frequency.value = 55; og.gain.value = 0;
    o.connect(og); og.connect(Audio8.sfx); o.start();
    return { f, g, og, o };
  }
  const hour = () => ((typeof state !== 'undefined' ? state.time : 0) % 1) * 24;
  const night = () => { const h = hour(); return h < 5.5 || h >= 20; };
  // 화면 가운데가 있는 층 → 구역
  function viewZone() {
    const wy = cam.y + viewH / cam.zoom / 2;
    const f = Math.max(0, Math.min(FLOORS - 1, Math.floor((wy - G.skyH) / TILE_H)));
    return zoneOfFloor(f).id;
  }
  const groundVisible = () => { const top = cam.y, bot = cam.y + viewH / cam.zoom; return floorTop(GROUND) < bot && floorTop(GROUND + 1) > top; };
  // 띄엄띄엄 소리
  function blip(z, a) {
    const t = a.currentTime + 0.02, bus = Audio8.sfx, r = Math.random;
    switch (z) {
      case 'ground':
        if (night()) { for (let i = 0; i < 3; i++) synthTone(bus, 4200 + r() * 300, t + i * 0.07, 0.04, 'sine', 0.008); }   // 귀뚜라미
        else if (r() < 0.45) { const f = 2600 + r() * 900; synthTone(bus, f, t, 0.07, 'sine', 0.01, { slide: 1.25 }); synthTone(bus, f * 1.1, t + 0.1, 0.06, 'sine', 0.008, { slide: 0.85 }); }   // 새
        else if (r() < 0.6) synthTone(bus, 1900 + r() * 400, t, 0.05, 'p25', 0.008);   // 동전 짤랑
        else for (let i = 0; i < 2 + (r() * 3 | 0); i++) synthNoise(bus, t + i * 0.09, 0.06, 0.012, 0, 700 + r() * 500);   // 말소리 웅성
        break;
      case 'living': synthNoise(bus, t, 0.02 + r() * 0.03, 0.02 + r() * 0.015, 1500); break;   // 장작 타닥
      case 'mana': { const f = [1568, 1760, 2093, 2349, 2637][r() * 5 | 0]; synthTone(bus, f, t, 0.5, 'sine', 0.008, { atk: 0.02 }); synthTone(bus, f * 1.5, t + 0.08, 0.4, 'sine', 0.004, { atk: 0.02 }); break; }   // 마력 반짝임
      case 'training': { const f = 820 + r() * 500; synthTone(bus, f, t, 0.18, 'square', 0.007); synthTone(bus, f * 1.41, t, 0.14, 'triangle', 0.009); synthNoise(bus, t, 0.03, 0.02, 3000); break; }   // 쇠 부딪힘
      case 'abyss': { const f = 900 + r() * 700; synthTone(bus, f, t, 0.12, 'sine', 0.016, { slide: 1.8, atk: 0.003 }); synthTone(bus, f * 0.5, t + 0.25 + r() * 0.2, 0.3, 'sine', 0.004, { slide: 1.4 }); break; }   // 물방울 + 메아리
    }
  }
  return {
    // 매 프레임: active = 길드 화면(타이틀·전투·시상식이 아님)
    update(dt, active) {
      const a = Audio8.ac; if (!a || a.state !== 'running') return;
      if (!bed) bed = makeBed(a);
      const t = a.currentTime;
      if (!active || state.muted) { bed.g.gain.setTargetAtTime(0, t, 0.3); bed.og.gain.setTargetAtTime(0, t, 0.3); zoneId = null; return; }
      const z = viewZone(), Z = ZONES[z] || ZONES.ground;
      if (z !== zoneId) {
        zoneId = z;
        bed.f.type = Z.type; bed.f.frequency.setTargetAtTime(Z.f, t, 0.4); bed.f.Q.setTargetAtTime(Z.q, t, 0.4);
        bed.og.gain.setTargetAtTime(Z.drone ? 0.014 : 0, t, 0.6);
        wait = Math.min(wait, 0.6);
      }
      // 밤에는 지상 웅성임을 줄임
      bed.g.gain.setTargetAtTime(Z.vol * (z === 'ground' && night() ? 0.45 : 1), t, 0.5);
      if (Z.drone) bed.o.frequency.setTargetAtTime(Z.drone + Math.sin(t * 0.3) * 2, t, 0.5);
      if ((wait -= dt) <= 0) { wait = Z.every[0] + Math.random() * (Z.every[1] - Z.every[0]); blip(z, a); }
      guestT -= dt;
    },
    // 손님이 들어올 때 문 종 (지상층이 보일 때만, 너무 잦지 않게)
    guest() {
      if (state.muted || guestT > 0 || typeof cam === 'undefined' || !groundVisible()) return;
      const a = Audio8.ensure(); if (!a || window.BALANCE_SIM) return;
      guestT = 4;
      const t = a.currentTime + 0.01;
      synthTone(Audio8.sfx, 1319, t, 0.35, 'sine', 0.018, { atk: 0.003 }); synthTone(Audio8.sfx, 1047, t + 0.12, 0.45, 'sine', 0.015, { atk: 0.003 });
    }
  };
})();

/* =========================================================================
   배경음 — 악보(data/music.js)를 조금 앞서 예약하며 반복 재생
   ========================================================================= */
const Music = (() => {
  const MDATA = GAME_DATA.music || { tracks: {}, playlists: {} };
  const NOTE_IX = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  const freqOf = m => 440 * Math.pow(2, (m - 69) / 12);
  function midiOf(name) {
    const m = /^([A-G])(#|b)?(-?\d)$/.exec(name);
    if (!m) return null;
    return 12 * (+m[3] + 1) + NOTE_IX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
  }
  function chordOf(name) {
    const m = /^([A-G])(#|b)?(m)?(7)?$/.exec(name) || ['', 'C'];
    const root = NOTE_IX[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    const tones = [0, m[3] ? 3 : 4, 7];
    if (m[4]) tones.push(m[3] ? 10 : 10);
    return { root, tones };
  }
  // 반주 생성: 화음 → 베이스·반주 음 (한 마디 = 8칸)
  const BASS = {
    oompah: (c, b) => [[0, b, 1], [2, b + 7 - 12, 1], [4, b, 1], [6, b + 7 - 12, 1]],
    drive: (c, b) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [i, b + (i % 2 ? 12 : 0), 1]),
    arp: (c, b) => [0, 2, 4, 6].map((s, i) => [s, b + [0, c.tones[2], 12, c.tones[2]][i], 2]),
    march: (c, b) => [[0, b, 3], [4, b + 7 - 12, 3]]
  };
  const HARM = {
    offbeat: (c, r) => [1, 3, 5, 7].map(s => [s, c.tones.slice(1).map(t => r + t), 0.6]),
    arp: (c, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(s => [s, [r + c.tones[s % 3] + (s >= 4 ? 12 : 0)], 1]),
    pad: (c, r) => [[0, c.tones.map(t => r + t), 8]],
    none: () => []
  };
  const cache = {};
  function compile(id) {
    if (cache[id]) return cache[id];
    const tr = MDATA.tracks[id]; if (!tr) return null;
    const bars = tr.chords.length, len = bars * 8, at = Array.from({ length: len }, () => []);
    // 주선율
    const tok = tr.lead.split(/\s+/).filter(x => x && x !== '|');
    if (tok.length !== len) console.warn(`[music] ${id}: 주선율 ${tok.length}칸 (화음 ${bars}마디 = ${len}칸이어야 함)`);
    tok.forEach((t, i) => {
      if (i >= len || t === '-' || t === '.') return;
      const m = midiOf(t); if (m == null) { console.warn(`[music] ${id}: 알 수 없는 음 ${t}`); return; }
      let d = 1; while (tok[i + d] === '-') d++;
      at[i].push({ ch: 'lead', f: freqOf(m), d });
    });
    // 베이스·반주
    tr.chords.forEach((cn, bi) => {
      const c = chordOf(cn), b = 48 + c.root - (c.root > 3 ? 12 : 0), r = 60 + c.root - (c.root > 7 ? 12 : 0);
      (BASS[tr.bass] || BASS.oompah)(c, b).forEach(([s, m, d]) => at[bi * 8 + s].push({ ch: 'bass', f: freqOf(m), d }));
      (HARM[tr.harm] || HARM.none)(c, r).forEach(([s, ms, d]) => ms.forEach(m => at[bi * 8 + s].push({ ch: 'harm', f: freqOf(m), d, n: ms.length })));
    });
    // 북
    const dr = (tr.drums || '').split(/\s+/).filter(x => x && x !== '|');
    if (dr.length) for (let i = 0; i < len; i++) { const d = dr[i % dr.length]; if (d !== '.') at[i].push({ ch: d }); }
    return (cache[id] = { id, step: 60 / tr.bpm / 2, len, at, vol: tr.vol ?? 1, name: tr.name });
  }
  // 악기 소리
  function play(ev, t, step, vol) {
    const bus = Audio8.bgm, dur = ev.d * step;
    switch (ev.ch) {
      case 'lead': synthTone(bus, ev.f, t, dur * 0.95, 'p25', 0.07 * vol, { sus: 0.6, atk: 0.006, vib: ev.d >= 4 }); break;
      case 'bass': synthTone(bus, ev.f, t, Math.min(dur * 0.9, 0.5), 'triangle', 0.16 * vol, { sus: 0.8, atk: 0.004 }); break;
      case 'harm': synthTone(bus, ev.f, t, dur * 0.9, 'p12', (0.045 / Math.sqrt(ev.n || 1)) * vol, { sus: ev.d >= 4 ? 0.7 : 0.3, atk: ev.d >= 4 ? 0.05 : 0.004 }); break;
      case 'k': synthTone(bus, 140, t, 0.12, 'sine', 0.22 * vol, { slide: 0.3, atk: 0.002 }); break;
      case 's': synthNoise(bus, t, 0.12, 0.09 * vol, 1200); break;
      case 'h': synthNoise(bus, t, 0.035, 0.035 * vol, 7000); break;
    }
  }
  let want = null, cur = null, pos = 0, nextT = 0, timer = null, listKey = null, listIx = 0;
  const LOOK = 0.3;
  function tick() {
    const a = Audio8.ac; if (!a || a.state !== 'running') return;
    if (!cur || (want && want !== cur.listId)) { start(want); if (!cur) return; }
    if (nextT < a.currentTime) nextT = a.currentTime + 0.05;
    const quiet = typeof gameSettings !== 'undefined' && gameSettings.bgmMuted;
    while (nextT < a.currentTime + LOOK) {
      if (!quiet) cur.at[pos].forEach(ev => play(ev, nextT, cur.step, cur.vol));
      nextT += cur.step;
      if (++pos >= cur.len) {
        pos = 0;
        // 재생 목록이면 한 바퀴마다 다음 곡
        const pl = MDATA.playlists[cur.listId];
        if (pl && pl.length > 1) { listIx = (listIx + 1) % pl.length; const nx = compile(pl[listIx]); if (nx) cur = Object.assign(nx, { listId: cur.listId }), nextT += cur.step * 2; }
      }
    }
  }
  function start(id) {
    if (!id) { cur = null; return; }
    const pl = MDATA.playlists[id];
    if (pl) { if (listKey !== id) { listKey = id; listIx = 0; } }
    const tr = compile(pl ? pl[listIx % pl.length] : id);
    if (!tr) { cur = null; return; }
    cur = Object.assign(tr, { listId: id });
    pos = 0;
    const a = Audio8.ac;
    // 바꿀 때: 남은 예약음이 끝나도록 잠깐 쉬었다가 시작
    nextT = Math.max(nextT, a.currentTime) + 0.25;
  }
  return {
    // 원하는 곡 지정 (같은 곡이면 그대로 이어 재생). null = 멈춤
    want(id) { want = id; if (!id) cur = null; },
    kick() { if (!timer) timer = setInterval(tick, 60); },
    get current() { return cur && cur.name; },
    compile
  };
})();
