// music.js — 배경음(칩튠) 악보. js/audio.js 가 WebAudio로 연주합니다.
//  · bpm: 빠르기 (한 칸 = 8분음표)
//  · chords: 마디마다 화음 (C, Am, Bb, G#m, E7 …) — 베이스·반주는 이 화음으로 자동 생성
//  · lead: 주선율. 한 칸에 음 하나 (C5, F#4, Bb4), '-' = 앞 음 늘이기, '.' = 쉼표, '|' = 마디 구분(무시)
//  · drums: k 킥 · s 스네어 · h 하이햇 · '.' 쉼 (한 마디 패턴이 끝까지 반복)
//  · bass: oompah(쿵짝) · drive(8분 질주) · arp(분산) · march(행진)
//  · harm: offbeat(뒷박 화음) · arp(분산) · pad(길게) · none
//  · vol: 곡 전체 음량 배율
GAME_DATA.music = {
  "playlists": {
    "guild": ["guild_day", "guild_tavern"]
  },
  "tracks": {
    "title": {
      "name": "미궁 앞의 노을", "bpm": 88, "bass": "arp", "harm": "pad", "vol": 0.9,
      "chords": ["Am", "F", "C", "G", "Am", "F", "G", "E"],
      "lead": "E5 - - D5 C5 - B4 - | A4 - - - C5 - F5 - | E5 - - D5 E5 - G5 - | D5 - - - - - . . | E5 - - D5 C5 - B4 - | A4 - C5 - F5 - E5 - | D5 - B4 - G4 - D5 - | E5 - - - - - . .",
      "drums": "k . . . h . . ."
    },
    "guild_day": {
      "name": "길드의 아침", "bpm": 116, "bass": "oompah", "harm": "offbeat",
      "chords": ["C", "Am", "F", "G", "C", "Am", "G", "C", "F", "G", "Em", "Am", "Dm", "G", "C", "G"],
      "lead": "C5 . E5 . G5 - E5 . | A5 - G5 . E5 - C5 . | D5 . F5 . A5 - G5 F5 | E5 - D5 - - - . . | C5 . E5 . G5 - C6 . | B5 - A5 . G5 - E5 . | D5 - B4 . G4 - B4 . | C5 - - - - - . . | A4 . C5 . F5 - E5 . | D5 . G4 . B4 - D5 . | E5 - G5 - B5 - G5 . | A5 - - - E5 - . . | F5 . E5 . D5 . A4 . | B4 - D5 - G5 - F5 . | E5 - G5 - C6 - B5 . | A5 - G5 - F5 - D5 .",
      "drums": "k . h . s . h h"
    },
    "guild_tavern": {
      "name": "선술집의 오후", "bpm": 96, "bass": "oompah", "harm": "arp", "vol": 0.95,
      "chords": ["F", "Dm", "Bb", "C", "F", "Dm", "Gm", "C", "Bb", "C", "Am", "Dm", "Gm", "C", "F", "F"],
      "lead": "C5 - A4 - F4 - A4 C5 | D5 - - - A4 - F4 - | D5 - C5 - Bb4 - D5 - | C5 - - - G4 - - - | A4 - C5 - F5 - E5 - | D5 - F5 - A5 - - - | G5 - F5 - D5 - Bb4 - | C5 - - - - - . . | F5 - D5 - Bb4 - D5 - | E5 - C5 - G4 - C5 - | E5 - - D5 C5 - A4 - | F5 - - - D5 - A4 - | Bb4 - D5 - G5 - F5 - | E5 - G5 - C6 - Bb5 - | A5 - - - F5 - C5 - | F5 - - - - - . .",
      "drums": "k . h . s . h ."
    },
    "battle": {
      "name": "토벌 개시", "bpm": 148, "bass": "drive", "harm": "offbeat", "vol": 0.95,
      "chords": ["Am", "Am", "F", "G", "Am", "Am", "F", "E", "Dm", "Dm", "Am", "Am", "F", "G", "E", "E"],
      "lead": "A4 . A4 C5 E5 - D5 C5 | B4 - C5 - A4 - E4 - | F4 . F4 A4 C5 - B4 A4 | B4 - D5 - G5 - - - | A5 . A5 G5 E5 - C5 D5 | E5 - D5 - C5 - B4 - | C5 - D5 - E5 - F5 - | G#5 - - - E5 - B4 - | D5 - F5 - A5 - - - | G5 F5 E5 - D5 - A4 - | C5 - E5 - A5 - - - | G5 E5 C5 - A4 - - - | F5 - E5 - D5 - C5 - | D5 - C5 - B4 - G4 - | G#4 - B4 - E5 - G#5 - | B5 - - - E5 - . .",
      "drums": "k h s h k k s h"
    },
    "boss": {
      "name": "미궁의 주인", "bpm": 160, "bass": "drive", "harm": "offbeat", "vol": 0.95,
      "chords": ["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Gm", "A"],
      "lead": "D5 D5 F5 D5 A5 - G#5 - | F5 - D5 - Bb4 - D5 - | G5 - Bb5 - A5 - G5 - | C#5 - E5 - A5 - - - | D6 - C6 - A5 - F5 - | F5 - G5 - Bb5 - A5 - | G5 - F5 - E5 - D5 - | C#5 - - - A4 - E5 -",
      "drums": "k k s h k k s s"
    },
    "ceremony": {
      "name": "협회 시상식", "bpm": 100, "bass": "march", "harm": "pad",
      "chords": ["C", "F", "C", "G", "F", "G", "C", "C"],
      "lead": "G4 - C5 - E5 - G5 - | A5 - - - F5 - - - | G5 - E5 - C5 - E5 - | D5 - - - - - . . | C5 - F5 - A5 - C6 - | B5 - - - D5 - G5 - | C6 - G5 - E5 - G5 - | C6 - - - - - . .",
      "drums": "k . s s k . s ."
    }
  }
};
