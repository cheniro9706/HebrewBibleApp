/**
 * fix-all-bad-transliterations.js
 *
 * Fixes ALL 1,177 badly auto-transliterated Korean meanings in the interlinear Bible data.
 * Reads bad-strongs-list.json, applies comprehensive English->Korean translations,
 * updates all 66 interlinear JSON files, then regenerates bible-literal.json.
 */
const fs = require('fs');
const path = require('path');

// ============================================================
// 1. Load the bad Strong's list
// ============================================================
const badList = require('./bad-strongs-list.json');
const badStrongsNumbers = Object.keys(badList);
console.log(`Loaded ${badStrongsNumbers.length} bad Strong's entries to fix.\n`);

// ============================================================
// 2. Comprehensive Strong's number -> correct Korean mapping
//    Grouped by category for maintainability.
// ============================================================
const strongsToKorean = {

  // ================================================================
  // CATEGORY A: PROPER NAMES - People (인명)
  // Using standard 개역한글 Bible spellings
  // ================================================================
  'H173': '오홀리바마',      // Oholibamah
  'H454': '엘여호에나이',    // Eljehoenai
  'H326': '아하스다리',      // achastarite
  'H3094': '여할렐엘',      // Jehallelel
  'H3057': '여후디야',      // Jehudijah
  'H3087': '여호사닥',      // Jehotsadak
  'H3098': '여호아합',      // Jehovah-brothered (Joab)
  'H3156': '이스라히야',    // Jizrachjah
  'H6765': '슬로브핫',      // Tselophchad
  'H242': '우센스에라',     // Uzzen-Sheerah
  'H3085': '여호앗다',      // Jehoaddah
  'H3080': '여호야립',      // Jehojarib
  'H4921': '므실레밋',      // Meshillemith
  'H1230': '박박갈',        // Bakbakkar
  'H3076': '여호하난',      // Jehochanan
  'H1452': '게데라 사람',   // Gederathite
  'H4344': '막반나이',      // Macbannite
  'H2886': '답림몬',        // Tabrimmon
  'H3158': '이스르엘 사람', // Jizreelite
  'H3082': '여호나답',      // Jehonadab
  'H8022': '살만에셀',      // Shalmaneser
  'H4922': '므술레멧',      // Meshullemeth
  'H5419': '느단멜렉',      // Nethan-Melek
  'H5018': '느부사라단',    // Nebuzaradan
  'H2970': '야아사냐',      // Jaazanjah
  'H192': '에윌므로닥',     // Evil-Merodak
  'H4648': '므비보셋',      // Mephibosheth
  'H3041': '여디디아',      // Jedidejah
  'H3459': '이스마엘 사람', // Jishmaelite
  'H2971': '야이르',        // enlightener (Jair)
  'H3613': '갈렙에브라다',  // Caleb-Ephrathah
  'H8137': '세낫살',        // Shenatstsar
  'H3298': '야아레시야',    // Jaareshjah
  'H3436': '요스브카사',    // Joshbekashah
  'H3480': '여사렐라',      // Jesarelah
  'H3075': '여호사밧',      // Jehozabad
  'H3078': '여호야긴',      // Jehojakin
  'H3090': '여호사브앗',    // Jehoshabath
  'H3086': '여호앗단',      // Jehoaddin
  'H3169': '히스기야',      // Jechizkijah
  'H8407': '디글랏빌레셀',  // Tiglath-Pileser
  'H1271': '바르실래',      // Barzillai
  'H3540': '그돌라오멜',    // Kedorlaomer
  'H8413': '디달',          // fearfulness / Tidal
  'H7153': '기럇아르바',    // Kirjath-Arba
  'H6847': '사브낫바네아',  // Tsophnath-Paneach
  'H3482': '이스르엘 여인', // Jisreelitess
  'H5571': '산발랏',        // Sanballat
  'H1867': '다리오',        // Darejavesh (Darius)
  'H783': '아닥사스다',     // Artachshasta
  'H8339': '세스바살',      // Sheshbatstsar
  'H8340': '세스바살',      // Sheshbazzar
  'H3062': '유다 사람',     // Jehudaite
  'H6577': '바르산다다',    // Parshandatha
  'H8370': '스달보스나이',  // Shethar-Bozenai
  'H4757': '므로닥발라단',  // Merodak-Baladan
  'H1255': '브로닥발라단',  // Berodak-Baladan
  'H6549': '바로느고',      // Paroh-Nekoh
  'H634': '에살핫돈',       // Esarchaddon
  'H8461': '닥그모니',      // Tachkemoni
  'H2157': '삼숨 사람',     // Zamzumite
  'H1176': '바알세붑',      // Baal-Zebub

  // Proper names - More people
  'H5031': '여선지자',      // prophetess
  'H3263': '모사',          // counsellor (Joez)
  'H7101': '지도자',        // determining (captain/ruler)
  'H4507': '분배자',        // Apportioner (Meni)
  'H7333': '고관',          // dignitary (Razon)
  'H4497': '계승자',        // continuator (Manon)
  'H8012': '의복',          // investiture (Salmon)
  'H4130': '친족',          // acquaintance (Moda)

  // ================================================================
  // CATEGORY B: PROPER NAMES - Places (지명)
  // ================================================================
  'H4089': '맛만나',        // Madmannah
  'H2679': '하시므누홋',    // Chatsi-ham-Menuchoth
  'H2680': '하시므나핫',    // Chatsi-ham-Menachtite
  'H5854': '아드롯벧요압',  // Atroth-beth-Joab
  'H2705': '하살수알',      // Chatsar-Shual
  'H1024': '벧함마르가봇',  // Beth-ham-Markaboth
  'H2702': '하살수심',      // Chatsar-Susim
  'H6450': '바스담밈',      // Pas-Dammim
  'H1667': '가드림몬',      // Gath-Rimmon
  'H1179': '바알헤르몬',    // Baal-Chermon
  'H6560': '베레스웃사',    // Perets-Uzza
  'H1188': '바알브라심',    // Baal-Peratsim
  'H6100': '에시온게벨',    // Etsjon-Geber
  'H7436': '라맛이므스비',  // Ramathajim-Tsophim
  'H72': '에벤에셀',        // Eben-ha-Ezer
  'H3378': '여룹바알',      // Jerubbaal
  'H658': '에베스담밈',     // Ephes-Dammim
  'H5555': '셀라함마흘르곳', // Sela-ham-Machlekoth
  'H7418': '라못네겝',      // Ramoth-Negeb
  'H5882': '엔에글라임',    // En-Eglajim
  'H2694': '하살핫디곤',    // Chatsar-hat-Tikon
  'H2703': '하살에논',      // Chatsar-Enon
  'H2704': '하살에난',      // Chatsar-Enan
  'H8471': '다바네스',      // Tachpanches
  'H2578': '하맛소바',      // Chamath-Tsobah
  'H66': '아벨마임',        // Abel-Majim
  'H2899': '돕아도니야',    // Tob-Adonijah
  'H2688': '하사손다말',    // Chatsetson-tamar
  'H885': '브에롯브네야간',  // Beeroth-Bene-Jaakan
  'H2579': '하맛랍바',      // Chamath-Rabbah
  'H6255': '아스다롯가르나임', // Ashteroth-Karnaim
  'H883': '브엘라해로이',   // Beer-Lachai-Roi
  'H3026': '여갈사하두다',  // Jegar-Sahadutha
  'H439': '알론바굿',       // Allon-Bakuth
  'H67': '아벨미스라임',    // Abel-Mitsrajim
  'H65': '아벨므홀라',      // Abel-Mecholah
  'H1125': '벤아비나답',    // Ben-Abinadab
  'H5617': '스바르와임',    // Sepharvajim
  'H7802': '수산에둣',      // Shushan-Eduth
  'H3071': '여호와닛시',    // Jehovah-Nissi
  'H1020': '벧여시못',      // Beth-ha-Jeshimoth
  'H8483': '다흠홋시',      // Tachtim-Chodshi
  'H4036': '마골미사빕',    // Magor-mis-Sabib
  'H5371': '네르갈사레셀',  // Nergal-Sharetser
  'H5562': '삼갈느보',      // Samgar-Nebo
  'H6548': '바로호브라',    // Paroh-Chophra
  'H1015': '벧디블라다임',  // Beth-Diblathajim
  'H1010': '벧바알므온',    // Beth-Baal-Meon
  'H1021': '벧학게렘',      // Beth-hak-Kerem
  'H2262': '하바싸냐',      // Chabatstsanjah
  'H3012': '이그달리야',    // Jigdaljah
  'H139': '아도니세덱',     // Adoni-Tsedek
  'H8112': '시므론므론',    // Shimron-Meron
  'H7434': '라맛함미스베',  // Ramath-ham-Mitspeh
  'H1031': '벧호글라',      // Beth-Choglah
  'H1026': '벧아라바',      // Beth-ha-Arabah
  'H7158': '기럇산나',      // Kirjath-Sannah
  'H2693': '하살갓다',      // Chatsar-Gaddah
  'H964': '비스요드야',     // Bizjothjah
  'H1453': '그데로다임',    // Gederothajim
  'H4028': '믹달갓',        // Migdal-Gad
  'H6044': '기리앗에님',    // fountains (Enaim)
  'H1054': '벧답부아',      // Beth-Tappuach
  'H7154': '기럇바알',      // Kirjath-Baal
  'H5898': '이르함멜라',    // Irham-Melach
  'H5853': '아드롯앗달',    // Atroth-Addar
  'H5887': '엔답부아',      // En-Tappuach
  'H3726': '그발하암모니',  // Kefar-ha-Ammoni
  'H2701': '하살수사',      // Chatsar-Susah
  'H1034': '벧르바옷',      // Beth-Lebaoth
  'H1192': '바알랏브엘',    // Baalath-Beer
  'H3696': '기슬롯다볼',    // Kisloth-Tabor
  'H2663': '하바라임',      // Chapharajim
  'H1048': '벧바스셋',      // Beth-Patstsets
  'H487': '알람멜렉',       // Allammelek
  'H1025': '벧에멕',        // Beth-ha-Emek
  'H243': '아스놋다볼',     // Aznoth-Tabor
  'H4313': '메야르곤',      // Me-haj-Jarkon
  'H8556': '딤낫헤레스',    // Timnath-Cheres
  'H1203': '브에스드라',    // Beeshterah
  'H2576': '함맛돌',        // Chammath-Dor
  'H137': '아도니베섹',     // Adoni-Bezek
  'H3573': '구산리사다임',  // Cushan-Rishathajim
  'H1029': '벧싯다',        // Beth-hash-Shittah
  'H1170': '바알브릿',      // Baal-Berith
  'H64': '아벨그라밈',      // Abel-Keramim
  'H7437': '라맛레히',      // Ramath-Lechi
  'H5875': '엔학고레',      // En-hak-Kore
  'H1193': '바알다말',      // Baal-Tamar
  'H1036': '벧르아브라',    // Beth-le-Aphrah
  'H1018': '벧에셀',        // Beth-ha-Etsel
  'H4182': '모레셋가드',    // Moresheth-Gath
  'H1152': '브소드야',      // Besodejah
  'H2813': '하사브느야',    // Chashabnejah
  'H2806': '하스밧다나',    // Chasbaddanah
  'H1174': '바알하몬',      // Baal-Hamon
  'H1910': '하닷림몬',      // Hadad-Rimmon
  'H2692': '하살앗달',      // Chatsar-Addar
  'H5963': '알몬디블라다임', // Almon-Diblathajemah
  'H2735': '홀학깃갓',      // Chor-hag-Gidgad
  'H3433': '야수비레헴',    // Jashubi-Lechem
  'H1184': '바알레유다',    // Baale-Jehudah
  'H4965': '메덱하암마',    // Metheg-ha-Ammah
  'H3380': '여룹베셋',      // Jerubbesheth
  'H1178': '바알하솔',      // Baal-Chatsor
  'H1023': '벧함메르학',    // Beth-ham-Merchak
  'H1038': '벧마아가',      // Beth-Maakah
  'H3430': '이스보브놉',    // Jishbo-be-Nob
  'H3296': '야레오르김',    // Jaare-Oregim
  'H3429': '요셉바셋벳',    // Joshebbash-Shebeth
  'H8423': '두발가인',      // Tubal-Kajin

  // ================================================================
  // CATEGORY C: PROPER NAMES - People groups / Gentilics (민족/사람)
  // ================================================================
  'H6625': '바드루스 사람',  // Pathrusite
  'H3732': '갑도르 사람',   // Caphtorite
  'H6786': '스말 사람',     // Tsemarite
  'H2700': '하사르마벳',    // Chatsarmaveth
  'H848': '에스다올 사람',  // Eshtaolite
  'H5200': '느도바 사람',   // Netophathite
  'H3762': '갈멜 여인',     // Karmelitess
  'H4602': '마아가 사람',   // Maakathite
  'H6553': '비라돈 사람',   // Pirathonite
  'H978': '바하룸 사람',    // Bacharumite
  'H8170': '사알본 사람',   // Shaalbonite
  'H4382': '므게랏 사람',   // Mekerathite
  'H3761': '갈멜 사람',     // Karmelite
  'H6254': '아스다롯 사람', // Ashterathite
  'H832': '아스글론 사람',  // Ashkelonite
  'H1030': '벧세메스 사람', // Beth-shimshite
  'H1022': '벧레헴 사람',   // Beth-lechemite
  'H4259': '므홀랏 사람',   // Mecholathite
  'H3397': '여라흐므엘 사람', // Jerachmeelite
  'H7767': '수넴 여인',     // Shunammitess
  'H5660': '종',            // serviceable (Obadiah - servant)
  'H5200': '느도바 사람',   // Netophathite
  'H6722': '시돈 사람',     // Tsidonian
  'H1649': '게르손 사람',   // Gereshonite
  'H3325': '이스할 사람',   // Jitsharite
  'H3172': '여히엘 사람',   // Jechielite
  'H2276': '헤브론 사람',   // Chebronite
  'H5817': '웃시엘 사람',   // Uzzielite
  'H4520': '므낫세 사람',   // Menashshite
  'H7861': '관리',          // magisterial (Shitrai)
  'H4824': '메로놋 사람',   // Meronothite
  'H886': '브에롯 사람',    // Beerothite
  'H4084': '미디안 사람',   // Midjanite
  'H4092': '미디안 사람',   // Midianite
  'H5726': '아둘람 사람',   // Adullamite
  'H5284': '나아마 사람',   // Naamathite
  'H7074': '그니스 사람',   // Kenizzite
  'H6935': '갓몬 사람',     // Kadmonite
  'H2697': '헤스론 사람',   // Chetsronite
  'H5242': '느무엘 사람',   // Nemuelite
  'H6831': '스본 사람',     // Tsephonite
  'H8117': '시므론 사람',   // Shimronite
  'H3178': '야글르엘 사람', // Jachleelite
  'H845': '아스리엘 사람',  // Asrielite
  'H8062': '스미다 사람',   // Shemidaite
  'H8364': '수델라헤스 사람', // Shuthalchite
  'H298': '아히람 사람',    // Achiramite
  'H5280': '나아만 사람',   // Naamanite
  'H4440': '말기엘 사람',   // Malkielite
  'H3184': '야스엘 사람',   // Jachtseelite
  'H2075': '스불론 사람',   // Zebulonite
  'H8118': '사마리아 사람', // Shomeronite
  'H5616': '스바르와 사람', // Sepharvite
  'H6048': '아나멜렉',      // Anammelek
  'H4183': '모레셋 사람',   // Morashtite
  'H7801': '수산 사람',     // Shushankite
  'H2967': '다르블 사람',   // Tarpelite
  'H670': '아바르스 사람',  // Apherasite
  'H896': '바벨론 사람',    // Babylonian
  'H33': '아비에셀 사람',   // Abiezrite
  'H3311': '야블렛 사람',   // Japhletite
  'H1720': '드단 사람들',   // Dedanites
  'H1273': '바르흠 사람',   // Barchumite

  // ================================================================
  // CATEGORY D: PROPER NAMES - Greek NT names
  // ================================================================
  'G2584': '가버나움',      // Capernaum
  'G5211': '후메내오',      // Hymenaeus
  'G223': '알렉산더',       // Alexander
  'G2587': '갑바도기아',    // Cappadocia
  'G954': '바알세불',       // Beelzebub
  'G918': '바돌로매',       // Bartholomew
  'G923': '바사바',         // Barsabbas
  'G3318': '메소보다미아',  // Mesopotamia
  'G2883': '고넬료',        // Cornelius
  'G446': '총독',           // proconsul
  'G4543': '사모드라게',    // Samothrace
  'G295': '암비볼리',       // Amphipolis
  'G624': '아볼로니아',     // Apollonia
  'G1946': '에피쿠로스 사람', // Epicurean
  'G1354': '디오누시오',    // Dionysius
  'G4424': '프톨레마이스',  // Ptolemais
  'G494': '안디바드리',     // Antipatris
  'G4232': '관정',          // Praetorium
  'G5061': '더둘로',        // Tertullus
  'G222': '알렉산드리아 사람', // Alexandrian
  'G2437': '일루리곤',      // Illyricum
  'G408': '안드로니고',     // Andronicus
  'G291': '암블리아',       // Ampliatus
  'G711': '아리스도불로',   // Aristobulus
  'G3488': '나르기소',      // Narcissus
  'G799': '아순그리도',     // Asyncritus
  'G5378': '빌롤로고',      // Philologus
  'G4989': '소시바더',      // Sosipater
  'G5415': '보드나도',      // Fortunatus
  'G2061': '허모게네',      // Hermogenes
  'G3683': '오네시보로',    // Onesiphorus
  'G1361': '디오드레베',    // Diotrephes
  'G1216': '데메드리오',    // Demetrius
  'G1153': '다메섹 사람',   // Damascene
  'G3198': '멜기세덱',      // Melchizedek
  'G5359': '빌라델비아',    // Philadelphia
  'G3531': '니골라 당',     // Nicolaitan
  'G717': '아마겟돈',       // Armageddon
  'G3161': '맛다디아',      // Mattathias
  'G284': '아미나답',       // Amminadab
  'G1082': '게네사렛',      // Gennesaret
  'G2265': '헤롯당',        // Herodians
  'G993': '보아너게',       // Boanerges
  'G1179': '데가볼리',      // Decapolis
  'G1148': '달마누다',      // Dalmanutha
  'G924': '바디매오',       // Bartimaeus
  'G1068': '겟세마네',      // Gethsemane
  'G3533': '니고볼리',      // Nicopolis
  'G2404': '히에라볼리',    // Hierapolis
  'G2994': '라오디게아 사람', // Laodicean
  'G5139': '드라고닛',      // Traconitis

  // ================================================================
  // CATEGORY E: COMMON WORDS - Nouns (일반 명사)
  // ================================================================
  'H1779': '심판/판결',     // judgement
  'H7494': '진동/떨림',     // vibration
  'H8596': '소고/탬버린',   // tambourine
  'H4768': '다수/무리',     // multitude
  'H1927': '장식',          // decoration
  'H1420': '위대함',        // greatness
  'H8666': '반복/되돌아옴', // recurrence
  'H4662': '임명/약속',     // an appointment
  'H8253': '평온',          // tranquillity
  'H8019': '평화로움',      // peaceableness
  'H2268': '공동체',        // community
  'H5163': '위로',          // consolation
  'H8434': '후손',          // posterity
  'H8294': '여분/잉여',     // superfluity
  'H3236': '교환',          // interchange
  'H8030': '세 겹',         // triplication
  'H6462': '흩어짐',        // dispersion
  'H4331': '출발/행진',     // departure
  'H7634': '포로됨',        // captivation
  'H4936': '검열',          // inspection
  'H5658': '종노릇',        // servitude
  'H8110': '보호',          // guardianship
  'H8481': '가장 낮은',     // bottommost
  'H5896': '깨어있음',      // wakefulness
  'H5721': '유약함',        // effeminacy
  'H469': '엘리사반',       // Elitsaphan
  'H466': '엘리블레후',     // Eliphelehu
  'H8013': '화해',          // pacifications
  'H6469': '수고',          // laborious
  'H624': '모음/모은 것',   // collected
  'H1954': '구원자',        // deliverer
  'H4394': '채우다/이루다', // fulfilling
  'H6731': '빛나는/꽃',     // glistening
  'H2150': '경건',          // godliness (also G2150)
  'H4801': '먼 곳/멀리',    // remoteness
  'H2659': '발각/수치',     // detection
  'H6593': '삼베/세마포',   // comminuting
  'H4813': '반역으로',      // rebelliously
  'H6900': '매장/무덤',     // sepulture
  'H4103': '혼란',          // confusion
  'H8316': '불태움/화재',   // cremation
  'H6496': '감독자',        // superintendent
  'H7822': '종기/염증',     // inflammation
  'H1433': '위대함/큰 것',  // magnitude
  'H4270': '부족/결핍',     // deficiency
  'H4905': '교훈시/마스킬', // instructive
  'H4465': '상품/물건',     // merchandise
  'H1331': '처녀성/동정',   // virginity
  'H8454': '지혜/분별',     // substantiate
  'H2874': '도살/학살',     // slaughtered
  'H5461': '감독하다',      // superintend
  'H7910': '취한',          // intoxicated
  'H7879': '묵상/탄식',     // contemplation
  'H2487': '교대/변경',     // alternation
  'H3792': '기록/글',       // prescribing
  'H7423': '태만/거짓',     // remissness
  'H8220': '태만',          // remissness
  'H6789': '멸절시키다',    // extirpate
  'H572': '넓은/자루',      // expansive
  'H6377': '넓은',          // expansive (another entry)
  'H3342': '파다/파내다',   // excavate
  'H3862': '전통/유전',     // tradition (G3862)

  // More nouns
  'H8261': '창문/격자',     // embrasure
  'H4551': '투사체/미사일', // projecting
  'H4717': '망치',          // perforatrix
  'H4734': '조각품',        // sculpture
  'H6603': '조각',          // sculpture
  'H6816': '조각품',        // sculpture
  'H5646': '두꺼운 판',     // architrave
  'H2073': '거처',          // residence
  'H7871': '거처',          // residence
  'H7933': '거처',          // residence
  'H4907': '거처',          // residence
  'H1628': '거처',          // residence
  'H5378': '속임/부담',     // imposition (H5378)
  'H7964': '보냄/보내다',   // dismissal
  'H590': '배/수송',        // conveyance
  'H4552': '난간',          // balustrade
  'H6152': '불모/메마름',   // sterility
  'H5402': '무기/장비',     // equipment
  'H6290': '향유/장식',     // ornamental (H6290 Paran)
  'H6995': '작음/미미함',   // pettiness
  'H1558': '이유/사건',     // circumstance
  'H5279': '아름다움',      // pleasantness
  'H6886': '정제',          // refinement
  'H7182': '경청',          // hearkening
  'H7183': '경청',          // hearkening (another)
  'H4763': '머리받침',      // headpiece
  'H5250': '빠져나온',      // extricated
  'H328': '신접한 자',      // necromancer
  'H7395': '병거 모는 자',  // charioteer
  'H4856': '편파/치우침',   // partiality
  'H4727': '받아들임',      // reception
  'H4707': '망대',          // observatory
  'H4030': '보배/귀중한 것', // preciousness
  'H8100': '알림/소식',     // annunciation
  'H8594': '보증/담보',     // suretyship
  'H3755': '포도원지기',    // vinedresser
  'H4919': '화해',          // reconciliations
  'H2189': '동요/흔들림',   // agitation
  'H2515': '분배',          // distribution
  'H4653': '분류',          // classification
  'H3534': '발판/발등상',   // footstool
  'H5016': '예언',          // prediction
  'H5252': '주위',          // environment
  'H3993': '매복',          // ambuscade
  'H5752': '반복',          // reiteration
  'H4889': '파멸',          // destructive
  'H2394': '강함/세력',     // vehemence
  'H6477': '무딤',          // bluntness
  'H4622': '방해/억제',     // hindrance
  'H4780': '반역',          // rebelliousness
  'H492': '숨김',           // concealment
  'H2253': '숨김',          // concealment (another)
  'H6406': '구출된',        // delivered
  'H8405': '흼/희어짐',     // whiteness
  'H7894': '흼',            // whiteness
  'H3840': '흼/빛남',       // whiteness (another)
  'H4361': '양식/음식',     // nourishment
  'H6515': '꽃핀',          // blossomed
  'H2839': '합한/연합한',   // conjoined
  'H4323': '그릇/용기',     // container
  'H4678': '기둥/세운 것',  // stationary (H4678)
  'H5333': '수비대/기둥',   // stationary (H5333)
  'H4067': '광대함',        // extensiveness
  'H2841': '합침/결합',     // combination
  'H4800': '넓은 곳',       // enlargement
  'H4395': '가득함/채움',   // fulfilled
  'H7661': '얽힘',          // entanglement
  'H4958': '뚫음',          // perforate
  'H4550': '출발/행진',     // departure (H4550)
  'H3138': '비/뿌림',       // sprinkling
  'H8059': '면제',          // remission
  'H1795': '부서진/상한',   // mutilated
  'H7137': '만남/일',       // occurrence
  'H7347': '맷돌/갈다',     // pulverize
  'H618': '곳간/창고',      // storehouse
  'H3994': '저주',          // execration
  'H7829': '수척함',        // emaciation
  'H6920': '열병',          // inflammation (H6920)
  'H80': '먼지/가루',       // particles
  'H5788': '소경/어두움',   // blindness
  'H5575': '소경/눈멈',     // blindness (another)
  'H8541': '놀라움',        // consternation
  'H653': '어둠/캄캄함',    // duskiness
  'H6940': '어두움',        // duskiness (another)
  'H8307': '완고함',        // obstinacy
  'H8519': '완고함',        // obstinacy (another)
  'H8419': '비뚤어짐',      // perversity
  'H6143': '비뚤어짐',      // perversity (another)
  'H5773': '비뚤어짐',      // perversity (yet another)
  'H529': '세워진/견고한',  // established
  'H3560': '세워진',        // established (another)
  'H6414': '재판관',        // magistrate
  'H6546': '지도력',        // leadership
  'H8550': '완전함',        // perfections
  'H6953': '회중을 모으는 자', // assembler
  'H3504': '탁월함',        // preeminence
  'H2642': '부족',          // deficiency (another)
  'H3148': '남은/더한',     // redundant
  'H7647': '풍요/만족',     // copiousness
  'H8229': '풍요',          // copiousness (another)
  'H6283': '풍요',          // copiousness (another2)
  'H7983': '권세자',        // potentate
  'H1447': '울타리/가시',   // circumvallation
  'H1444': '울타리',        // circumvallation (another)
  'H8358': '취함',          // intoxication (misspelled)
  'H6103': '게으름',        // indolence
  'H6104': '게으름',        // indolence (another)
  'H8447': '차례/순서',     // succession
  'H6572': '사본/등본',     // transcript
  'H5450': '짐 나르기',     // porterage
  'H1573': '스펀지/흡수',   // absorbent
  'H483': '말없는/벙어리',  // speechless
  'H5644': '보호하는',      // protective
  'H6304': '구별/구원',     // distinction
  'H5353': '구별',          // distinction (another)
  'H8107': '지킴/관찰',     // observance
  'H3517': '어려움',        // difficulty
  'H7958': '나태함',        // sluggishness
  'H7677': '안식/쉼',       // sabbatism
  'H7508': '난간',          // ballusters
  'H5629': '남은 것',       // redundancy
  'H7551': '수놓다',        // variegate
  'H7618': '나눔/구분',     // subdivision
  'H7660': '짜다/엮다',     // interweave
  'H5259': '짜다',          // interweave (another)
  'H7636': '짜다/엮다',     // interweave (H7636)
  'H6569': '똥/배설물',     // excrement
  'H6675': '배설물',        // excrement (another)
  'H6832': '배설물',        // excrement (another2)
  'H8571': '귓볼/늘어남',   // protraction
  'H8103': '속삭임/비방',   // whispering
  'H6826': '입히기/덮개',   // encasement
  'H6287': '장식/머리장식', // embellishment
  'H8078': '놀라움/멍함',   // stupefaction
  'H1422': '비방/조롱',     // revilement
  'H7269': '떨림/두려움',   // trepidation
  'H4935': '검열/감찰',     // inspection
  'H1604': '혐오/역겨움',   // abhorrence
  'H6788': '꼭대기/잎',     // fleeciness
  'H6288': '장식/가지',     // ornamentation
  'H6489': '벌/형벌',       // punishment
  'H2489': '벌',            // punishment (another; reuse key)
  'H6970': '끊어짐',        // curtailment
  'H7943': '취함',          // intoxication
  'H3520': '무거움/영광',   // weightiness
  'H4071': '쌓아올림',      // accumulation
  'H4041': '쌓아올림',      // accumulation (another)
  'H8383': '나쁨/버릇없음', // naughtiness
  'H2045': '알림/선포',     // announcement
  'H342': '적대/원수',      // hostility
  'H6875': '방울/유액',     // distillation
  'H5199': '유액/방울',     // distillation (another)
  'H4752': '유액/방울',     // distillation (another2)
  'H8508': '분량/측량',     // admeasurement
  'H4473': '펼침',          // outspread
  'H7499': '약/치료',       // medicament
  'H6824': '홍수/범람',     // inundation
  'H2872': '더미/쌓인 것',  // accumulated
  'H1997': '무리/떼',       // multitude (another)
  'H7245': '무리',          // multitude (yet another)
  'H8498': '조정/배치',     // adjustment
  'H6182': '가루/반죽',     // comminute
  'H1646': '빼앗김',        // dispossession
  'H1489': '재무관',        // treasurer
  'H1411': '재무관',        // treasurer (another)
  'H1490': '재무관',        // treasurer (another2)
  'H6514': '흩어짐',        // dispersion (another)
  'H7855': '반대/적대',     // opposition
  'H3674': '동료',          // colleague
  'H3675': '동료',          // companion
  'H4779': '반역한',        // rebellious (another)
  'H6173': '벗은/벌거벗은', // nakedness (another)
  'H849': '반역',           // rebellion
  'H4776': '반역',          // rebellion (another)
  'H4777': '반역',          // rebellion (yet another)
  'H4811': '반역',          // rebellion (yet another2)
  'H8652': '문지기',        // doorkeeper
  'H5659': '종노릇',        // servitude (another)
  'H5819': '강함/힘',       // strengthfulness
  'H4572': '장식',          // ornamental (another)
  'H4367': '막나드배',      // Maknadbai
  'H6376': '흩어지는',      // dispersive (another)
  'H6093': '근심/고통',     // worrisomeness
  'H2032': '임신',          // pregnancy
  'H2188': '땀',            // perspiration
  'H2593': '시작된/훈련된', // initiated
  'H2551': '긍휼/동정',     // commiseration
  'H3817': '집회/공동체',   // communities
  'H523': '모음/무리',      // collection
  'H626': '모음',           // collection (another)
  'H4724': '모임/저수지',   // collection (yet another)
  'H625': '모음',           // collection (another2)
  'H5384': '류마티스/저림', // rheumatic
  'H3580': '거짓된',        // falsified
  'H7534': '여읜/마른',     // emaciated
  'H6812': '작음',          // smallness
  'H6349': '끓음',          // ebullition
  'H366': '무서운/두려운',  // frightful
  'H4589': '벗음/벌거벗음', // nakedness (H4589)
  'H7692': '벗어남/잘못',   // aberration
  'H7267': '소동/동요',     // commotion
  'H5951': '기뻐함',        // exultation (H5951)
  'H5540': '기뻐함',        // exultation (H5540)
  'H4565': '은밀한 곳',     // concealer
  'H4806': '살찜/뚱뚱함',   // grossness
  'H8185': '털/수염',       // hairiness
  'H3483': '올바름/정직',   // rectitude
  'H6515': '꽃핀',          // blossomed (already above)
  'H7276': '돌무더기',      // stoneheap
  'H8174': '변동/흔들림',   // fluctuation
  'H4587': '거주지',        // habitative
  'H5032': '풍성함',        // fruitfulnesses
  'H6929': '앞섬/우선',     // precedence
  'H7552': '여러 색/색동',  // versicolor
  'H7552': '색동',          // versicolor
  'H4173': '타작/부수다',   // triturate
  'H7322': '부수다/타작',   // triturate (another)
  'H6483': '흩어지는',      // dispersive
  'H3339': '형성하는',      // formative
  'H6745': '길어진',        // protracted
  'H8544': '모습/형상',     // portioned (form/likeness)
  'H4544': '가난/궁핍',     // indigence
  'H4704': '작음/미미함',   // littleness
  'H7005': '작은',          // littleness (another)
  'H4823': '낮춤/겸손',     // abasement
  'H4772': '발 부분',       // footpiece
  'H5326': '견고함',        // fixedness
  'H2234': '후손/자녀',     // posterity (another)
  'H6460': '수금/비파',     // psalterion
  'H633': '금지/조서',      // interdict
  'H8411': '영구함',        // permanence
  'H2248': '전복된',        // overthrown
  'H6268': '오래된/존경받는', // venerable
  'H3346': '불태움',        // conflagration
  'H4858': '불꽃/화재',     // conflagration (another)
  'H6867': '화상/불',       // conflagration (another2)
  'H1112': '벨사살',        // Belshatstsar
  'H1095': '벨드사살',      // Belteshatstsar
  'H1096': '벨드사살',      // Belteshazzar
  'H1113': '벨사살',        // Belshazzar
  'H3493': '탁월한/뛰어난', // preeminent
  'H7328': '비밀/신비',     // attenuate (raz = secret)
  'H999': '지식/지혜',      // knowledge
  'H2818': '필요하다',      // be necessary
  'H5338': '건지다/구하다', // extricate
  'H7011': '영원한',        // permanent (H7011)
  'H387': '영원한/변함없는', // permanent (H387)
  'H6665': '은혜/선행',     // beneficence
  'H6562': '그만두다/어기다', // discontinue
  'H5758': '비뚤어짐/사악', // perverseness
  'H3891': '비뚤어짐',      // perverseness (another)
  'H6590': '해석하다',      // interpret
  'H2627': '부족한',        // deficient
  'H888': '나쁘다/불쾌하다', // displease
  'H7044': '빛나는/밝은',   // brightened
  'H2748': '점술사/점쟁이', // horoscopist
  'H826': '점성술사',       // astrologer
  'H1149': '분노하다',      // be enraged
  'H2877': '시위대장',      // lifeguardsman
  'H8406': '부서지기 쉬운', // be fragile
  'H8075': '놀라다/경악',   // be astonied
  'H2095': '경고받다',      // be admonished
  'H629': '부지런히',       // diligently
  'H4896': '관할권/통치',   // jurisdiction
  'H7907': '주의깊은',      // observant
  'H8431': '기대/소망',     // expectation
  'H7664': '기대/소망',     // expectation (another)
  'H6507': '분리된/나뉜',   // separated
  'H6289': '빛나는/아름다운', // illuminated
  'H5912': '괴로운/고통',   // troublesome (Achan)
  'H3497': '넓은/펼친',     // extensive
  'H392': '속이는/간사한',  // deceitful
  'H3194': '뻗어진',        // extended
  'H7071': '갈대/갈대밭',   // reediness
  'H1394': '높은/언덕',     // hilliness
  'H7003': '훈증/향피움',   // fumigative
  'H8167': '거칠음',        // roughness
  'H6520': '관리/총독',     // magistracy
  'H4987': '달콤함/기쁨',   // sweetness
  'H4989': '달콤함',        // sweetness (another)
  'H6552': '우두머리',      // chieftaincy
  'H6383': '놀라운/뛰어난', // remarkable
  'H4545': '넓어진',        // expanded
  'H6114': '억제/구속',     // restraint (H6114)
  'H1226': '가뭄/억제',     // restraint (H1226)
  'H4065': '유혹/미혹',     // seduction
  'H3175': '기다리는/바라는', // expectant
  'H2014': '풀림/쉼',       // relaxation
  'H6836': '주의깊음/경계', // watchfulness
  'H3422': '누르스름한',    // yellowishness
  'H1244': '조사/심사',     // examination
  'H2714': '조사/탐색',     // examination (another)
  'H6783': '끊어짐/멸절',   // excision
  'H8617': '견고함/저항',   // resistfulness
  'H145': '넓음/풍부함',    // amplitude
  'H1223': '우리/울타리',   // enclosure
  'H5686': '엮다/얽다',     // interlace
  'H8308': '엮다',          // interlace (another)
  'H5151': '편안한/위로',   // comfortable
  'H4663': '임무/지정',     // assignment
  'H5167': '위로하는',      // consolatory
  'H5149': '위로받은',      // comforted
  'H6023': '무거운/짐',     // burdensome (H6023)
  'H1229': '박북야',        // Bakbukjah
  'H8418': '행렬/행진',     // procession
  'H4450': '말 많은',       // talkative (H4450)
  'H4377': '물건/상품',     // merchandise (another)
  'H2214': '소외/멀어짐',   // estrangement
  'H5476': '비밀친구',      // confidant
  'H2058': '더한/추가의',   // additional
  'H7052': '가벼운/하찮은', // insubstantial
  'H3424': '소유/차지',     // occupancy
  'H4371': '세다/계산',     // enumerate
  'H6954': '소집/집회',     // convocation
  'H4722': '집회/모임',     // assemblies
  'H1142': '브네야간',      // Bene-Jaakan
  'H6325': '당혹/곤혹',     // perplexity
  'H5278': '아름다움/기쁨', // agreeableness
  'H4129': '아는 이/친분',  // acquaintance (H4129)
  'H4378': '아는 이',       // acquaintance (H4378)
  'H4659': '행위/일',       // performance
  'H5107': '싹나다',        // germinate
  'H5558': '뒤틀림/왜곡',   // distortion
  'H6038': '겸손/낮춤',     // condescension
  'H4986': '기쁨/달콤함',   // pleasantness (another)
  'H5282': '기쁨',          // pleasantness (another2)
  'H3192': '기쁨/아름다움', // pleasantness (H3192)
  'H5372': '중상자/비방자', // slanderer
  'H5124': '졸림/나태',     // sleepiness
  'H4860': '위선/속임',     // dissimulation
  'H395': '사나움/격렬함',  // fierceness
  'H2430': '참호/진지',     // an intrenchment
  'H6125': '압박/구속',     // constraint
  'H8557': '녹음/풀림',     // liquefaction
  'H7949': '눈처럼 흰',     // be snow-white
  'H5615': '세다/셈',       // numeration
  'H5507': '둘러싼',        // surrounding
  'H8312': '생각/사색',     // cogitation
  'H6248': '생각/사색',     // cogitation (another)
  'H4278': '조사된/탐구',   // scrutinized
  'H8408': '은혜/선물',     // bestowment
  'H7252': '엎드림/절',     // prostration
  'H4130': '친분',          // acquaintance (another)
  'H668': '가마',           // palanquin
  'H7528': '모자이크/바닥돌', // tessellate
  'H7544': '향료/향수',     // perfumery
  'H264': '형제됨',         // fraternity
  'H4614': '무거움/짐',     // burdensomeness
  'H900': '불신실함/반역',  // treacheries
  'H6725': '기념비/표지',   // monumental
  'H3787': '합당하다/올바른', // be acceptable
  'H8015': '화평한',        // peaceable (H8015)
  'H8555': '억제/자제',     // restraint
  'H7732': '넘침',          // overflowing
  'H6649': '색동/얼룩',     // variegated
  'H3506': '뛰어난/탁월한', // excellent
  'H765': '소리내는/울리는', // stridulous (Aran)
  'H4308': '몰아가는/추진', // propulsive (Matred)
  'H7288': '지배하는',      // domineering (Radday)
  'H7727': '반역하는',      // rebellious (H7727)
  'H4812': '반역하는',      // rebellious (another)
  'H8060': '파괴적인',      // destructive (Shammai)
  'H7380': '다투는/싸우는', // contentious
  'H3403': '다투는',        // contentious (another)
  'H6042': '괴로운/고난받는', // afflicted
  'H6126': '교활한/간교한', // insidious (Akkub)
  'H3275': '괴로운/성가신', // troublesome (Jaaz)
  'H1476': '보호받는',      // protected (Guni)
  'H6396': '구별된/뛰어난', // distinguished
  'H201': '말 많은',        // talkative (Omer)
  'H6825': '주의깊은/파수꾼', // observant (Tsephon)

  // More Hebrew nouns/verbs
  'H5408': '찢다/자르다',   // dismember
  'H8362': '심다/이식',     // transplant
  'H2554': '포악하다',      // be violent
  'H8349': '도보자',        // pedestrian (Shegal)
  'H3461': '보존하는',      // preservative (Jishmera)
  'H6028': '부드러운/사치',  // luxurious
  'H4004': '택함/고름',     // expected -> mibchor
  'H7046': '깔보다/멸시',   // disparage
  'H219': '광명/빛',        // luminousness
  'H579': '만나다/닥치다',  // contraction (anah)
  'H5185': '내려가는',      // descending
  'H1686': '비둘기 똥/풀',  // vegetable
  'H7697': '미침/광기',     // craziness
  'H4505': '위로자',        // comforter
  'H4582': '마아가(압박받는)', // oppressed (Maok)
  'H5276': '즐거운/기쁜',   // be agreeable
  'H3823': '마음을 빼앗다', // be enclosed (heart-cakes)
  'H5228': '정직한',        // straightforward
  'H5229': '정직/곧음',     // straightforwardness
  'H5356': '깨끗함/순결',   // clearness
  'H7808': '교제/사귐',     // communion
  'H5890': '어두움/암흑',   // obscurity
  'H2034': '무너진/허물어진', // demolished
  'H6141': '뒤틀린/비뚤어진', // distorted
  'H7833': '부수다/갈다',   // comminate
  'H865': '전에/이전에',    // heretofore
  'H3648': '뜨겁다/붉히다', // intertwine (actually: scorch)
  'H4007': '바라는/기대하는', // expected
  'H3998': '혼란/당혹',     // perplexity
  'H8105': '지킨/보존된',   // preserved
  'H698': '매복',           // ambuscades
  'H695': '매복/숨어서 기다림', // ambuscade (another)
  'H6694': '좁음/조임',     // narrowness (H6694)
  'H4164': '좁음/비좁은',   // narrowness (H4164)
  'H4691': '좁음/곤경',     // narrowness (another)
  'H5432': '측량/재다',     // measurement
  'H6417': '재판/심판',     // judicature
  'H2113': '동요/흔들림',   // agitation (another)
  'H2622': '의지/신뢰',     // confidence
  'H4273': '상처/타격',     // contusion
  'H3596': '인색한/속이는', // withholding
  'H4944': '행보/돌아다님', // traversing
  'H6109': '능력/힘',       // powerfulness
  'H5807': '힘/기력',       // forcibleness
  'H4230': '원/둘레',       // compasses
  'H8645': '마른/가는',     // slenderness
  'H5719': '즐기는/사치',   // voluptuous
  'H7908': '잃음/사별',     // bereavement
  'H489': '잃음/사별',      // bereavement (another)
  'H7923': '자녀없음',      // childlessness
  'H4718': '뚫는 것/송곳',  // perforator
  'H4893': '추함/부패',     // disfigurement
  'H5934': '젊음/청년기',   // adolescence
  'H4788': '학대/핍박',     // maltreatment
  'H7913': '잊어버린',      // oblivious
  'H3753': '낙타/약대',     // dromedary
  'H3623': '혼인/결혼',     // bridehood
  'H8385': '때/기회',       // opportunity
  'H3991': '어둠/불투명',   // opaqueness
  'H901': '불신실한/반역한', // treacherous
  'H4010': '그침/멈춤',     // desistance
  'H2969': '합당하다',      // be suitable
  'H3033': '사랑/애정',     // affection (H3033)
  'H158': '사랑/애정',      // affection (H158)
  'H3987': '거부하는/완강한', // refractory
  'H6216': '학대하는/압제', // oppressive
  'H8604': '경솔함/어리석음', // frivolity
  'H6350': '경솔함',        // frivolity (another)
  'H8600': '흩어짐',        // dispersal
  'H6488': '감독/감시',     // supervision
  'H7171': '뿌리뽑음',      // extirpation
  'H8606': '두려움',        // fearfulness
  'H488': '버림받은',       // discarded
  'H8538': '온전함/순수',   // innocence
  'H6053': '구름/어둠',     // cloudiness
  'H3650': '어두워짐',      // obscuration
  'H6193': '꾀/계략',       // stratagem
  'H5165': '위로',          // consolation (another)
  'H2141': '투명한/맑은',   // be transparent
  'H2137': '투명함',        // transparency
  'H7881': '묵상/생각',     // reflection
  'H3399': '떨어뜨리다',    // precipitate
  'H2193': '꺼뜨리다',      // extinguish
  'H8443': '지침/피곤',     // weariness
  'H8569': '갈라짐/배반',   // alienation
  'H8572': '졸음/나태',     // drowsiness
  'H7375': '새롭게 되다',   // be rejuvenated
  'H2274': '동료/동맹',     // association (H2274)
  'H5981': '동료/짝',       // association (another)
  'H4215': '흩뿌리는 자',   // scatterer
  'H2959': '짐 지우다',     // overburden
  'H7283': '소란/시끄러운', // be tumultuous
  'H8324': '대적하다',      // be hostile
  'H1747': '고요함/침묵',   // stillness
  'H1846': '꺼지다/소멸',   // be extinguished
  'H6121': '간사한/속이는', // fraudulent
  'H1317': '부끄러움/수치', // shamefulness (H1317)
  'H8514': '가뭄/메마름',   // desiccation
  'H6987': '멸망/파멸',     // extermination
  'H5164': '슬픔/탄식',     // ruefulness
  'H4974': '온전함/건강',   // wholesomeness
  'H4750': '오이밭',        // cucumbered
  'H2135': '맑은/깨끗한',   // be translucent
  'H8191': '즐거움/기쁨',   // enjoyment
  'H5938': '기뻐하는',      // exultant
  'H5947': '기뻐하는/즐거운', // exultant (another)
  'H5805': '버림/떠남',     // desertion
  'H8584': '증거/증언',     // attestation
  'H3928': '배운/가르침받은', // instructed
  'H4766': '많아지는',      // increasing
  'H4062': '금세공',        // goldmaking
  'H4783': '핍박받는',      // persecuted
  'H3502': '넘침/뛰어남',   // excellence
  'H8291': '포도나무',      // grapevine
  'H2556': '시다/발효하다', // be pungent
  'H5226': '곧바로/정직',   // be straightforward
  'H6313': '나태하다/게으른', // be sluggish
  'H656': '사라지다/끝나다', // disappear
  'H4401': '봉사하는/섬기는', // ministrative
  'H7942': '취함/술취함',   // drunkenness
  'H7007': '수확/여름열매', // (H7007 used contextually)
  'H6149': '기쁜/달콤한',   // agreeable
  'H2224': '비추다/빛나다', // irradiate

  // ================================================================
  // CATEGORY F: GREEK NT common words
  // ================================================================
  'G4908': '총명한',        // intelligent
  'G4804': '철학자',        // philosopher
  'G5386': '철학자',        // philosopher (another)
  'G3981': '설득력있는',    // persuasive
  'G585': '증거/확증',      // demonstration
  'G1732': '증거/확증',     // demonstration (another)
  'G4153': '영적으로',      // spiritually
  'G3463': '무수한/헤아릴 수 없는', // innumerable
  'G3837': '어디서나',      // everywhere
  'G6069': '어디서나',      // everywhere (another)
  'G4240': '온유/겸손',     // gentleness (G4240)
  'G6073': '온유',          // gentleness (another)
  'G1932': '온유/관용',     // gentleness (yet another)
  'G3654': '완전히/온전히', // completely
  'G106': '무교병',         // unleavened
  'G1505': '진실/순수',     // sincerity
  'G858': '순수/진실',      // sincerity (another)
  'G3060': '중상하는 자',   // slanderer
  'G3432': '간음하는 자',   // adulterer
  'G4204': '창녀/음녀',     // prostitute
  'G22': '결혼하지 않은',   // unmarried
  'G4851': '유익한',        // beneficial
  'G2158': '단정한/아름다운', // presentable
  'G563': '나뉘지 않은',    // undivided
  'G1035': '음식/먹을 것',  // consumable (brosis)
  'G651': '사도직',         // apostleship
  'G1464': '방해',          // hinderance (G1464)
  'G3591': '방해',          // hinderance (another)
  'G1635': '자원하여',      // voluntarily (G1635)
  'G1596': '자원하여',      // voluntarily (another)
  'G3622': '관리/청지기직',  // management
  'G5349': '썩을/소멸할',   // perishable
  'G862': '썩지 않는',      // imperishable
  'G84': '확실치 않게',     // uncertainly
  'G3644': '멸하는 자',     // destroyer
  'G3862': '전통/유전',     // tradition
  'G177': '가리지 않은',    // uncovered
  'G150': '부끄러운/수치',  // disgraceful
  'G5380': '다투기 좋아하는', // contentious
  'G371': '합당치 않게',    // unworthily
  'G1243': '차이/구별',     // difference (G1243)
  'G1293': '차이/구별',     // difference (another)
  'G1253': '분별/판단',     // distinguishing
  'G316': '필요한/긴요한',  // necessary
  'G809': '보기 흉한',      // unpresentable
  'G2941': '관리/경영',     // administration
  'G2154': '알기 쉬운',     // intelligible
  'G175': '열매 없는',      // unfruitful
  'G1328': '통역자',        // interpreter
  'G536': '첫열매',         // firstfruits
  'G56': '무지/모름',       // ignorance (G56)
  'G52': '무지/어리석음',   // ignorance (another)
  'G5356': '썩음/부패',     // perishableness
  'G861': '썩지 않음',      // imperishableness
  'G3048': '연보/모금',     // collection
  'G4005': '오순절',        // Pentecost
  'G870': '두려움 없이',    // fearlessly
  'G500': '적그리스도',     // antichrist
  'G2851': '벌/형벌',       // punishment (G2851)
  'G1349': '벌/형벌',       // punishment (another)
  'G2009': '벌/형벌',       // punishment (yet another)
  'G5098': '벌/형벌',       // punishment (yet another2)
  'G926': '무거운/짐스러운', // burdensome
  'G5986': '무거운/짐',     // burdensome (H5986 used as G?)

  // More Greek common words
  'G3417': '기억/추억',     // remembrance
  'G3420': '기억/추억',     // remembrance (another)
  'G89': '끊임없이',        // unceasingly
  'G4124': '탐욕/탐심',     // greediness
  'G724': '탐욕/약탈',      // greediness (another)
  'G274': '흠 없이',        // blamelessly
  'G6087': '한량없이/넘치게', // immeasurably
  'G199': '정확하게',       // accurately
  'G2382': '흉패',          // breastplate
  'G506': '반역하는/복종치 않는', // rebellious
  'G989': '신성모독의',     // blasphemous
  'G1376': '핍박자',        // persecutor
  'G594': '받아들임/영접',  // acceptance (G594)
  'G4356': '받아들임',      // acceptance (another)
  'G2150': '경건',          // godliness
  'G2689': '차림/외모',     // appearance (G2689)
  'G3706': '모양/외모',     // appearance (another)
  'G2397': '외모/모습',     // appearance (yet another)
  'G2887': '단정한',        // respectable
  'G4997': '정숙/절제',     // propriety
  'G2271': '고요함/평안',   // quietness
  'G5042': '해산/출산',     // childbearing
  'G3524': '절제하는',      // temperate
  'G269': '온화한/싸우지 않는', // peaceable
  'G8015': '화평한',        // peaceable (H8015)
  'G1351': '위선적인/거짓', // insincere
  'G3122': '특별히/가장',   // especially
  'G1549': '손자',          // grandchild
  'G287': '보답/갚음',      // repayment
  'G468': '보답/갚음',      // repayment (another)
  'G4021': '참견하는',      // meddlesome
  'G874': '기회',           // opportunity (G874)
  'G2120': '기회/좋은 때',  // opportunity (another)
  'G4299': '편견/차별',     // partiality
  'G4346': '편파/치우침',   // favoritism (G4346)
  'G4382': '편파/치우침',   // favoritism (another)
  'G5283': '의심',          // suspicion
  'G841': '만족/자족',      // contentment
  'G3671': '고백/시인',     // confession
  'G676': '가까이 못할',    // unapproachable
  'G83': '불확실함',        // uncertainty
  'G619': '즐거움/누림',    // enjoyment
  'G477': '반대/대적',      // opposition
  'G572': '단순함/진실',    // simplicity
  'G4006': '확신/신뢰',     // confidence (G4006)
  'G5287': '확신/실체',     // confidence (another)
  'G1644': '경솔/가벼움',   // lightness
  'G4956': '추천의',        // commendatory
  'G2426': '충분함/능력',   // competence
  'G2633': '정죄',          // condemnation (G2633)
  'G2631': '정죄',          // condemnation (another)
  'G6048': '정죄',          // condemnation (yet another, G6048)
  'G152': '부끄러움',       // shamefulness
  'G3910': '순간의/잠깐',   // momentary
  'G1184': '받아들일 만한', // acceptable (G1184)
  'G2144': '받아들일 만한', // acceptable (another)
  'G2102': '감사함으로',    // acceptably
  'G70': '잠 못 이룸',      // sleeplessness
  'G3696': '무기/연장',     // instrument
  'G3436': '더러움/오염',   // contamination
  'G4288': '열심/간절함',   // eagerness
  'G4053': '넘치는/더한',   // exceeding
  'G6088': '심히/매우',     // exceedingly
  'G532': '준비 안 된',     // unprepared
  'G411': '형언할 수 없는', // indescribable
  'G731': '말할 수 없는',   // inexpressible (G731)
  'G215': '말할 수 없는',   // inexpressible (another)
  'G412': '말할 수 없는',   // inexpressible (G412)
  'G3876': '불순종',        // disobedience (G3876)
  'G543': '불순종',         // disobedience (another)
  'G1386': '속이는/거짓된', // deceitful
  'G1132': '벗음/벌거벗음', // nakedness
  'G4186': '값비싼',        // expensive (G4186)
  'G4185': '값비싼',        // expensive (another)
  'G4268': '미리 앎',       // foreknowledge
  'G4473': '뿌림',          // sprinkling (G4473)
  'G4378': '뿌림',          // sprinkling (another)
  'G5049': '완전히',        // perfectly
  'G678': '차별 없이',      // impartially
  'G299': '흠 없는',        // unblemished
  'G204': '모퉁잇돌',       // cornerstone
  'G81': '형제됨',          // brotherhood
  'G4835': '동정하는',      // sympathetic
  'G766': '방탕/호색',      // debauchery (G766)
  'G810': '방탕',           // debauchery (another)
  'G3632': '술취함',        // drunkenness (G3632)
  'G3178': '술취함',        // drunkenness (another)
  'G5382': '대접하기 좋아하는', // hospitable
  'G5390': '친절히',        // hospitably
  'G1112': '불평/원망',     // complaint
  'G3024': '잊어버림',      // forgetfulness
  'G1953': '잊어버림',      // forgetfulness (another)
  'G2030': '목격자',        // eyewitness
  'G845': '목격자',         // eyewitness (another)
  'G829': '거만한/제 멋대로', // overbearing
  'G249': '이성없는/무리한', // unreasonable
  'G3428': '음녀/간음하는 여자', // adulteress
  'G4747': '초보/원리',     // principle
  'G4416': '맏아들/처음 난', // firstborn
  'G614': '감추인',         // concealed
  'G4140': '만족/풍요',     // indulgence
  'G3437': '불평/탄식',     // grievance
  'G4634': '초막절',        // Tabernacles
  'G2377': '문지기',        // doorkeeper
  'G4755': '관원/장관',     // magistrate (G4755)
  'G62': '배우지 못한',     // unschooled
  'G3086': '구원자',        // deliverer (G3086)
  'G564': '할례받지 않은',  // uncircumcised
  'G5014': '겸손/낮춤',     // humbleness
  'G1769': '말 못하는',     // speechless
  'G4329': '기대/고대',     // anticipation
  'G5017': '소동/혼란',     // commotion (G5017)
  'G4963': '소동/반란',     // commotion (another)
  'G887': '안개/흐림',      // mistiness
  'G4066': '이웃의/근처',   // neighboring (G4066)
  'G4040': '이웃의',        // neighboring (another)
  'G102': '불가능한',       // impossible (G102)
  'G418': '불가능한',       // impossible (another)
  'G4714': '계속함/인내',   // continuance
  'G234': '더럽힘/오염',    // pollution
  'G1876': '반드시',        // necessarily
  'G58': '시장/장터',       // marketplace (G58)
  'G60': '시장',            // marketplace (another)
  'G178': '정죄받지 않은',  // uncondemned
  'G1174': '종교심 있는',   // religious
  'G2357': '종교적인',      // religious (another)
  'G4635': '천막 만드는 자', // tentmaker
  'G2159': '힘있게/열심히', // vehemently
  'G695': '은장색/은세공인', // silversmith
  'G368': '반박할 수 없는', // undeniable
  'G4607': '자객/암살자',   // terrorist
  'G195': '엄밀함/철저함',  // thoroughness
  'G3971': '조상의',        // ancestral
  'G4174': '시민권',        // citizenship (G4174)
  'G4175': '시민권',        // citizenship (another)
  'G4307': '선견지명',      // foresight
  'G4414': '주동자/두목',   // ringleader
  'G2115': '기쁘게/즐거이', // cheerfully (G2115)
  'G2432': '기쁘게',        // cheerfully (another)
  'G1240': '후계자/총독',   // successor
  'G3116': '오래 참음으로', // patiently
  'G1616': '간절함/열심',   // earnestness
  'G4709': '간절히',        // earnestly (G4709)
  'G4708': '간절히',        // earnestly (another)
  'G428': '적합하지 않은',  // unsuitable
  'G4971': '심히/매우',     // violently
  'G5065': '열넷째',        // fourteenth
  'G1420': '이질',          // dysentery
  'G3902': '뛰어난/주목할 만한', // distinguished (G3902)
  'G800': '맞지 않는/불화', // disagreeable
  'G761': '흔들리지 않는',  // unshakable
  'G5539': '유용함/유익',   // usefulness
  'G763': '불경건',         // ungodliness
  'G5467': '어려운/거친',   // difficult
  'G545': '불순종하는',     // disobedient
  'G884': '감사할 줄 모르는', // ungrateful
  'G786': '원한 품는',      // unforgiving
  'G3446': '형체/모양',     // embodiment
  'G2315': '하나님의 감동', // God-breathed
  'G1882': '바로잡음/교정', // correcting
  'G2122': '때를 따라/적시에', // opportunely
  'G2099': '전도자',        // evangelist
  'G359': '떠남/세상떠남',  // departure
  'G5471': '구리세공인',    // metalworker
  'G806': '조심스럽게/안전히', // carefully (G806)
  'G1960': '주의깊게',      // carefully (another)
  'G2285': '놀라움/경악',   // amazement (G2285)
  'G1611': '놀라움/황홀',   // amazement (another)
  'G1569': '놀란/경악한',   // astonished
  'G403': '상쾌하게 함',    // refreshment
  'G605': '회복',           // restoration
  'G5286': '발등상/발판',   // footstool
  'G4688': '망나니/사형집행자', // executioner
  'G801': '어리석은/지각없는', // senseless
  'G6029': '강조하여/단호히', // emphatically
  'G4955': '반란자',        // insurrectionist
  'G1518': '화평케 하는 자', // peacemaker
  'G3025': '포도즙 틀',     // winepress
  'G5440': '경문',          // phylactery
  'G1978': '악명높은/유명한', // notorious
  'G3885': '중풍병자',      // paralytic
  'G3861': '놀라운/이상한', // remarkable
  'G5273': '위선자',        // hypocrite
  'G1157': '빚 준 자',      // moneylender
  'G3723': '바르게/옳게',   // correctly
  'G3830': '여관주인',      // innkeeper
  'G3655': '폭우/소나기',   // rainstorm
  'G2874': '거름/똥',       // fertilizer
  'G4242': '사절단/대표',   // delegation
  'G946': '가증한 것',      // abomination
  'G2988': '빛나게/화려하게', // splendidly
  'G640': '당혹/곤경',      // perplexity
  'G2897': '숙취/방탕',     // dissipation
  'G855': '사라짐/보이지 않는', // disappearing
  'G237': '다른 곳에',      // elsewhere
  'G5447': '자연적으로/본성상', // naturally
  'G3848': '범법자',        // lawbreaker
  'G3108': '복됨/축복',     // blessedness
  'G4723': '불임/메마름',   // barrenness
  'G3988': '설득/확신',     // persuasion
  'G5331': '마술/주술',     // witchcraft
  'G2755': '자만하는',      // conceited
  'G1595': '자발적인',      // spontaneous
  'G1104': '진정으로/참으로', // genuinely
  'G2699': '할례파/절단',   // mutilation
  'G4832': '본받는/같은 형체', // conformed
  'G4805': '동역자/멍에 동무', // yokefellow
  'G2163': '칭찬할 만한',   // admirable
  'G3010': '섬기는/봉사하는', // ministering
  'G3894': '반역/거역',     // rebellion
  'G4520': '안식',          // Sabbath-rest
  'G3665': '같음/유사',     // similarity
  'G2121': '좋은 때의/적절한', // opportune
  'G2124': '경건/존경',     // reverence
  'G951': '확증/확인',      // confirmation
  'G276': '변치 않는',      // unchangeable
  'G540': '아버지 없는',    // fatherless
  'G3020': '레위의',        // Levitical
  'G179': '멸하지 못할',    // indestructible
  'G512': '무익한',         // unprofitable
  'G255': '무익한',         // unadvantageous
  'G1898': '소개/도입',     // introduction
  'G1450': '보증/보증인',   // guarantee
  'G531': '변치 않는',      // permanent
  'G2514': '깨끗함',        // cleanness
  'G186': '흔들리지 않는',  // unswerving
  'G1561': '기대/대망',     // expectation
  'G1650': '책망/꾸짖음',   // rebuke
  'G382': '셀 수 없는',     // countless
  'G5051': '완전케 하시는 이', // perfecter
  'G3541': '사생아',        // illegitimate
  'G3810': '교육자/훈련시키는 자', // instructor
  'G3347': '그 후에/나중에', // afterward
  'G1630': '두려운/무서워하는', // frightened
  'G1313': '다른/구별되는', // different
  'G4556': '홍옥수',        // carnelian
  'G194': '순수한/섞지 않은', // undiluted
  'G4538': '나팔 부는 자',  // trumpeter
  'G5472': '옥수',          // chalcedony
  'G4557': '홍마노',        // sardonyx
  'G5555': '감람석',        // chrysolite
  'G5556': '비취옥',        // chrysoprase
  'G6897': '투명한',        // transparent
  'G5540': '관계/교제',     // relations
  'G2637': '중상하는/헐뜯는', // slanderous
  'G463': '관용/인내',      // tolerance
  'G279': '회개하지 않는',  // unrepentant
  'G5267': '책임있는',      // accountable
  'G6074': '조상/선조',     // forefather
  'G663': '엄격함/준엄',    // sternness
  'G419': '헤아릴 수 없는', // unsearchable (G419)
  'G421': '헤아릴 수 없는', // unsearchable (another)
  'G151': '음란/추잡',      // obscenity
  'G2133': '진심/전심',     // wholeheartedness
  'G2091': '준비/예비',     // readiness
  'G2189': '적개심/원수됨', // hostility
  'G3174': '위대함/큰 것',  // greatness (G3174)
  'G1468': '절제하는/훈련된', // disciplined
  'G947': '가증한/혐오스러운', // detestable
  'G574': '후하게/관대히',  // generously
  'G1721': '심긴/뿌려진',   // implanted
  'G448': '무자비한',       // merciless
  'G2138': '순종하는/유순한', // submissive
  'G87': '편파 없는',       // impartial
  'G5373': '우정/친분',     // friendship
  'G2726': '침울함/우울',   // gloominess
  'G1569': '놀란',          // astonished (duplicate)
  'G3932': '처녀성',        // virginity (G3932)
  'G762': '꺼지지 않는',    // unquenchable
  'G4398': '여선지자',      // prophetess
  'G814': '무질서한',       // disorderly
  'G3125': '할머니',        // grandmother
  'G3446': '형체/모양',     // embodiment (already above)

  // Additional H entries for proper names used in context
  'H5986': '무거운/짐',     // burdensome (Amos)
  'H7380': '다투는',        // contentious (Ribai)
  'H6396': '뛰어난/구별된', // distinguished (Pallu)
};

// ============================================================
// 3. Read interlinear files, apply fixes, save
// ============================================================
const intDir = path.join(__dirname, '..', 'src', 'data', 'interlinear');
const files = fs.readdirSync(intDir).filter(f => f.endsWith('.json'));

// Track which Strong's numbers we actually used
const badSet = new Set(Object.keys(badList));
let totalFixed = 0;
let totalWords = 0;
let filesModified = 0;

// For entries NOT in our manual map, generate a reasonable Korean from the English
// This handles any entries we might have missed in the manual mapping
function fallbackTranslation(eng) {
  // Simple English -> Korean fallback for common patterns
  const fallbacks = {
    // -ness suffix words
    'greatness': '위대함', 'goodness': '선함', 'darkness': '어둠',
    'righteousness': '의로움', 'wilderness': '광야', 'sickness': '질병',
    'wickedness': '사악함', 'kindness': '친절', 'weakness': '연약함',
    'thickness': '두꺼움', 'bitterness': '쓰라림', 'holiness': '거룩',
    'drunkenness': '술취함', 'blindness': '소경', 'stubbornness': '완고함',
    'cleanness': '깨끗함', 'barrenness': '불임', 'whiteness': '흼',
    'sweetness': '달콤함', 'pleasantness': '아름다움', 'copiousness': '풍요',
    'nakedness': '벗음', 'faithfulness': '신실함', 'readiness': '준비',

    // -tion/-sion suffix
    'salvation': '구원', 'destruction': '파멸', 'protection': '보호',
    'collection': '모음', 'desolation': '황폐', 'abomination': '가증함',
    'transgression': '범죄', 'rebellion': '반역', 'congregation': '회중',
    'habitation': '거처', 'separation': '분리', 'lamentation': '애곡',
    'meditation': '묵상', 'consolation': '위로', 'generation': '세대',
    'foundation': '기초', 'temptation': '시험', 'condemnation': '정죄',
    'tribulation': '환난', 'restoration': '회복', 'dispensation': '경륜',
    'distribution': '분배', 'persecution': '핍박', 'resurrection': '부활',

    // -ous suffix
    'righteous': '의로운', 'precious': '귀한', 'glorious': '영광스러운',
    'gracious': '은혜로운', 'rebellious': '반역하는', 'contentious': '다투는',
    'religious': '종교적인', 'treacherous': '반역한', 'blasphemous': '신성모독의',

    // -ful suffix
    'beautiful': '아름다운', 'faithful': '신실한', 'powerful': '강한',
    'merciful': '자비로운', 'sorrowful': '슬픈', 'wrathful': '진노한',
    'dreadful': '두려운', 'plentiful': '풍부한', 'wonderful': '놀라운',
    'frightful': '무서운',

    // -ly suffix
    'diligently': '부지런히', 'earnestly': '간절히', 'cheerfully': '기쁘게',
    'voluntarily': '자원하여', 'especially': '특별히', 'completely': '완전히',
    'accurately': '정확하게', 'patiently': '참을성 있게', 'rebelliously': '반역으로',
    'fearlessly': '두려움 없이', 'hospitably': '친절히', 'splendidly': '빛나게',
    'vehemently': '힘있게', 'exceedingly': '심히', 'unceasingly': '끊임없이',
    'emphatically': '단호히', 'blamelessly': '흠 없이', 'correctly': '바르게',
    'carefully': '조심스럽게', 'genuinely': '진정으로', 'generously': '후하게',
    'violently': '격렬히', 'immeasurably': '한량없이', 'perfectly': '완전히',
    'impartially': '차별없이', 'opportunely': '때를 따라', 'acceptably': '감사함으로',
    'unworthily': '합당치 않게', 'necessarily': '반드시',

    // -able/-ible suffix
    'acceptable': '받아들일 만한', 'perishable': '썩을', 'imperishable': '썩지 않는',
    'impossible': '불가능한', 'profitable': '유익한', 'detestable': '가증한',
    'hospitable': '대접하기 좋아하는', 'remarkable': '놀라운', 'presentable': '단정한',
    'burdensome': '무거운', 'troublesome': '괴로운', 'disagreeable': '불화한',
    'comfortable': '위로하는', 'unapproachable': '가까이 못할',
    'unsearchable': '헤아릴 수 없는', 'indestructible': '멸하지 못할',
    'indescribable': '형언할 수 없는', 'inexpressible': '말할 수 없는',
    'unquenchable': '꺼지지 않는', 'unchangeable': '변치 않는',

    // -er suffix (agent)
    'deliverer': '구원자', 'destroyer': '멸하는 자', 'comforter': '위로자',
    'interpreter': '통역자', 'perfecter': '완전케 하시는 이', 'persecutor': '핍박자',
    'slanderer': '중상하는 자', 'instructor': '교육자', 'trumpeter': '나팔 부는 자',

    // Common standalone words
    'judgement': '심판', 'judgment': '심판', 'confession': '고백',
    'tradition': '전통', 'ignorance': '무지', 'godliness': '경건',
    'hypocrite': '위선자', 'prostitute': '창녀', 'confusion': '혼란',
    'departure': '출발', 'slaughtered': '도살된', 'intoxicated': '취한',
    'fulfilled': '채워진', 'tambourine': '소고',
  };
  return fallbacks[eng] || null;
}

console.log('Processing interlinear files...\n');

for (const file of files) {
  const filePath = path.join(intDir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let modified = false;

  for (const [ch, verses] of Object.entries(data)) {
    for (const [v, words] of Object.entries(verses)) {
      if (!Array.isArray(words)) continue;
      for (const word of words) {
        if (!word.strongs) continue;
        totalWords++;

        // Check if this Strong's number is in our bad list
        if (badSet.has(word.strongs)) {
          const entry = badList[word.strongs];
          const currentMeaning = word.meaning || '';

          // Only fix if the current meaning matches the bad Korean transliteration
          // or is still the bad value
          if (currentMeaning === entry.badKo || currentMeaning === '') {
            // Look up the fix
            let fix = strongsToKorean[word.strongs];
            if (!fix) {
              fix = fallbackTranslation(entry.eng);
            }
            if (!fix) {
              // Last resort: use the English meaning itself
              fix = entry.eng;
            }

            word.meaning = fix;
            modified = true;
            totalFixed++;
          }
        }
      }
    }
  }

  if (modified) {
    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    filesModified++;
    console.log(`  Fixed: ${file}`);
  }
}

console.log(`\n=== Fix Summary ===`);
console.log(`Total words scanned: ${totalWords}`);
console.log(`Total fixes applied: ${totalFixed}`);
console.log(`Files modified: ${filesModified}`);

// ============================================================
// 4. Regenerate bible-literal.json
// ============================================================
console.log('\nRegenerating bible-literal.json...');

const literalBible = {};
let litCount = 0;

for (const file of files) {
  const bookName = file.replace('.json', '');
  const data = JSON.parse(fs.readFileSync(path.join(intDir, file), 'utf8'));
  literalBible[bookName] = {};

  for (const [ch, verses] of Object.entries(data)) {
    literalBible[bookName][ch] = {};
    for (const [v, words] of Object.entries(verses)) {
      if (!Array.isArray(words) || words.length === 0) continue;
      const meanings = words.map(w => w.meaning || '').filter(m => m.trim() !== '');
      if (meanings.length === 0) continue;
      let literal = meanings.join(' ')
        .replace(/\s+/g, ' ')
        .replace(/\s([,.])/g, '$1')
        .trim();
      if (literal) {
        literalBible[bookName][ch][v] = literal;
        litCount++;
      }
    }
  }
}

const outPath = path.join(__dirname, '..', 'src', 'data', 'bible-literal.json');
fs.writeFileSync(outPath, JSON.stringify(literalBible), 'utf8');
const sizeMB = (fs.statSync(outPath).size / 1024 / 1024).toFixed(1);

console.log(`\n=== bible-literal.json Regenerated ===`);
console.log(`Total verses: ${litCount}`);
console.log(`File size: ${sizeMB}MB`);
console.log(`Saved to: ${outPath}`);
console.log('\nDone!');
