const fs = require('fs');
const path = require('path');

// =========================================================
// 1. 한국어 성경 변환
// =========================================================
console.log('=== 한국어 성경 변환 ===');
let koRawStr = fs.readFileSync(path.join(__dirname, 'ko_ko_raw.json'), 'utf8');
// Remove UTF-8 BOM if present
if (koRawStr.charCodeAt(0) === 0xFEFF) koRawStr = koRawStr.slice(1);
const koRaw = JSON.parse(koRawStr);

// 영어 이름 매핑 (thiagobodruk 순서 → 우리 앱 bookId)
const BOOK_IDS = [
  'Genesis','Exodus','Leviticus','Numbers','Deuteronomy',
  'Joshua','Judges','Ruth','1Samuel','2Samuel',
  '1Kings','2Kings','1Chronicles','2Chronicles','Ezra',
  'Nehemiah','Esther','Job','Psalms','Proverbs',
  'Ecclesiastes','SongOfSolomon','Isaiah','Jeremiah','Lamentations',
  'Ezekiel','Daniel','Hosea','Joel','Amos',
  'Obadiah','Jonah','Micah','Nahum','Habakkuk',
  'Zephaniah','Haggai','Zechariah','Malachi',
  // 신약
  'Matthew','Mark','Luke','John','Acts',
  'Romans','1Corinthians','2Corinthians','Galatians','Ephesians',
  'Philippians','Colossians','1Thessalonians','2Thessalonians',
  '1Timothy','2Timothy','Titus','Philemon','Hebrews',
  'James','1Peter','2Peter','1John','2John','3John',
  'Jude','Revelation'
];

const bibleKo = {};
koRaw.forEach((book, idx) => {
  const bookId = BOOK_IDS[idx];
  if (!bookId) return;
  bibleKo[bookId] = {};
  book.chapters.forEach((verses, chIdx) => {
    const ch = String(chIdx + 1);
    bibleKo[bookId][ch] = {};
    verses.forEach((text, vIdx) => {
      // 원본 데이터에 " !" 같은 마커가 있으면 제거
      bibleKo[bookId][ch][String(vIdx + 1)] = text.replace(/\s*!$/, '').trim();
    });
  });
});

const koOutPath = path.join(__dirname, '..', 'src', 'data', 'bible-ko.json');
fs.writeFileSync(koOutPath, JSON.stringify(bibleKo));
const koSize = (fs.statSync(koOutPath).size / 1024 / 1024).toFixed(1);
console.log(`bible-ko.json: ${Object.keys(bibleKo).length}권, ${koSize}MB`);

// =========================================================
// 2. 히브리어 구약 인터리니어 변환
// =========================================================
console.log('\n=== 히브리어 구약 인터리니어 변환 ===');

const OSHB_TO_BOOKID = {
  'Gen':'Genesis','Exod':'Exodus','Lev':'Leviticus','Num':'Numbers','Deut':'Deuteronomy',
  'Josh':'Joshua','Judg':'Judges','Ruth':'Ruth','1Sam':'1Samuel','2Sam':'2Samuel',
  '1Kgs':'1Kings','2Kgs':'2Kings','1Chr':'1Chronicles','2Chr':'2Chronicles',
  'Ezra':'Ezra','Neh':'Nehemiah','Esth':'Esther','Job':'Job','Ps':'Psalms',
  'Prov':'Proverbs','Eccl':'Ecclesiastes','Song':'SongOfSolomon','Isa':'Isaiah',
  'Jer':'Jeremiah','Lam':'Lamentations','Ezek':'Ezekiel','Dan':'Daniel',
  'Hos':'Hosea','Joel':'Joel','Amos':'Amos','Obad':'Obadiah','Jonah':'Jonah',
  'Mic':'Micah','Nah':'Nahum','Hab':'Habakkuk','Zeph':'Zephaniah',
  'Hag':'Haggai','Zech':'Zechariah','Mal':'Malachi'
};

// 간단한 형태소 코드 → 한국어
const MORPH_MAP = {
  'A': '형용사', 'C': '접속사', 'D': '부사', 'N': '명사', 'P': '대명사',
  'R': '전치사', 'S': '접미사', 'T': '조사', 'V': '동사', 'X': '불변사',
};

function parseMorph(morph) {
  if (!morph) return '';
  // morph like "HR/Ncfsa" or "HVqp3ms"
  const parts = morph.replace(/^H/, '').split('/');
  return parts.map(p => {
    const code = p.charAt(0);
    return MORPH_MAP[code] || p;
  }).join('+');
}

function parseStrongsLemma(lemma) {
  if (!lemma) return '';
  // lemma like "b/7225" or "1254 a" or "d/8064"
  const parts = lemma.split('/');
  const numPart = parts[parts.length - 1].replace(/\s*[a-z]$/, '').trim();
  const num = parseInt(numPart);
  if (isNaN(num)) return '';
  return 'H' + num;
}

function parseHebrewXml(xmlContent) {
  const result = {};
  // Extract verses using regex (lightweight, no XML parser needed)
  const verseRegex = /<verse osisID="([^"]+)">([\s\S]*?)<\/verse>/g;
  let verseMatch;

  while ((verseMatch = verseRegex.exec(xmlContent)) !== null) {
    const osisId = verseMatch[1]; // e.g. "Gen.1.1"
    const verseContent = verseMatch[2];

    const idParts = osisId.split('.');
    const chapter = idParts[1];
    const verse = idParts[2];

    if (!result[chapter]) result[chapter] = {};

    // Extract words
    const wordRegex = /<w\s+lemma="([^"]*)"[^>]*morph="([^"]*)"[^>]*>([^<]+)<\/w>/g;
    let wordMatch;
    const words = [];

    while ((wordMatch = wordRegex.exec(verseContent)) !== null) {
      const lemma = wordMatch[1];
      const morph = wordMatch[2];
      let word = wordMatch[3];

      // Remove cantillation marks and joining slashes
      word = word.replace(/\//g, '');

      words.push({
        word: word,
        translit: '',  // Will be empty for now (transliteration requires extra library)
        meaning: '',   // Will be filled from Strong's dictionary
        strongs: parseStrongsLemma(lemma),
        morph: parseMorph(morph),
      });
    }

    if (words.length > 0) {
      result[chapter][verse] = words;
    }
  }

  return result;
}

const hebrewDir = path.join(__dirname, 'hebrew-xml');
const bibleHebrew = {};
let totalOtWords = 0;

for (const [oshbName, bookId] of Object.entries(OSHB_TO_BOOKID)) {
  const xmlPath = path.join(hebrewDir, `${oshbName}.xml`);
  if (!fs.existsSync(xmlPath)) {
    console.log(`  Skip ${bookId} (no XML)`);
    continue;
  }
  const xml = fs.readFileSync(xmlPath, 'utf8');
  const parsed = parseHebrewXml(xml);
  bibleHebrew[bookId] = parsed;

  let wordCount = 0;
  for (const ch of Object.values(parsed)) {
    for (const v of Object.values(ch)) {
      wordCount += v.length;
    }
  }
  totalOtWords += wordCount;
  console.log(`  ${bookId}: ${Object.keys(parsed).length}장, ${wordCount}단어`);
}

// =========================================================
// 3. 그리스어 신약 인터리니어 변환
// =========================================================
console.log('\n=== 그리스어 신약 인터리니어 변환 ===');

const NT_BOOK_NUM = {
  '40':'Matthew','41':'Mark','42':'Luke','43':'John','44':'Acts',
  '45':'Romans','46':'1Corinthians','47':'2Corinthians','48':'Galatians',
  '49':'Ephesians','50':'Philippians','51':'Colossians','52':'1Thessalonians',
  '53':'2Thessalonians','54':'1Timothy','55':'2Timothy','56':'Titus',
  '57':'Philemon','58':'Hebrews','59':'James','60':'1Peter','61':'2Peter',
  '62':'1John','63':'2John','64':'3John','65':'Jude','66':'Revelation'
};

const GREEK_MORPH_MAP = {
  'N': '명사', 'V': '동사', 'A': '형용사', 'D': '부사', 'P': '전치사',
  'C': '접속사', 'R': '대명사', 'I': '감탄사', 'T': '관사', 'X': '불변사',
};

function parseGreekMorph(morphCode) {
  if (!morphCode) return '';
  // morphCode like "N-NSF" or "V-PAI-3S"
  const mainType = morphCode.charAt(0);
  return GREEK_MORPH_MAP[mainType] || morphCode;
}

const csvPath = path.join(__dirname, 'greek-csv', 'OpenGNT_keyedFeatures.csv');
const csvContent = fs.readFileSync(csvPath, 'utf8');
const lines = csvContent.split('\n');

const bibleGreek = {};
let totalNtWords = 0;

for (let i = 1; i < lines.length; i++) {
  const line = lines[i].trim();
  if (!line) continue;

  const cols = line.split('\t');
  if (cols.length < 9) continue;

  // 〔book｜chapter｜verse〕
  const refMatch = cols[4].match(/〔(\d+)｜(\d+)｜(\d+)〕/);
  if (!refMatch) continue;

  const bookNum = refMatch[1];
  const chapter = refMatch[2];
  const verse = refMatch[3];

  const bookId = NT_BOOK_NUM[bookNum];
  if (!bookId) continue;

  // 〔TANTT〕 - contains greek word, Strong's, morphology
  // Format: 〔BIMNRSTWH=Βίβλος=G0976=N-NSF;〕
  const tanttMatch = cols[7].match(/=([^=]+)=(G\d+)=([^;]+);/);
  if (!tanttMatch) continue;

  const greekWord = tanttMatch[1];
  const strongs = tanttMatch[2].replace(/^G0+/, 'G');
  const morph = tanttMatch[3];

  // 〔MounceGloss｜TyndaleHouseGloss｜OpenGNTGloss〕
  const glossMatch = cols[8].match(/〔([^｜]*)｜([^｜]*)｜([^〕]*)〕/);
  const meaning = glossMatch ? glossMatch[1] : '';

  if (!bibleGreek[bookId]) bibleGreek[bookId] = {};
  if (!bibleGreek[bookId][chapter]) bibleGreek[bookId][chapter] = {};
  if (!bibleGreek[bookId][chapter][verse]) bibleGreek[bookId][chapter][verse] = [];

  bibleGreek[bookId][chapter][verse].push({
    word: greekWord,
    translit: '',
    meaning: meaning,
    strongs: strongs,
    morph: parseGreekMorph(morph),
  });

  totalNtWords++;
}

for (const bookId of Object.keys(bibleGreek)) {
  const chapters = Object.keys(bibleGreek[bookId]).length;
  let wordCount = 0;
  for (const ch of Object.values(bibleGreek[bookId])) {
    for (const v of Object.values(ch)) {
      wordCount += v.length;
    }
  }
  console.log(`  ${bookId}: ${chapters}장, ${wordCount}단어`);
}

// =========================================================
// 4. 통합 인터리니어 JSON 저장
// =========================================================
console.log('\n=== 저장 ===');

// 히브리어 + 그리스어 합치기
const bibleInterlinear = { ...bibleHebrew, ...bibleGreek };

const intOutPath = path.join(__dirname, '..', 'src', 'data', 'bible-interlinear.json');
fs.writeFileSync(intOutPath, JSON.stringify(bibleInterlinear));
const intSize = (fs.statSync(intOutPath).size / 1024 / 1024).toFixed(1);

console.log(`bible-interlinear.json: ${Object.keys(bibleInterlinear).length}권`);
console.log(`  구약 ${totalOtWords}단어 + 신약 ${totalNtWords}단어`);
console.log(`  파일 크기: ${intSize}MB`);
console.log('\nDone!');
