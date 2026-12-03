GAME_DATA.charbase = {
  "schemaVersion": 2,
  "scale": 2,
  "outline": 2,
  "crown": true,
  "keys":  "hHdsSebtTwpPkKmMgonNcCx",
  "pal":   ["817575", "635757", "3b2f2f", "ebaf82", "ffc396", "191919", "ffb6c1", "ac3a3a", "8e1c1c", "ffffff", "2980b9", "1f6390", "6b4226", "4a2c1a", "dfe3ea", "8a91a2", "e0b040", "2c1a14", "b07a3e", "6b4a2a", "7fe6f5", "2a8ab0", "e8e0d0"],
  "roles": ["hair",   "hair",   "hair",   "skin",   "skin",   "eye",    "blush",  "top",    "top",    "white",  "bottom", "bottom", "leather","leather","metal",  "metal",  "gold",   "shoe",   "wood",   "wood",   "gem",    "gem",    "string"],
  "weaponsNote": "무기: 용병·영웅이 듭니다. at = 몸 도트(16×16) 위에 무기 그림의 왼쪽 위가 놓일 칸 [x, y] · 앞손은 (11, 13)",
  "weapons": {
    "sword":  { "at": [12, 5],  "rows": [".m.", ".mM", ".mM", ".mM", ".mM", ".mM", ".mM", "ggg", "kk.", ".g."] },
    "axe":    { "at": [12, 6],  "rows": [".N..", ".Nm.", "MNmm", ".NmM", ".NM.", ".N..", ".N..", "kN..", ".N.."] },
    "bow":    { "at": [12, 7],  "rows": ["n..", "xn.", "x.n", "x.n", "x.N", "x.n", "x.n", "xn.", "n.."] },
    "staff":  { "at": [11, 2],  "rows": [".c.", "CcC", ".g.", ".n.", ".N.", ".N.", ".N.", ".N.", ".N.", ".N.", ".N.", ".N.", ".N.", ".N."] },
    "mace":   { "at": [12, 6],  "rows": [".M.", "MmM", ".M.", ".g.", ".N.", ".N.", ".N.", "kN.", ".N."] },
    "dagger": { "at": [11, 9],  "rows": [".m.", ".m.", ".m.", "ggg", ".k.", ".g."] },
    "fist":   { "at": [4, 13],  "rows": ["KK.....K"] },
    "scroll": { "at": [12, 9],  "rows": ["g", "x", "x", "x", "g"] }
  },
  "bottoms": ["#3a4a6a", "#5c4636", "#46503a", "#4a3a52", "#6b5a48", "#2f5f8a"],
  "bases": [
    {
      "id": "girl01", "note": "원본 (직접 찍은 도트)", "cx": 7.5, "use": ["guest", "ranger", "cleric"],
      "rows": [
        "................",
        ".....HHHHHd.....",
        "....HHHHHddd....",
        "...hhhHHHdddd...",
        "..hhhhhHhdsddd..",
        "..HHHHHdddsSdd..",
        "..HHHHdddsSSdd..",
        ".HHHHddesSeSdd..",
        ".HHHddbeSSebdd..",
        ".HHddSbbSSbbd...",
        ".HddddttwwTd....",
        ".....ttTTTT.....",
        "....ttTTTTTT....",
        "....SSTTTTTS....",
        ".....pppppp.....",
        ".....p...p......"
      ]
    },
    {
      "id": "short_tunic", "note": "짧은 머리 + 허리띠 튜닉", "cx": 7.5, "use": ["guest", "warrior", "fighter"],
      "rows": [
        "................",
        "......HHHHd.....",
        ".....hhHHHdd....",
        "....hhhHHHddd...",
        "....hhHHHddddd..",
        "....HHsSSSSSd...",
        "....HHsSSSSSd...",
        "....HHsesSeS....",
        ".....HbeSSeb....",
        ".....SbbSSbb....",
        "......ttwwT.....",
        ".....ttTTTT.....",
        "....ttTTTTTT....",
        "....SSkkgkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "long_robe", "note": "긴 생머리 + 금테 로브", "cx": 7.5, "use": ["guest", "mage", "cleric"],
      "rows": [
        "................",
        ".....HHHHHd.....",
        "....hHHHHHdd....",
        "...hhHHHHHddd...",
        "..hhhHHHHHdddd..",
        "..HHHHsSSSSSdd..",
        "..HHHHsSSSSSdd..",
        ".HHHHHsesSeSdd..",
        ".HHHHHbeSSebdd..",
        ".HHHHSbbSSbbd...",
        ".HddddttwwTd....",
        ".....ttTTTT.....",
        "....ttTTTTTT....",
        "....SStTTTTS....",
        "....tTTTTTTT....",
        "....gggggggg...."
      ]
    },
    {
      "id": "bun_apron", "note": "올림머리 + 앞치마 원피스", "cx": 7.5, "use": ["guest"],
      "rows": [
        "....hHd.........",
        "....HdHHHHd.....",
        ".....hHHHHdd....",
        "....hhHHHHddd...",
        "....hhhHHddddd..",
        "....HHsSSSSSd...",
        "....HdsSSSSSd...",
        ".....dsesSeS....",
        "......beSSeb....",
        ".....SbbSSbb....",
        "......ttwwT.....",
        ".....tTwwwT.....",
        "....ttTwwwTT....",
        "....SSTwwwTS....",
        ".....TwwwwT.....",
        ".....o...o......"
      ]
    },
    {
      "id": "spiky_leather", "note": "뻗친 머리 + 가죽 갑옷", "cx": 7.5, "use": ["warrior", "fighter", "ranger"],
      "rows": [
        "......h.h.......",
        ".....hHhHHd.....",
        "....hHHHHHdd....",
        "...hHHHHHHddd...",
        "...hhHHHHHHddd..",
        "...dHHsSSSSSd...",
        "....HHsSSSSSd...",
        "....HdsesSeS....",
        ".....dbeSSeb....",
        ".....SbbSSbb....",
        "......kkkkk.....",
        ".....mkKkkm.....",
        "....kktTTtkk....",
        "....SSkgkkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "hood", "note": "두건 + 망토", "cx": 7.5, "use": ["guest", "ranger"],
      "rows": [
        "................",
        ".....tttTTT.....",
        "....ttTTTTTT....",
        "...ttTTTTTTTT...",
        "...tTTHHHHHdTT..",
        "...tTHsSSSSSdT..",
        "...tTHsSSSSSTT..",
        "...tTTsesSeST...",
        "...tTTbeSSebT...",
        "...tTSbbSSbb....",
        "...tTTttwwT.....",
        "...tTtTTTTT.....",
        "...tTtTTTTTT....",
        "....SSkkgkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "wizard_hat", "note": "고깔모자 + 로브", "cx": 7.5, "use": ["mage"],
      "rows": [
        "...tT...........",
        "....tTT.........",
        ".....tTTT.......",
        "....ttgggTT.....",
        "..tttTTTTTTTTT..",
        "....HHsSSSSSd...",
        "...HHHsSSSSSd...",
        "..HHHHsesSeSd...",
        "..HHHHbeSSebd...",
        "..HHHSbbSSbb....",
        "...HHHttwwT.....",
        ".....ttTTTT.....",
        "....ttTTTTTT....",
        "....SStTgTTS....",
        "....tTTTTTTT....",
        "....gggggggg...."
      ]
    },
    {
      "id": "elder_beard", "note": "민머리 + 수염", "cx": 7.5, "use": ["guest", "fighter", "cleric"],
      "rows": [
        "................",
        "......sSSS......",
        ".....sSSSSS.....",
        "....sSSSSSSS....",
        "....HsSSSSSS....",
        "....HHsSSSSS....",
        "....HHsddSdd....",
        "....HHsesSeS....",
        ".....HbHHHHb....",
        ".....HHHHHHH....",
        "......HHHHH.....",
        ".....tHHHHT.....",
        "....ttTHHTTT....",
        "....SSkkgkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "elf", "note": "뾰족 귀 엘프 + 띠 두른 튜닉", "cx": 7.5, "use": ["guest", "ranger", "mage"],
      "rows": [
        "................",
        ".....HHHHHd.....",
        "....hHHHHHdd....",
        "...hhHHHHHddd...",
        "..hhhHHHHHdddd..",
        "..sHHHsSSSSSdd..",
        "..HsSHsSSSSSdd..",
        ".HHHHHsesSeSdd..",
        ".HHHHHbeSSebdd..",
        ".HHHHSbbSSbbd...",
        ".HddddttwwTd....",
        ".....tkTTTT.....",
        "....ttTkTTTT....",
        "....SSTTkTTS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "cat_ears", "note": "고양이 귀 수인 + 꼬리", "cx": 7.5, "use": ["guest", "fighter", "ranger"],
      "rows": [
        ".....hH..Hd.....",
        ".....HbHHdbd....",
        ".....hhHHHdd....",
        "....hhhHHHddd...",
        "....hhHHHddddd..",
        "....HHsSSSSSd...",
        "....HHsSSSSSd...",
        "....HHsesSeS....",
        ".....HbeSSeb....",
        ".....SbbSSbb....",
        "......ttwwT.....",
        "..H..tTTTTT.....",
        "...HttTTTTTT....",
        "....SSkkgkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "twin_tails", "note": "양갈래 머리 + 원피스", "cx": 7.5, "use": ["guest", "mage", "cleric"],
      "rows": [
        "................",
        ".....HHHHHd.....",
        "...ghHHHHHddg...",
        "..hHhhHHHHddHd..",
        "..hH.hHHHdddHd..",
        "..hH.HsSSSSSHd..",
        "..hH.HsSSSSSHd..",
        "..hH..sesSeSHd..",
        "..hH..beSSebHd..",
        "..hH.SbbSSbbHd..",
        "..hH..ttwwT.Hd..",
        "...H.ttTTTT..d..",
        "....ttTTTTTT....",
        "....SStTTTTS....",
        "....tTTTTTTT....",
        ".....o...o......"
      ]
    },
    {
      "id": "bandana", "note": "두건 띠 + 가죽 조끼", "cx": 7.5, "use": ["guest", "ranger", "fighter", "warrior"],
      "rows": [
        "................",
        "......HHHHd.....",
        ".....hhHHHdd....",
        "....hhhHHHddd...",
        "..tTtttTTTTTT...",
        "...T.HsSSSSSd...",
        "....HHsSSSSSd...",
        "....HHsesSeS....",
        ".....HbeSSeb....",
        ".....SbbSSbb....",
        "......kwwwk.....",
        ".....kKwwKk.....",
        "....wwKwwKww....",
        "....SSkkgkkS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "clerk", "note": "튜토리얼 서기 레온 (협회 제복) — 손님·용병에겐 안 쓰임", "cx": 7.5, "use": [],
      "rows": [
        "................",
        "......HHHHd.....",
        ".....hhHHHdd....",
        "....hhhHHHddd...",
        "....hhHHHddddd..",
        "....HHsSSSSSd...",
        "....HHsSSSSSd...",
        "....HHsesSeS....",
        ".....HbeSSeb....",
        ".....SbbSSbb....",
        "......twwwt.....",
        ".....tTgTTT.....",
        "....ttTgTTTT....",
        "....SSTgTTTS....",
        ".....pppppp.....",
        ".....o...o......"
      ]
    },
    {
      "id": "knight", "note": "투구 + 판금 갑옷", "cx": 7.5, "use": ["warrior"],
      "rows": [
        "................",
        "......mmmm......",
        ".....mmmmMM.....",
        "....mmmmmMMM....",
        "....mmMMMMMM....",
        "....mmsSSSSSM...",
        "....mmsSSSSSM...",
        "....mMsesSeS....",
        ".....MbeSSeb....",
        ".....SbbSSbb....",
        "......mmmMM.....",
        ".....mMtTMM.....",
        "....mmMtTTMM....",
        "....MMtTTTMM....",
        ".....MMMMMM.....",
        ".....M...M......"
      ]
    }
  ]
};
