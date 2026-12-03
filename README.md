# 미궁 길드 스토리 (Dungeon Guild Story)

지상으로 건물을 올리고 지하로 미궁을 파 내려가며 시설을 짓고, 모험가 손님을 만족시켜 길드를 S등급으로 키우는 경영 시뮬레이션입니다.
20칸 × 12층 (지상 6F ~ 1F + 지하 B1 ~ B6) · 손님 30종 · 시설 49종 · 장식 6종 · 콤보 35종 · 토벌 5단계 · 영웅 4명.

## 실행하기

**`index.html`을 더블클릭하면 바로 실행됩니다.** (서버·설치 필요 없음)
파일을 고친 뒤에는 브라우저에서 새로고침(F5)만 하면 바로 반영돼요.

- 서버로 띄우고 싶을 때: `powershell -ExecutionPolicy Bypass -File tools\serve.ps1` → http://localhost:8000
- 폰으로 옮기거나 누구에게 줄 때: `dist/dungeon_guild_story.html` 한 파일을 쓰세요.

## 한 파일 버전 만들기 (빌드)

```
powershell -ExecutionPolicy Bypass -File tools\build.ps1
```
→ `dist/dungeon_guild_story.html` 생성. (파이썬이 있으면 `python3 tools/build.py` 도 같은 결과)
데이터 JSON 문법이 틀리면 어느 파일인지 알려줍니다.

## ⚠️ 원본은 하나만 (집 · 직장 컴퓨터 공용)

- **원본은 `js/` · `data/` · `css/` · `index.html` 입니다.** `dist/` 는 빌드 결과물이라 직접 고치지 마세요 (다시 빌드하면 덮어써짐).
- GitHub 저장소가 유일한 원본입니다. **작업 전에 받고(Pull/Download), 작업 후에 올리세요(Push/Upload).**
- 그림(시설·캐릭터 도트)은 `data/art.js`, `data/charbase.js` 안에 base64 글자로 들어 있습니다 (더블클릭 실행을 위해 png 파일로 빼지 않음).

## 폴더 구조

```
index.html            화면 뼈대 (HUD, 하단 도크, 모달 틀) — loader.js 로 아래 파일들을 불러옴
css/
  style.css           레트로 프레임·버튼·타이틀 화면 등 커스텀 스타일
  tailwind.css        Tailwind 컴파일 결과 (직접 고치지 말 것 → npm run css)
data/                 ★ 밸런스·콘텐츠는 전부 여기 ('GAME_DATA.이름 =' 뒤가 순수 JSON)
  config.js           그리드(12층, groundFloor=1F 위치), 손님 도착 속도(guestFlow), 시간, 구역 5개, 굴착/증축 비용, 협회 등급
  facilities.js       시설 49종 (비용·수익·매력·유지비·레벨·선호 구역·해금 조건)
  combos.js           콤보 시너지 35종
  decorations.js      장식 6종 (양옆 시설 오라)
  expeditions.js      토벌 5단계
  guests.js           손님 30종 (설명·욕구·지출·해금 조건·전용 도트 bases) + 만족도 설정(satisfaction) + 떠돌이 상인
  heroes.js           영웅 4명
  classes.js          전속 용병 직업 + 이름 목록
  guildmasters.js     길드장 유형 3종
  manage.js           후반 시스템: 시설 Lv.4·5 배율 · 직원 6종 · 축제 · 회차(클리어 등급·2회차 전용 콘텐츠·배속 해금)
  rivals.js           라이벌 길드
  chats.js            선술집·사교 시설 대사
  art.js              시설·배경·지붕 도트 그림 (base64)
  charbase.js         캐릭터 16×16 글자 도트 36종 + 무기 (손님별 전용 도트 포함)
js/
  loader.js           데이터를 읽고 아래 스크립트를 순서대로 실행 (파일 추가 시 목록 수정)
  data.js             GAME_DATA → 코드에서 쓰는 상수 이름 연결
  pixel.js            팔레트(PAL)·도트 그리기 헬퍼
  core.js             게임 상태·저장(구버전 세이브 변환)·해금·만족도 집계·길찾기·콤보 판정
  bake.js             시설·장식 도트 그림 + 시설별 애니메이션
  sprites.js          캐릭터 스프라이트 합성
  sim.js              손님/용병/영웅 AI, 만족도 기록, 해금 알림, 토벌, 하루 경과
  manage.js           후반 시스템 로직 (Lv.4·5 생성 · 직원 · 축제 · 회차/엔딩 · 경영 창)
  render.js           카메라·하늘·지상 건물·지층·캐릭터·조명 그리기
  build.js            건설·굴착·증축·이동·철거, 마우스/터치 입력
  ui.js               모달 창·카탈로그·📖도감·튜토리얼·HUD
  title.js            타이틀 화면·길드장 선임·설정
  main.js             부팅 & 메인 루프
tools/
  build.ps1 / build.py  전부 합쳐 dist/dungeon_guild_story.html 생성
  serve.ps1           로컬 서버 (파이썬 없이)
old/                  분할 이전의 옛 모듈 버전 (참고용, 안 씀)
```

## 주요 시스템

- **층 구조**: 위에서부터 6F~2F(증축 🏗️) · 1F(입구, 부지 매입 🏡) · B1~B6(굴착 ⛏️). 지상층은 아래층이 받치는 칸까지만 넓히거나 올릴 수 있어요. 계단은 지은 층과 **바로 위층**을 잇습니다 (2F로 가려면 1F에 계단).
- **손님 만족도**: 시작 50 → 원하는 시설 이용 시 +6(+장식·콤보·구역 만족 보너스×0.4), 원하는 시설이 없으면 -10. 만족도 70 이상으로 떠나면 😊 만족 손님. HUD에 최근 만족도와 만족 손님 수 표시.
- **만족 해금**: 해금 방식 `"type": "satisfaction"` — `guestId` 가 있으면 그 손님을, 없으면 전체 손님을 `happy` 명 만족시키면 해금. 시설·장식·손님 모두에 쓸 수 있어요.
- **만족도 만점(100) 보상**: 머무는 중 100을 찍은 손님·용병이 한 번 — 손님 유형의 `heroIntro`(용병은 같은 직업 영웅)가 있으면 `heroChance` 확률로 🌟영웅 소개, 아니면 `weights` 비율로 💝팁 · 🗡️용병 소개 · 👥새 손님 소개 · 🔓시설 해금. (`guests.js` → `satisfaction.maxReward`)
- **📖 도감**: 하단 도크 [📖 도감] 또는 HUD 😊 배지 → 손님 / 시설 / 콤보 탭.
- **캐릭터 정보창**: 캐릭터를 클릭 — 손님은 이름(직업)·좋아하는 것·이번 방문·만족도, 용병·영웅·소속 용병은 📊 스탯창 접기/펼치기.
- **조작**: 드래그 = 화면 이동 · Ctrl(⌘)+드래그 또는 휠 = 확대/축소 (위로 끌면 확대) · 두 손가락 = 확대/축소.
- **전투력**: 공격×1.1 + 방어×1 + 체력×1.1 + 운×1 (`config.js` → `powerWeights`). 토벌 권장 전투력은 추후 재조정 예정.
- **시작**: 1F(입구) + 2F가 열린 상태. 튜토리얼에서 1F에 계단을 지어 2F를 잇고 2F에 숙소를 지어요.
- **떠돌이 상인**: 와 있는 동안 화면 왼쪽에 🧳 상인 탭(남은 시간 표시) → 누르면 좌판.
- **후반 시스템** (하단 [👔 경영], D등급부터): 직원 6종(접객원·회계사·홍보·청소부·트레이너·경비대장, 각 3레벨, 매일 급여) · 🎉 축제(C등급, 2일간 손님 ×1.6, 7일 쿨타임) · 시설 Lv.4(B등급)·Lv.5(A등급) 강화.
- **회차**: S등급 = 회차 클리어 → 엔딩 화면에서 계속하기 / 2회차 시작. 2회차 혜택: ⏩배속 해금 · 시작 자금 +3,000G · 지난 회차 콤보 힌트 · 튜토리얼 생략. 2회차 전용: 손님 2종(전설의 은퇴 모험가·저주받은 기사) · 영웅 3명, 진 엔딩(2회차 이상에서 S등급 + 전설 손님 만족). 회차 기록은 세이브와 따로 저장(`dungeon_guild_story_meta`).
- **배속**: 1회차는 1배속 고정, 클리어 후(2회차부터) 2▶·4▶ 해금.
- **영웅**: 영웅마다 필요 협회 등급(`heroes.js` → `req.rank`: D·C·B·A·S) + 명성 + 시설 조건. 소개·초대장도 등급 전엔 불가. 영웅은 전용 18×20 도트(`charbase.js` 의 `fixed: true` 베이스, 고유 팔레트·무기 포함).
- **용병 직업 해금**: 처음엔 전사만. `classes.js` 의 `unlock: { type: "mercSat", cls, happy }` — 그 직업 용병을 happy 명 만족시키면 다음 직업 등장 (용병 만족도는 `guests.js` → `satisfaction.mercGainMult` 배로 천천히 오름).
- **용병단 창**: 🛡️ 소속 · 🍺 방문 · 📖 직업 탭. 목록에서 고르면 초상화 + 스탯창(전투력 기여도). 토벌 편성에도 스탯과 파티 합계 표시.
- **초보자 안내**: 튜토리얼 11단계(설명 + 직접 해 보기, 해낸 단계는 자동 통과) · 상단 [❓ 안내서] 9개 주제 · 안내서에서 튜토리얼 다시 보기.

## 자주 하는 작업

- **수치 조정**: `data/*.js`만 고치고 새로고침. (`'=' 뒤는 순수 JSON` — 큰따옴표, 마지막 항목 뒤 쉼표 금지, 주석 금지)
  - 손님 오는 속도: `config.js` → `guestFlow.baseSec`(클수록 느림) · `minSec` · `maxBase`/`maxPerFacility`(최대 동시 손님)
  - 만족도 난이도: `guests.js` → `satisfaction` (useGain · missPenalty · happyAt)
- **새 손님 추가**: `guests.js` 의 `guestTypes` 에 항목 추가. 모습은 `bases` 에 `charbase.js` 도트 id를 적음 (옷 색 clothColors · 머리 색 hairColors 는 선택).
  - 욕구는 기본 6종(drink·shop·sleep·quest·bath·train) 외에 `"tag:시설태그"` 도 됨 (예: tag:food 🍖 · tag:entertainment 🎲 · tag:mana ✨ · tag:luxury 💎 · tag:intel 📰 · tag:nature 🌿) — 아이콘은 needIcons 에 추가.
- **새 캐릭터 도트**: `charbase.js` 의 `bases` 에 16줄×16칸 추가. 글자 뜻은 keys/roles 참고 (h·H·d 머리, s·S 피부, e 눈, t·T 윗옷, p·P 아랫옷, k·K 가죽, m·M 금속, g 금, w 흰색, o 신발…). 머리·윗옷·아랫옷 글자는 사람마다 색이 바뀜.
- **새 시설 추가**: `facilities.js`에 항목 추가 → 그림은 `js/bake.js`의 `bakeRoom()` 분기 또는 `data/art.js`.
- **수정 후 검사**: 게임 상단 `{} 데이터` → 무결성 검사에서 없는 ID 참조를 바로 확인할 수 있어요.
- **밸런스 시뮬레이션**: `tools\serve.ps1` 로 게임을 연 뒤 브라우저 콘솔에서
  `await import('/tools/balance_sim.js'); console.table((await BalanceSim.run({ minutes: 180 })).rows)`
  → 자동 플레이어가 실제 게임 규칙으로 플레이하며 실제 시간(분)별 해금률·골드·등급을 표로 보여줘요 (그 탭의 세이브는 건드리지 않음).
  - 현재 목표(1회차, 자동 플레이어 기준): 1시간 ≈47% · 2시간 ≈68% · 4시간 ≈79% · 6시간 ≈94% 해금, S등급(클리어) ≈6시간 50분 → 사람 플레이 기준 약 8시간
  - 2회차 시뮬레이션: `BalanceSim.run({ run: 2, minutes: 600 })`
- **Tailwind 클래스를 새로 썼다면**: `npm install` 후 `npm run css`. (안 하면 새 클래스가 적용되지 않음 — 급하면 style="" 인라인으로)

## AI로 수정할 때 팁

파일 전체를 다시 쓰게 하지 말고, **고칠 파일 하나만** 주고 "이 파일만 수정해서 전체를 출력해줘"라고 요청하세요.
`data/art.js` 는 그림 데이터라 매우 크니 AI에게 통째로 주지 마세요.
