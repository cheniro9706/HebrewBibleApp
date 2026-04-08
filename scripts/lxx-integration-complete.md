# LXX Integration Complete (Iteration 10)

## What was done

The app's OT interlinear data (39 books) has been swapped from the
Hebrew MT (Westminster Leningrad Codex) to the Rahlfs-1935 Greek
Septuagint (LXX). NT data (27 books) is untouched.

## File operations

### 1. Backup

Copied: `src/data/interlinear/` → `src/data/interlinear-hebrew-backup/`
(66 files — 39 OT + 27 NT). The backup directory remains on disk so the
Hebrew interlinear can be restored at any time.

### 2. OT data swap (39 files replaced)

Source: `src/data/interlinear-lxx/{BookName}.json`
Target: `src/data/interlinear/{BookName}.json` (overwritten)

Books swapped:
Genesis, Exodus, Leviticus, Numbers, Deuteronomy, Joshua, Judges, Ruth,
1Samuel, 2Samuel, 1Kings, 2Kings, 1Chronicles, 2Chronicles, Ezra,
Nehemiah, Esther, Job, Psalms, Proverbs, Ecclesiastes, SongOfSolomon,
Isaiah, Jeremiah, Lamentations, Ezekiel, Daniel, Hosea, Joel, Amos,
Obadiah, Jonah, Micah, Nahum, Habakkuk, Zephaniah, Haggai, Zechariah,
Malachi.

NT files (Matthew → Revelation) unchanged.

### 3. Literal Bible regenerated

Regenerated `src/data/bible-literal.json` via `scripts/generate-literal.js`.

- Total verses: 31,091
- Verses with literal: 31,069 (99.93%)
- File size: 6.3 MB

## Verification — Before / After Examples

### Genesis 1:1

**Before (Hebrew MT):**
```
בְּרֵאשִׁ֖ית  בָּרָ֣א  אֱלֹהִ֑ים  ...
(처음/시작) (창조하다) (하나님)
```
Literal: "처음/시작 창조하다 하나님 ..."

**After (LXX Greek):**
```
ἐν       ἀρχῇ   ἐποίησεν       ὁ        θεὸς    ...
(~안에)  (시작) (만들다/하다)  (그관사) (하나님)
```
Literal: "~안에 시작 만들다/하다 그(관사) 하나님 그(관사) 하늘 그리고 그(관사) 땅"

### Matthew 1:1 (unchanged — NT)

```
Βίβλος    γενέσεως     Ἰησοῦ   ...
(책)      (족보/출생)  (예수)
```

### Strong's numbers

OT verses now carry **G-numbers** (Greek Strong's) instead of H-numbers
(Hebrew Strong's). Morphology is Robinson-style Greek (명사/동사/전치사
/관사/etc.) instead of Hebrew BHS morphology.

## Coverage (all 39 OT books, LXX Korean)

- Total Greek words: 477,406
- Clean Korean meanings: 445,551 (**93.33%**)
- Per-book range: 84.21% (1Chronicles, genealogy-heavy) — 96.79% (Jonah)

## UI considerations (flag for later update)

The app still references "히브리어" in several places. Since the OT data
is now Greek (LXX), these labels should be updated in a future UI pass:

| File | Line | Current text | Suggested |
|---|---|---|---|
| `src/screens/HomeScreen.js` | 18 | `히브리어 성경` | `원어 성경` or `히브리어/헬라어 성경` |
| `src/screens/InfoScreen.js` | 24 | `히브리어 성경 텍스트` | `원어 성경 텍스트 (히브리어/LXX 헬라어)` |
| `src/screens/InfoScreen.js` | 36 | `히브리어 성경 앱` | `원어 성경 앱` |
| `src/screens/InfoScreen.js` | 63 | `히브리어 원문` | `LXX 헬라어 원문 (구약)` |
| `src/screens/InfoScreen.js` | 69 | `히브리어 형태소 분석` | `헬라어 형태소 분석` |
| `src/screens/VerseDetailScreen.js` | 106 | `isHebrew ? '히브리어 원문' : '그리스어 원문'` | `'헬라어 원문 (LXX / NT)'` |
| `src/screens/VerseListScreen.js` | 109 | comment only | n/a |

The `isHebrew` flag in `VerseDetailScreen.js` currently distinguishes
OT vs NT; since both are now Greek it can either be dropped or
repurposed as `isLXX` for cosmetic label differences (OT = LXX, NT =
Koine GNT).

Attribution needed in `InfoScreen.js` licenses section:
```
LXX 텍스트 및 태깅:
  - Rahlfs-1935 Septuagint (public domain)
  - Strong's / 형태소: Eliran Wong (CC-BY-SA)
  - 단어 정렬: Open Scriptures Septuagint Project (CC-BY-SA)
```

## Next steps

1. **UI labels** — update the 7 strings above.
2. **Attribution** — add LXX sources to `InfoScreen.js` licenses list.
3. **Rebuild APK/AAB** — `cd android && ./gradlew bundleRelease`
   (or `assembleRelease` for APK). Output in
   `android/app/build/outputs/bundle/release/` or `apk/release/`.
4. **Test on device** — verify LXX Greek renders correctly (Greek
   diacritics / combining characters) and that literal translations
   show Greek-derived Korean instead of Hebrew-derived.

## Rollback (if needed)

```bash
rm -rf src/data/interlinear
cp -r src/data/interlinear-hebrew-backup src/data/interlinear
node scripts/generate-literal.js
```
