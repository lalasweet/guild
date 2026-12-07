GAME_DATA.config = {
  "schemaVersion": 1,
  "grid": {
    "cols": 20,
    "floors": 12,
    "tileW": 48,
    "tileH": 54,
    "leftMargin": 64,
    "rightMargin": 82,
    "skyH": 76,
    "bottomMargin": 48,
    "groundFloor": 5,
    "initialOpenFloors": [4, 5],
    "initialColLeft": 6,
    "initialColRight": 13
  },
  "powerWeights": { "atk": 1.1, "def": 1, "hp": 1.1, "luck": 1 },
  "economyNote": "수입 배율: facilityIncomeMult = 시설 이용 수입 · tipMult = 사교 시설 대화 팁 (1 = 원래대로)",
  "economy": { "facilityIncomeMult": 1, "tipMult": 0.8 },
  "trainRate": 0.06,
  "evaluation": {
    "everyDays": 90,
    "prizeMult": 2,
    "rankBonusPerPlace": 60,
    "rivalStatK": 0.75,
    "awards": [
      { "gold": 1, "fame": 15 },
      { "gold": 0.5, "fame": 8 },
      { "gold": 0.2, "fame": 4 }
    ],
    "grandGold": 2,
    "grandFame": 40
  },
  "guestFlow": {
    "baseSec": 14,
    "minSec": 3.5,
    "charmPerStep": 450,
    "tierBonus": 0.06,
    "maxBase": 4,
    "maxPerFacility": 2,
    "maxCap": 24
  },
  "timeNote": "realSecondsPerGameDay 20 = 실제 10분에 게임 한 달(30일), 1년 = 2시간 (창·팝업이 떠서 멈춘 시간은 안 셈). dayCostMult = 하루마다 나가는 돈(시설 유지비 · 직원 급여)에 곱하는 배율 — 하루가 빨라진 만큼 줄여서 실제 시간당 부담은 그대로",
  "time": {
    "realSecondsPerGameDay": 20,
    "dayCostMult": 0.5,
    "daysPerMonth": 30,
    "monthsPerYear": 12,
    "seasons": [
      {
        "id": "spring",
        "name": "봄",
        "icon": "🌸",
        "months": [1, 2, 3],
        "guestRateMult": 1.15,
        "charmNote": "초보 모험가 방문 +15%"
      },
      {
        "id": "summer",
        "name": "여름",
        "icon": "☀️",
        "months": [4, 5, 6],
        "guestRateMult": 1.05,
        "charmNote": "음료·선술집 팁 +15%"
      },
      { "id": "autumn", "name": "가을", "icon": "🍁", "months": [7, 8, 9], "guestRateMult": 1.1, "charmNote": "훈련·장비 구매 활발" },
      {
        "id": "winter",
        "name": "겨울",
        "icon": "❄️",
        "months": [10, 11, 12],
        "guestRateMult": 1,
        "charmNote": "여관·목욕탕 수익 +20%"
      }
    ]
  },
  "zones": [
    {
      "id": "mana",
      "name": "마탑 구역",
      "floors": [0, 1, 2],
      "palette": { "wall": "#2c304f", "trim": "#4f578c", "rock": "#21223b", "rockHi": "#3d416e", "badge": "#99b8ff" },
      "bonusTags": ["mana", "luxury"],
      "desc": "4F~6F 하늘에 닿은 탑층. 맑은 마력이 모여 마법·고급 시설 특화 & 영웅 선호!"
    },
    {
      "id": "living",
      "name": "생활 구역",
      "floors": [3, 4],
      "palette": { "wall": "#463b47", "trim": "#6d5c6e", "rock": "#3b323d", "rockHi": "#564959", "badge": "#7ed68e" },
      "bonusTags": ["lodging", "rest", "sanitation"],
      "desc": "2F~3F 아늑한 목조 층. 여관·목욕탕·화장실의 만족도와 회복력 극대화!"
    },
    {
      "id": "ground",
      "name": "지상 상권",
      "floors": [5],
      "palette": { "wall": "#5c4033", "trim": "#8a5539", "rock": "#4b3b34", "rockHi": "#6b5344", "badge": "#f2bd41" },
      "bonusTags": ["shop", "social"],
      "desc": "미궁 1차 입구와 맞닿은 황금 상권. 상점·선술집 수익 및 유동인구 급증!"
    },
    {
      "id": "training",
      "name": "단련 구역",
      "floors": [6, 7, 8],
      "palette": { "wall": "#47312e", "trim": "#754c43", "rock": "#382524", "rockHi": "#593b37", "badge": "#ff9666" },
      "bonusTags": ["training", "equipment"],
      "desc": "B1~B3 단단한 철광맥 암반층. 훈련장 스탯 성장과 무기·방어구 상점 효율 상승!"
    },
    {
      "id": "abyss",
      "name": "심층 직결",
      "floors": [9, 10, 11],
      "palette": { "wall": "#281c36", "trim": "#59347a", "rock": "#191124", "rockHi": "#392352", "badge": "#d89eff" },
      "bonusTags": ["luxury", "mana", "equipment"],
      "desc": "B4~B6 흑요석 심연층. 제2의 심연 미궁 포털이 열려 정예 모험가들이 직출입합니다!"
    }
  ],
  "rightsNote": "🏗️ 증축 권리: 공사하려면 먼저 협회에서 권리를 사야 함. vertical[n] = n+1번째 새 층(위·아래 합산)을 열 권리 값, horizontal[n] = 각 층 너비를 처음(8칸)보다 hStep×(n+1)칸 넓힐 권리 값. 권리를 사도 공사비(excavation)는 따로 듦",
  "rights": {
    "vertical": [800, 1800, 3200, 5000, 7500, 10500, 14000, 18500, 24000, 30000],
    "horizontal": [500, 1300, 2600, 4500, 7000, 10500],
    "hStep": 2
  },
  "excavation": {
    "horizontalBaseCost": 370,
    "horizontalFloorStep": 120,
    "floorDigCosts": [7070, 5170, 3670, 2450, 0, 0, 870, 1410, 2180, 3130, 4350, 5980]
  },
  "ranks": [
    { "tier": "F", "minScore": 0, "prize": 250 },
    { "tier": "E", "minScore": 3000, "prize": 500 },
    { "tier": "D", "minScore": 15000, "prize": 950 },
    { "tier": "C", "minScore": 50000, "prize": 1650 },
    { "tier": "B", "minScore": 95000, "prize": 2700 },
    { "tier": "A", "minScore": 140000, "prize": 4200 },
    { "tier": "S", "minScore": 185000, "prize": 7000 }
  ],
  "guildScoreNote": "길드 점수 = 명성×fameMult + 총 매력도 + 누적 수입×incomeRate + 발동 콤보 점수 합 + 보스 토벌 점수 합 + 합류한 영웅 전투력 합×heroPowerMult. 콤보 점수 = 재료 시설 중 가장 늦게 해금되는 등급의 comboByRank (3개짜리 콤보는 ×trioMult, 콤보에 \"score\" 를 적으면 그 값). 보스 점수 = 지역 순서대로 bossByRegion",
  "guildScore": {
    "fameMult": 2,
    "incomeRate": 0.01,
    "comboByRank": { "F": 40, "E": 150, "D": 500, "C": 1200, "B": 2500, "A": 4000, "S": 6000 },
    "trioMult": 1.5,
    "bossByRegion": [150, 2000, 6000, 15000, 30000],
    "heroPowerMult": 2
  }
};
