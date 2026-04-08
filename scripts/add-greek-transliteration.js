const fs = require('fs');
const path = require('path');

// Comprehensive Greek-to-Latin transliteration map
const greekMap = {};

// Basic lowercase
const basic = {
  'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'ε': 'e', 'ζ': 'z',
  'η': 'ē', 'θ': 'th', 'ι': 'i', 'κ': 'k', 'λ': 'l', 'μ': 'm',
  'ν': 'n', 'ξ': 'x', 'ο': 'o', 'π': 'p', 'ρ': 'r', 'σ': 's',
  'ς': 's', 'τ': 't', 'υ': 'y', 'φ': 'ph', 'χ': 'ch', 'ψ': 'ps', 'ω': 'ō',
};
Object.assign(greekMap, basic);

// Uppercase
const upper = {
  'Α': 'A', 'Β': 'B', 'Γ': 'G', 'Δ': 'D', 'Ε': 'E', 'Ζ': 'Z',
  'Η': 'Ē', 'Θ': 'Th', 'Ι': 'I', 'Κ': 'K', 'Λ': 'L', 'Μ': 'M',
  'Ν': 'N', 'Ξ': 'X', 'Ο': 'O', 'Π': 'P', 'Ρ': 'R', 'Σ': 'S',
  'Τ': 'T', 'Υ': 'Y', 'Φ': 'Ph', 'Χ': 'Ch', 'Ψ': 'Ps', 'Ω': 'Ō',
};
Object.assign(greekMap, upper);

// Accented vowels (tonos, oxia, varia, perispomeni)
const accented = {
  // alpha
  'ά': 'a', 'ὰ': 'a', 'ᾶ': 'a', 'ᾳ': 'a', 'ᾴ': 'a', 'ᾲ': 'a', 'ᾷ': 'a',
  'ἀ': 'a', 'ἁ': 'ha', 'ἂ': 'a', 'ἃ': 'ha', 'ἄ': 'a', 'ἅ': 'ha', 'ἆ': 'a', 'ἇ': 'ha',
  'ᾀ': 'a', 'ᾁ': 'ha', 'ᾂ': 'a', 'ᾃ': 'ha', 'ᾄ': 'a', 'ᾅ': 'ha', 'ᾆ': 'a', 'ᾇ': 'ha',
  'Ἀ': 'A', 'Ἁ': 'Ha', 'Ἂ': 'A', 'Ἃ': 'Ha', 'Ἄ': 'A', 'Ἅ': 'Ha', 'Ἆ': 'A', 'Ἇ': 'Ha',
  // epsilon
  'έ': 'e', 'ὲ': 'e',
  'ἐ': 'e', 'ἑ': 'he', 'ἒ': 'e', 'ἓ': 'he', 'ἔ': 'e', 'ἕ': 'he',
  'Ἐ': 'E', 'Ἑ': 'He', 'Ἒ': 'E', 'Ἓ': 'He', 'Ἔ': 'E', 'Ἕ': 'He',
  // eta
  'ή': 'ē', 'ὴ': 'ē', 'ῆ': 'ē', 'ῃ': 'ē', 'ῄ': 'ē', 'ῂ': 'ē', 'ῇ': 'ē',
  'ἠ': 'ē', 'ἡ': 'hē', 'ἢ': 'ē', 'ἣ': 'hē', 'ἤ': 'ē', 'ἥ': 'hē', 'ἦ': 'ē', 'ἧ': 'hē',
  'ᾐ': 'ē', 'ᾑ': 'hē', 'ᾒ': 'ē', 'ᾓ': 'hē', 'ᾔ': 'ē', 'ᾕ': 'hē', 'ᾖ': 'ē', 'ᾗ': 'hē',
  'Ἠ': 'Ē', 'Ἡ': 'Hē', 'Ἤ': 'Ē', 'Ἥ': 'Hē', 'Ἦ': 'Ē', 'Ἧ': 'Hē',
  // iota
  'ί': 'i', 'ὶ': 'i', 'ῖ': 'i', 'ϊ': 'i', 'ΐ': 'i', 'ῒ': 'i', 'ῗ': 'i',
  'ἰ': 'i', 'ἱ': 'hi', 'ἲ': 'i', 'ἳ': 'hi', 'ἴ': 'i', 'ἵ': 'hi', 'ἶ': 'i', 'ἷ': 'hi',
  'Ἰ': 'I', 'Ἱ': 'Hi', 'Ἴ': 'I', 'Ἵ': 'Hi', 'Ἶ': 'I', 'Ἷ': 'Hi',
  // omicron
  'ό': 'o', 'ὸ': 'o',
  'ὀ': 'o', 'ὁ': 'ho', 'ὂ': 'o', 'ὃ': 'ho', 'ὄ': 'o', 'ὅ': 'ho',
  'Ὀ': 'O', 'Ὁ': 'Ho', 'Ὂ': 'O', 'Ὃ': 'Ho', 'Ὄ': 'O', 'Ὅ': 'Ho',
  // upsilon
  'ύ': 'y', 'ὺ': 'y', 'ῦ': 'y', 'ϋ': 'y', 'ΰ': 'y', 'ῢ': 'y', 'ῧ': 'y',
  'ὐ': 'y', 'ὑ': 'hy', 'ὒ': 'y', 'ὓ': 'hy', 'ὔ': 'y', 'ὕ': 'hy', 'ὖ': 'y', 'ὗ': 'hy',
  'Ὑ': 'Hy', 'Ὓ': 'Hy', 'Ὕ': 'Hy', 'Ὗ': 'Hy',
  // omega
  'ώ': 'ō', 'ὼ': 'ō', 'ῶ': 'ō', 'ῳ': 'ō', 'ῴ': 'ō', 'ῲ': 'ō', 'ῷ': 'ō',
  'ὠ': 'ō', 'ὡ': 'hō', 'ὢ': 'ō', 'ὣ': 'hō', 'ὤ': 'ō', 'ὥ': 'hō', 'ὦ': 'ō', 'ὧ': 'hō',
  'ᾠ': 'ō', 'ᾡ': 'hō', 'ᾢ': 'ō', 'ᾣ': 'hō', 'ᾤ': 'ō', 'ᾥ': 'hō', 'ᾦ': 'ō', 'ᾧ': 'hō',
  'Ὠ': 'Ō', 'Ὡ': 'Hō', 'Ὤ': 'Ō', 'Ὥ': 'Hō', 'Ὦ': 'Ō', 'Ὧ': 'Hō',
  // rho
  'ῥ': 'rh', 'ῤ': 'r', 'Ῥ': 'Rh',
};
Object.assign(greekMap, accented);

function transliterateGreek(word) {
  if (!word) return '';

  const chars = [...word];
  let result = '';

  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];

    // Handle gamma nasals: γγ=ng, γκ=nk, γξ=nx, γχ=nch
    if ((c === 'γ' || c === 'Γ') && i + 1 < chars.length) {
      const next = chars[i + 1];
      if ('γκξχ'.includes(next)) {
        result += (c === 'Γ' ? 'N' : 'n');
        continue;
      }
    }

    // Handle diphthongs: ου→ou, αι→ai, ει→ei, οι→oi, αυ→au, ευ→eu, ηυ→ēu, υι→yi
    if (i + 1 < chars.length) {
      const pair = c + chars[i + 1];
      // Get base chars for diphthong detection
      const base1 = greekMap[c] || c;
      const base2 = greekMap[chars[i + 1]] || chars[i + 1];

      // ου diphthong → ou
      if ((base1 === 'o' || base1 === 'ho') && (base2 === 'y' || base2 === 'hy')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'ou';
        i++;
        continue;
      }
      // αυ → au
      if ((base1 === 'a' || base1 === 'ha') && (base2 === 'y' || base2 === 'hy')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'au';
        i++;
        continue;
      }
      // ευ → eu
      if ((base1 === 'e' || base1 === 'he') && base1.replace('h','') === 'e' && (base2 === 'y' || base2 === 'hy')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'eu';
        i++;
        continue;
      }
      // ηυ → ēu
      if ((base1 === 'ē' || base1 === 'hē') && (base2 === 'y' || base2 === 'hy')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'ēu';
        i++;
        continue;
      }
      // αι → ai
      if ((base1 === 'a' || base1 === 'ha') && (base2 === 'i' || base2 === 'hi')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'ai';
        i++;
        continue;
      }
      // ει → ei
      if ((base1 === 'e' || base1 === 'he') && base1.replace('h','') === 'e' && (base2 === 'i' || base2 === 'hi')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'ei';
        i++;
        continue;
      }
      // οι → oi
      if ((base1 === 'o' || base1 === 'ho') && (base2 === 'i' || base2 === 'hi')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'oi';
        i++;
        continue;
      }
      // υι → ui
      if ((base1 === 'y' || base1 === 'hy') && (base2 === 'i' || base2 === 'hi')) {
        const prefix = base1.startsWith('h') ? 'h' : '';
        result += prefix + 'ui';
        i++;
        continue;
      }
    }

    if (greekMap[c]) {
      result += greekMap[c];
    } else if (/[a-zA-Z0-9]/.test(c)) {
      result += c;
    } else if (c === ' ' || c === '-' || c === '\'') {
      result += c;
    }
    // skip other characters (punctuation, combining marks)
  }

  return result;
}

// Test
const tests = ['ἐν', 'ἀρχῇ', 'ἐποίησεν', 'ὁ', 'θεός', 'τὸν', 'οὐρανὸν', 'τὴν', 'γῆν', 'πνεῦμα', 'ψυχή', 'Χριστός', 'εὐαγγέλιον'];
console.log('=== Transliteration Test ===');
tests.forEach(w => console.log(`  ${w} → ${transliterateGreek(w)}`));

// Process all interlinear-lxx files
const lxxDir = path.join(__dirname, '..', 'src', 'data', 'interlinear-lxx');
const files = fs.readdirSync(lxxDir).filter(f => f.endsWith('.json'));

let totalWords = 0;
let filledWords = 0;

files.forEach(file => {
  const filePath = path.join(lxxDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  for (const ch of Object.keys(data)) {
    for (const v of Object.keys(data[ch])) {
      const words = data[ch][v];
      if (!Array.isArray(words)) continue;
      for (const w of words) {
        totalWords++;
        if (!w.translit || w.translit.trim() === '') {
          const translit = transliterateGreek(w.word);
          if (translit) {
            w.translit = translit;
            filledWords++;
            modified = true;
          }
        }
      }
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
  }
  console.log(`${file}: processed`);
});

console.log(`\n=== Done ===`);
console.log(`Total words: ${totalWords}`);
console.log(`Filled transliterations: ${filledWords}`);
