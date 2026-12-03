GAME_DATA.guildmasters = {
  "schemaVersion": 1,
  "types": [
    {
      "id": "mercenary",
      "name": "퇴역 용병",
      "icon": "⚔️",
      "color": "#b8323f",
      "hi": "#ff9b96",
      "hair": "#3a2418",
      "desc": "전장을 떠난 백전노장. 용병들 사이에 이름이 알려져 있어 용병 고용과 토벌에 강합니다.",
      "perks": ["용병 고용비 -25%", "토벌 파티 전투력 +15%", "용병 방문 빈도 +50%", "토벌 보상 +10%", "영웅 고용 성공률 +10%p"],
      "startGold": 0,
      "bonus": { "incomeMult": 1, "hireCostMult": 0.75, "partyPowerMult": 1.15, "mercSpawnMult": 1.5, "expRewardMult": 1.1, "heroHireBonus": 0.1 }
    },
    {
      "id": "trader",
      "name": "무역상",
      "icon": "💰",
      "color": "#d9a12c",
      "hi": "#ffe08c",
      "hair": "#5a3522",
      "desc": "대륙을 누빈 수완 좋은 상인. 길드 시설이 올리는 수입이 크게 늘어납니다.",
      "perks": ["모든 시설 수입 +20%", "시작 자금 +300G"],
      "startGold": 300,
      "bonus": { "incomeMult": 1.2, "hireCostMult": 1, "partyPowerMult": 1, "mercSpawnMult": 1, "expRewardMult": 1, "heroHireBonus": 0 }
    },
    {
      "id": "noble",
      "name": "몰락 귀족",
      "icon": "👑",
      "color": "#6b35a8",
      "hi": "#d5b3ff",
      "hair": "#f2bd41",
      "desc": "가문을 되살리려는 귀족의 후예. 인맥과 교양으로 수입과 용병 운용을 고르게 돕습니다.",
      "perks": ["모든 시설 수입 +10%", "용병 고용비 -12%", "토벌 파티 전투력 +7%", "용병 방문 빈도 +20%", "토벌 보상 +5%", "영웅 고용 성공률 +5%p"],
      "startGold": 150,
      "bonus": { "incomeMult": 1.1, "hireCostMult": 0.88, "partyPowerMult": 1.07, "mercSpawnMult": 1.2, "expRewardMult": 1.05, "heroHireBonus": 0.05 }
    }
  ]
};
