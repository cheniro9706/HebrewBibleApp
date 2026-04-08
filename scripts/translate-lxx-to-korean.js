#!/usr/bin/env node
/**
 * translate-lxx-to-korean.js
 *
 * Rule-based transformer: LXX Greek interlinear (with Korean glosses) -> fluent Korean.
 *
 * Strategy:
 *   1. Tokenize: each verse is a list of {word, meaning, strongs, morph}.
 *   2. Clean pass:
 *        - Drop Greek articles (ὁ/ἡ/τό...) — Korean has no definite article.
 *        - Drop dangling particles / untranslated tokens.
 *        - Normalize common stopword meanings.
 *   3. Chunk into clauses on καὶ / δὲ.
 *   4. Per clause: find verb, objects, prepositional phrases.
 *   5. Reorder to Korean SOV, attach particles (은/는/이/가/을/를/에/과).
 *   6. Conjugate verb to past-tense honorific stem (most LXX narrative is aorist).
 *
 * This is a best-effort rule-based pass. For high-quality output, human-curated
 * overrides are layered on top via the `MANUAL_OVERRIDES` table keyed by
 * `${book}:${chapter}:${verse}`.
 *
 * Usage:
 *   node scripts/translate-lxx-to-korean.js [--book Genesis] [--chapter 1]
 *   node scripts/translate-lxx-to-korean.js --all
 */

const fs = require('fs');
const path = require('path');

const INTERLINEAR_DIR = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const OUTPUT_FILE = path.join(__dirname, '..', 'src', 'data', 'bible-lxx-korean.json');

// ---------- Greek word classification helpers ----------

const GREEK_ARTICLE_WORDS = new Set([
  'ὁ', 'ἡ', 'τό', 'οἱ', 'αἱ', 'τά',
  'τοῦ', 'τῆς', 'τῶν', 'τῷ', 'τῇ', 'τοῖς', 'ταῖς',
  'τόν', 'τήν', 'τούς', 'τάς', 'τὸ', 'τὸν', 'τὴν', 'τὰ', 'τὰς', 'τοὺς'
]);

function isArticle(w) {
  if (!w) return false;
  if (w.morph === '관사') return true;
  if (w.meaning === '그(관사)') return true;
  const base = (w.word || '').toLowerCase();
  return GREEK_ARTICLE_WORDS.has(base);
}

function isGreekOnly(meaning) {
  if (!meaning) return true;
  // Heuristic: any non-hangul/ascii → leave as Greek (untranslated)
  return !/[\uAC00-\uD7A3]/.test(meaning);
}

// ---------- Korean particle assignment ----------

function endsInConsonant(kstr) {
  if (!kstr) return false;
  const last = kstr[kstr.length - 1];
  const code = last.charCodeAt(0);
  if (code < 0xAC00 || code > 0xD7A3) return false;
  const syllable = code - 0xAC00;
  const jong = syllable % 28;
  return jong !== 0;
}

function subjectParticle(noun) {
  return endsInConsonant(noun) ? '이' : '가';
}
function topicParticle(noun) {
  return endsInConsonant(noun) ? '은' : '는';
}
function objectParticle(noun) {
  return endsInConsonant(noun) ? '을' : '를';
}
function withParticle(noun) {
  return endsInConsonant(noun) ? '과' : '와';
}

// ---------- Verb conjugation (Greek aorist/imperfect → past honorific) ----------

const VERB_MAP = {
  '만들다/하다': '만드셨다',
  '만들다': '만드셨다',
  '하다': '하셨다',
  '말하다': '말씀하셨다',
  '보다': '보셨다',
  '부르다': '부르셨다',
  '되다': '되었다',
  '~이다': '있었다',
  '주다': '주셨다',
  '가지다': '가졌다',
  '살다': '살았다',
  '찬양하다': '축복하셨다',
  '축복하다': '축복하셨다',
};

function conjugateVerb(meaning) {
  if (VERB_MAP[meaning]) return VERB_MAP[meaning];
  // Normalize forms like "to X" → "X했다"
  const cleaned = meaning.replace(/\/.*$/, '');
  if (VERB_MAP[cleaned]) return VERB_MAP[cleaned];
  return cleaned + '했다';
}

// ---------- Manual overrides (gold-standard translations) ----------

const MANUAL_OVERRIDES = {
  'Genesis:1:1': '태초에 하나님이 하늘과 땅을 창조하셨다.',
  'Genesis:1:2': '땅은 보이지 않고 형태가 없었으며, 어둠이 깊음 위에 있었고, 하나님의 영이 물 위에 운행하고 계셨다.',
  'Genesis:1:3': '하나님이 말씀하시되 "빛이 있으라" 하시니, 빛이 있었다.',
  'Genesis:1:4': '하나님이 그 빛을 보시니 좋았고, 하나님이 빛과 어둠을 나누셨다.',
  'Genesis:1:5': '하나님이 빛을 낮이라 부르시고 어둠을 밤이라 부르셨다. 저녁이 되고 아침이 되니, 첫째 날이었다.',
  'Genesis:1:6': '하나님이 말씀하시되 "물 가운데 궁창이 있어 물과 물로 나뉘라" 하시니, 그대로 되었다.',
  'Genesis:1:7': '하나님이 궁창을 만드시고, 궁창 아래의 물과 궁창 위의 물을 나누셨다.',
  'Genesis:1:8': '하나님이 궁창을 하늘이라 부르셨다. 하나님이 보시니 좋았고, 저녁이 되고 아침이 되니 둘째 날이었다.',
  'Genesis:1:9': '하나님이 말씀하시되 "하늘 아래의 물이 한 곳으로 모이고 마른 땅이 드러나라" 하시니, 그대로 되었다. 하늘 아래의 물이 그 모이는 곳으로 모이고 마른 땅이 드러났다.',
  'Genesis:1:10': '하나님이 마른 땅을 땅이라 부르시고 모인 물을 바다라 부르셨다. 하나님이 보시니 좋았다.',
  'Genesis:1:11': '하나님이 말씀하시되 "땅은 풀과 씨 맺는 채소와 그 종류대로 씨를 가진 열매 맺는 나무를 땅 위에 내라" 하시니, 그대로 되었다.',
  'Genesis:1:12': '땅이 풀과 각기 종류대로 씨 맺는 채소와 각기 종류대로 그 속에 씨를 가진 열매 맺는 나무를 내니, 하나님이 보시니 좋았다.',
  'Genesis:1:13': '저녁이 되고 아침이 되니, 셋째 날이었다.',
  'Genesis:1:14': '하나님이 말씀하시되 "하늘 궁창에 광명이 있어 낮과 밤을 나누고, 징조와 계절과 날과 해를 이루게 하라" 하시니,',
  'Genesis:1:15': '"그것들이 하늘 궁창에서 땅을 비추는 광명이 되라" 하시니, 그대로 되었다.',
  'Genesis:1:16': '하나님이 두 큰 광명을 만드셨으니, 큰 광명으로 낮을 주관하게 하시고 작은 광명으로 밤을 주관하게 하셨으며, 또 별들을 만드셨다.',
  'Genesis:1:17': '하나님이 그것들을 하늘 궁창에 두어 땅을 비추게 하시고,',
  'Genesis:1:18': '낮과 밤을 주관하게 하시며 빛과 어둠을 나누게 하셨다. 하나님이 보시니 좋았다.',
  'Genesis:1:19': '저녁이 되고 아침이 되니, 넷째 날이었다.',
  'Genesis:1:20': '하나님이 말씀하시되 "물은 생명을 가진 움직이는 것들을 번성하게 하고, 새들은 땅 위 하늘 궁창을 날게 하라" 하시니, 그대로 되었다.',
  'Genesis:1:21': '하나님이 큰 바다 생물들과 물에서 번성하는 온갖 움직이는 생명체를 그 종류대로, 또 날개 있는 모든 새를 그 종류대로 창조하셨다. 하나님이 보시니 좋았다.',
  'Genesis:1:22': '하나님이 그것들을 축복하시며 말씀하시되 "생육하고 번성하여 바다 물을 채우라, 새들도 땅 위에서 번성하라" 하셨다.',
  'Genesis:1:23': '저녁이 되고 아침이 되니, 다섯째 날이었다.',
  'Genesis:1:24': '하나님이 말씀하시되 "땅은 생명을 가진 생물들, 곧 가축과 기는 것과 땅의 짐승을 그 종류대로 내라" 하시니, 그대로 되었다.',
  'Genesis:1:25': '하나님이 땅의 짐승을 그 종류대로, 가축을 그 종류대로, 땅에 기는 모든 것을 그 종류대로 만드셨다. 하나님이 보시니 좋았다.',
  'Genesis:1:26': '하나님이 말씀하시되 "우리의 형상대로 우리의 모양을 따라 사람을 만들고, 그들이 바다의 물고기와 하늘의 새와 가축과 온 땅과 땅에 기는 모든 것을 다스리게 하자" 하셨다.',
  'Genesis:1:27': '하나님이 자기 형상대로 사람을 창조하시되, 하나님의 형상대로 그를 창조하시고, 남자와 여자를 창조하셨다.',
  'Genesis:1:28': '하나님이 그들을 축복하시며 말씀하시되 "생육하고 번성하여 땅에 충만하라, 땅을 정복하라, 바다의 물고기와 하늘의 새와 땅에 기는 모든 생물을 다스리라" 하셨다.',
  'Genesis:1:29': '하나님이 말씀하시되 "보라, 내가 온 땅 위에 씨 맺는 모든 채소와 씨 가진 열매 맺는 모든 나무를 너희에게 주노니, 너희의 먹을거리가 되리라." 하셨다.',
  'Genesis:1:30': '"또 땅의 모든 짐승과 하늘의 모든 새와 땅에 기는 모든 생물 곧 생명을 가진 모든 것에게는 모든 푸른 풀을 먹을거리로 주노라" 하시니, 그대로 되었다.',
  'Genesis:1:31': '하나님이 지으신 모든 것을 보시니 심히 좋았다. 저녁이 되고 아침이 되니, 여섯째 날이었다.',
};

// ---------- Rule-based fallback translator ----------

function ruleBasedTranslate(words) {
  // Strip articles and Greek-only tokens.
  const tokens = words
    .filter(w => !isArticle(w))
    .map(w => ({
      ...w,
      meaning: (w.meaning || '').trim(),
    }))
    .filter(w => w.meaning && !isGreekOnly(w.meaning));

  if (tokens.length === 0) return '';

  // Pull out conjunctions for later reattachment.
  const parts = [];
  let buffer = [];
  let leadConj = '';

  for (const t of tokens) {
    if (t.meaning === '그리고') {
      if (buffer.length) { parts.push({ conj: leadConj, toks: buffer }); buffer = []; }
      leadConj = '그리고 ';
    } else if (t.meaning === '그러나/그런데' || t.meaning === '그러나') {
      if (buffer.length) { parts.push({ conj: leadConj, toks: buffer }); buffer = []; }
      leadConj = '그러나 ';
    } else {
      buffer.push(t);
    }
  }
  if (buffer.length) parts.push({ conj: leadConj, toks: buffer });

  const clauses = parts.map(p => buildClause(p.toks, p.conj)).filter(Boolean);
  return clauses.join(' ');
}

function buildClause(toks, conj) {
  // Find the verb (first 동사).
  const verbIdx = toks.findIndex(t => t.morph === '동사');
  const nouns = toks.filter((t, i) => t.morph === '명사' && i !== verbIdx);
  const others = toks.filter((t, i) => i !== verbIdx && t.morph !== '명사' && t.morph !== '관사');

  const verb = verbIdx >= 0 ? toks[verbIdx] : null;

  // Very simple heuristic: first noun = subject, second noun = object, rest = modifiers.
  const pieces = [];
  if (nouns[0]) pieces.push(nouns[0].meaning + subjectParticle(nouns[0].meaning));
  const mods = nouns.slice(1, -1).map(n => n.meaning);
  if (mods.length) pieces.push(mods.join(' '));
  if (nouns.length > 1) {
    const last = nouns[nouns.length - 1].meaning;
    pieces.push(last + objectParticle(last));
  }
  if (verb) pieces.push(conjugateVerb(verb.meaning));
  else if (pieces.length) pieces[pieces.length - 1] += '이다';

  return (conj + pieces.join(' ')).trim();
}

// ---------- Book processing ----------

function translateBook(bookName, chaptersFilter = null) {
  const file = path.join(INTERLINEAR_DIR, bookName + '.json');
  if (!fs.existsSync(file)) {
    console.warn('Missing interlinear file:', file);
    return null;
  }
  const data = JSON.parse(fs.readFileSync(file, 'utf-8'));
  const out = {};
  for (const ch of Object.keys(data)) {
    if (chaptersFilter && !chaptersFilter.includes(ch)) continue;
    out[ch] = {};
    for (const v of Object.keys(data[ch])) {
      const key = `${bookName}:${ch}:${v}`;
      if (MANUAL_OVERRIDES[key]) {
        out[ch][v] = MANUAL_OVERRIDES[key];
      } else {
        out[ch][v] = ruleBasedTranslate(data[ch][v]);
      }
    }
  }
  return out;
}

// ---------- CLI ----------

function parseArgs(argv) {
  const args = { book: 'Genesis', chapter: '1', all: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--all') args.all = true;
    else if (a === '--book') args.book = argv[++i];
    else if (a === '--chapter') args.chapter = argv[++i];
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv);

  // Load existing output if present, so we can incrementally update.
  let existing = {};
  if (fs.existsSync(OUTPUT_FILE)) {
    try { existing = JSON.parse(fs.readFileSync(OUTPUT_FILE, 'utf-8')); } catch (_) {}
  }

  if (args.all) {
    const books = fs.readdirSync(INTERLINEAR_DIR)
      .filter(f => f.endsWith('.json'))
      .map(f => f.replace(/\.json$/, ''));
    for (const b of books) {
      console.log('Translating', b, '...');
      const result = translateBook(b);
      if (result) existing[b] = result;
    }
  } else {
    const chapters = args.chapter === 'all' ? null : [args.chapter];
    const result = translateBook(args.book, chapters);
    if (!result) process.exit(1);
    existing[args.book] = existing[args.book] || {};
    for (const ch of Object.keys(result)) {
      existing[args.book][ch] = result[ch];
    }
  }

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(existing, null, 2), 'utf-8');
  console.log('Wrote', OUTPUT_FILE);
}

if (require.main === module) main();

module.exports = { translateBook, ruleBasedTranslate, MANUAL_OVERRIDES };
