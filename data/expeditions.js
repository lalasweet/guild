GAME_DATA.expeditions = {
  "schemaVersion": 2,
  "note": "⚔️ 토벌 — partyMax = 토벌대 최대 인원(지역에 partyMax 가 있으면 그 값, 4번째 지역부터 4명). 지역 5곳 × 3단계(잡몹 → 중간 보스 → 보스). 단계는 앞 단계를 깨야 열리고, 지역은 앞 지역 보스를 잡고 reqTier 등급이 되면 열림. unlocks* 는 보스 첫 토벌 때 풀림. 다시 깨면 보상 repeatRewardMult 배. 승리 성장(stageKinds.growth)은 대원 전투력이 적 세기(몬스터 합÷인원)보다 높을수록 (적 세기÷전투력)² 배로 줄고(최소 minGrowthMult), 다시 깬 단계면 repeatGrowthMult 배. enemies = data/monsters.js 의 id",
  "partyMax": 3,
  "restSec": 30,
  "maxBattleSec": 90,
  "repeatRewardMult": { "gold": 0.2, "fame": 0.3 },
  "luckyBonus": 0.2,
  "repeatGrowthMult": 0.1,
  "minGrowthMult": 0.05,
  "stageKinds": {
    "mob":  { "label": "잡몹",      "icon": "🗡️", "growth": { "atk": 0.5, "def": 0.3, "hp": 1.5, "luck": 0.2 } },
    "mid":  { "label": "중간 보스", "icon": "🛡️", "growth": { "atk": 1.0, "def": 0.6, "hp": 3.0, "luck": 0.3 } },
    "boss": { "label": "보스",      "icon": "👑", "growth": { "atk": 1.5, "def": 1.0, "hp": 5.0, "luck": 0.5 } }
  },
  "classCombat": {
    "warrior": { "role": "🛡️ 앞에서 막아 줌", "trait": "철벽: 받는 피해 -20% · 적이 주로 노림", "interval": 1.2, "aggro": 3, "fx": "slash", "guard": 0.8 },
    "ranger":  { "role": "🏹 약한 적부터 저격", "trait": "약점 저격: 치명타 확률 +12% · 치명타 피해 ×2.1", "interval": 1.0, "aggro": 1, "fx": "arrow", "target": "lowest", "critAdd": 0.12, "critMult": 2.1 },
    "mage":    { "role": "🔮 적 전체 마법", "trait": "마력 관통: 적 방어 30% 무시", "interval": 1.6, "aggro": 1, "fx": "orb", "aoe": 0.65, "pierce": 0.3 },
    "cleric":  { "role": "✚ 다친 동료 치유", "trait": "축복: 함께 출정한 아군 전원 방어 +12%", "interval": 1.4, "aggro": 2, "fx": "mace", "healBelow": 0.7, "healAtk": 1.2, "healMaxHp": 0.05, "auraDef": 1.12 },
    "fighter": { "role": "👊 빠른 연타", "trait": "몸놀림: 공격 15% 회피 · 4번째 공격마다 강타 ×2.5", "interval": 0.8, "aggro": 2, "fx": "fist", "mult": 0.75, "dodge": 0.15, "finisherEvery": 4, "finisherMult": 2.5 }
  },
  "heroSkillNote": "영웅 고유 스킬 (data/heroes.js 의 skill): every 번째 행동마다 평소 공격 대신 발동. type = strike(한 명 강타: mult · target front/lowest/strongest · lifesteal · stun초 · executeBelow/executeMult) · aoe(적 전체: mult · pierce · freeze초) · multi(무작위 hits번: mult) · barrage(맨 앞 적에게 hits번) · healAll(아군 전체 회복: healAtk · healMaxHp) · revive(쓰러진 동료 1명 hp 비율로 부활, 전투당 once · 없으면 healAll) · shield(아군 전체 받는 피해 ×(1-reduce), dur초) · rally(아군 전체 공격 ×atkMult, dur초) · haste(아군 전체 행동 간격 ×speed, dur초) · taunt(자신 받는 피해 ×guard · 어그로 ×aggro, dur초). 이펙트 그림 = assets\\battle\\fx\\스킬id.png, 아이콘 = assets\\battle\\skillicons\\스킬id.png",
  "expeditions": [
    {
      "id": "exp_1", "mapNodes": [[0.49, 0.84], [0.17, 0.54], [0.78, 0.45]],
      "name": "슬라임 동굴",
      "floorLabel": "얕은 동굴",
      "reqTier": "F",
      "theme": { "sky": "#2a3a3a", "ground": "#3d5a48", "accent": "#8ee06a" },
      "unlocksFac": ["herb_shop", "archery_range", "small_garden"],
      "unlocksDec": [],
      "unlocksGuest": [],
      "stages": [
        { "id": "exp_1_1", "kind": "mob",  "name": "슬라임 떼 쫓아내기", "desc": "동굴 입구를 막은 슬라임 무리를 치워요.", "enemies": ["slime", "slime", "slime"], "rewardGold": 120, "rewardFame": 8 },
        { "id": "exp_1_2", "kind": "mid",  "name": "슬라임 기사",        "desc": "투구를 주워 쓴 슬라임이 부하를 거느리고 있어요.", "enemies": ["slime", "slime_knight", "slime"], "rewardGold": 250, "rewardFame": 15 },
        { "id": "exp_1_3", "kind": "boss", "name": "킹 슬라임 정화",     "desc": "동굴 가장 깊은 곳, 왕관을 쓴 거대 슬라임.", "enemies": ["king_slime"], "rewardGold": 500, "rewardFame": 30 }
      ]
    },
    {
      "id": "exp_2", "mapNodes": [[0.49, 0.85], [0.17, 0.55], [0.78, 0.45]],
      "name": "고블린 소굴",
      "floorLabel": "버섯 습지",
      "reqTier": "F",
      "theme": { "sky": "#2a2a22", "ground": "#4a4a2c", "accent": "#c9a24a" },
      "unlocksFac": ["weapon_shop", "armor_shop", "monster_meat_shop", "monster_butcher"],
      "unlocksDec": ["knight_armor"],
      "unlocksGuest": ["veteran"],
      "stages": [
        { "id": "exp_2_1", "kind": "mob",  "name": "고블린 정찰대",   "desc": "습지를 어슬렁거리는 고블린 정찰병들.", "enemies": ["goblin", "goblin", "goblin"], "rewardGold": 250, "rewardFame": 15 },
        { "id": "exp_2_2", "kind": "mid",  "name": "고블린 주술사",   "desc": "불꽃 주문을 쓰는 주술사가 경비병과 함께 있어요.", "enemies": ["goblin", "goblin_shaman", "goblin"], "rewardGold": 500, "rewardFame": 30 },
        { "id": "exp_2_3", "kind": "boss", "name": "고블린 족장 소탕", "desc": "뿔 투구를 쓴 족장이 소굴 왕좌를 지켜요.", "enemies": ["goblin_chief"], "rewardGold": 1000, "rewardFame": 50 }
      ]
    },
    {
      "id": "exp_3", "mapNodes": [[0.50, 0.85], [0.16, 0.51], [0.82, 0.36]],
      "name": "수정 미궁",
      "floorLabel": "수정 동굴",
      "reqTier": "D",
      "theme": { "sky": "#1e2440", "ground": "#34406a", "accent": "#8ae0e8" },
      "unlocksFac": ["accessory_shop", "magic_teleporter", "magic_training", "alchemy_workshop"],
      "unlocksDec": ["mana_crystal_obelisk"],
      "unlocksGuest": ["necro_apprentice"],
      "stages": [
        { "id": "exp_3_1", "kind": "mob",  "name": "수정 박쥐 무리", "desc": "반짝이는 날개로 빠르게 덤벼드는 박쥐들.", "enemies": ["crystal_bat", "crystal_bat", "crystal_bat"], "rewardGold": 800, "rewardFame": 30 },
        { "id": "exp_3_2", "kind": "mid",  "name": "수정 전갈",      "desc": "단단한 수정 껍질에 독침까지 달린 전갈.", "enemies": ["crystal_bat", "crystal_scorpion", "crystal_bat"], "rewardGold": 1600, "rewardFame": 55 },
        { "id": "exp_3_3", "kind": "boss", "name": "수정 골렘 토벌", "desc": "미궁의 수정을 먹고 자란 거대 골렘.", "enemies": ["crystal_golem"], "rewardGold": 3500, "rewardFame": 90 }
      ]
    },
    {
      "id": "exp_4", "mapNodes": [[0.50, 0.84], [0.15, 0.51], [0.80, 0.60]],
      "name": "지하 검투장",
      "floorLabel": "암반 심층",
      "reqTier": "C", "partyMax": 4,
      "theme": { "sky": "#2e1c1c", "ground": "#5a3a2c", "accent": "#e04a4a" },
      "unlocksFac": ["brewery"],
      "unlocksDec": [],
      "unlocksGuest": ["abyss_hunter"],
      "stages": [
        { "id": "exp_4_1", "kind": "mob",  "name": "해골 검투사",       "desc": "끝나지 않는 시합을 이어 가는 해골들.", "enemies": ["skeleton_gladiator", "skeleton_gladiator", "skeleton_gladiator"], "rewardGold": 2500, "rewardFame": 50 },
        { "id": "exp_4_2", "kind": "mid",  "name": "오크 투사",         "desc": "가시 주먹을 휘두르는 검투장 챔피언.", "enemies": ["skeleton_gladiator", "orc_brawler", "skeleton_gladiator"], "rewardGold": 5000, "rewardFame": 90 },
        { "id": "exp_4_3", "kind": "boss", "name": "검투왕 미노타우로스", "desc": "대도끼를 든 지하 검투장의 왕.", "enemies": ["minotaur"], "rewardGold": 11000, "rewardFame": 150 }
      ]
    },
    {
      "id": "exp_5", "mapNodes": [[0.50, 0.92], [0.24, 0.50], [0.86, 0.32]],
      "name": "잊혀진 서고",
      "floorLabel": "고대 마력층",
      "reqTier": "A", "partyMax": 4,
      "theme": { "sky": "#1c1430", "ground": "#3b2a55", "accent": "#7affa0" },
      "unlocksFac": ["royal_lounge"],
      "unlocksDec": ["hero_statue"],
      "unlocksGuest": [],
      "stages": [
        { "id": "exp_5_1", "kind": "mob",  "name": "떠도는 마도서",  "desc": "스스로 날아다니며 주문을 쏘는 책들.", "enemies": ["flying_tome", "flying_tome", "flying_tome"], "rewardGold": 5000, "rewardFame": 80 },
        { "id": "exp_5_2", "kind": "mid",  "name": "망령 사서",      "desc": "금서를 지키는 사서의 망령.", "enemies": ["flying_tome", "ghost_librarian", "flying_tome"], "rewardGold": 10000, "rewardFame": 140 },
        { "id": "exp_5_3", "kind": "boss", "name": "리치 로드 토벌", "desc": "서고 가장 안쪽에서 금지된 마법을 완성한 리치.", "enemies": ["lich_lord"], "rewardGold": 22000, "rewardFame": 240 }
      ]
    }
  ]
};
