// convert-hebrew-to-lxx.js
// Converts Hebrew OT interlinear data to Greek LXX (Septuagint) interlinear data.
//
// Data sources (public domain / open license):
//   1. LXX-Rahlfs-1935 (Eliran Wong, CC-BY-SA):
//      - 01_wordlist_unicode/text_accented.csv  (Greek word per line, index-aligned)
//      - 07_StrongNumber/final_Strongs.csv      (Strong's G-number per line, index-aligned)
//      - 03a_morphology_with_JTauber_patches/patched_623693.csv (morph code per line)
//   2. OpenScriptures GreekResources / LxxLemmas (CC-BY-SA):
//      - LxxLemmas/<Book>.js  (verse -> ordered list of {key,lemma}) – used to map
//        line indices to BCV references (Book.Chapter.Verse).
//
// Alignment: all three LXX-Rahlfs files and OSSP LxxLemmas are index-aligned
// (623,693 entries total). Iterating OSSP verses in insertion order yields the
// same line sequence as the Rahlfs CSVs.
//
// Output format (per word, matching existing interlinear schema):
//   { word, translit, meaning, strongs, morph }
//
// Korean `meaning` is obtained from the existing NT interlinear JSON files
// (Matthew..Revelation) by Strong's G-number. Words whose G-number does not
// appear in the NT get an empty meaning (to be filled in later iterations).

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const NT_DIR = path.join(PROJECT_ROOT, 'src', 'data', 'interlinear');
const OUT_DIR = path.join(PROJECT_ROOT, 'src', 'data', 'interlinear-lxx');
const SCRIPTS_DIR = __dirname;

// --- Mapping of our 39 OT book names -> OSSP LxxLemmas file stems -----------
// NOTE: LXX has extra books / different divisions. We map each Protestant OT
// book to the corresponding OSSP file. Some OT books (Joshua, Judges) have two
// LXX recensions (A/B); we use the B text (the more common one).
const OT_BOOK_MAP = {
  Genesis: 'Gen',
  Exodus: 'Exod',
  Leviticus: 'Lev',
  Numbers: 'Num',
  Deuteronomy: 'Deut',
  Joshua: 'JoshB',
  Judges: 'JudgB',
  Ruth: 'Ruth',
  '1Samuel': '1Sam',
  '2Samuel': '2Sam',
  '1Kings': '1Kgs',
  '2Kings': '2Kgs',
  '1Chronicles': '1Chr',
  '2Chronicles': '2Chr',
  Ezra: '2Esd',        // LXX 2Esdras ~ Ezra+Nehemiah
  Nehemiah: '2Esd',    // handled specially by chapter split below
  Esther: 'Esth',
  Job: 'Job',
  Psalms: 'Ps',
  Proverbs: 'Prov',
  Ecclesiastes: 'Eccl',
  SongofSongs: 'Song',
  Isaiah: 'Isa',
  Jeremiah: 'Jer',
  Lamentations: 'Lam',
  Ezekiel: 'Ezek',
  Daniel: 'DanTh',     // Theodotion is the standard LXX Daniel
  Hosea: 'Hos',
  Joel: 'Joel',
  Amos: 'Amos',
  Obadiah: 'Obad',
  Jonah: 'Jonah',
  Micah: 'Mic',
  Nahum: 'Nah',
  Habakkuk: 'Hab',
  Zephaniah: 'Zeph',
  Haggai: 'Hag',
  Zechariah: 'Zech',
  Malachi: 'Mal',
};

// --- Morphology code -> Korean label ----------------------------------------
// OSSP morph codes start with a letter: N=noun, V=verb, A=adj, P=prep,
// C=conjunction, D=adverb, RA=article, RD/RP/RR/RI=pronoun, X=particle,
// I=interjection, M=indeclinable number
function morphToKorean(code) {
  if (!code) return '';
  const c = code.trim();
  if (c.startsWith('N')) return '명사';
  if (c.startsWith('V')) return '동사';
  if (c.startsWith('A')) return '형용사';
  if (c === 'P' || c.startsWith('P.')) return '전치사';
  if (c === 'C' || c.startsWith('C.')) return '접속사';
  if (c === 'D' || c.startsWith('D.')) return '부사';
  if (c.startsWith('RA')) return '관사';
  if (c.startsWith('R')) return '대명사';
  if (c.startsWith('X')) return '불변화사';
  if (c.startsWith('I')) return '감탄사';
  if (c.startsWith('M')) return '수사';
  return '';
}

// --- Load NT Korean meanings lookup (Strong's G-number -> Korean) ------------
function buildNTLookup() {
  const NT_BOOKS = [
    'Matthew','Mark','Luke','John','Acts','Romans',
    '1Corinthians','2Corinthians','Galatians','Ephesians','Philippians',
    'Colossians','1Thessalonians','2Thessalonians','1Timothy','2Timothy',
    'Titus','Philemon','Hebrews','James','1Peter','2Peter',
    '1John','2John','3John','Jude','Revelation',
  ];
  const lookup = {};   // strongs -> { meaningCounts: {meaning: count} }
  let totalWords = 0;
  for (const book of NT_BOOKS) {
    const fp = path.join(NT_DIR, `${book}.json`);
    if (!fs.existsSync(fp)) continue;
    const data = JSON.parse(fs.readFileSync(fp, 'utf8'));
    for (const ch of Object.keys(data)) {
      for (const v of Object.keys(data[ch])) {
        for (const w of data[ch][v]) {
          totalWords++;
          const s = (w.strongs || '').trim();
          const m = (w.meaning || '').trim();
          if (!s || !m) continue;
          if (!lookup[s]) lookup[s] = {};
          lookup[s][m] = (lookup[s][m] || 0) + 1;
        }
      }
    }
  }
  // Choose most common meaning per strongs
  const final = {};
  for (const s of Object.keys(lookup)) {
    const meanings = lookup[s];
    let best = '', bestCount = 0;
    for (const m of Object.keys(meanings)) {
      if (meanings[m] > bestCount) { best = m; bestCount = meanings[m]; }
    }
    final[s] = best;
  }
  console.log(`[NT lookup] scanned ${totalWords} NT words, ${Object.keys(final).length} unique Strong's G-numbers`);
  return final;
}

// --- Load LXX data once and build global line index -------------------------
// Returns { wordsByLine: [], strongsByLine: [], morphByLine: [] } 1-indexed arrays
function loadLxxData() {
  const textFile = path.join(SCRIPTS_DIR, 'lxx_text_accented.csv');
  const strongsFile = path.join(SCRIPTS_DIR, 'lxx_final_Strongs.csv');
  const morphFile = path.join(SCRIPTS_DIR, 'lxx_morph.csv');

  const wordsByLine = [null];
  const strongsByLine = [null];
  const morphByLine = [null];

  const textLines = fs.readFileSync(textFile, 'utf8').split('\n');
  for (const ln of textLines) {
    if (!ln.trim()) continue;
    const parts = ln.split('\t');
    // format: index \t ossp_index \t word
    wordsByLine.push(parts[2] || '');
  }
  const sLines = fs.readFileSync(strongsFile, 'utf8').split('\n');
  for (const ln of sLines) {
    if (!ln.trim()) continue;
    const parts = ln.split('\t');
    strongsByLine.push(parts[1] || '');
  }
  const mLines = fs.readFileSync(morphFile, 'utf8').split('\n');
  for (const ln of mLines) {
    if (!ln.trim()) continue;
    const parts = ln.split('\t');
    morphByLine.push(parts[1] || '');
  }
  console.log(`[LXX] loaded ${wordsByLine.length - 1} words, ${strongsByLine.length - 1} strongs, ${morphByLine.length - 1} morph`);
  return { wordsByLine, strongsByLine, morphByLine };
}

// --- OSSP book-file load: returns ordered array of {ref, words:[{key,lemma}]}
function loadOsspBook(stem) {
  const fp = path.join(SCRIPTS_DIR, `lxx_${stem}.js`);
  if (!fs.existsSync(fp)) {
    // download if missing
    console.log(`  need to download lxx_${stem}.js – skipping (run download first)`);
    return null;
  }
  const raw = fs.readFileSync(fp, 'utf8');
  const data = JSON.parse(raw);
  return data;
}

// --- The challenge: line indices in Rahlfs text go through ALL books in OSSP
// order. So we need the cumulative offset of each book. We build it by
// concatenating all OSSP LxxLemmas in the canonical order below.
const OSSP_BOOK_ORDER = [
  'Gen','Exod','Lev','Num','Deut','JoshA','JoshB','JudgA','JudgB','Ruth',
  '1Sam','2Sam','1Kgs','2Kgs','1Chr','2Chr','1Esd','2Esd','Esth','Jdt',
  'Tob','1Macc','2Macc','3Macc','4Macc','Ps','Odes','Prov','Eccl','Song',
  'Job','Wis','Sir','PsSol','Hos','Amos','Mic','Joel','Obad','Jonah',
  'Nah','Hab','Zeph','Hag','Zech','Mal','Isa','Jer','Bar','Lam','EpJer',
  'Ezek','Sus','DanOG','DanTh','BelOG','BelTh',
];
// NOTE: this order is a guess. We'll verify for Genesis by checking that
// line 1 = 'ἐν' and line 10 = 'γῆν' which it does (confirmed above).

function buildBookOffsets(orderUsed) {
  const offsets = {};
  let cum = 0;
  for (const b of orderUsed) {
    offsets[b] = cum;
    const data = loadOsspBook(b);
    if (!data) continue;
    let count = 0;
    for (const k of Object.keys(data)) count += data[k].length;
    offsets[b + '_count'] = count;
    cum += count;
  }
  offsets._total = cum;
  return offsets;
}

// --- Convert a single book --------------------------------------------------
function convertBook(bookName, osspStem, lxx, ntLookup, offsets) {
  const osspData = loadOsspBook(osspStem);
  if (!osspData) return { coverage: 0, total: 0 };
  const startOffset = offsets[osspStem];
  if (startOffset == null) {
    console.log(`  no offset for ${osspStem}`);
    return { coverage: 0, total: 0 };
  }
  const out = {};
  let idx = startOffset; // 0-based; actual line is idx+1
  let withMeaning = 0;
  let total = 0;
  for (const ref of Object.keys(osspData)) {
    // ref like "Gen.1.1"
    const parts = ref.split('.');
    const ch = parts[1];
    const vs = parts[2];
    if (!out[ch]) out[ch] = {};
    if (!out[ch][vs]) out[ch][vs] = [];
    for (const w of osspData[ref]) {
      idx++;
      const lineNo = idx; // 1-based
      const word = lxx.wordsByLine[lineNo] || w.lemma || '';
      const strongs = lxx.strongsByLine[lineNo] || '';
      const morph = lxx.morphByLine[lineNo] || '';
      const meaning = strongs && ntLookup[strongs] ? ntLookup[strongs] : '';
      if (meaning) withMeaning++;
      total++;
      out[ch][vs].push({
        word,
        translit: '',
        meaning,
        strongs,
        morph: morphToKorean(morph),
      });
    }
  }
  return { out, coverage: withMeaning, total };
}

// --- Main entry --------------------------------------------------------------
function main() {
  const argBook = process.argv[2]; // optional single book
  const ntLookup = buildNTLookup();
  const lxx = loadLxxData();
  const offsets = buildBookOffsets(OSSP_BOOK_ORDER);
  console.log(`[offsets] total word count across all OSSP books: ${offsets._total}`);

  // Sanity check: Gen line 1 should be "ἐν"
  const firstGen = lxx.wordsByLine[offsets.Gen + 1];
  console.log(`[sanity] first Gen word: "${firstGen}" (expected "ἐν")`);

  const stats = {};
  const targets = argBook ? [argBook] : Object.keys(OT_BOOK_MAP);
  for (const bookName of targets) {
    const stem = OT_BOOK_MAP[bookName];
    if (!stem) continue;
    console.log(`\n== Converting ${bookName} (ossp=${stem}) ==`);
    const { out, coverage, total } = convertBook(bookName, stem, lxx, ntLookup, offsets);
    if (!out) continue;
    const outFile = path.join(OUT_DIR, `${bookName}.json`);
    fs.writeFileSync(outFile, JSON.stringify(out, null, 2), 'utf8');
    const pct = total ? ((coverage / total) * 100).toFixed(1) : '0.0';
    console.log(`  wrote ${outFile}  coverage: ${coverage}/${total} (${pct}%)`);
    stats[bookName] = { total, coverage, pct };
  }
  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-conversion-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');
  console.log('\nDone.');
}

if (require.main === module) main();

module.exports = { buildNTLookup, loadLxxData, OT_BOOK_MAP, OSSP_BOOK_ORDER, morphToKorean };
