GAME_DATA.decorations = {
  "schemaVersion": 1,
  "decorations": [
    {
      "id": "potted_fern",
      "name": "화분 고사리",
      "icon": "🪴",
      "tags": ["decor", "nature"],
      "buildCost": 60,
      "moveCost": 10,
      "charm": 8,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "aura": { "charmAdd": 3, "satisfactionAdd": 4, "incomeMult": 1 },
      "desc": "어디에나 어울리는 초록 화분. 주변 8칸 시설 만족도 +4."
    },
    {
      "id": "torch_sconce",
      "name": "벽걸이 횃불",
      "icon": "🔥",
      "tags": ["decor", "light"],
      "buildCost": 50,
      "moveCost": 10,
      "charm": 6,
      "unlock": { "type": "default", "rank": "F", "expeditionId": null },
      "aura": { "charmAdd": 5, "satisfactionAdd": 2, "incomeMult": 1 },
      "desc": "어두운 지하층을 밝히는 횃불. 주변 8칸 시설 매력 +5."
    },
    {
      "id": "knight_armor",
      "name": "기사 갑옷 장식",
      "icon": "🛡️",
      "tags": ["decor", "combat"],
      "buildCost": 160,
      "moveCost": 20,
      "charm": 18,
      "unlock": { "type": "expedition", "rank": "F", "expeditionId": "exp_2" },
      "aura": { "charmAdd": 6, "satisfactionAdd": 4, "incomeMult": 1.04 },
      "desc": "고블린 소굴에서 회수한 기사 갑옷. 주변 8칸 시설 수익 +4%."
    },
    {
      "id": "fountain",
      "name": "작은 분수대",
      "icon": "⛲",
      "tags": ["decor", "nature", "luxury"],
      "buildCost": 240,
      "moveCost": 25,
      "charm": 28,
      "unlock": { "type": "rank", "rank": "E", "expeditionId": null },
      "aura": { "charmAdd": 8, "satisfactionAdd": 8, "incomeMult": 1 },
      "desc": "졸졸 흐르는 물소리. 주변 8칸 시설 만족도 +8, 매력 +8."
    },
    {
      "id": "mana_crystal_obelisk",
      "name": "마나 수정 오벨리스크",
      "icon": "🔮",
      "tags": ["decor", "mana"],
      "buildCost": 420,
      "moveCost": 40,
      "charm": 48,
      "unlock": { "type": "expedition", "rank": "D", "expeditionId": "exp_3" },
      "aura": { "charmAdd": 12, "satisfactionAdd": 6, "incomeMult": 1.08 },
      "desc": "수정 미궁의 핵. 주변 8칸 시설 수익 +8%, 매력 +12."
    },
    {
      "id": "hero_statue",
      "name": "영웅 동상",
      "icon": "🗿",
      "tags": ["decor", "luxury"],
      "buildCost": 600,
      "moveCost": 50,
      "charm": 70,
      "unlock": { "type": "expedition", "rank": "C", "expeditionId": "exp_5" },
      "aura": { "charmAdd": 16, "satisfactionAdd": 10, "incomeMult": 1.06 },
      "desc": "리치 로드 토벌 기념 동상. 압도적인 매력을 뿜어냅니다."
    }
  ]
};
