# 토벌·시상식 그림 생성 가이드 (나노바나나용)

토벌 전투 배경 5장, 토벌 지도 5장, 몬스터 15종, 몬스터 기술 이펙트 10종, 분기 평가 시상식 그림을 만들어요.
**그림이 없어도 게임은 돌아가요.** 코드로 그린 도트가 대신 나오고, 그림을 넣는 순서대로 하나씩 바뀌어요.

## 진행 순서

1. 시트마다 아래 프롬프트를 통째로 복사해서 뽑으세요. **시설 시트 01(`sheet_01`) 그림을 참고 이미지로 함께 첨부**하면 지금 게임 그림과 톤이 맞아요.
2. 뽑은 그림을 이 폴더(`art_src/`)에 `battle_B01.png`처럼 시트 번호 이름으로 저장하세요. jpg·webp도 괜찮아요.
3. `powershell -ExecutionPolicy Bypass -File tools\cut_battle_art.ps1` → `tools\embed_battle_art.ps1` 순서로 실행하면 자동으로 잘라 넣어요 (시트 이름: battle_b01·b02 · battle_map01·map02 · battle_mon01~03·battle_mong04 · battle_skill01~03 · award_01). 또는 Claude에게 "battle_B01 넣었어"라고 말하면 **자르기 → 마젠타 배경 지우기 → 도트 크기로 줄이기 → `assets\battle\…` 저장 → `tools\embed_battle_art.ps1` 실행 → 게임에서 확인**까지 해줘요.

직접 넣을 때는 PNG를 아래 이름으로 저장하고 `powershell -ExecutionPolicy Bypass -File tools\embed_battle_art.ps1`을 실행하면 돼요.

| 폴더 | 파일 이름 | 크기 | 비고 |
|---|---|---|---|
| `assets\battle\backgrounds\` | `exp_1.png` ~ `exp_5.png` | 320×180 | 전투 배경 |
| `assets\battle\maps\` | `exp_1.png` ~ `exp_5.png` | 320×200 | 토벌 지도 (아래 입구 → 위 보스) |
| `assets\battle\monsters\` | `slime.png` 등 몬스터 id | 졸개 약 34px · 중간 약 46px · 보스 약 72px 높이 | 투명 배경, **왼쪽을 봄**, 맨 아래 줄이 발 |
| `assets\battle\fx\` | 기술을 쓰는 몬스터 id | 48×48 프레임 × 6장 = 288×48 | 정사각형 프레임을 가로로 이어 붙인 띠 |
| `assets\battle\cutins\` | `eval_bg` · `award_rest` · `award_shop` · `award_combat` · `award_grand` | 배경 320×180, 트로피 64×64 | 분기 평가 시상식 |

## 꼭 지킬 것

- 칸 사이, 그림 테두리, **몬스터·이펙트·트로피 뒤 배경**은 모두 **순수 마젠타(#FF00FF) 단색**. 그래야 자동으로 자르고 투명하게 만들 수 있어요.
- 글자, 숫자, 사람(토벌대)은 넣지 마세요. 이름표와 수치는 게임이 그려요.
- 지도에는 길만 그리고 **표시점(동그라미·깃발)은 그리지 마세요.** 게임이 그 위에 표시점 3개를 찍어요.

---

## 전투 배경 (가로 16:9, 2×2 격자)

전투 화면 왼쪽에는 토벌대, 오른쪽에는 몬스터가 서요. 둘 다 **아래쪽 40%의 평평한 바닥** 위에 서니까 바닥을 넓고 단순하게 그려야 해요.

### 시트 B01 — 슬라임 동굴 · 고블린 소굴 · 수정 미궁 · 지하 검투장
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate side-view battle backgrounds for a fantasy RPG. Each panel is a 16:9 rectangle. The panels are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
In every panel the bottom 40% is a wide, flat, uncluttered ground where small characters will stand; keep the middle of the ground empty. Background details stay in the top 60% and the far left and right edges.
Top-left: a damp green slime cave, mossy rock walls, glowing green puddles, dripping stalactites, soft green light.
Top-right: a goblin den in a swamp, crooked wooden palisade, crude tents, a smoking campfire at the side, muddy ground, dusk sky.
Bottom-left: a crystal labyrinth, walls of large blue and violet crystals, sparkles, cool blue light, smooth stone floor.
Bottom-right: an underground gladiator arena, stone arena walls with iron gates, burning torches, sand floor, dark stands in the background.
Flat side view, simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no characters, no people, no monsters.
```

### 시트 B02 — 잊혀진 서고 · 분기 평가 시상식 무대
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Two separate 16:9 panels stacked vertically (top and bottom), separated by a thick solid pure magenta (#FF00FF) gap, with a solid magenta border around the whole image.
Top panel: a side-view battle background of a forgotten magic library, towering dusty bookshelves, floating candles, faint ghostly blue mist, cracked stone floor. The bottom 40% is a wide, flat, uncluttered floor; keep the middle empty.
Bottom panel: a grand fantasy guild award ceremony stage seen from the front, red velvet curtains on both sides, a golden arch, three-step winners' podium in the center (taller middle step), spotlights from above, confetti and colorful bunting, warm festive light.
Flat front view, simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no numbers on the podium, no characters, no people.
```
- 위 → `backgrounds\exp_5`, 아래 → `cutins\eval_bg`

---

## 토벌 지도 (가로 16:10, 2×2 격자 + 1장)

위에서 내려다본 지역 지도예요. 길은 **아래 가운데 입구 → 왼쪽 가운데 → 오른쪽 위 보스 소굴**로 구불구불 올라가요.
(게임은 아래 가운데(가로 50%·세로 78%), 왼쪽 가운데(27%·47%), 오른쪽 위(66%·17%)에 표시점을 찍어요. 그 세 곳에 작은 빈터가 있으면 좋아요.)

### 시트 B03 — 지도: 슬라임 동굴 · 고블린 소굴 · 수정 미궁 · 지하 검투장
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate top-down fantasy region maps. Each panel is a 16:10 rectangle. The panels are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image.
In every panel one winding dirt path starts at the bottom center, curves up to a small clearing at the left-middle, then continues up to a lair at the top-right. Leave three small empty clearings on the path: bottom center, left-middle, top-right. The lair at the top-right looks the most dangerous.
Top-left: a green slime cave region, mossy rocks, green ponds, a dark cave mouth at the top-right.
Top-right: a goblin swamp region, reeds, murky water, wooden huts, a goblin fort with a crude throne at the top-right.
Bottom-left: a crystal labyrinth region, maze-like crystal walls in blue and violet, a giant crystal chamber at the top-right.
Bottom-right: an underground colosseum region, stone corridors, cages, torches, a round arena at the top-right.
Top-down view, simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no markers, no flags, no pins, no characters.
```

### 시트 B04 — 지도: 잊혀진 서고
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A single top-down fantasy region map on a 16:10 canvas with a thick solid pure magenta (#FF00FF) border.
A forgotten magic library region: rows of tall bookshelves forming corridors, scattered floating books, faint blue ghost mist, a dark sealed reading hall at the top-right.
One winding path starts at the bottom center, curves up to a small clearing at the left-middle, then continues up to the sealed hall at the top-right. Leave three small empty clearings on the path: bottom center, left-middle, top-right.
Top-down view, simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no markers, no flags, no pins, no characters.
```

---

## 몬스터 (2×2 격자, 마젠타 배경)

모두 **왼쪽을 보는 옆모습**, 발이 칸 맨 아래에 닿게. 같은 시트 안에서 보스는 더 크게 그려도 돼요 (게임에서 크기를 맞춰요).

### 시트 M01 — 슬라임 · 슬라임 기사 · 킹 슬라임 · 고블린
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate fantasy monster sprites. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Every monster faces LEFT in side view, stands on the bottom edge of its cell, and fills about 80% of the cell height. Full body, nothing cut off.
Top-left: a small round green slime with a cute face.
Top-right: a green slime wearing a dented knight helmet and holding a small round shield.
Bottom-left: a huge king slime, green and wobbly, wearing a golden crown, menacing grin.
Bottom-right: a small green goblin with big ears, ragged loincloth, holding a rusty dagger.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no shadows on the background, no ground.
```

### 시트 M02 — 고블린 주술사 · 고블린 족장 · 수정 박쥐 · 수정 전갈
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate fantasy monster sprites. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Every monster faces LEFT in side view, stands on the bottom edge of its cell, and fills about 80% of the cell height. Full body, nothing cut off.
Top-left: a goblin shaman with a bone mask and a feather headdress, holding a staff with a small flame at the tip.
Top-right: a big goblin chieftain with a horned helmet, fur cape and a huge spiked club, fierce and muscular.
Bottom-left: a bat made of pale blue crystal with shiny faceted wings, flying low.
Bottom-right: a scorpion with a violet crystal shell and a glowing crystal stinger raised high.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no shadows on the background, no ground.
```

### 시트 M03 — 수정 골렘 · 해골 검투사 · 오크 투사 · 미노타우로스
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate fantasy monster sprites. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Every monster faces LEFT in side view, stands on the bottom edge of its cell, and fills about 80% of the cell height. Full body, nothing cut off.
Top-left: a massive golem built from blue and violet crystal blocks, glowing core in its chest, heavy fists.
Top-right: a skeleton gladiator with a bronze helmet, a round shield and a short sword.
Bottom-left: a muscular green orc brawler with spiked iron knuckles, bandaged arms, war paint.
Bottom-right: a huge minotaur gladiator king with a giant double-headed battle axe, iron shoulder plates, golden nose ring.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no shadows on the background, no ground.
```

### 시트 M04 — 떠도는 마도서 · 망령 사서 · 리치 로드
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A row of three separate fantasy monster sprites side by side. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Every monster faces LEFT in side view, stands or floats near the bottom edge of its cell, and fills about 80% of the cell height. Full body, nothing cut off.
Left: a flying open spellbook with flapping pages, a single glowing eye on the cover, faint purple sparks.
Middle: a translucent pale blue ghost librarian with round spectacles, a long robe fading into mist, holding a heavy forbidden book.
Right: a lich lord in dark purple royal robes, skull face with glowing green eyes, tall crown, holding a staff topped with a green orb.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no shadows on the background, no ground.
```

---

## 몬스터 기술 이펙트 (가로 6프레임 띠, 마젠타 배경)

한 줄 = 한 기술. 왼쪽 프레임부터 순서대로 재생돼요 (시작 → 가장 큰 순간 → 사라짐).
기술 이펙트는 몬스터 쪽이 아니라 **맞는 토벌대 위**에 떠요.

### 시트 F01 — 방패 돌진 · 대지 강타 · 화염 주문 · 몽둥이 내려찍기
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a shield bash impact, a green-tinted shockwave star with small debris.
Row 2: a ground slam, green slime splashing up from the ground in a wide ring.
Row 3: a fire spell, a small fireball bursting into orange and yellow flames.
Row 4: a heavy club smash, a big brown dust burst with cracks and flying pebbles.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 F02 — 수정 독침 · 수정 파편 폭발 · 가시 주먹 · 대도끼 회전베기
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a poison sting, a violet crystal needle stabbing in, then green poison bubbles.
Row 2: a crystal shard explosion, blue and violet crystal shards bursting outward in all directions.
Row 3: a spiked fist punch, a white impact star with red spikes and speed lines.
Row 4: a giant axe spin slash, a full circular silver slash arc with sparks.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 F03 — 금서 낭독 · 죽음의 파동
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of two separate visual-effect animations, one per row, two rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a cursed reading spell, glowing purple runes and floating torn pages swirling into a burst.
Row 2: a death wave, a dark green and black skull-shaped energy blast expanding into a ring.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

| 줄 | 파일 이름 (`assets\battle\fx\`) |
|---|---|
| F01 1~4 | `slime_knight` · `king_slime` · `goblin_shaman` · `goblin_chief` |
| F02 1~4 | `crystal_scorpion` · `crystal_golem` · `orc_brawler` · `minotaur` |
| F03 1~2 | `ghost_librarian` · `lich_lord` |

---

## 분기 평가 시상식 트로피 (2×2 격자, 마젠타 배경)

분기(90일)마다 길드 평가를 하면 시상식 컷인이 나와요. 무대 배경은 시트 B02 아래 그림이에요.

### 시트 C01 — 휴식상 · 쇼핑상 · 전투상 · 종합 대상
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate fantasy award trophies. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Each trophy is centered, front view, fills about 85% of the cell, sitting on a small wooden base.
Top-left: a golden trophy topped with a fluffy pillow and a little moon, soft blue ribbon.
Top-right: a golden trophy topped with a shopping bag full of goods and a coin, pink ribbon.
Bottom-left: a golden trophy topped with two crossed swords over a shield, red ribbon.
Bottom-right: the grand prize, a tall ornate golden cup with a gem and laurel wreath, purple ribbon, sparkles.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no numbers.
```
- 순서대로 `cutins\award_rest` · `award_shop` · `award_combat` · `award_grand`
