#!/usr/bin/env python3
"""쪼개진 소스(index.html + css/ + data/*.js + js/*.js)를 HTML 한 파일로 합칩니다.

사용법 (프로젝트 폴더에서):
    python3 tools/build.py

결과: dist/dungeon_guild_story.html  — 파일 하나로 옮기거나 공유할 때 사용
(평소엔 index.html 을 바로 더블클릭하면 되므로 꼭 돌릴 필요는 없습니다)
외부 라이브러리 없이 파이썬 기본 기능만 씁니다.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'dist' / 'dungeon_guild_story.html'


def read(rel):
    return (ROOT / rel).read_text(encoding='utf-8')


def list_from_loader(name):
    """loader.js 의 DATA_FILES / SCRIPT_FILES 목록을 그대로 읽어 순서를 맞춘다."""
    m = re.search(name + r"\s*=\s*\[(.*?)\]", read('js/loader.js'), re.S)
    if not m:
        sys.exit(f'loader.js 에서 {name} 목록을 찾지 못했습니다')
    return re.findall(r"'([^']+)'", m.group(1))


def main():
    html = read('index.html')

    # 1) 데이터: JSON 문법 검사 후 하나로 묶기
    data = {}
    for name in list_from_loader('DATA_FILES'):
        text = read(f'data/{name}.js')
        m = re.search(r'^GAME_DATA\.' + name + r'\s*=', text, re.M)
        if not m:
            sys.exit(f'❌ data/{name}.js 에서 "GAME_DATA.{name} =" 줄을 찾지 못했습니다')
        try:
            data[name] = json.loads(text[m.end():].strip().rstrip(';'))
        except json.JSONDecodeError as e:
            sys.exit(f'❌ data/{name}.js 문법 오류 (\'=\' 뒤는 순수 JSON이어야 함): {e}')
    data_js = 'window.GAME_DATA = ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';'

    # 2) 스크립트: 순서대로 이어 붙여 하나의 함수 범위로 감싼다
    parts = []
    for src in list_from_loader('SCRIPT_FILES'):
        parts.append(f'// ===== {src} =====\n' + read(src).replace("'use strict';", '', 1))
    game_js = "(() => {\n'use strict';\n" + '\n'.join(parts) + '\n})();'
    if '</script' in game_js or '</script' in data_js:
        sys.exit('❌ 코드나 데이터에 </script 문자열이 있어 합칠 수 없습니다')

    start, end = '<!-- GAME_SCRIPTS_START', '<!-- GAME_SCRIPTS_END -->'
    a, b = html.index(start), html.index(end) + len(end)
    html = html[:a] + f'<script>\n{data_js}\n</script>\n  <script>\n{game_js}\n</script>' + html[b:]

    # 3) 로컬 CSS 인라인 (외부 CDN 링크는 그대로 둠)
    def inline_css(m):
        return '<style>\n' + read(m.group(1)) + '</style>'
    html = re.sub(r'<link rel="stylesheet" href="(css/[^"]+)"\s*/>', inline_css, html)

    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(html, encoding='utf-8')
    print(f'✅ {OUT.relative_to(ROOT)} 생성 ({len(html) // 1024} KB, 데이터 {len(data)}개 · 스크립트 {len(parts)}개)')


if __name__ == '__main__':
    main()
