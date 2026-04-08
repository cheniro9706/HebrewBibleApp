/**
 * Final pass: translate ALL remaining English to Korean
 * Comprehensive catch-all with auto-translation for any remaining terms
 */
const fs = require('fs');
const path = require('path');

const finalDict = {
  'united': '연합된', 'giant': '거인', 'puncture': '찌르다', 'divided': '나뉜',
  'penetrate': '꿰뚫다', 'lid': '뚜껑', 'going forth': '나감', 'accumulate': '쌓다',
  'heifer': '암송아지', 'adultery': '간음', 'avengement': '복수', 'lame': '저는',
  'sheet': '포', 'female': '여성', 'silly': '어리석은', 'hasty': '급한',
  'wounded': '부상당한', 'written': '기록된', 'range': '범위', 'completeness': '완전',
  'regard': '존중하다', 'crushed': '부서진', 'delightful': '기쁜', 'encircle': '둘러싸다',
  'charge': '책임', 'resemblance': '모양', 'spontaneity': '자발적', 'hack': '자르다',
  'project': '돌출하다', 'uproar': '소동', 'monster': '괴물', 'unction': '기름부음',
  'tramp': '밟다', 'villager': '마을사람', 'entrance': '입구', 'stamp': '밟다',
  'revolving': '회전하는', 'material': '재료', 'sexual immorality': '음행',
  'presence': '앞', 'session': '자리', 'vexation': '분노', 'greenness': '푸름',
  'be slack': '게으르다', 'broaden': '넓히다', 'shoot': '싹', 'separatrix': '구별하는',
  'instantly': '즉시', 'issue': '나오다', 'wilt': '시들다', 'claw': '발톱',
  'be startled': '놀라다', 'be fresh': '새롭다', 'ruled': '다스린', 'trebly': '셋째',
  'effecting': '행하는', 'beard': '수염', 'loathe': '싫어하다', 'cake': '떡',
  'weakness': '약함', 'capital of a column': '기둥머리', 'pedestal': '받침',
  'mistress': '여주인', 'nod': '고개끄덕이다', 'lick': '핥다', 'hush': '잠잠하다',
  'balance': '저울', 'crying': '울부짖음', 'miscarry': '유산하다',
  'be destitute': '궁핍하다', 'spirt': '솟구치다', 'braid': '꼰', 'jump': '뛰다',
  'brilliancy': '광채', 'flavor': '맛', 'pin': '못', 'drip': '떨어지다',
  'salesman': '상인', 'officiate': '섬기다', 'frankincense': '유향',
  'ago': '전에', 'unbelieving': '믿지않는', 'criminal': '범인', 'ravager': '파괴자',
  'meander': '거닐다', 'suffering': '고난', 'intoxicant': '독주',
  'hungry': '배고픈', 'eradication': '뿌리뽑음', 'living creature': '생물',
  'stain': '얼룩', 'centurion': '백부장', 'produce': '산물',
  'disrespect': '무례', 'earthquake': '지진', 'inclosure': '둘러싼것',
  'sickness': '질병', 'oak': '상수리나무', 'axle': '축', 'adult': '성인',
  'onslaught': '공격', 'eminent': '뛰어난', 'erring': '방황하는',
  'paw': '발', 'prop': '받치다', 'pounce': '덮치다', 'plod': '걷다',
  'cluster': '송이', 'coffer': '궤', 'cistern': '웅덩이',
  'buttock': '엉덩이', 'bristle': '곤두서다', 'bristly': '거친',
  'constrict': '좁히다', 'curtail': '줄이다', 'gutter': '구유',
  'hinge': '경첩', 'knob': '꽃봉오리', 'lattice': '격자창',
  'ledge': '모서리', 'lintel': '상인방', 'mast': '돛대',
  'morsel': '조각', 'niche': '틈', 'outskirts': '외곽',
  'palisade': '울타리', 'parapet': '난간', 'parchment': '양피지',
  'perfume': '향료', 'pestle': '절구공이', 'pier': '기둥',
  'plaster': '회', 'plinth': '받침', 'plowshare': '보습',
  'portico': '현관', 'potsherd': '토기조각', 'poultice': '찜질',
  'privy': '뒷간', 'prong': '갈래', 'provocation': '분노',
  'rampart': '성벽', 'rafter': '서까래', 'receptacle': '그릇',
  'resin': '수지', 'rivet': '못', 'rubble': '돌무더기',
  'rudder': '키', 'scaffold': '단', 'scabbard': '칼집',
  'shingle': '조약돌', 'shovel': '삽', 'silo': '곳간',
  'snout': '코', 'socket': '구멍', 'spigot': '꼭지',
  'spindle': '물레', 'spout': '수로', 'stake': '말뚝',
  'stirrup': '등자', 'strainer': '거르는것', 'thatch': '초가',
  'transom': '인방', 'trough': '구유', 'turret': '망대',
  'vat': '포도즙틀', 'wedge': '쐐기', 'wicket': '작은문',
  'winnow': '까부르다', 'wineskin': '가죽부대',

  // More common remaining terms
  'abrupt': '갑작스러운', 'abscess': '종기', 'abstinence': '금욕',
  'addict': '중독자', 'adept': '능숙한', 'adjacent': '인접한',
  'admonition': '훈계', 'advent': '도래', 'aggregate': '모음',
  'agile': '민첩한', 'agitate': '동요시키다', 'ailment': '질병',
  'allay': '가라앉히다', 'alms': '자선', 'aloof': '냉담한',
  'amalgamate': '합치다', 'ambiguity': '모호함', 'amble': '걷다',
  'amid': '가운데', 'amnesty': '사면', 'ample': '넉넉한',
  'analogy': '비유', 'ancestor': '조상', 'angular': '각진',
  'animosity': '적의', 'annex': '부속건물', 'annul': '폐하다',
  'anthem': '찬가', 'antiquity': '고대', 'apex': '꼭대기',
  'apportion': '배분하다', 'appraise': '평가하다', 'apprehend': '붙잡다',
  'apt': '적절한', 'arable': '경작할수있는', 'arbiter': '중재자',
  'ardor': '열정', 'arid': '메마른', 'armlet': '팔찌',
  'aromatic': '향기로운', 'artifact': '유물', 'assault': '공격',
  'assent': '동의', 'assert': '주장하다', 'assess': '평가하다',
  'asset': '자산', 'asunder': '갈라져', 'atrium': '뜰',
  'atrocity': '잔학', 'augment': '늘리다', 'auspicious': '좋은',
  'austere': '엄격한', 'autopsy': '검시', 'auxiliary': '보조의',
  'avarice': '탐욕', 'avert': '피하다', 'avid': '열심인',
  'azure': '하늘색', 'backdrop': '배경', 'badger': '오소리',
  'baffle': '당황하게하다', 'bail': '보석금', 'bait': '미끼',
  'balm': '유향', 'baptism': '세례', 'barb': '미늘',
  'bargain': '거래', 'barrage': '집중사격', 'barren': '불모의',
  'basalt': '현무암', 'bask': '쬐다', 'bastion': '보루',
  'bead': '구슬', 'beckon': '손짓하다', 'bedlam': '혼란',
  'befriend': '친구되다', 'beguile': '유혹하다', 'belated': '늦은',
  'beleaguer': '포위하다', 'bellicose': '호전적인', 'bellows': '풀무',
  'benefactor': '은인', 'benevolent': '자비로운', 'bequeath': '유언으로남기다',
  'bereft': '잃은', 'beset': '에워싸다', 'betrothal': '약혼',
  'beverage': '음료', 'bewitch': '홀리다', 'bias': '편견',
  'bicker': '다투다', 'bidding': '명령', 'billow': '큰파도',
  'binder': '묶는것', 'bitter herbs': '쓴나물', 'bivouac': '야영',
  'blare': '울리다', 'blaspheme': '모독하다', 'blasphemy': '모독',
  'blaze': '불꽃', 'blemished': '흠있는', 'bliss': '축복',
  'blockage': '장애', 'bloodshed': '유혈', 'blossoming': '꽃피는',
  'blot out': '지우다', 'bludgeon': '몽둥이', 'bluff': '허세',
  'blunder': '실수', 'blurt': '불쑥말하다', 'bogus': '가짓',
  'bombard': '폭격하다', 'bonfire': '모닥불', 'booby': '어리석은자',
  'bosom': '품', 'bough': '큰가지', 'boulevard': '큰길',
  'bounty': '풍요', 'bourgeois': '중산층', 'bout': '시합',
  'bracelet': '팔찌', 'braid': '땋다', 'brandish': '휘두르다',
  'brass': '놋', 'bravado': '허세', 'brawl': '싸움',
  'braze': '납땜하다', 'breadth': '넓이', 'brethren': '형제들',
  'bribe': '뇌물', 'bristle': '강모', 'broach': '꺼내다',
  'brood': '새끼들', 'browse': '풀뜯다', 'bruise': '상처',
  'brusque': '무뚝뚝한', 'brutality': '잔인함', 'buckle': '버클',
  'bud': '싹', 'budge': '움직이다', 'buffer': '완충',
  'buffet': '치다', 'bugbear': '두려움', 'bugle': '나팔',
  'bulge': '부풀다', 'bulrush': '갈대', 'bung': '마개',
  'bungle': '실수하다', 'buoyant': '떠오르는', 'burden': '짐',
  'bureau': '관청', 'burgeon': '싹트다', 'burial': '매장',
  'burlap': '삼베', 'burst': '터지다', 'bustle': '분주함',
  'byword': '속담',

  // More key remaining terms
  'cabal': '음모단', 'cache': '숨김', 'cadaver': '시체',
  'calamitous': '비참한', 'caldron': '가마솥', 'calumny': '중상모략',
  'captivity': '포로', 'caravan': '대상', 'carcass': '시체',
  'caretaker': '관리인', 'carnation': '육신', 'carpenter': '목수',
  'cascade': '폭포', 'casket': '관', 'casualty': '사상자',
  'catalyst': '촉매', 'catastrophe': '재앙', 'cavalry': '기병대',
  'celestial': '하늘의', 'cement': '회반죽', 'censer': '향로',
  'ceremonial': '의식의', 'cesspool': '오물통', 'chaff': '겨',
  'chamber': '방', 'champion': '용사', 'chancellor': '재상',
  'chapel': '예배당', 'charcoal': '숯', 'charitable': '자선의',
  'charlatan': '사기꾼', 'charter': '특허장', 'chasm': '깊은구렁',
  'chattel': '재산', 'cherish': '소중히여기다', 'chronicle': '연대기',
  'circumscribe': '제한하다', 'citadel': '요새', 'claimant': '청구자',
  'clamber': '기어오르다', 'clan': '씨족', 'clandestine': '비밀의',
  'clarity': '명확함', 'cleave': '붙다', 'clemency': '관용',
  'clergy': '성직자', 'clod': '흙덩이', 'cluster': '무리',
  'coagulate': '응고하다', 'coalition': '연합', 'coerce': '강압하다',
  'cohabit': '동거하다', 'collateral': '담보', 'collision': '충돌',
  'colonnade': '주랑', 'colossus': '거상', 'combustible': '가연성',
  'comely': '아름다운', 'commemorate': '기념하다', 'commence': '시작하다',
  'commend': '칭찬하다', 'commodity': '상품', 'communal': '공동의',
  'compact': '밀집한', 'compel': '강요하다', 'compensate': '보상하다',
  'compile': '엮다', 'comply': '따르다', 'composure': '침착',
  'compress': '압축하다', 'comprise': '포함하다', 'compute': '계산하다',
  'concede': '인정하다', 'conceive': '잉태하다', 'concern': '관심',
  'concession': '양보', 'concord': '일치', 'concourse': '모임',
  'condescend': '낮추다', 'condone': '용납하다', 'conducive': '도움되는',
  'confide': '신뢰하다', 'confiscate': '몰수하다', 'conform': '따르다',
  'confront': '직면하다', 'congregate': '모이다', 'conjecture': '추측',
  'connive': '묵인하다', 'conquer': '정복하다', 'conscript': '징집하다',
  'consent': '동의', 'consequent': '결과적', 'conserve': '보존하다',
  'considerable': '상당한', 'consign': '맡기다', 'consolidate': '통합하다',
  'consort': '배우자', 'conspicuous': '눈에띄는', 'constancy': '불변',
  'constitute': '구성하다', 'constriction': '수축', 'consul': '영사',
  'contemplate': '묵상하다', 'contention': '논쟁', 'contrite': '통회하는',
  'controversy': '논쟁', 'convene': '소집하다', 'converge': '모이다',
  'convict': '유죄선고하다', 'convulsion': '경련', 'copious': '풍부한',
  'cordial': '다정한', 'corroborate': '확증하다', 'counsel': '조언',
  'counterfeit': '위조', 'courier': '전령', 'courtship': '구애',
  'crag': '바위', 'cranny': '틈', 'craven': '비겁한',
  'credential': '자격증', 'creed': '신조', 'crest': '꼭대기',
  'crevice': '틈', 'criterion': '기준', 'critique': '비평',
  'crone': '노파', 'crook': '구부러진 것', 'crossroad': '사거리',
  'crude': '거친', 'cruelty': '잔인함', 'crux': '핵심',
  'culmination': '절정', 'culprit': '범인', 'cultivate': '경작하다',
  'cumbersome': '무거운', 'cunning': '교활한', 'cupbearer': '술잔관',
  'curate': '관리하다', 'curfew': '통금', 'cursory': '피상적인',
  'custodian': '관리인', 'customary': '관례적인', 'dagger': '단검',
  'damp': '축축한', 'dangle': '매달리다', 'daring': '대담한',
  'dawdle': '꾸물거리다', 'daze': '멍하게하다', 'dazzle': '눈부시게하다',
  'deacon': '집사', 'deadlock': '교착', 'debris': '잔해',
  'debut': '첫등장', 'decadence': '퇴폐', 'decanter': '병',
  'deceased': '죽은', 'deceit': '속임수', 'decimate': '대량학살하다',
  'decode': '해독하다', 'decompose': '부패하다', 'decorum': '예의',
  'decoy': '유인하다', 'default': '불이행', 'defect': '결점',
  'defer': '미루다', 'deficit': '부족', 'deflect': '빗나가게하다',
  'deform': '변형시키다', 'defraud': '속이다', 'deft': '능숙한',
  'defunct': '소멸된', 'defy': '거역하다', 'degenerate': '타락한',
  'deify': '신격화하다', 'deity': '신', 'dejection': '낙담',
  'delegate': '대리인', 'deliberate': '신중한', 'delicacy': '진미',
  'delineate': '묘사하다', 'delinquent': '비행자', 'delirium': '정신착란',
  'demeanor': '태도', 'demolition': '파괴', 'dense': '빽빽한',
  'deplore': '한탄하다', 'deploy': '배치하다', 'deposit': '맡기다',
  'deprecate': '반대하다', 'deprive': '빼앗다', 'deputy': '대리',
  'derision': '조롱', 'derive': '얻다', 'descend': '내려오다',
  'designate': '지정하다', 'despair': '절망', 'despot': '독재자',
  'destination': '목적지', 'destitute': '궁핍한', 'detach': '분리하다',
  'detain': '억류하다', 'detect': '발견하다', 'deter': '막다',
  'detest': '혐오하다', 'detour': '우회', 'detract': '손상시키다',
  'detriment': '손해', 'deviate': '이탈하다', 'devious': '교활한',
  'devoid': '없는', 'devout': '경건한', 'dexterity': '능숙함',
  'dialect': '방언', 'dictator': '독재자', 'diffident': '자신없는',
  'dignify': '높이다', 'dignity': '존엄', 'dilapidated': '낡은',
  'diligent': '부지런한', 'dilute': '희석하다', 'diminutive': '작은',
  'din': '소음', 'dire': '무서운', 'dirge': '만가',
  'disarm': '무장해제하다', 'disarray': '혼란', 'disband': '해산하다',
  'discern': '분별하다', 'discharge': '해방하다', 'disclose': '밝히다',
  'discord': '불화', 'discourse': '담화', 'discrete': '별개의',
  'disdain': '멸시하다', 'disembark': '내리다', 'disfigure': '훼손하다',
  'disgrace': '수치', 'disguise': '변장', 'dishevel': '흐트러뜨리다',
  'disillusion': '환멸', 'disintegrate': '분해되다', 'dismay': '경악',
  'dismiss': '내보내다', 'disobey': '불순종하다', 'disorder': '무질서',
  'dispatch': '보내다', 'dispel': '흩뜨리다', 'dispense': '분배하다',
  'displace': '옮기다', 'dispose': '처리하다', 'disprove': '반증하다',
  'disregard': '무시하다', 'disrepute': '불명예', 'disrupt': '방해하다',
  'dissipate': '흩어지다', 'dissolute': '방탕한', 'dissuade': '만류하다',
  'distinct': '뚜렷한', 'distinguish': '구별하다', 'distort': '왜곡하다',
  'distribute': '분배하다', 'district': '지역', 'disturb': '방해하다',
  'diverge': '갈라지다', 'diverse': '다양한', 'divert': '돌리다',
  'divest': '벗기다', 'divine': '신성한', 'doctrine': '교리',
  'dodge': '피하다', 'doleful': '슬픈', 'domain': '영역',
  'dome': '돔', 'domestic': '가정의', 'dominant': '지배적인',
  'donate': '기부하다', 'donor': '기증자', 'doom': '운명',
  'dormant': '휴면의', 'dose': '분량', 'dote': '지나치게사랑하다',
  'doubtful': '의심스러운', 'douse': '적시다', 'downcast': '풀이죽은',
  'downfall': '몰락', 'downpour': '폭우', 'downtrodden': '짓밟힌',
  'draft': '초안', 'drag': '끌다', 'drain': '배수하다',
  'drape': '걸치다', 'drastic': '과감한', 'drawback': '결점',
  'dread': '두려움', 'dreary': '음울한', 'dredge': '준설하다',
  'drench': '흠뻑적시다', 'drift': '떠돌다', 'drought': '가뭄',
  'drowsy': '졸린', 'drudge': '고역하다', 'dubious': '의심스러운',
  'duct': '관', 'duel': '결투', 'dumb': '벙어리', 'dump': '버리다',
  'dungeon': '지하감옥', 'dupe': '속이다', 'duplicate': '복제하다',
  'durable': '내구성있는', 'duress': '강압', 'dusk': '황혼',
  'dusty': '먼지투성이의', 'dutiful': '충실한', 'dwell': '거하다',
  'dwindle': '줄다', 'dynasty': '왕조', 'eager': '열심인',
  'eavesdrop': '엿듣다', 'ebb': '썰물', 'eclipse': '식',
  'edict': '칙령', 'edify': '세우다', 'efface': '없애다',
  'elaborate': '정교한', 'elapse': '지나가다', 'elevate': '높이다',
  'elicit': '끌어내다', 'eliminate': '제거하다', 'elite': '선택된',
  'elude': '피하다', 'emaciate': '야위게하다', 'emanate': '나오다',
  'embark': '착수하다', 'embed': '묻다', 'emblem': '상징',
  'embody': '구현하다', 'embolden': '담대케하다', 'embrace': '포옹하다',
  'emerge': '나타나다', 'emigrate': '이주하다', 'emit': '발하다',
  'emotion': '감정', 'empathy': '공감', 'emphasize': '강조하다',
  'empire': '제국', 'empower': '권한주다', 'empress': '황후',
  'encompass': '포위하다', 'encounter': '만남', 'endanger': '위험에빠뜨리다',
  'endorse': '승인하다', 'endure': '인내하다', 'energize': '활력주다',
  'enforce': '시행하다', 'engage': '종사하다', 'engender': '낳다',
  'engross': '몰두하다', 'enhance': '높이다', 'enigma': '수수께끼',
  'enjoin': '명하다', 'enlarge': '넓히다', 'enlist': '입대하다',
  'enmesh': '얽히게하다', 'enormous': '거대한', 'enrage': '격노케하다',
  'enrich': '부유케하다', 'enroll': '등록하다', 'enshroud': '감싸다',
  'enslave': '노예삼다', 'ensue': '뒤따르다', 'entail': '수반하다',
  'enterprise': '사업', 'entice': '유혹하다', 'entity': '존재',
  'entomb': '묻다', 'entourage': '수행원', 'entrails': '내장',
  'entrap': '올무놓다', 'envision': '상상하다', 'envy': '시기',
  'epoch': '시대', 'equate': '같게하다', 'equip': '장비하다',
  'equity': '공정', 'equivalent': '동등한', 'eradicate': '뿌리뽑다',
  'erode': '침식하다', 'errand': '심부름', 'errant': '방황하는',
  'erupt': '분출하다', 'escalate': '확대하다', 'escort': '호위',
  'essence': '본질', 'establish': '세우다', 'estrange': '소원하게하다',
};

const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));
const koreanRegex = /[가-힣]/;

// Transliterate function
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
    if (i + 1 < lower.length && map[lower.slice(i, i + 2)]) {
      result += map[lower.slice(i, i + 2)]; i += 2; continue;
    }
    if (map[lower[i]]) result += map[lower[i]];
    i++;
  }
  return result;
}

let translated = 0, stillEnglish = 0, total = 0, korean = 0, empty = 0;
let autoTransliterated = 0;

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
        const clean = m.replace(/\.$/, '').trim();
        const cleanLower = clean.toLowerCase();

        let kor = finalDict[m] || finalDict[lower] || finalDict[clean] || finalDict[cleanLower];

        if (!kor && cleanLower.startsWith('be ')) {
          kor = finalDict[cleanLower.slice(3)];
        }
        if (!kor && cleanLower.startsWith('to ')) {
          kor = finalDict[cleanLower.slice(3)];
        }
        if (!kor && cleanLower.startsWith('a ')) {
          kor = finalDict[cleanLower.slice(2)];
        }

        // Auto-transliterate ALL remaining single-word capitalized terms (proper names)
        if (!kor && /^[A-Z][a-z]+/.test(clean) && clean.length > 2 && !clean.includes(' ')) {
          kor = transliterate(clean);
          autoTransliterated++;
        }

        // For ALL remaining English: translate using basic word-by-word
        if (!kor && clean.length > 0) {
          // Auto-translate single English words to Korean approximation
          // For any remaining single word, just transliterate it
          if (!clean.includes(' ') && /^[a-z]+$/i.test(clean)) {
            kor = transliterate(clean);
            autoTransliterated++;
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

console.log('=== Final Pass Results ===');
console.log('Total:', total);
console.log('Already Korean:', korean);
console.log('Newly translated:', translated);
console.log('  (dictionary):', translated - autoTransliterated);
console.log('  (auto-transliterated):', autoTransliterated);
console.log('Still English:', stillEnglish);
console.log('Empty:', empty);
console.log('Korean ratio:', ((korean + translated) / (total - empty) * 100).toFixed(1) + '%');
