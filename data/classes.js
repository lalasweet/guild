GAME_DATA.classes = {
  "schemaVersion": 4,
  "unlockNote": "직업 해금: default(처음부터) · mercSat(그 직업 용병을 happy 명 만족시키면 — 만족도 기준은 guests.js 의 happyAt, 용병은 mercGainMult 배로 천천히 오름)",
  "clothColors": ["#c94a46", "#3f8a4a", "#3f6fd0", "#d9a12c", "#7a45c2", "#8a5539", "#2c8a8a", "#b8508a", "#5c6470", "#e0e0d0"],
  "visit": { "spawnSec": 34, "firstSpawnSec": 10, "maxVisiting": 2, "maxPerTier": 0.5, "minNeeds": 4, "maxNeeds": 6, "spendMult": 1.1 },
  "classes": [
    {
      "id": "warrior",
      "name": "전사",
      "icon": "🗡️",
      "color": "#c94a46",
      "hi": "#ff9b96",
      "weapon": "sword", "altWeapon": "axe", "altWeaponChance": 0.3, "hat": "helmet", "sprite": "merc_warrior",
      "unlock": { "type": "default" },
      "desc": "균형 잡힌 근접 전투원. 공격·방어·체력이 고르게 높아요.",
      "bias": { "atk": 1.15, "def": 1.15, "hp": 1.1, "luck": 0.9 }
    },
    {
      "id": "ranger",
      "name": "궁수",
      "icon": "🏹",
      "color": "#3f8a4a",
      "hi": "#8fe09a",
      "weapon": "bow", "hat": "hood", "sprite": "merc_ranger",
      "unlock": { "type": "mercSat", "cls": "warrior", "happy": 7 },
      "desc": "원거리 공격의 명수. 공격력과 운이 높지만 몸이 약해요.",
      "bias": { "atk": 1.3, "def": 0.85, "hp": 0.95, "luck": 1.15 }
    },
    {
      "id": "mage",
      "name": "마법사",
      "icon": "🔮",
      "color": "#3f6fd0",
      "hi": "#9ed4ff",
      "weapon": "staff", "hat": "wizard", "sprite": "merc_mage",
      "unlock": { "type": "mercSat", "cls": "cleric", "happy": 7 },
      "desc": "강력한 마법 공격. 공격력은 최고지만 방어와 체력이 낮아요.",
      "bias": { "atk": 1.45, "def": 0.7, "hp": 0.8, "luck": 1.0 }
    },
    {
      "id": "cleric",
      "name": "성직자",
      "icon": "✝️",
      "color": "#d8d0c0",
      "hi": "#ffffff",
      "weapon": "mace", "hat": "none", "sprite": "merc_cleric",
      "unlock": { "type": "mercSat", "cls": "ranger", "happy": 7 },
      "desc": "치유와 축복의 성직자. 체력과 운이 높아 파티를 버텨 줘요.",
      "bias": { "atk": 0.75, "def": 1.15, "hp": 1.4, "luck": 1.2 }
    },
    {
      "id": "fighter",
      "name": "격투가",
      "icon": "🥊",
      "color": "#d9772c",
      "hi": "#ffc08a",
      "weapon": "fist", "hat": "headband", "sprite": "merc_fighter",
      "unlock": { "type": "mercSat", "cls": "warrior", "happy": 18 },
      "desc": "맨주먹 격투가. 공격·체력이 좋고 운도 따라요.",
      "bias": { "atk": 1.3, "def": 1.0, "hp": 1.15, "luck": 1.1 }
    }
  ],
  "names": ["카일", "루나", "브론", "세라", "다리우스", "미라", "토르", "엘린", "가렛", "니아", "로완", "이솔데", "하칸", "베릭", "유나", "펠릭스", "아델", "케이", "마르타", "오웬", "질베르", "카린", "에드윈", "소피", "라그나", "티에나"]
};
