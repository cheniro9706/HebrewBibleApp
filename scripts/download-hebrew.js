// 구약 히브리어 전체 XML 다운로드 (OpenScriptures OSHB)
const https = require('https');
const fs = require('fs');
const path = require('path');

const BOOKS = [
  'Gen', 'Exod', 'Lev', 'Num', 'Deut', 'Josh', 'Judg', 'Ruth',
  '1Sam', '2Sam', '1Kgs', '2Kgs', '1Chr', '2Chr', 'Ezra', 'Neh',
  'Esth', 'Job', 'Ps', 'Prov', 'Eccl', 'Song', 'Isa', 'Jer',
  'Lam', 'Ezek', 'Dan', 'Hos', 'Joel', 'Amos', 'Obad', 'Jonah',
  'Mic', 'Nah', 'Hab', 'Zeph', 'Hag', 'Zech', 'Mal'
];

const BASE_URL = 'https://raw.githubusercontent.com/openscriptures/morphhb/master/wlc/';
const OUT_DIR = path.join(__dirname);

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => resolve(data));
      res.on('error', reject);
    }).on('error', reject);
  });
}

async function main() {
  const hebrewDir = path.join(OUT_DIR, 'hebrew-xml');
  if (!fs.existsSync(hebrewDir)) fs.mkdirSync(hebrewDir, { recursive: true });

  for (const book of BOOKS) {
    const outFile = path.join(hebrewDir, `${book}.xml`);
    if (fs.existsSync(outFile)) {
      console.log(`Skip ${book} (already exists)`);
      continue;
    }
    console.log(`Downloading ${book}...`);
    try {
      const data = await download(`${BASE_URL}${book}.xml`);
      fs.writeFileSync(outFile, data);
      console.log(`  OK (${(data.length / 1024).toFixed(0)} KB)`);
    } catch (e) {
      console.error(`  FAILED: ${e.message}`);
    }
  }
  console.log('Done!');
}

main();
