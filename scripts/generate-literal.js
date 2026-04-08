/**
 * Generate literal (직역) translations from interlinear word-by-word data
 * Combines each word's Korean meaning into a sentence-level literal translation
 */
const fs = require('fs');
const path = require('path');

const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));

// Book file name → book ID mapping
const bookFileToId = {
  'Genesis': '1', 'Exodus': '2', 'Leviticus': '3', 'Numbers': '4', 'Deuteronomy': '5',
  'Joshua': '6', 'Judges': '7', 'Ruth': '8', '1Samuel': '9', '2Samuel': '10',
  '1Kings': '11', '2Kings': '12', '1Chronicles': '13', '2Chronicles': '14',
  'Ezra': '15', 'Nehemiah': '16', 'Esther': '17', 'Job': '18', 'Psalms': '19',
  'Proverbs': '20', 'Ecclesiastes': '21', 'SongOfSolomon': '22', 'Isaiah': '23',
  'Jeremiah': '24', 'Lamentations': '25', 'Ezekiel': '26', 'Daniel': '27',
  'Hosea': '28', 'Joel': '29', 'Amos': '30', 'Obadiah': '31', 'Jonah': '32',
  'Micah': '33', 'Nahum': '34', 'Habakkuk': '35', 'Zephaniah': '36',
  'Haggai': '37', 'Zechariah': '38', 'Malachi': '39',
  'Matthew': '40', 'Mark': '41', 'Luke': '42', 'John': '43', 'Acts': '44',
  'Romans': '45', '1Corinthians': '46', '2Corinthians': '47', 'Galatians': '48',
  'Ephesians': '49', 'Philippians': '50', 'Colossians': '51',
  '1Thessalonians': '52', '2Thessalonians': '53', '1Timothy': '54', '2Timothy': '55',
  'Titus': '56', 'Philemon': '57', 'Hebrews': '58', 'James': '59',
  '1Peter': '60', '2Peter': '61', '1John': '62', '2John': '63', '3John': '64',
  'Jude': '65', 'Revelation': '66',
};

const literalBible = {};
let totalVerses = 0;
let generatedVerses = 0;

for (const file of files) {
  const bookName = file.replace('.json', '');
  const bookId = bookFileToId[bookName];
  if (!bookId) {
    console.log('Unknown book file:', file);
    continue;
  }

  const data = JSON.parse(fs.readFileSync(path.join(intDir, file), 'utf8'));
  literalBible[bookId] = {};

  for (const [chapter, verses] of Object.entries(data)) {
    literalBible[bookId][chapter] = {};

    for (const [verse, words] of Object.entries(verses)) {
      totalVerses++;
      if (!Array.isArray(words) || words.length === 0) continue;

      // Build literal translation from word meanings
      const meanings = words
        .map(w => w.meaning || '')
        .filter(m => m.trim() !== '');

      if (meanings.length === 0) continue;

      // Join meanings, clean up spacing
      let literal = meanings.join(' ')
        .replace(/\s+/g, ' ')
        .replace(/\s([,.])/g, '$1')
        .trim();

      if (literal) {
        literalBible[bookId][chapter][verse] = literal;
        generatedVerses++;
      }
    }
  }
}

// Save as compact JSON
const outPath = path.join(__dirname, '..', 'src', 'data', 'bible-literal.json');
fs.writeFileSync(outPath, JSON.stringify(literalBible));

const sizeMB = (fs.statSync(outPath).size / 1024 / 1024).toFixed(1);
console.log('=== 직역 성경 생성 완료 ===');
console.log('총 절:', totalVerses);
console.log('직역 생성:', generatedVerses);
console.log('파일 크기:', sizeMB + 'MB');
console.log('저장:', outPath);
