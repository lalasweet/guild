도트 그림 원본(PNG)을 두는 폴더입니다. (예전 작업 폴더 dungeon-guild-story 에서 옮겨 옴, 2026-12-04)
게임은 이 PNG를 직접 읽지 않습니다. data\art.js 에 같은 그림이 base64 글자로 들어 있습니다.
(2026-12-04 확인: 여기 PNG 74장 = 지금 art.js 안의 그림과 바이트까지 동일)

- facilities\   시설 그림: 시설id_bg.png (방 전체), 시설id_fg.png (캐릭터 앞을 가리는 층, 선택)
- decorations\  장식 그림: 장식id.png (투명 배경)
- world\        하늘(sky) · 암반(rock_구역) · 빈 방(empty_구역) · 1층 지상 꾸밈(ground_…)
- art_src\      AI 원화 시트(sheet_01~19, 25~28.jpg) · 생성 프롬프트(PROMPTS.md) · 캐릭터 레퍼런스(ref\)

그림을 새로 만들거나 고칠 때:
1) tools\devserver.ps1 실행 → http://localhost:8765/tools/pixelizer.html (도트 변환기)
   [📁 assets에 바로 저장] 버튼으로 이 폴더에 PNG 저장
2) 그 PNG를 base64로 바꿔 data\art.js 의 해당 항목에 넣어야 게임에 반영됩니다.
   (도트 변환기 안내문은 "경로를 적으세요"라고 나오지만, 지금 build.ps1 은 경로를 그림으로 바꿔 주지 않음)
