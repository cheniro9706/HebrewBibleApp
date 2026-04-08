// 인터리니어 데이터를 책별 개별 파일로 분리
const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'src', 'data');
const interlinearDir = path.join(dataDir, 'interlinear');

if (!fs.existsSync(interlinearDir)) fs.mkdirSync(interlinearDir, { recursive: true });

const allData = JSON.parse(fs.readFileSync(path.join(dataDir, 'bible-interlinear.json'), 'utf8'));

let totalSize = 0;
for (const [bookId, bookData] of Object.entries(allData)) {
  const outPath = path.join(interlinearDir, `${bookId}.json`);
  const json = JSON.stringify(bookData);
  fs.writeFileSync(outPath, json);
  const size = json.length;
  totalSize += size;
  console.log(`${bookId}: ${(size / 1024).toFixed(0)} KB`);
}

console.log(`\nTotal: ${(totalSize / 1024 / 1024).toFixed(1)} MB in ${Object.keys(allData).length} files`);

// 큰 통합 파일 삭제
fs.unlinkSync(path.join(dataDir, 'bible-interlinear.json'));
console.log('Removed bible-interlinear.json (replaced with per-book files)');
