GAME_DATA.guests = {
  "schemaVersion": 4,
  "looks": [
    { "id": "merchant_m", "name": "상인 (남)", "sprite": "adv_merchant_m", "hat": "none", "pack": true, "long": false },
    { "id": "merchant_f", "name": "상인 (여)", "sprite": "adv_merchant_f", "hat": "none", "pack": true, "long": true },
    { "id": "adventurer_m", "name": "모험가 (남)", "sprite": "adv_adventurer_m", "hat": "bandana", "pack": true, "long": false },
    { "id": "adventurer_f", "name": "모험가 (여)", "sprite": "adv_adventurer_f", "hat": "headband", "pack": true, "long": true },
    { "id": "wanderer_m", "name": "방랑자 (남)", "sprite": "adv_wanderer_m", "hat": "hood", "pack": false, "long": false },
    { "id": "wanderer_f", "name": "방랑자 (여)", "sprite": "adv_wanderer_f", "hat": "hood", "pack": false, "long": true }
  ],
  "peddler": { "name": "떠돌이 상인 모로", "sprite": "npc_peddler", "color": "#6b35a8", "hi": "#c28aff", "hair": "#e8e0d0", "hat": "feather", "pack": true, "firstDay": 16, "minGapDays": 12, "chancePerDay": 0.13, "staySec": 150, "offerCount": 3, "recipeCount": 2, "recipePriceBase": 400, "recipeRankAhead": 0, "recipeRankPrice": 0.6 },
  "lodgingNote": "🛎️ 숙박: 손님이 lodging 태그 + 잠자리(sleep) 시설(모험가 여관·고급 여관·천상의 휴양궁)을 쓰면 체크인 → days 일 더 머물며 extraNeeds 개 욕구를 더 채우고(돈을 더 씀), 체크인 때 만족도 +satIn · 체크아웃 때 숙박비(그 시설 수입 × roomMult)와 만족도 +satOut",
  "lodging": { "days": 1, "extraNeeds": 2, "satIn": 10, "satOut": 12, "roomMult": 2, "chance": 0.7 },
  "clothColors": ["#5fbf6f", "#c94a46", "#3f7fd0", "#d9a12c", "#8a5539", "#7a45c2", "#2c8a8a", "#b8508a", "#5c6470", "#d8c4a0", "#e07a3a", "#4a5a9a"],
  "needIcons": {
    "drink": "🍺", "shop": "🛍️", "sleep": "💤", "quest": "📜", "bath": "♨️", "train": "⚔️",
    "tag:food": "🍖", "tag:entertainment": "🎲", "tag:mana": "✨", "tag:luxury": "💎", "tag:intel": "📰", "tag:nature": "🌿"
  },
  "needNames": {
    "drink": "술·음료", "shop": "쇼핑", "sleep": "잠자리", "quest": "의뢰", "bath": "목욕·휴식", "train": "훈련",
    "tag:food": "음식", "tag:entertainment": "오락", "tag:mana": "마법 시설", "tag:luxury": "고급 시설", "tag:intel": "정보", "tag:nature": "자연"
  },
  "names": ["한스", "릴리", "보리스", "에마", "톰", "클라라", "벤", "아냐", "막스", "헬가", "폴", "이리나", "잭", "모니카", "레오", "사샤", "피터", "올가", "닉", "테사", "휴고", "베라", "칼", "로제", "얀", "미아", "오토", "니나", "빅터", "엘라", "구스타프", "데이지", "루크", "펠리시아", "알렉", "그레타", "마티아스", "코라", "디노", "라일라"],
  "satisfaction": {
    "start": 0,
    "useGain": 19,
    "bonusRate": 0.35,
    "missPenalty": 15,
    "happyAt": 100,
    "mercGainMult": 0.85,
    "minNeeds": 3,
    "maxNeeds": 5,
    "angryBelow": 30,
    "faces": { "happy": "😊 최고의 길드야!", "normal": "🙂 그럭저럭이네", "angry": "😠 다신 안 와!" },
    "maxRewardNote": "만족도 100(=만족 손님)이 된 손님·용병 중 chance 비율만 보상: heroIntro 가 있으면 heroChance 확률로 영웅 소개, 아니면 weights 비율로 팁/용병 소개/손님 소개/시설 해금/콤보 레시피",
    "maxReward": { "chance": 0.12, "heroChance": 0.2, "weights": { "tip": 62, "merc": 18, "guest": 5, "facility": 5, "recipe": 10 } }
  },
  "guestTypes": [
    {
      "id": "rookie", "name": "모험가", "icon": "🌱",
      "desc": "막 모험가 등록을 마친 새내기. 의뢰와 싼 술, 기본 장비를 찾아 길드를 기웃거린다.",
      "color": "#5fbf6f", "hi": "#a8ecb2", "hair": "#7a4a2e",
      "spendMult": 0.9, "hat": "bandana", "pack": true,
      "weight": 6, "looks": ["adventurer_m", "adventurer_f"], "bases": ["girl01", "short_tunic", "bandana", "twin_tails"],
      "unlock": { "type": "default" },
      "needs": { "quest": 3, "drink": 3, "shop": 3, "sleep": 2, "bath": 2, "train": 1 }
    },
    {
      "id": "warrior", "name": "전사", "icon": "🪓",
      "desc": "힘이 곧 정의인 근접 전투 전문가. 훈련장과 장비 상점이 있으면 지갑을 연다.",
      "color": "#c94a46", "hi": "#ff9b96", "hair": "#3a2418",
      "spendMult": 1, "hat": "helmet", "pack": false,
      "weight": 4, "looks": ["adventurer_m", "adventurer_f"], "bases": ["spiky_leather", "short_tunic", "bandana"],
      "unlock": { "type": "default" },
      "needs": { "train": 3, "shop": 3, "drink": 3, "bath": 1, "quest": 2 }
    },
    {
      "id": "mage", "name": "마법사", "icon": "🔮",
      "desc": "마력 연구에 몰두하는 학파 출신. 조용히 쉬고 공부할 곳을 좋아한다.",
      "color": "#3f7fd0", "hi": "#9ed4ff", "hair": "#e8e0d0",
      "spendMult": 1.1, "hat": "wizard", "pack": false,
      "weight": 3, "looks": ["wanderer_m", "wanderer_f"], "bases": ["wizard_hat", "long_robe", "twin_tails"],
      "clothColors": ["#3f7fd0", "#7a45c2", "#4a5a9a", "#2c8a8a", "#b8508a"],
      "unlock": { "type": "default" },
      "needs": { "train": 2, "shop": 2, "bath": 2, "drink": 1, "sleep": 2, "quest": 1 }
    },
    {
      "id": "merchant", "name": "상인", "icon": "🎒",
      "desc": "미궁 전리품을 사고파는 장사꾼. 상점이 많을수록 오래 머문다.",
      "color": "#d9a12c", "hi": "#ffe08c", "hair": "#5a3522",
      "spendMult": 1.2, "hat": "none", "pack": true,
      "weight": 2, "looks": ["merchant_m", "merchant_f"], "bases": ["bun_apron", "bandana", "elder_beard"],
      "unlock": { "type": "default" },
      "needs": { "shop": 4, "drink": 2, "sleep": 2 }
    },
    {
      "id": "cleric", "name": "순례 성직자", "icon": "🙏",
      "desc": "성지를 도는 순례자. 깨끗한 목욕탕과 편안한 잠자리를 무엇보다 중시한다.",
      "color": "#e8e0d0", "hi": "#fffaf0", "hair": "#c97b3a",
      "spendMult": 1.05, "hat": "hood", "pack": false,
      "weight": 3, "looks": ["wanderer_m", "wanderer_f"], "bases": ["priest"],
      "clothColors": ["#3f7fd0", "#4a5a9a", "#c94a46", "#d8c4a0"],
      "heroIntro": ["hero_mika", "hero_amelia"],
      "unlock": { "type": "satisfaction", "guestId": "rookie", "happy": 56 },
      "needs": { "bath": 3, "sleep": 3, "quest": 1, "drink": 1 }
    },
    {
      "id": "ranger", "name": "사냥꾼", "icon": "🏹",
      "desc": "변경의 숲을 누비는 궁수. 훈련과 의뢰를 고루 챙기는 실속파.",
      "color": "#2c8a8a", "hi": "#8fe0d0", "hair": "#7a4a2e",
      "spendMult": 1.0, "hat": "hood", "pack": true,
      "weight": 3, "looks": ["adventurer_m", "adventurer_f", "wanderer_m", "wanderer_f"], "bases": ["hood", "bandana"],
      "lodgingNote": "🛎️ 숙박: 손님이 lodging 태그 + 잠자리(sleep) 시설(모험가 여관·고급 여관·천상의 휴양궁)을 쓰면 체크인 → days 일 더 머물며 extraNeeds 개 욕구를 더 채우고(돈을 더 씀), 체크인 때 만족도 +satIn · 체크아웃 때 숙박비(그 시설 수입 × roomMult)와 만족도 +satOut",
  "lodging": { "days": 1, "extraNeeds": 2, "satIn": 10, "satOut": 12, "roomMult": 2, "chance": 0.7 },
  "clothColors": ["#5fbf6f", "#2c8a8a", "#46503a", "#8a5539"],
      "heroIntro": ["hero_finn"],
      "unlock": { "type": "satisfaction", "guestId": "warrior", "happy": 56 },
      "needs": { "train": 3, "quest": 2, "shop": 2, "drink": 2 }
    },
    {
      "id": "squire", "name": "견습 기사", "icon": "🧒",
      "desc": "기사를 꿈꾸는 꼬마 견습생. 전사들의 무용담을 듣고 길드를 동경하게 됐다.",
      "color": "#3f7fd0", "hi": "#9ed4ff", "hair": "#c97b3a",
      "spendMult": 0.85, "hat": "helmet", "pack": false,
      "weight": 3, "looks": ["adventurer_m"], "bases": ["squire"],
      "unlock": { "type": "satisfaction", "guestId": "warrior", "happy": 35 },
      "needs": { "train": 3, "quest": 2, "tag:food": 1 }
    },
    {
      "id": "glutton", "name": "대식가", "icon": "🍖",
      "desc": "먹는 게 남는 거라는 신념의 거구. 맛있는 냄새가 나는 길드라는 소문에 찾아온다.",
      "color": "#e07a3a", "hi": "#ffb88a", "hair": "#3a2418",
      "spendMult": 1.1, "hat": "none", "pack": false,
      "weight": 2, "looks": ["adventurer_m"], "bases": ["glutton"],
      "unlock": { "type": "satisfaction", "happy": 105 },
      "needs": { "tag:food": 4, "drink": 2, "sleep": 1 }
    },
    {
      "id": "bard", "name": "음유시인", "icon": "🎻",
      "desc": "소문난 곳만 찾아다니는 노래꾼. 손님들이 만족하는 길드라는 평판을 듣고 찾아온다.",
      "color": "#b8508a", "hi": "#ffa8d8", "hair": "#f2bd41",
      "spendMult": 1.15, "hat": "feather", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f", "merchant_m", "merchant_f"], "bases": ["bard"],
      "unlock": { "type": "satisfaction", "happy": 210 },
      "needs": { "drink": 4, "sleep": 2, "shop": 1 }
    },
    {
      "id": "scholar", "name": "마도 학자", "icon": "📚",
      "desc": "고대 마법을 연구하는 학자. 돈은 많지만 까다롭다 — 마법사들이 추천해야 온다.",
      "color": "#4a5a9a", "hi": "#a8b8ff", "hair": "#e8e0d0",
      "spendMult": 1.4, "hat": "wizard", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["scholar"],
      "clothColors": ["#4a5a9a", "#5c6470", "#7a45c2", "#2c8a8a"],
      "heroIntro": ["hero_lyra"],
      "unlock": { "type": "satisfaction", "guestId": "mage", "happy": 56 },
      "needs": { "shop": 3, "sleep": 2, "bath": 1, "train": 1, "tag:mana": 1 }
    },
    {
      "id": "dwarf", "name": "드워프 장인", "icon": "⚒️",
      "desc": "술과 쇠를 사랑하는 산악 장인. 행상인들 사이에서 소문을 듣고 내려온다.",
      "color": "#8a5539", "hi": "#e0a070", "hair": "#c97b3a",
      "spendMult": 1.3, "hat": "helmet", "pack": true,
      "weight": 2, "looks": ["merchant_m", "adventurer_m"], "bases": ["dwarf"],
      "hairColors": ["#c97b3a", "#b8323f", "#7a4a2e", "#e8e0d0", "#3a2418"],
      "unlock": { "type": "satisfaction", "guestId": "merchant", "happy": 42 },
      "needs": { "drink": 3, "shop": 3, "train": 1, "tag:food": 1 }
    },
    {
      "id": "cartographer", "name": "지도 제작자", "icon": "🗺️",
      "desc": "미궁 지도를 그려 파는 탐험가. 정보가 모이는 곳이라면 어디든 간다.",
      "color": "#5fbf6f", "hi": "#a8ecb2", "hair": "#7a4a2e",
      "spendMult": 1.2, "hat": "none", "pack": true,
      "weight": 2, "looks": ["adventurer_m", "adventurer_f"], "bases": ["cartographer"],
      "unlock": { "type": "satisfaction", "guestId": "ranger", "happy": 42 },
      "needs": { "tag:intel": 3, "shop": 2, "quest": 2 }
    },
    {
      "id": "beastkin", "name": "수인 전사", "icon": "🐺",
      "desc": "변경 부족 출신의 수인. 첫 토벌 소식을 듣고 실력을 겨루러 왔다. 배가 고프면 사나워진다.",
      "color": "#8a5539", "hi": "#d4a07a", "hair": "#7a4a2e",
      "spendMult": 1.1, "hat": "none", "pack": false,
      "weight": 2, "looks": ["adventurer_m", "adventurer_f"], "bases": ["wolf_ears", "cat_ears"], "baseNames": { "wolf_ears": "늑대 인간", "cat_ears": "고양이 수인" },
      "hairColors": ["#7a4a2e", "#e8e0d0", "#3a2418", "#c97b3a", "#5c6470"],
      "heroIntro": ["hero_orka", "hero_garm"],
      "unlock": { "type": "expedition", "expeditionId": "exp_1" },
      "needs": { "train": 3, "tag:food": 2, "bath": 2 }
    },
    {
      "id": "veteran", "name": "베테랑 모험가", "icon": "🎖️",
      "desc": "수많은 미궁을 돌파한 노련한 모험가. 2단계 토벌 소식을 듣고 찾아온다.",
      "color": "#8a5539", "hi": "#d4a07a", "hair": "#241724",
      "spendMult": 1.35, "hat": "headband", "pack": false,
      "weight": 3, "looks": ["adventurer_m", "adventurer_f", "wanderer_m", "wanderer_f"], "bases": ["spiky_leather", "elder_beard"],
      "heroIntro": ["hero_dorgan"],
      "unlock": { "type": "expedition", "expeditionId": "exp_2" },
      "needs": { "train": 3, "drink": 3, "shop": 2, "bath": 2, "sleep": 1 }
    },
    {
      "id": "alchemist", "name": "연금술 견습생", "icon": "🧪",
      "desc": "학자에게 소개받아 온 연금술사 지망생. 마력이 흐르는 시설만 보면 눈이 반짝인다.",
      "color": "#2c8a8a", "hi": "#8fe0d0", "hair": "#b8323f",
      "spendMult": 1.25, "hat": "none", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["goggles"],
      "heroIntro": ["hero_ignis"],
      "unlock": { "type": "satisfaction", "guestId": "scholar", "happy": 21 },
      "needs": { "tag:mana": 3, "shop": 2, "sleep": 1 }
    },
    {
      "id": "informant", "name": "정보상", "icon": "🕵️",
      "desc": "얼굴을 가린 정보 장사꾼. 행상인들 사이에서 '돈 냄새 나는 길드'라는 말을 듣고 왔다.",
      "color": "#5c6470", "hi": "#c8d0e0", "hair": "#241724",
      "spendMult": 1.45, "hat": "hood", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["informant"],
      "heroIntro": ["hero_orka"],
      "unlock": { "type": "satisfaction", "guestId": "merchant", "happy": 84 },
      "needs": { "tag:intel": 3, "drink": 2, "tag:luxury": 1 }
    },
    {
      "id": "witch", "name": "숲의 마녀", "icon": "🧙‍♀️",
      "desc": "깊은 숲에 사는 마녀. 마법사들이 칭찬하는 길드라면 한 번쯤 들러 본다.",
      "color": "#7a45c2", "hi": "#c28aff", "hair": "#241724",
      "spendMult": 1.5, "hat": "wizard", "pack": false,
      "weight": 2, "looks": ["wanderer_f"], "bases": ["witch"],
      "clothColors": ["#7a45c2", "#241724", "#2c8a8a", "#b8508a"],
      "heroIntro": ["hero_freya", "hero_ignis"],
      "unlock": { "type": "satisfaction", "guestId": "mage", "happy": 84 },
      "needs": { "tag:mana": 3, "sleep": 2, "bath": 1 }
    },
    {
      "id": "knight", "name": "왕국 기사", "icon": "🛡️",
      "desc": "왕국 기사단의 정예. 베테랑들의 추천을 받은 길드에만 발을 들인다.",
      "color": "#5c6470", "hi": "#c8d0e0", "hair": "#3a2418",
      "spendMult": 1.6, "hat": "helmet", "pack": false,
      "weight": 2, "looks": ["adventurer_m", "adventurer_f"], "bases": ["knight"],
      "heroIntro": ["hero_brann", "hero_artus"],
      "unlock": { "type": "satisfaction", "guestId": "veteran", "happy": 70 },
      "needs": { "train": 3, "sleep": 2, "bath": 2, "drink": 1 }
    },
    {
      "id": "paladin", "name": "성기사", "icon": "⛪",
      "desc": "신전을 지키는 성기사. 순례자들이 쉬어 간 길드에 축복을 내리러 온다.",
      "color": "#e8e0d0", "hi": "#ffffff", "hair": "#f2bd41",
      "spendMult": 1.5, "hat": "helmet", "pack": false,
      "weight": 2, "looks": ["adventurer_m", "adventurer_f"], "bases": ["paladin"],
      "heroIntro": ["hero_artus", "hero_amelia"],
      "unlock": { "type": "satisfaction", "guestId": "cleric", "happy": 70 },
      "needs": { "train": 2, "bath": 3, "sleep": 2 }
    },
    {
      "id": "gambler", "name": "도박꾼", "icon": "🎲",
      "desc": "한 판에 인생을 거는 승부사. 손님이 북적이는 길드에는 판돈도 모이는 법.",
      "color": "#c94a46", "hi": "#ff9b96", "hair": "#3a2418",
      "spendMult": 1.5, "hat": "none", "pack": false,
      "weight": 2, "looks": ["merchant_m", "merchant_f"], "bases": ["gambler"],
      "clothColors": ["#c94a46", "#241724", "#4a5a9a", "#d9a12c"],
      "heroIntro": ["hero_ling", "hero_selene"],
      "unlock": { "type": "satisfaction", "happy": 420 },
      "needs": { "tag:entertainment": 4, "drink": 2, "tag:luxury": 1 }
    },
    {
      "id": "troupe", "name": "광대", "icon": "🎭",
      "desc": "음유시인과 함께 다니는 유랑 극단. 노래가 끝나면 다 같이 먹고 놀 곳을 찾는다.",
      "color": "#7a45c2", "hi": "#c28aff", "hair": "#c97b3a",
      "spendMult": 1.4, "hat": "none", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["jester"],
      "heroIntro": ["hero_ling"],
      "unlock": { "type": "satisfaction", "guestId": "bard", "happy": 42 },
      "needs": { "tag:entertainment": 3, "tag:food": 2, "sleep": 2 }
    },
    {
      "id": "abyss_hunter", "name": "심연 사냥꾼", "icon": "🌑",
      "desc": "심층 마물만 노리는 정예 사냥꾼. 4단계 토벌 이후 심연 구역을 찾아 내려온다.",
      "color": "#7a45c2", "hi": "#d89eff", "hair": "#1a1020",
      "spendMult": 1.8, "hat": "hood", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["abyss_mask"],
      "clothColors": ["#4a3a52", "#241724", "#7a45c2", "#5c6470"],
      "unlock": { "type": "expedition", "expeditionId": "exp_4" },
      "needs": { "shop": 3, "train": 2, "bath": 2, "sleep": 2, "drink": 1 }
    },
    {
      "id": "dragon_slayer", "name": "용 사냥꾼", "icon": "🐉",
      "desc": "용의 뿔을 투구에 단 전설급 전사. 3단계 토벌 소식에 새 사냥감을 찾아왔다.",
      "color": "#c94a46", "hi": "#ff9b96", "hair": "#3a2418",
      "spendMult": 2.0, "hat": "helmet", "pack": false,
      "weight": 1.5, "looks": ["adventurer_m", "adventurer_f"], "bases": ["dragon_helm"],
      "heroIntro": ["hero_garm", "hero_bark"],
      "unlock": { "type": "expedition", "expeditionId": "exp_3" },
      "needs": { "train": 3, "shop": 3, "tag:food": 1 }
    },
    {
      "id": "pirate", "name": "해적 선장", "icon": "🏴‍☠️",
      "desc": "육지에 올라온 해적 선장. D등급 이상의 이름난 길드에서만 보물을 푼다.",
      "color": "#c94a46", "hi": "#ff9b96", "hair": "#241724",
      "spendMult": 1.9, "hat": "none", "pack": false,
      "weight": 1.5, "looks": ["adventurer_m", "adventurer_f"], "bases": ["pirate"],
      "unlock": { "type": "rank", "rank": "D" },
      "needs": { "drink": 3, "tag:entertainment": 2, "tag:luxury": 2, "tag:food": 1 }
    },
    {
      "id": "elf", "name": "엘프 정찰병", "icon": "🧝",
      "desc": "인간 도시를 잘 믿지 않는 숲의 정찰병. 정말 평판 좋은 길드에만 나타난다.",
      "color": "#5fbf6f", "hi": "#d8f8a0", "hair": "#e8e0d0",
      "spendMult": 1.5, "hat": "hood", "pack": false,
      "weight": 1.5, "looks": ["wanderer_m", "wanderer_f"], "bases": ["elf"],
      "hairColors": ["#e8e0d0", "#f2bd41", "#5fbf6f", "#c97b3a"],
      "lodgingNote": "🛎️ 숙박: 손님이 lodging 태그 + 잠자리(sleep) 시설(모험가 여관·고급 여관·천상의 휴양궁)을 쓰면 체크인 → days 일 더 머물며 extraNeeds 개 욕구를 더 채우고(돈을 더 씀), 체크인 때 만족도 +satIn · 체크아웃 때 숙박비(그 시설 수입 × roomMult)와 만족도 +satOut",
  "lodging": { "days": 1, "extraNeeds": 2, "satIn": 10, "satOut": 12, "roomMult": 2, "chance": 0.7 },
  "clothColors": ["#5fbf6f", "#2c8a8a", "#46503a", "#d8c4a0"],
      "heroIntro": ["hero_selene", "hero_finn"],
      "unlock": { "type": "satisfaction", "happy": 1050 },
      "needs": { "bath": 2, "shop": 2, "train": 2, "sleep": 1, "tag:nature": 1 }
    },
    {
      "id": "cursed_knight", "name": "저주받은 기사", "icon": "💀",
      "desc": "심연에서 저주를 받은 옛 기사. 심연 사냥꾼들이 알려 준 치유의 길드를 찾아왔다.",
      "color": "#4a3a52", "hi": "#8a7aa0", "hair": "#241724",
      "spendMult": 2.2, "hat": "helmet", "pack": false,
      "weight": 1, "looks": ["adventurer_m"], "bases": ["cursed"],
      "clothColors": ["#4a3a52", "#7a45c2", "#5e1d26"],
      "heroIntro": ["hero_theodor"],
      "unlock": { "type": "satisfaction", "guestId": "abyss_hunter", "happy": 21 },
      "needs": { "tag:mana": 2, "bath": 3, "train": 2 }
    },
    {
      "id": "noble", "name": "귀족", "icon": "🎩",
      "desc": "길드에 투자할 곳을 찾는 귀족. C등급 길드부터 관심을 보인다.",
      "color": "#f0e4c0", "hi": "#ffffff", "hair": "#f2bd41",
      "spendMult": 2.3, "hat": "feather", "pack": false,
      "weight": 1, "looks": ["merchant_m", "merchant_f"], "bases": ["noble"],
      "hairColors": ["#f2bd41", "#e8e0d0", "#7a4a2e", "#b8323f"],
      "clothColors": ["#7a45c2", "#c94a46", "#3f7fd0", "#2c8a8a"],
      "unlock": { "type": "rank", "rank": "C" },
      "needs": { "drink": 3, "sleep": 2, "bath": 2, "shop": 2, "tag:luxury": 1 }
    },
    {
      "id": "fairy", "name": "요정 여행자", "icon": "🧚",
      "desc": "엘프의 친구인 작은 요정. 꽃과 마력이 있는 곳이라면 날아서 들른다.",
      "color": "#5fbf6f", "hi": "#d8f8a0", "hair": "#f2bd41",
      "spendMult": 1.8, "hat": "none", "pack": false,
      "weight": 1, "looks": ["wanderer_f"], "bases": ["fairy"],
      "hairColors": ["#f2bd41", "#e8e0d0", "#b8508a", "#5fbf6f"],
      "lodgingNote": "🛎️ 숙박: 손님이 lodging 태그 + 잠자리(sleep) 시설(모험가 여관·고급 여관·천상의 휴양궁)을 쓰면 체크인 → days 일 더 머물며 extraNeeds 개 욕구를 더 채우고(돈을 더 씀), 체크인 때 만족도 +satIn · 체크아웃 때 숙박비(그 시설 수입 × roomMult)와 만족도 +satOut",
  "lodging": { "days": 1, "extraNeeds": 2, "satIn": 10, "satOut": 12, "roomMult": 2, "chance": 0.7 },
  "clothColors": ["#5fbf6f", "#b8508a", "#9ed4ff", "#d8c4a0"],
      "unlock": { "type": "satisfaction", "guestId": "elf", "happy": 18 },
      "needs": { "tag:nature": 2, "tag:mana": 2, "bath": 2 }
    },
    {
      "id": "royal", "name": "왕족", "icon": "👑",
      "desc": "신분을 숨기고 미궁 도시를 구경 나온 왕녀와 호위. 귀족들이 극찬한 길드라야 온다.",
      "color": "#d9a12c", "hi": "#fff0a8", "hair": "#f2bd41",
      "spendMult": 3.0, "hat": "feather", "pack": false,
      "weight": 0.6, "looks": ["merchant_f", "wanderer_f"], "bases": ["royal"],
      "hairColors": ["#f2bd41", "#e8e0d0", "#b8323f"],
      "clothColors": ["#3f7fd0", "#b8508a", "#7a45c2", "#f0e4c0"],
      "heroIntro": ["hero_theodor", "hero_brann"],
      "unlock": { "type": "satisfaction", "guestId": "noble", "happy": 21 },
      "needs": { "sleep": 3, "bath": 3, "drink": 2, "shop": 2, "tag:luxury": 2 }
    },
    {
      "id": "legend", "name": "전설의 모험가", "icon": "🌟",
      "desc": "대륙의 모든 미궁을 정복하고 은퇴한 전설. 만족 손님이 2000명을 넘은 길드라면 노후를 보내러 온다.",
      "color": "#3f7fd0", "hi": "#9ed4ff", "hair": "#e8e0d0",
      "spendMult": 3.5, "hat": "none", "pack": false,
      "weight": 0.5, "looks": ["wanderer_m"], "bases": ["legend"],
      "hairColors": ["#e8e0d0", "#d8c4a0"],
      "heroIntro": ["hero_bark", "hero_theodor"],
      "unlock": { "type": "satisfaction", "happy": 1400 },
      "needs": { "quest": 2, "drink": 2, "tag:food": 2, "train": 1, "tag:luxury": 2, "sleep": 1 }
    },
    {
      "id": "street_vendor", "name": "행상 소녀", "icon": "🧺",
      "desc": "바구니 가득 잡화를 이고 다니는 행상. 상인들 사이에서 장사 잘되는 길드라는 말을 듣고 왔다.",
      "color": "#d9a12c", "hi": "#ffe08c", "hair": "#c97b3a",
      "spendMult": 0.85, "hat": "none", "pack": true,
      "weight": 3, "looks": ["merchant_f"], "bases": ["bun_apron", "girl01", "twin_tails"],
      "clothColors": ["#d9a12c", "#e07a3a", "#b8508a", "#d8c4a0"],
      "unlock": { "type": "satisfaction", "guestId": "merchant", "happy": 20 },
      "needs": { "shop": 3, "tag:food": 2, "drink": 1, "sleep": 1 }
    },
    {
      "id": "angler", "name": "낚시꾼", "icon": "🎣",
      "desc": "지하 호수의 눈먼 물고기를 노리는 괴짜. 잡은 물고기 자랑을 들어 줄 술친구를 찾는다.",
      "color": "#2c8a8a", "hi": "#8ae0e0", "hair": "#5a3522",
      "spendMult": 0.9, "hat": "bandana", "pack": true,
      "weight": 2.5, "looks": ["adventurer_m", "wanderer_m"], "bases": ["bandana", "short_tunic"],
      "clothColors": ["#2c8a8a", "#46503a", "#8a5539", "#5c6470"],
      "unlock": { "type": "satisfaction", "guestId": "rookie", "happy": 30 },
      "needs": { "tag:nature": 2, "drink": 2, "tag:food": 2, "bath": 1 }
    },
    {
      "id": "apprentice_smith", "name": "수습 대장장이", "icon": "🔨",
      "desc": "스승 몰래 남의 무기를 구경하러 다니는 견습생. 전사들이 들고 다니는 장비에 눈을 반짝인다.",
      "color": "#8a5539", "hi": "#d4a07a", "hair": "#3a2418",
      "spendMult": 0.95, "hat": "headband", "pack": false,
      "weight": 2.5, "looks": ["adventurer_m", "adventurer_f"], "bases": ["goggles", "bun_apron", "spiky_leather"],
      "clothColors": ["#8a5539", "#5c6470", "#c94a46", "#46503a"],
      "unlock": { "type": "satisfaction", "guestId": "warrior", "happy": 30 },
      "needs": { "shop": 3, "train": 2, "drink": 1, "tag:food": 1 }
    },
    {
      "id": "courier", "name": "길드 우편배달부", "icon": "📮",
      "desc": "협회 공문과 편지를 나르는 배달부. E등급으로 정식 등록된 길드는 배달 경로에 들어간다.",
      "color": "#3f7fd0", "hi": "#9ed4ff", "hair": "#7a4a2e",
      "spendMult": 0.9, "hat": "none", "pack": true,
      "weight": 2.5, "looks": ["adventurer_m", "adventurer_f"], "bases": ["clerk", "short_tunic"],
      "clothColors": ["#3f7fd0", "#4a5a9a", "#c94a46", "#d9a12c"],
      "unlock": { "type": "rank", "rank": "E" },
      "needs": { "tag:intel": 2, "quest": 2, "drink": 2, "sleep": 1 }
    },
    {
      "id": "monk", "name": "고행 수도승", "icon": "🧘",
      "desc": "몸과 마음을 함께 단련하는 수도승. 순례자들이 쉬어 가기 좋은 길드라 일러 주었다.",
      "color": "#e07a3a", "hi": "#ffb88a", "hair": "#241724",
      "spendMult": 0.8, "hat": "none", "pack": false,
      "weight": 2, "looks": ["wanderer_m", "wanderer_f"], "bases": ["priest", "elder_beard"],
      "clothColors": ["#e07a3a", "#d9a12c", "#8a5539", "#d8c4a0"],
      "unlock": { "type": "satisfaction", "guestId": "cleric", "happy": 30 },
      "needs": { "train": 2, "bath": 3, "tag:nature": 1, "sleep": 1 }
    },
    {
      "id": "rider", "name": "기마 전령", "icon": "🏇",
      "desc": "국경을 오가며 소식을 전하는 기마 전령. 말도 사람도 푹 쉬어 갈 길드를 찾는다.",
      "color": "#c94a46", "hi": "#ff9b96", "hair": "#3a2418",
      "spendMult": 1.1, "hat": "helmet", "pack": false,
      "weight": 2, "looks": ["adventurer_m", "adventurer_f"], "bases": ["squire", "short_tunic"],
      "clothColors": ["#c94a46", "#3f7fd0", "#46503a", "#d9a12c"],
      "unlock": { "type": "satisfaction", "happy": 70 },
      "needs": { "sleep": 2, "tag:food": 2, "bath": 2, "drink": 1 }
    },
    {
      "id": "sommelier", "name": "술 감정사", "icon": "🍷",
      "desc": "혀 하나로 술의 산지와 해를 맞히는 감정사. 대식가들이 입이 마르게 칭찬한 주방을 확인하러 왔다.",
      "color": "#7a45c2", "hi": "#c8a8ff", "hair": "#5a3522",
      "spendMult": 1.5, "hat": "none", "pack": false,
      "weight": 1.5, "looks": ["merchant_m", "merchant_f"], "bases": ["noble", "clerk"],
      "clothColors": ["#7a45c2", "#8c2f2f", "#241724", "#d8c4a0"],
      "unlock": { "type": "satisfaction", "guestId": "glutton", "happy": 25 },
      "needs": { "drink": 3, "tag:food": 2, "tag:luxury": 1, "sleep": 1 }
    },
    {
      "id": "astrologer", "name": "점성술사", "icon": "🌙",
      "desc": "별자리로 미궁의 기운을 읽는 점성술사. 마도 학자의 소개장을 품고 밤에 주로 나타난다.",
      "color": "#4a5a9a", "hi": "#a8b8ff", "hair": "#e8e0d0",
      "spendMult": 1.35, "hat": "wizard", "pack": false,
      "weight": 1.5, "looks": ["wanderer_m", "wanderer_f"], "bases": ["wizard_hat", "long_robe"],
      "clothColors": ["#24123d", "#4a5a9a", "#7a45c2", "#2c8a8a"],
      "unlock": { "type": "satisfaction", "guestId": "scholar", "happy": 20 },
      "needs": { "tag:mana": 3, "tag:intel": 1, "sleep": 2, "bath": 1 }
    },
    {
      "id": "relic_hunter", "name": "유적 탐험가", "icon": "🗿",
      "desc": "고대 유적의 보물을 쫓는 탐험가. 지도 제작자에게서 이 길드에 정보가 모인다는 말을 들었다.",
      "color": "#d9a12c", "hi": "#ffe08c", "hair": "#7a4a2e",
      "spendMult": 1.4, "hat": "none", "pack": true,
      "weight": 1.5, "looks": ["adventurer_m", "adventurer_f"], "bases": ["cartographer", "goggles"],
      "clothColors": ["#8a5539", "#d9a12c", "#46503a", "#e07a3a"],
      "unlock": { "type": "satisfaction", "guestId": "cartographer", "happy": 20 },
      "needs": { "quest": 2, "tag:intel": 2, "shop": 2, "train": 1 }
    },
    {
      "id": "necro_apprentice", "name": "사령술 견습생", "icon": "🦴",
      "desc": "수정 미궁의 골렘이 쓰러졌다는 소식에 골렘 조각을 연구하러 온 음침한 견습생. 의외로 깔끔쟁이.",
      "color": "#46503a", "hi": "#a8c890", "hair": "#241724",
      "spendMult": 1.3, "hat": "hood", "pack": false,
      "weight": 1.5, "looks": ["wanderer_m", "wanderer_f"], "bases": ["hood", "witch"],
      "clothColors": ["#241724", "#46503a", "#3b1f66", "#5c6470"],
      "unlock": { "type": "expedition", "expeditionId": "exp_3" },
      "needs": { "tag:mana": 2, "shop": 2, "bath": 2, "sleep": 1 }
    }
  ]
};
