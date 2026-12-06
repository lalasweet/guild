GAME_DATA.combos = {
  "schemaVersion": 1,
  "reachNote": "rule.reach (선택) = 콤보 여유 칸수. vertical_stack: 1이면 바로 위아래 + 대각선(좌우로 맞닿은 칸)까지, 2면 한 칸 더 어긋나도 OK. adjacent_horizontal·adjacent_chain: 이웃 멤버 사이가 reach 칸 이내면 OK (사이에 빈칸·다른 시설이 있어도). 없거나 0이면 예전처럼 딱 붙어야 함",
  "hintNote": "💡 콤보 힌트: 시설·장식을 지을 때 chance 확률로, 마지막 힌트 뒤 cooldownDays 일이 지났으면 그 시설이 들어가는 미발견 콤보 하나를 손님이 귀띔",
  "hint": { "chance": 0.75, "cooldownDays": 1 },
  "combos": [
    {
      "id": "warm_rooms_above_bath",
      "name": "온수 난방 객실",
      "description": "목욕탕의 따뜻한 김이 위아래 여관 객실까지 데워 줍니다. 대각선 객실까지 온기가 퍼져서 밤새 뜨끈뜨끈!",
      "rule": {
        "type": "vertical_stack",
        "requires": [{ "kind": "id", "value": "inn" }, { "kind": "id", "value": "bathhouse" }],
        "orderMatters": false, "reach": 1,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.1, "charmAdd": 8, "satisfactionAdd": 8, "statGainMult": 1 },
      "discoveryReward": { "gold": 100, "fame": 10 }
    },
    {
      "id": "rookie_welcome_course",
      "name": "신입 환영 코스",
      "description": "접수 → 축하주 한 잔 → 첫 장비 쇼핑. 갓 등록한 신입이 한 바퀴 돌며 길드에 정을 붙입니다.",
      "rule": {
        "type": "adjacent_chain",
        "requires": [{ "kind": "id", "value": "guild_reception" }, { "kind": "id", "value": "tavern" }, { "kind": "id", "value": "adventurer_shop" }],
        "orderMatters": false, "reach": 2,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.14, "charmAdd": 12, "satisfactionAdd": 10, "statGainMult": 1 },
      "discoveryReward": { "gold": 150, "fame": 14 }
    },
    {
      "id": "torchlit_night_drill",
      "name": "횃불 아래 야간 수련",
      "description": "횃불을 밝힌 층에서는 해가 져도 검술 수련이 이어집니다.",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "sword_dojo" }, { "kind": "tag", "value": "light" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.08, "charmAdd": 6, "satisfactionAdd": 4, "statGainMult": 1.1 },
      "discoveryReward": { "gold": 80, "fame": 8 }
    },
    {
      "id": "shop_then_pint",
      "name": "장 보고 한잔",
      "description": "장비를 사고 계단 하나만 오르내리면 바로 선술집. 영수증을 안주 삼아 건배!",
      "rule": {
        "type": "vertical_stack",
        "requires": [{ "kind": "id", "value": "tavern" }, { "kind": "id", "value": "adventurer_shop" }],
        "orderMatters": false, "reach": 1,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.1, "charmAdd": 8, "satisfactionAdd": 6, "statGainMult": 1 },
      "discoveryReward": { "gold": 100, "fame": 10 }
    },
    {
      "id": "herb_garden_direct",
      "name": "약초밭 직송",
      "description": "정원에서 갓 딴 약초를 가까운 상점에서 팝니다. 두어 칸쯤이야 금방, 신선도 최고!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "herb_shop" }, { "kind": "id", "value": "small_garden" }],
        "orderMatters": false, "reach": 2,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.12, "charmAdd": 10, "satisfactionAdd": 8, "statGainMult": 1 },
      "discoveryReward": { "gold": 120, "fame": 12 }
    },
    {
      "id": "after_work_club",
      "name": "모험가 사교 클럽",
      "description": "선술집에서 한잔하고 옆 당구장에서 내기 한 판 즐기는 유쾌한 밤문화!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "tavern" }, { "kind": "id", "value": "billiards" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.24, "charmAdd": 18, "satisfactionAdd": 12, "statGainMult": 1.05 },
      "discoveryReward": { "gold": 180, "fame": 16 }
    },
    {
      "id": "sharpshooter_angle",
      "name": "천리안 각도 계산",
      "description": "당구장의 정교한 쿠션 각도와 궁술 훈련장의 조준 감각이 시너지를 냅니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "archery_range" }, { "kind": "id", "value": "billiards" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.22, "charmAdd": 16, "satisfactionAdd": 8, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 220, "fame": 20 }
    },
    {
      "id": "arena_betting_ring",
      "name": "투기장 승부 예측소",
      "description": "지하 투기장의 뜨거운 열기가 바로 옆 카지노의 베팅 테이블로 이어집니다!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "arena" }, { "kind": "id", "value": "casino" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.38, "charmAdd": 36, "satisfactionAdd": 15, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 420, "fame": 36 }
    },
    {
      "id": "bardic_campfire",
      "name": "모닥불과 음유시인",
      "description": "타닥이는 모닥불 곁, 몇 칸 너머까지 울려 퍼지는 바드의 서사시를 들으며 깊은 감동과 휴식을 얻습니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "campfire_lounge" }, { "kind": "id", "value": "bard_stage" }],
        "orderMatters": false, "reach": 3,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.28, "charmAdd": 24, "satisfactionAdd": 20, "statGainMult": 1.05 },
      "discoveryReward": { "gold": 220, "fame": 22 }
    },
    {
      "id": "alchemist_lab_line",
      "name": "연금·물약 연구 라인",
      "description": "연금술 공방에서 정제한 시약을 바로 옆 물약 연구소에서 비약으로 완성합니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "alchemy_workshop" }, { "kind": "id", "value": "potion_lab" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.3, "charmAdd": 22, "satisfactionAdd": 10, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 260, "fame": 24 }
    },
    {
      "id": "arcane_alchemy",
      "name": "마도 연금술 학파",
      "description": "마법 도서관의 고대 비법을 연금술 공방의 가마솥에서 즉시 실험합니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "magic_library" }, { "kind": "id", "value": "alchemy_workshop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.28, "charmAdd": 24, "satisfactionAdd": 12, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 260, "fame": 24 }
    },
    {
      "id": "forgemaster_shop",
      "name": "대장장이의 명품 공방",
      "description": "대장간에서 갓 벼려낸 검이 식기도 전에 무기 상점에 진열되는 황금 라인!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "blacksmith" }, { "kind": "id", "value": "weapon_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.3, "charmAdd": 20, "satisfactionAdd": 10, "statGainMult": 1.3 },
      "discoveryReward": { "gold": 280, "fame": 25 }
    },
    {
      "id": "stable_inn_post",
      "name": "역참 마굿간 여관",
      "description": "원정마는 마굿간에, 모험가는 여관에! 여행자를 위한 완벽한 역참 구성.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "stable" }, { "kind": "id", "value": "inn" }],
        "orderMatters": false, "reach": 2,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.25, "charmAdd": 18, "satisfactionAdd": 16, "statGainMult": 1 },
      "discoveryReward": { "gold": 200, "fame": 18 }
    },
    {
      "id": "garden_memorial",
      "name": "추모의 화원",
      "description": "작은 정원의 꽃향기가 용사의 추모관을 감싸며 평온한 안식을 선사합니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "hero_memorial" }, { "kind": "id", "value": "small_garden" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.24, "charmAdd": 30, "satisfactionAdd": 24, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 250, "fame": 28 }
    },
    {
      "id": "royal_ryokan",
      "name": "황실 료칸 코스",
      "description": "고급 여관 스위트룸과 천연 온천이 나란히 붙어 최상의 휴식을 제공합니다!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "luxury_inn" }, { "kind": "id", "value": "hot_spring" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.35, "charmAdd": 38, "satisfactionAdd": 28, "statGainMult": 1.05 },
      "discoveryReward": { "gold": 380, "fame": 36 }
    },
    {
      "id": "golden_exchange",
      "name": "일확천금 환전 라인",
      "description": "지하 카지노에서 딴 칩을 바로 옆 길드 은행에서 즉시 금화로 환전합니다!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "guild_bank" }, { "kind": "id", "value": "casino" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.38, "charmAdd": 32, "satisfactionAdd": 14, "statGainMult": 1 },
      "discoveryReward": { "gold": 420, "fame": 34 }
    },
    {
      "id": "treasure_liquidation",
      "name": "황금 전리품 정산소",
      "description": "전리품 감정소에서 가치를 확인하자마자 길드 은행에 바로 예치하는 완벽 동선!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "guild_bank" }, { "kind": "id", "value": "appraisal_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.34, "charmAdd": 28, "satisfactionAdd": 14, "statGainMult": 1.1 },
      "discoveryReward": { "gold": 360, "fame": 30 }
    },
    {
      "id": "lucky_fortune_casino",
      "name": "운세 대박 카지노",
      "description": "점술가 천막에서 오늘의 행운을 점치고 바로 카지노 슬롯머신을 당깁니다!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "fortune_tent" }, { "kind": "id", "value": "casino" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.32, "charmAdd": 24, "satisfactionAdd": 16, "statGainMult": 1 },
      "discoveryReward": { "gold": 280, "fame": 24 }
    },
    {
      "id": "sanctuary_memorial",
      "name": "성스러운 추모 성소",
      "description": "치유 성당의 축복과 용사의 추모관이 어우러져 깊은 경건함과 가호를 내립니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "healing_chapel" }, { "kind": "id", "value": "hero_memorial" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.28, "charmAdd": 36, "satisfactionAdd": 26, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 320, "fame": 34 }
    },
    {
      "id": "convenient_locker_bath",
      "name": "쾌적한 온천 탈의 동선",
      "description": "물품 보관소에 무거운 갑옷을 맡기고 곧장 천연 온천에 몸을 담급니다!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "locker_room" }, { "kind": "id", "value": "hot_spring" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.25, "charmAdd": 22, "satisfactionAdd": 22, "statGainMult": 1 },
      "discoveryReward": { "gold": 220, "fame": 20 }
    },
    {
      "id": "gamblers_alley",
      "name": "황금 환락가",
      "description": "선술집·당구장·지하 카지노가 나란히 이어져 밤새 금화가 쏟아지는 유흥 거리!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [{ "kind": "id", "value": "tavern" }, { "kind": "id", "value": "billiards" }, { "kind": "id", "value": "casino" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.42, "charmAdd": 42, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 480, "fame": 40 }
    },
    {
      "id": "potion_supply_chain",
      "name": "만능 포션 생산 단지",
      "description": "약초 상점·연금술 공방·물약 연구소가 나란히 이어져 최고급 비약을 대량 생산합니다!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "herb_shop" },
          { "kind": "id", "value": "alchemy_workshop" },
          { "kind": "id", "value": "potion_lab" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.38, "charmAdd": 36, "satisfactionAdd": 16, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 420, "fame": 36 }
    },
    {
      "id": "blacksmith_armory_trio",
      "name": "강철 무구 장인 거리",
      "description": "대장간·무기 상점·방어구 상점이 연속 배치되어 완벽한 중무장을 지원합니다!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "blacksmith" },
          { "kind": "id", "value": "weapon_shop" },
          { "kind": "id", "value": "armor_shop" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.4, "charmAdd": 38, "satisfactionAdd": 14, "statGainMult": 1.35 },
      "discoveryReward": { "gold": 460, "fame": 38 }
    },
    {
      "id": "dungeon_gourmet_street",
      "name": "던전 미식가 거리",
      "description": "마물 소재점에서 공수한 식재료로 음식점과 선술집이 최고의 미궁 요리를 선보입니다!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "monster_butcher" },
          { "kind": "id", "value": "restaurant" },
          { "kind": "id", "value": "tavern" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.4, "charmAdd": 38, "satisfactionAdd": 22, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 440, "fame": 38 }
    },
    {
      "id": "full_course_stay",
      "name": "미궁 1박 2일 풀코스",
      "description": "고급 여관·음식점·온천이 이어져 휴식·미식·힐링을 한 번에 완성합니다!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "luxury_inn" },
          { "kind": "id", "value": "restaurant" },
          { "kind": "id", "value": "hot_spring" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.45, "charmAdd": 52, "satisfactionAdd": 32, "statGainMult": 1.1 },
      "discoveryReward": { "gold": 560, "fame": 48 }
    },
    {
      "id": "street_snack_bounty",
      "name": "출정 전 간식 브리핑",
      "description": "길드 접수처에서 의뢰를 받고 현상금 게시판을 보며 꼬치를 먹는 활기찬 입구!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "guild_reception" },
          { "kind": "id", "value": "bounty_board" },
          { "kind": "id", "value": "skewer_stall" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.34, "charmAdd": 28, "satisfactionAdd": 18, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 320, "fame": 30 }
    },
    {
      "id": "perfect_expedition_prep",
      "name": "완벽한 탐사 준비",
      "description": "모험가 상점·지도 상점·현상금 게시판이 한 줄로 이어져 탐사 준비를 한 번에 끝냅니다!",
      "rule": {
        "type": "adjacent_chain",
        "requires": [
          { "kind": "id", "value": "adventurer_shop" },
          { "kind": "id", "value": "map_shop" },
          { "kind": "id", "value": "bounty_board" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.36, "charmAdd": 32, "satisfactionAdd": 16, "statGainMult": 1.2 },
      "discoveryReward": { "gold": 380, "fame": 34 }
    },
    {
      "id": "grand_festival_floor",
      "name": "성대한 길드 축제층",
      "description": "같은 층에 길드 대연회장, 선술집, 장식물이 함께 어우러져 매일 밤 축제!",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "grand_hall" }, { "kind": "id", "value": "tavern" }, { "kind": "tag", "value": "decor" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.3, "charmAdd": 36, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 420, "fame": 35 }
    },
    {
      "id": "colosseum_entertainment_floor",
      "name": "불야성 유흥층",
      "description": "한 층에 지하 투기장·지하 카지노·당구장이 모두 모여 대륙 최고의 환락 명소로 등극!",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "arena" }, { "kind": "id", "value": "casino" }, { "kind": "id", "value": "billiards" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.45, "charmAdd": 55, "satisfactionAdd": 22, "statGainMult": 1.2 },
      "discoveryReward": { "gold": 650, "fame": 55 }
    },
    {
      "id": "tranquil_sanctuary_floor",
      "name": "영웅의 안식 정원층",
      "description": "한 층에 용사의 추모관·모닥불 쉼터·작은 정원이 어우러져 모험가들의 마음을 치유합니다.",
      "rule": {
        "type": "same_floor",
        "requires": [
          { "kind": "id", "value": "hero_memorial" },
          { "kind": "id", "value": "campfire_lounge" },
          { "kind": "id", "value": "small_garden" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.32, "charmAdd": 48, "satisfactionAdd": 28, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 480, "fame": 45 }
    },
    {
      "id": "aged_cellar_tavern",
      "name": "지하 숙성 맥주 라인",
      "description": "선술집과 지하 양조장을 위아래로 수직 배치해 갓 숙성된 생맥주를 직송합니다!",
      "rule": {
        "type": "vertical_stack",
        "requires": [{ "kind": "id", "value": "tavern" }, { "kind": "id", "value": "brewery" }],
        "orderMatters": false, "reach": 1,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.36, "charmAdd": 30, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 340, "fame": 32 }
    },
    {
      "id": "vip_royal_floor",
      "name": "황실 귀빈 전용층",
      "description": "한 층에 황실 귀빈 라운지·고급 여관·길드 은행이 모여 왕족 부럽지 않은 VIP 구역 탄생!",
      "rule": {
        "type": "same_floor",
        "requires": [
          { "kind": "id", "value": "royal_lounge" },
          { "kind": "id", "value": "luxury_inn" },
          { "kind": "id", "value": "guild_bank" }
        ],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.5, "charmAdd": 75, "satisfactionAdd": 32, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 800, "fame": 70 }
    },
    {
      "id": "sweat_and_steam",
      "name": "땀과 증기",
      "description": "체력 단련장에서 흘린 땀을 바로 옆 사우나에서 씻어 내는 완벽한 회복 루틴!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "fitness_gym" }, { "kind": "id", "value": "sauna" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.22, "charmAdd": 16, "satisfactionAdd": 14, "statGainMult": 1.2 },
      "discoveryReward": { "gold": 260, "fame": 22 }
    },
    {
      "id": "fresh_from_the_hunt",
      "name": "갓 잡은 마물 요리",
      "description": "몬스터 정육점에서 손질한 고기가 옆 음식점 화덕으로 직행! 신선도 최상.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "monster_meat_shop" }, { "kind": "id", "value": "restaurant" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.26, "charmAdd": 18, "satisfactionAdd": 12, "statGainMult": 1.05 },
      "discoveryReward": { "gold": 280, "fame": 24 }
    },
    {
      "id": "spell_and_rest",
      "name": "마력 회복 코스",
      "description": "마법 훈련장에서 마력을 다 쓰고 안마 시술소에서 몸을 풀면 다음 주문이 더 강해진다!",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "magic_training" }, { "kind": "id", "value": "massage_parlor" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.18, "charmAdd": 14, "satisfactionAdd": 12, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 300, "fame": 26 }
    },
    {
      "id": "news_and_deals",
      "name": "소식과 흥정",
      "description": "전령 휴게소에 모인 정보로 전당포 시세를 미리 안다! 같은 층이면 돈이 돈다.",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "messenger_lounge" }, { "kind": "id", "value": "pawnshop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.24, "charmAdd": 14, "satisfactionAdd": 8, "statGainMult": 1 },
      "discoveryReward": { "gold": 320, "fame": 24 }
    },
    {
      "id": "fresh_and_clean",
      "name": "깨끗한 목욕 동선",
      "description": "목욕탕 가까이에 반짝이는 화장실. 씻고 나오는 손님들의 기분이 상쾌해집니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "restroom" }, { "kind": "id", "value": "bathhouse" }],
        "orderMatters": false, "reach": 2,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.2, "charmAdd": 20, "satisfactionAdd": 14, "statGainMult": 1 },
      "discoveryReward": { "gold": 150, "fame": 14 }
    },
    {
      "id": "blade_and_bow",
      "name": "검과 활의 합동 수련",
      "description": "근접과 원거리 수련장이 나란히! 서로의 약점을 보완하며 함께 땀 흘립니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "sword_dojo" }, { "kind": "id", "value": "archery_range" }],
        "orderMatters": false, "reach": 2,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.2, "charmAdd": 14, "satisfactionAdd": 8, "statGainMult": 1.3 },
      "discoveryReward": { "gold": 200, "fame": 18 }
    },
    {
      "id": "sweat_then_soak",
      "name": "수련 후 한 바퀴 목욕",
      "description": "같은 층에서 땀 흘리고 바로 목욕. 단련 효율과 회복이 모두 오릅니다.",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "sword_dojo" }, { "kind": "id", "value": "bathhouse" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.18, "charmAdd": 12, "satisfactionAdd": 12, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 160, "fame": 14 }
    },
    {
      "id": "jewel_appraisal",
      "name": "보석 감정 거리",
      "description": "감정소에서 확인한 진품 보석을 옆 장신구 상점에서 바로 세공! 귀족들이 줄을 섭니다.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "accessory_shop" }, { "kind": "id", "value": "appraisal_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.34, "charmAdd": 28, "satisfactionAdd": 10, "statGainMult": 1 },
      "discoveryReward": { "gold": 260, "fame": 24 }
    },
    {
      "id": "bakery_breakfast",
      "name": "빵과 수프의 아침",
      "description": "갓 구운 빵 냄새가 옆 음식점 수프와 어우러져 아침 손님이 줄을 서요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "bakery" }, { "kind": "id", "value": "restaurant" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.22, "charmAdd": 16, "satisfactionAdd": 12, "statGainMult": 1 },
      "discoveryReward": { "gold": 200, "fame": 18 }
    },
    {
      "id": "quiet_prayer",
      "name": "고요한 기도와 치유",
      "description": "작은 기도실에서 마음을 다스리고 바로 옆 치유 성당에서 몸을 돌봐요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "prayer_shrine" }, { "kind": "id", "value": "healing_chapel" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.24, "charmAdd": 22, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 260, "fame": 24 }
    },
    {
      "id": "witch_greenhouse",
      "name": "마녀의 약초 온실",
      "description": "온실에서 키운 약초를 사역마 상점의 부엉이들이 배달해요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "familiar_shop" }, { "kind": "id", "value": "greenhouse" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.26, "charmAdd": 20, "satisfactionAdd": 12, "statGainMult": 1 },
      "discoveryReward": { "gold": 280, "fame": 24 }
    },
    {
      "id": "mushroom_brew",
      "name": "버섯 안주 양조장",
      "description": "갓 딴 동굴 버섯 구이에 지하 양조장 흑맥주 한 잔!",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "mushroom_farm" }, { "kind": "id", "value": "brewery" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.28, "charmAdd": 20, "satisfactionAdd": 14, "statGainMult": 1 },
      "discoveryReward": { "gold": 300, "fame": 26 }
    },
    {
      "id": "beast_hunt_class",
      "name": "마수 사냥 실전반",
      "description": "조련장에서 익힌 마수의 습성을 소재점 해체 실습으로 확인해요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "beast_pen" }, { "kind": "id", "value": "monster_butcher" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.28, "charmAdd": 18, "satisfactionAdd": 10, "statGainMult": 1.1 },
      "discoveryReward": { "gold": 320, "fame": 28 }
    },
    {
      "id": "trap_survey",
      "name": "함정 지도 탐사단",
      "description": "함정 해제 훈련을 마친 모험가가 지도 상점에 함정 위치를 팔아요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "trap_school" }, { "kind": "id", "value": "map_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.26, "charmAdd": 18, "satisfactionAdd": 10, "statGainMult": 1.2 },
      "discoveryReward": { "gold": 280, "fame": 24 }
    },
    {
      "id": "auction_appraisal",
      "name": "전설 경매 감정 라인",
      "description": "감정소에서 진품 판정을 받은 전리품이 곧바로 경매대에 올라요.",
      "rule": {
        "type": "adjacent_horizontal",
        "requires": [{ "kind": "id", "value": "grand_auction" }, { "kind": "id", "value": "appraisal_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.42, "charmAdd": 45, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 650, "fame": 55 }
    },
    {
      "id": "herb_greenhouse_line",
      "name": "온실 약초원 단지",
      "description": "온실에서 기른 약초가 약초 상점을 거쳐 연금술 공방으로 바로 들어가요.",
      "rule": {
        "type": "adjacent_chain",
        "requires": [{ "kind": "id", "value": "greenhouse" }, { "kind": "id", "value": "herb_shop" }, { "kind": "id", "value": "alchemy_workshop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.36, "charmAdd": 32, "satisfactionAdd": 16, "statGainMult": 1 },
      "discoveryReward": { "gold": 400, "fame": 34 }
    },
    {
      "id": "rune_armory",
      "name": "룬 무구 공방 거리",
      "description": "대장간에서 벼린 무기에 룬을 새기고 마법 훈련장에서 바로 시험해요.",
      "rule": {
        "type": "adjacent_chain",
        "requires": [{ "kind": "id", "value": "blacksmith" }, { "kind": "id", "value": "rune_forge" }, { "kind": "id", "value": "magic_training" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.4, "charmAdd": 38, "satisfactionAdd": 14, "statGainMult": 1.25 },
      "discoveryReward": { "gold": 480, "fame": 40 }
    },
    {
      "id": "familiar_ranch",
      "name": "사역마 목장층",
      "description": "조련장의 마수와 사역마 상점의 작은 동물들이 한 층에서 함께 지내요.",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "beast_pen" }, { "kind": "id", "value": "familiar_shop" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.24, "charmAdd": 18, "satisfactionAdd": 10, "statGainMult": 1.15 },
      "discoveryReward": { "gold": 300, "fame": 26 }
    },
    {
      "id": "world_tree_grove",
      "name": "세계수 아래 정원층",
      "description": "세계수의 그늘 아래 온실과 작은 정원이 이어져 층 전체가 숲이 돼요.",
      "rule": {
        "type": "same_floor",
        "requires": [{ "kind": "id", "value": "world_tree_garden" }, { "kind": "id", "value": "greenhouse" }, { "kind": "id", "value": "small_garden" }],
        "orderMatters": false,
        "requiredZone": null
      },
      "bonuses": { "incomeMult": 1.4, "charmAdd": 60, "satisfactionAdd": 30, "statGainMult": 1.1 },
      "discoveryReward": { "gold": 700, "fame": 60 }
    },
    {
      "id": "cards_and_ale",
      "name": "카드와 맥주",
      "description": "선술집 옆 카드 살롱 — 한 잔 걸치고 한 판, 한 판 지고 또 한 잔!",
      "rule": { "type": "adjacent_horizontal", "requires": [{ "kind": "id", "value": "card_salon" }, { "kind": "id", "value": "tavern" }], "orderMatters": false, "reach": 2, "requiredZone": null },
      "bonuses": { "incomeMult": 1.12, "charmAdd": 10, "satisfactionAdd": 8, "statGainMult": 1 },
      "discoveryReward": { "gold": 300, "fame": 15 }
    },
    {
      "id": "repair_forge_line",
      "name": "수리·단조 라인",
      "description": "부러진 검은 대장간에서 다시 벼리고, 수리소에서 손잡이까지 새로! 장비가 새것처럼.",
      "rule": { "type": "adjacent_horizontal", "requires": [{ "kind": "id", "value": "repair_shop" }, { "kind": "id", "value": "blacksmith" }], "orderMatters": false, "requiredZone": null },
      "bonuses": { "incomeMult": 1.15, "charmAdd": 10, "satisfactionAdd": 6, "statGainMult": 1.2 },
      "discoveryReward": { "gold": 500, "fame": 20 }
    },
    {
      "id": "festival_street",
      "name": "축제의 거리",
      "description": "곡예단 천막과 바드 공연장이 한 층에 — 길드가 매일 축제 분위기!",
      "rule": { "type": "same_floor", "requires": [{ "kind": "id", "value": "circus_tent" }, { "kind": "id", "value": "bard_stage" }], "orderMatters": false, "requiredZone": null },
      "bonuses": { "incomeMult": 1.18, "charmAdd": 18, "satisfactionAdd": 12, "statGainMult": 1 },
      "discoveryReward": { "gold": 1200, "fame": 35 }
    },
    {
      "id": "stargazer_spa",
      "name": "별빛 노천탕",
      "description": "휴양궁 지붕 위 관측탑 — 온천에 몸을 담그고 별똥별을 세는 최고의 밤.",
      "rule": { "type": "vertical_stack", "requires": [{ "kind": "id", "value": "star_observatory" }, { "kind": "id", "value": "celestial_spa" }], "orderMatters": false, "reach": 1, "requiredZone": null },
      "bonuses": { "incomeMult": 1.2, "charmAdd": 25, "satisfactionAdd": 18, "statGainMult": 1 },
      "discoveryReward": { "gold": 3000, "fame": 60 }
    }  ]
};
