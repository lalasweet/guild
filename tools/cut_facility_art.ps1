# cut_facility_art.ps1 — assets\art_src 의 시설 시트(sheet_33~35 등)를 잘라 assets\facilities\<id>_bg.png 로 저장하고 data\art.js 에 넣습니다.
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\cut_facility_art.ps1
# 시트마다 방이 마젠타 선으로 나뉘어 있어야 해요 (assets\art_src\PROMPTS.md). 칸 크기: 1칸 48×54 · 2칸 96×54 · 4칸 192×54
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
Add-Type -Path (Join-Path $PSScriptRoot 'ArtCut.cs') -ReferencedAssemblies System.Drawing
$src = Join-Path $root 'assets\art_src'
$out = Join-Path $root 'assets\facilities'
function Find-Sheet($name) { foreach ($ext in 'png', 'jpg', 'jpeg', 'jfif', 'webp') { $f = Join-Path $src "$name.$ext"; if (Test-Path $f) { return $f } }; return $null }
$done = @()
function Cut-Rooms($name, $ids, [int]$cells) {
  $f = Find-Sheet $name; if (-not $f) { "(없음) $name"; return }
  $p = [Px]::Load($f)
  $xs = $p.Spans(0, 0, 0, $p.W, $p.H, 0.85, 40); $ys = $p.Spans(1, 0, 0, $p.W, $p.H, 0.85, 40)
  $i = 0; $w = 48 * $cells; $h = 54
  foreach ($yr in $ys) { foreach ($xr in $xs) {
    if ($i -ge $ids.Count) { break }
    $id = $ids[$i]; $i++
    $r = $p.Trim($xr[0], $yr[0], $xr[1], $yr[1], 3, 0.8, 30)
    $c = $p.Crop($r[0], $r[1], $r[2], $r[3])
    $c.CropAspect($w / $h).Resize($w, $h).Save((Join-Path $out "${id}_bg.png"))
    "  $id  ${w}x$h"
    $script:done += $id
  } }
}
Cut-Rooms 'sheet_33' @('card_salon', 'star_observatory') 1
Cut-Rooms 'sheet_34' @('repair_shop', 'circus_tent') 2
Cut-Rooms 'sheet_35' @('celestial_spa', 'royal_bazaar', 'dragon_colosseum') 4

# ── data\art.js 의 "facilities" 에 넣기 (이미 있으면 바꿔 넣기)
$artPath = Join-Path $root 'data\art.js'
$t = [IO.File]::ReadAllText($artPath)
foreach ($id in $done) {
  $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes((Join-Path $out "${id}_bg.png")))
  $line = "    `"$id`": { `"bg`": `"data:image/png;base64,$b64`" },"
  $rx = [regex]"(?m)^    `"$id`": \{ `"bg`": `"data:image/png;base64,[^`"]*`" \},\r?$"
  if ($rx.IsMatch($t)) { $t = $rx.Replace($t, $line, 1) }
  else { $k = $t.IndexOf('"facilities": {'); $e = $t.IndexOf("`n", $k); $t = $t.Insert($e + 1, $line + "`r`n") }
}
[IO.File]::WriteAllText($artPath, $t, (New-Object Text.UTF8Encoding $false))
"✅ data\art.js 에 시설 그림 $($done.Count) 장 등록"
