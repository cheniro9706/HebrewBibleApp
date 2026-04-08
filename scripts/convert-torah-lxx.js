// convert-torah-lxx.js
// Iteration 3: Convert Exodus, Leviticus, Numbers, Deuteronomy to LXX interlinear JSON.
// Uses the aligned LXX-Rahlfs CSVs + OSSP LxxLemmas verse maps.

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// Books to convert (OSSP order: Gen, Exod, Lev, Num, Deut ...)
// Offset for book X = total words in all earlier OSSP books.
const TARGETS = [
  { name: 'Exodus',      stem: 'Exod' },
  { name: 'Leviticus',   stem: 'Lev'  },
  { name: 'Numbers',     stem: 'Num'  },
  { name: 'Deuteronomy', stem: 'Deut' },
];

function loadOssp(stem) {
  const fp = path.join(SCRIPTS_DIR, `lxx_${stem}.js`);
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
}

function countWords(data) {
  let n = 0;
  for (const k of Object.keys(data)) n += data[k].length;
  return n;
}

function loadLines(file, col) {
  const lines = fs.readFileSync(path.join(SCRIPTS_DIR, file), 'utf8').split('\n');
  const out = [''];
  for (const ln of lines) {
    if (!ln.trim()) continue;
    const p = ln.split('\t');
    out.push(p[col] || '');
  }
  return out;
}

function run() {
  console.log('Building NT Korean lookup...');
  const ntLookup = buildNTLookup();

  console.log('Loading LXX Rahlfs aligned files...');
  const wordsByLine = loadLines('lxx_text_accented.csv', 2);
  const strongsByLine = loadLines('lxx_final_Strongs.csv', 1);
  const morphByLine = loadLines('lxx_morph.csv', 1);
  console.log(`  ${wordsByLine.length - 1} words / ${strongsByLine.length - 1} strongs / ${morphByLine.length - 1} morph`);

  // Compute offset: need word counts for Gen then cumulative for Exod/Lev/Num.
  const gen = loadOssp('Gen');
  const exod = loadOssp('Exod');
  const lev = loadOssp('Lev');
  const num = loadOssp('Num');
  const deut = loadOssp('Deut');

  const genCount = countWords(gen);
  const exodCount = countWords(exod);
  const levCount = countWords(lev);
  const numCount = countWords(num);
  const deutCount = countWords(deut);
  console.log(`Gen=${genCount} Exod=${exodCount} Lev=${levCount} Num=${numCount} Deut=${deutCount}`);

  const offsets = {
    Exod: genCount,
    Lev:  genCount + exodCount,
    Num:  genCount + exodCount + levCount,
    Deut: genCount + exodCount + levCount + numCount,
  };

  // Sanity: Gen line 1 should be "ἐν"
  console.log(`[sanity] Gen line 1: "${wordsByLine[1]}" (expected "ἐν")`);
  console.log(`[sanity] Exod first word at line ${offsets.Exod + 1}: "${wordsByLine[offsets.Exod + 1]}"`);
  // expected first word of Exod 1.1 in Rahlfs: "ταῦτα" (these are the names...)

  const datasets = { Exodus: exod, Leviticus: lev, Numbers: num, Deuteronomy: deut };
  const stats = {};

  for (const { name, stem } of TARGETS) {
    const data = datasets[name];
    const startOffset = offsets[stem];
    console.log(`\n== ${name} (offset=${startOffset}) ==`);
    const out = {};
    let idx = startOffset;
    let total = 0, withMeaning = 0, verses = 0;
    const uniqStrongs = new Set();
    const missingStrongs = {};
    for (const ref of Object.keys(data)) {
      const [, ch, vs] = ref.split('.');
      if (!out[ch]) out[ch] = {};
      if (!out[ch][vs]) { out[ch][vs] = []; verses++; }
      for (const w of data[ref]) {
        idx++;
        const word = wordsByLine[idx] || w.lemma || '';
        const strongs = strongsByLine[idx] || '';
        const morphCode = morphByLine[idx] || '';
        const meaning = strongs && ntLookup[strongs] ? ntLookup[strongs] : '';
        if (strongs) uniqStrongs.add(strongs);
        if (meaning) withMeaning++;
        else if (strongs) missingStrongs[strongs] = (missingStrongs[strongs] || 0) + 1;
        total++;
        out[ch][vs].push({
          word,
          translit: '',
          meaning,
          strongs,
          morph: morphToKorean(morphCode),
        });
      }
    }
    const outFile = path.join(OUT_DIR, `${name}.json`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
    const pct = total ? ((withMeaning / total) * 100).toFixed(1) : '0.0';
    const missingCount = Object.keys(missingStrongs).length;
    console.log(`  wrote ${name}.json  verses=${verses} words=${total} coverage=${withMeaning}/${total} (${pct}%)  uniqG=${uniqStrongs.size}  missingG=${missingCount}`);
    // first word sanity
    console.log(`  first word: "${wordsByLine[startOffset + 1]}"  last word: "${wordsByLine[idx]}"`);
    stats[name] = {
      verses, words: total, withMeaning, pct: parseFloat(pct),
      uniqueStrongs: uniqStrongs.size,
      missingStrongs: missingCount,
    };
  }

  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-torah-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');
  console.log('\nDone.');
  console.log(JSON.stringify(stats, null, 2));
}

run();
