GAME_DATA.manage = {
  "schemaVersion": 1,
  "unlockRank": "D",
  "highLevelsNote": "시설 Lv.4·5: 각 시설의 Lv.3 수치에 배율을 곱해 자동 생성. rank = 강화에 필요한 협회 등급",
  "highLevels": [
    { "level": 4, "rank": "B", "costX": 6, "incomeX": 1.4, "charmX": 1.35, "upkeepX": 1.6 },
    { "level": 5, "rank": "A", "costX": 16, "incomeX": 1.9, "charmX": 1.8, "upkeepX": 2.3 }
  ],
  "staffNote": "effect: satStart(손님 시작 만족도 +값) · incomeMult(수입 ×값) · spawnMult(손님 도착 ×값, 최대 손님 +(값-1)×20) · upkeepMult(유지비 ×값) · trainMult(용병 단련 ×값) · powerMult(토벌 전투력 ×값). cost = 고용/승급 비용, wage = 하루 급여",
  "staff": [
    {
      "id": "host", "name": "접객원", "icon": "🤵", "rank": "D", "effect": "satStart",
      "desc": "입구에서 손님을 반갑게 맞이해 손님·용병의 시작 만족도가 오릅니다.",
      "levels": [{ "cost": 7500, "wage": 300, "value": 5 }, { "cost": 21000, "wage": 700, "value": 10 }, { "cost": 54000, "wage": 1500, "value": 15 }]
    },
    {
      "id": "accountant", "name": "회계사", "icon": "🧮", "rank": "D", "effect": "incomeMult",
      "desc": "장부를 꼼꼼히 관리해 모든 시설의 수입이 늘어납니다.",
      "levels": [{ "cost": 12000, "wage": 500, "value": 1.06 }, { "cost": 33000, "wage": 1200, "value": 1.12 }, { "cost": 84000, "wage": 2400, "value": 1.18 }]
    },
    {
      "id": "promoter", "name": "홍보 담당", "icon": "📣", "rank": "C", "effect": "spawnMult",
      "desc": "왕도 게시판과 주점에 전단을 돌려 손님이 더 자주, 더 많이 찾아옵니다.",
      "levels": [{ "cost": 18000, "wage": 600, "value": 1.1 }, { "cost": 45000, "wage": 1400, "value": 1.2 }, { "cost": 108000, "wage": 2800, "value": 1.3 }]
    },
    {
      "id": "janitor", "name": "청소부", "icon": "🧹", "rank": "C", "effect": "upkeepMult",
      "desc": "시설을 늘 깨끗하게 관리해 하루 유지비가 줄어듭니다.",
      "levels": [{ "cost": 15000, "wage": 400, "value": 0.85 }, { "cost": 39000, "wage": 900, "value": 0.72 }, { "cost": 96000, "wage": 1800, "value": 0.6 }]
    },
    {
      "id": "trainer", "name": "전속 트레이너", "icon": "🏋️", "rank": "B", "effect": "trainMult",
      "desc": "소속 용병의 훈련을 전담해 시설에서 오르는 스탯이 늘어납니다.",
      "levels": [{ "cost": 27000, "wage": 800, "value": 1.25 }, { "cost": 66000, "wage": 1800, "value": 1.5 }, { "cost": 150000, "wage": 3600, "value": 1.8 }]
    },
    {
      "id": "captain", "name": "경비대장", "icon": "💂", "rank": "B", "effect": "powerMult",
      "desc": "토벌대를 지휘해 파티 전투력이 오릅니다.",
      "levels": [{ "cost": 30000, "wage": 900, "value": 1.08 }, { "cost": 75000, "wage": 2000, "value": 1.16 }, { "cost": 180000, "wage": 4000, "value": 1.25 }]
    }
  ],
  "festivalNote": "축제: 비용 = baseCost + costPerTier × 등급 순서(F=0). days 동안 손님 도착 ×spawnMult · 최대 손님 +capAdd · 시작 만족도 +satStart, 끝나면 명성 +fameEnd. 끝난 뒤 cooldownDays 일 쉬어야 다시 열 수 있음",
  "festival": { "rank": "C", "baseCost": 8000, "costPerTier": 6000, "days": 2, "cooldownDays": 7, "spawnMult": 1.6, "capAdd": 8, "satStart": 15, "fameEnd": 60 },
  "runsNote": "회차: clearRank 달성 = 그 회차 클리어. speedFromRun 회차부터 배속 해금 (클리어 후 이어 하기도 해금). minRun = 그 회차부터 등장하는 손님·영웅·시설. trueEnd = 2회차 이상에서 clearRank + trueEndGuest 손님을 1명 만족시키면 진 엔딩",
  "runs": {
    "clearRank": "S",
    "speedFromRun": 2,
    "ngGold": 3000,
    "minRun": { "legend": 2, "cursed_knight": 2, "hero_bark": 2, "hero_freya": 2, "hero_theodor": 2 },
    "trueEndGuest": "legend"
  }
};
