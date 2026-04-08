// Strong's 사전에서 뜻을 추출하여 인터리니어 파일에 추가
const fs = require('fs');
const path = require('path');

// =========================================================
// 1. 히브리어 Strong's 사전 파싱
// =========================================================
console.log('=== 히브리어 Strong\'s 사전 파싱 ===');
const hebrewXml = fs.readFileSync(path.join(__dirname, 'HebrewStrong.xml'), 'utf8');

const hebrewDict = {};
const entryRegex = /<entry id="(H\d+)">([\s\S]*?)<\/entry>/g;
let match;
while ((match = entryRegex.exec(hebrewXml)) !== null) {
  const id = match[1];
  const content = match[2];

  // <def> 태그에서 뜻 추출
  const defMatch = content.match(/<def>([^<]+)<\/def>/);
  if (defMatch) {
    hebrewDict[id] = defMatch[1].trim();
  } else {
    // usage에서 추출
    const usageMatch = content.match(/<usage>([^<]+)/);
    if (usageMatch) {
      let usage = usageMatch[1].trim();
      // 첫 번째 의미만
      usage = usage.split(',')[0].split(';')[0].trim();
      if (usage) hebrewDict[id] = usage;
    }
  }
}
console.log(`히브리어 사전: ${Object.keys(hebrewDict).length}개 항목`);

// =========================================================
// 2. 그리스어 뜻은 이미 OpenGNT에서 가져왔으므로 확인만
// =========================================================

// =========================================================
// 3. 인터리니어 파일 업데이트
// =========================================================
console.log('\n=== 인터리니어 파일에 뜻 추가 ===');

const interlinearDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(interlinearDir).filter(f => f.endsWith('.json'));

let totalUpdated = 0;
let totalEmpty = 0;

for (const file of files) {
  const filePath = path.join(interlinearDir, file);
  const bookData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let updated = 0;
  let empty = 0;

  for (const chapter of Object.values(bookData)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        if (!word.meaning || word.meaning === '') {
          const strongs = word.strongs;
          if (strongs && hebrewDict[strongs]) {
            word.meaning = hebrewDict[strongs];
            updated++;
          } else {
            empty++;
          }
        }
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(bookData));
  if (updated > 0 || empty > 0) {
    console.log(`  ${file}: +${updated}개 뜻 추가, ${empty}개 미확인`);
  }
  totalUpdated += updated;
  totalEmpty += empty;
}

console.log(`\n총 ${totalUpdated}개 단어에 뜻 추가, ${totalEmpty}개 미확인`);
console.log('Done!');
