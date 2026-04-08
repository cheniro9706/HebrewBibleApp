import bibleKo from '../data/bible-ko.json';
import bibleLiteral from '../data/bible-literal.json';

// 영어 성경 (lazy load)
let bibleEn = null;
function loadBibleEn() {
  if (bibleEn) return bibleEn;
  try {
    bibleEn = require('../data/bible-en.json');
    return bibleEn;
  } catch (e) {
    return null;
  }
}

// 인터리니어 데이터 캐시 (책별 lazy loading)
const interlinearCache = {};

// 책별 인터리니어 파일 매핑 (require는 정적이어야 하므로 미리 매핑)
const interlinearFiles = {
  Genesis: () => require('../data/interlinear/Genesis.json'),
  Exodus: () => require('../data/interlinear/Exodus.json'),
  Leviticus: () => require('../data/interlinear/Leviticus.json'),
  Numbers: () => require('../data/interlinear/Numbers.json'),
  Deuteronomy: () => require('../data/interlinear/Deuteronomy.json'),
  Joshua: () => require('../data/interlinear/Joshua.json'),
  Judges: () => require('../data/interlinear/Judges.json'),
  Ruth: () => require('../data/interlinear/Ruth.json'),
  '1Samuel': () => require('../data/interlinear/1Samuel.json'),
  '2Samuel': () => require('../data/interlinear/2Samuel.json'),
  '1Kings': () => require('../data/interlinear/1Kings.json'),
  '2Kings': () => require('../data/interlinear/2Kings.json'),
  '1Chronicles': () => require('../data/interlinear/1Chronicles.json'),
  '2Chronicles': () => require('../data/interlinear/2Chronicles.json'),
  Ezra: () => require('../data/interlinear/Ezra.json'),
  Nehemiah: () => require('../data/interlinear/Nehemiah.json'),
  Esther: () => require('../data/interlinear/Esther.json'),
  Job: () => require('../data/interlinear/Job.json'),
  Psalms: () => require('../data/interlinear/Psalms.json'),
  Proverbs: () => require('../data/interlinear/Proverbs.json'),
  Ecclesiastes: () => require('../data/interlinear/Ecclesiastes.json'),
  SongOfSolomon: () => require('../data/interlinear/SongOfSolomon.json'),
  Isaiah: () => require('../data/interlinear/Isaiah.json'),
  Jeremiah: () => require('../data/interlinear/Jeremiah.json'),
  Lamentations: () => require('../data/interlinear/Lamentations.json'),
  Ezekiel: () => require('../data/interlinear/Ezekiel.json'),
  Daniel: () => require('../data/interlinear/Daniel.json'),
  Hosea: () => require('../data/interlinear/Hosea.json'),
  Joel: () => require('../data/interlinear/Joel.json'),
  Amos: () => require('../data/interlinear/Amos.json'),
  Obadiah: () => require('../data/interlinear/Obadiah.json'),
  Jonah: () => require('../data/interlinear/Jonah.json'),
  Micah: () => require('../data/interlinear/Micah.json'),
  Nahum: () => require('../data/interlinear/Nahum.json'),
  Habakkuk: () => require('../data/interlinear/Habakkuk.json'),
  Zephaniah: () => require('../data/interlinear/Zephaniah.json'),
  Haggai: () => require('../data/interlinear/Haggai.json'),
  Zechariah: () => require('../data/interlinear/Zechariah.json'),
  Malachi: () => require('../data/interlinear/Malachi.json'),
  Matthew: () => require('../data/interlinear/Matthew.json'),
  Mark: () => require('../data/interlinear/Mark.json'),
  Luke: () => require('../data/interlinear/Luke.json'),
  John: () => require('../data/interlinear/John.json'),
  Acts: () => require('../data/interlinear/Acts.json'),
  Romans: () => require('../data/interlinear/Romans.json'),
  '1Corinthians': () => require('../data/interlinear/1Corinthians.json'),
  '2Corinthians': () => require('../data/interlinear/2Corinthians.json'),
  Galatians: () => require('../data/interlinear/Galatians.json'),
  Ephesians: () => require('../data/interlinear/Ephesians.json'),
  Philippians: () => require('../data/interlinear/Philippians.json'),
  Colossians: () => require('../data/interlinear/Colossians.json'),
  '1Thessalonians': () => require('../data/interlinear/1Thessalonians.json'),
  '2Thessalonians': () => require('../data/interlinear/2Thessalonians.json'),
  '1Timothy': () => require('../data/interlinear/1Timothy.json'),
  '2Timothy': () => require('../data/interlinear/2Timothy.json'),
  Titus: () => require('../data/interlinear/Titus.json'),
  Philemon: () => require('../data/interlinear/Philemon.json'),
  Hebrews: () => require('../data/interlinear/Hebrews.json'),
  James: () => require('../data/interlinear/James.json'),
  '1Peter': () => require('../data/interlinear/1Peter.json'),
  '2Peter': () => require('../data/interlinear/2Peter.json'),
  '1John': () => require('../data/interlinear/1John.json'),
  '2John': () => require('../data/interlinear/2John.json'),
  '3John': () => require('../data/interlinear/3John.json'),
  Jude: () => require('../data/interlinear/Jude.json'),
  Revelation: () => require('../data/interlinear/Revelation.json'),
};

function loadInterlinear(bookId) {
  if (interlinearCache[bookId]) return interlinearCache[bookId];
  const loader = interlinearFiles[bookId];
  if (!loader) return null;
  try {
    const data = loader();
    interlinearCache[bookId] = data;
    return data;
  } catch (e) {
    return null;
  }
}

// 한국어 번역 가져오기
export const getVerses = (bookId, chapter) => {
  const book = bibleKo[bookId];
  if (!book) return {};
  return book[String(chapter)] || {};
};

// 특정 절 가져오기
export const getVerse = (bookId, chapter, verse) => {
  const verses = getVerses(bookId, chapter);
  return verses[String(verse)] || '';
};

// 장의 절 수 가져오기
export const getVerseCount = (bookId, chapter) => {
  const verses = getVerses(bookId, chapter);
  return Object.keys(verses).length;
};

// 인터리니어 데이터 가져오기
export const getInterlinear = (bookId, chapter, verse) => {
  const book = loadInterlinear(bookId);
  if (!book) return null;
  const ch = book[String(chapter)];
  if (!ch) return null;
  return ch[String(verse)] || null;
};

// 해당 서에 데이터가 있는지 확인
export const hasBookData = (bookId) => {
  return !!bibleKo[bookId];
};

// 해당 장에 데이터가 있는지 확인
export const hasChapterData = (bookId, chapter) => {
  const book = bibleKo[bookId];
  if (!book) return false;
  return !!book[String(chapter)];
};

// 인터리니어 데이터가 있는지 확인
export const hasInterlinearData = (bookId, chapter, verse) => {
  return !!getInterlinear(bookId, chapter, verse);
};

// 영어 번역 가져오기
export const getVersesEn = (bookId, chapter) => {
  const en = loadBibleEn();
  if (!en) return {};
  const book = en[bookId];
  if (!book) return {};
  return book[String(chapter)] || {};
};

// 직역 가져오기
export const getLiteral = (bookId, chapter, verse) => {
  const book = bibleLiteral[bookId];
  if (!book) return null;
  const ch = book[String(chapter)];
  if (!ch) return null;
  return ch[String(verse)] || null;
};

// LXX 한국어 번역 (lazy load)
let bibleLxx = null;
function loadBibleLxx() {
  if (bibleLxx) return bibleLxx;
  try {
    bibleLxx = require('../data/bible-lxx-korean.json');
    return bibleLxx;
  } catch (e) {
    return null;
  }
}

// LXX 한국어 번역 가져오기
export const getLxxVerse = (bookId, chapter, verse) => {
  const lxx = loadBibleLxx();
  if (!lxx) return null;
  const book = lxx[bookId];
  if (!book) return null;
  const ch = book[String(chapter)];
  if (!ch) return null;
  return ch[String(verse)] || null;
};

// LXX 장 전체 가져오기
export const getLxxVerses = (bookId, chapter) => {
  const lxx = loadBibleLxx();
  if (!lxx) return {};
  const book = lxx[bookId];
  if (!book) return {};
  return book[String(chapter)] || {};
};
