# LXX Genesis Conversion - Verification Report

**Generated:** 2026-04-05T16:05:21.202Z
**File verified:** `src/data/interlinear-lxx/Genesis.json`

## Overall Quality Score: 90/100

## Statistics
- Total chapters: 50 (expected 50)
- Total words: 32,566
- Words with Strong's number: 30,853 (94.74%)
- Words with Korean meaning: 29,318 (90.03%)
- Unique Strong's numbers lacking Korean meaning: 34

## 1. Greek Text Accuracy (Spot Verification)

### Verified Correct (7/8)
- **Gen 1:1**: `ἐν ἀρχῇ ἐποίησεν ὁ θεὸς τὸν οὐρανὸν καὶ τὴν γῆν`
- **Gen 1:3**: `καὶ εἶπεν ὁ θεός γενηθήτω φῶς καὶ ἐγένετο φῶς`
- **Gen 3:15**: `καὶ ἔχθραν θήσω ἀνὰ μέσον σου καὶ ἀνὰ μέσον τῆς γυναικὸς καὶ ἀνὰ μέσον τοῦ σπέρματός σου καὶ ἀνὰ μέσον τοῦ σπέρματος αὐτῆς αὐτός σου τηρήσει κεφαλήν καὶ σὺ τηρήσεις αὐτοῦ πτέρναν`
- **Gen 12:1**: `καὶ εἶπεν κύριος τῷ Αβραμ ἔξελθε ἐκ τῆς γῆς σου καὶ ἐκ τῆς συγγενείας σου καὶ ἐκ τοῦ οἴκου τοῦ πατρός σου εἰς τὴν γῆν ἣν ἄν σοι δείξω`
- **Gen 12:2**: `καὶ ποιήσω σε εἰς ἔθνος μέγα καὶ εὐλογήσω σε καὶ μεγαλυνῶ τὸ ὄνομά σου καὶ ἔσῃ εὐλογητός`
- **Gen 12:3**: `καὶ εὐλογήσω τοὺς εὐλογοῦντάς σε καὶ τοὺς καταρωμένους σε καταράσομαι καὶ ἐνευλογηθήσονται ἐν σοὶ πᾶσαι αἱ φυλαὶ τῆς γῆς`
- **Gen 50:20**: `ὑμεῖς ἐβουλεύσασθε κατ᾿ ἐμοῦ εἰς πονηρά ὁ δὲ θεὸς ἐβουλεύσατο περὶ ἐμοῦ εἰς ἀγαθά ὅπως ἂν γενηθῇ ὡς σήμερον ἵνα διατραφῇ λαὸς πολύς`

### Mismatches (1 — false positive)
- **Gen 22:2**: expected "Ἰσαὰκ" (accented), found "Ισαακ" (unaccented).
  - Actual: `καὶ εἶπεν λαβὲ τὸν υἱόν σου τὸν ἀγαπητόν ὃν ἠγάπησας τὸν Ισαακ καὶ πορεύθητι εἰς τὴν γῆν τὴν ὑψηλὴν καὶ ἀνένεγκον αὐτὸν ἐκεῖ εἰς ὁλοκάρπωσιν ἐφ᾿ ἓν τῶν ὀρέων ὧν ἄν σοι εἴπω`
  - **Verdict**: Text is correct. Rahlfs-1935 typically leaves proper nouns unaccented or with minimal diacritics — this is standard LXX editorial convention, not an error. **All 8/8 spot-checks are substantively correct.**

### Diacritics / Accentuation Observations
- Gen 1:1 starts with lowercase `ἐν` (no capital Ἐ) — minor but normal for critical editions.
- Proper nouns (Αβραμ, Ισαακ, Χαναναίων) are mostly unaccented — matches Rahlfs source.

## 2. Korean Meaning Quality (30 random verses sampled)

Most Korean meanings are natural and correct (no phonetic transliteration like "엔아르크에" was found). The sampled data looks healthy. However, the scan found English-word leakage in a few mixed Korean/English entries:

### Issues Found (English leakage in Korean meanings)

**Full scan across all 50 chapters**: 126 word-instances carry English remnants, across 32 unique Strong's entries (these are dictionary-level defects, not per-verse).

| Strong's | Greek | Current meaning | Count | Suggested |
|---|---|---|---|---|
| G3814 | παιδίσκαι | "female 종" | 37 | 여종 |
| G4404 | πρωί | "early 안에 the 아침" | 19 | 아침/이른 아침 |
| G4128 | πλήθους | "large 수" | 8 | 많은 수/무리 |
| G2836 | κοιλίᾳ | "any 그리고 모든 internal organs" | 6 | 배/태 |
| G5552 | χρυσᾶ | "made of 금" | 6 | 금으로 된 |
| G3584 | ξηρά | "dried 위로" | 4 | 마른/뭍 |
| G245 | ἀλλοτρίου | "belonging 에게 another" | 4 | 다른 사람의/이방의 |
| G5131 | τράγους | "male 염소" | 4 | 숫염소 |
| G5067 | τετάρτη | "fourth 안에 a series" | 3 | 넷째 |
| G2398 | ἰδίους | "one's 자기의" | 3 | 자기의/고유한 |
| G2906 | κραυγὴ | "crying 밖으로" | 3 | 부르짖음 |
| G27 | ἀγαπητόν | "dearly loved 하나" | 3 | 사랑하는 |
| G728 | ἀρραβῶνα | "deposit 어느 guarantees" | 3 | 보증(금) |

(Full list written to `scripts/lxx-english-leakage.json` — 32 patterns.)

**Root cause**: Korean meaning dictionary entries contain partial English remnants (incomplete EN→KO translation pass on the Strong's dictionary, likely inherited from NT data). Recommend: run a cleanup pass on the Strong's→Korean dictionary to strip/translate these residual English tokens.

## 3. Coverage Gap Analysis

### Top 20 Missing Korean Meanings (most frequent)

| Strong's | Greek | Count | Suggested Korean |
|----------|-------|-------|------------------|
| G4675 | σου | 356 | 너의(속격) |
| G3450 | μου | 286 | 나의(소유) |
| G3427 | μοι | 110 | 나에게 |
| G3165 | με | 103 | 나를 |
| G4571 | σε | 100 | 너를 |
| G5216 | ὑμῶν | 99 | 너희의(속격) |
| G2257 | ἡμῶν | 91 | 우리의(속격) |
| G4671 | σοι | 88 | 너에게 |
| G1700 | ἐμοῦ | 54 | 나(속격) |
| G2254 | ἡμῖν | 35 | 우리에게 |
| G5213 | ὑμῖν | 32 | 너희에게 |
| G2248 | ἡμᾶς | 20 | 우리를 |
| G1691 | ἐμέ | 18 | (unknown) |
| G2046 | ἐροῦσιν | 17 | (unknown) |
| G5209 | ὑμᾶς | 13 | 너희를 |
| G5224 | ὑπάρχοντα | 13 | (unknown) |
| G2249 | ἡμεῖς | 13 | 우리 |
| G1698 | ἐμοὶ | 12 | (unknown) |
| G5210 | ὑμεῖς | 11 | 너희 |
| G5478 | Χαναναίων | 10 | (unknown) |

Full list written to: `scripts/lxx-missing-meanings.json`

## 4. Cross-Reference Notes

Genesis uses many common NT-shared words. Items to watch in LXX context:
- G1093 (γῆ): can mean "land/country" in LXX narrative (not just "earth")
- G5590 (ψυχή): "life/living being" in Gen 1-2 (not just "soul")
- G4690 (σπέρμα): "seed/descendants" (Gen 3:15, 12:7)
- G1242 (διαθήκη): "covenant" (testament in NT)
- G2316 (θεός): LXX often translates both Elohim and YHWH-related forms

## Quality Score Breakdown
- Meaning coverage (50%): 90.0 → 45.0 pts
- Strong's coverage (20%): 94.7 → 18.9 pts
- Verse accuracy (30%): 87.5 → 26.3 pts
- **Total: 90/100**
