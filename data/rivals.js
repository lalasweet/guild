GAME_DATA.rivals = {
  "schemaVersion": 3,
  "note": "라이벌 길드 9곳 — 🌱초보 3 · ⚖️중수 4 · 👑고수 2. 기준선(ref) = '보통으로 운영한 길드'가 day 일째에 갖는 값 (a × day^b, 밸런스 시뮬레이션으로 맞춤). 각 길드 값 = 기준선 × 배율, 배율은 start(개업 초)에서 end(먼 훗날)로 tau 일에 걸쳐 바뀜 (고수는 처음에 훨씬 앞서다가 점점 따라잡힘). bias = 시상식 부문별 강약 (1 = 기준선). 매일 ±jitter 흔들림",
  "jitter": 0.03,
  "ref": {
    "score":  { "a": 54, "b": 1.236 },
    "rest":   { "a": 3.4, "b": 0.6 },
    "shop":   { "a": 2.2, "b": 0.7 },
    "combat": { "a": 1.2, "b": 0.7 },
    "fun":    { "a": 0.54, "b": 0.85 }
  },
  "tiers": { "novice": "🌱 초보", "mid": "⚖️ 중수", "expert": "👑 고수" },
  "rivals": [
    { "name": "은빛 늑대 기사단", "tier": "expert", "start": 2.1, "end": 0.85, "tau": 420, "bias": { "rest": 0.95, "shop": 1.0, "combat": 1.25, "fun": 0.9 } },
    { "name": "황금 저울 상회",   "tier": "expert", "start": 2.0, "end": 0.85, "tau": 400, "bias": { "rest": 1.05, "shop": 1.3, "combat": 0.85, "fun": 1.1 } },
    { "name": "황혼의 검",       "tier": "mid",    "start": 1.3, "end": 0.92, "tau": 300, "bias": { "rest": 0.9, "shop": 0.95, "combat": 1.2, "fun": 1.0 } },
    { "name": "붉은 비룡 상회",   "tier": "mid",    "start": 1.25, "end": 0.9, "tau": 300, "bias": { "rest": 1.0, "shop": 1.2, "combat": 0.9, "fun": 1.05 } },
    { "name": "별빛 마도회",     "tier": "mid",    "start": 1.15, "end": 0.88, "tau": 260, "bias": { "rest": 1.15, "shop": 1.0, "combat": 1.0, "fun": 0.9 } },
    { "name": "떠돌이 곰 여관",   "tier": "mid",    "start": 1.1, "end": 0.85, "tau": 260, "bias": { "rest": 1.2, "shop": 0.9, "combat": 0.85, "fun": 1.15 } },
    { "name": "초록 덩굴 조합",   "tier": "novice", "start": 0.8, "end": 0.6,  "tau": 200, "bias": { "rest": 1.1, "shop": 1.0, "combat": 0.9, "fun": 1.0 } },
    { "name": "회색 쥐 도적단",   "tier": "novice", "start": 0.7, "end": 0.55, "tau": 200, "bias": { "rest": 0.85, "shop": 1.0, "combat": 1.15, "fun": 1.1 } },
    { "name": "신참 개척단",     "tier": "novice", "start": 0.6, "end": 0.5,  "tau": 200, "bias": { "rest": 1.0, "shop": 1.0, "combat": 1.0, "fun": 1.0 } }
  ]
};
