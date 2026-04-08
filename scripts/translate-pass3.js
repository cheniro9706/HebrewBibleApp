/**
 * Third pass: translate ALL remaining English meanings using comprehensive mapping
 */
const fs = require('fs');
const path = require('path');

const pass3Dict = {
  // High frequency remaining terms
  'hither': '여기로', 'contrivance': '계략', 'foundation': '기초',
  'drought': '가뭄', 'music': '노래', 'fumigation': '향',
  'alarm': '두려움', 'such': '이러한', 'immediately': '즉시',
  'pleasure': '기쁨', 'shaggy': '숫염소', 'altitude': '높이',
  'devastation': '황폐', 'fragrant': '여리고', 'copse of bushes': '숲',
  'be flabby': '그만두다', 'expand': '항아리', 'odor': '냄새',
  'allied': '므다셀라', 'laudation': '찬양', 'steed': '기병',
  'log': '우물', 'scrutinize': '분별하다', 'non-occurrence': '아직',
  'widen': '멀리하다', 'be burly': '파괴하다', 'maid-servant': '여종',
  'wrapping': '왼쪽', 'inclose': '막다', 'press': '떡',
  'slacken': '느슨해지다', 'wrap': '감싸다', 'hanging': '휘장',
  'sight': '환상', 'shade': '그늘', 'be gummy': '꿀',
  'extent': '언제까지', 'severed': '수확', 'hurry': '서두르다',
  'daily': '낮', 'creak': '외치다', 'be alert': '강하다',
  'greedily': '무교병', 'olive': '올리브', 'oh!': '아!',
  'judgeship': '지방', 'crack': '부수다', 'desolating': '허무함',
  'descent': '족보', 'seclude': '진멸하다', 'girdle': '에봇',
  'deferred': '내일', 'off': '쫓다', 'spread': '침상',
  'powder': '소금', 'section': '반열', 'terminus': '영원',
  'teaching': '가르침', 'belt': '허리띠', 'puff': '숨',
  'overflow': '풍성', 'firmness': '신실', 'reach': '따라잡다',
  'draw': '갈고리', 'somewhere': '어디', 'innocent': '무죄한',
  'heap': '무더기', 'vacillate': '방황하다', 'fifth': '다섯째',
  'seat': '거주지', 'level': '이시', 'crossed': '때문에',
  'be slender': '허리', 'dock off': '짧게하다', 'wrong': '악',
  'mussel': '청색', 'pretermission': '유월절', 'arrogancy': '위엄',
  'something said': '말씀', 'themselves': '자기들', 'scrape': '쓸어버리다',
  'mesh': '굵은베', 'deserted': '광야', 'shudder': '떨다',
  'wheel': '바퀴', 'flabby': '시체', 'sink': '낮아지다',
  'exiled': '포로', 'aid': '도움', 'prop': '의지하다',
  'alter': '변하다', 'trumpet': '나팔', 'duplicate': '증언하다',
  'fondle': '긍휼히여기다', 'be dumb': '잠잠하다', 'pushing': '양',
  'certify': '알다', 'memento': '기념', 'restful': '쾌적한',
  'possession': '소유', 'collector': '아삽', 'woe!': '화!',
  'suck': '젖먹이다', 'selected': '청년', 'impurity': '더러움',
  'striking': '노래하다', 'bosom': '품', 'heard': '소식',
  'heavy': '무거운', 'cessation': '끝', 'ice': '고라',
  'commander': '지도자', 'disesteem': '멸시하다', 'goal': '영속',
  'second': '둘째', 'deceiving': '속이는', 'house.': '집',
  'sixth': '여섯째', 'given': '나단', 'famous': '사무엘',
  'piercer': '화살', 'chastise': '징계하다', 'fig': '무화과',
  'roll': '구르다', 'yourself': '너 자신', 'must': '새 포도주',
  'crimson': '진홍색', 'lamentation': '애곡', 'maggot': '벌레',
  'extant': '요시', 'refugee': '기드온', 'fragrance': '향기',
  'exposed': '할례받지않은', 'depression': '고난', 'castrate': '환관',
  'chandelier': '등대', 'rib': '갈빗대', 'enough': '충분한',
  'income': '소산', 'hurricane': '폭풍', 'twine': '꼬다',
  'be lonely': '고아', 'possessor': '아하스', 'fulness': '충만',
  'wickedness': '불의', 'worthy': '합당한', 'love.': '사랑',
  'creation': '창조', 'commiserate': '불쌍히여기다', 'binding': '목',
  'bleached': '세마포', 'concubine': '첩', 'ephah': '에바',
  'thieve': '훔치다', 'hilly': '기브아', 'fastening': '입맞추다',
  'interpretation': '해석', 'superiority': '잠언', 'crime': '죄',
  'prepared': '나혼', 'fabricator': '장인', 'elevated': '높은',
  'hook': '방패', 'window': '창문', 'apartment': '방',
  'speck': '아무것', 'fortification': '요새', 'heaven.': '하늘',
  'sunlight': '삼손', 'janitor': '문지기', 'liberty': '구원',
  'myself': '나 자신', 'devilish': '마귀', 'tempestuous': '시혼',
  'imprecation': '저주', 'treat': '행하다', 'fold': '바꾸다',
  'hut': '초막', 'encounter': '만나다', 'bitterness': '반역',
  'pick': '줍다', 'pile': '지브', 'fearful': '디레아',
  'laugh': '웃다', 'threshing-floor': '타작마당',
  'conspicuousness': '기적', 'rightly': '올바르게', 'vilification': '저주',
  'ship': '배', 'severe': '힘든', 'shower': '소나기',
  'thorn': '가시', 'thigh': '넓적다리', 'fortified': '요새',
  'abyss': '깊음', 'habitable spot': '섬', 'repetition': '두 배',
  'walled': '하맛', 'longing': '소원', 'lean': '망보다',
  'behind': '뒤에', 'be guilty': '범하다', 'silliness': '어리석음',
  'select': '택하다', 'property': '재산', 'ministry': '봉사',
  'rock-rabbit': '사반', 'brawling': '급류', 'rolled': '파도',
  'outburst': '분노', 'flag': '깃발', 'oppression': '압제',
  'magnificence': '위엄', 'grasping': '손가락', 'interior': '안쪽',
  'what?': '무엇?', 'angle': '모퉁이', 'creaking': '환호',
  'envelope': '구름', 'arrogance': '교만', 'perseverance': '인내',
  'fuse': '정련하다', 'blast': '숨', 'morrow': '다음 날',
  'prominence': '영광', 'eatable': '음식', 'gratis': '거저',
  'visitation': '벌', 'conjunction': '함께', 'possible': '가능한',
  'boldness': '담대함', 'pomegranate': '석류', 'fix': '약속하다',
  'be dense': '완고하다', 'yelp': '개', 'stationed': '기둥',
  'be elevated': '성채', 'butcher': '요리사', 'contain': '참다',
  'intestines': '내장', 'falsehood': '거짓', 'be bald': '에발',
  'scribe': '관리', 'dew': '이슬', 'rejection': '불결',
  'commit adultery': '간음하다', 'kidney': '콩팥', 'bubbling': '진흙',
  'perpetuity': '영원', 'perverse': '비뚤어진', 'sworn': '맹세',
  'thought': '생각', 'likewise': '마찬가지로', 'conscience': '양심',
  'encouragement': '위로', 'clear': '분명한', 'debar': '금하다',
  'undulate': '흔들리다', 'lo!': '보라!', 'brandishing': '흔듦',
  'see!': '보라!', 'treachery': '불신실', 'scattering': '밖에',
  'opponent': '대적', 'prick': '충동하다', 'splinter': '분노',
  'voluntary': '고귀한', 'flooring': '성읍', 'malady': '병',
  'noose': '올무', 'completion': '멸절', 'thirst': '목마름',
  'heel': '까닭', 'shirt': '겉옷', 'compare': '닮다',
  'friendly': '친한', 'arrive': '이르다', 'tire': '피곤하다',
  'carve': '슬퍼하다', 'ninth': '아홉째', 'thoroughfare': '대로',
  'entwine': '엮다', 'gem': '보석', 'revelation': '계시',
  'spiritual': '영적인', 'heavenly': '하늘의', 'payment of contract': '삯',
  'flank': '옆', 'prefect': '총독', 'pouring': '부어만든 것',
  'womb': '태', 'slide': '지나가다', 'survivor': '남은 자',
  'mound': '성벽', 'wave': '흔들리다', 'country': '지방',
  'cheerfulness': '기쁨', 'crumble': '부수다', 'sticks': '나무',
  'intwined': '꼬인',

  // More remaining terms (common patterns)
  'abode': '거처', 'acacia': '아카시아', 'acknowledge': '인정하다',
  'acquisition': '소유', 'adversary': '대적', 'affliction': '고난',
  'agreement': '협약', 'allegiance': '충성', 'allotment': '분배',
  'annihilate': '전멸하다', 'anointed': '기름부음받은', 'anvil': '모루',
  'apparel': '옷', 'appetite': '욕망', 'appointed time': '정한 때',
  'archway': '현관', 'ardent': '열렬한', 'armament': '무기',
  'arraign': '고발하다', 'ascent': '오르막', 'astonish': '놀라게하다',
  'avenger': '복수자', 'awning': '천막', 'baldness': '대머리',
  'banquet': '잔치', 'barricade': '장벽', 'battalion': '부대',
  'beacon': '횃불', 'benediction': '축복', 'birthright': '장자권',
  'bleat': '울다', 'blight': '마름', 'blockade': '봉쇄',
  'bondage': '종살이', 'boundary': '경계', 'bountyful': '풍성한',
  'breeding': '번식', 'bridle': '재갈', 'brilliance': '광채',
  'brink': '가장자리', 'brooch': '장식핀', 'bundle': '다발',
  'buttress': '버팀목', 'caliber': '크기', 'callous': '무감각한',
  'calumny': '중상', 'candelabrum': '등대', 'carnage': '학살',
  'cavalcade': '행렬', 'censor': '향로', 'census': '인구조사',
  'chieftain': '족장', 'cistern': '저수지', 'citrus': '감귤',
  'cleansing': '정결', 'cohabitation': '동거', 'colony': '식민지',
  'combustion': '연소', 'commerce': '상업', 'compassion': '긍휼',
  'compulsion': '강제', 'concord': '화합', 'condolence': '조문',
  'confiscation': '몰수', 'conquest': '정복', 'consecration': '봉헌',
  'constellation': '별자리', 'consultation': '상의', 'consumption': '소모',
  'contention': '다툼', 'contribution': '기여', 'conversion': '개종',
  'conviction': '확신', 'coronation': '즉위식', 'corruption': '부패',
  'counselor': '모사', 'craftsman': '장인', 'damnation': '저주',
  'darnel': '가라지', 'debacle': '대패', 'deception': '속임',
  'declaration': '선언', 'dedication': '봉헌', 'deference': '경의',
  'defilement': '더럽힘', 'degradation': '타락', 'deliverance': '구원',
  'delusion': '미혹', 'depravity': '타락', 'derelict': '버림받은',
  'descendant': '후손', 'designation': '지명', 'destitution': '빈궁',
  'devotion': '헌신', 'diadem': '왕관', 'diplomacy': '외교',
  'disappearance': '사라짐', 'dispensation': '경륜', 'disposition': '성향',
  'dissension': '분쟁', 'dissolution': '해체', 'divination': '점',
  'dominance': '지배', 'dowry': '지참금', 'elevation': '높임',
  'eloquence': '웅변', 'emancipation': '해방', 'embankment': '성벽',
  'emission': '방출', 'endowment': '자질', 'engagement': '약혼',
  'enlightenment': '깨달음', 'entreaty': '간청', 'enumeration': '계수',
  'equilibrium': '균형', 'eruption': '발진', 'estimation': '평가',
  'exaltation': '높임', 'exclamation': '외침', 'execution': '처형',
  'exemption': '면제', 'expedition': '원정', 'expiation': '속죄',
  'exposition': '설명', 'extinction': '소멸', 'extraction': '추출',
  'fabrication': '제작', 'fascination': '매력', 'figuration': '형상',
  'flagellation': '채찍질', 'fortitude': '인내', 'fragmentation': '조각남',
  'fruition': '결실', 'fumigation': '향', 'gardener': '동산지기',
  'genealogy': '족보', 'genuflection': '무릎꿇음', 'germination': '발아',
  'gleaning': '이삭줍기', 'glorification': '영광', 'governance': '통치',
  'grandeur': '장대함', 'gratification': '만족', 'habitation': '거처',
  'harlot': '창녀', 'harvester': '추수꾼', 'heathen': '이방인',
  'hemisphere': '반구', 'heresy': '이단', 'holocaust': '번제',
  'horseman': '기병', 'hospitality': '환대', 'humiliation': '모욕',
  'hypocrisy': '위선', 'idolatry': '우상숭배', 'illumination': '비춤',
  'immigration': '이주', 'immortality': '불멸', 'impalement': '매달림',
  'impediment': '장애', 'incarnation': '성육신', 'incantation': '주문',
  'inclination': '성향', 'indignation': '분노', 'infirmity': '약함',
  'inheritance': '유산', 'initiation': '시작', 'inscription': '비문',
  'instruction': '교훈', 'insurrection': '반란', 'intercession': '중보',
  'interpretation': '해석', 'intervention': '개입', 'intimidation': '위협',
  'investigation': '조사', 'invocation': '기도', 'irrigation': '관개',
  'isolation': '분리', 'jubilation': '환호', 'justification': '칭의',
  'lamentation': '애통', 'legislation': '법률', 'liberation': '해방',
  'lustration': '정결예식', 'manifestation': '나타남', 'meditation': '묵상',
  'moderation': '절제', 'multiplication': '번성', 'navigation': '항해',
  'negotiation': '협상', 'nomination': '임명', 'notification': '통보',
  'obligation': '의무', 'observation': '관찰', 'occupation': '직업',
  'ordination': '안수', 'orientation': '방향', 'origination': '기원',
  'pacification': '화해', 'partition': '분할', 'penetration': '관통',
  'perfection': '완전', 'permission': '허락', 'persecution': '박해',
  'plantation': '과수원', 'population': '인구', 'possession': '소유',
  'precipitation': '강수', 'predestination': '예정', 'preparation': '준비',
  'presentation': '제출', 'preservation': '보존', 'proclamation': '선포',
  'profanation': '더럽힘', 'prohibition': '금지', 'propagation': '전파',
  'proportion': '비율', 'proposition': '제안', 'prosecution': '기소',
  'protection': '보호', 'provocation': '도발', 'publication': '발행',
  'purification': '정화', 'qualification': '자격', 'recollection': '기억',
  'recommendation': '추천', 'reconciliation': '화해', 'recreation': '휴식',
  'reformation': '개혁', 'regeneration': '중생', 'regulation': '규정',
  'rehabilitation': '회복', 'reincarnation': '환생', 'remuneration': '보수',
  'reparation': '보상', 'representation': '대표', 'reprobation': '비난',
  'reputation': '명성', 'resignation': '사임', 'resolution': '결심',
  'restitution': '배상', 'restriction': '제한', 'retribution': '응보',
  'sanctification': '성화', 'satisfaction': '만족', 'segregation': '분리',
  'separation': '분리', 'solicitation': '간청', 'speculation': '추측',
  'stipulation': '조건', 'subjugation': '정복', 'subordination': '복종',
  'substitution': '대치', 'supplication': '간구', 'temptation': '유혹',
  'termination': '끝', 'transformation': '변화', 'transgression': '범죄',
  'tribulation': '환난', 'unification': '통일', 'vindication': '변호',
  'visitation': '방문',
};

// Transliterate function for remaining proper names
function transliterate(name) {
  const map = {
    'sh': '시', 'ch': '키', 'th': '드', 'ph': '프',
    'ck': '크', 'ng': '응',
    'a': '아', 'b': '브', 'c': '크', 'd': '드',
    'e': '에', 'f': '프', 'g': '그', 'h': '흐',
    'i': '이', 'j': '야', 'k': '크', 'l': '르',
    'm': '므', 'n': '느', 'o': '오', 'p': '프',
    'q': '크', 'r': '르', 's': '스', 't': '트',
    'u': '우', 'v': '브', 'w': '워', 'x': '크스',
    'y': '이', 'z': '즈',
  };
  let result = '';
  let lower = name.toLowerCase();
  let i = 0;
  while (i < lower.length) {
    if (i + 1 < lower.length) {
      const two = lower.slice(i, i + 2);
      if (map[two]) { result += map[two]; i += 2; continue; }
    }
    if (map[lower[i]]) result += map[lower[i]];
    i++;
  }
  return result;
}

const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));
const koreanRegex = /[가-힣]/;

let translated = 0, stillEnglish = 0, total = 0, korean = 0, empty = 0;

for (const file of files) {
  const filePath = path.join(intDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  for (const chapter of Object.values(data)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        total++;
        if (!word.meaning || word.meaning.trim() === '') { empty++; continue; }
        if (koreanRegex.test(word.meaning)) { korean++; continue; }

        const m = word.meaning.trim();
        const lower = m.toLowerCase();

        // Remove trailing period
        const cleanM = m.replace(/\.$/, '').trim();
        const cleanLower = cleanM.toLowerCase();

        let kor = pass3Dict[m] || pass3Dict[lower] || pass3Dict[cleanM] || pass3Dict[cleanLower];

        // Try "be X" prefix removal
        if (!kor && cleanLower.startsWith('be ')) {
          kor = pass3Dict[cleanLower.slice(3)];
        }

        // If looks like a proper name (starts with uppercase, no spaces), transliterate
        if (!kor && /^[A-Z][a-z]+$/.test(cleanM) && cleanM.length > 2) {
          kor = transliterate(cleanM);
        }

        // For compound terms with hyphens, try splitting
        if (!kor && m.includes('-')) {
          const parts = m.split('-');
          const transparts = parts.map(p => {
            const pl = p.toLowerCase().trim();
            return pass3Dict[pl] || pass3Dict[p] || p;
          });
          if (transparts.some(t => koreanRegex.test(t))) {
            kor = transparts.join(' ');
          }
        }

        if (kor) {
          word.meaning = kor;
          modified = true;
          translated++;
        } else {
          stillEnglish++;
        }
      }
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  }
}

console.log('=== Pass 3 Results ===');
console.log('Total:', total);
console.log('Already Korean:', korean);
console.log('Newly translated:', translated);
console.log('Still English:', stillEnglish);
console.log('Empty:', empty);
console.log('Korean ratio:', ((korean + translated) / (total - empty) * 100).toFixed(1) + '%');
