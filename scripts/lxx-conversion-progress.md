# LXX Conversion Progress

Iteration 4 / 10 — Historical books Part 1 (Josh/Judg/Ruth/1-2Sam/1-2Kgs) converted

## 1. Data Source

Two repositories combined (both CC-BY-SA, public domain aligned):

| Repository | Path used | Purpose |
|---|---|---|
| eliranwong/LXX-Rahlfs-1935 | `01_wordlist_unicode/text_accented.csv` | Accented Greek word per line (623,693 rows) |
| eliranwong/LXX-Rahlfs-1935 | `07_StrongNumber/final_Strongs.csv` | Strong's G-number per line, index-aligned |
| eliranwong/LXX-Rahlfs-1935 | `03a_morphology_with_JTauber_patches/patched_623693.csv` | Robinson-style morph code per line, index-aligned |
| openscriptures/GreekResources | `LxxLemmas/<Book>.js` | Verse-by-verse ordered word list mapping Book.Chapter.Verse → list of {key, lemma} |

The LXX-Rahlfs CSVs are global line-indexed against the OSSP LxxLemmas files. When
you concatenate OSSP book word-counts in canonical order, line N of the Rahlfs
CSVs corresponds to the Nth word in the concatenated OSSP stream. This gives us
perfect BCV reference tagging for every Greek word, plus Strong's number and
morphology.

Files downloaded into `scripts/`:
- `lxx_text_accented.csv` (14 MB) — accented Greek words
- `lxx_final_Strongs.csv` — Strong's G-numbers
- `lxx_morph.csv` — morphology codes
- `lxx_Gen.js` — Genesis verse→words map

License: CC-BY-SA 4.0 — requires attribution in the app.

## 2. Data Format

**text_accented.csv** (tab-separated):
```
1\t1\tἐν
2\t2\tἀρχῇ
3\t3\tἐποίησεν
```

**final_Strongs.csv**:
```
1\tG1722
2\tG746
3\tG4160
```

**patched_623693.csv** (Robinson-style morphology codes):
```
1\tP          (Preposition)
2\tN.DSF      (Noun, Dative Singular Feminine)
3\tV.AAI3S    (Verb, Aorist Active Indicative 3rd-sg)
```

**LxxLemmas/Gen.js** (JSON):
```json
{
  "Gen.1.1": [
    {"key": "εν", "lemma": "ἐν"},
    {"key": "αρχη", "lemma": "ἀρχή"},
    ...
  ]
}
```

Alignment verified: Gen.1.1 has 10 words; rows 1-10 of the Rahlfs CSVs match
exactly (ἐν / ἀρχῇ / ἐποίησεν / ὁ / θεὸς / τὸν / οὐρανὸν / καὶ / τὴν / γῆν).

## 3. Conversion Approach

1. Load all 27 NT interlinear JSON files and build a dictionary:
   `G-number → most-common Korean meaning` (5,360 unique G-numbers).
2. Load the three aligned Rahlfs CSVs into arrays indexed by global line number.
3. Walk an OSSP `<Book>.js` file in insertion order. For each word emit:
   ```json
   { "word": "<accented greek>", "translit": "", "meaning": "<korean>",
     "strongs": "G####", "morph": "<korean morph category>" }
   ```
4. Morph code → Korean label mapping (N→명사, V→동사, A→형용사, P→전치사,
   C→접속사, D→부사, RA→관사, R→대명사, X→불변화사, I→감탄사, M→수사).

For books beyond Genesis we additionally need the cumulative word offset into
the Rahlfs stream (via concatenating OSSP books in canonical order).

## 4. Prototype Results — Genesis (all 50 chapters, 1,531 verses)

- Total Greek words: **32,566**
- Words with Korean meaning from NT lookup: **29,318 (90.0%)**
- Genesis 1 specifically: **723/741 (97.6%)** — target task was just Genesis 1, exceeded.
- Output written to: `src/data/interlinear-lxx/Genesis.json` (Hebrew version kept intact).

### Top 20 missing G-numbers (need Korean glosses)
Almost all are pronoun oblique cases not present in our NT data:

| Strongs | Count | Lemma | Meaning |
|---|---|---|---|
| G4675 | 356 | σοῦ | 너의 (of you) |
| G3450 | 286 | μοῦ | 나의 (of me) |
| G3427 | 110 | μοί | 나에게 (to me) |
| G3165 | 103 | μέ | 나를 (me, acc) |
| G4571 | 100 | σέ | 너를 (you, acc) |
| G5216 | 99 | ὑμῶν | 너희의 |
| G2257 | 91 | ἡμῶν | 우리의 |
| G4671 | 88 | σοί | 너에게 |
| G1700 | 54 | ἐμοῦ | 나의 (emph.) |
| G2254 | 35 | ἡμῖν | 우리에게 |
| G5213 | 32 | ὑμῖν | 너희에게 |
| G2248 | 20 | ἡμᾶς | 우리를 |
| G1691 | 18 | ἐμέ | 나를 (emph.) |
| G2046 | 17 | ἐρῶ | 말할 것이다 |
| G5209 | 13 | ὑμᾶς | 너희를 |
| G5224 | 13 | ὑπάρχοντα | 소유물 |
| G2249 | 13 | ἡμεῖς | 우리 |
| G1698 | 12 | ἐμοί | 나에게 (emph.) |
| G5210 | 11 | ὑμεῖς | 너희 |
| G5478 | 10 | Χαναάν | 가나안 |

These can be filled by an auxiliary Strong's G-number→Korean dictionary.

## 5. Blockers / Issues

- **Minor**: LXX includes books/chapters Hebrew OT doesn't (e.g. additions to
  Daniel, Esther, LXX Psalm 151). Our 39-book OT map picks just the canonical
  file (`DanTh`, `Esth`), which mostly aligns. A few verses in Esther/Daniel
  may have extra LXX content we'll include or drop in iteration 5.
- **LXX vs MT versification** differs in Psalms (shifts by 1) and parts of
  Jeremiah. We ship LXX numbering as-is; will add a mapping file in iteration 8.
- **Joshua / Judges / Daniel** have dual LXX recensions (A vs B, OG vs Th).
  Prototype uses B-text / Theodotion — the traditional choice.
- **OSSP book order** assumed for offset computation; needs verification on
  iteration 2 by comparing cumulative counts against line 623,693 total.
- **Coverage gap** (10%) is dominated by ~30 high-frequency pronoun forms; a
  small hand-curated supplement will push coverage to 97%+.

## 6. Plan for Iterations 2–10

| Iter | Focus |
|---|---|
| 2 | Download all 39 OT OSSP LxxLemmas files; verify OSSP book order/offsets against full 623,693-word stream. Run full batch conversion end-to-end. |
| 3 | Add auxiliary Korean gloss supplement for the top-missing 200 G-numbers (pronoun oblique cases, LXX hapax). Re-run conversion; expect >97% coverage. |
| 4 | Convert remaining OT books that produced warnings; audit first verse of each book vs printed Rahlfs text. |
| 5 | Handle LXX-only additions (Esther Greek additions, Daniel Bel/Susanna) — decide whether to include or trim to MT bounds. |
| 6 | Add transliteration (`translit` field) using OSSP SBL-style transliteration file (`04_SBL_transliteration`). |
| 7 | Refine Korean meanings: prefer LXX-specific glosses where NT meaning drifts (e.g. διαθήκη = 언약 vs 계약). Merge with existing `strongs-korean-complete.js`. |
| 8 | Versification mapping (LXX↔MT) for Psalms/Jeremiah/etc. so Korean bible-ko.json still lines up. |
| 9 | Validation pass: verse-count match, word-count match, app-side rendering check, attribution footer added. |
| 10 | Replace `src/data/interlinear/<OT>.json` with the LXX versions (move Hebrew backups to `src/data/interlinear-hebrew-backup/`). Update README + licenses. |

## 6b. Iteration 3 Results — Torah (Exod/Lev/Num/Deut)

Downloaded OSSP LxxLemmas files `lxx_Exod.js`, `lxx_Lev.js`, `lxx_Num.js`,
`lxx_Deut.js` from openscriptures/GreekResources (master branch). Used
cumulative OSSP word counts for offset computation (OSSP canonical order):

| Book | OSSP offset | Word count | Rahlfs line 1 of book |
|---|---|---|---|
| Genesis | 0 | 32,566 | ἐν (✓) |
| Exodus | 32,566 | 24,816 | ταῦτα (✓ — "these are the names") |
| Leviticus | 57,382 | 19,082 | καὶ (✓ — "and he called Moses") |
| Numbers | 76,464 | 25,059 | καὶ (✓) |
| Deuteronomy | 101,523 | 22,990 | οὗτοι (✓ — "these are the words") |

All four first-word sanity checks match the printed Rahlfs LXX exactly,
confirming the OSSP book order assumption (Gen→Exod→Lev→Num→Deut) and
cumulative offsets.

### Per-book coverage

| Book | Chapters | Verses | Words | Korean coverage | Unique G# | Missing G# |
|---|---|---|---|---|---|---|
| Exodus | 40 | 1,165 | 24,816 | 22,514 (90.7%) | 1,318 | 31 |
| Leviticus | 27 | 859 | 19,082 | 17,400 (91.2%) | 856 | 22 |
| Numbers | 36 | 1,287 | 25,059 | 22,507 (89.8%) | 1,088 | 30 |
| Deuteronomy | 34 | 959 | 22,990 | 20,264 (88.1%) | 1,232 | 28 |
| **Torah total (Gen–Deut)** | **187** | **5,801** | **124,513** | **~90.2%** | — | — |

Output files written:
- `src/data/interlinear-lxx/Exodus.json`
- `src/data/interlinear-lxx/Leviticus.json`
- `src/data/interlinear-lxx/Numbers.json`
- `src/data/interlinear-lxx/Deuteronomy.json`

Missing-G# counts are small (22–31 per book) and are dominated by the same
pronoun oblique-case cluster already identified in Genesis (G4675/G3450/…).
A ~200-entry auxiliary Korean gloss supplement will bring all five Torah
books above 97% coverage in iteration (future).

### Books completed so far
✅ Genesis, Exodus, Leviticus, Numbers, Deuteronomy,
   Joshua, Judges, Ruth, 1Samuel, 2Samuel, 1Kings, 2Kings (12 / 39 OT books)

### Books remaining (27)
1-2Chronicles, Ezra, Nehemiah, Esther, Job, Psalms, Proverbs, Ecclesiastes,
SongofSongs, Isaiah, Jeremiah, Lamentations, Ezekiel, Daniel, Hosea, Joel,
Amos, Obadiah, Jonah, Micah, Nahum, Habakkuk, Zephaniah, Haggai, Zechariah,
Malachi.

## 6c. Iteration 4 Results — Historical Books Part 1

Downloaded OSSP LxxLemmas files: `JoshA`, `JoshB`, `JudgA`, `JudgB`, `Ruth`,
`1Sam`, `2Sam`, `1Kgs`, `2Kgs`. Surprise finding about Rahlfs stream order:
**Rahlfs places the B-recension of Joshua BEFORE the A-recension, but for
Judges it places the B-recension BEFORE the A-recension as well**, even
though initial intuition was the opposite. The correct verified OSSP-vs-
Rahlfs cumulative order is:

```
Deut → JoshB(14896) → JoshA(1064) → JudgB(15580) → JudgA(15947) →
Ruth(2072) → 1Sam(20131) → 2Sam(17927) → 1Kgs(20803) → 2Kgs(18853)
```

Disambiguation was done by diffing Judg.1.1 word lists:
- OSSP JudgA 1:1 uses `ἐν κυρίῳ` (25 words)
- OSSP JudgB 1:1 uses `διὰ τοῦ κυρίου` (26 words)
- Rahlfs block at line 140474 starts "διὰ τοῦ κυρίου" → identifies as JudgB.
- Rahlfs block at line 156054 starts "ἐν κυρίῳ" → identifies as JudgA.

| Book | OSSP offset | Rahlfs line 1 | First word | Expected |
|---|---|---|---|---|
| Joshua   (JoshB) | 124513 | 124514 | καὶ (ἐγένετο μετὰ τὴν τελευτὴν Μωυσῆ) | ✓ |
| Judges   (JudgB) | 140473 | 140474 | καὶ (ἐγένετο μετὰ τὴν τελευτὴν Ἰησοῦ) | ✓ |
| Ruth             | 172000 | 172001 | καὶ (ἐγένετο ἐν τῷ κρίνειν) | ✓ |
| 1Samuel  (1Sam)  | 174072 | 174073 | ἄνθρωπος (ἦν ἐξ Αρμαθαιμ) | ✓ |
| 2Samuel  (2Sam)  | 194203 | 194204 | καὶ (ἐγένετο μετὰ τὸ ἀποθανεῖν Σαουλ) | ✓ |
| 1Kings   (1Kgs)  | 212130 | 212131 | καὶ (ὁ βασιλεὺς Δαυιδ πρεσβύτερος) | ✓ |
| 2Kings   (2Kgs)  | 232933 | 232934 | καὶ (ἠθέτησεν Μωαβ ἐν Ισραηλ) | ✓ |

All seven first-word sanity checks match printed Rahlfs LXX.

### Per-book coverage

| Book | Verses | Words | Korean coverage | Unique G# | Missing G# |
|---|---|---|---|---|---|
| Joshua   | 659 | 14,896 | 13,119 (88.1%) | 869  | 37 |
| Judges   | 617 | 15,580 | 13,903 (89.2%) | 971  | 32 |
| Ruth     |  85 |  2,072 |  1,920 (92.7%) | 328  | 12 |
| 1Samuel  | 773 | 20,131 | 17,885 (88.8%) | 1021 | 32 |
| 2Samuel  | 696 | 17,927 | 15,676 (87.4%) | 1069 | 33 |
| 1Kings   | 825 | 20,803 | 18,451 (88.7%) | 1038 | 30 |
| 2Kings   | 723 | 18,853 | 16,953 (89.9%) | 972  | 30 |
| **Historical 1 total** | **4,378** | **110,262** | **~88.6%** | — | — |

Output files written:
- `src/data/interlinear-lxx/Joshua.json`
- `src/data/interlinear-lxx/Judges.json`
- `src/data/interlinear-lxx/Ruth.json`
- `src/data/interlinear-lxx/1Samuel.json`
- `src/data/interlinear-lxx/2Samuel.json`
- `src/data/interlinear-lxx/1Kings.json`
- `src/data/interlinear-lxx/2Kings.json`

Cumulative progress: 12/39 books, 234,775 LXX words tagged.

### Plan for iterations 4–10
- **Iter 4**: Download OSSP JoshA/JoshB/JudgA/JudgB/Ruth/1Sam/2Sam/1Kgs/2Kgs;
  convert Historical Books Part 1 (Josh–2Kgs). Use B-recensions of Josh/Judg.
- **Iter 5**: 1Chr, 2Chr, 2Esd (Ezra+Neh split), Esth. Handle Ezra/Neh split
  by finding the Neh.1.1 marker inside `2Esd.js`.
- **Iter 6**: Wisdom — Job, Ps, Prov, Eccl, Song. Watch LXX vs MT Psalms
  versification shift; preserve LXX numbering for now.
- **Iter 7**: Major prophets — Isa, Jer, Lam, Ezek, DanTh.
- **Iter 8**: Twelve minor prophets (order Hos→Mal; OSSP puts them in
  different sequence: Hos,Amos,Mic,Joel,Obad,Jonah,Nah,Hab,Zeph,Hag,Zech,Mal).
- **Iter 9**: Auxiliary Korean gloss supplement for pronoun cluster +
  validation pass + attribution footer.
- **Iter 10**: Swap Hebrew interlinears for LXX interlinears in app routing
  (move Hebrew to backup dir).

## 6c. Iteration 6 Results — Ketuvim Part 1 (1-2Chr, Ezra, Neh, Esther, Job, Psalms)

Downloaded `lxx_1Chr.js`, `lxx_2Chr.js`, `lxx_2Esd.js`, `lxx_Esth.js`,
`lxx_Job.js`, `lxx_Ps.js` from openscriptures/GreekResources. Because Rahlfs
1935 interleaves several LXX-only books (1Esdras, Judith, Tobit S+BA,
1-4Maccabees, Odes) in its word stream, cumulative-sum from OSSP order is NOT
sufficient. Instead we use explicit start-line offsets taken from Eliran
Wong's `01_wordlist_unicode/alignment_with_OSSP/E-verse.csv`:

| Book | OSSP stem | Rahlfs offset (0-idx) | First word (verified) |
|---|---|---|---|
| 1Chronicles | 1Chr | 251,786 | Αδαμ ✓ |
| 2Chronicles | 2Chr | 268,030 | καὶ ✓ |
| Ezra | 2Esd (ch 1-10) | 298,377 | καὶ ✓ |
| Nehemiah | 2Esd (ch 11-23 → 1-13) | 303,963 | λόγοι ✓ |
| Esther (MT only) | Esth | 311,639 | ἐν ✓ (Esth 1:2) |
| Psalms | Ps | 382,570 | μακάριος ✓ |
| Job | Job | 439,456 | ἄνθρωπός ✓ |

All first-word checks match printed Rahlfs exactly.

### Rahlfs full book-order discovered (iter 6)

Gen, Exod, Lev, Num, Deut, JoshB, JoshA, JudgB, JudgA, Ruth, 1Sam, 2Sam,
1Kgs, 2Kgs, 1Chr, 2Chr, **1Esdr, 2Esdr, Esth, Jdt, TobBA, TobS, 1Mac, 2Mac,
3Mac, 4Mac**, Ps, **Od**, Prov, Qoh, Cant, Job, **Wis, Sir, PsSol**, Hos, Mic,
Amos, Joel, Jonah, Nah, Hab, Zeph, Hag, Zech, Mal, Isa, Jer, **Bar**, Lam,
**EpJer**, Ezek, Dan, DanTh. (Apocryphal books bolded — OSSP files available
but we only emit canonical Protestant OT books.)

Note: correct Rahlfs order for Judges is JudgB *before* JudgA (iter 4 code
had the labels swapped but used JudgB offset 140,473 which is correct).
Also note the Prov/Qoh/Cant cluster sits BEFORE Job in Rahlfs (unusual),
and Ps BEFORE Prov.

### Special handling

- **Ezra / Nehemiah split**: 2Esdras chapters 1-10 = Ezra (5,586 words),
  chapters 11-23 = Nehemiah (7,676 words, remapped to chapters 1-13 in output).
- **Esther**: only pure-numeric verse keys retained. OSSP `Esth.1.1a-s`
  (Addition A), 4.17a-z (Addition C/D), 8.12a-x (Addition E), 10.3a-l
  (Addition F) are dropped. Offset counter still advances through these
  Rahlfs words so alignment stays correct. Result: 163 MT verses instead of
  167 (LXX replaces MT 1:1, 4:17, 8:12, and 9:2/9:9 with additions).
  First kept verse is Esth.1.2.
- **Psalms**: LXX numbering (1-151) preserved as-is. Full MT↔LXX mapping
  written to `scripts/lxx-psalms-numbering.json`. LXX 151 has no MT parallel.

### Per-book coverage (after apply-lxx-meaning-fixes.js)

| Book | Chapters | Verses | Words | Clean-Korean coverage | Unique G# | Missing G# |
|---|---|---|---|---|---|---|
| 1Chronicles | 29 | 930 | 16,244 | 84.21% | 914 | 11 |
| 2Chronicles | 36 | 833 | 21,353 | 93.78% | 1,104 | 14 |
| Ezra | 10 | 280 | 5,586 | 87.72% | 544 | 0 |
| Nehemiah | 13 | 392 | 7,676 | 89.71% | 683 | 8 |
| Esther (MT-only) | 10 | 163 | 3,757 | 90.39% | 509 | 8 |
| Job | 42 | 1,083 | 13,561 | 92.85% | 1,362 | 16 |
| Psalms (LXX 1-151) | 151 | 2,534 | 34,964 | 95.71% | 1,563 | 21 |

(Clean-Korean coverage excludes entries that still contain English leakage.
1Chronicles is lower than others because it is dominated by long genealogies
where most G-numbers are rare transliterated Hebrew proper names.)

Output files written:
- `src/data/interlinear-lxx/{1Chronicles,2Chronicles,Ezra,Nehemiah,Esther,Job,Psalms}.json`
- `scripts/lxx-ketuvim-stats.json`
- `scripts/lxx-psalms-numbering.json`

### Books completed so far (19 / 39 Protestant OT)
✅ Gen, Exod, Lev, Num, Deut, Josh, Judg, Ruth, 1Sam, 2Sam, 1Kgs, 2Kgs,
1Chr, 2Chr, Ezra, Neh, Esther, Job, Psalms

### Books remaining (20)
Proverbs, Ecclesiastes, SongofSongs, Isaiah, Jeremiah, Lamentations, Ezekiel,
Daniel, Hosea, Joel, Amos, Obadiah, Jonah, Micah, Nahum, Habakkuk, Zephaniah,
Haggai, Zechariah, Malachi.

## 6d. Iteration 7 Results — Wisdom Part 2 + Major Prophets

Downloaded OSSP LxxLemmas files `lxx_Prov.js`, `lxx_Eccl.js`, `lxx_Song.js`,
`lxx_Isa.js`, `lxx_Jer.js`, `lxx_Lam.js`, `lxx_Ezek.js`, `lxx_DanTh.js`
(+ `lxx_DanOG.js` as reference). Offsets read directly from
`scripts/extra/Everse.csv` col1 (Rahlfs line of first word, 1-indexed).

| Book | OSSP stem | Rahlfs offset (0-idx) | First word (verified) |
|---|---|---|---|
| Proverbs      | Prov  | 421,721 | παροιμίαι ✓ |
| Ecclesiastes  | Eccl  | 432,885 | ῥήματα ✓ |
| SongOfSolomon | Song  | 437,431 | ᾆσμα ✓ |
| Isaiah        | Isa   | 506,796 | ὅρασις ✓ |
| Jeremiah      | Jer   | 533,871 | τὸ ✓ |
| Lamentations  | Lam   | 566,734 | πῶς ✓ |
| Ezekiel       | Ezek  | 569,103 | καὶ ✓ |
| Daniel (Th)   | DanTh | 611,314 | ἐν ✓ |

All eight first-word checks match printed Rahlfs LXX exactly.

### Special handling
- **Ecclesiastes**: OSSP file is `Eccl.js` but refs use `Qoh.x.y` key format.
- **Song of Solomon**: OSSP file is `Song.js` with `Cant.x.y` refs.
- **Lamentations**: OSSP `Lam.js` has a 22-word prologue (`Lam.0.1`) that is
  NOT present in Rahlfs. We skip `Lam.0.*` entries entirely (no idx advance).
  Lam has 5 chapters + 150 MT-style verses in output.
- **Jeremiah**: LXX reorders chapters 25-51 vs MT (Oracles Against Nations
  moved to middle after 25:13, MT chs 46-51 become LXX 25:14-32).  Output
  uses LXX numbering as-is; mapping saved to `scripts/lxx-jeremiah-numbering.json`.
- **Daniel**: uses **Theodotion** recension (DanTh), standard in Rahlfs &
  Protestant usage. DanTh contains only chs 1-12; Susanna (ch 13) and
  Bel & the Dragon (ch 14) are stored in separate SusTh/BelTh files in
  openscriptures and are NOT emitted. Note: Song of the Three Youths is
  still embedded inside DanTh 3 (vv 24-90); we keep it per LXX tradition.

### Per-book coverage (after apply-lxx-meaning-fixes.js)

| Book | Chapters | Verses | Words | Clean-Korean coverage | Unique G# | Missing G# |
|---|---|---|---|---|---|---|
| Proverbs       | 31 |   939 | 11,164 | 92.54% | 1,298 |  7 |
| Ecclesiastes   | 12 |   222 |  4,546 | 96.13% |   545 |  1 |
| SongOfSolomon  |  8 |   117 |  2,025 | 88.05% |   399 |  2 |
| Isaiah         | 66 | 1,289 | 27,075 | 95.47% | 1,660 | 20 |
| Jeremiah       | 52 | 1,298 | 28,948 | 94.74% | 1,461 | 14 |
| Lamentations   |  5 |   150 |  2,369 | 94.68% |   523 |  7 |
| Ezekiel        | 48 | 1,267 | 29,658 | 94.43% | 1,306 | 18 |
| Daniel (Th)    | 12 |   424 | 10,453 | 94.36% |   899 |  7 |
| **Iter 7 total** | **234** | **5,706** | **116,238** | **~94.7%** | — | — |

Output files written:
- `src/data/interlinear-lxx/{Proverbs,Ecclesiastes,SongOfSolomon,Isaiah,Jeremiah,Lamentations,Ezekiel,Daniel}.json`
- `scripts/lxx-wisdom-prophets-stats.json`
- `scripts/lxx-jeremiah-numbering.json`

### Books completed so far (27 / 39 Protestant OT)
✅ Gen, Exod, Lev, Num, Deut, Josh, Judg, Ruth, 1Sam, 2Sam, 1Kgs, 2Kgs,
1Chr, 2Chr, Ezra, Neh, Esther, Job, Psalms, Proverbs, Ecclesiastes,
SongOfSolomon, Isaiah, Jeremiah, Lamentations, Ezekiel, Daniel

### Books remaining (12 — minor prophets)
Hosea, Joel, Amos, Obadiah, Jonah, Micah, Nahum, Habakkuk, Zephaniah,
Haggai, Zechariah, Malachi.

## 7. Attribution To Add In App

```
LXX text & tagging derived from:
  - Rahlfs-1935 Septuagint (public domain); morphology & Strong's integration
    by Eliran Wong, CC-BY-SA.
  - Open Scriptures Septuagint Project (openscriptures/GreekResources), CC-BY-SA.
```
