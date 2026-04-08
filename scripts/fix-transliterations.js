/**
 * Fix bad auto-transliterations back to proper Korean
 * Maps Strong's numbers to correct Korean names/meanings
 */
const fs = require('fs');
const path = require('path');

// Load original English meanings
const dump = require('./english-meanings-dump.json');

// Proper Korean translations for ALL Strong's numbers that were badly transliterated
const fixMap = {
  // === PROPER NAMES (사람) ===
  'H53': '압살롬', 'H3092': '여호사밧', 'H3083': '여호나단', 'H40': '아비멜렉',
  'H4782': '모르드개', 'H5019': '느부갓네살', 'H1841': '다니엘', 'H3077': '여호야다',
  'H1130': '벤하닷', 'H3458': '이스마엘', 'H3485': '잇사갈', 'H2148': '스가랴',
  'H1141': '브나야', 'H558': '아마시야', 'H5654': '오벳에돔', 'H1436': '그달리야',
  'H5020': '느부갓네살', 'H3088': '여호람', 'H325': '아하수에로', 'H54': '아비아달',
  'H5664': '아벳느고', 'H2608': '하나냐', 'H138': '아도니야', 'H2216': '스룹바벨',
  'H6372': '비느하스', 'H3110': '요하난', 'H378': '이스보셋', 'H302': '아히도벨',
  'H3059': '여호아하스', 'H1909': '하다드에셀', 'H511': '엘가나', 'H6022': '아마시야',
  'H4324': '미갈', 'H2696': '헤스론', 'H3270': '야아셀', 'H1052': '벧산',
  'H1339': '밧세바', 'H4321': '미가야', 'H7157': '기럇여아림', 'H3157': '이스르엘',

  // === PROPER NAMES (지명) ===
  'H884': '브엘세바', 'H1053': '벧세메스', 'H1032': '벧호론', 'H4709': '미스바',
  'H895': '바벨론', 'H6947': '가데스바네아', 'H2374': '선견자',

  // === PEOPLES / TRIBES ===
  'H3778': '갈대아인', 'H4713': '이집트인', 'H3064': '유대인', 'H2850': '헷인',
  'H5680': '히브리인', 'H2074': '스불론',

  // === GREEK NAMES ===
  'G3109': '마게도냐', 'G4892': '산헤드린(공회)',

  // === COMMON WORDS badly transliterated ===
  'G3841': '전능자', 'G1198': '죄수', 'G4269': '부모', 'H8462': '시작',
  'H4138': '출생', 'H6297': '시체', 'H8403': '형상', 'H1780': '심판',
  'G5218': '순종', 'H4549': '녹다', 'H7934': '거민', 'H7684': '실수',
  'H8219': '저지대', 'G3619': '건물', 'G203': '할례없음',
  'H7488': '번성하는', 'H7620': '칠일', 'H7190': '완고한', 'H5627': '배역',
  'H4185': '접촉', 'H8457': '음란', 'H819': '죄', 'H4295': '아래로',
  'H4339': '공평', 'G38': '거룩', 'G4394': '예언', 'H199': '그러나',
  'G2406': '제사장직', 'H7455': '악함', 'H8201': '판결', 'H1576': '보응',
  'H650': '골짜기', 'H8482': '가장 낮은', 'H3974': '빛나는',
  'G3566': '신랑', 'H7956': '요청', 'H1305': '정결한', 'H4925': '기름짐',
  'G318': '필요', 'H8656': '디르사', 'H1295': '저수지', 'H3607': '제한하다',
  'H2486': '사악한', 'H2513': '아름다움', 'H7431': '기는 것',
  'H1265': '잣나무', 'H8552': '완전하다',
};

// Now scan ALL interlinear files for any remaining bad transliterations
// and fix them using the dump to find proper meanings
const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));
const koreanRegex = /[가-힣]/;

// Build a comprehensive fix map from Strong's numbers
// For any Strong's entry where the current meaning looks like a bad transliteration
function isBadTransliteration(meaning) {
  if (!meaning || !koreanRegex.test(meaning)) return false;
  const m = meaning.trim();
  // Long Korean with consecutive consonant-vowel patterns from transliteration
  if (m.length <= 5) return false;
  if (m.includes(' ') || m.includes('~') || m.includes('(')) return false;
  if (m.endsWith('하다') || m.endsWith('되다') || m.endsWith('이다')) return false;
  if (m.endsWith('한') || m.endsWith('는') || m.endsWith('의') || m.endsWith('을') || m.endsWith('를')) return false;

  // Count suspicious transliteration syllable patterns
  const transPatterns = /[브프크드트스즈므느르흐][아에이오우]/g;
  const matches = m.match(transPatterns);
  if (matches && matches.length >= 3) return true;

  // Very long single words with no real meaning markers
  if (m.length > 8 && !m.includes('하') && !m.includes('된') && !m.includes('의')) return true;

  return false;
}

// Additional name lookup for Hebrew/Greek proper names
const properNameFixes = {
  // Common biblical name patterns from Strong's
  'Abshalom': '압살롬', 'Jehoshaphat': '여호사밧', 'Jehonathan': '여호나단',
  'Kasdite': '갈대아인', 'Mitsrite': '이집트인', 'Jehudite': '유대인',
  'Abimelek': '아비멜렉', 'Mordecai': '모르드개', 'Danijel': '다니엘',
  'Jehojada': '여호야다', 'Jishmael': '이스마엘', 'Chittite': '헷인',
  'Zebulon': '스불론', 'Jissaskar': '잇사갈', 'Zecarjah': '스가랴',
  'Benajah': '브나야', 'Amatsjah': '아마시야', 'Gedaljah': '그달리야',
  'Achashverosh': '아하수에로', 'Ebjathar': '아비아달', 'Chananjah': '하나냐',
  'Adonijah': '아도니야', 'Zerubbabel': '스룹바벨', 'Pinechas': '비느하스',
  'Jochanan': '요하난', 'Jehoram': '여호람', 'Jehoahaz': '여호아하스',
  'Hadadezer': '하다드에셀', 'Elkanah': '엘가나', 'Hezron': '헤스론',
  'Bathsheba': '밧세바', 'Michaiah': '미가야',
  'Almighty': '전능자', 'prisoner': '죄수', 'parents': '부모',
  'commencement': '시작', 'nativity': '출생', 'carcase': '시체',
  'obedience': '순종', 'building': '건물', 'prophecy': '예언',
  'bridegroom': '신랑', 'holiness': '거룩', 'priesthood': '제사장직',
  'necessity': '필요', 'request': '요청', 'judgment': '심판',
  'reservoir': '저수지', 'structure': '형상', 'treatment': '보응',
  'evenness': '공평', 'brightness': '광채', 'badness': '악함',
  'sentence': '판결', 'guiltiness': '죄', 'profaned': '더럽힌',
  'obstinate': '완고한', 'apostasy': '배역', 'harlotries': '음란',
  'fatness': '기름짐', 'downward': '아래로', 'lowermost': '가장 낮은',
  'luminous': '빛나는', 'resident': '거민', 'mistake': '실수',
  'flourishing': '번성하는', 'lowland': '저지대', 'verdant': '푸른',
  'sevened': '칠일', 'contact': '접촉', 'clarify': '정결한',
  'Macedonia': '마게도냐', 'Sanhedrin': '산헤드린(공회)',
  'uncircumcision': '할례없음', 'containing': '골짜기',
  'restrict': '제한하다', 'liquefied': '녹다', 'completeness': '완전',
  'smoothness': '아름다움', 'reptile': '기는 것', 'cypress': '잣나무',
  'however': '그러나', 'profaneness': '사악한',
};

let fixed = 0;
let totalBad = 0;

for (const file of files) {
  const filePath = path.join(intDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  for (const chapter of Object.values(data)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        if (!word.meaning) continue;

        // Check if this word has a fix in our map (by Strong's number)
        if (word.strongs && fixMap[word.strongs]) {
          if (isBadTransliteration(word.meaning)) {
            word.meaning = fixMap[word.strongs];
            modified = true;
            fixed++;
            continue;
          }
        }

        // Check if the meaning is a bad transliteration
        if (isBadTransliteration(word.meaning) && word.strongs) {
          totalBad++;

          // Look up the original English meaning
          const origEnglish = dump[word.strongs];
          if (origEnglish) {
            // Check our proper name fixes
            const fix = properNameFixes[origEnglish] || properNameFixes[origEnglish.replace(/\.$/, '')];
            if (fix) {
              word.meaning = fix;
              modified = true;
              fixed++;
              continue;
            }

            // For remaining proper names: use a better transliteration
            // or just use the canonical Korean biblical name
          }
        }
      }
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }
}

console.log('=== Bad Transliteration Fix ===');
console.log('Total bad transliterations found:', totalBad);
console.log('Fixed:', fixed);

// Now regenerate the literal bible
console.log('\\nRegenerating literal translations...');
const literalBible = {};
let litCount = 0;
for (const file of files) {
  const bookName = file.replace('.json', '');
  const data = JSON.parse(fs.readFileSync(path.join(intDir, file), 'utf8'));
  literalBible[bookName] = {};
  for (const [ch, verses] of Object.entries(data)) {
    literalBible[bookName][ch] = {};
    for (const [v, words] of Object.entries(verses)) {
      if (!Array.isArray(words) || words.length === 0) continue;
      const meanings = words.map(w => w.meaning || '').filter(m => m.trim() !== '');
      if (meanings.length === 0) continue;
      let literal = meanings.join(' ').replace(/\s+/g, ' ').trim();
      if (literal) { literalBible[bookName][ch][v] = literal; litCount++; }
    }
  }
}
fs.writeFileSync(path.join(__dirname, '..', 'src', 'data', 'bible-literal.json'), JSON.stringify(literalBible));
console.log('Literal regenerated:', litCount, 'verses');
