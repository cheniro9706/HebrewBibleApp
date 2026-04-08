// convert-ketuvim-lxx.js
// Iteration 6: Convert Chronicles, Ezra, Nehemiah, Esther, Job, Psalms to LXX interlinear JSON.
//
// Book boundaries obtained from Eliran Wong's LXX-Rahlfs-1935 E-verse.csv
// (01_wordlist_unicode/alignment_with_OSSP/E-verse.csv). Rahlfs 1935 interleaves
// several LXX-only books (1Esdras, Judith, Tobit, Maccabees, Odes) in the stream,
// so cumulative-sum from OSSP order is not sufficient. We use explicit start
// lines per book:
//
//   1Chr   starts at Rahlfs line 251787 (offset 251786)
//   2Chr           268031 (offset 268030)
//   1Esdr          289384
//   2Esdr          298378 (offset 298377)
//   Esth           311640 (offset 311639)
//   Jdt            317483
//   TobBA          326657
//   TobS           332160
//   1Mac           339393
//   2Mac           357685
//   3Mac           369602
//   4Mac           374712
//   Ps             382571 (offset 382570)
//   Od             417540
//   Prov           421722
//   Qoh            432886
//   Cant           437432
//   Job            439457 (offset 439456)
//
// Special handling:
//   - Ezra = 2Esdr chapters 1-10, Nehemiah = 2Esdr chapters 11-23 (remapped to 1-13).
//   - Esther: only pure-numeric keys (drop Greek Additions A-F which have letter suffixes like 1.1a).
//     Offset advances through EVERY Rahlfs word including additions so alignment stays correct.
//   - Psalms: LXX numbering kept as-is. MT↔LXX mapping saved separately.

const fs = require('fs');
const path = require('path');
const { buildNTLookup, morphToKorean } = require('./convert-hebrew-to-lxx.js');

const SCRIPTS_DIR = __dirname;
const OUT_DIR = path.join(SCRIPTS_DIR, '..', 'src', 'data', 'interlinear-lxx');
if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

// Rahlfs 0-indexed start offsets per OSSP file
const OFFSETS = {
  '1Chr': 251786,
  '2Chr': 268030,
  '2Esd': 298377,
  'Esth': 311639,
  'Job':  439456,
  'Ps':   382570,
};

function loadOssp(stem) {
  const fp = path.join(SCRIPTS_DIR, `lxx_${stem}.js`);
  return JSON.parse(fs.readFileSync(fp, 'utf8'));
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

// Curated meanings for pronouns and other top-missing G-numbers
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

function convertBook({ name, stem, dataFilter, chapterRemap, refToBCV }, wordsByLine, strongsByLine, morphByLine, ntLookup) {
  const data = loadOssp(stem);
  const offset = OFFSETS[stem];
  let idx = offset;
  const out = {};
  let total = 0, withMeaning = 0, verses = 0;
  const uniqStrongs = new Set();
  const missingStrongs = {};
  let firstWord = null;

  for (const ref of Object.keys(data)) {
    // advance idx for every word; but only emit if passes filter
    const include = dataFilter ? dataFilter(ref) : true;
    const bcv = refToBCV(ref);

    for (const w of data[ref]) {
      idx++;
      if (!include || !bcv) continue;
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

  // Sanity checks
  console.log(`[sanity] 1Chr @${OFFSETS['1Chr']+1}: ${wordsByLine[OFFSETS['1Chr']+1]} (expect Αδαμ)`);
  console.log(`[sanity] 2Chr @${OFFSETS['2Chr']+1}: ${wordsByLine[OFFSETS['2Chr']+1]} (expect καὶ)`);
  console.log(`[sanity] 2Esd @${OFFSETS['2Esd']+1}: ${wordsByLine[OFFSETS['2Esd']+1]} (expect καὶ)`);
  console.log(`[sanity] Esth @${OFFSETS['Esth']+1}: ${wordsByLine[OFFSETS['Esth']+1]} (expect ἔτους)`);
  console.log(`[sanity] Ps   @${OFFSETS['Ps']+1}: ${wordsByLine[OFFSETS['Ps']+1]} (expect μακάριος)`);
  console.log(`[sanity] Job  @${OFFSETS['Job']+1}: ${wordsByLine[OFFSETS['Job']+1]} (expect ἄνθρωπός)`);

  const stats = {};

  // --- 1Chronicles, 2Chronicles ---
  for (const [name, stem] of [['1Chronicles', '1Chr'], ['2Chronicles', '2Chr']]) {
    const r = convertBook({
      name, stem,
      refToBCV: (ref) => { const p = ref.split('.'); return { ch: p[1], vs: p[2] }; },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog(name, stem, r, stats);
  }

  // --- Ezra: 2Esdr ch 1-10 ---
  {
    const r = convertBook({
      name: 'Ezra', stem: '2Esd',
      dataFilter: (ref) => parseInt(ref.split('.')[1]) <= 10,
      refToBCV: (ref) => {
        const p = ref.split('.');
        const ch = parseInt(p[1]);
        if (ch > 10) return null;
        return { ch: String(ch), vs: p[2] };
      },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog('Ezra', '2Esd', r, stats);
  }

  // --- Nehemiah: 2Esdr ch 11-23 remapped to 1-13 ---
  {
    const r = convertBook({
      name: 'Nehemiah', stem: '2Esd',
      dataFilter: (ref) => parseInt(ref.split('.')[1]) >= 11,
      refToBCV: (ref) => {
        const p = ref.split('.');
        const ch = parseInt(p[1]);
        if (ch < 11) return null;
        return { ch: String(ch - 10), vs: p[2] };
      },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog('Nehemiah', '2Esd', r, stats);
  }

  // --- Esther: only pure-numeric verse keys (skip Greek Additions A-F) ---
  {
    const r = convertBook({
      name: 'Esther', stem: 'Esth',
      dataFilter: (ref) => /^Esth\.\d+\.\d+$/.test(ref),
      refToBCV: (ref) => {
        if (!/^Esth\.\d+\.\d+$/.test(ref)) return null;
        const p = ref.split('.');
        return { ch: p[1], vs: p[2] };
      },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog('Esther', 'Esth', r, stats);
  }

  // --- Job ---
  {
    const r = convertBook({
      name: 'Job', stem: 'Job',
      refToBCV: (ref) => { const p = ref.split('.'); return { ch: p[1], vs: p[2] }; },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog('Job', 'Job', r, stats);
  }

  // --- Psalms: LXX numbering as-is, chapters 1-151 ---
  {
    const r = convertBook({
      name: 'Psalms', stem: 'Ps',
      refToBCV: (ref) => { const p = ref.split('.'); return { ch: p[1], vs: p[2] }; },
    }, wordsByLine, strongsByLine, morphByLine, ntLookup);
    writeAndLog('Psalms', 'Ps', r, stats);
  }

  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-ketuvim-stats.json'),
    JSON.stringify(stats, null, 2), 'utf8');

  // Write MT↔LXX Psalms mapping
  const psMapping = buildPsalmsMapping();
  fs.writeFileSync(path.join(SCRIPTS_DIR, 'lxx-psalms-numbering.json'),
    JSON.stringify(psMapping, null, 2), 'utf8');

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

function buildPsalmsMapping() {
  // Standard MT↔LXX Psalms mapping (LXX numbers are usually MT-1 in the middle section).
  // Segments (MT → LXX):
  //   MT 1-8   = LXX 1-8         (same)
  //   MT 9-10  = LXX 9           (merged)
  //   MT 11-113= LXX 10-112      (MT = LXX+1)
  //   MT 114-115=LXX 113         (merged)
  //   MT 116:1-9 = LXX 114       (split)
  //   MT 116:10-19 = LXX 115     (split)
  //   MT 117-146 = LXX 116-145   (MT = LXX+1)
  //   MT 147:1-11 = LXX 146      (split)
  //   MT 147:12-20 = LXX 147     (split)
  //   MT 148-150 = LXX 148-150   (same)
  //   LXX 151: no MT counterpart
  const mapping = {
    note: 'MT (Hebrew) → LXX (Greek) Psalms numbering shift',
    segments: [
      { mt: '1-8', lxx: '1-8', rule: 'identical' },
      { mt: '9-10', lxx: '9', rule: 'MT 9+10 merged in LXX 9' },
      { mt: '11-113', lxx: '10-112', rule: 'LXX = MT - 1' },
      { mt: '114-115', lxx: '113', rule: 'MT 114+115 merged in LXX 113' },
      { mt: '116:1-9', lxx: '114', rule: 'MT 116 split: vv.1-9 = LXX 114' },
      { mt: '116:10-19', lxx: '115', rule: 'MT 116 split: vv.10-19 = LXX 115' },
      { mt: '117-146', lxx: '116-145', rule: 'LXX = MT - 1' },
      { mt: '147:1-11', lxx: '146', rule: 'MT 147 split: vv.1-11 = LXX 146' },
      { mt: '147:12-20', lxx: '147', rule: 'MT 147 split: vv.12-20 = LXX 147' },
      { mt: '148-150', lxx: '148-150', rule: 'identical' },
      { mt: null, lxx: '151', rule: 'LXX-only, no MT counterpart' },
    ],
    // Chapter-level lookup: LXX number -> MT number(s)
    lxxToMt: {
      1:'1',2:'2',3:'3',4:'4',5:'5',6:'6',7:'7',8:'8',9:'9-10',
      113:'114-115', 114:'116:1-9', 115:'116:10-19',
      146:'147:1-11', 147:'147:12-20',
      148:'148',149:'149',150:'150',151:'(LXX-only)',
    },
  };
  // Fill regular offsets
  for (let lxx = 10; lxx <= 112; lxx++) mapping.lxxToMt[lxx] = String(lxx + 1);
  for (let lxx = 116; lxx <= 145; lxx++) mapping.lxxToMt[lxx] = String(lxx + 1);
  return mapping;
}

run();
