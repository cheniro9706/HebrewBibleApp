# Feature Gap Analysis — Hebrew Bible App

**Date:** 2026-04-06
**Scope:** Korean Bible app with Hebrew/Greek interlinear study features (offline-first, React Native/Expo)

---

## 1. Current App State

### Navigation Structure (Stack Navigator)
```
Home → BookList (Old/New Testament) → ChapterList → VerseList → VerseDetail
                                                               → Info
```

### Implemented Features

| # | Feature (KO) | Feature (EN) | Notes |
|---|---|---|---|
| 1 | 홈 화면 (구약/신약 선택) | Home screen with testament selection | 2-card layout |
| 2 | 66권 책 목록 | All 66 books list | `bookNames.js` maps ID → KO name |
| 3 | 장 그리드 선택 | Chapter grid selector | Dynamic chapters/book |
| 4 | 한국어 번역 표시 | Korean translation display | `bible-ko.json` |
| 5 | 직역 토글 | Literal translation toggle | `bible-literal.json` |
| 6 | 히브리어/그리스어 인터리니어 | Hebrew/Greek interlinear | Per-book lazy-loaded JSON |
| 7 | 단어별 뜻 표시 | Per-word meaning display | Horizontal scrollable |
| 8 | 단어 상세 모달 (품사/Strong's) | Word detail modal | Shows translit, morph, Strong's |
| 9 | 이전/다음 장 이동 | Prev/Next chapter navigation | Bottom bar |
| 10 | BibleHub 강해 링크 | External commentary link | Opens browser |
| 11 | 다크 테마 UI | Dark theme UI | Hardcoded in `theme.js` |
| 12 | 데이터 존재 여부 표시 | "준비중" placeholder | For missing book data |
| 13 | 정보/라이선스 화면 | Info/License screen | - |

### Tech Stack
- React Native 0.81.5 / Expo 54 / React 19
- React Navigation 7 (native-stack)
- No AsyncStorage installed (needs add)
- No backend — fully offline

---

## 2. Standard Bible App Features (Research)

Based on YouVersion, Olive Tree, Logos, Bible Gateway, BibleProject, 다번역성경찬송 (Korean):

### A. Reading Experience
- Adjustable font size / font family
- Light/Dark/Sepia themes
- Line height & margin adjustment
- Reading mode (distraction-free)
- Full-chapter continuous reading
- Red letters (words of Jesus)
- Verse-by-verse vs paragraph view

### B. Study Tools
- Highlights (multi-color)
- Notes (per-verse)
- Bookmarks
- Cross-references
- Strong's dictionary lookup
- Commentaries (embedded)
- Word study / concordance
- Parallel translations side-by-side

### C. Navigation
- Last-read position memory (**user's top request**)
- Reading history / recently viewed
- Verse jump (direct reference input)
- Full-text search
- Book/chapter/verse picker shortcut
- Swipe between chapters

### D. Social / Sharing
- Verse image generator (shareable cards)
- Copy verse text
- Share to social apps
- Community highlights

### E. Discovery
- Verse of the day
- Reading plans (30-day, 1-year, topical)
- Topical index
- Daily devotions
- Bible in a year tracker

### F. Data
- Multiple translations (KRV, NIV, ESV, 개역개정, 새번역...)
- Audio Bible / TTS
- Commentary integration
- Dictionaries / maps

### G. Sync / Backup
- Cloud sync of notes/highlights
- Export notes
- Multi-device

### H. Accessibility
- TTS (text-to-speech)
- High contrast
- Screen reader support

---

## 3. Gap Analysis — Missing Features (Sorted by Priority)

| # | Feature (KO) | Feature (EN) | Priority | Complexity | Value | Deps |
|---|---|---|---|---|---|---|
| 1 | 읽은 위치 기억 | Reading position memory | **High** | Easy | 5 | AsyncStorage |
| 2 | 북마크 | Bookmarks | High | Easy | 5 | AsyncStorage |
| 3 | 폰트 크기 조절 | Font size adjustment | High | Easy | 5 | AsyncStorage, Context |
| 4 | 검색 (전문 검색) | Full-text search | High | Medium | 5 | Index on bible-ko.json |
| 5 | 하이라이트 | Verse highlights (colors) | High | Medium | 5 | AsyncStorage |
| 6 | 개인 메모 | Personal notes per verse | High | Medium | 4 | AsyncStorage |
| 7 | 구절 복사 | Copy verse to clipboard | High | Easy | 4 | expo-clipboard |
| 8 | 구절 공유 | Share verse (text/image) | High | Medium | 4 | expo-sharing |
| 9 | 최근 본 | Recently viewed history | Medium | Easy | 4 | AsyncStorage |
| 10 | 구절 바로가기 | Verse jump (quick ref input) | Medium | Easy | 4 | None |
| 11 | 스와이프 장 이동 | Swipe between chapters | Medium | Easy | 3 | react-native-gesture-handler |
| 12 | 오늘의 말씀 | Verse of the day | Medium | Easy | 4 | Date-based selection |
| 13 | 읽기 진도 체크 | Reading progress tracker | Medium | Medium | 3 | AsyncStorage |
| 14 | 성경 통독표 | Reading plans (1-yr, etc.) | Medium | Medium | 3 | JSON plan + storage |
| 15 | 화면 테마 (밝게/어둡게/세피아) | Theme switcher | Medium | Easy | 3 | Context |
| 16 | 줄 간격/여백 조절 | Line-height/margin | Low | Easy | 2 | Settings context |
| 17 | TTS 음성 듣기 | Text-to-speech audio | Low | Medium | 3 | expo-speech |
| 18 | 병행 번역 비교 | Parallel translations | Low | Hard | 4 | Additional translation JSON |
| 19 | 상호 참조 | Cross-references | Low | Hard | 3 | Cross-ref dataset |
| 20 | Strong's 단어 검색 | Strong's word search/concordance | Low | Hard | 3 | Reverse index |
| 21 | 주제별 성경 찾기 | Topical index | Low | Medium | 2 | Curated JSON |
| 22 | 백업/내보내기 | Export highlights/notes | Low | Easy | 2 | JSON export, Share API |
| 23 | 원문 폰트 크기 별도 | Separate original-lang font size | Low | Easy | 2 | Settings |
| 24 | 단어 상세 외부링크 (BDB/LSJ) | External lexicon link from modal | Low | Easy | 2 | Linking |

---

## 4. Top 10 Missing Features — Detailed Specs

### #1 읽은 위치 기억 (Reading Position Memory) — **TOP PRIORITY**

**User story:** "When I reopen the app, I want to continue where I left off."

**Implementation:**
- Install `@react-native-async-storage/async-storage`.
- Create `src/utils/storage.js` with helpers:
  - `saveLastPosition({ bookId, bookName, chapter, testament, verse? })`
  - `getLastPosition()`
- Hook into `VerseListScreen` — call `saveLastPosition` inside a `useEffect` on mount (and whenever chapter changes via `goToChapter`).
- In `HomeScreen`:
  - On mount, read last position via `useEffect`.
  - If position exists, render a "이어읽기" resume card above the testament cards:
    ```
    ┌──────────────────────────────┐
    │ 이어읽기                      │
    │ 창세기 3장                    │
    │ [계속 읽기 →]                 │
    └──────────────────────────────┘
    ```
  - Tap → `navigation.navigate('VerseList', {...lastPosition})`.
- Optional: also store scroll offset so user returns to exact verse.

**Storage keys:** `@bible:lastPosition` (JSON)

**Acceptance criteria:**
- Closing app in Genesis 3, reopening → Home shows "창세기 3장 이어읽기".
- Tapping resumes at correct chapter.
- First launch (no stored position) → no resume card shown.

**Est. effort:** 2–3 hours.

---

### #2 북마크 (Bookmarks)

- Long-press verse in `VerseListScreen` → action sheet with "북마크 추가".
- New `BookmarksScreen` accessible from Home.
- Storage key `@bible:bookmarks` — array of `{ bookId, chapter, verse, text, createdAt }`.
- Toggle bookmark state with filled/outline icon next to verse number.

### #3 폰트 크기 조절 (Font Size)

- `SettingsScreen` with slider (sizes: 14, 16, 18, 20, 22, 24).
- `SettingsContext` wraps app, persists to AsyncStorage (`@bible:settings`).
- Replace hardcoded `FONTS.sizeLarge` in `verseText` with context value.

### #4 검색 (Full-Text Search)

- `SearchScreen` accessible from Home header.
- Build search index at app-start (iterate `bible-ko.json` once, normalize Korean text, cache).
- Results list: `창 1:1 — 태초에 하나님이...` tappable → jumps to verse.
- Consider simple `.includes()` Korean search first; upgrade to tokenized index later.

### #5 하이라이트 (Highlights)

- Long-press verse → color picker (yellow, green, blue, pink, red).
- Storage key `@bible:highlights` — `{ [bookId_chapter_verse]: color }`.
- Apply background color to verse text in `VerseListScreen`.
- `HighlightsScreen` to review all.

### #6 개인 메모 (Notes)

- Long-press verse → "메모 추가" → modal with TextInput.
- Storage key `@bible:notes` — `{ [bookId_chapter_verse]: { text, updatedAt } }`.
- Show note icon next to verse number when note exists.
- `NotesScreen` to browse.

### #7 구절 복사 (Copy Verse)

- Install `expo-clipboard`.
- Long-press verse → "복사".
- Copies formatted string: `"창세기 1:1 — 태초에 하나님이 천지를 창조하시니라"`.
- Toast/alert confirms.

### #8 구절 공유 (Share Verse)

- Use React Native `Share` API (no extra install for text).
- Long-press → "공유".
- Phase 2: generate verse image card via `react-native-view-shot` + `expo-sharing`.

### #9 최근 본 (Recently Viewed)

- Maintain LRU list (max 20) in AsyncStorage.
- Push entry on every chapter open.
- Display on Home below resume card.

### #10 구절 바로가기 (Verse Jump)

- Text input on Home or in header: "창1:1" / "요3:16".
- Parse Korean book abbreviations → navigate directly to VerseList.
- Lightweight parser using `BOOKS` array matching.

---

## 5. Quick-Win Implementation Order (Ship in 1–2 Weeks)

**Week 1 — Foundation + High-Value Easy Wins:**
1. Install AsyncStorage, create `src/utils/storage.js`.
2. **#1 Reading position memory** (highest user demand).
3. **#9 Recently viewed** (free once storage exists).
4. **#7 Copy verse** (trivial, high frequency use).
5. **#2 Bookmarks** (reuses long-press infra).

**Week 2 — Study Features:**
6. **#3 Font size** + `SettingsContext` + `SettingsScreen`.
7. **#5 Highlights** (extends long-press menu).
8. **#6 Notes** (extends long-press menu).
9. **#8 Share verse** (text only).
10. **#4 Search** (simple substring first).

---

## 6. Long-Term Roadmap

**Phase 3 (Month 2):**
- Verse of the day widget on Home
- Reading plans (1년 통독표)
- Theme switcher (light/sepia)
- Swipe gesture navigation
- Verse jump input

**Phase 4 (Month 3+):**
- TTS Korean reading
- Verse image generator
- Reading progress tracker (완독 도장)
- Parallel translations (requires additional data)
- Topical index
- Export/backup to file
- Cross-references dataset integration

**Phase 5 (Advanced):**
- Full Strong's concordance (reverse index by Strong's #)
- Commentary embedding (offline BDB/LSJ lite)
- Sync via user-provided cloud (Google Drive / Dropbox file export)

---

## 7. Notes on Scope Fit

This app's differentiator is **Korean + Hebrew/Greek interlinear study**. Missing features should reinforce that niche:
- **Prioritize study tools** (notes, highlights, Strong's search) over social/cloud features.
- **Keep offline-first** — no cloud sync needed in MVP; file-based export is sufficient.
- **Leverage existing interlinear data** — e.g., "tap Strong's # in modal → list all occurrences across Bible" would be unique vs. competing Korean apps.
