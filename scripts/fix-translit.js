const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, '..', 'src', 'data');

function transliterateGreek(word) {
  if (!word) return '';
  let s = word;
  const diphthongs = [
    ['ου','ou'],['αι','ai'],['ει','ei'],['οι','oi'],['υι','ui'],
    ['αυ','au'],['ευ','eu'],['ηυ','eu'],['ωυ','ou'],
    ['ού','ou'],['αί','ai'],['εί','ei'],['οί','oi'],['υί','ui'],
    ['αύ','au'],['εύ','eu'],
  ];
  for (const [g, l] of diphthongs) {
    s = s.split(g).join(l);
  }
  s = s.replace(/γγ/g,'ng').replace(/γκ/g,'nk').replace(/γξ/g,'nx').replace(/γχ/g,'nch');

  const map = {
    'α':'a','ά':'a','ὰ':'a','ᾶ':'a','ἀ':'a','ἁ':'ha','ἄ':'a','ἅ':'ha','ἂ':'a','ἃ':'ha','ἆ':'a','ἇ':'ha',
    'ᾳ':'a','ᾴ':'a','ᾲ':'a','ᾷ':'a','ᾀ':'a','ᾁ':'ha','ᾄ':'a','ᾅ':'ha',
    'β':'b','γ':'g','δ':'d',
    'ε':'e','έ':'e','ὲ':'e','ἐ':'e','ἑ':'he','ἔ':'e','ἕ':'he','ἒ':'e','ἓ':'he',
    'ζ':'z',
    'η':'e','ή':'e','ὴ':'e','ῆ':'e','ἠ':'e','ἡ':'he','ἤ':'e','ἥ':'he','ἢ':'e','ἣ':'he','ἦ':'e','ἧ':'he',
    'ῃ':'e','ῄ':'e','ῂ':'e','ῇ':'e','ᾐ':'e','ᾑ':'he',
    'θ':'th',
    'ι':'i','ί':'i','ὶ':'i','ῖ':'i','ἰ':'i','ἱ':'hi','ἴ':'i','ἵ':'hi','ἲ':'i','ἳ':'hi','ἶ':'i','ἷ':'hi','ϊ':'i','ΐ':'i',
    'κ':'k','λ':'l','μ':'m','ν':'n','ξ':'x',
    'ο':'o','ό':'o','ὸ':'o','ὀ':'o','ὁ':'ho','ὄ':'o','ὅ':'ho','ὂ':'o','ὃ':'ho',
    'π':'p','ρ':'r','ῥ':'rh','ῤ':'r',
    'σ':'s','ς':'s','τ':'t',
    'υ':'u','ύ':'u','ὺ':'u','ῦ':'u','ὐ':'u','ὑ':'hu','ὔ':'u','ὕ':'hu','ὒ':'u','ὓ':'hu','ὖ':'u','ὗ':'hu','ϋ':'u','ΰ':'u',
    'φ':'ph','χ':'ch','ψ':'ps',
    'ω':'o','ώ':'o','ὼ':'o','ῶ':'o','ὠ':'o','ὡ':'ho','ὤ':'o','ὥ':'ho','ὢ':'o','ὣ':'ho','ὦ':'o','ὧ':'ho',
    'ῳ':'o','ῴ':'o','ῲ':'o','ῷ':'o','ᾠ':'o','ᾡ':'ho',
    'Α':'A','Β':'B','Γ':'G','Δ':'D','Ε':'E','Ζ':'Z','Η':'E','Θ':'Th','Ι':'I','Κ':'K','Λ':'L','Μ':'M',
    'Ν':'N','Ξ':'X','Ο':'O','Π':'P','Ρ':'R','Σ':'S','Τ':'T','Υ':'U','Φ':'Ph','Χ':'Ch','Ψ':'Ps','Ω':'O',
    'Ἀ':'A','Ἁ':'Ha','Ἐ':'E','Ἑ':'He','Ἠ':'E','Ἡ':'He','Ἰ':'I','Ἱ':'Hi',
    'Ὀ':'O','Ὁ':'Ho','Ὑ':'Hu','Ὠ':'O','Ὡ':'Ho',
    'Ά':'A','Έ':'E','Ή':'E','Ί':'I','Ό':'O','Ύ':'U','Ώ':'O',
  };

  let result = '';
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (map[ch] !== undefined) {
      result += map[ch];
    } else if (/[a-zA-Z]/.test(ch)) {
      result += ch;
    } else if (ch === ' ' || ch === '-' || ch === "'") {
      result += ch;
    }
  }
  return result.replace(/\s+/g,' ').trim();
}

// OT: copy translit from interlinear-lxx/ to interlinear/
const otBooks = ['Genesis','Exodus','Leviticus','Numbers','Deuteronomy','Joshua','Judges','Ruth',
  '1Samuel','2Samuel','1Kings','2Kings','1Chronicles','2Chronicles','Ezra','Nehemiah','Esther',
  'Job','Psalms','Proverbs','Ecclesiastes','SongOfSolomon','Isaiah','Jeremiah','Lamentations',
  'Ezekiel','Daniel','Hosea','Joel','Amos','Obadiah','Jonah','Micah','Nahum','Habakkuk',
  'Zephaniah','Haggai','Zechariah','Malachi'];

let otFixed = 0;
for (const book of otBooks) {
  const lxxPath = path.join(dataDir, 'interlinear-lxx', book + '.json');
  const appPath = path.join(dataDir, 'interlinear', book + '.json');
  if (!fs.existsSync(lxxPath) || !fs.existsSync(appPath)) continue;

  const lxx = JSON.parse(fs.readFileSync(lxxPath, 'utf8'));
  const app = JSON.parse(fs.readFileSync(appPath, 'utf8'));

  for (const ch of Object.keys(app)) {
    for (const v of Object.keys(app[ch])) {
      if (!Array.isArray(app[ch][v])) continue;
      for (let i = 0; i < app[ch][v].length; i++) {
        const w = app[ch][v][i];
        if (lxx[ch] && lxx[ch][v] && lxx[ch][v][i] && lxx[ch][v][i].translit) {
          w.translit = lxx[ch][v][i].translit;
          otFixed++;
        } else if ((!w.translit || w.translit === '') && w.word) {
          w.translit = transliterateGreek(w.word);
          otFixed++;
        }
      }
    }
  }
  fs.writeFileSync(appPath, JSON.stringify(app), 'utf8');
  process.stdout.write('OT: ' + book + ' done\n');
}
console.log('OT translit total:', otFixed);

// NT: generate translit
const ntBooks = ['Matthew','Mark','Luke','John','Acts','Romans','1Corinthians','2Corinthians',
  'Galatians','Ephesians','Philippians','Colossians','1Thessalonians','2Thessalonians',
  '1Timothy','2Timothy','Titus','Philemon','Hebrews','James','1Peter','2Peter',
  '1John','2John','3John','Jude','Revelation'];

let ntFixed = 0;
for (const book of ntBooks) {
  const appPath = path.join(dataDir, 'interlinear', book + '.json');
  if (!fs.existsSync(appPath)) continue;
  const data = JSON.parse(fs.readFileSync(appPath, 'utf8'));

  for (const ch of Object.keys(data)) {
    for (const v of Object.keys(data[ch])) {
      if (!Array.isArray(data[ch][v])) continue;
      for (let i = 0; i < data[ch][v].length; i++) {
        const w = data[ch][v][i];
        if ((!w.translit || w.translit === '') && w.word) {
          w.translit = transliterateGreek(w.word);
          ntFixed++;
        }
      }
    }
  }
  fs.writeFileSync(appPath, JSON.stringify(data), 'utf8');
  process.stdout.write('NT: ' + book + ' done\n');
}
console.log('NT translit total:', ntFixed);
console.log('TOTAL:', otFixed + ntFixed);
