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

---

## 🌟 영웅 고유 스킬 이펙트 (가로 6프레임 띠, 마젠타 배경)

영웅 15명이 각자 스킬 하나씩 가져요. 이펙트는 **맞는 적 위**(공격 스킬) 또는 **아군 위**(회복·버프 스킬)에 떠요. 그림이 없으면 코드 이펙트가 나와요.
뽑은 시트는 `hero_skill01.png` ~ `hero_skill04.png` 로 저장 → `tools\cut_battle_art.ps1` → `tools\embed_battle_art.ps1`.

### 시트 H01 — 성광의 방패 · 피의 광란 · 불굴의 요새 · 그림자 화살비
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a holy shield blessing, a golden translucent heater shield of light forming with radiant rays and a soft dome, then sparkling away.
Row 2: a blood frenzy axe strike, a huge crimson X-shaped slash with dark red splatter streaks and a red flash.
Row 3: an iron fortress stance, a heavy silver stone wall barrier rising from the ground with metal rivets and a steel-blue glow ring.
Row 4: a rain of shadow arrows, several dark green-black arrows with glowing green trails falling diagonally and stabbing in with small puffs.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 H02 — 순풍 · 사냥꾼의 일격 · 별빛 운석 · 업화 폭발
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a tailwind buff, swirling mint-green wind ribbons spiraling upward with a few green leaves.
Row 2: a hunter's finishing shot, a single heavy brown arrow piercing in with a wolf-fang shaped white impact flash and claw marks.
Row 3: a starlight meteor, a violet and white star falling from the top and exploding into a purple starburst with tiny stars.
Row 4: an inferno explosion, a pillar of orange and yellow fire erupting from the ground into a big flame burst with embers.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 H03 — 절대 영도 · 성녀의 기도 · 부활의 기적 · 꽃잎 축복
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: an absolute zero freeze, pale blue ice crystals growing into a jagged ice block with frost snowflakes, then shattering.
Row 2: a saint's prayer heal, soft cream-yellow light falling from above with white feathers and small green plus signs rising.
Row 3: a miracle of resurrection, a golden pillar of light descending with angel wings of light opening and a bright halo.
Row 4: a petal blessing, pink cherry blossom petals swirling in a ring and bursting outward with small hearts of light.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 H04 — 패왕 연권 · 선풍각 · 강철 진각
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of three separate visual-effect animations, one per row, three rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a flurry of fist strikes, many yellow fist-shaped impact bursts overlapping rapidly with speed lines and a final big golden star.
Row 2: a whirlwind kick, a pink and white crescent-shaped spinning kick arc forming a full tornado ring.
Row 3: an iron stomp, a steel-blue ground shockwave with cracked earth, rocks flying up and small dizzy stars.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

| 줄 | 파일 이름 (`assets\battle\fx\`) |
|---|---|
| H01 1~4 | `sk_artus` · `sk_garm` · `sk_brann` · `sk_selene` |
| H02 1~4 | `sk_finn` · `sk_orka` · `sk_lyra` · `sk_ignis` |
| H03 1~4 | `sk_freya` · `sk_amelia` · `sk_theodor` · `sk_mika` |
| H04 1~3 | `sk_bark` · `sk_ling` · `sk_dorgan` |

## 🌟 영웅 스킬 아이콘 (4×4 격자, 마젠타 배경)

영웅 카드·용병단 상세에 스킬 이름 옆에 나와요 (32×32). 시트는 `hero_icon01.png` 로 저장 (마지막 16번째 칸은 비워 둠).

### 시트 I01 — 영웅 스킬 아이콘 15개
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 4x4 grid of fifteen separate square skill icons for a fantasy RPG, the last (bottom-right) cell left empty. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Each icon is a single bold symbol centered in the cell, filling about 80% of it, on a small rounded square badge with a dark outline, readable at very small size.
Row 1: (1) a golden glowing shield on a blue badge, (2) a bloody red double-bladed axe on a dark red badge, (3) a grey stone castle tower with a shield on a steel badge, (4) three dark arrows with green trails on a dark green badge.
Row 2: (5) a swirl of green wind with a leaf on a mint badge, (6) a wolf head with a single arrow on a brown badge, (7) a falling purple star meteor on a violet badge, (8) a roaring orange fire burst on a red-orange badge.
Row 3: (9) a pale blue snowflake ice crystal on an icy badge, (10) a white dove with a halo on a cream badge, (11) golden angel wings around a glowing light pillar on a gold badge, (12) pink cherry blossom petals on a pink badge.
Row 4: (13) a clenched golden fist with impact lines on a dark badge, (14) a pink spinning tornado kick swirl on a rose badge, (15) a steel blue armored gauntlet slamming the ground with cracks on a navy badge, (16) empty magenta.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no numbers.
```

| 칸 | 파일 이름 (`assets\battle\skillicons\`) |
|---|---|
| 1~4 | `sk_artus` · `sk_garm` · `sk_brann` · `sk_selene` |
| 5~8 | `sk_finn` · `sk_orka` · `sk_lyra` · `sk_ignis` |
| 9~12 | `sk_freya` · `sk_amelia` · `sk_theodor` · `sk_mika` |
| 13~15 | `sk_bark` · `sk_ling` · `sk_dorgan` |
---

## 🗡️ 용병·영웅 일반 공격 · 성직자 치유 · 투사체 (가로 6프레임 띠, 마젠타 배경)

토벌대(왼쪽)가 오른쪽 적을 때리는 이펙트예요. **맞는 적 위**에 뜨고, 치유는 **회복받는 아군 위**에 떠요. 투사체는 날아가는 동안 6프레임을 반복해요.
영웅도 직업·무기에 맞는 일반 공격을 써요 (광전사 가름 = 도끼, 나머지 전사 = 검). 그림이 없으면 지금처럼 코드 이펙트가 나와요.
뽑은 시트는 `unit_attack01.png` ~ `unit_attack03.png` 로 저장 → `tools\cut_battle_art.ps1` → `tools\embed_battle_art.ps1`.

### 시트 U01 — 검 베기 · 도끼 내려찍기 · 화살 명중 · 마법 폭발
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point. All attacks come from the left side and hit toward the right.
Row 1: a sword slash, a bright white-blue crescent arc sweeping diagonally from upper left to lower right with a small spark at the end.
Row 2: a heavy axe chop, a thick orange arc slamming downward with a burst of wood-chip-like debris and a short shockwave line.
Row 3: an arrow hit, a white impact star with a cross-shaped sparkle and a few small feathers flying off to the right.
Row 4: a magic missile explosion, a violet orb bursting into a ring of purple and white sparkles.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 U02 — 철퇴 강타 · 주먹 · 격투가 마무리 강타 · 성직자 치유
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of four separate visual-effect animations, one per row, four rows. Each row is 6 square frames in a line, left to right, showing the effect start, grow to its biggest moment, then fade out. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point.
Row 1: a holy mace smash, a golden-yellow impact star with radiating short lines and a faint cross-shaped glint.
Row 2: a quick punch, a small white impact burst with two curved speed lines from the left.
Row 3: a finishing power punch, a large golden fist-shaped shockwave bursting into a big star with a red outer ring and flying sparks.
Row 4: a cleric healing spell, soft green light rising from the ground with small white plus-shaped sparkles floating upward and a gentle glowing ring.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

### 시트 U03 — 날아가는 화살 · 날아가는 마법구 (오른쪽으로 날아감)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of two separate looping projectile animations, one per row, two rows. Each row is 6 square frames in a line, left to right. The whole background, all gaps and the border are solid pure magenta (#FF00FF). Every frame is centered on the same point. Both projectiles fly toward the right.
Row 1: a flying wooden arrow pointing right with a steel tip and white fletching, with a short white motion streak behind it that flickers between frames.
Row 2: a flying violet magic orb with a white core and a small swirling purple tail behind it on the left, the tail spinning between frames.
Simple bold shapes, thick dark outlines, flat bright colors, retro pixel-art game effect, no text, no characters.
```

| 줄 | 파일 이름 (`assets\battle\fx\`) |
|---|---|
| U01 1~4 | `atk_sword` · `atk_axe` · `atk_arrow` · `atk_magic` |
| U02 1~4 | `atk_mace` · `atk_fist` · `atk_fist_fin` · `heal_cleric` |
| U03 1~2 | `proj_arrow` · `proj_orb` |