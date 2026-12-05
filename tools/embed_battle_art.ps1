# embed_battle_art.ps1 — assets\battle\ 의 PNG 를 base64 로 바꿔 data\battleart.js 를 다시 만듭니다.
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\embed_battle_art.ps1
#
# 폴더와 파일 이름 (이름 = 게임 안 id, 없으면 코드 도트로 그림):
#   assets\battle\monsters\몬스터id.png    왼쪽(토벌대 쪽)을 보는 몬스터, 투명 배경, 맨 아래 줄 = 발
#   assets\battle\backgrounds\지역id.png  전투 배경 (320×180 권장)
#   assets\battle\maps\지역id.png         토벌 지도 (320×200 권장, 아래 입구 → 위 보스)
#   assets\battle\fx\몬스터id.png         그 몬스터 기술 이펙트 — 정사각형 프레임을 가로로 이어 붙인 띠 (예: 48×48 × 6장 = 288×48)
#   assets\battle\fx\sk_영웅.png          영웅 고유 스킬 이펙트 (같은 48×48 × 6 띠) · assets\battle\skillicons\sk_영웅.png 스킬 아이콘 32×32
#   assets\battle\cutins\이름.png        분기 평가 시상식 컷인 (eval_bg · award_rest · award_shop · award_combat · award_grand)
# 프롬프트: assets\art_src\PROMPTS_BATTLE.md
param([string]$Out = 'data\battleart.js')
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$kinds = 'monsters', 'backgrounds', 'maps', 'fx', 'cutins', 'skillicons'
$parts = @()
$count = 0
foreach ($k in $kinds) {
  $dir = Join-Path $root "assets\battle\$k"
  $items = @()
  if (Test-Path $dir) {
    Get-ChildItem $dir -Filter *.png | Sort-Object Name | ForEach-Object {
      $b64 = [Convert]::ToBase64String([IO.File]::ReadAllBytes($_.FullName))
      $items += ('    "' + $_.BaseName + '": "data:image/png;base64,' + $b64 + '"')
      $count++
    }
  }
  if ($items.Count) { $parts += ('  "' + $k + '": {' + "`r`n" + ($items -join (",`r`n")) + "`r`n  }") } else { $parts += ('  "' + $k + '": {}') }
}
$head = 'GAME_DATA.battleart = {' + "`r`n" + '  "note": "⚔️ 토벌·시상식 그림 (base64) — tools\\embed_battle_art.ps1 가 assets\\battle\\ 의 PNG 로 다시 만듦. 직접 고치지 마세요",' + "`r`n"
$text = $head + ($parts -join (",`r`n")) + "`r`n};`r`n"
[IO.File]::WriteAllText((Join-Path $root $Out), $text, (New-Object Text.UTF8Encoding $false))
"✅ $Out 생성 (그림 $count 장)"
