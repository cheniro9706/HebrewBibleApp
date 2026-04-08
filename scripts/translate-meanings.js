// 인터리니어 영어 뜻을 한국어로 번역
const fs = require('fs');
const path = require('path');

// 주요 영어→한국어 성경 단어 사전 (가장 빈번한 Strong's 단어들)
const EN_TO_KO = {
  // 기본 단어
  'father': '아버지', 'mother': '어머니', 'son': '아들', 'daughter': '딸',
  'brother': '형제', 'sister': '자매', 'man': '사람', 'woman': '여자',
  'child': '아이', 'king': '왕', 'lord': '주', 'God': '하나님',
  'god': '신', 'servant': '종', 'people': '백성', 'nation': '민족',
  'house': '집', 'land': '땅', 'earth': '땅', 'heaven': '하늘',
  'water': '물', 'fire': '불', 'day': '날', 'night': '밤',
  'morning': '아침', 'evening': '저녁', 'year': '해', 'month': '달',
  'name': '이름', 'word': '말씀', 'voice': '음성', 'hand': '손',
  'eye': '눈', 'face': '얼굴', 'heart': '마음', 'head': '머리',
  'blood': '피', 'soul': '영혼', 'spirit': '영', 'life': '생명',
  'death': '죽음', 'way': '길', 'city': '성', 'gate': '문',
  'mountain': '산', 'sea': '바다', 'river': '강', 'field': '밭',
  'tree': '나무', 'stone': '돌', 'bread': '떡', 'wine': '포도주',
  'gold': '금', 'silver': '은', 'iron': '철', 'sword': '칼',
  'war': '전쟁', 'peace': '평화', 'truth': '진리', 'righteousness': '의',
  'justice': '정의', 'mercy': '긍휼', 'grace': '은혜', 'love': '사랑',
  'glory': '영광', 'strength': '힘', 'power': '능력', 'wisdom': '지혜',
  'knowledge': '지식', 'fear': '두려움', 'sin': '죄', 'evil': '악',
  'good': '좋은', 'great': '큰', 'holy': '거룩한', 'clean': '깨끗한',
  'new': '새로운', 'old': '오래된', 'first': '첫째', 'last': '마지막',
  'light': '빛', 'darkness': '어둠', 'beginning': '시작',

  // 동사
  'to say': '말하다', 'to speak': '말하다', 'to come': '오다',
  'to go': '가다', 'to give': '주다', 'to take': '취하다',
  'to make': '만들다', 'to do': '하다', 'to see': '보다',
  'to hear': '듣다', 'to know': '알다', 'to eat': '먹다',
  'to drink': '마시다', 'to walk': '걷다', 'to stand': '서다',
  'to sit': '앉다', 'to rise': '일어나다', 'to fall': '넘어지다',
  'to live': '살다', 'to die': '죽다', 'to kill': '죽이다',
  'to send': '보내다', 'to call': '부르다', 'to turn': '돌이키다',
  'to keep': '지키다', 'to judge': '판단하다', 'to save': '구원하다',
  'to bless': '축복하다', 'to praise': '찬양하다', 'to pray': '기도하다',
  'to worship': '예배하다', 'to serve': '섬기다', 'to love': '사랑하다',
  'to fear': '두려워하다', 'to trust': '신뢰하다', 'to believe': '믿다',
  'to remember': '기억하다', 'to forget': '잊다', 'to write': '쓰다',
  'to read': '읽다', 'to build': '짓다', 'to destroy': '파괴하다',
  'to create': '창조하다', 'to set': '놓다', 'to put': '두다',
  'to bring': '가져오다', 'to carry': '운반하다', 'to fight': '싸우다',
  'to reign': '통치하다', 'to command': '명하다',

  // 전치사/접속사/조사
  'not': '아니', 'no': '아니', 'all': '모든', 'every': '모든',
  'upon': '위에', 'from': '~에서', 'with': '~와 함께', 'in': '~안에',
  'to': '~에게', 'for': '~을 위해', 'by': '~에 의해', 'and': '그리고',
  'or': '또는', 'but': '그러나', 'if': '만약', 'that': '그',
  'this': '이', 'which': '어느', 'who': '누구', 'what': '무엇',
  'the': '그', 'a': '하나의',

  // 추가 자주 쓰이는 단어
  'priest': '제사장', 'prophet': '선지자', 'angel': '천사',
  'altar': '제단', 'offering': '제물', 'sacrifice': '희생',
  'covenant': '언약', 'law': '율법', 'commandment': '계명',
  'testimony': '증거', 'promise': '약속', 'inheritance': '유산',
  'tribe': '지파', 'camp': '진', 'tent': '장막', 'temple': '성전',
  'ark': '궤', 'tabernacle': '성막', 'wilderness': '광야',
  'desert': '사막', 'garden': '동산', 'food': '음식', 'flesh': '육체',
  'bone': '뼈', 'body': '몸', 'foot': '발', 'mouth': '입',
  'tongue': '혀', 'ear': '귀', 'nose': '코', 'neck': '목',
  'arm': '팔', 'wing': '날개', 'horn': '뿔', 'cattle': '소',
  'sheep': '양', 'horse': '말', 'donkey': '나귀', 'bird': '새',
  'fish': '물고기', 'beast': '짐승', 'snake': '뱀',
  'rain': '비', 'wind': '바람', 'cloud': '구름', 'sun': '태양',
  'moon': '달', 'star': '별', 'seed': '씨', 'fruit': '열매',
  'flower': '꽃', 'grass': '풀', 'oil': '기름', 'honey': '꿀',
  'milk': '젖', 'salt': '소금', 'dust': '먼지', 'ashes': '재',
  'door': '문', 'wall': '벽', 'roof': '지붕', 'tower': '탑',
  'well': '우물', 'pit': '구덩이', 'grave': '무덤',
  'servant': '종', 'slave': '노예', 'master': '주인',
  'enemy': '원수', 'friend': '친구', 'neighbor': '이웃',
  'stranger': '나그네', 'widow': '과부', 'orphan': '고아',
  'youth': '청년', 'elder': '장로', 'judge': '재판관',
  'captain': '지휘관', 'prince': '왕자', 'queen': '왕비',
  'bride': '신부', 'husband': '남편', 'wife': '아내',
  'thousand': '천', 'hundred': '백', 'ten': '열', 'seven': '일곱',
  'three': '셋', 'two': '둘', 'one': '하나',
  'right': '오른', 'left': '왼', 'north': '북', 'south': '남',
  'east': '동', 'west': '서',
  'joy': '기쁨', 'sorrow': '슬픔', 'anger': '분노', 'wrath': '진노',
  'shame': '수치', 'honor': '존귀', 'blessing': '축복', 'curse': '저주',
  'salvation': '구원', 'redemption': '구속', 'forgiveness': '용서',
  'judgment': '심판', 'destruction': '멸망', 'deliverance': '구출',
  'prayer': '기도', 'song': '노래', 'praise': '찬양',
  'congregation': '회중', 'assembly': '총회', 'church': '교회',
  'battle': '전투', 'victory': '승리', 'shield': '방패',
  'bow': '활', 'arrow': '화살', 'spear': '창',
  'garment': '옷', 'robe': '겉옷', 'crown': '면류관',
  'treasure': '보물', 'vessel': '그릇', 'cup': '잔',
  'throne': '보좌', 'palace': '궁전', 'prison': '감옥',
  'sign': '표적', 'wonder': '기사', 'miracle': '기적',
  'dream': '꿈', 'vision': '환상', 'mystery': '비밀',

  // 그리스어 NT 빈출 단어
  'book': '책', 'birth': '출생', 'origin': '기원',
  'apostle': '사도', 'disciple': '제자', 'teacher': '선생',
  'baptism': '세례', 'cross': '십자가', 'resurrection': '부활',
  'kingdom': '나라', 'gospel': '복음', 'faith': '믿음',
  'hope': '소망', 'repentance': '회개', 'eternal': '영원한',
  'heaven': '하늘', 'hell': '지옥', 'paradise': '낙원',
  'parable': '비유', 'miracle': '기적', 'healing': '치유',
  'authority': '권세', 'glory': '영광', 'righteous': '의로운',
  'sinner': '죄인', 'tax collector': '세리', 'Pharisee': '바리새인',
  'synagogue': '회당', 'Sabbath': '안식일',
};

// 영어 뜻을 한국어로 변환
function translateMeaning(englishMeaning) {
  if (!englishMeaning || englishMeaning === '') return '';

  let meaning = englishMeaning.trim().toLowerCase();

  // 정확히 매치되는 경우
  if (EN_TO_KO[meaning]) return EN_TO_KO[meaning];
  if (EN_TO_KO[englishMeaning.trim()]) return EN_TO_KO[englishMeaning.trim()];

  // "to " 접두어 동사
  if (meaning.startsWith('to ') && EN_TO_KO[meaning]) return EN_TO_KO[meaning];

  // "a/an/the" 제거 후 매치
  const stripped = meaning.replace(/^(a |an |the )/, '');
  if (EN_TO_KO[stripped]) return EN_TO_KO[stripped];

  // 복합어에서 첫 단어 매치
  const firstWord = meaning.split(/[,;(\s]/)[0].trim();
  if (EN_TO_KO[firstWord]) return EN_TO_KO[firstWord];

  // 매치 안 되면 영어 그대로 반환
  return englishMeaning.trim();
}

// =========================================================
// 인터리니어 파일 업데이트
// =========================================================
console.log('=== 영어 뜻을 한국어로 변환 ===');

const interlinearDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(interlinearDir).filter(f => f.endsWith('.json'));

let totalTranslated = 0;
let totalKept = 0;

for (const file of files) {
  const filePath = path.join(interlinearDir, file);
  const bookData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let translated = 0;
  let kept = 0;

  for (const chapter of Object.values(bookData)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        if (word.meaning) {
          const ko = translateMeaning(word.meaning);
          if (ko !== word.meaning) {
            word.meaning = ko;
            translated++;
          } else {
            kept++;
          }
        }
      }
    }
  }

  fs.writeFileSync(filePath, JSON.stringify(bookData));
  console.log(`  ${file}: ${translated}개 번역, ${kept}개 영어 유지`);
  totalTranslated += translated;
  totalKept += kept;
}

console.log(`\n총 ${totalTranslated}개 한국어 변환, ${totalKept}개 영어 유지`);
console.log('Done!');
