// convert-wisdom-prophets-lxx.js
// Iteration 7: Convert Proverbs, Ecclesiastes, Song of Solomon, Isaiah, Jeremiah,
// Lamentations, Ezekiel, Daniel (Theodotion) to LXX interlinear JSON.
//
// Book offsets come from scripts/extra/Everse.csv (column 1 = 1-indexed Rahlfs
// line of first word). We use (col1 - 1) as 0-indexed offset so that
// wordsByLine[offset + 1] is the first word.
//
// Special handling:
//   - Lamentations: OSSP Lam.js includes a prologue chapter 0 (22 words) that
//     is NOT in the Rahlfs stream. We skip Lam.0.* entirely.
//   - Daniel: use Theodotion (DanTh) — standard in Rahlfs & Protestant usage.
//     DanTh file contains only chapters 1-12 (no Susanna ch13 / Bel ch14).
//     The Song of the Three Youths is embedded in DanTh 3 and is kept.
//   - Jeremiah: LXX chapter/verse order differs from MT (chs 25-51 reordered).
//     We keep LXX order as-is and save mapping to scripts/lxx-jeremiah-numbering.json.
//   - Song of Solomon: openscriptures file is Song.js with "Cant.x.y" refs.
//   - Ecclesiastes: openscriptures file is Eccl.js with "Qoh.x.y" refs.

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// 0-indexed Rahlfs offsets per OSSP file (col1 of Everse.csv - 1)
const OFFSETS = {
  'Prov':  421721,
  'Eccl':  432885,  // Qoh.x.y refs
  'Song':  437431,  // Cant.x.y refs
  'Isa':   506796,
  'Jer':   533871,
  'Lam':   566734 - 22,  // prologue (22 words) not in Rahlfs; start idx before Lam.0.1
  'Ezek':  569103,
  'DanTh': 611314,
};
// Actually: for Lam the prologue words exist in OSSP but not in Rahlfs, so we
// cannot simply shift the offset. We shift the offset advance by 0 for the
// prologue refs (skip them from the idx++ loop). Set offset to 566734 (= line 566735 - 1).
OFFSETS['Lam'] = 566734;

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

// Curated Korean meanings for high-frequency missing G-numbers (pronouns etc).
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

function convertBook({ name, stem, dataFilter, refToBCV }, wordsByLine, strongsByLine, morphByLine, ntLookup) {
  const data = loadOssp(stem);
  const offset = OFFSETS[stem];
  let idx = offset;
  const out = {};
  let total = 0, withMeaning = 0, verses = 0;
  const uniqStrongs = new Set();
  const missingStrongs = {};
  let firstWord = null;

  for (const ref of Object.keys(data)) {
    const include = dataFilter ? dataFilter(ref) : true;
    const bcv = refToBCV(ref);
    // Prologue words (Lam.0.*) are NOT present in Rahlfs stream.
    // For those we must NOT advance idx, and we must also NOT emit.
    const advanceIdx = include && bcv;
    if (name === 'Lamentations' && ref.startsWith('Lam.0.')) {
      // skip entirely — not in Rahlfs, not in output
      continue;
    }
    for (const w of data[ref]) {
      idx++;
      if (!advanceIdx) continue;
      const word = wordsByLine[idx] || w.lemma || '';
      if (firstWord === null) firstWord = word;
      const strongs = strongsByLine[idx] || '';
      const morphCode = morphByLine[idx] || '';
      const meaning = lookupMeaning(strongs, ntLookup);
      if (strongs) uniqStrongs.add(strongs);
      if (meaning) withMeaning++;
      else if (strongs) missingStrongs[strongs] = (missingStrongs[strongs] || 0) + 1;
      total++;
      const { ch, vs } = bcv;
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
    { name: 'Proverbs',        stem: 'Prov', refPrefix: 'Prov' },
    { name: 'Ecclesiastes',    stem: 'Eccl', refPrefix: 'Qoh' },
    { name: 'SongOfSolomon',   stem: 'Song', refPrefix: 'Cant' },
    { name: 'Isaiah',          stem: 'Isa',  refPrefix: 'Isa' },
    { name: 'Jeremiah',        stem: 'Jer',  refPrefix: 'Jer' },
    { name: 'Lamentations',    stem: 'Lam',  refPrefix: 'Lam' },
    { name: 'Ezekiel',         stem: 'Ezek', refPrefix: 'Ezek' },
    { name: 'Daniel',          stem: 'DanTh',refPrefix: 'DanTh' },
  ];

  for (const b of books) {
    const r = convertBook({
      name: b.name, stem: b.stem,
      refToBCV: (ref) => {
        const p = ref.split('.');
        return { ch: p[1], vs: p[2] };
      },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog(b.name, b.stem, r, stats);
  }

  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-wisdom-prophets-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');

  // Jeremiah MT↔LXX mapping
  const jerMapping = buildJeremiahMapping();
  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-jeremiah-numbering.json'),
    JSON.stringify(jerMapping, null, 2), 'utf8');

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

function buildJeremiahMapping() {
  // Standard LXX vs MT Jeremiah chapter mapping. Chapters 1-25:13 are parallel,
  // then the Oracles Against the Nations (MT 46-51) sit in the middle of LXX
  // (between LXX 25:13 and 25:14 onward), and the remainder is reshuffled.
  return {
    note: 'LXX Jeremiah has a different arrangement than MT in chapters 25-51. The Oracles Against the Nations (MT 46-51) are placed in the middle of LXX after 25:13. Text is ~1/8 shorter than MT.',
    segments: [
      { mt: '1:1 - 25:13', lxx: '1:1 - 25:13', rule: 'identical' },
      { mt: '49:34-39 (Elam)',     lxx: '25:14-20', rule: 'OAN block — Elam first' },
      { mt: '46:2-28 (Egypt)',     lxx: '26:2-28', rule: 'OAN — Egypt' },
      { mt: '50 (Babylon)',        lxx: '27', rule: 'OAN — Babylon' },
      { mt: '51 (Babylon)',        lxx: '28', rule: 'OAN — Babylon cont.' },
      { mt: '47 (Philistines)',    lxx: '29:1-7', rule: 'OAN — Philistines' },
      { mt: '49:7-22 (Edom)',      lxx: '29:8-23 (or 30:1-16)', rule: 'OAN — Edom' },
      { mt: '49:1-5,28-33 (Ammon/Kedar)', lxx: '30', rule: 'OAN — Ammon/Kedar' },
      { mt: '49:23-27 (Damascus)', lxx: '30:29-33', rule: 'OAN — Damascus' },
      { mt: '48 (Moab)',           lxx: '31', rule: 'OAN — Moab' },
      { mt: '25:15-38',            lxx: '32', rule: 'Wrath cup resumes' },
      { mt: '26',                  lxx: '33', rule: 'MT=LXX+7' },
      { mt: '27',                  lxx: '34', rule: 'MT=LXX+7' },
      { mt: '28',                  lxx: '35', rule: 'MT=LXX+7' },
      { mt: '29',                  lxx: '36', rule: 'MT=LXX+7' },
      { mt: '30-31',               lxx: '37-38', rule: 'MT=LXX+7' },
      { mt: '32-33',               lxx: '39-40', rule: 'MT=LXX+7' },
      { mt: '34-35',               lxx: '41-42', rule: 'MT=LXX+7' },
      { mt: '36-37',               lxx: '43-44', rule: 'MT=LXX+7' },
      { mt: '38-39',               lxx: '45-46', rule: 'MT=LXX+7' },
      { mt: '40-41',               lxx: '47-48', rule: 'MT=LXX+7' },
      { mt: '42-43',               lxx: '49-50', rule: 'MT=LXX+7' },
      { mt: '44-45',               lxx: '51', rule: 'MT 44=LXX 51:1-30, MT 45=LXX 51:31-35' },
      { mt: '52',                  lxx: '52', rule: 'identical (historical appendix)' },
    ],
    // Simplified LXX-chapter -> MT-chapter(s) lookup
    lxxToMt: {
      1:'1',2:'2',3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9',10:'10',
      11:'11',12:'12',13:'13',14:'14',15:'15',16:'16',17:'17',18:'18',19:'19',20:'20',
      21:'21',22:'22',23:'23',24:'24',
      25:'25 (partial) / 49 (Elam)',
      26:'46',27:'50',28:'51',29:'47 / 49 (Edom)',
      30:'49 (Ammon/Kedar/Damascus)',31:'48',32:'25:15-38',
      33:'26',34:'27',35:'28',36:'29',37:'30',38:'31',39:'32',40:'33',
      41:'34',42:'35',43:'36',44:'37',45:'38',46:'39',47:'40',48:'41',
      49:'42',50:'43',51:'44-45',52:'52',
    },
  };
}

run();
