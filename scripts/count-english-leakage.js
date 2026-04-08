const fs = require('fs');
const path = require('path');
const data = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../src/data/interlinear-lxx/Genesis.json'), 'utf8'));
const leaks = {};
let total = 0;
for (const c of Object.keys(data)) {
  for (const v of Object.keys(data[c])) {
    for (const w of data[c][v]) {
      if (w.meaning && /[A-Za-z]/.test(w.meaning)) {
        total++;
        const key = w.strongs + '|' + w.meaning;
        if (!leaks[key]) leaks[key] = { strongs: w.strongs, meaning: w.meaning, example: w.word, count: 0 };
        leaks[key].count++;
      }
    }
  }
}
const sorted = Object.values(leaks).sort((a,b)=>b.count-a.count);
console.log('Total word-instances with English leakage:', total);
console.log('Unique patterns:', sorted.length);
console.log('\nTop 25:');
for (const l of sorted.slice(0, 25)) {
  console.log(`  ${l.strongs} ${l.example} → "${l.meaning}" (${l.count}x)`);
}
fs.writeFileSync(path.resolve(__dirname, 'lxx-english-leakage.json'), JSON.stringify(sorted, null, 2), 'utf8');
