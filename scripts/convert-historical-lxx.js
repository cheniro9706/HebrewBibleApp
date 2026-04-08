// convert-historical-lxx.js
// Iteration 4: Convert Historical books (Joshua, Judges, Ruth, 1-2Samuel, 1-2Kings) to LXX interlinear JSON.

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// OSSP canonical order for offset computation (matches iter 3 assumption):
//   Gen, Exod, Lev, Num, Deut, JoshA, JoshB, JudgA, JudgB, Ruth,
//   1Sam, 2Sam, 1Kgs, 2Kgs, ...
// We only convert B-recensions for Josh/Judg (they align with MT).
// Verified against Rahlfs stream by matching first-word signatures:
//   Deut → JoshB(14896) → JoshA(1064) → JudgB(15580) → JudgA(15947) →
//   Ruth → 1Sam → 2Sam → 1Kgs → 2Kgs
// Note: Rahlfs places JoshB before JoshA, and JudgB before JudgA.
// JudgB 1:1 uses "διὰ τοῦ κυρίου"; JudgA 1:1 uses "ἐν κυρίῳ" — confirmed.
const CUMULATIVE_ORDER = [
  'Gen', 'Exod', 'Lev', 'Num', 'Deut',
  'JoshB', 'JoshA', 'JudgB', 'JudgA', 'Ruth',
  '1Sam', '2Sam', '1Kgs', '2Kgs',
];

// Mapping: our-book-name -> OSSP stem (for files to emit)
const TARGETS = [
  { name: 'Joshua',   stem: 'JoshB' },
  { name: 'Judges',   stem: 'JudgB' },
  { name: 'Ruth',     stem: 'Ruth'  },
  { name: '1Samuel',  stem: '1Sam'  },
  { name: '2Samuel',  stem: '2Sam'  },
  { name: '1Kings',   stem: '1Kgs'  },
  { name: '2Kings',   stem: '2Kgs'  },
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

  // Compute cumulative offsets
  const counts = {};
  const offsets = {};
  let cum = 0;
  for (const stem of CUMULATIVE_ORDER) {
    offsets[stem] = cum;
    const d = loadOssp(stem);
    counts[stem] = countWords(d);
    cum += counts[stem];
  }
  console.log('Counts:', counts);
  console.log('Offsets:', offsets);

  // Sanity: Gen line 1 should be ἐν; Exod should be ταῦτα
  console.log(`[sanity] Gen first: "${wordsByLine[1]}" (expected ἐν)`);
  console.log(`[sanity] Exod first: "${wordsByLine[offsets.Exod + 1]}" (expected ταῦτα)`);
  console.log(`[sanity] Deut first: "${wordsByLine[offsets.Deut + 1]}" (expected οὗτοι)`);

  const stats = {};
  const firstWords = {};

  for (const { name, stem } of TARGETS) {
    const data = loadOssp(stem);
    const startOffset = offsets[stem];
    console.log(`\n== ${name} (ossp=${stem}, offset=${startOffset}) ==`);
    const out = {};
    let idx = startOffset;
    let total = 0, withMeaning = 0, verses = 0;
    const uniqStrongs = new Set();
    const missingStrongs = {};
    let firstWord = null;
    for (const ref of Object.keys(data)) {
      const [, ch, vs] = ref.split('.');
      if (!out[ch]) out[ch] = {};
      if (!out[ch][vs]) { out[ch][vs] = []; verses++; }
      for (const w of data[ref]) {
        idx++;
        const word = wordsByLine[idx] || w.lemma || '';
        if (firstWord === null) firstWord = word;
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
    console.log(`  first word: "${firstWord}"  last word: "${wordsByLine[idx]}"`);
    firstWords[name] = firstWord;
    stats[name] = {
      ossp: stem,
      offset: startOffset,
      wordCount: counts[stem],
      verses, words: total, withMeaning, pct: parseFloat(pct),
      uniqueStrongs: uniqStrongs.size,
      missingStrongs: missingCount,
      firstWord,
    };
  }

  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-historical-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');
  console.log('\nDone.');
  console.log('First words:', firstWords);
}

run();
