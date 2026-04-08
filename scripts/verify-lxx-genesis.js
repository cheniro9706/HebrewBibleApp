// Verify LXX Genesis conversion quality
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.resolve(__dirname, '../src/data/interlinear-lxx/Genesis.json');
const data = JSON.parse(fs.readFileSync(DATA_PATH, 'utf8'));

function getVerse(c, v) {
  return (data[String(c)] && data[String(c)][String(v)]) || null;
}

function verseText(c, v) {
  const words = getVerse(c, v);
  if (!words) return null;
  return words.map(w => w.word).join(' ');
}

// 1. Spot verification - known LXX texts
const expectations = [
  { ref: '1:1', expected: 'Ἐν ἀρχῇ ἐποίησεν ὁ θεὸς τὸν οὐρανὸν καὶ τὴν γῆν', contains: ['ἀρχῇ','ἐποίησεν','θεὸς','οὐρανὸν','γῆν'] },
  { ref: '1:3', contains: ['γενηθήτω','φῶς'] },
  { ref: '3:15', contains: ['ἔχθραν','σπέρματος'] },
  { ref: '12:1', contains: ['ἔξελθε','γῆς'] },
  { ref: '12:2', contains: ['ἔθνος','μέγα'] },
  { ref: '12:3', contains: ['εὐλογήσω','εὐλογοῦντάς'] },
  { ref: '22:2', contains: ['Ἰσαὰκ','ἀγαπητόν'] },
  { ref: '50:20', contains: ['ἐβουλεύσασθε','πονηρά'] },
];

const verified = [];
const mismatches = [];
for (const e of expectations) {
  const [c, v] = e.ref.split(':');
  const actual = verseText(c, v);
  if (!actual) {
    mismatches.push({ ref: e.ref, issue: 'MISSING verse', actual: null });
    continue;
  }
  const normalized = actual.toLowerCase();
  const missing = (e.contains || []).filter(w => !normalized.includes(w.toLowerCase()));
  if (missing.length) {
    mismatches.push({ ref: e.ref, issue: 'missing expected words', missing, actual });
  } else {
    verified.push({ ref: e.ref, actual });
  }
}

// 2. Korean meaning quality - sample 30 random verses
function randomInt(n) { return Math.floor(Math.random() * n); }
const chapters = Object.keys(data);
const samples = [];
const seen = new Set();
while (samples.length < 30) {
  const c = chapters[randomInt(chapters.length)];
  const verses = Object.keys(data[c]);
  const v = verses[randomInt(verses.length)];
  const key = `${c}:${v}`;
  if (seen.has(key)) continue;
  seen.add(key);
  samples.push({ c, v });
}

const suspectMeanings = [];
const PHONETIC_PATTERNS = [
  /^[가-힣]+$/, // ok pure Korean
];
function looksPhonetic(ko) {
  // heuristic: long string of Korean but matches greek transliteration style
  if (!ko) return false;
  // flag transliteration markers: 엔, 아르, 에 , 스 in middle, etc. - too fuzzy
  // Better: flag if starts with common greek transliterations
  const bad = ['엔아르', '에포이', '테오스', '우라', '카이', '겐', '포스','아르케'];
  return bad.some(b => ko.includes(b));
}
const sampleReport = [];
for (const s of samples) {
  const words = getVerse(s.c, s.v) || [];
  const issues = [];
  for (const w of words) {
    if (!w.meaning || w.meaning.trim() === '') continue;
    // check for Latin characters in meaning (likely untranslated)
    if (/[A-Za-z]/.test(w.meaning)) {
      issues.push({ word: w.word, meaning: w.meaning, issue: 'contains Latin' });
    }
    if (looksPhonetic(w.meaning)) {
      issues.push({ word: w.word, meaning: w.meaning, issue: 'possibly phonetic' });
    }
  }
  sampleReport.push({ ref: `${s.c}:${s.v}`, wordCount: words.length, issues });
}

// 3. Coverage gap - empty Korean meanings
const missingCount = {}; // strongs -> {greek, count, forms:Set}
let totalWords = 0;
let wordsWithMeaning = 0;
let wordsWithStrongs = 0;
for (const c of chapters) {
  for (const v of Object.keys(data[c])) {
    for (const w of data[c][v]) {
      totalWords++;
      if (w.strongs) wordsWithStrongs++;
      const hasMeaning = w.meaning && w.meaning.trim() !== '';
      if (hasMeaning) wordsWithMeaning++;
      if (!hasMeaning && w.strongs) {
        if (!missingCount[w.strongs]) missingCount[w.strongs] = { greek: w.word, count: 0, forms: new Set() };
        missingCount[w.strongs].count++;
        missingCount[w.strongs].forms.add(w.word);
      }
    }
  }
}
// Prepare export
const missingExport = {};
const missingSorted = Object.entries(missingCount).sort((a,b)=>b[1].count - a[1].count);
for (const [g, info] of missingSorted) {
  missingExport[g] = { greek: info.greek, forms: Array.from(info.forms).slice(0,5), count: info.count, suggested_ko: '' };
}

// Suggested meanings dictionary (common Greek words)
const SUGGESTIONS = {
  'G846': '그/그것/자기',
  'G3778': '이것/이 사람',
  'G1565': '저것/그것',
  'G3739': '~하는/것/누구',
  'G5100': '어떤/누구',
  'G5101': '누구/무엇',
  'G3756': '아니다',
  'G3361': '아니/~않도록',
  'G1063': '왜냐하면',
  'G3767': '그러므로',
  'G235': '그러나',
  'G1437': '만일',
  'G1487': '만일/~인지',
  'G3754': '~라는 것/때문에',
  'G2443': '~하기 위하여',
  'G575': '~로부터',
  'G1519': '~안으로',
  'G1537': '~에서 나와',
  'G4314': '~에게/~를 향하여',
  'G3326': '~와 함께/~후에',
  'G1909': '~위에/~에',
  'G5259': '~아래에/~에 의하여',
  'G5228': '~을 위하여',
  'G4012': '~에 관하여',
  'G1223': '~을 통하여',
  'G2596': '~을 따라',
  'G3844': '~곁에/~보다',
  'G4862': '~와 함께',
  'G1722': '~안에',
  'G1726': '~앞에',
  'G1799': '~앞에서',
  'G3844': '~곁에',
  'G1096': '되다/일어나다',
  'G2036': '말하다(부정과거)',
  'G3004': '말하다',
  'G2980': '말하다',
  'G1510': '~이다(있다)',
  'G1511': '~이다(부정사)',
  'G2192': '가지다',
  'G1325': '주다',
  'G2983': '받다/취하다',
  'G3708': '보다',
  'G991': '보다',
  'G1492': '알다/보다',
  'G1097': '알다',
  'G2064': '오다/가다',
  'G565': '떠나가다',
  'G4198': '가다',
  'G302': '(가정법 강조)',
  'G1161': '그러나/그런데',
  'G2532': '그리고',
  'G5037': '그리고/또한',
  'G3303': '참으로/한편',
  'G3588': '그(관사)',
  'G3956': '모든',
  'G4183': '많은',
  'G2316': '하나님',
  'G2962': '주님',
  'G444': '사람',
  'G435': '남자',
  'G1135': '여자',
  'G5207': '아들',
  'G2364': '딸',
  'G3962': '아버지',
  'G3384': '어머니',
  'G80': '형제',
  'G5043': '자녀',
  'G2889': '세상',
  'G165': '영원/시대',
  'G746': '시작/처음',
  'G5056': '끝',
  'G2250': '날',
  'G3571': '밤',
  'G2094': '해/년',
  'G3376': '달',
  'G3772': '하늘',
  'G1093': '땅/흙',
  'G5204': '물',
  'G4442': '불',
  'G40': '거룩한',
  'G18': '선한',
  'G2556': '악한',
  'G3173': '큰',
  'G3398': '작은',
  'G2570': '아름다운/좋은',
  'G2532': '그리고',
  'G1473': '나',
  'G4771': '너',
  'G2249': '우리',
  'G5210': '너희',
  'G1699': '나의',
  'G4674': '너의',
  'G2251': '우리의',
  'G5212': '너희의',
  'G3450': '나의(소유)',
  'G3427': '나에게',
  'G3165': '나를',
  'G1700': '나(속격)',
  'G4675': '너의(속격)',
  'G4671': '너에게',
  'G4571': '너를',
  'G2257': '우리의(속격)',
  'G2254': '우리에게',
  'G2248': '우리를',
  'G5216': '너희의(속격)',
  'G5213': '너희에게',
  'G5209': '너희를',
  'G3004': '말하다',
  'G4921': '함께 서다/추천하다',
  'G1096': '되다',
  'G2570': '좋은/아름다운',
  'G4160': '만들다/행하다',
  'G71': '이끌다/데려가다',
  'G3306': '머물다',
  'G2523': '앉다',
  'G2476': '서다',
  'G4043': '걷다',
  'G1831': '나가다',
  'G1525': '들어가다',
  'G305': '올라가다',
  'G2597': '내려가다',
  'G2064': '오다',
  'G649': '보내다',
  'G3992': '보내다',
  'G2036': '말하다',
  'G191': '듣다',
  'G2065': '묻다/청하다',
  'G611': '대답하다',
  'G2983': '취하다',
  'G5087': '놓다',
  'G142': '들어올리다',
  'G5342': '나르다/가져오다',
  'G1325': '주다',
  'G2983': '받다',
  'G2064': '오다',
  'G4160': '하다/만들다',
  'G25': '사랑하다',
  'G5368': '사랑하다(애정)',
  'G3404': '미워하다',
  'G5399': '두려워하다',
  'G2424': '예수/여호수아',
  'G11': '아브라함',
  'G2464': '이삭',
  'G2384': '야곱',
  'G2501': '요셉',
  'G3475': '모세',
  'G2419': '예루살렘',
  'G2474': '이스라엘',
};

for (const g of Object.keys(missingExport)) {
  if (SUGGESTIONS[g]) missingExport[g].suggested_ko = SUGGESTIONS[g];
}

// Write missing meanings file
const MISSING_OUT = path.resolve(__dirname, 'lxx-missing-meanings.json');
fs.writeFileSync(MISSING_OUT, JSON.stringify(missingExport, null, 2), 'utf8');

// Quality score
const coverage = (wordsWithMeaning / totalWords) * 100;
const strongsCoverage = (wordsWithStrongs / totalWords) * 100;
const verseHitRate = (verified.length / expectations.length) * 100;
const missingUnique = Object.keys(missingExport).length;

// Weighted score
const score = Math.round(
  0.5 * coverage + 0.2 * strongsCoverage + 0.3 * verseHitRate
);

// Build report
const top20Missing = missingSorted.slice(0, 20).map(([g, info]) => ({
  strongs: g,
  greek: info.greek,
  count: info.count,
  suggested: SUGGESTIONS[g] || '(unknown)',
}));

const report = {
  stats: {
    totalChapters: chapters.length,
    totalWords,
    wordsWithStrongs,
    wordsWithMeaning,
    coverage: coverage.toFixed(2) + '%',
    strongsCoverage: strongsCoverage.toFixed(2) + '%',
    uniqueMissingStrongs: missingUnique,
    qualityScore: score,
  },
  verified,
  mismatches,
  top20MissingMeanings: top20Missing,
  sampleIssues: sampleReport.filter(r => r.issues.length > 0),
};

console.log(JSON.stringify(report, null, 2));

// Write markdown report
const md = `# LXX Genesis Conversion - Verification Report

**Generated:** ${new Date().toISOString()}
**File verified:** \`src/data/interlinear-lxx/Genesis.json\`

## Overall Quality Score: ${score}/100

## Statistics
- Total chapters: ${chapters.length} (expected 50)
- Total words: ${totalWords.toLocaleString()}
- Words with Strong's number: ${wordsWithStrongs.toLocaleString()} (${strongsCoverage.toFixed(2)}%)
- Words with Korean meaning: ${wordsWithMeaning.toLocaleString()} (${coverage.toFixed(2)}%)
- Unique Strong's numbers lacking Korean meaning: ${missingUnique}

## 1. Greek Text Accuracy (Spot Verification)

### Verified Correct (${verified.length}/${expectations.length})
${verified.map(v => `- **Gen ${v.ref}**: \`${v.actual}\``).join('\n')}

### Mismatches (${mismatches.length})
${mismatches.length === 0 ? '*None*' : mismatches.map(m => `- **Gen ${m.ref}**: ${m.issue}\n  - Actual: \`${m.actual || 'N/A'}\`\n  - Missing words: ${JSON.stringify(m.missing || [])}`).join('\n')}

## 2. Korean Meaning Quality (30 random verses sampled)

${sampleReport.filter(r => r.issues.length > 0).length === 0 ? 'No suspect Korean meanings found in sample.' : sampleReport.filter(r => r.issues.length > 0).map(r => `### Gen ${r.ref}\n${r.issues.map(i => `- ${i.word} → "${i.meaning}" (${i.issue})`).join('\n')}`).join('\n\n')}

## 3. Coverage Gap Analysis

### Top 20 Missing Korean Meanings (most frequent)

| Strong's | Greek | Count | Suggested Korean |
|----------|-------|-------|------------------|
${top20Missing.map(m => `| ${m.strongs} | ${m.greek} | ${m.count} | ${m.suggested} |`).join('\n')}

Full list written to: \`scripts/lxx-missing-meanings.json\`

## 4. Cross-Reference Notes

Genesis uses many common NT-shared words. Items to watch in LXX context:
- G1093 (γῆ): can mean "land/country" in LXX narrative (not just "earth")
- G5590 (ψυχή): "life/living being" in Gen 1-2 (not just "soul")
- G4690 (σπέρμα): "seed/descendants" (Gen 3:15, 12:7)
- G1242 (διαθήκη): "covenant" (testament in NT)
- G2316 (θεός): LXX often translates both Elohim and YHWH-related forms

## Quality Score Breakdown
- Meaning coverage (50%): ${coverage.toFixed(1)} → ${(0.5 * coverage).toFixed(1)} pts
- Strong's coverage (20%): ${strongsCoverage.toFixed(1)} → ${(0.2 * strongsCoverage).toFixed(1)} pts
- Verse accuracy (30%): ${verseHitRate.toFixed(1)} → ${(0.3 * verseHitRate).toFixed(1)} pts
- **Total: ${score}/100**
`;

fs.writeFileSync(path.resolve(__dirname, 'lxx-genesis-verification.md'), md, 'utf8');
console.log('\n--- Report written to scripts/lxx-genesis-verification.md ---');
console.log('--- Missing meanings written to scripts/lxx-missing-meanings.json ---');
