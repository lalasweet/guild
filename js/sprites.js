// sprites.js — 캐릭터 도트 스프라이트 (직접 찍은 16×16 도트 data/charbase.js 우선 · 없으면 레퍼런스 모음 34명 · data/charsprites.js · 가로 1.5배·세로 1.65배로 키움 · 걷기 · 좌우 반전 캐시)
// 손님/용병/영웅 모두 이 함수 하나로 그립니다. 모양은 아래 옵션으로 결정돼요.
//   color/hi: 옷 색 · hair: 머리 색 · style: 머리 모양 0~3 · hat: 모자 · pack: 등짐
//   weapon: sword/axe/bow/staff/mace/dagger/fist · cape: 망토 색 · crown: 영웅 왕관
//   sprite: 그림 캐릭터 id (data/art.js 의 characters) · cloth: 그림 속 초록 옷을 칠할 색
//   그림이 있으면 그림을, 없으면 아래 코드 도트를 씁니다.


const SPR_W = 20, SPR_H = 32;          // 스프라이트 캔버스 크기 (발바닥 = 30행, 중심 x = 10)
const SPR_FOOT = 30, SPR_CX = 10;
const SKIN = PAL.skin, SKIN_SH = '#d99d74', SKIN_DK = '#b8765a', BLUSH = '#f0a08a', SHOE = '#2c1a14', BELT = '#4a2c1f', PANTS = '#3a3550';
const spriteCache = new Map();

// ── 레퍼런스 모음 도트 (data/charsprites.js) — 원본 도트를 그대로 키워서 씁니다 (가로 1.5배 · 세로 1.65배, example_1 과 같은 비율)
// 손님·용병은 후보 중 하나를 고르고(같은 사람은 늘 같은 모습), 영웅은 정해진 도트를 씁니다.
const CHS = () => GAME_DATA.charsprites || { sprites: [], heroes: {}, classes: {}, guests: [] };
const WEAPON_CLASS = { sword: 'warrior', axe: 'warrior', bow: 'ranger', staff: 'mage', mace: 'cleric', fist: 'fighter', dagger: 'ranger' };
const strHash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
// 겉모습 정보 → 스프라이트 번호
function refSpriteOf(o) {
  const D = CHS();
  if (o.ref != null) return o.ref;
  if (o.heroId && D.heroes[o.heroId] != null) return D.heroes[o.heroId];
  if (o.role === 'peddler' && D.peddler != null) return D.peddler;
  const pool = (o.weapon && D.classes[WEAPON_CLASS[o.weapon]]) || D.guests;
  if (!pool || !pool.length) return 0;
  return pool[strHash(o.seed || [o.hair, o.cloth, o.color, o.style, o.hat, o.lookId].join('|')) % pool.length];
}
const KEYS36 = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
const hexRgb = h => { let s = h.replace('#', ''); if (s.length < 6) s = [...s.slice(0, 3)].map(ch => ch + ch).join(''); const n = parseInt(s.slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
// 도트 색 분류: K 그대로(외곽선·피부·머리·신발·무기) · U 윗옷 · L 아랫옷 — 모양은 그대로 두고 옷만 칠하기 위해
function clothClasses(sp) {
  if (sp._cls) return sp._cls;
  const w = sp.rows[0].length, h = sp.rows.length, headRows = Math.round(h * 0.47), split = headRows + (h - 2 - headRows) * 0.55;
  const st = sp.pal.map(() => ({ n: 0, y: 0, head: 0, body: 0, foot: 0 }));
  sp.rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.') return;
    const s = st[KEYS36.indexOf(ch)];
    s.n++; s.y += y;
    if (y < headRows) s.head++;
    else if (Math.abs(x - sp.cx) <= 4) s.body++;
    if (y >= h - 2) s.foot++;
  }));
  sp._cls = sp.pal.map((hex, i) => {
    const s = st[i], [hh, ss, ll] = rgbToHsl(...hexRgb(hex));
    if (!s.n || ll < 0.1) return 'K';                                                       // 외곽선
    if (hh >= 8 && hh <= 42 && ss >= 0.3 && ll >= 0.55 && ll <= 0.92) return 'K';          // 피부
    if (s.head / s.n > 0.5 || s.foot / s.n > 0.5 || s.body / s.n < 0.6) return 'K';        // 머리·신발·무기
    return s.y / s.n < split ? 'U' : 'L';
  });
  return sp._cls;
}
// 원본 명암을 살려 목표 색으로
function tintTo(src, mean, target) {
  const [, , sl] = rgbToHsl(...hexRgb(src)), [th, ts, tl] = rgbToHsl(...hexRgb(target));
  const l = clamp(tl + (sl - mean) * 1.1, 0.06, 0.94);
  return rgbHex(...hslToRgb(th, Math.min(1, ts * (l > 0.82 ? 0.75 : 1)), l));
}
// 팔레트 → 우리 복장 색 (윗옷 = 옷 색, 아랫옷 = 영웅은 망토 색 · 그 외 가죽 갈색)
function outfitPalette(sp, o) {
  const cls = clothClasses(sp), up = o.color, lo = o.cape || o.pants || '#5c4636';
  if (!up) return sp.pal.map(h => '#' + h);
  const mean = r => { const ls = sp.pal.filter((_, i) => cls[i] === r).map(h => rgbToHsl(...hexRgb(h))[2]); return ls.length ? ls.reduce((a, b) => a + b, 0) / ls.length : 0.5; };
  const mu = mean('U'), ml = mean('L');
  return sp.pal.map((h, i) => cls[i] === 'U' ? tintTo(h, mu, up) : cls[i] === 'L' ? tintTo(h, ml, lo) : '#' + h);
}
// ── 직접 찍은 16×16 도트 (data/charbase.js) — 있으면 이걸 우선 씁니다. 머리·윗옷·아랫옷 색만 사람마다 바꿔 칠함
const CB = () => GAME_DATA.charbase || { bases: [] };
const seedOf = o => o.seed || [o.hair, o.cloth, o.color, o.style, o.hat, o.lookId, o.heroId].join('|');
function baseIdxOf(o) {
  const B = CB().bases;
  if (!B || !B.length) return -1;
  // 영웅: 전용 도트(fixed)가 있으면 항상 그것
  if (o.heroId) { const hi = B.findIndex(b => b.hero === o.heroId); if (hi >= 0) return hi; }
  if (o.ref != null) return -1;
  if (o.base != null) return o.base;
  const role = (o.weapon && WEAPON_CLASS[o.weapon]) || 'guest';
  let pool = B.map((b, i) => i).filter(i => !B[i].use || B[i].use.includes(role));
  if (!pool.length) pool = B.map((b, i) => i);
  return pool[strHash('b' + seedOf(o)) % pool.length];
}
// 몸 도트 위에 무기 그림을 겹침 (용병·영웅 — weapon 이 있을 때만)
// 전사 전용 도트(검이 직접 그려짐)에서 검만 지우는 자리 — 🪓 도끼 전사용 [x, y0, y1]
const OWN_SWORD_PX = [[14, 0, 14], [15, 0, 14], [13, 12, 12]];
function withWeapon(b, weapon) {
  const wp = weapon && (CB().weapons || {})[weapon];
  const swap = wp && !b.fixed && b.ownWeapon && weapon === 'axe' && (b.use || []).includes('warrior');
  if (!wp || b.fixed || (b.ownWeapon && !swap)) return b.rows;   // 영웅·용병 전용 도트(ownWeapon)는 무기까지 직접 그려져 있음
  const g = b.rows.map(r => [...r]);
  if (swap) OWN_SWORD_PX.forEach(([x, y0, y1]) => { for (let y = y0; y <= y1; y++) if (g[y] && x < g[y].length) g[y][x] = '.'; });
  wp.rows.forEach((r, dy) => [...r].forEach((ch, dx) => {
    const x = wp.at[0] + dx, y = wp.at[1] + dy;
    if (ch !== '.' && g[y] && x >= 0 && x < g[y].length) g[y][x] = ch;
  }));
  return g.map(r => r.join(''));
}
// 도트 한 장의 색 정보 (도트마다 따로 정하지 않으면 공용 keys/pal/roles)
const baseInfo = b => ({ keys: b.keys || CB().keys || KEYS36, pal: b.pal || CB().pal, roles: b.roles || CB().roles });
function bottomOf(o) {
  if (o.cape) return o.cape;
  if (o.pants) return o.pants;
  const list = CB().bottoms || ['#5c4636'];
  return list[strHash('p' + seedOf(o)) % list.length];
}
function basePalette(bs, o) {
  if (bs.fixed) return bs.pal.map(h => '#' + h);   // 영웅: 고유 색 그대로
  const b = baseInfo(bs), target = { hair: o.hair, top: o.color, bottom: bottomOf(o) };
  const mean = r => { const ls = b.pal.filter((_, i) => b.roles[i] === r).map(h => rgbToHsl(...hexRgb(h))[2]); return ls.length ? ls.reduce((a, c) => a + c, 0) / ls.length : 0.5; };
  const m = { hair: mean('hair'), top: mean('top'), bottom: mean('bottom') };
  return b.pal.map((h, i) => { const r = b.roles[i]; return target[r] && !o.keepOutfit ? tintTo(h, m[r], target[r]) : '#' + h; });
}
function buildSprite(o, frame) {
  const bi = baseIdxOf(o), base = bi >= 0 ? CB().bases[bi] : null;
  const D = CHS(), sp = base ? { rows: withWeapon(base, o.weapon), cx: base.cx } : D.sprites[refSpriteOf(o)] || D.sprites[0];
  const sx = base ? sprScale(o) : D.scaleX || 1.5, sy = base ? sprScale(o) : D.scaleY || 1.65;
  const w = sp.rows[0].length, h = sp.rows.length;
  const W = Math.round(w * sx), H = Math.round(h * sy);
  const top = o.crown && !(base && base.fixed) && (base ? CB().crown : D.crown) ? 3 : 0;   // 금관 자리 (영웅 전용 도트는 생략)
  const g = Array.from({ length: H + top }, () => new Array(W).fill(null));
  const pal = base ? basePalette(base, o) : o.keepOutfit ? sp.pal.map(h => '#' + h) : outfitPalette(sp, o);
  const keys = base ? baseInfo(base).keys : KEYS36;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = sp.rows[Math.min(h - 1, Math.floor((y + 0.5) / sy))][Math.min(w - 1, Math.floor((x + 0.5) / sx))];
    if (ch !== '.') g[y + top][x] = pal[keys.indexOf(ch)];
  }
  const cx = Math.floor((sp.cx + 0.5) * sx);
  // 걷기: 한쪽 발(아래 4줄)을 한 칸 들어 올림
  if (frame === 1 || frame === 3) {
    const x0 = frame === 1 ? 0 : cx, x1 = frame === 1 ? cx : W, bottom = H + top - 1;
    for (let x = x0; x < x1; x++) { for (let y = bottom - 3; y <= bottom; y++) g[y - 1][x] = g[y][x] || (y === bottom - 3 ? g[y - 1][x] : null); g[bottom][x] = null; }
  }
  // 영웅 금관 (머리 꼭대기 위)
  if (top) {
    let head = top; while (head < H + top && !g[head].slice(cx - 2, cx + 3).some(Boolean)) head++;
    const y1 = head - 1, y0 = head - 2;
    const put = (x, y, c) => { if (x >= 0 && x < W && y >= 0) g[y][x] = c; };
    for (let x = cx - 2; x <= cx + 2; x++) put(x, y1, PAL.goldMid);
    put(cx - 2, y0, PAL.goldMid); put(cx, y0, PAL.goldHi); put(cx + 2, y0, PAL.goldMid); put(cx, y1, PAL.rubyHi);
    [[cx - 3, y1], [cx + 3, y1], [cx - 3, y0], [cx + 3, y0], [cx - 1, y0], [cx + 1, y0]].forEach(([x, y]) => { if (x >= 0 && x < W && !g[y][x]) g[y][x] = PAL.ink; });
    for (let x = cx - 2; x <= cx + 2; x += 2) if (y0 - 1 >= 0 && !g[y0 - 1][x]) g[y0 - 1][x] = PAL.ink;
  }
  // 검은 테두리 (outline 칸 두께 · 0 = 없음): 몸 바깥 빈칸 중 몸에 닿은 칸을 잉크색으로, 두께만큼 반복
  const t = outlineOf(o);
  const GW = W + t * 2, GH = H + top + t * 2;
  let gg = g;
  if (t) {
    gg = Array.from({ length: GH }, (_, y) => Array.from({ length: GW }, (_, x) => (g[y - t] && g[y - t][x - t]) || null));
    for (let pass = 0; pass < t; pass++) {
      const add = [];
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        if (gg[y][x]) continue;
        if ((gg[y - 1] && gg[y - 1][x]) || (gg[y + 1] && gg[y + 1][x]) || gg[y][x - 1] || gg[y][x + 1]) add.push([x, y]);
      }
      add.forEach(([x, y]) => { gg[y][x] = OUTLINE_INK; });
    }
  }
  const cv = newCanvas(GW, GH), c = cv.getContext('2d');
  for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) if (gg[y][x]) { c.fillStyle = gg[y][x]; c.fillRect(x, y, 1, 1); }
  cv.foot = H + top - 1 + t; cv.cx = cx + t;
  return cv;
}
const OUTLINE_INK = '#1a1020';
// 도트 배율·외곽선: 게임 화면은 scale/outline(작게), 타이틀·초상화(o.ui)는 uiScale/uiOutline(크게)
const sprScale = o => (o.ui ? CB().uiScale || CB().scale || 2 : CB().scale || 2);
const outlineOf = o => (o.outline != null ? o.outline : o.ui ? (CB().uiOutline ?? CB().outline ?? 0) : CB().outline || 0);
function spriteKeyOf(o) {
  const bi = baseIdxOf(o);
  if (bi >= 0) return 'base' + bi + '|s' + sprScale(o) + '|' + (o.crown ? 1 : 0) + '|' + (o.weapon || '') + '|o' + outlineOf(o) + '|' + (o.keepOutfit ? 'orig' : [o.hair, o.color, bottomOf(o)].join(','));
  return 'ref' + refSpriteOf(o) + '|' + (o.crown ? 1 : 0) + '|' + (o.keepOutfit ? 'orig' : [o.color, o.cape, o.pants].join(','));
}

/* ── 그림 캐릭터 (tools/pixelizer.html 로 만든 PNG · 오른쪽을 보는 서 있는 모습 1장, 맨 아래 줄 = 발바닥)
   옷은 초록색(#00C000 계열)으로 그려 두면 게임이 cloth 색으로 바꿔 칠합니다 (명암은 유지) */
const charArt = id => (id ? artImage(((typeof ART !== 'undefined' && ART.characters) || {})[id]) : null);
function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function hslToRgb(h, s, l) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => Math.round(255 * (l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1))));
  return [f(0), f(8), f(4)];
}
function recolorCloth(im, cloth) {
  const w = im.naturalWidth, h = im.naturalHeight, cv = newCanvas(w, h), c = cv.getContext('2d');
  c.drawImage(im, 0, 0);
  if (!cloth) return cv;
  const n = parseInt(cloth.slice(1), 16), [th, ts, tl] = rgbToHsl((n >> 16) & 255, (n >> 8) & 255, n & 255);
  const d = c.getImageData(0, 0, w, h), p = d.data;
  for (let i = 0; i < p.length; i += 4) {
    if (!p[i + 3]) continue;
    const [hh, ss, ll] = rgbToHsl(p[i], p[i + 1], p[i + 2]);
    if (Math.abs(hh - 120) > 38 || ss < 0.3 || ll < 0.1 || ll > 0.9) continue;   // 초록 옷 부분만
    const [r, g, b] = hslToRgb(th, Math.min(1, ts * (0.6 + ss * 0.5)), clamp(ll + (tl - 0.42), 0.05, 0.95));
    p[i] = r; p[i + 1] = g; p[i + 2] = b;
  }
  c.putImageData(d, 0, 0);
  return cv;
}
function imageSprite(o, im, frame) {
  const key = 'img:' + o.sprite + '|' + (o.cloth || '') + '#' + frame;
  let cv = spriteCache.get(key);
  if (cv) return cv;
  const base = spriteCache.get('img:' + o.sprite + '|' + (o.cloth || '')) || recolorCloth(im, o.cloth);
  spriteCache.set('img:' + o.sprite + '|' + (o.cloth || ''), base);
  const w = base.width, h = base.height, lift = frame === 1 || frame === 3 ? 1 : 0;  // 걸을 때 한 칸 들썩
  cv = newCanvas(w, h + 1);
  cv.getContext('2d').drawImage(base, 0, 1 - lift);
  cv.cx = Math.floor(w / 2); cv.foot = h;
  spriteCache.set(key, cv);
  return cv;
}
// frame 0~3, dir 1(오른쪽)/-1(왼쪽)
function getSprite(o, frame, dir) {
  const im = charArt(o.sprite);
  const key = (im ? 'img:' + o.sprite + '|' + (o.cloth || '') : spriteKeyOf(o)) + '#' + frame + (dir < 0 ? 'L' : 'R');
  let cv = spriteCache.get(key);
  if (cv) return cv;
  if (dir < 0) {
    const src = getSprite(o, frame, 1);
    cv = newCanvas(src.width, src.height);
    const c = cv.getContext('2d');
    c.translate(src.width, 0); c.scale(-1, 1); c.drawImage(src, 0, 0);
    cv.cx = src.width - src.cx; cv.foot = src.foot; cv.code = src.code;
  } else if (im) cv = imageSprite(o, im, frame);
  else { cv = buildSprite(o, frame); cv.code = true; }
  spriteCache.set(key, cv);
  return cv;
}
// 발 위치(x, footY)에 캐릭터를 그림 (그림자 포함)
function drawCharacter(c, o, x, footY, frame, dir, shadow = true) {
  const cv = getSprite(o, frame, dir);
  const sx = Math.round(x) - cv.cx, sy = Math.round(footY) - cv.foot;
  if (shadow) {
    // 그림자 폭은 캐릭터 크기에 맞춤 (기본 2배 도트 = 10px)
    const sw = Math.max(5, Math.round(cv.width * 0.28)), h = Math.floor(sw / 2);
    c.fillStyle = 'rgba(16,8,24,0.28)'; c.fillRect(Math.round(x) - h, sy + cv.foot, sw, 1); c.fillRect(Math.round(x) - h + 1, sy + cv.foot + 1, sw - 2, 1);
  }
  c.drawImage(cv, sx, sy);
  if (o.badge && !cv.code) { c.fillStyle = PAL.goldHi; c.fillRect(Math.round(x) - 1, sy - 2, 2, 2); }
}
// 겉모습 정보(모험가 looks · 용병 직업 · 영웅) → 스프라이트 옵션. cloth 가 있으면 코드 도트 옷 색도 그 색으로
function lookOpts(o) {
  const color = o.cloth || o.color, hi = o.cloth ? shade(o.cloth, 0.35) : o.hi;
  return {
    sprite: o.sprite || null, cloth: o.cloth || null,
    color, hi, hair: o.hair, style: o.style || 0, hat: o.hat, pack: o.pack,
    weapon: o.weapon, cape: o.cape, crown: !!o.crown, badge: !!o.badge,
    heroId: o.heroId || null, role: o.role || null, lookId: o.lookId || null, ref: o.ref ?? null, base: o.base ?? null,
    seed: o.seed || (o.role === 'guest' && o.id != null ? 'g' + o.id : null)   // 손님은 사람마다 · 용병은 머리·옷 조합으로 고정
  };
}
// 에이전트 → 스프라이트 옵션
function agentLook(a) {
  if (!a._look) a._look = lookOpts(Object.assign({}, a, { crown: !!a.heroId }));
  a._look.badge = a.role === 'excl';
  return a._look;
}
