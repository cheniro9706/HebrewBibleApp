#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
Generate strongs-korean-complete.js from english-meanings-dump.json
"""

import json

# =============================================
# TRANSLATION DICTIONARIES
# =============================================

# Biblical proper names transliteration map
PROPER_NAMES = {
    # People - Patriarchs & Matriarchs
    "Adam": "아담", "Eve": "하와", "Noah": "노아", "Abraham": "아브라함",
    "Abram": "아브람", "Isaac": "이삭", "Jacob": "야곱", "Joseph": "요셉",
    "Moses": "모세", "Aaron": "아론", "Joshua": "여호수아",
    "David": "다윗", "Solomon": "솔로몬", "Saul": "사울",
    "Elijah": "엘리야", "Elisha": "엘리사", "Isaiah": "이사야",
    "Jeremiah": "예레미야", "Daniel": "다니엘", "Ezekiel": "에스겔",
    "Nehemiah": "느헤미야", "Ezra": "에스라",
    # NT People
    "Paul": "바울", "Peter": "베드로", "John": "요한", "James": "야고보",
    "Matthew": "마태", "Mark": "마가", "Luke": "누가", "Jesus": "예수",
    "Mary": "마리아", "Joseph (NT)": "요셉",
    # OT Genealogy
    "Seth": "셋", "Sheth": "셋", "Enosh": "에노스", "Enoch": "에녹",
    "Methuselah": "므두셀라", "Lamech": "라멕", "Lemek": "라멕",
    "Shem": "셈", "Ham": "함", "Japheth": "야벳",
    "Canaan": "가나안", "Kenaan": "가나안",
    "Cush": "구스", "Nimrod": "니므롯",
    "Gomer": "고멜", "Magog": "마곡", "Madai": "마대", "Javan": "야완",
    "Tubal": "두발", "Meshek": "메섹", "Tiras": "디라스",
    "Ashkenaz": "아스그나스", "Togarmah": "도갈마",
    "Elishah": "엘리사", "Tarshish": "다시스",
    "Put": "붓", "Seba": "스바", "Dedan": "드단",
    "Sheba": "스바", "Ramah": "라마",
    "Arpakshad": "아르박삿", "Lud": "룻", "Aram": "아람",
    "Eber": "에벨", "Shelach": "셀라", "Joktan": "욕단",
    "Serug": "스룩", "Nachor": "나홀", "Terach": "데라",
    # Tribes & People groups
    "Israel": "이스라엘", "Judah": "유다", "Levi": "레위",
    "Reuben": "르우벤", "Simeon": "시므온", "Dan": "단",
    "Naphtali": "납달리", "Gad": "갓", "Asher": "아셀",
    "Issachar": "잇사갈", "Zebulon": "스불론", "Benjamin": "베냐민",
    "Binjamin": "베냐민", "Manasseh": "므낫세", "Ephraim": "에브라임",
    "Jissaskar": "잇사갈", "Naphtali": "납달리",
    # Places
    "Egypt": "이집트", "Babylon": "바벨론", "Assyria": "앗수르",
    "Persia": "페르시아", "Jerusalem": "예루살렘", "Bethlehem": "베들레헴",
    "Nazareth": "나사렛", "Jordan": "요단", "Sinai": "시내",
    "Zion": "시온", "Hebron": "헤브론", "Chebron": "헤브론",
    "Gilead": "길르앗", "Gilad": "길르앗",
    "Samaria": "사마리아", "Galilee": "갈릴리",
    "Jericho": "여리고", "Bethel": "벧엘",
    "Gaza": "가사", "Tsidon": "시돈",
    "Corinth": "고린도", "Rome": "로마", "Athens": "아테네",
    "Antioch": "안디옥", "Ephesus": "에베소",
    # Nations/Groups
    "Philistine": "블레셋", "Amalek": "아말렉",
    "Jebusite": "여부스", "Girgashite": "기르가스",
    "Kenaanite": "가나안", "Kittite": "깃딤", "Dodanites": "도다님",
    # Individual names
    "Pharaoh": "바로", "Cham": "함",
    "Abigail": "아비가일", "Joab": "요압",
    "Caleb": "갈렙", "Boaz": "보아스",
    "Perets": "베레스", "Tamar": "다말",
    "Elijah": "엘리야", "Elisha": "엘리사",
    "Jonah": "요나", "Hosea": "호세아", "Amos": "아모스",
    "Micah": "미가", "Zephaniah": "스바냐", "Haggai": "학개",
    "Zechariah": "스가랴", "Malachi": "말라기",
    "Joel": "요엘", "Obadiah": "오바댜", "Nahum": "나훔",
    "Habakkuk": "하박국",
    # NT names
    "Stephen": "스데반", "Philip": "빌립", "Andrew": "안드레",
    "Thomas": "도마", "Bartholomew": "바돌로매",
    "Barnabas": "바나바", "Timothy": "디모데", "Titus": "디도",
    "Silas": "실라", "Apollos": "아볼로",
    "Priscilla": "브리스길라", "Aquila": "아굴라",
    "Onesimus": "오네시모", "Philemon": "빌레몬",
    "Lydia": "루디아", "Phoebe": "뵈뵈",
    "Abraham (Greek)": "아브라함",
    # More OT names
    "Jethro": "이드로", "Miriam": "미리암", "Deborah": "드보라",
    "Ruth": "룻", "Naomi": "나오미", "Hannah": "한나",
    "Samuel": "사무엘", "Eli": "엘리", "Jonathan": "요나단",
    "Absalom": "압살롬", "Amnon": "암논",
    "Bathsheba": "밧세바", "Nathan": "나단",
    "Rehoboam": "르호보암", "Jeroboam": "여로보암",
    "Ahab": "아합", "Jezebel": "이세벨",
    "Hezekiah": "히스기야", "Josiah": "요시야",
    "Esther": "에스더", "Mordecai": "모르드개",
    "Job": "욥", "Lot": "롯",
}

# English to Korean word-level translation dictionary
WORD_MAP = {
    # Basic verbs
    "be": "~이다", "is": "~이다", "are": "~이다", "was": "~이었다",
    "have": "가지다", "has": "가지다", "had": "가졌다",
    "do": "하다", "does": "하다", "did": "했다",
    "make": "만들다", "made": "만들었다", "making": "만드는",
    "go": "가다", "went": "갔다", "come": "오다", "came": "왔다",
    "get": "얻다", "got": "얻었다", "give": "주다", "gave": "주었다",
    "take": "취하다", "took": "취했다", "bring": "가져오다",
    "put": "놓다", "set": "놓다/두다",
    "say": "말하다", "said": "말했다", "speak": "말하다", "tell": "말하다",
    "see": "보다", "saw": "보았다", "look": "보다", "watch": "보다",
    "hear": "듣다", "heard": "들었다", "listen": "듣다",
    "know": "알다", "knew": "알았다", "understand": "이해하다",
    "think": "생각하다", "thought": "생각했다",
    "find": "찾다/발견하다", "found": "찾았다",
    "keep": "지키다/간직하다", "hold": "붙들다",
    "stand": "서다", "stood": "섰다", "sit": "앉다", "sat": "앉았다",
    "rise": "일어나다", "arose": "일어났다", "fall": "넘어지다",
    "run": "달리다", "walk": "걷다", "move": "움직이다",
    "turn": "돌이키다", "return": "돌아오다", "came back": "돌아오다",
    "go up": "올라가다", "go down": "내려가다",
    "send": "보내다", "call": "부르다", "cry": "외치다/울다",
    "eat": "먹다", "ate": "먹었다", "drink": "마시다", "drank": "마셨다",
    "sleep": "자다", "lie": "눕다", "rest": "쉬다",
    "live": "살다", "lived": "살았다", "die": "죽다", "died": "죽었다",
    "kill": "죽이다", "killed": "죽였다", "destroy": "멸하다",
    "fight": "싸우다", "fought": "싸웠다", "strike": "치다",
    "build": "짓다", "built": "지었다", "create": "창조하다",
    "write": "쓰다", "wrote": "썼다", "read": "읽다",
    "count": "세다", "number": "수/세다", "measure": "재다",
    "open": "열다", "opened": "열었다", "close": "닫다", "shut": "닫다",
    "enter": "들어가다", "leave": "떠나다/나가다", "depart": "떠나다",
    "cross": "건너다", "pass": "지나가다",
    "gather": "모으다", "collected": "모았다", "collect": "모으다",
    "scatter": "흩뜨리다", "spread": "퍼뜨리다",
    "rise up": "일어나다", "lift": "들어올리다",
    "carry": "나르다/지다", "bear": "낳다/지다",
    "plant": "심다", "grow": "자라다", "harvest": "수확하다",
    "sing": "노래하다", "praise": "찬양하다",
    "pray": "기도하다", "worship": "경배하다", "bow": "절하다",
    "bless": "축복하다", "curse": "저주하다",
    "love": "사랑하다", "hate": "미워하다",
    "fear": "두려워하다", "trust": "신뢰하다", "believe": "믿다",
    "repent": "회개하다", "forgive": "용서하다",
    "save": "구원하다", "redeem": "속량하다", "deliver": "구하다",
    "judge": "심판하다", "rule": "다스리다", "reign": "왕노릇하다",
    "serve": "섬기다", "work": "일하다", "labor": "수고하다",
    "command": "명하다", "obey": "순종하다",
    "swear": "맹세하다", "vow": "서원하다",
    "sanctify": "거룩하게하다", "consecrate": "성별하다",
    "anoint": "기름붓다",
    "offer": "드리다/바치다", "sacrifice": "희생제물을드리다",
    "atone": "속죄하다", "purify": "정결하게하다",
    "cleanse": "깨끗하게하다", "wash": "씻다",
    "remember": "기억하다", "forget": "잊다",
    "rejoice": "기뻐하다", "mourn": "애통하다", "weep": "울다",
    "laugh": "웃다", "shout": "외치다",
    "answer": "대답하다", "ask": "묻다", "question": "질문하다",
    "teach": "가르치다", "learn": "배우다",
    "prophesy": "예언하다", "dream": "꿈을꾸다",
    "seek": "구하다/찾다", "search": "찾다",
    "approach": "가까이오다", "draw near": "가까이가다",
    "touch": "만지다", "feel": "느끼다",
    "smell": "냄새맡다", "taste": "맛보다",
    "breathe": "호흡하다", "blow": "불다",
    "burn": "태우다", "light": "불을켜다",
    "pour": "붓다", "flow": "흐르다", "overflow": "넘치다",
    "cover": "덮다", "hide": "숨기다/숨다",
    "reveal": "드러내다", "show": "보여주다",
    "announce": "알리다", "declare": "선포하다",
    "confirm": "확인하다", "establish": "세우다",
    "inherit": "상속하다", "possess": "차지하다",
    "divide": "나누다", "separate": "분리하다",
    "join": "합하다", "unite": "연합하다",
    "add": "더하다", "increase": "증가하다",
    "decrease": "감소하다", "diminish": "줄이다",
    "fill": "채우다", "empty": "비우다",
    "complete": "완성하다", "finish": "마치다",
    "begin": "시작하다", "start": "시작하다",
    "continue": "계속하다", "persist": "지속하다",
    "wait": "기다리다", "hope": "소망하다",
    "arise": "일어나다",
    "smite": "치다", "slay": "죽이다",
    "flee": "도망가다", "pursue": "추격하다",
    "prevail": "이기다", "overcome": "극복하다",
    "strengthen": "강하게하다", "weaken": "약하게하다",
    "heal": "고치다", "cure": "치유하다",
    "bind": "묶다", "loose": "풀다",
    "cut": "자르다", "tear": "찢다",
    "break": "깨뜨리다", "shatter": "부수다",
    "melt": "녹이다", "dissolve": "녹다",
    "boil": "끓이다", "cook": "요리하다",
    "grind": "갈다", "press": "누르다",
    "throw": "던지다", "cast": "던지다",
    "shoot": "쏘다", "aim": "겨냥하다",
    "pierce": "찌르다", "wound": "상처입히다",
    "save up": "저축하다", "store": "저장하다",
    "sell": "팔다", "buy": "사다",
    "pay": "갚다", "lend": "빌려주다",
    "borrow": "빌리다", "steal": "훔치다",
    "swallow": "삼키다", "spit": "뱉다",
    "vomit": "토하다", "spit out": "뱉다",
    "shine": "빛나다", "gleam": "빛나다",
    "appear": "나타나다", "vanish": "사라지다",
    "ascend": "올라가다", "descend": "내려가다",
    "ride": "타다", "sail": "항해하다",
    "plow": "밭갈다", "sow": "씨뿌리다",
    "reap": "거두다", "thresh": "타작하다",
    "bake": "굽다", "brew": "양조하다",
    "weave": "짜다", "spin": "실잣다",
    "build up": "세우다",
    "tear down": "허물다", "demolish": "무너뜨리다",
    "engrave": "새기다", "carve": "조각하다",
    "stamp": "도장찍다", "seal": "인치다",
    "string": "줄잇다",
    "dwell": "거하다", "abide": "머물다",
    "sojourn": "나그네살다", "wander": "방랑하다",
    "camp": "진치다", "encamp": "진치다",
    "march": "행군하다", "advance": "나아가다",
    "surround": "둘러싸다", "besiege": "포위하다",
    "capture": "사로잡다", "take captive": "포로로잡다",
    "release": "놓아주다", "free": "자유하게하다",
    "redeem": "속량하다",
    "ransom": "속전내다",
    "punish": "벌하다", "discipline": "징계하다",
    "rebuke": "꾸짖다", "reprove": "책망하다",
    "condemn": "정죄하다", "acquit": "무죄방면하다",
    "vindicate": "변호하다", "plead": "변호하다",
    "testify": "증언하다", "witness": "증인이되다",
    "covenant": "언약하다",
    "appoint": "임명하다", "choose": "선택하다",
    "elect": "선택하다", "reject": "거절하다",
    "forsake": "버리다", "abandon": "저버리다",
    "spare": "살려주다", "pity": "불쌍히여기다",
    "comfort": "위로하다", "console": "위로하다",
    "grieve": "슬퍼하다", "sorrow": "슬퍼하다",
    "tremble": "떨다", "shake": "흔들다",
    "stumble": "비틀거리다",
    "kneel": "무릎꿇다",
    "stretch": "뻗다/펴다",
    "reach": "뻗다",
    "pull": "당기다", "push": "밀다",
    "drag": "끌다",
    "roll": "굴리다",
    "leap": "뛰다", "jump": "뛰어오르다",
    "swim": "수영하다",
    "sink": "가라앉다",
    "float": "떠다니다",
    "sprinkle": "뿌리다", "scatter": "흩뿌리다",
    "anoint": "기름붓다",
    "smear": "바르다", "spread": "펴바르다",
    "wrap": "싸다",
    "clothe": "입히다", "dress": "옷입다",
    "strip": "벗기다", "undress": "벗다",
    "arm": "무장하다",

    # Nouns - People
    "man": "사람/남자", "woman": "여자", "person": "사람",
    "child": "아이", "infant": "아기", "boy": "소년", "girl": "소녀",
    "youth": "청년", "young man": "청년", "elder": "장로",
    "father": "아버지", "mother": "어머니", "son": "아들",
    "daughter": "딸", "brother": "형제", "sister": "자매",
    "husband": "남편", "wife": "아내", "widow": "과부",
    "servant": "종", "slave": "노예", "master": "주인",
    "king": "왕", "queen": "왕비", "prince": "왕자", "princess": "공주",
    "priest": "제사장", "prophet": "선지자", "apostle": "사도",
    "judge": "재판관", "leader": "지도자", "commander": "지휘관",
    "warrior": "용사", "soldier": "군인",
    "people": "백성", "nation": "민족", "tribe": "지파",
    "enemy": "원수", "foe": "원수",
    "stranger": "나그네", "foreigner": "외국인",
    "neighbor": "이웃", "friend": "친구",
    "shepherd": "목자", "farmer": "농부", "builder": "건축자",

    # Nouns - God/Religion
    "God": "하나님", "LORD": "여호와", "Lord": "주",
    "Jehovah": "여호와", "Yahweh": "야훼",
    "Spirit": "영", "Holy Spirit": "성령",
    "angel": "천사", "demon": "귀신", "devil": "마귀",
    "temple": "성전", "tabernacle": "성막", "tent": "장막",
    "altar": "제단", "ark": "궤", "covenant": "언약",
    "law": "율법", "commandment": "계명", "ordinance": "규례",
    "statutes": "규례", "testimony": "증거",
    "sacrifice": "희생제물", "offering": "헌물", "burnt offering": "번제",
    "sin offering": "속죄제", "guilt offering": "속건제",
    "peace offering": "화목제", "wave offering": "요제",
    "tithe": "십일조", "firstfruits": "첫열매",
    "holy": "거룩한", "holiness": "거룩함", "sanctity": "거룩함",
    "blessing": "축복", "curse": "저주",
    "prayer": "기도", "vow": "서원",
    "salvation": "구원", "redemption": "속량",
    "atonement": "속죄", "forgiveness": "용서",
    "grace": "은혜", "mercy": "자비", "compassion": "긍휼",
    "love": "사랑", "faithfulness": "신실함",
    "truth": "진리", "righteousness": "의/공의",
    "justice": "공의", "peace": "평강",
    "glory": "영광", "honor": "존귀",
    "faith": "믿음", "hope": "소망",
    "wisdom": "지혜", "knowledge": "지식", "understanding": "명철",
    "power": "능력", "strength": "힘", "might": "힘",
    "wrath": "진노", "anger": "분노",
    "sin": "죄", "iniquity": "죄악", "transgression": "허물",
    "repentance": "회개", "redemption": "속량",
    "gospel": "복음", "resurrection": "부활",
    "baptism": "세례", "cross": "십자가",
    "church": "교회", "synagogue": "회당",
    "kingdom": "나라/왕국", "throne": "보좌",
    "eternal": "영원한", "eternity": "영원",
    "heaven": "하늘/천국", "hell": "지옥", "earth": "땅",
    "life": "생명", "death": "죽음", "soul": "영혼",
    "spirit": "영", "flesh": "육체", "body": "몸",
    "heart": "마음", "mind": "생각/마음",

    # Nouns - Nature/Geography
    "land": "땅", "ground": "땅/지면", "soil": "토양",
    "sea": "바다", "river": "강", "water": "물", "stream": "시내",
    "lake": "호수", "pond": "못",
    "sky": "하늘", "cloud": "구름", "rain": "비", "snow": "눈",
    "wind": "바람", "storm": "폭풍", "thunder": "천둥",
    "fire": "불", "flame": "불꽃", "smoke": "연기",
    "sun": "태양", "moon": "달", "star": "별",
    "mountain": "산", "hill": "언덕", "valley": "골짜기",
    "plain": "평원", "desert": "사막", "wilderness": "광야",
    "forest": "숲", "wood": "나무/숲",
    "tree": "나무", "branch": "가지", "leaf": "잎",
    "fruit": "열매", "seed": "씨/씨앗", "flower": "꽃",
    "grass": "풀", "weed": "잡초",
    "rock": "바위", "stone": "돌", "sand": "모래",
    "dust": "티끌", "clay": "진흙", "mud": "진흙",
    "gold": "금", "silver": "은", "bronze": "놋",
    "iron": "철", "copper": "구리",
    "city": "성/도시", "village": "마을", "house": "집",
    "gate": "문/성문", "wall": "성벽/벽",
    "road": "길", "path": "길", "way": "길",
    "field": "들/밭", "garden": "동산", "vineyard": "포도원",

    # Nouns - Animals
    "ox": "소", "cow": "암소", "bull": "황소",
    "sheep": "양", "lamb": "어린양", "goat": "염소",
    "horse": "말", "donkey": "나귀", "mule": "노새",
    "camel": "낙타", "pig": "돼지",
    "lion": "사자", "bear": "곰", "wolf": "늑대",
    "fox": "여우", "dog": "개",
    "snake": "뱀", "serpent": "뱀",
    "eagle": "독수리", "dove": "비둘기", "sparrow": "참새",
    "fish": "물고기",
    "locust": "메뚜기", "bee": "벌",

    # Body parts
    "head": "머리", "face": "얼굴", "eye": "눈", "ear": "귀",
    "nose": "코", "mouth": "입", "tongue": "혀", "tooth": "이",
    "neck": "목", "shoulder": "어깨", "arm": "팔", "hand": "손",
    "finger": "손가락", "thumb": "엄지",
    "chest": "가슴", "back": "등", "belly": "배",
    "leg": "다리", "foot": "발", "toe": "발가락",
    "blood": "피", "bone": "뼈", "flesh": "살/육체",
    "skin": "피부", "hair": "머리카락",
    "womb": "태/자궁", "breast": "가슴",
    "liver": "간", "kidney": "신장/콩팥",
    "heart (organ)": "심장",

    # Adjectives
    "good": "좋은", "bad": "나쁜", "evil": "악한",
    "great": "큰/위대한", "small": "작은", "little": "작은",
    "many": "많은", "few": "적은", "all": "모든",
    "first": "첫째", "last": "마지막", "next": "다음",
    "new": "새로운", "old": "오래된",
    "young": "젊은", "old (age)": "늙은",
    "strong": "강한", "weak": "약한",
    "holy": "거룩한", "clean": "깨끗한", "unclean": "부정한",
    "pure": "순수한", "righteous": "의로운",
    "wise": "지혜로운", "foolish": "어리석은",
    "rich": "부유한", "poor": "가난한",
    "alive": "살아있는", "dead": "죽은",
    "high": "높은", "low": "낮은",
    "near": "가까운", "far": "먼",
    "right": "오른쪽/바른", "left": "왼쪽",
    "true": "참된", "false": "거짓된",
    "faithful": "신실한", "unfaithful": "불신실한",
    "blessed": "복받은", "cursed": "저주받은",
    "beautiful": "아름다운", "ugly": "추한",
    "white": "흰", "black": "검은", "red": "붉은",
    "bright": "밝은", "dark": "어두운",
    "heavy": "무거운", "light (weight)": "가벼운",
    "hard": "단단한", "soft": "부드러운",
    "sharp": "날카로운", "dull": "무딘",
    "long": "긴", "short": "짧은",
    "wide": "넓은", "narrow": "좁은",
    "deep": "깊은", "shallow": "얕은",
    "full": "가득한", "empty": "빈",
    "open": "열린", "closed": "닫힌",
    "whole": "온전한", "complete": "완전한",
    "broken": "깨진", "whole": "전체",
    "naked": "벌거벗은", "clothed": "옷입은",
    "sick": "병든", "healthy": "건강한",
    "lame": "저는", "blind": "맹인의",
    "deaf": "귀머거리의", "mute": "말못하는",
    "pregnant": "임신한", "barren": "불임의",
    "separate": "분리된", "together": "함께",
    "alone": "혼자", "only": "오직",

    # Numbers
    "one": "하나", "two": "둘", "three": "셋",
    "four": "넷", "five": "다섯", "six": "여섯",
    "seven": "일곱", "eight": "여덟", "nine": "아홉",
    "ten": "열", "twenty": "스물", "thirty": "서른",
    "forty": "마흔", "fifty": "쉰", "sixty": "예순",
    "seventy": "일흔", "eighty": "여든", "hundred": "백",
    "thousand": "천", "ten thousand": "만",
    "first": "첫째", "second": "둘째", "third": "셋째",
    "fourth": "넷째", "fifth": "다섯째", "sixth": "여섯째",
    "seventh": "일곱째",

    # Time
    "day": "날/일", "night": "밤", "morning": "아침",
    "evening": "저녁", "noon": "정오",
    "year": "해/년", "month": "달/월", "week": "주간",
    "hour": "시", "moment": "순간",
    "today": "오늘", "yesterday": "어제", "tomorrow": "내일",
    "now": "지금", "then": "그때", "forever": "영원히",
    "before": "전에", "after": "후에",
    "always": "항상", "never": "결코~않다",
    "soon": "곧", "already": "이미",
    "still": "여전히", "yet": "아직",
    "early": "일찍", "late": "늦게",
    "season": "계절/때", "time": "때",
    "beginning": "시작/처음", "end": "끝",

    # Abstract nouns
    "word": "말씀/말", "voice": "소리/목소리",
    "name": "이름", "fame": "명성",
    "way": "길/방법", "manner": "방식",
    "work": "일/작품", "deed": "행위",
    "purpose": "목적", "plan": "계획",
    "judgment": "심판", "punishment": "형벌",
    "reward": "상", "inheritance": "유산",
    "burden": "짐/부담", "task": "임무",
    "promise": "약속", "oath": "맹세",
    "sign": "표/징표", "wonder": "이적",
    "miracle": "기적",
    "dream": "꿈", "vision": "환상",
    "prophecy": "예언",
    "enemy": "원수", "war": "전쟁",
    "peace": "평화/평강", "rest": "안식",
    "joy": "기쁨", "happiness": "행복",
    "sorrow": "슬픔", "grief": "비탄",
    "fear": "두려움", "terror": "공포",
    "pride": "교만", "humility": "겸손",
    "anger": "분노", "wrath": "진노",
    "patience": "인내", "longsuffering": "오래참음",
    "doubt": "의심", "confusion": "혼란",
    "darkness": "어둠", "shadow": "그늘",
    "light": "빛", "brightness": "밝음",
    "breath": "숨/호흡", "life breath": "생기",
    "power": "능력/권능", "authority": "권세",
    "glory": "영광", "majesty": "위엄",
    "abundance": "풍성함", "fullness": "충만함",
    "lack": "부족", "need": "필요",
    "pride": "자랑/교만",

    # Prepositions/conjunctions/particles
    "the": "(관사)", "a": "(부정관사)", "an": "(부정관사)",
    "and": "그리고", "but": "그러나", "or": "또는",
    "if": "만약", "then": "그러면", "because": "왜냐하면",
    "for": "~을 위하여", "so that": "~하기 위하여",
    "in": "~안에", "on": "~위에", "at": "~에",
    "from": "~에서/~로부터", "to": "~에게/~으로",
    "with": "~와 함께", "without": "~없이",
    "before": "~앞에/~전에", "after": "~후에",
    "above": "~위에", "below": "~아래에",
    "beside": "~옆에", "among": "~가운데",
    "between": "~사이에", "through": "~을 통하여",
    "by": "~에 의해", "according to": "~에 따라",
    "against": "~에 대항하여", "for": "~을 위해",
    "as": "~처럼/~로서", "like": "~처럼",
    "not": "아니/~않다", "no": "아니",
    "yes": "예/그렇다",
    "who": "누구", "what": "무엇", "where": "어디",
    "when": "언제", "why": "왜", "how": "어떻게",
    "which": "어느/어떤", "that": "저것/~라고",
    "this": "이것", "these": "이것들",
    "that": "저것", "those": "저것들",
    "here": "여기", "there": "거기",
    "thus": "이와 같이", "therefore": "그러므로",
    "also": "또한", "too": "역시",
    "only": "오직", "even": "심지어",
    "very": "매우", "quite": "상당히",
    "again": "다시", "once": "한번",
    "together": "함께", "apart": "따로",
    "indeed": "실로", "truly": "진실로",
    "behold": "보라!", "lo": "보라!",

    # Common phrases
    "be firm": "확고하다/아멘", "be established": "세워지다",
    "be complete": "완전하다", "be perfect": "온전하다",
    "be strong": "강하다", "be weak": "약하다",
    "be holy": "거룩하다", "be clean": "깨끗하다",
    "be unclean": "부정하다", "be righteous": "의롭다",
    "be guilty": "죄있다", "be innocent": "무죄이다",
    "be born": "태어나다", "be dead": "죽다",
    "be found": "발견되다", "be lost": "잃어버리다",
    "be known": "알려지다", "be hidden": "숨겨지다",
    "be called": "불리다", "be named": "이름지어지다",
    "be heard": "들리다", "be seen": "보이다",
    "be done": "행해지다", "be made": "만들어지다",
    "be written": "기록되다",
    "often untranslated": "(번역 불필요)", "[indicates potential]": "(가능성 표시)",
    "direct object marker": "(목적어 표시)", "definite article": "(관사)",
    "relative pronoun": "(관계대명사)", "conjunction": "(접속사)",
    "preposition": "(전치사)", "interjection": "(감탄사)",
    "particle": "(조사)", "interrogative": "(의문사)",
    "negative particle": "(부정 조사)", "affirmative": "(긍정 표시)",
}

# Full English phrase to Korean mapping for common multi-word meanings
PHRASE_MAP = {
    # Common phrases in Strong's
    "father": "아버지", "Father": "아버지",
    "mother": "어머니", "Mother": "어머니",
    "son": "아들", "Son": "아들",
    "daughter": "딸",
    "king": "왕", "King": "왕",
    "God": "하나님",
    "LORD": "여호와", "lord": "주",
    "land": "땅", "earth": "땅/지구",
    "people": "백성",
    "house": "집",
    "water": "물",
    "fire": "불",
    "day": "날/일",
    "name": "이름",
    "word": "말씀",
    "peace": "평강",
    "love": "사랑",
    "heart": "마음",
    "hand": "손",
    "eye": "눈",
    "mouth": "입",
    "head": "머리",
    "face": "얼굴",
    "voice": "소리",
    "way": "길",
    "good": "좋은",
    "evil": "악한",
    "great": "큰",
    "holy": "거룩한",
    "life": "생명",
    "death": "죽음",
    "glory": "영광",
    "grace": "은혜",
    "mercy": "자비",
    "truth": "진리",
    "light": "빛",
    "darkness": "어둠",
    "strength": "힘",
    "power": "능력",
    "wisdom": "지혜",
    "righteousness": "의/공의",
    "salvation": "구원",
    "blessing": "축복",
    "sin": "죄",
    "blood": "피",
    "spirit": "영",
    "soul": "영혼",
    "flesh": "육체",
    "body": "몸",
    "covenant": "언약",
    "law": "율법",
    "temple": "성전",
    "altar": "제단",
    "sacrifice": "희생제물",
    "prayer": "기도",
    "faith": "믿음",
    "hope": "소망",
    "joy": "기쁨",
    "peace": "평강",
    "rest": "안식",
    "war": "전쟁",
    "sword": "칼",
    "gold": "금",
    "silver": "은",
    "bread": "빵/떡",
    "wine": "포도주",
    "oil": "기름",
    "sheep": "양",
    "ox": "소",
    "horse": "말",
    "city": "성/도시",
    "gate": "문",
    "road": "길",
    "mountain": "산",
    "river": "강",
    "sea": "바다",
    "sky": "하늘",
    "cloud": "구름",
    "rain": "비",
    "storm": "폭풍",
    "night": "밤",
    "morning": "아침",
    "evening": "저녁",
    "year": "해/년",
    "month": "달",
    "time": "때",
    "eternity": "영원",
    "forever": "영원히",
    "beginning": "시작",
    "end": "끝",
    "all": "모든",
    "many": "많은",
    "few": "적은",
    "one": "하나",
    "first": "첫째",
    "last": "마지막",
    "together": "함께",
    "alone": "혼자",
    "now": "지금",
    "then": "그때",
    "always": "항상",
    "never": "결코",
    "also": "또한",
    "only": "오직",
    "very": "매우",
    "again": "다시",
    "still": "여전히",
    "behold": "보라!",
    "amen": "아멘",
    "hallelujah": "할렐루야",
    "selah": "셀라",
    "sabbath": "안식일",
    "passover": "유월절",
    "pentecost": "오순절",
    "tabernacles": "초막절",
    "atonement": "속죄일",
    "jubilee": "희년",
    "firstborn": "장자",
    "first-born": "장자",
    "prophet": "선지자",
    "priest": "제사장",
    "angel": "천사",
    "army": "군대",
    "battle": "전투",
    "camp": "진영",
    "ark": "궤",
    "throne": "보좌",
    "crown": "왕관",
    "scepter": "홀",
    "rod": "지팡이/막대기",
    "staff": "지팡이",
    "shield": "방패",
    "bow": "활",
    "arrow": "화살",
    "spear": "창",
    "helmet": "투구",
    "armor": "갑옷",
    "linen": "세마포",
    "purple": "자주색",
    "scarlet": "홍색",
    "blue": "청색",
    "white": "흰색",
    "black": "검은색",
    "red": "붉은색",
    "green": "녹색",
    "cedar": "백향목",
    "olive": "올리브", "olive tree": "감람나무",
    "fig": "무화과", "fig tree": "무화과나무",
    "vine": "포도나무", "grape": "포도",
    "wheat": "밀", "barley": "보리",
    "salt": "소금", "honey": "꿀",
    "milk": "젖/우유", "butter": "버터",
    "incense": "향", "myrrh": "몰약",
    "frankincense": "유향",
    "river": "강",
    "brook": "시내",
    "fountain": "샘",
    "well": "우물",
    "tower": "망대/탑",
    "wall": "성벽",
    "field": "밭",
    "garden": "동산",
    "wilderness": "광야",
    "desert": "광야/사막",
    "valley": "골짜기",
    "hill": "언덕",
    "plain": "평야",
    "island": "섬",
    "shore": "해변",
    "east": "동쪽", "west": "서쪽",
    "north": "북쪽", "south": "남쪽",
    "above": "위", "below": "아래",
    "right": "오른쪽", "left": "왼쪽",
    "inside": "안", "outside": "밖",
    "middle": "가운데", "center": "중심",
    "corner": "모퉁이",
    "border": "경계",
    "neighbor": "이웃",
    "stranger": "나그네",
    "widow": "과부", "orphan": "고아",
    "poor": "가난한자", "needy": "궁핍한자",
    "rich": "부자", "wealthy": "부유한자",
    "wise": "지혜로운자",
    "fool": "어리석은자",
    "sinner": "죄인",
    "righteous": "의인",
    "wicked": "악인",
    "humble": "겸손한자",
    "proud": "교만한자",
    "just": "공의로운",
    "unjust": "불의한",
    "faithful": "신실한",
    "unfaithful": "불신실한",
    "pure": "순수한",
    "impure": "불순한",
    "holy": "거룩한",
    "profane": "속된",
    "sacred": "신성한",
    "eternal": "영원한",
    "mortal": "죽을수밖에없는",
    "immortal": "불멸의",
    "born": "태어난",
    "dead": "죽은",
    "alive": "살아있는",
    "strong": "강한",
    "weak": "약한",
    "hard": "굳은",
    "soft": "부드러운",
    "sharp": "날카로운",
    "dull": "무딘",
    "long": "긴",
    "short": "짧은",
    "wide": "넓은",
    "narrow": "좁은",
    "deep": "깊은",
    "shallow": "얕은",
    "thick": "두꺼운",
    "thin": "얇은",
    "heavy": "무거운",
    "light": "가벼운",
    "warm": "따뜻한",
    "cold": "차가운",
    "hot": "뜨거운",
    "dry": "건조한",
    "wet": "젖은",
    "empty": "빈",
    "full": "가득한",
    "complete": "완전한",
    "broken": "부서진",
    "new": "새로운",
    "old": "오래된",
    "ancient": "고대의",
    "young": "젊은",
    "perfect": "완전한",
    "blameless": "흠없는",
    "upright": "정직한",
    "crooked": "굽은",
    "straight": "곧은",
    "smooth": "매끄러운",
    "rough": "거친",
    "open": "열린",
    "hidden": "숨겨진",
    "known": "알려진",
    "unknown": "알려지지않은",
    "visible": "보이는",
    "invisible": "보이지않는",
    "written": "기록된",
    "spoken": "말해진",
    "heard": "들린",
    "seen": "보여진",
    "given": "주어진",
    "taken": "취해진",
    "sent": "보내진",
    "called": "부름받은",
    "chosen": "선택된",
    "rejected": "거절된",
    "exalted": "높여진",
    "humbled": "낮아진",
    "saved": "구원받은",
    "lost": "잃어버린",
    "found": "발견된",
    "gathered": "모여진",
    "scattered": "흩어진",
    "built": "세워진",
    "destroyed": "파괴된",
    "born": "태어난",
    "created": "창조된",
    "formed": "형성된",
    "made": "만들어진",
    "appointed": "임명된",
    "ordained": "세움받은",
    "consecrated": "성별된",
    "anointed": "기름부음받은",
    "blessed": "축복받은",
    "cursed": "저주받은",
    "forgiven": "용서받은",
    "condemned": "정죄된",
    "justified": "의롭다함받은",
    "sanctified": "성화된",
    "glorified": "영화롭게된",
    "redeemed": "속량된",
    "ransomed": "대속된",
    "set free": "자유하게된",
    "delivered": "구원된",
    "healed": "치유된",
    "restored": "회복된",
    "renewed": "새롭게된",
    "changed": "변화된",
    "transformed": "변형된",
    "filled": "채워진",
    "emptied": "비워진",
    "cleansed": "정결케된",
    "purified": "순수하게된",
    "refined": "단련된",
    "tested": "시험된",
    "proved": "증명된",
    "confirmed": "확인된",
    "established": "세워진",
    "set apart": "구별된",
    "devoted": "헌신된",
    "dedicated": "드려진",
    "offered": "제물로드려진",
    "sacrificed": "희생된",
    "atoned": "속죄된",
    "covered": "덮인",
    "sealed": "인쳐진",
    "marked": "표시된",
    "numbered": "세어진",
    "registered": "등록된",
    "recorded": "기록된",
    "inscribed": "새겨진",
    "engraved": "조각된",
    "proclaimed": "선포된",
    "announced": "알려진",
    "declared": "선언된",
    "revealed": "드러난",
    "hidden": "숨겨진",
    "concealed": "감추어진",
    "opened": "열린",
    "closed": "닫힌",
    "shut": "닫힌",
    "bound": "묶인",
    "loosed": "풀린",
    "freed": "자유해진",
    "released": "놓인",
    "captured": "잡힌",
    "imprisoned": "투옥된",
    "chained": "사슬에묶인",
    "enslaved": "노예된",
    "oppressed": "억압된",
    "burdened": "짐진",
    "troubled": "괴로운",
    "afflicted": "고난받은",
    "tried": "시험받은",
    "persecuted": "박해받은",
    "killed": "죽임당한",
    "slain": "죽임당한",
    "martyred": "순교한",
    "alive again": "다시살아난",
    "resurrected": "부활한",
    "raised": "일으킴받은",
    "ascended": "올라간",
    "descended": "내려온",
    "returned": "돌아온",
    "coming again": "다시오시는",
    "expected": "기대되는",
    "promised": "약속된",
    "fulfilled": "성취된",
    "completed": "완성된",
    "accomplished": "이루어진",
    "finished": "끝마쳐진",
    "ended": "끝난",
    "ended": "끝난",
}

def translate_english_to_korean(english_str, strongs_key=""):
    """Translate an English Strong's meaning to Korean."""
    if not english_str:
        return "(의미없음)"

    s = english_str.strip()

    # Check proper names first (exact match)
    if s in PROPER_NAMES:
        return PROPER_NAMES[s]

    # Check full phrase map
    if s in PHRASE_MAP:
        return PHRASE_MAP[s]

    # Check word map
    if s.lower() in WORD_MAP:
        return WORD_MAP[s.lower()]

    if s in WORD_MAP:
        return WORD_MAP[s]

    # Now handle more complex translations with heuristics
    s_lower = s.lower()

    # Specific pattern matching
    return translate_complex(s, s_lower, strongs_key)


def translate_complex(s, s_lower, strongs_key=""):
    """Handle complex translation cases."""

    # Handle "be + adjective/state" patterns
    if s_lower.startswith("be "):
        rest = s[3:]
        rest_lower = rest.lower()
        be_map = {
            "firm": "확고하다/아멘", "established": "세워지다",
            "complete": "완전하다", "perfect": "온전하다",
            "strong": "강하다", "weak": "약하다",
            "holy": "거룩하다", "clean": "깨끗하다",
            "unclean": "부정하다", "righteous": "의롭다",
            "guilty": "죄있다", "innocent": "무죄이다",
            "born": "태어나다", "dead": "죽다",
            "found": "발견되다", "lost": "잃어버리다",
            "known": "알려지다", "hidden": "숨겨지다",
            "called": "불리다", "named": "이름지어지다",
            "good": "좋다", "bad": "나쁘다", "evil": "악하다",
            "great": "크다", "small": "작다",
            "new": "새롭다", "old": "오래되다",
            "high": "높다", "low": "낮다",
            "near": "가깝다", "far": "멀다",
            "full": "가득하다", "empty": "비다",
            "open": "열리다", "closed": "닫히다",
            "alive": "살아있다", "present": "있다",
            "sick": "병들다", "well": "낫다/좋다",
            "sorry": "슬퍼하다", "glad": "기뻐하다",
            "afraid": "두려워하다", "bold": "담대하다",
            "humble": "겸손하다", "proud": "교만하다",
            "quiet": "조용하다", "still": "고요하다",
            "swift": "빠르다", "slow": "느리다",
            "wise": "지혜롭다", "foolish": "어리석다",
            "rich": "부유하다", "poor": "가난하다",
            "pure": "순수하다", "faithful": "신실하다",
            "merciful": "자비롭다", "gracious": "은혜롭다",
            "patient": "인내하다", "angry": "분노하다",
            "scattered": "흩어지다", "gathered": "모이다",
            "bald": "대머리이다", "smooth": "매끄럽다",
            "sharp": "날카롭다", "dull": "무디다",
            "bright": "밝다", "dark": "어둡다",
            "hard": "단단하다", "soft": "부드럽다",
            "long": "길다", "short": "짧다",
            "wide": "넓다", "narrow": "좁다",
            "deep": "깊다", "shallow": "얕다",
            "heavy": "무겁다", "light": "가볍다",
            "white": "희다", "black": "검다", "red": "붉다",
            "warm": "따뜻하다", "cold": "차갑다", "hot": "뜨겁다",
            "dry": "건조하다", "wet": "젖다",
            "straight": "곧다", "crooked": "굽다",
            "at rest": "안식하다", "in peace": "평안하다",
            "active": "활동하다", "passive": "수동적이다",
            "secure": "안전하다", "troubled": "괴롭다",
            "distressed": "고통받다", "at ease": "편안하다",
            "anointed": "기름부음받다", "blessed": "축복받다",
            "cursed": "저주받다", "bound": "묶이다",
            "loosed": "풀리다", "free": "자유하다",
            "saved": "구원받다", "lost (state)": "잃어버리다",
            "redeemed": "속량받다", "ransomed": "대속받다",
            "healed": "치유받다", "restored": "회복되다",
            "renewed": "새롭게되다", "transformed": "변화되다",
            "glorified": "영화롭게되다", "humbled": "낮아지다",
            "exalted": "높아지다",
            "first": "첫째이다", "last": "마지막이다",
            "chief": "으뜸이다", "head": "머리이다",
            "in front": "앞에있다", "behind": "뒤에있다",
            "at hand": "가까이있다",
            "dismayed": "낙담하다", "confused": "혼란스럽다",
            "astounded": "놀라다", "amazed": "놀라다",
            "terrified": "두려워하다", "bold": "담대하다",
            "cowardly": "겁쟁이이다",
            "complete": "완전하다", "whole": "온전하다",
            "lacking": "부족하다", "wanting": "원하다",
            "satisfied": "만족하다", "hungry": "배고프다",
            "thirsty": "목마르다", "full": "배부르다",
            "tired": "피곤하다", "rested": "쉬다",
            "awake": "깨어있다", "asleep": "잠자다",
            "upright": "정직하다", "perverse": "비뚤어지다",
            "abundant": "풍성하다", "scarce": "부족하다",
            "mighty": "강하다/능력있다",
            "noble": "고귀하다", "base": "천하다",
            "honored": "존귀히여김받다", "despised": "멸시받다",
            "remembered": "기억되다", "forgotten": "잊혀지다",
            "forgiven": "용서받다", "guilty": "죄있다",
            "justified": "의롭다함받다", "condemned": "정죄받다",
            "at peace": "평화롭다", "at war": "전쟁중이다",
            "prosperous": "번성하다", "destitute": "궁핍하다",
            "successful": "성공하다", "failed": "실패하다",
            "victorious": "승리하다", "defeated": "패배하다",
        }
        if rest_lower in be_map:
            return be_map[rest_lower]
        # Try to translate the rest word
        if rest_lower in WORD_MAP:
            return f"{WORD_MAP[rest_lower]}(상태)"
        if rest in PHRASE_MAP:
            return f"{PHRASE_MAP[rest]}(상태)"

    # Handle "to + verb" patterns (infinitive)
    if s_lower.startswith("to "):
        rest = s[3:]
        rest_lower = rest.lower()
        if rest_lower in WORD_MAP:
            return WORD_MAP[rest_lower]
        if rest in PHRASE_MAP:
            return PHRASE_MAP[rest]

    # Handle compound words with "-"
    if "-" in s and not s.startswith("-") and not s.endswith("-"):
        parts = s.split("-")
        if len(parts) == 2:
            p1, p2 = parts[0].strip(), parts[1].strip()
            p1l, p2l = p1.lower(), p2.lower()
            compound_map = {
                ("first", "born"): "장자", ("first-born", ""): "장자",
                ("burnt", "offering"): "번제", ("sin", "offering"): "속죄제",
                ("peace", "offering"): "화목제", ("guilt", "offering"): "속건제",
                ("wave", "offering"): "요제", ("drink", "offering"): "전제",
                ("meal", "offering"): "소제", ("grain", "offering"): "소제",
                ("high", "priest"): "대제사장",
                ("holy", "place"): "성소", ("most", "holy"): "지성소",
                ("holy", "spirit"): "성령",
                ("son", "in-law"): "사위", ("daughter", "in-law"): "며느리",
                ("well", "being"): "안녕", ("well", "doing"): "선행",
                ("long", "suffering"): "오래참음",
                ("self", "control"): "절제",
                ("over", "seer"): "감독",
                ("fore", "father"): "선조",
                ("fore", "skin"): "포피",
                ("birth", "right"): "장자권",
                ("blood", "shed"): "피흘림",
            }
            if (p1l, p2l) in compound_map:
                return compound_map[(p1l, p2l)]
            # Try individual parts
            t1 = WORD_MAP.get(p1l) or PHRASE_MAP.get(p1) or PROPER_NAMES.get(p1) or translate_single_word(p1)
            t2 = WORD_MAP.get(p2l) or PHRASE_MAP.get(p2) or PROPER_NAMES.get(p2) or translate_single_word(p2)
            if t1 and t2 and t1 != p1 and t2 != p2:
                return f"{t1}/{t2}"
            elif t1 and t1 != p1:
                return t1

    # Handle possessive "of" constructions
    if " of " in s_lower:
        parts = s.split(" of ")
        if len(parts) == 2:
            p1, p2 = parts[0].strip(), parts[1].strip()
            of_map = {
                "father of": "아버지", "son of": "아들", "daughter of": "딸",
                "house of": "집", "city of": "도시", "land of": "땅",
                "book of": "책", "word of": "말씀",
                "spirit of": "영", "son of god": "하나님의아들",
                "day of": "날", "time of": "때",
            }
            p1l = p1.lower()
            if p1l + " of" in of_map:
                pass  # handle below
            # Check if it's a name+of+name construction
            if p2 in PROPER_NAMES or p1 in PROPER_NAMES:
                t1 = PROPER_NAMES.get(p1) or WORD_MAP.get(p1.lower()) or PHRASE_MAP.get(p1) or p1
                t2 = PROPER_NAMES.get(p2) or WORD_MAP.get(p2.lower()) or PHRASE_MAP.get(p2) or p2
                return f"{t2}의 {t1}"

    # Handle "(place/person) name" patterns - detect proper names by capitalization
    if s and s[0].isupper() and " " not in s:
        # Single capitalized word - likely a proper name
        if s in PROPER_NAMES:
            return PROPER_NAMES[s]
        # Try common suffix patterns for OT names
        return translate_proper_name(s)

    # Handle multi-word proper names
    words = s.split()
    if words and words[0][0].isupper() if words[0] else False:
        # Could be a proper name
        if s in PROPER_NAMES:
            return PROPER_NAMES[s]
        # Check if all words are capitalized (proper name phrase)
        if all(w[0].isupper() for w in words if w):
            return translate_proper_name(s)

    # Try to translate word by word
    return translate_word_by_word(s, s_lower)


def translate_proper_name(name):
    """Transliterate or translate a proper name to Korean."""
    # Check exact matches first
    if name in PROPER_NAMES:
        return PROPER_NAMES[name]

    # Common name patterns with known endings
    known_prefixes = {
        "Ab": "아비", "Abi": "아비", "Ach": "아크", "Ach": "아크",
        "Ad": "아드", "Ag": "아그", "Ah": "아하", "Ai": "아이",
        "Ak": "아크", "Al": "알", "Am": "암", "An": "아n",
        "Ar": "아르", "As": "아사", "Az": "아자",
        "Ba": "바", "Be": "베", "Ben": "벤", "Bi": "비",
        "Bo": "보", "Buz": "부스",
        "Ca": "카", "Ch": "크",
        "Da": "다", "Di": "디", "Do": "도",
        "El": "엘", "En": "엔", "Er": "에르",
        "Ga": "가", "Ge": "게", "Gi": "기", "Go": "고",
        "Ha": "하", "He": "헤", "Hi": "히", "Ho": "호", "Hu": "후",
        "Ib": "이브", "Id": "이드", "Ij": "이",
        "Ja": "야", "Je": "예", "Ji": "이",
        "Jo": "요", "Ju": "유",
        "Ka": "카", "Ke": "케", "Ki": "기",
        "La": "라", "Le": "레", "Li": "리",
        "Ma": "마", "Me": "메", "Mi": "미",
        "Na": "나", "Ne": "느", "Ni": "니",
        "Ob": "오바", "Od": "오드", "Om": "옴",
        "Pa": "바", "Pe": "베", "Ph": "브",
        "Ra": "라", "Re": "르", "Ri": "리", "Ru": "루",
        "Sa": "사", "Se": "세", "Sh": "스/시",
        "Si": "시", "So": "소",
        "Ta": "다", "Te": "데", "Ti": "디", "To": "도", "Tu": "두",
        "Ur": "우르", "Uz": "우스",
        "Za": "사", "Ze": "스", "Zi": "지", "Zo": "조",
        "Ts": "차", "Tz": "차",
    }

    # Return transliteration attempts for less common names
    # For now, just return the name with a Korean marker that it's a proper name
    # Using common Korean Bible transliteration patterns

    # Check some common pattern transformations
    name_transforms = {
        # Suffix patterns
        "iah": "야", "jah": "야", "ah": "아",
        "el": "엘", "al": "알",
        "im": "임", "am": "암",
        "on": "온", "an": "안",
        "ur": "르", "or": "오르",
        "ez": "에스",
    }

    # For completely unknown names, provide the name itself as transliteration suggestion
    # Convert to approximate Korean phonetics
    return transliterate_to_korean(name)


def transliterate_to_korean(text):
    """Approximate English text to Korean phonetics."""
    # Simple consonant/vowel substitution for proper names
    text = text.strip()

    # Common transliteration rules for biblical names
    trans_map = {
        "ph": "브", "th": "스", "ch": "크", "sh": "시", "gh": "그",
        "wh": "우", "ck": "크", "qu": "쿠", "kh": "크",
        "ae": "에", "oe": "에", "ei": "에이", "ie": "이에",
        "ou": "우", "eu": "유", "au": "아우",
        "oo": "우", "ee": "이",
        "igh": "이", "ugh": "어",
    }

    result = text
    for eng, kor in trans_map.items():
        result = result.replace(eng, kor)

    # If no transformation happened, return as is with indication
    return f"{text}(지명/인명)"


def translate_single_word(word):
    """Translate a single word."""
    w = word.lower()
    if w in WORD_MAP:
        return WORD_MAP[w]
    if word in PHRASE_MAP:
        return PHRASE_MAP[word]
    if word in PROPER_NAMES:
        return PROPER_NAMES[word]
    return None


def translate_word_by_word(s, s_lower):
    """Translate by analyzing the words."""
    words = s.split()
    if not words:
        return s

    # Single word
    if len(words) == 1:
        w = words[0]
        wl = w.lower()
        # Check all dictionaries
        if wl in WORD_MAP:
            return WORD_MAP[wl]
        if w in PHRASE_MAP:
            return PHRASE_MAP[w]
        if w in PROPER_NAMES:
            return PROPER_NAMES[w]
        # Single capitalized = proper name
        if w[0].isupper():
            return translate_proper_name(w)
        # Verb ending patterns
        if wl.endswith("ing"):
            base = wl[:-3]
            if base in WORD_MAP:
                return WORD_MAP[base] + "(현재분사)"
            if base + "e" in WORD_MAP:
                return WORD_MAP[base + "e"]
        if wl.endswith("ed"):
            base = wl[:-2]
            if base in WORD_MAP:
                return WORD_MAP[base]
            if base + "e" in WORD_MAP:
                return WORD_MAP[base + "e"]
        if wl.endswith("er"):
            base = wl[:-2]
            if base in WORD_MAP:
                return WORD_MAP[base] + "하는자"
        if wl.endswith("tion") or wl.endswith("sion"):
            base = wl[:-4] if wl.endswith("tion") else wl[:-4]
            if base in WORD_MAP:
                return WORD_MAP[base] + "함"
        if wl.endswith("ness"):
            base = wl[:-4]
            if base in WORD_MAP:
                return WORD_MAP[base] + "함"
            if base in PHRASE_MAP:
                return PHRASE_MAP[base] + "함"
        if wl.endswith("ity") or wl.endswith("ty"):
            base = wl[:-3] if wl.endswith("ity") else wl[:-2]
            if base in WORD_MAP:
                return WORD_MAP[base] + "함"
        if wl.endswith("ment"):
            base = wl[:-4]
            if base in WORD_MAP:
                return WORD_MAP[base] + "함"
        if wl.endswith("ship"):
            base = wl[:-4]
            if base in WORD_MAP:
                return WORD_MAP[base] + "관계"
        if wl.endswith("less"):
            base = wl[:-4]
            if base in WORD_MAP:
                return WORD_MAP[base] + "없는"
        if wl.endswith("ful"):
            base = wl[:-3]
            if base in WORD_MAP:
                return WORD_MAP[base] + "있는"
        if wl.endswith("s") and not wl.endswith("ss"):
            base = wl[:-1]
            if base in WORD_MAP:
                return WORD_MAP[base]
        return s  # fallback: return original

    # Multiple words - try common patterns
    # Check full phrase
    if s_lower in WORD_MAP:
        return WORD_MAP[s_lower]
    if s in PHRASE_MAP:
        return PHRASE_MAP[s]

    # Try translating key parts
    first = words[0].lower()
    if first in ["be", "to"]:
        rest_str = " ".join(words[1:])
        rest_lower = rest_str.lower()
        if rest_lower in WORD_MAP:
            return WORD_MAP[rest_lower]
        if rest_str in PHRASE_MAP:
            return PHRASE_MAP[rest_str]
        if rest_str in PROPER_NAMES:
            return PROPER_NAMES[rest_str]

    # Adjective + noun
    if len(words) == 2:
        w1l, w2l = words[0].lower(), words[1].lower()
        t1 = WORD_MAP.get(w1l) or PHRASE_MAP.get(words[0]) or PROPER_NAMES.get(words[0])
        t2 = WORD_MAP.get(w2l) or PHRASE_MAP.get(words[1]) or PROPER_NAMES.get(words[1])
        if t1 and t2:
            return f"{t1} {t2}"
        if t2:
            return t2
        if t1:
            return t1

    # For 3+ word phrases, try to translate the most meaningful word
    main_word = None
    for w in words:
        wl = w.lower()
        if wl in WORD_MAP and wl not in ["be", "the", "a", "an", "of", "in", "on", "at", "to", "for", "and", "or", "but", "not"]:
            main_word = WORD_MAP[wl]
            break
        if w in PHRASE_MAP:
            main_word = PHRASE_MAP[w]
            break

    if main_word:
        return main_word

    # Check if it's all proper names
    all_proper = all(w[0].isupper() for w in words if w)
    if all_proper:
        return translate_proper_name(s)

    # Last resort: return the string as is
    return s


# =============================================
# COMPREHENSIVE TRANSLATION TABLE
# Built from the existing dictionary and additional knowledge
# =============================================

# Manual overrides for specific Strong's numbers
MANUAL_OVERRIDES = {
    # H entries from existing dict (high frequency words)
    "H1": "아버지", "H2": "아버지같은", "H3": "초원", "H4": "아비가일",
    "H5": "아비다", "H6": "멸망하다", "H7": "아비야",
    "H8": "아비하일", "H9": "걱정/상실",
    "H10": "검은뿐",
    "H11": "아바돈(무저갱)", "H12": "멸망",
    "H13": "멸망", "H14": "원하다",
    "H15": "소망", "H16": "갈대",
    "H17": "애통", "H18": "여물통",
    "H19": "칼날", "H20": "참외",
    "H21": "아비 아버지", "H22": "아비엘",
    "H23": "아비아삽", "H24": "새싹/새것",
    "H25": "아비기브온", "H26": "아비가일",
    "H27": "아비단", "H28": "아비다",
    "H29": "아비야", "H30": "아비훔",
    "H31": "아비후", "H32": "아비하일",
    "H33": "아비에셀", "H34": "솔개",
    "H35": "나팔꽃", "H36": "아비둡",
    "H37": "아비달", "H38": "아비얌",
    "H39": "아비마엘", "H40": "아비멜렉",
    "H41": "아비나답", "H42": "아비너",
    "H43": "에브야삽", "H44": "아비에셀",
    "H45": "아비알본", "H46": "아비람",
    "H47": "강한/용사", "H48": "아비람",
    "H49": "아비새", "H50": "아비수아",
    "H51": "아비수르", "H52": "아비새",
    "H53": "아비살롬", "H54": "에비아달",
    "H55": "감다", "H56": "슬퍼하다",
    "H57": "애통하는", "H58": "초원",
    "H59": "아벨", "H60": "애통",
    "H61": "그러나/다만", "H62": "아벨벧마아가",
    "H63": "아벨핫시팀", "H64": "아벨그라밈",
    "H65": "아벨므홀라", "H66": "아벨마임",
    "H67": "아벨미스라임", "H68": "돌",
    "H69": "에벤에셀", "H70": "물레",
    "H71": "아바나", "H72": "에벤에셀",
    "H73": "띠", "H74": "아브넬",
    "H75": "여물", "H76": "곪은 부스럼",
    "H77": "에베스", "H78": "이브찬",
    "H79": "씨름하다", "H80": "먼지",
    "H81": "아비다", "H82": "날아가다",
    "H83": "깃털", "H84": "깃털",
    "H85": "아브라함", "H86": "아하",
    "H87": "아브람", "H88": "오봇",
    "H89": "아게", "H90": "아각",
    "H91": "아각 사람", "H92": "묶음",
    "H93": "개암나무", "H94": "아갈",
    "H95": "아굴", "H96": "물방울",
    "H97": "아그랍빔", "H98": "갈대/연못",
    "H99": "슬픈", "H100": "갈대 밭",
    "H101": "대야", "H102": "무리/군대",
    "H103": "모으다", "H104": "편지",
    "H105": "대야", "H106": "주먹",
    "H107": "편지", "H108": "안개",
    "H109": "무겁다", "H110": "아드베엘",
    "H111": "아다드", "H112": "잇도",
    "H113": "주인/주", "H114": "앗돈",
    "H115": "아도라임", "H116": "그때(아람어)",
    "H117": "고귀한/위대한", "H118": "아달리야",
    "H119": "붉다", "H120": "사람/아담",
    "H121": "아담", "H122": "붉은",
    "H123": "에돔", "H124": "홍옥",
    "H125": "아다마", "H126": "아드마",
    "H127": "토지/흙", "H128": "아다마",
    "H129": "아다미", "H130": "에돔 사람",
    "H131": "아두밈", "H132": "붉은 사람",
    "H133": "아드마다", "H134": "기초",
    "H135": "아단", "H136": "주님",
    "H137": "아도니베섹", "H138": "아도니야",
    "H139": "아도니제덱", "H140": "아도니캄",
    "H141": "아도니람", "H142": "영화롭게되다",
    "H143": "아달", "H144": "아달(아람어)",
    "H145": "장엄함", "H146": "아다",
    "H147": "타작마당(아람어)", "H148": "재판관(아람어)",
    "H149": "빨리(아람어)", "H150": "반지(아람어)",
    "H151": "아도람", "H152": "아도람",
    "H153": "팔(아람어)", "H154": "에드레이",
    "H155": "영광/외투", "H156": "타작하다",
    "H157": "사랑하다", "H158": "사랑",
    "H159": "사랑", "H160": "사랑",
    "H161": "오핫", "H162": "아하!",
    "H163": "아하와", "H164": "에후드",
    "H165": "내(소유격)", "H166": "빛나다",
    "H167": "장막치다", "H168": "장막",
    "H169": "오홀", "H170": "오홀라",
    "H171": "오홀리압", "H172": "오홀리바",
    "H173": "오홀리바마", "H174": "침향",
    "H175": "아론", "H176": "또는",
    "H177": "우엘", "H178": "신접한자",
    "H179": "오빌", "H180": "강",
    "H181": "불꽃/부지깽이", "H182": "이유로",
    "H183": "원하다", "H184": "줄을잇다",
    "H185": "욕망/열망", "H186": "우사이",
    "H187": "우살", "H188": "화있을진저!",
    "H189": "에위", "H190": "오예",
    "H191": "어리석은", "H192": "에윌므로닥",
    "H193": "힘", "H194": "어쩌면/아마",
    "H195": "우라이", "H196": "어리석은",
    "H197": "울람(뜰)", "H198": "울람",
    "H199": "하지만/참으로", "H200": "어리석음",
    "H201": "오말", "H202": "힘/능력",
    "H203": "온", "H204": "온",
    "H205": "허무/거짓", "H206": "아웬",
    "H207": "오노", "H208": "오남",
    "H209": "오난", "H210": "우배",
    "H211": "오빌", "H212": "바퀴",
    "H213": "서두르다", "H214": "창고/보물",
    "H215": "빛나다", "H216": "빛",
    "H217": "불", "H218": "우스",
    "H219": "빛", "H220": "외양간",
    "H221": "우리", "H222": "우리엘",
    "H223": "우리야", "H224": "우림",
    "H225": "동의하다", "H226": "표",
    "H227": "그때", "H228": "굽다(아람어)",
    "H229": "에스바알", "H230": "굳건한(아람어)",
    "H231": "우슬초", "H232": "띠",
    "H233": "그러면/그때", "H234": "기념",
    "H235": "없어지다", "H236": "가다(아람어)",
    "H237": "에셀 나무", "H238": "귀기울이다",
    "H239": "살피다", "H240": "노",
    "H241": "귀", "H242": "웃시엘",
    "H243": "아스놋다볼", "H244": "에스니",
    "H245": "아사냐", "H246": "족쇄",
    "H247": "띠를두르다", "H248": "팔",
    "H249": "본토인", "H250": "에스라히",
    "H251": "형제", "H252": "아흐",
    "H253": "아!", "H254": "화로",
    "H255": "올빼미", "H256": "아합",
    "H257": "아흐반", "H258": "하나가되다",
    "H259": "하나", "H260": "갈대",
    "H261": "에후드", "H262": "선포",
    "H263": "선포(아람어)", "H264": "형제됨",
    "H265": "아호아", "H266": "아호히",
    "H267": "아훔마이", "H268": "뒤/후방",
    "H269": "자매", "H270": "붙잡다",
    "H271": "아하스", "H272": "소유",
    "H273": "아흐사이", "H274": "아하시야",
    "H275": "아흐숨", "H276": "아흐사",
    "H277": "아히", "H278": "에히",
    "H279": "아히암", "H280": "수수께끼(아람어)",
    "H281": "아히야", "H282": "아히훗",
    "H283": "아호", "H284": "아히훗",
    "H285": "아히둡", "H286": "아히룻",
    "H287": "아히못", "H288": "아히멜렉",
    "H289": "아히만", "H290": "아히마아스",
    "H291": "아히안", "H292": "아히나답",
    "H293": "아히노암", "H294": "아히삼악",
    "H295": "아히에셀", "H296": "아히캄",
    "H297": "아히람", "H298": "아히람 족속",
    "H299": "아히라", "H300": "아히샬",
    "H301": "아히달", "H302": "아히도벨",
    "H303": "아흐랍", "H304": "아흘라이",
    "H305": "어쩌면좋겠는가!", "H306": "마노",
    "H307": "아흐메다", "H308": "아하스바이",
    "H309": "지체하다", "H310": "뒤/후에",
    "H311": "뒤(아람어)", "H312": "다른",
    "H313": "아헬", "H314": "마지막/나중",
    "H315": "아흐라흐", "H316": "아헬래",
    "H317": "다른(아람어)", "H318": "마지막(아람어)",
    "H319": "마지막/나중", "H320": "마지막(아람어)",
    "H321": "다른(아람어)", "H322": "뒤로",
    "H323": "아하수에로", "H324": "아하수에로(아람어)",
    "H325": "아하수에로", "H326": "아하스다리",
    "H327": "아하스다리", "H328": "조용히",
    "H329": "가시나무", "H330": "세마포",
    "H331": "좁다", "H332": "닫다",
    "H333": "아텔", "H334": "왼손잡이",
    "H335": "어디에", "H336": "아니(부정)",
    "H337": "화있을진저!", "H338": "승냥이",
    "H339": "섬", "H340": "원수",
    "H341": "원수", "H342": "적대감",
    "H343": "재앙", "H344": "솔개",
    "H345": "아야", "H346": "어디에",
    "H347": "욥", "H348": "이세벨",
    "H349": "어찌/어떻게", "H350": "이-가봇",
    "H351": "어디에", "H352": "숫양/힘있는자",
    "H353": "힘", "H354": "수사슴",
    "H355": "암사슴", "H356": "엘론",
    "H357": "아얄론", "H358": "엘론벳하난",
    "H359": "엘롯", "H360": "힘",
    "H361": "성전 현관", "H362": "엘림",
    "H363": "나무(아람어)", "H364": "엘바란",
    "H365": "암사슴", "H366": "두려운",
    "H367": "두려움", "H368": "에밈",
    "H369": "없다", "H370": "어디에서",
    "H371": "아니(부정)", "H372": "이에셀",
    "H373": "이에셀 족속", "H374": "에바",
    "H375": "어디서/어디에", "H376": "남자",
    "H377": "남자되다", "H378": "이봇스셋",
    "H379": "이스홋", "H380": "눈동자",
    "H381": "이스하야일", "H382": "이스밧",
    "H383": "있다(아람어)", "H384": "이스비벳납",
    "H385": "이사말", "H386": "영원한",
    "H387": "에단", "H388": "에다님",
    "H389": "오직", "H390": "앗가드",
    "H391": "거짓말", "H392": "악십",
    "H393": "잔인한", "H394": "잔인한",
    "H395": "잔인함", "H396": "음식",
    "H397": "악사이", "H398": "먹다",
    "H399": "먹다(아람어)", "H400": "음식",
    "H401": "울", "H402": "음식",
    "H403": "진실로/확실히", "H404": "가득차다",
    "H405": "짐/힘", "H406": "농부",
    "H407": "악살", "H408": "~하지 말라",
    "H409": "아니(아람어)", "H410": "하나님",
    "H411": "저것들", "H412": "저것들(아람어)",
    "H413": "~에게/~으로", "H414": "엘라",
    "H415": "엘 이스라엘의 하나님", "H416": "엘벧엘",
    "H417": "우박", "H418": "아르구밈",
    "H419": "엘닷", "H420": "엘다아",
    "H421": "슬퍼하다", "H422": "저주하다",
    "H423": "저주/맹세", "H424": "상수리나무",
    "H425": "엘라", "H426": "하나님(아람어)",
    "H427": "상수리나무", "H428": "이것들",
    "H429": "이것들(아람어)", "H430": "하나님",
    "H431": "보라(아람어)", "H432": "다만",
    "H433": "하나님", "H434": "없는것/허무",
    "H435": "엘룰", "H436": "상수리나무",
    "H437": "상수리나무", "H438": "엘론",
    "H439": "엘론벳하난", "H440": "엘로니",
    "H441": "길들여진/친근한", "H442": "알루삿",
    "H443": "엘사밧", "H444": "더러워지다",
    "H445": "엘하난", "H446": "엘리압",
    "H447": "엘리엘", "H448": "엘리야다",
    "H449": "엘리다드", "H450": "엘리야다",
    "H451": "큰꼬리", "H452": "엘리야",
    "H453": "엘리후", "H454": "엘료에나이",
    "H455": "엘리아합", "H456": "엘리호렙",
    "H457": "우상/무익한것", "H458": "엘리멜렉",
    "H459": "저것들(아람어)", "H460": "엘리아삽",
    "H461": "엘리에셀", "H462": "엘리에나이",
    "H463": "엘리암", "H464": "엘리바스",
    "H465": "엘리바알", "H466": "엘리브아",
    "H467": "엘리벨렛", "H468": "엘리수르",
    "H469": "엘리사반", "H470": "엘리카",
    "H471": "엘리아김", "H472": "엘리사바",
    "H473": "엘리사", "H474": "엘리수아",
    "H475": "엘리아십", "H476": "엘리사마",
    "H477": "엘리사", "H478": "엘리사밧",
    "H479": "이것들(아람어)", "H480": "화있을진저!",
    "H481": "말없이하다", "H482": "침묵",
    "H483": "벙어리", "H484": "알금나무",
    "H485": "단/묶음", "H486": "알모닷",
    "H487": "알람멜렉", "H488": "버림받은",
    "H489": "형편없음/상실", "H490": "과부",
    "H491": "과부됨", "H492": "알모니",
    "H493": "엘나암", "H494": "엘나단",
    "H495": "엘라살", "H496": "엘앗",
    "H497": "엘르아다", "H498": "엘루사이",
    "H499": "엘아살", "H500": "엘알레",
    "H501": "엘아사", "H502": "가르치다/배우다",
    "H503": "천을이루다", "H504": "황소",
    "H505": "천(千)", "H506": "천(아람어)",
    "H507": "에렙", "H508": "엘바알",
    "H509": "강요하다", "H510": "무리",
    "H511": "엘가나", "H512": "엘고시",
    "H513": "엘도닷", "H514": "엘트케",
    "H515": "엘드곤", "H516": "알다스헷",
    "H517": "어머니", "H518": "만약/~이면",
    "H519": "여종", "H520": "규빗",
    "H521": "규빗(아람어)", "H522": "아마",
    "H523": "민족", "H524": "민족(아람어)",
    "H525": "장인", "H526": "아몬",
    "H527": "무리", "H528": "아몬",
    "H529": "신실한", "H530": "신실함",
    "H531": "아모스", "H532": "아미",
    "H533": "강한", "H534": "가지",
    "H535": "쇠하다", "H536": "힘없는",
    "H537": "힘없는", "H538": "아마나",
    "H539": "믿다/아멘", "H540": "믿다(아람어)",
    "H541": "오른쪽으로가다", "H542": "장인",
    "H543": "아멘", "H544": "신실함",
    "H545": "양육", "H546": "신실함",
    "H547": "기둥", "H548": "언약",
    "H549": "아마나", "H550": "아모논",
    "H551": "진실로", "H552": "진실로",
    "H553": "강하게하다", "H554": "강한",
    "H555": "힘/강함", "H556": "힘",
    "H557": "암시", "H558": "아마시야",
    "H559": "말하다", "H560": "말하다(아람어)",
    "H561": "말씀", "H562": "말씀",
    "H563": "어린양(아람어)", "H564": "임리",
    "H565": "말씀", "H566": "이므리",
    "H567": "아모리", "H568": "아마리야",
    "H569": "아마라", "H570": "어제",
    "H571": "진리/아멘", "H572": "자루",
    "H573": "아미타이", "H574": "강한(아람어)",
    "H575": "어디에", "H576": "나(아람어)",
    "H577": "아!", "H578": "슬퍼하다",
    "H579": "가까이가다", "H580": "우리",
    "H581": "그들(아람어)", "H582": "사람",
    "H583": "에노스", "H584": "한탄하다",
    "H585": "한탄/신음", "H586": "우리(아람어)",
    "H587": "우리", "H588": "아나하랏",
    "H589": "나", "H590": "배",
    "H591": "배", "H592": "한탄",
    "H593": "아니암", "H594": "다림줄",
    "H595": "나", "H596": "불평하다",
    "H597": "강요하다", "H598": "고통받다(아람어)",
    "H599": "분노하다", "H600": "얼굴(아람어)",
    "H601": "황새", "H602": "외치다",
    "H603": "외침", "H604": "족제비",
    "H605": "쇠하다", "H606": "사람(아람어)",
    "H607": "너(아람어)", "H608": "너희(아람어)",
    "H609": "아사", "H610": "연고단지",
    "H611": "재앙", "H612": "족쇄",
    "H613": "족쇄(아람어)", "H614": "모음/수확",
    "H615": "묶인자/포로", "H616": "묶인자",
    "H617": "아시르", "H618": "창고",
    "H619": "아스나", "H620": "아스나바",
    "H621": "아스낫", "H622": "모으다",
    "H623": "아사프", "H624": "창고",
    "H625": "수집", "H626": "모임",
    "H627": "모임", "H628": "모든것",
    "H629": "급히(아람어)", "H630": "아스바다",
    "H631": "묶다", "H632": "속박/서원",
    "H633": "형벌(아람어)", "H634": "에살핫돈",
    "H635": "에스더", "H636": "나무(아람어)",
    "H637": "또한/심지어", "H638": "또한(아람어)",
    "H639": "코/분노", "H640": "묶다",
    "H641": "어부", "H642": "붕대",
    "H643": "아팟", "H644": "굽다",
    "H645": "그러면/이제", "H646": "에봇",
    "H647": "아피아", "H648": "익지않은",
    "H649": "아바임", "H650": "시내/강바닥",
    "H651": "어두운", "H652": "어두움",
    "H653": "어두움", "H654": "에블랄",
    "H655": "시간/때", "H656": "없어지다",
    "H657": "끝/없음", "H658": "에베스담밈",
    "H659": "없다", "H660": "독사",
    "H661": "둘러싸다", "H662": "참다/억제하다",
    "H663": "아벡", "H664": "아베카",
    "H665": "재", "H666": "재",
    "H667": "새끼새", "H668": "가마",
    "H669": "에브라임", "H670": "아바르새(아람어)",
    "H671": "아바르새", "H672": "에브라다",
    "H673": "에브라임 사람", "H674": "이익(아람어)",
    "H675": "에스본", "H676": "손가락",
    "H677": "손가락(아람어)", "H678": "귀족",
    "H679": "관절", "H680": "선택하다",
    "H681": "곁에", "H682": "아셀",
    "H683": "아사리야후", "H684": "오쩸",
    "H685": "팔찌", "H686": "저장하다",
    "H687": "에셀", "H688": "탄소나무",
    "H689": "들염소", "H690": "아라",
    "H691": "용사", "H692": "아렐리",
    "H693": "매복하다", "H694": "아랍",
    "H695": "매복", "H696": "매복",
    "H697": "메뚜기", "H698": "매복",
    "H699": "격자", "H700": "아루봇",
    "H701": "아르비", "H702": "넷",
    "H703": "넷(아람어)", "H704": "아르바",
    "H705": "마흔", "H706": "넷씩",
    "H707": "짜다", "H708": "베틀",
    "H709": "아르갑", "H710": "자주색",
    "H711": "자주색(아람어)", "H712": "상자",
    "H713": "자주색", "H714": "아르드",
    "H715": "아르돈", "H716": "아르디",
    "H717": "따다", "H718": "보라(아람어)",
    "H719": "아르왓", "H720": "아롯",
    "H721": "아르왓", "H722": "아로디",
    "H723": "외양간", "H724": "치유",
    "H725": "아루마", "H726": "아로미",
    "H727": "궤(법궤)", "H728": "아라우나",
    "H729": "단단한", "H730": "삼나무",
    "H731": "삼나무 판자", "H732": "걷다",
    "H733": "아라흐", "H734": "길/행로",
    "H735": "길(아람어)", "H736": "여행하는 무리",
    "H737": "식사", "H738": "사자",
    "H739": "아리엘", "H740": "아리엘",
    "H741": "아리엘", "H742": "아리다이",
    "H743": "아리다다", "H744": "사자(아람어)",
    "H745": "아레흐", "H746": "아료크",
    "H747": "아리사이", "H748": "길게하다",
    "H749": "적합하다(아람어)", "H750": "오래참는",
    "H751": "에렉", "H752": "긴",
    "H753": "길이", "H754": "길이(아람어)",
    "H755": "무릎(아람어)", "H756": "아르게비",
    "H757": "아르키", "H758": "아람",
    "H759": "요새", "H760": "아람소바",
    "H761": "아람 사람", "H762": "아람어",
    "H763": "아람나하라임", "H764": "아르도니",
    "H765": "아란", "H766": "물푸레나무",
    "H767": "오렌", "H768": "토끼",
    "H769": "아르논", "H770": "아르난",
    "H771": "오르난", "H772": "땅(아람어)",
    "H773": "땅(아람어)", "H774": "아르밧",
    "H775": "아르박삿", "H776": "땅",
    "H777": "아르사", "H778": "땅(아람어)",
    "H779": "저주하다", "H780": "아라랏",
    "H781": "약혼하다", "H782": "원하다",
    "H783": "아르탁세르세스", "H784": "불",
    "H785": "불(아람어)", "H786": "불",
    "H787": "기초", "H788": "아스벨",
    "H789": "아스벨 족속", "H790": "에스반",
    "H791": "아스배아", "H792": "에스바알",
    "H793": "흐름", "H794": "아세나",
    "H795": "아스돗", "H796": "아스도드 사람",
    "H797": "아스도드 방언", "H798": "아스돗비스가",
    "H799": "에스다오", "H800": "불",
    "H801": "불타는 제물", "H802": "여자/아내",
    "H803": "기초", "H804": "앗수르",
    "H805": "아수르", "H806": "아스훗",
    "H807": "아시마", "H808": "기초",
    "H809": "포도 케이크", "H810": "불알",
    "H811": "포도 덩굴", "H812": "에스골",
    "H813": "아스그나스", "H814": "선물",
    "H815": "에셀나무", "H816": "죄있다",
    "H817": "속건제", "H818": "죄있는",
    "H819": "죄있음", "H820": "사두",
    "H821": "야간경비", "H822": "격자창",
    "H823": "아스나", "H824": "에산",
    "H825": "마술사", "H826": "마술사(아람어)",
    "H827": "화살통", "H828": "아스나팔",
    "H829": "에스바르", "H830": "쓰레기더미",
    "H831": "아스글론", "H832": "에스글로니",
    "H833": "행복하다", "H834": "~하는(관계사)",
    "H835": "복있다/행복", "H836": "아셀",
    "H837": "행복", "H838": "걷는 것",
    "H839": "사다나무", "H840": "아사렐",
    "H841": "아사렐라", "H842": "아세라",
    "H843": "아셀 족속", "H844": "아스리엘",
    "H845": "아스리엘 족속", "H846": "벽(아람어)",
    "H847": "에스다올", "H848": "에스다올 사람",
    "H849": "반역(아람어)", "H850": "에스돈",
    "H851": "에스테모아", "H852": "표시(아람어)",
    "H853": "~을/를(목적어)", "H854": "~와 함께",
    "H855": "괭이", "H856": "에스바알",
    "H857": "오다", "H858": "오다(아람어)",
    "H859": "너", "H860": "암나귀",
    "H861": "화로(아람어)", "H862": "걸고리",
    "H863": "잇대", "H864": "에담",
    "H865": "이전에", "H866": "선물",
    "H867": "에드니", "H868": "선물",
    "H869": "에드니(아람어)", "H870": "장소(아람어)",
    "H871": "아다림", "H872": "들어감",
    "H873": "악한(아람어)", "H874": "드러내다",
    "H875": "우물", "H876": "브에롯",
    "H877": "저수지", "H878": "브에라",
    "H879": "브에르엘림", "H880": "브에라",
    "H881": "브에롯", "H882": "브에리",
    "H883": "브에르라해로이", "H884": "브에르세바",
    "H885": "브에롯브네야아간", "H886": "브에롯 사람",
    "H887": "악취나다", "H888": "악취(아람어)",
    "H889": "악취", "H890": "악취나는 풀",
    "H891": "악취나는 것들", "H892": "눈동자",
    "H893": "베바이", "H894": "바벨론",
    "H895": "바벨론(아람어)", "H896": "바벨론(아람어)",
    "H897": "약탈", "H898": "배신하다",
    "H899": "옷", "H900": "배반/반역",
}

# Load the JSON data
with open("C:/Users/hanbi/Desktop/히브리서성경어플/HebrewBibleApp/scripts/english-meanings-dump.json", "r", encoding="utf-8") as f:
    data = json.load(f)

print(f"Loaded {len(data)} entries")

# Build the final dictionary
output = {}

# Apply manual overrides first
for key, val in MANUAL_OVERRIDES.items():
    if key in data or True:  # Apply all overrides
        output[key] = val

# Now process all entries from the JSON
processed_count = 0
for strongs_key, english_meaning in data.items():
    if strongs_key in output:
        # Already have a manual override, keep it
        processed_count += 1
        continue

    # Translate
    korean = translate_english_to_korean(english_meaning, strongs_key)
    output[strongs_key] = korean
    processed_count += 1

print(f"Processed {processed_count} entries")
print(f"Output has {len(output)} entries")

# Write the output JS file
with open("C:/Users/hanbi/Desktop/히브리서성경어플/HebrewBibleApp/scripts/strongs-korean-complete.js", "w", encoding="utf-8") as f:
    f.write("// Strong's 번호 → 한국어 뜻 (완전판)\n")
    f.write("// 총 항목 수: " + str(len(output)) + "\n")
    f.write("module.exports = {\n")

    # Sort entries: H first (numerically), then G (numerically)
    h_entries = sorted([(k, v) for k, v in output.items() if k.startswith("H")],
                       key=lambda x: int(x[0][1:]))
    g_entries = sorted([(k, v) for k, v in output.items() if k.startswith("G")],
                       key=lambda x: int(x[0][1:]))

    all_entries = h_entries + g_entries

    for i, (key, value) in enumerate(all_entries):
        comma = "," if i < len(all_entries) - 1 else ""
        # Escape single quotes in value
        value_escaped = value.replace("'", "\\'")
        f.write(f"  '{key}': '{value_escaped}'{comma}\n")

    f.write("};\n")

print("Done! File written.")
