# LXX OT Conversion — Final Report (Iterations 8-9)

## Summary

All **39 Protestant Old Testament books** converted from Hebrew to the
Rahlfs-1935 Septuagint (LXX) Greek text, tagged with Strong's G-numbers,
Robinson-style morphology, and Korean meanings derived from the NT
interlinear Korean lexicon.

## Aggregate Coverage — 39/39 OT Books

| Metric | Value |
|---|---|
| Books | 39 |
| Chapters | 930 |
| Verses | 23,150 |
| Total Greek words tagged | 477,406 |
| Clean Korean meanings | 445,551 |
| **Overall coverage** | **93.33%** |

(Clean = has Hangul, no English leakage.)

## Iteration 8 — Minor Prophets (Just Completed)

Downloaded 12 OSSP LxxLemmas files (`Hos`, `Mic`, `Amos`, `Joel`, `Jonah`,
`Obad`, `Nah`, `Hab`, `Zeph`, `Hag`, `Zech`, `Mal`). Offsets taken from
`scripts/extra/Everse.csv` col1. Rahlfs LXX minor-prophet order (verified
by line position in Everse.csv):

```
Hos → Mic → Amos → Joel → Jonah → Obad → Nah → Hab → Zeph → Hag → Zech → Mal
```

| Book | OSSP stem | Offset | First word | Verses | Words | Coverage |
|---|---|---|---|---|---|---|
| Hosea     | Hos   | 483,544 | λόγος  | 197 | 3,941 | 94.57% |
| Micah     | Mic   | 487,485 | καὶ    | 105 | 2,368 | 93.88% |
| Amos      | Amos  | 489,853 | λόγοι  | 146 | 3,210 | 94.02% |
| Joel      | Joel  | 493,063 | λόγος  |  73 | 1,580 | 95.13% |
| Jonah     | Jonah | 494,643 | καὶ    |  48 | 1,090 | 96.79% |
| Obadiah   | Obad  | 495,733 | ὅρασις |  21 |   472 | 94.07% |
| Nahum     | Nah   | 496,205 | λῆμμα  |  47 |   937 | 91.46% |
| Habakkuk  | Hab   | 497,142 | τὸ     |  56 | 1,105 | 93.85% |
| Zephaniah | Zeph  | 498,247 | λόγος  |  53 | 1,223 | 94.19% |
| Haggai    | Hag   | 499,470 | ἐν     |  38 |   947 | 95.25% |
| Zechariah | Zech  | 500,417 | ἐν     | 211 | 4,963 | 96.11% |
| Malachi   | Mal   | 505,380 | λῆμμα  |  55 | 1,416 | 96.75% |

All 12 first-word checks match printed Rahlfs LXX exactly.

Chapter-count notes:
- **Joel**: LXX has 4 chapters (MT 2:28-32 = LXX 3:1-5)
- **Malachi**: LXX has 3 chapters (MT ch 4 = LXX 3:19-24)
- **Obadiah**: single chapter (21 verses), OSSP key format `Obad.1.N`

Conversion script: `scripts/convert-minor-prophets-lxx.js`.

## Iteration 9 — Meaning Fixes Applied Across All 39 Books

Re-ran `scripts/apply-lxx-meaning-fixes.js` on the full LXX directory:

- Files processed: **39**
- Total empty meanings filled: **17** (pronoun oblique cases)
- Total English-leakage meanings replaced: **93**
- Summary: `scripts/lxx-meaning-fixes-applied.json`

Coverage per book after fixes: see the full table above.

### Books below 90% (need more Korean glosses)
- 1Chronicles (84.21%) — genealogy-heavy
- Ezra (87.72%), Nehemiah (89.71%)
- SongOfSolomon (88.05%)

These are dominated by transliterated Hebrew proper names (which have no
NT Greek equivalent) and rare LXX-only vocabulary.

## Lowest missing-G# counts (iter 8 books)
Missing-G# counts for minor prophets are 1–5 per book — the pronoun
cluster already patched plus a handful of LXX hapax. A future iteration
could push coverage to 97%+ by curating ~30 more gloss entries.

## Output Files

All 39 books saved to `src/data/interlinear-lxx/{BookName}.json`:
1Chronicles, 1Kings, 1Samuel, 2Chronicles, 2Kings, 2Samuel, Amos, Daniel,
Deuteronomy, Ecclesiastes, Esther, Exodus, Ezekiel, Ezra, Genesis, Habakkuk,
Haggai, Hosea, Isaiah, Jeremiah, Job, Joel, Jonah, Joshua, Judges,
Lamentations, Leviticus, Malachi, Micah, Nahum, Nehemiah, Numbers, Obadiah,
Proverbs, Psalms, Ruth, SongOfSolomon, Zechariah, Zephaniah.

Stats:
- `scripts/lxx-minor-prophets-stats.json` — iter 8 per-book stats
- `scripts/lxx-aggregate-stats.json` — full 39-book aggregate
- `scripts/lxx-meaning-fixes-applied.json` — iter 9 fix log
