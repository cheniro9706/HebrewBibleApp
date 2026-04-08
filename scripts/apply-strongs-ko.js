// Strong's 번호 기반 한국어 뜻 매핑 적용
const fs = require('fs');
const path = require('path');
const strongsKo = require('./strongs-korean-dict');

const interlinearDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(interlinearDir).filter(f => f.endsWith('.json'));

let totalUpdated = 0;

for (const file of files) {
  const filePath = path.join(interlinearDir, file);
  const bookData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let updated = 0;

  for (const chapter of Object.values(bookData)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        if (word.strongs && strongsKo[word.strongs]) {
          word.meaning = strongsKo[word.strongs];
          updated++;
        }
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(bookData));
  if (updated > 0) console.log(`  ${file}: ${updated}개 업데이트`);
  totalUpdated += updated;
}

console.log(`\n총 ${totalUpdated}개 단어에 Strong's 한국어 뜻 적용`);
