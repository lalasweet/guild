GAME_DATA.manage = {
  "schemaVersion": 1,
  "unlockRank": "D",
  "highLevelsNote": "시설 Lv.4·5: 각 시설의 Lv.3 수치에 배율을 곱해 자동 생성. rank = 강화에 필요한 협회 등급",
  "highLevels": [
    { "level": 4, "rank": "B", "costX": 6, "incomeX": 1.25, "charmX": 1.35, "upkeepX": 1.6 },
    { "level": 5, "rank": "A", "costX": 16, "incomeX": 1.5, "charmX": 1.8, "upkeepX": 2.3 }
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
  "festival": { "rank": "C", "baseCost": 8000, "costPerTier": 6000, "days": 4, "cooldownDays": 14, "spawnMult": 1.6, "capAdd": 8, "satStart": 15, "fameEnd": 60 },
  "runsNote": "회차: clearRank 달성 = 그 회차 클리어. speedFromRun 회차부터 배속 해금 (클리어 후 이어 하기도 해금). minRun = 그 회차부터 등장하는 손님·영웅·시설. trueEnd = 2회차 이상에서 clearRank + trueEndGuest 손님을 1명 만족시키면 진 엔딩",
  "runs": {
    "clearRank": "S",
    "speedFromRun": 2,
    "ngGold": 3000,
    "minRun": { "legend": 2, "cursed_knight": 2, "hero_bark": 2, "hero_freya": 2, "hero_theodor": 2 },
    "trueEndGuest": "legend",
    "medalNote": "🎖️ 명예 훈장: 회차를 마칠 때(다음 회차 시작) 이번 회차 기록으로 받음. clear = S등급 클리어 기본, award = 시상식 부문 첫 1위마다, grand = 종합 대상마다, boss = 지역 보스 토벌마다, hero = 합류 영웅마다, comboPer = 콤보 이만큼마다 1, happyPer = 만족 손님 이만큼마다 1 (최대 happyMax), trueEnd = 진 엔딩. rating = 평점 기준 훈장 수",
    "medals": { "clear": 10, "award": 6, "grand": 8, "boss": 2, "hero": 1, "comboPer": 5, "happyPer": 150, "happyMax": 10, "trueEnd": 15 },
    "rating": [["S", 70], ["A", 50], ["B", 35], ["C", 0]],
    "perkNote": "🏛️ 유산: 훈장으로 사는 영구 강화 — 다음 회차부터 적용. per = 레벨당 효과, cost = 레벨별 가격(훈장). effect: gold 시작 자금 · fame 시작 명성 · income 수입 % · power 토벌대 전투력 % · hire 고용비 할인 % · rights 시작 증축 권리(층·넓히기 1개씩)",
    "perks": [
      { "id": "pk_gold",   "icon": "💰", "name": "선대의 금고",   "effect": "gold",   "per": 2000, "cost": [4, 6, 9, 12, 16] },
      { "id": "pk_fame",   "icon": "⭐", "name": "이어진 명성",   "effect": "fame",   "per": 40,   "cost": [4, 6, 9, 12, 16] },
      { "id": "pk_income", "icon": "📈", "name": "단골 장부",     "effect": "income", "per": 0.04, "cost": [6, 9, 13, 18, 24] },
      { "id": "pk_power",  "icon": "⚔️", "name": "전설의 교본",   "effect": "power",  "per": 0.05, "cost": [6, 9, 13, 18, 24] },
      { "id": "pk_hire",   "icon": "🤝", "name": "용병 연줄",     "effect": "hire",   "per": 0.06, "cost": [5, 8, 11, 15, 20] },
      { "id": "pk_rights", "icon": "🏗️", "name": "옛 길드 부지", "effect": "rights", "per": 1,    "cost": [8, 14] }
    ]
  },
  "gearNote": "⚒️ 장비 공방: 소속 용병·영웅마다 무기·방어구·장신구 3칸, +1 ~ +10. per = 한 단계마다 오르는 능력치, 비용 = base × growth^(현재 단계). maxByRank = 등급별 최대 단계. smithyId 시설(대장간)이 있으면 비용 smithyDiscount 만큼 할인. tiers = 단계별 이름 앞말, names = 직업별 장비 이름",
  "gear": {
    "unlockRank": "D",
    "growth": 1.55,
    "maxByRank": { "F": 0, "E": 0, "D": 2, "C": 4, "B": 6, "A": 8, "S": 10 },
    "smithyId": "blacksmith",
    "smithyDiscount": 0.15,
    "slots": [
      { "id": "weapon", "name": "무기", "icon": "🗡️", "base": 2000, "per": { "atk": 4 } },
      { "id": "armor", "name": "방어구", "icon": "🛡️", "base": 1800, "per": { "def": 3, "hp": 12 } },
      { "id": "charm", "name": "장신구", "icon": "💍", "base": 1500, "per": { "luck": 1.5, "hp": 6 } }
    ],
    "tiers": ["", "철", "철", "강철", "강철", "미스릴", "미스릴", "오리하르콘", "오리하르콘", "전설의", "전설의"],
    "names": {
      "warrior": { "weapon": "장검", "armor": "판금 갑옷", "charm": "용맹의 휘장" },
      "ranger": { "weapon": "장궁", "armor": "가죽 갑옷", "charm": "매의 깃털" },
      "mage": { "weapon": "마법 지팡이", "armor": "마도 로브", "charm": "마력 반지" },
      "cleric": { "weapon": "철퇴", "armor": "성직자 법의", "charm": "성스러운 묵주" },
      "fighter": { "weapon": "건틀릿", "armor": "수련복", "charm": "기공 팔찌" }
    }
  },
  "heroRoomsNote": "🏠 영웅 숙소: 합류한 영웅마다 방을 Lv.1~5로 꾸밈. costs = 단계별 비용. statPct = 단계마다 영웅 능력치 +%, likedIncomePct = 단계마다 그 영웅이 좋아하는 시설(태그) 수입 +% (여러 영웅이면 합산), lv5SatBonus = Lv.5면 좋아하는 시설의 만족 보너스 +값",
  "heroRooms": {
    "costs": [30000, 80000, 180000, 400000, 900000],
    "statPct": 0.06,
    "likedIncomePct": 0.03,
    "lv5SatBonus": 5,
    "names": ["빈 방", "아늑한 방", "꾸민 방", "영웅의 거처", "명예의 전당", "전설의 성소"]
  }
};
