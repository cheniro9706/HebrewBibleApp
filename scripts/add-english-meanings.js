/**
 * add-english-meanings.js
 *
 * Adds meaningEn (English meaning) field to all interlinear JSON files
 * using Strong's Greek Dictionary data.
 *
 * Usage: node add-english-meanings.js
 */

const fs = require('fs');
const path = require('path');

const INTERLINEAR_DIR = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const GREEK_DICT_FILE = path.join(__dirname, 'strongs-greek-raw.js');

// ============================================================
// 1. Load Strong's Greek Dictionary
// ============================================================
function loadGreekDictionary() {
  console.log('Loading Strong\'s Greek Dictionary...');
  const raw = fs.readFileSync(GREEK_DICT_FILE, 'utf8');
  const match = raw.match(/var strongsGreekDictionary = ({.*?})\s*;/s);
  if (!match) throw new Error('Could not parse Greek dictionary file');
  const dict = JSON.parse(match[1]);
  console.log(`  Loaded ${Object.keys(dict).length} Greek entries`);
  return dict;
}

// ============================================================
// 2. Clean up KJV definition to a concise English meaning
// ============================================================
function cleanKjvDef(kjvDef, strongsDef) {
  if (!kjvDef) return '';

  // Remove "X " prefix (used for grammatical markers)
  let def = kjvDef.replace(/^X\s+/i, '').trim();

  // Remove parenthetical qualifiers like (-ly, -ward) but keep main words
  // e.g., "God, god(-ly, -ward)" -> "God, god"
  def = def.replace(/\([^)]*\)/g, '').trim();

  // Clean up multiple commas/spaces
  def = def.replace(/,\s*,/g, ',').replace(/\s+/g, ' ').replace(/,\s*$/, '').trim();

  // Take the first 1-3 meanings (before it gets too verbose)
  const parts = def.split(',').map(s => s.trim()).filter(Boolean);
  if (parts.length > 3) {
    def = parts.slice(0, 3).join(', ');
  }

  return def;
}

// ============================================================
// 3. Extract best English meaning from dictionary entry
// ============================================================
function getEnglishMeaning(entry) {
  if (!entry) return '';

  // Primary: use kjv_def
  let meaning = cleanKjvDef(entry.kjv_def || '', entry.strongs_def || '');

  // If kjv_def is empty or too short, try strongs_def
  if (!meaning && entry.strongs_def) {
    meaning = entry.strongs_def.replace(/^[\s;]+/, '').trim();
    // Take first phrase
    const semi = meaning.indexOf(';');
    if (semi > 0) meaning = meaning.substring(0, semi).trim();
    // Clean up
    const parts = meaning.split(',').map(s => s.trim()).filter(Boolean);
    if (parts.length > 3) meaning = parts.slice(0, 3).join(', ');
  }

  return meaning;
}

// ============================================================
// 4. Manual overrides for common/important words
//    (especially proper nouns and words where KJV def is unclear)
// ============================================================
const MANUAL_OVERRIDES = {
  // Proper nouns - names
  'G2424': 'Jesus',
  'G5547': 'Christ',
  'G11': 'Abraham',
  'G2464': 'Isaac',
  'G2384': 'Jacob',
  'G1138': 'David',
  'G3475': 'Moses',
  'G2': 'Aaron',
  'G4460': 'Rahab',
  'G4545': 'Samuel',
  'G4672': 'Solomon',
  'G2421': 'Jesse',
  'G1007': 'Boaz',
  'G5601': 'Obed',
  'G2455': 'Judah/Judas',
  'G4074': 'Peter',
  'G3972': 'Paul',
  'G2491': 'John',
  'G2385': 'James',
  'G406': 'Andrew',
  'G5376': 'Philip',
  'G918': 'Bartholomew',
  'G3156': 'Matthew',
  'G2381': 'Thomas',
  'G4613': 'Simon',
  'G2455': 'Judas',
  'G3137': 'Mary',
  'G1665': 'Elizabeth',
  'G2197': 'Zechariah',
  'G2410': 'Jericho',
  'G2419': 'Jerusalem',
  'G1056': 'Galilee',
  'G4549': 'Saul',
  'G2037': 'Erastus',
  'G5095': 'Timothy',
  'G5103': 'Titus',
  'G4541': 'Samaria',
  'G3478': 'Israel',
  'G128': 'Egypt',
  'G4481': 'Remphan',
  'G2587': 'Cappadocia',
  'G3460': 'Myra',
  'G2461': 'horseman',

  // Common important words with cleaner definitions
  'G2316': 'God',
  'G2962': 'Lord',
  'G5207': 'son',
  'G3588': 'the',
  'G2532': 'and',
  'G1161': 'but, and',
  'G1722': 'in',
  'G1537': 'out of, from',
  'G1519': 'into, to',
  'G3956': 'all, every',
  'G846': 'he, she, it',
  'G3778': 'this',
  'G1565': 'that',
  'G3739': 'who, which',
  'G5101': 'who?, what?',
  'G3761': 'not even',
  'G3756': 'not',
  'G3361': 'not',
  'G1063': 'for',
  'G235': 'but',
  'G2228': 'or',
  'G1487': 'if',
  'G3754': 'that, because',
  'G2443': 'in order that',
  'G5613': 'as, like',
  'G4314': 'toward, to',
  'G575': 'from, away from',
  'G1909': 'upon, on',
  'G3326': 'with, after',
  'G1223': 'through',
  'G4012': 'about, concerning',
  'G2596': 'according to, down',
  'G5259': 'by, under',
  'G1473': 'I',
  'G4771': 'you',
  'G2249': 'we',
  'G1510': 'am, is, are',
  'G2076': 'is',
  'G1096': 'become, be',
  'G2192': 'have',
  'G4160': 'do, make',
  'G3004': 'say, speak',
  'G2036': 'said',
  'G2980': 'speak',
  'G191': 'hear',
  'G1492': 'see, know',
  'G3708': 'see',
  'G2064': 'come',
  'G2064': 'come',
  'G4198': 'go',
  'G1831': 'go out',
  'G2147': 'find',
  'G2212': 'seek',
  'G1325': 'give',
  'G2983': 'receive, take',
  'G1080': 'beget, give birth',
  'G599': 'die',
  'G2288': 'death',
  'G2222': 'life',
  'G4982': 'save',
  'G4991': 'salvation',
  'G266': 'sin',
  'G264': 'sin (verb)',
  'G4102': 'faith',
  'G4100': 'believe',
  'G26': 'love',
  'G25': 'love (verb)',
  'G1680': 'hope',
  'G5485': 'grace',
  'G1343': 'righteousness',
  'G1342': 'righteous',
  'G2889': 'world',
  'G3772': 'heaven',
  'G1093': 'earth, land',
  'G2281': 'sea',
  'G5204': 'water',
  'G4442': 'fire',
  'G5457': 'light',
  'G4655': 'darkness',
  'G4151': 'spirit, Spirit',
  'G5590': 'soul, life',
  'G4983': 'body',
  'G4561': 'flesh',
  'G129': 'blood',
  'G2776': 'head',
  'G3788': 'eye',
  'G5495': 'hand',
  'G4228': 'foot',
  'G2588': 'heart',
  'G3056': 'word, message',
  'G3551': 'law',
  'G1785': 'commandment',
  'G1242': 'covenant',
  'G1860': 'promise',
  'G932': 'kingdom',
  'G935': 'king',
  'G2409': 'priest',
  'G4396': 'prophet',
  'G32': 'angel, messenger',
  'G1401': 'servant, slave',
  'G2992': 'people',
  'G1484': 'nation, Gentile',
  'G444': 'man, human',
  'G1135': 'woman, wife',
  'G5043': 'child',
  'G3962': 'father',
  'G3384': 'mother',
  'G80': 'brother',
  'G79': 'sister',
  'G435': 'man, husband',
  'G1577': 'church, assembly',
  'G3624': 'house',
  'G4172': 'city',
  'G3598': 'way, road',
  'G2250': 'day',
  'G3571': 'night',
  'G5610': 'hour',
  'G2540': 'time, season',
  'G165': 'age, eternity',
  'G746': 'beginning',
  'G5056': 'end',
  'G4413': 'first',
  'G2078': 'last',
  'G3173': 'great',
  'G3398': 'small, little',
  'G18': 'good',
  'G2570': 'good, beautiful',
  'G2556': 'bad, evil',
  'G4190': 'evil, wicked',
  'G40': 'holy',
  'G228': 'true',
  'G225': 'truth',
  'G4680': 'wise',
  'G4678': 'wisdom',
  'G1411': 'power, miracle',
  'G1849': 'authority',
  'G1391': 'glory',
  'G1515': 'peace',
  'G5479': 'joy',
  'G1588': 'chosen, elect',
  'G2288': 'death',
  'G386': 'resurrection',
  'G4716': 'cross',
  'G2098': 'gospel',
  'G908': 'baptism',
  'G907': 'baptize',
  'G4335': 'prayer',
  'G4336': 'pray',
  'G3341': 'repentance',
  'G859': 'forgiveness',
  'G2920': 'judgment',
  'G2919': 'judge',
  'G976': 'book',
  'G1078': 'genealogy, birth',
  'G1124': 'Scripture',
  'G1883': 'above, over',
  'G12': 'abyss, bottomless pit',
  'G517': 'invisible',
  'G2018': 'bring upon',

  // Extended Strong's numbers (G6000+)
  'G6000': 'announce',
  'G6001': 'vessel, container',
  'G6002': 'Admin',
  'G6003': 'gathered together',
  'G6005': 'clothe',
  'G6006': 'cast a net',
  'G6008': 'jump up',
  'G6011': 'needle',
  'G6015': 'awe, fear',
  'G6016': 'thoroughly cleanse',
  'G6017': 'mock, scoff',
  'G6018': 'ponder deeply',
  'G6019': 'twenty thousand',
  'G6020': 'testing, examination',
  'G6022': 'defame, slander',
  'G6027': 'dispute, controversy',
  'G6028': 'greatly wonder',
  'G6029': 'exceedingly, vehemently',
  'G6030': 'rush out',
  'G6032': 'mockery, scorn',
  'G6033': 'from there',
  'G6034': 'adjure, charge under oath',
  'G6035': 'accursed',
  'G6036': 'come upon',
  'G6037': 'sow additionally',
  'G6041': 'be zealous',
  'G6043': 'Joda',
  'G6044': 'Josech',
  'G6045': 'just as',
  'G6046': 'weighed down',
  'G6047': 'write down',
  'G6048': 'condemnation',
  'G6049': 'stoop down',
  'G6050': 'fervently bless',
  'G6051': 'accuser',
  'G6052': 'cause to dwell',
  'G6053': 'lower, below',
  'G6055': 'small bed, cot',
  'G6058': 'secret, hidden',
  'G6059': 'surround',
  'G6060': 'turn, change',
  'G6061': 'of a millstone',
  'G6064': 'household servants',
  'G6065': 'builder',
  'G6066': 'little faith',
  'G6068': 'mist, fog',
  'G6069': 'everywhere',
  'G6070': 'encamp around',
  'G6071': 'further',
  'G6072': 'fasten around',
  'G6073': 'gentleness, meekness',
  'G6074': 'forefather, ancestor',
  'G6075': 'beggar',
  'G6076': 'inclined toward',
  'G6077': 'Pyrrhus',
  'G6078': 'first, firstly',
  'G6079': 'food, provisions',
  'G6080': 'relative, kinswoman',
  'G6081': 'fell together, collapsed',
  'G6084': 'Titius',
  'G6085': 'eye of a needle',
  'G6087': 'beyond measure, exceedingly',
  'G6088': 'exceedingly, beyond measure',
  'G6090': 'ear',
  'G6091': 'west, setting',
  'G6092': 'went out, departed',
  'G6095': 'Arni',
  'G6897': 'dawn, shine through',
  'G6986': 'if indeed',
  'G7013': 'boast against',
  'G7530': 'well done!',
  'G9577': 'remnant',
  'G9992': 'typically, as an example',
};

// ============================================================
// 5. Build the full Strong's -> English mapping
// ============================================================
function buildStrongsEnglishMap(greekDict) {
  const map = {};

  // First, populate from dictionary
  for (const [key, entry] of Object.entries(greekDict)) {
    map[key] = getEnglishMeaning(entry);
  }

  // Then apply manual overrides
  for (const [key, val] of Object.entries(MANUAL_OVERRIDES)) {
    map[key] = val;
  }

  return map;
}

// ============================================================
// 6. Process all interlinear files
// ============================================================
function processAllFiles(strongsMap) {
  const files = fs.readdirSync(INTERLINEAR_DIR).filter(f => f.endsWith('.json'));
  console.log(`\nProcessing ${files.length} interlinear files...`);

  let totalWords = 0;
  let mappedWords = 0;
  let unmappedStrongs = new Set();

  for (const file of files) {
    const filePath = path.join(INTERLINEAR_DIR, file);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    let fileWords = 0;
    let fileMapped = 0;

    for (const [chapter, verses] of Object.entries(data)) {
      for (const [verse, words] of Object.entries(verses)) {
        for (const word of words) {
          fileWords++;
          totalWords++;

          const strongs = word.strongs;
          if (strongs && strongsMap[strongs]) {
            word.meaningEn = strongsMap[strongs];
            fileMapped++;
            mappedWords++;
          } else if (strongs) {
            // Try without leading zeros: G0012 -> G12
            const normalized = strongs.replace(/^(G|H)0+/, '$1');
            if (strongsMap[normalized]) {
              word.meaningEn = strongsMap[normalized];
              fileMapped++;
              mappedWords++;
            } else {
              word.meaningEn = '';
              unmappedStrongs.add(strongs);
            }
          } else {
            // No strongs number - try to derive from Korean meaning
            word.meaningEn = '';
          }
        }
      }
    }

    // Write back
    fs.writeFileSync(filePath, JSON.stringify(data, null, 0), 'utf8');
    console.log(`  ${file}: ${fileMapped}/${fileWords} words mapped`);
  }

  console.log(`\nSummary:`);
  console.log(`  Total words: ${totalWords}`);
  console.log(`  Mapped: ${mappedWords} (${(mappedWords/totalWords*100).toFixed(1)}%)`);
  console.log(`  Unmapped Strong's numbers: ${unmappedStrongs.size}`);
  if (unmappedStrongs.size > 0 && unmappedStrongs.size <= 50) {
    console.log(`  Unmapped: ${[...unmappedStrongs].sort().join(', ')}`);
  }
}

// ============================================================
// 7. Korean → English fallback map for words without Strong's
// ============================================================
const KOREAN_TO_ENGLISH = {
  '책': 'book', '족보/출생': 'genealogy/birth', '예수': 'Jesus',
  '그리스도': 'Christ', '아들': 'son', '다윗': 'David',
  '아브라함': 'Abraham', '이삭': 'Isaac', '야곱': 'Jacob',
  '유다': 'Judah', '~안에': 'in', '시작': 'beginning',
  '만들다/하다': 'make/do', '하나님': 'God', '땅': 'earth/land',
  '하늘': 'heaven', '빛': 'light', '어둠': 'darkness',
  '그리고': 'and', '그러나/그런데': 'but/and', '~이다': 'is/was',
  '보이지않는': 'invisible', '위': 'above/over', '물': 'water',
  '영/성령': 'spirit/Spirit', '말하다': 'say/speak', '되다': 'become',
  '그(관사)': 'the', '~에게': 'to/toward', '부르다': 'call',
  '이름': 'name', '낮': 'day', '밤': 'night', '저녁': 'evening',
  '아침': 'morning', '좋은': 'good', '보다': 'see',
  '나누다/분리하다': 'divide/separate', '모으다': 'gather',
  '마른': 'dry', '바다': 'sea', '풀': 'grass/plant',
  '씨': 'seed', '열매': 'fruit', '나무': 'tree',
  '큰': 'great/large', '작은': 'small/little',
  '별': 'star', '해': 'sun', '달': 'moon',
  '살아있는': 'living', '영혼': 'soul', '새': 'bird',
  '가축': 'livestock', '사람/인간': 'man/human',
  '남자': 'man', '여자': 'woman', '형상': 'image',
  '축복하다': 'bless', '다스리다': 'rule', '채우다': 'fill',
  '쉬다': 'rest', '거룩한': 'holy', '동산/정원': 'garden',
  '먹다': 'eat', '알다': 'know', '선': 'good',
  '악': 'evil', '죽다': 'die', '뱀': 'serpent',
  '여자/아내': 'woman/wife', '죄': 'sin',
  '피': 'blood', '형제': 'brother', '자매': 'sister',
  '아버지': 'father', '어머니': 'mother', '왕': 'king',
  '제사장': 'priest', '선지자': 'prophet', '종': 'servant',
  '백성': 'people', '나라': 'nation', '성': 'city',
  '집': 'house', '길': 'way/road', '산': 'mountain',
  '강': 'river', '광야': 'wilderness', '성전': 'temple',
  '제단': 'altar', '번제': 'burnt offering', '속죄': 'atonement',
  '언약': 'covenant', '율법': 'law', '계명': 'commandment',
  '약속': 'promise', '구원': 'salvation', '은혜': 'grace',
  '믿음': 'faith', '소망': 'hope', '사랑': 'love',
  '평화/평강': 'peace', '기쁨': 'joy', '영광': 'glory',
  '능력': 'power', '권세': 'authority', '지혜': 'wisdom',
  '의': 'righteousness', '진리': 'truth', '생명': 'life',
  '죽음': 'death', '부활': 'resurrection', '십자가': 'cross',
  '복음': 'gospel', '세례': 'baptism', '기도': 'prayer',
  '회개': 'repentance', '용서': 'forgiveness', '심판': 'judgment',
  '천사': 'angel', '마귀/악마': 'devil/demon', '사탄': 'Satan',
  '교회': 'church', '제자': 'disciple', '사도': 'apostle',
  '그/그녀/그것': 'he/she/it', '너/너희': 'you', '나/우리': 'I/we',
  '모든': 'all/every', '많은': 'many', '하나': 'one',
  '두': 'two', '세': 'three', '없다': 'not/no',
  '있다': 'exist/have', '오다': 'come', '가다': 'go',
  '주다': 'give', '받다': 'receive', '듣다': 'hear',
  '믿다': 'believe', '사랑하다': 'love (verb)', '기도하다': 'pray',
  '감사하다': 'give thanks', '찬양하다': 'praise',
  '예배하다': 'worship', '전파하다': 'proclaim',
  '보내다': 'send', '따르다': 'follow', '섬기다': 'serve',
};

// ============================================================
// MAIN
// ============================================================
function main() {
  // Load Greek dictionary
  const greekDict = loadGreekDictionary();

  // Build Strong's -> English map
  const strongsMap = buildStrongsEnglishMap(greekDict);

  // Process all files
  processAllFiles(strongsMap);

  console.log('\nDone! All interlinear files updated with meaningEn.');
}

main();
