#!/usr/bin/env node
/**
 * Apply Korean meaning fixes to LXX interlinear JSON files.
 *
 * - Fills empty meanings using a curated Strong's G-number dictionary
 *   (pronouns + other common LXX words identified by the verification agent).
 * - Replaces English-leakage meanings with clean Korean replacements.
 *
 * Usage: node scripts/apply-lxx-meaning-fixes.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const LXX_DIR = path.join(ROOT, 'src', 'data', 'interlinear-lxx');
const MISSING_FILE = path.join(__dirname, 'lxx-missing-meanings.json');
const LEAKAGE_FILE = path.join(__dirname, 'lxx-english-leakage.json');
const SUMMARY_FILE = path.join(__dirname, 'lxx-meaning-fixes-applied.json');

// --- Curated Korean meanings for missing G-numbers ---------------------------
// Uses the suggested_ko from lxx-missing-meanings.json when present; otherwise
// authoritative fallbacks provided by the task (pronouns + common words).
const FALLBACK_KO = {
  // pronouns (from task instructions)
  G4675: '당신의/너의',          // σου
  G3450: '나의',                  // μου
  G3427: '나에게',                // μοι
  G3165: '나를',                  // με
  G4571: '당신을/너를',           // σε
  G4671: '당신에게/너에게',       // σοι
  G5216: '너희의',                // ὑμῶν
  G2257: '우리의',                // ἡμῶν
  G5213: '너희에게',              // ὑμῖν
  G2254: '우리에게',              // ἡμῖν
  G5209: '너희를',                // ὑμᾶς
  G2248: '우리를',                // ἡμᾶς
  G1700: '나의',                  // ἐμοῦ
  G1691: '나를',                  // ἐμέ
  G2249: '우리',                  // ἡμεῖς
  G5210: '너희',                  // ὑμεῖς
  G1698: '나에게',                // ἐμοί
  // other common LXX words
  G2046: '그들이 말할 것이다',    // ἐροῦσιν
  G5224: '소유물/재산',           // ὑπάρχοντα
  G5478: '가나안 사람들의',       // Χαναναίων
  G4877: '만남/마중',             // συνάντησιν
  G3415: '기억하다',              // ἐμνήσθη
  G4948: '수리아 사람',           // Σύρων
  G680: '만지다',                 // ἅψησθε
  G3187: '더 큰',                 // μείζων
  G4386: '이전에/먼저',           // πρότερον
  G4331: '가까이 가다',           // προσήγγισαν
  G4549: '사울',                  // Σαουλ
  G251: '소금',                   // ἁλῶν
  G1181: '십분의 일',             // δεκάτην
  G2229: '참으로',                // ἦ
  G471: '대답하여 반박하다',      // ἀντειπεῖν
  G3112: '멀리',                  // μακράν
  G2640: '남은 자',               // κατάλειμμα
};

function loadJson(p) {
  return JSON.parse(fs.readFileSync(p, 'utf8'));
}

function hasHangul(s) {
  return /[\uAC00-\uD7A3]/.test(s || '');
}

function hasEnglish(s) {
  return /[A-Za-z]/.test(s || '');
}

function main() {
  const missing = loadJson(MISSING_FILE);
  const leakage = loadJson(LEAKAGE_FILE);

  // Build missing-meanings map (strongs -> Korean)
  const missingKo = {};
  for (const [strongs, info] of Object.entries(missing)) {
    const ko = (info.suggested_ko && info.suggested_ko.trim())
      ? info.suggested_ko.trim()
      : FALLBACK_KO[strongs] || '';
    if (ko) missingKo[strongs] = ko;
  }
  // Apply any extras from FALLBACK_KO not in missing list
  for (const [strongs, ko] of Object.entries(FALLBACK_KO)) {
    if (!missingKo[strongs]) missingKo[strongs] = ko;
  }

  // Build leakage map (strongs -> clean Korean replacement)
  const leakageKo = {};
  const LEAKAGE_FIX = {
    G3814: '여종',
    G4404: '이른 아침에',
    G4128: '큰 무리',
    G2836: '내장/배',
    G5552: '금으로 만든',
    G3584: '마른',
    G245: '타인의',
    G5131: '숫염소',
    G5067: '네 번째',
    G2398: '자기의',
    G2906: '부르짖음',
    G27: '사랑받는 자',
    G728: '보증금',
    G2731: '거처',
    G1637: '올리브 기름',
    G1210: '묶다',
    G4008: '건너편',
    G2785: '큰 물고기',
    G4808: '무화과 나무',
    G1441: '일흔 번',
    G1182: '열 번째',
    G2317: '하나님 경외',
    G1384: '시험받아 인정된',
    G4246: '노인',
    G4450: '불타는 붉은',
    G1777: '매인 자',
    G1292: '간격/사이',
    G3035: '돌로 만든',
    G3938: '지나가며',
    G1039: '고운 세마포로 만든',
    G1654: '구제/자선',
    G5027: '장례/매장',
  };
  for (const item of leakage) {
    if (LEAKAGE_FIX[item.strongs]) {
      leakageKo[item.strongs] = {
        replacement: LEAKAGE_FIX[item.strongs],
        originalMeaning: item.meaning,
      };
    }
  }

  // Discover files at runtime
  const files = fs.readdirSync(LXX_DIR).filter((f) => f.endsWith('.json'));

  const summary = {
    filesProcessed: [],
    perGNumber: {},
    totalFilled: 0,
    totalReplaced: 0,
    totalWordsAffected: 0,
    perFile: {},
    coverage: {},
  };

  function bump(strongs, kind) {
    if (!summary.perGNumber[strongs]) {
      summary.perGNumber[strongs] = { filled: 0, replaced: 0 };
    }
    summary.perGNumber[strongs][kind] += 1;
  }

  for (const fileName of files) {
    const filePath = path.join(LXX_DIR, fileName);
    const data = loadJson(filePath);

    let filled = 0;
    let replaced = 0;
    let total = 0;
    let withKoBefore = 0;
    let withKoAfter = 0;

    for (const chapter of Object.values(data)) {
      for (const verse of Object.values(chapter)) {
        for (const w of verse) {
          total += 1;
          const strongs = w.strongs;
          const meaning = w.meaning || '';
          const hadKo = hasHangul(meaning) && !hasEnglish(meaning);
          if (hadKo) withKoBefore += 1;

          // 1) Fill empty meanings
          if (!meaning.trim() && strongs && missingKo[strongs]) {
            w.meaning = missingKo[strongs];
            filled += 1;
            bump(strongs, 'filled');
          }
          // 2) Replace English-leakage meanings
          else if (strongs && leakageKo[strongs]) {
            const entry = leakageKo[strongs];
            // Only replace if current meaning matches leaked form OR still has English
            if (meaning === entry.originalMeaning || hasEnglish(meaning)) {
              w.meaning = entry.replacement;
              replaced += 1;
              bump(strongs, 'replaced');
            }
          }

          const finalMeaning = w.meaning || '';
          const hasKoNow = hasHangul(finalMeaning) && !hasEnglish(finalMeaning);
          if (hasKoNow) withKoAfter += 1;
        }
      }
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');

    const perFile = {
      filled,
      replaced,
      affected: filled + replaced,
      totalWords: total,
      cleanKoBefore: withKoBefore,
      cleanKoAfter: withKoAfter,
      coverageBefore: +(100 * withKoBefore / total).toFixed(2),
      coverageAfter: +(100 * withKoAfter / total).toFixed(2),
    };
    summary.perFile[fileName] = perFile;
    summary.filesProcessed.push(fileName);
    summary.totalFilled += filled;
    summary.totalReplaced += replaced;
    summary.totalWordsAffected += filled + replaced;

    console.log(`[${fileName}] total=${total} filled=${filled} replaced=${replaced} coverage ${perFile.coverageBefore}% -> ${perFile.coverageAfter}%`);
  }

  summary.coverage = summary.perFile['Genesis.json'] || null;

  fs.writeFileSync(SUMMARY_FILE, JSON.stringify(summary, null, 2), 'utf8');
  console.log('\n=== SUMMARY ===');
  console.log(`Files processed: ${summary.filesProcessed.length}`);
  console.log(`Total filled: ${summary.totalFilled}`);
  console.log(`Total replaced: ${summary.totalReplaced}`);
  console.log(`Total words affected: ${summary.totalWordsAffected}`);
  if (summary.coverage) {
    console.log(`\nGenesis coverage: ${summary.coverage.coverageBefore}% -> ${summary.coverage.coverageAfter}% (+${(summary.coverage.coverageAfter - summary.coverage.coverageBefore).toFixed(2)}%)`);
  }
  console.log(`\nSummary saved to: ${SUMMARY_FILE}`);
}

main();
