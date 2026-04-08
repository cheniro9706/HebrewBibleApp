// build-genesis-prototype.js
// Iteration 1 prototype: converts Genesis (all chapters) to LXX interlinear JSON.
// Uses Genesis-only since it sits at offset 0 in the aligned LXX-Rahlfs text.
//
// Output: src/data/interlinear-lxx/Genesis.json (and Genesis-ch1-only sample stats)

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function run() {
  console.log('Building NT Korean meaning lookup...');
  const ntLookup = buildNTLookup();

  console.log('Loading Genesis OSSP lemma file...');
  const gen = JSON.parse(fs.readFileSync(path.join(SCRIPTS_DIR, 'lxx_Gen.js'), 'utf8'));

  console.log('Loading aligned LXX Rahlfs text/strongs/morph...');
  const textLines = fs.readFileSync(path.join(SCRIPTS_DIR, 'lxx_text_accented.csv'), 'utf8').split('\n');
  const strongsLines = fs.readFileSync(path.join(SCRIPTS_DIR, 'lxx_final_Strongs.csv'), 'utf8').split('\n');
  const morphLines = fs.readFileSync(path.join(SCRIPTS_DIR, 'lxx_morph.csv'), 'utf8').split('\n');

  const out = {};
  let idx = 0;
  let totalWords = 0;
  let withMeaning = 0;
  let chapterStats = {};
  let missingStrongs = {};

  for (const ref of Object.keys(gen)) {
    const parts = ref.split('.');
    const ch = parts[1];
    const vs = parts[2];
    if (!out[ch]) out[ch] = {};
    if (!out[ch][vs]) out[ch][vs] = [];
    for (const w of gen[ref]) {
      const tParts = (textLines[idx] || '').split('\t');
      const sParts = (strongsLines[idx] || '').split('\t');
      const mParts = (morphLines[idx] || '').split('\t');
      const word = tParts[2] || w.lemma || '';
      const strongs = sParts[1] || '';
      const morphCode = mParts[1] || '';
      const meaning = strongs && ntLookup[strongs] ? ntLookup[strongs] : '';
      if (meaning) withMeaning++;
      else if (strongs) missingStrongs[strongs] = (missingStrongs[strongs] || 0) + 1;
      totalWords++;
      if (!chapterStats[ch]) chapterStats[ch] = { total: 0, covered: 0 };
      chapterStats[ch].total++;
      if (meaning) chapterStats[ch].covered++;
      out[ch][vs].push({
        word,
        translit: '',
        meaning,
        strongs,
        morph: morphToKorean(morphCode),
      });
      idx++;
    }
  }

  const outFile = path.join(OUT_DIR, 'Genesis.json');
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
  const pct = ((withMeaning / totalWords) * 100).toFixed(1);
  console.log(`\nWrote ${outFile}`);
  console.log(`Total words: ${totalWords}`);
  console.log(`With Korean meaning (from NT lookup): ${withMeaning} (${pct}%)`);

  const ch1 = chapterStats['1'];
  if (ch1) console.log(`Chapter 1: ${ch1.covered}/${ch1.total} covered (${(ch1.covered/ch1.total*100).toFixed(1)}%)`);

  // Top 20 missing strongs
  const top = Object.entries(missingStrongs).sort((a,b)=>b[1]-a[1]).slice(0,20);
  console.log('\nTop missing Strong\'s G-numbers (not found in NT):');
  for (const [s, n] of top) console.log(`  ${s}: ${n} occurrences`);

  // Save stats
  fs.writeFileSync(path.join(SCRIPTS_DIR, 'genesis-prototype-stats.json'),
    JSON.stringify({ totalWords, withMeaning, pct, chapterStats, topMissing: top }, null, 2), 'utf8');
}

run();
