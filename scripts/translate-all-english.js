/**
 * Comprehensive English → Korean translation for ALL Strong's meanings
 * Covers: proper nouns (transliteration), common biblical verbs/nouns/adjectives
 */

const fs = require('fs');
const path = require('path');

// ============================================================
// 1. COMPREHENSIVE ENGLISH-KOREAN DICTIONARY
// ============================================================

// Common English words → Korean translations (biblical context)
const wordDict = {
  // ---- VERBS ----
  'go': '가다', 'come': '오다', 'walk': '걷다', 'run': '달리다',
  'stand': '서다', 'sit': '앉다', 'rise': '일어나다', 'fall': '넘어지다',
  'see': '보다', 'look': '보다', 'hear': '듣다', 'listen': '듣다',
  'speak': '말하다', 'say': '말하다', 'tell': '말하다', 'call': '부르다',
  'cry': '울다', 'weep': '울다', 'shout': '외치다', 'sing': '노래하다',
  'eat': '먹다', 'drink': '마시다', 'give': '주다', 'take': '가지다',
  'send': '보내다', 'bring': '가져오다', 'carry': '운반하다', 'put': '놓다',
  'set': '두다', 'place': '놓다', 'lay': '눕히다', 'cast': '던지다',
  'throw': '던지다', 'lift': '들다', 'raise': '올리다', 'bear': '낳다',
  'kill': '죽이다', 'die': '죽다', 'live': '살다', 'save': '구원하다',
  'deliver': '건져내다', 'redeem': '구속하다', 'heal': '치유하다',
  'know': '알다', 'learn': '배우다', 'teach': '가르치다', 'think': '생각하다',
  'believe': '믿다', 'trust': '신뢰하다', 'hope': '소망하다', 'love': '사랑하다',
  'hate': '미워하다', 'fear': '두려워하다', 'rejoice': '기뻐하다',
  'praise': '찬양하다', 'worship': '예배하다', 'pray': '기도하다',
  'bless': '축복하다', 'curse': '저주하다', 'judge': '심판하다',
  'rule': '다스리다', 'reign': '통치하다', 'serve': '섬기다',
  'fight': '싸우다', 'war': '전쟁하다', 'conquer': '정복하다',
  'destroy': '멸하다', 'break': '깨뜨리다', 'build': '세우다',
  'create': '창조하다', 'make': '만들다', 'do': '행하다', 'work': '일하다',
  'keep': '지키다', 'guard': '지키다', 'watch': '지켜보다', 'wait': '기다리다',
  'seek': '찾다', 'find': '발견하다', 'search': '탐색하다',
  'open': '열다', 'close': '닫다', 'shut': '닫다', 'cover': '덮다',
  'hide': '숨기다', 'reveal': '드러내다', 'show': '보여주다',
  'turn': '돌이키다', 'return': '돌아오다', 'repent': '회개하다',
  'forgive': '용서하다', 'remember': '기억하다', 'forget': '잊다',
  'burn': '태우다', 'kindle': '불붙이다', 'shine': '빛나다',
  'wash': '씻다', 'cleanse': '정결하다', 'purify': '정화하다',
  'fill': '채우다', 'pour': '붓다', 'empty': '비우다',
  'cut': '자르다', 'divide': '나누다', 'separate': '분리하다',
  'join': '연합하다', 'bind': '묶다', 'loose': '풀다', 'free': '자유롭게하다',
  'gather': '모으다', 'scatter': '흩뜨리다', 'collect': '수집하다',
  'plant': '심다', 'sow': '뿌리다', 'reap': '거두다', 'harvest': '수확하다',
  'write': '쓰다', 'read': '읽다', 'count': '세다', 'number': '수',
  'measure': '측량하다', 'weigh': '달다', 'stretch': '뻗다',
  'clothe': '입히다', 'wear': '입다', 'anoint': '기름붓다',
  'sacrifice': '제사드리다', 'offer': '바치다', 'swear': '맹세하다',
  'vow': '서원하다', 'promise': '약속하다', 'command': '명령하다',
  'obey': '순종하다', 'rebel': '반역하다', 'sin': '죄짓다',
  'transgress': '범하다', 'trespass': '범죄하다',
  'dwell': '거하다', 'abide': '거하다', 'remain': '머무르다',
  'depart': '떠나다', 'leave': '떠나다', 'flee': '도망가다',
  'pursue': '추격하다', 'follow': '따르다', 'lead': '인도하다',
  'guide': '안내하다', 'drive': '몰다', 'ride': '타다',
  'fly': '날다', 'swim': '수영하다', 'cross': '건너다', 'pass': '지나가다',
  'enter': '들어가다', 'exit': '나가다',
  'marry': '결혼하다', 'beget': '낳다', 'conceive': '잉태하다',
  'inherit': '상속하다', 'possess': '소유하다', 'buy': '사다', 'sell': '팔다',
  'steal': '훔치다', 'rob': '강탈하다',
  'smite': '치다', 'strike': '치다', 'wound': '상처입히다',
  'pierce': '찌르다', 'crush': '부수다',
  'choose': '택하다', 'appoint': '임명하다', 'ordain': '정하다',
  'consecrate': '봉헌하다', 'sanctify': '거룩히하다',
  'confess': '고백하다', 'declare': '선포하다', 'proclaim': '선포하다',
  'announce': '알리다', 'preach': '전파하다', 'testify': '증거하다',
  'witness': '증인', 'prophesy': '예언하다',
  'sleep': '잠자다', 'awake': '깨다', 'dream': '꿈꾸다',
  'fast': '금식하다', 'feast': '잔치하다',
  'multiply': '번성하다', 'increase': '늘리다', 'decrease': '줄이다',
  'add': '더하다', 'subtract': '빼다',
  'begin': '시작하다', 'finish': '마치다', 'end': '끝내다', 'complete': '완성하다',
  'establish': '세우다', 'confirm': '확인하다', 'prepare': '예비하다',
  'supply': '공급하다', 'provide': '제공하다', 'sustain': '지탱하다',
  'nourish': '양육하다', 'feed': '먹이다',
  'suffer': '고난받다', 'endure': '인내하다', 'persevere': '인내하다',
  'overcome': '이기다', 'prevail': '이기다', 'triumph': '승리하다',
  'resist': '저항하다', 'oppose': '반대하다', 'contend': '다투다',
  'strive': '힘쓰다', 'labor': '수고하다', 'toil': '수고하다',
  'rest': '쉬다', 'cease': '그치다', 'stop': '멈추다', 'pause': '쉬다',
  'prosper': '형통하다', 'succeed': '성공하다', 'flourish': '번영하다',
  'perish': '멸망하다', 'vanish': '사라지다', 'fade': '시들다', 'wither': '시들다',
  'grow': '자라다', 'sprout': '싹트다', 'bloom': '피다', 'blossom': '개화하다',
  'desire': '원하다', 'want': '원하다', 'need': '필요하다', 'lack': '부족하다',
  'satisfy': '만족시키다', 'please': '기쁘게하다', 'delight': '기뻐하다',
  'comfort': '위로하다', 'console': '위로하다', 'encourage': '격려하다',
  'warn': '경고하다', 'threaten': '위협하다', 'rebuke': '책망하다',
  'correct': '교정하다', 'discipline': '징계하다', 'punish': '벌하다',
  'reward': '보상하다', 'repay': '갚다', 'avenge': '복수하다',
  'spare': '아끼다', 'pity': '불쌍히여기다', 'mercy': '긍휼',
  'test': '시험하다', 'try': '시도하다', 'prove': '증명하다', 'examine': '살피다',
  'tempt': '시험하다', 'trap': '올무놓다', 'snare': '올무',
  'answer': '대답하다', 'ask': '묻다', 'question': '질문하다', 'inquire': '묻다',
  'deny': '부인하다', 'reject': '거절하다', 'refuse': '거부하다',
  'accept': '받아들이다', 'receive': '받다', 'welcome': '환영하다',
  'allow': '허락하다', 'permit': '허가하다', 'forbid': '금하다',
  'change': '변하다', 'transform': '변화시키다', 'renew': '새롭게하다',
  'restore': '회복하다', 'repair': '수리하다', 'mend': '고치다',
  'pollute': '더럽히다', 'defile': '더럽히다', 'corrupt': '타락시키다',
  'profane': '더럽히다',
  'approach': '가까이가다', 'draw near': '가까이가다', 'touch': '만지다',
  'hold': '잡다', 'seize': '붙잡다', 'grasp': '움켜잡다', 'cling': '붙다',
  'release': '놓아주다', 'let go': '놓다',
  'bow': '절하다', 'kneel': '무릎꿇다', 'prostrate': '엎드리다',
  'assemble': '모이다', 'convene': '소집하다',
  'inherit': '상속하다', 'allot': '분배하다', 'distribute': '분배하다',
  'share': '나누다',
  'announce': '알리다', 'report': '보고하다', 'inform': '알리다',
  'whisper': '속삭이다', 'murmur': '불평하다', 'grumble': '투덜거리다',
  'complain': '불평하다',
  'mock': '조롱하다', 'scorn': '멸시하다', 'despise': '경멸하다',
  'honor': '존경하다', 'respect': '존중하다', 'revere': '경외하다',
  'glorify': '영화롭게하다', 'exalt': '높이다', 'magnify': '크게하다',
  'humble': '겸손하게하다', 'lower': '낮추다', 'humiliate': '모욕하다',
  'help': '돕다', 'assist': '도와주다', 'support': '지지하다',
  'rescue': '구하다', 'protect': '보호하다', 'defend': '방어하다',
  'shelter': '피난처', 'shield': '방패',
  'roar': '포효하다', 'thunder': '천둥치다',
  'tremble': '떨다', 'shake': '흔들다', 'quake': '진동하다',
  'stumble': '비틀거리다', 'slip': '미끄러지다',
  'ascend': '올라가다', 'descend': '내려오다', 'climb': '오르다',
  'soar': '높이날다',
  'surround': '둘러싸다', 'enclose': '에워싸다', 'encompass': '포위하다',
  'devour': '삼키다', 'swallow': '삼키다', 'consume': '소모하다',
  'exchange': '교환하다', 'trade': '교역하다',
  'deceive': '속이다', 'betray': '배반하다', 'lie': '거짓말하다',
  'conspire': '음모하다', 'plot': '모의하다',
  'repent': '회개하다', 'atone': '속죄하다', 'reconcile': '화해하다',
  'intercede': '중재하다', 'mediate': '중재하다',
  'baptize': '세례주다', 'immerse': '담그다', 'dip': '적시다',
  'sprinkle': '뿌리다',
  'tear': '찢다', 'rend': '찢다', 'rip': '찢다',
  'melt': '녹다', 'dissolve': '녹이다',
  'mix': '섞다', 'blend': '혼합하다', 'mingle': '섞다',
  'hang': '매달다', 'suspend': '매달다',
  'dig': '파다', 'bury': '묻다',
  'grind': '갈다', 'thresh': '타작하다',
  'spin': '실잣다', 'weave': '짜다', 'sew': '꿰매다',
  'bind': '묶다', 'tie': '묶다', 'fasten': '고정하다',
  'loosen': '풀다', 'untie': '풀다', 'unfasten': '풀다',
  'knock': '두드리다', 'beat': '치다', 'pound': '두드리다',
  'sharpen': '날카롭게하다', 'polish': '다듬다',
  'mark': '표시하다', 'sign': '표시', 'seal': '봉인하다',
  'reckon': '계산하다', 'calculate': '계산하다', 'estimate': '어림하다',
  'oppress': '압제하다', 'afflict': '고통주다', 'persecute': '핍박하다',
  'enslave': '노예삼다', 'captive': '포로',
  'ransom': '대속하다',
  'fast': '금식하다', 'abstain': '절제하다',
  'dedicate': '봉헌하다', 'devote': '헌신하다',
  'instruct': '교훈하다', 'admonish': '권면하다', 'exhort': '권고하다',
  'encourage': '격려하다', 'strengthen': '강하게하다',
  'weaken': '약하게하다', 'faint': '기절하다',
  'enlighten': '비추다', 'illuminate': '밝히다',
  'darken': '어둡게하다', 'obscure': '가리다',
  'roast': '굽다', 'bake': '굽다', 'cook': '요리하다', 'boil': '끓이다',
  'smell': '냄새맡다', 'taste': '맛보다', 'feel': '느끼다',
  'miss': '빗나가다', 'err': '그릇되다', 'stray': '방황하다', 'wander': '방랑하다',

  // ---- NOUNS ----
  'god': '하나님', 'lord': '주', 'king': '왕', 'queen': '왕비',
  'prince': '왕자', 'princess': '공주', 'ruler': '통치자',
  'priest': '제사장', 'prophet': '선지자', 'judge': '재판관',
  'angel': '천사', 'spirit': '영', 'soul': '영혼', 'ghost': '유령',
  'demon': '귀신', 'devil': '마귀', 'satan': '사탄',
  'heaven': '하늘', 'earth': '땅', 'world': '세상', 'land': '땅',
  'sea': '바다', 'ocean': '바다', 'water': '물', 'river': '강',
  'stream': '시내', 'brook': '시내', 'lake': '호수', 'pool': '못',
  'fountain': '샘', 'spring': '샘', 'well': '우물', 'flood': '홍수',
  'mountain': '산', 'hill': '언덕', 'valley': '골짜기', 'plain': '평원',
  'desert': '사막', 'wilderness': '광야', 'field': '들',
  'forest': '숲', 'garden': '동산', 'vineyard': '포도원',
  'tree': '나무', 'vine': '포도나무', 'branch': '가지', 'leaf': '잎',
  'root': '뿌리', 'seed': '씨앗', 'fruit': '열매', 'flower': '꽃',
  'grass': '풀', 'grain': '곡식', 'wheat': '밀', 'barley': '보리',
  'sun': '해', 'moon': '달', 'star': '별', 'light': '빛',
  'darkness': '어둠', 'shadow': '그림자', 'cloud': '구름',
  'rain': '비', 'snow': '눈', 'hail': '우박', 'wind': '바람',
  'storm': '폭풍', 'thunder': '천둥', 'lightning': '번개',
  'fire': '불', 'flame': '불꽃', 'smoke': '연기', 'ash': '재',
  'dust': '티끌', 'sand': '모래', 'stone': '돌', 'rock': '반석',
  'iron': '철', 'gold': '금', 'silver': '은', 'bronze': '놋',
  'brass': '놋', 'copper': '구리', 'tin': '주석', 'lead': '납',
  'wood': '나무', 'timber': '목재',
  'man': '사람', 'woman': '여자', 'child': '아이', 'boy': '소년',
  'girl': '소녀', 'son': '아들', 'daughter': '딸',
  'father': '아버지', 'mother': '어머니', 'brother': '형제', 'sister': '자매',
  'husband': '남편', 'wife': '아내', 'family': '가족', 'tribe': '지파',
  'nation': '민족', 'people': '백성', 'gentile': '이방인',
  'stranger': '나그네', 'foreigner': '외국인', 'alien': '이방인',
  'neighbor': '이웃', 'friend': '친구', 'enemy': '원수', 'foe': '적',
  'servant': '종', 'slave': '노예', 'master': '주인', 'lord': '주',
  'elder': '장로', 'chief': '족장', 'captain': '대장',
  'soldier': '군사', 'warrior': '용사', 'army': '군대', 'host': '군대',
  'sword': '칼', 'spear': '창', 'shield': '방패', 'bow': '활',
  'arrow': '화살', 'sling': '물매', 'armor': '갑옷', 'helmet': '투구',
  'chariot': '병거', 'horse': '말', 'donkey': '나귀', 'camel': '낙타',
  'ox': '소', 'bull': '황소', 'cow': '암소', 'calf': '송아지',
  'sheep': '양', 'lamb': '어린양', 'goat': '염소', 'ram': '수양',
  'dog': '개', 'lion': '사자', 'bear': '곰', 'wolf': '이리',
  'eagle': '독수리', 'dove': '비둘기', 'raven': '까마귀', 'sparrow': '참새',
  'serpent': '뱀', 'snake': '뱀', 'dragon': '용', 'fish': '물고기',
  'whale': '고래', 'locust': '메뚜기', 'bee': '벌', 'ant': '개미',
  'house': '집', 'home': '집', 'tent': '장막', 'tabernacle': '성막',
  'temple': '성전', 'palace': '궁전', 'city': '성', 'town': '마을',
  'village': '마을', 'gate': '문', 'door': '문', 'wall': '성벽',
  'tower': '탑', 'fortress': '요새', 'stronghold': '요새',
  'altar': '제단', 'ark': '궤', 'throne': '보좌',
  'table': '상', 'lamp': '등', 'lampstand': '등대',
  'bread': '떡', 'wine': '포도주', 'oil': '기름', 'honey': '꿀',
  'milk': '우유', 'salt': '소금', 'vinegar': '식초',
  'meat': '고기', 'flesh': '육체', 'blood': '피', 'bone': '뼈',
  'head': '머리', 'face': '얼굴', 'eye': '눈', 'ear': '귀',
  'mouth': '입', 'tongue': '혀', 'lip': '입술', 'tooth': '이',
  'nose': '코', 'hand': '손', 'finger': '손가락', 'arm': '팔',
  'foot': '발', 'leg': '다리', 'heart': '마음', 'belly': '배',
  'back': '등', 'neck': '목', 'shoulder': '어깨', 'knee': '무릎',
  'hair': '머리카락', 'skin': '피부', 'body': '몸',
  'life': '생명', 'death': '죽음', 'birth': '출생',
  'name': '이름', 'word': '말씀', 'voice': '음성', 'sound': '소리',
  'song': '노래', 'psalm': '시편', 'hymn': '찬송',
  'prayer': '기도', 'blessing': '축복', 'curse': '저주',
  'covenant': '언약', 'promise': '약속', 'oath': '맹세', 'vow': '서원',
  'law': '율법', 'commandment': '계명', 'statute': '율례',
  'decree': '법령', 'ordinance': '규례', 'testimony': '증거',
  'judgment': '심판', 'justice': '공의', 'righteousness': '의',
  'truth': '진리', 'faithfulness': '신실함', 'mercy': '긍휼',
  'grace': '은혜', 'love': '사랑', 'kindness': '인자',
  'compassion': '긍휼', 'peace': '평화', 'joy': '기쁨',
  'gladness': '즐거움', 'happiness': '행복', 'sorrow': '슬픔',
  'grief': '비탄', 'mourning': '애곡', 'weeping': '통곡',
  'anger': '분노', 'wrath': '진노', 'fury': '격노',
  'fear': '두려움', 'terror': '공포', 'dread': '공포',
  'hope': '소망', 'faith': '믿음', 'patience': '인내',
  'wisdom': '지혜', 'knowledge': '지식', 'understanding': '명철',
  'folly': '어리석음', 'foolishness': '어리석음',
  'pride': '교만', 'humility': '겸손', 'envy': '시기', 'jealousy': '질투',
  'sin': '죄', 'iniquity': '불의', 'transgression': '범죄',
  'guilt': '죄책', 'shame': '수치', 'disgrace': '치욕',
  'glory': '영광', 'honor': '존귀', 'majesty': '위엄',
  'power': '능력', 'strength': '힘', 'might': '권능',
  'authority': '권세', 'dominion': '통치', 'kingdom': '나라',
  'salvation': '구원', 'redemption': '구속', 'forgiveness': '용서',
  'atonement': '속죄', 'offering': '제물', 'sacrifice': '제사',
  'worship': '예배', 'praise': '찬양',
  'sabbath': '안식일', 'feast': '절기', 'festival': '축제',
  'circumcision': '할례', 'passover': '유월절',
  'morning': '아침', 'evening': '저녁', 'night': '밤', 'day': '낮',
  'dawn': '새벽', 'dusk': '황혼', 'noon': '정오', 'midnight': '한밤중',
  'time': '때', 'hour': '시', 'week': '주', 'month': '달', 'year': '해',
  'age': '시대', 'generation': '세대', 'eternity': '영원',
  'beginning': '시작', 'end': '끝', 'forever': '영원히',
  'east': '동쪽', 'west': '서쪽', 'north': '북쪽', 'south': '남쪽',
  'right': '오른쪽', 'left': '왼쪽', 'above': '위', 'below': '아래',
  'inside': '안', 'outside': '밖', 'before': '앞', 'after': '뒤',
  'road': '길', 'way': '길', 'path': '길',
  'garment': '옷', 'robe': '겉옷', 'cloak': '외투', 'cloth': '천',
  'linen': '세마포', 'wool': '양털', 'purple': '자주색', 'scarlet': '주홍색',
  'crown': '면류관', 'ring': '반지', 'chain': '사슬', 'cord': '줄',
  'rope': '밧줄', 'net': '그물', 'yoke': '멍에',
  'cup': '잔', 'bowl': '대접', 'pot': '항아리', 'vessel': '그릇',
  'basket': '바구니', 'bag': '자루', 'box': '상자',
  'book': '책', 'scroll': '두루마리', 'letter': '편지',
  'ink': '먹', 'pen': '붓',
  'treasure': '보물', 'wealth': '부', 'riches': '부요',
  'reward': '상', 'wage': '삯', 'debt': '빚',
  'gift': '선물', 'portion': '몫', 'lot': '제비',
  'image': '형상', 'idol': '우상', 'statue': '상',
  'vision': '환상', 'dream': '꿈', 'sign': '표적', 'wonder': '기사',
  'miracle': '기적', 'mystery': '비밀', 'parable': '비유',
  'cross': '십자가', 'grave': '무덤', 'tomb': '무덤',
  'resurrection': '부활', 'baptism': '세례',
  'church': '교회', 'congregation': '회중', 'assembly': '총회',
  'apostle': '사도', 'disciple': '제자', 'elder': '장로', 'deacon': '집사',
  'shepherd': '목자', 'flock': '양떼', 'herd': '떼',
  'master': '주인', 'teacher': '선생', 'rabbi': '랍비',

  // ---- ADJECTIVES / ADVERBS ----
  'good': '선한', 'evil': '악한', 'great': '큰', 'small': '작은',
  'big': '큰', 'little': '작은', 'many': '많은', 'few': '적은',
  'much': '많은', 'more': '더 많은', 'most': '가장 많은',
  'all': '모든', 'every': '모든', 'each': '각', 'whole': '전체',
  'first': '첫째', 'last': '마지막', 'new': '새로운', 'old': '오래된',
  'young': '젊은', 'ancient': '고대의',
  'holy': '거룩한', 'sacred': '신성한', 'pure': '순결한', 'clean': '깨끗한',
  'unclean': '부정한', 'impure': '더러운', 'defiled': '더럽혀진',
  'righteous': '의로운', 'wicked': '악한', 'just': '공정한', 'unjust': '불의한',
  'faithful': '충실한', 'true': '진실한', 'false': '거짓된',
  'wise': '지혜로운', 'foolish': '어리석은', 'prudent': '신중한',
  'strong': '강한', 'weak': '약한', 'mighty': '강대한', 'powerful': '강력한',
  'rich': '부유한', 'poor': '가난한', 'humble': '겸손한', 'proud': '교만한',
  'high': '높은', 'low': '낮은', 'deep': '깊은', 'wide': '넓은',
  'narrow': '좁은', 'long': '긴', 'short': '짧은', 'thick': '두꺼운',
  'thin': '얇은', 'broad': '넓은',
  'beautiful': '아름다운', 'ugly': '추한', 'lovely': '사랑스러운',
  'pleasant': '즐거운', 'bitter': '쓴', 'sweet': '달콤한', 'sour': '신',
  'bright': '밝은', 'dark': '어두운', 'white': '흰', 'black': '검은',
  'red': '붉은', 'green': '초록', 'blue': '파란',
  'full': '가득한', 'empty': '빈', 'complete': '완전한', 'perfect': '완벽한',
  'whole': '온전한', 'broken': '깨진', 'torn': '찢어진',
  'alive': '살아있는', 'dead': '죽은', 'eternal': '영원한', 'mortal': '필멸의',
  'immortal': '불멸의', 'everlasting': '영원한',
  'blessed': '복있는', 'cursed': '저주받은',
  'happy': '행복한', 'sad': '슬픈', 'glad': '기쁜', 'angry': '화난',
  'afraid': '두려운', 'bold': '담대한', 'brave': '용감한', 'courageous': '용기있는',
  'gentle': '온유한', 'meek': '온유한', 'fierce': '사나운', 'cruel': '잔인한',
  'merciful': '자비로운', 'gracious': '은혜로운', 'kind': '친절한',
  'jealous': '질투하는', 'envious': '시기하는',
  'barren': '불모의', 'fruitful': '열매많은', 'fertile': '비옥한',
  'dry': '마른', 'wet': '젖은', 'hot': '뜨거운', 'cold': '차가운', 'warm': '따뜻한',
  'hard': '단단한', 'soft': '부드러운', 'smooth': '매끄러운', 'rough': '거친',
  'sharp': '날카로운', 'dull': '무딘', 'straight': '곧은', 'crooked': '굽은',
  'round': '둥근', 'flat': '평평한',
  'near': '가까운', 'far': '먼', 'close': '가까운', 'distant': '먼',
  'secret': '비밀의', 'hidden': '숨겨진', 'open': '열린', 'visible': '보이는',
  'invisible': '보이지않는',
  'silent': '조용한', 'quiet': '조용한', 'loud': '큰소리의',
  'naked': '벌거벗은', 'bare': '벗은',
  'free': '자유로운', 'bound': '묶인', 'captive': '포로된',
  'precious': '보배로운', 'valuable': '귀중한', 'worthless': '무가치한',
  'abundant': '풍성한', 'scarce': '드문', 'plentiful': '풍부한',
  'sufficient': '충분한', 'lacking': '부족한',
  'certain': '확실한', 'uncertain': '불확실한', 'sure': '확실한',
  'strange': '이상한', 'foreign': '외국의', 'familiar': '친숙한',
  'wonderful': '놀라운', 'awesome': '경외할', 'terrible': '무서운',
  'glorious': '영광스러운', 'majestic': '장엄한', 'splendid': '화려한',
  'solemn': '엄숙한', 'joyful': '기쁜', 'mournful': '슬픈',
  'steadfast': '견고한', 'firm': '굳건한', 'stable': '안정된',
  'upright': '정직한', 'corrupt': '부패한', 'desolate': '황폐한',
  'desolation': '황폐', 'ruin': '폐허', 'destruction': '파멸',
  'prosperity': '번영', 'adversity': '역경', 'tribulation': '환난',
  'pestilence': '전염병', 'plague': '재앙', 'famine': '기근',
  'abundance': '풍요', 'poverty': '빈곤',

  // ---- PREPOSITIONS / PARTICLES ----
  'in': '안에', 'on': '위에', 'at': '에', 'to': '에게', 'from': '로부터',
  'with': '와 함께', 'without': '없이', 'by': '에 의해',
  'for': '위하여', 'against': '대항하여', 'between': '사이에',
  'among': '가운데', 'through': '통하여', 'into': '속으로',
  'out': '밖으로', 'over': '위로', 'under': '아래로',
  'up': '위로', 'down': '아래로', 'upon': '위에',
  'around': '주위에', 'about': '대하여', 'before': '전에', 'after': '후에',
  'until': '까지', 'since': '이래로', 'during': '동안',
  'toward': '향하여', 'away': '멀리',

  // ---- CONJUNCTIONS / PRONOUNS / MISC ----
  'and': '그리고', 'or': '혹은', 'but': '그러나', 'nor': '또한 아닌',
  'if': '만약', 'then': '그러면', 'when': '때에', 'while': '동안',
  'because': '때문에', 'therefore': '그러므로', 'so': '그래서',
  'not': '아닌', 'no': '아니오', 'yes': '예',
  'who': '누구', 'what': '무엇', 'where': '어디', 'why': '왜',
  'how': '어떻게', 'which': '어느',
  'this': '이것', 'that': '저것', 'these': '이것들', 'those': '저것들',
  'he': '그', 'she': '그녀', 'it': '그것', 'they': '그들',
  'I': '나', 'you': '너', 'we': '우리', 'me': '나를', 'him': '그를',
  'her': '그녀를', 'us': '우리를', 'them': '그들을',
  'my': '나의', 'your': '너의', 'his': '그의', 'our': '우리의', 'their': '그들의',
  'self': '자기자신', 'own': '자기의',
  'here': '여기', 'there': '거기', 'now': '지금', 'then': '그때',
  'today': '오늘', 'tomorrow': '내일', 'yesterday': '어제',
  'again': '다시', 'also': '또한', 'too': '또한', 'even': '심지어',
  'very': '매우', 'truly': '진실로', 'indeed': '참으로', 'surely': '반드시',
  'only': '오직', 'just': '단지', 'merely': '단지',
  'never': '결코~않다', 'always': '항상', 'ever': '영원히',
  'already': '이미', 'still': '여전히', 'yet': '아직',
  'perhaps': '혹시', 'maybe': '아마',
  'together': '함께', 'alone': '홀로', 'apart': '떨어져',
  'like': '같이', 'as': '처럼',

  // ---- NUMBERS ----
  'one': '하나', 'two': '둘', 'three': '셋', 'four': '넷', 'five': '다섯',
  'six': '여섯', 'seven': '일곱', 'eight': '여덟', 'nine': '아홉', 'ten': '열',
  'eleven': '열하나', 'twelve': '열둘', 'thirteen': '열셋',
  'twenty': '스물', 'thirty': '서른', 'forty': '마흔', 'fifty': '쉰',
  'sixty': '예순', 'seventy': '일흔', 'eighty': '여든', 'ninety': '아흔',
  'hundred': '백', 'thousand': '천', 'ten thousand': '만',
  'myriad': '만', 'million': '백만',
};

// ============================================================
// 2. PROPER NAME TRANSLITERATIONS (Hebrew & Greek)
// ============================================================
const properNames = {
  'Adam': '아담', 'Eve': '하와', 'Abel': '아벨', 'Cain': '가인',
  'Seth': '셋', 'Sheth': '셋', 'Enoch': '에녹', 'Chanok': '에녹',
  'Noah': '노아', 'Noach': '노아', 'Shem': '셈',
  'Ham': '함', 'Cham': '함', 'Japheth': '야벳',
  'Abraham': '아브라함', 'Abram': '아브람',
  'Sarah': '사라', 'Sarai': '사래',
  'Isaac': '이삭', 'Yitschaq': '이삭',
  'Jacob': '야곱', 'Yaaqob': '야곱',
  'Esau': '에서', 'Israel': '이스라엘', 'Yisrael': '이스라엘',
  'Joseph': '요셉', 'Judah': '유다', 'Yehudah': '유다',
  'Reuben': '르우벤', 'Simeon': '시므온', 'Levi': '레위',
  'Dan': '단', 'Naphtali': '납달리', 'Gad': '갓', 'Asher': '아셀',
  'Issachar': '잇사갈', 'Zebulun': '스불론', 'Benjamin': '베냐민',
  'Binjamin': '베냐민',
  'Moses': '모세', 'Mosheh': '모세', 'Aaron': '아론', 'Aharon': '아론',
  'Miriam': '미리암', 'Joshua': '여호수아', 'Yehoshua': '여호수아',
  'Caleb': '갈렙', 'David': '다윗', 'Daviyd': '다윗',
  'Solomon': '솔로몬', 'Shelomoh': '솔로몬',
  'Elijah': '엘리야', 'Elisha': '엘리사',
  'Isaiah': '이사야', 'Yeshayah': '이사야',
  'Jeremiah': '예레미야', 'Yirmeyah': '예레미야',
  'Ezekiel': '에스겔', 'Daniel': '다니엘', 'Daniyel': '다니엘',
  'Hosea': '호세아', 'Joel': '요엘', 'Amos': '아모스',
  'Obadiah': '오바댜', 'Jonah': '요나', 'Micah': '미가',
  'Nahum': '나훔', 'Habakkuk': '하박국', 'Zephaniah': '스바냐',
  'Haggai': '학개', 'Zechariah': '스가랴', 'Malachi': '말라기',
  'Ruth': '룻', 'Naomi': '나오미', 'Boaz': '보아스',
  'Samuel': '사무엘', 'Saul': '사울', 'Shaul': '사울',
  'Jonathan': '요나단', 'Absalom': '압살롬',
  'Nehemiah': '느헤미야', 'Ezra': '에스라',
  'Job': '욥', 'Iyyob': '욥',
  'Peter': '베드로', 'Petros': '베드로', 'Cephas': '게바',
  'Paul': '바울', 'Paulos': '바울', 'Saulos': '사울로',
  'John': '요한', 'James': '야고보', 'Iakobos': '야고보',
  'Andrew': '안드레', 'Philip': '빌립', 'Philippos': '빌립',
  'Thomas': '도마', 'Matthew': '마태', 'Matthaios': '마태',
  'Mark': '마가', 'Markos': '마가', 'Luke': '누가', 'Loukas': '누가',
  'Timothy': '디모데', 'Timotheos': '디모데',
  'Titus': '디도', 'Titos': '디도',
  'Barnabas': '바나바', 'Silas': '실라', 'Silvanos': '실라',
  'Stephen': '스데반', 'Stephanos': '스데반',
  'Mary': '마리아', 'Martha': '마르다', 'Lazarus': '나사로',
  'Nicodemus': '니고데모', 'Pilate': '빌라도', 'Pilatos': '빌라도',
  'Herod': '헤롯', 'Herodes': '헤롯',
  'Pharaoh': '바로', 'Paroh': '바로',
  'Apollos': '아볼로', 'Apollos': '아볼로',

  // Places
  'Jerusalem': '예루살렘', 'Yeruwshalaim': '예루살렘',
  'Bethlehem': '베들레헴', 'Bethlechem': '베들레헴',
  'Nazareth': '나사렛', 'Galilee': '갈릴리',
  'Samaria': '사마리아', 'Shomrown': '사마리아',
  'Egypt': '이집트', 'Mitsrayim': '이집트',
  'Babylon': '바벨론', 'Babel': '바벨',
  'Assyria': '앗수르', 'Ashshuwr': '앗수르',
  'Persia': '바사', 'Parac': '바사',
  'Syria': '수리아', 'Aram': '아람',
  'Jordan': '요단', 'Jarden': '요단',
  'Sinai': '시내', 'Ciynay': '시내',
  'Zion': '시온', 'Tsiyown': '시온',
  'Canaan': '가나안', 'Kenaan': '가나안',
  'Lebanon': '레바논', 'Lbanown': '레바논',
  'Ephraim': '에브라임', 'Moab': '모압', 'Mowab': '모압',
  'Edom': '에돔', 'Edowm': '에돔',
  'Philistine': '블레셋', 'Plishtiy': '블레셋',
  'Corinth': '고린도', 'Korinthos': '고린도',
  'Rome': '로마', 'Rhome': '로마',
  'Ephesus': '에베소', 'Ephesos': '에베소',
  'Antioch': '안디옥', 'Antiocheia': '안디옥',
  'Thessalonica': '데살로니가',
  'Galatia': '갈라디아', 'Colosse': '골로새',
  'Philippi': '빌립보',
  'Athens': '아덴', 'Athenai': '아덴',
  'Damascus': '다메섹', 'Dammeseq': '다메섹',
  'Nineveh': '니느웨', 'Niynveh': '니느웨',
  'Sodom': '소돔', 'Cedom': '소돔',
  'Gomorrah': '고모라', 'Amorah': '고모라',
  'Hebron': '헤브론', 'Chebrown': '헤브론',
  'Jericho': '여리고', 'Yerichow': '여리고',
  'Shiloh': '실로', 'Shiyloh': '실로',
  'Gilead': '길르앗', 'Gilad': '길르앗',
  'Bashan': '바산', 'Beersheba': '브엘세바',
  'Beer Sheba': '브엘세바',

  // Tribes/peoples
  'Levite': '레위인', 'Jewish': '유대인', 'Jew': '유대인',
  'Hebrew': '히브리인', 'Greek': '그리스인', 'Roman': '로마인',
  'Gentile': '이방인', 'Samaritan': '사마리아인',
  'Pharisee': '바리새인', 'Sadducee': '사두개인',
  'Kittite': '깃딤', 'Hittite': '헷', 'Amorite': '아모리',
  'Jebusite': '여부스', 'Perizzite': '브리스',
  'Hivite': '히위', 'Girgashite': '기르가스',
  'Canaanite': '가나안',
  'Midianite': '미디안', 'Midian': '미디안',
  'Amalekite': '아말렉', 'Amaleq': '아말렉',

  // Other names
  'Gomer': '고멜', 'Magog': '마곡', 'Madai': '마대',
  'Javan': '야완', 'Tubal': '두발', 'Meshek': '메섹', 'Meshech': '메섹',
  'Tiras': '디라스', 'Ashkenaz': '아스그나스',
  'Riphath': '리밧', 'Togarmah': '도갈마',
  'Elishah': '엘리사', 'Tarshish': '다시스',
  'Dodanites': '도다님', 'Cush': '구스',
  'Put': '붓', 'Seba': '스바', 'Chavilah': '하윌라',
  'Havilah': '하윌라', 'Sabtah': '삽다', 'Raamah': '라아마',
  'Sabteca': '삽드가', 'Nimrod': '니므롯',
  'Enosh': '에노스', 'Lemek': '라멕', 'Lamech': '라멕',
  'Methuselah': '므두셀라',
  'Mahalalel': '마할랄렐', 'Jered': '야렛', 'Jared': '야렛',
  'Kenan': '게난', 'Cainan': '게난',

  // NT names
  'Sosthenes': '소스데네', 'Chloe': '글로에', 'Crispus': '그리스보',
  'Gaius': '가이오', 'Stephanas': '스데바나',
  'Aquila': '아굴라', 'Priscilla': '브리스길라', 'Prisca': '브리스가',
  'Onesimus': '오네시모', 'Philemon': '빌레몬',
  'Epaphras': '에바브라', 'Epaphroditus': '에바브로디도',
  'Lydia': '루디아', 'Demas': '데마',
  'Tychicus': '두기고', 'Trophimus': '드로비모',
  'Aristarchus': '아리스다고',
  'Jesus': '예수', 'Christ': '그리스도', 'Messiah': '메시아',
  'Immanuel': '임마누엘', 'Emmanuel': '임마누엘',
};

// ============================================================
// 3. PHRASE-BASED TRANSLATIONS (for multi-word Strong's meanings)
// ============================================================
const phraseDict = {
  'let him add': '더하게 하다',
  'lie down': '눕다',
  'be able': '할 수 있다',
  'be firm': '굳건하다',
  'be complete': '완전하다',
  'be foul': '더럽다',
  'be high': '높다',
  'be low': '낮다',
  'be great': '크다',
  'be small': '작다',
  'be strong': '강하다',
  'be weak': '약하다',
  'be still': '잠잠하다',
  'be silent': '조용하다',
  'be glad': '기뻐하다',
  'be ashamed': '부끄러워하다',
  'be afraid': '두려워하다',
  'be angry': '노하다',
  'be jealous': '질투하다',
  'be holy': '거룩하다',
  'be clean': '깨끗하다',
  'be unclean': '부정하다',
  'be righteous': '의롭다',
  'be wicked': '악하다',
  'be wise': '지혜롭다',
  'be foolish': '어리석다',
  'be full': '가득하다',
  'be empty': '비다',
  'be rich': '부유하다',
  'be poor': '가난하다',
  'be fruitful': '열매맺다',
  'be barren': '불모이다',
  'be dry': '마르다',
  'be wet': '젖다',
  'be white': '희다',
  'be black': '검다',
  'be red': '붉다',
  'be green': '푸르다',
  'be bitter': '쓰다',
  'be sweet': '달다',
  'be good': '선하다',
  'be evil': '악하다',
  'be beautiful': '아름답다',
  'be straight': '곧다',
  'be crooked': '굽다',
  'be sharp': '날카롭다',
  'be smooth': '매끄럽다',
  'be rough': '거칠다',
  'be hard': '단단하다',
  'be soft': '부드럽다',
  'be naked': '벗다',
  'be naked': '벗다',
  'be fat': '살찌다',
  'be lean': '야위다',
  'be long': '길다',
  'be short': '짧다',
  'be wide': '넓다',
  'be narrow': '좁다',
  'be deep': '깊다',
  'be heavy': '무겁다',
  'be light': '가볍다',
  'be hot': '뜨겁다',
  'be cold': '차갑다',
  'be warm': '따뜻하다',
  'be new': '새롭다',
  'be old': '낡다',
  'come near': '가까이 오다',
  'draw near': '가까이 가다',
  'set apart': '구별하다',
  'cast out': '쫓아내다',
  'cut off': '끊다',
  'put on': '입다',
  'put off': '벗다',
  'take away': '빼앗다',
  'give thanks': '감사하다',
  'make known': '알게하다',
  'lift up': '들어올리다',
  'call upon': '부르짖다',
  'cry out': '외치다',
  'look!': '보라!',
  'behold': '보라',
  'lo': '보라',
  'woe': '화',
  'alas': '슬프다',
  'amen': '아멘',
  'hallelujah': '할렐루야',
  'selah': '셀라',
  'I pray': '원하건대',
  'hollow hand': '손바닥',
  'wait eagerly for': '간절히 기다리다',
  'gracious gift': '은사',
  'double fruit': '두 배의 열매',
  'often untranslated': '(번역안됨)',
  '[indicates potential]': '(가능성)',
  'nearest': '가장 가까운',
  'appointment': '모임',
  'covering': '덮개',
  'encampment': '진영',
  'donation': '예물',
  'just': '의로운',
  'separation': '분리',
  'grease': '기름',
  'yard': '뜰',
  'associate': '동료',
  'denude': '벗기다',
  'writing': '글',
  'fixed': '정해진',
  'expansion': '확장',
  'rest': '쉼',
  'wander': '방랑하다',
  'beeve': '가축',
  'inquire': '묻다',
  'revolution': '대',
  'hinder': '다른',
  'opening': '입구',
  'tread': '밟다',
  'affirmation': '확언',
  'flit': '도망가다',
  'deputyship': '사역',
  'called': '부름받은',
  'will': '뜻',
  'place': '장소',
  'always': '항상',
  'as': '같이',
  'up to': '까지',
  'end': '끝',
  'blameless': '흠없는',
  'fellowship': '교제',
  'tear': '분열',
  'mind': '마음',
  'purpose': '의도',
  'quarrel': '다툼',
  'each': '각각',
  'my': '나의',
  'remaining': '남은',
  'foolishness': '어리석음',
  'work': '일',
  'crowd': '무리',
  'try': '시험하다',
  'Jehovah-saved': '여호와가 구원하심',
};

// ============================================================
// 4. TRANSLATION FUNCTION
// ============================================================
function translateMeaning(meaning) {
  if (!meaning) return meaning;
  const trimmed = meaning.trim();
  if (!trimmed) return trimmed;

  // Already Korean?
  if (/[가-힣]/.test(trimmed)) return trimmed;

  // Check phrase dict first (exact match)
  if (phraseDict[trimmed]) return phraseDict[trimmed];
  if (phraseDict[trimmed.toLowerCase()]) return phraseDict[trimmed.toLowerCase()];

  // Check proper names
  for (const [eng, kor] of Object.entries(properNames)) {
    if (trimmed === eng || trimmed.toLowerCase() === eng.toLowerCase()) return kor;
    // Handle suffixed forms like "Kittite" -> "깃딤"
    if (trimmed.endsWith('ite') || trimmed.endsWith('ites')) {
      const base = trimmed.replace(/ites?$/, '');
      if (properNames[base]) return properNames[base] + '인';
    }
  }

  // Check word dict (exact single word match)
  if (wordDict[trimmed]) return wordDict[trimmed];
  if (wordDict[trimmed.toLowerCase()]) return wordDict[trimmed.toLowerCase()];

  // Handle "be X" patterns
  const beMatch = trimmed.match(/^be\s+(.+)$/i);
  if (beMatch) {
    const adj = beMatch[1].toLowerCase();
    if (wordDict[adj]) {
      const kor = wordDict[adj];
      // Convert adjective to verb form if possible
      if (kor.endsWith('한')) return kor.slice(0, -1) + '하다';
      if (kor.endsWith('운')) return kor.slice(0, -1) + 'ㅂ다';
      return kor;
    }
    if (phraseDict['be ' + adj]) return phraseDict['be ' + adj];
  }

  // Handle "to X" patterns
  const toMatch = trimmed.match(/^to\s+(.+)$/i);
  if (toMatch) {
    const verb = toMatch[1].toLowerCase();
    if (wordDict[verb]) return wordDict[verb];
  }

  // Handle "a/an/the X" patterns
  const articleMatch = trimmed.match(/^(?:a|an|the)\s+(.+)$/i);
  if (articleMatch) {
    const noun = articleMatch[1].toLowerCase();
    if (wordDict[noun]) return wordDict[noun];
  }

  // Handle multi-word by translating each word
  if (trimmed.includes(' ')) {
    const words = trimmed.split(/\s+/);
    const translated = words.map(w => {
      const lower = w.toLowerCase().replace(/[,.'!?;:()]/g, '');
      if (properNames[w] || properNames[lower]) return properNames[w] || properNames[lower];
      if (wordDict[lower]) return wordDict[lower];
      // If it looks like a proper name (capitalized), try transliterate
      if (/^[A-Z]/.test(w) && w.length > 2) {
        return transliterate(w);
      }
      return w;
    });
    // If at least one word was translated, return the combined result
    const hasKorean = translated.some(t => /[가-힣]/.test(t));
    if (hasKorean) return translated.join(' ');
  }

  // If it looks like a proper name (starts with uppercase), transliterate
  if (/^[A-Z]/.test(trimmed) && trimmed.length > 1) {
    return transliterate(trimmed);
  }

  // Fallback: return original (will be counted as still-English)
  return trimmed;
}

// Simple English-to-Korean transliteration for proper nouns
function transliterate(name) {
  // Remove common suffixes for cleaner transliteration
  let clean = name.replace(/ites?$/, '').replace(/eans?$/, '').replace(/ians?$/, '');

  const map = {
    'sh': '시', 'ch': '키', 'th': '드', 'ph': '프',
    'ck': '크', 'ng': '응', 'gh': '그',
    'qu': '쿠', 'wh': '워',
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
    // Try 2-char combos first
    if (i + 1 < lower.length) {
      const two = lower.slice(i, i + 2);
      if (map[two]) { result += map[two]; i += 2; continue; }
    }
    const one = lower[i];
    if (map[one]) { result += map[one]; }
    i++;
  }
  return result;
}

// ============================================================
// 5. APPLY TO ALL INTERLINEAR FILES
// ============================================================
const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));

let totalWords = 0;
let translatedCount = 0;
let alreadyKorean = 0;
let stillEnglish = 0;
let emptyCount = 0;

const englishRegex = /^[a-zA-Z\s\-(),.'!?;:\/\d\[\]\"]+$/;
const koreanRegex = /[가-힣]/;

for (const file of files) {
  const filePath = path.join(intDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  for (const chapter of Object.values(data)) {
    for (const verse of Object.values(chapter)) {
      if (!Array.isArray(verse)) continue;
      for (const word of verse) {
        totalWords++;
        if (!word.meaning || word.meaning.trim() === '') {
          emptyCount++;
          continue;
        }
        if (koreanRegex.test(word.meaning)) {
          alreadyKorean++;
          continue;
        }

        const original = word.meaning;
        const translated = translateMeaning(original);
        if (translated !== original) {
          word.meaning = translated;
          modified = true;
          translatedCount++;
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

console.log('=== Translation Results ===');
console.log('Total words:', totalWords);
console.log('Already Korean:', alreadyKorean);
console.log('Newly translated:', translatedCount);
console.log('Still English:', stillEnglish);
console.log('Empty:', emptyCount);
console.log('Korean ratio:', ((alreadyKorean + translatedCount) / (totalWords - emptyCount) * 100).toFixed(1) + '%');
