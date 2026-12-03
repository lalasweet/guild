// pixel.js — 도트 팔레트와 픽셀 그리기 헬퍼 (rect, outlinedBox, bakeRoomBase)


/* =========================================================================
   0. 도트 팔레트 & 픽셀 헬퍼
   ========================================================================= */
const PAL = {
  ink: '#241724', cream: '#fff5d6', parch: '#f4e7c8', skin: '#f2c49b',
  oakDk: '#4a2c1f', oakMid: '#7a4a2e', oakLt: '#a8714a', walnut: '#5a3522',
  stoneDk: '#3d3540', stoneMid: '#6b6370', stoneLt: '#a39ba8',
  goldDk: '#b8781d', goldMid: '#f2bd41', goldHi: '#ffe699',
  rubyDk: '#6e1d2f', rubyMid: '#b8323f', rubyHi: '#ff6b6b',
  sapphireDk: '#1f3566', sapphireMid: '#3566b8', sapphireHi: '#6fb3ff', sapphireLt: '#bfe0ff',
  emeraldDk: '#1d4a2c', emeraldMid: '#2f8243', emeraldHi: '#6fd67f',
  magicDk: '#3b1f66', magicMid: '#7a45c2', magicHi: '#d89eff'
};
const LIGHT_COLORS = { warm: '255,196,110', magic: '200,140,255', emerald: '120,230,140' };

function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
function outlinedBox(ctx, x, y, w, h, fill, hi) {
  rect(ctx, x, y, w, h, PAL.ink);
  if (w > 2 && h > 2) {
    rect(ctx, x + 1, y + 1, w - 2, h - 2, fill);
    rect(ctx, x + 1, y + 1, w - 2, 1, hi);
  }
}
// 방 공통 베이스: 벽(줄눈) + 징두리 + 마루 + 천장 들보. 레벨이 오르면 몰딩이 화려해짐
function bakeRoomBase(ctx, w, h, wall, wallDk, floor, floorDk, level) {
  const H = (a, b, c = 0) => { let v = (a * 73856093 ^ b * 19349663 ^ c * 83492791) >>> 0; v = (v ^ (v >>> 13)) * 1274126177 >>> 0; return (v % 1000) / 1000; };
  rect(ctx, 0, 0, w, h, wallDk);
  rect(ctx, 2, 3, w - 4, h - 12, wall);
  // 벽돌 줄눈 + 벽돌마다 하이라이트/얼룩 (손으로 찍은 듯한 질감)
  const brickHi = shade(wall, 0.1), brickLo = shade(wall, -0.1);
  for (let y = 11, r = 0; y < h - 16; y += 8, r++) {
    ctx.globalAlpha = 0.24; rect(ctx, 2, y, w - 4, 1, wallDk); ctx.globalAlpha = 1;
    for (let x = 4 + (r % 2) * 10, k = 0; x < w - 4; x += 20, k++) {
      ctx.globalAlpha = 0.24; rect(ctx, x, y + 1, 1, 7, wallDk); ctx.globalAlpha = 1;
      const v = H(x, y, w);
      if (v > 0.55) rect(ctx, x + 2, y + 2, 3, 1, brickHi);
      else if (v < 0.18) rect(ctx, x + 6, y + 3, 4, 3, brickLo);
    }
  }
  // 천장 쪽 그늘 (디더링 그라데이션)
  const top1 = shade(wall, -0.22), top2 = shade(wall, -0.12);
  rect(ctx, 2, 3, w - 4, 3, top1);
  for (let x = 2; x < w - 2; x++) { if (x % 2) rect(ctx, x, 6, 1, 1, top1); else rect(ctx, x, 6, 1, 1, top2); if (x % 2 === 0) rect(ctx, x, 7, 1, 1, top2); }
  // 벽 중앙의 은은한 램프빛
  const glow = ctx.createRadialGradient(w / 2, 12, 2, w / 2, 12, Math.max(30, w * 0.45));
  glow.addColorStop(0, 'rgba(255,240,200,0.10)'); glow.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = glow; ctx.fillRect(2, 3, w - 4, h - 12);
  // 양쪽 모서리 음영
  [[2, 0.22], [3, 0.14], [4, 0.07]].forEach(([dx, a]) => { rect(ctx, dx, 3, 1, h - 12, `rgba(20,10,20,${a})`); rect(ctx, w - 1 - dx, 3, 1, h - 12, `rgba(20,10,20,${a})`); });
  // 징두리 판벽 (나무 패널)
  const panel = shade(floorDk, -0.08), panelHi = shade(floorDk, 0.18), panelLo = shade(floorDk, -0.3);
  rect(ctx, 2, h - 16, w - 4, 7, panel);
  rect(ctx, 2, h - 16, w - 4, 1, panelHi);
  rect(ctx, 2, h - 15, w - 4, 1, panelLo);
  for (let x = 10; x < w - 4; x += 16) { rect(ctx, x, h - 14, 1, 5, panelLo); rect(ctx, x + 1, h - 14, 1, 5, panelHi); }
  rect(ctx, 2, h - 10, w - 4, 1, 'rgba(0,0,0,0.25)');
  // 마루: 2줄 널빤지, 판마다 톤 차이 + 틈 + 윗면 광택
  rect(ctx, 0, h - 9, w, 9, floorDk);
  rect(ctx, 0, h - 9, w, 1, shade(floor, 0.15));
  rect(ctx, 0, h - 8, w, 1, floor);
  for (let row = 0; row < 2; row++) {
    const y = h - 7 + row * 4;
    for (let x = row * 6 - 6, k = 0; x < w; x += 12, k++) {
      const tone = H(k, row, w) > 0.5 ? shade(floorDk, 0.07) : shade(floorDk, -0.05);
      rect(ctx, Math.max(0, x + 1), y, 11, 3, tone);
      rect(ctx, Math.max(0, x), y, 1, 3, 'rgba(36,23,36,0.45)');
      if (H(k, row, 7) > 0.7) rect(ctx, x + 4, y + 1, 2, 1, shade(floorDk, -0.22));
    }
    rect(ctx, 0, y + 3, w, 1, 'rgba(36,23,36,0.35)');
  }
  // 천장 들보 + 받침 까치발
  rect(ctx, 0, 0, w, 3, PAL.ink);
  rect(ctx, 0, 3, w, 1, 'rgba(255,255,255,0.08)');
  for (let x = 14; x < w - 6; x += 32) { rect(ctx, x, 3, 4, 2, shade(floorDk, -0.25)); rect(ctx, x + 1, 5, 2, 1, shade(floorDk, -0.25)); }
  rect(ctx, 0, 0, 2, h, PAL.ink);
  rect(ctx, w - 2, 0, 2, h, PAL.ink);
  if (level >= 2) {
    rect(ctx, 2, 4, w - 4, 1, PAL.goldDk);
    rect(ctx, 2, h - 16, w - 4, 1, PAL.goldDk);
  }
  if (level >= 3) {
    rect(ctx, 2, 5, w - 4, 1, PAL.goldMid);
    [3, w - 6].forEach(x => { rect(ctx, x, 6, 3, 3, PAL.goldHi); rect(ctx, x, h - 13, 3, 3, PAL.goldHi); });
  }
}
