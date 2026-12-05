# cut_battle_art.ps1 — assets\art_src 의 토벌·시상식 시트(나노바나나)를 잘라 assets\battle\ 에 도트 PNG 로 저장
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\cut_battle_art.ps1
# 그다음 tools\embed_battle_art.ps1 을 실행하면 data\battleart.js 에 들어감
# 시트 이름·칸 순서는 assets\art_src\PROMPTS_BATTLE.md 참고
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path (Join-Path $PSScriptRoot 'ArtCut.cs') -ReferencedAssemblies System.Drawing
$src = Join-Path $root 'assets\art_src'
$out = Join-Path $root 'assets\battle'
'monsters', 'backgrounds', 'maps', 'fx', 'cutins', 'skillicons' | ForEach-Object { New-Item -ItemType Directory -Force (Join-Path $out $_) | Out-Null }
function Find-Sheet($name) { foreach ($ext in 'png', 'jpg', 'jpeg', 'jfif', 'webp') { $f = Join-Path $src "$name.$ext"; if (Test-Path $f) { return $f } }; return $null }
function Save-Art($px, $kind, $id) { $px.Save((Join-Path $out "$kind\$id.png")); "  $kind\$id.png  $($px.W)x$($px.H)" }

# ── 배경·지도: 마젠타 구분선으로 칸 찾기 → 검은 테두리 벗기기 → 비율 맞춰 축소
function Cut-Panels($name, $ids, $kind, $w, $h) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  $xs = $p.Spans(0, 0, 0, $p.W, $p.H, 0.85, 40); $ys = $p.Spans(1, 0, 0, $p.W, $p.H, 0.85, 40)
  $i = 0
  foreach ($yr in $ys) { foreach ($xr in $xs) {
    if ($i -ge $ids.Count) { break }
    $id = $ids[$i]; $i++
    if (-not $id) { continue }
    $kd = $kind; if ($id -like 'cutins/*') { $kd = 'cutins'; $id = $id.Substring(7) }
    $r = $p.Trim($xr[0], $yr[0], $xr[1], $yr[1], 3, 0.8, 30)
    $c = $p.Crop($r[0], $r[1], $r[2], $r[3])
    $tw = $w; $th = $h; if ($kd -eq 'cutins') { $tw = 480; $th = 270 }
    Save-Art ($c.CropAspect($tw / $th).Resize($tw, $th)) $kd $id
  } }
}
# ── 격자 칸 (몬스터·트로피): 칸마다 배경 지우기 → 칸 테두리 직선 지우기 → 그림만 잘라 축소
function Cut-Sprites($name, $cols, $rows, $list) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  $cw = $p.W / $cols; $ch = $p.H / $rows
  for ($i = 0; $i -lt $list.Count; $i++) {
    $it = $list[$i]; if (-not $it) { continue }
    $cx = $i % $cols; $cy = [Math]::Floor($i / $cols)
    $c = $p.Crop([int]($cx * $cw), [int]($cy * $ch), [int](($cx + 1) * $cw), [int](($cy + 1) * $ch))
    $c.Key(70)
    $c.EraseFrameLines(0.55, 7)
    if ($it.erase) { foreach ($e in $it.erase) { $c.EraseBlob([int]($e[0] - $cx * $cw), [int]($e[1] - $cy * $ch)) } }
    $b = $c.AlphaBox(40)
    $c = $c.Crop($b[0], $b[1], $b[2], $b[3])
    if ($it.flip) { $c = $c.FlipH() }
    if ($it.box) {   # 트로피: 정사각형 안에 맞춤 (아래 붙임)
      $k = [Math]::Min($it.box / $c.W, $it.box / $c.H)
      $r = $c.Resize([Math]::Max(1, [int][Math]::Round($c.W * $k)), [Math]::Max(1, [int][Math]::Round($c.H * $k)))
      $r.HardAlpha(110)
      Save-Art ($r.Place($it.box, $it.box, 0.5, 1.0)) $it.kind $it.id
    } else {         # 몬스터: 칸 안에서 차지한 높이 비율대로 (최대 = 크기별 기준 키)
      $ratio = [Math]::Min(1.0, [Math]::Max(0.55, $c.H / ($ch * 0.82)))
      $th = [int][Math]::Round($it.h * $ratio); $tw = [Math]::Max(1, [int][Math]::Round($c.W * $th / $c.H))
      $r = $c.Resize($tw, $th); $r.HardAlpha(110)
      Save-Art $r $it.kind $it.id
    }
  }
}
# ── 기술 이펙트: 가로 6프레임 × 여러 줄 → 줄마다 정사각형 프레임 띠 (48×48 × 6)
function Cut-Fx([string]$name, [int]$x0, [int]$y0, [int]$x1, [int]$y1, [int]$rows, $ids, [double]$tol) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  if ($x1 -le 0) { $x1 = $p.W + $x1 }; if ($y1 -le 0) { $y1 = $p.H + $y1 }
  $cw = ($x1 - $x0) / 6; $ch = ($y1 - $y0) / $rows
  for ($ry = 0; $ry -lt $rows; $ry++) {
    if (-not $ids[$ry]) { continue }
    $frames = New-Object 'System.Collections.Generic.List[Px]'
    for ($fx = 0; $fx -lt 6; $fx++) {
      $ins = [int]([Math]::Min($cw, $ch) * 0.035)
      $c = $p.Crop([int]($x0 + $fx * $cw) + $ins, [int]($y0 + $ry * $ch) + $ins, [int]($x0 + ($fx + 1) * $cw) - $ins, [int]($y0 + ($ry + 1) * $ch) - $ins)
      $c.Key($tol)
      $sz = [Math]::Max($c.W, $c.H)
      $sq = $c.Place($sz, $sz, 0.5, 0.5).Resize(48, 48)
      $frames.Add($sq)
    }
    Save-Art ([Px]::HCat($frames)) 'fx' $ids[$ry]
  }
}

"🖼️ 전투 배경 · 시상식 무대"
Cut-Panels 'battle_b01' @('exp_1', 'exp_2', 'exp_3', 'exp_4') 'backgrounds' 320 180
Cut-Panels 'battle_b02' @('exp_5', 'cutins/eval_bg') 'backgrounds' 320 180
"🗺️ 토벌 지도"
Cut-Panels 'battle_map01' @('exp_1', 'exp_2', 'exp_3', 'exp_4') 'maps' 320 200
Cut-Panels 'battle_map02' @('exp_5') 'maps' 320 200
"👾 몬스터"
$mob = 34; $mid = 46; $boss = 72
Cut-Sprites 'battle_mon01' 2 2 @(@{ kind = 'monsters'; id = 'slime'; h = $mob }, @{ kind = 'monsters'; id = 'slime_knight'; h = $mid }, @{ kind = 'monsters'; id = 'king_slime'; h = $boss }, @{ kind = 'monsters'; id = 'goblin'; h = $mob })
Cut-Sprites 'battle_mon02' 2 2 @(@{ kind = 'monsters'; id = 'goblin_shaman'; h = $mid }, @{ kind = 'monsters'; id = 'goblin_chief'; h = $boss }, @{ kind = 'monsters'; id = 'crystal_bat'; h = $mob }, @{ kind = 'monsters'; id = 'crystal_scorpion'; h = $mid; erase = @(, @(1225, 1500)) })
Cut-Sprites 'battle_mon03' 2 2 @(@{ kind = 'monsters'; id = 'crystal_golem'; h = $boss }, @{ kind = 'monsters'; id = 'skeleton_gladiator'; h = $mob }, @{ kind = 'monsters'; id = 'orc_brawler'; h = $mid }, @{ kind = 'monsters'; id = 'minotaur'; h = $boss })
Cut-Sprites 'battle_mong04' 3 1 @(@{ kind = 'monsters'; id = 'flying_tome'; h = $mob }, @{ kind = 'monsters'; id = 'ghost_librarian'; h = $mid; flip = $true }, @{ kind = 'monsters'; id = 'lich_lord'; h = $boss })
"✨ 기술 이펙트"
Cut-Fx 'battle_skill01' 0 0 0 0 4 @('slime_knight', 'king_slime', 'goblin_shaman', 'goblin_chief') 60
Cut-Fx 'battle_skill02' 0 0 0 0 4 @('crystal_scorpion', 'crystal_golem', 'orc_brawler', 'minotaur') 60
Cut-Fx 'battle_skill03' 22 37 -22 -44 2 @('ghost_librarian', 'lich_lord') 42
"🌟 영웅 고유 스킬 이펙트 · 아이콘"
Cut-Fx 'hero_skill01' 0 0 0 0 4 @('sk_artus', 'sk_garm', 'sk_brann', 'sk_selene') 90
Cut-Fx 'hero_skill02' 0 0 0 0 4 @('sk_finn', 'sk_orka', 'sk_lyra', 'sk_ignis') 85
Cut-Fx 'hero_skill03' 0 0 0 0 4 @('sk_freya', 'sk_amelia', 'sk_theodor', 'sk_mika') 60
Cut-Fx 'hero_skill04' 0 0 0 0 3 @('sk_bark', 'sk_ling', 'sk_dorgan') 60
"🗡️ 용병·영웅 일반 공격 · 치유 · 투사체"
Cut-Fx 'unit_attack01' 0 0 0 0 4 @('atk_sword', 'atk_axe', 'atk_arrow', 'atk_magic') 80
Cut-Fx 'unit_attack02' 0 0 0 0 4 @('atk_mace', 'atk_fist', 'atk_fist_fin', 'heal_cleric') 70
Cut-Fx 'unit_attack03' 0 0 0 0 2 @('proj_arrow', 'proj_orb') 80
$ic = @('sk_artus', 'sk_garm', 'sk_brann', 'sk_selene', 'sk_finn', 'sk_orka', 'sk_lyra', 'sk_ignis', 'sk_freya', 'sk_amelia', 'sk_theodor', 'sk_mika', 'sk_bark', 'sk_ling', 'sk_dorgan') | ForEach-Object { @{ kind = 'skillicons'; id = $_; box = 32 } }
Cut-Sprites 'hero_icon01' 4 4 $ic
"🏆 시상식 트로피"
Cut-Sprites 'award_01' 2 2 @(@{ kind = 'cutins'; id = 'award_rest'; box = 64 }, @{ kind = 'cutins'; id = 'award_shop'; box = 64 }, @{ kind = 'cutins'; id = 'award_combat'; box = 64 }, @{ kind = 'cutins'; id = 'award_grand'; box = 64 })
"✅ 끝 — 이제 tools\embed_battle_art.ps1 을 실행하세요"