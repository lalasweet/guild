# build.ps1 — 쪼개진 소스(index.html + css/ + data/*.js + js/*.js)를 HTML 한 파일로 합칩니다.
# 파이썬 없이 윈도우 PowerShell 만으로 동작합니다 (tools/build.py 와 같은 결과).
#
# 사용법 (프로젝트 폴더에서):
#   powershell -ExecutionPolicy Bypass -File tools\build.ps1
#
# 결과: dist/dungeon_guild_story.html — 파일 하나로 옮기거나 공유할 때 사용
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$enc = New-Object System.Text.UTF8Encoding($false)
function Read-Src($rel) { [IO.File]::ReadAllText((Join-Path $root $rel), $enc) }

$loader = Read-Src 'js/loader.js'
function Get-List($name) {
  $m = [regex]::Match($loader, $name + '\s*=\s*\[(.*?)\]', 'Singleline')
  if (-not $m.Success) { throw "loader.js 에서 $name 목록을 찾지 못했습니다" }
  [regex]::Matches($m.Groups[1].Value, "'([^']+)'") | ForEach-Object { $_.Groups[1].Value }
}

# 1) 데이터: 'GAME_DATA.이름 =' 뒤 JSON 을 검사한 뒤 원래 모양 그대로 묶기
$parts = @()
foreach ($name in Get-List 'DATA_FILES') {
  $text = Read-Src "data/$name.js"
  $m = [regex]::Match($text, '(?m)^GAME_DATA\.' + $name + '\s*=')
  if (-not $m.Success) { throw "data/$name.js 에서 'GAME_DATA.$name =' 줄을 찾지 못했습니다" }
  $json = $text.Substring($m.Index + $m.Length).Trim().TrimEnd(';').Trim()
  try { $null = $json | ConvertFrom-Json } catch { throw "data/$name.js 문법 오류 ('=' 뒤는 순수 JSON이어야 함): $($_.Exception.Message)" }
  $parts += '"' + $name + '":' + $json
}
$dataJs = 'window.GAME_DATA = {' + ($parts -join ',') + '};'

# 2) 스크립트: 순서대로 이어 붙여 하나의 함수 범위로 감싼다
$js = @()
foreach ($src in Get-List 'SCRIPT_FILES') { $js += "// ===== $src =====`n" + (Read-Src $src).TrimEnd() }
$gameJs = "(() => {`n'use strict';`n" + ($js -join "`n") + "`n})();"
if ($gameJs.Contains('</script') -or $dataJs.Contains('</script')) { throw '코드나 데이터에 </script 문자열이 있어 합칠 수 없습니다' }

# 0) 버전 찍기: version.txt + index.html 의 game-ver → 휴대폰·홈 화면 앱이 예전 파일을 쓰지 않고 새로 받음
$ver = Get-Date -Format 'yyyyMMddHHmmss'
[IO.File]::WriteAllText((Join-Path $root 'version.txt'), $ver, $enc)
$idx = Read-Src 'index.html'
$idx2 = [regex]::Replace($idx, '(<meta name="game-ver" content=")[^"]*(")', '${1}' + $ver + '${2}')
if ($idx2 -ne $idx) { [IO.File]::WriteAllText((Join-Path $root 'index.html'), $idx2, $enc) }

$html = Read-Src 'index.html'
$a =$html.IndexOf('<!-- GAME_SCRIPTS_START'); $endTag = '<!-- GAME_SCRIPTS_END -->'; $b = $html.IndexOf($endTag) + $endTag.Length
$html = $html.Substring(0, $a) + "<script>`n$dataJs`n</script>`n  <script>`n$gameJs`n</script>" + $html.Substring($b)

# 3) 로컬 CSS 인라인 (외부 CDN 링크는 그대로 둠)
$html = [regex]::Replace($html, '<link rel="stylesheet" href="(css/[^"]+)"[^>]*/>', { param($m) "<style>`n" + (Read-Src $m.Groups[1].Value) + '</style>' })

$out = Join-Path $root 'dist\dungeon_guild_story.html'
New-Item -ItemType Directory -Force (Split-Path $out) | Out-Null
[IO.File]::WriteAllText($out, $html, $enc)
Write-Host ("✅ dist/dungeon_guild_story.html 생성 ({0} KB, 데이터 {1}개 · 스크립트 {2}개)" -f [int]($html.Length / 1024), $parts.Count, $js.Count)
