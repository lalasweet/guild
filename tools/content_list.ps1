# content_list.ps1 — data/*.js 에서 콘텐츠 목록을 뽑아 docs/CONTENT_LIST.md 로 저장
# 사용법 (프로젝트 폴더에서):  powershell -ExecutionPolicy Bypass -File tools\content_list.ps1
# 데이터 수치를 바꾼 뒤 다시 실행하면 문서가 새로 만들어집니다.
param([string]$Out = 'docs\CONTENT_LIST.md')
$root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
function Read-GameData([string]$name) {
  $t = [IO.File]::ReadAllText((Join-Path $root "data\$name.js"), [Text.Encoding]::UTF8)
  $t.Substring($t.IndexOf('{'), $t.LastIndexOf('}') - $t.IndexOf('{') + 1) | ConvertFrom-Json
}
$FAC = (Read-GameData 'facilities').facilities
$DEC = (Read-GameData 'decorations').decorations
$GU  = Read-GameData 'guests'
$CB  = (Read-GameData 'combos').combos
$CFG = Read-GameData 'config'
$EXPD = Read-GameData 'expeditions'
$EXP = $EXPD.expeditions
$MON = (Read-GameData 'monsters').monsters
$CL  = Read-GameData 'classes'
$HE  = Read-GameData 'heroes'
$QD  = Read-GameData 'quests'
$MG  = Read-GameData 'manage'
$GM  = (Read-GameData 'guildmasters').types
$RV  = (Read-GameData 'rivals').rivals

$facName = @{}; $FAC | ForEach-Object { $facName[$_.id] = $_.name }
$decName = @{}; $DEC | ForEach-Object { $decName[$_.id] = $_.name }
$guestName = @{}; $GU.guestTypes | ForEach-Object { $guestName[$_.id] = $_.name }
$expName = @{}; $i = 0; $EXP | ForEach-Object { $i++; $expName[$_.id] = "토벌 $i $($_.name)" }
$monName = @{}; $MON | ForEach-Object { $monName[$_.id] = $_.name }
$questName = @{}; $QD.quests | ForEach-Object { $questName[$_.id] = $_.title }
$zoneName = @{}; $CFG.zones | ForEach-Object { $zoneName[$_.id] = ($_.name -replace ' 구역', '' -replace ' 직결', '') }
$clsName = @{}; $CL.classes | ForEach-Object { $clsName[$_.id] = $_.name }
$needName = @{}; $GU.needNames.PSObject.Properties | ForEach-Object { $needName[$_.Name] = $_.Value }
$needIcon = @{}; $GU.needIcons.PSObject.Properties | ForEach-Object { $needIcon[$_.Name] = $_.Value }
$weaponName = @{ sword = '검'; axe = '도끼'; bow = '활'; dagger = '단검'; staff = '지팡이'; mace = '철퇴'; fist = '주먹' }
$statIcon = @{ rest = '🛏️휴식'; shop = '🛍️쇼핑'; combat = '⚔️전투' }
$minRun = @{}; if ($MG.runs.minRun) { $MG.runs.minRun.PSObject.Properties | ForEach-Object { $minRun[$_.Name] = $_.Value } }

function Get-UnlockText($u, [string]$id) {
  $s = switch ($u.type) {
    'default' { '기본' }
    'rank' { "등급 $($u.rank)" }
    'expedition' { $expName[$u.expeditionId] }
    'satisfaction' { if ($u.guestId) { "$($guestName[$u.guestId]) 만족 $($u.happy)명" } else { "만족 손님 $($u.happy)명" } }
    'merchant' { "상인 $($u.price)G" }
    'quest' { "의뢰 「$($questName[$u.questId])」" }
    'mercSat' { "용병 $($clsName[$u.cls]) 만족 $($u.happy)명" }
    default { "$($u.type)" }
  }
  if ($id -and $minRun.ContainsKey($id)) { $s += " · $($minRun[$id])회차부터" }
  $s
}
function Get-ZoneText($zs) { if (-not $zs -or $zs.Count -eq 0) { '-' } else { ($zs | ForEach-Object { $zoneName[$_] }) -join ', ' } }
function Get-StatText($gs) { if (-not $gs) { '-' } else { ($gs.PSObject.Properties | ForEach-Object { "$($statIcon[$_.Name]) $($_.Value)" }) -join ' · ' } }
function Get-NeedsText($n) { ($n.PSObject.Properties | Sort-Object { - [double]$_.Value } | ForEach-Object { $k = $_.Name; $nm = if ($needName[$k]) { $needName[$k] } else { $k }; "$nm $($_.Value)" }) -join ' · ' }
function Get-ReqText($r) {
  ($r | ForEach-Object {
    if ($_.kind -eq 'id') { if ($facName[$_.value]) { $facName[$_.value] } elseif ($decName[$_.value]) { $decName[$_.value] } else { $_.value } }
    elseif ($_.kind -eq 'tag' -and $_.value -eq 'decor') { '장식 아무거나' }
    else { "$($_.kind):$($_.value)" }
  }) -join ' + '
}
function Get-GoalText($g) {
  switch ($g.type) {
    'facilities' { if ($g.tag) { "$($g.tag) 시설 $($g.value)개" } else { "시설 $($g.value)개" } }
    'build' { "$($facName[$g.id]) 건설" }
    'stat' { "$($statIcon[$g.stat]) $($g.value)" }
    'statAll' { "휴식·쇼핑·전투 모두 $($g.value)" }
    'happy' { "만족 손님 $($g.value)명" }
    'guestHappy' { "$($guestName[$g.guestId]) 만족 $($g.value)명" }
    'guestTypes' { "손님 $($g.value)종 방문" }
    'rank' { "등급 $($g.value)" }
    'expedition' { "$($expName[$g.id]) 성공" }
    'combos' { "콤보 $($g.value)개 발견" }
    'floors' { "층 $($g.value)개" }
    'reach' { "계단으로 $($g.value)개 층 연결" }
    'mercs' { "소속 용병 $($g.value)명" }
    'heroes' { "영웅 $($g.value)명" }
    'level' { "Lv.$($g.level) 시설 $($g.value)개" }
    'totalGold' { "누적 골드 $($g.value)" }
    'charm' { "매력도 $($g.value)" }
    'recipes' { "레시피 $($g.value)장" }
    default { "$($g.type) $($g.value)" }
  }
}
function Get-RewardText($r) {
  $p = @()
  if ($r.gold) { $p += "$($r.gold)G" }
  if ($r.fame) { $p += "명성 $($r.fame)" }
  if ($r.tickets) { $p += "초대장 $($r.tickets)" }
  if ($r.recipes) { $p += "레시피 $($r.recipes)" }
  $p -join ' · '
}

$L = New-Object System.Collections.Generic.List[string]
function Add-Line([string]$s = '') { $L.Add($s) }

$today = Get-Date -Format 'yyyy-MM-dd'
$sat = $GU.satisfaction
$facN = @($FAC | Where-Object { $_.category -ne 'transit' }).Count
Add-Line '# 콘텐츠 목록 — 시설 · 손님 · 콤보 · 토벌 · 의뢰'
Add-Line ''
Add-Line "> $today 기준 ``data/*.js`` 에서 ``tools/content_list.ps1`` 로 뽑은 목록. 수치를 바꾼 뒤 스크립트를 다시 실행하면 이 문서가 새로 만들어져요."
Add-Line ''
Add-Line '## 전체 흐름'
Add-Line ''
Add-Line '```'
Add-Line "손님 도착 ─ 욕구 $($sat.minNeeds)~$($sat.maxNeeds)개 생성 ─▶ 욕구마다 그 욕구를 채우는 시설을 찾아감"
Add-Line '                                     │  고르는 점수: 매력도 + 선호 구역 + 걸린 콤보 수 + 가까운 층'
Add-Line '                                     ▼'
Add-Line "                시설 이용 → 골드 · 명성 · 만족도 +$($sat.useGain) (매력 보너스 ×$($sat.bonusRate))"
Add-Line "욕구를 못 채우면 만족도 −$($sat.missPenalty) → 다 돌고 떠남. 만족도 $($sat.happyAt) = 만족 손님 (그중 $([int]($sat.maxReward.chance*100))%는 보상)"
Add-Line '```'
Add-Line ''
Add-Line "- **만족도**는 $($sat.start)에서 시작해요. $($sat.happyAt)이면 만족 손님, $($sat.angryBelow) 미만이면 화난 손님이에요."
$w = $sat.maxReward.weights
Add-Line "- **만족 손님 보상** (확률 $([int]($sat.maxReward.chance*100))%): 팁 $($w.tip) · 용병 소개 $($w.merc) · 손님 소개 $($w.guest) · 시설 해금 $($w.facility) · 콤보 레시피 $($w.recipe) (가중치). 영웅 소개 대상이 있으면 $([int]($sat.maxReward.heroChance*100))% 확률로 영웅 소개."
Add-Line ('- **길드 스탯** 🛏️휴식 · 🛍️쇼핑 · ⚔️전투 = 시설마다 정해진 값 × (1 + ' + $QD.guildStats.levelBonus + ' × (레벨−1)) 의 합. 의뢰 조건에 쓰여요.')
Add-Line "- **길드 의뢰**: 의뢰판에 최대 $($QD.maxActive)개. 등급이 오르면 새 의뢰가 열려요."
Add-Line ('- **구역**: ' + (($CFG.zones | ForEach-Object { "$($_.name) (보너스 태그: $($_.bonusTags -join ', '))" }) -join ' · ') + '. 시설마다 선호 구역이 있어 맞으면 보너스.')
Add-Line ('- **협회 등급** (점수): ' + (($CFG.ranks | ForEach-Object { "$($_.tier) $($_.minScore)" }) -join ' · '))
Add-Line ''
Add-Line '---'
Add-Line ''

# 1. 욕구 → 시설
Add-Line '## 1. 손님 욕구 → 채워 주는 시설'
Add-Line ''
Add-Line '| 욕구 | 채워 주는 시설 |'
Add-Line '|---|---|'
foreach ($k in @('quest', 'drink', 'shop', 'sleep', 'bath', 'train')) {
  $list = @($FAC | Where-Object { $_.interaction -and $_.interaction.satisfiesNeed -eq $k } | ForEach-Object { $_.name })
  Add-Line "| $($needIcon[$k]) $($needName[$k]) | $($list -join ' · ') |"
}
$tagNeeds = @($GU.needNames.PSObject.Properties | Where-Object { $_.Name -like 'tag:*' })
if ($tagNeeds.Count) {
  Add-Line ''
  Add-Line '태그 욕구는 그 태그가 붙은 시설이면 어디든 채워져요.'
  Add-Line ''
  Add-Line '| 태그 욕구 | 채워 주는 시설 |'
  Add-Line '|---|---|'
  foreach ($p in $tagNeeds) {
    $tag = $p.Name.Substring(4)
    $list = @($FAC | Where-Object { $_.category -ne 'transit' -and $_.tags -contains $tag -and $_.interaction } | ForEach-Object { $_.name })
    Add-Line "| $($needIcon[$p.Name]) $($p.Value) | $($list -join ' · ') |"
  }
}
$noUse = @($FAC | Where-Object { $_.category -ne 'transit' -and -not $_.interaction } | ForEach-Object { $_.name })
Add-Line ''
Add-Line '이동 장치는 욕구를 채우지 않고 층만 이어요.'
if ($noUse.Count) { Add-Line "관상용(손님이 이용하지 않고 매력도만 올림): $($noUse -join ' · ')" }
Add-Line ''
Add-Line '---'
Add-Line ''

# 2. 시설
Add-Line "## 2. 시설 $($FAC.Count)종 (이동 장치 $(@($FAC | Where-Object { $_.category -eq 'transit' }).Count) + 시설 $facN)"
Add-Line ''
Add-Line '해금: **기본** 처음부터 · **등급** 협회 등급 · **토벌** 그 지역 보스 첫 토벌 · **○○ 만족 N명** 그 손님을 N명 만족시키기 · **상인** 떠돌이 상인에게 구매 · **의뢰** 길드 의뢰 보상'
Add-Line '수익·매력은 Lv.1 기준이에요.'
Add-Line ''
Add-Line "### 이동 장치 ($(@($FAC | Where-Object { $_.category -eq 'transit' }).Count))"
Add-Line '| 시설 | 칸 | 해금 | 건설비 | 비고 |'
Add-Line '|---|---|---|---|---|'
foreach ($f in ($FAC | Where-Object { $_.category -eq 'transit' })) {
  Add-Line "| $($f.icon) $($f.name) | $($f.width) | $(Get-UnlockText $f.unlock $f.id) | $($f.buildCost) | $(($f.desc -split '\.(?=\s|$)')[0]) |"
}
$groups = [ordered]@{ '1' = '1칸 소형'; '2' = '2칸 표준'; '3' = '3칸 랜드마크'; '4' = '4칸 특수 (하나만)' }
foreach ($wd in $groups.Keys) {
  $fs = @($FAC | Where-Object { $_.category -ne 'transit' -and $_.width -eq [int]$wd })
  if (-not $fs.Count) { continue }
  Add-Line ''
  Add-Line "### $($groups[$wd]) ($($fs.Count))"
  Add-Line '| 시설 | 욕구 | 태그 | 길드 스탯 | 해금 | 건설비 | 수익 | 매력 | 선호 구역 |'
  Add-Line '|---|---|---|---|---|---|---|---|---|'
  foreach ($f in $fs) {
    $need = if ($f.interaction) { "$($needIcon[$f.interaction.satisfiesNeed]) $($needName[$f.interaction.satisfiesNeed])" } else { '관상용' }
    $lv = $f.levels[0]
    $extra = if ($f.interaction -and $f.interaction.bonusLabel) { " ($($f.interaction.bonusLabel) ×$($f.interaction.bonusMult))" } else { '' }
    Add-Line "| $($f.icon) $($f.name)$extra | $need | $($f.tags -join ', ') | $(Get-StatText $f.guildStats) | $(Get-UnlockText $f.unlock $f.id) | $($f.buildCost) | $($lv.income) | $($lv.charm) | $(Get-ZoneText $f.preferredZones) |"
  }
}
Add-Line ''
Add-Line '### 해금 방식별 요약'
Add-Line '| 방식 | 시설 |'
Add-Line '|---|---|'
$byU = [ordered]@{}
foreach ($f in $FAC) { $k = Get-UnlockText $f.unlock $null; if (-not $byU.Contains($k)) { $byU[$k] = New-Object System.Collections.Generic.List[string] }; $byU[$k].Add($f.name) }
$order = @($byU.Keys | Sort-Object {
  if ($_ -eq '기본') { '0' } elseif ($_ -like '등급*') { '1' + 'FEDCBAS'.IndexOf($_.Substring(3,1)) } elseif ($_ -like '토벌*') { '2' + $_ } elseif ($_ -like '*만족*') { '3' + $_ } elseif ($_ -like '상인*') { '4' + $_.PadLeft(12) } else { '5' + $_ }
})
foreach ($k in $order) { Add-Line "| $k | $($byU[$k] -join ' · ') |" }
Add-Line ''
Add-Line "### 장식 $($DEC.Count)종 (1칸, 양옆 시설에 오라 보너스)"
Add-Line '| 장식 | 태그 | 해금 | 건설비 | 매력 | 오라 (매력 · 만족 · 수익) |'
Add-Line '|---|---|---|---|---|---|'
foreach ($d in $DEC) {
  $a = $d.aura
  Add-Line "| $($d.icon) $($d.name) | $($d.tags -join ', ') | $(Get-UnlockText $d.unlock $d.id) | $($d.buildCost) | $($d.charm) | +$($a.charmAdd) · +$($a.satisfactionAdd) · ×$($a.incomeMult) |"
}
Add-Line ''
Add-Line '---'
Add-Line ''

# 3. 손님
Add-Line '## 3. 손님'
Add-Line ''
Add-Line "### 일반 손님 $($GU.guestTypes.Count)유형"
Add-Line "욕구 숫자 = 그 욕구가 뽑힐 가중치. 손님마다 욕구 $($sat.minNeeds)~$($sat.maxNeeds)개."
Add-Line ''
Add-Line '| 손님 | 등장 가중치 | 지출 배율 | 해금 | 욕구 가중치 |'
Add-Line '|---|---|---|---|---|'
foreach ($g in $GU.guestTypes) {
  Add-Line "| $($g.icon) $($g.name) | $($g.weight) | ×$($g.spendMult) | $(Get-UnlockText $g.unlock $g.id) | $(Get-NeedsText $g.needs) |"
}
Add-Line ''
Add-Line "### 용병 $($CL.classes.Count)직업 (``classes.js``)"
$v = $CL.visit
Add-Line "$($v.spawnSec)초마다 가끔 방문(동시에 최대 $($v.maxVisiting)명), 욕구 $($v.minNeeds)~$($v.maxNeeds)개. 머무는 동안 고용할 수 있고, 고용하면 시설에서 단련하고 토벌에 나가요. 직업마다 전용 도트(남·여)가 있어요."
Add-Line ''
Add-Line '| 직업 | 무기 | 공격 | 방어 | 체력 | 운 | 해금 |'
Add-Line '|---|---|---|---|---|---|---|'
foreach ($c in $CL.classes) { $b = $c.bias; Add-Line "| $($c.icon) $($c.name) | $($weaponName[$c.weapon]) | ×$($b.atk) | ×$($b.def) | ×$($b.hp) | ×$($b.luck) | $(Get-UnlockText $c.unlock $c.id) |" }
Add-Line ''
Add-Line "### 영웅 $($HE.heroes.Count)명 (``heroes.js``)"
Add-Line '등급 · 명성 · 태그 시설 개수 조건을 채우면 가끔 방문 → 좋아하는 태그 시설을 쓰며 만족도 상승 → 만족하면 고용 협상. 만족 손님이 영웅을 소개해 주기도 해요.'
Add-Line ''
Add-Line '| 영웅 | 직업 | 등급 | 명성 | 시설 조건 | 좋아하는 태그 | 고용비 | 비고 |'
Add-Line '|---|---|---|---|---|---|---|---|'
foreach ($h in ($HE.heroes | Sort-Object { [int]$_.req.fame })) {
  $fc = ($h.req.facilities | ForEach-Object { "$($_.tag) $($_.count)" }) -join ' · '
  $note = if ($minRun.ContainsKey($h.id)) { "$($minRun[$h.id])회차부터" } else { '' }
  Add-Line "| $($h.icon) $($h.name) | $($clsName[$h.cls]) | $($h.req.rank) | $($h.req.fame) | $fc | $($h.likes -join ', ') | $($h.hireCost) | $note |"
}
Add-Line ''
$pd = $GU.peddler
Add-Line "### 떠돌이 상인 ($($pd.name))"
Add-Line "$($pd.firstDay)일째부터, 마지막 방문 후 $($pd.minGapDays)일이 지나면 매일 $([int]($pd.chancePerDay*100))% 확률로 1층에 등장 → $($pd.staySec)초 머물며 상인 해금 시설 최대 $($pd.offerCount)개와 콤보 레시피 $($pd.recipeCount)장(기본 $($pd.recipePriceBase)G~)을 팔아요."
Add-Line ''
Add-Line '---'
Add-Line ''

# 4. 콤보
$ruleName = @{ adjacent_horizontal = '좌우 인접'; adjacent_chain = '3연속'; same_floor = '같은 층'; vertical_stack = '위아래' }
Add-Line "## 4. 콤보 $($CB.Count)종"
Add-Line ''
Add-Line '| 배치 규칙 | 뜻 |'
Add-Line '|---|---|'
Add-Line '| 좌우 인접 | 같은 층에서 바로 옆에 붙어 있음 |'
Add-Line '| 3연속 | 세 시설이 같은 층에 연달아 붙어 있음 |'
Add-Line '| 같은 층 | 같은 층 어디든 있으면 됨 |'
Add-Line '| 위아래 | 바로 위·아래 층에 겹쳐 있음 |'
Add-Line ''
Add-Line '레시피를 가지고 있으면 콤보 조합을 미리 볼 수 있어요 (떠돌이 상인 · 만족 손님 보상 · 의뢰 보상).'
Add-Line ''
Add-Line '| 콤보 | 규칙 | 필요한 것 | 수익 | 매력 | 만족 | 발견 보상 |'
Add-Line '|---|---|---|---|---|---|---|'
foreach ($c in ($CB | Sort-Object { @('adjacent_horizontal', 'adjacent_chain', 'same_floor', 'vertical_stack').IndexOf($_.rule.type) }, { [array]::IndexOf($CB, $_) })) {
  $bn = $c.bonuses; $dr = $c.discoveryReward
  Add-Line "| $($c.name) | $($ruleName[$c.rule.type]) | $(Get-ReqText $c.rule.requires) | ×$($bn.incomeMult) | +$($bn.charmAdd) | +$($bn.satisfactionAdd) | $($dr.gold)G · 명성 $($dr.fame) |"
}
$inCombo = @{}; $CB | ForEach-Object { $_.rule.requires | Where-Object { $_.kind -eq 'id' } | ForEach-Object { $inCombo[$_.value] = 1 } }
$noCombo = @($FAC | Where-Object { $_.category -ne 'transit' -and -not $inCombo.ContainsKey($_.id) } | ForEach-Object { $_.name })
Add-Line ''
if ($noCombo.Count) { Add-Line "콤보에 들어가지 않는 시설: $($noCombo -join ' · ')" } else { Add-Line '이동 장치를 뺀 모든 시설이 콤보 1개 이상에 들어가요.' }
Add-Line ''
Add-Line '---'
Add-Line ''

# 5. 토벌
$stageCount = ($EXP | ForEach-Object { $_.stages.Count } | Measure-Object -Sum).Sum
Add-Line "## 5. 토벌 지역 $($EXP.Count)곳 · 단계 $($stageCount)개"
Add-Line ''
Add-Line "지역마다 잡몹 → 중간 보스 → 보스 3단계. 앞 단계를 깨야 다음 단계가 열리고, 지역은 앞 지역 보스를 잡고 협회 등급이 되면 열려요. 출정하면 게임이 멈추고 자동 전투 화면이 나와요(1×·2×·4×·건너뛰기). 이기면 토벌대 전원이 성장하고, 다시 깨면 보상은 골드 ×$($EXPD.repeatRewardMult.gold) · 명성 ×$($EXPD.repeatRewardMult.fame). 출정 뒤 $($EXPD.restSec)초 재정비, $($EXPD.maxBattleSec)초 안에 못 이기면 패배."
Add-Line ''
Add-Line '| 지역 | 장소 | 등급 | 보스 첫 토벌 해금 |'
Add-Line '|---|---|---|---|'
foreach ($e in $EXP) {
  $un = @(); $un += @($e.unlocksFac | ForEach-Object { $facName[$_] }); $un += @($e.unlocksDec | ForEach-Object { $decName[$_] }); $un += @($e.unlocksGuest | ForEach-Object { "손님 $($guestName[$_])" })
  $more = @($FAC | Where-Object { $_.unlock.type -eq 'expedition' -and $_.unlock.expeditionId -eq $e.id -and $e.unlocksFac -notcontains $_.id } | ForEach-Object { $_.name })
  $more += @($GU.guestTypes | Where-Object { $_.unlock.type -eq 'expedition' -and $_.unlock.expeditionId -eq $e.id -and $e.unlocksGuest -notcontains $_.id } | ForEach-Object { "손님 $($_.name)" })
  $un += $more
  Add-Line "| $($expName[$e.id]) | $($e.floorLabel) | $($e.reqTier) | $(($un | Where-Object { $_ }) -join ' · ') |"
}
Add-Line ''
Add-Line '| 단계 | 구분 | 몬스터 | 첫 보상 | 승리 성장 (공·방·체·운) |'
Add-Line '|---|---|---|---|---|'
foreach ($e in $EXP) {
  foreach ($s in $e.stages) {
    $k = $EXPD.stageKinds.($s.kind); $g = $k.growth
    $mons = ($s.enemies | Group-Object | ForEach-Object { $n = $monName[$_.Name]; if ($_.Count -gt 1) { "$n ×$($_.Count)" } else { $n } }) -join ' · '
    Add-Line "| $($e.name) · $($s.name) | $($k.label) | $mons | $($s.rewardGold)G · 명성 $($s.rewardFame) | +$($g.atk) · +$($g.def) · +$($g.hp) · +$($g.luck) |"
  }
}
Add-Line ''
Add-Line '| 몬스터 | 구분 | 공격 | 방어 | 체력 | 공격 간격 | 기술 |'
Add-Line '|---|---|---|---|---|---|---|'
$sizeName = @{ mob = '잡몹'; mid = '중간 보스'; boss = '보스' }
$skillName = @{ aoe = '3번째 공격마다 전체 공격'; power = '3번째 공격마다 강타' }
foreach ($m in $MON) {
  $sk = if ($m.skill) { "$($m.skillName) ($($skillName[$m.skill]))" } else { '' }
  Add-Line "| $($m.name) | $($sizeName[$m.size]) | $($m.atk) | $($m.def) | $($m.hp) | $($m.spd)초 | $sk |"
}
Add-Line ''
Add-Line ('직업별 전투: ' + (($EXPD.classCombat.PSObject.Properties | ForEach-Object { "$($clsName[$_.Name]) $($_.Value.role) ($($_.Value.interval)초)" }) -join ' · '))
Add-Line ''
Add-Line '---'
Add-Line ''

# 6. 의뢰
Add-Line "## 6. 길드 의뢰 $($QD.quests.Count)종"
Add-Line ''
Add-Line "위에서부터 순서대로, 등급 조건을 채운 의뢰 중 $($QD.maxActive)개가 의뢰판에 올라와요."
Add-Line ''
Add-Line '| 등급 | 의뢰 | 목표 | 보상 |'
Add-Line '|---|---|---|---|'
foreach ($q in $QD.quests) {
  $rw = Get-RewardText $q.reward
  $unl = @($FAC | Where-Object { $_.unlock.type -eq 'quest' -and $_.unlock.questId -eq $q.id } | ForEach-Object { "특수 시설 $($_.name) 해금" })
  if ($unl.Count) { $rw = (@($rw) + $unl | Where-Object { $_ }) -join ' · ' }
  Add-Line "| $($q.rank) | $($q.icon) $($q.title) | $(Get-GoalText $q.goal) | $rw |"
}
Add-Line ''
Add-Line '---'
Add-Line ''

# 7. 그 밖
Add-Line '## 7. 그 밖'
Add-Line ''
Add-Line "### 경영 (``manage.js``, 등급 $($MG.unlockRank)부터)"
Add-Line '| 직원 | 등급 | 효과 | Lv.1 → Lv.3 |'
Add-Line '|---|---|---|---|'
foreach ($s in $MG.staff) { Add-Line "| $($s.icon) $($s.name) | $($s.rank) | $($s.desc) | $($s.levels[0].value) → $($s.levels[-1].value) |" }
Add-Line ''
Add-Line ('### 길드장 유형: ' + (($GM | ForEach-Object { "$($_.icon) $($_.name)" }) -join ' · '))
Add-Line ''
Add-Line ('### 라이벌 길드 ' + $RV.Count + '곳: ' + (($RV | ForEach-Object { $_.name }) -join ' · '))
Add-Line ''
if ($minRun.Count) {
  Add-Line '### 2회차 이후 콘텐츠'
  Add-Line (($minRun.Keys | Sort-Object | ForEach-Object { $n = if ($guestName[$_]) { "손님 $($guestName[$_])" } elseif ($facName[$_]) { $facName[$_] } else { ($HE.heroes | Where-Object id -eq $_ | Select-Object -First 1).name }; "$n ($($minRun[$_])회차~)" }) -join ' · ')
  Add-Line ''
}

$full = Join-Path $root $Out
New-Item -ItemType Directory -Force (Split-Path $full) | Out-Null
[IO.File]::WriteAllText($full, (($L -join "`r`n") + "`r`n"), (New-Object Text.UTF8Encoding $false))
"✅ $Out 생성 ($($L.Count)줄)"
