GAME_DATA.quests = {
  "schemaVersion": 1,
  "note": "📜 길드 의뢰 — 위에서부터 순서대로, 조건(rank 등급 이상 · after 앞 의뢰 완료)을 채운 것 중 maxActive 개가 의뢰판에 올라옴. goal.type: facilities(tag) · build(id) · stat(stat: rest/shop/combat) · statAll · happy · guestHappy(guestId) · guestTypes · rank · expedition(id) · combos · floors · reach · mercs · heroes · level(level, value=개수) · totalGold · charm · recipes. reward: gold · fame · tickets(초대장) · recipes(콤보 레시피 장수). 시설 unlock { type: quest, questId } 로 의뢰 보상 해금 가능",
  "maxActive": 3,
  "guildStats": { "levelBonus": 0.25, "note": "길드 스탯 = 시설 guildStats × (1 + levelBonus × (레벨-1)) 의 합. 휴식🛏️ · 쇼핑🛍️ · 전투⚔️" },
  "quests": [
    { "id": "q_first_steps", "rank": "F", "icon": "🏗️", "title": "길드의 첫걸음", "desc": "레온: 텅 빈 길드로는 손님이 안 와요. 우선 시설 몇 개부터 지어 봐요!", "goal": { "type": "facilities", "value": 4 }, "reward": { "gold": 300 } },
    { "id": "q_stairs", "rank": "F", "icon": "🪜", "title": "위아래를 잇는 계단", "desc": "손님이 다른 층으로 가려면 계단이 필요해요. 층을 계단으로 이어 보세요.", "goal": { "type": "reach", "value": 2 }, "reward": { "gold": 300 } },
    { "id": "q_rest_12", "rank": "F", "icon": "🛏️", "title": "쉬어 가는 길드", "desc": "미궁에서 돌아온 모험가에게는 쉴 곳이 필요해요. 여관·목욕탕·주점 같은 휴식 시설을 늘려요.", "goal": { "type": "stat", "stat": "rest", "value": 20 }, "reward": { "gold": 400, "fame": 10 } },
    { "id": "q_shop_12", "rank": "F", "icon": "🛍️", "title": "장 보러 오는 길드", "desc": "상점이 있어야 모험가들이 지갑을 열죠. 쇼핑 시설을 늘려 봐요.", "goal": { "type": "stat", "stat": "shop", "value": 15 }, "reward": { "gold": 400, "fame": 10 } },
    { "id": "q_happy_10", "rank": "F", "icon": "😊", "title": "첫 단골손님", "desc": "만족도 100을 채운 손님이 '최고의 길드'라고 소문을 내 줄 거예요.", "goal": { "type": "happy", "value": 10 }, "reward": { "tickets": 1 } },
    { "id": "q_merc_1", "rank": "F", "icon": "🗡️", "title": "우리 길드 소속 용병", "desc": "용병 관리에서 첫 소속 용병을 고용해 보세요. 토벌에 꼭 필요해요.", "goal": { "type": "mercs", "value": 1 }, "reward": { "gold": 500 } },
    { "id": "q_exp1", "rank": "F", "icon": "⚔️", "title": "첫 토벌 의뢰", "desc": "협회가 첫 토벌을 맡겼어요. 용병을 보내 「슬라임 동굴」 끝의 킹 슬라임까지 토벌해 보세요.", "goal": { "type": "expedition", "id": "exp_1" }, "reward": { "fame": 20, "recipes": 1 } },

    { "id": "q_combat_15", "rank": "E", "icon": "⚔️", "title": "강한 길드의 조건", "desc": "훈련장과 장비 상점으로 길드의 전투력을 키워요.", "goal": { "type": "stat", "stat": "combat", "value": 40 }, "reward": { "gold": 800 } },
    { "id": "q_fac_12", "rank": "E", "icon": "🏘️", "title": "북적이는 길드", "desc": "시설 30개! 이제 제법 길드다운 모습이에요.", "goal": { "type": "facilities", "value": 30 }, "reward": { "gold": 1000 } },
    { "id": "q_combo_2", "rank": "E", "icon": "🔗", "title": "궁합 좋은 이웃", "desc": "어울리는 시설을 나란히 지으면 콤보가 생겨요. 콤보 4개를 찾아보세요.", "goal": { "type": "combos", "value": 4 }, "reward": { "recipes": 1, "gold": 500 } },
    { "id": "q_happy_100", "rank": "E", "icon": "😊", "title": "소문난 길드", "desc": "만족 손님 100명. 미궁 마을에 길드 소문이 퍼지기 시작해요.", "goal": { "type": "happy", "value": 100 }, "reward": { "gold": 1200, "tickets": 1 } },
    { "id": "q_floors_4", "rank": "E", "icon": "⛏️", "title": "더 넓게, 더 깊게", "desc": "증축이나 굴착으로 길드를 5개 층까지 넓혀요.", "goal": { "type": "floors", "value": 5 }, "reward": { "gold": 1000 } },
    { "id": "q_exp2", "rank": "E", "icon": "⚔️", "title": "두 번째 토벌", "desc": "「고블린 소굴」의 고블린 족장을 토벌해 달라는 의뢰가 들어왔어요.", "goal": { "type": "expedition", "id": "exp_2" }, "reward": { "fame": 30, "gold": 800 } },

    { "id": "q_statall_30", "rank": "D", "icon": "⚖️", "title": "균형 잡힌 길드", "desc": "휴식·쇼핑·전투 세 가지 모두 90 이상! 어느 손님이 와도 만족할 수 있게.", "goal": { "type": "statAll", "value": 90 }, "reward": { "gold": 2000, "recipes": 1 } },
    { "id": "q_lv3_6", "rank": "D", "icon": "⬆️", "title": "최고급 시설", "desc": "시설을 Lv.3까지 키우면 수익과 길드 스탯이 크게 올라요.", "goal": { "type": "level", "level": 3, "value": 6 }, "reward": { "gold": 2000 } },
    { "id": "q_exp3", "rank": "D", "icon": "⚔️", "title": "골렘 토벌", "desc": "수정 미궁의 골렘을 쓰러뜨리는 토벌. 장비를 갖춘 용병을 보내세요.", "goal": { "type": "expedition", "id": "exp_3" }, "reward": { "fame": 40, "gold": 1500 } },
    { "id": "q_guests_10", "rank": "D", "icon": "📖", "title": "다양한 손님들", "desc": "찾아오는 손님이 14종이 되면 길드가 더 활기차져요.", "goal": { "type": "guestTypes", "value": 14 }, "reward": { "tickets": 2 } },
    { "id": "q_mercs_3", "rank": "D", "icon": "🗡️", "title": "든든한 용병단", "desc": "소속 용병 4명. 토벌 파티를 넉넉히 꾸릴 수 있어요.", "goal": { "type": "mercs", "value": 4 }, "reward": { "gold": 2500 } },
    { "id": "q_recipes_2", "rank": "D", "icon": "📜", "title": "레시피 수집가", "desc": "떠돌이 상인이나 만족한 손님에게서 콤보 레시피 12장을 모아 보세요.", "goal": { "type": "recipes", "value": 12 }, "reward": { "gold": 2000 } },

    { "id": "q_rest_60", "rank": "C", "icon": "🛏️", "title": "모험가의 안식처", "desc": "휴식 250. 미궁 마을 최고의 쉼터를 만들어요.", "goal": { "type": "stat", "stat": "rest", "value": 250 }, "reward": { "gold": 4000, "fame": 30 } },
    { "id": "q_shop_60", "rank": "C", "icon": "🛍️", "title": "미궁 마을 상점가", "desc": "쇼핑 180. 장비와 전리품이 오가는 상점가로!", "goal": { "type": "stat", "stat": "shop", "value": 180 }, "reward": { "gold": 4000, "fame": 30 } },
    { "id": "q_combat_60", "rank": "C", "icon": "⚔️", "title": "강자들의 훈련소", "desc": "전투 110. 이름난 모험가들이 수련하러 찾아와요.", "goal": { "type": "stat", "stat": "combat", "value": 110 }, "reward": { "gold": 4000, "fame": 30 } },
    { "id": "q_combo_8", "rank": "C", "icon": "🔗", "title": "콤보 장인", "desc": "콤보 12개를 발견해 보세요. 레시피가 있으면 조합을 미리 볼 수 있어요.", "goal": { "type": "combos", "value": 12 }, "reward": { "recipes": 2, "gold": 2000 } },
    { "id": "q_hero_2", "rank": "C", "icon": "🌟", "title": "영웅이 찾아오는 길드", "desc": "만족한 손님이 소개해 준 영웅 2명을 길드에 합류시켜요.", "goal": { "type": "heroes", "value": 2 }, "reward": { "fame": 60, "tickets": 2 } },
    { "id": "q_exp4", "rank": "C", "icon": "⚔️", "title": "검투왕 토벌", "desc": "지하 검투왕 미노타우로스를 쓰러뜨려요. 길드의 이름을 걸고!", "goal": { "type": "expedition", "id": "exp_4" }, "reward": { "fame": 50, "gold": 5000 } },

    { "id": "q_world_tree", "rank": "B", "icon": "🌳", "title": "세계수의 씨앗", "desc": "엘프 정찰병이 미궁에서 세계수의 묘목을 찾았대요. 🌿자연 시설을 3개 지어 묘목이 뿌리내릴 곳을 마련하면, 특수 시설 「세계수 대정원」을 맡겨 준대요.", "goal": { "type": "facilities", "tag": "nature", "value": 3 }, "reward": { "fame": 50 } },
    { "id": "q_statall_100", "rank": "B", "icon": "⚖️", "title": "완벽한 길드", "desc": "휴식·쇼핑·전투 모두 120! 협회 평가관도 감탄할 거예요.", "goal": { "type": "statAll", "value": 120 }, "reward": { "gold": 10000, "recipes": 2 } },
    { "id": "q_happy_2200", "rank": "B", "icon": "😊", "title": "왕국 제일의 단골", "desc": "만족 손님 2200명. 왕국 어디서나 길드 이름이 들려요.", "goal": { "type": "happy", "value": 2200 }, "reward": { "tickets": 3, "fame": 60 } },

    { "id": "q_grand_auction", "rank": "A", "icon": "🏛️", "title": "전설의 경매장", "desc": "상인 길드가 대경매장을 열 곳을 찾고 있어요. 길드 쇼핑 300을 채우면 특수 시설 「모험가 대경매장」을 맡겨 준대요.", "goal": { "type": "stat", "stat": "shop", "value": 300 }, "reward": { "fame": 80 } },
    { "id": "q_lv3_20", "rank": "A", "icon": "⬆️", "title": "명품 길드", "desc": "Lv.3 시설 20개. 어디를 둘러봐도 최고급이에요.", "goal": { "type": "level", "level": 3, "value": 20 }, "reward": { "gold": 12000 } },
    { "id": "q_exp5", "rank": "A", "icon": "🐉", "title": "미궁의 주인", "desc": "잊혀진 서고의 리치 로드 토벌. 이 의뢰를 마치면 S등급이 눈앞이에요.", "goal": { "type": "expedition", "id": "exp_5" }, "reward": { "fame": 100, "gold": 15000 } },
    { "id": "q_heroes_8", "rank": "A", "icon": "🌟", "title": "영웅들의 길드", "desc": "영웅 8명이 길드에 합류하면 전설이 시작돼요.", "goal": { "type": "heroes", "value": 8 }, "reward": { "gold": 15000, "tickets": 3 } }
  ]
};
