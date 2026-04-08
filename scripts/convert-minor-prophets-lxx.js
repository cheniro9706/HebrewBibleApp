// convert-minor-prophets-lxx.js
// Iteration 8: Convert 12 minor prophets to LXX interlinear JSON.
//
// Book offsets from scripts/extra/Everse.csv col1 (1-indexed Rahlfs line of
// first word). 0-indexed offset = col1 - 1.
//
// Rahlfs LXX order for minor prophets (verified via Everse.csv line positions):
//   Hos → Mic → Amos → Joel → Jonah → Obad → Nah → Hab → Zeph → Hag → Zech → Mal
//
// Special notes:
//   - Obadiah: OSSP uses Obad.1.N (single chapter).
//   - Joel: LXX has 4 chapters (MT 2:28-32 = LXX 3:1-5).
//   - Malachi: LXX has 3 chapters (MT ch 4 = LXX 3:19-24).

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// 0-indexed Rahlfs offsets per OSSP file (col1 of Everse.csv - 1)
const OFFSETS = {
  'Hos':   483544,
  'Mic':   487485,
  'Amos':  489853,
  'Joel':  493063,
  'Jonah': 494643,
  'Obad':  495733,
  'Nah':   496205,
  'Hab':   497142,
  'Zeph':  498247,
  'Hag':   499470,
  'Zech':  500417,
  'Mal':   505380,
};

function loadOssp(stem) {
  return JSON.parse(fs.readFileSync(path.join(SCRIPTS_DIR, `lxx_${stem}.js`), 'utf8'));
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

const FALLBACK_KO = {
  G4675: '당신의/너의', G3450: '나의', G3427: '나에게', G3165: '나를',
  G4571: '당신을/너를', G4671: '당신에게/너에게', G5216: '너희의',
  G2257: '우리의', G5213: '너희에게', G2254: '우리에게', G5209: '너희를',
  G2248: '우리를', G1700: '나의', G1691: '나를', G2249: '우리',
  G5210: '너희', G1698: '나에게', G2046: '그들이 말할 것이다',
  G5224: '소유물/재산', G5478: '가나안 사람들의',
};

function lookupMeaning(strongs, ntLookup) {
  if (!strongs) return '';
  return ntLookup[strongs] || FALLBACK_KO[strongs] || '';
}

function convertBook({ name, stem }, wordsByLine, strongsByLine, morphByLine, ntLookup) {
  const data = loadOssp(stem);
  const offset = OFFSETS[stem];
  let idx = offset;
  const out = {};
  let total = 0, withMeaning = 0, verses = 0;
  const uniqStrongs = new Set();
  const missingStrongs = {};
  let firstWord = null;

  for (const ref of Object.keys(data)) {
    const p = ref.split('.');
    const ch = p[1], vs = p[2];
    for (const w of data[ref]) {
      idx++;
      const word = wordsByLine[idx] || w.lemma || '';
      if (firstWord === null) firstWord = word;
      const strongs = strongsByLine[idx] || '';
      const morphCode = morphByLine[idx] || '';
      const meaning = lookupMeaning(strongs, ntLookup);
      if (strongs) uniqStrongs.add(strongs);
      if (meaning) withMeaning++;
      else if (strongs) missingStrongs[strongs] = (missingStrongs[strongs] || 0) + 1;
      total++;
      if (!out[ch]) out[ch] = {};
      if (!out[ch][vs]) { out[ch][vs] = []; verses++; }
      out[ch][vs].push({
        word, translit: '', meaning, strongs,
        morph: morphToKorean(morphCode),
      });
    }
  }

  return { out, total, withMeaning, verses, uniqStrongs, missingStrongs, firstWord, lastIdx: idx };
}

function run() {
  console.log('Building NT Korean lookup...');
  const ntLookup = buildNTLookup();

  console.log('Loading LXX Rahlfs aligned files...');
  const wordsByLine = loadLines('lxx_text_accented.csv', 2);
  const strongsByLine = loadLines('lxx_final_Strongs.csv', 1);
  const morphByLine = loadLines('lxx_morph.csv', 1);
  console.log(`  ${wordsByLine.length - 1} words`);

  console.log('[sanity] first-word of each book from Rahlfs stream:');
  for (const [stem, off] of Object.entries(OFFSETS)) {
    console.log(`  ${stem.padEnd(6)} @${off + 1}: ${wordsByLine[off + 1]}`);
  }

  const stats = {};

  const books = [
    { name: 'Hosea',     stem: 'Hos' },
    { name: 'Micah',     stem: 'Mic' },
    { name: 'Amos',      stem: 'Amos' },
    { name: 'Joel',      stem: 'Joel' },
    { name: 'Jonah',     stem: 'Jonah' },
    { name: 'Obadiah',   stem: 'Obad' },
    { name: 'Nahum',     stem: 'Nah' },
    { name: 'Habakkuk',  stem: 'Hab' },
    { name: 'Zephaniah', stem: 'Zeph' },
    { name: 'Haggai',    stem: 'Hag' },
    { name: 'Zechariah', stem: 'Zech' },
    { name: 'Malachi',   stem: 'Mal' },
  ];

  for (const b of books) {
    const r = convertBook(b, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog(b.name, b.stem, r, stats);
  }

  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-minor-prophets-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');

  console.log('\nDone.');
}

function writeAndLog(name, stem, r, stats) {
  const outFile = path.join(OUT_DIR, `${name}.json`);
  fs.writeFileSync(outFile, JSON.stringify(r.out, null, 2), 'utf8');
  const pct = r.total ? ((r.withMeaning / r.total) * 100).toFixed(1) : '0.0';
  const missingCount = Object.keys(r.missingStrongs).length;
  console.log(`  wrote ${name}.json  verses=${r.verses} words=${r.total} coverage=${r.withMeaning}/${r.total} (${pct}%)  uniqG=${r.uniqStrongs.size}  missingG=${missingCount}  first="${r.firstWord}"`);
  stats[name] = {
    ossp: stem, offset: OFFSETS[stem],
    verses: r.verses, words: r.total, withMeaning: r.withMeaning,
    pct: parseFloat(pct), uniqueStrongs: r.uniqStrongs.size,
    missingStrongs: missingCount, firstWord: r.firstWord,
  };
}

run();
