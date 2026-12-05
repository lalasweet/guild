# 시설 그림 생성 가이드 (나노바나나용)

한 장에 **최대 4개**씩, 같은 크기 시설끼리 묶어서 총 **12장**으로 시설 39종 + 장식 6종을 만듭니다.
배경 톤을 맞추는 **시트 13~15**(하늘 먼 풍경 · 암반 · 빈 방)는 맨 아래에 있어요.
새 시설(**시트 16~17**), 이동 장치(**시트 18**), 1층 지상 꾸밈(**시트 19**), 캐릭터(**시트 20~24**), 2026-12 신규 시설·4칸 특수 시설(**시트 25~28**)은 맨 아래에 있어요.

아래 프롬프트는 **완성형**이에요. 코드 블록을 통째로 복사해서 그대로 붙여 넣으면 됩니다.

## 진행 순서

1. **시트 01부터** 생성하세요. 첫 장이 전체 스타일의 기준이 됩니다.
2. 생성된 그림을 이 폴더(`art_src/`)에 `sheet_01.png`처럼 시트 번호 이름으로 저장하세요. jpg나 webp도 괜찮아요.
3. Claude에게 "시트 01 넣었어"라고 말하면, Claude가 **자르기 → 도트 변환 → assets 저장 → art.js 등록 → 게임에서 확인**까지 해줍니다.
4. 시트 02부터는 **시트 01 그림을 참고 이미지로 함께 첨부**하세요. 프롬프트 첫 줄에 스타일을 맞추라는 문장이 이미 들어 있어요.
   (참고 이미지 없이 뽑을 때는 첫 줄 `Use the attached image ...`만 지우고 쓰세요)

## 꼭 지킬 것

- 칸 사이와 그림 테두리는 **순수 마젠타(#FF00FF) 단색**이어야 Claude가 자동으로 정확히 자를 수 있어요.
- 방마다 바닥(나무 마루나 돌바닥)은 **아래쪽 15%** 정도. 캐릭터가 그 위에 서게 됩니다.
- 그림 속 칸 순서가 바뀌어도 Claude가 보고 맞춰 넣으니 너무 걱정하지 마세요.
- 글자가 들어가거나 칸이 합쳐져서 나오면 그 장만 다시 뽑으세요.

---

## 2칸 시설 (가로 16:9 방 4개, 2×2 격자, 전체 16:9)

### 시트 01 — 선술집 · 모험가 여관 · 모험가 상점 · 길드 접수처
```
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a cozy fantasy tavern with a long wooden bar counter, shelves of colorful bottles, two beer barrels.
Top-right: an adventurers' inn bedroom with two simple beds with red and blue blankets and a curtained window.
Bottom-left: an adventurers' general store with shelves of backpacks, ropes, lanterns and a small wooden counter.
Bottom-right: a guild reception hall with a wide wooden reception counter, a quest board covered in paper notes, two blue banners.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 02 — 검술 훈련장 · 궁술 훈련장 · 간이 목욕탕 · 무기 상점
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a sword training dojo with wooden training dummies, a weapon rack and straw mats.
Top-right: an archery range with round straw targets on the right side and a bow rack.
Bottom-left: a simple public bathhouse with a large wooden tub of steaming water and folded towels.
Bottom-right: a weapon shop with swords, axes and spears displayed on the wall and a stone counter.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 03 — 방어구 상점 · 장신구 상점 · 대장간 · 마물 소재점
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: an armor shop with plate armor on stands, shields on the wall and a counter.
Top-right: a small jewelry and accessory shop with glass display cases of rings, amulets and gems.
Bottom-left: a blacksmith forge with a glowing furnace, an anvil and hanging tools.
Bottom-right: a monster parts shop with hanging horns, scales, fangs and hides, and a butcher's block.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 04 — 연금술 공방 · 물약 연구소 · 마법 도서관 · 전리품 감정소
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: an alchemy workshop with a bubbling cauldron, glass flasks and drying herbs.
Top-right: a potion laboratory with shelves of colorful potion bottles and a long lab table.
Bottom-left: a magic library with tall bookshelves, floating glowing books and a reading desk.
Bottom-right: a treasure appraisal office with a desk, a magnifying lens, scales and piles of old relics.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 05 — 당구장 · 지하 카지노 · 바드의 공연장 · 모닥불 쉼터
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a fantasy billiards room with a green billiard table and cue rack.
Top-right: an underground casino with a card table, a roulette wheel and red velvet curtains.
Bottom-left: a bard's small stage with curtains, a lute on a stand and audience benches.
Bottom-right: an underground campfire rest area with a stone fire pit, logs to sit on and bedrolls.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 06 — 음식점 · 지하 양조장 · 마굿간 · 길드 은행
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a fantasy restaurant with dining tables, a kitchen hatch and hanging pots.
Top-right: an underground brewery with large wooden vats, barrels and copper pipes.
Bottom-left: a stable with wooden stalls, hay bales and a saddle on the wall.
Bottom-right: a guild bank with a sturdy counter with bars, a big vault door and stacks of gold coins.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 07 — 치유 성당 · 용사의 추모관 · 온천 · 고급 여관
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a small healing chapel with a stained glass window, an altar and white healing beds.
Top-right: a hero memorial hall with a stone tomb, candles, flowers and an old sword displayed above.
Bottom-left: an underground hot spring with a natural rock pool, steam and glowing blue crystals.
Bottom-right: a luxury inn suite with a large canopy bed, a rug and a chandelier.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

---

## 1칸 시설 (세로로 조금 긴 8:9 방 4개, 2×2 격자, 전체 정사각형)

### 시트 08 — 화장실 · 지도 상점 · 약초 상점 · 작은 정원
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate narrow rooms. Each room is an 8:9 rectangle (slightly taller than wide) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 1:1.
Top-left: a small medieval restroom with a wooden stall door, a wash basin and a bucket.
Top-right: a tiny map shop with rolled maps in a barrel and a big map pinned on the wall.
Bottom-left: a tiny herb shop with hanging dried herbs, jars and a small counter.
Bottom-right: a tiny indoor garden with potted plants, a small tree and a stone path.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 09 — 현상금 게시판 · 점술가 천막 · 꼬치 노점 · 물품 보관소
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate narrow rooms. Each room is an 8:9 rectangle (slightly taller than wide) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 1:1.
Top-left: a bounty board corner with a wooden board covered in wanted posters (no readable text).
Top-right: a fortune teller's tent interior with a crystal ball on a small round table and purple drapes.
Bottom-left: a small skewer food stall with a grill, smoke and meat skewers.
Bottom-right: a locker room with rows of wooden lockers and a bench.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

---

## 3칸 시설 (가로로 아주 긴 8:3 방 3개, 위아래로 쌓기)

### 시트 10 — 지하 투기장 · 길드 대연회장 · 황실 귀빈 라운지
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Three separate very wide rooms stacked vertically. Each room is an 8:3 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image.
Top: an underground arena with a sand fighting pit, stone spectator stands and torches.
Middle: a grand guild banquet hall with long tables, a feast, banners and chandeliers.
Bottom: a royal VIP lounge with velvet sofas, gold trim, a fireplace and paintings.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

---

## 장식 (배경 없이 물건만, 마젠타 바탕)

### 시트 11 — 화분 고사리 · 벽걸이 횃불 · 기사 갑옷 · 작은 분수대
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Four separate decoration objects arranged in a 2x2 grid on a solid pure magenta (#FF00FF) background, with wide empty magenta space between them. Each object stands upright, front view, fully visible, not touching the others.
Top-left: a potted fern in a clay pot.
Top-right: a wall-mounted torch with a bright flame and an iron bracket.
Bottom-left: a decorative suit of knight armor on a stand holding a sword.
Bottom-right: a small stone fountain with water.
Flat front view, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no characters, no people. No floor, no shadows on the background.
```

### 시트 12 — 마나 수정 오벨리스크 · 영웅 동상
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Two separate decoration objects side by side on a solid pure magenta (#FF00FF) background, with wide empty magenta space between them. Each object stands upright, front view, fully visible. Whole image aspect ratio 16:9.
Left: a glowing purple mana crystal obelisk on a stone base.
Right: a heroic stone statue of an adventurer raising a sword on a pedestal.
Flat front view, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no characters, no people. No floor, no shadows on the background.
```

---

## 배경 (시설 그림과 톤 맞추기)

시트 13~15도 **시트 01 그림을 참고 이미지로 첨부**해서 뽑으세요.

### 시트 13 — 하늘 먼 풍경 (가로로 긴 그림 1장)
하늘은 게임이 시간대별로 칠하므로 **마젠타**로 비워 두고, 아래쪽에 먼 풍경만 그립니다.
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A wide distant fantasy landscape panorama for a side-view game background. Whole image aspect ratio 21:9.
The entire sky is solid flat pure magenta (#FF00FF) with no clouds, no sun, no gradient.
The landscape only occupies the bottom 55% of the image: soft rolling blue-green hills in the far distance, a darker forest line in front of them, and a small stone castle with red-roofed towers on one hill. The very bottom edge is a continuous line of distant treetops with no ground details.
The left and right edges of the landscape have the same height so the image can be repeated side by side.
Flat colors, simple bold shapes, thick dark outlines, slightly muted colors for distance, retro pixel-art management game look, no text, no letters, no characters, no people, no buildings in the foreground.
```

### 시트 14 — 구역별 암반 블록 (2×2, 전체 정사각형)
아직 파지 않은 땅 한 칸이에요. 칸마다 반복해서 깔립니다.
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate square-ish blocks of underground earth seen in cross-section. Each block is an 8:9 rectangle completely filled with rock texture from edge to edge: no room, no floor, no sky, no objects. The blocks are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 1:1.
Top-left: brownish-grey packed earth with embedded round stones and a few old stone bricks.
Top-right: hard reddish-brown rock with thin iron ore veins.
Bottom-left: dark blue rock with a few small glowing light-blue crystals.
Bottom-right: black-purple obsidian rock with faint glowing purple glints.
Each block has slightly darker edges so neighboring blocks read as separate tiles. Flat front view, simple bold shapes, thick dark outlines, flat colors, cozy fantasy, retro pixel-art management game look, no text, no letters, no characters, no people.
```

### 시트 15 — 구역별 빈 방 (위 3개 + 아래 2개)
땅을 파냈지만 아직 아무것도 짓지 않은 칸이에요.
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Five separate small empty rooms arranged with three rooms in the top row and two rooms centered in the bottom row. Each room is an 8:9 rectangle (slightly taller than wide) showing only the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are completely empty: no furniture, no objects. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 4:3.
Top-left: an empty wooden shop room with plank walls and a wooden floor.
Top-middle: an empty old stone cellar room with grey stone brick walls and a stone floor.
Top-right: an empty mine tunnel room with rough reddish rock walls, wooden support beams and a dirt floor.
Bottom-left: an empty blue stone hall with smooth dark blue walls, a few tiny glowing crystals and a stone floor.
Bottom-right: an empty dark obsidian chamber with black-purple walls, faint glowing purple veins and a dark stone floor.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no characters, no people.
```

---

## 새 시설 (2칸, 패치 8번)

양조장은 이미 있는 **지하 양조장** 그림(시트 06)을 같이 씁니다.

### 시트 16 — 체력 단련장 · 몬스터 정육점 · 전당포 · 마법 훈련장
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a rustic fitness gym with wooden barbells, stone dumbbells on a rack, a pull-up bar and a punching sandbag.
Top-right: a monster meat butcher shop with big hanging slabs of strange colorful monster meat, a chopping block with a cleaver and a glass meat display counter.
Bottom-left: a cluttered pawnshop with a barred counter window, shelves crowded with old swords, vases, clocks and treasure chests, and a small brass scale.
Bottom-right: a magic training hall with floating practice target crystals, a glowing rune circle on the floor and a rack of wooden staves.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 17 — 안마 시술소 · 사우나 · 전령 휴게소 (위 2개 + 아래 1개)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Three separate rooms arranged with two rooms in the top row and one room centered in the bottom row. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: a calm massage parlor with two padded massage tables, folded towels, small oil bottles and paper lanterns.
Top-right: a wooden sauna with tiered plank benches, a stone stove with hot rocks and soft steam, and a water bucket with a ladle.
Bottom: a messenger lounge with a wall of small pigeonhole mail slots, a perch with carrier pigeons, a bench and stacks of sealed letters with red wax.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

---

## 이동 장치 (패치 9번)

### 시트 18 — 나무 계단 · 도르래 승강기 · 마법 전송진 (가로 3칸)
계단은 시설 위에 겹쳐 그려지므로 **배경 없이 계단만** 그립니다. 승강기·전송진은 방 전체 그림이에요.
게임에서 계단은 **왼쪽 아래 → 오른쪽 위**로 올라가요 (좌우 반전은 게임이 알아서 해요).
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Three separate panels side by side in one row. Each panel is an 8:9 rectangle (slightly taller than wide). The panels are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:6.
Left panel: ONLY a wooden staircase on a solid pure magenta (#FF00FF) background, no wall, no floor, no room. About ten wooden steps climb diagonally from the bottom-left corner to the top-right corner of the panel, with a wooden side stringer underneath and a simple wooden handrail with posts. The staircase fills the whole panel diagonally.
Middle panel: a narrow vertical elevator shaft room with dark wooden beams, a wooden cage platform hanging from thick ropes and a big pulley wheel at the top, a stone floor.
Right panel: a small mystical teleporter room with a glowing blue-purple magic circle with runes on the floor, soft light rising from it, and two small crystal pillars on the sides.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

---

## 1층 지상 꾸밈 (패치 10번)

### 시트 19 — 길드 지붕 · 간판 · 빈 땅 소품 · 잔디 띠
조각들을 **마젠타 배경** 위에 띄워서 한 장에 그립니다. Claude가 하나씩 잘라 넣어요.
- 지붕은 **왼쪽 끝 / 가운데(반복) / 오른쪽 끝** 세 조각으로 나눠 씁니다.
- 간판 **가운데 판은 비워 두세요** — 길드 이름은 게임이 글자로 써 넣어요.
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A sprite sheet of separate side-view game pieces on a solid flat pure magenta (#FF00FF) background, with wide empty magenta space between every piece. Whole image aspect ratio 16:9. Pieces are arranged in three rows:
Row 1 (top): a long horizontal red tiled fantasy guild roof section seen from the front, with a sloped left end on the left, a straight repeating middle part, and a sloped right end on the right, all in one continuous strip with a dark wooden eave along the bottom edge.
Row 2 (middle): a wide wooden hanging guild signboard with a dark wood frame, small gold corner studs and a completely blank plain board in the middle; next to it four small separate props each standing on its own: a round green bush, a small leafy tree, a wooden fence post with a small blank wooden sign, a pile of stacked wooden crates.
Row 3 (bottom): a long thin horizontal strip of green grass on top of brown dirt, seen in side cross-section, with a flat straight top and bottom edge, that can be repeated side by side.
Flat front view, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no writing on the sign, no characters, no people, no shadows on the background.
```

---

## 캐릭터 (패치 11번)

캐릭터는 시설보다 작아서 한 장에 **5~6명**씩 뽑아요. 모두 **오른쪽을 보고 선 모습**이어야 해요 (왼쪽은 게임이 뒤집어요).
- **모험가·용병은 옷을 초록색으로** 그려요 → 게임이 손님마다 무작위 옷 색으로 바꿔 칠합니다.
- **영웅은 정해진 옷 색** 그대로 써요 (초록 금지).
- 게임 속 크기는 20×32픽셀로 아주 작아요. 실루엣(모자·무기·가방)이 뚜렷할수록 좋아요.
- **머리가 몸만 한 2등신**이어야 해요. 사람 비율(4~5등신)로 나오면 줄였을 때 얼굴이 뭉개져요 → 그 장은 다시 뽑기.
- 참고 이미지는 시트 01 대신 **16픽셀 치비 레퍼런스(머리 큰 옆모습 캐릭터)** 를 첨부하세요. 방 그림처럼 세밀하게 나오면 다시 뽑기.

### 시트 20 — 모험가 6종 (상인·모험가·방랑자 × 남·여)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Six characters in one horizontal row, whole image aspect ratio 21:9. Each character is a tiny 16-bit style CHIBI sprite like a 16x16 pixel game character drawn large: the head is HUGE and round, taking up about 60% of the total height, sitting on a tiny short body with stubby arms and very short legs. Very simple face: one or two small vertical rectangle eyes and nothing else (no nose, no mouth detail, no wrinkles, no beard texture). Hair is one big simple shape. Flat colors with only one shade per color, a crisp 1-pixel dark outline, chunky blocky pixels, very few details, big clear silhouette. Full body standing upright, shown in SIDE PROFILE facing to the RIGHT (we see the right side of the body and the face looks to the right edge of the image), feet visible at the bottom. Every character stands alone in its own equal-sized cell, evenly spaced in a neat row, with wide empty magenta space around each one, never touching or overlapping.
The whole background is solid flat pure magenta (#FF00FF): no floor, no ground line, no shadows, no frames, no gradients.
From left to right:
1. a male traveling merchant with a big backpack full of goods, a round belly, a short beard and a coin pouch on his belt.
2. a female traveling merchant with a big backpack full of goods, a long braid and a scarf.
3. a male young adventurer with a bandana, a small backpack and a short sword at his hip.
4. a female young adventurer with a ponytail, a headband, a small backpack and a dagger at her hip.
5. a male wanderer in a hooded traveling cloak with a long walking staff.
6. a female wanderer in a hooded traveling cloak with long hair showing and a walking staff.
IMPORTANT: every character's main clothing (shirt, tunic, coat, robe and pants) is painted in shades of bright pure green (#00C000 with darker and lighter green shading) so the color can be changed in the game later. Do not use green anywhere else (hair, skin, eyes, weapons, bags, accessories are NOT green).
Simple bold shapes, thick dark outlines, flat colors with simple shading, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels.
```

### 시트 21 — 용병 5종 (전사·궁수·마법사·성직자·격투가) + 떠돌이 상인
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Six characters in one horizontal row, whole image aspect ratio 21:9. Each character is a tiny 16-bit style CHIBI sprite like a 16x16 pixel game character drawn large: the head is HUGE and round, taking up about 60% of the total height, sitting on a tiny short body with stubby arms and very short legs. Very simple face: one or two small vertical rectangle eyes and nothing else (no nose, no mouth detail, no wrinkles, no beard texture). Hair is one big simple shape. Flat colors with only one shade per color, a crisp 1-pixel dark outline, chunky blocky pixels, very few details, big clear silhouette. Full body standing upright, shown in SIDE PROFILE facing to the RIGHT (we see the right side of the body and the face looks to the right edge of the image), feet visible at the bottom. Every character stands alone in its own equal-sized cell, evenly spaced in a neat row, with wide empty magenta space around each one, never touching or overlapping.
The whole background is solid flat pure magenta (#FF00FF): no floor, no ground line, no shadows, no frames, no gradients.
From left to right:
1. a warrior with a steel helmet, light shoulder armor and a sword held in the right hand.
2. a ranger (archer) with a hood, a quiver of arrows on the back and a wooden bow in the hand.
3. a mage with a tall pointed wizard hat and a wooden staff with a glowing blue crystal.
4. a cleric (priest) with a white collar, a holy symbol pendant and a golden mace.
5. a martial artist fighter with a headband, bare forearms, red fist wraps, in a fighting stance.
6. a mysterious wandering peddler with a purple hooded coat, a feathered hat, a white beard and a huge backpack hung with lanterns, scrolls and trinkets (this one is NOT green: purple and gold clothes).
IMPORTANT: every character's main clothing (shirt, tunic, coat, robe and pants) of characters 1 to 5 is painted in shades of bright pure green (#00C000 with darker and lighter green shading) so the color can be changed in the game later. Do not use green anywhere else (hair, skin, eyes, weapons, bags, accessories are NOT green).
Simple bold shapes, thick dark outlines, flat colors with simple shading, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels.
```

### 시트 22 — 영웅 1 (전사 3 · 궁수 2)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Five heroic characters in one horizontal row, whole image aspect ratio 21:9. Each character is a tiny 16-bit style CHIBI sprite like a 16x16 pixel game character drawn large: the head is HUGE and round, taking up about 60% of the total height, sitting on a tiny short body with stubby arms and very short legs. Very simple face: one or two small vertical rectangle eyes and nothing else (no nose, no mouth detail, no wrinkles, no beard texture). Hair is one big simple shape. Flat colors with only one shade per color, a crisp 1-pixel dark outline, chunky blocky pixels, very few details, big clear silhouette. Full body standing upright, shown in SIDE PROFILE facing to the RIGHT (we see the right side of the body and the face looks to the right edge of the image), feet visible at the bottom. Every character stands alone in its own equal-sized cell, evenly spaced in a neat row, with wide empty magenta space around each one, never touching or overlapping. Heroes look more splendid than ordinary adventurers: capes, ornaments and shiny details.
The whole background is solid flat pure magenta (#FF00FF): no floor, no ground line, no shadows, no frames, no gradients.
From left to right:
1. Artus, a holy knight in white-silver plate armor with a royal blue cape, golden hair and a longsword.
2. Garm, a berserker with wild orange hair, crimson fur-trimmed armor, a brown cape and a huge battle axe.
3. Brann, a heavy knight in dark steel full armor with a closed helmet, a dark red cape, a big tower shield and a sword.
4. Selene, a shadow archer with silver-lavender hair, a dark green leather outfit, a deep green cape and an elegant bow.
5. Finn, a cheerful wind archer with ginger hair, a feathered cap, a teal tunic, a cream cape and a light bow.
Do not use any bright pure green anywhere. Except Selene's dark forest green outfit.
Simple bold shapes, thick dark outlines, flat colors with simple shading, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels.
```

### 시트 23 — 영웅 2 (궁수 1 · 마법사 3 · 성직자 1)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Five heroic characters in one horizontal row, whole image aspect ratio 21:9. Each character is a tiny 16-bit style CHIBI sprite like a 16x16 pixel game character drawn large: the head is HUGE and round, taking up about 60% of the total height, sitting on a tiny short body with stubby arms and very short legs. Very simple face: one or two small vertical rectangle eyes and nothing else (no nose, no mouth detail, no wrinkles, no beard texture). Hair is one big simple shape. Flat colors with only one shade per color, a crisp 1-pixel dark outline, chunky blocky pixels, very few details, big clear silhouette. Full body standing upright, shown in SIDE PROFILE facing to the RIGHT (we see the right side of the body and the face looks to the right edge of the image), feet visible at the bottom. Every character stands alone in its own equal-sized cell, evenly spaced in a neat row, with wide empty magenta space around each one, never touching or overlapping. Heroes look more splendid than ordinary adventurers: capes, ornaments and shiny details.
The whole background is solid flat pure magenta (#FF00FF): no floor, no ground line, no shadows, no frames, no gradients.
From left to right:
1. Orka, a monster hunter with white hair, a brown hooded leather coat with fur, a black cape and a heavy recurve bow.
2. Lyra, a grand sorceress in a deep purple robe with a pointed hat, light blue hair, a dark violet cape and a staff with a glowing purple orb.
3. Ignis, a fire mage with spiky yellow hair, a red-orange robe with flame patterns, a black cape and a staff topped with a flame.
4. Freya, an ice witch in a white-and-pale-blue robe with a pointed hat, steel-blue hair, a dark navy cape and an ice crystal staff.
5. Amelia, a saint with long golden hair, a white-and-cream holy robe, a golden cape and a small golden mace.
Do not use any bright pure green anywhere.
Simple bold shapes, thick dark outlines, flat colors with simple shading, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels.
```

### 시트 24 — 영웅 3 (성직자 2 · 격투가 3)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Five heroic characters in one horizontal row, whole image aspect ratio 21:9. Each character is a tiny 16-bit style CHIBI sprite like a 16x16 pixel game character drawn large: the head is HUGE and round, taking up about 60% of the total height, sitting on a tiny short body with stubby arms and very short legs. Very simple face: one or two small vertical rectangle eyes and nothing else (no nose, no mouth detail, no wrinkles, no beard texture). Hair is one big simple shape. Flat colors with only one shade per color, a crisp 1-pixel dark outline, chunky blocky pixels, very few details, big clear silhouette. Full body standing upright, shown in SIDE PROFILE facing to the RIGHT (we see the right side of the body and the face looks to the right edge of the image), feet visible at the bottom. Every character stands alone in its own equal-sized cell, evenly spaced in a neat row, with wide empty magenta space around each one, never touching or overlapping. Heroes look more splendid than ordinary adventurers: capes, ornaments and shiny details.
The whole background is solid flat pure magenta (#FF00FF): no floor, no ground line, no shadows, no frames, no gradients.
From left to right:
1. Theodor, an old archbishop with white hair and beard, a crimson robe with gold trim, a golden cape and a jeweled mace.
2. Mika, a young pilgrim cleric with pink hair under a light blue hood, a light blue robe, a cream cape and a small mace.
3. Bark, the fist king, a muscular old master with white hair and a headband, a dark grey martial arts outfit, a red cape and heavy fist wraps.
4. Ling, a dancing martial artist with black hair in buns, a pink qipao-like outfit, a golden sash-cape and fist wraps.
5. Dorgan, an iron-fist brawler with red hair, a navy blue outfit, a brown cape and big steel gauntlets.
Do not use any bright pure green anywhere.
Simple bold shapes, thick dark outlines, flat colors with simple shading, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels.
```

---

## 2026-12 신규 시설 8종 + 4칸 특수 시설 2종 (시트 25~28)

그림이 들어오기 전까지 게임에서는 **빈 방 + 시설 이모지**로 임시 표시돼요. 시트를 넣으면 Claude가 자르고 등록합니다.
참고 이미지는 시트 01(또는 가장 마음에 드는 시트)을 첨부하세요.

### 시트 25 — 1칸 3종: 빵집 🍞 · 작은 기도실 🕯️ · 사역마 상점 🦉 (가로 한 줄, 전체 8:3)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Three separate narrow rooms side by side in one horizontal row. Each room is an 8:9 rectangle (slightly taller than wide) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 8:3.
Left: a tiny medieval bakery with a round brick bread oven glowing orange, wooden shelves full of round loaves and baguettes, and a small counter with a basket of bread.
Middle: a tiny candle-lit prayer room with a small stone altar, rows of lit candles, a simple stained-glass window in soft blue and gold, and a cushion on the floor.
Right: a tiny familiar pet shop for wizards with wooden perches holding owls, a black cat sleeping on a shelf, small cages with bats, and hanging herb bundles.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 26 — 2칸 4종: 온실 정원 🌱 · 버섯 농장 🍄 · 마수 조련장 🐺 · 함정 해제 훈련소 🪤 (2×2, 전체 16:9)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 2x2 grid of four separate rooms. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top-left: an indoor greenhouse garden with a glass-paned back wall and slanted glass roof, rows of potted herbs and flowers, a wooden potting bench and a watering can.
Top-right: an underground mushroom farm in a dark stone cellar with wooden racks of glowing blue and orange cave mushrooms, a small cooking grill and a barrel.
Bottom-left: a monster taming pen with a wooden fence, straw on the floor, a big feeding trough, hanging leather leashes and saddles, and claw marks on the stone wall.
Bottom-right: a trap-disarming training room with a checkered floor of pressure plates, small arrow holes in the wall, a locked treasure chest on a pedestal, hanging lockpicks and a dummy rope trap.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 27 — 2칸 1종: 룬 각인 공방 💠 (방 1개, 16:9)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
One single room as a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room, with a solid pure magenta (#FF00FF) border around the whole image.
A magical rune engraving workshop: a stone anvil with a sword glowing with blue runes, a wall rack of shields and armor carved with glowing cyan rune symbols (abstract shapes, not letters), a crystal lamp, and a workbench with chisels and small glowing crystals.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 28 — 4칸 특수 시설 2종: 세계수 대정원 🌳 · 모험가 대경매장 🏛️ (아주 긴 32:9 방 2개, 위아래로 쌓기, 전체 16:9)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Two separate extremely wide rooms stacked vertically. Each room is a 32:9 rectangle (four times wider than tall) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by a thick solid pure magenta (#FF00FF) gap, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Top: a grand indoor World Tree garden. In the center stands a huge ancient tree with a thick twisting trunk and a wide glowing green canopy that fills the ceiling, with soft golden light particles. Around it: a small stone-edged pond, moss, flower beds, wooden benches, hanging lanterns and stone arches with ivy on both sides. Magical and peaceful, the most special room in the guild.
Bottom: a grand adventurers' auction house. A raised wooden auction stage in the center with a podium and a big gavel, red velvet curtains, rows of wooden bidding benches, glass display cases on both sides showing a glowing sword, a crown, a dragon egg and treasure chests full of gold, and two golden chandeliers. Luxurious and lively.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

| 시트 | 시설 id | 크기 |
|---|---|---|
| 25 | bakery · prayer_shrine · familiar_shop | 1칸 (48×54) |
| 26 | greenhouse · mushroom_farm · beast_pen · trap_school | 2칸 (96×54) |
| 27 | rune_forge | 2칸 (96×54) |
| 28 | world_tree_garden · grand_auction | 4칸 (192×54) |
---

## 장비 공방 아이콘 · 영웅 숙소 (시트 29~32)

**그림이 없어도 게임은 돌아가요** (지금은 🗡️🛡️💍🏠 이모지). 넣으면 용병단 상세의 장비 칸, 영웅 탭의 숙소 칸에 도트로 바뀌어요.
장비 단계(철 → 강철 → 미스릴 → 오리하르콘 → 전설)는 게임이 색을 입혀 구분하니 **기본(평범한) 모양 1개씩만** 그리면 돼요.
시트 01을 참고 이미지로 첨부하고, 저장 이름은 `sheet_29.png`처럼 해 주세요. 넣은 뒤 `powershell -ExecutionPolicy Bypass -File tools\cut_gear_art.ps1` 을 실행하면 잘라서 `data\gearart.js` 에 넣어요 (jfif·jpg·png 모두 OK). 아이콘 칸 뒤 배경도 **전부 순수 마젠타(#FF00FF)**.

### 시트 29 — 무기 5종 + 대장간 모루 (3×2 격자, 정사각 칸)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 3x2 grid of six separate item icons. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Each item is centered, fills about 80% of the cell, drawn as a single object with no ground and no shadow.
Top-left: a plain steel longsword, pointing diagonally up-right, brown leather grip.
Top-middle: a wooden longbow with a taut string, held vertically, with one arrow beside it.
Top-right: a wooden magic staff with a round blue crystal orb at the top, pointing diagonally up-right.
Bottom-left: a steel flanged mace with a short wooden handle, pointing diagonally up-right.
Bottom-middle: a pair of steel knuckle gauntlets side by side, front view.
Bottom-right: a blacksmith anvil with a hammer resting on it, a few orange sparks.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, plain iron and wood colors (no gold, no glow except the orb), retro pixel-art game look, no text, no letters, no numbers, no characters, no hands.
```

### 시트 30 — 방어구 5종 + 빈 갑옷 걸이 (3×2 격자, 정사각 칸)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 3x2 grid of six separate item icons. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Each item is centered, front view, fills about 80% of the cell, shown empty with nobody wearing it, no ground and no shadow.
Top-left: a heavy steel plate armor chestpiece with shoulder plates.
Top-middle: a brown leather armor vest with straps and a small hood.
Top-right: a deep blue wizard robe with wide sleeves and a simple star-shaped trim.
Bottom-left: a white and gold priest vestment with a long tabard and a small sun emblem.
Bottom-middle: a simple martial-arts training gi, off-white with a black belt.
Bottom-right: an empty wooden armor stand shaped like a cross.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no numbers, no characters, no people.
```

### 시트 31 — 장신구 5종 + 방 열쇠 (3×2 격자, 정사각 칸)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 3x2 grid of six separate small item icons. Each cell is square. The whole background, the gaps between cells and the border are solid pure magenta (#FF00FF). Each item is centered, fills about 75% of the cell, no ground and no shadow.
Top-left: a red cloth badge of courage with a small lion head shape and two hanging ribbons.
Top-middle: a single large hawk feather, brown and white, with a small bead tied to the quill.
Top-right: a silver ring with a big round purple gem, seen from the front at a slight angle.
Bottom-left: a wooden prayer bead rosary in a loop with a small round holy pendant.
Bottom-middle: a thick wrist bracelet of jade beads with a small knot.
Bottom-right: an old brass room key with a round loop handle and a small wooden tag with no writing.
Simple bold shapes, thick dark outlines, flat colors with a limited palette, retro pixel-art game look, no text, no letters, no numbers, no characters, no hands.
```

### 시트 32 — 영웅 숙소 6단계: 빈 방 → 전설의 성소 (3×2 격자, 칸마다 16:9 방)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
A 3x2 grid of six separate small bedrooms showing the same room upgraded step by step. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. All six rooms have the same size, the same camera and the same layout (bed on the left, window in the middle of the back wall, furniture on the right) so they read as upgrades of one room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image.
Top-left (level 0, empty room): bare stone walls, a plain straw mat on the floor, a small dark window, one candle.
Top-middle (level 1, cozy room): a simple wooden bed with a patched blanket, a small rug, a wooden stool, a warm lamp.
Top-right (level 2, decorated room): a nicer bed with a quilt, a bookshelf, a potted plant, curtains on the window, a small wall banner with a simple shape.
Bottom-left (level 3, hero's quarters): a big wooden bed with a canopy, a weapon rack and an armor stand, a desk with a map, a fireplace.
Bottom-middle (level 4, hall of honor): a grand bed with red velvet, golden trophies and medals on shelves, framed paintings with no people, a chandelier.
Bottom-right (level 5, legendary sanctum): a luxurious bed under a glowing magic canopy, marble walls with gold trim, a glowing crystal on a pedestal, floating golden light particles, a stained-glass window.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

| 시트 | 넣을 곳 | 크기 |
|---|---|---|
| 29 | 무기: warrior · ranger · mage · cleric · fighter + 공방 아이콘 | 32×32 |
| 30 | 방어구: 같은 순서 + 빈 갑옷 걸이(미착용) | 32×32 |
| 31 | 장신구: 같은 순서 + 숙소 열쇠 아이콘 | 32×32 |
| 32 | 영웅 숙소 Lv.0~5 | 96×54 |

---

## 2026-12 2차 신규 시설 4종 + 🏆 시상식 1위 4칸 고급 시설 3종 (시트 33~35)

그림이 들어오기 전까지 게임에서는 **빈 방 + 시설 이모지**로 임시 표시돼요. 참고 이미지는 시트 01(또는 가장 마음에 드는 시트)을 첨부하세요.

### 시트 33 — 1칸 2종: 카드 게임 살롱 🃏 · 별점 관측탑 🔭 (가로 한 줄, 전체 16:9)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Two separate narrow rooms side by side in one horizontal row. Each room is an 8:9 rectangle (slightly taller than wide) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by a thick solid pure magenta (#FF00FF) gap, and there is a solid magenta border around the whole image. Whole image aspect ratio 16:9.
Left: a tiny cozy card game salon with a round green felt table, scattered playing cards and poker chips, two wooden chairs, a hanging oil lamp with warm light, and a shelf with dice and a small trophy.
Right: a tiny wizard observatory at the top of a tower with a big brass telescope pointing up through an open round roof hatch showing a starry night sky, a star chart pinned on the wall (abstract star patterns, no writing), a celestial globe and floating tiny glowing star lights.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 34 — 2칸 2종: 장비 수리소 🔧 · 곡예 서커스 천막 🎪 (16:9 방 2개, 위아래로 쌓기, 전체 8:9)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Two separate rooms stacked vertically. Each room is a 16:9 rectangle showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by a thick solid pure magenta (#FF00FF) gap, and there is a solid magenta border around the whole image. Whole image aspect ratio 8:9.
Top: an equipment repair workshop with a sturdy workbench, a dented shield and a chipped sword clamped in a vise, a grinding wheel throwing small orange sparks, wall racks of hammers, tongs and spare armor plates, and a small glowing coal brazier.
Bottom: an indoor circus tent room with red and yellow striped canvas walls, a small round stage with a tightrope between two poles, juggling pins and hoops, a fire-breathing torch stand, colorful pennant garlands and a spotlight glow from above.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

### 시트 35 — 🏆 4칸 고급 시설 3종: 천상의 휴양궁 🏯 · 왕립 대상점가 💎 · 용의 투기 대전당 🐉 (아주 긴 32:9 방 3개, 위아래로 쌓기, 전체 32:27)
```
Use the attached image as the exact style reference (same line weight, colors, lighting and level of detail).
Three separate extremely wide rooms stacked vertically. Each room is a 32:9 rectangle (four times wider than tall) showing the back wall and the floor, with the floor occupying the bottom 15% of the room. The rooms are separated by thick solid pure magenta (#FF00FF) gaps, and there is a solid magenta border around the whole image. Whole image aspect ratio 32:27.
Top: a heavenly resort palace above the clouds. A steaming golden hot spring pool in the center surrounded by white marble and fluffy clouds, luxurious canopy beds with golden curtains on both sides, paper lanterns, cherry blossom branches and a pagoda-style golden roof trim. Serene, bright and the most luxurious place to stay.
Middle: a royal grand bazaar street indoors. A row of elegant shop stalls under purple and gold awnings, glass counters with glittering jewels, silk fabric rolls, enchanted potions and gleaming weapons, a central fountain with a gold crown statue, crystal chandeliers and royal banners with a plain crest shape. Rich and lively.
Bottom: a legendary dragon colosseum hall. A sand arena floor ringed by stone spectator stands, a huge chained young red dragon resting on one side, weapon racks and training dummies on the other, flaming braziers, battle-scarred stone pillars and war banners. Epic and powerful.
Flat front view, side-view cross-section, simple bold shapes, thick dark outlines, flat colors with a limited warm palette, cozy fantasy, retro pixel-art management game look, no text, no letters, no labels, no signs with writing, no characters, no people.
```

| 시트 | 시설 id | 크기 |
|---|---|---|
| 33 | card_salon · star_observatory | 1칸 (48×54) |
| 34 | repair_shop · circus_tent | 2칸 (96×54) |
| 35 | celestial_spa · royal_bazaar · dragon_colosseum | 4칸 (192×54) |