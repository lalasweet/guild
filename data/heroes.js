GAME_DATA.heroes = {
  "schemaVersion": 3,
  "visitChance": 0.25,
  "visitCooldownDays": 2,
  "inviteEventChance": 0.06,
  "heroes": [
    {
      "id": "hero_artus", "style": 0, "cls": "warrior", "sprite": "hero_artus",
      "name": "성기사 아르투스", "icon": "🛡️",
      "color": "#e8e8f0", "hi": "#ffffff", "hair": "#f2bd41", "cape": "#3566b8", "weapon": "sword", "hat": "none",
      "req": { "rank": "D", "fame": 360, "facilities": [{ "tag": "rest", "count": 3 }, { "tag": "lodging", "count": 1 }] },
      "likes": ["rest", "lodging"],
      "stats": { "atk": 30, "def": 46, "hp": 180, "luck": 10 },
      "hireCost": 1200, "hireChance": 0.6,
      "desc": "휴식·숙박 시설에서 만족도가 크게 오릅니다."
    },
    {
      "id": "hero_garm", "style": 2, "cls": "warrior", "sprite": "hero_garm",
      "name": "광전사 가름", "icon": "🪓",
      "color": "#a3302c", "hi": "#ff7d6b", "hair": "#d9672c", "cape": "#4a2c1f", "weapon": "axe", "hat": "none",
      "req": { "rank": "B", "fame": 1800, "facilities": [{ "tag": "combat", "count": 3 }, { "tag": "food", "count": 2 }] },
      "likes": ["combat", "food"],
      "stats": { "atk": 70, "def": 34, "hp": 220, "luck": 6 },
      "hireCost": 3800, "hireChance": 0.45,
      "desc": "전투·음식 관련 시설을 찾아다닙니다."
    },
    {
      "id": "hero_brann", "style": 0, "cls": "warrior", "sprite": "hero_brann",
      "name": "철벽 기사 브란", "icon": "🏰",
      "color": "#5c6470", "hi": "#a9b4c2", "hair": "#241724", "cape": "#8c2f2f", "weapon": "sword", "hat": "helmet",
      "req": { "rank": "A", "fame": 4200, "facilities": [{ "tag": "equipment", "count": 3 }, { "tag": "landmark", "count": 1 }] },
      "likes": ["equipment", "landmark"],
      "stats": { "atk": 64, "def": 92, "hp": 320, "luck": 12 },
      "hireCost": 8200, "hireChance": 0.35,
      "desc": "장비 상점과 길드의 상징물을 좋아합니다."
    },
    {
      "id": "hero_selene", "style": 1, "cls": "ranger", "sprite": "hero_selene",
      "name": "그림자 궁수 셀레네", "icon": "🏹",
      "color": "#2c4a3a", "hi": "#6fd67f", "hair": "#e8e0ff", "cape": "#1d4a2c", "weapon": "bow", "hat": "none",
      "req": { "rank": "B", "fame": 2700, "facilities": [{ "tag": "entertainment", "count": 2 }, { "tag": "social", "count": 3 }] },
      "likes": ["entertainment", "social"],
      "stats": { "atk": 78, "def": 30, "hp": 150, "luck": 22 },
      "hireCost": 5200, "hireChance": 0.4,
      "desc": "유흥·사교 시설에서 즐거워합니다."
    },
    {
      "id": "hero_finn", "style": 2, "cls": "ranger", "sprite": "hero_finn",
      "name": "바람의 사수 핀", "icon": "🍃",
      "color": "#3a9a8a", "hi": "#9ef0dc", "hair": "#c97b3a", "cape": "#e0d8b0", "weapon": "bow", "hat": "feather",
      "req": { "rank": "D", "fame": 720, "facilities": [{ "tag": "nature", "count": 1 }, { "tag": "food", "count": 1 }] },
      "likes": ["nature", "food"],
      "stats": { "atk": 40, "def": 18, "hp": 110, "luck": 26 },
      "hireCost": 1700, "hireChance": 0.55,
      "desc": "정원과 맛있는 음식을 좋아하는 자유로운 사수예요."
    },
    {
      "id": "hero_orka", "style": 0, "cls": "ranger", "sprite": "hero_orka",
      "name": "마물 사냥꾼 오르카", "icon": "🐺",
      "color": "#6b4a35", "hi": "#c9a07a", "hair": "#e8e0d0", "cape": "#2c1a18", "weapon": "bow", "hat": "hood",
      "req": { "rank": "A", "fame": 3600, "facilities": [{ "tag": "intel", "count": 2 }, { "tag": "combat", "count": 2 }] },
      "likes": ["intel", "combat"],
      "stats": { "atk": 96, "def": 40, "hp": 190, "luck": 30 },
      "hireCost": 7000, "hireChance": 0.38,
      "desc": "정보·전투 시설에서 사냥 준비를 합니다."
    },
    {
      "id": "hero_lyra", "style": 1, "cls": "mage", "sprite": "hero_lyra",
      "name": "대마도사 리라", "icon": "🔮",
      "color": "#5a3aa0", "hi": "#c28aff", "hair": "#bfe0ff", "cape": "#3b1f66", "weapon": "staff", "hat": "wizard",
      "req": { "rank": "C", "fame": 1080, "facilities": [{ "tag": "mana", "count": 3 }, { "tag": "luxury", "count": 1 }] },
      "likes": ["mana", "luxury"],
      "stats": { "atk": 62, "def": 20, "hp": 130, "luck": 14 },
      "hireCost": 2600, "hireChance": 0.5,
      "desc": "마력·고급 시설을 좋아합니다."
    },
    {
      "id": "hero_ignis", "style": 2, "cls": "mage", "sprite": "hero_ignis",
      "name": "화염술사 이그니스", "icon": "🔥",
      "color": "#c9452c", "hi": "#ffb36b", "hair": "#ffe699", "cape": "#2c1a18", "weapon": "staff", "hat": "none",
      "req": { "rank": "B", "fame": 2280, "facilities": [{ "tag": "alchemy", "count": 2 }, { "tag": "training", "count": 2 }] },
      "likes": ["alchemy", "training"],
      "stats": { "atk": 92, "def": 16, "hp": 120, "luck": 12 },
      "hireCost": 4600, "hireChance": 0.42,
      "desc": "연금술·수련 시설에서 불꽃 마법을 갈고닦습니다."
    },
    {
      "id": "hero_freya", "style": 1, "cls": "mage", "sprite": "hero_freya",
      "name": "얼음 마녀 프레야", "icon": "❄️",
      "color": "#dff0ff", "hi": "#ffffff", "hair": "#6a8fb0", "cape": "#2c304f", "weapon": "staff", "hat": "wizard",
      "req": { "rank": "S", "fame": 4800, "facilities": [{ "tag": "mana", "count": 5 }, { "tag": "sanitation", "count": 2 }] },
      "likes": ["mana", "sanitation"],
      "stats": { "atk": 120, "def": 30, "hp": 160, "luck": 18 },
      "hireCost": 9400, "hireChance": 0.32,
      "desc": "마력 시설과 깨끗한 목욕 시설을 좋아합니다."
    },
    {
      "id": "hero_amelia", "style": 1, "cls": "cleric", "sprite": "hero_amelia",
      "name": "성녀 아멜리아", "icon": "🕊️",
      "color": "#f4ecd8", "hi": "#ffffff", "hair": "#f2bd41", "cape": "#c9a03a", "weapon": "mace", "hat": "none",
      "req": { "rank": "D", "fame": 540, "facilities": [{ "tag": "rest", "count": 2 }, { "tag": "sanitation", "count": 1 }] },
      "likes": ["rest", "sanitation"],
      "stats": { "atk": 18, "def": 34, "hp": 200, "luck": 24 },
      "hireCost": 1400, "hireChance": 0.58,
      "desc": "휴식·위생 시설을 둘러보며 다친 이를 돌봅니다."
    },
    {
      "id": "hero_theodor", "style": 0, "cls": "cleric", "sprite": "hero_theodor",
      "name": "대주교 테오도르", "icon": "📿",
      "color": "#8c2f2f", "hi": "#e06a6a", "hair": "#e8e0d0", "cape": "#f2bd41", "weapon": "mace", "hat": "none",
      "req": { "rank": "A", "fame": 3120, "facilities": [{ "tag": "landmark", "count": 1 }, { "tag": "luxury", "count": 3 }] },
      "likes": ["landmark", "luxury"],
      "stats": { "atk": 38, "def": 60, "hp": 300, "luck": 20 },
      "hireCost": 6200, "hireChance": 0.4,
      "desc": "격조 높은 고급 시설과 기념물을 좋아합니다."
    },
    {
      "id": "hero_mika", "style": 3, "cls": "cleric", "sprite": "hero_mika",
      "name": "순례자 미카", "icon": "🌸",
      "color": "#6a8fb0", "hi": "#bcdcff", "hair": "#f087b5", "cape": "#f4ecd8", "weapon": "mace", "hat": "hood",
      "req": { "rank": "C", "fame": 1500, "facilities": [{ "tag": "lodging", "count": 2 }, { "tag": "social", "count": 2 }] },
      "likes": ["lodging", "social"],
      "stats": { "atk": 26, "def": 40, "hp": 230, "luck": 34 },
      "hireCost": 3000, "hireChance": 0.5,
      "desc": "여행 중 묵을 숙소와 이야기 나눌 사교 시설을 찾습니다."
    },
    {
      "id": "hero_bark", "style": 0, "cls": "fighter", "sprite": "hero_bark",
      "name": "권왕 바르크", "icon": "👊",
      "color": "#3b323d", "hi": "#7a6a80", "hair": "#e8e0d0", "cape": "#c94a46", "weapon": "fist", "hat": "headband",
      "req": { "rank": "S", "fame": 5400, "facilities": [{ "tag": "training", "count": 4 }, { "tag": "food", "count": 3 }] },
      "likes": ["training", "food"],
      "stats": { "atk": 128, "def": 70, "hp": 340, "luck": 14 },
      "hireCost": 10500, "hireChance": 0.3,
      "desc": "수련 시설에서 땀을 흘리고 든든히 먹는 걸 좋아합니다."
    },
    {
      "id": "hero_ling", "style": 3, "cls": "fighter", "sprite": "hero_ling",
      "name": "무희 권사 링", "icon": "🌀",
      "color": "#d84a7a", "hi": "#ffa8c8", "hair": "#241724", "cape": "#f2bd41", "weapon": "fist", "hat": "none",
      "req": { "rank": "C", "fame": 1320, "facilities": [{ "tag": "entertainment", "count": 1 }, { "tag": "training", "count": 2 }] },
      "likes": ["entertainment", "training"],
      "stats": { "atk": 58, "def": 28, "hp": 150, "luck": 28 },
      "hireCost": 2800, "hireChance": 0.5,
      "desc": "유흥과 수련을 오가며 춤추듯 싸웁니다."
    },
    {
      "id": "hero_dorgan", "style": 2, "cls": "fighter", "sprite": "hero_dorgan",
      "name": "철권 도르간", "icon": "🦾",
      "color": "#4a5a9a", "hi": "#9aaae0", "hair": "#b8323f", "cape": "#5c4033", "weapon": "fist", "hat": "none",
      "req": { "rank": "B", "fame": 2520, "facilities": [{ "tag": "equipment", "count": 2 }, { "tag": "rest", "count": 3 }] },
      "likes": ["equipment", "rest"],
      "stats": { "atk": 84, "def": 52, "hp": 260, "luck": 10 },
      "hireCost": 5000, "hireChance": 0.42,
      "desc": "강철 건틀릿을 손질할 장비점과 쉴 곳을 좋아합니다."
    }
  ]
};
