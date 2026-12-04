# cut_gear_art.ps1 — 장비 아이콘(시트 29~31) · 영웅 숙소(시트 32)를 잘라 data\gearart.js 를 다시 만듭니다.
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\cut_gear_art.ps1
# 시트 이름·칸 순서는 assets\art_src\PROMPTS.md (시트 29~32) 참고
param([int]$Icon = 32, [int]$RoomW = 128, [int]$RoomH = 72)
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path (Join-Path $PSScriptRoot 'ArtCut.cs') -ReferencedAssemblies System.Drawing
$src = Join-Path $root 'assets\art_src'
$out = Join-Path $root 'assets\gear'
New-Item -ItemType Directory -Force $out | Out-Null
function Find-Sheet($name) { foreach ($ext in 'png', 'jpg', 'jpeg', 'jfif', 'webp') { $f = Join-Path $src "$name.$ext"; if (Test-Path $f) { return $f } }; return $null }

# ── 아이콘: 3×2 칸 → 배경 지우기 → 칸 선 지우기 → 그림만 잘라 정사각형 안에 맞춤 (가운데)
function Cut-Icons($name, $ids) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  $cw = $p.W / 3; $ch = $p.H / 2
  for ($i = 0; $i -lt $ids.Count; $i++) {
    $cx = $i % 3; $cy = [Math]::Floor($i / 3)
    $c = $p.Crop([int]($cx * $cw), [int]($cy * $ch), [int](($cx + 1) * $cw), [int](($cy + 1) * $ch))
    $c.Key(70); $c.EraseFrameLines(0.55, 7)
    $b = $c.AlphaBox(40); $c = $c.Crop($b[0], $b[1], $b[2], $b[3])
    $k = [Math]::Min($Icon / $c.W, $Icon / $c.H)
    $r = $c.Resize([Math]::Max(1, [int][Math]::Round($c.W * $k)), [Math]::Max(1, [int][Math]::Round($c.H * $k)))
    $r.HardAlpha(110)
    $r = $r.Place($Icon, $Icon, 0.5, 0.5)
    $r.Save((Join-Path $out "$($ids[$i]).png")); "  $($ids[$i]).png  $($r.W)x$($r.H)"
  }
}
# ── 숙소: 마젠타 구분선으로 방 6개 찾기 → 테두리 벗기기 → 16:9 로 축소
function Cut-Rooms($name) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  $xs = $p.Spans(0, 0, 0, $p.W, $p.H, 0.85, 40); $ys = $p.Spans(1, 0, 0, $p.W, $p.H, 0.85, 40)
  $i = 0
  foreach ($yr in $ys) { foreach ($xr in $xs) {
    $r = $p.Trim($xr[0], $yr[0], $xr[1], $yr[1], 3, 0.8, 30)
    $c = $p.Crop($r[0], $r[1], $r[2], $r[3]).CropAspect($RoomW / $RoomH).Resize($RoomW, $RoomH)
    $c.Save((Join-Path $out "room_$i.png")); "  room_$i.png  $($c.W)x$($c.H)"; $i++
  } }
}

$cls = 'warrior', 'ranger', 'mage', 'cleric', 'fighter'
"⚒️ 장비 아이콘"
Cut-Icons 'sheet_29' (($cls | ForEach-Object { "weapon_$_" }) + 'icon_smithy')
Cut-Icons 'sheet_30' (($cls | ForEach-Object { "armor_$_" }) + 'icon_stand')
Cut-Icons 'sheet_31' (($cls | ForEach-Object { "charm_$_" }) + 'icon_key')
"🏠 영웅 숙소"
Cut-Rooms 'sheet_32'

# ── data\gearart.js 만들기
$items = @()
Get-ChildItem $out -Filter *.png | Sort-Object Name | ForEach-Object {
  $items += ('    "' + $_.BaseName + '": "data:image/png;base64,' + [Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName)) + '"')
}
$text = 'GAME_DATA.gearart = {' + "`r`n" + '  "note": "⚒️ 장비 아이콘·🏠 영웅 숙소 그림 (base64) — tools\\cut_gear_art.ps1 가 assets\\gear\\ 의 PNG 로 다시 만듦. 직접 고치지 마세요",' + "`r`n" + '  "img": {' + "`r`n" + ($items -join ",`r`n") + "`r`n  }`r`n};`r`n"
[IO.File]::WriteAllText((Join-Path $root 'data\gearart.js'), $text, (New-Object Text.UTF8Encoding $false))
"✅ data\gearart.js 생성 (그림 $($items.Count) 장)"
