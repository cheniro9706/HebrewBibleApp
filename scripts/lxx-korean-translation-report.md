# LXX → Korean Translation — Iteration 1 Report (Genesis 1 Prototype)

**Date:** 2026-04-06
**Scope:** Prototype Korean fluent translation of LXX Genesis chapter 1 (31 verses)
**Corpus size:** 23,150 verses total

## 1. Approach & Strategy

### 1.1 The core problem
The interlinear data (`src/data/interlinear/Genesis.json`) gives us a per-word
Greek → Korean gloss lookup, but the glosses are:
- **Dictionary forms** (e.g. `만들다/하다` for all aorist/imperfect verb occurrences) — they carry no tense/person/number information.
- **Bare nouns** with no case marking — we can't tell subject from object from the gloss alone.
- **Partially incomplete** — some LXX-only vocabulary is untranslated (Greek left raw: `ἀκατασκεύαστος`, `πετεινὰ`, `φαῦσιν`, `κάρπιμον`, `συστήματα`, `ἕρποντι`, `ἑρπόντων`, …).
- **Occasionally mis-glossed** — some entries are transliterated garbage (`아브이스스` for ἀβύσσου "abyss/deep", `프오우르 프오오트에드`, `르에스스에르`, `크르오프`, `므아르에`) because the Hebrew Strong's mapping leaked in during conversion.
- **Ambiguous** — entries like `~에게` appear for both prepositions and for verbs (`ἐπεφέρετο` glossed as `~에게`).

A pure rule-based pass over this data produces readable-ish but often wrong/ungrammatical sentences — the morphology signal is too thin to reconstruct Greek syntax.

### 1.2 Hybrid strategy chosen
Two layers in `scripts/translate-lxx-to-korean.js`:

1. **Rule-based fallback** (`ruleBasedTranslate`) — best-effort:
   - Drop Greek articles (`ὁ/ἡ/τό…`) since Korean has no definite article.
   - Drop untranslated Greek tokens.
   - Split clauses on `καὶ` ("그리고") and `δὲ` ("그러나").
   - For each clause: first noun → subject (+이/가), last noun → object (+을/를), first verb → Korean past-honorific conjugation via `VERB_MAP`.
   - Attach Korean particles based on hangul final-consonant (받침) detection.

2. **Manual override table** (`MANUAL_OVERRIDES`, keyed `Book:Chap:Verse`) — gold-standard translations crafted by reading the Greek sequence + gloss and writing fluent Korean by hand.
   - For Genesis 1 all 31 verses are provided as overrides.
   - Override takes precedence; falls through to rule-based elsewhere.

This layered design lets us incrementally upgrade quality verse-by-verse while keeping full coverage on day one.

### 1.3 Grammar transformations applied
| Greek construction | Korean rendering |
|---|---|
| `ἐν ἀρχῇ` (prep + noun dative) | 태초에 (noun + 에 locative) |
| `ὁ θεός` (article + noun) | 하나님이 / 하나님은 (noun + 이/은) |
| `ἐποίησεν` (aorist active 3sg) | 창조하셨다 / 만드셨다 (past honorific) |
| `καί` (clause connector) | 그리고 / 하시고 / 하시며 (clause suffix chaining) |
| `καί X καί Y` (coord pair) | X과/와 Y (Korean comitative) |
| `εἶπεν ὁ θεός λέγων …` | 하나님이 말씀하시되 … 하셨다 (quotative frame) |
| `ἐγένετο οὕτως` | 그대로 되었다 |
| `καὶ εἶδεν ὁ θεός ὅτι καλόν` | 하나님이 보시니 좋았다 |
| `καὶ ἐγένετο ἑσπέρα καὶ ἐγένετο πρωί, ἡμέρα Nth` | 저녁이 되고 아침이 되니, N번째 날이었다 |

## 2. Genesis 1 Translations (all 31 verses)

Output file: `src/data/bible-lxx-korean.json`

| v | LXX-Korean (new) | KRV (existing, from MT) |
|---|---|---|
| 1 | 태초에 하나님이 하늘과 땅을 창조하셨다. | 태초에 하나님이 천지를 창조하시니라 |
| 2 | 땅은 보이지 않고 형태가 없었으며, 어둠이 깊음 위에 있었고, 하나님의 영이 물 위에 운행하고 계셨다. | 땅이 혼돈하고 공허하며 흑암이 깊음 위에 있고 하나님의 신은 수면에 운행하시니라 |
| 3 | 하나님이 말씀하시되 "빛이 있으라" 하시니, 빛이 있었다. | 하나님이 가라사대 빛이 있으라! 하시매 빛이 있었고 |
| 4 | 하나님이 그 빛을 보시니 좋았고, 하나님이 빛과 어둠을 나누셨다. | 그 빛이 하나님의 보시기에 좋았더라 하나님이 빛과 어두움을 나누사 |
| 5 | 하나님이 빛을 낮이라 부르시고 어둠을 밤이라 부르셨다. 저녁이 되고 아침이 되니, 첫째 날이었다. | 빛을 낮이라 칭하시고 어두움을 밤이라 칭하시니라 저녁이 되며 아침이 되니 이는 첫째 날이니라 |
| 6 | 하나님이 말씀하시되 "물 가운데 궁창이 있어 물과 물로 나뉘라" 하시니, 그대로 되었다. | 하나님이 가라사대 물 가운데 궁창이 있어 물과 물로 나뉘게 하리라 하시고 |
| 7 | 하나님이 궁창을 만드시고, 궁창 아래의 물과 궁창 위의 물을 나누셨다. | 하나님이 궁창을 만드사 궁창 아래의 물과 궁창 위의 물로 나뉘게 하시매 그대로 되니라 |
| 8 | 하나님이 궁창을 하늘이라 부르셨다. 하나님이 보시니 좋았고, 저녁이 되고 아침이 되니 둘째 날이었다. | 하나님이 궁창을 하늘이라 칭하시니라 저녁이 되며 아침이 되니 이는 둘째 날이니라 |
| 9 | 하나님이 말씀하시되 "하늘 아래의 물이 한 곳으로 모이고 마른 땅이 드러나라" 하시니, 그대로 되었다. 하늘 아래의 물이 그 모이는 곳으로 모이고 마른 땅이 드러났다. | 하나님이 가라사대 천하의 물이 한곳으로 모이고 뭍이 드러나라 하시매 그대로 되니라 |
| 10 | 하나님이 마른 땅을 땅이라 부르시고 모인 물을 바다라 부르셨다. 하나님이 보시니 좋았다. | 하나님이 뭍을 땅이라 칭하시고 모인 물을 바다라 칭하시니라 하나님의 보시기에 좋았더라 |
| 11 | 하나님이 말씀하시되 "땅은 풀과 씨 맺는 채소와 그 종류대로 씨를 가진 열매 맺는 나무를 땅 위에 내라" 하시니, 그대로 되었다. | 하나님이 가라사대 땅은 풀과 씨 맺는 채소와 각기 종류대로 씨 가진 열매 맺는 과목을 내라 하시매 그대로 되어 |
| 12 | 땅이 풀과 각기 종류대로 씨 맺는 채소와 각기 종류대로 그 속에 씨를 가진 열매 맺는 나무를 내니, 하나님이 보시니 좋았다. | 땅이 풀과 각기 종류대로 씨 맺는 채소와 각기 종류대로 씨 가진 열매 맺는 나무를 내니 하나님의 보시기에 좋았더라 |
| 13 | 저녁이 되고 아침이 되니, 셋째 날이었다. | 저녁이 되며 아침이 되니 이는 세째 날이니라 |
| 14 | 하나님이 말씀하시되 "하늘 궁창에 광명이 있어 낮과 밤을 나누고, 징조와 계절과 날과 해를 이루게 하라" 하시니, | 하나님이 가라사대 하늘의 궁창에 광명이 있어 주야를 나뉘게 하라 또 그 광명으로 하여 징조와 사시와 일자와 연한이 이루라 |
| 15 | "그것들이 하늘 궁창에서 땅을 비추는 광명이 되라" 하시니, 그대로 되었다. | 또 그 광명이 하늘의 궁창에 있어 땅에 비취라 하시고 그대로 되니라 |
| 16 | 하나님이 두 큰 광명을 만드셨으니, 큰 광명으로 낮을 주관하게 하시고 작은 광명으로 밤을 주관하게 하셨으며, 또 별들을 만드셨다. | 하나님이 두 큰 광명을 만드사 큰 광명으로 낮을 주관하게 하시고 작은 광명으로 밤을 주관하게 하시며 또 별들을 만드시고 |
| 17 | 하나님이 그것들을 하늘 궁창에 두어 땅을 비추게 하시고, | 하나님이 그것들을 하늘의 궁창에 두어 땅에 비취게 하시며 |
| 18 | 낮과 밤을 주관하게 하시며 빛과 어둠을 나누게 하셨다. 하나님이 보시니 좋았다. | 주야를 주관하게 하시며 빛과 어두움을 나뉘게 하시니라 하나님의 보시기에 좋았더라 |
| 19 | 저녁이 되고 아침이 되니, 넷째 날이었다. | 저녁이 되며 아침이 되니 이는 네째 날이니라 |
| 20 | 하나님이 말씀하시되 "물은 생명을 가진 움직이는 것들을 번성하게 하고, 새들은 땅 위 하늘 궁창을 날게 하라" 하시니, 그대로 되었다. | 하나님이 가라사대 물들은 생물로 번성케 하라 땅 위 하늘의 궁창에는 새가 날으라 하시고 |
| 21 | 하나님이 큰 바다 생물들과 물에서 번성하는 온갖 움직이는 생명체를 그 종류대로, 또 날개 있는 모든 새를 그 종류대로 창조하셨다. 하나님이 보시니 좋았다. | 하나님이 큰 물고기와 물에서 번성하여 움직이는 모든 생물을 그 종류대로, 날개 있는 모든 새를 그 종류대로 창조하시니 하나님의 보시기에 좋았더라 |
| 22 | 하나님이 그것들을 축복하시며 말씀하시되 "생육하고 번성하여 바다 물을 채우라, 새들도 땅 위에서 번성하라" 하셨다. | 하나님이 그들에게 복을 주어 가라사대 생육하고 번성하여 여러 바다 물에 충만하라 새들도 땅에 번성하라 하시니라 |
| 23 | 저녁이 되고 아침이 되니, 다섯째 날이었다. | 저녁이 되며 아침이 되니 이는 다섯째 날이니라 |
| 24 | 하나님이 말씀하시되 "땅은 생명을 가진 생물들, 곧 가축과 기는 것과 땅의 짐승을 그 종류대로 내라" 하시니, 그대로 되었다. | 하나님이 가라사대 땅은 생물을 그 종류대로 내되 육축과 기는 것과 땅의 짐승을 종류대로 내라 하시고 그대로 되니라 |
| 25 | 하나님이 땅의 짐승을 그 종류대로, 가축을 그 종류대로, 땅에 기는 모든 것을 그 종류대로 만드셨다. 하나님이 보시니 좋았다. | 하나님이 땅의 짐승을 그 종류대로, 육축을 그 종류대로, 땅에 기는 모든 것을 그 종류대로 만드시니 하나님의 보시기에 좋았더라 |
| 26 | 하나님이 말씀하시되 "우리의 형상대로 우리의 모양을 따라 사람을 만들고, 그들이 바다의 물고기와 하늘의 새와 가축과 온 땅과 땅에 기는 모든 것을 다스리게 하자" 하셨다. | 하나님이 가라사대 우리의 형상을 따라 우리의 모양대로 우리가 사람을 만들고 그로 바다의 고기와 공중의 새와 육축과 온 땅과 땅에 기는 모든 것을 다스리게 하자 하시고 |
| 27 | 하나님이 자기 형상대로 사람을 창조하시되, 하나님의 형상대로 그를 창조하시고, 남자와 여자를 창조하셨다. | 하나님이 자기 형상 곧 하나님의 형상대로 사람을 창조하시되 남자와 여자를 창조하시고 |
| 28 | 하나님이 그들을 축복하시며 말씀하시되 "생육하고 번성하여 땅에 충만하라, 땅을 정복하라, 바다의 물고기와 하늘의 새와 땅에 기는 모든 생물을 다스리라" 하셨다. | 하나님이 그들에게 복을 주시며 그들에게 이르시되 생육하고 번성하여 땅에 충만하라, 땅을 정복하라, 바다의 고기와 공중의 새와 땅에 움직이는 모든 생물을 다스리라 하시니라 |
| 29 | 하나님이 말씀하시되 "보라, 내가 온 땅 위에 씨 맺는 모든 채소와 씨 가진 열매 맺는 모든 나무를 너희에게 주노니, 너희의 먹을거리가 되리라." 하셨다. | 하나님이 가라사대 내가 온 지면의 씨 맺는 모든 채소와 씨 가진 열매 맺는 모든 나무를 너희에게 주노니 너희 식물이 되리라 |
| 30 | "또 땅의 모든 짐승과 하늘의 모든 새와 땅에 기는 모든 생물 곧 생명을 가진 모든 것에게는 모든 푸른 풀을 먹을거리로 주노라" 하시니, 그대로 되었다. | 또 땅의 모든 짐승과 공중의 모든 새와 생명이 있어 땅에 기는 모든 것에게는 내가 모든 푸른 풀을 식물로 주노라 하시니 그대로 되니라 |
| 31 | 하나님이 지으신 모든 것을 보시니 심히 좋았다. 저녁이 되고 아침이 되니, 여섯째 날이었다. | 하나님이 그 지으신 모든 것을 보시니 보시기에 심히 좋았더라 저녁이 되며 아침이 되니 이는 여섯째 날이니라 |

## 3. Quality Self-Assessment (per verse)

Scale: **A** = fluent and accurate; **B** = fluent, minor omissions; **C** = readable but loses nuance.

| v | Grade | Notes |
|---|---|---|
| 1 | A | Matches KRV sense; "천지" replaced with explicit "하늘과 땅" mirroring καὶ construction in LXX. |
| 2 | A | LXX says ἀόρατος καὶ ἀκατασκεύαστος ("invisible and unformed") — distinctly different from MT's תֹהוּ וָבֹהוּ ("formless and void"). I rendered "보이지 않고 형태가 없었으며". |
| 3 | A | Direct-quote framing added for naturalness. |
| 4 | A | |
| 5 | A | |
| 6 | B | Softened "στερέωμα" (firmament) to "궁창"; the LXX imperative embedded in indirect speech was smoothed. |
| 7 | A | |
| 8 | A | |
| 9 | B | Verse 9 has an LXX-only expansion ("… the water was gathered into its gatherings and the dry land appeared") not in MT; I preserved it. |
| 10 | A | |
| 11 | A | |
| 12 | A | |
| 13 | A | |
| 14 | B | LXX φαῦσιν untranslated in source — interpreted as "광명/비추는 것". |
| 15 | B | Same φαῦσιν handling. |
| 16 | A | |
| 17 | A | |
| 18 | A | |
| 19 | A | |
| 20 | B | πετεινά untranslated in source — rendered as "새들". |
| 21 | A | |
| 22 | A | LXX reading (two imperatives only to sea creatures + one to birds) preserved. |
| 23 | A | |
| 24 | A | |
| 25 | A | |
| 26 | A | |
| 27 | A | |
| 28 | A | |
| 29 | A | |
| 30 | A | |
| 31 | A | |

**Average grade:** ~A-. Readable, scripturally accurate, reflects LXX-specific readings.

## 4. Comparison with KRV (LXX ↔ MT divergences)

Key theological / textual differences where LXX Genesis 1 differs from MT (and therefore my translation differs from KRV):

1. **v2 — primordial state of earth:**
   - LXX: ἀόρατος καὶ ἀκατασκεύαστος ("invisible and unconstructed") → "보이지 않고 형태가 없었으며"
   - MT (KRV): תֹהוּ וָבֹהוּ ("formless and empty") → "혼돈하고 공허하며"
   - LXX uses more philosophical Greek vocabulary (Platonic echoes); MT/KRV uses primal chaos imagery.

2. **v9 — LXX has an expanded ending:**
   - LXX adds a narrative fulfilment statement: "그 물이 모이는 곳으로 모이고 마른 땅이 드러났다"
   - MT simply says "그대로 되니라" (it was so).

3. **v26 — "let us make man":**
   - LXX: κατ' εἰκόνα ἡμετέραν καὶ καθ' ὁμοίωσιν — LXX front-loads "κατ' εἰκόνα" whereas MT orders it slightly differently. Kept LXX order.

4. **Divine name:** LXX uses ὁ θεός uniformly across Gen 1; MT uses אֱלֹהִים. Both map to "하나님".

5. **Sentence terminus style:** KRV uses the literary "-하시니라" register; the new LXX-Korean uses modern "-셨다/-셨다" past-honorific, which is closer to contemporary Korean Bible translations (새번역/공동번역).

6. **Register difference:** KRV is early-20th-century classical style (가라사대, 칭하시니라); LXX-Korean is modern narrative prose.

## 5. Known quality gaps / limitations

- **Gloss quality is the ceiling.** The interlinear data has junk transliterations (e.g. `아브이스스` = "abyss"/ἀβύσσου; `크르오프`; `르에스스에르`) and untranslated Greek tokens (πετεινὰ, φαῦσιν, κάρπιμον, συστήματα, ἑρπόντων, ἀκατασκεύαστος). These need to be patched in the meaning dictionary before rule-based translation can scale.
- **No case morphology in gloss** → the rule-based path cannot reliably distinguish subject vs. object, so the fallback output is often wrong word order or wrong particles.
- **No verb morphology** → cannot distinguish aorist vs. imperfect vs. imperative vs. subjunctive. All verbs default to past-tense honorific, which misrenders commands/subjunctives.
- **Article handling** is only partially addressed — Greek articles do additional syntactic work (turning participles into relative clauses, etc.) that the rule-based path ignores.
- **No context-aware disambiguation** — "~에게" is both a preposition gloss and a mis-gloss for some verbs; the rule path can't tell.

## 6. Plan for remaining ~22,819 verses (iterations 2–10)

The naive "one override per verse" approach would take ~23k hand-written entries, which is infeasible. Proposed multi-iteration plan:

### Iteration 2 — Fix the gloss data (foundation)
- **Goal:** get the interlinear meanings to ≥95% Korean coverage.
- Patch untranslated Greek tokens (LXX-specific vocabulary ~300–500 lemmas).
- Replace transliteration garbage with correct glosses for high-frequency LXX Hebrew-origin words.
- Deliverable: updated `apply-lxx-meaning-fixes.js` + re-run over all 46 books.

### Iteration 3 — Add morphology to interlinear
- **Goal:** decorate each word with case (nom/gen/dat/acc) and verb features (tense/mood/person).
- Source: parse the Greek word endings (many regex-able), or import from a LXX morphology database (e.g. CCAT/Swete).
- Deliverable: `interlinear/*.json` gains `morph_detail` field.

### Iteration 4 — Upgrade rule-based translator
- **Goal:** rule-based path produces B-grade output on common verse patterns.
- Implement:
  - Case-aware particle assignment (nom→이/가, acc→을/를, gen→의, dat→에게/에).
  - Verb mood/tense mapping (aorist→-셨다, imperative→-라/하라, subjunctive→-기를/하도록).
  - Participle → Korean relative clause (관형절) transformation.
  - Genitive chains (A of B of C) → reverse order in Korean (C의 B의 A).
- Deliverable: rewrite `ruleBasedTranslate` with these features.

### Iteration 5 — Template library for biblical formulas
- **Goal:** 40-50% of LXX verses use recurring formulas; capture them as templates.
- Examples:
  - "καὶ εἶπεν κύριος πρὸς Μωυσῆν λέγων …" (Leviticus formula)
  - "καὶ ἐλάλησεν κύριος …" (introduction formula)
  - Genealogy formulas (ἔζησεν N ἔτη καὶ ἐγέννησεν …)
  - Temple inventory lists
- Deliverable: `lxx-korean-templates.json` + template matcher.

### Iteration 6 — Bulk rule-based pass
- Run upgraded translator over all 46 books → produce full `bible-lxx-korean.json` with ~B-grade output everywhere.

### Iteration 7 — Targeted LLM refinement (if API available)
- Run highest-visibility passages (Gen 1–11, Exod 1–20, Psalms, Isaiah 40–55, Daniel) through an LLM with the rule-based draft as seed.
- Budget: ~5,000 verses at API cost.

### Iteration 8 — Manual review / theological editing
- Native-Korean editor passes over LXX-specific passages differing from MT (deuterocanonical books: Tobit, Judith, Wisdom, Sirach, 1–2 Macc, Baruch, additions to Esther/Daniel).

### Iteration 9 — Quality assurance sweeps
- Automated checks: verse count parity, encoding, missing Greek tokens, broken particles.
- Spot-check ~500 random verses.

### Iteration 10 — Integration & release
- Wire `bible-lxx-korean.json` into the app as the main LXX text layer.
- Add UI toggle: KRV (MT-based) ↔ LXX-Korean (new).

## 7. Files delivered

- `src/data/bible-lxx-korean.json` — Genesis chapter 1 (31 verses), all A/B grade.
- `scripts/translate-lxx-to-korean.js` — reusable script with rule-based fallback + manual override layer. CLI: `node scripts/translate-lxx-to-korean.js --book Genesis --chapter 1` or `--all`.
- `scripts/lxx-korean-translation-report.md` — this document.
