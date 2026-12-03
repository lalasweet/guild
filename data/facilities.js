GAME_DATA.facilities = {
  "schemaVersion": 1,
  "facilities": [
    {
      "id": "wooden_stairs",
      "name": "나무 계단",
      "icon": "🪜",
      "category": "transit",
      "tags": ["transit", "vertical"],
      "width": 1,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 90,
      "moveCost": 20,
      "capacity": 6,
      "useDurationSec": 1,
      "preferredZones": [],
      "zoneBonus": null,
      "levels": [{ "level": 1, "upgradeCost": 0, "income": 0, "charm": 2, "upkeep": 6 }],
      "interaction": null,
      "transit": { "kind": "stairs", "speedMult": 1, "requiresVerticalStack": true, "maxSpanFloors": 12 },
      "desc": "내려갈 층에 지으면 바로 위층과 연결되는 기본 나무 계단. 시설 위에 겹쳐 지을 수 있고 좌우 반전 가능.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "wooden_stairs",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": []
      }
    },
    {
      "id": "pulley_elevator",
      "name": "도르래 승강기",
      "icon": "🛗",
      "category": "transit",
      "tags": ["transit", "vertical"],
      "width": 1,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 420,
      "moveCost": 35,
      "capacity": 8,
      "useDurationSec": 0.6,
      "preferredZones": [],
      "zoneBonus": null,
      "levels": [{ "level": 1, "upgradeCost": 0, "income": 0, "charm": 6, "upkeep": 18 }],
      "interaction": null,
      "transit": { "kind": "elevator", "speedMult": 2.6, "requiresVerticalStack": true, "maxSpanFloors": 12 },
      "desc": "수직으로 쌓아 연속 샤프트를 형성! 계단보다 2.6배 빠르게 층간 고속 이동.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "pulley_elevator",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": []
      }
    },
    {
      "id": "magic_teleporter",
      "name": "마법 전송진",
      "icon": "🌀",
      "category": "transit",
      "tags": ["transit", "mana"],
      "width": 1,
      "unlock": { "type": "expedition", "rank": "D", "expeditionId": "exp_3" },
      "buildCost": 910,
      "moveCost": 60,
      "capacity": 8,
      "useDurationSec": 0.3,
      "preferredZones": ["mana", "abyss"],
      "zoneBonus": { "incomeMult": 1, "charmAdd": 12, "satisfactionAdd": 5, "statGainMult": 1 },
      "levels": [{ "level": 1, "upgradeCost": 0, "income": 0, "charm": 16, "upkeep": 42 }],
      "interaction": null,
      "transit": { "kind": "teleporter", "speedMult": 10, "requiresVerticalStack": false, "maxSpanFloors": 12 },
      "desc": "길드 어디에 놓아도 다른 마법 전송진과 즉시 순간이동으로 연결!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "magic_teleporter",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 24, "y": 34, "radius": 22, "color": "magic" }]
      }
    },
    {
      "id": "restroom",
      "name": "화장실",
      "icon": "🚻",
      "category": "sanitation",
      "tags": ["sanitation", "rest", "basic"],
      "width": 1,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 190,
      "moveCost": 20,
      "capacity": 1,
      "useDurationSec": 3.5,
      "preferredZones": ["living"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 6, "satisfactionAdd": 10, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 0, "charm": 10, "upkeep": 3 },
        { "level": 2, "upgradeCost": 240, "income": 0, "charm": 18, "upkeep": 6 },
        { "level": 3, "upgradeCost": 510, "income": 0, "charm": 28, "upkeep": 9 }
      ],
      "interaction": null,
      "desc": "깔끔하게 관리된 공용 화장실. 손님이 이용하진 않지만 길드의 청결 이미지를 높여 매력도를 올려 줌 (관상용).",
      "render": {
        "mode": "procedural",
        "proceduralKey": "restroom",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": []
      }
    },
    {
      "id": "map_shop",
      "name": "지도 상점",
      "icon": "🗺️",
      "category": "shop",
      "tags": ["shop", "intel"],
      "width": 1,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 300,
      "moveCost": 25,
      "capacity": 1,
      "useDurationSec": 4.5,
      "preferredZones": ["ground", "abyss"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 8, "satisfactionAdd": 5, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 24, "charm": 10, "upkeep": 12 },
        { "level": 2, "upgradeCost": 390, "income": 40, "charm": 18, "upkeep": 21 },
        { "level": 3, "upgradeCost": 810, "income": 64, "charm": 30, "upkeep": 36 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 1, "def": 1, "hp": 0 }, "social": false, "visualState": "shopping" },
      "desc": "1칸 미궁 지형도 전문점. 전속 모험가의 공방 밸런스를 소폭 강화.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "map_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 24, "y": 18, "radius": 16, "color": "warm" }]
      }
    },
    {
      "id": "herb_shop",
      "name": "약초 상점",
      "icon": "🌿",
      "category": "shop",
      "tags": ["shop", "alchemy", "rest"],
      "width": 1,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_1" },
      "buildCost": 350,
      "moveCost": 25,
      "capacity": 1,
      "useDurationSec": 4.5,
      "preferredZones": ["ground", "living"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 9, "satisfactionAdd": 8, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 28, "charm": 12, "upkeep": 15 },
        { "level": 2, "upgradeCost": 450, "income": 48, "charm": 22, "upkeep": 24 },
        { "level": 3, "upgradeCost": 930, "income": 74, "charm": 34, "upkeep": 42 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 0, "def": 0, "hp": 6 }, "social": false, "visualState": "shopping" },
      "desc": "1칸 회복 약초와 포션 판매점. 전속 모험가의 최대 체력 강화.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "herb_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 24, "y": 20, "radius": 16, "color": "emerald" }]
      }
    },
    {
      "id": "small_garden",
      "name": "작은 정원",
      "icon": "🌷",
      "category": "rest",
      "tags": ["rest", "nature", "basic"],
      "width": 1,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_1" },
      "buildCost": 280,
      "moveCost": 20,
      "capacity": 1,
      "useDurationSec": 5,
      "preferredZones": ["living", "ground"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 12, "satisfactionAdd": 15, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 16, "charm": 16, "upkeep": 9 },
        { "level": 2, "upgradeCost": 360, "income": 28, "charm": 28, "upkeep": 15 },
        { "level": 3, "upgradeCost": 780, "income": 46, "charm": 46, "upkeep": 27 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 0, "hp": 4 }, "social": false, "visualState": "resting" },
      "desc": "1칸 아담한 실내 꽃정원. 나비가 날아다니는 화단 옆 벤치에서 지친 마음을 치유합니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "small_garden",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 16, "radius": 16, "color": "emerald" }]
      }
    },
    {
      "id": "bounty_board",
      "name": "현상금 게시판",
      "icon": "📜",
      "category": "shop",
      "tags": ["intel", "combat", "basic"],
      "width": 1,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "rookie", "happy": 360 },
      "buildCost": 240,
      "moveCost": 20,
      "capacity": 1,
      "useDurationSec": 4,
      "preferredZones": ["ground", "training"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 8, "satisfactionAdd": 6, "statGainMult": 1.15 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 21, "charm": 10, "upkeep": 9 },
        { "level": 2, "upgradeCost": 330, "income": 36, "charm": 18, "upkeep": 15 },
        { "level": 3, "upgradeCost": 690, "income": 57, "charm": 30, "upkeep": 24 }
      ],
      "interaction": { "satisfiesNeed": "quest", "statEffects": { "atk": 2, "def": 0, "hp": 0 }, "social": false, "visualState": "reading" },
      "desc": "1칸 몬스터 현상수배 전단지가 빼곡한 정보 보드. 토벌 의욕을 자극해 ATK를 올려줍니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "bounty_board",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 24, "y": 14, "radius": 14, "color": "warm" }]
      }
    },
    {
      "id": "fortune_tent",
      "name": "점술가 천막",
      "icon": "🌙",
      "category": "mana",
      "tags": ["mana", "entertainment", "luxury"],
      "width": 1,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "mage", "happy": 192 },
      "buildCost": 330,
      "moveCost": 25,
      "capacity": 1,
      "useDurationSec": 4.5,
      "preferredZones": ["mana", "ground"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 12, "satisfactionAdd": 12, "statGainMult": 1.1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 27, "charm": 15, "upkeep": 12 },
        { "level": 2, "upgradeCost": 420, "income": 46, "charm": 26, "upkeep": 21 },
        { "level": 3, "upgradeCost": 870, "income": 74, "charm": 42, "upkeep": 36 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 1, "hp": 2 }, "social": false, "visualState": "reading" },
      "desc": "1칸 신비로운 수정구 운세 부스. 카지노 옆에 두면 대박 운세 시너지가 터집니다!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "fortune_tent",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 28, "radius": 18, "color": "magic" }]
      }
    },
    {
      "id": "skewer_stall",
      "name": "꼬치 노점",
      "icon": "🍢",
      "category": "social",
      "tags": ["food", "shop", "basic"],
      "width": 1,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "rookie", "happy": 144 },
      "buildCost": 260,
      "moveCost": 20,
      "capacity": 1,
      "useDurationSec": 3.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 9, "satisfactionAdd": 10, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 22, "charm": 11, "upkeep": 9 },
        { "level": 2, "upgradeCost": 340, "income": 39, "charm": 20, "upkeep": 18 },
        { "level": 3, "upgradeCost": 720, "income": 62, "charm": 32, "upkeep": 30 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 0, "def": 0, "hp": 5 }, "social": false, "visualState": "eating" },
      "desc": "1칸 숯불 꼬치·빵 테이크아웃 노점. 지상 입구 자투리 칸에서 빠른 회전율로 수익을 냅니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "skewer_stall",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 30, "radius": 16, "color": "warm" }]
      }
    },
    {
      "id": "locker_room",
      "name": "물품 보관소",
      "icon": "🔐",
      "category": "rest",
      "tags": ["rest", "sanitation", "basic"],
      "width": 1,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 230,
      "moveCost": 20,
      "capacity": 1,
      "useDurationSec": 3.5,
      "preferredZones": ["living", "ground"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 8, "satisfactionAdd": 12, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 16, "charm": 9, "upkeep": 6 },
        { "level": 2, "upgradeCost": 300, "income": 28, "charm": 16, "upkeep": 12 },
        { "level": 3, "upgradeCost": 630, "income": 45, "charm": 26, "upkeep": 21 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 1, "hp": 2 }, "social": false, "visualState": "busy" },
      "desc": "1칸 모험가 전용 잠금 보관함. 온천이나 여관 옆에 배치하면 편의성과 만족도가 크게 오릅니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "locker_room",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": []
      }
    },
    {
      "id": "guild_reception",
      "name": "길드 접수처",
      "icon": "📋",
      "category": "reception",
      "tags": ["reception", "social", "intel", "basic"],
      "width": 2,
      "unique": true,
      "indestructible": true,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 200,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 4.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 12, "satisfactionAdd": 12, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 27, "charm": 18, "upkeep": 12 },
        { "level": 2, "upgradeCost": 450, "income": 48, "charm": 32, "upkeep": 24 },
        { "level": 3, "upgradeCost": 1020, "income": 79, "charm": 52, "upkeep": 42 }
      ],
      "interaction": {
        "satisfiesNeed": "quest",
        "statEffects": { "atk": 1, "def": 1, "hp": 2 },
        "social": false,
        "visualState": "reception"
      },
      "desc": "길드 입구를 지키는 핵심 본부 시설! 의뢰 접수와 안내로 모험가들을 맞이합니다. (철거 불가·이동/강화 가능)",
      "render": {
        "mode": "procedural",
        "proceduralKey": "guild_reception",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 20, "y": 20, "radius": 22, "color": "warm" }, { "x": 76, "y": 20, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "inn",
      "name": "모험가 여관",
      "icon": "🛏️",
      "category": "lodging",
      "tags": ["lodging", "rest", "basic"],
      "width": 2,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 220,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 7.5,
      "preferredZones": ["living"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 10, "satisfactionAdd": 15, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 36, "charm": 16, "upkeep": 18 },
        { "level": 2, "upgradeCost": 510, "income": 62, "charm": 28, "upkeep": 33 },
        { "level": 3, "upgradeCost": 1140, "income": 98, "charm": 45, "upkeep": 54 }
      ],
      "interaction": { "satisfiesNeed": "sleep", "statEffects": { "atk": 0, "def": 0, "hp": 4 }, "social": false, "visualState": "sleeping" },
      "desc": "2칸 표준 숙박 시설(최대 2명). 이불 속에서 푹 쉬며 체력을 회복.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "inn",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 20, "radius": 22, "color": "warm" }]
      }
    },
    {
      "id": "tavern",
      "name": "선술집",
      "icon": "🍺",
      "category": "social",
      "tags": ["social", "food", "basic"],
      "width": 2,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 240,
      "moveCost": 30,
      "capacity": 3,
      "useDurationSec": 6.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 10, "satisfactionAdd": 10, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 33, "charm": 18, "upkeep": 21 },
        { "level": 2, "upgradeCost": 570, "income": 57, "charm": 30, "upkeep": 36 },
        { "level": 3, "upgradeCost": 1230, "income": 92, "charm": 48, "upkeep": 60 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 0, "def": 0, "hp": 3 }, "social": true, "visualState": "drinking" },
      "desc": "2칸 사교 공간(최대 3명). 2명 이상 모이면 모험담 대화가 터지며 추가 팁 발생!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "tavern",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 22, "radius": 22, "color": "warm" }, { "x": 74, "y": 22, "radius": 20, "color": "warm" }]
      }
    },
    {
      "id": "adventurer_shop",
      "name": "모험가 상점",
      "icon": "🎒",
      "category": "shop",
      "tags": ["shop", "basic"],
      "width": 2,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 210,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 8, "satisfactionAdd": 5, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 32, "charm": 14, "upkeep": 15 },
        { "level": 2, "upgradeCost": 500, "income": 54, "charm": 25, "upkeep": 27 },
        { "level": 3, "upgradeCost": 1050, "income": 84, "charm": 40, "upkeep": 45 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 1, "def": 0, "hp": 2 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 종합 탐사 잡화점. 횃불·밧줄·배낭 등 기초 장비를 판매.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "adventurer_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 48, "y": 18, "radius": 20, "color": "warm" }]
      }
    },
    {
      "id": "sword_dojo",
      "name": "검술 훈련장",
      "icon": "⚔️",
      "category": "training",
      "tags": ["training", "combat"],
      "width": 2,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 260,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["training"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 6, "satisfactionAdd": 5, "statGainMult": 1.35 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 26, "charm": 12, "upkeep": 18 },
        { "level": 2, "upgradeCost": 600, "income": 44, "charm": 22, "upkeep": 33 },
        { "level": 3, "upgradeCost": 1260, "income": 69, "charm": 34, "upkeep": 54 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 3, "def": 1, "hp": 0 }, "social": false, "visualState": "training" },
      "desc": "2칸 근접 검술 도장. 이용하는 전속 모험가의 ATK를 대폭 단련!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "sword_dojo",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 48, "y": 16, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "archery_range",
      "name": "궁술 훈련장",
      "icon": "🏹",
      "category": "training",
      "tags": ["training", "combat"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_1" },
      "buildCost": 490,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["training"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 7, "satisfactionAdd": 5, "statGainMult": 1.35 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 28, "charm": 14, "upkeep": 18 },
        { "level": 2, "upgradeCost": 630, "income": 48, "charm": 24, "upkeep": 33 },
        { "level": 3, "upgradeCost": 1320, "income": 75, "charm": 38, "upkeep": 54 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 3, "def": 0, "hp": 2 }, "social": false, "visualState": "training" },
      "desc": "2칸 정밀 사격 훈련장. 원거리 공격력과 명중 감각을 단련!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "archery_range",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": []
      }
    },
    {
      "id": "bathhouse",
      "name": "간이 목욕탕",
      "icon": "♨️",
      "category": "rest",
      "tags": ["rest", "lodging", "sanitation"],
      "width": 2,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "buildCost": 260,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 6.5,
      "preferredZones": ["living", "mana"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 12, "satisfactionAdd": 18, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 39, "charm": 20, "upkeep": 24 },
        { "level": 2, "upgradeCost": 600, "income": 66, "charm": 34, "upkeep": 42 },
        { "level": 3, "upgradeCost": 1290, "income": 104, "charm": 52, "upkeep": 66 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 1, "hp": 5 }, "social": false, "visualState": "bathing" },
      "desc": "2칸 따뜻한 대중탕(최대 2명). 피로를 풀며 영웅 만족도를 빠르게 높임.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "bathhouse",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 26, "radius": 22, "color": "warm" }]
      }
    },
    {
      "id": "weapon_shop",
      "name": "무기 상점",
      "icon": "🗡️",
      "category": "equipment",
      "tags": ["shop", "equipment", "combat"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "E", "expeditionId": "exp_2" },
      "buildCost": 630,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["training", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 10, "satisfactionAdd": 5, "statGainMult": 1.25 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 51, "charm": 20, "upkeep": 30 },
        { "level": 2, "upgradeCost": 780, "income": 84, "charm": 34, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1650, "income": 131, "charm": 54, "upkeep": 78 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 4, "def": 0, "hp": 0 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 고급 무구 공방. 전속 모험가가 들를 때마다 강력한 무기로 ATK 증가!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "weapon_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 18, "y": 34, "radius": 22, "color": "warm" }]
      }
    },
    {
      "id": "armor_shop",
      "name": "방어구 상점",
      "icon": "🛡️",
      "category": "equipment",
      "tags": ["shop", "equipment", "combat"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "E", "expeditionId": "exp_2" },
      "buildCost": 630,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["training", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 10, "satisfactionAdd": 5, "statGainMult": 1.25 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 50, "charm": 20, "upkeep": 30 },
        { "level": 2, "upgradeCost": 780, "income": 82, "charm": 34, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1650, "income": 129, "charm": 54, "upkeep": 78 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 0, "def": 4, "hp": 4 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 강철 갑옷·방패 전문점. 전속 모험가의 DEF와 생존력을 크게 향상!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "armor_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 78, "y": 20, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "accessory_shop",
      "name": "장신구 상점",
      "icon": "💍",
      "category": "luxury",
      "tags": ["shop", "luxury", "mana"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "D", "expeditionId": "exp_3" },
      "buildCost": 840,
      "moveCost": 40,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["mana", "abyss", "ground"],
      "zoneBonus": { "incomeMult": 1.35, "charmAdd": 16, "satisfactionAdd": 15, "statGainMult": 1.2 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 69, "charm": 30, "upkeep": 42 },
        { "level": 2, "upgradeCost": 1020, "income": 114, "charm": 48, "upkeep": 66 },
        { "level": 3, "upgradeCost": 2100, "income": 180, "charm": 72, "upkeep": 102 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 2, "def": 2, "hp": 4 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 마법 반지와 부적 상점. 높은 수익과 함께 영웅 모험가 만족도 대폭 상승!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "accessory_shop",
        "spriteSheet": null,
        "hasForegroundLayer": false,
        "lightSources": [{ "x": 48, "y": 24, "radius": 22, "color": "magic" }]
      }
    },
    {
      "id": "billiards",
      "name": "당구장",
      "icon": "🎱",
      "category": "social",
      "tags": ["social", "entertainment", "rest"],
      "width": 2,
      "unlock": { "type": "merchant", "rank": "F", "expeditionId": null, "price": 500 },
      "buildCost": 470,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["ground", "living"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 12, "satisfactionAdd": 12, "statGainMult": 1.15 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 40, "charm": 20, "upkeep": 21 },
        { "level": 2, "upgradeCost": 630, "income": 69, "charm": 34, "upkeep": 36 },
        { "level": 3, "upgradeCost": 1320, "income": 109, "charm": 54, "upkeep": 60 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 2, "def": 1, "hp": 0 }, "social": true, "visualState": "playing" },
      "desc": "2칸 클래식 당구 클럽(최대 2명). 2명이 대결하면 내기 팁이 터지고 정밀한 각도 감각(ATK·DEF)이 상승!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "billiards",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 32, "y": 18, "radius": 20, "color": "emerald" }, { "x": 64, "y": 18, "radius": 20, "color": "emerald" }]
      }
    },
    {
      "id": "casino",
      "name": "지하 카지노",
      "icon": "🎰",
      "category": "luxury",
      "tags": ["social", "luxury", "entertainment"],
      "width": 2,
      "unlock": { "type": "merchant", "rank": "F", "expeditionId": null, "price": 1000 },
      "buildCost": 770,
      "moveCost": 40,
      "capacity": 3,
      "useDurationSec": 5.5,
      "preferredZones": ["ground", "abyss"],
      "zoneBonus": { "incomeMult": 1.35, "charmAdd": 18, "satisfactionAdd": 14, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 64, "charm": 28, "upkeep": 42 },
        { "level": 2, "upgradeCost": 990, "income": 111, "charm": 48, "upkeep": 72 },
        { "level": 3, "upgradeCost": 2070, "income": 176, "charm": 74, "upkeep": 114 }
      ],
      "interaction": {
        "satisfiesNeed": "drink",
        "statEffects": { "atk": 0, "def": 0, "hp": 2 },
        "social": true,
        "visualState": "gambling",
        "jackpotChance": 0.25
      },
      "desc": "2칸 환락의 룰렛·슬롯머신 하우스(최대 3명)! 이용 시 25% 확률로 🎰 잭팟(수익 2배)이 터집니다!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "casino",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 20, "radius": 22, "color": "warm" }, { "x": 74, "y": 20, "radius": 22, "color": "magic" }]
      }
    },
    {
      "id": "campfire_lounge",
      "name": "모닥불 쉼터",
      "icon": "🔥",
      "category": "rest",
      "tags": ["rest", "social", "basic"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "veteran", "happy": 144 },
      "buildCost": 330,
      "moveCost": 25,
      "capacity": 3,
      "useDurationSec": 6,
      "preferredZones": ["living", "ground"],
      "zoneBonus": { "incomeMult": 1.22, "charmAdd": 12, "satisfactionAdd": 16, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 27, "charm": 18, "upkeep": 12 },
        { "level": 2, "upgradeCost": 450, "income": 48, "charm": 32, "upkeep": 24 },
        { "level": 3, "upgradeCost": 990, "income": 78, "charm": 50, "upkeep": 42 }
      ],
      "interaction": { "satisfiesNeed": "sleep", "statEffects": { "atk": 0, "def": 1, "hp": 6 }, "social": true, "visualState": "resting" },
      "desc": "2칸 따뜻한 모닥불과 스튜 솥이 있는 휴식처(최대 3명). 모험가들이 둘러앉아 담소를 나눕니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "campfire_lounge",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 34, "radius": 28, "color": "warm" }]
      }
    },
    {
      "id": "bard_stage",
      "name": "바드의 공연장",
      "icon": "🎵",
      "category": "social",
      "tags": ["social", "entertainment", "luxury"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "bard", "happy": 144 },
      "buildCost": 540,
      "moveCost": 30,
      "capacity": 3,
      "useDurationSec": 6.5,
      "preferredZones": ["ground", "living"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 18, "satisfactionAdd": 18, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 44, "charm": 26, "upkeep": 27 },
        { "level": 2, "upgradeCost": 720, "income": 74, "charm": 44, "upkeep": 45 },
        { "level": 3, "upgradeCost": 1470, "income": 117, "charm": 68, "upkeep": 72 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 1, "hp": 3 }, "social": true, "visualState": "listening" },
      "desc": "2칸 음유시인의 류트와 하프 선율이 울리는 소극장(최대 3명). 2명 이상 모이면 앵콜 팁이 쏟아집니다!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "bard_stage",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 26, "y": 18, "radius": 22, "color": "warm" }, { "x": 70, "y": 18, "radius": 22, "color": "warm" }]
      }
    },
    {
      "id": "magic_library",
      "name": "마법 도서관",
      "icon": "📚",
      "category": "mana",
      "tags": ["mana", "intel", "training"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "scholar", "happy": 192 },
      "buildCost": 600,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 6.5,
      "preferredZones": ["mana", "abyss"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 16, "satisfactionAdd": 12, "statGainMult": 1.35 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 45, "charm": 26, "upkeep": 27 },
        { "level": 2, "upgradeCost": 780, "income": 76, "charm": 44, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1620, "income": 122, "charm": 70, "upkeep": 75 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 3, "def": 2, "hp": 2 }, "social": false, "visualState": "studying" },
      "desc": "2칸 고대 마도서와 부유하는 서적이 가득한 서고. 전속 모험가의 공방 지식을 균형 있게 강화!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "magic_library",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 22, "radius": 24, "color": "magic" }]
      }
    },
    {
      "id": "alchemy_workshop",
      "name": "연금술 공방",
      "icon": "⚗️",
      "category": "mana",
      "tags": ["alchemy", "mana", "shop"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "E", "expeditionId": "exp_3" },
      "buildCost": 560,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["mana", "ground"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 14, "satisfactionAdd": 10, "statGainMult": 1.2 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 46, "charm": 22, "upkeep": 27 },
        { "level": 2, "upgradeCost": 740, "income": 80, "charm": 38, "upkeep": 45 },
        { "level": 3, "upgradeCost": 1530, "income": 126, "charm": 60, "upkeep": 72 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 1, "def": 2, "hp": 5 }, "social": false, "visualState": "crafting" },
      "desc": "2칸 에메랄드 가마솥이 보글거리는 연금술 작업실. 시약 정제로 방어력과 체력을 보강합니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "alchemy_workshop",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 34, "y": 32, "radius": 22, "color": "emerald" }]
      }
    },
    {
      "id": "potion_lab",
      "name": "물약 연구소",
      "icon": "🧪",
      "category": "mana",
      "tags": ["alchemy", "mana", "shop"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "abyss_hunter", "happy": 144 },
      "buildCost": 610,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["mana", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 16, "satisfactionAdd": 12, "statGainMult": 1.25 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 51, "charm": 24, "upkeep": 30 },
        { "level": 2, "upgradeCost": 810, "income": 87, "charm": 42, "upkeep": 51 },
        { "level": 3, "upgradeCost": 1680, "income": 138, "charm": 66, "upkeep": 81 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 2, "def": 0, "hp": 8 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 정밀 증류관으로 비약을 개발하는 연구소. 전속 모험가의 최대 체력과 전투 지속력을 크게 높임!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "potion_lab",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 26, "radius": 22, "color": "magic" }]
      }
    },
    {
      "id": "blacksmith",
      "name": "대장간",
      "icon": "🔨",
      "category": "equipment",
      "tags": ["equipment", "combat", "training"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "dwarf", "happy": 192 },
      "buildCost": 580,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["training", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 12, "satisfactionAdd": 8, "statGainMult": 1.35 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 48, "charm": 20, "upkeep": 30 },
        { "level": 2, "upgradeCost": 760, "income": 81, "charm": 34, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1590, "income": 129, "charm": 54, "upkeep": 78 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 4, "def": 2, "hp": 0 }, "social": false, "visualState": "forging" },
      "desc": "2칸 불꽃 튀는 용광로와 모루 공방. 무구를 직접 단조·수리해 전속 모험가의 ATK·DEF를 강력 강화!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "blacksmith",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 20, "y": 30, "radius": 26, "color": "warm" }]
      }
    },
    {
      "id": "stable",
      "name": "마굿간",
      "icon": "🐴",
      "category": "shop",
      "tags": ["shop", "rest", "basic"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "merchant", "happy": 192 },
      "buildCost": 400,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 14, "satisfactionAdd": 12, "statGainMult": 1.1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 36, "charm": 18, "upkeep": 18 },
        { "level": 2, "upgradeCost": 540, "income": 62, "charm": 30, "upkeep": 33 },
        { "level": 3, "upgradeCost": 1140, "income": 98, "charm": 48, "upkeep": 54 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 0, "def": 2, "hp": 4 }, "social": false, "visualState": "resting" },
      "desc": "2칸 원정 군마와 짐수레를 돌보는 마굿간. 지상 상권 배치 시 수익과 만족도가 크게 오릅니다!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "stable",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 78, "y": 18, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "hero_memorial",
      "name": "용사의 무덤(추모관)",
      "icon": "🪦",
      "category": "luxury",
      "tags": ["mana", "rest", "luxury"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "B", "expeditionId": null },
      "buildCost": 660,
      "moveCost": 40,
      "capacity": 2,
      "useDurationSec": 6.5,
      "preferredZones": ["mana", "living", "abyss"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 24, "satisfactionAdd": 22, "statGainMult": 1.25 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 39, "charm": 34, "upkeep": 24 },
        { "level": 2, "upgradeCost": 870, "income": 68, "charm": 56, "upkeep": 42 },
        { "level": 3, "upgradeCost": 1800, "income": 111, "charm": 88, "upkeep": 66 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 2, "def": 2, "hp": 4 }, "social": false, "visualState": "praying" },
      "desc": "2칸 선대 용사들을 기리는 경건한 추모관. 높은 매력도와 함께 참배하는 모험가들의 전 스탯을 고취!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "hero_memorial",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [
          { "x": 20, "y": 26, "radius": 18, "color": "warm" },
          { "x": 76, "y": 26, "radius": 18, "color": "warm" },
          { "x": 48, "y": 20, "radius": 22, "color": "magic" }
        ]
      }
    },
    {
      "id": "luxury_inn",
      "name": "고급 여관",
      "icon": "🏨",
      "category": "lodging",
      "tags": ["lodging", "rest", "luxury"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "noble", "happy": 144 },
      "buildCost": 800,
      "moveCost": 40,
      "capacity": 2,
      "useDurationSec": 7.5,
      "preferredZones": ["living", "mana"],
      "zoneBonus": { "incomeMult": 1.32, "charmAdd": 22, "satisfactionAdd": 26, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 72, "charm": 36, "upkeep": 42 },
        { "level": 2, "upgradeCost": 1050, "income": 122, "charm": 58, "upkeep": 72 },
        { "level": 3, "upgradeCost": 2180, "income": 191, "charm": 90, "upkeep": 114 }
      ],
      "interaction": {
        "satisfiesNeed": "sleep",
        "statEffects": { "atk": 1, "def": 1, "hp": 10 },
        "social": false,
        "visualState": "sleeping"
      },
      "desc": "2칸 왕실풍 캐노피 침대와 샹들리에가 빛나는 스위트룸! 귀족·영웅 만족도와 숙박 수익이 최상급.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "luxury_inn",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 16, "radius": 26, "color": "warm" }]
      }
    },
    {
      "id": "guild_bank",
      "name": "길드 은행",
      "icon": "🏦",
      "category": "luxury",
      "tags": ["shop", "luxury", "intel"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 740,
      "moveCost": 40,
      "capacity": 2,
      "useDurationSec": 5,
      "preferredZones": ["ground", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 18, "satisfactionAdd": 12, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 51, "charm": 26, "upkeep": 30 },
        { "level": 2, "upgradeCost": 960, "income": 88, "charm": 44, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1980, "income": 141, "charm": 68, "upkeep": 78 }
      ],
      "interaction": {
        "satisfiesNeed": "shop",
        "statEffects": { "atk": 0, "def": 1, "hp": 0 },
        "social": false,
        "visualState": "banking",
        "bankInterestRate": 0.015
      },
      "desc": "2칸 철제 금고와 금괴가 쌓인 환전·예치 은행! 이용 시 보유 골드의 1.5%가 추가 이자 수익으로 정산됩니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "guild_bank",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 26, "y": 18, "radius": 20, "color": "warm" }, { "x": 70, "y": 18, "radius": 20, "color": "warm" }]
      }
    },
    {
      "id": "hot_spring",
      "name": "온천",
      "icon": "♨️",
      "category": "rest",
      "tags": ["rest", "lodging", "mana"],
      "width": 2,
      "unlock": { "type": "merchant", "rank": "F", "expeditionId": null, "price": 1200 },
      "buildCost": 680,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 7,
      "preferredZones": ["living", "mana"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 20, "satisfactionAdd": 24, "statGainMult": 1.1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 62, "charm": 32, "upkeep": 36 },
        { "level": 2, "upgradeCost": 900, "income": 104, "charm": 52, "upkeep": 60 },
        { "level": 3, "upgradeCost": 1890, "income": 164, "charm": 82, "upkeep": 96 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 2, "hp": 9 }, "social": false, "visualState": "bathing" },
      "desc": "2칸 대나무 약수통과 자연석으로 꾸민 천연 지하 온천! 겨울철 수익과 영웅 만족도 상승에 탁월합니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "hot_spring",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 20, "y": 20, "radius": 20, "color": "warm" }, { "x": 76, "y": 20, "radius": 20, "color": "warm" }]
      }
    },
    {
      "id": "restaurant",
      "name": "음식점",
      "icon": "🍽️",
      "category": "social",
      "tags": ["food", "social", "rest"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 510,
      "moveCost": 30,
      "capacity": 3,
      "useDurationSec": 6,
      "preferredZones": ["ground", "living"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 14, "satisfactionAdd": 16, "statGainMult": 1.15 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 44, "charm": 22, "upkeep": 24 },
        { "level": 2, "upgradeCost": 660, "income": 74, "charm": 38, "upkeep": 42 },
        { "level": 3, "upgradeCost": 1380, "income": 116, "charm": 60, "upkeep": 66 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 1, "hp": 10 }, "social": true, "visualState": "eating" },
      "desc": "2칸 화덕 구이와 미궁 스튜를 내놓는 식당(최대 3명)! 식사로 체력(HP)을 크게 높이고 회식 팁이 터집니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "restaurant",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 20, "y": 28, "radius": 22, "color": "warm" }, { "x": 66, "y": 20, "radius": 20, "color": "warm" }]
      }
    },
    {
      "id": "appraisal_shop",
      "name": "전리품 감정소",
      "icon": "🔍",
      "category": "shop",
      "tags": ["shop", "intel", "luxury"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "merchant", "happy": 360 },
      "buildCost": 600,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["ground", "abyss"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 14, "satisfactionAdd": 10, "statGainMult": 1.15 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 50, "charm": 22, "upkeep": 27 },
        { "level": 2, "upgradeCost": 780, "income": 84, "charm": 38, "upkeep": 48 },
        { "level": 3, "upgradeCost": 1620, "income": 134, "charm": 60, "upkeep": 75 }
      ],
      "interaction": {
        "satisfiesNeed": "shop",
        "statEffects": { "atk": 2, "def": 2, "hp": 0 },
        "social": false,
        "visualState": "shopping",
        "appraisalChance": 0.25
      },
      "desc": "2칸 미확인 던전 유물을 감정하는 전문점! 25% 확률로 🔍 희귀 유물 감정 대성공(수익 2.2배)이 터집니다!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "appraisal_shop",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 24, "radius": 22, "color": "magic" }]
      }
    },
    {
      "id": "monster_butcher",
      "name": "마물 소재점",
      "icon": "🥩",
      "category": "shop",
      "tags": ["shop", "food", "combat"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_2" },
      "buildCost": 490,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 5,
      "preferredZones": ["ground", "training"],
      "zoneBonus": { "incomeMult": 1.26, "charmAdd": 12, "satisfactionAdd": 8, "statGainMult": 1.2 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 42, "charm": 18, "upkeep": 21 },
        { "level": 2, "upgradeCost": 640, "income": 72, "charm": 32, "upkeep": 39 },
        { "level": 3, "upgradeCost": 1350, "income": 114, "charm": 50, "upkeep": 63 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 2, "def": 1, "hp": 4 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 드래곤 고기·슬라임 젤리·뿔을 손질해 파는 던전 특화 소재점! 음식점과 붙이면 미식 콤보 발동.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "monster_butcher",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 18, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "healing_chapel",
      "name": "치유 성당",
      "icon": "⛪",
      "category": "rest",
      "tags": ["rest", "mana", "sanitation"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "C", "expeditionId": null },
      "buildCost": 610,
      "moveCost": 35,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["living", "mana"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 20, "satisfactionAdd": 22, "statGainMult": 1.2 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 44, "charm": 28, "upkeep": 24 },
        { "level": 2, "upgradeCost": 810, "income": 74, "charm": 48, "upkeep": 42 },
        { "level": 3, "upgradeCost": 1680, "income": 117, "charm": 76, "upkeep": 66 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 3, "hp": 10 }, "social": false, "visualState": "praying" },
      "desc": "2칸 성스러운 치유 기도로 부상과 저주를 정화하는 작은 신전. DEF와 최대 체력을 크게 강화합니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "healing_chapel",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 48, "y": 18, "radius": 24, "color": "warm" }]
      }
    },
    {
      "id": "brewery",
      "name": "지하 양조장",
      "icon": "🍷",
      "category": "social",
      "tags": ["food", "social", "alchemy"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "D", "expeditionId": "exp_4" },
      "buildCost": 540,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 5.5,
      "preferredZones": ["living", "training"],
      "zoneBonus": { "incomeMult": 1.28, "charmAdd": 14, "satisfactionAdd": 12, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 46, "charm": 20, "upkeep": 24 },
        { "level": 2, "upgradeCost": 720, "income": 80, "charm": 34, "upkeep": 42 },
        { "level": 3, "upgradeCost": 1470, "income": 126, "charm": 54, "upkeep": 66 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 1, "hp": 4 }, "social": true, "visualState": "drinking" },
      "desc": "2칸 오크통 에일과 지하 와인을 숙성하는 저장고. 선술집 바로 아래층에 배치하면 수직 특급 콤보!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "brewery",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 24, "y": 20, "radius": 18, "color": "warm" }]
      }
    },
    {
      "id": "grand_hall",
      "name": "길드 대연회장",
      "icon": "🏰",
      "category": "social",
      "tags": ["social", "luxury", "landmark"],
      "width": 3,
      "unlock": { "type": "rank", "rank": "B", "expeditionId": null },
      "buildCost": 1360,
      "moveCost": 60,
      "capacity": 4,
      "useDurationSec": 7,
      "preferredZones": ["ground", "living"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 24, "satisfactionAdd": 18, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 88, "charm": 45, "upkeep": 66 },
        { "level": 2, "upgradeCost": 1580, "income": 146, "charm": 72, "upkeep": 102 },
        { "level": 3, "upgradeCost": 3150, "income": 232, "charm": 110, "upkeep": 150 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 1, "hp": 8 }, "social": true, "visualState": "drinking" },
      "desc": "3칸 대형 랜드마크(최대 4명)! 성대한 연회와 샹들리에로 막대한 매력과 팁을 창출.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "grand_hall",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 42, "y": 18, "radius": 26, "color": "warm" }, { "x": 102, "y": 18, "radius": 26, "color": "warm" }]
      }
    },
    {
      "id": "arena",
      "name": "지하 투기장",
      "icon": "🏟️",
      "category": "training",
      "tags": ["training", "combat", "entertainment", "landmark"],
      "width": 3,
      "unlock": { "type": "rank", "rank": "A", "expeditionId": null },
      "buildCost": 1330,
      "moveCost": 65,
      "capacity": 3,
      "useDurationSec": 6.5,
      "preferredZones": ["training", "abyss"],
      "zoneBonus": { "incomeMult": 1.32, "charmAdd": 24, "satisfactionAdd": 14, "statGainMult": 1.45 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 96, "charm": 48, "upkeep": 72 },
        { "level": 2, "upgradeCost": 1720, "income": 161, "charm": 78, "upkeep": 114 },
        { "level": 3, "upgradeCost": 3520, "income": 259, "charm": 118, "upkeep": 168 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 6, "def": 4, "hp": 6 }, "social": true, "visualState": "training" },
      "desc": "3칸 대형 콜로세움 격투장(최대 3명)! 모험가들이 실전 대련을 펼치며 관중 수익과 스탯을 초고속 성장!",
      "render": {
        "mode": "procedural",
        "proceduralKey": "arena",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 20, "y": 20, "radius": 26, "color": "warm" }, { "x": 124, "y": 20, "radius": 26, "color": "warm" }]
      }
    },
    {
      "id": "royal_lounge",
      "name": "황실 귀빈 라운지",
      "icon": "👑",
      "category": "luxury",
      "tags": ["luxury", "social", "landmark"],
      "width": 3,
      "unlock": { "type": "expedition", "rank": "C", "expeditionId": "exp_5" },
      "buildCost": 1610,
      "moveCost": 75,
      "capacity": 4,
      "useDurationSec": 7,
      "preferredZones": ["mana", "abyss", "ground"],
      "zoneBonus": { "incomeMult": 1.36, "charmAdd": 36, "satisfactionAdd": 28, "statGainMult": 1.15 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 124, "charm": 68, "upkeep": 90 },
        { "level": 2, "upgradeCost": 2100, "income": 208, "charm": 110, "upkeep": 138 },
        { "level": 3, "upgradeCost": 4200, "income": 322, "charm": 165, "upkeep": 204 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 2, "def": 2, "hp": 8 }, "social": true, "visualState": "drinking" },
      "desc": "3칸 왕실 사절과 S급 영웅을 맞이하는 초호화 VIP 라운지(최대 4명)! 압도적인 매력도와 수익을 자랑합니다.",
      "render": {
        "mode": "procedural",
        "proceduralKey": "royal_lounge",
        "spriteSheet": null,
        "hasForegroundLayer": true,
        "lightSources": [{ "x": 42, "y": 16, "radius": 28, "color": "warm" }, { "x": 102, "y": 16, "radius": 28, "color": "warm" }]
      }
    },
    {
      "id": "fitness_gym",
      "name": "체력 단련장",
      "icon": "🏋️",
      "category": "training",
      "tags": ["training", "combat"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "buildCost": 520,
      "moveCost": 30,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["training"],
      "zoneBonus": { "incomeMult": 1.2, "charmAdd": 7, "satisfactionAdd": 6, "statGainMult": 1.35 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 30, "charm": 14, "upkeep": 21 },
        { "level": 2, "upgradeCost": 660, "income": 51, "charm": 24, "upkeep": 36 },
        { "level": 3, "upgradeCost": 1350, "income": 80, "charm": 38, "upkeep": 57 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 1, "def": 1, "hp": 5 }, "social": false, "visualState": "training" },
      "desc": "2칸 근력·지구력 단련장. 바벨과 샌드백으로 체력(HP)을 집중적으로 키움!",
      "render": { "mode": "procedural", "proceduralKey": "fitness_gym", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 16, "radius": 18, "color": "warm" }] }
    },
    {
      "id": "monster_meat_shop",
      "name": "몬스터 정육점",
      "icon": "🍖",
      "category": "shop",
      "tags": ["shop", "food"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_2" },
      "buildCost": 600,
      "moveCost": 32,
      "capacity": 2,
      "useDurationSec": 5,
      "preferredZones": ["ground", "training"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 8, "satisfactionAdd": 8, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 40, "charm": 14, "upkeep": 27 },
        { "level": 2, "upgradeCost": 720, "income": 68, "charm": 24, "upkeep": 45 },
        { "level": 3, "upgradeCost": 1470, "income": 105, "charm": 38, "upkeep": 72 }
      ],
      "interaction": { "satisfiesNeed": "drink", "statEffects": { "atk": 1, "def": 0, "hp": 4 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 토벌에서 잡아 온 마물 고기를 손질해 파는 정육점. 든든한 고기로 체력 회복!",
      "render": { "mode": "procedural", "proceduralKey": "monster_meat_shop", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 16, "radius": 18, "color": "warm" }] }
    },
    {
      "id": "pawnshop",
      "name": "전당포",
      "icon": "💰",
      "category": "shop",
      "tags": ["shop", "equipment"],
      "width": 2,
      "unlock": { "type": "merchant", "rank": "F", "expeditionId": null, "price": 600 },
      "buildCost": 660,
      "moveCost": 34,
      "capacity": 2,
      "useDurationSec": 4.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.3, "charmAdd": 6, "satisfactionAdd": 6, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 46, "charm": 12, "upkeep": 30 },
        { "level": 2, "upgradeCost": 780, "income": 78, "charm": 20, "upkeep": 51 },
        { "level": 3, "upgradeCost": 1590, "income": 122, "charm": 32, "upkeep": 81 }
      ],
      "interaction": { "satisfiesNeed": "shop", "statEffects": { "atk": 0, "def": 1, "hp": 0 }, "social": false, "visualState": "shopping" },
      "desc": "2칸 모험가들의 잡동사니를 맡아 주고 돈을 빌려주는 전당포. 회전이 빨라 수익이 쏠쏠!",
      "render": { "mode": "procedural", "proceduralKey": "pawnshop", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 16, "radius": 16, "color": "warm" }] }
    },
    {
      "id": "magic_training",
      "name": "마법 훈련장",
      "icon": "🔮",
      "category": "training",
      "tags": ["training", "mana"],
      "width": 2,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_3" },
      "buildCost": 800,
      "moveCost": 40,
      "capacity": 2,
      "useDurationSec": 6,
      "preferredZones": ["mana"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 12, "satisfactionAdd": 8, "statGainMult": 1.4 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 44, "charm": 22, "upkeep": 33 },
        { "level": 2, "upgradeCost": 930, "income": 74, "charm": 36, "upkeep": 54 },
        { "level": 3, "upgradeCost": 1860, "income": 114, "charm": 56, "upkeep": 84 }
      ],
      "interaction": { "satisfiesNeed": "train", "statEffects": { "atk": 4, "def": 2, "hp": 0 }, "social": false, "visualState": "training" },
      "desc": "2칸 마법 결계 속 표적을 향해 주문을 연습하는 훈련장. ATK·DEF를 함께 단련!",
      "render": { "mode": "procedural", "proceduralKey": "magic_training", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 22, "radius": 22, "color": "magic" }] }
    },
    {
      "id": "massage_parlor",
      "name": "안마 시술소",
      "icon": "💆",
      "category": "rest",
      "tags": ["rest", "luxury"],
      "width": 2,
      "unlock": { "type": "satisfaction", "rank": "F", "expeditionId": null, "guestId": "knight", "happy": 144 },
      "buildCost": 630,
      "moveCost": 32,
      "capacity": 2,
      "useDurationSec": 7,
      "preferredZones": ["living"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 10, "satisfactionAdd": 16, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 44, "charm": 20, "upkeep": 27 },
        { "level": 2, "upgradeCost": 750, "income": 72, "charm": 34, "upkeep": 45 },
        { "level": 3, "upgradeCost": 1530, "income": 112, "charm": 52, "upkeep": 72 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 2, "hp": 4 }, "social": false, "visualState": "sleeping" },
      "desc": "2칸 지친 근육을 풀어 주는 안마소. 베테랑 모험가가 비법을 전수해 줌. 만족도 상승폭이 큼!",
      "render": { "mode": "procedural", "proceduralKey": "massage_parlor", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 18, "radius": 18, "color": "warm" }] }
    },
    {
      "id": "sauna",
      "name": "사우나",
      "icon": "🧖",
      "category": "rest",
      "tags": ["rest", "sanitation"],
      "width": 2,
      "unlock": { "type": "merchant", "rank": "F", "expeditionId": null, "price": 800 },
      "buildCost": 740,
      "moveCost": 36,
      "capacity": 3,
      "useDurationSec": 6.5,
      "preferredZones": ["living", "mana"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 12, "satisfactionAdd": 18, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 48, "charm": 22, "upkeep": 33 },
        { "level": 2, "upgradeCost": 840, "income": 80, "charm": 36, "upkeep": 54 },
        { "level": 3, "upgradeCost": 1680, "income": 124, "charm": 56, "upkeep": 84 }
      ],
      "interaction": { "satisfiesNeed": "bath", "statEffects": { "atk": 0, "def": 1, "hp": 6 }, "social": true, "visualState": "bathing" },
      "desc": "2칸 뜨거운 돌에 물을 붓는 증기 사우나(최대 3명). 함께 땀 흘리며 수다가 오감!",
      "render": { "mode": "procedural", "proceduralKey": "sauna", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 26, "radius": 22, "color": "warm" }] }
    },
    {
      "id": "messenger_lounge",
      "name": "전령 휴게소",
      "icon": "🕊️",
      "category": "social",
      "tags": ["social", "rest"],
      "width": 2,
      "unlock": { "type": "rank", "rank": "D", "expeditionId": null },
      "buildCost": 700,
      "moveCost": 34,
      "capacity": 3,
      "useDurationSec": 5.5,
      "preferredZones": ["ground"],
      "zoneBonus": { "incomeMult": 1.25, "charmAdd": 10, "satisfactionAdd": 10, "statGainMult": 1 },
      "levels": [
        { "level": 1, "upgradeCost": 0, "income": 42, "charm": 20, "upkeep": 27 },
        { "level": 2, "upgradeCost": 780, "income": 70, "charm": 34, "upkeep": 45 },
        { "level": 3, "upgradeCost": 1590, "income": 110, "charm": 52, "upkeep": 72 }
      ],
      "interaction": { "satisfiesNeed": "quest", "statEffects": { "atk": 0, "def": 0, "hp": 2 }, "social": true, "visualState": "drinking" },
      "desc": "2칸 각지를 오가는 전령들이 쉬어 가며 소식을 전하는 휴게소. 의뢰 정보가 모여 모험가들이 북적!",
      "render": { "mode": "procedural", "proceduralKey": "messenger_lounge", "spriteSheet": null, "hasForegroundLayer": false, "lightSources": [{ "x": 48, "y": 18, "radius": 18, "color": "warm" }] }
    }
  ]
};
